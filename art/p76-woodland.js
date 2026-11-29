// Daily issue: from collections-replacements/lab/public/js/p76-woodland.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Woodland: small wild animals of the woods and the garden edge, drawn big in chunky cells: a fox asleep at the
// foot of a tree, a hedgehog snuffling across a lawn at dusk, a squirrel with a nut. Uses the U.K4 kit from
// p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Woodland' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);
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
  // a weighted pick from R: supports both wpick(R, opts) and legacy wpick(R, g, home, opts)
  const wpick = (R, g, home, opts) => {
    if (Array.isArray(g)) {
      let s = 0; for (const o of g) s += o[1];
      let r = R() * s;
      for (const o of g) { r -= o[1]; if (r < 0) return o[0]; }
      return g[0][0];
    }
    let s = 0; for (const o of opts) s += o[1]; let r = R() * s, v = opts[0][0]; for (const o of opts) { r -= o[1]; if (r < 0) { v = o[0]; break; } } return g.home ? home : v;
  };
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const fr = v => v - Math.floor(v);

  // a small scratch canvas (an animal drawn in its own space), and helpers over it
  const canvas = n => ({ n, d: new Uint32Array(n * n) });
  // commit layer L onto F with a seam of `ink` drawn only where F already has something (inner lines, no halo)
  function seam(F, L, ink) {
    const { n, d } = F, s = L.d;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (s[i] || !d[i]) continue;
      if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
    }
    for (let i = 0; i < n * n; i++) if (s[i]) { d[i] = s[i]; s[i] = 0; }
  }
  // paste scratch canvas F onto g with its top-left at (x0, y0), mirrored if flip, with a 1-cell ink outline round it
  function paste(g, F, x0, y0, flip, ink) {
    const { n, d } = g, m = F.n, s = F.d;
    for (let y = -1; y <= m; y++) for (let x = -1; x <= m; x++) {
      const gx = x0 + (flip ? m - 1 - x : x), gy = y0 + y;
      if (gx < 0 || gy < 0 || gx >= n || gy >= n) continue;
      const inside = x >= 0 && y >= 0 && x < m && y < m, v = inside ? s[y * m + x] : 0;
      if (v) { d[gy * n + gx] = v; continue; }
      if (!ink) continue;
      const nb = (a, b) => a >= 0 && b >= 0 && a < m && b < m && s[b * m + a];
      if (nb(x - 1, y) || nb(x + 1, y) || nb(x, y - 1) || nb(x, y + 1)) d[gy * n + gx] = ink;
    }
  }
  // a filled triangle from an apex down to a flat base (rows ay..by), colour fn(x, y, u across 0..1, v down 0..1)
  function tri(L, ax, ay, bx0, bx1, by, c) {
    for (let y = Math.round(ay); y <= Math.round(by); y++) {
      const v = (y - ay) / Math.max(1, by - ay), xl = Math.round(ax + (bx0 - ax) * v), xr = Math.round(ax + (bx1 - ax) * v);
      for (let x = Math.min(xl, xr); x <= Math.max(xl, xr); x++) put(L, x, y, typeof c === 'function' ? c(x, y, (x - xl) / Math.max(1, xr - xl), v) : c);
    }
  }
  // a quadratic curve as a fat stroke of discs, coloured fn(u along, ny across -1..1) (tails)
  function tube(L, p0, p1, p2, rad, c, steps = 28) {
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), e = u * u;
      const x = a * p0[0] + b * p1[0] + e * p2[0], y = a * p0[1] + b * p1[1] + e * p2[1], r = rad(u);
      if (r < 0.5) continue;
      for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
        const dx = xx + 0.5 - x, dy = yy + 0.5 - y;
        if (dx * dx + dy * dy > r * r) continue;
        put(L, xx, yy, c(u, dy / r, dx / r));
      }
    }
  }
  // leaf shapes: a body 'a' and a vein or shadow 'b'
  const LEAVES = [
    K.spr(['..aa', '.aaa', 'aab.']),
    K.spr(['aa..', 'aaa.', '.baa']),
    K.spr(['.a.', 'aaa', 'aba', '.b.']),
    K.spr(['aaa.', '.aab']),
    K.spr(['.aa', 'aab', 'ab.']),
  ];

  // ---------------------------------------------------------------- Sleeping Fox
  // Coats: body (deep .. highlight), cream (chest, cheeks, tail tip: shade .. bright), dark (ear backs, paws).
  const COATS = {
    Red: { body: ramp('#5a1c18 #96361c #cc5c20 #ec8630 #ffb860'), cream: ramp('#aa9aa2 #cfc2c0 #f2e8dc #fffaf0'), dark: ramp('#2a1418 #46261f') },
    Sandy: { body: ramp('#663a1e #a6622a #d6903a #eeb256 #fcd888'), cream: ramp('#aa9ea4 #d0c6c4 #f2eae0 #fffaf2'), dark: ramp('#3a2420 #5a3a2c') },
    Smoky: { body: ramp('#1e1a26 #383442 #5c5866 #868296 #b4b0c2'), cream: ramp('#7e7a90 #c4c2cc #eeecf0 #fcfcff'), dark: ramp('#100e18 #1e1c28') },
  };
  // the light: haze (top of the woods .. bright at the ground line), the far trunks, the canopy, the sun or moon
  // (glow, disc), the rim it puts on edges facing it, ground ramps for leaves and snow (deep .. lit), bark, ink, the
  // tint over the animal (colour, amount) and the falling things' colours
  const WOOD_LIGHT = {
    Gold: {
      haze: ramp('#3a2436 #5e3a42 #8a5648 #c0804e #e8b066'), far: ramp('#4a2e3a #6a4446'), canopy: ramp('#2a1a2a #4a2a2e #7a4030'),
      sun: ramp('#f6c070 #fff0c4'), rim: hx('#ffd890'), shaft: hx('#f0b868'),
      leaf: ramp('#2e1a1e #4a2a22 #6a3c26 #8e5430 #b87038'), litter: ramp('#7a2e22 #a84a26 #c8862e #8a6a2e'),
      snow: ramp('#7a6a8a #a898ac #d4c0c4 #f4e0cc'), bark: ramp('#1e1218 #34222a #4e3434 #6e4c42'), ink: hx('#1a0c12'), tint: [hx('#3a1a3a'), 0], fall: ramp('#d06a2a #e8a83a #b84426'), flake: hx('#fff2de'),
    },
    Dusk: {
      haze: ramp('#1e1a3a #2e2650 #4e3462 #864a6e #c86e6e'), far: ramp('#28224a #3a2e58'), canopy: ramp('#141230 #221c40 #3a2848'),
      sun: ramp('#e8806a #ffd0a0'), rim: hx('#ffb894'), shaft: hx('#d88a8a'),
      leaf: ramp('#1c1428 #2c1e30 #44283a #643844 #84484a'), litter: ramp('#6e2a34 #94403a #b8723e #7a5a3a'),
      snow: ramp('#5a5890 #8682b6 #b2aad4 #dcd0ea'), bark: ramp('#120e1e #20182c #34263a #503a48'), ink: hx('#0c0814'), tint: [hx('#2a2050'), 0.18], fall: ramp('#c8603a #e09a4a #a84038'), flake: hx('#f2e6f4'),
    },
    Moon: {
      haze: ramp('#080c22 #0e1634 #162446 #203458 #2e4a6e'), far: ramp('#0c1430 #122040'), canopy: ramp('#050818 #0a1026 #121c36'),
      sun: ramp('#6a84b8 #eef2ff'), rim: hx('#c4d4f4'), shaft: hx('#6a88c0'), moon: true,
      leaf: ramp('#0a0e1c #141a2c #20283c #303a4e #445066'), litter: ramp('#3a2a3a #54384a #6a5a5a #4a4a4a'),
      snow: ramp('#2a3c68 #42588a #6480ae #8ea8d0'), bark: ramp('#05081a #0c1226 #162036 #24304a'), ink: hx('#04060e'), tint: [hx('#1a2850'), 0.22], fall: ramp('#9a6a5a #b88a62 #7e4a4e'), flake: hx('#e4ecff'),
    },
  };


  // ---------------------------------------------------------------- Hedgehog
  // Coats: spines (deep, base, mid, tip), face and belly fur (shade, base, lit, pale).
  const HOGS = {
    Brown: { spine: ramp('#24181c #44302a #765842 #e0c8a0'), fur: ramp('#5e4232 #8a684e #b28d6c #d6b892') },
    Blond: { spine: ramp('#5c4c40 #8c7662 #bca484 #f6e8ca'), fur: ramp('#8c705c #b4967e #d2b698 #f0dcbe') },
    'Salt & Pepper': { spine: ramp('#201c26 #3c3644 #6c6472 #dce0e8'), fur: ramp('#4a3e44 #706264 #988a88 #c6b8b0') },
    Autumn: { spine: ramp('#2c1614 #5a2c1c #9a4c28 #eab868'), fur: ramp('#623828 #8e5638 #ba7c50 #e2aa78') },
    Albino: { spine: ramp('#8c7a74 #b4a298 #d8cac0 #f8f2e8'), fur: ramp('#b68c82 #d6aca0 #ecc8bc #fae6dc'), pinkNose: true },
  };
  // Evening light lines: sky (top .. horizon), hedge (deep, base, top), wall (deep, base, lit), lawn (deep .. lit),
  // warm lit pool, lamp (glow, pane, hot), ink (ambient-tinted, never #000), animal tint.
  const EVE = {
    Dusk: {
      sky: ramp('#1c1a44 #2e2a5c #4c346c #80497a #c46e7c'), hedge: ramp('#0e1424 #162034 #223044'), wall: ramp('#262440 #35324f #46415e'),
      lawn: ramp('#121c24 #18282a #203630 #2a4434'), pool: ramp('#3a5232 #586a3a #828846 #aea458'), lamp: ramp('#f0a050 #ffd47e #fff4cc'),
      ink: hx('#0b0914'), tint: [hx('#2a2450'), 0.14],
    },
    'Blue Hour': {
      sky: ramp('#0c1636 #14244c #1e3862 #2c507a #4a7092'), hedge: ramp('#081220 #0e1c2c #18283a'), wall: ramp('#1c2640 #26324e #34405e'),
      lawn: ramp('#0c1820 #122226 #182e2e #203c34'), pool: ramp('#344c30 #506636 #788440 #a4a254'), lamp: ramp('#f09a48 #ffd07a #fff2c8'),
      ink: hx('#080c16'), tint: [hx('#1a2a50'), 0.16],
    },
    Moonlit: {
      sky: ramp('#070b1e #0b122c #101b3a #18264a #24365c'), hedge: ramp('#060a14 #0b1220 #131e30'), wall: ramp('#141a30 #1e2640 #2a3452'),
      lawn: ramp('#0a101a #101a22 #16262a #1e3232'), pool: ramp('#32442c #4e5e34 #727a3e #9e9850'), lamp: ramp('#ec9644 #ffcc74 #fff2c4'),
      ink: hx('#060812'), tint: [hx('#18244a'), 0.2], moon: true,
    },
    'Misty Dawn': {
      sky: ramp('#3c3664 #5c4e7c #8c6a8e #c69298 #ecc2a4'), hedge: ramp('#1c2232 #2a3444 #3e4c58'), wall: ramp('#3e3850 #544c64 #6e647a'),
      lawn: ramp('#1c2a2a #283a34 #384e3e #4c6448'), pool: ramp('#566c44 #78884e #a0a45c #c8be74'), lamp: ramp('#f4b468 #ffe098 #fff6d4'),
      ink: hx('#161220'), tint: [hx('#54486c'), 0.1], mist: true,
    },
  };
  const LEAF_COLS = { Gold: ramp('#c89030 #e8b84c'), Red: ramp('#a8382a #d0602e'), Brown: ramp('#7a4a2a #a46a3a') };
  const BIG_LEAF = [K.spr(['....aa', '..aaaa', '.aaaba', 'aaabaa', 'aabaa.', 'b.aa..']), K.spr(['..a...', '.aaa..', 'aabaa.', 'aabaa.', '.aba..', '..b...']), K.spr(['.aaa...', 'aaaaaa.', 'bbbbbbb', '.aaaaa.', '..aa...'])];

  // Fast bounded additive light pool on g (used for interactive torchlight & legendary glow lures)
  function lightPool(g, cx, cy, r, col, str) {
    const { n, d } = g, r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dd = dx * dx + dy2;
        if (dd >= r2) continue;
        const a = (1 - Math.sqrt(dd) / r) * str;
        if (a > 0.03) d[row + x] = mix(d[row + x], col, a);
      }
    }
  }

  add({
    name: 'Hedgehog', countTraits: ["Flora","Skyline","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the hedgehog to curl or uncurl it; tap the lawn to toss an apple slice it trots over to eat; hold and drag to shine a torchlight that leads it around.',
    recipe: 'A hedgehog trundling across a dusk garden lawn beneath a cottage window, garden lantern, fairy-lit archway, glowing greenhouse or mossy hollow log. It sniffs, munches, and rustles leaves—sometimes trailed by a tiny hoglet, fireflies, mushrooms or dewy rain. Tap the hedgehog to curl it up, tap the grass to toss a treat it runs to eat, or drag a warm torchlight across the garden.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Hedgehog', ['Nebula Quill', 'Bioluminescent', 'Quantum Core']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw base R sequence deterministically so standard & legendary hash streams stay clean.
      const seed = R.int(1, 9999);
      const coatK = wpick(R, g, 'Brown', [['Brown', 42], ['Blond', 22], ['Salt & Pepper', 22], ['Autumn', 7], ['Albino', 7]]);
      const setK = wpick(R, g, 'Cottage', [['Cottage', 34], ['Lantern', 24], ['Garden Arch', 20], ['Greenhouse', 14], ['Hollow Log', 8]]);
      const skyK = wpick(R, g, 'Dusk', [['Dusk', 35], ['Blue Hour', 25], ['Moonlit', 22], ['Misty Dawn', 18]]);
      const detK = wpick(R, g, 'Fallen Leaves', [['Fallen Leaves', 36], ['Fireflies', 24], ['Mushrooms', 20], ['Dewy Rain', 12], ['Hoglet', 8]]);
      const leafK = wpick(R, g, 'Gold', [['Gold', 3], ['Red', 2], ['Brown', 2]]);
      const side = g.home ? -1 : R.sign();
      const hy = g.home ? 22 : R.int(19, 25);
      const footY = g.home ? 42 : R.int(40, 44);
      const xa = g.home ? 16 : R.int(13, 18), xb = g.home ? 35 : R.int(32, 37);
      const xm = Math.round((xa + xb) / 2 + R.range(-2, 2));
      const off = g.home ? 0 : R.range(0, 8), dir0 = g.home ? 1 : R.sign();

      // Shared walk + interactive state machine (used by Standard and all 3 Legendaries)
      const LEG = [['walk', 3.2], ['sniff', 1.9], ['walk', 3.2], ['munch', 2.8], ['turn', 0.5]];
      const legT = LEG.reduce((s, l) => s + l[1], 0);
      function whereBase(tau) {
        const u = ((tau + off) % (legT * 2) + legT * 2) % (legT * 2), legI = u < legT ? 0 : 1, dir = legI === 0 ? dir0 : -dir0;
        const A = dir > 0 ? xa : xb, Bx = dir > 0 ? xb : xa, M = xm;
        let v = u - legI * legT, x = A;
        for (let k = 0; k < LEG.length; k++) {
          const [pose, len] = LEG[k];
          if (v < len) {
            const w = v / len;
            if (k === 0) x = A + (M - A) * w; else if (k === 1) x = M; else if (k === 2) x = M + (Bx - M) * w; else x = Bx;
            return { x, dir: pose === 'turn' && w > 0.5 ? -dir : dir, pose, w };
          }
          v -= len;
        }
        return { x: Bx, dir: -dir, pose: 'turn', w: 1 };
      }

      // Reusable hedgehog renderer onto 34x34 canvas H (configurable colours & style flags)
      const H = canvas(34), LF = canvas(34);
      function makeHogRenderer(pal) {
        const { SP, FU, RIM, FRIM, ink, noseC, eyeGlint, style, glowPulse, linkC, starC, coreC } = pal;
        const quill = (x0, y0, ux, uy, len, tip, yMax) => {
          for (let k = 0; k < len - 1; k++) {
            const x = Math.round(x0 + ux * k), y = Math.round(y0 + uy * k) + 1;
            if (y <= yMax && x >= 0 && x < 34 && y >= 0 && y < 34 && H.d[y * 34 + x]) put(H, x, y, SP[0]);
          }
          for (let k = 0; k < len; k++) {
            const x = Math.round(x0 + ux * k), y = Math.round(y0 + uy * k);
            if (y > yMax) continue;
            put(H, x, y, k === len - 1 ? tip : k === 0 ? SP[1] : SP[2]);
          }
        };
        function coat(cx, cy, rx, ry, a0, a1, ls, spin, yMax, skip, lk, tPhase) {
          const LAY = style === 'quantum'
            ? [[0.36, 0.22, 3], [0.68, 0.34, 4], [0.98, 0.92, 4]]
            : [[0.3, 0.2, 3], [0.55, 0.25, 4], [0.78, 0.3, 4], [0.98, 0.85, 4]];
          LAY.forEach(([s, lift, len], li) => {
            const arc = (a1 - a0) * s * (rx + ry) / 2, m = Math.max(2, Math.round(arc / (style === 'quantum' ? 2.9 : 2.7)));
            for (let j = m - 1; j >= 0; j--) {
              const a = a0 + (a1 - a0) * (j + 0.5 + (li & 1 ? 0.5 : 0) + (K.hash(li, j, 31) - 0.5) * 0.45) / m;
              const ca = Math.cos(a), sa = Math.sin(a), x0 = cx + s * rx * ca, y0 = cy - s * ry * sa;
              if (skip && skip(x0, y0)) continue;
              let tx = -rx * sa * spin, ty = -ry * ca * spin, nx = ca / rx, ny = -sa / ry;
              const tl = Math.hypot(tx, ty) || 1, nl = Math.hypot(nx, ny) || 1;
              let ux = tx / tl + (lift + lk) * nx / nl, uy = ty / tl + (lift + lk) * ny / nl;
              const ul = Math.hypot(ux, uy); ux /= ul; uy /= ul;
              const L = len + (K.hash(j, li, 47) < 0.3 ? 1 : 0);
              let tipC = SP[3];
              if (style === 'bio') {
                const wave = Math.sin(a * 2.2 - tPhase * 3.8 + li * 0.7);
                tipC = wave > 0.35 ? RIM : wave > -0.2 ? SP[3] : SP[2];
              } else if (style === 'astral') {
                const wave = Math.sin(a * 3.1 - tPhase * 3.0 + li * 1.1);
                tipC = wave > 0.42 ? (starC || RIM) : wave > -0.15 ? RIM : SP[3];
              } else if (style === 'quantum') {
                const wave = Math.sin(a * 2.5 - tPhase * 4.6 + li * 0.9);
                tipC = (li === LAY.length - 1 && wave > 0.15) ? RIM : wave > 0.3 ? RIM : SP[3];
              } else {
                const lit = li === LAY.length - 1 && ca * ls > -0.2;
                tipC = lit ? RIM : SP[3];
              }
              quill(x0, y0, ux, uy, L, tipC, yMax);
            }
          });
        }
        return function drawHog(o, ls, tPhase) {
          H.d.fill(0); LF.d.fill(0);
          const hd = o.head || 0, by = 24 + (o.bob || 0);
          if (o.ball) {
            const cx = 16, cy = by - 7.5, r = 6.6;
            K.ell(H, cx, cy, r, r, (x, y, nx, ny) => (ny > 0.45 ? SP[0] : SP[1]));
            coat(cx, cy, r, r, 0, TAU, ls, 1, by, null, 0.5, tPhase);
            if (style === 'astral') {
              const pts = [[cx - 4, cy - 1], [cx - 1, cy - 4], [cx + 3, cy - 3], [cx + 4, cy + 1], [cx, cy + 3]];
              for (let k = 0; k < pts.length; k++) {
                const a = pts[k], b = pts[(k + 1) % pts.length];
                X.line(H, a[0], a[1], b[0], b[1], (x, y) => put(H, x, y, linkC || RIM));
              }
              for (const [px, py] of pts) put(H, px, py, starC || RIM);
              put(H, cx, cy, starC || RIM);
            } else if (style === 'quantum') {
              K.ell(H, cx, cy, 2.6, 2.6, (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.55 ? (coreC || RIM) : SP[3]));
              for (let k = -6; k <= 6; k++) put(H, cx + k, Math.round(cy + Math.sin(k * 0.45 + tPhase * 4) * 1.4), RIM);
            }
            if (o.peek) {
              K.ell(LF, cx + 5, by - 3, 3.4, 2.4, (x, y, nx, ny) => (ny < -0.3 ? FRIM : FU[3]));
              rect(LF, cx + 8, by - 3, 2, 1, FU[2]);
              rect(LF, cx + 9, by - 4, 2, 2, noseC); put(LF, cx + 10, by - 4, eyeGlint);
              rect(LF, cx + 5, by - 5, 2, 2, style === 'quantum' ? RIM : ink); put(LF, cx + 6, by - 5, eyeGlint);
              seam(H, LF, FU[0]);
            }
            return;
          }
          const st = o.step || 0;
          for (const [fx, ph] of [[6, 0], [10, 1], [18, 1], [22, 0]]) {
            const lf = st === ph ? 1 : 0;
            rect(H, fx + lf, by - 2 - lf, 2, 2, FU[0]);
            put(H, fx + 2 + lf, by - 1 - lf, ink);
          }
          const cx = 13.5, cy = by - 4, rx = 12, ry = 10.5;
          for (let x = 2; x <= 24; x++) {
            const yb = cy + 1 + ((x * 7 + 3) % 3 === 0 ? 1 : 0);
            for (let y = cy; y <= yb; y++) put(H, x, y, y === yb ? FU[0] : (x - cx) * ls > 1 ? FU[2] : FU[1]);
          }
          const fy = by - 7 + hd, nz = o.nose || 0;
          K.ell(LF, 24, fy + 0.5, 4.6, 3.9, (x, y, nx, ny) => ((ny < -0.5 || nx * ls > 0.45) && ny < 0.35 ? FRIM : ny > 0.5 ? FU[2] : FU[3]));
          const tilt = 0.45 + hd * 0.2;
          for (let q = 0; q < 5; q++) {
            const x = 28 + q, y0 = Math.round(fy - 1 + q * tilt), h = Math.max(1, Math.round(4 - q * 0.75));
            for (let k = 0; k < h; k++) put(LF, x, y0 + k, k === 0 ? (ls > 0 ? FRIM : FU[3]) : k === h - 1 && h > 2 ? FU[2] : FU[3]);
          }
          const nx0 = 32, ny0 = Math.round(fy - 1 + 4 * tilt) + nz;
          rect(LF, nx0, ny0, 2, 2, noseC); put(LF, nx0 + 1, ny0, eyeGlint);
          if (o.jaw) put(LF, 29, fy + 3, FU[0]);
          if (style === 'quantum') {
            // Glowing futuristic visor eye slit
            rect(LF, 24, fy - 1, 3, 2, ink);
            rect(LF, 25, fy - 1, 2, 1, RIM);
            put(LF, 26, fy - 1, eyeGlint);
          } else {
            rect(LF, 25, fy - 1, 2, 2, ink); put(LF, 26, fy - 1, eyeGlint);
          }
          rect(LF, 21, fy - 3, 2, 2, FU[1]); put(LF, 21, fy - 2, style === 'quantum' ? RIM : ink);
          K.ell(H, cx, cy, rx - 0.6, ry - 0.6, (x, y, nx, ny) => (y > cy - 1 ? null : y > cy - 3 ? SP[0] : SP[1]));
          coat(cx, cy, rx, ry, 0.42, Math.PI, ls, 1, cy, (x, y) => x > 21 && y > fy - 3, 0, tPhase);
          if (style === 'astral') {
            // Open graceful star-constellation arc across the hedgehog's domed spine!
            const pts = [[6, by - 6], [10, by - 12], [16, by - 13], [21, by - 9]];
            for (let k = 0; k < pts.length - 1; k++) X.line(H, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => put(H, x, y, linkC || RIM));
            for (let k = 0; k < pts.length; k++) {
              const [px, py] = pts[k];
              put(H, px, py, starC || RIM);
              if (Math.sin(tPhase * 4 + k * 1.4) > 0.35) { put(H, px - 1, py, RIM); put(H, px + 1, py, RIM); }
            }
          } else if (style === 'quantum') {
            // Pulsing miniature plasma containment core diamond + clean-room armor ridge on flank
            const pulse = Math.sin(tPhase * 5) > 0;
            rect(H, 13, by - 9, 3, 3, SP[0]);
            put(H, 14, by - 8, pulse ? (coreC || RIM) : RIM);
            put(H, 13, by - 8, RIM); put(H, 15, by - 8, RIM); put(H, 14, by - 9, RIM); put(H, 14, by - 7, RIM);
            // Crisp specular ceramic ridge on top dome
            put(H, 11, by - 13, FRIM); put(H, 12, by - 13, FRIM); put(H, 13, by - 13, FRIM);
          }
          if (glowPulse) {
            put(LF, 26, fy - 1, RIM);
          }
          seam(H, LF, FU[0]);
        };
      }

      // Interactive controller shared by Standard and all 3 Legendaries (zero R calls!)
      function makeController(initX, initDir, footLine, xMin = 9, xMax = n - 10) {
        let curX = cl(initX, xMin, xMax), curDir = initDir, lastT = 0, curlEnd = -1, curlStart = -10, tapSeq = 0;
        let treat = null; // { x, y, vx, vy, landY, state: 'air'|'ground'|'eat', eatEnd, kind }
        const pops = [];  // { x, y, vx, vy, life, t0, c }
        const tracks = []; // fading pawprints / ripples { x, y, t0 }
        let stepAccum = 0;

        function spawnPops(px, py, count, t, colIdx) {
          for (let k = 0; k < count; k++) {
            const h1 = K.hash(tapSeq * 13 + k, Math.round(px), 701);
            const h2 = K.hash(tapSeq * 17 + k, Math.round(py), 709);
            const ang = -Math.PI * (0.15 + h1 * 0.7);
            const spd = 8 + h2 * 14;
            pops.push({ x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, t0: t, life: 0.55 + h1 * 0.35, c: colIdx ? colIdx : (k & 1) });
          }
          if (pops.length > 28) pops.splice(0, pops.length - 28);
        }

        function step(t, dt) {
          const ddt = cl(t - lastT, 0, 0.25);
          lastT = t;
          // Handle taps
          for (const tp of g.input.taps()) {
            tapSeq++;
            const tx = cl(tp.x * n, 2, n - 3), ty = cl(tp.y * n, 2, n - 3);
            const onHog = Math.hypot(tx - curX, ty - (footLine - 7)) < 11.5;
            if (onHog) {
              if (t < curlEnd) {
                // Tap while curled -> happy bounce-unroll!
                curlEnd = t + 0.15;
                spawnPops(curX, footLine - 8, 6, t, 1);
              } else {
                curlStart = t;
                curlEnd = t + 4.2;
                spawnPops(curX, footLine - 7, 7, t, 0);
              }
            } else {
              // Toss a treat from tap point to the lawn!
              const targetX = cl(tx, xMin, xMax);
              const startY = Math.min(ty, footLine - 5);
              treat = { x: targetX, y: startY, vx: 0, vy: -8, landY: footLine - 1, state: 'air', eatEnd: 0, kind: tapSeq % 3 };
              spawnPops(tx, ty, 6, t, 1);
              if (t < curlEnd) curlEnd = t; // Tempted out of ball by snack!
            }
          }

          // Update treat physics
          if (treat) {
            if (treat.state === 'air') {
              treat.vy += 42 * ddt;
              treat.y += treat.vy * ddt;
              if (treat.y >= treat.landY) {
                treat.y = treat.landY;
                treat.state = 'ground';
                spawnPops(treat.x, treat.landY, 5, t, 0);
              }
            } else if (treat.state === 'eat' && t >= treat.eatEnd) {
              treat = null;
            }
          }

          // Determine hedgehog pose and position
          const dragging = !!(g.input.down && g.input.inside);
          const dragX = dragging ? cl(g.input.x * n, 2, n - 3) : 0;
          const dragY = dragging ? cl(g.input.y * n, 2, n - 3) : 0;

          const o = {};
          const curled = t < curlEnd;
          if (curled) {
            const cs = t - curlStart, rem = curlEnd - t;
            o.ball = cs > 0.12 && rem > 0.45;
            o.peek = rem < 1.55;
            if (cs > 0.35 && rem > 1.7) o.bob = Math.sin(cs * 4) > 0.65 ? -1 : 0;
            if (!o.ball) o.head = 1;
          } else if (treat && treat.state !== 'eat') {
            const dx = treat.x - curX;
            const stopDist = 11;
            if (Math.abs(dx) > stopDist) {
              curDir = dx > 0 ? 1 : -1;
              curX = cl(curX + curDir * 14 * ddt, xMin, xMax);
              o.step = Math.floor(t * 7) & 1; o.bob = o.step ? -1 : 0; o.nose = -1;
            } else if (treat.state === 'ground') {
              curDir = dx >= 0 ? 1 : -1;
              treat.state = 'eat';
              treat.eatEnd = t + 1.6;
              o.head = 2; o.jaw = 1;
              spawnPops(treat.x, treat.landY - 2, 4, t, 1);
            } else {
              curDir = dx >= 0 ? 1 : -1;
              o.head = -1; o.nose = (Math.floor(t * 10) & 1) ? -1 : 0;
            }
          } else if (treat && treat.state === 'eat') {
            o.head = 2; o.jaw = Math.floor(t * 7) & 1;
            if ((Math.floor(t * 12) % 4) === 0 && ddt > 0) spawnPops(treat.x, treat.landY - 1, 1, t, 1);
          } else if (dragging) {
            const dx = cl(dragX, xMin, xMax) - curX;
            if (Math.abs(dx) > 6) {
              curDir = dx > 0 ? 1 : -1;
              curX = cl(curX + curDir * 12.5 * ddt, xMin, xMax);
              o.step = Math.floor(t * 6) & 1; o.bob = o.step ? -1 : 0; o.nose = -1;
            } else {
              curDir = dx >= 0 ? 1 : -1;
              o.head = dragY < footLine - 14 ? -1 : 0;
              o.nose = (Math.floor(t * 10) & 1) ? -1 : 0;
            }
          } else {
            // Smoothly rejoin ambient loop without jarring teleport
            const w = whereBase(t);
            const wx = cl(w.x, xMin, xMax);
            const dx = wx - curX;
            if (Math.abs(dx) > 1.5 && t > 0.2) {
              curDir = dx > 0 ? 1 : -1;
              curX = cl(curX + cl(dx, -11 * ddt, 11 * ddt), xMin, xMax);
              o.step = Math.floor(t * 5) & 1; o.bob = o.step ? -1 : 0;
            } else {
              curX = wx; curDir = w.dir;
              if (w.pose === 'walk') { o.step = Math.floor(t * 4) & 1; o.bob = o.step ? -1 : 0; o.nose = Math.floor(t * 2) % 3 === 0 ? -1 : 0; }
              else if (w.pose === 'sniff') { o.head = -1; o.nose = (Math.floor(t * 9) & 1) ? -1 : 0; }
              else if (w.pose === 'munch') { o.head = 2; o.jaw = Math.floor(t * 5) & 1; }
            }
          }

          stepAccum += ddt;
          if (!o.ball && (o.step !== undefined) && stepAccum > 0.35) {
            stepAccum = 0;
            tracks.push({ x: Math.round(curX), y: footLine, t0: t });
            if (tracks.length > 10) tracks.shift();
          }

          return { x: curX, dir: curDir, o, treat, pops, tracks, dragging, dragX, dragY, curled };
        }
        return { step };
      }

      // ============================================================ LEGENDARY 1: NEBULA QUILL (Astral/Space)
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const riftK = wpick(LR, [['Aurora Borealis', 38], ['Supernova Rose', 32], ['Ultraviolet Void', 30]]);
        const horK = wpick(LR, [['Cosmic Rift', 38], ['Ringed Exoplanet', 32], ['Eclipse Corona', 30]]);
        const chartK = wpick(LR, [['Gold Chart', 38], ['Ice Filigree', 32], ['Nova Sparks', 30]]);
        T(g, 'Rift', riftK); T(g, 'Horizon', horK); T(g, 'Constellation', chartK);

        const NP = {
          'Aurora Borealis': { space: ramp('#05081a #0a122e #122048 #1c3464'), aurora: ramp('#124a60 #1f92a0 #4ae2cc #b8fff2'), veil2: hx('#6a52d8'), ink: hx('#040714') },
          'Supernova Rose': { space: ramp('#0c0516 #1a0a2a #2e1340 #481e56'), aurora: ramp('#7a1c58 #c83a78 #f67ea4 #ffd6e4'), veil2: hx('#f49a48'), ink: hx('#080412') },
          'Ultraviolet Void': { space: ramp('#06051a #100c34 #1e1654 #34247c'), aurora: ramp('#4a2898 #7c4ce0 #b484ff #e6d4ff'), veil2: hx('#38c8f4'), ink: hx('#050414') },
        }[riftK];
        const CP = {
          'Gold Chart': { link: hx('#d8a648'), star: hx('#fff6c8'), rim: hx('#ffe28a'), fur: ramp('#101730 #1e2a50 #3a4e7c #8c96b4') },
          'Ice Filigree': { link: hx('#62d8f8'), star: hx('#f4fdff'), rim: hx('#a8f0ff'), fur: ramp('#0c182e #182e4e #2e567c #7cb8dc') },
          'Nova Sparks': { link: hx('#f08648'), star: hx('#fff2d2'), rim: hx('#ffbe78'), fur: ramp('#1a1028 #321c44 #5e3058 #b46c72') },
        }[chartK];

        const lSide = LR.sign(), lFoot = 40;
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        // Deep cosmic space with one graceful sweeping aurora veil ribbon (leaving open dark space so planet & hog pop!)
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const ribY = 20 + Math.sin(x * 0.1 + lSide) * 5.5 - (x - 25) * lSide * 0.18;
          const dist = Math.abs(y - ribY);
          const curt = Math.sin(x * 0.28 + seed) * 0.5 + 0.5;
          const a = cl((1 - dist / 9.5) * (0.65 + curt * 0.35) + X.dith4(x, y) * 0.16 - 0.1, 0, 1);
          let c = NP.space[cl(Math.floor((y / n) * 1.9 + X.dith4(x, y) * 0.35), 0, 2)];
          if (y < lFoot - 2 && a > 0.36) {
            c = a > 0.78 ? NP.aurora[2] : a > 0.56 ? NP.aurora[1] : NP.aurora[0];
            if (y < ribY - 1 && a > 0.45 && a < 0.72) c = mix(c, NP.veil2, 0.42);
          }
          bg[y * n + x] = c;
        }

        // Dramatic Celestial Horizon Centerpiece (3 distinct silhouettes)
        const cx = lSide < 0 ? 37 : 12, cy = 11;
        if (horK === 'Cosmic Rift') {
          // Luminous diagonal starlight constellation rift tearing open deep space!
          for (let k = -22; k <= 22; k++) {
            const rx = Math.round(25 + k * lSide * -0.95);
            const ry = Math.round(13 - k * 0.36 + Math.sin(k * 0.25) * 1.4);
            const w = Math.max(1, Math.round(3.6 - Math.abs(k) * 0.12));
            for (let dy = -w; dy <= w; dy++) {
              const py = ry + dy;
              if (rx < 0 || rx >= n || py < 1 || py >= lFoot - 5) continue;
              const d0 = Math.abs(dy) / Math.max(1, w);
              bg[py * n + rx] = d0 < 0.25 ? CP.star : d0 < 0.58 ? NP.aurora[3] : d0 < 0.85 ? NP.aurora[2] : NP.veil2;
            }
          }
          // Pin bright rift stars along the tear
          for (const k of [-14, -5, 4, 13]) {
            const sx = Math.round(25 + k * lSide * -0.95), sy = Math.round(13 - k * 0.36);
            put(G, sx, sy, CP.star); put(G, sx - 1, sy, CP.rim); put(G, sx + 1, sy, CP.rim); put(G, sx, sy - 1, CP.rim); put(G, sx, sy + 1, CP.rim);
          }
        } else if (horK === 'Ringed Exoplanet') {
          // Massive lit exoplanet with dramatic tilted double ring
          K.glow(G, cx, cy, 13, NP.aurora[1], 4, 0.38);
          for (let k = -11; k <= 11; k++) {
            const rx = Math.round(cx + k), ry = Math.round(cy + k * 0.34 - 1.5);
            if (k * k > 28) put(G, rx, ry, NP.aurora[2]);
          }
          K.ell(G, cx, cy, 6.2, 6.2, (x, y, nx, ny) => {
            const lit = -nx * lSide * 0.7 - ny * 0.55;
            const stripe = Math.sin(ny * 7 + nx * 1.5) > 0.35;
            if (lit > 0.52) return CP.rim;
            if (lit > 0.15) return stripe ? NP.aurora[2] : NP.veil2;
            if (lit > -0.25) return stripe ? NP.aurora[1] : NP.space[3];
            return NP.space[1];
          });
          for (let k = -11; k <= 11; k++) {
            const rx = Math.round(cx + k), ry = Math.round(cy + k * 0.34 + 1.4);
            put(G, rx, ry, Math.abs(k) < 7 ? CP.star : NP.aurora[3]);
            if (Math.abs(k) < 9) put(G, rx, ry + 1, CP.link);
          }
        } else {
          // Blazing Total Solar Eclipse with incandescent corona streamers & diamond ring!
          K.glow(G, cx, cy, 14, NP.aurora[1], 4, 0.45);
          for (let k = 0; k < 12; k++) {
            const ang = k * TAU / 12 + 0.15;
            const len = (k & 1) ? 10.5 : 13.5;
            for (let r = 6; r < len; r++) {
              const px = Math.round(cx + Math.cos(ang) * r), py = Math.round(cy + Math.sin(ang) * r);
              if (px >= 0 && px < n && py >= 0 && py < lFoot - 4) put(G, px, py, r < 8.5 ? CP.rim : NP.aurora[2]);
            }
          }
          K.ell(G, cx, cy, 6.0, 6.0, CP.rim);
          K.ell(G, cx, cy, 4.9, 4.9, NP.space[0]);
          // Blazing diamond-ring flare on upper-facing rim
          const fx = cx - lSide * 4, fy = cy - 3;
          rect(G, fx - 1, fy - 1, 2, 2, CP.star);
          put(G, fx - 2, fy, CP.rim); put(G, fx + 2, fy, CP.rim); put(G, fx, fy - 2, CP.rim); put(G, fx, fy + 2, CP.rim);
        }

        // Background star-chart constellation in the opposite upper corner
        const cPts = lSide < 0 ? [[5, 6], [10, 4], [15, 8], [11, 13]] : [[44, 6], [39, 4], [34, 8], [38, 13]];
        for (let k = 0; k < cPts.length - 1; k++) X.line(G, cPts[k][0], cPts[k][1], cPts[k + 1][0], cPts[k + 1][1], (x, y) => put(G, x, y, mix(bg[y * n + x], CP.link, 0.55)));
        for (const [sx, sy] of cPts) put(G, sx, sy, CP.star);

        // Luminous Stardust Rift Bridge floor (lFoot = 40) + floating astral crystal shards below
        for (let x = 0; x < n; x++) {
          const ridge = Math.round(lFoot + Math.sin(x * 0.14 + lSide) * 1.2);
          for (let y = ridge; y < n; y++) {
            const dy = y - ridge;
            let c;
            if (dy === 0) c = (x % 6 === 0) ? CP.star : CP.rim;
            else if (dy === 1) c = NP.aurora[2];
            else if (dy === 2) c = NP.aurora[1];
            else if (dy < 5) c = (X.dith4(x, y) > 0.5) ? NP.aurora[0] : NP.space[2];
            else c = NP.space[dy > 7 ? 0 : 1];
            bg[y * n + x] = c;
          }
        }
        // Floating crystalline stardust shards beneath the bridge
        for (const [sx, sy] of [[8, 45], [21, 46], [35, 45], [44, 46]]) {
          put(G, sx, sy, CP.star); put(G, sx - 1, sy + 1, NP.aurora[2]); put(G, sx + 1, sy + 1, NP.aurora[1]);
        }

        const drawHog = makeHogRenderer({
          SP: [NP.space[0], NP.space[2], NP.aurora[1], NP.aurora[2]],
          FU: CP.fur,
          RIM: CP.rim, FRIM: CP.star,
          ink: NP.ink, noseC: CP.star, eyeGlint: CP.star,
          linkC: CP.link, starC: CP.star, style: 'astral', glowPulse: true,
        });
        const stars = [];
        for (let k = 0; k < 20; k++) stars.push({ x: LR.int(2, n - 3), y: LR.int(2, lFoot - 4), ph: LR.range(0, TAU), big: k < 6 });
        const motes = [];
        for (let k = 0; k < 10; k++) motes.push({ x: LR.range(2, n - 2), y: LR.range(lFoot - 12, lFoot), sp: LR.range(2.2, 4.2), ph: LR.range(0, TAU) });
        const ctrl = makeController(25, -lSide, lFoot);

        return (t, dt) => {
          d.set(bg);
          const st = ctrl.step(t, dt);
          // Twinkling cosmic starfield with 4-point cross flares
          for (const s of stars) {
            const tw = Math.sin(t * 3.4 + s.ph);
            if (tw > -0.3) {
              put(g, s.x, s.y, tw > 0.55 ? CP.star : NP.aurora[3]);
              if (s.big && tw > 0.65) {
                put(g, s.x - 1, s.y, NP.aurora[2]); put(g, s.x + 1, s.y, NP.aurora[2]);
                put(g, s.x, s.y - 1, NP.aurora[2]); put(g, s.x, s.y + 1, NP.aurora[2]);
              }
            }
          }
          // Soft starlight underglow around the astral hedgehog
          lightPool(g, st.x, lFoot - 6, 12, NP.aurora[1], 0.28);
          // Interactive gravity-well star beacon on drag!
          if (st.dragging) {
            lightPool(g, st.dragX, st.dragY, 13, CP.rim, 0.42);
            const dx0 = Math.round(st.dragX), dy0 = Math.round(st.dragY);
            put(g, dx0, dy0, CP.star);
            put(g, dx0 - 2, dy0, CP.rim); put(g, dx0 + 2, dy0, CP.rim);
            put(g, dx0, dy0 - 2, CP.rim); put(g, dx0, dy0 + 2, CP.rim);
          }
          // Glowing starlight pawprints on the stardust bridge
          for (const tr of st.tracks) {
            const age = t - tr.t0; if (age < 0 || age > 2.0) continue;
            const c = mix(NP.aurora[1], CP.star, (1 - age / 2.0) * 0.8);
            put(g, tr.x, tr.y, c); put(g, tr.x + 1, tr.y, c);
          }
          // Dropped glowing star-shard / comet treat
          if (st.treat && st.treat.state !== 'eat') {
            const tx = Math.round(st.treat.x), ty = Math.round(st.treat.y);
            lightPool(g, tx, ty, 6, CP.rim, 0.45);
            put(g, tx, ty, CP.star);
            for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(g, tx + dx, ty + dy, CP.rim);
          }
          const flip = st.dir < 0;
          const dynLs = st.dragging ? (st.dragX < st.x ? -1 : 1) : (flip ? 1 : -1);
          drawHog(st.o, flip ? -dynLs : dynLs, t);
          // Crisp luminous constellation outline around the astral hedgehog!
          paste(g, H, Math.round(st.x) - 17, lFoot - 23, flip, NP.ink);
          // Rising aurora stardust motes
          for (const m of motes) {
            const my = Math.round(lFoot - ((t * m.sp + m.ph * 3) % 16));
            const mx = Math.round((m.x + Math.sin(t * 1.4 + m.ph) * 3 + n) % n);
            put(g, mx, my, Math.sin(t * 4 + m.ph) > 0.2 ? CP.star : NP.aurora[2]);
          }
          // Supernova starburst sparks on tap
          for (const p of st.pops) {
            const age = t - p.t0; if (age < 0 || age > p.life) continue;
            const px = Math.round(p.x + p.vx * age), py = Math.round(p.y + p.vy * age + 10 * age * age);
            put(g, px, py, p.c ? CP.star : NP.aurora[3]);
          }
        };
      }

      // ============================================================ LEGENDARY 2: BIOLUMINESCENT
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const glowK = wpick(LR, [['Cyan Spore', 38], ['Orchid Pulse', 32], ['Amber Mycelium', 30]]);
        const cavK = wpick(LR, [['Crystal Grotto', 36], ['Giant Caps', 34], ['Mirror Pool', 30]]);
        const sporeK = wpick(LR, [['Drifting', 38], ['Swirling', 32], ['Firefly Drift', 30]]);
        T(g, 'Glow', glowK); T(g, 'Cavern', cavK); T(g, 'Spores', sporeK);

        const BP = {
          'Cyan Spore': { sky: ramp('#060714 #0b0e24 #121838 #1a244c'), glow: ramp('#145a78 #28b4cc #6cf0f4 #d6ffff'), sec: hx('#8a68e8'), ink: hx('#060712') },
          'Orchid Pulse': { sky: ramp('#0a0616 #160c28 #24143e #361e56'), glow: ramp('#6a1e6c #c842b4 #f284e0 #ffe0fa'), sec: hx('#58c8e8'), ink: hx('#080512') },
          'Amber Mycelium': { sky: ramp('#0c0712 #1a0f20 #2a1830 #3e2440'), glow: ramp('#7a3214 #d46c24 #f8b048 #fff0b4'), sec: hx('#e86888'), ink: hx('#09050e') },
        }[glowK];
        const lSide = LR.sign(), lFoot = cavK === 'Mirror Pool' ? 36 : 41;
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, lFoot, BP.sky);
        // Cavern floor (or mirror pool water strip!)
        for (let y = lFoot; y < n; y++) for (let x = 0; x < n; x++) {
          const v = (y - lFoot) / Math.max(1, n - lFoot);
          bg[y * n + x] = cavK === 'Mirror Pool'
            ? mix(BP.sky[0], BP.glow[0], 0.25 + (1 - v) * 0.25 + (X.dith4(x, y) * 0.08))
            : mix(BP.sky[1], BP.glow[0], Math.max(0, 0.32 - v * 0.25));
        }
        // Cavern architecture
        if (cavK === 'Crystal Grotto') {
          for (const [cx, w, h] of [[4, 5, 22], [11, 4, 15], [44, 5, 24], [38, 3, 14]]) {
            const sx = lSide < 0 ? cx : n - 1 - cx;
            tri(G, sx, lFoot - h, sx - w, sx + w, lFoot, (x, y, u, v) => (u < 0.35 ? BP.glow[2] : u < 0.7 ? BP.glow[1] : BP.glow[0]));
            K.glow(G, sx, lFoot - h * 0.55, 8, BP.glow[1], 3, 0.32);
          }
        } else if (cavK === 'Giant Caps') {
          for (const [mx, my, rx, ry] of [[10, 18, 9, 4.5], [39, 15, 10, 5], [26, 12, 6, 3]]) {
            const sx = lSide < 0 ? mx : n - 1 - mx;
            rect(G, Math.round(sx - 1), my + 2, 2, lFoot - my - 2, mix(BP.sky[3], BP.glow[0], 0.5));
            K.glow(G, sx, my, rx + 4, BP.glow[1], 3, 0.35);
            K.ell(G, sx, my, rx, ry, (x, y, nx, ny) => (ny > 0.35 ? BP.glow[3] : ny < -0.2 ? BP.glow[1] : BP.glow[2]));
          }
        } else {
          // Mirror Pool: hanging glowing stalactites from ceiling + bioluminescent lily-mushrooms
          for (let k = 0; k < 7; k++) {
            const sx = 4 + k * 7, sh = 6 + ((k * 5 + seed) % 8);
            for (let y = 0; y <= sh; y++) {
              const hw = Math.max(0, Math.round((1 - y / sh) * 2.4));
              for (let x = sx - hw; x <= sx + hw; x++) put(G, x, y, y >= sh - 1 ? BP.glow[3] : y > sh * 0.55 ? BP.glow[1] : BP.sky[2]);
            }
          }
          K.glow(G, 25, lFoot - 2, 16, BP.glow[0], 4, 0.45);
        }
        // Small glowing toadstools along the cavern edge
        for (let k = 0; k < 5; k++) {
          const mx = 5 + k * 10 + (seed % 3), my = lFoot - 2 - (k & 1);
          put(G, mx, my + 1, BP.glow[0]);
          rect(G, mx - 1, my, 3, 1, BP.glow[2]);
          put(G, mx, my - 1, BP.glow[3]);
        }

        const drawHog = makeHogRenderer({
          SP: [BP.sky[1], BP.sky[3], BP.glow[1], BP.glow[2]],
          FU: [BP.sky[1], BP.sky[2], BP.glow[0], BP.glow[1]],
          RIM: BP.glow[3], FRIM: BP.glow[2],
          ink: BP.ink, noseC: BP.glow[2], eyeGlint: BP.glow[3],
          style: 'bio', glowPulse: true,
        });
        const spores = [];
        for (let k = 0; k < 16; k++) spores.push({ x: LR.range(2, n - 2), y: LR.range(3, lFoot - 2), sp: LR.range(1.6, 3.6), ph: LR.range(0, TAU), big: k < 5 });
        const ctrl = makeController(25, -lSide, lFoot);

        return (t, dt) => {
          d.set(bg);
          const st = ctrl.step(t, dt);
          // Ambient bioluminescent halo around the hedgehog
          lightPool(g, st.x, lFoot - 8, 13, BP.glow[1], 0.28);
          if (st.dragging) lightPool(g, st.dragX, st.dragY, 12, BP.glow[2], 0.48);
          // Glowing fading pawprints on the cavern floor
          for (const tr of st.tracks) {
            const age = t - tr.t0; if (age < 0 || age > 2.2) continue;
            const c = mix(BP.sky[1], BP.glow[2], (1 - age / 2.2) * 0.7);
            put(g, tr.x, tr.y, c); put(g, tr.x + 1, tr.y, c);
          }
          // Dropped glowing spore-berry
          if (st.treat && st.treat.state !== 'eat') {
            const tx = Math.round(st.treat.x), ty = Math.round(st.treat.y);
            lightPool(g, tx, ty, 6, BP.glow[2], 0.45);
            rect(g, tx - 1, ty - 1, 2, 2, BP.glow[3]);
          }
          const flip = st.dir < 0;
          drawHog(st.o, flip ? 1 : -1, t);
          paste(g, H, Math.round(st.x) - 17, lFoot - 23, flip, BP.ink);
          // Mirror pool reflection below lFoot!
          if (cavK === 'Mirror Pool') {
            const hx0 = Math.round(st.x) - 17;
            for (let ry = 0; ry < Math.min(12, n - lFoot - 1); ry++) {
              const srcY = lFoot - 2 - ry, dstY = lFoot + 1 + ry;
              const rip = Math.round(Math.sin(t * 4 + ry * 0.9) * 0.9);
              for (let rx = Math.max(0, hx0); rx < Math.min(n, hx0 + 34); rx++) {
                const sx = cl(rx + rip, 0, n - 1);
                const px = d[srcY * n + sx];
                if (px !== bg[srcY * n + sx]) d[dstY * n + rx] = mix(d[dstY * n + rx], px, 0.38 * (1 - ry / 13));
              }
            }
          }
          // Drifting / swirling luminous spores
          for (const s of spores) {
            let sx, sy;
            if (sporeK === 'Swirling') {
              const ang = t * 0.7 + s.ph;
              sx = Math.round((s.x + Math.cos(ang) * 5 + n) % n);
              sy = Math.round(cl(s.y + Math.sin(ang * 1.3) * 3, 2, lFoot - 2));
            } else if (sporeK === 'Firefly Drift') {
              sx = Math.round((s.x + Math.sin(t * 1.1 + s.ph) * 6 + n) % n);
              sy = Math.round(cl(s.y + Math.cos(t * 1.6 + s.ph) * 4, 2, lFoot - 2));
            } else {
              sx = Math.round((s.x + Math.sin(t * 0.8 + s.ph) * 2.5 + n) % n);
              sy = Math.round(((s.y - t * s.sp) % (lFoot - 2) + (lFoot - 2)) % (lFoot - 2));
            }
            const pulse = Math.sin(t * 4 + s.ph) > 0;
            put(g, sx, sy, pulse ? BP.glow[3] : (s.big ? BP.sec : BP.glow[2]));
          }
          // Burst spores on tap
          for (const p of st.pops) {
            const age = t - p.t0; if (age < 0 || age > p.life) continue;
            const px = Math.round(p.x + p.vx * age), py = Math.round(p.y + p.vy * age + 10 * age * age);
            put(g, px, py, p.c ? BP.glow[3] : BP.sec);
          }
        };
      }

      // ============================================================ LEGENDARY 3: QUANTUM CORE (Futuristic)
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const coreK = wpick(LR, [['Arc Cyan', 38], ['Ion Magenta', 32], ['Fusion Gold', 30]]);
        const chamK = wpick(LR, [['Maglev Rings', 38], ['Hex Viewport', 32], ['Cryo Pillars', 30]]);
        const chasK = wpick(LR, [['Ceramic White', 38], ['Stealth Slate', 32], ['Holo-Core', 30]]);
        T(g, 'Plasma', coreK); T(g, 'Chamber', chamK); T(g, 'Chassis', chasK);

        const PL = {
          'Arc Cyan': { e: ramp('#0c5c88 #1cb8e8 #68f0ff #e6ffff'), sec: hx('#4884ff') },
          'Ion Magenta': { e: ramp('#6c1470 #c830c0 #ff74f0 #ffe6fc'), sec: hx('#58c8ff') },
          'Fusion Gold': { e: ramp('#883c0c #e08218 #ffc844 #fff8c8'), sec: hx('#ff6438') },
        }[coreK];
        const SLATE = ramp('#0f1626 #19243a #273752 #3c506e');
        const CLEAN = ramp('#8aa0b6 #b4c8dc #d8e6f4 #f2f8ff');
        const INK = hx('#0b101e');
        const lSide = LR.sign(), lFoot = 40;
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // Recessed cool-slate clean-room containment bay + architectural paneling
        K.bands(G, 0, lFoot, [SLATE[0], SLATE[1], SLATE[2], SLATE[1]]);
        for (let y = 5; y < lFoot; y++) for (let x = 4; x < n - 4; x++) {
          if (y % 9 === 0 || (x - 4) % 14 === 0) bg[y * n + x] = mix(bg[y * n + x], SLATE[3], 0.35);
        }
        // Sleek white-ceramic clean-room architectural border frame (ceiling header + side bulkheads)
        rect(G, 0, 0, n, 4, CLEAN[2]); rect(G, 0, 4, n, 1, CLEAN[0]); rect(G, 0, 0, n, 1, CLEAN[3]);
        rect(G, 0, 0, 4, n, CLEAN[1]); rect(G, 3, 4, 1, lFoot - 4, CLEAN[3]);
        rect(G, n - 4, 0, 4, n, CLEAN[1]); rect(G, n - 4, 4, 1, lFoot - 4, CLEAN[3]);
        // Glowing ceiling containment status LEDs
        for (let x = 8; x < n - 8; x += 6) rect(G, x, 2, 2, 1, (x % 12 === 2) ? PL.e[2] : PL.e[1]);

        // Chamber-specific futuristic architecture
        if (chamK === 'Maglev Rings') {
          // Recessed glowing central plasma containment emitter & ceramic bulkhead arches
          K.glow(G, 25, 22, 17, PL.e[0], 4, 0.45);
          K.glow(G, 25, 22, 8, PL.e[1], 3, 0.5);
          K.ell(G, 25, 22, 14, 14, (x, y, nx, ny) => {
            const rr = Math.hypot(nx, ny);
            if (rr > 0.88 && rr <= 1.0) return CLEAN[2];
            if (rr > 0.80 && rr <= 0.88) return PL.e[1];
            return 0;
          });
          // Symmetrical magnetic field projector prongs on left & right bulkheads
          for (const px of [4, n - 8]) {
            rect(G, px, 18, 4, 8, CLEAN[2]); rect(G, px, 20, 4, 4, SLATE[2]);
            rect(G, px === 4 ? 7 : n - 8, 20, 1, 4, PL.e[2]);
          }
        } else if (chamK === 'Hex Viewport') {
          // Octagonal orbital clean-room viewport showing deep space & glowing HUD telemetry bars
          for (let y = 7; y <= 34; y++) for (let x = 8; x <= 41; x++) {
            const dx = Math.abs(x - 24.5), dy = Math.abs(y - 20.5);
            const oct = Math.max(dx * 0.72, dy, (dx * 0.72 + dy) * 0.72);
            if (oct < 11.2) bg[y * n + x] = (K.hash(x, y, seed + 41) < 0.03) ? CLEAN[3] : SLATE[0];
            else if (oct < 12.6) bg[y * n + x] = CLEAN[3];
            else if (oct < 13.4) bg[y * n + x] = PL.e[2];
          }
          // Glowing telemetry bar readout strip on one side
          const hudX = lSide < 0 ? 5 : n - 7;
          for (let k = 0; k < 6; k++) rect(G, hudX, 9 + k * 4, 2, 2, k < 4 ? PL.e[2] : PL.sec);
        } else {
          // Cryo Pillars: twin illuminated vertical plasma containment tubes flanking the deck!
          for (const px of [6, n - 12]) {
            rect(G, px, 5, 6, lFoot - 5, CLEAN[1]);
            rect(G, px + 1, 7, 4, lFoot - 9, SLATE[0]);
            rect(G, px + 2, 8, 2, lFoot - 11, PL.e[1]);
            for (let y = 10; y < lFoot - 4; y += 5) rect(G, px + 1, y, 4, 1, PL.e[3]);
            K.glow(G, px + 3, 22, 9, PL.e[0], 3, 0.35);
          }
          rect(G, 12, 6, n - 24, 2, CLEAN[2]);
          rect(G, 16, 8, n - 32, 1, PL.e[2]);
        }

        // Sleek elevated Maglev Clean-Room Deck (lFoot = 40) with glowing levitation plasma strip!
        rect(G, 4, lFoot, n - 8, 2, CLEAN[2]);
        rect(G, 4, lFoot, n - 8, 1, CLEAN[3]);
        rect(G, 6, lFoot + 2, n - 12, 1, SLATE[2]);
        rect(G, 8, lFoot + 3, n - 16, 2, PL.e[2]);
        rect(G, 14, lFoot + 3, n - 28, 1, PL.e[3]);
        // Recessed shadow bay beneath the floating maglev deck
        for (let y = lFoot + 5; y < n; y++) for (let x = 4; x < n - 4; x++) {
          const glow = Math.max(0, 1 - Math.abs(x - 25) / 18) * (1 - (y - lFoot - 5) / 6);
          bg[y * n + x] = glow > 0.45 ? PL.e[0] : (x % 8 === 0 ? SLATE[2] : SLATE[0]);
        }
        // Clean-room corner support struts below deck
        rect(G, 4, lFoot + 2, 4, n - lFoot - 2, CLEAN[1]);
        rect(G, n - 8, lFoot + 2, 4, n - lFoot - 2, CLEAN[1]);

        const CH = {
          'Ceramic White': { SP: [SLATE[2], hx('#687e98'), CLEAN[2], PL.e[2]], FU: [SLATE[3], CLEAN[0], CLEAN[2], CLEAN[3]], FRIM: CLEAN[3] },
          'Stealth Slate': { SP: [SLATE[0], SLATE[2], SLATE[3], PL.e[2]], FU: [SLATE[0], SLATE[1], SLATE[3], CLEAN[1]], FRIM: PL.e[2] },
          'Holo-Core': { SP: [SLATE[0], PL.e[0], PL.e[1], PL.e[2]], FU: [SLATE[1], PL.e[0], PL.e[1], PL.e[3]], FRIM: PL.e[3] },
        }[chasK];

        const drawHog = makeHogRenderer({
          SP: CH.SP, FU: CH.FU, RIM: PL.e[3], FRIM: CH.FRIM,
          ink: INK, noseC: PL.e[2], eyeGlint: PL.e[3], coreC: PL.e[3],
          style: 'quantum',
        });
        const ctrl = makeController(25, -lSide, lFoot, 11, n - 12);

        return (t, dt) => {
          d.set(bg);
          const st = ctrl.step(t, dt);
          // Animated continuous floating magnetic containment energy rings hovering in the chamber!
          const bob1 = Math.sin(t * 2.4) * 1.5, bob2 = Math.cos(t * 2.1) * 1.3;
          for (let a = 0; a < 76; a++) {
            const th = a * TAU / 76 + t * 0.9;
            // Upper tilted magnetic plasma ring (continuous razor-crisp ellipse)
            const rx1 = Math.round(25 + Math.cos(th) * 16), ry1 = Math.round(14 + bob1 + Math.sin(th) * 3.1);
            if (rx1 >= 4 && rx1 < n - 4 && ry1 >= 5 && ry1 < lFoot) {
              const hot = Math.sin(th * 2 - t * 4) > 0.45;
              put(g, rx1, ry1, Math.sin(th) > 0 ? (hot ? PL.e[3] : PL.e[2]) : PL.e[1]);
            }
            // Secondary counter-tilted containment arc behind the hedgehog
            if (chamK !== 'Hex Viewport' || (a & 1) === 0) {
              const th2 = -th * 1.15 + 0.8;
              const rx2 = Math.round(25 + Math.cos(th2) * 13), ry2 = Math.round(25 + bob2 + Math.sin(th2) * 2.3);
              if (rx2 >= 4 && rx2 < n - 4 && ry2 >= 5 && ry2 < lFoot && Math.sin(th2) < 0.2) {
                put(g, rx2, ry2, PL.e[1]);
              }
            }
          }
          // Subtle contact shadow on the clean-room maglev deck under the hedgehog
          for (let sx = Math.round(st.x) - 10; sx <= Math.round(st.x) + 10; sx++) {
            if (sx > 4 && sx < n - 5) d[lFoot * n + sx] = mix(d[lFoot * n + sx], SLATE[1], 0.42);
          }
          // Glowing central plasma reactor pulse behind the hedgehog
          const pStr = 0.22 + 0.08 * Math.sin(t * 4.5);
          lightPool(g, st.x, lFoot - 8, 13, PL.e[1], pStr);

          // Animated plasma energy footprints along the clean-room maglev deck
          for (const tr of st.tracks) {
            const age = t - tr.t0; if (age < 0 || age > 1.8) continue;
            const c = mix(CLEAN[2], PL.e[2], (1 - age / 1.8) * 0.85);
            put(g, tr.x, tr.y, c); put(g, tr.x + 1, tr.y, c);
          }

          // Interactive magnetic tractor-beam reticle & energy tether when dragging!
          if (st.dragging) {
            const dx0 = Math.round(st.dragX), dy0 = Math.round(st.dragY);
            lightPool(g, dx0, dy0, 11, PL.e[2], 0.42);
            X.line(g, Math.round(st.x), lFoot - 9, dx0, dy0, (x, y) => { if (((x + y + Math.floor(t * 14)) & 3) < 2) put(g, x, y, PL.e[2]); });
            for (let k = 0; k < 12; k++) {
              const ang = k * TAU / 12 + t * 3;
              put(g, Math.round(dx0 + Math.cos(ang) * 3.5), Math.round(dy0 + Math.sin(ang) * 3.5), PL.e[3]);
            }
          }

          // Dropped glowing quantum energy cell cube!
          if (st.treat && st.treat.state !== 'eat') {
            const tx = Math.round(st.treat.x), ty = Math.round(st.treat.y);
            lightPool(g, tx, ty, 6, PL.e[2], 0.48);
            rect(g, tx - 1, ty - 2, 3, 3, CLEAN[3]);
            put(g, tx, ty - 1, PL.e[3]);
            put(g, tx - 1, ty - 1, PL.e[2]); put(g, tx + 1, ty - 1, PL.e[2]);
          }

          const flip = st.dir < 0;
          const dynLs = st.dragging ? (st.dragX < st.x ? -1 : 1) : (flip ? 1 : -1);
          drawHog(st.o, flip ? -dynLs : dynLs, t);
          paste(g, H, Math.round(st.x) - 17, lFoot - 23, flip, INK);

          // Front arc of lower floating magnetic energy ring passing in front of the deck rim!
          for (let a = 0; a < 24; a++) {
            const th = (a / 24) * Math.PI + 0.05;
            const rx = Math.round(st.x + Math.cos(th) * 14), ry = Math.round(lFoot - 2 + Math.sin(th) * 2.2);
            if (rx >= 4 && rx < n - 4 && ry >= 5 && ry < n - 2 && ((a + Math.floor(t * 12)) % 3 !== 0)) {
              put(g, rx, ry, (a & 1) ? PL.e[3] : PL.e[2]);
            }
          }

          // Electric plasma sparks on tap/bounce
          for (const p of st.pops) {
            const age = t - p.t0; if (age < 0 || age > p.life) continue;
            const px = Math.round(p.x + p.vx * age), py = Math.round(p.y + p.vy * age + 14 * age * age);
            if (px > 3 && px < n - 4 && py > 4 && py < n - 2) put(g, px, py, p.c ? PL.e[3] : PL.sec);
          }
        };
      }

      // ============================================================ STANDARD HEDGEHOG
      const rf = rareOf(g, 'Hedgehog', 'Golden Snail', 'Garden Frog');
      const E = extraOf(g, 'Hedgehog');
      const floraK = g.home ? 'Clover' : wpick(E, [['Clover', 22], ['Bluebells', 22], ['Ferns', 20], ['Dandelions', 18], ['Moss Stones', 18]]);
      const skyAccK = g.home ? 'Quiet' : wpick(E, [['Quiet', 22], ['Distant Owl', 20], ['Crescent Moon', 22], ['Bat Silhouette', 18], ['Shooting Star', 18]]);
      T(g, 'Coat', coatK); T(g, 'Setting', setK); T(g, 'Sky', skyK); T(g, 'Detail', detK);
      T(g, 'Flora', floraK); T(g, 'Skyline', skyAccK); T(g, 'Rare Find', rf.label);

      const C = EVE[skyK], HC = HOGS[coatK], tint = c => mix(c, C.tint[0], C.tint[1]);
      const SP = HC.spine.map(tint), FU = HC.fur.map(tint);
      const LC = LEAF_COLS[leafK].map(c => mix(c, C.tint[0], C.tint[1] + 0.08));
      const bg = new Uint32Array(n * n), G = { n, d: bg };

      // Setting-specific light source & pool coordinates
      const wallW = g.home ? 19 : R.int(15, 21), wx = side < 0 ? (g.home ? 4 : R.int(3, 5)) : n - wallW + (g.home ? 4 : R.int(2, 4)), wy = g.home ? 5 : R.int(3, 7), ww = 11, wh = 12;
      const lampX = side < 0 ? R.int(7, 12) : n - R.int(7, 12), lampY = R.int(7, 10);
      let lx = 25, ly = 12, poolX = 25, poolY = footY - 1, poolR = 19;
      if (setK === 'Cottage') { lx = wx + ww / 2; ly = wy + wh / 2; poolX = lx - side * 6; poolR = 21; }
      else if (setK === 'Lantern') { lx = lampX + 0.5; ly = lampY + 3; poolX = lx - side * 4; poolR = 17; }
      else if (setK === 'Garden Arch') { lx = 25 + side * 2; ly = hy - 11; poolX = lx; poolR = 22; }
      else if (setK === 'Greenhouse') { lx = side < 0 ? 12 : n - 13; ly = hy - 6; poolX = lx - side * 7; poolR = 23; }
      else { lx = side < 0 ? 13 : n - 14; ly = hy + 3; poolX = lx - side * 6; poolR = 18; }

      // Sky + moon/stars or misty dawn horizon glow
      K.bands(G, 0, hy, C.sky);
      if (C.moon) {
        const mx = side < 0 ? n - R.int(8, 13) : R.int(8, 13), my = R.int(4, 8);
        K.glow(G, mx, my, 9, C.sky[4], 3, 0.5);
        K.ell(G, mx, my, 3.2, 3.2, (x, y, nx, ny) => (nx > 0.15 ? mix(hx('#dfe6fa'), C.sky[3], 0.45) : hx('#eef2ff')));
        for (let k = 0; k < 10; k++) {
          const sx = R.int(1, n - 2), sy = R.int(1, hy - 6);
          if (Math.hypot(sx - mx, sy - my) > 5.5) put(G, sx, sy, mix(hx('#dfe6fa'), C.sky[2], R.range(0, 0.45)));
        }
      }
      // Hedge backdrop
      for (let x = 0; x < n; x++) {
        const top = hy - 5 - Math.round(Math.sin(x * 0.45 + seed) * 1.5 + Math.sin(x * 0.17 + seed * 3) * 2.5);
        for (let y = Math.max(0, top); y <= hy; y++) bg[y * n + x] = y === top ? C.hedge[2] : (K.hash(x, y, seed) < 0.12 ? C.hedge[2] : y > hy - 2 ? C.hedge[0] : C.hedge[1]);
      }
      // Picket fence on Lantern / occasional Cottage variations
      const fence = setK === 'Lantern' || (!g.home && setK === 'Cottage' && R.bool(0.45));
      if (fence) for (let x = 0; x < n; x++) {
        const q = x % 4;
        if (q > 1) { for (const ry of [hy - 5, hy - 2]) put(G, x, ry, C.wall[1]); continue; }
        for (let y = hy - 7 + (q === 1 ? 1 : 0); y <= hy; y++) put(G, x, y, q === 0 ? mix(C.wall[2], C.sky[3], 0.3) : C.wall[2]);
      }
      // Lawn with warm pool of light
      for (let y = hy + 1; y < n; y++) for (let x = 0; x < n; x++) {
        const v = (y - hy) / (n - hy), dx = (x - poolX) / poolR, dy = (y - poolY) / (poolR * 0.45);
        let p = 1 - Math.sqrt(dx * dx + dy * dy);
        if (setK === 'Greenhouse' && ((x + Math.floor(y * 0.4)) % 7 === 0)) p *= 0.65; // Striped glass-mullion light!
        const q = p * 4.2 + X.dith4(x, y) * 0.9 - 0.45;
        bg[y * n + x] = q >= 0.5 ? C.pool[cl(Math.floor(q - 0.5), 0, 3)] : C.lawn[cl(Math.floor(3.4 - v * 3 + X.dith4(x, y) * 0.8), 0, 3)];
      }
      // Grass blade texture
      for (let y = hy + 2; y < n; y += 2) for (let x = 0; x < n; x += 2) {
        const h = K.hash(x, y, seed + 3); if (h > 0.28) continue;
        const xx = x + (h < 0.14 ? 1 : 0), i = y * n + xx, base = bg[i];
        bg[(y - 1) * n + xx] = mix(base, C.pool[3], 0.22);
        if (y > hy + 8) bg[(y - 2) * n + xx] = mix(base, C.pool[3], 0.12);
      }
      // Subtle mist ribbon on Misty Dawn
      if (C.mist) {
        for (let y = hy - 2; y <= hy + 5; y++) for (let x = 0; x < n; x++) {
          const wv = Math.sin(x * 0.18 + seed) * 1.5;
          if (Math.abs(y - (hy + 1 + wv)) < 2.2) bg[y * n + x] = mix(bg[y * n + x], C.sky[4], 0.25);
        }
      }

      // Draw Setting architecture!
      if (setK === 'Cottage') {
        const x0 = side < 0 ? 0 : n - wallW, x1 = side < 0 ? wallW : n;
        for (let y = 0; y <= hy + 1; y++) for (let x = x0; x < x1; x++) {
          const brick = ((y % 3 === 0) || ((x + (Math.floor(y / 3) & 1) * 3) % 6 === 0));
          const dl = Math.hypot(x + 0.5 - lx, (y + 0.5 - ly) * 1.2);
          let c = brick ? C.wall[0] : dl < 10 ? C.wall[2] : C.wall[1];
          if (dl < 9.5 && !brick) c = mix(c, C.lamp[0], 0.22);
          bg[y * n + x] = c;
        }
        for (let y = 0; y <= hy + 1; y++) put(G, side < 0 ? wallW - 1 : n - wallW, y, mix(C.wall[2], C.sky[3], 0.3));
        rect(G, x0, hy + 1, x1 - x0, 2, C.wall[0]);
        K.glow(G, lx, ly, 13, C.lamp[0], 4, 0.35);
        rect(G, wx - 1, wy - 1, ww + 2, wh + 2, mix(C.wall[0], C.ink, 0.4));
        for (let y = wy; y < wy + wh; y++) for (let x = wx; x < wx + ww; x++) {
          const bar = x === wx + (ww >> 1) || y === wy + (wh >> 1), u = (x - wx) / ww, v = (y - wy) / wh;
          bg[y * n + x] = bar ? hx('#4a3a3a') : u + v < 0.55 ? C.lamp[2] : u + v < 1.3 ? C.lamp[1] : C.lamp[0];
        }
        rect(G, wx - 2, wy + wh, ww + 4, 2, mix(hx('#a89aa0'), C.lamp[0], 0.25)); rect(G, wx - 2, wy + wh + 1, ww + 4, 1, C.wall[0]);
        for (let y = wy; y < wy + wh; y++) {
          const wv = Math.round(1.5 + (y - wy) / wh * 1.2);
          for (let q = 0; q < wv; q++) {
            put(G, wx + q, y, mix(hx('#b04a3a'), C.lamp[1], 0.25 - q * 0.08));
            put(G, wx + ww - 1 - q, y, mix(hx('#b04a3a'), C.lamp[1], 0.2));
          }
        }
      } else if (setK === 'Lantern') {
        const px = lampX;
        rect(G, px, lampY + 6, 2, footY - lampY - 8, C.hedge[0]); rect(G, px - 1, footY - 3, 4, 2, C.hedge[0]);
        put(G, px + (side < 0 ? 1 : 0), lampY + 8, mix(C.hedge[0], C.lamp[0], 0.35));
        K.glow(G, px + 1, lampY + 3, 14, C.lamp[0], 4, 0.45);
        K.glow(G, px + 1, lampY + 3, 6, C.lamp[1], 3, 0.5);
        rect(G, px - 2, lampY - 1, 6, 1, C.hedge[0]); rect(G, px - 1, lampY - 2, 4, 1, C.hedge[0]);
        rect(G, px - 2, lampY, 6, 6, C.hedge[0]);
        rect(G, px - 1, lampY + 1, 4, 4, C.lamp[1]); rect(G, px - 1, lampY + 1, 2, 2, C.lamp[2]);
        rect(G, px - 2, lampY + 6, 6, 1, C.hedge[0]);
      } else if (setK === 'Garden Arch') {
        // Curved garden archway + cobblestone path + warm string lights overhead
        const ax = Math.round(lx), ar = 12;
        for (let y = hy + 1; y < n; y++) {
          const pw = 6 + (y - hy) * 0.25;
          for (let x = Math.round(ax - pw); x <= Math.round(ax + pw); x++) {
            if (x < 0 || x >= n) continue;
            if ((x + (y >> 1) * 3) % 5 !== 0 && (y % 3 !== 0)) bg[y * n + x] = mix(bg[y * n + x], C.wall[2], 0.45);
          }
        }
        // Arch pillars & curved top
        rect(G, ax - ar - 1, hy - 11, 3, 14, C.wall[1]); rect(G, ax + ar - 1, hy - 11, 3, 14, C.wall[1]);
        for (let a = 0; a <= 36; a++) {
          const th = Math.PI + (a / 36) * Math.PI;
          const px = Math.round(ax + Math.cos(th) * ar), py = Math.round(hy - 10 + Math.sin(th) * 8);
          rect(G, px - 1, py - 1, 3, 2, C.wall[2]);
          if (a % 6 === 3) { K.glow(G, px, py + 2, 6, C.lamp[0], 3, 0.45); rect(G, px, py + 1, 2, 2, C.lamp[2]); }
        }
      } else if (setK === 'Greenhouse') {
        // Glowing glass conservatory wall on one side with dark plant silhouettes inside
        const gw = 24, gx0 = side < 0 ? 0 : n - gw, gx1 = side < 0 ? gw : n, gy0 = 4;
        K.glow(G, (gx0 + gx1) / 2, (gy0 + hy) / 2, 18, C.lamp[0], 4, 0.35);
        for (let y = gy0; y <= hy + 1; y++) for (let x = gx0; x < gx1; x++) {
          const frame = x === gx0 || x === gx1 - 1 || y === gy0 || y === hy + 1 || ((x - gx0) % 6 === 0) || (y === gy0 + 6);
          const v = (y - gy0) / Math.max(1, hy - gy0);
          bg[y * n + x] = frame ? C.wall[0] : v < 0.35 ? C.lamp[2] : v < 0.7 ? C.lamp[1] : C.lamp[0];
        }
        // Silhouetted potted plants inside the glass panes
        for (let k = 0; k < 3; k++) {
          const px = gx0 + 3 + k * 7, py = hy - 2;
          rect(G, px, py, 3, 3, C.wall[0]);
          K.ell(G, px + 1, py - 2, 2.2, 2, mix(C.hedge[1], C.lamp[0], 0.25));
        }
      } else {
        // Hollow Log at woodland edge + warm glowing amber mushroom cluster!
        const lx0 = side < 0 ? 0 : n - 21, lw = 21, logY = hy - 1;
        for (let y = logY - 6; y <= logY + 5; y++) for (let x = lx0; x < lx0 + lw; x++) {
          const dy = (y - logY) / 5.5;
          if (Math.abs(dy) > 1) continue;
          const barkC = dy < -0.55 ? mix(C.pool[2], C.wall[2], 0.4) : dy < 0.3 ? C.wall[1] : C.wall[0];
          put(G, x, y, barkC);
        }
        const mouthX = side < 0 ? lx0 + lw - 2 : lx0 + 2;
        K.ell(G, mouthX, logY, 3.2, 4.4, C.ink);
        // Warm glowing amber toadstool cluster beside the log
        const mx = side < 0 ? lx0 + lw + 2 : lx0 - 4;
        K.glow(G, mx, logY + 4, 12, C.lamp[0], 4, 0.45);
        for (const [dx, dy, h] of [[0, 4, 3], [3, 5, 2], [-2, 5, 2]]) {
          rect(G, mx + dx, logY + dy - h, 1, h, C.lamp[1]);
          rect(G, mx + dx - 1, logY + dy - h - 1, 3, 1, C.lamp[2]);
        }
      }

      // Clay flowerpot on Cottage / Lantern
      if ((setK === 'Cottage' || setK === 'Lantern') && (g.home || R.bool(0.55))) {
        const px = Math.round(setK === 'Cottage' ? (side < 0 ? wallW - 7 : n - wallW + 1) : lampX + (side < 0 ? 4 : -9));
        const py = hy - (setK === 'Cottage' ? 3 : -1) + R.int(0, 1);
        const pot = ramp('#5a2a24 #8a4430 #b0603a').map(tint);
        for (let k = 0; k < 5; k++) {
          const a = -0.6 + k * 0.3;
          for (let q = 0; q < 4; q++) put(G, Math.round(px + 2.5 + Math.sin(a) * q), py - 1 - q, mix(hx('#3e6a34'), C.tint[0], 0.3 + (q > 2 ? 0 : 0.15)));
        }
        rect(G, px, py, 6, 1, pot[2]);
        for (let y = py + 1; y < py + 5; y++) rect(G, px + 1 + (y > py + 3 ? 1 : 0), y, 4 - (y > py + 3 ? 2 : 0), 1, pot[1]);
        put(G, px + 1, py + 1, pot[0]);
      }

      // Mushrooms detail: fairy-ring spotted toadstools baked onto the lawn
      if (detK === 'Mushrooms') {
        const capR = tint(hx('#c83e2e')), capL = tint(hx('#e86846')), stem = tint(hx('#e4d6c0'));
        for (const [mx, my, h] of [[8, hy + 6, 3], [13, hy + 9, 2], [38, hy + 7, 3], [43, hy + 11, 2]]) {
          rect(G, mx, my - h, 1, h, stem);
          rect(G, mx - 2, my - h - 1, 5, 1, capR);
          rect(G, mx - 1, my - h - 2, 3, 1, capL);
          put(G, mx - 1, my - h - 1, stem); put(G, mx + 1, my - h - 2, stem);
        }
      }

      // Fallen leaves on the lawn
      const leaves = [];
      for (let k = 0, m = detK === 'Fallen Leaves' ? (g.home ? 9 : R.int(7, 11)) : R.int(3, 6); k < m; k++) {
        leaves.push({ x: R.int(-1, n - 5), y: R.int(hy + 3, n - 5), s: R.int(0, 2), c: R.bool(0.6) ? 1 : 0, f: R.bool() });
      }
      leaves.sort((a, b) => a.y - b.y);

      const fall = [];
      for (let k = 0, m = detK === 'Dewy Rain' ? 12 : detK === 'Fireflies' ? 9 : R.int(2, 4); k < m; k++) {
        fall.push({ x: R.range(1, n - 2), y: R.range(3, footY - 2), sp: R.range(2.2, 3.6), ph: R.range(0, 50), c: R.int(0, 1) });
      }

      const RIM = mix(SP[3], C.lamp[1], 0.52), FRIM = mix(FU[3], C.lamp[1], 0.45);
      const drawHog = makeHogRenderer({
        SP, FU, RIM, FRIM, ink: C.ink,
        noseC: HC.pinkNose ? mix(hx('#d87c7c'), C.lamp[1], 0.2) : C.ink,
        eyeGlint: mix(C.ink, C.lamp[2], 0.72),
        style: 'std',
      });

      // Tiny hoglet drawer (for chase Detail === 'Hoglet')
      function drawHoglet(hx, hy, flip, curled, step) {
        const dir = flip ? -1 : 1;
        if (curled) {
          K.ell(g, hx, hy - 3, 3.3, 3.1, (x, y, nx, ny) => (ny < -0.35 ? RIM : ny < 0.2 ? SP[2] : SP[1]));
          for (const [dx, dy] of [[-3, -2], [-2, -5], [0, -6], [2, -5], [3, -2]]) put(g, Math.round(hx + dx), Math.round(hy + dy), SP[3]);
          return;
        }
        K.ell(g, hx - dir * 1, hy - 3.5, 4.2, 3.2, (x, y, nx, ny) => (ny < -0.4 ? RIM : ny < 0.2 ? SP[2] : SP[1]));
        for (const [dx, dy] of [[-3, -5], [-1, -6], [1, -6], [-4, -3]]) put(g, Math.round(hx + dx * dir), Math.round(hy + dy), SP[3]);
        rect(g, Math.round(hx + dir * 2) - (flip ? 2 : 0), hy - 4, 3, 3, FU[3]);
        put(g, Math.round(hx + dir * 4), hy - 3, C.ink); // tiny nose
        put(g, Math.round(hx + dir * 2), hy - 4, C.ink); // tiny eye
        put(g, Math.round(hx - dir * 2 + (step ? 1 : 0)), hy - 1, FU[0]);
        put(g, Math.round(hx + dir * 1 - (step ? 1 : 0)), hy - 1, FU[0]);
      }

      const initW = whereBase(0);
      const ctrl = makeController(initW.x, initW.dir, footY);
      const ls0 = lx < n / 2 ? -1 : 1;
      const appleR = hx('#d83c34'), appleC = hx('#f8e4b4'), appleG = hx('#688a38');

      return (t, dt) => {
        d.set(bg);
        const st = ctrl.step(t, dt);
        const flip = st.dir < 0;
        const hx0 = Math.round(st.x) - 17, hy0 = footY - 23;

        // Interactive warm torchlight beam when holding/dragging!
        if (st.dragging) {
          lightPool(g, st.dragX, st.dragY, 13, C.lamp[1], 0.42);
          lightPool(g, st.dragX, st.dragY, 5, C.lamp[2], 0.48);
        }

        // Soft dark oval shadow under hedgehog
        const sx = Math.round(st.x);
        for (let x = sx - 11; x <= sx + 11; x++) for (let y = footY - 1; y <= footY + 1; y++) {
          if (x >= 0 && x < n && y < n && Math.abs(x - sx) < 11 - (y - footY + 1) * 2) d[y * n + x] = mix(d[y * n + x], C.lawn[0], 0.48);
        }

        const noseX = st.x + (flip ? -15 : 15);
        const drawLeaf = L => {
          const near = !st.o.ball && Math.abs(L.x + 3 - noseX) < 5 && Math.abs(L.y - footY) < 5;
          const dragNear = st.dragging && Math.hypot(L.x - st.dragX, L.y - st.dragY) < 9;
          const jig = (near || dragNear) && (Math.floor(t * 7) & 1) ? 1 : 0;
          const lc = LC[L.c];
          const inPool = Math.hypot(L.x - poolX, (L.y - poolY) * 2.2) < poolR || dragNear;
          const lit = inPool ? mix(lc, C.lamp[1], 0.25) : mix(lc, C.lawn[1], 0.35);
          K.blit(g, BIG_LEAF[L.s], L.x + jig, L.y - jig, { a: lit, b: mix(lit, C.lawn[0], 0.45) }, L.f);
        };
        for (const L of leaves) if (L.y + 4 <= footY) drawLeaf(L);

        // Dropped juicy apple slice / crimson berry treat
        if (st.treat && st.treat.state !== 'eat') {
          const tx = Math.round(st.treat.x), ty = Math.round(st.treat.y);
          if (st.treat.kind === 0) {
            rect(g, tx - 1, ty - 2, 3, 2, appleC);
            rect(g, tx - 1, ty, 3, 1, appleR);
            put(g, tx, ty - 3, appleG);
          } else {
            rect(g, tx - 1, ty - 2, 3, 3, appleR);
            put(g, tx - 1, ty - 2, hx('#ffa888'));
            put(g, tx, ty - 3, appleG);
          }
        }

        // Tiny crawling garden beetle on Mushrooms detail
        if (detK === 'Mushrooms') {
          const bx = Math.round(((t * 3.2 + seed) % (n - 8)) + 4), by = hy + 5;
          rect(g, bx, by, 2, 1, hx('#c86834')); put(g, bx + 2, by, C.ink);
        }

        // Chase baby Hoglet trailing loyally behind!
        if (detK === 'Hoglet') {
          const hgx = cl(Math.round(st.x - st.dir * 16), 5, n - 6);
          drawHoglet(hgx, footY, flip, st.curled, Math.floor(t * 6) & 1);
        }

        // Dynamic light side (turns toward torch when dragging!)
        const dynLs = st.dragging ? (st.dragX < st.x ? -1 : 1) : ls0;
        drawHog(st.o, flip ? -dynLs : dynLs, t);
        paste(g, H, hx0, hy0, flip, C.ink);

        for (const L of leaves) if (L.y + 4 > footY) drawLeaf(L);

        // Atmospheric detail animations (Fireflies, Dewy Rain, or Drifting Leaves)
        if (detK === 'Fireflies') {
          for (const f of fall) {
            const fx = Math.round((f.x + Math.sin(t * 1.1 + f.ph) * 4 + n) % n);
            const fy = Math.round(cl(f.y + Math.cos(t * 1.5 + f.ph) * 3, 3, footY - 3));
            const on = Math.sin(t * 3.2 + f.ph) > -0.15;
            if (on) {
              put(g, fx, fy, hx('#fff0a0'));
              if (fx > 0) d[fy * n + fx - 1] = mix(d[fy * n + fx - 1], hx('#f2b640'), 0.35);
              if (fx < n - 1) d[fy * n + fx + 1] = mix(d[fy * n + fx + 1], hx('#f2b640'), 0.35);
            }
          }
        } else if (detK === 'Dewy Rain') {
          const rc = mix(C.sky[4], hx('#d8e6f8'), 0.55);
          for (const f of fall) {
            const ry = Math.round(((f.y + t * (f.sp * 6.5)) % (n - 3)) + 1);
            const rx = Math.round(((f.x - ry * 0.22) % n + n) % n);
            put(g, rx, ry, rc);
            if (ry + 1 < n && rx > 0) put(g, rx - 1, ry + 1, mix(rc, C.sky[2], 0.45));
          }
          // Expanding puddle ripple on lawn
          const rp = fr(t * 1.4), rr = Math.round(1 + rp * 3.5);
          const rx0 = side < 0 ? 36 : 13, ry0 = footY + 3;
          if (ry0 < n - 1) { put(g, rx0 - rr, ry0, rc); put(g, rx0 + rr, ry0, rc); }
        } else {
          for (const f of fall) {
            const y = ((t * f.sp + f.ph) % (n + 8)) - 4;
            const x = ((f.x + Math.sin(t * 0.9 + f.ph) * 3 + y * 0.12) % n + n) % n;
            const c = LC[f.c];
            K.blit(g, LEAVES[Math.floor(t * 3 + f.ph) & 1 ? 0 : 3], x, y, { a: c, b: mix(c, C.ink, 0.35) }, !!(Math.floor(t * 2 + f.ph) & 1));
          }
        }

        // Startle / treat-splash / crumb particles
        for (const p of st.pops) {
          const age = t - p.t0; if (age < 0 || age > p.life) continue;
          const px = Math.round(p.x + p.vx * age), py = Math.round(p.y + p.vy * age + 20 * age * age);
          put(g, px, py, p.c ? C.lamp[2] : LC[1]);
        }

        // Extra diversity: Skyline dusk accent
        if (skyAccK === 'Distant Owl') {
          const ox0 = side < 0 ? n - 9 : 8, oy0 = Math.max(4, hy - 9);
          const bl = Math.sin(t * 2.1) > -0.82;
          rect(g, ox0 - 1, oy0, 3, 3, C.hedge[0]);
          put(g, ox0 - 1, oy0 - 1, C.hedge[0]); put(g, ox0 + 1, oy0 - 1, C.hedge[0]);
          if (bl) { put(g, ox0 - 1, oy0 + 1, hx('#ffe268')); put(g, ox0 + 1, oy0 + 1, hx('#ffe268')); }
        } else if (skyAccK === 'Crescent Moon') {
          const mx0 = side < 0 ? n - 8 : 7, my0 = 5;
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && (ox - 1) * (ox - 1) + (oy + 0.5) * (oy + 0.5) > 3.2) put(g, mx0 + ox, my0 + oy, hx('#f4f2d8'));
          }
        } else if (skyAccK === 'Bat Silhouette') {
          const bx = Math.round((((t * 5.2 + 8) % (n + 10)) + (n + 10)) % (n + 10) - 5);
          const by = Math.max(3, Math.round(6 + Math.sin(t * 3.4) * 2.2));
          const wf = Math.sin(t * 14) > 0 ? -1 : 1;
          put(g, bx, by, C.ink); put(g, bx - 1, by, C.ink); put(g, bx + 1, by, C.ink);
          put(g, bx - 2, by + wf, C.ink); put(g, bx + 2, by + wf, C.ink);
        } else if (skyAccK === 'Shooting Star') {
          const cycS = (t * 0.45) % 1;
          if (cycS < 0.45) {
            const u = cycS / 0.45;
            const sx = Math.round((side < 0 ? n - 4 : 4) + (side < 0 ? -1 : 1) * u * 22);
            const sy = Math.round(2 + u * 7);
            put(g, sx, sy, hx('#ffffff'));
            put(g, sx - (side < 0 ? -1 : 1), sy - 1, hx('#ffe8a0'));
            put(g, sx - (side < 0 ? -2 : 2), sy - 1, hx('#a8b8e0'));
          }
        }

        // Extra diversity: Lawn/Hedge Flora
        {
          const fxBase = side < 0 ? n - 10 : 6, fyBase = Math.min(n - 3, hy + 4);
          if (floraK === 'Bluebells') {
            for (let k = 0; k < 4; k++) {
              const bx = cl(fxBase + k * 2, 2, n - 3), sw = Math.sin(t * 2 + k) > 0.5 ? 1 : 0;
              put(g, bx, fyBase + 1, hx('#2a5838')); put(g, bx, fyBase, hx('#3a7648'));
              put(g, bx + sw, fyBase - 1, hx('#6c8ce8')); put(g, bx + sw + 1, fyBase - 1, hx('#a4c0ff'));
            }
          } else if (floraK === 'Ferns') {
            for (let k = -1; k <= 1; k++) {
              const fx0 = cl(fxBase + 3 + k * 3, 2, n - 3);
              for (let q = 0; q < 4; q++) { put(g, fx0 + (q > 1 ? k : 0), fyBase + 1 - q, q < 2 ? hx('#265a34') : hx('#488c4e')); }
            }
          } else if (floraK === 'Dandelions') {
            for (let k = 0; k < 3; k++) {
              const dx = cl(fxBase + k * 3, 2, n - 3);
              put(g, dx, fyBase + 1, hx('#2e6236')); put(g, dx, fyBase, hx('#3e7a40'));
              put(g, dx, fyBase - 1, k === 1 ? hx('#f0f4f8') : hx('#f6cc38'));
              if (k === 1) { put(g, dx - 1, fyBase - 1, hx('#d4dce8')); put(g, dx + 1, fyBase - 1, hx('#d4dce8')); put(g, dx, fyBase - 2, hx('#ffffff')); }
            }
          } else if (floraK === 'Moss Stones') {
            for (let q = -2; q <= 2; q++) { put(g, fxBase + 3 + q, fyBase + 1, hx('#565864')); put(g, fxBase + 3 + q, fyBase, q === 0 ? hx('#4a8e4c') : hx('#787a86')); }
            put(g, fxBase + 2, fyBase - 1, hx('#5ea654')); put(g, fxBase + 3, fyBase - 1, hx('#7ec068'));
          } else {
            for (let k = 0; k < 4; k++) { const cx0 = cl(fxBase + k * 2, 2, n - 3); put(g, cx0, fyBase + (k & 1), hx('#347a42')); put(g, cx0 + 1, fyBase + (k & 1), hx('#54a258')); }
          }
        }

        // Rare Find (Standard prints only): Tier 1 Golden Snail / Tier 2 Garden Frog
        if (rf.tier === 1) {
          // Gleaming Golden Snail gliding slowly along the lower lawn edge with bobbing eye-stalks!
          const sx0 = cl(Math.round(8 + ((t * 1.1) % (n - 16))), 5, n - 6);
          const sy0 = n - 3;
          const bob = Math.sin(t * 3.5) > 0.3 ? -1 : 0;
          // Soft silvery dew trail
          put(g, sx0 - 4, sy0, hx('#98b4c8')); put(g, sx0 - 3, sy0, hx('#c4dcf0'));
          // Snail body & bobbing antennae
          rect(g, sx0 - 2, sy0, 6, 1, hx('#d8c49e'));
          put(g, sx0 + 3, sy0 - 1, hx('#c8b08a')); put(g, sx0 + 4, sy0 - 2 + bob, hx('#e8d8b8'));
          // Spiral golden shell
          rect(g, sx0 - 2, sy0 - 2, 4, 2, hx('#d89c28'));
          put(g, sx0 - 1, sy0 - 3, hx('#ffe264')); put(g, sx0, sy0 - 3, hx('#f4be3c'));
          put(g, sx0, sy0 - 2, hx('#9a6214')); put(g, sx0 - 1, sy0 - 2, hx('#fff6b8'));
          if (Math.sin(t * 4) > 0.3) put(g, sx0 - 1, sy0 - 4, hx('#fffce0'));
        } else if (rf.tier === 2) {
          // Plump emerald-teal Garden Frog on the lawn edge puffing its throat & doing an occasional hop!
          const hopP = (t * 0.45) % 1;
          const hopY = hopP < 0.22 ? Math.round(Math.sin((hopP / 0.22) * Math.PI) * 3.5) : 0;
          const fx0 = cl(side < 0 ? n - 9 : 8, 5, n - 6);
          const fy0 = n - 4 - hopY;
          const f1 = hx('#1e5c3c'), f2 = hx('#328e56'), f3 = hx('#60ba74'), throat = hx('#e4e0a8');
          const puff = Math.sin(t * 3.2) > 0.45 ? 1 : 0;
          // Body & crouched hind legs
          rect(g, fx0 - 2, fy0 - 1, 5, 3, f2);
          put(g, fx0 - 3, fy0 + 1, f1); put(g, fx0 + 3, fy0 + 1, f1);
          put(g, fx0 - 1, fy0 - 1, f3); put(g, fx0, fy0 - 1, f3);
          // Bulging frog eyes on top
          put(g, fx0 - 1, fy0 - 2, hx('#ffe658')); put(g, fx0 + 1, fy0 - 2, hx('#ffe658'));
          put(g, fx0 - 1, fy0 - 1, C.ink); put(g, fx0 + 1, fy0 - 1, C.ink);
          // Puffing pale throat
          put(g, fx0, fy0 + 1, throat);
          if (puff) { put(g, fx0 - 1, fy0 + 1, throat); put(g, fx0 + 1, fy0 + 1, throat); }
        }
      };
    },
  });

  // ---------------------------------------------------------------- Squirrel
  // Coats: fur (deep .. lit), cream (belly, throat), ear tufts.
  const SQUIRRELS = {
    Red: { fur: ramp('#4a1c16 #8a3a1c #c0602a #e08a3c #f6b862'), cream: ramp('#c4aa94 #f2e4cc'), tuft: hx('#6a2a1a'), tufted: true },
    Grey: { fur: ramp('#2e2a36 #545060 #7e7a86 #a8a4ac #d2cec8'), cream: ramp('#c4bcb4 #f4eee4'), tuft: hx('#6a5a50') },
    Black: { fur: ramp('#14121e #262232 #3e3a4c #5c586c #868298'), cream: ramp('#585266 #847e92'), tuft: hx('#1e1a28') },
    Cinnamon: { fur: ramp('#542616 #944a24 #c87438 #e69e54 #fad084'), cream: ramp('#d8be9e #faf0dc'), tuft: hx('#783a1c'), tufted: true },
    White: { fur: ramp('#7a7074 #a89c9c #cec4c0 #eae2dc #fcf8f2'), cream: ramp('#e2d8d0 #fffcf8'), tuft: hx('#b8aca8') },
  };
  // Seasons: sky, far foliage, near foliage, sun, rim, bark, ground, ink, tint, seasonal particle mode.
  const SQ_SEASON = {
    Autumn: {
      sky: ramp('#5a86b8 #80a8cc #b8c8c8 #f0d8a0'), far: ramp('#94584a #b4744e #d4985c'), near: ramp('#7a3420 #b8582a #e0902e #f8c450'),
      sun: ramp('#ffe0a0 #fff8e0'), rim: hx('#ffe0a0'), bark: ramp('#241618 #3a2624 #5a3c30 #7e5a40'), ground: ramp('#2e1e1a #4a3020 #6a4626 #8e6230'),
      ink: hx('#1a0e10'), tint: [hx('#2a1a30'), 0], part: 'leaf',
    },
    'Golden Dusk': {
      sky: ramp('#443466 #865476 #d88668 #ffc070'), far: ramp('#5e2c40 #7e3c44 #a85646'), near: ramp('#5a1c22 #962e26 #d05a2a #f8963a'),
      sun: ramp('#ffb060 #fff0c0'), rim: hx('#ffc070'), bark: ramp('#1c0e16 #301820 #4a2828 #6e3c30'), ground: ramp('#260e14 #42201c #622e20 #864226'),
      ink: hx('#14080e'), tint: [hx('#3a1430'), 0.1], part: 'leaf',
    },
    'Spring Blossom': {
      sky: ramp('#548ec8 #7cb2de #aed0e8 #e6eef4'), far: ramp('#4a7254 #6c9668 #96b880'), near: ramp('#9a4e68 #d47c96 #f4b2c4 #ffe4ec'),
      sun: ramp('#fff0c8 #fffdf2'), rim: hx('#ffeed4'), bark: ramp('#281c1c #44322c #644a3c #866852'), ground: ramp('#243622 #38502c #506c38 #708a48'),
      ink: hx('#1a1218'), tint: [hx('#5c7098'), 0.04], part: 'petal',
    },
    'Winter Frost': {
      sky: ramp('#4a668c #6e8cb0 #9ab2cc #d2dfe8'), far: ramp('#4a5670 #6a7892 #94a2b8'), near: ramp('#5e6c84 #8898b0 #bccadc #eaf2fa'),
      sun: ramp('#e8f0ff #ffffff'), rim: hx('#e4f0ff'), bark: ramp('#222432 #383a4a #525464 #787c8c'), ground: ramp('#6a7c9c #92a6c4 #c2d2e6 #edf4fc'),
      ink: hx('#141826'), tint: [hx('#526890'), 0.08], snow: true, part: 'snow',
    },
    'Misty Dawn': {
      sky: ramp('#627498 #8c96b0 #c0b4b6 #f2d4b0'), far: ramp('#5e6868 #7c867c #a2a896'), near: ramp('#4a5a3a #748448 #a6ae5c #d8d680'),
      sun: ramp('#ffe4b4 #fff8e2'), rim: hx('#ffe8be'), bark: ramp('#28262c #3e3a3c #5a5450 #7e7668'), ground: ramp('#2a3026 #404632 #5c603e #7e804e'),
      ink: hx('#16161c'), tint: [hx('#7a7890'), 0.08], part: 'mote',
    },
  };
  const NUTS = {
    Acorn: ramp('#4a2e1a #7a5230 #b08a4a #d8b468'),
    Hazelnut: ramp('#3e2418 #6e4426 #9a6638 #c89058'),
    Walnut: ramp('#5a4a3a #8a7458 #b49a74 #dcc49a'),
    Pinecone: ramp('#361c14 #5e3422 #885234 #b87c52'),
    'Golden Acorn': ramp('#7a4e10 #b8801c #e8b834 #fff098'),
  };

  add({
    name: 'Squirrel', countTraits: ["Canopy","Floor","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to toss a nut the squirrel dashes to catch and nibble; tap the squirrel to make it chatter and flick its tail; hold and drag to rustle leaves and draw it along the perch.',
    recipe: 'A squirrel perched on an oak bough, garden fence, birch fork, mossy stone wall or tree hollow across autumn, golden dusk, spring blossom, winter frost or misty dawn. It nibbles a nut, scampers along, climbs down head-first to bury one in the ground and races back up. Tap anywhere to toss it a nut, tap the squirrel for a tail-flick chatter, or drag to rustle leaves.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Squirrel', ['Hardlight Dash', 'Chroma Titanium', 'Starlight']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard R draws (always run identically so R never shifts)
      const seed = R.int(1, 9999);
      const coatK = wpick(R, g, 'Red', [['Red', 38], ['Grey', 26], ['Black', 16], ['Cinnamon', 13], ['White', 7]]);
      const seaK = wpick(R, g, 'Autumn', [['Autumn', 36], ['Golden Dusk', 22], ['Spring Blossom', 20], ['Winter Frost', 14], ['Misty Dawn', 8]]);
      const perchK = wpick(R, g, 'Oak Bough', [['Oak Bough', 34], ['Garden Fence', 22], ['Birch Fork', 18], ['Stone Wall', 14], ['Tree Hollow', 12]]);
      const nutK = wpick(R, g, 'Acorn', [['Acorn', 36], ['Hazelnut', 24], ['Walnut', 18], ['Pinecone', 14], ['Golden Acorn', 8]]);
      const side = g.home ? -1 : R.sign();
      const fence = perchK === 'Garden Fence', wall = perchK === 'Stone Wall', birch = perchK === 'Birch Fork', hollow = perchK === 'Tree Hollow';
      const tw = fence ? 5 : hollow ? 13 : birch ? 7 : (g.home ? 10 : R.int(8, 11));
      const tx0 = side < 0 ? (g.home ? 2 : R.int(0, 4)) : n - tw - (g.home ? 2 : R.int(0, 4)), tcx = tx0 + tw / 2;
      const gy = g.home ? 41 : R.int(39, 43);
      const by0 = g.home ? 31 : (wall ? R.int(31, 34) : R.int(27, 32));
      const slope = (fence || wall) ? 0 : (g.home ? -0.06 : R.range(-0.11, 0.06)) * -side;
      const sitX = Math.round(g.home ? 29 : (side < 0 ? R.range(18, 37) : R.range(13, 32)));
      const faceIn = g.home ? false : R.bool(0.38);
      const sunX = side < 0 ? n - (g.home ? 9 : R.range(5, 14)) : (g.home ? 9 : R.range(5, 14)), sunY = g.home ? 8 : R.range(4, 12);

      // Shared squirrel scratch canvases & pose engine (supports std, tron, titanium, starlight styles)
      const S = canvas(30), S2 = canvas(30), LS = canvas(30);
      function makeSquirrelDrawer(pal) {
        const { FU, CR, NU, tuft, tufted, ink, rim, style, eyeC, starC, IRID } = pal;
        let curPhase = 0, sinPh = 0;
        const furTone = (nx, ny, lx) => {
          const l = nx * lx - ny * 0.7;
          if (style === 'titanium' && IRID) {
            // Sleek CNC anodized oil-slick titanium metallic planes (fast, clean, specular!)
            const spec = nx * lx - ny * 0.72;
            if (spec > 0.82) return IRID[7];
            if (spec > 0.56) return IRID[5];
            const band = cl((spec + 0.85) * 0.48 + sinPh * 0.12, 0, 0.999);
            return IRID[1 + Math.min(4, Math.floor(band * 5))];
          }
          if (style === 'tron') {
            return l > 0.72 ? FU[3] : l > 0.15 ? FU[1] : FU[0];
          }
          return l > 0.72 ? FU[4] : l > 0.28 ? FU[3] : l > -0.32 ? FU[2] : FU[1];
        };
        const tailFn = lx => (u, ny, nx) => {
          if (style === 'titanium' && IRID) {
            // Segmented machined titanium blades with oil-slick cobalt -> violet -> gold -> mirror chrome sheen!
            const seg = u * 6;
            if (Math.abs(seg - Math.round(seg)) < 0.08 && u > 0.08 && u < 0.92) return IRID[0];
            if (ny < -0.52 && ((Math.floor(seg) & 1) === 0)) return IRID[7];
            const idx = cl(Math.floor(((u * 4.8 + (ny < 0 ? 1.2 : 0) + sinPh * 0.6) % 5 + 5) % 5) + 1, 1, 6);
            return IRID[idx];
          }
          if (style === 'tron') {
            // Deep pitch-obsidian cyber tail (razor neon energy core + outer outline drawn crisply on top!)
            const seg = Math.floor(u * 7);
            return (seg & 1) ? FU[1] : FU[0];
          }
          const l = -ny * 0.6 + nx * lx * 0.6;
          return l > 0.55 ? FU[4] : l > 0.05 ? FU[3] : l > -0.5 ? FU[2] : FU[1];
        };
        const fluff = (base, amt) => u => base(u) + (style === 'tron' || style === 'titanium' ? 0 : (Math.sin(u * 40) > 0.4 ? amt : 0));

        function drawNut(L, x, y, kind) {
          if (style === 'tron') {
            // Glowing Identity Energy-Disc / Neon Data-Cube
            rect(L, x, y, 3, 3, NU[2]); put(L, x + 1, y + 1, NU[3]);
            put(L, x, y, NU[1]); put(L, x + 2, y + 2, NU[1]);
          } else if (style === 'titanium') {
            // Precision CNC-machined billet metallic acorn with razor specular glint
            rect(L, x, y, 3, 1, NU[0]); put(L, x + 1, y - 1, NU[2]);
            rect(L, x, y + 1, 3, 2, NU[2]); put(L, x, y + 1, NU[3]); put(L, x + 2, y + 2, NU[1]); put(L, x + 1, y + 3, NU[1]);
          } else if (style === 'starlight') {
            put(L, x + 1, y + 1, NU[3]);
            put(L, x, y + 1, NU[2]); put(L, x + 2, y + 1, NU[2]); put(L, x + 1, y, NU[2]); put(L, x + 1, y + 2, NU[2]);
          } else if (kind === 'Pinecone') {
            rect(L, x, y, 3, 4, NU[1]); put(L, x, y, NU[3]); put(L, x + 2, y + 1, NU[2]); put(L, x, y + 2, NU[2]); put(L, x + 1, y + 3, NU[0]);
          } else if (kind === 'Hazelnut') {
            rect(L, x, y, 3, 3, NU[2]); put(L, x, y, NU[3]); put(L, x + 2, y + 2, NU[1]); rect(L, x, y + 2, 3, 1, NU[1]); put(L, x + 1, y - 1, NU[0]);
          } else if (kind === 'Walnut') {
            rect(L, x, y, 3, 3, NU[2]); put(L, x, y, NU[3]); put(L, x + 1, y + 1, NU[1]); put(L, x + 2, y + 2, NU[1]); put(L, x + 1, y - 1, NU[1]);
          } else {
            rect(L, x, y, 3, 1, NU[0]); put(L, x + 1, y - 1, NU[0]); rect(L, x, y + 1, 3, 2, NU[2]); put(L, x, y + 1, NU[3]); put(L, x + 1, y + 3, NU[1]);
          }
        }

        function head(L, hx0, hy0, lx, o) {
          if (style === 'tron') {
            // Sleek dark obsidian cyber-helmet head with razor neon highlight ridge & blazing visor eye!
            K.ell(L, hx0, hy0, 4.2, 3.6, (x, y, nx, ny) => (ny < -0.58 ? FU[3] : nx > 0.35 ? FU[1] : FU[0]));
            K.ell(L, hx0 + 3.6, hy0 + 1, 1.9, 1.6, (x, y, nx, ny) => (ny < -0.25 ? FU[2] : FU[1]));
            put(L, hx0 + 5, hy0 + 0.6, FU[4]);
            tri(L, hx0 - 1.5, hy0 - 6.5, hx0 - 3, hx0, hy0 - 2.5, (x, y, u, v) => (v < 0.35 ? CR[1] : u > 0.45 ? FU[2] : FU[0]));
            if (tufted) put(L, hx0 - 2, hy0 - 7.5, tuft);
            if (o.blink) rect(L, hx0 + 1, hy0, 2, 1, eyeC);
            else { rect(L, hx0 + 1, hy0 - 1, 2, 2, eyeC); put(L, hx0 + 2, hy0 - 1, rim); }
            return;
          }
          if (style === 'titanium' && IRID) {
            // Ultra-clean sculpted CNC titanium head: crisp cobalt-violet crown, mirror brow glint, bold glowing eye!
            K.ell(L, hx0, hy0, 4.2, 3.6, (x, y, nx, ny) => (ny < -0.55 ? IRID[6] : ny < 0.05 ? IRID[2] : nx > 0.15 ? IRID[3] : IRID[1]));
            K.ell(L, hx0 + 3.6, hy0 + 1, 1.9, 1.6, (x, y, nx, ny) => (ny < -0.2 ? IRID[5] : IRID[2]));
            put(L, hx0 + 5, hy0 + 0.6, ink);
            K.ell(L, hx0 + 2, hy0 + 2.6, 2, 1.2, IRID[4]);
            tri(L, hx0 - 1.5, hy0 - 6.5, hx0 - 3, hx0, hy0 - 2.5, (x, y, u, v) => (v < 0.3 ? tuft : u > 0.45 ? IRID[4] : IRID[1]));
            if (tufted) put(L, hx0 - 2, hy0 - 7.5, tuft);
            if (o.blink) rect(L, hx0 + 1, hy0, 2, 1, ink);
            else { rect(L, hx0 + 1, hy0 - 1, 2, 2, ink); put(L, hx0 + 1, hy0 - 1, eyeC); put(L, hx0 + 2, hy0 - 1, rim); }
            return;
          }
          K.ell(L, hx0, hy0, 4.2, 3.6, (x, y, nx, ny) => furTone(nx, ny, lx));
          K.ell(L, hx0 + 3.6, hy0 + 1, 1.9, 1.6, (x, y, nx, ny) => (ny > 0.2 ? CR[1] : FU[3]));
          put(L, hx0 + 5, hy0 + 0.6, ink);
          K.ell(L, hx0 + 2, hy0 + 2.6, 2, 1.2, CR[1]);
          tri(L, hx0 - 1.5, hy0 - 6.5, hx0 - 3, hx0, hy0 - 2.5, (x, y, u, v) => (v < 0.3 ? tuft : u > 0.4 && v > 0.5 ? CR[0] : FU[2]));
          if (tufted) put(L, hx0 - 2, hy0 - 7.5, tuft);
          if (o.blink) rect(L, hx0 + 1, hy0, 2, 1, ink);
          else {
            put(L, hx0 + 0.5, hy0 - 0.5, CR[1]);
            rect(L, hx0 + 1, hy0 - 1, 2, 2, ink);
            put(L, hx0 + 2, hy0 - 1, style === 'starlight' ? starC : mix(CR[1], rim, 0.45));
          }
        }

        function pose(o, tNow) {
          S.d.fill(0); LS.d.fill(0);
          curPhase = (tNow || 0) * 1.1;
          sinPh = Math.sin(curPhase);
          const lx = o.lx;
          const seamC = style === 'tron' ? FU[3] : style === 'titanium' ? ink : FU[0];
          if (o.k === 'sit') {
            const f = o.flick || 0;
            tube(LS, [11, 25], [-1, 21], [4, 10], fluff(u => 2.4 + 2.2 * u, 0.5), tailFn(lx), 18);
            tube(LS, [4, 10], [3 - f, 1 - f * 1.5], [11 - f * 3, 3 - f * 2.5], fluff(u => 4.4 - 1.8 * u, 0.5), tailFn(lx), 16);
            if (style === 'tron') {
              // Crisp blazing 1px neon hard-light energy spine running cleanly up the center of the dark cyber tail!
              const tPts = [[10, 24], [5, 20], [4, 14], [4, 8], [5 - f, 4 - f], [10 - f * 2, 3 - f * 2]];
              for (let k = 0; k < tPts.length - 1; k++) X.line(LS, tPts[k][0], tPts[k][1], tPts[k + 1][0], tPts[k + 1][1], (x, y) => put(LS, x, y, CR[1]));
              for (const [px, py] of [[4, 14], [4, 8], [9 - f * 2, 3 - f * 2]]) put(LS, px, py, FU[4]);
            }
            for (let i = 0; i < LS.d.length; i++) if (LS.d[i]) { S.d[i] = LS.d[i]; LS.d[i] = 0; }
            K.ell(LS, 14.5, 21.5, 5.6, 5.4, (x, y, nx, ny) => furTone(nx, ny, lx));
            K.ell(LS, 17.5, 16, 3.8, 4.6, (x, y, nx, ny) => (nx > 0.2 && ny > -0.6 ? (style === 'tron' ? FU[1] : CR[nx * lx > 0.3 ? 1 : 0]) : furTone(nx, ny, lx)));
            if (style === 'tron') {
              // Sleek glowing geometric circuit trace on dark obsidian haunch & chest edge!
              for (const [cx, cy] of [[12, 21], [13, 20], [15, 20], [16, 21], [15, 22], [13, 22]]) put(LS, cx, cy, CR[1]);
              put(LS, 14, 21, FU[4]);
              for (let y = 13; y <= 19; y++) put(LS, 20, y, FU[3]);
            } else if (style === 'titanium') {
              // Crisp CNC bevel facet highlight across the haunch
              for (const [cx, cy] of [[12, 20], [13, 19], [14, 19], [15, 20]]) put(LS, cx, cy, rim);
              for (const [cx, cy] of [[12, 23], [13, 24], [14, 24], [15, 23]]) put(LS, cx, cy, FU[0]);
            } else {
              for (let a = 3.6; a < 5.6; a += 0.12) { const x = Math.round(14 + Math.cos(a) * 4.2), y = Math.round(23 + Math.sin(a) * 4.2); if (LS.d[y * 30 + x]) put(LS, x, y, FU[1]); }
            }
            rect(LS, 13, 26, 8, 2, FU[1]); rect(LS, 19, 26, 2, 1, FU[2]);
            seam(S, LS, seamC);
            const hb = o.chew ? 1 : 0, up = o.alert ? -1 : 0;
            head(LS, 19, 10.5 + hb + up, lx, o);
            seam(S, LS, seamC);
            if (o.alert) { drawNut(S, 20, 17, nutK); rect(S, 19, 16, 3, 2, FU[2]); }
            else { drawNut(S, 22, 11 + hb, nutK); rect(S, 20, 14 + hb, 3, 2, FU[3]); put(S, 22, 13 + hb, FU[2]); }
            if (style === 'starlight') {
              // Glowing constellation lines & bright star nodes along spine & tail!
              const pts = [[19, 11], [16, 17], [14, 22], [6, 21], [3, 12], [6, 5], [10, 3]];
              for (let k = 0; k < pts.length - 1; k++) X.line(S, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => put(S, x, y, CR[1]));
              for (const [px, py] of pts) put(S, px, py, starC);
            }
          } else {
            const a = o.frame === 0, dig = o.k === 'dig', climb = !!o.climb;
            // Hug tail tighter when climbing so it never sticks far out sideways!
            if (climb) {
              tube(LS, [9, 21], [2, 19], [1, 12], fluff(u => 2.2 + 1.6 * Math.sin(u * 2.5), 0.4), tailFn(lx), 14);
            } else {
              tube(LS, [8, 21], [-1, 19 - (a ? 0 : 3)], [2, 8 - (a ? 0 : 2)], fluff(u => 2.4 + 2 * Math.sin(u * 2.6), 0.5), tailFn(lx), 16);
              tube(LS, [2, 8 - (a ? 0 : 2)], [3, 3], [9, 5 - (a ? 0 : 2)], fluff(u => 3.8 - 1.6 * u, 0.5), tailFn(lx), 10);
            }
            for (let i = 0; i < LS.d.length; i++) if (LS.d[i]) { S.d[i] = LS.d[i]; LS.d[i] = 0; }
            const bx = a && !dig ? 15 : 14, rx = a && !dig ? 7.5 : 6, ry = a && !dig ? 3.4 : 4.2;
            K.ell(LS, bx, 22, rx, ry, (x, y, nx, ny) => (ny > 0.55 ? CR[0] : furTone(nx, ny, lx)));
            const leg = (x0, y0, x1, y1) => X.line(LS, x0, y0, x1, y1, (x, y) => rect(LS, x, y, 2, 1, FU[1]));
            if (dig) { leg(18, 24, 20 + (o.frame ? 2 : 0), 27); leg(10, 24, 9, 27); rect(LS, 8, 26, 4, 2, FU[1]); }
            else if (a) { leg(19, 23, 25, 26); leg(10, 23, 4, 26); }
            else { leg(17, 24, 17, 27); leg(12, 24, 13, 27); rect(LS, 11, 26, 4, 2, FU[1]); }
            seam(S, LS, seamC);
            head(LS, dig ? 21 : a ? 22 : 20, dig ? 23 : 19.5, lx, o);
            seam(S, LS, seamC);
            if (o.carry) drawNut(S, dig ? 25 : a ? 26 : 24, dig ? 24 : 21, nutK);
            if (style === 'starlight') {
              const pts = [[20, 20], [15, 22], [9, 21], [2, 13], [6, 5]];
              for (let k = 0; k < pts.length - 1; k++) X.line(S, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => put(S, x, y, CR[1]));
              for (const [px, py] of pts) put(S, px, py, starC);
            }
          }
        }
        return { pose, drawNut };
      }

      function rot(cw) {
        const m = 30; S2.d.fill(0);
        for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
          const v = S.d[y * m + x]; if (!v) continue;
          if (cw) S2.d[x * m + (m - 1 - y)] = v; else S2.d[(m - 1 - x) * m + y] = v;
        }
        S.d.set(S2.d);
      }

      // Shared interactive nut-toss & canopy-rustle state (zero R calls!)
      function makeSqInput(topYFn, sitInitX, minX, maxX) {
        let alertEnd = -1, alertStart = -10, tapSeq = 0, lastT = 0;
        let tossed = null; // { x, y, vx, vy, landY, state: 'air'|'land'|'munch', endT }
        let sqX = sitInitX, sqFace = 1;
        const burst = []; // { x, y, vx, vy, t0, life, c }

        function spawnBurst(px, py, count, t) {
          for (let k = 0; k < count; k++) {
            const h1 = K.hash(tapSeq * 11 + k, Math.round(px), 811);
            const h2 = K.hash(tapSeq * 19 + k, Math.round(py), 823);
            const ang = -Math.PI * (0.1 + h1 * 0.8), spd = 7 + h2 * 13;
            burst.push({ x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3, t0: t, life: 0.65 + h1 * 0.4, c: k % 3 });
          }
          if (burst.length > 32) burst.splice(0, burst.length - 32);
        }

        function update(t, curX, curY) {
          const ddt = cl(t - lastT, 0, 0.25);
          lastT = t;
          for (const tp of g.input.taps()) {
            tapSeq++;
            const tx = cl(tp.x * n, 3, n - 4), ty = cl(tp.y * n, 3, n - 4);
            if (Math.hypot(tx - curX, ty - (curY - 12)) < 10.5) {
              alertStart = t; alertEnd = t + 1.9;
              spawnBurst(curX, curY - 16, 5, t);
            } else {
              const targetX = cl(tx, minX, maxX), landY = topYFn(Math.round(targetX));
              tossed = { x: targetX, y: Math.min(ty, landY - 4), vx: 0, vy: -10, landY, state: 'air', endT: 0 };
              sqX = curX;
              spawnBurst(tx, ty, 7, t);
            }
          }
          const dragging = !!(g.input.down && g.input.inside);
          const dragX = dragging ? cl(g.input.x * n, 2, n - 3) : 0;
          const dragY = dragging ? cl(g.input.y * n, 2, n - 3) : 0;
          if (dragging && ddt > 0 && (Math.floor(t * 12) & 1) === 0) {
            tapSeq++;
            spawnBurst(dragX, dragY, 2, t);
          }
          if (tossed) {
            if (tossed.state === 'air') {
              tossed.vy += 46 * ddt;
              tossed.y += tossed.vy * ddt;
              if (tossed.y >= tossed.landY) {
                tossed.y = tossed.landY; tossed.state = 'land';
                spawnBurst(tossed.x, tossed.landY - 1, 5, t);
              }
            } else if (tossed.state === 'munch' && t >= tossed.endT) {
              tossed = null;
            }
          }
          // Drive squirrel toward tossed nut or dragged cursor when active
          let override = null;
          if (tossed && tossed.state !== 'munch') {
            const dx = tossed.x - sqX;
            if (Math.abs(dx) > 4.5) {
              sqFace = dx > 0 ? 1 : -1;
              sqX = cl(sqX + sqFace * 22 * ddt, minX, maxX);
              override = { x: sqX, y: topYFn(Math.round(sqX)), k: 'run', frame: Math.floor(t * 10) & 1, face: sqFace };
            } else if (tossed.state === 'land') {
              tossed.state = 'munch'; tossed.endT = t + 2.2;
              spawnBurst(tossed.x, tossed.landY - 3, 4, t);
              override = { x: sqX, y: topYFn(Math.round(sqX)), k: 'sit', chew: true, flick: 1, face: sqFace };
            } else {
              sqFace = dx >= 0 ? 1 : -1;
              override = { x: sqX, y: topYFn(Math.round(sqX)), k: 'sit', alert: true, flick: 1, face: sqFace };
            }
          } else if (tossed && tossed.state === 'munch') {
            override = { x: sqX, y: topYFn(Math.round(sqX)), k: 'sit', chew: (Math.floor(t * 8) & 1), flick: Math.sin(t * 6) > 0.6 ? 1 : 0, face: sqFace };
          } else if (dragging) {
            const targetX = cl(dragX, minX, maxX);
            const dx = targetX - curX;
            sqX = curX + cl(dx, -16 * ddt, 16 * ddt);
            sqFace = dx >= 0 ? 1 : -1;
            if (Math.abs(dx) > 5) {
              override = { x: sqX, y: topYFn(Math.round(sqX)), k: 'run', frame: Math.floor(t * 9) & 1, face: sqFace };
            } else {
              override = { x: sqX, y: topYFn(Math.round(sqX)), k: 'sit', alert: true, flick: (Math.floor(t * 6) & 1), face: sqFace };
            }
          } else {
            sqX = curX;
          }
          const al = t < alertEnd ? t - alertStart : -1;
          return { al, tossed, override, burst, dragging, dragX, dragY };
        }
        return { update };
      }

      // ============================================================ LEGENDARY 1: HARDLIGHT DASH (Tron-like)
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const circK = wpick(LR, [['Cyan & Amber', 40], ['Cobalt & Magenta', 32], ['Teal & Gold', 28]]);
        const secK = wpick(LR, [['Lightcycle Grid', 38], ['Data Spire', 32], ['Arena Ring', 30]]);
        const ribK = wpick(LR, [['Dual Trail', 38], ['Pulse Wave', 32], ['Circuit Arc', 30]]);
        T(g, 'Circuit', circK); T(g, 'Sector', secK); T(g, 'Ribbon', ribK);

        const TP = {
          'Cyan & Amber': { void: ramp('#040714 #070f24 #0d1a3a #142a56'), pri: ramp('#0a4a6e #14a8dc #54f0ff #e4ffff'), sec: ramp('#8a3808 #e87618 #ffb838 #fff4c0') },
          'Cobalt & Magenta': { void: ramp('#060516 #0d0a2a #181244 #261c64'), pri: ramp('#1e44a8 #3c82ff #82beff #e6f2ff'), sec: ramp('#84145c #e02ea4 #ff78d8 #ffe4fa') },
          'Teal & Gold': { void: ramp('#040b14 #081624 #0e2438 #16364e'), pri: ramp('#0c5e5c #18bfa8 #5cffde #e0fff8'), sec: ramp('#884e0a #e0981c #ffd848 #fff8c8') },
        }[circK];

        const lSide = LR.sign(), lBy = 34, lSitX = lSide < 0 ? 29 : 21;
        const horY = 29;
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        // Pitch-dark deep cyber void sky brightening subtly right at the neon horizon
        for (let y = 0; y < horY; y++) {
          const v = y / horY;
          const c = v > 0.88 ? TP.void[3] : v > 0.7 ? TP.void[2] : v > 0.42 ? TP.void[1] : TP.void[0];
          for (let x = 0; x < n; x++) bg[y * n + x] = c;
        }
        // Horizon cyber-sector architecture
        if (secK === 'Lightcycle Grid') {
          // Silhouetted obsidian angular cyber-monoliths & distant glowing pyramid peaks on the horizon!
          const peaks = [[4, 10, 12], [17, 7, 9], [36, 9, 13], [45, 7, 10]];
          for (const [px, pw, ph] of peaks) {
            const cx = lSide < 0 ? px : n - 1 - px;
            tri(G, cx, horY - ph, cx - pw, cx + pw, horY, (x, y, u) => (u < 0.08 || u > 0.92 ? TP.pri[2] : TP.void[1]));
          }
          K.glow(G, 25, horY - 1, 15, TP.pri[0], 3, 0.42);
        } else if (secK === 'Data Spire') {
          // Towering obsidian data monoliths with vertical glowing neon buses & sky-beam
          const bx = lSide < 0 ? 41 : 8;
          K.glow(G, bx, 14, 12, TP.sec[0], 3, 0.35);
          rect(G, bx - 1, 0, 2, horY, TP.sec[1]);
          rect(G, bx, 0, 1, horY, TP.sec[3]);
          for (const [sx, sw, sh] of [[4, 7, 22], [38, 8, 20]]) {
            rect(G, sx, horY - sh, sw, sh, TP.void[1]);
            rect(G, sx, horY - sh, sw, 1, TP.pri[2]);
            rect(G, sx, horY - sh, 1, sh, TP.pri[1]);
            rect(G, sx + sw - 1, horY - sh, 1, sh, TP.pri[1]);
            for (let y = horY - sh + 3; y < horY - 1; y += 3) rect(G, sx + 2, y, sw - 4, 1, (y & 1) ? TP.sec[2] : TP.pri[2]);
          }
        } else {
          // Arena Ring: giant glowing concentric cyber-disc portal rising behind the horizon!
          K.glow(G, 25, horY - 6, 17, TP.pri[0], 4, 0.4);
          for (let a = 0; a < 120; a++) {
            const th = Math.PI + (a / 120) * Math.PI;
            const rx1 = Math.round(25 + Math.cos(th) * 16), ry1 = Math.round(horY - 1 + Math.sin(th) * 14);
            const rx2 = Math.round(25 + Math.cos(th) * 12), ry2 = Math.round(horY - 1 + Math.sin(th) * 10);
            if (ry1 >= 1 && ry1 < horY) put(G, rx1, ry1, TP.pri[2]);
            if (ry2 >= 1 && ry2 < horY) put(G, rx2, ry2, (a % 6 === 0) ? TP.sec[3] : TP.sec[2]);
          }
        }

        // True Perspective Glowing Neon Grid Floor (y = horY .. n-1)
        for (let y = horY; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y < horY + 4 ? TP.void[1] : TP.void[0];
        // Blazing horizon bar
        for (let x = 0; x < n; x++) { bg[horY * n + x] = TP.pri[3]; bg[(horY + 1) * n + x] = TP.pri[1]; }
        // Perspective radial lines fanning from vanishing point (24.5, 25)
        for (let k = -6; k <= 6; k++) {
          const xBot = 24.5 + k * 9.5;
          for (let y = horY + 1; y < n; y++) {
            const u = (y - 25) / (n - 25);
            const gx = Math.round(24.5 + (xBot - 24.5) * u);
            if (gx >= 0 && gx < n) bg[y * n + gx] = (y > 40) ? TP.pri[2] : TP.pri[1];
          }
        }
        // Perspective horizontal grid lines (exponentially spaced toward foreground!)
        for (const gy of [32, 35, 39, 44, 49]) {
          for (let x = 0; x < n; x++) {
            const isNode = bg[gy * n + x] === TP.pri[2] || bg[gy * n + x] === TP.pri[1];
            bg[gy * n + x] = isNode ? TP.pri[3] : (gy >= 39 ? TP.pri[2] : TP.pri[1]);
          }
        }
        // Crisp glowing Circuit Arc brackets in upper corners when ribK === 'Circuit Arc'
        if (ribK === 'Circuit Arc') {
          for (const [cx, dx] of [[2, 1], [n - 3, -1]]) {
            for (let k = 0; k < 8; k++) put(G, cx + dx * k, 2, TP.pri[2]);
            for (let k = 0; k < 7; k++) put(G, cx, 2 + k, TP.pri[2]);
            put(G, cx + dx * 8, 3, TP.sec[3]); put(G, cx + dx * 9, 4, TP.sec[2]);
            put(G, cx + dx, 9, TP.sec[3]);
          }
        }
        // Floating Hard-Light Laser Rail Perch at lBy = 34 (hot secondary neon core + cyan rim)
        rect(G, 3, lBy, n - 6, 1, TP.sec[3]);
        rect(G, 3, lBy + 1, n - 6, 1, TP.sec[2]);
        rect(G, 4, lBy + 2, n - 8, 1, TP.sec[0]);
        for (const px of [2, n - 4]) { rect(G, px, lBy - 1, 2, 4, TP.pri[2]); put(G, px, lBy, TP.pri[3]); }

        const sqD = makeSquirrelDrawer({
          FU: [TP.void[0], TP.void[2], TP.pri[1], TP.pri[2], TP.pri[3]],
          CR: [TP.sec[1], TP.sec[2]],
          NU: [TP.sec[0], TP.sec[1], TP.sec[2], TP.sec[3]],
          tuft: TP.sec[3], tufted: true, ink: TP.void[0], rim: TP.pri[3],
          style: 'tron', eyeC: TP.sec[3],
        });
        const inp = makeSqInput(() => lBy, lSitX, 10, n - 10);
        const trail = [];
        let lastX = lSitX;

        return (t) => {
          d.set(bg);
          const st = inp.update(t, lastX, lBy);
          // Animated perspective scan-bar racing forward down the cyber grid floor!
          const scanU = fr(t * 0.85);
          const scanY = Math.round(horY + 1 + scanU * scanU * (n - horY - 2));
          if (scanY > horY && scanY < n) {
            for (let x = 0; x < n; x++) d[scanY * n + x] = mix(d[scanY * n + x], TP.pri[3], 0.55);
          }
          // Animated high-speed light-packets zipping along the hard-light rail perch
          for (let k = 0; k < 2; k++) {
            const px = Math.round(4 + fr(t * 0.9 + k * 0.5) * (n - 9));
            rect(g, px, lBy, 3, 1, TP.pri[3]);
            if (ribK === 'Pulse Wave') put(g, px + 1, lBy - 1, TP.sec[3]);
          }
          // Interactive blazing neon drag beacon!
          if (st.dragging) {
            lightPool(g, st.dragX, st.dragY, 13, TP.sec[2], 0.45);
            const dx0 = Math.round(st.dragX), dy0 = Math.round(st.dragY);
            rect(g, dx0 - 2, dy0, 5, 1, TP.pri[3]); rect(g, dx0, dy0 - 2, 1, 5, TP.pri[3]);
          }

          let x = lSitX, y = lBy, face = lSide < 0 ? 1 : -1;
          let o = { lx: 0.6, k: 'sit', chew: (Math.floor(t * 4) & 1), flick: Math.sin(t * 2.4) > 0.72 ? 1 : 0 };
          if (st.override) {
            x = st.override.x; y = st.override.y; face = st.override.face;
            o = Object.assign({ lx: 0.6 }, st.override);
          } else {
            // Razor-fast lightcycle patrol sprint along the hard-light rail!
            const cyc = (t % 7.5);
            if (cyc > 4.2 && cyc < 6.4) {
              const u = (cyc - 4.2) / 2.2;
              x = lSitX + (lSide < 0 ? -1 : 1) * Math.sin(u * Math.PI) * 14;
              face = u < 0.5 ? (lSide < 0 ? -1 : 1) : (lSide < 0 ? 1 : -1);
              o = { lx: 0.6, k: 'run', frame: Math.floor(t * 10) & 1, carry: true };
            }
          }
          if (st.al >= 0 && o.k === 'sit') { o.alert = true; o.chew = false; o.flick = Math.floor(st.al * 6) & 1; }
          if (Math.abs(x - lastX) > 0.25 || o.k === 'run' || ribK === 'Dual Trail') {
            trail.push({ x, y: y - 9, dir: face, t0: t });
            if (trail.length > 14) trail.shift();
          }
          lastX = x;

          // Glowing Hard-Light Jet Ribbons streaming behind the squirrel!
          if (ribK === 'Dual Trail') {
            const tailX = Math.round(x - face * 7), tailY = Math.round(y - 17);
            for (let k = 1; k <= 12; k++) {
              const rx = tailX - face * k, ry = tailY + Math.round(Math.sin(t * 8 - k * 0.45) * 1.1);
              if (rx > 1 && rx < n - 2) {
                put(g, rx, ry, k < 5 ? TP.sec[3] : TP.sec[2]);
                put(g, rx, ry + 2, k < 5 ? TP.pri[3] : TP.pri[2]);
              }
            }
          }
          for (let i = 0; i < trail.length - 1; i++) {
            const a = trail[i], b = trail[i + 1], age = t - a.t0;
            if (age > 0.7 || Math.abs(b.x - a.x) < 0.2) continue;
            const c1 = age < 0.25 ? TP.sec[3] : TP.sec[1], c2 = age < 0.25 ? TP.pri[3] : TP.pri[1];
            X.line(g, Math.round(a.x), Math.round(a.y), Math.round(b.x), Math.round(b.y), (px, py) => { put(g, px, py, c1); put(g, px, py + 2, c2); });
          }

          if (st.tossed && st.tossed.state !== 'munch') {
            const tx = Math.round(st.tossed.x), ty = Math.round(st.tossed.y);
            lightPool(g, tx, ty, 6, TP.sec[2], 0.45);
            sqD.drawNut(g, tx - 1, ty - 3, 'Acorn');
          }
          sqD.pose(o, t);
          // Razor-sharp glowing neon contour outline around the dark cyber squirrel!
          paste(g, S, Math.round(x) - 15, Math.round(y) - 27, face < 0, TP.pri[2]);
          if (st.al >= 0 && st.al < 1.2) {
            const cx = Math.round(x + face * 8), cy = Math.round(y - 23);
            rect(g, cx, cy, 1, 3, TP.sec[3]); put(g, cx, cy + 4, TP.sec[3]);
          }
          // Derez neon sparks on tap & drag
          for (const b of st.burst) {
            const age = t - b.t0; if (age < 0 || age > b.life) continue;
            put(g, Math.round(b.x + b.vx * age), Math.round(b.y + b.vy * age + 16 * age * age), b.c === 0 ? TP.sec[3] : TP.pri[3]);
          }
        };
      }

      // ============================================================ LEGENDARY 2: CHROMA TITANIUM (Metal)
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const finK = wpick(LR, [['Oil-Slick Prism', 40], ['Bismuth Chrome', 32], ['Heat-Tinted Ti', 28]]);
        const mntK = wpick(LR, [['Machined Vault', 38], ['Damascus Wave', 32], ['Prism Pedestal', 30]]);
        const coreK = wpick(LR, [['Gold Billet', 38], ['Cobalt Plasma', 32], ['Chrome Mirror', 30]]);
        T(g, 'Finish', finK); T(g, 'Mount', mntK); T(g, 'Core', coreK);

        const FP = {
          'Oil-Slick Prism': { irid: ramp('#141c38 #1f3c8c #5c34b4 #b43c96 #e49438 #f6d468 #eef6ff #ffffff'), bg: ramp('#090d1a #121a30 #1d2846 #2c3a5e'), ink: hx('#070a14') },
          'Bismuth Chrome': { irid: ramp('#0f2030 #146a84 #28b4c8 #5a52c4 #c858b0 #f0b848 #e6f8ff #ffffff'), bg: ramp('#08101c #101e30 #1a2f46 #284460'), ink: hx('#060c14') },
          'Heat-Tinted Ti': { irid: ramp('#161826 #36285c #2c5ac4 #8a44a8 #d87a38 #ffd064 #f2f4ff #ffffff'), bg: ramp('#0c0b18 #18162c #282442 #3a345c'), ink: hx('#080812') },
        }[finK];
        const CP = {
          'Gold Billet': { nut: ramp('#684210 #b87c1e #f2be3e #fff4a8'), eye: hx('#ffca44'), glint: hx('#fff6cc') },
          'Cobalt Plasma': { nut: ramp('#142c6c #2864cc #5cb0ff #e2f4ff'), eye: hx('#58c4ff'), glint: hx('#e8f8ff') },
          'Chrome Mirror': { nut: ramp('#36445c #748aa8 #c4d6ec #ffffff'), eye: hx('#e8f4ff'), glint: hx('#ffffff') },
        }[coreK];

        const lSide = LR.sign(), lBy = 34, lSitX = lSide < 0 ? 28 : 22;
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // Sculpted sleek dark studio gunmetal backdrop (clean open dark space so the iridescent titanium squirrel POPS!)
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = FP.bg[cl(Math.floor(2.3 - Math.hypot(x - 25, y - 19) / 18 + X.dith4(x, y) * 0.2), 0, 2)];
          if (mntK === 'Machined Vault') {
            // Precision CNC-milled horizontal brushed steel + twin diagonal 45° chamfer grooves
            if ((y & 1) === 0 && K.hash(x >> 2, y, seed + 51) < 0.25) c = mix(c, FP.bg[3], 0.22);
            const diag = Math.abs((x - 25) * lSide + (y - 18));
            if (diag === 15 || diag === 25) c = mix(FP.bg[3], FP.irid[2], 0.45);
            else if (diag === 16 || diag === 26) c = FP.ink;
          } else if (mntK === 'Damascus Wave') {
            // Subtle dark forged Damascus titanium steel ripples catching cool iridescent rim-light
            const w = Math.sin(x * 0.2 + Math.sin(y * 0.16 + seed) * 2.2 + y * 0.07);
            c = w > 0.78 ? mix(FP.bg[2], FP.irid[2], 0.35) : w > 0.15 ? FP.bg[1] : FP.bg[0];
          } else {
            // Prism Pedestal: 3 wide architectural studio light-facet planes (open dark luxury showcase, zero busy wallpaper!)
            const p = (x - 25) * lSide * 0.75 + (y - 16);
            if (Math.abs(p + 12) < 1) c = mix(FP.bg[3], FP.irid[4], 0.45);
            else if (Math.abs(p - 10) < 1) c = mix(FP.bg[3], FP.irid[2], 0.45);
            else if (p > -12 && p < 10) c = FP.bg[2];
            else if (p >= 10) c = FP.bg[0];
            else c = FP.bg[1];
          }
          bg[y * n + x] = c;
        }
        // Machined chamfered metallic studio frame + anodized corner hex-bolts
        for (let i = 0; i < n; i++) {
          bg[i] = FP.irid[1]; bg[(n - 1) * n + i] = FP.ink;
          bg[i * n] = FP.irid[1]; bg[i * n + n - 1] = FP.ink;
          if (i > 1 && i < n - 2) { bg[n + i] = FP.bg[3]; bg[(n - 2) * n + i] = FP.bg[2]; }
        }
        if (mntK === 'Machined Vault') {
          for (const [bx, by] of [[3, 3], [n - 6, 3], [3, n - 6], [n - 6, n - 6]]) {
            rect(G, bx, by, 3, 3, FP.bg[3]); put(G, bx, by, FP.irid[6]); put(G, bx + 1, by + 1, FP.ink);
          }
        }
        // Heavy CNC-Beveled Anodized Oil-Slick Titanium Perch Bar (lBy = 34)
        for (let x = 2; x < n - 2; x++) {
          const u = x / n;
          const sheenC = FP.irid[1 + Math.floor(u * 4.99)];
          put(G, x, lBy, mix(sheenC, FP.irid[7], 0.55));              // razor specular top chamfer
          put(G, x, lBy + 1, sheenC);                                 // iridescent anodized bevel
          put(G, x, lBy + 2, (x % 7 === 0 || x % 7 === 1) ? FP.ink : mix(sheenC, FP.bg[1], 0.45)); // CNC milled slots
          put(G, x, lBy + 3, FP.bg[2]);                               // brushed underside
          put(G, x, lBy + 4, FP.ink);                                 // deep cast shadow
        }

        const sqD = makeSquirrelDrawer({
          FU: [FP.irid[0], FP.irid[1], FP.irid[2], FP.irid[4], FP.irid[7]],
          CR: [FP.irid[3], FP.irid[5]],
          NU: CP.nut,
          tuft: FP.irid[6], tufted: true, ink: FP.ink, rim: FP.irid[7],
          style: 'titanium', eyeC: CP.eye, IRID: FP.irid,
        });
        const inp = makeSqInput(() => lBy, lSitX, 11, n - 11);
        let lastX = lSitX;

        return (t) => {
          d.set(bg);
          const st = inp.update(t, lastX, lBy);
          // Sweeping studio softbox specular reflection across the machined titanium bar & backdrop!
          const sx = st.dragging ? st.dragX : (8 + fr(t * 0.24) * 34);
          const sy = st.dragging ? st.dragY : 16;
          lightPool(g, sx, sy, st.dragging ? 14 : 12, FP.irid[5], st.dragging ? 0.34 : 0.16);
          // Razor traveling mirror-white sheen glint sliding along the top chamfer of the titanium bar!
          const barGlintX = Math.round(cl(sx, 4, n - 5));
          rect(g, barGlintX - 2, lBy, 5, 1, FP.irid[7]);
          rect(g, barGlintX - 1, lBy + 1, 3, 1, FP.irid[6]);

          let x = lSitX, y = lBy, face = lSide < 0 ? 1 : -1;
          let o = { lx: 0.65, k: 'sit', chew: (Math.floor(t * 4) & 1), flick: Math.sin(t * 2.1) > 0.78 ? 1 : 0 };
          if (st.override) {
            x = st.override.x; y = st.override.y; face = st.override.face;
            o = Object.assign({ lx: 0.65 }, st.override);
          } else {
            const cyc = (t % 8.5);
            if (cyc > 5.4 && cyc < 7.1) {
              const u = (cyc - 5.4) / 1.7;
              x = lSitX + (lSide < 0 ? -1 : 1) * Math.sin(u * Math.PI) * 10;
              face = u < 0.5 ? (lSide < 0 ? -1 : 1) : (lSide < 0 ? 1 : -1);
              o = { lx: 0.65, k: 'run', frame: Math.floor(t * 8) & 1, carry: true };
            }
          }
          if (st.al >= 0 && o.k === 'sit') { o.alert = true; o.chew = false; o.flick = Math.floor(st.al * 6) & 1; }
          // Dynamic studio key-light angle shifts the oil-slick iridescent facets as light sweeps or drags!
          o.lx = cl((sx - x) / 18, -0.85, 0.85) * (face < 0 ? -1 : 1);
          lastX = x;

          if (st.tossed && st.tossed.state !== 'munch') sqD.drawNut(g, Math.round(st.tossed.x) - 1, Math.round(st.tossed.y) - 3, 'Acorn');
          sqD.pose(o, t);
          paste(g, S, Math.round(x) - 15, Math.round(y) - 27, face < 0, FP.ink);

          // Razor-sharp animated mirror-chrome cross-glints (+) flashing on the squirrel's facets!
          const gPhase = Math.sin(t * 3.8);
          if (gPhase > 0.45) {
            const gx = Math.round(x - face * 8), gy = Math.round(y - 22);
            put(g, gx, gy, FP.irid[7]);
            put(g, gx - 1, gy, CP.glint); put(g, gx + 1, gy, CP.glint);
            put(g, gx, gy - 1, CP.glint); put(g, gx, gy + 1, CP.glint);
          }
          if (Math.sin(t * 3.8 + 2.2) > 0.55) {
            const gx2 = Math.round(x + face * 5), gy2 = Math.round(y - 15);
            put(g, gx2, gy2, FP.irid[7]);
            put(g, gx2 - 1, gy2, FP.irid[5]); put(g, gx2 + 1, gy2, FP.irid[5]);
          }
          if (st.al >= 0 && st.al < 1.2) {
            const cx = Math.round(x + face * 8), cy = Math.round(y - 23);
            rect(g, cx, cy, 1, 3, FP.irid[7]); put(g, cx, cy + 4, CP.eye);
          }
          // Metallic chrome & iridescent sparks on tap/drag
          for (const b of st.burst) {
            const age = t - b.t0; if (age < 0 || age > b.life) continue;
            put(g, Math.round(b.x + b.vx * age), Math.round(b.y + b.vy * age + 16 * age * age), b.c === 0 ? FP.irid[7] : b.c === 1 ? FP.irid[5] : FP.irid[3]);
          }
        };
      }

      // ============================================================ LEGENDARY 3: STARLIGHT
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Indigo Aurora', 38], ['Crimson Cosmos', 32], ['Emerald Veil', 30]]);
        const celK = wpick(LR, [['Crescent Moon', 38], ['Ringed Planet', 32], ['Comet Arc', 30]]);
        const conK = wpick(LR, [['Gold Filigree', 38], ['Silver Frost', 32], ['Solar Flare', 30]]);
        T(g, 'Nebula', nebK); T(g, 'Celestial', celK); T(g, 'Constellation', conK);

        const NP = {
          'Indigo Aurora': { sky: ramp('#06081a #0e1434 #1c2454 #32447c'), dust: hx('#58a8d8'), ink: hx('#050614') },
          'Crimson Cosmos': { sky: ramp('#0c0614 #200e2a #3e1842 #682858'), dust: hx('#e87898'), ink: hx('#090410') },
          'Emerald Veil': { sky: ramp('#061018 #0c2230 #163c4c #246472'), dust: hx('#5cc8c0'), ink: hx('#050c14') },
        }[nebK];
        const CP = {
          'Gold Filigree': { fur: ramp('#141c38 #24325c #425a8c #a89872 #ffe898'), cr: ramp('#b89a5c #ffe89e'), star: hx('#fff8d4') },
          'Silver Frost': { fur: ramp('#121a34 #223054 #445c84 #9cb4d4 #eef6ff'), cr: ramp('#8ea8cc #e4f2ff'), star: hx('#ffffff') },
          'Solar Flare': { fur: ramp('#241228 #482040 #883a4c #e08248 #ffe484'), cr: ramp('#d8804a #ffd88c'), star: hx('#fff4c4') },
        }[conK];
        const lSide = LR.sign(), lBy = 34, lSitX = lSide < 0 ? 28 : 22;
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        // Velvety cosmic nebula diagonal sweep
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const band = Math.sin((x * 0.08 + y * 0.11) + seed) * 0.5 + 0.5;
          const mid = 1 - Math.abs((y - 24) / 26);
          const q = cl(band * 2.2 + mid * 1.4 + X.dith4(x, y) * 0.6 - 0.5, 0, 3);
          bg[y * n + x] = NP.sky[Math.floor(q)];
        }
        // Celestial centerpiece tucked cleanly in the open upper corner (opposite the squirrel's tail!)
        const cx = lSide < 0 ? 41 : 8, cy = 9;
        if (celK === 'Crescent Moon') {
          K.glow(G, cx, cy, 10, NP.dust, 4, 0.35);
          K.ell(G, cx, cy, 4.8, 4.8, CP.star);
          K.ell(G, cx - lSide * 2.0, cy - 1.2, 4.1, 4.1, NP.sky[1]);
        } else if (celK === 'Ringed Planet') {
          K.glow(G, cx, cy, 9, NP.dust, 3, 0.35);
          K.ell(G, cx, cy, 3.8, 3.8, (x, y, nx, ny) => (ny < -0.2 ? CP.cr[1] : ny < 0.3 ? NP.dust : NP.sky[3]));
          for (let k = -7; k <= 7; k++) {
            const rx = Math.round(cx + k), ry = Math.round(cy + k * 0.35 + (k * k > 15 ? 0 : 1));
            put(G, rx, ry, CP.star);
          }
        } else {
          // Sweeping comet arcing cleanly across the open upper sky
          K.glow(G, cx, cy, 8, CP.cr[1], 4, 0.42);
          K.ell(G, cx, cy, 2.2, 2.2, CP.star);
          for (let k = 1; k < 16; k++) {
            const tx = Math.round(cx + lSide * k * 0.85), ty = Math.round(cy - k * 0.35);
            put(G, tx, ty, k < 6 ? CP.cr[1] : NP.dust);
            if (k < 10) put(G, tx, ty + 1, NP.dust);
          }
        }
        // Luminous Milky Way stardust bough across the cosmos
        for (let x = 2; x < n - 2; x++) {
          const wy = Math.round(lBy + Math.sin(x * 0.14) * 1.2);
          for (let q = -1; q <= 2; q++) {
            const c = q === 0 ? CP.cr[1] : q === 1 ? NP.dust : NP.sky[3];
            put(G, x, wy + q, c);
          }
          if (x % 5 === 0) put(G, x, wy, CP.star);
        }

        const stars = [];
        for (let k = 0; k < 22; k++) stars.push({ x: LR.int(2, n - 3), y: LR.int(2, n - 3), ph: LR.range(0, TAU), big: k < 6 });
        const sqD = makeSquirrelDrawer({
          FU: CP.fur, CR: CP.cr, NU: [NP.sky[3], NP.dust, CP.cr[1], CP.star],
          tuft: CP.star, tufted: true, ink: CP.cr[1], rim: CP.star, style: 'starlight', starC: CP.star,
        });
        const topYStar = x => Math.round(lBy + Math.sin(x * 0.14) * 1.2);
        const inp = makeSqInput(topYStar, lSitX, 10, n - 10);
        let lastX = lSitX;

        return (t) => {
          d.set(bg);
          const st = inp.update(t, lastX, topYStar(Math.round(lastX)));
          // Twinkling cosmic starfield
          for (const s of stars) {
            const twk = Math.sin(t * 3.5 + s.ph);
            if (twk > -0.35) {
              put(g, s.x, s.y, twk > 0.55 ? CP.star : NP.dust);
              if (s.big && twk > 0.65) { put(g, s.x - 1, s.y, NP.dust); put(g, s.x + 1, s.y, NP.dust); put(g, s.x, s.y - 1, NP.dust); put(g, s.x, s.y + 1, NP.dust); }
            }
          }
          if (st.dragging) lightPool(g, st.dragX, st.dragY, 11, CP.cr[1], 0.42);

          let x = lSitX, y = topYStar(lSitX), face = lSide < 0 ? 1 : -1;
          let o = { lx: 0.6, k: 'sit', chew: (Math.floor(t * 4) & 1), flick: Math.sin(t * 2.2) > 0.72 ? 1 : 0 };
          if (st.override) {
            x = st.override.x; y = st.override.y; face = st.override.face;
            o = Object.assign({ lx: 0.6 }, st.override);
          }
          if (st.al >= 0 && o.k === 'sit') { o.alert = true; o.chew = false; o.flick = Math.floor(st.al * 6) & 1; }
          lastX = x;
          if (st.tossed && st.tossed.state !== 'munch') {
            const tx = Math.round(st.tossed.x), ty = Math.round(st.tossed.y);
            lightPool(g, tx, ty, 6, CP.cr[1], 0.45);
            sqD.drawNut(g, tx - 1, ty - 2, 'Acorn');
          }
          sqD.pose(o, t);
          paste(g, S, Math.round(x) - 15, Math.round(y) - 27, face < 0, NP.ink);
          // Shooting star / stardust sparkles on tap & drag
          for (const b of st.burst) {
            const age = t - b.t0; if (age < 0 || age > b.life) continue;
            put(g, Math.round(b.x + b.vx * age), Math.round(b.y + b.vy * age + 10 * age * age), b.c === 0 ? CP.star : NP.dust);
          }
        };
      }

      // ============================================================ STANDARD SQUIRREL
      const rf = rareOf(g, 'Squirrel', 'Amber Pinecone', 'Blue Jay');
      const E = extraOf(g, 'Squirrel');
      const canK = g.home ? 'Clear' : wpick(E, [['Clear', 22], ['Pinecones', 22], ['Mossy Bough', 20], ['Red Berries', 18], ['Woodpecker Hole', 18]]);
      const flrK = g.home ? 'Plain' : wpick(E, [['Plain', 22], ['Fern Fronds', 22], ['Toadstools', 20], ['Wildflowers', 18], ['Mossy Log', 18]]);
      T(g, 'Coat', coatK); T(g, 'Season', seaK); T(g, 'Perch', perchK); T(g, 'Stash', nutK);
      T(g, 'Canopy', canK); T(g, 'Floor', flrK); T(g, 'Rare Find', rf.label);

      const C = SQ_SEASON[seaK], tint = c => mix(c, C.tint[0], C.tint[1]), SQ = SQUIRRELS[coatK];
      const FU = SQ.fur.map(tint), CR = SQ.cream.map(tint), NU = NUTS[nutK].map(tint);
      FU[4] = mix(FU[4], C.rim, 0.3);
      const topY = x => Math.round(by0 + (x - tcx) * slope);
      const bg = new Uint32Array(n * n), G = { n, d: bg };

      // Sky brightest by the sun
      for (let y = 0; y < gy; y++) for (let x = 0; x < n; x++) {
        const dd = Math.hypot(x - sunX, (y - sunY) * 1.1) / 46;
        const q = cl(3.4 - dd * 4.2 + X.dith4(x, y) * 0.4 - 0.2, 0, 3);
        bg[y * n + x] = C.sky[Math.floor(q)];
      }
      // Understorey & hazy far crowns
      const crown = (cx, cy, r, T3, k0) => K.ell(G, cx, cy, r, r * 0.85, (x, y, nx, ny) => {
        const l = nx * (sunX > cx ? 1 : -1) * 0.7 - ny * 0.6;
        return K.hash(x >> 1, y >> 1, seed + k0) < 0.1 ? T3[Math.max(0, (l > 0.2 ? 2 : 1) - 1)] : l > 0.35 ? T3[2] : l > -0.3 ? T3[1] : T3[0];
      });
      for (let y = by0 + 1; y < gy; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = (y - by0) / (gy - by0) + X.dith4(x, y) * 0.5 > 0.75 ? mix(C.far[0], C.ground[0], 0.45) : mix(C.far[0], C.ground[1], 0.25);
      }
      for (let k = 0, x = -R.range(0, 6); x < n + 6; k++, x += R.range(7, 12)) crown(x, by0 - R.range(0, 5), R.range(5.5, 8.5), C.far, k);
      for (let k = 0; k < 4; k++) {
        const x = R.int(2, n - 4); if (Math.abs(x - tcx) < tw) continue;
        rect(G, x, by0 + 1, 1 + (k & 1), gy - by0, mix(C.far[0], C.bark[0], 0.5));
      }
      // Sun glow & disc
      K.glow(G, sunX, sunY, 16, C.sun[0], 4, 0.45);
      K.ell(G, sunX, sunY, 2.6, 2.6, C.sun[1]);

      // Near seasonal canopy clusters along the top
      const NC = C.near;
      for (let k = 0, m = g.home ? 5 : R.int(4, 6); k < m; k++) {
        const cx = side < 0 ? R.range(-4, n * 0.7) : R.range(n * 0.3, n + 4), cy = R.range(-3, 6), r = R.range(5, 9);
        if (Math.hypot(cx - sunX, cy - sunY) < r + 3) continue;
        K.ell(G, cx, cy, r, r * 0.8, (x, y, nx, ny) => {
          const l = nx * (sunX > cx ? 1 : -1) * 0.6 - ny * 0.7, h = K.hash(x >> 1, y >> 1, seed + 40 + k);
          return l > 0.45 ? (h < 0.3 ? NC[2] : NC[3]) : l > -0.2 ? (h < 0.25 ? NC[1] : NC[2]) : (h < 0.3 ? NC[0] : NC[1]);
        });
      }

      // Ground: leaf litter, spring grass, or crisp winter snow
      for (let y = gy; y < n; y++) for (let x = 0; x < n; x++) {
        const v = (y - gy) / (n - gy), lit = cl(2.6 - v * 2.2 - Math.abs(x - sunX) / 40 + X.dith4(x, y) * 0.8 - 0.4, 0, 3);
        bg[y * n + x] = C.ground[Math.floor(lit)];
      }
      if (!C.snow) {
        for (let y = gy; y < n + 2; y += 3) for (let x = -2; x < n; x += 3) {
          const h = K.hash(x, y, seed + 9); if (h > 0.55) continue;
          const lc = NC[1 + Math.floor(K.hash(x, y, seed + 10) * 3)];
          K.blit(G, LEAVES[Math.floor(h * 9) % LEAVES.length], x + Math.floor(K.hash(x, y, seed + 2) * 2), y, { a: y < gy + 2 ? mix(lc, C.ground[2], 0.5) : mix(lc, C.ground[1], 0.3), b: C.ground[0] }, h < 0.27);
        }
      }
      // Conkers & acorns on ground
      const CK = ramp('#3a1610 #6a2a16 #9a4420 #e0a070').map(tint), HU = ramp('#4a5a2a #7a8a3a #a8b05a').map(tint);
      for (let k = 0, m = g.home ? 5 : R.int(3, 6); k < m; k++) {
        const lx = R.int(2, n - 5), ly = R.int(gy + 2, n - 4);
        if (R.bool(0.5)) {
          if (R.bool(0.4)) {
            for (const [dx, dy] of [[-2, 0], [-2, 1], [-1, 2], [3, 0], [3, 1], [2, 2]]) put(G, lx + dx, ly + dy, dx < 0 ? HU[1] : HU[2]);
          }
          K.ell(G, lx + 0.5, ly + 0.5, 1.7, 1.6, (x, y, nx, ny) => (nx < -0.2 && ny < -0.2 ? CK[3] : ny > 0.3 ? CK[1] : CK[2]));
        } else {
          rect(G, lx, ly, 3, 1, NU[0]); put(G, lx + 1, ly - 1, NU[0]); rect(G, lx, ly + 1, 3, 2, NU[2]); put(G, lx, ly + 1, NU[3]);
        }
      }

      // Perch architecture: Oak Bough, Garden Fence, Birch Fork, Stone Wall, or Tree Hollow!
      const B = C.bark, lightSide = sunX > tcx ? 1 : -1;
      const barkAt = (x, y, x0, x1) => {
        const u = (x - x0) / Math.max(1, x1 - x0 - 1), f = lightSide > 0 ? u : 1 - u;
        if (birch) {
          const bp = ramp('#6c6a74 #a8a4aa #d8d4d4 #f2eee8').map(tint);
          let c = f > 0.78 ? bp[3] : f > 0.4 ? bp[2] : bp[1];
          if (K.hash(x >> 1, y, seed + 7) < 0.14) c = bp[0];
          return c;
        }
        let c = f > 0.8 ? B[3] : f > 0.4 ? B[2] : B[1];
        if (!fence && K.hash(x, y >> 2, seed + 5) < 0.2) c = B[0];
        if (f > 0.95) c = mix(c, C.rim, 0.4);
        return c;
      };

      if (wall) {
        // Mossy dry-stone garden wall across lower-mid frame!
        const ST = ramp('#363846 #5c5e6a #84848c #b4b2b4').map(tint);
        const MO = ramp('#284226 #446a34 #729648').map(tint);
        for (let y = by0; y <= gy + 1; y++) for (let x = 0; x < n; x++) {
          const row = Math.floor((y - by0) / 4), offX = (row & 1) * 4;
          const mortar = ((y - by0) % 4 === 0) || ((x + offX) % 8 === 0);
          let c = mortar ? ST[0] : (y === by0 + 1 ? mix(ST[3], C.rim, 0.25) : ST[1 + ((row * 3 + Math.floor((x + offX) / 8)) % 2)]);
          if (C.snow && y <= by0 + 1) c = C.ground[3];
          else if (y <= by0 + 2 && K.hash(x >> 1, y, seed + 31) < 0.35) c = MO[1 + (x & 1)];
          bg[y * n + x] = c;
        }
        // Corner ivy / fern sprigs
        for (let k = 0; k < 6; k++) put(G, (side < 0 ? 4 : n - 6) + (k & 1), by0 + 2 + k, MO[2]);
      } else {
        // Trunk or fence post
        for (let y = 0; y < (fence ? gy + 2 : n); y++) {
          const flare = (!fence && y > gy - 5) ? Math.round((y - gy + 5) * 0.8) : 0;
          if (fence && y < by0 - 3) continue;
          for (let x = tx0 - flare; x < tx0 + tw + flare; x++) {
            if (x >= 0 && x < n) bg[y * n + x] = fence ? mix(barkAt(x, y, tx0, tx0 + tw), hx('#8a7a6a'), 0.35) : barkAt(x, y, tx0 - flare, tx0 + tw + flare);
          }
        }
        if (hollow) {
          // Cozy dark oval tree hollow tucked with visible stored nuts!
          const hxC = Math.round(tcx + (side < 0 ? 2 : -2)), hyC = by0 - 8;
          K.ell(G, hxC, hyC, 4.2, 5.4, (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.78 ? B[3] : C.ink));
          rect(G, hxC - 2, hyC + 2, 2, 2, NU[2]); put(G, hxC - 2, hyC + 2, NU[3]);
          rect(G, hxC + 1, hyC + 2, 2, 2, NU[1]);
        }
        if (fence) {
          rect(G, tx0 - 1, by0 - 4, tw + 2, 1, C.snow ? C.ground[3] : mix(B[3], C.rim, 0.3));
          for (let x = 0; x < n; x++) {
            for (let y = by0; y < by0 + 3; y++) bg[y * n + x] = (y === by0 && C.snow) ? C.ground[3] : y === by0 ? mix(mix(B[3], hx('#8a7a6a'), 0.35), C.rim, 0.35) : mix(B[2], hx('#8a7a6a'), 0.3);
            if (x >= tx0 && x < tx0 + tw) continue;
            for (let y = by0 + 3; y < gy + 1; y++) bg[y * n + x] = x % 5 === 0 ? mix(B[0], hx('#4a4038'), 0.3) : (x % 5 === 1 && lightSide > 0) || (x % 5 === 4 && lightSide < 0) ? mix(B[2], hx('#8a7a6a'), 0.3) : mix(B[1], hx('#6a5a4a'), 0.3);
          }
        } else {
          // Bough stretching out from trunk (+ upward Y-fork on Birch Fork!)
          const far = side < 0 ? n : -1;
          for (let x = Math.round(tcx); x !== far; x -= side) {
            const dist = Math.abs(x - tcx), th = Math.max(2, Math.round(5 - dist / 12)), y0 = topY(x);
            for (let q = 0; q < th; q++) {
              let c;
              if (q === 0 && C.snow) c = C.ground[3];
              else if (birch) c = q === 0 ? hx('#eceae4') : q === th - 1 ? hx('#6a6872') : hx('#c8c4c0');
              else c = q === 0 ? (K.hash(x >> 1, 3, seed) < 0.8 ? mix(B[3], C.rim, 0.3) : B[3]) : q === th - 1 ? B[0] : K.hash(x >> 2, q, seed + 4) < 0.25 ? B[1] : B[2];
              put(G, x, y0 + q, c);
            }
          }
          if (birch) {
            // Upward Y-fork limb
            for (let k = 0; k < 14; k++) {
              const fx = Math.round(tcx - side * (3 + k * 0.7)), fy = by0 - k;
              rect(G, fx, fy, 3, 2, k % 4 === 0 ? hx('#6a6872') : hx('#dcd8d4'));
            }
          }
          const twx = Math.round(sitX - side * R.range(8, 13)), twy = topY(twx);
          for (let k = 0; k < 6; k++) put(G, twx - side * Math.round(k * 0.6), twy - k, B[2]);
          for (const [dx, dy, s] of [[0, -7, 0], [-side * 3, -5, 1], [side * 2, -4, 3]]) K.blit(G, LEAVES[s], twx + dx - 1, twy + dy - 1, { a: NC[2], b: NC[1] }, side > 0);
        }
      }

      const sqD = makeSquirrelDrawer({
        FU, CR, NU, tuft: tint(SQ.tuft), tufted: !!SQ.tufted, ink: C.ink, rim: C.rim, style: 'std',
      });
      const SIT = g.home ? 7.5 : R.range(5.5, 8.5), toTrunk = Math.abs(sitX - tcx) / 14, climb = Math.max(0.6, (gy - by0) / 16);
      const buryBase = Math.round(side < 0 ? tcx + R.range(10, 16) : tcx - R.range(10, 16));
      const legs = wall
        ? [['sit', SIT], ['branch', 1.4], ['dig', 2.0], ['branch2', 1.4]]
        : [['sit', SIT], ['branch', toTrunk], ['down', climb], ['out', 0.9], ['dig', 2.4], ['back', 0.9], ['up', climb], ['branch2', toTrunk]];
      const PER = legs.reduce((s, l) => s + l[1], 0), off = g.home ? 0 : R.range(-1.5, SIT - 4);
      const buryX = c => cl(buryBase + Math.round((K.hash(c, 1, seed) - 0.5) * 10) * (side < 0 ? 1 : -1), 8, n - 8);
      function at(tau) {
        const tt = tau + off, c = Math.floor(tt / PER); let v = tt - c * PER;
        for (const [k, len] of legs) { if (v < len) return { k, u: v / len, v, c }; v -= len; }
        return { k: 'sit', u: 0, v: 0, c };
      }

      // Seasonal drifting ambient particles (leaves, petals, snow, or dawn motes)
      const drift = [];
      for (let k = 0, m = C.part === 'snow' ? 10 : 5; k < m; k++) {
        drift.push({ x: R.range(0, n), sp: R.range(2.2, 4.2), ph: R.range(0, 40), c: R.int(1, 3) });
      }
      const inp = makeSqInput(topY, sitX, 8, n - 8);
      let lastX = sitX, lastY = topY(sitX);

      return (t) => {
        d.set(bg);
        const st = inp.update(t, lastX, lastY);
        const s = at(t), toward = Math.sign(tcx - sitX) || 1, bx = buryX(s.c);

        // Earth mounds where nuts were buried (crisper & slightly taller!)
        if (!wall) {
          for (let c = s.c - 2; c <= s.c; c++) {
            if (c === s.c && !(s.k === 'dig' && s.u > 0.55 || ['back', 'up', 'branch2'].includes(s.k))) continue;
            const mx = buryX(c);
            K.ell(g, mx, gy + 3, 3.6, 2.0, (x, y, nx, ny) => (ny < -0.25 ? C.ground[3] : ny < 0.3 ? C.ground[2] : C.ground[0]));
          }
        }

        let x = sitX, y = topY(sitX), o = { lx: 0, k: 'sit' }, face = faceIn ? toward : -toward, rotk = 0;
        const run = Math.floor(t * 8) & 1;

        if (st.override) {
          x = st.override.x; y = st.override.y; face = st.override.face;
          o = Object.assign({ lx: 0 }, st.override);
        } else if (wall) {
          const destX = cl(sitX - side * 14, 10, n - 10);
          if (s.k === 'sit') {
            o.k = 'sit'; o.chew = (s.v % 2.6 < 1.8) && (Math.floor(t * 6) & 1);
            o.flick = Math.sin(s.v * 2.1) > 0.82 ? 1 : 0; o.blink = (s.v % 3.3) < 0.15;
          } else if (s.k === 'branch' || s.k === 'branch2') {
            const u = s.k === 'branch' ? s.u : 1 - s.u;
            x = sitX + (destX - sitX) * u; y = topY(Math.round(x));
            o = { k: 'run', frame: run, carry: s.k === 'branch' }; face = (destX > sitX ? 1 : -1) * (s.k === 'branch' ? 1 : -1);
          } else {
            x = destX; y = topY(destX); o = { k: 'dig', frame: Math.floor(t * 7) & 1, carry: s.u < 0.4 }; face = destX > sitX ? 1 : -1;
          }
        } else if (s.k === 'sit') {
          o.k = 'sit'; o.chew = (s.v % 2.6 < 1.8) && (Math.floor(t * 6) & 1);
          o.flick = Math.sin(s.v * 2.1) > 0.85 ? 1 : 0; o.blink = (s.v % 3.3) < 0.15;
          if (s.v < 0.5 && s.c > 0) o.chew = false;
        } else if (s.k === 'branch' || s.k === 'branch2') {
          const u = s.k === 'branch' ? s.u : 1 - s.u; x = sitX + (tcx - sitX) * u; y = topY(Math.round(x));
          o = { k: 'run', frame: run, carry: s.k === 'branch' }; face = s.k === 'branch' ? toward : -toward;
        } else if (s.k === 'down' || s.k === 'up') {
          const u = s.k === 'down' ? s.u : 1 - s.u; x = tcx; y = by0 + (gy + 1 - by0) * u;
          o = { k: 'run', frame: run, carry: s.k === 'down', climb: true }; rotk = s.k === 'down' ? 1 : -1; face = 1;
        } else if (s.k === 'out' || s.k === 'back') {
          const u = s.k === 'out' ? s.u : 1 - s.u; x = tcx + (bx - 3 * Math.sign(bx - tcx) - tcx) * u; y = gy + 2;
          o = { k: 'run', frame: run, carry: s.k === 'out' }; face = Math.sign(bx - tcx) * (s.k === 'out' ? 1 : -1);
        } else {
          x = bx - 3 * Math.sign(bx - tcx); y = gy + 2;
          o = { k: 'dig', frame: Math.floor(t * 7) & 1, carry: s.u < 0.35 }; face = Math.sign(bx - tcx);
        }

        if (st.al >= 0 && o.k === 'sit') { o.alert = true; o.chew = false; o.flick = Math.floor(st.al * 6) & 1; }
        else if (st.al >= 0) o.frame = 1;

        lastX = x; lastY = y;
        // Tossed nut sitting/arcing on the perch
        if (st.tossed && st.tossed.state !== 'munch') sqD.drawNut(g, Math.round(st.tossed.x) - 1, Math.round(st.tossed.y) - 3, nutK);

        o.lx = (sunX > x ? 1 : -1) * (face < 0 ? -1 : 1) * 0.6;
        sqD.pose(o, t);
        const flip = face < 0;
        if (rotk) {
          rot(rotk > 0);
          const x0 = Math.round(x - (rotk > 0 ? 8 : 21)), y0 = Math.round(y - 14);
          paste(g, S, x0, y0, false, C.ink);
        } else {
          paste(g, S, Math.round(x) - 15, Math.round(y) - 27, flip, C.ink);
        }

        // Indignant chatter mark when tapped directly
        if (st.al >= 0 && st.al < 1.2 && !rotk) {
          const cx = Math.round(x + face * 8), cy = Math.round(y - 23);
          rect(g, cx, cy, 1, 3, C.sun[1]); put(g, cx, cy + 4, C.sun[1]);
        }

        // Golden Acorn subtle glint sparkle!
        if (nutK === 'Golden Acorn' && o.k === 'sit' && (Math.floor(t * 4) % 3 === 0)) {
          put(g, Math.round(x + face * 9), Math.round(y - 16), hx('#fffbe0'));
        }

        // Earth flying up during dig
        if (o.k === 'dig' && s.u < 0.8 && !st.override) {
          for (let k = 0; k < 3; k++) {
            const ph = fr(t * 2.2 + k / 3), dx = -face * (2 + ph * 6), dy = -Math.sin(ph * Math.PI) * 5;
            rect(g, Math.round(x - face * 4 + dx), Math.round(y - 1 + dy), 2, 1, C.ground[3]);
          }
        }

        // Drifting seasonal leaves / blossoms / snowflakes / dawn motes
        for (const f of drift) {
          const fy = ((t * f.sp + f.ph) % (n + 6)) - 3;
          const fx = ((f.x + Math.sin(t * 1.1 + f.ph) * 3.5 + fy * 0.14) % n + n) % n;
          if (C.part === 'snow') {
            rect(g, Math.round(fx), Math.round(fy), 2, 2, hx('#eef4ff'));
          } else if (C.part === 'petal') {
            put(g, Math.round(fx), Math.round(fy), NC[3]); put(g, Math.round(fx) + 1, Math.round(fy), NC[2]);
          } else if (C.part === 'mote') {
            if (Math.sin(t * 2.5 + f.ph) > 0) put(g, Math.round(fx), Math.round(fy), C.sun[1]);
          } else {
            const c = NC[f.c];
            K.blit(g, LEAVES[Math.floor(t * 3 + f.ph) & 1 ? 0 : 3], fx, fy, { a: c, b: mix(c, C.ink, 0.35) }, !!(Math.floor(t * 2 + f.ph) & 1));
          }
        }

        // Interactive burst leaves/petals/crumbs from taps & canopy drag
        for (const b of st.burst) {
          const age = t - b.t0; if (age < 0 || age > b.life) continue;
          const px = Math.round(b.x + b.vx * age), py = Math.round(b.y + b.vy * age + 18 * age * age);
          put(g, px, py, C.part === 'snow' ? hx('#eef4ff') : NC[1 + b.c]);
        }

        // Extra diversity: Canopy / Bough detail
        if (canK === 'Pinecones') {
          for (let k = 0; k < 2; k++) {
            const px = cl(Math.round(side < 0 ? 11 + k * 9 : n - 12 - k * 9), 4, n - 5);
            const py = 5 + k * 2, sw = Math.sin(t * 2 + k) > 0.6 ? 1 : 0;
            put(g, px, py - 1, B[1]); put(g, px + sw, py, hx('#6e3c22')); put(g, px + sw, py + 1, hx('#985a34')); put(g, px + sw + 1, py + 1, hx('#522a16'));
          }
        } else if (canK === 'Mossy Bough') {
          for (let q = -4; q <= 4; q += 2) {
            const mx = cl(Math.round(sitX - side * 8 + q), 2, n - 3), my = topY(mx);
            put(g, mx, my, hx('#3a7e40')); put(g, mx + 1, my, hx('#5ca652'));
          }
        } else if (canK === 'Red Berries') {
          for (let k = 0; k < 3; k++) {
            const rx = cl(Math.round((side < 0 ? 7 : n - 13) + k * 3), 3, n - 4), ry = 4 + (k & 1) * 2;
            put(g, rx, ry, hx('#d82a34')); put(g, rx + 1, ry, hx('#ff7a70')); put(g, rx, ry - 1, hx('#2e6c38'));
          }
        } else if (canK === 'Woodpecker Hole') {
          const hx0 = cl(Math.round(tcx), 4, n - 5), hy0 = cl(by0 + 6, 10, gy - 5);
          rect(g, hx0 - 1, hy0 - 1, 3, 3, C.ink);
          put(g, hx0 - 1, hy0 - 2, B[3]); put(g, hx0 + 1, hy0 - 2, B[3]);
          put(g, hx0, hy0, hx('#2a1816'));
        }

        // Extra diversity: Woodland Floor accent
        {
          const fxBase = side < 0 ? n - 11 : 5, fyBase = Math.min(n - 2, gy + 3);
          if (flrK === 'Fern Fronds') {
            for (let k = 0; k < 3; k++) {
              const fx0 = cl(fxBase + k * 3, 2, n - 3);
              put(g, fx0, fyBase, hx('#285e36')); put(g, fx0, fyBase - 1, hx('#428a4c')); put(g, fx0 + 1, fyBase - 2, hx('#68b462'));
            }
          } else if (flrK === 'Toadstools') {
            for (let k = 0; k < 2; k++) {
              const mx = cl(fxBase + k * 5, 3, n - 4), my = fyBase - (k & 1);
              put(g, mx, my, hx('#f0e6d2')); put(g, mx - 1, my - 1, hx('#d8322c')); put(g, mx, my - 1, hx('#fff4e8')); put(g, mx + 1, my - 1, hx('#d8322c'));
            }
          } else if (flrK === 'Wildflowers') {
            for (let k = 0; k < 4; k++) {
              const wx = cl(fxBase + k * 2, 2, n - 3);
              put(g, wx, fyBase, hx('#36703c')); put(g, wx, fyBase - 1, k & 1 ? hx('#ffd848') : hx('#f498c0'));
            }
          } else if (flrK === 'Mossy Log') {
            rect(g, cl(fxBase, 2, n - 9), fyBase - 1, 7, 2, B[1]);
            rect(g, cl(fxBase + 1, 2, n - 8), fyBase - 2, 4, 1, hx('#4e964c'));
          }
        }

        // Rare Find (Standard prints only): Tier 1 Amber Pinecone / Tier 2 Blue Jay
        if (rf.tier === 1) {
          // Glowing honey-amber resin-glazed Pinecone hanging from a top twig with sunlit sparkles!
          const px0 = cl(Math.round(side < 0 ? n - 9 : 8), 5, n - 6), py0 = 8;
          const sw = Math.round(Math.sin(t * 2.0) * 0.8);
          for (let q = 0; q < 4; q++) put(g, px0 + Math.round(sw * (q / 4)), py0 - 5 + q, B[1]);
          const ax = px0 + sw;
          put(g, ax, py0 - 1, hx('#8a4210'));
          put(g, ax - 1, py0, hx('#d88018')); put(g, ax, py0, hx('#ffd64a')); put(g, ax + 1, py0, hx('#b86014'));
          put(g, ax - 1, py0 + 1, hx('#f2a824')); put(g, ax, py0 + 1, hx('#fff29a')); put(g, ax + 1, py0 + 1, hx('#d88018'));
          put(g, ax, py0 + 2, hx('#b86014'));
          if (Math.sin(t * 4.2) > 0.25) { put(g, ax - 2, py0, hx('#fff8cc')); put(g, ax + 2, py0 + 1, hx('#ffe268')); }
        } else if (rf.tier === 2) {
          // Crisp cobalt-and-white crested Blue Jay perched on the far side / bobbing its tail!
          const jx = cl(Math.round(side < 0 ? n - 7 : 6), 5, n - 6);
          const jy = cl(topY(jx) - 2, 8, gy - 6);
          const jdir = side < 0 ? -1 : 1;
          const bob = Math.sin(t * 3.4) > 0.6 ? -1 : 0;
          const bl1 = hx('#1a4a96'), bl2 = hx('#367ee0'), bl3 = hx('#7cc0ff'), wh = hx('#f4f6fc');
          // Tail feathers
          put(g, jx - jdir * 3, jy + 1, bl1); put(g, jx - jdir * 2, jy + 1, bl2); put(g, jx - jdir * 2, jy, bl3);
          // Body & white breast
          put(g, jx - jdir, jy, bl2); put(g, jx, jy, bl3); put(g, jx + jdir, jy, wh); put(g, jx, jy + 1, wh);
          // Crested head, black collar, eye & beak
          put(g, jx + jdir, jy - 1 + bob, bl2); put(g, jx, jy - 2 + bob, bl3); put(g, jx + jdir, jy - 2 + bob, bl1);
          put(g, jx + jdir * 2, jy - 1 + bob, C.ink); // beak/eye
          put(g, jx + jdir * 3, jy - 1 + bob, hx('#363844'));
          put(g, jx, jy + 2, C.ink); // feet
        }
      };
    },
  });
})();

// Daily issue: from collections-replacements/lab/public/js/p100-fairground.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Fairground: the small, close-up joys of a travelling fair after the sun goes down, as chunky pixel art
// (Daily issue lab). A carousel turning, candy floss spun at a stall, ducks bobbing round a hook-a-duck ring. Each
// scene is lit by its own warm bulbs against a violet dusk, and every bulb lays its light on what is near it.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Fun of the Fair' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, rect, line } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const pal = s => s.trim().split(/\s+/).map(hx);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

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
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  // Light adds: brighten a colour by a share of the light's colour
  const addL = (c, l, a) => X.rgb(
    Math.min(255, (c & 255) + (l & 255) * a),
    Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * a),
    Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * a)
  );
  function stencil(r, steps = 3) {
    const o = [];
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) {
      const v = 1 - Math.hypot(x, y) / r;
      if (v > 0) o.push(x, y, Math.ceil(v * steps) / steps);
    }
    return o;
  }
  function glowAt(g, st, x, y, col, a) {
    const { n, d } = g; x = Math.round(x); y = Math.round(y);
    for (let k = 0; k < st.length; k += 3) {
      const xx = x + st[k], yy = y + st[k + 1];
      if (xx < 0 || yy < 0 || xx >= n || yy >= n) continue;
      const i = yy * n + xx; d[i] = addL(d[i], col, st[k + 2] * a);
    }
  }
  const set = (g, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < g.n && y < g.n) g.d[y * g.n + x] = c; };
  const spark = (g, x, y, c0, c1) => {
    set(g, x, y, c0); set(g, x - 1, y, c1); set(g, x + 1, y, c1); set(g, x, y - 1, c1); set(g, x, y + 1, c1);
  };
  function tintBox(L, x0, y0, w, h, col, amt) {
    const { n, d } = L;
    const xa = Math.max(0, x0), xb = Math.min(n - 1, x0 + w), ya = Math.max(0, y0), yb = Math.min(n - 1, y0 + h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * n + x; if (d[i]) d[i] = mix(d[i], col, amt);
    }
  }
  function disc(g, cx, cy, r, col) {
    const { n, d } = g, r2 = r * r;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(n - 1, Math.ceil(cy + r)); y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++)
        if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r2) d[y * n + x] = col;
  }

  // Fairground bulb, 2 x 2
  const BULB = pal('#3a1c18 #6a3a22 #e0902e #ffc860 #fff4d2');
  function bulb(g, x, y, on, B = BULB) {
    if (on) { set(g, x, y, B[4]); set(g, x + 1, y, B[3]); set(g, x, y + 1, B[3]); set(g, x + 1, y + 1, B[2]); }
    else { set(g, x, y, B[1]); set(g, x + 1, y, B[1]); set(g, x, y + 1, B[0]); set(g, x + 1, y + 1, B[0]); }
  }
  const SKINS = [pal('#4a2418 #8a4e36 #b8785a #d89a76'), pal('#3a1c12 #6a3a24 #94603e #b47e58'), pal('#4e2a20 #96604a #c48a6a #e2ac88')];
  const HAIRS = [pal('#1e1210 #3a2418'), pal('#2a160e #5a3018'), pal('#3a2410 #7a5426'), pal('#140e12 #2a2026')];
  const SKIES = {
    Dusk: { sky: pal('#140f34 #1e1442 #2c1a50 #45225a #66305e #8c4262'), amb: hx('#100c22') },
    Sunset: { sky: pal('#1a1a46 #2a2254 #4a2a5a #7a3a56 #b25a50 #e08a56'), amb: hx('#140e22') },
    Twilight: { sky: pal('#0c1430 #12203e #1a2e4e #26405c #36566a #4a6c74'), amb: hx('#0a0e1e') },
    Night: { sky: pal('#070a1c #0a0e24 #0e122c #121834 #171e3c #1c2444'), amb: hx('#080a16') },
    Snow: { sky: pal('#0d1634 #162448 #22355c #354c74 #4d678c #6d85a6'), amb: hx('#0b1024') },
  };
  // Distant fairground Ferris wheel silhouette stamped into open skies
  function drawFerris(B, cx, cy, r, sil, lit) {
    for (let a = 0; a < 24; a++) {
      const th = a * TAU / 24, x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r;
      set(B, x, y, a % 3 === 0 ? lit : sil);
    }
    for (let k = 0; k < 6; k++) {
      const th = k * TAU / 6;
      line(B, cx, cy, Math.round(cx + Math.cos(th) * r), Math.round(cy + Math.sin(th) * r), sil);
    }
    line(B, cx, cy, cx - 3, cy + r + 3, sil); line(B, cx, cy, cx + 3, cy + r + 3, sil);
  }
  function drawBunting(B, x0, x1, y0, sag, cA, cB, cord) {
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / Math.max(1, x1 - x0);
      const y = Math.round(y0 + sag * Math.sin(Math.PI * u));
      set(B, x, y, cord);
      const p = (x - x0) % 5;
      if (p >= 1 && p <= 3) {
        const fc = (Math.floor((x - x0) / 5) & 1) ? cB : cA;
        set(B, x, y + 1, fc);
        if (p === 2) set(B, x, y + 2, fc);
      }
    }
  }
  function drawMoon(B, mx, my, r, crescent, col, bgCol) {
    disc(B, mx, my, r, col);
    if (crescent) disc(B, mx + r * 0.55, my - r * 0.25, r * 0.9, bgCol);
  }

  // ------------------------------------------------------------------ Carousel
  // Light: the carousel's own bulbs, warm gold, strung round the canopy's edge and lit inside it; the horses' cream
  // tops and the brass poles take that light; a violet dusk sky behind the canopy and a cool dark ground.
  const CANOPY = {
    Red: [pal('#3a0e1c #6e1a2a #a82a34 #d8483e #f27a5c'), pal('#3e2c34 #806660 #c4aa8c #ead6b0 #fff0d4')],
    Blue: [pal('#0e1238 #1a2a66 #2a4898 #4a6cc0 #7a9ce0'), pal('#4a3416 #8a6228 #c89a3a #ecc460 #fff0a8')],
    Green: [pal('#0a2018 #14402c #1e6440 #348a56 #5eb276'), pal('#3e2c34 #806660 #c4aa8c #ead6b0 #fff0d4')],
    Pink: [pal('#3a1030 #6e2050 #a83878 #d85c9a #f490ba'), pal('#3e2c34 #806660 #c4aa8c #ead6b0 #fff0d4')],
    Gold: [pal('#3e200c #7e4a18 #bc822a #ebb64c #ffe69c'), pal('#2c1c36 #583862 #8c5c88 #c696b4 #f2d4e2')],
  };
  const GOLD = pal('#3a200c #7a4c18 #b88028 #e8b448 #ffe49a');
  const DRUM = pal('#160a16 #24101e #3a1826 #562430 #74343a');
  const MIRROR = pal('#2a2040 #4a3c62 #7a6a8a #b0a0b0');
  const PLANK = pal('#1a0e16 #36201e #583422 #82502e #a8703e');
  const HORSE = {
    Cream: pal('#3a2a3e #7a6472 #c2ac9e #ead8c0 #fff2dc'),
    Grey: pal('#2a2a3e #5e6074 #9a9cac #c8cad2 #eceef0'),
    Gold: pal('#3e2414 #84582e #c4914e #e8bc78 #fde2aa'),
    Bay: pal('#2a1410 #5a2e1e #8a4a2c #b06a40 #d49464'),
  };
  const SADDLE = [pal('#4a0e1c #a02434 #e04a4a'), pal('#0e2a3e #1e5a7a #3a8ab0'), pal('#1e1a4a #3a347e #6458b4'), pal('#0e3a2a #1e6a4a #3a9a6a')];
  const SHIRT = pal('#0e3a3c #1a6a64 #2ea08c #5ad0b0');
  const INKH = hx('#1e0c1a');

  const HORSE_S = K.spr([
    '...l..............',
    '..llmm............',
    '.lllbm............',
    'llebbmm...........',
    'lbbbbbmm..........',
    'nb..bbbmm.gSSSg...',
    '.....bbbbgSSSSgb.t',
    '.....lbbbbbbbbbbbtt',
    '.....bbbbbbbbbbbbbt',
    '......sbbbbbbbbbs.t',
    '......ss....ss.ss.t',
    '.....s.s....s...s..',
    '....s..s...s.....s.',
    '....h..h...h.....h.',
  ]);
  const SWAN_S = K.spr([
    '..gg..............',
    '.llll.............',
    'kelbl.............',
    'k.lbl.............',
    '...bl.............',
    '...bb....lll......',
    '...bb..lllbll.....',
    '...bbblbllbbbl....',
    '...bbbblSbbbbl....',
    '....bbgSSSbbbl....',
    '....sbbggbbbb.....',
    '.....sbbbbbbbs....',
    '......sssssss.....',
  ]);
  const KID_C = [
    K.spr(['..HHH...a', '.HHHHH..a', '.HfffH.a.', '.fefef.a.', '.fffff.a.', '..fff..a.', '...s...a.', '.TTTTTTa.', 'aTTTTTT..', 'a.tTTt...', '..LLL....', '..LL.....', '..kk.....']),
    K.spr(['..HHH.a..', '.HHHHHa..', '.HfffHa..', '.fefef.a.', '.fffff.a.', '..fff..a.', '...s...a.', '.TTTTTTa.', 'aTTTTTT..', 'a.tTTt...', '..LLL....', '..LL.....', '..kk.....']),
  ];
  const GHOST_KID = [
    K.spr(['..HHH...a', '.HHHHH..a', '.HeeeH.a.', '.HeeeH.a.', '..HHH..a.', '.TTTTTTa.', 'aTTTTTT..', 'a.tTTt...', '..ttt....', '..t.t....']),
    K.spr(['..HHH.a..', '.HHHHHa..', '.HeeeHa..', '.HeeeH.a.', '..HHH..a.', '.TTTTTTa.', 'aTTTTTT..', 'a.tTTt...', '..ttt....', '..t.t....']),
  ];

  // Photon Steeds (Tron-like) legendary palettes
  const PHOTON_PALS = {
    'Orange & Cyan': [pal('#3a1004 #8e2808 #e85a10 #ff9a2e #fff0a8'), pal('#062438 #0c5678 #16a8d8 #5ce6ff #e4fdff')],
    'Cyan & Magenta': [pal('#062438 #0c5678 #16a8d8 #5ce6ff #e4fdff'), pal('#3a0828 #82145a #df2898 #ff74cc #ffe0f4')],
    'Amber & Violet': [pal('#3c1c04 #8c4408 #e68c14 #ffca3e #fff4b6'), pal('#1c0c40 #421c8e #7e44e8 #b88cff #ede2ff')],
  };
  // Moonlit Ghost legendary palettes (safe seafoam, zero #1afe49)
  const GH_SPEC = {
    'Ice Wisp': pal('#16243e #2c4a72 #5284b4 #8ec4ec #dcf4ff'),
    'Moon Lavender': pal('#20183c #423270 #745ca8 #ae96de #e8dcff'),
    'Seafoam Phantom': pal('#102830 #1e545c #388a8c #6ec2bc #c6f0ea'),
  };
  // Quicksilver Mirage (Metal) legendary palettes (rich dark steel -> mid chrome -> silver; SPEC white reserved for razor glints)
  const QS_PALS = {
    'Electric Cyan': [pal('#080c18 #182238 #3b4b6a #7a90b4 #c8dcf2'), pal('#082a46 #1266a0 #20beff #7eeaff #e0ffff'), pal('#18164c #363490 #646cff #a4aeff #e4eaff')],
    'Solar Gold': [pal('#0e0a14 #221b2c #4a4054 #8e8294 #d8d0dc'), pal('#421a06 #923e0c #e88218 #ffc448 #fff2bc'), pal('#420c1c #8e1c34 #e24652 #ff9086 #ffe0da')],
    'Prism Rose': [pal('#0a0818 #1c1836 #443e66 #8680a8 #d4d2ec'), pal('#42082a #90165a #e8389a #ff84c8 #ffe0f2'), pal('#082a40 #146690 #26c0ea #84ecff #e2ffff')],
  };

  function makeCarouselLeg(leg, g) {
    const { n, d } = g, R = leg.R;
    const cx = 24.5 + R.range(-2, 2);
    const dir = R() < 0.5 ? 1 : -1;
    const NH = R.pick([7, 8]);
    const seed = R.int(1, 9999);
    let riderI = 0;
    for (let i = 1; i < NH; i++) if (Math.cos(i * TAU / NH + 0.28 * 3.2 * dir) > Math.cos(riderI * TAU / NH + 0.28 * 3.2 * dir)) riderI = i;
    const VT = 9, APEX = 3, RV = 26, RD = 15, RH = 24, RP = 27, FLOOR = 39, SKIRT = 41, GROUND = 46;
    const NS = 16, NB = 32;
    const arc = x => Math.round(3 * Math.max(0, 1 - ((x + 0.5 - cx) / 26) ** 2));
    const asn = (x, r) => Math.asin(clamp((x + 0.5 - cx) / r, -1, 1));
    const aV = new Float32Array(n), aD = new Float32Array(n), aP = new Float32Array(n);
    for (let x = 0; x < n; x++) { aV[x] = asn(x, RV); aD[x] = asn(x, RD); aP[x] = asn(x, RP); }
    const STAR = stencil(4, 3), POOL = stencil(7, 3);
    const L = K.layer(n);

    // Interactive state (zero R draws)
    const taps = [], leaps = new Float32Array(NH), notes = [];
    let lastT = -1, dragOff = 0, dragVel = 0, lastPx = -1, wasDown = false, waveT = -9, tapSeq = 0;
    const rotAt = t => {
      let r = 0.28 * t + dragOff;
      for (const tp of taps) { const s = t - tp; if (s > 0) r += 1.0 * 2.4 * (1 - Math.exp(-s / 2.4)); }
      return r;
    };

    // ---- Legendary 0: Photon Steeds (Tron-like · Photon Rail Vector)
    if (leg.id === 0) {
      const vecK = T(g, 'Vector', R.pick(['Orange & Cyan', 'Cyan & Magenta', 'Amber & Violet']));
      const gridK = T(g, 'Grid', R.pick(['Perspective Grid', 'Data Towers', 'Laser Horizon']));
      const coreK = T(g, 'Core', R.pick(['Pulse Helix', 'Circuit Bus', 'Reactor Rings']));
      const [PA, PB] = PHOTON_PALS[vecK];
      const VOID = pal('#040614 #070b22 #0c1234 #141e4c #1e2c68');
      const INK = hx('#030510'), HOT = hx('#ffffff');
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, GROUND, [VOID[0], VOID[0], VOID[1], VOID[1], VOID[2]]);
      // Crisp high-void digital stars/nodes
      for (let k = 0; k < 20; k++) {
        const sx = (K.hash(k, 1, seed) * n) | 0, sy = (K.hash(k, 2, seed) * 14) | 0;
        bg[sy * n + sx] = K.hash(k, 3, seed) > 0.65 ? PB[3] : VOID[4];
      }
      if (gridK === 'Perspective Grid') {
        // Receding neon skyline blocks + glowing horizon line
        for (let x = 0; x < n; x++) set(B, x, 14, PB[1]);
        for (const [bx, bw, bh] of [[1, 5, 7], [7, 4, 4], [39, 4, 5], [44, 5, 8]]) {
          rect(B, bx, 14 - bh, bw, bh, VOID[0]);
          line(B, bx, 14 - bh, bx + bw - 1, 14 - bh, PB[2]);
          line(B, bx, 14 - bh, bx, 14, PB[1]); line(B, bx + bw - 1, 14 - bh, bx + bw - 1, 14, PB[1]);
        }
      } else if (gridK === 'Data Towers') {
        // Tall monolithic circuit spires flanking the arena
        for (const [tx, tw] of [[1, 5], [44, 5]]) {
          rect(B, tx, 0, tw, GROUND, VOID[0]);
          line(B, tx, 0, tx, GROUND - 1, PB[2]); line(B, tx + tw - 1, 0, tx + tw - 1, GROUND - 1, PA[2]);
          for (let y = 3; y < 16; y += 3) line(B, tx + 1, y, tx + tw - 2, y, (y & 1) ? PA[3] : PB[3]);
        }
      } else {
        // Laser Horizon: wireframe mountain peaks + diagonal searchlight laser vectors
        for (let x = 0; x < n; x++) {
          const pk = Math.round(13 - Math.abs(((x + 4) % 14) - 7) * 1.15);
          for (let y = pk; y <= 14; y++) bg[y * n + x] = y === pk ? PB[3] : VOID[0];
        }
        line(B, 2, 14, 15, 0, PA[2]); line(B, 47, 14, 34, 0, PB[2]);
      }
      // Pitch-dark perspective Tron floor grid below GROUND (dark ambient rest area so steeds pop)
      for (let y = GROUND; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const persp = ((x - cx) * 0.55) / Math.max(1, (y - GROUND + 2.2));
          const vLine = Math.abs(((persp * 2.2) % 1 + 1) % 1 - 0.5) < 0.08;
          bg[y * n + x] = y === GROUND ? PB[2] : (y === GROUND + 2 || vLine) ? PB[1] : VOID[0];
        }
      }
      const horses = Array.from({ length: NH }, (_, i) => ({
        P: (i & 1) ? PB : PA, S: (i & 1) ? PA : PB, ph: R.range(0, TAU),
      }));

      return (t, dt) => {
        if (t < lastT) { taps.length = 0; notes.length = 0; dragOff = 0; dragVel = 0; wasDown = false; waveT = -9; leaps.fill(0); }
        lastT = t;
        for (const tp of g.input.taps()) {
          tapSeq++; taps.push(t); if (taps.length > 6) taps.shift(); waveT = t;
          const tx = tp.x * n, ty = tp.y * n;
          for (let q = 0; q < 9; q++) {
            const ang = q * TAU / 9 + K.hash(tapSeq, q, 11) * 0.4;
            const spd = 12 + K.hash(tapSeq, q, 22) * 16;
            notes.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, t0: t, c: (q & 1) ? PA[4] : PB[4], c2: (q & 1) ? PA[3] : PB[3] });
          }
          const rNow = rotAt(t) * dir;
          let best = -1, bd = 99;
          for (let i = 0; i < NH; i++) {
            const a = i * TAU / NH + rNow; if (Math.cos(a) < 0.1) continue;
            const d0 = Math.abs(cx + RH * Math.sin(a) - tx); if (d0 < bd) { bd = d0; best = i; }
          }
          if (best >= 0) leaps[best] = t;
        }
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n;
          if (wasDown) { const dx = px - lastPx; dragOff += dx * 0.095 * dir; dragVel = dx * 0.095 * dir; }
          lastPx = px; wasDown = true;
          const alt = (Math.floor(t * 24) & 1) === 0;
          notes.push({ x: px, y: g.input.y * n, vx: (K.hash(Math.floor(t * 24), 3, 7) - 0.5) * 10, vy: -8, t0: t, c: alt ? PA[4] : PB[4], c2: alt ? PA[3] : PB[3] });
        } else {
          wasDown = false; dragOff += dragVel * (dt || 0.08) * 3; dragVel *= 0.88;
        }
        const rot = rotAt(t) * dir, chase = Math.floor(t * 8);
        d.set(bg);

        // Hard-light laser wireframe dome canopy
        for (let y = APEX; y < VT + 3; y++) {
          const half = (y - APEX) / 0.31 + 1.5;
          for (let x = 0; x < n; x++) {
            if (y >= VT + arc(x)) continue;
            const u = (x + 0.5 - cx) / half; if (u < -1 || u > 1) continue;
            const a = Math.asin(u) - rot;
            const q = ((a / (TAU / NS)) % 1 + 1) % 1, s = ((Math.floor(a / (TAU / NS)) % 2) + 2) % 2;
            const rib = q < 0.14 || q > 0.88;
            const rim = Math.abs(u) > 0.88;
            const lat = y === APEX + 3;
            const C = s ? PB : PA;
            if (rim) d[y * n + x] = PB[4];
            else if (rib) d[y * n + x] = y < APEX + 3 ? C[4] : C[3];
            else if (lat) d[y * n + x] = PA[2];
            else d[y * n + x] = (y & 1) ? VOID[1] : VOID[0];
          }
        }
        // Pulsing photon apex spire
        set(g, cx, APEX - 1, PA[3]); set(g, cx, APEX - 2, PB[4]); set(g, cx, APEX - 3, HOT);
        set(g, cx - 1, APEX - 1, (chase & 1) ? PB[3] : VOID[2]); set(g, cx + 1, APEX - 1, (chase & 1) ? VOID[2] : PA[3]);
        glowAt(g, STAR, cx, APEX - 2, PB[3], 0.28);

        // Central photon reactor core
        for (let x = 0; x < n; x++) {
          const vb = VT + arc(x) + 6;
          for (let y = vb; y < FLOOR; y++) d[y * n + x] = VOID[0];
          if (Math.abs(x + 0.5 - cx) < RD) {
            const side = Math.abs(x + 0.5 - cx) > RD - 1.6;
            const a = aD[x] - rot;
            for (let y = 17; y < FLOOR; y++) {
              if (side) { d[y * n + x] = PB[3]; continue; }
              let col = (y & 1) ? VOID[0] : VOID[1];
              if (coreK === 'Pulse Helix') {
                const h1 = Math.sin(a * 2 + y * 0.32 - t * 4), h2 = Math.sin(a * 2 - y * 0.32 + t * 4);
                if (h1 > 0.82) col = PA[4]; else if (h1 > 0.55) col = PA[2];
                else if (h2 > 0.82) col = PB[4]; else if (h2 > 0.55) col = PB[2];
              } else if (coreK === 'Circuit Bus') {
                const colBus = ((Math.floor((x - cx + 20) / 3)) & 1) === 0;
                const pkt = ((y + Math.floor(t * 14) * (colBus ? 1 : -1) + x * 3) % 9 + 9) % 9;
                if (((x - Math.round(cx)) % 3) === 0) col = pkt === 0 ? HOT : pkt === 1 ? (colBus ? PA[4] : PB[4]) : (colBus ? PA[1] : PB[1]);
              } else {
                const wave = Math.sin(y * 0.55 - t * 6.5);
                if (wave > 0.85) col = PB[4]; else if (wave > 0.55) col = PA[3]; else if (Math.abs(a) < 0.14) col = PB[2];
              }
              d[y * n + x] = col;
            }
          }
        }
        glowAt(g, POOL, cx, 28, PA[2], 0.24);

        // Razor-thin photon rail valance & hard-light pulse nodes
        const lights = [];
        for (let x = 0; x < n; x++) {
          const y0 = VT + arc(x), a = aV[x] - rot;
          const w = TAU / NS, q = ((a / w) % 1 + 1) % 1, s = ((Math.floor(a / w) % 2) + 2) % 2;
          for (let y = y0; y < y0 + 6; y++) {
            const r = y - y0;
            d[y * n + x] = r === 0 ? PA[4] : r === 5 ? PB[4] : r === 1 ? PA[1] : r === 4 ? PB[1] : VOID[0];
          }
          // Crisp angular laser teeth beneath rail
          const tooth = q > 0.25 && q < 0.75 ? (q > 0.38 && q < 0.62 ? 2 : 1) : 0;
          for (let r = 0; r < tooth; r++) d[(y0 + 6 + r) * n + x] = r === tooth - 1 ? (s ? PB[3] : PA[3]) : VOID[1];
        }
        for (let j = 0; j < NB; j++) {
          const a = j * TAU / NB + rot, c = Math.cos(a); if (c < 0.12) continue;
          const x = cx + RV * Math.sin(a) - 1, y = VT + arc(Math.round(x + 1)) + 2;
          const wv = t - waveT < 1.1 && Math.abs(((j / NB) - ((t - waveT) * 1.1)) % 1) < 0.16;
          lights.push(x, y, wv || ((j + chase) % 3) === 0, c, j & 1);
        }

        // Photon-rail deck & sleek dark vector circuit skirt
        for (let x = 0; x < n; x++) {
          const a = aP[x] - rot, k = ((a / (TAU / 18)) % 1 + 1) % 1;
          d[FLOOR * n + x] = PB[3]; d[(FLOOR + 1) * n + x] = VOID[1];
          for (let y = SKIRT; y < GROUND; y++) {
            const r = y - SKIRT;
            d[y * n + x] = r === 0 ? PA[2] : r === 4 ? VOID[2] : k < 0.1 ? PB[1] : VOID[0];
            if (r === 2 && Math.abs(k - 0.5) < 0.16) d[y * n + x] = PA[3];
          }
        }

        // Hard-light vector steeds with laser poles & photon ribbon trails
        const order = [];
        for (let i = 0; i < NH; i++) { const a = i * TAU / NH + rot, c = Math.cos(a); if (c > 0.05) order.push([c, i, a]); }
        order.sort((p, q) => p[0] - q[0]);
        for (const [c, i, a] of order) {
          const h = horses[i], hx0 = cx + RH * Math.sin(a);
          const ls = t - leaps[i], leapY = ls > 0 && ls < 0.9 ? Math.round(Math.sin(ls / 0.9 * Math.PI) * 5) : 0;
          const bob = Math.round(2.4 * Math.sin(rotAt(t) * 5 + h.ph)) - leapY;
          const top = 23 + bob, flip = (dir > 0) === (Math.cos(a) > 0), px = Math.round(hx0), far = c < 0.45;
          const HP = h.P, SP = h.S;
          // Razor-thin vertical photon laser beam pole with travelling pulse pip
          const pulseY = VT + 8 + ((Math.floor(t * 16 + i * 5)) % 20);
          for (let y = VT + arc(px) + 6; y < FLOOR; y++) {
            set(g, px, y, Math.abs(y - pulseY) <= 1 ? HOT : SP[2]);
          }
          // Streaming hard-light ribbon trail behind moving steed (subtle so horse silhouette stays razor-crisp)
          const ox = px - (flip ? 8 : 10);
          if (!far) {
            const tailX = flip ? ox - 1 : ox + 19, step = flip ? -1 : 1;
            for (let tr = 0; tr < 6; tr++) {
              const tc = tr < 2 ? HP[3] : tr < 4 ? HP[2] : HP[1];
              set(g, tailX + step * tr, top + 6, tc);
              if (tr < 4) set(g, tailX + step * tr, top + 9, SP[1]);
            }
          }
          K.blit(L, HORSE_S, ox, top, (ch, q, r) => {
            switch (String.fromCharCode(ch)) {
              case 'l': return r < 3 ? HOT : HP[4];
              case 'b': return r === 7 ? HP[2] : (r < 6 ? VOID[2] : VOID[1]);
              case 's': return HP[2];
              case 'm': case 't': return HP[3];
              case 'S': return SP[r > 5 ? 3 : 4];
              case 'g': return HOT;
              case 'e': return HOT;
              case 'n': return HP[3];
              case 'h': return HP[4];
            }
            return 0;
          }, flip);
          if (far) tintBox(L, ox, top, 19, 15, VOID[0], 0.45);
          K.commit(g, L, far ? HP[1] : HP[3]);
          set(g, px, top + 5, HOT); set(g, px, top + 4, SP[4]);
          if (i === riderI) {
            // Tron cyber-rider with glowing visor & hard-light circuit trim
            const sp = KID_C[Math.floor(t * 3) & 1], kx = px - 4, ky = top - 7;
            K.blit(L, sp, kx, ky, (ch, q, r) => {
              switch (String.fromCharCode(ch)) {
                case 'H': return r === 0 ? PB[4] : VOID[2];
                case 'f': return VOID[1];
                case 'e': return HOT;
                case 's': return PA[3];
                case 'a': return PA[4];
                case 'T': return r === 7 ? PA[4] : VOID[2];
                case 't': return PB[3];
                case 'L': return VOID[1];
                case 'k': return PB[3];
              }
              return 0;
            }, false);
            if (far) tintBox(L, kx, ky, 10, 14, VOID[0], 0.4);
            K.commit(g, L, INK);
            spark(g, kx + 8, ky + 1, HOT, PA[4]);
          }
        }
        // Chasing photon rail nodes + additive neon bloom
        for (let k = 0; k < lights.length; k += 5) {
          const lx = lights[k], ly = lights[k + 1], on = lights[k + 2], cc = lights[k + 3], alt = lights[k + 4];
          const LC = alt ? PB : PA;
          if (on) {
            set(g, lx, ly, HOT); set(g, lx + 1, ly, LC[4]); set(g, lx, ly + 1, LC[3]); set(g, lx + 1, ly + 1, LC[2]);
            glowAt(g, STAR, lx + 1, ly + 1, LC[3], 0.2 * cc);
          } else {
            set(g, lx, ly, LC[1]); set(g, lx + 1, ly, LC[1]);
          }
        }
        // Digital spark bursts (crisp cross-sparks + vector trails)
        for (let i = notes.length - 1; i >= 0; i--) {
          const p = notes[i], age = t - p.t0;
          if (age > 0.9 || age < 0) { notes.splice(i, 1); continue; }
          const sx = p.x + p.vx * age, sy = p.y + p.vy * age + 5 * age * age;
          spark(g, sx, sy, HOT, p.c);
          set(g, sx - p.vx * 0.05, sy - p.vy * 0.05, p.c2);
        }
      };
    }

    // ---- Legendary 1: Moonlit Ghost
    if (leg.id === 1) {
      const spK = T(g, 'Spectre', R.pick(['Ice Wisp', 'Moon Lavender', 'Seafoam Phantom']));
      const moonK = T(g, 'Moon', R.pick(['Full Moon', 'Crescent', 'Blood Eclipse']));
      const hntK = T(g, 'Haunt', R.pick(['Willow Wisps', 'Drifting Fog', 'Falling Leaves']));
      const SP = GH_SPEC[spK];
      const INK = hx('#070b18'), SKY = pal('#050816 #080f24 #0d1834 #142244 #1b2d54');
      const TAT = pal('#101426 #1c243c #2e3856 #465274 #687698');
      const MOONC = moonK === 'Blood Eclipse' ? pal('#3a0c18 #7e1c2e #c83e46 #f48678 #ffd8c8') : pal('#526890 #8aa6cc #bed4ec #e2f0ff #ffffff');
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, 22, SKY);
      // Giant luminous moon in sky prominently framed beside canopy apex
      const mx = cx + (R() < 0.5 ? -13 : 13), my = 6;
      K.glow(B, mx, my, 15, MOONC[2], 4, 0.28);
      if (moonK === 'Blood Eclipse') {
        disc(B, mx, my, 6.2, MOONC[3]); disc(B, mx, my, 5.0, hx('#160810'));
      } else {
        drawMoon(B, mx, my, 5.8, moonK === 'Crescent', MOONC[4], SKY[0]);
      }
      for (let k = 0; k < 18; k++) {
        const sx = K.hash(k, 1, seed) * n | 0, sy = K.hash(k, 2, seed) * 16 | 0;
        if (Math.hypot(sx - mx, sy - my) > 9) bg[sy * n + sx] = mix(bg[sy * n + sx], SP[4], 0.45);
      }
      for (let y = GROUND; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = mix(SKY[0], SP[1], y === GROUND ? 0.35 : 0.12);
      const horses = Array.from({ length: NH }, (_, i) => ({ ph: R.range(0, TAU), alt: (i & 1) === 1 }));

      return (t, dt) => {
        if (t < lastT) { taps.length = 0; notes.length = 0; dragOff = 0; dragVel = 0; wasDown = false; waveT = -9; leaps.fill(0); }
        lastT = t;
        for (const tp of g.input.taps()) {
          tapSeq++; taps.push(t); if (taps.length > 6) taps.shift(); waveT = t;
          const tx = tp.x * n, ty = tp.y * n;
          for (let q = 0; q < 7; q++) notes.push({ x: tx, y: ty, vx: (K.hash(tapSeq, q, 31) - 0.5) * 16, vy: -10 - K.hash(tapSeq, q, 41) * 12, t0: t });
          const rNow = rotAt(t) * dir;
          let best = -1, bd = 99;
          for (let i = 0; i < NH; i++) {
            const a = i * TAU / NH + rNow; if (Math.cos(a) < 0.1) continue;
            const d0 = Math.abs(cx + RH * Math.sin(a) - tx); if (d0 < bd) { bd = d0; best = i; }
          }
          if (best >= 0) leaps[best] = t;
        }
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n;
          if (wasDown) { const dx = px - lastPx; dragOff += dx * 0.09 * dir; dragVel = dx * 0.09 * dir; }
          lastPx = px; wasDown = true;
          notes.push({ x: px, y: g.input.y * n, vx: (K.hash(Math.floor(t * 24), 5, 9) - 0.5) * 5, vy: -8, t0: t });
        } else {
          wasDown = false; dragOff += dragVel * (dt || 0.08) * 3; dragVel *= 0.88;
        }
        const rot = rotAt(t) * dir;
        d.set(bg);

        // Tattered spectral canopy
        for (let y = APEX; y < VT + 3; y++) {
          const half = (y - APEX) / 0.31 + 1;
          for (let x = 0; x < n; x++) {
            if (y >= VT + arc(x)) continue;
            const u = (x + 0.5 - cx) / half; if (u < -1 || u > 1) continue;
            const a = Math.asin(u) - rot;
            const s = ((Math.floor(a / (TAU / NS)) % 2) + 2) % 2;
            const hole = K.hash(Math.floor(a * 6), y >> 1, seed) > 0.91 && y > APEX + 3;
            if (hole) continue;
            const rim = Math.abs(u) > 0.84;
            d[y * n + x] = rim ? SP[2] : (s ? TAT[2] : TAT[1]);
          }
        }
        set(g, cx, APEX - 1, SP[3]); set(g, cx, APEX - 2, SP[4]);

        // Misty spectral vortex inside drum
        for (let x = 0; x < n; x++) {
          const vb = VT + arc(x) + 6;
          for (let y = vb; y < FLOOR; y++) d[y * n + x] = SKY[0];
          if (Math.abs(x + 0.5 - cx) < RD) {
            const a = aD[x] - rot * 1.4;
            for (let y = 17; y < FLOOR; y++) {
              const swirl = Math.sin(a * 4 + y * 0.25 + t * 2);
              d[y * n + x] = swirl > 0.6 ? SP[2] : swirl > 0.1 ? SP[1] : SKY[1];
            }
          }
        }
        // Tattered ragged valance + floating willow-wisp orbs
        for (let x = 0; x < n; x++) {
          const y0 = VT + arc(x), a = aV[x] - rot;
          for (let y = y0; y < y0 + 5; y++) d[y * n + x] = y === y0 ? SP[2] : TAT[1];
          const rag = Math.round(3.2 * K.hash(Math.floor(a * 8), 3, seed));
          for (let r = 0; r < rag; r++) d[(y0 + 5 + r) * n + x] = r === rag - 1 ? SP[2] : TAT[0];
        }
        // Spectral cracked floor
        for (let x = 0; x < n; x++) {
          const a = aP[x] - rot, id = Math.floor(a / (TAU / 18));
          d[FLOOR * n + x] = SP[2]; d[(FLOOR + 1) * n + x] = TAT[2];
          for (let y = SKIRT; y < GROUND; y++) d[y * n + x] = y === SKIRT ? SP[1] : (id & 1 ? TAT[1] : TAT[0]);
        }
        // Phantom steeds floating off faded poles
        const order = [];
        for (let i = 0; i < NH; i++) { const a = i * TAU / NH + rot, c = Math.cos(a); if (c > 0.05) order.push([c, i, a]); }
        order.sort((p, q) => p[0] - q[0]);
        for (const [c, i, a] of order) {
          const h = horses[i], hx0 = cx + RH * Math.sin(a);
          const ls = t - leaps[i], leapY = ls > 0 && ls < 0.9 ? Math.round(Math.sin(ls / 0.9 * Math.PI) * 5) : 0;
          const bob = Math.round(2.8 * Math.sin(rotAt(t) * 4 + h.ph)) - leapY;
          const top = 22 + bob, flip = (dir > 0) === (Math.cos(a) > 0), px = Math.round(hx0), far = c < 0.45;
          for (let y = VT + arc(px) + 6; y < FLOOR; y += 2) set(g, px, y, SP[1]);
          const ox = px - (flip ? 8 : 10);
          K.blit(L, HORSE_S, ox, top, (ch, q, r) => {
            switch (String.fromCharCode(ch)) {
              case 'l': return SP[4]; case 'b': return r < 7 ? SP[3] : SP[2]; case 's': return SP[1];
              case 'm': case 't': return SP[4]; case 'S': return h.alt ? MOONC[3] : SP[2]; case 'g': return SP[4];
              case 'e': return MOONC[4]; case 'n': return SP[1]; case 'h': return SP[2];
            }
            return 0;
          }, flip);
          // Ectoplasm trailing wisps behind tail
          const tx = flip ? ox - 2 : ox + 19;
          set(L, tx, top + 7 + (Math.floor(t * 4 + i) & 1), SP[3]);
          set(L, tx + (flip ? -2 : 2), top + 6, SP[2]);
          if (far) tintBox(L, ox - 3, top, 25, 15, SKY[0], 0.42);
          K.commit(g, L, INK);
          if (i === riderI) {
            const sp = GHOST_KID[Math.floor(t * 3) & 1], kx = px - 4, ky = top - 6;
            K.blit(L, sp, kx, ky, (ch) => {
              switch (String.fromCharCode(ch)) {
                case 'H': return TAT[3]; case 'e': return MOONC[4]; case 'a': return SP[4];
                case 'T': return SP[3]; case 't': return SP[2];
              }
              return 0;
            }, false);
            K.commit(g, L, INK);
            spark(g, kx + 8, ky + 1, MOONC[4], SP[3]);
          }
        }
        // Floating willow-wisp orbs along valance
        for (let j = 0; j < NB; j += 2) {
          const a = j * TAU / NB + rot, c = Math.cos(a); if (c < 0.1) continue;
          const x = cx + RV * Math.sin(a), y = VT + arc(Math.round(x)) + 2 + Math.sin(t * 3 + j) * 1.2;
          set(g, x, y, SP[4]); set(g, x + 1, y, SP[3]);
          glowAt(g, STAR, x, y, SP[2], 0.2 * c);
        }
        // Haunt atmosphere layer
        if (hntK === 'Drifting Fog') {
          for (let x = 0; x < n; x++) {
            const fy = 44 + Math.round(Math.sin(x * 0.22 + t * 1.4) * 1.5);
            for (let y = fy; y < n; y++) d[y * n + x] = mix(d[y * n + x], SP[2], 0.35);
          }
        } else if (hntK === 'Willow Wisps') {
          for (let q = 0; q < 7; q++) {
            const wx = ((K.hash(q, 5, seed) * n + t * (2 + q % 3)) % n + n) % n;
            const wy = 16 + K.hash(q, 6, seed) * 28 + Math.sin(t * 2.5 + q) * 2;
            spark(g, wx, wy, SP[4], SP[2]);
          }
        } else {
          const lc = moonK === 'Blood Eclipse' ? MOONC[3] : SP[3];
          for (let q = 0; q < 10; q++) {
            const lx = ((K.hash(q, 7, seed) * n - t * 5 + Math.sin(t * 2 + q) * 3) % n + n) % n;
            const ly = ((K.hash(q, 8, seed) * n + t * 4) % n + n) % n;
            set(g, lx, ly, lc); set(g, lx + 1, ly, SP[2]);
          }
        }
        for (let i = notes.length - 1; i >= 0; i--) {
          const p = notes[i], age = t - p.t0;
          if (age > 1.0 || age < 0) { notes.splice(i, 1); continue; }
          spark(g, p.x + p.vx * age, p.y + p.vy * age, SP[4], MOONC[3]);
        }
      };
    }

    // ---- Legendary 2: Quicksilver Mirage (Metal · Quicksilver Mirror)
    const horK = T(g, 'Horizon', R.pick(['Electric Cyan', 'Solar Gold', 'Prism Rose']));
    const finK = T(g, 'Finish', R.pick(['Mirror Chrome', 'Damascus Ripple', 'Iridescent Bismuth']));
    const poolK = T(g, 'Pool', R.pick(['Mercury Ripples', 'Chrome Shards', 'Laser Horizon']));
    const [CH, QNA, QNB] = QS_PALS[horK];
    const STEEL = pal('#070912 #101424 #1d243a #303a58');
    const INK = hx('#060812'), SPEC = hx('#ffffff');
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // Dark obsidian-steel arena sky with luminous layered neon horizon reflection bands
    for (let y = 0; y < GROUND; y++) {
      let col = STEEL[0];
      if (y === 3 || y === 4) col = QNB[0];
      else if (y === 5 || y === 6) col = QNB[1];
      else if (y === 7 || y === 8) col = QNB[2];
      else if (y === 9 || y === 10) col = QNA[2];
      else if (y === 11) col = QNA[3];
      else if (y === 12) col = QNA[4];
      else if (y === 13) col = QNA[2];
      else if (y < 3) col = STEEL[0];
      else col = y < 17 ? STEEL[1] : STEEL[0];
      for (let x = 0; x < n; x++) bg[y * n + x] = col;
    }
    if (poolK === 'Chrome Shards') {
      // Floating mirror-steel prism shards framing the dark sky
      for (const [sx, sy] of [[5, 5], [43, 6], [9, 10], [40, 11]]) {
        set(B, sx, sy - 2, SPEC); set(B, sx - 1, sy - 1, CH[4]); set(B, sx, sy - 1, CH[3]); set(B, sx + 1, sy - 1, QNA[3]);
        set(B, sx - 1, sy, CH[1]); set(B, sx, sy, CH[0]); set(B, sx + 1, sy, QNB[2]); set(B, sx, sy + 1, QNA[2]);
      }
    } else if (poolK === 'Laser Horizon') {
      // Twin dark chrome light-pillars + razor horizon beam
      for (let y = 0; y < GROUND; y++) {
        bg[y * n + 1] = CH[1]; bg[y * n + 2] = QNA[2]; bg[y * n + n - 3] = QNB[2]; bg[y * n + n - 2] = CH[1];
      }
      for (let x = 0; x < n; x++) bg[12 * n + x] = QNA[4];
    }
    for (let y = GROUND; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = STEEL[0];
    const horses = Array.from({ length: NH }, (_, i) => ({
      N: (i & 1) ? QNB : QNA, N2: (i & 1) ? QNA : QNB, ph: R.range(0, TAU),
    }));
    const floorRipples = [];

    return (t, dt) => {
      if (t < lastT) { taps.length = 0; notes.length = 0; floorRipples.length = 0; dragOff = 0; dragVel = 0; wasDown = false; waveT = -9; leaps.fill(0); }
      lastT = t;
      for (const tp of g.input.taps()) {
        tapSeq++; taps.push(t); if (taps.length > 6) taps.shift(); waveT = t;
        const tx = tp.x * n, ty = tp.y * n;
        floorRipples.push({ x: tx, t0: t }); if (floorRipples.length > 4) floorRipples.shift();
        for (let q = 0; q < 8; q++) {
          notes.push({ x: tx, y: ty, vx: (K.hash(tapSeq, q, 51) - 0.5) * 22, vy: -9 - K.hash(tapSeq, q, 61) * 13, t0: t, c: (q % 3 === 0) ? SPEC : (q & 1) ? QNA[4] : QNB[4] });
        }
        const rNow = rotAt(t) * dir;
        let best = -1, bd = 99;
        for (let i = 0; i < NH; i++) {
          const a = i * TAU / NH + rNow; if (Math.cos(a) < 0.1) continue;
          const d0 = Math.abs(cx + RH * Math.sin(a) - tx); if (d0 < bd) { bd = d0; best = i; }
        }
        if (best >= 0) leaps[best] = t;
      }
      if (g.input.down && g.input.inside) {
        const px = g.input.x * n;
        if (wasDown) { const dx = px - lastPx; dragOff += dx * 0.095 * dir; dragVel = dx * 0.095 * dir; }
        lastPx = px; wasDown = true;
        notes.push({ x: px, y: g.input.y * n, vx: (K.hash(Math.floor(t * 24), 4, 9) - 0.5) * 8, vy: -7, t0: t, c: (Math.floor(t * 16) & 1) ? SPEC : QNA[4] });
      } else {
        wasDown = false; dragOff += dragVel * (dt || 0.08) * 3; dragVel *= 0.88;
      }
      const rot = rotAt(t) * dir, chase = Math.floor(t * 6);
      d.set(bg);

      // Liquid-chrome mirror dome: sleek dark gunmetal steel reflecting vivid neon sky bands + razor white specular
      for (let y = APEX; y < VT + 3; y++) {
        const half = (y - APEX) / 0.3 + 1;
        const vBase = (y - APEX) / (VT - APEX + 2);
        for (let x = 0; x < n; x++) {
          if (y >= VT + arc(x)) continue;
          const u = (x + 0.5 - cx) / half; if (u < -1 || u > 1) continue;
          const a = Math.asin(u) - rot;
          const rib = ((a / (TAU / NS)) % 1 + 1) % 1;
          let v = vBase;
          if (finK === 'Damascus Ripple') v += Math.sin(a * 6 + y * 0.9) * 0.24;
          else if (finK === 'Iridescent Bismuth') v += Math.floor(((a * 3 + y * 0.4) % 1 + 1) % 1 * 3) * 0.14;
          else v += Math.sin(a * 4) * 0.08;
          // Razor-thin curved specular highlight on lit left side of chrome dome
          const specDist = Math.abs(u + 0.34 - Math.sin(rot * 1.5) * 0.08);
          let col;
          if (specDist < 0.05) col = SPEC;
          else if (specDist < 0.11) col = CH[4];
          else if (rib < 0.1) col = CH[0];
          else if (v < 0.24) col = CH[3];
          else if (v < 0.44) col = QNA[3];
          else if (v < 0.64) col = CH[1]; // Deep dark steel horizon cut!
          else if (v < 0.80) col = QNB[2];
          else col = CH[2];
          if (Math.abs(u) > 0.88) col = CH[3];
          d[y * n + x] = col;
        }
      }
      // Liquid mercury orb finial with razor glint
      set(g, cx, APEX - 1, CH[2]); set(g, cx, APEX - 2, CH[4]); set(g, cx - 1, APEX - 2, SPEC); set(g, cx + 1, APEX - 2, QNA[3]);

      // Fluted liquid-steel central drum catching bright sky-band reflections
      for (let x = 0; x < n; x++) {
        const vb = VT + arc(x) + 6;
        for (let y = vb; y < FLOOR; y++) d[y * n + x] = STEEL[0];
        if (Math.abs(x + 0.5 - cx) < RD) {
          const a = aD[x] - rot, flute = Math.sin(a * 8);
          const side = Math.abs(x + 0.5 - cx) > RD - 2;
          for (let y = 17; y < FLOOR; y++) {
            if (side) { d[y * n + x] = CH[1]; continue; }
            let col;
            const warp = finK === 'Damascus Ripple' ? Math.sin(y * 0.55 + a * 5) * 0.4 : 0;
            const f = flute + warp;
            if (y === 17 || y === FLOOR - 1) col = CH[3];
            else if (f > 0.88) col = CH[4];
            else if (f > 0.45) col = y < 26 ? QNA[2] : CH[3];
            else if (f > -0.15) col = CH[0];
            else if (f > -0.65) col = y < 27 ? QNB[2] : CH[2];
            else col = CH[1];
            d[y * n + x] = col;
          }
        }
      }
      // Bevelled dark-chrome valance & strobe pods
      for (let x = 0; x < n; x++) {
        const y0 = VT + arc(x), a = aV[x] - rot, w = TAU / NS, q = ((a / w) % 1 + 1) % 1;
        const glint = Math.abs(Math.sin(a * 3 + t)) > 0.88;
        for (let y = y0; y < y0 + 6; y++) {
          const r = y - y0;
          d[y * n + x] = r === 0 ? CH[4] : r === 1 ? CH[2] : r === 2 ? CH[0] : r === 3 ? (glint ? QNA[4] : QNA[2]) : r === 4 ? CH[0] : CH[3];
        }
        const depth = Math.round(2.5 * Math.sin(Math.PI * q));
        for (let r = 0; r < depth; r++) d[(y0 + 6 + r) * n + x] = r === depth - 1 ? CH[3] : (r === 0 ? CH[0] : QNB[1]);
      }
      const lights = [];
      for (let j = 0; j < NB; j += 2) {
        const a = j * TAU / NB + rot, c = Math.cos(a); if (c < 0.12) continue;
        const x = cx + RV * Math.sin(a) - 1, y = VT + arc(Math.round(x + 1)) + 2;
        const wv = t - waveT < 1.1 && Math.abs(((j / NB) - ((t - waveT) * 1.1)) % 1) < 0.16;
        lights.push(x, y, wv || ((j + chase) % 3) !== 0, c, j & 2);
      }

      // Mirror-polished dark-steel platform deck & skirt
      for (let x = 0; x < n; x++) {
        const a = aP[x] - rot, k = ((a / (TAU / 16)) % 1 + 1) % 1;
        d[FLOOR * n + x] = CH[4]; d[(FLOOR + 1) * n + x] = CH[2];
        for (let y = SKIRT; y < GROUND; y++) {
          const r = y - SKIRT;
          d[y * n + x] = r === 0 ? CH[3] : r === 4 ? QNA[2] : k < 0.1 ? CH[3] : (r === 2 ? (k < 0.5 ? QNB[1] : CH[1]) : CH[0]);
        }
      }

      // Animated dark-steel liquid-chrome ripple floor reflecting neon sky bands below GROUND
      for (let y = GROUND; y < n; y++) {
        for (let x = 0; x < n; x++) {
          let wv = Math.sin(x * 0.28 + t * 2.8 + y * 1.1) * 0.55 + Math.cos(x * 0.16 - t * 1.9 + y * 0.6) * 0.45;
          for (const rp of floorRipples) {
            const age = t - rp.t0;
            if (age > 0 && age < 1.3) wv += Math.sin(Math.abs(x - rp.x) * 0.9 - age * 14) * (1 - age / 1.3) * 0.9;
          }
          d[y * n + x] = wv > 0.88 ? SPEC : wv > 0.55 ? QNA[3] : wv > 0.18 ? CH[3] : wv > -0.25 ? QNB[1] : CH[0];
        }
      }

      // Liquid-chrome mirror steeds with sculptural dark-steel horizon cut & razor specular glints
      const order = [];
      for (let i = 0; i < NH; i++) { const a = i * TAU / NH + rot, c = Math.cos(a); if (c > 0.05) order.push([c, i, a]); }
      order.sort((p, q) => p[0] - q[0]);
      for (const [c, i, a] of order) {
        const h = horses[i], hx0 = cx + RH * Math.sin(a);
        const ls = t - leaps[i], leapY = ls > 0 && ls < 0.9 ? Math.round(Math.sin(ls / 0.9 * Math.PI) * 5) : 0;
        const bob = Math.round(2.4 * Math.sin(rotAt(t) * 5 + h.ph)) - leapY;
        const top = 23 + bob, flip = (dir > 0) === (Math.cos(a) > 0), px = Math.round(hx0), far = c < 0.45;
        // Fluted mirror-chrome pole with moving white specular glint
        const glintY = VT + 8 + ((Math.floor(t * 10 + i * 4)) % 18);
        for (let y = VT + arc(px) + 6; y < FLOOR; y++) {
          set(g, px, y, Math.abs(y - glintY) <= 1 ? SPEC : CH[3]);
          set(g, px + 1, y, CH[1]);
        }
        const N1 = h.N, N2 = h.N2, ox = px - (flip ? 8 : 10);
        K.blit(L, HORSE_S, ox, top, (ch, q, r) => {
          switch (String.fromCharCode(ch)) {
            case 'l': return r < 3 ? SPEC : CH[4];
            case 'b':
              // Authentic chrome horizon reflection: silver sky top -> neon reflection -> obsidian cut -> steel belly
              if (r < 4) return CH[3];
              if (r < 6) return N1[3];
              if (r === 6 || r === 7) return CH[1];
              return r === 8 ? N2[3] : CH[2];
            case 's': return r > 10 ? CH[3] : CH[1];
            case 'm': case 't': return (r & 1) ? CH[4] : N1[3];
            case 'S': return r < 6 ? N1[4] : N1[2];
            case 'g': return SPEC;
            case 'e': return N1[4];
            case 'n': return CH[0];
            case 'h': return CH[4];
          }
          return 0;
        }, flip);
        if (far) tintBox(L, ox, top, 19, 15, STEEL[0], 0.42);
        K.commit(g, L, INK);
        set(g, px, top + 5, SPEC); set(g, px, top + 4, QNA[4]);
        if (i === riderI) {
          // Chrome-armored mirror-visor rider
          const sp = KID_C[Math.floor(t * 3) & 1], kx = px - 4, ky = top - 7;
          K.blit(L, sp, kx, ky, (ch, q, r) => {
            switch (String.fromCharCode(ch)) {
              case 'H': return r === 0 ? SPEC : CH[3];
              case 'f': return r < 4 ? CH[3] : CH[1];
              case 'e': return QNA[4];
              case 's': return CH[0];
              case 'a': return CH[4];
              case 'T': return r < 8 ? CH[3] : CH[1];
              case 't': return QNB[3];
              case 'L': return CH[2];
              case 'k': return CH[4];
            }
            return 0;
          }, false);
          if (far) tintBox(L, kx, ky, 10, 14, STEEL[0], 0.35);
          K.commit(g, L, INK);
        }
      }
      // Sleek chrome-housed neon strobe pods + additive bloom
      for (let k = 0; k < lights.length; k += 5) {
        const lx = lights[k], ly = lights[k + 1], on = lights[k + 2], cc = lights[k + 3], alt = lights[k + 4];
        const LC = alt ? QNB : QNA;
        if (on) {
          set(g, lx, ly, SPEC); set(g, lx + 1, ly, LC[4]); set(g, lx, ly + 1, LC[3]); set(g, lx + 1, ly + 1, CH[4]);
          glowAt(g, STAR, lx + 1, ly + 1, LC[3], 0.19 * cc);
        } else {
          set(g, lx, ly, CH[2]); set(g, lx + 1, ly, CH[1]);
        }
      }
      for (let i = notes.length - 1; i >= 0; i--) {
        const p = notes[i], age = t - p.t0;
        if (age > 0.95 || age < 0) { notes.splice(i, 1); continue; }
        spark(g, p.x + p.vx * age, p.y + p.vy * age + 6 * age * age, SPEC, p.c);
      }
    };
  }

  add({
    name: 'Carousel', countTraits: ["Mounts","Lights","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap mounts or bulbs for music sparks and a joyful leap; drag left or right to spin the carousel by hand.',
    recipe: 'A fairground merry-go-round turning under warm chasing bulbs, with painted horses, unicorns, or carved swans bobbing on brass poles and a waving rider. Tap a mount or canopy to leap and shower sparks, or drag horizontally to spin the carousel by hand. Rare 1/400 Legendary editions transform it into Photon Steeds, Moonlit Ghost, or Quicksilver Mirage. In homage to the Roundabout collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Carousel', ['Photon Steeds', 'Moonlit Ghost', 'Quicksilver Mirage']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeCarouselLeg(leg, g);

      const canK = T(g, 'Canopy', wchoose(R, g, 'Red', [['Red', 30], ['Blue', 22], ['Green', 20], ['Pink', 18], ['Gold', 10]]));
      const mountK = T(g, 'Mounts', wchoose(R, g, 'Cream Horses', [['Cream Horses', 34], ['Painted Horses', 26], ['Golden Steeds', 18], ['Unicorns', 14], ['Royal Swans', 8]]));
      const atmK = T(g, 'Atmosphere', wchoose(R, g, 'Dusk', [['Dusk', 28], ['Sunset', 22], ['Starry Night', 20], ['Fairground Mist', 14], ['Fireworks', 10], ['Snowfall', 6]]));
      const frameK = T(g, 'Framing', wchoose(R, g, 'Close', [['Close', 40], ['Fence', 30], ['Wide', 30]]));
      const rf = rareOf(g, 'Carousel', 'Brass Ring', 'Star Owl');
      const E = extraOf(g, 'Carousel');
      const lightK = T(g, 'Lights', g.home ? 'Warm Gold' : wpick(E, [['Warm Gold', 24], ['Rainbow Chase', 22], ['Ruby Lanterns', 20], ['Ice Blue', 18], ['Starburst', 16]]));
      const garK = T(g, 'Garland', g.home ? 'Classic' : wpick(E, [['Classic', 24], ['Ticket Booth', 22], ['Balloons', 20], ['Floral Swag', 18], ['Pennant Flags', 16]]));
      T(g, 'Rare Find', rf.label);
      const RB_BULB = [hx('#ff5e6c'), hx('#5cc8ff'), hx('#ffd84a'), hx('#d87eff')];

      const skyKey = atmK === 'Sunset' ? 'Sunset' : atmK === 'Starry Night' || atmK === 'Fireworks' ? 'Night' : atmK === 'Fairground Mist' ? 'Twilight' : atmK === 'Snowfall' ? 'Snow' : 'Dusk';
      const SK = SKIES[skyKey], [CA, CB] = CANOPY[canK];
      const dir = g.home ? (R(), 1) : (R() < 0.5 ? 1 : -1);
      const NH = g.home ? (R(), 8) : R.pick([7, 8, 9]);
      const seed = R.int(1, 9999);
      let riderI = 0;
      for (let i = 1; i < NH; i++) if (Math.cos(i * TAU / NH + 0.28 * 3.2 * dir) > Math.cos(riderI * TAU / NH + 0.28 * 3.2 * dir)) riderI = i;
      const hair = R.pick(HAIRS), skin = g.home ? (R(), SKINS[0]) : R.pick(SKINS);
      const wide = frameK === 'Wide', fgRail = frameK === 'Fence';
      const cx = g.home ? (R(), 24.5) : 24.5 + R.range(-2.5, 2.5);
      const APEX = wide ? 7 : 2, VT = wide ? 13 : 8, RV = wide ? 22 : 27, RD = wide ? 13 : 16, RH = wide ? 20 : 25, RP = wide ? 23 : 28;
      const FLOOR = wide ? 40 : 39, SKIRT = wide ? 42 : 41, GROUND = 46;
      const NS = wide ? 14 : 18, NB = wide ? 28 : 36;
      const horses = Array.from({ length: NH }, (_, i) => {
        let pk = mountK === 'Painted Horses' ? R.pick(['Cream', 'Grey', 'Gold', 'Bay', 'Cream']) : mountK === 'Golden Steeds' ? 'Gold' : 'Cream';
        if (i === riderI && pk === 'Bay') pk = 'Cream';
        return {
          pal: HORSE[pk], sad: SADDLE[(i + seed) % SADDLE.length],
          mane: mountK === 'Unicorns' ? (i & 1 ? GOLD : CANOPY.Pink[0]) : (R() < 0.5 ? GOLD : CA),
          ph: R.range(0, TAU),
        };
      });
      const arc = x => Math.round(3 * Math.max(0, 1 - ((x + 0.5 - cx) / (RV - 1)) ** 2));
      const asn = (x, r) => Math.asin(clamp((x + 0.5 - cx) / r, -1, 1));

      // Static background: sky, stars, moon, distant Ferris wheel, ground
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, wide ? 22 : 14, SK.sky);
      if (wide) {
        // Distant fairground Ferris wheel & bunting in upper sky
        const fx = cx > 24.5 ? 7 : 42;
        drawFerris(B, fx, 11, 7, mix(SK.sky[1], SK.amb, 0.5), BULB[3]);
        drawBunting(B, 0, 15, 2, 2, CA[3], GOLD[3], mix(SK.amb, GOLD[1], 0.5));
        drawBunting(B, 34, 49, 2, 2, CB[3], CA[3], mix(SK.amb, GOLD[1], 0.5));
      }
      if (atmK === 'Starry Night' || atmK === 'Fireworks' || atmK === 'Fairground Mist') {
        for (let k = 0; k < (wide ? 22 : 14); k++) {
          const sx = K.hash(k, 1, seed) * n | 0, sy = K.hash(k, 2, seed) * (wide ? 14 : 8) | 0;
          bg[sy * n + sx] = mix(bg[sy * n + sx], hx('#dfe8ff'), 0.6);
        }
        if (atmK === 'Starry Night') drawMoon(B, cx > 24.5 ? 6 : 43, 4, 3, true, hx('#fff0c8'), SK.sky[0]);
      }
      for (let y = GROUND; y < n; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = atmK === 'Snowfall'
          ? mix(SK.sky[4], hx('#dce8f6'), y === GROUND ? 0.65 : 0.4)
          : mix(SK.amb, PLANK[1], y === GROUND ? 0.5 : 0.15);
      }

      const aV = new Float32Array(n), aD = new Float32Array(n), aP = new Float32Array(n);
      for (let x = 0; x < n; x++) { aV[x] = asn(x, RV); aD[x] = asn(x, RD); aP[x] = asn(x, RP); }
      const STAR = stencil(4, 3), POOL = stencil(6, 3);
      const L = K.layer(n);

      // Interactive state
      const taps = [], leaps = new Float32Array(NH), sparks = [];
      let lastT = -1, dragOff = 0, dragVel = 0, lastPx = -1, wasDown = false, waveT = -9, tapSeq = 0;
      const rotAt = t => {
        let r = 0.28 * t + dragOff;
        for (const tp of taps) { const s = t - tp; if (s > 0) r += 1.05 * 2.5 * (1 - Math.exp(-s / 2.5)); }
        return r;
      };

      return (t, dt) => {
        if (t < lastT) { taps.length = 0; sparks.length = 0; dragOff = 0; dragVel = 0; wasDown = false; waveT = -9; leaps.fill(0); }
        lastT = t;
        for (const tp of g.input.taps()) {
          tapSeq++; taps.push(t); if (taps.length > 6) taps.shift(); waveT = t;
          const tx = tp.x * n, ty = tp.y * n;
          for (let q = 0; q < 7; q++) {
            sparks.push({ x: tx, y: ty, vx: (K.hash(tapSeq, q, 13) - 0.5) * 22, vy: -8 - K.hash(tapSeq, q, 29) * 14, t0: t, c: q & 1 ? BULB[4] : CA[4] });
          }
          const rNow = rotAt(t) * dir;
          let best = -1, bd = 99;
          for (let i = 0; i < NH; i++) {
            const a = i * TAU / NH + rNow; if (Math.cos(a) < 0.1) continue;
            const d0 = Math.abs(cx + RH * Math.sin(a) - tx); if (d0 < bd) { bd = d0; best = i; }
          }
          if (best >= 0) leaps[best] = t;
        }
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n;
          if (wasDown) { const dx = px - lastPx; dragOff += dx * 0.095 * dir; dragVel = dx * 0.095 * dir; }
          lastPx = px; wasDown = true;
          sparks.push({ x: px, y: g.input.y * n, vx: (K.hash(Math.floor(t * 24), 4, 7) - 0.5) * 6, vy: -7, t0: t, c: BULB[4] });
        } else {
          wasDown = false; dragOff += dragVel * (dt || 0.08) * 3; dragVel *= 0.88;
        }

        const rot = rotAt(t) * dir, boost = Math.abs(rotAt(t) - 0.28 * t);
        const chase = Math.floor(t * 5 + boost * 8);
        d.set(bg);

        // Fireworks bursting behind canopy sky
        if (atmK === 'Fireworks') {
          for (let f = 0; f < 2; f++) {
            const fp = (t * 0.45 + f * 0.52) % 1;
            const fx = f === 0 ? 8 : 41, fy = wide ? 5 : 4;
            const fc = f === 0 ? BULB[4] : hx('#ff94b8');
            if (fp < 0.72) {
              const rad = fp * 7.5;
              for (let a = 0; a < 8; a++) {
                const th = a * TAU / 8 + f;
                set(g, fx + Math.cos(th) * rad, fy + Math.sin(th) * rad * 0.75 + fp * 2, fp > 0.45 ? mix(fc, SK.sky[1], 0.4) : fc);
              }
            }
          }
        }

        // Roof cone
        const xMin = wide ? Math.max(0, Math.floor(cx - RV)) : 0, xMax = wide ? Math.min(n - 1, Math.ceil(cx + RV)) : n - 1;
        for (let y = APEX; y < VT + 3; y++) {
          const half = (y - APEX) / (wide ? 0.28 : 0.3) + 1;
          for (let x = xMin; x <= xMax; x++) {
            if (y >= VT + arc(x)) continue;
            const u = (x + 0.5 - cx) / half; if (u < -1 || u > 1) continue;
            const a = Math.asin(u) - rot, s = ((Math.floor(a / (TAU / NS)) % 2) + 2) % 2, C = s ? CB : CA;
            const edge = Math.abs(u) > 0.82 ? 1 : 0, top = y < APEX + 2 ? 1 : 0;
            d[y * n + x] = C[clamp(3 - edge + top - (y > VT ? 1 : 0) - (s ? 1 : 0), 0, 4)];
          }
        }
        // Finial + waving pennant on Wide view
        set(g, cx - 0.5, APEX - 1, GOLD[3]); set(g, cx - 0.5, APEX - 2, GOLD[4]);
        if (wide) {
          for (let y = APEX - 5; y < APEX; y++) set(g, cx - 0.5, y, GOLD[3]);
          const wav = Math.round(Math.sin(t * 5));
          for (let dx = 1; dx <= 5; dx++) {
            set(g, cx - 0.5 + dx, APEX - 5 + (dx > 2 ? wav : 0), CA[3]);
            if (dx < 4) set(g, cx - 0.5 + dx, APEX - 4 + (dx > 2 ? wav : 0), CA[4]);
          }
        }

        // Ceiling and mirrored drum
        for (let x = xMin; x <= xMax; x++) {
          const vb = VT + arc(x) + 6;
          for (let y = vb; y < FLOOR; y++) d[y * n + x] = y < vb + 3 ? DRUM[1] : DRUM[0];
          if (Math.abs(x + 0.5 - cx) < RD) {
            const a = aD[x] - rot, k = ((a / (TAU / 14)) % 1 + 1) % 1, id = Math.floor(a / (TAU / 14)), mir = (id & 1) === 0;
            const sideDim = Math.abs(x + 0.5 - cx) > RD - 3;
            for (let y = wide ? 21 : 17; y < FLOOR; y++) {
              let c;
              if (y === (wide ? 21 : 17) || y === FLOOR - 1) c = GOLD[1];
              else if (k < 0.1 || k > 0.9) c = DRUM[2];
              else if (mir) c = y < (wide ? 23 : 20) || y > FLOOR - 4 ? DRUM[3] : (Math.abs(k - 0.5 - (y - 28) * 0.02) < 0.08 ? MIRROR[3] : MIRROR[1 + ((y >> 2) & 1)]);
              else c = y < (wide ? 23 : 20) || y > FLOOR - 4 ? DRUM[3] : DRUM[4 - (y > 30 ? 1 : 0)];
              d[y * n + x] = sideDim ? mix(c, DRUM[0], 0.45) : c;
            }
          }
        }

        // Valance & bulbs
        const lights = [];
        for (let x = xMin; x <= xMax; x++) {
          const y0 = VT + arc(x), a = aV[x] - rot, side = Math.abs(x + 0.5 - cx) > RV - 6;
          for (let y = y0; y < y0 + 6; y++) {
            const r = y - y0;
            d[y * n + x] = r === 0 || r === 5 ? GOLD[side ? 1 : 2] : (r === 1 ? CB[side ? 1 : 2] : CB[side ? 2 : 3]);
          }
          if (atmK === 'Snowfall') d[y0 * n + x] = hx('#e4f0ff');
          const w = TAU / NS, q = ((a / w) % 1 + 1) % 1, s = ((Math.floor(a / w) % 2) + 2) % 2;
          const depth = Math.round(2.6 * Math.sin(Math.PI * q));
          for (let r = 0; r < depth; r++) d[(y0 + 6 + r) * n + x] = (s ? CB : CA)[side ? 1 : r === depth - 1 ? 1 : 2];
        }
        for (let j = 0; j < NB; j++) {
          const a = j * TAU / NB + rot, c = Math.cos(a); if (c < 0.12) continue;
          const x = cx + RV * Math.sin(a) - 1, y = VT + arc(Math.round(x + 1)) + 2;
          const wv = t - waveT < 1.2 && Math.abs(((j / NB) - ((t - waveT) * 0.9)) % 1) < 0.16;
          lights.push(x, y, wv || ((j + chase) % 3) !== 0, c);
        }

        // Platform floor & painted skirt
        const pMin = wide ? Math.max(0, Math.floor(cx - RP)) : 0, pMax = wide ? Math.min(n - 1, Math.ceil(cx + RP)) : n - 1;
        for (let x = pMin; x <= pMax; x++) {
          const a = aP[x] - rot, id = Math.floor(a / (TAU / 20)), k = ((a / (TAU / 20)) % 1 + 1) % 1;
          d[FLOOR * n + x] = PLANK[4]; d[(FLOOR + 1) * n + x] = PLANK[3];
          for (let y = SKIRT; y < GROUND; y++) {
            const r = y - SKIRT;
            d[y * n + x] = r === 0 || r === 4 ? GOLD[2] : k < 0.08 ? GOLD[1] : (id & 1 ? CA[2] : CB[2]);
            if (r === 2 && Math.abs(k - 0.5) < 0.1) d[y * n + x] = GOLD[3];
          }
        }

        // Mounts: horses, unicorns, or carved swans
        const order = [];
        for (let i = 0; i < NH; i++) { const a = i * TAU / NH + rot, c = Math.cos(a); if (c > 0.05) order.push([c, i, a]); }
        order.sort((p, q) => p[0] - q[0]);
        for (const [c, i, a] of order) {
          const h = horses[i], hx0 = cx + RH * Math.sin(a);
          const ls = t - leaps[i], leapY = ls > 0 && ls < 0.9 ? Math.round(Math.sin(ls / 0.9 * Math.PI) * 5) : 0;
          const bob = Math.round(2.4 * Math.sin(rotAt(t) * 5 + h.ph)) - leapY;
          const top = (wide ? 25 : 23) + bob, flip = (dir > 0) === (Math.cos(a) > 0), px = Math.round(hx0), far = c < 0.45;
          for (let y = VT + arc(px) + 6; y < FLOOR; y++) {
            set(g, px, y, ((y + (flip ? 0 : 1)) >> 1) & 1 ? GOLD[3] : GOLD[2]);
            set(g, px + 1, y, GOLD[1]);
          }
          const HP = h.pal, mp = h.mane, ox = px - (flip ? 8 : 10);
          if (mountK === 'Royal Swans') {
            K.blit(L, SWAN_S, ox, top + 1, (ch, q, r) => {
              switch (String.fromCharCode(ch)) {
                case 'l': return HP[4]; case 'b': return r < 8 ? HP[3] : HP[2]; case 's': return HP[1];
                case 'g': return GOLD[4]; case 'k': return hx('#e8842a'); case 'e': return INKH; case 'S': return h.sad[2];
              }
              return 0;
            }, flip);
            if (far) tintBox(L, ox, top + 1, 18, 14, DRUM[1], 0.35);
            K.commit(g, L, INKH);
          } else {
            K.blit(L, HORSE_S, ox, top, (ch, q, r) => {
              switch (String.fromCharCode(ch)) {
                case 'l': return HP[4]; case 'b': return r < 8 ? HP[3] : HP[2]; case 's': return HP[1];
                case 'm': return mp[3]; case 't': return mp[2]; case 'S': return h.sad[r > 5 ? 1 : 2]; case 'g': return GOLD[3];
                case 'e': case 'n': return INKH; case 'h': return GOLD[2];
              }
              return 0;
            }, flip);
            if (mountK === 'Unicorns') {
              const ux = flip ? ox + 17 : ox, uy = top + 1;
              set(L, ux, uy, GOLD[3]); set(L, ux + (flip ? 1 : -1), uy - 1, GOLD[4]); set(L, ux + (flip ? 2 : -2), uy - 2, BULB[4]);
            }
            if (far) tintBox(L, ox - 3, top - 3, 24, 18, DRUM[1], 0.35);
            K.commit(g, L, INKH);
          }
          set(g, px, top + 5, GOLD[3]); set(g, px, top + 4, GOLD[3]);
          if (i === riderI) {
            const sp = KID_C[Math.floor(t * 3 + (leapY > 0 ? 1 : 0)) & 1], kx = px - 4, ky = top - 7;
            K.blit(L, sp, kx, ky, (ch, q, r) => {
              switch (String.fromCharCode(ch)) {
                case 'H': return r === 0 ? hair[1] : hair[0]; case 'f': return r < 3 ? skin[3] : skin[2]; case 'e': return hair[0]; case 's': return skin[1];
                case 'a': return skin[2]; case 'T': return SHIRT[r < 8 ? 3 : 2]; case 't': return SHIRT[1]; case 'L': return SHIRT[0]; case 'k': return INKH;
              }
              return 0;
            }, false);
            if (far) tintBox(L, kx, ky, 10, 14, DRUM[1], 0.35);
            K.commit(g, L, INKH);
          }
        }

        // Bulbs & glow (with Extra Lights diversity trait)
        const gMult = atmK === 'Fairground Mist' ? 0.22 : 0.16;
        for (let k = 0; k < lights.length; k += 4) {
          const lx = lights[k], ly = lights[k + 1], on = lights[k + 2], cc = lights[k + 3];
          if (lightK === 'Rainbow Chase' && on) {
            const rc = RB_BULB[(k >> 2) % 4];
            rect(g, Math.round(lx), Math.round(ly), 2, 2, rc); set(g, lx, ly, hx('#fff8ec'));
            glowAt(g, STAR, lx + 1, ly + 1, rc, gMult * cc);
          } else if (lightK === 'Ruby Lanterns' && on) {
            const rc = ((k >> 2) & 1) ? hx('#ff4858') : BULB[3];
            rect(g, Math.round(lx), Math.round(ly), 2, 2, rc); set(g, lx, ly, hx('#fff4d8'));
            glowAt(g, STAR, lx + 1, ly + 1, rc, gMult * cc);
          } else if (lightK === 'Ice Blue' && on) {
            rect(g, Math.round(lx), Math.round(ly), 2, 2, hx('#84e2ff')); set(g, lx, ly, hx('#f4fcff'));
            glowAt(g, STAR, lx + 1, ly + 1, hx('#58c8ff'), gMult * cc);
          } else {
            bulb(g, lx, ly, on);
            if (on) glowAt(g, STAR, lx + 1, ly + 1, BULB[2], gMult * cc);
            if (lightK === 'Starburst' && on && ((k >> 2) + Math.floor(t * 6)) % 3 === 0) {
              spark(g, lx + 0.5, ly + 0.5, hx('#fffce6'), BULB[3]);
            }
          }
        }
        glowAt(g, POOL, cx, GROUND + 2, BULB[2], 0.12);

        // Extra Garland visual diversity trait (Carousel)
        if (garK === 'Floral Swag') {
          for (let x = xMin + 2; x <= xMax - 2; x += 4) {
            const gy = VT + arc(x) + 5;
            set(g, x, gy, hx('#2a7a3e')); set(g, x + 1, gy, hx('#46a256'));
            set(g, x + 1, gy - 1, ((x >> 2) & 1) ? hx('#ff6e88') : hx('#ffd854'));
          }
        } else if (garK === 'Pennant Flags') {
          const sw = Math.round(Math.sin(t * 5.2) * 0.7);
          for (let fx = xMin + 3; fx <= xMax - 3; fx += 9) {
            const fy = VT + arc(fx) - 1;
            line(g, fx, fy, fx, fy - 4, GOLD[3]);
            set(g, fx + 1, fy - 4, CA[3]); set(g, fx + 2, fy - 4 + sw, CA[4]); set(g, fx + 1, fy - 3, GOLD[4]);
          }
        } else if (garK === 'Ticket Booth') {
          const bx0 = cx > 24.5 ? 1 : n - 10, by0 = 33;
          rect(g, bx0, by0, 9, 14, CA[1]); rect(g, bx0, by0, 9, 2, GOLD[3]);
          rect(g, bx0 + 2, by0 + 3, 5, 5, BULB[3]); rect(g, bx0 + 3, by0 + 4, 3, 3, BULB[4]);
          rect(g, bx0 + 1, by0 + 8, 7, 1, GOLD[2]);
          glowAt(g, STAR, bx0 + 4, by0 + 5, BULB[2], 0.24);
        } else if (garK === 'Balloons') {
          const bx0 = cx > 24.5 ? 6 : 43;
          for (let b = 0; b < 3; b++) {
            const ox2 = bx0 + (b - 1) * 3 + Math.round(Math.sin(t * 2.2 + b) * 1.1);
            const oy2 = 30 - b * 3 + Math.round(Math.cos(t * 2.6 + b) * 0.8);
            const bc = b === 0 ? hx('#e6424c') : b === 1 ? hx('#4aa8e8') : hx('#f4ca44');
            line(g, bx0, 46, ox2, oy2 + 2, hx('#d8d0c4'));
            disc(g, ox2, oy2, 2.3, bc); set(g, ox2 - 1, oy2 - 1, hx('#fff8ea'));
          }
        }

        // ---- Rare Find visual art (Carousel)
        if (rf.tier === 1) {
          // Rare · Brass Ring: vintage wooden ring-dispenser arm on the side holding a gleaming swinging golden brass ring!
          const rx0 = cx > 24.5 ? 6 : 43, ry0 = 26, sw = Math.round(Math.sin(t * 3.8) * 1.4);
          const edgeX = cx > 24.5 ? 0 : n - 1;
          line(g, edgeX, 20, rx0, ry0 - 3, GOLD[1]);
          rect(g, rx0 - 1, ry0 - 4, 3, 2, GOLD[2]);
          const gx = rx0 + sw, gy = ry0 + 1;
          disc(g, gx, gy, 2.8, hx('#f4c838')); disc(g, gx, gy, 1.4, SK.amb);
          set(g, gx - 1, gy - 2, hx('#fff8c4')); set(g, gx + 1, gy - 2, hx('#ffe268'));
          glowAt(g, STAR, gx, gy, hx('#ffd64a'), 0.28 + 0.1 * Math.sin(t * 5));
          if (((t * 4) | 0) % 2 === 0) spark(g, gx, gy - 3, hx('#fffce0'), hx('#ffd84a'));
        } else if (rf.tier === 2) {
          // Secret · Star Owl: tiny snow-white owl perched on the canopy rim/peak blinking golden eyes with stardust!
          const ox2 = wide ? Math.round(cx) : (cx > 24.5 ? 7 : 42);
          const oy2 = wide ? Math.max(4, APEX - 3) : (VT + arc(ox2) - 3);
          const blink = (t % 3.5) < 0.18;
          disc(L, ox2, oy2 + 1, 2.6, hx('#dce4f0'));
          disc(L, ox2, oy2 - 2, 2.2, hx('#f4f8ff'));
          set(L, ox2 - 2, oy2 - 4, hx('#c4d0e4')); set(L, ox2 + 2, oy2 - 4, hx('#c4d0e4'));
          set(L, ox2 - 1, oy2 - 2, blink ? hx('#464e64') : hx('#ffd23c'));
          set(L, ox2 + 1, oy2 - 2, blink ? hx('#464e64') : hx('#ffd23c'));
          set(L, ox2, oy2 - 1, hx('#e89430'));
          K.commit(g, L, INKH);
          const spx = ox2 + Math.round(Math.sin(t * 3.1) * 4), spy = Math.max(1, oy2 - 4 + Math.round(Math.cos(t * 2.5)));
          set(g, spx, spy, hx('#fff6b8'));
          glowAt(g, STAR, ox2, oy2 - 1, hx('#a8d8ff'), 0.2);
        }

        // Mist or Snowfall atmosphere
        if (atmK === 'Fairground Mist') {
          for (let x = 0; x < n; x++) {
            const my = 45 + Math.round(Math.sin(x * 0.2 + t * 1.2));
            for (let y = my; y < n; y++) d[y * n + x] = mix(d[y * n + x], hx('#748ea8'), 0.28);
          }
        } else if (atmK === 'Snowfall') {
          for (let q = 0; q < 18; q++) {
            const sx = ((K.hash(q, 3, seed) * n + Math.sin(t * 1.4 + q) * 2.5 + t * 2.2) % n + n) % n;
            const sy = ((K.hash(q, 4, seed) * n + t * (4 + (q % 3))) % n + n) % n;
            set(g, sx, sy, hx('#eef6ff'));
          }
        }

        // Foreground picket rail + ticket lantern post on Fence framing
        if (fgRail) {
          const RAIL = mix(SK.amb, DRUM[1], 0.5), RIM = mix(RAIL, BULB[3], 0.45);
          for (let x = 0; x < n; x++) { d[42 * n + x] = RIM; d[43 * n + x] = RAIL; d[44 * n + x] = RAIL; }
          for (let x = 4; x < n; x += 10) for (let y = 40; y < n; y++) { set(g, x, y, y === 40 ? RIM : RAIL); set(g, x + 1, y, y === 40 ? RIM : RAIL); }
          // Warm lantern atop right-hand post
          rect(g, 43, 35, 4, 5, RAIL); rect(g, 44, 36, 2, 3, BULB[3]); set(g, 44, 36, BULB[4]);
          glowAt(g, STAR, 45, 37, BULB[2], 0.25);
        }

        // Interactive sparkle / music motes
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i], age = t - p.t0;
          if (age > 1.0 || age < 0) { sparks.splice(i, 1); continue; }
          spark(g, p.x + p.vx * age, p.y + p.vy * age + 7 * age * age, BULB[4], p.c);
        }
      };
    },
  });

  // ---- shared stall parts: scalloped striped awning, bulb string, wire
  const AWN = {
    Red: [pal('#3a0c1a #6e1828 #a82a34 #d44a40 #ee7058'), pal('#3e2c30 #7e6458 #bea488 #e2cca8 #f8e8cc')],
    Pink: [pal('#3a0e2e #6c1e4e #a43674 #d05894 #ea86b2'), pal('#3e2c34 #806660 #c0a690 #e4ceb0 #f8ead2')],
    Blue: [pal('#0c1236 #182862 #284492 #4466b8 #7296d8'), pal('#3e2c30 #7e6458 #bea488 #e2cca8 #f8e8cc')],
    Mint: [pal('#0a2a26 #144a40 #227060 #3a9880 #66c0a2'), pal('#3e2c30 #7e6458 #bea488 #e2cca8 #f8e8cc')],
    Gold: [pal('#3e200c #7e4a18 #bc822a #ebb64c #ffe69c'), pal('#3a1428 #722444 #ae3e5e #dc6c80 #f8aeb8')],
  };
  function awning(g, y0, y1, tab, sw, off, A, C) {
    const { n, d } = g;
    for (let x = 0; x < n; x++) {
      const k = Math.floor((x - off) / sw), u = ((x - off) - k * sw + 0.5) / sw, Rm = (k & 1) ? C : A;
      const dep = tab * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
      for (let y = Math.max(0, y0); y < y1 + tab; y++) {
        if (y >= y1 && y - y1 + 0.5 > dep) continue;
        const r = y - y0, seam = u * sw < 1;
        let c = r === 0 ? Rm[1] : y >= y1 && y >= y1 + tab - 2 ? Rm[3] : Rm[2];
        if (seam && y < y1) c = Rm[1];
        d[y * n + x] = c;
      }
      if (y0 >= 0) d[y0 * n + x] = A[0];
    }
  }
  function bulbString(x0, x1, y, sag, step) {
    const out = [];
    for (let x = x0; x <= x1 - 1; x += step) out.push([x, Math.round(y + sag * Math.sin(Math.PI * (x - x0) / (x1 - x0)))]);
    return out;
  }
  function wire(g, x0, x1, y, sag, col) {
    for (let x = x0; x <= x1; x++) set(g, x, Math.round(y + sag * Math.sin(Math.PI * (x - x0) / (x1 - x0))) - 1, col);
  }

  // ------------------------------------------------------------------ Candy Floss
  const FLOSS = {
    Pink: pal('#5a2458 #a84c8a #e27cac #ffb0c8 #ffe6e4'),
    Blue: pal('#26386e #3e66a8 #66a0dc #9cccf4 #dcf0ff'),
    Lilac: pal('#46286e #7650ac #a682d8 #ccb2f0 #f0e4ff'),
    Peach: pal('#6a3428 #b4644a #e8946e #ffbe98 #ffe8d4'),
  };
  const STEEL = pal('#161628 #34364e #5e6078 #9a96a6 #d6ccc8');
  const WALL = pal('#180c14 #2a1418 #3e2020 #563020 #74442a');
  const SHIRTS = [pal('#0e3a3c #1a6a64 #2ea08c'), pal('#3a1a4a #643480 #9458b4'), pal('#4a3410 #8a6218 #c8962a'), pal('#14284a #24467e #3c6cb0'), pal('#3a1216 #7a2228 #b43a36')];
  const TROUS = [pal('#141a30 #22304e'), pal('#2a1a1a #48302a'), pal('#1a2a22 #2a4436')];
  const COOK = K.spr([
    '..CCCCCC..', '.CCCCCCCC.', '.HffffffH.', '.HfeffefH.', '.ffffffff.', '..ffmmff..', '...ffff...', '....ss....',
    '.TTTTTTTT.', 'TTTTAATTTT', 'TTTAAAATTT', 'TTTAAAATTT', 'TTTAAAATTT', 'TTTAAAATTT', 'TTTAAAATTT', 'TTTAAAATTT', 'TTTAAAATTT',
  ]);
  const KID_S = K.spr([
    '...HHHH....', '..HHHHHHH..', '.HHHHHHHHH.', '.HffHHHHHHH', 'ffefHHHHHH.', 'fffffHHHHH.', '.ffffffHH..', '.fmffff....',
    '..ffff.....', '...ss......', '..TTTTTT...', '.TTTTTTTT..', '.TTTTTTTT..', '.TTTTTTTT..', '.TTTTTTTT..', '.TTTTTTTT..',
    '..TTTTTTT..', '..LLLLLL...', '..LLLLLL...', '..LL..LL...', '..LL..LL...', '..LL..LL...', '..LL..LL...', '.kkk.kkk...',
  ]);
  const PUP_S = K.spr([
    '.ee.....', 'efff....', 'ffkf....', '.ffff..t', '..ffffft', '..fffff.', '..ff.ff.', '..f...f.',
  ]);
  const BAG_S = K.spr(['..tt..', '..tt..', '.bbbb.', 'bFFFFb', 'bFFFGb', 'bFFFFb', 'bFFFFb', 'bFFFFb', '.bbbb.']);

  function cloud(L, cx, cy, r, lumps, F, spin, mode = 0, F2 = null, F3 = null) {
    const { n, d } = L, cs = Math.cos(spin), sn = Math.sin(spin);
    for (let y = Math.max(0, Math.floor(cy - r * 1.25)); y <= Math.min(n - 1, Math.ceil(cy + r * 1.25)); y++) {
      for (let x = Math.max(0, Math.floor(cx - r * 1.3)); x <= Math.min(n - 1, Math.ceil(cx + r * 1.3)); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        let best = -9;
        for (const b of lumps) {
          const ex = dx - b[0] * r, ey = dy - b[1] * r, rr = b[2] * r;
          if (ex * ex + ey * ey < rr * rr) best = Math.max(best, (-ex * 0.45 - ey) / rr);
        }
        if (best === -9) continue;
        let k = best > 0.55 ? 4 : best > 0.1 ? 3 : best > -0.45 ? 2 : 1;
        const lx = dx * cs - dy * sn, ly = dx * sn + dy * cs;
        if (k < 4 && K.hash(Math.round(lx * 0.8), Math.round(ly * 1.6), 77) > 0.8) k++;
        let palUse = F;
        if (mode === 1 && F2) palUse = Math.sin(lx * 0.45 + ly * 0.25) > 0 ? F : F2;
        else if (mode === 2 && F2 && F3) palUse = dy < -r * 0.22 ? F3 : dy < r * 0.22 ? F : F2;
        d[y * n + x] = palUse[k];
      }
    }
  }

  // Candy Floss Legendary palettes
  const NEB_PAL = {
    'Orion Rose': [pal('#3a1044 #7e2474 #c8489c #f688c6 #ffe4f6'), pal('#1c184c #384492 #6482d4 #9ec2f8 #e4f4ff')],
    'Veil Cyan': [pal('#0e244c #1c5488 #3496c4 #70d4ee #dcfeff'), pal('#2a124e #5a288c #9452c8 #cc92f4 #f2dcff')],
    'Solar Gold': [pal('#4a1c14 #94441c #dc822a #f8c456 #fff2bc'), pal('#2c1042 #64267a #a64ca8 #de8ad2 #fce0f6')],
  };
  const ORB_PLANET = {
    'Terra Horizon': pal('#081a44 #10387c #1e6cc4 #58b4f4 #c8f2ff'),
    'Crimson Exoplanet': pal('#340c10 #6e1c1a #b63e24 #f07e3e #ffdca4'),
    'Ice Giant': pal('#181448 #342c86 #5c54c8 #9698f4 #dff0ff'),
  };
  const ORB_PLASMA = {
    'Ion Cyan': [pal('#082844 #126498 #24b8ea #7eeeff #e8ffff'), pal('#18144a #3c2e9c #7c62f0 #c2b0ff #f4eeff')],
    'Solar Plasma': [pal('#461a06 #9a3e0e #ee821c #ffc84c #fff6c2'), pal('#0a2844 #186292 #30b2e2 #86e6ff #e4fcff')],
    'Quantum Violet': [pal('#3a0a3c #84187e #da3cc2 #ff8ce8 #ffe8fb'), pal('#082844 #146498 #2cc4ee #88f0ff #e6ffff')],
  };
  const SAK_BLOS = {
    'Pink Sakura': pal('#541c3c #9c3a6c #dc6e9e #f8a8c8 #ffe6f0'),
    'White Yoshino': pal('#4a3c56 #867696 #bfb2cc #e4dcec #faf6ff'),
    'Golden Wisteria': pal('#4e2a14 #945622 #d89238 #f6c66a #fff0be'),
  };
  const SAK_LANT = {
    'Crimson Paper': pal('#3a0c18 #7c1828 #c6323c #f46e64 #ffd4b8'),
    'Amber Glow': pal('#3c1a0a #843e12 #d27c1e #fcc04e #fff2b8'),
    'Sunset Gradient': pal('#3e1230 #882854 #d4526c #fa9684 #ffe2c4'),
  };

  function makeCandyFlossLeg(leg, g) {
    const { n, d } = g, R = leg.R;
    const seed = R.int(1, 9999);
    const SX = 15, BX = 26, RIM = 30, CX0 = 37;
    const STAR = stencil(4, 3), L = K.layer(n);
    const lumps = c => [[0, 0, 0.8], ...Array.from({ length: 6 }, (_, k) => [Math.cos(k * 1.05 + K.hash(c, k, seed)) * 0.56, Math.sin(k * 1.05 + K.hash(c, k, seed)) * 0.44 - 0.08, 0.44 + K.hash(c, k + 9, seed) * 0.22])];
    const PER = 12;
    let c0 = 0, cyc = 0, lastT = -1, puffBoost = 0, spinAng = 0, tapSeq = 0;
    const motes = [];

    // ---- Legendary 0: Cosmic Nebula
    if (leg.id === 0) {
      const nebK = T(g, 'Nebula', R.pick(['Orion Rose', 'Veil Cyan', 'Solar Gold']));
      const cosK = T(g, 'Cosmos', R.pick(['Ringed Planet', 'Crescent Moon', 'Comet Shower']));
      const canK = T(g, 'Canopy', R.pick(['Star Arch', 'Brass Dome', 'Floating Runes']));
      const [NA, NB] = NEB_PAL[nebK];
      const SPACE = pal('#060516 #0b0a26 #14123a #1f1b52 #2e266c');
      const BRASS = pal('#2c1a0a #643e16 #a67026 #e0ad44 #fce08c');
      const INK = hx('#0c081c');
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, 38, SPACE);
      // Starfield
      for (let k = 0; k < 42; k++) {
        const sx = K.hash(k, 1, seed) * n | 0, sy = K.hash(k, 2, seed) * 35 | 0;
        bg[sy * n + sx] = K.hash(k, 3, seed) > 0.7 ? NB[4] : SPACE[4];
      }
      // Distinct celestial background body
      if (cosK === 'Ringed Planet') {
        disc(B, 39, 13, 5, NA[2]); disc(B, 38, 12, 3.8, NA[3]);
        for (let dx = -9; dx <= 9; dx++) set(B, 39 + dx, 13 + Math.round(dx * 0.28), BRASS[3]);
      } else if (cosK === 'Crescent Moon') {
        drawMoon(B, 38, 13, 6, true, BRASS[4], SPACE[1]);
      } else {
        for (let c = 0; c < 3; c++) {
          const cx0 = 8 + c * 15, cy0 = 7 + (c & 1) * 5;
          line(B, cx0, cy0, cx0 + 7, cy0 - 3, NB[2]); set(B, cx0, cy0, NB[4]);
        }
      }
      // Top canopy arch/dome/runes
      if (canK === 'Star Arch') {
        for (let x = 0; x < n; x++) {
          const ay = Math.round(9 - 6 * Math.sin(Math.PI * x / (n - 1)));
          for (let y = 0; y <= ay; y++) bg[y * n + x] = y === ay ? BRASS[3] : SPACE[0];
        }
      } else if (canK === 'Brass Dome') {
        for (let x = 0; x < n; x++) {
          const ay = Math.round(4 + 3 * Math.cos((x - 25) / 14));
          for (let y = 0; y <= ay; y++) bg[y * n + x] = y === ay ? BRASS[4] : ((x % 6 === 0) ? BRASS[2] : BRASS[1]);
        }
      } else {
        for (let x = 4; x < n - 4; x += 8) { set(B, x, 4, BRASS[4]); set(B, x - 1, 5, NA[3]); set(B, x + 1, 5, NA[3]); set(B, x, 6, BRASS[3]); }
      }
      // Observatory balcony counter
      for (let x = 0; x < n; x++) {
        bg[37 * n + x] = BRASS[3]; bg[38 * n + x] = BRASS[1];
        for (let y = 39; y < n; y++) bg[y * n + x] = (x % 8 === 0) ? BRASS[1] : SPACE[1];
      }

      return (t, dt) => {
        if (t < lastT) { c0 = t; cyc = 0; puffBoost = 0; motes.length = 0; }
        lastT = t;
        let p = t - c0; while (p >= PER) { c0 += PER; cyc++; p -= PER; puffBoost = 0; }
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          for (let q = 0; q < 7; q++) motes.push({ x: tx, y: ty, vx: (K.hash(tapSeq, q, 11) - 0.5) * 20, vy: -8 - K.hash(tapSeq, q, 19) * 12, t0: t, c: q & 1 ? NA[4] : NB[4] });
          if (p < 6.4) puffBoost = Math.min(3.4, puffBoost + 1.4);
          else if (p < 10.5) c0 = t - 10.5;
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          puffBoost = Math.min(3.6, puffBoost + (dt || 0.08) * 3.8);
          spinAng += (dt || 0.08) * 11;
          motes.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(Math.floor(t * 24), 2, 5) - 0.5) * 8, vy: -7, t0: t, c: NA[4] });
        } else {
          puffBoost = Math.max(0, puffBoost - (dt || 0.08) * 0.4);
        }
        p = t - c0;
        d.set(bg);

        // Twinkling cosmos stars
        for (let k = 0; k < 8; k++) {
          const sx = (K.hash(k, 7, seed) * n) | 0, sy = 4 + ((K.hash(k, 8, seed) * 22) | 0);
          if (((Math.floor(t * 3) + k) % 3) === 0) set(g, sx, sy, NA[4]);
        }

        const build = p < 7 || dragging;
        const grow = smooth(0.3, 5.2, p);
        const r = clamp((build ? 2.0 + 5.8 * grow : 7.8) + puffBoost, 2, 10.6);
        const spin = t * 5 + spinAng;
        const kTop = 25;
        let kx = CX0;
        if (!dragging && p < 1) kx = CX0 + Math.round(15 * (1 - smooth(0, 1, p)));
        if (!dragging && p > 10.5) kx = CX0 + Math.round(15 * smooth(10.5, 12, p));
        const kHand = [kx, kTop + 10];
        let fx, fy, holder;
        if (dragging) {
          fx = clamp(BX + (g.input.x * n - BX) * 0.45, BX - 6, BX + 6);
          fy = clamp(RIM - 2 - r * 0.55 + (g.input.y * n - 24) * 0.3, 14, RIM - 2);
          holder = 'cook';
        } else if (build) {
          fx = BX + 2.5 * Math.cos(spin * 0.6); fy = RIM - 1 - r * 0.55 + 0.6 * Math.sin(spin * 0.6); holder = 'cook';
        } else if (p < 8.5) {
          const k = smooth(7, 8.5, p), ex = kHand[0] - 5, ey = kHand[1] - 8;
          fx = BX + (ex - BX) * k; fy = (RIM - 1 - 7.8 * 0.55) + (ey - (RIM - 1 - 7.8 * 0.55)) * k - 3 * Math.sin(Math.PI * k);
          holder = k < 0.75 ? 'cook' : 'kid';
        } else { fx = kHand[0] - 5; fy = kHand[1] - 8; holder = 'kid'; }
        const cookHand = holder === 'cook' ? [fx - 7, fy + 3] : [SX + 6, 27];

        // Hooded star-weaver
        K.blit(L, COOK, SX - 5, 13, (ch, q, rr) => {
          switch (String.fromCharCode(ch)) {
            case 'C': case 'H': return SPACE[3]; case 'f': return SPACE[1]; case 'e': return BRASS[4];
            case 'm': case 's': return SPACE[0]; case 'T': return SPACE[2]; case 'A': return BRASS[rr < 11 ? 3 : 2];
          }
          return 0;
        });
        line(L, SX + 4, 22, cookHand[0], cookHand[1], (x, y) => { set(L, x, y, SPACE[3]); set(L, x, y + 1, SPACE[2]); });
        K.commit(g, L, INK);

        // Brass astrolabe bowl + orbital rings
        for (let x = BX - 10; x <= BX + 10; x++) {
          const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
          for (let y = RIM - h; y <= RIM + h; y++) set(g, x, y, y === RIM - h ? BRASS[3] : SPACE[0]);
        }
        for (let k = 0; k < 3; k++) {
          const a0 = t * 6 + k * TAU / 3;
          for (let q = 0; q < 5; q++) { const a = a0 - q * 0.16; set(g, BX + 8 * Math.cos(a), RIM + 1.5 * Math.sin(a), NB[q < 2 ? 4 : 2]); }
        }
        // Golden wand + glowing swirling nebula cloud
        const hold = holder === 'cook' ? cookHand : [kHand[0] - 1, kHand[1]];
        line(g, hold[0] + 1, hold[1], fx, fy, BRASS[4]);
        cloud(L, fx, fy, r, lumps(cyc), NA, build ? spin : 0.6, 1, NB);
        K.commit(g, L, NA[0]);
        glowAt(g, STAR, fx, fy, NA[3], 0.24);
        // Micro-stars inside nebula
        for (let q = 0; q < 5; q++) {
          const ang = t * 1.6 + q * 1.3, rr = r * (0.25 + (q % 3) * 0.24);
          set(g, fx + Math.cos(ang) * rr, fy + Math.sin(ang) * rr * 0.75, hx('#ffffff'));
        }
        // Near astrolabe rim & pedestal
        for (let x = BX - 10; x <= BX + 10; x++) {
          const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
          set(g, x, RIM + h, BRASS[4]);
          for (let y = RIM + h + 1; y < 36; y++) {
            const w = 10.5 - (y - RIM) * 0.45, nx = (x + 0.5 - BX) / w; if (Math.abs(nx) > 1) continue;
            set(g, x, y, nx < -0.45 ? BRASS[3] : nx < 0.25 ? BRASS[2] : BRASS[1]);
          }
        }
        // Stargazer child silhouette rim-lit by nebula
        if (kx < n) {
          K.blit(L, KID_S, kx, kTop, (ch, q, rr) => {
            switch (String.fromCharCode(ch)) {
              case 'H': return q < 3 ? NA[3] : SPACE[2]; case 'f': return q < 2 && rr < 6 ? NB[4] : q < 4 ? NA[3] : SPACE[2]; case 'e': return BRASS[4];
              case 'm': case 's': return SPACE[1]; case 'T': return q < 3 ? NA[2] : SPACE[2]; case 'L': return SPACE[1]; case 'k': return INK;
            }
            return 0;
          });
          const hand = holder === 'kid' ? kHand : [kx - 1, kTop + 14];
          line(L, kx + 3, kTop + 11, hand[0], hand[1], (x, y) => { set(L, x, y, NA[2]); set(L, x + 1, y, SPACE[2]); });
          K.commit(g, L, INK);
        }
        for (let i = motes.length - 1; i >= 0; i--) {
          const m = motes[i], age = t - m.t0;
          if (age > 1.0 || age < 0) { motes.splice(i, 1); continue; }
          spark(g, m.x + m.vx * age, m.y + m.vy * age, hx('#ffffff'), m.c);
        }
      };
    }

    // ---- Legendary 1: Zero-G Spinner (Futuristic · Orbital Space Station Bay)
    if (leg.id === 1) {
      const plK = T(g, 'Planet', R.pick(['Terra Horizon', 'Crimson Exoplanet', 'Ice Giant']));
      const plsK = T(g, 'Plasma', R.pick(['Ion Cyan', 'Solar Plasma', 'Quantum Violet']));
      const bayK = T(g, 'Bay', R.pick(['Observation Deck', 'Docking Airlock', 'Holo Telemetry']));
      const PL = ORB_PLANET[plK], [PA, PB] = ORB_PLASMA[plsK];
      const TI = pal('#0a0e1a #182034 #303c56 #5c6c8c #9cb0cc #dce8f6');
      const SPACE = pal('#040614 #070b20 #0c1230');
      const INK = hx('#060914'), SPEC = hx('#ffffff');
      const bg = new Uint32Array(n * n), B = { n, d: bg };

      // Deep space outside panoramic pressurized viewport (y = 6..36, x = 2..47)
      K.bands(B, 0, 38, [SPACE[0], SPACE[0], SPACE[1], SPACE[2]]);
      for (let k = 0; k < 46; k++) {
        const sx = 2 + ((K.hash(k, 1, seed) * 45) | 0), sy = 6 + ((K.hash(k, 2, seed) * 20) | 0);
        bg[sy * n + sx] = K.hash(k, 3, seed) > 0.72 ? SPEC : TI[4];
      }
      // Ice Giant planetary ring behind limb
      if (plK === 'Ice Giant') {
        for (let x = 2; x < n - 2; x++) {
          const ry = Math.round(23 - (x - 25) * 0.24);
          set(B, x, ry, PL[4]); set(B, x, ry + 1, PL[3]);
        }
      } else if (plK === 'Crimson Exoplanet') {
        // Orbiting cratered moon above crimson horizon
        disc(B, 39, 12, 3.6, TI[4]); disc(B, 38, 11, 2.5, TI[5]); set(B, 40, 13, TI[2]);
      }
      // Curved planetary limb arching across the panoramic viewport!
      const pCx = 27, pCy = 61, pR = 38.5;
      for (let y = 18; y < 37; y++) {
        for (let x = 2; x < n - 2; x++) {
          const dist = Math.hypot(x + 0.5 - pCx, y + 0.5 - pCy);
          if (dist > pR + 2.2) continue;
          if (dist > pR + 0.7) { bg[y * n + x] = mix(bg[y * n + x], PL[3], 0.45); continue; }
          if (dist > pR - 0.8) { bg[y * n + x] = PL[4]; continue; }
          if (dist > pR - 2.3) { bg[y * n + x] = PL[3]; continue; }
          const lat = (dist - (pR - 14)) * 0.35 + Math.sin(x * 0.22 + seed) * 0.7;
          const darkSide = (x - pCx) * 0.03 + (y - 26) * 0.05;
          let idx = darkSide > 0.55 ? 0 : darkSide > 0.15 ? 1 : 2;
          if (plK === 'Terra Horizon' && Math.sin(x * 0.35 + y * 0.5) > 0.72 && darkSide < 0.35) bg[y * n + x] = TI[5];
          else if (plK === 'Ice Giant' && (Math.floor(lat * 2) & 1) === 0 && idx > 0) bg[y * n + x] = PL[Math.min(3, idx + 1)];
          else bg[y * n + x] = PL[idx];
        }
      }
      // Subtle diagonal armored-glass reflection glare across viewport
      for (let y = 7; y < 22; y++) {
        const gx = 7 + (y - 7);
        if (gx < 22) bg[y * n + gx] = mix(bg[y * n + gx], TI[5], 0.16);
        if (gx + 2 < 24) bg[y * n + gx + 2] = mix(bg[y * n + gx + 2], TI[4], 0.12);
      }
      // Bay-specific viewport features
      if (bayK === 'Observation Deck') {
        // Drifting solar-array orbital satellite in upper-left space
        rect(B, 7, 10, 4, 2, TI[4]); set(B, 8, 10, SPEC);
        rect(B, 3, 10, 3, 2, PL[2]); rect(B, 12, 10, 3, 2, PL[2]);
        set(B, 9, 9, PA[4]);
      } else if (bayK === 'Docking Airlock') {
        // Docked shuttle silhouette outside right viewport + heavy bulkhead truss
        rect(B, 36, 11, 8, 3, TI[3]); rect(B, 38, 10, 5, 1, TI[5]); set(B, 35, 12, PA[4]);
        for (let y = 6; y < 37; y++) {
          bg[y * n + 3] = (y & 2) ? PA[3] : TI[1];
          bg[y * n + 46] = (y & 2) ? PA[3] : TI[1];
        }
      } else {
        // Holo Telemetry curved HUD arcs & altitude ticks on viewport glass
        for (let a = -12; a <= 12; a++) {
          const hx0 = Math.round(25 + a * 1.4), hy0 = Math.round(13 + (a * a) * 0.025);
          if ((a & 1) === 0) set(B, hx0, hy0, mix(bg[hy0 * n + hx0], PA[3], 0.6));
        }
        for (let y = 9; y < 24; y += 3) { set(B, 5, y, PA[3]); set(B, 44, y, PA[3]); }
      }

      // Pressurized titanium orbital station bulkhead frame
      for (let y = 0; y < 6; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y === 5 ? TI[4] : y === 4 ? TI[2] : (x % 10 === 0 ? TI[0] : TI[1]);
      }
      // Glowing cabin ceiling light strips
      rect(B, 7, 2, 11, 2, PA[3]); rect(B, 8, 2, 9, 1, PA[4]);
      rect(B, 32, 2, 11, 2, PA[3]); rect(B, 33, 2, 9, 1, PA[4]);
      // Heavy chamfered armored viewport corners (spaceship bay silhouette!)
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 6 - i; j++) {
          const col = (j === 5 - i) ? TI[4] : TI[2];
          bg[(6 + i) * n + (2 + j)] = col;
          bg[(6 + i) * n + (n - 3 - j)] = col;
        }
      }
      // Left & right titanium bulkhead columns
      for (let y = 6; y < n; y++) {
        bg[y * n] = TI[0]; bg[y * n + 1] = TI[2]; bg[y * n + 2] = TI[4];
        bg[y * n + n - 3] = TI[3]; bg[y * n + n - 2] = TI[2]; bg[y * n + n - 1] = TI[0];
      }
      // Pressurized station control deck console (y >= 37)
      for (let x = 0; x < n; x++) {
        bg[37 * n + x] = TI[5]; bg[38 * n + x] = TI[3];
        for (let y = 39; y < n; y++) bg[y * n + x] = (x % 12 === 0 || y === 39) ? TI[0] : TI[1];
      }
      // Recessed glowing holographic telemetry panels in lower console
      rect(B, 4, 41, 13, 6, SPACE[0]); rect(B, 4, 41, 13, 1, TI[3]);
      rect(B, 21, 41, 12, 6, SPACE[0]); rect(B, 21, 41, 12, 1, TI[3]);
      for (let x = 5; x < 16; x++) set(B, x, 44 + Math.round(Math.sin(x * 0.9)), PA[3]);

      return (t, dt) => {
        if (t < lastT) { c0 = t; cyc = 0; puffBoost = 0; motes.length = 0; }
        lastT = t;
        let p = t - c0; while (p >= PER) { c0 += PER; cyc++; p -= PER; puffBoost = 0; }
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          for (let q = 0; q < 8; q++) {
            motes.push({ x: tx, y: ty, vx: (K.hash(tapSeq, q, 21) - 0.5) * 22, vy: -8 - K.hash(tapSeq, q, 27) * 12, t0: t, c: (q & 1) ? PA[4] : PB[4] });
          }
          if (p < 6.4) puffBoost = Math.min(3.5, puffBoost + 1.5);
          else if (p < 10.5) c0 = t - 10.5;
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          puffBoost = Math.min(3.6, puffBoost + (dt || 0.08) * 3.8); spinAng += (dt || 0.08) * 12;
          motes.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(Math.floor(t * 24), 3, 9) - 0.5) * 9, vy: -7, t0: t, c: PA[4] });
        } else { puffBoost = Math.max(0, puffBoost - (dt || 0.08) * 0.4); }
        p = t - c0;
        d.set(bg);

        // Live blinking station telemetry bars & orbital beacon
        const tick = Math.floor(t * 4);
        for (let b = 0; b < 5; b++) {
          const bh = 1 + ((tick + b * 2) % 4);
          rect(g, 22 + b * 2, 46 - bh, 1, bh, (b & 1) ? PA[4] : PB[3]);
        }
        set(g, 19, 43, (tick & 1) ? PA[4] : PA[1]);
        set(g, 19, 45, (tick & 2) ? PB[4] : PB[1]);
        // Twinkling space stars in viewport
        for (let k = 0; k < 6; k++) {
          if (((tick + k) % 3) === 0) set(g, 4 + ((K.hash(k, 8, seed) * 41) | 0), 7 + ((K.hash(k, 9, seed) * 13) | 0), PA[4]);
        }

        const build = p < 7 || dragging, grow = smooth(0.3, 5.2, p);
        const r = clamp((build ? 2.0 + 5.8 * grow : 7.8) + puffBoost, 2, 10.6);
        const spin = t * 5.5 + spinAng;
        const kTop = 25;
        let kx = CX0;
        if (!dragging && p < 1) kx = CX0 + Math.round(15 * (1 - smooth(0, 1, p)));
        if (!dragging && p > 10.5) kx = CX0 + Math.round(15 * smooth(10.5, 12, p));
        const kHand = [kx, kTop + 10];
        let fx, fy, holder;
        if (dragging) {
          fx = clamp(BX + (g.input.x * n - BX) * 0.45, BX - 6, BX + 6);
          fy = clamp(RIM - 2 - r * 0.55 + (g.input.y * n - 24) * 0.3, 14, RIM - 2);
          holder = 'cook';
        } else if (build) {
          fx = BX + 2.5 * Math.cos(spin * 0.6); fy = RIM - 1 - r * 0.55 + 0.6 * Math.sin(spin * 0.6); holder = 'cook';
        } else if (p < 8.5) {
          const k = smooth(7, 8.5, p), ex = kHand[0] - 5, ey = kHand[1] - 8;
          fx = BX + (ex - BX) * k; fy = (RIM - 1 - 7.8 * 0.55) + (ey - (RIM - 1 - 7.8 * 0.55)) * k - 3 * Math.sin(Math.PI * k);
          holder = k < 0.75 ? 'cook' : 'kid';
        } else { fx = kHand[0] - 5; fy = kHand[1] - 8; holder = 'kid'; }
        const cookHand = holder === 'cook' ? [fx - 7, fy + 3] : [SX + 6, 27];

        // Pressurized EVA space-suit technician with glossy reflective visor
        K.blit(L, COOK, SX - 5, 13, (ch, q, rr) => {
          switch (String.fromCharCode(ch)) {
            case 'C': return rr === 0 ? SPEC : TI[5];
            case 'H': return TI[4];
            case 'f': return rr === 2 && q < 4 ? SPEC : rr < 5 ? PA[3] : PA[1];
            case 'e': return PA[4];
            case 'm': return TI[3];
            case 's': return TI[2];
            case 'T': return TI[rr < 10 ? 5 : 4];
            case 'A': return rr === 10 || rr === 11 ? PA[3] : TI[3];
          }
          return 0;
        });
        line(L, SX + 4, 22, cookHand[0], cookHand[1], (x, y) => { set(L, x, y, TI[5]); set(L, x, y + 1, TI[3]); });
        K.commit(g, L, INK);

        // Zero-G magnetic titanium containment emitter ring (back rim)
        for (let x = BX - 10; x <= BX + 10; x++) {
          const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
          for (let y = RIM - h; y <= RIM + h; y++) set(g, x, y, y === RIM - h ? TI[4] : SPACE[0]);
        }
        // Fast-orbiting ionized plasma arc beads inside containment ring
        for (let k = 0; k < 3; k++) {
          const a0 = t * 7.5 + spinAng + k * TAU / 3;
          for (let q = 0; q < 5; q++) {
            const a = a0 - q * 0.16;
            set(g, BX + 8 * Math.cos(a), RIM + 1.4 * Math.sin(a), q === 0 ? SPEC : PA[q < 3 ? 4 : 2]);
          }
        }
        // Illuminated magnetic wand + glowing zero-G ionized plasma cloud
        const hold = holder === 'cook' ? cookHand : [kHand[0] - 1, kHand[1]];
        line(g, hold[0] + 1, hold[1], fx, fy, (x, y) => { set(g, x, y, TI[5]); set(g, x, y + 1, PA[3]); });
        cloud(L, fx, fy, r, lumps(cyc), PA, build ? spin : 0.6, 1, PB);
        K.commit(g, L, PA[0]);
        glowAt(g, STAR, fx, fy, PA[3], 0.25);
        // Floating zero-G plasma globules orbiting the spun cloud
        for (let q = 0; q < 4; q++) {
          const ang = t * 2.4 + q * 1.57, rr = r + 1.6 + Math.sin(t * 3 + q) * 0.8;
          set(g, fx + Math.cos(ang) * rr, fy + Math.sin(ang) * rr * 0.78, (q & 1) ? SPEC : PB[4]);
        }
        // Front titanium containment housing & glowing status band
        for (let x = BX - 10; x <= BX + 10; x++) {
          const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
          set(g, x, RIM + h, PA[4]);
          for (let y = RIM + h + 1; y < 36; y++) {
            const w = 10.5 - (y - RIM) * 0.45, nx = (x + 0.5 - BX) / w; if (Math.abs(nx) > 1) continue;
            set(g, x, y, y === RIM + h + 2 ? PA[3] : nx < -0.45 ? TI[5] : nx < 0.25 ? TI[3] : TI[1]);
          }
        }
        // Bubble-helmeted space-colony kid
        if (kx < n) {
          K.blit(L, KID_S, kx, kTop, (ch, q, rr) => {
            switch (String.fromCharCode(ch)) {
              case 'H': return rr < 2 ? HAIRS[3][1] : HAIRS[3][0];
              case 'f': return rr < 5 ? SKINS[0][3] : SKINS[0][2];
              case 'e': return INK;
              case 'm': case 's': return TI[4];
              case 'T': return rr < 12 ? PB[3] : PB[2];
              case 'L': return TI[3];
              case 'k': return TI[1];
            }
            return 0;
          });
          // Clean rounded glass space-helmet bubble around head with crisp specular glint
          for (let a = 0; a < 24; a++) {
            const th = a * TAU / 24;
            const hx0 = Math.round(kx + 4.5 + Math.cos(th) * 5.2), hy0 = Math.round(kTop + 4.2 + Math.sin(th) * 4.8);
            set(L, hx0, hy0, (a === 13 || a === 14) ? SPEC : TI[4]);
          }
          const hand = holder === 'kid' ? kHand : [kx - 1, kTop + 14];
          line(L, kx + 3, kTop + 11, hand[0], hand[1], (x, y) => { set(L, x, y, TI[5]); set(L, x + 1, y, PB[3]); });
          K.commit(g, L, INK);
        }
        for (let i = motes.length - 1; i >= 0; i--) {
          const m = motes[i], age = t - m.t0;
          if (age > 0.95 || age < 0) { motes.splice(i, 1); continue; }
          spark(g, m.x + m.vx * age, m.y + m.vy * age, SPEC, m.c);
        }
      };
    }

    // ---- Legendary 2: Sakura Lantern
    const blK = T(g, 'Blossom', R.pick(['Pink Sakura', 'White Yoshino', 'Golden Wisteria']));
    const lnK = T(g, 'Lanterns', R.pick(['Crimson Paper', 'Amber Glow', 'Sunset Gradient']));
    const bkK = T(g, 'Backdrop', R.pick(['Shoji Screen', 'Torii Silhouette', 'Moonlit Bridge']));
    const BL = SAK_BLOS[blK], LN = SAK_LANT[lnK];
    const NSKY = pal('#0c081c #16102e #241944 #38245a #50306c');
    const WOOD = pal('#180c0e #321818 #522822 #763e2e');
    const INK = hx('#160a14');
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    K.bands(B, 0, 38, NSKY);
    if (bkK === 'Shoji Screen') {
      for (let y = 10; y < 37; y++) for (let x = 3; x < n - 3; x++) {
        const grid = (x % 7 === 0) || (y % 6 === 0);
        bg[y * n + x] = grid ? WOOD[1] : mix(LN[3], hx('#ffe8c4'), y < 22 ? 0.55 : 0.25);
      }
    } else if (bkK === 'Torii Silhouette') {
      drawMoon(B, 25, 16, 5.5, false, hx('#fff0d2'), NSKY[1]);
      rect(B, 14, 14, 22, 2, LN[1]); rect(B, 16, 18, 18, 2, LN[1]);
      rect(B, 18, 16, 2, 19, LN[0]); rect(B, 30, 16, 2, 19, LN[0]);
    } else {
      drawMoon(B, 25, 13, 6, false, hx('#ffe8c8'), NSKY[1]);
      for (let x = 2; x < n - 2; x++) {
        const by = 28 - Math.round(4 * Math.sin(Math.PI * x / n));
        set(B, x, by, WOOD[1]); set(B, x, by + 1, WOOD[0]); set(B, x, by + 2, WOOD[0]);
      }
    }
    // Timber matsuri eaves + overhanging gnarled sakura branch
    rect(B, 0, 0, n, 5, WOOD[0]); rect(B, 0, 5, n, 2, WOOD[2]);
    line(B, 0, 7, 19, 11, WOOD[1]); line(B, n - 1, 6, 30, 11, WOOD[1]);
    for (const [bx, by, br] of [[4, 7, 4], [11, 9, 3.5], [18, 10, 3], [32, 10, 3], [39, 8, 4], [46, 7, 4]]) {
      disc(B, bx, by, br, BL[2]); disc(B, bx - 1, by - 1, br * 0.6, BL[4]);
    }
    // Bamboo-trimmed festival counter
    for (let x = 0; x < n; x++) {
      bg[37 * n + x] = WOOD[3]; bg[38 * n + x] = WOOD[1];
      for (let y = 39; y < n; y++) bg[y * n + x] = (x % 6 === 0) ? WOOD[0] : (y < 42 ? LN[1] : WOOD[1]);
    }
    const lantX = [8, 21, 34, 43];

    return (t, dt) => {
      if (t < lastT) { c0 = t; cyc = 0; puffBoost = 0; motes.length = 0; }
      lastT = t;
      let p = t - c0; while (p >= PER) { c0 += PER; cyc++; p -= PER; puffBoost = 0; }
      for (const tp of g.input.taps()) {
        tapSeq++;
        const tx = tp.x * n, ty = tp.y * n;
        for (let q = 0; q < 8; q++) motes.push({ x: tx, y: ty, vx: (K.hash(tapSeq, q, 31) - 0.5) * 20, vy: -7 - K.hash(tapSeq, q, 37) * 11, t0: t });
        if (p < 6.4) puffBoost = Math.min(3.4, puffBoost + 1.4);
        else if (p < 10.5) c0 = t - 10.5;
      }
      const dragging = g.input.down && g.input.inside;
      if (dragging) {
        puffBoost = Math.min(3.6, puffBoost + (dt || 0.08) * 3.8); spinAng += (dt || 0.08) * 11;
        motes.push({ x: g.input.x * n, y: g.input.y * n, vx: -4, vy: 5, t0: t });
      } else { puffBoost = Math.max(0, puffBoost - (dt || 0.08) * 0.4); }
      p = t - c0;
      d.set(bg);

      // Swaying glowing paper chōchin lanterns
      lantX.forEach((lx, k) => {
        const sw = Math.round(Math.sin(t * 2 + k * 1.4));
        const x = lx + sw, y = 9 + (k & 1);
        set(g, x, y - 2, WOOD[0]); set(g, x, y - 1, WOOD[0]);
        rect(g, x - 2, y, 5, 5, LN[2]); rect(g, x - 1, y + 1, 3, 3, LN[3]); set(g, x, y + 2, LN[4]);
        rect(g, x - 1, y - 1, 3, 1, WOOD[0]); rect(g, x - 1, y + 5, 3, 1, WOOD[0]);
        glowAt(g, STAR, x, y + 2, LN[3], 0.22);
      });

      const build = p < 7 || dragging, grow = smooth(0.3, 5.2, p);
      const r = clamp((build ? 2.0 + 5.8 * grow : 7.8) + puffBoost, 2, 10.5);
      const spin = t * 5 + spinAng;
      const kTop = 25;
      let kx = CX0;
      if (!dragging && p < 1) kx = CX0 + Math.round(15 * (1 - smooth(0, 1, p)));
      if (!dragging && p > 10.5) kx = CX0 + Math.round(15 * smooth(10.5, 12, p));
      const kHand = [kx, kTop + 10];
      let fx, fy, holder;
      if (dragging) {
        fx = clamp(BX + (g.input.x * n - BX) * 0.45, BX - 6, BX + 6);
        fy = clamp(RIM - 2 - r * 0.55 + (g.input.y * n - 24) * 0.3, 14, RIM - 2);
        holder = 'cook';
      } else if (build) {
        fx = BX + 2.5 * Math.cos(spin * 0.6); fy = RIM - 1 - r * 0.55 + 0.6 * Math.sin(spin * 0.6); holder = 'cook';
      } else if (p < 8.5) {
        const k = smooth(7, 8.5, p), ex = kHand[0] - 5, ey = kHand[1] - 8;
        fx = BX + (ex - BX) * k; fy = (RIM - 1 - 7.8 * 0.55) + (ey - (RIM - 1 - 7.8 * 0.55)) * k - 3 * Math.sin(Math.PI * k);
        holder = k < 0.75 ? 'cook' : 'kid';
      } else { fx = kHand[0] - 5; fy = kHand[1] - 8; holder = 'kid'; }
      const cookHand = holder === 'cook' ? [fx - 7, fy + 3] : [SX + 6, 27];

      // Vendor in festival happi coat + headband
      K.blit(L, COOK, SX - 5, 13, (ch, q, rr) => {
        switch (String.fromCharCode(ch)) {
          case 'C': return rr ? BL[4] : LN[2]; case 'H': return HAIRS[3][1]; case 'f': return SKINS[2][q < 5 ? 3 : 2];
          case 's': return SKINS[2][1]; case 'e': case 'm': return INK; case 'T': return NSKY[3]; case 'A': return LN[rr < 11 ? 3 : 2];
        }
        return 0;
      });
      line(L, SX + 4, 22, cookHand[0], cookHand[1], (x, y) => { set(L, x, y, NSKY[4]); set(L, x, y + 1, NSKY[3]); });
      K.commit(g, L, INK);

      // Drum & blossom-scented cloud
      for (let x = BX - 10; x <= BX + 10; x++) {
        const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
        for (let y = RIM - h; y <= RIM + h; y++) set(g, x, y, y === RIM - h ? STEEL[3] : STEEL[0]);
      }
      const hold = holder === 'cook' ? cookHand : [kHand[0] - 1, kHand[1]];
      line(g, hold[0] + 1, hold[1], fx, fy, hx('#f0dca8'));
      cloud(L, fx, fy, r, lumps(cyc), BL, build ? spin : 0.5);
      K.commit(g, L, BL[0]);
      for (let x = BX - 10; x <= BX + 10; x++) {
        const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
        set(g, x, RIM + h, STEEL[4]);
        for (let y = RIM + h + 1; y < 36; y++) {
          const w = 10.5 - (y - RIM) * 0.45, nx = (x + 0.5 - BX) / w; if (Math.abs(nx) > 1) continue;
          set(g, x, y, nx < -0.4 ? LN[3] : nx < 0.3 ? STEEL[2] : STEEL[1]);
        }
      }
      if (kx < n) {
        K.blit(L, KID_S, kx, kTop, (ch, q, rr) => {
          switch (String.fromCharCode(ch)) {
            case 'H': return HAIRS[3][rr < 2 ? 1 : 0]; case 'f': return SKINS[2][rr < 5 ? 3 : 2]; case 'e': return INK; case 'm': case 's': return SKINS[2][1];
            case 'T': return LN[rr < 12 ? 3 : 2]; case 'L': return NSKY[2]; case 'k': return INK;
          }
          return 0;
        });
        const hand = holder === 'kid' ? kHand : [kx - 1, kTop + 14];
        line(L, kx + 3, kTop + 11, hand[0], hand[1], (x, y) => { set(L, x, y, LN[3]); set(L, x + 1, y, LN[2]); });
        K.commit(g, L, INK);
      }
      // Drifting sakura petals
      for (let q = 0; q < 14; q++) {
        const px = ((K.hash(q, 5, seed) * n - t * 4.5 + Math.sin(t * 2 + q) * 3) % n + n) % n;
        const py = ((K.hash(q, 6, seed) * n + t * (3.2 + (q % 3))) % n + n) % n;
        set(g, px, py, q & 1 ? BL[4] : BL[3]);
      }
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i], age = t - m.t0;
        if (age > 1.0 || age < 0) { motes.splice(i, 1); continue; }
        spark(g, m.x + m.vx * age, m.y + m.vy * age + 5 * age * age, BL[4], LN[3]);
      }
    };
  }

  add({
    name: 'Candy Floss', countTraits: ["Floss","Stall","Visitor","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Drag around the bowl to swirl and puff up giant floss; tap to burst sugar sparkles or hand it to the waiting child.',
    recipe: 'A fairground candy floss stall or wheeled push-cart under warm evening bulbs: the stallholder twirls a wand inside the steel drum to spin pink, blue, swirl, or rainbow floss for waiting kids, siblings, or an eager puppy. Drag around the bowl to puff up a jumbo cloud, or tap for sugar sparkles and handover. Rare 1/400 Legendaries become Cosmic Nebula, Zero-G Spinner, or Sakura Lantern.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Candy Floss', ['Cosmic Nebula', 'Zero-G Spinner', 'Sakura Lantern']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeCandyFlossLeg(leg, g);

      const flK = T(g, 'Floss', wchoose(R, g, 'Pink', [['Pink', 32], ['Blue', 22], ['Lilac', 16], ['Peach', 15], ['Swirl', 10], ['Rainbow', 5]]));
      const stallK = T(g, 'Stall', wchoose(R, g, 'Striped Booth', [['Striped Booth', 40], ['Open Cart', 34], ['Festive Tent', 26]]));
      const skyK = T(g, 'Sky', wchoose(R, g, 'Dusk', [['Dusk', 32], ['Sunset', 24], ['Twilight', 20], ['Starry Night', 16], ['Lantern Sky', 8]]));
      const visK = T(g, 'Visitor', wchoose(R, g, 'Waiting Kid', [['Waiting Kid', 44], ['Balloon Kid', 24], ['Siblings', 18], ['Puppy Pal', 14]]));
      const rf = rareOf(g, 'Candy Floss', 'Golden Cone', 'Sugar Bird');
      const E = extraOf(g, 'Candy Floss');
      const topK = T(g, 'Topping', g.home ? 'Plain' : wpick(E, [['Plain', 24], ['Star Sprinkles', 22], ['Gold Ribbon', 20], ['Berry Dust', 18], ['Swirl Glow', 16]]));
      const ctrK = T(g, 'Counter', g.home ? 'Clean' : wpick(E, [['Clean', 24], ['Jar Row', 22], ['Menu Sign', 20], ['Pinwheel', 18], ['Ticket Roll', 16]]));
      T(g, 'Rare Find', rf.label);

      const awK = g.home ? (R(), 'Pink') : R.pick(['Pink', 'Red', 'Blue', 'Mint', 'Gold']);
      const flip = g.home ? (R(), false) : R() < 0.45;
      const F = flK === 'Swirl' || flK === 'Rainbow' ? FLOSS.Pink : FLOSS[flK];
      const fMode = flK === 'Swirl' ? 1 : flK === 'Rainbow' ? 2 : 0;
      const [A, C] = AWN[awK];
      const SK = SKIES[skyK === 'Starry Night' ? 'Night' : skyK === 'Lantern Sky' ? 'Dusk' : skyK];
      const seed = R.int(1, 9999), nBags = g.home ? (R(), 4) : R.int(2, 5);
      const cookSkin = g.home ? (R(), SKINS[1]) : R.pick(SKINS), cookHair = R.pick(HAIRS), cookShirt = g.home ? (R(), SHIRTS[3]) : R.pick(SHIRTS);
      const SX = 15, BX = 26, RIM = 30, CX0 = 37, AW1 = stallK === 'Open Cart' ? 9 : 10;

      // Static background according to Stall type
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      if (stallK === 'Open Cart') {
        K.bands(B, 0, 38, SK.sky);
        drawFerris(B, 40, 22, 8, mix(SK.sky[2], SK.amb, 0.55), BULB[3]);
        // Distant fairground tent silhouette
        for (let y = 26; y < 37; y++) {
          const hw = (y - 25) * 1.1;
          for (let x = Math.max(0, Math.floor(8 - hw)); x <= Math.min(n - 1, Math.ceil(8 + hw)); x++) bg[y * n + x] = mix(SK.sky[1], SK.amb, 0.5);
        }
        if (skyK === 'Starry Night' || skyK === 'Twilight') {
          for (let k = 0; k < 20; k++) set(B, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * 20, hx('#e6eeff'));
          drawMoon(B, 7, 15, 3, true, hx('#fff0c8'), SK.sky[1]);
        }
        // Parasol canopy on slender brass poles
        for (let x = 3; x < n - 3; x++) {
          const arch = Math.round(3 * (1 - ((x - 25) / 22) ** 2));
          const k = Math.floor(x / 5), Rm = (k & 1) ? C : A;
          for (let y = 5 - arch; y <= 9; y++) bg[y * n + x] = y === 5 - arch ? Rm[1] : y === 9 ? Rm[3] : Rm[2];
        }
        for (let y = 9; y < 37; y++) { set(B, 5, y, GOLD[2]); set(B, 6, y, GOLD[1]); set(B, 43, y, GOLD[2]); set(B, 44, y, GOLD[1]); }
        // Wheeled cart counter + big spoked cart wheel on left
        for (let x = 2; x < n - 2; x++) {
          bg[37 * n + x] = C[3]; bg[38 * n + x] = C[1];
          for (let y = 39; y < n; y++) bg[y * n + x] = y === 39 ? A[0] : (x % 8 === 0 ? A[0] : A[1]);
        }
        disc(B, 9, 44, 5.2, GOLD[1]); disc(B, 9, 44, 3.8, SK.amb);
        for (let a = 0; a < 4; a++) {
          const th = a * Math.PI / 4;
          line(B, Math.round(9 - Math.cos(th) * 4), Math.round(44 - Math.sin(th) * 4), Math.round(9 + Math.cos(th) * 4), Math.round(44 + Math.sin(th) * 4), GOLD[3]);
        }
        disc(B, 9, 44, 1.2, GOLD[4]);
      } else {
        // Striped Booth or Festive Tent with visible sky strip above
        K.bands(B, 0, 7, SK.sky.slice(1));
        if (skyK === 'Starry Night' || skyK === 'Twilight') {
          for (let k = 0; k < 10; k++) set(B, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * 5, hx('#e6eeff'));
        }
        for (let y = 6; y < n; y++) for (let x = 0; x < n; x++) {
          const plank = (x % 7) === 0, lit = y < 17 ? 4 : y < 25 ? 3 : 2;
          bg[y * n + x] = plank ? WALL[lit - 2] : WALL[lit - ((x % 7) === 6 ? 1 : 0)];
        }
        K.glow(B, 25, 14, 20, hx('#ffc070'), 4, 0.16);
        if (stallK === 'Festive Tent') {
          // Peaked tent eaves + bunting
          for (let x = 0; x < n; x++) {
            const pk = Math.round(4 * Math.max(0, 1 - Math.abs(x - 24.5) / 24));
            const Rm = ((Math.floor(x / 5) & 1) ? C : A);
            for (let y = 5 - pk; y < AW1 + 1; y++) bg[y * n + x] = y === 5 - pk ? GOLD[3] : Rm[2];
          }
          set(B, 24, 0, GOLD[4]); set(B, 25, 0, GOLD[4]);
          drawBunting(B, 2, 47, AW1 + 1, 2, A[3], GOLD[3], WALL[0]);
          // Glowing coloured sugar jars on left counter corner
          for (let j = 0; j < 3; j++) {
            const jx = 3 + j * 4, jc = [FLOSS.Pink, FLOSS.Blue, FLOSS.Peach][j];
            rect(B, jx, 31, 3, 6, jc[2]); rect(B, jx, 31, 1, 5, jc[4]); rect(B, jx, 30, 3, 1, STEEL[3]);
          }
        } else {
          awning(B, 4, AW1, 3, 5, 1, A, C);
          // Rail and hanging bags of floss
          for (let x = 2; x < n - 2; x++) bg[14 * n + x] = STEEL[1];
          const bagX = [2, 31, 38, 9, 44].slice(0, nBags);
          const bagCol = [F, FLOSS.Blue, F, FLOSS.Pink, FLOSS.Peach];
          bagX.forEach((bx, k) => {
            const Fb = bagCol[(k + seed) % bagCol.length], by = 15 + (k & 1);
            K.blit(B, BAG_S, bx, by, (ch, q, rr) => {
              switch (String.fromCharCode(ch)) {
                case 't': return rr ? C[3] : STEEL[3]; case 'b': return mix(Fb[2], STEEL[4], 0.35); case 'G': return Fb[4];
                case 'F': return Fb[(q + rr) < 5 ? 4 : rr > 6 || q > 3 ? 2 : 3];
              }
              return 0;
            });
          });
        }
        for (let y = AW1 + 1; y < n; y++) { bg[y * n] = WALL[0]; bg[y * n + 1] = WALL[2]; bg[y * n + n - 2] = WALL[1]; bg[y * n + n - 1] = WALL[0]; }
        for (let x = 0; x < n; x++) {
          bg[37 * n + x] = C[3]; bg[38 * n + x] = C[1];
          for (let y = 39; y < n; y++) bg[y * n + x] = y === 39 ? A[0] : (x + 2) % 10 < 1 ? A[0] : y < 42 || y > 46 ? A[1] : mix(C[1], A[1], 0.3);
        }
      }

      const lights = bulbString(3, 46, AW1 + 2, 1.5, 5);
      const STAR = stencil(4, 3), INK = hx('#1c0c16');
      const L = K.layer(n), out = new Uint32Array(n * n);
      const lumps = c => [[0, 0, 0.8], ...Array.from({ length: 6 }, (_, k) => [Math.cos(k * 1.05 + K.hash(c, k, seed)) * 0.56, Math.sin(k * 1.05 + K.hash(c, k, seed)) * 0.44 - 0.1, 0.44 + K.hash(c, k + 9, seed) * 0.22])];
      const kidLook = c => ({
        hair: HAIRS[Math.floor(K.hash(c, 1, seed) * HAIRS.length)], skin: SKINS[Math.floor(K.hash(c, 2, seed) * SKINS.length)],
        shirt: SHIRTS[Math.floor(K.hash(c, 3, seed) * SHIRTS.length)], legs: TROUS[Math.floor(K.hash(c, 4, seed) * TROUS.length)],
        style: Math.floor(K.hash(c, 5, seed) * 3), dy: Math.floor(K.hash(c, 6, seed) * 3),
      });
      const PER = 12;
      let c0 = 0, cyc = 0, lastT = -1, puffBoost = 0, spinAng = 0, tapSeq = 0;
      const bursts = [];

      return (t, dt) => {
        if (t < lastT) { c0 = t; cyc = 0; puffBoost = 0; spinAng = 0; bursts.length = 0; }
        lastT = t;
        let p = t - c0;
        while (p >= PER) { c0 += PER; cyc++; p -= PER; puffBoost = 0; }
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          for (let q = 0; q < 7; q++) {
            bursts.push({ x: tx, y: ty, vx: (K.hash(tapSeq, q, 17) - 0.5) * 20, vy: -8 - K.hash(tapSeq, q, 23) * 12, t0: t, c: q & 1 ? BULB[4] : F[3] });
          }
          if (Math.hypot(tx - BX, ty - 26) < 15 && p < 6.0) puffBoost = Math.min(3.5, puffBoost + 1.5);
          else if (p < 6.2) c0 = t - 6.2;
          else if (p < 10.5) c0 = t - 10.5;
        }
        const dragging = g.input.down && g.input.inside;
        const ptrX = (flip ? 1 - g.input.x : g.input.x) * n, ptrY = g.input.y * n;
        if (dragging) {
          puffBoost = Math.min(3.6, puffBoost + (dt || 0.08) * 3.8);
          spinAng += (dt || 0.08) * 11;
          bursts.push({ x: ptrX, y: ptrY, vx: (K.hash(Math.floor(t * 24), 1, 7) - 0.5) * 8, vy: -6, t0: t, c: F[4] });
        } else {
          puffBoost = Math.max(0, puffBoost - (dt || 0.08) * 0.45);
        }
        p = t - c0;
        d.set(bg);

        // Floating sky lanterns on Lantern Sky
        if (skyK === 'Lantern Sky') {
          const limY = stallK === 'Open Cart' ? 28 : 6;
          for (let q = 0; q < 6; q++) {
            const lx = ((K.hash(q, 9, seed) * n + Math.sin(t + q) * 2) % n + n) % n;
            const ly = ((limY - (t * 2 + K.hash(q, 10, seed) * limY)) % limY + limY) % limY;
            set(g, lx, ly, BULB[3]); set(g, lx, ly - 1, BULB[4]);
          }
        }

        // Bulbs chase or warm paper lanterns on Festive Tent
        lights.forEach(([x, y], k) => {
          const on = ((k + Math.floor(t * 2.5)) % 4) !== 0;
          if (stallK === 'Festive Tent' && (k & 1) === 0) {
            rect(g, x - 1, y, 3, 3, on ? A[3] : A[1]); set(g, x, y + 1, on ? BULB[4] : A[2]);
            if (on) glowAt(g, STAR, x, y + 1, BULB[2], 0.16);
          } else {
            bulb(g, x, y, on);
            if (on) glowAt(g, STAR, x + 1, y + 1, BULB[2], 0.13);
          }
        });
        wire(g, 3, 46, AW1 + 2, 1.5, INK);

        const build = p < 7 || dragging, grow = smooth(0.3, 5.2, p);
        const r = clamp((build ? 1.8 + 5.7 * grow : 7.5) + puffBoost, 1.8, 10.6);
        const spin = t * 5 + spinAng;
        const kid = kidLook(cyc), kTop = 24 + kid.dy;
        let kx = CX0;
        if (!dragging && p < 1) kx = CX0 + Math.round(16 * (1 - smooth(0, 1, p)));
        if (!dragging && p > 10.5) kx = CX0 + Math.round(16 * smooth(10.5, 12, p));
        const kHand = [kx, kTop + 10];
        let fx, fy, holder;
        if (dragging) {
          fx = clamp(BX + (ptrX - BX) * 0.45, BX - 6, BX + 6);
          fy = clamp(RIM - 2 - r * 0.55 + (ptrY - 24) * 0.3, 14, RIM - 2);
          holder = 'cook';
        } else if (build) {
          fx = BX + 2.5 * Math.cos(spin * 0.6); fy = RIM - 1 - r * 0.55 + 0.6 * Math.sin(spin * 0.6); holder = 'cook';
        } else if (p < 8.5) {
          const k = smooth(7, 8.5, p), ex = kHand[0] - 5, ey = kHand[1] - 8;
          fx = BX + (ex - BX) * k; fy = (RIM - 1 - 7.5 * 0.55) + (ey - (RIM - 1 - 7.5 * 0.55)) * k - 3 * Math.sin(Math.PI * k);
          holder = k < 0.75 ? 'cook' : 'kid';
        } else { fx = kHand[0] - 5; fy = kHand[1] - 8 + (p < 10.5 ? Math.round(Math.sin(p * 5) * 0.6) : 0); holder = 'kid'; }
        const cookHand = holder === 'cook' ? [fx - 7 - (build ? 0 : 1), fy + 3] : [SX + 6, 27];

        // Stallholder
        K.blit(L, COOK, SX - 5, 14, (ch, q, rr) => {
          switch (String.fromCharCode(ch)) {
            case 'C': return A[rr ? 2 : 3]; case 'H': return cookHair[1]; case 'f': return q < 5 ? cookSkin[3] : cookSkin[2]; case 's': return cookSkin[1];
            case 'e': return cookHair[0]; case 'm': return cookSkin[0]; case 'T': return cookShirt[rr < 10 ? 2 : 1]; case 'A': return C[rr < 11 ? 3 : 2];
          }
          return 0;
        });
        line(L, SX - 4, 23, SX - 6, 30, (x, y) => { set(L, x, y, cookShirt[1]); set(L, x + 1, y, cookShirt[1]); });
        line(L, SX + 4, 23, cookHand[0], cookHand[1], (x, y) => { set(L, x, y, cookShirt[2]); set(L, x, y + 1, cookShirt[1]); });
        K.commit(g, L, INK);
        set(g, cookHand[0], cookHand[1], cookSkin[3]); set(g, cookHand[0] + 1, cookHand[1], cookSkin[2]); set(g, cookHand[0], cookHand[1] + 1, cookSkin[2]);

        // Spinning steel drum
        for (let x = BX - 10; x <= BX + 10; x++) {
          const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
          for (let y = RIM - h; y <= RIM + h; y++) set(g, x, y, y === RIM - h ? STEEL[3] : STEEL[0]);
        }
        for (let k = 0; k < 3; k++) {
          const a0 = t * 7 + spinAng + k * TAU / 3;
          for (let q = 0; q < 5; q++) { const a = a0 - q * 0.16; set(g, BX + 7.5 * Math.cos(a), RIM + 1.3 * Math.sin(a), F[q < 2 ? 3 : 2]); }
        }
        set(g, BX, RIM, STEEL[2]); set(g, BX - 1, RIM, STEEL[3]);
        // Bolder crisp stick + spun cloud
        const hold = holder === 'cook' ? cookHand : [kHand[0] - 1, kHand[1]];
        line(g, hold[0] + 1, hold[1], fx, fy, (x, y) => { set(g, x, y, hx('#f0dfb8')); set(g, x, y + 1, hx('#a88c62')); });
        cloud(L, fx, fy, r, lumps(cyc), F, build ? spin : 0.5, fMode, FLOSS.Blue, FLOSS.Peach);
        K.commit(g, L, F[0]);
        if (build) for (let k = 0; k < 3; k++) {
          const sl = Math.floor(t * 2.5) + k * 31, h = K.hash(sl, k, seed);
          if (h < 0.3) continue;
          const a = K.hash(sl, 7, seed) * TAU, rr = r + 2 + K.hash(sl, 8, seed) * 3;
          spark(g, fx + Math.cos(a) * rr, fy + Math.sin(a) * rr * 0.8, BULB[4], F[3]);
        }
        for (let x = BX - 10; x <= BX + 10; x++) {
          const u = (x + 0.5 - BX) / 10.5, h = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - u * u)));
          set(g, x, RIM + h, STEEL[4]);
          for (let y = RIM + h + 1; y < 36; y++) {
            const w = 10.5 - (y - RIM) * 0.45, nx = (x + 0.5 - BX) / w; if (Math.abs(nx) > 1) continue;
            set(g, x, y, nx < -0.62 ? STEEL[2] : nx < -0.38 ? hx('#f0d6b4') : nx < 0.3 ? STEEL[2] : nx < 0.7 ? STEEL[1] : STEEL[0]);
          }
        }
        rect(g, BX - 5, 36, 10, 1, STEEL[1]); set(g, BX - 5, 36, STEEL[0]);

        // Visitor: Waiting Kid, Balloon Kid, Siblings, or Puppy Pal
        if (kx < n) {
          if (visK === 'Balloon Kid') {
            const bx = kx + 10 + Math.round(Math.sin(t * 2.2) * 1.2), by = kTop - 9 + Math.round(Math.cos(t * 2.8));
            line(g, kx + 7, kTop + 12, bx, by + 3, C[3]);
            disc(g, bx, by, 3.2, A[3]); disc(g, bx - 1, by - 1, 1.5, A[4]); set(g, bx - 1, by - 1, BULB[4]);
          }
          if (visK === 'Siblings' && kx - 8 > 20) {
            const sTop = kTop + 9, sCol = SHIRTS[(cyc + 2) % SHIRTS.length];
            rect(L, kx - 6, sTop, 6, 5, kid.skin[2]); rect(L, kx - 6, sTop - 2, 6, 3, kid.hair[1]); set(L, kx - 5, sTop + 2, kid.hair[0]);
            rect(L, kx - 6, sTop + 5, 6, 8, sCol[2]);
            K.commit(g, L, INK);
          }
          const ks = kid.skin, kh = kid.hair, kt = kid.shirt;
          K.blit(L, KID_S, kx, kTop, (ch, q, rr) => {
            switch (String.fromCharCode(ch)) {
              case 'H': return rr < 2 ? kh[1] : kh[0]; case 'f': return rr < 5 ? ks[3] : ks[2]; case 'e': return kh[0]; case 'm': case 's': return ks[1];
              case 'T': return kt[rr < 12 ? 2 : 1]; case 'L': return kid.legs[1]; case 'k': return INK;
            }
            return 0;
          });
          if (kid.style === 1) { rect(L, kx + 9, kTop + 3, 2, 3, kh[1]); rect(L, kx + 10, kTop + 4, 2, 2, kh[0]); }
          if (kid.style === 2) { rect(L, kx + 2, kTop - 1, 7, 3, kt[1]); rect(L, kx + 2, kTop - 1, 7, 1, kt[2]); rect(L, kx - 1, kTop + 2, 4, 1, kt[0]); }
          const hand = holder === 'kid' ? kHand : [kx - 1, kTop + 14 - (p > 6 ? 2 : 0)];
          line(L, kx + 3, kTop + 11, hand[0], hand[1], (x, y) => { set(L, x, y, kt[2]); set(L, x + 1, y, kt[1]); });
          set(L, hand[0], hand[1], ks[2]); set(L, hand[0] - 1, hand[1], ks[3]);
          K.commit(g, L, INK);
          if (visK === 'Puppy Pal') {
            const hop = Math.round(Math.abs(Math.sin(t * 5)) * 2), px0 = kx - 9, py0 = 40 - hop;
            K.blit(L, PUP_S, px0, py0, (ch) => {
              switch (String.fromCharCode(ch)) {
                case 'f': return GOLD[3]; case 'e': return GOLD[1]; case 'k': return INK; case 't': return (Math.floor(t * 8) & 1) ? GOLD[4] : GOLD[2];
              }
              return 0;
            });
            K.commit(g, L, INK);
          }
          if (holder === 'kid') {
            line(g, kHand[0] - 1, kHand[1] - 1, fx, fy, hx('#f0dfb8'));
            cloud(L, fx, fy, r, lumps(cyc), F, 0.5, fMode, FLOSS.Blue, FLOSS.Peach);
            K.commit(g, L, F[0]);
          }
        }
        glowAt(g, STAR, fx, fy - r * 0.6, BULB[3], 0.13);

        // ---- Extra Topping visual diversity trait (Candy Floss)
        if (topK === 'Star Sprinkles') {
          for (let q = 0; q < 5; q++) {
            const a = q * 1.25 + (build ? spin * 0.35 : 0.4), rad = r * 0.52;
            const spx = fx + Math.cos(a) * rad, spy = fy + Math.sin(a) * rad * 0.72;
            set(g, spx, spy, q % 2 ? hx('#fff488') : hx('#7ee8ff'));
          }
        } else if (topK === 'Gold Ribbon') {
          const rx0 = Math.round((hold[0] + fx) * 0.5), ry0 = Math.round((hold[1] + fy) * 0.5);
          rect(g, rx0 - 1, ry0, 3, 2, hx('#f4c438'));
          set(g, rx0 - 2, ry0 - 1, hx('#ffe87c')); set(g, rx0 + 2, ry0 - 1, hx('#ffe87c'));
          set(g, rx0 - 1, ry0 + 2, hx('#d89c24')); set(g, rx0 + 1, ry0 + 2, hx('#d89c24'));
        } else if (topK === 'Berry Dust') {
          for (let q = 0; q < 6; q++) {
            const a = q * 1.05 + 0.3, rad = r * 0.48;
            set(g, fx + Math.cos(a) * rad, fy - r * 0.25 + Math.sin(a) * rad * 0.45, q & 1 ? hx('#ff3868') : hx('#ff88a8'));
          }
        } else if (topK === 'Swirl Glow') {
          glowAt(g, STAR, fx, fy, F[4], 0.24 + 0.08 * Math.sin(t * 4.5));
        }

        // ---- Extra Counter visual diversity trait (Candy Floss)
        if (ctrK === 'Jar Row') {
          for (let j = 0; j < 3; j++) {
            const jx = 2 + j * 4, jc = j === 0 ? hx('#ff6e9c') : j === 1 ? hx('#5cc8f4') : hx('#ffe258');
            rect(g, jx, 31, 3, 6, jc); set(g, jx, 32, hx('#fff8ec')); rect(g, jx, 30, 3, 1, STEEL[4]);
          }
        } else if (ctrK === 'Menu Sign') {
          rect(g, 2, 28, 10, 9, hx('#5a341a')); rect(g, 3, 29, 8, 7, hx('#181c24'));
          rect(g, 4, 30, 6, 1, hx('#ff8cb4')); rect(g, 4, 32, 4, 1, hx('#fff4d0')); rect(g, 4, 34, 5, 1, hx('#84e2ff'));
        } else if (ctrK === 'Pinwheel') {
          const px0 = 7, py0 = 26;
          line(g, px0, py0, px0, 37, hx('#d8c49a'));
          for (let q = 0; q < 4; q++) {
            const a = t * 5 + q * Math.PI / 2;
            const bc = q === 0 ? hx('#ff5868') : q === 1 ? hx('#ffd84a') : q === 2 ? hx('#58c8ff') : hx('#d478ff');
            line(g, px0, py0, px0 + Math.cos(a) * 3.5, py0 + Math.sin(a) * 3.5, bc);
            set(g, px0 + Math.cos(a + 0.4) * 2.5, py0 + Math.sin(a + 0.4) * 2.5, bc);
          }
          set(g, px0, py0, hx('#fff8ec'));
        } else if (ctrK === 'Ticket Roll') {
          rect(g, 3, 32, 7, 5, hx('#a87224'));
          disc(g, 6, 33, 2.6, hx('#e03e44')); disc(g, 6, 33, 1.1, hx('#ffd868'));
          rect(g, 8, 35, 4, 2, hx('#f4585c')); set(g, 9, 35, hx('#fff2d0')); set(g, 11, 35, hx('#fff2d0'));
        }

        // ---- Rare Find visual art (Candy Floss)
        if (rf.tier === 1) {
          // Rare · Golden Cone: gleaming gold-foil floss wand & shimmering golden sugar filaments!
          line(g, hold[0] + 1, hold[1], fx, fy, (x, y) => { set(g, x, y, hx('#ffe668')); set(g, x, y + 1, hx('#d4981c')); });
          for (let q = 0; q < 4; q++) {
            const a = t * 5.5 + q * 1.57, rr2 = r + 1.5;
            set(g, fx + Math.cos(a) * rr2, fy + Math.sin(a) * rr2 * 0.72, q & 1 ? hx('#fff8c4') : hx('#f4c434'));
          }
          glowAt(g, STAR, fx, fy, hx('#ffd84c'), 0.22);
        } else if (rf.tier === 2) {
          // Secret · Sugar Bird: tiny sky-blue songbird perched on the left counter edge hopping & chirping pink sugar sparks!
          const bx0 = 6, hop = Math.round(Math.abs(Math.sin(t * 4.8)) * 1.8), by0 = 35 - hop;
          disc(L, bx0, by0, 2.2, hx('#4ca8e8'));
          disc(L, bx0 + 1.5, by0 - 1.8, 1.6, hx('#70c6ff'));
          set(L, bx0 + 3, by0 - 2, hx('#f4a830')); set(L, bx0 + 2, by0 - 2, INK);
          set(L, bx0 - 2, by0 + 1, hx('#2a74b8')); set(L, bx0, by0 + 1, hx('#fff4dc'));
          K.commit(g, L, INK);
          if (((t * 3) | 0) % 2 === 0) {
            set(g, bx0 + 4, by0 - 4 - hop, hx('#ff8eb8')); set(g, bx0 + 5, by0 - 5 - hop, hx('#ffd2e4'));
          }
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i], age = t - b.t0;
          if (age > 0.9 || age < 0) { bursts.splice(i, 1); continue; }
          spark(g, b.x + b.vx * age, b.y + b.vy * age + 6 * age * age, BULB[4], b.c);
        }
        if (flip) { out.set(d); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = out[y * n + n - 1 - x]; }
      };
    },
  });

  // ------------------------------------------------------------------ Hook-a-Duck
  const DUCK = pal('#5a3410 #a8701c #e8b030 #ffd85a #fff2a8');
  const BEAK = pal('#8a3a10 #e07020');
  const ODD = [pal('#5a2440 #a04a78 #e07aa8 #ffaccc #ffe2ee'), pal('#1e3a5a #3a6a9a #66a0d0 #9ccaee #e0f2ff'), pal('#1e4a38 #347a5e #56ad88 #8cd4b0 #d6f4e2')];
  const WATER = pal('#061428 #0c2440 #143658 #1e4e72 #3a7496');
  const PRIZE = [
    pal('#4a2232 #8a4058 #c87088 #eca0b0'), pal('#1e2e50 #36547e #5e86b4 #92b8dc'), pal('#4a3814 #8a6c26 #c89c42 #ecc672'),
    pal('#183830 #2e6450 #4e9480 #84c0a6'), pal('#30264e #564684 #8470b4 #b29ed8'), pal('#341e12 #623a20 #925e36 #b88250'),
  ];
  const PRIZES = {
    Bear: K.spr(['.bb.bb.', '.bbbbb.', 'bbebebb', 'bbbnbbb', '.bbbbb.', 'bbnnnbb', 'bbnnnbb', '.bb.bb.']),
    Bunny: K.spr(['.b...b.', '.b...b.', '.bb.bb.', '.bbbbb.', 'bbebebb', '.bbnbb.', 'bbnnnbb', '.bb.bb.']),
    Star: K.spr(['...b...', '..bbb..', 'bbbbbbb', '.bebeb.', '.bbbbb.', '.bb.bb.', 'bb...bb']),
    Ball: K.spr(['.bbbb.', 'bbbbbb', 'nnnnnn', 'bbbbbb', 'bbbbbb', '.bbbb.']),
    Bowl: K.spr(['..bbbb..', '.bwwwwb.', 'bwwnnwwb', 'bwwwwwwb', '.bwwwwb.', '..bbbb..']),
  };
  const DUCK_S = K.spr(['..r.....', '.lll....', 'lely...l', 'kyyy..ll', '.ylllyyy', '.yyyyyys', '..ssss..']);
  const BOAT_S = K.spr(['...r....', '...ss...', '..ssss..', '.sssss..', 'bbbbbbbb', '.bbbbbb.']);
  const KOI_S = [
    K.spr(['..lll....', 'lelllp..t', '.lllllptt', '..sssp..t']),
    K.spr(['..lll...t', 'lelllp.tt', '.lllllp.t', '..sssp...']),
  ];

  // Hook-a-Duck Legendary palettes
  const KOI_PAL = {
    'Kohaku Red': [pal('#8c261c #d8442c #f67c56'), pal('#928c88 #dcd6ce #ffffff')],
    'Golden Yamabuki': [pal('#7a4810 #d89624 #ffe070'), pal('#a88430 #f0cb64 #fff6c8')],
    'Calico Sanke': [pal('#78221c #cc422e #f48668'), pal('#202634 #d8d4cc #ffffff')],
  };
  const MERC_ALLOY = {
    'Pure Mercury': [pal('#080b14 #161d2e #42506c #8ca0be #dce8f8'), pal('#0a283e #16628e #30c2ee #8cf0ff #e8ffff')],
    'Gilded Chrome': [pal('#0b0a12 #1d1a26 #4e4a58 #9c98a4 #eceaf0'), pal('#422206 #8e5210 #e29e20 #ffd858 #fff6c4')],
    'Crimson Obsidian': [pal('#0c0810 #1e1624 #504658 #9a92a4 #eae6f0'), pal('#440818 #921434 #ec2c58 #ff7c98 #ffe0e8')],
  };
  const NEON_PAL = {
    'Outrun Sunset': [pal('#4a0c3a #9e1c70 #f03ca4 #ff8cd0 #ffe2f4'), pal('#0a3248 #14749c #28c8ec #84ecff #e0fcff'), pal('#522408 #b45c14 #ffaa28 #ffdf68 #fff6c8')],
    'Cyber Cyan': [pal('#082a48 #126aa4 #2cc8f8 #88ecff #e4fcff'), pal('#281054 #5c28a8 #9a5cf4 #cc9cff #f0e4ff'), pal('#4a2c0c #a4681c #f0b838 #ffe27c #fff8d4')],
    'Laser Berry': [pal('#4a0a2a #a0185c #f83c8e #ff8ec0 #ffe4f0'), pal('#301252 #6c2ca4 #b062f0 #dba4ff #f6e6ff'), pal('#4e2018 #a84830 #f48258 #ffbc92 #ffead8')],
  };

  function makeHookLeg(leg, g) {
    const { n, d } = g, R = leg.R;
    const seed = R.int(1, 9999), ND = R.int(6, 8);
    const PX = 24, PY = 35, ORX = 24, ORY = 9.6, WRX = 22, WRY = 8.4, IRX = 10, IRY = 3.6, TRX = 16, TRY = 5.8;
    const inEll = (x, y, rx, ry) => ((x + 0.5 - PX) / rx) ** 2 + ((y + 0.5 - PY) / ry) ** 2 < 1;
    const wIdx = [], wAng = [], wRad = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inEll(x, y, WRX, WRY) && !inEll(x, y, IRX + 1, IRY + 1)) {
      const ux = (x + 0.5 - PX) / WRX, uy = (y + 0.5 - PY) / WRY;
      wIdx.push(y * n + x); wAng.push(Math.atan2(uy, ux)); wRad.push(Math.hypot(ux, uy));
    }
    const items = Array.from({ length: ND }, (_, k) => ({ ph: k * TAU / ND + R.range(-0.12, 0.12), bob: R.range(0, TAU), alt: R() < 0.45 }));
    const itemAt = (k, t) => { const a = items[k].ph + t * 0.34; return [PX + TRX * Math.cos(a), PY + TRY * Math.sin(a), a]; };
    const L = K.layer(n), L2 = K.layer(n), STAR = stencil(4, 3);
    let h0 = 1.5, target = -1, lastT = -1, nextAuto = 1.5, tapSeq = 0;
    const ripples = [];
    const pickNear = (t, tx, ty) => {
      let best = 0, bd = 999;
      for (let k = 0; k < ND; k++) { const [x, y] = itemAt(k, t); const dd = Math.hypot(x - tx, y - ty); if (dd < bd) { bd = dd; best = k; } }
      return best;
    };

    // ---- Legendary 0: Koi Pond
    if (leg.id === 0) {
      const koiK = T(g, 'Koi', R.pick(['Kohaku Red', 'Golden Yamabuki', 'Calico Sanke']));
      const seaK = T(g, 'Season', R.pick(['Lotus Summer', 'Autumn Maple', 'Firefly Night']));
      const garK = T(g, 'Garden', R.pick(['Stone Lantern', 'Bamboo Arch', 'Moon Reflection']));
      const [KA, KB] = KOI_PAL[koiK];
      const JADE = pal('#051418 #0a2228 #12363e #1c5056 #36787a');
      const STONE = pal('#161c22 #2e3840 #505e66 #7a8a8e #a8b6b4');
      const MOSS = pal('#122a22 #224c38 #387450 #62a46c');
      const LOTUS = pal('#682040 #b4426e #f082a8 #ffd6e6');
      const MAPLE = pal('#5a1414 #a42820 #e25832 #fca458');
      const INK = hx('#0c1418');
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, 26, [hx('#08101c'), hx('#0e1c2c'), hx('#162a3a'), hx('#1e3844')]);
      // Garden backdrop
      if (garK === 'Stone Lantern') {
        rect(B, 8, 12, 8, 2, STONE[3]); rect(B, 9, 10, 6, 2, STONE[2]); rect(B, 11, 8, 2, 2, STONE[3]);
        rect(B, 10, 14, 4, 4, BULB[3]); set(B, 11, 15, BULB[4]); rect(B, 10, 18, 4, 6, STONE[1]);
        K.glow(B, 12, 16, 14, BULB[2], 4, 0.28);
        // Bamboo stalks right
        for (const bx of [36, 40, 44]) { for (let y = 0; y < 24; y++) set(B, bx, y, (y % 5 === 0) ? MOSS[3] : MOSS[1]); }
      } else if (garK === 'Bamboo Arch') {
        for (let x = 2; x < n - 2; x++) {
          const ay = Math.round(9 - 6 * Math.sin(Math.PI * x / n));
          set(B, x, ay, MOSS[2]); set(B, x, ay + 1, MOSS[1]);
        }
        for (const bx of [4, 7, 42, 45]) for (let y = 0; y < 25; y++) set(B, bx, y, (y % 5 === 0) ? MOSS[3] : MOSS[2]);
        drawMoon(B, 25, 13, 4.5, false, hx('#fff0cc'), hx('#0e1c2c'));
      } else {
        drawMoon(B, 24, 10, 6, false, hx('#fff4d4'), hx('#0e1c2c'));
        K.glow(B, 24, 10, 15, hx('#ffe6a8'), 4, 0.22);
      }
      // Overhanging willow fronds
      for (let x = 2; x < n - 2; x += 6) {
        const len = 5 + ((x * 7) % 6);
        for (let y = 0; y < len; y++) set(B, x + (y > 3 ? 1 : 0), y, MOSS[2]);
      }
      // Curved mossy stone rim around pond
      for (let y = 22; y < n; y++) for (let x = 0; x < n; x++) {
        if (inEll(x, y, ORX + 1, ORY + 2) && !inEll(x, y, WRX, WRY)) {
          const st = ((Math.floor(x / 5) + Math.floor(y / 3)) & 1) ? STONE[2] : STONE[3];
          bg[y * n + x] = K.hash(x >> 1, y >> 1, seed) > 0.72 ? MOSS[2] : st;
        } else if (y > PY + 5 && !inEll(x, y, WRX, WRY)) {
          bg[y * n + x] = STONE[y > 46 ? 0 : 1];
        }
      }

      return (t) => {
        if (t < lastT) { h0 = -99; nextAuto = t + 1.5; ripples.length = 0; }
        lastT = t;
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          ripples.push({ x: tx, y: ty, t0: t });
          target = pickNear(t, tx, ty); h0 = t; nextAuto = t + 11;
        }
        const dragging = g.input.down && g.input.inside;
        if (!dragging && t >= nextAuto) { h0 = t; target = pickNear(t, PX - 3, PY + 4); nextAuto = t + 11; }
        const s = t - h0, busy = !dragging && s >= 0 && s < 5.6 && target >= 0;
        d.set(bg);

        // Shimmering dark-jade water
        for (let k = 0; k < wIdx.length; k++) {
          const a = wAng[k] - t * 0.34, band = Math.floor(wRad[k] * 6), rip = K.hash(Math.floor(a * 9), band, seed);
          d[wIdx[k]] = rip > 0.85 ? JADE[3] : wRad[k] > 0.9 || wAng[k] < 0 ? JADE[1] : JADE[2];
        }
        // Moon reflection shimmer on water
        if (garK === 'Moon Reflection') {
          for (let y = PY - 6; y <= PY + 6; y += 2) {
            const w = 3 + (Math.floor(t * 3 + y) & 1);
            for (let dx = -w; dx <= w; dx++) if (inEll(PX + dx, y, WRX, WRY) && !inEll(PX + dx, y, IRX + 1, IRY + 1)) set(g, PX + dx, y, hx('#ffeec4'));
          }
        }
        // Expanding tap ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i], age = t - rp.t0;
          if (age > 1.2 || age < 0) { ripples.splice(i, 1); continue; }
          const rad = 1.5 + age * 8;
          for (let a = 0; a < 16; a++) {
            const rx = rp.x + Math.cos(a * TAU / 16) * rad, ry = rp.y + Math.sin(a * TAU / 16) * rad * 0.45;
            if (inEll(rx, ry, WRX, WRY)) set(g, rx, ry, JADE[4]);
          }
        }

        // Swimming koi fish
        const pos = items.map((_, k) => itemAt(k, t));
        const dl = pos.map((_, k) => k).sort((a, b) => pos[a][1] - pos[b][1]);
        let hookTip;
        if (dragging) {
          const tx = clamp(g.input.x * n, 4, n - 4), ty = clamp(g.input.y * n, 14, 42);
          const near = pickNear(t, tx, ty + 4);
          const [kx0, ky0] = pos[near];
          const snagged = Math.hypot(kx0 - tx, ky0 - (ty + 4)) < 7;
          if (snagged) target = near;
          hookTip = { tx, ty, str: 4, up: snagged ? 0.6 : 0, hooked: snagged };
        } else if (busy) {
          const [dx, dy] = pos[target], idle = [PX - 6, PY - 12];
          const k1 = smooth(0, 1.3, s), up = smooth(1.9, 2.9, s) - smooth(4.5, 5.5, s);
          let tx = idle[0] + (dx - idle[0]) * k1, ty = idle[1] + (dy - 12 - idle[1]) * k1;
          ty -= up * 12; tx += up * 4;
          hookTip = { tx, ty, str: s < 1.3 ? 3 : 6 - 2 * up, up, hooked: s >= 1.8 && s < 5.2 };
        } else {
          hookTip = { tx: PX - 5 + 4 * Math.sin(t * 0.5), ty: PY - 12 + Math.sin(t * 0.9), str: 3, up: 0, hooked: false };
        }

        const drawKoi = (k, x, y, left, lifted) => {
          const sp = KOI_S[(Math.floor(t * 6) + k) & 1], ox = Math.round(x) - 4, oy = Math.round(y) - 2;
          const A = items[k].alt ? KB : KA, B = items[k].alt ? KA : KB;
          K.blit(L, sp, ox, oy, (ch) => {
            switch (String.fromCharCode(ch)) {
              case 'l': return A[2]; case 's': return A[0]; case 'p': return B[1]; case 't': return A[1]; case 'e': return INK;
            }
            return 0;
          }, !left);
          K.commit(g, L, INK);
          if (!lifted) set(g, ox + 4, oy + 4, JADE[4]);
        };
        for (const k of dl) {
          const [x, y, a] = pos[k];
          if (Math.sin(a) >= -0.15) continue;
          if (hookTip.hooked && k === target) continue;
          drawKoi(k, x, y, Math.sin(a) > 0, false);
        }
        // Mossy rock & lily-pad centre island
        for (let y = Math.floor(PY - IRY - 1); y <= PY + IRY + 2; y++) for (let x = PX - IRX - 1; x <= PX + IRX + 1; x++) {
          if (inEll(x, y, IRX, IRY)) set(g, x, y, y < PY ? MOSS[2] : STONE[2]);
        }
        // Floating lily pads / lotus blooms / maple leaves on island & edge
        if (seaK === 'Lotus Summer') {
          disc(g, PX - 4, PY - 1, 2.5, MOSS[3]); disc(g, PX + 4, PY + 1, 2.4, MOSS[3]);
          spark(g, PX - 4, PY - 2, LOTUS[3], LOTUS[2]); spark(g, PX + 4, PY, LOTUS[3], LOTUS[1]);
        } else if (seaK === 'Autumn Maple') {
          for (let q = 0; q < 6; q++) {
            const ma = q * 1.1 + t * 0.25, mx = PX + (IRX + 5) * Math.cos(ma), my = PY + (IRY + 2.5) * Math.sin(ma);
            set(g, mx, my, MAPLE[2]); set(g, mx + 1, my, MAPLE[3]);
          }
        }
        for (const k of dl) {
          const [x, y, a] = pos[k];
          if (Math.sin(a) < -0.15) continue;
          if (hookTip.hooked && k === target) continue;
          drawKoi(k, x, y, Math.sin(a) > 0, false);
        }
        // Fisher with slender bamboo pole
        const kx = 38, kTop = 23;
        K.blit(L2, KID_S, kx, kTop, (ch, q, rr) => {
          switch (String.fromCharCode(ch)) {
            case 'H': return HAIRS[3][rr < 2 ? 1 : 0]; case 'f': return SKINS[2][rr < 5 ? 3 : 2]; case 'e': return INK; case 'm': case 's': return SKINS[2][1];
            case 'T': return MOSS[rr < 12 ? 3 : 2]; case 'L': return STONE[1]; case 'k': return INK;
          }
          return 0;
        });
        K.commit(g, L2, INK);
        const hxx = kx - 1, hy = kTop + 12;
        line(g, hxx + 4, hy + 2, hookTip.tx, hookTip.ty, (x, y, i) => { set(g, x, y + 1, INK); set(g, x, y, i % 4 === 0 ? MOSS[3] : hx('#c8b674')); });
        line(g, hookTip.tx, hookTip.ty + 1, hookTip.tx, hookTip.ty + hookTip.str, JADE[4]);
        if (hookTip.hooked && target >= 0) {
          drawKoi(target, hookTip.tx, hookTip.ty + hookTip.str + 2, true, true);
          spark(g, hookTip.tx, hookTip.ty + hookTip.str + 5, hx('#ffffff'), JADE[4]);
        }
        if (seaK === 'Firefly Night') {
          for (let q = 0; q < 9; q++) {
            const fx = ((K.hash(q, 5, seed) * n + Math.sin(t * 1.4 + q) * 5) % n + n) % n;
            const fy = 8 + K.hash(q, 6, seed) * 32 + Math.cos(t * 2 + q) * 2;
            if (((Math.floor(t * 3) + q) % 3) !== 0) { set(g, fx, fy, BULB[4]); glowAt(g, STAR, fx, fy, BULB[2], 0.16); }
          }
        }
      };
    }

    // ---- Legendary 1: Mercury Basin (Metal · Liquid Mercury Chrome)
    if (leg.id === 1) {
      const alK = T(g, 'Alloy', R.pick(['Pure Mercury', 'Gilded Chrome', 'Crimson Obsidian']));
      const vltK = T(g, 'Vault', R.pick(['Trophy Alcoves', 'Light Bars', 'Faceted Monolith']));
      const ripK = T(g, 'Ripple', R.pick(['Chrome Waves', 'Standing Rings', 'Quicksilver Swirl']));
      const [CH, AC] = MERC_ALLOY[alK];
      const OBS = pal('#060810 #0d111e #182034 #2a3652');
      const SPEC = hx('#ffffff'), INK = hx('#05070e');
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, n, [OBS[0], OBS[1], OBS[2], OBS[1], OBS[0]]);

      // Upper obsidian vault architecture
      const trophies = [];
      if (vltK === 'Trophy Alcoves') {
        // Sleek obsidian display shelf with 3 chrome sculpture trophies
        for (let x = 2; x < n - 2; x++) {
          bg[19 * n + x] = SPEC; bg[20 * n + x] = CH[3]; bg[21 * n + x] = OBS[0];
        }
        const tKinds = ['Bear', 'Star', 'Bunny'];
        for (let i = 0; i < 3; i++) {
          const ax = 6 + i * 14;
          rect(B, ax, 4, 10, 15, OBS[0]);
          for (let x = ax; x < ax + 10; x++) { set(B, x, 4, CH[4]); set(B, x, 5, AC[2]); }
          for (let y = 4; y < 19; y++) { set(B, ax, y, OBS[3]); set(B, ax + 9, y, OBS[3]); }
          const S = PRIZES[tKinds[i]];
          trophies.push({ x: ax + 1, y: 19 - S.h, S });
          K.blit(L, S, ax + 1, 19 - S.h, (ch, q, rr) => {
            if (ch === 46) return 0;
            if (ch === 101) return AC[4];
            return rr < 2 ? SPEC : rr < 4 ? CH[4] : rr === 4 ? CH[0] : CH[3];
          });
          K.commit(B, L, INK);
        }
      } else if (vltK === 'Light Bars') {
        // Luxury obsidian showroom with angled overhead white studio light bars
        for (const [x0, y0, x1, y1] of [[4, 5, 16, 13], [19, 3, 31, 11], [34, 5, 46, 13]]) {
          line(B, x0, y0, x1, y1, SPEC);
          line(B, x0, y0 + 1, x1, y1 + 1, CH[4]);
          K.glow(B, (x0 + x1) * 0.5, (y0 + y1) * 0.5 + 1, 9, CH[4], 3, 0.22);
        }
        for (let x = 0; x < n; x++) { set(B, x, 20, AC[2]); set(B, x, 21, CH[3]); }
      } else {
        // Faceted obsidian-titanium monolith wall with subtle brushed silver bevels (recedes behind chrome ducks)
        for (let y = 1; y < 22; y++) for (let x = 1; x < n - 1; x++) {
          const f1 = (x + y) % 12, f2 = (x - y + 60) % 12;
          if (f1 === 0 || f2 === 0) bg[y * n + x] = (y < 10) ? CH[2] : OBS[3];
          else if (f1 === 1) bg[y * n + x] = OBS[2];
          else bg[y * n + x] = OBS[0];
        }
        for (let x = 6; x < n - 6; x += 12) { set(B, x, 11, CH[4]); set(B, x, 12, AC[3]); }
      }
      // Side obsidian-chrome vault rails
      for (let y = 0; y < n; y++) { bg[y * n] = OBS[0]; bg[y * n + 1] = OBS[3]; bg[y * n + n - 2] = OBS[3]; bg[y * n + n - 1] = OBS[0]; }

      // Sculpted dark obsidian basin rim with razor-thin mirror-chrome inner bevel (high contrast for bright chrome ducks!)
      for (let y = 24; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (inEll(x, y, ORX, ORY) && !inEll(x, y, WRX, WRY)) {
          const specPeak = y > PY + 5 && Math.abs(x - PX) < 8;
          bg[i] = inEll(x, y - 1, WRX, WRY) ? (specPeak ? SPEC : CH[4]) : (y > PY ? CH[2] : OBS[3]);
        } else if (y > PY && !inEll(x, y, ORX, ORY) && y < PY + ORY + 6 && Math.abs(x + 0.5 - PX) < ORX) {
          const flute = (x % 5) === 0;
          bg[i] = inEll(x, y - 1, ORX, ORY) ? CH[3] : flute ? OBS[3] : OBS[1];
        }
      }

      let popI = -1, popT = -9;

      return (t) => {
        if (t < lastT) { h0 = -99; nextAuto = t + 1.5; ripples.length = 0; popI = -1; }
        lastT = t;
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          if (ty < 21 && trophies.length) {
            let best = 0, bd = 99;
            trophies.forEach((tr, idx) => { const dd = Math.abs(tr.x + 3 - tx); if (dd < bd) { bd = dd; best = idx; } });
            popI = best; popT = t;
          } else {
            ripples.push({ x: tx, y: ty, t0: t });
            target = pickNear(t, tx, ty); h0 = t; nextAuto = t + 11;
          }
        }
        const dragging = g.input.down && g.input.inside;
        if (!dragging && t >= nextAuto) { h0 = t; target = pickNear(t, PX - 3, PY + 4); nextAuto = t + 11; }
        const s = t - h0, busy = !dragging && s >= 0 && s < 5.6 && target >= 0;
        d.set(bg);

        // Dark mirror-polished liquid mercury surface: deep obsidian base with silky silver wave crests & rare razor glints
        for (let k = 0; k < wIdx.length; k++) {
          let v;
          if (ripK === 'Chrome Waves') v = Math.sin(wAng[k] * 3 - t * 2.0 + wRad[k] * 6) * 0.62 + Math.cos(wAng[k] * 2 + t * 1.1) * 0.38;
          else if (ripK === 'Standing Rings') v = Math.sin(wRad[k] * 16 - t * 4.4);
          else v = Math.sin(wAng[k] * 4 + wRad[k] * 9 - t * 3.0);
          d[wIdx[k]] = v > 0.93 ? SPEC : v > 0.72 ? CH[3] : v > 0.32 ? CH[2] : v > -0.2 ? CH[1] : CH[0];
        }
        // Expanding razor-white liquid mercury ripple rings from taps
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i], age = t - rp.t0;
          if (age > 1.1 || age < 0) { ripples.splice(i, 1); continue; }
          const rad = 1.5 + age * 8.5;
          for (let a = 0; a < 18; a++) {
            const rx = rp.x + Math.cos(a * TAU / 18) * rad, ry = rp.y + Math.sin(a * TAU / 18) * rad * 0.46;
            if (inEll(rx, ry, WRX, WRY) && !inEll(rx, ry, IRX + 1, IRY + 1)) set(g, rx, ry, age < 0.4 ? SPEC : CH[4]);
          }
        }

        const pos = items.map((_, k) => itemAt(k, t));
        const dl = pos.map((_, k) => k).sort((a, b) => pos[a][1] - pos[b][1]);
        let hookTip;
        if (dragging) {
          const tx = clamp(g.input.x * n, 4, n - 4), ty = clamp(g.input.y * n, 18, 42);
          const near = pickNear(t, tx, ty + 4);
          const [kx0, ky0] = pos[near];
          const snagged = Math.hypot(kx0 - tx, ky0 - (ty + 4)) < 7;
          if (snagged) target = near;
          hookTip = { tx, ty, str: 4, up: snagged ? 0.65 : 0, hooked: snagged };
        } else if (busy) {
          const [dx, dy] = pos[target], idle = [PX - 6, PY - 12];
          const k1 = smooth(0, 1.3, s), up = smooth(1.9, 2.9, s) - smooth(4.5, 5.5, s);
          let tx = idle[0] + (dx - idle[0]) * k1, ty = idle[1] + (dy - 12 - idle[1]) * k1;
          ty -= up * 12; tx += up * 4;
          hookTip = { tx, ty, str: s < 1.3 ? 3 : 6 - 2 * up, up, hooked: s >= 1.8 && s < 5.2 };
        } else {
          hookTip = { tx: PX - 5 + 4 * Math.sin(t * 0.5), ty: PY - 12 + Math.sin(t * 0.9), str: 3, up: 0, hooked: false };
        }

        // Mirror-polished liquid mercury sculpture ducks — bright mirror silver focal heroes against dark mercury pool!
        const drawChromeDuck = (x, y, left, lifted, hi) => {
          const ox = Math.round(x) - 4, oy = Math.round(y) - 6;
          K.blit(L, DUCK_S, ox, oy, (ch, q, rr) => {
            switch (String.fromCharCode(ch)) {
              case 'l': return SPEC;
              case 'y': return rr < 4 ? CH[4] : rr === 4 ? CH[2] : CH[3];
              case 's': return CH[1];
              case 'k': return AC[3];
              case 'e': return OBS[0];
              case 'r': return hi ? SPEC : AC[4];
            }
            return 0;
          }, !left);
          K.commit(g, L, INK);
          if (!lifted) {
            for (let q = -2; q <= 2; q++) set(g, ox + 4 + q, oy + 7, q === 0 ? CH[4] : CH[2]);
          }
        };
        for (const k of dl) {
          const [x, y, a] = pos[k];
          if (Math.sin(a) >= -0.15) continue;
          if (hookTip.hooked && k === target) continue;
          drawChromeDuck(x, y + Math.round(0.6 * Math.sin(t * 2.5 + items[k].bob)), Math.sin(a) > 0, false, k === 0);
        }
        // Gleaming dark-obsidian & chrome domed centre island cap with razor studio specular arc
        for (let y = Math.floor(PY - IRY - 1); y <= PY + IRY + 1; y++) for (let x = PX - IRX - 1; x <= PX + IRX + 1; x++) {
          if (!inEll(x, y, IRX, IRY)) continue;
          const u = (x + 0.5 - PX) / IRX, v = (y + 0.5 - PY) / IRY, rr = u * u + v * v;
          if (rr > 0.78) d[y * n + x] = AC[2];
          else if (v < -0.35 && u < 0.15 && u > -0.55) d[y * n + x] = SPEC;
          else if (v < -0.05) d[y * n + x] = CH[3];
          else if (v < 0.35) d[y * n + x] = CH[0];
          else d[y * n + x] = CH[2];
        }
        for (const k of dl) {
          const [x, y, a] = pos[k];
          if (Math.sin(a) < -0.15) continue;
          if (hookTip.hooked && k === target) continue;
          drawChromeDuck(x, y + Math.round(0.6 * Math.sin(t * 2.5 + items[k].bob)), Math.sin(a) > 0, false, k === 0);
        }

        // Bouncing chrome trophy reaction when tapped or winning
        if (trophies.length && ((t - popT < 1.2 && popI >= 0) || (busy && s > 3.0 && s < 5.0))) {
          const idx = (t - popT < 1.2 && popI >= 0) ? popI : (Math.max(0, target) % trophies.length);
          const tr = trophies[idx], jt = (t - popT < 1.2 && popI >= 0) ? (t - popT) : (s - 3.0);
          const j = Math.round(Math.abs(Math.sin(jt * 7)) * 2.5);
          rect(g, tr.x - 1, 6, 9, 13, OBS[0]);
          K.blit(L, tr.S, tr.x, tr.y - j, (ch, q, rr) => (ch === 46 ? 0 : ch === 101 ? AC[4] : rr < 2 ? SPEC : rr < 4 ? CH[4] : rr === 4 ? CH[0] : CH[3]));
          K.commit(g, L, INK);
          spark(g, tr.x + 7, tr.y - 1, SPEC, AC[4]);
        }

        // Sleek brushed-titanium & chrome articulated magnetic crane arm
        line(g, 45, 22, hookTip.tx, hookTip.ty, (x, y) => { set(g, x, y + 1, OBS[0]); set(g, x, y, CH[3]); set(g, x, y - 1, CH[4]); });
        line(g, hookTip.tx, hookTip.ty + 1, hookTip.tx, hookTip.ty + hookTip.str, CH[3]);
        const hy2 = Math.round(hookTip.ty + hookTip.str);
        set(g, hookTip.tx, hy2, SPEC); set(g, hookTip.tx - 1, hy2 + 1, AC[4]); set(g, hookTip.tx + 1, hy2 + 1, AC[4]);
        glowAt(g, STAR, hookTip.tx, hy2, AC[3], 0.24);
        if (hookTip.hooked && target >= 0) {
          drawChromeDuck(hookTip.tx, hy2 + 6, true, true, true);
          // Dripping liquid-mercury beads + razor sparkle
          const dropY = hy2 + 8 + ((t * 10) % 7);
          set(g, hookTip.tx + 1, dropY, SPEC); set(g, hookTip.tx + 1, dropY + 1, CH[4]);
          spark(g, hookTip.tx - 3, hy2 + 1, SPEC, AC[4]);
        }
      };
    }

    // ---- Legendary 2: Arcade Neon
    const neoK = T(g, 'Neon', R.pick(['Outrun Sunset', 'Cyber Cyan', 'Laser Berry']));
    const dspK = T(g, 'Display', R.pick(['LED Scoreboard', 'Equalizer Bars', 'Star Marquee']));
    const watK = T(g, 'Water', R.pick(['Holo Grid', 'Pulse Rings', 'Scanline Wave']));
    const [NA, NB, NC] = NEON_PAL[neoK];
    const CAB = pal('#080516 #100a28 #1a123e #281c58');
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    K.bands(B, 0, n, [CAB[0], CAB[1], CAB[2], CAB[1], CAB[0]]);
    // Arcade cabinet glowing neon rails
    for (let x = 0; x < n; x++) { set(B, x, 0, NA[3]); set(B, x, 1, NA[2]); set(B, x, 18, NB[3]); }
    for (let y = 0; y < n; y++) { set(B, 0, y, NA[2]); set(B, n - 1, y, NA[2]); }
    // Glowing neon trough rim
    for (let y = 24; y < n; y++) for (let x = 1; x < n - 1; x++) {
      if (inEll(x, y, ORX, ORY) && !inEll(x, y, WRX, WRY)) bg[y * n + x] = y < PY ? NA[2] : NA[3];
      else if (y > PY && !inEll(x, y, ORX, ORY) && y < PY + ORY + 5 && Math.abs(x + 0.5 - PX) < ORX) {
        bg[y * n + x] = (x % 6 === 0) ? NB[2] : CAB[1];
      }
    }

    return (t) => {
      if (t < lastT) { h0 = -99; nextAuto = t + 1.5; ripples.length = 0; }
      lastT = t;
      for (const tp of g.input.taps()) {
        tapSeq++;
        const tx = tp.x * n, ty = tp.y * n;
        ripples.push({ x: tx, y: ty, t0: t });
        target = pickNear(t, tx, ty); h0 = t; nextAuto = t + 11;
      }
      const dragging = g.input.down && g.input.inside;
      if (!dragging && t >= nextAuto) { h0 = t; target = pickNear(t, PX - 3, PY + 4); nextAuto = t + 11; }
      const s = t - h0, busy = !dragging && s >= 0 && s < 5.6 && target >= 0;
      d.set(bg);

      // Animated Arcade Header Display
      if (dspK === 'LED Scoreboard') {
        rect(g, 5, 4, 40, 11, CAB[0]);
        for (let c = 0; c < 6; c++) {
          const x0 = 8 + c * 6, val = (Math.floor(t * 2) + c * 3 + seed) % 4;
          rect(g, x0, 6, 4, 7, CAB[1]);
          for (let r = 0; r < 7; r++) if (((val + r) & 1) === 0) { set(g, x0 + 1, 6 + r, NC[3]); set(g, x0 + 2, 6 + r, NC[4]); }
        }
      } else if (dspK === 'Equalizer Bars') {
        for (let b = 0; b < 10; b++) {
          const h = 2 + Math.round((Math.sin(t * 5 + b * 0.9) * 0.5 + 0.5) * 9);
          for (let y = 0; y < h; y++) rect(g, 4 + b * 4, 15 - y, 3, 1, y > 6 ? NA[3] : y > 3 ? NC[3] : NB[2]);
        }
      } else {
        // Chasing Star Marquee with glowing arcade frame & chase border
        rect(g, 4, 4, 42, 11, CAB[0]);
        for (let x = 4; x < 46; x++) {
          const on = ((x + Math.floor(t * 6)) % 3) === 0;
          set(g, x, 4, on ? NC[4] : NA[2]); set(g, x, 14, on ? NA[3] : NB[2]);
        }
        for (let y = 4; y <= 14; y++) { set(g, 4, y, NA[3]); set(g, 45, y, NA[3]); }
        for (let k = 0; k < 5; k++) {
          const sx = 9 + k * 8, sy = 9 + ((Math.floor(t * 4) + k) & 1);
          spark(g, sx, sy, NC[4], (k & 1) ? NA[3] : NB[3]);
        }
      }

      // Neon holographic water channel
      for (let k = 0; k < wIdx.length; k++) {
        const idx = wIdx[k], x = idx % n, y = (idx / n) | 0;
        let col = CAB[0];
        if (watK === 'Holo Grid') {
          col = ((x + Math.floor(t * 6)) % 5 === 0 || (y % 3 === 0)) ? NB[2] : CAB[0];
        } else if (watK === 'Pulse Rings') {
          const ringV = Math.sin(wRad[k] * 14 - t * 6);
          col = ringV > 0.55 ? NB[3] : ringV > 0 ? CAB[3] : CAB[0];
        } else {
          col = (y & 1) === 0 ? ((Math.sin(wAng[k] * 6 - t * 4) > 0.35) ? NB[3] : CAB[2]) : CAB[0];
        }
        d[idx] = col;
      }
      // Neon centre island
      for (let y = Math.floor(PY - IRY); y <= PY + IRY + 1; y++) for (let x = PX - IRX; x <= PX + IRX; x++) {
        if (inEll(x, y, IRX, IRY)) set(g, x, y, ((x + 0.5 - PX) / IRX) ** 2 + ((y + 0.5 - PY) / IRY) ** 2 > 0.65 ? NA[3] : CAB[2]);
      }

      const pos = items.map((_, k) => itemAt(k, t));
      const dl = pos.map((_, k) => k).sort((a, b) => pos[a][1] - pos[b][1]);
      let hookTip;
      if (dragging) {
        const tx = clamp(g.input.x * n, 4, n - 4), ty = clamp(g.input.y * n, 20, 42);
        const near = pickNear(t, tx, ty + 4);
        const [kx0, ky0] = pos[near];
        const snagged = Math.hypot(kx0 - tx, ky0 - (ty + 4)) < 7;
        if (snagged) target = near;
        hookTip = { tx, ty, str: 4, up: snagged ? 0.6 : 0, hooked: snagged };
      } else if (busy) {
        const [dx, dy] = pos[target], idle = [PX - 6, PY - 12];
        const k1 = smooth(0, 1.3, s), up = smooth(1.9, 2.9, s) - smooth(4.5, 5.5, s);
        let tx = idle[0] + (dx - idle[0]) * k1, ty = idle[1] + (dy - 12 - idle[1]) * k1;
        ty -= up * 12; tx += up * 4;
        hookTip = { tx, ty, str: s < 1.3 ? 3 : 6 - 2 * up, up, hooked: s >= 1.8 && s < 5.2 };
      } else {
        hookTip = { tx: PX - 5 + 4 * Math.sin(t * 0.5), ty: PY - 12 + Math.sin(t * 0.9), str: 3, up: 0, hooked: false };
      }

      const drawHoloDuck = (k, x, y, left) => {
        const ox = Math.round(x) - 4, oy = Math.round(y) - 6;
        const P0 = (k % 3 === 0) ? NC : (k % 3 === 1) ? NB : NA;
        K.blit(L, DUCK_S, ox, oy, (ch) => {
          switch (String.fromCharCode(ch)) {
            case 'y': return P0[3]; case 'l': return P0[4]; case 's': return P0[2]; case 'k': return NA[4]; case 'e': return CAB[0]; case 'r': return hx('#ffffff');
          }
          return 0;
        }, !left);
        K.commit(g, L, P0[0]);
      };
      for (const k of dl) {
        const [x, y, a] = pos[k];
        if (hookTip.hooked && k === target) continue;
        drawHoloDuck(k, x, y + Math.round(0.6 * Math.sin(t * 3 + items[k].bob)), Math.sin(a) > 0);
      }

      // Glowing laser crane rod & beam hook
      line(g, 44, 21, hookTip.tx, hookTip.ty, NB[3]);
      line(g, hookTip.tx, hookTip.ty + 1, hookTip.tx, hookTip.ty + hookTip.str, NA[4]);
      glowAt(g, STAR, hookTip.tx, hookTip.ty + hookTip.str, NA[3], 0.28);
      if (hookTip.hooked && target >= 0) {
        drawHoloDuck(target, hookTip.tx, hookTip.ty + hookTip.str + 6, true);
        spark(g, hookTip.tx, hookTip.ty + hookTip.str + 2, hx('#ffffff'), NC[4]);
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i], age = t - rp.t0;
        if (age > 0.9 || age < 0) { ripples.splice(i, 1); continue; }
        const rad = 2 + age * 8;
        for (let a = 0; a < 14; a++) set(g, rp.x + Math.cos(a * TAU / 14) * rad, rp.y + Math.sin(a * TAU / 14) * rad * 0.5, NA[4]);
      }
    };
  }

  add({
    name: 'Hook-a-Duck', countTraits: ["Banner","Centerpiece","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Drag to steer the fishing hook over the water and snag any duck; tap a duck to hook it fast or splash the pond.',
    recipe: 'A fairground hook-a-duck stall: yellow, pastel, crowned, or sailor ducks bob round a shimmering channel of water under warm bulbs while plush bears, bunnies, stars, or goldfish bowls wait on the prize shelves. Drag to steer the hook directly over any duck to snag it, or tap to hook fast and splash ripples. Rare 1/400 Legendaries become Koi Pond, Mercury Basin, or Arcade Neon. In homage to the Lucky Pond collection from Drop 04.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Hook-a-Duck', ['Koi Pond', 'Mercury Basin', 'Arcade Neon']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeHookLeg(leg, g);

      const duckK = T(g, 'Ducks', wchoose(R, g, 'Classic Yellow', [['Classic Yellow', 38], ['Pastel Flock', 24], ['Golden King', 16], ['Sailor Ducks', 12], ['Tiny Boats', 10]]));
      const prizeK = T(g, 'Prizes', wchoose(R, g, 'Plush Bears', [['Plush Bears', 32], ['Fair Mix', 26], ['Star Plush', 18], ['Bunnies', 14], ['Goldfish Bowls', 10]]));
      const boothK = T(g, 'Booth', wchoose(R, g, 'Classic Stall', [['Classic Stall', 40], ['Open Midway', 32], ['Double Shelf', 28]]));
      const timeK = T(g, 'Time', wchoose(R, g, 'Dusk', [['Dusk', 32], ['Sunset', 24], ['Twilight', 20], ['Midnight', 16], ['Rainy Fair', 8]]));
      const rf = rareOf(g, 'Hook-a-Duck', 'Golden Hook', 'Pond Frog');
      const E = extraOf(g, 'Hook-a-Duck');
      const ctrK = T(g, 'Centerpiece', g.home ? 'Striped' : wpick(E, [['Striped', 24], ['Mini Fountain', 22], ['Toy Lighthouse', 20], ['Lily Pads', 18], ['Pinwheel Post', 16]]));
      const banK = T(g, 'Banner', g.home ? 'None' : wpick(E, [['None', 24], ['Duck Sign', 22], ['Star Pennants', 20], ['Paper Lanterns', 18], ['Ticket Buckets', 16]]));
      T(g, 'Rare Find', rf.label);

      const awK = g.home ? (R(), 'Red') : R.pick(['Red', 'Blue', 'Mint', 'Pink', 'Gold']);
      const [A, C] = AWN[awK];
      const SK = SKIES[timeK === 'Midnight' ? 'Night' : timeK === 'Rainy Fair' ? 'Twilight' : timeK];
      const flip = g.home ? (R(), false) : R() < 0.45, seed = R.int(1, 9999);
      const ND = g.home ? (R(), 7) : R.int(6, 8);
      const kid = {
        hair: R.pick(HAIRS), skin: g.home ? (R(), SKINS[2]) : R.pick(SKINS),
        shirt: g.home ? (R(), SHIRTS[1]) : R.pick(SHIRTS), legs: R.pick(TROUS), style: g.home ? (R(), 1) : R.int(0, 2),
      };
      const PX = 24, PY = 35, ORX = 24, ORY = 9.6, WRX = 22, WRY = 8.4, IRX = 10, IRY = 3.6, TRX = 16, TRY = 5.8;
      const AW1 = boothK === 'Open Midway' ? 2 : 5;
      const ducks = Array.from({ length: ND }, (_, k) => ({
        ph: k * TAU / ND + R.range(-0.12, 0.12), bob: R.range(0, TAU),
        F: duckK === 'Pastel Flock' && R() < 0.4 ? ODD[k % ODD.length] : DUCK,
        king: duckK === 'Golden King' && k === 0,
        boat: duckK === 'Tiny Boats' && (k & 1) === 0,
      }));
      const INK = hx('#1c0c16'), DINK = hx('#3a1a0c'), POLE = pal('#5a3a1a #a07838 #d8b060');

      // Static background according to Booth type
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      if (boothK === 'Open Midway') {
        K.bands(B, 0, 25, SK.sky);
        drawFerris(B, 10, 13, 7, mix(SK.sky[2], SK.amb, 0.5), BULB[3]);
        if (timeK === 'Midnight' || timeK === 'Twilight') {
          for (let k = 0; k < 14; k++) set(B, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * 14, hx('#e6eeff'));
          drawMoon(B, 42, 6, 3, true, hx('#fff0c8'), SK.sky[0]);
        }
        drawBunting(B, 1, 48, 3, 3, A[3], GOLD[3], INK);
        for (let y = 16; y < 26; y++) for (let x = 2; x < n - 2; x++) bg[y * n + x] = WALL[2];
        for (let y = 4; y < n; y++) { bg[y * n] = WALL[0]; bg[y * n + 1] = WALL[2]; bg[y * n + n - 2] = WALL[1]; bg[y * n + n - 1] = WALL[0]; }
      } else {
        K.bands(B, 0, 4, SK.sky.slice(2));
        for (let y = 3; y < n; y++) for (let x = 0; x < n; x++) {
          const lit = y < 14 ? 4 : y < 22 ? 3 : 2;
          bg[y * n + x] = (x % 8) === 0 ? WALL[lit - 2] : WALL[lit];
        }
        K.glow(B, 25, 13, 22, hx('#ffc070'), 4, 0.16);
        awning(B, 0, AW1, 3, 5, 2, A, C);
        for (let y = AW1 + 1; y < n; y++) { bg[y * n] = WALL[0]; bg[y * n + 1] = WALL[2]; bg[y * n + n - 2] = WALL[1]; bg[y * n + n - 1] = WALL[0]; }
        if (boothK === 'Double Shelf') {
          // Upper mini shelf + bunting
          for (let x = 2; x < n - 2; x++) { bg[12 * n + x] = C[2]; bg[13 * n + x] = WALL[0]; }
          drawBunting(B, 2, 47, AW1 + 2, 2, A[3], GOLD[3], INK);
        }
      }

      // Main prize shelf & prizes
      const shelfY = boothK === 'Open Midway' ? 21 : 20;
      for (let x = 2; x < n - 2; x++) { bg[shelfY * n + x] = C[3]; bg[(shelfY + 1) * n + x] = C[1]; bg[(shelfY + 2) * n + x] = WALL[0]; }
      const kinds = prizeK === 'Plush Bears' ? ['Bear', 'Bear', 'Ball', 'Bear']
        : prizeK === 'Star Plush' ? ['Star', 'Star', 'Bear', 'Star']
        : prizeK === 'Bunnies' ? ['Bunny', 'Bunny', 'Star', 'Bunny']
        : prizeK === 'Goldfish Bowls' ? ['Bowl', 'Bear', 'Bowl', 'Bowl']
        : ['Bear', 'Bunny', 'Star', 'Ball'];
      const prizes = [];
      for (let x = 3, k = 0; x < n - 8; x += 8, k++) {
        const kind = kinds[(k + (g.home ? 0 : seed)) % kinds.length], S = PRIZES[kind];
        const pk = kind === 'Bear' ? [5, 0, 1][(k + seed) % 3] : (k * 2 + seed) % PRIZE.length;
        prizes.push({ x: x + R.int(0, 1), y: shelfY - S.h, S, P: PRIZE[pk], kind });
      }
      const drawPrize = (L, pz, dy) => K.blit(L, pz.S, pz.x, pz.y + dy, (ch, q, rr) => {
        switch (String.fromCharCode(ch)) {
          case 'b': return q + rr < 4 ? pz.P[3] : q > 4 && rr > 3 ? pz.P[1] : pz.P[2];
          case 'w': return WATER[3]; case 'n': return pz.kind === 'Bowl' ? BEAK[1] : pz.P[3]; case 'e': return INK;
        }
        return 0;
      });
      const LB = K.layer(n);
      prizes.forEach(pz => { drawPrize(LB, pz, 0); K.commit(B, LB, INK); });

      // Trough rim & front skirt
      const inEll = (x, y, rx, ry) => ((x + 0.5 - PX) / rx) ** 2 + ((y + 0.5 - PY) / ry) ** 2 < 1;
      for (let y = 24; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (y > PY && !inEll(x, y, ORX, ORY) && y < PY + ORY + 6 && Math.abs(x + 0.5 - PX) < ORX) {
          bg[i] = inEll(x, y - 1, ORX, ORY) ? C[3] : (Math.floor((x + 1) / 6) & 1 ? A[1] : C[1]);
        } else if (inEll(x, y, ORX, ORY) && !inEll(x, y, WRX, WRY)) bg[i] = y < PY ? C[1] : C[2];
      }
      for (let y = Math.floor(PY + ORY); y < n; y++) for (let x = 0; x < n; x++) {
        if (Math.abs(x + 0.5 - PX) >= ORX - 0.5 || y >= PY + ORY + 6) bg[y * n + x] = mix(SK.amb, WALL[1], 0.5);
      }
      const wIdx = [], wAng = [], wRad = [], islIdx = [], islCol = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (inEll(x, y, WRX, WRY) && !inEll(x, y, IRX + 1, IRY + 1)) {
          const ux = (x + 0.5 - PX) / WRX, uy = (y + 0.5 - PY) / WRY;
          wIdx.push(y * n + x); wAng.push(Math.atan2(uy, ux)); wRad.push(Math.hypot(ux, uy));
        } else if (inEll(x, y, IRX, IRY)) {
          islIdx.push(y * n + x);
          islCol.push(((x + 0.5 - PX) / IRX) ** 2 + ((y + 0.5 - PY) / IRY) ** 2 > 0.55 ? A[2] : C[2]);
        } else if (inEll(x, y - 2, IRX, IRY) && y > PY) {
          islIdx.push(y * n + x); islCol.push(A[1]);
        }
      }
      const lights = bulbString(3, 46, boothK === 'Open Midway' ? 5 : AW1 + 4, 1, 5), STAR = stencil(4, 3);
      const L = K.layer(n), L2 = K.layer(n), out = new Uint32Array(n * n);
      const duckAt = (k, t) => { const a = ducks[k].ph + t * 0.32; return [PX + TRX * Math.cos(a), PY + TRY * Math.sin(a), a]; };
      const drawDuck = (dk, x, y, left, lifted) => {
        const F = dk.F, ox = Math.round(x) - 4, oy = Math.round(y) - 6;
        if (dk.boat) {
          K.blit(L, BOAT_S, ox, oy + 1, (ch) => {
            switch (String.fromCharCode(ch)) {
              case 's': return C[4]; case 'b': return A[3]; case 'r': return GOLD[4];
            }
            return 0;
          }, !left);
          K.commit(g, L, DINK);
        } else {
          K.blit(L, DUCK_S, ox, oy, (ch) => {
            switch (String.fromCharCode(ch)) {
              case 'y': return F[3]; case 'l': return F[4]; case 's': return F[2]; case 'k': return BEAK[1]; case 'e': return INK; case 'r': return dk.king ? GOLD[4] : C[3];
            }
            return 0;
          }, !left);
          if (dk.king) {
            set(L, ox + (left ? 2 : 5), oy - 1, GOLD[4]); set(L, ox + (left ? 3 : 4), oy, GOLD[3]); set(L, ox + (left ? 1 : 6), oy, GOLD[4]);
          } else if (duckK === 'Sailor Ducks') {
            rect(L, ox + (left ? 1 : 4), oy, 3, 1, hx('#ffffff')); set(L, ox + (left ? 2 : 5), oy - 1, hx('#244684'));
          }
          K.commit(g, L, DINK);
        }
        if (!lifted) for (let q = -3; q <= 3; q++) set(g, ox + 4 + q, oy + 7, mix(WATER[3], WATER[4], Math.abs(q) < 2 ? 1 : 0.3));
      };

      let h0 = 1.5, target = -1, lastT = -1, nextAuto = 1.5, prizePop = -1, prizePopT = -9;
      const ripples = [];
      const pickTarget = (t, tx, ty) => {
        if (tx !== undefined) {
          let best = 0, bd = 999;
          for (let k = 0; k < ND; k++) { const [x, y] = duckAt(k, t); const dd = Math.hypot(x - tx, y - ty); if (dd < bd) { bd = dd; best = k; } }
          return best;
        }
        let best = -1, bv = -9;
        for (let k = 0; k < ND; k++) { const [x, y] = duckAt(k, t + 1.8); const v = (y - PY) / TRY - Math.abs(x - (PX - 4)) / TRX; if (v > bv) { bv = v; best = k; } }
        return best;
      };

      return (t) => {
        if (t < lastT) { h0 = -99; nextAuto = t + 1.5; ripples.length = 0; prizePop = -1; }
        lastT = t;
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          if (ty < shelfY + 2) {
            // Tap on prize shelf bounces that prize!
            let bp = 0, bd = 99;
            prizes.forEach((pz, idx) => { const dd = Math.abs(pz.x + 3 - tx); if (dd < bd) { bd = dd; bp = idx; } });
            prizePop = bp; prizePopT = t;
          } else {
            ripples.push({ x: tx, y: ty, t0: t });
            h0 = t; target = pickTarget(t, tx, ty); nextAuto = t + 11;
          }
        }
        const dragging = g.input.down && g.input.inside;
        const ptrX = (flip ? 1 - g.input.x : g.input.x) * n, ptrY = g.input.y * n;
        if (!dragging && t >= nextAuto) { h0 = t; target = pickTarget(t); nextAuto = t + 11; }
        const s = t - h0, busy = !dragging && s >= 0 && s < 5.8 && target >= 0;
        d.set(bg);

        // Shimmering water channel
        for (let k = 0; k < wIdx.length; k++) {
          const a = wAng[k] - t * 0.32, band = Math.floor(wRad[k] * 6), rip = K.hash(Math.floor(a * 9), band, seed);
          d[wIdx[k]] = rip > 0.86 ? WATER[3] : wRad[k] > 0.9 || wAng[k] < 0 ? WATER[1] : WATER[2];
        }
        lights.forEach(([x], k) => {
          const y = PY - 7 + (k & 1);
          if (inEll(x, y, WRX, WRY) && !inEll(x, y, IRX + 1, IRY + 1)) {
            const w = (Math.floor(t * 3) + k) % 3 ? 2 : 1;
            for (let q = 0; q < w; q++) set(g, x + q, y, timeK === 'Sunset' ? BULB[3] : BULB[2]);
            set(g, x, y + 1, WATER[3]);
          }
        });
        // Tap splash ripples + rainy fair drops
        if (timeK === 'Rainy Fair') {
          for (let q = 0; q < 3; q++) {
            const rp = (t * 1.6 + q * 0.37) % 1;
            const ra = K.hash(Math.floor(t * 1.6 + q), q, seed) * TAU;
            const rx = PX + TRX * Math.cos(ra), ry = PY + TRY * Math.sin(ra), rr = 1 + rp * 4;
            for (let a = 0; a < 8; a++) set(g, rx + Math.cos(a * TAU / 8) * rr, ry + Math.sin(a * TAU / 8) * rr * 0.45, WATER[4]);
          }
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i], age = t - rp.t0;
          if (age > 1.1 || age < 0) { ripples.splice(i, 1); continue; }
          const rad = 1.5 + age * 8;
          for (let a = 0; a < 14; a++) {
            const rx = rp.x + Math.cos(a * TAU / 14) * rad, ry = rp.y + Math.sin(a * TAU / 14) * rad * 0.45;
            if (inEll(rx, ry, WRX, WRY)) set(g, rx, ry, WATER[4]);
          }
        }

        const pos = ducks.map((_, k) => duckAt(k, t));
        const dl = pos.map((_, k) => k).sort((a, b) => pos[a][1] - pos[b][1]);
        let hookTip;
        if (dragging) {
          const tx = clamp(ptrX, 4, n - 4), ty = clamp(ptrY - 5, 16, 40);
          const near = pickTarget(t, tx, ty + 6);
          const [dx, dy] = pos[near];
          const snagged = Math.hypot(dx - tx, dy - (ty + 6)) < 7;
          if (snagged) target = near;
          hookTip = { tx, ty, str: 5, up: snagged ? 0.8 : 0, hooked: snagged };
        } else if (busy) {
          const [dx, dy] = pos[target], idle = [PX - 6, PY - 12];
          const k1 = smooth(0, 1.4, s), up = smooth(2.0, 3.0, s) - smooth(4.6, 5.6, s);
          let tx = idle[0] + (dx + 1 - idle[0]) * k1, ty = idle[1] + (dy - 13 - idle[1]) * k1;
          if (s > 4.6) { tx = dx + 1 + (idle[0] - dx - 1) * smooth(5.0, 5.8, s); ty = (dy - 13) + (idle[1] - dy + 13) * smooth(5.0, 5.8, s); }
          ty -= up * 14; tx += up * 5;
          const str = s < 1.4 ? 3 : s < 2 ? 3 + 4 * smooth(1.4, 1.9, s) : 7 - 3 * up;
          hookTip = { tx, ty, str, up, hooked: s >= 1.9 && s < 5.4 };
        } else {
          hookTip = { tx: PX - 6 + 4 * Math.sin(t * 0.5), ty: PY - 12 + Math.sin(t * 0.9), str: 3, up: 0, hooked: false };
        }

        const drawRing = (front) => {
          for (const k of dl) {
            const [x, y, a] = pos[k], isFront = Math.sin(a) >= -0.15;
            if (isFront !== front) continue;
            if (hookTip.hooked && k === target) continue;
            const bob = Math.round(0.6 * Math.sin(t * 2.4 + ducks[k].bob));
            drawDuck(ducks[k], x, y + bob, Math.sin(a) > 0, false);
          }
        };
        drawRing(false);
        for (let k = 0; k < islIdx.length; k++) d[islIdx[k]] = islCol[k];

        // ---- Extra Centerpiece visual diversity trait (Hook-a-Duck)
        if (ctrK === 'Mini Fountain') {
          rect(g, PX - 2, PY - 3, 5, 3, STEEL[2]); rect(g, PX - 1, PY - 5, 3, 2, STEEL[3]);
          for (let q = 0; q < 4; q++) {
            const ph = (t * 2.4 + q * 0.25) % 1, dirX = (q & 1) ? 1 : -1;
            const fx2 = PX + dirX * ph * 5.5, fy2 = PY - 5 - Math.sin(ph * Math.PI) * 5.5 + ph * 3;
            set(g, fx2, fy2, ph < 0.5 ? hx('#e6f8ff') : WATER[4]);
          }
        } else if (ctrK === 'Toy Lighthouse') {
          rect(g, PX - 2, PY - 8, 5, 8, hx('#f4eee2'));
          rect(g, PX - 2, PY - 6, 5, 2, hx('#d8343c')); rect(g, PX - 2, PY - 2, 5, 2, hx('#d8343c'));
          rect(g, PX - 1, PY - 10, 3, 2, BULB[4]); set(g, PX, PY - 11, hx('#c83238'));
          const bDir = Math.sin(t * 2.8) * 9;
          line(g, PX, PY - 9, PX + bDir, PY - 10, BULB[3]);
          glowAt(g, STAR, PX, PY - 9, BULB[3], 0.22);
        } else if (ctrK === 'Lily Pads') {
          for (const [lx, ly] of [[PX - 4, PY], [PX + 3, PY - 1], [PX, PY + 1]]) {
            disc(g, lx, ly, 2.3, hx('#2a7c44')); set(g, lx + 1, ly - 1, hx('#48a862'));
          }
          set(g, PX - 4, PY - 1, hx('#ff8eb8')); set(g, PX + 3, PY - 2, hx('#ffd6e8'));
        } else if (ctrK === 'Pinwheel Post') {
          line(g, PX, PY - 8, PX, PY + 1, GOLD[2]);
          for (let q = 0; q < 4; q++) {
            const a = t * 5.2 + q * Math.PI / 2;
            const pc = q === 0 ? hx('#ff5868') : q === 1 ? hx('#ffd84a') : q === 2 ? hx('#58c8ff') : hx('#d87eff');
            line(g, PX, PY - 8, PX + Math.cos(a) * 3.8, PY - 8 + Math.sin(a) * 3.8, pc);
          }
          set(g, PX, PY - 8, hx('#fff8ec'));
        }

        // ---- Rare Find Tier 2 (Secret · Pond Frog on center island!)
        if (rf.tier === 2) {
          const hop = (hookTip.hooked || (busy && s > 3.0 && s < 5.2)) ? Math.round(Math.abs(Math.sin(t * 10)) * 2.6) : 0;
          const fx2 = PX + (ctrK === 'Toy Lighthouse' ? 5 : 0), fy2 = PY - 1 - hop;
          disc(L, fx2, fy2, 2.6, hx('#2e8c4e'));
          set(L, fx2 - 1, fy2 - 2, hx('#4eb66c')); set(L, fx2 + 1, fy2 - 2, hx('#4eb66c'));
          const blink = (t % 3.2) < 0.16;
          set(L, fx2 - 1, fy2 - 2, blink ? hx('#1c5832') : hx('#fff8d8'));
          set(L, fx2 + 1, fy2 - 2, blink ? hx('#1c5832') : hx('#fff8d8'));
          set(L, fx2, fy2 + 1, hx('#c8e8a8'));
          // Tiny golden frog crown!
          set(L, fx2 - 1, fy2 - 3, hx('#f4c434')); set(L, fx2, fy2 - 4, hx('#fff298')); set(L, fx2 + 1, fy2 - 3, hx('#f4c434'));
          K.commit(g, L, INK);
        }

        drawRing(true);

        // Child leaning in with bolder fishing pole
        const lean = 0.22 + 0.14 * (busy ? smooth(0, 1.4, s) - hookTip.up * 0.8 : dragging ? 0.4 : 0) + 0.03 * Math.sin(t * 0.7);
        const kx = 37, kTop = 22, hip = kTop + 17;
        K.blit(L2, KID_S, kx, kTop, (ch, q, rr) => {
          switch (String.fromCharCode(ch)) {
            case 'H': return rr < 2 ? kid.hair[1] : kid.hair[0]; case 'f': return rr < 5 ? kid.skin[3] : kid.skin[2]; case 'e': return kid.hair[0]; case 'm': case 's': return kid.skin[1];
            case 'T': return kid.shirt[rr < 12 ? 2 : 1]; case 'L': return kid.legs[1]; case 'k': return INK;
          }
          return 0;
        });
        if (kid.style === 1) { rect(L2, kx + 9, kTop + 3, 2, 3, kid.hair[1]); rect(L2, kx + 10, kTop + 4, 2, 2, kid.hair[0]); }
        if (kid.style === 2) { rect(L2, kx + 2, kTop - 1, 7, 3, kid.shirt[1]); rect(L2, kx + 2, kTop - 1, 7, 1, kid.shirt[2]); rect(L2, kx - 1, kTop + 2, 4, 1, kid.shirt[0]); }
        for (let y = kTop - 2; y < Math.min(n, kTop + 26); y++) {
          if (y < 0) continue;
          const sh = y < hip ? Math.round((hip - y) * lean) : 0;
          for (let x = kx - 2; x < Math.min(n, kx + 14); x++) {
            if (x < 0) continue;
            const v = L2.d[y * n + x]; if (!v) continue; L2.d[y * n + x] = 0; const xx = x - sh; if (xx >= 0) L.d[y * n + xx] = v;
          }
        }
        const hy = kTop + 12, hxx = kx - Math.round((hip - hy) * lean) - 1;
        line(L, kx + 3 - Math.round((hip - kTop - 11) * lean), kTop + 11, hxx, hy, (x, y) => { set(L, x, y, kid.shirt[2]); set(L, x, y + 1, kid.shirt[1]); });
        K.commit(g, L, INK);

        const { tx, ty, str } = hookTip, ddx = tx - hxx, ddy = ty - hy, len = Math.hypot(ddx, ddy) || 1;
        line(g, hxx + ddx / len * -7, hy + ddy / len * -7, tx, ty, (x, y, i) => { set(g, x, y + 1, INK); set(g, x, y, i % 5 === 0 ? POLE[1] : POLE[2]); set(g, x, y - 1, POLE[1]); });
        line(g, hxx + ddx / len * -7, hy + ddy / len * -7, tx, ty, (x, y) => set(g, x, y, POLE[2]));
        line(g, tx, ty + 1, tx, ty + str, STEEL[3]);
        const hy2 = Math.round(ty + str);
        set(g, tx, hy2, rf.tier === 1 ? hx('#fff498') : STEEL[4]);
        set(g, tx + 1, hy2 + 1, rf.tier === 1 ? hx('#f4c434') : STEEL[4]);
        set(g, tx - 1, hy2 + 1, rf.tier === 1 ? hx('#e6a820') : STEEL[3]);
        if (rf.tier === 1) {
          // Rare · Golden Hook: solid-gold glowing hook, gilded pole tip & shimmering sparkles!
          set(g, tx, ty, hx('#fff498')); set(g, tx, ty + 1, hx('#f4c434'));
          glowAt(g, STAR, tx, hy2, hx('#ffd64a'), 0.28 + 0.1 * Math.sin(t * 6));
          if (((t * 5) | 0) % 2 === 0) spark(g, tx, hy2 - 1, hx('#fffce0'), hx('#f4c434'));
        }
        set(g, hxx, hy, kid.skin[3]); set(g, hxx + 1, hy + 1, kid.skin[2]); set(g, hxx + 3, hy + 1, kid.skin[2]);

        if (hookTip.hooked && target >= 0) {
          const sw = Math.round(Math.sin(t * 4) * 0.8 * hookTip.up);
          drawDuck(ducks[target], tx + 1 + sw, hy2 + 7, true, true);
          if (hookTip.up > 0.3) {
            for (let q = 0; q < 2; q++) { const dy2 = ((t * 9 + q * 4) % 8); set(g, tx + sw + q * 2, hy2 + 9 + dy2, WATER[4]); }
            spark(g, tx + sw - 3, hy2 + 1, BULB[4], BULB[3]);
          }
        }

        // Winning prize jump (auto win or shelf tap!)
        const win = (busy && s > 3.0 && s < 5.2) || (dragging && hookTip.hooked);
        const popActive = t - prizePopT < 1.4 && prizePop >= 0;
        if (win || popActive) {
          const wp = popActive ? prizes[prizePop] : prizes[(Math.max(0, target) + seed) % prizes.length];
          const jt = popActive ? (t - prizePopT) : (s - 3);
          const j = Math.round(Math.abs(Math.sin(jt * 6.5)) * 3);
          for (let y = wp.y - 3; y < shelfY; y++) for (let x = wp.x - 1; x < wp.x + wp.S.w + 1; x++) {
            set(g, x, y, boothK === 'Open Midway' && y < 16 ? SK.sky[3] : WALL[y < 14 ? 4 : 3]);
          }
          drawPrize(L, wp, -j); K.commit(g, L, INK);
          spark(g, wp.x + wp.S.w + 1, wp.y - 1, BULB[4], BULB[3]);
        }

        // Diagonal soft rain streaks on Rainy Fair
        if (timeK === 'Rainy Fair') {
          for (let q = 0; q < 14; q++) {
            const rx = ((K.hash(q, 5, seed) * n - t * 14) % n + n) % n;
            const ry = ((K.hash(q, 6, seed) * n + t * 24) % n + n) % n;
            set(g, rx, ry, WATER[4]); set(g, rx - 1, ry + 1, WATER[3]);
          }
        }

        // ---- Extra Banner visual diversity trait (Hook-a-Duck)
        if (banK === 'Duck Sign') {
          rect(g, 16, 1, 18, 6, hx('#522c18')); rect(g, 17, 2, 16, 4, hx('#f4e6c4'));
          rect(g, 19, 3, 3, 2, DUCK[3]); set(g, 22, 3, BEAK[1]);
          rect(g, 24, 3, 7, 1, hx('#b82c34')); rect(g, 24, 5, 5, 1, hx('#304c84'));
        } else if (banK === 'Star Pennants') {
          drawBunting(g, 2, 47, boothK === 'Open Midway' ? 8 : 6, 3, hx('#ffd84a'), hx('#ff5868'), INK);
        } else if (banK === 'Paper Lanterns') {
          for (const lx of [5, 44]) {
            const ly = boothK === 'Open Midway' ? 9 : 8;
            rect(g, lx - 2, ly, 4, 5, hx('#e03840')); rect(g, lx - 1, ly + 1, 2, 3, BULB[4]);
            rect(g, lx - 1, ly - 1, 2, 1, GOLD[3]); rect(g, lx - 1, ly + 5, 2, 1, GOLD[3]);
            glowAt(g, STAR, lx, ly + 2, hx('#ff7848'), 0.24);
          }
        } else if (banK === 'Ticket Buckets') {
          for (const bx0 of [2, 43]) {
            rect(g, bx0, 42, 5, 6, hx('#d8323c'));
            rect(g, bx0 + 1, 42, 1, 6, hx('#fff0d8')); rect(g, bx0 + 3, 42, 1, 6, hx('#fff0d8'));
            rect(g, bx0, 41, 5, 1, GOLD[3]);
          }
        }

        // Bulbs chase + win flash
        lights.forEach(([x, y], k) => {
          const on = (win || popActive) ? (Math.floor(t * 6) & 1) === 0 || (k & 1) === 0 : ((k + Math.floor(t * 2)) % 4) !== 0;
          bulb(g, x, y, on);
          if (on) glowAt(g, STAR, x + 1, y + 1, BULB[2], timeK === 'Midnight' ? 0.18 : 0.13);
        });
        wire(g, 3, 46, boothK === 'Open Midway' ? 5 : AW1 + 4, 1, INK);
        if (flip) { out.set(d); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = out[y * n + n - 1 - x]; }
      };
    },
  });
})();

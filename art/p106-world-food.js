// Daily issue: from collections-replacements/lab/public/js/p106-world-food.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · World Food: everyday food from round the world, close up at the counter, as chunky pixel art in the Set 4 way
// (flat stepped tones, 1-cell ink outlines, light that spills), each always gently moving and richly interactive.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Takeaway Tour' }, def));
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
  // Seeded choice that keeps `home` on g.home while always drawing once from R.
  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const frac = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;

  // Compact sprite builder: draw(L, ox, oy, flush) -> flat [dx, dy, col, ...]
  const mkSpr = (w, h, draw, ink) => {
    const S = Math.max(w, h) + 2, L = K.layer(S), tmp = K.layer(S);
    draw(L, 1, 1, () => K.commit(tmp, L, ink)); K.commit(tmp, L, ink);
    const out = []; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = tmp.d[y * S + x]; if (c) out.push(x - 1, y - 1, c); }
    return out;
  };
  const blitS = (g, s, x, y) => {
    x = Math.round(x); y = Math.round(y);
    const { n, d } = g;
    for (let k = 0; k < s.length; k += 3) {
      const px = x + s[k], py = y + s[k + 1];
      if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = s[k + 2];
    }
  };
  const mirror = g => {
    const { n, d } = g;
    for (let y = 0; y < n; y++) {
      let a = y * n, b = a + n - 1;
      while (a < b) { const v = d[a]; d[a] = d[b]; d[b] = v; a++; b--; }
    }
  };
  const steam = (g, x0, y0, len, t, ph, col, a) => {
    const { n, d } = g;
    for (let k = 0; k < len; k++) {
      if (frac(k * 0.09 - t * 0.42 + ph) > 0.62) continue;
      const y = Math.round(y0 - k), x = Math.round(x0 + Math.sin(k * 0.3 - t * 1.5 + ph) * (0.8 + k * 0.09)), al = a * (1 - k / len);
      for (let q = 0; q < 2; q++) {
        const xx = x + q;
        if (xx >= 0 && y >= 0 && xx < n && y < n) { const i = y * n + xx; d[i] = mix(d[i], col, al); }
      }
    }
  };
  const packLayer = (layer, n) => {
    const out = [];
    for (let i = 0; i < n * n; i++) if (layer.d[i]) out.push(i, layer.d[i]);
    return out;
  };
  const blitPacked = (d, arr) => { for (let k = 0; k < arr.length; k += 2) d[arr[k]] = arr[k + 1]; };

  // =========================================================================================================
  // 1. SUSHI TRAIN (grid 40, 12 fps)
  // Light: overhead warm counter lamps (white at lunch, amber at evening, focused spotlight late night) hitting
  // white rice tops and steel rails; ambient shadows lean slate-blue/plum.
  // =========================================================================================================
  const RICE = pal('#a89a88 #c9bca8 #ebe2d0 #fffaf0');
  const FISH = {
    Salmon: { c: pal('#b8502a #e06a34 #ff9454 #ffc08e'), stripe: hx('#ffe2c8') },
    Tuna: { c: pal('#56101e #9a2030 #cc3a46 #ee6c74') },
    Egg: { c: pal('#9a6e14 #d8a82a #f4cf50 #fff08a') },
    Prawn: { c: pal('#b04a2a #ec7a4c #ffac84 #ffd8c0'), stripe: hx('#fff2e6'), tail: hx('#d83a24') },
  };
  const ROLLS = {
    Cucumber: pal('#3a8428 #74bc4a'),
    Tuna: pal('#a82a38 #e05a62'),
    Salmon: pal('#e06a34 #ffa064'),
    Avocado: pal('#4c7e22 #9cc84e'),
  };
  const IKURA = pal('#a02810 #df4e18 #ff7e2c #ffd07a');
  const NORI = pal('#121c18 #1e2c26 #34463c');
  const KINDS_BASE = [['n', 'Salmon'], ['r', 'Cucumber'], ['n', 'Tuna'], ['n', 'Egg'], ['r', 'Salmon'], ['n', 'Prawn'], ['r', 'Tuna']];
  const KINDS_OMA = [['n', 'Salmon'], ['g', 'Ikura'], ['n', 'Tuna'], ['r', 'Avocado'], ['n', 'Prawn'], ['n', 'Egg'], ['g', 'Ikura']];
  const PLATESETS = {
    Rainbow: ['#d84444', '#f0a028', '#3a8ed0', '#4a9e48', '#e86a9a'],
    Pastel: ['#e8909e', '#f0c070', '#80b8e0', '#94c486', '#b898dc'],
    'Red & Gold': ['#b8302c', '#d8a838', '#8a2a3a', '#e8c060', '#c84a30'],
    'Ceramic Blue': ['#2a528a', '#4678b4', '#6ea0d4', '#2e3e6e', '#92bce0'],
    Gilded: ['#d8a028', '#f0c448', '#c88820', '#e8b43c', '#f4d678'],
  };
  const COUNTERS = {
    Cedar: pal('#3a2214 #5a361e #7a4e2e #9a6a40 #bc8a58'),
    Lacquer: pal('#260c10 #441616 #64221e #84342a #a85240'),
    Ash: pal('#4e3c2c #7a624a #a28666 #c0a482 #dcc4a0'),
    Slate: pal('#1e2430 #2e3646 #424c60 #5e6a80 #8692a8'),
  };
  const CUPS = {
    Celadon: pal('#2e4a40 #4e7a66 #78a890 #a8ccb4 #d8eedc'),
    Cream: pal('#5e4e3a #94805e #c0ac8a #e0d0b0 #f6ecd8'),
    Indigo: pal('#141c3a #24305a #3a4c80 #5a72a4 #8aa2c8'),
    Raku: pal('#2a1414 #4e221c #7c3628 #a85038 #d87a58'),
  };
  const SHOURS = {
    Lunch: { key: hx('#fff0d4'), amb: hx('#445474'), wall: pal('#24181a #33221e #443026 #574030') },
    Evening: { key: hx('#ffc684'), amb: hx('#362c54'), wall: pal('#180f16 #241820 #332224 #44302a') },
    'Late Night': { key: hx('#ffdca0'), amb: hx('#242a4e'), wall: pal('#101222 #181c30 #222640 #303452') },
  };
  const STEEL = pal('#2a3038 #444c58 #66707c #8e98a2 #c4ccd0');
  const STICK = pal('#9e7c50 #c4a274 #e6cc9c');

  const drawPiece = (L, px, by, kind, goldSpec) => {
    if (kind[0] === 'n') {
      const F = FISH[kind[1]];
      for (let y = by - 3; y <= by; y++) for (let x = px - 4; x <= px + 3; x++) {
        if (y === by - 3 && (x === px - 4 || x === px + 3)) continue;
        put(L, x, y, x === px + 3 || y === by ? RICE[1] : x === px - 4 || (y === by - 2 && x < px) ? RICE[3] : RICE[2]);
      }
      if (kind[1] === 'Egg') {
        for (let y = by - 7; y <= by - 3; y++) for (let x = px - 4; x <= px + 3; x++) put(L, x, y, y === by - 7 ? F.c[3] : x === px + 3 || y === by - 3 ? F.c[1] : F.c[2]);
        for (let y = by - 7; y <= by; y++) { put(L, px - 1, y, NORI[2]); put(L, px, y, NORI[1]); }
      } else {
        for (const [y, a, b] of [[by - 6, -3, 2], [by - 5, -4, 3], [by - 4, -5, 4]]) for (let x = px + a; x <= px + b; x++) {
          let c = y === by - 6 ? F.c[3] : x === px + b ? F.c[1] : x <= px - 2 && y === by - 5 ? F.c[3] : F.c[2];
          if (F.stripe && y > by - 6 && x > px + a && x < px + b && (kind[1] === 'Prawn' ? ((x - px + 8) >> 1) % 2 === 0 : ((x - y) % 4 + 4) % 4 === 0)) c = F.stripe;
          put(L, x, y, c);
        }
        put(L, px - 5, by - 3, F.c[1]); put(L, px + 4, by - 3, F.c[1]);
        if (F.tail) { rect(L, px + 5, by - 7, 2, 2, F.tail); put(L, px + 5, by - 5, F.tail); }
      }
      if (goldSpec) { put(L, px - 1, by - 6, hx('#ffe680')); put(L, px, by - 5, hx('#fff4b8')); }
    } else if (kind[0] === 'g') {
      // Ikura gunkan: dark nori cup overflowing with glossy orange-red salmon roe pearls
      for (let y = by - 5; y <= by; y++) for (let x = px - 4; x <= px + 3; x++) {
        put(L, x, y, x === px - 4 ? NORI[2] : x === px + 3 || y === by ? NORI[0] : NORI[1]);
      }
      for (let y = by - 7; y <= by - 4; y++) for (let x = px - 3; x <= px + 2; x++) {
        if (y === by - 7 && (x === px - 3 || x === px + 2)) continue;
        const gl = ((x + y) & 1) === 0;
        put(L, x, y, y === by - 7 ? (gl ? IKURA[3] : IKURA[2]) : gl ? IKURA[2] : IKURA[1]);
      }
      put(L, px - 2, by - 6, IKURA[3]); put(L, px + 1, by - 6, IKURA[3]);
      if (goldSpec) put(L, px, by - 7, hx('#fff2a6'));
    } else {
      const fc = ROLLS[kind[1]] || ROLLS.Cucumber;
      for (let y = by - 4; y <= by; y++) for (let x = px - 4; x <= px + 3; x++) put(L, x, y, x === px - 4 ? NORI[2] : x === px + 3 || y === by ? NORI[0] : NORI[1]);
      K.ell(L, px, by - 5, 4, 2.4, (x, y, nx, ny) => {
        const r = nx * nx + ny * ny;
        return r > 0.72 ? NORI[2] : r < 0.22 ? (ny < 0 ? fc[1] : fc[0]) : ny < 0.1 ? RICE[3] : RICE[2];
      });
      if (goldSpec) put(L, px, by - 6, hx('#ffe680'));
    }
  };

  add({
    name: 'Sushi Train', countTraits: ["Plates","Menu","Counter","Rare Find"], seed: 0, sizes: [40], fps: 12,
    interactive: 'Tap a plate to snatch & dip sushi, tap the tea to steam, or drag along the belt to spin the train.',
    recipe: 'Up close at a conveyor-belt sushi counter: colourful plates of nigiri, rolls and ikura glide past under noren curtains, shoji screens or glowing lanterns while green tea steams on the counter. Tap any plate to snatch a piece and dip it in soy, tap the tea for a steam puff, or drag left and right to drive the conveyor belt yourself.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Sushi Train', ['Bismuth Rail', 'Neon Kaiten', 'Orbital Ring']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always consume standard R choices in a fixed order
      const backdropK = choose(g, R, 'Cedar Bar', [['Cedar Bar', 38], ['Shoji Screen', 26], ['Lantern Row', 22], ['Rainy Window', 14]]);
      const plateK = choose(g, R, 'Rainbow', [['Rainbow', 34], ['Pastel', 22], ['Red & Gold', 20], ['Ceramic Blue', 14], ['Gilded', 10]]);
      const counterK = choose(g, R, 'Cedar', [['Cedar', 35], ['Lacquer', 25], ['Ash', 22], ['Slate', 18]]);
      const cupK = choose(g, R, 'Celadon', [['Celadon', 32], ['Cream', 26], ['Indigo', 22], ['Raku', 20]]);
      const hourK = choose(g, R, 'Lunch', [['Lunch', 46], ['Evening', 34], ['Late Night', 20]]);
      const specK = choose(g, R, 'Classic', [['Classic', 48], ['Omakase', 26], ['Chef Board', 16], ['Golden Catch', 10]]);
      const flip = g.home ? false : R.bool(0.45);
      const dir = g.home ? -1 : (R.bool(0.5) ? 1 : -1);
      const seed = R.int(1, 9999);
      const gap = g.home ? 4 : R.int(3, 6);
      const PITCH = 18 + gap, COUNT = 5, LOOP = PITCH * COUNT, V = 1.8;
      const phase0 = g.home ? V * 3 : R.range(0, LOOP);
      const seamOff = g.home ? 4 : R.int(0, 12);
      const cOff = g.home ? 1.6 : R.range(0, 8);

      // Legendary-specific traits from leg.R
      let lOxide, lTerrace, lSheen, lNeon, lTrack, lVibe, lPlanet, lCosmos, lDrift;
      const rf = !leg ? rareOf(g, 'Sushi Train', 'Gold Leaf Toro', 'Maneki-Neko') : null;
      if (!leg) {
        T(g, 'Backdrop', backdropK);
        T(g, 'Plates', plateK);
        T(g, 'Hour', hourK);
        T(g, 'Menu', specK);
        T(g, 'Counter', counterK);
        T(g, 'Rare Find', rf.label);
      } else if (leg.id === 0) {
        lOxide = wpick(leg.R, [['Peacock Prism', 4], ['Solar Gold', 3], ['Ultraviolet', 3]]);
        lTerrace = wpick(leg.R, [['Hopper Steps', 4], ['Chevron Facets', 3], ['Vault Blocks', 3]]);
        lSheen = wpick(leg.R, [['Mirror Chrome', 4], ['Oil Slick', 3], ['Raw Crystal', 3]]);
        T(g, 'Oxide', lOxide); T(g, 'Terrace', lTerrace); T(g, 'Sheen', lSheen); T(g, 'Alloy', 'Bismuth');
      } else if (leg.id === 1) {
        lNeon = wpick(leg.R, [['Magenta & Cyan', 4], ['Amber & Violet', 3], ['Coral & Ice', 3]]);
        lTrack = wpick(leg.R, [['Pulse Rail', 4], ['Scanline', 3], ['Starlight', 3]]);
        lVibe = wpick(leg.R, [['Rainy Alley', 4], ['Midnight Bar', 3], ['Arcade', 3]]);
        T(g, 'Neon', lNeon); T(g, 'Track', lTrack); T(g, 'Vibe', lVibe); T(g, 'Menu', specK);
      } else {
        lPlanet = wpick(leg.R, [['Azure Earth', 4], ['Solar Eclipse', 3], ['Nebula Rose', 3]]);
        lCosmos = wpick(leg.R, [['Ringed Giant', 4], ['Comet Arc', 3], ['Deep Nebula', 3]]);
        lDrift = wpick(leg.R, [['Starlight Motes', 4], ['Solar Flare', 3], ['Ion Trail', 3]]);
        T(g, 'Horizon', lPlanet); T(g, 'Cosmos', lCosmos); T(g, 'Stardust', lDrift); T(g, 'Menu', 'Orbital');
      }

      // Theme parameters
      const BR = 12, FR = 26, CY0 = 30, PY = 21;
      const H = SHOURS[hourK];
      let key = H.key, amb = H.amb, ink = hx('#1a1018');
      let PC = PLATESETS[plateK], CT = COUNTERS[counterK], CUP = CUPS[cupK];
      let stickPal = STICK;
      let neonA = hx('#ff4ea8'), neonB = hx('#42dcff');
      let bisPal = pal('#181d2c #2de8d4 #3e7eff #e848c8 #ffe05c #e8fcff');
      let bisBase = pal('#121624 #1f263a #323d58 #526284 #96aac8');
      let orbAtm = pal('#070b1e #122a66 #1e74d4 #44c8ff #c6f4ff');
      let orbDark = pal('#050816 #0a1228 #122042');
      let driftCol = hx('#b8eeff');

      if (leg) {
        if (leg.id === 0) {
          // Bismuth Rail: Iridescent stepped bismuth hopper-crystal alloy
          ink = hx('#0e1120');
          amb = hx('#161c32');
          if (lOxide === 'Solar Gold') {
            bisPal = pal('#1c1828 #30dca4 #ffda48 #ff7c36 #ff4ea4 #fff8d4');
            key = hx('#ffe68c');
            PC = ['#ffda48', '#30dca4', '#ff7c36', '#ff4ea4', '#9ceeff'];
          } else if (lOxide === 'Ultraviolet') {
            bisPal = pal('#14122a #9a54ff #42e8ff #f062e8 #7094ff #eef8ff');
            key = hx('#a8e8ff');
            PC = ['#9a54ff', '#42e8ff', '#f062e8', '#7094ff', '#d4f4ff'];
          } else {
            bisPal = pal('#141a2c #28e8d6 #3c82ff #ea4ac8 #ffe058 #e8fcff');
            key = hx('#b4f8ff');
            PC = ['#28e8d6', '#3c82ff', '#ea4ac8', '#ffe058', '#68d4ff'];
          }
          bisBase = lSheen === 'Oil Slick'
            ? pal('#0c101c #161c2e #242d46 #3c4a6e #7288b0')
            : pal('#141a28 #242e44 #3a4866 #647698 #b8cce4');
          CT = bisBase;
          CUP = pal('#182032 #2a3650 #44567a #7a92b8 #d8ecff');
          stickPal = pal('#6a7e9e #a8bedc #eef8ff');
        } else if (leg.id === 1) {
          // Neon Kaiten
          ink = hx('#120c22');
          if (lNeon === 'Amber & Violet') { neonA = hx('#ff9e38'); neonB = hx('#b066ff'); }
          else if (lNeon === 'Coral & Ice') { neonA = hx('#ff5a6e'); neonB = hx('#7ce8ff'); }
          else { neonA = hx('#ff4ea8'); neonB = hx('#42dcff'); }
          key = neonB; amb = hx('#1c1638');
          PC = lNeon === 'Amber & Violet' ? ['#ff9e38', '#b066ff', '#ff5a78', '#ffd060', '#7c6aff']
            : lNeon === 'Coral & Ice' ? ['#ff5a6e', '#7ce8ff', '#ff9464', '#50b8ff', '#ffa8c4']
              : ['#ff4ea8', '#42dcff', '#a85cff', '#ff7c54', '#66f0d8'];
          CT = pal('#121022 #1c1832 #262244 #342e5c #504680');
          CUP = pal('#1a1834 #2c2a54 #44427a #6a68a6 #a6a4d8');
          stickPal = pal('#687494 #9caac8 #dce8ff');
        } else {
          // Orbital Ring: Zero-G curved glowing planet horizon in deep space
          ink = hx('#080b1c');
          amb = hx('#101734');
          if (lPlanet === 'Solar Eclipse') {
            orbAtm = pal('#0a0818 #4a1c12 #d85a1c #ffae34 #fff4b8');
            orbDark = pal('#060612 #100c1e #1a1228');
            key = hx('#ffe296');
            PC = ['#ffae34', '#ff6e38', '#ffd868', '#74a8ff', '#ff8e58'];
          } else if (lPlanet === 'Nebula Rose') {
            orbAtm = pal('#0c071c #3a1448 #a62c84 #ff62b0 #ffd4ec');
            orbDark = pal('#070616 #120c28 #20143c');
            key = hx('#ff9cd0');
            PC = ['#ff62b0', '#9c68ff', '#62e0ff', '#ffa468', '#e684ff'];
          } else {
            orbAtm = pal('#060a1c #0e2e6c #1c78dc #48ccff #ccf6ff');
            orbDark = pal('#050816 #0a142c #122248');
            key = hx('#98ecff');
            PC = ['#48ccff', '#6688ff', '#52f0d0', '#ffb858', '#a084ff'];
          }
          CT = pal('#0b1022 #141c36 #202c4e #344470 #627aa8');
          CUP = pal('#121a32 #223054 #384e7c #6484b8 #bce0ff');
          stickPal = pal('#60749a #9eb6dc #e8f4ff');
          driftCol = lDrift === 'Solar Flare' ? hx('#ffd268') : lDrift === 'Ion Trail' ? hx('#62e8ff') : hx('#e6f4ff');
        }
      }

      // ---- Static background & front props ----
      const bg = K.layer(n), L = K.layer(n), front = K.layer(n);
      let lanterns = [];
      let rainDrops = [];
      let norenCol = pal('#1a284c #283e6e #3a568e');
      if (hourK === 'Evening') norenCol = pal('#4e161a #7c2426 #aa3834');

      if (!leg) {
        // Standard backdrops with distinct structures
        if (backdropK === 'Cedar Bar') {
          for (let y = 0; y < BR; y++) for (let x = 0; x < n; x++) {
            const sx = (x + seamOff) % 13;
            bg.d[y * n + x] = sx === 0 ? H.wall[0] : sx === 1 ? H.wall[3] : y >= BR - 2 ? H.wall[1] : H.wall[2];
          }
          // Hanging noren cloth panels along top 4 rows (clean silhouette, keeps wall cozy not empty)
          for (let y = 0; y < 5; y++) for (let x = 0; x < n; x++) {
            const sl = x % 10;
            if (sl === 0 || (y === 4 && (sl === 1 || sl === 9))) continue;
            bg.d[y * n + x] = y === 0 ? norenCol[0] : y === 4 ? norenCol[2] : (sl === 5 && y === 2 ? mix(norenCol[2], key, 0.45) : norenCol[1]);
          }
          // Small wooden menu plaques on wall
          for (const mx of [7, 29]) {
            rect(bg, mx, 6, 4, 5, hx('#8a6842'));
            rect(bg, mx + 1, 7, 2, 3, hx('#d8c094'));
            put(bg, mx + 1, 8, hx('#3a2618'));
          }
          K.glow(bg, 20, -2, 24, key, 4, 0.22);
        } else if (backdropK === 'Shoji Screen') {
          const shoji = hourK === 'Late Night' ? pal('#323654 #464c70 #5e668c') : pal('#6c5a44 #8e785c #ae9676');
          for (let y = 0; y < BR; y++) for (let x = 0; x < n; x++) {
            const gx = (x + 2) % 8 === 0, gy = y === 0 || y === 5 || y === 11;
            bg.d[y * n + x] = (gx || gy) ? H.wall[0] : (y < 5 ? shoji[2] : shoji[1]);
          }
          // Soft bamboo leaf silhouette behind screen
          for (let k = 0; k < 4; k++) {
            const bx = 6 + k * 9;
            for (let y = 1; y < 11; y++) if ((bx + 2) % 8 !== 0) bg.d[y * n + bx] = mix(bg.d[y * n + bx], shoji[0], 0.45);
            put(bg, bx + 1, 3 + (k & 1), mix(shoji[0], H.wall[0], 0.3));
            put(bg, bx - 1, 7 - (k & 1), mix(shoji[0], H.wall[0], 0.3));
          }
          K.glow(bg, 20, 4, 20, key, 4, 0.2);
        } else if (backdropK === 'Lantern Row') {
          for (let y = 0; y < BR; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y < 2 ? H.wall[0] : y > 9 ? H.wall[1] : H.wall[2];
          lanterns = [{ x: 10, y: 5, c: pal('#8a1e1c #cc3628 #f46642 #ffd48a') }, { x: 30, y: 5, c: pal('#9a621c #d89634 #f8ca68 #fff4c0') }];
          for (const ln of lanterns) K.glow(bg, ln.x, ln.y, 11, ln.c[3], 4, 0.34);
        } else {
          // Rainy Window
          for (let y = 0; y < BR; y++) for (let x = 0; x < n; x++) {
            const frame = y === 0 || y === BR - 1 || x === 0 || x === n - 1 || x === 20;
            bg.d[y * n + x] = frame ? H.wall[1] : (y < 4 ? hx('#121830') : y < 8 ? hx('#1a2240') : hx('#242c4c'));
          }
          // Soft warm street bokeh outside window
          for (const [bx, by, bc] of [[6, 5, hx('#ffaa58')], [14, 7, hx('#ff6e8a')], [27, 4, hx('#68b8ff')], [34, 7, hx('#ffc868')]]) {
            K.ell(bg, bx, by, 2.2, 2.2, (xx, yy) => mix(bg.d[yy * n + xx], bc, 0.45));
          }
          for (let k = 0; k < 7; k++) rainDrops.push({ x: 2 + ((k * 7 + seed) % 36), ph: k * 0.41 });
        }
      } else if (leg.id === 0) {
        // Bismuth Rail: stepped metallic hopper-crystal terraces with iridescent thin-film oxide edges!
        for (let y = 0; y < BR; y++) for (let x = 0; x < n; x++) {
          let c = bisBase[0];
          if (lTerrace === 'Chevron Facets') {
            const diag = ((x + y * 2) % 10 + 10) % 10;
            const step = (x / 10 | 0) + (y >> 2);
            c = diag === 0 ? bisPal[5] : diag === 1 ? bisPal[1 + (step & 3)] : diag === 2 ? bisPal[1 + ((step + 1) & 3)] : diag > 7 ? bisBase[0] : bisBase[1];
          } else if (lTerrace === 'Vault Blocks') {
            const bx = x % 10, by = y % 6;
            const id = (x / 10 | 0) + (y / 6 | 0) * 3;
            c = (bx === 0 || by === 0) ? bisBase[0] : (by === 1 && bx < 8) ? bisPal[5] : (bx === 1 || by === 2) ? bisPal[1 + (id & 3)] : (bx === 9 || by === 5) ? bisBase[0] : bisBase[2];
          } else {
            // Authentic stepped concentric hopper-crystal cavities with vivid rainbow oxide terraces!
            const cx0 = ((x % 13) - 6), cy0 = (y - 5.5);
            const cheb = Math.max(Math.abs(cx0), Math.abs(cy0));
            const ring = Math.floor(cheb);
            const isTop = cy0 <= -Math.abs(cx0) + 0.9;
            const isLeft = cx0 <= -Math.abs(cy0) + 0.9;
            const oxCol = bisPal[1 + (ring + (x / 13 | 0)) % 4];
            if (ring === 0) c = bisBase[0];
            else if (isTop) c = (ring === 1 || ring === 4) ? bisPal[5] : mix(oxCol, bisPal[5], 0.35);
            else if (isLeft) c = oxCol;
            else c = ((ring & 1) ? mix(oxCol, bisBase[0], 0.55) : bisBase[1]);
          }
          bg.d[y * n + x] = c;
        }
        // Razor-sharp metallic top specular reflection bar
        K.glow(bg, 12, 2, 16, bisPal[1], 4, 0.22);
        K.glow(bg, 30, 3, 14, bisPal[3], 4, 0.2);
      } else if (leg.id === 1) {
        // Neon Kaiten dark bar wall + glowing neon tubes
        for (let y = 0; y < BR; y++) for (let x = 0; x < n; x++) {
          const tile = ((x + y) & 1) === 0 && y > 2;
          bg.d[y * n + x] = tile ? hx('#120e24') : hx('#18132e');
        }
        K.glow(bg, 11, 5, 11, neonA, 4, 0.36);
        K.glow(bg, 29, 5, 11, neonB, 4, 0.36);
        // Neon geometric bar signage (no real brands/logos)
        rect(bg, 4, 3, 13, 1, neonA); rect(bg, 6, 6, 9, 1, mix(neonA, WHITE, 0.35));
        rect(bg, 4, 3, 1, 5, neonA); rect(bg, 16, 3, 1, 5, neonA);
        rect(bg, 23, 3, 12, 1, neonB); rect(bg, 25, 6, 8, 1, mix(neonB, WHITE, 0.35));
        rect(bg, 23, 3, 1, 5, neonB); rect(bg, 34, 3, 1, 5, neonB);
        if (lVibe === 'Rainy Alley') {
          for (let k = 0; k < 6; k++) rainDrops.push({ x: 3 + ((k * 6 + seed) % 34), ph: k * 0.37 });
        }
      } else {
        // Orbital Ring: deep cosmic viewport with curved glowing planet horizon arching cleanly behind pods!
        for (let y = 0; y < CY0; y++) for (let x = 0; x < n; x++) {
          // Curved planet horizon arc peaking around y = 14.5 at center x = 20, sweeping down to y = 21 at edges
          const dx = (x - 20) / 21;
          const hY = 14.5 + dx * dx * 6.0;
          const dy = y - hY;
          if (dy < -3.2) {
            bg.d[y * n + x] = y < 5 ? orbDark[0] : y < 10 ? orbDark[1] : orbAtm[0];
          } else if (dy < -1.0) {
            // Outer atmospheric halo glow
            bg.d[y * n + x] = mix(orbAtm[0], orbAtm[2], clamp((dy + 3.2) / 2.2, 0, 1) * 0.78);
          } else if (dy < 0.85) {
            // Blazing luminous planetary limb arc!
            bg.d[y * n + x] = dy > -0.35 && dy < 0.4 ? orbAtm[4] : orbAtm[3];
          } else if (dy < 3.6) {
            // Upper sunlit atmosphere band on planet surface
            bg.d[y * n + x] = (K.hash(x >> 2, y, seed) < 0.28) ? orbAtm[3] : orbAtm[2];
          } else {
            // Deep curving planet night-side with subtle cloud swirls
            const swirl = Math.sin(x * 0.22 + y * 0.4) > 0.42;
            bg.d[y * n + x] = dy < 6.5 ? orbAtm[1] : swirl ? orbDark[2] : orbDark[1];
          }
        }
        // Cosmic sky feature in upper viewport (y = 0..11)
        if (lCosmos === 'Ringed Giant') {
          // Crisp miniature ringed exoplanet upper-right
          const px0 = 31, py0 = 5;
          K.ell(bg, px0, py0, 3.2, 3.2, (x, y, nx, ny) => nx < -0.2 ? orbAtm[4] : nx < 0.35 ? orbAtm[3] : orbAtm[1]);
          for (let q = -6; q <= 6; q++) {
            const rx = px0 + q, ry = Math.round(py0 + q * 0.28);
            if (Math.abs(q) > 2 || q > 0) put(bg, rx, ry, Math.abs(q) > 4 ? orbAtm[3] : orbAtm[4]);
          }
        } else if (lCosmos === 'Comet Arc') {
          for (let q = 0; q < 14; q++) {
            const cx0 = 24 + q, cy0 = 3 + Math.floor(q * 0.3);
            put(bg, cx0, cy0, q < 2 ? WHITE : q < 6 ? orbAtm[4] : orbAtm[2]);
            if (q > 1 && q < 9) put(bg, cx0, cy0 + 1, orbAtm[1]);
          }
        } else {
          // Dithered cosmic nebula streak + bright binary star
          for (let y = 1; y < 11; y++) for (let x = 2; x < 38; x++) {
            const ny = y - (4 + Math.sin(x * 0.14) * 2.2);
            if (Math.abs(ny) < 2.2 && ((x + y) & 1) === 0) bg.d[y * n + x] = mix(bg.d[y * n + x], orbAtm[2], 0.45);
          }
          put(bg, 11, 4, WHITE); put(bg, 10, 4, orbAtm[4]); put(bg, 12, 4, orbAtm[4]); put(bg, 11, 3, orbAtm[3]); put(bg, 11, 5, orbAtm[3]);
        }
        // Crisp static background stars in deep space
        for (let k = 0; k < 18; k++) {
          const sx = Math.floor(K.hash(k, 1, seed) * n), sy = Math.floor(K.hash(k, 2, seed) * 12);
          const dx = (sx - 20) / 21;
          if (sy < 12.2 + dx * dx * 5.2) put(bg, sx, sy, (k % 3 === 0) ? orbAtm[4] : hx('#dceeff'));
        }
        // Sleek orbital station viewport side pillars framing space
        for (let y = 0; y < CY0; y++) {
          put(bg, 0, y, CT[1]); put(bg, 1, y, y % 5 === 0 ? orbAtm[3] : CT[2]);
          put(bg, n - 1, y, CT[1]); put(bg, n - 2, y, y % 5 === 0 ? orbAtm[3] : CT[2]);
        }
        K.glow(bg, 20, 15, 18, orbAtm[3], 4, 0.25);
      }

      // Counter surface
      for (let y = CY0; y < n; y++) for (let x = 0; x < n; x++) {
        const row = y - CY0, grain = K.hash(x >> 2, y, seed) < 0.16;
        let c = row === 0 ? CT[4] : row === 1 ? CT[3] : grain ? CT[1] : y > 36 ? mix(CT[2], amb, 0.2) : CT[2];
        if (leg && leg.id === 0) {
          // Brushed gunmetal-bismuth alloy counter with iridescent chamfer rim & crisp reflections!
          const oxIdx = 1 + (Math.floor(x / 7) & 3);
          c = row === 0 ? mix(bisPal[oxIdx], bisPal[5], 0.45) : row === 1 ? bisBase[0] : row === 2 ? bisBase[3] : ((x + row * 2) % 13 === 0 ? mix(bisBase[2], bisPal[oxIdx], 0.3) : bisBase[1]);
        } else if (leg && leg.id === 1 && row > 1) {
          // Neon reflection pools on dark counter
          if (x > 4 && x < 17) c = mix(c, neonA, 0.18);
          if (x > 22 && x < 35) c = mix(c, neonB, 0.18);
        } else if (leg && leg.id === 2) {
          // Orbital observation deck catching bright planetary limb glow on front bevel
          c = row === 0 ? orbAtm[4] : row === 1 ? orbAtm[2] : row === 2 ? CT[2] : ((x % 9 === 0 && row === 4) ? orbAtm[3] : CT[1]);
        }
        bg.d[y * n + x] = c;
      }
      K.glow(bg, 20, CY0 + 1, 18, key, 4, leg && leg.id === 1 ? 0.16 : 0.12);

      // Tea cup (front foreground prop)
      const tX = 6, tTop = 27, tBot = 37;
      for (let y = tTop; y <= tBot; y++) for (let x = tX - 5; x <= tX + 4; x++) {
        const nx = (x + 0.5 - tX) / 5, band = y === tTop + 4 || y === tTop + 5;
        let c = nx < -0.55 ? CUP[3] : nx > 0.45 ? CUP[1] : CUP[2];
        if (band) c = (leg && leg.id === 0) ? bisPal[1 + ((x + y) & 3)] : (leg && leg.id === 2) ? orbAtm[3] : (leg && leg.id === 1) ? neonB : (nx < -0.55 ? CUP[2] : CUP[0]);
        if (nx > -0.65 && nx < -0.35 && !band && y < tBot - 1) c = CUP[4];
        if (y === tBot && Math.abs(nx) > 0.75) continue;
        put(L, x, y, c);
      }
      K.ell(L, tX, tTop, 5, 1.6, (x, y, nx, ny) => nx * nx + ny * ny > 0.5 ? (ny < 0 ? CUP[3] : CUP[4]) : (leg && leg.id === 0 ? bisPal[2] : leg && leg.id === 2 ? orbAtm[4] : leg && leg.id === 1 ? neonA : ny < 0 ? hx('#4a6a20') : hx('#7ca236')));
      K.commit(front, L, ink);
      for (let x = tX - 4; x <= tX + 8; x++) { const i = (tBot + 1) * n + x; if (x >= 0 && x < n) bg.d[i] = mix(bg.d[i], amb, 0.45); }

      // Soy dish & optional pickled ginger on counter
      const sX = 32, sY = 36;
      const dishRim = leg && leg.id === 0 ? bisPal[5] : leg && leg.id === 2 ? orbAtm[4] : leg && leg.id === 1 ? neonB : hx('#e8ecee');
      K.ell(L, sX, sY, 4.6, 2, (x, y, nx, ny) => {
        const r = nx * nx + ny * ny;
        return r > 0.55 ? (ny > 0.3 ? mix(dishRim, amb, 0.35) : dishRim) : ny < -0.1 ? hx('#3a160c') : r < 0.12 && nx < 0 ? hx('#b86a3a') : hx('#5a2410');
      });
      K.commit(bg, L, ink);
      // Chopstick rest
      rect(L, 16, 37, 4, 2, leg && leg.id === 0 ? bisPal[1] : leg && leg.id === 2 ? orbAtm[3] : hx('#c8c0b4'));
      put(L, 16, 37, hx('#f8f2e4')); put(L, 17, 37, hx('#f8f2e4'));
      K.commit(bg, L, ink);
      const fronts = packLayer(front, n);

      // ---- Plates on the belt ----
      const activeKinds = (specK === 'Omakase' || (leg && leg.id === 2)) ? KINDS_OMA : KINDS_BASE;
      const plates = Array.from({ length: COUNT }, (_, k) => ({ x0: k * PITCH, lap: -9e9, mask: 3, kind: null, col: '', k, vip: false }));
      const refresh = (p, lap) => {
        p.lap = lap; p.mask = 3;
        p.kind = g.home && lap === 0 ? activeKinds[p.k % activeKinds.length] : activeKinds[(p.k * 3 + Math.floor(K.hash(lap, 5, seed) * activeKinds.length)) % activeKinds.length];
        p.vip = (specK === 'Golden Catch' && (p.k === 1 || p.k === 4)) || (leg && leg.id === 2 && p.k % 2 === 0);
        p.col = p.vip ? '#e8b838' : PC[(p.k + (g.home && lap === 0 ? 0 : Math.floor(K.hash(lap, 3, seed) * PC.length))) % PC.length];
      };
      const sprCache = new Map();
      const plateSpr = (col, kind, mask, vip) => {
        const id = col + kind.join('') + mask + (vip ? 'v' : '');
        let s = sprCache.get(id);
        if (!s) {
          s = mkSpr(22, 23, (Lp, ox, oy, flush) => {
            const c = hx(col), side = mix(c, amb, 0.55), rim = [mix(c, amb, 0.25), c, mix(c, WHITE, 0.35)];
            const well = mix(mix(c, WHITE, 0.78), key, 0.22), wellS = mix(well, amb, 0.18);
            const cx = ox + 9.5, cy = oy + 14;
            if (leg && leg.id === 0) {
              // Stepped faceted Bismuth Ingot Tray with vivid metallic oxide bevels & chrome rim!
              const ox2 = bisPal[1 + ((col.charCodeAt(1) + col.charCodeAt(3)) & 3)];
              for (let y = cy - 1; y <= cy + 4; y++) {
                const trim = y > cy + 2 ? (y - (cy + 2)) : 0;
                for (let x = ox + 1 + trim; x <= ox + 18 - trim; x++) {
                  const isEdge = x === ox + 1 + trim || x === ox + 18 - trim;
                  put(Lp, x, y, y === cy - 1 ? bisPal[5] : y === cy ? (x < ox + 10 ? c : ox2) : y === cy + 4 ? bisBase[0] : isEdge ? c : (y === cy + 1 ? bisBase[3] : bisBase[1]));
                }
              }
              put(Lp, ox + 2, cy - 1, WHITE); put(Lp, ox + 3, cy - 1, WHITE);
            } else if (leg && leg.id === 2) {
              // Sleek Zero-G Orbital Grav-Pod platter with glowing thruster ring!
              K.ell(Lp, cx, cy + 2, 7.2, 2.2, (x, y, nx, ny) => ny > 0 ? orbAtm[3] : orbAtm[2]);
              K.ell(Lp, cx, cy, 9.6, 3.8, (x, y, nx, ny) => {
                const r = nx * nx + ny * ny;
                if (r > 0.65) return ny < 0 ? orbAtm[4] : c;
                return r < 0.28 ? CT[1] : CT[3];
              });
            } else if (!leg && specK === 'Chef Board' && (mask === 3 || mask === 1)) {
              // Wooden geta sushi board
              rect(Lp, ox + 1, cy - 1, 18, 5, hx('#b68650'));
              rect(Lp, ox + 1, cy - 1, 18, 1, hx('#e4be82'));
              rect(Lp, ox + 3, cy + 4, 3, 2, hx('#6e4824'));
              rect(Lp, ox + 14, cy + 4, 3, 2, hx('#6e4824'));
            } else {
              K.ell(Lp, cx, cy + 1, 9.5, 4.2, side);
              K.ell(Lp, cx, cy, 9.5, 4.2, (x, y, nx, ny) => {
                const wx = nx * 9.5 / 6.4, wy = (y + 0.5 - cy + 0.4) / 2.6;
                if (wx * wx + wy * wy < 1) return wy < -0.2 ? wellS : well;
                return ny > 0.5 ? rim[0] : ny < -0.2 && nx < 0.4 ? rim[2] : rim[1];
              });
            }
            flush();
            const gSpec = vip || (leg && (leg.id === 0 || leg.id === 2));
            if (mask & 1) { drawPiece(Lp, ox + 5, cy - 1, kind, gSpec); flush(); }
            if (mask & 2) { drawPiece(Lp, ox + 14, cy, kind, gSpec); flush(); }
            if (vip && (mask & 2)) {
              // Tiny festive golden/orbital beacon flag on VIP plate
              rect(Lp, ox + 14, cy - 11, 1, 5, leg && leg.id === 2 ? orbAtm[4] : hx('#ffe688'));
              rect(Lp, ox + 15, cy - 11, 3, 2, leg && leg.id === 2 ? orbAtm[3] : hx('#d83228'));
              put(Lp, ox + 16, cy - 10, WHITE);
            }
          }, ink);
          sprCache.set(id, s);
        }
        return s;
      };
      const pieceSpr = new Map();
      const carrySpr = kind => {
        const id = kind.join('');
        let s = pieceSpr.get(id);
        if (!s) { s = mkSpr(12, 10, (Lc, ox, oy) => drawPiece(Lc, ox + 5, oy + 8, kind, leg && leg.id === 2), ink); pieceSpr.set(id, s); }
        return s;
      };

      // ---- Chopsticks & interactive state ----
      const SL = 11, REST = [15, 36.5, 0.96, -0.28], PICK = [0.68, 0.73];
      const CP = 8, DUR = 5.4;
      let s0 = -99, tgt = null, tside = 0, carry = null, took = false, lastC = null;
      let beltOff = 0, beltVel = 0, prevDragX = null, teaBurstT = -9, soySplashT = -9, bellT = -9;

      const plateXAt = (p, bPos) => {
        const v = p.x0 + phase0 + bPos + 21, lap = Math.floor(v / LOOP);
        return { x: v - lap * LOOP - 21, lap };
      };
      const piecePos = (p, side, bPos) => [plateXAt(p, bPos).x + (side ? 14 : 5), PY - 4 + side];

      const startPick = (t, at, plate, bPos) => {
        s0 = t - at; tgt = null; carry = null; took = false;
        let bd = 15;
        const futPos = bPos + dir * V * 1.3;
        for (const p of plates) {
          if (plate && p !== plate) continue;
          if (p.lap !== plateXAt(p, futPos).lap) continue;
          for (let side = 0; side < 2; side++) {
            if (!(p.mask & (1 << side))) continue;
            const x = piecePos(p, side, futPos)[0], dd = Math.abs(x - 19);
            if (x > 4 && x < 36 && (plate ? true : dd < bd)) { bd = dd; tgt = p; tside = side; if (plate) break; }
          }
          if (plate && tgt) break;
        }
        if (at > 1.5) { carry = tgt ? tgt.kind : activeKinds[0]; took = true; }
      };

      const sticks = K.layer(n);
      const drawSticks = (tx, ty, ux, uy, open) => {
        const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
        const px = -uy, py = ux, R2 = Math.round;
        K.thick(sticks, R2(tx + px * open), R2(ty + py * open), R2(tx + ux * SL + px * 3.5), R2(ty + uy * SL + py * 3.5), 2, stickPal[1]);
        K.thick(sticks, R2(tx), R2(ty), R2(tx + ux * SL), R2(ty + uy * SL), 2, stickPal[2]);
        if (leg && leg.id === 1) {
          put(sticks, R2(tx), R2(ty), neonB);
          put(sticks, R2(tx + px * open), R2(ty + py * open), neonA);
        }
        K.commit(g, sticks, ink);
      };

      const steelLip = mix(STEEL[4], key, 0.25);
      const beltMid = mix(STEEL[1], STEEL[2], 0.5);
      const steamCol = mix(hx('#e8e4dc'), key, 0.22);

      return (t, dt) => {
        dt = dt || 1 / 12;
        // Drag interaction: dragging spins/drives the conveyor belt smoothly!
        if (g.input.down && g.input.inside) {
          const ix = (flip ? 1 - g.input.x : g.input.x) * n;
          if (prevDragX !== null) {
            const dx = ix - prevDragX;
            beltVel = clamp(dx * 16, -24, 24);
          } else {
            beltVel = (ix < n * 0.5 ? -8 : 8);
          }
          prevDragX = ix;
        } else {
          prevDragX = null;
          beltVel *= Math.pow(0.06, dt);
          if (Math.abs(beltVel) < 0.05) beltVel = 0;
        }
        beltOff += beltVel * dt;
        const bPos = dir * V * t + beltOff;

        const px = plates.map(p => {
          const q = plateXAt(p, bPos);
          if (q.lap !== p.lap) { if (p === tgt && !took) tgt = null; refresh(p, q.lap); }
          return q.x;
        });

        if (t < s0) s0 = -99;
        // Tap interaction: snatch sushi, steam the tea, or ring for VIP plate
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          if (ty > 24 && Math.abs(tx - tX) < 7) {
            teaBurstT = t;
          } else if (ty < BR) {
            bellT = t;
            // Upgrade the next plate entering view to VIP with full sushi
            const p = plates.find((q, k) => px[k] < 0 || px[k] > n - 6) || plates[0];
            p.vip = true; p.mask = 3; p.col = '#e8b838';
          } else {
            const p = plates.find((q, k) => tx >= px[k] - 2 && tx <= px[k] + 20 && q.mask)
              || plates.find((q, k) => px[k] > -4 && px[k] < n - 6 && q.mask);
            if (p) { startPick(t, 0, p, bPos); soySplashT = t + 3.2; }
          }
        }

        const cc = Math.floor((t + cOff) / CP), cu = t + cOff - cc * CP;
        if (cc !== lastC) {
          if (lastC === null ? cu < DUR : !(t - s0 < DUR)) startPick(t, lastC === null ? cu : 0, null, bPos);
          lastC = cc;
        }

        const u = t - s0;
        const tg = () => tgt ? piecePos(tgt, tside, bPos) : [19, PY - 3];
        const arc = (a, b, k, h) => { const e = ease(k); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e) - Math.sin(Math.PI * clamp(k, 0, 1)) * h]; };
        const SOY = [sX - 1, sY - 4], AWAY = [29, 46];
        let tip = [REST[0], REST[1]], dirv = [REST[2], REST[3]], open = 3;
        if (u < DUR) {
          if (u < 1.3) { const k = u / 1.3, e = ease(k); tip = arc(REST, tg(), k, 4); dirv = [lerp(REST[2], PICK[0], e), lerp(REST[3], PICK[1], e)]; open = 5; }
          else if (u < 1.8) { tip = tg(); dirv = PICK; open = u < 1.5 ? 5 : 3; if (u >= 1.5 && !took) { took = true; if (tgt && tgt.mask & (1 << tside)) { tgt.mask &= ~(1 << tside); carry = tgt.kind; } else carry = null; } }
          else if (u < 3.1) { tip = arc(tg(), SOY, (u - 1.8) / 1.3, 5); dirv = PICK; }
          else if (u < 3.9) { tip = [SOY[0], SOY[1] + Math.round(Math.max(0, Math.sin((u - 3.1) * 7.8)) * 2)]; dirv = PICK; if (u > 3.25 && soySplashT < t - 1) soySplashT = t; }
          else if (u < 4.6) { tip = arc(SOY, AWAY, (u - 3.9) / 0.7, 2); dirv = PICK; }
          else { const k = (u - 4.6) / 0.8, e = ease(k); carry = null; tip = arc(AWAY, REST, k, 0); dirv = [lerp(PICK[0], REST[2], e), lerp(PICK[1], REST[3], e)]; }
        }

        // ---- Draw ----
        d.set(bg.d);

        // Animated backdrop elements
        if (!leg && lanterns.length) {
          const sw = Math.round(Math.sin(t * 1.4));
          for (const ln of lanterns) {
            const lx = ln.x + sw;
            rect(g, lx, 0, 1, 2, hx('#2a1c1a'));
            K.ell(g, lx, ln.y, 3.6, 3.8, (x, y, nx, ny) => {
              const r = nx * nx + ny * ny;
              return r > 0.72 ? ln.c[0] : (y === ln.y - 1 || y === ln.y + 1) ? ln.c[1] : nx < 0.2 ? ln.c[3] : ln.c[2];
            });
            rect(g, lx - 1, ln.y - 4, 3, 1, hx('#241818'));
            rect(g, lx - 1, ln.y + 4, 3, 1, hx('#241818'));
          }
        }
        if (rainDrops.length) {
          const rc = leg && leg.id === 1 ? neonB : hx('#7ca2cc');
          for (const rd of rainDrops) {
            const ry = Math.floor(frac(t * 0.7 + rd.ph) * (BR - 2)) + 1;
            const i = ry * n + rd.x;
            d[i] = mix(d[i], rc, 0.65);
            if (ry > 1) d[(ry - 1) * n + rd.x] = mix(d[(ry - 1) * n + rd.x], rc, 0.3);
          }
        }
        if (bellT > 0 && t - bellT < 0.8) {
          const a = 1 - (t - bellT) / 0.8;
          for (let x = 14; x < 26; x++) { const i = 2 * n + x; d[i] = mix(d[i], hx('#ffe890'), a * 0.6); }
        }

        // Conveyor belt / Bismuth Rail / Neon Rail / Orbital Ring track
        const off = ((Math.round(bPos) % 8) + 8) % 8;
        if (leg && leg.id === 0) {
          // Stepped iridescent Bismuth Alloy conveyor track with shimmering thin-film oxide sweep!
          const sweepX = Math.floor(frac(t * 0.24) * (n + 14)) - 7;
          for (let y = BR; y < CY0; y++) for (let x = 0; x < n; x++) {
            const r = y - BR;
            const cell = ((x - off) % 8 + 8) % 8;
            const oxIdx = 1 + (Math.floor((x - Math.round(bPos * 0.6)) / 5) % 4 + 4) % 4;
            const spec = lSheen === 'Mirror Chrome' && Math.abs(x - sweepX - r * 0.4) < 1.6;
            if (r === 0 || y === FR) d[y * n + x] = spec ? WHITE : bisPal[5];
            else if (r === 1 || y === FR + 1) d[y * n + x] = bisPal[oxIdx];
            else if (r === 2 || y === FR + 2) d[y * n + x] = bisBase[0];
            else if (y < FR) {
              d[y * n + x] = cell === 0 ? bisBase[0] : cell === 1 ? bisPal[oxIdx] : (spec ? bisPal[5] : ((r & 1) ? bisBase[1] : bisBase[2]));
            } else {
              d[y * n + x] = bisBase[0];
            }
          }
          if (lSheen === 'Raw Crystal') {
            for (let k = 0; k < 6; k++) {
              if (Math.sin(t * 4.5 + k * 2.1) > 0.4) put(g, (k * 7 + 3) % n, (k * 3 + 2) % BR, WHITE);
            }
          }
        } else if (leg && leg.id === 1) {
          // Neon magnetic track with pulsing rail lights
          const pulse = Math.round(t * 10) % 10;
          for (let y = BR; y < CY0; y++) for (let x = 0; x < n; x++) {
            const r = y - BR, seam = ((x - off) % 8 + 8) % 8 === 0;
            if (r === 0 || y === FR) d[y * n + x] = ((x + pulse) % 10 < 4) ? neonB : mix(neonB, amb, 0.55);
            else if (r === 1 || y === FR + 1) d[y * n + x] = mix(neonA, amb, 0.45);
            else if (y < FR) d[y * n + x] = seam ? mix(neonA, amb, 0.65) : (lTrack === 'Scanline' && (y & 1) ? hx('#141028') : hx('#1a1634'));
            else d[y * n + x] = hx('#100c20');
          }
        } else if (leg && leg.id === 2) {
          // Orbital Ring: transparent zero-G glowing magnetic guide beam over the curved planetary horizon!
          const pulse = Math.round(t * 8) % 8;
          for (let x = 2; x < n - 2; x++) {
            const on = ((x - off + pulse) % 8 + 8) % 8 < 3;
            d[(PY + 5) * n + x] = mix(d[(PY + 5) * n + x], on ? orbAtm[4] : orbAtm[3], on ? 0.8 : 0.35);
            d[(PY + 6) * n + x] = mix(d[(PY + 6) * n + x], orbAtm[2], 0.3);
          }
        } else {
          // Classic steel conveyor belt
          const spinGlow = Math.min(1, Math.abs(beltVel) * 0.08);
          for (let y = BR; y < CY0; y++) for (let x = 0; x < n; x++) {
            const r = y - BR, seam = ((x - off) % 8 + 8) % 8 === 0;
            let c = r === 0 ? steelLip : r === 1 ? STEEL[3] : r === 2 ? STEEL[0] : y < FR ? (seam ? STEEL[0] : y === BR + 3 ? STEEL[1] : beltMid) : y === FR ? steelLip : y === FR + 1 ? STEEL[3] : y === FR + 2 ? STEEL[2] : STEEL[0];
            if (spinGlow > 0.1 && (r === 0 || y === FR) && ((x - off) & 3) === 0) c = mix(c, WHITE, spinGlow * 0.5);
            d[y * n + x] = c;
          }
        }

        // Draw plates / bismuth trays / zero-G pods
        for (let k = 0; k < plates.length; k++) {
          const p = plates[k], x = Math.round(px[k]);
          if (x < -21 || x > n + 1) continue;
          const bob = (leg && leg.id === 2) ? Math.round(Math.sin(t * 2.1 + k * 1.6) * 1.1) : 0;
          // Shadow / underglow beneath plate
          for (let q = 2; q < 20; q++) for (const y of [PY + 4, PY + 5]) {
            const xx = x + q;
            if (xx >= 0 && xx < n) {
              if (leg && leg.id === 1) d[y * n + xx] = mix(d[y * n + xx], hx(p.col), 0.45);
              else if (leg && leg.id === 2) d[y * n + xx] = mix(d[y * n + xx], orbAtm[3], 0.42);
              else if (leg && leg.id === 0) d[y * n + xx] = mix(d[y * n + xx], hx(p.col), 0.35);
              else d[y * n + xx] = mix(d[y * n + xx], STEEL[0], 0.55);
            }
          }
          blitS(g, plateSpr(p.col, p.kind, p.mask, p.vip), x, PY - 14 + bob);
        }

        // Front tea cup
        blitPacked(d, fronts);
        const burst = teaBurstT > 0 && t - teaBurstT < 1.8 ? (1 - (t - teaBurstT) / 1.8) : 0;
        steam(g, tX - 2, tTop - 2, 17 + Math.round(burst * 7), t * (1 + burst * 0.8), 0.1, steamCol, 0.48 + burst * 0.35);
        steam(g, tX + 1, tTop - 3, 13 + Math.round(burst * 6), t * 1.15, 0.55, steamCol, 0.4 + burst * 0.3);
        if (burst > 0.1) steam(g, tX - 1, tTop - 4, 15, t * 1.6, 0.82, WHITE, burst * 0.45);

        // Soy splash droplets when dipping
        if (soySplashT > 0 && t - soySplashT >= 0 && t - soySplashT < 0.7) {
          const q = (t - soySplashT) / 0.7;
          const sy1 = Math.round(sY - 2 - Math.sin(q * Math.PI) * 4);
          put(g, sX - 2 - Math.round(q * 2), sy1, hx('#8a441e'));
          put(g, sX + 2 + Math.round(q * 2), sy1, hx('#c8763c'));
          put(g, sX, sY, mix(hx('#5a2410'), WHITE, (1 - q) * 0.5));
        }

        // Chopsticks + carried piece (grip from upper-right side so it never looks like a mushroom!)
        if (carry) {
          drawSticks(tip[0] + 1, tip[1] - 1, dirv[0], dirv[1], 3);
          blitS(g, carrySpr(carry), tip[0] - 5, tip[1] - 6);
          // Front stick tip overlapping edge of sushi for clean pinch read
          put(g, Math.round(tip[0] + 1), Math.round(tip[1] - 2), stickPal[2]);
          put(g, Math.round(tip[0] + 2), Math.round(tip[1] - 1), stickPal[2]);
        } else {
          drawSticks(tip[0], tip[1], dirv[0], dirv[1], open);
        }

        // Floating zero-G starlit particles on Orbital Ring legendary
        if (leg && leg.id === 2) {
          for (let k = 0; k < 10; k++) {
            const fx = Math.round(frac(k * 0.13 + t * (lDrift === 'Ion Trail' ? -0.14 : 0.04) + Math.sin(t + k) * 0.02) * (n - 4)) + 2;
            const fy = Math.round(frac(k * 0.27 - t * 0.05) * (CY0 - 1));
            if (fx >= 0 && fx < n && fy >= 0 && fy < n) {
              d[fy * n + fx] = (Math.sin(t * 4 + k * 1.9) > 0.35) ? WHITE : driftCol;
            }
          }
        }
        // Rare Find bespoke additions (standard prints only, zero allocs)
        if (rf && rf.tier === 1) {
          // Rare · Gold Leaf Toro: gilded lacquer garnish dish + twinkling 24k gold-leaf flecks on passing sushi
          const gx0 = 21, gy0 = 31;
          rect(g, gx0, gy0 + 1, 6, 3, hx('#2a1214'));
          rect(g, gx0 + 1, gy0 + 1, 4, 2, hx('#d8a028'));
          put(g, gx0 + 2, gy0, hx('#f498a4')); put(g, gx0 + 3, gy0, hx('#ffccd4')); // pink gari blossom
          put(g, gx0 + 4, gy0 + 1, hx('#70b83c')); put(g, gx0 + 4, gy0, hx('#9ce05a')); // fresh wasabi peak
          put(g, gx0 + 1, gy0 + 2, hx('#ffe878'));
          const sp = Math.floor(t * 5) & 3;
          for (let k = 0; k < plates.length; k++) {
            const rx = Math.round(px[k]) + 6 + ((k + sp) & 3) * 2;
            if (rx > 1 && rx < n - 2) {
              put(g, rx, PY - 6, ((k + sp) & 1) ? hx('#fff4b0') : hx('#ffd248'));
              if (((k + sp) & 3) === 0) put(g, rx, PY - 7, WHITE);
            }
          }
        } else if (rf && rf.tier === 2) {
          // Secret · Maneki-Neko: waving white-and-gold lucky cat on cedar wall shelf above conveyor
          const cx0 = 19, cy0 = 9;
          rect(g, cx0 - 3, cy0 + 1, 8, 1, hx('#4e2e1a')); // mini shelf
          rect(g, cx0 - 3, cy0 + 2, 8, 1, hx('#2a160c'));
          // Body + head
          rect(g, cx0 - 2, cy0 - 3, 6, 4, hx('#fff6e8'));
          rect(g, cx0 - 1, cy0 - 6, 4, 3, hx('#fff6e8'));
          put(g, cx0 - 1, cy0 - 7, hx('#fff6e8')); put(g, cx0 + 2, cy0 - 7, hx('#fff6e8')); // ears
          put(g, cx0 - 1, cy0 - 6, hx('#f08a98')); put(g, cx0 + 2, cy0 - 6, hx('#f08a98')); // pink inner ears
          put(g, cx0, cy0 - 5, hx('#1a1018')); put(g, cx0 + 2, cy0 - 5, hx('#1a1018')); // eyes
          rect(g, cx0 - 1, cy0 - 3, 4, 1, hx('#d8342c')); // red collar
          // Gold koban coin on belly with gentle glint
          const glint = Math.sin(t * 4.5) > 0.3;
          rect(g, cx0, cy0 - 2, 2, 2, glint ? hx('#ffe878') : hx('#e0a828'));
          if (glint) put(g, cx0, cy0 - 2, WHITE);
          // Waving raised left paw
          const wave = Math.sin(t * 5.2) > 0 ? 1 : 0;
          put(g, cx0 - 3, cy0 - 4 - wave, hx('#fff6e8'));
          put(g, cx0 - 3, cy0 - 3 - wave, hx('#f0d8c0'));
        }
        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 2. TACOS (grid 50, 12 fps)
  // Founder feedback: Make the tacos extra crisp, clear, and appetizing at thumbnail size!
  // Light: warm amber string bulbs & grill glow above/behind; dusk/night/cantina ambient shadows.
  // Foreground tacos are unmistakably the brightest, sharpest hero with sculpted meat & crisp recognizable toppings!
  // =========================================================================================================
  const TORT = {
    'Golden Corn': pal('#8c581c #b87a24 #e4aa3e #f8cf64 #fff2b0'),
    'Charred Corn': pal('#6e4016 #9a5e20 #c88630 #e8ae4c #fce088'),
    'Blue Corn': pal('#1e203c #32365e #4c5284 #7278ae #a8aedc'),
  };
  const TFILL = {
    'Carne Asada': {
      meat: pal('#34160c #642c16 #8e4424 #b46038'),
      t1: pal('#1e521c #3a842a #62b43e #98dc66'), // cilantro
      t2: pal('#9c1e1c #d4382c #f45e48 #ff947c'), // diced tomato/pico
      t3: hx('#fff8ee'), // crisp white onion specks
    },
    'Al Pastor': {
      meat: pal('#5a140c #9e2a16 #d44c22 #f27c3c'),
      t1: pal('#9c6e10 #dea820 #fad448 #fff294'), // golden pineapple chunks
      t2: pal('#1e521c #3a842a #62b43e #98dc66'), // cilantro
      t3: hx('#fff6ea'), // onion
    },
    'Crispy Fish': {
      meat: pal('#784c1e #b87c32 #e0a84c #f8d480'),
      t1: pal('#421c58 #72368e #a45cc0 #ce94e4'), // purple cabbage ribbons
      t2: pal('#c8bca8 #ede6d8 #fbf7ef #ffffff'), // crema drizzle
      t3: hx('#66b43e'), // lime-green cilantro fleck
    },
    'Pollo Verde': {
      meat: pal('#623616 #9e5c24 #cc8238 #eba85a'),
      t1: pal('#2c5816 #5a9428 #92c446 #c8e67e'), // avocado slices
      t2: pal('#c8bca8 #eee8dc #faf6ee #ffffff'), // queso fresco
      t3: hx('#e84634'), // radish/tomato pop
    },
    Birria: {
      meat: pal('#4a0e0e #841e18 #b83422 #de5a38'),
      t1: pal('#b88a24 #e4b838 #fae070 #fff6b8'), // melted cheese pull
      t2: pal('#1e521c #3a842a #62b43e #98dc66'), // cilantro
      t3: hx('#fff6ee'), // white onion
    },
  };
  const TSKY = {
    'Dusk Stand': { sky: pal('#241e46 #36285a #54366c #7e4874 #b46272'), key: hx('#ffc474'), amb: hx('#3e3262'), roofs: hx('#1e1834') },
    'Night Market': { sky: pal('#0e1026 #141836 #1c2044 #262850 #34305c'), key: hx('#ffb860'), amb: hx('#24244a'), roofs: hx('#0c0c1e') },
    'Golden Sunset': { sky: pal('#34346c #5a427e #92547c #cc7066 #ec9a56'), key: hx('#ffd084'), amb: hx('#504072'), roofs: hx('#302240') },
    'Cantina Tile': { sky: pal('#3e221c #583228 #744434 #8e5640 #aa6a4e'), key: hx('#ffce84'), amb: hx('#3c2428'), roofs: hx('#2c1614') },
  };
  const TCOUNTER = {
    Wood: pal('#2a1610 #44261a #643a24 #845232 #a46e46'),
    Tile: pal('#3e1a14 #6a2e20 #92442c #b05c3a #cc7c56'),
    Blue: pal('#141e30 #1e2e44 #2a405c #3c5878 #567694'),
  };
  const SALSA = {
    Roja: pal('#520e0e #961e18 #d23822 #f46642'),
    Verde: pal('#1e4214 #3e7820 #68a432 #9cd054'),
    Habanero: pal('#742e0a #bc5214 #ec8024 #ffb054'),
    Guacamole: pal('#2a5216 #528a26 #88bc44 #bee274'),
  };
  const IRON = pal('#121016 #1c1820 #26202a #362c34 #504244');
  const LIME = { rind: pal('#1a3c12 #30721e #4ea22e'), pith: hx('#ebf2c6'), flesh: pal('#9cc442 #c8e464 #e8f69a') };

  add({
    name: 'Tacos', countTraits: ["Filling","Shell","Salsa","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a taco for a lime squeeze, tap the salsa to splash hot sauce, tap the griddle to flip a tortilla, or drag to drizzle lime.',
    recipe: 'Close up at a warm evening taqueria counter: crisp golden corn tacos overflowing with seared fillings, fresh cilantro, pico and crema lean on a dark platter while tortillas puff on the iron griddle behind. Tap a taco to squeeze fresh lime, tap the salsa to splash sauce, tap the griddle to flip a tortilla, or drag across the tacos to drizzle.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Tacos', ['Nano Cantina', 'Vector Taqueria', 'Volcano Grill']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard traits drawn from R in fixed order
      const fillK = choose(g, R, 'Carne Asada', [['Carne Asada', 32], ['Al Pastor', 24], ['Crispy Fish', 20], ['Pollo Verde', 14], ['Birria', 10]]);
      const shellK = choose(g, R, 'Golden Corn', [['Golden Corn', 54], ['Charred Corn', 32], ['Blue Corn', 14]]);
      const serveK = choose(g, R, 'Twin Plate', [['Twin Plate', 46], ['Street Trio', 32], ['Taqueria Basket', 22]]);
      const sceneK = choose(g, R, 'Dusk Stand', [['Dusk Stand', 36], ['Night Market', 26], ['Golden Sunset', 20], ['Cantina Tile', 18]]);
      const salsaK = choose(g, R, 'Roja', [['Roja', 34], ['Verde', 26], ['Habanero', 20], ['Guacamole', 20]]);
      const ctK = choose(g, R, 'Wood', [['Wood', 40], ['Tile', 32], ['Blue', 28]]);
      const seed = R.int(1, 9999);
      const flip = g.home ? false : R.bool(0.45);
      const bulbStart = g.home ? 4 : R.int(2, 6);
      const gN = g.home ? 2 : R.int(2, 3);
      const aOff = g.home ? 2.2 : R.range(0, 4.6);

      // Legendary-specific traits from leg.R
      let lPulse, lMatrix, lChassis, lLaser, lBeam, lGrid, lMag, lSkil, lFire;
      const rf = !leg ? rareOf(g, 'Tacos', 'Gold Chili Peppers', 'Tiny Pinata') : null;
      if (!leg) {
        T(g, 'Filling', fillK);
        T(g, 'Serving', serveK);
        T(g, 'Scene', sceneK);
        T(g, 'Shell', shellK);
        T(g, 'Salsa', salsaK);
        T(g, 'Rare Find', rf.label);
      } else if (leg.id === 0) {
        lPulse = wpick(leg.R, [['Plasma Cyan', 1], ['Solar Amber', 1], ['Hyper Magenta', 1]]);
        lMatrix = wpick(leg.R, [['Wave Sweep', 1], ['Core Ripple', 1], ['Nano Build', 1]]);
        lChassis = wpick(leg.R, [['Carbon Matte', 1], ['Chrome Mesh', 1], ['Void Glass', 1]]);
        T(g, 'Pulse', lPulse); T(g, 'Matrix', lMatrix); T(g, 'Chassis', lChassis); T(g, 'Filling', fillK);
      } else if (leg.id === 1) {
        lGrid = wpick(leg.R, [['Horizon Peaks', 1], ['Data Towers', 1], ['Orbital Sun', 1]]);
        lLaser = wpick(leg.R, [['Cyan & Amber', 1], ['Magenta & Ice', 1], ['Cobalt & Gold', 1]]);
        lBeam = wpick(leg.R, [['Horizontal Sweep', 1], ['Vertical Sweep', 1], ['Dual Pulse', 1]]);
        T(g, 'Laser', lLaser); T(g, 'Scan', lBeam); T(g, 'Horizon', lGrid); T(g, 'Serving', serveK);
      } else {
        lMag = wpick(leg.R, [['Crimson Forge', 4], ['Amber Lava', 3], ['Violet Ember', 3]]);
        lSkil = wpick(leg.R, [['Basalt Stone', 4], ['Cast Iron', 3], ['Sizzling Slate', 3]]);
        lFire = wpick(leg.R, [['Roaring Coals', 4], ['Sparks', 3], ['Heat Haze', 3]]);
        T(g, 'Magma', lMag); T(g, 'Skillet', lSkil); T(g, 'Fire', lFire); T(g, 'Filling', fillK);
      }

      const S = TSKY[sceneK];
      let key = S.key, amb = S.amb, ink = hx('#1a0e18');
      let TO = (fillK === 'Birria' && !leg) ? pal('#6e2414 #a43c1c #d46228 #f09446 #ffd68a') : TORT[shellK];
      let F = TFILL[fillK], CT = TCOUNTER[ctK], SA = SALSA[salsaK];
      let magPal = pal('#520e12 #9c2016 #e04c1c #ff9c34 #ffe684');
      let papelCols = [hx('#f4a624'), hx('#e84282'), hx('#38b4c4')];
      let hexGlow = pal('#10263a #186488 #34d8ff #b8fbff');
      let hexTile = pal('#0a0f1e #121a30 #1c2846 #2c3e64');
      let wireA = pal('#0e2844 #186e9e #2ceeff #c4fdff');
      let wireB = pal('#421a0a #a84e14 #ff9e24 #fff0a0');
      let voidBg = pal('#050714 #080c20 #0d1430');

      if (leg) {
        if (leg.id === 0) {
          // Nano Cantina: Futuristic Nano-Hex Lattice with pulsing seams
          ink = hx('#0a0d1c');
          if (lPulse === 'Solar Amber') {
            hexGlow = pal('#381e0c #8c4814 #ffaa28 #fff2a8');
            key = hx('#ffc858'); amb = hx('#18112a');
            TO = pal('#784214 #b2681c #ea9e30 #ffd458 #fff6b8');
          } else if (lPulse === 'Hyper Magenta') {
            hexGlow = pal('#340c2e #8c1e6e #ff44b8 #ffd0f0');
            key = hx('#ff7ed4'); amb = hx('#140d28');
            TO = pal('#764622 #aa6c2c #dfa442 #fae074 #fff8c8');
          } else {
            hexGlow = pal('#0e283c #166a90 #36e4ff #ccfcff');
            key = hx('#8ef4ff'); amb = hx('#101830');
            TO = pal('#7a501c #ae7828 #e2ae40 #fad86c #fff8c4');
          }
          hexTile = lChassis === 'Chrome Mesh'
            ? pal('#161e30 #222e48 #344466 #526890')
            : lChassis === 'Void Glass'
              ? pal('#070a18 #0d1228 #151e3e #22305c')
              : pal('#0b1020 #131c34 #1e2c4c #30446e');
          CT = pal('#0c1122 #141c34 #1e2a4a #2e406a #526e9e');
        } else if (leg.id === 1) {
          // Vector Taqueria: Tron-like Laser Wireframe Matrix on indigo-black void
          ink = hx('#060918');
          voidBg = pal('#050716 #080d22 #0e1636');
          if (lLaser === 'Magenta & Ice') {
            wireA = pal('#340a2a #8e1c6c #ff3cb4 #ffc8ec');
            wireB = pal('#0c2c3e #1a789e #5cf2ff #d4feff');
            key = hx('#ff58c4'); amb = hx('#160a28');
          } else if (lLaser === 'Cobalt & Gold') {
            wireA = pal('#0e1c48 #244ca8 #4e88ff #c8dcff');
            wireB = pal('#3c2a08 #9e7414 #ffe048 #fff8bc');
            key = hx('#68a0ff'); amb = hx('#0c1434');
          } else {
            wireA = pal('#0c283e #18709e #2ceeff #c4feff');
            wireB = pal('#441c08 #a84e14 #ff9e24 #fff0a0');
            key = hx('#42f0ff'); amb = hx('#0a1632');
          }
          TO = pal('#0a122e #10204c #1c4478 #2ceeff #d0feff');
          CT = pal('#060918 #0a1026 #101a3a #182856 #28427c');
          SA = wireB;
        } else {
          ink = hx('#180a0c');
          if (lMag === 'Amber Lava') magPal = pal('#5a260a #a44c12 #e4841c #ffc244 #fff09c');
          else if (lMag === 'Violet Ember') magPal = pal('#2c1044 #621c7c #a634aa #e668b4 #ffc4d8');
          key = magPal[3]; amb = magPal[0];
          TO = pal('#783a12 #b05c1c #e28e2c #f8be4c #fff09a');
          CT = lSkil === 'Cast Iron' ? pal('#141218 #201c24 #302832 #463a44 #68565c')
            : lSkil === 'Sizzling Slate' ? pal('#181c28 #262c3c #384054 #505870 #747c94')
              : pal('#1a1214 #2a1c1c #3e2826 #583a34 #7c5246');
        }
      }

      const GT = 11, GB = 19, CY0 = 23;
      const bg = K.layer(n), L = K.layer(n);
      const wireY = x => 1.5 + 3.8 * (1 - Math.pow((x - 25) / 28, 2));
      const bulbs = [];
      for (let x = bulbStart; x < n; x += 7) bulbs.push(x);

      // Precomputed animated seam/wireframe lists for fast <0.1ms leg rendering
      const hexSeams = []; // [idx, x, y, cid]
      const hexCenters = []; // [idx, cid]
      let hexPingT = -9, hexPingX = 25, hexPingY = 11, scanBoostT = -9;

      // ---- Backdrop ----
      if (!leg) {
        if (sceneK === 'Cantina Tile') {
          // Warm Mexican cantina tiled wall + hanging chili ristra
          for (let y = 0; y < 10; y++) for (let x = 0; x < n; x++) {
            const gx = x % 6 === 0, gy = y % 5 === 0;
            bg.d[y * n + x] = (gx || gy) ? S.sky[0] : (((x / 6 | 0) + (y / 5 | 0)) & 1 ? S.sky[2] : S.sky[3]);
          }
          // Hanging dried red chili ristra on left
          for (let y = 1; y < 9; y++) {
            put(bg, 4 + ((y & 1) ? 1 : -1), y, hx('#c82820'));
            put(bg, 5 + ((y & 1) ? 1 : -1), y, hx('#e84a34'));
          }
          // Glowing menu board on right
          rect(bg, 30, 2, 16, 7, hx('#2a1816'));
          rect(bg, 31, 3, 14, 5, hx('#44241e'));
          rect(bg, 32, 4, 10, 1, hx('#ffd280'));
          rect(bg, 32, 6, 8, 1, hx('#e8a45c'));
        } else {
          K.bands(bg, 0, 10, S.sky);
          let rx0 = 0;
          while (rx0 < n) {
            const w = R.int(5, 10), h = R.int(1, 3);
            for (let x = rx0; x < Math.min(n, rx0 + w); x++) for (let y = 9 - h; y < 10; y++) bg.d[y * n + x] = S.roofs;
            if (R.bool(0.4)) put(bg, rx0 + 2, 9 - h - 1, S.roofs);
            rx0 += w;
          }
          if (sceneK === 'Night Market') {
            // Tiny twinkling stars & mini festive flags along the string
            for (let k = 0; k < 6; k++) put(bg, (k * 9 + seed) % n, 1 + (k % 3), hx('#e6dcff'));
          }
          for (const bx of bulbs) K.glow(bg, bx + 0.5, wireY(bx) + 3, 5, key, 3, sceneK === 'Night Market' ? 0.45 : 0.28);
          for (let x = 0; x < n; x++) put(bg, x, Math.round(wireY(x)), hx('#1a1420'));
        }
        // Iron griddle (kept slightly darker so foreground tacos pop!)
        for (let y = 9; y < CY0; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < GT) c = y === 9 ? IRON[3] : IRON[1];
          else if (y <= GB) { const sh = K.hash(x >> 3, y, seed) < 0.14 && y > GT + 1; c = sh ? IRON[3] : (y < GT + 2 ? IRON[0] : IRON[1]); }
          else c = y === GB + 1 ? mix(IRON[4], key, 0.2) : y === GB + 2 ? IRON[2] : IRON[0];
          bg.d[y * n + x] = c;
        }
        K.glow(bg, 25, 15, 24, key, 4, 0.08);
      } else if (leg.id === 0) {
        // Nano Cantina: Sleek dark carbon-hex lattice with razor-thin glowing seams!
        const HW = 8, HH = 7;
        for (let y = 0; y < 20; y++) for (let x = 0; x < n; x++) {
          const row = Math.floor(y / HH);
          const ox = (row & 1) ? (HW >> 1) : 0;
          const col = Math.floor((x + ox) / HW);
          const cx0 = col * HW - ox + HW * 0.5;
          const cy0 = row * HH + HH * 0.5;
          const dx = Math.abs(x + 0.5 - cx0) / (HW * 0.5);
          const dy = Math.abs(y + 0.5 - cy0) / (HH * 0.5);
          // Pointy-top hex metric with crisp 1px seam channel
          const hd = Math.max(dx, dx * 0.5 + dy * 0.85);
          const cid = (col * 17 + row * 31) & 15;
          const idx = y * n + x;
          if (hd > 0.9) {
            bg.d[idx] = hexGlow[0];
            hexSeams.push(idx, x, y, cid);
          } else {
            const topBevel = (y + 0.5 - cy0) < -HH * 0.25 && hd > 0.68;
            const centerDot = dx < 0.2 && dy < 0.2;
            bg.d[idx] = topBevel ? hexTile[3] : (lChassis === 'Void Glass' && centerDot) ? hexGlow[0] : ((cid & 1) ? hexTile[0] : hexTile[1]);
            if (centerDot) hexCenters.push(idx, cid);
          }
        }
        // Futuristic energy conduit counter-rail at y = 20..22
        for (let x = 0; x < n; x++) {
          bg.d[20 * n + x] = (x % 6 < 4) ? hexGlow[2] : hexGlow[1];
          bg.d[21 * n + x] = hexTile[0];
          bg.d[22 * n + x] = hexTile[2];
        }
        K.glow(bg, 25, 11, 20, hexGlow[2], 4, 0.12);
      } else if (leg.id === 1) {
        // Vector Taqueria: Pitch-dark indigo-black Tron void + perspective laser horizon grid!
        const HY = 14;
        for (let y = 0; y < CY0; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = y < 6 ? voidBg[0] : y < HY ? voidBg[1] : voidBg[0];
        }
        // Wireframe horizon silhouette above y = HY
        if (lGrid === 'Orbital Sun') {
          K.ell(bg, 25, 11, 8.5, 8.5, (x, y, nx, ny) => {
            if (y >= HY) return 0;
            const r = nx * nx + ny * ny;
            if (r > 0.78) return wireB[2];
            return (y % 2 === 0) ? wireB[1] : voidBg[1];
          });
        } else if (lGrid === 'Data Towers') {
          for (const [tx, tw, th] of [[4, 5, 9], [12, 4, 6], [33, 6, 10], [42, 5, 7]]) {
            for (let y = HY - th; y < HY; y++) for (let x = tx; x < tx + tw; x++) {
              const edge = x === tx || x === tx + tw - 1 || y === HY - th;
              put(bg, x, y, edge ? wireA[2] : (y % 3 === 0 && x > tx && x < tx + tw - 1) ? wireB[2] : voidBg[2]);
            }
          }
        } else {
          // Crisp wireframe mountain pyramids on digital horizon
          for (const [px0, pw, ph] of [[10, 12, 8], [26, 16, 10], [41, 11, 7]]) {
            for (let y = HY - ph; y < HY; y++) {
              const span = Math.round(((y - (HY - ph)) / ph) * (pw * 0.5));
              put(bg, px0 - span, y, wireA[2]);
              put(bg, px0 + span, y, wireA[2]);
              if (y === HY - ph) put(bg, px0, y, wireA[3]);
              else if ((y - (HY - ph)) % 3 === 0) put(bg, px0, y, wireA[1]);
            }
          }
        }
        // Crisp horizontal Tron horizon laser + perspective depth lines (y = HY..22)
        for (let x = 0; x < n; x++) bg.d[HY * n + x] = wireA[3];
        for (const gy of [16, 18, 21]) for (let x = 0; x < n; x++) bg.d[gy * n + x] = wireA[1];
        // Perspective vanishing-point rays fanning downward from (25, HY)
        for (let k = -6; k <= 6; k++) {
          for (let y = HY + 1; y < CY0; y++) {
            const tRay = (y - HY) / (CY0 - HY);
            const rx = Math.round(25 + k * (4.5 + tRay * 10.5));
            if (rx >= 0 && rx < n) bg.d[y * n + rx] = (y === 16 || y === 18 || y === 21) ? wireA[2] : wireA[1];
          }
        }
        K.glow(bg, 25, HY, 18, wireA[2], 4, 0.22);
      } else {
        // Volcano Grill molten forge backdrop: dark basalt rock chunks with glowing magma fissures!
        for (let y = 0; y < CY0; y++) for (let x = 0; x < n; x++) {
          if (y < 9) bg.d[y * n + x] = y < 4 ? hx('#120910') : hx('#1e0e16');
          else if (y < 20) {
            const n1 = Math.sin(x * 0.28 + Math.cos(y * 0.45) * 2.2) + Math.cos(y * 0.55 - x * 0.14);
            const rock = K.hash(x >> 2, y >> 1, seed + 7);
            const crack = Math.abs(n1);
            if (crack < 0.28) bg.d[y * n + x] = y > 14 ? magPal[4] : magPal[3];
            else if (crack < 0.52) bg.d[y * n + x] = magPal[2];
            else if (crack < 0.78) bg.d[y * n + x] = magPal[1];
            else bg.d[y * n + x] = rock < 0.35 ? hx('#1c1016') : magPal[0];
          } else bg.d[y * n + x] = y === 20 ? magPal[2] : CT[0];
        }
        K.glow(bg, 25, 15, 22, magPal[3], 4, 0.22);
      }

      // Counter surface
      for (let y = CY0; y < n; y++) for (let x = 0; x < n; x++) {
        const r = y - CY0;
        let c;
        if (leg && leg.id === 0) {
          // Futuristic carbon-graphite nano-deck with luminous front energy bevel & recessed tech seams
          const seam = (r > 2 && ((x + (r >> 2) * 5) % 10 === 0 || r % 6 === 0));
          c = r === 0 ? hexGlow[3] : r === 1 ? hexGlow[2] : r === 2 ? CT[0] : seam ? hexGlow[0] : CT[1];
        } else if (leg && leg.id === 1) {
          // Pitch-dark Tron digital counter with luminous perspective wireframe grid
          const hLine = r === 0 || r === 5 || r === 12 || r === 21;
          c = r === 0 ? wireA[2] : hLine ? wireA[1] : voidBg[0];
        } else if (leg && leg.id === 2) {
          const vein = K.hash(x >> 2, y >> 1, seed) < 0.08 && r > 2;
          c = r === 0 ? magPal[2] : r === 1 ? CT[3] : vein ? magPal[1] : CT[1];
        } else if (ctK === 'Tile' && !leg) {
          const gx = (x + 2) % 8 === 0, gy = r % 7 === 0;
          c = gx || gy ? mix(CT[3], hx('#e8d8c0'), 0.35) : ((x >> 3) + Math.floor(r / 7)) & 1 ? CT[2] : CT[1];
          if (r === 0) c = CT[4];
        } else {
          const plank = r > 0 && r % 6 === 0, grain = K.hash(x >> 2, y, seed) < 0.15;
          c = r === 0 ? CT[4] : r === 1 ? CT[3] : plank ? CT[0] : grain ? CT[1] : CT[2];
        }
        bg.d[y * n + x] = y > 43 ? mix(c, amb, 0.22) : c;
      }
      if (leg && leg.id === 1) {
        // Subdued perspective rays continuing across the Tron counter floor so hero wireframe tacos POP!
        const gridDim = mix(wireA[1], voidBg[0], 0.42);
        for (let y = CY0 + 1; y < n; y++) for (let x = 0; x < n; x++) {
          if (bg.d[y * n + x] === wireA[1]) bg.d[y * n + x] = gridDim;
        }
        for (let k = -5; k <= 5; k++) {
          for (let y = CY0; y < n; y++) {
            const tRay = (y - 14) / (n - 14);
            const rx = Math.round(25 + k * (4.5 + tRay * 18));
            if (rx >= 0 && rx < n) bg.d[y * n + rx] = (y === CY0) ? wireA[2] : gridDim;
          }
        }
      }
      K.glow(bg, 25, 33, 20, key, 4, leg && leg.id === 1 ? 0.18 : 0.14);

      // Salsa bowl (repositioned slightly higher on 3-taco serving so zero crowding!)
      const three = !g.home && serveK === 'Street Trio';
      const basket = !g.home && serveK === 'Taqueria Basket';
      const bX = three ? 43 : 42, bY = three ? 23 : 25;
      const CLAY = leg && leg.id === 0 ? pal('#10182a #1c2c48 #2e466e #5074a4 #a8e4ff')
        : leg && leg.id === 1 ? pal('#080d22 #0e1c40 #184878 #2ceeff #c4feff')
          : leg && leg.id === 2 ? pal('#221618 #382424 #543634 #784e46 #a06e60')
            : pal('#4a1e12 #7a3420 #a8502e #cc7448 #e8a070');
      for (let y = bY; y <= bY + 6; y++) {
        const w = 6.8 - Math.pow((y - bY) / 6, 2) * 3.0;
        for (let x = Math.round(bX - w); x < Math.round(bX + w); x++) {
          const nx = (x + 0.5 - bX) / w;
          if (leg && leg.id === 1) {
            const isRim = y === bY + 6 || Math.abs(nx) > 0.78 || y === bY + 3;
            put(L, x, y, isRim ? wireA[2] : voidBg[1]);
          } else {
            put(L, x, y, y === bY + 6 ? CLAY[0] : nx < -0.5 ? CLAY[3] : nx > 0.5 ? CLAY[1] : CLAY[2]);
          }
        }
      }
      K.ell(L, bX, bY, 6.8, 2.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 ? (leg && leg.id === 1 ? wireA[3] : leg && leg.id === 0 ? hexGlow[2] : (ny < 0 ? CLAY[2] : CLAY[4])) : K.hash(x, y, seed) < 0.28 ? SA[3] : K.hash(x, y, seed + 1) < 0.2 ? SA[0] : ny < 0 ? SA[1] : SA[2]);
      // Tortilla chip stuck in salsa
      const chip = leg && leg.id === 1 ? wireB : TORT['Golden Corn'];
      for (let k = 0; k < 5; k++) for (let q = 0; q <= Math.min(k, 3); q++) put(L, bX - 3 + q - Math.floor(k / 2), bY - 5 + k, leg && leg.id === 1 ? (q === 0 || q === Math.min(k, 3) || k === 4 ? wireB[3] : wireB[1]) : (k > 3 ? chip[2] : q === 0 ? chip[4] : chip[3]));
      K.commit(bg, L, ink);

      // Extra Birria consomé dipping cup on left when Filling === Birria
      if (fillK === 'Birria' && !three) {
        const cX = 7, cY = 26;
        for (let y = cY; y <= cY + 5; y++) for (let x = cX - 4; x <= cX + 4; x++) put(L, x, y, leg && leg.id === 1 ? (x === cX - 4 || x === cX + 4 || y === cY + 5 ? wireA[2] : voidBg[1]) : (x < cX - 1 ? hx('#8e4a2c') : hx('#5e2c1a')));
        K.ell(L, cX, cY, 4.5, 1.6, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 ? (leg && leg.id === 1 ? wireA[3] : hx('#c87648')) : ny < 0 ? hx('#7a1812') : hx('#c8341c'));
        K.commit(bg, L, ink);
      }

      // Plate or Taqueria Basket
      const pX = 25, pY = 41;
      if (basket && !leg) {
        // Red-and-white checkered wax paper in ribbed dark diner basket
        K.ell(L, pX, pY + 1, 23, 7, hx('#421618'));
        K.ell(L, pX, pY, 22, 6.5, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny;
          if (r > 0.78) return ny > 0 ? hx('#8e2426') : hx('#c83c38');
          const chk = (((x >> 1) + (y >> 1)) & 1) === 0;
          return chk ? hx('#e84a42') : hx('#f6eedc');
        });
      } else if (leg && leg.id === 0) {
        // Futuristic floating Nano-Hex armored platter with glowing segmented energy ring!
        K.ell(L, pX, pY + 1, 23.5, 7, hexGlow[1]);
        K.ell(L, pX, pY, 23, 6.6, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny;
          if (r > 0.78) return ((x >> 1) & 1) ? hexGlow[3] : hexGlow[2];
          if (r > 0.64) return hexTile[0];
          return ((x + y) % 5 === 0) ? hexTile[3] : hexTile[1];
        });
      } else if (leg && leg.id === 1) {
        // Tron Vector double-ring laser wireframe platter
        K.ell(L, pX, pY, 23.5, 7, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny;
          if (r > 0.82) return wireA[3];
          if (r > 0.72) return wireA[2];
          if (r > 0.56 && r < 0.64) return wireA[1];
          if (Math.abs(nx) < 0.05 || Math.abs(ny) < 0.1) return wireA[1];
          return voidBg[1];
        });
      } else {
        const PL = leg && leg.id === 2 ? pal('#141016 #201a20 #2e242a #403238 #5a464a')
          : pal('#201a34 #2a2646 #383e5c #505c7a #7a86a0');
        K.ell(L, pX, pY + 1, 23, 6.8, mix(PL[0], amb, 0.3));
        K.ell(L, pX, pY, 23, 6.8, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny;
          return r > 0.62 ? (ny > 0.2 ? PL[1] : PL[4]) : ny < -0.25 ? mix(PL[2], key, 0.08) : PL[2];
        });
      }
      K.commit(bg, L, ink);

      // ---- Griddle tortillas (only on standard; subdued value so foreground tacos own the frame!) ----
      const gx = gN === 2 ? [13, 37] : [10, 25, 40];
      const griddle = !leg ? gx.map((x, k) => ({ x: x + (g.home ? 0 : R.int(-1, 1)), y: 15.5 + (k & 1) * 0.5, ph: R.range(0, TAU), w: R.range(0.55, 0.85), flipT: -9 })) : [];
      const grTort = TORT['Charred Corn'].map(c => mix(c, amb, 0.28)); // subdued so foreground tacos pop!

      // ---- HERO TACOS: ultra-crisp, bold, clear, appetizing at 150px thumbnail! ----
      const RX = three ? 8.8 : 10.5, RY = three ? 7.6 : 8.8;
      const lean = g.home ? 0.34 : R.range(0.28, 0.42);
      const tacos = (three
        ? [[11, 35, -0.32, 1], [25, 36, 0.24, -1], [39, 35, -0.22, 1]]
        : [[15, 34, -lean, 1], [35, 34, lean, -1]]
      ).map(([x, y, tl, m], i) => ({ x, y, i, m, tilt: tl, hopT: -9, splash: [] }));

      const innerShell = mix(TO[1], amb, 0.26);
      const charSpot = TO[0];
      const tacoSpr = tc => mkSpr(32, 30, (Lt, ox, oy, flush) => {
        const cx = ox + 15.5, cy = oy + 14.5, cs = Math.cos(tc.tilt), sn = Math.sin(tc.tilt);
        const each = fn => {
          for (let y = oy; y < oy + 30; y++) for (let x = ox; x < ox + 32; x++) {
            const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
            const c = fn(x, y, tc.m * (dx * cs + dy * sn), -dx * sn + dy * cs);
            if (c) put(Lt, x, y, c);
          }
        };
        // Back shell arc rises cleanly behind filling
        const B = lx => {
          const s = (lx + RX) / (2 * RX + 1.8);
          return s >= 0 && s <= 1 ? 1.5 + (RY * 0.72) * Math.sin(Math.PI * Math.pow(s, 1.35)) : -1;
        };
        // Generous heaped filling profile: clearly 4-5px tall above front rim!
        const Fh = lx => {
          const u = lx / (RX - 0.6);
          if (Math.abs(u) > 1) return -1;
          const dome = 2.4 + 2.8 * Math.sqrt(1 - u * u) + 0.7 * Math.sin(lx * 1.4 + tc.i * 2.1);
          return lx > 1.5 ? Math.min(dome, B(lx) - 1.2) : dome;
        };
        // 1) Back shell (warm shaded inside, crisp lit back edge — or glowing laser wireframe on Vector Taqueria!)
        each((x, y, lx, ly) => {
          if (ly > 0.5) return 0;
          const bt = B(lx);
          if (-ly <= bt) {
            if (leg && leg.id === 1) return -ly > bt - 1.3 ? wireA[3] : (Math.abs(Math.round(lx)) % 4 === 0 ? wireA[1] : voidBg[1]);
            return -ly > bt - 1.1 ? TO[4] : -ly > bt - 2.2 ? TO[2] : innerShell;
          }
          return 0;
        });
        flush();
        // 2) Sculpted, crisp, unmistakable filling layers (or luminous vector neon toppings on Vector Taqueria!)
        each((x, y, lx, ly) => {
          if (ly > 0.6) return 0;
          const ft = Fh(lx);
          if (-ly > ft) return 0;
          const hFromRim = -ly;
          const topDepth = ft - hFromRim;
          if (leg && leg.id === 1) {
            if (topDepth < 1.2) return ((Math.floor(lx + 10) % 3) === 0) ? wireB[3] : wireB[2];
            if (topDepth < 2.4 && ((Math.floor(lx) + Math.floor(hFromRim)) & 1) === 0) return wireB[1];
            return ((Math.floor(lx + 10) % 4) === 0) ? wireB[2] : voidBg[2];
          }
          // Crisp clusters along lx for distinct ingredients
          const seg = Math.floor((lx + RX) * 0.45 + tc.i);
          if (topDepth < 1.9) {
            // Top garnish layer: alternating crisp cilantro/cabbage/pineapple & pico/crema/cheese clusters!
            if (fillK === 'Crispy Fish' && Math.abs(((lx + 12) % 4) - 2) < 0.75 && topDepth < 1.3) return F.t2[3]; // crisp white crema zig-zag!
            const useT1 = (seg % 3) !== 1;
            const ramp = useT1 ? F.t1 : F.t2;
            return topDepth < 0.85 ? ramp[3] : ramp[2];
          }
          // Savory seasoned meat/filling core (rich dark-mid value so bright shell & bright toppings pop!)
          const chunk = ((Math.floor(lx * 0.7) + Math.floor(hFromRim * 0.9)) & 1) === 0;
          if (topDepth < 2.5 && ((Math.floor(lx + 10) % 5) === 0)) return F.t3; // crisp diced onion / accent speck
          return hFromRim < 1.2 ? F.meat[1] : chunk ? F.meat[2] : F.meat[3];
        });
        flush();
        // 3) Front golden corn shell (or razor-crisp Tron laser wireframe mesh shell!)
        each((x, y, lx, ly) => {
          const u = lx / RX, r = u * u + (ly / RY) ** 2;
          if (r > 1 || ly < 0) return 0;
          if (leg && leg.id === 1) {
            if (ly < 1.15 || r > 0.76) return wireA[3]; // crisp glowing vector contour!
            const vRib = Math.abs(((lx + 20) % 4) - 2) < 0.48;
            const hRib = Math.abs(ly - 3.6) < 0.52 || Math.abs(ly - 6.4) < 0.48;
            if (vRib && hRib) return WHITE; // glowing vector mesh vertex!
            if (vRib || hRib) return wireA[2]; // laser wireframe rib!
            return voidBg[1];
          }
          if (ly < 1.1) return TO[4]; // crisp bright golden rim
          if (r > 0.76) return ly > RY * 0.5 ? TO[0] : TO[1]; // shaded rounded belly
          // 3 deliberate small toasted tortilla spots (not noise!)
          const d1 = (lx + 3.5) ** 2 + (ly - 3.6) ** 2;
          const d2 = (lx - 2.2) ** 2 + (ly - 5.0) ** 2;
          const d3 = (lx - 5.0) ** 2 + (ly - 2.6) ** 2;
          if (d1 < 1.1 || d2 < 1.2 || d3 < 0.9) return charSpot;
          return ly < 2.5 ? TO[3] : (lx < -1 ? TO[3] : TO[2]);
        });
        flush();
      }, ink);
      const tacoS = tacos.map(tacoSpr);

      // Ground shadow under tacos on plate
      for (const tc of tacos) {
        for (let x = Math.round(tc.x - RX + 2); x <= Math.round(tc.x + RX - 2); x++) {
          for (const y of [Math.round(tc.y + RY - 1), Math.round(tc.y + RY)]) {
            if (x >= 0 && x < n && y >= 0 && y < n) bg.d[y * n + x] = mix(bg.d[y * n + x], amb, 0.35);
          }
        }
      }

      // ---- Precomputed lime wedge sprites (fast!) ----
      const wedgeDown = mkSpr(10, 8, (wl, ox, oy) => {
        K.ell(wl, ox + 4, oy + 2, 4, 4, (xx, yy, nx, ny) => {
          if (ny < 0) return 0;
          const r = nx * nx + ny * ny, ang = Math.atan2(ny, nx);
          if (leg && leg.id === 1) return r > 0.64 || ny < 0.25 ? wireB[3] : (Math.abs(ang - 1.57) < 0.25 ? wireB[2] : voidBg[1]);
          if (r > 0.66) return nx < -0.2 ? LIME.rind[2] : LIME.rind[1];
          if (r > 0.42) return LIME.pith;
          if (r > 0.05 && (Math.abs(ang - 1.0) < 0.22 || Math.abs(ang - 2.14) < 0.22)) return LIME.flesh[0];
          return ny < 0.35 ? LIME.flesh[2] : LIME.flesh[1];
        });
      }, ink);
      const wedgeUp = mkSpr(10, 8, (wl, ox, oy) => {
        K.ell(wl, ox + 4, oy + 5, 4, 4, (xx, yy, nx, ny) => {
          if (ny > 0) return 0;
          const a = -ny, r = nx * nx + ny * ny, ang = Math.atan2(a, nx);
          if (leg && leg.id === 1) return r > 0.64 || a < 0.25 ? wireB[3] : (Math.abs(ang - 1.57) < 0.25 ? wireB[2] : voidBg[1]);
          if (r > 0.66) return nx < -0.2 ? LIME.rind[2] : LIME.rind[1];
          if (r > 0.42) return LIME.pith;
          if (r > 0.05 && (Math.abs(ang - 1.0) < 0.22 || Math.abs(ang - 2.14) < 0.22)) return LIME.flesh[0];
          return a < 0.35 ? LIME.flesh[2] : LIME.flesh[1];
        });
      }, ink);
      const wedgeSq = mkSpr(10, 8, (wl, ox, oy) => {
        K.ell(wl, ox + 4, oy + 5, 3.0, 4.5, (xx, yy, nx, ny) => {
          if (ny > 0) return 0;
          const a = -ny, r = nx * nx + ny * ny;
          if (leg && leg.id === 1) return r > 0.62 || a < 0.25 ? wireB[3] : voidBg[1];
          if (r > 0.66) return LIME.rind[2];
          if (r > 0.42) return LIME.pith;
          return a < 0.35 ? LIME.flesh[2] : LIME.flesh[1];
        });
      }, ink);

      const wedges = [{ x: 7, y: 42 }, { x: 43, y: 42 }];
      const SQ = 2.0, AUTO = 4.6;
      let sqs = [], lastA = null, ai = g.home ? 1 : R.int(0, 2);
      let sauceArcs = [], dragDrops = [];
      const startSq = (t, tc, at) => {
        const w = wedges.reduce((a, b) => Math.abs(b.x - tc.x) < Math.abs(a.x - tc.x) ? b : a);
        sqs.push({ w, tc, t0: t - at, hx: tc.x + (w.x < tc.x ? -1 : 1), hy: tc.y - 11 });
        if (sqs.length > 3) sqs.shift();
        tc.hopT = t;
      };
      const JUICE = leg && leg.id === 1 ? [wireB[3], wireB[2]] : leg && leg.id === 0 ? [hexGlow[3], hexGlow[2]] : [hx('#fcffd4'), hx('#d8ec80')];
      const gl = K.layer(n);
      const steamCol = mix(hx('#e8ded4'), key, 0.25);

      return (t, dt) => {
        d.set(bg.d);

        // Animated backdrop details
        if (!leg && sceneK !== 'Cantina Tile') {
          for (let k = 0; k < bulbs.length; k++) {
            const bx = bulbs[k], by = Math.round(wireY(bx)) + 1, on = Math.sin(t * 1.4 + k * 1.9) > -0.6;
            put(g, bx, by, hx('#2a2026')); put(g, bx + 1, by, hx('#2a2026'));
            rect(g, bx, by + 1, 2, 2, on ? hx('#ffe08a') : hx('#e8a050'));
            put(g, bx, by + 1, on ? hx('#fff4cc') : hx('#ffc474'));
            if (sceneK === 'Night Market' && k < bulbs.length - 1) {
              // Mini festive flags between bulbs
              const fx = bx + 3, fy = Math.round(wireY(fx)) + 1;
              const fc = papelCols[k % 3];
              rect(g, fx, fy, 3, 2, fc); put(g, fx + 1, fy + 2, fc);
            }
          }
        } else if (leg && leg.id === 0) {
          // Nano Cantina: live energy pulses racing through precomputed hex seams + tap shockwaves!
          const pingAge = t - hexPingT;
          const pingR = pingAge >= 0 && pingAge < 1.2 ? pingAge * 36 : -99;
          for (let k = 0; k < hexSeams.length; k += 4) {
            const idx = hexSeams[k], x = hexSeams[k + 1], y = hexSeams[k + 2], cid = hexSeams[k + 3];
            let v = 0;
            if (lMatrix === 'Core Ripple') {
              const dist = Math.hypot(x - 25, y - 16);
              v = Math.sin(dist * 0.45 - t * 4.5);
            } else if (lMatrix === 'Nano Build') {
              v = Math.sin(t * 3.4 + cid * 1.15);
            } else {
              v = Math.sin((x * 0.22 + y * 0.34) - t * 4.2);
            }
            if (pingR > 0) {
              const dp = Math.abs(Math.hypot(x - hexPingX, y - hexPingY) - pingR);
              if (dp < 3.5) v = Math.max(v, 0.95);
            }
            if (v > 0.78) d[idx] = hexGlow[3];
            else if (v > 0.35) d[idx] = hexGlow[2];
            else if (v > -0.15) d[idx] = hexGlow[1];
          }
          for (let k = 0; k < hexCenters.length; k += 2) {
            const cid = hexCenters[k + 1];
            if (Math.sin(t * 3.2 + cid * 1.7) > 0.78) d[hexCenters[k]] = hexGlow[2];
          }
          // Rising nano-energy motes along hex wall
          for (let k = 0; k < 6; k++) {
            const ex = Math.round(frac(k * 0.17 + Math.sin(t + k) * 0.03) * n);
            const ey = Math.round((1 - frac(t * 0.22 + k * 0.23)) * 20);
            if (ex >= 0 && ex < n && ey >= 0 && ey < n) d[ey * n + ex] = hexGlow[3];
          }
        } else if (leg && leg.id === 1) {
          // Vector Taqueria: glowing pulsing horizon data ticks!
          const pulse = Math.floor(t * 14) % n;
          for (let k = 0; k < 4; k++) {
            const lx = (pulse + k * 12) % n;
            put(g, lx, 14, WHITE);
            if (lx + 1 < n) put(g, lx + 1, 14, wireB[2]);
          }
        } else if (leg && leg.id === 2) {
          // Volcano Grill flickering flame tongues & rising sparks!
          for (let k = 0; k < 10; k++) {
            const sx = Math.round(4 + k * 4.5 + Math.sin(t * 4 + k * 2) * 1.5);
            const sy = Math.round(16 - frac(t * 0.55 + k * 0.19) * 14);
            if (sx >= 0 && sx < n && sy >= 0 && sy < n) d[sy * n + sx] = (k & 1) ? magPal[4] : magPal[3];
          }
        }

        // Standard griddle puffing tortillas + flip animation
        if (griddle.length) {
          for (const o of griddle) {
            const fp = o.flipT > 0 && t - o.flipT < 0.7 ? Math.sin(((t - o.flipT) / 0.7) * Math.PI) : 0;
            const p = Math.pow(Math.max(0, Math.sin(t * o.w + o.ph)), 3);
            const ry = 2.1 + p * 1.9 + fp * 0.8;
            K.ell(gl, o.x, o.y - fp * 4, 5.5, ry, (x, y, nx, ny) => {
              if (ny > 0 && (y + 0.5 - (o.y - fp * 4)) / 2.1 > Math.sqrt(Math.max(0, 1 - nx * nx))) return 0;
              return ny < -0.5 && p > 0.3 ? grTort[4] : nx < -0.2 && ny < 0.3 ? grTort[3] : ny > 0.4 ? grTort[1] : grTort[2];
            });
          }
          K.commit(g, gl, ink);
          for (let k = 0; k < 6; k++) {
            const st = Math.floor(t * 5 + k * 0.37), h = K.hash(k, st, seed);
            if (h > 0.32) continue;
            const o = griddle[k % griddle.length], x = Math.round(o.x + (K.hash(st, k, 3) - 0.5) * 12), y = Math.round(o.y + 2 + K.hash(st, k, 5) * 2);
            put(g, x, y, mix(key, WHITE, 0.35));
          }
          griddle.forEach((o, k) => steam(g, o.x + (k & 1 ? 1 : -2), o.y - 3, 10, t, k * 0.31, steamCol, 0.25));
        }

        // Handle taps!
        if (sqs.length && t < sqs[sqs.length - 1].t0) sqs = [];
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          if (ty < CY0 && griddle.length) {
            // Tap griddle -> flip nearest tortilla!
            const o = griddle.reduce((a, b) => Math.abs(b.x - tx) < Math.abs(a.x - tx) ? b : a);
            o.flipT = t;
          } else if (ty < CY0 && leg && leg.id === 0) {
            hexPingT = t; hexPingX = tx; hexPingY = ty;
          } else if (ty < CY0 && leg && leg.id === 1) {
            scanBoostT = t;
          } else if (Math.hypot(tx - bX, ty - bY) < 9) {
            // Tap salsa bowl -> splash salsa arc onto nearest taco!
            const tc = tacos[tacos.length - 1];
            sauceArcs.push({ t0: t, sx: bX, sy: bY - 1, tx: tc.x, ty: tc.y - 4, tc });
            tc.hopT = t + 0.35;
          } else {
            // Tap taco -> immediate lime squeeze + taco hop!
            const tc = tacos.reduce((a, b) => Math.abs(b.x - tx) < Math.abs(a.x - tx) ? b : a);
            startSq(t, tc, 0);
            if (leg && leg.id === 0) { hexPingT = t; hexPingX = tc.x; hexPingY = 18; }
          }
        }

        // Hold & drag -> hovering lime squeeze drizzle right under pointer!
        let dragLime = null;
        if (g.input.down && g.input.inside) {
          const ix = (flip ? 1 - g.input.x : g.input.x) * n, iy = clamp(g.input.y * n, 12, 36);
          dragLime = { x: ix, y: iy };
          if (dragDrops.length < 18) {
            const jx = (K.hash(Math.floor(t * 24), dragDrops.length, 9) - 0.5) * 4;
            dragDrops.push({ x: ix + jx, y: iy + 2, t0: t });
          }
        }

        // Auto periodic lime squeeze
        const ac = Math.floor((t + aOff) / AUTO), au = t + aOff - ac * AUTO;
        if (ac !== lastA) {
          const c2 = sqs.length ? sqs[sqs.length - 1] : null;
          if (lastA === null ? au < SQ + 1 : !c2 || t - c2.t0 > SQ) startSq(t, tacos[ai++ % tacos.length], lastA === null ? au : 0);
          lastA = ac;
        }

        // Draw hero tacos with joyful bounce on tap!
        for (let k = 0; k < tacos.length; k++) {
          const tc = tacos[k];
          const hop = (tc.hopT > 0 && t - tc.hopT >= 0 && t - tc.hopT < 0.35) ? Math.round(Math.sin(((t - tc.hopT) / 0.35) * Math.PI) * 2) : 0;
          blitS(g, tacoS[k], tc.x - 15, tc.y - 14 - hop);
          // Any salsa splashes that landed on this taco
          for (const sp of tc.splash) {
            if (t - sp.t0 < 4) { put(g, tc.x + sp.dx, tc.y + sp.dy - hop, SA[3]); put(g, tc.x + sp.dx + 1, tc.y + sp.dy - hop, SA[2]); }
          }
        }
        tacos.forEach((tc, k) => steam(g, tc.x - 1 + (k & 1), tc.y - 7, 9, t * 0.9, k * 0.37 + 0.2, steamCol, 0.28));

        // Sauce splash arcs in flight
        sauceArcs = sauceArcs.filter(a => t - a.t0 < 0.55);
        for (const a of sauceArcs) {
          const q = clamp((t - a.t0) / 0.45, 0, 1);
          for (let k = 0; k < 3; k++) {
            const qk = clamp(q - k * 0.08, 0, 1);
            const sx = Math.round(lerp(a.sx, a.tx + (k - 1) * 2, qk));
            const sy = Math.round(lerp(a.sy, a.ty, qk) - Math.sin(qk * Math.PI) * 8);
            put(g, sx, sy, SA[3]); put(g, sx, sy + 1, SA[2]);
          }
          if (q >= 0.95 && a.tc.splash.length < 4) {
            a.tc.splash.push({ dx: Math.round((K.hash(Math.floor(t * 10), a.tc.splash.length, 4) - 0.5) * 8), dy: -4, t0: t });
          }
        }

        // Lime juice glints & drops
        const sq = sqs.length ? sqs[sqs.length - 1] : null, u = sq ? t - sq.t0 : 99;
        for (const s of sqs) for (let k = 0; k < 5; k++) {
          const ts = s.t0 + 0.65 + k * 0.1, q = (t - ts) / 0.4, x = Math.round(s.hx + (k - 2) * 1.6), y1 = s.tc.y - 4 - (Math.abs(k - 2) < 1 ? 1 : 0);
          if (q >= 1 && q < 4) {
            const al = 0.8 * (1 - (q - 1) / 3);
            for (const xx of [x, x + 1]) { const i = y1 * n + xx; if (xx >= 0 && xx < n && y1 >= 0 && y1 < n) d[i] = mix(d[i], JUICE[0], al); }
          }
        }
        for (const w of wedges) if (!(sq && u < SQ && sq.w === w)) blitS(g, wedgeDown, w.x - 4, w.y - 2);
        if (sq && u < SQ) {
          const w = sq.w, H0 = [sq.hx, sq.hy];
          let x, y, spr = wedgeUp;
          if (u < 0.55) { const k = ease(u / 0.55); x = lerp(w.x, H0[0], k); y = lerp(w.y, H0[1], k) - Math.sin(Math.PI * k) * 3; spr = k > 0.5 ? wedgeUp : wedgeDown; }
          else if (u < 1.3) { x = H0[0]; y = H0[1]; spr = (Math.sin(Math.PI * (u - 0.55) / 0.75) > 0.35) ? wedgeSq : wedgeUp; }
          else { const k = ease((u - 1.3) / (SQ - 1.3)); x = lerp(H0[0], w.x, k); y = lerp(H0[1], w.y, k) - Math.sin(Math.PI * k) * 3; spr = k < 0.5 ? wedgeUp : wedgeDown; }
          blitS(g, spr, x - 4, y - 5);
          for (let k = 0; k < 5; k++) {
            const q = (u - 0.65 - k * 0.1) / 0.4;
            if (q < 0 || q >= 1) continue;
            const dx = Math.round(H0[0] + (k - 2) * 1.6), dy = Math.round(lerp(H0[1] + 1, sq.tc.y - 5, q * q));
            put(g, dx, dy, JUICE[0]); put(g, dx, dy + 1, JUICE[1]);
          }
        }

        // Drag drizzle lime & drops
        if (dragLime) blitS(g, wedgeSq, dragLime.x - 4, dragLime.y - 5);
        dragDrops = dragDrops.filter(dr => t - dr.t0 < 0.9);
        for (const dr of dragDrops) {
          const q = (t - dr.t0) / 0.9;
          const dy = Math.round(dr.y + q * q * 18);
          if (dy < 44) { put(g, Math.round(dr.x), dy, JUICE[0]); put(g, Math.round(dr.x), dy + 1, JUICE[1]); }
        }

        // Vector Taqueria sweeping laser scan-beam overlay (ultra-fast 1-row/1-col pass!)
        if (leg && leg.id === 1) {
          const spd = (scanBoostT > 0 && t - scanBoostT < 1.0) ? 1.1 : 0.32;
          if (lBeam === 'Vertical Sweep') {
            const sx = Math.floor(frac(t * spd) * n);
            for (let y = 0; y < n; y++) {
              const i = y * n + sx;
              d[i] = mix(d[i], wireB[3], 0.55);
              if (sx > 0) d[y * n + sx - 1] = mix(d[y * n + sx - 1], wireB[2], 0.25);
            }
          } else if (lBeam === 'Dual Pulse') {
            const sy = Math.floor(frac(t * spd) * n);
            const sx = Math.floor(frac(t * spd * 0.75 + 0.35) * n);
            for (let x = 0; x < n; x++) d[sy * n + x] = mix(d[sy * n + x], wireA[3], 0.45);
            for (let y = 0; y < n; y++) d[y * n + sx] = mix(d[y * n + sx], wireB[3], 0.45);
            put(g, sx, sy, WHITE);
          } else {
            const sy = Math.floor(frac(t * spd) * n);
            for (let x = 0; x < n; x++) {
              const i = sy * n + x;
              d[i] = mix(d[i], wireA[3], 0.58);
              if (sy > 0) d[(sy - 1) * n + x] = mix(d[(sy - 1) * n + x], wireA[2], 0.28);
            }
          }
        }

        // Rare Find bespoke additions (standard prints only, zero allocs)
        if (rf && rf.tier === 1) {
          // Rare · Gold Chili Peppers: pair of glossy fire-roasted golden-scarlet chilies on counter + heat sparks
          const chX = 21, chY = 25;
          rect(g, chX - 1, chY + 2, 10, 1, hx('#2a1410')); // shadow
          // Chili 1 (golden-amber)
          rect(g, chX, chY, 5, 2, hx('#f4a824'));
          put(g, chX + 5, chY + 1, hx('#d8601c'));
          put(g, chX + 1, chY, hx('#fff090'));
          put(g, chX - 1, chY, hx('#3e8828'));
          // Chili 2 (fiery scarlet-gold)
          rect(g, chX + 4, chY + 1, 5, 2, hx('#e83828'));
          put(g, chX + 9, chY + 2, hx('#9e1c14'));
          put(g, chX + 5, chY + 1, hx('#ffc864'));
          put(g, chX + 3, chY + 1, hx('#52a434'));
          // Tiny rising sizzle sparks
          const spY = chY - 1 - (Math.floor(t * 4) % 4);
          put(g, chX + 2 + ((Math.floor(t * 4) & 1) ? 1 : 0), spY, hx('#ffe888'));
          put(g, chX + 6, chY - 1 - ((Math.floor(t * 4) + 2) % 4), hx('#ff9448'));
        } else if (rf && rf.tier === 2) {
          // Secret · Tiny Pinata: swinging colorful striped star piñata with fluttering crepe tassels & confetti
          const sway = Math.round(Math.sin(t * 2.2) * 1.4);
          const px0 = 21 + sway, py0 = 5;
          rect(g, 21, 0, 1, 2, hx('#d8c8a8'));
          put(g, 21 + (sway > 0 ? 1 : sway < 0 ? -1 : 0), 2, hx('#d8c8a8'));
          // Striped star body (magenta, gold, cyan, coral)
          rect(g, px0 - 2, py0 - 1, 5, 3, hx('#e84282'));
          rect(g, px0 - 1, py0 - 2, 3, 1, hx('#f8c838'));
          rect(g, px0 - 1, py0, 3, 1, hx('#38c4d8'));
          rect(g, px0 - 1, py0 + 2, 3, 1, hx('#ff7c44'));
          // Star points
          put(g, px0, py0 - 3, hx('#fff090'));
          put(g, px0 - 3, py0, hx('#f8c838'));
          put(g, px0 + 3, py0, hx('#38c4d8'));
          put(g, px0 - 2, py0 + 2, hx('#e84282'));
          put(g, px0 + 2, py0 + 2, hx('#e84282'));
          // Fluttering tassels
          const fl = Math.sin(t * 6.5) > 0 ? 1 : 0;
          put(g, px0 - 2 - fl, py0 + 3, hx('#38c4d8'));
          put(g, px0 + fl, py0 + 3, hx('#ffe066'));
          put(g, px0 + 2 + fl, py0 + 3, hx('#ff62a0'));
          // Tiny drifting confetti speck
          const cy = py0 + 4 + (Math.floor(t * 3) % 5);
          if (cy < 11) put(g, px0 + (fl ? -1 : 1), cy, fl ? hx('#ffe878') : hx('#62e8ff'));
        }

        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 3. BUBBLE TEA (grid 50, 12 fps)
  // Founder feedback: Optimize frame time well under 1.0ms/frame!
  // Architecture: precompute bg, empty cup, filled tea cup (with syrup/layers/highlights/outlines),
  // lid/foam pixels, straw cells, pearl sprites & ice sprites in make() -> < 0.15ms/frame!
  // =========================================================================================================
  const TEAS = {
    'Brown Sugar': pal('#5e4030 #8e6a4e #b89474 #d8b894 #f2dcc0'),
    Taro: pal('#3e3868 #6e5ea0 #9e88c2 #c8b0dc #f0dcf0'),
    Matcha: pal('#2c4c26 #507c38 #7aa652 #a4c87a #d4e8ae'),
    Mango: pal('#8e4412 #d0701c #f09830 #fcc266 #ffeab0'),
    Strawberry: pal('#7e2c44 #b84c68 #e27a92 #f6a8b8 #ffd8e0'),
    'Thai Tea': pal('#7a2c0e #bc4e18 #e87a24 #fba84c #ffd68c'),
  };
  const PEARL_DARK = pal('#140a0c #24120e #3a2016 #5e3a26 #9a7058');
  const PEARL_GOLD = pal('#5e340c #965a18 #cc8a28 #f0ba4c #fff0a8');
  const STRAWS = {
    Pink: pal('#7e3060 #b8487c #e87898 #ffb8b8'),
    'Sky Blue': pal('#1e4272 #3a70a8 #62a0d4 #a4d0f2'),
    Mint: pal('#225c42 #3a9066 #66bc8e #a8e4c0'),
    Sunny: pal('#8a6414 #d0a02a #f4cc4e #fff09a'),
    Striped: pal('#8c2648 #d44668 #f48ca0 #fff2f6'),
  };
  const BSET = {
    'Warm Café': { wall: pal('#2e2028 #3e2a32 #50363c #644448'), table: pal('#3a2216 #5a3622 #7a4e30 #9a6a44 #ba8a5e'), key: hx('#ffe0b0'), amb: hx('#4a3448') },
    'Rainy Window': { wall: pal('#5a6e8a #7a90aa #9cb2c8 #c4d6e2'), table: pal('#6e6a6e #96929a #b8b6bc #d6d4d8 #eeeef0'), key: hx('#f4f8ff'), amb: hx('#58667e') },
    'Night Shop': { wall: pal('#0e1024 #161a34 #20243e #2c2e4a'), table: pal('#1e1828 #2c2238 #3c3048 #524060 #6e5478'), key: hx('#ffc4c8'), amb: hx('#2a2a50') },
    'Mint Bar': { wall: pal('#2c4448 #426468 #628a8c #8cb2b0'), table: pal('#7a624a #a4886a #c8ac8a #e2ccb0 #f6e8d4'), key: hx('#fff6dc'), amb: hx('#364c52') },
  };

  add({
    name: 'Bubble Tea', countTraits: ["Setting","Straw","Pearls","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to take a big slurp with flying pearls, or hold & drag across the cup to stir a swirling boba vortex.',
    recipe: 'A tall clear cup of bubble tea close up on a counter: brown sugar milk, taro, matcha, mango, strawberry or Thai tea with bobbing ice cubes, tapioca pearls heaped and swirling, cold condensation drops and a fat straw. Tap to slurp pearls up the straw, or hold and drag to stir a swirling vortex.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Bubble Tea', ['Cosmic Galaxy', 'Pixel Arcade', 'Mecha Boba']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard traits drawn from R in fixed order
      const teaK = choose(g, R, 'Brown Sugar', [['Brown Sugar', 24], ['Taro', 22], ['Matcha', 20], ['Mango', 16], ['Strawberry', 10], ['Thai Tea', 8]]);
      const setK = choose(g, R, 'Warm Café', [['Warm Café', 30], ['Rainy Window', 26], ['Night Shop', 24], ['Mint Bar', 20]]);
      const topK = choose(g, R, 'Sealed Film', [['Sealed Film', 38], ['Cheese Foam', 32], ['Dome Lid', 30]]);
      const strawK = choose(g, R, 'Pink', [['Pink', 26], ['Sky Blue', 24], ['Mint', 18], ['Sunny', 18], ['Striped', 14]]);
      const pearlK = choose(g, R, 'Classic Boba', [['Classic Boba', 42], ['Extra Boba', 24], ['Boba & Jelly', 20], ['Golden Pearls', 14]]);
      const seed = R.int(1, 9999);
      const cx = g.home ? 25 : R.int(23, 27);
      const lean = g.home ? 1 : (R.bool(0.5) ? 1 : -1);
      const nextSip0 = g.home ? 2.2 : R.range(1.2, 4.5);

      // Legendary-specific traits from leg.R
      let lNeb, lOrb, lSky, lTheme, lFace, lSpr, lCore, lArmor, lBearings;
      const rf = !leg ? rareOf(g, 'Bubble Tea', 'Gold Star Charm', 'Counter Cat') : null;
      if (!leg) {
        T(g, 'Tea', teaK);
        T(g, 'Setting', setK);
        T(g, 'Top', topK);
        T(g, 'Straw', strawK);
        T(g, 'Pearls', pearlK);
        T(g, 'Rare Find', rf.label);
      } else if (leg.id === 0) {
        lNeb = wpick(leg.R, [['Violet & Gold', 4], ['Teal & Rose', 3], ['Indigo & Coral', 3]]);
        lOrb = wpick(leg.R, [['Ringed Moons', 4], ['Star Pearls', 3], ['Nova Drops', 3]]);
        lSky = wpick(leg.R, [['Crescent', 4], ['Starfield', 3], ['Aurora', 3]]);
        T(g, 'Nebula', lNeb); T(g, 'Orbs', lOrb); T(g, 'Sky', lSky); T(g, 'Cup', 'Star Crystal');
      } else if (leg.id === 1) {
        lTheme = wpick(leg.R, [['Peach & Mint', 4], ['Berry & Lemon', 3], ['Sky & Lavender', 3]]);
        lFace = wpick(leg.R, [['Happy', 4], ['Winky', 3], ['Starry', 3]]);
        lSpr = wpick(leg.R, [['Hearts', 4], ['Stars', 3], ['Sparkles', 3]]);
        T(g, 'Theme', lTheme); T(g, 'Face', lFace); T(g, 'Sprites', lSpr); T(g, 'Style', '8-Bit Pop');
      } else {
        lArmor = wpick(leg.R, [['Bolted Plates', 1], ['Hazard Bay', 1], ['Reactor Vents', 1]]);
        lBearings = wpick(leg.R, [['Chrome Spheres', 1], ['Core Cells', 1], ['Hex Bolts', 1]]);
        lCore = wpick(leg.R, [['Tungsten Gold', 1], ['Cryo Cyan', 1], ['Crimson Fuel', 1]]);
        T(g, 'Core', lCore); T(g, 'Armor', lArmor); T(g, 'Bearings', lBearings); T(g, 'Chassis', 'Mecha-Steel');
      }

      const B = BSET[setK];
      let key = B.key, amb = B.amb, TE = TEAS[teaK], ST = STRAWS[strawK];
      let ink = hx('#1a1220');
      let pearlPal = pearlK === 'Golden Pearls' ? PEARL_GOLD : PEARL_DARK;
      const CT = 10, CB = 46, LV0 = 15, TB = 39;
      const wAt = y => 14.5 - 3.3 * (y - CT) / (CB - CT);

      // Theme overrides for Legendaries
      let nebA = hx('#7a44c8'), nebB = hx('#f8c454'), arcBgA = hx('#ffd0b8'), arcBgB = hx('#a6e4cc');
      let gunPal = pal('#0c101a #161d2c #263146 #40506e #7288ac #d8e6f8');
      let tungRim = hx('#fff4d4');
      let coreAcc = hx('#ffb834');
      if (leg) {
        if (leg.id === 0) {
          // Cosmic Galaxy
          ink = hx('#0c0e24');
          key = hx('#ffe8a4'); amb = hx('#18163a');
          if (lNeb === 'Teal & Rose') { nebA = hx('#249aa8'); nebB = hx('#f46ca4'); TE = pal('#10263a #1c4e64 #308294 #8886b8 #f4a4c8'); ST = pal('#1c5a74 #3896b4 #74d4e8 #d2f8ff'); }
          else if (lNeb === 'Indigo & Coral') { nebA = hx('#3646b4'); nebB = hx('#ff7c5c'); TE = pal('#141840 #283078 #484ca8 #9e6896 #ff9e7c'); ST = pal('#6e2c48 #b84e60 #f48674 #ffd0b8'); }
          else { nebA = hx('#6e36b4'); nebB = hx('#f8c448'); TE = pal('#181038 #341e6a #5c349c #a45cb0 #f8d27c'); ST = pal('#442474 #7842b4 #b47ce8 #ecd2ff'); }
          pearlPal = pal('#3a2658 #6a468c #a474c4 #e4b4f0 #fff6ff');
        } else if (leg.id === 1) {
          // Pixel Arcade
          ink = hx('#281838');
          key = hx('#fff8e0'); amb = hx('#422e58');
          if (lTheme === 'Berry & Lemon') { arcBgA = hx('#ffb8d0'); arcBgB = hx('#fff0a8'); TE = pal('#7e2854 #c44478 #f076a0 #ffa8c4 #ffe0ec'); ST = pal('#8e6a14 #dca828 #fae058 #fff8a8'); }
          else if (lTheme === 'Sky & Lavender') { arcBgA = hx('#a8dcff'); arcBgB = hx('#d8c0ff'); TE = pal('#3a4088 #6470c4 #92a0ea #bcc8fa #e8ecff'); ST = pal('#7e2e6c #c4529e #f288c4 #ffd0e8'); }
          else { arcBgA = hx('#ffd0b4'); arcBgB = hx('#a8e6c8'); TE = pal('#8e4a38 #d0785a #f6a482 #ffc8aa #ffead8'); ST = pal('#226854 #3ca684 #70d4ae #bef4dc'); }
          pearlPal = pal('#381844 #682a6c #a24898 #da7ac0 #ffc8ec');
        } else {
          // Mecha Boba: Heavy Gunmetal Mecha-Steel with bolted armor slabs & bright tungsten rim light!
          ink = hx('#0a0e18');
          gunPal = pal('#0c101a #161d2c #263146 #425474 #7a92b8 #e2eefa');
          amb = hx('#141c2e');
          if (lCore === 'Cryo Cyan') {
            TE = pal('#0c283e #16547a #2496c4 #58dcff #d8fdff');
            coreAcc = hx('#48e4ff'); tungRim = hx('#e4f8ff'); key = hx('#ccf6ff');
          } else if (lCore === 'Crimson Fuel') {
            TE = pal('#3a0e12 #781c1a #c43628 #f46e48 #ffd0a0');
            coreAcc = hx('#ff5638'); tungRim = hx('#fff0d0'); key = hx('#ffe2b4');
          } else {
            TE = pal('#3e220c #7c4814 #c47e1e #f8bc3e #fff4b4');
            coreAcc = hx('#ffb830'); tungRim = hx('#fff6d8'); key = hx('#ffedb8');
          }
          // Heavy machined steel pipe straw
          ST = pal('#1c2434 #384862 #6e84a8 #f2f8ff');
          pearlPal = lBearings === 'Core Cells'
            ? pal('#101522 #242e44 #425474 #ffb830 #fff8d0')
            : pal('#141a28 #2c3850 #586c8e #9eb4d4 #ffffff');
          if (lBearings === 'Core Cells' && lCore === 'Cryo Cyan') pearlPal = pal('#101828 #22324c #385880 #48e4ff #e6feff');
          if (lBearings === 'Core Cells' && lCore === 'Crimson Fuel') pearlPal = pal('#18101a #321c24 #582c32 #ff5638 #ffe8c8');
        }
      }

      // ---- 1. Static background (precomputed once in make()) ----
      const bg = K.layer(n);
      let winDrops = [];
      let starPos = [];
      if (!leg) {
        for (let y = 0; y < TB; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = B.wall[y < 4 ? 1 : 2];
        if (setK === 'Warm Café') {
          for (let y = 26; y < TB; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y === 26 ? B.wall[3] : x % 5 === 0 ? B.wall[0] : B.wall[1];
          for (let x = 0; x < n; x++) { bg.d[12 * n + x] = B.wall[3]; bg.d[13 * n + x] = B.wall[0]; }
          for (let x = 2; x < n - 3; x += R.int(5, 8)) {
            const h = R.int(3, 6), c = R.pick([hx('#7a5a4a'), hx('#5a6a5a'), hx('#8a6a3a'), hx('#6a5070')]);
            for (let y = 12 - h; y < 12; y++) for (let q = 0; q < 3; q++) put(bg, x + q, y, mix(c, B.wall[1], 0.35 + (q === 0 ? -0.15 : 0)));
          }
          K.glow(bg, 2, 4, 26, key, 4, 0.22);
        } else if (setK === 'Rainy Window') {
          K.bands(bg, 0, 30, pal('#7ca6d2 #98bce0 #b8d2ea #d8e6f0'));
          for (let x = 0; x < n;) {
            const w = R.int(6, 11), h = R.int(8, 16), c = R.pick([hx('#c4a48e'), hx('#a2b0c2'), hx('#d0bc9e'), hx('#b49ca6')]);
            for (let y = 30 - h; y < 30; y++) for (let q = 0; q < w; q++) put(bg, x + q, y, (y - (30 - h)) % 4 === 2 && q % 3 === 1 ? mix(c, hx('#566688'), 0.3) : c);
            x += w;
          }
          for (let y = 0; y < TB; y++) for (let x = 0; x < n; x++) if (y >= 30 || x < 2 || x > n - 3 || x === 25 || y < 2) bg.d[y * n + x] = y >= 30 ? B.wall[y === 30 ? 3 : 1] : B.wall[2];
          for (let k = 0; k < 8; k++) winDrops.push({ x: 4 + ((k * 7 + seed) % 42), ph: k * 0.37 });
        } else if (setK === 'Night Shop') {
          for (let k = 0; k < 7; k++) {
            const x = R.range(0, n), y = R.range(3, 30), r = R.range(2.5, 4.5), c = R.pick([hx('#ffb070'), hx('#ff7aa8'), hx('#7ac0ff')]);
            K.ell(bg, x, y, r, r, (xx, yy, nx, ny) => mix(bg.d[yy * n + xx], c, nx * nx + ny * ny > 0.55 ? 0.35 : 0.5));
          }
        } else {
          // Mint Bar tiled wall + cute potted plant on left
          for (let y = 0; y < TB; y++) for (let x = 0; x < n; x++) {
            const gx = x % 6 === 0, gy = y % 6 === 0;
            bg.d[y * n + x] = (gx || gy) ? B.wall[1] : ((x / 6 | 0) + (y / 6 | 0)) & 1 ? B.wall[2] : B.wall[3];
          }
          // Potted succulent on counter left
          rect(bg, 3, 33, 6, 6, hx('#b85c38')); rect(bg, 2, 32, 8, 2, hx('#d6784e'));
          K.ell(bg, 6, 30, 3.2, 2.5, hx('#488848')); put(bg, 5, 29, hx('#7cc068'));
        }
        for (let y = TB; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y === TB ? B.table[4] : y === TB + 1 ? B.table[3] : y > 46 ? B.table[1] : B.table[2];
        for (let y = CB - 1; y < CB + 3; y++) for (let x = cx - 9; x < cx + 20; x++) {
          if (x < 0 || x >= n) continue;
          const i = y * n + x, dx = (x - cx - 5) / 14, dy = (y - CB - 0.5) / 2.2;
          if (dx * dx + dy * dy < 1) bg.d[i] = x > cx + 11 ? mix(bg.d[i], TE[3], 0.22) : mix(bg.d[i], amb, 0.45);
        }
      } else if (leg.id === 0) {
        // Cosmic Galaxy starfield + crescent/aurora
        K.bands(bg, 0, n, pal('#090b1c #10142e #181c42 #222252 #14122c'));
        if (lSky === 'Aurora') {
          for (let x = 0; x < n; x++) {
            const ay = 10 + Math.round(Math.sin(x * 0.16) * 4);
            for (let dy = -3; dy <= 3; dy++) if (ay + dy >= 0 && ay + dy < n) bg.d[(ay + dy) * n + x] = mix(bg.d[(ay + dy) * n + x], dy < 0 ? nebA : nebB, 0.35 - Math.abs(dy) * 0.08);
          }
        } else if (lSky === 'Crescent') {
          K.ell(bg, 8, 9, 4.5, 4.5, hx('#fff2be'));
          K.ell(bg, 10, 8, 4.0, 4.0, hx('#10142e'));
        }
        K.glow(bg, cx, 28, 22, nebA, 4, 0.32);
        // Floating cosmic pedestal ring under cup
        K.ell(bg, cx, CB + 1, 14, 2.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.55 ? nebB : mix(nebA, amb, 0.4));
        for (let k = 0; k < 20; k++) starPos.push({ x: Math.floor(K.hash(k, 1, seed) * n), y: Math.floor(K.hash(k, 2, seed) * 46), ph: k * 0.6 });
      } else if (leg.id === 1) {
        // Pixel Arcade pop-art diagonal stripe & checkerboard floor!
        for (let y = 0; y < TB; y++) for (let x = 0; x < n; x++) {
          const band = (((x + y) >> 3) & 1) === 0;
          bg.d[y * n + x] = band ? arcBgA : arcBgB;
        }
        for (let y = TB; y < n; y++) for (let x = 0; x < n; x++) {
          const chk = ((((x >> 2) + ((y - TB) >> 2)) & 1) === 0);
          bg.d[y * n + x] = y === TB ? ink : (chk ? hx('#fff4f8') : hx('#c8b0e4'));
        }
        // Soft pixel shadow under cup
        K.ell(bg, cx + 1, CB + 1, 13, 2.2, hx('#7e629c'));
      } else {
        // Mecha Boba: Heavy bolted gunmetal armor bulkhead with chamfered slabs & tungsten rim lighting!
        for (let y = 0; y < TB; y++) for (let x = 0; x < n; x++) {
          const sx = x % 17, sy = y % 13;
          const seam = sx === 0 || sy === 0;
          const chamfTop = sy === 1 && sx > 0 && sx < 16;
          const chamfLeft = sx === 1 && sy > 0 && sy < 12;
          const chamfSh = sx === 16 || sy === 12;
          let c = seam ? gunPal[0] : chamfTop || chamfLeft ? gunPal[4] : chamfSh ? gunPal[1] : ((x / 17 | 0) + (y / 13 | 0)) & 1 ? gunPal[2] : gunPal[3];
          // Chamfered corner notches at slab intersections
          if ((sx === 1 || sx === 16) && (sy === 1 || sy === 12)) c = gunPal[0];
          bg.d[y * n + x] = c;
        }
        // Crisp 2x2 bolted steel rivets at bulkhead corners
        for (const rx of [3, 14, 20, 31, 37, 47]) for (const ry of [3, 10, 16, 23, 29, 36]) {
          put(bg, rx, ry, tungRim); put(bg, rx + 1, ry, gunPal[4]);
          put(bg, rx, ry + 1, gunPal[1]); put(bg, rx + 1, ry + 1, gunPal[0]);
        }
        if (lArmor === 'Hazard Bay') {
          // Crisp industrial diagonal caution stripes along lower bay rail (y = 33..37)
          for (let y = 33; y < 38; y++) for (let x = 0; x < n; x++) {
            const diag = ((x + y) >> 2) & 1;
            bg.d[y * n + x] = (y === 33 || y === 37) ? gunPal[0] : diag ? coreAcc : gunPal[1];
          }
        } else if (lArmor === 'Reactor Vents') {
          // Armored louvered exhaust vents glowing with reactor heat on left & right walls
          for (const vx of [2, 39]) {
            rect(bg, vx, 7, 9, 20, gunPal[0]);
            for (let y = 8; y < 26; y += 3) {
              rect(bg, vx + 1, y, 7, 1, gunPal[4]);
              rect(bg, vx + 1, y + 1, 7, 1, coreAcc);
            }
          }
        }
        // Bright tungsten overhead spotlight grazing upper-left armor
        K.glow(bg, 6, 4, 28, tungRim, 4, 0.24);
        K.glow(bg, cx, 26, 20, coreAcc, 4, 0.18);
        // Heavy tread-plate gunmetal deck (y = TB..49)
        for (let y = TB; y < n; y++) for (let x = 0; x < n; x++) {
          const tread = ((x + y * 2) % 6 === 0) && y > TB + 2;
          bg.d[y * n + x] = y === TB ? tungRim : y === TB + 1 ? gunPal[4] : y === TB + 2 ? gunPal[0] : tread ? gunPal[3] : y > 46 ? gunPal[1] : gunPal[2];
        }
        K.ell(bg, cx + 3, CB + 1, 14.5, 2.5, (x, y) => mix(bg.d[y * n + x], gunPal[0], 0.55));
      }

      // ---- 2. PRECOMPUTE CUP BUFFERS (empty glass & filled tea) -> ZERO per-pixel Math.sin/mix in frame! ----
      const behind = c => mix(c, WHITE, 0.14);
      const cupEmpty = new Uint32Array(n * n);
      const cupLiquid = new Uint32Array(n * n);
      const cupOutline = [];
      const cupRows = []; // [y, x0, x1]
      const streaks = Array.from({ length: 6 }, (_, k) => ({
        nx: [-0.82, -0.45, -0.12, 0.25, 0.55, 0.85][k] + R.range(-0.06, 0.06),
        ph: R.range(0, TAU), len: R.range(14, 26), wd: R.range(0.8, 1.3),
      }));
      const hasSyrup = !leg && teaK === 'Brown Sugar';
      const hasMatchaLayer = !leg && teaK === 'Matcha';
      const hasBerryLayer = !leg && teaK === 'Strawberry';
      const hasFoam = !leg && topK === 'Cheese Foam';

      let prevX0 = -1, prevX1 = -1;
      for (let y = CT; y <= CB; y++) {
        const w = wAt(y), bot = y >= CB - 1;
        const x0 = Math.round(cx - w) + (bot ? 1 : 0);
        const x1 = Math.round(cx + w) - 1 - (bot ? 1 : 0);
        cupRows.push(y, x0, x1);
        // Continuous crisp 1-cell outline left & right of cup (connects diagonal taper steps)
        if (x0 - 1 >= 0) cupOutline.push(y * n + (x0 - 1), ink);
        if (prevX0 >= 0 && x0 > prevX0 && x0 - 2 >= 0) cupOutline.push(y * n + (x0 - 2), ink);
        if (x1 + 1 < n) cupOutline.push(y * n + (x1 + 1), ink);
        if (prevX1 >= 0 && x1 < prevX1 && x1 + 2 < n) cupOutline.push(y * n + (x1 + 2), ink);
        prevX0 = x0; prevX1 = x1;
        if (y === CB) for (let x = x0; x <= x1; x++) if (CB + 1 < n) cupOutline.push((CB + 1) * n + x, ink);

        for (let x = x0; x <= x1; x++) {
          const i = y * n + x, nx = (x + 0.5 - cx) / w;
          const edgeL = x === x0, edgeR = x === x1;
          const hiStreak = nx > -0.78 && nx < -0.56 && (y + 3) % 13 > 1;
          // Empty glass pixel
          let ce = behind(bg.d[i]);
          if (hiStreak) ce = mix(ce, WHITE, 0.52);
          if (edgeL) ce = mix(ce, WHITE, 0.55);
          else if (edgeR) ce = mix(ce, WHITE, 0.25);
          cupEmpty[i] = ce;

          // Filled liquid pixel
          let cl;
          if (leg && leg.id === 0) {
            // Dreamy swirled galactic nebula cloud inside crystal glass (dithered radial/swirl bands!)
            const fy = (y - (CT + 16)) / 15;
            const ang = Math.atan2(fy, nx), rad = Math.hypot(nx, fy);
            const cloud = Math.sin(rad * 3.8 - ang * 2 + seed * 0.1) * 0.5 + 0.5;
            const dither = ((x + y) & 1) === 0 ? 0.08 : -0.08;
            const v = cloud + (1 - clamp(rad, 0, 1)) * 0.35 + dither;
            cl = v > 0.92 ? TE[4] : v > 0.72 ? mix(nebB, TE[3], 0.4) : v > 0.48 ? TE[2] : v > 0.28 ? TE[1] : TE[0];
            if (K.hash(x, y, seed + 17) < 0.045) cl = hx('#fff8dc'); // sparkling starlight specks
          } else if (leg && leg.id === 1) {
            // Crisp retro pixel dithered milk tea!
            const dither = ((x + y) & 1) === 0;
            cl = nx < -0.5 ? TE[3] : nx > 0.45 ? (dither ? TE[1] : TE[2]) : TE[2];
            if (y > CB - 7 && dither) cl = TE[1];
          } else if (leg && leg.id === 2) {
            // Mecha Boba: armored gunmetal viewport with heavy bolted lower chassis & tungsten rim!
            const armorBand = y >= CB - 5;
            const sideArmor = x <= x0 + 2 || x >= x1 - 2;
            const gaugeTick = (x === x0 + 3 || x === x0 + 4) && (y % 4 === 0);
            if (armorBand) {
              const rivet = y === CB - 3 && (x === cx - 6 || x === cx || x === cx + 6);
              cl = y === CB - 5 ? tungRim : y === CB - 4 ? gunPal[0] : rivet ? coreAcc : (nx < -0.4 ? gunPal[4] : nx > 0.45 ? gunPal[1] : gunPal[2]);
            } else if (sideArmor) {
              const sideBolt = (y === 20 || y === 31) && (x === x0 + 1 || x === x1 - 1);
              cl = sideBolt ? coreAcc : x === x0 ? tungRim : x === x0 + 1 ? gunPal[4] : x === x1 ? gunPal[1] : gunPal[2];
            } else if (gaugeTick) {
              cl = tungRim;
            } else {
              // Pressurized glowing reactor coolant tea inside armored glass!
              const scan = ((x + y) & 1) === 0;
              cl = nx < -0.45 ? TE[3] : nx > 0.48 ? TE[1] : (y > CB - 12 && scan ? TE[1] : TE[2]);
            }
          } else {
            cl = nx < -0.58 ? TE[3] : nx > 0.52 ? TE[1] : TE[2];
            if (hasSyrup) {
              for (const st of streaks) {
                if (y < LV0 + st.len && Math.abs(x - (cx + st.nx * w + Math.sin(y * 0.22 + st.ph) * 1.2)) < st.wd) {
                  cl = y < LV0 + 4 ? hx('#582812') : mix(hx('#6a3418'), cl, 0.22 + Math.max(0, y - LV0) / st.len * 0.5);
                }
              }
            } else if (hasMatchaLayer && y > 31) {
              const k = clamp((y - 31) / 8, 0, 1);
              cl = mix(cl, hx('#f4ead6'), k * 0.65);
            } else if (hasBerryLayer && y > 33) {
              cl = mix(cl, hx('#c82a4c'), 0.45);
            } else if (!leg && teaK === 'Thai Tea' && y < LV0 + 5) {
              cl = mix(cl, hx('#fff0d2'), 0.4);
            }
          }
          if (leg && leg.id === 2) {
            if (edgeL) cl = tungRim;
            else if (edgeR) cl = gunPal[1];
            else if (hiStreak && y < CB - 5 && x > x0 + 2 && x < x1 - 2) cl = mix(cl, WHITE, 0.52);
            if (y === CB) cl = gunPal[1];
          } else {
            if (hiStreak) cl = mix(cl, WHITE, 0.42);
            if (edgeL) cl = mix(cl, WHITE, 0.45);
            else if (edgeR) cl = mix(cl, WHITE, 0.2);
            if (y === CB) cl = mix(cl, WHITE, 0.22);
          }
          cupLiquid[i] = cl;
          if (leg && leg.id === 2 && (x <= x0 + 2 || x >= x1 - 2)) {
            cupEmpty[i] = x === x0 ? tungRim : x === x0 + 1 ? gunPal[4] : x === x1 ? gunPal[1] : gunPal[2];
          }
        }
      }

      // ---- 3. PRECOMPUTE LID / FILM / DOME PIXELS ----
      const lidL = K.layer(n);
      if (leg && leg.id === 2) {
        // Heavy bolted chamfered gunmetal Mecha-Steel top collar with tungsten rim & rivets!
        K.ell(lidL, cx, CT + 1, 15.5, 3.2, (x, y, nx, ny) => nx < 0 ? gunPal[3] : gunPal[1]);
        K.ell(lidL, cx, CT, 15.5, 3.0, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny;
          if (r > 0.64) return nx < -0.15 ? tungRim : ny < 0 ? gunPal[4] : gunPal[2];
          if (r > 0.45) return gunPal[1];
          return (Math.abs(nx) < 0.15 && Math.abs(ny) < 0.4) ? coreAcc : gunPal[3];
        });
        put(lidL, cx - 10, CT, coreAcc); put(lidL, cx + 10, CT, coreAcc);
      } else if (!leg && topK === 'Dome Lid') {
        // Clear dome lid + whipped cream swirl peak!
        K.ell(lidL, cx, CT - 1, 14.5, 5.5, (x, y, nx, ny) => {
          if (ny > 0.35) return 0;
          const r = nx * nx + ny * ny;
          if (r > 0.78) return nx < 0 ? hx('#f6f8fc') : hx('#b4c0d0');
          // Creamy whipped swirl inside dome
          const sw = (nx * 1.45) ** 2 + ((ny + 0.1) * 1.5) ** 2;
          if (sw < 0.72) return ny < -0.35 ? hx('#fffef8') : hx('#f4eadc');
          return mix(bg.d[y * n + x], WHITE, 0.38);
        });
        // Little berry/cherry on top of cream
        rect(lidL, cx - 1, CT - 6, 3, 2, hx('#d83244'));
        put(lidL, cx - 1, CT - 6, hx('#ff949c'));
      } else {
        // Crisp sealed film with cute printed rim pattern
        K.ell(lidL, cx, CT, 15, 2.8, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny;
          if (r > 0.72) return ny < 0 ? mix(behind(bg.d[y * n + x]), WHITE, 0.55) : mix(TE[4], WHITE, 0.55);
          if (leg && leg.id === 0) return r < 0.35 ? nebB : mix(nebA, WHITE, 0.45);
          if (Math.abs(ny) < 0.25 && ((x + 2) % 5 === 0)) return mix(ST[2], WHITE, 0.35); // cute film print dots
          return nx < -0.2 && ny < 0.2 ? mix(TE[4], WHITE, 0.55) : mix(TE[3], WHITE, 0.42);
        });
      }
      const lidOutL = K.layer(n);
      K.commit(lidOutL, lidL, ink);
      const lidPx = packLayer(lidOutL, n);

      // ---- 4. PRECOMPUTE STRAW CELLS (no mix() per frame!) ----
      const s0 = [cx - 3 * lean, CB - 4], s1 = [cx + 12 * lean, -5];
      const SL = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]);
      const su = [(s1[0] - s0[0]) / SL, (s1[1] - s0[1]) / SL], SW = 2.6;
      const filmA = (CT - s0[1]) / su[1];
      const strawBelow = []; // [idx, y, a, cEmpty, cTea, cFillTea]
      const strawAbove = []; // [idx, a, cNorm, cFill]
      const isStriped = (!leg && strawK === 'Striped') || (leg && leg.id === 1);

      for (let y = 0; y < CB; y++) for (let x = 0; x < n; x++) {
        const rx = x + 0.5 - s0[0], ry = y + 0.5 - s0[1];
        const a = rx * su[0] + ry * su[1], p = (rx * -su[1] + ry * su[0]) * lean;
        if (a < 0 || a > SL || Math.abs(p) > SW + 0.8) continue;
        const i = y * n + x;
        const isOut = Math.abs(p) > SW;
        if (isOut) {
          if (a >= filmA) strawAbove.push(i, a, ink, ink);
          continue;
        }
        const edge = Math.abs(p) > SW - 0.9;
        const stripe = isStriped && ((Math.floor(a * 0.55) & 1) === 0);
        const mechaFlange = leg && leg.id === 2 && (Math.floor(a) % 8 === 0);
        let cNorm = mechaFlange ? tungRim : edge ? (p < 0 ? (leg && leg.id === 2 ? tungRim : ST[3]) : ST[0]) : stripe ? hx('#fff6f8') : (p < -0.4 ? ST[2] : ST[1]);
        const cFill = edge ? cNorm : (leg && leg.id === 2 ? coreAcc : mix(TE[2], ST[1], 0.3));
        if (a < filmA) {
          // Cleaner non-muddy straw-in-tea tint!
          const cTea = mix(cNorm, TE[3], 0.38);
          const cFillTea = mix(TE[1], ST[1], 0.25);
          const cEmpty = mix(cNorm, cupEmpty[i] || bg.d[i], 0.22);
          strawBelow.push(i, y, a, cEmpty, cTea, cFillTea);
        } else {
          strawAbove.push(i, a, cNorm, cFill);
        }
      }

      // ---- 5. PRECOMPUTE PEARL & ICE SPRITES (flat arrays, zero mix() in frame!) ----
      const mkPearlArr = (pat, dimCol) => {
        const off = pat.length === 4 ? 2 : 2.5;
        const map = { a: pearlPal[3], h: pearlPal[4], b: pearlPal[2], c: pearlPal[1], d: pearlPal[0] };
        const out = [];
        for (let py = 0; py < pat.length; py++) for (let px = 0; px < pat.length; px++) {
          const ch = pat[py][px]; if (ch === '.') continue;
          const col = dimCol ? mix(map[ch], dimCol, 0.36) : map[ch];
          out.push(Math.round(px - off), Math.round(py - off), col);
        }
        return out;
      };
      const P5 = (leg && leg.id === 1 && lSpr === 'Hearts')
        ? ['.a.a.', 'ahbab', 'abbbc', '.bcd.', '..d..']
        : (leg && leg.id === 2 && lBearings === 'Hex Bolts')
          ? ['.aaa.', 'ahbba', 'abbbc', 'cbbcd', '.ddd.']
          : (leg && leg.id === 2 && lBearings === 'Core Cells')
            ? ['.ccb.', 'cbhab', 'bahab', 'cbbcd', '.ddd.']
            : ['.aab.', 'ahbbb', 'abbbc', 'bbbcd', '.ccd.'];
      const P4 = ['.ab.', 'ahbc', 'abcd', '.cd.'];
      const pNear = mkPearlArr(P5, 0);
      const pBack = mkPearlArr(P5, TE[2]);
      const pSmall = mkPearlArr(P4, 0);
      const pSmallDim = mkPearlArr(P4, TE[2]);
      // Optional jelly cube sprite
      const jellyArr = [];
      const jPal = pal('#c8d8e0 #e6f2f6 #ffffff');
      for (let py = -1; py <= 2; py++) for (let px = -1; px <= 2; px++) {
        jellyArr.push(px, py, (py === -1 || px === -1) ? jPal[2] : (py === 2 || px === 2) ? jPal[0] : jPal[1]);
      }
      // Ice cube / Mecha cryo-block sprite bobbing near tea line
      const iceArr = [];
      const iLit = leg && leg.id === 2 ? tungRim : mix(TE[4], WHITE, 0.65);
      const iMid = leg && leg.id === 2 ? gunPal[3] : mix(TE[3], WHITE, 0.42);
      const iSh = leg && leg.id === 2 ? gunPal[1] : mix(TE[2], WHITE, 0.25);
      for (let py = -2; py <= 2; py++) for (let px = -2; px <= 2; px++) {
        if (Math.abs(px) === 2 && Math.abs(py) === 2) continue;
        const coreCenter = leg && leg.id === 2 && px === 0 && py === 0;
        iceArr.push(px, py, coreCenter ? coreAcc : (py === -2 || px === -2) ? iLit : (py === 2 || px === 2) ? iSh : iMid);
      }

      // Pearls layout
      const heap = [];
      const rows = (pearlK === 'Extra Boba' || (leg && leg.id === 0)) ? 3 : 2;
      for (let r = 0; r < rows; r++) {
        const y = (leg && leg.id === 2 ? CB - 8 : CB - 3) - r * 4, w = wAt(y) - (leg && leg.id === 2 ? 4.5 : 3);
        for (let x = cx - w + (r & 1) * 2.5 + R.range(-0.4, 0.4); x < cx + w - 1; x += 5 + R.range(-0.2, 0.4)) {
          heap.push({ x: Math.round(x), y: Math.round(y + R.int(0, 1)), jelly: !leg && pearlK === 'Boba & Jelly' && ((heap.length % 3) === 1), ring: leg && leg.id === 0 && lOrb === 'Ringed Moons' && ((heap.length % 3) === 0) });
        }
      }
      const swirlN = pearlK === 'Extra Boba' ? 8 : 6;
      const swirl = Array.from({ length: swirlN }, () => ({
        A: R.range(3, 8.5), ph: R.range(0, TAU), w: R.range(0.4, 0.75) * (R.bool(0.5) ? 1 : -1),
        yc: R.range(24, CB - 7 - rows * 3), B: R.range(1.5, 3.8), ps: R.range(0, TAU), pw: R.range(0.18, 0.35),
      }));
      const drips = Array.from({ length: 8 }, (_, k) => {
        const y = R.int(LV0 + 3, CB - 6), w = wAt(y);
        return { x: Math.round(cx - w + 2 + (k + R.range(0.1, 0.9)) / 8 * (2 * w - 5)), y, h: 3 };
      });

      // Interaction & sip state (zero R calls in frame!)
      let sips = [], level = LV0, target = LV0, eaten = 0, nextSip = nextSip0, refill = -1;
      let stirAng = 0, stirEnergy = 0, slosh = 0, sloshV = 0, prevDragX = null;
      let bubbles = [];
      const foamTop = hasFoam ? hx('#fffdf8') : TE[4];
      const foamMid = hasFoam ? hx('#f2e8d8') : TE[3];
      const foamDust = teaK === 'Matcha' ? hx('#588c3c') : hx('#784c30');

      const triggerSip = t => {
        if (sips.length && t - sips[sips.length - 1] < 0.7) return;
        sips.push(t);
        target = Math.min(target + 1.8, 29);
        eaten = Math.min(Math.max(0, heap.length - 3), eaten + 1);
        sloshV += 4.5 * lean;
        for (let k = 0; k < 4; k++) bubbles.push({ x: cx + (k - 1.5) * 3, y: Math.round(level) + 4, t0: t + k * 0.08 });
      };

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) { void tp; triggerSip(t); }

        // Hold & drag -> stir vortex + slosh tea + fizz bubbles!
        if (g.input.down && g.input.inside) {
          const ix = g.input.x * n;
          const dx = prevDragX !== null ? (ix - prevDragX) : (ix < cx ? -1.8 : 1.8);
          prevDragX = ix;
          stirEnergy = clamp(stirEnergy + dt * 5, 0, 1);
          sloshV = clamp(sloshV + dx * 0.9, -6, 6);
          if (bubbles.length < 14) bubbles.push({ x: clamp(Math.round(ix), cx - 10, cx + 10), y: CB - 8, t0: t });
        } else {
          prevDragX = null;
          stirEnergy *= Math.pow(0.18, dt);
        }
        stirAng += (0.8 + stirEnergy * 6.5) * dt;
        sloshV += -slosh * 18 * dt;
        sloshV *= Math.pow(0.08, dt);
        slosh = clamp(slosh + sloshV * dt, -2.5, 2.5);

        if (t > nextSip) { triggerSip(t); nextSip = t + 6.5 + K.hash(Math.floor(t), 3, seed) * 4.5; }
        if (target >= 27 && refill < 0) refill = t + 2.2;
        if (refill > 0 && t > refill) { target = LV0; eaten = 0; refill = -1; }
        level += clamp(target - level, -dt * 5, dt * 1.8);
        const LV = Math.round(level);
        sips = sips.filter(s => t - s < 2.6);

        // ---- Fast Render ----
        d.set(bg.d);

        // Animated background accents
        if (winDrops.length) {
          const rc = hx('#e4f2ff');
          for (const rd of winDrops) {
            const ry = 3 + Math.floor(frac(t * 0.45 + rd.ph) * 25);
            if (rd.x !== 25) d[ry * n + rd.x] = rc;
          }
        }
        if (leg && leg.id === 0) {
          for (let k = 0; k < starPos.length; k++) {
            const st = starPos[k];
            if (Math.sin(t * 3 + st.ph) > 0.25) d[st.y * n + st.x] = (k % 3 === 0) ? nebB : hx('#fff8ec');
          }
        } else if (leg && leg.id === 1) {
          // Floating retro hearts / stars in corners
          const sc = hx('#fff8e6'), ac = ST[2];
          for (let k = 0; k < 4; k++) {
            const sx = k < 2 ? 5 + (k * 3) : 41 + ((k - 2) * 3);
            const sy = 8 + k * 6 + Math.round(Math.sin(t * 2.5 + k * 1.4) * 2);
            put(g, sx, sy, sc); put(g, sx - 1, sy, ac); put(g, sx + 1, sy, ac); put(g, sx, sy - 1, ac); put(g, sx, sy + 1, ac);
          }
        } else if (leg && leg.id === 2) {
          // Mecha Boba: blinking bulkhead telemetry LEDs & hot tungsten weld-sparks!
          const blinkOn = Math.sin(t * 4.2) > 0.1;
          put(g, 5, 5, blinkOn ? coreAcc : gunPal[0]); put(g, 6, 5, blinkOn ? tungRim : gunPal[1]);
          put(g, 43, 5, !blinkOn ? coreAcc : gunPal[0]); put(g, 44, 5, !blinkOn ? tungRim : gunPal[1]);
          for (let k = 0; k < 6; k++) {
            const mx = Math.round(frac(k * 0.19 + Math.sin(t * 0.9 + k) * 0.05) * n);
            const my = Math.round(frac(k * 0.27 - t * 0.09) * TB);
            if (mx >= 0 && mx < n && my >= 0 && my < n) d[my * n + mx] = (k & 1) ? tungRim : coreAcc;
          }
        }

        // Fast cup body copy (precomputed cupEmpty & cupLiquid with dynamic slosh meniscus!)
        for (let r = 0; r < cupRows.length; r += 3) {
          const y = cupRows[r], x0 = cupRows[r + 1], x1 = cupRows[r + 2], rowBase = y * n;
          for (let x = x0; x <= x1; x++) {
            const i = rowBase + x;
            const lvX = LV + Math.round(slosh * (x - cx) / 13);
            if (y < lvX) d[i] = cupEmpty[i];
            else if (y === lvX) d[i] = (leg && leg.id === 2 && (x <= x0 + 2 || x >= x1 - 2)) ? cupLiquid[i] : (x < cx + 5 ? foamTop : foamMid);
            else if (hasFoam && y < lvX + 4) d[i] = (y === lvX + 1 && ((x + seed) % 5 === 0)) ? foamDust : (y === lvX + 3 ? foamMid : foamTop);
            else d[i] = cupLiquid[i];
          }
        }
        blitPacked(d, cupOutline);

        // Bobbing ice cubes (or armored cryo-blocks on Mecha Boba) right at fluid surface
        const iceY = LV + 2 + Math.round(Math.sin(t * 2.2) * 0.6);
        if (LV < 27) {
          blitS(g, iceArr, cx - 5, iceY);
          blitS(g, iceArr, cx + 4, iceY + 1 + Math.round(Math.cos(t * 2.1) * 0.6));
        }

        // Swirling pearls behind straw
        const swList = [];
        for (let k = 0; k < swirl.length; k++) {
          const p = swirl[k], a = p.ph + stirAng * p.w;
          const x = cx + Math.cos(a) * (leg && leg.id === 2 ? p.A * 0.78 : p.A);
          const minSwY = (leg && leg.id === 1) ? Math.max(LV + 4, 30) : LV + 4;
          const maxSwY = (leg && leg.id === 2) ? CB - 8 : CB - 3;
          const y = Math.min(maxSwY, Math.max(minSwY, p.yc + Math.sin(p.ps + t * p.pw + stirEnergy * 2) * p.B));
          const back = Math.sin(a) < 0;
          swList.push(x, y, back ? 1 : 0);
          if (back) blitS(g, pBack, x, y);
        }

        // Straw below film (precomputed colors!)
        const sipT = sips.length ? t - sips[sips.length - 1] : 9;
        const fillTo = sipT < 1.5 ? Math.min(SL, sipT * 36) : sipT < 2.3 ? SL * (1 - (sipT - 1.5) / 0.8) : 0;
        for (let k = 0; k < strawBelow.length; k += 6) {
          const idx = strawBelow[k], y = strawBelow[k + 1], a = strawBelow[k + 2];
          if (leg && leg.id === 2 && y >= CB - 5) continue;
          d[idx] = y <= LV ? strawBelow[k + 3] : (a < fillTo ? strawBelow[k + 5] : strawBelow[k + 4]);
        }

        // Pearls riding up straw (below film)
        if (sipT < 1.8) {
          for (let k = 0; k < 3; k++) {
            const a = sipT * 32 - k * 6;
            if (a < 1 || a >= filmA) continue;
            const px = s0[0] + su[0] * a + 0.5, py = s0[1] + su[1] * a + 0.5;
            if (leg && leg.id === 2 && py >= CB - 6) continue;
            blitS(g, py > LV ? pSmallDim : pSmall, px, py);
          }
        }

        // Heap pearls + front swirling pearls
        const heapEnd = heap.length - eaten;
        for (let k = 0; k < heapEnd; k++) {
          const hp = heap[k];
          blitS(g, hp.jelly ? jellyArr : pNear, hp.x, hp.y);
          if (hp.ring) {
            // Tiny golden planetary ring around cosmic orb!
            put(g, hp.x - 3, hp.y + 1, nebB); put(g, hp.x + 3, hp.y - 1, nebB);
          }
        }
        for (let k = 0; k < swList.length; k += 3) if (!swList[k + 2]) blitS(g, pNear, swList[k], swList[k + 1]);

        // Fizzing bubbles rising from tap/stir
        bubbles = bubbles.filter(b => t - b.t0 < 1.1);
        for (const b of bubbles) {
          const q = (t - b.t0) / 1.1;
          if (q < 0) continue;
          const by = Math.round(b.y - q * 16);
          if (by > LV && by < (leg && leg.id === 2 ? CB - 6 : CB - 1)) put(g, Math.round(b.x + Math.sin(q * 8) * 1.2), by, WHITE);
        }

        // Cute blinking Pixel Arcade face on cup!
        if (leg && leg.id === 1) {
          const fy = 23, blink = frac(t * 0.28) > 0.92, sipping = sipT < 1.4;
          if (blink) {
            rect(g, cx - 6, fy, 3, 1, ink); rect(g, cx + 4, fy, 3, 1, ink);
          } else {
            rect(g, cx - 6, fy - 1, 2, 2, ink); put(g, cx - 6, fy - 1, WHITE);
            if (lFace === 'Winky') { rect(g, cx + 4, fy, 3, 1, ink); }
            else { rect(g, cx + 5, fy - 1, 2, 2, ink); put(g, cx + 5, fy - 1, WHITE); }
          }
          // Rosy cheeks
          rect(g, cx - 8, fy + 1, 2, 1, hx('#ff789c')); rect(g, cx + 7, fy + 1, 2, 1, hx('#ff789c'));
          // Mouth: cute 'o' when sipping, happy smile otherwise!
          if (sipping) { rect(g, cx - 1, fy + 1, 2, 2, ink); }
          else { put(g, cx - 2, fy + 1, ink); put(g, cx - 1, fy + 2, ink); put(g, cx, fy + 2, ink); put(g, cx + 1, fy + 2, ink); put(g, cx + 2, fy + 1, ink); }
        }

        // Cold condensation drops sliding outside (lightweight!)
        if (!leg) {
          const slideK = Math.floor(t / 2.6), slide = drips[Math.floor(K.hash(slideK, 1, seed) * drips.length)], sT = (t / 2.6) - slideK;
          for (let k = 0; k < drips.length; k++) {
            const dr = drips[k];
            let y = dr.y;
            if (dr === slide) y = Math.round(dr.y + ease(sT) * 8);
            if (dr.y < LV + 2 || y > CB - 2) continue;
            put(g, dr.x, y, WHITE); put(g, dr.x, y + 1, mix(d[(y + 1) * n + dr.x], WHITE, 0.55));
            put(g, dr.x + 1, y + 1, mix(d[(y + 1) * n + dr.x + 1], WHITE, 0.35));
          }
        }

        // Precomputed sealed film / dome lid
        blitPacked(d, lidPx);

        // Straw above film & riding pearls
        for (let k = 0; k < strawAbove.length; k += 4) {
          const idx = strawAbove[k], a = strawAbove[k + 1];
          d[idx] = a < fillTo ? strawAbove[k + 3] : strawAbove[k + 2];
        }
        if (sipT < 1.8) {
          for (let k = 0; k < 3; k++) {
            const a = sipT * 32 - k * 6;
            if (a < filmA || a > SL) continue;
            const px = s0[0] + su[0] * a + 0.5, py = s0[1] + su[1] * a + 0.5;
            if (py >= -2) blitS(g, pSmall, px, py);
          }
        }
        // Rare Find bespoke additions (standard prints only, zero allocs)
        if (rf && rf.tier === 1) {
          // Rare · Gold Star Charm: gleaming golden star clip perched on the straw + shimmering gold sparkles in cup
          const ca = filmA + 4.5;
          const sx = Math.round(s0[0] + su[0] * ca + lean * 3), sy = Math.round(s0[1] + su[1] * ca);
          const gl = Math.sin(t * 4.5) > 0.15;
          const gCol = gl ? hx('#ffe878') : hx('#e8b434'), gHi = gl ? WHITE : hx('#fff4b4');
          put(g, sx, sy - 2, gHi); put(g, sx, sy + 2, gCol);
          put(g, sx - 2, sy, gCol); put(g, sx + 2, sy, gCol);
          rect(g, sx - 1, sy - 1, 3, 3, gCol);
          put(g, sx, sy, gHi);
          // 3 golden shimmer glints drifting among the boba
          for (let k = 0; k < 3; k++) {
            const gx = cx - 5 + k * 5 + Math.round(Math.sin(t * 1.8 + k * 2.1));
            const gy = Math.min(CB - 3, Math.max(LV + 5, 32 + k * 4));
            if (Math.sin(t * 5 + k * 2.3) > -0.1) put(g, gx, gy, k === 1 ? WHITE : hx('#ffe878'));
          }
        } else if (rf && rf.tier === 2) {
          // Secret · Counter Cat: tiny calico counter cat sitting right of the cup, blinking & swishing tail!
          const kx = 43, ky = 41;
          rect(g, kx - 2, ky + 4, 7, 1, mix(B.table[1], ink, 0.45)); // shadow
          // Plump sitting body
          rect(g, kx - 2, ky, 6, 4, hx('#fff5e6'));
          rect(g, kx + 1, ky + 1, 3, 2, hx('#e28640')); // calico patch
          // Head & ears
          rect(g, kx - 2, ky - 3, 5, 3, hx('#fff5e6'));
          put(g, kx - 2, ky - 4, hx('#e28640')); put(g, kx + 2, ky - 4, hx('#3a2824')); // calico ears
          // Blinking eyes & pink nose
          const blink = frac(t * 0.32) > 0.9;
          if (blink) { put(g, kx - 1, ky - 2, ink); put(g, kx + 1, ky - 2, ink); }
          else { put(g, kx - 1, ky - 2, ink); put(g, kx + 1, ky - 2, ink); put(g, kx - 1, ky - 3, hx('#fffaf2')); }
          put(g, kx, ky - 1, hx('#f494a4'));
          // Swishing curved tail on far right
          const sw = Math.sin(t * 3.4) > 0 ? 1 : 0;
          put(g, kx + 4, ky + 2, hx('#e28640'));
          put(g, kx + 5, ky + 1 - sw, hx('#e28640'));
          put(g, kx + 5 - sw, ky - sw, hx('#fff5e6'));
        }
      };
    },
  });
})();

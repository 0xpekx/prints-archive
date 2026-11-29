// Daily issue: from collections-replacements/lab/public/js/p82-night-sky.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Night Sky: cosy people out under the stars, as chunky pixel art (Daily issue lab). Two friends on a
// blanket watching a meteor shower, a lit tent in a dark meadow with a telescope outside, a campervan by a lake at dusk.
// Each scene has one warm light and a cool night round it, planned in steps so the dark stays calm.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Under the Stars' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect, line } = X;
  const TAU = Math.PI * 2, hx = K.hx;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pal = a => a.map(hx);
  const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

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

  // light adds: brighten a colour by a share of the light's colour
  const addL = (c, l, a) => {
    const r = (c & 255) + (l & 255) * a;
    const gr = ((c >> 8) & 255) + ((l >> 8) & 255) * a;
    const b = ((c >> 16) & 255) + ((l >> 16) & 255) * a;
    return (255 << 24 | (b > 255 ? 255 : b | 0) << 16 | (gr > 255 ? 255 : gr | 0) << 8 | (r > 255 ? 255 : r | 0)) >>> 0;
  };
  // fast stepped halo (rings toward col, strongest in the middle), squashed by sy
  function glow(g, cx, cy, r, col, steps = 4, a = 0.6, addOn = true, sy = 1) {
    if (a <= 0.005 || r <= 0) return;
    const { n, d } = g, r2 = r * r, invR = 1 / r, invSy = 1 / sy;
    const y0 = Math.max(0, Math.floor(cy - r * sy)), y1 = Math.min(n - 1, Math.ceil(cy + r * sy));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5 - cy) * invSy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 >= r2) continue;
        const v = 1 - Math.sqrt(d2) * invR;
        const k = Math.ceil(v * steps) / steps * a, i = row + x;
        d[i] = addOn ? addL(d[i], col, k) : mix(d[i], col, k);
      }
    }
  }
  // a vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1, span = Math.max(1, y1 - y0);
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / span * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      const row = y * n;
      for (let x = 0; x < n; x++) d[row + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  // stars keyed to their place; brighter ones are little crosses; they twinkle slowly
  function starfield(seed, count, w, h, keep) {
    const out = [];
    for (let k = 0; k < count * 3 && out.length < count; k++) {
      const x = K.hash(k, 1, seed) * w | 0, y = K.hash(k, 2, seed) * h | 0;
      if (keep && !keep(x, y)) continue;
      out.push({ x, y, b: K.hash(k, 3, seed), ph: K.hash(k, 4, seed) * TAU, on: K.hash(k, 5, seed) });
    }
    return out;
  }
  function drawStars(g, stars, t, C, vis = 1) {
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (s.on > vis) continue;
      const tw = Math.sin(t * 1.3 + s.ph) > 0.55;
      if (s.b > 0.9) {
        put(g, s.x, s.y, C[2]);
        const a = tw ? C[1] : C[0];
        put(g, s.x - 1, s.y, a); put(g, s.x + 1, s.y, a); put(g, s.x, s.y - 1, a); put(g, s.x, s.y + 1, a);
      } else if (s.b > 0.55) put(g, s.x, s.y, tw ? C[2] : C[1]);
      else put(g, s.x, s.y, tw ? C[1] : C[0]);
    }
  }
  function rimTop(L, col, a) {
    const { n, d } = L;
    for (let i = n * n - 1; i >= n; i--) if (d[i] && !d[i - n]) d[i] = mix(d[i], col, a);
  }
  function mirrorBuf(d, n) {
    for (let y = 0; y < n; y++) {
      const row = y * n;
      for (let x = 0; x < (n >> 1); x++) {
        const i = row + x, j = row + n - 1 - x, v = d[i];
        d[i] = d[j]; d[j] = v;
      }
    }
  }
  // Bake a layer with 4-neighbour ink outline into [idx, col, ...] for ultra-fast static blitting
  function bakeLayer(L, ink) {
    const { n, d } = L, out = [];
    for (let y = 0; y < n; y++) {
      const row = y * n;
      for (let x = 0; x < n; x++) {
        const i = row + x, c = d[i];
        if (c) out.push(i, c);
        else if (ink && ((x > 0 && d[i - 1]) || (x < n - 1 && d[i + 1]) || (y > 0 && d[i - n]) || (y < n - 1 && d[i + n]))) out.push(i, ink);
      }
    }
    return new Uint32Array(out);
  }
  function blitBaked(d, baked) {
    for (let i = 0; i < baked.length; i += 2) d[baked[i]] = baked[i + 1];
  }
  function blitBakedShift(d, n, baked, dy) {
    if (!dy) { blitBaked(d, baked); return; }
    for (let i = 0; i < baked.length; i += 2) {
      const idx = baked[i], y = (idx / n | 0) + dy, x = idx % n;
      if (y >= 0 && y < n) d[y * n + x] = baked[i + 1];
    }
  }
  // Soft rippling aurora curtains across the upper sky (zero #1afe49; calm boreal cyan/teal/violet)
  function drawAurora(g, t, H, cols, seed, x0 = 0, x1 = g.n) {
    const { n, d } = g;
    const hMax = Math.min(n - 1, H - 1);
    for (let x = Math.max(0, x0); x < Math.min(n, x1); x++) {
      const wave = Math.sin(x * 0.14 + t * 0.55 + seed) * 2.4 + Math.cos(x * 0.07 - t * 0.35) * 1.8;
      const base = Math.round(H * 0.48 + wave), topY = Math.max(1, base - 9 - Math.round(Math.sin(x * 0.11 + t * 0.7) * 2));
      const rib = 0.55 + 0.45 * Math.sin(x * 0.27 - t * 0.9 + seed);
      if (rib < 0.25) continue;
      for (let y = topY; y <= Math.min(hMax, base); y++) {
        const u = (y - topY) / Math.max(1, base - topY);
        const col = u > 0.65 ? cols[0] : u > 0.3 ? cols[1] : cols[2];
        const a = rib * (u > 0.65 ? 0.36 : u > 0.3 ? 0.28 : 0.16) * (1 - Math.abs(u - 0.65) * 0.7);
        const i = y * n + x;
        d[i] = addL(d[i], col, a);
      }
    }
  }

  // ================================================================ 1. METEOR SHOWER
  const MS_SKIES = {
    Clear: ['#05081a', '#080d26', '#0d1434', '#131a40', '#1b214c', '#262858', '#363670'],
    'Milky Way': ['#05071a', '#090c28', '#0f1336', '#161942', '#1f204e', '#2b285a', '#3c3672'],
    Afterglow: ['#060a1e', '#0b1230', '#121b44', '#1b2756', '#2b3262', '#45386a', '#644872'],
    Aurora: ['#040a18', '#071226', '#0b1b34', '#112542', '#19314e', '#233f5a', '#304e68'],
  };
  const BLANKETS = {
    Teal: ['#0f1f24', '#1a3238', '#24444a', '#3a5e64'],
    Plum: ['#1e1226', '#2e1e38', '#3e2c4a', '#584462'],
    Rust: ['#26120e', '#3a1e18', '#4e2c22', '#6a4234'],
    Tartan: ['#12182c', '#1c2644', '#28365c', '#42527c'],
  };
  const JUMPERS_LIGHT = [['#7a5a20', '#c49c3a', '#e6c868'], ['#6a6250', '#bcb094', '#e2d8bc'], ['#2a5a48', '#58a882', '#8ad2aa']];
  const JUMPERS_MID = [['#5e2620', '#a84a34', '#d07456'], ['#243e62', '#4a72a4', '#7aa0d0'], ['#4a2e5a', '#7c5296', '#a882c0']];
  const HAIRS = [['#2a1c18', '#4a3024', '#6a4630'], ['#4a2414', '#7e4020', '#a8602e'], ['#5a4a30', '#8e7448', '#b49a62'], ['#141420', '#24242e', '#3a3a4a']];
  const HATS = [['#5a1e24', '#9a3036', '#c45048'], ['#6a5418', '#a88a2a', '#d0b048'], ['#1a3c4c', '#2a6070', '#4a8a98']];
  const LEGS = [['#22304e', '#34487a', '#5470a4'], ['#30282a', '#4e4240', '#6e5e56'], ['#26303a', '#3c4a56', '#5a6a76']];
  const MET_COLS = [
    pal(['#ffffff', '#e4ecff', '#a8bcf4', '#6878c4']),
    pal(['#ffffff', '#fff0c8', '#f0c070', '#a8704a']),
    pal(['#ffffff', '#dcfff0', '#88dcc4', '#3e8a90']),
  ];

  add({
    name: 'Meteor Shower', countTraits: ["Lantern","Moon","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the sky to launch a Wish Bolide with a starburst, tap the hill to puff warm mug steam, or hold and drag to paint a glowing stardust comet while the watcher points along.',
    recipe: 'Two friends lying on a blanket on a hilltop at night watching meteors streak across the sky above a distant valley, lighthouse cove, alpine ridge, or pine clearing. Tap the sky to launch a wish bolide or hold and drag to paint a stardust trail that the watcher tracks.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Meteor Shower', ['Copper Arcfall', 'Astral Observatory', 'Exo-Dome Skyfall']);

      // Unconditional standard draws so R is never shifted by leg
      const skyName = wchoose(R, g, 'Clear', [['Clear', 38], ['Milky Way', 28], ['Afterglow', 20], ['Aurora', 14]]);
      const viewName = wchoose(R, g, 'Spire Village', [['Spire Village', 36], ['Harbour Cove', 28], ['Alpine Ridge', 22], ['Pine Clearing', 14]]);
      const blName = wchoose(R, g, 'Teal', [['Teal', 32], ['Plum', 26], ['Rust', 24], ['Tartan', 18]]);
      const showerName = wchoose(R, g, 'Steady', [['Steady', 48], ['Radiant Burst', 30], ['Bolide Night', 14], ['Comet Pass', 8]]);
      const H0 = g.home ? 26 : R.int(24, 27);
      const flip0 = g.home ? (R(), false) : R.bool();
      const vxOff = g.home ? (R(), 0) : R.range(-3, 3);
      const Wa = g.home ? 31 : R.int(30, 32), Db = 18, ox = g.home ? 3 : R.int(2, 4), oy = g.home ? 47 : R.int(46, 48);
      const a0 = g.home ? 8 : R.int(7, 9), a1 = a0 + (g.home ? 13 : R.int(12, 14));
      const people = [0, 1].map(k => ({
        point: k === 0, a: k ? a1 : a0, knees: k === 0 && R.bool(0.5),
        jump: R.pick(k ? JUMPERS_MID : JUMPERS_LIGHT), hair: R.pick(HAIRS),
        hat: R.bool(0.4) ? R.pick(HATS) : null, legs: pal(R.pick(LEGS)),
      }));
      if (g.home) {
        Object.assign(people[0], { jump: JUMPERS_LIGHT[0], hair: HAIRS[1], hat: null, knees: true });
        Object.assign(people[1], { jump: JUMPERS_MID[0], hair: HAIRS[0], hat: HATS[2] });
      }
      for (const p of people) { p.J = pal(p.jump); p.Hh = pal(p.hair); p.Ht = p.hat && pal(p.hat); }
      const flaskCol = R.pick([pal(['#5a1c22', '#9a3036', '#c85a50']), pal(['#1c4a3c', '#2e7058', '#4e9a78']), pal(['#2a3060', '#46509a', '#6a78c4'])]);
      const hasPet = g.home ? (R(), false) : R.bool(0.28);
      const petCol = R.pick([pal(['#4a3222', '#7a5438', '#a87c54']), pal(['#242430', '#444456', '#727288']), pal(['#784824', '#b8763a', '#e0a668'])]);
      const mwA = R.range(-0.6, 0.6), mwC = R.range(0.3, 0.55) * H0;
      const ph = R.range(0, 9), cph = R.range(0, 9);
      const rx0 = (g.home ? 0.12 : R.range(0.06, 0.94)) * n, ry0 = g.home ? -6 : R.range(-10, -3);
      const villSeed = R.int(1, 9999);

      // Geometry helpers shared by standard & legendaries
      const H = leg ? (leg.id === 1 ? 28 : leg.R.int(24, 27)) : H0;
      const crestY = H + 2;
      const flip = leg ? leg.R.bool() : flip0;
      const fl = x => (flip ? n - 1 - x : x);
      const vx = (flip ? 0.25 : 0.75) * n + (leg ? leg.R.range(-3, 3) : vxOff);
      const AX = 1, AY = -0.08, BX = 0.52, BY = -0.86, det = AX * BY - AY * BX;
      const toS = (a, b) => [ox + a * AX + b * BX, oy + a * AY + b * BY];
      const toB = (x, y) => { const dx = x - ox, dy = y - oy; return [(BY * dx - BX * dy) / det, (AX * dy - AY * dx) / det]; };
      const HEAD = Db - 2.6, SHO = Db - 5.6, HIP = Db - 11.2, FEET = 2.0;
      const segD = (px, py, ax, ay, bx, by) => {
        const vx1 = bx - ax, vy1 = by - ay, l = vx1 * vx1 + vy1 * vy1;
        const k = l ? clamp(((px - ax) * vx1 + (py - ay) * vy1) / l, 0, 1) : 0;
        return Math.hypot(px - ax - vx1 * k, py - ay - vy1 * k);
      };

      // Emit Edition FIRST
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---- Palette & Legendary transformation setup ----
      let SKY, BL, LAMP, RIM, INK, HILL, FAR, SC, metCols = MET_COLS;
      let legSub = {}, rf = { tier: 0, label: 'None', R: null }, moonEx = 'None', lantEx = 'Camp Mug Only';
      if (!leg) {
        rf = rareOf(g, 'Meteor Shower', 'Shooting Twin', 'Night Owl');
        const E = extraOf(g, 'Meteor Shower');
        moonEx = g.home ? 'Crescent' : E.pick(['Crescent', 'None', 'Half Moon', 'Harvest Glow', 'Ringed Halo']);
        lantEx = g.home ? 'Warm Brass' : E.pick(['Warm Brass', 'Paper Globe', 'Candle Jar', 'Camp Mug Only', 'String Lights']);
        T(g, 'Sky', skyName); T(g, 'View', viewName); T(g, 'Blanket', blName); T(g, 'Shower', showerName);
        T(g, 'Moon', moonEx); T(g, 'Lantern', lantEx); T(g, 'Rare Find', rf.label);
        SKY = pal(MS_SKIES[skyName]); BL = pal(BLANKETS[blName]);
        LAMP = pal(['#7a3a1e', '#c06a2a', '#f0a040', '#ffd27a']);
        RIM = hx('#a8b4ec'); INK = hx('#05060f');
        HILL = viewName === 'Alpine Ridge' ? pal(['#080c16', '#0e1624', '#162234', '#223246', '#34485c'])
          : pal(['#070b12', '#0a1018', '#0e1620', '#131d2a', '#1a2838']);
        FAR = pal(['#0c1022', '#11152a', '#171c36']);
        SC = [mix(SKY[3], WHITE, 0.18), mix(SKY[4], WHITE, 0.38), hx('#d8ddf6')];
      } else if (leg.id === 0) {
        // LEGENDARY 1: Copper Arcfall (Hammered metallic copper lit by crackling electric-cyan plasma arcs)
        const alloyName = leg.R.pick(['Burnished Copper', 'Cobalt Patina', 'Rose Smelt']);
        const horName = leg.R.pick(['Tesla Spires', 'Arc Foundry', 'Anvil Crater']);
        const hamName = leg.R.pick(['Dimpled Plate', 'Rivet Panels', 'Damascus Wave']);
        T(g, 'Alloy', alloyName); T(g, 'Horizon', horName); T(g, 'Hammer', hamName); T(g, 'Shower', showerName);
        legSub = { alloyName, horName, hamName, arcSeed: leg.R.int(1, 9999) };
        if (alloyName === 'Burnished Copper') {
          SKY = pal(['#120709', '#220e0f', '#381814', '#54261a', '#763a24', '#9c5634', '#c87e4e']);
          HILL = pal(['#180a0b', '#361812', '#64301e', '#a45630', '#e89658']);
          BL = pal(['#2c1410', '#5a281a', '#984c2c', '#df8c52']);
          LAMP = pal(['#144c68', '#2298c0', '#60ecff', '#e4ffff']);
          INK = hx('#0e0608'); RIM = hx('#76f2ff');
          legSub.arcC = pal(['#1a6484', '#2ebce0', '#7af4ff', '#eeffff']);
          legSub.emberC = pal(['#9a3818', '#dc6c2c', '#ffb258', '#fff0b0']);
          metCols = [
            pal(['#f4ffff', '#80f4ff', '#28b4dc', '#185c80']),
            pal(['#fff8e8', '#ffd07c', '#e47c38', '#983c1c']),
            pal(['#e8ffff', '#68e8f8', '#2494c4', '#16466c']),
          ];
        } else if (alloyName === 'Cobalt Patina') {
          SKY = pal(['#080e1a', '#101c2e', '#1a2d44', '#2c4258', '#4c5660', '#7c6252', '#b8845c']);
          HILL = pal(['#0e141e', '#202e3a', '#484844', '#8e5a38', '#e0985c']);
          BL = pal(['#142834', '#244a58', '#46747e', '#92c0be']);
          LAMP = pal(['#1a5488', '#30a4e8', '#78ecff', '#ecffff']);
          INK = hx('#060a14'); RIM = hx('#84f0ff');
          legSub.arcC = pal(['#2062a0', '#38b4f4', '#88f0ff', '#f0ffff']);
          legSub.emberC = pal(['#8c4420', '#cc7438', '#f8b468', '#fff0b8']);
          metCols = [
            pal(['#f4ffff', '#8cecff', '#34a4ee', '#1c5290']),
            pal(['#fff6e4', '#ffc878', '#dc783c', '#8c3c20']),
            pal(['#ecffff', '#7cf0ec', '#28a6b4', '#185468']),
          ];
        } else {
          SKY = pal(['#16070c', '#2a0e16', '#461822', '#68262e', '#8e3c3c', '#b85c4e', '#e28c68']);
          HILL = pal(['#1c080e', '#3c141c', '#6e282c', '#b25042', '#f0946a']);
          BL = pal(['#34101a', '#64202c', '#a44246', '#e88872']);
          LAMP = pal(['#105862', '#1eb4bc', '#66f8f0', '#ecffff']);
          INK = hx('#12050a'); RIM = hx('#74faf2');
          legSub.arcC = pal(['#166c74', '#28cbd0', '#7cfcf4', '#f0ffff']);
          legSub.emberC = pal(['#9c2c24', '#dc5c3c', '#ffaa64', '#ffecb4']);
          metCols = [
            pal(['#f2ffff', '#7cfcf4', '#24c0c8', '#146270']),
            pal(['#fff4e8', '#ffc488', '#e46c44', '#942c24']),
            pal(['#e8ffff', '#68e4fc', '#2498d0', '#184e7c']),
          ];
        }
        FAR = [HILL[0], HILL[1], HILL[2]];
        SC = [mix(SKY[5], RIM, 0.35), RIM, hx('#eeffff')];
      } else if (leg.id === 1) {
        // LEGENDARY 2: Astral Observatory (Antique brass astrolabe & celestial chart)
        const atlasName = leg.R.pick(['Midnight Brass', 'Verdigris Copper', 'Royal Crimson']);
        const chartName = leg.R.pick(['Armillary Rings', 'Zodiac Web', 'Lunar Orrery']);
        const horName = leg.R.pick(['Twin Domes', 'Sextant Arc', 'Cloud Pillars']);
        T(g, 'Atlas', atlasName); T(g, 'Chart', chartName); T(g, 'Horizon', horName); T(g, 'Shower', showerName);
        legSub = { atlasName, chartName, horName, astSeed: leg.R.int(1, 9999) };
        if (atlasName === 'Midnight Brass') {
          SKY = pal(['#050816', '#080e24', '#0d1636', '#13204a', '#1b2c5c', '#253a6e', '#344c80']);
          HILL = pal(['#12101a', '#201a24', '#382a28', '#5c422c', '#9c7438']);
          BL = pal(['#2c1e12', '#52381c', '#825c28', '#c49642']);
          LAMP = pal(['#8a5a18', '#c88c2c', '#f2c458', '#fff0a8']);
          RIM = hx('#f4d884'); INK = hx('#060814');
        } else if (atlasName === 'Verdigris Copper') {
          SKY = pal(['#041016', '#071a22', '#0c2630', '#123440', '#1a4450', '#245864', '#34707a']);
          HILL = pal(['#0e181c', '#182a2e', '#244042', '#3a605e', '#7aa498']);
          BL = pal(['#3c2016', '#683822', '#9c5832', '#d88854']);
          LAMP = pal(['#984c20', '#d07434', '#f4a858', '#ffe49c']);
          RIM = hx('#a8e4d4'); INK = hx('#050e14');
        } else {
          SKY = pal(['#100612', '#1c0a1e', '#2a102e', '#3a163e', '#4e1f50', '#662c64', '#823e78']);
          HILL = pal(['#180a16', '#281222', '#421e30', '#683440', '#b47858']);
          BL = pal(['#382018', '#623a24', '#945e34', '#d8a45a']);
          LAMP = pal(['#9a5a24', '#d48a38', '#f6c264', '#fff0b0']);
          RIM = hx('#f8d8a8'); INK = hx('#0c0510');
        }
        FAR = [HILL[1], HILL[2], HILL[3]];
        SC = [mix(SKY[4], RIM, 0.4), mix(SKY[5], RIM, 0.7), hx('#fff4c8')];
        metCols = [pal(['#fffce8', '#ffe490', '#e4a440', '#965e1e']), pal(['#f8ffff', '#b8ece8', '#5caab4', '#2e6070']), pal(['#fff4f0', '#ffc498', '#e07a50', '#8c3c28'])];
      } else {
        // LEGENDARY 3: Exo-Dome Skyfall (Alien sunset sky, twin moons, sleek colony biodomes & glowing energy conduits)
        const atmoName = leg.R.pick(['Tangerine Dusk', 'Magenta Horizon', 'Teal Sunset']);
        const moonName = leg.R.pick(['Ringed & Crescent', 'Binary Eclipse', 'Gas Giant Rise']);
        const outName = leg.R.pick(['Bio-Domes', 'Orbital Relay', 'Maglev Pods']);
        T(g, 'Atmosphere', atmoName); T(g, 'Moons', moonName); T(g, 'Outpost', outName); T(g, 'Shower', showerName);
        legSub = { atmoName, moonName, outName, exoSeed: leg.R.int(1, 9999) };
        if (atmoName === 'Tangerine Dusk') {
          SKY = pal(['#0d0820', '#201138', '#461d50', '#802c52', '#be4c40', '#ea8040', '#ffc268']);
          HILL = pal(['#120c1c', '#1e152c', '#2e2240', '#443458', '#685278']);
          BL = pal(['#242c3e', '#40506c', '#6c82a2', '#b8cce4']);
          LAMP = pal(['#145c78', '#24a8cc', '#60e8ff', '#e4ffff']);
          RIM = hx('#70eeff'); INK = hx('#0c0718');
          legSub.hull = pal(['#384258', '#6a7894', '#a8b8d0', '#e4eef8']);
          legSub.moonA = pal(['#54284c', '#984864', '#de8274', '#ffd8a8']);
          legSub.moonB = pal(['#244c6c', '#4890b8', '#90dcfa', '#e8fcff']);
          metCols = [
            pal(['#ffffff', '#84f4ff', '#2cb4e0', '#185c88']),
            pal(['#fffce8', '#ffd884', '#f08242', '#a03828']),
            pal(['#fff4ff', '#f0a0e0', '#b452a8', '#5e246c']),
          ];
        } else if (atmoName === 'Magenta Horizon') {
          SKY = pal(['#070a22', '#12163e', '#262060', '#4e2676', '#8a327e', '#ca4c7c', '#f88698']);
          HILL = pal(['#0e0c20', '#1a1634', '#2a244c', '#403868', '#62588c']);
          BL = pal(['#24243c', '#424668', '#707aa0', '#bcc6e4']);
          LAMP = pal(['#8c4a14', '#d88224', '#ffc648', '#fff4b0']);
          RIM = hx('#ffd064'); INK = hx('#070818');
          legSub.hull = pal(['#3a3e5a', '#6c7496', '#aab4d4', '#e8eefc']);
          legSub.moonA = pal(['#3c1c54', '#783482', '#c8609c', '#ffc0cc']);
          legSub.moonB = pal(['#784418', '#c88030', '#ffd068', '#fff8c8']);
          metCols = [
            pal(['#fffce8', '#ffda74', '#f08e32', '#9c4218']),
            pal(['#f4ffff', '#84ecff', '#38a0e0', '#1e4e88']),
            pal(['#fff4f8', '#ff98c8', '#d4488c', '#742058']),
          ];
        } else {
          SKY = pal(['#060d1e', '#0c1c36', '#143250', '#20506a', '#36787e', '#66a88e', '#b2dcb0']);
          HILL = pal(['#1a1012', '#2e1a1a', '#482a24', '#684034', '#94624c']);
          BL = pal(['#263442', '#445a6e', '#728ea4', '#bcd4e4']);
          LAMP = pal(['#8c2e14', '#d85828', '#ff964c', '#ffe6a4']);
          RIM = hx('#ff9e5c'); INK = hx('#080c16');
          legSub.hull = pal(['#3c4854', '#6c7e8c', '#a8bcc8', '#e4f0f4']);
          legSub.moonA = pal(['#184458', '#2c7c8e', '#64beae', '#ccf2d4']);
          legSub.moonB = pal(['#84321c', '#d06238', '#ffa868', '#ffecc0']);
          metCols = [
            pal(['#fff8e8', '#ffb470', '#e86434', '#942818']),
            pal(['#f0ffff', '#94f4e4', '#38b4b4', '#1a5c6c']),
            pal(['#fffce8', '#ffe48c', '#d8983c', '#824c1c']),
          ];
        }
        FAR = [HILL[1], HILL[2], HILL[3]];
        SC = [mix(SKY[4], WHITE, 0.35), mix(SKY[6], WHITE, 0.45), hx('#f4faff')];
      }

      // ---- Precompute static background ----
      const bg = K.layer(n);
      grad(bg, 0, H + 1, SKY);
      const inMW = (x, y) => Math.abs((y - mwC) * Math.cos(mwA) - (x - n / 2) * Math.sin(mwA) - Math.sin(x * 0.17 + seed) * 2);
      if (!leg && skyName === 'Milky Way') {
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
          const e = inMW(x, y), i = y * n + x;
          if (e < 2.5) bg.d[i] = mix(bg.d[i], SKY[5], 0.55);
          else if (e < 6 && X.dith4(x, y) > (e - 2.5) / 3.5) bg.d[i] = mix(bg.d[i], SKY[5], 0.35);
        }
      }

      // Copper Arcfall: hammered metallic copper sky vault with dimpled peen/rivet/Damascus sheen & plasma radiant halo
      const arcSpireTips = [];
      if (leg && leg.id === 0) {
        const radCx = flip ? 12 : 38, radCy = 9;
        for (let y = 0; y <= H; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          // Brushed diagonal metallic copper sheen band
          const sheen = Math.sin((x * 0.14 + y * 0.22) + legSub.arcSeed * 0.01);
          if (sheen > 0.76) bg.d[i] = mix(bg.d[i], HILL[4], 0.14);
          if (legSub.hamName === 'Dimpled Plate') {
            // Subtle large hammered-copper peen facets (metallic copper-on-copper, cyan glint only near radiant/horizon)
            const gx = Math.floor(x / 7), gy1 = Math.floor((y + (gx & 1) * 3) / 7);
            const lx = (x % 7) - 3, ly = ((y + (gx & 1) * 3) % 7) - 3;
            const r = Math.hypot(lx, ly);
            if (r < 2.8) {
              const nearArc = Math.hypot(x - radCx, y - radCy) < 13 || y > H - 5;
              if (lx + ly < -1.8) bg.d[i] = mix(bg.d[i], nearArc ? legSub.arcC[2] : HILL[4], nearArc ? 0.28 : 0.18);
              else if (lx + ly > 1.8) bg.d[i] = mix(bg.d[i], HILL[3], 0.16);
              else bg.d[i] = mix(bg.d[i], SKY[0], 0.16);
            }
          } else if (legSub.hamName === 'Rivet Panels') {
            // Sleek large armored copper vault plates with subtle recessed bevel seams & warm copper rivets
            const seam = (x % 16 === 0) || (y % 12 === 0);
            const hi = (x % 16 === 1) || (y % 12 === 1);
            const riv = ((x % 16 === 2 || x % 16 === 14) && (y % 12 === 2 || y % 12 === 10));
            if (seam) bg.d[i] = mix(bg.d[i], SKY[0], 0.65);
            else if (riv) bg.d[i] = mix(HILL[4], legSub.arcC[2], y > H - 8 ? 0.45 : 0.2);
            else if (hi) bg.d[i] = mix(bg.d[i], HILL[4], 0.18);
          } else {
            // Damascus forged copper-wave ripples catching electric-cyan sheen
            const wv = Math.sin(x * 0.24 + Math.sin(y * 0.32 + legSub.arcSeed) * 2.1 + y * 0.16);
            if (wv > 0.7) bg.d[i] = mix(bg.d[i], legSub.arcC[1], 0.22);
            else if (wv < -0.7) bg.d[i] = mix(bg.d[i], HILL[4], 0.18);
          }
        }
        // Crackling plasma arc radiant ring in upper sky
        glow(bg, radCx, radCy, 11, legSub.arcC[1], 4, 0.32, true);
        K.ell(bg, radCx, radCy, 3.6, 3.6, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.72 ? legSub.arcC[2] : r < 0.36 ? legSub.arcC[3] : legSub.arcC[1];
        });
        glow(bg, radCx, radCy, 5, legSub.arcC[2], 3, 0.36, true);
      }

      // Observatory: engraved brass meridian grid & celestial rings in sky
      if (leg && leg.id === 1) {
        const ocx = n * 0.5, ocy = H + 4;
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
          const r = Math.hypot(x - ocx, y - ocy);
          if (Math.abs(r - 16) < 0.45 || Math.abs(r - 24) < 0.45 || (legSub.chartName === 'Armillary Rings' && Math.abs(r - 10) < 0.45)) {
            bg.d[y * n + x] = mix(bg.d[y * n + x], LAMP[2], 0.42);
          }
          if (x === Math.round(ocx) && (y % 3 === 0)) bg.d[y * n + x] = mix(bg.d[y * n + x], LAMP[1], 0.35);
        }
        if (legSub.chartName === 'Lunar Orrery') {
          const px = flip ? 38 : 12, py = 9;
          glow(bg, px, py, 7, LAMP[1], 3, 0.28, true);
          K.ell(bg, px, py, 3.2, 3.2, (x, y, nx, ny) => nx < -0.2 ? LAMP[3] : LAMP[1]);
          for (let a = -6; a <= 6; a++) {
            const rxp = Math.round(px + a), ryp = Math.round(py + a * 0.35);
            if (Math.abs(a) >= 3) put(bg, rxp, ryp, RIM);
          }
        }
      }

      // Exo-Dome Skyfall: alien sunset atmosphere, twin moons, & sleek biodome canopy rib overhead
      if (leg && leg.id === 2) {
        // Warm atmospheric sunset horizon glow
        glow(bg, vx, H, 22, SKY[6], 4, 0.34, true, 0.42);
        const m1x = flip ? 35 : 14, m1y = 9;
        const m2x = flip ? 14 : 36, m2y = 7;
        if (legSub.moonName === 'Ringed & Crescent') {
          // Large crisp ringed exo-planet with deep night hemisphere + razor-thin bright tilted ring + crescent twin moon!
          glow(bg, m1x, m1y, 8.5, legSub.moonA[2], 3, 0.25, true);
          // Back half of ring
          for (let a = -8; a <= 8; a++) {
            const rxp = Math.round(m1x + a), ryp = Math.round(m1y + a * 0.32 - 1);
            if (Math.abs(a) >= 4) put(bg, rxp, ryp, legSub.hull[2]);
          }
          K.ell(bg, m1x, m1y, 4.3, 4.3, (x, y, nx, ny) => {
            if (nx > 0.35) return SKY[0];
            if (nx > 0.1) return legSub.moonA[0];
            const band = Math.sin(ny * 5.2 + nx * 1.4);
            return band > 0.35 ? legSub.moonA[3] : band > -0.25 ? legSub.moonA[2] : legSub.moonA[1];
          });
          // Front crisp luminous ring sweeping across planet equator
          for (let a = -8; a <= 8; a++) {
            const rxp = Math.round(m1x + a), ryp = Math.round(m1y + a * 0.32);
            if (Math.abs(a) >= 4 || a > -4) put(bg, rxp, ryp, legSub.moonB[3]);
          }
          glow(bg, m2x, m2y, 5.5, legSub.moonB[2], 3, 0.3, true);
          K.ell(bg, m2x, m2y, 2.5, 2.5, (x, y, nx, ny) => Math.hypot(nx - 0.55, ny + 0.15) > 0.85 ? legSub.moonB[3] : 0);
        } else if (legSub.moonName === 'Binary Eclipse') {
          // Twin overlapping moons in dramatic cosmic eclipse with blazing bright corona rim!
          const ex = flip ? 33 : 17, ey = 9;
          glow(bg, ex, ey, 12, legSub.moonB[2], 4, 0.36, true);
          K.ell(bg, ex - 1.5, ey, 4.6, 4.6, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return r > 0.78 ? WHITE : nx < 0 ? legSub.moonB[3] : legSub.moonB[2];
          });
          K.ell(bg, ex + 0.8, ey + 0.6, 4.1, 4.1, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return (r > 0.76 && nx < 0.25) ? legSub.moonB[3] : r > 0.8 ? legSub.moonA[1] : SKY[1];
          });
          // Tiny orbital station silhouette + blinking nav dot
          rect(bg, m2x - 2, m2y, 5, 1, legSub.hull[2]);
          put(bg, m2x, m2y - 1, legSub.hull[3]); put(bg, m2x, m2y + 1, LAMP[2]);
        } else {
          // Huge Gas Giant rising dramatically behind the alien horizon + glowing crescent moonlet
          const gx1 = flip ? 34 : 16, gy1 = H - 3;
          glow(bg, gx1, gy1, 15, legSub.moonA[2], 4, 0.3, true);
          K.ell(bg, gx1, gy1, 8.8, 8.8, (x, y, nx, ny) => {
            if (y >= H) return 0;
            if (nx > 0.6) return legSub.moonA[0];
            const band = Math.sin(ny * 7 + nx * 1.2);
            return band > 0.45 ? legSub.moonA[3] : band > -0.15 ? legSub.moonA[2] : legSub.moonA[1];
          });
          glow(bg, m2x, m2y + 1, 5, legSub.moonB[2], 3, 0.32, true);
          K.ell(bg, m2x, m2y + 1, 2.2, 2.2, (x, y, nx, ny) => nx < 0.25 ? legSub.moonB[3] : legSub.moonB[1]);
        }
        // Sleek panoramic transparent dome rib sweeping gently across the top corners
        for (let x = 0; x < n; x++) {
          const arcY = Math.round(1 + ((x - n * 0.5) * (x - n * 0.5)) / 135);
          if (arcY >= 0 && arcY < 8) {
            bg.d[arcY * n + x] = mix(bg.d[arcY * n + x], legSub.hull[2], 0.55);
            if (arcY + 1 < H) bg.d[(arcY + 1) * n + x] = mix(bg.d[(arcY + 1) * n + x], LAMP[2], 0.28);
          }
        }
      }

      // ---- Horizon & Valley / Setting ----
      const top = new Int16Array(n);
      const wins = [];
      let lhPos = null;
      const house = (x0, w, h, roof) => {
        const base = H + 1;
        for (let x = x0; x < x0 + w; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], base - h - roof);
        for (let r = 0; r < roof; r++) for (let x = x0 + r; x < x0 + w - r; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], base - h - r);
        return base - h;
      };

      if (!leg) {
        if (viewName === 'Alpine Ridge') {
          for (let x = 0; x < n; x++) {
            const pk = Math.abs(Math.sin(x * 0.08 + ph)) * 6 + Math.abs(Math.sin(x * 0.21 + ph * 2)) * 2.5;
            top[x] = Math.round(H - 1 - pk);
          }
          glow(bg, vx, H, 12, LAMP[1], 3, 0.18, true, 0.4);
          const cx0 = Math.round(vx) - 3; house(cx0, 5, 3, 2);
          wins.push([cx0 + 1, H - 1, 2], [cx0 + 3, H, 1]);
        } else if (viewName === 'Pine Clearing') {
          for (let x = 0; x < n; x++) top[x] = Math.round(H - 1 - 1.4 * Math.sin(x * 0.12 + ph));
          for (let k = 0; k < 12; k++) {
            const side = k < 6 ? k * 3 : n - 1 - (k - 6) * 3;
            const px = clamp(side + Math.round(K.hash(k, 1, villSeed) * 3 - 1), 0, n - 1);
            const th1 = 5 + (k % 4) * 2;
            for (let q = 0; q < th1; q++) {
              const ww = Math.floor(q * 0.42);
              for (let x = px - ww; x <= px + ww; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], H - th1 + q);
            }
          }
          glow(bg, vx, H, 11, LAMP[1], 3, 0.16, true, 0.4);
          wins.push([Math.round(vx), H, 1], [Math.round(vx) + 3, H + 1, 1]);
        } else {
          for (let x = 0; x < n; x++) top[x] = Math.round(H - 0.8 - 1.2 * Math.sin(x * 0.13 + ph) - 0.6 * Math.sin(x * 0.37 + ph * 2));
          glow(bg, vx, H, 15, LAMP[1], 4, 0.22, true, 0.45);
          if (viewName === 'Spire Village') {
            const sx = Math.round(vx) + Math.round((K.hash(1, 2, villSeed) - 0.5) * 4);
            for (let y = H - 9; y <= H; y++) {
              const w = y < H - 5 ? 0 : 1;
              for (let x = sx - w; x <= sx + w + (y >= H - 4 ? 1 : 0); x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], y);
            }
            for (let k = 0, x = Math.round(vx) - 9; k < 6; k++) {
              const w = 3 + (k % 3), h = 1 + (k % 3), yt = house(x, w, h, 1);
              wins.push([x + 1, yt + 1, k % 2 === 0 ? 2 : 1]);
              x += w + 1; if (Math.abs(x - sx) < 2) x += 3;
            }
          } else {
            // Harbour Cove with lighthouse!
            const lx = clamp(Math.round(vx) + (flip ? -6 : 6), 4, n - 5);
            lhPos = [lx, H - 7];
            for (let y = H - 7; y <= H; y++) {
              const w = y < H - 5 ? 0 : 1;
              for (let x = lx - w; x <= lx + w; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], y);
            }
            for (let k = 0, x = Math.round(vx) - 8; k < 5; k++) {
              const w = 3 + (k & 1), h = 2 + (k & 1), yt = house(x, w, h, 1);
              wins.push([x + 1, yt + 1, 1]); x += w + 1;
            }
          }
        }
        for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y <= crestY + 2; y++) {
          let c = y <= H + 1 ? FAR[0] : FAR[1];
          if (viewName === 'Alpine Ridge' && y <= top[x] + 1 && top[x] < H - 4) c = mix(SKY[5], WHITE, 0.35);
          bg.d[y * n + x] = c;
        }
        if (viewName === 'Harbour Cove') {
          for (let x = Math.max(0, Math.round(vx) - 16); x < Math.min(n, Math.round(vx) + 16); x++) {
            bg.d[(H + 2) * n + x] = FAR[2];
            bg.d[(H + 3) * n + x] = x % 4 === 0 ? mix(FAR[2], LAMP[1], 0.3) : FAR[1];
          }
        }
        for (let k = 0; k < 5; k++) {
          const x = Math.round(vx + (K.hash(k, 7, villSeed) - 0.5) * 24), y = H + 1 + (k % Math.max(1, crestY - H));
          if (x >= 0 && x < n && y < crestY) wins.push([x, y, 1]);
        }
      } else if (leg.id === 0) {
        // Copper Arcfall horizon: forged metallic ridge + Tesla Spires / Arc Foundry / Anvil Crater
        const px = clamp(Math.round(vx), 10, n - 11);
        for (let x = 0; x < n; x++) {
          if (legSub.horName === 'Anvil Crater') {
            const dC = Math.abs(x - px);
            top[x] = Math.round(H - 1 - clamp((dC - 5) * 0.45, 0, 5.5) - Math.abs(Math.sin(x * 0.25)) * 1.4);
          } else {
            top[x] = Math.round(H - 1 - Math.abs(Math.sin(x * 0.12 + ph)) * 2.4);
          }
        }
        for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y <= crestY + 2; y++) {
          const isRim = y === top[x];
          bg.d[y * n + x] = isRim ? mix(HILL[4], RIM, 0.55) : y === top[x] + 1 ? HILL[3] : HILL[1];
        }
        if (legSub.horName === 'Tesla Spires') {
          // Twin stepped copper Tesla coils with glowing cyan insulator rings!
          for (const [sx1, sh] of [[px - 5, 9], [px + 5, 8], [px, 6]]) {
            for (let q = 0; q < sh; q++) {
              const ty = H - q, hw = q < 2 ? 2 : q < sh - 2 ? 1 : 0;
              for (let x = sx1 - hw; x <= sx1 + hw; x++) if (x >= 0 && x < n) {
                top[x] = Math.min(top[x], ty);
                bg.d[ty * n + x] = (q % 2 === 1 && q > 1) ? legSub.arcC[2] : (x < sx1 ? HILL[4] : HILL[2]);
              }
            }
            glow(bg, sx1, H - sh, 4.5, legSub.arcC[1], 3, 0.4, true);
            put(bg, sx1, H - sh, legSub.arcC[3]);
            arcSpireTips.push([sx1, H - sh]);
          }
        } else if (legSub.horName === 'Arc Foundry') {
          // Stepped copper smelter hall + glowing plasma chimneys
          rect(bg, px - 6, H - 4, 13, 5, HILL[2]);
          rect(bg, px - 6, H - 4, 13, 1, HILL[4]);
          for (let x = px - 6; x <= px + 6; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], H - 4);
          for (const cx1 of [px - 4, px + 4]) {
            rect(bg, cx1 - 1, H - 8, 3, 5, HILL[3]);
            rect(bg, cx1 - 1, H - 8, 1, 5, HILL[4]);
            put(bg, cx1, H - 9, legSub.arcC[3]);
            glow(bg, cx1, H - 8, 4.5, legSub.arcC[1], 3, 0.38, true);
            for (let x = cx1 - 1; x <= cx1 + 1; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], H - 8);
            arcSpireTips.push([cx1, H - 9]);
          }
          wins.push([px - 2, H - 2, 2], [px + 1, H - 2, 2], [px - 1, H - 1, 3]);
        } else {
          // Anvil Crater: glowing plasma basin in the copper canyon valley!
          glow(bg, px, H, 10, legSub.arcC[1], 4, 0.42, true, 0.55);
          rect(bg, px - 4, H - 1, 9, 2, legSub.arcC[2]);
          rect(bg, px - 2, H - 1, 5, 1, legSub.arcC[3]);
          arcSpireTips.push([px - 7, H - 4], [px + 7, H - 4]);
          wins.push([px - 5, H - 2, 1], [px + 5, H - 2, 1]);
        }
      } else if (leg.id === 1) {
        // Astral Observatory horizon: Twin Domes / Sextant Arc / Cloud Pillars
        for (let x = 0; x < n; x++) top[x] = Math.round(H - 0.5 - Math.cos((x - n * 0.5) / n * Math.PI) * 2.5);
        for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y <= crestY + 2; y++) {
          bg.d[y * n + x] = y === top[x] ? LAMP[2] : FAR[0];
        }
        const dx = clamp(Math.round(vx), 8, n - 9);
        if (legSub.horName === 'Twin Domes' || legSub.horName === 'Sextant Arc') {
          const domes = legSub.horName === 'Twin Domes' ? [[dx - 4, 4], [dx + 3, 3]] : [[dx, 5]];
          for (const [dcx, dr] of domes) {
            K.ell(bg, dcx, H, dr, dr, (x, y, nx, ny) => ny > 0.1 ? 0 : (Math.abs(nx) < 0.22 ? SKY[1] : nx < -0.25 ? LAMP[2] : HILL[3]));
            wins.push([dcx - 1, H, 2]);
          }
        } else {
          for (let k = -1; k <= 1; k++) {
            const cx1 = dx + k * 5;
            K.ell(bg, cx1, H - 2, 3.2, 2.2, (x, y, nx, ny) => ny < -0.2 ? RIM : HILL[3]);
          }
          wins.push([dx, H - 1, 2]);
        }
      } else {
        // Exo-Dome Skyfall horizon: alien terraced mesa + sleek Bio-Domes / Orbital Relay / Maglev Pods
        for (let x = 0; x < n; x++) {
          const step = Math.floor(x / 9);
          top[x] = Math.round(H - 1 - ((step % 3 === 1) ? 3.5 : (step % 3 === 2) ? 1.5 : 0.5) - Math.sin(x * 0.14 + ph) * 0.8);
        }
        for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y <= crestY + 2; y++) {
          bg.d[y * n + x] = y === top[x] ? mix(HILL[4], SKY[6], 0.45) : y === top[x] + 1 ? HILL[3] : HILL[1];
        }
        const ox1 = clamp(Math.round(vx), 11, n - 12);
        if (legSub.outName === 'Bio-Domes') {
          // Sleek illuminated titanium geodesic colony biodomes + landing spire
          for (const [dcx, dr] of [[ox1 - 6, 3.6], [ox1 + 1, 5.2], [ox1 + 8, 3.2]]) {
            glow(bg, dcx, H - 1, dr * 1.8, LAMP[1], 3, 0.32, true, 0.7);
            K.ell(bg, dcx, H + 0.5, dr, dr * 0.85, (x, y, nx, ny) => {
              if (ny > 0.1) return 0;
              if (Math.hypot(nx, ny) > 0.82) return legSub.hull[3];
              const rib = Math.abs(nx) < 0.14 || Math.abs(ny + 0.42) < 0.14;
              return rib ? legSub.hull[2] : ny < -0.25 ? LAMP[3] : LAMP[2];
            });
            for (let x = Math.round(dcx - dr); x <= Math.round(dcx + dr); x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], Math.round(H - dr * 0.85));
            wins.push([Math.round(dcx), H - 1, 2]);
          }
          // Colony comms antenna beside main dome
          rect(bg, ox1 - 1, H - 8, 1, 4, legSub.hull[2]);
          put(bg, ox1 - 1, H - 9, LAMP[3]);
          top[ox1 - 1] = Math.min(top[ox1 - 1], H - 9);
        } else if (legSub.outName === 'Orbital Relay') {
          // Angled futuristic colony command pod + phased-array dish tower + glowing hab pods
          rect(bg, ox1 - 5, H - 4, 9, 5, legSub.hull[1]);
          rect(bg, ox1 - 5, H - 4, 9, 1, legSub.hull[3]);
          rect(bg, ox1 - 3, H - 3, 5, 2, LAMP[2]);
          rect(bg, ox1 - 2, H - 3, 3, 1, LAMP[3]);
          for (let x = ox1 - 5; x <= ox1 + 3; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], H - 4);
          // Tall relay spire & dish
          const rx1 = ox1 + 6;
          rect(bg, rx1, H - 9, 2, 10, legSub.hull[2]);
          rect(bg, rx1 - 2, H - 8, 5, 1, legSub.hull[3]);
          put(bg, rx1 - 2, H - 9, LAMP[3]); put(bg, rx1 + 2, H - 9, LAMP[3]);
          glow(bg, rx1, H - 8, 5, LAMP[1], 3, 0.35, true);
          for (let x = rx1 - 2; x <= rx1 + 2; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], H - 9);
          wins.push([ox1 - 2, H - 2, 3], [rx1, H - 5, 1]);
        } else {
          // Maglev Pods: sleek glowing elevated conduit rail across the valley + colony dome terminal!
          K.ell(bg, ox1 - 7, H, 4.2, 3.6, (x, y, nx, ny) => ny > 0.1 ? 0 : Math.hypot(nx, ny) > 0.8 ? legSub.hull[3] : LAMP[2]);
          K.ell(bg, ox1 + 8, H, 3.6, 3.2, (x, y, nx, ny) => ny > 0.1 ? 0 : Math.hypot(nx, ny) > 0.8 ? legSub.hull[3] : LAMP[2]);
          for (let x = ox1 - 10; x <= ox1 + 10; x++) if (x >= 0 && x < n) {
            put(bg, x, H - 2, legSub.hull[2]);
            put(bg, x, H - 1, LAMP[1]);
            top[x] = Math.min(top[x], H - 4);
          }
          for (const px1 of [ox1 - 3, ox1 + 3]) rect(bg, px1, H - 1, 1, 3, legSub.hull[1]);
          wins.push([ox1 - 7, H - 1, 2], [ox1 + 8, H - 1, 2]);
        }
      }

      // ---- Near hill & blanket ----
      const crest = new Int16Array(n);
      const conduitPts = [];
      for (let x = 0; x < n; x++) {
        if (leg && leg.id === 1) crest[x] = Math.round(crestY + ((x - n * 0.5) * (x - n * 0.5)) / 240);
        else if (leg && leg.id === 2) crest[x] = Math.round(crestY + (x > 34 ? -1 : x < 10 ? 1 : 0));
        else crest[x] = Math.round(crestY + 0.7 * Math.sin(x * 0.11 + cph) + 0.5 * Math.sin(x * 0.29 + cph * 2));
      }
      for (let x = 0; x < n; x++) for (let y = crest[x]; y < n; y++) {
        const p = (y - crest[x]) / Math.max(1, n - crest[x]);
        let c;
        if (leg && leg.id === 0) {
          // Hammered copper ridge with blazing electric-cyan specular crest & smooth organic hammered copper facets
          if (y === crest[x]) c = (x % 3 === 0) ? legSub.arcC[3] : legSub.arcC[2];
          else if (y === crest[x] + 1) c = HILL[4];
          else {
            const base = HILL[p < 0.24 ? 3 : p < 0.56 ? 2 : 1];
            const nearCrest = y <= crest[x] + 4;
            if (legSub.hamName === 'Dimpled Plate') {
              const lx = (x % 6) - 2.5, ly = ((y + ((x / 6 | 0) & 1) * 3) % 6) - 2.5;
              const r = Math.hypot(lx, ly);
              c = r < 2.2 ? (lx + ly < -1.5 ? (nearCrest ? mix(HILL[4], legSub.arcC[2], 0.42) : HILL[4]) : lx + ly > 1.5 ? HILL[3] : HILL[0]) : base;
            } else if (legSub.hamName === 'Rivet Panels') {
              c = (x % 12 === 0 || (y - crest[x]) % 8 === 0) ? HILL[0] : ((x % 12 === 2 && (y - crest[x]) % 8 === 2) ? (nearCrest ? legSub.arcC[2] : HILL[4]) : base);
            } else {
              const wv = Math.sin(x * 0.28 + Math.sin(y * 0.36) * 1.7 + y * 0.2);
              c = wv > 0.68 ? (nearCrest ? mix(HILL[4], legSub.arcC[2], 0.42) : HILL[4]) : wv < -0.65 ? HILL[0] : base;
            }
          }
        } else if (leg && leg.id === 1) {
          // Brass sextant rim + engraved ticks along hill crest
          c = y === crest[x] ? LAMP[3] : y === crest[x] + 1 ? ((x % 4 === 0) ? LAMP[2] : HILL[4]) : HILL[p < 0.35 ? 2 : p < 0.7 ? 1 : 0];
        } else if (leg && leg.id === 2) {
          // Exo-Dome terraced basalt ridge + glowing colony energy conduits running across the overlook!
          const isConduit = (y === crest[x] + 2 && x > 4 && x < n - 4) || (Math.abs(x - Math.round(vx)) <= 0 && y > crest[x] + 2) || (Math.abs(x - fl(ox + Wa + 3)) <= 0 && y > crest[x] + 2 && y < n - 3);
          if (y === crest[x]) c = mix(legSub.hull[2], LAMP[2], 0.45);
          else if (isConduit) {
            c = LAMP[1];
            conduitPts.push([x, y]);
          } else {
            const panel = ((x >> 3) + ((y - crest[x]) >> 2)) & 1;
            c = HILL[clamp((p < 0.28 ? 3 : p < 0.62 ? 2 : 1) - (panel ? 0 : 1), 0, 4)];
          }
        } else {
          c = y === crest[x] ? HILL[4] : p < 0.15 ? HILL[3] : p < 0.4 ? HILL[2] : p < 0.72 ? HILL[1] : HILL[0];
          if (y > crest[x] + 1 && K.hash(x, y, seed) < 0.05 && K.hash(x, y - 1, seed) >= 0.05) c = mix(c, HILL[4], 0.55);
        }
        bg.d[y * n + x] = c;
      }

      // Blanket in (a, b) space (Metal thermal copper-mesh mat for L0; Titanium anti-grav observation pad for L2!)
      const onBl = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const [a, b] = toB(x + 0.5, y + 0.5), i = y * n + fl(x);
        if (a < 0 || a > Wa) continue;
        let c;
        if (b >= 0 && b <= Db) {
          if (leg && leg.id === 0) {
            const border = a < 1.2 || a > Wa - 1.2 || b < 1.2 || b > Db - 1.2;
            const mesh = (((Math.floor(a) + Math.floor(b)) & 1) === 0);
            c = b > Db - 1 ? legSub.arcC[2] : border ? BL[3] : mesh ? BL[2] : BL[1];
          } else if (leg && leg.id === 2) {
            const border = a < 1.3 || a > Wa - 1.3 || b < 1.2 || b > Db - 1.3;
            const seam = (Math.floor(a) % 8 === 0) || (Math.floor(b) % 6 === 0);
            c = b > Db - 1 ? LAMP[2] : border ? legSub.hull[3] : seam ? BL[0] : BL[2];
          } else if (!leg && blName === 'Tartan') {
            const stripe = (Math.floor(a) % 5 === 0) || (Math.floor(b) % 4 === 0);
            c = b > Db - 1 ? BL[3] : stripe ? mix(BL[2], LAMP[1], 0.35) : BL[1];
          } else {
            c = b > Db - 1 ? BL[3] : a < 1 || a > Wa - 1 || b < 1 || b > Db - 2 ? BL[1] : BL[2];
          }
          onBl[i] = 1;
        } else if (b < 0 && b >= -1.2) c = (leg && leg.id === 2) ? LAMP[1] : BL[0];
        else if (b < -1.2 && b >= -2.2 && !((x + y) & 1)) c = (leg && leg.id === 0) ? mix(BL[0], legSub.arcC[1], 0.4) : mix(BL[0], HILL[0], 0.3);
        else continue;
        bg.d[i] = c;
      }
      for (const p of people) {
        const [hx0, hy0] = toS(p.a, HEAD), [fx0, fy0] = toS(p.a, FEET);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + fl(x);
          if (onBl[i] && segD(x - 0.5, y - 1, hx0, hy0, fx0, fy0) < 4.2) bg.d[i] = mix(bg.d[i], BL[0], 0.45);
        }
      }

      // ---- Pre-bake static foreground: bodies, non-pointing head, flask, mug, optional pet! ----
      const PL = K.layer(n), SKIN = pal(['#6e4434', '#a8705a', '#c89078']), SHOE = pal(['#3a2a22', '#5e4232', '#7e5a44']), POM = hx('#d8d0bc');
      const cap = (L, ax, ay, bx, by, r, c) => {
        for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(n - 1, Math.ceil(Math.max(ay, by) + r)); y++)
          for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(n - 1, Math.ceil(Math.max(ax, bx) + r)); x++)
            if (segD(x + 0.5, y + 0.5, ax, ay, bx, by) < r) L.d[y * n + x] = c;
      };
      const capB = (L, a0, b0, a1, b1, r, c) => { const [x0, y0] = toS(a0, b0), [x1, y1] = toS(a1, b1); cap(L, x0, y0, x1, y1, r, c); };

      // Adjust watcher colours for legendaries so they belong to the world!
      const pCols = people.map((p, idx) => {
        if (!leg) return { J: p.J, Hh: p.Hh, Ht: p.Ht, legs: p.legs, skin: SKIN };
        if (leg.id === 0) return {
          J: idx === 0 ? pal(['#74341c', '#bc6234', '#f8b268']) : pal(['#1a364a', '#2c647e', '#62b8d4']),
          Hh: pal(['#2a1814', '#5c3424', '#a46440']), Ht: pal(['#1c4860', '#389cc0', '#8cf6ff']),
          legs: pal(['#201820', '#3c323c', '#685e6c']), skin: pal(['#885e4c', '#c89274', '#f0c4a0']),
        };
        if (leg.id === 1) return {
          J: idx === 0 ? pal(['#8a6424', '#c89840', '#f4d478']) : pal(['#243c58', '#426890', '#7ca4cc']),
          Hh: pal(['#1a1828', '#302c44', '#504a6c']), Ht: p.Ht ? pal(['#6a2c24', '#a84836', '#dc7c58']) : null,
          legs: pal(['#1c243c', '#303e60', '#50648e']), skin: pal(['#886448', '#c49870', '#e8c498']),
        };
        return {
          J: idx === 0 ? pal(['#6c7c96', '#aabed8', '#edf6ff']) : pal(['#32445c', '#58769a', '#96b8dc']),
          Hh: pal(['#222c40', '#445878', '#84a4cc']), Ht: pal(['#1c5874', '#38a8cc', '#88f4ff']),
          legs: pal(['#283044', '#485674', '#7a8eb2']), skin: pal(['#98c4dc', '#ccf2ff', '#ffffff']),
        };
      });

      const staticFg = K.layer(n);
      const commitStatic = (L) => {
        if (flip) mirrorBuf(L.d, n);
        const baked = bakeLayer(L, INK);
        blitBaked(staticFg.d, baked);
        L.d.fill(0);
      };

      // Flask & mug (or brass lantern / folded teapot in legendaries)
      const [fxs, fys] = toS(Wa + 1.5, 5), fx = Math.round(fxs), fy = Math.round(fys), mx0 = fx + 3;
      const tmpL = K.layer(n);
      if (!leg && viewName === 'Pine Clearing') {
        // Camp lantern instead of flask!
        rect(tmpL, fx, fy - 5, 3, 5, LAMP[2]); rect(tmpL, fx + 1, fy - 4, 1, 3, LAMP[3]);
        rect(tmpL, fx, fy - 6, 3, 1, hx('#4a4e5e')); rect(tmpL, fx, fy, 3, 1, hx('#4a4e5e'));
      } else {
        rect(tmpL, fx, fy - 4, 2, 5, leg ? LAMP[1] : flaskCol[1]);
        rect(tmpL, fx, fy - 4, 1, 5, leg ? LAMP[2] : flaskCol[2]);
        rect(tmpL, fx, fy - 5, 2, 1, hx('#7a8098'));
      }
      rect(tmpL, mx0, fy - 1, 2, 2, leg ? RIM : hx('#a8a4b8')); put(tmpL, mx0, fy - 1, hx('#5a4436'));
      commitStatic(tmpL);

      // Optional curled pet on the blanket corner
      if (hasPet && !leg) {
        const [px1, py1] = toS(Wa - 4.5, 4.5), pxr = Math.round(px1), pyr = Math.round(py1);
        K.ell(tmpL, pxr, pyr, 2.3, 1.6, (x, y, nx, ny) => ny < -0.2 ? petCol[2] : petCol[1]);
        put(tmpL, pxr - 2, pyr - 1, petCol[2]); put(tmpL, pxr - 1, pyr - 2, petCol[1]);
        commitStatic(tmpL);
      }

      // Watcher bodies + right watcher's head
      for (let idx = 0; idx < people.length; idx++) {
        const p = people[idx], pc = pCols[idx], a = p.a;
        capB(tmpL, a, SHO, a, HIP + 0.6, 3.2, pc.J[1]);
        capB(tmpL, a - 1.2, SHO - 0.9, a + 1.2, SHO - 0.9, 1.35, pc.J[2]);
        capB(tmpL, a - 2.2, HIP + 0.4, a + 2.2, HIP + 0.4, 0.75, pc.J[0]);
        const sp = p.knees ? 1.6 : 1.25;
        for (const s of [-1, 1]) capB(tmpL, a + s * 1.25, HIP, a + s * sp, FEET + 0.6, 1.25, pc.legs[1]);
        capB(tmpL, a, HIP - 1.2, a, FEET - 0.5, 0.35, pc.legs[0]);
        for (const s of [-1, 1]) {
          const [fx0, fy0] = toS(a + s * sp, FEET), bx = Math.round(fx0 - 1), by = Math.round(fy0 - 1.5);
          rect(tmpL, bx, by, 2, 3, SHOE[1]); rect(tmpL, bx, by, 2, 1, SHOE[2]);
        }
        if (!p.point) for (const s of [-1, 1]) {
          capB(tmpL, a + s * 2.6, SHO, a + s * 4.4, HEAD - 0.3, 1.05, pc.J[1]);
          capB(tmpL, a + s * 4.4, HEAD - 0.3, a + s * 1.2, HEAD + 0.6, 1.05, pc.J[1]);
        }
        rimTop(tmpL, RIM, 0.3);
        commitStatic(tmpL);
      }
      // Bake staticFg directly into bg!
      for (let i = 0; i < n * n; i++) if (staticFg.d[i]) bg.d[i] = staticFg.d[i];
      if (!leg && viewName === 'Pine Clearing') glow(bg, fl(fx + 1), fy - 3, 9, LAMP[2], 3, 0.32, true);

      // Plasma-arc canister glow (Copper Arcfall) / Energy pad beacon glow (Exo-Dome Skyfall) baked into bg
      if (leg && leg.id === 0) {
        glow(bg, fl(fx + 1), fy - 3, 7, legSub.arcC[1], 3, 0.36, true);
        put(bg, fl(fx), fy - 3, legSub.arcC[3]);
      } else if (leg && leg.id === 2) {
        glow(bg, fl(fx + 1), fy - 3, 7, LAMP[2], 3, 0.34, true);
        put(bg, fl(fx), fy - 3, LAMP[3]);
      }

      // Dynamic draw helpers for pointer's arm & heads
      function drawArm(p, pc, ang, reach) {
        const [sx, sy] = toS(p.a - 2.6, SHO), ua = -0.65 + ang * 0.25;
        const ex = sx + Math.sin(ua) * 3.0, ey = sy - Math.cos(ua) * 3.0;
        const L = 2.4 + reach, hx1 = ex + Math.sin(ang) * L, hy1 = ey - Math.cos(ang) * L;
        cap(PL, sx, sy, ex, ey, 1.05, pc.J[1]); cap(PL, ex, ey, hx1 - Math.sin(ang), hy1 + Math.cos(ang), 1.05, pc.J[1]);
        const hx2 = Math.floor(hx1 - 0.5), hy2 = Math.floor(hy1 - 0.5);
        rect(PL, hx2, hy2, 2, 2, pc.skin[1]); put(PL, hx2 + (ang < 0 ? 0 : 1), hy2, pc.skin[2]);
        if (reach > 0.5) put(PL, Math.round(hx1 - 0.5 + Math.sin(ang) * 1.6), Math.round(hy1 - 0.5 - Math.cos(ang) * 1.6), pc.skin[2]);
      }
      function drawHead(p, pc, look) {
        const [cx, cy] = toS(p.a, HEAD), x0 = Math.round(cx - 2), y0 = Math.round(cy - 2), Hc = pc.Ht || pc.Hh;
        const F = mix(pc.skin[1], RIM, 0.18), FL = mix(pc.skin[2], RIM, 0.22);
        rect(PL, x0 + 1, y0, 2, 1, Hc[1]); put(PL, x0 + 1, y0, Hc[2]);
        put(PL, x0, y0 + 1, Hc[1]); rect(PL, x0 + 1, y0 + 1, 2, 1, pc.Ht ? Hc[1] : FL); put(PL, x0 + 3, y0 + 1, Hc[0]);
        put(PL, x0, y0 + 2, pc.Hh[1]); rect(PL, x0 + 1, y0 + 2, 2, 1, F); put(PL, x0 + 3, y0 + 2, pc.Hh[0]);
        rect(PL, x0 + 1, y0 + 3, 2, 1, pc.skin[0]);
        put(PL, x0 + 1 + clamp(look, 0, 1), y0 + 2, pc.skin[0]);
        if (pc.Ht) { put(PL, x0 + 1, y0 - 1, POM); put(PL, x0 + 2, y0 - 1, POM); }
      }
      const commitDyn = () => {
        if (flip) mirrorBuf(PL.d, n);
        K.commit(g, PL, INK);
      };

      // ---- Meteors, constellation lines (Observatory), comet (Comet Pass) ----
      const slot = showerName === 'Radiant Burst' ? 0.58 : showerName === 'Bolide Night' ? 0.78 : 0.88;
      const rx = leg ? leg.R.range(0.08, 0.92) * n : rx0, ry = leg ? leg.R.range(-10, -3) : ry0, yMax = H - 5;
      const rawMeteor = (k, tr) => {
        const h = j => K.hash(k * 5 + tr, j, seed);
        const x0 = ((k & 1) ? 0.5 : 0.05) * n + h(1) * 0.45 * n, y0 = 1 + h(2) * Math.max(1, (yMax - 2) * 0.42);
        const ang = Math.atan2(y0 - ry, x0 - rx) + (h(3) - 0.5) * 0.28, ux = Math.cos(ang), uy = Math.sin(ang);
        let D = 20 + h(4) * 10;
        if (uy > 0.01) D = Math.min(D, (yMax - y0) / uy);
        if (ux > 0.01) D = Math.min(D, (n - 3 - x0) / ux); else if (ux < -0.01) D = Math.min(D, (x0 - 1) / -ux);
        const big = showerName === 'Bolide Night' ? h(7) < 0.35 : h(7) < 0.16;
        const ci = h(8);
        return { t0: k * slot + h(5) * slot * 0.2, life: slot * (1.8 + h(6) * 0.2), x0, y0, ux, uy, D: Math.max(4, D), len: big ? 14 : 9 + Math.round(h(9) * 3), big, C: metCols[ci < 0.55 ? 0 : ci < 0.8 ? 1 : 2] };
      };
      const meteorAt = k => { let best = null; for (let tr = 0; tr < 5; tr++) { const m = rawMeteor(k, tr); if (m.D >= 15) return m; if (!best || m.D > best.D) best = m; } return best; };

      const skyTop = new Int16Array(n);
      for (let x = 0; x < n; x++) skyTop[x] = Math.min(top[x], crest[x]);
      const plot = (x, y, c, a) => {
        if (x >= 0 && x < n && y >= 0 && y < skyTop[x] - 1 && a > 0) {
          const i = y * n + x;
          d[i] = mix(d[i], c, a > 1 ? 1 : a);
        }
      };

      function drawMeteor(m, age) {
        const fade = Math.min(1, age / 0.1) * (age > m.life * 0.75 ? Math.max(0, 1 - (age - m.life * 0.75) / (m.life * 0.25)) : 1);
        const s = m.D * Math.min(1, age / m.life), cx = m.x0 + m.ux * s, cy = m.y0 + m.uy * s, len = Math.min(m.len, s + 3);
        if (fade <= 0) return [cx, cy];
        if (leg && leg.id === 0) {
          // Copper Arcfall: crackling electric-cyan plasma bolts with jagged lightning tails & copper sparks
          glow(g, cx, cy, m.big ? 5.5 : 3.6, m.C[2], 3, (m.big ? 0.5 : 0.32) * fade, true);
          for (let q = Math.ceil(len); q >= 1; q--) {
            const k = q / len;
            const jag = (((q + Math.floor(age * 18)) & 1) ? 0.8 : -0.8) * (k < 0.7 ? 1 : 0.4);
            const tx = Math.round(cx - m.ux * q - m.uy * jag), ty = Math.round(cy - m.uy * q + m.ux * jag);
            const c = k < 0.3 ? m.C[0] : k < 0.65 ? m.C[1] : m.C[2];
            plot(tx, ty, c, fade * (1 - k * 0.45));
            if (q % 3 === 0 && k < 0.75) plot(Math.round(tx + m.uy * 1.4), Math.round(ty - m.ux * 1.4), legSub.emberC[2], fade * 0.8);
          }
          const x = Math.round(cx), y = Math.round(cy);
          plot(x, y, WHITE, fade); plot(x - 1, y, m.C[1], fade); plot(x + 1, y, m.C[1], fade); plot(x, y - 1, m.C[1], fade); plot(x, y + 1, m.C[1], fade);
        } else if (leg && leg.id === 2) {
          // Exo-Dome Skyfall: ionized atmospheric re-entry plasma streaks with bright sonic shock flares
          glow(g, cx, cy, m.big ? 5.5 : 3.8, m.C[2], 3, (m.big ? 0.48 : 0.3) * fade, true);
          const px1 = -m.uy * 0.7, py1 = m.ux * 0.7;
          for (let q = Math.ceil(len); q >= 1; q--) {
            const k = q / len, tx = cx - m.ux * q, ty = cy - m.uy * q;
            const c = k < 0.28 ? m.C[0] : k < 0.62 ? m.C[1] : m.C[2];
            const a = fade * (1 - k * 0.55);
            plot(Math.round(tx), Math.round(ty), c, a);
            if (k < 0.45) {
              plot(Math.round(tx + px1), Math.round(ty + py1), m.C[2], a * 0.7);
              plot(Math.round(tx - px1), Math.round(ty - py1), m.C[2], a * 0.7);
            }
          }
          const x = Math.round(cx), y = Math.round(cy);
          plot(x, y, WHITE, fade); plot(x - 1, y, m.C[1], fade); plot(x + 1, y, m.C[1], fade);
          plot(x, y - 1, m.C[1], fade); plot(x, y + 1, m.C[1], fade);
        } else {
          glow(g, cx, cy, m.big ? 5 : 3, m.C[2], 3, (m.big ? 0.42 : 0.22) * fade, true);
          const px = -m.uy * 0.5, py = m.ux * 0.5;
          for (let q = Math.ceil(len); q >= 1; q--) {
            const k = q / len, tx = cx - m.ux * q, ty = cy - m.uy * q, c = k < 0.3 ? m.C[1] : k < 0.65 ? m.C[2] : m.C[3];
            const a = fade * (k < 0.65 ? 1 : 1 - (k - 0.65) * 1.6);
            if (k < 0.4) { plot(Math.floor(tx + px), Math.floor(ty + py), c, a); plot(Math.floor(tx - px), Math.floor(ty - py), c, a); }
            else plot(Math.floor(tx), Math.floor(ty), c, a);
          }
          const x = Math.floor(cx - 0.5), y = Math.floor(cy - 0.5);
          plot(x, y, m.C[0], fade); plot(x + 1, y, m.C[0], fade); plot(x, y + 1, m.C[0], fade); plot(x + 1, y + 1, m.C[0], fade);
        }
        return [cx, cy];
      }

      const stars = starfield(seed, (!leg && skyName === 'Milky Way') ? 55 : 38, n, H - 2, (x, y) => (leg || skyName !== 'Milky Way' || inMW(x, y) < 7 || K.hash(x, y, 3) < 0.5));
      // Observatory constellation edges between nearby stars
      const constEdges = [];
      if (leg && leg.id === 1) {
        const bright = stars.filter(s => s.b > 0.55).slice(0, 14);
        for (let i = 0; i < bright.length; i++) {
          let best = -1, bd = 144;
          for (let j = i + 1; j < bright.length; j++) {
            const dd = (bright[i].x - bright[j].x) ** 2 + (bright[i].y - bright[j].y) ** 2;
            if (dd < bd && dd > 16) { bd = dd; best = j; }
          }
          if (best >= 0) constEdges.push([bright[i], bright[best]]);
        }
      }

      const ptr = people[0], [ps0, psy] = toS(ptr.a - 2.6, Db - 8.4);
      const cometX = flip ? 11 : 38, cometY = 7;
      const auroraCols = pal(['#38b8a8', '#6088d8', '#9868c8']);

      // Interaction state (deterministic via tapSeq & K.hash)
      const tapped = [], bursts = [], trail = [];
      let tapSeq = 0, steamBoost = 0, lastT = 0, armA = 0, look = 0, armAng = 0.3;

      return (t) => {
        const dt = clamp(t - lastT, 0, 0.2); lastT = t;
        // Handle taps: sky -> Wish Bolide + starburst; lower hill -> wish sparks + steam puff + wave!
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx1 = tp.x * n, ty1 = tp.y * n;
          bursts.push({ x: tx1, y: ty1, t0: t, col: metCols[tapSeq % 3], id: tapSeq });
          if (ty1 < H + 3) {
            const ang = Math.atan2(ty1 - ry, tx1 - rx);
            tapped.push({ t0: t, x0: clamp(tx1, 2, n - 3), y0: clamp(ty1, 1, H - 4), ux: Math.cos(ang), uy: Math.max(0.22, Math.sin(ang)), D: 20, life: 1.35, len: 14, big: true, C: metCols[tapSeq % 3] });
          } else {
            steamBoost = 1.6;
            // Launch a celebratory wishing meteor across upper sky too!
            const mx1 = clamp(tx1, 6, n - 6), ang = Math.atan2(8 - ry, mx1 - rx);
            tapped.push({ t0: t, x0: mx1, y0: 4, ux: Math.cos(ang), uy: Math.max(0.25, Math.sin(ang)), D: 22, life: 1.3, len: 14, big: true, C: metCols[tapSeq % 3] });
          }
        }
        // Handle hold / drag: paint a live stardust comet trail & steer pointer
        let dragTarget = null;
        if (g.input.down && g.input.inside) {
          const dx1 = g.input.x * n, dy1 = g.input.y * n;
          dragTarget = [dx1, Math.min(H - 2, dy1)];
          trail.push({ x: dx1, y: dy1, t0: t, id: ++tapSeq });
          if (trail.length > 26) trail.shift();
        }
        steamBoost = Math.max(0, steamBoost - dt);

        d.set(bg.d);
        if (!leg && skyName === 'Aurora') drawAurora(g, t, H, auroraCols, seed);
        drawStars(g, stars, t, SC);

        // Copper Arcfall: live crackling electric-cyan plasma arcs jumping between spires + copper specular glints!
        if (leg && leg.id === 0) {
          if (arcSpireTips.length >= 2) {
            const [ax1, ay1] = arcSpireTips[0], [bx1, by1] = arcSpireTips[1];
            const arcPhase = Math.floor(t * 9);
            const steps = Math.max(4, Math.abs(bx1 - ax1));
            for (let s = 0; s <= steps; s++) {
              const u = s / steps;
              const j = Math.sin(u * Math.PI) * (K.hash(s, arcPhase, legSub.arcSeed) - 0.5) * 4.2;
              const lx = Math.round(ax1 + (bx1 - ax1) * u), ly = Math.round(ay1 + (by1 - ay1) * u + j);
              if (lx >= 0 && lx < n && ly >= 0 && ly < n) {
                d[ly * n + lx] = (s & 1) ? legSub.arcC[3] : legSub.arcC[2];
                if (ly + 1 < n) d[(ly + 1) * n + lx] = addL(d[(ly + 1) * n + lx], legSub.arcC[1], 0.5);
              }
            }
            for (const [sx1, sy1] of arcSpireTips) {
              const flk = 0.25 + 0.2 * Math.sin(t * 14 + sx1);
              glow(g, sx1, sy1, 3.5, legSub.arcC[2], 2, flk, true);
            }
          }
          // Specular cyan arc reflections dancing along hammered copper crest
          for (let k = 0; k < 4; k++) {
            const gx1 = Math.floor((t * 11 + k * 13) % n), gy1 = crest[gx1];
            put(g, gx1, gy1, legSub.arcC[3]);
            if (gy1 + 1 < n) d[(gy1 + 1) * n + gx1] = addL(d[(gy1 + 1) * n + gx1], legSub.arcC[2], 0.55);
          }
        }

        // Observatory constellation lines shimmering gently
        if (leg && leg.id === 1) {
          for (let i = 0; i < constEdges.length; i++) {
            const [a, b] = constEdges[i], pulse = 0.22 + 0.14 * Math.sin(t * 1.4 + i);
            line(g, a.x, a.y, b.x, b.y, (x, y) => { if (y < skyTop[x]) d[y * n + x] = mix(d[y * n + x], RIM, pulse); });
          }
        }

        // Exo-Dome Skyfall: pulsing energy conduit packets + gliding maglev transit pod + colony beacons!
        if (leg && leg.id === 2) {
          const pulsePos = (t * 14) % 10;
          for (let i = 0; i < conduitPts.length; i++) {
            const [cx1, cy1] = conduitPts[i];
            const ph1 = ((cx1 + cy1 - pulsePos) % 10 + 10) % 10;
            if (ph1 < 1.8) d[cy1 * n + cx1] = LAMP[3];
            else if (ph1 < 3.4) d[cy1 * n + cx1] = LAMP[2];
          }
          if (legSub.outName === 'Maglev Pods') {
            const ox1 = clamp(Math.round(vx), 11, n - 12);
            const podX = Math.round(ox1 - 7 + (0.5 + 0.5 * Math.sin(t * 1.1)) * 14);
            rect(g, podX - 1, H - 3, 4, 2, legSub.hull[3]);
            put(g, podX, H - 3, LAMP[3]); put(g, podX + 1, H - 3, LAMP[3]);
            glow(g, podX + 1, H - 2, 3.2, LAMP[2], 2, 0.38, true);
          }
          // Blinking beacon tip on main colony dome/relay
          const ox1 = clamp(Math.round(vx), 11, n - 12);
          const bx1 = legSub.outName === 'Orbital Relay' ? ox1 + 6 : ox1 - 1;
          const by1 = H - 9;
          if (Math.sin(t * 4.5) > 0) {
            put(g, bx1, by1, WHITE);
            glow(g, bx1, by1, 3.2, LAMP[2], 2, 0.42, true);
          }
        }

        // Comet Pass chase trait
        if (showerName === 'Comet Pass') {
          const cx1 = cometX + Math.sin(t * 0.2) * 1.5, cy1 = cometY + Math.cos(t * 0.15) * 0.8;
          const dir = flip ? -1 : 1;
          for (let q = 1; q <= 9; q++) {
            const tx1 = Math.round(cx1 + dir * q), ty1 = Math.round(cy1 - q * 0.35);
            plot(tx1, ty1, metCols[0][q < 4 ? 1 : 2], 0.85 * (1 - q / 10));
            if (q < 6) plot(tx1, ty1 + 1, metCols[0][2], 0.45 * (1 - q / 7));
          }
          glow(g, cx1, cy1, 3.2, metCols[0][1], 2, 0.35, true);
          plot(Math.round(cx1), Math.round(cy1), WHITE, 1);
        }

        // Lighthouse sweep (Harbour Cove)
        if (lhPos) {
          const [lx, ly] = lhPos, sweep = Math.sin(t * 1.4);
          put(g, lx, ly, LAMP[3]);
          glow(g, lx, ly, 3, LAMP[2], 2, 0.35, true);
          for (let q = 1; q <= 10; q++) {
            const bx = Math.round(lx + sweep * q * 1.2), by = Math.round(ly - q * 0.15);
            plot(bx, by, LAMP[3], 0.35 * (1 - q / 11));
          }
        }

        // Village / pagoda windows twinkling warmly
        for (let k = 0; k < wins.length; k++) {
          const [x, y, w] = wins[k], on = K.hash(k, Math.floor(t / 7 + K.hash(k, 9, seed) * 7), seed) < 0.85;
          if (on) for (let q = 0; q < w; q++) put(g, x + q, y, y > H + 1 ? LAMP[2] : LAMP[3]);
        }

        // Scheduled meteors + faint persistent trains
        const ks = Math.floor(t / slot);
        let target = dragTarget, tAge = dragTarget ? 0 : 9;
        for (let k = ks - 4; k <= ks + 1; k++) {
          const m = meteorAt(k), age = t - m.t0;
          if (age < 0) continue;
          if (age < m.life) {
            const p = drawMeteor(m, age);
            if (!dragTarget && age > 0.15 && age < m.life * 0.8 && age < tAge) { tAge = age; target = p; }
          } else if (age < m.life + 1.2) {
            const a = 0.28 * (1 - (age - m.life) / 1.2);
            for (let q = 2; q < m.D * 0.7; q += 2) plot(Math.floor(m.x0 + m.ux * (m.D - q)), Math.floor(m.y0 + m.uy * (m.D - q)), m.C[3], a * (1 - q / m.D));
          }
        }
        // Tapped Wish Bolides
        for (let i = tapped.length - 1; i >= 0; i--) {
          const m = tapped[i], age = t - m.t0;
          if (age > m.life) { tapped.splice(i, 1); continue; }
          target = drawMeteor(m, age); tAge = 0;
        }
        // Tap starburst rings & sparks
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i], age = t - b.t0;
          if (age > 0.75) { bursts.splice(i, 1); continue; }
          const p = age / 0.75, rad = 1.5 + p * 6.5;
          glow(g, b.x, b.y, 4.5 * (1 - p * 0.6), b.col[1], 3, 0.45 * (1 - p), true);
          for (let k = 0; k < 8; k++) {
            const ang = k * (TAU / 8) + K.hash(b.id, k, 11) * 0.4;
            const sx = Math.round(b.x + Math.cos(ang) * rad), sy = Math.round(b.y + Math.sin(ang) * rad);
            if (sx >= 0 && sx < n && sy >= 0 && sy < n) d[sy * n + sx] = mix(d[sy * n + sx], b.col[p < 0.4 ? 0 : 1], 1 - p);
          }
        }
        // Drag stardust ribbon
        for (let i = trail.length - 1; i >= 0; i--) {
          const tr = trail[i], age = t - tr.t0;
          if (age > 0.9) { trail.splice(i, 1); continue; }
          const a = 1 - age / 0.9, rx1 = Math.round(tr.x + (K.hash(tr.id, 1, 7) - 0.5) * age * 3), ry1 = Math.round(tr.y + age * 1.5);
          if (rx1 >= 0 && rx1 < n && ry1 >= 0 && ry1 < n) {
            d[ry1 * n + rx1] = addL(d[ry1 * n + rx1], metCols[tr.id % 3][age < 0.3 ? 0 : 1], a * 0.9);
          }
        }
        if (dragTarget) glow(g, dragTarget[0], dragTarget[1], 3.8, metCols[0][1], 2, 0.4, true);

        // Pointer arm & heads (only dynamic parts committed each frame!)
        const want = target ? 1 : 0;
        armA += (want - armA) * Math.min(1, dt * (want ? 6 : 1.5));
        const tx = target ? fl(Math.round(target[0])) : 0;
        const a = target ? clamp(Math.atan2(tx - ps0, psy - target[1]), -0.95, 1.05) : 0.72 + Math.sin(t * 0.4) * 0.15;
        armAng += (a - armAng) * Math.min(1, dt * 6);
        const lk = target ? (tx > ps0 + 4 ? 1 : 0) : (Math.sin(t * 0.23) > 0 ? 1 : 0);
        look += (lk - look) * Math.min(1, dt * 3);

        drawArm(ptr, pCols[0], armAng, 1.3 * armA);
        rimTop(PL, RIM, 0.3);
        commitDyn();
        for (let idx = 0; idx < people.length; idx++) {
          drawHead(people[idx], pCols[idx], idx === 0 ? Math.round(look) : (dragTarget ? Math.round(look) : 0));
          commitDyn();
        }

        // Steam curling up off the mug (extra plumes when tapped!)
        const mx = fl(mx0), puffs = steamBoost > 0 ? 6 : 3, sCol = leg ? RIM : hx('#c8ccdc');
        for (let k = 0; k < puffs; k++) {
          const ph1 = (t * (steamBoost > 0 ? 0.85 : 0.55) + k / puffs) % 1;
          const y = fy - 2 - ph1 * (steamBoost > 0 ? 10 : 7);
          const x = Math.round(mx + Math.sin(t * 1.7 + k * 2 + ph1 * 5) * 1.4), yr = Math.round(y);
          if (yr > 0 && x >= 0 && x < n) {
            const i = yr * n + x, aa = (steamBoost > 0 ? 0.8 : 0.55) * (1 - ph1);
            d[i] = mix(d[i], sCol, aa);
            if (ph1 < 0.6) d[i - n] = mix(d[i - n], sCol, aa * 0.65);
          }
        }
        // Standard-only extra diversity traits (Moon & Lantern) + Rare Find overlays
        if (!leg) {
          if (moonEx !== 'None') {
            const mcx = flip ? 10 : n - 11, mcy = 6;
            const mCol = moonEx === 'Harvest Glow' ? hx('#ffbe64') : hx('#f4f2d8');
            const mRim = moonEx === 'Harvest Glow' ? hx('#e88438') : hx('#c4cde8');
            glow(g, mcx, mcy, moonEx === 'Ringed Halo' ? 7 : 5, mRim, 3, 0.24, true);
            if (moonEx === 'Ringed Halo') {
              for (let a = 0; a < 16; a++) {
                const th = a * (TAU / 16);
                const rx1 = Math.round(mcx + Math.cos(th) * 5.2), ry1 = Math.round(mcy + Math.sin(th) * 5.2);
                if (rx1 >= 0 && rx1 < n && ry1 >= 0 && ry1 < H - 2) d[ry1 * n + rx1] = mix(d[ry1 * n + rx1], mRim, 0.42);
              }
            }
            K.ell(g, mcx, mcy, 2.5, 2.5, (x, y, nx) => {
              if (moonEx === 'Crescent' && nx > -0.15) return 0;
              if (moonEx === 'Half Moon' && nx > 0.1) return 0;
              return nx < -0.3 ? WHITE : mCol;
            });
          }
          if (lantEx !== 'Camp Mug Only') {
            const lx1 = clamp(flip ? n - 7 : 6, 3, n - 4), ly1 = clamp(crest[lx1] + 5, H + 3, n - 5);
            const flk = 0.78 + 0.22 * Math.sin(t * 7.5);
            if (lantEx === 'Warm Brass') {
              glow(g, lx1, ly1 - 1, 6, LAMP[2], 3, 0.34 * flk, true);
              rect(g, lx1 - 1, ly1 - 3, 3, 4, hx('#4a3420'));
              put(g, lx1, ly1 - 2, LAMP[3]); put(g, lx1, ly1 - 1, LAMP[2]);
              put(g, lx1, ly1 - 4, hx('#a88240'));
            } else if (lantEx === 'Paper Globe') {
              glow(g, lx1, ly1 - 3, 6.5, hx('#ff8c6a'), 3, 0.32 * flk, true);
              rect(g, lx1, ly1 - 1, 1, 3, hx('#4a3a30'));
              K.ell(g, lx1, ly1 - 3, 2.2, 2.2, (x, y, nx, ny) => ny < -0.2 ? hx('#ffe8c4') : hx('#f27858'));
            } else if (lantEx === 'Candle Jar') {
              glow(g, lx1, ly1 - 1, 5.5, LAMP[2], 3, 0.3 * flk, true);
              rect(g, lx1 - 1, ly1 - 2, 3, 3, hx('#98b4c8'));
              put(g, lx1, ly1 - 1, WHITE); put(g, lx1, ly1 - 2, LAMP[3]);
            } else if (lantEx === 'String Lights') {
              const cols = [hx('#ffd478'), hx('#ff8c94'), hx('#98e4dc')];
              for (let k = 0; k < 5; k++) {
                const bx1 = clamp(flip ? n - 4 - k * 4 : 3 + k * 4, 1, n - 2);
                const by1 = clamp(crest[bx1] + 2 + (k & 1), H + 2, n - 3);
                const tw = 0.55 + 0.45 * Math.sin(t * 3 + k * 1.4);
                put(g, bx1, by1, cols[k % 3]);
                glow(g, bx1, by1, 2.2, cols[k % 3], 2, 0.25 * tw, true);
              }
            }
          }
          if (rf.tier === 1) {
            // Rare · Shooting Twin: synchronized parallel golden-rose twin meteors + wishing star pulse overhead
            const cyc = (t * 0.42) % 1;
            if (cyc < 0.58) {
              const p = cyc / 0.58;
              const sx0 = flip ? n - 7 - p * 26 : 7 + p * 26, sy0 = 3 + p * 12;
              const dirM = flip ? -1 : 1;
              for (const off of [0, 3]) {
                const hx1 = sx0 + dirM * off * 0.7, hy1 = sy0 + off;
                for (let q = 0; q < 8; q++) {
                  const tx1 = Math.round(hx1 - dirM * q * 1.15), ty1 = Math.round(hy1 - q * 0.52);
                  plot(tx1, ty1, q === 0 ? WHITE : q < 3 ? hx('#ffe898') : hx('#ff90b8'), (1 - q / 8) * (1 - p * 0.35));
                }
                glow(g, hx1, hy1, 3.2, hx('#ffd888'), 2, 0.38 * (1 - p * 0.4), true);
              }
            }
            const wx1 = flip ? 18 : n - 19, wy1 = 4;
            const tw = (Math.floor(t * 4) & 1);
            put(g, wx1, wy1, WHITE);
            put(g, wx1 - 1, wy1, hx('#ffe498')); put(g, wx1 + 1, wy1, hx('#ffe498'));
            put(g, wx1, wy1 - 1, hx('#ffe498')); put(g, wx1, wy1 + 1, hx('#ffe498'));
            if (tw) { put(g, wx1 - 2, wy1, hx('#ff9ab8')); put(g, wx1 + 2, wy1, hx('#ff9ab8')); }
          } else if (rf.tier === 2) {
            // Secret · Night Owl: round tawny owl perched on a wooden fence post at the hilltop edge, blinking amber eyes!
            const ox1 = flip ? 6 : n - 7, oy1 = clamp(crest[ox1] - 1, H - 3, n - 10);
            const postC = hx('#3a2a24'), owlD = hx('#4e382e'), owlM = hx('#8a684e'), owlL = hx('#d2ba98'), eyeC = hx('#ffd04c');
            // wooden fence post
            rect(g, ox1 - 1, oy1 + 3, 3, 6, postC);
            put(g, ox1 - 1, oy1 + 3, hx('#5c463c'));
            // owl body + wing ruffle
            rect(g, ox1 - 2, oy1 - 1, 5, 4, owlM);
            rect(g, ox1 - 1, oy1, 3, 3, owlL);
            put(g, ox1 - 2, oy1 + 1, owlD); put(g, ox1 + 2, oy1 + 1, owlD);
            // head + ear tufts
            rect(g, ox1 - 2, oy1 - 4, 5, 3, owlM);
            put(g, ox1 - 2, oy1 - 5, owlD); put(g, ox1 + 2, oy1 - 5, owlD);
            // blinking glowing amber eyes + tiny beak
            const blink = (Math.floor(t * 1.4) % 5 === 0) && ((t * 1.4) % 1 < 0.18);
            put(g, ox1 - 1, oy1 - 3, blink ? owlD : eyeC);
            put(g, ox1 + 1, oy1 - 3, blink ? owlD : eyeC);
            put(g, ox1, oy1 - 2, hx('#e89c42'));
            if (!blink) glow(g, ox1, oy1 - 3, 3.2, eyeC, 2, 0.2, true);
          }
        }
      };
    },
  });

  // ================================================================ 2. STARGAZING TENT
  const CANVAS = {
    'Orange Ridge': ['#4a1c12', '#8a3e1c', '#c86a26', '#f0a040', '#ffd88a'],
    'Olive Dome': ['#262c16', '#4a5222', '#7e8432', '#bcb04c', '#f0dc8c'],
    'Red Bell': ['#42121a', '#7e2220', '#bc4228', '#ea7a40', '#ffc47c'],
    'Blue Ridge': ['#1a2242', '#304470', '#5a7096', '#a6a49a', '#f0d8a0'],
  };
  const SCOPES = {
    White: ['#262a3c', '#4e5468', '#80869a', '#b4b8c6'],
    Brass: ['#34240e', '#6a4a1c', '#a8782c', '#e2b65a'],
    Navy: ['#161c34', '#2a3460', '#46589a', '#7a8cc8'],
  };
  const TENT_SKIES = {
    Clear: ['#05081a', '#080d26', '#0d1434', '#131a40', '#1a2048', '#232652'],
    'Milky Way': ['#05071a', '#090c28', '#0f1336', '#161942', '#1f204e', '#2b285a'],
    Twilight: ['#070c22', '#0c1534', '#142048', '#1e2c58', '#2c3664', '#48406c'],
    Aurora: ['#040a18', '#071326', '#0c1d34', '#122944', '#1a3652', '#264864'],
  };

  add({
    name: 'Stargazing Tent', countTraits: ["Camp","Sky","Night","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the sky to lock the telescope onto a star with a constellation beam, tap the tent to pulse the lantern and make the camper wave, or hold and drag to sweep the telescope and guide fireflies.',
    recipe: 'A glowing tent (ridge, dome, or bell) pitched in a night meadow, lakeside, desert mesa, or snowy ridge, with a silhouette moving inside and a tripod telescope sweeping the stars. Tap the sky to aim the scope, tap the tent to wake the camper, or drag to sweep the starlight beam.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Stargazing Tent', ['Bioluminescent Glade', 'Hex-Pulse Arena', 'Moonbase Habitat']);

      // Unconditional standard draws so R never shifts
      const tentName = wchoose(R, g, 'Orange Ridge', [['Orange Ridge', 30], ['Olive Dome', 25], ['Red Bell', 23], ['Blue Ridge', 22]]);
      const campName = wchoose(R, g, 'Pine Meadow', [['Pine Meadow', 36], ['Lakeside', 26], ['Canyon Mesa', 22], ['Alpine Snow', 16]]);
      const skyName = wchoose(R, g, 'Clear', [['Clear', 38], ['Milky Way', 28], ['Twilight', 20], ['Aurora', 14]]);
      const nightName = wchoose(R, g, 'Fireflies', [['Fireflies', 36], ['Crescent Moon', 26], ['Moon & Flies', 24], ['Campfire', 14]]);
      const scopeName = wchoose(R, g, 'White', [['White', 44], ['Brass', 36], ['Navy', 20]]);
      const flip0 = g.home ? (R(), false) : R.bool();
      const gy0 = g.home ? 42 : R.int(40, 43), H0 = gy0 - (g.home ? 13 : R.int(11, 14));
      const w0 = g.home ? 10.5 : R.range(9.5, 11.5), th0 = g.home ? 17 : R.int(15, 18);
      const ax0 = Math.round(g.home ? 17 : R.range(14, 19)), rdx0 = g.home ? 8 : R.int(6, 9), rdy0 = g.home ? 3 : R.int(2, 4);
      const txOff0 = g.home ? 7 : R.range(5, 8), tgyOff0 = g.home ? 3 : R.int(2, 4);
      const mwA = R.range(-0.5, 0.5), mwC = R.range(0.3, 0.6) * H0;
      const mx0 = Math.round((g.home ? 0.14 : R.range(0.08, 0.3)) * n), my0 = Math.round(R.range(6, 10));
      const ph = R.range(0, 9);
      const flySeed = R.int(1, 9999);
      const flyCount0 = g.home ? 6 : R.int(4, 7);

      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const flip = leg ? leg.R.bool() : flip0;
      const gy = leg ? leg.R.int(40, 43) : gy0;
      const H = leg ? gy - leg.R.int(12, 14) : H0;
      const w = leg ? leg.R.range(9.5, 11.5) : w0;
      const th = leg ? leg.R.int(15, 18) : th0;
      const ax = leg ? Math.round(leg.R.range(15, 19)) : ax0;
      const ay = gy - th;
      const rdx = leg ? leg.R.int(6, 8) : rdx0, rdy = leg ? leg.R.int(2, 4) : rdy0;
      const isDome0 = (!leg && tentName === 'Olive Dome') || (leg && leg.id === 2);
      const isBell0 = (!leg && tentName === 'Red Bell') || (leg && leg.id === 0);
      const tx = Math.min(n - 8, Math.round(ax + w + (isDome0 || isBell0 ? 5 : rdx) + (leg ? leg.R.range(4, 6) : txOff0)));
      const ty = gy - 5, tgy = gy + (leg ? leg.R.int(2, 4) : tgyOff0);
      const mx = leg ? Math.round(leg.R.range(0.12, 0.34) * n) : mx0;
      const my = leg ? Math.round(leg.R.range(6, 11)) : my0;

      // ---- Palette & Legendary transformation setup ----
      let CV, SKY, SCP, LAMP, RIM, INK, MEAD, SC, flyCol, legSub = {};
      let rf = { tier: 0, label: 'None', R: null }, groundEx = 'Wildflowers', glowEx = 'Amber';
      if (!leg) {
        rf = rareOf(g, 'Stargazing Tent', 'Zodiac Ring', 'Fox Visitor');
        const E = extraOf(g, 'Stargazing Tent');
        groundEx = g.home ? 'Wildflowers' : E.pick(['Wildflowers', 'Flat Stones', 'Wooden Sign', 'Log Bench', 'Camp Banner']);
        glowEx = g.home ? 'Amber' : E.pick(['Amber', 'Honey Gold', 'Rose Peach', 'Mint Glow', 'Lantern String']);
        T(g, 'Tent', tentName); T(g, 'Camp', campName); T(g, 'Sky', skyName); T(g, 'Night', nightName);
        T(g, 'Ground', groundEx); T(g, 'Lantern Glow', glowEx); T(g, 'Rare Find', rf.label);
        CV = pal(CANVAS[tentName]); SKY = pal(TENT_SKIES[skyName]); SCP = pal(SCOPES[scopeName]);
        LAMP = glowEx === 'Honey Gold' ? pal(['#8a5a18', '#d49a2a', '#f8d050', '#fff4a8'])
          : glowEx === 'Rose Peach' ? pal(['#7e323c', '#c85c58', '#f29880', '#ffd8c4'])
          : glowEx === 'Mint Glow' ? pal(['#246058', '#3c9888', '#78d4be', '#ccf8ea'])
          : pal(['#7a3a1e', '#c06a2a', '#f0a040', '#ffd27a']);
        RIM = hx('#a8b4ec'); INK = hx('#05060f');
        MEAD = campName === 'Canyon Mesa' ? pal(['#1a0e12', '#28161a', '#3a2022', '#4e2e2c', '#663e38'])
          : campName === 'Alpine Snow' ? pal(['#162238', '#243654', '#385074', '#587298', '#8ca4c4'])
          : pal(['#05090c', '#081010', '#0c1614', '#111e1a', '#182822']);
        SC = [mix(SKY[3], WHITE, 0.18), mix(SKY[4], WHITE, 0.38), hx('#d8ddf6')];
        flyCol = pal(['#9ac050', '#c8dc70', '#f4fcc0']);
      } else if (leg.id === 0) {
        // LEGENDARY 1: Bioluminescent Glade
        const floraName = leg.R.pick(['Cyan Caps', 'Orchid Spores', 'Amber Moss']);
        const canopyName = leg.R.pick(['Giant Toadstools', 'Hanging Vines', 'Crystal Ferns']);
        const lSkyName = leg.R.pick(['Spore Nebula', 'Twin Moons', 'Star Mist']);
        T(g, 'Flora', floraName); T(g, 'Canopy', canopyName); T(g, 'Sky', lSkyName); T(g, 'Tent', 'Silk Pavilion');
        legSub = { floraName, canopyName, lSkyName, bioSeed: leg.R.int(1, 9999) };
        SKY = pal(['#040814', '#060e20', '#0a162e', '#10203e', '#182c4e', '#223a60']);
        MEAD = pal(['#040c14', '#081620', '#0d222e', '#14303e', '#1e4252']);
        SCP = pal(['#1c3448', '#345c76', '#6098b4', '#a8e4f0']);
        INK = hx('#040812');
        if (floraName === 'Cyan Caps') {
          CV = pal(['#163a4c', '#24667c', '#389cb0', '#68d4dc', '#ccf8f4']);
          LAMP = pal(['#1e6a7a', '#34a4b4', '#68dce4', '#d4fcf8']);
          RIM = hx('#74e8e8'); flyCol = pal(['#c468d8', '#e494f0', '#fce0ff']);
          legSub.capC = pal(['#1c5878', '#2c92b4', '#58d4e8', '#c0f8ff']);
        } else if (floraName === 'Orchid Spores') {
          CV = pal(['#3e1640', '#70266c', '#a83e98', '#e072c4', '#ffd0f0']);
          LAMP = pal(['#782468', '#b8429c', '#ec7cd0', '#ffd8f4']);
          RIM = hx('#f09ce0'); flyCol = pal(['#38b8c8', '#74e0e8', '#d0fcff']);
          legSub.capC = pal(['#561c5c', '#923094', '#d45cc8', '#ffc4f4']);
        } else {
          CV = pal(['#482214', '#86421e', '#c46c2c', '#f2a44c', '#ffe29c']);
          LAMP = pal(['#864418', '#c87228', '#f4ac48', '#ffe8a4']);
          RIM = hx('#ffd888'); flyCol = pal(['#38b8c8', '#74e0e8', '#d4fcff']);
          legSub.capC = pal(['#7a2c1c', '#bc522c', '#ec8848', '#ffd88c']);
        }
        SC = [mix(SKY[4], RIM, 0.35), mix(SKY[5], RIM, 0.65), hx('#e8fcff')];
      } else if (leg.id === 1) {
        // LEGENDARY 2: Hex-Pulse Arena (Tron-like glowing hexagonal energy grid, expanding neon shockwaves & trailing light arcs)
        const circName = leg.R.pick(['Cyan Overdrive', 'Solar Orange', 'Magenta Pulse']);
        const gridName = leg.R.pick(['Hex Arena', 'Vector Rings', 'Data Spire']);
        const arcName = leg.R.pick(['Light Cycles', 'Shockwave', 'Orbit Beams']);
        T(g, 'Circuit', circName); T(g, 'Grid', gridName); T(g, 'Arcs', arcName); T(g, 'Tent', 'Hard-Light Prism');
        legSub = { circName, gridName, arcName, tronSeed: leg.R.int(1, 9999) };
        INK = hx('#040614');
        if (circName === 'Cyan Overdrive') {
          SKY = pal(['#040614', '#060a1e', '#09102c', '#0e183e', '#142254', '#1d306e']);
          MEAD = pal(['#040816', '#070e24', '#0c1636', '#12224c', '#1c3468']);
          CV = pal(['#0b243c', '#124a6e', '#1e88b4', '#4ce0ff', '#dcffff']);
          LAMP = pal(['#104c6c', '#2098c8', '#5cecff', '#e4ffff']);
          SCP = pal(['#10182c', '#1e3252', '#3878a8', '#84f4ff']);
          RIM = hx('#68f4ff');
          legSub.acc = pal(['#8a3810', '#dc701c', '#ffb238', '#fff0a4']);
          flyCol = pal(['#ff8828', '#ffc458', '#fff4b8']);
        } else if (circName === 'Solar Orange') {
          SKY = pal(['#090512', '#10081c', '#1a0e2c', '#26143c', '#341c4e', '#462662']);
          MEAD = pal(['#0a0614', '#140b20', '#201230', '#301c44', '#44285c']);
          CV = pal(['#3c160c', '#742e12', '#bc5a1c', '#ff9e32', '#fff0a4']);
          LAMP = pal(['#7c2c10', '#cc621c', '#ffa838', '#fff4b4']);
          SCP = pal(['#1c1224', '#38223e', '#8c4c28', '#ffc458']);
          RIM = hx('#ffb43c');
          legSub.acc = pal(['#104e6e', '#2498c8', '#68ecff', '#e4ffff']);
          flyCol = pal(['#28b8e0', '#70ecff', '#e4ffff']);
        } else {
          SKY = pal(['#070414', '#0e0824', '#160e36', '#22144a', '#301c60', '#42287a']);
          MEAD = pal(['#080616', '#100c26', '#1a123a', '#281c52', '#38286e']);
          CV = pal(['#380c2e', '#6c1854', '#b42c82', '#ff64c4', '#ffd8f4']);
          LAMP = pal(['#741450', '#c42e88', '#ff6ec8', '#ffe0f8']);
          SCP = pal(['#18102c', '#341e50', '#883482', '#ff88dc']);
          RIM = hx('#ff72d0');
          legSub.acc = pal(['#10526c', '#24a8cc', '#6cf4ff', '#e8ffff']);
          flyCol = pal(['#24c4e4', '#74f4ff', '#e8ffff']);
        }
        SC = [mix(SKY[4], RIM, 0.45), RIM, hx('#f0ffff')];
      } else {
        // LEGENDARY 3: Moonbase Habitat
        const planName = leg.R.pick(['Earthrise', 'Ringed Giant', 'Crimson Mars']);
        const habName = leg.R.pick(['Geodesic Amber', 'Lunar Module Gold', 'Research Cyan']);
        const terName = leg.R.pick(['Crater Rim', 'Basalt Ridge', 'Solar Array']);
        T(g, 'Planet', planName); T(g, 'Habitat', habName); T(g, 'Terrain', terName); T(g, 'Tent', 'Lunar Dome');
        legSub = { planName, habName, terName, lunSeed: leg.R.int(1, 9999) };
        SKY = pal(['#04060e', '#060814', '#080c1c', '#0c1024', '#10162e', '#161e38']);
        MEAD = pal(['#1a1e2a', '#282e3e', '#384054', '#4e5870', '#6c7890']);
        SCP = pal(['#384052', '#647088', '#98a6be', '#d4deec']);
        INK = hx('#060810'); RIM = hx('#c8d8f4');
        if (habName === 'Geodesic Amber') {
          CV = pal(['#4c2814', '#864a20', '#c4782e', '#f2b24c', '#ffea9c']);
          LAMP = pal(['#8a4a18', '#cc7a28', '#f4b448', '#ffea9c']);
          flyCol = pal(['#88b4e8', '#bcd8f8', '#eef6ff']);
        } else if (habName === 'Lunar Module Gold') {
          CV = pal(['#4e3a12', '#88681c', '#c69a2c', '#f2ca50', '#fff2a4']);
          LAMP = pal(['#8c6818', '#cca028', '#f4ce50', '#fff2a8']);
          flyCol = pal(['#e8b858', '#f8d888', '#fff4cc']);
        } else {
          CV = pal(['#18364c', '#285e7e', '#4092b4', '#74cce0', '#d0f8fc']);
          LAMP = pal(['#246684', '#3ca0c0', '#74d8e8', '#d8fcff']);
          flyCol = pal(['#60c4e0', '#9ce4f4', '#e0fcff']);
        }
        SC = [mix(SKY[4], WHITE, 0.25), mix(SKY[5], WHITE, 0.55), hx('#eef4ff')];
      }

      // ---- Precompute static background ----
      const bg = K.layer(n);
      grad(bg, 0, H + 2, SKY);
      if (!leg && skyName === 'Milky Way') {
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
          const e = Math.abs((y - mwC) * Math.cos(mwA) - (x - n / 2) * Math.sin(mwA) - Math.sin(x * 0.17 + seed) * 2), i = y * n + x;
          if (e < 2.5) bg.d[i] = mix(bg.d[i], SKY[5], 0.55);
          else if (e < 6 && X.dith4(x, y) > (e - 2.5) / 3.5) bg.d[i] = mix(bg.d[i], SKY[5], 0.35);
        }
      }

      // Legendary sky backgrounds
      const moon = !leg && (nightName === 'Crescent Moon' || nightName === 'Moon & Flies' || nightName === 'Campfire');
      if (moon) {
        glow(bg, mx + 0.5, my + 0.5, 8, hx('#3a4880'), 3, 0.5);
        K.ell(bg, mx + 0.5, my + 0.5, 3.3, 3.3, (x, y, nx, ny) => Math.hypot(nx - 0.5, ny + 0.15) > 0.92 ? (nx < -0.55 ? hx('#fff6dc') : hx('#e6dec2')) : 0);
      } else if (leg && leg.id === 0) {
        // Bioluminescent nebula / twin moons
        if (legSub.lSkyName === 'Twin Moons') {
          glow(bg, mx, my, 7, LAMP[1], 3, 0.35); K.ell(bg, mx, my, 3.0, 3.0, (x, y, nx, ny) => nx < -0.2 ? RIM : LAMP[2]);
          glow(bg, mx + 7, my + 3, 4, flyCol[1], 2, 0.3); K.ell(bg, mx + 7, my + 3, 1.6, 1.6, flyCol[2]);
        } else {
          glow(bg, n * 0.3, H * 0.45, 16, LAMP[1], 4, 0.24, true, 0.65);
          glow(bg, n * 0.72, H * 0.35, 13, flyCol[0], 3, 0.22, true, 0.6);
        }
      } else if (leg && leg.id === 1) {
        // Hex-Pulse Arena sky: subtle obsidian-void hexagonal energy dome + horizon laser bloom!
        const hexDist = (px, py, s) => {
          const w1 = 1.5 * s, h1 = 1.73205 * s;
          const ix0 = Math.floor(px / w1), iy0 = Math.floor(py / h1);
          let d1 = 99, d2 = 99;
          for (let ix = ix0; ix <= ix0 + 1; ix++) {
            const off = (ix & 1) ? 0.5 : 0;
            for (let iy = iy0 - 1; iy <= iy0 + 1; iy++) {
              const d0 = Math.hypot(px - ix * w1, py - (iy + off) * h1);
              if (d0 < d1) { d2 = d1; d1 = d0; } else if (d0 < d2) d2 = d0;
            }
          }
          return d2 - d1;
        };
        for (let y = 0; y <= H; y++) for (let x = 0; x < n; x++) {
          const bd = hexDist(x - n * 0.5, y - H * 0.5, 8.2);
          if (bd < 0.62) {
            const fadeY = 0.08 + 0.16 * (y / Math.max(1, H));
            bg.d[y * n + x] = mix(bg.d[y * n + x], RIM, fadeY);
          }
        }
        glow(bg, ax, H, 18, LAMP[1], 4, 0.24, true, 0.35);
        glow(bg, n * 0.72, H, 14, legSub.acc[1], 3, 0.2, true, 0.35);
      } else if (leg && leg.id === 2) {
        // Moonbase big rising planet (Earthrise / Ringed Giant / Crimson Mars)!
        const px = mx + 3, py = my + 3;
        if (legSub.planName === 'Earthrise') {
          glow(bg, px, py, 10, hx('#3a6cb8'), 3, 0.35, true);
          K.ell(bg, px, py, 5.4, 5.4, (x, y, nx, ny) => {
            if (nx > 0.55) return hx('#0c1830');
            const cloud = Math.sin(nx * 5 + ny * 3) > 0.35;
            const land = Math.sin(nx * 3.5 - ny * 4 + 1) > 0.25;
            return cloud ? hx('#eef6ff') : land ? hx('#3a8868') : hx('#2a64b8');
          });
        } else if (legSub.planName === 'Ringed Giant') {
          glow(bg, px, py, 9, hx('#9a7838'), 3, 0.3, true);
          K.ell(bg, px, py, 4.4, 4.4, (x, y, nx, ny) => nx > 0.5 ? hx('#261e18') : ((y & 1) ? hx('#d8b068') : hx('#b48644')));
          for (let a = -8; a <= 8; a++) {
            const rxp = Math.round(px + a), ryp = Math.round(py + a * 0.3);
            if (Math.abs(a) >= 4 || a > 0) { put(bg, rxp, ryp, hx('#f4dc9c')); put(bg, rxp, ryp + 1, hx('#b49254')); }
          }
        } else {
          glow(bg, px, py, 9, hx('#983424'), 3, 0.32, true);
          K.ell(bg, px, py, 4.8, 4.8, (x, y, nx, ny) => nx > 0.52 ? hx('#261012') : (Math.hypot(nx + 0.2, ny + 0.1) < 0.35 ? hx('#e07850') : hx('#b44830')));
        }
      }

      // ---- Horizon & Ground ----
      const FAR = !leg ? (campName === 'Canyon Mesa' ? pal(['#22121e', '#341c28']) : pal(['#0a0f1e', '#0e1426'])) : [MEAD[0], MEAD[1]];
      const top = new Int16Array(n);
      for (let x = 0; x < n; x++) top[x] = Math.round(H - 1 - 1.2 * Math.sin(x * 0.11 + ph));

      if (!leg) {
        if (campName === 'Pine Meadow' || campName === 'Lakeside') {
          for (let k = 0; k < 10; k++) {
            const px = Math.round(K.hash(k, 1, flySeed) * n), h1 = 4 + (k % 5);
            for (let q = 0; q < h1; q++) {
              const ww = Math.floor(q * 0.45);
              for (let x = px - ww; x <= px + ww; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], H - h1 + q);
            }
          }
        } else if (campName === 'Canyon Mesa') {
          for (let x = 0; x < n; x++) {
            const b = Math.floor(x / 10);
            top[x] = H - (b === 1 || b === 3 ? 6 : b === 0 ? 3 : 2);
          }
        } else {
          // Alpine Snow jagged peaks
          for (let x = 0; x < n; x++) top[x] = Math.round(H - 2 - Math.abs(Math.sin(x * 0.11 + ph)) * 6 - Math.abs(Math.sin(x * 0.27)) * 2);
        }
        for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y <= H + 1; y++) {
          let c = FAR[0];
          if (campName === 'Alpine Snow' && y <= top[x] + 1) c = MEAD[4];
          else if (campName === 'Canyon Mesa' && y === top[x]) c = MEAD[4];
          bg.d[y * n + x] = c;
        }
      } else if (leg.id === 0) {
        // Bioluminescent horizon hills + giant glowing mushrooms / crystal ferns!
        for (let x = 0; x < n; x++) {
          top[x] = Math.round(H - 1 - 1.8 * Math.sin(x * 0.09 + ph));
          for (let y = Math.max(0, top[x]); y <= H + 1; y++) bg.d[y * n + x] = MEAD[1];
        }
      } else if (leg.id === 1) {
        // Hex-Pulse Arena horizon: laser horizon line + optional wireframe Data Spires!
        for (let x = 0; x < n; x++) {
          top[x] = H;
          bg.d[H * n + x] = RIM;
          if (H > 0) bg.d[(H - 1) * n + x] = mix(bg.d[(H - 1) * n + x], LAMP[2], 0.45);
        }
        if (legSub.gridName === 'Data Spire') {
          for (const [sx1, sw, sh] of [[5, 4, 10], [34, 5, 13], [43, 4, 8]]) {
            for (let y = H - sh; y <= H; y++) for (let x = sx1; x < sx1 + sw; x++) {
              if (x < 0 || x >= n || y < 0) continue;
              top[x] = Math.min(top[x], y);
              const edge = x === sx1 || x === sx1 + sw - 1 || y === H - sh;
              const rung = (y - (H - sh)) % 3 === 0;
              bg.d[y * n + x] = edge ? legSub.acc[2] : rung ? legSub.acc[1] : MEAD[1];
            }
            put(bg, sx1 + (sw >> 1), H - sh - 1, legSub.acc[3]);
          }
        } else {
          // Crisp distant arena wall chevron ticks
          for (let x = 2; x < n - 2; x += 8) {
            put(bg, x, H - 1, legSub.acc[2]);
            put(bg, x + 1, H - 2, legSub.acc[1]);
          }
        }
      } else {
        // Moonbase cratered ridge horizon
        for (let x = 0; x < n; x++) {
          top[x] = Math.round(H - 1 - 2.5 * Math.abs(Math.sin(x * 0.08 + ph)) - 0.8 * Math.cos(x * 0.23));
          for (let y = Math.max(0, top[x]); y <= H + 1; y++) bg.d[y * n + x] = y === top[x] ? MEAD[4] : MEAD[2];
        }
      }

      // Ground fill (with Lakeside water strip behind the camp, OR precomputed Hex-Pulse Arena floor!)
      const lakeY0 = H + 1, lakeY1 = (!leg && campName === 'Lakeside') ? H + 7 : H;
      const hexEdges = [];
      for (let y = H + 1; y < n; y++) {
        const p = (y - H) / Math.max(1, n - H);
        for (let x = 0; x < n; x++) {
          if (leg && leg.id === 1) {
            bg.d[y * n + x] = MEAD[p < 0.25 ? 2 : p < 0.65 ? 1 : 0];
            // Squashed hexagonal energy grid in perspective
            const px = x - ax, py = (y - H) * 1.55, s = 5.4;
            const w1 = 1.5 * s, h1 = 1.73205 * s;
            const ix0 = Math.floor(px / w1), iy0 = Math.floor(py / h1);
            let d1 = 99, d2 = 99, d3 = 99;
            for (let ix = ix0; ix <= ix0 + 1; ix++) {
              const off = (ix & 1) ? 0.5 : 0;
              for (let iy = iy0 - 1; iy <= iy0 + 1; iy++) {
                const d0 = Math.hypot(px - ix * w1, py - (iy + off) * h1);
                if (d0 < d1) { d3 = d2; d2 = d1; d1 = d0; }
                else if (d0 < d2) { d3 = d2; d2 = d0; }
                else if (d0 < d3) d3 = d0;
              }
            }
            const isHexEdge = (d2 - d1) < 0.72;
            const isVertex = (d3 - d1) < 1.15;
            const rDist = Math.hypot((x - ax) * 0.72, (y - gy) * 1.65);
            const isRing = legSub.gridName === 'Vector Rings' && (Math.abs((rDist % 6.5) - 0.5) < 0.45);
            if (isHexEdge || isRing) {
              const baseCol = isVertex ? LAMP[2] : isRing ? legSub.acc[1] : LAMP[1];
              bg.d[y * n + x] = mix(bg.d[y * n + x], baseCol, isVertex ? 0.8 : 0.58);
              hexEdges.push(y * n + x, Math.round(rDist * 10), isVertex ? 2 : isRing ? 1 : 0);
            }
          } else {
            bg.d[y * n + x] = MEAD[p < 0.12 ? 4 : p < 0.35 ? 3 : p < 0.65 ? 2 : p < 0.85 ? 1 : 0];
          }
        }
      }

      // Bioluminescent mushrooms / ferns baked onto ground & edges
      const bioMush = [];
      if (leg && leg.id === 0) {
        const positions = legSub.canopyName === 'Giant Toadstools'
          ? [[5, H + 7, 4.4, 6], [44, H + 7, 4.0, 6], [8, gy + 3, 2.6, 4], [41, gy + 4, 2.8, 4]]
          : [[4, H + 6, 3.4, 5], [45, H + 6, 3.4, 5], [7, gy + 3, 2.4, 4]];
        for (const [mx1, my1, mr, mh] of positions) {
          bioMush.push([mx1, my1 - mh, mr]);
          rect(bg, mx1, my1 - mh + 1, 2, mh, mix(MEAD[4], legSub.capC[2], 0.35));
          put(bg, mx1, my1 - mh + 2, legSub.capC[2]);
          glow(bg, mx1 + 0.5, my1 - mh, mr * 2.2, legSub.capC[1], 3, 0.36, true);
          K.ell(bg, mx1 + 0.5, my1 - mh, mr, mr * 0.62, (x, y, nx, ny) => ny > 0.35 ? 0 : (ny > 0.1 ? legSub.capC[0] : (Math.abs(nx) < 0.25 && ny < -0.15) || (Math.abs(Math.abs(nx) - 0.55) < 0.15 && ny < 0) ? legSub.capC[3] : legSub.capC[2]));
        }
        if (legSub.canopyName === 'Hanging Vines') {
          for (const vx1 of [3, 8, 42, 47]) for (let y = 0; y < 10 + (vx1 % 4); y++) {
            put(bg, vx1 + ((y >> 2) & 1), y, y % 3 === 0 ? legSub.capC[2] : MEAD[3]);
          }
        } else if (legSub.canopyName === 'Crystal Ferns') {
          for (const [fx1, fy1] of [[4, gy + 4], [44, gy + 4], [12, H + 5]]) {
            for (let q = 0; q < 5; q++) {
              put(bg, fx1, fy1 - q, legSub.capC[2]);
              if (q > 0 && q < 4) { put(bg, fx1 - q, fy1 - q - 1, legSub.capC[3]); put(bg, fx1 + q, fy1 - q - 1, legSub.capC[1]); }
            }
          }
        }
      }

      // Moonbase craters & optional solar array baked onto lunar regolith
      if (leg && leg.id === 2) {
        for (const [cx1, cy1, cr] of [[6, gy + 2, 3.5], [32, gy + 5, 4.2], [44, H + 6, 3.0]]) {
          K.ell(bg, cx1, cy1, cr, cr * 0.42, (x, y, nx, ny) => ny < -0.35 ? MEAD[0] : ny > 0.5 ? MEAD[4] : MEAD[1]);
        }
        if (legSub.terName === 'Solar Array') {
          const sx1 = 3, sy1 = gy - 4;
          rect(bg, sx1 + 2, sy1 + 3, 1, 4, SCP[1]);
          rect(bg, sx1, sy1, 6, 3, hx('#18305a'));
          put(bg, sx1 + 2, sy1, hx('#4880c8')); put(bg, sx1 + 4, sy1 + 1, hx('#4880c8'));
          put(bg, sx1, sy1, RIM); put(bg, sx1 + 5, sy1, RIM);
        }
      }

      // Hex-Pulse Arena: subtle glowing emitter pylons at arena floor anchors (no picture frame!)
      if (leg && leg.id === 1) {
        const hexArr = new Int32Array(hexEdges);
        legSub.hexArr = hexArr;
      }

      // Grass tufts (only on meadow/lakeside/canyon)
      const tufts = [];
      if (!leg && campName !== 'Alpine Snow') {
        for (let k = 0; k < 36; k++) {
          const x = K.hash(k, 11, seed) * n | 0, y = Math.max(lakeY1 + 2, H + 3) + K.hash(k, 12, seed) * Math.max(2, n - Math.max(lakeY1 + 2, H + 3) - 1) | 0;
          if (y < n) tufts.push({ x, y, h: 1 + ((y - H) / 10 | 0), ph: K.hash(k, 13, seed) * TAU });
        }
      }

      // Precompute tent pixel mask & distances for ultra-fast rendering (< 0.15ms!)
      const isDome = (!leg && tentName === 'Olive Dome') || (leg && leg.id === 2);
      const isBell = (!leg && tentName === 'Red Bell') || (leg && leg.id === 0);
      const Ap = [ax, ay], A2 = [ax + rdx, ay - rdy], BR = [ax + w, gy], BR2 = [ax + w + rdx, gy - rdy];
      const lx = ax + (isDome ? 1 : 2.5), ly = ay + th * 0.52;
      const pegs = [[ax - 12, gy + 3], [Math.round(A2[0] + 8), Math.round(BR2[1] + 2)]];

      // Precompute roof + front tent geometry cells so we don't call X.poly or Math.hypot per pixel every frame!
      const roofCells = [], frontCells = [];
      if (!isDome && !isBell) {
        const RL = K.layer(n);
        X.poly(RL, [...Ap, ...A2, ...BR2, ...BR], (x, y) => {
          const ridge = Math.abs(y + 0.5 - (ay - rdy * (x + 0.5 - ax) / rdx)) < 0.8;
          const base = y >= Math.round(gy - rdy * (x - ax - w) / rdx);
          const dl = Math.hypot(x + 0.5 - (ax + w * 0.55), (y + 0.5 - (ly + 2)) * 0.9) / (w * 0.75);
          roofCells.push([x, y, ridge ? 3 : base ? 0 : dl < 1 ? 2 : 1, dl]);
          return 1;
        });
        for (let y = ay; y <= gy; y++) {
          const hw = w * (y + 0.5 - ay) / th;
          for (let x = Math.floor(ax - hw - 1); x <= Math.ceil(ax + hw + 1); x++) {
            if (x < 0 || x >= n || Math.abs(x + 0.5 - ax) > hw + 0.2) continue;
            const dl = Math.hypot(x + 0.5 - lx, (y + 0.5 - ly) * 0.8) / w;
            const edge = Math.abs(x + 0.5 - ax) > hw - 0.85;
            const seam = x === Math.round(ax) && y > ay + 2 && y < gy;
            const hlWire = (leg && leg.id === 1) && (edge || (y - ay) % 5 === 0 || (x === Math.round(ax) && y > ay + 1));
            frontCells.push([x, y, dl, edge ? 1 : 0, seam ? 1 : 0, hlWire ? 1 : 0]);
          }
        }
      } else if (isDome) {
        const rxD = w + 1.5, ryD = th - 1;
        for (let y = ay; y <= gy; y++) {
          const ny = (gy - y) / ryD;
          if (ny < 0 || ny > 1) continue;
          const hw = rxD * Math.sqrt(Math.max(0, 1 - ny * ny));
          for (let x = Math.floor(ax - hw); x <= Math.ceil(ax + hw); x++) {
            if (x < 0 || x >= n) continue;
            const nx = (x + 0.5 - ax) / rxD;
            const r2 = nx * nx + ny * ny;
            if (r2 > 1.03) continue;
            const dl = Math.hypot(x + 0.5 - lx, (y + 0.5 - ly) * 0.85) / rxD;
            const edge = r2 > 0.84;
            const geoRib = (leg && leg.id === 2) && (Math.abs(Math.abs(nx) - 0.45) < 0.08 || Math.abs(ny - 0.48) < 0.08);
            frontCells.push([x, y, dl, edge ? 1 : 0, geoRib ? 1 : 0, 0]);
          }
        }
      } else {
        // Bell tent (tall cone + short vertical wall + flag!)
        const wallY = gy - 4;
        for (let y = ay; y <= gy; y++) {
          const hw = y <= wallY ? w * 1.15 * (y + 0.5 - ay) / Math.max(1, wallY - ay) : w * 1.15;
          for (let x = Math.floor(ax - hw - 1); x <= Math.ceil(ax + hw + 1); x++) {
            if (x < 0 || x >= n || Math.abs(x + 0.5 - ax) > hw + 0.2) continue;
            const dl = Math.hypot(x + 0.5 - lx, (y + 0.5 - ly) * 0.82) / (w * 1.15);
            const edge = Math.abs(x + 0.5 - ax) > hw - 0.9 || y === wallY;
            const seam = Math.abs(x - ax) === 0 && y > ay + 2 && y < gy;
            frontCells.push([x, y, dl, edge ? 1 : 0, seam ? 1 : 0, 0]);
          }
        }
      }

      // Fireflies / spores / snowflakes / moon dust
      const showFlies = leg || nightName === 'Fireflies' || nightName === 'Moon & Flies';
      const flies = Array.from({ length: showFlies ? (leg ? 9 : flyCount0) : 0 }, (_, k) => ({
        x: K.hash(k, 1, flySeed) * (n - 4) + 2,
        y: (leg && leg.id === 0 ? H - 4 : H + 2) + K.hash(k, 2, flySeed) * (n - H - 5),
        ph: K.hash(k, 3, flySeed) * TAU, sp: 0.22 + K.hash(k, 4, flySeed) * 0.25, bl: 0.65 + K.hash(k, 5, flySeed) * 0.65,
      }));
      const snows = (!leg && campName === 'Alpine Snow') ? Array.from({ length: 24 }, (_, k) => ({
        x: K.hash(k, 6, flySeed) * n, y: K.hash(k, 7, flySeed) * n, sp: 3 + K.hash(k, 8, flySeed) * 4, ph: K.hash(k, 9, flySeed) * TAU,
      })) : [];
      const hasCampfire = !leg && (nightName === 'Campfire' || campName === 'Canyon Mesa');
      const cfx = Math.max(4, Math.round(ax - w - 3)), cfy = gy + 2;

      const tubeL = 13, aims = [-0.75, -0.45, 0.55, -0.95, 0.72];
      let aim = -0.7, aimTo = null, aimT = -99, lastT = 0;
      let lanternSurge = 0, waveBoost = 0, tapSeq = 0;
      const tapStars = [], tapFlies = [], shockwaves = [];
      const TL = K.layer(n);
      const stars = starfield(seed, (!leg && skyName === 'Milky Way') ? 52 : 38, n, H - 3, (x, y) => (!moon && !(leg && leg.id === 2)) || Math.hypot(x - mx, y - my) > 7);
      const auroraCols = pal(['#38b8a8', '#6088d8', '#9868c8']);

      return (t) => {
        const dt = clamp(t - lastT, 0, 0.2); lastT = t;
        const invX = ux => (flip ? (1 - ux) * n : ux * n);

        for (const tp of g.input.taps()) {
          tapSeq++;
          const x = invX(tp.x), y = tp.y * n;
          if (y < H + 2) {
            aimTo = clamp(Math.atan2(x - tx, ty - y), -1.15, 1.15);
            aimT = t;
            tapStars.push({ x, y, t0: t, id: tapSeq });
            if (leg && leg.id === 1) shockwaves.push({ t0: t, spd: 20 });
          } else if (Math.abs(x - ax) < w + 5 && y >= ay - 2 && y <= gy + 4) {
            lanternSurge = 2.0;
            waveBoost = 2.2;
            if (leg && leg.id === 1) shockwaves.push({ t0: t, spd: 24 });
            for (let k = 0; k < 5; k++) {
              tapFlies.push({ x: ax + (K.hash(tapSeq, k, 1) - 0.5) * 10, y: gy - 3 - K.hash(tapSeq, k, 2) * 8, vx: (K.hash(tapSeq, k, 3) - 0.5) * 7, vy: -3 - K.hash(tapSeq, k, 4) * 5, t0: t });
            }
          } else {
            if (leg && leg.id === 1) shockwaves.push({ t0: t, spd: 22 });
            for (let k = 0; k < 6; k++) {
              tapFlies.push({ x: x + (K.hash(tapSeq, k, 5) - 0.5) * 4, y, vx: (K.hash(tapSeq, k, 6) - 0.5) * 6, vy: -4 - K.hash(tapSeq, k, 7) * 5, t0: t });
            }
          }
        }
        let dragPt = null;
        if (g.input.down && g.input.inside) {
          const dx1 = invX(g.input.x), dy1 = g.input.y * n;
          dragPt = [dx1, dy1];
          if (dy1 < H + 4) {
            aimTo = clamp(Math.atan2(dx1 - tx, ty - dy1), -1.15, 1.15);
            aimT = t;
          } else if (Math.abs(dx1 - ax) < w + 4) {
            lanternSurge = Math.max(lanternSurge, 0.8);
            waveBoost = Math.max(waveBoost, 0.8);
          }
        }
        lanternSurge = Math.max(0, lanternSurge - dt);
        waveBoost = Math.max(0, waveBoost - dt);

        d.set(bg.d);
        if (!leg && skyName === 'Aurora') drawAurora(g, t, H, auroraCols, seed);
        drawStars(g, stars, t, SC);

        // Hex-Pulse Arena: expanding neon shockwaves across the hex grid + trailing hard-light arcs overhead!
        if (leg && leg.id === 1) {
          // 1. Expanding neon shockwaves illuminating precomputed hexagonal energy grid edges!
          const period = legSub.arcName === 'Shockwave' ? 1.65 : 2.35;
          const w1 = ((t % period) / period) * 34;
          const w2 = (((t + period * 0.5) % period) / period) * 34;
          const activeWaves = [w1, w2];
          for (let i = shockwaves.length - 1; i >= 0; i--) {
            const rTap = (t - shockwaves[i].t0) * shockwaves[i].spd;
            if (rTap > 36) { shockwaves.splice(i, 1); continue; }
            activeWaves.push(rTap);
          }
          const hexArr = legSub.hexArr;
          for (let i = 0; i < hexArr.length; i += 3) {
            const idx = hexArr[i], rd = hexArr[i + 1] * 0.1, kind = hexArr[i + 2];
            let best = 99;
            for (let wj = 0; wj < activeWaves.length; wj++) {
              const dd = Math.abs(rd - activeWaves[wj]);
              if (dd < best) best = dd;
            }
            if (best < 1.35) d[idx] = WHITE;
            else if (best < 2.8) d[idx] = kind === 1 ? legSub.acc[3] : RIM;
            else if (best < 4.5) d[idx] = addL(d[idx], kind === 1 ? legSub.acc[2] : LAMP[2], 0.55);
          }

          // 2. Trailing neon light arcs streaking across the upper arena sky!
          if (legSub.arcName === 'Light Cycles') {
            // Crisp 90-degree neon light-cycle trails racing across upper arena dome
            for (let k = 0; k < 3; k++) {
              const cycCol = k === 1 ? legSub.acc : LAMP;
              const sp = (t * (14 + k * 4) + k * 23) % 72;
              const dir = (k & 1) ? -1 : 1;
              const yBase = 4 + k * 6;
              for (let q = 0; q < 14; q++) {
                const s = sp - q;
                if (s < 0 || s > 64) continue;
                let lx, ly;
                if (s < 24) { lx = dir > 0 ? s : n - 1 - s; ly = yBase; }
                else if (s < 32) { lx = dir > 0 ? 24 : n - 25; ly = yBase + (s - 24); }
                else { lx = dir > 0 ? s - 8 : n - 1 - (s - 8); ly = yBase + 8; }
                lx = Math.round(lx); ly = Math.round(ly);
                if (lx >= 0 && lx < n && ly >= 1 && ly < H) {
                  const a = 1 - q / 14;
                  d[ly * n + lx] = q === 0 ? WHITE : mix(d[ly * n + lx], q < 5 ? cycCol[3] : cycCol[2], a);
                }
              }
            }
          } else {
            // Sweeping trailing parabolic light arcs arcing gracefully across the arena dome!
            const nArcs = legSub.arcName === 'Orbit Beams' ? 3 : 2;
            for (let k = 0; k < nArcs; k++) {
              const arcCol = k === 1 ? legSub.acc : LAMP;
              const phase = (t * (0.42 + k * 0.14) + k * 0.37) % 1;
              const yPeak = 3 + k * 5;
              const dir = (k & 1) ? -1 : 1;
              for (let q = 0; q < 16; q++) {
                const u = phase - q * 0.022;
                if (u < 0 || u > 1) continue;
                const x1 = dir > 0 ? u * (n - 2) + 1 : (1 - u) * (n - 2) + 1;
                const y1 = H - 2 - Math.sin(u * Math.PI) * (H - 2 - yPeak);
                const xi = Math.round(x1), yi = Math.round(y1);
                if (xi >= 0 && xi < n && yi >= 1 && yi < H) {
                  const a = 1 - q / 16;
                  d[yi * n + xi] = q === 0 ? WHITE : addL(d[yi * n + xi], q < 5 ? arcCol[3] : arcCol[2], a * 0.9);
                  if (q < 3) glow(g, xi, yi, 2.2, arcCol[2], 2, 0.25 * a, true);
                }
              }
            }
          }
        }

        // Lakeside water reflection behind camp
        if (!leg && campName === 'Lakeside') {
          for (let y = lakeY0; y <= lakeY1; y++) {
            const sy = Math.max(0, H - (y - lakeY0) * 2), wob = Math.round(Math.sin(y * 2 + t * 1.4) * 1.2);
            for (let x = 0; x < n; x++) {
              const src = d[sy * n + clamp(x + wob, 0, n - 1)];
              let c = mix(src, hx('#071022'), 0.42);
              if (Math.abs(x - ax) < 8 && ((x + y + Math.floor(t * 2)) % 3 === 0)) c = mix(c, LAMP[1], 0.35);
              d[y * n + x] = c;
            }
          }
        }

        // Telescope aim & smooth tracking
        const slot = Math.floor(t / 7);
        const activeAim = (t - aimT < 9 && aimTo !== null) || dragPt !== null;
        const want = activeAim && aimTo !== null ? aimTo : aims[(slot + seed) % aims.length] + Math.sin(t * 0.13) * 0.06;
        aim += (want - aim) * Math.min(1, dt * (dragPt ? 9 : 2.2));

        // Lantern flicker + surge
        const surgeMul = 1 + lanternSurge * 0.18;
        const fl = (1 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 13.1 + 1)) * surgeMul;

        // Warm pool on the ground in front of the tent
        glow(g, ax + 1, gy + 2, 17 * fl, LAMP[1], 5, Math.min(0.5, 0.32 * surgeMul), true, 0.32);

        // Grass tufts warmed by lantern
        for (let i = 0; i < tufts.length; i++) {
          const tf = tufts[i];
          const lit = Math.max(0, 1 - Math.hypot(tf.x - ax, (tf.y - gy) * 3) / 18);
          const c = mix(MEAD[4], LAMP[1], lit * 0.75), sw = Math.sin(t * 0.9 + tf.ph) > 0.6 ? 1 : 0;
          for (let q = 0; q <= tf.h; q++) put(g, tf.x + (q === tf.h ? sw : 0), tf.y - q, c);
          put(g, tf.x - 1, tf.y, c);
        }

        // Guy ropes (Moonbase power cable / Hex-Pulse neon laser tethers!)
        if (leg && leg.id === 2) {
          for (let x = Math.round(ax + w); x <= tx; x++) {
            const cy1 = Math.round(gy + 1 + Math.sin((x - ax) * 0.35) * 1.2);
            put(g, x, cy1, ((x - Math.floor(t * 6)) & 3) === 0 ? LAMP[3] : SCP[1]);
          }
        } else if (leg && leg.id === 1) {
          line(g, ax, ay - 1, pegs[0][0], pegs[0][1], (x, y) => put(g, x, y, mix(d[y * n + x], legSub.acc[2], 0.85)));
          line(g, Math.round(A2[0]), Math.round(A2[1]) - 1, pegs[1][0], pegs[1][1], (x, y) => put(g, x, y, mix(d[y * n + x], RIM, 0.7)));
          for (const [px, py] of pegs) { put(g, px, py, legSub.acc[3]); put(g, px, py - 1, WHITE); }
        } else if (!isDome) {
          line(g, ax, ay - 1, pegs[0][0], pegs[0][1], (x, y) => put(g, x, y, mix(hx('#3a3440'), LAMP[1], 0.35)));
          if (!isBell) line(g, Math.round(A2[0]), Math.round(A2[1]) - 1, pegs[1][0], pegs[1][1], (x, y) => put(g, x, y, mix(hx('#2e2a38'), LAMP[1], 0.2)));
          else line(g, ax, ay - 1, Math.round(ax + w + 7), gy + 2, (x, y) => put(g, x, y, mix(hx('#3a3440'), LAMP[1], 0.3)));
          for (const [px, py] of pegs) { put(g, px, py, hx('#8a8494')); put(g, px, py - 1, hx('#5a5464')); }
        }

        // Camper silhouette inside (bolder, waves enthusiastically when tent is tapped!)
        const sxp = ax - 1.2 + Math.sin(t * 0.45) * 0.7 + Math.sin(t * 0.17) * 0.5;
        const lean = Math.sin(t * 0.31) * 0.5;
        const sip = waveBoost > 0 ? 1 : clamp(Math.sin(t * 0.6 + 1) * 3 - 2, 0, 1);
        const wave = waveBoost > 0 ? Math.sin(t * 14) * 1.4 : 0;
        const shadow = (x, y) => {
          const cx = x + 0.5, cy = y + 0.5, hy = gy - 8.6, hxp = sxp + lean;
          if ((cx - hxp) * (cx - hxp) + (cy - hy) * (cy - hy) < 6.2) return true;
          if (cy > gy - 6.8 && cy < gy) {
            const hw = 1.9 + Math.min(2.2, (cy - (gy - 6.8)) * 0.9);
            if (Math.abs(cx - (sxp + lean * 0.4)) < hw) return true;
          }
          if (sip > 0 && Math.abs(cx - (hxp + 3.0 + wave * 0.4)) < 0.85 && cy > gy - 6.2 - sip * 3.8 && cy < gy - 4) return true;
          if (waveBoost > 0 && Math.abs(cx - (hxp - 2.8 - wave * 0.4)) < 0.85 && cy > gy - 9.8 && cy < gy - 5) return true;
          return false;
        };

        // Draw precomputed roof & front cells
        for (let i = 0; i < roofCells.length; i++) {
          const rc = roofCells[i];
          const c = (leg && leg.id === 1)
            ? (rc[2] === 3 ? WHITE : rc[2] === 0 ? RIM : (rc[3] / fl < 0.85 ? CV[1] : CV[0]))
            : (rc[2] === 3 ? mix(CV[2], RIM, 0.2) : rc[2] === 0 ? CV[0] : (rc[3] / fl < 1 ? CV[2] : CV[1]));
          put(g, rc[0], rc[1], c);
        }
        for (let i = 0; i < frontCells.length; i++) {
          const fc = frontCells[i], x = fc[0], y = fc[1], dl = fc[2] / fl;
          if (fc[5]) {
            put(g, x, y, (leg && leg.id === 1) ? (fc[3] ? WHITE : RIM) : INK);
            continue;
          }
          let k = dl < 0.24 ? 4 : dl < 0.74 ? 3 : 2;
          if (shadow(x, y)) k = (leg && leg.id === 1) ? 0 : 1;
          if (fc[3]) k = Math.min(k, 1);
          if (y === gy) k = (leg && leg.id === 1) ? 4 : 0;
          if (fc[4] && k > 1) k--;
          put(g, x, y, CV[k]);
        }
        // Door opening / Lunar airlock porthole / Hard-Light energy portal
        if (leg && leg.id === 2) {
          rect(g, Math.round(ax + 3), gy - 6, 4, 5, SCP[1]);
          rect(g, Math.round(ax + 4), gy - 5, 2, 3, CV[4]);
          // Comms antenna on top of lunar dome
          rect(g, ax, ay - 4, 1, 4, SCP[2]); put(g, ax, ay - 5, (Math.sin(t * 5) > 0) ? hx('#ff5850') : hx('#8a2824'));
        } else if (leg && leg.id === 1) {
          // Hard-Light Prism energy doorway + glowing apex emitter spire!
          for (let y = gy - 4; y < gy; y++) for (let x = ax + 1; x <= ax + 1 + (y - (gy - 4)); x++) {
            put(g, x, y, ((y + Math.floor(t * 4)) & 1) ? WHITE : legSub.acc[3]);
          }
          put(g, ax, ay - 1, RIM); put(g, ax, ay - 2, WHITE);
          glow(g, ax, ay - 2, 3.8, RIM, 2, 0.42, true);
        } else {
          for (let y = gy - 4; y < gy; y++) for (let x = ax + 1; x <= ax + 1 + (y - (gy - 4)); x++) put(g, x, y, y < gy - 2 ? CV[4] : LAMP[3]);
          put(g, ax, ay - 1, hx('#5a4430')); put(g, ax, ay - 2, hx('#8a6a48'));
          if (isBell) {
            // Little pennant fluttering at bell tent peak
            const flg = Math.sin(t * 4) > 0 ? 1 : 0;
            put(g, ax, ay - 3, hx('#8a6a48')); put(g, ax + 1, ay - 3, LAMP[2]); put(g, ax + 2, ay - 3 + flg, LAMP[3]);
          }
        }

        // Optional crackling campfire beside tent
        if (hasCampfire) {
          glow(g, cfx, cfy - 1, 7, LAMP[1], 3, 0.3, true, 0.55);
          rect(g, cfx - 2, cfy, 4, 1, hx('#4a2c1c'));
          const f1 = Math.sin(t * 11) > 0 ? 1 : 0;
          put(g, cfx - 1, cfy - 1, LAMP[1]); put(g, cfx, cfy - 1, LAMP[3]); put(g, cfx + 1, cfy - 1, LAMP[2]);
          put(g, cfx + f1 - 1, cfy - 2, LAMP[3]); put(g, cfx, cfy - 2 - f1, LAMP[2]);
          for (let k = 0; k < 3; k++) {
            const sp = (t * 0.9 + k * 0.33) % 1;
            put(g, Math.round(cfx + Math.sin(t * 3 + k * 2) * 1.8), Math.round(cfy - 3 - sp * 8), sp < 0.5 ? LAMP[3] : LAMP[1]);
          }
        }

        // ---- Telescope + Luminous Constellation Sight-Beam when actively aimed! ----
        const legC = SCP[1], legL = mix(SCP[2], LAMP[2], 0.3);
        line(g, tx, ty, tx - 5, tgy, (x, y) => put(g, x, y, legL));
        line(g, tx, ty, tx + 4, tgy, legC);
        line(g, tx, ty, tx + 1, tgy + 1, legC);
        const ux = Math.sin(aim), uy = -Math.cos(aim), back = 3;
        const lensX = tx + ux * (tubeL + 0.5), lensY = ty - 1 + uy * (tubeL + 0.5);

        if (activeAim || (leg && (leg.id === 0 || leg.id === 1))) {
          const beamLen = activeAim ? 22 : (leg && leg.id === 1 ? 18 : 12);
          const bCol = (leg && leg.id === 1) ? legSub.acc[3] : (leg && leg.id === 0) ? RIM : LAMP[3];
          for (let q = 1; q <= beamLen; q++) {
            const bx = Math.round(lensX + ux * q), by = Math.round(lensY + uy * q);
            if (bx < 0 || bx >= n || by < 0 || by >= n) break;
            const a = (activeAim ? 0.45 : (leg && leg.id === 1 ? 0.42 : 0.2)) * (1 - q / (beamLen + 2));
            d[by * n + bx] = addL(d[by * n + bx], bCol, a);
          }
          if (leg && leg.id === 1) {
            const rx1 = Math.round(lensX + ux * Math.min(beamLen - 2, 14)), ry1 = Math.round(lensY + uy * Math.min(beamLen - 2, 14));
            if (rx1 > 1 && rx1 < n - 2 && ry1 > 1 && ry1 < H) {
              put(g, rx1 - 2, ry1, legSub.acc[2]); put(g, rx1 + 2, ry1, legSub.acc[2]);
              put(g, rx1, ry1 - 2, legSub.acc[2]); put(g, rx1, ry1 + 2, legSub.acc[2]);
            }
          }
        }

        for (let q = -back * 2; q <= tubeL * 2; q++) {
          const cx = tx + ux * q / 2, cy = ty - 1 + uy * q / 2, end = q > tubeL * 2 - 6, wq = end ? 1.4 : 0.9;
          for (let ww = -wq; ww <= wq; ww += 0.5) {
            const x = Math.round(cx - uy * ww), y = Math.round(cy + ux * ww), sd = ww * (ux >= 0 ? 1 : -1);
            put(TL, x, y, end && q > tubeL * 2 - 2 ? SCP[0] : sd < -0.4 ? SCP[3] : sd > 0.4 ? SCP[1] : SCP[2]);
          }
        }
        rect(TL, tx - 1, ty - 1, 2, 2, SCP[0]);
        const ex = Math.round(tx - ux * 2.5 - uy * 1.6), ey = Math.round(ty - 1 - uy * 2.5 + ux * 1.6);
        rect(TL, ex, ey, 1, 2, hx('#2a2a36'));
        K.commit(g, TL, INK);
        put(g, Math.round(lensX), Math.round(lensY), (leg && leg.id === 1) ? WHITE : hx('#a8c8f8'));
        glow(g, tx - 3, ty, 6, LAMP[1], 3, 0.18, true);

        // Tapped sky constellation bursts
        for (let i = tapStars.length - 1; i >= 0; i--) {
          const ts = tapStars[i], age = t - ts.t0;
          if (age > 2.2) { tapStars.splice(i, 1); continue; }
          const a = age < 0.2 ? age / 0.2 : Math.max(0, 1 - (age - 0.2) / 2.0);
          glow(g, ts.x, ts.y, 4.5, RIM, 3, 0.42 * a, true);
          const sx = Math.round(ts.x), sy = Math.round(ts.y);
          put(g, sx, sy, WHITE);
          for (let k = 0; k < 4; k++) {
            const ang = k * 1.57 + K.hash(ts.id, k, 9), r1 = 2 + K.hash(ts.id, k, 10) * 3.5;
            const px1 = Math.round(ts.x + Math.cos(ang) * r1), py1 = Math.round(ts.y + Math.sin(ang) * r1);
            if (px1 >= 0 && px1 < n && py1 >= 0 && py1 < H) {
              line(g, sx, sy, px1, py1, (lx1, ly1) => { d[ly1 * n + lx1] = mix(d[ly1 * n + lx1], RIM, 0.35 * a); });
              put(g, px1, py1, mix(SC[1], WHITE, a));
            }
          }
        }

        // Fireflies / spores / moon dust (gently attracted toward cursor when dragging!)
        for (let i = 0; i < flies.length; i++) {
          const f = flies[i];
          let fx1 = f.x + Math.sin(t * f.sp + f.ph) * 6, fy1 = f.y + Math.sin(t * f.sp * 1.4 + f.ph * 2) * 3;
          if (dragPt) { fx1 += (dragPt[0] - fx1) * 0.28; fy1 += (dragPt[1] - fy1) * 0.28; }
          // Keep standard meadow fireflies clear of the tent's brightest core
          if (!leg && Math.abs(fx1 - ax) < w * 0.65 && fy1 > ay + 3 && fy1 < gy) fx1 += (fx1 < ax ? -6 : 6);
          const x = Math.round(fx1), y = Math.round(fy1), on = 0.5 + 0.5 * Math.sin(t * f.bl + f.ph);
          if (on < 0.28 || x < 0 || x >= n || y < 0 || y >= n) continue;
          glow(g, x + 0.5, y + 0.5, 2.5, flyCol[0], 2, 0.24 * on, true);
          put(g, x, y, mix(flyCol[1], flyCol[2], on));
        }
        // Tapped firefly bursts
        for (let i = tapFlies.length - 1; i >= 0; i--) {
          const tf = tapFlies[i], age = t - tf.t0;
          if (age > 1.5) { tapFlies.splice(i, 1); continue; }
          const x = Math.round(tf.x + tf.vx * age), y = Math.round(tf.y + tf.vy * age), a = 1 - age / 1.5;
          if (x >= 0 && x < n && y >= 0 && y < n) {
            glow(g, x + 0.5, y + 0.5, 2.5, flyCol[0], 2, 0.35 * a, true);
            put(g, x, y, mix(flyCol[1], WHITE, a));
          }
        }
        // Falling snow on Alpine Snow camp
        for (let i = 0; i < snows.length; i++) {
          const sn = snows[i];
          const x = Math.round((sn.x + Math.sin(t * 1.1 + sn.ph) * 2.5 + n) % n);
          const y = Math.round((sn.y + t * sn.sp) % n);
          put(g, x, y, mix(d[y * n + x], hx('#dce8ff'), 0.72));
        }

        // Standard-only extra diversity traits (Ground & Lantern Glow string) + Rare Find overlays
        if (!leg) {
          const gx1 = 5, gy1 = clamp(gy + 3, H + 4, n - 4);
          if (groundEx === 'Wildflowers') {
            const fc = [hx('#f4d268'), hx('#f092a4'), hx('#b8ccf4')];
            for (let k = 0; k < 5; k++) {
              const wx1 = 3 + k * 3 + (k > 2 ? 22 : 0), wy1 = gy1 + (k & 1);
              if (wx1 < n - 1 && wy1 < n - 1) { put(g, wx1, wy1, hx('#2c4e36')); put(g, wx1, wy1 - 1, fc[k % 3]); }
            }
          } else if (groundEx === 'Flat Stones') {
            for (const [sx1, sy1, rw] of [[4, gy1, 3], [8, gy1 + 1, 2], [ax + 4, gy1 + 1, 3], [ax + 9, gy1 + 2, 2]]) {
              rect(g, sx1, sy1, rw, 1, hx('#687488')); put(g, sx1, sy1, hx('#98a4b8'));
            }
          } else if (groundEx === 'Wooden Sign') {
            rect(g, gx1, gy1 - 5, 1, 6, hx('#6c4a2e'));
            rect(g, gx1 - 2, gy1 - 6, 5, 2, hx('#9a6c44'));
            put(g, gx1 + 3, gy1 - 5, hx('#c49664'));
          } else if (groundEx === 'Log Bench') {
            rect(g, gx1 - 2, gy1 - 1, 7, 2, hx('#64422a'));
            rect(g, gx1 - 2, gy1 - 1, 7, 1, hx('#8c603e'));
            put(g, gx1 - 1, gy1 + 1, hx('#3e281a')); put(g, gx1 + 3, gy1 + 1, hx('#3e281a'));
          } else if (groundEx === 'Camp Banner') {
            rect(g, gx1, gy1 - 8, 1, 9, hx('#8a6842'));
            const flg = Math.sin(t * 3.5) > 0 ? 1 : 0;
            rect(g, gx1 + 1, gy1 - 8, 3, 2, hx('#d8504c'));
            put(g, gx1 + 4, gy1 - 8 + flg, hx('#f4c458'));
          }
          if (glowEx === 'Lantern String') {
            const xA = ax + 2, yA = ay + 1, xB = tx - 1, yB = ty - 1;
            for (let k = 1; k <= 4; k++) {
              const u = k / 5;
              const bx1 = Math.round(xA + (xB - xA) * u), by1 = Math.round(yA + (yB - yA) * u + Math.sin(u * Math.PI) * 3.5);
              const tw = 0.6 + 0.4 * Math.sin(t * 3.5 + k * 1.5);
              put(g, bx1, by1, LAMP[3]);
              glow(g, bx1, by1, 2.2, LAMP[2], 2, 0.28 * tw, true);
            }
          }
          if (rf.tier === 1) {
            // Rare · Zodiac Ring: delicate golden star-constellation arc with shimmering connecting starlight threads above the tent
            const zPts = [[7, 6], [13, 4], [20, 5], [27, 3], [34, 5], [40, 8], [32, 10]];
            const pulse = 0.25 + 0.16 * Math.sin(t * 2.2);
            for (let k = 0; k < zPts.length - 1; k++) {
              const [x1, y1] = zPts[k], [x2, y2] = zPts[k + 1];
              line(g, x1, y1, x2, y2, (lx1, ly1) => { if (ly1 < H - 1) d[ly1 * n + lx1] = mix(d[ly1 * n + lx1], hx('#ffd884'), pulse); });
            }
            for (let k = 0; k < zPts.length; k++) {
              const [sx1, sy1] = zPts[k], hi = ((Math.floor(t * 3.5) + k) % 4) === 0;
              put(g, sx1, sy1, hi ? WHITE : hx('#ffe69c'));
              if (hi) { put(g, sx1 - 1, sy1, hx('#ffd074')); put(g, sx1 + 1, sy1, hx('#ffd074')); }
            }
          } else if (rf.tier === 2) {
            // Secret · Fox Visitor: curious little red fox with white-tipped fluffy tail sitting at the edge of the tent glow!
            const fx1 = clamp(tx - 8, 8, n - 10), fy1 = clamp(gy + 1, H + 3, n - 5);
            const fRed = hx('#d85c28'), fHi = hx('#f48e48'), fDk = hx('#7a2c16'), fCr = hx('#fff2dc');
            const wag = Math.sin(t * 4.5) > 0.25 ? -1 : 0;
            // fluffy tail curving out with white tip
            put(g, fx1 + 3, fy1, fRed); put(g, fx1 + 4, fy1 - 1 + wag, fHi); put(g, fx1 + 5, fy1 - 1 + wag, fCr);
            // sitting body + cream chest
            rect(g, fx1 - 1, fy1 - 2, 4, 3, fRed);
            rect(g, fx1 - 1, fy1 - 1, 2, 2, fCr);
            put(g, fx1 + 1, fy1 - 2, fHi);
            // head + pointed dark-tipped ears + snout facing tent
            rect(g, fx1 - 2, fy1 - 5, 4, 3, fRed);
            put(g, fx1 - 2, fy1 - 6, fDk); put(g, fx1 + 1, fy1 - 6, fDk);
            put(g, fx1 - 3, fy1 - 3, fCr); put(g, fx1 - 3, fy1 - 4, INK); // nose
            put(g, fx1 - 1, fy1 - 4, WHITE); // bright eye catching lantern light
            put(g, fx1 - 1, fy1 + 1, fDk); put(g, fx1 + 1, fy1 + 1, fDk); // little dark paws
          }
        }

        if (flip) mirrorBuf(d, n);
      };
    },
  });

  // ================================================================ 3. CAMPERVAN
  const VAN_BODIES = {
    Sage: ['#2a443c', '#46705a', '#6c9a7c', '#a8c8a4'],
    Sky: ['#283e5e', '#40688e', '#6894b6', '#a8cade'],
    Coral: ['#5e2a2a', '#9a4a3c', '#c87058', '#eca88a'],
    Mustard: ['#5e4216', '#9a7226', '#c89c3a', '#ecc874'],
  };
  const DUSKS = {
    Rose: { sky: ['#0c1030', '#141a40', '#20244e', '#342e5c', '#5a3c66', '#8a4c6a', '#b8646a'], hill: '#1a1630', glow: '#e0866a' },
    Amber: { sky: ['#0c1030', '#141c42', '#222a52', '#38365e', '#604462', '#94585a', '#c8784e'], hill: '#1c1628', glow: '#f0a050' },
    Lilac: { sky: ['#0a0e2c', '#12183c', '#1c224c', '#2c2c5a', '#463a68', '#6a4c78', '#9a6a8a'], hill: '#181632', glow: '#c08aa0' },
    'Blue Hour': { sky: ['#080c26', '#0e1434', '#161e44', '#202a54', '#2e3a64', '#424e74', '#5e6684'], hill: '#121630', glow: '#8a94b4' },
  };

  add({
    name: 'Campervan', countTraits: ["Roof","Dusk","Shore","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the van or awning to cycle fairy lights and toggle headlights, tap the kettle for a steam whistle burst, or tap and drag across the lake to send glowing ripples and starlight reflections.',
    recipe: 'A cosy rounded campervan parked by a lake at dusk (with classic, pop-top, kayak, or cargo rack roof), its sliding door open on a warm lit room, fairy lights twinkling under a striped awning, and a kettle steaming on a camp stove. Tap the van for lights & headlights, tap the kettle for steam, or drag across the water for ripples.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Campervan', ['Retro Arcade Sunset', 'Snowglobe Winter', 'Floating Houseboat']);

      // Unconditional standard draws so R never shifts
      const bodyName = wchoose(R, g, 'Sage', [['Sage', 28], ['Sky', 26], ['Coral', 24], ['Mustard', 22]]);
      const roofName = wchoose(R, g, 'Classic', [['Classic', 38], ['Pop-Top', 26], ['Kayak', 22], ['Cargo Rack', 14]]);
      const duskName = wchoose(R, g, 'Rose', [['Rose', 30], ['Amber', 28], ['Lilac', 24], ['Blue Hour', 18]]);
      const shoreName = wchoose(R, g, 'Pines', [['Pines', 36], ['Mountains', 28], ['Lighthouse', 20], ['Hills', 16]]);
      const lightsName = wchoose(R, g, 'Warm', [['Warm', 45], ['Party', 30], ['Lanterns', 15], ['Fireflies', 10]]);
      const flip0 = g.home ? (R(), false) : R.bool();
      const Hs0 = g.home ? 20 : R.int(19, 23), LsOff0 = g.home ? 12 : R.int(10, 13);
      const gy0 = g.home ? 43 : R.int(42, 44), L0 = g.home ? 31 : R.int(29, 32), x0_0 = g.home ? 2 : R.int(1, 3);
      const chair0 = g.home ? (R(), true) : R.bool(0.65), tblOff0 = g.home ? 0 : R.int(0, 2);
      const cushion = R.pick([pal(['#6a2a3a', '#a8485a', '#d8788a']), pal(['#1e4a52', '#2e7480', '#56a2a6']), pal(['#5a4a1c', '#9a7e2e', '#ccaa4a'])]);
      const awn = R.pick([['#c8c0b0', '#a8483e'], ['#d0c8b4', '#3e6a78'], ['#c8b890', '#5e7a4a']]).map(hx);
      const kettleC = g.home ? (R(), pal(['#5a1a1e', '#9a2e2e', '#d0564a', '#f0a090'])) : R.pick([pal(['#5a1a1e', '#9a2e2e', '#d0564a', '#f0a090']), pal(['#3a3e4e', '#6a7082', '#a8aebe', '#e8ecf4']), pal(['#1e4a3e', '#2e7460', '#4ea288', '#a8dcc4'])]);
      const moon0 = g.home ? (R(), false) : R.bool(0.42);
      const sunX0 = g.home ? 0.7 : R.range(0.3, 0.8), mX0 = R.range(0.55, 0.9) * n, mY0 = R.range(5, 10);
      const ph = R.range(0, 9), bph = R.range(0, 9);
      const propSeed = R.int(1, 9999);

      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const flip = leg ? leg.R.bool() : flip0;
      const Hs = leg ? (leg.id === 2 ? 18 : leg.R.int(19, 22)) : Hs0;
      const Ls = leg && leg.id === 2 ? n + 4 : Hs + (leg ? leg.R.int(11, 13) : LsOff0);
      const gy = leg && leg.id === 2 ? 39 : (leg ? leg.R.int(42, 44) : gy0);
      const L = leg ? leg.R.int(29, 31) : L0, vh = 16;
      const x0 = leg && leg.id === 2 ? 9 : (leg ? leg.R.int(1, 3) : x0_0);
      const yb = gy - 3, yt = yb - vh, x1 = x0 + L;
      const dx0 = x0 + 12, dx1 = x0 + 20, dTop = yt + 7;
      const chair = leg ? (leg.id !== 2 && leg.R.bool(0.6)) : chair0;
      const tblX = Math.min(n - 10, x1 + (chair ? 7 : 3) + (leg ? 0 : tblOff0));

      // ---- Palette & Legendary transformation setup ----
      let SKY, VB, CREAM, LAMP, INK, GLOW, GRASS, WATER, HILL, SC, bulbsW, bulbsP, legSub = {};
      let rf = { tier: 0, label: 'None', R: null }, decalEx = 'Cream Stripe', lakeEx = 'Reeds';
      if (!leg) {
        rf = rareOf(g, 'Campervan', 'Paper Lanterns', 'Lake Swan');
        const E = extraOf(g, 'Campervan');
        decalEx = g.home ? 'Cream Stripe' : E.pick(['Cream Stripe', 'Wave Band', 'Mountain Trim', 'Checkered Trim', 'Sunburst']);
        lakeEx = g.home ? 'Reeds' : E.pick(['Reeds', 'Wooden Jetty', 'Mooring Post', 'Lily Pads', 'Rowboat']);
        T(g, 'Van', bodyName); T(g, 'Roof', roofName); T(g, 'Dusk', duskName); T(g, 'Shore', shoreName);
        T(g, 'Decal', decalEx); T(g, 'Lakeside', lakeEx); T(g, 'Rare Find', rf.label);
        const DK = DUSKS[duskName];
        SKY = pal(DK.sky); VB = pal(VAN_BODIES[bodyName]); CREAM = pal(['#4a4656', '#787282', '#a49ca2', '#c8bcb4']);
        LAMP = pal(['#7a3a1e', '#c06a2a', '#f0a040', '#ffd27a', '#fff4d6']); INK = hx('#06060e'); GLOW = hx(DK.glow);
        GRASS = pal(['#06090c', '#0a1012', '#0e1616', '#141e1c', '#1c2822']); WATER = hx('#0a0e22'); HILL = hx(DK.hill);
        SC = [mix(SKY[2], WHITE, 0.2), mix(SKY[3], WHITE, 0.45), hx('#e8eaff')];
        bulbsW = pal(['#ffd27a', '#ffe8b0', '#ffc070']); bulbsP = pal(['#ff8a7a', '#ffd27a', '#8ad8e8', '#ffe8b0']);
      } else if (leg.id === 0) {
        // LEGENDARY 1: Retro Arcade Sunset (Outrun Synthwave)
        const palName = leg.R.pick(['Miami Dusk', 'Laser Amber', 'Cyber Teal']);
        const horName = leg.R.pick(['Palm Cove', 'Wireframe Peaks', 'Arcade Skyline']);
        const decName = leg.R.pick(['Racing Stripe', 'Sunset Wave', 'Chrome Trim']);
        T(g, 'Palette', palName); T(g, 'Horizon', horName); T(g, 'Decal', decName); T(g, 'Roof', roofName);
        legSub = { palName, horName, decName, retSeed: leg.R.int(1, 9999) };
        INK = hx('#0e061c'); WATER = hx('#120828');
        if (palName === 'Miami Dusk') {
          SKY = pal(['#0e0622', '#1c0c3c', '#34145a', '#581e78', '#8c2c8c', '#c84492', '#f4768c']);
          GLOW = hx('#ff58a8'); HILL = hx('#180a30');
          VB = pal(['#281848', '#48287c', '#7440b4', '#b474f0']);
          CREAM = pal(['#3c4e74', '#6088b8', '#90c8e8', '#d4f4ff']);
          LAMP = pal(['#982c68', '#d84c88', '#ff88a8', '#ffd298', '#fff4d8']);
          GRASS = pal(['#100824', '#180c34', '#221248', '#301a60', '#442680']);
          legSub.gridC = hx('#40d8f0'); legSub.sunC = pal(['#ff4898', '#ff7c68', '#ffb84c', '#fff088']);
        } else if (palName === 'Laser Amber') {
          SKY = pal(['#12081c', '#240e2e', '#401642', '#68224e', '#9c3650', '#d05848', '#f68e44']);
          GLOW = hx('#ff9c48'); HILL = hx('#200c24');
          VB = pal(['#421828', '#74283c', '#b04050', '#e87878']);
          CREAM = pal(['#5c483c', '#987c64', '#d4b48c', '#f8e4b8']);
          LAMP = pal(['#983c18', '#d86c28', '#ffaa44', '#ffe088', '#fff8d4']);
          GRASS = pal(['#180a1c', '#26102a', '#38183c', '#4e2250', '#683068']);
          legSub.gridC = hx('#ff7858'); legSub.sunC = pal(['#ff5848', '#ff9440', '#ffd050', '#fff8a0']);
        } else {
          SKY = pal(['#060c24', '#0c183c', '#142858', '#1e3c78', '#2c5896', '#4482b4', '#74b8d4']);
          GLOW = hx('#58e0f0'); HILL = hx('#0c1430');
          VB = pal(['#18364e', '#285a7c', '#408cb4', '#78ccf0']);
          CREAM = pal(['#48365c', '#745694', '#a880cc', '#e0bcff']);
          LAMP = pal(['#782c88', '#b448b8', '#ec7ce0', '#ffc4f4', '#fff0ff']);
          GRASS = pal(['#0a0c24', '#101436', '#18204c', '#222e66', '#304084']);
          legSub.gridC = hx('#d868f0'); legSub.sunC = pal(['#40b8f0', '#68dcf8', '#a8f0ff', '#eefcff']);
        }
        SC = [GLOW, CREAM[2], WHITE];
        bulbsW = pal(['#40d8f0', '#ff68a8', '#ffd268']); bulbsP = pal(['#ff4898', '#40d8f0', '#ffb84c', '#b878ff']);
      } else if (leg.id === 1) {
        // LEGENDARY 2: Snowglobe Winter
        const winName = leg.R.pick(['Aurora Frost', 'Alpenglow', 'Midnight Snow']);
        const paintName = leg.R.pick(['Crimson Chalet', 'Glacier Mint', 'Pine Timber']);
        const campProp = leg.R.pick(['Snowman', 'Fire Pit', 'Ski Rack']);
        T(g, 'Winter', winName); T(g, 'Paint', paintName); T(g, 'Camp', campProp); T(g, 'Roof', 'Snow Cap');
        legSub = { winName, paintName, campProp, winSeed: leg.R.int(1, 9999) };
        INK = hx('#0a1020'); WATER = hx('#182a44');
        if (winName === 'Alpenglow') {
          SKY = pal(['#0e1430', '#182046', '#282e5c', '#443e72', '#6e5282', '#a26e8e', '#d2969c']);
          GLOW = hx('#eca498'); HILL = hx('#242a46');
        } else if (winName === 'Aurora Frost') {
          SKY = pal(['#050c1e', '#08142c', '#0e203e', '#163052', '#204268', '#2e587e', '#467498']);
          GLOW = hx('#68c8c0'); HILL = hx('#16243a');
        } else {
          SKY = pal(['#060a1e', '#0a122e', '#101c40', '#182854', '#22386c', '#304c84', '#46649e']);
          GLOW = hx('#98b4e4'); HILL = hx('#142038');
        }
        VB = paintName === 'Crimson Chalet' ? pal(['#5c161e', '#94242c', '#c83c3c', '#ec786c'])
          : paintName === 'Glacier Mint' ? pal(['#244650', '#3c6e7a', '#609ea8', '#98d0d8'])
          : pal(['#422616', '#6e4224', '#9a6234', '#c88c52']);
        CREAM = pal(['#6c82a0', '#9cb4d0', '#c8dcf0', '#eef6ff']);
        LAMP = pal(['#8a3c18', '#cc6e24', '#f4a43c', '#ffd878', '#fff6d8']);
        GRASS = pal(['#283a56', '#3c5476', '#587498', '#82a0c0', '#b8d0e8']);
        SC = [CREAM[1], CREAM[2], WHITE];
        bulbsW = pal(['#ffd27a', '#ffe8b0', '#ff9468']); bulbsP = pal(['#ff6868', '#ffd27a', '#78d0f0', '#fff0c8']);
      } else {
        // LEGENDARY 3: Floating Houseboat
        const watName = leg.R.pick(['Lantern Festival', 'Misty Lotus', 'Starlight Drift']);
        const hullName = leg.R.pick(['Cedar Pontoon', 'Painted Skiff', 'Brass Steamer']);
        const sailName = leg.R.pick(['Canopy Bunting', 'Paper Lanterns', 'Fishing Pole']);
        T(g, 'Waters', watName); T(g, 'Hull', hullName); T(g, 'Rig', sailName); T(g, 'Roof', roofName);
        legSub = { watName, hullName, sailName, boatSeed: leg.R.int(1, 9999) };
        INK = hx('#060814');
        if (watName === 'Lantern Festival') {
          SKY = pal(['#0a0a24', '#141236', '#221a4a', '#38265c', '#5a3668', '#884c6c', '#ba6c6c']);
          GLOW = hx('#f0a060'); WATER = hx('#0e0c26'); HILL = hx('#181430');
        } else if (watName === 'Misty Lotus') {
          SKY = pal(['#081024', '#0e1a36', '#16284a', '#223a60', '#345078', '#4c6c90', '#7090ac']);
          GLOW = hx('#a8c4dc'); WATER = hx('#0a162c'); HILL = hx('#122038');
        } else {
          SKY = pal(['#040618', '#070b26', '#0c1238', '#121b4c', '#1a2662', '#26367a', '#384c92']);
          GLOW = hx('#8ca4e8'); WATER = hx('#060a20'); HILL = hx('#0e1430');
        }
        VB = hullName === 'Cedar Pontoon' ? pal(['#4a2c1c', '#7a4a2c', '#a86c42', '#d89c68'])
          : hullName === 'Painted Skiff' ? pal(['#1e4258', '#306884', '#5096b0', '#8cc8dc'])
          : pal(['#48361a', '#7c5c26', '#b48836', '#e8c05c']);
        CREAM = pal(['#564e58', '#847c86', '#b4aab0', '#e0d6d0']);
        LAMP = pal(['#8a3a18', '#cc6a24', '#f4a23c', '#ffd678', '#fff6d8']);
        GRASS = pal(['#1c1412', '#30221c', '#483428', '#644a38', '#84644c']);
        SC = [mix(SKY[3], WHITE, 0.28), mix(SKY[5], WHITE, 0.52), hx('#f0f4ff')];
        bulbsW = pal(['#ffd27a', '#ff9858', '#ffe8b0']); bulbsP = pal(['#ff7060', '#ffd27a', '#74d4e0', '#ffb8d8']);
      }

      // ---- Static background: sky, sun/moon, far shore, bank ----
      const bg = K.layer(n);
      grad(bg, 0, Hs + 1, SKY);
      const sunX = n * (leg ? leg.R.range(0.35, 0.72) : sunX0);
      if (leg && leg.id === 0) {
        // Retro Arcade huge segmented synthwave sun!
        const scx = Math.round(n * 0.54), scy = Hs - 2;
        glow(bg, scx, scy, 18, GLOW, 4, 0.28, true, 0.55);
        K.ell(bg, scx, scy, 9.5, 9.5, (x, y, nx, ny) => {
          if (y > Hs) return 0;
          if (ny > 0.05 && ((y - scy) % 2 === 0)) return 0;
          const idx = ny < -0.4 ? 3 : ny < 0.0 ? 2 : ny < 0.45 ? 1 : 0;
          return legSub.sunC[idx];
        });
      } else {
        glow(bg, sunX, Hs, 22, GLOW, 4, 0.24, true, 0.35);
      }

      const showMoon = (!leg && (moon0 || shoreName === 'Hills')) || (leg && leg.id === 1 && legSub.winName === 'Midnight Snow') || (leg && leg.id === 2 && legSub.watName === 'Misty Lotus');
      const mX = leg ? leg.R.range(0.62, 0.86) * n : mX0, mY = leg ? leg.R.range(5, 9) : mY0;
      if (showMoon) {
        glow(bg, mX, mY, 6, GLOW, 3, 0.28, true);
        K.ell(bg, mX, mY, 2.8, 2.8, (x, y, nx, ny) => (leg && leg.id === 1) ? (nx < 0.2 ? hx('#fff8e4') : hx('#dce4f4')) : (Math.hypot(nx + 0.55, ny + 0.2) > 0.92 ? (nx > 0.5 ? hx('#fff4dc') : hx('#e6dcc0')) : 0));
      }

      // Far shore silhouette
      const top = new Int16Array(n), HILL2 = mix(HILL, SKY[4], 0.38);
      let lhPos = null;
      if (leg && leg.id === 0) {
        if (legSub.horName === 'Wireframe Peaks') {
          for (let x = 0; x < n; x++) top[x] = Math.round(Hs - 2 - Math.abs(((x + 4) % 12) - 6) * 0.9);
          for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y <= Hs; y++) bg.d[y * n + x] = y === top[x] ? legSub.gridC : HILL;
        } else if (legSub.horName === 'Arcade Skyline') {
          for (let x = 0; x < n; x++) {
            const b = Math.floor(x / 4), bh = 2 + Math.floor(K.hash(b, 1, legSub.retSeed) * 6);
            top[x] = Hs - bh;
            for (let y = top[x]; y <= Hs; y++) bg.d[y * n + x] = (y > top[x] && (x % 4 === 1 || x % 4 === 2) && (y & 1)) ? legSub.gridC : HILL;
          }
        } else {
          // Palm Cove silhouettes!
          for (let x = 0; x < n; x++) { top[x] = Hs - 1; bg.d[Hs * n + x] = HILL; bg.d[(Hs - 1) * n + x] = HILL; }
          for (const px of [8, 15, 38, 44]) {
            for (let q = 0; q < 7; q++) put(bg, px + (q > 3 ? 1 : 0), Hs - 1 - q, HILL);
            const tx1 = px + 1, ty1 = Hs - 8;
            for (const [dx1, dy1] of [[-3, 1], [-2, 0], [-1, 0], [1, 0], [2, 0], [3, 1], [-2, -1], [2, -1]]) put(bg, tx1 + dx1, ty1 + dy1, HILL);
          }
        }
      } else {
        const effShore = leg ? (leg.id === 1 ? 'Mountains' : 'Pines') : shoreName;
        for (let x = 0; x < n; x++) {
          if (effShore === 'Mountains') top[x] = Math.round(Hs - 3 - 4.2 * Math.abs(Math.sin(x * 0.07 + ph)) - 1.5 * Math.sin(x * 0.23 + ph * 2));
          else if (effShore === 'Hills') top[x] = Math.round(Hs - 1.5 - 2 * Math.sin(x * 0.09 + ph) - Math.sin(x * 0.21 + ph));
          else top[x] = Hs - 1;
        }
        if (effShore === 'Pines') {
          for (let k = 0; k < 14; k++) {
            const px = Math.round(K.hash(k, 2, propSeed) * n), h1 = 3 + (k % 5);
            for (let q = 0; q < h1; q++) {
              const ww = Math.floor(q * 0.4);
              for (let x = px - ww; x <= px + ww; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], Hs - h1 + q);
            }
          }
        }
        if (effShore === 'Lighthouse') {
          const lx = Math.round(n * 0.78);
          lhPos = [lx, Hs - 6];
          for (let y = Hs - 6; y <= Hs; y++) for (let x = lx - 1; x <= lx + 1; x++) if (x >= 0 && x < n) top[x] = Math.min(top[x], y);
        }
        for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y <= Hs; y++) {
          let c = effShore === 'Mountains' && y < Hs - 2 ? HILL2 : HILL;
          if (leg && leg.id === 1 && y <= top[x] + 1) c = CREAM[3];
          bg.d[y * n + x] = c;
        }
      }

      const farLights = [[Math.round(K.hash(1, 3, propSeed) * 0.7 * n + 5), Hs - 1]];
      if (shoreName === 'Mountains') farLights.push([Math.round(K.hash(2, 3, propSeed) * 0.7 * n + 8), Hs - 1]);

      // Near bank (skipped for Floating Houseboat since it floats on the open lake!)
      const bank = new Int16Array(n);
      for (let x = 0; x < n; x++) bank[x] = leg && leg.id === 2 ? n : Math.round(Ls + 1.2 * Math.sin(x * 0.13 + bph));
      for (let x = 0; x < n; x++) for (let y = bank[x]; y < n; y++) {
        const p = (y - bank[x]) / Math.max(1, n - bank[x]);
        let c = y === bank[x] ? (leg && leg.id === 1 ? CREAM[3] : mix(GRASS[4], GLOW, 0.25))
          : p < 0.2 ? GRASS[3] : p < 0.5 ? GRASS[2] : p < 0.8 ? GRASS[1] : GRASS[0];
        if (!leg && y > bank[x] + 1 && K.hash(x, y, seed) < 0.06 && K.hash(x, y - 1, seed) >= 0.06) c = mix(c, GRASS[4], 0.7);
        bg.d[y * n + x] = c;
      }

      // ---- Pre-build & BAKE the Van layer (VL) with structural roof variants + legendary mods ----
      const VL = K.layer(n);
      const inBody = (x, y, ins = 0) => {
        const cx = x + 0.5, cy = y + 0.5, a = x0 + ins, b = x1 - ins, c = yt + ins, e = yb + 1 - ins;
        if (cx < a || cx > b || cy < c || cy > e) return false;
        const rc = (r, px, py) => (cx - px) * (cx - px) + (cy - py) * (cy - py) <= r * r;
        const rTL = 7 - ins, rTR = 3.5 - ins * 0.5, rBL = 2.5, rBR = 1.5;
        if (cx < a + rTL && cy < c + rTL) return rc(rTL, a + rTL, c + rTL);
        if (cx > b - rTR && cy < c + rTR) return rc(rTR, b - rTR, c + rTR);
        if (cx < a + rBL && cy > e - rBL) return rc(rBL, a + rBL, e - rBL);
        if (cx > b - rBR && cy > e - rBR) return rc(rBR, b - rBR, e - rBR);
        return true;
      };
      const wheels = [x0 + 6, x1 - 6];
      const isBoat = leg && leg.id === 2;
      for (let y = yt; y <= yb; y++) for (let x = x0; x <= x1; x++) {
        if (!inBody(x, y)) continue;
        const edgeT = !inBody(x, y - 1), r = y - yt;
        let c = r < 3 ? (edgeT ? mix(CREAM[3], GLOW, 0.3) : CREAM[2]) : r === 3 ? CREAM[1] : y >= yb - 1 ? VB[0] : y === yt + 11 ? VB[2] : VB[1];
        if (leg && leg.id === 0 && legSub.decName === 'Racing Stripe' && y === yt + 10) c = legSub.gridC;
        if (leg && leg.id === 0 && legSub.decName === 'Sunset Wave' && (y === yt + 10 || y === yt + 11)) c = legSub.sunC[y === yt + 10 ? 2 : 0];
        if (!inBody(x - 1, y) && r > 3) c = VB[0];
        if (r > 3 && !inBody(x, y - 1)) c = VB[2];
        if (!isBoat) for (const wx of wheels) if (Math.hypot(x + 0.5 - wx, y + 0.5 - (yb + 0.5)) < 3.7) c = hx('#0c0c16');
        put(VL, x, y, c);
      }

      // Roof structures! (Pop-Top / Kayak / Cargo Rack / Winter Snow Cap)
      if (leg && leg.id === 1) {
        // Thick fluffy snow cap across van roof!
        for (let x = x0 + 3; x <= x1 - 1; x++) {
          const h1 = (x > x0 + 6 && x < x1 - 3) ? 2 : 1;
          for (let q = 0; q < h1; q++) put(VL, x, yt - 1 - q, q === h1 - 1 ? CREAM[3] : CREAM[2]);
        }
      } else if (roofName === 'Pop-Top') {
        // Raised pop-top camper roof with warm glowing canvas window!
        for (let x = x0 + 7; x <= x1 - 3; x++) {
          const rise = Math.min(5, Math.round((x - (x0 + 6)) * 0.45));
          for (let q = 1; q <= rise; q++) put(VL, x, yt - q, q === rise ? CREAM[3] : (x > x0 + 12 && x < x1 - 6 && q >= 2 && q <= rise - 1) ? LAMP[3] : CREAM[1]);
        }
      } else if (roofName === 'Kayak') {
        const kCol = leg && leg.id === 0 ? legSub.sunC[2] : hx('#e89434');
        put(VL, x0 + 9, yt - 1, hx('#6a6e7c')); put(VL, x1 - 7, yt - 1, hx('#6a6e7c'));
        for (let x = x0 + 5; x <= x1 - 2; x++) {
          const mid = Math.abs(x - (x0 + x1) * 0.5) < 7;
          put(VL, x, yt - 2, kCol);
          if (mid) put(VL, x, yt - 3, shade(kCol, 1.25));
        }
      } else if (roofName === 'Cargo Rack') {
        rect(VL, x0 + 8, yt - 1, x1 - x0 - 12, 1, hx('#7a5838'));
        rect(VL, x0 + 10, yt - 4, 5, 3, hx('#984c34')); put(VL, x0 + 11, yt - 4, hx('#d48458'));
        rect(VL, x0 + 16, yt - 3, 4, 2, hx('#3a6458'));
      }

      // Cab window & rear curtained window
      for (let y = yt + 4; y <= yt + 8; y++) for (let x = x0 + 1; x <= x0 + 9; x++) if (inBody(x, y, 2)) {
        put(VL, x, y, x === x0 + 9 ? VB[0] : y < yt + 6 ? mix(SKY[5], GLOW, 0.35) : SKY[3]);
      }
      for (let y = yt + 5; y <= yb - 1; y++) { put(VL, dx1 + 1, y, VB[0]); put(VL, dx1 + 8, y, VB[0]); }
      for (let y = yt + 5; y <= yt + 8; y++) for (let x = dx1 + 3; x <= dx1 + 6; x++) put(VL, x, y, y === yt + 5 ? LAMP[1] : (x + y) % 3 === 0 ? LAMP[1] : LAMP[2]);

      // Headlight, bumpers, wheels OR Pontoon Raft Hull (Floating Houseboat!)
      K.ell(VL, x0 + 1.5, yb - 4.5, 1.5, 1.5, hx('#e8e0c4')); put(VL, x0 + 1, yb - 5, hx('#fffbe8'));
      if (isBoat) {
        // Wooden pontoon deck + pontoons floating on the water!
        rect(VL, x0 - 4, yb + 1, L + 9, 2, GRASS[3]); rect(VL, x0 - 4, yb + 1, L + 9, 1, GRASS[4]);
        rect(VL, x0 - 5, yb + 3, L + 11, 2, GRASS[1]); rect(VL, x0 - 3, yb + 3, L + 7, 1, GRASS[2]);
        // Little bow lantern post!
        rect(VL, x0 - 3, yb - 3, 1, 4, GRASS[4]); put(VL, x0 - 3, yb - 4, LAMP[3]);
        if (legSub.sailName === 'Fishing Pole') {
          line(VL, x1 + 3, yb, x1 + 8, yb - 6, GRASS[4]);
        }
      } else {
        rect(VL, x0 - 1, yb, 4, 1, hx('#8a8a98')); rect(VL, x1 - 2, yb, 4, 1, hx('#8a8a98'));
        for (const wx of wheels) {
          K.ell(VL, wx, yb + 0.5, 2.9, 2.9, (x, y, nx, ny) => Math.hypot(nx, ny) < 0.45 ? (ny < 0 ? hx('#c8c8d4') : hx('#8a8a9a')) : hx('#16161e'));
        }
      }

      // Open doorway: warm cozy room inside
      for (let y = dTop; y <= yb - 1; y++) for (let x = dx0; x <= dx1; x++) {
        const dl = Math.hypot(x + 0.5 - (dx0 + dx1 + 1) / 2, (y + 0.5 - (dTop + 1)) * 0.8) / 7;
        let c = dl < 0.45 ? LAMP[3] : dl < 0.8 ? LAMP[2] : LAMP[1];
        if (y >= yb - 4 && y <= yb - 2) c = y === yb - 4 ? cushion[2] : cushion[1];
        if (y === yb - 1) c = hx('#5a3020');
        if (y === dTop + 3 && x > dx0 + 1) c = hx('#8a4a22');
        if (x <= dx0 + 1 && y < yb - 4) c = (y & 1) ? cushion[0] : cushion[1];
        put(VL, x, y, c);
      }
      rect(VL, dx1 - 2, dTop + 1, 2, 2, hx('#3e7a44')); put(VL, dx1 - 2, dTop, hx('#5aa058'));
      put(VL, dx0 + 3, dTop + 2, hx('#e8e0d0')); put(VL, dx0 + 4, dTop + 2, hx('#c8c0b0'));
      const bakedVL = bakeLayer(VL, INK);
      const lampX = Math.round((dx0 + dx1) / 2), lampY = dTop;

      // Awning geometry
      const aw0 = dx0 - 3, aw1 = dx1 + 3, awY = yt + 2;
      const polesX = [aw0, aw1], poleBot = isBoat ? yb + 1 : gy + 2;

      // ---- Pre-build & BAKE camp table, kettle, chair / winter snowman / fire pit ----
      const tblY = gy - 5;
      const SL = K.layer(n);
      const kx = tblX + 1, ky = tblY - 7;
      if (!isBoat) {
        rect(SL, tblX, tblY, 9, 1, hx('#8a6a4a'));
        line(SL, tblX + 1, tblY + 1, tblX + 7, gy, hx('#5a4a40'));
        line(SL, tblX + 7, tblY + 1, tblX + 1, gy, hx('#5a4a40'));
        rect(SL, tblX + 1, tblY - 2, 5, 2, hx('#2e3a36')); put(SL, tblX + 2, tblY - 2, hx('#4a5a52'));
        K.blit(SL, K.spr(['.hhh..', 'h...h.', '.bbb..', 'bllbs.', 'bbbb.s']), kx, ky + 2, { h: kettleC[0], b: kettleC[1], l: kettleC[2], s: kettleC[1] });
        put(SL, kx + 1, ky + 5, kettleC[3]);
        if (leg && leg.id === 1 && legSub.campProp === 'Snowman') {
          const sx1 = x1 + 4;
          K.ell(SL, sx1, gy - 2, 2.5, 2.2, CREAM[3]); K.ell(SL, sx1, gy - 5.5, 1.8, 1.8, CREAM[3]);
          put(SL, sx1 + 1, gy - 6, LAMP[2]); rect(SL, sx1 - 1, gy - 8, 3, 1, hx('#3a2434'));
        } else if (leg && leg.id === 1 && legSub.campProp === 'Ski Rack') {
          const sx1 = x1 + 4;
          line(SL, sx1 - 2, gy, sx1 + 1, gy - 9, hx('#d84c44'));
          line(SL, sx1 + 2, gy, sx1 - 1, gy - 9, hx('#4898c8'));
          put(SL, sx1, gy - 4, CREAM[3]);
        } else if (leg && leg.id === 1 && legSub.campProp === 'Fire Pit') {
          const fx1 = x1 + 4;
          rect(SL, fx1 - 2, gy - 1, 5, 2, hx('#484e5e')); put(SL, fx1 - 1, gy - 1, hx('#6a7288')); put(SL, fx1 + 1, gy - 1, hx('#6a7288'));
        } else if (chair) {
          const cx = x1 + 8;
          line(SL, cx - 4, gy, cx - 1, gy - 4, hx('#4a4a56')); line(SL, cx - 1, gy, cx - 4, gy - 4, hx('#4a4a56'));
          rect(SL, cx - 5, gy - 5, 5, 1, cushion[1]); line(SL, cx - 5, gy - 5, cx - 6, gy - 10, cushion[1]); line(SL, cx - 6, gy - 10, cx - 5, gy - 10, cushion[2]);
        }
      }
      const bakedSL = bakeLayer(SL, INK);

      // Floating water lanterns (Houseboat) & snow / fireflies
      const floaters = isBoat ? Array.from({ length: 7 }, (_, k) => ({
        x: 3 + K.hash(k, 1, legSub.boatSeed) * (n - 6),
        y: Hs + 5 + K.hash(k, 2, legSub.boatSeed) * (n - Hs - 9),
        ph: K.hash(k, 3, legSub.boatSeed) * TAU,
      })) : [];
      const snows = (leg && leg.id === 1) ? Array.from({ length: 28 }, (_, k) => ({
        x: K.hash(k, 4, legSub.winSeed) * n, y: K.hash(k, 5, legSub.winSeed) * n, sp: 3 + K.hash(k, 6, legSub.winSeed) * 4, ph: K.hash(k, 7, legSub.winSeed) * TAU,
      })) : [];
      const lakeFlies = (!leg && lightsName === 'Fireflies') ? Array.from({ length: 7 }, (_, k) => ({
        x: 4 + K.hash(k, 8, propSeed) * (n - 8), y: Hs + 2 + K.hash(k, 9, propSeed) * 14, ph: K.hash(k, 10, propSeed) * TAU,
      })) : [];

      const stars = starfield(seed, 42, n, Hs - 4, (x, y) => !showMoon || Math.hypot(x - mX, y - mY) > 4.5);
      const auroraCols = pal(['#38b8a8', '#6088d8', '#9868c8']);

      // Interaction state
      let lightMode = lightsName === 'Party' ? 1 : lightsName === 'Lanterns' ? 2 : 0;
      let headlights = false, whistle = 0, lastT = 0, tapSeq = 0;
      const ripples = [], skySparks = [];

      return (t) => {
        const dt = clamp(t - lastT, 0, 0.2); lastT = t;
        const invX = ux => (flip ? (1 - ux) * n : ux * n);

        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx1 = invX(tp.x), ty1 = tp.y * n;
          if (!isBoat && Math.abs(tx1 - (kx + 2)) < 7 && Math.abs(ty1 - (ky + 4)) < 8) {
            whistle = 2.2;
          } else if (tx1 >= x0 - 2 && tx1 <= x1 + 2 && ty1 >= yt - 3 && ty1 <= gy + 2) {
            lightMode = (lightMode + 1) % 3;
            headlights = !headlights;
          } else if (ty1 > Hs && ty1 < bank[clamp(Math.round(tx1), 0, n - 1)] + 2) {
            ripples.push({ x: tx1, y: ty1, t0: t });
          } else {
            // Sky tap: toggle lights or shoot a star spark reflected in the lake!
            skySparks.push({ x: tx1, y: clamp(ty1, 2, Hs - 2), t0: t, id: tapSeq });
            ripples.push({ x: tx1, y: Math.min(n - 3, Hs + 4 + (tapSeq % 6)), t0: t });
          }
        }
        let dragPt = null;
        if (g.input.down && g.input.inside) {
          const dx1 = invX(g.input.x), dy1 = g.input.y * n;
          dragPt = [dx1, dy1];
          if (dy1 > Hs && dy1 < (isBoat ? n - 1 : Ls + 2)) {
            if (ripples.length < 10) ripples.push({ x: dx1, y: dy1, t0: t });
          } else if (dy1 <= Hs) {
            skySparks.push({ x: dx1, y: dy1, t0: t, id: ++tapSeq });
            if (skySparks.length > 14) skySparks.shift();
          } else {
            headlights = true;
          }
        }
        whistle = Math.max(0, whistle - dt);

        d.set(bg.d);
        if (leg && leg.id === 1 && legSub.winName === 'Aurora Frost') drawAurora(g, t, Hs, auroraCols, seed);
        // Stars come out quickly so thumbnails & stills sparkle immediately
        drawStars(g, stars, t, SC, clamp(0.68 + t / 12, 0.68, 1));
        for (const [x, y] of farLights) put(g, x, y, LAMP[3]);

        // Lighthouse beacon on far shore
        if (lhPos) {
          const [lx, ly] = lhPos, sw = Math.sin(t * 1.6);
          put(g, lx, ly, LAMP[4]);
          for (let q = 1; q <= 8; q++) {
            const bx = Math.round(lx + sw * q * 1.1), by = Math.round(ly - q * 0.15);
            if (bx >= 0 && bx < n && by >= 0 && by < Hs) d[by * n + bx] = addL(d[by * n + bx], LAMP[3], 0.35 * (1 - q / 9));
          }
        }

        // Sky sparks (from tap/drag) BEFORE lake reflection so they reflect in the water!
        for (let i = skySparks.length - 1; i >= 0; i--) {
          const sp = skySparks[i], age = t - sp.t0;
          if (age > 1.0) { skySparks.splice(i, 1); continue; }
          const a = 1 - age, sx = Math.round(sp.x), sy = Math.round(sp.y);
          glow(g, sx, sy, 3.5, LAMP[3], 2, 0.38 * a, true);
          put(g, sx, sy, WHITE);
        }

        // ---- Lake: reflection / Neon synthwave grid / Frozen ice pond ----
        for (let y = Hs + 1; y < n; y++) {
          const dd = y - Hs, sy = Hs - Math.round(dd * 1.15);
          const wob = (leg && leg.id === 1) ? 0 : (dd > 2 ? Math.round(Math.sin(y * 1.7 + t * 1.1) * 1.2) : 0);
          const row = y * n;
          for (let x = 0; x < n; x++) {
            if (y >= bank[x]) continue;
            const sx = clamp(x + wob, 0, n - 1), src = sy >= 0 ? d[sy * n + sx] : SKY[0];
            let c = mix(src, WATER, (leg && leg.id === 1 ? 0.18 : 0.28) + dd * 0.02);
            if (leg && leg.id === 0) {
              // Perspective Outrun neon grid lines!
              const horiz = ((dd + Math.floor(t * 2.5)) % Math.max(2, Math.floor(2 + dd * 0.22))) === 0;
              const persp = Math.abs((((x - n * 0.5) / (dd * 0.25 + 1.5)) % 1 + 1) % 1 - 0.5) < 0.08;
              if (horiz || persp) c = mix(c, legSub.gridC, 0.62);
            } else if (leg && leg.id === 1) {
              // Frozen ice streaks & skate glints
              if (((x + y * 3) % 17 === 0) && dd > 1) c = mix(c, CREAM[3], 0.32);
            } else if (((x + Math.floor(t * 1.5 + y * 7)) % 11 === 0) && dd > 2 && K.hash(x >> 2, y, seed) < 0.4) {
              c = mix(c, GLOW, 0.25);
            }
            d[row + x] = c;
          }
        }

        // Interactive expanding water ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i], age = t - rp.t0;
          if (age > 1.3) { ripples.splice(i, 1); continue; }
          const p = age / 1.3, rx1 = 1.5 + p * 8.5, ry1 = rx1 * 0.32, a = (1 - p) * 0.72;
          for (let ang = 0; ang < 16; ang++) {
            const th1 = ang * (TAU / 16);
            const px = Math.round(rp.x + Math.cos(th1) * rx1), py = Math.round(rp.y + Math.sin(th1) * ry1);
            if (px >= 0 && px < n && py > Hs && py < bank[px]) d[py * n + px] = addL(d[py * n + px], LAMP[3], a);
          }
        }

        // Floating Houseboat water-lanterns & gentle boat bob
        const bob = isBoat ? (Math.sin(t * 1.7) > 0.35 ? 1 : 0) : 0;
        if (isBoat) {
          // Warm shimmering reflection of the floating van door down into the water!
          for (let y = yb + 5 + bob; y < n; y++) {
            const w1 = Math.sin(y * 1.9 + t * 2.2) * 1.5;
            for (let x = dx0; x <= dx1; x++) {
              const rx1 = clamp(Math.round(x + w1), 0, n - 1);
              if ((y + Math.floor(t * 3)) % 2 === 0) d[y * n + rx1] = mix(d[y * n + rx1], LAMP[2], 0.42 * (1 - (y - yb) / 16));
            }
          }
          for (let i = 0; i < floaters.length; i++) {
            const fl1 = floaters[i];
            const fx1 = Math.round((fl1.x + t * 0.7) % (n - 4) + 2), fy1 = Math.round(fl1.y + Math.sin(t * 1.4 + fl1.ph) * 0.7);
            if (fy1 >= yb - 12 && fy1 <= yb + 5 && fx1 >= x0 - 4 && fx1 <= x1 + 4) continue;
            glow(g, fx1, fy1, 3.2, LAMP[2], 2, 0.32, true, 0.65);
            put(g, fx1, fy1, LAMP[3]); put(g, fx1, fy1 - 1, LAMP[2]);
            if (fy1 + 2 < n) put(g, fx1, fy1 + 2, mix(d[(fy1 + 2) * n + fx1], LAMP[2], 0.45));
          }
        }

        // Warm spill from open door (or synthwave underglow)
        glow(g, (dx0 + dx1) / 2 + 1, gy + 1 + bob, 13, LAMP[1], 4, 0.36, true, 0.4);
        if (leg && leg.id === 0) glow(g, (x0 + x1) * 0.5, gy - 1, 16, legSub.gridC, 3, 0.25, true, 0.22);

        // Headlight beam across grass/water when toggled!
        if (headlights) {
          for (let q = 1; q <= 12; q++) {
            const bx = x0 - q, spread = 1 + (q >> 2);
            if (bx < 0) break;
            for (let dy1 = -spread; dy1 <= spread; dy1++) {
              const by = yb - 4 + bob + dy1;
              if (by >= 0 && by < n) d[by * n + bx] = addL(d[by * n + bx], LAMP[3], 0.38 * (1 - q / 13));
            }
          }
        }

        // Blit pre-baked outlined Van in <0.01ms!
        blitBakedShift(d, n, bakedVL, bob);

        // Standard-only extra diversity traits (Van Decal & Lakeside) + Rare Find overlays
        if (!leg) {
          // Van body beltline decal (drawn cleanly on side panels outside doorway)
          const decY = yt + 10;
          for (let x = x0 + 2; x <= x1 - 2; x++) {
            if (x >= dx0 - 1 && x <= dx1 + 1) continue;
            if (decalEx === 'Cream Stripe') {
              put(g, x, decY, CREAM[3]);
            } else if (decalEx === 'Wave Band') {
              const wy = decY + (Math.sin(x * 0.9) > 0 ? 0 : 1);
              put(g, x, wy, hx('#98dce8'));
            } else if (decalEx === 'Mountain Trim') {
              const pk = Math.abs(((x - x0) % 6) - 3) <= 1 ? -1 : 0;
              put(g, x, decY + pk, CREAM[3]);
            } else if (decalEx === 'Checkered Trim') {
              put(g, x, decY, (x & 1) ? CREAM[3] : INK);
            } else if (decalEx === 'Sunburst') {
              put(g, x, decY, hx('#f4b448'));
              if ((x - x0) % 4 === 0) put(g, x, decY - 1, hx('#ffe28a'));
            }
          }
          // Lakeside shore detail (right side of lake in front of far shore)
          const lx1 = clamp(n - 9, 32, n - 5), ly1 = clamp(Hs + 5, Hs + 2, Ls - 2);
          if (lakeEx === 'Reeds') {
            for (let k = 0; k < 5; k++) {
              const rx1 = lx1 - 3 + k * 2, rh = 4 + (k % 3);
              const sw = Math.sin(t * 1.6 + k) > 0.4 ? 1 : 0;
              for (let q = 0; q < rh; q++) put(g, rx1 + (q === rh - 1 ? sw : 0), ly1 + 2 - q, q === rh - 1 ? hx('#6e5438') : hx('#244432'));
            }
          } else if (lakeEx === 'Wooden Jetty') {
            rect(g, lx1 - 4, ly1, 9, 2, hx('#6a4a30'));
            rect(g, lx1 - 4, ly1, 9, 1, hx('#946c48'));
            for (const px1 of [lx1 - 3, lx1 + 1, lx1 + 4]) rect(g, px1, ly1 + 2, 1, 3, hx('#3e281a'));
          } else if (lakeEx === 'Mooring Post') {
            rect(g, lx1, ly1 - 3, 2, 6, hx('#7c5638'));
            put(g, lx1, ly1 - 3, hx('#b0845c'));
            put(g, lx1 + 2, ly1 - 1, hx('#d8c8a8')); put(g, lx1 + 3, ly1, hx('#d8c8a8'));
          } else if (lakeEx === 'Lily Pads') {
            for (const [px1, py1, fl] of [[lx1 - 4, ly1 + 1, true], [lx1, ly1 + 2, false], [lx1 + 3, ly1, true]]) {
              rect(g, px1 - 1, py1, 3, 1, hx('#2c6244'));
              if (fl) put(g, px1, py1 - 1, hx('#f4a8c4'));
            }
          } else if (lakeEx === 'Rowboat') {
            const rbY = ly1 + (Math.sin(t * 1.8) > 0.3 ? 1 : 0);
            rect(g, lx1 - 4, rbY, 8, 2, hx('#7c4632'));
            rect(g, lx1 - 3, rbY - 1, 6, 1, hx('#b87854'));
            put(g, lx1 - 2, rbY + 2, mix(d[(rbY + 2) * n + lx1 - 2], hx('#7c4632'), 0.45));
          }
          // Rare Find overlays
          if (rf.tier === 1) {
            // Rare · Paper Lanterns: warm crimson-and-gold sky lanterns drifting upward above the dusk lake & reflecting in the water!
            for (let k = 0; k < 4; k++) {
              const p = (t * 0.08 + k * 0.25) % 1;
              const px1 = clamp(Math.round(n * 0.56 + k * 5 + Math.sin(t * 0.9 + k * 2.1) * 2.5), 4, n - 4);
              const py1 = clamp(Math.round(Hs - 3 - p * (Hs - 5)), 2, Hs - 2);
              glow(g, px1, py1, 3.2, hx('#ffaa48'), 2, 0.34, true);
              put(g, px1, py1 - 1, hx('#e85644'));
              put(g, px1, py1, hx('#ffe28a'));
              put(g, px1 + 1, py1 - 1, hx('#f47c48'));
              put(g, px1 + 1, py1, hx('#fff4c4'));
              // soft shimmer reflection in lake
              const ry1 = clamp(Hs + 1 + Math.round((Hs - py1) * 0.5), Hs + 1, Ls - 2);
              if (ry1 < bank[px1]) d[ry1 * n + px1] = mix(d[ry1 * n + px1], hx('#ffbe58'), 0.48);
            }
          } else if (rf.tier === 2) {
            // Secret · Lake Swan: graceful white swan gliding serenely across the dusk lake with soft ripples & reflection!
            const sx1 = clamp(Math.round(n * 0.54 + Math.sin(t * 0.42) * 11), 8, n - 8);
            const dirS = Math.cos(t * 0.42) >= 0 ? 1 : -1;
            const sy1 = clamp(Hs + 4 + (Math.sin(t * 2.1) > 0.4 ? 1 : 0), Hs + 3, Ls - 3);
            const swW = hx('#f8f6f0'), swS = hx('#c6cedc'), swBk = hx('#e87c32');
            // trailing water ripples
            for (let q = 1; q <= 4; q++) {
              const rx1 = sx1 - dirS * (3 + q * 2);
              if (rx1 >= 0 && rx1 < n && sy1 + 1 < bank[rx1]) d[(sy1 + 1) * n + rx1] = mix(d[(sy1 + 1) * n + rx1], hx('#d8e6f4'), 0.5 - q * 0.1);
            }
            // body & folded wing
            for (let dx2 = -2; dx2 <= 2; dx2++) put(g, sx1 + dx2, sy1, dx2 === 0 ? WHITE : swW);
            put(g, sx1 - dirS * 2, sy1 - 1, swS); put(g, sx1 - dirS, sy1 - 1, WHITE);
            // graceful S-curved neck + head + orange beak
            put(g, sx1 + dirS * 2, sy1 - 1, swW);
            put(g, sx1 + dirS * 2, sy1 - 2, WHITE);
            put(g, sx1 + dirS * 3, sy1 - 3, WHITE);
            put(g, sx1 + dirS * 4, sy1 - 3, swBk);
            // water reflection under swan
            if (sy1 + 2 < n && sy1 + 2 < bank[sx1]) {
              for (let dx2 = -2; dx2 <= 2; dx2++) {
                const rx1 = sx1 + dx2;
                if (rx1 >= 0 && rx1 < n) d[(sy1 + 2) * n + rx1] = mix(d[(sy1 + 2) * n + rx1], swW, 0.35);
              }
            }
          }
        }

        // Lamp inside doorway
        rect(g, lampX, lampY + bob, 2, 2, LAMP[4]);
        glow(g, lampX + 1, lampY + 2 + bob, 6 + Math.sin(t * 5) * 0.3, LAMP[3], 3, 0.26, true);
        if (isBoat) {
          glow(g, x0 - 3, yb - 4 + bob, 4, LAMP[2], 2, 0.36, true);
          if (legSub.sailName === 'Canopy Bunting') {
            const flags = pal(['#e86058', '#f4c450', '#58b8c8', '#f090a8']);
            for (let x = x0 - 3; x <= x1 + 3; x++) {
              const by1 = Math.round(yt - 2 + bob + Math.sin((x - x0) / L * Math.PI) * 1.5);
              if (x % 3 === 0) { put(g, x, by1, flags[(x / 3 | 0) & 3]); put(g, x, by1 + 1, flags[(x / 3 | 0) & 3]); }
              else put(g, x, by1, hx('#4a4452'));
            }
          } else if (legSub.sailName === 'Fishing Pole') {
            const bx1 = x1 + 8, by1 = yb + 4 + (Math.sin(t * 2.6) > 0.3 ? 1 : 0);
            line(g, x1 + 8, yb - 6 + bob, bx1, by1, (lx1, ly1) => put(g, lx1, ly1, mix(d[ly1 * n + lx1], SC[1], 0.35)));
            put(g, bx1, by1, hx('#f05848')); put(g, bx1, by1 + 1, WHITE);
          }
          // Ripples hugging the pontoon hull
          for (let x = x0 - 5; x <= x1 + 5; x++) if (((x + Math.floor(t * 2.5)) % 4 === 0) && x >= 0 && x < n && yb + 5 + bob < n) {
            d[(yb + 5 + bob) * n + x] = mix(d[(yb + 5 + bob) * n + x], SC[1], 0.45);
          }
        }

        // Awning edge, poles & winter icicles
        for (const px of polesX) for (let y = awY + 4 + bob; y <= poleBot + bob; y++) put(g, px, y, mix(hx('#6a6a7a'), LAMP[1], px > dx0 && px < dx1 + 6 ? 0.35 : 0.15));
        for (let x = aw0 - 1; x <= aw1 + 1; x++) {
          const st = Math.floor((x - aw0 + 1) / 3) & 1, c = st ? awn[1] : awn[0];
          put(g, x, awY + bob, mix(c, GLOW, 0.2)); put(g, x, awY + 1 + bob, c); put(g, x, awY + 2 + bob, shade(c, 0.85));
          if (st) put(g, x, awY + 3 + bob, leg && leg.id === 1 ? CREAM[3] : shade(c, 0.7));
        }

        // Fairy lights / Paper globe lanterns / Chasing lights
        const sag = 0.9, B = lightMode === 1 ? bulbsP : bulbsW;
        for (let x = aw0; x <= aw1; x++) {
          const u = (x - aw0) / (aw1 - aw0), y = Math.round(awY + 4 + bob + Math.sin(u * Math.PI) * sag);
          put(g, x, y, hx('#2a2430'));
          if ((x - aw0) % 3 === 1) {
            const k = (x - aw0) / 3 | 0;
            const tw = lightMode === 2 ? (0.4 + 0.6 * Math.max(0, Math.sin(t * 5 - k * 1.1))) : (0.62 + 0.38 * Math.sin(t * 1.8 + k * 1.9));
            const c = B[k % B.length];
            put(g, x, y, mix(shade(c, 0.55), c, tw));
            if (lightsName === 'Lanterns' || (isBoat && legSub.sailName === 'Paper Lanterns')) put(g, x, y + 1, c);
            glow(g, x + 0.5, y + 0.5, 2.3, c, 2, 0.25 * tw, true);
          }
        }

        // Stove table, kettle, chair + lively blue flame & crisp steam (whistles when tapped!)
        if (!isBoat) {
          blitBaked(d, bakedSL);
          if (leg && leg.id === 1 && legSub.campProp === 'Fire Pit') {
            const fx1 = x1 + 4, f1 = Math.sin(t * 11) > 0 ? 1 : 0;
            glow(g, fx1, gy - 2, 8, LAMP[1], 3, 0.36, true, 0.6);
            put(g, fx1 - 1, gy - 2, LAMP[1]); put(g, fx1, gy - 2, LAMP[3]); put(g, fx1 + 1, gy - 2, LAMP[2]);
            put(g, fx1 + f1 - 1, gy - 3, LAMP[3]); put(g, fx1, gy - 3 - f1, LAMP[2]);
            for (let k = 0; k < 3; k++) {
              const sp = (t * 0.9 + k * 0.33) % 1;
              put(g, Math.round(fx1 + Math.sin(t * 3 + k * 2) * 1.5), Math.round(gy - 4 - sp * 7), sp < 0.5 ? LAMP[3] : LAMP[1]);
            }
          }
          const fl = Math.sin(t * (whistle > 0 ? 18 : 9)) > 0 ? 1 : 0;
          put(g, kx + 2, tblY - 3, whistle > 0 ? hx('#88b8ff') : hx('#5a8aff'));
          put(g, kx + 3 - fl, tblY - 3, hx('#c8e0ff'));
          const puffs = whistle > 0 ? 8 : 5;
          for (let k = 0; k < puffs; k++) {
            const p = (t * (whistle > 0 ? 0.85 : 0.48) + k / puffs) % 1;
            const sx = kx + 5 + p * (whistle > 0 ? 6 : 4) + Math.sin(t * 1.5 + k * 2.1 + p * 4) * 1.2;
            const sy = ky + 4 - p * (whistle > 0 ? 17 : 14);
            const a = (whistle > 0 ? 0.95 : 0.88) * (1 - p * 0.72);
            const xi = Math.round(sx), yi = Math.round(sy), r = p < 0.25 ? 0 : 1;
            for (let yy = yi - r; yy <= yi; yy++) for (let xx = xi; xx <= xi + r; xx++) {
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], hx('#e4e6f2'), a);
            }
          }
        }

        // Lakeside fireflies (chase Lights trait) & Winter falling snow
        for (let i = 0; i < lakeFlies.length; i++) {
          const f = lakeFlies[i], x = Math.round(f.x + Math.sin(t * 0.4 + f.ph) * 4), y = Math.round(f.y + Math.cos(t * 0.6 + f.ph) * 2);
          const on = 0.5 + 0.5 * Math.sin(t * 1.3 + f.ph);
          if (on > 0.35 && x >= 0 && x < n && y >= 0 && y < n) {
            glow(g, x, y, 2.2, hx('#b8d868'), 2, 0.25 * on, true);
            put(g, x, y, hx('#f4fcc4'));
          }
        }
        for (let i = 0; i < snows.length; i++) {
          const sn = snows[i];
          const x = Math.round((sn.x + Math.sin(t * 1.1 + sn.ph) * 2.5 + n) % n);
          const y = Math.round((sn.y + t * sn.sp) % n);
          put(g, x, y, mix(d[y * n + x], hx('#e4f0ff'), 0.78));
        }

        if (flip) mirrorBuf(d, n);
      };
    },
  });
})();

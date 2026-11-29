// Daily issue: from collections-replacements/lab/public/js/p102-study.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Study: learning and writing things down, drawn close in chunky cells: a kid's chemistry set bubbling on the
// table, a chalkboard filling up with shapes and sums, a letter being written by the window. A hand is always busy
// and each answers taps and drags. Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Study' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const hx = K.hx, pal = K.pal, WHITE = 0xffffffff;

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

  // Seeded choice keeping home on g.home while always consuming one draw from R.
  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const chooseU = (g, u, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = u * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (u, a, b) => ease((u - a) / (b - a));
  const flipRows = g => { const { n, d } = g; for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[o + x]; d[o + x] = d[o + n - 1 - x]; d[o + n - 1 - x] = a; } } };

  // Skin and sleeve ramps for the hands (dark to light); mid-value skins keep hands grounded against bright paper/glass.
  const SKINS = [pal('#5a3424 #8a5638 #b07a54 #d2a07a'), pal('#2e1a12 #52301e #7a4c2e #a06e48'), pal('#6a4436 #a06c52 #c89472 #e8ba96'), pal('#3e2418 #6e4428 #96663e #ba8a5c')];
  const SLEEVES = {
    Red: pal('#3a1218 #6a2028 #9a3438 #c45a50'), Navy: pal('#141a34 #222c54 #34447a #50649c'), Mustard: pal('#3e2c0e #6a4c16 #9a7222 #c49a3a'),
    Green: pal('#122a1e #1e4630 #2e6646 #4a8a5e'), Grey: pal('#26242c #403e48 #5e5c66 #807e88'), Rose: pal('#3e1a2a #6a2e46 #9a4a66 #c47088'),
  };
  // An arm reaching in from off the frame to a hand at (x, y). (ux, uy) points from hand out along the forearm.
  function arm(L, x, y, ux, uy, skin, sleeve, lit, w = 4.5, cuffTrim = 0) {
    const px = -uy, py = ux;
    for (let s = 3; s < 90; s += 0.7) {
      const cx = x + ux * s, cy = y + uy * s;
      if (cx < -8 || cy < -8 || cx > L.n + 8 || cy > L.n + 8) break;
      const h = Math.min(w / 2 + s * 0.06, w / 2 + 1.2);
      for (let k = -h; k <= h; k += 0.7) {
        const side = k * lit;
        let c = side > h - 1.3 ? sleeve[2] : side < -h + 1.3 ? sleeve[0] : sleeve[1];
        if (s > 8 && Math.floor(s) % 9 === 0 && side < h - 1.6 && side > -h + 0.6) c = sleeve[0];
        if (s < 4.6) c = cuffTrim && s < 3.8 ? cuffTrim : side < -h + 1.3 ? sleeve[1] : sleeve[3];
        put(L, cx + px * k, cy + py * k, c);
      }
    }
    const hx0 = x + ux * 1.3, hy0 = y + uy * 1.3;
    K.ell(L, hx0, hy0, 3, 3, (qx, qy, nx, ny) => {
      const side = (nx * px + ny * py) * lit;
      return side > 0.4 ? skin[3] : side < -0.55 ? skin[1] : skin[2];
    });
    for (let k = -1; k <= 1; k++) {
      const fx = x - ux * 1.2 + px * k * 1.5, fy = y - uy * 1.2 + py * k * 1.5;
      X.disc(L, fx + 0.5, fy + 0.5, 1.15, k * lit > 0 ? skin[3] : k === 0 ? skin[2] : skin[1]);
    }
    X.disc(L, x - ux * 0.4 - px * lit * 2.8 + 0.5, y - uy * 0.4 - py * lit * 2.8 + 0.5, 1.1, skin[2]);
  }

  // =========================================================================================================
  // 1. CHEMISTRY SET
  // =========================================================================================================
  const CS_LIGHT = {
    Lamp: { key: hx('#ffd08a'), amb: hx('#12121e'), sink: 0.28, pool: 0.32, blueFlame: false },
    Window: { key: hx('#fff0d6'), amb: hx('#243048'), sink: 0.06, pool: 0.22, blueFlame: false },
    Midnight: { key: hx('#ffb45c'), amb: hx('#090a16'), sink: 0.48, pool: 0.44, blueFlame: false },
    Bunsen: { key: hx('#9ad8ff'), amb: hx('#0b1424'), sink: 0.36, pool: 0.36, blueFlame: true },
  };
  const CS_WALL = {
    Blue: pal('#1e2638 #2c3850 #3e4c68 #566682 #7486a0'),
    Green: pal('#1c2a28 #283c38 #38544c #4e6e62 #6c8c7c'),
    Plum: pal('#281e30 #382a42 #4c3a58 #644e72 #806a8c'),
    Ochre: pal('#30281a #46391f #5e4e2c #7a683e #9a8656'),
  };
  const CS_WOOD = {
    Oak: pal('#2a1810 #46281a #6a4024 #905c34 #b88050'),
    Pine: pal('#3a2814 #5e4222 #8a6634 #b08c4c #d4b070'),
    Slate: pal('#242630 #383c4a #525868 #70788a #949cb0'),
    White: pal('#46424c #6a6670 #928e96 #b8b4b8 #dcd8d2'),
  };
  const CS_BOX = {
    Red: pal('#3a1216 #6a1e20 #a0302c #cc4a3a #ea7a5e'),
    Blue: pal('#121e3a #1e3062 #2c4a92 #4268bc #6e92dc'),
    Yellow: pal('#3e2a0c #6e4c14 #a87a1e #d8a62e #f2cc5a'),
    Green: pal('#0e2a1c #18462c #246a3e #389052 #62b474'),
  };
  const CS_LIQ = {
    Bright: ['#e8406a', '#40b4ec', '#f2c834', '#74cc44', '#a058e0'],
    Sea: ['#2cc4b0', '#3a74e8', '#86e2d2', '#5250d0', '#9ee468'],
    Sunset: ['#f07a2a', '#e83c58', '#f2c03c', '#d058a0', '#ff9c6c'],
    Potion: ['#8a48e8', '#3ede9e', '#e048b0', '#58cce8', '#c2ee58'],
    Prism: ['#ff5488', '#38d8f0', '#ffd448', '#b064f8', '#52d68a'],
  };
  const liqRamp = c => [shade(c, 0.42), shade(c, 0.66), c, mix(c, WHITE, 0.38), mix(c, WHITE, 0.72)];
  const FLAME_WARM = pal('#3c64e0 #ff6a24 #ffa83a #ffe08a #fffbea');
  const FLAME_BLUE = pal('#1e2c8a #3264e8 #52a6ff #9ee0ff #eefaff');

  add({
    name: 'Chemistry Set', countTraits: ["Liquids","Backdrop","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the flask to fizz it over, tap a test tube to react its colour, or drag to stoke the burner and swirl vapours.',
    recipe: 'A close-up laboratory chemistry set: bright liquids in a wooden tube rack and a bubbling flask over a flickering burner, with shelves, periodic charts, tiles or sunlit windows behind. A hand lifts a tube to pour and react colours in a puff of smoke. Tap the flask to fizz it over, tap a tube to react it, or drag to stoke the flame and swirl the vapours. In homage to the Alembic collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Chemistry Set', ['Alchemist', 'Zero-G Lab', 'Bioluminescent']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const { n, d } = g, seed = R.int(1, 99999);
      const lightK = chooseU(g, mixU(seed, 11), 'Lamp', [['Lamp', 38], ['Window', 28], ['Midnight', 22], ['Bunsen', 12]]);
      const liqK = chooseU(g, mixU(seed, 12), 'Bright', [['Bright', 34], ['Sea', 22], ['Sunset', 20], ['Potion', 16], ['Prism', 8]]);
      const boxK = choose(g, R, 'Red', [['Red', 34], ['Blue', 26], ['Yellow', 22], ['Green', 18]]);
      const wallK = choose(g, R, 'Blue', [['Blue', 32], ['Green', 24], ['Plum', 22], ['Ochre', 22]]);
      const woodK = choose(g, R, 'Oak', [['Oak', 38], ['Pine', 28], ['Slate', 20], ['White', 14]]);
      const N = g.home ? 4 : wpick(R, [[3, 25], [4, 48], [5, 27]]);
      const flaskK = choose(g, R, 'Cone', [['Cone', 38], ['Round', 28], ['Retort', 18], ['Beaker', 16]]);
      const backdropK = choose(g, R, 'Wall', [['Wall', 30], ['Shelf', 28], ['Chart', 24], ['Tile', 18]]);
      const curioK = choose(g, R, 'Spatula', [['Spatula', 42], ['Crystals', 24], ['Magnifier', 22], ['Petri', 12]]);
      const flip = g.home ? false : R.bool(0.45);
      const liqBase = R.shuffle(CS_LIQ[liqK].map(hx));
      const skinStd = SKINS[R.int(0, SKINS.length - 1)];
      const sleeveStd = SLEEVES[g.home ? 'Navy' : R.pick(Object.keys(SLEEVES))];
      const flaskC = g.home ? 1 : R.int(0, 4);
      const spatX = 28 + R.int(0, 3);

      // Legendary traits (independent leg.R stream, never shifts R)
      const isAlc = leg && leg.id === 0;
      const isHover = leg && leg.id === 1;
      const isBio = leg && leg.id === 2;
      let legA = '', legB = '', legC = '', rf = { tier: 0, label: 'None', R: null };
      if (isAlc) {
        legA = wpick(leg.R, [['Gold', 42], ['Mercury', 32], ['Cinnabar', 26]]);
        legB = wpick(leg.R, [['Embers', 40], ['Candles', 34], ['Sigil', 26]]);
        legC = wpick(leg.R, [['Moon', 38], ['Arch', 34], ['Astrolabe', 28]]);
        T(g, 'Essence', legA); T(g, 'Hearth', legB); T(g, 'Alcove', legC); T(g, 'Flask', 'Alembic');
      } else if (isHover) {
        legA = wpick(leg.R, [['Ceramic White', 40], ['Stealth Carbon', 34], ['Cobalt Alloy', 26]]);
        legB = wpick(leg.R, [['Ion Blue', 40], ['Plasma Violet', 34], ['Solar Fusion', 26]]);
        legC = wpick(leg.R, [['Viewport', 38], ['Telemetry', 34], ['Turbine', 28]]);
        T(g, 'Hull', legA); T(g, 'Ion Core', legB); T(g, 'Bay', legC); T(g, 'Flask', 'Hover Pod');
      } else if (isBio) {
        legA = wpick(leg.R, [['Abyssal', 40], ['Tidepool', 34], ['Ultraviolet', 26]]);
        legB = wpick(leg.R, [['Arc Coil', 40], ['Crystal', 34], ['Orb Lamp', 26]]);
        legC = wpick(leg.R, [['Porthole', 38], ['Plankton', 34], ['Coral', 28]]);
        T(g, 'Glow', legA); T(g, 'Source', legB); T(g, 'Habitat', legC); T(g, 'Flask', 'Diving');
      } else {
        rf = rareOf(g, 'Chemistry Set', 'Gold Elixir', 'Lab Mouse');
        T(g, 'Light', lightK); T(g, 'Liquids', liqK); T(g, 'Flask', flaskK); T(g, 'Backdrop', backdropK); T(g, 'Bench', curioK);
        T(g, 'Rare Find', rf.label);
      }

      const L = CS_LIGHT[lightK];
      const FLAME = (L.blueFlame && !leg) ? FLAME_BLUE : FLAME_WARM;
      const sink = c => mix(c, L.amb, L.sink), sinkR = r => r.map(sink);
      let W = sinkR(CS_WALL[wallK]), wood = sinkR(CS_WOOD[woodK]), box = sinkR(CS_BOX[boxK]);
      let rackW = sinkR(CS_WOOD.Pine);
      let LQ = liqBase.map(c => liqRamp(mix(c, L.amb, L.sink * 0.35)));
      let FQ = liqRamp(liqBase[flaskC]);
      let glassO = mix(mix(W[4], hx('#d8e8ec'), 0.35), L.key, 0.12);
      let glassB = mix(W[1], hx('#8eaab4'), 0.22);
      let glint = mix(mix(W[4], WHITE, 0.55), L.key, 0.2);
      let ink = mix(L.amb, W[0], 0.4);
      let skin = skinStd, sleeve = sleeveStd, cuffTrim = 0;
      let puffC = [mix(hx('#f4f0ea'), L.key, 0.15), mix(hx('#c8c4c8'), W[3], 0.4), mix(W[3], W[4], 0.5)];
      let ionR = pal('#0d3872 #1a74de #3cc4ff #9ceeff #ecfdff');
      let ionAcc = hx('#68f4ff'), hullTrim = hx('#3cc4ff');

      // Override palettes cleanly for each transformative legendary
      if (isAlc) {
        W = pal('#120e1a #1e182a #2c243a #3e3450 #544868');
        wood = pal('#1e120e #321e16 #4c2e20 #6a422c #8a5a3c');
        rackW = pal('#2a1a10 #4a2e18 #744c24 #a47438 #d8aa54');
        box = legA === 'Gold' ? pal('#321e0a #583610 #8a5a18 #bc882a #ecc058')
          : legA === 'Mercury' ? pal('#1c2434 #2e3c54 #485e80 #6e88b0 #a2bce0')
          : pal('#340e12 #5e181e #92282a #c4443c #eb7860');
        const alcCols = legA === 'Gold' ? ['#f2b830', '#e8682c', '#d83858', '#68a4e8', '#ffd868']
          : legA === 'Mercury' ? ['#8ad8f8', '#c8e4ff', '#6878e8', '#48c8c0', '#b498f8']
          : ['#e83440', '#ff7834', '#f4c03c', '#b83898', '#ff9a68'];
        LQ = alcCols.map(c => liqRamp(hx(c)));
        FQ = LQ[0];
        glassO = hx('#d8c494'); glassB = hx('#261e34'); glint = hx('#fff4d0'); ink = hx('#120c14');
        sleeve = legA === 'Mercury' ? pal('#141c34 #24325e #385090 #5878bc') : pal('#340e1a #5c182c #8a2640 #bc4862');
        cuffTrim = hx('#ecc25a');
        puffC = [hx('#8a7a9c'), hx('#544868'), hx('#2c243a')];
      } else if (isHover) {
        W = pal('#070d1c #0e1932 #182a4e #263f70 #3c5c9c');
        wood = pal('#0a1222 #142038 #203254 #324c78 #5274aa');
        if (legA === 'Ceramic White') {
          box = pal('#3c4e66 #6882a0 #9eb8d2 #d2e4f4 #f4fbff');
          rackW = pal('#22344e #405a7c #6e8eb4 #aec8e2 #e4f2ff');
          hullTrim = hx('#3cc4ff');
          sleeve = pal('#283c58 #4a688c #80a0c4 #c8dff4');
        } else if (legA === 'Stealth Carbon') {
          box = pal('#0a0f1c #141d30 #202e4a #364c74 #5e80b4');
          rackW = pal('#0e1526 #1a2642 #2a3e66 #446296 #7ca4dc');
          hullTrim = hx('#56f0ff');
          sleeve = pal('#0b101e #152038 #24365c #426096');
        } else {
          box = pal('#10204c #1e3e8a #3264cc #5890f4 #a2c8ff');
          rackW = pal('#262e44 #445070 #7080a6 #aebcde #e6eeff');
          hullTrim = hx('#ffd04c');
          sleeve = pal('#122452 #224490 #3a6cd0 #6ca0f8');
        }
        ionAcc = legB === 'Ion Blue' ? hx('#68f4ff') : legB === 'Plasma Violet' ? hx('#c46cff') : hx('#ffb838');
        const hovCols = legB === 'Ion Blue' ? ['#38d4ff', '#5c8cff', '#ff5498', '#ffc848', '#48f0d4']
          : legB === 'Plasma Violet' ? ['#b45cff', '#3ce0ff', '#ff4cb8', '#6878ff', '#ffe066']
          : ['#ff8428', '#ffd038', '#38d4ff', '#ff4870', '#a868ff'];
        LQ = hovCols.map(c => liqRamp(hx(c)));
        FQ = LQ[0];
        glassO = hx('#a8dcff'); glassB = hx('#0e1c36'); glint = hx('#f2fcff'); ink = hx('#060c1a');
        cuffTrim = ionR[3];
        puffC = [ionR[4], ionR[3], ionR[2]];
      } else if (isBio) {
        W = pal('#060c1a #0b162c #122240 #1c3258 #2a4876');
        wood = pal('#0a1220 #122034 #1c3048 #284260 #3c5c80');
        rackW = pal('#18242c #283a44 #3e5864 #5c7c8a #84a8b4');
        box = pal('#0c1828 #162a42 #224060 #345c82 #5284ac');
        const bioCols = legA === 'Abyssal' ? ['#38e8f8', '#ff4898', '#6888ff', '#40d8c8', '#ff9448']
          : legA === 'Tidepool' ? ['#30e4d8', '#ffd048', '#48a4ff', '#ff6484', '#98e060']
          : ['#8868ff', '#3cf0ff', '#f058d8', '#68b0ff', '#ffc458'];
        LQ = bioCols.map(c => liqRamp(hx(c)));
        FQ = LQ[0];
        glassO = hx('#70c0dc'); glassB = hx('#0c1c34'); glint = hx('#d8f8ff'); ink = hx('#050a16');
        sleeve = pal('#0a1828 #142c44 #224668 #3a6c94');
        cuffTrim = LQ[0][3];
        puffC = [LQ[0][4], LQ[0][3], W[3]];
      }

      // ---- Precompute static background and foreground layers ----
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      const wallY = 32, frontY = 47;
      const fcx = 38.5;
      const effFlask = isAlc || isBio || isHover ? 'Round' : flaskK;
      const effN = isAlc ? 4 : N;
      const tw = effN >= 5 ? 4 : 5, pitch = tw + (effN === 3 ? 2 : 1), total = effN * pitch - (pitch - tw);
      const rx0 = 3 + Math.round((22 - total) / 2), mouthY = 16, tubeLen = 22, gripU = 6;
      const bx0 = 1, bx1 = 26, boxTop = 38, boxBot = 46;

      if (isHover) {
        // Deep orbital cleanroom bay with sleek structural bulkhead panels & recessed cyan telemetry strip
        for (let y = 0; y < wallY; y++) for (let x = 0; x < n; x++) {
          const seam = x % 12 === 0 || y === 15;
          const rib = x % 12 === 1;
          const v = 2.6 - Math.hypot((x - 25) / 34, (y - 16) / 26) * 1.6 + (X.dith4(x, y) - 0.5) * 0.28;
          bg[y * n + x] = seam ? W[0] : rib ? W[3] : W[clamp(Math.floor(v), 0, 3)];
        }
        // Recessed luminous ion light strip along lower wall bulkhead
        for (let x = 2; x < n - 2; x++) {
          bg[(wallY - 3) * n + x] = W[0];
          bg[(wallY - 2) * n + x] = (x % 8 < 6) ? ionR[2] : ionR[1];
          bg[(wallY - 1) * n + x] = W[0];
        }
        // Bay motif sub-trait
        if (legC === 'Viewport') {
          // Curved orbital station viewport looking onto deep space & glowing blue planet limb
          rect(B, 4, 2, 42, 12, rackW[1]);
          for (let x = 5; x <= 44; x++) { bg[2 * n + x] = rackW[4]; bg[13 * n + x] = rackW[0]; }
          for (let y = 3; y <= 12; y++) for (let x = 5; x <= 44; x++) {
            const limb = Math.hypot((x - 32) / 24, (y - 22) / 14);
            let c = hx('#050918');
            if (limb < 0.96) c = limb > 0.86 ? ionR[3] : limb > 0.78 ? ionR[1] : hx('#0b2048');
            else if (Math.abs((x - y * 1.4) - 8) < 1.2) c = mix(c, ionR[3], 0.25);
            bg[y * n + x] = c;
          }
          for (const [sx, sy] of [[8, 5], [14, 4], [19, 8], [26, 5], [38, 4], [42, 7], [11, 10]]) put(B, sx, sy, (sx & 1) ? WHITE : ionR[3]);
        } else if (legC === 'Telemetry') {
          // Floating holographic molecular readout panel + status bars
          rect(B, 5, 2, 24, 11, hx('#071226'));
          for (let x = 5; x < 29; x++) { put(B, x, 2, ionR[2]); put(B, x, 12, ionR[1]); }
          for (let y = 2; y <= 12; y++) { put(B, 5, y, ionR[1]); put(B, 28, y, ionR[1]); }
          // Molecular hex ring & telemetry waveform
          const hxPts = [[11, 4], [14, 4], [16, 7], [14, 10], [11, 10], [9, 7], [11, 4]];
          for (let i = 0; i < 6; i++) X.line(B, hxPts[i][0], hxPts[i][1], hxPts[i + 1][0], hxPts[i + 1][1], ionR[3]);
          put(B, 12, 7, ionAcc); put(B, 13, 7, WHITE);
          for (let b = 0; b < 4; b++) {
            const len = 3 + ((b * 3 + seed) % 6);
            rect(B, 19, 4 + b * 2, len, 1, b === 1 ? ionAcc : ionR[2]);
          }
          // Right side recessed status beacon
          rect(B, 34, 4, 11, 6, W[0]); rect(B, 35, 5, 9, 4, W[2]);
          for (let x = 36; x <= 42; x += 2) put(B, x, 6, x === 40 ? ionAcc : ionR[3]);
        } else {
          // Twin recessed circular anti-grav containment turbines in bay wall
          for (const tx of [14, 36]) {
            K.ell(B, tx, 8, 5.2, 5.2, rackW[1]);
            K.ell(B, tx, 8, 4.0, 4.0, W[0]);
            K.ell(B, tx, 8, 2.8, 2.8, ionR[1]);
            K.ell(B, tx, 8, 1.5, 1.5, ionR[3]);
            put(B, tx, 8, WHITE);
            for (let a = 0; a < 4; a++) { const r = a * Math.PI / 2; put(B, tx + Math.cos(r) * 4.5, 8 + Math.sin(r) * 4.5, rackW[4]); }
          }
          X.line(B, 20, 8, 30, 8, ionR[1]); put(B, 25, 8, ionAcc);
        }
        // Sleek brushed aerospace composite maglev deck (wallY..n)
        for (let y = wallY; y < n; y++) for (let x = 0; x < n; x++) {
          const seam = (y === wallY + 4) || (y === wallY + 11) || (x === 28 && y < frontY);
          const grain = K.hash(x >> 2, y, seed + 17) < 0.2;
          bg[y * n + x] = y < frontY ? (seam ? wood[0] : grain ? wood[3] : wood[2]) : (y === frontY ? rackW[3] : wood[0]);
        }
        // Glowing recessed blue maglev guide tracks on deck
        for (let x = 2; x < n - 2; x++) {
          bg[(wallY + 1) * n + x] = (x % 6 < 4) ? ionR[1] : wood[0];
          bg[(frontY - 1) * n + x] = (x % 10 < 7) ? mix(wood[2], ionR[2], 0.45) : wood[1];
        }
        // Glowing blue ion thruster pools on deck under hovering tube pod AND hovering flask
        for (let y = wallY + 3; y < frontY; y++) for (let x = 1; x < n - 1; x++) {
          const kPod = 1 - Math.hypot((x - 13.5) / 13, (y - 44.5) / 3.6);
          const kFlk = 1 - Math.hypot((x - fcx) / 11, (y - 43.5) / 4.2);
          const k = Math.max(kPod, kFlk);
          if (k > 0) bg[y * n + x] = mix(bg[y * n + x], ionR[2], Math.ceil(k * 3) / 3 * 0.65);
        }
      } else if (isAlc) {
        // Gothic stone wall + archway + alcove motif + carved timber bench
        for (let y = 0; y < wallY; y++) for (let x = 0; x < n; x++) {
          const row = y >> 2, ox = (row & 1) * 4;
          const mortar = (y & 3) === 0 || ((x + ox) & 7) === 0;
          const h = K.hash((x + ox) >> 3, row, seed + 41);
          let v = 2.6 - Math.hypot((x - 25) / 30, (y - 24) / 26) * 1.4 + (h - 0.5) * 0.9;
          bg[y * n + x] = mortar ? W[0] : W[clamp(Math.floor(v), 1, 3)];
        }
        // Stone archway framing the upper lab
        for (let y = 0; y < wallY; y++) for (let x = 0; x < n; x++) {
          const arch = Math.hypot((x - 25) / 24, (y - 18) / 20);
          if (arch > 1.05) bg[y * n + x] = arch > 1.18 ? W[0] : W[1];
          else if (arch > 0.98 && y < 22) bg[y * n + x] = W[4];
        }
        // Alcove celestial emblem in top-center
        if (legC === 'Moon') {
          K.ell(B, 25, 6, 3.6, 3.6, hx('#f4d88a')); K.ell(B, 26.6, 5.2, 3.1, 3.1, W[1]);
          put(B, 18, 5, hx('#ffe69a')); put(B, 32, 4, hx('#ffe69a'));
        } else if (legC === 'Astrolabe') {
          for (let a = 0; a < 16; a++) { const r = a * Math.PI / 8; put(B, 25 + Math.cos(r) * 4.5, 6 + Math.sin(r) * 4.5, hx('#c89c44')); }
          X.line(B, 20, 6, 30, 6, hx('#ecc25a')); X.line(B, 25, 2, 25, 10, hx('#ecc25a')); put(B, 25, 6, WHITE);
        } else {
          // Gothic lancet stained light slits
          for (const sx of [21, 25, 29]) { rect(B, sx, 3, 2, 8, W[3]); put(B, sx, 2, W[4]); }
        }
        // Timber bench
        for (let y = wallY; y < n; y++) for (let x = 0; x < n; x++) {
          const seam = (y - wallY) % 5 === 4;
          const g1 = K.hash(x >> 2, y, seed + 5) < 0.2;
          bg[y * n + x] = y < frontY ? (seam ? wood[0] : g1 ? wood[2] : wood[3]) : (y === frontY ? wood[4] : wood[0]);
        }
        // Hearth variant: glowing sigil etched on bench or ember glow pool
        const poolCol = legA === 'Mercury' ? hx('#7cc8ff') : FLAME_WARM[2];
        for (let y = wallY + 1; y < frontY; y++) for (let x = 22; x < n; x++) {
          const k = 1 - Math.hypot((x + 0.5 - fcx) / 15, (y + 0.5 - 43) / 6);
          if (k > 0) bg[y * n + x] = mix(bg[y * n + x], poolCol, Math.ceil(k * 3) / 3 * 0.42);
        }
        if (legB === 'Sigil') {
          for (let a = 0; a < 20; a++) { const r = a * Math.PI / 10; put(B, fcx + Math.cos(r) * 9, 43 + Math.sin(r) * 2.5, hx('#f4c85a')); }
        }
      } else if (isBio) {
        // Abyssal deep-sea water wall + caustic light rays + porthole / coral
        for (let y = 0; y < wallY; y++) for (let x = 0; x < n; x++) {
          const ray = Math.sin(x * 0.35 + y * 0.18 + seed) * 0.5 + 0.5;
          const v = 2.6 - y / wallY * 1.4 + (ray > 0.72 ? 0.8 : 0) + (X.dith4(x, y) - 0.5) * 0.4;
          bg[y * n + x] = W[clamp(Math.floor(v), 0, 3)];
        }
        if (legC === 'Porthole') {
          K.ell(B, 25, 11, 9.5, 9.5, rackW[2]);
          K.ell(B, 25, 11, 7.6, 7.6, W[0]);
          K.ell(B, 25, 11, 7.0, 7.0, (x, y) => W[y < 9 ? 2 : y < 14 ? 1 : 0]);
          for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4; put(B, 25 + Math.cos(r) * 8.5, 11 + Math.sin(r) * 8.5, rackW[4]); }
        }
        // Wet slate submarine bench
        for (let y = wallY; y < n; y++) for (let x = 0; x < n; x++) {
          const seam = (y - wallY) % 5 === 4;
          const wet = K.hash(x >> 2, y, seed + 13) < 0.22;
          bg[y * n + x] = y < frontY ? (seam ? wood[0] : wet ? wood[3] : wood[2]) : (y === frontY ? wood[4] : wood[0]);
        }
        // Glowing specimen reflection pool on wet bench
        for (let y = wallY + 1; y < frontY; y++) for (let x = 22; x < n; x++) {
          const k = 1 - Math.hypot((x + 0.5 - fcx) / 14, (y + 0.5 - 43) / 6);
          if (k > 0) bg[y * n + x] = mix(bg[y * n + x], FQ[3], Math.ceil(k * 3) / 3 * 0.36);
        }
        if (legC === 'Coral') {
          const cc = LQ[1][3], cd = LQ[1][1];
          for (const [cx, cy] of [[28, 44], [29, 43], [30, 44], [29, 45], [47, 43], [48, 42], [48, 44]]) put(B, cx, cy, (cx + cy) & 1 ? cc : cd);
        }
      } else {
        // ---- Standard wall + backdrop variants ----
        for (let y = 0; y < wallY; y++) for (let x = 0; x < n; x++) {
          const v = 3.2 - x / n * 1.6 - y / wallY * 0.7 + (X.dith4(x, y) - 0.5) * 0.5;
          bg[y * n + x] = W[clamp(Math.floor(v), 1, 3)];
        }
        if (backdropK === 'Tile') {
          for (let y = 0; y < wallY - 1; y++) for (let x = 0; x < n; x++) {
            const gx = x % 6 === 0, gy = y % 5 === 0;
            if (gx || gy) bg[y * n + x] = W[0];
            else if (x % 6 === 1 && y % 5 === 1) bg[y * n + x] = W[Math.min(4, 3)];
          }
        } else if (backdropK === 'Chart') {
          // Framed colour-coded periodic element chart on back wall
          rect(B, 7, 2, 22, 13, wood[1]); rect(B, 8, 3, 20, 11, sink(hx('#dfd6bc')));
          const cc = [hx('#c44a44'), hx('#4682b8'), hx('#c89c36'), hx('#4a9060'), hx('#8a58a8')].map(sink);
          for (let r = 0; r < 4; r++) for (let col = 0; col < 8; col++) {
            if (r === 0 && col > 0 && col < 7) continue;
            if (r === 1 && col > 1 && col < 6) continue;
            rect(B, 9 + col * 2, 4 + r * 2, 2, 2, cc[(col + r) % cc.length]);
            put(B, 9 + col * 2, 4 + r * 2, mix(cc[(col + r) % cc.length], WHITE, 0.25));
          }
        } else if (backdropK === 'Shelf') {
          // Wooden reagent shelf with miniature corked bottles & jar
          rect(B, 2, 11, 27, 2, wood[2]); rect(B, 2, 11, 27, 1, wood[4]);
          rect(B, 4, 13, 2, 2, wood[1]); rect(B, 25, 13, 2, 2, wood[1]);
          // Mini reagent bottles on shelf
          const bCols = [LQ[0][2], LQ[1][2], LQ[2][2]];
          for (let i = 0; i < 3; i++) {
            const bx = 5 + i * 7;
            rect(B, bx, 6, 4, 5, glassO); rect(B, bx + 1, 7, 2, 3, bCols[i]);
            rect(B, bx + 1, 5, 2, 1, wood[3]); put(B, bx + 1, 7, mix(bCols[i], WHITE, 0.4));
          }
          // Small ceramic mortar on shelf right
          rect(B, 24, 8, 4, 3, sink(hx('#cfc8bc'))); put(B, 25, 7, wood[3]);
        }
        // Sunlit Window light adds a crisp window pane on upper-right/left wall
        if (lightK === 'Window') {
          const wx0 = backdropK === 'Wall' ? 28 : 33, wy0 = 1, ww = 15, wh = 12;
          rect(B, wx0, wy0, ww, wh, wood[3]);
          const skyT = hx('#86bce8'), skyB = hx('#d2eaf8');
          for (let y = wy0 + 1; y < wy0 + wh - 1; y++) for (let x = wx0 + 1; x < wx0 + ww - 1; x++) {
            if (x === wx0 + (ww >> 1) || y === wy0 + (wh >> 1)) bg[y * n + x] = wood[4];
            else bg[y * n + x] = mix(skyT, skyB, (y - wy0) / wh);
          }
        }
        for (let x = 0; x < n; x++) bg[(wallY - 1) * n + x] = W[0];
        // Wooden table planks + lamp pool
        for (let y = wallY; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < frontY) {
            const plank = Math.floor((y - wallY) / 5), seam = (y - wallY) % 5 === 4;
            const grain = K.hash((x + plank * 13) >> 3, y, seed) < 0.18;
            const lit = 1 - Math.hypot((x - 10) / 30, (y - 38) / 14);
            c = seam ? wood[1] : grain ? wood[2] : wood[3];
            if (lit > 0.35 + (X.dith4(x, y) - 0.5) * 0.2) c = seam ? wood[2] : grain ? wood[3] : wood[4];
            if (y === wallY) c = wood[1];
          } else c = y === frontY ? wood[4] : K.hash(x >> 2, y, seed + 3) < 0.15 ? wood[0] : wood[1];
          bg[y * n + x] = c;
        }
        // Flame warm/blue pool on table
        for (let y = wallY + 1; y < frontY; y++) for (let x = 26; x < n; x++) {
          const k = 1 - Math.hypot((x + 0.5 - fcx) / 13, (y + 0.5 - 44) / 5);
          if (k > 0) bg[y * n + x] = mix(bg[y * n + x], FLAME[2], Math.ceil(k * 3) / 3 * L.pool);
        }
      }

      // Tube metadata
      const tubes = [];
      for (let i = 0; i < effN; i++) tubes.push({ cx: rx0 + i * pitch + tw / 2, c: i % LQ.length, lv: 0.55 + 0.3 * K.hash(i, 3, seed) });

      // Box dark tray behind tubes + box shadow (for Zero-G Lab, recessed hover-pod dock shadow instead of grounded box)
      if (isHover) {
        rect(B, bx0 + 2, 34, bx1 - bx0 - 3, 2, box[0]);
        for (let x = bx0 + 3; x <= bx1 - 2; x++) bg[46 * n + x] = wood[0];
      } else {
        rect(B, bx0 + 1, 34, bx1 - bx0 - 1, 3, box[0]); rect(B, bx0 + 1, 34, bx1 - bx0 - 1, 1, box[2]);
        for (let x = bx0; x <= bx1; x++) bg[35 * n + x] = box[1];
        for (let x = bx0; x <= bx1 + 1; x++) bg[(boxBot + 1) * n + x] = wood[0];
      }

      // Tripod & heat source (Zero-G Lab replaces tripod+burner with sleek anti-grav maglev pad!)
      const tL = effFlask === 'Round' ? 31 : 30, tR = 47;
      if (isHover) {
        // Sleek aerodynamic anti-grav emitter pad on deck (no tripod legs!)
        K.ell(B, fcx, 44.2, 8.2, 2.3, box[0]);
        K.ell(B, fcx, 43.5, 7.6, 2.0, box[3]);
        K.ell(B, fcx, 43.3, 5.6, 1.4, ionR[1]);
        K.ell(B, fcx, 43.2, 3.8, 0.9, ionR[3]);
        put(B, fcx - 6, 43, hullTrim); put(B, fcx + 6, 43, hullTrim);
      } else {
        const legDark = isAlc ? hx('#6a4a1c') : isBio ? hx('#2a4254') : hx('#4a4850');
        const legLit = isAlc ? hx('#c89c44') : isBio ? hx('#58849a') : hx('#6e6c76');
        X.line(B, tL + 1, 36, tL - 1, 46, legDark); X.line(B, tR - 1, 36, tR + 1, 46, legDark);
        X.line(B, tL + 2, 36, tL, 46, legLit);

        if (isAlc) {
          // Ornate brass brazier bowl / candles under alembic
          if (legB === 'Candles') {
            for (const cx of [35, 38, 41]) {
              rect(B, cx, 41, 2, 5, hx('#e8d8b0')); put(B, cx, 41, WHITE);
              put(B, cx + 1, 43, hx('#bfa678'));
            }
            rect(B, 33, 46, 11, 1, hx('#c89c44'));
          } else {
            rect(B, 34, 42, 10, 4, hx('#483018')); rect(B, 35, 41, 8, 2, hx('#9a6a24'));
            for (let x = 35; x <= 42; x++) bg[41 * n + x] = (x & 1) ? hx('#ff8a2a') : hx('#ffd464');
          }
        } else if (isBio) {
          // Bio-thermal coil / crystal pedestal
          rect(B, 34, 43, 10, 3, rackW[1]); rect(B, 35, 42, 8, 1, rackW[3]);
          if (legB === 'Crystal') {
            X.poly(B, [36, 42, 38, 37, 40, 42], FQ[3]);
            X.poly(B, [39, 42, 41, 38, 42, 42], LQ[1][3]);
          } else {
            rect(B, 36, 40, 2, 3, rackW[4]); rect(B, 40, 40, 2, 3, rackW[4]);
          }
        } else {
          // Spirit burner
          const jx0 = 34, jx1 = 43;
          for (let y = 41; y <= 46; y++) for (let x = jx0; x <= jx1; x++) {
            const edge = x === jx0 || x === jx1 || y === 46;
            bg[y * n + x] = edge ? glassO : y < 43 ? glassB : x < jx0 + 3 ? mix(hx('#d8e4b0'), FLAME[3], 0.35) : hx('#a8b884');
          }
          bg[42 * n + jx0 + 1] = glint; bg[43 * n + jx0 + 1] = glint;
          rect(B, 36, 40, 6, 1, hx('#8a6a2a'));
          rect(B, 36, 40, 2, 1, hx('#d8b45a'));
          rect(B, 37, 39, 4, 1, hx('#b8923e'));
        }
        // Tripod gauze
        for (let x = tL; x <= tR; x++) {
          bg[35 * n + x] = (x & 1) ? hx('#9a98a2') : hx('#5e5c66');
          bg[36 * n + x] = hx('#3a3840');
        }
      }

      // Bench Curio foreground prop (standard)
      if (!leg) {
        if (curioK === 'Spatula') {
          X.line(B, spatX - 1, 45, spatX + 6, 43, hx('#b8b6c0'));
          put(B, spatX - 1, 45, hx('#dcdae2')); put(B, spatX - 2, 45, hx('#dcdae2'));
        } else if (curioK === 'Crystals') {
          const cr = LQ[2];
          put(B, 28, 45, cr[3]); put(B, 29, 44, cr[4]); put(B, 29, 45, cr[2]); put(B, 30, 43, cr[4]); put(B, 30, 44, cr[3]); put(B, 31, 45, cr[2]);
        } else if (curioK === 'Magnifier') {
          K.ell(B, 29, 44, 2.3, 2.3, hx('#c89c42')); K.ell(B, 29, 44, 1.3, 1.3, glassB); put(B, 28, 43, glint);
          X.line(B, 31, 45, 33, 47, hx('#6a4424'));
        } else {
          // Petri dish with glowing culture ring
          K.ell(B, 29.5, 45, 3.2, 1.4, glassO); K.ell(B, 29.5, 45, 2.2, 0.9, LQ[3][2]); put(B, 29, 45, LQ[3][4]);
        }
      }

      // Front layer: rack bar & posts + box front + label (drawn over tubes)
      const fg = new Uint32Array(n * n), F = { n, d: fg };
      const barY = 21;
      if (isHover) {
        // Sleek aerodynamic levitating composite hover-cradle & magnetic tube clamp bar
        rect(F, rx0 - 2, barY, total + 4, 3, rackW[2]);
        for (let x = rx0 - 1; x < rx0 + total + 1; x++) { fg[barY * n + x] = box[4]; fg[(barY + 2) * n + x] = box[0]; }
        put(F, rx0 - 2, barY + 1, hullTrim); put(F, rx0 + total + 1, barY + 1, hullTrim);
        // Slim aerodynamic stabilizer struts down to the floating pod
        rect(F, rx0 - 2, barY + 3, 2, 36 - barY - 3, rackW[1]); rect(F, rx0 + total, barY + 3, 2, 36 - barY - 3, rackW[1]);
        rect(F, rx0 - 2, barY + 3, 1, 36 - barY - 3, box[4]); rect(F, rx0 + total, barY + 3, 1, 36 - barY - 3, box[4]);
        // Levitating sleek aerodynamic composite pod (hovers at y=36..41, 4px clear above deck!)
        for (let y = 36; y <= 41; y++) {
          const inset = y === 36 ? 1 : y === 40 ? 1 : y === 41 ? 3 : 0;
          for (let x = bx0 + inset; x <= bx1 - inset; x++) {
            const topE = y === 36, botE = y === 41, lE = x === bx0 + inset, rE = x === bx1 - inset;
            let c = topE ? box[4] : botE ? box[0] : lE ? box[3] : rE ? box[1] : y === 37 ? box[3] : y >= 40 ? box[1] : box[2];
            if (y === 38 && x >= bx0 + 3 && x <= bx1 - 3) c = (x % 4 === 0) ? hullTrim : box[0];
            fg[y * n + x] = c;
          }
        }
        // Luminous twin blue ion thruster nozzles on underside of levitating pod
        for (const nx of [bx0 + 6, bx1 - 6]) {
          fg[41 * n + nx - 1] = ionR[2]; fg[41 * n + nx] = WHITE; fg[41 * n + nx + 1] = ionR[2];
        }
        // Sleek glowing status accents on pod nose flanks
        put(F, bx0 + 2, 37, hullTrim); put(F, bx1 - 2, 37, hullTrim);
      } else {
        rect(F, rx0 - 2, barY, total + 4, 3, rackW[2]); rect(F, rx0 - 2, barY, total + 4, 1, rackW[4]); rect(F, rx0 - 2, barY + 2, total + 4, 1, rackW[1]);
        rect(F, rx0 - 2, barY + 3, 2, 37 - barY - 3, rackW[1]); rect(F, rx0 + total, barY + 3, 2, 37 - barY - 3, rackW[1]);
        rect(F, rx0 - 2, barY + 3, 1, 37 - barY - 3, rackW[3]); rect(F, rx0 + total, barY + 3, 1, 37 - barY - 3, rackW[3]);
        for (let y = boxTop - 1; y <= boxBot; y++) for (let x = bx0; x <= bx1; x++) {
          let c = y === boxTop - 1 ? box[4] : y === boxBot ? box[0] : x === bx0 ? box[3] : x === bx1 ? box[1] : box[2];
          if (isAlc && (x === bx0 + 1 || x === bx1 - 1) && (y === boxTop || y === boxBot - 1)) c = hx('#f2ca62');
          fg[y * n + x] = c;
        }
        const lx0 = bx0 + 3, lx1 = bx1 - 3, ly0 = boxTop + 1, ly1 = boxBot - 2;
        const cream = isBio ? hx('#0e243a') : isAlc ? hx('#dfd0a8') : sink(hx('#e8dcbc'));
        const creamS = isBio ? hx('#1a3a58') : isAlc ? hx('#b89e68') : sink(hx('#c4b48e'));
        const lab = isBio ? LQ[0][3] : isAlc ? hx('#4a2018') : sink(hx('#4a2c30'));
        for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) fg[y * n + x] = y === ly1 ? creamS : cream;
        const ic = lx0 + 3, icL = LQ[(flaskC + 2) % LQ.length];
        for (const [x, y, c] of [[ic, ly0 + 1, lab], [ic, ly0 + 2, lab], [ic - 1, ly0 + 3, lab], [ic + 1, ly0 + 3, lab], [ic - 2, ly0 + 4, lab], [ic + 2, ly0 + 4, lab], [ic - 2, ly0 + 5, lab], [ic + 2, ly0 + 5, lab], [ic - 1, ly0 + 5, icL[2]], [ic, ly0 + 5, icL[2]], [ic + 1, ly0 + 5, icL[2]], [ic, ly0 + 4, icL[2]], [ic - 1, ly0 + 4, icL[3]], [ic + 1, ly0 + 4, icL[2]]]) put(F, x, y, c);
        for (let x = ic + 5; x <= lx1 - 1; x++) {
          if (K.hash(x, 1, seed) > 0.22) put(F, x, ly0 + 1 + (K.hash(x, 2, seed) < 0.3 ? 1 : 0), isBio ? LQ[0][4] : box[1]);
          if (x < lx1 - 4 && K.hash(x, 4, seed) > 0.3) put(F, x, ly0 + 4, lab);
        }
      }
      // Precompute sparse foreground pixel list for ultra-fast blit
      const fgIdx = [], fgCol = [];
      for (let i = 0; i < n * n; i++) if (fg[i]) { fgIdx.push(i); fgCol.push(fg[i]); }
      const fgLen = fgIdx.length;

      // ---- Fast tube renderer (upright path avoids sorting completely!) ----
      const cellsTmp = [], orderTmp = [];
      function tube(G, gx, gy, th, lv, Rp, fizzing) {
        const h = tw / 2;
        if (th === 0) {
          const mx = gx, my = gy - gripU;
          const x0 = Math.max(0, Math.floor(mx - h - 1)), x1 = Math.min(n - 1, Math.ceil(mx + h + 1));
          const y0 = Math.max(0, Math.floor(my)), y1 = Math.min(n - 1, Math.ceil(my + tubeLen));
          const fillH = Math.round((tubeLen - 2) * clamp(lv, 0.08, 0.92));
          const surf = Math.round(my + tubeLen - 1 - fillH);
          for (let y = y0; y <= y1; y++) {
            const u = y + 0.5 - my;
            if (u < -0.5 || u > tubeLen) continue;
            for (let x = x0; x <= x1; x++) {
              const v = x + 0.5 - mx;
              if (u < 0.6) { if (Math.abs(v) <= h + 0.7) G.d[y * n + x] = glassO; continue; }
              let rr = Math.abs(v);
              if (u > tubeLen - h) rr = Math.hypot(u - (tubeLen - h), v);
              if (rr > h) continue;
              if (rr > h - 1) { G.d[y * n + x] = glassO; continue; }
              const idx = y * n + x;
              if (y >= surf) {
                G.d[idx] = y === surf ? (fizzing ? WHITE : Rp[4]) : v < -0.4 ? Rp[3] : v > 0.6 ? Rp[1] : Rp[2];
              } else {
                G.d[idx] = v < -0.4 && v > -1.5 ? glint : glassB;
              }
            }
          }
          return { mx, my, surf };
        }
        const ax = Math.sin(th), ay = -Math.cos(th), px = Math.cos(th), py = Math.sin(th);
        const mx = gx + ax * gripU, my = gy + ay * gripU, bxp = mx - ax * tubeLen, byp = my - ay * tubeLen;
        const x0 = Math.max(0, Math.floor(Math.min(mx, bxp) - h - 2)), x1 = Math.min(n - 1, Math.ceil(Math.max(mx, bxp) + h + 2));
        const y0 = Math.max(0, Math.floor(Math.min(my, byp) - h - 2)), y1 = Math.min(n - 1, Math.ceil(Math.max(my, byp) + h + 2));
        cellsTmp.length = 0;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const rx = x + 0.5 - mx, ry = y + 0.5 - my, u = -(rx * ax + ry * ay), v = rx * px + ry * py;
          if (u < -0.5 || u > tubeLen) continue;
          if (u < 0.6) { if (Math.abs(v) <= h + 0.7) G.d[y * n + x] = glassO; continue; }
          let rr = Math.abs(v);
          if (u > tubeLen - h) rr = Math.hypot(u - (tubeLen - h), v);
          if (rr > h) continue;
          if (rr > h - 1) { G.d[y * n + x] = glassO; continue; }
          cellsTmp.push(y * n + x, v, y - u * 0.6);
        }
        const m = cellsTmp.length / 3, k = Math.round(m * lv);
        orderTmp.length = m;
        for (let i = 0; i < m; i++) orderTmp[i] = i;
        orderTmp.sort((a, b) => cellsTmp[3 * b + 2] - cellsTmp[3 * a + 2] || cellsTmp[3 * a] - cellsTmp[3 * b]);
        let surf = -1;
        for (let j = 0; j < m; j++) {
          const i = orderTmp[j], idx = cellsTmp[3 * i], v = cellsTmp[3 * i + 1];
          if (j < k) {
            const yy = idx / n | 0; if (surf < 0 || yy < surf) surf = yy;
            G.d[idx] = v < -0.4 ? Rp[3] : v > 0.6 ? Rp[1] : Rp[2];
          } else G.d[idx] = v < -0.4 && v > -1.5 ? glint : glassB;
        }
        return { mx, my, surf };
      }

      // ---- Flask geometry (Cone, Round, Retort, Beaker) ----
      const fTop = effFlask === 'Beaker' ? 19 : 14, neckB = effFlask === 'Beaker' ? 20 : 21, fBot = 34;
      const fhw = y => {
        if (effFlask === 'Beaker') return y === fTop ? 7.4 : 6.6;
        if (y < neckB) return y === fTop ? 3.6 : 2.6;
        if (effFlask === 'Cone') return 2.6 + (y - neckB + 1) / (fBot - neckB + 1) * 6.2;
        const r = 7, cy = fBot - r + 0.3, dy = y + 0.5 - cy;
        return Math.max(2.6, Math.sqrt(Math.max(0, r * r - dy * dy)));
      };
      const fSurf0 = effFlask === 'Cone' ? 26 : effFlask === 'Beaker' ? 25 : 25;

      function drawFlask(t, boil, bioPulse, hoverDy = 0) {
        for (let y = fTop; y <= fBot; y++) {
          const dyOut = y + hoverDy;
          if (dyOut < 0 || dyOut >= n) continue;
          const hw = fhw(y);
          for (let x = Math.floor(fcx - hw - 1); x <= Math.ceil(fcx + hw); x++) {
            const dx = x + 0.5 - fcx; if (Math.abs(dx) > hw) continue;
            const i = dyOut * n + x;
            if (y === fTop || Math.abs(dx) > hw - 1 || y === fBot) { d[i] = glassO; continue; }
            const wob = Math.round(Math.sin(x * 1.4 + t * (6 + boil * 7)) * (0.6 + boil * 0.7));
            const s = fSurf0 + wob;
            if (y < s) {
              d[i] = dx < -hw + 2.2 && dx > -hw + 0.9 && y > fTop + 1 ? glint : glassB;
              continue;
            }
            const low = (y - s) / Math.max(1, fBot - s), mid = 1 - Math.abs(dx) / hw;
            const v = low * 0.9 + mid * 0.8 + (dx < 0 ? 0.25 : -0.1) + bioPulse + (X.dith4(x, y) - 0.5) * 0.12;
            d[i] = y === s ? FQ[4] : v > 1.25 ? FQ[4] : v > 0.75 ? FQ[3] : v > 0.25 ? FQ[2] : FQ[1];
          }
        }
        // Graduated tick marks on Beaker
        if (effFlask === 'Beaker') {
          for (let y = 22; y <= 32; y += 3) { put(g, fcx + 3, y, glassO); put(g, fcx + 4, y, glassO); }
        }
        // Retort / Alembic curved copper-or-glass swan neck & drip condenser
        if (effFlask === 'Retort' || isAlc) {
          const neckCol = isAlc ? hx('#d8a846') : glassO;
          const hiCol = isAlc ? hx('#fff0a8') : glint;
          X.line(g, fcx, fTop, fcx + 4, fTop - 3, neckCol);
          X.line(g, fcx + 4, fTop - 3, fcx + 9, fTop + 3, neckCol);
          put(g, fcx + 2, fTop - 2, hiCol); put(g, fcx + 6, fTop - 1, hiCol);
          // Dripping distillate bead
          const dp = frac(t * (0.7 + boil * 0.6));
          const dy = Math.round(fTop + 4 + dp * 9);
          if (dy < 34) put(g, fcx + 9, dy, FQ[4]);
        }
        // Collar bands & Zero-G aerodynamic composite fins + glowing ion thruster ring
        if (isAlc) {
          for (let x = Math.floor(fcx - 3); x <= Math.ceil(fcx + 2); x++) put(g, x, neckB - 1, x < fcx ? hx('#f2ca62') : hx('#9a6a24'));
        } else if (isBio) {
          for (let x = Math.floor(fcx - 3); x <= Math.ceil(fcx + 2); x++) put(g, x, neckB - 1, rackW[4]);
        } else if (isHover) {
          // Aerodynamic composite collar & side stabilizer winglets
          for (let x = Math.floor(fcx - 3); x <= Math.ceil(fcx + 3); x++) {
            put(g, x, neckB - 1 + hoverDy, x < fcx ? box[4] : box[2]);
            put(g, x, neckB + hoverDy, box[0]);
          }
          // Left & right sleek swept composite thruster shells hugging the levitating flask
          const cy = fBot - 5 + hoverDy;
          for (const s of [-1, 1]) {
            const wx = Math.round(fcx + s * 7.4);
            put(g, wx, cy - 1, box[4]); put(g, wx + s, cy, box[3]); put(g, wx + s, cy + 1, box[2]);
            put(g, wx + s, cy + 2, box[0]); put(g, wx, cy + 2, hullTrim);
            put(g, wx + s, cy + 3, ionR[3]);
          }
          // Sleek aerodynamic underside thruster ring on the levitating flask
          const by = fBot + 1 + hoverDy;
          for (let x = Math.floor(fcx - 5); x <= Math.ceil(fcx + 5); x++) {
            const edge = Math.abs(x - fcx) > 3.5;
            put(g, x, by, edge ? box[3] : ionR[2]);
            put(g, x, by + 1, edge ? box[0] : (Math.abs(x - fcx) < 2 ? WHITE : ionR[3]));
          }
        }
        // Bubbles rising inside flask
        const nb = 5 + boil * 5;
        for (let b = 0; b < nb; b++) {
          const sp = 0.55 + K.hash(b, 1, seed) * 0.5 + boil * 0.9, p = frac(t * sp + K.hash(b, 2, seed));
          const by = Math.round(fBot - 1 - p * (fBot - 1 - fSurf0));
          const hw = fhw(by) - 2.2, bxx = Math.round(fcx - 0.5 + (K.hash(b, 3, seed) * 2 - 1) * hw * 0.8 + Math.sin(p * 9 + b) * 0.6);
          if (by <= fSurf0) { put(g, bxx, fSurf0 - 1 + hoverDy, FQ[4]); continue; }
          put(g, bxx, by + hoverDy, FQ[4]);
          if (K.hash(b, 4, seed) < 0.5 || boil) put(g, bxx + 1, by + hoverDy, FQ[4]);
        }
      }

      function puff(x, y, r, age, tint) {
        if (isHover) {
          // Luminous floating anti-grav plasma ion ring & glowing core
          const rr = Math.max(1.0, r * 0.85);
          for (let i = 0; i < 10; i++) {
            const a = i / 10 * Math.PI * 2;
            put(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.65, age < 0.45 ? ionR[3] : ionR[2]);
          }
          if (age < 0.5) put(g, x, y, WHITE);
          return;
        }
        if (isBio) {
          // Luminous floating spore orb
          X.disc(g, x, y, Math.max(1, r * 0.7), age < 0.5 ? tint : mix(tint, W[2], 0.45));
          put(g, x - 0.5, y - 0.5, WHITE);
          return;
        }
        const c = age < 0.45 ? mix(puffC[0], tint, 0.25) : age < 0.75 ? puffC[1] : puffC[2];
        X.disc(g, x, y, r, c);
        if (age < 0.45) X.disc(g, x - r * 0.3, y - r * 0.3, r * 0.45, mix(WHITE, tint, 0.1));
      }

      // ---- Pour state machine ----
      const PER = 12, OFF = 2.8;
      const st = { c: -1, cols: tubes.map(tb => tb.c), lvs: tubes.map(tb => tb.lv) };
      const plan = { a: 0, b: 1, from: 0, to: 0, ca: 0 };
      const tubeOverride = new Int8Array(effN).fill(-1);
      const tubeReactT = new Float32Array(effN).fill(-99);
      function planFor(c) {
        const ord = tubes.map((_, i) => i).sort((p, q) => st.lvs[q] - st.lvs[p] || p - q);
        const a = ord[Math.floor(K.hash(c, 7, seed) * Math.min(2, effN))];
        let b = ord[effN - 1 - Math.floor(K.hash(c, 8, seed) * Math.min(2, effN - 1))];
        if (b === a) b = ord[effN - 1] === a ? ord[effN - 2] : ord[effN - 1];
        const cb = st.cols[b], ca = st.cols[a];
        let to = (ca + cb + 1 + Math.floor(K.hash(c, 9, seed) * 3)) % LQ.length;
        if (to === cb) to = (to + 1) % LQ.length;
        return { a, b, ca, from: cb, to };
      }
      function stepTo(c) {
        if (c < st.c) { st.c = -1; st.cols = tubes.map(tb => tb.c); st.lvs = tubes.map(tb => tb.lv); }
        while (st.c < c) {
          if (st.c >= 0) { const p = planFor(st.c); st.lvs[p.a] -= 0.25; st.lvs[p.b] = Math.min(0.85, st.lvs[p.b] + 0.25); st.cols[p.b] = p.to; }
          st.c++;
        }
        Object.assign(plan, planFor(c));
      }

      const armU = [0.42, -0.91], armLen = Math.hypot(armU[0], armU[1]), aux = armU[0] / armLen, auy = armU[1] / armLen;
      const hand = K.layer(n);
      let tf = -99, stokeT = -99, tapSeq = 0, lastDragX = 25, lastDragY = 25;
      const userBursts = []; // { x, y, t0, colIdx }

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          // Check if tapping a test tube in the rack
          let hitTube = -1;
          if (tx <= bx1 + 2 && ty >= 12 && ty <= 44) {
            for (let i = 0; i < effN; i++) if (Math.abs(tx - tubes[i].cx) <= pitch * 0.6) { hitTube = i; break; }
          }
          if (hitTube >= 0) {
            const cur = tubeOverride[hitTube] >= 0 ? tubeOverride[hitTube] : st.cols[hitTube];
            tubeOverride[hitTube] = (cur + 1 + (tapSeq % (LQ.length - 1))) % LQ.length;
            tubeReactT[hitTube] = t;
            userBursts.push({ x: tubes[hitTube].cx, y: mouthY - 1, t0: t, ci: tubeOverride[hitTube] });
          } else if (tx >= 27 && ty >= 12) {
            tf = t; // Fizz over flask!
            userBursts.push({ x: fcx, y: fTop - 1, t0: t, ci: flaskC });
          } else {
            // Tap anywhere else: fizzy bubbles right there + mild flask surge!
            tf = Math.max(tf, t - 0.3);
            userBursts.push({ x: tx, y: ty, t0: t, ci: tapSeq % LQ.length });
          }
          if (userBursts.length > 8) userBursts.shift();
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          lastDragX = (flip ? 1 - g.input.x : g.input.x) * n;
          lastDragY = g.input.y * n;
          stokeT = t;
          if (lastDragX > 26 && t - tf > 2.2) tf = t - 0.4;
        }
        const stoke = clamp(1 - (t - stokeT) / 1.4, 0, 1);
        const ft = t - tf, fizz = ft >= 0 && ft < 4.6 ? ft : -1;
        const u = t + OFF, c = Math.floor(u / PER), ct = u - c * PER;
        stepTo(c);
        d.set(bg);

        // Background animated ambient particles for legendaries & Window light
        const hoverDy = isHover ? Math.round(-2.5 + Math.sin(t * 2.6) * 0.85) : 0;
        if (isHover) {
          // Rising zero-G ionized anti-grav motes
          for (let k = 0; k < 6; k++) {
            const a = frac(t * 0.45 + k * 0.17);
            const mx = 4 + ((k * 9 + seed) % 42) + Math.sin(t * 2 + k) * 1.4;
            const my = 31 - a * 18;
            put(g, mx, my, a < 0.4 ? ionR[3] : ionAcc);
          }
        } else if (isBio) {
          for (let k = 0; k < 8; k++) {
            const px = (K.hash(k, 1, seed) * n + Math.sin(t * 0.7 + k) * 3 + n) % n;
            const py = (K.hash(k, 2, seed) * 30 - t * (1.2 + (k & 1)) + 300) % 30;
            const pulse = Math.sin(t * 3 + k * 1.7) > 0;
            put(g, px, py, pulse ? LQ[k % LQ.length][4] : LQ[k % LQ.length][2]);
          }
        } else if (isAlc) {
          // Floating golden alchemical embers/runes
          for (let k = 0; k < 5; k++) {
            const a = frac(t * 0.25 + k * 0.2);
            const ex = 28 + Math.sin(a * 6 + k * 2.1) * 14, ey = 32 - a * 26;
            put(g, ex, ey, a < 0.5 ? hx('#ffe68a') : hx('#d88838'));
          }
        } else if (lightK === 'Window') {
          for (let k = 0; k < 4; k++) {
            const mx = 22 + K.hash(k, 4, seed) * 24 + Math.sin(t + k) * 1.5;
            const my = 6 + K.hash(k, 5, seed) * 22 + Math.cos(t * 0.7 + k) * 1.2;
            put(g, mx, my, mix(d[clamp(my | 0, 0, n - 1) * n + clamp(mx | 0, 0, n - 1)], WHITE, 0.35));
          }
        }

        // Heat source animation (flame / electric arc / blueprint pulse)
        const fl = K.hash(Math.floor(t * 12), 5, seed);
        const fx = Math.floor(fcx), sw = fl > 0.62 ? 1 : fl < 0.15 ? -1 : 0;
        if (isBio) {
          const glowCol = FQ[3];
          K.glow(g, fcx, 38, 10 + stoke * 3, glowCol, 3, 0.25 + fl * 0.08 + stoke * 0.12);
          if (legB === 'Arc Coil') {
            const ay = 38 + (fl > 0.5 ? 1 : 0);
            X.line(g, 36, 40, fx + sw, ay, WHITE); X.line(g, fx + sw, ay, 41, 40, FQ[4]);
            put(g, fx, ay - 1, LQ[1][4]);
          } else if (legB === 'Orb Lamp') {
            const oy = 39 + Math.sin(t * 3) * 0.8;
            X.disc(g, fcx, oy, 2.2 + stoke * 0.5, FQ[3]); X.disc(g, fcx - 0.5, oy - 0.5, 1.1, WHITE);
          } else {
            // Glowing crystal tip
            put(g, 38, 37, WHITE); put(g, 41, 38, LQ[1][4]);
          }
        } else if (isHover) {
          // Glowing pulsing blue ion thruster rings beneath BOTH levitating flask & hover-pod!
          const boost = stoke * 0.35 + (fizz >= 0 ? 0.3 : 0);
          K.glow(g, fcx, 39.5, 11 + stoke * 3, ionR[2], 3, 0.30 + fl * 0.06 + boost * 0.18);
          K.glow(g, 13.5, 44.0, 10 + stoke * 2, ionR[2], 3, 0.22 + fl * 0.05 + boost * 0.12);
          // Expanding concentric blue ion rings under the levitating flask
          for (let rIdx = 0; rIdx < 2; rIdx++) {
            const p = frac(t * (1.2 + stoke * 1.1) + rIdx * 0.5);
            const ry = lerp(fBot + 2 + hoverDy, 43.2, p);
            const rx = lerp(3.4, 6.8 + stoke * 1.5, p);
            const rCol = p < 0.45 ? WHITE : p < 0.78 ? ionR[3] : ionR[2];
            for (let a = 0; a < 14; a++) {
              const ang = a / 14 * Math.PI * 2;
              put(g, fcx + Math.cos(ang) * rx, ry + Math.sin(ang) * 1.15, rCol);
            }
          }
          // Vertical ionized plasma thrust beam core between pad & levitating flask
          for (let y = fBot + 3 + hoverDy; y <= 42; y++) {
            put(g, fcx, y, ((y + Math.floor(t * 14)) & 1) ? WHITE : ionR[3]);
            put(g, fcx - 1, y, ionR[2]); put(g, fcx + 1, y, ionR[2]);
          }
          // Crisp concentric glowing blue ion hover-rings pulsing cleanly beneath the floating composite tube pod
          for (let rIdx = 0; rIdx < 2; rIdx++) {
            const podP = frac(t * (1.15 + stoke * 0.9) + rIdx * 0.5);
            const podY = lerp(42.5, 45.6, podP);
            const podRx = lerp(6.8, 10.2, podP);
            const pCol = podP < 0.45 ? WHITE : podP < 0.78 ? ionR[3] : ionR[2];
            for (let a = 0; a < 18; a++) {
              const ang = a / 18 * Math.PI * 2;
              put(g, 13.5 + Math.cos(ang) * podRx, podY + Math.sin(ang) * 0.9, pCol);
            }
          }
        } else {
          const fh = 3 + (fl < 0.3 ? 1 : 0) + (fizz >= 0 || stoke > 0.2 ? 1 : 0);
          const fCol = isAlc && legA === 'Mercury' ? FLAME_BLUE : FLAME;
          K.glow(g, fcx, 37, 9 + stoke * 3, fCol[2], 3, 0.22 + fl * 0.05 + stoke * 0.12);
          put(g, fx, 39, fCol[0]); put(g, fx - 1, 39, mix(fCol[0], fCol[1], 0.5)); put(g, fx + 1, 39, mix(fCol[0], fCol[1], 0.5));
          put(g, fx - 1, 38, fCol[1]); put(g, fx, 38, fCol[4]); put(g, fx + 1, 38, fCol[1]);
          put(g, fx - 1, 37, fCol[2]); put(g, fx, 37, fCol[3]); put(g, fx + 1, 37, fCol[2]);
          put(g, fx + (sw > 0 ? 1 : 0), 36, fCol[3]); put(g, fx + (sw > 0 ? 0 : -1), 36, fCol[2]);
          if (fh > 3) put(g, fx + sw, 35, fCol[2]);
          if (isAlc && legB === 'Candles') {
            for (const cx of [35, 38, 41]) { put(g, cx, 40, fCol[4]); put(g, cx, 39, fCol[2]); }
          }
        }

        // Tubes in the rack
        const lifting = ct > 2.7 && ct < 9.4, A = plan.a, Bt = plan.b;
        const pourK = seg(ct, 4.8, 7.0);
        const lvA = st.lvs[A] - 0.25 * pourK, lvB = Math.min(0.85, st.lvs[Bt] + 0.25 * pourK);
        const colB = ct < 4.8 ? plan.from : pourK < 0.35 ? plan.from : pourK < 0.7 ? -1 : plan.to;
        const mixB = LQ[plan.from].map((q, i) => mix(q, LQ[plan.to][i], 0.5));
        let mouthB = null;
        for (let i = 0; i < effN; i++) {
          if (i === A && lifting) continue;
          const tb = tubes[i];
          const lv = i === A ? (ct >= 9.4 ? st.lvs[A] - 0.25 : st.lvs[A]) : i === Bt ? (ct >= 7 ? Math.min(0.85, st.lvs[Bt] + 0.25) : lvB) : st.lvs[i];
          const ov = tubeOverride[i];
          const baseCol = ov >= 0 ? ov : st.cols[i];
          const Rp = (ov >= 0) ? LQ[ov] : (i === Bt ? (ct >= 7 ? LQ[plan.to] : colB < 0 ? mixB : LQ[colB]) : LQ[baseCol]);
          const reactAge = t - tubeReactT[i];
          const r = tube(g, tb.cx, mouthY + gripU, 0, lv, Rp, reactAge >= 0 && reactAge < 1.8);
          if (i === Bt) mouthB = r;
          // Extra bubbles when reacted by tap or swirled by drag
          if (reactAge >= 0 && reactAge < 2.2) {
            for (let k = 0; k < 2; k++) {
              const pa = (reactAge - k * 0.35) / 1.5;
              if (pa > 0 && pa < 1) puff(tb.cx + Math.sin(pa * 6 + k) * 1.5, mouthY - 2 - pa * 11, 1.6 + pa * 1.8, pa, Rp[3]);
            }
          }
        }
        // Fast foreground blit (rack & box front)
        for (let i = 0; i < fgLen; i++) d[fgIdx[i]] = fgCol[i];

        // Flask bubbling
        const boil = (fizz >= 0 && fizz < 3.8) || stoke > 0.25 ? 1 : 0;
        const bioPulse = (isBio || isHover) ? Math.sin(t * 2.6) * 0.25 : 0;
        drawFlask(t, boil, bioPulse, hoverDy);

        // Steam from flask neck (drifts gently toward drag pointer!)
        const windDx = stoke * clamp((lastDragX - fcx) * 0.18, -5, 5);
        for (let k = 0; k < 2 + (stoke > 0.2 ? 1 : 0); k++) {
          const a = frac(t * (0.35 + stoke * 0.25) + k * 0.33);
          puff(fcx - 0.5 + Math.sin(a * 5 + k) * 1.5 + windDx * a, fTop + hoverDy - 3 - a * 11, 1.7 + a * 1.8, 0.45 + a * 0.5, FQ[3]);
        }
        // Smoke from poured tube
        if (mouthB) for (let k = 0; k < 3; k++) {
          const age = (ct - 6.6 - k * 0.6) / 2.6;
          if (age < 0 || age > 1) continue;
          puff(tubes[Bt].cx + Math.sin(age * 5 + k * 2) * 1.5 + windDx * age, mouthY - 3 - age * 12, 2.2 + age * 2.6, age, LQ[plan.to][3]);
        }

        // Hand and lifted tube
        const a0x = tubes[A].cx, a0y = mouthY + gripU;
        let gx = a0x, gy = a0y, th = 0, show = false;
        if (ct > 1.5 && ct < 10.6) {
          show = true;
          const side = tubes[Bt].cx - tubeLen + 2 >= 0 ? 1 : -1, thP = side * 1.76;
          const pmx = tubes[Bt].cx - side * 1.0, pmy = mouthY - 3;
          const pgx = pmx - Math.sin(thP) * gripU, pgy = pmy + Math.cos(thP) * gripU;
          const ly = a0y - 13;
          if (ct < 2.7) { const k = seg(ct, 1.5, 2.7); gx = a0x + aux * 40 * (1 - k); gy = a0y + auy * 40 * (1 - k); }
          else if (ct < 3.7) gy = lerp(a0y, ly, seg(ct, 2.7, 3.7));
          else if (ct < 7.6) { const k = seg(ct, 3.7, 4.8), kb = seg(ct, 7.0, 7.6); gx = lerp(a0x, pgx, k); gy = lerp(ly, pgy, k); th = thP * (k - kb * 0.75); }
          else if (ct < 8.6) { const k = seg(ct, 7.6, 8.6); gx = lerp(pgx, a0x, k); gy = lerp(pgy, ly, k); th = thP * 0.25 * (1 - k); }
          else if (ct < 9.4) gy = lerp(ly, a0y, seg(ct, 8.6, 9.4));
          else { const k = seg(ct, 9.4, 10.6); gx = a0x + aux * 40 * k; gy = a0y + auy * 40 * k; }
        }
        if (lifting) {
          const colA = tubeOverride[A] >= 0 ? tubeOverride[A] : st.cols[A];
          const r = tube(g, gx, gy, th, ct >= 9.4 ? st.lvs[A] - 0.25 : lvA, LQ[colA], false);
          if (ct > 4.9 && ct < 7.0 && mouthB) {
            const sx = Math.round(r.mx - 0.5), y0 = Math.round(r.my), y1 = mouthB.surf;
            const Ra = LQ[colA];
            for (let y = y0; y < y1; y++) put(g, sx, y, (y + Math.floor(t * 12)) % 3 ? Ra[2] : Ra[3]);
            put(g, sx - 1, y1, Ra[4]); put(g, sx + 1, y1, Ra[4]);
          }
        }
        if (show) {
          arm(hand, gx, gy, aux, auy, skin, sleeve, -1, 4.5, cuffTrim);
          K.commit(g, hand, ink);
          const tx = Math.round(gx - aux * 0.5 - 2), ty = Math.round(gy + 1);
          put(g, tx, ty, skin[2]); put(g, tx, ty - 1, skin[3]); put(g, tx - 1, ty, ink);
          const ax = Math.sin(th), ay = -Math.cos(th), px = Math.cos(th), py = Math.sin(th);
          if (lifting) for (const [a, col] of [[0.2, skin[3]], [1.2, skin[2]], [2.2, skin[1]]])
            for (let v = -tw / 2 - 0.3; v <= tw / 2 + 0.6; v += 0.5) put(g, gx + ax * a + px * v, gy + ay * a + py * v, col);
        }

        // Fizzing over foam eruption
        if (fizz >= 0) {
          const up = clamp(fizz / 0.8, 0, 1), down = clamp((fizz - 3.4) / 1.2, 0, 1), foamTop = Math.round(lerp(fSurf0, fTop, up));
          const foam = isHover ? [ionR[2], ionR[3], WHITE] : [FQ[3], mix(FQ[4], WHITE, 0.5), WHITE];
          for (let y = foamTop; y < fSurf0 + 2; y++) {
            const hw = fhw(y) - 1, dyOut = y + hoverDy;
            if (dyOut < 0 || dyOut >= n) continue;
            for (let x = Math.floor(fcx - hw); x < Math.ceil(fcx + hw); x++) {
              if (y >= foamTop + Math.round(down * (fSurf0 - fTop))) {
                d[dyOut * n + x] = K.hash(x >> 1, (y + Math.floor(t * 4)) >> 1, seed) < 0.22 ? foam[2] : x + 0.5 < fcx - hw + 1.2 ? foam[2] : foam[1];
              }
            }
          }
          if (fizz > 0.5 && down < 1) {
            const k = clamp((fizz - 0.5) / 0.6, 0, 1) * (1 - down), wob = Math.sin(t * 9) * 0.3;
            K.ell(g, fcx, fTop + hoverDy - 1 + (1 - k), 2.5 + k * 3.2 + wob, 1.2 + k * 2.2, (x, y, nx, ny) => ny < -0.35 && nx < 0.2 ? foam[2] : ny > 0.4 ? foam[0] : foam[1]);
            const runLen = clamp((fizz - 0.8) / 1.8, 0, 1) * (fBot - fTop - 2), cut = down * (fBot - fTop);
            for (const s of [-1, 1]) for (let y = fTop + 1 + Math.round(cut); y < fTop + 1 + runLen; y++) {
              const x = Math.round(fcx - 0.5 + s * (fhw(y) + 0.3));
              put(g, x, y + hoverDy, foam[1]); put(g, x + s, y + hoverDy, (y + (s > 0 ? 1 : 0)) % 4 === 0 ? foam[2] : foam[0]);
            }
            if (runLen > 2 && cut < runLen) for (const s of [-1, 1]) {
              const y = Math.round(fTop + runLen), x = Math.round(fcx - 0.5 + s * (fhw(y) + 0.5));
              X.disc(g, x + 0.5, y + hoverDy + 0.5, 1.4, foam[1]); put(g, x, y + hoverDy, foam[2]);
            }
          }
        }

        // Interactive tap bubble bursts & drag shimmer
        for (const b of userBursts) {
          const age = (t - b.t0) / 1.8;
          if (age < 0 || age > 1) continue;
          const Rp = LQ[b.ci % LQ.length];
          for (let k = 0; k < 5; k++) {
            const ang = k * 1.26 + b.ci;
            const bx = b.x + Math.cos(ang) * age * 6.5;
            const by = b.y - age * 9 + Math.sin(ang) * age * 3;
            if (age < 0.7) X.disc(g, bx, by, 1.15 - age * 0.5, k & 1 ? Rp[4] : Rp[3]);
            put(g, bx, by - 0.5, WHITE);
          }
        }
        if (stoke > 0.15) {
          for (let k = 0; k < 4; k++) {
            const a = frac(t * 1.8 + k * 0.25);
            const sx = lastDragX + Math.cos(t * 5 + k * 1.6) * (2.5 + a * 2);
            const sy = lastDragY - a * 6;
            put(g, sx, sy, isHover ? ionR[3] : FQ[4]);
          }
        }
        // ---- Rare Find visual art (Chemistry Set)
        if (!leg && rf.tier === 1) {
          // Rare · Gold Elixir: shimmering golden reaction motes & luminous 24k elixir glint around the flask!
          for (let k = 0; k < 6; k++) {
            const a = frac(t * 0.65 + k * 0.17);
            const gx = Math.round(fcx + Math.sin(t * 3.4 + k * 1.8) * (2.8 + a * 2.5));
            const gy = Math.round(fTop + 3 - a * 12);
            put(g, gx, gy, a < 0.45 ? hx('#fff8c4') : hx('#f2be34'));
          }
          const spX = Math.round(fcx - 1 + Math.sin(t * 4) * 2), spY = Math.round(fTop + 8);
          put(g, spX, spY, hx('#fffce6')); put(g, spX - 1, spY, hx('#ffd64c')); put(g, spX + 1, spY, hx('#ffd64c'));
          put(g, spX, spY - 1, hx('#ffd64c')); put(g, spX, spY + 1, hx('#ffd64c'));
        } else if (!leg && rf.tier === 2) {
          // Secret · Lab Mouse: adorable tiny white mouse with brass lab goggles peeking on the bench corner!
          const mx = 42, my = 44, twitch = (Math.floor(t * 6) % 5 === 0) ? 1 : 0;
          X.disc(g, mx, my, 3.0, hx('#ece8e0'));
          X.disc(g, mx - 2.2, my - 1.2, 2.0, hx('#f8f4ee'));
          put(g, mx - 3, my - 3 - twitch, hx('#f4a8b4')); put(g, mx - 1, my - 3, hx('#f4a8b4'));
          // Tiny brass goggles!
          rect(g, mx - 4, my - 2, 3, 1, hx('#e6b434')); put(g, mx - 3, my - 2, hx('#70e0ff'));
          put(g, mx - 4, my - 1, hx('#f490a0')); // pink nose
          // Curled pink tail
          X.line(g, mx + 3, my + 1, mx + 5, my - 1 + twitch, hx('#e89aa8'));
        }
        if (flip) flipRows(g);
      };
    },
  });

  // =========================================================================================================
  // 2. CHALKBOARD
  // =========================================================================================================
  const CB_LIGHT = {
    Afternoon: { key: hx('#ffd894'), amb: hx('#10141c'), sink: 0.16, k: 0.30 },
    Late: { key: hx('#ffa864'), amb: hx('#140e1a'), sink: 0.26, k: 0.34 },
    Morning: { key: hx('#fff0c4'), amb: hx('#1a2230'), sink: 0.06, k: 0.32 },
    Lamp: { key: hx('#ffda96'), amb: hx('#0e121c'), sink: 0.28, k: 0.34 },
  };
  const CB_BOARD = {
    Green: pal('#0e1e1e #162e26 #20422e #2e5838 #4a7444'),
    Black: pal('#14161c #1c1e26 #262a32 #333842 #464c58'),
    Slate: pal('#121a26 #182434 #213044 #2c4058 #3e5672'),
    Teal: pal('#0c1e24 #143038 #1e464e #2c6066 #428084'),
  };
  const CB_FRAME = {
    Oak: pal('#2e1a10 #4e2e1a #744828 #9a6a3c #c49460'),
    Pine: pal('#3a2814 #5e4222 #8a6634 #b08c4c #d4b070'),
    Metal: pal('#34363e #50545c #747880 #9a9ea4 #c4c6c8'),
    Walnut: pal('#20120c #382016 #563222 #784830 #9c6646'),
  };
  const CB_WALL = {
    Cream: pal('#4a4234 #6a604c #8e8268 #b2a586 #d4c8a8'),
    Sage: pal('#2e3a30 #44543f #607058 #7c8e72 #a0b292'),
    Blue: pal('#2a3240 #3e4a5c #58677c #76869a #9caabc'),
  };
  const CB_CHALK = { white: hx('#eef0e2'), yellow: hx('#f4de7c'), pink: hx('#f4a4bc'), blue: hx('#a4d0f4'), green: hx('#b4e49c') };
  const ring = (cx, cy, rx, ry, a0 = -Math.PI / 2, turns = 1, m = 18) => { const p = []; for (let i = 0; i <= m; i++) { const a = a0 + i / m * Math.PI * 2 * turns; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
  const CB_SHAPES = {
    circle: (x, y, w, h) => [ring(x + w / 2, y + h / 2, w / 2, h / 2)],
    triangle: (x, y, w, h) => [[[x + w / 2, y], [x + w, y + h], [x, y + h], [x + w / 2, y]]],
    square: (x, y, w, h) => { const s = Math.min(w, h), a = x + (w - s) / 2; return [[[a, y], [a + s, y], [a + s, y + h], [a, y + h], [a, y]]]; },
    star: (x, y, w, h) => { const p = [], cx = x + w / 2, cy = y + h * 0.54; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? w * 0.22 : w / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * h / w]); } return [p]; },
    house: (x, y, w, h) => [[[x + 1, y + h * 0.45], [x + 1, y + h], [x + w - 1, y + h], [x + w - 1, y + h * 0.45]], [[x, y + h * 0.48], [x + w / 2, y], [x + w, y + h * 0.48]], [[x + w * 0.42, y + h], [x + w * 0.42, y + h * 0.7], [x + w * 0.62, y + h * 0.7], [x + w * 0.62, y + h]]],
    sun: (x, y, w, h) => { const cx = x + w / 2, cy = y + h / 2, out = [ring(cx, cy, w * 0.26, h * 0.26)]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; out.push([[cx + Math.cos(a) * w * 0.36, cy + Math.sin(a) * h * 0.36], [cx + Math.cos(a) * w * 0.52, cy + Math.sin(a) * h * 0.52]]); } return out; },
    kite: (x, y, w, h) => [[[x + w / 2, y], [x + w * 0.9, y + h * 0.38], [x + w / 2, y + h * 0.75], [x + w * 0.1, y + h * 0.38], [x + w / 2, y]], [[x + w / 2, y + h * 0.75], [x + w * 0.35, y + h * 0.88], [x + w * 0.55, y + h], [x + w * 0.4, y + h]]],
    heart: (x, y, w, h) => { const p = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2, hxp = 16 * Math.pow(Math.sin(a), 3), hyp = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); p.push([x + w / 2 + hxp / 34 * w, y + h * 0.42 - hyp / 30 * h]); } return [p]; },
    tree: (x, y, w, h) => [[[x + w * 0.42, y + h], [x + w * 0.42, y + h * 0.55]], [[x + w * 0.6, y + h], [x + w * 0.6, y + h * 0.55]], ring(x + w / 2, y + h * 0.32, w * 0.46, h * 0.32, Math.PI / 2 + 0.5, 0.86)],
    boat: (x, y, w, h) => [[[x, y + h * 0.66], [x + w, y + h * 0.66], [x + w * 0.8, y + h], [x + w * 0.2, y + h], [x, y + h * 0.66]], [[x + w * 0.5, y + h * 0.66], [x + w * 0.5, y]], [[x + w * 0.5, y + h * 0.05], [x + w * 0.92, y + h * 0.55], [x + w * 0.5, y + h * 0.55]]],
    fish: (x, y, w, h) => [ring(x + w * 0.42, y + h / 2, w * 0.4, h * 0.3, 0.6, 0.82), [[x + w * 0.78, y + h * 0.3], [x + w, y + h * 0.7], [x + w, y + h * 0.3], [x + w * 0.78, y + h * 0.7]]],
    spiral: (x, y, w, h) => { const p = []; for (let i = 0; i <= 28; i++) { const a = i * 0.45, r = 0.15 + 0.85 * i / 28; p.push([x + w / 2 + Math.cos(a) * r * w / 2, y + h / 2 + Math.sin(a) * r * h / 2]); } return [p]; },
    planet: (x, y, w, h) => [ring(x + w / 2, y + h / 2, w * 0.28, h * 0.28), ring(x + w / 2, y + h / 2, w * 0.52, h * 0.18, -0.3, 1, 16)],
    cup: (x, y, w, h) => [[[x + w * 0.15, y + h * 0.35], [x + w * 0.15, y + h * 0.85], [x + w * 0.75, y + h * 0.85], [x + w * 0.75, y + h * 0.35], [x + w * 0.15, y + h * 0.35]], [[x + w * 0.75, y + h * 0.45], [x + w * 0.95, y + h * 0.52], [x + w * 0.95, y + h * 0.72], [x + w * 0.75, y + h * 0.78]], [[x + w * 0.35, y + h * 0.25], [x + w * 0.42, y + h * 0.05]], [[x + w * 0.58, y + h * 0.25], [x + w * 0.64, y + h * 0.05]]],
    flower: (x, y, w, h) => { const cx = x + w / 2, cy = y + h * 0.34, out = [ring(cx, cy, w * 0.14, h * 0.14), [[cx, cy + h * 0.14], [cx, y + h]], [[cx, y + h * 0.72], [cx + w * 0.28, y + h * 0.58]]]; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; out.push(ring(cx + Math.cos(a) * w * 0.24, cy + Math.sin(a) * h * 0.2, w * 0.14, h * 0.12, 0, 1, 10)); } return out; },
    rocket: (x, y, w, h) => [[[x + w * 0.5, y], [x + w * 0.76, y + h * 0.36], [x + w * 0.72, y + h * 0.78], [x + w * 0.28, y + h * 0.78], [x + w * 0.24, y + h * 0.36], [x + w * 0.5, y]], [[x + w * 0.24, y + h * 0.65], [x + w * 0.08, y + h * 0.9], [x + w * 0.3, y + h * 0.78]], [[x + w * 0.76, y + h * 0.65], [x + w * 0.92, y + h * 0.9], [x + w * 0.7, y + h * 0.78]]],
  };
  const CB_GLYPHS = [
    [[[0, 0.5], [1, 0], [2, 0.4], [2, 1.4], [0.6, 3], [0, 5], [3, 5]]],
    [[[0, 0], [3, 0], [1, 5]], [[0.5, 2.5], [2.5, 2.5]]],
    [[[1.5, 0], [1.5, 5]], [[0, 1.2], [1.5, 0]]],
    [ring(1.5, 2.5, 1.5, 2.5, -1.4, 1, 10)],
    [[[3, 0], [0, 0], [0, 2.2], [2.4, 2.2], [3, 3.6], [2, 5], [0, 4.6]]],
    [ring(1.5, 1.4, 1.4, 1.4, 0, 1, 8), [[2.9, 1.4], [2.4, 5]]],
    [[[0, 0], [0, 3], [3, 3]], [[2, 1], [2, 5]]],
    [ring(1.5, 3.4, 1.5, 1.6, 0, 1, 8), [[0.1, 3], [1.8, 0]]],
  ];
  const CB_PLUS = [[[1.5, 1], [1.5, 4]], [[0, 2.5], [3, 2.5]]], CB_EQ = [[[0, 1.8], [3, 1.8]], [[0, 3.4], [3, 3.4]]];

  add({
    name: 'Chalkboard', countTraits: ["Lesson","Frame","Ledge","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Drag across the board to draw in chalk, tap to stamp a chalk star, or tap the ledge to puff chalk dust.',
    recipe: 'A classroom chalkboard close up, with sunlight or an overhead lamp lying across it. A hand draws lessons—shapes, geometry, astronomy, music or botany—stroke by stroke while chalk dust trickles to the ledge, then wipes it clean with the rubber and starts anew. Drag to draw in chalk, tap to stamp stars, or tap the ledge to puff dust.',
    make(R, U, g) {
      const leg = legOf(g, 'Chalkboard', ['Star Chart', 'Neon Menu', 'Chroma Titanium']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const { n, d } = g, seed = R.int(1, 99999);
      const boardK = chooseU(g, mixU(seed, 21), 'Green', [['Green', 36], ['Black', 24], ['Slate', 24], ['Teal', 16]]);
      const lightK = chooseU(g, mixU(seed, 22), 'Afternoon', [['Afternoon', 34], ['Morning', 24], ['Late', 22], ['Lamp', 20]]);
      const frameK = choose(g, R, 'Oak', [['Oak', 34], ['Pine', 26], ['Metal', 22], ['Walnut', 18]]);
      const wallK = choose(g, R, 'Cream', [['Cream', 36], ['Sage', 32], ['Blue', 32]]);
      const chalkK = choose(g, R, 'Coloured', [['Coloured', 65], ['White', 35]]);
      const lessonK = chooseU(g, mixU(seed, 27), 'Shapes', [['Shapes', 26], ['Geometry', 22], ['Astronomy', 20], ['Music', 16], ['Botany', 16]]);
      const ledgeK = chooseU(g, mixU(seed, 29), 'Chalks', [['Chalks', 34], ['Apple', 24], ['Ruler', 24], ['Bell', 18]]);
      const skinStd = SKINS[R.int(0, SKINS.length - 1)];
      const sleeveStd = SLEEVES[g.home ? 'Mustard' : R.pick(Object.keys(SLEEVES))];
      const top = g.home ? 4 : R.int(3, 6), bot = g.home ? 37 : R.int(35, 38), bl = g.home ? 3 : R.int(2, 4), br = n - 1 - bl;
      const slant = g.home ? 0.5 : (lightK === 'Morning' ? -R.range(0.35, 0.65) : R.range(0.35, 0.7));
      const sa = g.home ? 6 : (lightK === 'Morning' ? R.int(18, 28) : R.int(2, 12));
      const sw = g.home ? 22 : R.int(17, 24);
      const sTop = top - 2 + (g.home ? 0 : R.int(0, 4));
      const stickX = g.home ? [8, 13, 30] : [R.int(5, 10), R.int(12, 17), R.int(27, 32)];
      const rubX = g.home ? 37 : R.int(20, 38);
      const rubPalStd = pal(g.home ? '#5a2a1c #8a4a2a #b06a3c' : R.pick(['#5a2a1c #8a4a2a #b06a3c', '#1c2a5a #2a427e #3e5aa6', '#5a1c22 #8a2a32 #b44048']));

      const isStar = leg && leg.id === 0;
      const isNeon = leg && leg.id === 1;
      const isTi = leg && leg.id === 2;
      let legA = '', legB = '', legC = '', rf = { tier: 0, label: 'None', R: null };
      if (isStar) {
        legA = wpick(leg.R, [['Midnight', 42], ['Nebula', 32], ['Obsidian', 26]]);
        legB = wpick(leg.R, [['Gilded', 42], ['Silver', 32], ['Aurora', 26]]);
        legC = wpick(leg.R, [['Zodiac', 38], ['Orrery', 34], ['Comet', 28]]);
        T(g, 'Slate', legA); T(g, 'Ink', legB); T(g, 'Chart', legC); T(g, 'Frame', 'Brass');
      } else if (isNeon) {
        legA = wpick(leg.R, [['Cyber Pink', 40], ['Tangerine', 34], ['Electric Violet', 26]]);
        legB = wpick(leg.R, [['Glass', 40], ['Night Brick', 34], ['Tile Trim', 26]]);
        legC = wpick(leg.R, [['Cafe', 40], ['Arcade', 34], ['Music', 26]]);
        T(g, 'Neon', legA); T(g, 'Surface', legB); T(g, 'Signage', legC); T(g, 'Frame', 'Alloy');
      } else if (isTi) {
        legA = wpick(leg.R, [['Oil-Slick', 42], ['Cobalt Gold', 32], ['Hyper Violet', 26]]);
        legB = wpick(leg.R, [['Faceted', 40], ['Damascus', 34], ['Brushed', 26]]);
        legC = wpick(leg.R, [['Sacred Prism', 38], ['Turbine', 34], ['Circuit Crest', 28]]);
        T(g, 'Finish', legA); T(g, 'Machining', legB); T(g, 'Engraving', legC); T(g, 'Frame', 'Titanium');
      } else {
        rf = rareOf(g, 'Chalkboard', 'Gold Star Sticker', 'Chalk Owl');
        T(g, 'Board', boardK); T(g, 'Light', lightK); T(g, 'Lesson', lessonK); T(g, 'Frame', frameK); T(g, 'Ledge', ledgeK);
        T(g, 'Rare Find', rf.label);
      }

      const L = CB_LIGHT[lightK];
      const sink = c => mix(c, L.amb, L.sink), sinkR = r => r.map(sink);
      let BD = sinkR(CB_BOARD[boardK]), FR = sinkR(CB_FRAME[frameK]), WL = sinkR(CB_WALL[wallK]);
      let skin = skinStd, sleeve = sleeveStd, cuffTrim = 0;
      let ink = mix(L.amb, BD[0], 0.3);
      let rubTop = rubPalStd, felt = pal('#3a383e #56545a #7e7c80 #a8a6a8');
      let legChalks = null, tiOil = null;

      if (isStar) {
        BD = legA === 'Midnight' ? pal('#070d20 #0c1632 #122048 #1b2e60 #284280')
          : legA === 'Nebula' ? pal('#120a22 #1e1238 #2c1a50 #3f266c #58388e')
          : pal('#07141c #0c222e #143242 #1e465a #2c5e78');
        FR = pal('#3c280c #6a4814 #9e7222 #cfa03a #f4d06a');
        WL = pal('#0c1020 #141a30 #1e2644 #2a345a #3a4674');
        legChalks = legB === 'Gilded' ? [hx('#fff4c8'), hx('#ffd468'), hx('#e4b448'), hx('#b8e4ff')]
          : legB === 'Silver' ? [hx('#f4f8ff'), hx('#a8dcff'), hx('#c8d4f8'), hx('#ffe8a8')]
          : [hx('#ff98c4'), hx('#74e8f4'), hx('#ffd882'), hx('#f4f0ff')];
        sleeve = pal('#101630 #1c2854 #2c4080 #4864b4'); cuffTrim = hx('#f4d06a');
        rubTop = pal('#3a2410 #6a4618 #a8762c'); ink = hx('#070b18');
      } else if (isNeon) {
        BD = pal('#080a14 #0d1020 #14182c #1e243e #2c3456');
        FR = pal('#222634 #383e52 #566078 #7e8aa6 #b0bcd6');
        WL = legB === 'Night Brick' ? pal('#1c1018 #2e1824 #462434 #623244 #824458') : pal('#0d101c #161a2c #222840 #323a58 #465074');
        legChalks = legA === 'Cyber Pink' ? [hx('#ff48a4'), hx('#44e8ff'), hx('#ffd448'), hx('#f4ecff')]
          : legA === 'Tangerine' ? [hx('#ff8430'), hx('#4ce4ff'), hx('#ffe668'), hx('#ff5884')]
          : [hx('#b468ff'), hx('#ff5c98'), hx('#4ce8ff'), hx('#ffdc58')];
        sleeve = pal('#141422 #24243a #3a3a5c #585888');
        rubTop = pal('#1a2234 #2c3a56 #465c84'); ink = hx('#060812');
      } else if (isTi) {
        BD = pal('#0a0e1e #141c38 #202d56 #364a84 #6c88c4');
        FR = pal('#12182c #243052 #425484 #7c96cc #dce8ff');
        WL = pal('#0a0d1a #12182c #1c2644 #2a3860 #42568c');
        tiOil = legA === 'Oil-Slick'
          ? pal('#0c1228 #142862 #1e46b4 #4c32cc #8a34d8 #c848a0 #e89c3c #f4cc56 #eef6ff')
          : legA === 'Cobalt Gold'
          ? pal('#091024 #102454 #1a44a8 #2e6ce0 #58a6f4 #c88c28 #f0be40 #ffe47a #f4faff')
          : pal('#0f0a22 #22124c #4c229e #8e2ed4 #dc42a8 #38c8e8 #eab840 #ffe284 #f2f6ff');
        legChalks = legA === 'Oil-Slick' ? [hx('#ffd458'), hx('#54d8ff'), hx('#d474ff'), hx('#f4faff')]
          : legA === 'Cobalt Gold' ? [hx('#ffda58'), hx('#68c0ff'), hx('#fff4be'), hx('#a8e2ff')]
          : [hx('#ff68cc'), hx('#4ceeff'), hx('#ffd85a'), hx('#d49eff')];
        sleeve = pal('#10162c #1e2a50 #324682 #6284cc'); cuffTrim = legChalks[0];
        rubTop = pal('#26324e #5a72a4 #d2e4ff');
        felt = pal('#101424 #1e2842 #36466c #6880b4');
        ink = hx('#080b18');
      }

      const ledgeY = bot + 2, sBot = n;
      const sMid = Math.round(sTop + (sBot - sTop) * 0.42);
      // Precompute sun / lamp light map (0, 1, 2) once in make()
      const sunMap = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let s = 0;
        if (isStar) {
          const d0 = Math.hypot((x - 25) / 20, (y - 20) / 16);
          s = d0 < 0.72 ? 2 : d0 < 0.92 ? 1 : 0;
        } else if (isNeon) {
          // Subtle diagonal glass specular reflection bar
          const u = x - y * 0.75;
          s = (u > 14 && u < 20) ? 1 : (u > 23 && u < 25) ? 1 : 0;
        } else if (isTi) {
          // Sharp diagonal anisotropic studio rim highlight across anodized titanium
          const u = x * 0.85 + y * 0.65;
          s = (u > 18 && u < 30) ? 2 : (u > 36 && u < 44) ? 1 : 0;
        } else if (lightK === 'Lamp') {
          // Overhead brass sconce cone from top-center
          const dx = Math.abs(x - 25), dy = y - top;
          if (dy >= 0 && dx < 6 + dy * 0.62) {
            const dist = Math.hypot((x - 25) / 19, (y - top - 4) / 26);
            s = dist < 0.75 ? 2 : dist < 1.0 ? 1 : 0;
          }
        } else if (y >= sTop && y <= sBot) {
          const u = x - (y - sTop) * slant - sa;
          if (u >= 0 && u < sw && Math.abs(u - sw / 2) >= 0.7 && y !== sMid) {
            s = (u < 1 || u >= sw - 1 || y === sTop) ? 1 : 2;
          }
        }
        sunMap[y * n + x] = s;
      }
      const keyCol = isStar ? hx('#84a4e8') : isNeon ? hx('#9ab4ff') : isTi ? hx('#e6f2ff') : L.key;
      const keyK = isStar ? 0.16 : isNeon ? 0.12 : isTi ? 0.24 : L.k;
      const litAt = (c, idx) => { const s = sunMap[idx]; return s ? mix(c, keyCol, s === 2 ? keyK : keyK * 0.5) : c; };

      // Static background
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x, s = sunMap[i];
        let c;
        const inBoard = x >= bl && x <= br && y >= top && y <= bot;
        const inFrame = x >= bl - 2 && x <= br + 2 && y >= top - 2 && y <= bot + 1;
        if (inBoard) {
          const e = Math.min(x - bl, br - x, y - top, bot - y);
          let v = e < 1 ? 0 : e < 3 ? 1 : 2;
          if (isStar) {
            // Subtle celestial longitude/latitude arcs on observatory slate
            const r = Math.hypot(x - 25, y - 20);
            const grid = Math.abs(r - 13) < 0.45 || Math.abs(r - 7) < 0.4 || (y === 20 && (x & 1) === 0) || (x === 25 && (y & 1) === 0);
            c = grid ? BD[3] : litAt(BD[v], i);
          } else if (isNeon) {
            c = e < 1 ? BD[0] : s ? mix(BD[2], hx('#6a82b4'), 0.2) : BD[1];
          } else if (isTi) {
            // Anodized oil-slick iridescent titanium over precision-machined facets
            const rx = x - bl, ry = y - top;
            const diag = (rx * 0.08 + ry * 0.065) % 1;
            let fVal = 0, edgeHi = false, edgeLo = false;
            if (legB === 'Faceted') {
              // Crisp CNC-machined triangular prism facets catching grazing oil-slick sheen
              const cellS = 8, fx = rx % cellS, fy = ry % cellS;
              const cx = (rx / cellS) | 0, cy = (ry / cellS) | 0;
              const tri = (fx > fy ? 1 : 0) + (fx + fy >= cellS ? 2 : 0);
              const fAng = (cx * 0.14 + cy * 0.19 + tri * 0.22 + (seed % 7) * 0.09) % 1;
              fVal = fAng * 0.62 + diag * 0.38;
              edgeHi = fx === 0 || fy === 0 || fx === fy;
              edgeLo = fx + fy === cellS - 1;
            } else if (legB === 'Damascus') {
              // Liquid-titanium Damascus ripple bands with oil-slick interference
              const wv = Math.sin(rx * 0.34 + Math.sin(ry * 0.28 + seed) * 2.1 + ry * 0.2) * 0.5 + 0.5;
              fVal = wv * 0.58 + diag * 0.42;
              edgeHi = wv > 0.88;
            } else {
              // Micro-brushed titanium with razor diagonal iridescent sheen bands
              const brsh = K.hash(ry, rx >> 3, seed + 19) * 0.14;
              const sheen = Math.sin((rx * 0.22 + ry * 0.17) * 1.1) * 0.5 + 0.5;
              fVal = sheen * 0.72 + brsh + (s === 2 ? 0.14 : 0);
              edgeHi = s === 2 && (ry & 3) === 0;
            }
            const oIdx = clamp(Math.floor(fVal * (tiOil.length - 1.2)), 0, tiOil.length - 2);
            // Rich deep metallic midtones so bright laser-etched titanium engravings pop with razor contrast
            c = mix(BD[0], tiOil[oIdx], s === 2 ? 0.48 : 0.36);
            if (edgeHi) c = mix(c, tiOil[Math.min(tiOil.length - 1, oIdx + 2)], 0.38);
            if (edgeLo) c = mix(c, BD[0], 0.48);
            if (e < 1) c = BD[0];
            else if (e === 1) c = mix(c, tiOil[tiOil.length - 1], 0.32);
          } else {
            if (v === 2 && K.hash(x >> 3, y >> 1, seed + 7) < 0.12 && X.dith4(x, y) < 0.5) v = 3;
            c = s === 2 ? litAt(BD[Math.min(4, v + 1)], i) : litAt(BD[v], i);
          }
        } else if (inFrame) {
          const fy = y < top ? top - 1 - y : y > bot ? y - bot - 1 : -1;
          const fx = x < bl ? bl - 1 - x : x > br ? x - br - 1 : -1;
          c = fy === 1 || fx === 1 ? FR[3] : FR[1];
          if (y < top && fy === 1) c = FR[4];
          if (x > br && fx === 1) c = FR[2];
          if (isTi) {
            // Anodized oil-slick CNC bevel gradient around titanium frame
            const pIdx = clamp(Math.floor(((x * 0.04 + y * 0.05) % 1) * (tiOil.length - 1)), 1, tiOil.length - 2);
            c = mix(c, tiOil[pIdx], fy === 1 || fx === 1 ? 0.55 : 0.35);
            if ((y === top - 2 && x >= bl - 1 && x <= br + 1) || (x === bl - 2 && y >= top - 1 && y <= bot)) c = mix(c, WHITE, 0.35);
          }
          c = litAt(c, i);
        } else {
          if (isNeon && legB === 'Night Brick') {
            const brk = (y % 4 === 0) || ((x + ((y >> 2) & 1) * 3) % 6 === 0);
            c = brk ? WL[0] : WL[y > ledgeY ? 1 : 2];
          } else if (isTi) {
            // Machined dark gunmetal-indigo ribbed studio wall
            const flute = (x % 4 === 0) ? 0 : (x % 4 === 1) ? 2 : 1;
            c = WL[y > ledgeY ? Math.max(0, flute - 1) : flute];
          } else {
            c = WL[y > ledgeY ? 1 : 2];
            if (y > ledgeY && X.dith4(x, y) < 0.25 && y < ledgeY + 3) c = WL[0];
          }
          c = litAt(c, i);
        }
        bg[i] = c;
      }

      // Corner ornaments on special frames & overhead lamp shade
      if (isStar || isTi || frameK === 'Walnut') {
        const rv = isStar ? hx('#fff0a8') : isTi ? hx('#eef6ff') : hx('#d8aa50');
        for (const [rx, ry] of [[bl - 1, top - 1], [br + 1, top - 1], [bl - 1, bot + 1], [br + 1, bot + 1]]) {
          put(B, rx, ry, rv);
          if (isTi) put(B, rx + (rx < 25 ? -1 : 1), ry, legChalks[0]);
        }
      }
      if (!leg && lightK === 'Lamp') {
        rect(B, 21, 0, 9, 2, hx('#8a6a2a')); rect(B, 22, 1, 7, 1, hx('#e6c268'));
        for (let x = 22; x <= 28; x++) put(B, x, 2, hx('#fff4c4'));
      }
      if (isNeon) {
        // Little café string-light bulbs along top wall edge
        for (let x = 6; x <= 44; x += 9) { put(B, x, 0, legChalks[x % legChalks.length]); put(B, x, 1, WHITE); }
      }

      // Ledge + chalk dust + ledge props
      for (let x = bl - 3; x <= br + 3; x++) {
        if (x < 0 || x >= n) continue;
        const idx = ledgeY * n + x;
        put(B, x, ledgeY, litAt(FR[4], idx)); put(B, x, ledgeY + 1, litAt(FR[3], idx));
        put(B, x, ledgeY + 2, litAt(FR[1], idx)); put(B, x, ledgeY + 3, WL[0]);
        if (!isNeon && !isTi && K.hash(x >> 1, 9, seed) < 0.45) {
          put(B, x, ledgeY, litAt(mix(FR[4], CB_CHALK.white, 0.55), idx));
        }
        if (isTi && x >= bl && x <= br) {
          const tIdx = clamp(Math.floor(((x - bl) / (br - bl)) * (tiOil.length - 1)), 1, tiOil.length - 2);
          put(B, x, ledgeY, mix(FR[4], tiOil[tIdx], 0.55));
        }
      }
      // Chalk sticks / neon markers / gold inlay sticks on ledge
      const chalks = ['white', 'yellow', 'pink', 'blue', 'green'];
      stickX.forEach((x, k) => {
        const idx = ledgeY * n + x;
        const c = legChalks ? legChalks[k % legChalks.length] : CB_CHALK[k === 0 || chalkK === 'White' ? 'white' : chalks[1 + (k + seed) % 4]];
        rect(B, x, ledgeY - 1, 4, 1, litAt(c, idx)); put(B, x + 3, ledgeY - 1, litAt(shade(c, 0.78), idx));
      });
      // Extra standard ledge props (Apple / Ruler / Bell)
      if (!leg && ledgeK === 'Apple') {
        const ax = rubX > 26 ? 19 : 38;
        X.disc(B, ax, ledgeY - 2, 2.1, hx('#c42830')); put(B, ax - 1, ledgeY - 3, hx('#f47870'));
        put(B, ax, ledgeY - 4, hx('#4a2c14')); put(B, ax + 1, ledgeY - 4, hx('#4e8a3c'));
      } else if (!leg && ledgeK === 'Ruler') {
        X.line(B, bl + 1, bot + 1, bl + 5, bot - 8, hx('#e0b442'));
        X.line(B, bl + 2, bot + 1, bl + 6, bot - 8, hx('#b08424'));
      } else if (!leg && ledgeK === 'Bell') {
        const bx = rubX > 26 ? 20 : 38;
        rect(B, bx - 1, ledgeY - 2, 4, 2, hx('#d4a63a')); put(B, bx, ledgeY - 3, hx('#f4d878'));
        put(B, bx + 1, ledgeY - 3, hx('#f4d878')); put(B, bx, ledgeY - 4, hx('#4a3018'));
      }

      const RW = 8, RH = 4;
      function rubber(G, x, y) {
        x = Math.round(x); y = Math.round(y);
        for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
          const px = x + i, py = y + j;
          if (px < 0 || px >= n || py < 0 || py >= n) continue;
          let c = j === 0 ? (i === 0 || i === RW - 1 ? rubTop[1] : rubTop[2]) : j === 1 ? rubTop[0] : j === RH - 1 ? felt[0] : K.hash(i, j, seed) < 0.4 ? felt[3] : felt[2];
          if (isStar && j === 0 && (i === 3 || i === 4)) c = hx('#f4d06a');
          if (isNeon && j === 0 && (i === 2 || i === 5)) c = legChalks[0];
          if (isTi && j === 0 && i >= 1 && i <= RW - 2) c = i & 1 ? legChalks[0] : legChalks[1];
          put(G, px, py, litAt(c, py * n + px));
        }
      }

      // ---- Lesson & legendary cycle composer ----
      const chalkCols = chalkK === 'White' ? ['white'] : ['white', 'white', 'yellow', 'pink', 'blue', 'green'];
      const shapeKeys = Object.keys(CB_SHAPES);
      const bw = br - bl - 3, bh = bot - top - 3;

      function compose(c) {
        const h = (k) => K.hash(c, k, seed), strokes = [];
        const addPolys = (polys, col) => { for (const p of polys) strokes.push({ pts: p, col }); };
        const pickCol = k => legChalks ? legChalks[Math.floor(h(k) * legChalks.length)] : CB_CHALK[chalkCols[Math.floor(h(k) * chalkCols.length)]];
        const sum = (x0, y0, nA, nB, nC, col) => {
          let x = x0;
          const gl = k => { addPolys(CB_GLYPHS[Math.floor(h(50 + k) * CB_GLYPHS.length)].map(p => p.map(([a, b]) => [x + a, y0 + b])), col); x += 4.5; };
          const sym = S => { addPolys(S.map(p => p.map(([a, b]) => [x + a, y0 + b])), col); x += 4.5; };
          let k = 0;
          for (let i = 0; i < nA; i++) gl(k++);
          sym(CB_PLUS);
          for (let i = 0; i < nB; i++) gl(k++);
          sym(CB_EQ);
          for (let i = 0; i < nC; i++) gl(k++);
        };
        const x0 = bl + 2, y0 = top + 2;

        if (isStar) {
          const cx = (bl + br) / 2, cy = (top + bot) / 2;
          if (legC === 'Orrery') {
            addPolys([ring(cx, cy, 3.2, 3.2)], legChalks[1]);
            addPolys([ring(cx, cy, 8, 6)], legChalks[0]);
            addPolys([ring(cx, cy, 14, 10)], legChalks[3]);
            addPolys(CB_SHAPES.planet(cx + 6, cy - 8, 9, 8), legChalks[1]);
            addPolys(CB_SHAPES.star(x0 + 1, y0 + 1, 7, 7), legChalks[0]);
          } else if (legC === 'Comet') {
            addPolys(CB_SHAPES.star(x0 + 3, y0 + 3, 10, 10), legChalks[1]);
            strokes.push({ pts: [[x0 + 11, y0 + 8], [br - 4, y0 + 15]], col: legChalks[0] });
            strokes.push({ pts: [[x0 + 10, y0 + 11], [br - 7, y0 + 19]], col: legChalks[3] });
            addPolys(CB_SHAPES.planet(x0 + 2, bot - 12, 11, 9), legChalks[2]);
            strokes.push({ pts: [[x0 + 16, bot - 9], [x0 + 22, bot - 13], [x0 + 28, bot - 7], [br - 4, bot - 11]], col: legChalks[0] });
          } else {
            // Zodiac ring + constellation polyline
            addPolys([ring(cx, cy, 14, 12)], legChalks[2]);
            const pts = [[cx - 9, cy - 4], [cx - 3, cy - 7], [cx + 2, cy - 2], [cx + 8, cy - 5], [cx + 5, cy + 5], [cx - 4, cy + 6]];
            strokes.push({ pts, col: legChalks[0] });
            addPolys(CB_SHAPES.star(cx - 5, cy - 4, 8, 8), legChalks[1]);
          }
        } else if (isNeon) {
          if (legC === 'Cafe') {
            addPolys(CB_SHAPES.cup(x0 + 2, y0 + 2, 13, 13), legChalks[1]);
            addPolys(CB_SHAPES.heart(x0 + 19, y0 + 2, 12, 12), legChalks[0]);
            strokes.push({ pts: [[x0 + 2, y0 + 18], [br - 3, y0 + 18]], col: legChalks[2] });
            sum(x0 + 3, y0 + 21, 1, 1, 2, legChalks[3]);
          } else if (legC === 'Arcade') {
            addPolys(CB_SHAPES.rocket(x0 + 2, y0 + 1, 13, 15), legChalks[0]);
            addPolys(CB_SHAPES.star(x0 + 18, y0 + 2, 13, 13), legChalks[2]);
            sum(x0 + 3, y0 + 20, 2, 1, 2, legChalks[1]);
          } else {
            // Music neon board
            for (let l = 0; l < 4; l++) strokes.push({ pts: [[x0 + 1, y0 + 4 + l * 4], [br - 2, y0 + 4 + l * 4]], col: legChalks[1] });
            for (let k = 0; k < 4; k++) {
              const nx = x0 + 5 + k * 8, ny = y0 + 6 + ((k * 3 + c) % 3) * 4;
              addPolys([ring(nx, ny, 2.2, 1.8)], legChalks[0]);
              strokes.push({ pts: [[nx + 2, ny], [nx + 2, ny - 6]], col: legChalks[2] });
            }
            addPolys(CB_SHAPES.star(x0 + 14, y0 + 20, 8, 8), legChalks[0]);
          }
        } else if (isTi) {
          const cx = (bl + br) / 2, cy = (top + bot) / 2;
          if (legC === 'Sacred Prism') {
            // Precision-machined concentric diamond + octagram prism + calibration ticks
            strokes.push({ pts: [[cx, cy - 12], [cx + 14, cy], [cx, cy + 12], [cx - 14, cy], [cx, cy - 12]], col: legChalks[0] });
            strokes.push({ pts: [[cx - 9, cy - 8], [cx + 9, cy - 8], [cx + 9, cy + 8], [cx - 9, cy + 8], [cx - 9, cy - 8]], col: legChalks[1] });
            addPolys([ring(cx, cy, 4.5, 4.5)], legChalks[2]);
            strokes.push({ pts: [[x0 + 1, cy], [cx - 14, cy]], col: legChalks[3] });
            strokes.push({ pts: [[cx + 14, cy], [br - 2, cy]], col: legChalks[3] });
          } else if (legC === 'Turbine') {
            // Aerospace radial rotor blades + bearing rings
            addPolys([ring(cx, cy, 12, 11)], legChalks[1]);
            addPolys([ring(cx, cy, 4.2, 4.0)], legChalks[0]);
            for (let a = 0; a < 6; a++) {
              const r0 = a * Math.PI / 3, r1 = r0 + 0.42;
              strokes.push({ pts: [[cx + Math.cos(r0) * 4.2, cy + Math.sin(r0) * 4.0], [cx + Math.cos(r1) * 12, cy + Math.sin(r1) * 11]], col: a & 1 ? legChalks[0] : legChalks[2] });
            }
          } else {
            // Precision machined geometric chevron crest & mitered corner brackets
            strokes.push({ pts: [[x0 + 2, y0 + 2], [x0 + 10, y0 + 2], [x0 + 14, y0 + 6]], col: legChalks[1] });
            strokes.push({ pts: [[br - 3, y0 + 2], [br - 11, y0 + 2], [br - 15, y0 + 6]], col: legChalks[1] });
            strokes.push({ pts: [[cx, y0 + 4], [cx + 11, cy], [cx, bot - 4], [cx - 11, cy], [cx, y0 + 4]], col: legChalks[0] });
            strokes.push({ pts: [[cx - 6, cy - 2], [cx, cy - 6], [cx + 6, cy - 2]], col: legChalks[2] });
            strokes.push({ pts: [[cx - 6, cy + 2], [cx, cy + 6], [cx + 6, cy + 2]], col: legChalks[3] });
          }
        } else if (lessonK === 'Geometry') {
          addPolys(CB_SHAPES.triangle(x0 + 2, y0 + 2, 15, 14), pickCol(20));
          strokes.push({ pts: [[x0 + 9.5, y0 + 2], [x0 + 9.5, y0 + 16]], col: pickCol(21) });
          addPolys(CB_SHAPES.circle(x0 + 20, y0 + 2, 13, 13), pickCol(22));
          strokes.push({ pts: [[x0 + 20, y0 + 8.5], [x0 + 33, y0 + 8.5]], col: pickCol(23) });
          sum(x0 + 2, y0 + 20, 1, 1, 2, CB_CHALK.white);
        } else if (lessonK === 'Astronomy') {
          addPolys(CB_SHAPES.planet(x0 + 2, y0 + 2, 16, 13), pickCol(20));
          addPolys(CB_SHAPES.star(x0 + 22, y0 + 2, 9, 9), pickCol(21));
          addPolys(CB_SHAPES.sun(x0 + 23, y0 + 14, 11, 11), pickCol(22));
          strokes.push({ pts: [[x0 + 3, y0 + 20], [x0 + 11, y0 + 17], [x0 + 17, y0 + 23]], col: CB_CHALK.white });
        } else if (lessonK === 'Music') {
          for (let l = 0; l < 4; l++) strokes.push({ pts: [[x0 + 1, y0 + 4 + l * 4], [br - 2, y0 + 4 + l * 4]], col: CB_CHALK.white });
          for (let k = 0; k < 4; k++) {
            const nx = x0 + 6 + k * 8, ny = y0 + 6 + ((k + c) % 3) * 4;
            addPolys([ring(nx, ny, 2.2, 1.8)], pickCol(20 + k));
            strokes.push({ pts: [[nx + 2, ny], [nx + 2, ny - 6]], col: pickCol(20 + k) });
          }
          addPolys(CB_SHAPES.heart(x0 + 14, y0 + 20, 8, 8), pickCol(28));
        } else if (lessonK === 'Botany') {
          addPolys(CB_SHAPES.flower(x0 + 2, y0 + 1, 16, 22), pickCol(20));
          addPolys(CB_SHAPES.sun(x0 + 22, y0 + 2, 11, 11), pickCol(21));
          strokes.push({ pts: [[x0 + 1, y0 + 24], [br - 2, y0 + 24]], col: pickCol(22) });
          sum(x0 + 20, y0 + 16, 1, 1, 1, CB_CHALK.white);
        } else {
          // Signature Shapes + sum lesson
          const kind = c === 0 && g.home ? 0 : Math.floor(h(1) * 3);
          if (kind === 0 || kind === 2) {
            const m = kind === 0 ? 3 : 2, cw = Math.floor(bw / m), sz = Math.min(cw - 3, Math.floor(bh * 0.5));
            for (let i = 0; i < m; i++) {
              const key = c === 0 && g.home ? ['sun', 'house', 'boat'][i] : shapeKeys[Math.floor(h(10 + i) * shapeKeys.length)];
              addPolys(CB_SHAPES[key](x0 + i * cw + (cw - sz) / 2, y0 + 1, sz, sz), pickCol(20 + i));
            }
            const sy = y0 + sz + 5;
            if (kind === 0) sum(x0 + 1, sy, 1, 1, 2, CB_CHALK.white);
            else sum(x0 + 1, sy - 2, 2, 1, 2, CB_CHALK.white);
            if (h(3) < 0.6 && sy + 9 < bot) strokes.push({ pts: [[x0 + 1, sy + 7], [x0 + 1 + bw * 0.6, sy + 7]], col: pickCol(30) });
          } else {
            const big = Math.min(bh - 6, 17), key = shapeKeys[Math.floor(h(10) * shapeKeys.length)], key2 = shapeKeys[Math.floor(h(11) * shapeKeys.length)];
            addPolys(CB_SHAPES[key](x0 + 1, y0 + 1, big, big), pickCol(20));
            addPolys(CB_SHAPES[key2](x0 + big + 5, y0 + 2, big * 0.6, big * 0.6), pickCol(21));
            strokes.push({ pts: [[x0, y0 + big + 3], [x0 + bw - 1, y0 + big + 3]], col: pickCol(22) });
            sum(x0 + big + 3, y0 + big * 0.6 + 4, 1, 1, 1, CB_CHALK.white);
          }
        }

        const cells = [], keys = [];
        let tu = 0, px = null, py = null;
        const seen = new Set();
        for (const st of strokes) {
          const pts = st.pts.map(([a, b]) => [clamp(Math.round(a), bl + 1, br - 1), clamp(Math.round(b), top + 1, bot - 1)]);
          if (px !== null) tu += Math.hypot(pts[0][0] - px, pts[0][1] - py) / 3 + 1.5;
          for (let j = 0; j + 1 < pts.length; j++) {
            X.line({ n, d: null }, pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], (x, y, k) => {
              if (k === 0 && j > 0) return;
              keys.push(tu, x, y);
              const i = y * n + x;
              if (!seen.has(i)) { seen.add(i); if (isNeon || isTi || K.hash(x, y, seed + c) > 0.08) cells.push(i, tu, st.col); }
              tu += 1;
            });
          }
          px = pts[pts.length - 1][0]; py = pts[pts.length - 1][1];
        }
        return { cells, keys, total: Math.max(1, tu) };
      }

      let cache = null, cacheC = -1;
      const tipAt = (D, tu) => {
        const k = D.keys, m = k.length / 3;
        if (!m) return [n / 2, n / 2];
        let lo = 0, hi = m - 1;
        if (tu <= k[0]) return [k[1], k[2]];
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (k[mid * 3] <= tu) lo = mid; else hi = mid - 1; }
        if (lo >= m - 1) return [k[lo * 3 + 1], k[lo * 3 + 2]];
        const t0 = k[lo * 3], t1 = k[lo * 3 + 3], f = t1 > t0 ? clamp((tu - t0) / (t1 - t0), 0, 1) : 0;
        return [lerp(k[lo * 3 + 1], k[lo * 3 + 4], f), lerp(k[lo * 3 + 2], k[lo * 3 + 5], f)];
      };

      const passes = Math.ceil((bot - top + 1) / RH), wx0 = bl - 1, wx1 = br - RW + 2;
      const wipeAt = new Float32Array(n * n).fill(2);
      for (let y = top; y <= bot; y++) for (let x = bl; x <= br; x++) {
        const p = Math.min(passes - 1, Math.floor((y - top) / RH)), dir = p & 1 ? -1 : 1;
        const f = dir > 0 ? (x - wx0) / (wx1 + RW - wx0) : (wx1 + RW - x) / (wx1 + RW - wx0);
        wipeAt[y * n + x] = (p + clamp(f, 0, 1)) / passes;
      }
      const rubberPos = w => { const p = Math.min(passes - 1, Math.floor(w * passes)), f = w * passes - p, dir = p & 1 ? -1 : 1; return [dir > 0 ? lerp(wx0, wx1, f) : lerp(wx1, wx0, f), top + p * RH]; };
      const PER = 16.4, OFF = 3.8, D0 = 0.8, D1 = 9.3, W0 = 11.0, W1 = 14.2;
      const armUx = 0.42, armUy = 0.91, hand = K.layer(n);

      const chalkLit = (c, idx) => {
        if (isNeon) return mix(c, WHITE, 0.48);
        if (isStar) return mix(c, WHITE, sunMap[idx] ? 0.35 : 0.1);
        if (isTi) return sunMap[idx] === 2 ? mix(c, WHITE, 0.46) : mix(c, WHITE, 0.18);
        const s = sunMap[idx];
        return s === 2 ? mix(c, WHITE, 0.45) : s === 1 ? mix(c, WHITE, 0.15) : mix(c, BD[2], 0.22);
      };

      // Interactive state (zero R draws!)
      const stamps = [];     // { x, y, t0, c, kind, col }
      const userDots = [];   // { idx, col, c } from dragging chalk
      const dustPuffs = [];  // { x, y, t0 }
      let tapSeq = 0, prevDragX = -1, prevDragY = -1;
      const stampCols = legChalks || [CB_CHALK.yellow, CB_CHALK.pink, CB_CHALK.blue, CB_CHALK.white];
      const stampKinds = ['star', 'heart', 'spiral', 'sun'];

      return (t) => {
        const u = t + OFF, c = Math.floor(u / PER), ct = u - c * PER;
        if (c !== cacheC) { cache = compose(c); cacheC = c; }
        const D = cache;

        for (const tp of g.input.taps()) {
          tapSeq++;
          const x = Math.round(tp.x * n), y = Math.round(tp.y * n);
          if (x > bl + 2 && x < br - 2 && y > top + 2 && y < bot - 2) {
            stamps.push({ x, y, t0: t, c, kind: stampKinds[tapSeq % stampKinds.length], col: stampCols[tapSeq % stampCols.length] });
            if (stamps.length > 8) stamps.shift();
          } else {
            dustPuffs.push({ x: clamp(x, bl, br), y: Math.min(y, ledgeY), t0: t });
            if (dustPuffs.length > 6) dustPuffs.shift();
          }
        }
        // Dragging draws live chalk strokes directly on the board!
        if (g.input.down && g.input.inside) {
          const dx = Math.round(g.input.x * n), dy = Math.round(g.input.y * n);
          if (dx >= bl + 1 && dx <= br - 1 && dy >= top + 1 && dy <= bot - 1) {
            const dcol = stampCols[(tapSeq + 1) % stampCols.length];
            const x0 = prevDragX >= 0 ? prevDragX : dx, y0 = prevDragY >= 0 ? prevDragY : dy;
            X.line({ n, d: null }, x0, y0, dx, dy, (px, py) => {
              if (px > bl && px < br && py > top && py < bot) {
                userDots.push({ idx: py * n + px, col: dcol, c });
                if (userDots.length > 180) userDots.shift();
              }
            });
            prevDragX = dx; prevDragY = dy;
          } else { prevDragX = -1; prevDragY = -1; }
        } else { prevDragX = -1; prevDragY = -1; }

        d.set(bg);
        const wipeT = ct < W0 ? -1 : clamp((ct - W0) / (W1 - W0), 0, 1.0001);
        const drawn = ct < D0 ? 0 : ct >= D1 ? D.total + 1 : (ct - D0) / (D1 - D0) * D.total;

        // Ambient twinkling background stars on Star Chart & live metallic specular sweep on Chroma Titanium
        if (isStar) {
          for (let k = 0; k < 14; k++) {
            const sx = bl + 2 + Math.floor(K.hash(k, 1, seed) * (br - bl - 4));
            const sy = top + 2 + Math.floor(K.hash(k, 2, seed) * (bot - top - 4));
            const twk = Math.sin(t * 2.5 + k * 1.9);
            if (twk > 0.1) d[sy * n + sx] = twk > 0.7 ? legChalks[0] : BD[4];
          }
        } else if (isTi) {
          // Grazing razor-sharp iridescent specular glint sweeping across machined titanium facets
          const swP = ((t * 14) % 92) - 14;
          for (let y = top; y <= bot; y++) {
            const sx = Math.round(swP - (y - top) * 0.75);
            for (let dx = 0; dx <= 1; dx++) {
              const x = sx + dx;
              if (x > bl && x < br) {
                const idx = y * n + x;
                d[idx] = mix(d[idx], dx === 0 ? WHITE : tiOil[(x + y) % tiOil.length], dx === 0 ? 0.48 : 0.35);
              }
            }
          }
        }

        // Chalk strokes on the board
        const cl = D.cells;
        for (let j = 0; j < cl.length; j += 3) {
          if (cl[j + 1] > drawn) continue;
          const i = cl[j];
          if (wipeT >= 0 && wipeT >= wipeAt[i]) continue;
          const col = cl[j + 2];
          if (isNeon) {
            // Crisp glowing neon halo around neighbouring pixels inside board
            const gx = i % n, gy = i / n | 0;
            const halo = mix(BD[1], col, 0.55);
            if (gx > bl) d[i - 1] = mix(d[i - 1], halo, 0.72);
            if (gx < br) d[i + 1] = mix(d[i + 1], halo, 0.72);
            if (gy > top) d[i - n] = mix(d[i - n], halo, 0.72);
            if (gy < bot) d[i + n] = mix(d[i + n], halo, 0.72);
          } else if (isTi) {
            // Precision CNC-etched 1px dark groove bevel below/right + metallic specular gleam
            if ((i % n) < br && (i / n | 0) < bot) d[i + n + 1] = BD[0];
          }
          d[i] = chalkLit(col, i);
        }

        // User-dragged live chalk strokes
        for (const uDot of userDots) {
          if (uDot.c !== c) continue;
          if (wipeT >= 0 && wipeT >= wipeAt[uDot.idx]) continue;
          if (isNeon) {
            const i = uDot.idx;
            d[i - 1] = mix(d[i - 1], uDot.col, 0.3); d[i + 1] = mix(d[i + 1], uDot.col, 0.3);
          }
          d[uDot.idx] = chalkLit(uDot.col, uDot.idx);
        }

        // Tapped chalk stamps
        for (const s of stamps) {
          if (s.c !== c) continue;
          if (wipeT >= 0 && wipeT >= wipeAt[s.y * n + s.x]) continue;
          const k = clamp((t - s.t0) / 0.5, 0, 1);
          const polys = CB_SHAPES[s.kind](s.x - 3, s.y - 3, 7, 7);
          for (const poly of polys) {
            const m = Math.max(1, Math.floor(k * (poly.length - 1)));
            for (let q = 0; q < m; q++) X.line(g, poly[q][0], poly[q][1], poly[q + 1][0], poly[q + 1][1], (x, y) => {
              if (x > bl && x < br && y > top && y < bot) put(g, x, y, chalkLit(s.col, y * n + x));
            });
          }
        }

        // Wiping smear trail
        if (wipeT >= 0) {
          const now = (ct - W0) / (W1 - W0);
          const smCol = isStar ? legChalks[0] : isNeon ? legChalks[1] : isTi ? legChalks[1] : CB_CHALK.white;
          for (let y = top; y <= bot; y++) for (let x = bl; x <= br; x++) {
            const i = y * n + x, age = (now - wipeAt[i]) * (W1 - W0);
            if (age < 0 || age > 2.2) continue;
            if (K.hash(x >> 2, y, seed + c) >= 0.5 || (age > 1.4 && X.dith4(x, y) < (age - 1.4) / 0.8)) continue;
            d[i] = mix(d[i], smCol, age < 0.7 ? 0.16 : 0.09);
          }
        }

        // Dust puffs from ledge taps
        for (const p of dustPuffs) {
          const age = (t - p.t0) / 1.4;
          if (age < 0 || age > 1) continue;
          for (let k = 0; k < 5; k++) {
            const px = p.x + (k - 2) * (1.2 + age * 2.5), py = p.y - age * 7 - (k & 1) * 1.5;
            if (py > top) X.disc(g, px, py, 1.3 * (1 - age * 0.5), mix(CB_CHALK.white, BD[3], age * 0.5));
          }
        }

        // Rubber on ledge or in hand
        let hxp = null, hyp = null, rx = rubX, ry = ledgeY - RH + 1, inHand = false;
        const restR = [rubX, ledgeY - RH + 1], startR = rubberPos(0), endR = rubberPos(1);
        if (ct >= 10.0 && ct < 14.9) {
          if (ct < 10.6) { /* hand reaches for rubber */ }
          else if (ct < W0) { const k = seg(ct, 10.6, W0); rx = lerp(restR[0], startR[0], k); ry = lerp(restR[1], startR[1], k); inHand = true; }
          else if (ct < W1) { [rx, ry] = rubberPos(Math.min(1, wipeT)); inHand = true; }
          else { const k = seg(ct, W1, 14.9); rx = lerp(endR[0], restR[0], k); ry = lerp(endR[1], restR[1], k); inHand = true; }
        }
        rubber(g, rx, ry);

        const off = (x, y, k) => [x + armUx * 40 * k, y + armUy * 40 * k];
        const tip0 = tipAt(D, 0), tipEnd = tipAt(D, D.total);
        let chalkTip = null;
        if (ct < D0) { const k = 1 - seg(ct, 0, D0); [hxp, hyp] = off(tip0[0] + 2.5, tip0[1] + 2.5, k); chalkTip = [hxp - 2.5, hyp - 2.5]; }
        else if (ct < D1) { const p = tipAt(D, drawn); chalkTip = p; hxp = p[0] + 2.5; hyp = p[1] + 2.5; }
        else if (ct < 10.0) { const k = seg(ct, D1, 10.0) * 0.35; [hxp, hyp] = off(tipEnd[0] + 2.5, tipEnd[1] + 2.5, k); chalkTip = [hxp - 2.5, hyp - 2.5]; }
        else if (ct < 10.6) { const k = seg(ct, 10.0, 10.6); const a = off(tipEnd[0] + 2.5, tipEnd[1] + 2.5, 0.35); hxp = lerp(a[0], restR[0] + RW - 1, k); hyp = lerp(a[1], restR[1] + 1, k); }
        else if (inHand) { hxp = rx + RW - 1; hyp = ry + 1; }
        else if (ct < 15.6) { [hxp, hyp] = off(restR[0] + RW - 1, restR[1] + 1, seg(ct, 14.9, 15.6)); }

        if (chalkTip) {
          const tipCol = isStar ? hx('#ffd468') : isNeon ? legChalks[0] : isTi ? legChalks[0] : CB_CHALK.white;
          X.line(g, chalkTip[0], chalkTip[1], chalkTip[0] + 1.6, chalkTip[1] + 1.6, tipCol);
          if (isTi) put(g, chalkTip[0], chalkTip[1], WHITE);
        }
        if (ct > D0 && ct < D1 + 1.2) for (let k = 0; k < 2; k++) {
          const t0 = Math.floor((ct - D0) / 0.7 - k) * 0.7 + D0, age = ct - t0;
          if (t0 < D0 || t0 > D1) continue;
          const p = tipAt(D, (t0 - D0) / (D1 - D0) * D.total), y = p[1] + 1 + age * age * 22 + age * 4;
          if (y >= ledgeY) continue;
          const dc = isStar ? legChalks[1] : isNeon ? legChalks[0] : isTi ? (k & 1 ? WHITE : legChalks[0]) : CB_CHALK.white;
          put(g, p[0] + Math.sin(age * 6 + k) * 0.8, y, dc);
        }
        if (inHand && ct >= W0 && ct < W1) for (let k = 0; k < 3; k++) {
          const ph = frac(ct * 1.7 + k / 3), y = ry + RH + ph * 6, x = rx + 1 + k * 3 + ph;
          if (y < ledgeY) put(g, x, y, mix(CB_CHALK.white, BD[3], 0.3 + ph * 0.4));
        }
        if (hxp !== null) {
          arm(hand, hxp, hyp, armUx, armUy, skin, sleeve, -1, 4.5, cuffTrim);
          K.commit(g, hand, ink);
        }
        // ---- Rare Find visual art (Chalkboard)
        if (!leg && rf.tier === 1) {
          // Rare · Gold Star Sticker: shiny metallic gold-foil teacher's star sticker in upper corner with glints!
          const sx = br - 4, sy = top + 4, tw = ((t * 4) | 0) & 1;
          put(g, sx, sy - 2, hx('#ffe87c')); put(g, sx, sy + 2, hx('#d89c20'));
          rect(g, sx - 2, sy, 5, 1, hx('#f4c434'));
          rect(g, sx - 1, sy - 1, 3, 3, hx('#ffd84c'));
          put(g, sx, sy, hx('#fffbe0'));
          put(g, sx - 1, sy + 2, hx('#e0a624')); put(g, sx + 1, sy + 2, hx('#e0a624'));
          if (tw) { put(g, sx - 3, sy - 2, hx('#fff8c4')); put(g, sx + 3, sy + 1, hx('#fff8c4')); }
        } else if (!leg && rf.tier === 2) {
          // Secret · Chalk Owl: tiny spotted barn owl perched on the top wooden frame watching the lesson!
          const ox = bl + 6, oy = Math.max(4, top - 1), blink = (t % 3.6) < 0.18;
          X.disc(g, ox, oy + 1, 2.6, hx('#8c623e'));
          X.disc(g, ox, oy - 1.5, 2.2, hx('#c8a882'));
          put(g, ox - 2, oy - 3, hx('#6a4428')); put(g, ox + 2, oy - 3, hx('#6a4428'));
          put(g, ox - 1, oy - 1, blink ? hx('#3a2618') : hx('#ffd63c'));
          put(g, ox + 1, oy - 1, blink ? hx('#3a2618') : hx('#ffd63c'));
          put(g, ox, oy, hx('#e89430'));
          put(g, ox - 1, oy + 2, hx('#f0e2c8')); put(g, ox + 1, oy + 2, hx('#f0e2c8'));
        }
      };
    },
  });

  // =========================================================================================================
  // 3. LETTER WRITING
  // =========================================================================================================
  const LW_LIGHT = {
    Dusk: { key: hx('#ffc870'), amb: hx('#16121e'), sink: 0.26, candle: true, sky: pal('#3e2c5c #6c3c6a #b85a5e #ec8c5a #fac478') },
    Night: { key: hx('#ffc068'), amb: hx('#0c0c18'), sink: 0.42, candle: true, sky: pal('#0a0e22 #0e1430 #141c3e #1a244a #202c56') },
    Rain: { key: hx('#ffcc80'), amb: hx('#141a22'), sink: 0.24, candle: true, sky: pal('#2e3a48 #3a4858 #485868 #566878 #66788a') },
    Snow: { key: hx('#ffd08a'), amb: hx('#121828'), sink: 0.28, candle: true, sky: pal('#1a2844 #263a5c #385076 #526c92 #748eb2') },
    Day: { key: hx('#fff4e0'), amb: hx('#263042'), sink: 0.04, candle: false, sky: pal('#4a7ac0 #5e8cd0 #74a2dc #8cb8e6 #a8ceee') },
    Dawn: { key: hx('#ffe0a8'), amb: hx('#1e1828'), sink: 0.14, candle: false, sky: pal('#3a4270 #7a587e #c47a82 #eeaa88 #fce0aa') },
  };
  const LW_WALL = {
    Teal: pal('#18262a #22363a #30484c #44605f #5e7c78'),
    Rose: pal('#2a1c22 #3c2830 #543a42 #6e5058 #8c6a70'),
    Green: pal('#1c2418 #2a3422 #3c4a30 #546444 #708260'),
    Blue: pal('#1a1e2e #262c42 #363e5a #4a5474 #646e90'),
  };
  const LW_WOOD = {
    Walnut: pal('#24140e #3a2216 #563420 #744a2e #946640'),
    Oak: pal('#2e1c10 #4c301a #6e4a28 #946638 #b8884e'),
    Cherry: pal('#2a120e #461e16 #682e20 #8c442e #ae5e40'),
  };
  const LW_PAPER = pal('#6a5c4a #988a70 #c4b494 #e2d4b2 #f8eed2');
  const LW_ENV = {
    Cream: pal('#5e5444 #8c7e66 #b8a88a #d8caa8 #f0e4c4'),
    Kraft: pal('#3e2c1c #62482e #8a6844 #ae8a5e #ccaa7a'),
    Blue: pal('#3a4a5a #5a6e84 #7e94aa #a2b6c8 #c4d4e0'),
    AirMail: pal('#62646c #92949e #c0c2ca #e2e4ea #f8f8fa'),
  };
  const LW_INK = { Blue: hx('#24387a'), Black: hx('#1e1c2a'), Sepia: hx('#5a3420'), Emerald: hx('#1e5a3c'), Violet: hx('#4a2a6e'), Crimson: hx('#7e1e2c') };
  const LW_WAX = { Red: pal('#4a0e12 #8a1a1e #c0302c #e86050'), Green: pal('#0e2e1c #1a5232 #2a7a4a #4ea46a'), Navy: pal('#0e1636 #1a2a5e #2c4290 #4a64b8'), Gold: pal('#4a3008 #8a5e14 #c08e24 #e8c058') };
  const LW_TEA = { Black: pal('#2a1008 #4a1e0c #7a3a14 #a85c28'), Milky: pal('#5a3a22 #8a6040 #b48c62 #d4b088'), Green: pal('#3a3a10 #5e5c1c #8a8430 #b0ac50') };
  const LW_PEN = { Black: pal('#121218 #22222c #3a3a48 #5a5a6c'), Red: pal('#3a0e10 #6a1a1c #9a2a28 #c44a40'), Green: pal('#0e2a1e #1a4630 #2a6a48 #4a906a'), Blue: pal('#101c3e #1a2e62 #2a4690 #4a68b6') };

  add({
    name: 'Letter Writing', countTraits: ["Seal","Detail","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the tea to blow steam, tap the candle for embers, tap the window for a shooting star, or drag to sweep a breeze.',
    recipe: 'A cozy desk by a window with a candle, steaming tea and a fountain pen. A hand writes a letter line by line, folds it into an envelope, seals it with wax and turns it to show the stamp—under dusk, starry night, falling rain, snow, dawn or day. Tap tea, candle or window, or drag to sweep a breeze across the flame and steam. In homage to the Enclosed collection from Drop 04.',
    make(R, U, g) {
      const leg = legOf(g, 'Letter Writing', ['Cryo Dispatch', 'Optic Relay', 'Starlight']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const { n, d } = g, seed = R.int(1, 99999);
      const lightK = chooseU(g, mixU(seed, 41), 'Dusk', [['Dusk', 22], ['Night', 18], ['Rain', 18], ['Snow', 16], ['Day', 14], ['Dawn', 12]]);
      const inkK = chooseU(g, mixU(seed, 43), 'Blue', [['Blue', 24], ['Black', 18], ['Sepia', 18], ['Emerald', 14], ['Violet', 13], ['Crimson', 13]]);
      const envK = chooseU(g, mixU(seed, 47), 'Cream', [['Cream', 30], ['Kraft', 24], ['Blue', 22], ['AirMail', 24]]);
      const waxK = chooseU(g, mixU(seed, 53), 'Red', [['Red', 32], ['Gold', 24], ['Navy', 22], ['Green', 22]]);
      const wallK = choose(g, R, 'Teal', [['Teal', 26], ['Rose', 26], ['Green', 24], ['Blue', 24]]);
      const woodK = choose(g, R, 'Walnut', [['Walnut', 36], ['Oak', 34], ['Cherry', 30]]);
      const teaK = choose(g, R, 'Black', [['Black', 42], ['Milky', 36], ['Green', 22]]);
      const penK = choose(g, R, 'Black', [['Black', 36], ['Red', 22], ['Green', 22], ['Blue', 20]]);
      const compK = chooseU(g, mixU(seed, 59), 'Desk', [['Desk', 26], ['Bud Vase', 26], ['Pocket Watch', 24], ['Window Cat', 24]]);
      const skinStd = SKINS[R.int(0, SKINS.length - 1)];
      const sleeveStd = SLEEVES[g.home ? 'Grey' : R.pick(Object.keys(SLEEVES))];
      const lay = g.home ? 'A' : R.pick(['A', 'B']);
      const cX0 = lay === 'A' ? (g.home ? 44 : R.int(41, 46)) : R.int(4, 7);
      const wx0Std = g.home ? 9 : lay === 'A' ? R.int(4, 14) : R.int(14, 24);
      const wx1Std = Math.min(n - 3, wx0Std + (g.home ? 26 : R.int(20, 28)));
      const roofs = R.bool(0.6) || g.home;
      const moonX = R.int(wx0Std + 4, wx1Std - 5);
      const curPalStd = pal(g.home ? '#3a1e1e #5e302c #8a4a3e #b06a54' : R.pick(['#3a1e1e #5e302c #8a4a3e #b06a54', '#1e2a3a #2e4258 #4a6280 #6a84a0', '#2e2a14 #4a4420 #706630 #988c48']));
      const txStd = lay === 'A' ? (g.home ? 5 : R.int(4, 6)) : 24;
      const stampPalStd = pal(g.home ? '#8a2a2a #c04a3a #e8a050' : R.pick(['#8a2a2a #c04a3a #e8a050', '#1e4a6a #2e6e9a #8ac0d8', '#2a5a2a #4a8a3a #d8c060']));
      const spStampX = lay === 'A' ? (g.home ? 3 : R.int(2, 5)) : R.int(22, 24);
      const starCoords = [];
      for (let k = 0; k < 5; k++) starCoords.push([R.int(wx0Std + 2, wx1Std - 2), R.int(3, 8)]);

      const isCryo = leg && leg.id === 0;
      const isOptic = leg && leg.id === 1;
      const isStar = leg && leg.id === 2;
      let legA = '', legB = '', legC = '', rf = { tier: 0, label: 'None', R: null };
      if (isCryo) {
        legA = wpick(leg.R, [['Glacier Cyan', 40], ['Arctic Cobalt', 34], ['Aurora Frost', 26]]);
        legB = wpick(leg.R, [['Pod Core', 38], ['Cryo Lattice', 34], ['Deep Freeze', 28]]);
        legC = wpick(leg.R, [['Telemetry', 40], ['Vitals', 34], ['Bio-Lock', 26]]);
        T(g, 'Cryo Core', legA); T(g, 'Chamber', legB); T(g, 'HUD', legC); T(g, 'Seal', 'Stasis Lock');
      } else if (isOptic) {
        legA = wpick(leg.R, [['Tron Cyan', 40], ['Solar Amber', 34], ['Laser Magenta', 26]]);
        legB = wpick(leg.R, [['Grid Horizon', 38], ['Core Matrix', 34], ['Data Lanes', 28]]);
        legC = wpick(leg.R, [['Pulse Rings', 38], ['Circuit Bus', 34], ['Lattice', 28]]);
        T(g, 'Spectrum', legA); T(g, 'Topology', legB); T(g, 'Nodes', legC); T(g, 'Seal', 'Optic Node');
      } else if (isStar) {
        legA = wpick(leg.R, [['Aurora', 40], ['Solar', 34], ['Abyss', 26]]);
        legB = wpick(leg.R, [['Gold Ink', 40], ['Comet Cyan', 34], ['Nebula Rose', 26]]);
        legC = wpick(leg.R, [['Ringed', 38], ['Eclipse', 34], ['Comet', 28]]);
        T(g, 'Nebula', legA); T(g, 'Star Ink', legB); T(g, 'Sky', legC); T(g, 'Lantern', 'Astral');
      } else {
        rf = rareOf(g, 'Letter Writing', 'Gold Nib', 'Post Pigeon');
        T(g, 'Outside', lightK); T(g, 'Envelope', envK); T(g, 'Ink', inkK); T(g, 'Seal', waxK); T(g, 'Detail', compK);
        T(g, 'Rare Find', rf.label);
      }

      const L = LW_LIGHT[lightK];
      const sink = c => mix(c, L.amb, L.sink), sinkR = r => r.map(sink);
      let WL = sinkR(LW_WALL[wallK]), WD = sinkR(LW_WOOD[woodK]);
      let PA = LW_PAPER.map(c => mix(c, L.amb, L.sink * 0.6));
      let EV = LW_ENV[envK].map(c => mix(c, L.amb, L.sink * 0.6));
      let INK = LW_INK[inkK], WAX = LW_WAX[waxK], TEA = LW_TEA[teaK], PEN = LW_PEN[penK];
      let skin = skinStd, sleeve = sleeveStd, cuffTrim = 0;
      let gold = hx('#e0b850'), goldD = hx('#8a6a24'), hasCandle = L.candle, keyCol = L.key, ambCol = L.amb;
      const deskY = 17;
      const PX0 = isCryo || isOptic || isStar ? 12 : (lay === 'A' ? 12 : 30);
      const EX0 = isCryo || isOptic || isStar ? 30 : (lay === 'A' ? 30 : 2);
      const cX = isCryo || isOptic || isStar ? 44 : cX0, cY = 14;
      const tx = isCryo || isOptic || isStar ? 5 : txStd, ty = 24;
      const wx0 = isCryo || isOptic || isStar ? 9 : wx0Std, wx1 = isCryo || isOptic || isStar ? 35 : wx1Std;
      const wy0 = 1, wy1 = deskY - 2;
      let cryoC = pal('#104c6e #1e94c4 #42e0ff #a4f8ff #eeffff'), hudAcc = hx('#ffb844');
      let optP = pal('#0b4264 #168cc8 #32e2ff #9cf6ff #ecffff'), optS = hx('#ff9a28');

      if (isCryo) {
        if (legA === 'Glacier Cyan') {
          WL = pal('#0c1828 #1a2e46 #2e4c6e #4e749a #86b0d6');
          cryoC = pal('#104c6e #1e94c4 #42e0ff #a4f8ff #eeffff');
          hudAcc = hx('#ffb844');
        } else if (legA === 'Arctic Cobalt') {
          WL = pal('#0c1428 #1a2848 #2e4472 #4e6ca0 #88a8dc');
          cryoC = pal('#103070 #2064cc #48a6ff #9cd8ff #eaf6ff');
          hudAcc = hx('#ff5c7c');
        } else {
          WL = pal('#10182a #1e2c48 #344a70 #56709a #8ea8d2');
          cryoC = pal('#0c4c54 #18969c #38ebd8 #9cffef #ecfffc');
          hudAcc = hx('#b884ff');
        }
        WD = pal('#142234 #223850 #385674 #5c7fa0 #98bcdb');
        PA = pal('#0d1d32 #152d4b #20426a #34608e #68a0cc');
        EV = pal('#182638 #2c425c #4a6888 #7898b8 #bedaf0');
        INK = cryoC[4]; WAX = [cryoC[0], cryoC[1], cryoC[2], cryoC[4]];
        hasCandle = true; keyCol = cryoC[2]; ambCol = hx('#07101e');
        sleeve = pal('#162840 #264466 #426c96 #7ca8d2'); cuffTrim = cryoC[3];
      } else if (isOptic) {
        if (legA === 'Tron Cyan') {
          optP = pal('#0b4264 #168cc8 #32e2ff #9cf6ff #ecffff'); optS = hx('#ff9a28');
        } else if (legA === 'Solar Amber') {
          optP = pal('#5c2c08 #b45e10 #ff9e24 #ffd868 #fff8d4'); optS = hx('#36e0ff');
        } else {
          optP = pal('#560e40 #ad1e7c #ff3cb0 #ff98da #ffebf8'); optS = hx('#32e4ff');
        }
        WL = pal('#050714 #080d22 #0e1636 #182452 #283a78');
        WD = pal('#060918 #0a1026 #10193a #192654 #283b7a');
        PA = pal('#070b1c #0c132e #131d44 #1e2e64 #30468c');
        EV = pal('#080d20 #0e1634 #16224c #22346e #36509c');
        INK = optP[3]; WAX = [optP[0], optP[1], optP[2], optP[4]];
        hasCandle = true; keyCol = optP[2]; ambCol = hx('#050714');
        sleeve = pal('#080c1c #121a38 #1e2c5c #364e96'); cuffTrim = optP[2];
      } else if (isStar) {
        WL = pal('#060916 #0b1026 #121a3a #1c2854 #2a3a74');
        WD = pal('#0a0e1e #121832 #1c2448 #283462 #3a4a82');
        PA = pal('#101630 #182246 #223060 #30427c #445a9e');
        EV = pal('#14122c #201e44 #2e2c62 #424084 #5c5aa8');
        INK = legB === 'Gold Ink' ? hx('#ffe070') : legB === 'Comet Cyan' ? hx('#6cf0ff') : hx('#ff88cc');
        WAX = legB === 'Comet Cyan' ? pal('#184868 #2878a8 #44b4e8 #94ecff') : pal('#5a380c #9e6814 #e4a428 #ffe278');
        hasCandle = true; keyCol = INK; ambCol = hx('#060814');
        sleeve = pal('#12102c #201e4a #323072 #4e4ca0'); cuffTrim = INK;
      }

      const ink = mix(ambCol, WD[0], 0.3);
      const lightAt = new Float32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        lightAt[y * n + x] = hasCandle
          ? clamp(1.05 - Math.hypot((x - cX) * 0.9, (y - cY) * 1.15) / 30, 0, 1)
          : clamp(1 - (y - deskY) / 40 - Math.abs(x - 24) / 70, 0, 1);
      }
      const step = (M, base, x, y, span = 2.4, dz = 0.5) => M[clamp(Math.floor(base + lightAt[clamp(y | 0, 0, n - 1) * n + clamp(x | 0, 0, n - 1)] * span + (X.dith4(x, y) - 0.5) * dz), 0, M.length - 1)];

      // ---- Precompute room, window & desk background ----
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      const winFramePal = isCryo ? pal('#1c2e42 #365270 #6a8eb0 #c4e2f8')
        : isOptic ? pal('#0a1228 #122048 #1c3474 #32e2ff')
        : isStar ? pal('#3a2e16 #6a5422 #a48234 #dab450')
        : sinkR(pal('#5a5450 #8a847a #b4ae9e #d8d0bc'));

      for (let y = 0; y < deskY; y++) for (let x = 0; x < n; x++) {
        if (isCryo) {
          const seam = x % 8 === 0 || y === 8;
          const brush = K.hash(x >> 2, y, seed + 31) < 0.22;
          bg[y * n + x] = seam ? WL[0] : brush ? WL[3] : WL[2];
        } else if (isOptic) {
          const bus = (y === 4 || y === 12) && (x < wx0 || x > wx1);
          const vbus = (x === 4 || x === 45) && y > 3;
          bg[y * n + x] = (bus || vbus) ? optP[1] : WL[0];
        } else {
          bg[y * n + x] = step(WL, 0.4, x, y, 2.4);
        }
      }

      if (isCryo) {
        // Armored Cryo-Stasis Chamber Viewport + Flanking Glowing HUD Gauges!
        // Left & right recessed glowing HUD gauge panels
        for (const gx of [1, 37]) {
          rect(B, gx, 2, 7, 13, hx('#07101e'));
          for (let x = gx; x < gx + 7; x++) { put(B, x, 2, winFramePal[2]); put(B, x, 14, winFramePal[0]); }
          for (let y = 2; y <= 14; y++) { put(B, gx, y, winFramePal[1]); put(B, gx + 6, y, winFramePal[1]); }
          if (legC === 'Telemetry') {
            for (let row = 0; row < 4; row++) {
              const bw = 2 + ((row * 3 + gx + seed) % 4);
              rect(B, gx + 1, 4 + row * 2, bw, 1, row === 1 ? hudAcc : cryoC[2]);
            }
          } else if (legC === 'Bio-Lock') {
            rect(B, gx + 2, 4, 3, 3, hudAcc); put(B, gx + 3, 5, hx('#07101e'));
            rect(B, gx + 1, 9, 5, 1, cryoC[2]); rect(B, gx + 1, 11, 4, 1, cryoC[3]);
          } else {
            // Vitals baseline ticks (animated waveform drawn live!)
            for (let x = gx + 1; x <= gx + 5; x += 2) put(B, x, 5, cryoC[1]);
            rect(B, gx + 1, 11, 5, 1, hudAcc);
          }
        }
        // Central frosted brushed-titanium Cryo-Stasis Chamber viewport
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const edge = x === wx0 || x === wx1 || y === wy0 || y === wy1;
          if (edge) {
            const hi = (y === wy0 || x === wx0);
            bg[y * n + x] = hi ? winFramePal[3] : winFramePal[0];
            continue;
          }
          const v = (y - wy0) / (wy1 - wy0);
          let c = v > 0.72 ? cryoC[2] : v > 0.44 ? cryoC[1] : v > 0.2 ? cryoC[0] : hx('#071426');
          // Frosted rime corners inside chamber glass
          const corner = Math.min(x - wx0, wx1 - x) + Math.min(y - wy0, wy1 - y);
          if (corner < 4) c = mix(c, cryoC[3], 0.45);
          bg[y * n + x] = c;
        }
        const ccx = Math.round((wx0 + wx1) / 2), ccy = Math.round((wy0 + wy1) / 2);
        if (legB === 'Pod Core') {
          // Glowing vertical cryo-stasis pod capsule suspended in mist
          rect(B, ccx - 3, wy0 + 2, 7, 11, cryoC[1]);
          rect(B, ccx - 2, wy0 + 3, 5, 9, cryoC[2]);
          rect(B, ccx - 1, wy0 + 4, 3, 7, cryoC[3]);
          put(B, ccx, ccy, WHITE);
          for (const ry of [wy0 + 3, wy1 - 3]) { rect(B, ccx - 4, ry, 9, 1, winFramePal[3]); put(B, ccx - 4, ry, hudAcc); put(B, ccx + 4, ry, hudAcc); }
        } else if (legB === 'Cryo Lattice') {
          // Crystalline diamond stasis containment field spanning viewport
          X.line(B, wx0 + 2, ccy, ccx, wy0 + 2, cryoC[3]); X.line(B, ccx, wy0 + 2, wx1 - 2, ccy, cryoC[3]);
          X.line(B, wx1 - 2, ccy, ccx, wy1 - 2, cryoC[2]); X.line(B, ccx, wy1 - 2, wx0 + 2, ccy, cryoC[2]);
          K.ell(B, ccx, ccy, 2.8, 2.8, cryoC[3]); put(B, ccx, ccy, WHITE);
        } else {
          // Deep Freeze pressurized cryogenic condenser coils
          for (const sx of [wx0 + 5, wx1 - 5]) {
            rect(B, sx - 1, wy0 + 2, 3, 11, winFramePal[2]);
            for (let y = wy0 + 3; y <= wy1 - 3; y += 2) rect(B, sx - 2, y, 5, 1, cryoC[3]);
          }
          K.ell(B, ccx, ccy + 1, 3.2, 3.2, cryoC[2]); put(B, ccx, ccy + 1, WHITE);
        }
      } else if (isOptic) {
        // Tron-like Laser-Framed Optic Fiber Viewport over Pitch-Dark Obsidian Void!
        put(B, 4, 4, optS); put(B, 4, 12, optP[3]); put(B, 45, 4, optP[3]); put(B, 45, 12, optS);
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const edge = x === wx0 || x === wx1 || y === wy0 || y === wy1;
          if (edge) {
            const corner = (x === wx0 || x === wx1) && (y === wy0 || y === wy1);
            bg[y * n + x] = corner ? optP[4] : optP[2];
            continue;
          }
          bg[y * n + x] = hx('#050714');
        }
        const vcx = Math.round((wx0 + wx1) / 2), vcy = 7;
        if (legB === 'Grid Horizon') {
          // Classic Tron perspective glowing neon grid floor + glowing core arch!
          const hy = 7;
          for (let x = wx0 + 1; x < wx1; x++) bg[hy * n + x] = optP[2];
          // Glowing Tron sun/core arch above horizon
          K.ell(B, vcx, hy, 5.2, 4.2, (x, y) => y < hy ? ((y & 1) ? optS : optP[3]) : bg[y * n + x]);
          // Perspective horizontal scan lines below horizon
          for (const gy of [9, 11, 14]) for (let x = wx0 + 1; x < wx1; x++) bg[gy * n + x] = optP[1];
          // Converging perspective rays from vanishing point
          for (const gx of [wx0 + 2, wx0 + 7, wx0 + 13, wx1 - 7, wx1 - 2]) X.line(B, vcx, hy, gx, wy1 - 1, optP[2]);
        } else if (legB === 'Core Matrix') {
          // Central blazing Optic Fiber Core orb with 8 glowing fiber strands radiating to rim!
          for (const [ex, ey] of [[wx0 + 1, wy0 + 1], [vcx, wy0 + 1], [wx1 - 1, wy0 + 1], [wx1 - 1, vcy], [wx1 - 1, wy1 - 1], [vcx, wy1 - 1], [wx0 + 1, wy1 - 1], [wx0 + 1, vcy]]) {
            X.line(B, vcx, vcy, ex, ey, optP[1]);
          }
          K.ell(B, vcx, vcy, 3.6, 3.6, optP[2]);
          K.ell(B, vcx, vcy, 2.0, 2.0, optP[4]);
          put(B, vcx, vcy, WHITE);
          put(B, vcx - 7, vcy, optS); put(B, vcx + 7, vcy, optS);
        } else {
          // High-speed parallel & mitered Tron optic data lanes
          for (let r = 0; r < 4; r++) {
            const ry = wy0 + 2 + r * 3;
            const c = r === 1 ? optS : optP[2];
            X.line(B, wx0 + 1, ry, vcx - 3, ry, c);
            X.line(B, vcx - 3, ry, vcx + 2, ry + (r & 1 ? -1 : 1), c);
            X.line(B, vcx + 2, ry + (r & 1 ? -1 : 1), wx1 - 1, ry + (r & 1 ? -1 : 1), c);
          }
        }
      } else if (isStar) {
        // Cosmic nebula window + planet / eclipse
        const neb = legA === 'Aurora' ? pal('#060818 #121438 #2c1e5c #6a2c7c #3894a8')
          : legA === 'Solar' ? pal('#080614 #1a1228 #3c223c #84443c #d89048')
          : pal('#050816 #0a122c #14224a #243e76 #4c82b8');
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const frame = x === wx0 || x === wx1 || y === wy0 || y === wy1;
          if (frame) { bg[y * n + x] = winFramePal[2]; continue; }
          const n0 = Math.sin(x * 0.25 + y * 0.35 + seed) * 0.5 + 0.5;
          const n1 = Math.cos(x * 0.18 - y * 0.28 + seed) * 0.5 + 0.5;
          bg[y * n + x] = neb[clamp(Math.floor((n0 * 0.6 + n1 * 0.4) * 4.6), 0, 4)];
        }
        // Starfield + cosmic body
        for (let k = 0; k < 10; k++) put(B, wx0 + 2 + Math.floor(K.hash(k, 8, seed) * (wx1 - wx0 - 4)), wy0 + 1 + Math.floor(K.hash(k, 9, seed) * (wy1 - wy0 - 2)), k & 1 ? WHITE : hx('#a8dcff'));
        const pcx = wx0 + 13, pcy = wy0 + 7;
        if (legC === 'Ringed') {
          K.ell(B, pcx, pcy, 3.3, 3.3, hx('#e6a868'));
          X.line(B, pcx - 6, pcy + 2, pcx + 6, pcy - 2, hx('#fff0b8'));
        } else if (legC === 'Eclipse') {
          K.ell(B, pcx, pcy, 3.8, 3.8, hx('#ffd870')); K.ell(B, pcx, pcy, 2.8, 2.8, hx('#080a1c'));
        } else {
          K.ell(B, pcx + 4, pcy - 2, 1.8, 1.8, WHITE);
          X.line(B, pcx + 3, pcy - 2, pcx - 7, pcy + 3, hx('#84dcff'));
          X.line(B, pcx + 2, pcy - 1, pcx - 5, pcy + 2, WHITE);
        }
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) if (x === wx0 || x === wx1 || y === wy0 || y === wy1) bg[y * n + x] = winFramePal[3];
      } else {
        // Standard window with Dusk / Night / Rain / Snow / Day / Dawn
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const frame = x === wx0 || x === wx1 || y === wy0 || y === wy1 || x === Math.round((wx0 + wx1) / 2) || y === Math.round((wy0 + wy1) / 2) - 1;
          let c;
          if (frame) c = step(winFramePal, 0.6, x, y, 2.2);
          else {
            const v = (y - wy0) / (wy1 - wy0);
            c = L.sky[clamp(Math.floor(v * (lightK === 'Night' ? 3 : 4.6) + (X.dith4(x, y) - 0.5) * 0.7), 0, 4)];
            const rx = (x + seed) % 9, ridge = wy1 - 2 - (roofs ? Math.round(2 - Math.abs(rx - 4) / 2) + (rx === 6 ? 2 : 0) : Math.round(1.2 + Math.sin(x * 0.25 + seed) * 1.2));
            if (y > ridge) {
              if (lightK === 'Snow' && y === ridge + 1) c = hx('#dce8f4');
              else {
                c = lightK === 'Day' ? mix(hx('#5a6a7a'), L.sky[2], 0.3) : mix(L.sky[0], L.amb, 0.45);
                if (roofs && lightK !== 'Day' && lightK !== 'Dawn' && y === ridge + 2 && K.hash(x >> 1, 4, seed) < 0.25) c = hx('#f0c060');
              }
            }
          }
          bg[y * n + x] = c;
        }
        if (lightK === 'Night' || lightK === 'Dusk' || lightK === 'Snow') {
          const mx = moonX, my = wy0 + 3, mc = lightK === 'Night' ? hx('#f2ecd0') : hx('#fff0d8');
          K.blit(B, K.spr(['.mm.', 'mmms', 'mmms', '.ms.']), mx - 1, my - 1, { m: mc, s: mix(mc, L.sky[1], 0.4) });
          if (lightK === 'Night') for (const [sx, sy] of starCoords) if (Math.abs(sx - mx) > 2) put(B, sx, sy, hx('#c8d0ec'));
        }
        if (lightK === 'Day' || lightK === 'Dawn') {
          const cc = lightK === 'Dawn' ? hx('#ffe8d8') : hx('#f4f8fc');
          K.ell(B, wx0 + 6.5, wy0 + 4, 3.5, 1.4, cc); K.ell(B, wx0 + 8.5, wy0 + 3.3, 2, 1.2, WHITE);
        }
        // Redraw mullions cleanly over sky
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          if (x === wx0 || x === wx1 || y === wy0 || y === wy1 || x === Math.round((wx0 + wx1) / 2) || y === Math.round((wy0 + wy1) / 2) - 1) bg[y * n + x] = step(winFramePal, 0.6, x, y, 2.2);
        }
        // Curtain on one side of window
        const curC = sinkR(curPalStd);
        const cs = wx0 > 8 ? -1 : 1, cx0 = cs < 0 ? wx0 - 4 : wx1 - 1;
        for (let y = 0; y < deskY - 1; y++) for (let k = 0; k < 5; k++) {
          const x = cx0 + k; if (x < 0 || x >= n) continue;
          bg[y * n + x] = (k + (y > 10 ? 1 : 0)) % 3 === 0 ? curC[0] : step(curC, 0.3, x, y, 2);
        }
      }

      // Desk surface
      for (let y = deskY; y < n; y++) for (let x = 0; x < n; x++) {
        if (isCryo) {
          // Sleek horizontal brushed-titanium cryo console surface with glowing cyan coolant channel & frost rime
          const streak = K.hash(y, x >> 3, seed + 11) < 0.28;
          const seam = y === deskY + 8 || x === 29;
          const coolant = y === deskY + 2 && x >= 2 && x <= n - 3;
          const frost = Math.hypot(x - tx, y - ty - 3) < 6.5 && ((x + y) & 1) === 0;
          bg[y * n + x] = y === deskY ? WD[4] : coolant ? ((x % 5 === 0) ? cryoC[3] : cryoC[1]) : seam ? WD[0] : frost ? mix(WD[2], cryoC[3], 0.32) : (streak ? WD[2] : WD[1]);
        } else if (isOptic) {
          // Dark obsidian slab stitched with glowing fiber-optic strands (Circuit Bus / Pulse Rings / Lattice)
          let c = y === deskY ? optP[2] : WD[0];
          if (y > deskY) {
            if (legC === 'Circuit Bus') {
              const trace = y === 21 || y === 46 || x === 9 || x === 29 || (Math.abs((x - 36) - (y - 21)) === 0 && y < 32);
              if (trace) c = optP[1];
            } else if (legC === 'Pulse Rings') {
              const r = Math.hypot(x - 24, (y - 33) * 1.4);
              if (Math.abs(r - 12) < 0.55 || Math.abs(r - 20) < 0.55) c = optP[1];
            } else {
              if (((x + y) % 9 === 0) || ((x - y + 60) % 9 === 0)) c = mix(WD[0], optP[1], 0.72);
            }
          }
          bg[y * n + x] = c;
        } else if (isStar) {
          // Obsidian cosmic desk inlaid with faint golden constellation dots & rings
          const r = Math.hypot(x - 25, y - 33);
          const inlaid = Math.abs(r - 19) < 0.45 && ((x + y) & 1);
          bg[y * n + x] = y === deskY ? WD[4] : inlaid ? hx('#78683a') : step(WD, 0.8, x, y, 2.0);
        } else {
          const plank = Math.floor((y - deskY) / 6), seam = (y - deskY) % 6 === 5;
          const grain = K.hash((x + plank * 11) >> 3, y, seed) < 0.2;
          bg[y * n + x] = y === deskY ? WD[1] : step(WD, seam ? 0.2 : grain ? 0.9 : 1.4, x, y, 2.4);
        }
      }
      for (let x = 0; x < n; x++) bg[(deskY - 1) * n + x] = isOptic ? optP[0] : WL[0];
      if (hasCandle) for (let y = deskY; y < n; y++) for (let x = 0; x < n; x++) {
        const k = 1 - Math.hypot((x - cX) / 16, (y - 27) / 9);
        if (k > 0) bg[y * n + x] = mix(bg[y * n + x], keyCol, Math.ceil(k * 3) / 3 * (isOptic ? 0.24 : 0.2));
      }

      // Cup / Cryo Coolant Canister / Optic Fiber Hub / Astral Cup
      if (isCryo) {
        // Pressurized frosted brushed-titanium cryo-coolant canister
        K.ell(B, tx + 0.5, ty + 4.4, 3.8, 1.4, WD[0]);
        for (let y = ty - 1; y <= ty + 4; y++) for (let x = tx - 2; x <= tx + 3; x++) {
          const core = (x === tx || x === tx + 1) && y >= ty && y <= ty + 3;
          put(B, x, y, core ? cryoC[2] : x < tx ? WD[4] : x > tx + 1 ? WD[1] : WD[3]);
        }
        K.ell(B, tx + 0.5, ty - 1, 3.0, 1.0, cryoC[3]);
        put(B, tx, ty + 1, WHITE);
      } else if (isOptic) {
        // Dark obsidian optic coupler hub stitched with glowing neon fiber rings
        K.ell(B, tx + 0.5, ty + 4.2, 4.2, 1.6, optP[1]);
        K.ell(B, tx + 0.5, ty + 4.2, 3.0, 1.1, WD[0]);
        for (let y = ty; y <= ty + 4; y++) for (let x = tx - 3; x <= tx + 3; x++) {
          const edge = x === tx - 3 || x === tx + 3 || y === ty + 4;
          put(B, x, y, edge ? optP[2] : (y === ty + 2 ? optS : WD[0]));
        }
        K.ell(B, tx + 0.5, ty, 3.2, 1.2, optP[2]);
        K.ell(B, tx + 0.5, ty, 2.0, 0.7, optP[4]);
        put(B, tx, ty, WHITE);
      } else {
        const saucerT = sinkR(pal('#6a6a72 #9a9aa2 #c8c8cc #ecece8'));
        const saucerB = sinkR(pal('#4a4a52 #6a6a72 #9a9aa2 #c8c8cc'));
        const cupR = isStar ? pal('#202c52 #344a84 #5072b8 #84a8e8') : sinkR(pal('#5a6070 #8a92a2 #b8c0cc #e0e6ec'));
        K.ell(B, tx + 0.5, ty + 3.5, 5.2, 2.2, (x, y, nx, ny) => ny < -0.3 ? step(saucerT, 0.6, x, y, 2) : step(saucerB, 0.5, x, y, 2));
        for (let y = ty; y <= ty + 4; y++) for (let x = tx - 3 + (y > ty + 2 ? 1 : 0); x <= tx + 3 - (y > ty + 2 ? 1 : 0); x++) bg[y * n + x] = x < tx - 1 ? cupR[1] : x > tx + 1 ? cupR[0] : cupR[2];
        K.ell(B, tx + 0.5, ty + 0.2, 3.6, 1.4, cupR[3]);
        K.ell(B, tx + 0.5, ty + 0.2, 2.6, 0.9, isStar ? INK : TEA[1]); put(B, tx - 1, ty, isStar ? WHITE : TEA[3]);
        put(B, tx + 4, ty + 1, cupR[2]); put(B, tx + 5, ty + 1, cupR[2]); put(B, tx + 5, ty + 2, cupR[1]); put(B, tx + 4, ty + 3, cupR[1]);
      }

      // Ink bottle / Cryo Cartridge / Photon Buffer Node
      const ibx = isCryo || isOptic || isStar ? 32 : (lay === 'A' ? 32 : 46), iby = 21;
      if (isCryo) {
        rect(B, ibx - 1, iby + 1, 6, 4, WD[1]); rect(B, ibx, iby + 1, 4, 3, WD[4]);
        rect(B, ibx + 1, iby + 2, 2, 2, cryoC[3]); put(B, ibx + 4, iby + 1, hudAcc);
      } else if (isOptic) {
        rect(B, ibx - 1, iby + 1, 6, 4, optP[2]); rect(B, ibx, iby + 2, 4, 2, WD[0]);
        put(B, ibx + 1, iby + 2, optP[4]); put(B, ibx + 2, iby + 3, optS);
      } else {
        rect(B, ibx, iby + 1, 4, 4, hx('#1a1828')); rect(B, ibx, iby + 1, 1, 4, mix(INK, WHITE, 0.25)); rect(B, ibx + 1, iby + 3, 2, 2, INK);
        rect(B, ibx + 1, iby, 2, 1, step(pal('#2a2420 #4a4038 #6a5e50'), 0.4, ibx, iby, 2));
      }

      // Spare stamp & Standard companion props (Bud Vase / Pocket Watch)
      function stamp(G, x, y, lit) {
        if (isCryo) {
          rect(G, x, y + 1, 5, 4, WD[3]); rect(G, x + 1, y + 2, 3, 2, cryoC[2]);
          put(G, x + 2, y + 2, WHITE); put(G, x + 4, y + 1, hudAcc);
          return;
        }
        if (isOptic) {
          rect(G, x, y + 1, 5, 4, optP[2]); rect(G, x + 1, y + 2, 3, 2, WD[0]);
          put(G, x + 1, y + 2, optP[4]); put(G, x + 3, y + 3, optS); put(G, x + 2, y + 2, optP[3]);
          return;
        }
        for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) {
          const edge = i === 0 || i === 4 || j === 0 || j === 5;
          let c = edge ? ((i + j) & 1 ? PA[4] : PA[3]) : j >= 3 ? stampPalStd[0] : stampPalStd[1];
          if (!edge && j === 2 && i === 2) c = stampPalStd[2];
          if (!edge && j === 1 && i === 3) c = stampPalStd[2];
          put(G, x + i, y + j, lit ? c : mix(c, ambCol, 0.25));
        }
      }
      if (!leg && compK === 'Pocket Watch') {
        const px = lay === 'A' ? 5 : 24, py = 42;
        K.ell(B, px, py, 3.1, 3.1, gold); K.ell(B, px, py, 2.1, 2.1, hx('#f4ebd4'));
        put(B, px, py, hx('#2a2020')); put(B, px + 1, py - 1, hx('#2a2020')); put(B, px, py - 3, goldD);
      } else if (!leg && compK === 'Bud Vase') {
        const vx = lay === 'A' ? 5 : 24, vy = 42;
        rect(B, vx - 1, vy, 3, 4, hx('#84b4c8')); put(B, vx - 1, vy + 1, hx('#d0eef8'));
        X.line(B, vx, vy, vx, vy - 5, hx('#3a6e42'));
        X.disc(B, vx, vy - 6, 1.8, hx('#e85a7a')); put(B, vx, vy - 6, hx('#ffe27a'));
      } else {
        stamp(B, isCryo || isOptic || isStar ? 3 : spStampX, 40, false);
      }

      // Precompute candle wax ramp once (was allocated every frame in baseline!)
      const candleWax = sinkR(pal('#8a7e6a #c8bca0 #ece2c8 #fff8e6'));

      // ---- Letter squiggles & signature ----
      const PX1 = PX0 + 16, PY0 = 20, PH = 27, third = 9;
      const EX1 = EX0 + 18, EY0 = 31, EY1 = 42, ECX = (EX0 + EX1) / 2;
      function compose(c) {
        const cells = [], keys = [];
        let tu = 0;
        const nl = 5;
        for (let l = 0; l < nl; l++) {
          const y = PY0 + 3 + l * 4, xa = PX0 + 2, xb = l === nl - 1 ? PX0 + 6 + Math.floor(K.hash(c, 2, seed) * 5) : PX1 - 2 - Math.floor(K.hash(l, c, seed) * 2);
          let x = xa, word = 2 + Math.floor(K.hash(l, 3, seed + c) * 4);
          if (l > 0) tu += 2.5;
          while (x <= xb) {
            if (word <= 0) { x++; tu += 0.6; word = 2 + Math.floor(K.hash(x, l, seed + c) * 4); continue; }
            const h = K.hash(x, y, seed + c);
            cells.push(y * n + x, tu);
            if (h < 0.2) cells.push((y - 1) * n + x, tu);
            else if (h > 0.93) cells.push((y + 1) * n + x, tu);
            keys.push(tu, x, y);
            x++; word--; tu += 1;
          }
        }
        tu += 2.5;
        const sy = PY0 + PH - 4, sx0 = PX0 + 7;
        for (let i = 0; i <= 18; i++) {
          const a = i / 18, x = Math.round(sx0 + a * 8), y = Math.round(sy + Math.sin(a * Math.PI * 3) * 1.2 - (a < 0.2 ? 1 : 0));
          cells.push(y * n + x, tu); keys.push(tu, x, y); tu += 0.5;
        }
        return { cells, keys, total: tu };
      }

      let cache = null, cacheC = -1;
      const tipAt = (D, tu) => {
        const k = D.keys, m = k.length / 3;
        if (!m) return [PX0 + 8, PY0 + 10];
        if (tu <= k[0]) return [k[1], k[2]];
        let lo = 0, hi = m - 1;
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (k[mid * 3] <= tu) lo = mid; else hi = mid - 1; }
        if (lo >= m - 1) return [k[lo * 3 + 1], k[lo * 3 + 2]];
        const t0 = k[lo * 3], t1 = k[lo * 3 + 3], f = t1 > t0 ? clamp((tu - t0) / (t1 - t0), 0, 1) : 0;
        return [lerp(k[lo * 3 + 1], k[lo * 3 + 4], f), lerp(k[lo * 3 + 2], k[lo * 3 + 5], f)];
      };

      const inkLit = (x, y) => (isStar || isCryo || isOptic) ? mix(INK, WHITE, 0.25) : mix(INK, PA[4], lightAt[y * n + x] > 0.6 ? 0.05 : 0);
      function sheet(x0, y0, r0, r1, back, D, drawn, squash = 1, at = 0) {
        const h = r1 - r0, hh = Math.max(1, Math.round(h * squash));
        for (let j = 0; j < hh; j++) {
          const y = y0 + j + at; if (y < 0 || y >= n) continue;
          for (let i = 0; i <= PX1 - PX0; i++) {
            const x = x0 + i; if (x < 0 || x >= n) continue;
            let c;
            if (isOptic) {
              const border = i === 0 || i === PX1 - PX0 || j === 0 || j === hh - 1;
              const corner = (i === 0 || i === PX1 - PX0) && (j === 0 || j === hh - 1);
              c = corner ? optP[4] : border ? optP[2] : (back ? PA[1] : PA[0]);
            } else if (isCryo) {
              const border = i === 0 || i === PX1 - PX0 || j === 0 || j === hh - 1;
              c = border ? (i === 0 || j === 0 ? cryoC[3] : cryoC[1]) : step(PA, back ? 1.0 : 1.6, x, y, 1.8, 0);
            } else {
              c = step(PA, back ? 1.6 : 2.5, x, y, 2.2, 0);
              if (i === PX1 - PX0 || j === hh - 1) c = step(PA, 1.2, x, y, 2, 0);
            }
            d[y * n + x] = c;
          }
        }
        // Cryo Dispatch frosted HUD header bar / Optic Relay glowing corner light nodes
        if (isCryo && !back && r0 === 0 && r1 === PH && squash === 1) {
          rect(g, x0 + 2, y0 + 1, PX1 - PX0 - 3, 1, cryoC[2]);
          put(g, x0 + 2, y0 + 1, hudAcc); put(g, x0 + 3, y0 + 1, hudAcc);
        } else if (isOptic && !back && r0 === 0 && r1 === PH && squash === 1) {
          put(g, x0 + 1, y0 + 1, optS); put(g, x0 + PX1 - PX0 - 1, y0 + 1, optS);
          put(g, x0 + 1, y0 + PH - 2, optS); put(g, x0 + PX1 - PX0 - 1, y0 + PH - 2, optS);
        }
        if (back || !D || squash !== 1) return;
        const cl = D.cells;
        for (let q = 0; q < cl.length; q += 2) {
          if (cl[q + 1] > drawn) continue;
          const i = cl[q], cx = i % n, cy = i / n | 0, r = cy - PY0;
          if (r < r0 || r >= r1) continue;
          const x = x0 + cx - PX0, y = y0 + r - r0 + at;
          if (x >= 0 && x < n && y >= 0 && y < n) {
            if (isOptic && x + 1 < x0 + PX1 - PX0) d[y * n + x + 1] = mix(d[y * n + x + 1], optP[1], 0.55);
            d[y * n + x] = inkLit(x, y);
          }
        }
      }

      function envelope(ox, k, sealK, flipK, packet) {
        const x0 = EX0 + ox, x1 = EX1 + ox, cx = ECX + ox, h = EY1 - EY0;
        const sq = flipK < 0.5 ? Math.cos(flipK * Math.PI) : -Math.cos(flipK * Math.PI), front = flipK >= 0.5;
        const yc = (EY0 + EY1) / 2, top = Math.round(yc - h / 2 * sq), bot = Math.round(yc + h / 2 * sq);
        for (let x = x0 + 1; x <= x1 + 1; x++) if (x >= 0 && x < n && bot + 1 < n) d[(bot + 1) * n + x] = mix(d[(bot + 1) * n + x], ambCol, 0.45);
        for (let y = top; y <= bot; y++) for (let x = x0; x <= x1; x++) {
          if (x < 0 || x >= n) continue;
          let c;
          if (isOptic) {
            const border = y === top || y === bot || x === x0 || x === x1;
            const corner = (y === top || y === bot) && (x === x0 || x === x1);
            c = corner ? optP[4] : border ? optP[2] : EV[0];
          } else if (isCryo) {
            c = step(EV, 1.3, x, y, 2.2, 0);
            if (y === bot || x === x1) c = EV[0];
            if (y === top || x === x0) c = cryoC[3];
          } else {
            c = step(EV, 1.3, x, y, 2.4, 0);
            if (y === bot || x === x1) c = step(EV, 0.3, x, y, 2, 0);
            if (y === top || x === x0) c = step(EV, 1.9, x, y, 2, 0);
          }
          // Classic red & blue striped AirMail border!
          if (!leg && envK === 'AirMail' && (y === top || y === bot || x === x0 || x === x1)) {
            const stripe = (x + y) % 6;
            if (stripe < 2) c = hx('#c83438'); else if (stripe === 3 || stripe === 4) c = hx('#2c58a8');
          }
          d[y * n + x] = c;
        }
        if (sq < 0.25) return;
        const H = bot - top;
        const foldCol = (x, y) => isOptic ? optP[1] : isCryo ? cryoC[2] : step(EV, 0.6, x, y, 2);
        if (!front) {
          const vy = top + H * 0.5;
          X.line(g, x0 + 1, bot - 1, cx - 0.5, vy, (x, y) => put(g, x, y, foldCol(x, y)));
          X.line(g, x1 - 1, bot - 1, cx + 0.5, vy, (x, y) => put(g, x, y, foldCol(x, y)));
          if (packet) packet(top);
          if (sq > 0.99) {
            const fh = 7 * Math.cos(k * Math.PI), ap = top + -fh;
            if (fh > 0.3) {
              X.poly(g, [x0, top + 0.5, x1 + 1, top + 0.5, cx + 0.5, ap], (x, y) => isOptic ? EV[0] : isCryo ? EV[1] : step(EV, 0.7, x, y, 2, 0));
              if (isOptic || isCryo) {
                const fc = isOptic ? optP[2] : cryoC[2];
                X.line(g, x0, top, cx, ap, fc); X.line(g, x1, top, cx, ap, fc);
                if (isOptic) put(g, Math.round(cx), Math.round(ap), optP[4]);
              }
              for (let x = x0 + 1; x < x1; x++) d[top * n + x] = isOptic ? optP[2] : isCryo ? cryoC[2] : step(EV, 0.1, x, top, 1.5);
              if (packet) packet(top);
            } else if (fh < -0.3) {
              X.poly(g, [x0, top, x1 + 1, top, cx + 0.5, ap + 1], (x, y) => isOptic ? EV[0] : step(EV, 1.6, x, y, 2.4, 0));
              X.line(g, x0, top, cx, ap, (x, y) => put(g, x, y, isOptic ? optP[2] : isCryo ? cryoC[2] : step(EV, 0.4, x, y, 2)));
              X.line(g, x1, top, cx + 1, ap, (x, y) => put(g, x, y, isOptic ? optP[2] : isCryo ? cryoC[2] : step(EV, 0.4, x, y, 2)));
            } else for (let x = x0; x <= x1; x++) d[top * n + x] = isOptic ? optP[2] : step(EV, 0.4, x, top, 2);
            if (sealK > 0) {
              const r = sealK < 0.6 ? sealK / 0.6 * 2.4 : 2.4 - (sealK - 0.6) / 0.4 * 0.3, sy = top + 6;
              if (isOptic) {
                X.disc(g, cx + 0.5, sy + 0.5, r, optP[2]);
                if (r > 1.2) { X.disc(g, cx + 0.5, sy + 0.5, r - 0.9, optP[4]); put(g, cx, sy, WHITE); }
              } else if (isCryo) {
                X.disc(g, cx + 0.5, sy + 0.5, r, cryoC[1]);
                if (r > 1.2) { X.disc(g, cx + 0.5, sy + 0.5, r - 0.9, cryoC[3]); put(g, cx, sy, hudAcc); }
              } else {
                X.disc(g, cx + 0.5, sy + 0.5, r, WAX[1]);
                if (r > 1.4) { X.disc(g, cx + 0.5, sy + 0.5, r - 0.9, WAX[2]); put(g, cx - 1, sy - 1, WAX[3]); put(g, cx, sy, WAX[0]); }
              }
            }
          } else {
            X.poly(g, [x0, top, x1 + 1, top, cx + 0.5, top + H * 0.6], (x, y) => isOptic ? EV[1] : step(EV, 1.6, x, y, 2.4, 0));
          }
        } else if (sq > 0.6) {
          for (let l = 0; l < 3; l++) for (let x = x0 + 4; x < x0 + 13 - l * 2; x++) if (K.hash(x, l, seed) > 0.2) put(g, x, Math.round(top + H * 0.45 + l * 2.2), inkLit(x, top));
          stamp(g, x1 - 6, top + 1, true);
        }
      }

      const PER = 18, OFF = 4.5, D0 = 0.8, D1 = 9.8;
      const armUx = 0.45, armUy = 0.89, hand = K.layer(n);
      let blowT = -99, emberT = -99, starT = -99, breezeT = -99, breezeDir = -1, tapSeq = 0;
      const userSeals = []; // { x, y, t0 }
      const breezeMotes = []; // { x, y, vx, vy, t0 }

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          const px = tp.x * n, py = tp.y * n;
          blowT = t;
          if (py < deskY) {
            starT = t; // Shooting star across the window!
          } else if (Math.abs(px - cX) < 8 && Math.abs(py - cY) < 12) {
            emberT = t; // Candle ember burst!
          } else if (Math.abs(px - tx) < 8 && Math.abs(py - ty) < 8) {
            blowT = t; // Big steam swirl!
          } else {
            // Stamp a playful wax flourish / sparkle right where tapped + flutter flame
            emberT = t;
            userSeals.push({ x: clamp(Math.round(px), 2, n - 3), y: clamp(Math.round(py), deskY + 2, n - 3), t0: t });
            if (userSeals.length > 6) userSeals.shift();
          }
        }
        if (g.input.down && g.input.inside) {
          const mx = g.input.x * n, my = g.input.y * n;
          breezeT = t;
          breezeDir = mx < cX ? 1 : -1;
          blowT = Math.max(blowT, t - 0.5);
          breezeMotes.push({ x: mx, y: my, vx: breezeDir * 8, vy: -4 - (tapSeq & 3), t0: t });
          if (breezeMotes.length > 14) breezeMotes.shift();
        }

        const u = t + OFF, c = Math.floor(u / PER), ct = u - c * PER;
        if (c !== cacheC) { cache = compose(c); cacheC = c; }
        const D = cache;
        d.set(bg);

        // Animated weather outside the window (Rain / Snow / Woodblock petals / Shooting star)
        if (!leg && lightK === 'Rain') {
          for (let k = 0; k < 10; k++) {
            const p = frac(t * 1.4 + K.hash(k, 1, seed));
            const rx = wx0 + 2 + ((Math.floor(K.hash(k, 2, seed) * (wx1 - wx0 - 3)) - Math.floor(p * 6) + 60) % (wx1 - wx0 - 3));
            const ry = wy0 + 1 + Math.floor(p * (wy1 - wy0 - 2));
            if (rx > wx0 && rx < wx1 && ry > wy0 && ry < wy1) put(g, rx, ry, hx('#b8cce0'));
          }
        } else if (!leg && lightK === 'Snow') {
          for (let k = 0; k < 10; k++) {
            const p = frac(t * 0.35 + K.hash(k, 1, seed));
            const sx = wx0 + 2 + Math.floor(K.hash(k, 2, seed) * (wx1 - wx0 - 4) + Math.sin(t * 2 + k) * 1.5);
            const sy = wy0 + 1 + Math.floor(p * (wy1 - wy0 - 2));
            if (sx > wx0 && sx < wx1 && sy > wy0 && sy < wy1) put(g, sx, sy, WHITE);
          }
        } else if (isCryo) {
          // Rising cryogenic micro-crystals inside stasis chamber + live pulsing HUD gauges
          for (let k = 0; k < 8; k++) {
            const p = frac(t * 0.4 + k * 0.13);
            const sx = wx0 + 2 + ((k * 5 + Math.floor(Math.sin(t * 1.6 + k) * 2) + 24) % (wx1 - wx0 - 4));
            const sy = wy1 - 1 - Math.floor(p * (wy1 - wy0 - 3));
            put(g, sx, sy, p < 0.45 ? WHITE : cryoC[3]);
          }
          // Live animated HUD pulse (blinking status LEDs + Vitals wave)
          const pulseOn = Math.sin(t * 4.5) > 0;
          put(g, 6, 3, pulseOn ? hudAcc : cryoC[2]); put(g, 42, 3, pulseOn ? cryoC[4] : hudAcc);
          if (legC === 'Vitals') {
            for (const gx of [1, 37]) for (let i = 0; i < 5; i++) {
              const wy = 7 + Math.round(Math.sin(t * 6 + i * 1.4 + gx) * 1.6);
              put(g, gx + 1 + i, wy, i === 2 ? WHITE : cryoC[3]);
            }
          }
        } else if (isOptic) {
          // Animated pulsing light nodes zipping along viewport & desk fiber-optic strands!
          for (let k = 0; k < 5; k++) {
            const p = frac(t * (0.55 + (k & 1) * 0.25) + k * 0.21);
            const nx = Math.round(lerp(wx0 + 2, wx1 - 2, p));
            const ny = legB === 'Grid Horizon' ? (7 + Math.round(p * 6)) : (wy0 + 2 + ((k * 3) % (wy1 - wy0 - 3)));
            put(g, nx, ny, k & 1 ? WHITE : optS);
            if (nx > wx0 + 2) put(g, nx - 1, ny, optP[3]);
          }
          // Pulsing photon packets gliding across the obsidian desk traces
          for (let k = 0; k < 4; k++) {
            const p = frac(t * 0.65 + k * 0.25);
            const dx = k < 2 ? Math.round(lerp(2, n - 3, p)) : (k === 2 ? 9 : 29);
            const dy = k === 0 ? 21 : k === 1 ? 46 : Math.round(lerp(deskY + 1, n - 2, p));
            put(g, dx, dy, k & 1 ? optS : WHITE);
          }
        }
        // Standard Window Cat perched on windowsill with gently swaying tail!
        if (!leg && compK === 'Window Cat') {
          const cx = wx0 + 5, cy = wy1 - 1, catC = hx('#181622'), eyeC = hx('#f4d868');
          rect(g, cx, cy - 3, 4, 4, catC);
          put(g, cx, cy - 4, catC); put(g, cx + 3, cy - 4, catC); // ears
          put(g, cx + 1, cy - 2, eyeC); put(g, cx + 2, cy - 2, eyeC);
          const tw = Math.sin(t * 2.2) > 0 ? 1 : 0;
          put(g, cx + 4, cy, catC); put(g, cx + 5, cy - 1 - tw, catC);
        }
        // Shooting star across window on tap
        const stAge = (t - starT) / 1.2;
        if (stAge >= 0 && stAge < 1) {
          const sx = lerp(wx0 + 2, wx1 - 3, stAge), sy = lerp(wy0 + 2, wy0 + 8, stAge);
          if (sx > wx0 && sx < wx1 && sy > wy0 && sy < wy1) {
            put(g, sx, sy, WHITE); put(g, sx - 1, sy - 0.5, hx('#ffe69a')); put(g, sx - 2, sy - 1, hx('#ffd070'));
          }
        }

        const blow = clamp(1 - (t - blowT) / 2.5, 0, 1);
        const breeze = clamp(1 - (t - breezeT) / 1.8, 0, 1);
        const fl = K.hash(Math.floor(t * 12), 9, seed);
        const lean = (blow > 0.2 || breeze > 0.15) ? breezeDir : 0;

        // Candle / Cryo Stasis Pylon / Optic Fiber Core Spire / Astral Lantern
        if (isStar) {
          // Floating astral crystal lantern
          const ly = cY + 4 + Math.sin(t * 2.4) * 1.2;
          K.glow(g, cX + 0.5, ly, 13 + fl * 2 + blow * 3, INK, 4, 0.26 + blow * 0.08);
          X.line(g, cX, ly - 3, cX, ly + 3, WHITE);
          X.poly(g, [cX, ly - 3, cX + 2.5, ly, cX, ly + 3, cX - 2.5, ly], INK);
          put(g, cX, ly, WHITE);
          rect(g, cX - 2, cY + 12, 5, 1, goldD); put(g, cX, cY + 11, gold);
        } else if (isCryo) {
          // Glowing Cryo-Stasis Emitter Pylon with frosted titanium pedestal & pulsing ice-cyan core
          const pulse = Math.sin(t * 3.4) * 0.5 + 0.5;
          K.glow(g, cX, cY + 4, 14 + fl * 1.5 + blow * 4, cryoC[2], 4, 0.28 + pulse * 0.08 + blow * 0.1);
          rect(g, cX - 3, cY + 11, 7, 2, WD[1]); rect(g, cX - 2, cY + 10, 5, 1, WD[4]);
          rect(g, cX - 2, cY + 1, 5, 9, WD[2]);
          rect(g, cX - 1, cY + 2, 3, 7, cryoC[2]);
          for (let y = cY + 2; y <= cY + 8; y++) put(g, cX, y, ((y + Math.floor(t * 8)) & 1) ? WHITE : cryoC[3]);
          rect(g, cX - 2, cY, 5, 1, WD[4]); put(g, cX, cY - 1, hudAcc);
          put(g, cX - 2, cY + 5, cryoC[4]); put(g, cX + 2, cY + 5, cryoC[4]);
        } else if (isOptic) {
          // Dark obsidian Optic Fiber Core Spire laced with glowing fiber strands & pulsing photon crown!
          const ly = cY + 2 + Math.sin(t * 3.0) * 0.6;
          K.glow(g, cX, ly + 2, 15 + fl * 2 + blow * 4, optP[2], 4, 0.30 + blow * 0.1);
          rect(g, cX - 3, cY + 12, 7, 1, optP[2]); rect(g, cX - 2, cY + 11, 5, 1, WD[0]);
          rect(g, cX - 2, cY + 4, 5, 7, WD[0]);
          X.line(g, cX - 2, cY + 4, cX - 2, cY + 11, optP[2]);
          X.line(g, cX + 2, cY + 4, cX + 2, cY + 11, optP[2]);
          for (let y = cY + 5; y <= cY + 10; y++) put(g, cX, y, ((y - Math.floor(t * 10)) & 1) ? optP[3] : optP[1]);
          // Blazing diamond photon core floating atop spire
          X.poly(g, [cX, ly - 3, cX + 2.6, ly, cX, ly + 3, cX - 2.6, ly], optP[2]);
          put(g, cX, ly, WHITE); put(g, cX + lean, ly - 2, optS);
        } else {
          if (hasCandle) K.glow(g, cX + 0.5, cY + 1, 13 + fl * 1.5 + blow * 3, keyCol, 4, 0.2 + blow * 0.08);
          for (let y = cY + 3; y <= cY + 11; y++) for (let x = cX - 1; x <= cX + 1; x++) d[y * n + x] = x === cX - 1 ? candleWax[1] : x === cX + 1 && !hasCandle ? candleWax[1] : candleWax[2];
          if (hasCandle) { put(g, cX + 1, cY + 3, candleWax[3]); put(g, cX, cY + 3, candleWax[3]); }
          rect(g, cX - 3, cY + 12, 7, 1, goldD); rect(g, cX - 2, cY + 12, 3, 1, gold); rect(g, cX - 2, cY + 13, 5, 1, goldD); rect(g, cX - 1, cY + 11, 3, 1, gold);
          put(g, cX, cY + 2, hx('#2a2020'));
          if (hasCandle) {
            const fx = cX + lean, tall = fl < 0.25 ? 1 : 0;
            put(g, fx, cY + 1, hx('#ffe8a0')); put(g, fx, cY, hx('#fffbe8')); put(g, fx, cY - 1, hx('#ffd070'));
            if (tall || blow > 0) put(g, fx + lean, cY - 2, hx('#ffa848'));
            put(g, fx - 1, cY + 1, hx('#ffa848')); put(g, fx + 1, cY + 1, hx('#ffa848')); put(g, fx, cY + 2, hx('#4a5ac8'));
          }
        }

        // Ember / Cryo-Frost / Photon-Node burst from pylon/candle tap
        const embAge = (t - emberT) / 1.6;
        if (embAge >= 0 && embAge < 1) {
          for (let k = 0; k < 6; k++) {
            const ex = cX + Math.sin(k * 2.1 + embAge * 5) * (2 + embAge * 6);
            const ey = cY - embAge * (8 + (k & 3) * 2);
            if (ey > 0) put(g, ex, ey, k & 1 ? WHITE : isCryo ? cryoC[3] : isOptic ? optS : isStar ? INK : hx('#ffc458'));
          }
        }

        // Tea / Cryo Stasis Mist / Optic Photon Stream wisps
        const steamCol = isCryo ? cryoC[3] : isOptic ? optP[3] : isStar ? INK : hx('#f0ece4');
        for (let k = 0; k < 2; k++) {
          for (let j = 0; j < 9; j++) {
            const a = frac(t * 0.3 + k * 0.5 + j * 0.035), y = ty - 2 - a * 14;
            const x = tx + (k ? 1 : -1) + Math.sin(a * 7 + t * 0.9 + k * 2) * (1.2 + a * 1.5) + (blow + breeze) * breezeDir * a * 6 * (1 + Math.sin(t * 5 + j));
            if (a > 0.75 && X.dith4(x | 0, y | 0) < (a - 0.75) * 4) continue;
            const xi = clamp(x | 0, 0, n - 1), yi = clamp(y | 0, 0, n - 1);
            put(g, x, y, mix(d[yi * n + xi], steamCol, a < 0.4 ? (isCryo || isOptic ? 0.78 : 0.6) : 0.42));
          }
        }

        // Envelope & Letter cycle
        let envX = 0;
        if (ct < D0) envX = Math.round(30 * (1 - seg(ct, 0, D0)));
        if (ct > 16.9) envX = Math.round(30 * seg(ct, 16.9, 17.7));
        const drawn = ct < D0 ? 0 : ct >= D1 ? D.total + 1 : (ct - D0) / (D1 - D0) * D.total;
        const F1 = 10.6, F2 = 11.4, F3 = 12.2, S0 = 12.4, S1 = 13.4, C0 = 13.6, C1 = 14.2, SE0 = 14.3, SE1 = 14.8, FL0 = 15.2, FL1 = 15.8;
        let packetFn = null;
        if (ct > 17.0) {
          sheet(PX0, PY0 + Math.round(30 * (1 - seg(ct, 17.0, 17.9))), 0, PH, false, null, 0);
        } else if (ct < F1) sheet(PX0, PY0, 0, PH, false, D, drawn);
        else if (ct < F2) {
          const k = seg(ct, F1, F2);
          sheet(PX0, PY0, 0, 2 * third, false, D, drawn);
          if (k < 0.5) sheet(PX0, PY0 + 2 * third, 2 * third, PH, false, null, 0, Math.max(0.15, Math.cos(k * Math.PI)));
          else { const hh = Math.max(1, Math.round(third * -Math.cos(k * Math.PI))); sheet(PX0, PY0 + 2 * third - hh, 0, hh, true, null, 0); }
        } else if (ct < F3) {
          const k = seg(ct, F2, F3);
          sheet(PX0, PY0 + third, 0, third, true, null, 0);
          if (k < 0.5) { const hh = Math.max(1, Math.round(third * Math.cos(k * Math.PI))); sheet(PX0, PY0 + third - hh, 0, hh, false, D, drawn, 1, 0); }
          else { const hh = Math.max(1, Math.round(third * -Math.cos(k * Math.PI))); sheet(PX0, PY0 + third, 0, hh, true, null, 0); }
          for (let x = PX0; x <= PX1; x++) d[(PY0 + third) * n + x] = step(PA, 0.3, x, PY0 + third, 2);
        } else if (ct < S1) {
          const k = seg(ct, S0, S1), x = Math.round(lerp(PX0, EX0 + 1, Math.min(1, k * 1.6))), y = Math.round(lerp(PY0 + third, EY0 - third - 1, Math.min(1, k * 1.6)) + Math.max(0, k * 1.6 - 1) / 0.6 * (third + 1));
          if (k < 0.62) { sheet(x, y, 0, third, true, null, 0); for (let xx = x; xx <= x + PX1 - PX0; xx++) put(g, xx, y + Math.floor(third / 2), step(PA, 0.3, xx, y, 2)); }
          else packetFn = top => { for (let yy = y; yy < Math.min(top, y + third); yy++) for (let xx = x; xx <= x + PX1 - PX0 - 2; xx++) put(g, xx, yy, step(PA, 1.6, xx, yy, 2.2, 0)); };
        }

        const flapK = ct < C0 ? 0 : seg(ct, C0, C1), sealK = ct < SE0 ? 0 : clamp((ct - SE0) / (SE1 - SE0), 0, 1);
        const flipK = ct < FL0 ? 0 : seg(ct, FL0, FL1);
        envelope(envX, flapK, sealK, flipK, packetFn);

        // User tapped wax seals & dragged breeze motes
        for (const s of userSeals) {
          const age = (t - s.t0) / 3.5;
          if (age < 0 || age > 1) continue;
          const r = age < 0.15 ? age / 0.15 * 2.0 : 2.0 * (1 - Math.max(0, (age - 0.7) / 0.3));
          if (r > 0.4) {
            X.disc(g, s.x, s.y, r, WAX[2]);
            put(g, s.x - 1, s.y - 1, WAX[3]);
          }
        }
        for (const m of breezeMotes) {
          const age = (t - m.t0) / 1.5;
          if (age < 0 || age > 1) continue;
          const mx = m.x + m.vx * age, my = m.y + m.vy * age + Math.sin(age * 8) * 1.5;
          put(g, mx, my, isCryo ? cryoC[3] : isOptic ? optP[3] : isStar ? INK : hx('#ffe8a0'));
        }

        // Hand with Fountain Pen / Cryo-Etch Stylus / Hard-Light Laser Stylus / Starlight Stylus
        let hxp = null, hyp = null, tip = null;
        const off = (x, y, k) => [x + armUx * 40 * k, y + armUy * 40 * k];
        const tip0 = tipAt(D, 0), tipE = tipAt(D, D.total);
        if (ct < D0) tip = off(tip0[0] + 1, tip0[1], 1 - seg(ct, 0, D0));
        else if (ct < D1) { const p = tipAt(D, drawn); tip = [p[0] + 1, p[1]]; }
        else if (ct < 10.6) tip = off(tipE[0] + 1, tipE[1], seg(ct, D1, 10.6));
        if (tip) {
          const [px, py] = tip;
          if (isCryo) {
            // Frosted titanium cryo-etching stylus with glowing ice-cyan emitter tip
            X.line(g, px, py, px + 5, py - 6, WD[4]);
            X.line(g, px + 1, py, px + 6, py - 6, cryoC[2]);
            put(g, px, py, WHITE); put(g, px + 5, py - 6, hudAcc);
          } else if (isOptic) {
            // Razor-sharp hard-light laser stylus with obsidian hilt & glowing photon emitter
            X.line(g, px, py, px + 5, py - 6, optP[2]);
            X.line(g, px + 1, py - 1, px + 5, py - 5, optP[4]);
            put(g, px, py, WHITE); put(g, px + 5, py - 6, optS);
          } else if (isStar) {
            // Crystalline starlight stylus
            X.line(g, px, py, px + 5, py - 6, INK);
            put(g, px, py, WHITE); put(g, px + 5, py - 6, WHITE);
          } else {
            X.line(g, px + 1, py - 1, px + 5, py - 6, (x, y, i) => { put(g, x, y, i < 1 ? goldD : PEN[i === 2 ? 3 : 1]); put(g, x + 1, y, i < 1 ? gold : PEN[0]); });
            put(g, px + 5, py - 6, gold); put(g, px + 6, py - 6, PEN[2]); put(g, px, py, gold);
          }
          hxp = px + 3; hyp = py + 1.5;
          arm(hand, hxp, hyp, armUx, armUy, skin, sleeve, 1, 4.5, cuffTrim);
          K.commit(g, hand, ink);
          if (!isCryo && !isOptic && !isStar) { put(g, px + 2, py - 2, PEN[2]); put(g, px + 1, py - 1, goldD); }
        }
        // ---- Rare Find visual art (Letter Writing)
        if (!leg && rf.tier === 1) {
          // Rare · Gold Nib: gleaming golden filigree corners on the letter sheet & shimmering gold ink motes!
          if (ct < F1) {
            put(g, PX0 + 1, PY0 + 1, hx('#f4c842')); put(g, PX1 - 1, PY0 + 1, hx('#f4c842'));
            put(g, PX0 + 1, PY0 + PH - 2, hx('#e6ae28')); put(g, PX1 - 1, PY0 + PH - 2, hx('#e6ae28'));
          }
          if (tip) {
            const [tx2, ty2] = tip;
            put(g, tx2, ty2, hx('#fffbe0')); put(g, tx2 + 1, ty2 - 1, hx('#ffe264'));
            for (let k = 0; k < 3; k++) {
              const ph = frac(t * 1.4 + k * 0.33);
              put(g, Math.round(tx2 - 1 + Math.sin(t * 5 + k) * 2), Math.round(ty2 - ph * 6), ph < 0.5 ? hx('#fff6b8') : hx('#f2be34'));
            }
          }
        } else if (!leg && rf.tier === 2) {
          // Secret · Post Pigeon: white carrier pigeon with red leather mail-satchel perched at the window!
          const px2 = 8, py2 = 13, bob = Math.sin(t * 4.2) > 0.5 ? 1 : 0;
          X.disc(g, px2, py2, 2.8, hx('#e4e8f0'));
          X.disc(g, px2 + 1.8, py2 - 2 + bob, 1.8, hx('#f6f8fc'));
          put(g, px2 + 3, py2 - 2 + bob, hx('#e89430')); put(g, px2 + 2, py2 - 2 + bob, hx('#1c1824'));
          // Tiny red mail satchel strapped across its wing!
          rect(g, px2 - 1, py2, 3, 2, hx('#c83238')); put(g, px2, py2, hx('#ffd860'));
          put(g, px2 - 2, py2 + 1, hx('#c0c8d8'));
        }
      };
    },
  });
})();

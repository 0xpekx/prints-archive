// Daily issue: from collections-replacements/lab/public/js/p71-fireside.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Fireside: warm corners of the house at night and by day, drawn big in chunky cells: a crackling hearth with
// a rocking chair and a sleeping pet, an old valve radio glowing on the bedside table, a sunny sill crowded with
// houseplants. Each is always gently moving, answers taps and drags, and hides three transformative Legendary editions.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Fireside' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, rgb } = X;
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
  const frac = v => v - Math.floor(v);
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const tint = (c, l, k) => rgb(Math.min(255, (c & 255) * (l & 255) / 255 * k), Math.min(255, (c >> 8 & 255) * (l >> 8 & 255) / 255 * k), Math.min(255, (c >> 16 & 255) * (l >> 16 & 255) / 255 * k));
  const addL = (c, l, k) => rgb(Math.min(255, (c & 255) + (l & 255) * k), Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * k), Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * k));

  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(n - 1, Math.ceil(x1)); y1 = Math.min(n - 1, Math.ceil(y1));
    if (ink) {
      const fn = typeof ink === 'function';
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * n + x;
        if (s[i]) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = fn ? ink(x, y, d[i]) : ink;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (s[i]) { d[i] = s[i]; s[i] = 0; } }
  }

  // Build 5-step pre-lit LUT for fast per-frame rendering without mix/tint calls
  const makeLitLUT = (c, amb, key, kMul = 1.45, ambW = 0.58) => {
    const sh = mix(c, amb, ambW), hi = tint(c, key, kMul);
    return [0, 0.3, 0.55, 0.78, 1].map(w => mix(sh, hi, w));
  };

  // =========================================================================================================
  // 1. FIREPLACE
  // Light (Standard): warm orange-gold hearth fire radiating in 5 stepped rings across masonry, wood, rug,
  // companion and rocking chair; unlit corners fall into cool blue-violet night, accented by window weather.
  // =========================================================================================================
  const FP_AMB = hx('#17142c'), FP_KEY = hx('#ffb25c');
  const FP_FIRE = pal('#7a1a10 #c8361a #f06a1e #ffa030 #ffd860 #fff4c0');
  const FP_HEARTH = {
    Brick: { a: pal('#4a1e18 #7a3426 #9a4630 #b45a3a'), mortar: hx('#8a7a6c'), mantel: pal('#2e1a12 #4a2c1a #6e4426 #946036') },
    Stone: { a: pal('#4a4648 #6a6462 #8a8278 #aaa090'), mortar: hx('#55504e'), mantel: pal('#2e1a12 #4a2c1a #6e4426 #946036') },
    Painted: { a: pal('#8a8274 #b0a690 #cec4ac #e6dcc4'), mortar: hx('#9a907c'), mantel: pal('#8a8274 #b0a690 #d4caae #ece2ca'), tile: pal('#1e3a34 #2e5a4c #4a7e66') },
    Copper: { a: pal('#3a2420 #6a3a26 #9c5832 #cc7e48'), mortar: hx('#2a1c1e'), mantel: pal('#2a1a18 #5a3222 #8c5230 #bc7846'), tile: pal('#262834 #383c4c #4e5468') },
    'Cast Iron': { a: pal('#1a1c28 #2c3040 #42485c #60687e'), mortar: hx('#161822'), mantel: pal('#201c24 #36303c #524a58 #766c7c'), tile: pal('#521a1e #7a282c #a83c3c') },
  };
  const FP_WALLS = {
    Plum: pal('#3a2a3a #54394e #6e4c62'), Green: pal('#26342c #34483a #46604a'),
    Blue: pal('#262e44 #34405a #465674'), Ochre: pal('#4a3824 #64502e #80683a'),
    Burgundy: pal('#3e1c24 #5c2832 #7a3a44'),
  };
  const FP_PETS = {
    'Golden Dog': { kind: 'dog', b: pal('#5a2e14 #9a5a26 #c8843a #eab060'), light: hx('#f6d090'), nose: hx('#2a1a16') },
    'Black Dog': { kind: 'dog', b: pal('#161422 #282436 #423c52 #665c78'), light: hx('#a88c7a'), nose: hx('#0e0c16') },
    'Spotted Dog': { kind: 'dog', b: pal('#6a5e5a #a49a92 #d4cabe #ece4d8'), light: hx('#fff4e4'), nose: hx('#2a1a16'), patch: pal('#3a2018 #5a3422 #7a4a2e') },
    'Tabby Cat': { kind: 'cat', b: pal('#4e2a16 #8a4c24 #bc7236 #e49c54'), light: hx('#f6d8a8'), nose: hx('#c86868'), patch: pal('#361c10 #5c3018 #804422') },
    'Tuxedo Cat': { kind: 'cat', b: pal('#181828 #2a2a3e #42425a #646480'), light: hx('#e8e4dc'), nose: hx('#c87478') },
    'Curled Fox': { kind: 'fox', b: pal('#5c1e12 #a43a1a #d85c24 #f48c44'), light: hx('#f6ece0'), nose: hx('#1e141a'), patch: pal('#24181e #3a2830 #543c44') },
  };
  const FP_BLANKETS = {
    Tartan: { a: pal('#6a1418 #a8242a #d03a34'), s: hx('#1e3a2e'), t: hx('#e8c050') },
    Knit: { a: pal('#6a6050 #b0a48a #e0d6bc'), s: hx('#8a7e6a'), t: hx('#f4ecd8') },
    Blue: { a: pal('#1a2a5a #2e4890 #4a6cc0'), s: hx('#e8e0d0'), t: hx('#1a2a5a') },
    Mustard: { a: pal('#6a4810 #b08020 #d8a838'), s: hx('#5a3410'), t: hx('#f0d070') },
    Quilt: { a: pal('#5a2234 #963c50 #c8606a'), s: hx('#2e5852'), t: hx('#e8c468') },
  };
  const FP_RUGS = {
    Braided: pal('#3a5a7a #2a4058 #6a86a0 #8a3a34 #3a5a7a #c8b490'),
    Woven: pal('#2a3a5a #3a5070 #8a3a34 #c8b490 #3a5070 #2a3a5a'),
    Persian: pal('#5a141c #8e2228 #b83834 #d8a84a #2a3854 #e8d49c'),
    Sheepskin: pal('#8a827a #b6aea2 #dad2c4 #ece6d8 #f6f0e4 #d0c8ba'),
  };
  const FP_DOG = K.spr([
    '..........oooooo........',
    '........oo444444oo......',
    '...ooo.o433333333oo.....',
    '..o444o43333333333oo....',
    '.o4333eo333333333333o...',
    'o43333eeo33333333332o...',
    'o3k333eeeo3333333222o...',
    'omm333eee222223332222o..',
    'nmmm33ppppp2222h22tttto.',
    'ooooopppppppooooooooooo.',
  ]);
  // Curled cat with pointed ears and curled striped tail
  const FP_CAT = K.spr([
    '....o..o................',
    '...o4oo4o..ooooo........',
    '...o4334oo444444oo......',
    '..o43333o433333333oo....',
    '..o3k333o33333333332o...',
    '..onm3333333333333222o..',
    '...oppp332222233322t2o..',
    '...oooppp2222222ttttto..',
    '.....ooooooooooooooo....',
  ]);
  // Curled fox with tall dark-tipped ears and fluffy white-tipped tail
  const FP_FOX = K.spr([
    '...oo...oo..............',
    '...oee.oeeo..ooooo......',
    '...o44o444oo444444oo....',
    '..o4333333o433333333oo..',
    '.o3k333333o33333333322o.',
    'onmm333333333333322222o.',
    '.ooommpppp2222222ttmmmo.',
    '...ooopppptttttttmmmmmo.',
    '.....ooooooooooooooooo..',
  ]);
  // Snowy owl / frost guardian for Ice Palace legendary
  const FP_OWL = K.spr([
    '.......ooooooo..........',
    '.....oo4444444oo........',
    '....o43m33333m34o.......',
    '....o43k33n33k34o.......',
    '....o43333333334o.......',
    '...o4332233322334o......',
    '...o3323333333233o......',
    '...o3223322233223o......',
    '....o22222222222o.......',
    '.....ooppoooppoo........',
  ]);
  // Armored cyber / forged-copper hound (glowing visor optic 'k' and lit seam/rivet lines 'm')
  const FP_MECHDOG = K.spr([
    '..........oooooo........',
    '........oo44m444oo......',
    '...ooo.o433333333oo.....',
    '..o444o433m3333m33oo....',
    '.o4333eo333333333333o...',
    'o43k33eeo33333333332o...',
    'o33333eeeo33m3333222o...',
    'omm333eee222223332222o..',
    'nmmm33ppppp2222h22tttto.',
    'ooooopppppppooooooooooo.',
  ]);
  const FP_WOOD = pal('#170e0c #2a1a14 #3e281c #523624');
  const FP_CHAIR = pal('#2e1a10 #5a3820 #8a5e34 #b88a52');
  const FP_LOG = pal('#1e100c #3e2416 #64402a #8a6040');
  const FP_IRON = pal('#0e0c14 #24202c #3e3644');

  add({
    name: 'Fireplace', countTraits: ["Hearth","Night","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the hearth to poke the logs and shower sparks, tap the pet or chair to wake and rock them; hold and drag to fan and bend the flames like bellows.',
    recipe: 'A brick, stone, painted, copper or cast-iron hearth at night with snow, rain, starlight, aurora or solstice garlands. A rocking chair with a throw rocks gently beside a curled dog, cat or fox, and stepped firelight breathes across the room. Tap to poke the fire, wake the pet or push the chair; hold and drag to fan the flames.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Fireplace', ['Hex Pulse Hearth', 'Ice Palace', 'Copper Arc Forge']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always consumed identically whether legendary or not so R never shifts)
      const hearthK = chooseU(g, mixU(seed, 11), 'Brick', [['Brick', 32], ['Stone', 28], ['Painted', 20], ['Copper', 12], ['Cast Iron', 8]]);
      const petK = chooseU(g, mixU(seed, 12), 'Golden Dog', [['Golden Dog', 28], ['Tabby Cat', 22], ['Spotted Dog', 16], ['Black Dog', 14], ['Tuxedo Cat', 11], ['Curled Fox', 9]]);
      const nightK = chooseU(g, mixU(seed, 13), 'Snowfall', [['Snowfall', 36], ['Starlit', 24], ['Rainstorm', 22], ['Solstice', 10], ['Aurora', 8]]);
      const blK = choose(g, R, 'Tartan', [['Tartan', 30], ['Knit', 22], ['Blue', 20], ['Mustard', 16], ['Quilt', 12]]);
      const rugK = choose(g, R, 'Braided', [['Braided', 34], ['Woven', 26], ['Persian', 22], ['Sheepskin', 18]]);
      const wallK = choose(g, R, 'Plum', [['Plum', 22], ['Green', 22], ['Blue', 22], ['Ochre', 18], ['Burgundy', 16]]);
      const side = g.home ? -1 : R.sign();
      const hasWin = g.home ? true : (nightK === 'Aurora' || nightK === 'Rainstorm' ? true : R.bool(0.75));
      const FC = Math.round(n / 2 - side * (g.home ? 4 : R.int(3, 4))), SW = g.home ? 14 : R.int(13, 15), FW = g.home ? 10 : R.int(9, 10);
      const mantelY = g.home ? 12 : R.int(11, 13), fbTop = mantelY + (g.home ? 5 : R.int(5, 6)), fbBot = 34, floorY = 36;
      const above = g.home ? 'picture' : R.pick(['picture', 'mirror', 'wreath', 'none']);
      const items = g.home ? ['clock', 'candle', 'candle', 'jug'] : R.shuffle(['clock', 'candle', 'candle', 'jug', 'photo', 'plant']).slice(0, R.int(3, 4));
      const flakes = []; for (let k = 0; k < 16; k++) flakes.push([R(), R(), R.range(0.8, 1.7), R()]);
      const tonguesBase = []; for (let k = 0; k < 6; k++) tonguesBase.push({ b: FC + 0.5 - 6.5 + k * 2.6 + R.range(-0.4, 0.4), w: R.range(2.6, 3.4), h: (k === 2 || k === 3 ? 13 : k === 1 || k === 4 ? 10.5 : 7) * (g.home ? 1 : R.range(0.85, 1.05)), f: R.range(3, 5.5), p: R.range(0, TAU) });
      const P0 = g.home ? 9 : R.range(8, 12), off = R.range(1.5, 4);
      const dogXOff = g.home ? 8 : R.int(7, 9);
      const spotSeed = R.int(1, 999);

      // Legendary configuration (drawn purely from leg.R)
      let legCfg = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          // Hex Pulse Hearth (Tron-like Pulse Arena: glowing hex grid, neon shockwaves & trailing light arcs)
          const pulseK = wpick(LR, [['Hyper Cyan', 38], ['Solar Amber', 32], ['Neon Magenta', 30]]);
          const arenaK = wpick(LR, [['Hex Core', 36], ['Circuit Vault', 34], ['Laser Gate', 30]]);
          const compK = wpick(LR, [['Grid Hound', 36], ['Synth Lynx', 34], ['Vector Fox', 30]]);
          T(g, 'Pulse', pulseK); T(g, 'Arena', arenaK); T(g, 'Companion', compK);
          const fPal = pulseK === 'Solar Amber'
            ? pal('#4a180c #9a3812 #e8721a #ffb236 #ffe47c #fff9d6')
            : pulseK === 'Neon Magenta'
              ? pal('#3a0c36 #82186e #cc32a8 #fc72e2 #ffbef4 #fff2fd')
              : pal('#09244a #104e8c #1c96e0 #54d8ff #aef4ff #f2feff');
          const acc = pulseK === 'Hyper Cyan'
            ? pal('#4a0e3a #b82884 #ff62c2 #ffd2f0')
            : pal('#0c3458 #1a88cc #52d8ff #cef8ff');
          const voidP = pulseK === 'Solar Amber'
            ? pal('#0c0816 #161028 #241a3e #3a2a60')
            : pulseK === 'Neon Magenta'
              ? pal('#09071a #130e2e #20184a #342670')
              : pal('#070918 #0d122b #152046 #24356a');
          const keyCol = fPal[3], ambCol = voidP[0];
          const petPal = {
            b: pal(voidP.map(c => '#' + ((c & 255).toString(16).padStart(2, '0')) + (((c >> 8) & 255).toString(16).padStart(2, '0')) + (((c >> 16) & 255).toString(16).padStart(2, '0'))).join(' ')),
            light: fPal[4], nose: acc[2], eye: acc[2],
          };
          // Give cyber companion crisp neon top highlight on step 3
          petPal.b[3] = fPal[3];
          legCfg = { id: 0, pulseK, arenaK, compK, fire: fPal, acc, voidP, key: keyCol, amb: ambCol, pet: petPal, lSeed: LR.int(1, 99999), side: LR.sign() };
        } else if (leg.id === 1) {
          // Ice Palace
          const frostK = wpick(LR, [['Glacier Cyan', 38], ['Aurora Violet', 32], ['Moonpearl', 30]]);
          const guardK = wpick(LR, [['Snowy Owl', 36], ['Arctic Wolf', 34], ['Frost Fox', 30]]);
          const hallK = wpick(LR, [['Icicle Arch', 36], ['Crystal Spire', 34], ['Starlight Vault', 30]]);
          T(g, 'Frostfire', frostK); T(g, 'Guardian', guardK); T(g, 'Hall', hallK);
          const fPal = frostK === 'Glacier Cyan'
            ? pal('#123664 #2266a8 #42a4de #80d4f8 #c2f0ff #f2fcff')
            : frostK === 'Aurora Violet'
              ? pal('#241a58 #4c3298 #805ad4 #b28cf6 #dcc4ff #f8f2ff')
              : pal('#243858 #46668e #769cc4 #a8cce8 #d8ecfa #f8fcff');
          const keyCol = frostK === 'Glacier Cyan' ? hx('#84dcff') : frostK === 'Aurora Violet' ? hx('#c298ff') : hx('#cde8ff');
          const ambCol = hx('#0c142e');
          const petPal = guardK === 'Snowy Owl'
            ? { b: pal('#4c5c7a #7c90b2 #b4c8e2 #e4f0fa'), light: hx('#ffffff'), nose: hx('#e0a848') }
            : guardK === 'Arctic Wolf'
              ? { b: pal('#3a4864 #667a9e #9ab2d4 #d0e2f6'), light: hx('#f0f8ff'), nose: hx('#161e30') }
              : { b: pal('#364c78 #5c7eb4 #92b8e8 #cce4ff'), light: hx('#f2faff'), nose: hx('#18243a') };
          legCfg = { id: 1, frostK, guardK, hallK, fire: fPal, key: keyCol, amb: ambCol, pet: petPal, lSeed: LR.int(1, 99999), side: LR.sign() };
        } else {
          // Copper Arc Forge (Metal: hammered metallic copper lit by crackling electric-cyan plasma arcs)
          const finishK = wpick(LR, [['Burnished Copper', 38], ['Oxidized Verdigris', 32], ['Molten Bronze', 30]]);
          const plasmaK = wpick(LR, [['Electric Cyan', 38], ['Cobalt Overdrive', 32], ['Solar Arc', 30]]);
          const forgeK = wpick(LR, [['Twin Coils', 36], ['Fluted Hood', 34], ['Arc Conduit', 30]]);
          T(g, 'Finish', finishK); T(g, 'Plasma', plasmaK); T(g, 'Forge', forgeK);
          const fPal = plasmaK === 'Cobalt Overdrive'
            ? pal('#101856 #223cb8 #4a7eff #92c0ff #d4e8ff #f6faff')
            : plasmaK === 'Solar Arc'
              ? pal('#0a364c #1880a4 #44d4e4 #9ef8f4 #e0fffc #ffffff')
              : pal('#0a2858 #1460b4 #2ca8f0 #70e0ff #c4f6ff #f4feff');
          const copper = finishK === 'Oxidized Verdigris'
            ? pal('#12262c #225454 #984c28 #d88246 #ffca8c')
            : finishK === 'Molten Bronze'
              ? pal('#1a141c #482820 #8c4a26 #ce803c #f8cc7c')
              : pal('#2e120e #6c2c18 #b65228 #e88e4e #ffd49c');
          const keyCol = fPal[3];
          const ambCol = hx('#0c0f1c');
          const petPal = { b: copper.slice(0, 4), light: copper[4], nose: hx('#161420'), eye: fPal[4] };
          legCfg = { id: 2, finishK, plasmaK, forgeK, fire: fPal, key: keyCol, amb: ambCol, metal: copper, pet: petPal, lSeed: LR.int(1, 99999), side: LR.sign() };
        }
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Fireplace', 'Brass Kettle', 'Hearth Sprite');
      if (!leg) {
        T(g, 'Hearth', hearthK); T(g, 'Companion', petK); T(g, 'Night', nightK); T(g, 'Blanket', blK); T(g, 'Rug', rugK);
        T(g, 'Rare Find', rf.label);
      }

      const useSide = legCfg ? legCfg.side : side;
      const fx = Math.round(n / 2 - useSide * (g.home ? 4 : 3.5)) + 0.5;
      const useFC = Math.floor(fx);
      const fy = 29;
      const amb = legCfg ? legCfg.amb : FP_AMB;
      const keyC = legCfg ? legCfg.key : FP_KEY;
      const FIRE = legCfg ? legCfg.fire : FP_FIRE;
      const H = FP_HEARTH[hearthK], WL = FP_WALLS[wallK], BL = FP_BLANKETS[blK], RG = FP_RUGS[rugK];
      const DG = legCfg ? legCfg.pet : FP_PETS[petK];
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, wt = new Float32Array(n * n), emit = new Uint8Array(n * n);
      const gridMask = new Uint8Array(n * n);
      let hexIdx, hexDist, hexKind, hexLen = 0; // Typed arrays for blazing-fast <0.6ms shockwave/glint pass

      const sx0 = useFC - SW, sx1 = useFC + SW;
      const bx0 = useFC - FW, bx1 = useFC + FW;
      const arch = legCfg ? (legCfg.id !== 2) : (hearthK === 'Stone' || hearthK === 'Cast Iron');
      const inBox = (x, y) => {
        if (x < bx0 || x > bx1 || y > fbBot || y < fbTop) return false;
        if (!arch) return true;
        const nx = (x + 0.5 - fx) / (FW + 0.5), ny = (y + 0.5 - (fbTop + 4)) / 4;
        return y >= fbTop + 4 || nx * nx + ny * ny <= 1;
      };

      const wx0 = useSide < 0 ? n - 7 : 0, wx1 = useSide < 0 ? n : 7, wy0 = 5, wy1 = 28;
      const showWin = legCfg ? (legCfg.id === 1) : hasWin;

      // ---------- STATIC BACKGROUND BUILD ----------
      if (!legCfg) {
        // Standard room wall, skirting, perspective floorboards
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < floorY - 2) c = WL[y < 3 ? 0 : ((x & 3) === 0 && wallK === 'Burgundy' ? 2 : 1)];
          else if (y < floorY) c = y === floorY - 2 ? FP_WOOD[3] : FP_WOOD[2];
          else {
            const u = (x + 0.5 - n / 2) / ((y - 14) * 0.22), b = Math.floor(u), seam = Math.abs(frac(u) - 0.5) > 0.5 - 0.22 / ((y - 14) * 0.22) * 0.9;
            c = seam ? FP_WOOD[1] : K.hash(b, (y + b * 5) >> 2, seed) < 0.3 ? FP_WOOD[3] : FP_WOOD[2];
          }
          bg[y * n + x] = c;
        }
        // Window or firewood niche on the far side
        if (showWin) {
          for (let y = wy0; y < wy1; y++) for (let x = Math.max(0, wx0); x < Math.min(n, wx1); x++) {
            const inner = x > wx0 + 1 && x < wx1 - 2 && y > wy0 + 1 && y < wy1 - 2 && y !== 16;
            bg[y * n + x] = inner ? 0 : (x === wx0 || y === wy0 || x === wx1 - 1 || y === wy1 - 1) ? hx('#3a3446') : hx('#8a8494');
            if (inner) emit[y * n + x] = 1;
          }
        } else {
          // Stacked firewood rack & hanging brass poker beside hearth
          const rx0 = useSide < 0 ? n - 7 : 1;
          rect(g0, rx0, 25, 6, 10, FP_IRON[1]);
          rect(g0, rx0 + 1, 26, 4, 8, FP_WOOD[0]);
          for (let ly = 27; ly <= 33; ly += 2) for (let lx = rx0 + 1; lx <= rx0 + 4; lx += 2) {
            put(g0, lx, ly, FP_LOG[3]); put(g0, lx + 1, ly, FP_LOG[2]); put(g0, lx, ly + 1, FP_LOG[1]);
          }
          rect(g0, rx0 + 2, 16, 1, 8, hx('#b89048')); put(g0, rx0 + 2, 15, hx('#e0b868'));
        }
        // Chimney breast & surround
        const masonry = (x, y) => {
          if (hearthK === 'Brick') {
            const row = y >> 1, offM = row & 1 ? 2 : 0, mort = (y & 1) === 1 || (x + offM + seed) % 5 === 0;
            return mort ? H.mortar : H.a[K.hash((x + offM + seed) / 5 | 0, row, seed) < 0.3 ? 1 : K.hash((x + offM) / 5 | 0, row, 3) < 0.2 ? 3 : 2];
          }
          if (hearthK === 'Stone') {
            const cx = Math.floor(x / 5), cy = Math.floor(y / 4);
            let d1 = 99, d2 = 99, id = 0;
            for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
              const px = (cx + i) * 5 + K.hash(cx + i, cy + j, seed) * 5, py = (cy + j) * 4 + K.hash(cx + i, cy + j, seed + 1) * 4;
              const dd = Math.hypot((x + 0.5 - px) * 0.8, y + 0.5 - py);
              if (dd < d1) { d2 = d1; d1 = dd; id = K.hash(cx + i, cy + j, seed + 2); } else if (dd < d2) d2 = dd;
            }
            return d2 - d1 < 0.9 ? H.mortar : H.a[id < 0.3 ? 1 : id < 0.8 ? 2 : 3];
          }
          if (hearthK === 'Copper') {
            const rivet = (y === mantelY + 1 || x === sx0 + 1 || x === sx1 - 1) && ((x + y) % 3 === 0);
            return rivet ? H.a[3] : H.a[y < mantelY ? (Math.abs(x - useFC) < 5 ? 2 : 1) : ((x + y) & 1 ? 2 : 1)];
          }
          if (hearthK === 'Cast Iron') {
            const fluting = (x - sx0) % 2 === 0 && y > mantelY + 2 && y < floorY - 2;
            return fluting ? H.a[2] : H.a[1];
          }
          return H.a[2];
        };
        for (let y = 0; y < floorY - 1; y++) for (let x = Math.max(0, sx0 + 2); x <= Math.min(n - 1, sx1 - 2); x++) if (y < mantelY) bg[y * n + x] = hearthK === 'Painted' ? mix(WL[1], WL[2], 0.5) : masonry(x, y);
        for (let y = mantelY; y < floorY - 1; y++) for (let x = Math.max(0, sx0); x <= Math.min(n - 1, sx1); x++) bg[y * n + x] = masonry(x, y);
        for (let y = 0; y < floorY - 1; y++) { const ex = y < mantelY ? [sx0 + 2, sx1 - 2] : [sx0, sx1]; for (const x of ex) if (x >= 0 && x < n) bg[y * n + x] = x < useFC ? mix(bg[y * n + x], FP_AMB, 0.4) : mix(bg[y * n + x], H.a[3], 0.5); }
        // Firebox soot interior
        const SOOT = pal('#120c10 #1e1416 #2c1e1c #3e2a24');
        for (let y = fbTop; y <= fbBot; y++) for (let x = bx0; x <= bx1; x++) {
          if (!inBox(x, y)) continue;
          const depth = Math.min(x - bx0, bx1 - x, (y - fbTop) * 0.8);
          let c;
          if (depth < 2.5 && y < fbBot - 1) c = (x + y) & 1 ? SOOT[1] : SOOT[2];
          else { const row = y >> 1, offM = row & 1 ? 2 : 0; c = (y & 1) || (x + offM) % 4 === 0 ? SOOT[0] : SOOT[K.hash(x >> 2, row, seed) < 0.4 ? 2 : 1]; }
          if (y >= fbBot - 1) c = SOOT[3];
          bg[y * n + x] = c;
        }
        // Surround trim
        if (hearthK === 'Painted' || hearthK === 'Copper' || hearthK === 'Cast Iron') {
          for (let y = fbTop - 2; y <= fbBot; y++) for (let x = bx0 - 2; x <= bx1 + 2; x++) if (!inBox(x, y) && x >= 0 && x < n) bg[y * n + x] = H.tile[((x >> 1) + (y >> 1)) & 1 ? 1 : 2];
          for (let x = bx0 - 3; x <= bx1 + 3; x++) put(g0, x, fbTop - 3, H.a[3]);
        } else if (hearthK === 'Brick') {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) for (let y = fbTop - 3; y < fbTop; y++) put(g0, x, y, y === fbTop - 3 || (x - bx0) % 2 === 0 ? H.mortar : H.a[K.hash(x, 9, seed) < 0.5 ? 2 : 1]);
        } else {
          for (let y = fbTop - 2; y < fbTop + 5; y++) for (let x = bx0 - 2; x <= bx1 + 2; x++) {
            if (inBox(x, y)) continue;
            const nx = (x + 0.5 - fx) / (FW + 2.5), ny = (y + 0.5 - (fbTop + 4)) / 6;
            if (nx * nx + ny * ny <= 1 && y < fbTop + 5) put(g0, x, y, Math.abs(x + 0.5 - fx) < 1.5 && y < fbTop ? H.a[3] : ((Math.atan2(ny, nx) * 6 | 0) & 1) ? H.a[2] : H.mortar);
          }
        }
        // Mantel shelf
        const mx0 = sx0 - 2, mx1 = sx1 + 2;
        for (let x = mx0; x <= mx1; x++) { put(g0, x, mantelY - 2, H.mantel[3]); put(g0, x, mantelY - 1, H.mantel[2]); put(g0, x, mantelY, H.mantel[1]); put(g0, x, mantelY + 1, H.mantel[0]); }
        // Solstice pine garland & hanging stockings
        if (nightK === 'Solstice') {
          for (let x = mx0; x <= mx1; x++) {
            const sag = Math.round(Math.sin((x - mx0) / (mx1 - mx0) * Math.PI * 3) * 1.4);
            put(g0, x, mantelY + 1 + sag, (x & 1) ? hx('#2e6a3a') : hx('#448a4c'));
            if (x % 4 === 0) put(g0, x, mantelY + 1 + sag, hx('#d8322c'));
          }
          for (const sx of [sx0 + 3, sx1 - 4]) {
            rect(g0, sx, mantelY + 2, 3, 1, hx('#ece4d0'));
            rect(g0, sx, mantelY + 3, 3, 4, hx('#c82a2a'));
            rect(g0, sx - 1, mantelY + 6, 4, 2, hx('#d83a34'));
          }
        }
        // Above mantel
        if (above !== 'none') {
          const pw = 6, ph = 4, px0 = useFC - pw, py0 = mantelY - 13;
          if (above === 'picture') {
            rect(g0, px0 - 1, py0 - 1, pw * 2 + 2, ph * 2 + 2, hx('#4a3418'));
            for (let y = py0; y < py0 + ph * 2; y++) for (let x = px0; x < px0 + pw * 2; x++) {
              const u = (x - px0) / (pw * 2), v = (y - py0) / (ph * 2), hill = 0.55 + 0.12 * Math.sin(u * 5 + seed);
              bg[y * n + x] = v < hill ? (v < 0.35 ? hx('#3a4a6a') : hx('#5a6a86')) : v < hill + 0.15 ? hx('#3e5a48') : hx('#2e463a');
            }
            rect(g0, px0 - 1, py0 - 1, pw * 2 + 2, 1, hx('#8a6a3a'));
          } else if (above === 'wreath') {
            K.ell(g0, fx, py0 + 4.5, 5.5, 5.5, (x, y, nx, ny) => {
              const r = Math.hypot(nx, ny); if (r < 0.48 || r > 1) return 0;
              return ((x + y) % 5 === 0) ? hx('#d8322c') : ((x ^ y) & 1) ? hx('#2c6438') : hx('#468c4e');
            });
            rect(g0, useFC - 1, py0 + 9, 3, 2, hx('#d8322c'));
          } else {
            K.ell(g0, fx, py0 + 4, 6.5, 5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.72 ? hx('#a88a4a') : (nx - ny > 0.5 && nx - ny < 0.9) ? hx('#8a8a9e') : hx('#3a3a52')));
          }
        }
        // Mantel items
        const slots = [useFC, useFC - SW + 3, useFC + SW - 3, useFC + Math.round(SW / 2) * -useSide], used = [];
        const mt = mantelY - 3;
        const BR = pal('#4a3418 #8a6a2e #c8a050 #ecd48a');
        items.forEach((it, k) => {
          const x = slots[k]; if (x === undefined || used.some(u => Math.abs(u - x) < 4)) return; used.push(x);
          if (it === 'clock') { K.ell(g0, x + 0.5, mt - 2, 3.5, 3.5, (px, py, nx, ny) => (py > mt ? 0 : nx * nx + ny * ny < 0.45 ? (Math.abs(px - x) + Math.abs(py - (mt - 2)) < 1 ? hx('#2a2018') : hx('#e8dcc0')) : BR[nx < 0 ? 2 : 1])); rect(g0, x - 3, mt, 7, 1, BR[1]); put(g0, x, mt - 3, hx('#2a2018')); put(g0, x + 1, mt - 2, hx('#2a2018')); }
          else if (it === 'candle') { rect(g0, x - 1, mt, 3, 1, BR[1]); rect(g0, x, mt - 3, 1, 3, BR[2]); rect(g0, x - 1, mt - 4, 3, 1, BR[1]); rect(g0, x, mt - 8, 1, 4, hx('#e8e0d0')); put(g0, x, mt - 9, hx('#3a2a20')); }
          else if (it === 'jug') { K.ell(g0, x + 0.5, mt - 2, 2.6, 3, (px, py, nx) => (py > mt ? 0 : nx < -0.2 ? hx('#3a5a8a') : hx('#5a80b4'))); rect(g0, x - 1, mt - 6, 3, 2, hx('#4a6a9a')); put(g0, x + 3, mt - 3, hx('#3a5a8a')); put(g0, x + 3, mt - 2, hx('#3a5a8a')); }
          else if (it === 'photo') { rect(g0, x - 2, mt - 5, 5, 6, BR[1]); rect(g0, x - 1, mt - 4, 3, 4, hx('#a89a7a')); put(g0, x, mt - 3, hx('#6a5a4a')); }
          else { rect(g0, x - 2, mt - 2, 5, 3, hx('#a8583a')); rect(g0, x - 2, mt - 2, 5, 1, hx('#c87a52')); for (let q = 0; q < 5; q++) { put(g0, x - 2 + q, mt - 3 - (q & 1), hx('#3a7a3a')); put(g0, x - 3 + q * 1.5, mt - 4 - (q % 3), hx('#5a9a4a')); } }
        });
        // Hearth slab + Rug
        for (let x = sx0 - 1; x <= sx1 + 1; x++) for (let y = floorY - 1; y <= floorY + 1; y++) put(g0, x, y, y === floorY - 1 ? H.a[3] : y === floorY ? H.a[2] : H.a[0]);
        const rcx = fx - useSide * 4, rcy = floorY + 8, rrx = 17, rry = 5;
        if (rugK === 'Woven' || rugK === 'Persian') {
          for (let y = Math.round(rcy - rry); y <= Math.round(rcy + rry); y++) for (let x = Math.round(rcx - rrx); x <= Math.round(rcx + rrx); x++) {
            const u = Math.abs(x + 0.5 - rcx) / rrx, v = Math.abs(y + 0.5 - rcy) / rry, ring = Math.max(u, v * 0.9);
            const med = rugK === 'Persian' && (Math.abs(x - rcx) + Math.abs(y - rcy) * 2 < 6);
            put(g0, x, y, u > 0.95 ? hx('#d8c8a0') : med ? RG[3] : RG[Math.min(5, Math.floor(ring * 4 + (((x + y) & 3) === 0 && ring > 0.3 && ring < 0.7 ? 1 : 0)))]);
          }
        } else if (rugK === 'Sheepskin') {
          K.ell(g0, rcx, rcy, rrx, rry + 1, (x, y, nx, ny) => {
            const ang = Math.atan2(ny, nx), wob = 0.85 + 0.14 * Math.sin(ang * 5 + seed);
            const r = Math.hypot(nx, ny); if (r > wob) return 0;
            return RG[r > wob - 0.16 ? 0 : r > 0.55 ? 2 : 4];
          });
        } else {
          K.ell(g0, rcx, rcy, rrx, rry, (x, y, nx, ny) => RG[Math.floor(Math.hypot(nx, ny * 0.95) * 5.5) % 6]);
        }
      } else if (legCfg.id === 0) {
        // ---------- LEGENDARY 0: HEX PULSE HEARTH (Tron-like Pulse Arena) ----------
        const ls = legCfg.lSeed, V = legCfg.voidP, ACC = legCfg.acc;
        // Sleek dark obsidian-indigo void with crisp subtle hexagonal energy wall grid + receding perspective floor grid
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < floorY) {
            const qx = x / 6.0, qy = y / 5.2;
            const row = Math.floor(qy), fy_ = qy - row;
            const ox = (row & 1) ? 0.5 : 0;
            const col = Math.floor(qx + ox), fx_ = (qx + ox) - col;
            const dx = Math.abs(fx_ - 0.5), dy = Math.abs(fy_ - 0.5);
            const hexD = Math.max(dx * 1.15 + dy * 0.55, dy * 1.15);
            if (hexD > 0.49 && hexD < 0.60) {
              bg[i] = mix(V[1], FIRE[1], 0.42); // Subtle resting hex grid so shockwaves POP!
              gridMask[i] = 1;
            } else {
              bg[i] = K.hash(col, row, ls) < 0.35 ? V[0] : mix(V[0], V[1], 0.5);
            }
          } else if (y === floorY) {
            bg[i] = FIRE[3]; // Razor-sharp glowing horizon line!
            gridMask[i] = 2;
          } else {
            const dep = (y - floorY) / (n - floorY);
            const u = (x + 0.5 - fx) / (0.35 + dep * 1.45);
            const vLine = Math.abs(frac(u * 0.18) - 0.5) > 0.45;
            const hLine = y === floorY + 3 || y === floorY + 7 || y === floorY + 12;
            if (vLine || hLine) {
              bg[i] = mix(V[1], FIRE[2], vLine && hLine ? 0.72 : 0.38);
              gridMask[i] = 2;
            } else {
              bg[i] = V[0];
            }
          }
        }
        // Sleek pitch-dark obsidian monolith portal with razor-sharp 1px neon wireframe contours
        for (let y = 1; y < floorY; y++) for (let x = Math.max(0, sx0); x <= Math.min(n - 1, sx1); x++) {
          if (y < mantelY && (x < sx0 + 2 || x > sx1 - 2)) continue;
          const sideEdge = (y >= mantelY && (x === sx0 || x === sx1)) || (y < mantelY && (x === sx0 + 2 || x === sx1 - 2));
          const innerTrim = y >= mantelY + 2 && (x === sx0 + 2 || x === sx1 - 2);
          if (sideEdge) {
            bg[y * n + x] = FIRE[3];
            gridMask[y * n + x] = 3;
          } else if (innerTrim) {
            bg[y * n + x] = ACC[2];
          } else {
            bg[y * n + x] = V[0]; // Clean sleek obsidian rest area so focal fire & neon lines POP!
          }
        }
        // Arena sub-trait architectural variations (distinct upper silhouettes!)
        if (legCfg.arenaK === 'Hex Core') {
          for (let y = 2; y < mantelY - 2; y++) for (let x = useFC - 6; x <= useFC + 6; x++) {
            const dx = Math.abs(x + 0.5 - fx), dy = Math.abs(y + 0.5 - (mantelY - 6.5));
            const hd = Math.max(dx * 0.9 + dy * 0.5, dy * 1.05);
            if (hd <= 4.5) {
              bg[y * n + x] = hd > 3.6 ? FIRE[4] : hd > 2.0 ? V[0] : hd > 1.1 ? ACC[2] : FIRE[5];
              if (hd > 3.6) gridMask[y * n + x] = 3;
            }
          }
        } else if (legCfg.arenaK === 'Circuit Vault') {
          rect(g0, useFC - 3, mantelY - 8, 7, 5, V[1]);
          rect(g0, useFC - 2, mantelY - 7, 5, 3, ACC[2]);
          put(g0, useFC, mantelY - 6, FIRE[5]);
          for (const dir of [-1, 1]) {
            for (let q = 4; q <= 12; q++) {
              const cx = useFC + dir * q, cy = q < 8 ? mantelY - 6 : mantelY - 6 - (q - 7);
              if (cx >= 1 && cx < n - 1 && cy >= 1) { put(g0, cx, cy, FIRE[3]); gridMask[cy * n + cx] = 3; }
            }
          }
        } else {
          // Laser Gate: twin sleek angled hard-light wing-fins + clean telemetry visor
          for (const dir of [-1, 1]) {
            for (let q = 0; q < 7; q++) {
              const wx = Math.round(useFC + dir * (SW - 2 + q * 0.85)), wy = Math.round(mantelY - 2 - q * 1.0);
              if (wx >= 1 && wx < n - 1 && wy >= 1) {
                put(g0, wx, wy, FIRE[4]); gridMask[wy * n + wx] = 3;
                put(g0, wx - dir, wy + 1, ACC[2]);
              }
            }
          }
          rect(g0, useFC - 7, mantelY - 7, 15, 4, V[0]);
          for (let x = useFC - 6; x <= useFC + 6; x++) {
            put(g0, x, mantelY - 7, FIRE[3]); put(g0, x, mantelY - 4, FIRE[3]);
            if ((x & 1) === 0) put(g0, x, mantelY - 5, ACC[2]);
          }
        }
        // Razor-crisp hard-light mantel bar
        for (let x = sx0 - 2; x <= sx1 + 2; x++) {
          put(g0, x, mantelY - 1, FIRE[4]); put(g0, x, mantelY, V[1]); put(g0, x, mantelY + 1, ACC[2]);
        }
        // Clean obsidian firebox interior with crisp 1px glowing neon portal arch rim
        for (let y = fbTop - 1; y <= fbBot; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          if (inBox(x, y)) {
            bg[y * n + x] = y >= fbBot - 1 ? FIRE[1] : V[0];
          } else if (x >= bx0 - 1 && x <= bx1 + 1 && y >= fbTop - 1 && y <= fbBot) {
            if (inBox(x - 1, y) || inBox(x + 1, y) || inBox(x, y + 1)) {
              bg[y * n + x] = FIRE[4];
            }
          }
        }
        // Glowing hard-light holo-pad beneath cyber companion
        const rcx = fx - useSide * 4, rcy = floorY + 8;
        K.ell(g0, rcx, rcy, 15.5, 4.8, (x, y, nx, ny) => {
          const r = legCfg.compK === 'Grid Hound'
            ? Math.max(Math.abs(nx) * 0.88 + Math.abs(ny) * 0.5, Math.abs(ny))
            : legCfg.compK === 'Vector Fox'
              ? Math.max(Math.abs(nx), Math.abs(ny), (Math.abs(nx) + Math.abs(ny)) * 0.72)
              : Math.hypot(nx, ny);
          if (r > 1) return 0;
          if (r > 0.86) return FIRE[4];
          if (r > 0.62 && r < 0.70) return ACC[2];
          return V[0];
        });
      } else if (legCfg.id === 1) {
        // ---------- LEGENDARY 1: ICE PALACE ----------
        const ls = legCfg.lSeed;
        const ICE = pal('#16284c #284c7c #487cb4 #82b8e8 #c4e4fa');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < floorY) {
            const pane = ((x - useFC) % 8 === 0) ? 1 : 0;
            bg[y * n + x] = ICE[y < 6 ? 0 : pane ? 2 : 1];
          } else {
            const refl = Math.abs(x - useFC) < 12 ? 3 : 2;
            bg[y * n + x] = (y === floorY || ((x + y) % 7 === 0)) ? ICE[4] : ICE[refl];
          }
        }
        // Gothic aurora window on far side
        for (let y = wy0; y < wy1; y++) for (let x = Math.max(0, wx0); x < Math.min(n, wx1); x++) {
          const inner = x > wx0 + 1 && x < wx1 - 2 && y > wy0 + 1 && y < wy1 - 2;
          bg[y * n + x] = inner ? 0 : ICE[4];
          if (inner) emit[y * n + x] = 1;
        }
        // Sculpted ice fireplace & spires
        for (let y = 0; y < floorY - 1; y++) for (let x = Math.max(0, sx0); x <= Math.min(n - 1, sx1); x++) {
          if (y < mantelY && (x < sx0 + 2 || x > sx1 - 2)) continue;
          const fac = ((x + y) & 3) === 0;
          bg[y * n + x] = (x === sx0 || x === sx1) ? ICE[4] : ICE[fac ? 3 : 2];
        }
        // Mantel shelf + hanging icicles
        for (let x = sx0 - 2; x <= sx1 + 2; x++) {
          put(g0, x, mantelY - 1, ICE[4]); put(g0, x, mantelY, ICE[3]); put(g0, x, mantelY + 1, ICE[1]);
          if (legCfg.hallK === 'Icicle Arch' && (x % 3 === 0)) {
            const il = 2 + (Math.floor(K.hash(x, 3, ls) * 4));
            for (let k = 1; k <= il; k++) put(g0, x, mantelY + 1 + k, k === il ? ICE[4] : ICE[3]);
          }
        }
        if (legCfg.hallK === 'Crystal Spire') {
          for (const spx of [useFC - 8, useFC, useFC + 8]) {
            const sh = spx === useFC ? 9 : 6;
            for (let k = 0; k < sh; k++) { put(g0, spx, mantelY - 2 - k, ICE[4]); if (k < sh - 2) { put(g0, spx - 1, mantelY - 2 - k, ICE[3]); put(g0, spx + 1, mantelY - 2 - k, ICE[2]); } }
          }
        } else {
          // Starlight rose crystal medallion above mantel
          K.ell(g0, fx, mantelY - 6, 5.5, 5.5, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny); if (r > 1) return 0;
            return (Math.abs(nx) < 0.2 || Math.abs(ny) < 0.2 || r > 0.8) ? ICE[4] : FIRE[2];
          });
        }
        // Ice firebox
        for (let y = fbTop; y <= fbBot; y++) for (let x = bx0; x <= bx1; x++) {
          if (!inBox(x, y)) continue;
          bg[y * n + x] = y >= fbBot - 1 ? ICE[3] : ICE[(x + y) & 1 ? 0 : 1];
        }
        // Frost-fur rug
        K.ell(g0, fx - useSide * 4, floorY + 8, 16, 5, (x, y, nx, ny) => ICE[Math.hypot(nx, ny) > 0.78 ? 2 : 4]);
      } else {
        // ---------- LEGENDARY 2: COPPER ARC FORGE (Metal: Hammered Copper & Plasma) ----------
        const ls = legCfg.lSeed, M = legCfg.metal;
        const WALL = pal('#0d101c #161b2e #222942 #343e5e');
        // Deep dark forge-slate wall with machined metal seams & brushed dark-steel floor
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < floorY) {
            const seam = x % 9 === 0 || y % 9 === 0;
            const riv = (x % 9 === 2 || x % 9 === 7) && (y % 9 === 2 || y % 9 === 7);
            bg[y * n + x] = riv ? M[2] : seam ? WALL[0] : WALL[y < 10 ? 0 : 1];
          } else if (y === floorY) {
            bg[y * n + x] = M[3]; // Gleaming warm copper floor trim strip
          } else {
            const sheen = Math.abs(x - useFC) < 13 && ((x + y) & 1) === 0;
            bg[y * n + x] = sheen ? WALL[2] : ((x >> 2) + (y >> 1)) & 1 ? WALL[1] : WALL[0];
          }
        }
        // Cohesive hammered metallic copper shader: smooth metallic curvature + subtle 1-step hammered dimples!
        const hammeredCopper = (x, y, lx0, lx1) => {
          const u = (x - lx0) / Math.max(1, lx1 - lx0);
          // Cylindrical/beveled metallic sheen: warm midtone across body, bright burnished band left-of-center & right edge
          let base = (u > 0.14 && u < 0.34) || (u > 0.72 && u < 0.84) ? 3 : (u < 0.08 || u > 0.92) ? 1 : 2;
          // Subtle ordered hammered dimple relief (only +/- 1 step, never jarring jumps!)
          const gx = (x + ((y >> 1) & 1) * 2) % 4, gy = y % 3;
          if (gx === 0 && gy === 0 && base < 3) base++;
          else if (gx === 2 && gy === 2 && base > 1) base--;
          // Crisp single-pixel specular glint on select hammered crests
          if (gx === 0 && gy === 0 && base === 3 && K.hash(x >> 2, y / 3 | 0, ls) < 0.32) return M[4];
          return M[base];
        };
        // Heavy hammered copper plasma conduit pipe along far side wall
        const px = useSide < 0 ? n - 5 : 4;
        for (let y = 0; y < floorY; y++) {
          put(g0, px - 1, y, M[1]); put(g0, px, y, M[3]); put(g0, px + 1, y, M[4]); put(g0, px + 2, y, M[0]);
          if (y % 8 === 0) { rect(g0, px - 2, y, 5, 2, M[2]); put(g0, px, y, FIRE[3]); gridMask[y * n + px] = 2; }
        }
        // Monumental hammered copper forge body (tapered hood if Fluted Hood!)
        for (let y = 1; y < floorY; y++) {
          const hoodNarrow = legCfg.forgeK === 'Fluted Hood' && y < mantelY ? Math.round((mantelY - y) * 0.45) : (y < mantelY ? 2 : 0);
          const lx0 = Math.max(0, sx0 + hoodNarrow), lx1 = Math.min(n - 1, sx1 - hoodNarrow);
          for (let x = lx0; x <= lx1; x++) {
            const border = x === lx0 || x === lx1 || y === mantelY;
            const riv = (x === lx0 + 2 || x === lx1 - 2) && (y % 4 === 1);
            if (border) {
              bg[y * n + x] = x === lx0 ? M[3] : x === lx1 ? M[1] : M[0];
            } else if (riv) {
              bg[y * n + x] = M[4];
              gridMask[y * n + x] = 2;
            } else if (legCfg.forgeK === 'Fluted Hood' && y < mantelY) {
              const flute = Math.abs((x - useFC) % 3);
              bg[y * n + x] = flute === 0 ? M[4] : flute === 1 ? M[3] : M[1];
            } else {
              bg[y * n + x] = hammeredCopper(x, y, lx0, lx1);
            }
          }
        }
        // Heavy chamfered hammered-copper mantel bar: gleaming warm copper top, electric-cyan reflection on underside!
        for (let x = sx0 - 2; x <= sx1 + 2; x++) {
          put(g0, x, mantelY - 2, M[4]); put(g0, x, mantelY - 1, M[3]); put(g0, x, mantelY, M[2]); put(g0, x, mantelY + 1, M[0]);
          if (x >= bx0 - 2 && x <= bx1 + 2 && x >= 0 && x < n) gridMask[(mantelY + 1) * n + x] = 3;
        }
        // Forge sub-trait architectural variations above mantel
        if (legCfg.forgeK === 'Twin Coils') {
          for (const cx of [useFC - 8, useFC + 8]) {
            rect(g0, cx - 1, mantelY - 8, 3, 6, M[1]);
            for (let q = 0; q < 3; q++) { rect(g0, cx - 2, mantelY - 7 + q * 2, 5, 1, M[3]); put(g0, cx, mantelY - 7 + q * 2, M[4]); }
            K.ell(g0, cx + 0.5, mantelY - 9, 2.3, 2.3, (x, y, nx, ny) => (nx * nx + ny * ny > 1 ? 0 : nx + ny < -0.2 ? M[4] : M[2]));
          }
          K.ell(g0, fx, mantelY - 6, 2.8, 2.8, (x, y, nx, ny) => (nx * nx + ny * ny > 0.65 ? M[4] : FIRE[2]));
        } else if (legCfg.forgeK === 'Fluted Hood') {
          K.ell(g0, fx, mantelY - 6, 4.2, 4.2, (x, y, nx, ny) => {
            const r = nx * nx + ny * ny; if (r > 1) return 0;
            return r > 0.65 ? M[4] : r > 0.42 ? M[0] : FIRE[2];
          });
        } else {
          // Arc Conduit: clean dark recessed plasma chamber framed by a gleaming copper ring + heavy copper bus-bars!
          K.ell(g0, fx, mantelY - 6, 5.2, 4.4, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny); if (r > 1) return 0;
            return r > 0.78 ? M[4] : r > 0.62 ? M[2] : hx('#0c1224');
          });
          rect(g0, useFC - 10, mantelY - 6, 5, 2, M[3]); rect(g0, useFC + 6, mantelY - 6, 5, 2, M[3]);
          rect(g0, useFC - 10, mantelY - 6, 5, 1, M[4]); rect(g0, useFC + 6, mantelY - 6, 5, 1, M[4]);
        }
        // Gleaming beveled copper arch trim around the plasma forge chamber (inner 1px edge catches electric-cyan plasma!)
        for (let y = fbTop - 2; y <= fbBot; y++) for (let x = bx0 - 2; x <= bx1 + 2; x++) {
          if (inBox(x, y)) {
            bg[y * n + x] = y >= fbBot - 1 ? FIRE[1] : ((x + y) & 1 ? hx('#0c1224') : hx('#121a32'));
          } else if (x >= 0 && x < n) {
            const inner = inBox(x - 1, y) || inBox(x + 1, y) || inBox(x, y + 1);
            if (inner) {
              bg[y * n + x] = M[4];
              gridMask[y * n + x] = 3; // Crisp 1px electric-cyan plasma reflection right on inner copper bevel!
            } else if (x === bx0 - 2 || x === bx1 + 2 || y === fbTop - 2) {
              bg[y * n + x] = M[0]; // Deep beveled recess shadow framing the warm copper arch
            }
          }
        }
        // Hammered-copper rimmed dark forge floor dais for armored copper hound
        const rx0 = Math.round(fx - useSide * 4) - 15;
        rect(g0, rx0, floorY + 3, 30, 10, M[3]);
        rect(g0, rx0, floorY + 3, 30, 1, M[4]);
        rect(g0, rx0 + 1, floorY + 4, 28, 8, WALL[1]);
        for (let x = rx0 + 3; x <= rx0 + 26; x += 5) { put(g0, x, floorY + 4, M[4]); put(g0, x, floorY + 11, M[2]); }
      }

      // Precompute firelight weight field & 5 pre-lit room buffers
      const hTmpI = [], hTmpD = [], hTmpK = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        const dist = Math.hypot((x + 0.5 - fx) * 0.85, (y + 0.5 - fy) * (y > fy ? 1.6 : 1.05));
        if (gridMask[i]) { hTmpI.push(i); hTmpD.push(dist); hTmpK.push(gridMask[i]); }
        let w = 1 - dist / 44;
        if (y < mantelY && Math.abs(x + 0.5 - fx) >= SW) w *= 0.78;
        if (inBox(x, y)) w = Math.max(w, 1.05 - Math.abs(y - fy) * 0.03);
        wt[i] = clamp(w, 0, 1.2);
      }
      hexLen = hTmpI.length;
      hexIdx = new Int32Array(hTmpI);
      hexDist = new Float32Array(hTmpD);
      hexKind = new Uint8Array(hTmpK);
      const ambW = legCfg && legCfg.id === 1 ? 0.42 : 0.56;
      const keyM = legCfg && legCfg.id === 1 ? 1.38 : 1.45;
      const LV = [0, 0.3, 0.55, 0.78, 1].map(k => {
        const a = new Uint32Array(n * n);
        for (let i = 0; i < n * n; i++) {
          const c = bg[i];
          if (emit[i]) { a[i] = 0; continue; }
          if (legCfg && legCfg.id === 0) {
            // Tron-like: deep dark obsidian void with crisp neon wireframes & subtle glow spill
            const gm = gridMask[i];
            if (gm === 3) a[i] = mix(c, FIRE[5], k * 0.25);
            else if (gm) a[i] = mix(mix(c, amb, 0.35), addL(c, keyC, 0.32), k);
            else a[i] = mix(mix(c, amb, 0.62), addL(c, keyC, 0.14), k);
          } else if (legCfg && legCfg.id === 2) {
            // Hammered Copper & Plasma: gleaming warm copper + razor electric-cyan reflection on inner rims!
            const warm = mix(mix(c, amb, 0.42), addL(c, hx('#ffa858'), 0.12), k);
            const gm = gridMask[i];
            a[i] = gm === 3 ? mix(warm, FIRE[4], 0.35 + k * 0.48)
              : gm === 2 ? addL(warm, FIRE[3], k * 0.35)
                : warm;
          } else {
            a[i] = mix(mix(c, amb, ambW), tint(c, keyC, keyM), k);
          }
        }
        return a;
      });

      // Precompute 5-level LUTs for pet, chair, blanket so frame loop does ZERO mix/tint calls!
      const makeLegLUT = (c, isMetal) => {
        if (legCfg && legCfg.id === 0) {
          const sh = mix(c, amb, 0.35), hi = addL(c, keyC, 0.38);
          return [0, 0.3, 0.55, 0.78, 1].map(w => mix(sh, hi, w));
        }
        if (legCfg && legCfg.id === 2) {
          const sh = mix(c, amb, 0.42), hi = addL(c, isMetal ? FIRE[3] : hx('#ffaa58'), isMetal ? 0.34 : 0.16);
          return [0, 0.3, 0.55, 0.78, 1].map(w => mix(sh, hi, w));
        }
        return makeLitLUT(c, amb, keyC, keyM, ambW);
      };
      const petLut = {
        ink: legCfg && legCfg.id === 0 ? mix(amb, FIRE[2], 0.42) : makeLegLUT(DG.b[0], false)[0],
        b0: makeLegLUT(DG.b[0], false),
        b1: makeLegLUT(DG.b[1], false),
        b2: makeLegLUT(DG.b[2], false),
        b3: makeLegLUT(DG.b[3], true),
        light: makeLegLUT(DG.light, true),
        nose: DG.nose,
        p0: DG.patch ? makeLitLUT(DG.patch[0], amb, keyC, keyM, ambW) : null,
        p1: DG.patch ? makeLitLUT(DG.patch[1], amb, keyC, keyM, ambW) : null,
        p2: DG.patch ? makeLitLUT(DG.patch[2], amb, keyC, keyM, ambW) : null,
        wing: DG.wing ? makeLitLUT(DG.wing, amb, keyC, keyM, ambW) : null,
      };
      const petSpr = legCfg
        ? (legCfg.id === 0 ? (legCfg.compK === 'Synth Lynx' ? FP_CAT : legCfg.compK === 'Vector Fox' ? FP_FOX : FP_MECHDOG)
          : legCfg.id === 1 ? (legCfg.guardK === 'Snowy Owl' ? FP_OWL : legCfg.guardK === 'Frost Fox' ? FP_FOX : FP_DOG)
            : FP_MECHDOG)
        : (DG.kind === 'cat' ? FP_CAT : DG.kind === 'fox' ? FP_FOX : FP_DOG);

      const CW = legCfg ? (legCfg.id === 0 ? legCfg.voidP : legCfg.id === 1 ? pal('#2a4878 #4a76b0 #82b4e6 #c8e8ff') : legCfg.metal.slice(0, 4)) : FP_CHAIR;
      const cwLut = CW.map((c, idx) => makeLegLUT(c, idx >= 2));
      const chairRim = legCfg && legCfg.id === 0 ? FIRE[4] : legCfg && legCfg.id === 2 ? mix(legCfg.metal[4], FIRE[4], 0.45) : cwLut[3][4];
      const chairInk = legCfg && legCfg.id === 0 ? mix(amb, FIRE[2], 0.55) : makeLegLUT(hx('#1a0e10'), false)[1];
      const legBL = legCfg && legCfg.id === 0
        ? { a: [legCfg.voidP[0], legCfg.voidP[1], legCfg.voidP[2]], s: FIRE[3], t: legCfg.acc[2] }
        : legCfg && legCfg.id === 2
          ? { a: [hx('#101424'), hx('#1a2238'), hx('#283452')], s: legCfg.metal[3], t: FIRE[3] }
          : BL;
      const blA1 = makeLegLUT(legBL.a[1], false);
      const blA2 = makeLegLUT(legBL.a[2], false);
      const blS = makeLegLUT(legBL.s, true);
      const blT = makeLegLUT(legBL.t, true);
      const blMix = makeLegLUT(mix(legBL.a[1], legBL.a[2], 0.5), false);

      // Re-center flames on useFC
      const tongues = tonguesBase.map((tg, k) => ({
        b: fx - 6.5 + k * 2.6 + (tg.b - (FC + 0.5 - 6.5 + k * 2.6)),
        w: tg.w, h: tg.h, f: tg.f, p: tg.p,
      }));
      const LOGS = [[fx - 7, 32, fx + 6, 32, 3], [fx - 5, 30.5, fx + 7, 31, 3]];
      const TOP = [[fx - 5, 28, fx + 5, 26, 3], [fx - 6, 29, fx + 4.5, 28.5, 3]];
      const cX = useSide < 0 ? 12 : n - 13, cY = 47.5, cf = -useSide, CS = 0.92;
      const dogX = Math.round(fx - useSide * dogXOff), dogY = floorY + 8, dogF = -useSide;
      const chairL = K.layer(n), CL = { n, d: chairL.d };
      const rowsBuf = new Float32Array(24);
      const fireCol = FIRE;

      // Interactive state (deterministic, zero R() calls)
      const taps = [];       // { t, x, y, kind }
      let dragEnergy = 0, dragX = fx, dragY = fy, dragHold = 0, tapSeq = 0;

      // Fast pre-baked pet pixel list so pet renders in ~0.02 ms!
      const petCells = [];
      K.blit({ n: petSpr.w, d: new Uint32Array(petSpr.w * petSpr.h) }, petSpr, 0, 0, (ch, q, r) => {
        if (!ch || ch === 46) return 0;
        const sq = dogF > 0 ? q : petSpr.w - 1 - q;
        const patchHit = petLut.p0 && (ch === 50 || ch === 51 || ch === 52) && K.hash((sq + 2) >> 2, (r + 1) / 3 | 0, spotSeed) < 0.35;
        petCells.push(q, r, ch, patchHit ? 1 : 0, sq);
        return 0;
      }, false);

      // Fast crackling plasma arc / hard-light ribbon helper (zero heap allocation!)
      const drawArc = (x0, y0, x1, y1, jit, s0, cCore, cGlow) => {
        const segs = 6;
        let px = x0, py = y0;
        const dx = x1 - x0, dy = y1 - y0, len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len, ny = dx / len;
        for (let k = 1; k <= segs; k++) {
          const u = k / segs;
          const offA = k < segs ? (K.hash(k, s0, seed) - 0.5) * 2 * jit * Math.sin(u * Math.PI) : 0;
          const qx = x0 + dx * u + nx * offA, qy = y0 + dy * u + ny * offA;
          if (cGlow) {
            X.line(g, Math.round(px), Math.round(py + 1), Math.round(qx), Math.round(qy + 1), cGlow);
          }
          X.line(g, Math.round(px), Math.round(py), Math.round(qx), Math.round(qy), cCore);
          px = qx; py = qy;
        }
      };

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          if (taps.length >= 32) taps.shift();
          const tx = tp.x * n, ty = tp.y * n;
          const kind = Math.hypot(tx - dogX, ty - dogY) < 11 ? 'pet' : Math.hypot(tx - cX, ty - (cY - 11)) < 11 ? 'chair' : 'fire';
          taps.push({ t, x: tx, y: ty, kind, id: ++tapSeq });
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          dragX = g.input.x * n; dragY = g.input.y * n;
          dragEnergy = Math.min(1, dragEnergy + dt * 5.5);
          dragHold += dt;
        } else {
          dragEnergy = Math.max(0, dragEnergy - dt * 1.4);
        }

        // Scheduled log slips + tap events
        const k1 = Math.floor((t - off) / P0);
        let lastFire = -99, lastPet = -99, lastChair = -99, nEv = Math.max(0, k1 + 1);
        for (let k = Math.max(0, k1 - 1); k <= k1; k++) {
          const e = off + k * P0 + K.hash(k, 1, seed) * 2;
          if (e <= t && e > lastFire) lastFire = e;
        }
        for (let i = 0; i < taps.length; i++) {
          const tp = taps[i];
          if (tp.t > t) continue;
          if (tp.kind === 'pet') { if (tp.t > lastPet) lastPet = tp.t; }
          else if (tp.kind === 'chair') { if (tp.t > lastChair) lastChair = tp.t; }
          else { nEv++; if (tp.t > lastFire) lastFire = tp.t; }
        }
        const since = t - lastFire, sincePet = t - lastPet, sinceChair = t - lastChair;
        const flare = (since < 3 ? Math.exp(-since * 1.6) : 0) + dragEnergy * 0.7;
        const F = 1 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13.1 + 1) + 0.05 * Math.sin(t * 2.3) + 0.22 * flare;
        const F46 = F * 4.6;

        // 1. Room background lit in 5 stepped rings
        for (let i = 0; i < n * n; i++) {
          let lv = (wt[i] * F46 - 0.2) | 0;
          if (lv < 0) lv = 0; else if (lv > 4) lv = 4;
          d[i] = LV[lv][i];
        }

        // 2. Window weather (Standard or Ice Palace Aurora)
        if (showWin) {
          const isIce = legCfg && legCfg.id === 1;
          const stormFlash = !isIce && nightK === 'Rainstorm' && frac(t * 0.17 + seed * 0.01) > 0.96;
          for (let y = wy0 + 2; y < wy1 - 2; y++) {
            const v = (y - wy0) / (wy1 - wy0);
            for (let x = Math.max(0, wx0 + 2); x < Math.min(n, wx1 - 2); x++) {
              const i = y * n + x; if (!emit[i]) continue;
              if (isIce || nightK === 'Aurora') {
                const wave = Math.sin(x * 0.55 + t * 1.6 + y * 0.18) + Math.cos(y * 0.35 - t * 1.1);
                d[i] = wave > 0.85 ? hx('#62dca8') : wave > 0.25 ? hx('#5c66c8') : hx('#121a40');
              } else if (stormFlash) {
                d[i] = hx('#98a8d4');
              } else if (nightK === 'Starlit') {
                d[i] = mix(hx('#101638'), hx('#243060'), v);
              } else if (nightK === 'Rainstorm') {
                d[i] = mix(hx('#14182e'), hx('#262e4a'), v);
              } else {
                d[i] = y > wy1 - 5 ? hx('#a8b4d0') : y > wy1 - 6 ? hx('#7a88b0') : mix(hx('#1e2448'), hx('#2e3866'), v);
              }
            }
          }
          if (!isIce && nightK === 'Starlit') {
            const mx = Math.max(1, Math.min(n - 2, wx0 + 3));
            if (emit[(wy0 + 4) * n + mx]) { d[(wy0 + 4) * n + mx] = hx('#eef0d0'); d[(wy0 + 5) * n + mx] = hx('#eef0d0'); }
            for (let k = 0; k < 6; k++) {
              const sx = wx0 + 2 + ((k * 3 + seed) % 3), sy = wy0 + 3 + ((k * 4 + seed) % 16);
              if (sx >= 0 && sx < n && emit[sy * n + sx] && Math.sin(t * 3 + k * 2) > -0.2) d[sy * n + sx] = hx('#dce6ff');
            }
          } else if (!isIce && nightK === 'Rainstorm') {
            for (let k = 0; k < 10; k++) {
              const [a, b, sp] = flakes[k];
              const rx = Math.round(wx0 + 2 + frac(a - t * 0.25) * 3), ry = Math.round(wy0 + 2 + frac(b + t * 0.55 * sp) * (wy1 - wy0 - 5));
              if (rx >= 0 && rx < n && emit[ry * n + rx]) { d[ry * n + rx] = hx('#90a8d4'); if (ry + 1 < wy1 - 2 && emit[(ry + 1) * n + rx]) d[(ry + 1) * n + rx] = hx('#6a80aa'); }
            }
          } else {
            for (let k = 0; k < flakes.length; k++) {
              const [a, b, sp, ph] = flakes[k];
              const sx = Math.round(wx0 + 2 + frac(a + 0.12 * Math.sin(t * 0.8 + ph * 6)) * 3);
              const sy = Math.round(wy0 + 2 + frac(b + t * 0.05 * sp) * (wy1 - wy0 - 6));
              if (sx >= 0 && sx < n && emit[sy * n + sx]) d[sy * n + sx] = hx('#e4ecff');
            }
          }
        }

        // Hex Pulse Hearth: expanding neon shockwaves across hex wall & perspective floor + smooth trailing light arcs!
        if (legCfg && legCfg.id === 0) {
          const ACC = legCfg.acc, f4 = FIRE[4], f5 = FIRE[5], a2 = ACC[2];
          const wave1 = frac(t * 0.42) * 44;
          const wave2 = frac(t * 0.42 + 0.5) * 44;
          const tapWave = since >= 0 && since < 1.4 ? since * 34 : -99;
          for (let idx = 0; idx < hexLen; idx++) {
            const cd = hexDist[idx], ck = hexKind[idx];
            if (ck === 3) continue;
            const d1 = cd > wave1 ? cd - wave1 : wave1 - cd;
            if (d1 < 2.1) { d[hexIdx[idx]] = d1 < 0.95 ? f5 : f4; continue; }
            const d2 = cd > wave2 ? cd - wave2 : wave2 - cd;
            if (d2 < 1.5) { d[hexIdx[idx]] = a2; continue; }
            if (tapWave > 0) {
              const dtW = cd > tapWave ? cd - tapWave : tapWave - cd;
              if (dtW < 2.2) d[hexIdx[idx]] = dtW < 1.0 ? f5 : a2;
            }
          }
          // Clean smooth trailing neon light arcs curving symmetrically along outer arena space
          for (const dir of [-1, 1]) {
            const ph = frac(t * 0.62 + (dir > 0 ? 0.5 : 0));
            let lx = -1, ly = -1;
            for (let q = 0; q < 6; q++) {
              const u = ph - q * 0.035;
              if (u <= 0.08 || u >= 0.95) continue;
              const ax = Math.round(fx + dir * (SW + 1 + Math.sin(u * Math.PI) * 5));
              const ay = Math.round(floorY - 3 - u * (floorY - 6));
              if (ax >= 0 && ax < n && ay >= 1 && ay < floorY) {
                const col = q === 0 ? f5 : q < 3 ? f4 : a2;
                if (lx >= 0) X.line(g, lx, ly, ax, ay, col);
                else d[ay * n + ax] = col;
                lx = ax; ly = ay;
              }
            }
          }
          // Floor perspective pulse bar sweeping toward viewer
          const pyBar = floorY + 1 + Math.floor(frac(t * 0.55) * (n - floorY - 2));
          const rowO = pyBar * n;
          for (let x = 0; x < n; x++) if (gridMask[rowO + x] === 2) d[rowO + x] = f4;
        }

        // Copper Arc Forge: live crackling electric-cyan plasma arcs & dynamic copper specular reflections!
        if (legCfg && legCfg.id === 2) {
          const tick = Math.floor(t * 14);
          const surge = flare > 0.2 ? 1 : 0;
          const glintR = 12 + 10 * Math.sin(t * 6.5) + flare * 16;
          const f3 = FIRE[3], f4 = FIRE[4];
          for (let idx = 0; idx < hexLen; idx++) {
            const ck = hexKind[idx], ci = hexIdx[idx];
            if (ck === 3 && ((tick + ci) % 5 === 0 || surge)) d[ci] = f4;
            else if (ck === 2) {
              const cd = hexDist[idx], dd = cd > glintR ? cd - glintR : glintR - cd;
              if (dd < 2.2) d[ci] = f3;
            }
          }
          // Upper forge plasma discharges matching Forge sub-trait!
          if (legCfg.forgeK === 'Twin Coils') {
            drawArc(useFC - 8, mantelY - 9, useFC + 8, mantelY - 9, 2.8 + flare * 2.4, tick, FIRE[5], FIRE[3]);
            if (surge || (tick & 3) === 0) drawArc(useFC - 8, mantelY - 9, fx, mantelY - 6, 1.8, tick + 7, FIRE[4], 0);
          } else if (legCfg.forgeK === 'Fluted Hood') {
            // Live spinning electric plasma filaments inside hood core
            const ca = t * 5.2;
            const px1 = fx + Math.cos(ca) * 2.4, py1 = mantelY - 6 + Math.sin(ca) * 2.4;
            const px2 = fx - Math.cos(ca) * 2.4, py2 = mantelY - 6 - Math.sin(ca) * 2.4;
            drawArc(px1, py1, px2, py2, 1.6, tick, FIRE[5], FIRE[3]);
            put(g, Math.round(fx), mantelY - 6, FIRE[5]);
          } else {
            // Arc Conduit: pulsing cyan plasma discharge inside the copper containment ring
            const ca = t * 4.4;
            drawArc(fx - 3, mantelY - 6, fx + 3, mantelY - 6, 2.0 + flare * 1.5, tick, FIRE[5], FIRE[3]);
            const ox = Math.round(fx + Math.cos(ca) * 3.8), oy = Math.round(mantelY - 6 + Math.sin(ca) * 3.2);
            put(g, ox, oy, FIRE[5]); put(g, Math.round(fx - Math.cos(ca) * 3.8), Math.round(mantelY - 6 - Math.sin(ca) * 3.2), FIRE[4]);
          }
          // Side conduit plasma pulse bead zipping down the copper pipe
          const px = useSide < 0 ? n - 5 : 4;
          const beadY = Math.floor(frac(t * 0.9) * (floorY - 2));
          put(g, px, beadY, FIRE[5]); put(g, px, Math.max(0, beadY - 1), FIRE[3]);
        }

        // Lit mantel candle flames (in Solstice or when candles exist)
        if (!legCfg) {
          const mt = mantelY - 3;
          const slots = [useFC, useFC - SW + 3, useFC + SW - 3, useFC + Math.round(SW / 2) * -useSide];
          for (let k = 0; k < items.length; k++) {
            if (items[k] !== 'candle') continue;
            const cx = slots[k]; if (cx === undefined) continue;
            const flk = Math.sin(t * 9 + k * 2) > 0 ? 0 : 1;
            put(g, cx, mt - 10, FIRE[4 + flk]);
            if (flare > 0.2) put(g, cx, mt - 11, FIRE[5]);
          }
        }

        // 3. Ember bed glowing under logs
        const ex0 = Math.round(fx - 8), ex1 = Math.round(fx + 8);
        for (let x = ex0; x <= ex1; x++) for (let y = 33; y <= 34; y++) {
          const h = K.hash(x, y, seed), p = 0.5 + 0.5 * Math.sin(t * (1 + h * 2) + h * 20);
          const ci = clamp((p * 2.5 + (y === 33 ? 1 : 0) + flare * 1.2) | 0, 0, 4);
          put(g, x, y, fireCol[ci]);
        }

        // 4. Flames (optimized: zero Math.pow, zero per-row array allocation, bends toward drag pointer!)
        const bend = dragEnergy * clamp((dragX - fx) * 0.22, -3.2, 3.2);
        const drawFire = (front) => {
          const base = front ? 32 : 31;
          for (let y = fbTop + 1; y <= base; y++) {
            let rc = 0;
            for (let k = 0; k < tongues.length; k++) {
              if (front && (k & 1)) continue;
              const tg = tongues[k];
              const hh = (front ? 0.48 : 1) * tg.h * (0.72 + 0.18 * Math.sin(t * tg.f + tg.p) + 0.1 * Math.sin(t * tg.f * 2.3 + tg.p * 2) + 0.4 * flare);
              const v = (base - y + 0.5) / hh;
              if (v < 0 || v > 1) continue;
              const u = 1 - v, pw = Math.sqrt(u * Math.sqrt(u));
              rowsBuf[rc++] = tg.b + (Math.sin(t * 2.1 + tg.p + y * 0.35) * 1.4 + bend) * v * v;
              rowsBuf[rc++] = tg.w * pw * (v < 0.15 ? 0.75 + v * 1.6 : 1);
              rowsBuf[rc++] = 1 - v * 0.85;
            }
            if (!rc) continue;
            const rowOff = y * n;
            for (let x = bx0 + 1; x < bx1; x++) {
              let best = 0;
              for (let q = 0; q < rc; q += 3) {
                const dx = Math.abs(x + 0.5 - rowsBuf[q]), hw = rowsBuf[q + 1];
                if (dx > hw) continue;
                const s = rowsBuf[q + 2] - dx / hw * 0.35;
                if (s > best) best = s;
              }
              if (best > 0) d[rowOff + x] = fireCol[best > 0.7 ? 5 : best > 0.52 ? 4 : best > 0.32 ? 3 : best > 0.15 ? 2 : 1];
            }
          }
        };
        drawFire(false);

        // 5. Logs (hard-light prism rails in Hex Pulse Hearth, ice crystals in Ice Palace, forged copper electrodes in Copper Arc Forge)
        const logPal = legCfg && legCfg.id === 1 ? pal('#1c3c6a #366ca8 #6ca8de #b4e4ff')
          : legCfg && legCfg.id === 0 ? [legCfg.voidP[0], legCfg.voidP[1], FIRE[2], FIRE[4]]
            : legCfg && legCfg.id === 2 ? [legCfg.metal[0], legCfg.metal[1], legCfg.metal[3], legCfg.metal[4]]
              : FP_LOG;
        const drawLog = (x0, y0, x1, y1, w) => {
          K.thick(g, x0, y0, x1, y1, w, logPal[1]);
          K.thick(g, x0, y0 - 1, x1, y1 - 1, 1, logPal[2]);
          K.thick(g, x0, y0 + 1, x1, y1 + 1, 1, logPal[0]);
          for (let q = 0; q < 5; q++) { const u = K.hash(q, Math.round(x0), seed), px = Math.round(x0 + (x1 - x0) * u), py = Math.round(y0 + (y1 - y0) * u); if (Math.sin(t * 2 + q * 2) > -0.3) put(g, px, py, fireCol[2 + (Math.sin(t * 3 + q) > 0.6 ? 1 : 0)]); }
          put(g, x0, y0, logPal[3]); put(g, x1, y1, logPal[3]);
        };
        drawLog(...LOGS[0]); drawLog(...LOGS[1]);
        const pose = nEv & 1, slip = ease(since / 0.35), from = TOP[pose ^ 1], to = TOP[pose];
        const tl0 = nEv === 0 ? TOP[0][0] : from[0] + (to[0] - from[0]) * slip;
        const tl1 = nEv === 0 ? TOP[0][1] : from[1] + (to[1] - from[1]) * slip;
        const tl2 = nEv === 0 ? TOP[0][2] : from[2] + (to[2] - from[2]) * slip;
        const tl3 = nEv === 0 ? TOP[0][3] : from[3] + (to[3] - from[3]) * slip;
        drawLog(tl0, tl1, tl2, tl3, 3);
        drawFire(true);

        // Live firebox plasma arcs for Copper Arc Forge & hard-light arc ribbon for Hex Pulse Hearth
        if (legCfg && legCfg.id === 2) {
          const tick = Math.floor(t * 15);
          drawArc(bx0 + 2, 31, bx1 - 2, 24 + (tick % 3), 2.4 + flare * 2.2, tick + 3, FIRE[5], FIRE[3]);
          if (flare > 0.15 || (tick & 1) === 0) drawArc(bx0 + 3, 25, bx1 - 3, 32, 2.0, tick + 19, FIRE[4], 0);
        } else if (legCfg && legCfg.id === 0 && flare > 0.12) {
          const tick = Math.floor(t * 14);
          drawArc(bx0 + 2, 30, bx1 - 2, 23, 2.2, tick + 5, FIRE[5], legCfg.acc[2]);
        }

        // Fire poker (or energy lance in Hex Pulse Hearth / copper arc rod in Copper Arc Forge) jabbing in right after a fire tap!
        if (since >= 0 && since < 0.7 && taps.length && taps[taps.length - 1].kind === 'fire') {
          const jab = Math.sin(since / 0.7 * Math.PI);
          const px0 = fx + useSide * (12 - jab * 9), py0 = 33 - jab * 2;
          const rodC = legCfg && legCfg.id === 0 ? FIRE[4] : legCfg && legCfg.id === 2 ? legCfg.metal[4] : hx('#b89a68');
          X.line(g, Math.round(px0), Math.round(py0), Math.round(px0 + useSide * 9), Math.round(py0 + 5), rodC);
          put(g, Math.round(px0), Math.round(py0), fireCol[5]);
        }

        // 6. Sparks (ambient + log-slip shower + tap bursts + drag bellows stream!)
        const spark = (x, y, age, free) => {
          const rx = Math.round(x), ry = Math.round(y);
          if (!free && !inBox(rx, ry)) return;
          const c = age < 0.3 ? fireCol[5] : age < 0.6 ? fireCol[4] : fireCol[3];
          put(g, rx, ry, c);
          if (ry + 1 < n && (free || inBox(rx, ry + 1))) put(g, rx, ry + 1, fireCol[1]);
        };
        const sk1 = Math.floor(t / 0.42);
        for (let k = sk1 - 4; k <= sk1; k++) {
          const t0 = k * 0.42 + K.hash(k, 2, seed) * 0.35, a = (t - t0) / 1.4;
          if (a < 0 || a > 1 || K.hash(k, 3, seed) < 0.3) continue;
          spark(fx - 5 + K.hash(k, 4, seed) * 10 + Math.sin(t * 5 + k) * 0.8 + bend * a * 2, 28 - a * 14, a, false);
        }
        // Burst on recent slips/taps
        for (let i = Math.max(0, taps.length - 5); i < taps.length; i++) {
          const tp = taps[i], age = t - tp.t;
          if (age < 0 || age > 1.8) continue;
          const ox = tp.kind === 'fire' ? fx : tp.x, oy = tp.kind === 'fire' ? 28 : tp.y;
          const cnt = tp.kind === 'fire' ? 14 : 8;
          for (let q = 0; q < cnt; q++) {
            const h = K.hash(q, tp.id * 17, seed), vx = (K.hash(q, 7, tp.id * 17) - 0.5) * 16, vy = 8 + h * 11, a = age / (0.9 + h * 0.7);
            if (a > 1) continue;
            spark(ox + vx * age, oy - vy * age + 4 * age * age, a, true);
          }
        }
        if (since >= 0 && since < 1.6) {
          for (let q = 0; q < 10; q++) {
            const h = K.hash(q, Math.round(lastFire * 10), seed), vy = 9 + h * 10, vx = (K.hash(q, 7, Math.round(lastFire * 10)) - 0.5) * 12, a = since / (0.9 + h * 0.6);
            if (a <= 1) spark(fx + vx * since, 28 - vy * since + 3 * since * since, a, false);
          }
          for (let q = 0; q < 2; q++) {
            const h = K.hash(q, 9, Math.round(lastFire * 10)), dir = q ? 1 : -1, tt = Math.min(since, 0.6);
            const x = fx + dir * (3 + h * 4) * tt / 0.6 * 2, y = 31 - 10 * tt + 22 * tt * tt;
            if (since < 0.6) put(g, x, y, fireCol[5]); else put(g, fx + dir * (3 + h * 4) * 2, floorY - 1 + q, fireCol[since < 1.1 ? 3 : 1]);
          }
        }
        // Drag bellows ember stream (or live crackling plasma grounding bolt / neon light ribbon!)
        if (dragEnergy > 0.05) {
          if (legCfg && (legCfg.id === 0 || legCfg.id === 2)) {
            drawArc(fx, fy - 2, dragX, dragY, 2.8, Math.floor(t * 16), FIRE[5], legCfg.id === 0 ? legCfg.acc[2] : FIRE[3]);
          }
          for (let q = 0; q < 10; q++) {
            const a = frac(t * 2.2 + q * 0.1), ang = K.hash(q, Math.floor(t * 6), seed) * TAU;
            const px = fx + (dragX - fx) * a + Math.cos(ang) * 2.5 * a;
            const py = fy - 2 + (dragY - fy) * a - a * 5 + Math.sin(ang) * 1.5;
            put(g, Math.round(px), Math.round(py), fireCol[a < 0.35 ? 5 : a < 0.7 ? 4 : 3]);
          }
        }

        // 7. Grate / energy emitter rail
        if (legCfg && legCfg.id === 0) {
          rect(g, bx0 + 1, 34, bx1 - bx0 - 1, 1, FIRE[4]);
          for (const ax of [Math.round(fx - 7), Math.round(fx + 6)]) { rect(g, ax, 31, 2, 4, legCfg.voidP[1]); put(g, ax, 31, FIRE[5]); put(g, ax + 1, 32, legCfg.acc[2]); }
        } else if (legCfg && legCfg.id === 2) {
          rect(g, bx0 + 1, 34, bx1 - bx0 - 1, 1, legCfg.metal[3]);
          rect(g, bx0 + 2, 33, bx1 - bx0 - 3, 1, legCfg.metal[1]);
          for (const ax of [Math.round(fx - 7), Math.round(fx + 6)]) { rect(g, ax, 30, 2, 5, legCfg.metal[2]); rect(g, ax, 29, 2, 1, legCfg.metal[4]); put(g, ax + 1, 30, FIRE[4]); }
        } else {
          rect(g, bx0 + 2, 34, bx1 - bx0 - 3, 1, FP_IRON[1]);
          for (const ax of [Math.round(fx - 6), Math.round(fx + 5)]) { rect(g, ax, 30, 2, 5, FP_IRON[0]); rect(g, ax, 29, 2, 1, FP_IRON[2]); put(g, ax + 1, 30, fireCol[2]); }
        }

        // 8. Companion (pre-baked pixel list + LUTs = blazing fast!)
        const br = 0.5 + 0.5 * Math.sin(t * 1.7), petWake = sincePet >= 0 && sincePet < 2.2;
        const thump = (since >= 0 && since < 1.2 && Math.sin(since * 14) > 0) || (petWake && Math.sin(sincePet * 18) > 0);
        const x0p = dogX - (petSpr.w >> 1), y0p = Math.round(dogY - (petSpr.h >> 1) - 1), up = br > 0.5;
        for (let idx = 0; idx < petCells.length; idx += 5) {
          const q = petCells[idx], r = petCells[idx + 1], ch = petCells[idx + 2], pHit = petCells[idx + 3], sq = petCells[idx + 4];
          const x = x0p + (dogF > 0 ? q : petSpr.w - 1 - q), y = y0p + r;
          if (x < 0 || x >= n || y < 0 || y >= n) continue;
          let lv = (wt[y * n + x] * F46 - 0.2) | 0;
          if (lv < 2) lv = 2; else if (lv > 4) lv = 4;
          let col;
          if (ch === 111) col = petLut.ink;                               // 'o'
          else if (ch === 107) col = petWake ? fireCol[5] : (legCfg && legCfg.pet.eye ? legCfg.pet.eye : petLut.ink); // 'k' eye
          else if (ch === 110) col = petLut.nose;                         // 'n'
          else if (ch === 119 && petLut.wing) col = petLut.wing[lv];      // 'w'
          else if (pHit) col = ch === 50 ? petLut.p0[lv] : ch === 51 ? petLut.p1[lv] : petLut.p2[lv];
          else if (ch === 52 || (up && r === 0)) col = petLut.b3[lv < 4 ? lv + 1 : 4]; // '4'
          else if (ch === 51 || ch === 116) col = petLut.b2[lv];          // '3', 't'
          else if (ch === 50) col = petLut.b1[lv];                        // '2'
          else if (ch === 104) col = petLut.b0[lv];                       // 'h'
          else if (ch === 101) col = petLut.p1 ? petLut.p1[lv] : petLut.b0[lv]; // 'e'
          else col = petLut.light[lv];                                    // 'm', 'p'
          d[y * n + x] = col;
        }
        if (up) for (let q = 10; q <= 13; q++) put(g, x0p + (dogF > 0 ? q : petSpr.w - 1 - q), y0p - 1, petLut.ink);
        if (thump) for (let q = 18; q <= 21; q++) put(g, x0p + (dogF > 0 ? q : petSpr.w - 1 - q), y0p + petSpr.h - 2, petLut.b2[3]);
        // Happy pet heart on wake or neon telemetry ping in Hex Pulse Hearth!
        if (petWake || (legCfg && legCfg.id === 0 && frac(t * 0.32) < 0.35)) {
          const pa = petWake ? sincePet / 2.2 : frac(t * 0.32) / 0.35;
          const hx_ = Math.round(dogX - dogF * 6 + Math.sin(t * 5) * 1.2), hy_ = Math.round(y0p - 2 - pa * 8);
          if (petWake) {
            put(g, hx_ - 1, hy_, fireCol[4]); put(g, hx_ + 1, hy_, fireCol[4]); put(g, hx_, hy_ + 1, fireCol[4]);
          } else {
            put(g, hx_, hy_ - 1, FIRE[4]); put(g, hx_ - 1, hy_, legCfg.acc[2]); put(g, hx_ + 1, hy_, legCfg.acc[2]); put(g, hx_, hy_ + 1, FIRE[4]);
          }
        }
        // Soft shadow under companion
        const syP = Math.round(dogY + 4);
        if (syP < n) for (let x = Math.max(0, dogX - 10); x <= Math.min(n - 1, dogX + 10); x++) if (d[syP * n + x] !== petLut.ink) d[syP * n + x] = mix(d[syP * n + x], amb, 0.45);

        // 9. Rocking chair & blanket (using LUTs, boosted swing on tap!)
        const push = sinceChair >= 0 && sinceChair < 3.5 ? Math.exp(-sinceChair * 0.85) * 0.16 : 0;
        const ang = (0.085 + push) * Math.sin(t * (1.5 + push * 6)), ca = Math.cos(ang), sa = Math.sin(ang);
        const W = (lx, ly) => { lx *= CS; ly *= CS; const rx = lx * cf; return [cX + (rx * ca - ly * sa * cf) - ang * 7 * cf, cY + (rx * sa * cf + ly * ca)]; };
        const ln = (ax, ay, bx, by, w, ci) => { const [x0, y0] = W(ax, ay), [x1, y1] = W(bx, by); K.thick(CL, x0, y0, x1, y1, w, ci); };
        for (let q = -8; q < 7; q++) ln(q, -((q + 0.5) * (q + 0.5)) / 36, q + 1, -((q + 1.5) * (q + 1.5)) / 36, 2, 2);
        ln(3.5, -1.2, 3.8, -9.5, 2, 2); ln(-3.8, -1.2, -4.2, -9.5, 2, 2);
        ln(-5.2, -9.5, 5.2, -9.5, 2, 3);
        ln(-4.5, -9.5, -7.8, -24.5, 2, 2);
        ln(-5.8, -16.5, 4.6, -15.5, 2, 3); ln(4.2, -15.5, 4, -10, 1, 2);
        const cxMin = Math.max(0, cX - 15), cxMax = Math.min(n - 1, cX + 15);
        for (let y = 14; y < n; y++) for (let x = cxMin; x <= cxMax; x++) {
          const i = y * n + x, ci = chairL.d[i]; if (!ci) continue;
          let lv = (wt[i] * F46 - 0.2) | 0; if (lv < 2) lv = 2; else if (lv > 4) lv = 4;
          const face = x + cf < 0 || x + cf >= n || !chairL.d[i + cf];
          chairL.d[i] = face ? chairRim : cwLut[ci][lv];
        }
        commitBox(g, chairL, chairInk, cxMin, 14, cxMax, n - 1);
        // Blanket throw (uses same chairL scratch layer now empty)
        const seatPts = [[-5, -10.5], [4.8, -10.5], [4.8, -12.5], [-4.6, -12.5]].map(p => W(...p)).flat();
        X.poly(CL, seatPts, (x, y) => { let lv = (wt[y * n + x] * F46 - 0.2) | 0; return blA2[lv < 2 ? 2 : lv > 4 ? 4 : lv]; });
        const thrPts = [[-4.6, -25], [-11, -25], [-11.4, -14], [-9.8, -13], [-8.2, -14.2], [-6.6, -13.6], [-4.4, -15.6]].map(p => W(...p)).flat();
        X.poly(CL, thrPts, (x, y) => {
          const dx = x + 0.5 - cX, dy = y + 0.5 - cY, lx = (dx * ca + dy * sa * cf) * cf / CS, ly = (-dx * sa * cf + dy * ca) / CS;
          const s = Math.floor(lx * 0.5 + 40) % 3, v = Math.floor(ly * 0.5 + 40) % 3;
          let lv = (wt[y * n + x] * F46 - 0.2) | 0; if (lx < -9) lv--;
          lv = lv < 1 ? 1 : lv > 4 ? 4 : lv;
          if (s === 0 && v === 0) return blT[lv];
          if (s === 0 || v === 0) return blS[lv];
          return lx > -6.4 ? blMix[lv] : blA1[lv];
        });
        for (let q = 0; q < 4; q++) { const [x, y] = W(-11 + q * 1.6, -13 - (q === 1 ? 0.8 : 0)); put(CL, x, y + 1, blT[2]); }
        commitBox(g, chairL, chairInk, cxMin, 14, cxMax, n - 1);

        // Rare Find (Standard prints only): Tier 1 Brass Kettle / Tier 2 Hearth Sprite
        if (!legCfg && rf.tier === 1) {
          // Gleaming brass kettle resting on the hearth corner with gentle rising steam
          const kx = clamp(useFC + useSide * (FW + 2), 4, n - 5), ky = floorY - 2;
          const kDk = 0xff162e58, kMd = 0xff2868b0, kHi = 0xff5ca8e8, kSp = 0xffaef2ff, kInk = 0xff101420;
          rect(g, kx - 2, ky - 2, 5, 3, kMd);
          rect(g, kx - 1, ky - 3, 3, 1, kHi);
          put(g, kx, ky - 4, kSp);
          put(g, kx - 1, ky - 2, kHi); put(g, kx - 1, ky - 1, kSp);
          put(g, kx + 2, ky - 1, kDk);
          put(g, kx - 3, ky - 2, kMd); put(g, kx - 3, ky - 3, kHi); // spout
          put(g, kx + 3, ky - 2, kDk); put(g, kx + 3, ky - 1, kDk); // handle
          for (let q = -2; q <= 2; q++) put(g, kx + q, ky + 1, kInk);
          // Rising steam wisps from kettle spout
          for (let q = 0; q < 3; q++) {
            const ph = frac(t * 0.55 + q * 0.33);
            const sx = Math.round(kx - 3 + Math.sin(t * 2.5 + q * 2) * 0.8);
            const sy = Math.round(ky - 4 - ph * 6);
            if (sy >= 0 && sx >= 0 && sx < n) put(g, sx, sy, ph < 0.5 ? 0xfff4f0e8 : 0xffccb8a8);
          }
        } else if (!legCfg && rf.tier === 2) {
          // Animated Hearth Sprite bouncing cheerfully along the mantel shelf, trailing warm sparks!
          const spX = clamp(Math.round(useFC + Math.sin(t * 1.15) * (SW - 4)), 4, n - 5);
          const hop = Math.abs(Math.sin(t * 4.4)) * 2.6;
          const spY = Math.round(mantelY - 5 - hop);
          const blink = Math.sin(t * 1.9) > -0.88;
          const flick = (Math.floor(t * 9) & 1);
          // Flame tuft crown
          put(g, spX, spY - 3 - flick, fireCol[5]);
          put(g, spX - 1, spY - 2, fireCol[3]); put(g, spX, spY - 2, fireCol[4]); put(g, spX + 1, spY - 2, fireCol[3]);
          // Glowing ember body
          rect(g, spX - 2, spY - 1, 5, 3, fireCol[2]);
          rect(g, spX - 1, spY - 1, 3, 2, fireCol[4]);
          put(g, spX - 1, spY + 2, fireCol[1]); put(g, spX + 1, spY + 2, fireCol[1]);
          // Expressive eyes
          if (blink) { put(g, spX - 1, spY, 0xff1c1014); put(g, spX + 1, spY, 0xff1c1014); }
          // Trailing tiny gold sparkles
          const trX = clamp(spX - Math.sign(Math.cos(t * 1.15)) * 3, 1, n - 2);
          put(g, trX, spY + 1 - flick, fireCol[4]);
          put(g, clamp(trX + (flick ? 1 : -1), 1, n - 2), spY - 1, fireCol[3]);
        }
      };
    },
  });

  // =========================================================================================================
  // 2. BEDSIDE RADIO
  // Light (Standard): warm amber-white dial in center + warm bedside lamp or candle pooling down onto the table;
  // surrounding room sinks into deep night hues. Dial is brightest, lamp shade one step under.
  // =========================================================================================================
  const BR_LAMP = hx('#ffb866');
  const BR_WALLS = {
    Navy: pal('#121a2c #1a2040 #262a54 #383670'), Plum: pal('#1e1428 #2a1c38 #382648 #4a345c'),
    Teal: pal('#10201e #182e2e #223e3e #30524e'), Slate: pal('#181a22 #22262e #2e333e #3e4452'),
    Dawn: pal('#241c38 #3e284e #663c5e #9a5c6c'),
  };
  const BR_WOODS = {
    Walnut: pal('#1e100c #3a2014 #5e381e #84552e #a8753e'), Oak: pal('#2a180c #4e3018 #7a5028 #a8783c #cca058'),
    Cherry: pal('#220c0c #44181a #6e2a22 #964234 #b8624a'), Cream: pal('#3a3026 #6e6050 #a89880 #d4c4a4 #ece0c4'),
    'Mint Enamel': pal('#1a3030 #2e5450 #4c827a #7cb4a8 #b4dcd2'),
  };
  const BR_DIAL = pal('#6a3a10 #c8781e #ffb040 #ffdc8a #fff6d8');
  const BR_CLOTH = {
    Walnut: pal('#2a1a10 #4a3220 #6a4a2e'), Oak: pal('#3a2414 #5e4026 #7e5a36'),
    Cherry: pal('#2a1410 #4a281e #6a3c2a'), Cream: pal('#4a3418 #7a5a2e #9a7a44'),
    'Mint Enamel': pal('#283834 #4a625a #789488'),
  };
  const BR_TABLE = pal('#120c0c #24161a #3a2420 #54362a #74503a');
  const BR_NOTES = [K.spr(['..##', '..#.', '..#.', '###.', '##..']), K.spr(['.####', '.#..#', '.#..#', '##.##', '#..#.']), K.spr(['.##', '.#.', '.#.', '##.', '##.'])];
  const BR_GLASS = { rim: hx('#a8b8d0'), edge: hx('#6a7c98'), water: pal('#1e2c4a #2e4468 #4a6a90'), hi: hx('#e8f0ff') };

  add({
    name: 'Bedside Radio', countTraits: ["Wood","Prop","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap the radio to hop stations, tap the lamp to toggle its light, or hold and drag across the dial to tune by hand and lock onto clear signals.',
    recipe: 'A wooden or enamel valve radio on a bedside table late at night, its dial glowing while notes rise from the speaker and water shivers in the glass beside it. Tap to change station or switch the lamp; drag across the dial to tune manually.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Bedside Radio', ['Pirate Broadcast', 'Crystal Receiver', 'Astral Signal']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always consumed identically)
      const caseK = chooseU(g, mixU(seed, 47), 'Arched', [['Arched', 30], ['Box', 26], ['Tall', 20], ['Console', 14], ['Bakelite', 10]]);
      const woodK = chooseU(g, mixU(seed, 22), 'Walnut', [['Walnut', 32], ['Oak', 22], ['Cherry', 22], ['Cream', 14], ['Mint Enamel', 10]]);
      const nightK = chooseU(g, mixU(seed, 29), 'Midnight', [['Midnight', 34], ['Moonlit', 24], ['Rainy', 20], ['Candlelit', 12], ['Dawn', 10]]);
      const wallK = choose(g, R, 'Navy', [['Navy', 34], ['Plum', 24], ['Teal', 22], ['Slate', 20]]);
      const lampK = choose(g, R, 'Low', [['Low', 44], ['Banker', 22], ['Candle', 18], ['Off', 16]]);
      const propK = chooseU(g, mixU(seed, 53), 'Books', [['Books', 28], ['Clock', 26], ['Teacup', 26], ['Glasses', 20]]);
      const ls = g.home ? 1 : R.sign();
      const TY = g.home ? 40 : R.int(39, 41);
      const rxJitter = g.home ? 23 : R.int(21, 23);
      const st0 = g.home ? 0.35 : R.range(0.15, 0.85), tempo = g.home ? 0.75 : R.range(0.6, 1.05);

      // ---------- LEGENDARY RENDERERS ----------
      if (leg) {
        const LR = leg.R, lSeed = LR.int(1, 99999);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        let taps = [], dragTune = -1, dragX = 25, dragY = 25, dragAct = 0, tapSeq = 0;

        if (leg.id === 0) {
          // ===== LEGENDARY 0: PIRATE BROADCAST =====
          const hullK = wpick(LR, [['Naval Slate', 36], ['Brass Cabin', 34], ['Crimson Steel', 30]]);
          const sigK = wpick(LR, [['Phosphor Teal', 36], ['Amber Morse', 34], ['Signal Red', 30]]);
          const seaK = wpick(LR, [['Lighthouse', 36], ['Squall', 34], ['Star Buoy', 30]]);
          T(g, 'Hull', hullK); T(g, 'Signal', sigK); T(g, 'Sea', seaK);
          const HULL = hullK === 'Brass Cabin' ? pal('#1c1410 #3a2a1a #6a4c28 #9c743c #cfa658')
            : hullK === 'Crimson Steel' ? pal('#1c1016 #3c1820 #66242c #92383e #be5a5a')
              : pal('#101620 #1e2838 #324258 #4e627e #768ca8');
          const SIG = sigK === 'Phosphor Teal' ? pal('#0e3230 #1c6a5c #32aa8a #72e0bc #ccf8e8')
            : sigK === 'Signal Red' ? pal('#3a1014 #841e22 #cc342e #f47258 #ffd0b8')
              : pal('#4a280c #9e5614 #e89422 #ffd064 #fff4c8');
          // Cabin steel wall + rivets + desk
          for (let y = 0; y < TY; y++) for (let x = 0; x < n; x++) {
            const seam = y % 10 === 0 || x % 14 === 0;
            bg[y * n + x] = seam ? HULL[0] : HULL[y < 8 ? 1 : 2];
          }
          // Porthole window on upper right
          const pcx = 39, pcy = 12, pr = 8.5;
          K.ell(g0, pcx, pcy, pr + 2, pr + 2, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny); if (r > 1) return 0;
            const ang = Math.atan2(ny, nx);
            return r > 0.8 ? (Math.sin(ang * 8) > 0.7 ? HULL[4] : HULL[3]) : hx('#0e1830');
          });
          // Heavy cabin desk
          for (let y = TY; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === TY ? HULL[3] : y === TY + 1 ? HULL[2] : HULL[1];
          // Bolted shortwave transceiver casing
          const rx0 = 5, rx1 = 35, ry0 = 19, ry1 = TY - 1;
          rect(g0, rx0, ry0, rx1 - rx0 + 1, ry1 - ry0 + 1, HULL[2]);
          rect(g0, rx0, ry0, rx1 - rx0 + 1, 1, HULL[4]);
          rect(g0, rx0, ry1, rx1 - rx0 + 1, 1, HULL[0]);
          rect(g0, rx0 + 1, ry0 + 1, rx1 - rx0 - 1, ry1 - ry0 - 1, HULL[1]);
          // Corner bolts & whip antenna base
          for (const [bx, by] of [[rx0 + 2, ry0 + 2], [rx1 - 2, ry0 + 2], [rx0 + 2, ry1 - 2], [rx1 - 2, ry1 - 2]]) put(g0, bx, by, HULL[4]);
          rect(g0, 9, 5, 1, ry0 - 5, HULL[4]); put(g0, 9, 4, SIG[4]);
          // Speaker vent grille (left side of transceiver)
          for (let y = ry0 + 4; y <= ry1 - 6; y += 2) rect(g0, rx0 + 3, y, 8, 1, HULL[0]);
          // Coiled mic beside transceiver
          rect(g0, 39, TY - 6, 6, 6, HULL[0]); rect(g0, 40, TY - 5, 4, 4, HULL[3]);
          put(g0, 41, TY - 4, SIG[3]);
          // Oscilloscope screen recess
          rect(g0, 16, ry0 + 3, 17, 10, SIG[0]);
          // Toggle switches & knobs
          for (let k = 0; k < 4; k++) rect(g0, rx0 + 4 + k * 4, ry1 - 4, 2, 2, HULL[4]);
          const stInit = 0.25 + LR() * 0.5;

          return (t, dt) => {
            for (const tp of g.input.taps()) { if (taps.length >= 24) taps.shift(); taps.push({ t, x: tp.x * n, y: tp.y * n, id: ++tapSeq }); }
            const dragging = g.input.down && g.input.inside;
            if (dragging) { dragTune = clamp((g.input.x * n - 16) / 17, 0.05, 0.95); dragAct = 1; }
            else dragAct = Math.max(0, dragAct - dt * 1.5);
            let pos = stInit, burst = 0;
            for (let k = 0; k < taps.length; k++) {
              const a = t - taps[k].t; if (a < 0) continue;
              const to = 0.12 + K.hash(k, 5, lSeed) * 0.76;
              pos = a < 0.8 ? pos + (to - pos) * ease(a / 0.8) : to;
              if (a < 1.5) burst = Math.max(burst, 1 - a / 1.5);
            }
            if (dragTune >= 0 && dragAct > 0.01) pos = pos * (1 - dragAct) + dragTune * dragAct;
            d.set(bg);

            // Live porthole sea & lighthouse/squall/buoy
            const flash = seaK === 'Squall' && frac(t * 0.35 + lSeed * 0.01) > 0.9;
            const beamAng = (t * 1.1) % TAU;
            for (let y = Math.floor(pcy - pr); y <= Math.ceil(pcy + pr); y++) for (let x = Math.floor(pcx - pr); x <= Math.ceil(pcx + pr); x++) {
              const dx = x + 0.5 - pcx, dy = y + 0.5 - pcy;
              if (dx * dx + dy * dy > (pr - 0.5) * (pr - 0.5)) continue;
              const waveY = pcy + 2.5 + Math.sin(x * 0.5 + t * 2.8) * 1.1;
              let c = y > waveY ? hx('#142a48') : (flash ? hx('#8ea4d0') : hx('#101a34'));
              if (y > waveY && y < waveY + 1.2) c = hx('#426a96');
              if (seaK === 'Lighthouse' && y < waveY) {
                const bx = pcx + Math.sin(beamAng) * 5;
                if (Math.abs((x - bx) - (y - (pcy - 4)) * Math.sin(beamAng) * 0.5) < 1.6) c = hx('#ffe8a0');
              } else if (seaK === 'Star Buoy' && Math.hypot(x - (pcx - 1), y - (pcy + 1)) < 1.4 && Math.sin(t * 4) > 0) {
                c = SIG[4];
              }
              d[y * n + x] = c;
            }

            // Live Oscilloscope waveform (responds to pos, drag, and tap bursts!)
            const freq = 0.35 + pos * 0.85, amp = 2.6 + burst * 1.8 + dragAct * 1.2;
            for (let x = 17; x < 32; x++) {
              const wy = Math.round(ry0 + 7.5 + Math.sin(x * freq + t * (5 + pos * 6)) * amp * Math.sin((x - 17) / 14 * Math.PI));
              put(g, x, wy, SIG[4]);
              if (wy > ry0 + 3) put(g, x, wy - 1, SIG[2]);
            }
            // Frequency indicator bar below scope
            const nx = Math.round(17 + pos * 14);
            rect(g, 17, ry1 - 3, 15, 2, SIG[0]);
            put(g, nx, ry1 - 3, SIG[4]); put(g, nx, ry1 - 2, SIG[3]);
            // Glowing antenna signal arcs & Morse dots/dashes rising!
            const pulse = frac(t * (1.2 + burst) + pos);
            for (let ring = 0; ring < 3; ring++) {
              const r = 2 + frac(pulse + ring * 0.33) * 11;
              const col = r < 6 ? SIG[4] : r < 9 ? SIG[3] : SIG[2];
              for (let a = -1.2; a <= 1.2; a += 0.35) {
                const ax = Math.round(9 + Math.cos(a - Math.PI / 2) * r), ay = Math.round(4 + Math.sin(a - Math.PI / 2) * r * 0.65);
                if (ax >= 1 && ax < 28 && ay >= 1 && ay < 18) d[ay * n + ax] = col;
              }
            }
            // Morse stream floating right from antenna
            for (let k = 0; k < 5; k++) {
              const age = frac(t * 0.45 + k * 0.2), mx = Math.round(11 + age * 18), my = Math.round(12 - age * 8 + Math.sin(t * 3 + k) * 1.2);
              const dash = K.hash(k, Math.floor(t * 0.45 + k * 0.2), lSeed) > 0.45;
              if (mx < 29 && my > 1) { put(g, mx, my, SIG[4]); if (dash) put(g, mx + 1, my, SIG[3]); }
            }
          };
        } else if (leg.id === 1) {
          // ===== LEGENDARY 1: CRYSTAL RECEIVER =====
          const tubeK = wpick(LR, [['Amber Valves', 38], ['Cobalt Cathode', 32], ['Rose Quartz', 30]]);
          const frameK = wpick(LR, [['Gilded Filigree', 38], ['Silver Deco', 32], ['Emerald Glass', 30]]);
          const backK = wpick(LR, [['Rose Window', 36], ['Sunburst Mosaic', 34], ['Velvet Curtain', 30]]);
          T(g, 'Tubes', tubeK); T(g, 'Frame', frameK); T(g, 'Backdrop', backK);
          const TUBE = tubeK === 'Cobalt Cathode' ? pal('#142458 #244ea8 #4c90ec #96ccff #eef8ff')
            : tubeK === 'Rose Quartz' ? pal('#3c1434 #822468 #cc4a9a #f692cc #ffe8f6')
              : pal('#4a200c #9e4814 #e88824 #ffd068 #fff6d4');
          const FRM = frameK === 'Silver Deco' ? pal('#283044 #52607c #889ab8 #c4d4ec #eef4ff')
            : frameK === 'Emerald Glass' ? pal('#102c28 #1c5448 #328870 #62bc9e #aee4ce')
              : pal('#34220e #6c481c #a87830 #deb454 #fae092');
          const MARB = pal('#22202c #464252 #787286 #b0aab8 #dcd6e2');

          // Stained-glass or velvet backdrop
          for (let y = 0; y < TY; y++) for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - 25, dy = y + 0.5 - 16, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (backK === 'Rose Window') {
              const lead = Math.abs(r - 14) < 0.7 || Math.abs(r - 22) < 0.7 || Math.abs(Math.sin(a * 6)) < 0.08;
              const seg = (Math.floor((a + Math.PI) / TAU * 12) + (r > 14 ? 1 : 0)) % 3;
              bg[y * n + x] = lead ? hx('#12101e') : seg === 0 ? hx('#261c46') : seg === 1 ? hx('#3a204a') : hx('#1e3054');
            } else if (backK === 'Sunburst Mosaic') {
              const ray = (Math.floor((a + Math.PI) / TAU * 16) & 1);
              bg[y * n + x] = r < 18 ? (ray ? hx('#2e2648') : hx('#42345e')) : (ray ? hx('#1a1632') : hx('#282244'));
            } else {
              const fold = Math.sin(x * 0.65) > 0.15;
              bg[y * n + x] = fold ? hx('#301628') : hx('#1c0e1c');
            }
          }
          // Luminous halo behind the crystal cathedral arch
          K.glow(g0, 25, 25, 22, TUBE[2], 3, 0.42);
          // Marble vanity table
          for (let y = TY; y < n; y++) for (let x = 0; x < n; x++) {
            const vein = Math.sin(x * 0.25 + y * 0.6 + lSeed) > 0.82;
            bg[y * n + x] = y === TY ? MARB[4] : vein ? MARB[1] : MARB[y === TY + 1 ? 3 : 2];
          }
          // Open crystal cathedral frame (arches framing 4 glowing glass vacuum tubes!)
          const rx0 = 10, rx1 = 40, ry0 = 12, ry1 = TY - 1, rcx = 25, rrad = 15, rcy = ry0 + 13;
          const inArch = (x, y) => {
            if (x < rx0 || x > rx1 || y < ry0 || y > ry1) return false;
            if (y < rcy) { const dx = x + 0.5 - rcx, dy = y + 0.5 - rcy; return dx * dx + dy * dy <= rrad * rrad; }
            return true;
          };
          for (let y = ry0; y <= ry1; y++) for (let x = rx0; x <= rx1; x++) {
            if (!inArch(x, y)) continue;
            const border = !inArch(x - 1, y) || !inArch(x + 1, y) || !inArch(x, y - 1) || !inArch(x - 2, y) || !inArch(x + 2, y) || !inArch(x, y - 2);
            if (border || y >= ry1 - 5) bg[y * n + x] = (y === ry1 - 5 || y === ry0) ? FRM[4] : (y >= ry1 - 4 ? FRM[2] : FRM[3]);
            else bg[y * n + x] = hx('#141226'); // recessed dark glass interior behind tubes
          }
          // Crystal decanter beside it
          rect(g0, 42, TY - 7, 5, 7, MARB[3]); rect(g0, 43, TY - 9, 3, 2, MARB[4]); rect(g0, 43, TY - 6, 3, 5, TUBE[2]);
          const tubeXs = [16, 22, 28, 34];

          return (t, dt) => {
            for (const tp of g.input.taps()) { if (taps.length >= 24) taps.shift(); taps.push({ t, x: tp.x * n, y: tp.y * n, id: ++tapSeq }); }
            const dragging = g.input.down && g.input.inside;
            if (dragging) { dragX = g.input.x * n; dragAct = 1; }
            else dragAct = Math.max(0, dragAct - dt * 1.5);
            d.set(bg);

            // 4 live glowing vacuum tubes!
            for (let k = 0; k < 4; k++) {
              const tx = tubeXs[k], th = (k === 1 || k === 2) ? 14 : 11, ty1 = ry1 - 6, ty0 = ty1 - th;
              let boost = 0;
              if (dragAct > 0.05 && Math.abs(dragX - tx) < 4.5) boost += dragAct * 1.2;
              for (let i = Math.max(0, taps.length - 6); i < taps.length; i++) {
                const a = t - taps[i].t; if (a >= 0 && a < 1.8) boost += (1 - a / 1.8) * (Math.abs(taps[i].x - tx) < 8 ? 1.4 : 0.6);
              }
              const glow = 0.55 + 0.45 * Math.sin(t * (3.2 + k * 0.7) + k) + boost;
              // Tube glass bulb
              for (let y = ty0; y <= ty1; y++) for (let x = tx - 2; x <= tx + 2; x++) {
                if (y === ty0 && (x === tx - 2 || x === tx + 2)) continue;
                const edge = x === tx - 2 || x === tx + 2 || y === ty0;
                const core = x === tx && y > ty0 + 2 && y < ty1 - 1;
                d[y * n + x] = core ? TUBE[glow > 0.9 ? 4 : 3] : edge ? MARB[4] : TUBE[glow > 1.1 ? 3 : glow > 0.65 ? 2 : 1];
              }
              // Brass socket
              rect(g, tx - 2, ty1, 5, 2, FRM[3]);
              // Luminous harmonic notes & sparkles rising from active tubes
              const age = frac(t * 0.48 + k * 0.25);
              const sy = Math.round(ry0 - 2 - age * 12);
              const sx = Math.round(tx + Math.sin(t * 2.2 + k * 2) * 2.0);
              if (sy > 0 && sy < ry0) {
                K.blit(g, BR_NOTES[k % 3], sx - 1, sy, () => (age < 0.5 ? TUBE[4] : TUBE[3]));
              }
            }
            // Illuminated dial strip along base
            const pos = dragAct > 0.1 ? clamp((dragX - 14) / 22, 0.05, 0.95) : (0.5 + 0.35 * Math.sin(t * 0.55 + lSeed));
            rect(g, 14, ry1 - 3, 22, 2, TUBE[3]);
            put(g, Math.round(14 + pos * 21), ry1 - 3, hx('#c02820'));
            put(g, Math.round(14 + pos * 21), ry1 - 2, hx('#c02820'));
          };
        } else {
          // ===== LEGENDARY 2: ASTRAL SIGNAL =====
          const cosK = wpick(LR, [['Violet Nebula', 38], ['Teal Aurora', 32], ['Golden Eclipse', 30]]);
          const orrK = wpick(LR, [['Ringed Saturn', 38], ['Twin Moons', 32], ['Comet Core', 30]]);
          const chK = wpick(LR, [['Obsidian Gold', 38], ['Ivory Pearl', 32], ['Starlight Indigo', 30]]);
          T(g, 'Cosmos', cosK); T(g, 'Orrery', orrK); T(g, 'Chassis', chK);
          const SKY = cosK === 'Teal Aurora' ? pal('#0a1428 #122848 #1c4c68 #348496 #7ad4cc')
            : cosK === 'Golden Eclipse' ? pal('#120c20 #2a1834 #5c2a3a #a8543a #f0a84c')
              : pal('#0c0a20 #1e1640 #3e2668 #6e4298 #b87ee0');
          const CH = chK === 'Ivory Pearl' ? pal('#4c4a58 #868292 #bab6c4 #e0dce8 #f8f6fc')
            : chK === 'Starlight Indigo' ? pal('#121630 #222a54 #384680 #5c70b4 #94ace4')
              : pal('#14121e #262234 #3e384e #c2963e #f4d67c');
          const GOLD = pal('#6e4814 #b48024 #e8b848 #ffe48a #fff8d4');
          // Cosmic nebula sky
          for (let y = 0; y < TY; y++) for (let x = 0; x < n; x++) {
            const neb = Math.sin(x * 0.14 + y * 0.18 + lSeed) + Math.cos(x * 0.09 - y * 0.22);
            const idx = clamp(Math.floor((neb + 2) * 1.15), 0, 4);
            bg[y * n + x] = SKY[idx];
          }
          // Stars
          for (let k = 0; k < 30; k++) {
            const sx = Math.floor(K.hash(k, 1, lSeed) * n), sy = Math.floor(K.hash(k, 2, lSeed) * (TY - 4));
            bg[sy * n + sx] = k % 4 === 0 ? GOLD[4] : hx('#dce6ff');
          }
          // Sky planet or eclipse top-right
          K.ell(g0, 40, 10, 5.5, 5.5, (x, y, nx, ny) => (nx * nx + ny * ny > 1 ? 0 : cosK === 'Golden Eclipse' ? (nx * nx + ny * ny > 0.72 ? GOLD[3] : SKY[0]) : SKY[ny < 0 ? 4 : 2]));
          // Balcony marble/stone sill
          for (let y = TY; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === TY ? CH[4] : y === TY + 1 ? CH[3] : CH[1];
          // Celestial domed astral radio
          const rx0 = 11, rx1 = 39, ry0 = 15, ry1 = TY - 1, rcx = 25, rcy = 27;
          K.ell(g0, rcx, rcy, 14, 13, (x, y, nx, ny) => {
            if (y > ry1) return 0;
            const r = Math.hypot(nx, ny); if (r > 1) return 0;
            return r > 0.88 ? GOLD[2] : r > 0.78 ? CH[3] : CH[2];
          });
          rect(g0, rx0 + 1, ry1 - 4, rx1 - rx0 - 1, 5, CH[1]);
          rect(g0, rx0 + 1, ry1 - 4, rx1 - rx0 - 1, 1, GOLD[2]);
          // Brass radio tuning knobs & tiny glowing pilot jewel on base
          for (const kx of [rx0 + 4, rx1 - 4]) { rect(g0, kx - 1, ry1 - 3, 3, 2, GOLD[3]); put(g0, kx, ry1 - 3, GOLD[4]); }
          put(g0, rcx, ry1 - 2, SKY[4]);
          // Deep-space circular orrery dial window in center
          K.ell(g0, rcx, rcy - 1, 9.2, 9.2, (x, y, nx, ny) => (nx * nx + ny * ny > 0.85 ? GOLD[3] : SKY[0]));

          return (t, dt) => {
            for (const tp of g.input.taps()) { if (taps.length >= 24) taps.shift(); taps.push({ t, x: tp.x * n, y: tp.y * n, id: ++tapSeq }); }
            const dragging = g.input.down && g.input.inside;
            if (dragging) { dragX = g.input.x * n; dragY = g.input.y * n; dragAct = 1; }
            else dragAct = Math.max(0, dragAct - dt * 1.4);
            d.set(bg);

            // Tap pulsar ring + shooting star
            let pulseBoost = 0;
            for (let i = Math.max(0, taps.length - 4); i < taps.length; i++) {
              const a = t - taps[i].t; if (a < 0 || a > 2.0) continue;
              pulseBoost = Math.max(pulseBoost, 1 - a / 2.0);
              const pr = 9 + a * 12;
              for (let q = 0; q < 20; q++) {
                const ang = q / 20 * TAU;
                put(g, Math.round(rcx + Math.cos(ang) * pr), Math.round(rcy - 1 + Math.sin(ang) * pr), a < 0.7 ? GOLD[4] : SKY[4]);
              }
              // Shooting star across top
              const ssx = Math.round(4 + a * 34), ssy = Math.round(4 + a * 6);
              if (ssx < n && ssy < 20) { put(g, ssx, ssy, GOLD[4]); put(g, ssx - 1, ssy, GOLD[2]); put(g, ssx - 2, ssy, SKY[4]); }
            }

            // Animated orrery inside the circular dial
            const spin = t * (0.9 + pulseBoost * 2.5) + dragAct * ((dragX - 25) * 0.12);
            // Orbit rings
            for (let q = 0; q < 18; q++) {
              const a = q / 18 * TAU;
              put(g, Math.round(rcx + Math.cos(a) * 6.5), Math.round(rcy - 1 + Math.sin(a) * 6.5), GOLD[1]);
            }
            if (orrK === 'Ringed Saturn') {
              K.ell(g, rcx, rcy - 1, 3.2, 3.2, GOLD[3]);
              for (let q = -6; q <= 6; q++) {
                const rx = Math.round(rcx + q * Math.cos(0.4 + Math.sin(spin) * 0.3));
                const ry = Math.round(rcy - 1 + q * Math.sin(0.4 + Math.sin(spin) * 0.3) * 0.5);
                put(g, rx, ry, GOLD[4]);
              }
            } else if (orrK === 'Twin Moons') {
              const m1x = Math.round(rcx + Math.cos(spin) * 5.2), m1y = Math.round(rcy - 1 + Math.sin(spin) * 5.2);
              const m2x = Math.round(rcx - Math.cos(spin * 1.4) * 3.8), m2y = Math.round(rcy - 1 - Math.sin(spin * 1.4) * 3.8);
              put(g, rcx, rcy - 1, GOLD[4]);
              K.ell(g, m1x, m1y, 1.8, 1.8, SKY[4]);
              K.ell(g, m2x, m2y, 1.5, 1.5, GOLD[3]);
            } else {
              // Comet Core
              K.ell(g, rcx, rcy - 1, 2.2, 2.2, GOLD[4]);
              for (let q = 0; q < 6; q++) {
                const a = spin - q * 0.25;
                put(g, Math.round(rcx + Math.cos(a) * 5.5), Math.round(rcy - 1 + Math.sin(a) * 5.5), GOLD[Math.max(1, 4 - (q >> 1))]);
              }
            }
            // Rising constellation glyphs & stardust above the astral radio
            for (let k = 0; k < 6; k++) {
              const age = frac(t * 0.32 + k * 0.167);
              const gx = Math.round(rcx + (K.hash(k, 3, lSeed) - 0.5) * 16 + Math.sin(t * 2 + k) * 2 + dragAct * (dragX - rcx) * 0.25);
              const gy = Math.round(14 - age * 13);
              if (gy >= 1 && gx >= 2 && gx < n - 2) {
                const c = age < 0.5 ? GOLD[4] : SKY[4];
                put(g, gx, gy, c);
                if (k & 1) { put(g, gx - 1, gy, GOLD[2]); put(g, gx + 1, gy, GOLD[2]); put(g, gx, gy - 1, GOLD[2]); put(g, gx, gy + 1, GOLD[2]); }
              }
            }
          };
        }
      }

      // ---------- STANDARD BEDSIDE RADIO ----------
      const rf = rareOf(g, 'Bedside Radio', 'Gold Vinyl', 'Night Moth');
      T(g, 'Radio', caseK); T(g, 'Wood', woodK); T(g, 'Night', nightK); T(g, 'Lamp', lampK); T(g, 'Prop', propK);
      T(g, 'Rare Find', rf.label);
      const WL = nightK === 'Dawn' ? BR_WALLS.Dawn : BR_WALLS[wallK];
      const WD = BR_WOODS[woodK], CLOTH = BR_CLOTH[woodK];
      const RW = caseK === 'Box' ? 32 : caseK === 'Tall' ? 22 : caseK === 'Console' ? 33 : caseK === 'Bakelite' ? 28 : 26;
      const RH = caseK === 'Box' ? 22 : caseK === 'Tall' ? 31 : caseK === 'Console' ? 23 : caseK === 'Bakelite' ? 24 : 28;
      const RX = rxJitter - (RW >= 32 ? 1 : 0), rx0 = RX - (RW >> 1), rx1 = rx0 + RW - 1, ry1 = TY - 1, ry0 = ry1 - RH + 1;
      const archR = RW / 2, archCY = ry0 + archR, RC = rx0 + RW / 2;
      const inCase = (x, y) => {
        if (x < rx0 || x > rx1 || y < ry0 || y > ry1) return false;
        if (caseK === 'Arched' && y < archCY) { const dx = x + 0.5 - RC, dy = y + 0.5 - archCY; return dx * dx + dy * dy <= archR * archR; }
        if (caseK === 'Bakelite') {
          const c = 5, cx = x < rx0 + c ? rx0 + c : x > rx1 - c ? rx1 - c : x, cy = y < ry0 + c ? ry0 + c : y;
          return Math.hypot(x - cx, y - cy) <= c + 0.3;
        }
        if (caseK !== 'Arched') { const c = 3, cx = x < rx0 + c ? rx0 + c : x > rx1 - c ? rx1 - c : x, cy = y < ry0 + c ? ry0 + c : y; return Math.hypot(x - cx, y - cy) <= c + 0.3; }
        return true;
      };

      const lampX = n - 5, shadeY0 = TY - 24, shadeY1 = TY - 15;
      const showWin = nightK === 'Moonlit' || nightK === 'Rainy' || nightK === 'Dawn';
      const w0 = 1, w1 = Math.min(rx0 - 2, 13);

      // Build TWO precomputed static backgrounds: lampOn & lampOff so tapping the lamp toggles instantaneously!
      const buildBg = (isOn) => {
        const buf = new Uint32Array(n * n), gg = { n, d: buf };
        const lampGlowCol = lampK === 'Banker' ? hx('#82d896') : BR_LAMP;
        for (let y = 0; y < TY; y++) for (let x = 0; x < n; x++) {
          let v = 1 + (y > 6 ? 0 : -1);
          if (isOn) {
            const dd = Math.hypot((x + 0.5 - lampX) * 0.8, y + 0.5 - shadeY1);
            v += dd < 9 ? 2 : dd < 16 ? 1 : 0;
            if (y > shadeY1 && Math.abs(x + 0.5 - lampX) < (y - shadeY1) * 0.55 + 4) v += 1;
          }
          buf[y * n + x] = v > 3 ? mix(WL[3], lampGlowCol, 0.18 * (v - 3)) : WL[clamp(v, 0, 3)];
        }
        K.glow(gg, RX + 0.5, ry0 + RH * 0.62, RW * 0.95, mix(BR_DIAL[2], WL[3], 0.5), 3, 0.35);
        if (showWin && w1 - w0 > 5) {
          for (let y = 2; y < 20; y++) for (let x = w0; x <= w1; x++) {
            const skyA = nightK === 'Dawn' ? hx('#462c52') : hx('#1a2450');
            const skyB = nightK === 'Dawn' ? hx('#d47c64') : hx('#2a3a6a');
            buf[y * n + x] = (x === w0 || x === w1 || y === 2 || y === 19 || x === ((w0 + w1) >> 1)) ? WL[3] : mix(skyA, skyB, (y - 2) / 18);
          }
          if (nightK === 'Moonlit') {
            const mcx = (w0 + w1) * 0.5;
            K.ell(gg, mcx, 7.5, 2.2, 2.2, hx('#e2e6f6'));
            K.ell(gg, mcx + 0.9, 7.0, 1.6, 1.6, hx('#1c2856'));
          }
        }
        // Bed headboard, pillow, quilt
        const bw = Math.min(8, rx0 - 2);
        if (bw > 2) {
          for (let y = TY - 20; y < n; y++) for (let x = 0; x < bw; x++) buf[y * n + x] = x === bw - 1 ? BR_TABLE[1] : x === bw - 2 && y > TY - 19 ? BR_TABLE[3] : BR_TABLE[2];
          rect(gg, 0, TY - 21, bw, 1, BR_TABLE[3]);
          K.ell(gg, -2, TY - 7, bw + 2, 4.2, (x, y, nx, ny) => (ny < -0.4 ? hx('#9aa2c0') : nx > 0.6 ? hx('#5a6286') : hx('#7880a4')));
          rect(gg, 0, TY - 3, bw - 1, n, hx('#3a4a7a'));
          for (let y = TY - 3; y < n; y++) for (let x = 0; x < bw - 1; x++) if (((x + y) >> 1) % 3 === 0) buf[y * n + x] = hx('#4a5c90');
          rect(gg, 0, TY - 3, bw - 1, 1, hx('#5a6ca0'));
        }
        // Bedside table
        for (let y = TY; y < n; y++) for (let x = Math.max(0, bw); x < n; x++) {
          let c = y === TY ? BR_TABLE[4] : y === TY + 1 ? BR_TABLE[3] : y === TY + 2 ? BR_TABLE[1] : BR_TABLE[2];
          if (y > TY + 3 && y < TY + 9 && x > 11 && x < n - 3) c = y === TY + 4 ? BR_TABLE[1] : x === 12 || x === n - 4 ? BR_TABLE[1] : BR_TABLE[3];
          if (isOn && y <= TY + 1) { const u = Math.abs(x + 0.5 - lampX); if (u < 11) c = mix(c, lampGlowCol, u < 6 ? 0.35 : 0.2); }
          buf[y * n + x] = c;
        }
        rect(gg, Math.round((12 + n - 4) / 2) - 1, TY + 6, 3, 1, hx('#c8a060'));
        // Radio case
        for (let y = ry0; y <= ry1; y++) for (let x = rx0; x <= rx1; x++) {
          if (!inCase(x, y)) continue;
          const edge = !inCase(x - 1, y) || !inCase(x + 1, y) || !inCase(x, y - 1);
          const grain = K.hash(Math.round(x * 0.7 + Math.sin(y * 0.4 + x) * 0.8), 1, seed) < 0.25;
          let c = WD[grain ? 2 : 3];
          if (Math.abs(x + 0.5 - RC) > RW / 2 - 3) c = WD[2];
          if (caseK === 'Bakelite' && (y === ry0 + 3 || y === ry0 + 5)) c = WD[4]; // deco speed-fins
          if (edge) c = !inCase(x, y - 1) ? WD[4] : WD[1];
          if (y === ry1) c = WD[0];
          buf[y * n + x] = c;
        }
        if (isOn) for (let y = ry0; y <= ry1; y++) for (let x = rx1; x >= rx0; x--) if (inCase(x, y)) { buf[y * n + x] = mix(WD[4], lampGlowCol, 0.4); break; }
        rect(gg, rx0 + 2, ry1 + 1, 3, 1, WD[0]); rect(gg, rx1 - 4, ry1 + 1, 3, 1, WD[0]);
        // Lamp or Candle on side
        if (lampK === 'Candle' || nightK === 'Candlelit') {
          rect(gg, lampX - 2, TY - 2, 5, 2, hx('#8a6230')); rect(gg, lampX - 1, TY - 10, 3, 8, hx('#e8e0cc'));
          put(gg, lampX, TY - 11, hx('#2a201c'));
        } else {
          const LP = isOn
            ? (lampK === 'Banker' ? pal('#143a2c #1e6246 #34966a #74cc96 #d8f8dc') : pal('#7a3a18 #c06a2a #e8964a #ffc87a #fff0c8'))
            : pal('#1e1a26 #2e2632 #403440 #544656 #6a5a6a');
          rect(gg, lampX - 3, TY - 2, 7, 2, hx('#6a4a2a')); rect(gg, lampX - 3, TY - 2, 7, 1, hx('#a87a44'));
          rect(gg, lampX, shadeY1, 1, TY - 2 - shadeY1, hx('#8a6234')); rect(gg, lampX + 1, shadeY1, 1, TY - 2 - shadeY1, hx('#5a3e22'));
          for (let y = shadeY0; y <= shadeY1; y++) { const w = 4 + (y - shadeY0) * 0.6; for (let x = Math.round(lampX - w); x <= Math.round(lampX + w + 1); x++) put(gg, x, y, y === shadeY1 ? LP[4] : y === shadeY0 ? LP[1] : x < lampX - w + 1.5 ? LP[2] : LP[3]); }
        }
        // Prop beside radio
        const px0 = rx1 + 2;
        if (propK === 'Books') { const BK = [pal('#3a1a20 #6a2e34 #8e4448'), pal('#1a2a3e #2e4664 #46668a')]; rect(gg, px0 + 6, TY - 3, 11, 3, BK[0][1]); rect(gg, px0 + 6, TY - 3, 11, 1, BK[0][2]); rect(gg, px0 + 7, TY - 5, 9, 2, BK[1][1]); rect(gg, px0 + 7, TY - 5, 9, 1, BK[1][2]); rect(gg, px0 + 6, TY - 2, 11, 1, hx('#d8ccb0')); }
        else if (propK === 'Glasses') { for (const ox of [0, 4]) { K.ell(gg, px0 + 8 + ox, TY - 1.5, 1.8, 1.2, hx('#8a96b0')); put(gg, px0 + 8 + ox, TY - 2, hx('#2a3048')); } put(gg, px0 + 10, TY - 2, hx('#8a96b0')); }
        else if (propK === 'Clock') { K.ell(gg, px0 + 10, TY - 4, 3.5, 3.5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.5 ? hx('#a83a2a') : hx('#e0d8c4'))); put(gg, px0 + 10, TY - 5, hx('#2a2030')); put(gg, px0 + 11, TY - 4, hx('#2a2030')); put(gg, px0 + 8, TY - 8, hx('#c8a040')); put(gg, px0 + 12, TY - 8, hx('#c8a040')); }
        else if (propK === 'Teacup') { rect(gg, px0 + 7, TY - 4, 5, 4, hx('#d8ceb8')); rect(gg, px0 + 8, TY - 4, 3, 1, hx('#6a3a20')); put(gg, px0 + 12, TY - 3, hx('#b8ae98')); put(gg, px0 + 12, TY - 2, hx('#b8ae98')); rect(gg, px0 + 6, TY - 1, 7, 1, hx('#e8e0cc')); }
        return buf;
      };

      // Grille, dial, and knobs per case style
      const G = {}, dialBox = {}, knobs = [];
      if (caseK === 'Box') {
        Object.assign(G, { kind: 'round', cx: rx0 + 9.5, cy: ry0 + 10, r: 7.5 });
        Object.assign(dialBox, { kind: 'round', cx: rx1 - 8.5, cy: ry0 + 9.5, r: 6.5 });
        knobs.push([rx0 + 6, ry1 - 3], [rx1 - 10, ry1 - 3], [rx1 - 5, ry1 - 3]);
      } else if (caseK === 'Console') {
        Object.assign(G, { kind: 'twin', x0: rx0 + 3, x1: rx1 - 3, y0: ry0 + 4, y1: ry0 + 13 });
        Object.assign(dialBox, { kind: 'rect', x0: rx0 + 4, x1: rx1 - 4, y0: ry0 + 15, y1: ry0 + 18 });
        knobs.push([rx0 + 5, ry1 - 2], [Math.round(RC), ry1 - 2], [rx1 - 5, ry1 - 2]);
      } else {
        const gx0 = rx0 + 3, gx1 = rx1 - 3, gy0 = ry0 + 3, gy1 = caseK === 'Tall' ? ry0 + 17 : caseK === 'Bakelite' ? ry0 + 12 : ry0 + 15;
        Object.assign(G, { kind: caseK === 'Arched' ? 'arch' : caseK === 'Bakelite' ? 'bars' : 'tall', x0: gx0, x1: gx1, y0: gy0, y1: gy1 });
        Object.assign(dialBox, { kind: 'rect', x0: rx0 + 4, x1: rx1 - 4, y0: gy1 + 3, y1: gy1 + 7 });
        const ky = Math.min(ry1 - 3, dialBox.y1 + 3);
        knobs.push([rx0 + 5, ky], [Math.round(RC), ky], [rx1 - 5, ky]);
      }
      const inGrille = (x, y) => {
        if (G.kind === 'round') return Math.hypot(x + 0.5 - G.cx, y + 0.5 - G.cy) <= G.r;
        if (x < G.x0 || x > G.x1 || y < G.y0 || y > G.y1) return false;
        if (G.kind === 'twin') return Math.abs(x + 0.5 - RC) > 2.5;
        if (G.kind === 'arch' && y < archCY) { const dx = x + 0.5 - RC, dy = y + 0.5 - archCY; return dx * dx + dy * dy <= (archR - 3) * (archR - 3); }
        if (G.kind === 'tall') { const w = (G.x1 - G.x0 + 1), sw = (w - 4) / 3, u = x - G.x0, k = Math.floor(u / (sw + 2)), q = u - k * (sw + 2); if (q >= sw || k > 2) return false; const cx = G.x0 + k * (sw + 2) + sw / 2; return y >= G.y0 + sw / 2 || Math.hypot(x + 0.5 - cx, (y + 0.5 - G.y0 - sw / 2) * 0.8) <= sw / 2; }
        return true;
      };
      const fret = (x, y) => {
        if (G.kind === 'round') { const a = Math.atan2(y + 0.5 - G.cy, x + 0.5 - G.cx), r = Math.hypot(x + 0.5 - G.cx, y + 0.5 - G.cy); return r < 1.6 || (r < G.r - 0.5 && Math.abs(((a / TAU * 8 % 1) + 1) % 1 - 0.5) < 0.07 * (G.r / r)); }
        if (G.kind === 'arch') { const a = Math.atan2(G.y1 + 1 - (y + 0.5), x + 0.5 - RC), r = Math.hypot(x + 0.5 - RC, G.y1 + 1 - (y + 0.5)); return r < 3 || (r > 4 && Math.abs(((a / Math.PI * 7 % 1) + 1) % 1 - 0.5) < 0.6 / r * 3.2 && a > 0.2 && a < Math.PI - 0.2); }
        if (G.kind === 'bars') return (y - G.y0) % 3 === 1;
        return false;
      };
      const inDial = (x, y) => dialBox.kind === 'round' ? Math.hypot(x + 0.5 - dialBox.cx, y + 0.5 - dialBox.cy) <= dialBox.r : x >= dialBox.x0 && x <= dialBox.x1 && y >= dialBox.y0 && y <= dialBox.y1;

      const bgOn = buildBg(true), bgOff = buildBg(false);
      // Add recess ring to both backgrounds
      for (const buf of [bgOn, bgOff]) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (inGrille(x, y) || inDial(x, y)) continue;
          if (inGrille(x - 1, y) || inGrille(x + 1, y) || inGrille(x, y - 1) || inGrille(x, y + 1) || inDial(x - 1, y) || inDial(x + 1, y) || inDial(x, y - 1) || inDial(x, y + 1)) buf[y * n + x] = inGrille(x, y + 1) || inDial(x, y + 1) ? WD[0] : WD[4];
        }
        if (ls < 0) for (let y = 0; y < n; y++) buf.subarray(y * n, y * n + n).reverse();
      }

      const grilleCells = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inGrille(x, y)) grilleCells.push(y * n + x, fret(x, y) ? (fret(x, y - 1) ? 1 : 2) : 0);
      const eye = caseK === 'Box' ? [Math.round(dialBox.cx), ry1 - 3] : [Math.round(RC), G.y1 + 1];
      const gx = rx1 + 2 + (propK === 'Books' ? 0 : 1), gy1 = TY, gy0 = TY - 8;
      const MX = x => (ls > 0 ? x : n - 1 - x);
      const P_ = (x, y, c) => put(g, MX(x), y, c);
      const noteHue = [BR_DIAL[3], hx('#f4c8a0'), hx('#e8d4a0')];
      const stations = [0.18, 0.42, 0.66, 0.86];

      let lampNow = lampK !== 'Off';
      const taps = [];
      let dragPos = -1, dragAct = 0, splashAt = -99, tapSeq = 0;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const lx = MX(Math.round(tp.x * n)), ly = tp.y * n;
          if (lx > lampX - 6 && ly < TY - 8 && lampK !== 'Candle' && nightK !== 'Candlelit') {
            lampNow = !lampNow;
          } else if (lx >= gx - 2 && lx <= gx + 6 && ly >= gy0 - 2 && ly <= gy1 + 2) {
            splashAt = t;
          } else {
            if (taps.length >= 32) taps.shift();
            taps.push({ t, id: ++tapSeq });
          }
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const lx = MX(Math.round(g.input.x * n));
          const x0d = dialBox.kind === 'rect' ? dialBox.x0 : dialBox.cx - dialBox.r;
          const x1d = dialBox.kind === 'rect' ? dialBox.x1 : dialBox.cx + dialBox.r;
          dragPos = clamp((lx - x0d) / Math.max(1, x1d - x0d), 0.05, 0.95);
          dragAct = 1;
        } else {
          dragAct = Math.max(0, dragAct - dt * 0.9);
        }

        d.set(lampNow ? bgOn : bgOff);

        // Rainy window streaks or flickering candle flame
        if (showWin && nightK === 'Rainy' && w1 - w0 > 5) {
          for (let k = 0; k < 6; k++) {
            const rx = w0 + 1 + ((k * 2 + seed) % (w1 - w0 - 2));
            const ry = 3 + Math.floor(frac(k * 0.37 + t * 0.45) * 15);
            if (rx !== ((w0 + w1) >> 1)) P_(rx, ry, hx('#8ca4d0'));
          }
        }
        if (lampK === 'Candle' || nightK === 'Candlelit') {
          const fl = Math.sin(t * 9) > 0 ? 0 : 1;
          P_(lampX, TY - 12, BR_DIAL[3]); P_(lampX, TY - 13 - fl, BR_DIAL[4]);
        }
        // Teacup steam
        if (propK === 'Teacup') {
          const stx = rx1 + 11, sty = TY - 6 - Math.floor(frac(t * 0.5) * 5);
          P_(stx + (Math.sin(t * 3) > 0 ? 1 : 0), sty, hx('#a0a8c0'));
        }

        // Station & tuning state
        let pos = st0, tuning = 0, stn = 0;
        for (let k = 0; k < taps.length; k++) {
          const a = clamp((t - taps[k].t) / 1.1, 0, 1); if (t < taps[k].t) break;
          const to = 0.12 + K.hash(taps[k].id, 5, seed) * 0.76;
          if (a < 1) { tuning = 1; pos = pos + (to - pos) * ease(a); } else pos = to;
          stn = k + 1;
        }
        if (dragPos >= 0 && dragAct > 0.02) {
          pos = pos * (1 - dragAct) + dragPos * dragAct;
          const nearSt = stations.some(s => Math.abs(s - pos) < 0.07);
          if (!nearSt && dragging) tuning = 1;
        }
        pos += Math.sin(t * 0.4) * 0.008;
        const beat = (t * tempo * 2) % 1, onBeat = beat < 0.25 && !tuning;
        const lockBonus = dragAct > 0.1 && !tuning ? 1 : 0;

        // Glowing dial & red tuning needle
        if (dialBox.kind === 'rect') {
          const dw = dialBox.x1 - dialBox.x0, dh = dialBox.y1 - dialBox.y0;
          for (let y = dialBox.y0; y <= dialBox.y1; y++) {
            const v = (y - dialBox.y0) / dh;
            for (let x = dialBox.x0; x <= dialBox.x1; x++) {
              let c = BR_DIAL[lockBonus ? 4 : (v < 0.3 || v > 0.75 ? 3 : 4)];
              if ((y === dialBox.y0 + 1 && (x - dialBox.x0) % 2 === 0) || (y === dialBox.y1 - 1 && (x - dialBox.x0) % 4 === 1)) c = BR_DIAL[1];
              P_(x, y, c);
            }
          }
          const nx = Math.round(dialBox.x0 + pos * dw);
          for (let y = dialBox.y0; y <= dialBox.y1; y++) P_(nx, y, hx('#c0281c'));
        } else {
          for (let y = Math.floor(dialBox.cy - dialBox.r); y <= Math.ceil(dialBox.cy + dialBox.r); y++) for (let x = Math.floor(dialBox.cx - dialBox.r); x <= Math.ceil(dialBox.cx + dialBox.r); x++) {
            if (!inDial(x, y)) continue;
            const r = Math.hypot(x + 0.5 - dialBox.cx, y + 0.5 - dialBox.cy), a = Math.atan2(y + 0.5 - dialBox.cy, x + 0.5 - dialBox.cx);
            let c = BR_DIAL[r > dialBox.r - 1 ? 3 : 4];
            if (r > dialBox.r - 2.2 && r < dialBox.r - 1 && y < dialBox.cy + 2 && (Math.round((a + Math.PI) / TAU * 24) % 2 === 0)) c = BR_DIAL[1];
            P_(x, y, c);
          }
          const a = Math.PI * (1 + pos), L = dialBox.r - 1.2;
          X.line(g, MX(Math.round(dialBox.cx - 0.5)), Math.round(dialBox.cy), MX(Math.round(dialBox.cx - 0.5 + Math.cos(a) * L)), Math.round(dialBox.cy + Math.sin(a) * L), hx('#c0281c'));
          P_(Math.round(dialBox.cx - 0.5), Math.round(dialBox.cy), WD[1]);
        }

        // Speaker grille cloth breathing on the beat
        const gcx0 = G.kind === 'round' ? G.cx : RC, gcy0 = G.kind === 'round' ? G.cy : (G.y0 + G.y1) / 2 + 1;
        for (let idx = 0; idx < grilleCells.length; idx += 2) {
          const i = grilleCells[idx], fk = grilleCells[idx + 1], x = i % n, y = (i / n) | 0;
          const c = fk ? (fk === 1 ? WD[3] : WD[4]) : CLOTH[Math.min(2, (y % 3 === 0 ? 0 : 1) + ((onBeat || lockBonus) && Math.hypot(x + 0.5 - gcx0, y + 0.5 - gcy0) < 4.8 ? 1 : 0))];
          P_(x, y, c);
        }
        // Knobs
        knobs.forEach(([kx, ky], k) => {
          K.ell({ n, d }, MX(kx) + 0.5, ky + 0.5, 2.2, 2.2, (x, y, nx, ny) => (ny < -0.3 ? WD[4] : nx * nx + ny * ny > 0.6 ? WD[0] : WD[2]));
          const a = (k === 1 || (caseK === 'Box' && k === 2) ? pos * 5 : k * 1.7) - Math.PI / 2;
          P_(Math.round(kx + Math.cos(a) * 1.2), Math.round(ky + Math.sin(a) * 1.2), BR_DIAL[3]);
        });
        // Tuning eye (safe mint-emerald #7cf0a8, never #1afe49)
        {
          const op = tuning ? 0.25 + 0.65 * K.hash(Math.floor(t * 12), 1, seed) : (lockBonus ? 1.0 : 0.72 + 0.28 * Math.sin(t * 6));
          const [ex, ey] = eye;
          K.ell({ n, d }, MX(ex) + 0.5, ey + 0.5, 1.6, 1.6, (x, y, nx) => (Math.abs(nx) < op ? hx('#7cf0a8') : hx('#1e5a3e')));
        }
        // Floating music notes (plus extra burst on station tune or drag lock!)
        const gcx = G.kind === 'round' ? G.cx : RC, gtop = ry0;
        const period = (lockBonus ? 0.55 : 0.9) / tempo, k1 = Math.floor(t / period);
        for (let k = k1 - 6; k <= k1; k++) {
          const t0 = k * period + K.hash(k, 3, seed) * 0.3, age = (t - t0) / 4.2;
          if (age < 0 || age > 1) continue;
          const h = K.hash(k, 4, seed), sx = gcx + (h - 0.5) * 10, x = Math.round(sx + Math.sin(t * 1.6 + h * 9) * 2.2 + (h - 0.5) * age * 14), y = Math.round(gtop - 2 - age * 30);
          const nk = ((k + stn) % 3 + 3) % 3, cc = mix(noteHue[nk], WL[2], age < 0.55 ? 0 : age < 0.8 ? 0.4 : 0.7);
          const tuneAt = tuning && age < 0.25 || taps.some(tt => t0 >= tt.t && t0 < tt.t + 1.0);
          if (tuneAt) { if (age < 0.5) for (let q = 0; q < 4; q++) P_(x + q - 2, y + ((q & 1) ? -1 : 0), mix(hx('#b0b8d0'), WL[2], age)); continue; }
          K.blit(g, BR_NOTES[nk], MX(x) - (ls > 0 ? 0 : BR_NOTES[nk].w - 1), y, () => cc);
        }
        // Water glass (shivers on beat + splashes when tapped)
        {
          const spl = t - splashAt >= 0 && t - splashAt < 0.9;
          const wl = gy0 + 3 + (onBeat && beat < 0.08 ? 1 : 0) + (spl ? (Math.sin((t - splashAt) * 22) > 0 ? -1 : 1) : 0);
          for (let y = gy0; y < gy1; y++) for (let x = gx; x < gx + 5; x++) {
            const side = x === gx || x === gx + 4, bottom = y === gy1 - 1;
            let c = 0;
            if (side || bottom) c = x === gx && y > gy0 ? BR_GLASS.edge : BR_GLASS.rim;
            else if (y > wl) c = BR_GLASS.water[x === gx + 1 ? 2 : 1];
            else if (y === wl) c = (onBeat || spl) && x === gx + 2 ? BR_GLASS.hi : BR_GLASS.water[2];
            if (c) P_(x, y, c);
          }
          if (spl) { const a = (t - splashAt) / 0.9; P_(gx + 2, Math.round(gy0 - a * 3), BR_GLASS.hi); }
          P_(gx + 1, gy0 + 5, BR_DIAL[3]); P_(gx + 1, gy0 + 6, BR_DIAL[2]); P_(gx + 3, gy0 + 1, BR_GLASS.hi);
        }

        // Rare Find (Standard prints only): Tier 1 Gold Vinyl / Tier 2 Night Moth
        if (rf.tier === 1) {
          // Gleaming gold 45rpm record propped atop the left corner of the radio cabinet with live specular sheen
          const vx = clamp(rx0 + 4, 5, n - 6), vy = clamp(ry0 - 3, 5, n - 6);
          const glintAng = t * 1.8;
          const gc = Math.cos(glintAng), gs = Math.sin(glintAng);
          for (let oy = -4; oy <= 3; oy++) for (let ox = -4; ox <= 4; ox++) {
            if (vy + oy >= ry0) continue;
            const r2 = ox * ox + oy * oy;
            if (r2 > 18) continue;
            let col;
            if (r2 <= 2) col = 0xff28209a; // crimson center label
            else if (r2 > 14) col = 0xff162e58; // dark gold rim
            else {
              const dot = Math.abs(ox * gc + oy * gs);
              col = dot < 1.35 ? 0xffb8f4ff : ((ox + oy) & 1) ? 0xff46b4e8 : 0xff2c84be;
            }
            P_(vx + ox, vy + oy, col);
          }
          P_(vx, vy, 0xff181014); // spindle hole
        } else if (rf.tier === 2) {
          // Animated luna-gold Night Moth orbiting softly around the bedside lamp & radio dial
          const mx = clamp(Math.round(lampX - 5 + Math.sin(t * 1.45) * 6.5), 4, n - 5);
          const my = clamp(Math.round(shadeY0 + 3 + Math.sin(t * 2.9) * 3.8), 4, TY - 5);
          const flap = (Math.floor(t * 9) & 1);
          const w1 = 0xffb8f0ff, w2 = 0xff6ec6ea, bd = 0xff2a203c, sp = 0xff4258c8;
          P_(mx, my, bd); P_(mx, my + 1, bd);
          if (flap) {
            P_(mx - 1, my, w2); P_(mx + 1, my, w2);
            P_(mx - 2, my - 1, w1); P_(mx + 2, my - 1, w1);
            P_(mx - 2, my, w1); P_(mx + 2, my, w1);
            P_(mx - 3, my - 1, w2); P_(mx + 3, my - 1, w2);
            P_(mx - 1, my + 1, sp); P_(mx + 1, my + 1, sp);
          } else {
            P_(mx - 1, my - 1, w1); P_(mx + 1, my - 1, w1);
            P_(mx - 1, my, w2); P_(mx + 1, my, w2);
            P_(mx - 1, my + 1, w2); P_(mx + 1, my + 1, w2);
          }
          // Soft trailing pollen/moonlight glints
          const tx = clamp(mx - Math.round(Math.cos(t * 1.45) * 3), 1, n - 2);
          if (Math.sin(t * 5) > 0) P_(tx, my + 2, 0xffd8f8ff);
        }
      };
    },
  });

  // =========================================================================================================
  // 3. HOUSEPLANTS
  // Light (Standard): sun through the window from high on one side (morning gold, noon crisp, golden amber,
  // rainy cool, or twilight dusk with fairy lights). Optimized with precomputed leaf/cactus stamps (<0.4 ms!).
  // =========================================================================================================
  const HP_LIGHTS = {
    Morning: { sky: pal('#5c96d2 #7eb4e4 #a4cef0'), key: hx('#fff2d0'), amb: hx('#3a4a5a'), far: pal('#4c7e5e #60906c #7aa880'), cloud: hx('#e8f2fa') },
    Golden: { sky: pal('#cc7c54 #e49e6c #f4c28e'), key: hx('#ffc880'), amb: hx('#4a3a4a'), far: pal('#6c5c40 #826e4a #9c8458'), cloud: hx('#ffe6c4') },
    Noon: { sky: pal('#4686ce #62a2de #8cc0ec'), key: hx('#f8fcff'), amb: hx('#34425a'), far: pal('#3e6e4a #508256 #689c68'), cloud: hx('#f4f9ff') },
    Rainy: { sky: pal('#3e4e68 #566882 #7488a2'), key: hx('#c8d8ec'), amb: hx('#243044'), far: pal('#2c4442 #3a5652 #4c6c64'), cloud: hx('#90a2b8') },
    Twilight: { sky: pal('#1e224a #36346e #644a88'), key: hx('#ffd898'), amb: hx('#181a34'), far: pal('#1e2a3c #2a3a4e #3a4e64'), cloud: hx('#82689c') },
  };
  const HP_WALLS = { Cream: pal('#66685e #9c947e #ccb894 #f0d8aa'), Sage: pal('#4e5e52 #6e8270 #8ea48e #b0c4a8'), Pink: pal('#7a5a5a #a87e78 #cca098 #e8c2b4'), Blue: pal('#4a5a6e #6a7e94 #8aa0b4 #b0c4d0') };
  const HP_FRAME = pal('#8a8a90 #b8b8bc #dcdad4 #f4f2ea');
  const HP_LEAF = pal('#0e2a1a #17402a #24603a #3a8a48 #6ab860 #a8e07a');
  const HP_IVY = pal('#123020 #1e4a2a #2e6a34 #5a9a48 #c8dca0');
  const HP_CACT = pal('#142c22 #22483a #34684e #4e8a60 #8abc84');
  const HP_POTS = {
    Terracotta: pal('#5a2a1a #8e4428 #b8643a #d8885a #eeb088'), Blue: pal('#1a2a4a #2a4670 #3e6a9a #6290c0 #9ab8de'),
    White: pal('#6a6a72 #9a9aa2 #c8c6c4 #e4e2dc #f8f6f0'), Pink: pal('#6a2a3a #9a4a58 #c87078 #e4989a #f4c4c0'),
    Yellow: pal('#6a4a10 #a07818 #cca030 #e4c45a #f4e098'), Copper: pal('#3a1a10 #7a3a1e #b86a3a #e09a5e #fcd8a8'),
  };
  const HP_FLOWERS = {
    Red: pal('#6a0e14 #b0181e #e83a2e #ff8a6a'), Pink: pal('#7a1a4a #c03a7a #ec6aa0 #ffaed0'),
    Coral: pal('#7a2a14 #c8502a #f4804a #ffc09a'), Violet: pal('#3a1a6a #6a3aa8 #9a6ad8 #d0b0f4'),
    Sunflower: pal('#5c320c #a46414 #e4a824 #ffe268'),
  };
  const HP_CANS = {
    Zinc: pal('#2a3440 #4a5a6a #7a8c9c #b0c0cc #e8f0f4'), Green: pal('#0e2a22 #1a4a3a #2e7058 #52a07a #a8dcb8'),
    Copper: pal('#3a1a10 #7a3a1e #b86a3a #e09a5e #fcd8a8'), Red: pal('#3a0e10 #7a1a1e #c0322e #e8685a #ffc0a8'),
  };
  const HP_WATER = pal('#3a6aa8 #7ab0e8 #d4ecff');
  const HP_SOIL = pal('#1e120e #34221a #4a3426');

  // Helper: pre-bake a monstera leaf into a compact flat Int32Array [dx, dy, color, ...] with 1-cell outline!
  function bakeLeaf(la, Ll, Lw, flip, ls, leafPal, n) {
    const ca = Math.cos(la), sa = Math.sin(la);
    const tx = ca * Ll, ty = sa * Ll;
    const x0 = Math.floor(Math.min(0, tx) - Lw - 2), x1 = Math.ceil(Math.max(0, tx) + Lw + 2);
    const y0 = Math.floor(Math.min(0, ty) - Lw - 2), y1 = Math.ceil(Math.max(0, ty) + Lw + 2);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, tmp = new Uint32Array(w * h);
    const signC = Math.sign(-ca || 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5, dy = y + 0.5, u = (dx * ca + dy * sa) / Ll, ww = (-dx * sa + dy * ca) / Lw;
      if (u < 0 || u > 1) continue;
      const half = Math.sin(Math.PI * Math.pow(u, 0.75)) * (u < 0.12 ? 0.6 + u * 3 : 1);
      if (Math.abs(ww) > half) continue;
      const aw = Math.abs(ww) / Math.max(0.01, half);
      if (aw > 0.4 && u > 0.15 && u < 0.92 && frac(u * 4.2 + aw * 0.9) < 0.16) continue;
      const sun = (ww * (flip ? 1 : -1)) * -ls * signC;
      let c = aw < 0.13 ? leafPal[4] : sun > 0.1 ? leafPal[4] : sun > -0.35 ? leafPal[3] : leafPal[2];
      if (aw > 0.85 && sun > 0.1) c = leafPal[5];
      tmp[(y - y0) * w + (x - x0)] = c;
    }
    const out = [];
    const ink = leafPal[0];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const idx = j * w + i, c = tmp[idx];
      if (c) out.push(x0 + i, y0 + j, c);
      else if ((i > 0 && tmp[idx - 1]) || (i < w - 1 && tmp[idx + 1]) || (j > 0 && tmp[idx - w]) || (j < h - 1 && tmp[idx + w])) out.push(x0 + i, y0 + j, ink);
    }
    return { pts: out, tipX: tx * 0.98, tipY: ty * 0.98 };
  }

  // Helper: pre-bake cactus + outline into compact pixel list
  function bakeCactus(cx, base, cH, arms, ls, cPal, hasFl, flPal) {
    const top = base - cH, x0 = cx - 6, y0 = top - 3, w = 17, h = cH + 6;
    const tmp = new Uint32Array(w * h);
    const setP = (x, y, c) => { const ix = x - x0, iy = y - y0; if (ix >= 0 && ix < w && iy >= 0 && iy < h) tmp[iy * w + ix] = c; };
    const col = (px, py, cw, ch, round) => {
      for (let y = py; y < py + ch; y++) for (let x = px; x < px + cw; x++) {
        if (round && y === py && (x === px || x === px + cw - 1)) continue;
        const u = (x - px + 0.5) / cw * 2 - 1, s = u * -ls;
        setP(x, y, ((x - px) & 1) ? (s > 0.2 ? cPal[4] : s > -0.5 ? cPal[3] : cPal[2]) : (s > 0.2 ? cPal[3] : s > -0.5 ? cPal[2] : cPal[1]));
      }
    };
    col(cx, top, 5, cH + 1, true);
    for (const [dir, at, up] of arms) { const ay = base - at, ax = dir < 0 ? cx - 3 : cx + 5; col(ax, ay - 1, 3, 3, false); col(ax, ay - up - 1, 3, up + 1, true); }
    for (let k = 0; k < 9; k++) { const y = top + 2 + ((k * 5) % Math.max(2, cH - 2)), x = cx + (k & 1 ? 0 : 4); setP(x, y, hx('#e8f0d0')); }
    const out = [], ink = cPal[0];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const idx = j * w + i, c = tmp[idx];
      if (c) out.push(x0 + i, y0 + j, c);
      else if ((i > 0 && tmp[idx - 1]) || (i < w - 1 && tmp[idx + 1]) || (j > 0 && tmp[idx - w]) || (j < h - 1 && tmp[idx + w])) out.push(x0 + i, y0 + j, ink);
    }
    if (hasFl) {
      const fc = mix(flPal[2], hx('#ffb0d0'), 0.5);
      out.push(cx + 1, top - 1, fc, cx + 2, top - 2, flPal[3], cx + 3, top - 1, fc, cx + 2, top - 1, hx('#ffe080'));
    }
    return out;
  }

  add({
    name: 'Houseplants', countTraits: ["Collection","Pots","Can","Rare Find"], seed: 2, sizes: [50], fps: 12,
    interactive: 'Tap any plant to summon the watering can and spark a fresh bloom; hold and drag to steer the watering can and rain over the whole sill.',
    recipe: 'A sunlit, rainy or twilight windowsill crowded with potted houseplants—monstera, ribbed cactus, snake plant, blooming geraniums and trailing ivy—swaying in the breeze while a watering can visits to pour shimmering drops. Tap a pot to water and bloom it, or drag to steer the watering can. In homage to the Sill Folk collection from Drop 02.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Houseplants', ['Exo-Flora Dome', 'Moonlit Terrarium', 'Glass Conservatory']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always consumed identically)
      const lightK = chooseU(g, mixU(seed, 31), 'Morning', [['Morning', 28], ['Golden', 24], ['Noon', 16], ['Rainy', 16], ['Twilight', 16]]);
      const flK = chooseU(g, mixU(seed, 61), 'Red', [['Red', 28], ['Pink', 22], ['Coral', 20], ['Violet', 16], ['Sunflower', 14]]);
      const collK = chooseU(g, mixU(seed, 89), 'Classic Sill', [['Classic Sill', 30], ['Succulent Bar', 26], ['Bloom Box', 24], ['Greenhouse', 20]]);
      const potK = choose(g, R, 'Terracotta', [['Terracotta', 30], ['Mixed', 30], ['Blue', 16], ['White', 14], ['Copper', 10]]);
      const canK = choose(g, R, 'Zinc', [['Zinc', 32], ['Green', 24], ['Copper', 24], ['Red', 20]]);
      const wallK = choose(g, R, 'Cream', [['Cream', 28], ['Sage', 26], ['Pink', 24], ['Blue', 22]]);
      const ls = g.home ? -1 : R.sign();
      const SY = g.home ? 39 : R.int(38, 40);
      const outside = g.home ? 'Garden' : R.pick(['Garden', 'Garden', 'Rooftops', 'Skyline']);
      const barY = g.home ? 14 : R.int(11, 16);
      const kindsStd = g.home ? ['monstera', 'cactus', 'geranium', 'ivy']
        : collK === 'Succulent Bar' ? R.shuffle(['snake', 'cactus', 'geranium', 'ivy'])
          : collK === 'Bloom Box' ? R.shuffle(['monstera', 'geranium', 'geranium', 'ivy'])
            : (() => { const a = R.shuffle(['monstera', 'cactus', 'geranium']); a.splice(R.int(0, 3), 0, 'ivy'); return a; })();
      const nLeavesR = g.home ? 5 : R.int(4, 5);
      const leafSpecs = []; for (let k = 0; k < nLeavesR; k++) { const f = nLeavesR === 1 ? 0.5 : k / (nLeavesR - 1); leafSpecs.push({ a: -Math.PI / 2 + (f - 0.5) * 2.3 + R.range(-0.14, 0.14), len: R.range(10, 12.5) - Math.abs(f - 0.5) * 2.8, wid: R.range(4.6, 5.8), stem: R.range(10, 16) * (1 - Math.abs(f - 0.5) * 0.65), ph: R.range(0, TAU), flip: R.bool() }); }
      const cH = g.home ? 17 : R.int(13, 18), arms = g.home ? [[-1, 7, 4], [1, 4, 3]] : R.bool() ? [[R.sign(), R.int(4, 8), R.int(3, 5)]] : [[-1, R.int(5, 8), 4], [1, R.int(3, 6), 3]];
      const cacFlower = g.home ? true : R.bool(0.65);
      const nh = g.home ? 3 : R.int(2, 4), headSpecs = []; for (let k = 0; k < nh; k++) headSpecs.push({ dx: (k - (nh - 1) / 2) * 4.5 + R.range(-0.7, 0.7), h: R.range(10, 15), ph: R.range(0, TAU) });
      const gleaves = []; for (let k = 0; k < 7; k++) gleaves.push([R.range(-4.5, 4.5), R.range(1, 5), R.range(1.8, 2.5)]);
      const ns = g.home ? 5 : R.int(4, 6), strandSpecs = []; for (let k = 0; k < ns; k++) strandSpecs.push({ off: (k - (ns - 1) / 2) * 1.6, dir: k < ns / 2 ? -1 : 1, len: R.int(6, 14), ph: R.range(0, TAU), up: k === 1 || k === ns - 1 });
      const cloudsX = [R.range(0, 1), R.range(0, 1)], cloudsY = [R.int(3, 8), R.int(6, 12)];
      const offC = R.range(0.5, 3);

      // Legendary palettes & structural transforms (strictly from leg.R)
      let legCfg = null;
      if (leg) {
        const LR = leg.R, lSeed = LR.int(1, 99999);
        if (leg.id === 0) {
          // Exo-Flora Dome (Futuristic: alien sunset sky with twin moons, sleek dome/pod hardware, glowing energy conduits)
          const horK = wpick(LR, [['Crimson Sunset', 38], ['Helios Amber', 32], ['Nebula Violet', 30]]);
          const hwK = wpick(LR, [['Titanium White', 38], ['Obsidian Alloy', 32], ['Chrome Gold', 30]]);
          const floK = wpick(LR, [['Xenon Teal', 38], ['Solaris Gold', 32], ['Crimson Spire', 30]]);
          T(g, 'Horizon', horK); T(g, 'Hardware', hwK); T(g, 'Flora', floK);
          const skyP = horK === 'Helios Amber'
            ? pal('#0e1a36 #1e385a #56546e #b86e54 #f8be68')
            : horK === 'Nebula Violet'
              ? pal('#100e30 #2a1c58 #602c7c #a6468e #ec86a6')
              : pal('#1a0d2e #441a46 #882c4e #cc5444 #f69c54');
          const hwP = hwK === 'Obsidian Alloy'
            ? pal('#101424 #222a42 #3c4868 #64769c #a2b8de')
            : hwK === 'Chrome Gold'
              ? pal('#281e2a #584236 #987448 #d4aa62 #fae29c')
              : pal('#222c42 #52627e #92a4be #cedcea #f4f8fc');
          const condP = hwK === 'Obsidian Alloy'
            ? pal('#5a240e #b85418 #ffa834 #fff0a8')
            : hwK === 'Chrome Gold'
              ? pal('#0e4444 #1c968c #54f0d8 #d8fff8')
              : pal('#0e4066 #1e90d4 #56e2ff #d8fcff');
          const leafP = floK === 'Solaris Gold'
            ? pal('#121c30 #1e3854 #2e6072 #529886 #a8d878 #f4f6a4')
            : floK === 'Crimson Spire'
              ? pal('#1e0e26 #441846 #7c2864 #ba447c #ea7ca0 #ffd0dc')
              : pal('#0b222c #144654 #20767e #38b2ac #74e4d6 #ccf8f0');
          const flP = floK === 'Solaris Gold'
            ? pal('#481464 #9228b8 #dc64f4 #ffc8ff')
            : floK === 'Crimson Spire'
              ? pal('#0e3c68 #1e82c8 #54d4ff #d2f8ff')
              : pal('#6e142c #c82850 #ff5c7c #ffc4d0');
          legCfg = { id: 0, horK, hwK, floK, skyP, hwP, condP, leafP, flP, potP: hwP, lSeed, ls: LR.sign() };
        } else if (leg.id === 1) {
          // Moonlit Terrarium (bioluminescent midnight glass cloche / Wardian case)
          const glowK = wpick(LR, [['Aqua Biolume', 38], ['Violet Spore', 32], ['Amber Firefly', 30]]);
          const domeK = wpick(LR, [['Bell Jar', 36], ['Cathedral Case', 34], ['Moon Orb', 30]]);
          const moonK = wpick(LR, [['Crescent', 36], ['Full Eclipse', 34], ['Star Shower', 30]]);
          T(g, 'Glow', glowK); T(g, 'Dome', domeK); T(g, 'Moon', moonK);
          const leafP = glowK === 'Violet Spore' ? pal('#120c28 #281a58 #4c3296 #845ce0 #be98ff #eedcff')
            : glowK === 'Amber Firefly' ? pal('#181410 #3a2c14 #6e521e #b48830 #ecc458 #fff2a8')
              : pal('#0c1e2a #144052 #207082 #3ca8b4 #7ce0dc #ccf8f4'); // safe aqua, zero #1afe49
          const flP = glowK === 'Violet Spore' ? pal('#4a1458 #9228a8 #dc64ec #ffc4ff')
            : glowK === 'Amber Firefly' ? pal('#5c240c #b44e18 #f49430 #ffe48a')
              : pal('#144268 #2882b8 #5ec8f4 #ccf4ff');
          const potP = pal('#141628 #242a46 #3c486e #6478a4 #9cb4dc');
          legCfg = { id: 1, glowK, domeK, moonK, leafP, flP, potP, lSeed, ls: LR.sign() };
        } else {
          // Glass Conservatory (jewel-toned stained-glass cathedral greenhouse with prism shafts)
          const glassK = wpick(LR, [['Sunburst Amber', 38], ['Cathedral Rose', 32], ['Emerald Bower', 30]]);
          const planK = wpick(LR, [['Gilded Porcelain', 38], ['Cobalt Delft', 32], ['Marble Urns', 30]]);
          const beamK = wpick(LR, [['Diagonal Prism', 36], ['Cathedral Shafts', 34], ['Sun Halo', 30]]);
          T(g, 'Glass', glassK); T(g, 'Planters', planK); T(g, 'Beams', beamK);
          const glassP = glassK === 'Cathedral Rose' ? pal('#34163c #7c2458 #c8446c #3664b8 #f0b848')
            : glassK === 'Emerald Bower' ? pal('#103030 #1c6258 #2e987e #48a4c8 #e8c454')
              : pal('#421c18 #9a3424 #dc7028 #3484a8 #f8ce54');
          const potP = planK === 'Cobalt Delft' ? pal('#14224a #284688 #5882c4 #b4cce8 #eef4fc')
            : planK === 'Marble Urns' ? pal('#3a3a48 #6c6c7c #a4a4b2 #d4d4dc #f4f2f0')
              : pal('#4a3014 #8a5c22 #c8943a #ecd078 #fcf0bc');
          const flC = glassK === 'Cathedral Rose' ? HP_FLOWERS.Violet : glassK === 'Emerald Bower' ? HP_FLOWERS.Sunflower : HP_FLOWERS.Red;
          legCfg = { id: 2, glassK, planK, beamK, glassP, leafP: HP_LEAF, flP: flC, potP, lSeed, ls: LR.sign() };
        }
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Houseplants', 'Sun Catcher', 'Hummingbird');
      if (!leg) {
        T(g, 'Light', lightK); T(g, 'Collection', collK); T(g, 'Flower', flK); T(g, 'Pots', potK); T(g, 'Can', canK);
        T(g, 'Rare Find', rf.label);
      }

      const useLs = legCfg ? legCfg.ls : ls;
      const L = HP_LIGHTS[lightK], WL = HP_WALLS[wallK];
      const LEAF = legCfg ? legCfg.leafP : HP_LEAF;
      const IVY = legCfg ? legCfg.leafP : HP_IVY;
      const CACT = legCfg ? legCfg.leafP : HP_CACT;
      const FL = legCfg ? legCfg.flP : HP_FLOWERS[flK];
      const CAN = legCfg
        ? (legCfg.id === 0 ? legCfg.hwP : legCfg.id === 1 ? pal('#162040 #2c4276 #5a82be #9ac4f0 #e4f4ff') : pal('#4a3010 #8c601c #cc9634 #f0cc6c #fff4b8'))
        : HP_CANS[canK];
      const WTR = legCfg ? (legCfg.id === 0 ? legCfg.condP.slice(1, 4) : legCfg.id === 1 ? FL : pal('#74a8e4 #b4dcff #fff4c4')) : HP_WATER;

      const wx0 = 3, wx1 = n - 4;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, skyCell = new Uint8Array(n * n);
      const barX = Math.round((wx0 + wx1) / 2);
      const exoBeacons = []; // [x, y] distant alien colony beacon spires
      const exoArchPts = []; // [x, y] dome energy conduit track pixels

      // ---------- BUILD STATIC BACKGROUND ----------
      if (!legCfg) {
        const sink = c => mix(c, L.amb, 0.35);
        for (let y = 0; y < SY; y++) for (let x = 0; x < n; x++) {
          let c;
          if (x < wx0 || x > wx1) c = WL[x < wx0 ? (useLs < 0 ? 2 : 1) : (useLs < 0 ? 1 : 2)];
          else {
            const v = y / SY; c = L.sky[clamp(Math.floor(v * 3 + (X.dith4(x, y) - 0.5) * 0.45), 0, 2)];
            if (outside === 'Garden') { const hz = SY - 9 - Math.round(2.5 * Math.sin(x * 0.35 + seed) + 1.5 * Math.sin(x * 0.9 + seed * 2)); if (y > hz) c = L.far[y === hz + 1 ? 2 : K.hash(x >> 1, y >> 1, seed) < 0.35 ? 0 : 1]; }
            else if (outside === 'Skyline') {
              const b = Math.floor((x + seed) / 6), top = SY - 14 + Math.floor(K.hash(b, 2, seed) * 7);
              if (y > top) c = (x + seed) % 6 === 0 ? L.far[0] : L.far[1];
              if (y > top + 2 && (x + seed) % 6 > 1 && (x + seed) % 6 < 5 && (y - top) % 3 === 1 && K.hash(b, y, seed) < 0.55) c = lightK === 'Twilight' ? hx('#ffe088') : L.sky[2];
            } else {
              const b = Math.floor((x + seed) / 7), top = SY - 12 + Math.floor(K.hash(b, 1, seed) * 5);
              if (y > top) c = y === top + 1 ? mix(L.far[2], hx('#b06a50'), 0.5) : ((x + seed) % 7 === 0 ? L.far[0] : mix(L.far[1], hx('#9a8a8a'), 0.6));
            }
          }
          bg[y * n + x] = c;
        }
        const isFrame = (x, y) => (x >= wx0 && x <= wx0 + 1) || (x <= wx1 && x >= wx1 - 1) || y <= 1 || x === barX || y === barY || (collK === 'Greenhouse' && (x === wx0 + 11 || x === wx1 - 11));
        for (let y = 0; y < SY; y++) for (let x = wx0; x <= wx1; x++) if (isFrame(x, y)) bg[y * n + x] = (x === wx0 + 1 && useLs < 0) || (x === wx1 - 1 && useLs > 0) ? HP_FRAME[1] : y === barY && x !== barX ? HP_FRAME[3] : HP_FRAME[2];
        for (let y = 2; y < SY; y++) for (let x = wx0 + 2; x < wx1 - 1; x++) if (!isFrame(x, y) && L.sky.includes(bg[y * n + x])) skyCell[y * n + x] = 1;
        // Sill & lower wall
        for (let y = SY; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y < SY + 3 ? (y === SY ? HP_FRAME[2] : HP_FRAME[3]) : y === SY + 3 ? HP_FRAME[1] : y === SY + 4 ? sink(HP_FRAME[0]) : mix(WL[y < SY + 6 ? 0 : 1], L.amb, 0.2);
          bg[y * n + x] = c;
        }
      } else if (legCfg.id === 0) {
        // ===== LEGENDARY 0: EXO-FLORA DOME BACKGROUND =====
        const SKY = legCfg.skyP, HW = legCfg.hwP, CD = legCfg.condP, ls0 = legCfg.lSeed;
        // 1. Alien sunset sky with crisp Bayer-dithered horizon bands + zenith stars
        for (let y = 0; y < SY; y++) for (let x = 0; x < n; x++) {
          const v = y / (SY - 1);
          const band = clamp(Math.floor(v * 4.6 + (X.dith4(x, y) - 0.5) * 0.52), 0, 4);
          bg[y * n + x] = SKY[band];
          skyCell[y * n + x] = 1;
        }
        // Upper sky stars
        for (let k = 0; k < 18; k++) {
          const sx = Math.floor(K.hash(k, 1, ls0) * n), sy = Math.floor(K.hash(k, 2, ls0) * 14);
          if (sy < 14) put(g0, sx, sy, k % 3 === 0 ? SKY[4] : hx('#dcecff'));
        }
        // 2. Twin alien moons! (Primary large ringed/crescent moon + secondary companion moon, framed cleanly below dome ribs)
        const m1x = useLs < 0 ? 15 : n - 16, m1y = 12;
        const m2x = useLs < 0 ? 25 : n - 26, m2y = 7.5;
        const hasRing = legCfg.horK !== 'Helios Amber';
        // Back half of planetary ring (if ringed)
        if (hasRing) {
          for (let q = -8; q <= 8; q++) {
            const rx = Math.round(m1x + q), ry = Math.round(m1y - q * 0.34 - 0.6);
            if (Math.abs(q) > 4) put(g0, rx, ry, SKY[3]);
          }
        }
        // Primary alien moon
        K.ell(g0, m1x, m1y, 4.8, 4.8, (x, y, nx, ny) => {
          const r2 = nx * nx + ny * ny; if (r2 > 1) return 0;
          const lit = (nx * -useLs * 0.7 - ny * 0.55);
          if (lit < -0.35) return SKY[0];
          const band = Math.sin(ny * 4.5 + nx * 1.2) > 0.35;
          return lit > 0.35 ? (band ? hx('#fff4d8') : SKY[4]) : (band ? SKY[3] : SKY[2]);
        });
        // Front half of planetary ring crossing in front of primary moon
        if (hasRing) {
          for (let q = -8; q <= 8; q++) {
            const rx = Math.round(m1x + q), ry = Math.round(m1y - q * 0.34 + 0.6);
            put(g0, rx, ry, Math.abs(q) < 4 ? hx('#fff2d2') : SKY[4]);
          }
        }
        // Secondary smaller alien moon (contrasting pale cyan/ice hue!)
        K.ell(g0, m2x, m2y, 2.4, 2.4, (x, y, nx, ny) => {
          if (nx * nx + ny * ny > 1) return 0;
          return (nx * -useLs - ny) > 0 ? hx('#eaf8ff') : mix(SKY[2], hx('#7cc8f0'), 0.65);
        });
        // 3. Distant alien mesa crags & silhouetted colony outpost spires with beacons
        for (let x = 0; x < n; x++) {
          const mesa = SY - 9 - Math.round(2.6 * Math.sin(x * 0.22 + ls0) + 1.4 * Math.cos(x * 0.55 + ls0 * 2));
          for (let y = mesa; y < SY; y++) {
            bg[y * n + x] = y === mesa ? mix(SKY[2], SKY[4], 0.45) : y < mesa + 3 ? SKY[1] : SKY[0];
            skyCell[y * n + x] = 0;
          }
        }
        // Distant colony spire silhouettes + tiny glowing outpost windows
        for (const [sx, sh] of [[9, 7], [22, 5], [38, 8]]) {
          const topY = SY - 10 - sh;
          rect(g0, sx - 1, topY + 2, 3, sh + 5, SKY[0]);
          put(g0, sx, topY + 1, HW[2]); put(g0, sx, topY, CD[3]);
          put(g0, sx, topY + 4, CD[2]); put(g0, sx, topY + 6, SKY[4]);
          exoBeacons.push(sx, topY);
        }
        // 4. Curved futuristic geodesic bio-dome viewport frame & glowing energy conduits!
        const inViewport = (x, y) => {
          if (x < 2 || x > n - 3 || y < 2 || y >= SY) return false;
          if (y < 14) {
            const dx = (x - 24.5) / 23.5, dy = (y - 14) / 13.5;
            return dx * dx + dy * dy <= 1;
          }
          return true;
        };
        for (let y = 0; y < SY; y++) for (let x = 0; x < n; x++) {
          if (!inViewport(x, y)) {
            const rim = inViewport(x + 1, y) || inViewport(x - 1, y) || inViewport(x, y + 1);
            const innerRim = inViewport(x + 2, y) || inViewport(x - 2, y) || inViewport(x, y + 2);
            bg[y * n + x] = rim ? CD[2] : innerRim ? HW[4] : ((x + y) % 5 === 0 ? HW[2] : HW[1]);
            skyCell[y * n + x] = 0;
            if (rim) exoArchPts.push(x, y);
          } else {
            // Crisp corner geodesic dome ribs (frame outer corners cleanly without slicing through twin moons!)
            const nearCorner = x < 10 || x > n - 11;
            const rib1 = nearCorner && Math.abs((x - 25) * 0.55 - (y - 2)) < 0.45 && y < 18;
            const rib2 = nearCorner && Math.abs((x - 25) * 0.55 + (y - 2)) < 0.45 && y < 18;
            const arcBar = y === 14 && (x < 8 || x > n - 9);
            if (rib1 || rib2 || arcBar) {
              bg[y * n + x] = HW[3];
              skyCell[y * n + x] = 0;
            }
          }
        }
        // 5. Sleek titanium hydroponic deck sill with dual recessed glowing energy conduits!
        for (let y = SY; y < n; y++) for (let x = 0; x < n; x++) {
          if (y === SY) bg[y * n + x] = HW[4];
          else if (y === SY + 1) bg[y * n + x] = HW[3];
          else if (y === SY + 2) bg[y * n + x] = HW[0];
          else if (y === SY + 3 || y === SY + 5) bg[y * n + x] = (x > 2 && x < n - 3) ? CD[1] : HW[1];
          else if (y === SY + 4) bg[y * n + x] = HW[0];
          else bg[y * n + x] = (x % 8 === 0) ? HW[0] : HW[1];
        }
        // Glowing corner conduit nodes on deck sill
        for (const nx of [2, n - 3]) { rect(g0, nx - 1, SY + 2, 2, 5, HW[2]); put(g0, nx, SY + 3, CD[3]); put(g0, nx, SY + 5, CD[3]); }
      } else if (legCfg.id === 1) {
        // ===== LEGENDARY 1: MOONLIT TERRARIUM BACKGROUND =====
        const ls1 = legCfg.lSeed;
        const NIGHT = pal('#0a0e24 #12183a #1c2654 #2c3c74');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = NIGHT[clamp(Math.floor(y / 14), 0, 3)];
        for (let k = 0; k < 28; k++) put(g0, Math.floor(K.hash(k, 1, ls1) * n), Math.floor(K.hash(k, 2, ls1) * (SY - 5)), hx('#dce8ff'));
        // Moon top corner
        const mx = useLs < 0 ? 11 : n - 12, my = 9;
        K.ell(g0, mx, my, 4.5, 4.5, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny; if (r > 1) return 0;
          if (legCfg.moonK === 'Full Eclipse') return r > 0.68 ? hx('#f2e4a8') : NIGHT[0];
          return hx('#eaf0ff');
        });
        if (legCfg.moonK === 'Crescent') K.ell(g0, mx + 2, my - 1, 3.6, 3.6, NIGHT[0]);
        // Glass terrarium dome / cathedral case / moon orb rim
        const inDome = (x, y) => {
          if (y > SY + 2) return false;
          if (legCfg.domeK === 'Moon Orb') return Math.hypot((x - 24.5) / 22, (y - 23) / 20) <= 1;
          if (legCfg.domeK === 'Cathedral Case') return x >= 3 && x <= n - 4 && y >= 4 + Math.abs(x - 24.5) * 0.45;
          return x >= 3 && x <= n - 4 && (y >= 18 || Math.hypot((x - 24.5) / 21.5, (y - 18) / 15) <= 1);
        };
        for (let y = 2; y <= SY + 2; y++) for (let x = 2; x < n - 2; x++) {
          if (!inDome(x, y)) continue;
          const rim = !inDome(x - 1, y) || !inDome(x + 1, y) || !inDome(x, y - 1);
          bg[y * n + x] = rim ? hx('#8ab4e4') : mix(bg[y * n + x], hx('#1a3a5c'), 0.35);
          if (rim) skyCell[y * n + x] = 0;
        }
        // Dark mossy stone base & glowing micro-mushrooms
        for (let y = SY; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === SY ? hx('#1c3c3a') : y === SY + 1 ? hx('#26324c') : hx('#14182a');
        for (const msx of [7, 23, 39]) { put(g0, msx, SY - 1, FL[3]); put(g0, msx - 1, SY - 1, FL[2]); put(g0, msx + 1, SY - 1, FL[2]); put(g0, msx, SY, hx('#c0c8dc')); }
      } else {
        // ===== LEGENDARY 2: GLASS CONSERVATORY BACKGROUND =====
        const GP = legCfg.glassP, ls2 = legCfg.lSeed;
        const LEAD = hx('#1a1824');
        for (let y = 0; y < SY; y++) for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - 25, dy = y + 0.5 - 12, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
          const lead = x <= 2 || x >= n - 3 || y <= 1 || (Math.abs(x - 25) <= 0 && y > 14) || (y < 18 && (Math.abs(r - 12) < 0.7 || Math.abs(r - 20) < 0.7 || Math.abs(Math.sin(a * 6)) < 0.08)) || (y >= 18 && (x % 8 === 0 || y % 7 === 0));
          if (lead) { bg[y * n + x] = LEAD; continue; }
          const cell = y < 18 ? (Math.floor((a + Math.PI) / TAU * 12) + (r > 12 ? 2 : 0)) : ((x >> 3) + (y >> 3) * 3);
          bg[y * n + x] = GP[(cell + ls2) % 5];
        }
        // Gilded marble sill
        for (let y = SY; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === SY ? hx('#f4e2a8') : y === SY + 1 ? hx('#c89c46') : y === SY + 2 ? hx('#7a5824') : hx('#24202c');
      }

      // ---------- PLANTS SETUP & PRECOMPUTED STAMPS ----------
      const kinds = legCfg && legCfg.id === 0
        ? (legCfg.floK === 'Crimson Spire' ? ['snake', 'monstera', 'geranium', 'ivy']
          : legCfg.floK === 'Solaris Gold' ? ['monstera', 'geranium', 'cactus', 'ivy'] : kindsStd)
        : kindsStd;
      const W_ = { monstera: 12, cactus: 7, geranium: 9, ivy: 9, snake: 8 };
      const totalW = kinds.reduce((a, k) => a + W_[k], 0), gap = (n - 6 - totalW) / (kinds.length - 1);
      const pots = []; let px = 3;
      const potCols = ['Terracotta', 'Blue', 'White', 'Pink', 'Yellow'];
      kinds.forEach((k, i) => {
        const w = W_[k], h = k === 'monstera' ? 10 : k === 'cactus' ? 7 : 8;
        const ramp = legCfg ? legCfg.potP : (potK === 'Mixed' ? HP_POTS[potCols[(i + seed) % 5]] : HP_POTS[potK]);
        pots.push({ kind: k, cx: px + w / 2, w, h, top: SY - h + 1, ramp });
        px += w + gap;
      });
      // Pot shadows on sill (or vertical glowing power couplers under hydroponic pods in Exo-Flora Dome!)
      if (legCfg && legCfg.id === 0) {
        for (const P0 of pots) {
          const cx = Math.round(P0.cx);
          put(g0, cx, SY + 1, legCfg.condP[2]); put(g0, cx, SY + 2, legCfg.condP[3]);
          put(g0, cx - 1, SY + 1, legCfg.hwP[1]); put(g0, cx + 1, SY + 1, legCfg.hwP[1]);
        }
      } else {
        for (const P0 of pots) for (let x = Math.round(P0.cx - P0.w / 2 - useLs * 2); x <= Math.round(P0.cx + P0.w / 2 - useLs * 4); x++) for (let y = SY; y < SY + 2; y++) if (x >= 0 && x < n) bg[y * n + x] = mix(bg[y * n + x], L.amb, 0.3);
      }
      const potCells = (P0, wet, gg) => {
        const { cx, w, h, top, ramp } = P0;
        if (legCfg && legCfg.id === 0) {
          // Sleek beveled futuristic hydroponic pod with glowing nutrient LED status bar!
          const CD = legCfg.condP;
          for (let y = top; y <= SY; y++) {
            const rim = y < top + 2;
            const bevel = y === SY ? 1.4 : y === top ? 0.8 : 0;
            const hw = rim ? w / 2 + 0.5 : w / 2 - bevel - (y - top - 2) / (h - 2) * 0.7;
            for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
              const u = (x + 0.5 - cx) / Math.max(1, hw) * -useLs;
              let c = u > 0.45 ? ramp[4] : u > -0.15 ? ramp[3] : u > -0.65 ? ramp[2] : ramp[1];
              if (y === top) c = u > -0.2 ? ramp[4] : ramp[3];
              else if (y === top + 2) c = ramp[0];
              else if (y === top + 4 && Math.abs(x + 0.5 - cx) < hw - 1.1) c = wet > 0 ? CD[3] : CD[2];
              else if (y === SY) c = ramp[0];
              put(gg, x, y, c);
            }
          }
          for (let x = Math.round(cx - w / 2 + 1); x < Math.round(cx + w / 2 - 1); x++) put(gg, x, top, wet > 0 ? CD[3] : CD[1]);
          return;
        }
        for (let y = top; y <= SY; y++) {
          const rim = y < top + 2, hw = rim ? w / 2 + 0.6 : w / 2 - (y - top - 2) / (h - 2) * 1.2;
          for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
            const u = (x + 0.5 - cx) / hw * -useLs;
            let c = u > 0.45 ? ramp[3] : u > -0.35 ? ramp[2] : u > -0.8 ? ramp[1] : ramp[0];
            if (rim && y === top) c = u > 0 ? ramp[4] : ramp[3];
            if (!rim && y === top + 2) c = ramp[0];
            if (legCfg && legCfg.id === 2 && legCfg.planK === 'Cobalt Delft' && !rim && ((x + y) & 3) === 0) c = ramp[4];
            put(gg, x, y, c);
          }
        }
        for (let x = Math.round(cx - w / 2 + 1); x < Math.round(cx + w / 2 - 1); x++) put(gg, x, top, wet > 0 ? mix(HP_SOIL[0], WTR[0], 0.3 * wet) : HP_SOIL[1 + ((x + seed) & 1)]);
      };
      for (const P0 of pots) potCells(P0, 0, g0);

      // Pre-bake 3 sway poses (-0.12, 0, +0.12 rad) for each monstera leaf -> 20x faster frame loop!
      const mon = pots.find(p => p.kind === 'monstera');
      const bakedMon = [];
      if (mon) {
        const sorted = leafSpecs.slice().sort((p, q) => q.stem - p.stem);
        for (const lf of sorted) {
          const poses = [-0.11, 0, 0.11].map(da => {
            const a = lf.a + da, sx = mon.cx + Math.cos(lf.a) * 1.5, sy = mon.top;
            const ex = Math.round(sx + Math.cos(a) * lf.stem), ey = Math.round(sy + Math.sin(a) * lf.stem * 0.9);
            const baked = bakeLeaf(a + (lf.flip ? 0.25 : -0.25), lf.len, lf.wid, lf.flip, useLs, LEAF, n);
            return { sx: Math.round(sx), sy: Math.round(sy), ex, ey, pts: baked.pts, tipX: ex + baked.tipX, tipY: ey + baked.tipY };
          });
          bakedMon.push({ ph: lf.ph, poses });
        }
      }
      // Pre-bake cactus
      const cac = pots.find(p => p.kind === 'cactus');
      const bakedCac = cac ? bakeCactus(Math.round(cac.cx - 2), cac.top, cH, arms, useLs, CACT, cacFlower, FL) : null;
      // Snake plant blades (if Succulent Bar)
      const snake = pots.find(p => p.kind === 'snake');
      const gers = pots.filter(p => p.kind === 'geranium');
      const ivy = pots.find(p => p.kind === 'ivy');
      const strands = ivy ? strandSpecs.map(s => ({ x0: ivy.cx + s.off, dir: s.dir, len: s.len, ph: s.ph, up: s.up })) : [];

      const leafL = K.layer(n), LL = { n, d: leafL.d };
      const P_PER = 14;
      const taps = []; // { t, pot, x, y, id }
      let tapSeq = 0, dragX = 25, dragY = 12, dragAct = 0;

      const visitAt = (t) => {
        let tv = null;
        for (let i = taps.length - 1; i >= 0; i--) {
          if (taps[i].t <= t && t - taps[i].t < 7.5) { tv = { t0: taps[i].t, pot: taps[i].pot }; break; }
        }
        if (tv) return tv;
        const k = Math.floor((t - offC) / P_PER); if (k < 0) return null;
        const v = { t0: offC + k * P_PER, pot: pots[(k + (g.home ? 2 : seed)) % pots.length] };
        if (t - v.t0 >= 8.5 || taps.some(tp => tp.t <= t && tp.t > v.t0 - 8.5)) return null;
        return v;
      };

      // Fast watering can pixel part check (no Math.hypot)
      const canPart = (lx, ly) => {
        if (lx > -5 && lx < 5 && ly > -3.5 && ly < 4) return lx > 4 || ly > 3 ? 1 : ly < -2.5 ? 3 : lx < -3 ? 3 : 2;
        if (ly > -3.5 && ly < 4 && lx > -5.6 && lx <= -5) return 1;
        const hx_ = (lx - 1) * 0.8, hy = (ly + 4) * 1.4;
        if (ly < -4) { const r2 = hx_ * hx_ + hy * hy; if (r2 > 7.8 && r2 < 19.3) return 1; }
        if (ly < 2.5 && ly > -6 && lx < -5 && lx > -11 && Math.abs((ly - 2) - (lx + 5) * 0.9) < 0.9) return 2;
        if (lx < -10 && lx > -12.6 && ly > -7.8 && ly < -4.2) return lx < -11.8 ? 4 : 3;
        return 0;
      };

      const stamp = (pts, ox, oy) => {
        for (let i = 0; i < pts.length; i += 3) {
          const x = pts[i] + ox, y = pts[i + 1] + oy;
          if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = pts[i + 2];
        }
      };

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          if (taps.length >= 24) taps.shift();
          const tx = tp.x * n, ty = tp.y * n;
          let best = pots[0];
          for (const P0 of pots) if (Math.abs(P0.cx - tx) < Math.abs(best.cx - tx)) best = P0;
          taps.push({ t, pot: best, x: tx, y: ty, id: ++tapSeq });
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) { dragX = g.input.x * n; dragY = g.input.y * n; dragAct = Math.min(1, dragAct + dt * 6); }
        else dragAct = Math.max(0, dragAct - dt * 1.4);

        d.set(bg);

        // Clouds / Rain / Fairy lights / Conservatory beams / Bioluminescent motes
        if (!legCfg) {
          for (let k = 0; k < 2; k++) {
            const cx = wx0 + frac(cloudsX[k] + t * 0.006 * (k + 1)) * (wx1 - wx0 + 16) - 8, cy = cloudsY[k];
            for (const [ox, oy, rx, ry] of [[0, 0, 4.5, 1.6], [2.5, -1.2, 2.6, 1.6], [-2.2, -0.6, 2.2, 1.2]]) {
              K.ell(g, cx + ox, cy + oy, rx, ry, (x, y) => (skyCell[y * n + x] ? L.cloud : 0));
            }
          }
          if (lightK === 'Rainy') {
            for (let k = 0; k < 14; k++) {
              const rx = wx0 + 2 + ((k * 5 + seed) % (wx1 - wx0 - 4));
              const ry = 3 + Math.floor(frac(k * 0.23 + t * 0.55) * (SY - 5));
              if (skyCell[ry * n + rx]) { d[ry * n + rx] = hx('#b8cee6'); if (ry + 1 < SY && skyCell[(ry + 1) * n + rx]) d[(ry + 1) * n + rx] = hx('#8aa4c2'); }
            }
          } else if (lightK === 'Twilight') {
            // Warm glowing fairy lights strung across the top of the window
            for (let x = wx0 + 3; x <= wx1 - 3; x += 4) {
              const sag = Math.round(Math.sin((x - wx0) / (wx1 - wx0) * Math.PI) * 3.5);
              const tw = Math.sin(t * 4 + x) > 0;
              put(g, x, 4 + sag, tw ? hx('#fff0b0') : hx('#ffc068'));
              put(g, x + 1, 4 + sag, hx('#d89448'));
            }
          }
        } else if (legCfg.id === 0) {
          // Exo-Flora Dome: pulsing energy conduits along dome arch & sill + blinking alien colony beacons + orbital shuttle!
          const CD = legCfg.condP;
          // 1. Blinking horizon outpost spire beacons
          for (let b = 0; b < exoBeacons.length; b += 2) {
            const blink = Math.sin(t * 3.8 + b * 1.7) > 0;
            put(g, exoBeacons[b], exoBeacons[b + 1], blink ? CD[3] : CD[1]);
          }
          // 2. Distant orbital shuttle / atmospheric glider crossing the alien sky
          const shX = Math.round(frac(t * 0.08 + legCfg.lSeed * 0.01) * (n + 14) - 7);
          const shY = 15 + Math.round(Math.sin(t * 0.4) * 1.5);
          if (shX >= 3 && shX < n - 3 && skyCell[shY * n + shX]) {
            put(g, shX, shY, CD[3]);
            if (shX - 1 >= 3 && skyCell[shY * n + shX - 1]) put(g, shX - 1, shY, CD[2]);
            if (shX - 2 >= 3 && skyCell[shY * n + shX - 2]) put(g, shX - 2, shY, legCfg.skyP[4]);
          }
          // 3. Traveling energy pulses along dome arch rim conduits
          const ap = Math.floor(t * 28);
          for (let i = 0; i < exoArchPts.length; i += 2) {
            if (((i >> 1) - ap) % 9 === 0) put(g, exoArchPts[i], exoArchPts[i + 1], CD[3]);
          }
          // 4. Dual horizontal glowing energy conduits surging beneath the hydroponic deck sill
          const p1 = 3 + Math.floor(frac(t * 0.72) * (n - 7));
          const p2 = n - 4 - Math.floor(frac(t * 0.58 + 0.4) * (n - 7));
          for (let ox = -2; ox <= 2; ox++) {
            const col = ox === 0 ? CD[3] : CD[2];
            if (p1 + ox > 2 && p1 + ox < n - 3) put(g, p1 + ox, SY + 3, col);
            if (p2 + ox > 2 && p2 + ox < n - 3) put(g, p2 + ox, SY + 5, col);
          }
        } else if (legCfg.id === 2) {
          // Animated stained-glass prism sunbeams slanting across the conservatory!
          const shift = Math.sin(t * 0.7) * 3 + dragAct * (dragX - 25) * 0.4;
          const bCol = legCfg.glassP[4];
          for (let y = 2; y < SY; y += 2) {
            for (let s = 0; s < 3; s++) {
              const bx = Math.round(10 + s * 13 + y * 0.35 * -useLs + shift);
              if (bx >= 3 && bx < n - 3) d[y * n + bx] = mix(d[y * n + bx], bCol, 0.35);
            }
          }
        }

        const breeze = Math.sin(t * 0.7) * 0.5 + Math.sin(t * 1.9 + 1) * 0.25;
        const v = visitAt(t);
        let canX = 99, canY = 0, tip = 0, pouring = false, tgt = null;
        if (dragAct > 0.05) {
          // Player directly pilots the watering can!
          canX = dragX + 11; canY = clamp(dragY - 5, 3, 22);
          tip = 0.65 * dragAct; pouring = dragAct > 0.35;
          tgt = pots[0];
          for (const P0 of pots) if (Math.abs(P0.cx - dragX) < Math.abs(tgt.cx - dragX)) tgt = P0;
        } else if (v) {
          const a = t - v.t0; tgt = v.pot;
          const hx0 = tgt.cx + 11, hy0 = 4;
          const slideIn = ease(a / 1.2), slideOut = ease((a - 6.2) / 1.2);
          canX = hx0 + (1 - slideIn) * 30 + slideOut * 30; canY = hy0 + (1 - slideIn) * -3 + Math.sin(a * 2.2) * 0.4;
          tip = ease((a - 1.3) / 0.7) * (1 - ease((a - 5.4) / 0.7)) * 0.75;
          pouring = a > 1.8 && a < 5.6;
        }

        // 1. Monstera (pre-baked leaf poses = blazing fast!)
        const tipPts = [];
        if (mon) {
          const hit = (tgt === mon && pouring) ? 1 : 0;
          for (let k = 0; k < bakedMon.length; k++) {
            const bm = bakedMon[k];
            const sw = breeze * 0.8 + Math.sin(t * 1.3 + bm.ph) * 0.5 + (hit ? Math.sin(t * 10 + bm.ph) * 0.6 : 0);
            const pi = sw < -0.35 ? 0 : sw > 0.35 ? 2 : 1;
            const ps = bm.poses[pi];
            X.line(g, ps.sx, ps.sy, ps.ex, ps.ey, LEAF[2]);
            stamp(ps.pts, ps.ex, ps.ey);
            tipPts.push([ps.tipX, ps.tipY, ps.ex, ps.ey]);
          }
        }
        // 2. Cactus (pre-baked!)
        if (bakedCac) {
          const jiggle = (tgt === cac && pouring && (Math.floor(t * 8) & 1)) ? 1 : 0;
          stamp(bakedCac, jiggle, 0);
        }
        // 3. Snake plant (for Succulent Bar collection)
        if (snake) {
          for (let k = -2; k <= 2; k++) {
            const h = 16 - Math.abs(k) * 3, bx = Math.round(snake.cx + k * 1.5), sw = Math.round(breeze * 1.2 + Math.sin(t * 1.4 + k) * 0.6);
            for (let y = 0; y < h; y++) {
              const x = bx + Math.round(sw * (y / h));
              const col = (y % 3 === 0) ? LEAF[4] : LEAF[3];
              put(g, x - 1, snake.top - y, LEAF[0]);
              put(g, x, snake.top - y, col);
              put(g, x + 1, snake.top - y, y < h - 2 ? LEAF[5] : LEAF[0]);
            }
          }
        }
        // 4. Geranium(s) (with bloom burst when watered or tapped!)
        for (let gi = 0; gi < gers.length; gi++) {
          const ger = gers[gi], gx = ger.cx, gb = ger.top;
          let bloomBoost = (tgt === ger && pouring) ? 1 : 0;
          for (let i = Math.max(0, taps.length - 4); i < taps.length; i++) if (taps[i].pot === ger && t - taps[i].t < 3.5) bloomBoost = 1;
          for (const hd of headSpecs) {
            const sw = Math.sin(t * 1.1 + hd.ph + gi) * 0.8 + breeze * 1.2, fx = gx + hd.dx + sw, fy = gb - hd.h;
            X.line(LL, Math.round(gx + hd.dx * 0.4), gb - 1, Math.round(fx), Math.round(fy), LEAF[2]);
          }
          for (const [ox, oy, r] of gleaves) K.ell(LL, gx + ox + breeze * 0.4, gb - oy, r, r * 0.8, (x, y, nx, ny) => (nx * -useLs > 0.1 ? LEAF[4] : LEAF[3]));
          commitBox(g, leafL, LEAF[0], gx - 10, gb - 18, gx + 10, gb);
          for (const hd of headSpecs) {
            const sw = Math.sin(t * 1.1 + hd.ph + gi) * 0.8 + breeze * 1.2, fx = gx + hd.dx + sw, fy = gb - hd.h;
            const r = bloomBoost ? 3.5 : 3.0;
            K.ell(LL, fx, fy, r, r * 0.88, (x, y, nx, ny) => (nx * -useLs - ny > 0.45 ? FL[3] : ((x + y) & 3) === 0 ? FL[1] : FL[2]));
          }
          commitBox(g, leafL, FL[0], gx - 11, gb - 19, gx + 11, gb);
        }
        // 5. Ivy
        if (ivy) {
          for (const st of strands) {
            let x = st.x0, y = ivy.top + 1;
            const pts = [];
            if (st.up) { for (let q = 0; q < 6; q++) pts.push([x + st.dir * q * 1.2 + Math.sin(t * 1.2 + st.ph + q) * 0.3 * q / 6, y - q * 0.8]); }
            else {
              for (let q = 0; q < 4; q++) pts.push([x + st.dir * q * 1.1, y - 0.5 + q * 0.3]);
              const ex = pts[3][0], ey = SY + 3; pts.push([ex + st.dir * 0.5, ey]);
              for (let q = 1; q <= st.len; q++) { const sway = (Math.sin(t * 1.4 + st.ph + q * 0.3) * 0.7 + breeze) * (q / st.len) * 1.6; pts.push([ex + st.dir * 0.5 + sway, ey + q]); }
            }
            for (let q = 1; q < pts.length; q++) X.line(LL, Math.round(pts[q - 1][0]), Math.round(pts[q - 1][1]), Math.round(pts[q][0]), Math.round(pts[q][1]), IVY[1]);
            for (let q = 2; q < pts.length; q += 2) {
              const [lx, ly] = pts[q], sd = (q >> 1) & 1 ? 1 : -1, ox = Math.round(lx) + sd, oy = Math.round(ly);
              put(LL, ox, oy, IVY[3]); put(LL, ox + sd, oy, -useLs * sd > 0 ? IVY[3] : IVY[2]); put(LL, ox, oy - 1, IVY[2]); put(LL, ox, oy + 1, IVY[2]);
            }
          }
          commitBox(g, leafL, IVY[0], ivy.cx - 17, ivy.top - 8, ivy.cx + 17, n - 1);
        }

        // 6. Pots with wet soil
        for (const P0 of pots) {
          const wa = (tgt === P0 && pouring) || taps.some(tp => tp.pot === P0 && t - tp.t < 4.5) ? 1 : 0;
          potCells(P0, wa, g);
        }

        // 7. Tap bloom sparkles & bioluminescent fireflies (Moonlit Terrarium) / parchment moth (Herbarium)
        for (let i = Math.max(0, taps.length - 4); i < taps.length; i++) {
          const tp = taps[i], age = t - tp.t;
          if (age < 0 || age > 1.8) continue;
          for (let q = 0; q < 8; q++) {
            const ang = (q / 8) * TAU + age * 1.5, r = 1.5 + age * 7;
            const sx = Math.round(tp.pot.cx + Math.cos(ang) * r), sy = Math.round(tp.pot.top - 5 + Math.sin(ang) * r * 0.7 - age * 4);
            put(g, sx, sy, age < 0.7 ? FL[3] : WTR[2]);
          }
        }
        if (legCfg && legCfg.id === 1) {
          // Moonlit Terrarium fireflies attracted toward pointer when dragging!
          for (let k = 0; k < 10; k++) {
            const bx = 6 + K.hash(k, 4, legCfg.lSeed) * 38 + Math.sin(t * (1.2 + k * 0.2) + k * 3) * 4;
            const by = 8 + K.hash(k, 5, legCfg.lSeed) * 26 + Math.cos(t * (1.5 + k * 0.15) + k) * 3;
            const fx = Math.round(bx + (dragX - bx) * dragAct * 0.55), fy = Math.round(by + (dragY - by) * dragAct * 0.55);
            const bright = Math.sin(t * 4 + k * 2.1) > -0.2;
            put(g, fx, fy, bright ? FL[3] : FL[2]);
          }
        } else if (legCfg && legCfg.id === 0) {
          // Exo-Flora Dome: tiny glowing holo-pollen motes drifting up from energized hydroponic pods
          const CD = legCfg.condP;
          for (let k = 0; k < 6; k++) {
            const px = Math.round(6 + K.hash(k, 3, legCfg.lSeed) * 38 + Math.sin(t * 1.4 + k * 2) * 2.2);
            const py = Math.round(SY - 4 - frac(t * 0.25 + k * 0.17) * 20);
            if (py > 4) put(g, px, py, (k & 1) ? CD[3] : FL[3]);
          }
        }

        // 8. Leaf water drop
        if (tipPts.length) {
          const per = 6.5, k = Math.floor(t / per), a = t - k * per, lp = tipPts[(k + seed) % tipPts.length];
          if (lp && a < 3.2) {
            const [tx, ty, bx, by] = lp;
            let x, y;
            if (a < 1.8) { const f = ease(a / 1.8); x = bx + (tx - bx) * (0.25 + 0.75 * f); y = by + (ty - by) * (0.25 + 0.75 * f); }
            else if (a < 2.4) { x = tx; y = ty + 0.5; }
            else { x = tx; y = ty + 0.5 + (a - 2.4) * (a - 2.4) * 60; }
            if (y < SY - 0.5) { put(g, Math.round(x), Math.round(y), WTR[2]); put(g, Math.round(x), Math.round(y) + 1, WTR[1]); }
            else { put(g, Math.round(x) - 1, SY - 1, WTR[2]); put(g, Math.round(x) + 1, SY - 1, WTR[2]); }
          }
        }

        // 9. Watering can (or futuristic hover-irrigator drone in Exo-Flora Dome / moon-mister cloud in Moonlit Terrarium!)
        if ((v || dragAct > 0.05) && canX < n + 14) {
          if (legCfg && legCfg.id === 0) {
            // Sleek autonomous futuristic hover-irrigator drone with thrusters & ionized nutrient beam!
            const HW = legCfg.hwP, CD = legCfg.condP;
            const dx = clamp(Math.round(canX - 11), 7, n - 8), dy = clamp(Math.round(canY + 4 + Math.sin(t * 4) * 0.6), 7, 19);
            // Drone metallic saucer chassis + stabilizer wings
            rect(g, dx - 5, dy, 11, 2, HW[2]);
            rect(g, dx - 3, dy - 2, 7, 2, HW[3]);
            rect(g, dx - 2, dy - 3, 5, 1, HW[4]);
            rect(g, dx - 3, dy + 2, 7, 1, HW[0]);
            // Glowing energy optic visor & wingtip nav lights
            rect(g, dx - 2, dy - 1, 5, 1, CD[3]);
            put(g, dx - 5, dy, CD[3]); put(g, dx + 5, dy, CD[3]);
            // Flickering dual ion thrusters underneath
            const thr = (Math.floor(t * 14) & 1);
            put(g, dx - 3, dy + 3, CD[2 + thr]); put(g, dx + 3, dy + 3, CD[2 + thr]);
            if (pouring && tgt) {
              // Shimmering ionized nutrient mist & scan cone onto the target exo-pod!
              const y0 = dy + 3, y1 = tgt.top - 1;
              for (let y = y0; y <= y1; y++) {
                const spread = 1 + Math.floor((y - y0) / Math.max(1, y1 - y0) * 2.2);
                for (let ox = -spread; ox <= spread; ox++) {
                  const h = frac((y - t * 24) * 0.24 + ox * 0.37);
                  if (h < 0.42) put(g, dx + ox, y, h < 0.16 ? CD[3] : CD[2]);
                }
              }
              const sp = Math.floor(t * 10) & 1; put(g, dx - 2 - sp, y1, CD[3]); put(g, dx + 2 + sp, y1, CD[3]);
            }
          } else if (legCfg && legCfg.id === 1) {
            // Luminous hovering moon-mister cloud inside the dome (never clips the glass!)
            const mx = clamp(Math.round(canX - 11), 8, n - 9), my = clamp(Math.round(canY + 4), 7, 18);
            K.ell(g, mx, my, 4.5, 2.2, FL[2]);
            K.ell(g, mx - 1.5, my - 1, 2.6, 1.6, FL[3]);
            K.ell(g, mx + 2, my - 0.5, 2.4, 1.5, FL[3]);
            if (pouring && tgt) {
              for (let y = my + 2; y <= tgt.top - 1; y++) for (const ox of [-2, 0, 2]) {
                const h = frac((y - t * 18) * 0.25 + ox * 0.31);
                if (h < 0.5) put(g, mx + ox, y, h < 0.2 ? FL[3] : FL[2]);
              }
            }
          } else {
            const ang = -tip, ca = Math.cos(ang), sa = Math.sin(ang);
            const yMin = Math.max(0, Math.floor(canY - 12)), yMax = Math.min(n - 1, Math.ceil(canY + 11));
            const xMin = Math.max(0, Math.floor(canX - 14)), xMax = Math.min(n - 1, Math.ceil(canX + 12));
            for (let y = yMin; y <= yMax; y++) for (let x = xMin; x <= xMax; x++) {
              const dx = x + 0.5 - canX, dy = y + 0.5 - canY, lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca, pt = canPart(lx, ly);
              if (pt) LL.d[y * n + x] = CAN[pt];
            }
            commitBox(g, leafL, CAN[0], xMin - 1, yMin - 1, xMax + 1, yMax + 1);
            if (pouring && tgt) {
              const rx = canX + (-11.4 * ca + 6 * sa), ry = canY + (-11.4 * sa - 6 * ca);
              const sx = Math.round(rx), y0 = Math.max(0, Math.round(ry) + 1), y1 = tgt.top - 1;
              for (let y = y0; y <= y1; y++) for (const ox of [-1, 0, 1]) {
                const h = frac((y - t * 22) * 0.23 + ox * 0.37);
                if (h < 0.65) put(g, sx + ox, y, h < 0.25 ? WTR[2] : WTR[1]);
              }
              const sp = Math.floor(t * 8) & 1; put(g, sx - 2 - sp, y1, WTR[2]); put(g, sx + 2 + sp, y1 - 1, WTR[1]);
            }
          }
        }

        // Rare Find (Standard prints only): Tier 1 Sun Catcher / Tier 2 Hummingbird
        if (!legCfg && rf.tier === 1) {
          // Hanging crystal prism sun-catcher in the upper window casting dancing pastel rainbow glints!
          const px = clamp(barX + (useLs < 0 ? -9 : 9), wx0 + 4, wx1 - 4);
          const sway = Math.round(Math.sin(t * 1.6) * 1.2);
          const cx0 = px + sway, cy0 = 10;
          for (let y = 1; y < cy0 - 2; y++) put(g, px + Math.round(sway * (y / cy0)), y, 0xff62a8d8); // brass chain
          put(g, cx0, cy0 - 2, 0xffffffff);
          put(g, cx0 - 1, cy0 - 1, 0xfff8d898); put(g, cx0, cy0 - 1, 0xffffffff); put(g, cx0 + 1, cy0 - 1, 0xfff0b0f8);
          put(g, cx0 - 2, cy0, 0xfff0a0d0); put(g, cx0 - 1, cy0, 0xffffffff); put(g, cx0, cy0, 0xffd0f8ff); put(g, cx0 + 1, cy0, 0xffa8f0ff); put(g, cx0 + 2, cy0, 0xffe8c0ff);
          put(g, cx0 - 1, cy0 + 1, 0xff88d8ff); put(g, cx0, cy0 + 1, 0xffffffff); put(g, cx0 + 1, cy0 + 1, 0xffa0c8ff);
          put(g, cx0, cy0 + 2, 0xffd8f0ff);
          // Dancing prism light flecks cast onto the window sill
          for (let q = 0; q < 4; q++) {
            const gx = clamp(cx0 + (q - 1.5) * 4 + Math.sin(t * 2.1 + q) * 2.5, 4, n - 5);
            const gy = clamp(SY + 1 + (q & 1), 0, n - 1);
            if (Math.sin(t * 3.4 + q * 1.7) > -0.3) put(g, Math.round(gx), gy, q === 0 ? 0xffa090ff : q === 1 ? 0xff78e0ff : q === 2 ? 0xffffd880 : 0xfff0a8ff);
          }
        } else if (!legCfg && rf.tier === 2) {
          // Jewel-toned Hummingbird hovering & sipping by the blooms (safe teal-emerald, zero #1afe49)
          const hx0 = clamp(Math.round(n * 0.5 + Math.sin(t * 1.1) * 12), 7, n - 8);
          const hy0 = clamp(Math.round(14 + Math.sin(t * 2.6) * 3.2), 6, SY - 14);
          const dir = Math.cos(t * 1.1) >= 0 ? 1 : -1;
          const wf = (Math.floor(t * 20) & 1);
          const em1 = 0xff4c8a20, em2 = 0xff70b836, em3 = 0xff9ce06a, ruby = 0xff4832e0, wing = 0xfff2e8d8, inkH = 0xff161a24;
          // Body & head
          put(g, hx0, hy0, em2); put(g, hx0 + dir, hy0, em3); put(g, hx0 - dir, hy0 + 1, em1);
          put(g, hx0 - dir * 2, hy0 + 2, em1); put(g, hx0 - dir * 3, hy0 + 2, inkH); // forked tail
          put(g, hx0 + dir, hy0 - 1, em3); put(g, hx0 + dir * 2, hy0 - 1, em2); // head
          put(g, hx0 + dir * 2, hy0, ruby); // ruby throat!
          put(g, hx0 + dir * 2, hy0 - 1, inkH); // bright eye dot
          // Needle beak
          put(g, hx0 + dir * 3, hy0 - 1, inkH); put(g, hx0 + dir * 4, hy0 - 1, 0xff9090a0);
          // Rapidly blurring wings
          if (wf) {
            put(g, hx0 - dir, hy0 - 2, wing); put(g, hx0, hy0 - 2, wing); put(g, hx0 - dir * 2, hy0 - 3, 0xffd0e8f4);
          } else {
            put(g, hx0 - dir, hy0 - 1, wing); put(g, hx0 - dir * 2, hy0, 0xffd0e8f4); put(g, hx0, hy0 + 1, wing);
          }
        }
      };
    },
  });
})();

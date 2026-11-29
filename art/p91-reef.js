// Daily issue: from collections-replacements/lab/public/js/p91-reef.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Reef: life in and on the sea, drawn big in chunky cells: sea otters floating in a calm cove, a sea turtle
// gliding through sunlit currents, and the view out of a little submarine's porthole. Each responds immediately to
// taps and drags and carries 3 transformative Legendary editions (1/400 total). Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Sea Floor' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal, WHITE = 0xffffffff;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);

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
  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const pickU = (g, u, home, opts) => { if (g.home) return home; let s = 0; for (const o of opts) s += o[1]; let r = u * s; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };

  // Precomputed 4x4 Bayer dither offset in [-0.25, 0.25] for fast zero-call dithering
  const DITH = Float32Array.from({ length: 16 }, (_, i) => (X.dith4(i & 3, i >> 2) - 0.5) * 0.5);
  const rampD = (Rm, v, x, y) => { const i = Math.floor(v + DITH[((y & 3) << 2) | (x & 3)]); return Rm[i < 0 ? 0 : i >= Rm.length ? Rm.length - 1 : i]; };

  // Tight-box K.commit: outlines and commits only inside [x0..x1, y0..y1], clearing L.d inside that box
  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = x0 < 0 ? 0 : x0; y0 = y0 < 0 ? 0 : y0;
    x1 = x1 >= n ? n - 1 : x1; y1 = y1 >= n ? n - 1 : y1;
    if (ink) {
      for (let y = y0; y <= y1; y++) {
        const row = y * n;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (s[i]) continue;
          if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (s[i]) { d[i] = s[i]; s[i] = 0; }
      }
    }
  }
  const RING_N = 48;
  const RING_C = Float32Array.from({ length: RING_N }, (_, q) => Math.cos(q / RING_N * TAU));
  const RING_S = Float32Array.from({ length: RING_N }, (_, q) => Math.sin(q / RING_N * TAU));

  // =========================================================================================================
  // 1. SEA OTTERS
  // Light: low coastal sun (or silver coastal mist / indigo crescent moon) over the far headland. Warm key
  // light rims the otters' heads, chests, paws and pups; the cove mirrors the sky toward shore and deepens
  // to cool teal in the foreground. Pale faces, pup fur and water glints are the brightest values.
  // =========================================================================================================
  const SO_LIGHT = {
    Golden: {
      sky: pal('#7996be #98a8c4 #bcb6bc #dfc3aa #f2d2a0 #fae4b8'),
      water: pal('#122c3c #193a4d #224a5e #2e5d6e #43707b #628082 #8d9381 #bca786 #e0c298'),
      rock: pal('#28222e #3d3338 #564844 #786250 #9f815f #c8a474'),
      green: pal('#1b2828 #283a32 #3a4e3a #506440 #6e7b48'),
      sand: pal('#a89070 #c8aa80 #e4c898'),
      sun: hx('#fff7df'), glint: hx('#ffeab2'), key: hx('#ffdfa4'), ink: hx('#140d14'), night: 0, mist: 0,
    },
    Clear: {
      sky: pal('#467ec0 #6094cc #7caad6 #9cc0e0 #bcd6e8 #dce8ea'),
      water: pal('#0c2e44 #113c56 #174c6a #205e7c #2d728c #428898 #609ea6 #84b6b6 #aed0ca'),
      rock: pal('#242630 #383842 #4e4e54 #6c6662 #928674 #bca988'),
      green: pal('#163022 #1e422a #2c5634 #3e6e3e #588648'),
      sand: pal('#c0aa84 #dcc49a #f2e0b8'),
      sun: hx('#fffdf0'), glint: hx('#fff7d8'), key: hx('#fff0cc'), ink: hx('#10141c'), night: 0, mist: 0,
    },
    Rosy: {
      sky: pal('#4b4c7a #6a5d8a #8e6c95 #b87c96 #dc9298 #f2b29e'),
      water: pal('#131932 #1b2342 #262f54 #343c64 #464a72 #5e587a #7c6680 #a07886 #c68e8e'),
      rock: pal('#1e1a2c #2d2638 #403546 #584650 #785b5c #9c7464'),
      green: pal('#1c1e28 #262c34 #303a3c #3e4b44 #545d4e'),
      sand: pal('#a27e7e #c2968a #e0b49e'),
      sun: hx('#fff1de'), glint: hx('#ffd4b6'), key: hx('#ffcba8'), ink: hx('#160e1a'), night: 0, mist: 0,
    },
    Misty: {
      sky: pal('#6c7b8c #808f9e #96a4b0 #acb6be #c2c9cc #d6dad8'),
      water: pal('#14202b #1b2a37 #243644 #2f4350 #3d525e #4f626c #65767c #7f8e90 #9ca8a6'),
      rock: pal('#1e262e #2c3640 #3e4a52 #546264 #707e7a #8e9c90'),
      green: pal('#1a2626 #243330 #30423a #425442 #586a4c'),
      sand: pal('#8a897c #a6a394 #c2beb0'),
      sun: 0, glint: hx('#ccd4d0'), key: hx('#e6eae4'), ink: hx('#11161c'), night: 0, mist: 1,
    },
    Moonlit: {
      sky: pal('#0a1026 #101836 #182348 #22305a #2e406e #405584'),
      water: pal('#070d1e #0b142c #101e3c #172a4e #203860 #2d4a74 #3f608a #5b7ca4 #8ca8c8'),
      rock: pal('#0d1222 #161d32 #222b44 #323e58 #485872 #687c94'),
      green: pal('#0b1620 #12222c #1b3038 #284248 #3c5a5c'),
      sand: pal('#344258 #4d6078 #6c829a'),
      sun: hx('#eef4ff'), glint: hx('#c4daf4'), key: hx('#d8e8ff'), ink: hx('#060a16'), night: 1, mist: 0,
    },
  };
  const SO_FUR = {
    Chestnut: { b: pal('#24161a #422a24 #644230 #8b5e3c #b48050'), f: pal('#4e3c32 #7a644e #a48a6c #caaeb0 #e6cfa8').map((c, i) => i === 3 ? hx('#c8ac88') : c) },
    Honey:    { b: pal('#301c12 #58351c #825228 #ac743a #d49c56'), f: pal('#5a4630 #886e4c #b29670 #d6bc92 #f2dfb6') },
    Silver:   { b: pal('#1e1f28 #363844 #545664 #787c8a #a4a8b4'), f: pal('#585862 #82828a #aeaeb2 #d4d4d2 #f2f0ea') },
    Cinnamon: { b: pal('#2c1414 #56261c #843e28 #b25e38 #da8652'), f: pal('#5a3d34 #886250 #b68d74 #dab89c #f4dac2') },
  };
  const SO_PUP = pal('#6e5a40 #a08660 #ccb288 #ead4aa #fceec8');
  const SO_STONE = pal('#343d4c #525d6c #788690 #a4b0b4');
  const SO_SHELL = pal('#6a3438 #b66660 #e49e8a #fae0c8');
  const SO_KELP = pal('#242a10 #404016 #625c20 #887e30 #b2a44a');
  const SO_URCHIN = pal('#2a1228 #582048 #94366c #d05c8e #f69ec0');
  const GULL = [K.spr(['kg.....gk', '.gg...gg.', '...gwg...']), K.spr(['.........', 'kgggwgggk', '...www...']), K.spr(['.........', '..ggwgg..', 'kg.www.gk'])];
  const GULL_C = { k: hx('#242632'), g: hx('#7e8896'), w: hx('#f2f0ea') };

  // Legendary palettes for Sea Otters
  const SO_DOCK = {
    'Titanium Amber': {
      bay: pal('#0b0f18 #151d2b #232f42 #37475e #546982 #8298b0'),
      pool: pal('#060b16 #0a1324 #101e36 #182d4c #244064 #36587e'),
      glow: pal('#381608 #742e0c #b85614 #f08e24 #ffd062 #fff5be'),
      sec: pal('#0c2c3e #185c78 #38a8c8 #8ee8fa'),
      fur: pal('#181f2c #2c384c #4b5e76 #7c92ac #bccdde'),
      face: pal('#384458 #5c6e84 #8ca0b6 #c0d4e4 #eef6fc'),
      ink: hx('#090d16'),
    },
    'Cobalt Reactor': {
      bay: pal('#090e1a #121c30 #1f2e4a #324668 #4e688e #7a98bc'),
      pool: pal('#050a18 #08132a #0d1f42 #142f5e #1e447c #2c5e9c'),
      glow: pal('#082034 #10466a #1c7aa8 #3ec0e4 #8cf0ff #e4feff'),
      sec: pal('#3a1808 #823810 #d8741e #ffc458'),
      fur: pal('#141c2e #263654 #445e84 #7694ba #bdd2ec'),
      face: pal('#344460 #587092 #88a4c6 #bdd4ec #edf6ff'),
      ink: hx('#070b16'),
    },
    'Crimson Foundry': {
      bay: pal('#120c12 #20161e #32222c #4a3440 #684c58 #92727e'),
      pool: pal('#0b0810 #140e1c #20162c #302240 #443056 #5e4470'),
      glow: pal('#2c0a10 #64161e #ac2c2c #eb563c #ff9a68 #ffe6be'),
      sec: pal('#142c38 #285c70 #4ca4b8 #9ce8f4'),
      fur: pal('#1c161e #342834 #564250 #866c7a #c4aab6'),
      face: pal('#443844 #6c5a68 #9c8894 #ccb8c2 #f4eaee'),
      ink: hx('#0d080e'),
    },
  };
  const SO_BIOL = {
    'Electric Cyan': { glow: pal('#0c3852 #146a88 #26a8be #68e0ea #d2fcff'), aur: pal('#14284c #1e5a7c #2ca4b0 #7ee4dc'), water: pal('#050a18 #071126 #0a1a36 #102648 #18365e #244a76'), fur: pal('#0b1020 #162238 #243854 #3e6082 #7cb4d0') },
    'Violet Tide':   { glow: pal('#2c124c #562484 #8e44c2 #c880f0 #f2d4ff'), aur: pal('#1c1442 #4a2476 #8c48b8 #dca0f4'), water: pal('#080818 #0d0e28 #15163a #1f2050 #2c2e68 #3e4082'), fur: pal('#0e0c1e #1e1c36 #323052 #54527e #9892c2') },
    'Amber Spark':   { glow: pal('#441c0c #843c12 #ca6e1e #f4ae46 #fff0a8'), aur: pal('#241838 #5a2c44 #a85442 #f0a458'), water: pal('#080c18 #0d1426 #141e36 #1e2c4a #2b3d60 #3c5278'), fur: pal('#10101c #221e2e #3a3444 #62565c #a89688') },
  };
  const SO_TRON = {
    'Cyan Pulse': {
      sky: pal('#040512 #080920 #101036 #1b1750 #2a1f6c'),
      neon: pal('#082438 #105074 #1a94c2 #3ce4fa #c2fdff'),
      acc: pal('#2e0a2a #6e165e #c22c9a #ff58d6 #ffc8f4'),
      body: pal('#050816 #0a1128 #121e42 #1e3264 #2e4e8e'),
      face: pal('#0c1830 #162c52 #24487a #3872a8 #74d4f4'),
      ink: hx('#3ce4fa'),
    },
    'Solar Amber': {
      sky: pal('#050412 #0c0820 #180e34 #281648 #3e2058'),
      neon: pal('#341206 #722c0c #c25814 #ff9e28 #ffea96'),
      acc: pal('#082234 #125276 #2298c4 #52e8ff #ccfaff'),
      body: pal('#090714 #140f24 #221a3a #382854 #543a72'),
      face: pal('#1e1424 #382236 #5c3642 #9c5838 #f8b454'),
      ink: hx('#ff9e28'),
    },
    'Hyper Magenta': {
      sky: pal('#060412 #0f0722 #1e0d38 #321450 #4a1c68'),
      neon: pal('#2c0828 #68125c #b4269c #f650dc #ffc8f8'),
      acc: pal('#082636 #125c7c #24a4cc #5ceeff #d2fdff'),
      body: pal('#080514 #120c28 #201542 #342264 #4e348c'),
      face: pal('#1c1030 #341c54 #582c82 #9444b8 #f08ce8'),
      ink: hx('#f650dc'),
    },
  };

  add({
    name: 'Sea Otters', countTraits: ["Raft","Coat","Light","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap an otter to make it roll with a splash, tap the cove to toss a shell, or drag across the water to stir ripples.',
    recipe: 'Sea otters floating on their backs in a calm cove, holding paws or cradling a pup in bull kelp while one knocks a shell on a stone and another washes its face. Raft layout, coat, light, shoreline and rare Legendaries transform each print.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Sea Otters', ['Mecha Drydock', 'Starlight Biolume', 'Hardlight Cove']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard trait rolls (always consumed from R/seed identically regardless of leg)
      const raftK  = pickU(g, mixU(seed, 61), 'Pair', [['Pair', 34], ['Trio', 26], ['Kelp Cradle', 24], ['Cove Raft', 16]]);
      const coatK  = pickU(g, mixU(seed, 62), 'Chestnut', [['Chestnut', 34], ['Honey', 28], ['Silver', 22], ['Cinnamon', 16]]);
      const lightK = pickU(g, mixU(seed, 63), 'Golden', [['Golden', 30], ['Clear', 24], ['Rosy', 20], ['Misty', 14], ['Moonlit', 12]]);
      const shoreK = pickU(g, mixU(seed, 64), 'Boulders', [['Boulders', 28], ['Sea Stack', 24], ['Pine Point', 22], ['Lighthouse', 14], ['Snowy Cove', 12]]);

      // Legendary-specific sub-traits from leg.R
      let lChas = '', lGant = '', lProt = '', lBloom = '', lSky = '', lDetail = '', lSpec = '', lHorz = '', lSig = '';
      let legRaft = raftK, legFlip = 1;
      let rf = { tier: 0, label: 'None', R: null };
      let trVisK = 'Pebble', skyVisK = 'Calm Sky';
      if (leg) {
        const LR = leg.R;
        legRaft = wpick(LR, [['Pair', 36], ['Trio', 32], ['Kelp Cradle', 32]]);
        legFlip = LR() < 0.5 ? 1 : -1;
        if (leg.id === 0) {
          lChas = wpick(LR, [['Titanium Amber', 38], ['Cobalt Reactor', 34], ['Crimson Foundry', 28]]);
          lGant = wpick(LR, [['Crane Truss', 38], ['Plasma Vents', 34], ['Telemetry Wall', 28]]);
          lProt = wpick(LR, [['Hazard Strobes', 52], ['Holo Scan', 48]]);
          T(g, 'Chassis', lChas); T(g, 'Gantry', lGant); T(g, 'Protocol', lProt); T(g, 'Raft', legRaft);
        } else if (leg.id === 1) {
          lBloom  = wpick(LR, [['Electric Cyan', 36], ['Violet Tide', 34], ['Amber Spark', 30]]);
          lSky    = wpick(LR, [['Aurora', 38], ['Comet Night', 32], ['Full Moon', 30]]);
          lDetail = wpick(LR, [['Lantern Jellies', 50], ['Star Wake', 50]]);
          T(g, 'Bloom', lBloom); T(g, 'Sky', lSky); T(g, 'Glow', lDetail); T(g, 'Raft', legRaft);
        } else {
          lSpec = wpick(LR, [['Cyan Pulse', 38], ['Solar Amber', 34], ['Hyper Magenta', 28]]);
          lHorz = wpick(LR, [['Sliced Sun', 38], ['Wire Peaks', 34], ['Data Towers', 28]]);
          lSig  = wpick(LR, [['Light Cycles', 52], ['Pulse Wave', 48]]);
          T(g, 'Spectrum', lSpec); T(g, 'Horizon', lHorz); T(g, 'Signal', lSig); T(g, 'Raft', legRaft);
        }
      } else {
        rf = rareOf(g, 'Sea Otters', 'Golden Abalone', 'Harbor Seal');
        const E = extraOf(g, 'Sea Otters');
        trVisK = g.home ? 'Pebble' : wpick(E, [['Pebble', 24], ['Clam Shell', 22], ['Starfish', 20], ['Glass Float', 18], ['Sea Urchin', 16]]);
        skyVisK = g.home ? 'Calm Sky' : wpick(E, [['Calm Sky', 28], ['Pelican', 22], ['Sailboat', 20], ['Rainbow Mist', 16], ['Puffin', 14]]);
        T(g, 'Rare Find', rf.label);
        T(g, 'Raft', raftK); T(g, 'Coat', coatK); T(g, 'Light', lightK); T(g, 'Shore', shoreK);
        T(g, 'Treasure', trVisK); T(g, 'Sky Visitor', skyVisK);
      }

      const activeRaft = leg ? legRaft : raftK;
      const Lt = SO_LIGHT[lightK];
      const FUR = leg ? (
        leg.id === 0 ? { b: SO_DOCK[lChas].fur, f: SO_DOCK[lChas].face } :
        leg.id === 1 ? { b: SO_BIOL[lBloom].fur, f: pal('#2c3c5c #4a6288 #7292b8 #a4c2de #d6e8f8') } :
        { b: SO_TRON[lSpec].body, f: SO_TRON[lSpec].face }
      ) : SO_FUR[coatK];
      const INK = leg ? (leg.id === 0 ? SO_DOCK[lChas].ink : leg.id === 1 ? hx('#060916') : SO_TRON[lSpec].ink) : Lt.ink;
      const PUP_R = leg ? (leg.id === 2 ? SO_TRON[lSpec].acc : leg.id === 1 ? SO_BIOL[lBloom].glow : SO_DOCK[lChas].glow.slice(1, 6)) : SO_PUP;

      const H = leg ? 15 : activeRaft === 'Pair' ? (g.home ? 13 : R.int(12, 14)) : activeRaft === 'Kelp Cradle' ? 12 : 11;
      const sunSide = leg ? legFlip : (g.home ? 1 : R.sign());
      const sunX = leg ? (sunSide > 0 ? 35 : 15) : Lt.sun ? (sunSide > 0 ? (g.home ? 40 : R.int(36, 44)) : R.int(6, 14)) : -99;
      const sunY = H - (g.home ? 4 : R.int(3, 5));
      const sx = (leg ? sunSide : Lt.sun ? sunSide : sunSide * 0.3);
      const LV = [0.55 * sx, -0.62, 0.56];
      const cel = (nx, ny, T4) => K.cel(nx, ny, LV, T4);

      const SK = Lt.sky, W = Lt.water;
      const RK = Lt.rock.map(c => mix(c, SK[5], 0.06)), GR = Lt.green.map(c => mix(c, SK[5], 0.22));
      const BG = new Uint32Array(n * n), bgG = { n, d: BG }, shore = new Uint8Array(n * n);
      const shoreRef = new Uint32Array(n * 6);
      const pointSide = g.home ? -1 : -sunSide;
      const stars = [];

      // ---- Build static background (sky + shore / legendary canvas) ------------------------------------
      if (!leg) {
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) BG[y * n + x] = rampD(SK, (y + 0.5) / H * (SK.length - 0.3), x, y);
        if (Lt.night) {
          for (let i = 0; i < 18; i++) {
            const sx0 = R.int(1, n - 2), sy0 = R.int(0, H - 3);
            stars.push({ x: sx0, y: sy0, ph: R.range(0, TAU) });
            BG[sy0 * n + sx0] = SK[5];
          }
          // Crescent moon
          K.glow(bgG, sunX + 0.5, sunY + 0.5, 8, Lt.sun, 3, 0.32);
          X.disc(bgG, sunX + 0.5, sunY + 0.5, 2.7, Lt.sun);
          X.disc(bgG, sunX + 0.5 - sunSide * 1.4, sunY + 0.2, 2.2, SK[1]);
        } else if (Lt.sun) {
          K.glow(bgG, sunX + 0.5, sunY + 0.5, 9, Lt.sun, 4, 0.44);
          X.disc(bgG, sunX + 0.5, sunY + 0.5, 2.5, Lt.sun);
        }
        // Soft clouds on Clear day
        if (lightK === 'Clear') {
          for (let i = 0; i < 2; i++) {
            const cx = R.range(8, n - 8), cy = R.range(2, H - 5);
            K.ell(bgG, cx, cy, R.range(4, 6), 1.6, SK[5]);
            K.ell(bgG, cx + 2.5, cy - 0.7, 3, 1.3, hx('#f4f8fa'));
          }
        }
        const sh = K.layer(n);
        const RT = [RK[0], RK[1], RK[2], RK[4]], RT2 = [RK[0], RK[1], RK[3], RK[5]];
        const rockAt = (cx, cy, rx, ry, T4) => K.ell(sh, cx, cy, rx, ry, (x, y, nx, ny) => (y < H ? cel(nx, ny, T4) : 0));
        if (shoreK === 'Sea Stack') {
          const sx0 = pointSide < 0 ? R.int(7, 13) : R.int(n - 14, n - 8);
          for (let y = Math.max(1, H - 10); y < H; y++) {
            const k = (y - (H - 10)) / 10, hw = 2.2 + k * 4.2 + Math.sin(y * 1.3) * 0.6;
            for (let x = Math.round(sx0 - hw); x <= Math.round(sx0 + hw); x++) {
              if (x < 0 || x >= n) continue;
              // carve small sea arch at base
              if (y >= H - 4 && Math.abs(x - sx0) <= 1.2) continue;
              const sideLit = (x - sx0) * sx > 0;
              sh.d[y * n + x] = sideLit ? (y === H - 10 ? RK[5] : RK[4]) : (y & 1 ? RK[1] : RK[2]);
            }
          }
        } else if (shoreK === 'Pine Point') {
          const hx0 = pointSide < 0 ? -3 : n + 3, hw = R.range(25, 32);
          K.ell(sh, hx0, H, hw, R.range(4, 6), (x, y, nx, ny) => (y < H ? cel(nx, ny, [GR[0], GR[1], GR[2], GR[3]]) : 0));
          const nP = R.int(5, 7);
          for (let i = 0; i < nP; i++) {
            const u = (i + R.range(0.15, 0.8)) / nP, px = hx0 - pointSide * u * hw * 0.85, ht = R.range(5, 8) * (1 - u * 0.35);
            const base = H - Math.sqrt(Math.max(0, 1 - u * u * 0.7)) * 4.2 + 1;
            for (let y = Math.max(0, Math.floor(base - ht)); y < Math.min(H, base); y++) {
              const k = (y - (base - ht)) / ht, w = 0.5 + k * 2.2 * (0.55 + 0.45 * frac(k * 2.5));
              for (let x = Math.round(px - w); x <= Math.round(px + w); x++) if (x >= 0 && x < n) sh.d[y * n + x] = (x + 0.5 - px) * sx > 0.5 ? GR[3] : GR[0];
            }
          }
        } else if (shoreK === 'Lighthouse') {
          const lx = pointSide < 0 ? R.int(8, 13) : R.int(n - 14, n - 9);
          rockAt(lx, H + 1, 9, 4.5, RT2);
          for (let y = Math.max(1, H - 10); y < H - 2; y++) {
            const stripe = ((y - (H - 10)) >> 1) & 1;
            const cL = stripe ? hx('#d4483a') : hx('#ece6da'), cD = stripe ? hx('#8a2824') : hx('#a6a4a4');
            sh.d[y * n + lx - 1] = sx < 0 ? cL : cD;
            sh.d[y * n + lx] = cL;
            sh.d[y * n + lx + 1] = sx > 0 ? cL : cD;
          }
          if (H - 11 >= 0) { sh.d[(H - 11) * n + lx] = hx('#fff0a8'); sh.d[(H - 11) * n + lx - 1] = hx('#242632'); sh.d[(H - 11) * n + lx + 1] = hx('#242632'); }
        }
        // Waterline ridge + boulders
        for (let x = 0; x < n; x++) {
          const yt = Math.round(H - 1.3 - 1.1 * Math.sin(x * 0.17 + seed) * Math.sin(x * 0.06 + seed * 0.3));
          for (let y = yt; y < H; y++) if (!sh.d[y * n + x]) sh.d[y * n + x] = y === yt ? (shoreK === 'Snowy Cove' ? hx('#dde6ec') : RK[3]) : RK[1];
        }
        const nB = shoreK === 'Boulders' ? R.int(6, 8) : R.int(3, 5);
        for (let i = 0; i < nB; i++) {
          const u = (i + R.range(0.1, 0.9)) / nB * 0.82, cx = pointSide < 0 ? u * (n + 2) - 1 : n + 1 - u * (n + 2);
          const r = (shoreK === 'Boulders' ? 4.8 : 3.2) * (1 - u * 0.5) * R.range(0.85, 1.1);
          rockAt(cx, H + r * 0.25, r * R.range(1.15, 1.5), r, i & 1 ? RT : RT2);
          if (shoreK === 'Snowy Cove') {
            for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
              for (let y = Math.max(0, H - Math.ceil(r) - 2); y < H; y++) {
                if (sh.d[y * n + x]) { sh.d[y * n + x] = hx('#e4eef4'); if (y + 1 < H && sh.d[(y + 1) * n + x]) sh.d[(y + 1) * n + x] = hx('#b8cad8'); break; }
              }
            }
          }
        }
        for (let i = 0; i < n * n; i++) if (sh.d[i]) shore[i] = 1;
        K.commit(bgG, sh, 0);
        for (let k = 0; k < 6; k++) for (let x = 0; x < n; x++) { const sy = H - 1 - k; if (sy >= 0 && shore[sy * n + x]) shoreRef[k * n + x] = mix(BG[sy * n + x], W[1], 0.45); }
      } else if (leg.id === 0) {
        // Legendary 0: Mecha Drydock — bolted titanium gantry bay, trusses, hazard ledge & plasma/telemetry wall
        const DP = SO_DOCK[lChas];
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
          const panel = (y === 3 || y === 8) ? 0 : (x % 12 === 0 ? 0.6 : 0);
          BG[y * n + x] = rampD(DP.bay, 0.5 + (y / H) * 1.4 + panel, x, y);
        }
        // Overhead steel gantry truss (y = 0..3)
        rect(bgG, 0, 0, n, 1, DP.bay[4]);
        rect(bgG, 0, 1, n, 2, DP.bay[1]);
        rect(bgG, 0, 3, n, 1, DP.bay[3]);
        for (let x = 0; x < n; x++) {
          const d4 = x & 7;
          if (d4 === 0 || d4 === 7) put(bgG, x, 1, DP.bay[4]);
          if (d4 === 1 || d4 === 6) put(bgG, x, 2, DP.bay[4]);
          if (d4 === 3 || d4 === 4) put(bgG, x, 1, DP.bay[0]);
        }
        // Vertical structural steel columns with rivets
        for (const cx0 of [3, 15, 34, 46]) {
          rect(bgG, cx0 - 1, 3, 3, H - 5, DP.bay[2]);
          rect(bgG, cx0 - 1, 3, 1, H - 5, DP.bay[4]);
          rect(bgG, cx0 + 1, 3, 1, H - 5, DP.bay[0]);
          for (let y = 5; y < H - 3; y += 3) put(bgG, cx0, y, DP.bay[5]);
        }
        // Gantry centerpiece architecture
        if (lGant === 'Plasma Vents') {
          for (const vx0 of [8, 22, 37]) {
            rect(bgG, vx0, 4, 6, H - 7, DP.bay[0]);
            rect(bgG, vx0 + 1, 5, 4, H - 8, DP.glow[1]);
            rect(bgG, vx0 + 2, 5, 2, H - 8, DP.glow[3]);
            for (let y = 6; y < H - 4; y += 2) { put(bgG, vx0 + 1, y, DP.bay[1]); put(bgG, vx0 + 4, y, DP.bay[1]); }
          }
        } else if (lGant === 'Telemetry Wall') {
          rect(bgG, 17, 4, 16, H - 7, DP.bay[0]);
          rect(bgG, 18, 5, 14, H - 9, DP.pool[1]);
          for (let x = 18; x < 32; x++) { put(bgG, x, 4, DP.sec[2]); put(bgG, x, H - 4, DP.sec[1]); }
          put(bgG, 9, 6, DP.glow[3]); put(bgG, 10, 6, DP.glow[4]); put(bgG, 40, 6, DP.glow[3]); put(bgG, 41, 6, DP.glow[4]);
        } else {
          // Crane Truss: upper gantry rail + recessed bay blast doors
          rect(bgG, 0, 4, n, 1, DP.bay[5]);
          for (const bx0 of [8, 20, 38]) {
            rect(bgG, bx0, 6, 5, H - 9, DP.bay[0]);
            rect(bgG, bx0 + 1, 7, 3, H - 10, DP.bay[1]);
            put(bgG, bx0 + 2, 7, DP.sec[2]);
          }
        }
        // Steel dock lip + diagonal hazard chevron bumper along waterline
        rect(bgG, 0, H - 3, n, 1, DP.bay[4]);
        for (let y = H - 2; y < H; y++) for (let x = 0; x < n; x++) {
          BG[y * n + x] = ((x + y) & 4) ? (y === H - 2 ? DP.glow[3] : DP.glow[2]) : DP.bay[0];
        }
      } else if (leg.id === 1) {
        // Legendary 1: Starlight Biolume — deep cosmos sky, aurora/comet/moon, dark pine silhouette
        const BP = SO_BIOL[lBloom];
        const skyN = pal('#050816 #080e24 #0d1634 #142246');
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) BG[y * n + x] = rampD(skyN, (y / H) * 3.2, x, y);
        for (let i = 0; i < 22; i++) {
          const sx0 = Math.floor(leg.R() * n), sy0 = Math.floor(leg.R() * (H - 2));
          stars.push({ x: sx0, y: sy0, ph: leg.R() * TAU });
          BG[sy0 * n + sx0] = i % 3 === 0 ? BP.glow[4] : hx('#96b2dc');
        }
        if (lSky === 'Full Moon') {
          K.glow(bgG, sunX, Math.max(4, H - 5), 10, BP.glow[3], 3, 0.35);
          X.disc(bgG, sunX, Math.max(4, H - 5), 3.1, BP.glow[4]);
        }
        for (let x = 0; x < n; x++) {
          const yt = Math.round(H - 1.5 - 2.2 * Math.pow(Math.abs(Math.sin(x * 0.11 + seed)), 1.6));
          for (let y = yt; y < H; y++) BG[y * n + x] = y === yt ? BP.water[2] : BP.water[0];
        }
      } else {
        // Legendary 2: Hardlight Cove — obsidian cyber-void sky, neon horizon centerpiece
        const TP = SO_TRON[lSpec];
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
          BG[y * n + x] = rampD(TP.sky, Math.pow(y / H, 1.5) * 4.1, x, y);
        }
        for (let i = 0; i < 16; i++) {
          const sx0 = Math.floor(leg.R() * n), sy0 = Math.floor(leg.R() * (H - 4));
          stars.push({ x: sx0, y: sy0, ph: leg.R() * TAU });
          BG[sy0 * n + sx0] = i % 3 === 0 ? TP.neon[4] : TP.acc[3];
        }
        if (lHorz === 'Sliced Sun') {
          const sx0 = sunX, sy0 = H + 1, sr = 9.2;
          K.glow(bgG, sx0, H - 3, 14, TP.acc[2], 3, 0.45);
          for (let y = Math.max(1, Math.floor(sy0 - sr)); y < H; y++) {
            if (y === H - 2 || y === H - 4 || (y === H - 6 && (y & 1))) continue;
            for (let x = Math.max(0, Math.floor(sx0 - sr)); x <= Math.min(n - 1, Math.ceil(sx0 + sr)); x++) {
              const d0 = Math.hypot(x - sx0, y - sy0);
              if (d0 <= sr) {
                const band = clamp(Math.floor(((sy0 - y) / sr) * 3) + 2, 2, 4);
                BG[y * n + x] = TP.acc[band];
              }
            }
          }
        } else if (lHorz === 'Wire Peaks') {
          const peaks = [[8, 9], [19, 11], [32, 8], [43, 10]];
          for (let x = 0; x < n; x++) {
            let h = 1;
            for (const [px, ph] of peaks) {
              const v = ph - Math.abs(x - px) * 0.9;
              if (v > h) h = v;
            }
            const yt = Math.max(2, Math.round(H - h));
            for (let y = yt; y < H; y++) {
              const diag = ((x + y) % 5 === 0) || ((x - y + 60) % 7 === 0);
              BG[y * n + x] = y === yt ? TP.acc[4] : y === yt + 1 ? TP.acc[3] : diag ? TP.acc[1] : TP.sky[0];
            }
          }
        } else {
          // Data Towers: futuristic glowing obsidian monolith spires
          const towers = [[4, 8, 4], [12, 11, 5], [22, 7, 4], [31, 12, 5], [40, 9, 4]];
          for (const [tx0, th, tw] of towers) {
            const yt = Math.max(2, H - th);
            rect(bgG, tx0, yt, tw, th, TP.sky[0]);
            rect(bgG, tx0, yt, 1, th, TP.acc[3]);
            rect(bgG, tx0 + tw - 1, yt, 1, th, TP.acc[2]);
            rect(bgG, tx0, yt, tw, 1, TP.acc[4]);
            for (let y = yt + 2; y < H - 1; y += 2) {
              for (let x = tx0 + 1; x < tx0 + tw - 1; x++) if ((x + y + seed) & 1) put(bgG, x, y, TP.neon[3]);
            }
          }
        }
      }

      // Precomputed 3D perspective wireframe grid LUTs for Hardlight Cove (leg.id === 2)
      const tronZ = new Float32Array(n);
      const tronLon = leg && leg.id === 2 ? new Uint8Array(n * n) : null;
      if (tronLon) {
        const vx = n * 0.5 + (sunSide > 0 ? 4 : -4);
        for (let y = H; y < n; y++) {
          const dy = y - H + 3.6;
          tronZ[y] = 16 / dy;
          for (let k = -6; k <= 6; k++) {
            const xl = Math.round(vx + k * dy * 0.34);
            if (xl >= 0 && xl < n) tronLon[y * n + xl] = 1;
          }
        }
      }

      // ---- Otters raft layouts (4 truly distinct sibling compositions!) ---------------------------------
      const hd0 = g.home ? -1 : R.sign();
      const ot = [], clasps = [], jit = () => (g.home ? 0 : R.range(-0.9, 0.9));
      const mk = (s, wy, cx, hd, role) => {
        const o = { i: ot.length, s, wy, cx, hd, role, ph: g.home ? ot.length * 1.7 : R.range(0, TAU), roll: -99, clap: 0 };
        ot.push(o); return o;
      };
      if (activeRaft === 'Pair') {
        const nearRole = g.home ? 'parent' : R.pick(['parent', 'parent', 'crack']);
        const a = mk(1.38, H + 14.5, n / 2 - hd0 * (9.2 + jit()), hd0, nearRole === 'parent' ? 'crack' : 'parent');
        const b = mk(1.66, H + 27.5, n / 2 + hd0 * (2.2 + jit()), hd0, nearRole);
        clasps.push({ a, b, kind: 'stack' });
      } else if (activeRaft === 'Trio') {
        const s = 1.04, gap = 4.3 * s, mid = n / 2 + R.range(-1, 1), crackLeft = R.bool();
        const L = mk(s, H + 12, mid - (gap + 6.5 * s), 1, crackLeft ? 'crack' : 'groom');
        const Rr = mk(s, H + 12, mid + gap + 6.5 * s, -1, crackLeft ? 'groom' : 'crack');
        clasps.push({ a: L, b: Rr, kind: 'face', mid });
        mk(1.48, H + 32, n / 2 - hd0 * (1.5 + R.range(-1.5, 1.5)), hd0, 'parent');
      } else if (activeRaft === 'Kelp Cradle') {
        // Big close-up hero parent cradling a chubby pup wrapped in a kelp belt
        mk(1.82, H + 26, n / 2 - hd0 * 1.5, hd0, 'cradle');
      } else {
        // Cove Raft: 4 otters in a cozy staggered arc holding paws
        const s1 = 0.94, s2 = 1.12;
        const a = mk(s1, H + 12, 13, 1, 'crack');
        const b = mk(s1, H + 12, 37, -1, 'groom');
        clasps.push({ a, b, kind: 'face', mid: 25 });
        const c = mk(s2, H + 30, 14, 1, 'parent');
        const e = mk(s2, H + 30, 36, -1, 'crack');
        clasps.push({ a: c, b: e, kind: 'face', mid: 25 });
      }
      for (const c of clasps) { c.on = false; c.x = 0; c.y = 0; }

      // Floating kelp strands + urchins/props
      const kSide = g.home ? 1 : R.sign(), kX = kSide < 0 ? R.range(-4, 1) : R.range(n - 11, n - 7), kY = n - R.range(2.5, 4);
      const kelp = [];
      for (let i = 0; i < 3; i++) kelp.push({ x0: kX + i * 2 - 2, y: kY - i * 1.6 + R.range(-0.4, 0.4), len: R.range(7, 11), ph: R.range(0, TAU) });
      const gulls = [];
      const nG = g.home ? 2 : R.int(1, 3);
      for (let i = 0; i < nG; i++) gulls.push({ x: R.range(0, n), y: Math.max(1, Math.round(R.range(1, Math.max(2, H - 7)))), v: R.range(0.9, 1.8) * R.sign(), ph: R.range(0, 8) });

      // Precomputed water row indices & streak table (eliminates per-pixel K.hash in water loop!)
      const wIdx = new Float32Array(n);
      const Wlen = leg ? (leg.id === 0 ? SO_DOCK[lChas].pool.length : leg.id === 1 ? SO_BIOL[lBloom].water.length : SO_TRON[lSpec].body.length) : W.length;
      for (let y = H; y < n; y++) wIdx[y] = 1.6 + (Wlen - 2.6) * Math.pow(1 - (y - H) / (n - H), 1.45);
      const wHash = new Float32Array(n * 32);
      for (let y = H; y < n; y++) for (let j = 0; j < 32; j++) wHash[y * 32 + j] = K.hash(j - 8, y, seed);

      // Legendary drifting particles (drones / jellies / lightcycles)
      const extras = [];
      for (let i = 0; i < 6; i++) extras.push({ x: R.range(3, n - 4), y: R.range(H + 3, n - 4), v: R.range(1.2, 2.6) * (i & 1 ? 1 : -1), ph: R.range(0, TAU) });
      const snow = [];
      if (!leg && (shoreK === 'Snowy Cove' || Lt.mist)) for (let i = 0; i < 16; i++) snow.push({ x: R.range(0, n), y: R.range(0, n), v: R.range(3, 6), ph: R.range(0, TAU) });

      // Interactive state (deterministic, never touches R)
      const ripples = [];   // { x, y, t0, shell, big }
      const tossed = [];    // { x, y, t0, col }
      let tapCnt = 0, lastDragT = -9, waveTilt = 0;

      // Pre-bake static otter body+neck+ears+head sprite per otter (upright & rolled-back) for <0.45ms frames!
      const rimC = leg ? (leg.id === 0 ? SO_DOCK[lChas].glow[4] : leg.id === 1 ? SO_BIOL[lBloom].glow[3] : SO_TRON[lSpec].neon[4]) : 0;
      const B4 = [FUR.b[1], FUR.b[2], FUR.b[3], FUR.b[4]], F4 = [FUR.f[1], FUR.f[2], FUR.f[3], FUR.f[4]];
      const FH = [FUR.f[1], FUR.f[2], FUR.f[2], FUR.f[3]], BK = [FUR.b[0], FUR.b[1], FUR.b[2], FUR.b[3]];
      for (const o of ot) {
        const s = o.s, hd = o.hd, rx = 6 * s, ry = 4.4 * s;
        const ox0 = -Math.ceil(10.5 * s) - 1, ox1 = Math.ceil(10.5 * s) + 1;
        const oy0 = -Math.ceil(9.5 * s) - 1, oy1 = 3;
        const sw = ox1 - ox0 + 1, sh = oy1 - oy0 + 1;
        const mkSp = (isBack) => {
          const buf = new Uint32Array(sw * sh);
          const sg = { n: sw, d: buf };
          const putS = (x, y, c) => { const ix = x - ox0, iy = y - oy0; if (ix >= 0 && ix < sw && iy >= 0 && iy < sh) buf[iy * sw + ix] = c; };
          const ellS = (cx, cy, erx, ery, fn) => {
            const x0 = Math.max(ox0, Math.floor(cx - erx - 1)), x1 = Math.min(ox1, Math.ceil(cx + erx + 1));
            const y0 = Math.max(oy0, Math.floor(cy - ery - 1)), y1 = Math.min(oy1, Math.ceil(cy + ery + 1));
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
              const nx = (x + 0.5 - cx) / erx, ny = (y + 0.5 - cy) / ery;
              if (nx * nx + ny * ny <= 1) { const c = fn(x, y, nx, ny); if (c) putS(x, y, c); }
            }
          };
          // Body hump
          const x0 = Math.max(ox0, Math.floor(-rx - 1)), x1 = Math.min(ox1, Math.ceil(rx + 1));
          const y0 = Math.max(oy0, Math.floor(-ry - 2)), y1 = oy1;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const lx = (x + 0.5) / rx, ly = (y + 0.5 + (x + 0.5) * hd * 0.15) / ry;
            if (lx * lx + ly * ly <= 1) {
              let c = cel(lx, ly, isBack ? BK : (x + 0.5) * hd > 3.3 * s ? F4 : B4);
              if (leg && leg.id === 0 && ((Math.abs(x) === 2 && y < 0) || y === -2)) c = y === -2 ? SO_DOCK[lChas].bay[5] : SO_DOCK[lChas].bay[1];
              if (leg && leg.id === 2 && (((x + 20) % 3 === 0) || ((y + 20) % 3 === 0))) c = SO_TRON[lSpec].neon[1];
              putS(x, y, c);
            }
          }
          // Neck, ears & head
          const hx1 = hd * 6.5 * s, hy1 = -4.1 * s, hr1 = 3.35 * s;
          ellS(hd * 4.5 * s, -2.7 * s, 3 * s, 2.9 * s, (x, y, nx, ny) => cel(nx, ny, isBack ? BK : F4));
          for (const e of [-1, 1]) ellS(hx1 + e * 2.6 * s, hy1 - 2.1 * s, 0.9 * s, 0.8 * s, () => leg && leg.id === 2 ? SO_TRON[lSpec].acc[3] : FUR.b[2]);
          ellS(hx1, hy1, hr1 * 1.05, hr1 * 0.95, (x, y, nx, ny) => cel(nx, ny, isBack ? BK : FH));
          if (rimC) {
            for (let x = 0; x < sw; x++) for (let y = 0; y < sh; y++) if (buf[y * sw + x]) { buf[y * sw + x] = rimC; break; }
          }
          void sg;
          return buf;
        };
        o.sp = { ox0, oy0, sw, sh, front: mkSp(false), back: mkSp(true) };
      }

      const Lb = K.layer(n), Lx = K.layer(n), under = new Int8Array(n);
      const rollP = (o, t) => { const p = (t - o.roll) / 1.65; return p >= 0 && p < 1 ? p : 0; };

      function drawOtter(o, t) {
        const s = o.s, F = FUR, ph = o.ph, rp = rollP(o, t), hd = o.hd, big = s >= 1.3;
        const bob = Math.sin(t * 1.25 - o.i * 1.1) * 0.85 + waveTilt * (o.i & 1 ? 0.8 : -0.6);
        const wyb = clamp(Math.round(o.wy + bob), H + 2, n - 1);
        const isParent = o.role === 'parent' || o.role === 'cradle';
        const z = rp ? (isParent ? -Math.sin(rp * Math.PI) * 2.4 * s : (rp < 0.3 ? (rp / 0.3) ** 2 * 9 * s : rp < 0.55 ? 9 * s : rp < 0.85 ? 9 * s - (rp - 0.55) / 0.3 * (10 * s) : -s * (1 - (rp - 0.85) / 0.15))) : 0;
        const back = !isParent && rp > 0.12 && rp < 0.72;
        const cx = o.cx, cy = o.wy - 0.2 * s + z + (wyb - o.wy);
        const hx0 = cx + hd * 6.5 * s, hy = cy - 4.1 * s;
        o.cur = { wyb, rp, hx0, hy };

        const aw = 2, pw = big ? 3 : 2;
        const bx0 = Math.floor(cx - 11 * s) - 2, bx1 = Math.ceil(cx + 11 * s) + 2;
        const by0 = Math.floor(cy - 11 * s) - 2, by1 = wyb + 1;

        // Hind feet & tail
        const kick = Math.sin(t * 2.2 + ph) * 0.8, fw = Math.round(2.2 * s), fh = Math.max(2, Math.round(1.4 * s));
        for (let k = 0; k < 2; k++) {
          const fx = Math.round(cx - hd * (4.6 + k * 2.3) * s), yt = Math.round(cy - 4.1 * s - (k ? kick : -kick) + (k ? 0.6 * s : 0));
          for (let y = yt + fh; y < wyb; y++) for (let q = 0; q < 2; q++) put(Lb, fx + q, y, F.b[1]);
          for (let y = yt; y < Math.min(yt + fh, wyb); y++) for (let q = 0; q < fw; q++) {
            const x = fx + 1 - (fw >> 1) + q;
            put(Lb, x, y, y === yt ? ((q - fw / 2 + 0.5) * sx > 0 ? F.b[3] : F.b[2]) : F.b[1]);
          }
          if (fw >= 3 && yt < wyb) put(Lb, fx + 1, yt, F.b[1]);
        }
        for (let q = 0; q < Math.round(2.4 * s); q++) put(Lb, Math.round(cx - hd * (6.1 * s + q)), wyb - 1, F.b[1]);

        // Blit pre-baked body+neck+ears+head sprite clipped at wyb!
        const sp = o.sp, src = back ? sp.back : sp.front;
        const ix0 = Math.round(cx) + sp.ox0, iy0 = Math.round(cy) + sp.oy0;
        for (let sy = 0; sy < sp.sh; sy++) {
          const y = iy0 + sy; if (y < 0 || y >= wyb) continue;
          const dRow = y * n, sRow = sy * sp.sw;
          for (let sx2 = 0; sx2 < sp.sw; sx2++) {
            const c = src[sRow + sx2];
            if (c) { const x = ix0 + sx2; if (x >= 0 && x < n) Lb.d[dRow + x] = c; }
          }
        }
        // Reaching clasp arm
        for (const c of clasps) {
          if (!c.on) continue;
          if (c.kind === 'stack' && c.b === o) K.thick(Lb, c.x, Math.round(cy - 3 * s), c.x, c.y + 1, aw, F.b[2]);
          if (c.kind === 'face' && (c.a === o || c.b === o)) K.thick(Lb, Math.round(cx + hd * 4 * s), Math.round(cy - 2.8 * s), c.x - hd * 2, c.y + 1, aw, F.b[2]);
        }
        under.fill(0);
        if (wyb >= 1 && wyb <= n) {
          const rStart = Math.max(0, bx0), rEnd = Math.min(n - 1, bx1);
          for (let x = rStart; x <= rEnd; x++) if (Lb.d[(wyb - 1) * n + x]) under[x] = 1;
        }
        commitBox(g, Lb, INK, bx0, by0, bx1, by1);
        if (back) return;

        // Face: dark eyes (or mecha glowing visor / Tron neon optics), bright muzzle, nose
        const hc = Math.round(hx0), hyc = Math.round(hy), e = Math.max(1, Math.round(1.3 * s));
        if (hyc + 3 < wyb) {
          K.ell(g, hc, hyc + 1.1 * s, 2 * s, 1.25 * s, (x, y, nx, ny) => (ny < -0.3 ? F.f[4] : F.f[3]));
          const eyeC = leg && leg.id === 0 ? SO_DOCK[lChas].glow[4] : leg && leg.id === 2 ? SO_TRON[lSpec].acc[4] : INK;
          const noseC = leg && leg.id === 2 ? SO_TRON[lSpec].neon[4] : INK;
          if (big) {
            if (leg && leg.id === 0) {
              rect(g, hc - 2 - e, hyc - 2, (e + 2) * 2, 2, SO_DOCK[lChas].bay[0]);
              rect(g, hc - 1 - e, hyc - 2, 2, 1, eyeC); rect(g, hc + e, hyc - 2, 2, 1, eyeC);
              put(g, hc - 1 - e, hyc - 2, SO_DOCK[lChas].glow[5]); put(g, hc + e, hyc - 2, SO_DOCK[lChas].glow[5]);
            } else {
              rect(g, hc - 1 - e - 1, hyc - 2, 2, 2, eyeC); rect(g, hc + e, hyc - 2, 2, 2, eyeC);
            }
            if (rp > 0 && isParent) { put(g, hc - 1 - e, hyc - 2, F.f[4]); put(g, hc + e, hyc - 2, F.f[4]); }
            const ny = hyc + Math.round(0.5 * s);
            rect(g, hc - 2, ny, 4, 1, noseC); rect(g, hc - 1, ny + 1, 2, 1, noseC);
          } else {
            put(g, hc - 1 - e, hyc - 1, eyeC); put(g, hc + e, hyc - 1, eyeC);
            put(g, hc - 1, hyc + 1, noseC); put(g, hc, hyc + 1, noseC);
          }
          if (leg && leg.id === 0) {
            const cpx = Math.round(cx + hd * 1.5 * s), cpy = Math.round(cy - 1.5 * s);
            if (cpy < wyb - 1) { put(g, cpx, cpy, SO_DOCK[lChas].sec[3]); put(g, cpx + 1, cpy, SO_DOCK[lChas].glow[4]); }
          }
        }

        const chestX = cx + hd * 2.8 * s, chestY = cy - 4 * s;
        const paw = (x, y) => { x = Math.round(x); y = Math.round(y); rect(g, x - 1, y - 1, pw + 2, 4, INK); rect(g, x, y, pw, 2, F.b[0]); put(g, x + (sx > 0 ? pw - 1 : 0), y, leg && leg.id === 2 ? SO_TRON[lSpec].neon[4] : F.b[2]); };
        const excited = t < o.clap;
        const groomNow = !excited && (o.role === 'groom' ? frac((t + ph) / 5.5) < 0.7 : o.role === 'crack' && frac((t + ph) / 7.5) > 0.68);
        let lxDirty = false;
        if (o.role === 'crack') {
          const stX = cx - hd * 0.6 * s, stY = cy - 4.5 * s;
          const stPal = leg && leg.id === 0 ? SO_DOCK[lChas].bay.slice(1, 5) : leg && leg.id === 2 ? SO_TRON[lSpec].body.slice(1, 5) : SO_STONE;
          const shPal = leg && leg.id === 0 ? SO_DOCK[lChas].glow.slice(2, 6) : leg && leg.id === 2 ? SO_TRON[lSpec].acc.slice(1, 5) : SO_SHELL;
          K.ell(Lx, stX, stY, 2.4 * s, 1.3 * s, (x, y, nx, ny) => cel(nx, ny, stPal));
          const c = frac((t + ph) / (excited ? 0.55 : 1.1));
          const lift = groomNow ? 0 : c < 0.55 ? (c / 0.55) * 2.6 * s : c < 0.66 ? 2.6 * s * (1 - (c - 0.55) / 0.11) : 0;
          const shX = stX + hd * 0.4 * s, shY = stY - 1.9 * s - lift;
          K.ell(Lx, shX, shY, 1.3 * s, 0.9 * s, (x, y, nx, ny) => (ny < -0.2 ? shPal[3] : (x & 1) ? shPal[1] : shPal[2]));
          lxDirty = true;
          if (lxDirty) { commitBox(g, Lx, INK, bx0, by0, bx1, by1); lxDirty = false; }
          if (!groomNow) { paw(shX - 1.3 * s - pw, shY - 0.5); paw(shX + 1.3 * s, shY - 0.5); }
          if (!groomNow && c >= 0.66 && c < 0.82) { const gy = Math.round(stY - 1.4 * s); const spkC = leg && leg.id === 0 ? SO_DOCK[lChas].glow[5] : leg && leg.id === 2 ? SO_TRON[lSpec].acc[4] : Lt.key; rect(g, Math.round(stX - 3.3 * s), gy, 2, 1, spkC); rect(g, Math.round(stX + 3.3 * s) - 1, gy, 2, 1, spkC); }
        }
        if (groomNow) {
          const w = Math.sin((t + ph) * 7), ax = hx0 - 2.5 * s - pw / 2 + w * 0.6, ay = hy + 0.2 * s + w, bx = hx0 + 2.5 * s - pw / 2 - w * 0.6, by = hy + 0.2 * s - w;
          if (o.role === 'crack') { const px = hd > 0 ? ax : bx, py = hd > 0 ? ay : by; K.thick(Lx, Math.round(chestX), Math.round(chestY + 1), Math.round(px + pw / 2), Math.round(py + 1), aw, F.b[2]); commitBox(g, Lx, INK, bx0, by0, bx1, by1); paw(px, py); }
          else { K.thick(Lx, Math.round(chestX), Math.round(chestY + 1), Math.round(ax + pw / 2), Math.round(ay + 1), aw, F.b[2]); K.thick(Lx, Math.round(chestX), Math.round(chestY + 1), Math.round(bx + pw / 2), Math.round(by + 1), aw, F.b[2]); commitBox(g, Lx, INK, bx0, by0, bx1, by1); paw(ax, ay); paw(bx, by); }
        } else if (o.role === 'groom') { paw(chestX - pw / 2, chestY - 1); }

        if (o.role === 'parent' || o.role === 'cradle') {
          if (o.role === 'cradle') {
            const kC = leg && leg.id === 0 ? SO_DOCK[lChas].glow[4] : leg && leg.id === 1 ? SO_BIOL[lBloom].glow[2] : leg && leg.id === 2 ? SO_TRON[lSpec].acc[4] : SO_KELP[3];
            const kD = leg && leg.id === 0 ? SO_DOCK[lChas].sec[2] : leg && leg.id === 1 ? SO_BIOL[lBloom].glow[1] : leg && leg.id === 2 ? SO_TRON[lSpec].acc[2] : SO_KELP[1];
            for (let q = -4; q <= 4; q++) {
              const ky = Math.round(cy - 1.4 * s + Math.abs(q) * 0.4);
              if (ky < wyb) { put(g, Math.round(cx + q), ky, kC); put(g, Math.round(cx + q), ky + 1, kD); }
            }
          }
          const br = Math.sin(t * 1.7 + ph) * 0.25;
          const pX = cx + hd * 0.15 * s, pY = cy - 4.7 * s;
          const P4 = [PUP_R[1], PUP_R[2], PUP_R[3], PUP_R[4]];
          K.ell(Lx, pX, pY, 2.7 * s, 1.9 * s + br, (x, y, nx, ny) => cel(nx, ny, P4));
          const phx = pX + hd * 2.4 * s, phy = pY - 0.6 * s;
          K.ell(Lx, phx, phy, 1.7 * s, 1.55 * s, (x, y, nx, ny) => cel(nx, ny, P4));
          commitBox(g, Lx, INK, Math.floor(pX - 5 * s), Math.floor(pY - 5 * s), Math.ceil(pX + 6 * s), Math.ceil(pY + 4 * s));
          const pc = Math.round(phx), pr = Math.round(phy), pe = big ? 2 : 1;
          rect(g, pc - 1 - pe, pr, pe, 1, PUP_R[0]); rect(g, pc + 1, pr, pe, 1, PUP_R[0]); rect(g, pc - (big ? 1 : 0), pr + 1, big ? 2 : 1, 1, INK);
          paw(pX - hd * 0.8 * s - pw / 2, pY - 2 * s + br - 0.5);
          if (o.role === 'cradle') {
            const ux = Math.round(cx - hd * 13.5), uy = Math.round(wyb - 2 + Math.sin(t * 2.1) * 0.6);
            const uPal = leg && leg.id === 0 ? SO_DOCK[lChas].glow : leg && leg.id === 2 ? SO_TRON[lSpec].acc : SO_URCHIN;
            rect(g, ux - 1, uy - 1, 3, 3, uPal[2]); put(g, ux, uy, uPal[4]);
            put(g, ux - 2, uy, uPal[1]); put(g, ux + 2, uy, uPal[1]); put(g, ux, uy - 2, uPal[3]);
          }
        }
      }

      return (t, dt) => {
        // ---- Interactive input: tap otter -> roll/cheer; tap water -> toss shell + ripple; drag -> wake ----
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = tp.x * n, ty = tp.y * n;
          let best = null, bd = 1e9;
          for (const o of ot) {
            const dd = Math.hypot(tx - o.cx, (ty - (o.wy - 3 * o.s)) * 1.3);
            if (dd < bd) { bd = dd; best = o; }
          }
          if (best && bd < 11 * best.s && !rollP(best, t)) {
            best.roll = t;
            ripples.push({ x: best.cx, y: best.wy + 1, t0: t, big: 1 });
          } else {
            const ry = clamp(ty, H + 2, n - 2);
            ripples.push({ x: tx, y: ry, t0: t, big: 1 });
            tossed.push({ x: tx, y: ry, t0: t, kind: tapCnt & 1 });
            if (best) best.clap = t + 2.4;
          }
        }
        if (g.input.down && g.input.inside) {
          const dx = g.input.x * n, dy = clamp(g.input.y * n, H + 1, n - 2);
          waveTilt += (((g.input.x - 0.5) * 2) - waveTilt) * Math.min(1, dt * 6);
          if (t - lastDragT > 0.16) {
            lastDragT = t;
            ripples.push({ x: dx, y: dy, t0: t, big: 0 });
          }
        } else {
          waveTilt *= Math.pow(0.15, dt);
        }
        // Trim expired ripples/tossed
        for (let k = ripples.length - 1; k >= 0; k--) if (t - ripples[k].t0 > 2.2) ripples.splice(k, 1);
        for (let k = tossed.length - 1; k >= 0; k--) if (t - tossed[k].t0 > 3.2) tossed.splice(k, 1);

        // Occasional ambient auto-roll
        if (t >= 9) {
          const rollers = ot.filter(o => o.role !== 'parent' && o.role !== 'cradle');
          if (rollers.length) {
            const k = Math.floor((t - 9) / 14), o = rollers[k % rollers.length], st = 9 + k * 14;
            if (t - st < 1.65 && o.roll < st && !rollP(o, t)) o.roll = st;
          }
        }

        // ---- Sky & Shore ----
        d.set(BG.subarray(0, H * n));

        if (!leg) {
          // Lighthouse rotating beam glint
          if (shoreK === 'Lighthouse') {
            const lx = pointSide < 0 ? 10 : n - 11;
            const pulse = Math.sin(t * 2.6);
            if (pulse > 0.2) {
              const bx = lx + (pulse > 0.6 ? 2 : -2);
              put(g, lx, Math.max(0, H - 11), hx('#fffbe0'));
              put(g, clamp(bx, 0, n - 1), Math.max(0, H - 11), Lt.glint);
            }
          }
          // Twinkling stars at Moonlit
          if (Lt.night) {
            for (const st of stars) if (Math.sin(t * 2.4 + st.ph) > 0.45) put(g, st.x, st.y, Lt.sun);
          }
          // Gulls
          for (const gl of gulls) {
            const span = n + 20, x = ((gl.x + gl.v * t) % span + span) % span - 10, fr = Math.floor(t * 3 + gl.ph) % 6;
            const sp = GULL[fr < 3 ? fr : 1], y = gl.y + Math.round(Math.sin(t * 0.7 + gl.ph) * 0.6);
            K.blit(g, sp, x, y, GULL_C, gl.v < 0);
          }
          // Standard Water (fast LUT streaks, no per-pixel K.hash!)
          const step = Math.floor(t * 2.5);
          for (let y = H; y < n; y++) {
            const k = (y - H) / (n - H), len = 3 + Math.floor(k * 6), off = Math.sin(t * 0.55 + y * 0.9) * 1.6 + y * 3;
            const sw = Math.sin((y - H) * 0.5 - t * 1.2) > 0.55 ? 0.12 : 0;
            const road = Lt.sun && y - H < 9 ? 1 + (y - H) * 0.32 : 0, wr = Math.round(wIdx[y]), top = W.length - 1, thr = 0.15 + sw;
            const c0 = W[Math.min(top, wr)], cU = W[Math.min(top, wr + 1)], cD = W[Math.max(0, wr - 1)];
            const ref = y - H < 6 ? (y - H) * n : -1, hRow = y * 32, row = y * n;
            for (let x = 0; x < n; x++) {
              const j = (Math.floor((x + off) / len) & 31);
              const v = wHash[hRow + j];
              let c = v < thr ? cU : v > 0.87 ? cD : c0;
              if (ref >= 0 && v > 0.12 && shoreRef[ref + x]) c = shoreRef[ref + x];
              if (road && Math.abs(x - sunX) < road && wHash[hRow + ((x + step) & 31)] < 0.44 - (y - H) * 0.036) c = y - H < 2 ? Lt.sun : Lt.glint;
              d[row + x] = c;
            }
          }
          // Misty fog wisp along waterline
          if (Lt.mist) {
            for (let x = 0; x < n; x++) {
              const fy = H - 1 + Math.round(Math.sin(x * 0.18 + t * 0.45));
              if (fy >= 0 && fy < n && ((x + Math.floor(t * 2)) & 3) < 2) d[fy * n + x] = mix(d[fy * n + x], SK[5], 0.35);
            }
          }
        } else if (leg.id === 0) {
          // Legendary 0: Mecha Drydock — gantry animations, plasma vents/telemetry, flooded coolant pool
          const DP = SO_DOCK[lChas], PW = DP.pool, GL = DP.glow, SC = DP.sec;
          // Animated bulkhead centerpiece
          if (lGant === 'Plasma Vents') {
            for (let vi = 0; vi < 3; vi++) {
              const vx0 = vi === 0 ? 8 : vi === 1 ? 22 : 37;
              const py = 5 + Math.floor(frac(-t * 1.4 + vi * 0.33) * (H - 9));
              rect(g, vx0 + 2, py, 2, 2, GL[5]);
              if (py + 2 < H - 3) rect(g, vx0 + 2, py + 2, 2, 1, GL[4]);
            }
          } else if (lGant === 'Telemetry Wall') {
            for (let q = 0; q < 14; q++) {
              const wy0 = 7 + Math.round(Math.sin(q * 0.55 - t * 4.2) * 1.8);
              put(g, 18 + q, wy0, SC[3]);
              if (wy0 + 1 < H - 4) put(g, 18 + q, wy0 + 1, SC[1]);
            }
            const scanCol = 18 + (Math.floor(t * 8) % 14);
            put(g, scanCol, 5, GL[4]); put(g, scanCol, H - 5, GL[4]);
          } else {
            // Sliding overhead gantry crane trolley + tethered glowing grapple claw
            const cx0 = Math.round(10 + (0.5 + 0.5 * Math.sin(t * 0.55 + seed * 0.1)) * 30);
            rect(g, cx0 - 2, 3, 5, 3, DP.bay[4]);
            rect(g, cx0 - 1, 4, 3, 1, GL[4]);
            const sway = Math.round(Math.sin(t * 1.6) * 0.8);
            for (let y = 6; y <= 10; y++) put(g, cx0 + (y > 8 ? sway : 0), y, DP.bay[5]);
            put(g, cx0 + sway - 1, 11, GL[3]); put(g, cx0 + sway + 1, 11, GL[3]); put(g, cx0 + sway, 10, GL[5]);
          }
          // Overhead warning strobes
          const strobeA = Math.sin(t * 4.2) > 0;
          if (lProt === 'Hazard Strobes') {
            for (let bi = 0; bi < 2; bi++) {
              const bx0 = bi === 0 ? 7 : n - 8, on = bi === 0 ? strobeA : !strobeA;
              rect(g, bx0, 4, 2, 2, on ? GL[5] : GL[1]);
              if (on) {
                put(g, bx0 - 1, 4, GL[3]); put(g, bx0 + 2, 4, GL[3]); put(g, bx0, 3, GL[4]); put(g, bx0 + 1, 6, GL[3]);
              }
            }
          }
          // Flooded drydock coolant pool with submerged bay grid + vent/beacon reflections
          const scanX = lProt === 'Holo Scan' ? Math.round(((t * 11) % (n + 10)) - 5) : -99;
          for (let y = H; y < n; y++) {
            const k = (y - H) / (n - H), row = y * n, hRow = y * 32;
            const wr = clamp(Math.round(wIdx[y]), 0, PW.length - 1);
            const off = Math.sin(t * 0.75 + y * 0.7) * 1.5;
            const hGrid = ((y - H) % 7) === 3;
            for (let x = 0; x < n; x++) {
              const v = wHash[hRow + (Math.floor((x + off) / 5) & 31)];
              let c = v < 0.14 ? PW[Math.min(PW.length - 1, wr + 1)] : v > 0.88 ? PW[Math.max(0, wr - 1)] : PW[wr];
              if (hGrid || ((x % 12) === 0 && (y & 1) === 0)) c = mix(c, SC[1], 0.36);
              // Reflections from Plasma Vents or Hazard Strobes
              const rx0 = Math.round(x + Math.sin(t * 2.2 + y * 0.6) * 1.1);
              if (lGant === 'Plasma Vents' && y < H + 15) {
                if ((rx0 >= 9 && rx0 <= 12) || (rx0 >= 23 && rx0 <= 26) || (rx0 >= 38 && rx0 <= 41)) {
                  if (v < 0.55) c = y < H + 6 ? GL[3] : GL[1];
                }
              } else if (lProt === 'Hazard Strobes' && y < H + 13) {
                if ((strobeA && rx0 >= 6 && rx0 <= 9) || (!strobeA && rx0 >= n - 9 && rx0 <= n - 6)) {
                  if (v < 0.52) c = y < H + 5 ? GL[4] : GL[2];
                }
              }
              if (scanX >= 0 && Math.abs(x - scanX) <= 1) c = mix(c, x === scanX ? SC[3] : SC[2], x === scanX ? 0.58 : 0.28);
              d[row + x] = c;
            }
          }
          // Hovering mini recon drones in Holo Scan protocol
          if (lProt === 'Holo Scan') {
            for (let i = 0; i < 2; i++) {
              const dx = Math.round(((10 + i * 24 + t * (i ? -3.2 : 3.6)) % (n - 6) + n - 6) % (n - 6) + 3);
              const dy = 7 + i * 3 + Math.round(Math.sin(t * 3 + i * 2));
              rect(g, dx - 1, dy, 3, 2, DP.bay[4]); put(g, dx, dy, SC[3]); put(g, dx, dy + 2, GL[3]);
            }
          }
        } else if (leg.id === 1) {
          // Legendary 1: Starlight Biolume — aurora/comet sky + deep water with bioluminescent surf streaks
          const BP = SO_BIOL[lBloom], BW = BP.water, BGw = BP.glow;
          for (const st of stars) if (Math.sin(t * 2.8 + st.ph) > 0.4) put(g, st.x, st.y, BGw[4]);
          if (lSky === 'Aurora') {
            for (let x = 0; x < n; x++) {
              const cy = 2.5 + Math.sin(x * 0.16 + t * 0.7) * 1.8 + Math.sin(x * 0.07 - t * 0.4) * 1.2;
              for (let dy = 0; dy < 4; dy++) {
                const y = Math.round(cy + dy);
                if (y >= 0 && y < H - 1) d[y * n + x] = mix(d[y * n + x], BP.aur[3 - dy], 0.65);
              }
            }
          } else if (lSky === 'Comet Night') {
            const cx = ((t * 7 + seed % 30) % (n + 16)) - 8, cy = 2 + (cx * 0.14);
            for (let q = 0; q < 7; q++) {
              const px = Math.round(cx - q * 1.3), py = Math.round(cy - q * 0.2);
              if (px >= 0 && px < n && py >= 0 && py < H - 1) put(g, px, py, BGw[Math.max(0, 4 - (q >> 1))]);
            }
          }
          for (let y = H; y < n; y++) {
            const k = (y - H) / (n - H), row = y * n, hRow = y * 32;
            const wr = clamp(Math.round(wIdx[y]), 0, BW.length - 1);
            const off = Math.sin(t * 0.7 + y * 0.8) * 2 + y * 3;
            for (let x = 0; x < n; x++) {
              const v = wHash[hRow + (Math.floor((x + off) / 4) & 31)];
              d[row + x] = v < 0.08 ? BGw[1] : v < 0.12 && ((x + Math.floor(t * 3)) & 3) === 0 ? BGw[2] : BW[wr];
            }
          }
          // Glowing underwater plankton or lantern jellies
          if (lDetail === 'Lantern Jellies') {
            for (let i = 0; i < 3; i++) {
              const ex = extras[i], jx = Math.round(((ex.x + Math.sin(t * 0.5 + ex.ph) * 3) % (n - 8) + n - 8) % (n - 8) + 4);
              const jy = Math.round(H + 5 + (i * 11) + Math.sin(t * 1.4 + ex.ph) * 1.5);
              rect(g, jx - 1, jy, 3, 2, BGw[3]); put(g, jx, jy, BGw[4]); put(g, jx - 1, jy + 2, BGw[2]); put(g, jx + 1, jy + 2, BGw[2]);
            }
          }
        } else {
          // Legendary 2: Hardlight Cove — pitch-dark obsidian void, crisp 1px perspective Tron grid & electric horizon!
          const TP = SO_TRON[lSpec], NE = TP.neon, AC = TP.acc;
          for (const st of stars) if (Math.sin(t * 3.1 + st.ph) > 0.35) put(g, st.x, st.y, NE[4]);
          const pulseY = lSig === 'Pulse Wave' ? H + 1 + Math.floor(frac(t * 0.42) * (n - H - 1)) : -99;
          let prevBand = Math.floor(tronZ[H] * 0.45 - t * 0.72), lastLatY = H;
          for (let y = H; y < n; y++) {
            const row = y * n;
            const curBand = Math.floor(tronZ[y] * 0.45 - t * 0.72);
            const isLat = y === H || (curBand !== prevBand && y - lastLatY >= 2);
            if (isLat) lastLatY = y;
            prevBand = curBand;
            const near = y > H + 14;
            const baseBg = y === H + 1 ? TP.sky[1] : TP.sky[0];
            const isPulse = pulseY >= 0 && y === pulseY;
            const isPulseTrail = pulseY >= 0 && y === pulseY - 1;
            const latC = y === H ? NE[4] : isPulse ? AC[4] : near ? NE[2] : NE[1];
            const lonC = isPulse ? AC[4] : isPulseTrail ? AC[2] : near ? NE[2] : NE[1];
            for (let x = 0; x < n; x++) {
              const isLon = tronLon[row + x];
              if (y === H) d[row + x] = NE[4];
              else if (isPulse) d[row + x] = isLon ? AC[4] : AC[3];
              else if (isLat && isLon) d[row + x] = near ? NE[4] : NE[3];
              else if (isLat) d[row + x] = latC;
              else if (isLon) d[row + x] = lonC;
              else d[row + x] = isPulseTrail ? AC[0] : baseBg;
            }
          }
          // Fast hard-light cycle ribbon trails racing along perspective rows
          if (lSig === 'Light Cycles') {
            for (let i = 0; i < 2; i++) {
              const ry = H + (i ? 7 : 3), dirC = i ? -1 : 1;
              const hx2 = Math.floor(((t * (16 + i * 5) * dirC + i * 25) % (n + 14) + n + 14) % (n + 14)) - 7;
              for (let q = 0; q < 9; q++) {
                const px = hx2 - dirC * q;
                if (px >= 0 && px < n) put(g, px, ry, q === 0 ? AC[4] : q < 4 ? AC[3] : AC[1]);
              }
            }
          }
        }

        // ---- Kelp mat (tinted per legendary) ----
        const kPal = leg ? (leg.id === 0 ? SO_DOCK[lChas].sec : leg.id === 1 ? SO_BIOL[lBloom].glow : SO_TRON[lSpec].acc) : SO_KELP;
        for (const kp of kelp) {
          const yb = kp.y + Math.sin(t * 1.25 + kp.x0 * 0.1) * 0.7 + waveTilt * 0.5;
          for (let q = 0; q < kp.len; q++) {
            const x = Math.round(kp.x0 + q), y = Math.round(yb + Math.sin(q * 0.55 + kp.ph + t * 0.6) * 0.8);
            put(g, x, y, kPal[2]); put(g, x, y + 1, kPal[1]);
          }
          const ex = Math.round(kSide < 0 ? kp.x0 + kp.len : kp.x0), ey = Math.round(yb);
          rect(g, ex - 1, ey - 1, 2, 2, kPal[3]); put(g, ex - 1, ey - 1, kPal[Math.min(4, kPal.length - 1)]);
        }

        // ---- Ambient & Interactive Ripples ----
        const ringCol = (y, bright) => {
          if (leg && leg.id === 1) return SO_BIOL[lBloom].glow[bright ? 4 : 2];
          if (leg && leg.id === 0) return SO_DOCK[lChas].glow[bright ? 4 : 2];
          if (leg && leg.id === 2) return SO_TRON[lSpec].acc[bright ? 4 : 2];
          return W[Math.min(W.length - 1, Math.round(wIdx[y]) + (bright ? 2 : 1))];
        };
        for (const o of ot) {
          const rp = rollP(o, t);
          for (let j = 0; j < 2; j++) {
            const a = frac((t + o.ph) / 3.4 + j * 0.5), rx0 = 8.6 * o.s + a * 7.5 + (rp ? 3 : 0), ry0 = rx0 * 0.3, wy = o.wy + 0.5;
            for (let q = 0; q < RING_N; q++) {
              const x = Math.round(o.cx + RING_C[q] * rx0 - 0.5), y = Math.round(wy + RING_S[q] * ry0 - 0.5);
              if (x < 0 || x >= n || y < H || y >= n) continue;
              d[y * n + x] = ringCol(y, a < 0.55);
            }
          }
        }
        // Interactive tap/drag ripple rings!
        for (const rp of ripples) {
          const a = (t - rp.t0) / (rp.big ? 2.1 : 1.3);
          if (a < 0 || a > 1) continue;
          const rx0 = 2.2 + a * (rp.big ? 14 : 9), ry0 = rx0 * 0.42;
          for (let q = 0; q < RING_N; q += 2) {
            const x = Math.round(rp.x + RING_C[q] * rx0), y = Math.round(rp.y + RING_S[q] * ry0);
            if (x < 0 || x >= n || y < H || y >= n) continue;
            d[y * n + x] = ringCol(y, a < 0.5);
          }
        }
        // Tossed shells (or glowing diagnostic buoys / data cubes) bobbing on water
        for (const ts of tossed) {
          const a = t - ts.t0;
          const bx = Math.round(ts.x), by = Math.round(ts.y + Math.sin(a * 5) * 0.7 - (a < 0.25 ? (0.25 - a) * 18 : 0));
          if (by >= H && by < n - 1 && bx > 0 && bx < n - 1) {
            const sc = leg && leg.id === 0 ? SO_DOCK[lChas].glow : leg && leg.id === 1 ? SO_BIOL[lBloom].glow : leg && leg.id === 2 ? SO_TRON[lSpec].acc : SO_SHELL;
            rect(g, bx - 1, by, 3, 2, sc[2]); put(g, bx, by, sc[Math.min(4, sc.length - 1)]);
          }
        }

        // ---- Clasps & Otters ----
        for (const c of clasps) {
          c.on = !rollP(c.a, t) && !rollP(c.b, t);
          const ab = Math.sin(t * 1.25 - c.a.i * 1.1) * 0.85;
          if (c.kind === 'stack') { c.x = Math.round(c.b.cx - c.b.hd * 3.2 * c.b.s); c.y = Math.round(c.a.wy + ab) + 1; }
          else { c.x = Math.round(c.mid); c.y = Math.round(c.a.wy + ab - 3.3 * c.a.s); }
        }
        for (const o of ot) {
          const cl = clasps.find(c => c.a === o && c.kind === 'stack');
          drawOtter(o, t);
          const wyb = o.cur.wyb;
          for (let x = 0; x < n; x++) {
            if (!under[x] || wyb >= n) continue;
            d[wyb * n + x] = ringCol(wyb, true);
            if (wyb + 1 < n) d[(wyb + 1) * n + x] = mix(d[(wyb + 1) * n + x], FUR.b[0], 0.48);
            if (wyb + 2 < n && (x & 1)) d[(wyb + 2) * n + x] = mix(d[(wyb + 2) * n + x], FUR.b[0], 0.26);
          }
          if (cl && cl.on) {
            K.thick(Lx, cl.x, cl.y - 3, cl.x, cl.y, 2, FUR.b[2]);
            commitBox(g, Lx, INK, cl.x - 3, cl.y - 5, cl.x + 3, cl.y + 2);
          }
          const rp = o.cur.rp;
          if (rp > 0.2 && rp < 0.95) {
            const a = (rp - 0.2) / 0.75;
            const dropC = leg && leg.id === 0 ? SO_DOCK[lChas].glow[5] : leg && leg.id === 1 ? SO_BIOL[lBloom].glow[4] : leg && leg.id === 2 ? SO_TRON[lSpec].acc[4] : mix(W[W.length - 1], WHITE, 0.45);
            for (let q = 0; q < 5; q++) {
              const x = Math.round(o.cx + (q - 2) * (1.8 + a * 6.5) * o.s), y = Math.round(o.wy - 3 - a * 9.5 * (1 - a) * 2.2 + a * 2);
              rect(g, x, y, 1 + (q & 1), 2 - (q & 1), dropC);
            }
          }
        }
        for (const c of clasps) {
          if (!c.on) continue;
          const F = FUR.b;
          if (c.kind === 'stack') {
            rect(g, c.x - 3, c.y - 1, 5, 4, INK); rect(g, c.x - 2, c.y + 2, 5, 2, INK);
            rect(g, c.x - 1, c.y + 1, 3, 2, F[1]); rect(g, c.x - 2, c.y, 3, 2, F[2]); put(g, c.x - 2 + (sx > 0 ? 2 : 0), c.y, F[3]);
          } else {
            rect(g, c.x - 3, c.y - 1, 6, 4, INK);
            rect(g, c.x - 2, c.y, 2, 2, F[1]); rect(g, c.x, c.y, 2, 2, F[2]); put(g, c.x - 2 + (sx > 0 ? 3 : 0), c.y, F[3]);
          }
        }

        // ---- Foreground atmospheric particles (snow / gantry plasma sparks / Tron vector motes) ----
        if (!leg) {
          // Extra Sky Visitor visual in upper cove sky
          if (skyVisK === 'Pelican') {
            const px = Math.round(((t * 4.5 + 8) % (n + 10)) - 5), py = Math.round(3 + Math.sin(t * 2.2) * 1.4), wf = Math.floor(t * 5) & 1;
            rect(g, px - 1, py, 3, 2, hx('#ece6dc')); put(g, px + 2, py + 1, hx('#e89a3c'));
            put(g, px - 2, py + (wf ? -1 : 1), hx('#9aa0ac')); put(g, px + 1, py + (wf ? -1 : 1), hx('#9aa0ac'));
          } else if (skyVisK === 'Sailboat') {
            const sx0 = Math.round(((n - 8 - t * 0.9) % (n + 8) + n + 8) % (n + 8) - 4), sy0 = H;
            rect(g, sx0 - 2, sy0 - 1, 5, 1, hx('#7c342a'));
            for (let r = 1; r <= 4; r++) for (let q = 0; q <= (4 - r) >> 1; q++) put(g, sx0 + q, sy0 - 1 - r, hx('#f6f0e6'));
          } else if (skyVisK === 'Rainbow Mist') {
            for (let x = 6; x < n - 6; x++) {
              const u = (x - n * 0.5) / 18;
              if (u * u < 1) {
                const ry = Math.round(H - 1 - Math.sqrt(1 - u * u) * 8);
                for (let cI = 0; cI < 3; cI++) {
                  const yy = ry + cI, rc = cI === 0 ? hx('#ec6464') : cI === 1 ? hx('#f4cc58') : hx('#64b8ec');
                  if (yy >= 0 && yy < H) d[yy * n + x] = mix(d[yy * n + x], rc, 0.42);
                }
              }
            }
          } else if (skyVisK === 'Puffin') {
            const px = Math.round(((t * 5.2 + 16) % (n + 10)) - 5), py = Math.round(4 + Math.cos(t * 3.1) * 1.3), wf = Math.floor(t * 9) & 1;
            rect(g, px - 1, py, 3, 2, hx('#1c202c')); put(g, px, py + 1, WHITE); put(g, px + 2, py, hx('#ee6834'));
            put(g, px, py + (wf ? -1 : 1), hx('#2e3446'));
          }
          // Extra Treasure floating bobbing near foreground water
          const tx0 = pointSide < 0 ? 41 : 9, ty0 = Math.round(42 + Math.sin(t * 1.9) * 1.0);
          if (trVisK === 'Clam Shell') {
            rect(g, tx0 - 2, ty0 - 1, 5, 3, hx('#e6a8b4')); rect(g, tx0 - 1, ty0 - 2, 3, 1, hx('#f8d6dc')); put(g, tx0, ty0, hx('#fff6ea'));
          } else if (trVisK === 'Starfish') {
            put(g, tx0, ty0 - 2, hx('#e85644')); put(g, tx0 - 2, ty0, hx('#e85644')); put(g, tx0 + 2, ty0, hx('#e85644'));
            put(g, tx0 - 1, ty0 + 2, hx('#c43a2e')); put(g, tx0 + 1, ty0 + 2, hx('#c43a2e'));
            rect(g, tx0 - 1, ty0 - 1, 3, 3, hx('#f47a5c')); put(g, tx0, ty0, hx('#ffd098'));
          } else if (trVisK === 'Glass Float') {
            K.ell(g, tx0, ty0, 2.6, 2.6, (x, y, nx, ny) => nx + ny < -0.4 ? hx('#c8faf2') : ny > 0.35 ? hx('#1c6a6c') : hx('#3ca8a4'));
            put(g, tx0 - 2, ty0, hx('#9e7a4c')); put(g, tx0 + 2, ty0, hx('#9e7a4c'));
          } else if (trVisK === 'Sea Urchin') {
            for (let a = 0; a < 8; a++) { const ang = a * TAU / 8; put(g, Math.round(tx0 + Math.cos(ang) * 2.8), Math.round(ty0 + Math.sin(ang) * 2.8), hx('#481c58')); }
            rect(g, tx0 - 1, ty0 - 1, 3, 3, hx('#7c3494')); put(g, tx0, ty0, hx('#c474dc'));
          }
          // Rare Find overlays on Sea Otters
          if (rf.tier === 1) {
            // Rare · Golden Abalone: gleaming iridescent gold-pearl shell bobbing prominently
            const ax = 25, ay = Math.round(43 + Math.sin(t * 2.1) * 1.1);
            rect(g, ax - 3, ay - 2, 7, 4, INK);
            rect(g, ax - 2, ay - 1, 5, 2, hx('#e8b238'));
            put(g, ax - 1, ay - 1, hx('#8ce8ec')); put(g, ax + 1, ay - 1, hx('#f4a4dc'));
            put(g, ax, ay, hx('#fff4b4'));
            if ((Math.floor(t * 5) % 4) === 0) { put(g, ax, ay - 3, WHITE); put(g, ax - 1, ay - 2, hx('#fff4b4')); put(g, ax + 1, ay - 2, hx('#fff4b4')); }
          } else if (rf.tier === 2) {
            // Secret · Harbor Seal: popping its whiskered spotted head up from the cove water
            const sp = frac(t * 0.36), dip = sp < 0.78 ? Math.sin(sp / 0.78 * Math.PI) : 0;
            const hx1 = pointSide < 0 ? 40 : 10, hy1 = Math.round(H + 10 - dip * 3.5);
            if (dip > 0.12) {
              rect(g, hx1 - 3, hy1 - 2, 7, 5, INK);
              rect(g, hx1 - 2, hy1 - 1, 5, 3, hx('#8a98a8'));
              rect(g, hx1 - 1, hy1 - 2, 3, 1, hx('#b6c4d2'));
              const blink = frac(t * 0.5) > 0.9;
              put(g, hx1 - 1, hy1, blink ? hx('#627080') : INK); put(g, hx1 + 1, hy1, blink ? hx('#627080') : INK);
              put(g, hx1, hy1 + 1, hx('#2a2834'));
              put(g, hx1 - 3, hy1 + 1, hx('#dce4ec')); put(g, hx1 + 3, hy1 + 1, hx('#dce4ec')); // whiskers
              put(g, hx1 - 4, hy1 + 3, SK[5]); put(g, hx1 + 4, hy1 + 3, SK[5]); // water ring
            }
          }
        }
        if (snow.length) {
          const sc = shoreK === 'Snowy Cove' ? hx('#f0f6fa') : SK[5];
          for (const sn of snow) {
            const sx0 = Math.round(((sn.x + Math.sin(t * 1.1 + sn.ph) * 2.2 + t * 0.9) % n + n) % n);
            const sy0 = Math.round(((sn.y + t * sn.v) % n + n) % n);
            put(g, sx0, sy0, sc);
          }
        }
        if (leg && leg.id === 0) {
          const DP = SO_DOCK[lChas];
          for (let i = 0; i < 4; i++) {
            const ex = extras[i];
            const px = Math.round(((ex.x + t * 1.8 * (i & 1 ? 1 : -1)) % n + n) % n);
            const py = Math.round(H - 1 - ((t * 4.5 + i * 3) % (H - 3)));
            if (py >= 3 && py < H - 2) put(g, px, py, i & 1 ? DP.glow[4] : DP.sec[3]);
          }
        }
        if (leg && leg.id === 2) {
          const TP = SO_TRON[lSpec];
          for (let i = 0; i < 4; i++) {
            const ex = extras[i], px = Math.round(((ex.x + t * 2.4 * (i & 1 ? 1 : -1)) % (n - 4) + n - 4) % (n - 4) + 2);
            const py = Math.round(H + 3 + (i * 8) + Math.sin(t * 2 + ex.ph));
            if (Math.sin(t * 4 + ex.ph) > 0) put(g, px, py, i & 1 ? TP.neon[4] : TP.acc[4]);
          }
        }
      };
    },
  });

  // =========================================================================================================
  // 2. SEA TURTLE
  // Light: sun above the rippling surface sending slanting beams down into open water; shadows deepen toward
  // the seabed reef. The turtle's sunlit scutes, pale head rim, and companion fish catch the brightest rays.
  // =========================================================================================================
  const ST_HAB = {
    'Sunlit Shallows': { w: pal('#051634 #082450 #0c3468 #124882 #1c5e9c #2c78b4 #4692c8 #70b0d8 #aad4ea'), tint: hx('#ce707c'), slant: 0.32, sky: 0 },
    'Emerald Drop':    { w: pal('#042028 #06303c #0a4250 #105864 #1a7078 #28888a #40a29c #68bcac #a4d8c8'), tint: hx('#d48c58'), slant: -0.28, sky: 0 },
    'Sunset Surface':  { w: pal('#0a122c #101e44 #182c5c #223c74 #304e8a #44629c #6678a8 #9a88a8 #eab89e'), tint: hx('#d27462'), slant: 0.44, sky: 0 },
    'Blue Abyss':      { w: pal('#030a1e #051232 #081e4a #0c2c64 #123e7e #1a5498 #286eb2 #448ec8 #78b4de'), tint: hx('#4c70a8'), slant: 0.22, sky: 0 },
    'Lagoon Floor':    { w: pal('#082a3e #0e3e56 #16546e #206c86 #2e869c #44a0b0 #66bac4 #92d4d6 #ccece8'), tint: hx('#dec28a'), slant: -0.24, sky: 0 },
  };
  const ST_SHELL = {
    Amber:    { s: pal('#2a140a #5a2c10 #8e5018 #c27e2c #e8b45a'), k: pal('#1c2224 #36423e #5c6a5c #8a9878 #c4ccaa') },
    Jade:     { s: pal('#142412 #26441e #426a2c #6a923c #9ec060'), k: pal('#182428 #30464a #52706e #80a294 #bad2ba') },
    Mahogany: { s: pal('#1e1210 #40261a #684028 #92603e #be8a5e'), k: pal('#201c1c #3e3836 #645c54 #8e8476 #c2b8a6') },
    Coral:    { s: pal('#341614 #6c2c24 #a44a38 #d47656 #f4ae84'), k: pal('#282224 #4c4240 #786a62 #a69888 #d6cab4') },
    Obsidian: { s: pal('#101420 #1e2436 #323c52 #52627c #8ea2bc'), k: pal('#141a24 #283444 #44566a #6e869c #a8c0d4') },
  };
  const ST_RIDER = {
    'Tang School':   { b: pal('#4a3408 #8e6610 #d8a620 #f8d04a #fff0a0'), s: hx('#1e2240'), l: hx('#fff0b8'), t: hx('#d8a620') },
    'Pilot Stripes': { b: pal('#121e34 #284264 #5682a4 #8eb8d2 #d8eef8'), s: hx('#141c32'), l: hx('#e4f2fa'), t: hx('#1c2844') },
  };
  const RIDER = [K.spr([
    '.....dd....',
    'T..bbbbbb..',
    'TTbsbbsbbE.',
    'TTbsbbsbbbm',
    'T..llllll..',
    '.....f.....',
  ]), K.spr([
    '.....dd....',
    '...bbbbbb..',
    'TTbsbbsbbE.',
    'TTbsbbsbbbm',
    'TT.llllll..',
    '.....f.....',
  ])];
  const MANTA = K.spr([
    '.....mm.....',
    '....mmmm....',
    '..mmmmmmm...',
    'mmmmmmmmmmm.',
    '..mmmmm..tt.',
    '....mm....tt',
    '.....m......',
  ]);
  const SCUTES = [[-0.64, 0], [-0.26, 0], [0.12, 0], [0.5, 0], [-0.46, -0.6], [-0.06, -0.66], [0.34, -0.58], [-0.46, 0.6], [-0.06, 0.66], [0.34, 0.58]];
  const SP = { d2: 0, u: 0 };
  function spine2(px, py, pts) {
    let best = 1e9, bu = 0;
    for (let k = 0; k < 4; k++) {
      const ax = pts[k * 2], ay = pts[k * 2 + 1], dx = pts[k * 2 + 2] - ax, dy = pts[k * 2 + 3] - ay, l2 = dx * dx + dy * dy || 1;
      const u = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1), ex = px - ax - dx * u, ey = py - ay - dy * u, dd = ex * ex + ey * ey;
      if (dd < best) { best = dd; bu = (k + u) / 4; }
    }
    SP.d2 = best; SP.u = bu;
    return SP;
  }

  // Legendary palettes for Sea Turtle
  const ST_ASTRAL = {
    'Rose Nebula': { bg: pal('#070516 #100928 #1e1040 #38185c'), neb: pal('#4c1854 #882c78 #c85296 #f296b4 #ffe0dc'), shell: pal('#141030 #282258 #4a408c #8474c4 #d8c8ff'), star: hx('#fff2b8') },
    'Cyan Rift':   { bg: pal('#040a18 #08142c #0e2244 #183660'), neb: pal('#10385a #1e6288 #3498b4 #74d2dc #d4fcff'), shell: pal('#0c1e34 #18385a #2c5e86 #5498be #b8ecff'), star: hx('#e8fcff') },
    'Solar Gold':  { bg: pal('#080818 #12102a #201a3e #342852'), neb: pal('#522414 #8e421c #cc702a #f2ae4c #fff0a8'), shell: pal('#241418 #482824 #7c4830 #ba7c42 #f6ca78'), star: hx('#fff6c8') },
  };
  const ST_BISM = {
    'Prism Gold': {
      void: pal('#070814 #101224 #1a2038 #2a3452 #425074'),
      oxide: pal('#4c1c6e #a83276 #e46e38 #f6c446 #58d8c8 #4478d8'),
      spec: hx('#fffbe2'),
      shell: pal('#141028 #7a2468 #d45848 #f6be44 #68ece0'),
      skin: pal('#121828 #283652 #4c6486 #86a6c4 #d4ecfa'),
      ink: hx('#090a16'),
    },
    'Aurora Chrome': {
      void: pal('#060914 #0e1426 #18223c #28385c #425882'),
      oxide: pal('#243c8c #6642b8 #c848a4 #ee8c62 #5ee8f4 #a4f8ff'),
      spec: hx('#f0fdff'),
      shell: pal('#101830 #38449c #9e48b4 #58d2ec #dffcff'),
      skin: pal('#121a2c #283858 #4e6890 #88a8cc #dceeff'),
      ink: hx('#070a16'),
    },
    'Plasma Copper': {
      void: pal('#0b0712 #181022 #281b36 #3e2c4e #5c446e'),
      oxide: pal('#6a143e #bc2e48 #ee7634 #f8ca56 #4ed4a2 #3a7ac0'),
      spec: hx('#fff2cc'),
      shell: pal('#1c0e1c #8c2044 #e26434 #f8c652 #66e4b4'),
      skin: pal('#1a1420 #34283c #5a4864 #927e9c #dac8e0'),
      ink: hx('#0c0710'),
    },
  };
  const ST_ISLE = {
    'Tropical Noon': { sky: pal('#4a86c8 #68a0d8 #8cbee6 #b8daf0 #e2f2f8'), sea: pal('#0a2e4c #104268 #185c84 #267aa0 #44a0bc #7cc8d6 #bceaf0') },
    'Amber Sunset':  { sky: pal('#48386a #7c4a74 #b8666e #e49468 #fad088'), sea: pal('#101836 #182850 #243e6c #365886 #54749a #8694aa #d8b49c') },
    'Starry Dusk':   { sky: pal('#0a102a #141e44 #243060 #3a467c #5a6094'), sea: pal('#061024 #0a1c3a #122c54 #1c4270 #2e5e8c #4c82aa #84b4cc') },
  };

  add({
    name: 'Sea Turtle', countTraits: ["Shell","Shell Accent","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to trigger a power stroke and bubble stream; hold and drag to steer the turtle and swirl its escort.',
    recipe: 'A sea turtle gliding through sunlit ocean currents with stroking paddle flippers and companion reef life. Habitat, shell palette, escort cast, swimming pitch and 3 transformative Legendaries make every print distinct.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Sea Turtle', ['Astral Voyager', 'Bismuth Carapace', 'Coral Sanctuary']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const habK   = pickU(g, mixU(seed, 71), 'Sunlit Shallows', [['Sunlit Shallows', 32], ['Emerald Drop', 26], ['Sunset Surface', 20], ['Blue Abyss', 12], ['Lagoon Floor', 10]]);
      const shellK = pickU(g, mixU(seed, 72), 'Amber', [['Amber', 34], ['Jade', 26], ['Mahogany', 22], ['Coral', 10], ['Obsidian', 8]]);
      const escK   = pickU(g, mixU(seed, 73), 'Tang School', [['Tang School', 30], ['Pilot Stripes', 26], ['Manta Ray', 18], ['Moon Jellies', 14], ['Hatchling', 12]]);
      const courseK = pickU(g, mixU(seed, 74), 'Right', [['Right', 34], ['Left', 26], ['Rising', 22], ['Diving', 18]]);

      let lNeb = '', lCel = '', lWake = '', lOxide = '', lLat = '', lLust = '', lIsle = '', lSky = '', lWonder = '';
      let rf = { tier: 0, label: 'None', R: null };
      let curVisK = 'Clear Drift', shAccK = 'Natural';
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          lNeb  = wpick(LR, [['Rose Nebula', 38], ['Cyan Rift', 34], ['Solar Gold', 28]]);
          lCel  = wpick(LR, [['Ringed Planet', 40], ['Crescent Moon', 32], ['Binary Stars', 28]]);
          lWake = wpick(LR, [['Space Koi', 52], ['Star Cluster', 48]]);
          T(g, 'Nebula', lNeb); T(g, 'Celestial', lCel); T(g, 'Escort', lWake); T(g, 'Course', courseK);
        } else if (leg.id === 1) {
          lOxide = wpick(LR, [['Prism Gold', 38], ['Aurora Chrome', 34], ['Plasma Copper', 28]]);
          lLat   = wpick(LR, [['Hopper Terraces', 38], ['Chevron Ingots', 34], ['Geode Cavity', 28]]);
          lLust  = wpick(LR, [['Glint Sweep', 52], ['Oxide Shimmer', 48]]);
          T(g, 'Oxide', lOxide); T(g, 'Lattice', lLat); T(g, 'Luster', lLust); T(g, 'Course', courseK);
        } else {
          lIsle   = wpick(LR, [['Palm Grove', 40], ['Red Shrine', 32], ['Tide Tower', 28]]);
          lSky    = wpick(LR, [['Tropical Noon', 38], ['Amber Sunset', 34], ['Starry Dusk', 28]]);
          lWonder = wpick(LR, [['Twin Falls', 52], ['Rainbow Mist', 48]]);
          T(g, 'Isle', lIsle); T(g, 'Sky', lSky); T(g, 'Wonder', lWonder); T(g, 'Course', courseK);
        }
      } else {
        rf = rareOf(g, 'Sea Turtle', 'Pearl Oyster', 'Seahorse Pair');
        const E = extraOf(g, 'Sea Turtle');
        curVisK = g.home ? 'Clear Drift' : wpick(E, [['Clear Drift', 24], ['Kelp Fronds', 22], ['Bubble Stream', 20], ['Coral Fan', 18], ['Sun Motes', 16]]);
        shAccK = g.home ? 'Natural' : wpick(E, [['Natural', 26], ['Barnacles', 22], ['Gold Rim', 20], ['Algae Trail', 18], ['Star Spots', 14]]);
        T(g, 'Rare Find', rf.label);
        T(g, 'Habitat', habK); T(g, 'Shell', shellK); T(g, 'Escort', escK); T(g, 'Course', courseK);
        T(g, 'Current', curVisK); T(g, 'Shell Accent', shAccK);
      }

      const WT = ST_HAB[habK], W = WT.w;
      const SH = ST_SHELL[shellK];
      const dir = courseK === 'Left' ? -1 : 1;
      const pitch = leg && leg.id === 2 ? 0 : courseK === 'Rising' ? -0.2 : courseK === 'Diving' ? 0.18 : 0;
      const sc = leg && leg.id === 2 ? 1.02 : (g.home ? 1 : R.range(0.9, 1.05));
      const rx = 11 * sc, ry = 7.4 * sc;
      const ax0 = g.home ? 21 : R.range(19, 23), ay0 = leg && leg.id === 2 ? 29 : (g.home ? 20 : R.range(18, 22));
      const slant = WT.slant;

      const S = leg ? (leg.id === 0 ? ST_ASTRAL[lNeb].shell : leg.id === 1 ? ST_BISM[lOxide].shell : pal('#243818 #3c5c24 #588230 #7ca842 #aed064')) : SH.s;
      const Kk = leg ? (leg.id === 0 ? ST_ASTRAL[lNeb].shell : leg.id === 1 ? ST_BISM[lOxide].skin : SH.k) : SH.k;
      const ink = leg ? (leg.id === 0 ? hx('#08061c') : leg.id === 1 ? ST_BISM[lOxide].ink : hx('#0a1c2e')) : W[0];
      const EYE = hx('#0c0e18');
      const RS = ST_RIDER[escK === 'Pilot Stripes' ? 'Pilot Stripes' : 'Tang School'];

      // Precompute pitched turtle body sprite (shell, scutes, neck, head, tail) once in make()!
      const bx0 = -Math.ceil(rx + 6), bx1 = Math.ceil(rx + 10), by0 = -Math.ceil(ry + 5), by1 = Math.ceil(ry + 5);
      const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
      const body = new Uint32Array(bw * bh), hx0 = rx + 3.3 * sc;
      const cp = Math.cos(pitch), sp0 = Math.sin(pitch);
      const starNodes = []; // for Astral Voyager glowing scute nodes
      const bisSpecMask = leg && leg.id === 1 ? new Uint8Array(bw * bh) : null;
      for (let yy = by0; yy <= by1; yy++) for (let xx = bx0; xx <= bx1; xx++) {
        const px = xx + 0.5, py = yy + 0.5;
        const lx = px * cp + py * sp0, ly = -px * sp0 + py * cp;
        let c = 0, spBit = 0;
        const u = lx / rx, taper = 1 - 0.2 * Math.max(0, -u), v = ly / (ry * taper), r2 = u * u + v * v;
        if (r2 <= 1) {
          if (r2 > 0.78) {
            const ang = Math.atan2(v, u), seam = Math.abs(frac(ang / TAU * 22) - 0.5) > 0.4;
            if (leg && leg.id === 1) {
              const BP = ST_BISM[lOxide];
              const seg = Math.floor(((ang + Math.PI) / TAU) * 16);
              c = seam ? BP.void[0] : v < -0.35 ? BP.spec : BP.oxide[seg % 6];
              if (!seam && v < 0.2) spBit = 1;
            } else {
              c = seam ? S[0] : v < -0.3 ? S[4] : v < 0.35 ? S[3] : S[2];
            }
          } else {
            let b1 = 1e9, b2 = 1e9, id = 0;
            for (let k = 0; k < SCUTES.length; k++) {
              const dx = (u - SCUTES[k][0]) * rx, dy = (v - SCUTES[k][1]) * ry, dd = dx * dx + dy * dy;
              if (dd < b1) { b2 = b1; b1 = dd; id = k; } else if (dd < b2) b2 = dd;
            }
            const d1 = Math.sqrt(b1), gap = Math.sqrt(b2) - d1;
            if (leg && leg.id === 1) {
              // Stepped metallic bismuth hopper-crystal scutes: solid rich oxide plates with crisp specular bevels
              const BP = ST_BISM[lOxide];
              if (gap < 0.85) c = BP.void[0];
              else {
                const oxOuter = BP.oxide[id % 6];
                const oxInner = BP.oxide[(id + 2) % 6];
                if (d1 < 1.35) { c = v < 0.15 ? BP.spec : oxInner; spBit = 1; }
                else if (d1 < 2.25) { c = oxInner; if (v < -0.1) spBit = 1; }
                else { c = oxOuter; if (gap < 1.35 && v < -0.15) spBit = 1; }
              }
            } else if (gap < 0.75) {
              c = S[0];
            } else {
              let tone = v < -0.3 ? 3 : v < 0.35 ? 2 : 1;
              if (gap > 2.1 && d1 < 2.2) tone++;
              c = S[clamp(tone, 1, 4)];
            }
          }
        } else {
          const hu = (lx - hx0) / (3.7 * sc), hv = ly / (2.8 * sc) * (1 + Math.max(0, hu) * 0.4);
          const nu = (lx - rx + 0.2) / (3 * sc), nv = ly / (2.4 * sc);
          if (hu * hu + hv * hv <= 1) {
            const ex = lx - hx0 - 0.8 * sc, ey = ly + 1.0 * sc;
            if (Math.abs(ex) < 1 && Math.abs(ey) < 0.8) c = ex > 0 && ey < 0 ? (leg && leg.id === 1 ? ST_BISM[lOxide].spec : hx('#f2f8ff')) : EYE;
            else if (hu > 0.8) c = Kk[1];
            else if (Math.abs(hu + 0.1) < 0.12 && Math.abs(hv) < 0.7) c = leg && leg.id === 1 ? ST_BISM[lOxide].oxide[3] : Kk[1];
            else { c = hv < -0.3 ? Kk[4] : hv < 0.4 ? Kk[3] : Kk[2]; if (leg && leg.id === 1 && hv < -0.35) spBit = 1; }
          } else if (nu * nu + nv * nv <= 1 && lx > rx - 2) c = nv < -0.2 ? Kk[3] : Kk[2];
          else if (lx < -rx * 0.8 + 0.5 && lx > -rx * 0.8 - 2.6 * sc && Math.abs(ly) < (lx + rx * 0.8 + 2.6 * sc) * 0.45) c = Kk[2];
        }
        const bi = (yy - by0) * bw + xx - bx0;
        body[bi] = c;
        if (bisSpecMask && spBit) bisSpecMask[bi] = 1;
      }
      if (leg && leg.id === 0) {
        for (const [su, sv] of SCUTES) {
          const lx = su * rx * 0.85, ly = sv * ry * 0.85;
          starNodes.push([Math.round(lx * cp - ly * sp0), Math.round(lx * sp0 + ly * cp)]);
        }
      }

      // ---- Precompute static / periodic background tables (makes frames super fast!) ----
      const REEF_LEN = 128;
      const reef0 = new Uint8Array(REEF_LEN), reef1 = new Uint8Array(REEF_LEN);
      for (let x = 0; x < REEF_LEN; x++) {
        for (let layer = 0; layer < 2; layer++) {
          const h1 = 0.5 + 0.5 * Math.sin(x / REEF_LEN * TAU * (layer ? 4 : 5) + seed * (layer + 1)) * Math.sin(x / REEF_LEN * TAU * 2 + layer);
          const spk = K.hash(x >> 1, layer, seed) < 0.32 ? 1.6 + 2.6 * K.hash(x >> 1, layer + 5, seed) : 0;
          const base = habK === 'Lagoon Floor' ? (layer ? 8 : 11) : habK === 'Blue Abyss' ? (layer ? 2 : 4) : (layer ? 4 : 7);
          const h = Math.round(base + h1 * 4.5 + spk);
          if (layer === 0) reef0[x] = h; else reef1[x] = h;
        }
      }
      const RF = [
        [W[2], mix(W[3], WT.tint, 0.22), mix(W[4], WT.tint, 0.28)],
        [mix(W[1], WT.tint, 0.15), mix(W[2], WT.tint, 0.34), mix(W[4], WT.tint, 0.44)],
      ];
      // Precompute base water vertical index + Bayer dither per pixel
      const wBase = new Float32Array(n * n);
      for (let y = 0; y < n; y++) {
        const bv = 6.6 - (y / n) * 5.4;
        for (let x = 0; x < n; x++) wBase[y * n + x] = bv + DITH[((y & 3) << 2) | (x & 3)];
      }

      // Precompute Legendary static canvases
      const legBG = new Uint32Array(n * n), legBGg = { n, d: legBG };
      const bisOx = leg && leg.id === 1 ? new Uint8Array(n * n) : null;
      const bisBev = leg && leg.id === 1 ? new Uint8Array(n * n) : null;
      const astStars = [];
      if (leg && leg.id === 0) {
        const AP = ST_ASTRAL[lNeb];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const diag = (x * 0.7 + y * 0.9) / n;
          const neb = Math.exp(-Math.pow((y - (n * 0.48 + Math.sin(x * 0.12 + seed) * 8)) / 10, 2));
          const n2 = 0.5 + 0.5 * Math.sin(x * 0.25 - y * 0.2 + seed);
          const v = neb * (0.7 + 0.3 * n2);
          legBG[y * n + x] = v > 0.28 ? rampD(AP.neb, (v - 0.28) * 5.4, x, y) : rampD(AP.bg, diag * 3, x, y);
        }
        // Celestial body in top corner
        const cx = dir > 0 ? 40 : 10, cy = 9;
        if (lCel === 'Ringed Planet') {
          X.disc(legBGg, cx, cy, 4.2, AP.neb[3]);
          X.disc(legBGg, cx - 1, cy - 1, 3.6, AP.neb[2]);
          for (let q = -7; q <= 7; q++) {
            const rxp = Math.round(cx + q), ryp = Math.round(cy + q * 0.32);
            if (Math.abs(q) >= 3 || ryp >= cy) put(legBGg, rxp, ryp, AP.star);
          }
        } else if (lCel === 'Crescent Moon') {
          X.disc(legBGg, cx, cy, 4.4, AP.star);
          X.disc(legBGg, cx - 2.1, cy - 0.6, 3.8, AP.bg[1]);
        } else {
          K.glow(legBGg, cx - 2, cy, 6, AP.neb[3], 3, 0.5); X.disc(legBGg, cx - 2, cy, 2.2, AP.star);
          K.glow(legBGg, cx + 3, cy + 3, 4, AP.shell[4], 2, 0.45); X.disc(legBGg, cx + 3, cy + 3, 1.4, AP.shell[4]);
        }
        for (let i = 0; i < 34; i++) {
          const sx0 = Math.floor(leg.R() * n), sy0 = Math.floor(leg.R() * n);
          astStars.push({ x: sx0, y: sy0, ph: leg.R() * TAU, big: i < 7 });
        }
      } else if (leg && leg.id === 1) {
        // Bismuth Carapace: stepped metallic bismuth hopper-crystal vault with vivid oxide terraces & dark center contrast
        const BP = ST_BISM[lOxide];
        bisOx.fill(255);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          const dc = Math.hypot((x - 24) * 0.9, (y - 22) * 1.1) / 34;
          legBG[i] = rampD(BP.void, clamp(dc * 2.2, 0, 2.5), x, y);
        }
        if (lLat === 'Hopper Terraces') {
          // Overlapping rectilinear concentric bismuth hopper crystals framing the open metallic vault
          const hoppers = [
            [7, 7, 11, 0], [42, 7, 10, 2], [9, 42, 12, 4], [41, 41, 11, 1],
            [25, 3, 9, 3], [26, 46, 10, 5], [3, 25, 8, 2], [47, 25, 8, 0],
          ];
          for (let h = 0; h < hoppers.length; h++) {
            const [hx1, hy1, hr, c0] = hoppers[h];
            for (let y = Math.max(0, hy1 - hr); y <= Math.min(n - 1, hy1 + hr); y++) {
              for (let x = Math.max(0, hx1 - hr); x <= Math.min(n - 1, hx1 + hr); x++) {
                const dx = x - hx1, dy = y - hy1;
                const dInf = Math.max(Math.abs(dx), Math.abs(dy));
                if (dInf > hr) continue;
                const i = y * n + x;
                const ring = dInf % 3;
                const tier = (c0 + Math.floor(dInf / 3)) % 6;
                if (ring === 0) {
                  // Stepped ridge: top/left catches razor specular light, bottom/right drops into shadow
                  const lit = (dy === -dInf) || (dx === -dInf);
                  bisOx[i] = tier;
                  bisBev[i] = lit ? 2 : 3;
                } else if (ring === 1) {
                  bisOx[i] = tier;
                  bisBev[i] = 1;
                } else {
                  bisOx[i] = 255;
                  bisBev[i] = 0;
                  legBG[i] = BP.void[0];
                }
              }
            }
          }
        } else if (lLat === 'Chevron Ingots') {
          // Solid stepped interlocking metallic bismuth crystal ingots framing top & bottom vault
          const blocks = [
            [0, 0, 14, 11, 0], [13, 0, 12, 9, 2], [24, 0, 14, 10, 4], [37, 0, 13, 12, 1],
            [0, 39, 13, 11, 3], [12, 41, 13, 9, 5], [24, 40, 13, 10, 1], [36, 38, 14, 12, 4],
            [0, 11, 6, 13, 5], [44, 12, 6, 13, 2], [0, 26, 6, 13, 1], [44, 25, 6, 13, 3],
          ];
          for (const [bx0, by0, bw0, bh0, c0] of blocks) {
            const x1 = Math.min(n - 1, bx0 + bw0 - 1), y1 = Math.min(n - 1, by0 + bh0 - 1);
            for (let y = by0; y <= y1; y++) for (let x = bx0; x <= x1; x++) {
              const i = y * n + x;
              const dEdge = Math.min(x - bx0, x1 - x, y - by0, y1 - y);
              const tier = (c0 + (dEdge >> 1)) % 6;
              const topLeft = (x - bx0 === dEdge) || (y - by0 === dEdge);
              if (dEdge === 0) { bisOx[i] = tier; bisBev[i] = topLeft ? 2 : 3; }
              else if (dEdge === 1) { bisOx[i] = tier; bisBev[i] = 1; }
              else if (dEdge === 2) { bisOx[i] = (tier + 1) % 6; bisBev[i] = topLeft ? 2 : 3; }
              else if (dEdge === 3) { bisOx[i] = (tier + 2) % 6; bisBev[i] = 1; }
              else { bisOx[i] = 255; bisBev[i] = 0; legBG[i] = BP.void[0]; }
            }
          }
        } else {
          // Geode Cavity: towering stepped rectilinear bismuth crystal spires framing top & bottom vault
          for (let x = 0; x < n; x++) {
            const col = Math.floor(x / 5);
            const hTop = 5 + ((col * 7 + (seed % 5)) % 9);
            const hBot = 6 + (((col + 3) * 5 + (seed % 7)) % 10);
            const localX = x % 5;
            for (let y = 0; y < hTop; y++) {
              const i = y * n + x;
              const tier = (col + (y >> 1)) % 6;
              bisOx[i] = tier;
              bisBev[i] = (localX === 0 || y === hTop - 1) ? 2 : (localX === 4 ? 3 : (y & 1) ? 1 : 0);
              if (bisBev[i] === 0) { bisOx[i] = 255; legBG[i] = BP.void[1]; }
            }
            for (let y = n - hBot; y < n; y++) {
              const i = y * n + x;
              const tier = (col + 2 + ((n - 1 - y) >> 1)) % 6;
              bisOx[i] = tier;
              bisBev[i] = (localX === 0 || y === n - hBot) ? 2 : (localX === 4 ? 3 : (y & 1) ? 1 : 0);
              if (bisBev[i] === 0) { bisOx[i] = 255; legBG[i] = BP.void[1]; }
            }
          }
        }
      } else if (leg && leg.id === 2) {
        const IP = ST_ISLE[lSky], H0 = 23;
        for (let y = 0; y < H0; y++) for (let x = 0; x < n; x++) legBG[y * n + x] = rampD(IP.sky, (y / H0) * (IP.sky.length - 0.4), x, y);
        if (lSky === 'Starry Dusk') {
          for (let i = 0; i < 18; i++) legBG[Math.floor(leg.R() * (H0 - 4)) * n + Math.floor(leg.R() * n)] = hx('#f4f2dc');
        } else {
          // Clouds
          for (let i = 0; i < 3; i++) {
            const cx = 8 + i * 16 + Math.floor(leg.R() * 4), cy = 5 + (i & 1) * 4;
            K.ell(legBGg, cx, cy, 5.5, 2, IP.sky[4]);
            K.ell(legBGg, cx + 2, cy - 1, 3.2, 1.6, hx('#fff8ee'));
          }
        }
        for (let y = H0; y < n; y++) for (let x = 0; x < n; x++) legBG[y * n + x] = rampD(IP.sea, (1 - (y - H0) / (n - H0)) * (IP.sea.length - 1.2), x, y);
      }

      // Companion cast
      const nR = g.home ? 3 : R.int(3, 5);
      const riders = [];
      const spots = [[-9, 10], [5, 11], [-3, 16.5], [11, -12], [-15, 14.5]];
      for (let i = 0; i < nR; i++) riders.push({ ox: spots[i][0] * sc + (g.home ? 0 : R.range(-1, 1)), oy: spots[i][1] * sc, ph: R.range(0, TAU), f: R.range(0.65, 1.15) });
      const motes = [];
      for (let i = 0; i < 10; i++) motes.push({ x: R.range(0, n), y: R.range(5, n - 12), z: R.range(0.4, 1), ph: R.range(0, TAU) });
      const bubbles = [], sparkRings = [];
      const rayT = new Float32Array(Math.ceil((n + Math.abs(slant) * n + 2) * 2) + 4), u0 = Math.min(0, slant * n) - 1;
      const surfT = new Float32Array(n);

      let sp = g.home ? 0.55 : R.range(0, 1), boost = 0, surge = 0, scroll = 0, targetY = ay0, curY = ay0, dragBubT = -9, tapIdx = 0;
      const Lf = K.layer(n), fpts = new Float32Array(10);

      const flipper = (ox, oy, sy, th, len, w0, bend, lit, box) => {
        const dx = -Math.sin(th), dy = sy * Math.cos(th);
        for (let k = 0; k <= 4; k++) { const u = k / 4; fpts[k * 2] = ox + dx * len * u - bend * u * u; fpts[k * 2 + 1] = oy + dy * len * u; }
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (let k = 0; k <= 4; k++) { const px = fpts[k * 2], py = fpts[k * 2 + 1]; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
        const ix0 = Math.max(0, Math.floor(x0 - w0 - 1)), ix1 = Math.min(n - 1, Math.ceil(x1 + w0 + 1));
        const iy0 = Math.max(0, Math.floor(y0 - w0 - 1)), iy1 = Math.min(n - 1, Math.ceil(y1 + w0 + 1));
        if (ix0 < box[0]) box[0] = ix0; if (iy0 < box[1]) box[1] = iy0; if (ix1 > box[2]) box[2] = ix1; if (iy1 > box[3]) box[3] = iy1;
        for (let y = iy0; y <= iy1; y++) {
          const row = y * n;
          for (let x = ix0; x <= ix1; x++) {
            const { d2, u } = spine2(x + 0.5, y + 0.5, fpts);
            const w = w0 * (0.7 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.25))) * (1 - 0.75 * u * u) + 0.3;
            if (d2 > w * w) continue;
            const k = Math.min(3, Math.floor(u * 4)), sx = fpts[k * 2 + 2] - fpts[k * 2], syy = fpts[k * 2 + 3] - fpts[k * 2 + 1];
            const side = (sx * (y + 0.5 - fpts[k * 2 + 1]) - syy * (x + 0.5 - fpts[k * 2])) * sy;
            let c = frac(u * len / 2.4) < 0.28 ? (leg && leg.id === 1 ? ST_BISM[lOxide].oxide[Math.floor(u * 5) % 6] : Kk[1]) : lit ? Kk[3] : Kk[2];
            if (side < -0.55 * w && d2 > (w - 1.1) * (w - 1.1)) c = leg && leg.id === 1 ? ST_BISM[lOxide].spec : lit ? Kk[4] : Kk[3];
            Lf.d[row + x] = c;
          }
        }
      };
      const sm = v => v * v * (3 - 2 * v);
      const strokeA = p => p < 0.4 ? 0.12 + 1.2 * sm(p / 0.4) : 1.32 - 1.2 * sm((p - 0.4) / 0.6);

      return (t, dt) => {
        // ---- Interactive tap & drag ----
        for (const tp of g.input.taps()) {
          tapIdx++;
          const tx = dir < 0 ? (1 - tp.x) * n : tp.x * n, ty = tp.y * n;
          boost = 1.15; surge = Math.min(4.5, surge + 2.8);
          targetY = clamp(ty, leg && leg.id === 2 ? 26 : 12, leg && leg.id === 2 ? 32 : 34);
          sparkRings.push({ x: tx, y: ty, t0: t });
          for (let k = 0; k < 5; k++) bubbles.push({ t0: t + k * 0.14, x: 0, y: 0, ph: k * 1.6 + tapIdx, set: false, r: 0.9 + (k & 1) * 0.5 });
        }
        if (g.input.down && g.input.inside) {
          const tx = dir < 0 ? (1 - g.input.x) * n : g.input.x * n, ty = g.input.y * n;
          targetY = clamp(ty, leg && leg.id === 2 ? 26 : 11, leg && leg.id === 2 ? 33 : 35);
          boost = Math.max(boost, 0.55);
          if (t - dragBubT > 0.14) {
            dragBubT = t;
            bubbles.push({ t0: t, x: tx, y: ty, ph: t * 3, set: true, r: 0.85 });
          }
        } else {
          targetY += (ay0 - targetY) * Math.min(1, dt * 0.6);
        }
        for (let k = sparkRings.length - 1; k >= 0; k--) if (t - sparkRings[k].t0 > 1.5) sparkRings.splice(k, 1);

        boost = Math.max(0, boost - dt * 0.72);
        surge *= Math.pow(0.45, dt);
        curY += (targetY - curY) * Math.min(1, dt * 3.2);
        sp += dt / 3.5 * (1 + boost * 1.7);
        scroll += dt * (1.2 + boost * 2.2);
        const p = frac(sp), A = strokeA(p);
        const cx = Math.round(ax0 + Math.sin(t * 0.3) * 1.6 + surge);
        const cy = Math.round(curY + Math.sin(t * 0.5) * 1.3);

        // ---- Background render ----
        if (!leg) {
          const ph = t * 0.32;
          for (let k = 0; k < rayT.length; k++) { const u = u0 + k * 0.5; rayT[k] = Math.sin(u * 0.27 + ph) + Math.sin(u * 0.13 - ph * 0.7 + 2.1) * 0.9 + Math.sin(u * 0.61 + ph * 1.6) * 0.3; }
          for (let x = 0; x < n; x++) surfT[x] = 1.4 + Math.sin(x * 0.45 + t * 1.4) * 0.7 + Math.sin(x * 0.19 - t * 0.9) * 0.5;
          const Wmax = W.length - 1;
          for (let y = 0; y < n; y++) {
            const fade = clamp(1 - y / (n * 0.82), 0, 1), row = y * n, ySlant = y * slant - u0;
            for (let x = 0; x < n; x++) {
              const surf = surfT[x];
              if (y < surf) { d[row + x] = W[8]; continue; }
              if (y < surf + 1.2) { d[row + x] = W[7]; continue; }
              let v = wBase[row + x];
              if (rayT[Math.round((x + ySlant) * 2)] > 0.78) v += 0.55 + fade * 1.35;
              const idx = v < 0 ? 0 : v > Wmax ? Wmax : v | 0;
              d[row + x] = W[idx];
            }
          }
          // Precomputed periodic reef scrolling smoothly
          for (let layer = 0; layer < 2; layer++) {
            const arr = layer ? reef1 : reef0, off = Math.floor(scroll * (layer ? 1.8 : 0.9) * dir);
            const Rf = RF[layer];
            for (let x = 0; x < n; x++) {
              const xi = (x + off) & 127, h = arr[xi], hl = arr[(xi - 1) & 127], hr = arr[(xi + 1) & 127];
              const top = Math.max(0, n - h);
              for (let y = top; y < n; y++) d[y * n + x] = y === top ? Rf[2] : y === top + 1 && hl < h ? Rf[2] : (hr > h && y < top + 3 ? Rf[0] : Rf[1]);
              // Dancing sandy caustics on Lagoon Floor
              if (habK === 'Lagoon Floor' && layer === 1 && ((x + Math.floor(t * 3 + Math.sin(x * 0.3) * 2)) & 5) === 0 && top + 2 < n) {
                d[(top + 2) * n + x] = W[7];
              }
            }
          }
          // Swaying kelp / sea-fans in Emerald Drop
          if (habK === 'Emerald Drop') {
            for (let i = 0; i < 4; i++) {
              const kx = ((i * 14 + 4 - Math.floor(scroll * 1.4)) % n + n) % n, kh = 10 + (i % 3) * 4;
              for (let r = 0; r < kh; r++) {
                const xx = clamp(Math.round(kx + Math.sin(t * 1.5 + r * 0.4 + i) * 1.4), 0, n - 1), yy = n - 1 - r;
                d[yy * n + xx] = r < 3 ? W[1] : W[4];
              }
            }
          }
          // Drifting water motes
          for (const m of motes) {
            const x = Math.round(((m.x - scroll * 2.4 * m.z * dir) % n + n) % n), y = Math.round(m.y + Math.sin(t * 0.6 + m.ph) * 1.4);
            const c = mix(d[clamp(y, 0, n - 1) * n + x], W[8], 0.3 * m.z);
            put(g, x, y, c); put(g, x + 1, y, c);
          }
        } else if (leg.id === 0) {
          // Astral Voyager: deep nebula + parallax twinkling stars + stardust trail
          const AP = ST_ASTRAL[lNeb];
          d.set(legBG);
          for (const st of astStars) {
            const x = ((st.x - Math.floor(scroll * (st.big ? 1.5 : 0.7))) % n + n) % n;
            const tw = Math.sin(t * 3.2 + st.ph);
            if (tw > -0.3) {
              put(g, x, st.y, tw > 0.65 ? AP.star : AP.neb[3]);
              if (st.big && tw > 0.5) { put(g, x - 1, st.y, AP.neb[2]); put(g, x + 1, st.y, AP.neb[2]); put(g, x, st.y - 1, AP.neb[2]); put(g, x, st.y + 1, AP.neb[2]); }
            }
          }
          // Shimmering stardust wake behind turtle
          for (let q = 0; q < 10; q++) {
            const wx0 = Math.round(cx - 11 - q * 1.6), wy0 = Math.round(cy + Math.sin(t * 2.5 + q * 0.8) * 3.5);
            if (wx0 >= 0 && wx0 < n && wy0 >= 0 && wy0 < n) put(g, wx0, wy0, q < 4 ? AP.star : AP.neb[3 - (q >> 2)]);
          }
        } else if (leg.id === 1) {
          // Bismuth Carapace: stepped metallic bismuth crystal vault + razor specular glint sweep & iridescent oxide shimmer
          const BP = ST_BISM[lOxide], OX = BP.oxide, VD = BP.void;
          const beam = ((t * 14 + surge * 3) % (n + 34)) - 17;
          const oxShift = lLust === 'Oxide Shimmer' ? Math.floor(t * 2.2) : 0;
          for (let y = 0; y < n; y++) {
            const row = y * n, bx = beam - y * 0.55;
            for (let x = 0; x < n; x++) {
              const i = row + x, ox = bisOx[i];
              if (ox === 255) { d[i] = legBG[i]; continue; }
              const bev = bisBev[i];
              const idx = (ox + oxShift + (lLust === 'Oxide Shimmer' ? ((x + y) >> 4) : 0)) % 6;
              const dist = Math.abs(x - bx);
              if (bev === 2) {
                d[i] = dist < 4.5 ? BP.spec : dist < 8.5 ? mix(OX[idx], BP.spec, 0.52) : OX[idx];
              } else if (bev === 1) {
                d[i] = dist < 3.5 ? mix(OX[idx], BP.spec, 0.35) : mix(OX[idx], VD[1], 0.42);
              } else {
                d[i] = mix(OX[idx], VD[0], 0.72);
              }
            }
          }
          // Subtle floating metallic micro-sparks in the dark center vault
          for (let i = 0; i < 6; i++) {
            const m = motes[i];
            const sx2 = Math.round(((m.x - scroll * 2.1 * m.z) % n + n) % n), sy2 = Math.round(m.y + Math.sin(t * 1.4 + m.ph) * 1.3);
            if (Math.sin(t * 4.5 + m.ph) > 0.25) put(g, sx2, sy2, i & 1 ? BP.spec : OX[(i + oxShift) % 6]);
          }
        } else {
          // Coral Sanctuary: half-sky / half-sea world with rippling horizon & circling birds
          const IP = ST_ISLE[lSky], H0 = 23;
          d.set(legBG);
          for (let x = 0; x < n; x++) {
            const hy = H0 + Math.round(Math.sin(x * 0.35 + t * 1.8) * 0.6);
            put(g, x, hy, IP.sea[6]);
            if ((x + Math.floor(t * 4)) % 7 === 0) put(g, x, hy + 2, IP.sea[5]);
          }
          // Rainbow Mist wonder arching behind shell
          if (lWonder === 'Rainbow Mist') {
            const rCols = [hx('#e86868'), hx('#f0b050'), hx('#68c898'), hx('#6aa4e8')];
            for (let b = 0; b < 4; b++) {
              const rr = 14 - b;
              for (let q = 2; q < 22; q++) {
                const ang = Math.PI + (q / 24) * Math.PI;
                const rxp = Math.round(cx + Math.cos(ang) * rr), ryp = Math.round(cy - 5 + Math.sin(ang) * rr * 0.85);
                if (rxp >= 0 && rxp < n && ryp >= 0 && ryp < H0) d[ryp * n + rxp] = mix(d[ryp * n + rxp], rCols[b], 0.5);
              }
            }
          }
          // Tiny seabirds wheeling in sky
          for (let i = 0; i < 2; i++) {
            const bx = Math.round(((8 + i * 24 + t * (2.6 + i)) % (n + 6)) - 3), by = 5 + i * 4 + Math.round(Math.sin(t * 2 + i) * 1.2);
            const fl = Math.sin(t * 6 + i * 2) > 0;
            put(g, bx, by, hx('#f6f2e8')); put(g, bx - 1, by + (fl ? -1 : 0), hx('#2c3448')); put(g, bx + 1, by + (fl ? -1 : 0), hx('#2c3448'));
          }
        }

        // ---- Distant Manta Ray (behind turtle if Escort === 'Manta Ray') ----
        if (!leg && escK === 'Manta Ray') {
          const mx = Math.round(((n + 14 - (scroll * 1.9 + 12)) % (n + 18)) - 9), my = Math.round(10 + Math.sin(t * 0.7) * 2.2);
          const mC = { m: W[2], t: W[1] };
          K.blit(g, MANTA, mx, my, mC, false);
          put(g, mx + 4, my + 2, W[6]); put(g, mx + 6, my + 3, W[6]);
        }

        // ---- Turtle: flippers + pre-baked pitched body (tight commitBox!) ----
        const rA = 0.82 + Math.sin(sp * TAU) * 0.22;
        const box = [n, n, 0, 0];
        // Far flippers slightly tucked & foreshortened so the far front flipper never reads as a dorsal fin!
        if (!(leg && leg.id === 2)) {
          flipper(cx - 7.8 * sc, cy - 3.8 * sc, -1, rA, 5 * sc, 1.5 * sc, 0.5, 0, box);
          flipper(cx + 4.8 * sc, cy - 4.4 * sc, -1, A * 0.78 + 0.38, 8.8 * sc, 1.9 * sc, 3.2, 0, box);
        }
        flipper(cx - 7.8 * sc, cy + 4.0 * sc, 1, rA, 5.8 * sc, 1.7 * sc, 0.6, 1, box);
        flipper(cx + 5 * sc, cy + 4.8 * sc, 1, A, 13.5 * sc, 2.35 * sc, 3, 1, box);

        const bodyX0 = cx + bx0, bodyY0 = cy + by0;
        if (bodyX0 < box[0]) box[0] = bodyX0; if (bodyY0 < box[1]) box[1] = bodyY0;
        if (bodyX0 + bw > box[2]) box[2] = bodyX0 + bw; if (bodyY0 + bh > box[3]) box[3] = bodyY0 + bh;
        const bisSweep = leg && leg.id === 1 ? ((t * 14 + surge * 3) % (n + 34)) - 17 : -99;
        const bisSpecC = leg && leg.id === 1 ? ST_BISM[lOxide].spec : 0;
        for (let yy = 0; yy < bh; yy++) {
          const y = bodyY0 + yy; if (y < 0 || y >= n) continue;
          const row = y * n, brow = yy * bw;
          for (let xx = 0; xx < bw; xx++) {
            const x = bodyX0 + xx, bi = brow + xx, c = body[bi];
            if (c && x >= 0 && x < n) {
              Lf.d[row + x] = (bisSpecMask && bisSpecMask[bi] && Math.abs((x + y * 0.55) - bisSweep) < 4.2) ? bisSpecC : c;
            }
          }
        }
        commitBox(g, Lf, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);

        // Astral Voyager: glowing constellation star nodes & links on the shell!
        if (leg && leg.id === 0) {
          const AP = ST_ASTRAL[lNeb];
          for (let k = 0; k < starNodes.length; k++) {
            const [nx0, ny0] = starNodes[k], px = cx + nx0, py = cy + ny0;
            if (k < 3) X.line(g, px, py, cx + starNodes[k + 1][0], cy + starNodes[k + 1][1], AP.neb[3]);
            put(g, px, py, Math.sin(t * 3 + k) > 0 ? AP.star : AP.neb[4]);
          }
        }
        // Coral Sanctuary: miniature thriving island perched right on the turtle's domed shell!
        if (leg && leg.id === 2) {
          const sy0 = cy - 7;
          // Lush grassy hill cap over top of shell
          K.ell(g, cx - 1, sy0 + 1, 9, 3.2, (x, y, nx, ny) => ny < -0.1 ? hx('#8ec452') : hx('#488232'));
          if (lIsle === 'Palm Grove') {
            // Two miniature swaying lush palm trees with arched fronds
            for (let p2 = 0; p2 < 2; p2++) {
              const px = cx - 4 + p2 * 6, ph = p2 ? 8 : 6, sw = Math.sin(t * 1.6 + p2) * 0.9;
              for (let r = 0; r < ph; r++) put(g, Math.round(px + (r / ph) * sw * 1.5), sy0 - r, r & 1 ? hx('#8a5a32') : hx('#6c4222'));
              const tx = Math.round(px + sw * 1.5), ty = sy0 - ph;
              for (const [fx, fy] of [[-3, 1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [3, 1], [-2, 2], [2, 2]]) put(g, tx + fx, ty + fy, hx('#2e7c38'));
              for (const [fx, fy] of [[-1, -1], [0, -2], [1, -1], [2, 0]]) put(g, tx + fx, ty + fy, hx('#8cd054'));
            }
          } else if (lIsle === 'Red Shrine') {
            // Tiny crimson wooden pavilion & warm glowing lantern
            rect(g, cx - 4, sy0 - 5, 7, 4, hx('#b83428'));
            rect(g, cx - 5, sy0 - 6, 9, 2, hx('#2a2034'));
            rect(g, cx - 3, sy0 - 8, 5, 2, hx('#3a2e48'));
            rect(g, cx - 1, sy0 - 3, 2, 2, Math.sin(t * 3) > -0.5 ? hx('#ffe88c') : hx('#e89c3c'));
          } else {
            // Miniature coastal tide tower with blinking warm beacon
            rect(g, cx - 2, sy0 - 9, 4, 9, hx('#ece4d4'));
            rect(g, cx - 2, sy0 - 7, 4, 2, hx('#cc4638'));
            rect(g, cx - 2, sy0 - 3, 4, 2, hx('#cc4638'));
            rect(g, cx - 1, sy0 - 11, 2, 2, Math.sin(t * 4) > 0 ? hx('#fff4a8') : hx('#e09838'));
          }
          // Cascading white-foam waterfall pouring off shell rim into sea!
          if (lWonder === 'Twin Falls') {
            for (const wx0 of [cx - 7, cx + 4]) {
              for (let r = 0; r < 6; r++) {
                const foam = ((r - Math.floor(t * 7)) & 1) === 0;
                put(g, wx0, sy0 + 2 + r, foam ? hx('#eef8fc') : hx('#88d2e4'));
              }
              put(g, wx0 - 1, sy0 + 8, hx('#eef8fc')); put(g, wx0 + 1, sy0 + 8, hx('#eef8fc'));
            }
          }
        }

        // ---- Escort / Companions ----
        if (!leg || leg.id === 1 || leg.id === 2) {
          if (!leg && escK === 'Moon Jellies') {
            for (let i = 0; i < 3; i++) {
              const r = riders[i], jx = Math.round(cx + r.ox + Math.sin(t * 0.9 + r.ph) * 2), jy = Math.round(cy + r.oy + Math.sin(t * 1.8 + r.ph) * 1.4);
              const pulse = Math.sin(t * 2.5 + r.ph) > 0;
              rect(g, jx - 2, jy, 5, 2, hx('#d880a8')); rect(g, jx - 1, jy - 1, 3, 1, hx('#fce0ee'));
              put(g, jx - 1, jy + 2, hx('#f0a8c8')); put(g, jx + 1, jy + 2, hx('#f0a8c8'));
              if (pulse) { put(g, jx, jy + 3, hx('#c26890')); }
            }
          } else if (!leg && escK === 'Hatchling') {
            // Adorable crisp-outlined baby sea turtle swimming above/ahead of its parent!
            const hx1 = Math.round(cx + 9 + Math.sin(t * 0.9) * 1.6), hy1 = Math.round(cy - 12 + Math.sin(t * 1.5) * 1.1);
            const fl = Math.sin(sp * TAU * 2) > 0 ? 1 : -1;
            rect(Lf, hx1 - 3, hy1 - 1, 6, 3, S[3]); rect(Lf, hx1 - 2, hy1 - 2, 4, 1, S[4]);
            put(Lf, hx1 - 1, hy1, S[1]); put(Lf, hx1 + 1, hy1, S[1]);
            put(Lf, hx1 + 3, hy1, Kk[3]); put(Lf, hx1 + 4, hy1, Kk[4]); put(Lf, hx1 + 4, hy1 - 1, EYE);
            put(Lf, hx1 + 1, hy1 + 2, Kk[3]); put(Lf, hx1 + 1 - fl, hy1 + 3, Kk[2]);
            put(Lf, hx1 + 1, hy1 - 2, Kk[2]); put(Lf, hx1 - 3, hy1 + 1, Kk[2]);
            commitBox(g, Lf, ink, hx1 - 5, hy1 - 4, hx1 + 6, hy1 + 5);
          } else {
            const count = leg && leg.id === 2 ? 2 : (escK === 'Manta Ray' ? 2 : riders.length);
            const rBox = [n, n, 0, 0];
            for (let i = 0; i < count; i++) {
              const r = riders[i], lag = Math.sin(t * r.f + r.ph);
              const x = Math.round(cx + r.ox + lag * 1.3 - 5), y = Math.round(cy + r.oy + Math.sin(t * 0.9 * r.f + r.ph * 2) * 0.9 + (leg && leg.id === 2 ? 2 : 0));
              if (x < rBox[0]) rBox[0] = x; if (y < rBox[1]) rBox[1] = y;
              if (x + 11 > rBox[2]) rBox[2] = x + 11; if (y + 6 > rBox[3]) rBox[3] = y + 6;
              const fr2 = RIDER[Math.floor(t * 3 + i) & 1];
              const Rpal = leg && leg.id === 1 ? { b: ST_BISM[lOxide].skin, s: ST_BISM[lOxide].oxide[(i * 2 + 1) % 6], l: ST_BISM[lOxide].spec, t: ST_BISM[lOxide].oxide[(i * 2 + 3) % 6] } : RS;
              K.blit(Lf, fr2, x, y, (ch, q, rr) => ch === 98 ? (rr <= 1 ? Rpal.b[4] : rr <= 2 ? Rpal.b[3] : Rpal.b[2]) : ch === 108 ? Rpal.l : ch === 115 ? Rpal.s : ch === 100 ? Rpal.b[1] : ch === 84 ? Rpal.t : ch === 69 ? EYE : ch === 109 ? Rpal.b[1] : ch === 102 ? Rpal.b[2] : 0);
            }
            commitBox(g, Lf, ink, rBox[0] - 1, rBox[1] - 1, rBox[2] + 1, rBox[3] + 1);
          }
        } else {
          // Astral Voyager escort: glowing space koi or linked star cluster
          const AP = ST_ASTRAL[lNeb];
          for (let i = 0; i < 3; i++) {
            const r = riders[i], sx1 = Math.round(cx + r.ox + Math.sin(t * 1.1 + r.ph) * 1.8), sy1 = Math.round(cy + r.oy + Math.cos(t * 0.9 + r.ph) * 1.4);
            if (lWake === 'Space Koi') {
              rect(g, sx1 - 2, sy1, 4, 2, AP.neb[3]); put(g, sx1 + 1, sy1, AP.star); put(g, sx1 - 3, sy1 + (Math.sin(t * 6 + i) > 0 ? 1 : 0), AP.neb[2]);
            } else {
              put(g, sx1, sy1, AP.star); put(g, sx1 - 1, sy1, AP.neb[3]); put(g, sx1 + 1, sy1, AP.neb[3]); put(g, sx1, sy1 - 1, AP.neb[3]); put(g, sx1, sy1 + 1, AP.neb[3]);
              if (i > 0) X.line(g, sx1, sy1, Math.round(cx + riders[i - 1].ox + Math.sin(t * 1.1 + riders[i - 1].ph) * 1.8), Math.round(cy + riders[i - 1].oy + Math.cos(t * 0.9 + riders[i - 1].ph) * 1.4), AP.neb[2]);
            }
          }
        }

        // ---- Bubbles & Interactive Sparkle Rings ----
        const hx0g = cx + hx0 * cp;
        const bRim = leg && leg.id === 0 ? ST_ASTRAL[lNeb].star : leg && leg.id === 1 ? ST_BISM[lOxide].spec : W[8];
        const bMid = leg && leg.id === 0 ? ST_ASTRAL[lNeb].neb[3] : leg && leg.id === 1 ? ST_BISM[lOxide].oxide[3] : W[5];
        for (let k = bubbles.length - 1; k >= 0; k--) {
          const b = bubbles[k];
          if (t < b.t0) continue;
          if (!b.set) { b.set = true; b.x = hx0g + 2; b.y = cy - 1; }
          const age = t - b.t0, y = b.y - age * 6.5, x = b.x + Math.sin(age * 5 + b.ph) * 0.9 - age * 0.6;
          if (y < 1) { bubbles.splice(k, 1); continue; }
          const ix = Math.round(x), iy = Math.round(y);
          put(g, ix, iy, bMid); put(g, ix - 1, iy, bRim); put(g, ix + 1, iy, bRim); put(g, ix, iy - 1, bRim); put(g, ix, iy + 1, bRim);
        }
        for (const sr of sparkRings) {
          const a = (t - sr.t0) / 1.4, rr = 1.5 + a * 9;
          for (let q = 0; q < RING_N; q += 4) {
            const x = Math.round(sr.x + RING_C[q] * rr), y = Math.round(sr.y + RING_S[q] * rr);
            if (x >= 0 && x < n && y >= 0 && y < n) put(g, x, y, a < 0.5 ? bRim : bMid);
          }
        }

        // Extra Current & Shell Accent + Rare Find overlays on standard Sea Turtle
        if (!leg) {
          if (curVisK === 'Kelp Fronds') {
            for (let k = 0; k < 2; k++) {
              const kx = k === 0 ? 4 : n - 5;
              for (let r = 0; r < 18; r++) {
                const yy = n - 1 - r, xx = Math.round(kx + Math.sin(t * 1.8 + r * 0.35 + k * 2) * 1.4);
                put(g, xx, yy, r < 6 ? hx('#1c563a') : hx('#2e7c4e'));
                if ((r % 3) === 0) put(g, xx + (r & 1 ? 1 : -1), yy, hx('#4ca464'));
              }
            }
          } else if (curVisK === 'Bubble Stream') {
            for (let k = 0; k < 7; k++) {
              const a = frac(t * 0.35 + k * 0.14), bx = Math.round(8 + (k & 1) * 32 + Math.sin(t * 3 + k) * 1.5), by = Math.round(n - 3 - a * (n - 6));
              put(g, bx, by, W[8]); put(g, bx + 1, by, W[6]);
            }
          } else if (curVisK === 'Coral Fan') {
            const fx = 6, fy = n - 2;
            for (let b = -2; b <= 2; b++) X.line(g, fx, fy, fx + b * 2, fy - 7 + Math.abs(b), b & 1 ? hx('#f0826c') : hx('#d84c5c'));
            put(g, fx, fy - 7, hx('#ffb898'));
          } else if (curVisK === 'Sun Motes') {
            for (let k = 0; k < 10; k++) {
              const mx0 = Math.round(((k * 13 + t * 2.2) % (n - 4)) + 2), my0 = Math.round(5 + (k * 7) % 28 + Math.sin(t * 2 + k) * 1.5);
              if (Math.sin(t * 3 + k) > -0.2) put(g, mx0, my0, hx('#fff2b8'));
            }
          }
          if (shAccK === 'Barnacles') {
            put(g, Math.round(cx - 4), Math.round(cy - 3), hx('#f2ece0')); put(g, Math.round(cx - 3), Math.round(cy - 3), hx('#c4bca8'));
            put(g, Math.round(cx - 6), Math.round(cy + 1), hx('#f2ece0')); put(g, Math.round(cx - 2), Math.round(cy + 2), hx('#e0d8c6'));
          } else if (shAccK === 'Gold Rim') {
            for (let a = 0; a < 10; a++) {
              const ang = a * TAU / 10;
              put(g, Math.round(cx + Math.cos(ang) * (rx * 0.88)), Math.round(cy + Math.sin(ang) * (ry * 0.88)), (a & 1) ? hx('#ffd24c') : hx('#e8a428'));
            }
          } else if (shAccK === 'Algae Trail') {
            for (let k = 0; k < 4; k++) {
              const lx = Math.round(cx - rx - 1 - k * 2), ly = Math.round(cy + Math.sin(t * 4 + k) * 1.2);
              put(g, lx, ly, hx('#56a862')); put(g, lx, ly + 1, hx('#347442'));
            }
          } else if (shAccK === 'Star Spots') {
            put(g, Math.round(cx - 3), Math.round(cy - 2), hx('#fff0a8'));
            put(g, Math.round(cx + 2), Math.round(cy - 1), hx('#fff0a8'));
            put(g, Math.round(cx - 1), Math.round(cy + 2), hx('#ffe284'));
          }
          if (rf.tier === 1) {
            // Rare · Pearl Oyster resting on bottom reef with gleaming white pearl
            const ox = n - 10, oy = n - 5;
            rect(g, ox - 4, oy - 2, 9, 5, ink);
            rect(g, ox - 3, oy - 1, 7, 3, hx('#c89228'));
            rect(g, ox - 2, oy - 2, 5, 1, hx('#f4ca4c'));
            rect(g, ox - 1, oy - 1, 3, 2, hx('#f6f8fc')); put(g, ox, oy - 1, WHITE);
            const ba = frac(t * 0.55);
            put(g, ox + Math.round(Math.sin(t * 3)), Math.round(oy - 3 - ba * 12), hx('#fff6c8'));
          } else if (rf.tier === 2) {
            // Secret · Seahorse Pair bobbing upright with curled tails
            for (let sI = 0; sI < 2; sI++) {
              const sx1 = Math.round(7 + sI * 35 + Math.sin(t * 1.4 + sI * 2) * 1.5);
              const sy1 = Math.round(31 + sI * 3 + Math.cos(t * 2.1 + sI) * 2.0);
              const c1 = sI === 0 ? hx('#f49a38') : hx('#ec6478'), c2 = sI === 0 ? hx('#ffd668') : hx('#ffa4b4');
              put(g, sx1, sy1 - 3, c2); put(g, sx1 + 1, sy1 - 3, c1); put(g, sx1 + 2, sy1 - 3, c1); // snout
              put(g, sx1 + 1, sy1 - 3, EYE);
              put(g, sx1, sy1 - 2, c1); put(g, sx1 - 1, sy1 - 1, c1); put(g, sx1, sy1 - 1, c2);
              put(g, sx1 - 1, sy1, c1); put(g, sx1, sy1, c2); put(g, sx1, sy1 + 1, c1);
              put(g, sx1 - 1, sy1 + 2, c1); put(g, sx1, sy1 + 2, c2); // curled tail
              put(g, sx1 - 2, sy1 - 1 + (Math.floor(t * 8 + sI) & 1), c2); // fluttering dorsal fin
            }
          }
        }
        // Mirror horizontally when heading Left
        if (dir < 0) {
          for (let y = 0; y < n; y++) {
            const row = y * n;
            for (let x = 0; x < (n >> 1); x++) { const a = d[row + x]; d[row + x] = d[row + n - 1 - x]; d[row + n - 1 - x] = a; }
          }
        }
      };
    },
  });

  // =========================================================================================================
  // 3. SUBMARINE WINDOW  (Phone perf priority: precomputed glass pixel list, zero per-pixel trig/allocs!)
  // Light: outside, the craft's cold white-cyan headlight sweeps blue-black water (everything outside drops
  // to dark silhouette with a crisp pale rim facing the lamp); inside, a warm amber cabin lamp illuminates
  // riveted plates, brass rim, dials and ticking depth counter.
  // =========================================================================================================
  const SW_DEEP = pal('#02040c #040a1a #07122a #0c1c3a #12284a #1c3a5c #2c5470 #4a7888 #80aab0 #c8ece4');
  const SW_CABIN = {
    'Bathy Teal':     { p: pal('#0a1412 #14221e #1e302a #2a4038 #3a544a #50685c'), rim: pal('#24160a #4e3214 #7e5822 #b0843a #dcb468 #f4dca0'), lamp: hx('#ffb058') },
    'Rust Hull':      { p: pal('#140c0a #241612 #36221a #4a3024 #60402e #7a543c'), rim: pal('#28140c #542a16 #864824 #b87038 #e09c5a #f6cc92'), lamp: hx('#ffa44c') },
    'Brass Nautilus': { p: pal('#18100a #2c1e12 #442e1a #5e4226 #7a5834 #987246'), rim: pal('#2a1a08 #5c3c12 #946620 #c89634 #eec45e #fcf0a8'), lamp: hx('#ffd46c') },
    'Arctic White':   { p: pal('#181e24 #2c3640 #44525e #647480 #8ea0aa #bcc8ce'), rim: pal('#141a22 #242e3a #3a4a5a #586c7e #8096a8 #b4c8d6'), lamp: hx('#78d8e8') },
    'Midnight Iron':  { p: pal('#0a0a14 #141424 #202036 #2e2e4a #403c5c #564c6c'), rim: pal('#220c10 #46161c #72242a #a23a3a #d05c52 #f29682'), lamp: hx('#f05a4c') },
  };
  const SW_FACE = pal('#3e3426 #64563e #8c7a58 #b2a078');
  const SW_SAND = pal('#05070c #0e1016 #1e1e20 #383630 #5e5848 #948a70 #c4b896');
  const SW_THING = {
    orange: pal('#120806 #2e140a #5c2a12 #96481e #cc7232 #f0a860 #ffd8a0'),
    yellow: pal('#100e08 #2c2410 #58481a #907426 #c4a23a #e8cc68 #fff0b0'),
    purple: pal('#0e0812 #22122c #422250 #6a3a7c #9660a4 #c490c8 #ecc8ec'),
    silver: pal('#06080e #141c28 #2c3a4c #50647a #7e94a8 #b6c8d6 #eef6fa'),
    red:    pal('#100406 #2c0c12 #561a20 #8c2e2e #c04e3e #e8826a #ffc0a8'),
    rock:   pal('#06060a #101016 #201e20 #383430 #564e44 #7c705e #a89a84'),
    cream:  pal('#0a0606 #24120e #4a2a1e #80503a #b88060 #e6b48a #fde4c0'),
    iron:   pal('#06080c #121820 #222c38 #3a4856 #586a7a #8496a4 #b8c8d2'),
    cyan:   pal('#06121c #0c2638 #16445e #266c8c #42a0be #78d6ea #cbf6ff'),
  };
  const DIG3 = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7] };
  const DEEPFISH = K.spr([
    '.....dd.....',
    'T...bbbbbb..',
    'TT.bbbbbbbb.',
    '.TbbbbbbbEEb',
    '.TbsssssbEEm',
    'TT.llllllll.',
    'T...lllll...',
    '.....f......',
  ]);
  const ANGLER = K.spr([
    '........LL..',
    '.......L..L.',
    '......L....b',
    'T..bbbbbbb..',
    'TTbbbbbbbEEb',
    'TTbbbbbbbbbb',
    'T.bbbbbmmmmm',
    '...bbbbbtt..',
  ]);
  const SQUID = K.spr([
    '....bb....',
    '...bbbb...',
    '..bbbbbb..',
    'ffbbbbbbff',
    'ffbbbbbbff',
    '.fbbbbbbf.',
    '..bbbbbb..',
    '..bbbbbb..',
    '.hhhhhhhh.',
    '.hEEhhEEh.',
    '.hEEhhEEh.',
    '..hhhhhh..',
    '.t.t..t.t.',
    't..t..t..t',
    't..t..t..t',
    '.t..tt..t.',
  ]);
  const BEAM_STEP = new Float32Array([0, 1.3, 2.6, 3.9, 5.2]);

  // Legendary palettes for Submarine Window
  const SW_BIOL = {
    'Cyan Coral':  { g1: pal('#082032 #104460 #1e7ca0 #48c2dc #a6f2ff'), g2: pal('#2c0c1c #5e1a36 #a23254 #e2647c #ffb8c0'), cab: pal('#060812 #0e1222 #182036 #24304c #364868 #4e6486') },
    'Violet Gold': { g1: pal('#1c0c34 #3c1c68 #6e38a8 #ac6ee0 #e8c4ff'), g2: pal('#341c08 #6e3c10 #b26e20 #e8aa46 #ffea9c'), cab: pal('#0a0814 #141024 #201a38 #302850 #443a6c #5c508a') },
    'Rose Tide':   { g1: pal('#2c0a20 #5e1842 #9e306c #dc649e #ffb4d6'), g2: pal('#0a2434 #164c68 #2a82a4 #5cc2dc #c0f2ff'), cab: pal('#0c0810 #1a101e #2a1a30 #3e2846 #543a5e #70527c') },
  };
  const SW_NEB = {
    'Carina Rose': {
      cab: pal('#090b18 #14182e #222846 #343d62 #4e5a84 #7888b2'),
      rim: pal('#141628 #282c48 #444a70 #6c729c #a6acd0 #e2e8ff'),
      neb: pal('#040412 #120926 #2e1244 #642264 #ae427c #ec86a4 #ffe2ca'),
      pln: pal('#160a22 #381838 #6c2e48 #aa5456 #e08c68 #f8cc92'),
      ring: pal('#5a3250 #9e5c68 #dfb084 #fff2c4'),
      star: hx('#fff4d8'),
      lamp: hx('#f478a6'),
    },
    'Orion Cyan': {
      cab: pal('#070c18 #101a2e #1c2c46 #2c4264 #446088 #6e8eb6'),
      rim: pal('#101a2a #20324c #385274 #5c7ea4 #92b6d8 #d8f0ff'),
      neb: pal('#040614 #08122c #102650 #1c4c7e #3286b4 #70cde4 #dafaff'),
      pln: pal('#0a1428 #162e4e #265078 #427ea4 #76b6d2 #c6eef8'),
      ring: pal('#244868 #4c86aa #8ed2e8 #e4fcff'),
      star: hx('#e2fcff'),
      lamp: hx('#48d8f4'),
    },
    'Supernova Gold': {
      cab: pal('#0c0a16 #1a1628 #2a243e #403858 #5c527a #887ca4'),
      rim: pal('#1c1420 #382834 #5c424c #8a6464 #c49682 #fce2bc'),
      neb: pal('#080512 #1c0e24 #441a2c #803428 #c66224 #f4aa48 #fff2b8'),
      pln: pal('#1a0c16 #421c22 #78362a #b65e32 #e89a48 #fde08c'),
      ring: pal('#583024 #9e5c34 #e6a856 #fff4b8'),
      star: hx('#fff6cc'),
      lamp: hx('#ffb444'),
    },
  };
  const SW_LEVI = {
    'Molten Amber':  { iris: pal('#380e04 #7a2208 #c24a10 #ee8a20 #ffd458 #fff6b8'), alert: hx('#ff6438') },
    'Abyssal Teal':  { iris: pal('#062228 #0e4a54 #1e828c #48c0c4 #98eef0 #e2ffff'), alert: hx('#48d4e8') },
    'Ember Crimson': { iris: pal('#2c060c #640e1a #a81e2c #de4446 #f88a78 #ffd8cc'), alert: hx('#f44444') },
  };
  const SW_HIDE = {
    'Kraken Skin':    pal('#0c0a1c #181434 #282252 #3e3474 #5e4e98 #8c78be'),
    'Serpent Scales': pal('#081414 #122826 #1e403c #305e56 #4c8276 #78aea0'),
    'Pale Whale':     pal('#141822 #242c3c #3a465c #586880 #8092aa #b4c4d8'),
  };

  add({
    name: 'Submarine Window', countTraits: ["Abyssal Sight","Cabin Gear","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Drag on the glass to aim the headlight, tap to fire a sonar ping that excites sea life, or tap the console lamps.',
    recipe: 'The porthole of a deep-sea submarine looking into the abyss. The headlight sweeps across drifting marine snow, curious sea creatures and seabed habitats while cabin dials, lamps and a depth readout glow inside. Built for ultra-fast phone rendering. In homage to the Deep Station collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Submarine Window', ['Abyssal Biolume', 'Nebula Porthole', 'Leviathan Eye']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const cabK   = pickU(g, mixU(seed, 33), 'Bathy Teal', [['Bathy Teal', 32], ['Rust Hull', 26], ['Brass Nautilus', 20], ['Arctic White', 14], ['Midnight Iron', 8]]);
      const visK   = pickU(g, mixU(seed, 32), 'Silver Fish', [['Silver Fish', 26], ['Ruby Squid', 22], ['Lantern Angler', 20], ['Moon Jelly', 18], ['Lantern School', 14]]);
      const floorK = pickU(g, mixU(seed, 31), 'Tube Sponges', [['Tube Sponges', 30], ['Sea Pens', 24], ['Sea Stars', 20], ['Smoker Vents', 16], ['Sunken Anchor', 10]]);
      const viewK  = pickU(g, mixU(seed, 35), 'Round Port', [['Round Port', 50], ['Wide Glass', 26], ['Twin Beams', 14], ['Sonar Glass', 10]]);
      const side   = g.home ? -1 : R.sign();

      let lBiol = '', lWon = '', lCon = '', lNeb = '', lPlan = '', lPhen = '', lIris = '', lHide = '', lAlert = '';
      let rf = { tier: 0, label: 'None', R: null };
      let gearVisK = 'Clean Glass', abyVisK = 'Open Abyss';
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          lBiol = wpick(LR, [['Cyan Coral', 40], ['Violet Gold', 32], ['Rose Tide', 28]]);
          lWon  = wpick(LR, [['Crown Jelly', 38], ['Lantern Swarm', 34], ['Glow Reef', 28]]);
          lCon  = wpick(LR, [['Sonar Wave', 55], ['Depth Grid', 45]]);
          T(g, 'Bloom', lBiol); T(g, 'Wonder', lWon); T(g, 'Console', lCon); T(g, 'Viewport', viewK);
        } else if (leg.id === 1) {
          lNeb  = wpick(LR, [['Carina Rose', 38], ['Orion Cyan', 34], ['Supernova Gold', 28]]);
          lPlan = wpick(LR, [['Twin Rings', 38], ['Eclipse Giant', 34], ['Binary Moons', 28]]);
          lPhen = wpick(LR, [['Comet Shower', 52], ['Pulsar Beacon', 48]]);
          T(g, 'Nebula', lNeb); T(g, 'Giant', lPlan); T(g, 'Phenomenon', lPhen); T(g, 'Viewport', viewK);
        } else {
          lIris  = wpick(LR, [['Molten Amber', 40], ['Abyssal Teal', 32], ['Ember Crimson', 28]]);
          lHide  = wpick(LR, [['Kraken Skin', 38], ['Serpent Scales', 34], ['Pale Whale', 28]]);
          lAlert = wpick(LR, [['Red Klaxon', 52], ['Amber Caution', 48]]);
          T(g, 'Iris', lIris); T(g, 'Hide', lHide); T(g, 'Alert', lAlert); T(g, 'Viewport', viewK);
        }
      } else {
        rf = rareOf(g, 'Submarine Window', 'Sunken Chest', 'Nautilus');
        const E = extraOf(g, 'Submarine Window');
        gearVisK = g.home ? 'Clean Glass' : wpick(E, [['Clean Glass', 24], ['Brass Compass', 22], ['Chart Note', 20], ['Amber Beacon', 18], ['Dive Decal', 16]]);
        abyVisK = g.home ? 'Open Abyss' : wpick(E, [['Open Abyss', 24], ['Glowing Krill', 22], ['Sunken Arch', 20], ['Thermal Sparks', 18], ['Bubble Column', 16]]);
        T(g, 'Rare Find', rf.label);
        T(g, 'Cabin', cabK); T(g, 'Visitor', visK); T(g, 'Seabed', floorK); T(g, 'Viewport', viewK);
        T(g, 'Cabin Gear', gearVisK); T(g, 'Abyssal Sight', abyVisK);
      }

      const Cset = leg ? (
        leg.id === 0 ? { p: SW_BIOL[lBiol].cab, rim: SW_BIOL[lBiol].cab.map((c, i) => mix(c, SW_BIOL[lBiol].g1[Math.min(4, i)], 0.25)), lamp: SW_BIOL[lBiol].g1[3] } :
        leg.id === 1 ? { p: SW_NEB[lNeb].cab, rim: SW_NEB[lNeb].rim, lamp: SW_NEB[lNeb].lamp } :
        { p: SW_CABIN['Midnight Iron'].p, rim: SW_CABIN['Rust Hull'].rim, lamp: SW_LEVI[lIris].alert }
      ) : SW_CABIN[cabK];
      const C = Cset.p, RIM = Cset.rim, lamp = Cset.lamp;
      const D = SW_DEEP;

      const isWide = viewK === 'Wide Glass' && !(leg && leg.id === 2);
      const rx = isWide ? 18 : (g.home ? 16 : R.int(15, 16)), ry = isWide ? 13 : rx;
      const wx = g.home ? 25 : R.int(24, 26), wy = isWide ? 20 : (g.home ? 21 : R.int(20, 21));
      const rox = rx + 3, roy = ry + 3, ledge = Math.min(n - 7, wy + roy + 1);

      // ---- Precompute static cabin & flat glass pixel index lists (ZERO hypot/atan2 per frame!) ----
      const cab = new Uint32Array(n * n), gc = { n, d: cab }, inG = new Uint8Array(n * n);
      const gIdxList = [], gXList = [], gYList = [], gDepthList = [], gFloorList = [];
      const glintIdx = [], edgeIdx = [];
      const floorY = new Float32Array(n);
      for (let x = 0; x < n; x++) floorY[x] = wy + ry * 0.56 + Math.sin(x * 0.21 + seed) * 1.3 + Math.sin(x * 0.53 + seed * 0.3) * 0.55;

      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x, dx = x + 0.5 - wx, dy = y + 0.5 - wy;
        const rn = Math.hypot(dx / rx, dy / ry);
        if (rn < 1) {
          inG[i] = 1;
          gIdxList.push(i); gXList.push(x); gYList.push(y);
          gDepthList.push(3.6 - (dy / ry) * 0.65);
          const fy = Math.ceil(floorY[x]);
          gFloorList.push(y >= fy ? ((y === fy ? 3 : 2) + (K.hash(x >> 1, y, seed) < 0.16 ? -1 : 0)) : 0);
          const a = Math.atan2(dy, dx);
          if (rn > 0.8 && rn < 0.88 && a > -2.55 && a < -1.75) glintIdx.push(i);
          else if (rn > 0.93) edgeIdx.push(i);
          continue;
        }
        const warm = clamp(1 - Math.hypot(dx * 0.7, y + 0.5 - (n + 4)) / 46, 0, 1);
        let v = 1.2 + warm * 3.8 - (y < 4 ? 0.4 : 0);
        if (y % 12 === 11) v -= 1; else if (y % 12 === 0) v += 0.6;
        if (y % 12 === 2 && x % 6 === 3) v += 1.4;
        cab[i] = rampD(C, v, x, y);
        // Rim bezel
        const rOut = Math.hypot(dx / rox, dy / roy);
        if (rOut < 1) {
          const r = Math.hypot(dx, dy) || 1;
          const lit = (dy / r) * 0.8 - (dx / r) * 0.2, edge = rn < 1.07 ? -1 : rOut > 0.94 ? -0.6 : 0;
          cab[i] = RIM[clamp(Math.round(2.1 + lit * 1.4 + edge + (rn > 1.06 && rOut < 0.94 ? 0.6 : 0)), 0, 5)];
        }
      }
      // Rivet bolts around bezel (orbital airlock status LEDs for Nebula Porthole)
      const nBolts = leg && leg.id === 1 ? 12 : 10;
      for (let k = 0; k < nBolts; k++) {
        const a = k / nBolts * TAU + 0.31, bx = wx + Math.cos(a) * (rx + 1.5), by = wy + Math.sin(a) * (ry + 1.5);
        const led = leg && leg.id === 1 && (k % 3 === 0);
        put(gc, Math.floor(bx), Math.floor(by), led ? lamp : RIM[Math.sin(a) > 0 ? 5 : 4]);
        put(gc, Math.floor(bx) + 1, Math.floor(by) + 1, RIM[1]);
      }

      // Gauges in corners (holographic star-nav dials for Nebula Porthole)
      const gauges = [];
      const corners = [[5, 5], [n - 6, 5], [5, ledge - 6], [n - 6, ledge - 6]];
      const gPick = g.home ? [0, 3] : corners.map((_, k) => k).filter(() => R() < 0.65);
      if (!gPick.length) gPick.push(0);
      for (const k of gPick) {
        const [gx, gy] = corners[k];
        const distRim = Math.hypot((gx - wx) / rox, (gy - wy) / roy);
        if (distRim < 1.18) continue;
        const gr = 4;
        K.ell(gc, gx, gy, gr + 1, gr + 1, (x, y, nx, ny) => RIM[ny > 0.3 ? 4 : ny < -0.4 ? 1 : 2]);
        K.ell(gc, gx, gy, gr, gr, (x, y, nx, ny) => leg && leg.id === 1 ? C[ny > 0.2 ? 1 : 0] : SW_FACE[ny > 0.2 ? 3 : ny < -0.5 ? 1 : 2]);
        for (let q = 0; q < 3; q++) {
          const a = Math.PI * (0.8 + q / 2 * 1.4);
          put(gc, Math.floor(gx + Math.cos(a) * (gr - 1)), Math.floor(gy + Math.sin(a) * (gr - 1)), leg && leg.id === 1 ? (q === 2 ? SW_NEB[lNeb].star : lamp) : (q === 2 ? hx('#c84430') : SW_FACE[0]));
        }
        gauges.push({ gx, gy, gr, ph: R.range(0, TAU), base: R.range(0.28, 0.62) });
      }

      // Console ledge, lamps (NO #1afe49!), and depth counter bezel
      for (let y = ledge; y < n; y++) for (let x = 0; x < n; x++) {
        cab[y * n + x] = y === ledge ? C[5] : y === ledge + 1 ? C[3] : rampD(C, 2.2 + (1 - Math.abs(x - wx) / n) * 1.2, x, y);
      }
      const lampCols = [hx('#e84a3c'), hx('#46b876'), hx('#ffb248')];
      const lamps = [];
      for (let k = 0; k < 3; k++) lamps.push({ x: (side < 0 ? n - 16 : 4) + k * 4, y: ledge + 3, c: lampCols[(k + seed) % 3], ph: R.range(0, 4) });
      const ctr = { x: side < 0 ? 4 : n - 18, y: ledge + 2 };
      rect(gc, ctr.x - 1, ctr.y - 1, 17, 7, C[0]);

      // Typed arrays for ultra-fast glass iteration
      const gCount = gIdxList.length;
      const gIdx = Uint16Array.from(gIdxList), gX = Uint8Array.from(gXList), gY = Uint8Array.from(gYList);
      const gDepth = Float32Array.from(gDepthList), gFloor = Uint8Array.from(gFloorList);
      const gGlint = Uint16Array.from(glintIdx), gEdge = Uint16Array.from(edgeIdx);
      const Lq = new Uint8Array(n * n); // quantized beam level 0..4

      // ---- Precompute compact static floor-thing pixel lists ----
      const fyAt = x => floorY[clamp(Math.round(x), 0, n - 1)];
      const thingPix = []; // { i, ramp, k, litRim }
      const addThing = (x0, y0, w, h, ramp, fn) => {
        const ix0 = Math.round(x0), iy0 = Math.round(y0);
        for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
          const v = fn(q, r); if (v < 0) continue;
          const x = ix0 + q, y = iy0 + r;
          if (x < 0 || y < 0 || x >= n || y >= n || !inG[y * n + x]) continue;
          const isRim = r === 0 || (side < 0 ? q === 0 : q === w - 1);
          thingPix.push({ i: y * n + x, ramp, k: v, rim: isRim ? 1 : 0 });
        }
      };
      const pens = [], ventPlumes = [];
      if (!leg) {
        if (floorK === 'Tube Sponges') {
          const clumps = g.home ? [[wx - 2, 3]] : (R() < 0.5 ? [[wx + R.range(-4, 4), 3]] : [[wx - rx * 0.4, 2], [wx + rx * 0.36, R.int(1, 2)]]);
          const cols = ['orange', 'yellow', 'purple'];
          let ci = seed % 3;
          for (const [cx0, k] of clumps) {
            const col0 = cols[ci++ % 3], col1 = cols[ci % 3], hs = g.home ? [8, 11, 6] : [R.int(7, 9), R.int(10, 12), R.int(5, 7)];
            for (let j = 0; j < k; j++) {
              const h = hs[j], wt = h >= 9 ? 5 : 4, x = cx0 + (j - (k - 1) / 2) * 5.4, fy = fyAt(x);
              const ramp = SW_THING[k > 1 && j === k - 1 ? col1 : col0], h0 = Math.floor((wt - 2) / 2);
              addThing(x - wt / 2, fy - h + 1, wt, h + 1, ramp, (q, r) => {
                if (r === 0) return q === 0 || q === wt - 1 ? -1 : 4;
                const wr = r <= 1 ? wt : Math.round(wt - (wt - 3) * (r - 1) / (h - 1)), a = Math.floor((wt - wr) / 2), b = a + wr - 1;
                if (q < a || q > b) return -1;
                const litQ = side < 0 ? a : b, darkQ = side < 0 ? b : a;
                if (r === 1) return q === h0 || q === h0 + 1 ? 0 : q === litQ ? 6 : 4;
                if (q === litQ) return 5; if (q === darkQ) return 2;
                return K.hash(q, r + j * 13, seed) < 0.16 && r > 2 ? 1 : 3;
              });
            }
          }
        } else if (floorK === 'Sea Pens') {
          const cnt = g.home ? 5 : R.int(4, 6);
          for (let j = 0; j < cnt; j++) pens.push({ x: wx - rx * 0.6 + (j + 0.5) / cnt * rx * 1.2 + R.range(-0.7, 0.7), h: R.int(8, 11), ramp: R() < 0.62 ? SW_THING.cream : SW_THING.purple, ph: R.range(0, TAU) });
        } else if (floorK === 'Sea Stars') {
          for (let j = 0; j < 3; j++) {
            const x = wx - rx * 0.55 + j * rx * 0.55, w = 7, h = 5, fy = fyAt(x);
            addThing(x - 3, fy - h + 2, w, h, SW_THING.rock, (q, r) => { const a = (q - 3) / 3.5, b = r / h; return a * a + b * 0.35 < 0.9 ? (r === 0 ? 5 : q < 3 ? 4 : 3) : -1; });
          }
          const STAR = ['...x...', '...x...', 'xxxxxxx', '.xxxxx.', '..xxx..', '.xx.xx.', 'xx...xx'];
          for (let j = 0; j < 2; j++) {
            const x = wx + (j ? rx * 0.34 : -rx * 0.32), fy = fyAt(x) - 2;
            addThing(x - 3, fy - 6, 7, 7, j ? SW_THING.purple : SW_THING.orange, (q, r) => STAR[r][q] === 'x' ? (r === 2 && q === 3 ? 6 : r < 3 || q < 3 ? 5 : 4) : -1);
          }
        } else if (floorK === 'Smoker Vents') {
          for (let j = 0; j < 2; j++) {
            const vx = wx + (j ? 5 : -6), vh = j ? 10 : 8, fy = fyAt(vx);
            ventPlumes.push({ x: vx, y: Math.round(fy - vh), ph: j * 2.1 });
            addThing(vx - 3, fy - vh + 1, 7, vh, SW_THING.rock, (q, r) => {
              const hw = 1.2 + (r / vh) * 2.3;
              if (Math.abs(q - 3) > hw) return -1;
              if (r === 0) return 0;
              return q < 3 ? 4 : 2;
            });
          }
        } else {
          // Sunken Anchor offset cleanly so central visitors don't hide it
          const ax = wx + (side < 0 ? 4 : -4), fy = fyAt(ax);
          const ANCH = [
            '....xx....',
            '...x..x...',
            '....xx....',
            '..xxxxxx..',
            '....xx....',
            '....xx....',
            'x...xx...x',
            'xx..xx..xx',
            '.xxxxxxxx.',
            '...xxxx...',
          ];
          addThing(ax - 5, fy - 9, 10, 10, SW_THING.iron, (q, r) => ANCH[r][q] === 'x' ? (q < 5 ? 5 : 3) : -1);
        }
      }

      // Precompute Nebula Porthole deep-space backdrop (swirling nebula + 3D ringed gas giant + starfield) once in make()!
      const nebBG = leg && leg.id === 1 ? new Uint32Array(gCount) : null;
      const nebStars = [];
      let nebPx = wx + side * 4.2, nebPy = wy + 1.5, nebPr = 7.2, nebTilt = -0.34 * side;
      if (nebBG) {
        const NP = SW_NEB[lNeb];
        if (lPlan === 'Eclipse Giant') { nebPx = wx + side * 1.4; nebPy = wy + 1.0; nebPr = 8.0; nebTilt = -0.28 * side; }
        else if (lPlan === 'Binary Moons') { nebPx = wx + side * 5.8; nebPy = wy + 2.8; nebPr = 6.0; nebTilt = -0.38 * side; }
        const ct = Math.cos(nebTilt), st = Math.sin(nebTilt);
        const rRx = nebPr * 2.15, rRy = nebPr * 0.62;
        const lx0 = -side * 0.72, ly0 = -0.68; // starlight direction
        const ph0 = (seed % 97) * 0.13;
        for (let k = 0; k < gCount; k++) {
          const x = gX[k], y = gY[k];
          // 1. Swirling cosmic nebula clouds
          const dxw = x - wx, dyw = y - wy;
          const u = dxw * 0.13, v = dyw * 0.13;
          const swirl = Math.sin(u * 1.5 + Math.cos(v * 1.4 + ph0) * 1.4) + 0.6 * Math.cos(u * 0.95 - v * 1.7 + ph0 * 0.7);
          const band = Math.exp(-Math.pow((dyw + dxw * 0.48 * side + Math.sin(dxw * 0.18 + ph0) * 3.2) / 9.2, 2));
          const nVal = clamp(band * (0.72 + 0.35 * swirl) + Math.max(0, swirl) * 0.18, 0, 1);
          let col = rampD(NP.neb, nVal * (NP.neb.length - 0.5), x, y);

          // 2. Ringed Gas Giant with 3D back-ring -> planet sphere -> front-ring occlusion
          const pdx = x + 0.5 - nebPx, pdy = y + 0.5 - nebPy;
          const rxL = pdx * ct + pdy * st, ryL = -pdx * st + pdy * ct;
          const rRing = Math.hypot(rxL / rRx, ryL / rRy);
          const inRing = rRing > 0.58 && rRing < 1.0 && !(rRing > 0.77 && rRing < 0.84);
          const pd = Math.hypot(pdx, pdy);
          const pNorm = pd / nebPr;

          // Back ring behind planet
          if (inRing && ryL < 0) {
            const litR = clamp(0.45 + (rxL / rRx) * (-side * 0.5), 0, 1);
            col = NP.ring[clamp(Math.floor(litR * 3), 0, 2)];
          }
          // Atmospheric halo / eclipse corona just outside planet rim
          if (pNorm >= 1 && pNorm < (lPlan === 'Eclipse Giant' ? 1.32 : 1.16)) {
            const ndot = (pdx / pd) * lx0 + (pdy / pd) * ly0;
            if (lPlan === 'Eclipse Giant') {
              const halo = clamp(1 - (pNorm - 1) / 0.32, 0, 1);
              if (ndot > -0.25 || halo > 0.55) col = halo > 0.62 && ndot > 0.15 ? NP.star : NP.neb[clamp(Math.round(3 + halo * 3), 3, 6)];
            } else if (ndot > 0.22) {
              col = NP.neb[5];
            }
          }
          // Planet sphere (banded gas giant or backlit eclipse)
          if (pNorm <= 1) {
            const nx = pdx / nebPr, ny = pdy / nebPr, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const ndot = nx * lx0 + ny * ly0 + nz * 0.42;
            const lat = (-pdx * st + pdy * ct) / nebPr;
            const stripe = Math.sin(lat * 9.5 + ph0) * 0.45 + Math.sin(lat * 18) * 0.2;
            if (lPlan === 'Eclipse Giant') {
              if (pNorm > 0.86 && (nx * lx0 + ny * ly0) > 0.05) col = pNorm > 0.93 ? NP.star : NP.neb[6];
              else if (pNorm > 0.82 && (nx * lx0 + ny * ly0) > -0.15) col = NP.pln[2];
              else col = NP.pln[stripe > 0.2 ? 1 : 0];
            } else {
              if (pNorm > 0.88 && (nx * lx0 + ny * ly0) > 0.32) col = NP.star;
              else {
                const shade = clamp(ndot * 3.6 + 1.4 + stripe * 0.75, 0, 5.2);
                col = NP.pln[clamp(Math.floor(shade), 0, 5)];
              }
            }
          }
          // Front ring arching cleanly in front of planet
          if (inRing && ryL >= 0) {
            const inShadow = pdx * (-lx0) > nebPr * 0.25 && Math.abs(ryL) < nebPr * 0.42;
            const brightR = rRing < 0.77 ? 3 : 2;
            col = inShadow ? NP.ring[0] : NP.ring[clamp(brightR - (rRing > 0.92 ? 1 : 0), 1, 3)];
          }
          nebBG[k] = col;
        }
        // Scatter deep-field twinkling stars outside the planet sphere
        for (let i = 0; i < 30; i++) {
          const rk = Math.floor(leg.R() * gCount);
          const sx0 = gX[rk], sy0 = gY[rk];
          if (Math.hypot(sx0 - nebPx, sy0 - nebPy) > nebPr + 1.4) {
            nebStars.push({ x: sx0, y: sy0, ph: leg.R() * TAU, big: i < 6 });
          }
        }
      }

      // Visitor & marine snow specks
      const vis = { ph: R.range(0, 1), spd: R.range(1.2, 2.0), y: Math.round(wy - (isWide ? 7 : 9)), dart: 0 };
      const visSpan = Math.max(4, rx * 1.4 - 12), visX0 = wx - visSpan * 0.5 - 6;
      const specks = [];
      for (let j = 0; j < 26; j++) specks.push({ x: R.range(wx - rx, wx + rx), y: R.range(wy - ry, wy + ry), v: R.range(0.35, 1), big: j < 7 });
      const school = [];
      for (let j = 0; j < 5; j++) school.push({ ox: (j - 2) * 4.5, oy: ((j & 1) ? -2.5 : 2.5), ph: j * 1.3 });

      // Precompute water color LUT: 10 depth slots x 5 beam levels
      const ox0 = wx + side * rx * 0.75, oy0 = wy + ry + 2;
      const ox1 = wx - side * rx * 0.75;
      let aim = -Math.PI / 2 - side * 0.48, aimT = aim, aimHold = 0, pingT = -9, pingX = wx, pingY = wy, lampMode = 0, gaugeKick = 0;
      const Lf = K.layer(n);
      const cellIn = (xx, yy) => (xx < 0 || yy < 0 || xx >= n || yy >= n || !inG[yy * n + xx] ? -1 : yy * n + xx);
      const toneOf = (ramp, k, lq) => ramp[clamp(lq ? k + lq - 1 : Math.min(k - 1, 1), 0, ramp.length - 1)];

      // Precompute Leviathan Eye scale pattern inside glass once in make()
      const leviHide = leg && leg.id === 2 ? new Uint8Array(gCount) : null;
      if (leviHide) {
        for (let k = 0; k < gCount; k++) {
          const x = gX[k], y = gY[k];
          let v = 2;
          if (lHide === 'Serpent Scales') v = ((x + ((y >> 1) & 1) * 2) % 4 === 0 || y % 3 === 0) ? 1 : ((x + y) % 5 === 0 ? 4 : 3);
          else if (lHide === 'Kraken Skin') v = K.hash(x >> 1, y >> 1, seed) < 0.14 ? 5 : (K.hash(x, y, seed) < 0.3 ? 1 : 2);
          else v = (Math.abs((x - wx) * 0.6 + (y - wy)) < 1.2 && x > wx) ? 5 : (y < wy ? 3 : 2);
          leviHide[k] = v;
        }
      }

      return (t, dt) => {
        // ---- Interactive input ----
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (ty >= ledge) {
            lampMode = (lampMode + 1) % 3;
            gaugeKick = 0.35;
          } else {
            aimT = Math.atan2(ty - oy0, tx - ox0);
            aimHold = 4.2;
            pingT = t; pingX = tx; pingY = ty;
            vis.dart = t + 1.4;
            gaugeKick = 0.28;
          }
        }
        if (g.input.down && g.input.inside && g.input.y * n < ledge) {
          aimT = Math.atan2(g.input.y * n - oy0, g.input.x * n - ox0);
          aimHold = 1.6;
        }
        aimHold = Math.max(0, aimHold - dt);
        gaugeKick *= Math.pow(0.18, dt);
        const sweep = -Math.PI / 2 - side * 0.48 + Math.sin(t * 0.35) * 0.44;
        const target = aimHold > 0 ? aimT : sweep;
        aim += (target - aim) * Math.min(1, dt * (aimHold > 0 ? 5.5 : 1.4));
        const ca = Math.cos(aim), sa = Math.sin(aim);
        const aim2 = -Math.PI / 2 + side * 0.45 - Math.sin(t * 0.38) * 0.4, ca2 = Math.cos(aim2), sa2 = Math.sin(aim2);
        const twin = viewK === 'Twin Beams' && !leg;

        const pingAge = t - pingT;
        const pingOn = pingAge >= 0 && pingAge < 1.5;
        const pingR = pingAge * 26;

        // 1. Fast native copy of static cabin
        d.set(cab);

        // 2. Render glass world
        if (leg && leg.id === 0) {
          // ---- Legendary 0: Abyssal Biolume ----
          const BP = SW_BIOL[lBiol], G1 = BP.g1, G2 = BP.g2;
          const jx = wx + Math.sin(t * 0.5) * 3.5, jy = wy - 2 + Math.sin(t * 0.9) * 2.2;
          const pBoost = pingOn ? Math.max(0, 1 - pingAge / 1.5) : 0;
          for (let k = 0; k < gCount; k++) {
            const idx = gIdx[k], x = gX[k], y = gY[k];
            const fl = gFloor[k];
            if (fl) { d[idx] = BP.cab[Math.min(3, fl)]; continue; }
            const r = Math.hypot(x - jx, y - jy);
            const gVal = clamp(1.1 - r / 15, 0, 1) + pBoost * 0.4;
            d[idx] = gVal > 0.65 ? G1[2] : gVal > 0.3 ? G1[1] : gVal > 0.12 ? G1[0] : SW_DEEP[1];
          }
          if (lWon === 'Crown Jelly') {
            const pulse = Math.sin(t * 2.6), bw = 6.5 + pulse * 1.1;
            for (let dy = -5; dy <= 1; dy++) for (let dx = -8; dx <= 8; dx++) {
              const ex = Math.round(jx + dx), ey = Math.round(jy + dy), ci = cellIn(ex, ey);
              if (ci < 0) continue;
              const rr = (dx * dx) / (bw * bw) + ((dy + 1) * (dy + 1)) / 18;
              if (rr <= 1) d[ci] = dy < -2 ? G1[4] : rr > 0.65 ? G2[3] : G1[3];
            }
            for (let tt = -4; tt <= 4; tt += 2) {
              for (let r = 1; r <= 9; r++) {
                const tx = Math.round(jx + tt + Math.sin(t * 3 + r * 0.6 + tt) * 1.3), ty = Math.round(jy + 1 + r);
                const ci = cellIn(tx, ty);
                if (ci >= 0) d[ci] = r < 4 ? G2[4] : r < 7 ? G2[3] : G1[2];
              }
            }
          } else if (lWon === 'Lantern Swarm') {
            for (let i = 0; i < 14; i++) {
              const ang = t * (0.9 + (i % 3) * 0.35) + i * 0.9, rad = 4 + (i % 5) * 2.4;
              const sx = Math.round(wx + Math.cos(ang) * rad * 1.2), sy = Math.round(wy - 2 + Math.sin(ang * 1.3) * rad * 0.75);
              const ci = cellIn(sx, sy);
              if (ci >= 0) { d[ci] = i & 1 ? G1[4] : G2[4]; const ci2 = cellIn(sx - 1, sy); if (ci2 >= 0) d[ci2] = i & 1 ? G1[2] : G2[2]; }
            }
          } else {
            // Glow Reef: towering glowing coral sea fans
            for (let j = 0; j < 4; j++) {
              const cx0 = wx - 9 + j * 6, fy = Math.round(fyAt(cx0)), col = j & 1 ? G2 : G1;
              const sw = Math.sin(t * 1.4 + j) * 1.3;
              for (let r = 0; r < 12; r++) {
                const px = Math.round(cx0 + sw * (r / 12)), py = fy - r;
                const ci = cellIn(px, py); if (ci >= 0) d[ci] = col[r > 8 ? 4 : r > 4 ? 3 : 2];
                if (r > 3 && (r & 1)) {
                  const b1 = cellIn(px - 2, py - 1), b2 = cellIn(px + 2, py - 1);
                  if (b1 >= 0) d[b1] = col[4]; if (b2 >= 0) d[b2] = col[3];
                }
              }
            }
          }
          // Glowing plankton sparkles
          for (let j = 0; j < 14; j++) {
            const sp = specks[j];
            const sx = Math.floor(wx - rx + ((sp.x + t * 0.7 * sp.v - (wx - rx)) % (2 * rx) + 2 * rx) % (2 * rx));
            const sy = Math.floor(wy - ry + ((sp.y - t * 0.9 * sp.v - (wy - ry)) % (2 * ry) + 2 * ry) % (2 * ry));
            const ci = cellIn(sx, sy); if (ci >= 0) d[ci] = j & 1 ? G1[4] : G2[4];
          }
        } else if (leg && leg.id === 2) {
          // ---- Legendary 2: Leviathan Eye ----
          const LP = SW_LEVI[lIris], HIDE = SW_HIDE[lHide], IRIS = LP.iris;
          const lookX = aimHold > 0 ? clamp((Math.cos(aim) * 14) / 5, -2.6, 2.6) : Math.sin(t * 0.75) * 2.4;
          const lookY = aimHold > 0 ? clamp(((Math.sin(aim) + 0.6) * 8) / 4, -1.8, 1.8) : Math.sin(t * 0.45) * 1.2;
          const blinkC = frac(t * 0.16 + 0.25);
          const blink = pingOn && pingAge < 0.35 ? Math.sin((pingAge / 0.35) * Math.PI) : (blinkC > 0.9 ? Math.sin(((blinkC - 0.9) / 0.1) * Math.PI) : 0);
          const openH = Math.max(0.4, 7.6 * (1 - blink * 0.92));
          const ex = wx + 1, ey = wy;
          for (let k = 0; k < gCount; k++) {
            const idx = gIdx[k], x = gX[k], y = gY[k];
            const dx = x - ex, dy = y - ey;
            // Outer creature hide fills most of the right/bottom; dark water wedge on upper-left
            const edge = (x - (wx - 11)) + (y - (wy - 8)) * 0.45;
            if (edge < 0) { d[idx] = SW_DEEP[2]; continue; }
            const eyeShape = (dx * dx) / 115 + (dy * dy) / (openH * openH);
            if (eyeShape <= 1) {
              const id = Math.hypot(dx - lookX, dy - lookY);
              const slit = Math.abs(dx - lookX) < 1.15 && Math.abs(dy - lookY) < openH * 0.75;
              if (slit) d[idx] = SW_DEEP[0];
              else if (Math.abs(dx - lookX + 2.2) < 1.3 && Math.abs(dy - lookY + 1.8) < 1.3) d[idx] = IRIS[5]; // fierce glint!
              else {
                const iv = clamp(4.5 - id * 0.42 + (Math.sin(Math.atan2(dy - lookY, dx - lookX) * 8) * 0.35), 0, 4);
                d[idx] = IRIS[iv | 0];
              }
            } else if (eyeShape < 1.32) {
              d[idx] = HIDE[0]; // deep socket lid
            } else {
              const v = leviHide[k];
              const lit = edge < 4 ? Math.min(5, v + 1) : v;
              d[idx] = HIDE[lit];
            }
          }
          // Tiny fleeing silver minnows darting past the dark edge
          for (let i = 0; i < 3; i++) {
            const mx = Math.round(wx - 11 + Math.sin(t * 2.5 + i * 2) * 3), my = Math.round(wy - 9 + i * 4 + Math.cos(t * 3 + i) * 1.5);
            const ci = cellIn(mx, my); if (ci >= 0) { d[ci] = SW_THING.silver[6]; const ci2 = cellIn(mx - 1, my); if (ci2 >= 0) d[ci2] = SW_THING.silver[4]; }
          }
        } else if (leg && leg.id === 1) {
          // ---- Legendary 1: Nebula Porthole — deep nebula, ringed gas giant, twinkling stars & cosmic phenomena ----
          const NP = SW_NEB[lNeb];
          for (let k = 0; k < gCount; k++) d[gIdx[k]] = nebBG[k];
          // Twinkling deep-field stars
          for (const st of nebStars) {
            const tw = Math.sin(t * 2.8 + st.ph);
            if (tw > -0.25) {
              const ci = cellIn(st.x, st.y);
              if (ci >= 0) d[ci] = tw > 0.55 ? NP.star : NP.neb[5];
              if (st.big && tw > 0.45) {
                for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                  const ci2 = cellIn(st.x + dx, st.y + dy);
                  if (ci2 >= 0) d[ci2] = NP.neb[4];
                }
              }
            }
          }
          // Orbiting moons
          if (lPlan === 'Twin Rings') {
            const ma = t * 0.65 + 0.8, ct = Math.cos(nebTilt), st = Math.sin(nebTilt);
            const lx = Math.cos(ma) * (nebPr * 1.85), ly = Math.sin(ma) * (nebPr * 0.52);
            if (ly >= 0 || Math.hypot(lx, ly) > nebPr) {
              const mx = Math.round(nebPx + lx * ct - ly * st), my = Math.round(nebPy + lx * st + ly * ct);
              const ci = cellIn(mx, my);
              if (ci >= 0) { d[ci] = NP.star; const c2 = cellIn(mx + 1, my); if (c2 >= 0) d[c2] = NP.pln[4]; const c3 = cellIn(mx, my + 1); if (c3 >= 0) d[c3] = NP.pln[2]; }
            }
          } else if (lPlan === 'Binary Moons') {
            const mSpecs = [[wx - side * 7.5, wy - 5.5, 2.2, 0.5], [wx - side * 2.5, wy - 9.5, 1.5, -0.75]];
            for (let mi = 0; mi < 2; mi++) {
              const [bx, by, mr, spm] = mSpecs[mi];
              const mx = Math.round(bx + Math.sin(t * spm + mi * 2) * 2.2), my = Math.round(by + Math.cos(t * spm * 0.8 + mi) * 1.1);
              for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
                if (dx * dx + dy * dy <= mr * mr) {
                  const ci = cellIn(mx + dx, my + dy);
                  if (ci >= 0) d[ci] = (dx * (-side) + dy * -0.7) > 0.3 ? NP.star : (dx * (-side) + dy * -0.7) > -0.6 ? NP.ring[2] : NP.pln[1];
                }
              }
            }
          }
          // Phenomenon: Comet Shower or Pulsar Beacon
          if (lPhen === 'Comet Shower') {
            const cu = frac(t * 0.28 + 0.15);
            if (cu < 0.72) {
              const p = cu / 0.72;
              const cx0 = wx - side * 14 + side * p * 28, cy0 = wy - 11 + p * 14;
              for (let q = 0; q < 7; q++) {
                const px = Math.round(cx0 - side * q * 1.1), py = Math.round(cy0 - q * 0.55);
                const ci = cellIn(px, py);
                if (ci >= 0) d[ci] = q === 0 ? NP.star : q < 3 ? NP.neb[6] : q < 5 ? NP.neb[5] : NP.neb[3];
              }
            }
          } else {
            const px = Math.round(wx - side * 10.5), py = Math.round(wy - 6.5);
            const fl = 0.5 + 0.5 * Math.sin(t * 4.2);
            const ci0 = cellIn(px, py); if (ci0 >= 0) d[ci0] = NP.star;
            const arm = fl > 0.65 ? 3 : 2;
            for (let q = 1; q <= arm; q++) {
              const col = q === 1 ? NP.neb[6] : NP.neb[4];
              for (const [dx, dy] of [[-q, 0], [q, 0], [0, -q], [0, q]]) {
                const ci = cellIn(px + dx, py + dy); if (ci >= 0) d[ci] = col;
              }
            }
            const pr2 = 2 + frac(t * 0.7) * 8;
            for (let q = 0; q < RING_N; q += 4) {
              const ci = cellIn(Math.round(px + RING_C[q] * pr2), Math.round(py + RING_S[q] * pr2));
              if (ci >= 0) d[ci] = NP.neb[4];
            }
          }
          // Interactive orbital target reticle when dragging & gravity-wave ping + comet burst on tap!
          if (aimHold > 0) {
            const tx0 = clamp(Math.round(ox0 + ca * 22), wx - rx + 2, wx + rx - 2);
            const ty0 = clamp(Math.round(oy0 + sa * 22), wy - ry + 2, wy + ry - 2);
            for (const [dx, dy] of [[-3, 0], [-2, 0], [2, 0], [3, 0], [0, -3], [0, -2], [0, 2], [0, 3]]) {
              const ci = cellIn(tx0 + dx, ty0 + dy); if (ci >= 0) d[ci] = NP.lamp;
            }
            const ciC = cellIn(tx0, ty0); if (ciC >= 0) d[ciC] = NP.star;
          }
          if (pingOn) {
            for (let q = 0; q < RING_N; q += 2) {
              const ci = cellIn(Math.round(pingX + RING_C[q] * pingR), Math.round(pingY + RING_S[q] * pingR));
              if (ci >= 0) d[ci] = pingAge < 0.6 ? NP.star : NP.lamp;
            }
            const cpx = pingX + side * pingAge * 24, cpy = pingY + pingAge * 10;
            for (let q = 0; q < 5; q++) {
              const ci = cellIn(Math.round(cpx - side * q), Math.round(cpy - q * 0.42));
              if (ci >= 0) d[ci] = q === 0 ? NP.star : NP.neb[5];
            }
          }
        } else {
          // ---- Standard: ultra-fast beam pass over flat gIdx[] ----
          const Dlen = D.length - 1;
          for (let k = 0; k < gCount; k++) {
            const idx = gIdx[k], x = gX[k], y = gY[k];
            const px = x + 0.5 - ox0, py = y + 0.5 - oy0, al = px * ca + py * sa;
            let I = 0;
            if (al > 0) {
              const pe = Math.abs(-px * sa + py * ca), wd = 1.6 + al * 0.3;
              const core = clamp(1.15 - pe / wd, 0, 1) * clamp(1.1 - al / 46, 0, 1);
              const halo = pe < wd * 1.7 ? 0.12 * clamp(1.2 - al / 40, 0, 1) : 0;
              I = core * 1.3 > halo ? core * 1.3 : halo;
            }
            if (twin) {
              const px2 = x + 0.5 - ox1, al2 = px2 * ca2 + py * sa2;
              if (al2 > 0) {
                const pe2 = Math.abs(-px2 * sa2 + py * ca2), wd2 = 1.4 + al2 * 0.28;
                const c2 = clamp(1.1 - pe2 / wd2, 0, 1) * clamp(1.05 - al2 / 44, 0, 1) * 1.15;
                if (c2 > I) I = c2;
              }
            }
            if (pingOn) {
              const pr = Math.abs(Math.hypot(x - pingX, y - pingY) - pingR);
              if (pr < 2.2) I = Math.max(I, (1 - pingAge / 1.5) * 0.95);
            }
            const lq = I > 0.78 ? 4 : I > 0.5 ? 3 : I > 0.25 ? 2 : I > 0.08 ? 1 : 0;
            Lq[idx] = lq;
            const fl = gFloor[k];
            if (fl) d[idx] = toneOf(SW_SAND, fl, lq);
            else {
              const di = Math.round(gDepth[k] + BEAM_STEP[lq]);
              d[idx] = D[di < 0 ? 0 : di > Dlen ? Dlen : di];
            }
          }
          // Precomputed static floor things (super fast flat loop!)
          const rimCol = D[Dlen - 1];
          for (let k = 0; k < thingPix.length; k++) {
            const tp = thingPix[k], lq = Lq[tp.i];
            d[tp.i] = tp.k === 0 ? tp.ramp[0] : (tp.rim && lq >= 2 ? rimCol : toneOf(tp.ramp, tp.k - 1, lq));
          }
          // Dynamic Sea Pens
          for (const p of pens) {
            const y0 = Math.round(fyAt(p.x)) - p.h + 1, sw = Math.sin(t * 0.8 + p.ph), fr = p.h - 3, gl = Math.sin(t * 0.6 + p.ph * 2) > 0.2 ? 2 : 1;
            for (let r = 0; r < p.h; r++) {
              const y = y0 + r, cx = Math.round(p.x + sw * 1.6 * (1 - r / p.h)), stalk = r >= fr;
              const hw = stalk || r === 0 ? 0 : Math.round(Math.sin(Math.PI * Math.min(1, 0.1 + r / fr * 0.85)) * 2) + (r & 1);
              for (let dx = -hw; dx <= hw; dx++) {
                const ci = cellIn(cx + dx, y); if (ci < 0) continue;
                d[ci] = p.ramp[clamp((stalk ? 2 : dx === 0 ? 5 : dx * side < 0 ? 4 : 3) + Math.max(Lq[ci], gl) - 2, 0, 6)];
              }
            }
          }
          // Dynamic Smoker Vent plumes + base glow
          for (const vp of ventPlumes) {
            const baseI = cellIn(vp.x, vp.y + 1); if (baseI >= 0) d[baseI] = SW_THING.orange[5];
            for (let b = 0; b < 4; b++) {
              const age = frac(t * 0.45 + b * 0.25 + vp.ph);
              const bx = Math.round(vp.x + Math.sin(age * 6 + b) * 1.5), by = Math.round(vp.y - age * 11);
              const ci = cellIn(bx, by); if (ci >= 0) d[ci] = Lq[ci] > 1 ? D[Dlen] : D[5];
            }
          }
          // Marine snow specks (lit only inside beam!)
          for (const s of specks) {
            let x = s.x + Math.sin(t * 0.3 + s.v * 9) * 1.4 + t * 0.4 * s.v, y = s.y + t * 0.8 * s.v;
            x = wx - rx + ((x - (wx - rx)) % (2 * rx) + 2 * rx) % (2 * rx);
            y = wy - ry + ((y - (wy - ry)) % (2 * ry) + 2 * ry) % (2 * ry);
            const ci = cellIn(x | 0, y | 0);
            if (ci < 0 || Lq[ci] === 0) continue;
            d[ci] = Lq[ci] >= 3 ? D[Dlen] : D[Dlen - 1];
          }
          // Visitor (tight commitBox!)
          const dartBoost = t < vis.dart ? 1.8 : 0;
          const vBox = [n, n, 0, 0];
          const eyeC = (ci, pup) => (pup ? D[0] : Lq[ci] > 1 ? SW_THING.silver[6] : D[Dlen - 2]);
          if (visK === 'Ruby Squid') {
            const pulse = frac(t * (0.48 + dartBoost * 0.4) + vis.ph), kick = pulse < 0.2 ? pulse / 0.2 : 1 - (pulse - 0.2) / 0.8;
            const x0 = Math.round(wx - 5 + Math.sin(t * 0.24 + vis.ph * TAU) * 3), y0 = Math.round(wy - 11 + Math.sin(t * 0.4) * 0.9 - kick * (1.4 + dartBoost));
            const s = SQUID;
            for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) {
              const ch = s.c[r * s.w + q]; if (!ch || ch === 46) continue;
              const xx = x0 + q + (ch === 116 ? Math.round(Math.sin(t * 3.2 + r * 0.7 + q) * 0.6) : 0), yy = y0 + r - (ch === 116 && pulse < 0.2 ? 1 : 0);
              const ci = cellIn(xx, yy); if (ci < 0) continue;
              Lf.d[ci] = ch === 69 ? (r === 9 && (q === 2 || q === 6) ? eyeC(ci, false) : D[0]) : toneOf(SW_THING.red, ch === 98 ? (q === (side < 0 ? 2 : 7) ? 4 : 3) : ch === 104 ? 3 : 2, Lq[ci]);
            }
            commitBox(g, Lf, D[0], x0 - 2, y0 - 2, x0 + s.w + 2, y0 + s.h + 2);
          } else if (visK === 'Moon Jelly') {
            const jx = Math.round(wx + Math.sin(t * 0.45 + vis.ph) * 4.5), jy = Math.round(wy - 4 + Math.sin(t * 0.95) * 2.2 - dartBoost);
            const bw = 5 + Math.sin(t * 2.6) * 0.9;
            for (let dy = -4; dy <= 1; dy++) for (let dx = -6; dx <= 6; dx++) {
              const ci = cellIn(jx + dx, jy + dy); if (ci < 0) continue;
              const rr = (dx * dx) / (bw * bw) + ((dy + 1) * (dy + 1)) / 14;
              if (rr <= 1) Lf.d[ci] = toneOf(SW_THING.purple, dy < -1 ? 5 : 4, Math.max(1, Lq[ci]));
            }
            for (let tt = -3; tt <= 3; tt += 2) for (let r = 1; r <= 7; r++) {
              const ci = cellIn(jx + tt + Math.round(Math.sin(t * 3 + r * 0.6 + tt)), jy + 1 + r);
              if (ci >= 0) Lf.d[ci] = toneOf(SW_THING.purple, r < 4 ? 4 : 3, Math.max(1, Lq[ci]));
            }
            commitBox(g, Lf, D[0], jx - 7, jy - 5, jx + 7, jy + 9);
          } else if (visK === 'Lantern School') {
            const sx0 = wx + Math.sin(t * 0.55 + vis.ph) * (rx * 0.35), sy0 = wy - 4 + Math.sin(t * 0.9) * 1.8;
            const flip = Math.cos(t * 0.55 + vis.ph) < 0;
            for (const f of school) {
              const fx = Math.round(sx0 + f.ox + Math.sin(t * 2 + f.ph) * 1.2), fy = Math.round(sy0 + f.oy + Math.cos(t * 2.2 + f.ph));
              for (let q = -2; q <= 2; q++) {
                const ci = cellIn(fx + q, fy); if (ci >= 0) Lf.d[ci] = q === (flip ? -1 : 1) ? SW_THING.yellow[6] : toneOf(SW_THING.cyan, 4, Math.max(1, Lq[ci]));
              }
              const ciT = cellIn(fx + (flip ? 3 : -3), fy + (Math.sin(t * 6 + f.ph) > 0 ? 1 : -1));
              if (ciT >= 0) Lf.d[ciT] = SW_THING.cyan[3];
            }
            commitBox(g, Lf, D[0], Math.floor(sx0 - 15), Math.floor(sy0 - 7), Math.ceil(sx0 + 15), Math.ceil(sy0 + 7));
          } else {
            // Silver Fish or Lantern Angler
            const isAngler = visK === 'Lantern Angler';
            const u = frac(t * (vis.spd + dartBoost) / Math.max(8, visSpan * 2.5) + vis.ph);
            const sx = 0.5 - 0.5 * Math.cos(u * TAU), flip = u >= 0.5;
            const x0 = Math.round(visX0 + sx * visSpan), y0 = vis.y + Math.round(Math.sin(t * 0.55) * 0.9);
            const s = isAngler ? ANGLER : DEEPFISH;
            const R2 = isAngler ? SW_THING.purple : SW_THING.silver;
            for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) {
              const sq = flip ? s.w - 1 - q : q, ch = s.c[r * s.w + sq]; if (!ch || ch === 46) continue;
              const ci = cellIn(x0 + q, y0 + r); if (ci < 0) continue;
              if (ch === 76) Lf.d[ci] = (Math.sin(t * 5) > -0.3) ? SW_THING.yellow[6] : SW_THING.yellow[4]; // glowing lure!
              else Lf.d[ci] = ch === 69 ? eyeC(ci, r === 4 && sq === 10) : toneOf(R2, ch === 98 ? (r <= 2 ? 2 : 3) : ch === 108 || ch === 115 ? 4 : 2, Lq[ci]);
            }
            commitBox(g, Lf, D[0], x0 - 1, y0 - 1, x0 + s.w + 1, y0 + s.h + 1);
          }

          // Sonar Glass sweeping reticle overlay
          if (viewK === 'Sonar Glass' && !leg) {
            const sa0 = t * 1.1;
            for (let r = 3; r < rx - 1; r += 2) {
              const ci = cellIn(Math.round(wx + Math.cos(sa0) * r), Math.round(wy + Math.sin(sa0) * r));
              if (ci >= 0) d[ci] = mix(d[ci], SW_THING.cyan[5], 0.48);
            }
          }
          // Crisp sonar ping ring when tapped
          if (pingOn) {
            for (let q = 0; q < RING_N; q += 2) {
              const ci = cellIn(Math.round(pingX + RING_C[q] * pingR), Math.round(pingY + RING_S[q] * pingR));
              if (ci >= 0) d[ci] = D[Dlen];
            }
          }
          // Extra Abyssal Sight & Rare Find overlays inside the porthole glass
          if (!leg) {
            if (abyVisK === 'Glowing Krill') {
              for (let k = 0; k < 9; k++) {
                const kx = Math.round(wx + Math.sin(t * 0.9 + k * 1.7) * (rx * 0.65));
                const ky = Math.round(wy - 2 + Math.cos(t * 1.1 + k * 2.1) * (ry * 0.55));
                const ci = cellIn(kx, ky);
                if (ci >= 0) d[ci] = (Math.sin(t * 4 + k) > 0) ? SW_THING.cyan[6] : SW_THING.cyan[4];
              }
            } else if (abyVisK === 'Sunken Arch') {
              const ax = wx + 5, ay = Math.round(fyAt(ax));
              for (let r = 0; r < 7; r++) {
                const cL = cellIn(ax - 3, ay - r), cR = cellIn(ax + 3, ay - r);
                if (cL >= 0) d[cL] = toneOf(SW_THING.rock, 4, Math.max(1, Lq[cL]));
                if (cR >= 0) d[cR] = toneOf(SW_THING.rock, 4, Math.max(1, Lq[cR]));
              }
              for (let q = -3; q <= 3; q++) {
                const cT = cellIn(ax + q, ay - 7);
                if (cT >= 0) d[cT] = toneOf(SW_THING.rock, 5, Math.max(1, Lq[cT]));
              }
            } else if (abyVisK === 'Thermal Sparks') {
              for (let k = 0; k < 8; k++) {
                const a = frac(t * 0.45 + k * 0.13);
                const sx1 = Math.round(wx - 4 + (k % 3) * 4 + Math.sin(t * 4 + k) * 1.2), sy1 = Math.round(wy + ry * 0.65 - a * 18);
                const ci = cellIn(sx1, sy1);
                if (ci >= 0) d[ci] = a < 0.45 ? SW_THING.orange[6] : SW_THING.yellow[5];
              }
            } else if (abyVisK === 'Bubble Column') {
              for (let k = 0; k < 7; k++) {
                const a = frac(t * 0.4 + k * 0.14);
                const bx1 = Math.round(wx - 7 + Math.sin(t * 3 + k * 1.5) * 1.4), by1 = Math.round(wy + ry * 0.7 - a * (ry * 1.5));
                const ci = cellIn(bx1, by1);
                if (ci >= 0) d[ci] = D[Dlen];
              }
            }
            if (rf.tier === 1) {
              // Rare · Sunken Chest resting on seabed with golden gleam & rising coins/bubbles
              const cx0 = wx - 5, cy0 = Math.round(fyAt(cx0)) - 2;
              for (let r = -2; r <= 2; r++) for (let q = -3; q <= 3; q++) {
                const ci = cellIn(cx0 + q, cy0 + r); if (ci < 0) continue;
                const edge = r === -2 || r === 2 || q === -3 || q === 3 || r === 0;
                d[ci] = edge ? SW_THING.yellow[5] : r === -1 ? SW_THING.yellow[6] : SW_THING.orange[3];
              }
              const cLock = cellIn(cx0, cy0); if (cLock >= 0) d[cLock] = WHITE;
              const ba = frac(t * 0.6);
              const cG = cellIn(cx0 + Math.round(Math.sin(t * 4)), Math.round(cy0 - 3 - ba * 9));
              if (cG >= 0) d[cG] = SW_THING.yellow[6];
            } else if (rf.tier === 2) {
              // Secret · Nautilus gliding across the abyssal porthole with coiled pearly shell
              const nx0 = Math.round(wx + Math.sin(t * 0.55) * (rx * 0.48));
              const ny0 = Math.round(wy - 2 + Math.cos(t * 0.85) * 3.5);
              for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
                const r2 = dx * dx + dy * dy; if (r2 > 10) continue;
                const ci = cellIn(nx0 + dx, ny0 + dy); if (ci < 0) continue;
                d[ci] = r2 > 6 ? hx('#f4e8d4') : ((dx + dy) & 1) ? hx('#d46444') : hx('#fae4c4');
              }
              for (let k = -1; k <= 1; k++) {
                const tx1 = nx0 - 4 - (Math.floor(t * 5 + k) & 1), ci = cellIn(tx1, ny0 + k);
                if (ci >= 0) d[ci] = hx('#f4b484');
              }
              const cEye = cellIn(nx0 - 2, ny0 - 1); if (cEye >= 0) d[cEye] = D[0];
            }
          }
          void vBox;
        }

        // 3. Apply precomputed static glass glint & edge shadow (only ~45 pixels, zero trig!)
        const glC = leg && leg.id === 1 ? SW_NEB[lNeb].star : D[D.length - 2];
        const edC = leg && leg.id === 1 ? SW_NEB[lNeb].neb[0] : D[0];
        for (let k = 0; k < gGlint.length; k++) { const i = gGlint[k]; d[i] = mix(d[i], glC, 0.34); }
        for (let k = 0; k < gEdge.length; k++) { const i = gEdge[k]; d[i] = mix(d[i], edC, 0.45); }

        // 4. Gauges: wobbling needles (luminous star-nav needles for Nebula Porthole)
        if (!leg && gearVisK !== 'Clean Glass') {
          if (gearVisK === 'Brass Compass') {
            const bx = n - 6, by = 5;
            K.ell(g, bx, by, 3.6, 3.6, (x, y, nx, ny) => ny < 0 ? RIM[5] : RIM[3]);
            K.ell(g, bx, by, 2.4, 2.4, SW_FACE[3]);
            const ca0 = Math.sin(t * 0.9) * 0.9;
            X.line(g, bx, by, Math.round(bx + Math.cos(ca0) * 2), Math.round(by + Math.sin(ca0) * 2), hx('#d83a30'));
          } else if (gearVisK === 'Chart Note') {
            rect(g, n - 9, 2, 7, 6, hx('#f0e4c8')); rect(g, n - 8, 3, 5, 1, hx('#48688a')); rect(g, n - 8, 5, 4, 1, hx('#48688a'));
            put(g, n - 6, 2, hx('#d83a30')); // red pin
          } else if (gearVisK === 'Amber Beacon') {
            const on = (Math.floor(t * 4) & 1) === 0;
            rect(g, n - 7, 2, 4, 3, RIM[2]); rect(g, n - 6, 3, 2, 2, on ? hx('#ffbe44') : hx('#6e3e18'));
            if (on) put(g, n - 6, 2, WHITE);
          } else if (gearVisK === 'Dive Decal') {
            rect(g, 2, ledge - 7, 6, 4, hx('#d83834'));
            X.line(g, 2, ledge - 7, 7, ledge - 4, WHITE);
          }
        }
        const needleC = leg && leg.id === 1 ? SW_NEB[lNeb].lamp : hx('#a82c20');
        for (const G of gauges) {
          const jitter = leg && leg.id === 2 ? Math.sin(t * 7 + G.ph) * 0.14 : 0;
          const v = clamp(G.base + Math.sin(t * 0.45 + G.ph) * 0.08 + gaugeKick + jitter, 0, 1);
          const a = Math.PI * (0.8 + v * 1.4);
          X.line(g, G.gx, G.gy, Math.round(G.gx + Math.cos(a) * (G.gr - 1.2)), Math.round(G.gy + Math.sin(a) * (G.gr - 1.2)), needleC);
          put(g, G.gx, G.gy, leg && leg.id === 1 ? SW_NEB[lNeb].star : RIM[1]);
        }

        // 6. Console lamps (fast crisp 2x2 + cross halo, NO expensive per-frame K.glow!)
        const klaxon = leg && leg.id === 2;
        for (let idx = 0; idx < lamps.length; idx++) {
          const L2 = lamps[idx];
          const col = klaxon ? (lAlert === 'Red Klaxon' ? hx('#f23c34') : hx('#ffaa38')) : L2.c;
          const on = klaxon ? (Math.sin(t * 6 + idx * 1.2) > 0) : (lampMode === 1 ? true : lampMode === 2 ? ((Math.floor(t * 4) + idx) % 3 === 0) : frac(t * 0.5 + L2.ph) < 0.6);
          const bgC = on ? col : mix(col, C[0], 0.72);
          rect(g, L2.x, L2.y, 2, 2, bgC);
          if (on) {
            put(g, L2.x, L2.y, mix(col, WHITE, 0.55));
            const hC = mix(C[2], col, 0.35);
            put(g, L2.x - 1, L2.y, hC); put(g, L2.x + 2, L2.y, hC); put(g, L2.x, L2.y - 1, hC); put(g, L2.x, L2.y + 2, hC);
          }
        }

        // 7. Depth counter or Biolume waveform console readout
        if (leg && leg.id === 0 && lCon === 'Sonar Wave') {
          const G1 = SW_BIOL[lBiol].g1;
          for (let q = 0; q < 15; q++) {
            const wv = Math.round(2 + Math.sin(q * 0.65 - t * 4.5) * 1.8);
            put(g, ctr.x + q, ctr.y + wv, G1[4]);
            if (wv < 4) put(g, ctr.x + q, ctr.y + wv + 1, G1[2]);
          }
        } else {
          const depth = String(1000 + Math.floor(400 + seed % 500 + t * 0.8 + gaugeKick * 12)).slice(-4);
          const onC = mix(lamp, C[0], 0.2), offC = mix(lamp, C[0], 0.88);
          let cxp = ctr.x;
          for (let di = 0; di < 4; di++) {
            const rr = DIG3[depth[di]];
            for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) put(g, cxp + b, ctr.y + j, (rr[j] >> (2 - b)) & 1 ? onC : offC);
            cxp += 4;
          }
        }
      };
    },
  });
})();

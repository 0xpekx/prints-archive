// Daily issue: from collections-replacements/lab/public/js/p98-music.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Music: people playing, drawn big in chunky cells: a drum kit under a spotlight in diverse venues,
// a musician squeezing an accordion across cafés, squares and bridges, and a child practising the violin
// by a window with a lively listener. Each has bespoke tap/drag play and 3 transformative Legendary editions.
// Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Music' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { put, rect, line } = X;
  const hx = K.hx, pal = K.pal;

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
  const pickI = (g, R, home, len) => { const r = Math.floor(R() * len) % len; return g.home ? home : r; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const X_rgb = X.rgb;

  // add light (RGB sum, clamped)
  const addL = (c, l, k) => X_rgb(Math.min(255, (c & 255) + (l & 255) * k), Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * k), Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * k));
  function addAt(g, x, y, l, k) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = addL(g.d[i], l, k); } }
  // draw into a layer, then commit it with a 1-cell outline (only the cells inside the box are looked at)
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
  // a stepped pool of added light: rings toward the centre
  function pool(g, cx, cy, rx, ry, l, k, steps = 3) {
    const { n, d } = g;
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
    const irx = 1 / rx, iry = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const ny = (y + 0.5 - cy) * iry, ny2 = ny * ny, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) * irx, r2 = nx * nx + ny2;
        if (r2 >= 1) continue;
        const r = 1 - Math.sqrt(r2);
        d[row + x] = addL(d[row + x], l, Math.ceil(r * steps) / steps * k);
      }
    }
  }
  // the last hit at or before step ts in a sorted list of steps that loops every `len` steps, as steps ago
  function since(list, ts, len) {
    if (!list.length) return 99;
    let s = list[list.length - 1] - len;
    for (const v of list) { if (v <= ts) s = v; else break; }
    return ts - s;
  }
  // floating music notes, drawn with an outline: a single quaver, a beamed pair, and a tiny heart
  const NOTE1 = K.spr(['.#..', '.##.', '.#.#', '.#..', '##..', '##..']);
  const NOTE2 = K.spr(['.#####', '.#...#', '.#...#', '##..##', '##..##']);
  const HEART = K.spr(['.#.#.', '#####', '.###.', '..#..']);
  const STAR4 = K.spr(['..#..', '.###.', '#####', '.###.', '..#..']);
  function noteAt(L, kind, x, y, c) { K.blit(L, kind === 2 ? HEART : kind ? NOTE2 : NOTE1, x, y, { '#': c }); }
  const SKINS = [pal('#5a3424 #8a5638 #b07a54 #d2a07a'), pal('#2e1a12 #52301e #7a4c2e #a06e48'), pal('#6a4436 #a06c52 #c89472 #e8ba96'), pal('#3e2418 #6e4428 #96663e #ba8a5c')];
  const HAIRS = { Brown: pal('#1e120c #3a2414 #5a3a1e'), Black: pal('#0e0c12 #1c1822 #2e2836'), Ginger: pal('#3e160a #74301a #ac5024'), Blond: pal('#4e3c1a #8e7034 #c8a85a'), Grey: pal('#3a383e #6a6870 #a4a2aa') };

  // =========================================================================================================
  // PIECE 1 · DRUM KIT
  // =========================================================================================================
  const DK_ROOMS = {
    Garage: { wall: pal('#0e121c #161b28 #212534 #2e2f40'), floor: pal('#141419 #1d1d24 #28272f #36343e'), rug: pal('#2a0f14 #4a1a20 #6e2a2c #a85434') },
    Stage: { wall: pal('#14070e #220b18 #331226 #481a34'), floor: pal('#150c0a #22140f #321e15 #462a1c'), rug: null },
    Cellar: { wall: pal('#130d0d #1e1513 #2b1e1b #3a2924'), floor: pal('#121010 #1b1717 #262020 #322a28'), rug: pal('#0f1a24 #182a3a #243e54 #3c6070') },
    Rooftop: { wall: pal('#070b1a #0d142c #162040 #223056'), floor: pal('#161620 #222230 #303042 #424256'), rug: pal('#28162a #422446 #623664 #92568c') },
    Studio: { wall: pal('#101418 #1a2228 #26323c #384856'), floor: pal('#1b1410 #2c2018 #402e22 #584030'), rug: pal('#1a221c #28362a #3c503c #5c7858') },
  };
  const DK_WRAPS = {
    Red: pal('#2a0810 #50101c #8a1c2a #c43a3c #ec7a62'),
    Blue: pal('#0a1030 #142058 #20368c #3a5cc0 #78a0e8'),
    Black: pal('#0c0a12 #17141f #262130 #3e3750 #7a7094'),
    Pearl: pal('#4a4448 #7a7270 #b0a89c #dcd2c0 #fff4e0'),
    Green: pal('#06201a #0c3a2a #145a3c #2a8a54 #6cc488'),
    Wood: pal('#2a1208 #4e240e #7c3e18 #b06428 #e09a48'),
    Gold: pal('#3a2208 #6e4412 #aa7422 #e4b444 #fff0a8'),
    Acrylic: pal('#182436 #2c4668 #4a76a4 #82b4dc #d0ecff'),
  };
  const DK_KEYS = {
    Warm: hx('#ffc47a'),
    Amber: hx('#ffa24a'),
    Rose: hx('#ff9c8c'),
    Violet: hx('#b88cff'),
    Twin: hx('#ffd488'),
  };
  const DK_HEAD = pal('#4e4842 #8a8070 #bfb298 #e6dabe #fff8e6');
  const DK_CYM = pal('#3a240c #6e4a16 #a87c26 #dcb244 #fff0b4');
  const DK_MET = pal('#1c1c26 #3a3c4a #6e7080 #b0b2c2 #eef0f8');
  const DK_SHIRTS = {
    Teal: pal('#0e2a2e #184848 #286a64 #3e8a7e'),
    Mustard: pal('#3a2a0e #66481a #94702a #b89040'),
    Plum: pal('#2a1430 #44204a #643268 #864a88'),
    Denim: pal('#14203a #22365c #345080 #4c6ca0'),
  };
  const DK_INK = hx('#08070c'), DK_STICK = pal('#6e4a28 #c09060 #f0d8a8');

  // Legendary Drum Kit palettes
  const DK_STORM = {
    'Tempest Indigo': { sky: pal('#060918 #0c1430 #162248 #243666'), cloud: pal('#161e34 #283452 #445678 #7a90b4 #c8dcf4'), bolt: pal('#60a4ff #b8dcff #f4fbff'), brass: pal('#2e2010 #5a421e #927034 #d2aa56 #fff2b8'), key: hx('#9cc8ff') },
    'Amber Squall': { sky: pal('#120c14 #221622 #382432 #563840'), cloud: pal('#241c24 #3e3038 #624c50 #967a72 #e4c8ae'), bolt: pal('#ff9c40 #ffd678 #fff8dc'), brass: pal('#361c0a #683a16 #a66424 #e49c40 #ffea9c'), key: hx('#ffc068') },
    'Violet Supercell': { sky: pal('#0c0718 #180e2e #2a184c #40266e'), cloud: pal('#1e1432 #342452 #543c7a #8466b0 #d4c0f4'), bolt: pal('#c468ff #eab8ff #fff4ff'), brass: pal('#301e26 #5e3848 #965e6c #d09498 #ffe2dc'), key: hx('#d498ff') },
  };
  const DK_GANTRY = {
    'Titanium Slate': { bay: pal('#070b14 #0e1624 #182438 #283a54'), steel: pal('#141c2c #283850 #4c6482 #8ca8c8 #e4f2ff'), trim: pal('#6a3c0c #b46c18 #f2a82e #ffe890'), hazard: hx('#f4b42c') },
    'Hazard Ochre': { bay: pal('#0d0b10 #18141c #28222e #3c3442'), steel: pal('#4a2c0a #824e14 #c47e22 #f4b644 #fff0a8'), trim: pal('#1c2230 #38445c #6c7e9c #c8d8ee'), hazard: hx('#ffaa28') },
    'Valkyrie White': { bay: pal('#080c16 #10182a #1a2842 #283c5e'), steel: pal('#2c3448 #525e78 #8ea0bc #ccd8ea #f6faff'), trim: pal('#5c121e #9c2032 #e03c4e #ff9aa4'), hazard: hx('#f6b834') },
  };
  const DK_PLASMA = {
    'Amber Beacon': { core: pal('#5c1e06 #aa4410 #f28824 #ffd45c #fff8cc'), beacon: hx('#ffaa28'), key: hx('#ffae42') },
    'Ion Cyan': { core: pal('#082a42 #125c86 #24a4d8 #68e6ff #e4fdff'), beacon: hx('#ffaa28'), key: hx('#48d8ff') },
    'Fusion Crimson': { core: pal('#4e0a18 #94162e #e0344e #ff7c8a #ffe4e8'), beacon: hx('#ffb234'), key: hx('#ff5868') },
  };
  const DK_NEON = {
    'Outrun Magenta': { bg: pal('#070514 #0e0a24 #1a103a #2c1654'), grid: hx('#9c32d8'), pri: pal('#4a103c #8c1e6e #d8369c #ff70c8 #ffd4f0'), sec: pal('#0e3048 #1a648a #28a6cc #64e4ff #dcfaff'), sun: pal('#ff4a7a #ff8450 #ffc84a #fff4a8'), key: hx('#ff58b8') },
    'Cyber Cyan': { bg: pal('#060a14 #0a1426 #12203c #1c3056'), grid: hx('#2488c4'), pri: pal('#0a3242 #146880 #24a8c4 #5ee6ff #dafaff'), sec: pal('#3c1854 #722c9a #b04ae0 #e292ff #f8deff'), sun: pal('#2488e8 #44c4f4 #8cf0ff #e8ffff'), key: hx('#44dcff') },
    'Laser Gold': { bg: pal('#0c0812 #181022 #281a36 #3c244c'), grid: hx('#c47424'), pri: pal('#4a2408 #8e4a12 #d88424 #ffc24a #fff2b8'), sec: pal('#3a1444 #70247e #b43cb8 #f07ee8 #ffd6fa'), sun: pal('#e84458 #ff8038 #ffc842 #fff6b4'), key: hx('#ffbe44') },
  };

  function dkDrum(L, x, yt, rx, ry, h, W, hot, M = DK_MET, H = DK_HEAD, sparkle = false, acrylic = false, t = 0) {
    const x0 = Math.round(x - rx), x1 = Math.round(x + rx), y0 = Math.round(yt), y1 = Math.round(yt + h);
    for (let y = y0; y <= y1; y++) for (let xx = x0; xx < x1; xx++) {
      const nx = (xx + 0.5 - x) / rx, a = Math.abs(nx);
      let c = a > 0.78 ? W[1] : a > 0.45 ? W[2] : W[3];
      if (nx > -0.4 && nx < -0.15) c = W[4];
      if (acrylic && a < 0.7 && y > y0 + 1 && y < y1) c = (Math.abs(nx) < 0.18) ? W[1] : W[2];
      if (sparkle && ((xx * 7 + y * 13 + ((t * 6) | 0)) % 11) === 0) c = W[4];
      if (y === y1) c = M[1];
      if (h >= 5 && y === ((y0 + y1) >> 1) && (xx - x0) % 3 === 1) c = M[3];
      put(L, xx, y, c);
    }
    K.ell(L, x, yt, rx, ry, (xx, yy, nx, ny) => (nx * nx + ny * ny > 0.5 ? (ny < 0 ? M[3] : M[2]) : hot ? H[4] : H[3]));
  }
  function dkCym(g, x, y, rx, tilt, glint, hot, C = DK_CYM, M = DK_MET) {
    x = Math.round(x);
    for (let dx = -rx; dx <= rx; dx++) {
      const yy = Math.round(y + tilt * dx), e = Math.abs(dx) / rx;
      let top = e > 0.8 ? C[2] : C[3];
      if (hot && e < 0.85) top = C[4];
      if (Math.abs(dx - glint) < 1.1) top = C[4];
      put(g, x + dx, yy, top); put(g, x + dx, yy + 1, e > 0.8 ? C[0] : C[1]);
    }
    const yb = Math.round(y);
    rect(g, x - 1, yb - 1, 3, 1, C[3]); put(g, x, yb - 1, C[4]); put(g, x, yb - 2, M[3]);
  }
  function dkBevelBox(g, x, y, w, h, dark, mid, hi, bolt) {
    rect(g, x, y, w, h, mid);
    rect(g, x, y, w, 1, hi); rect(g, x, y, 1, h, hi);
    rect(g, x, y + h - 1, w, 1, dark); rect(g, x + w - 1, y, 1, h, dark);
    if (bolt && w >= 5 && h >= 5) {
      put(g, x + 1, y + 1, bolt); put(g, x + w - 2, y + 1, bolt);
      put(g, x + 1, y + h - 2, bolt); put(g, x + w - 2, y + h - 2, bolt);
    }
  }

  add({
    name: 'Drum Kit', countTraits: ["Kit","Light","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap any drum or cymbal to play it; hold and drag to drumroll and steer the spotlight.',
    recipe: 'A drum kit close up under a live spotlight in a garage, club stage, brick cellar, rooftop skyline or studio booth, with twin kicks, cowbells, gongs or stage sparks on rare prints. Tap any drum or cymbal to strike it directly, or hold and drag to launch a drumroll and steer the spotlight. Rare Legendary editions transform the stage into a storm-forged Thundercloud, a futuristic Gantry Rig mecha hangar, or a Neon Arcade holo-kit.',
    make(R, U, g) {
      const n = g.n;
      const leg = legOf(g, 'Drum Kit', ['Thundercloud', 'Gantry Rig', 'Neon Arcade']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always identical sequence regardless of leg)
      const seed = (R() * 2147483647) | 0;
      const roomK = choose(g, R, 'Garage', [['Garage', 32], ['Stage', 26], ['Cellar', 20], ['Rooftop', 14], ['Studio', 8]]);
      const wrapK = choose(g, R, 'Red', [['Red', 24], ['Blue', 16], ['Black', 15], ['Pearl', 14], ['Green', 11], ['Wood', 10], ['Gold', 6], ['Acrylic', 4]]);
      const keyK = choose(g, R, 'Warm', [['Warm', 34], ['Amber', 24], ['Rose', 18], ['Violet', 14], ['Twin', 10]]);
      const headK = choose(g, R, 'Port', [['Plain', 28], ['Port', 34], ['Ring', 24], ['Star', 14]]);
      const setupK = choose(g, R, 'Classic', [['Classic', 50], ['Double Bass', 20], ['Cowbell', 15], ['Gong', 10], ['Pyro Stage', 5]]);
      const bpm = g.home ? 108 : 90 + Math.floor(R() * 7) * 6;
      const flip = !g.home && R() < 0.35;
      const twoToms = g.home || R() < 0.7;
      const ox = g.home ? 0 : [-4, -3, 0, 3, 4][Math.floor(R() * 5) % 5];
      const hairS = g.home ? 'Short' : wpick(R, [['Short', 35], ['Long', 25], ['Cap', 20], ['Mohawk', 10], ['Phones', 10]]);
      const capC = [hx('#c83a32'), hx('#2a4a8a'), hx('#e0c040'), hx('#2e7a5a')][Math.floor(R() * 4) % 4];
      const lights = (roomK === 'Garage' || roomK === 'Rooftop' || roomK === 'Cellar') && (g.home || R() < 0.65);
      const skin = SKINS[pickI(g, R, 0, SKINS.length)];
      const hairK = choose(g, R, 'Black', [['Brown', 25], ['Black', 35], ['Ginger', 20], ['Blond', 20]]);
      const shirtK = choose(g, R, 'Teal', [['Teal', 25], ['Mustard', 25], ['Plum', 25], ['Denim', 25]]);
      const kickPat = [[0, 3, 4], [0, 4], [0, 4, 5], [0, 3, 5, 6]][pickI(g, R, 0, 4)];
      const RM = DK_ROOMS[roomK], W = DK_WRAPS[wrapK], KEY = DK_KEYS[keyK], HR = HAIRS[hairK], SH = DK_SHIRTS[shirtK];

      // Legendary rolls (independent leg.R)
      let lg = null;
      let rf = { tier: 0, label: 'None', R: null }, dkDecor = 'Clean', dkSticks = 'Hickory';
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          const stormK = wpick(LR, [['Tempest Indigo', 40], ['Amber Squall', 35], ['Violet Supercell', 25]]);
          const boltK = wpick(LR, [['Forked', 40], ['Chain', 35], ['Sheet', 25]]);
          const beaconK = wpick(LR, [['Full Moon', 40], ['Blood Eclipse', 32], ['Twin Stars', 28]]);
          lg = { stormK, boltK, beaconK, P: DK_STORM[stormK], seed: (LR() * 1e9) | 0 };
          T(g, 'Storm', stormK); T(g, 'Lightning', boltK); T(g, 'Sky', beaconK); T(g, 'Kit', 'Storm Brass');
        } else if (leg.id === 1) {
          const chassisK = wpick(LR, [['Titanium Slate', 40], ['Hazard Ochre', 33], ['Valkyrie White', 27]]);
          const plasmaK = wpick(LR, [['Amber Beacon', 40], ['Ion Cyan', 33], ['Fusion Crimson', 27]]);
          const bayK = wpick(LR, [['Crane Truss', 40], ['Plasma Vents', 32], ['Telemetry Wall', 28]]);
          lg = { chassisK, plasmaK, bayK, P: DK_GANTRY[chassisK], PL: DK_PLASMA[plasmaK], seed: (LR() * 1e9) | 0 };
          T(g, 'Chassis', chassisK); T(g, 'Plasma', plasmaK); T(g, 'Bay', bayK); T(g, 'Kit', 'Mecha Rig');
        } else {
          const palK = wpick(LR, [['Outrun Magenta', 40], ['Cyber Cyan', 35], ['Laser Gold', 25]]);
          const backK = wpick(LR, [['Synth Sun', 42], ['Wireframe Peaks', 32], ['Equaliser Wall', 26]]);
          const visorK = wpick(LR, [['Chrome', 40], ['Spectrum', 35], ['Pulse', 25]]);
          lg = { palK, backK, visorK, P: DK_NEON[palK], seed: (LR() * 1e9) | 0 };
          T(g, 'Palette', palK); T(g, 'Backdrop', backK); T(g, 'Visor', visorK); T(g, 'Kit', 'Holo Pads');
        }
      } else {
        rf = rareOf(g, 'Drum Kit', 'Gold Cymbals', 'Stage Cat');
        const E = extraOf(g, 'Drum Kit');
        dkDecor = g.home ? 'Clean' : wpick(E, [['Clean', 24], ['Neon Sign', 22], ['Tour Posters', 20], ['Speaker Stack', 18], ['Velvet Banner', 16]]);
        dkSticks = g.home ? 'Hickory' : wpick(E, [['Hickory', 26], ['Glow Blue', 20], ['Flame Tip', 20], ['Brass Rods', 18], ['Neon Pink', 16]]);
        T(g, 'Room', roomK === 'Stage' ? 'Club Stage' : roomK);
        T(g, 'Kit', wrapK === 'Gold' ? 'Sparkle Gold' : wrapK);
        T(g, 'Light', keyK === 'Violet' ? 'Violet Haze' : keyK === 'Twin' ? 'Twin Spot' : keyK);
        T(g, 'Setup', setupK);
        T(g, 'Backdrop', dkDecor);
        T(g, 'Sticks', dkSticks);
        T(g, 'Rare Find', rf.label);
      }

      // Groove pattern
      const LEN = 32, sd = 60 / bpm / 2;
      const A = [[0, 'crash']], B = [], KICK = [];
      for (let bar = 0; bar < 4; bar++) {
        const b0 = bar * 8;
        for (const s of kickPat) KICK.push(b0 + s);
        if (bar === 2) A.push([b0, 'crash']);
        if (bar < 3) {
          A.push([b0 + 2, 'snare'], [b0 + 6, 'snare']);
          for (let s = 0; s < 8; s++) B.push([b0 + s, (setupK === 'Cowbell' && (s === 3 || s === 7)) ? 'cowbell' : 'ride']);
        } else {
          A.push([b0 + 2, 'snare'], [b0 + 4, 'tom1'], [b0 + 6, 'snare']);
          B.push([b0, 'ride'], [b0 + 1, 'ride'], [b0 + 2, 'ride'], [b0 + 3, 'ride'], [b0 + 5, 'tom2'], [b0 + 7, 'floor']);
        }
      }
      A.sort((a, b) => a[0] - b[0]);
      const HITS = { snare: [], tom1: [], tom2: [], floor: [], crash: [], ride: [], cowbell: [] };
      for (const e of A.concat(B)) HITS[e[1]].push(e[0]);
      for (const k in HITS) HITS[k].sort((a, b) => a - b);

      const useFlip = !leg && flip;
      const effOx = leg ? 0 : ox;
      const cx = 25 + effOx, FY = 41;
      const dblKick = !leg && setupK === 'Double Bass';
      const kx = cx, ky = 36.5, kr = dblKick ? 8.2 : 10.5;
      const T1 = twoToms ? [cx - 6, 21, 4.5] : [cx, 21, 5];
      const T2 = twoToms ? [cx + 6, 20.5, 4.5] : T1;
      const SN = [cx - 16, 30, 5], FL = [cx + 16, 30, 5.5];
      const CR = [cx - 13, 11, 7, 0.09], RI = [cx + 15, 15.5, 7, -0.07];
      const CB = [cx, 24.5];
      const TIP = {
        snare: [SN[0] + 1, SN[1] - 0.6],
        tom1: [T1[0] - (twoToms ? 0 : 2), T1[1] - 0.6],
        tom2: [T2[0] + (twoToms ? 0 : 2), T2[1] - 0.6],
        floor: [FL[0] - 1, FL[1] - 0.6],
        crash: [CR[0] + 5, CR[1] + CR[3] * 5 - 0.5],
        ride: [RI[0] - 3, RI[1] + RI[3] * -3 - 0.5],
        cowbell: [CB[0], CB[1] - 0.5],
        kick: [cx, ky - 5],
      };
      const HAND = {
        snare: [cx - 10, 25.5], tom1: [cx - 8.5, 17.5], tom2: [cx + 8.5, 17],
        floor: [cx + 10, 25.5], crash: [cx - 9.5, 16], ride: [cx + 9, 20.5],
        cowbell: [cx + 6, 20], kick: [cx - 7, 22],
      };
      const SA = [cx - 5.5, 18.5], SB = [cx + 5.5, 18.5];

      function hand(ev, ts) {
        let i = -1;
        for (let k = 0; k < ev.length; k++) if (ev[k][0] <= ts) i = k;
        let s0, s1, e0, e1;
        if (i < 0) { e0 = ev[ev.length - 1]; s0 = e0[0] - LEN; e1 = ev[0]; s1 = e1[0]; }
        else { e0 = ev[i]; s0 = e0[0]; if (i + 1 < ev.length) { e1 = ev[i + 1]; s1 = e1[0]; } else { e1 = ev[0]; s1 = e1[0] + LEN; } }
        const gap = Math.max(0.5, s1 - s0), u = clamp((ts - s0) / gap, 0, 1), m = ease((u - 0.15) / 0.7);
        const lift = Math.min(6, 1.6 + gap * 1.3) * Math.pow(Math.sin(Math.PI * u), 0.7);
        const t0 = TIP[e0[1]], t1 = TIP[e1[1]], h0 = HAND[e0[1]], h1 = HAND[e1[1]];
        return { tx: t0[0] + (t1[0] - t0[0]) * m, ty: t0[1] + (t1[1] - t0[1]) * m - lift, hx: h0[0] + (h1[0] - h0[0]) * m, hy: h0[1] + (h1[1] - h0[1]) * m - lift * 0.45 };
      }

      // Hit-test for interactive taps/drags
      function targetAt(px, py) {
        if (Math.hypot(px - CR[0], (py - CR[1]) * 2.2) < 9) return 'crash';
        if (Math.hypot(px - RI[0], (py - RI[1]) * 2.2) < 9) return 'ride';
        if (Math.hypot(px - SN[0], py - SN[1]) < 7) return 'snare';
        if (Math.hypot(px - FL[0], py - FL[1]) < 8) return 'floor';
        if (Math.hypot(px - T1[0], py - T1[1]) < 6) return 'tom1';
        if (twoToms && Math.hypot(px - T2[0], py - T2[1]) < 6) return 'tom2';
        if (setupK === 'Cowbell' && Math.hypot(px - CB[0], py - CB[1]) < 4.5) return 'cowbell';
        if (Math.hypot(px - kx, py - ky) < 12) return 'kick';
        return 'crash';
      }

      const L = K.layer(n);
      const userHits = { snare: -9, tom1: -9, tom2: -9, floor: -9, crash: -9, ride: -9, kick: -9, cowbell: -9 };
      const bursts = []; // { t, x, y, k }
      let tapCount = 0, lastRollT = -9, lastDragX = cx, lastDragY = 24, dragActiveT = -9;
      let BG = null;
      const glintOf = (ph, rx, t) => ((t * 0.9 + ph) % 2.2) / 2.2 * (rx * 2 + 6) - rx - 3;
      const bulbs = [hx('#ffd27a'), hx('#ff9a6a'), hx('#ffe6a0')];

      return (t) => {
        // ---- Interactive input: tap any drum/cymbal, hold/drag to drumroll & aim spotlight
        for (const tp of g.input.taps()) {
          const px = (useFlip ? (1 - tp.x) : tp.x) * n, py = tp.y * n;
          const part = targetAt(px, py);
          userHits[part] = t;
          if (part === 'crash') { userHits.tom1 = Math.max(userHits.tom1, t - 0.08); }
          bursts.push({ t, x: px, y: py, k: (++tapCount) });
          if (bursts.length > 14) bursts.shift();
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const px = (useFlip ? (1 - g.input.x) : g.input.x) * n, py = g.input.y * n;
          lastDragX = px; lastDragY = py; dragActiveT = t;
          if (t - lastRollT >= 0.08) {
            lastRollT = t;
            const part = targetAt(px, py);
            userHits[part] = t;
            bursts.push({ t, x: TIP[part][0], y: TIP[part][1], k: (++tapCount) });
            if (bursts.length > 14) bursts.shift();
          }
        }

        const d = g.d, ts = (t / sd) % LEN;
        const age = k => Math.min(since(HITS[k] || [], ts, LEN) * sd, t - (userHits[k] ?? -9));
        const kA = Math.min(since(KICK, ts, LEN) * sd, t - userHits.kick);
        const crA = age('crash'), riA = age('ride');
        const rollOn = (t - dragActiveT) < 0.25;
        const aimX = rollOn ? clamp(lastDragX, 8, 42) : cx;

        // =========================================================================
        // LEGENDARY 0: THUNDERCLOUD
        // =========================================================================
        if (leg && leg.id === 0) {
          const SP = lg.P;
          if (!BG) {
            BG = new Uint32Array(n * n); const bg = { n, d: BG };
            for (let y = 0; y < n; y++) {
              const sk = SP.sky[y < 10 ? 0 : y < 22 ? 1 : y < 34 ? 2 : 3];
              rect(bg, 0, y, n, 1, sk);
            }
            // Stars
            for (let k = 0; k < 18; k++) {
              const sx = (K.hash(k, 1, lg.seed) * n) | 0, sy = (K.hash(k, 2, lg.seed) * 20) | 0;
              put(bg, sx, sy, SP.bolt[1]);
            }
            // Celestial beacon
            const bx = lg.beaconK === 'Full Moon' ? 39 : lg.beaconK === 'Blood Eclipse' ? 11 : 38;
            const by = lg.beaconK === 'Twin Stars' ? 9 : 10;
            if (lg.beaconK === 'Full Moon') {
              pool(bg, bx, by, 12, 12, SP.key, 0.28, 3);
              K.ell(bg, bx, by, 5.2, 5.2, (x, y, nx, ny) => (nx * nx + ny * ny > 0.72 ? SP.cloud[3] : SP.bolt[2]));
            } else if (lg.beaconK === 'Blood Eclipse') {
              pool(bg, bx, by, 13, 13, hx('#ff6e48'), 0.26, 3);
              K.ell(bg, bx, by, 5.5, 5.5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.65 ? hx('#ff9452') : SP.sky[0]));
            } else {
              pool(bg, 11, 9, 9, 9, SP.key, 0.25, 2); pool(bg, 39, 11, 8, 8, SP.brass[3], 0.25, 2);
              K.blit(bg, STAR4, 9, 7, { '#': SP.bolt[2] }); K.blit(bg, STAR4, 37, 9, { '#': SP.brass[4] });
            }
            // Distant mountain ridge or stormy sea below cloud deck
            for (let x = 0; x < n; x++) {
              const h = lg.beaconK === 'Blood Eclipse'
                ? 42 + Math.round(Math.sin(x * 0.45) * 1.5)
                : 38 + Math.round(Math.sin(x * 0.16 + 1) * 3 + Math.cos(x * 0.31) * 2);
              for (let y = h; y < n; y++) put(bg, x, y, y === h ? SP.cloud[2] : SP.sky[0]);
            }
            // Billowing anvil cloud deck behind/under kit
            for (let k = 0; k < 9; k++) {
              const rx = 4 + k * 5.5, ry = 39 + (k & 1) * 2 + (lg.boltK === 'Sheet' ? -2 : 0);
              K.ell(bg, rx, ry, 7, 5, (x, y, nx, ny) => (ny < -0.45 ? SP.cloud[3] : ny < 0.25 ? SP.cloud[2] : SP.cloud[1]));
            }
            // Upper thunderhead edges
            for (let k = 0; k < 6; k++) {
              const rx = k * 10, ry = 2 + (k & 1) * 2;
              K.ell(bg, rx, ry, 8, 4, (x, y, nx, ny) => (ny > 0.35 ? SP.cloud[2] : SP.cloud[0]));
            }
          }
          d.set(BG);
          const flash = crA < 0.22 || kA < 0.1 || rollOn;
          if (flash) pool(g, aimX, 18, 22, 18, SP.key, crA < 0.14 ? 0.32 : 0.16, 3);

          // Animated diagonal storm rain
          const slant = lg.boltK === 'Chain' ? 2 : 1;
          for (let k = 0; k < 16; k++) {
            const rx = (Math.floor(k * 7.3 + t * 18 * slant)) % n;
            const ry = (Math.floor(k * 9.1 + t * 34)) % 42;
            put(g, rx, ry, SP.cloud[3]); put(g, rx - slant, ry + 1, SP.cloud[2]);
          }

          // Lightning bolts on crash or kick or tap
          if (crA < 0.32 || rollOn) {
            const bx0 = rollOn ? Math.round(aimX) : Math.round(CR[0]);
            let lx = bx0, ly = 1;
            const bStep = Math.floor(t * 14);
            for (let s = 0; s < 5; s++) {
              const nx2 = lx + Math.round((K.hash(s, bStep, lg.seed) - 0.5) * 9);
              const ny2 = ly + (lg.boltK === 'Chain' ? 5 : 4);
              line(g, lx, ly, nx2, ny2, SP.bolt[2]);
              line(g, lx + 1, ly, nx2 + 1, ny2, SP.bolt[0]);
              if (lg.boltK === 'Forked' && s === 2) line(g, nx2, ny2, nx2 + 6, ny2 + 5, SP.bolt[1]);
              lx = nx2; ly = ny2;
            }
          }

          // Storm Spirit Drummer (cloud-body silhouette + glowing lightning eyes)
          const bob = kA < 0.12 ? 1 : 0, hy = 11.5 + bob;
          for (let y = 17; y <= 31; y++) {
            const hw = y < 19 ? 5 + (y - 17) : 7.5;
            for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
              const nx = (x + 0.5 - cx) / hw;
              put(L, x, y + bob, Math.abs(nx) > 0.72 ? SP.cloud[3] : y < 20 ? SP.cloud[2] : SP.cloud[0]);
            }
          }
          K.ell(L, cx, hy, 4.3, 4.3, (x, y, nx, ny) => (ny < -0.5 ? SP.bolt[1] : Math.abs(nx) > 0.7 ? SP.cloud[3] : SP.cloud[0]));
          put(L, cx - 2, Math.round(hy) + 1, SP.bolt[2]); put(L, cx + 1, Math.round(hy) + 1, SP.bolt[2]);
          commitBox(g, L, SP.sky[0], cx - 10, 5, cx + 10, 34);

          // Sun/Moon Disc Storm Cymbals
          const wob = (a, amp) => (a < 3 ? amp * Math.exp(-a * 2.4) * Math.sin(a * 17) : 0);
          dkCym(g, CR[0], CR[1], CR[2], CR[3] + wob(crA, 0.22), glintOf(0.3, CR[2], t), crA < 0.16, SP.brass, SP.cloud);
          dkCym(g, RI[0], RI[1], RI[2], RI[3] + wob(riA, 0.1), glintOf(1.4, RI[2], t), riA < 0.12, SP.brass, SP.cloud);

          // Cloud-forged Toms & Storm-Vortex Kick Drum
          const hot = k => age(k) < 0.12;
          dkDrum(L, T1[0], T1[1], T1[2], 1.6, 6, SP.cloud, hot('tom1'), SP.brass, SP.bolt);
          dkDrum(L, T2[0], T2[1], T2[2], 1.6, 6, SP.cloud, hot('tom2'), SP.brass, SP.bolt);
          commitBox(g, L, SP.sky[0], cx - 13, 17, cx + 13, 30);

          const rip = kA < 0.35 ? kA / 0.35 * 0.85 : -1;
          K.ell(L, kx, ky, kr, kr, (x, y, nx, ny) => {
            const r = Math.sqrt(nx * nx + ny * ny);
            if (r > 0.85) return ny < 0 ? SP.brass[3] : SP.brass[1];
            if (rip > 0 && Math.abs(r - rip) < 0.11) return SP.bolt[2];
            const sw = Math.sin(Math.atan2(ny, nx) * 3 + r * 6 - t * 5);
            return r < 0.28 ? SP.bolt[2] : sw > 0.25 ? SP.cloud[3] : r < 0.6 ? SP.cloud[2] : SP.cloud[1];
          });
          commitBox(g, L, SP.sky[0], kx - kr - 1, ky - kr - 1, kx + kr + 1, ky + kr + 1);
          dkDrum(L, SN[0], SN[1], SN[2], 1.6, 4, SP.cloud, hot('snare'), SP.brass, SP.bolt);
          commitBox(g, L, SP.sky[0], SN[0] - 7, SN[1] - 3, SN[0] + 7, SN[1] + 6);
          dkDrum(L, FL[0], FL[1], FL[2], 1.8, 9, SP.cloud, hot('floor'), SP.brass, SP.bolt);
          commitBox(g, L, SP.sky[0], FL[0] - 7, FL[1] - 3, FL[0] + 7, FL[1] + 11);

          // Crackling lightning drumsticks
          const hA = hand(A, ts), hB = hand(B, ts);
          if (rollOn) { const pt = TIP[targetAt(lastDragX, lastDragY)]; hA.tx = pt[0] - 1; hA.ty = pt[1] - ((Math.floor(t * 24) & 1) ? 3 : 0); hB.tx = pt[0] + 1; hB.ty = pt[1] - ((Math.floor(t * 24) & 1) ? 0 : 3); }
          for (const h of [hA, hB]) { line(g, h.hx, h.hy, h.tx, h.ty, SP.bolt[1]); put(g, h.tx, h.ty, SP.bolt[2]); }
          for (const b of bursts) {
            const ba = t - b.t; if (ba < 0 || ba > 0.5) continue;
            const r = 2 + ba * 11;
            for (let k = 0; k < 4; k++) { const a = k * 1.57 + b.k; line(g, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, b.x + Math.cos(a) * (r + 2), b.y + Math.sin(a) * (r + 2), SP.bolt[2]); }
          }
          return;
        }

        // =========================================================================
        // LEGENDARY 1: GANTRY RIG (Futuristic — Mecha Hangar Gantry)
        // =========================================================================
        if (leg && leg.id === 1) {
          const GP = lg.P, PL = lg.PL, inkC = GP.bay[0];
          if (!BG) {
            BG = new Uint32Array(n * n); const bg = { n, d: BG };
            // Industrial bolted steel hangar wall & grated deck floor
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              let c;
              if (y < FY) {
                const seam = (x % 12 === 0 || y % 10 === 0);
                c = seam ? GP.bay[0] : GP.bay[1 + (((x / 12 | 0) + (y / 10 | 0)) & 1)];
              } else if (y === FY || y === FY + 1) {
                // Industrial yellow-black hazard stripe along deck edge
                c = (((x + y) >> 1) & 1) ? GP.hazard : GP.bay[0];
              } else {
                // Grated steel hangar deck with recessed under-deck glow slits
                c = (y % 3 === 0 || x % 4 === 0) ? GP.bay[0] : GP.bay[2];
              }
              bg.d[y * n + x] = c;
            }
            // Under-deck plasma vent slits beneath floor grating
            for (const vx of [6, 17, 29, 40]) {
              rect(bg, vx, FY + 4, 5, 1, PL.core[2]);
              rect(bg, vx + 1, FY + 5, 3, 1, PL.core[3]);
              pool(bg, vx + 2, FY + 4, 5, 3, PL.key, 0.16, 2);
            }
            // Overhead heavy steel gantry I-beam + riveted crane rail
            rect(bg, 0, 0, n, 4, GP.bay[2]);
            rect(bg, 0, 0, n, 1, GP.steel[3]);
            rect(bg, 0, 3, n, 1, GP.bay[0]);
            for (let x = 2; x < n; x += 5) { put(bg, x, 1, GP.steel[4]); put(bg, x + 2, 2, GP.bay[0]); }
            // Bay-specific industrial architecture
            if (lg.bayK === 'Crane Truss') {
              // Twin vertical hazard gantry columns on left & right + diagonal X-trusses
              for (const px0 of [0, n - 4]) {
                rect(bg, px0, 4, 4, FY - 4, GP.bay[2]);
                rect(bg, px0 === 0 ? 3 : px0, 4, 1, FY - 4, GP.steel[3]);
                for (let y = 8; y < FY - 2; y += 6) {
                  rect(bg, px0 + 1, y, 2, 2, GP.hazard);
                  rect(bg, px0 + 1, y + 2, 2, 2, GP.bay[0]);
                }
              }
              // Diagonal steel gantry crane cross-bracing
              for (let k = 0; k < 4; k++) {
                const bx0 = 4 + k * 10;
                line(bg, bx0, 4, bx0 + 10, 12, GP.bay[3]);
                line(bg, bx0 + 10, 4, bx0, 12, GP.bay[3]);
              }
              rect(bg, 4, 12, n - 8, 1, GP.steel[2]);
              // Hanging hydraulic hoses
              for (let y = 4; y < 22; y++) {
                put(bg, 11 + Math.round(Math.sin(y * 0.25) * 1.5), y, GP.bay[0]);
                put(bg, 38 - Math.round(Math.sin(y * 0.25) * 1.5), y, GP.bay[0]);
              }
            } else if (lg.bayK === 'Plasma Vents') {
              // 3 towering armored cooling vent stacks with glowing louvered cores + catwalk
              for (const vx of [4, 21, 38]) {
                dkBevelBox(bg, vx, 5, 8, FY - 6, GP.bay[0], GP.bay[2], GP.steel[2], GP.steel[4]);
                for (let y = 8; y < FY - 3; y += 3) {
                  rect(bg, vx + 2, y, 4, 2, PL.core[1]);
                  rect(bg, vx + 2, y, 4, 1, PL.core[3]);
                }
              }
              rect(bg, 0, 29, n, 2, GP.bay[3]); rect(bg, 0, 29, n, 1, GP.steel[3]);
            } else {
              // Twin armored holographic telemetry HUD walls + overhead docking clamps
              for (const sx of [2, 34]) {
                dkBevelBox(bg, sx, 8, 14, 17, GP.bay[0], GP.bay[1], GP.steel[2], PL.beacon);
                for (let y = 10; y < 23; y += 3) rect(bg, sx + 2, y, 10, 1, GP.bay[2]);
                for (let x = sx + 3; x < sx + 13; x += 3) rect(bg, x, 10, 1, 13, GP.bay[2]);
              }
              // Overhead hydraulic mech docking clamps
              for (const dx0 of [16, 31]) {
                rect(bg, dx0, 4, 3, 6, GP.steel[2]); rect(bg, dx0, 4, 1, 6, GP.steel[4]);
                rect(bg, dx0 - 1, 9, 5, 2, GP.trim[2]);
              }
            }
            // Overhead amber warning beacon housings + central bay floodlight
            for (const bx of [7, 42]) {
              rect(bg, bx - 2, 4, 5, 2, GP.bay[0]);
              rect(bg, bx - 1, 5, 3, 2, PL.beacon);
            }
            pool(bg, cx, 22, 24, 20, PL.key, 0.2, 4);
            // Heavy armored hydraulic stands
            for (const [sx, sy] of [[CR[0], CR[1] + 2], [RI[0], RI[1] + 2], [SN[0], SN[1] + 4]]) {
              line(bg, sx, sy, sx, FY + 3, GP.steel[2]); put(bg, sx - 1, sy + 4, GP.steel[4]);
              line(bg, sx, FY + 3, sx - 3, FY + 5, GP.steel[1]); line(bg, sx, FY + 3, sx + 3, FY + 5, GP.steel[1]);
            }
          }
          d.set(BG);

          // Live pulsing amber warning beacons on the gantry overhead!
          const bPulseL = 0.45 + 0.55 * Math.sin(t * 5.2);
          const bPulseR = 0.45 + 0.55 * Math.sin(t * 5.2 + Math.PI);
          for (const [bx, bp] of [[7, bPulseL], [42, bPulseR]]) {
            const hotB = bp > 0.75 || crA < 0.16;
            rect(g, bx - 1, 5, 3, 2, hotB ? hx('#fff6c0') : PL.beacon);
            pool(g, bx, 6, 9, 7, PL.beacon, 0.14 + bp * 0.2, 3);
          }

          // Live Bay dynamic telemetry / plasma vent surge / gantry trolley
          if (lg.bayK === 'Crane Truss') {
            const tx2 = Math.round(14 + Math.sin(t * 0.7) * 10);
            rect(g, tx2 - 2, 3, 5, 3, GP.steel[3]); rect(g, tx2 - 1, 4, 3, 1, GP.hazard);
            line(g, tx2, 6, tx2, 10, GP.steel[4]);
          } else if (lg.bayK === 'Plasma Vents') {
            const surge = Math.floor(t * 8) % 9;
            for (const vx of [4, 21, 38]) {
              const vy = FY - 5 - surge * 3;
              if (vy >= 8) {
                rect(g, vx + 2, vy, 4, 2, PL.core[4]);
                pool(g, vx + 4, vy + 1, 6, 4, PL.key, 0.22, 2);
              }
            }
          } else {
            // Live scrolling telemetry waveform & radar sweep on twin HUD walls!
            for (let k = 0; k < 5; k++) {
              const hL = 2 + Math.round(Math.abs(Math.sin(t * 6 + k * 1.1)) * 7 + (kA < 0.14 ? 3 : 0));
              const hR = 2 + Math.round(Math.abs(Math.cos(t * 5 + k * 1.4)) * 7 + (crA < 0.18 ? 3 : 0));
              rect(g, 4 + k * 2, 22 - hL, 1, hL, hL > 7 ? PL.core[4] : PL.core[3]);
              rect(g, 36 + k * 2, 22 - hR, 1, hR, hR > 7 ? PL.core[4] : PL.core[3]);
            }
            const scanY = 10 + (Math.floor(t * 10) % 12);
            rect(g, 3, scanY, 12, 1, PL.core[3]); rect(g, 35, scanY, 12, 1, PL.core[3]);
          }

          // Targeting laser spotlight when dragging!
          if (rollOn) {
            line(g, 7, 6, aimX, lastDragY, PL.core[3]);
            line(g, 42, 6, aimX, lastDragY, PL.core[3]);
            pool(g, aimX, lastDragY, 12, 10, PL.key, 0.28, 3);
          }

          // Armored Mecha Drummer (chamfered pauldrons, glowing cockpit visor & plasma reactor chest!)
          const bob = kA < 0.12 ? 1 : 0, hy = 11.5 + bob;
          // Angular heavy pauldrons & armored chest
          rect(L, cx - 8, 16 + bob, 16, 4, GP.steel[2]);
          rect(L, cx - 8, 16 + bob, 16, 1, GP.steel[4]); // razor top specular bevel
          rect(L, cx - 7, 17 + bob, 3, 2, GP.trim[2]); rect(L, cx + 4, 17 + bob, 3, 2, GP.trim[2]);
          rect(L, cx - 6, 20 + bob, 12, 11, GP.steel[1]);
          rect(L, cx - 5, 20 + bob, 10, 9, GP.steel[2]);
          rect(L, cx - 5, 20 + bob, 1, 9, GP.steel[3]);
          // Glowing chest plasma reactor core (pulses bright on kick/crash!)
          const coreH = (kA < 0.18 || crA < 0.22 || rollOn) ? 4 : 3;
          rect(L, cx - 3, 21 + bob, 6, 4, PL.core[coreH - 1]);
          rect(L, cx - 2, 22 + bob, 4, 2, PL.core[coreH]);
          put(L, cx, 22 + bob, PL.core[4]);
          // Angular Mecha Helmet + Twin Comms Antennae + Glowing Visor Slit
          rect(L, cx - 4, Math.round(hy) - 3, 8, 7, GP.steel[2]);
          rect(L, cx - 3, Math.round(hy) - 4, 6, 1, GP.steel[4]);
          rect(L, cx - 4, Math.round(hy) - 3, 1, 7, GP.steel[3]);
          rect(L, cx + 3, Math.round(hy) - 3, 1, 7, GP.steel[0]);
          // Antennae
          line(L, cx - 4, Math.round(hy) - 3, cx - 5, Math.round(hy) - 6, GP.steel[4]);
          line(L, cx + 4, Math.round(hy) - 3, cx + 5, Math.round(hy) - 6, GP.steel[4]);
          put(L, cx - 5, Math.round(hy) - 6, PL.beacon); put(L, cx + 5, Math.round(hy) - 6, PL.core[4]);
          // Glowing visor slit
          rect(L, cx - 3, Math.round(hy), 6, 2, PL.core[3]);
          rect(L, cx - 2, Math.round(hy), 4, 1, PL.core[4]);
          commitBox(g, L, inkC, cx - 10, 3, cx + 10, 33);

          // Machined Titanium-Alloy Cymbals with plasma glint
          const wob = (a, amp) => (a < 3 ? amp * Math.exp(-a * 2.4) * Math.sin(a * 17) : 0);
          dkCym(g, CR[0], CR[1], CR[2], CR[3] + wob(crA, 0.22), glintOf(0.25, CR[2], t), crA < 0.16, GP.steel, PL.core);
          dkCym(g, RI[0], RI[1], RI[2], RI[3] + wob(riA, 0.1), glintOf(1.15, RI[2], t), riA < 0.12, GP.steel, PL.core);

          // Armored Steel Toms & Plasma-Reactor Kick Drum
          const hot = k => age(k) < 0.12;
          dkDrum(L, T1[0], T1[1], T1[2], 1.6, 6, GP.steel, hot('tom1'), GP.trim, PL.core);
          dkDrum(L, T2[0], T2[1], T2[2], 1.6, 6, GP.steel, hot('tom2'), GP.trim, PL.core);
          commitBox(g, L, inkC, cx - 13, 17, cx + 13, 30);

          // Reactor-Core Kick Drum: chamfered steel armor ring + bolted lugs + glowing plasma turbine!
          const rip = kA < 0.34 ? kA / 0.34 * 0.86 : -1;
          const kHot = kA < 0.14;
          K.ell(L, kx, ky, kr, kr, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            if (r > 0.84) return ny < -0.25 ? GP.steel[4] : ny > 0.45 ? GP.steel[0] : GP.steel[2];
            if (r > 0.72) return GP.trim[2];
            if (rip > 0 && Math.abs(r - rip) < 0.11) return PL.core[4];
            if (r < 0.28) return kHot ? PL.core[4] : PL.core[3];
            const ang2 = Math.atan2(ny, nx) - t * 2.4;
            const vane = Math.abs(Math.sin(ang2 * 3)) < 0.25;
            return vane ? (kHot ? PL.core[4] : PL.core[2]) : (r < 0.56 ? PL.core[1] : GP.bay[1]);
          });
          // 8 chrome hex bolts on the armored kick bezel
          for (let k = 0; k < 8; k++) {
            const a = k * Math.PI / 4;
            put(L, Math.round(kx + Math.cos(a) * (kr - 1)), Math.round(ky + Math.sin(a) * (kr - 1)), GP.steel[4]);
          }
          commitBox(g, L, inkC, kx - kr - 1, ky - kr - 1, kx + kr + 1, ky + kr + 1);
          if (kHot) pool(g, kx, ky, 13, 12, PL.key, 0.26, 3);

          dkDrum(L, SN[0], SN[1], SN[2], 1.6, 4, GP.steel, hot('snare'), GP.trim, PL.core);
          commitBox(g, L, inkC, SN[0] - 7, SN[1] - 3, SN[0] + 7, SN[1] + 6);
          dkDrum(L, FL[0], FL[1], FL[2], 1.8, 9, GP.steel, hot('floor'), GP.trim, PL.core);
          commitBox(g, L, inkC, FL[0] - 7, FL[1] - 3, FL[0] + 7, FL[1] + 11);

          // Articulated Hydraulic Mecha Arms & Glowing Plasma Batons
          const hA = hand(A, ts), hB = hand(B, ts);
          if (rollOn) {
            const pt = TIP[targetAt(lastDragX, lastDragY)], alt = Math.floor(t * 24) & 1;
            hA.tx = pt[0] - 1.5; hA.ty = pt[1] - (alt ? 3.5 : 0);
            hB.tx = pt[0] + 1.5; hB.ty = pt[1] - (alt ? 0 : 3.5);
          } else {
            let latest = null, bestAge = 0.28;
            for (const k in userHits) { const a = t - userHits[k]; if (a >= 0 && a < bestAge) { bestAge = a; latest = k; } }
            if (latest && TIP[latest]) {
              const pt = TIP[latest], hh = HAND[latest];
              if (pt[0] <= cx) { hA.tx = pt[0]; hA.ty = pt[1] - bestAge * 8; hA.hx = hh[0]; hA.hy = hh[1]; }
              else { hB.tx = pt[0]; hB.ty = pt[1] - bestAge * 8; hB.hx = hh[0]; hB.hy = hh[1]; }
            }
          }
          for (const [S0, hh, side] of [[SA, hA, -1], [SB, hB, 1]]) {
            const ex = (S0[0] + hh.hx) / 2 + side * 2, ey = (S0[1] + hh.hy) / 2 + 2;
            K.thick(L, S0[0], S0[1] + bob, ex, ey, 2, GP.steel[2]);
            K.thick(L, ex, ey, hh.hx, hh.hy, 2, GP.steel[3]);
            rect(L, Math.round(ex) - 1, Math.round(ey) - 1, 2, 2, GP.trim[2]);
            rect(L, Math.round(hh.hx) - 1, Math.round(hh.hy) - 1, 2, 2, PL.core[3]);
          }
          commitBox(g, L, inkC, Math.min(hA.hx, SA[0]) - 5, Math.min(hA.hy, SA[1], hB.hy) - 3, Math.max(hB.hx, SB[0]) + 5, Math.max(hA.hy, hB.hy, SA[1]) + 8);
          for (const h of [hA, hB]) { line(g, h.hx, h.hy, h.tx, h.ty, PL.core[3]); put(g, h.tx, h.ty, PL.core[4]); }

          // Plasma vent hit sparks & telemetry lock bursts on taps/drags
          const spark = (x, y, a) => {
            if (a > 0.4) return;
            const r = 2 + a * 11;
            for (let k = 0; k < 4; k++) {
              const ang2 = k * 1.57 + 0.78;
              put(g, Math.round(x + Math.cos(ang2) * r), Math.round(y + Math.sin(ang2) * r), a < 0.2 ? PL.core[4] : PL.beacon);
            }
          };
          spark(SN[0], SN[1], age('snare')); spark(CR[0], CR[1], crA); spark(FL[0], FL[1], age('floor'));
          for (const b of bursts) {
            const ba = t - b.t; if (ba < 0 || ba > 0.55) continue;
            const rr = 2 + ba * 12;
            for (let k = 0; k < 6; k++) {
              const a = k * 1.047 + b.k;
              put(g, Math.round(b.x + Math.cos(a) * rr), Math.round(b.y + Math.sin(a) * rr), (k & 1) ? PL.core[4] : PL.beacon);
            }
          }
          return;
        }

        // =========================================================================
        // LEGENDARY 2: NEON ARCADE
        // =========================================================================
        if (leg && leg.id === 2) {
          const NP = lg.P;
          if (!BG) {
            BG = new Uint32Array(n * n); const bg = { n, d: BG };
            for (let y = 0; y < n; y++) {
              const c = y < FY ? NP.bg[y < 14 ? 0 : y < 27 ? 1 : y < 35 ? 2 : 3] : NP.bg[0];
              rect(bg, 0, y, n, 1, c);
            }
            // Backdrop centerpiece
            if (lg.backK === 'Synth Sun') {
              K.ell(bg, cx, 21, 14, 14, (x, y, nx, ny) => {
                if (y > 23 && (y % 3 === 0)) return 0;
                const k = ny < -0.4 ? 3 : ny < 0.1 ? 2 : ny < 0.5 ? 1 : 0;
                return NP.sun[k];
              });
            } else if (lg.backK === 'Wireframe Peaks') {
              for (let x = 0; x < n; x++) {
                const h = 28 - Math.round(Math.abs(((x + 8) % 20) - 10) * 1.2 + Math.abs(((x * 3) % 14) - 7) * 0.5);
                put(bg, x, h, NP.sec[3]);
                for (let y = h + 1; y < FY; y++) if ((x + y) % 5 === 0 || (x - y + 60) % 7 === 0) put(bg, x, y, NP.bg[3]);
              }
            } else {
              // Equaliser Wall frame
              for (let x = 2; x < n - 2; x += 4) for (let y = 8; y < FY - 1; y += 2) rect(bg, x, y, 3, 1, NP.bg[2]);
            }
            // Perspective grid floor (static vertical rays + horizon line)
            rect(bg, 0, FY, n, 1, NP.pri[3]);
            for (let k = -5; k <= 5; k++) line(bg, cx + k * 4, FY, cx + k * 11, n - 1, NP.grid);
          }
          d.set(BG);
          // Scrolling horizontal grid lines
          const scroll = (t * 2.2) % 1;
          for (let r = 0; r < 4; r++) {
            const fy = FY + 1 + Math.floor(Math.pow((r + scroll) / 4, 1.5) * (n - FY - 1));
            if (fy < n) rect(g, 0, fy, n, 1, NP.grid);
          }
          // Live jumping equaliser bars behind the kit!
          const eqCount = lg.backK === 'Equaliser Wall' ? 11 : 7;
          for (let k = 0; k < eqCount; k++) {
            const ex = lg.backK === 'Equaliser Wall' ? 3 + k * 4 : 6 + k * 6;
            const pulse = Math.max(0, 1 - kA * 3) * 5 + Math.max(0, 1 - crA * 2) * 4;
            const h = Math.min(26, Math.round(4 + Math.abs(Math.sin(t * 5 + k * 1.3)) * 10 + pulse));
            for (let y = FY - 1; y >= FY - h; y -= 2) rect(g, ex, y, 2, 1, y < FY - 15 ? NP.sun[3] : y < FY - 9 ? NP.pri[3] : NP.sec[3]);
          }
          if (rollOn) pool(g, aimX, 24, 15, 12, NP.key, 0.25, 3);

          // Chrome-Visor Synth Drummer
          const bob = kA < 0.12 ? 1 : 0, hy = 11.5 + bob;
          for (let y = 17; y <= 31; y++) {
            const hw = y < 19 ? 5 + (y - 17) : 7;
            rect(L, Math.round(cx - hw), y + bob, Math.round(hw * 2), 1, y === 17 ? NP.sec[3] : NP.bg[1]);
          }
          K.ell(L, cx, hy, 4.2, 4.2, (x, y, nx, ny) => (ny < -0.5 ? NP.pri[3] : NP.bg[2]));
          // Visor varies by Visor trait
          const vc = lg.visorK === 'Chrome' ? NP.sec[4] : lg.visorK === 'Spectrum' ? NP.sun[((t * 8) | 0) % 4] : (kA < 0.14 ? NP.pri[4] : NP.sec[3]);
          rect(L, cx - 3, Math.round(hy), 6, 2, vc);
          commitBox(g, L, NP.pri[2], cx - 9, 6, cx + 9, 34);

          // Holographic Glowing Cymbals
          const wob = (a, amp) => (a < 3 ? amp * Math.exp(-a * 2.4) * Math.sin(a * 17) : 0);
          dkCym(g, CR[0], CR[1], CR[2], CR[3] + wob(crA, 0.24), glintOf(0.3, CR[2], t), crA < 0.16, NP.sec, NP.pri);
          dkCym(g, RI[0], RI[1], RI[2], RI[3] + wob(riA, 0.1), glintOf(1.2, RI[2], t), riA < 0.12, NP.sec, NP.pri);

          // Translucent Holo Drum Pads + Pulsing Neon Bass Ring
          const hot = k => age(k) < 0.12;
          dkDrum(L, T1[0], T1[1], T1[2], 1.6, 5, NP.pri, hot('tom1'), NP.sec, NP.sun);
          dkDrum(L, T2[0], T2[1], T2[2], 1.6, 5, NP.pri, hot('tom2'), NP.sec, NP.sun);
          commitBox(g, L, NP.bg[0], cx - 13, 17, cx + 13, 30);

          const rip = kA < 0.35 ? kA / 0.35 * 0.85 : -1;
          K.ell(L, kx, ky, kr, kr, (x, y, nx, ny) => {
            const r = Math.sqrt(nx * nx + ny * ny);
            if (r > 0.84) return kA < 0.12 ? NP.pri[4] : NP.pri[3];
            if (rip > 0 && Math.abs(r - rip) < 0.1) return NP.sec[4];
            if (lg.visorK === 'Pulse' && Math.abs(r - 0.45) < 0.08) return NP.sun[2];
            return (Math.abs(nx) < 0.12 || Math.abs(ny) < 0.12) ? NP.bg[3] : NP.bg[1];
          });
          commitBox(g, L, NP.sec[2], kx - kr - 1, ky - kr - 1, kx + kr + 1, ky + kr + 1);
          dkDrum(L, SN[0], SN[1], SN[2], 1.6, 4, NP.pri, hot('snare'), NP.sec, NP.sun);
          commitBox(g, L, NP.bg[0], SN[0] - 7, SN[1] - 3, SN[0] + 7, SN[1] + 6);
          dkDrum(L, FL[0], FL[1], FL[2], 1.8, 8, NP.pri, hot('floor'), NP.sec, NP.sun);
          commitBox(g, L, NP.bg[0], FL[0] - 7, FL[1] - 3, FL[0] + 7, FL[1] + 11);

          // Synth Arms & Glowing Neon Drumsticks + Tap Rings
          const hA = hand(A, ts), hB = hand(B, ts);
          if (rollOn) { const pt = TIP[targetAt(lastDragX, lastDragY)]; hA.tx = pt[0] - 1; hA.ty = pt[1] - ((Math.floor(t * 24) & 1) ? 3 : 0); hB.tx = pt[0] + 1; hB.ty = pt[1] - ((Math.floor(t * 24) & 1) ? 0 : 3); }
          for (const [S0, hh, side] of [[SA, hA, -1], [SB, hB, 1]]) {
            const ex = (S0[0] + hh.hx) / 2 + side * 2, ey = (S0[1] + hh.hy) / 2 + 2;
            K.thick(L, S0[0], S0[1] + bob, ex, ey, 2, NP.bg[2]);
            K.thick(L, ex, ey, hh.hx, hh.hy, 2, NP.pri[2]);
            rect(L, Math.round(hh.hx) - 1, Math.round(hh.hy) - 1, 2, 2, NP.sec[3]);
          }
          commitBox(g, L, NP.pri[3], Math.min(hA.hx, SA[0]) - 5, Math.min(hA.hy, SA[1], hB.hy) - 3, Math.max(hB.hx, SB[0]) + 5, Math.max(hA.hy, hB.hy, SA[1]) + 8);
          for (const h of [hA, hB]) { line(g, h.hx, h.hy, h.tx, h.ty, NP.sec[3]); put(g, h.tx, h.ty, NP.sun[3]); }
          for (const b of bursts) {
            const ba = t - b.t; if (ba < 0 || ba > 0.55) continue;
            const rr = 2 + ba * 12;
            for (let k = 0; k < 8; k++) { const a = k * 0.785 + ba * 3; put(g, Math.round(b.x + Math.cos(a) * rr), Math.round(b.y + Math.sin(a) * rr), (k & 1) ? NP.pri[4] : NP.sec[4]); }
          }
          return;
        }

        // =========================================================================
        // STANDARD DRUM KIT
        // =========================================================================
        if (!BG) {
          BG = new Uint32Array(n * n); const bg = { n, d: BG }, bd = BG;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c;
            if (y < FY) {
              const Wl = RM.wall;
              if (roomK === 'Garage') { const m = y % 4; c = m === 3 ? Wl[0] : m === 0 ? Wl[2] : Wl[1]; if (x === 3 || x === 46) c = Wl[0]; }
              else if (roomK === 'Stage') { const f = (x + 2) % 6; c = Wl[[3, 2, 2, 1, 0, 1][f]]; if (y < 4) c = (y === 3 && (x % 6 === 0 || x % 6 === 5)) ? Wl[0] : y < 3 ? Wl[3] : Wl[2]; }
              else if (roomK === 'Rooftop') {
                c = y < 10 ? Wl[0] : y < 22 ? Wl[1] : y < 32 ? Wl[2] : Wl[3];
                if (y >= 33) c = y === 33 ? hx('#46485e') : hx('#242636'); // parapet wall
              } else if (roomK === 'Studio') {
                const dia = ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0);
                c = dia ? Wl[0] : Wl[1 + (((x / 6 | 0) + (y / 6 | 0)) & 1)];
              } else {
                const row = (y / 3) | 0, bx = (x + (row & 1) * 3) % 6;
                c = (y % 3 === 2 || bx === 0) ? Wl[0] : K.hash((x + (row & 1) * 3) / 6 | 0, row, 3) < 0.5 ? Wl[1] : Wl[2];
              }
            } else {
              const F = RM.floor;
              if (y === FY) c = F[3];
              else if (roomK === 'Stage') c = (y - FY) % 3 === 0 ? F[0] : ((x + ((y - FY) / 3 | 0) * 11) % 17 === 0 ? F[0] : F[2 - (((y - FY) / 3 | 0) & 1)]);
              else c = F[1];
            }
            bd[y * n + x] = c;
          }
          // Rooftop night skyline silhouette & glowing city windows
          if (roomK === 'Rooftop') {
            for (let k = 0; k < 14; k++) put(bg, (K.hash(k, 4, seed) * n) | 0, (K.hash(k, 5, seed) * 18) | 0, hx('#d8e4ff'));
            const bld = [[1, 18, 7], [9, 13, 6], [16, 20, 7], [25, 15, 6], [33, 12, 8], [42, 17, 7]];
            for (const [bx, by, bw] of bld) {
              rect(bg, bx, by, bw, 33 - by, hx('#0b0e1e'));
              for (let wy = by + 2; wy < 31; wy += 3) for (let wx = bx + 1; wx < bx + bw - 1; wx += 2)
                if (K.hash(wx, wy, seed) < 0.55) put(bg, wx, wy, hx('#ffd078'));
            }
          }
          // Studio booth observation window on left or right
          if (roomK === 'Studio') {
            const wx0 = effOx >= 0 ? 2 : 34;
            rect(bg, wx0, 8, 14, 13, hx('#121620')); rect(bg, wx0 + 1, 9, 12, 11, hx('#2a2018'));
            rect(bg, wx0 + 2, 15, 10, 4, hx('#4e3826'));
            for (let k = 0; k < 5; k++) put(bg, wx0 + 3 + k * 2, 16, k === 2 ? hx('#ff6e48') : hx('#ffd478'));
            pool(bg, wx0 + 7, 14, 8, 6, hx('#ffaa58'), 0.16, 2);
          }
          if (RM.rug) {
            const G = RM.rug;
            for (let y = FY + 2; y < n; y++) for (let x = cx - 22; x <= cx + 22; x++) {
              const e = y === FY + 2 || x === cx - 22 || x === cx + 22, e2 = y === FY + 3 || x === cx - 21 || x === cx + 21;
              put(bg, x, y, e ? G[1] : e2 ? G[3] : ((x + y) % 4 === 0 && (y & 1) ? G[1] : G[2]));
            }
          }
          // Spotlight cone (Twin cross-spots or single overhead cone)
          if (keyK === 'Twin') {
            for (let y = 0; y < FY; y++) {
              for (const s0 of [8, 42]) {
                const cc = s0 + (cx - s0) * (y / FY), hw = 2.5 + y * 0.28;
                for (let x = Math.max(0, Math.floor(cc - hw)); x <= Math.min(n - 1, Math.ceil(cc + hw)); x++) {
                  const a = Math.abs(x + 0.5 - cc);
                  if (a < hw) addAt(bg, x, y, s0 < 25 ? hx('#ffc878') : hx('#ff94a8'), a < hw * 0.5 ? 0.2 : 0.1);
                }
              }
            }
            rect(bg, 6, 0, 4, 2, DK_MET[1]); put(bg, 8, 2, hx('#ffc878'));
            rect(bg, 40, 0, 4, 2, DK_MET[1]); put(bg, 42, 2, hx('#ff94a8'));
          } else {
            for (let y = 0; y < FY; y++) {
              const hw = 4 + y * 0.48;
              for (let x = Math.max(0, Math.floor(cx - hw)); x <= Math.min(n - 1, Math.ceil(cx + hw)); x++) {
                const a = Math.abs(x + 0.5 - cx);
                if (a < hw) addAt(bg, x, y, KEY, a < hw * 0.55 ? 0.24 : 0.12);
              }
            }
            rect(bg, cx - 3, 0, 6, 2, DK_MET[1]); rect(bg, cx - 2, 2, 4, 1, KEY); put(bg, cx - 1, 2, DK_HEAD[4]); put(bg, cx, 2, DK_HEAD[4]);
          }
          pool(bg, cx, FY + 5, 24, 5.5, KEY, 0.22, 3);
          if (roomK === 'Stage') {
            for (const fx of [7, 25, 43]) { rect(bg, fx - 2, n - 2, 4, 2, DK_MET[1]); put(bg, fx, n - 2, KEY); pool(bg, fx, n - 2, 7, 3, KEY, 0.15, 2); }
          }
          // Stands
          const M = DK_MET;
          const stand = (x, y0, w) => { line(bg, x, y0, x, FY + 3, M[1]); line(bg, x, FY + 3, x - w, FY + 5, M[1]); line(bg, x, FY + 3, x + w, FY + 5, M[1]); };
          stand(Math.round(CR[0]), CR[1] + 2, 3); stand(Math.round(RI[0]), RI[1] + 2, 3); stand(Math.round(SN[0]), SN[1] + 4, 3);
          // Amp on floor when shifted
          if (Math.abs(effOx) >= 3) {
            const ax0 = effOx > 0 ? 0 : n - 9, A0 = hx('#2a2834'), GR = RM.wall[2];
            rect(bg, ax0, 29, 9, 13, A0); rect(bg, ax0 + 1, 33, 7, 8, GR);
            for (let y = 34; y < 41; y += 2) rect(bg, ax0 + 1, y, 7, 1, RM.wall[0]);
            rect(bg, ax0, 29, 9, 1, hx('#5a5868')); for (let k = 0; k < 3; k++) put(bg, ax0 + 2 + k * 2, 31, DK_MET[3]);
            put(bg, ax0 + 7, 31, hx('#ff5a3a'));
            rect(bg, ax0 + (effOx > 0 ? 9 : -1), 29, 1, 13, DK_INK);
          }
          // Gong frame behind drummer if Setup === 'Gong'
          if (setupK === 'Gong') {
            rect(bg, cx - 11, 5, 22, 2, hx('#4a2216'));
            rect(bg, cx - 10, 7, 1, 24, hx('#4a2216')); rect(bg, cx + 9, 7, 1, 24, hx('#4a2216'));
          }
          line(bg, FL[0] - 4, FL[1] + 8, FL[0] - 5, FL[1] + 14, M[2]); line(bg, FL[0] + 4, FL[1] + 8, FL[0] + 5, FL[1] + 14, M[2]);
          // Extra Backdrop visual diversity trait
          if (dkDecor === 'Tour Posters') {
            const pCols = [hx('#d84a42'), hx('#3c82c8'), hx('#e4b43c'), hx('#a84cc4')];
            const pPos = [[3, 8, 7, 9], [12, 11, 6, 7], [38, 7, 8, 10]];
            for (let pi = 0; pi < pPos.length; pi++) {
              const [px0, py0, pw, ph] = pPos[pi];
              rect(bg, px0, py0, pw, ph, DK_INK);
              rect(bg, px0 + 1, py0 + 1, pw - 2, ph - 2, pCols[pi % 4]);
              rect(bg, px0 + 2, py0 + 2, pw - 4, 2, hx('#fff0c8'));
              put(bg, px0 + 1, py0 + 1, DK_MET[4]); put(bg, px0 + pw - 2, py0 + 1, DK_MET[4]);
            }
          } else if (dkDecor === 'Speaker Stack') {
            for (const sx0 of [1, n - 9]) {
              rect(bg, sx0, 17, 8, 24, hx('#16161e'));
              rect(bg, sx0, 17, 8, 1, hx('#48485a'));
              rect(bg, sx0 + 1, 19, 6, 9, hx('#262632')); rect(bg, sx0 + 1, 30, 6, 9, hx('#262632'));
              for (let y = 20; y < 28; y += 2) rect(bg, sx0 + 1, y, 6, 1, hx('#121218'));
              for (let y = 31; y < 39; y += 2) rect(bg, sx0 + 1, y, 6, 1, hx('#121218'));
              put(bg, sx0 + 2, 18, DK_CYM[3]); put(bg, sx0 + 4, 18, DK_CYM[3]); put(bg, sx0 + 6, 18, hx('#ff4838'));
            }
          } else if (dkDecor === 'Velvet Banner') {
            for (let x = 0; x < n; x++) {
              const droop = Math.round(3 + Math.sin((x % 16) / 16 * Math.PI) * 3.5);
              rect(bg, x, 0, 1, droop, hx('#6a1424'));
              put(bg, x, droop, hx('#e8b848'));
            }
            for (let bx = 7; bx < n - 4; bx += 16) put(bg, bx, 4, hx('#fff0a8'));
          }
        }

        d.set(BG);
        const M = DK_MET;
        if (dkDecor === 'Neon Sign') {
          const nx0 = effOx >= 0 ? 3 : 36, pulse = 0.72 + 0.28 * Math.sin(t * 4.2);
          const nc = pulse > 0.85 ? hx('#ff94d8') : hx('#e844a8'), nc2 = hx('#ffe2f6');
          rect(g, nx0, 7, 11, 8, hx('#120c1a'));
          rect(g, nx0 + 1, 8, 9, 1, nc); rect(g, nx0 + 1, 13, 9, 1, nc);
          rect(g, nx0 + 3, 9, 1, 4, nc2); rect(g, nx0 + 7, 9, 1, 4, nc2); rect(g, nx0 + 3, 9, 5, 1, nc2);
          put(g, nx0 + 2, 12, nc2); put(g, nx0 + 6, 12, nc2);
          pool(g, nx0 + 5, 11, 9, 7, hx('#ff48b8'), 0.22 * pulse, 3);
        }
        // Interactive spotlight steering cone when dragging!
        if (rollOn) {
          for (let y = 3; y < FY; y++) {
            const cc = cx + (aimX - cx) * (y / FY), hw = 2.5 + y * 0.3;
            for (let x = Math.max(0, Math.floor(cc - hw)); x <= Math.min(n - 1, Math.ceil(cc + hw)); x++) {
              if (Math.abs(x + 0.5 - cc) < hw) addAt(g, x, y, KEY, 0.22);
            }
          }
          pool(g, aimX, lastDragY, 10, 7, KEY, 0.24, 3);
        }

        // Fairy lights along top
        if (lights) {
          for (let x = 0; x < n; x++) { const y = Math.round(4 + 2.5 * Math.sin(Math.PI * ((x % 25) / 25))); put(g, x, y, RM.wall[0]); }
          for (let k = 0; k < 8; k++) {
            const x = 3 + k * 6.2, y = Math.round(4 + 2.5 * Math.sin(Math.PI * ((x % 25) / 25))) + 1, tw = 0.6 + 0.4 * Math.sin(t * 2 + k * 1.7);
            const b = bulbs[k % 3];
            rect(g, Math.round(x), y, 2, 2, tw > 0.5 ? b : X.mixPk(b, RM.wall[1], 0.45)); put(g, Math.round(x), y, X.mixPk(b, DK_HEAD[4], 0.5));
            pool(g, x + 1, y + 1, 3.5, 3, b, 0.12 * tw, 2);
          }
        }

        // Giant Bronze Gong behind drummer (shimmers on crashes!)
        if (setupK === 'Gong') {
          const gHot = crA < 0.4;
          const gw = gHot ? Math.sin(crA * 30) * 0.6 : 0;
          K.ell(g, cx + gw, 16, 8, 8, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            if (r > 0.85) return DK_CYM[1];
            if (r < 0.28) return gHot ? DK_CYM[4] : DK_CYM[3];
            return ny < -0.2 ? (gHot ? DK_CYM[4] : DK_CYM[3]) : DK_CYM[2];
          });
        }

        // Pyro Stage spark fountains on crashes or drumrolls!
        if (setupK === 'Pyro Stage') {
          for (const px0 of [4, 45]) {
            rect(g, px0 - 1, FY - 1, 3, 2, DK_MET[1]);
            const pOn = crA < 0.7 || rollOn;
            if (pOn) {
              const pa = rollOn ? (t % 0.4) : crA;
              for (let k = 0; k < 6; k++) {
                const ph = (pa * 3.2 + k * 0.17) % 1;
                const sx = Math.round(px0 + (K.hash(k, 9, seed) - 0.5) * 6 * ph);
                const sy = Math.round(FY - 2 - ph * 16 + ph * ph * 5);
                put(g, sx, sy, ph < 0.5 ? DK_HEAD[4] : DK_CYM[3]);
              }
              pool(g, px0, FY - 5, 7, 8, hx('#ffa040'), 0.18, 2);
            }
          }
        }

        // ---- the drummer
        const bob = kA < 0.12 ? 1 : 0, hy = 11.5 + bob;
        for (let y = 17; y <= 32; y++) {
          const hw = y < 19 ? 4.5 + (y - 17) * 1.2 : 7;
          for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
            const nx = (x + 0.5 - cx) / hw;
            put(L, x, y + bob, y === 17 ? SH[3] : Math.abs(nx) > 0.75 ? SH[0] : y < 20 ? SH[2] : SH[1]);
          }
        }
        rect(L, cx - 1, 15 + bob, 2, 2, skin[1]);
        K.ell(L, cx, hy, 4.1, 4.2, (x, y, nx, ny) => {
          if (ny < -0.12 || (Math.abs(nx) > 0.72 && ny < 0.45)) return ny < -0.7 ? HR[2] : HR[1];
          return nx < -0.5 ? skin[1] : nx > 0.5 ? skin[1] : skin[2];
        });
        put(L, cx - 2, Math.round(hy) + 1, DK_INK); put(L, cx + 1, Math.round(hy) + 1, DK_INK);
        if (crA < 0.25 || rollOn) rect(L, cx - 1, Math.round(hy) + 3, 2, 1, skin[0]);
        if (hairS === 'Long') { rect(L, cx - 5, Math.round(hy) - 1, 2, 7, HR[1]); rect(L, cx + 3, Math.round(hy) - 1, 2, 7, HR[0]); }
        if (hairS === 'Cap') { K.ell(L, cx, hy - 2.2, 4.4, 2.3, (x, y, nx, ny) => (ny < -0.4 ? X.mixPk(capC, DK_HEAD[4], 0.25) : capC)); rect(L, cx - 1, Math.round(hy) - 2, 6, 1, X.mixPk(capC, DK_INK, 0.4)); }
        if (hairS === 'Mohawk') { rect(L, cx - 1, Math.round(hy) - 6, 2, 3, capC); put(L, cx, Math.round(hy) - 7, DK_HEAD[4]); }
        if (hairS === 'Phones') { rect(L, cx - 5, Math.round(hy) - 1, 2, 3, DK_MET[2]); rect(L, cx + 3, Math.round(hy) - 1, 2, 3, DK_MET[2]); rect(L, cx - 4, Math.round(hy) - 4, 8, 1, DK_MET[3]); }
        commitBox(g, L, DK_INK, cx - 9, 4, cx + 9, 35);

        if (effOx >= 3) {
          const hx0 = SN[0] - 1, chick = age('snare') < 0.12 ? 1 : 0;
          line(g, hx0, 21, hx0, FY + 3, M[1]); line(g, hx0, FY + 3, hx0 - 3, FY + 5, M[1]); line(g, hx0, FY + 3, hx0 + 3, FY + 5, M[1]);
          dkCym(g, hx0, 23, 4, 0, 99, false); dkCym(g, hx0, 21 + chick, 4, 0, glintOf(0.8, 4, t), false);
        }
        // ---- cymbals
        const wob = (a, amp) => (a < 3 ? amp * Math.exp(-a * 2.4) * Math.sin(a * 17) : 0);
        const crAmp = (t - userHits.crash) < 1.5 ? 0.28 : 0.16;
        dkCym(g, CR[0], CR[1], CR[2], CR[3] + 0.025 * Math.sin(t * 1.9) + wob(crA, crAmp), glintOf(0.3, CR[2], t), crA < 0.12);
        dkCym(g, RI[0], RI[1], RI[2], RI[3] + 0.02 * Math.sin(t * 1.6 + 1) + wob(riA, 0.09), glintOf(1.4, RI[2], t), riA < 0.09);

        // ---- drums
        const hot = k => age(k) < 0.11, isSpark = wrapK === 'Gold', isAcr = wrapK === 'Acrylic';
        dkDrum(L, T1[0], T1[1], T1[2], 1.6, 6, W, hot('tom1') || (!twoToms && hot('tom2')), M, DK_HEAD, isSpark, isAcr, t);
        if (twoToms) dkDrum(L, T2[0], T2[1], T2[2], 1.6, 6, W, hot('tom2'), M, DK_HEAD, isSpark, isAcr, t);
        rect(L, cx - 1, T1[1] + 4, 2, 4, M[2]);
        commitBox(g, L, DK_INK, cx - 12, 17, cx + 12, 30);

        // Cowbell between toms
        if (setupK === 'Cowbell') {
          const cbHot = age('cowbell') < 0.15, cby = CB[1] + (cbHot ? 1 : 0);
          rect(L, CB[0] - 2, cby - 2, 4, 4, cbHot ? DK_CYM[4] : DK_CYM[2]);
          rect(L, CB[0] - 1, cby - 2, 2, 1, DK_CYM[4]);
          commitBox(g, L, DK_INK, CB[0] - 3, cby - 3, CB[0] + 3, cby + 3);
        }

        // Kick drum(s)
        const kHot = kA < 0.08, rip = kA < 0.3 ? kA / 0.3 * 0.82 : -1;
        const drawKick = (kkx, kky, kkr) => {
          K.ell(L, kkx, kky, kkr, kkr, (x, y, nx, ny) => {
            const r = Math.sqrt(nx * nx + ny * ny);
            if (r > 0.88) return ny < -0.55 ? W[3] : ny < 0.35 ? W[2] : W[1];
            if (r > 0.82) return M[2];
            if (headK === 'Port') { const p = Math.hypot(nx - 0.42, ny - 0.4); if (p < 0.2) return p > 0.13 ? M[3] : RM.wall[0]; }
            if (rip > 0 && Math.abs(r - rip) < 0.08) return DK_HEAD[4];
            if (headK === 'Ring' && r > 0.56 && r < 0.68) return ny < 0 ? W[3] : W[2];
            if (headK === 'Star' && r < 0.48 && (Math.abs(nx) < 0.12 || Math.abs(ny) < 0.12)) return W[3];
            let k = ny < -0.45 ? 3 : ny < 0.72 ? 2 : 1;
            if (ny < -0.58 && Math.abs(nx) < 0.32) k = 4;
            if (kHot) k = Math.min(4, k + 1);
            return DK_HEAD[k];
          });
          for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; put(L, kkx + Math.cos(a) * (kkr - 0.6), kky + Math.sin(a) * (kkr - 0.6), M[4]); }
        };
        if (dblKick) {
          drawKick(kx - 7.5, ky + 1.5, kr); drawKick(kx + 7.5, ky + 1.5, kr);
          commitBox(g, L, DK_INK, kx - 17, ky - kr, kx + 17, ky + kr + 3);
        } else {
          drawKick(kx, ky, kr);
          commitBox(g, L, DK_INK, kx - kr - 1, ky - kr - 1, kx + kr + 1, ky + kr + 1);
          rect(g, kx - 11, FY + 5, 3, 1, M[2]); rect(g, kx + 8, FY + 5, 3, 1, M[2]);
        }

        dkDrum(L, SN[0], SN[1], SN[2], 1.6, 4, W, hot('snare'), M, DK_HEAD, isSpark, isAcr, t);
        for (let x = Math.round(SN[0] - SN[2]) + 1; x < SN[0] + SN[2] - 1; x += 2) put(L, x, SN[1] + 2, M[4]);
        commitBox(g, L, DK_INK, SN[0] - 7, SN[1] - 3, SN[0] + 7, SN[1] + 6);
        dkDrum(L, FL[0], FL[1], FL[2], 1.8, 9, W, hot('floor'), M, DK_HEAD, isSpark, isAcr, t);
        commitBox(g, L, DK_INK, FL[0] - 7, FL[1] - 3, FL[0] + 7, FL[1] + 11);

        // ---- arms and sticks (snap to user-tapped or dragged drum!)
        const hA = hand(A, ts), hB = hand(B, ts);
        if (rollOn) {
          const part = targetAt(lastDragX, lastDragY), pt = TIP[part], alt = Math.floor(t * 24) & 1;
          hA.tx = pt[0] - 1.5; hA.ty = pt[1] - (alt ? 3.5 : 0); hB.tx = pt[0] + 1.5; hB.ty = pt[1] - (alt ? 0 : 3.5);
        } else {
          // If a user tap happened very recently, snap nearest stick to it
          let latest = null, bestAge = 0.28;
          for (const k in userHits) { const a = t - userHits[k]; if (a >= 0 && a < bestAge) { bestAge = a; latest = k; } }
          if (latest && TIP[latest]) {
            const pt = TIP[latest], hh = HAND[latest];
            if (pt[0] <= cx) { hA.tx = pt[0]; hA.ty = pt[1] - bestAge * 8; hA.hx = hh[0]; hA.hy = hh[1]; }
            else { hB.tx = pt[0]; hB.ty = pt[1] - bestAge * 8; hB.hx = hh[0]; hB.hy = hh[1]; }
          }
        }
        const arm = (S, h, side) => {
          const ex = (S[0] + h.hx) / 2 + side * 2, ey = (S[1] + h.hy) / 2 + 2;
          K.thick(L, S[0], S[1] + bob, ex, ey, 2, SH[2]);
          K.thick(L, ex, ey, h.hx, h.hy, 2, skin[2]);
          rect(L, Math.round(h.hx) - 1, Math.round(h.hy) - 1, 2, 2, skin[3]);
        };
        arm(SA, hA, -1); arm(SB, hB, 1);
        commitBox(g, L, DK_INK, Math.min(hA.hx, SA[0]) - 5, Math.min(hA.hy, SA[1], hB.hy) - 3, Math.max(hB.hx, SB[0]) + 5, Math.max(hA.hy, hB.hy, SA[1]) + 8);
        const dkStCol = dkSticks === 'Glow Blue' ? hx('#4ce6ff') : dkSticks === 'Flame Tip' ? hx('#ff8832') : dkSticks === 'Brass Rods' ? hx('#e6ba48') : dkSticks === 'Neon Pink' ? hx('#ff58c2') : DK_STICK[1];
        const dkTipCol = dkSticks === 'Glow Blue' ? hx('#e2fcff') : dkSticks === 'Flame Tip' ? hx('#fff2a0') : dkSticks === 'Brass Rods' ? hx('#fff6c8') : dkSticks === 'Neon Pink' ? hx('#ffdcf4') : DK_STICK[2];
        for (const h of [hA, hB]) {
          line(g, h.hx, h.hy, h.tx, h.ty, dkStCol); put(g, h.tx, h.ty, dkTipCol);
          if (dkSticks === 'Flame Tip') { put(g, Math.round(h.tx), Math.round(h.ty) - 1, hx('#ff5a28')); }
          else if (dkSticks === 'Glow Blue' || dkSticks === 'Neon Pink') { pool(g, h.tx, h.ty, 3.2, 3.2, dkStCol, 0.2, 2); }
        }

        // ---- Rare Find visual art (Drum Kit)
        if (rf.tier === 1) {
          // Rare · Gold Cymbals: 24k gleaming gilded sheen & dancing star-glints on crash + ride
          dkCym(g, CR[0], CR[1], CR[2], CR[3] + 0.025 * Math.sin(t * 1.9) + wob(crA, crAmp), glintOf(0.15, CR[2], t), crA < 0.16, DK_CYM, DK_CYM);
          dkCym(g, RI[0], RI[1], RI[2], RI[3] + 0.02 * Math.sin(t * 1.6 + 1) + wob(riA, 0.09), glintOf(0.9, RI[2], t), riA < 0.14, DK_CYM, DK_CYM);
          const gx1 = Math.round(CR[0] + Math.sin(t * 3.1) * 5), gy1 = Math.round(CR[1] - 1);
          const gx2 = Math.round(RI[0] + Math.cos(t * 2.7) * 5), gy2 = Math.round(RI[1] - 1);
          const sp0 = hx('#fffbe6'), sp1 = hx('#ffd85c');
          put(g, gx1, gy1, sp0); put(g, gx1 - 1, gy1, sp1); put(g, gx1 + 1, gy1, sp1); put(g, gx1, gy1 - 1, sp1); put(g, gx1, gy1 + 1, sp1);
          put(g, gx2, gy2, sp0); put(g, gx2 - 1, gy2, sp1); put(g, gx2 + 1, gy2, sp1); put(g, gx2, gy2 - 1, sp1); put(g, gx2, gy2 + 1, sp1);
          pool(g, CR[0], CR[1], 8, 4, hx('#ffd454'), 0.2, 2);
          pool(g, RI[0], RI[1], 8, 4, hx('#ffd454'), 0.18, 2);
        } else if (rf.tier === 2) {
          // Secret · Stage Cat: tuxedo cat perched right on the stage floor bobbing to the kick drum!
          const catX = clamp(cx + (effOx > 0 ? -21 : 19), 4, n - 6), catY = FY + 3;
          const catBob = kA < 0.15 ? 1 : 0, tailSw = Math.round(Math.sin(t * 4.5) * 1.6);
          // Body & white chest bib
          rect(L, catX - 2, catY - 3 + catBob, 5, 4, hx('#16141e'));
          rect(L, catX - 1, catY - 2 + catBob, 3, 3, hx('#f0ece4'));
          // Head & pointy ears
          rect(L, catX - 2, catY - 6 + catBob, 5, 3, hx('#16141e'));
          put(L, catX - 2, catY - 7 + catBob, hx('#2a2638')); put(L, catX + 2, catY - 7 + catBob, hx('#2a2638'));
          // Bright amber eyes (blink softly)
          const cBlink = (t % 3.8) < 0.16;
          put(L, catX - 1, catY - 5 + catBob, cBlink ? hx('#3a3646') : hx('#ffd248'));
          put(L, catX + 1, catY - 5 + catBob, cBlink ? hx('#3a3646') : hx('#ffd248'));
          put(L, catX, catY - 4 + catBob, hx('#f498a4'));
          // Curled animated tail
          line(L, catX + 2, catY, catX + 4 + tailSw, catY - 3, hx('#1c1826'));
          put(L, catX + 4 + tailSw, catY - 3, hx('#f0ece4'));
          commitBox(g, L, DK_INK, catX - 4, catY - 9, catX + 7, catY + 3);
          if (crA < 0.55) {
            const hy2 = Math.round(catY - 10 - crA * 6);
            K.blit(g, HEART, catX - 2, hy2, { '#': hx('#ff7c94') });
          }
        }

        // ---- sound marks & interactive tap bursts
        const marks = (x, y, a) => {
          if (a > 0.3) return;
          const r = 2 + a * 9, c = a < 0.15 ? DK_HEAD[4] : DK_HEAD[3];
          for (const [dx, dy] of [[-0.75, -0.66], [0, -1], [0.75, -0.66]]) line(g, x + dx * r, y + dy * r, x + dx * (r + 1.6), y + dy * (r + 1.6), c);
        };
        marks(SN[0], SN[1] - 1, age('snare')); marks(T1[0], T1[1] - 1, age('tom1'));
        if (twoToms) marks(T2[0], T2[1] - 1, age('tom2'));
        marks(FL[0], FL[1] - 1, age('floor'));
        if (setupK === 'Cowbell') marks(CB[0], CB[1] - 2, age('cowbell'));
        if (kA < 0.32) {
          const r = (dblKick ? kr + 7 : kr) + 2 + kA * 10, c = kA < 0.16 ? DK_HEAD[4] : DK_HEAD[3];
          for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) { const a = k * 0.16; put(g, kx + s * Math.cos(a) * r, ky + 3 + Math.sin(a) * r, c); }
        }
        if (crA < 0.7) {
          const big = (t - userHits.crash) < 0.8, cnt = big ? 5 : 3;
          for (let k = 0; k < cnt; k++) {
            const a = K.hash(k, big ? 7 : 3, seed) * Math.PI * 2;
            const sx = Math.round(CR[0] + Math.cos(a) * (CR[2] - 1 + crA * 6)), sy = Math.round(CR[1] + Math.sin(a) * (1.5 + crA * 5) - (k & 1) * 2);
            const c = crA < 0.35 ? DK_CYM[4] : DK_CYM[3];
            put(g, sx, sy, DK_HEAD[4]); put(g, sx - 1, sy, c); put(g, sx + 1, sy, c); put(g, sx, sy - 1, c); put(g, sx, sy + 1, c);
          }
          if (big && crA < 0.25) pool(g, CR[0], CR[1], 11, 6, KEY, 0.18, 2);
        }
        for (const b of bursts) {
          const ba = t - b.t; if (ba < 0 || ba > 0.45) continue;
          const r = 1.5 + ba * 11, c = ba < 0.2 ? DK_HEAD[4] : DK_CYM[3];
          for (let k = 0; k < 4; k++) { const a = k * 1.57 + b.k * 0.5; put(g, Math.round(b.x + Math.cos(a) * r), Math.round(b.y + Math.sin(a) * r), c); }
        }

        if (useFlip) for (let y = 0; y < n; y++) { const r = y * n; for (let a = 0, b = n - 1; a < b; a++, b--) { const v = d[r + a]; d[r + a] = d[r + b]; d[r + b] = v; } }
      };
    },
  });

  // =========================================================================================================
  // PIECE 2 · ACCORDION
  // =========================================================================================================
  const AC_BODIES = {
    Red: pal('#3a0a10 #6a1420 #a82230 #d84a48 #f48c78'),
    Black: pal('#0e0c14 #1c1824 #2e2838 #4a4256 #8a809a'),
    Green: pal('#082018 #10402c #1a6a44 #3a9a62 #8ad09a'),
    Blue: pal('#0a1430 #162a5c #24448e #4a70c0 #96b8ec'),
    Pearl: pal('#5a5040 #8a7e66 #c0b294 #e6dabe #fff6e2'),
    Iridescent: pal('#4a3448 #7a5874 #b88ea8 #e6c8d4 #fff4f8'),
    Mahogany: pal('#2c1008 #542010 #86381c #be6432 #f0a860'),
  };
  const AC_MET = pal('#2a2830 #5a5866 #9a98a8 #d6d4e0 #fbfaff'), AC_KEYS = pal('#a89e8c #e6dcc8 #fffaf0'), AC_BLACK = hx('#141018');
  const AC_JACKETS = {
    Navy: pal('#0e1426 #1a2440 #2c3660 #464c80'),
    Brown: pal('#24160e #3e2616 #5c3a20 #7e5430'),
    Olive: pal('#1a1e0e #2e3418 #464e24 #626c34'),
    Plum: pal('#220e1e #3a1834 #56264c #743a66'),
  };
  const AC_HATS = {
    Beret: pal('#121830 #222c4c #36446e'),
    Cap: pal('#2a1e14 #46321e #64482c'),
    Fedora: pal('#261a24 #422e3c #624658'),
    None: null,
  };
  const AC_SETS = {
    Street: { key: hx('#ffc070'), wall: pal('#140e1e #1e1628 #2a1e34 #3a2a44'), mortar: hx('#100a18'), ground: pal('#120e18 #1e1826 #2c2434 #3c3244'), lamp: 'lantern' },
    Café: { key: hx('#ffcc80'), wall: pal('#3a2618 #5a3e26 #7a5836 #9a7448'), wains: pal('#0e1e18 #16302a #22463c #305a4c'), ground: pal('#2a1810 #3e2618 #563622'), lamp: 'pendant' },
    Square: { key: hx('#fff0c8'), sky: pal('#5aa0d8 #7cb8e4 #a4d0ee'), wall: pal('#8a5a44 #b07a58 #cc9670 #e4b48a'), shut: pal('#1e4a4a #2e6a64'), ground: pal('#6a5a50 #8a786a #a89484 #c4b09c'), lamp: 'sun' },
    Canal: { key: hx('#ffbe6a'), sky: pal('#121632 #1e244c #323468 #564878'), water: pal('#0c1228 #141e3c #202e54 #384a74'), stone: pal('#282632 #3e3a48 #5a5464 #7a7280'), lamp: 'globe' },
    Station: { key: hx('#ffd484'), wall: pal('#1a1c24 #282c38 #3a404e #525a6a'), iron: pal('#14161e #242834 #3c4252'), ground: pal('#222026 #323038 #46444e'), lamp: 'clock' },
    Park: { key: hx('#ffd87a'), sky: pal('#4a7098 #6e94b4 #9cb8cc'), leaf: pal('#5a2610 #984618 #d27a24 #f0b248'), ground: pal('#3c2e22 #584432 #785e44'), lamp: 'autumn' },
  };
  const AC_NOTE = hx('#fff0c8');

  // Legendary Accordion palettes
  const AC_VECTOR = {
    'Ion Cyan': { void: pal('#050714 #090e22 #101a36 #182a52'), neon: pal('#0e4a78 #188ad0 #3ee4ff #c8faff #f4ffff'), acc: pal('#6e240c #c85216 #ff962e #ffe078'), grid: hx('#1672b4'), key: hx('#36d8ff') },
    'Solar Amber': { void: pal('#090612 #120b20 #201234 #321c4c'), neon: pal('#78340c #cc6818 #ffb832 #ffec98 #fffce4'), acc: pal('#0e4668 #1c86b8 #3ce4ff #ccfaff'), grid: hx('#b45c18'), key: hx('#ffae2e') },
    'Pulse Magenta': { void: pal('#080514 #120924 #1f103c #32185a'), neon: pal('#6e1252 #be248a #ff4ec8 #ffc4f0 #fff0fc'), acc: pal('#0e4c6a #1c92c4 #42eaff #d2fcff'), grid: hx('#a42082'), key: hx('#ff4ec8') },
  };
  const AC_BISMUTH = {
    'Peacock Oxide': { base: pal('#0c0b18 #18172c #2c2b48 #525278'), ox: pal('#f6d458 #f06088 #b842d8 #3a7eff #28d8c8 #8cf8e8'), spec: hx('#fff8e8'), rim: hx('#e8f6ff') },
    'Solar Titanium': { base: pal('#100c18 #20182e #362a4c #62507c'), ox: pal('#ffe87c #ff963c #ec4a64 #9c4ee8 #44a8f8 #d4f4ff'), spec: hx('#fffbe6'), rim: hx('#ffe6c4') },
    'Prism Cobalt': { base: pal('#090e1c #141e34 #243656 #4a6690'), ox: pal('#44f2e0 #3c9cff #8e58f4 #ec5cc4 #ffc854 #fff2b0'), spec: hx('#f0faff'), rim: hx('#d8f4ff') },
  };
  const AC_NOVA = {
    'Carina Gold': { void: pal('#050514 #0a0920 #141132 #221c4a'), mag: pal('#5c1242 #a82470 #ec4ca2 #ff98cc #ffe6f4'), gold: pal('#70360a #c46e18 #ffb838 #ffea88 #fffbe0'), teal: pal('#0c4452 #168296 #34d8dc #98fcf6') },
    'Crab Pulsar': { void: pal('#040714 #080f24 #101c3a #1a2e54'), mag: pal('#5e1244 #b4267c #f454b2 #ffa4da #ffeaf6'), gold: pal('#6c380a #c4741a #ffc03c #ffec92 #fffce4'), teal: pal('#0a4864 #1892ba #44ecff #c4fdff') },
    'Veil Magenta': { void: pal('#090414 #140924 #24103c #381858'), mag: pal('#741046 #cc2474 #ff5aa4 #ffaad0 #ffecf4'), gold: pal('#6e340a #c26c16 #ffb236 #ffe686 #fffbe0'), teal: pal('#0c4a58 #1a92a4 #3ce6e8 #aefcf8') },
  };

  // Helper: nested stepped iridescent bismuth hopper crystal box (sculpted metallic recess + bright oxide ridges)
  function acBismuthBox(g, x, y, w, h, steps, ox, darkC, specC, phase = 0, bgMode = false) {
    for (let s = 0; s < steps; s++) {
      const bx = x + s * 2, by = y + s * 2, bw = w - s * 4, bh = h - s * 4;
      if (bw < 2 || bh < 2) break;
      const oc = ox[(s + phase) % ox.length];
      rect(g, bx, by, bw, bh, bgMode ? X.mixPk(oc, darkC, 0.42) : oc);
      rect(g, bx, by, bw, 1, s === 0 ? (bgMode ? ox[(s + phase) % ox.length] : specC) : oc);
      rect(g, bx, by, 1, bh, s === 0 ? (bgMode ? ox[(s + phase) % ox.length] : specC) : oc);
      rect(g, bx, by + bh - 1, bw, 1, darkC);
      rect(g, bx + bw - 1, by, 1, bh, darkC);
    }
  }

  add({
    name: 'Accordion', countTraits: ["Place","Tune","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Drag left/right to squeeze the bellows and up/down to play the keys; tap for a note flourish.',
    recipe: 'An accordion player close up from the waist up, in a café corner, on a sunny square with bunting, beside a lantern-lit canal bridge, at a train platform, in an autumn park or down a brick lane. Drag horizontally to pull or squeeze the bellows and vertically to walk the keys; tap for a burst of musical notes. Rare Legendary editions transform the scene into a Tron-lit Vector Bellows horizon, an iridescent Bismuth Chord crystal alloy, or a cosmic Supernova Waltz filament cloud.',
    make(R, U, g) {
      const n = g.n;
      const leg = legOf(g, 'Accordion', ['Vector Bellows', 'Bismuth Chord', 'Supernova Waltz']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always identical sequence regardless of leg)
      const seed = (R() * 2147483647) | 0;
      const setK = choose(g, R, 'Café', [['Café', 20], ['Square', 20], ['Canal', 20], ['Street', 16], ['Station', 14], ['Park', 10]]);
      const bodyK = choose(g, R, 'Red', [['Red', 24], ['Black', 16], ['Green', 15], ['Blue', 15], ['Pearl', 14], ['Iridescent', 8], ['Mahogany', 8]]);
      const hatK = choose(g, R, 'Beret', [['Beret', 36], ['Cap', 24], ['Fedora', 18], ['None', 22]]);
      const jacketK = choose(g, R, 'Navy', [['Navy', 26], ['Brown', 26], ['Olive', 24], ['Plum', bodyK === 'Red' ? 10 : 24]]);
      const tuneK = choose(g, R, 'Waltz', [['Waltz', 38], ['Polka', 26], ['Slow air', 18], ['Tango', 18]]);
      const weatherK = choose(g, R, 'Clear', [['Clear', 48], ['Breeze', 20], ['Rain', 15], ['Snow', 10], ['Fireflies', 7]]);
      const skin = SKINS[pickI(g, R, 0, SKINS.length)];
      const hairK = choose(g, R, 'Grey', [['Grey', 35], ['Brown', 25], ['Black', 25], ['Ginger', 15]]);
      const night = setK === 'Street' && (g.home ? false : R() < 0.65);
      const tache = g.home || R() < 0.5, stripes = g.home || R() < 0.55;
      const ox = g.home ? 0 : Math.round((R() - 0.5) * 4);
      const scarf = !g.home && R() < 0.35;
      const ST = AC_SETS[setK], BD = AC_BODIES[bodyK], HT = AC_HATS[hatK], JK = AC_JACKETS[jacketK], HR = HAIRS[hairK];

      // Legendary rolls
      let lg = null, rf = { tier: 0, label: 'None', R: null }, acComp = 'None', acTrim = 'Classic';
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          const gridK = wpick(LR, [['Ion Cyan', 36], ['Solar Amber', 32], ['Pulse Magenta', 32]]);
          const horK = wpick(LR, [['Laser Peaks', 36], ['Data Spires', 32], ['Orbital Ring', 32]]);
          const trailK = wpick(LR, [['Light Arcs', 36], ['Wave Horizon', 32], ['Circuit Bus', 32]]);
          lg = { gridK, horK, trailK, P: AC_VECTOR[gridK], seed: (LR() * 1e9) | 0 };
          T(g, 'Grid', gridK); T(g, 'Horizon', horK); T(g, 'Trail', trailK); T(g, 'Tune', tuneK);
        } else if (leg.id === 1) {
          const oxK = wpick(LR, [['Peacock Oxide', 36], ['Solar Titanium', 32], ['Prism Cobalt', 32]]);
          const crysK = wpick(LR, [['Hopper Terrace', 36], ['Monolith Steps', 32], ['Lattice Vault', 32]]);
          const finK = wpick(LR, [['Mirror Chrome', 36], ['Anodized Gleam', 32], ['Molten Edge', 32]]);
          lg = { oxK, crysK, finK, P: AC_BISMUTH[oxK], seed: (LR() * 1e9) | 0 };
          T(g, 'Oxide', oxK); T(g, 'Crystal', crysK); T(g, 'Finish', finK); T(g, 'Tune', tuneK);
        } else {
          const remK = wpick(LR, [['Carina Gold', 36], ['Crab Pulsar', 32], ['Veil Magenta', 32]]);
          const cosK = wpick(LR, [['Shock Ring', 36], ['Pulsar Jets', 32], ['Spiral Filaments', 32]]);
          const driftK = wpick(LR, [['Solar Flares', 36], ['Comet Motes', 32], ['Stardust Veil', 32]]);
          lg = { remK, cosK, driftK, P: AC_NOVA[remK], seed: (LR() * 1e9) | 0 };
          T(g, 'Remnant', remK); T(g, 'Cosmos', cosK); T(g, 'Drift', driftK); T(g, 'Tune', tuneK);
        }
      } else {
        rf = rareOf(g, 'Accordion', 'Golden Notes', 'Dancing Mouse');
        const E = extraOf(g, 'Accordion');
        acComp = g.home ? 'None' : wpick(E, [['None', 24], ['Coin Case', 22], ['Street Pigeon', 20], ['Red Balloon', 18], ['Flower Cart', 16]]);
        acTrim = g.home ? 'Classic' : wpick(E, [['Classic', 24], ['Gold Diamond', 22], ['Ruby Stripe', 20], ['Silver Filigree', 18], ['Floral Paint', 16]]);
        const placeLbl = setK === 'Street' ? (night ? 'Lane at Night' : 'Brick Lane') : setK === 'Square' ? 'Sunny Square' : setK === 'Canal' ? 'Canal Bridge' : setK === 'Station' ? 'Train Platform' : setK === 'Park' ? 'Autumn Park' : 'Café';
        T(g, 'Place', placeLbl); T(g, 'Accordion', bodyK); T(g, 'Weather', weatherK); T(g, 'Tune', tuneK);
        T(g, 'Companion', acComp); T(g, 'Bellows Trim', acTrim); T(g, 'Rare Find', rf.label);
      }

      // Melody & breath loop
      const beat = tuneK === 'Polka' ? 60 / 132 : tuneK === 'Slow air' ? 60 / 76 : tuneK === 'Tango' ? 60 / 120 : 60 / 108;
      const per = tuneK === 'Waltz' ? 3 : 2;
      const MEL = [];
      let at = 0, p = 4;
      for (let k = 0; k < 24; k++) {
        const dur = (K.hash(k, 1, seed) < 0.3 ? 2 : 1) * (tuneK === 'Slow air' ? 1 : K.hash(k, 2, seed) < 0.4 ? 0.5 : 1);
        p = clamp(p + Math.round((K.hash(k, 3, seed) - 0.5) * 4), 0, 7);
        MEL.push({ at, dur, p, side: k & 1 ? 1 : -1, kind: K.hash(k, 4, seed) < 0.3 ? 1 : 0 }); at += dur;
      }
      const loopB = Math.ceil(at / per) * per, LOOP = loopB * beat, BREATH = per * 4 * beat;
      const SW = night ? { wall: pal('#0a0814 #110e1e #18142a #221c36'), mortar: hx('#07060e'), ground: pal('#09080f #100e18 #18152a #221e34') } : ST;
      const cx = 25 + (leg ? 0 : ox), L = K.layer(n);
      const userNotes = []; // { t, x, y, side, kind, keyIdx }
      let lastTapT = -9, tapSeq = 0, dragT = -9, dragBreath = 0.5, dragKey = 3, lastEmitT = -9;
      let BG = null;
      const INK = hx('#0a0810'), FOOT = 44;

      // Precompute legendary Accordion static backdrops in make() so per-frame stays ultra-fast (< 0.5ms)
      if (leg) {
        BG = new Uint32Array(n * n); const bg = { n, d: BG };
        if (leg.id === 0) {
          const VP = lg.P, HY = 28;
          for (let y = 0; y < n; y++) {
            const c = y < HY ? VP.void[y < 10 ? 0 : y < 20 ? 1 : y < 25 ? 2 : 3] : VP.void[0];
            rect(bg, 0, y, n, 1, c);
          }
          for (let k = 0; k < 16; k++) {
            const sx = (K.hash(k, 1, lg.seed) * n) | 0, sy = (K.hash(k, 2, lg.seed) * 18) | 0;
            put(bg, sx, sy, (k % 3 === 0) ? VP.neon[3] : VP.neon[1]);
          }
          if (lg.horK === 'Laser Peaks') {
            K.ell(bg, cx, 19, 12, 12, (x, y, nx, ny) => {
              if (y >= HY || (y > 17 && (y % 3 === 0))) return 0;
              return ny < -0.35 ? VP.acc[3] : ny < 0.2 ? VP.acc[2] : VP.acc[1];
            });
            for (let x = 0; x < n; x++) {
              const ph = HY - 2 - Math.round(Math.abs(((x + 5) % 18) - 9) * 1.15 + Math.abs(((x * 2 + 3) % 12) - 6) * 0.45);
              for (let y = ph + 1; y < HY; y++) put(bg, x, y, ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) ? VP.neon[0] : VP.void[0]);
              put(bg, x, ph, VP.neon[2]);
            }
          } else if (lg.horK === 'Data Spires') {
            const towers = [[1, 9, 6], [8, 14, 5], [14, 18, 5], [32, 17, 5], [38, 12, 5], [44, 7, 5]];
            for (const [tx, ty, tw] of towers) {
              rect(bg, tx, ty, tw, HY - ty, VP.void[1]);
              rect(bg, tx, ty, tw, 1, VP.neon[2]);
              rect(bg, tx, ty, 1, HY - ty, VP.neon[1]);
              rect(bg, tx + tw - 1, ty, 1, HY - ty, VP.neon[1]);
              for (let y = ty + 3; y < HY - 1; y += 3) rect(bg, tx + 2, y, tw - 4, 1, (y % 6 === 0) ? VP.acc[2] : VP.neon[2]);
            }
            pool(bg, cx, HY - 4, 18, 10, VP.key, 0.24, 3);
          } else {
            K.ell(bg, cx, 18, 22, 10, (x, y, nx, ny) => {
              const d2 = nx * nx + ny * ny;
              if (d2 > 0.78 && d2 < 0.98) return d2 > 0.9 ? VP.neon[3] : VP.neon[2];
              return 0;
            });
            K.ell(bg, cx, 18, 15, 6.5, (x, y, nx, ny) => (Math.abs(nx * nx + ny * ny - 0.9) < 0.14 ? VP.acc[2] : 0));
            pool(bg, cx, 18, 16, 9, VP.key, 0.22, 3);
          }
          pool(bg, cx, HY, 28, 5, VP.key, 0.28, 3);
          rect(bg, 0, HY, n, 1, VP.neon[3]);
          rect(bg, 0, HY - 1, n, 1, VP.neon[1]);
          for (let k = -6; k <= 6; k++) line(bg, cx + k * 4, HY + 1, cx + k * 14, n - 1, VP.grid);
        } else if (leg.id === 1) {
          const BP = lg.P;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const g2 = (x % 10 === 0 || y % 10 === 0) ? BP.base[0] : BP.base[1 + (y < 24 ? 1 : 0)];
            bg.d[y * n + x] = g2;
          }
          if (lg.crysK === 'Hopper Terrace') {
            acBismuthBox(bg, 1, 1, 18, 18, 4, BP.ox, BP.base[0], BP.spec, 0, true);
            acBismuthBox(bg, 31, 1, 18, 18, 4, BP.ox, BP.base[0], BP.spec, 2, true);
            acBismuthBox(bg, 1, 31, 16, 18, 4, BP.ox, BP.base[0], BP.spec, 3, true);
            acBismuthBox(bg, 33, 31, 16, 18, 4, BP.ox, BP.base[0], BP.spec, 1, true);
            acBismuthBox(bg, 15, 3, 20, 12, 3, BP.ox, BP.base[0], BP.spec, 4, true);
          } else if (lg.crysK === 'Monolith Steps') {
            const cols = [[1, 4, 10, 44, 0], [10, 10, 10, 38, 2], [30, 10, 10, 38, 4], [39, 4, 10, 44, 1]];
            for (const [cx2, cy2, cw, ch, ph] of cols) acBismuthBox(bg, cx2, cy2, cw, ch, 3, BP.ox, BP.base[0], BP.spec, ph, true);
            acBismuthBox(bg, 16, 1, 18, 14, 3, BP.ox, BP.base[0], BP.spec, 3, true);
          } else {
            acBismuthBox(bg, 2, 2, 46, 46, 5, BP.ox, BP.base[0], BP.spec, 0, true);
            rect(bg, 12, 10, 26, 32, BP.base[1]);
            rect(bg, 12, 10, 26, 1, BP.spec); rect(bg, 12, 10, 1, 32, BP.spec);
            rect(bg, 12, 41, 26, 1, BP.base[0]); rect(bg, 37, 10, 1, 32, BP.base[0]);
          }
          pool(bg, 14, 12, 24, 22, BP.spec, 0.16, 3);
        } else {
          const NP = lg.P;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = (x - 25) / 25, dy = (y - 23) / 25, r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
            let c = NP.void[0];
            const w1 = Math.sin(ang * 3 + r * 7.5 + Math.sin(dx * 3) * 1.4);
            const w2 = Math.cos(ang * 2 - r * 6.2 + dy * 3.2);
            const w3 = Math.sin(dx * 5.2 - dy * 4.6 + r * 4);
            if (r < 1.15) {
              if (w1 > 0.72 && r > 0.25) c = (w1 > 0.88) ? NP.mag[3] : NP.mag[1];
              else if (w2 > 0.7 && r > 0.3) c = (w2 > 0.87) ? NP.teal[2] : NP.teal[0];
              else if (w3 > 0.78 && r < 0.88) c = (w3 > 0.9) ? NP.gold[2] : NP.gold[0];
              else if (r < 0.75) c = NP.void[1];
            }
            bg.d[y * n + x] = c;
          }
          if (lg.cosK === 'Shock Ring') {
            K.ell(bg, 25, 22, 21, 19, (x, y, nx, ny) => {
              const r2 = nx * nx + ny * ny;
              if (r2 > 0.82 && r2 < 0.98) return ((x + y) % 3 === 0) ? NP.gold[3] : NP.mag[2];
              if (r2 > 0.72 && r2 <= 0.82 && ((x * 3 + y) % 5 === 0)) return NP.teal[2];
              return 0;
            });
            pool(bg, 25, 22, 16, 15, NP.gold[2], 0.22, 3);
          } else if (lg.cosK === 'Pulsar Jets') {
            for (let s = -24; s <= 24; s++) {
              const jx = Math.round(25 + s), jy = Math.round(22 - s * 0.72);
              const w = Math.abs(s) < 10 ? 2 : 1;
              rect(bg, jx - w, jy, w * 2 + 1, 1, Math.abs(s) < 8 ? NP.gold[3] : NP.teal[2]);
              put(bg, jx, jy, NP.gold[4]);
            }
            pool(bg, 25, 22, 14, 14, NP.teal[2], 0.24, 3);
          } else {
            for (let k = 0; k < 90; k++) {
              const a = k * 0.14, r = 4 + k * 0.24;
              const sx1 = Math.round(25 + Math.cos(a) * r), sy1 = Math.round(22 + Math.sin(a) * r * 0.82);
              const sx2 = Math.round(25 + Math.cos(a + Math.PI) * r), sy2 = Math.round(22 + Math.sin(a + Math.PI) * r * 0.82);
              put(bg, sx1, sy1, (k % 3 === 0) ? NP.gold[3] : NP.mag[2]);
              put(bg, sx2, sy2, (k % 3 === 0) ? NP.teal[3] : NP.teal[1]);
            }
            pool(bg, 25, 22, 18, 16, NP.mag[2], 0.22, 3);
          }
          for (let k = 0; k < 34; k++) {
            const sx = (K.hash(k, 1, lg.seed) * n) | 0, sy = (K.hash(k, 2, lg.seed) * n) | 0;
            const sc = (k % 5 === 0) ? NP.gold[4] : (k % 3 === 0) ? NP.teal[3] : NP.mag[4];
            put(bg, sx, sy, sc);
            if (k < 4) { put(bg, sx - 1, sy, NP.gold[2]); put(bg, sx + 1, sy, NP.gold[2]); put(bg, sx, sy - 1, NP.gold[2]); put(bg, sx, sy + 1, NP.gold[2]); }
          }
        }
      }

      return (t) => {
        // ---- Interactive input: tap for flourish/arpeggio; drag to squeeze bellows & walk keys!
        for (const tp of g.input.taps()) {
          lastTapT = t;
          const px = tp.x * n, py = tp.y * n;
          const kIdx = clamp(Math.floor((py - 19) / 3), 0, 7);
          for (let k = 0; k < 4; k++) {
            userNotes.push({ t: t + k * 0.12, x: px + (k - 1.5) * 2.5, y: py, side: (k & 1) ? 1 : -1, kind: (k + tapSeq) % 3 === 0 ? 1 : 0, keyIdx: (kIdx + k) % 8 });
          }
          tapSeq++;
          if (userNotes.length > 24) userNotes.splice(0, userNotes.length - 24);
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          dragT = t;
          dragBreath = clamp((g.input.x - 0.15) / 0.7, 0, 1);
          dragKey = clamp(Math.floor((g.input.y * n - 19) / 3), 0, 7);
          if (t - lastEmitT >= 0.18) {
            lastEmitT = t;
            userNotes.push({ t, x: g.input.x * n, y: Math.min(22, g.input.y * n), side: (tapSeq & 1) ? 1 : -1, kind: (tapSeq % 3 === 0) ? 1 : 0, keyIdx: dragKey });
            tapSeq++;
            if (userNotes.length > 24) userNotes.shift();
          }
        }

        const d = g.d, tb = (t % LOOP) / beat;
        const tapA = t - lastTapT;
        const flo = (tapA >= 0 && tapA < 1.2) ? Math.sin(Math.PI * tapA / 1.2) : 0;
        let cur = MEL[0];
        for (const m of MEL) if (m.at <= tb) cur = m;
        const inNote = tb - cur.at;
        const manual = (t - dragT) < 0.35;
        const breath = manual ? clamp(dragBreath + flo * 0.25, 0, 1.15) : (0.5 - 0.5 * Math.cos((t % BREATH) / BREATH * Math.PI * 2) + flo * 0.55);
        const sway = manual ? Math.round((dragBreath - 0.5) * 2.4) : Math.round(Math.sin((t % BREATH) / BREATH * Math.PI * 2) * 0.9);
        const activeKey = manual ? dragKey : (inNote < cur.dur * 0.85 ? cur.p : -1);

        // =========================================================================
        // LEGENDARY 0: VECTOR BELLOWS (Tron-like — Cyber-Grid Horizon)
        // =========================================================================
        if (leg && leg.id === 0) {
          const VP = lg.P, HY = 28;
          d.set(BG);

          // Scrolling perspective horizontal wireframe floor lines!
          const sc = (t * 2.4) % 1;
          for (let r = 0; r < 5; r++) {
            const fy = HY + 1 + Math.floor(Math.pow((r + sc) / 5, 1.55) * (n - HY - 1));
            if (fy < n) rect(g, 0, fy, n, 1, r >= 3 ? VP.neon[2] : VP.grid);
          }

          // Distinct dynamic Trail effects!
          if (lg.trailK === 'Light Arcs') {
            // Racing light-cycle ribbons on left & right of horizon floor
            const lx = Math.round((t * 22) % (n + 14)) - 7;
            rect(g, Math.max(0, lx - 6), HY + 3, 7, 1, VP.acc[2]); put(g, Math.min(n - 1, Math.max(0, lx)), HY + 3, VP.neon[4]);
            const rx = n - 1 - Math.round(((t * 18 + 15) % (n + 14)) - 7);
            rect(g, Math.max(0, rx), HY + 7, 8, 1, VP.neon[3]); put(g, Math.min(n - 1, Math.max(0, rx)), HY + 7, VP.neon[4]);
          } else if (lg.trailK === 'Wave Horizon') {
            // Live electric oscilloscope riding the horizon synced to bellows breath!
            const amp = 1.5 + breath * 4.5 + flo * 2.5;
            for (let x = 0; x < n; x++) {
              const wy = Math.round(HY - 1 + Math.sin(x * 0.42 - t * 9) * amp * Math.sin(Math.PI * x / n));
              put(g, x, wy, VP.acc[3]);
              put(g, x, wy + 1, VP.neon[2]);
            }
          } else {
            // Glowing 45-degree PCB circuit bus traces lighting up in the void sky!
            const pulse = Math.floor(t * 7) % 14;
            for (const side of [-1, 1]) {
              const x0 = cx + side * 12, x1 = cx + side * 22;
              line(g, x0, 6, x1, 6, VP.neon[1]); line(g, x1, 6, x1, 14, VP.neon[1]);
              line(g, x0 + side * 2, 11, x1 - side * 2, 11, VP.neon[1]);
              const px2 = cx + side * (12 + Math.min(10, pulse));
              put(g, px2, 6, VP.neon[4]); put(g, px2, 11, VP.acc[3]);
            }
          }
          if (flo > 0.1 || manual) pool(g, cx, HY, 22, 7, VP.key, 0.25, 3);

          // Razor-lit Tron Silhouette Musician (obsidian void body + neon circuit trim & visor!)
          const hxc = cx + sway, hyc = 9;
          for (let y = 15; y < n; y++) {
            const hw = y < 18 ? 8 + (y - 15) * 1.2 : 11.5;
            for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
              const nx = (x + 0.5 - cx) / hw;
              let c = VP.void[1];
              if (y === 16 && Math.abs(nx) < 0.75) c = VP.neon[2]; // glowing Tron collarbone bar
              else if (Math.abs(x - cx) === 4 && y < 22) c = VP.acc[2]; // chest circuit stripes
              else if (Math.abs(nx) > 0.8) c = VP.neon[1];
              put(L, x, y, c);
            }
          }
          K.ell(L, hxc + 0.5, hyc, 4.3, 4.5, (x, y, nx, ny) => (ny < -0.5 ? VP.neon[2] : VP.void[1]));
          // Razor neon Tron helmet visor
          rect(L, hxc - 3, hyc, 7, 2, VP.neon[3]);
          rect(L, hxc - 2, hyc, 5, 1, VP.neon[4]);
          commitBox(g, L, VP.neon[2], cx - 14, 2, cx + 14, n - 1);

          // Hard-Light Wireframe Accordion (luminous laser-pleat bellows + glowing synth keys!)
          const ty0 = 18, ty1 = 41, kx0 = cx - 17, tx0 = cx - 14, tx1 = cx - 7;
          const bw = Math.round(8 + 9 * breath), xb = tx1 + bw;
          pool(g, tx1 + bw * 0.5, 30, 8 + bw * 0.45, 10, VP.key, 0.28 + breath * 0.14, 2);
          const keyRow = k => ty0 + 1 + k * 3;
          for (let k = 0; k < 8; k++) {
            const y = keyRow(k), pr = k === activeKey;
            rect(L, kx0, y, 3, 2, pr ? VP.neon[4] : VP.acc[2]);
            rect(L, kx0, y + 2, 3, 1, VP.void[0]);
          }
          // Obsidian treble housing with neon laser grille
          rect(L, tx0, ty0, tx1 - tx0, ty1 - ty0 + 1, VP.void[1]);
          rect(L, tx0, ty0, tx1 - tx0, 1, VP.neon[3]); rect(L, tx0, ty1, tx1 - tx0, 1, VP.neon[3]);
          for (let y = ty0 + 3; y < ty0 + 12; y += 2) rect(L, tx0 + 1, y, tx1 - tx0 - 2, 1, VP.neon[3]);
          // Glowing hard-light wireframe bellows pleats (crisp obsidian troughs + razor neon crests!)
          for (let i = 0; i < 6; i++) {
            const a = Math.round(tx1 + i * bw / 6), b = Math.round(tx1 + (i + 1) * bw / 6);
            for (let x = a; x < b; x++) {
              const q = x - a;
              const col = q === 0 ? VP.neon[4] : q === 1 ? VP.neon[1] : VP.void[0];
              rect(L, x, ty0 + 2, 1, ty1 - ty0 - 3, col);
              put(L, x, ty0 + 1, q === 0 ? VP.acc[3] : VP.neon[2]);
              put(L, x, ty1 - 1, q === 0 ? VP.acc[3] : VP.neon[2]);
            }
          }
          // Bass pad matrix with pulsing neon triggers
          rect(L, xb, ty0, 7, ty1 - ty0 + 1, VP.void[1]);
          rect(L, xb, ty0, 7, 1, VP.neon[3]); rect(L, xb, ty1, 7, 1, VP.neon[3]);
          for (let r = 0; r < 6; r++) for (let col = 0; col < 2; col++) {
            const lit = ((r + Math.floor(t * 4)) % 6) === 0;
            put(L, xb + 2 + col * 3, ty0 + 3 + r * 3, lit ? VP.neon[4] : VP.acc[2]);
          }
          commitBox(g, L, VP.neon[2], kx0 - 1, ty0 - 1, xb + 8, ty1 + 1);

          // Razor-lit Tron Light-Suit Arms
          const hyK = clamp(keyRow(activeKey >= 0 ? activeKey : cur.p) - 1, ty0 + 1, ty1 - 6);
          K.thick(L, cx - 10, 17, cx - 18, 29, 3, VP.void[2]); K.thick(L, cx - 18, 29, kx0 - 1, hyK + 2, 3, VP.void[2]);
          line(L, cx - 10, 17, cx - 18, 29, VP.neon[2]); line(L, cx - 18, 29, kx0 - 1, hyK + 2, VP.neon[3]);
          rect(L, kx0 - 2, hyK, 3, 4, VP.neon[4]);
          commitBox(g, L, VP.void[0], 0, 12, cx - 6, ty1 + 2);
          const lel = (cx + 10 + xb + 6) / 2 + 2;
          K.thick(L, cx + 10, 17, lel, 24, 3, VP.void[2]); K.thick(L, lel, 24, xb + 6, 27, 3, VP.void[2]);
          line(L, cx + 10, 17, lel, 24, VP.neon[2]); line(L, lel, 24, xb + 6, 27, VP.neon[3]);
          rect(L, xb + 4, 25, 3, 4, VP.neon[4]);
          commitBox(g, L, VP.void[0], cx + 6, 12, n - 1, ty1);

          // Crisp glowing vector notes!
          for (let rep = -1; rep <= 0; rep++) for (const m of MEL) {
            const st = (Math.floor(t / LOOP) + rep) * LOOP + m.at * beat, a = t - st;
            if (a >= 0 && a < 2.4 && m.dur >= 1) {
              const x = cx + m.side * (9 + a * 4) + Math.sin(a * 4 + m.p) * 1.4, y = 16 - a * 6;
              if (y > 0) { noteAt(L, m.kind, x, y, (m.p & 1) ? VP.neon[4] : VP.acc[3]); commitBox(g, L, VP.void[0], x - 2, y - 2, x + 8, y + 8); }
            }
          }
          for (const un of userNotes) {
            const a = t - un.t; if (a < 0 || a > 2.2) continue;
            const x = un.x + un.side * a * 4, y = un.y - a * 7;
            if (y > 0) { noteAt(L, un.kind, x, y, VP.neon[4]); commitBox(g, L, VP.neon[1], x - 2, y - 2, x + 8, y + 8); }
          }
          return;
        }

        // =========================================================================
        // LEGENDARY 1: BISMUTH CHORD (Metal — Iridescent Bismuth Alloy)
        // =========================================================================
        if (leg && leg.id === 1) {
          const BP = lg.P, inkC = BP.base[0];
          d.set(BG);

          // Animated metallic luster sheen depending on Finish trait!
          const oxShift = lg.finK === 'Anodized Gleam' ? Math.floor(t * 2.5 + breath * 3) : Math.floor(breath * 2);
          if (lg.finK === 'Mirror Chrome') {
            // Sweeping razor-white specular gleam band gliding across the crystal facets!
            const gx = Math.round(((t * 16) % 70) - 10);
            for (let y = 0; y < n; y++) {
              const xx = gx + (y >> 1);
              if (xx >= 0 && xx < n && d[y * n + xx] !== BP.base[0]) addAt(g, xx, y, BP.spec, 0.35);
            }
          } else if (lg.finK === 'Molten Edge') {
            // Twinkling gilded metallic glints on crystal corners!
            for (let k = 0; k < 8; k++) {
              if (Math.sin(t * 5 + k * 1.9) > 0.35) {
                const sx = 3 + ((k * 13) % 44), sy = 3 + ((k * 11) % 42);
                put(g, sx, sy, BP.spec); put(g, sx - 1, sy, BP.ox[0]); put(g, sx + 1, sy, BP.ox[0]);
              }
            }
          }

          // Sculpted Metallic Bismuth Musician (faceted alloy armor + stepped crystal crown!)
          const hxc = cx + sway, hyc = 9;
          for (let y = 15; y < n; y++) {
            const hw = y < 18 ? 8 + (y - 15) * 1.2 : 11.5;
            for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
              const nx = (x + 0.5 - cx) / hw;
              const step = Math.floor(Math.abs(nx) * 4);
              let c = nx < -0.78 ? BP.spec : nx < -0.2 ? BP.ox[(step + oxShift) % 6] : nx > 0.65 ? BP.base[1] : BP.base[2 + (step & 1)];
              if (y === 15 && nx < 0.4) c = BP.spec; // blinding top shoulder chrome bevel
              put(L, x, y, c);
            }
          }
          // Sculpted chamfered metallic head + mirror visor + stepped bismuth crown
          K.ell(L, hxc + 0.5, hyc, 4.4, 4.4, (x, y, nx, ny) => (nx < -0.5 ? BP.spec : nx < 0.2 ? BP.ox[(1 + oxShift) % 6] : BP.base[2]));
          rect(L, hxc - 2, hyc - 1, 5, 2, BP.spec); // mirror visor
          // Stepped bismuth crystal crest on crown
          rect(L, hxc - 4, hyc - 5, 9, 2, BP.ox[(0 + oxShift) % 6]);
          rect(L, hxc - 4, hyc - 5, 9, 1, BP.spec);
          rect(L, hxc - 2, hyc - 7, 5, 2, BP.ox[(3 + oxShift) % 6]);
          rect(L, hxc - 2, hyc - 7, 5, 1, BP.spec);
          commitBox(g, L, inkC, cx - 14, 0, cx + 14, n - 1);

          // Iridescent Bismuth-Alloy Accordion (stepped metallic oxide hopper bellows!)
          const ty0 = 18, ty1 = 41, kx0 = cx - 17, tx0 = cx - 14, tx1 = cx - 7;
          const bw = Math.round(8 + 9 * breath), xb = tx1 + bw;
          const keyRow = k => ty0 + 1 + k * 3;
          for (let k = 0; k < 8; k++) {
            const y = keyRow(k), pr = k === activeKey;
            rect(L, kx0, y, 3, 2, pr ? BP.spec : BP.ox[(k + oxShift) % 6]);
            put(L, kx0, y, BP.spec);
            rect(L, kx0, y + 2, 3, 1, inkC);
          }
          // Stepped bismuth treble housing
          acBismuthBox(L, tx0, ty0, tx1 - tx0, ty1 - ty0 + 1, 2, BP.ox, inkC, BP.spec, oxShift);
          for (let y = ty0 + 3; y < ty0 + 11; y += 2) rect(L, tx0 + 2, y, tx1 - tx0 - 4, 1, BP.spec);
          // Stepped metallic rainbow-oxide bellows pleats with razor chrome crests!
          for (let i = 0; i < 6; i++) {
            const a = Math.round(tx1 + i * bw / 6), b = Math.round(tx1 + (i + 1) * bw / 6);
            const oc = BP.ox[(i + oxShift) % 6];
            for (let x = a; x < b; x++) {
              const q = x - a;
              const col = q === 0 ? BP.spec : q === b - a - 1 ? BP.base[1] : oc;
              rect(L, x, ty0 + 2, 1, ty1 - ty0 - 3, col);
              put(L, x, ty0 + 1, q === 0 ? BP.spec : BP.ox[(i + 2 + oxShift) % 6]);
              put(L, x, ty1 - 1, q === 0 ? BP.spec : BP.base[0]);
            }
          }
          // Stepped bismuth bass housing + gleaming ingot buttons
          acBismuthBox(L, xb, ty0, 7, ty1 - ty0 + 1, 2, BP.ox, inkC, BP.spec, (oxShift + 3) % 6);
          for (let r = 0; r < 6; r++) for (let col = 0; col < 2; col++) put(L, xb + 2 + col * 3, ty0 + 3 + r * 3, BP.spec);
          commitBox(g, L, inkC, kx0 - 1, ty0 - 1, xb + 8, ty1 + 1);

          // Faceted Metallic Arms
          const hyK = clamp(keyRow(activeKey >= 0 ? activeKey : cur.p) - 1, ty0 + 1, ty1 - 6);
          K.thick(L, cx - 10, 17, cx - 18, 29, 3, BP.ox[(2 + oxShift) % 6]); K.thick(L, cx - 18, 29, kx0 - 1, hyK + 2, 3, BP.base[3]);
          line(L, cx - 10, 17, cx - 18, 29, BP.spec);
          rect(L, kx0 - 2, hyK, 3, 4, BP.spec);
          commitBox(g, L, inkC, 0, 12, cx - 6, ty1 + 2);
          const lel = (cx + 10 + xb + 6) / 2 + 2;
          K.thick(L, cx + 10, 17, lel, 24, 3, BP.ox[(4 + oxShift) % 6]); K.thick(L, lel, 24, xb + 6, 27, 3, BP.base[3]);
          line(L, cx + 10, 17, lel, 24, BP.rim);
          rect(L, xb + 4, 25, 3, 4, BP.spec);
          commitBox(g, L, inkC, cx + 6, 12, n - 1, ty1);

          // Gleaming metallic crystal note shards!
          for (let rep = -1; rep <= 0; rep++) for (const m of MEL) {
            const st = (Math.floor(t / LOOP) + rep) * LOOP + m.at * beat, a = t - st;
            if (a >= 0 && a < 2.2 && m.dur >= 1) {
              const x = cx + m.side * (8 + a * 3.8), y = 16 - a * 6;
              if (y > 0) { noteAt(L, m.kind, x, y, BP.ox[(m.p + oxShift) % 6]); commitBox(g, L, inkC, x - 2, y - 2, x + 8, y + 8); put(g, Math.round(x) + 1, Math.round(y), BP.spec); }
            }
          }
          for (const un of userNotes) {
            const a = t - un.t; if (a < 0 || a > 2.2) continue;
            const x = un.x + un.side * a * 3.6, y = un.y - a * 6.8;
            if (y > 0) { K.blit(L, STAR4, x, y, { '#': BP.spec }); commitBox(g, L, inkC, x - 2, y - 2, x + 7, y + 7); }
          }
          return;
        }

        // =========================================================================
        // LEGENDARY 2: SUPERNOVA WALTZ (Astral/Space — Supernova Filament Cloud)
        // =========================================================================
        if (leg && leg.id === 2) {
          const NP = lg.P, inkC = NP.void[0];
          d.set(BG);

          // Live cosmic Drift effects (Comet Motes / Stardust Veil / Solar Flares)!
          if (lg.driftK === 'Comet Motes') {
            for (let k = 0; k < 3; k++) {
              const ph = (t * 0.55 + k * 0.33) % 1;
              const cx2 = Math.round(ph * 56 - 4), cy2 = Math.round(4 + k * 8 + ph * 14);
              line(g, cx2, cy2, cx2 - 5, cy2 - 2, k === 1 ? NP.teal[2] : NP.gold[2]);
              put(g, cx2, cy2, NP.gold[4]);
            }
          } else if (lg.driftK === 'Stardust Veil') {
            for (let k = 0; k < 10; k++) {
              if (Math.sin(t * 4.5 + k * 1.7) > 0.1) {
                const sx = Math.round(4 + ((k * 11 + t * 3) % 42)), sy = Math.round(4 + ((k * 7) % 36));
                put(g, sx, sy, (k & 1) ? NP.teal[3] : NP.gold[4]);
              }
            }
          }

          // Astral Celestial Musician (star-filled void cloak rim-lit in blazing gold & teal!)
          const hxc = cx + sway, hyc = 9;
          for (let y = 15; y < n; y++) {
            const hw = y < 18 ? 8 + (y - 15) * 1.2 : 11.5;
            for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
              const nx = (x + 0.5 - cx) / hw;
              let c = NP.void[1];
              if (nx < -0.78) c = NP.gold[3];
              else if (nx > 0.78) c = NP.teal[2];
              else if (y === 15) c = NP.gold[4];
              else if (((x * 37 + y * 73 + lg.seed) & 31) === 0) c = (x & 1) ? NP.gold[3] : NP.teal[3];
              put(L, x, y, c);
            }
          }
          // Glowing astral corona arc behind head + cohesive cosmic rim-lit head
          K.ell(L, hxc + 0.5, hyc, 6.2, 6.2, (x, y, nx, ny) => (ny < 0.15 && Math.abs(nx * nx + ny * ny - 0.88) < 0.14 ? NP.gold[3] : 0));
          K.ell(L, hxc + 0.5, hyc, 4.2, 4.4, (x, y, nx, ny) => {
            const r2 = nx * nx + ny * ny;
            if (r2 > 0.62) return nx < 0 ? NP.gold[3] : NP.teal[2];
            return NP.void[1];
          });
          rect(L, hxc - 2, hyc, 5, 1, NP.gold[4]); put(L, hxc, hyc, NP.teal[3]);
          commitBox(g, L, inkC, cx - 14, 2, cx + 14, n - 1);

          // Supernova-Core Accordion: opening the bellows unleashes a blazing plasma filament cloud!
          const ty0 = 18, ty1 = 41, kx0 = cx - 17, tx0 = cx - 14, tx1 = cx - 7;
          const bw = Math.round(8 + 10 * breath), xb = tx1 + bw;
          pool(g, tx1 + bw * 0.5, 30, 9 + bw * 0.5, 11, NP.gold[2], 0.3 + breath * 0.18, 2);
          const keyRow = k => ty0 + 1 + k * 3;
          for (let k = 0; k < 8; k++) {
            const y = keyRow(k), pr = k === activeKey;
            rect(L, kx0, y, 3, 2, pr ? NP.gold[4] : NP.teal[2]);
            rect(L, kx0, y + 2, 3, 1, inkC);
          }
          // Cosmic-alloy treble box with glowing gold/magenta ribs
          rect(L, tx0, ty0, tx1 - tx0, ty1 - ty0 + 1, NP.void[2]);
          rect(L, tx0, ty0, 1, ty1 - ty0 + 1, NP.gold[3]);
          rect(L, tx0 + 1, ty0 + 2, tx1 - tx0 - 2, 9, NP.mag[2]);
          for (let y = ty0 + 3; y < ty0 + 10; y += 2) rect(L, tx0 + 1, y, tx1 - tx0 - 2, 1, NP.gold[4]);
          // Blazing expanding supernova plasma filaments inside crisp pleated bellows!
          const ribStep = Math.max(2, Math.round(bw / 6)), invBw = 1 / Math.max(1, bw), coreR2 = (0.18 + breath * 0.12) * (0.18 + breath * 0.12);
          for (let y = ty0 + 2; y <= ty1 - 2; y++) {
            const v2 = (y - (ty0 + 2)) / (ty1 - ty0 - 4), dv = (v2 - 0.5) * 1.9, dv2 = dv * dv, sv = Math.sin(v2 * 6) * 1.6 - t * 3.8;
            for (let x = tx1; x < xb; x++) {
              const u2 = (x - tx1) * invBw, du = (u2 - 0.5) * 1.7, q = (x - tx1) % ribStep;
              let c;
              if (q === 0) c = (du * du + dv2 < coreR2 * 1.8) ? NP.gold[4] : NP.gold[3];
              else if (q === ribStep - 1 && ribStep >= 3) c = NP.void[1];
              else if (du * du + dv2 < coreR2) c = NP.gold[4];
              else {
                const sw = Math.sin(u2 * 9 + sv);
                c = sw > 0.42 ? NP.mag[3] : sw < -0.35 ? NP.teal[2] : NP.mag[1];
              }
              put(L, x, y, c);
            }
          }
          // Bass cosmic alloy housing + glowing nova buttons
          rect(L, xb, ty0, 7, ty1 - ty0 + 1, NP.void[2]);
          rect(L, xb + 6, ty0, 1, ty1 - ty0 + 1, NP.teal[2]);
          for (let r = 0; r < 6; r++) for (let col = 0; col < 2; col++) put(L, xb + 2 + col * 3, ty0 + 3 + r * 3, (r & 1) ? NP.gold[4] : NP.teal[3]);
          commitBox(g, L, inkC, kx0 - 1, ty0 - 1, xb + 8, ty1 + 1);

          // Solar Flare plasma arcs leaping out of the expanding bellows!
          if (lg.driftK === 'Solar Flares' || breath > 0.65 || flo > 0.15) {
            for (let k = 0; k < 3; k++) {
              const a = t * 3 + k * 2.1;
              const fx = Math.round(tx1 + bw * 0.5 + Math.cos(a) * (bw * 0.5 + 3));
              const fy = Math.round(29 + Math.sin(a) * 11);
              put(g, fx, fy, k === 0 ? NP.gold[4] : k === 1 ? NP.mag[3] : NP.teal[3]);
              put(g, fx + (k === 1 ? -1 : 1), fy - 1, NP.gold[2]);
            }
          }

          // Astral Rim-Lit Arms
          const hyK = clamp(keyRow(activeKey >= 0 ? activeKey : cur.p) - 1, ty0 + 1, ty1 - 6);
          K.thick(L, cx - 10, 17, cx - 18, 29, 3, NP.void[2]); K.thick(L, cx - 18, 29, kx0 - 1, hyK + 2, 3, NP.void[2]);
          line(L, cx - 10, 17, cx - 18, 29, NP.gold[3]); line(L, cx - 18, 29, kx0 - 1, hyK + 2, NP.gold[4]);
          rect(L, kx0 - 2, hyK, 3, 4, NP.gold[4]);
          commitBox(g, L, inkC, 0, 12, cx - 6, ty1 + 2);
          const lel = (cx + 10 + xb + 6) / 2 + 2;
          K.thick(L, cx + 10, 17, lel, 24, 3, NP.void[2]); K.thick(L, lel, 24, xb + 6, 27, 3, NP.void[2]);
          line(L, cx + 10, 17, lel, 24, NP.teal[2]); line(L, lel, 24, xb + 6, 27, NP.teal[3]);
          rect(L, xb + 4, 25, 3, 4, NP.teal[3]);
          commitBox(g, L, inkC, cx + 6, 12, n - 1, ty1);

          // Luminous supernova starburst & plasma notes!
          for (let rep = -1; rep <= 0; rep++) for (const m of MEL) {
            const st = (Math.floor(t / LOOP) + rep) * LOOP + m.at * beat, a = t - st;
            if (a >= 0 && a < 2.4 && m.dur >= 1) {
              const x = cx + m.side * (8 + a * 3.8) + Math.sin(a * 3 + m.p) * 1.4, y = 17 - a * 6;
              if (y > 2) {
                const nc = (m.p % 3 === 0) ? NP.gold[4] : (m.p % 3 === 1) ? NP.mag[4] : NP.teal[3];
                K.blit(L, (m.p & 1) ? STAR4 : NOTE1, x, y, { '#': nc });
                commitBox(g, L, inkC, x - 2, y - 2, x + 7, y + 7);
              }
            }
          }
          for (const un of userNotes) {
            const a = t - un.t; if (a < 0 || a > 2.2) continue;
            const x = un.x + un.side * a * 3.8, y = un.y - a * 6.8;
            if (y > 2) { K.blit(L, STAR4, x, y, { '#': (un.keyIdx & 1) ? NP.gold[4] : NP.teal[3] }); commitBox(g, L, inkC, x - 2, y - 2, x + 7, y + 7); }
          }
          return;
        }

        // =========================================================================
        // STANDARD ACCORDION
        // =========================================================================
        if (!BG) {
          BG = new Uint32Array(n * n); const bg = { n, d: BG }, bd = BG;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c;
            if (setK === 'Street') {
              if (y >= FOOT) { const r = (y - FOOT) / 3 | 0; c = y === FOOT ? SW.ground[3] : (y - FOOT) % 3 === 0 || (x + r * 4) % 8 === 0 ? SW.ground[0] : SW.ground[1 + (r & 1)]; }
              else { const row = (y / 3) | 0, bx = (x + (row & 1) * 3) % 6; c = (y % 3 === 2 || bx === 0) ? SW.mortar : SW.wall[1 + ((K.hash((x + (row & 1) * 3) / 6 | 0, row, 5) * 2) | 0)]; }
            } else if (setK === 'Café') {
              if (y >= FOOT + 2) c = ST.ground[1 + ((x + y) % 7 === 0 ? -1 : 0)];
              else if (y >= 30) c = y === 30 ? ST.wains[3] : (x % 12 === 0 || y === FOOT + 1 || y === 31) ? ST.wains[0] : (x % 12 === 1 || y === 32) ? ST.wains[2] : ST.wains[1];
              else c = (x % 4 === 0) ? ST.wall[0] : ST.wall[1];
            } else if (setK === 'Canal') {
              if (y < 22) c = ST.sky[y < 6 ? 0 : y < 13 ? 1 : y < 18 ? 2 : 3];
              else if (y < 35) c = ST.water[(y - 22) < 4 ? 0 : (y - 22) < 9 ? 1 : 2];
              else if (y < 38) c = y === 35 ? ST.stone[3] : ST.stone[1];
              else c = ((x % 6 === 0) || (y === 44)) ? ST.stone[0] : ST.stone[1 + ((x / 6 | 0) & 1)];
            } else if (setK === 'Station') {
              if (y >= FOOT) c = ST.ground[y === FOOT ? 2 : (x % 8 === 0 ? 0 : 1)];
              else { c = ST.wall[y < 14 ? 0 : y < 28 ? 1 : 2]; if (y === 12 || x === 6 || x === 43) c = ST.iron[2]; }
            } else if (setK === 'Park') {
              if (y >= FOOT) c = ST.ground[(x + y) % 5 === 0 ? 0 : 1 + (y & 1)];
              else if (y < 16) c = ST.sky[y < 6 ? 0 : y < 11 ? 1 : 2];
              else c = ST.sky[2];
            } else {
              if (y < 6) c = ST.sky[y < 2 ? 0 : y < 4 ? 1 : 2];
              else if (y >= FOOT) c = ST.ground[((x + (y & 1) * 3) % 6 === 0 || (y - FOOT) % 3 === 0) ? 1 : 2];
              else { const wx = (x + 2) % 12, wy = (y - 9) % 13; c = ST.wall[2]; if (wx >= 2 && wx < 8 && wy >= 0 && wy < 9) c = wy === 0 ? ST.wall[3] : (wx === 2 || wx === 7) ? ST.shut[1] : ST.wall[0]; if (y === 6 || y === 7) c = ST.wall[1]; }
            }
            bd[y * n + x] = c;
          }
          // Setting-specific architecture & lamps
          if (ST.lamp === 'lantern') {
            line(bg, 0, 4, 5, 4, SW.wall[0]); rect(bg, 4, 5, 5, 6, SW.wall[0]); rect(bg, 5, 6, 3, 4, ST.key); rect(bg, 6, 7, 1, 2, AC_KEYS[2]);
            pool(bg, 6.5, 8, night ? 24 : 20, night ? 22 : 18, ST.key, night ? 0.36 : 0.3, 4);
          } else if (ST.lamp === 'pendant') {
            line(bg, 7, 0, 7, 3, ST.wains[0]); for (let y = 4; y <= 6; y++) rect(bg, 7 - (y - 3), y, (y - 3) * 2 + 1, 1, ST.wains[2]); rect(bg, 5, 7, 5, 1, ST.key); put(bg, 7, 7, AC_KEYS[2]);
            pool(bg, 7, 9, 24, 20, ST.key, 0.28, 4);
            rect(bg, 37, 5, 9, 8, ST.wains[0]); rect(bg, 38, 6, 7, 6, hx('#c8a86a')); rect(bg, 38, 9, 7, 3, hx('#5a8a6a')); rect(bg, 41, 7, 2, 2, hx('#f0d080'));
          } else if (ST.lamp === 'globe') {
            // Canal bridge houses silhouette + globe lamp + water reflections
            const hxs = [[0, 12, 9], [10, 15, 7], [34, 11, 8], [43, 14, 7]];
            for (const [hx0, hy0, hw] of hxs) {
              rect(bg, hx0, hy0, hw, 22 - hy0, hx('#18142a'));
              put(bg, hx0 + 2, hy0 + 3, hx('#ffc46a')); put(bg, hx0 + hw - 3, hy0 + 5, hx('#ffc46a'));
            }
            rect(bg, 6, 12, 2, 24, ST.stone[0]); K.ell(bg, 7, 10, 3.2, 3.2, (x, y, nx, ny) => (nx * nx + ny * ny < 0.4 ? AC_KEYS[2] : ST.key));
            pool(bg, 7, 10, 20, 18, ST.key, 0.3, 4);
          } else if (ST.lamp === 'clock') {
            // Arched canopy + glowing station clock + train windows
            for (let x = 0; x < n; x++) { const ay = Math.round(6 + Math.pow((x - 25) / 25, 2) * 8); rect(bg, x, 0, 1, ay, ST.iron[0]); put(bg, x, ay, ST.iron[2]); }
            K.ell(bg, 8, 12, 4.2, 4.2, (x, y, nx, ny) => (nx * nx + ny * ny > 0.72 ? ST.iron[2] : AC_KEYS[2]));
            line(bg, 8, 12, 8, 9, ST.iron[0]); line(bg, 8, 12, 10, 12, ST.iron[0]);
            for (const wx of [34, 41]) { rect(bg, wx, 24, 5, 8, hx('#ffc66e')); pool(bg, wx + 2, 28, 7, 6, ST.key, 0.18, 2); }
            pool(bg, 8, 12, 18, 16, ST.key, 0.24, 3);
          } else if (ST.lamp === 'autumn') {
            // Golden autumn foliage canopy + iron park railing
            for (let k = 0; k < 10; k++) {
              const lx = 3 + k * 5, ly = 14 + (k % 3) * 4;
              K.ell(bg, lx, ly, 6.5, 5, (x, y, nx, ny) => (ny < -0.3 ? ST.leaf[3] : ny < 0.3 ? ST.leaf[2] : ST.leaf[1]));
            }
            rect(bg, 0, 34, n, 2, hx('#241c18'));
            for (let x = 2; x < n; x += 5) rect(bg, x, 35, 1, 9, hx('#241c18'));
            pool(bg, 8, 8, 22, 18, ST.key, 0.2, 3);
          } else if (ST.lamp === 'sun') {
            // Potted geranium on the sunny square ledge
            rect(bg, 40, 39, 6, 5, hx('#a84e30')); rect(bg, 39, 38, 8, 1, hx('#c86842'));
            K.ell(bg, 43, 36, 3.8, 2.5, (x, y, nx, ny) => ((x + y) % 3 === 0 ? hx('#e64840') : hx('#2a7a42')));
          }
        }
        d.set(BG);
        if (ST.lamp === 'sun') {
          const B = [hx('#e0483c'), hx('#f0c040'), hx('#3a8ac8'), hx('#f4f0e4')];
          for (let x = 0; x < n; x++) { const y = Math.round(2 + 2 * Math.sin(Math.PI * x / n)); put(g, x, y, ST.wall[0]); }
          for (let k = 0; k < 8; k++) {
            const x = 2 + k * 6, y = Math.round(2 + 2 * Math.sin(Math.PI * x / n)) + 1, sw = Math.round(Math.sin(t * 2.1 + k) * 0.7);
            for (let r = 0; r < 4; r++) rect(g, x + Math.round(r * sw * 0.5) + Math.floor(r / 2), y + r, 4 - r, 1, B[k % 4]);
          }
        }
        if (setK === 'Canal') {
          // Shimmering water lamp reflections
          for (let k = 0; k < 7; k++) {
            const ry = 23 + k * 2, rx = 7 + Math.round(Math.sin(t * 2.5 + k * 1.3) * 1.6);
            rect(g, rx - 1, ry, 4 - (k >> 2), 1, k < 3 ? AC_KEYS[2] : ST.key);
          }
        }
        if (setK === 'Café') {
          const TB = ST.wains, cup = hx('#f0e6d4');
          rect(g, 2, 43, 2, 7, TB[0]); K.ell(g, 3, 42.5, 6.5, 1.6, (x, y, nx, ny) => (ny < 0 ? hx('#8a6a4a') : hx('#5a4230')));
          rect(g, 1, 39, 4, 3, cup); rect(g, 1, 39, 4, 1, hx('#4a2a18')); put(g, 5, 40, cup); rect(g, 1, 41, 1, 1, hx('#c8bca8'));
          for (let k = 0; k < 2; k++) { const sy = 37 - ((t * 2.5 + k * 2.5) % 5); put(g, 2 + k + Math.round(Math.sin(t * 2 + k * 2)), sy, hx('#e0d4c4')); }
        }
        if (setK === 'Station') {
          // Drifting locomotive steam puff in upper right
          for (let k = 0; k < 4; k++) {
            const sx = 35 + ((t * 3 + k * 4) % 15), sy = 15 - k + Math.sin(t * 2 + k);
            rect(g, Math.round(sx), Math.round(sy), 3, 2, hx('#9aa4b6'));
          }
        }

        // ---- the player
        const hxc = cx + sway, hyc = 9;
        for (let y = 15; y < n; y++) {
          const hw = y < 18 ? 8 + (y - 15) * 1.2 : 11.5;
          for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
            const nx = (x + 0.5 - cx) / hw;
            let c = nx < -0.55 ? JK[2] : nx > 0.6 ? JK[0] : JK[1];
            if (y === 15 && nx < 0.3) c = JK[3];
            if (Math.abs(x + 0.5 - cx) < 3.5 - (y - 15) * 0.5 && y < 22) c = stripes ? ((y & 1) ? hx('#e8e0d0') : hx('#22305a')) : hx('#d8ccb4');
            put(L, x, y, c);
          }
        }
        rect(L, hxc - 1, 13, 3, 3, skin[1]);
        if (scarf) { rect(L, hxc - 3, 14, 7, 2, hx('#c83c34')); rect(L, hxc + 2, 16, 2, 4, hx('#a02824')); }
        K.ell(L, hxc + 0.5, hyc, 4.3, 4.6, (x, y, nx, ny) => {
          if (!HT && (ny < -0.45 || (Math.abs(nx) > 0.8 && ny < 0.1))) return ny < -0.8 && nx < 0 ? HR[2] : HR[1];
          if (HT && Math.abs(nx) > 0.82 && ny < 0.2 && ny > -0.4) return HR[1];
          return nx < -0.45 ? skin[3] : nx > 0.55 ? skin[1] : skin[2];
        });
        const ey = hyc;
        rect(L, hxc - 2, ey, 2, 1, skin[0]); rect(L, hxc + 2, ey, 2, 1, skin[0]);
        put(L, hxc - 3, ey + 2, hx('#d8786a')); put(L, hxc + 4, ey + 2, hx('#c06058'));
        if (tache) { rect(L, hxc - 1, ey + 2, 4, 1, HR[1]); put(L, hxc - 2, ey + 3, HR[1]); put(L, hxc + 3, ey + 3, HR[1]); }
        rect(L, hxc, ey + 3 + (tache ? 0 : -1), 2, 1, skin[0]);
        if (HT && hatK === 'Beret') {
          K.ell(L, hxc + 0.5, hyc - 3.8, 5.3, 2.2, (x, y, nx, ny) => (ny < -0.2 && nx < 0 ? HT[2] : HT[1]));
          put(L, hxc + 1, Math.round(hyc - 6.6), HT[2]);
        } else if (HT && hatK === 'Fedora') {
          rect(L, hxc - 5, Math.round(hyc - 3), 11, 1, HT[0]);
          rect(L, hxc - 3, Math.round(hyc - 6), 7, 3, HT[1]); rect(L, hxc - 3, Math.round(hyc - 4), 7, 1, hx('#c89a42'));
        } else if (HT) {
          K.ell(L, hxc + 0.5, hyc - 3.4, 4.8, 2.4, (x, y, nx, ny) => (ny > 0.2 ? HT[0] : nx < 0 ? HT[2] : HT[1]));
          rect(L, hxc - 4, Math.round(hyc - 2.5), 6, 1, HT[0]);
        }
        commitBox(g, L, INK, cx - 14, 2, cx + 14, n - 1);

        // ---- the accordion
        const ty0 = 18, ty1 = 41, kx0 = cx - 17, tx0 = cx - 14, tx1 = cx - 7;
        const bw = Math.round(8 + 8 * breath), xb = tx1 + bw;
        const keyRow = k => ty0 + 1 + k * 3;
        for (let k = 0; k < 8; k++) {
          const y = keyRow(k), pr = k === activeKey;
          rect(L, kx0, y, 3, 2, pr ? AC_KEYS[0] : AC_KEYS[1]); put(L, kx0, y, pr ? AC_KEYS[0] : AC_KEYS[2]);
          rect(L, kx0, y + 2, 3, 1, AC_KEYS[0]);
          if ([0, 1, 3, 4, 5].includes(k % 7)) rect(L, kx0 + 1, y + 2, 2, 1, AC_BLACK);
        }
        rect(L, kx0, ty0, 3, 1, BD[1]); rect(L, kx0, ty1 - 1, 3, 2, BD[1]);
        for (let y = ty0; y <= ty1; y++) for (let x = tx0; x < tx1; x++) {
          let c = x === tx0 ? BD[3] : x === tx1 - 1 ? BD[1] : BD[2];
          if (y === ty0 || y === ty1) c = BD[1];
          if (y > ty0 + 1 && y < ty0 + 10 && x > tx0 && x < tx1 - 1) c = (y & 1) ? AC_MET[1] : (x === tx0 + 1 ? AC_MET[4] : AC_MET[3]);
          if (y === ty0 + 12 && x > tx0 && x < tx1 - 1) c = AC_MET[3];
          put(L, x, y, c);
        }
        const F = 6;
        for (let i = 0; i < F; i++) {
          const a = Math.round(tx1 + i * bw / F), b = Math.round(tx1 + (i + 1) * bw / F);
          for (let x = a; x < b; x++) {
            const q = x - a, w = b - a;
            let c = q === 0 ? BD[4] : q < Math.ceil(w / 2) ? BD[3] : BD[1];
            if (acTrim === 'Gold Diamond' && q === 0) c = hx('#f4c848');
            else if (acTrim === 'Ruby Stripe' && q === 0) c = (i & 1) ? hx('#e84248') : hx('#fff2d8');
            else if (acTrim === 'Silver Filigree' && q === 0) c = AC_MET[4];
            rect(L, x, ty0 + 2, 1, ty1 - ty0 - 3, c);
            put(L, x, ty0 + 1, q === 0 ? AC_MET[3] : BD[0]); put(L, x, ty1 - 1, q === 0 ? AC_MET[3] : BD[0]);
            if (acTrim === 'Gold Diamond' && q === 0) { put(L, x, ty0 + 11, hx('#fff4b8')); put(L, x, ty0 + 12, hx('#e0a024')); }
          }
        }
        if (acTrim === 'Floral Paint') {
          put(L, tx0 + 2, ty0 + 14, hx('#ff7898')); put(L, tx0 + 4, ty0 + 14, hx('#ffd848'));
          put(L, tx0 + 3, ty0 + 15, hx('#4ca85a')); put(L, tx0 + 2, ty0 + 17, hx('#fff4d0')); put(L, tx0 + 4, ty0 + 18, hx('#ff7898'));
        } else if (acTrim === 'Silver Filigree') {
          rect(L, tx0 + 1, ty0 + 1, 5, 1, AC_MET[4]); rect(L, tx0 + 1, ty1 - 1, 5, 1, AC_MET[4]);
        } else if (acTrim === 'Gold Diamond') {
          put(L, tx0 + 1, ty0 + 1, hx('#ffe268')); put(L, tx0 + 5, ty0 + 1, hx('#ffe268'));
          put(L, tx0 + 1, ty1 - 1, hx('#ffe268')); put(L, tx0 + 5, ty1 - 1, hx('#ffe268'));
        } else if (acTrim === 'Ruby Stripe') {
          rect(L, tx0 + 1, ty0 + 14, 5, 2, hx('#e84248')); rect(L, tx0 + 1, ty0 + 16, 5, 1, hx('#fff0d0'));
        }
        const beatIn = tb % per, onBeat = (beatIn % 1) < 0.45, bassBtn = Math.floor(tb / per) % 3, chordBtn = (Math.floor(tb) % per);
        for (let y = ty0; y <= ty1; y++) for (let x = xb; x < xb + 7; x++) {
          let c = x === xb ? BD[3] : x === xb + 6 ? BD[1] : BD[2];
          if (y === ty0 || y === ty1) c = BD[1];
          put(L, x, y, c);
        }
        for (let r = 0; r < 6; r++) for (let col = 0; col < 2; col++) {
          const bx = xb + 1 + col * 3, by = ty0 + 3 + r * 3;
          const down = onBeat && ((col === 0 && r === bassBtn && beatIn < 1) || (col === 1 && r === 3 + chordBtn % 3 && beatIn >= 1));
          rect(L, bx, by, 2, 2, down ? AC_MET[1] : AC_KEYS[1]); put(L, bx, by, down ? AC_MET[2] : AC_KEYS[2]);
        }
        commitBox(g, L, INK, kx0 - 1, ty0 - 1, xb + 8, ty1 + 1);
        rect(g, xb + 6, ty0 + 6, 2, 12, hx('#3a2016')); rect(g, xb + 6, ty0 + 6, 1, 12, hx('#5a3420'));

        // ---- arms
        const kTarget = activeKey >= 0 ? activeKey : cur.p;
        const hyK = clamp(keyRow(kTarget) - 1, ty0 + 1, ty1 - 6);
        const RS = [cx - 10, 17], RH = [kx0 - 2, hyK], RE = [cx - 18, 30];
        K.thick(L, RS[0], RS[1], RE[0], RE[1], 3, JK[2]); K.thick(L, RE[0], RE[1], RH[0], RH[1] + 3, 3, JK[2]);
        rect(L, RH[0] - 1, RH[1], 3, 5, skin[2]); put(L, RH[0] - 1, RH[1], skin[3]);
        commitBox(g, L, INK, 0, 10, cx - 6, ty1 + 2);
        for (let f = 0; f < 4; f++) {
          const fy = RH[1] + f + 1, on = activeKey >= 0 && Math.abs(fy - keyRow(activeKey)) <= 1 && f === 1;
          rect(g, RH[0] + 2, fy, on ? 3 : 2, 1, f & 1 ? skin[2] : skin[1]);
        }
        const LS = [cx + 10, 17], LH = [xb + 6, 26], LE = [(LS[0] + LH[0]) / 2 + 2, 24];
        K.thick(L, LS[0], LS[1], LE[0], LE[1], 3, JK[1]); K.thick(L, LE[0], LE[1], LH[0] + 1, LH[1], 3, JK[1]);
        rect(L, LH[0] - 1, LH[1] - 1, 3, 5, skin[2]);
        commitBox(g, L, INK, cx + 4, 12, n - 1, ty1);
        for (let f = 0; f < 3; f++) rect(g, LH[0] - 3, LH[1] + f + (f > 0 ? 1 : 0), 2, 1, skin[1 + (f & 1)]);

        // ---- atmospheric weather overlay
        if (weatherK === 'Rain') {
          for (let k = 0; k < 14; k++) {
            const rx = (Math.floor(k * 7.7 + t * 14)) % n, ry = (Math.floor(k * 9.3 + t * 30)) % n;
            put(g, rx, ry, hx('#98b4d8')); put(g, rx - 1, ry + 1, hx('#6c88ac'));
          }
        } else if (weatherK === 'Snow') {
          for (let k = 0; k < 12; k++) {
            const sx = (Math.floor(k * 8.3 + Math.sin(t * 1.4 + k) * 3 + n)) % n, sy = (Math.floor(k * 7.1 + t * 5.5)) % n;
            put(g, sx, sy, hx('#eef4fc'));
          }
        } else if (weatherK === 'Breeze') {
          const lc = setK === 'Park' ? hx('#f0a238') : hx('#f6c4c8');
          for (let k = 0; k < 7; k++) {
            const lx = (Math.floor(k * 11 + t * 9)) % n, ly = Math.floor((k * 7.5 + t * 3 + Math.sin(t * 3 + k) * 2)) % n;
            put(g, lx, ly, lc); put(g, lx + 1, ly, hx('#fff0d8'));
          }
        } else if (weatherK === 'Fireflies') {
          for (let k = 0; k < 7; k++) {
            const fx = Math.round(6 + ((k * 13) % 38) + Math.sin(t * 1.7 + k * 2) * 3);
            const fy = Math.round(8 + ((k * 9) % 28) + Math.cos(t * 1.5 + k) * 2.5);
            const br = 0.5 + 0.5 * Math.sin(t * 4 + k * 2.1);
            if (br > 0.35) { put(g, fx, fy, hx('#fff6b4')); pool(g, fx, fy, 3, 3, hx('#ffd258'), 0.2 * br, 2); }
          }
        }

        // ---- floating notes (melody + user taps/drag!)
        const life = 2.8, list = [];
        for (let rep = -1; rep <= 0; rep++) for (const m of MEL) {
          const st = (Math.floor(t / LOOP) + rep) * LOOP + m.at * beat, a = t - st;
          if (a >= 0 && a < life && m.dur >= 1) list.push([a, m.side, m.kind, m.p, 0, null]);
        }
        for (const un of userNotes) {
          const a = t - un.t;
          if (a >= 0 && a < 2.2) list.push([a, un.side, un.kind, un.keyIdx, 3, un]);
        }
        for (const [a, side, kind, pp, sp, un] of list) {
          const x = un ? (un.x + side * a * 3.5 + Math.sin(a * 4 + pp) * 1.2) : ((side < 0 ? cx - 8 - sp : cx + 7 + sp) + side * (2 + a * 3.6) + Math.sin(a * 3 + pp) * 1.2);
          const y = un ? (un.y - a * 6.5) : (16 - a * 6.2 - (pp & 1));
          if (y < -6) continue;
          const nCol = rf.tier === 1 ? ((Math.floor(t * 8 + pp) & 1) ? hx('#fff4a4') : hx('#f2be38')) : ((un || a < 0.25) ? AC_KEYS[2] : AC_NOTE);
          noteAt(L, kind, x, y, nCol);
          commitBox(g, L, INK, x - 2, y - 2, x + 8, y + 8);
          if (rf.tier === 1) {
            put(g, Math.round(x - 1), Math.round(y + 5), hx('#ffd854'));
            put(g, Math.round(x + 4), Math.round(y + 1), hx('#fffbe0'));
            pool(g, x + 2, y + 2, 4, 4, hx('#ffc840'), 0.16, 2);
          }
        }

        // ---- Extra Companion visual diversity trait (Accordion)
        if (acComp === 'Coin Case') {
          const cx0 = setK === 'Café' ? 38 : 2, cy0 = 42;
          rect(L, cx0, cy0, 10, 6, hx('#3a2014')); rect(L, cx0 + 1, cy0 + 1, 8, 4, hx('#7e1e2c'));
          rect(L, cx0, cy0 - 2, 10, 2, hx('#4e2c1a'));
          put(L, cx0 + 2, cy0 + 2, hx('#f4c842')); put(L, cx0 + 4, cy0 + 3, hx('#ffe87c')); put(L, cx0 + 6, cy0 + 2, hx('#e6aa28'));
          put(L, cx0 + 7, cy0 + 3, hx('#fff6b8'));
          commitBox(g, L, INK, cx0 - 1, cy0 - 3, cx0 + 11, cy0 + 7);
          const spY = cy0 - 3 - Math.floor((t * 3) % 4);
          if (((t * 4) | 0) % 3 === 0) put(g, cx0 + 5, spY, hx('#fff4a8'));
        } else if (acComp === 'Street Pigeon') {
          const px0 = setK === 'Café' ? 42 : 7, py0 = 44, peck = Math.sin(t * 5.2) > 0.6 ? 1 : 0;
          K.ell(L, px0, py0, 3.2, 2.2, (x, y, nx, ny) => (ny < -0.2 ? hx('#8c96a4') : hx('#5c6472')));
          rect(L, px0 + 2, py0 - 3 + peck, 2, 3, hx('#4e7468'));
          put(L, px0 + 4, py0 - 2 + peck, hx('#e89c38')); put(L, px0 + 3, py0 - 3 + peck, hx('#f4c842'));
          put(L, px0 - 1, py0 + 2, hx('#c85a48')); put(L, px0 + 1, py0 + 2, hx('#c85a48'));
          commitBox(g, L, INK, px0 - 5, py0 - 5, px0 + 6, py0 + 4);
        } else if (acComp === 'Red Balloon') {
          const bx0 = 42 + Math.round(Math.sin(t * 2.1) * 1.6), by0 = 13 + Math.round(Math.cos(t * 2.6) * 1.4);
          line(g, 42, 42, bx0, by0 + 4, hx('#d8d0c4'));
          K.ell(L, bx0, by0, 3.6, 4.3, (x, y, nx, ny) => (nx < -0.2 && ny < -0.2 ? hx('#ff9ca8') : nx > 0.45 ? hx('#961c28') : hx('#d83240')));
          put(L, bx0, by0 + 4, hx('#b02430'));
          commitBox(g, L, INK, bx0 - 5, by0 - 6, bx0 + 5, by0 + 6);
        } else if (acComp === 'Flower Cart') {
          const fx0 = setK === 'Café' ? 40 : 2, fy0 = 40;
          rect(L, fx0 + 1, fy0 + 2, 6, 6, hx('#8a4e2a')); rect(L, fx0, fy0 + 2, 8, 1, hx('#b87442'));
          rect(L, fx0 + 1, fy0 - 1, 6, 3, hx('#2c6e3a'));
          put(L, fx0 + 1, fy0 - 2, hx('#ffd23c')); put(L, fx0 + 3, fy0 - 3, hx('#e84440')); put(L, fx0 + 5, fy0 - 2, hx('#ffd23c'));
          put(L, fx0 + 2, fy0, hx('#ff94a8')); put(L, fx0 + 6, fy0 - 1, hx('#fff0a8'));
          commitBox(g, L, INK, fx0 - 1, fy0 - 4, fx0 + 9, fy0 + 9);
        }

        // ---- Rare Find visual art (Accordion)
        if (rf.tier === 2) {
          // Secret · Dancing Mouse: charming little brown mouse in red kerchief hopping to the beat!
          const mx0 = setK === 'Café' ? 42 : 8, hop = Math.round(Math.abs(Math.sin(t * 6.5)) * 2.6);
          const my0 = 45 - hop, armW = (Math.floor(t * 6.5) & 1) ? -1 : 1;
          // Ears & head
          put(L, mx0 - 2, my0 - 5, hx('#c8927c')); put(L, mx0 + 2, my0 - 5, hx('#c8927c'));
          rect(L, mx0 - 1, my0 - 4, 3, 2, hx('#8a6246'));
          put(L, mx0, my0 - 4, hx('#141016')); put(L, mx0 + 2, my0 - 3, hx('#f0a0a8'));
          // Red neckerchief & body
          rect(L, mx0 - 1, my0 - 2, 3, 1, hx('#e0383c'));
          rect(L, mx0 - 1, my0 - 1, 3, 3, hx('#9e7454')); put(L, mx0, my0, hx('#d8be9e'));
          // Dancing paws & curled tail
          put(L, mx0 - 2, my0 - 1 + armW, hx('#d8a898')); put(L, mx0 + 2, my0 - 1 - armW, hx('#d8a898'));
          put(L, mx0 - 1, my0 + 2, hx('#c8927c')); put(L, mx0 + 1, my0 + 2, hx('#c8927c'));
          line(L, mx0 - 2, my0 + 1, mx0 - 4, my0 - 1 + armW, hx('#d8989e'));
          commitBox(g, L, INK, mx0 - 5, my0 - 6, mx0 + 4, my0 + 4);
        }
      };
    },
  });

  // =========================================================================================================
  // PIECE 3 · VIOLIN PRACTICE
  // =========================================================================================================
  const VP_WALLS = {
    Blue: pal('#1c2438 #2c344e #404866 #5a5e7c'),
    Sage: pal('#1e2a24 #2c3c32 #3e5244 #546a58'),
    Rose: pal('#2e1e26 #442c36 #5c3c48 #765060'),
    Butter: pal('#3a3020 #54462e #6e5e3e #887652'),
    Walnut: pal('#20140e #322016 #482e20 #62402c'),
  };
  const VP_LIGHTS = {
    Afternoon: { sun: hx('#ffd890'), sky: pal('#6aa0c8 #80b0d0 #98c0d6'), k: 1, night: false },
    Golden: { sun: hx('#ffb060'), sky: pal('#e08a5a #f0aa6a #f8cc8a'), k: 1.15, night: false },
    Grey: { sun: hx('#c8d4e8'), sky: pal('#7a8aa0 #92a0b4 #aab6c6'), k: 0.55, night: false },
    Evening: { sun: hx('#ffc46e'), sky: pal('#0c1228 #162040 #22305a'), k: 0.9, night: true },
    Morning: { sun: hx('#ffe2b4'), sky: pal('#9aa8cc #c6b6cc #e8ccb8'), k: 0.95, night: false },
  };
  const VP_VARN = pal('#3a1606 #6e2c0e #a24a18 #d0742a #f4ac5a'), VP_EBONY = hx('#1a1214'), VP_STR = hx('#e8dcc4');
  const VP_FLOOR = pal('#2a1a14 #3e281c #563826 #704a30');
  const VP_FRAME = pal('#8a8070 #b0a690 #cfc5b0'), VP_PAPER = pal('#9a9080 #f4ecdc');
  const VP_TOPS = {
    Yellow: pal('#5a4410 #98761e #d0a832 #f0d060'),
    Red: pal('#4a1014 #80202a #b83a40 #e06a62'),
    Green: pal('#143a24 #22603a #3a8a52 #66b478'),
    Lilac: pal('#2e2446 #4a3c70 #6e5ea0 #9a8ccc'),
  };
  const VP_CATS = {
    Ginger: pal('#4a1e0c #8a3e18 #c86a2c #f0a050'),
    Black: pal('#0e0c12 #1c1822 #2e2836 #4e465a'),
    Grey: pal('#2e3038 #4e525e #7a7e8a #a8acb6'),
    Calico: pal('#5a4a40 #a8988a #e0d4c4 #fff4e6'),
  };
  const VP_SOUR = hx('#c4d870'), VP_NOTE = hx('#fff2d0');

  // Legendary Violin Practice palettes
  const VP_NANO = {
    'Plasma Teal': { bg: pal('#060c14 #0c1724 #142538 #203a54'), hex: pal('#0c4c5c #1698ac #42ecf2 #d8ffff'), acc: pal('#783a0c #d8781c #ffbe42 #fff4b8'), key: hx('#36e4ee') },
    'Solar Gold': { bg: pal('#090a14 #121526 #1c223c #2c3658'), hex: pal('#703c0c #cc7c18 #ffc844 #fff8c8'), acc: pal('#0e4a6c #1c94cc #48e8ff #dcffff'), key: hx('#ffc444') },
    'Quantum Violet': { bg: pal('#080614 #120d26 #1e163e #30245e'), hex: pal('#541880 #9c38e4 #da84ff #f8e4ff'), acc: pal('#0c5460 #1aa8b4 #48f4f0 #dcfffc'), key: hx('#cc74ff') },
  };
  const VP_PULSE = {
    'Hyper Cyan': { void: pal('#050714 #090e24 #101b3a #182c56'), neon: pal('#104e80 #1c98dc #48eaff #dcfcff #f6ffff'), rival: pal('#7c2a0c #d45a18 #ff9c34 #ffec9c'), key: hx('#3ce0ff') },
    'Rinzler Orange': { void: pal('#0a0612 #140b20 #221234 #341c4c'), neon: pal('#7c2c0a #d86214 #ffa432 #fff0a8 #fffce4'), rival: pal('#0c4c6e #1a94cc #44eaff #dcfcff'), key: hx('#ff9428') },
    'Overdrive Magenta': { void: pal('#090514 #140a26 #22113e #341a5c'), neon: pal('#721254 #c82692 #ff54cc #ffc8f2 #fff2fc'), rival: pal('#0e5070 #1c98cc #48eeff #dcfcff'), key: hx('#ff4cc4') },
  };
  const VP_TUNG = {
    'Tungsten Steel': { steel: pal('#080c14 #141e2e #26364e #4a6484 #9eb8d6'), rim: pal('#8c4e10 #e8982c #ffd874 #fff8dc'), key: hx('#ffd478') },
    'Magma Gunmetal': { steel: pal('#0c0a12 #1a1624 #302a40 #5a5270 #b0a8c4'), rim: pal('#7e2408 #dc5416 #ff9e32 #fff0b4'), key: hx('#ff8c2c') },
    'Chrome Titanium': { steel: pal('#070b16 #121c32 #24385c #5074a4 #bcd8f6'), rim: pal('#627ea8 #a8c6e8 #e8f4ff #ffffff'), key: hx('#dceeff') },
  };

  // Helper: heavy bolted gunmetal slab with 1px chamfered tungsten specular bevels & rivets
  function vpArmorSlab(g, x, y, w, h, st, hiC) {
    rect(g, x, y, w, h, st[2]);
    rect(g, x, y, w, 1, hiC); rect(g, x, y, 1, h, hiC);
    rect(g, x, y + h - 1, w, 1, st[0]); rect(g, x + w - 1, y, 1, h, st[0]);
    if (w >= 6 && h >= 5) {
      put(g, x + 2, y + 2, st[4]); put(g, x + w - 3, y + 2, st[4]);
      put(g, x + 2, y + h - 3, st[1]); put(g, x + w - 3, y + h - 3, st[1]);
    }
  }

  add({
    name: 'Violin Practice', countTraits: ["Room","Outside","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Drag to saw the violin bow yourself; tap the violin to squeak, the music stand to flip pages, or the listener to say hello.',
    recipe: 'A child practising the violin by a sunlit or moonlit window, with sheet music on a stand and a cat, sleepy dog, songbird or mug-holding parent listening. Drag to pull the bow across the strings yourself, tap the violin for a wobbly squeak that makes everyone wince, tap the stand to flip pages for a golden flourish, or tap the listener to make them react. Rare Legendary editions transform the room into a futuristic Nano Sonata hex-lattice chamber, a Tron-lit Pulse Cadenza shockwave arena, or a heavy gunmetal Tungsten Aria armored bay.',
    make(R, U, g) {
      const n = g.n;
      const leg = legOf(g, 'Violin Practice', ['Nano Sonata', 'Pulse Cadenza', 'Tungsten Aria']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always identical sequence regardless of leg)
      const seed = (R() * 2147483647) | 0;
      const lightK = choose(g, R, 'Afternoon', [['Afternoon', 20], ['Golden', 24], ['Evening', 24], ['Morning', 18], ['Grey', 14]]);
      const wallK = choose(g, R, 'Blue', [['Blue', 24], ['Sage', 22], ['Rose', 20], ['Butter', 18], ['Walnut', 16]]);
      const outK = choose(g, R, 'Tree', [['Tree', 26], ['Roofs', 22], ['Rain', 18], ['Snow', lightK === 'Golden' ? 6 : 16], ['Blossom', 12], ['Stars', 6]]);
      const whoK = choose(g, R, 'Cat', [['Cat', 46], ['Parent', 22], ['Dog', 18], ['Bird', 14]]);
      const catK = choose(g, R, 'Ginger', [['Ginger', 34], ['Black', 24], ['Grey', 22], ['Calico', 20]]);
      const catSill = whoK === 'Cat' && !g.home && R() < 0.4;
      const topK = choose(g, R, 'Yellow', [['Yellow', 26], ['Red', 26], ['Green', 24], ['Lilac', 24]]);
      const hairK = choose(g, R, 'Brown', [['Brown', 30], ['Black', 30], ['Ginger', 20], ['Blond', 20]]);
      const styleK = choose(g, R, 'Bunches', [['Bunches', 34], ['Bob', 33], ['Short', 33]]);
      const skin = SKINS[pickI(g, R, 0, SKINS.length)], pskin = SKINS[pickI(g, R, 2, SKINS.length)];
      const TOP_P = VP_TOPS[['Green', 'Lilac', 'Red', 'Yellow'][pickI(g, R, 0, 4)]];
      const phair = HAIRS[choose(g, R, 'Black', [['Black', 35], ['Brown', 30], ['Grey', 20], ['Blond', 15]])];
      const winArch = !g.home && R() < 0.3;
      const LT = VP_LIGHTS[lightK], WL = VP_WALLS[wallK], CT = VP_CATS[catK], TP = VP_TOPS[topK], HR = HAIRS[hairK];

      // Legendary rolls
      let lg = null, rf = { tier: 0, label: 'None', R: null }, vpAcc = 'None', vpRug = 'Bare Wood';
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          const enK = wpick(LR, [['Plasma Teal', 38], ['Solar Gold', 32], ['Quantum Violet', 30]]);
          const latK = wpick(LR, [['Hex Dome', 36], ['Assembly Wall', 34], ['Holo Chamber', 30]]);
          const droneK = wpick(LR, [['Hex Cat-Bot', 38], ['Holo-Drone', 32], ['Nano-Swarm', 30]]);
          lg = { enK, latK, droneK, P: VP_NANO[enK], seed: (LR() * 1e9) | 0, hexPts: null };
          T(g, 'Energy', enK); T(g, 'Lattice', latK); T(g, 'Drone', droneK); T(g, 'Mood', 'Nano Harmonic');
        } else if (leg.id === 1) {
          const arK = wpick(LR, [['Hyper Cyan', 38], ['Rinzler Orange', 32], ['Overdrive Magenta', 30]]);
          const stK = wpick(LR, [['Coliseum Rings', 36], ['Disc Portal', 34], ['Light-Wall Bay', 30]]);
          const wvK = wpick(LR, [['Shock Rings', 38], ['Light Ribbons', 32], ['Arc Bolts', 30]]);
          lg = { arK, stK, wvK, P: VP_PULSE[arK], seed: (LR() * 1e9) | 0 };
          T(g, 'Arena', arK); T(g, 'Stage', stK); T(g, 'Wave', wvK); T(g, 'Mood', 'Pulse Arena');
        } else {
          const alK = wpick(LR, [['Tungsten Steel', 38], ['Magma Gunmetal', 32], ['Chrome Titanium', 30]]);
          const armK = wpick(LR, [['Blast Bulkhead', 36], ['Ribbed Hull', 34], ['Vault Slabs', 30]]);
          const rimK = wpick(LR, [['Forge Sparks', 38], ['Searchlight', 32], ['Heat Vent', 30]]);
          lg = { alK, armK, rimK, P: VP_TUNG[alK], seed: (LR() * 1e9) | 0 };
          T(g, 'Alloy', alK); T(g, 'Armor', armK); T(g, 'Rim', rimK); T(g, 'Mood', 'Tungsten Forge');
        }
      } else {
        rf = rareOf(g, 'Violin Practice', 'Stradivarius Sheen', 'Window Owl');
        const E = extraOf(g, 'Violin Practice');
        vpAcc = g.home ? 'None' : wpick(E, [['None', 24], ['Oak Metronome', 22], ['Wall Clock', 20], ['Potted Fern', 18], ['Music Folios', 16]]);
        vpRug = g.home ? 'Bare Wood' : wpick(E, [['Bare Wood', 24], ['Persian Red', 22], ['Braided Oval', 20], ['Teal Runner', 18], ['Star Patchwork', 16]]);
        const lightLbl = lightK === 'Golden' ? 'Golden Hour' : lightK === 'Grey' ? 'Overcast' : lightK === 'Evening' ? 'Evening Lamp' : lightK === 'Morning' ? 'Morning Mist' : 'Afternoon';
        const outLbl = outK === 'Stars' ? 'Starry Night' : outK;
        const lisLbl = whoK === 'Cat' ? catK + ' Cat' : whoK === 'Dog' ? 'Sleepy Dog' : whoK === 'Bird' ? 'Songbird' : 'Parent';
        T(g, 'Light', lightLbl); T(g, 'Room', wallK); T(g, 'Outside', outLbl); T(g, 'Listener', lisLbl);
        T(g, 'Accent', vpAcc); T(g, 'Floor Rug', vpRug); T(g, 'Rare Find', rf.label);
      }

      // Bow strokes
      const NS = 24, STR = [];
      let at = 0;
      for (let k = 0; k < NS; k++) {
        const dur = 0.75 + K.hash(k, 1, seed) * 0.9;
        STR.push({ at, dur, sour: g.home ? (k === 5 || k === 16) : K.hash(k, 2, seed) < 0.18, kind: K.hash(k, 3, seed) < 0.35 ? 1 : 0, drift: K.hash(k, 4, seed) });
        at += dur;
      }
      const W0 = 3, W1 = 20, WY0 = 4, WY1 = 28;
      const LOOP = at, FY = 37, L = K.layer(n), INK = hx('#0c0a12');
      let BG = null;
      // Violin geometry
      const O = [26.5, 19.5], ang = -0.06, ax = Math.cos(ang), ay = Math.sin(ang), px = -ay, py = ax;
      const bang = -0.52, bx = Math.cos(bang), by = Math.sin(bang), CON = [O[0] + 5 * ax, O[1] + 5 * ay], BOW = 22;
      const BL = 10.6, hw = u => { if (u < 0 || u > BL) return u > BL && u < 17.4 ? 1.0 : 0; const f = u / BL; return Math.sqrt(f * (1 - f)) * 2.3 * (3.4 - 1.1 * Math.exp(-Math.pow((f - 0.52) / 0.13, 2))); };

      // Interactive state (never uses R!)
      let squeakT = -9, flipT = -9, petT = -9, gustT = -9, dragT = -9, dragBow = 0.5, lastDragX = 0.5, dragSpeed = 0, lastNoteT = -9, noteSeq = 0;
      const userNotes = []; // { t, sour, kind, x0, heart }

      // Shared helper to draw child + violin + bow with customizable palettes!
      function drawPlayer(opts) {
        const { t, tl, si, u, wince, happy, dress, vSkin, vHair, varn, bowCol, hairCol, inkC, cheekC = hx('#e08078'), ccx = 24, manualBow, bowPos } = opts;
        // Legs & body
        rect(L, ccx - 3, 33, 2, 11, vSkin[1]); rect(L, ccx + 1, 33, 2, 11, vSkin[1]);
        rect(L, ccx - 4, 43, 4, 2, dress[0]); rect(L, ccx + 1, 43, 4, 2, dress[0]);
        for (let y = 17; y <= 33; y++) {
          const w = y < 19 ? 5 + (y - 17) : y < 26 ? 6 : 6 + (y - 26) * 0.4;
          for (let x = Math.round(ccx - w); x < Math.round(ccx + w); x++) {
            const nx = (x + 0.5 - ccx) / w;
            put(L, x, y, nx < -0.62 ? dress[3] : nx > 0.6 ? dress[0] : dress[1 + (y < 22 ? 1 : 0)]);
          }
        }
        rect(L, ccx - 1, 15, 2, 3, vSkin[1]);
        const hcy = 11;
        K.ell(L, ccx, hcy, 4.6, 4.7, (x, y, nx, ny) => {
          if (ny < -0.4 || (Math.abs(nx) > 0.82 && ny < (styleK === 'Short' ? -0.1 : 0.5))) return nx < -0.3 && ny < -0.5 ? vHair[2] : vHair[1];
          return nx < -0.4 ? vSkin[3] : nx > 0.55 ? vSkin[1] : vSkin[2];
        });
        if (styleK === 'Bob') { rect(L, ccx - 5, hcy - 2, 2, 6, vHair[1]); rect(L, ccx + 3, hcy - 2, 2, 6, vHair[0]); put(L, ccx - 5, hcy - 2, vHair[2]); }
        if (styleK === 'Bunches') { K.ell(L, ccx - 5.4, hcy + 2.5, 1.7, 2.6, vHair[2]); K.ell(L, ccx + 5.4, hcy + 2.5, 1.7, 2.6, vHair[1]); put(L, ccx - 5, hcy, dress[2]); put(L, ccx + 4, hcy, dress[2]); }
        rect(L, ccx - 3, hcy - 3, 6, 1, vHair[1]);
        const ey = hcy;
        if (wince) { rect(L, ccx - 2, ey, 2, 1, vSkin[0]); rect(L, ccx + 1, ey, 2, 1, vSkin[0]); rect(L, ccx - 1, ey + 3, 3, 1, vSkin[0]); }
        else { put(L, ccx - 1, ey, inkC); put(L, ccx + 2, ey, inkC); put(L, ccx, ey + 3, vSkin[0]); if (happy) put(L, ccx + 1, ey + 2, vSkin[0]); if (cheekC) put(L, ccx - 3, ey + 2, cheekC); }
        const LS = [ccx + 5, 18.5], LH = [O[0] + 13.5 * ax + 0.5, O[1] + 13.5 * ay + 1.8];
        K.thick(L, LS[0], LS[1], LS[0] + 3, LS[1] + 5, 2, dress[1]); K.thick(L, LS[0] + 3, LS[1] + 5, LH[0], LH[1] + 1, 2, vSkin[2]);
        commitBox(g, L, inkC, 12, 1, 42, 46);

        // Violin
        let vx0 = 99, vy0 = 99, vx1 = -1, vy1 = -1;
        for (let y = Math.floor(O[1] - 7); y <= Math.ceil(O[1] + 7); y++) for (let x = Math.floor(O[0] - 2); x <= Math.ceil(O[0] + 22); x++) {
          const rx = x + 0.5 - O[0], ry = y + 0.5 - O[1], uu = rx * ax + ry * ay, vv = rx * px + ry * py;
          let c = 0; const h = hw(uu);
          if (uu > 17.2 && uu < 20.4 && Math.hypot(uu - 18.8, vv) < 1.6) c = uu > 19.5 ? varn[1] : varn[2];
          else if (h > 0 && Math.abs(vv) < h) {
            const e = Math.abs(vv) > h - 0.75;
            c = uu < BL ? (e ? varn[1] : vv < -h * 0.35 ? varn[3] : varn[2]) : varn[2];
            if (uu > 5.4 && Math.abs(vv) < 0.9) c = inkC;
            if (uu > 0.3 && uu < 2.6 && Math.abs(vv) < 1.2) c = inkC;
            if (uu > 3.6 && uu < 4.5 && Math.abs(vv) < 1.6) c = hairCol;
            if (uu > 2.8 && uu < 5.4 && Math.abs(Math.abs(vv) - 2.4) < 0.45) c = inkC;
            if (uu < 9.8 && uu > 3.2 && vv < -h + 1.3 && vv > -h + 0.45 && !e) c = varn[4];
            if (uu > 2.6 && uu < 17.2 && Math.abs(vv) < 0.35) c = hairCol;
          }
          if (c) { put(L, x, y, c); vx0 = Math.min(vx0, x); vy0 = Math.min(vy0, y); vx1 = Math.max(vx1, x); vy1 = Math.max(vy1, y); }
        }
        commitBox(g, L, inkC, vx0 - 1, vy0 - 1, vx1 + 1, vy1 + 1);
        const fpos = 12.5 + ((si * 7) % 4) * 0.9;
        for (let k = 0; k < 3; k++) { const fx = O[0] + (fpos + k * 1.2) * ax, fy = O[1] + (fpos + k * 1.2) * ay - 1; put(g, fx, fy, k === 0 ? vSkin[3] : vSkin[2]); }

        // Bow (driven by user drag if manualBow!)
        const down = (si & 1) === 0;
        const kk = manualBow ? (2 + 16 * bowPos) : (3 + 14 * (down ? ease(u) : 1 - ease(u)));
        const HX = CON[0] - kk * bx, HY = CON[1] - kk * by, TX = HX + BOW * bx, TY = HY + BOW * by;
        line(g, HX + px * 0.9, HY + py * 0.9, TX + px * 0.9, TY + py * 0.9, hairCol);
        line(g, HX, HY, TX, TY, bowCol);
        put(g, TX, TY, inkC);
        const RS = [ccx - 5, 18.5], RE = [Math.min(RS[0] - 1, (RS[0] + HX) / 2 - 2), Math.max(RS[1] + 5, (RS[1] + HY) / 2 + 3)];
        K.thick(L, RS[0], RS[1], RE[0], RE[1], 2, dress[2]); K.thick(L, RE[0], RE[1], HX, HY, 2, vSkin[2]);
        rect(L, Math.round(HX) - 1, Math.round(HY) - 1, 3, 2, vSkin[3]); put(L, HX - 1, HY + 1, inkC);
        commitBox(g, L, inkC, 0, 10, 40, 40);
      }

      return (t) => {
        // ---- Interactive input: context taps + direct bowing on drag!
        for (const tp of g.input.taps()) {
          const px2 = tp.x * n, py2 = tp.y * n;
          if (px2 >= 37 && py2 >= 18) {
            // Tap music stand -> page flip + sweet virtuoso flourish!
            flipT = t;
            for (let k = 0; k < 3; k++) userNotes.push({ t: t + k * 0.14, sour: false, kind: k & 1, x0: 32 + k * 3, heart: k === 2 });
          } else if (px2 <= 18 && py2 >= 26) {
            // Tap listener -> pet / say hello!
            petT = t;
            userNotes.push({ t, sour: false, kind: 2, x0: Math.max(5, px2 - 2), heart: true });
          } else if (px2 <= 20 && py2 < 26) {
            // Tap window -> outside gust of birds/petals!
            gustT = t;
          } else {
            // Tap violin/child -> hilarious squeaky note!
            squeakT = t;
            userNotes.push({ t, sour: true, kind: 0, x0: 33, heart: false });
          }
          if (userNotes.length > 20) userNotes.splice(0, userNotes.length - 20);
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          dragT = t;
          dragSpeed = Math.abs(g.input.x - lastDragX);
          lastDragX = g.input.x;
          dragBow = clamp((g.input.x - 0.15) / 0.7, 0, 1);
          if (t - lastNoteT >= 0.2) {
            lastNoteT = t;
            const tooFast = dragSpeed > 0.14;
            if (tooFast) squeakT = t;
            userNotes.push({ t, sour: tooFast, kind: (noteSeq++ & 1), x0: 30 + (noteSeq % 4) * 3, heart: false });
            if (userNotes.length > 20) userNotes.shift();
          }
        }

        const d = g.d, tl = t % LOOP;
        let si = 0;
        for (let k = 0; k < NS; k++) if (STR[k].at <= tl) si = k;
        const S = STR[si], u = (tl - S.at) / S.dur;
        const sinceSour = (() => {
          let a = t - squeakT;
          for (let k = si; k >= Math.max(0, si - 3); k--) if (STR[k].sour) { a = Math.min(a, tl - STR[k].at); break; }
          return a;
        })();
        const wince = sinceSour >= 0 && sinceSour < 1.1;
        const happy = (t - flipT) < 1.8 || (t - petT) < 1.8;
        const manualBow = (t - dragT) < 0.35;

        // =========================================================================
        // LEGENDARY 0: NANO SONATA (Futuristic — Nano-Hex Lattice)
        // =========================================================================
        if (leg && leg.id === 0) {
          const NP = lg.P, inkC = NP.bg[0];
          if (!BG) {
            BG = new Uint32Array(n * n); const bg = { n, d: BG };
            const hexPts = [];
            // Crisp hexagonal cell lattice generator (precomputed static backdrop + animated seam LUT!)
            const HR2 = 5.0; // hex pitch
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              if (y >= FY) {
                // Perspective glowing nano-deck floor with hex seams
                const fy2 = y - FY;
                const seam = (fy2 === 0 || fy2 % 4 === 0 || ((x + (fy2 >> 1) * 4) % 10 === 0));
                bg.d[y * n + x] = fy2 === 0 ? NP.hex[2] : seam ? NP.hex[0] : NP.bg[1];
                continue;
              }
              // Pointy-top hex distance metric in pixel space
              const gy = y / HR2, gx = (x / (HR2 * 1.15)) - (Math.floor(gy) & 1) * 0.5;
              const fx = gx - Math.floor(gx) - 0.5, fy = gy - Math.floor(gy) - 0.5;
              const hDist = Math.max(Math.abs(fx) * 1.15, Math.abs(fx) * 0.58 + Math.abs(fy));
              const isSeam = hDist > 0.44;
              const cellId = (Math.floor(gx) + 20) * 31 + Math.floor(gy);
              const distC = Math.hypot(x - 25, y - 19);
              let showHex = true;
              if (lg.latK === 'Hex Dome') showHex = distC < 23;
              else if (lg.latK === 'Holo Chamber') showHex = (x < 18 || x > 33 || y < 10);
              if (showHex) {
                if (isSeam) {
                  bg.d[y * n + x] = NP.hex[0];
                  hexPts.push((y << 14) | (x << 7) | (Math.min(63, Math.round(distC * 1.6))));
                } else {
                  bg.d[y * n + x] = NP.bg[1 + (K.hash(cellId, 1, lg.seed) < 0.35 ? 1 : 0)];
                }
              } else {
                bg.d[y * n + x] = NP.bg[0];
              }
            }
            lg.hexPts = hexPts;
            // Lattice-specific architectural framing
            if (lg.latK === 'Hex Dome') {
              K.ell(bg, 25, 19, 23, 22, (x, y, nx, ny) => (y < FY && Math.abs(nx * nx + ny * ny - 0.94) < 0.08 ? NP.hex[2] : 0));
              for (let k = 0; k < 12; k++) {
                const sx = (K.hash(k, 4, lg.seed) * n) | 0, sy = (K.hash(k, 5, lg.seed) * 18) | 0;
                if (Math.hypot(sx - 25, sy - 19) > 23) put(bg, sx, sy, NP.hex[3]);
              }
            } else if (lg.latK === 'Holo Chamber') {
              // Twin floating glowing hexagonal holo-panels flanking the chamber
              for (const [px2, py2] of [[8, 12], [41, 11]]) {
                K.ell(bg, px2, py2, 6, 6, (x, y, nx, ny) => {
                  const md = Math.max(Math.abs(nx), Math.abs(nx) * 0.5 + Math.abs(ny) * 0.86);
                  return md > 0.85 && md < 1.02 ? NP.hex[2] : md <= 0.85 ? NP.bg[2] : 0;
                });
              }
            }
            pool(bg, 25, 19, 24, 18, NP.key, 0.16, 3);
          }
          d.set(BG);

          // Traveling futuristic energy pulses racing crisply along the hex-cell seams (subtle so player pops!)
          const waveR = ((t * 16 + (manualBow ? dragBow * 12 : 0)) % 56);
          const wave2 = ((t * 16 + 28) % 56);
          const pts = lg.hexPts;
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i], dist = p & 127;
            const d1 = Math.abs(dist - waveR), d2 = Math.abs(dist - wave2);
            if (d1 < 2.6 || d2 < 2.0) {
              const x = (p >> 7) & 127, y = p >> 14;
              d[y * n + x] = (d1 < 1.1 || d2 < 0.9) ? NP.hex[2] : NP.hex[1];
            }
          }
          // Self-assembling floating hex-tiles docking at top corners!
          for (let k = 0; k < 4; k++) {
            const ph = (t * 0.8 + k * 0.25) % 1;
            const tx2 = k < 2 ? Math.round(3 + k * 6 + ph * 4) : Math.round(45 - (k - 2) * 6 - ph * 4);
            const ty2 = Math.round(3 + (k & 1) * 5 + Math.sin(t * 3 + k) * 1.2);
            rect(g, tx2 - 1, ty2 - 1, 3, 3, NP.bg[2]);
            put(g, tx2 - 1, ty2 - 1, NP.hex[2]); put(g, tx2 + 1, ty2 - 1, NP.hex[2]); put(g, tx2, ty2, ph > 0.7 ? NP.acc[3] : NP.hex[3]);
          }

          // Floating Holographic Sheet-Music Stand on right (pulses/glitches on tap!)
          const SX = 44, flipA = t - flipT;
          line(g, SX, 31, SX, 45, NP.hex[1]);
          rect(g, SX - 3, 45, 7, 1, NP.hex[2]);
          rect(L, SX - 5, 22, 10, 9, NP.bg[2]);
          rect(L, SX - 5, 22, 10, 1, NP.hex[3]); rect(L, SX - 5, 30, 10, 1, NP.hex[2]);
          for (let r = 0; r < 3; r++) {
            const wBar = 3 + ((Math.floor(t * 6 + r * 2) + (flipA >= 0 && flipA < 0.6 ? 4 : 0)) % 5);
            rect(L, SX - 4, 24 + r * 2, wBar, 1, r === 1 ? NP.acc[2] : NP.hex[3]);
          }
          commitBox(g, L, NP.hex[1], SX - 6, 21, SX + 6, 32);

          // Futuristic Companion Drone / Cyber-Listener on the left!
          const petA = t - petT, petOn = petA >= 0 && petA < 1.3;
          if (lg.droneK === 'Hex Cat-Bot') {
            const cx2 = 9, cy2 = 41;
            K.ell(L, cx2, cy2, 3.6, 4.0, (x, y, nx, ny) => (nx < -0.45 ? NP.hex[2] : NP.bg[2]));
            K.ell(L, cx2 + 1, cy2 - 4, 2.8, 2.5, (x, y, nx, ny) => (nx < -0.35 ? NP.hex[2] : NP.bg[3]));
            if (wince) { rect(L, cx2 - 2, cy2 - 6, 2, 1, NP.acc[2]); rect(L, cx2 + 3, cy2 - 6, 2, 1, NP.acc[2]); }
            else { put(L, cx2, cy2 - 7, NP.hex[3]); put(L, cx2 + 3, cy2 - 7, NP.hex[3]); }
            rect(L, cx2, cy2 - 4, 4, 1, wince ? NP.acc[3] : petOn ? NP.acc[2] : NP.hex[3]);
            commitBox(g, L, inkC, 3, 32, 16, 46);
          } else if (lg.droneK === 'Holo-Drone') {
            const dx2 = 10, dy2 = Math.round(28 + Math.sin(t * 3.2) * 2.5 - (petOn ? 3 : 0));
            K.ell(L, dx2, dy2, 4.2, 4.2, (x, y, nx, ny) => {
              const r = Math.hypot(nx, ny);
              if (r > 0.78) return NP.hex[2];
              if (r < 0.35) return wince ? NP.acc[3] : NP.hex[3];
              return NP.bg[2];
            });
            commitBox(g, L, inkC, dx2 - 6, dy2 - 6, dx2 + 6, dy2 + 6);
            pool(g, dx2, dy2, 7, 7, NP.key, 0.22, 2);
          } else {
            // Orbiting Nano-Swarm of glowing hex shards!
            const scx = 10, scy = 31;
            for (let k = 0; k < 5; k++) {
              const a = t * (wince ? 7 : 2.4) + k * 1.256;
              const rad = wince ? 7 : petOn ? 3.5 : 5;
              const sx = Math.round(scx + Math.cos(a) * rad), sy = Math.round(scy + Math.sin(a) * rad * 0.8);
              rect(g, sx - 1, sy - 1, 2, 2, (k & 1) ? NP.acc[2] : NP.hex[2]);
              put(g, sx, sy, NP.hex[3]);
            }
          }

          // Cyber-Weave Nano-Suit Violinist + Hard-Light Plasma Violin & Bow!
          const nDress = [NP.bg[0], NP.bg[2], NP.bg[3], NP.hex[2]];
          const nSkin = [NP.bg[1], NP.bg[3], NP.hex[1], NP.hex[3]];
          const nHair = [NP.bg[0], NP.bg[2], NP.hex[2]];
          const nVarn = [NP.bg[0], NP.hex[0], NP.hex[1], NP.hex[2], NP.hex[3]];
          drawPlayer({ t, tl, si, u, wince, happy, dress: nDress, vSkin: nSkin, vHair: nHair, varn: nVarn, bowCol: NP.acc[2], hairCol: NP.hex[3], inkC, cheekC: 0, manualBow, bowPos: dragBow });
          // Crisp futuristic glowing visor across violinist's face
          rect(g, 21, 10, 6, 2, wince ? NP.acc[3] : NP.hex[3]);
          put(g, 22, 10, NP.acc[3]);

          // Geometric glowing hex-pulse notes rising from the strings!
          const showHexNote = (a, sour, drift) => {
            if (a < 0 || a > 2.8) return;
            const x = Math.round(29 + drift * 13 + Math.sin(a * 3.5 + drift * 4) * 1.8), y = Math.round(14 - a * 4.6);
            if (y < 1) return;
            const c = sour ? NP.acc[2] : NP.hex[2];
            put(g, x, y, NP.hex[3]); put(g, x - 1, y, c); put(g, x + 1, y, c); put(g, x, y - 1, c); put(g, x, y + 1, c);
          };
          for (let k = Math.max(0, si - 5); k <= si; k++) showHexNote(tl - STR[k].at, STR[k].sour, STR[k].drift);
          for (const un of userNotes) showHexNote(t - un.t, un.sour, (un.x0 - 28) / 14);
          return;
        }

        // =========================================================================
        // LEGENDARY 1: PULSE CADENZA (Tron-like — Pulse Arena)
        // =========================================================================
        if (leg && leg.id === 1) {
          const PP = lg.P, inkC = PP.void[0], FYP = 35;
          if (!BG) {
            BG = new Uint32Array(n * n); const bg = { n, d: BG };
            // Pitch-deep obsidian-indigo Tron arena void!
            for (let y = 0; y < n; y++) {
              const c = y < FYP ? PP.void[y < 14 ? 0 : y < 26 ? 1 : 2] : PP.void[0];
              rect(bg, 0, y, n, 1, c);
            }
            // Distinct Pulse Arena Stage Architecture
            if (lg.stK === 'Coliseum Rings') {
              // Stacked glowing stadium arena tiers & vertical laser pylons
              for (const ty2 of [9, 17, 25]) {
                rect(bg, 0, ty2, n, 1, PP.neon[0]);
                for (let x = 2; x < n; x += 6) rect(bg, x, ty2, 3, 1, PP.neon[1]);
              }
              for (const px2 of [4, 15, 35, 45]) {
                rect(bg, px2, 0, 1, FYP, PP.neon[1]);
                put(bg, px2, 8, PP.rival[2]); put(bg, px2, 24, PP.neon[3]);
              }
            } else if (lg.stK === 'Disc Portal') {
              // Giant glowing concentric Tron Identity-Disc rings behind the violinist!
              for (const [r, col] of [[21, PP.neon[1]], [16, PP.neon[2]], [11, PP.rival[2]]]) {
                K.ell(bg, 25, 20, r, r, (x, y, nx, ny) => (y < FYP && Math.abs(nx * nx + ny * ny - 0.92) < 0.08 ? col : 0));
              }
              pool(bg, 25, 20, 18, 16, PP.key, 0.22, 3);
            } else {
              // Converging diagonal neon light-wall bay
              for (let k = 0; k < 4; k++) {
                line(bg, 0, 4 + k * 7, 18, 14 + k * 5, k === 1 ? PP.rival[2] : PP.neon[1]);
                line(bg, n - 1, 4 + k * 7, 32, 14 + k * 5, k === 1 ? PP.rival[2] : PP.neon[1]);
              }
              line(bg, 18, 0, 18, FYP, PP.neon[2]); line(bg, 32, 0, 32, FYP, PP.neon[2]);
            }
            // Glowing perspective hexagonal energy arena floor!
            rect(bg, 0, FYP, n, 1, PP.neon[3]);
            pool(bg, 25, FYP, 26, 5, PP.key, 0.26, 3);
            for (let y = FYP + 1; y < n; y++) {
              const fy2 = y - FYP, scaleX = 5 + fy2 * 0.45;
              const row = Math.floor(fy2 / 3);
              for (let x = 0; x < n; x++) {
                const hx2 = ((x - 25) / scaleX) + (row & 1) * 0.5;
                const fx2 = Math.abs(hx2 - Math.round(hx2));
                if (fy2 % 3 === 0 || fx2 > 0.41) bg.d[y * n + x] = PP.neon[0];
              }
            }
          }
          d.set(BG);

          // Expanding neon shockwave rings radiating across the hex arena floor!
          const sw1 = ((t * 1.4) % 1), sw2 = ((t * 1.4 + 0.5) % 1);
          const drawRing = (ph, col) => {
            const rx = 5 + ph * 22, ry = 1.6 + ph * 7.5;
            K.ell(g, 25, 42, rx, ry, (x, y, nx, ny) => (y >= FYP && Math.abs(nx * nx + ny * ny - 0.88) < 0.14 ? col : 0));
          };
          drawRing(sw1, PP.neon[3]);
          if (lg.wvK === 'Shock Rings' || manualBow || (t - flipT) < 1.2) drawRing(sw2, PP.rival[2]);
          if (manualBow || (t - squeakT) < 0.6) pool(g, 25, 42, 18, 6, PP.key, 0.25, 2);

          // Distinct Wave Light-Trail / Arc Bolt effects!
          const down = (si & 1) === 0;
          const kkB = manualBow ? (2 + 16 * dragBow) : (3 + 14 * (down ? ease(u) : 1 - ease(u)));
          const tipX = CON[0] + (BOW - kkB) * bx, tipY = CON[1] + (BOW - kkB) * by;
          if (lg.wvK === 'Light Ribbons') {
            // Sweeping luminous hard-light ribbon arcing behind the bow tip!
            for (let k = 1; k <= 8; k++) {
              const lx = Math.round(tipX + Math.sin(t * 5 - k * 0.45) * 4 + k * 0.7);
              const ly = Math.round(tipY - k * 0.9 + Math.cos(t * 4 - k * 0.4) * 2);
              put(g, lx, ly, k < 3 ? PP.neon[4] : k < 6 ? PP.neon[2] : PP.rival[2]);
              put(g, lx + 1, ly, PP.neon[1]);
            }
          } else if (lg.wvK === 'Arc Bolts') {
            // Crackling neon laser arcs jumping from violin to arena pylons
            const bSt = Math.floor(t * 12);
            const mx = Math.round(35 + (K.hash(1, bSt, lg.seed) - 0.5) * 6), my = Math.round(14 + (K.hash(2, bSt, lg.seed) - 0.5) * 6);
            line(g, Math.round(CON[0]), Math.round(CON[1]), mx, my, PP.neon[3]);
            line(g, mx, my, 46, 10, PP.rival[2]);
          }

          // Wireframe Holo-Stand on right
          const SX = 44;
          line(g, SX, 31, SX, 45, PP.neon[1]);
          rect(L, SX - 5, 22, 10, 9, PP.void[1]);
          rect(L, SX - 5, 22, 10, 1, PP.neon[3]); rect(L, SX - 5, 30, 10, 1, PP.neon[3]);
          for (let r = 0; r < 3; r++) rect(L, SX - 4, 24 + r * 2, 8, 1, (r === 1 && (t - flipT) < 1.2) ? PP.rival[3] : PP.neon[2]);
          commitBox(g, L, PP.neon[2], SX - 6, 21, SX + 6, 32);

          // Tron Wireframe Cyber-Cat Listener on the left arena ring!
          const petA = t - petT, petOn = petA >= 0 && petA < 1.3;
          K.ell(L, 9, 41, 3.4, 3.8, (x, y, nx, ny) => PP.void[1]);
          K.ell(L, 10, 37, 2.6, 2.3, (x, y, nx, ny) => PP.void[1]);
          if (wince) { rect(L, 7, 35, 2, 1, PP.rival[3]); rect(L, 12, 35, 2, 1, PP.rival[3]); }
          else { put(L, 9, 34, PP.neon[3]); put(L, 12, 34, PP.neon[3]); }
          rect(L, 9, 37, 3, 1, wince ? PP.rival[3] : petOn ? PP.neon[4] : PP.neon[3]);
          commitBox(g, L, wince ? PP.rival[2] : PP.neon[2], 4, 32, 16, 46);

          // Tron Light-Suit Violinist (deep obsidian silhouette with razor-bright neon edges & visor!)
          const pDress = [PP.void[0], PP.void[1], PP.void[2], PP.neon[2]];
          const pSkin = [PP.void[0], PP.void[2], PP.neon[1], PP.neon[3]];
          const pHair = [PP.void[0], PP.void[2], PP.neon[2]];
          const pVarn = [PP.void[0], PP.neon[0], PP.neon[1], PP.neon[2], PP.neon[4]];
          drawPlayer({ t, tl, si, u, wince, happy, dress: pDress, vSkin: pSkin, vHair: pHair, varn: pVarn, bowCol: PP.rival[2], hairCol: PP.neon[4], inkC: PP.neon[1], cheekC: 0, manualBow, bowPos: dragBow });
          // Razor Tron Visor + trailing bow-tip neon flash
          rect(g, 21, 10, 6, 2, wince ? PP.rival[3] : PP.neon[4]);
          put(g, Math.round(tipX), Math.round(tipY), PP.neon[4]);

          // Laser neon notes & arena pulse bursts!
          const showPulseNote = (a, kind, drift, sour) => {
            if (a < 0 || a > 2.6) return;
            const x = Math.round(28 + drift * 14 + Math.sin(a * 3.2) * 1.4), y = Math.round(14 - a * 4.4);
            if (y < 2) return;
            K.blit(L, kind ? NOTE1 : STAR4, x, y, { '#': sour ? PP.rival[3] : PP.neon[4] });
            commitBox(g, L, sour ? PP.rival[1] : PP.neon[1], x - 2, y - 2, x + 7, y + 7);
          };
          for (let k = Math.max(0, si - 4); k <= si; k++) showPulseNote(tl - STR[k].at, STR[k].kind, STR[k].drift, STR[k].sour);
          for (const un of userNotes) showPulseNote(t - un.t, un.kind, (un.x0 - 28) / 14, un.sour);
          return;
        }

        // =========================================================================
        // LEGENDARY 2: TUNGSTEN ARIA (Metal — Heavy Gunmetal Mecha-Steel)
        // =========================================================================
        if (leg && leg.id === 2) {
          const TP2 = lg.P, st = TP2.steel, rm = TP2.rim, inkC = st[0];
          if (!BG) {
            BG = new Uint32Array(n * n); const bg = { n, d: BG };
            // Heavy armored gunmetal bulkhead & bolted deck floor
            rect(bg, 0, 0, n, n, st[0]);
            if (lg.armK === 'Blast Bulkhead') {
              // Massive bolted armored steel bulkhead slabs + tall glowing tungsten slit viewport on left!
              vpArmorSlab(bg, 1, 1, 18, 17, st, st[4]);
              vpArmorSlab(bg, 20, 1, 29, 17, st, st[4]);
              vpArmorSlab(bg, 1, 19, 18, 17, st, st[3]);
              vpArmorSlab(bg, 20, 19, 29, 17, st, st[3]);
              // Blinding vertical tungsten floodlight aperture carved into the left armored wall!
              rect(bg, 5, 4, 6, 26, st[0]);
              rect(bg, 6, 5, 4, 24, rm[2]);
              rect(bg, 7, 5, 2, 24, rm[3]);
              for (let y = 9; y < 28; y += 5) rect(bg, 6, y, 4, 1, st[1]); // armored louver bars
              pool(bg, 10, 16, 24, 20, TP2.key, 0.24, 4);
            } else if (lg.armK === 'Ribbed Hull') {
              // Heavy horizontal chamfered steel armor ribs + recessed bright tungsten light strips
              for (let r = 0; r < 5; r++) {
                vpArmorSlab(bg, 1, r * 7 + 1, 48, 6, st, r < 2 ? rm[2] : st[4]);
              }
              // Recessed vertical tungsten floodlight strips left & right
              for (const lx of [5, 43]) {
                rect(bg, lx, 3, 2, 31, rm[2]); rect(bg, lx, 3, 1, 31, rm[3]);
              }
              pool(bg, 12, 16, 22, 18, TP2.key, 0.22, 3);
            } else {
              // Interlocking offset Vault Slabs + armored circular tungsten porthole floodlight!
              vpArmorSlab(bg, 1, 1, 23, 12, st, st[4]); vpArmorSlab(bg, 25, 1, 24, 12, st, st[4]);
              vpArmorSlab(bg, 1, 14, 14, 11, st, st[4]); vpArmorSlab(bg, 16, 14, 20, 11, st, st[3]); vpArmorSlab(bg, 37, 14, 12, 11, st, st[3]);
              vpArmorSlab(bg, 1, 26, 24, 10, st, st[3]); vpArmorSlab(bg, 26, 26, 23, 10, st, st[3]);
              // Bolted circular tungsten floodlight viewport on upper-left!
              K.ell(bg, 11, 13, 7.5, 7.5, (x, y, nx, ny) => {
                const r = Math.hypot(nx, ny);
                if (r > 0.78) return ny < 0 ? st[4] : st[1];
                return r < 0.45 ? rm[3] : rm[2];
              });
              for (let k = 0; k < 6; k++) { const a = k * 1.047; put(bg, Math.round(11 + Math.cos(a) * 6.5), Math.round(13 + Math.sin(a) * 6.5), st[0]); }
              pool(bg, 11, 13, 22, 20, TP2.key, 0.26, 4);
            }
            // Heavy bolted armored steel floor slabs!
            for (let fx = 0; fx < n; fx += 12) vpArmorSlab(bg, fx, FY, 12, n - FY, st, rm[2]);
          }
          d.set(BG);

          // Distinct dynamic Tungsten Rim lighting / Heat Vent / Searchlight!
          if (lg.rimK === 'Searchlight') {
            const sweep = Math.sin(t * 0.9) * 5;
            for (let y = 4; y < n; y++) {
              const bx0 = Math.max(0, Math.round(6 + sweep + y * 0.45)), bx1 = Math.min(n - 1, bx0 + 10 + (y >> 2));
              for (let x = bx0; x <= bx1; x++) addAt(g, x, y, TP2.key, 0.14);
            }
          } else if (lg.rimK === 'Heat Vent') {
            const heat = 0.55 + 0.45 * Math.sin(t * 4.2);
            for (const vx of [11, 23, 35]) {
              rect(g, vx, FY + 1, 2, n - FY - 2, heat > 0.7 ? rm[3] : rm[2]);
              pool(g, vx + 1, FY + 5, 5, 5, TP2.key, 0.18 * heat, 2);
            }
          }

          // Riveted Gunmetal Sheet-Music Lectern on right
          const SX = 44;
          rect(g, SX - 1, 31, 2, 15, st[2]); put(g, SX - 1, 31, rm[2]);
          vpArmorSlab(L, SX - 5, 22, 10, 9, st, rm[2]);
          for (let r = 0; r < 3; r++) rect(L, SX - 3, 24 + r * 2, 6, 1, (t - flipT) < 0.8 ? rm[3] : rm[1]);
          commitBox(g, L, inkC, SX - 6, 21, SX + 6, 32);

          // Bolted Gunmetal Armored Cat-Droid Listener on left!
          const petA = t - petT, petOn = petA >= 0 && petA < 1.3;
          K.ell(L, 9, 41, 3.6, 4.0, (x, y, nx, ny) => (nx < -0.55 ? rm[3] : nx < 0 ? st[3] : st[1]));
          K.ell(L, 10, 36.5, 2.8, 2.5, (x, y, nx, ny) => (nx < -0.5 ? rm[3] : st[2]));
          if (wince) { rect(L, 7, 34, 2, 1, st[4]); rect(L, 12, 34, 2, 1, st[4]); }
          else { put(L, 8, 33, rm[2]); put(L, 11, 33, rm[2]); }
          put(L, 10, 36, rm[3]); put(L, 12, 36, rm[3]);
          put(L, 8, 41, st[4]); // shoulder rivet
          commitBox(g, L, inkC, 4, 31, 16, 46);
          if (petOn) pool(g, 10, 36, 7, 7, TP2.key, 0.25, 2);

          // Armored Mecha-Steel Violinist with blinding tungsten left-edge rim light & bright machined-chrome steel violin!
          const mDress = [st[0], st[1], st[2], rm[3]]; // left rim lights up hot tungsten!
          const mSkin = [st[0], st[2], st[3], rm[3]];
          const mHair = [st[0], st[2], rm[2]];
          const mVarn = [st[0], st[2], st[4], rm[2], rm[3]];
          drawPlayer({ t, tl, si, u, wince, happy, dress: mDress, vSkin: mSkin, vHair: mHair, varn: mVarn, bowCol: st[4], hairCol: rm[3], inkC, cheekC: 0, manualBow, bowPos: dragBow });
          // Armored mecha helmet specular brow + glowing tungsten optic slit
          rect(g, 21, 7, 5, 1, rm[3]);
          rect(g, 21, 10, 6, 1, wince ? rm[1] : rm[3]);

          // Hot Tungsten Forge Sparks showering off the steel bow-on-steel-strings!
          const sparkCnt = (lg.rimK === 'Forge Sparks' || wince || manualBow) ? 7 : 3;
          for (let k = 0; k < sparkCnt; k++) {
            const ph = (t * 2.8 + k * 0.19) % 1;
            const sx2 = Math.round(CON[0] + (K.hash(k, 3, lg.seed) - 0.35) * 14 * ph);
            const sy2 = Math.round(CON[1] - 3 * ph + ph * ph * 11);
            put(g, sx2, sy2, ph < 0.45 ? rm[3] : rm[2]);
          }

          // Gleaming molten-tungsten notes rising into the armored bay!
          const showSteelNote = (a, kind, drift, sour) => {
            if (a < 0 || a > 2.6) return;
            const x = Math.round(29 + drift * 13 + Math.sin(a * 3) * 1.4), y = Math.round(14 - a * 4.4);
            if (y < 2) return;
            noteAt(L, kind, x, y, sour ? rm[1] : rm[3]);
            commitBox(g, L, inkC, x - 2, y - 2, x + 7, y + 7);
          };
          for (let k = Math.max(0, si - 4); k <= si; k++) showSteelNote(tl - STR[k].at, STR[k].kind, STR[k].drift, STR[k].sour);
          for (const un of userNotes) showSteelNote(t - un.t, un.kind, (un.x0 - 28) / 14, un.sour);
          return;
        }

        // =========================================================================
        // STANDARD VIOLIN PRACTICE
        // =========================================================================
        if (!BG) {
          BG = new Uint32Array(n * n); const bg = { n, d: BG }, bd = BG;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c;
            if (y < FY) {
              if (wallK === 'Walnut') c = y === FY - 2 ? WL[3] : y === FY - 1 ? WL[0] : (y >= 24 ? ((x % 7 === 0 || y === 24) ? WL[0] : WL[1]) : ((x % 9 === 0) ? WL[1] : WL[2]));
              else c = y === FY - 2 ? WL[3] : y === FY - 1 ? WL[0] : (x % 9 === 0 && y > 2) ? WL[1] : WL[2];
            } else {
              const r = (y - FY) / 3 | 0;
              c = (y - FY) % 3 === 0 ? VP_FLOOR[0] : ((x + r * 13) % 19 === 0 ? VP_FLOOR[0] : VP_FLOOR[1 + (r & 1)]);
            }
            bd[y * n + x] = c;
          }
          // Window (sash or arched)
          for (let y = WY0; y <= WY1; y++) for (let x = W0; x <= W1; x++) {
            if (winArch && y < WY0 + 6 && Math.hypot((x - 11.5) / 8.5, (y - (WY0 + 6)) / 6) > 1.02) continue;
            const v = (y - WY0) / (WY1 - WY0);
            let c = LT.sky[v < 0.35 ? 0 : v < 0.7 ? 1 : 2];
            if (LT.night || outK === 'Stars') {
              c = VP_LIGHTS.Evening.sky[v < 0.35 ? 0 : v < 0.7 ? 1 : 2];
              if (K.hash(x, y, seed + 5) < 0.045 && y < WY0 + 14) c = hx('#fff4cc');
              if (Math.hypot(x - 16, y - 9) < 2.6 && Math.hypot(x - 17.2, y - 8.4) > 2.2) c = hx('#ffe8a0');
            }
            if (outK === 'Tree') {
              const tr = Math.hypot((x - 15) / 7, (y - 15) / 7.5) + K.hash(x >> 1, y >> 1, 11) * 0.25;
              if (tr < 1) c = LT.night ? hx('#1a3228') : (tr < 0.55 && x < 15 ? hx('#5a9a4a') : hx('#3a7a3e'));
              if (x >= 14 && x <= 15 && y > 20) c = hx('#4a3020');
              if (y > 24) c = LT.night ? hx('#142a22') : hx('#4a8a40');
            } else if (outK === 'Blossom') {
              const tr = Math.hypot((x - 14) / 8, (y - 14) / 7) + K.hash(x >> 1, y >> 1, 13) * 0.25;
              if (tr < 1) c = (x + y) % 3 === 0 ? hx('#ffd6e0') : hx('#e48ca4');
              if (x >= 14 && x <= 15 && y > 19) c = hx('#4e2e24');
            } else if (outK === 'Roofs') {
              const rh = 18 + ((x / 5 | 0) % 3) * 2 + Math.abs((x % 5) - 2) * -1;
              if (y > rh) c = (y === rh + 1) ? hx('#a85a40') : hx('#7a3e30');
              if (y > 24) c = hx('#565460');
            } else if (outK === 'Snow') {
              const rh = 19 + ((x / 6 | 0) % 2) * 2;
              if (y > rh) c = y <= rh + 2 ? hx('#f4f6fa') : hx('#c8ccd8');
            } else if (outK === 'Rain') {
              const rh = 20 + ((x / 6 | 0) % 2) * 2;
              if (y > rh) c = hx('#364050');
            }
            bd[y * n + x] = c;
          }
          rect(bg, W0 - 1, WY0 - 1, W1 - W0 + 3, 1, VP_FRAME[1]); rect(bg, W0 - 1, WY1 + 1, W1 - W0 + 3, 1, VP_FRAME[0]);
          rect(bg, W0 - 1, WY0, 1, WY1 - WY0 + 1, VP_FRAME[1]); rect(bg, W1 + 1, WY0, 1, WY1 - WY0 + 1, VP_FRAME[0]);
          rect(bg, 11, WY0, 2, WY1 - WY0 + 1, VP_FRAME[2]); rect(bg, W0, 15, W1 - W0 + 1, 2, VP_FRAME[2]);
          rect(bg, W0 - 2, WY1 + 2, W1 - W0 + 5, 2, VP_FRAME[1]); rect(bg, W0 - 2, WY1 + 3, W1 - W0 + 5, 1, VP_FRAME[0]);
          const CUR = K.tones(TP[1]);
          for (let y = 0; y < WY1 + 4; y++) { rect(bg, 0, y, 2, 1, (y & 1) ? CUR[1] : CUR[2]); rect(bg, W1 + 2, y, 2, 1, CUR[1]); put(bg, W1 + 2, y, CUR[2]); }
          // Sun patch OR Evening brass reading lamp on the right!
          if (LT.night) {
            // Standing warm brass floor lamp behind music stand!
            line(bg, 47, 14, 47, 45, hx('#7c5624'));
            rect(bg, 43, 10, 7, 4, hx('#d88c3a')); rect(bg, 44, 14, 5, 1, hx('#fff2b8'));
            pool(bg, 44, 18, 22, 20, LT.sun, 0.3, 4);
            pool(bg, 32, 41, 16, 6, LT.sun, 0.22, 3);
          } else if (LT.k > 0.8) {
            for (let y = FY + 1; y < n; y++) {
              const sh = (y - FY) * 0.9, a = 6 + sh, b = 23 + sh;
              for (let x = Math.round(a); x < Math.round(b); x++) { if (Math.abs(x - (a + b) / 2) < 1) continue; addAt(bg, x, y, LT.sun, 0.28 * LT.k); }
            }
            for (let y = WY0; y < FY; y++) for (let x = W1 + 4; x < W1 + 4 + (y - WY0) * 0.5 && x < n; x++) addAt(bg, x, y, LT.sun, 0.05);
            pool(bg, 11.5, 16, 16, 16, LT.sun, 0.08 * LT.k, 3);
          } else {
            pool(bg, 11.5, 16, 16, 16, LT.sun, 0.08 * LT.k, 3);
          }
          // Music stand base
          const SX = 44;
          line(bg, SX, 31, SX, 45, VP_EBONY); line(bg, SX, 45, SX - 3, 47, VP_EBONY); line(bg, SX, 45, SX + 3, 47, VP_EBONY);
          // Extra Floor Rug visual diversity trait
          if (vpRug === 'Persian Red') {
            for (let y = FY + 3; y < n - 1; y++) for (let x = 14; x < 44; x++) {
              const bd2 = y === FY + 3 || y === n - 2 || x === 14 || x === 43;
              const in2 = y === FY + 4 || y === n - 3 || x === 15 || x === 42;
              put(bg, x, y, bd2 ? hx('#4e1418') : in2 ? hx('#d8a642') : ((x + y) % 4 === 0 ? hx('#9e2c32') : hx('#781e24')));
            }
          } else if (vpRug === 'Braided Oval') {
            K.ell(bg, 29, FY + 6.5, 14, 4.2, (x, y, nx, ny) => {
              const r = Math.hypot(nx, ny);
              return r > 0.78 ? hx('#4c6e54') : r > 0.52 ? hx('#d8c8a4') : r > 0.28 ? hx('#8a6042') : hx('#e8dcc0');
            });
          } else if (vpRug === 'Teal Runner') {
            for (let y = FY + 3; y < n - 1; y++) for (let x = 16; x < 43; x++) {
              const bd2 = x === 16 || x === 42 || y === FY + 3 || y === n - 2;
              put(bg, x, y, bd2 ? hx('#d8a244') : ((x % 3 === 0 && (y & 1)) ? hx('#2a7874') : hx('#1a5254')));
            }
          } else if (vpRug === 'Star Patchwork') {
            for (let y = FY + 3; y < n - 1; y++) for (let x = 14; x < 44; x++) {
              const sq = (((x - 14) >> 2) + ((y - FY) >> 1)) & 1;
              put(bg, x, y, sq ? hx('#283c64') : hx('#c8b896'));
            }
          }
          // Static part of Accent trait (Potted Fern or Music Folios)
          if (vpAcc === 'Potted Fern') {
            rect(bg, 4, WY1 - 2, 4, 4, hx('#a85032')); rect(bg, 3, WY1 - 2, 6, 1, hx('#c86844'));
            K.ell(bg, 6, WY1 - 4, 3.6, 2.2, (x, y) => ((x + y) & 1 ? hx('#2c743e') : hx('#489c52')));
          } else if (vpAcc === 'Music Folios') {
            rect(bg, 15, WY1 - 1, 6, 3, hx('#7e262e')); rect(bg, 16, WY1 - 1, 4, 1, hx('#e0c482'));
            rect(bg, 16, WY1 - 3, 5, 2, hx('#2a4e76')); rect(bg, 17, WY1 - 3, 3, 1, hx('#f0e6d0'));
          }
        }

        d.set(BG);
        // Animated outside weather in window + tap gust!
        if (outK === 'Snow' || outK === 'Blossom') {
          const fc = outK === 'Snow' ? hx('#f4f8ff') : hx('#ffd6e4');
          const gust = (t - gustT) < 1.5 ? 6 : 0;
          for (let k = 0; k < 8; k++) {
            const sx = W0 + 1 + ((k * 5.3 + t * (1 + gust)) % 16), sy = WY0 + ((t * (2.2 + gust * 0.5) + k * 3.7) % (WY1 - WY0));
            put(g, Math.round(sx), Math.round(sy), fc);
          }
        } else if (outK === 'Rain') {
          for (let k = 0; k < 9; k++) {
            const rx = W0 + 1 + ((k * 4.7 + t * 5) % 16), ry = WY0 + ((t * 14 + k * 3.1) % (WY1 - WY0 - 1));
            put(g, Math.round(rx), Math.round(ry), hx('#a8c4e4')); put(g, Math.round(rx) - 1, Math.round(ry) + 1, hx('#7c98ba'));
          }
        }
        if ((t - gustT) >= 0 && (t - gustT) < 1.4) {
          const ga = t - gustT;
          for (let k = 0; k < 3; k++) {
            const bx2 = Math.round(W0 + 1 + ga * 14 + k * 3), by2 = Math.round(WY0 + 4 + k * 4 + Math.sin(ga * 14 + k) * 1.5);
            if (bx2 >= W0 && bx2 <= W1) { put(g, bx2, by2, hx('#2a2232')); put(g, bx2 - 1, by2 - 1, hx('#2a2232')); put(g, bx2 + 1, by2 - 1, hx('#2a2232')); }
          }
        }

        // Music stand sheet (flutters when tapped!)
        const SX = 44, flipA = t - flipT;
        rect(L, SX - 5, 22, 11, 9, hx('#2a2430'));
        rect(L, SX - 4, 22, 9, 8, VP_PAPER[1]);
        for (let r = 0; r < 3; r++) {
          rect(L, SX - 4, 23 + r * 2.5, 9, 1, hx('#9a9080'));
          for (let k = 0; k < 3; k++) if (K.hash(k, r, 5) < 0.7) put(L, SX - 3 + k * 3 + r, 23 + r * 2.5 + (k & 1), hx('#3a3040'));
        }
        if (flipA >= 0 && flipA < 0.55) {
          const fw = Math.max(1, Math.round(Math.cos(flipA / 0.55 * Math.PI) * 4));
          rect(L, SX - Math.abs(fw), 21, Math.abs(fw) + 1, 8, hx('#fffaf0'));
        }
        commitBox(g, L, INK, SX - 7, 19, SX + 7, 32);

        // ---- the listener (Cat / Parent / Sleepy Dog / Songbird)
        const petA = t - petT, petOn = petA >= 0 && petA < 1.3;
        if (whoK === 'Cat') {
          const cx2 = catSill ? 15 : 9, cy2 = catSill ? 25 : 41, flat = wince, tail = Math.sin(t * (petOn ? 5 : 1.4)) * 0.9;
          K.ell(L, cx2, cy2 + 1, 3.6, 4.2, (x, y, nx, ny) => (nx < -0.4 ? CT[3] : ny > 0.5 ? CT[1] : CT[2]));
          K.ell(L, cx2 + 1.5, cy2 - 4, 3, 2.7, (x, y, nx, ny) => (nx < -0.3 ? CT[3] : CT[2]));
          const ey = Math.round(cy2 - 4);
          if (flat) { rect(L, cx2 - 3, ey - 2, 3, 1, CT[1]); rect(L, cx2 + 3, ey - 2, 3, 1, CT[1]); }
          else { put(L, cx2 - 1, ey - 3, CT[2]); put(L, cx2 - 1, ey - 4, CT[2]); put(L, cx2, ey - 3, CT[1]); put(L, cx2 + 3, ey - 3, CT[2]); put(L, cx2 + 3, ey - 4, CT[2]); put(L, cx2 + 4, ey - 3, CT[1]); }
          const blink = (t % 4.3) < 0.15 || flat || petOn;
          if (blink) { rect(L, cx2 + 1, ey, 1, 1, CT[0]); rect(L, cx2 + 3, ey, 1, 1, CT[0]); }
          else { put(L, cx2 + 1, ey, hx('#2a3010')); put(L, cx2 + 3, ey, hx('#2a3010')); put(L, cx2 + 1, ey - 1, hx('#a8c040')); put(L, cx2 + 3, ey - 1, hx('#a8c040')); }
          put(L, cx2 + 2, ey + 1, hx('#d87a80'));
          for (let k = 0; k < 9; k++) { const a = k / 8, tx = cx2 - 3 - a * 3 + Math.sin(a * 3 + tail) * a * 2, ty = cy2 + 4 - a * 7 * (0.6 + 0.3 * Math.sin(tail)); rect(L, Math.round(tx), Math.round(ty), 2, 1, k > 6 ? CT[3] : CT[1]); }
          commitBox(g, L, INK, cx2 - 10, cy2 - 10, cx2 + 7, cy2 + 6);
          if (flat) { put(g, cx2 + 1, cy2 - 9, VP_SOUR); put(g, cx2 + 1, cy2 - 10, VP_SOUR); put(g, cx2 + 1, cy2 - 12, VP_SOUR); }
        } else if (whoK === 'Dog') {
          // Sleepy flop-eared hound on a small woven rug, howls on sour notes & wags on pet!
          const DG = pal('#4c2c16 #7c4c26 #b0743e #dca062'), dx = 9, dy = 42;
          K.ell(g, dx + 1, dy + 3, 9, 2.5, (x, y, nx, ny) => ((x + y) % 3 === 0 ? hx('#8a3038') : hx('#5a2028')));
          K.ell(L, dx, dy + 1, 5.2, 3.2, (x, y, nx, ny) => (ny < -0.2 ? DG[3] : DG[2]));
          K.ell(L, dx + 4.5, dy - (wince ? 3.5 : 2), 3.1, 2.7, (x, y, nx, ny) => (nx < 0 ? DG[3] : DG[2]));
          // Floppy ear
          rect(L, dx + 2, dy - (wince ? 3 : 2), 2, 4, DG[1]);
          // Nose & howling mouth on sour note!
          put(L, dx + 7, dy - (wince ? 4 : 2), INK);
          if (wince) rect(L, dx + 6, dy - 3, 2, 2, hx('#3a1418'));
          else put(L, dx + 5, dy - 2, INK);
          // Wagging tail
          const wag = Math.round(Math.sin(t * (petOn ? 14 : 4)) * 2);
          line(L, dx - 5, dy, dx - 7, dy - 3 + wag, DG[2]);
          commitBox(g, L, INK, 0, 34, 19, 47);
        } else if (whoK === 'Bird') {
          // Little songbird perched cleanly on the left windowsill (chirps along, puffs up on sour!)
          const bx2 = 8, by2 = 27 - (petOn ? Math.round(Math.abs(Math.sin(t * 12)) * 2) : 0);
          const br = wince ? 3.2 : 2.5;
          K.ell(L, bx2, by2, br, br * 0.9, (x, y, nx, ny) => (ny > 0.2 ? hx('#f0b848') : hx('#3a7cc0')));
          put(L, bx2 + 3, by2 - 1, hx('#e89430')); put(L, bx2 + 1, by2 - 1, INK);
          line(L, bx2 - 2, by2 + 1, bx2 - 5, by2 + 2, hx('#2a5a96'));
          commitBox(g, L, INK, bx2 - 6, by2 - 5, bx2 + 5, by2 + 5);
        } else {
          const CH = pal('#2a1a2e #44283e #603a52 #7c4e68'), SW = TOP_P, ph = 23;
          K.ell(L, 5, 30, 7.5, 9, (x, y, nx, ny) => (ny < -0.75 ? CH[3] : nx < -0.3 ? CH[2] : CH[1]));
          rect(L, 0, 36, 15, 14, CH[1]); rect(L, 0, 36, 15, 1, CH[3]); rect(L, 11, 33, 5, 17, CH[2]); rect(L, 11, 33, 5, 1, CH[3]); rect(L, 15, 34, 1, 16, CH[0]);
          for (let y = 27; y <= 37; y++) { const w0 = 2, w1 = 10 + (y > 33 ? (y - 33) * 0.8 : 0); for (let x = w0; x < w1; x++) put(L, x, y, x < 4 ? SW[2] : SW[1]); }
          rect(L, 9, 34, 7, 3, hx('#2e3446')); rect(L, 9, 34, 7, 1, hx('#465070')); rect(L, 14, 37, 3, 9, hx('#2e3446')); rect(L, 14, 46, 4, 2, hx('#1a1418'));
          rect(L, 5, ph + 3, 2, 2, pskin[1]);
          K.ell(L, 6, ph, 3.6, 3.8, (x, y, nx, ny) => (ny < -0.3 || (nx < -0.6 && ny < 0.5) ? (ny < -0.7 ? phair[2] : phair[1]) : nx < -0.2 ? pskin[3] : pskin[2]));
          if (wince) { rect(L, 6, ph, 2, 1, pskin[0]); put(L, 9, ph, pskin[0]); rect(L, 7, ph + 2, 2, 1, pskin[0]); }
          else { put(L, 7, ph, pskin[0]); put(L, 9, ph, pskin[0]); put(L, 8, ph + 2, pskin[0]); }
          const mugY = petOn ? 27 : 29;
          rect(L, 9, mugY, 3, 3, hx('#e8e0d0')); put(L, 12, mugY + 1, hx('#e8e0d0')); rect(L, 9, mugY, 3, 1, hx('#b04a3a')); rect(L, 7, mugY + 1, 2, 2, pskin[2]);
          commitBox(g, L, INK, 0, 17, 18, n - 1);
          if (!wince) for (let k = 0; k < 2; k++) { const sy = (mugY - 2) - ((t * 3 + k * 2) % 5); put(g, 10 + k + Math.round(Math.sin(t * 2 + k)), sy, hx('#d8d4d0')); }
        }

        // ---- the child + violin + bow
        drawPlayer({ t, tl, si, u, wince, happy, dress: TP, vSkin: skin, vHair: HR, varn: VP_VARN, bowCol: hx('#3a1a0c'), hairCol: VP_STR, inkC: INK, manualBow, bowPos: dragBow });

        // ---- Extra animated Accent (Oak Metronome / Wall Clock)
        if (vpAcc === 'Oak Metronome') {
          const mx = 16, my = WY1 + 1, swing = Math.round(Math.sin(t * 5.6) * 2);
          rect(L, mx - 2, my - 4, 5, 4, hx('#6e3a1a')); rect(L, mx - 1, my - 6, 3, 2, hx('#8c5024'));
          rect(L, mx, my - 5, 1, 4, hx('#d8c498'));
          line(L, mx, my - 1, mx + swing, my - 6, hx('#f0d468'));
          put(L, mx + swing, my - 5, hx('#ffe888'));
          commitBox(g, L, INK, mx - 4, my - 8, mx + 4, my + 1);
        } else if (vpAcc === 'Wall Clock') {
          const clx = 34, cly = 9, sw = Math.round(Math.sin(t * 3.8) * 1.6);
          rect(g, clx - 3, cly - 3, 7, 7, hx('#4e2a16'));
          rect(g, clx - 2, cly - 2, 5, 5, hx('#f4ecd8'));
          put(g, clx, cly, hx('#1c1820')); put(g, clx, cly - 1, hx('#1c1820')); put(g, clx + 1, cly, hx('#1c1820'));
          line(g, clx, cly + 4, clx + sw, cly + 8, hx('#d8a83c'));
          rect(g, clx + sw - 1, cly + 8, 2, 2, hx('#f8d868'));
        }

        // ---- Rare Find visual art (Violin Practice)
        if (rf.tier === 1) {
          // Rare · Stradivarius Sheen: warm golden rosin motes & gleaming lacquer aura around the violin + laurel mark
          pool(g, 30, 26, 9, 8, hx('#ffc84a'), 0.22 + 0.08 * Math.sin(t * 4), 3);
          for (let k = 0; k < 5; k++) {
            const ph = (t * 0.7 + k * 0.2) % 1;
            const sx = Math.round(27 + k * 2 + Math.sin(t * 3 + k) * 1.5), sy = Math.round(28 - ph * 10);
            put(g, sx, sy, ph < 0.5 ? hx('#fff6be') : hx('#f2b838'));
          }
          // Golden crest on the music stand
          put(g, SX, 29, hx('#f2be38')); put(g, SX - 1, 29, hx('#ffe888')); put(g, SX + 1, 29, hx('#ffe888'));
        } else if (rf.tier === 2) {
          // Secret · Window Owl: sleepy tiny barn owl perched outside on the window frame, blinking golden eyes!
          const ox2 = 16, oy2 = WY0 + 5, blinkO = (t % 3.6) < 0.18 || wince;
          const ruff = wince ? 1 : 0;
          K.ell(L, ox2, oy2 + 2, 2.8 + ruff * 0.5, 3.2, (x, y, nx, ny) => (ny > 0.1 ? hx('#e8dcc4') : hx('#9e7450')));
          K.ell(L, ox2, oy2 - 1, 2.6, 2.3, (x, y, nx, ny) => (ny < -0.3 ? hx('#8a603e') : hx('#f4ead6')));
          put(L, ox2 - 2, oy2 - 3, hx('#7a5032')); put(L, ox2 + 2, oy2 - 3, hx('#7a5032'));
          put(L, ox2 - 1, oy2 - 1, blinkO ? hx('#3a281e') : hx('#ffd23c'));
          put(L, ox2 + 1, oy2 - 1, blinkO ? hx('#3a281e') : hx('#ffd23c'));
          put(L, ox2, oy2, hx('#e08a30'));
          commitBox(g, L, INK, ox2 - 5, oy2 - 5, ox2 + 5, oy2 + 6);
        }

        // ---- notes drifting up (melody + interactive notes/hearts!)
        const life = 3.2;
        const showNote = (a, sour, kind, drift, xBase, isHeart) => {
          if (a < 0 || a > life) return;
          const x0 = xBase ?? (29 + drift * 13);
          const x = x0 + a * (drift - 0.3) * 2.5 + (sour ? Math.round(Math.sin(a * 13) * 1.5) : Math.sin(a * 2.4) * 1.1);
          const y = 12 - a * 4.2;
          noteAt(L, isHeart ? 2 : kind, x, y, isHeart ? hx('#ff8a96') : sour ? VP_SOUR : VP_NOTE);
          commitBox(g, L, INK, x - 2, y - 2, x + 8, y + 8);
          if (sour && a < 1.6) { for (let k = 0; k < 4; k++) put(g, x - 3 + k, y + 7 + ((k + Math.floor(a * 8)) & 1), VP_SOUR); }
        };
        for (let k = Math.max(0, si - 5); k <= si; k++) showNote(tl - STR[k].at, STR[k].sour, STR[k].kind, STR[k].drift);
        if (tl < life) for (let k = NS - 4; k < NS; k++) showNote(tl + LOOP - STR[k].at, STR[k].sour, STR[k].kind, STR[k].drift);
        for (const un of userNotes) showNote(t - un.t, un.sour, un.kind, 0.5, un.x0, un.heart);
      };
    },
  });
})();

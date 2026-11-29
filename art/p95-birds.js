// Daily issue: from collections-replacements/lab/public/js/p95-birds.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Birds: birds close up, big enough to read, as chunky pixel art: small garden birds squabbling at a
// feeder across winter frost, spring blossoms and autumn leaves; flamingos wading in sunlit and moonlit lagoons;
// swans and their cygnets gliding along misty, golden and starlit rivers. Each piece has tactile tap/drag play
// and three transformative 1/400 Legendary editions.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Birds' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line } = X, hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const sm = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
  const ramp = a => a.map(hx);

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

  // a paint under the scene's light: [deep, shade, base, lit, bright], shadows toward the ambient, lights toward the key
  const lit5 = (c, key, amb) => [mix(c, amb, 0.62), mix(c, amb, 0.34), c, mix(c, key, 0.32), mix(c, key, 0.62)];

  // commit a scratch layer within a box onto the picture, with a 1-cell ink outline
  const commitBox = (gg, L, ik, x0, y0, x1, y1) => {
    const n = gg.n, sd = L.d, gd = gg.d;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(n - 1, x1 | 0); y1 = Math.min(n - 1, y1 | 0);
    if (ik) {
      for (let y = y0; y <= y1; y++) {
        const row = y * n;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (sd[i]) continue;
          if ((x > 0 && sd[i - 1]) || (x < n - 1 && sd[i + 1]) || (y > 0 && sd[i - n]) || (y < n - 1 && sd[i + n])) gd[i] = ik;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (sd[i]) { gd[i] = sd[i]; sd[i] = 0; }
      }
    }
  };

  // reusable hit buffer for rimBox to avoid per-frame allocations
  const _rimBuf = new Int32Array(2500);
  const rimBox = (L, x0, y0, x1, y1, dx, dy, key, a) => {
    const n = L.n, sd = L.d;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(n - 1, x1 | 0); y1 = Math.min(n - 1, y1 | 0);
    let cnt = 0;
    for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!sd[i]) continue;
        const qx = x + dx, qy = y + dy;
        if (qx < 0 || qy < 0 || qx >= n || qy >= n || !sd[qy * n + qx]) _rimBuf[cnt++] = i;
      }
    }
    for (let k = 0; k < cnt; k++) { const i = _rimBuf[k]; sd[i] = mix(sd[i], key, a); }
  };

  // the sun/moon's path on the water: on each row a dash or two of light, wider toward us, shifting with t
  const sunPath = (g, sx, hor, y1, col, t, wide, a0) => {
    const { n, d } = g, k = Math.floor(t * 2.5), span = Math.max(1, n - hor);
    for (let y = hor + 1; y < y1; y++) {
      const v = (y - hor) / span, h = K.hash(y, k, 7);
      if (h < 0.22) continue;
      const hw = ((0.6 + v * 4.8) * (0.45 + 0.55 * K.hash(y, k, 11)) + 0.5) * wide;
      const cx = sx + (K.hash(y, k, 13) - 0.5) * hw * 0.6, a = a0 - v * 0.38;
      if (a <= 0.02) continue;
      const xa = Math.max(0, Math.ceil(cx - hw)), xb = Math.min(n - 1, Math.floor(cx + hw)), row = y * n;
      for (let x = xa; x <= xb; x++) d[row + x] = mix(d[row + x], col, a);
    }
  };

  // a bird's reflection: layers' cells above wy flipped below wy, tinted toward water & ambient, clean horizontal streaks
  const reflect = (g, Ls, x0, x1, y0, wy, hor, t, seed, amb, k, glowCol) => {
    const { n, d } = g, tk = (t * 3) | 0, L0 = Ls[0].d, L1 = Ls.length > 1 ? Ls[1].d : null;
    for (let y = y0; y < wy; y++) {
      const ry2 = 2 * wy - y;
      if (ry2 >= n || ry2 <= hor) continue;
      const hh = K.hash(ry2, tk, seed + 7);
      if (hh < 0.14) continue;
      const dx = hh > 0.76 ? 1 : hh < 0.28 ? -1 : 0;
      const sRow = y * n, dRow = ry2 * n;
      for (let x = x0; x <= x1; x++) {
        let c = L0[sRow + x];
        if (!c && L1) c = L1[sRow + x];
        if (!c) continue;
        const xx = x + dx;
        if (xx < 0 || xx >= n) continue;
        const i = dRow + xx;
        d[i] = glowCol ? mix(mix(c, glowCol, 0.45), d[i], k) : mix(mix(c, d[i], k), amb, 0.14);
      }
    }
  };

  // ================================================================ Bird Feeder
  // Small garden birds side on, facing right, 13 wide. Regions: c crown, m eye stripe, e eye, y beak, n nape,
  // f cheek, b back, w wing, x wing bar, h breast, l belly, t tail, o legs. Perched poses stand on their last row.
  const SB = {
    sit: K.spr([
      '.....ccccc...',
      '....ccccccc..',
      '...nmmmmeaayy',
      '...nffffffa..',
      '..bnffffffhh.',
      '.bbbnnnnnhhh.',
      'tbbwwwwxhhhh.',
      'ttwwwwxxhhhl.',
      'tt.wwwwhhll..',
      't.....llll...',
      '......o..o...',
    ]),
    peck: K.spr([
      '.............',
      '.............',
      '......cccc...',
      't....cccccc..',
      'tt..nmmmmeaa.',
      '.tbbnffffffyy',
      '..bbnffffffy.',
      '.bbwwnnnnnhh.',
      '..bwwwxhhhhl.',
      '...wwxxhhll..',
      '......o..o...',
    ]),
    up: K.spr([
      '.w............',
      '.wxw..........',
      '..wxw..ccccc..',
      '..wwxwccccccc.',
      '...wwnmmmmeaay',
      'tbbbbnfffffff.',
      'ttbbbnnnnhhh..',
      'tt..hhhhhhh...',
      '.....llll.....',
    ]),
    down: K.spr([
      '...............',
      '.......ccccc...',
      '......ccccccc..',
      '..tbbbnmmmmeaay',
      'ttbbbbnfffffff.',
      'ttwwwwnnnnhhh..',
      '..wxxwwhhhhh...',
      '..wwxw.lll.....',
      '...ww..........',
      '...w...........',
    ]),
  };
  for (const k in SB) {
    const sp = SB[k], r = sp.h - 1;
    let a = 0, m = 0;
    for (let q = 0; q < sp.w; q++) if (sp.c[r * sp.w + q] === 111) { a += q; m++; }
    sp.ax = m ? Math.round(a / m) : Math.round(sp.w / 2);
  }

  const SPECIES = {
    'Blue tit': { c: '#3c84d6', m: '#1e2a56', a: '#1e2a56', e: '#0e1228', y: '#3a3c4a', n: '#1e2a56', f: '#f8f8f2', b: '#8ca44c', w: '#4a88cc', x: '#eaf0f6', h: '#f4d43a', l: '#eadc78', t: '#3a6cb8', o: '#5a6e9a' },
    'Great tit': { c: '#1e2030', m: '#1e2030', a: '#1e2030', e: '#0c0e18', y: '#2c2c36', n: '#1e2030', f: '#f8f8f2', b: '#7c9c4c', w: '#5c7494', x: '#eaeef0', h: '#f0ca34', l: '#e4ca60', t: '#4c5c78', o: '#5a6282' },
    Robin: { c: '#8c6c48', m: '#ea6a30', a: '#ea6a30', e: '#12101a', y: '#3a2c26', n: '#ea6a30', f: '#ea6a30', b: '#8c6e4a', w: '#7a5e40', x: '#a8865e', h: '#ea6a30', l: '#f0e8dc', t: '#6e5438', o: '#6a5242' },
    Goldfinch: { c: '#1e1c24', m: '#f4eee6', a: '#dc3440', e: '#100e14', y: '#ecdcc6', n: '#1e1c24', f: '#f4eee6', b: '#bc9e76', w: '#22202a', x: '#f4c42c', h: '#ccac8c', l: '#f4eee6', t: '#22202a', o: '#c6a292' },
    Chaffinch: { c: '#6a8cb4', m: '#d8846c', a: '#d8846c', e: '#14121c', y: '#aab2bc', n: '#6a8cb4', f: '#d8846c', b: '#9c6c4c', w: '#3c3c44', x: '#f2f0ea', h: '#d8846c', l: '#ecc8b8', t: '#3c3c46', o: '#8c7c7a' },
    Cardinal: { c: '#d82834', m: '#201822', a: '#201822', e: '#120e16', y: '#f07c38', n: '#c82430', f: '#e0303a', b: '#b62430', w: '#9c202c', x: '#e84848', h: '#e6343c', l: '#d62c36', t: '#9a1e2a', o: '#68443e', crest: 1 },
    Bullfinch: { c: '#1c1c28', m: '#1c1c28', a: '#1c1c28', e: '#0e0e18', y: '#2c2a36', n: '#7e889a', f: '#ec5862', b: '#788498', w: '#242634', x: '#eef0f4', h: '#f05a64', l: '#f4e6e4', t: '#1e202c', o: '#5c545e' },
    Woodpecker: { c: '#d62e36', m: '#f4f4ee', a: '#1c1c26', e: '#101018', y: '#4c5260', n: '#1c1c26', f: '#f4f4ee', b: '#1c1c26', w: '#1c1c26', x: '#f4f4ee', h: '#ece8dc', l: '#e03a42', t: '#1c1c26', o: '#525866' },
  };

  const birdCols = (sp, key, amb) => { const o = { crest: !!sp.crest }; for (const k in sp) if (k !== 'crest') o[k] = hx(sp[k]); o.key = key; o.amb = amb; return o; };

  const drawBird = (L, pose, x, y, face, C, blink, open, extra) => {
    const sp = SB[pose], flip = face < 0, x0 = Math.round(x) - (flip ? sp.w - 1 - sp.ax : sp.ax), y0 = Math.round(y) - sp.h + 1;
    K.blit(L, sp, x0, y0, (ch, q, r) => {
      let k = String.fromCharCode(ch);
      if (k === 'e' && blink) k = 'm';
      if (k === 'y' && open && ((r + (pose === 'peck' ? 1 : 0)) & 1)) return 0;
      const c = C[k];
      if (!c) return 0;
      return mix(c, C.amb, 0.05 + 0.22 * r / sp.h);
    }, flip);
    if (C.crest && (pose === 'sit' || pose === 'peck')) {
      const cx = x0 + (flip ? sp.w - 7 : 6), cy = y0 + (pose === 'peck' ? 1 : -1);
      put(L, cx, cy, C.c); put(L, cx - face, cy, C.c);
    }
    if (extra === 'key' && (pose === 'sit' || pose === 'peck')) {
      const kx = x0 + (flip ? sp.w - 4 : 3), ky = y0 + (pose === 'peck' ? 5 : 4);
      put(L, kx - face, ky - 1, C.keyC || C.key); put(L, kx - face * 2, ky - 2, C.keyC || C.key); put(L, kx - face * 2, ky, C.keyC || C.key);
    }
    return [x0 - 2, y0 - 2, x0 + sp.w + 1, y0 + sp.h];
  };

  const FD_SKY = {
    Frost: { sky: ramp(['#5f8ccc', '#749ed4', '#8cb0dc', '#a8c2e0', '#c8d4e2', '#e6e0d6']), key: hx('#ffe4b4'), amb: hx('#34466e'), ground: ramp(['#7486b0', '#98a8c8', '#bcc8de', '#e2e8f0', '#fff6e6']), hedge: ramp(['#1c303e', '#263e46', '#34504e', '#4e6a5e']), bark: hx('#6a5446'), snowCap: 1, flakes: 0, sun: ramp(['#ffe0a0', '#fff2d0', '#fffcf2']), sparkle: 1 },
    Snowy: { sky: ramp(['#7a8cb0', '#8a98bc', '#9aa6c6', '#aab4d0', '#bac2d8', '#cad0de']), key: hx('#f8f4ec'), amb: hx('#445276'), ground: ramp(['#7a88aa', '#9ca8c4', '#bec8dc', '#dee4ee', '#f6f6f4']), hedge: ramp(['#2a3a4c', '#344656', '#42545e', '#56686c']), bark: hx('#5e5048'), snowCap: 1, flakes: 1, sparkle: 0 },
    Dusk: { sky: ramp(['#2a2c60', '#3e3872', '#5c4682', '#8c5888', '#c87482', '#f09e84']), key: hx('#ffbc80'), amb: hx('#26285a'), ground: ramp(['#46467a', '#665e90', '#8e7ca6', '#c8a2b2', '#f4cab6']), hedge: ramp(['#181a3a', '#20224a', '#2c2c50', '#40385a']), bark: hx('#4a3a46'), snowCap: 1, flakes: 0, sun: ramp(['#ff9e60', '#ffd09a', '#fff0d8']), sparkle: 0, warmWin: 1 },
    Spring: { sky: ramp(['#4c8ed4', '#66a4de', '#86bae6', '#a8d0ee', '#cee4f4', '#ecf2e8']), key: hx('#fff2be'), amb: hx('#365278'), ground: ramp(['#3a6e44', '#4e8a4c', '#66a456', '#86be64', '#b4d67c']), hedge: ramp(['#244632', '#325e3c', '#447846', '#5e9652']), bark: hx('#6e523e'), snowCap: 0, petals: 1, sun: ramp(['#ffe69a', '#fff4c8', '#fffdf0']), blossom: ramp(['#e48aa2', '#f4b0c2', '#fde0e8']) },
    Autumn: { sky: ramp(['#5272aa', '#7084b2', '#9498b8', '#bca8b4', '#e0b89c', '#f6ce96']), key: hx('#ffd088'), amb: hx('#3c3a62'), ground: ramp(['#6e4a34', '#946238', '#bc7c3c', '#dc9e48', '#f2c468']), hedge: ramp(['#4c3028', '#6e3e2a', '#965430', '#bc7238']), bark: hx('#5c4234'), snowCap: 0, leaves: 1, sun: ramp(['#ffb864', '#ffdc94', '#fff4d4']), foliage: ramp(['#c8502c', '#e28430', '#f4b844']) },
    Moonlit: { sky: ramp(['#0e1432', '#141e46', '#1c2a5c', '#263872', '#344a86', '#465e9a']), key: hx('#d8e8ff'), amb: hx('#141c3c'), ground: ramp(['#222c52', '#344472', '#4c6294', '#7490be', '#b8d0ee']), hedge: ramp(['#101830', '#182442', '#223254', '#304468']), bark: hx('#3a364c'), snowCap: 1, stars: 1, moon: 1, lantern: 1, warmWin: 1 },
  };

  const FEEDER_PAINT = { Green: '#4c8c5c', Red: '#bc4a3c', Silver: '#a2acb8', Blue: '#4a74b4', Brass: '#c49644', Cedar: '#9c6642' };
  const POOLS = {
    Mixed: ['Blue tit', 'Great tit', 'Goldfinch', 'Chaffinch', 'Blue tit'],
    Tits: ['Blue tit', 'Great tit', 'Blue tit'],
    Finches: ['Goldfinch', 'Chaffinch', 'Bullfinch', 'Goldfinch'],
    Cardinal: ['Cardinal', 'Goldfinch', 'Cardinal', 'Chaffinch'],
    Woodpecker: ['Woodpecker', 'Blue tit', 'Great tit', 'Woodpecker'],
  };

  add({
    name: 'Bird Feeder', countTraits: ["Weather","Visitors","Rare Find"], seed: 2, sizes: [40], fps: 12,
    interactive: 'Tap to scatter seed and call birds in (or tap the feeder to rock it); hold and drag to swing the feeder and lure a hovering bird.',
    recipe: 'A hanging garden feeder suspended from a branch across frosty winter, snowstorms, dusk, spring blossoms, autumn leaves or moonlit nights. Small garden birds drop in, peck, squabble and spill seed below; tap to scatter seed or rock the feeder, hold and drag to swing it and lure a brave bird to hover.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const leg = legOf(g, 'Bird Feeder', ['Volt Perch', 'Titanium Roost', 'Starlight Flock']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ======================== LEGENDARY 0: VOLT PERCH (Tron-like · Arc-Lightning Grid) ========================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const voltK = wpick(LR, [['Violet Storm', 3], ['Cyan Overload', 3], ['Hyper Plasma', 2]]);
        const matK = wpick(LR, [['Perspective Grid', 3], ['Hex Conduit', 3], ['Circuit Bus', 2]]);
        const rigK = wpick(LR, [['Tesla Spire', 3], ['Plasma Orb', 3], ['Prism Relay', 2]]);
        const poolK = wpick(LR, [['Mixed', 3], ['Cardinal', 2], ['Finches', 2]]);
        T(g, 'Voltage', voltK); T(g, 'Matrix', matK); T(g, 'Coil Rig', rigK); T(g, 'Visitors', poolK);

        const VP = {
          'Violet Storm': {
            void: ramp(['#050616', '#090b24', '#101238', '#18184c']),
            grid: ramp(['#0c2a44', '#16668c', '#26c8ec', '#8cf8ff']),
            arc: ramp(['#461680', '#8c32e8', '#cf6cff', '#f6dcff']),
            hull: ramp(['#101530', '#1c2854', '#344c88', '#78a4e4']),
            key: hx('#9cf8ff'), amb: hx('#090b24'), ink: hx('#050614'),
          },
          'Cyan Overload': {
            void: ramp(['#040818', '#081028', '#0d1a3c', '#142450']),
            grid: ramp(['#3c1042', '#82207c', '#e442b4', '#ffa4e4']),
            arc: ramp(['#0c446c', '#189ad0', '#44ecff', '#e4ffff']),
            hull: ramp(['#0e162e', '#1a2c54', '#2e5288', '#6cb2e8']),
            key: hx('#b8fcff'), amb: hx('#081028'), ink: hx('#040816'),
          },
          'Hyper Plasma': {
            void: ramp(['#070718', '#0e0d28', '#18143c', '#241c50']),
            grid: ramp(['#0c3048', '#167298', '#2ad6f2', '#9af8ff']),
            arc: ramp(['#6c280c', '#c85c18', '#ffa834', '#fff0a4']),
            hull: ramp(['#14162c', '#262a4e', '#484e82', '#929ad0']),
            key: hx('#ffe49c'), amb: hx('#0d0c24'), ink: hx('#060614'),
          },
        }[voltK];
        const GD = VP.grid, AC = VP.arc, HL = VP.hull, key = VP.key, amb = VP.amb, ink = VP.ink;
        const fx = Math.round(n * LR.range(0.47, 0.53)), bs = LR.sign(), hor = 25, gy = n - 2;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // deep obsidian-indigo cyber void
        for (let y = 0; y < n; y++) {
          const idx = Math.min(3, Math.floor((y / n) * 4));
          for (let x = 0; x < n; x++) bg[y * n + x] = VP.void[y < hor ? idx : Math.max(0, 2 - ((y - hor) >> 3))];
        }
        // subtle central plasma chamber glow
        K.glow(g0, fx, 19, 15, AC[1], 4, 0.34);
        // backdrop cyber matrix
        if (matK === 'Hex Conduit') {
          for (let y = 3; y < hor; y++) {
            for (let x = 2; x < n - 2; x++) {
              const hx2 = (x + ((y >> 2) & 1) * 4) % 8, hy2 = y % 6;
              if ((hy2 === 0 && hx2 > 1 && hx2 < 6) || (hx2 === 1 && (hy2 === 1 || hy2 === 2)) || (hx2 === 6 && (hy2 === 1 || hy2 === 2))) {
                bg[y * n + x] = mix(bg[y * n + x], GD[1], 0.45);
              }
            }
          }
        } else if (matK === 'Circuit Bus') {
          for (let k = 0; k < 5; k++) {
            const cy = 5 + k * 4, cx0 = (k & 1) ? 2 : n - 3, dir = (k & 1) ? 1 : -1, len = 10 + (k % 3) * 4;
            for (let q = 0; q < len; q++) {
              const xx = cl(cx0 + dir * q, 1, n - 2);
              bg[cy * n + xx] = GD[1];
              if (q === len - 1) { bg[cy * n + xx] = GD[3]; bg[(cy + 1) * n + xx] = AC[2]; }
            }
            const vx = cl(cx0 + dir * (len - 3), 2, n - 3);
            for (let yy = cy; yy < Math.min(hor, cy + 5); yy++) bg[yy * n + vx] = GD[0];
          }
        } else {
          // Perspective Grid: twin cyber pylons in dark distance
          for (const px of [5, n - 6]) {
            for (let y = 7; y < hor; y++) {
              bg[y * n + px] = HL[1];
              bg[y * n + px + (px < fx ? 1 : -1)] = y % 4 === 0 ? GD[2] : HL[0];
            }
          }
        }
        // glowing horizon bus line & perspective neon cyber floor
        for (let x = 0; x < n; x++) bg[hor * n + x] = GD[2];
        for (let y = hor + 1; y < n; y++) {
          const v = (y - hor) / (n - hor);
          const row = y * n;
          const hOn = ((y - hor) === 2 || (y - hor) === 5 || (y - hor) === 9 || (y - hor) === 13);
          for (let x = 0; x < n; x++) {
            const gx = (x - fx) / (v + 0.18) * 0.16;
            const vOn = Math.abs(frac(gx + 0.5) - 0.5) < 0.065;
            if (hOn || vOn) bg[row + x] = mix(VP.void[0], GD[2], 0.35 + v * 0.55);
          }
        }
        // corner cyber frame brackets
        for (let q = 0; q < 4; q++) {
          bg[n + 1 + q] = GD[2]; bg[(1 + q) * n + 1] = GD[2];
          bg[n + n - 2 - q] = GD[2]; bg[(1 + q) * n + n - 2] = GD[2];
        }

        // overhead high-voltage power gantry
        const front = new Uint32Array(n * n), FL = K.layer(n);
        const by = 3, bEnd = fx - bs * 9, x0b = bs < 0 ? 0 : bEnd, x1b = bs < 0 ? bEnd : n - 1;
        for (let x = x0b; x <= x1b; x++) {
          put(FL, x, by, HL[3]); put(FL, x, by + 1, HL[1]); put(FL, x, by + 2, x % 4 === 0 ? GD[3] : HL[0]);
        }
        put(FL, fx, by + 3, AC[2]); put(FL, fx - 1, by + 2, GD[2]); put(FL, fx + 1, by + 2, GD[2]);
        K.commit({ n, d: front }, FL, ink);

        // Tesla / Plasma / Prism feeder rig
        const lidY = 9, tY = 12, bY = 29, hw = 3;
        const ports = [[17, -bs], [26, bs]];
        const FE = K.layer(n);
        line(FE, fx, by + 3, fx, lidY - 2, AC[2]);
        put(FE, fx, lidY - 3, AC[3]);
        if (rigK === 'Plasma Orb') {
          // spherical plasma containment field + armored polar caps
          for (let x = fx - 3; x <= fx + 3; x++) put(FE, x, lidY, HL[3]);
          K.ell(FE, fx, 19, 4.4, 5.4, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            return rr > 0.72 ? HL[2] : rr > 0.42 ? AC[1] : rr > 0.16 ? AC[2] : AC[3];
          });
          for (let y = 24; y < bY; y++) { put(FE, fx - 1, y, HL[2]); put(FE, fx, y, AC[2]); put(FE, fx + 1, y, HL[1]); }
          for (let x = fx - 3; x <= fx + 3; x++) { put(FE, x, bY, HL[3]); put(FE, x, bY + 1, GD[2]); }
        } else if (rigK === 'Prism Relay') {
          // diamond hard-light pylon feeder
          for (let y = lidY - 1; y <= bY + 1; y++) {
            const mid = (lidY + bY) * 0.5, d0 = Math.abs(y - mid) / 10;
            const w = Math.max(1, Math.round((1 - d0 * 0.65) * 4));
            for (let x = fx - w; x <= fx + w; x++) {
              const edge = Math.abs(x - fx) === w;
              put(FE, x, y, edge ? GD[3] : (Math.abs(x - fx) === 0 ? AC[3] : ((y & 1) ? AC[2] : HL[1])));
            }
          }
        } else {
          // Tesla Spire: stacked glowing coils around blazing plasma core
          for (let r = 0; r < 3; r++) for (let x = fx - hw - r + 1; x <= fx + hw + r - 1; x++) put(FE, x, lidY - 2 + r, r === 0 ? GD[3] : r === 1 ? HL[3] : HL[1]);
          for (let y = tY; y < bY; y++) {
            const coil = (y - tY) % 3 === 0;
            for (let x = fx - hw; x <= fx + hw; x++) {
              const edge = Math.abs(x - fx) === hw;
              put(FE, x, y, edge ? (coil ? GD[3] : HL[2]) : (x === fx ? AC[3] : (coil ? HL[3] : AC[1])));
            }
          }
          for (let x = fx - hw - 1; x <= fx + hw + 1; x++) { put(FE, x, bY, HL[3]); put(FE, x, bY + 1, GD[2]); }
        }
        put(FE, fx, bY + 2, AC[3]);
        // glowing hard-light neon perches
        for (const [py] of ports) {
          for (let x = fx - hw - 5; x <= fx + hw + 5; x++) {
            put(FE, x, py + 1, Math.abs(x - fx) > hw + 3 ? AC[3] : GD[2]);
          }
        }
        const feederLayer = new Uint32Array(n * n);
        K.commit({ n, d: feederLayer }, FE, ink);

        // hard-light cyber songbirds (dark obsidian hulls + razor neon breasts/wings/eyes)
        const makeCyberBird = (spName, idx) => {
          const base = birdCols(SPECIES[spName], key, amb);
          const accent = idx % 2 === 0 ? AC : GD;
          base.c = accent[2]; base.m = HL[0]; base.a = HL[0]; base.e = hx('#ffffff'); base.y = GD[3];
          base.n = HL[1]; base.f = HL[2]; base.b = HL[1]; base.w = HL[2]; base.x = accent[3];
          base.h = accent[2]; base.l = accent[3]; base.t = HL[1]; base.o = GD[2];
          return base;
        };
        const pool = POOLS[poolK];
        const slots = [
          { i: 0, kind: 'port', x: fx + ports[0][1] * (hw + 5), y: ports[0][0], face: -ports[0][1], sp: pool[0] },
          { i: 1, kind: 'port', x: fx + ports[1][1] * (hw + 5), y: ports[1][0], face: -ports[1][1], sp: pool[1] },
          { i: 2, kind: 'ground', x: Math.round(cl(fx - bs * 10, 7, n - 7)), y: gy, face: bs, sp: 'Robin' },
        ];
        const cCols = slots.map((S, i) => makeCyberBird(S.sp, i));
        const BL = K.layer(n);
        const sparks = [], bolts = [];
        let swing = 0, swingV = 0, tapCount = 0;

        const drawArc = (x0, y0, x1, y1, seedA, colA, colB) => {
          const segs = 5;
          let px = x0, py = y0;
          for (let k = 1; k <= segs; k++) {
            const u = k / segs;
            const jx = k === segs ? 0 : (K.hash(seedA, k, 19) - 0.5) * 6;
            const jy = k === segs ? 0 : (K.hash(seedA, k, 23) - 0.5) * 5;
            const nx = Math.round(x0 + (x1 - x0) * u + jx), ny = Math.round(y0 + (y1 - y0) * u + jy);
            line(g, px, py, nx, ny, colA);
            if (k & 1) put(g, Math.round((px + nx) * 0.5), Math.round((py + ny) * 0.5), colB);
            px = nx; py = ny;
          }
        };

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapCount++;
            const tx = tp.x * n, ty = tp.y * n;
            swingV += (tx < fx ? 16 : -16);
            bolts.push({ tx, ty, born: t, s: tapCount });
            for (let j = 0; j < 10; j++) {
              const ang = K.hash(tapCount, j, 31) * TAU, spd = 11 + K.hash(tapCount, j, 32) * 14;
              sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, born: t, life: 0.65 + K.hash(tapCount, j, 33) * 0.45, hi: j % 3 === 0 });
            }
          }
          const held = g.input.down && g.input.inside;
          if (held) {
            const target = cl((g.input.x * n - fx) * 0.35, -4, 4);
            swingV += (target - swing) * 28 * dt;
          }
          swingV += (-swing * 36 - swingV * 4.5) * dt;
          swing = cl(swing + swingV * dt, -4.5, 4.5);
          const swI = Math.round(swing);

          d.set(bg);
          // animated neon pulse sweeping down perspective floor
          const scanY = hor + 1 + (((t * 10) | 0) % (n - hor - 1));
          for (let x = 0; x < n; x++) d[scanY * n + x] = mix(d[scanY * n + x], GD[3], 0.45);
          // pulsing energy glow at feeder core
          const pulse = 0.25 + 0.15 * Math.sin(t * 7);
          K.glow(g, fx + swI, 19, 10, AC[2], 3, pulse);

          for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
          for (let y = 0; y < n; y++) {
            const row = y * n;
            for (let x = 0; x < n; x++) {
              const c = feederLayer[row + x];
              if (!c) continue;
              const xx = y > lidY - 3 ? x + swI : x;
              if (xx >= 0 && xx < n) d[row + xx] = c;
            }
          }
          // ambient crackling plasma arcs snapping from coil to rails/floor
          const tickA = (t * 8) | 0;
          const sideA = (tickA & 1) ? 1 : -1;
          drawArc(fx + swI + sideA * 3, 13 + (tickA % 6), fx + sideA * 14, 5 + (tickA % 7), tickA, AC[2], hx('#ffffff'));
          drawArc(fx + swI - sideA * 3, 21 + (tickA % 5), fx - sideA * 13, hor + 2, tickA + 13, GD[2], AC[3]);
          if (K.hash(tickA, 7, seed) < 0.65) {
            drawArc(fx + swI, bY + 2, fx + swI + (((tickA % 3) - 1) * 7), n - 3, tickA + 19, AC[2], hx('#ffffff'));
          }
          // tap lightning strikes & hold continuous plasma beam
          for (let i = bolts.length - 1; i >= 0; i--) {
            const b = bolts[i], age = t - b.born;
            if (age > 0.55) { bolts.splice(i, 1); continue; }
            drawArc(fx + swI, 19, b.tx, b.ty, b.s + ((t * 16) | 0), AC[3], hx('#ffffff'));
          }
          if (held) {
            drawArc(fx + swI, 19, g.input.x * n, g.input.y * n, ((t * 16) | 0) + 5, AC[2], hx('#ffffff'));
          }
          // cyber songbirds with razor neon rims
          for (let i = 0; i < slots.length; i++) {
            const S = slots[i];
            const tick = Math.floor(t * 3 + i * 2);
            const peck = (tick % 4 === 0);
            const hop = (Math.abs(swing) > 1.5 || bolts.length > 0) && S.kind === 'port';
            const pose = hop ? (((t * 14) | 0) & 1 ? 'up' : 'down') : (peck ? 'peck' : 'sit');
            const bx = S.x + (S.kind === 'port' ? swI : Math.round(Math.sin(t * 0.8 + i) * 2));
            const by2 = S.y - (hop ? 2 : 0);
            const box = drawBird(BL, pose, bx, by2, S.face, cCols[i], false, peck);
            rimBox(BL, box[0], box[1], box[2], box[3], -1, -1, i % 2 === 0 ? AC[3] : GD[3], 0.65);
            commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
          }
          if (held) {
            const hx0 = cl(g.input.x * n, 6, n - 6), hy0 = cl(g.input.y * n - 4, 6, n - 6);
            const box = drawBird(BL, ((t * 16) | 0) & 1 ? 'up' : 'down', hx0, hy0, hx0 < fx ? 1 : -1, cCols[0], false, true);
            rimBox(BL, box[0], box[1], box[2], box[3], 0, -1, AC[3], 0.75);
            commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
          }
          // electric plasma sparks
          for (let i = sparks.length - 1; i >= 0; i--) {
            const p = sparks[i], age = t - p.born;
            if (age < 0 || age > p.life) { sparks.splice(i, 1); continue; }
            const px = Math.round(p.x + p.vx * age), py = Math.round(p.y + p.vy * age + 16 * age * age);
            put(g, px, py, p.hi ? hx('#ffffff') : (i & 1 ? AC[3] : GD[3]));
          }
        };
      }

      // ======================== LEGENDARY 1: TITANIUM ROOST (Metal · Anodized Oil-Slick Titanium) ========================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const poolK = wpick(LR, [['Mixed', 3], ['Cardinal', 2], ['Tits', 2]]);
        const anoK = wpick(LR, [['Cobalt Oil-Slick', 1], ['Bismuth Spectrum', 1], ['Torch-Blued Gold', 1], ['Prism Titanium', 1]]);
        const blkK = wpick(LR, [['Machined Louvers', 1], ['Radial Turbine', 1], ['Milled Hex', 1]]);
        const chsK = wpick(LR, [['Faceted Canister', 1], ['Stealth Canopy', 1], ['Ringed Spire', 1]]);
        T(g, 'Anodize', anoK); T(g, 'Bulkhead', blkK); T(g, 'Chassis', chsK); T(g, 'Visitors', poolK);

        const AP = {
          'Cobalt Oil-Slick': {
            stops: ['#0d1122', '#1b2c68', '#3658c8', '#7c3ce0', '#d04ca4', '#f2b840', '#f6faff', '#243c7a'],
            gun: ramp(['#0c101e', '#182034', '#2c3854', '#50648a', '#9eb4d6']),
            gold: ramp(['#6e4814', '#b47c22', '#ecc048', '#fff4b4']),
            key: hx('#eef6ff'), amb: hx('#0e1226'), ink: hx('#080a16'),
          },
          'Bismuth Spectrum': {
            stops: ['#0a1220', '#144c6c', '#2498b8', '#48d6cc', '#9c48dc', '#ec5ca8', '#fce494', '#1e4268'],
            gun: ramp(['#0a101c', '#162234', '#283c54', '#4a6a88', '#98bed6']),
            gold: ramp(['#5e4618', '#a8842c', '#e8c858', '#fff6c0']),
            key: hx('#f0fcff'), amb: hx('#0c1426'), ink: hx('#070b14'),
          },
          'Torch-Blued Gold': {
            stops: ['#100e1c', '#222854', '#404ea8', '#7a3cc4', '#cc5c42', '#f4a83c', '#fff4c4', '#2e2a52'],
            gun: ramp(['#10101e', '#202236', '#383a56', '#606488', '#aab0d0']),
            gold: ramp(['#744414', '#bc7420', '#f4b43c', '#fff0a8']),
            key: hx('#fff2d4'), amb: hx('#121024'), ink: hx('#090814'),
          },
          'Prism Titanium': {
            stops: ['#0c0e1c', '#263468', '#4c88e0', '#64e8dc', '#c66cf4', '#ffe278', '#ffffff', '#2e4478'],
            gun: ramp(['#0c101c', '#1c2438', '#344260', '#62769c', '#b4c6e2']),
            gold: ramp(['#684c18', '#b48628', '#f2cc54', '#fff8c4']),
            key: hx('#f6faff'), amb: hx('#0e1224'), ink: hx('#080a14'),
          },
        }[anoK];
        // 64-entry smooth anodized oil-slick LUT for blazing-fast metallic sheen
        const stopsPk = AP.stops.map(hx);
        const iridLut = new Uint32Array(64);
        for (let i = 0; i < 64; i++) {
          const u = (i / 64) * stopsPk.length, k = Math.floor(u), f = u - k;
          iridLut[i] = mix(stopsPk[k % stopsPk.length], stopsPk[(k + 1) % stopsPk.length], f);
        }
        const GN = AP.gun, GD = AP.gold, key = AP.key, amb = AP.amb, ink = AP.ink;
        const fx = Math.round(n * 0.5), bs = LR.sign(), gy = n - 2;
        // precompute machined bulkhead static base + clean facet sheen map (0 = matte gunmetal, 1..64 = iridescent bevel)
        const bg = new Uint32Array(n * n), sheen = new Uint8Array(n * n);
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            const i = y * n + x;
            if (y >= n - 5) {
              // machined titanium floor plate with smooth anodized bevel strip
              bg[i] = y === n - 5 ? GN[4] : y === n - 4 ? GN[2] : GN[1];
              if (y === n - 5) sheen[i] = ((x * 2) & 63) + 1;
              continue;
            }
            let base = GN[0], sh = 0;
            if (blkK === 'Milled Hex') {
              const gx = (x + ((y >> 3) & 1) * 7) % 14, gy2 = y % 12;
              const seam = gx === 0 || gy2 === 0;
              const bevel = gx === 1 || gy2 === 1;
              base = seam ? ink : bevel ? GN[3] : ((gx < 7 && gy2 < 6) ? GN[1] : GN[0]);
              if (bevel) sh = (((x * 2 + y * 2) & 63) + 1);
            } else if (blkK === 'Radial Turbine') {
              const dx = x - fx, dy = y - 18, r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
              const blade = Math.sin(ang * 8 + r * 0.08);
              base = r < 4 ? GN[3] : (blade > 0.3 ? GN[2] : blade < -0.45 ? GN[0] : GN[1]);
              if (r >= 4 && r < 19 && Math.abs(blade - 0.3) < 0.25) sh = (((Math.round(ang * 10 + r * 2) % 64) + 64) % 64) + 1;
            } else {
              // Machined Louvers: broad clean brushed titanium armor plates with diagonal anodized bevels
              const diag = (x + y) % 10;
              base = diag === 0 ? ink : diag === 1 ? GN[3] : diag < 5 ? GN[1] : GN[0];
              if (diag === 1 || diag === 2) sh = (((x * 2 + y * 2) & 63) + 1);
            }
            bg[i] = base;
            sheen[i] = sh;
          }
        }
        // rivets along floor plate & subtle corner chamfers
        for (let x = 4; x < n - 3; x += 8) { bg[(n - 3) * n + x] = GN[4]; bg[(n - 2) * n + x] = ink; }
        for (let q = 0; q < 4; q++) { bg[n + 1 + q] = GN[3]; bg[(1 + q) * n + 1] = GN[3]; bg[n + n - 2 - q] = GN[3]; bg[(1 + q) * n + n - 2] = GN[3]; }

        // CNC-machined titanium overhead mounting beam
        const front = new Uint32Array(n * n), FL = K.layer(n);
        const by = 4, bEnd = fx - bs * 9, x0b = bs < 0 ? 0 : bEnd, x1b = bs < 0 ? bEnd : n - 1;
        for (let x = x0b; x <= x1b; x++) {
          put(FL, x, by, GN[4]); put(FL, x, by + 1, iridLut[(x * 3 + 12) & 63]); put(FL, x, by + 2, GN[1]);
        }
        put(FL, fx, by + 3, GD[3]); put(FL, fx - 1, by + 2, GN[3]); put(FL, fx + 1, by + 2, GN[3]);
        K.commit({ n, d: front }, FL, ink);

        // machined anodized titanium feeder (3 sleek sculpted silhouettes with clean vertical speculars)
        const lidY = 10, tY = 13, bY = 29, hw = 3;
        const ports = [[17, -bs], [25, bs]];
        const FE = K.layer(n);
        line(FE, fx, by + 3, fx, lidY - 2, GN[4]);
        put(FE, fx, lidY - 3, key);
        if (chsK === 'Stealth Canopy') {
          for (let r = 0; r < 4; r++) {
            const w = hw + r + 1;
            for (let x = fx - w; x <= fx + w; x++) put(FE, x, lidY - 2 + r, r === 0 ? key : iridLut[((x - fx) * 4 + r * 5 + 16) & 63]);
          }
          for (let y = tY + 1; y < bY; y++) for (let x = fx - hw; x <= fx + hw; x++) {
            const d0 = x - fx;
            put(FE, x, y, d0 === -2 ? key : d0 === -1 ? iridLut[(y * 2 + 24) & 63] : d0 === 0 ? GD[2] : d0 === 1 ? iridLut[(y * 2 + 12) & 63] : GN[2]);
          }
        } else if (chsK === 'Ringed Spire') {
          for (let r = 0; r < 3; r++) for (let x = fx - hw + 1 - r; x <= fx + hw - 1 + r; x++) put(FE, x, lidY - 2 + r, r === 0 ? key : iridLut[((x - fx) * 4 + 26) & 63]);
          for (let y = tY; y < bY; y++) {
            const fin = (y - tY) % 4 === 0, w = fin ? hw + 1 : hw;
            for (let x = fx - w; x <= fx + w; x++) {
              const d0 = x - fx;
              put(FE, x, y, fin ? (d0 <= -1 ? key : iridLut[(y * 2 + 20) & 63]) : (d0 === -2 ? key : d0 === -1 ? iridLut[(y * 2 + 28) & 63] : d0 === 0 ? GD[2] : GN[2]));
            }
          }
        } else {
          // Faceted Canister: polygonal chamfered titanium cylinder with smooth oil-slick sheen
          for (let r = 0; r < 3; r++) for (let x = fx - hw - r + 1; x <= fx + hw + r - 1; x++) put(FE, x, lidY - 2 + r, r === 0 ? key : r === 1 ? iridLut[((x - fx) * 5 + 24) & 63] : GN[1]);
          for (let y = tY; y < bY; y++) for (let x = fx - hw; x <= fx + hw; x++) {
            const d0 = x - fx;
            const c = d0 === -2 ? key : d0 === -1 ? iridLut[(y * 2 + 28) & 63] : d0 === 0 ? GD[2] : d0 === 1 ? iridLut[(y * 2 + 14) & 63] : GN[2];
            put(FE, x, y, c);
          }
        }
        for (let x = fx - hw - 1; x <= fx + hw + 1; x++) { put(FE, x, bY, GN[4]); put(FE, x, bY + 1, GN[1]); }
        put(FE, fx, bY + 2, GD[3]);
        for (const [py] of ports) for (let x = fx - hw - 5; x <= fx + hw + 5; x++) put(FE, x, py + 1, Math.abs(x - fx) > hw + 3 ? key : GN[4]);
        const feederLayer = new Uint32Array(n * n);
        K.commit({ n, d: feederLayer }, FE, ink);

        // machined anodized titanium birds (iridescent cobalt/violet/gold plates)
        const tiBird = (spName, idx) => {
          const c = birdCols(SPECIES[spName], key, amb);
          const o = idx * 14;
          c.c = iridLut[(22 + o) & 63]; c.m = GN[0]; c.a = GN[1]; c.e = key; c.y = GD[3];
          c.n = iridLut[(14 + o) & 63]; c.f = GN[4]; c.b = iridLut[(28 + o) & 63];
          c.w = iridLut[(36 + o) & 63]; c.x = key; c.h = GD[2]; c.l = GD[3]; c.t = GN[2]; c.o = GN[3];
          return c;
        };
        const pool = POOLS[poolK];
        const slots = [
          { i: 0, kind: 'port', x: fx + ports[0][1] * (hw + 5), y: ports[0][0], face: -ports[0][1], col: tiBird(pool[0], 0) },
          { i: 1, kind: 'port', x: fx + ports[1][1] * (hw + 5), y: ports[1][0], face: -ports[1][1], col: tiBird(pool[1], 1) },
          { i: 2, kind: 'ground', x: Math.round(cl(fx - bs * 10, 7, n - 7)), y: gy, face: bs, col: tiBird('Robin', 2) },
        ];
        const glintPts = [[fx - 2, lidY - 1], [fx - 2, 18], [fx + 2, 24], [fx, bY], [slots[0].x, slots[0].y - 5], [slots[1].x, slots[1].y - 5]];
        const BL = K.layer(n);
        const sparks = [];
        let swing = 0, swingV = 0, flashT = -99, tapCount = 0;

        const starGlint = (gx, gy0, big) => {
          put(g, gx, gy0, hx('#ffffff'));
          put(g, gx - 1, gy0, key); put(g, gx + 1, gy0, key); put(g, gx, gy0 - 1, key); put(g, gx, gy0 + 1, key);
          if (big) { put(g, gx - 2, gy0, GD[2]); put(g, gx + 2, gy0, GD[2]); put(g, gx, gy0 - 2, GD[2]); put(g, gx, gy0 + 2, GD[2]); }
        };

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapCount++; flashT = t;
            const tx = tp.x * n, ty = tp.y * n;
            swingV += (tx < fx ? 16 : -16);
            for (let j = 0; j < 10; j++) {
              const ang = K.hash(tapCount, j, 51) * TAU, spd = 10 + K.hash(tapCount, j, 52) * 14;
              sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 6, born: t, life: 0.75, ci: (j * 9) & 63 });
            }
          }
          const held = g.input.down && g.input.inside;
          if (held) {
            const target = cl((g.input.x * n - fx) * 0.35, -4, 4);
            swingV += (target - swing) * 28 * dt;
          }
          swingV += (-swing * 36 - swingV * 4.5) * dt;
          swing = cl(swing + swingV * dt, -4.5, 4.5);
          const swI = Math.round(swing);

          // live oil-slick phase driven by time or pointer studio-light sweep
          const shift = Math.floor(t * 7 + (held ? g.input.x * 48 : 0)) & 63;
          const ft = t - flashT, flash = ft >= 0 && ft < 0.7 ? (1 - ft / 0.7) : 0;
          d.set(bg);
          // animate iridescent bevels on bulkhead
          for (let i = 0; i < n * n; i++) {
            const sh = sheen[i];
            if (sh) d[i] = mix(d[i], iridLut[(sh + shift) & 63], 0.72);
          }
          // sweeping studio specular reflection band on tap or gentle idle sweep
          const sweepX = held ? g.input.x * n : ((t * 11) % (n + 16)) - 8;
          for (let y = 1; y < n - 1; y++) {
            const row = y * n;
            for (let x = 1; x < n - 1; x++) {
              const dist = Math.abs((x - y * 0.45) - sweepX);
              if (dist < 2.2 && d[row + x] !== ink) d[row + x] = mix(d[row + x], iridLut[((x + y) * 2 + shift) & 63], (1 - dist / 2.2) * (0.35 + flash * 0.45));
            }
          }

          for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
          for (let y = 0; y < n; y++) {
            const row = y * n;
            for (let x = 0; x < n; x++) {
              const c = feederLayer[row + x];
              if (!c) continue;
              const xx = y > lidY - 3 ? x + swI : x;
              if (xx >= 0 && xx < n) d[row + xx] = flash > 0.1 && c !== ink ? mix(c, key, flash * 0.45) : c;
            }
          }
          // titanium songbirds with razor specular rims
          const lDir = held ? (g.input.x < 0.5 ? -1 : 1) : -1;
          for (let i = 0; i < slots.length; i++) {
            const S = slots[i];
            const flutter = Math.abs(swing) > 1.5 && S.kind === 'port';
            const peck = (Math.floor(t * 2.4 + i * 2) % 4) === 0;
            const pose = flutter ? (((t * 14 + i) | 0) & 1 ? 'up' : 'down') : (peck ? 'peck' : 'sit');
            const bx = S.x + (S.kind === 'port' ? swI : Math.round(Math.sin(t * 0.7 + i) * 2));
            const by2 = S.y - (flutter ? 2 : 0);
            const box = drawBird(BL, pose, bx, by2, S.face, S.col, false, peck);
            rimBox(BL, box[0], box[1], box[2], box[3], lDir, -1, key, 0.55);
            commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
          }
          if (held) {
            const hx0 = cl(g.input.x * n, 6, n - 6), hy0 = cl(g.input.y * n - 4, 6, n - 6);
            const box = drawBird(BL, ((t * 16) | 0) & 1 ? 'up' : 'down', hx0, hy0, hx0 < fx ? 1 : -1, slots[0].col, false, true);
            rimBox(BL, box[0], box[1], box[2], box[3], lDir, -1, key, 0.65);
            commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
          }
          // crisp 4-point metallic specular star glints
          for (let k = 0; k < glintPts.length; k++) {
            const ph = Math.sin(t * 2.8 + k * 1.7);
            if (ph > 0.72) starGlint(glintPts[k][0] + (k < 4 ? swI : 0), glintPts[k][1], ph > 0.9);
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const p = sparks[i], age = t - p.born;
            if (age > p.life) { sparks.splice(i, 1); continue; }
            const px = Math.round(p.x + p.vx * age), py = Math.round(p.y + p.vy * age + 18 * age * age);
            put(g, px, py, i & 1 ? key : iridLut[(p.ci + shift) & 63]);
          }
        };
      }

      // ======================== LEGENDARY 2: STARLIGHT FLOCK (Astral/Space · Starlight Constellation Rift) ========================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Sapphire Aurora', 3], ['Amethyst Rift', 3], ['Solar Eclipse', 2]]);
        const cosK = wpick(LR, [['Ringed Exoplanet', 3], ['Starlight Rift', 3], ['Eclipse Halo', 2]]);
        const vesK = wpick(LR, [['Astrolabe Core', 3], ['Crystal Prism', 3], ['Crescent Shrine', 2]]);
        T(g, 'Nebula', nebK); T(g, 'Cosmos', cosK); T(g, 'Vessel', vesK); T(g, 'Visitors', 'Starlight Flock');

        const NP = {
          'Sapphire Aurora': {
            space: ramp(['#040616', '#080c28', '#0e1640', '#162458']),
            aur: ramp(['#104878', '#1e96b8', '#52e6f2', '#d2fcff']),
            star: ramp(['#9cb8f4', '#dce8ff', '#fff6d0', '#ffffff']),
            rift: hx('#48e0ff'), key: hx('#dcf8ff'), amb: hx('#080d28'), ink: hx('#050716'),
          },
          'Amethyst Rift': {
            space: ramp(['#080518', '#120a2c', '#201046', '#301862']),
            aur: ramp(['#521a7c', '#9832be', '#e268f0', '#ffd8ff']),
            star: ramp(['#b4a4f4', '#e8dcff', '#c8f8ff', '#ffffff']),
            rift: hx('#f074ff'), key: hx('#f4dcff'), amb: hx('#120a2a'), ink: hx('#070514'),
          },
          'Solar Eclipse': {
            space: ramp(['#060718', '#0d0e2a', '#18163e', '#261e52']),
            aur: ramp(['#6e3412', '#c46c20', '#f8b43c', '#fff4b4']),
            star: ramp(['#b0c6f4', '#e4eeff', '#ffe698', '#ffffff']),
            rift: hx('#ffc44c'), key: hx('#fff2be'), amb: hx('#0e0e28'), ink: hx('#050614'),
          },
        }[nebK];
        const AU = NP.aur, ST = NP.star, key = NP.key, amb = NP.amb, ink = NP.ink;
        const fx = Math.round(n * 0.5), bs = LR.sign(), gy = n - 3;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // deep space backdrop gradient
        for (let y = 0; y < n; y++) {
          const b = Math.min(3, Math.floor((y / n) * 4));
          for (let x = 0; x < n; x++) bg[y * n + x] = NP.space[b];
        }
        // cosmic centerpiece placed cleanly in open sky on the lower-bird side
        const openX = fx + bs * 12;
        if (cosK === 'Ringed Exoplanet') {
          const px = openX, py = 10;
          K.glow(g0, px, py, 12, AU[1], 4, 0.35);
          // tilted back ring arc
          for (let q = -9; q <= 9; q++) {
            const rx = Math.round(px + q), ry = Math.round(py + q * 0.32 - 1);
            if (rx >= 0 && rx < n && ry >= 0 && ry < n) bg[ry * n + rx] = AU[2];
          }
          K.ell(g0, px, py, 4.4, 4.4, (x, y, nx, ny) => ny < -0.2 ? AU[3] : ny < 0.25 ? AU[2] : AU[0]);
          // tilted front ring arc crossing planet
          for (let q = -9; q <= 9; q++) {
            const rx = Math.round(px + q), ry = Math.round(py + q * 0.32 + 1);
            if (rx >= 0 && rx < n && ry >= 0 && ry < n) bg[ry * n + rx] = Math.abs(q) < 5 ? ST[3] : AU[3];
          }
        } else if (cosK === 'Eclipse Halo') {
          const px = openX, py = 11;
          K.glow(g0, px, py, 14, AU[2], 5, 0.45);
          K.ell(g0, px, py, 5.2, 5.2, () => AU[3]);
          K.ell(g0, px, py, 4.1, 4.1, () => NP.space[0]);
        } else {
          // Starlight Rift: luminous diagonal cosmic tear across deep space
          for (let q = 0; q < n; q++) {
            const rx = q, ry = Math.round(6 + q * 0.65 + Math.sin(q * 0.22) * 2);
            if (ry >= 1 && ry < n - 1) {
              K.glow(g0, rx, ry, 4.5, AU[1], 2, 0.16);
              bg[ry * n + rx] = AU[3];
              if (ry + 1 < n) bg[(ry + 1) * n + rx] = AU[2];
            }
          }
        }
        // constellation web (luminous star-connected astronomical filaments)
        const cNodes = [
          [4, 8], [10, 5], [14, 11], [7, 16],
          [27, 6], [35, 9], [32, 16], [36, 22],
          [5, 28], [12, 33], [31, 31], [36, 35],
        ];
        const cEdges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [8, 9], [10, 11]];
        const dimLine = mix(NP.space[2], AU[2], 0.58);
        for (const [a, b] of cEdges) line(g0, cNodes[a][0], cNodes[a][1], cNodes[b][0], cNodes[b][1], dimLine);
        for (const [cx, cy] of cNodes) bg[cy * n + cx] = ST[3];
        // ambient starfield
        const stars = Array.from({ length: 30 }, () => [LR.int(1, n - 2), LR.int(1, n - 2), LR.range(0, TAU), LR.int(0, 2)]);
        for (const [sx, sy, , ci] of stars) if (bg[sy * n + sx] !== ST[3]) bg[sy * n + sx] = ST[ci];
        // subtle luminous stardust horizon mist at bottom
        for (let y = n - 4; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], AU[1], (y - (n - 5)) * 0.14);

        // starlight constellation branch filament at top
        const front = new Uint32Array(n * n), FL = K.layer(n);
        const by = 4, bEnd = fx - bs * 10, x0b = bs < 0 ? 1 : bEnd, x1b = bs < 0 ? bEnd : n - 2;
        for (let x = x0b; x <= x1b; x++) {
          const yy = Math.round(by + Math.sin(x * 0.3) * 0.8);
          put(FL, x, yy, AU[2]); put(FL, x, yy + 1, AU[0]);
          if (x % 6 === 0) { put(FL, x, yy, ST[3]); put(FL, x, yy - 1, AU[3]); }
        }
        K.commit({ n, d: front }, FL, 0);

        // celestial zero-G starlight feeder vessel
        const lidY = 10, tY = 13, bY = 28, hw = 3;
        const ports = [[18, -bs], [26, bs]];
        const FE = K.layer(n);
        line(FE, fx, by + 1, fx, lidY - 2, AU[3]);
        put(FE, fx, lidY - 3, ST[3]);
        if (vesK === 'Crystal Prism') {
          for (let y = lidY - 1; y <= bY; y++) {
            const d0 = Math.abs(y - 19) / 9.5, w = Math.max(1, Math.round((1 - d0 * 0.7) * 4));
            for (let x = fx - w; x <= fx + w; x++) put(FE, x, y, Math.abs(x - fx) === w ? ST[3] : (x === fx ? ST[2] : AU[1 + ((x + y) & 1)]));
          }
        } else if (vesK === 'Crescent Shrine') {
          K.ell(FE, fx, 19, 4.6, 5.2, () => AU[3]);
          K.ell(FE, fx + 2, 18.5, 3.6, 4.2, () => NP.space[1]);
          K.ell(FE, fx + 1, 19, 1.8, 1.8, () => ST[3]);
          for (let y = 24; y <= bY; y++) put(FE, fx, y, AU[2]);
          put(FE, fx, bY + 1, ST[3]);
        } else {
          // Astrolabe Core: luminous orbital rings around blazing star core
          for (let y = tY; y < bY; y++) for (let x = fx - hw; x <= fx + hw; x++) {
            const dx = (x - fx) / hw, dy = (y - 20) / 7, rr = dx * dx + dy * dy;
            if (rr <= 1.05 && rr >= 0.58) put(FE, x, y, AU[3]);
            else if (rr < 0.25) put(FE, x, y, ST[3]);
            else if (x === fx) put(FE, x, y, AU[2]);
          }
          for (let x = fx - hw - 1; x <= fx + hw + 1; x++) { put(FE, x, lidY, AU[2]); put(FE, x, bY, AU[2]); }
          put(FE, fx, lidY - 1, ST[3]); put(FE, fx, bY + 1, ST[3]);
        }
        // luminous starlight perch beams
        for (const [py] of ports) {
          for (let x = fx - hw - 5; x <= fx + hw + 5; x++) put(FE, x, py + 1, Math.abs(x - fx) === hw + 5 ? ST[3] : AU[2]);
        }
        const feederLayer = new Uint32Array(n * n);
        K.commit({ n, d: feederLayer }, FE, ink);

        // astral constellation songbirds (deep nebula core + bright starlight outline & star-node eyes)
        const astralBird = (bright) => ({
          c: AU[2], m: NP.space[1], a: NP.space[2], e: ST[3], y: ST[2],
          n: AU[1], f: AU[3], b: NP.space[3], w: AU[1], x: ST[3],
          h: bright ? AU[3] : AU[2], l: ST[2], t: AU[1], o: AU[3], key, amb,
        });
        const slots = [
          { i: 0, kind: 'port', x: fx + ports[0][1] * (hw + 5), y: ports[0][0], face: -ports[0][1], col: astralBird(true) },
          { i: 1, kind: 'port', x: fx + ports[1][1] * (hw + 5), y: ports[1][0], face: -ports[1][1], col: astralBird(false) },
          { i: 2, kind: 'ground', x: fx - bs * 9, y: gy, face: bs, col: astralBird(true) },
        ];
        const motes = Array.from({ length: 16 }, () => ({ x: LR.range(2, n - 2), y: LR.range(2, n - 2), sp: LR.range(1.5, 3.2), ph: LR.range(0, TAU) }));
        const bursts = [];
        const BL = K.layer(n);
        let sw = 0, swV = 0, tapCount = 0;

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapCount++;
            const tx = tp.x * n, ty = tp.y * n;
            swV += (tx < fx ? 14 : -14);
            bursts.push({ x: tx, y: ty, born: t, s: tapCount });
          }
          const held = g.input.down && g.input.inside;
          if (held) swV += (cl((g.input.x * n - fx) * 0.3, -3.5, 3.5) - sw) * 24 * dt;
          swV += (-sw * 28 - swV * 4) * dt;
          sw = cl(sw + swV * dt, -4, 4);
          const swI = Math.round(sw);

          d.set(bg);
          // shimmering cosmic aurora veil ribbon in upper space
          for (let x = 0; x < n; x++) {
            const top = Math.round(3 + Math.sin(x * 0.18 + t * 0.8) * 2.2 + Math.cos(x * 0.09 - t * 0.5) * 1.4);
            for (let k = 0; k < 6; k++) {
              const y = top + k;
              if (y >= 0 && y < 18) d[y * n + x] = mix(d[y * n + x], k < 3 ? AU[2] : AU[1], (1 - k / 6) * 0.38);
            }
          }
          // twinkling starfield & constellation node flares
          for (const [sx, sy, ph2] of stars) if (Math.sin(t * 2.4 + ph2) > 0.25) d[sy * n + sx] = ST[3];
          for (let k = 0; k < cNodes.length; k++) {
            if (Math.sin(t * 3 + k * 1.3) > 0.65) {
              const [cx, cy] = cNodes[k];
              put(g, cx - 1, cy, AU[2]); put(g, cx + 1, cy, AU[2]); put(g, cx, cy - 1, AU[2]); put(g, cx, cy + 1, AU[2]);
            }
          }
          // occasional shooting star streak
          const cm = frac(t * 0.22);
          if (cm < 0.25) {
            const u = cm / 0.25, cx = Math.round(4 + u * 30), cy = Math.round(3 + u * 11);
            put(g, cx, cy, ST[3]); put(g, cx - 1, cy, AU[3]); put(g, cx - 2, cy - 1, AU[2]);
          }
          // tap starburst rings
          for (let i = bursts.length - 1; i >= 0; i--) {
            const br = bursts[i], age = t - br.born;
            if (age > 1.5) { bursts.splice(i, 1); continue; }
            const r = 1.5 + age * 14, a = (1 - age / 1.5) * 0.8;
            for (let q = 0; q < 12; q++) {
              const ang = (q / 12) * TAU + age, px = Math.round(br.x + Math.cos(ang) * r), py = Math.round(br.y + Math.sin(ang) * r);
              if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], q & 1 ? ST[3] : AU[3], a);
            }
          }
          for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
          for (let y = 0; y < n; y++) {
            const row = y * n;
            for (let x = 0; x < n; x++) {
              const c = feederLayer[row + x];
              if (!c) continue;
              const xx = y > lidY - 3 ? x + swI : x;
              if (xx >= 0 && xx < n) d[row + xx] = c;
            }
          }
          // astral constellation birds with glowing starlight rim
          for (let i = 0; i < slots.length; i++) {
            const S = slots[i], flutter = Math.abs(sw) > 1.4 || bursts.length > 0;
            const pose = flutter ? (((t * 12 + i) | 0) & 1 ? 'up' : 'down') : (((Math.floor(t * 2 + i * 2)) % 4 === 0) ? 'peck' : 'sit');
            const bx = S.x + (S.kind === 'port' ? swI : Math.round(Math.sin(t * 0.6 + i) * 2));
            const by2 = S.y - (flutter ? 2 : 0);
            const box = drawBird(BL, pose, bx, by2, S.face, S.col, false, false);
            rimBox(BL, box[0], box[1], box[2], box[3], 0, -1, ST[3], 0.72);
            commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
          }
          if (held) {
            const hx0 = cl(g.input.x * n, 6, n - 6), hy0 = cl(g.input.y * n - 4, 6, n - 6);
            K.glow(g, g.input.x * n, g.input.y * n, 6, AU[2], 2, 0.35);
            const box = drawBird(BL, ((t * 15) | 0) & 1 ? 'up' : 'down', hx0, hy0, hx0 < fx ? 1 : -1, slots[0].col, false, true);
            rimBox(BL, box[0], box[1], box[2], box[3], 0, -1, ST[3], 0.8);
            commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
          }
          // drifting zero-G stardust motes
          for (const m of motes) {
            const py = ((m.y - t * m.sp) % (n - 4) + (n - 4)) % (n - 4) + 2;
            const px = ((m.x + Math.sin(t * 0.9 + m.ph) * 2.5 + sw * 0.4) % (n - 4) + (n - 4)) % (n - 4) + 2;
            put(g, px, py, Math.sin(t * 3 + m.ph) > 0.3 ? ST[3] : AU[2]);
          }
        };
      }

      // ======================== STANDARD BIRD FEEDER ========================
      const skyK = g.home ? 'Frost' : wpick(R, [['Frost', 3], ['Snowy', 2.5], ['Dusk', 2.5], ['Spring', 2.5], ['Autumn', 2], ['Moonlit', 1.2]]);
      const C = FD_SKY[skyK];
      const fill = g.home ? 'Seed tube' : wpick(R, [['Seed tube', 3], ['Peanut mesh', 2], ['Fat balls', 2], ['Chalet table', 2], ['Hopper house', 1.4]]);
      const paintK = g.home ? 'Green' : R.pick(Object.keys(FEEDER_PAINT));
      const garden = g.home ? 'Hedge' : wpick(R, [['Hedge', 2.5], ['Fence', 2.2], ['Cottage', skyK === 'Dusk' || skyK === 'Moonlit' ? 3 : 1.5], ['Greenhouse', 1.8], ['Birch grove', 1.8]]);
      const poolK = g.home ? 'Mixed' : wpick(R, [['Mixed', 3.5], ['Tits', 2.2], ['Finches', 2.2], ['Cardinal', 1.1], ['Woodpecker', 0.9]]);
      const rf = rareOf(g, 'Bird Feeder', 'Golden Acorn', 'Hummingbird');
      const E = extraOf(g, 'Bird Feeder');
      const charmK = g.home ? 'None' : wpick(E, [['None', 24], ['Wind Chime', 22], ['Red Ribbon', 20], ['Pinecone', 18], ['Berry Sprig', 16]]);
      const friendK = g.home ? 'Quiet Yard' : wpick(E, [['Quiet Yard', 24], ['Squirrel', 22], ['Ladybugs', 20], ['Butterflies', 18], ['Snowman', 16]]);
      T(g, 'Rare Find', rf.label);
      T(g, 'Weather', skyK); T(g, 'Feeder', fill); T(g, 'Garden', garden); T(g, 'Visitors', poolK);
      T(g, 'Charm', charmK); T(g, 'Yard Friend', friendK);

      const key = C.key, amb = C.amb, ink = mix(hx('#141628'), amb, 0.35);
      const sunSide = g.home ? -1 : R.sign();
      const hor = Math.round(n * (g.home ? 0.5 : R.range(0.45, 0.55))), gy = n - 2;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);

      // sky features: sun or crescent moon + stars
      if (C.sun) {
        const sunX = Math.round(n * (sunSide < 0 ? R.range(0.1, 0.22) : R.range(0.78, 0.9))), sunY = Math.round(hor - R.range(3, 7) * s);
        K.glow(g0, sunX, sunY, 14 * s, C.sun[0], 5, 0.55);
      }
      const stars = [];
      if (C.stars) {
        for (let k = 0; k < 14; k++) {
          const sx = R.int(2, n - 3), sy = R.int(2, Math.max(4, hor - 6));
          stars.push([sx, sy, R.range(0, TAU)]);
          bg[sy * n + sx] = hx('#b8d0f8');
        }
      }
      if (C.moon) {
        const mx = Math.round(n * (sunSide < 0 ? 0.18 : 0.82)), my = Math.round(hor * 0.4);
        K.glow(g0, mx, my, 10 * s, hx('#6888c4'), 4, 0.38);
        K.ell(g0, mx, my, 2.8, 2.8, () => hx('#eef4ff'));
        K.ell(g0, mx + 1.2, my - 0.5, 2.4, 2.4, () => C.sky[1]);
      }

      // garden backdrop
      const H = C.hedge, GN = C.ground;
      if (garden === 'Hedge') {
        const ph = R.range(0, 9);
        for (let x = 0; x < n; x++) {
          const bump = Math.abs(Math.sin(x * 0.42 / s + ph)) * 2.4 * s + Math.sin(x * 0.13 + ph * 2) * 1.5 * s;
          const top = Math.round(hor - 5 * s - bump);
          for (let y = top; y < hor + 2; y++) { const lit2 = y - top < 2 && K.hash(x >> 1, y, seed) < 0.7; bg[y * n + x] = lit2 ? H[3] : y - top < 4 ? H[2] : H[1]; }
          if (C.snowCap) for (let y = top; y < top + 2; y++) if (K.hash(x >> 1, (y >> 1) + 3, seed) < 0.6) bg[y * n + x] = mix(GN[3], amb, 0.15);
          else if (C.blossom && K.hash(x, top, seed) < 0.25) bg[(top + 1) * n + x] = C.blossom[1];
        }
      } else if (garden === 'Fence') {
        const bw = Math.round(3 * s), fTop = Math.round(hor - 7 * s), wood = lit5(mix(hx('#8a6c54'), amb, 0.35), key, amb);
        for (let x = 0; x < n; x++) {
          const b = Math.floor(x / bw), q = x - b * bw, top = fTop - (b & 1);
          for (let y = top; y < hor + 2; y++) bg[y * n + x] = q === bw - 1 ? wood[0] : q === 0 ? wood[3] : wood[1];
          if (C.snowCap) { bg[top * n + x] = GN[3]; if (q > 0 && q < bw - 1) bg[(top + 1) * n + x] = GN[2]; }
          bg[Math.round(fTop + 3 * s) * n + x] = wood[2];
        }
      } else if (garden === 'Greenhouse') {
        const gx0 = Math.round(n * R.range(0.06, 0.35)), gw = Math.round(n * 0.56), top = Math.round(hor - 11 * s);
        const frameC = lit5(mix(hx('#c8d4d8'), amb, 0.35), key, amb), paneC = mix(C.sky[3], H[2], 0.4);
        for (let x = 0; x < n; x++) if (x < gx0 || x >= gx0 + gw) {
          const top2 = Math.round(hor - 4 * s - Math.abs(Math.sin(x * 0.5)) * 2 * s);
          for (let y = top2; y < hor + 2; y++) bg[y * n + x] = y - top2 < 2 ? H[2] : H[1];
        }
        for (let x = gx0; x < Math.min(n, gx0 + gw); x++) {
          const u = (x - gx0) / gw, roofY = top - Math.round((1 - Math.abs(u - 0.5) * 2) * 4 * s);
          for (let y = roofY; y < hor + 2; y++) {
            const bar = (x - gx0) % 5 === 0 || y === top || y === roofY || x === gx0 + gw - 1;
            const warm = (C.warmWin && y > top + 2 && (x - gx0) > 4 && (x - gx0) < gw - 4);
            bg[y * n + x] = bar ? frameC[3] : (warm ? mix(hx('#f4b45c'), paneC, 0.35) : ((x + y) % 7 === 0 ? mix(paneC, key, 0.45) : paneC));
          }
          if (C.snowCap && roofY > 0) bg[roofY * n + x] = GN[4];
        }
      } else if (garden === 'Birch grove') {
        // soft woodland horizon + crisp pale silver-birch trunks with dark bark flecks
        for (let x = 0; x < n; x++) {
          const top2 = Math.round(hor - 4 * s - Math.abs(Math.sin(x * 0.25 + seed)) * 2.5 * s);
          for (let y = top2; y < hor + 2; y++) bg[y * n + x] = y - top2 < 2 ? H[2] : H[1];
        }
        const birch = lit5(hx('#dce0e6'), key, amb);
        for (let k = 0; k < 5; k++) {
          const tx = Math.round(3 + k * 8.5 + R.range(-2, 2)), tw = k % 2 === 0 ? 3 : 2;
          for (let y = 0; y < hor + 2; y++) for (let q = 0; q < tw; q++) {
            const xx = tx + q; if (xx < 0 || xx >= n) continue;
            const mark = (y % 4 === 0 && K.hash(k, y, seed) < 0.45);
            bg[y * n + xx] = mark ? birch[0] : (q === 0 ? birch[4] : birch[2]);
          }
        }
      } else {
        // Cottage wall with glowing warm window
        const wx0 = Math.round(n * R.range(0.05, 0.48)), ww = Math.round(n * 0.46), top = Math.round(hor - 13 * s);
        const wall = lit5(mix(hx('#b8a08a'), amb, 0.42), key, amb);
        for (let x = wx0; x < Math.min(n, wx0 + ww); x++) {
          for (let y = top; y < hor + 2; y++) bg[y * n + x] = (y - top) % 3 === 2 && ((x + ((y / 3) | 0) * 2) % 5 === 0) ? wall[0] : wall[1];
          for (let y = top - Math.round(3 * s); y < top; y++) if (x - wx0 >= top - y && wx0 + ww - x > top - y) bg[y * n + x] = C.snowCap ? (y === top - 1 ? GN[3] : GN[2]) : mix(hx('#8e4a3c'), amb, 0.3);
        }
        const winX = wx0 + Math.round(ww * 0.52), winY = top + Math.round(4 * s), wW = Math.round(6 * s), wH = Math.round(5 * s);
        const lamp = ramp(['#e88a40', '#ffc266', '#ffe2a8']);
        K.glow(g0, winX + wW / 2, winY + wH / 2, 9 * s, lamp[1], 4, C.warmWin ? 0.5 : 0.3);
        for (let y = winY; y < winY + wH; y++) for (let x = winX; x < winX + wW; x++) if (x >= 0 && x < n) bg[y * n + x] = x === winX + (wW >> 1) || y === winY + (wH >> 1) ? mix(lamp[0], amb, 0.3) : y < winY + 2 ? lamp[2] : lamp[1];
        for (let x = 0; x < n; x++) if (x < wx0 || x >= wx0 + ww) {
          const top2 = Math.round(hor - 3 * s - Math.abs(Math.sin(x * 0.5)) * 2 * s);
          for (let y = top2; y < hor + 2; y++) bg[y * n + x] = y - top2 < 2 ? H[2] : H[1];
        }
      }

      // lawn (snow drifts, spring meadow, or autumn leaf carpet)
      const lawn0 = hor + 2;
      const drifts = [0.3, 0.64].map(v => ({ y: lawn0 + v * (n - lawn0), ph: R.range(0, 9), a: R.range(1, 2.0) * s }));
      for (let x = 0; x < n; x++) for (let y = lawn0; y < n; y++) {
        let k = y - lawn0 < 2 ? 1 : 2;
        for (const dr of drifts) { const cy = Math.round(dr.y + Math.sin(x * 0.14 / s + dr.ph) * dr.a); if (y === cy) k = 3; else if (y > cy && y <= cy + 1 + ((x + dr.ph * 3) | 0) % 2) k = 1; }
        let c = GN[k];
        if (C.blossom && K.hash(x, y, seed + 17) < 0.04) c = K.hash(x, y, seed + 18) < 0.5 ? hx('#fff4b8') : C.blossom[2];
        if (C.foliage && K.hash(x, y, seed + 19) < 0.12) c = C.foliage[Math.floor(K.hash(x, y, seed + 20) * 3)];
        bg[y * n + x] = c;
      }

      // precomputed snow sparkle pixels (fast!)
      const sparkles = [];
      if (C.sparkle) {
        for (let y = lawn0 + 1; y < n; y++) for (let x = 0; x < n; x++) {
          const h = K.hash(x, y, seed + 11);
          if (h < 0.015) sparkles.push([y * n + x, h * 80]);
        }
      }

      const fx = Math.round(n * (g.home ? 0.5 : R.range(0.47, 0.53))), hw = Math.round(3 * s);
      // pre-dropped seeds on ground
      for (let k = 0; k < 5; k++) {
        const x = Math.round(fx + R.range(-6, 6) * s), y = Math.round(R.range(n - 5 * s, n - 1));
        if (y >= lawn0 && y + 1 < n && x >= 0 && x + 1 < n) { bg[y * n + x] = mix(hx('#3a2e2c'), amb, 0.25); bg[(y + 1) * n + x] = mix(hx('#5a4a40'), amb, 0.25); if (k & 1) bg[y * n + x + 1] = mix(hx('#d4bc8a'), amb, 0.2); }
      }

      // overhead branch with seasonal dressing (snow / spring blossoms / autumn leaves)
      const front = new Uint32Array(n * n), FL = K.layer(n);
      const bs = g.home ? -1 : R.sign(), by = Math.round(n * R.range(0.04, 0.07)), bEnd = fx - bs * Math.round(R.range(6, 11) * s);
      const BK = lit5(C.bark, key, amb), x0b = bs < 0 ? 0 : bEnd, x1b = bs < 0 ? bEnd : n - 1, bph = R.range(0, 9);
      const farOf = x => (bs < 0 ? x - x0b : x1b - x) / Math.max(1, x1b - x0b);
      const branchY = x => Math.round(by + (1 - farOf(x)) * 2.2 * s + Math.sin(x * 0.35 / s + bph) * 0.7 * s);
      for (let x = x0b; x <= x1b; x++) {
        const far = farOf(x), th = Math.max(2, Math.round((3.6 - far * 1.8) * s)), yy = branchY(x);
        for (let r = 0; r < th; r++) put(FL, x, yy + r, r === 0 ? BK[3] : r === th - 1 ? BK[0] : K.hash(x >> 1, r, seed) < 0.3 ? BK[2] : BK[1]);
        if (C.snowCap) {
          const sn = Math.round((1.1 + Math.sin(x * 0.7 + bph) * 0.7 + (1 - far) * 0.8) * s);
          for (let r = 1; r <= sn; r++) put(FL, x, yy - r, r === sn ? GN[4] : GN[3]);
        } else if (C.blossom && (x % 3 === 0)) {
          put(FL, x, yy - 1, C.blossom[1]); put(FL, x + 1, yy - 1, C.blossom[2]); if (K.hash(x, 3, seed) < 0.5) put(FL, x, yy - 2, C.blossom[0]);
        } else if (C.foliage && (x % 2 === 0)) {
          put(FL, x, yy - 1, C.foliage[(x >> 1) % 3]); if (K.hash(x, 4, seed) < 0.45) put(FL, x, yy - 2, C.foliage[2]);
        }
      }
      for (let k = 0; k < 2; k++) {
        const tx = Math.round(x0b + (x1b - x0b) * (0.22 + 0.34 * k)), ty = branchY(tx), len = Math.round(R.range(3, 4.5) * s), dir = -bs * (k ? -1 : 1);
        const ex = tx + dir * Math.round(len * 0.8), ey = ty - len;
        line(FL, tx, ty - 1, ex, ey, BK[2]);
        if (C.snowCap) { put(FL, ex, ey - 1, GN[4]); put(FL, ex - dir, ey, GN[3]); }
        else if (C.blossom) { put(FL, ex, ey, C.blossom[2]); put(FL, ex - dir, ey - 1, C.blossom[1]); }
        else if (C.foliage) { put(FL, ex, ey, C.foliage[1]); put(FL, ex - dir, ey - 1, C.foliage[2]); }
      }
      K.commit({ n, d: front }, FL, ink);

      // feeder construction (5 distinct structures!)
      const FP = lit5(hx(FEEDER_PAINT[paintK]), key, amb), lit = sunSide < 0 ? -1 : 1;
      const lidY = Math.round(n * 0.21), tY = lidY + 3, bY = Math.round(n * 0.74);
      const fillY = Math.round(tY + (bY - tY) * (fill === 'Seed tube' ? R.range(0.12, 0.28) : 0.04));
      const sA = g.home ? -1 : R.sign(), ports = [[Math.round(n * 0.44), sA], [Math.round(n * 0.66), -sA]];
      const FE = K.layer(n), wireTop = branchY(fx) + 1;
      line(FE, fx, wireTop, fx, lidY - 2, mix(hx('#a8acb8'), amb, 0.3));
      put(FE, fx - 1, wireTop, FP[1]); put(FE, fx + 1, wireTop, FP[1]);

      const clear = mix(hx('#d8e2ee'), amb, 0.16), clearLit = mix(hx('#f4f6f8'), key, 0.22);
      const SEED = [mix(hx('#d8bc84'), amb, 0.2), mix(hx('#b8945e'), amb, 0.25), mix(hx('#ecd8a4'), key, 0.2), mix(hx('#302830'), amb, 0.2)];
      const NUT = lit5(hx('#b07c4a'), key, amb), FAT = lit5(hx('#dcc47c'), key, amb), wire = mix(hx('#c4ccd6'), amb, 0.25);
      const WOOD = lit5(hx('#a8784e'), key, amb);
      const perchL = Math.round(5 * s);

      if (fill === 'Chalet table') {
        // pitched wooden roof bird table with open deck & piled seeds
        const rw = hw + 3, roofTop = lidY - 3;
        for (let r = 0; r <= 4; r++) {
          const w = Math.min(rw, r + 2);
          for (let x = fx - w; x <= fx + w; x++) put(FE, x, roofTop + r, r === 4 ? FP[1] : (x - fx) * lit > 0 ? FP[4] : FP[2]);
          if (C.snowCap && r < 4) { put(FE, fx - w, roofTop + r - 1, GN[4]); put(FE, fx + w, roofTop + r - 1, GN[3]); }
        }
        if (C.lantern) { put(FE, fx, roofTop + 5, hx('#ffe69a')); put(FE, fx, roofTop + 6, hx('#ffb854')); }
        // corner wooden posts
        for (let y = roofTop + 5; y < bY; y++) { put(FE, fx - hw - 1, y, WOOD[2]); put(FE, fx + hw + 1, y, WOOD[1]); }
        // piled seed mound on the open deck
        for (let x = fx - hw; x <= fx + hw; x++) {
          const mh = Math.max(1, 3 - Math.floor(Math.abs(x - fx) * 0.7));
          for (let r = 0; r < mh; r++) put(FE, x, bY - 1 - r, (x + r) % 3 === 0 ? SEED[3] : SEED[r === mh - 1 ? 2 : 0]);
        }
        for (let x = fx - hw - 4; x <= fx + hw + 4; x++) { put(FE, x, bY, WOOD[3]); put(FE, x, bY + 1, WOOD[1]); }
        // side perch peg halfway down post + open deck perch so neither bird clips the top edge!
        const midY = Math.round(n * 0.48);
        for (let x = fx - hw - 5; x <= fx + hw + 5; x++) if (Math.abs(x - fx) > hw) put(FE, x, midY + 1, WOOD[2]);
        ports[0] = [midY, sA]; ports[1] = [bY - 1, -sA];
      } else if (fill === 'Hopper house') {
        // wooden gabled hopper feeder with clear center pane and wide tray
        const rw = hw + 2, roofTop = lidY - 3;
        for (let r = 0; r <= 3; r++) for (let x = fx - (r + 2); x <= fx + (r + 2); x++) put(FE, x, roofTop + r, r === 3 ? FP[1] : (x - fx) * lit > 0 ? FP[4] : FP[3]);
        if (C.snowCap) for (let x = fx - 2; x <= fx + 2; x++) put(FE, x, roofTop - 1, GN[4]);
        for (let y = tY; y < bY; y++) for (let x = fx - hw - 1; x <= fx + hw + 1; x++) {
          const side = Math.abs(x - fx) >= hw;
          let c = side ? ((x - fx) * lit > 0 ? WOOD[3] : WOOD[1]) : (y < fillY + 2 ? clear : (K.hash(x, y, seed + 5) < 0.18 ? SEED[3] : SEED[0]));
          if (!side && y === bY - 2) c = SEED[2];
          put(FE, x, y, c);
        }
        for (let x = fx - hw - 4; x <= fx + hw + 4; x++) { put(FE, x, bY, FP[3]); put(FE, x, bY + 1, FP[1]); }
        for (const [py] of ports) for (let x = fx - hw - perchL; x <= fx + hw + perchL; x++) put(FE, x, py + 1, WOOD[2]);
      } else {
        // classic cylindrical tube (Seed tube / Peanut mesh / Fat balls)
        for (let r = 0; r < 3; r++) {
          const w = hw + r - 1;
          for (let x = fx - w; x <= fx + w; x++) put(FE, x, lidY - 2 + r, r === 2 ? FP[1] : (x - fx) * lit > w * 0.3 ? FP[4] : (x - fx) * lit > -w * 0.4 ? FP[3] : FP[2]);
        }
        if (C.snowCap) {
          for (let x = fx - hw + 1; x <= fx + hw - 1; x++) put(FE, x, lidY - 3, Math.abs(x - fx) < hw - 1 ? GN[4] : GN[3]);
          put(FE, fx, lidY - 4, GN[4]); put(FE, fx - 1, lidY - 4, GN[3]);
        }
        for (let y = tY; y < bY; y++) for (let x = fx - hw; x <= fx + hw; x++) {
          const edge = x === fx - hw || x === fx + hw, q = x - (fx - hw);
          let c;
          if (fill === 'Seed tube') {
            if (edge) c = (x - fx) * lit > 0 ? clearLit : clear;
            else if (y < fillY) c = mix(clear, GN[2], 0.35);
            else { const h = K.hash(x, y, seed + 5); c = h < 0.14 && (y & 1) ? SEED[3] : h > 0.82 ? SEED[2] : (x + (y >> 1)) % 3 === 0 ? SEED[1] : SEED[0]; if (y === fillY) c = SEED[2]; }
            if (q === (lit < 0 ? 1 : 2 * hw - 1) && (y - tY) % 9 < 6) c = clearLit;
          } else if (fill === 'Peanut mesh') {
            const meshX = (x - fx + hw) % 2 === 0, meshY = (y - tY) % 2 === 0;
            const nut = K.hash(x >> 1, (y + (x >> 1 & 1)) >> 1, seed + 6);
            c = edge ? FP[1] : meshX && meshY ? wire : nut < 0.3 ? NUT[1] : nut > 0.8 ? NUT[3] : NUT[2];
          } else {
            const bh = 2 * hw + 1, k = Math.floor((y - tY) / bh), cy = tY + k * bh + bh / 2, dx = (x + 0.5 - fx - 0.5) / (hw + 0.5), dy = (y + 0.5 - cy) / (bh / 2);
            const inB = dx * dx + dy * dy < 1;
            c = edge ? FP[1] : !inB ? mix(clear, GN[2], 0.35) : K.cel(dx, dy, [lit * 0.6, -0.6, 0.6], [FAT[1], FAT[2], FAT[3], FAT[4]]);
            if (inB && K.hash(x, y, seed + 8) < 0.16) c = SEED[3];
            if ((x - fx + hw) % 2 === 0 && (y - tY) % 2 === 0) c = wire;
          }
          put(FE, x, y, c);
        }
        for (let r = 0; r < 2; r++) for (let x = fx - hw - 1; x <= fx + hw + 1; x++) put(FE, x, bY + r, r === 1 ? FP[1] : (x - fx) * lit > 0 ? FP[3] : FP[2]);
        put(FE, fx, bY + 2, FP[1]);
        for (const [py, sd0] of ports) {
          for (let x = fx - hw - perchL; x <= fx + hw + perchL; x++) put(FE, x, py + 1, mix(hx('#b4bcc6'), x * lit > fx * lit ? key : amb, 0.3));
          if (fill === 'Seed tube') { put(FE, fx + sd0 * (hw - 1), py - 1, FP[3]); put(FE, fx + sd0 * (hw - 1), py, mix(hx('#1c1820'), amb, 0.3)); put(FE, fx + sd0 * hw, py - 1, FP[2]); put(FE, fx + sd0 * hw, py, FP[2]); }
        }
      }
      const feederLayer = new Uint32Array(n * n);
      K.commit({ n, d: feederLayer }, FE, ink);

      // bird slots (2 perches + 2 ground spots, spaced cleanly!)
      const pool = POOLS[poolK], gap = perchL - 1;
      const slots = [];
      for (const [py, sd] of ports) slots.push({ kind: 'port', x: fx + sd * (hw + gap + 1), y: py, face: -sd });
      for (const sd of [sA, -sA]) {
        const grX = Math.round(cl(fx + sd * R.range(9, 12) * s, 7, n - 7));
        slots.push({ kind: 'ground', x: grX, y: gy, face: -sd });
      }
      slots.forEach((S, i) => {
        S.i = i; S.per = R.range(8, 13); S.off = g.home ? 3 + i * 0.6 : R.range(0, S.per);
        S.occ = S.kind === 'ground' ? (i === 2 ? 0.92 : 0.5) : 0.85;
        S.pool = S.kind === 'ground' ? (i === 2 ? ['Robin'] : poolK === 'Tits' ? ['Great tit'] : poolK === 'Cardinal' ? ['Cardinal'] : ['Chaffinch']) : pool;
        S.cols = {};
        for (const k of new Set(S.pool)) S.cols[k] = birdCols(SPECIES[k], key, amb);
      });
      const forced = g.home ? { 0: 'Blue tit', 1: 'Great tit', 2: 'Robin' } : {};

      const at = (S, t) => {
        const out = [], cyc = (t + S.off) / S.per, ci = Math.floor(cyc), u = frac(cyc) * S.per;
        const here = c => (forced[S.i] && c === 0) || K.hash(S.i, c, seed) < S.occ;
        const spOf = c => (forced[S.i] && c === 0 ? forced[S.i] : S.pool[Math.floor(K.hash(S.i, c, seed + 1) * S.pool.length)]);
        const flap = ((t * 14 + S.i) | 0) & 1 ? 'up' : 'down';
        const exitX = -S.face, out0 = (a, c) => out.push([spOf(c), flap, S.x + exitX * a * a * n * 0.9 + exitX * a * 4, S.y - 2 - a * n * 0.55, exitX, false, false]);
        const sitPose = (c, uu) => {
          const k = Math.floor(uu * 2.4), h = K.hash(S.i * 13 + k, c, seed + 3), blink = frac(t * 0.37 + S.i * 0.29) < 0.04;
          let pose = 'sit', face = S.face, x = S.x, y = S.y;
          if (S.kind === 'port') { pose = h < 0.42 ? 'peck' : 'sit'; if (h > 0.9 && frac(uu * 2.4) < 0.3) y--; }
          else { pose = h < 0.5 ? 'peck' : 'sit'; if (h > 0.85) face = -face; x += Math.round(Math.sin(k * 1.7 + c) * 2.5 * s); }
          const open = S.kind === 'port' && h > 0.42 && h < 0.5;
          return [spOf(c), pose, x, y, face, blink, open];
        };
        const squab = here(ci) && here(ci - 1) && K.hash(S.i, ci, seed + 2) < 0.38;
        if (squab) {
          const hx0 = S.x - S.face * 7, hy0 = S.y - 6 - Math.round(Math.sin(t * 5) * 1.2);
          if (u < 1.6) {
            const b = sitPose(ci - 1, u); b[1] = ((t * 7) | 0) % 3 === 0 ? 'up' : 'sit'; b[3] = S.y - (b[1] === 'up' ? 1 : 0); b[6] = true; out.push(b);
            out.push([spOf(ci), flap, hx0, hy0, S.face, false, ((t * 5) | 0) & 1]);
          } else if (u < 2.4) {
            const a = (u - 1.6) / 0.8; out0(a, ci - 1);
            out.push([spOf(ci), a > 0.7 ? 'sit' : flap, Math.round(hx0 + (S.x - hx0) * sm(a)), Math.round(hy0 + (S.y - hy0) * sm(a)), S.face, false, false]);
          } else out.push(sitPose(ci, u));
          return out;
        }
        if (u < 1 && here(ci - 1)) out0(u, ci - 1);
        const gp = 1.2 + K.hash(S.i, ci, seed + 4) * 2.4;
        if (here(ci) && u > gp) {
          if (u < gp + 1.2) {
            const a = sm((u - gp) / 1.2), fx0 = S.x - S.face * n * 0.7, fy0 = S.y - n * 0.5;
            out.push([spOf(ci), a > 0.85 ? 'sit' : flap, fx0 + (S.x - fx0) * a, fy0 + (S.y - fy0) * a - Math.sin(a * Math.PI) * 3, S.face, false, false]);
          } else out.push(sitPose(ci, u));
        }
        return out;
      };

      // atmospheric particles (snowflakes, spring petals, or autumn leaves)
      const partCount = C.flakes ? 16 : C.petals ? 12 : C.leaves ? 10 : 0;
      const airParts = Array.from({ length: Math.round(partCount * s) }, () => ({ x: R.range(0, n), y: R.range(0, n), sp: R.range(2.2, 4.5) * s, ph: R.range(0, TAU), big: R() < 0.5, ci: R.int(0, 2) }));
      const BL = K.layer(n), seedC = [mix(hx('#2e2630'), amb, 0.15), mix(hx('#ecd296'), key, 0.15)];
      const hoverCol = birdCols(SPECIES[pool[0]], key, amb);

      // interactive state (zero R usage!)
      let scatterT = -99, swing = 0, swingV = 0, tapCount = 0;
      const tossed = []; // falling/landed seeds tossed by tap
      const summon = { active: false, tx: fx, ty: gy, born: -99, sp: pool[0], col: hoverCol };

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapCount++;
          const tx = tp.x * n, ty = tp.y * n;
          const hitFeeder = Math.abs(tx - fx) < 8 && ty >= lidY - 4 && ty <= bY + 4;
          if (hitFeeder) {
            scatterT = t;
            swingV += (tx < fx ? 18 : -18);
          } else {
            swingV += (tx < fx ? 7 : -7);
            summon.active = true; summon.tx = cl(tx, 6, n - 6); summon.ty = cl(ty, lawn0, gy); summon.born = t;
            const pickSp = pool[tapCount % pool.length];
            summon.sp = pickSp; summon.col = slots[0].cols[pickSp] || birdCols(SPECIES[pickSp], key, amb);
          }
          // burst of tossed seeds right at tap point (or spilling from feeder!)
          for (let j = 0; j < 10; j++) {
            const ang = (K.hash(tapCount, j, 91) - 0.5) * 2.2 - Math.PI * 0.5;
            const spd = 8 + K.hash(tapCount, j, 92) * 14;
            tossed.push({ x: hitFeeder ? fx : tx, y: hitFeeder ? bY - 4 : ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, born: t, landY: cl(gy - K.hash(tapCount, j, 93) * 5, lawn0 + 1, gy), dark: j & 1 });
          }
          if (tossed.length > 36) tossed.splice(0, tossed.length - 36);
        }

        // hold & drag: push/swing feeder + lure hovering bird!
        const held = g.input.down && g.input.inside;
        if (held) {
          const target = cl((g.input.x * n - fx) * 0.32, -4, 4);
          swingV += (target - swing) * 32 * dt;
        }
        swingV += (-swing * 34 - swingV * 4.2) * dt;
        swing = cl(swing + swingV * dt, -4.5, 4.5);
        const swI = Math.round(swing);
        const st = t - scatterT;

        d.set(bg);
        if (C.stars) for (const [sx, sy, ph] of stars) if (Math.sin(t * 2.2 + ph) > 0.35) d[sy * n + sx] = hx('#eef4ff');
        if (C.sparkle) {
          const spCol = C.sun ? C.sun[2] : GN[4];
          for (const [idx, ph] of sparkles) if (frac(t * 0.4 + ph) < 0.3) d[idx] = spCol;
        }
        if (C.lantern) K.glow(g, fx + swI, lidY + 3, 10, hx('#ffbe5c'), 4, 0.25);

        for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
        for (let y = 0; y < n; y++) {
          const row = y * n;
          for (let x = 0; x < n; x++) {
            const c = feederLayer[row + x];
            if (!c) continue;
            const xx = y > lidY - 3 ? x + swI : x;
            if (xx >= 0 && xx < n) d[row + xx] = c;
          }
        }

        // ambient spilt seed from pecking
        for (const S of slots) {
          if (S.kind !== 'port') continue;
          for (let j = 0; j < 3; j++) {
            const k = Math.floor(t / 0.55) - j, te = k * 0.55 + K.hash(S.i, k, seed + 9) * 0.3, age = t - te;
            if (age < 0 || K.hash(S.i, k, seed + 10) > 0.55) continue;
            const b = at(S, te).find(b2 => b2[1] === 'peck');
            if (!b) continue;
            const sx = S.x + S.face * 4 + swI + Math.round((K.hash(k, S.i, 3) - 0.5) * 3), sy = S.y - 3 + age * age * 40 * s;
            if (sy > gy) continue;
            put(g, sx, sy, seedC[0]); put(g, sx, sy + 1, seedC[k & 1]);
          }
        }
        // tossed interactive seeds (fall & settle on ground)
        for (let i = tossed.length - 1; i >= 0; i--) {
          const sd = tossed[i], age = t - sd.born;
          if (age > 6) { tossed.splice(i, 1); continue; }
          const sy = sd.y + sd.vy * age + 34 * age * age;
          const sx = Math.round(cl(sd.x + sd.vx * Math.min(age, 0.7), 1, n - 2));
          const py = Math.round(Math.min(sd.landY, sy));
          put(g, sx, py, seedC[sd.dark]);
          if (sy < sd.landY) put(g, sx, py - 1, seedC[1]);
        }

        // birds
        const draws = [];
        for (const S of slots) {
          if (st >= 0 && st < 3.6) {
            if (st < 1.8) {
              for (const b of at(S, scatterT)) {
                const a = st / 1.4, dir = S.kind === 'ground' ? (S.x < n / 2 ? -1 : 1) : -S.face;
                draws.push([S, [b[0], ((t * 15 + S.i) | 0) & 1 ? 'up' : 'down', b[2] + dir * (a * a * n * 0.8 + a * 5), b[3] - 2 - a * n * 0.65, dir, false, false]]);
              }
            } else {
              const back = 1.8 + S.i * 0.3;
              for (const b of at(S, t)) {
                if (st < back) continue;
                const a = sm((st - back) / 1.0), fx0 = b[2] - b[4] * n * 0.6, fy0 = b[3] - n * 0.45;
                draws.push([S, a < 1 ? [b[0], a > 0.85 ? 'sit' : ((t * 14) | 0) & 1 ? 'up' : 'down', fx0 + (b[2] - fx0) * a, fy0 + (b[3] - fy0) * a, b[4], false, false] : b]);
              }
            }
          } else {
            for (const b of at(S, t)) draws.push([S, b]);
          }
        }
        for (const [S, b] of draws) {
          const C2 = S.cols[b[0]] || birdCols(SPECIES[b[0]], key, amb); S.cols[b[0]] = C2;
          const onFeeder = S.kind === 'port' && b[1] !== 'up' && b[1] !== 'down';
          const bx = b[2] + (onFeeder ? swI : 0);
          if (bx < -16 || bx > n + 16 || b[3] < -12) continue;
          const face = held ? (g.input.x * n > bx ? 1 : -1) : b[4];
          const box = drawBird(BL, b[1], bx, b[3], face, C2, b[5], b[6]);
          rimBox(BL, box[0], box[1], box[2], box[3], lit, -1, key, 0.35);
          commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
        }

        // summoned visitor swooping to eat tapped seeds!
        if (summon.active) {
          const age = t - summon.born;
          if (age > 4.2) summon.active = false;
          else {
            const fromX = summon.tx < n / 2 ? -6 : n + 6;
            const a = sm(age / 0.7), bx = age < 0.7 ? fromX + (summon.tx - fromX) * a : summon.tx;
            const by2 = age < 0.7 ? 6 + (summon.ty - 6) * a : summon.ty;
            const pose = age < 0.65 ? (((t * 15) | 0) & 1 ? 'up' : 'down') : (((Math.floor(age * 4)) & 1) ? 'peck' : 'sit');
            const box = drawBird(BL, pose, bx, by2, summon.tx < n / 2 ? 1 : -1, summon.col, false, false);
            rimBox(BL, box[0], box[1], box[2], box[3], lit, -1, key, 0.35);
            commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
          }
        }
        // hovering brave bird following held finger + warm seed glint
        if (held) {
          const px = cl(g.input.x * n, 3, n - 4), py = cl(g.input.y * n, 3, n - 4);
          put(g, px, py, seedC[1]); put(g, px + 1, py, key);
          const hx0 = cl(px + (px < fx ? -6 : 6), 5, n - 5), hy0 = cl(py - 2 + Math.sin(t * 8) * 1.2, 6, n - 4);
          const box = drawBird(BL, ((t * 16) | 0) & 1 ? 'up' : 'down', hx0, hy0, px > hx0 ? 1 : -1, hoverCol, false, true);
          rimBox(BL, box[0], box[1], box[2], box[3], lit, -1, key, 0.4);
          commitBox(g, BL, ink, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1);
        }

        // falling snow / spring petals / autumn leaves
        for (const f of airParts) {
          const y = ((f.y + t * f.sp) % (n + 4) + n + 4) % (n + 4) - 2;
          const x = ((f.x + Math.sin(t * 0.9 + f.ph) * 2.2 * s + swing * 0.4) % n + n) % n;
          if (C.flakes) {
            if (f.big) { put(g, x, y, GN[4]); put(g, x + 1, y, GN[3]); put(g, x, y + 1, GN[3]); put(g, x + 1, y + 1, GN[2]); }
            else put(g, x, y, GN[3]);
          } else if (C.petals) {
            put(g, x, y, C.blossom[f.ci]); if (f.big) put(g, x + 1, y, C.blossom[2]);
          } else if (C.leaves) {
            put(g, x, y, C.foliage[f.ci]); if (f.big) put(g, x + 1, y + 1, C.foliage[(f.ci + 1) % 3]);
          }
        }
        // Extra Charm & Yard Friend + Rare Find overlays on Bird Feeder
        if (charmK !== 'None') {
          const cx0 = cl(Math.round(fx + (fx > n * 0.5 ? -10 : 10) + swI * 0.5), 4, n - 5), cy0 = 4;
          if (charmK === 'Wind Chime') {
            rect(g, cx0 - 2, cy0, 5, 1, hx('#c8983c'));
            const sw = Math.round(Math.sin(t * 3.8) * 1.0);
            line(g, cx0 - 2, cy0 + 1, cx0 - 2 + sw, cy0 + 5, hx('#dce8f4'));
            line(g, cx0, cy0 + 1, cx0 + sw, cy0 + 6, hx('#f4e2a8'));
            line(g, cx0 + 2, cy0 + 1, cx0 + 2 + sw, cy0 + 5, hx('#dce8f4'));
          } else if (charmK === 'Red Ribbon') {
            const rx0 = Math.round(fx + swI), ry0 = 5, fl = Math.sin(t * 5) > 0 ? 1 : 0;
            rect(g, rx0 - 2, ry0, 5, 2, hx('#d83240')); put(g, rx0, ry0, hx('#ff848c'));
            line(g, rx0 - 1, ry0 + 2, rx0 - 2 - fl, ry0 + 5, hx('#c02434'));
            line(g, rx0 + 1, ry0 + 2, rx0 + 2 + fl, ry0 + 5, hx('#e84452'));
          } else if (charmK === 'Pinecone') {
            line(g, cx0, 1, cx0, cy0 + 1, hx('#5c3e26'));
            rect(g, cx0 - 1, cy0 + 1, 3, 4, hx('#6c4424')); put(g, cx0, cy0 + 2, hx('#9c6a3c')); put(g, cx0 - 1, cy0 + 3, hx('#9c6a3c')); put(g, cx0 + 1, cy0 + 4, hx('#4a2c16'));
          } else if (charmK === 'Berry Sprig') {
            line(g, cx0 - 2, cy0 + 1, cx0 + 2, cy0 + 3, hx('#2e6c3c'));
            put(g, cx0 - 1, cy0 + 2, hx('#e63038')); put(g, cx0 + 1, cy0 + 2, hx('#ff5c60')); put(g, cx0, cy0 + 4, hx('#e63038'));
          }
        }
        if (friendK === 'Squirrel') {
          const sqx = fx > n * 0.5 ? 6 : n - 8, sqy = gy - 2, hop = Math.sin(t * 5.2) > 0.7 ? -1 : 0;
          rect(g, sqx - 2, sqy - 3 + hop, 5, 4, hx('#b6622c')); put(g, sqx + 2, sqy - 3 + hop, ink);
          put(g, sqx - 3, sqy - 2 + hop, hx('#d8803c')); put(g, sqx - 4, sqy - 4 + hop, hx('#d8803c')); put(g, sqx - 3, sqy - 5 + hop, hx('#f0a85c')); // bushy tail
          put(g, sqx + 1, sqy - 1 + hop, hx('#f2dec4'));
        } else if (friendK === 'Ladybugs') {
          for (let k = 0; k < 2; k++) {
            const lx = Math.round(((t * 2.2 + k * 18) % (n - 6)) + 3), ly = gy - 1 - k;
            rect(g, lx, ly, 2, 2, hx('#e03030')); put(g, lx, ly, ink);
          }
        } else if (friendK === 'Butterflies') {
          for (let k = 0; k < 2; k++) {
            const bx = Math.round(7 + k * (n - 15) + Math.sin(t * 2.4 + k * 2) * 3), by = Math.round(hor - 2 + Math.cos(t * 3.2 + k) * 2.5), wf = Math.floor(t * 9 + k) & 1;
            const bc = k ? hx('#74c8f4') : hx('#f8c440');
            put(g, bx - 1, by - wf, bc); put(g, bx + 1, by - wf, bc); put(g, bx, by, ink);
          }
        } else if (friendK === 'Snowman') {
          const sx0 = fx > n * 0.5 ? 7 : n - 8, sy0 = gy - 1;
          K.ell(g, sx0, sy0 - 2, 2.6, 2.2, hx('#eef4fa')); K.ell(g, sx0, sy0 - 5, 1.8, 1.6, hx('#ffffff'));
          put(g, sx0 + 1, sy0 - 5, hx('#ee7424')); rect(g, sx0 - 2, sy0 - 7, 5, 1, hx('#282a38')); rect(g, sx0 - 1, sy0 - 9, 3, 2, hx('#282a38'));
        }
        if (rf.tier === 1) {
          // Rare · Golden Acorn dangling from feeder top with sparkling star glint
          const ax = Math.round(fx + swI + (fx > n * 0.5 ? -6 : 6)), ay = Math.round(hor * 0.45);
          line(g, ax, 2, ax, ay - 2, hx('#c89220'));
          rect(g, ax - 2, ay - 2, 5, 2, hx('#8c5a18'));
          rect(g, ax - 2, ay, 5, 3, hx('#e8b228')); put(g, ax - 1, ay, hx('#fff4b4')); put(g, ax, ay + 3, hx('#b87c18'));
          if ((Math.floor(t * 5) % 4) === 0) { put(g, ax, ay - 4, hx('#ffffff')); put(g, ax + 2, ay - 1, hx('#fff4b4')); }
        } else if (rf.tier === 2) {
          // Secret · Hummingbird hovering beside the feeder with fast shimmering emerald & ruby wings
          const hbx = Math.round(cl(fx + (fx > n * 0.5 ? -10 : 10) + Math.sin(t * 2.3) * 2.5, 5, n - 6));
          const hby = Math.round(hor * 0.58 + Math.cos(t * 3.1) * 2.2);
          const wf = Math.floor(t * 22) & 1, dirH = hbx < fx ? 1 : -1;
          rect(g, hbx - 1, hby, 3, 2, hx('#1ea87c')); put(g, hbx + dirH, hby + 1, hx('#e8385c')); // ruby throat
          put(g, hbx + dirH * 2, hby, hx('#34d8a4')); put(g, hbx + dirH * 2, hby, ink); // head/eye
          line(g, hbx + dirH * 2, hby, hbx + dirH * 4, hby, hx('#282430')); // long slender needle bill
          put(g, hbx - dirH * 2, hby + 1, hx('#146858')); // tail
          put(g, hbx - dirH, hby - 1 - wf, hx('#8cf4d8')); put(g, hbx, hby - 2 + wf, hx('#d8fff4')); // blur wings
        }
      };
    },
  });

  // ================================================================ Flamingos
  const FL_SKY = {
    Sunset: { sky: ramp(['#3a2c6a', '#563a7e', '#80468a', '#b25686', '#de747e', '#f6a274', '#ffcc88']), water: ramp(['#ffc890', '#e8968c', '#c27490', '#9a5a8a', '#784880', '#5c3a74']), key: hx('#ffc47a'), amb: hx('#34265c'), sun: ramp(['#ff9858', '#ffd690', '#fff4dc']), sunUp: 0.45 },
    Golden: { sky: ramp(['#56649e', '#7478ac', '#9c88ae', '#c89aa2', '#eab48e', '#fcd294']), water: ramp(['#ffe0a4', '#f0b896', '#d49a92', '#ae7e90', '#8a6888', '#6c5680']), key: hx('#ffdc98'), amb: hx('#424478'), sun: ramp(['#ffc070', '#ffe8b0', '#fffaea']), sunUp: 0.75 },
    Dusk: { sky: ramp(['#1c1c48', '#2a2458', '#432e68', '#683a76', '#9a4876', '#cc6672', '#ec906e']), water: ramp(['#f09a7c', '#bc6a7c', '#8c4e76', '#663e6e', '#4a3064', '#382658']), key: hx('#ffa274'), amb: hx('#221c46'), sun: ramp(['#e86a58', '#ffa070', '#ffd0a0']), sunUp: -0.2, stars: 1 },
    Turquoise: { sky: ramp(['#3882c8', '#529cd8', '#74b8e4', '#9cd2ee', '#c6e8f4', '#e8f4f2']), water: ramp(['#8ce2dc', '#58c8ca', '#38aab6', '#288ca0', '#20728c', '#1c5a78']), key: hx('#fff6d2'), amb: hx('#1e4c6a'), sun: ramp(['#ffe08a', '#fff4be', '#fffdf2']), sunUp: 0.85 },
    Dawn: { sky: ramp(['#5a6ea4', '#7884b4', '#9c9ac2', '#c4b0c6', '#e6c6c0', '#fae0cc']), water: ramp(['#f8dcc8', '#d6bcc8', '#b0a2c2', '#8c8ab4', '#6e74a4', '#566092']), key: hx('#ffe8cc'), amb: hx('#444c78'), sun: ramp(['#f6c4a4', '#ffe2c4', '#fff6ea']), sunUp: 0.3, mist: hx('#f4e6e4') },
    Moonrise: { sky: ramp(['#0e1432', '#141e48', '#1e2c5e', '#2a3e76', '#3a528c', '#4e6aa2']), water: ramp(['#6c86b8', '#4c6496', '#364a78', '#263862', '#1c2a4e', '#141e3c']), key: hx('#dceaff'), amb: hx('#121a3c'), sun: ramp(['#9cb8e8', '#d8e8ff', '#f4f8ff']), sunUp: 0.65, stars: 1, moon: 1 },
  };

  const FL_PLUMAGE = {
    'Coral Pink': { pink: '#f08aa0', cov: '#e24e6e', leg: '#f09cb0' },
    Rose: { pink: '#e86892', cov: '#c83266', leg: '#e67ea2' },
    Crimson: { pink: '#f26a58', cov: '#d42c38', leg: '#f08270' },
    Blush: { pink: '#f4b8c2', cov: '#e44862', leg: '#f2aebc' },
  };

  // procedural flamingo (or origami / chick) into layers L (body) & LL (thin legs)
  const drawFlamingo = (L, LL, o, C, sunX, style) => {
    const z = o.z, f = o.f, chick = !!o.chick;
    const legLen = (chick ? 6.5 : 11) * z, rx = (chick ? 3.2 : 5.4) * z, ry = (chick ? 2.2 : 3.0) * z;
    const bx = o.x - f * 1.2 * z, by = o.wy - legLen - ry + 1 + (o.legs === 'one' ? -0.5 : 0);
    const Lt = [cl((sunX - o.x) / 20, -0.8, 0.8), -0.55, 0.55];
    const B = C.pink, CV = C.cov, BK = C.black, LG = C.leg;

    // legs
    const hipY = Math.round(by + ry), legX = [Math.round(bx + f * 0.2 * z), Math.round(bx + f * 1.4 * z)];
    const leg = (hx0, kind) => {
      const ax = hx0 - f * Math.round(0.6 * z), ay = Math.round(hipY + (o.wy - hipY) * 0.5);
      if (kind === 'down') {
        line(LL, hx0, hipY, ax, ay, LG[1]); line(LL, ax, ay, ax, o.wy, LG[1]);
        put(LL, ax - f, ay, LG[1]); put(LL, ax, ay, LG[2]);
      } else if (kind === 'tuck') {
        // clearly visible bent tucked knee sticking back behind the standing leg!
        const kx = hx0 - f * Math.round(3.6 * z), ky = hipY + Math.round(3.4 * z);
        line(LL, hx0, hipY, kx, ky, LG[1]); line(LL, kx, ky, hx0 + f * Math.round(0.8 * z), hipY + 1, LG[0]);
        put(LL, kx, ky, LG[2]); put(LL, kx - f, ky, LG[2]);
      } else {
        const kx = hx0 + f * Math.round(2.2 * z), ky = hipY + Math.round(3.5 * z);
        line(LL, hx0, hipY, kx, ky, LG[1]); line(LL, kx, ky, kx - f * Math.round(1.5 * z), ky + Math.round(4 * z), LG[1]);
        put(LL, kx, ky, LG[2]);
      }
    };
    if (o.legs === 'one' && !chick) { leg(legX[0], 'tuck'); leg(legX[1], 'down'); }
    else if (o.legs === 'step') { leg(legX[0], o.st ? 'lift' : 'down'); leg(legX[1], o.st ? 'down' : 'lift'); }
    else { leg(legX[0], 'down'); leg(legX[1], 'down'); }

    // organic cel-shaded style (with optional futuristic cryo-titanium paneling)
    const cryo = style === 'cryo';

    const wing = (dx, dy, deep) => {
      const w = o.w, S0 = [bx + f * 2.2 * z + dx, by - 1.6 * z + dy], Wr = [bx + f * (2.2 - 1.6 * w) * z + dx, by - (2 + 7.5 * w) * z + dy];
      const Tp = [bx - f * (2 + 3.5 * w) * z + dx, by - (2 + 10 * w) * z + dy], Rr = [bx - f * 4.2 * z + dx, by - 0.6 * z + dy];
      const side = (P0, A, B2) => (B2[0] - A[0]) * (P0[1] - A[1]) - (B2[1] - A[1]) * (P0[0] - A[0]);
      const Q = [Tp[0] + (Rr[0] - Tp[0]) * 0.4, Tp[1] + (Rr[1] - Tp[1]) * 0.4], sS = Math.sign(side(S0, Wr, Q)), Lx = Wr[0] - S0[0], Ly = Wr[1] - S0[1], Ll = Math.hypot(Lx, Ly) || 1;
      X.poly(L, [S0[0], S0[1], Wr[0], Wr[1], Tp[0], Tp[1], Rr[0], Rr[1]], (x, y) => {
        const P2 = [x + 0.5, y + 0.5], cov = Math.sign(side(P2, Wr, Q)) === sS;
        if (deep) return cov ? CV[0] : BK[0];
        if (!cov) return BK[1];
        const dl = Math.abs(Lx * (P2[1] - S0[1]) - Ly * (P2[0] - S0[0])) / Ll;
        if (cryo && Math.abs(dl - 2.2 * z) < 0.65) return C.glow || B[4];
        return dl < 1.3 ? B[4] : dl < 3 * z ? CV[3] : CV[2];
      });
    };
    if (!chick && o.w > 0.12) wing(f * 1, -1, true);

    K.ell(L, bx, by, rx, ry, (x, y, nx, ny) => {
      const u = nx * f;
      if (!chick && u < -0.62 && ny > -0.3) return ny > 0.4 ? BK[0] : BK[1];
      if (cryo && !chick && Math.abs(ny + 0.15) < 0.18 && u > -0.45 && u < 0.55) return C.glow || B[4];
      if (!chick && o.w <= 0.12 && ny < 0.25 && u > -0.75 && u < 0.35 && ny > -0.95) return K.cel(nx, ny, Lt, [CV[0], CV[1], CV[2], CV[3]]);
      return K.cel(nx, ny, Lt, [B[1], B[2], B[3], B[4]]);
    });
    if (!chick) { put(L, bx - f * (rx + 0.5), by, B[1]); put(L, bx - f * (rx + 0.5), by + 1, BK[0]); }

    const sx = bx + f * rx * 0.7, sy = by - ry * 0.55;
    let P1, P2, P3;
    if (chick) {
      P1 = [sx + f * 1.2 * z, sy - 1.5 * z]; P2 = [sx + f * 0.4 * z, sy - 3 * z]; P3 = [sx + f * 1.2 * z, sy - 4.5 * z + o.bob];
    } else if (o.neck === 'down') {
      P1 = [sx + f * 3 * z, sy - 2 * z]; P2 = [sx + f * 6 * z + o.sw * 0.5, sy + 1 * z]; P3 = [sx + f * 6.5 * z + o.sw, o.wy + 1];
    } else if (o.neck === 'preen') {
      P1 = [sx + f * 3 * z, sy - 7 * z]; P2 = [sx - f * 3 * z, sy - 9 * z]; P3 = [bx - f * 1.5 * z, by - ry - 0.8 * z];
    } else {
      const up = o.w > 0.12 ? 1.5 * z : 0;
      P1 = [sx + f * 3 * z, sy - 3 * z]; P2 = [sx - f * 3.2 * z, sy - 7 * z - up * 0.5]; P3 = [sx + f * 0.8 * z + o.sw * 0.3, sy - 11.5 * z - up + o.bob];
    }
    const steps = Math.ceil((chick ? 12 : 24) * z);
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, a = (1 - u) ** 3, b2 = 3 * (1 - u) * (1 - u) * u, c2 = 3 * (1 - u) * u * u, d2 = u ** 3;
      const x = a * sx + b2 * P1[0] + c2 * P2[0] + d2 * P3[0], y = a * sy + b2 * P1[1] + c2 * P2[1] + d2 * P3[1];
      const xx = Math.round(x - 0.5), yy = Math.round(y - 0.5);
      put(L, xx, yy, B[2]);
      if (u < (o.neck === 'down' ? 0.72 : 0.3)) { put(L, xx + 1, yy, B[2]); put(L, xx, yy + 1, B[2]); put(L, xx + 1, yy + 1, B[2]); }
    }
    if (o.neck !== 'down') {
      const hx0 = Math.round(P3[0] - 0.5), hy0 = Math.round(P3[1] - 0.5), hr = Math.max(1.2, (chick ? 1.1 : 1.4) * z);
      K.ell(L, hx0 + f * 0.4, hy0, hr, hr * 0.85, (x, y, nx, ny) => (ny < -0.2 && nx * f > -0.3 ? B[4] : B[3]));
      put(L, hx0 + f * 1, hy0 - 1, C.eye);
      const bl = Math.max(2, Math.round((chick ? 1.5 : 2.2) * z)), bx0 = hx0 + f * Math.round(hr + 0.5);
      if (o.neck === 'preen') { put(L, bx0, hy0 + 1, C.bill); put(L, bx0, hy0 + 2, BK[1]); }
      else {
        for (let k = 0; k < bl; k++) put(L, bx0 + f * k, hy0, C.bill);
        if (!chick) { put(L, bx0 + f * (bl - 1), hy0 + 1, C.bill); put(L, bx0 + f * (bl - 1), hy0 + 2, BK[1]); put(L, bx0 + f * (bl - 2), hy0 + 2, BK[1]); put(L, bx0 + f * (bl - 2), hy0 + 1, C.bill); }
      }
    }
    if (!chick && o.w > 0.12) wing(0, 0, false);
    const x0 = Math.floor(Math.min(bx - rx - 6 * z, P3[0] - 4)), x1 = Math.ceil(Math.max(bx + rx + 6 * z, P3[0] + 5)), y0 = Math.floor(Math.min(P3[1] - 3, by - (3 + 10 * o.w) * z - 2));
    return [x0, y0, x1, o.wy + 2];
  };

  add({
    name: 'Flamingos', countTraits: ["Sky","Flock","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap the water or a flamingo to ripple the lagoon and trigger a cascading wing-stretch; hold and drag to stir wakes and make the flock turn and dance.',
    recipe: 'A flock of pink flamingos wading in a lagoon across sunset, golden afternoon, turquoise tropics, dawn mist or moonrise. One stands on one leg, one feeds upside down, one spreads its crimson wings, each over its own shimmering reflection. Tap to ripple and trigger a cascading wing display; drag to stir wakes and lead their dance.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const leg = legOf(g, 'Flamingos', ['Bioluminescent Lagoon', 'Neon Synthwave', 'Cryo-Stasis Bay']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ======================== LEGENDARY 0: BIOLUMINESCENT LAGOON ========================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const glowK = wpick(LR, [['Electric Cyan', 3], ['Violet Plasma', 3], ['Seafoam Gold', 2]]);
        const skyK = wpick(LR, [['Starfield', 3], ['Aurora Veil', 3], ['Crescent Moon', 2]]);
        const flockK = wpick(LR, [['Trio', 3], ['Duet', 3], ['Quartet', 2]]);
        T(g, 'Glow', glowK); T(g, 'Sky', skyK); T(g, 'Flock', flockK); T(g, 'Lagoon', 'Bioluminescent');

        const GP = {
          'Electric Cyan': { g: ramp(['#0c365c', '#146e98', '#22b8dc', '#7ceeff', '#e0fcff']), pink: '#f4a2bc', cov: '#f05c8c', sky: ramp(['#060a1e', '#0a1230', '#101c46', '#16285a']), water: ramp(['#102648', '#0c1c38', '#08142a', '#060e20']) },
          'Violet Plasma': { g: ramp(['#2c145c', '#5e24a8', '#a648f2', '#e096ff', '#f8e0ff']), pink: '#ffa8c4', cov: '#ff5c94', sky: ramp(['#0a081e', '#140e30', '#201646', '#2c1e5c']), water: ramp(['#201442', '#160e32', '#100a24', '#0a081a']) },
          'Seafoam Gold': { g: ramp(['#0e3e44', '#1a7a78', '#38c0ae', '#8cecd4', '#f8f2b8']), pink: '#fab4a0', cov: '#f26a62', sky: ramp(['#081020', '#0c1a32', '#122646', '#1a345a']), water: ramp(['#102c3c', '#0c2030', '#081824', '#06101c']) },
        }[glowK];
        const G = GP.g, key = G[3], amb = GP.sky[0], ink = hx('#0c0e22');
        const hor = Math.round(n * 0.38);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        K.bands(g0, 0, hor, GP.sky);
        // distant dark silhouette ridge
        const ph = LR.range(0, 8);
        for (let x = 0; x < n; x++) {
          const h = Math.round(1.5 + Math.abs(Math.sin(x * 0.14 + ph)) * 3);
          for (let y = hor - h; y < hor; y++) bg[y * n + x] = mix(GP.sky[0], G[0], 0.25);
        }
        for (let y = hor; y < n; y++) {
          const b = Math.min(3, Math.floor(((y - hor) / (n - hor)) * 4));
          for (let x = 0; x < n; x++) bg[y * n + x] = GP.water[b];
        }
        const stars = Array.from({ length: 24 }, () => [LR.int(1, n - 2), LR.int(1, hor - 4), LR.range(0, TAU)]);
        if (skyK === 'Crescent Moon') {
          const mx = Math.round(n * LR.range(0.22, 0.78)), my = Math.round(hor * 0.42);
          K.glow(g0, mx, my, 12, G[2], 4, 0.35);
          K.ell(g0, mx, my, 3.2, 3.2, () => G[4]);
          K.ell(g0, mx + 1.5, my - 0.5, 2.8, 2.8, () => GP.sky[1]);
        }
        const motes = Array.from({ length: 28 }, () => ({ x: LR.range(2, n - 2), y: LR.range(hor + 2, n - 2), ph: LR.range(0, TAU), sp: LR.range(0.5, 1.5) }));
        const cnt = flockK === 'Duet' ? 2 : flockK === 'Trio' ? 3 : 4;
        const qLanes = [0.13, 0.37, 0.63, 0.87], qFace = [1, -1, 1, -1];
        const birds = [];
        for (let i = 0; i < cnt; i++) {
          const x = flockK === 'Duet' ? Math.round(n * (i === 0 ? 0.3 : 0.7)) : Math.round(n * (cnt === 4 ? qLanes[i] : (i + 0.5) / cnt));
          const wy = flockK === 'Duet' ? Math.round(n * 0.85) : Math.round(n * (0.68 + ((i & 1) ? 0.04 : 0.19)));
          const f = flockK === 'Duet' ? (i === 0 ? 1 : -1) : (cnt === 4 ? qFace[i] : (i % 2 === 0 ? 1 : -1));
          birds.push({ x, wy, f, z: (flockK === 'Duet' ? 0.92 : (0.56 + 0.3 * (wy - n * 0.64) / (n * 0.3))) * s, role: ['one', 'feed', 'stretch', 'stand'][i % 4], ph: LR.range(0, 12), per: 11 });
        }
        birds.sort((a, b) => a.wy - b.wy);
        const cols = { pink: lit5(hx(GP.pink), key, amb), cov: [mix(hx(GP.cov), amb, 0.35), hx(GP.cov), mix(hx(GP.cov), key, 0.3), G[4]], black: [hx('#121028'), hx('#241c44')], leg: [G[1], G[2], G[4]], bill: G[4], eye: hx('#120e24') };
        const L = K.layer(n), LL = K.layer(n);
        const ripples = [];
        let tapT = -99;

        return (t, dt) => {
          for (const tp of g.input.taps()) { tapT = t; ripples.push({ x: tp.x * n, y: cl(tp.y * n, hor + 1, n - 2), born: t }); }
          if (g.input.down && g.input.inside && ((t * 12) | 0) % 2 === 0) ripples.push({ x: g.input.x * n, y: cl(g.input.y * n, hor + 1, n - 2), born: t, small: 1 });
          if (ripples.length > 14) ripples.splice(0, ripples.length - 14);
          d.set(bg);
          if (skyK === 'Aurora Veil') {
            for (let x = 0; x < n; x++) {
              const top = Math.round(3 + Math.sin(x * 0.14 + t * 0.7) * 2.5 + Math.cos(x * 0.07 - t * 0.4) * 1.5);
              for (let k = 0; k < 8; k++) { const y = top + k; if (y >= 0 && y < hor - 2) d[y * n + x] = mix(d[y * n + x], k < 4 ? G[2] : G[1], (1 - k / 8) * 0.55); }
            }
          }
          for (const [sx, sy, ph2] of stars) d[sy * n + sx] = Math.sin(t * 2 + ph2) > 0.2 ? G[4] : G[2];
          // glowing dinoflagellate motes underwater
          for (const m of motes) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 * m.sp + m.ph);
            const mx = Math.round((m.x + Math.sin(t * 0.5 + m.ph) * 2 + n) % n), my = Math.round(m.y);
            if (pulse > 0.45) d[my * n + mx] = pulse > 0.8 ? G[4] : G[2];
          }
          // interactive glowing bioluminescent rings
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i], age = t - rp.born;
            if (age > 1.8) { ripples.splice(i, 1); continue; }
            const rx2 = (rp.small ? 2 : 3) + age * (rp.small ? 9 : 16), ry2 = rx2 * 0.35, a = (1 - age / 1.8) * 0.85;
            for (let q = 0; q < 20; q++) {
              const ang = (q / 20) * TAU, px = Math.round(rp.x + Math.cos(ang) * rx2), py = Math.round(rp.y + Math.sin(ang) * ry2);
              if (px >= 0 && px < n && py > hor && py < n) d[py * n + px] = mix(d[py * n + px], G[4], a);
            }
          }
          const tt = t - tapT, stretchAll = tt >= 0 && tt < 3.0 ? Math.sin(Math.min(1, tt / 3.0) * Math.PI) : 0;
          for (const b of birds) {
            const u = frac((t + b.ph) / b.per) * b.per;
            const o = { x: b.x, wy: b.wy, f: b.f, z: b.z, legs: b.role === 'one' ? 'one' : 'two', neck: (b.role === 'feed' && u < 7) ? 'down' : 'up', w: b.role === 'stretch' && u > 2 && u < 6 ? Math.sin((u - 2) / 4 * Math.PI) : 0, sw: Math.round(Math.sin(t * 1.4 + b.ph) * 1.5), bob: Math.round(Math.sin(t * 0.9 + b.ph) * 0.6), st: 0 };
            if (stretchAll > 0 && o.neck !== 'down') o.w = Math.max(o.w, Math.min(1, stretchAll * 1.5));
            if (g.input.down && g.input.inside) { o.f = g.input.x * n >= o.x ? 1 : -1; o.w = Math.max(o.w, 0.75); }
            const box = drawFlamingo(L, LL, o, cols, o.x);
            // underlit glow rim from glowing lagoon water below!
            rimBox(L, box[0], box[1], box[2], box[3], 0, 1, G[3], 0.55);
            const x0 = Math.max(0, box[0] - 1), x1 = Math.min(n - 1, box[2] + 1), y0 = Math.max(0, box[1] - 1), wy = b.wy;
            reflect(g, [L, LL], x0, x1, y0, wy, hor, t, seed, amb, 0.35, G[2]);
            for (let y = wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) { L.d[y * n + x] = 0; LL.d[y * n + x] = 0; }
            commitBox(g, L, ink, x0 - 1, y0 - 1, x1 + 1, wy);
            commitBox(g, LL, 0, x0 - 1, y0 - 1, x1 + 1, wy);
            // glowing plankton pool & rings around legs
            for (let x = Math.max(0, o.x - 4); x <= Math.min(n - 1, o.x + 4); x++) {
              const p = 1 - Math.abs(x - o.x) / 5;
              d[wy * n + x] = mix(d[wy * n + x], G[3], p * 0.65);
              if (wy + 1 < n) d[(wy + 1) * n + x] = mix(d[(wy + 1) * n + x], G[2], p * 0.45);
            }
            const rr = frac(t * 0.7 + b.ph) * 5.5 * b.z + 1.2, a = 0.85 * (1 - rr / (5.5 * b.z + 1.2));
            for (let x = Math.max(0, Math.round(o.x - rr)); x <= Math.min(n - 1, Math.round(o.x + rr)); x++) {
              const e = Math.abs(x - o.x) / rr;
              if (e > 0.55) { d[wy * n + x] = mix(d[wy * n + x], G[4], a); if (wy + 1 < n) d[(wy + 1) * n + x] = mix(d[(wy + 1) * n + x], G[2], a * 0.7); }
            }
          }
        };
      }

      // ======================== LEGENDARY 1: NEON SYNTHWAVE ========================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const palK = wpick(LR, [['Miami Sunset', 3], ['Laser Violet', 3], ['Solar Chrome', 2]]);
        const gridK = wpick(LR, [['Perspective', 3], ['Wave Bars', 3], ['Checker Horizon', 2]]);
        const backK = wpick(LR, [['Wireframe Peaks', 3], ['Palm Silhouettes', 3], ['City Skyline', 2]]);
        T(g, 'Palette', palK); T(g, 'Grid', gridK); T(g, 'Backdrop', backK); T(g, 'Flock', 'Cyber Trio');

        const SP = {
          'Miami Sunset': { sky: ramp(['#120828', '#220e48', '#3c146c', '#681c82', '#a42688', '#dc3c7c']), sun: ramp(['#ff3878', '#ff6c58', '#ffb248', '#fff288']), grid: hx('#36e4f8'), floor: hx('#100824'), neon: hx('#ff4ca8'), key: hx('#66f4ff'), amb: hx('#16082c') },
          'Laser Violet': { sky: ramp(['#0c0824', '#1a1040', '#321864', '#562286', '#8430a2', '#be4cb2']), sun: ramp(['#c838a8', '#f25c84', '#ff9e64', '#ffe89c']), grid: hx('#f458b8'), floor: hx('#120822'), neon: hx('#60d8ff'), key: hx('#ffa4dc'), amb: hx('#140826') },
          'Solar Chrome': { sky: ramp(['#100c20', '#201436', '#381e4e', '#5e285c', '#92365c', '#cc4e54']), sun: ramp(['#e4343c', '#f86c3c', '#ffba48', '#fff4a8']), grid: hx('#ff7c48'), floor: hx('#140c20'), neon: hx('#82d8ff'), key: hx('#ffdc88'), amb: hx('#180c24') },
        }[palK];
        const hor = Math.round(n * 0.44), sunX = Math.round(n * 0.5), sunY = hor - 6, sunR = 9.5;
        const key = SP.key, amb = SP.amb, ink = hx('#10081e');
        const bg = new Uint32Array(n * n);
        K.bands({ n, d: bg }, 0, hor, SP.sky);
        // twinkling retro star dots
        for (let k = 0; k < 18; k++) bg[LR.int(1, hor - 8) * n + LR.int(1, n - 2)] = hx('#e4dcff');
        // giant sliced retro synthwave sun!
        for (let y = Math.max(0, Math.floor(sunY - sunR)); y < hor; y++) {
          for (let x = Math.max(0, Math.floor(sunX - sunR)); x <= Math.min(n - 1, Math.ceil(sunX + sunR)); x++) {
            const dx = x - sunX, dy = y - sunY;
            if (dx * dx + dy * dy > sunR * sunR) continue;
            // iconic horizontal scanline cuts in lower half of sun
            if (dy > 1 && ((y % 3 === 0) || (dy > 5 && y % 2 === 0))) continue;
            const u = cl((sunY + sunR - y) / (sunR * 2), 0, 0.999);
            bg[y * n + x] = SP.sun[Math.floor(u * SP.sun.length)];
          }
        }
        // distant backdrop silhouette
        if (backK === 'Wireframe Peaks') {
          const ph = LR.range(0, 6);
          for (let x = 0; x < n; x++) {
            const p1 = Math.max(0, 1 - Math.abs((x - 10) / 10)) * 9, p2 = Math.max(0, 1 - Math.abs((x - 39) / 11)) * 10, p3 = Math.max(0, 1 - Math.abs((x - 25) / 8)) * 5;
            const h = Math.round(Math.max(1, p1, p2, p3));
            for (let y = hor - h; y < hor; y++) bg[y * n + x] = y === hor - h ? SP.grid : SP.floor;
          }
        } else if (backK === 'City Skyline') {
          for (let x = 0; x < n; x++) {
            const b = x >> 2, h = Math.round(2 + K.hash(b, 7, seed) * 9);
            for (let y = hor - h; y < hor; y++) {
              const win = (x % 4 === 1 || x % 4 === 2) && (y % 2 === 0) && K.hash(x, y, seed) < 0.45;
              bg[y * n + x] = win ? SP.sun[3] : (y === hor - h ? SP.neon : SP.floor);
            }
          }
        } else {
          // Palm silhouettes flanking the retro sun
          for (let x = 0; x < n; x++) bg[(hor - 1) * n + x] = SP.floor;
          for (const px of [7, n - 8]) {
            const dir = px < n / 2 ? 1 : -1;
            line({ n, d: bg }, px, hor - 1, px + dir * 2, hor - 12, SP.floor);
            for (const [fx2, fy2] of [[-5, -2], [-4, -5], [4, -4], [5, -1], [0, -6]]) line({ n, d: bg }, px + dir * 2, hor - 12, px + dir * 2 + fx2, hor - 12 + fy2, SP.floor);
          }
        }
        // dark synthwave floor base
        for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === hor ? SP.neon : SP.floor;

        const birds = [
          { x: Math.round(n * 0.2), wy: Math.round(n * 0.74), f: 1, z: 0.72 * s, role: 'stretch', ph: 1 },
          { x: Math.round(n * 0.5), wy: Math.round(n * 0.88), f: 1, z: 0.9 * s, role: 'one', ph: 3 },
          { x: Math.round(n * 0.8), wy: Math.round(n * 0.78), f: -1, z: 0.78 * s, role: 'feed', ph: 5 },
        ];
        const cols = {
          pink: [hx('#4a1448'), hx('#982476'), hx('#ea4498'), hx('#ff86c4'), hx('#ffe8f6')],
          cov: [hx('#22386c'), hx('#2874b8'), hx('#3cc8ec'), hx('#b8f8ff')],
          black: [hx('#180c2e'), hx('#32185c')],
          leg: [SP.grid, SP.key, hx('#ffffff')],
          bill: hx('#ffe898'), eye: hx('#120820'),
        };
        const L = K.layer(n), LL = K.layer(n);
        let pulseT = -99;

        return (t, dt) => {
          if (g.input.taps().length) pulseT = t;
          const held = g.input.down && g.input.inside;
          const vpX = held ? cl(g.input.x * n, 10, n - 10) : sunX;
          const scroll = t * (held ? 2.6 : 1.3);
          d.set(bg);

          // animated retro synthwave floor grid
          for (let y = hor + 1; y < n; y++) {
            const v = (y - hor) / (n - hor), row = y * n;
            const zDepth = 1 / (v + 0.08);
            const hLine = frac(zDepth * 0.45 - scroll * 0.5) < 0.14;
            for (let x = 0; x < n; x++) {
              const gx = (x - vpX) / (v + 0.12) * 0.14;
              if (gridK === 'Checker Horizon') {
                const ck = ((Math.floor(gx) + Math.floor(zDepth * 0.45 - scroll * 0.5)) & 1);
                if (ck) d[row + x] = mix(SP.floor, SP.grid, 0.25 + v * 0.25);
              } else if (gridK === 'Wave Bars') {
                const wv = Math.sin(x * 0.25 + t * 3 + y * 0.2) * 0.5 + 0.5;
                if (hLine || (Math.abs(frac(gx) - 0.5) < 0.06 && wv > 0.4)) d[row + x] = mix(SP.floor, SP.grid, 0.35 + v * 0.55);
              } else {
                const vLine = Math.abs(frac(gx + 0.5) - 0.5) < 0.055;
                if (hLine || vLine) d[row + x] = mix(SP.floor, SP.grid, 0.3 + v * 0.6);
              }
            }
          }
          // pulse wave radiating from horizon on tap
          const pt = t - pulseT;
          if (pt >= 0 && pt < 1.2) {
            const py = Math.round(hor + (pt / 1.2) * (n - hor));
            if (py < n) for (let x = 0; x < n; x++) d[py * n + x] = SP.sun[3];
          }
          const stretchAll = pt >= 0 && pt < 2.8 ? Math.sin((pt / 2.8) * Math.PI) : 0;
          for (const b of birds) {
            const o = { x: b.x, wy: b.wy, f: held ? (vpX >= b.x ? 1 : -1) : b.f, z: b.z, legs: b.role === 'one' ? 'one' : 'two', neck: b.role === 'feed' && !held && stretchAll <= 0 ? 'down' : 'up', w: b.role === 'stretch' ? (0.4 + 0.4 * Math.sin(t * 2)) : 0, sw: Math.round(Math.sin(t * 2 + b.ph) * 1.5), bob: Math.round(Math.sin(t * 1.5 + b.ph) * 0.6), st: 0 };
            if (stretchAll > 0 || held) o.w = Math.max(o.w, held ? 0.9 : Math.min(1, stretchAll * 1.5));
            const box = drawFlamingo(L, LL, o, cols, sunX);
            rimBox(L, box[0], box[1], box[2], box[3], sunX > o.x ? 1 : -1, -1, SP.grid, 0.5);
            const x0 = Math.max(0, box[0] - 1), x1 = Math.min(n - 1, box[2] + 1), y0 = Math.max(0, box[1] - 1), wy = b.wy;
            reflect(g, [L, LL], x0, x1, y0, wy, hor, t, seed, amb, 0.45, SP.neon);
            for (let y = wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) { L.d[y * n + x] = 0; LL.d[y * n + x] = 0; }
            commitBox(g, L, ink, x0 - 1, y0 - 1, x1 + 1, wy);
            commitBox(g, LL, 0, x0 - 1, y0 - 1, x1 + 1, wy);
          }
        };
      }

      // ======================== LEGENDARY 2: CRYO-STASIS BAY (Futuristic · Cryo-Stasis Chamber) ========================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const coolK = wpick(LR, [['Sub-Zero Cyan', 1], ['Glacial Chrome', 1], ['Deep Cryo-Violet', 1]]);
        const chmK = wpick(LR, [['Twin Stasis Pods', 1], ['Orbital Viewport', 1], ['Hex Bulkhead', 1]]);
        const hudK = wpick(LR, [['Vitals Wave', 1], ['Laser Scan', 1], ['Sector Lock', 1]]);
        const flockK = wpick(LR, [['Stasis Trio', 3], ['Containment Duet', 2]]);
        T(g, 'Coolant', coolK); T(g, 'Chamber', chmK); T(g, 'HUD', hudK); T(g, 'Flock', flockK);

        const CP = {
          'Sub-Zero Cyan': {
            ti: ramp(['#081120', '#122238', '#243c5c', '#4c7098', '#9ec6e4', '#eaf8ff']),
            cryo: ramp(['#0e4266', '#1c94c2', '#4ef0ff', '#d4feff']),
            hud: hx('#ffaa38'), warn: hx('#ff5c48'),
            pink: ramp(['#52325c', '#985c88', '#dc8eb8', '#f8cbe2', '#fff4fb']),
            cov: ramp(['#1a426c', '#2c84b8', '#56d8f4', '#d8fcff']),
            ink: hx('#070d18'),
          },
          'Deep Cryo-Violet': {
            ti: ramp(['#0b0d20', '#161b3a', '#28325e', '#4c5c94', '#9ab0e0', '#eaf2ff']),
            cryo: ramp(['#12466e', '#2498cc', '#5cf2ff', '#dcffff']),
            hud: hx('#c474ff'), warn: hx('#ff58a8'),
            pink: ramp(['#54285c', '#a24e92', '#e484c4', '#fbc6ea', '#fff2fb']),
            cov: ramp(['#203478', '#4268c8', '#78c4ff', '#e2f8ff']),
            ink: hx('#08091a'),
          },
          'Glacial Chrome': {
            ti: ramp(['#0b121c', '#182434', '#2e4056', '#56708c', '#a8c2d8', '#f0f8ff']),
            cryo: ramp(['#16486e', '#2c96cc', '#6eeaff', '#e8ffff']),
            hud: hx('#ff5468'), warn: hx('#ffe270'),
            pink: ramp(['#543c54', '#9a6e82', '#da9fb4', '#f8d4e0', '#fff6f9']),
            cov: ramp(['#1e4a6a', '#3c8cb4', '#7ad8f4', '#e2fbff']),
            ink: hx('#080d16'),
          },
        }[coolK];
        const TI = CP.ti, CY = CP.cryo, key = CY[3], amb = TI[0], ink = CP.ink;
        const hor = Math.round(n * 0.48);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // brushed titanium containment bay housing
        for (let y = 0; y < n; y++) {
          const row = y * n;
          for (let x = 0; x < n; x++) {
            const brush = K.hash(x >> 2, y, seed + 61) < 0.28 ? 1 : 0;
            if (y < hor) {
              const b = y < 5 ? 2 : y < 14 ? 1 : 0;
              bg[row + x] = TI[Math.min(4, b + brush)];
            } else {
              // polished cryo-pool deck with recessed titanium grate seams
              const d0 = y - hor;
              bg[row + x] = d0 === 0 ? CY[2] : d0 < 4 ? TI[1] : d0 < 12 ? mix(TI[0], CY[0], 0.45) : TI[0];
            }
          }
        }
        // architectural bulkhead vertical ribs & chamfered frame
        for (let y = 0; y < n; y++) {
          bg[y * n] = TI[3]; bg[y * n + 1] = TI[2]; bg[y * n + n - 1] = TI[3]; bg[y * n + n - 2] = TI[2];
          if (y < hor) { bg[y * n + 2] = TI[4]; bg[y * n + n - 3] = TI[4]; }
        }
        for (let x = 0; x < n; x++) {
          bg[x] = TI[3]; bg[n + x] = TI[2]; bg[(n - 1) * n + x] = TI[2];
          if (x > 3 && x < n - 4) bg[2 * n + x] = TI[4];
        }
        // chamber focal architecture
        const bubbles = [];
        if (chmK === 'Twin Stasis Pods') {
          for (const px of [12, n - 13]) {
            K.glow(g0, px, Math.round(hor * 0.52), 11, CY[1], 4, 0.42);
            for (let y = 5; y < hor; y++) {
              for (let x = px - 4; x <= px + 4; x++) {
                const edge = Math.abs(x - px) === 4;
                const cap = y <= 6 || y >= hor - 2;
                bg[y * n + x] = cap ? TI[4] : edge ? TI[3] : (x === px - 2 ? CY[3] : (Math.abs(x - px) <= 1 ? CY[2] : CY[1]));
              }
            }
            for (let k = 0; k < 5; k++) bubbles.push({ x: px + LR.int(-2, 2), y: LR.range(8, hor - 3), sp: LR.range(2.2, 4.4) });
          }
          // central dark titanium pillar with glowing cryo-gauge strip
          for (let y = 5; y < hor; y++) { bg[y * n + 24] = TI[2]; bg[y * n + 25] = TI[3]; if (y % 3 === 0) bg[y * n + 25] = CY[2]; }
        } else if (chmK === 'Orbital Viewport') {
          // panoramic beveled viewport revealing frozen space & icy planetary arc
          for (let y = 5; y < hor - 2; y++) {
            const cut = (y < 8 ? 8 - y : 0);
            for (let x = 5 + cut; x < n - 5 - cut; x++) {
              const border = x === 5 + cut || x === n - 6 - cut || y === 5 || y === hor - 3;
              bg[y * n + x] = border ? TI[4] : hx('#050918');
            }
          }
          // icy exoplanet curve rising inside viewport
          K.ell(g0, Math.round(n * 0.5), hor + 10, 22, 18, (x, y, nx, ny) => (y < hor - 3 && y > 5 && x > 6 && x < n - 7 ? (ny < -0.78 ? CY[3] : ny < -0.62 ? CY[2] : CY[0]) : 0));
          for (let k = 0; k < 14; k++) { const sx = LR.int(8, n - 9), sy = LR.int(7, hor - 8); if (bg[sy * n + sx] === hx('#050918')) bg[sy * n + sx] = CY[3]; }
        } else {
          // Hex Bulkhead: massive armored hexagonal vault with glowing circular cryo-seal
          const cx = Math.round(n * 0.5), cy = Math.round(hor * 0.52);
          K.glow(g0, cx, cy, 15, CY[1], 4, 0.4);
          for (let y = 5; y < hor; y++) for (let x = 4; x < n - 4; x++) {
            const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
            const hex = Math.max(dx * 0.86 + dy * 0.5, dy);
            if (hex > 11 && hex < 13) bg[y * n + x] = TI[4];
            else if (hex <= 11 && hex >= 9.5) bg[y * n + x] = CY[2];
            else if (hex < 9.5) bg[y * n + x] = ((x + y) % 5 === 0) ? TI[2] : TI[1];
          }
          for (let x = 4; x < n - 4; x++) if (Math.abs(x - cx) > 12) bg[cy * n + x] = TI[3];
        }
        // brushed deck perspective seams in cryo-pool
        for (let y = hor + 2; y < n - 1; y++) {
          const v = (y - hor) / (n - hor);
          if (y === hor + 5 || y === hor + 12 || y === hor + 20) {
            for (let x = 2; x < n - 2; x++) bg[y * n + x] = mix(bg[y * n + x], CY[1], 0.55);
          }
          for (const lane of [-14, 0, 14]) {
            const lx = Math.round(n * 0.5 + lane * (0.65 + v * 0.85));
            if (lx > 1 && lx < n - 2) bg[y * n + lx] = mix(bg[y * n + lx], CY[2], 0.35 + v * 0.3);
          }
        }
        // top cryo-mist nozzles
        for (const nx of [11, 25, 39]) { bg[3 * n + nx] = TI[4]; bg[4 * n + nx] = CY[2]; }

        const birds = flockK === 'Containment Duet'
          ? [{ x: Math.round(n * 0.31), wy: Math.round(n * 0.86), f: 1, z: 0.94 * s, role: 'one', ph: 0 }, { x: Math.round(n * 0.69), wy: Math.round(n * 0.84), f: -1, z: 0.92 * s, role: 'stretch', ph: 2 }]
          : [{ x: Math.round(n * 0.19), wy: Math.round(n * 0.74), f: 1, z: 0.72 * s, role: 'stretch', ph: 0 }, { x: Math.round(n * 0.5), wy: Math.round(n * 0.88), f: 1, z: 0.9 * s, role: 'one', ph: 2 }, { x: Math.round(n * 0.82), wy: Math.round(n * 0.79), f: -1, z: 0.78 * s, role: 'feed', ph: 4 }];
        const cols = { pink: CP.pink, cov: CP.cov, black: [TI[0], TI[2]], leg: [TI[3], TI[4], CY[3]], bill: CY[3], eye: CY[3], glow: CY[2] };
        const mistWisps = Array.from({ length: 16 }, () => ({ x: LR.range(3, n - 3), y: LR.range(hor + 1, n - 4), w: LR.int(4, 9), sp: LR.range(1.6, 3.6), ph: LR.range(0, TAU) }));
        const L = K.layer(n), LL = K.layer(n);
        const purges = [], vents = [];
        let tapT = -99, tapCount = 0;

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapT = t; tapCount++;
            const tx = tp.x * n, ty = cl(tp.y * n, hor + 1, n - 3);
            purges.push({ x: tx, y: ty, born: t });
            for (const nx of [11, 25, 39]) {
              for (let j = 0; j < 4; j++) vents.push({ x: nx + (K.hash(tapCount, j + nx, 63) - 0.5) * 4, y: 5, vy: 8 + K.hash(tapCount, j, 64) * 8, vx: (K.hash(tapCount, j, 65) - 0.5) * 6, born: t });
            }
          }
          const held = g.input.down && g.input.inside;
          d.set(bg);

          // animated pod coolant bubbles
          for (const b of bubbles) {
            const by2 = hor - 3 - (((t * b.sp + b.y) % (hor - 10)) + (hor - 10)) % (hor - 10);
            put(g, b.x, Math.round(by2), CY[3]);
          }
          // drifting luminous ice-cyan stasis mist wisps across cryo-deck
          for (const ms of mistWisps) {
            const mx = ((ms.x + t * ms.sp) % (n - 6)) + 3;
            const my = Math.round(ms.y + Math.sin(t * 1.1 + ms.ph) * 0.6);
            for (let q = 0; q < ms.w; q++) {
              const xx = Math.round(mx + q);
              if (xx > 1 && xx < n - 2 && my > hor && my < n - 1) {
                const a = (1 - Math.abs(q / ms.w - 0.5) * 2) * 0.34;
                d[my * n + xx] = mix(d[my * n + xx], CY[3], a);
              }
            }
          }
          // interactive cryo-purge expanding vapor rings
          for (let i = purges.length - 1; i >= 0; i--) {
            const pr = purges[i], age = t - pr.born;
            if (age > 1.6) { purges.splice(i, 1); continue; }
            const r = 2 + age * 16, a = (1 - age / 1.6) * 0.85;
            for (let q = 0; q < 20; q++) {
              const ang = (q / 20) * TAU, px = Math.round(pr.x + Math.cos(ang) * r), py = Math.round(pr.y + Math.sin(ang) * r * 0.34);
              if (px > 1 && px < n - 2 && py > hor && py < n - 1) d[py * n + px] = mix(d[py * n + px], CY[3], a);
            }
          }
          // cryo flamingos with glowing cyan under-rim & mirror cryo-deck reflections
          const tt = t - tapT, wake = tt >= 0 && tt < 2.6 ? Math.sin((tt / 2.6) * Math.PI) : 0;
          for (const b of birds) {
            const o = { x: b.x, wy: b.wy, f: held ? (g.input.x * n >= b.x ? 1 : -1) : b.f, z: b.z, legs: b.role === 'one' ? 'one' : 'two', neck: b.role === 'feed' && wake <= 0 && !held ? 'down' : 'up', w: b.role === 'stretch' ? (0.45 + 0.4 * Math.sin(t * 1.8)) : 0, sw: Math.round(Math.sin(t * 1.5 + b.ph) * 1.2), bob: Math.round(Math.sin(t * 1.1 + b.ph) * 0.5), st: 0 };
            if (wake > 0 || held) o.w = Math.max(o.w, held ? 0.88 : Math.min(1, wake * 1.4));
            const box = drawFlamingo(L, LL, o, cols, Math.round(n * 0.5), 'cryo');
            rimBox(L, box[0], box[1], box[2], box[3], 0, 1, CY[2], 0.52);
            const x0 = Math.max(2, box[0] - 1), x1 = Math.min(n - 3, box[2] + 1), y0 = Math.max(2, box[1] - 1), wy = b.wy;
            reflect(g, [L, LL], x0, x1, y0, wy, hor, t, seed, amb, 0.42, CY[2]);
            for (let y = wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) { L.d[y * n + x] = 0; LL.d[y * n + x] = 0; }
            commitBox(g, L, ink, x0 - 1, y0 - 1, x1 + 1, wy);
            commitBox(g, LL, 0, x0 - 1, y0 - 1, x1 + 1, wy);
            // glowing frost-stasis ring around submerged titanium legs
            const rr = frac(t * 0.55 + b.ph) * 4.5 * b.z + 1.4, a = 0.75 * (1 - rr / (4.5 * b.z + 1.4));
            for (let x = Math.max(2, Math.round(o.x - rr)); x <= Math.min(n - 3, Math.round(o.x + rr)); x++) {
              if (Math.abs(x - o.x) > rr * 0.55) d[wy * n + x] = mix(d[wy * n + x], CY[3], a);
            }
          }
          // cryo-vent spray particles from ceiling nozzles on tap
          for (let i = vents.length - 1; i >= 0; i--) {
            const v = vents[i], age = t - v.born;
            if (age > 1.2) { vents.splice(i, 1); continue; }
            const px = Math.round(v.x + v.vx * age), py = Math.round(v.y + v.vy * age);
            if (px > 2 && px < n - 3 && py > 2 && py < n - 2) put(g, px, py, i & 1 ? CY[3] : CY[2]);
          }
          // glowing futuristic HUD telemetry overlays!
          if (hudK === 'Laser Scan') {
            const sy = 4 + Math.round(((Math.sin(t * 1.4) * 0.5 + 0.5)) * (n - 10));
            for (let x = 3; x < n - 3; x++) d[sy * n + x] = mix(d[sy * n + x], CY[3], 0.42);
            put(g, 3, sy, CP.hud); put(g, n - 4, sy, CP.hud);
          }
          // top-left cryogenic vitals waveform or pressure bars
          const boost = wake > 0 || held ? 1 : 0;
          for (let q = 0; q < 9; q++) {
            const wx = 4 + q;
            const wy = hudK === 'Vitals Wave' ? (6 + Math.round(Math.sin(t * (boost ? 12 : 6) + q * 0.9) * 1.6)) : 5;
            put(g, wx, wy, q === 8 ? CY[3] : CP.hud);
            if (hudK !== 'Vitals Wave' && q < 6 && q < (boost ? 6 : 4 + ((t * 2) | 0) % 2)) put(g, 4 + q, 7, CY[2]);
          }
          // top-right vertical frost-level telemetry gauges
          for (let bar = 0; bar < 3; bar++) {
            const bx = n - 9 + bar * 2, lvl = 2 + Math.round((Math.sin(t * (2.5 + bar) + bar) * 0.5 + 0.5) * 3) + boost;
            for (let k = 0; k < 6; k++) put(g, bx, 9 - k, k < lvl ? (k >= 4 ? CP.hud : CY[2]) : TI[1]);
          }
          // HUD corner targeting brackets (plus live pointer scanner crosshair when held)
          for (const [cx, cy, dx, dy] of [[3, 3, 1, 1], [n - 4, 3, -1, 1], [3, n - 4, 1, -1], [n - 4, n - 4, -1, -1]]) {
            put(g, cx, cy, CY[3]); put(g, cx + dx, cy, CY[2]); put(g, cx + dx * 2, cy, CY[2]);
            put(g, cx, cy + dy, CY[2]); put(g, cx, cy + dy * 2, CY[2]);
          }
          if (held) {
            const px = Math.round(cl(g.input.x * n, 5, n - 6)), py = Math.round(cl(g.input.y * n, 5, n - 6));
            for (const q of [-3, -2, 2, 3]) { put(g, px + q, py, CP.hud); put(g, px, py + q, CP.hud); }
            put(g, px, py, CY[3]);
          }
        };
      }

      // ======================== STANDARD FLAMINGOS ========================
      const skyK = g.home ? 'Sunset' : wpick(R, [['Sunset', 3], ['Golden', 2.2], ['Dusk', 2.2], ['Turquoise', 2.4], ['Dawn', 2.0], ['Moonrise', 1.2]]);
      const C = FL_SKY[skyK];
      const shore = g.home ? 'Hills' : wpick(R, [['Hills', 2.2], ['Mangroves', 2.2], ['Mountains', 2.2], ['Salt flats', 1.8], ['Palms', 2.0], ['Reeds', 1.8]]);
      const flockK = g.home ? 'Trio' : wpick(R, [['Trio', 3], ['Quartet', 2.4], ['Duet', 2.0], ['Parade', 1.6], ['Family', 1.3]]);
      const plumK = g.home ? 'Coral Pink' : wpick(R, [['Coral Pink', 3.5], ['Rose', 2.5], ['Crimson', 1.8], ['Blush', 1.6]]);
      const rf = rareOf(g, 'Flamingos', 'Golden Feather', 'Roseate Spoonbill');
      const E = extraOf(g, 'Flamingos');
      const lagK = g.home ? 'Open Water' : wpick(E, [['Open Water', 24], ['Sandbar', 22], ['Water Lilies', 20], ['Driftwood', 18], ['Cattails', 16]]);
      const horVisK = g.home ? 'Clear' : wpick(E, [['Clear', 24], ['Pelicans', 22], ['Rainbow', 20], ['Sailboat', 18], ['Lighthouse', 16]]);
      T(g, 'Rare Find', rf.label);
      T(g, 'Sky', skyK); T(g, 'Shore', shore); T(g, 'Flock', flockK); T(g, 'Plumage', plumK);
      T(g, 'Lagoon', lagK); T(g, 'Horizon', horVisK);

      const key = C.key, amb = C.amb, ink = mix(hx('#341634'), amb, 0.35);
      const hor = Math.round(n * (g.home ? 0.42 : R.range(0.37, 0.45)));
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);

      const sunX = Math.round(n * (g.home ? 0.63 : R.range(0.26, 0.74))), sunR = (C.moon ? 3.5 : 3.2) * s, sunY = Math.round(hor - 1 - C.sunUp * 8 * s);
      K.glow(g0, sunX, Math.min(hor, sunY), 18 * s, C.sun[0], 5, C.moon ? 0.38 : 0.5);
      if (C.sunUp > 0) K.ell(g0, sunX, sunY, sunR, sunR, (x, y, nx, ny) => (y >= hor - 1 ? 0 : ny < -0.1 && nx < 0.3 ? C.sun[2] : C.sun[1]));
      const stars = [];
      if (C.stars) for (let k = 0; k < 12; k++) { const sx = R.int(1, n - 2), sy = R.int(1, Math.max(3, hor - 6)); stars.push([sx, sy, R.range(0, TAU), k & 1]); bg[sy * n + sx] = mix(C.sky[1], C.sun[2], k & 1 ? 0.55 : 0.3); }

      // distant shore
      const far = mix(C.sky[2], amb, 0.38), farLit = mix(C.sky[4], amb, 0.22), land = new Int16Array(n), ph = R.range(0, 9);
      for (let x = 0; x < n; x++) {
        let h = 0;
        if (shore === 'Hills') h = (1.5 + 2.2 * Math.max(0, Math.sin(x * 0.11 / s + ph)) + 1.2 * Math.sin(x * 0.29 / s + ph * 2)) * s;
        else if (shore === 'Mountains') { const u = frac(x / (n * 0.55) + ph); h = (1.5 + 7 * Math.max(0, 1 - Math.abs(u - 0.5) * 3.2)) * s + Math.sin(x * 0.7) * 0.5; }
        else if (shore === 'Mangroves') h = (1.6 + (Math.abs(Math.sin(x * 0.45 / s + ph)) * 1.6 + (K.hash(x >> 1, 1, seed) < 0.3 ? 0.8 : 0)) * s);
        else h = 0.9 * s;
        land[x] = Math.max(1, Math.round(h));
        for (let y = hor - land[x]; y < hor; y++) bg[y * n + x] = y === hor - land[x] && shore !== 'Salt flats' ? farLit : far;
      }
      if (shore === 'Palms') {
        const side = sunX < n / 2 ? 1 : -1;
        for (const ox of [side > 0 ? n - 9 : 8, side > 0 ? n - 15 : 14]) {
          const h = ox % 2 === 0 ? 11 : 8;
          line(g0, ox, hor - 1, ox - side * 2, hor - h, far);
          for (const [dx2, dy2] of [[-4, -1], [-3, -3], [3, -3], [4, -1], [0, -4]]) line(g0, ox - side * 2, hor - h, ox - side * 2 + dx2, hor - h + dy2, far);
        }
      }

      // lagoon water bands
      const W = C.water;
      for (let y = hor; y < n; y++) { const v = (y - hor) / (n - hor), b = Math.min(W.length - 1, Math.floor(Math.pow(v, 0.8) * W.length)); for (let x = 0; x < n; x++) bg[y * n + x] = W[b]; }
      for (let x = 0; x < n; x++) for (let k = 0; k < Math.min(land[x], 3); k++) bg[(hor + k) * n + x] = mix(far, W[0], 0.35 + k * 0.15);
      if (shore === 'Salt flats') for (let y = hor + 1; y < hor + 6 * s; y++) for (let x = 0; x < n; x++) if (K.hash(x >> 2, y, seed) < 0.3 && (y & 1)) bg[y * n + x] = mix(hx('#fbe8e0'), key, 0.2);

      // well-spaced flock composition (no awkward overlapping!)
      const birds = [];
      if (flockK === 'Duet') {
        birds.push({ role: 'one', x: Math.round(n * 0.29), wy: Math.round(n * 0.87), f: 1, ph: 1, per: 11, z: 0.94 * s });
        birds.push({ role: 'stretch', x: Math.round(n * 0.71), wy: Math.round(n * 0.85), f: -1, ph: 4, per: 12, z: 0.92 * s });
      } else if (flockK === 'Family') {
        birds.push({ role: 'one', x: Math.round(n * 0.26), wy: Math.round(n * 0.84), f: 1, ph: 2, per: 11, z: 0.86 * s });
        birds.push({ role: 'feed', x: Math.round(n * 0.78), wy: Math.round(n * 0.8), f: -1, ph: 0, per: 12, z: 0.82 * s });
        birds.push({ role: 'stand', x: Math.round(n * 0.49), wy: Math.round(n * 0.89), f: 1, ph: 3, per: 10, z: 0.72 * s, chick: true });
        birds.push({ role: 'stand', x: Math.round(n * 0.61), wy: Math.round(n * 0.86), f: -1, ph: 6, per: 10, z: 0.68 * s, chick: true });
      } else if (flockK === 'Parade') {
        const dir = R.sign();
        for (let i = 0; i < 5; i++) {
          const u = (i + 0.5) / 5, wy = Math.round(n * (0.64 + i * 0.065));
          birds.push({ role: i === 2 ? 'stretch' : 'stand', x: Math.round(n * (dir > 0 ? u : 1 - u)), wy, f: dir, ph: i * 1.4, per: 11, z: (0.52 + i * 0.075) * s });
        }
      } else {
        const count = flockK === 'Trio' ? 3 : 4;
        const roles = g.home ? ['one', 'feed', 'stretch'] : (() => { const r = ['one', 'feed', 'stretch', 'stand'].slice(0, count); for (let i = r.length - 1; i > 0; i--) { const j = R.int(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; })();
        const HOME = [[0.42, 0.9, 1], [0.82, 0.8, -1], [0.14, 0.72, -1]];
        const qLanes = [0.12, 0.37, 0.63, 0.88], qFace = [1, -1, 1, -1];
        for (let i = 0; i < count; i++) {
          const xs = count === 4 ? qLanes[i] : (i + 0.5) / count, dep = (i & 1) ? R.range(0.04, 0.22) : R.range(0.66, 0.92);
          const h = g.home ? HOME[i] : [cl(xs + R.range(-0.018, 0.018), 0.11, 0.89), 0.67 + 0.24 * dep, count === 4 ? qFace[i] : R.sign()];
          birds.push({ role: roles[i], x: Math.round(n * h[0]), wy: Math.round(n * h[1]), f: h[2], ph: g.home ? [3, 0, 2, 5][i] : R.range(0, 20), per: R.range(10, 14) });
        }
        for (const b of birds) b.z = (0.55 + 0.33 * (b.wy - n * 0.64) / (n * 0.3)) * s;
      }
      birds.sort((a, b) => a.wy - b.wy);

      // precomputed water glints (fast! avoids per-pixel hash scan)
      const glints = Array.from({ length: 34 }, () => ({ x: R.range(0, n), y: R.int(hor + 2, n - 1), ph: R.range(0, TAU), sp: R.range(0.6, 1.5) }));
      // optional marsh reeds framing one side
      const reedSide = shore === 'Reeds' ? (sunX < n / 2 ? 1 : -1) : 0;
      const reeds = reedSide ? Array.from({ length: 8 }, (_, k) => ({ x: reedSide > 0 ? n - 2 - k * 2 : 1 + k * 2, h: R.int(9, 18), ph: R.range(0, TAU), cat: k % 3 === 1 })) : [];
      const reedC = [mix(hx('#243828'), amb, 0.4), mix(hx('#3c5838'), amb, 0.25), mix(hx('#6a4430'), amb, 0.3)];

      const PL = FL_PLUMAGE[plumK];
      const cols = {
        pink: lit5(hx(PL.pink), key, amb),
        cov: [mix(hx(PL.cov), amb, 0.4), mix(hx(PL.cov), amb, 0.15), hx(PL.cov), mix(hx(PL.cov), key, 0.32)],
        black: [mix(hx('#1c1426'), amb, 0.3), mix(hx('#2c2436'), amb, 0.2)],
        leg: [mix(hx(PL.leg), key, 0.1), mix(hx(PL.leg), key, 0.25), mix(hx('#fcc4c4'), key, 0.4)],
        bill: mix(hx('#f4dcd2'), key, 0.15), eye: mix(hx('#2a1a24'), amb, 0.2),
      };
      const chickCols = { pink: lit5(hx('#c8bec2'), key, amb), cov: lit5(hx('#b2a8ae'), key, amb), black: cols.black, leg: [mix(hx('#9e8c96'), amb, 0.2), mix(hx('#b8a4ae'), key, 0.2), mix(hx('#d8c8ce'), key, 0.3)], bill: mix(hx('#685c66'), amb, 0.2), eye: cols.eye };

      const L = K.layer(n), LL = K.layer(n);
      const ripples = [], drops = [];
      let tapT = -99, tapX = n * 0.5, tapCount = 0;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapT = t; tapX = tp.x * n; tapCount++;
          const ty = cl(tp.y * n, hor + 1, n - 2);
          ripples.push({ x: tapX, y: ty, born: t });
          for (let j = 0; j < 6; j++) drops.push({ x: tapX, y: ty, vx: (K.hash(tapCount, j, 61) - 0.5) * 14, vy: -9 - K.hash(tapCount, j, 62) * 8, born: t });
        }
        const held = g.input.down && g.input.inside;
        if (held && ((t * 12) | 0) % 2 === 0) ripples.push({ x: g.input.x * n, y: cl(g.input.y * n, hor + 1, n - 2), born: t, small: 1 });
        if (ripples.length > 14) ripples.splice(0, ripples.length - 14);
        if (drops.length > 24) drops.splice(0, drops.length - 24);

        d.set(bg);
        if (C.stars) for (const [sx, sy, ph2, br] of stars) if (Math.sin(t * 2 + ph2) > 0.3) d[sy * n + sx] = br ? C.sun[2] : C.sun[1];
        sunPath(g, sunX, hor, n, C.sun[1], t, s * 1.25, C.sunUp > 0 ? 0.52 : 0.38);
        if (C.mist) {
          for (let k = 0; k < 3; k++) {
            const my = hor + 1 + k * 2, mw = n * 0.45, mx0 = ((t * (0.8 + k * 0.3) + k * 19) % (n + mw)) - mw;
            for (let x = Math.max(0, Math.round(mx0)); x < Math.min(n, mx0 + mw); x++) d[my * n + x] = mix(d[my * n + x], C.mist, 0.32);
          }
        }
        // fast precomputed water glints
        for (const gl of glints) {
          if (Math.sin(t * 2.2 * gl.sp + gl.ph) > 0.4) {
            const gx = Math.round((gl.x + t * 0.8) % n);
            d[gl.y * n + gx] = mix(d[gl.y * n + gx], C.sun[2], 0.38);
          }
        }
        // interactive tap/drag water ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i], age = t - rp.born;
          if (age > 1.6) { ripples.splice(i, 1); continue; }
          const rx2 = (rp.small ? 2 : 2.5) + age * (rp.small ? 9 : 15), ry2 = rx2 * 0.32, a = (1 - age / 1.6) * 0.7;
          for (let q = 0; q < 18; q++) {
            const ang = (q / 18) * TAU, px = Math.round(rp.x + Math.cos(ang) * rx2), py = Math.round(rp.y + Math.sin(ang) * ry2);
            if (px >= 0 && px < n && py > hor && py < n) d[py * n + px] = mix(d[py * n + px], C.sun[2], a);
          }
        }

        // birds far to near with cascading wing wave from tapX!
        for (const b of birds) {
          const u = frac((t + b.ph) / b.per) * b.per;
          const o = { x: b.x, wy: b.wy, f: b.f, z: b.z, chick: b.chick, legs: 'two', neck: 'up', w: 0, sw: 0, bob: 0, st: 0 };
          o.bob = Math.round(Math.sin(t * 0.9 + b.ph) * 0.6);
          if (b.role === 'one') { o.legs = 'one'; if (u > 7 && u < 9.5) o.neck = 'preen'; }
          else if (b.role === 'feed') { if (u < 8) { o.neck = 'down'; o.sw = Math.round(Math.sin(t * 1.4 + b.ph) * 1.6 * s); } }
          else if (b.role === 'stretch') { o.w = u > 2 && u < 6 ? Math.sin((u - 2) / 4 * Math.PI) : 0; o.w = Math.min(1, o.w * 1.6); }
          else { const a = t * 0.14 + b.ph; o.x = Math.round(b.x + Math.sin(a) * 3.5 * s); o.f = Math.cos(a) >= 0 ? 1 : -1; o.legs = 'step'; o.st = ((t * 1.2 + b.ph) | 0) & 1; }

          // cascading wing stretch triggered by tap proximity
          const delay = Math.abs(o.x - tapX) / n * 0.45, lt = t - tapT - delay;
          if (lt >= 0 && lt < 2.8) {
            const wv = Math.sin(Math.min(1, lt / 2.8) * Math.PI);
            if (o.neck === 'down') { o.neck = 'up'; o.bob = -1; }
            o.w = Math.max(o.w, Math.min(1, wv * 1.55));
          }
          // hold & drag: turn toward finger & head-flagging wing dance!
          if (held) {
            o.f = g.input.x * n >= o.x ? 1 : -1;
            o.neck = 'up';
            o.bob = Math.round(Math.sin(t * 6 + b.ph) * 1.2);
            o.w = Math.max(o.w, 0.55 + 0.4 * Math.sin(t * 4 + b.ph));
          }

          const box = drawFlamingo(L, LL, o, b.chick ? chickCols : cols, sunX);
          rimBox(L, box[0], box[1], box[2], box[3], sunX > o.x ? 1 : -1, 0, mix(key, C.sun[2], 0.32), 0.42);
          const x0 = Math.max(0, box[0] - 1), x1 = Math.min(n - 1, box[2] + 1), y0 = Math.max(0, box[1] - 1), wy = b.wy;
          reflect(g, [L, LL], x0, x1, y0, wy, hor, t, seed, amb, 0.48);
          for (let y = wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) { L.d[y * n + x] = 0; LL.d[y * n + x] = 0; }
          commitBox(g, L, ink, x0 - 1, y0 - 1, x1 + 1, wy);
          commitBox(g, LL, 0, x0 - 1, y0 - 1, x1 + 1, wy);

          const feet = o.neck === 'down' ? [o.x + o.f * 3 * b.z, o.x + o.f * Math.round(9 * b.z) + o.sw] : [o.x];
          feet.forEach((fx2, j) => {
            const r = frac(t * 0.6 + b.ph + j * 0.5) * 4.5 * b.z + 1, a = 0.5 * (1 - r / (4.5 * b.z + 1));
            for (const sd of [-1, 1]) for (let q = 0; q < 2; q++) { const x = Math.round(fx2 + sd * (r + q)), y = wy + (r > 2.5 ? 1 : 0); if (x >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], C.sun[2], a); }
          });
        }

        // foreground reeds if Reeds shore
        for (const rd of reeds) {
          for (let k = 0; k < rd.h; k++) {
            const ry = n - 1 - k, rx = Math.round(rd.x + Math.sin(t * 1.1 + rd.ph) * (k / rd.h) * 1.4);
            if (rx >= 0 && rx < n && ry >= 0) d[ry * n + rx] = k > rd.h - 4 && rd.cat ? reedC[2] : (k & 1 ? reedC[1] : reedC[0]);
          }
        }
        // splash droplets
        for (let i = drops.length - 1; i >= 0; i--) {
          const dr = drops[i], age = t - dr.born;
          if (age > 0.75) { drops.splice(i, 1); continue; }
          const px = Math.round(dr.x + dr.vx * age), py = Math.round(dr.y + dr.vy * age + 28 * age * age);
          if (px >= 0 && px < n && py >= 0 && py < n) put(g, px, py, C.sun[2]);
        }
        // Extra Horizon & Lagoon + Rare Find overlays on Flamingos
        if (horVisK === 'Pelicans') {
          for (let k = 0; k < 3; k++) {
            const px = Math.round(((t * 3.8 + k * 7) % (n + 10)) - 5), py = Math.round(4 + k * 2 + Math.sin(t * 2.5 + k) * 1.1), wf = Math.floor(t * 6 + k) & 1;
            put(g, px, py, far); put(g, px - 1, py - wf, farLit); put(g, px + 1, py - wf, farLit);
          }
        } else if (horVisK === 'Rainbow') {
          for (let x = 2; x < n - 2; x++) {
            const u = (x - n * 0.5) / (n * 0.44);
            if (u * u < 1) {
              const ry = Math.round(hor - 1 - Math.sqrt(1 - u * u) * (hor * 0.72));
              for (let cI = 0; cI < 3; cI++) {
                const yy = ry + cI, rc = cI === 0 ? hx('#f06c74') : cI === 1 ? hx('#f8d264') : hx('#6cc2f0');
                if (yy >= 0 && yy < hor) d[yy * n + x] = mix(d[yy * n + x], rc, 0.36);
              }
            }
          }
        } else if (horVisK === 'Sailboat') {
          const sx0 = Math.round(((n - 10 - t * 0.7) % (n + 8) + n + 8) % (n + 8) - 4), sy0 = hor + 1;
          rect(g, sx0 - 2, sy0, 5, 1, far);
          for (let r = 1; r <= 4; r++) for (let q = 0; q <= (4 - r) >> 1; q++) put(g, sx0 + q, sy0 - r, C.sun[2]);
        } else if (horVisK === 'Lighthouse') {
          const lx0 = sunX > n * 0.5 ? 6 : n - 7;
          for (let r = 0; r < 7; r++) rect(g, lx0, hor - 1 - r, 2, 1, (r & 1) ? hx('#e84844') : hx('#f6f2ea'));
          put(g, lx0, hor - 8, hx('#fff4b4'));
          if (Math.sin(t * 2.4) > 0) for (let k = 1; k <= 5; k++) { const bx = lx0 + (sunX > n * 0.5 ? k + 1 : -k); if (bx >= 0 && bx < n) d[(hor - 8) * n + bx] = mix(d[(hor - 8) * n + bx], hx('#fff4b4'), 0.55 * (1 - k / 6)); }
        }
        if (lagK === 'Sandbar') {
          const sby = n - 2;
          for (let x = 2; x < Math.round(n * 0.34); x++) { put(g, x, sby, hx('#d8bc94')); put(g, x, sby + 1, hx('#b69670')); }
        } else if (lagK === 'Water Lilies') {
          for (let k = 0; k < 3; k++) {
            const lx0 = Math.round(n * (0.14 + k * 0.35)), ly0 = n - 4 + (k & 1);
            rect(g, lx0 - 2, ly0, 5, 2, hx('#3a7c4e')); put(g, lx0, ly0 - 1, hx('#ffd6e4'));
          }
        } else if (lagK === 'Driftwood') {
          const dx0 = n - 11, dy0 = n - 4;
          line(g, dx0, dy0, dx0 + 7, dy0 + 1, hx('#8a6e58')); line(g, dx0 + 2, dy0, dx0 + 4, dy0 - 2, hx('#b0947c'));
        } else if (lagK === 'Cattails') {
          for (let k = 0; k < 3; k++) {
            const cx0 = 2 + k * 2, sway = Math.round(Math.sin(t * 1.8 + k) * 0.8);
            line(g, cx0, n - 1, cx0 + sway, n - 9 + k, hx('#346842'));
            put(g, cx0 + sway, n - 9 + k, hx('#6c3e26')); put(g, cx0 + sway, n - 8 + k, hx('#6c3e26'));
          }
        }
        if (rf.tier === 1) {
          // Rare · Golden Feather drifting gently down and gleaming over the lagoon
          const fa = frac(t * 0.28);
          const fx0 = Math.round(n * 0.5 + Math.sin(t * 1.8) * 8), fy0 = Math.round(6 + fa * (n - 12));
          line(g, fx0 - 2, fy0 + 1, fx0 + 2, fy0 - 1, hx('#e6a824'));
          put(g, fx0 - 1, fy0, hx('#ffd64c')); put(g, fx0, fy0, hx('#fff6b8')); put(g, fx0 + 1, fy0 - 1, hx('#ffd64c'));
          if ((Math.floor(t * 5) % 3) === 0) put(g, fx0, fy0 - 2, hx('#ffffff'));
        } else if (rf.tier === 2) {
          // Secret · Roseate Spoonbill wading in the foreground shallows sweeping its spoon-bill
          const spx = Math.round(n * 0.14 + Math.sin(t * 0.7) * 2.5), spy = n - 5;
          const sw = Math.round(Math.sin(t * 3.8) * 1.5);
          line(g, spx, spy, spx, spy + 4, hx('#c84458')); line(g, spx + 2, spy, spx + 2, spy + 4, hx('#c84458'));
          K.ell(g, spx + 1, spy - 2, 3.2, 2.0, (x, y, nx, ny) => ny < 0 ? hx('#f8a8bc') : hx('#e4547c'));
          line(g, spx + 3, spy - 3, spx + 5, spy - 5, hx('#f4e8e0'));
          put(g, spx + 5, spy - 5, hx('#222430')); // eye
          line(g, spx + 6, spy - 5, spx + 8 + sw, spy - 2, hx('#4a5464')); // signature flat spoonbill
          rect(g, spx + 8 + sw, spy - 2, 2, 2, hx('#2a303c'));
        }
      };
    },
  });

  // ================================================================ Swans
  const SW_SKY = {
    'Morning Mist': { sky: ramp(['#a4b2ce', '#b4c0d8', '#c4cede', '#d6dae2', '#e8e2dc', '#f4e6d6']), water: ramp(['#e4ddd6', '#c6ccd8', '#aeb8ce', '#98a4c0', '#8694b4', '#7484a8']), key: hx('#fff0d8'), amb: hx('#667498'), mist: hx('#eceae8'), bank: ramp(['#7886a0', '#8a96ac', '#9ca8b8']), leaf: hx('#789a56'), sun: ramp(['#f8dcb8', '#fff0d8', '#fffaf0']) },
    'Golden Dusk': { sky: ramp(['#566ca6', '#7680ae', '#a496ac', '#d6aa96', '#f4c084', '#ffd898']), water: ramp(['#ffd89c', '#e0b090', '#b08c8c', '#86728a', '#665e80', '#524e74']), key: hx('#ffc878'), amb: hx('#3e4272'), mist: 0, bank: ramp(['#3a3a60', '#4c4868', '#5e586c']), leaf: hx('#6c8c3c'), sun: ramp(['#ffb468', '#ffdc98', '#fff4d8']) },
    'Spring Bloom': { sky: ramp(['#528cd4', '#6aa0dc', '#86b6e4', '#a6cae8', '#c6dcf0']), water: ramp(['#b6d2e8', '#84aed4', '#6494c2', '#5080b0', '#4270a2', '#386094']), key: hx('#fff6dc'), amb: hx('#2a4470'), mist: 0, bank: ramp(['#346448', '#467854', '#5c8e5c']), leaf: hx('#88b848'), sun: 0, petals: ramp(['#e88ca4', '#f6b4c4', '#fde2e8']), lilies: 1 },
    'Autumn Gold': { sky: ramp(['#5c78a8', '#788cb4', '#9aa2bc', '#c2b2b6', '#e6c29e', '#f8d69c']), water: ramp(['#e8c8a2', '#b8a29c', '#848494', '#606c86', '#4a5a78', '#3c4c6c']), key: hx('#ffd48c'), amb: hx('#3a4064'), mist: 0, bank: ramp(['#5c3c2c', '#7c4e30', '#a46834']), leaf: hx('#d89034'), sun: ramp(['#ffb866', '#ffe098', '#fff4d6']), leaves: ramp(['#c44a2c', '#de7c30', '#f4b440']) },
    Moonlit: { sky: ramp(['#0e1432', '#162048', '#202e60', '#2c4078', '#3e548e', '#526ca4']), water: ramp(['#607aa8', '#425a88', '#2e4470', '#20325a', '#162446', '#101a36']), key: hx('#dceaff'), amb: hx('#141c3c'), mist: 0, bank: ramp(['#121c34', '#1a2846', '#26385a']), leaf: hx('#4e6e88'), sun: ramp(['#9cb8e8', '#dceaff', '#f4f8ff']), stars: 1, moon: 1, fireflies: 1 },
  };

  // procedural swan (or cute round fluffy cygnet) gliding side-on
  const drawSwan = (L, o, C, lx, style) => {
    const z = o.z, f = o.f, cyg = !!o.cyg, dip = o.neck === 'dip';
    const rx = (cyg ? 3.1 : 6.2) * z, ry = (cyg ? 2.6 : 4.5) * z, bx = o.x, wy = o.wy;
    const W = C.body, Lt = [lx * 0.7, -0.6, 0.45];
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9;
    const P2 = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (y >= wy) return; put(L, x, y, c); if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; };
    const tl = cyg ? 0.25 : dip ? 1.6 : 0.75, ul = cyg ? -0.95 : -1.25;
    for (let x = Math.floor(bx - rx * 1.3 - 1); x <= Math.ceil(bx + rx + 1); x++) {
      const u = (x + 0.5 - bx) * f / rx;
      if (u < ul || u > 1) continue;
      let h, bot = wy;
      if (u >= 0) h = ry * Math.sqrt(1 - u * u) * (dip ? 1 - 0.3 * u : 1);
      else {
        h = ry * (1 - 0.08 * u * u) * (dip ? 1 + 0.2 * -u : 1) + Math.max(0, -u - 0.45) * ry * tl;
        if (u < -0.8) bot = Math.round(wy - (-u - 0.8) * ry * (cyg ? 2 : dip ? 3.6 : 2.2));
      }
      h += !cyg && u > -0.75 && u < 0.4 ? o.busk * 2.7 * z * Math.sin((u + 0.75) / 1.15 * Math.PI) : 0;
      const top = Math.round(wy - h);
      if (top >= bot) continue;
      const wl = Math.round(wy - h * 0.4 + (u + 0.85) * 1.1 * z);
      for (let y = top; y < bot; y++) {
        const ny = (y - top) / Math.max(1, wy - top);
        let c;
        if (style === 'crystal') {
          const facet = (((x + y) >> 1) + ((x - y) >> 2)) & 3;
          c = W[cl(facet + (ny < 0.35 ? 1 : 0), 1, 4)];
        } else if (style === 'bullion') {
          // mirror-polished solid 24k gold chrome environment-reflection banding (rich liquid gold + deep bronze horizon band + razor top specular!)
          const env = ny + u * lx * 0.18;
          c = env < 0.16 ? W[4] : env < 0.44 ? W[3] : env < 0.6 ? W[2] : env < 0.76 ? W[0] : env < 0.9 ? W[2] : W[1];
        } else if (style === 'tron') {
          // sleek dark obsidian-indigo armored cyber hull with razor-bright neon wing-circuit ribs
          c = (y === wl) ? W[3] : (y === top && !cyg ? W[2] : ((x + y) % 6 === 0 && ny < 0.55 ? W[2] : (ny > 0.62 ? W[0] : W[1])));
        } else {
          c = K.cel(u * 0.7, ny * 1.6 - 0.9, Lt, [W[1], W[2], W[3], W[4]]);
        }
        if (!cyg && u > -0.9 && u < 0.45 && y > top + 1) {
          if (y === wl) c = C.wingTrim || W[1];
          else if (y > wl && style !== 'crystal' && style !== 'bullion' && style !== 'tron') c = mix(c, W[1], 0.48);
        }
        if (y >= wy - 1 && style !== 'tron') c = W[1];
        P2(x, y, c);
      }
    }
    const sx = bx + f * rx * (cyg ? 0.55 : 0.5), sy = wy - ry * (dip ? 0.8 : 0.7);
    const lit = q => (q === 1) === (lx * f > 0);
    let ex = 0;
    if (dip) {
      const reach = 6.6 * z, rise = 3.4 * z, steps = Math.ceil(32 * z);
      ex = sx + f * reach;
      for (let k = 0; k <= steps; k++) {
        const v = k / steps, x = sx + f * reach * v, y = sy - rise * Math.sin(Math.PI * Math.min(1, v * 1.15)) + Math.pow(v, 2.2) * (wy + 1 - sy);
        for (let q = 0; q < 2; q++) P2(x + (q ? f : 0), y, lit(q) ? W[4] : W[3]);
      }
    } else if (cyg) {
      // rounder, shorter-necked fluffy chick!
      const hx0 = Math.round(sx + f * 0.8 * z), hy0 = Math.round(sy - 2.1 * z + o.bob), hr = 1.6 * z;
      line(L, sx, sy, hx0, hy0, W[3]); line(L, sx + f, sy, hx0 + f, hy0, W[2]);
      K.ell(L, hx0 + f * 0.5, hy0, hr, hr * 0.82, (x, y, nx, ny) => (ny < -0.1 ? W[4] : W[3]));
      P2(hx0 + f, hy0 - 1, C.eye); P2(hx0 + f * Math.round(hr + 1), hy0, C.bill); P2(hx0 + f * Math.round(hr + 2), hy0, C.bill);
      by0 = Math.min(by0, hy0 - 3); bx0 = Math.min(bx0, hx0 - 4); bx1 = Math.max(bx1, hx0 + 4);
    } else {
      const H = 10.5 * z, steps = Math.ceil(38 * z);
      let hx0 = sx, hy0 = sy;
      for (let k = 0; k <= steps; k++) {
        const v = k / steps, x = sx + f * z * (2.7 * Math.sin(TAU * 0.88 * v) + 1.1 * v), y = sy - H * v + (v > 0.85 ? o.bob * (v - 0.85) / 0.15 : 0);
        const th = v < 0.22 ? 3 : 2, xx = Math.round(x - (th - 1) / 2 * f);
        for (let q = 0; q < th; q++) { const qq = q === th - 1 ? 1 : 0; P2(xx + f * q, y, lit(qq) ? W[4] : q === 0 ? W[2] : W[3]); }
        hx0 = x; hy0 = y;
      }
      hx0 = Math.round(hx0); hy0 = Math.round(hy0);
      const hr = 1.9 * z;
      K.ell(L, hx0 + f * 0.5, hy0, hr, hr * 0.8, (x, y, nx, ny) => (ny < -0.1 ? W[4] : W[3]));
      const kx = hx0 + f * Math.round(hr), bl = Math.max(3, Math.round(3 * z));
      P2(kx, hy0 - 1, C.knob); P2(kx, hy0, C.knob); P2(kx - f, hy0, C.knob); P2(kx - f, hy0 - 1, C.eye);
      for (let k = 1; k <= bl; k++) {
        const yb = hy0 + (k === bl ? 1 : 0);
        const bc = (C.billBand && k === bl - 1) ? C.billBand : (k === bl ? C.billD : C.bill);
        P2(kx + f * k, yb, bc);
        if (k < bl) P2(kx + f * k, yb + 1, C.billD);
      }
      by0 = Math.min(by0, hy0 - 3); bx0 = Math.min(bx0, kx - 4 * f, kx + 4 * f); bx1 = Math.max(bx1, kx + (bl + 1) * f, kx - 4 * f);
    }
    return [bx0, by0, bx1, wy + 2, Math.round(ex)];
  };

  add({
    name: 'Swans', countTraits: ["Season","Backdrop","Plumage","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap the river to toss breadcrumbs and summon the swans (or tap the willow to shake petals); hold and drag to steer the flock and sway the breeze.',
    recipe: 'Swans gliding down a quiet river under a weeping willow, framed by a stone arch, wooden footbridge, boathouse or open reeds across morning mist, golden dusk, spring bloom, autumn gold or moonlight. Tap to toss breadcrumbs and watch the swans paddle over and raise their wings; hold and drag to guide them through shimmering wakes.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const leg = legOf(g, 'Swans', ['Lightcycle Glide', 'Crystal Frost', 'Sovereign Bullion']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ======================== LEGENDARY 0: LIGHTCYCLE GLIDE (Tron-like · Lightcycle Grid) ========================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const cirK = wpick(LR, [['Cyan & Solar', 1], ['Cobalt & Magenta', 1], ['Gold & Ice', 1]]);
        const horK = wpick(LR, [['Light-Arch Bridge', 1], ['Cyber Gate', 1], ['Neon Monoliths', 1]]);
        const skyK = wpick(LR, [['Identity Disc', 1], ['Laser Beams', 1], ['Data Curtain', 1]]);
        T(g, 'Circuit', cirK); T(g, 'Horizon', horK); T(g, 'Sky Array', skyK); T(g, 'Family', 'Lightcycle Flock');

        const TP = {
          'Cyan & Solar': {
            void: ramp(['#040614', '#080c22', '#0e1636', '#14224c']),
            grid: ramp(['#0c344c', '#187ca0', '#2eeeff', '#c4feff']),
            rib: ramp(['#6c2c0c', '#c86018', '#ff9e2c', '#fff0a4']),
            hull: ramp(['#080d20', '#101b3a', '#1e3c6e', '#2eeeff', '#2eeeff']),
            ink: hx('#050816'),
          },
          'Cobalt & Magenta': {
            void: ramp(['#060516', '#0c0a26', '#16123c', '#221c54']),
            grid: ramp(['#102c62', '#2462b8', '#4cb4ff', '#d4f2ff']),
            rib: ramp(['#5c124c', '#b42488', '#ff44c4', '#ffd0f4']),
            hull: ramp(['#0a0b22', '#141840', '#263070', '#ff44c4', '#4cb4ff']),
            ink: hx('#060516'),
          },
          'Gold & Ice': {
            void: ramp(['#070716', '#0f0e26', '#19163a', '#261e4e']),
            grid: ramp(['#5e340e', '#b46c1c', '#ffba38', '#fff2b0']),
            rib: ramp(['#0e3e5e', '#1c90be', '#4cf4ff', '#dcffff']),
            hull: ramp(['#0c0d20', '#181a38', '#303466', '#ffba38', '#4cf4ff']),
            ink: hx('#060614'),
          },
        }[cirK];
        const GD = TP.grid, RB = TP.rib, HL = TP.hull, hor = Math.round(n * 0.44);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // pitch-dark cyber void sky
        K.bands(g0, 0, hor, TP.void);
        // subtle horizon cyber glow
        for (let y = hor - 4; y < hor; y++) {
          const a = (1 - (hor - y) / 5) * 0.32;
          for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], GD[1], a);
        }
        // sky digital star pips
        for (let k = 0; k < 16; k++) bg[LR.int(2, hor - 6) * n + LR.int(2, n - 3)] = mix(GD[2], TP.void[2], 0.35);
        // sky centerpiece
        if (skyK === 'Identity Disc') {
          const dx0 = Math.round(n * 0.25), dy0 = Math.round(hor * 0.42);
          K.glow(g0, dx0, dy0, 11, RB[1], 3, 0.32);
          for (let y = 1; y < hor - 1; y++) for (let x = 1; x < n - 1; x++) {
            const rr = Math.hypot(x - dx0, y - dy0);
            if (rr >= 4.2 && rr <= 5.4) bg[y * n + x] = RB[3];
            else if (rr >= 2.3 && rr <= 3.1) bg[y * n + x] = GD[2];
          }
        } else if (skyK === 'Laser Beams') {
          for (const [bx, sl] of [[10, 0.65], [38, -0.55]]) {
            for (let y = 0; y < hor; y++) {
              const cx = Math.round(bx + (hor - y) * sl);
              for (let q = -1; q <= 1; q++) {
                const xx = cx + q;
                if (xx >= 0 && xx < n) bg[y * n + xx] = mix(bg[y * n + xx], q === 0 ? RB[2] : GD[1], q === 0 ? 0.45 : 0.22);
              }
            }
          }
        }
        // horizon Tron architecture
        if (horK === 'Light-Arch Bridge') {
          const cx = Math.round(n * 0.48), half = 15;
          for (let x = cx - half; x <= cx + half; x++) {
            if (x < 0 || x >= n) continue;
            const u = (x - cx) / half, top = Math.round(hor - 3 - (1 - u * u) * 6.5);
            for (let y = top; y < hor; y++) {
              const dx = x - cx, dy = hor - y;
              if (dx * dx + dy * dy >= 5 * 5) bg[y * n + x] = y === top ? RB[3] : (y === top + 1 ? RB[2] : ((x - cx) % 4 === 0 ? GD[2] : HL[0]));
            }
          }
        } else if (horK === 'Cyber Gate') {
          const cx = Math.round(n * 0.5);
          K.glow(g0, cx, hor - 6, 10, RB[2], 3, 0.35);
          for (let y = hor - 12; y < hor; y++) {
            bg[y * n + cx] = RB[3]; bg[y * n + cx - 1] = RB[1]; bg[y * n + cx + 1] = RB[1];
          }
          for (const px of [cx - 8, cx + 6]) {
            for (let y = hor - 13; y < hor; y++) for (let q = 0; q < 3; q++) bg[y * n + px + q] = (q === 0 || q === 2 || y === hor - 13) ? GD[2] : HL[0];
          }
          for (let x = cx - 8; x <= cx + 8; x++) { bg[(hor - 13) * n + x] = GD[3]; bg[(hor - 12) * n + x] = RB[2]; }
        } else {
          // Neon Monoliths skyline
          for (let x = 0; x < n; x++) {
            const b = x >> 2, h = Math.round(3 + K.hash(b, 13, seed) * 10);
            const edge = (x % 4 === 0);
            for (let y = hor - h; y < hor; y++) {
              bg[y * n + x] = y === hor - h ? RB[2] : edge ? GD[1] : ((y % 3 === 0 && (x % 4 === 2)) ? GD[2] : HL[0]);
            }
          }
        }
        // dark cyber floor base + blazing horizon laser line
        for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === hor ? RB[3] : TP.void[0];

        // precompute perspective grid row factors for blazing-fast <0.35ms frames
        const rowV = new Float32Array(n), rowZ = new Float32Array(n);
        for (let y = hor + 1; y < n; y++) {
          const v = (y - hor) / (n - hor);
          rowV[y] = v; rowZ[y] = 1 / (v + 0.09);
        }

        const fam = [
          { cyg: false, x: Math.round(n * 0.65), wy: Math.round(n * 0.62), z: 0.72 * s, f: -1, ph: 1 },
          { cyg: false, x: Math.round(n * 0.34), wy: Math.round(n * 0.84), z: 0.92 * s, f: -1, ph: 3 },
          { cyg: true, x: Math.round(n * 0.6), wy: Math.round(n * 0.87), z: 0.86 * s, f: -1, ph: 4 },
          { cyg: true, x: Math.round(n * 0.75), wy: Math.round(n * 0.86), z: 0.82 * s, f: -1, ph: 5 },
        ];
        const swanC = { body: HL, bill: RB[2], billD: RB[1], knob: GD[3], eye: hx('#ffffff'), wingTrim: RB[3] };
        const cygC = { body: [HL[0], HL[1], HL[2], RB[2], RB[3]], bill: GD[3], billD: GD[1], knob: GD[3], eye: hx('#ffffff') };
        const L = K.layer(n);
        const rings = [];
        let tapT = -99;

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapT = t;
            rings.push({ x: tp.x * n, y: cl(tp.y * n, hor + 2, n - 2), born: t });
          }
          const held = g.input.down && g.input.inside;
          const vpX = held ? cl(g.input.x * n, 10, n - 10) : n * 0.5;
          const scroll = t * (held ? 2.4 : 1.15);
          d.set(bg);

          // animated glowing Tron perspective grid floor
          for (let y = hor + 1; y < n; y++) {
            const v = rowV[y], zD = rowZ[y], row = y * n;
            const hLine = frac(zD * 0.42 - scroll * 0.45) < 0.14;
            const inv = 0.14 / (v + 0.12), a = 0.28 + v * 0.62;
            for (let x = 0; x < n; x++) {
              const gx = (x - vpX) * inv;
              const vLine = Math.abs(frac(gx + 0.5) - 0.5) < 0.055;
              if (hLine || vLine) d[row + x] = mix(TP.void[0], GD[2], a);
            }
          }
          // optional digital neon data curtain on right edge
          if (skyK === 'Data Curtain') {
            for (let k = 0; k < 5; k++) {
              const bx = n - 3 - k * 3, len = 22 - k * 3;
              const head = ((t * (7 + k * 1.5) + k * 5) | 0) % len;
              for (let q = 0; q < len; q++) {
                const y = 1 + q;
                if (y < n - 1) d[y * n + bx] = q === head ? RB[3] : (q % 4 === 0 ? GD[2] : GD[0]);
              }
            }
          }
          // expanding neon identity-disc shockwaves on tap
          for (let i = rings.length - 1; i >= 0; i--) {
            const rg = rings[i], age = t - rg.born;
            if (age > 1.5) { rings.splice(i, 1); continue; }
            const rx = 2 + age * 18, ry = rx * 0.34, a = (1 - age / 1.5) * 0.9;
            for (let q = 0; q < 20; q++) {
              const ang = (q / 20) * TAU, px = Math.round(rg.x + Math.cos(ang) * rx), py = Math.round(rg.y + Math.sin(ang) * ry);
              if (px >= 0 && px < n && py > hor && py < n) d[py * n + px] = mix(d[py * n + px], q & 1 ? RB[3] : GD[3], a);
            }
          }
          // pointer light-ribbon wake when held
          if (held && g.input.y * n > hor + 1) {
            const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
            for (let q = -4; q <= 4; q++) if (px + q >= 0 && px + q < n) { d[py * n + px + q] = RB[3]; if (py - 1 > hor) d[(py - 1) * n + px + q] = RB[2]; }
          }

          const drift = held ? cl((g.input.x - 0.5) * 10, -6, 6) : Math.sin(t * 0.25) * 2.5;
          const tt = t - tapT, busk = tt >= 0 && tt < 2.8 ? Math.sin((tt / 2.8) * Math.PI) : 0;
          for (const b of fam) {
            const bx = Math.round(b.x + drift), face = held ? (g.input.x * n > bx ? 1 : -1) : b.f;
            const o = { x: bx, wy: b.wy, f: face, z: b.z, cyg: b.cyg, neck: 'up', busk: b.cyg ? 0 : Math.max(0.32, busk), bob: Math.round(Math.sin(t + b.ph) * 0.5) };
            // blazing solid-light lightcycle ribbon trailing behind each swan!
            const rLen = b.cyg ? 9 : 16, tailX = bx - face * Math.round((b.cyg ? 3 : 6) * b.z);
            for (let q = 0; q < rLen; q++) {
              const rx = tailX - face * q;
              if (rx < 0 || rx >= n) continue;
              const fade = 1 - q / rLen;
              const colTop = b.cyg ? GD[2] : RB[2], colCore = b.cyg ? GD[3] : RB[3];
              d[b.wy * n + rx] = mix(d[b.wy * n + rx], colCore, fade * 0.95);
              if (b.wy - 1 > hor) d[(b.wy - 1) * n + rx] = mix(d[(b.wy - 1) * n + rx], colTop, fade * 0.78);
              if (!b.cyg && b.wy - 2 > hor && q < rLen * 0.65) d[(b.wy - 2) * n + rx] = mix(d[(b.wy - 2) * n + rx], colTop, fade * 0.45);
            }
            const box = drawSwan(L, o, b.cyg ? cygC : swanC, 1, 'tron');
            const x0 = Math.max(0, box[0] - 1), x1 = Math.min(n - 1, box[2] + 1), y0 = Math.max(0, box[1] - 1);
            reflect(g, [L], x0, x1, y0, o.wy, hor + 1, t, seed, TP.void[0], 0.42, b.cyg ? RB[2] : GD[2]);
            for (let y = o.wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) L.d[y * n + x] = 0;
            // razor neon contour outline around the obsidian swan silhouette!
            commitBox(g, L, b.cyg ? RB[2] : GD[2], x0 - 1, y0 - 1, x1 + 1, o.wy);
          }
        };
      }

      // ======================== LEGENDARY 1: CRYSTAL FROST ========================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const aurK = wpick(LR, [['Polar Teal', 3], ['Rose Crown', 3], ['Arctic Blue', 2]]);
        const sculK = wpick(LR, [['Diamond Ice', 3], ['Opal Prism', 3], ['Sapphire Glass', 2]]);
        const skyK = wpick(LR, [['Curtain', 3], ['Moon Halo', 3], ['Starburst', 2]]);
        T(g, 'Aurora', aurK); T(g, 'Sculpture', sculK); T(g, 'Sky', skyK); T(g, 'Family', 'Ice Swans');

        const AP = {
          'Polar Teal': { aur: ramp(['#145878', '#2296aa', '#56d8d4', '#b4f8f4']), sky: ramp(['#080e24', '#0e1838', '#16244e', '#1e3264']), ice: ramp(['#2c4874', '#223860', '#182a4c', '#101e3a']), key: hx('#c4f8ff'), amb: hx('#101c3a') },
          'Rose Crown': { aur: ramp(['#5c1c6c', '#a8348e', '#e868a6', '#ffc0d8']), sky: ramp(['#0c0a24', '#161238', '#221c4e', '#302664']), ice: ramp(['#3c326a', '#2c2656', '#201c44', '#161432']), key: hx('#ffd8f0'), amb: hx('#181234') },
          'Arctic Blue': { aur: ramp(['#1a3484', '#3864c4', '#74a8f4', '#d8ecff']), sky: ramp(['#080c22', '#0e1634', '#16224a', '#203062']), ice: ramp(['#345084', '#263e6c', '#1c2e54', '#12203e']), key: hx('#e4f2ff'), amb: hx('#101836') },
        }[aurK];
        const SC = {
          'Diamond Ice': ramp(['#4c76a8', '#78a8d4', '#a8d4f4', '#dcf4ff', '#f8fdff']),
          'Opal Prism': ramp(['#6c629c', '#9c8cd0', '#d4b8ee', '#f6dcfa', '#fff8ff']),
          'Sapphire Glass': ramp(['#264892', '#4474c8', '#74a8ee', '#b8dcff', '#eef8ff']),
        }[sculK];
        const hor = Math.round(n * 0.44), ink = hx('#121e3c'), key = AP.key, amb = AP.amb;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        K.bands(g0, 0, hor, AP.sky);
        const stars = Array.from({ length: 24 }, () => [LR.int(1, n - 2), LR.int(1, hor - 4), LR.range(0, TAU)]);
        if (skyK === 'Moon Halo') {
          const mx = Math.round(n * 0.28), my = Math.round(hor * 0.4);
          K.glow(g0, mx, my, 12, AP.aur[2], 4, 0.3);
          K.ell(g0, mx, my, 3, 3, () => hx('#f4faff'));
        }
        // frozen crystalline ice bridge + hanging icicles (solid piers on horizon)
        const cx = Math.round(n * 0.46), half = 15;
        for (let y = hor; y < n; y++) {
          const b = Math.min(3, Math.floor(((y - hor) / (n - hor)) * 4));
          for (let x = 0; x < n; x++) bg[y * n + x] = AP.ice[b];
        }
        for (let x = cx - half; x <= cx + half; x++) {
          if (x < 0 || x >= n) continue;
          const u = (x - cx) / half, top = Math.round(hor - 3 - (1 - u * u) * 5.2);
          for (let y = top; y < hor; y++) {
            const dx = x - cx, dy = hor - y;
            const inArch = dx * dx + dy * dy < 4.5 * 4.5;
            if (!inArch) bg[y * n + x] = y === top ? SC[4] : ((x + y) % 3 === 0 ? SC[3] : SC[1]);
          }
          if (Math.abs(x - cx) > 4 && x % 3 === 0) { bg[hor * n + x] = SC[3]; bg[(hor + 1) * n + x] = SC[2]; }
        }
        const fam = [
          { cyg: false, x: Math.round(n * 0.65), wy: Math.round(n * 0.6), z: 0.72 * s, f: -1, ph: 0 },
          { cyg: false, x: Math.round(n * 0.32), wy: Math.round(n * 0.82), z: 0.94 * s, f: -1, ph: 2 },
          { cyg: true, x: Math.round(n * 0.58), wy: Math.round(n * 0.86), z: 0.86 * s, f: -1, ph: 4 },
          { cyg: true, x: Math.round(n * 0.74), wy: Math.round(n * 0.85), z: 0.82 * s, f: -1, ph: 5 },
        ];
        const swanC = { body: SC, bill: AP.aur[2], billD: AP.aur[1], knob: ink, eye: ink, wingTrim: SC[4] };
        const cygC = { body: [SC[0], SC[1], SC[2], SC[3], SC[4]], bill: AP.aur[1], billD: ink, knob: ink, eye: ink };
        const L = K.layer(n);
        const cracks = [];
        let tapCount = 0;

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapCount++;
            cracks.push({ x: tp.x * n, y: cl(tp.y * n, hor + 2, n - 2), born: t, s: tapCount });
          }
          const held = g.input.down && g.input.inside;
          d.set(bg);
          // shimmering vertical aurora curtains in the polar sky
          for (let x = 0; x < n; x++) {
            const wave = Math.sin(x * 0.16 + t * 0.9) * 3 + Math.cos(x * 0.09 - t * 0.6) * 2;
            const y0 = Math.round(4 + wave), h = skyK === 'Starburst' ? 12 : 9;
            for (let k = 0; k < h; k++) {
              const y = y0 + k;
              if (y >= 0 && y < hor - 2) {
                const c = k < 3 ? AP.aur[3] : k < 6 ? AP.aur[2] : AP.aur[1];
                d[y * n + x] = mix(d[y * n + x], c, (1 - k / h) * 0.65);
              }
            }
          }
          for (const [sx, sy, ph2] of stars) if (Math.sin(t * 2.5 + ph2) > 0.1) d[sy * n + sx] = hx('#f4faff');
          // frosted rime-ice willow on right edge
          for (let k = 0; k < 5; k++) {
            const bx = n - 2 - k * 3, len = 22 - k * 3;
            for (let q = 0; q < len; q++) {
              const y = q, x = Math.round(bx + Math.sin(t * 0.6 + k + q * 0.1) * (q / len) * 1.4);
              if (x >= 0 && x < n && y < n) d[y * n + x] = (q + k) % 3 === 0 ? SC[4] : SC[2];
            }
          }
          // frost starburst cracks radiating on tap
          for (let i = cracks.length - 1; i >= 0; i--) {
            const cr = cracks[i], age = t - cr.born;
            if (age > 2.2) { cracks.splice(i, 1); continue; }
            const len = Math.min(14, age * 18);
            for (let r = 0; r < 6; r++) {
              const ang = (r / 6) * TAU + K.hash(cr.s, r, 7) * 0.3;
              line(g, cr.x, cr.y, cr.x + Math.cos(ang) * len, cr.y + Math.sin(ang) * len * 0.45, SC[4]);
            }
          }
          const drift = held ? cl((g.input.x - 0.5) * 10, -6, 6) : Math.sin(t * 0.25) * 2.5;
          const busk = cracks.length && t - cracks[cracks.length - 1].born < 2.2 ? 0.9 : 0.35;
          for (const b of fam) {
            const o = { x: Math.round(b.x + drift), wy: b.wy, f: held ? (g.input.x * n > b.x + drift ? 1 : -1) : b.f, z: b.z, cyg: b.cyg, neck: 'up', busk: b.cyg ? 0 : busk, bob: Math.round(Math.sin(t + b.ph) * 0.5) };
            const box = drawSwan(L, o, b.cyg ? cygC : swanC, 1, 'crystal');
            const x0 = Math.max(0, box[0] - 1), x1 = Math.min(n - 1, box[2] + 1), y0 = Math.max(0, box[1] - 1);
            reflect(g, [L], x0, x1, y0, o.wy, hor + 1, t, seed, amb, 0.38, AP.aur[2]);
            for (let y = o.wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) L.d[y * n + x] = 0;
            commitBox(g, L, ink, x0 - 1, y0 - 1, x1 + 1, o.wy);
          }
        };
      }

      // ======================== LEGENDARY 2: SOVEREIGN BULLION (Metal · Solid 24k Gold Bullion) ========================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const alloyK = wpick(LR, [['24k Bullion', 3], ['Rose Bullion', 3], ['Platinum & 24k', 2]]);
        const vaultK = wpick(LR, [['Bullion Arch', 3], ['Ingot Terraces', 3], ['Crown Sunburst', 2]]);
        const lustK = wpick(LR, [['Star Glints', 3], ['Liquid Mirror', 3], ['Gold Sparks', 2]]);
        T(g, 'Alloy', alloyK); T(g, 'Vault', vaultK); T(g, 'Luster', lustK); T(g, 'Family', 'Bullion Flock');

        const BP = {
          '24k Bullion': {
            vault: ramp(['#120a06', '#1e120a', '#2c1b0e', '#3e2612']),
            gold: ramp(['#4c2a08', '#985e12', '#e2a624', '#ffe26a', '#fffce0']),
            water: ramp(['#3a220c', '#2a1808', '#1e1107', '#160c06']),
            spec: hx('#fffef2'), ink: hx('#100805'),
          },
          'Rose Bullion': {
            vault: ramp(['#14080c', '#221016', '#321820', '#46222a']),
            gold: ramp(['#4c1c14', '#9c4228', '#e07e46', '#ffc284', '#fff5de']),
            water: ramp(['#3c1c18', '#2a1212', '#1e0c0e', '#14080a']),
            spec: hx('#fff8ee'), ink: hx('#100608'),
          },
          'Platinum & 24k': {
            vault: ramp(['#0c0f1a', '#141a2c', '#1e2840', '#2c3a58']),
            gold: ramp(['#52300a', '#a46816', '#ecae28', '#ffe672', '#fffde4']),
            water: ramp(['#2c3852', '#202a40', '#161e30', '#101624']),
            spec: hx('#ffffff'), ink: hx('#090c16'),
          },
        }[alloyK];
        const GD = BP.gold, WT = BP.water, hor = Math.round(n * 0.44), ink = BP.ink, spec = BP.spec;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // deep burnished vault sky & molten mirror-gold water
        K.bands(g0, 0, hor, BP.vault);
        for (let y = hor; y < n; y++) {
          const b = Math.min(3, Math.floor(((y - hor) / (n - hor)) * 4));
          for (let x = 0; x < n; x++) bg[y * n + x] = y === hor ? GD[3] : WT[b];
        }
        // dramatic studio spotlight glow behind horizon
        K.glow(g0, Math.round(n * 0.46), hor - 4, 18, GD[2], 5, 0.36);

        // monumental sculpted 24k bullion vault backdrop
        if (vaultK === 'Bullion Arch') {
          const cx = Math.round(n * 0.46), half = 15;
          for (let x = cx - half; x <= cx + half; x++) {
            if (x < 0 || x >= n) continue;
            const u = (x - cx) / half, top = Math.round(hor - 3 - (1 - u * u) * 5.8);
            for (let y = top; y < hor; y++) {
              const dx = x - cx, dy = hor - y;
              if (dx * dx + dy * dy >= 4.6 * 4.6) {
                const env = (y - top) / Math.max(1, hor - top);
                bg[y * n + x] = y === top ? GD[4] : env < 0.3 ? GD[3] : env < 0.55 ? GD[0] : env < 0.8 ? GD[2] : GD[1];
              }
            }
          }
          // bright keystone specular highlight
          bg[(hor - 8) * n + cx] = spec; bg[(hor - 8) * n + cx - 1] = GD[4]; bg[(hor - 8) * n + cx + 1] = GD[4];
        } else if (vaultK === 'Ingot Terraces') {
          // stepped stacks of beveled 24k gold bullion ingots along horizon
          const bars = [[4, 11, 5], [16, 14, 8], [32, 13, 6], [9, 10, 9], [25, 11, 10]];
          for (const [bx, bw, bh] of bars) {
            const top = hor - bh;
            for (let y = top; y < hor; y++) {
              const bevel = (y - top) < 2 ? 2 - (y - top) : 0;
              for (let x = bx + bevel; x < bx + bw - bevel; x++) {
                if (x < 0 || x >= n) continue;
                const c = y === top ? spec : y === top + 1 ? GD[4] : (x === bx + bevel ? GD[3] : (y === top + 3 ? GD[0] : (y > hor - 3 ? GD[2] : GD[1])));
                bg[y * n + x] = c;
              }
            }
          }
        } else {
          // Crown Sunburst: machined brushed-gold radial rays behind mirror horizon
          const cx = Math.round(n * 0.5), cy = hor + 2;
          for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
            const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
            const ray = Math.sin(ang * 14);
            if (r < 28 && ray > 0.35) bg[y * n + x] = mix(bg[y * n + x], ray > 0.78 ? GD[4] : GD[2], (1 - r / 28) * 0.58);
          }
          K.ell(g0, cx, hor, 7, 5, (x, y, nx, ny) => y < hor ? (ny < -0.5 ? GD[4] : GD[3]) : 0);
        }
        // subtle solid-gold corner bevel frame pins
        for (let q = 0; q < 4; q++) {
          bg[n + 1 + q] = GD[3]; bg[(1 + q) * n + 1] = GD[3];
          bg[n + n - 2 - q] = GD[3]; bg[(1 + q) * n + n - 2] = GD[3];
        }
        bg[n + 1] = spec; bg[n + n - 2] = spec;

        const fam = [
          { cyg: false, x: Math.round(n * 0.65), wy: Math.round(n * 0.62), z: 0.72 * s, f: -1, ph: 0 },
          { cyg: false, x: Math.round(n * 0.32), wy: Math.round(n * 0.83), z: 0.94 * s, f: -1, ph: 2 },
          { cyg: true, x: Math.round(n * 0.58), wy: Math.round(n * 0.87), z: 0.86 * s, f: -1, ph: 4 },
          { cyg: true, x: Math.round(n * 0.74), wy: Math.round(n * 0.86), z: 0.82 * s, f: -1, ph: 5 },
        ];
        const swanC = { body: GD, bill: GD[4], billD: GD[1], knob: GD[0], eye: ink, wingTrim: spec };
        const cygC = { body: GD, bill: GD[4], billD: GD[0], knob: ink, eye: ink };
        const waterGlints = Array.from({ length: 24 }, () => ({ x: LR.range(2, n - 4), y: LR.int(hor + 2, n - 2), len: LR.int(2, 6), ph: LR.range(0, TAU), sp: LR.range(0.8, 1.8) }));
        const sparks = Array.from({ length: 14 }, () => ({ x: LR.range(3, n - 3), y: LR.range(4, n - 4), sp: LR.range(1.6, 3.2), ph: LR.range(0, TAU) }));
        const L = K.layer(n);
        const ripples = [], burst = [];
        let tapCount = 0;

        const star4 = (gx, gy0, arm) => {
          put(g, gx, gy0, spec);
          for (let q = 1; q <= arm; q++) {
            const c = q === 1 ? GD[4] : GD[3];
            put(g, gx - q, gy0, c); put(g, gx + q, gy0, c); put(g, gx, gy0 - q, c); put(g, gx, gy0 + q, c);
          }
        };

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapCount++;
            ripples.push({ x: tp.x * n, y: cl(tp.y * n, hor + 2, n - 2), born: t });
            for (let j = 0; j < 8; j++) burst.push({ x: tp.x * n, y: tp.y * n, vx: (K.hash(tapCount, j, 81) - 0.5) * 13, vy: -7 - K.hash(tapCount, j, 82) * 8, born: t });
          }
          const held = g.input.down && g.input.inside;
          const lx = held ? (g.input.x < 0.5 ? -1 : 1) : 1;
          d.set(bg);

          // mirror-polished molten gold water specular streaks
          for (const gl of waterGlints) {
            const pulse = Math.sin(t * 2 * gl.sp + gl.ph);
            if (pulse < (lustK === 'Liquid Mirror' ? -0.15 : 0.15)) continue;
            const x0 = Math.round((gl.x + t * 0.9) % (n - 2)), row = gl.y * n;
            const c = pulse > 0.72 ? GD[4] : GD[2];
            for (let q = 0; q < gl.len; q++) if (x0 + q < n) d[row + x0 + q] = mix(d[row + x0 + q], c, 0.55);
          }
          // sweeping studio light reflection across mirror-gold surface when held or Liquid Mirror
          if (held || lustK === 'Liquid Mirror') {
            const sx = held ? g.input.x * n : ((t * 9) % (n + 10)) - 5;
            for (let y = hor + 1; y < n; y++) {
              const row = y * n, w = 2 + (y - hor) * 0.12;
              for (let x = Math.max(0, Math.round(sx - w)); x <= Math.min(n - 1, Math.round(sx + w)); x++) {
                d[row + x] = mix(d[row + x], GD[4], 0.34);
              }
            }
          }
          // heavy liquid-gold tap ripples
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i], age = t - rp.born;
            if (age > 1.7) { ripples.splice(i, 1); continue; }
            const r = 2 + age * 14, a = (1 - age / 1.7) * 0.92;
            for (let q = 0; q < 18; q++) {
              const ang = (q / 18) * TAU, px = Math.round(rp.x + Math.cos(ang) * r), py = Math.round(rp.y + Math.sin(ang) * r * 0.35);
              if (px >= 0 && px < n && py > hor && py < n) d[py * n + px] = mix(d[py * n + px], q & 1 ? spec : GD[4], a);
            }
          }

          const drift = held ? cl((g.input.x - 0.5) * 10, -6, 6) : Math.sin(t * 0.25) * 2.5;
          const busk = ripples.length && t - ripples[ripples.length - 1].born < 2.2 ? 0.9 : 0.34;
          const glintAnchors = [[Math.round(n * 0.46), hor - 8], [Math.round(n * 0.16), hor - 2]];
          for (const b of fam) {
            const bx = Math.round(b.x + drift);
            const o = { x: bx, wy: b.wy, f: held ? (g.input.x * n > bx ? 1 : -1) : b.f, z: b.z, cyg: b.cyg, neck: 'up', busk: b.cyg ? 0 : busk, bob: Math.round(Math.sin(t + b.ph) * 0.5) };
            const box = drawSwan(L, o, b.cyg ? cygC : swanC, lx, 'bullion');
            rimBox(L, box[0], box[1], box[2], box[3], lx, -1, spec, 0.45);
            const x0 = Math.max(0, box[0] - 1), x1 = Math.min(n - 1, box[2] + 1), y0 = Math.max(0, box[1] - 1);
            reflect(g, [L], x0, x1, y0, o.wy, hor + 1, t, seed, BP.vault[0], 0.44, GD[2]);
            for (let y = o.wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) L.d[y * n + x] = 0;
            commitBox(g, L, ink, x0 - 1, y0 - 1, x1 + 1, o.wy);
            if (!b.cyg) glintAnchors.push([bx - o.f * 3, b.wy - Math.round(5.4 * b.z)], [bx + o.f * Math.round(3.5 * b.z), b.wy - Math.round(13 * b.z)]);
          }
          // razor-sharp 4-point specular star glints winking off mirror-polished 24k gold!
          for (let k = 0; k < glintAnchors.length; k++) {
            const ph = Math.sin(t * 2.4 + k * 1.6);
            if (ph > (lustK === 'Star Glints' ? -0.35 : 0.05)) {
              star4(glintAnchors[k][0], glintAnchors[k][1], ph > 0.35 ? 2 : 1);
            }
          }
          if (lustK === 'Gold Sparks') {
            for (const sp of sparks) {
              const sy = ((sp.y - t * sp.sp) % (n - 6) + (n - 6)) % (n - 6) + 3;
              const sx = ((sp.x + Math.sin(t + sp.ph) * 2) % (n - 4) + (n - 4)) % (n - 4) + 2;
              if (Math.sin(t * 3 + sp.ph) > 0.1) put(g, sx, sy, Math.sin(t * 3 + sp.ph) > 0.7 ? spec : GD[4]);
            }
          }
          for (let i = burst.length - 1; i >= 0; i--) {
            const fl = burst[i], age = t - fl.born;
            if (age > 1.3) { burst.splice(i, 1); continue; }
            const px = Math.round(fl.x + fl.vx * age), py = Math.round(fl.y + fl.vy * age + 16 * age * age);
            if (i % 3 === 0 && age < 0.6) star4(px, py, 1);
            else put(g, px, py, i & 1 ? spec : GD[4]);
          }
        };
      }

      // ======================== STANDARD SWANS ========================
      const skyK = g.home ? 'Morning Mist' : wpick(R, [['Morning Mist', 2.4], ['Golden Dusk', 2.4], ['Spring Bloom', 2.4], ['Autumn Gold', 2.0], ['Moonlit', 1.3]]);
      const C = SW_SKY[skyK];
      const bridge = g.home ? 'Stone Arch' : wpick(R, [['Stone Arch', 2.5], ['Twin Arches', 2.0], ['Footbridge', 2.0], ['Boathouse', 1.8], ['Open Reeds', 1.6]]);
      const plumK = g.home ? 'White' : wpick(R, [['White', 4.5], ['Black Swans', 1.2]]);
      const famK = g.home ? '3 Cygnets' : wpick(R, [['3 Cygnets', 2.6], ['2 Cygnets', 2.2], ['Courting Pair', 2.0], ['Piggyback', 1.3]]);
      const rf = rareOf(g, 'Swans', 'Golden Crown', 'River Kingfisher');
      const E = extraOf(g, 'Swans');
      const bankVisK = g.home ? 'Willow Only' : wpick(E, [['Willow Only', 20], ['Waterlilies', 22], ['Floating Lanterns', 20], ['Wooden Pier', 20], ['Cattail Marsh', 18]]);
      const airVisK = g.home ? 'Calm River' : wpick(E, [['Calm River', 20], ['Rainbow Arc', 22], ['Dragonflies', 20], ['Rowboat', 20], ['Swallows', 18]]);
      T(g, 'Rare Find', rf.label);
      T(g, 'Season', skyK); T(g, 'Backdrop', bridge); T(g, 'Plumage', plumK); T(g, 'Family', famK);
      T(g, 'Riverbank', bankVisK); T(g, 'Sky & Air', airVisK);

      const key = C.key, amb = C.amb, ink = mix(hx('#1c2034'), amb, 0.42), mist = C.mist;
      const hor = Math.round(n * (g.home ? 0.44 : R.range(0.4, 0.47)));
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);
      const lx = g.home ? 1 : R.sign(), sunX = Math.round(n * (lx > 0 ? R.range(0.62, 0.84) : R.range(0.16, 0.38)));
      if (C.sun) {
        K.glow(g0, sunX, hor - 5 * s, 16 * s, C.sun[0], 5, C.moon ? 0.35 : 0.5);
        K.ell(g0, sunX, hor - 6 * s, (C.moon ? 3.0 : 2.6) * s, (C.moon ? 3.0 : 2.6) * s, (x, y, nx, ny) => (ny < -0.1 && nx < 0.2 ? C.sun[2] : C.sun[1]));
      }
      const stars = [];
      if (C.stars) for (let k = 0; k < 12; k++) { const sx = R.int(1, n - 2), sy = R.int(1, Math.max(3, hor - 6)); stars.push([sx, sy, R.range(0, TAU), k & 1]); bg[sy * n + sx] = mix(C.sky[1], C.sun[2], k & 1 ? 0.55 : 0.3); }

      // far wooded bank
      const BK = C.bank, ph = R.range(0, 9);
      for (let x = 0; x < n; x++) {
        const h = Math.round((4 + 2.2 * Math.abs(Math.sin(x * 0.21 / s + ph)) + 1.4 * Math.sin(x * 0.53 / s + ph * 3)) * s);
        for (let y = hor - h; y < hor; y++) bg[y * n + x] = y < hor - h + 1 ? BK[2] : y > hor - 2 ? BK[0] : BK[1];
      }
      // river water bands
      const WT = C.water;
      for (let y = hor; y < n; y++) { const v = (y - hor) / (n - hor), b = Math.min(WT.length - 1, Math.floor(Math.pow(v, 0.85) * WT.length)); for (let x = 0; x < n; x++) bg[y * n + x] = WT[b]; }
      for (let x = 0; x < n; x++) for (let k = 0; k < Math.round(3 * s); k++) if (hor + k < n) bg[(hor + k) * n + x] = mix(BK[0], WT[0], 0.3 + 0.2 * k);

      // architectural backdrop (crisper stone bridge, wooden footbridge, boathouse, or open reeds)
      const stone = lit5(mix(hx('#b8a48c'), BK[1], mist ? 0.16 : 0.15), key, amb), archC = mix(BK[0], amb, 0.58);
      if (bridge === 'Stone Arch' || bridge === 'Twin Arches') {
        const cx = Math.round(n * (g.home ? 0.5 : R.range(0.32, 0.68))), half = Math.round((bridge === 'Stone Arch' ? 11 : 14) * s), hump = 2.6 * s;
        const arches = bridge === 'Stone Arch' ? [[cx, 4.6 * s]] : [[cx - 6 * s, 3.6 * s], [cx + 6 * s, 3.6 * s]];
        for (let x = cx - half; x <= cx + half; x++) {
          if (x < 0 || x >= n) continue;
          const u = (x - cx) / half, top = Math.round(hor - 1 - hump * (1 - u * u) - 3.6 * s * Math.min(1, (1 - Math.abs(u)) * 4));
          for (let y = top; y < hor; y++) {
            let c = y === top ? stone[4] : y === top + 1 ? stone[1] : ((y - top) % 3 === 0 && ((x + y) % 4 === 0)) ? stone[0] : stone[2];
            if (y === top + 2) c = stone[1];
            for (const [ax, ar] of arches) { const dx = x + 0.5 - ax, dy = hor - y - 0.5; if (dx * dx + dy * dy < ar * ar) c = dx * dx + dy * dy > (ar - 1.1) * (ar - 1.1) ? stone[3] : archC; }
            bg[y * n + x] = c;
            const ry2 = 2 * hor - y - 1; if (ry2 < n) bg[ry2 * n + x] = mix(c, bg[ry2 * n + x], 0.52);
          }
        }
      } else if (bridge === 'Footbridge') {
        const cx = Math.round(n * R.range(0.35, 0.65)), half = Math.round(13 * s);
        const rail = lit5(hx('#a84a36'), key, amb);
        for (let x = cx - half; x <= cx + half; x++) {
          if (x < 0 || x >= n) continue;
          const u = (x - cx) / half, deck = Math.round(hor - 2.5 - (1 - u * u) * 4.5);
          bg[deck * n + x] = rail[1]; bg[(deck + 1) * n + x] = rail[0];
          bg[(deck - 3) * n + x] = rail[3];
          if ((x - cx) % 4 === 0) { bg[(deck - 2) * n + x] = rail[2]; bg[(deck - 1) * n + x] = rail[2]; for (let y = deck + 2; y < hor; y++) bg[y * n + x] = rail[0]; }
          const ry2 = 2 * hor - deck - 1; if (ry2 < n) bg[ry2 * n + x] = mix(rail[1], bg[ry2 * n + x], 0.55);
        }
      } else if (bridge === 'Boathouse') {
        const bx = Math.round(n * (lx > 0 ? 0.24 : 0.66)), bw = 13, bh = 9;
        const timber = lit5(hx('#8e6448'), key, amb), roof = lit5(hx('#6c443c'), key, amb);
        for (let x = bx; x < bx + bw; x++) {
          if (x < 0 || x >= n) continue;
          const u = (x - bx) / bw, rH = Math.round((1 - Math.abs(u - 0.5) * 2) * 4);
          for (let y = hor - bh; y < hor; y++) bg[y * n + x] = (x > bx + 3 && x < bx + bw - 3 && y > hor - 5) ? archC : ((x - bx) % 2 === 0 ? timber[2] : timber[1]);
          for (let y = hor - bh - rH; y < hor - bh; y++) if (y >= 0) bg[y * n + x] = y === hor - bh - rH ? roof[4] : roof[2];
        }
        // warm lantern by boathouse door
        const lx3 = bx + 2, ly3 = hor - 5;
        if (lx3 >= 0 && lx3 < n) { bg[ly3 * n + lx3] = hx('#ffe294'); K.glow(g0, lx3, ly3, 5, hx('#ffb854'), 3, 0.35); }
      }

      // floating water lilies on spring/reeds rivers
      const lilies = (C.lilies || bridge === 'Open Reeds') ? Array.from({ length: 6 }, () => ({ x: R.int(5, n - 6), y: R.int(hor + 6, n - 5), fl: R() < 0.55 })) : [];

      // weeping willow on near bank
      const ws = g.home ? 1 : -lx * (R() < 0.7 ? 1 : -1), leaf = lit5(mist ? mix(C.leaf, mist, 0.2) : C.leaf, key, amb), bark = lit5(mix(hx('#5a4a3e'), amb, 0.2), key, amb);
      const trunkX = ws > 0 ? n - Math.round(3 * s) : Math.round(3 * s) - 1;
      const fronds = [];
      for (let gq = 0; gq < 4; gq++) {
        const u0 = gq * 0.1 + R.range(0, 0.05), m = R.int(3, 5);
        for (let k = 0; k < m; k++) {
          const u = u0 + k * 2 / n, x = ws > 0 ? Math.round(n - 2 - u * n) : Math.round(u * n + 1);
          fronds.push({ x, top: Math.round(R.range(-2, 2) * s), len: Math.round((0.58 - u * 0.68) * n * R.range(0.8, 1.08)), ph: gq * 0.9 + R.range(0, 0.4), c: K.hash(gq, k, seed) < 0.45 ? 3 : K.hash(gq, k, seed + 1) < 0.5 ? 2 : 1 });
        }
      }

      // swan family setup
      const f0 = g.home ? -1 : R.sign();
      const zAt = wy => (0.6 + 0.4 * (wy - n * 0.52) / (n * 0.35)) * s;
      const fam = [];
      if (famK === 'Courting Pair') {
        const wy = Math.round(n * 0.8), z = zAt(wy) * 1.05;
        fam.push({ cyg: false, x: Math.round(n * 0.33), wy, z, f: 1, ph: 0, per: 14 });
        fam.push({ cyg: false, x: Math.round(n * 0.67), wy: wy - 2, z: z * 0.96, f: -1, ph: 3, per: 14 });
      } else {
        const brood = famK === '2 Cygnets' ? 2 : famK === 'Piggyback' ? 2 : 3;
        const lead = { x: n * (g.home ? 0.27 : f0 < 0 ? R.range(0.24, 0.32) : R.range(0.68, 0.76)), wy: Math.round(n * (g.home ? 0.8 : R.range(0.78, 0.82))) };
        fam.push({ cyg: false, x: lead.x, wy: lead.wy, z: zAt(lead.wy), f: f0, ph: g.home ? 0 : R.range(0, 20), per: 14, lead: true, piggy: famK === 'Piggyback' });
        const wy2 = Math.round(n * (g.home ? 0.58 : R.range(0.55, 0.62)));
        fam.push({ cyg: false, x: lead.x - f0 * n * (g.home ? 0.36 : R.range(0.22, 0.38)), wy: wy2, z: zAt(wy2), f: f0, ph: g.home ? 0 : R.range(0, 20), per: g.home ? 12 : R.range(10, 13), far: true });
        let cx = lead.x - f0 * (7.6 * fam[0].z + 1);
        for (let k = 0; k < brood; k++) {
          const wy = Math.round(lead.wy + (2 + (k & 1)) * s), z = zAt(wy) * 0.94, rxc = 3.1 * z;
          cx -= f0 * (rxc + 1.5 * z + 1.5);
          fam.push({ cyg: true, x: cx, wy, z, f: f0, ph: R.range(0, 20), per: R.range(8, 12) });
          cx -= f0 * rxc;
        }
      }
      fam.sort((a, b) => a.wy - b.wy);
      // keep far swan head up during thumbnail window (0..4.5s)
      const farBird = fam.find(b => b.far);
      if (farBird) {
        if (g.home) farBird.ph = farBird.per - 2.2 - 9;
        for (let k = 0; k < 4; k++) { let bad = false; for (let tt2 = 0; tt2 <= 4.5; tt2 += 0.25) { const u = frac((tt2 + farBird.ph) / farBird.per) * farBird.per; if (u > farBird.per - 2.4 && u < farBird.per - 0.3) bad = true; } if (!bad) break; farBird.ph += 3; }
      }

      const swanC = plumK === 'Black Swans'
        ? { body: [mix(hx('#141422'), amb, 0.35), mix(hx('#202234'), amb, 0.22), mix(hx('#303248'), amb, 0.12), mix(hx('#484c66'), key, 0.16), mix(hx('#6a708c'), key, 0.28)], bill: hx('#dc2c34'), billD: hx('#9c1c28'), billBand: hx('#f4eef0'), knob: hx('#241822'), eye: hx('#f05248'), wingTrim: hx('#e8ecf4') }
        : { body: [mix(hx('#9aa2c0'), amb, 0.4), mix(hx('#c2c8da'), amb, 0.2), mix(hx('#e4e6ee'), amb, 0.06), mix(hx('#f8f6f0'), key, 0.25), mix(hx('#fffdf6'), key, 0.4)], bill: hx('#f08a36'), billD: hx('#d06a2a'), knob: hx('#1c1a24'), eye: hx('#1c1a24') };
      const cygC = { body: lit5(hx(plumK === 'Black Swans' ? '#9a9aa4' : '#aaa298'), key, amb), bill: mix(hx('#3a3a44'), amb, 0.2), billD: hx('#2a2a34'), knob: hx('#2a2a34'), eye: hx('#1c1a24') };

      // precomputed water ripples (fast!) & ambient drifting particles
      const ripples = Array.from({ length: 42 }, () => { const y = R.int(hor + 3, n - 1); const v = (y - hor) / (n - hor); return { x: R.range(0, n), y, len: Math.round(2 + 3 * v), sp: 0.7 + v * 1.4, ph: R.range(0, TAU) }; });
      const airParts = (C.petals || C.leaves || C.fireflies) ? Array.from({ length: 12 }, () => ({ x: R.range(0, n), y: R.range(2, n - 4), sp: R.range(1.6, 3.6), ph: R.range(0, TAU), ci: R.int(0, 2) })) : [];

      const L = K.layer(n);
      // interactive state: breadcrumbs tossed on river, shaken willow leaves, steering offset!
      const crumbs = [], fallen = [];
      let buskT = -99, tapCount = 0, steerX = 0, wind = 0;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapCount++;
          const tx = tp.x * n, ty = tp.y * n;
          buskT = t;
          if (ty > hor + 1) {
            // toss floating breadcrumbs onto the river!
            for (let j = 0; j < 4; j++) {
              crumbs.push({ x: cl(tx + (K.hash(tapCount, j, 71) - 0.5) * 6, 3, n - 4), y: cl(ty + (K.hash(tapCount, j, 72) - 0.5) * 3, hor + 3, n - 3), born: t });
            }
            if (crumbs.length > 14) crumbs.splice(0, crumbs.length - 14);
          } else {
            // tap upper canopy/sky: shake leaves/petals off the willow!
            wind += ws * -3.5;
            for (let j = 0; j < 8; j++) fallen.push({ x: cl(tx + (K.hash(tapCount, j, 73) - 0.5) * 10, 2, n - 3), y: cl(ty, 2, hor), vy: 4 + K.hash(tapCount, j, 74) * 4, ph: K.hash(tapCount, j, 75) * TAU, born: t });
          }
        }
        const held = g.input.down && g.input.inside;
        if (held) {
          const target = cl((g.input.x - 0.5) * 14, -7, 7);
          steerX += (target - steerX) * Math.min(1, dt * 4);
          wind += (cl((g.input.x - 0.5) * 4, -2.5, 2.5) - wind) * Math.min(1, dt * 5);
        } else {
          // gently drift toward latest breadcrumb if any!
          const target = crumbs.length ? cl((crumbs[crumbs.length - 1].x - n * 0.5) * 0.35, -6, 6) : 0;
          steerX += (target - steerX) * Math.min(1, dt * 1.8);
          wind *= Math.max(0, 1 - dt * 2.5);
        }

        d.set(bg);
        if (C.stars) for (const [sx, sy, ph2] of stars) if (Math.sin(t * 2 + ph2) > 0.2) d[sy * n + sx] = C.sun[2];
        if (C.sun) sunPath(g, sunX, hor + Math.round(2 * s), n, C.sun[1], t, s, C.moon ? 0.36 : 0.42);
        if (mist) for (let k = 0; k < 4; k++) {
          const y = hor + Math.round((1 + k * 2.2) * s), w = n * (0.4 + 0.15 * k), x0 = ((t * (0.6 + k * 0.2) * s + k * 17 * s) % (n + w)) - w;
          for (let x = Math.max(0, Math.round(x0)); x < Math.min(n, x0 + w); x++) { const e = Math.min(x - x0, x0 + w - x) / (4 * s); d[y * n + x] = mix(d[y * n + x], mist, Math.min(0.45, e * 0.45)); }
        }
        // fast precomputed river ripples
        for (const rp of ripples) {
          if (Math.sin(t * 1.4 + rp.ph) < 0.15) continue;
          const x0 = Math.round((rp.x + t * rp.sp) % n), row = rp.y * n;
          for (let q = 0; q < rp.len; q++) { const xx = x0 + q; if (xx < n) d[row + xx] = mix(d[row + xx], key, 0.26); }
        }
        // floating water lilies
        for (const li of lilies) {
          const lx2 = Math.round(li.x + Math.sin(t * 0.8 + li.x) * 0.6);
          put(g, lx2 - 1, li.y, leaf[1]); put(g, lx2, li.y, leaf[2]); put(g, lx2 + 1, li.y, leaf[1]);
          if (li.fl) put(g, lx2, li.y - 1, hx('#fff6ee'));
        }
        // floating breadcrumbs with soft splash rings
        for (let i = crumbs.length - 1; i >= 0; i--) {
          const cr = crumbs[i], age = t - cr.born;
          if (age > 7) { crumbs.splice(i, 1); continue; }
          const cx2 = Math.round(cr.x + Math.sin(t * 1.6 + i) * 0.5), cy2 = Math.round(cr.y);
          put(g, cx2, cy2, hx('#f4d898')); put(g, cx2 + 1, cy2, hx('#d4a864'));
          if (age < 1.2) {
            const rr = Math.round(1 + age * 4);
            if (cx2 - rr >= 0) d[cy2 * n + cx2 - rr] = mix(d[cy2 * n + cx2 - rr], key, 0.6 * (1 - age / 1.2));
            if (cx2 + rr < n) d[cy2 * n + cx2 + rr] = mix(d[cy2 * n + cx2 + rr], key, 0.6 * (1 - age / 1.2));
          }
        }
        // drag wake ribbon when holding pointer on water
        if (held && g.input.y * n > hor + 1) {
          const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
          for (let q = -2; q <= 2; q++) if (px + q >= 0 && px + q < n) d[py * n + px + q] = mix(d[py * n + px + q], key, 0.6);
        }

        // weeping willow trunk & swaying curtains (bends with wind!)
        for (let y = 0; y < hor + 2 * s; y++) for (let q = 0; q < Math.round(3 * s); q++) { const x = trunkX + (ws > 0 ? q - 1 : -q + 1) + Math.round(Math.sin(y * 0.2) * 0.6); if (x >= 0 && x < n) d[y * n + x] = q === (ws > 0 ? 0 : Math.round(3 * s) - 1) ? bark[3] : bark[1]; }
        for (let x = 0; x < n; x++) { const u = ws > 0 ? (n - 1 - x) / n : x / n; if (u > 0.5) continue; const h = Math.round((1 - u * 1.6) * 4 * s + Math.sin(x * 0.9 + seed) * 1.2 * s); for (let y = 0; y < h; y++) d[y * n + x] = y === h - 1 ? leaf[3] : K.hash(x >> 1, y >> 1, seed) < 0.3 ? leaf[2] : leaf[1]; }
        for (const fr of fronds) {
          for (let k = 0; k < fr.len; k++) {
            const y = fr.top + k; if (y < 0 || y >= n) continue;
            const x = Math.round(fr.x + (Math.sin(t * 0.7 + fr.ph + y * 0.05) * 1.6 * s + wind) * (k / fr.len));
            if (x < 0 || x >= n) continue;
            d[y * n + x] = k >= fr.len - 2 ? leaf[Math.max(0, fr.c - 1)] : (k + fr.x) % 5 === 0 ? leaf[Math.min(4, fr.c + 1)] : leaf[fr.c];
            const j = (k + fr.x * 3) % 6; if (k > 2 && k < fr.len - 2 && j < 2) { const xx = x + (j ? 1 : -1); if (xx >= 0 && xx < n) d[y * n + xx] = leaf[Math.max(1, fr.c - (j ? 0 : 1))]; }
          }
        }

        // swan family drifting + responding to breadcrumbs & pointer steering
        const drift = Math.sin(t * TAU / 70) * 3 * s + Math.sin(t * 0.37) * 0.6;
        const bt = t - buskT, busk = bt >= 0 && bt < 3.6 ? Math.sin(Math.min(1, bt / 3.6) * Math.PI) : 0;
        for (const b of fam) {
          const u = frac((t + b.ph) / b.per) * b.per;
          const bx = Math.round(b.x - b.f * drift + steerX * (b.cyg ? 0.75 : 1) + (b.cyg ? Math.sin(t * 2.1 + b.ph) * 0.7 : 0));
          const bwy = b.wy + (b.cyg ? Math.round(Math.sin(t * 1.7 + b.ph) * 0.5) : 0);
          let face = b.f;
          if (held && famK !== 'Courting Pair') face = g.input.x * n >= bx ? 1 : -1;
          else if (crumbs.length && !b.far && famK !== 'Courting Pair') face = crumbs[crumbs.length - 1].x >= bx ? 1 : -1;
          const o = { x: bx, wy: bwy, f: face, z: b.z, cyg: b.cyg, neck: 'up', busk: b.cyg ? 0 : 0.3, bob: Math.round(Math.sin(t * 0.8 + b.ph) * 0.6) };
          if (!b.cyg && b.far && u > b.per - 2.2 && u < b.per - 0.5) o.neck = 'dip';
          else if (u > 5 && u < 6.2) o.bob += 1;
          if (!b.cyg && busk > 0) { o.busk = Math.max(0.3, busk); o.neck = 'up'; }
          const box = drawSwan(L, o, b.cyg ? cygC : swanC, lx);
          // rare Piggyback cygnet nestled on the lead swan's back!
          if (b.piggy) {
            const px = bx - face * Math.round(1.5 * b.z), py = bwy - Math.round(4.6 * b.z);
            K.ell(L, px, py, 2.0, 1.5, (x, y, nx, ny) => ny < 0 ? cygC.body[4] : cygC.body[2]);
            put(L, px + face * 2, py - 1, cygC.body[4]); put(L, px + face * 3, py - 1, cygC.bill); put(L, px + face * 2, py - 2, cygC.eye);
          }
          rimBox(L, box[0], box[1], box[2], box[3], lx, -1, key, 0.25);
          const x0 = Math.max(0, box[0] - 1), x1 = Math.min(n - 1, box[2] + 1), y0 = Math.max(0, box[1] - 1);
          reflect(g, [L], x0, x1, y0, o.wy, hor + 1, t, seed, amb, 0.5);
          for (let y = o.wy; y <= Math.min(n - 1, box[3]); y++) for (let x = x0; x <= x1; x++) L.d[y * n + x] = 0;
          commitBox(g, L, ink, x0 - 1, y0 - 1, x1 + 1, o.wy);

          if (o.neck === 'dip') {
            const rr = (2 + frac(t * 0.9) * 2.5) * b.z, a = 0.95 - frac(t * 0.9) * 0.4, ex = box[4];
            for (let x = Math.round(ex - rr); x <= Math.round(ex + rr); x++) {
              if (x < 0 || x >= n) continue;
              const e = Math.abs(x - ex) / rr;
              const ys = e > 0.75 ? [o.wy] : e < 0.3 ? [o.wy + 1, o.wy - 1] : [o.wy + 1];
              for (const y of ys) if (y > hor && y < n && !(y < o.wy && Math.abs(x - ex) < 2)) d[y * n + x] = mix(d[y * n + x], key, a);
            }
          }
          // V-wake trailing behind each swan
          const rx = (b.cyg ? 3.5 : 6.4) * b.z, frontX = o.x + face * rx * 0.9, sp = 3.2 * b.z;
          for (let k = 0; k < 5; k++) {
            const dk = (k + frac(t * 0.5 + b.ph)) * sp, x = Math.round(frontX - face * dk * 1.3), y = Math.round(o.wy + 0.5 + dk * 0.22), a = 0.55 * (1 - dk / (5 * sp));
            if (y >= n) continue;
            const len = Math.round(2 + dk * 0.25);
            for (let q = 0; q < len; q++) { const xx = x - face * q; if (xx >= 0 && xx < n) d[y * n + xx] = mix(d[y * n + xx], mix(key, WT[0], 0.3), a); }
          }
        }

        // seasonal drifting petals / autumn leaves / moonlit fireflies
        for (const p of airParts) {
          if (C.fireflies) {
            const blink = Math.sin(t * 2.6 + p.ph);
            if (blink > 0.25) put(g, Math.round(p.x + Math.sin(t * 0.9 + p.ph) * 3), Math.round(p.y + Math.cos(t * 0.7 + p.ph) * 2), blink > 0.7 ? hx('#fff4a8') : hx('#e8c454'));
          } else {
            const py = ((p.y + t * p.sp) % (n - 4) + (n - 4)) % (n - 4) + 2, px = ((p.x + Math.sin(t * 1.1 + p.ph) * 3 + wind) % n + n) % n;
            put(g, px, py, C.petals ? C.petals[p.ci] : C.leaves[p.ci]);
          }
        }
        // shaken willow leaves from tapping canopy
        for (let i = fallen.length - 1; i >= 0; i--) {
          const fl = fallen[i], age = t - fl.born;
          if (age > 2.2) { fallen.splice(i, 1); continue; }
          put(g, Math.round(fl.x + Math.sin(t * 3 + fl.ph) * 2.5 + wind * 0.5), Math.round(fl.y + fl.vy * age), C.petals ? C.petals[1] : leaf[3]);
        }
        // Extra STRONG Sky & Air and Riverbank diversity visuals + Rare Find overlays on Swans
        if (airVisK === 'Rainbow Arc') {
          for (let x = 2; x < n - 2; x++) {
            const u = (x - n * 0.5) / (n * 0.45);
            if (u * u < 1) {
              const ry = Math.round(hor - 1 - Math.sqrt(1 - u * u) * (hor * 0.78));
              for (let cI = 0; cI < 4; cI++) {
                const yy = ry + cI;
                const rc = cI === 0 ? hx('#f05c64') : cI === 1 ? hx('#f6c84c') : cI === 2 ? hx('#66cc7c') : hx('#5caee8');
                if (yy >= 0 && yy < hor) d[yy * n + x] = mix(d[yy * n + x], rc, 0.44);
              }
            }
          }
        } else if (airVisK === 'Dragonflies') {
          for (let k = 0; k < 3; k++) {
            const dx0 = Math.round(n * (0.2 + k * 0.3) + Math.sin(t * 2.2 + k * 2) * 5);
            const dy0 = Math.round(hor - 2 + (k & 1) * 5 + Math.cos(t * 3.1 + k) * 2.2), wf = Math.floor(t * 14 + k) & 1;
            line(g, dx0 - 2, dy0, dx0 + 2, dy0, k & 1 ? hx('#38b4e8') : hx('#48d4b8'));
            put(g, dx0, dy0 - 1 - wf, hx('#dcf8ff')); put(g, dx0 - 1, dy0 + 1 + wf, hx('#dcf8ff'));
          }
        } else if (airVisK === 'Rowboat') {
          const rx0 = Math.round(ws > 0 ? 8 : n - 12), ry0 = hor + 3;
          rect(g, rx0 - 4, ry0, 9, 2, hx('#6c3e26')); rect(g, rx0 - 3, ry0 + 2, 7, 1, hx('#4a2818'));
          rect(g, rx0 - 3, ry0 - 1, 7, 1, hx('#a86c3e'));
          line(g, rx0 + 1, ry0, rx0 + 4, ry0 + 2, hx('#d4b47c'));
          for (let q = -3; q <= 3; q++) if (rx0 + q >= 0 && rx0 + q < n && ry0 + 3 < n) d[(ry0 + 3) * n + rx0 + q] = mix(d[(ry0 + 3) * n + rx0 + q], hx('#4a2818'), 0.45);
        } else if (airVisK === 'Swallows') {
          for (let k = 0; k < 3; k++) {
            const sx0 = Math.round(((t * (6 + k * 1.4) + k * 12) % (n + 8)) - 4), sy0 = Math.round(3 + k * 3 + Math.sin(t * 3 + k) * 1.6), wf = Math.floor(t * 10 + k) & 1;
            put(g, sx0, sy0, hx('#1c2a4c')); put(g, sx0 - 1, sy0 - wf, hx('#2e4478')); put(g, sx0 + 1, sy0 - wf, hx('#2e4478'));
          }
        }
        if (bankVisK === 'Waterlilies') {
          for (let k = 0; k < 4; k++) {
            const lx0 = Math.round(n * (0.12 + k * 0.25)), ly0 = n - 3 - (k & 1) * 3;
            K.ell(g, lx0, ly0, 3.0, 1.3, hx('#327446'));
            put(g, lx0 - 1, ly0 - 1, k & 1 ? hx('#ffd2e4') : hx('#fff4d8'));
            put(g, lx0, ly0 - 1, k & 1 ? hx('#ff8cb4') : hx('#ffd658'));
            put(g, lx0 + 1, ly0 - 1, k & 1 ? hx('#ffd2e4') : hx('#fff4d8'));
          }
        } else if (bankVisK === 'Floating Lanterns') {
          for (let k = 0; k < 3; k++) {
            const lx0 = Math.round(((k * 14 + t * 1.5) % (n - 6)) + 3), ly0 = hor + 4 + k * 5;
            rect(g, lx0 - 1, ly0 - 2, 3, 2, hx('#ffb84c')); put(g, lx0, ly0 - 2, hx('#fff6c4'));
            rect(g, lx0 - 2, ly0, 5, 1, hx('#7c4624'));
            if (ly0 + 1 < n) d[(ly0 + 1) * n + lx0] = mix(d[(ly0 + 1) * n + lx0], hx('#ffd668'), 0.65);
          }
        } else if (bankVisK === 'Wooden Pier') {
          const px0 = ws > 0 ? 0 : n - 11, py0 = n - 6;
          rect(g, px0, py0, 11, 2, hx('#8c5e36')); rect(g, px0, py0, 11, 1, hx('#b6844c'));
          for (let p = 1; p <= 9; p += 4) rect(g, px0 + p, py0 + 2, 2, 4, hx('#4e321c'));
          const postX = ws > 0 ? 9 : n - 10;
          rect(g, postX, py0 - 3, 2, 3, hx('#5c3c22')); put(g, postX, py0 - 4, hx('#ffe284'));
        } else if (bankVisK === 'Cattail Marsh') {
          const sideX = ws > 0 ? 2 : n - 9;
          for (let k = 0; k < 4; k++) {
            const cx0 = sideX + k * 2, sway = Math.round(Math.sin(t * 1.6 + k) * 0.9);
            line(g, cx0, n - 1, cx0 + sway, n - 11 + (k & 1) * 2, hx('#2e643c'));
            if (k < 3) { put(g, cx0 + sway, n - 11 + (k & 1) * 2, hx('#683822')); put(g, cx0 + sway, n - 10 + (k & 1) * 2, hx('#7c482c')); }
          }
        }
        if (rf.tier === 1) {
          // Rare · Golden Crown gleaming delicately atop the lead swan's arched head
          const lead = fam.find(b => !b.cyg) || fam[0];
          if (lead) {
            const bx = Math.round(lead.x - lead.f * drift + steerX);
            const face = (held && famK !== 'Courting Pair') ? (g.input.x * n >= bx ? 1 : -1) : lead.f;
            const hx1 = Math.round(bx + face * (6.2 * lead.z * 0.5 + 1.1 * lead.z));
            const hy1 = Math.round(lead.wy - 4.5 * lead.z * 0.7 - 10.5 * lead.z - 2);
            rect(g, hx1 - 2, hy1 - 1, 5, 2, hx('#e6ac24'));
            put(g, hx1 - 2, hy1 - 2, hx('#fff4a8')); put(g, hx1, hy1 - 3, hx('#ffffff')); put(g, hx1 + 2, hy1 - 2, hx('#fff4a8'));
            put(g, hx1, hy1 - 1, hx('#e83848'));
          }
        } else if (rf.tier === 2) {
          // Secret · River Kingfisher darting swiftly across the river with electric blue & tangerine plumage
          const kp = frac(t * 0.32), kx = Math.round(-4 + kp * (n + 10));
          const ky = Math.round(hor + 3 + Math.sin(kp * TAU) * 3.2), wf = Math.floor(t * 14) & 1;
          rect(g, kx - 2, ky, 4, 2, hx('#1c8cd8')); put(g, kx, ky + 1, hx('#f07828')); // electric blue back + orange belly
          put(g, kx + 2, ky, hx('#38c4f8')); put(g, kx + 2, ky, ink); // head/eye
          line(g, kx + 3, ky, kx + 5, ky, hx('#262834')); // dagger beak
          put(g, kx - 1, ky - 1 - wf, hx('#48d4ff')); put(g, kx, ky - 2 + wf, hx('#1c70b8')); // wings
          if (kp > 0.45 && kp < 0.58) { put(g, kx, ky + 3, hx('#eef8ff')); put(g, kx - 1, ky + 4, hx('#eef8ff')); }
        }
      };
    },
  });
})();

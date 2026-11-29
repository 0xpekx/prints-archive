// Daily issue: from collections-replacements/lab/public/js/p80-weather-days.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Weather Days: ordinary weather seen up close, as chunky pixel art. A weather vane swinging on a roof as
// the wind shifts, a rain shower drumming on a little greenhouse, a child jumping in a puddle. Each scene has one light
// and everything in it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Weather Days' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, line, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pal = a => a.map(hx);
  // a seeded choice; the opening variation keeps its home look (R is drawn either way, so later draws line up)
  // trait picks come from the print's second stream (g.alt), whose first draws spread more evenly across prints
  const choose = (R, g, home, opts) => { R(); const v = opts[Math.floor((g.alt ? g.alt() : R()) * opts.length)]; return g.home ? home : v; };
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
  const easeOut = v => 1 - (1 - v) * (1 - v) * (1 - v);
  // a vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1;
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / (y1 - y0) * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      for (let x = 0; x < n; x++) d[y * n + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  // light adds: brighten a colour by a share of the light's colour (no muddy blend toward it)
  const addL = (c, l, a) => X.rgb(Math.min(255, (c & 255) + (l & 255) * a), Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * a), Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * a));
  // a cell mask from rows of characters ('.' empty)
  const mask = rows => { const h = rows.length, w = Math.max(...rows.map(r => r.length)), c = new Uint8Array(w * h); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') c[y * w + x] = r.charCodeAt(x); }); return { w, h, c }; };
  // a puffy cloud: a flat-bottomed mask of a few round lumps; tone per cell is 0 shadow, 1 body, 2 lit
  function cloud(R, w, h, under, ragged) {
    const m = new Uint8Array(w * h), lumps = [[w / 2, h - 0.5, w / 2, h * 0.55]];
    const nl = R.int(2, 4);
    for (let k = 0; k < nl; k++) { const r = R.range(0.2, 0.32) * w; lumps.push([R.range(0.25, 0.75) * w, h - R.range(0.35, 0.6) * h, r, Math.min(r * 0.8, h * 0.6)]); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (const [cx, cy, rx, ry] of lumps) { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; if (a * a + b * b <= 1) { m[y * w + x] = 1; break; } }
    if (ragged) for (let x = 0; x < w; x++) if (R() < 0.35) m[(h - 1) * w + x] = 0;
    const tone = new Uint8Array(w * h), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!m[y * w + x]) continue;
      let v = 1;
      if (under) { if (!at(x, y + 1) || !at(x + 1, y) || y >= h - 2) v = 2; else if (!at(x, y - 1) || !at(x, y - 2)) v = 0; }
      else { if (!at(x, y - 1) || !at(x - 1, y) || (!at(x, y - 2) && !at(x - 1, y - 1))) v = 2; else if (y >= h - 2 || !at(x, y + 1)) v = 0; }
      tone[y * w + x] = v + 1;
    }
    return { w, h, tone };
  }

  // ---------------------------------------------------------------- Weather Vane
  // cut-out figures facing right, standing on the arrow; 'e' is an eye hole the sky shows through
  const FIGS = {
    Cockerel: [
      '...........aa.....',
      '..........aaaa....',
      '..aaa.....aaaa....',
      '.aaaaa...aaaaaa...',
      'aaa.aaa..aaaeaaaa.',
      'aa...aa..aaaaaa...',
      'aa.a..aa.aaaaaa...',
      'aa.aa.aaaaaaaa....',
      '.a.aaaaaaaaaaa....',
      '..aaaaaaaaaaaa....',
      '...aaaaaaaaaa.....',
      '....aaaaaaaa......',
      '......a...a.......',
      '.....aa..aa.......',
    ],
    Ship: [
      '.......aa.........',
      '.......a.....a....',
      '......aa.....aa...',
      '.....aaa.....aaa..',
      '....aaaa....aaaa..',
      '...aaaaa....aaaaa.',
      '..aaaaaa...aaaaaa.',
      '.aaaaaaa...aaaaaa.',
      '.......a.....a....',
      'aaaaaaaaaaaaaaaaaa',
      '.aaaaaaaaaaaaaaaa.',
      '..aa.aaaa.aaaa.a..',
      '...aaaaaaaaaaaa...',
      '......a....a......',
    ],
    Fox: [
      '.............a.a..',
      '.............aaa..',
      '............aaeaa.',
      '............aaaaaa',
      '...........aaaa...',
      'aaa.......aaaaa...',
      'aaaa..aaaaaaaaa...',
      '.aaaaaaaaaaaaaa...',
      '..aaaaaaaaaaaaa...',
      '...aaaaaaaaaaa....',
      '.....aa.....aa....',
      '....aa.......aa...',
      '....a.........a...',
      '...aa.........aa..',
    ],
  };
  const ARROW = [
    'aaaa......................aa.....',
    '.aaaa.....................aaaa...',
    '..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.',
    '.aaaa.....................aaaa...',
    'aaaa......................aa.....',
  ];
  function vaneSprite(fig) {
    const F = mask(FIGS[fig]), VW = ARROW[0].length, H = F.h + 3, c = new Uint8Array(VW * H), fx = Math.round((VW - F.w) / 2);
    for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) if (F.c[y * F.w + x] === 97) c[y * VW + fx + x] = 1;
    ARROW.forEach((r, k) => { for (let x = 0; x < VW; x++) if (r[x] === 'a') c[(F.h - 2 + k) * VW + x] = 1; });
    // the sparkle sits on the figure's broad middle
    return { w: VW, h: H, c, A: F.h, gx: fx + Math.round(F.w * 0.45), gy: Math.round(F.h * 0.6) };
  }
  const METALS = {
    Gilt: pal(['#5a3414', '#9a641c', '#d0962c', '#f2c650', '#fff2b0']),
    Iron: pal(['#1c1c26', '#30323e', '#474a5a', '#6a6e80', '#a8aec0']),
    Copper: pal(['#183e3a', '#2a6a5e', '#44967e', '#78c2a0', '#c4ecd0']),
  };
  const SKIES = {
    'Calm Blue': { sky: pal(['#2a5aa8', '#3670bc', '#4686cc', '#5c9cd8', '#7ab4e2']), cloud: pal(['#8ea8d0', '#bcd0ea', '#e4ecf6']), sun: hx('#fff4d0'), sunAt: [-6, -8, 30, 0.32], L: [-0.6, 0.62], ink: hx('#1a1830'), under: false, wind: 1.6, birds: 'swallow' },
    'Blustery': { sky: pal(['#4a546a', '#566078', '#646e86', '#747f96', '#8690a6']), cloud: pal(['#323a4c', '#4c566a', '#6c7790']), sun: hx('#d8dce4'), sunAt: [10, 4, 26, 0.16], L: [-0.3, 0.8], ink: hx('#13151c'), under: false, wind: 4.6, birds: 'rook', rain: true },
    'Pink Dawn': { sky: pal(['#2c2c64', '#463c7c', '#6c4c8e', '#a45e94', '#d8788e', '#f49c86']), cloud: pal(['#4a3672', '#b46c94', '#ffbe9a']), sun: hx('#ffd49a'), sunAt: [56, 44, 34, 0.5], L: [0.75, 0.5], ink: hx('#1e1430'), under: true, wind: 1.1, birds: 'swallow' },
  };
  const ROOFS = {
    Barn: { roof: pal(['#3e1418', '#6e2224', '#9a3428', '#c0503a', '#de7a58']), wall: pal(['#4a1a1c', '#7a2a26', '#a03a2e', '#c05a44']), trim: pal(['#5c6070', '#9298a8', '#c8ccd6', '#eceef2']) },
    Slate: { roof: pal(['#20242f', '#2e3442', '#404858', '#56606f', '#76829a']), wall: pal(['#6a6458', '#8c8476', '#aaa292', '#c8c0ac']), trim: pal(['#5c6070', '#9298a8', '#c8ccd6', '#eceef2']) },
    Thatch: { roof: pal(['#3e2c16', '#634a22', '#8a6a2e', '#b08e40', '#d2b25c']), wall: pal(['#8a8476', '#b2ac9c', '#d2ccbc', '#ece6d6']), trim: pal(['#2a2420', '#4a3e32', '#6e5c46', '#8e7a5c']) },
  };
  const BIRD = [mask(['o...o', '.o.o.', '..o..']), mask(['.....', 'ooooo', '..o..']), mask(['.ooo.', 'o.o.o', '.....'])];

  // ---------------------------------------------------------------- Greenhouse Rain
  const FRAMES = {
    White: pal(['#46525a', '#6e7a82', '#a2acb2', '#d0d8d8']),
    Green: pal(['#163024', '#24503a', '#3a7454', '#64a07a']),
    Cedar: pal(['#3a2216', '#62391e', '#8c5a30', '#b88250']),
  };
  const OUTSIDE = ['Hedge', 'Meadow', 'Cottage'];
  const TOMS = { Red: pal(['#5a1612', '#9c2418', '#d23c22', '#f2703c', '#ffb488']), Golden: pal(['#6a4410', '#b07a18', '#e2aa2a', '#f8d250', '#fff2a6']) };
  const LEAF = pal(['#16301e', '#24502a', '#367034', '#529042', '#80b456']);
  const POT = pal(['#4a2216', '#7a3a22', '#a8562e', '#c87646', '#e4a272']);
  const WOOD = pal(['#2e1e16', '#4a3022', '#6a4830', '#8c6640', '#b08a58']);
  const BRICK = pal(['#1e1418', '#2c1c1e', '#3a2624', '#4a3029']);
  const ROBIN = { b: hx('#5e3c26'), B: hx('#84603e'), o: hx('#d8602c'), O: hx('#f8944e'), w: hx('#ddd2be'), e: hx('#140e0c'), k: hx('#3a2a1e'), l: hx('#4a3a30') };
  const ROBIN_S = ['....bbb..', '...bbBebk', '...BoOOk.', 'bb.bbOOo.', '.bbbbooo.', '..bbbww..', '....l.l..'];
  const ROBIN_T = ['....bbb..', '...bbBebk', '...BoOOk.', '...bbOOo.', 'bbbbbooo.', '..bbbww..', '....l.l..'];
  const CAN = ['..hhhh......', '.h....h...rr', '.h....h..sr.', 'bbbbbbbbs...', 'BBbbbbbs....', 'Bbbbbbb.....', 'Bbbbbbb.....', '.bbbbb......'];
  // a sprite with a 1-cell 'i' ink outline round it
  function inked(rows) {
    const h = rows.length + 2, w = Math.max(...rows.map(r => r.length)) + 2, g = Array.from({ length: h }, () => new Array(w).fill('.'));
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') g[y + 1][x + 1] = r[x]; });
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y][x] !== '.' && g[y][x] !== 'i';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === '.' && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) g[y][x] = 'i';
    return K.spr(g.map(r => r.join('')));
  }
  const ROBIN_A = inked(ROBIN_S), ROBIN_B = inked(ROBIN_T), CAN_S = inked(CAN);

  // ---------------------------------------------------------------- Puddle Jumping
  const PJ_LIGHT = {
    'Grey Day': {
      sky: pal(['#7a889c', '#8b98ab', '#9ca8b8', '#aeb8c6']),
      bg: pal(['#182624', '#243630', '#33483b', '#495d4a']),
      lane: pal(['#222732', '#2d3340', '#39404e', '#474f5e', '#596172']),
      verge: pal(['#22352a', '#2f4634', '#405a3e']),
      pud: pal(['#3b4658', '#68788e', '#94a4b8', '#c4d0dc']),
      wall: pal(['#4c4e58', '#6a6e78', '#8c909c', '#b0b4be']),
      roof: pal(['#2b222a', '#443038', '#604248']),
      sea: pal(['#324256', '#46586e', '#5e7288', '#8498ae']),
      rain: hx('#c8d2de'), key: hx('#f2f2ec'), amb: hx('#343d4e'), ink: hx('#111520'), dim: 0, sunX: -1,
    },
    Sunshower: {
      sky: pal(['#687898', '#8d92ac', '#c4b29e', '#f0cf98']),
      bg: pal(['#1e2d20', '#2e4328', '#465e32', '#6a8240']),
      lane: pal(['#292732', '#38343d', '#484248', '#5c5352', '#74675e']),
      verge: pal(['#2a3e24', '#3d562c', '#587636']),
      pud: pal(['#424864', '#7a82a2', '#cbb79c', '#fff0be']),
      wall: pal(['#5c4e48', '#806e62', '#a89280', '#d0baa0']),
      roof: pal(['#3d1e1c', '#663028', '#904838']),
      sea: pal(['#344460', '#506480', '#7c8ca0', '#d8c49e']),
      rain: hx('#ffefc0'), key: hx('#ffd680'), amb: hx('#38364a'), ink: hx('#161420'), dim: 0, sunX: -1, rim: true,
    },
    'Dusk Lamp': {
      sky: pal(['#161b3a', '#202850', '#2d3664', '#414778']),
      bg: pal(['#101624', '#182132', '#222d40', '#303c50']),
      lane: pal(['#121624', '#1a2030', '#232b3e', '#2e374e', '#3c4660']),
      verge: pal(['#121d22', '#1a2a2e', '#243838']),
      pud: pal(['#161e34', '#283454', '#42527c', '#ffc668']),
      wall: pal(['#1a1e2e', '#262c40', '#363e56', '#4a5470']),
      roof: pal(['#141222', '#221c34', '#322846']),
      sea: pal(['#101830', '#182444', '#26365e', '#445888']),
      rain: hx('#8a9ac8'), key: hx('#ffc05c'), amb: hx('#1a2036'), ink: hx('#0c1020'), dim: 0.28, sunX: 1, rim: true, lamp: true,
    },
    'Autumn Gust': {
      sky: pal(['#5a647a', '#7c7e8c', '#a8968e', '#d6b496']),
      bg: pal(['#2c1c1a', '#4e291e', '#7c3f22', '#b0642c']),
      lane: pal(['#28242a', '#363036', '#463e42', '#584e4e', '#6e625c']),
      verge: pal(['#3c2c1c', '#5c4222', '#825e2a']),
      pud: pal(['#3a3846', '#666478', '#a08c84', '#e8c49a']),
      wall: pal(['#4a3e38', '#6a584c', '#8e7664', '#b49880']),
      roof: pal(['#341c1a', '#562a22', '#7c3e2c']),
      sea: pal(['#343e52', '#4c5468', '#747280', '#b8a092']),
      rain: hx('#e0d0c2'), key: hx('#ffc884'), amb: hx('#342a34'), ink: hx('#181216'), dim: 0.06, sunX: 1, rim: true, leaves: true,
    },
    'Double Rainbow': {
      sky: pal(['#3b6ca8', '#568ac0', '#7caad4', '#b4d0dc']),
      bg: pal(['#183226', '#244a32', '#38683e', '#568a4c']),
      lane: pal(['#28303e', '#363f4e', '#465060', '#586374', '#707b8c']),
      verge: pal(['#224228', '#345e34', '#4e8042']),
      pud: pal(['#385272', '#6488ac', '#96b8d2', '#e4f0f4']),
      wall: pal(['#545c68', '#76808c', '#9ea8b2', '#c8d0d6']),
      roof: pal(['#362226', '#5c3436', '#844c48']),
      sea: pal(['#265284', '#3870a6', '#5894c6', '#94c4e2']),
      rain: hx('#e6f2fa'), key: hx('#fff0b8'), amb: hx('#2c3e56'), ink: hx('#101824'), dim: 0, sunX: -1, rim: true, rainbow: true,
    },
  };
  const PJ_OUTFITS = {
    'Yellow & Red': { coat: pal(['#6a4a10', '#b08418', '#e6b622', '#ffd84a', '#fff4a6']), boot: pal(['#561416', '#a02228', '#d6403a', '#f47a5e']) },
    'Yellow & Blue': { coat: pal(['#6a4a10', '#b08418', '#e6b622', '#ffd84a', '#fff4a6']), boot: pal(['#142a58', '#1e468e', '#3068c0', '#5c94e0']) },
    'Coral & Gold': { coat: pal(['#641e1c', '#a8342a', '#df543c', '#f8825a', '#ffc89e']), boot: pal(['#624010', '#a67418', '#deb026', '#ffe26a']) },
    'Sky & Pink': { coat: pal(['#18365e', '#265c96', '#408cd0', '#70bcf2', '#bce6ff']), boot: pal(['#561a40', '#9c2c6a', '#d64e92', '#f688ba']) },
    'Plum & Gold': { coat: pal(['#4e1848', '#8a307a', '#c254aa', '#e688ce', '#ffd2f0']), boot: pal(['#624010', '#a67418', '#deb026', '#ffe26a']) },
    'Froggy Cape': { coat: pal(['#183c22', '#286432', '#409242', '#6cc058', '#b8e890']), boot: pal(['#682812', '#b0481a', '#e27228', '#ffa858']), frog: true },
  };
  const SKIN = pal(['#7a4e3a', '#ae7458', '#d09472']), HAIR = hx('#4a2e1e'), CHEEK = hx('#e07a6a'), LEGS = pal(['#1c2036', '#2a3254', '#3c4870']);
  const DOGS = {
    Terrier: { c: pal(['#3a2414', '#6a4426', '#9a6a3c', '#c4925a', '#e4bc84']) },
    Collie: { c: pal(['#141418', '#202028', '#30303c', '#484858', '#d8d4cc']), white: true },
    'Spotty Pup': { c: pal(['#5a5a66', '#9a9aa8', '#d0d0d8', '#ececf0', '#ffffff']), spots: true },
  };
  const DOG_BODY = [
    '..........e...',
    '.........eHH..',
    '.........HnHH.',
    '.........HHHHn',
    '....LLLLLHHt..',
    '..BBBBBBBBB...',
    '..BBBBBBBBB...',
    '..bbbbbbbbb...',
  ];
  const DOG_LEGS = [['..l.l...l.l...', '..l.l...l.l...'], ['.l..l....l.l..', 'l....l....l.l.']];
  const DOG_TAIL = [[[1, 3], [1, 2], [0, 1]], [[1, 4], [0, 4], [0, 3]]];
  function dogSprite(legs, tail) {
    const rows = DOG_BODY.concat(DOG_LEGS[legs]).map(r => r.split(''));
    for (const [x, y] of DOG_TAIL[tail]) rows[y][x] = 'T';
    return inked(rows.map(r => r.join('')));
  }
  const DOGSPR = [[dogSprite(0, 0), dogSprite(0, 1)], [dogSprite(1, 0), dogSprite(1, 1)]];
  // Extra companions & puddle props
  const DUCK_SPR = [
    inked(['..YY..', '.YeYb.', 'YYYY..', '.yyyw.']),
    inked(['..YY..', '.YeYb.', 'YYwY..', '.yyyy.']),
  ];
  const CAT_SPR = [
    inked(['.e..e....', '.HHHH....', '.HnHn....', '..HHw..t.', '..BBBB.t.', '.BBBBBt..', '.bbbbbb..', '.l....l..']),
    inked(['.e..e...t', '.HHHH..t.', '.HnHn..t.', '..HHw.t..', '.BBBBBt..', '.bb..bb..', 'l......l.']),
  ];
  const FROG_SPR = [
    inked(['.w.w.', 'eGeGe', 'GGGGG', 'gLLLg', 'g...g']),
    inked(['.w.w.', 'eGeGe', '.GGG.', 'gLLLg', 'g...g', 'g...g']),
  ];
  const BOAT_SPR = inked(['....w....', '...www...', '..wwwww..', 'bbbbbbbbb', '.bbbbbbb.']);
  const RDUCK_SPR = inked(['..YY.', '.YeYb', 'YYYY.', '.yyy.']);
  const SHIBA_SPR = [
    inked(['..tt......e..', '.t..t....eHH.', '..t.....HnHH.', '....LLLLLHHHw', '..BBBBBBBBw..', '..bbbbbbbw...', '..l.l...l.l..']),
    inked(['..tt......e..', '.t.......eHH.', '..t.....HnHH.', '....LLLLLHHHw', '..BBBBBBBBw..', '.l..l....l.l.']),
  ];
  const RAINBOW_COLS = pal(['#e85a58', '#f0a246', '#f2dc58', '#56b46c', '#5496dc', '#8e6cc8']);

  // Fast parametric ellipse ring clipped to puddle mask (no nested Math.hypot loops)
  function pudRing(d, n, isPud, cx, cy, rx, ry, col, alpha, dashed) {
    const steps = Math.max(18, Math.min(56, Math.round((rx + ry) * 3.2)));
    for (let k = 0; k < steps; k++) {
      if (dashed && (k & 2)) continue;
      const a = k * TAU / steps;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      if (x >= 0 && x < n && y >= 0 && y < n && (!isPud || isPud[y * n + x])) {
        const i = y * n + x;
        d[i] = alpha >= 1 ? col : mix(d[i], col, alpha);
      }
    }
  }

  // Draw the child (supports Standard, Froggy Cape, Starlight Mirror, Skydeck Monsoon cyber-visor, Circuit Surge Tron suit)
  function drawChild(L, x, yb, crouch, arms, f, CT, BT, SK, LG, hair, cheek, ink, opts) {
    const legLen = 2 - Math.round(crouch * 2), hem = yb - 5 - legLen, sh = hem - 8, cx = x - 0.5;
    const cyber = opts && opts.cyber, tron = opts && opts.tron;
    for (const [bx, front] of [[x - 3, 0], [x, 1]]) {
      for (let y = yb - 4; y <= yb; y++) for (let q = 0; q < 3; q++) {
        let bc = y === yb ? BT[0] : y === yb - 4 ? BT[3] : BT[front ? 2 : 1];
        if (cyber && y === yb) bc = cyber.trim;
        if (tron) bc = y === yb ? tron.acc : y === yb - 4 ? tron.glow : BT[front ? 1 : 0];
        put(L, bx + q, y, bc);
      }
      put(L, f > 0 ? bx + 3 : bx - 1, yb, tron ? tron.acc : cyber ? cyber.trim : BT[0]);
      put(L, f > 0 ? bx + 3 : bx - 1, yb - 1, tron ? tron.glow : BT[1]);
      for (let y = hem + 1; y < yb - 4; y++) { put(L, bx, y, LG[front ? 2 : 1]); put(L, bx + 1, y, LG[front ? 1 : 0]); }
    }
    const sx = Math.round(cx), ay = sh + 1;
    // Fixed back-arm visibility: when jumping (arms > 0.3), both arms clearly lift outward & high!
    const hand = s => arms > 0.35 ? [sx + s * 6, sh - 4] : [sx + s * 5, sh + 6 - Math.round(arms * 4)];
    const arm = (s, tone) => {
      const [hx_, hy_] = hand(s);
      K.thick(L, sx + s * 3, ay, hx_, hy_, 2, tone);
      rect(L, hx_ - (s < 0 ? 1 : 0), hy_ + (arms > 0.35 ? -1 : 1), 2, 2, tron ? tron.glow : SK[1]);
      if (cyber) put(L, hx_, hy_, cyber.trim);
      if (tron) put(L, hx_ - s, hy_, tron.acc);
    };
    arm(f, tron ? CT[0] : CT[1]);
    for (let y = sh; y <= hem; y++) {
      const hw = 3.6 + (y - sh) / Math.max(1, hem - sh) * 2.0;
      for (let xx = Math.round(cx - hw); xx < Math.round(cx + hw); xx++) {
        const e = (xx + 0.5 - cx) / hw;
        let c = y === hem ? CT[1] : e < -0.45 ? CT[3] : e > 0.55 ? CT[1] : CT[2];
        if (cyber && y === hem) c = cyber.trim;
        if (tron) c = y === hem ? tron.glow : e < -0.5 ? CT[2] : e > 0.5 ? CT[0] : CT[1];
        if (opts && opts.star && y >= hem - 1) c = CT[4];
        put(L, xx, y, c);
      }
    }
    if (tron) {
      // Blazing Tron identity circuit down center chest + shoulder nodes
      for (let y = sh + 1; y < hem; y++) put(L, sx, y, tron.glow);
      put(L, sx - 2, sh + 1, tron.acc); put(L, sx + 2, sh + 1, tron.acc);
      put(L, sx - 1, sh + 2, tron.glow); put(L, sx + 1, sh + 2, tron.glow);
    } else if (cyber) {
      // Glowing vertical tech-zipper seam + illuminated lapel collar
      for (let y = sh + 1; y < hem; y++) put(L, sx + f * 1, y, y === sh + 1 ? WHITE : cyber.trim);
      rect(L, sx - f * 3 - (f > 0 ? 0 : 1), sh + 5, 2, 1, cyber.visor);
    } else {
      put(L, sx + f * 1, sh + 2, CT[0]); put(L, sx + f * 1, sh + 5, CT[0]);
      rect(L, sx - f * 3 - (f > 0 ? 0 : 1), sh + 5, 2, 1, CT[1]);
    }
    arm(-f, tron ? CT[1] : CT[2]);
    // Star-cloak starry speckles
    if (opts && opts.star) {
      put(L, sx - 2, sh + 3, CT[4]); put(L, sx + 2, sh + 6, CT[4]); put(L, sx - 1, sh + 6, CT[3]);
    }
    const hcx = cx, hcy = sh - 3.6;
    if (tron) {
      // Sleek dark-silicon Tron helmet with razor-thin crown seam & blazing hard-light visor bar
      K.ell(L, hcx, hcy, 4.4, 4.2, (xx, y, nx, ny) => ny < -0.7 ? tron.glow : nx < -0.45 ? CT[2] : nx > 0.55 ? CT[0] : CT[1]);
      const fx = hcx + f * 1.5, fy = hcy + 0.5;
      K.ell(L, fx, fy, 2.7, 2.5, () => CT[0]);
      const vy = Math.round(fy - 0.3), vx0 = Math.round(fx - 1.5);
      for (let q = 0; q < 4; q++) {
        put(L, vx0 + q, vy, q === (f > 0 ? 2 : 1) ? WHITE : tron.acc);
        if (q === 1 || q === 2) put(L, vx0 + q, vy - 1, tron.acc);
      }
      put(L, vx0 + (f > 0 ? 3 : 0), vy + 1, tron.glow);
    } else if (cyber) {
      // Futuristic rain-hood with holographic visor & luminous rim strip
      K.ell(L, hcx, hcy, 4.4, 4.2, (xx, y, nx, ny) => ny < -0.58 && nx < 0.35 ? CT[4] : nx < -0.3 ? CT[3] : nx > 0.6 ? CT[1] : CT[2]);
      const fx = hcx + f * 1.6, fy = hcy + 0.6;
      K.ell(L, fx, fy, 2.7, 2.6, (xx, y, nx, ny) => (ny < -0.5 ? CT[1] : nx * f < -0.5 ? SK[0] : SK[1]));
      // Glowing holographic visor spanning upper faceplate
      const vy = Math.round(fy - 0.5), vx0 = Math.round(fx - 1.4);
      for (let q = 0; q < 4; q++) {
        put(L, vx0 + q, vy, q === (f > 0 ? 2 : 1) ? WHITE : cyber.visor);
        put(L, vx0 + q, vy + 1, cyber.trim);
      }
      put(L, Math.round(hcx - f * 3.2), Math.round(hcy + 0.5), cyber.trim);
    } else {
      K.ell(L, hcx, hcy, 4.4, 4.2, (xx, y, nx, ny) => ny < -0.55 && nx < 0.3 ? CT[4] : nx < -0.3 ? CT[3] : nx > 0.6 ? CT[1] : CT[2]);
      const fx = hcx + f * 1.6, fy = hcy + 0.6;
      K.ell(L, fx, fy, 2.7, 2.6, (xx, y, nx, ny) => (ny < -0.6 ? CT[1] : nx * f < -0.6 ? SK[1] : SK[2]));
      put(L, Math.floor(fx) - f, Math.floor(fy - 1.6), hair); put(L, Math.floor(fx), Math.floor(fy - 1.6), hair);
      put(L, Math.floor(fx + f * 1.1), Math.floor(fy - 0.6), ink);
      put(L, Math.floor(fx - f * 0.2), Math.floor(fy + 0.7), cheek);
      put(L, Math.floor(fx + f * 1.3), Math.floor(fy + 1.3), SK[0]);
      if (opts && opts.frog) {
        // Two adorable frog-hood eyes perched atop the hood!
        for (const ox of [-2.0, 1.5]) {
          const ex = Math.round(hcx + ox), ey = Math.round(hcy - 4.4);
          rect(L, ex - 1, ey - 1, 3, 2, CT[3]);
          put(L, ex, ey - 1, hx('#f4f8ee'));
          put(L, ex + (f > 0 ? 1 : 0), ey - 1, ink);
        }
      }
    }
  }

  add({
    name: 'Puddle Jumping', countTraits: ["Weather","Place","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap for a giant splash jump or ripple burst where you touch; hold and drag to steer across the puddle and tilt the rain.',
    recipe: 'A child in a raincoat and wellies leaping in a big puddle across country lanes, village cobbles, park paths, harbour piers and stone bridges, with a companion dog, ducklings, dry cat or frogs and floating puddle toys. Tap for a giant splash jump or ripple burst; hold and drag to steer them splashing across the water and tilt the rain.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 999);
      const leg = legOf(g, 'Puddle Jumping', ['Starlight Mirror', 'Skydeck Monsoon', 'Circuit Surge']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Reusable scratch layers (zero per-frame allocation!)
      const bg = K.layer(n), CL = K.layer(n), DL = K.layer(n), SPL = K.layer(n);
      const isPud = new Uint8Array(n * n);

      // Shared deterministic interaction state (NEVER draws from R!)
      const taps = [], wake = [];
      let tapSeq = 0, dragOff = 0, prevDown = false, holdDur = 0, windTilt = 0;

      // =========================================================================
      // LEGENDARY 1: STARLIGHT MIRROR (Cosmic Night Portal World)
      // =========================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Aurora Teal', 36], ['Rose Cosmos', 34], ['Solar Gold', 30]]);
        const signK = wpick(LR, [['Crescent Moon', 38], ['Ringed Planet', 32], ['Aurora Veil', 30]]);
        const portK = wpick(LR, [['Wide Lagoon', 40], ['Twin Pools', 32], ['Starry Stones', 28]]);
        const guideK = wpick(LR, [['Star Hound', 40], ['Comet Fox', 32], ['Moon Moths', 28]]);
        T(g, 'Nebula', nebK); T(g, 'Sky Sign', signK); T(g, 'Portal', portK); T(g, 'Guide', guideK);

        const NEBS = {
          'Aurora Teal': { sky: pal(['#05081a', '#0a102c', '#111a40', '#1a2854']), neb: pal(['#0b203a', '#164c6c', '#3498aa', '#78e2da', '#e2fcf8']), star: hx('#ffeaa8'), acc: hx('#66f0e4'), rim: hx('#9ef8ee'), coat: pal(['#141c3c', '#24346a', '#3a549c', '#74a8d8', '#fff0b2']), boot: pal(['#664212', '#b87e1c', '#f0ba3c', '#fff2a4']) },
          'Rose Cosmos': { sky: pal(['#08071c', '#140e32', '#221648', '#341e5a']), neb: pal(['#200e34', '#561c58', '#a6387c', '#e678aa', '#ffe0cc']), star: hx('#ffe4a0'), acc: hx('#ff90c0'), rim: hx('#ffbcd8'), coat: pal(['#24143c', '#442264', '#6e3890', '#b86cc0', '#ffe6b8']), boot: pal(['#6a3814', '#ba6c22', '#f2a83c', '#fff0a4']) },
          'Solar Gold': { sky: pal(['#06091c', '#0e1330', '#181e46', '#282c58']), neb: pal(['#1a1434', '#522c28', '#a85a26', '#eaa43a', '#fff4b6']), star: hx('#fff2b8'), acc: hx('#ffc858'), rim: hx('#ffe696'), coat: pal(['#181c3a', '#2c3464', '#485490', '#8c94c8', '#ffe89a']), boot: pal(['#74261c', '#bc4428', '#f07438', '#ffc078']) },
        };
        const NB = NEBS[nebK], ink = hx('#060916'), lseed = LR.int(1, 999);
        const f = LR.bool() ? 1 : -1;
        const pcx = LR.int(22, 28), pcy = LR.int(39, 41), prx = portK === 'Wide Lagoon' ? LR.range(18, 21) : LR.range(15, 18);
        const hy = 22, signX = LR.bool() ? LR.int(8, 15) : LR.int(35, 42), signY = LR.int(6, 11);

        // Deep velvet sky + rolling silhouette hills + pines
        grad(bg, 0, hy + 4, NB.sky);
        for (let y = hy; y < n; y++) for (let x = 0; x < n; x++) {
          const dep = (y - hy) / (n - hy);
          bg.d[y * n + x] = mix(NB.sky[0], NB.sky[2], dep * 0.45);
        }
        // Static faint stars in upper sky
        const skyStars = [];
        for (let k = 0; k < 28; k++) {
          const sx = LR.int(1, n - 2), sy = LR.int(1, hy - 3);
          skyStars.push([sx, sy, LR.range(0, TAU), LR.bool(0.35)]);
          bg.d[sy * n + sx] = mix(NB.sky[2], NB.star, 0.55);
        }
        // Sky Sign (Crescent Moon / Ringed Planet / Aurora Veil base glow)
        if (signK === 'Crescent Moon') {
          K.glow(bg, signX, signY, 11, NB.star, 4, 0.35);
          K.ell(bg, signX, signY, 4.2, 4.2, () => NB.star);
          K.ell(bg, signX + 1.8, signY - 0.8, 3.6, 3.6, () => NB.sky[1]);
        } else if (signK === 'Ringed Planet') {
          K.glow(bg, signX, signY, 10, NB.acc, 4, 0.3);
          K.ell(bg, signX, signY, 3.6, 3.6, (x, y, nx, ny) => ny < -0.2 ? NB.neb[4] : ny > 0.3 ? NB.neb[1] : NB.neb[3]);
          for (let q = -7; q <= 7; q++) {
            const rx = Math.round(signX + q), ry = Math.round(signY + q * 0.32 + Math.sin(q * 0.4) * 0.4);
            if (Math.abs(q) > 2 || q > 0) put(bg, rx, ry, NB.star);
          }
        } else {
          K.glow(bg, 25, 10, 22, NB.acc, 5, 0.25);
        }
        // Rolling silhouette hills & jagged pines along horizon
        for (let x = 0; x < n; x++) {
          const h1 = hy - 2 - Math.round(Math.sin(x * 0.13 + lseed) * 2.5 + Math.cos(x * 0.27) * 1.5);
          for (let y = h1; y < hy + 4; y++) bg.d[y * n + x] = y === h1 ? mix(NB.sky[2], NB.neb[2], 0.35) : NB.sky[0];
        }
        for (let k = 0; k < 5; k++) {
          const px = Math.round(k * 10 + 3 + (LR() - 0.5) * 4);
          if (Math.abs(px - pcx) < 9) continue;
          const pt = hy - LR.int(6, 10);
          for (let y = pt; y < hy + 2; y++) {
            const hw = Math.floor((y - pt) * 0.38);
            for (let xx = px - hw; xx <= px + hw; xx++) if (xx >= 0 && xx < n) bg.d[y * n + xx] = NB.sky[0];
          }
        }

        // Cosmic portal puddle shape
        const blobs = portK === 'Twin Pools'
          ? [[pcx - 5, pcy, prx * 0.68, 4.4], [pcx + 9, pcy - 1, prx * 0.55, 3.8], [pcx + 2, pcy, 6, 2.6]]
          : [[pcx, pcy, prx, 5.2], [pcx - prx * 0.45, pcy + 1, prx * 0.52, 4.0], [pcx + prx * 0.42, pcy - 0.6, prx * 0.55, 4.0]];
        for (const [bx, by, bw, bh] of blobs) K.ell(bg, bx, by, bw, bh, (x, y) => { if (y >= 0 && y < n && x >= 0 && x < n) isPud[y * n + x] = 1; return 0; });
        const stones = portK === 'Starry Stones' ? [[pcx - 10, pcy + 1, 2.8, 1.4], [pcx + 10, pcy, 2.6, 1.3], [pcx + 2, pcy + 4, 2.4, 1.1]] : [];
        for (const [sx, sy, sw, sh] of stones) K.ell(bg, sx, sy, sw, sh, (x, y) => { if (y >= 0 && y < n && x >= 0 && x < n) isPud[y * n + x] = 0; return 0; });

        // Precompute swirling luminous galaxy nebula texture inside isPud!
        const pudCells = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (!isPud[i]) continue;
          pudCells.push(i);
          const edge = (y > 0 && !isPud[i - n]) || (y < n - 1 && !isPud[i + n]) || (x > 0 && !isPud[i - 1]) || (x < n - 1 && !isPud[i + 1]);
          if (edge) { bg.d[i] = NB.rim; continue; }
          const nx = (x - pcx) / prx, ny = (y - pcy) / 5.5;
          const sw = Math.sin(nx * 3.4 + ny * 2.2 + lseed) * 0.5 + Math.cos(nx * 2.1 - ny * 3.8 + lseed * 0.5) * 0.5;
          const core = Math.max(0, 1 - Math.hypot(nx * 0.85, ny * 0.95));
          const val = clamp(core * 0.72 + (sw + 1) * 0.28, 0, 0.99);
          const idx = Math.min(4, Math.floor(val * 5));
          let c = NB.neb[idx];
          if (K.hash(x, y, lseed + 19) < 0.08) c = NB.star;
          bg.d[i] = c;
        }
        // Draw dark rim-lit stepping stones if Starry Stones
        for (const [sx, sy, sw, sh] of stones) {
          K.ell(bg, sx, sy, sw, sh, (x, y, nx, ny) => ny < -0.35 ? NB.neb[3] : NB.sky[1]);
        }
        // Glow halo around the cosmic puddle
        K.glow(bg, pcx, pcy, prx * 1.1, NB.acc, 4, 0.16);

        const J = LR.range(2.1, 2.7), DUR = 1.05, joff = LR.range(0, J), H = LR.range(8, 10.5), drop = LR.range(0, 9);
        const SK_ = SKIN.map(c => mix(c, NB.sky[1], 0.16));
        const LG_ = pal(['#10162c', '#1c2648', '#2c3c6e']);
        const DC = pal(['#0e1634', '#1a2856', '#2a4080', '#6498d4', '#fff2b0']);
        let steerFace = f;

        function starts(t) {
          const k = Math.floor((t - joff) / J), list = [];
          for (let q = k - 3; q <= k; q++) { const s = joff + q * J; if (s <= t) list.push(s); }
          for (const tp of taps) if (tp.t <= t && tp.t > t - 8) list.push(tp.t);
          list.sort((a, b) => a - b);
          const keep = [];
          for (const s of list) {
            const isTap = taps.some(tp => Math.abs(tp.t - s) < 1e-4);
            if (!keep.length || s - keep[keep.length - 1] >= (isTap ? 0.22 : DUR)) keep.push(s);
          }
          return keep;
        }

        function starSplash(x, y, tau, size, out) {
          const grow = Math.min(1, tau / 0.15), fade = tau > 0.36 ? 1 - (tau - 0.36) / 0.22 : 1;
          for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) {
            const th = 0.34 + j * 0.28 + Math.sin(j * 1.9 + drop) * 0.08, len = size * (11.5 - j * 1.7);
            const bx = x + sd * (2.2 + j * 0.8) * size;
            const tx = bx + sd * Math.sin(th) * len * grow, ty = y - Math.cos(th) * len * grow;
            if (fade > 0) {
              const segs = Math.round(len * grow * fade);
              for (let q = 0; q <= segs; q++) {
                const v = 1 - q / Math.max(1, len * grow);
                put(out, Math.round(tx + (bx - tx) * v), Math.round(ty + (y - ty) * v), q === segs ? NB.star : q > segs * 0.5 ? NB.acc : NB.neb[3]);
              }
            }
            const tt = Math.max(0, tau - 0.16), v = 17 * Math.sqrt(size);
            const px = Math.round(tx + sd * Math.sin(th) * v * tt), py = Math.round(ty - Math.cos(th) * v * tt + 0.5 * 44 * tt * tt);
            if (py < y + 2) {
              put(out, px, py, WHITE);
              put(out, px - 1, py, NB.star); put(out, px + 1, py, NB.star);
              put(out, px, py - 1, NB.acc); put(out, px, py + 1, NB.acc);
            }
          }
        }

        return (t, dt = 1 / 12) => {
          for (const tp of g.input.taps()) {
            taps.push({ t, x: tp.x * n, y: tp.y * n, id: ++tapSeq });
            if (taps.length > 10) taps.shift();
          }
          const holding = !!(g.input.down && g.input.inside);
          if (holding) {
            const tx = g.input.x * n, ty = g.input.y * n;
            const targ = clamp(tx - pcx, -12, 12);
            const dxm = (targ - dragOff) * 0.3;
            if (Math.abs(dxm) > 0.3) steerFace = dxm > 0 ? 1 : -1;
            dragOff += dxm;
            windTilt += ((g.input.x - 0.5) * 1.4 - windTilt) * 0.25;
            holdDur += dt;
            wake.push({ t, x: tx, y: clamp(ty, 4, n - 2) });
            if (wake.length > 18) wake.shift();
          } else {
            if (prevDown && holdDur > 0.1) {
              taps.push({ t, x: pcx + dragOff, y: pcy, id: ++tapSeq });
              if (taps.length > 10) taps.shift();
            }
            holdDur = 0;
            dragOff *= 0.95;
            windTilt *= 0.9;
          }
          prevDown = holding;

          d.set(bg.d);
          // Animated Aurora Veil curtains in sky (additive light — never muddy!)
          if (signK === 'Aurora Veil') {
            for (let x = 2; x < n - 2; x++) {
              const wave = Math.sin(x * 0.16 + t * 1.4) * 3 + Math.cos(x * 0.09 - t * 0.9) * 2;
              const y0 = Math.round(6 + wave);
              for (let q = 0; q < 7; q++) {
                const yy = y0 + q;
                if (yy >= 1 && yy < hy - 2) {
                  const strength = (q === 0 || q === 1) ? 0.42 : Math.max(0.08, 0.36 - q * 0.05);
                  d[yy * n + x] = addL(d[yy * n + x], q < 2 ? NB.rim : NB.acc, strength);
                }
              }
            }
          }
          // Twinkling stars in sky & inside cosmic puddle
          for (const [sx, sy, ph, big] of skyStars) {
            const tw = 0.5 + 0.5 * Math.sin(t * 3.5 + ph);
            if (tw > 0.72) {
              d[sy * n + sx] = WHITE;
              if (big && tw > 0.88) { put(g, sx - 1, sy, NB.star); put(g, sx + 1, sy, NB.star); }
            }
          }
          for (let k = 0; k < 10; k++) {
            const idx = pudCells[Math.floor(K.hash(k, Math.floor(t * 2.5 + k * 0.3), lseed) * pudCells.length)];
            if (idx !== undefined) d[idx] = (k & 1) ? WHITE : NB.star;
          }

          const ss = starts(t), last = ss.length ? ss[ss.length - 1] : -99, u = (t - last) / DUR;
          const isSuper = taps.some(tp => Math.abs(tp.t - last) < 1e-4);
          // Luminous starlight ripple rings
          for (const s0 of ss) {
            const tl = s0 + 0.62 * DUR, age = t - tl;
            if (age < 0 || age > 2.2) continue;
            for (let r = 0; r < 2; r++) {
              const a = age - r * 0.35; if (a < 0) continue;
              const rx = 4 + a * 12, ry = rx * 0.3;
              pudRing(d, n, isPud, pcx + dragOff, pcy, rx, ry, r === 0 ? NB.star : NB.rim, Math.max(0, 0.85 - a * 0.36), false);
            }
          }
          // Tap-triggered shooting stars & portal rings
          for (const tp of taps) {
            const age = t - tp.t;
            if (age < 0 || age > 1.4) continue;
            if (tp.y < hy + 6) {
              // Shooting star streaking from tapped sky point toward puddle!
              const prog = Math.min(1, age / 0.55);
              const sx = tp.x + (pcx - tp.x) * prog * 0.7, sy = tp.y + (pcy - tp.y) * prog;
              for (let q = 0; q < 6; q++) {
                const px = Math.round(sx - (pcx - tp.x) * 0.03 * q), py = Math.round(sy - (pcy - tp.y) * 0.045 * q);
                if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = q === 0 ? WHITE : mix(d[py * n + px], NB.star, 0.85 - q * 0.13);
              }
            } else {
              pudRing(d, n, isPud, tp.x, tp.y, 2 + age * 14, (2 + age * 14) * 0.32, WHITE, Math.max(0, 0.9 - age * 0.65), false);
            }
          }
          // Drag stardust comet ribbon
          for (const wk of wake) {
            const age = t - wk.t;
            if (age > 0.85) continue;
            const px = Math.round(wk.x), py = Math.round(wk.y);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], age < 0.2 ? WHITE : NB.star, 0.85 - age * 0.9);
            if (wk.y > hy + 6) pudRing(d, n, isPud, wk.x, wk.y, 1.5 + age * 8, (1.5 + age * 8) * 0.3, NB.rim, Math.max(0, 0.7 - age * 0.8), false);
          }

          // Child pose & draw
          let lift = 0, crouch = 0, arms = 0;
          const jumpH = isSuper ? H * 1.25 : H;
          if (u >= 0 && u < 1) {
            if (u < 0.14) crouch = u / 0.14;
            else if (u < 0.62) { const v = (u - 0.14) / 0.48; lift = jumpH * Math.sin(Math.PI * v); arms = 1; crouch = v < 0.15 ? 0.45 : 0; }
            else if (u < 0.86) crouch = 1 - (u - 0.62) / 0.24;
          } else if (holding) {
            lift = Math.abs(Math.sin(t * 14)) * 2.5;
            arms = 0.75;
          }
          const cxp = Math.round(clamp(pcx + dragOff + Math.sin(t * 0.7) * 0.5, 9, n - 10));
          const yb = pcy + 1 - Math.round(lift);
          CL.d.fill(0); DL.d.fill(0); SPL.d.fill(0);
          drawChild(CL, cxp, yb, crouch, arms, steerFace, NB.coat, NB.boot, SK_, LG_, hx('#22183a'), hx('#e084a4'), ink, { star: true });

          // Guide companion (Star Hound / Comet Fox / Moon Moths)
          const dx = Math.round(clamp(cxp - steerFace * 13, 6, n - 7));
          const du = (t - last - 0.26) / 0.74;
          let dl = 0; if (du >= 0 && du < 1) dl = (isSuper ? 7 : 5) * Math.sin(Math.PI * du);
          if (guideK === 'Moon Moths') {
            for (let m = 0; m < 3; m++) {
              const ang = t * (2.6 + m * 0.5) + m * 2.1;
              const mx = Math.round(cxp + Math.cos(ang) * (10 + m * 2.5));
              const my = Math.round(pcy - 10 - lift * 0.6 + Math.sin(ang * 1.3) * 4 - dl * 0.8);
              const fl = (Math.floor(t * 10 + m) & 1);
              put(DL, mx, my, WHITE);
              put(DL, mx - 1, my - fl, NB.star); put(DL, mx + 1, my - fl, NB.star);
              put(DL, mx - 2, my + (1 - fl), NB.acc); put(DL, mx + 2, my + (1 - fl), NB.acc);
            }
          } else {
            const air = du > 0.05 && du < 0.95 ? 1 : 0, wag = Math.floor(t * 7) & 1;
            const DS = guideK === 'Comet Fox' ? SHIBA_SPR[air] : DOGSPR[air][wag];
            const dmap = { i: ink, B: DC[1], L: DC[2], b: DC[0], H: DC[1], e: NB.star, n: WHITE, l: DC[2], T: NB.star, t: NB.acc, w: NB.rim };
            K.blit(DL, DS, Math.round(dx - DS.w / 2), Math.round(pcy + 2 - DS.h + 1 - dl), dmap, steerFace < 0);
            // Glowing constellation dots on the hound/fox
            put(DL, dx - steerFace * 2, Math.round(pcy - 3 - dl), WHITE);
            put(DL, dx + steerFace * 2, Math.round(pcy - 4 - dl), NB.star);
            put(DL, dx - steerFace * 5, Math.round(pcy - 4 - dl), NB.acc);
          }

          // Under-lit cosmic portal rim along bottom of child & companion
          for (const Lr of [CL, DL]) {
            const s = Lr.d;
            for (let i = 0; i < n * (n - 1); i++) if (s[i] && !s[i + n]) s[i] = addL(s[i], NB.acc, 0.42);
          }
          // Bounded reflection in the galaxy puddle
          const wob = t * 8;
          for (const [Lr, gy0] of [[CL, pcy + 1], [DL, pcy + 2]]) {
            const s = Lr.d;
            for (let y = Math.max(0, gy0 - 24); y <= gy0; y++) for (let x = 0; x < n; x++) {
              const c = s[y * n + x]; if (!c) continue;
              const my = 2 * gy0 - y + 1, mx = x + Math.round(Math.sin(my * 1.2 + wob) * 0.6);
              if (my < n && mx >= 0 && mx < n && isPud[my * n + mx]) d[my * n + mx] = mix(d[my * n + mx], c, 0.35);
            }
          }
          K.commit(g, DL, NB.neb[2]);
          K.commit(g, CL, NB.neb[2]);

          // Star-burst splashes
          for (const s0 of ss) {
            const tl = s0 + 0.62 * DUR, tau = t - tl;
            const sup = taps.some(tp => Math.abs(tp.t - s0) < 1e-4);
            if (tau >= 0 && tau < 1.15) starSplash(cxp, pcy + 1, tau, sup ? 1.22 : 1.0, SPL);
            const taud = t - (s0 + 0.26 + 0.92 * 0.74);
            if (guideK !== 'Moon Moths' && taud >= 0 && taud < 0.85) starSplash(dx, pcy + 2, taud, 0.55, SPL);
          }
          K.commit(g, SPL, 0);

          // Falling stardust & gentle slanted meteors
          const sl = 0.25 + windTilt * 0.45;
          for (let k = 0; k < 22; k++) {
            const sp = 14 + K.hash(k, 4, lseed) * 14;
            const y0 = (K.hash(k, 5, lseed) * 58 + t * sp) % 58 - 4;
            const x0 = ((K.hash(k, 6, lseed) * (n + 10) + y0 * sl) % (n + 8) + n + 8) % (n + 8) - 4;
            const px = Math.round(x0), py = Math.round(y0);
            if (px >= 0 && px < n && py >= 0 && py < n) {
              d[py * n + px] = (k % 3 === 0) ? NB.star : mix(d[py * n + px], NB.rim, 0.65);
              if (py > 0 && px - 1 >= 0 && (k % 4 === 0)) d[(py - 1) * n + px - 1] = mix(d[(py - 1) * n + px - 1], NB.acc, 0.38);
            }
          }
        };
      }

      // =========================================================================
      // LEGENDARY 2: SKYDECK MONSOON (Futuristic Cyber-Metropolis Rooftop)
      // =========================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R, lseed = LR.int(1, 999);
        const skyK = wpick(LR, [['Twin Spires', 34], ['Holo-Billboard', 33], ['Orbital Ring', 33]]);
        const distK = wpick(LR, [['Neo-Magenta', 34], ['Amber Core', 33], ['Cryo-Cyan', 33]]);
        const deckK = wpick(LR, [['Helipad', 50], ['Glass Skywalk', 50]]);
        const partK = wpick(LR, [['Robo-Hound', 36], ['Holo-Drone', 34], ['Synth-Cat', 30]]);
        T(g, 'District', distK); T(g, 'Skyline', skyK); T(g, 'Deck', deckK); T(g, 'Partner', partK);

        const DISTS = {
          'Neo-Magenta': {
            sky: pal(['#07081c', '#101032', '#1c1648', '#2f1c5c']),
            tower: pal(['#0a0b1e', '#131530', '#1f2042', '#31325a']),
            deck: pal(['#0a0d1a', '#121628', '#1b2036', '#2a314a']),
            neon: pal(['#681446', '#c42474', '#ff48a0', '#ff9cd0', '#ffe8f6']),
            acc: pal(['#10485e', '#1c96b8', '#48e6ff', '#c2fbff']),
            coat: pal(['#222640', '#485074', '#8692b8', '#c6d2ec', '#f2f6ff']),
            boot: pal(['#4c1034', '#9e2064', '#ee4498', '#ffa6d4']),
            ink: hx('#070818'),
          },
          'Amber Core': {
            sky: pal(['#060d1c', '#0b182c', '#14263c', '#26384a']),
            tower: pal(['#08101c', '#101c2a', '#1b2b3c', '#2c3e52']),
            deck: pal(['#080e16', '#101824', '#182434', '#28384c']),
            neon: pal(['#6c300c', '#c86416', '#ffa428', '#ffde78', '#fff8d4']),
            acc: pal(['#0e4464', '#228cc8', '#5ce0ff', '#c8f8ff']),
            coat: pal(['#5a2810', '#a85418', '#e88e24', '#ffd05c', '#fff2b8']),
            boot: pal(['#143652', '#226692', '#42b2e6', '#a8eeff']),
            ink: hx('#060b16'),
          },
          'Cryo-Cyan': {
            sky: pal(['#050a1e', '#0a1434', '#12224c', '#1d3666']),
            tower: pal(['#080e22', '#101a36', '#1a284c', '#2b3e68']),
            deck: pal(['#080d1a', '#10182c', '#18243e', '#263654']),
            neon: pal(['#0a4864', '#1696be', '#3ce4ff', '#a8f6ff', '#ebffff']),
            acc: pal(['#681428', '#c82848', '#ff546c', '#ffb6c0']),
            coat: pal(['#581428', '#a82648', '#ee4c6e', '#ff94a8', '#ffe2e8']),
            boot: pal(['#0c4660', '#188eb6', '#46e2ff', '#c0faff']),
            ink: hx('#060918'),
          },
        };
        const DS_ = DISTS[distK], ink = DS_.ink;
        const f = LR.bool() ? 1 : -1, flipSky = LR.bool();
        const pcx = LR.int(22, 28), pcy = LR.int(40, 41), prx = LR.range(16.5, 19.5), hy = 27;

        // ---- 1. Humid midnight megacity smog sky + atmospheric neon haze
        grad(bg, 0, hy + 1, DS_.sky);
        K.glow(bg, flipSky ? 15 : 35, hy - 4, 24, DS_.neon[1], 5, 0.36);
        K.glow(bg, flipSky ? 39 : 11, hy - 6, 18, DS_.acc[1], 4, 0.24);

        // Far low-contrast megastructure silhouettes with crisp tiny lit window grids
        const farCol = mix(DS_.tower[1], DS_.sky[2], 0.42);
        const farWin = mix(DS_.neon[2], DS_.sky[3], 0.35);
        let fx = 0;
        while (fx < n) {
          const fw = 4 + Math.floor(K.hash(fx, 1, lseed) * 5);
          const ft = 5 + Math.floor(K.hash(fx, 2, lseed) * 13);
          rect(bg, fx, ft, fw, hy - ft, farCol);
          for (let y = ft + 2; y < hy - 1; y += 2) {
            if (K.hash(fx, y, lseed + 3) < 0.48) {
              for (let x = fx + 1; x < Math.min(n, fx + fw - 1); x += 2) bg.d[y * n + x] = farWin;
            }
          }
          fx += fw + 1;
        }

        // Hero futuristic megastructures + blinking aviation beacons
        const beacons = [];
        let holoBox = null;
        if (skyK === 'Twin Spires') {
          const drawTower = (x0, w, topY, neonSide, stripCol, winCol) => {
            for (let y = topY; y < hy; y++) {
              const bevel = y < topY + 4 ? Math.max(0, 4 - (y - topY)) : 0;
              const xa = x0 + (neonSide > 0 ? bevel : 0), xb = x0 + w - (neonSide < 0 ? bevel : 0);
              for (let x = Math.max(0, xa); x < Math.min(n, xb); x++) {
                const isEdge = x === xa || x === xb - 1;
                bg.d[y * n + x] = isEdge ? DS_.tower[2] : DS_.tower[0];
              }
              const sx = neonSide > 0 ? Math.min(n - 1, xb - 2) : Math.max(0, xa + 1);
              if (y > topY + 2 && y < hy - 1) bg.d[y * n + sx] = (y % 4 === 0) ? DS_.neon[4] : stripCol;
              if (y > topY + 4 && y % 3 === 0) {
                for (let x = Math.max(0, xa + 2); x < Math.min(n, xb - 2); x++) {
                  if (x !== sx && K.hash(x >> 1, y, lseed + 7) < 0.68) bg.d[y * n + x] = winCol;
                }
              }
            }
            const ax = x0 + (neonSide > 0 ? w - 3 : 2);
            for (let y = Math.max(1, topY - 4); y < topY; y++) put(bg, ax, y, DS_.tower[3]);
            beacons.push([ax, Math.max(1, topY - 4), stripCol]);
          };
          drawTower(1, 13, flipSky ? 6 : 3, 1, DS_.neon[2], DS_.acc[2]);
          drawTower(n - 14, 13, flipSky ? 3 : 5, -1, DS_.acc[2], DS_.neon[3]);
          for (const by of [13, 20]) {
            line(bg, 13, by, n - 14, by, DS_.tower[2]);
            line(bg, 13, by + 1, n - 14, by + 1, by === 13 ? DS_.neon[2] : DS_.acc[1]);
          }
        } else if (skyK === 'Holo-Billboard') {
          // Monumental cyber-tower with cantilevered translucent holographic emblem sign + glowing pyramid arcology
          const bx0 = flipSky ? 4 : n - 18, btop = 5, bw = 14, bh = 9;
          const tx0 = flipSky ? 0 : n - 12;
          rect(bg, tx0, 2, 12, hy - 2, DS_.tower[0]);
          for (let y = 3; y < hy; y += 3) rect(bg, tx0 + 2, y, 8, 1, DS_.tower[2]);
          // Cantilever bracket arms holding holo-frame
          const armX = flipSky ? bx0 - 2 : bx0 + bw;
          rect(bg, armX, btop + 2, 2, 1, DS_.tower[3]); rect(bg, armX, btop + bh - 3, 2, 1, DS_.tower[3]);
          beacons.push([flipSky ? 3 : n - 4, 1, DS_.acc[2]]);
          // Opposite stepped futuristic pyramid arcology with illuminated ribs & side windows
          const px = flipSky ? n - 10 : 10;
          for (let y = 8; y < hy; y++) {
            const hw = Math.round(2 + (y - 8) * 0.52);
            for (let x = Math.max(0, px - hw); x <= Math.min(n - 1, px + hw); x++) {
              const e = Math.abs(x - px);
              bg.d[y * n + x] = e === hw ? DS_.acc[2] : e < 1 ? DS_.neon[2] : (y % 3 === 0 && e < hw - 1 && (x & 1)) ? DS_.neon[1] : DS_.tower[0];
            }
          }
          beacons.push([px, 7, DS_.neon[3]]);
          // Translucent neon holographic sign backdrop + crisp corner HUD brackets (not a solid box!)
          K.glow(bg, bx0 + bw / 2, btop + bh / 2, 14, DS_.neon[2], 4, 0.34);
          for (let y = btop; y < btop + bh; y++) for (let x = bx0; x < bx0 + bw; x++) {
            bg.d[y * n + x] = (y & 1) ? mix(DS_.tower[0], DS_.neon[0], 0.55) : mix(DS_.tower[1], DS_.neon[1], 0.38);
          }
          for (let x = bx0; x < bx0 + bw; x++) { put(bg, x, btop - 1, DS_.neon[3]); put(bg, x, btop + bh, DS_.acc[2]); }
          holoBox = { x: bx0, y: btop, w: bw, h: bh };
        } else {
          // Colossal sweeping Orbital Ring / Maglev Sky-Arc + stacked neon towers beneath
          for (let x = 0; x < n; x++) {
            const arcY = Math.round(13 - Math.sin((x / (n - 1)) * Math.PI) * 7.5 + (flipSky ? (x - 25) * 0.08 : (25 - x) * 0.08));
            for (let q = 0; q < 4; q++) {
              const py = arcY + q;
              if (py >= 0 && py < hy) bg.d[py * n + x] = q === 0 ? DS_.tower[3] : q === 3 ? DS_.neon[3] : q === 2 ? DS_.neon[2] : DS_.tower[1];
            }
            if (x % 12 === 6 && arcY + 4 < hy) {
              for (let y = arcY + 4; y < hy; y++) {
                bg.d[y * n + x] = DS_.tower[1];
                if (x + 1 < n) bg.d[y * n + x + 1] = (y % 4 === 0) ? DS_.acc[2] : DS_.tower[0];
              }
            }
          }
          for (const [mx, mw, mt] of [[2, 9, 10], [n - 11, 9, 8]]) {
            rect(bg, mx, mt, mw, hy - mt, DS_.tower[0]);
            for (let y = mt + 2; y < hy - 1; y += 2) {
              put(bg, mx + 2, y, DS_.neon[2]); put(bg, mx + mw - 3, y, DS_.acc[2]);
            }
            beacons.push([mx + (mw >> 1), mt - 1, DS_.neon[3]]);
          }
        }

        // Snapshot luminous skyline BEFORE drawing rooftop deck so the puddle reflects it crisply!
        const skySnap = new Uint32Array(bg.d.subarray(0, hy * n));

        // ---- 2. Rooftop Parapet Rail + Calm Dark Wet Alloy Deck (lets neon puddle & child POP!)
        for (let x = 0; x < n; x++) {
          bg.d[(hy - 1) * n + x] = (x % 6 < 2) ? DS_.acc[2] : DS_.tower[2];
          bg.d[hy * n + x] = DS_.deck[3];
          bg.d[(hy + 1) * n + x] = DS_.deck[0];
        }
        const vpX = 25;
        for (let y = hy + 2; y < n; y++) {
          const dep = (y - hy) / (n - hy);
          for (let x = 0; x < n; x++) {
            let c = DS_.deck[dep < 0.35 ? 0 : dep < 0.72 ? 1 : 2];
            if (deckK === 'Helipad') {
              if (y === hy + 5 || y === hy + 13 || y === n - 4) c = DS_.deck[0];
              const ray = (x - vpX) / Math.max(0.25, dep * 1.4);
              if (Math.abs(Math.round(ray) - ray) < 0.08 && Math.abs(Math.round(ray)) % 9 === 0) c = DS_.deck[0];
              if ((y === hy + 4 || y === hy + 5) && ((x >= 3 && x <= 9) || (x >= n - 10 && x <= n - 4))) {
                c = ((x + y) & 2) ? DS_.neon[2] : DS_.deck[0];
              }
            } else {
              // Glass Skywalk: calm dark wet steel ribs with subtle muted under-deck neon seams
              const gx = (x - vpX) / Math.max(0.22, dep * 1.35);
              const gMod = ((Math.round(gx) % 7) + 7) % 7;
              if (gMod === 0) c = mix(DS_.deck[0], DS_.neon[0], 0.42);
              else if (gMod === 3) c = DS_.deck[0];
              if (y % 5 === 0 && gMod !== 0) c = DS_.deck[2];
            }
            bg.d[y * n + x] = c;
          }
        }
        const deckPads = deckK === 'Helipad' ? [[4, hy + 3], [n - 5, hy + 3], [3, n - 3], [n - 4, n - 3]] : [[6, hy + 2], [n - 7, hy + 2]];

        // ---- 3. Rain-Sheen Mirror Puddle (blazing upside-down skyline reflection + crisp wet sheen!)
        const blobs = [[pcx, pcy, prx, 4.7], [pcx - prx * 0.44, pcy + 0.9, prx * 0.56, 3.6], [pcx + prx * 0.42, pcy - 0.6, prx * 0.58, 3.8]];
        for (const [bx, by, bw, bh] of blobs) K.ell(bg, bx, by, bw, bh, (x, y) => { if (x >= 0 && x < n && y >= hy + 2 && y < n) isPud[y * n + x] = 1; return 0; });
        const pudCells = [];
        // Crisp 1px dark wet-edge collar right outside the puddle so it pops dramatically off the deck
        for (let y = hy + 2; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (!isPud[i] && ((y > hy + 2 && isPud[i - n]) || (y < n - 1 && isPud[i + n]) || (x > 0 && isPud[i - 1]) || (x < n - 1 && isPud[i + 1]))) {
            bg.d[i] = DS_.deck[0];
          }
        }
        for (let y = hy + 2; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x; if (!isPud[i]) continue;
          pudCells.push(i);
          const up = y > 0 && !isPud[i - n], dn = y < n - 1 && !isPud[i + n];
          const srcY = clamp(Math.round(hy - 2 - (y - (hy + 2)) * 1.15), 2, hy - 2);
          let c = skySnap[srcY * n + x];
          c = (y & 1) ? mix(c, DS_.acc[0], 0.28) : addL(c, DS_.neon[1], 0.24);
          if (up) c = mix(DS_.deck[0], DS_.neon[1], 0.35);
          else if (dn) c = mix(c, DS_.acc[3], 0.72);
          bg.d[i] = c;
        }
        K.glow(bg, pcx, pcy, prx * 1.05, DS_.neon[1], 3, 0.16);

        // Precompute vivid zipping hover-traffic trails across 4 megacity altitude lanes!
        const traffic = [];
        for (let k = 0; k < 15; k++) {
          const dir = (k & 1) ? 1 : -1;
          const y = 6 + Math.floor(K.hash(k, 1, lseed) * (hy - 8));
          const sp = 16 + K.hash(k, 2, lseed) * 22;
          const x0 = K.hash(k, 3, lseed) * (n + 18);
          const len = 4 + (k % 4);
          const col = (k % 3 === 0) ? DS_.neon[3] : DS_.acc[2];
          traffic.push({ dir, y, sp, x0, len, col });
        }

        const J = LR.range(2.0, 2.6), DUR = 1.05, joff = LR.range(0, J), H = LR.range(8.2, 10.4), drop = LR.range(0, 9);
        const SK_ = SKIN.map(c => mix(c, DS_.sky[1], 0.22));
        const LG_ = pal(['#101526', '#1c243e', '#2c385a']);
        const ROBOC = pal(['#14182a', '#262e48', '#485476', '#8a98bc', '#e8f0ff']);
        let steerFace = f;

        function starts(t) {
          const k = Math.floor((t - joff) / J), list = [];
          for (let q = k - 3; q <= k; q++) { const s = joff + q * J; if (s <= t) list.push(s); }
          for (const tp of taps) if (tp.t <= t && tp.t > t - 8) list.push(tp.t);
          list.sort((a, b) => a - b);
          const keep = [];
          for (const s of list) {
            const isTap = taps.some(tp => Math.abs(tp.t - s) < 1e-4);
            if (!keep.length || s - keep[keep.length - 1] >= (isTap ? 0.22 : DUR)) keep.push(s);
          }
          return keep;
        }

        function cyberSplash(x, y, tau, size, out) {
          const grow = Math.min(1, tau / 0.14), fade = tau > 0.34 ? 1 - (tau - 0.34) / 0.2 : 1;
          if (tau < 0.28) for (let xx = Math.round(x - 6 * size); xx <= Math.round(x + 6 * size); xx++) put(out, xx, y + 1, DS_.acc[2]);
          for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) {
            const th = 0.36 + j * 0.28 + Math.sin(j * 1.8 + drop) * 0.08, len = size * (11 - j * 1.7);
            const bx = x + sd * (2.4 + j * 0.9) * size;
            const tx = bx + sd * Math.sin(th) * len * grow, ty = y - Math.cos(th) * len * grow;
            if (fade > 0) {
              const segs = Math.round(len * grow * fade);
              for (let q = 0; q <= segs; q++) {
                const v = 1 - q / Math.max(1, len * grow);
                put(out, Math.round(tx + (bx - tx) * v), Math.round(ty + (y - ty) * v), q === segs ? WHITE : q > segs * 0.5 ? DS_.acc[2] : DS_.neon[2]);
              }
            }
            if (tau > 0.18) {
              const tt = tau - 0.18, v = 17 * Math.sqrt(size);
              const px = Math.round(tx + sd * Math.sin(th) * v * tt), py = Math.round(ty - Math.cos(th) * v * tt + 0.5 * 50 * tt * tt);
              if (py < y + 1) { put(out, px, py, WHITE); put(out, px, py + 1, j & 1 ? DS_.neon[3] : DS_.acc[2]); }
            }
          }
        }

        return (t, dt = 1 / 12) => {
          for (const tp of g.input.taps()) {
            taps.push({ t, x: tp.x * n, y: tp.y * n, id: ++tapSeq });
            if (taps.length > 10) taps.shift();
          }
          const holding = !!(g.input.down && g.input.inside);
          if (holding) {
            const tx = g.input.x * n, ty = g.input.y * n;
            const targ = clamp(tx - pcx, -12, 12);
            const dxm = (targ - dragOff) * 0.3;
            if (Math.abs(dxm) > 0.3) steerFace = dxm > 0 ? 1 : -1;
            dragOff += dxm;
            windTilt += ((g.input.x - 0.5) * 1.5 - windTilt) * 0.25;
            holdDur += dt;
            wake.push({ t, x: tx, y: clamp(ty, 4, n - 2) });
            if (wake.length > 18) wake.shift();
          } else {
            if (prevDown && holdDur > 0.1) { taps.push({ t, x: pcx + dragOff, y: pcy, id: ++tapSeq }); if (taps.length > 10) taps.shift(); }
            holdDur = 0; dragOff *= 0.95; windTilt *= 0.9;
          }
          prevDown = holding;

          d.set(bg.d);

          // Animated Holographic Cyber-Emblem Billboard (diamond core + sweeping holo-wave + scanline!)
          if (holoBox) {
            const { x: hx0, y: hy0, w: hw, h: hh } = holoBox;
            const cx_ = hx0 + (hw >> 1), cy_ = hy0 + (hh >> 1);
            const pulse = Math.sin(t * 4.5) > 0 ? 1 : 0;
            // Glowing futuristic diamond emblem + chevron wings
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              const md = Math.abs(ox) + Math.abs(oy);
              if (md === 2) put(g, cx_ + ox, cy_ + oy, DS_.acc[3]);
              else if (md === 0) put(g, cx_, cy_, WHITE);
              else if (md === 1 && pulse) put(g, cx_ + ox, cy_ + oy, DS_.neon[3]);
            }
            for (const sd of [-1, 1]) {
              put(g, cx_ + sd * 4, cy_ - 1, DS_.neon[3]); put(g, cx_ + sd * 5, cy_, WHITE); put(g, cx_ + sd * 4, cy_ + 1, DS_.neon[3]);
            }
            // Sweeping translucent holo-scanline
            const scanY = hy0 + (Math.floor(t * 9) % hh);
            for (let x = hx0; x < hx0 + hw; x++) d[scanY * n + x] = addL(d[scanY * n + x], DS_.acc[2], 0.42);
          }

          // Blinking megastructure spire beacons & rooftop helipad corner strobes
          for (let k = 0; k < beacons.length; k++) {
            const [bx, by, col] = beacons[k];
            if (Math.sin(t * 4.2 + k * 2.1) > 0.15) {
              put(g, bx, by, WHITE);
              put(g, bx - 1, by, col); put(g, bx + 1, by, col); put(g, bx, by - 1, col);
            }
          }
          const padBlink = Math.sin(t * 5.2) > 0;
          for (let k = 0; k < deckPads.length; k++) {
            const [px, py] = deckPads[k];
            put(g, px, py, ((k & 1) === (padBlink ? 1 : 0)) ? WHITE : DS_.neon[2]);
          }

          // Vivid zipping hover-traffic light trails streaking between megastructures!
          for (let k = 0; k < traffic.length; k++) {
            const tr_ = traffic[k], span = n + 20;
            const raw = ((tr_.x0 + tr_.dir * t * tr_.sp) % span + span) % span - 10;
            const hx_ = Math.round(raw);
            for (let q = 0; q <= tr_.len; q++) {
              const px = hx_ - tr_.dir * q;
              if (px >= 0 && px < n) {
                const i = tr_.y * n + px;
                d[i] = q === 0 ? WHITE : mix(d[i], tr_.col, Math.max(0.24, 0.96 - q * 0.15));
              }
            }
          }

          const ss = starts(t), last = ss.length ? ss[ss.length - 1] : -99, u = (t - last) / DUR;
          const isSuper = taps.some(tp => Math.abs(tp.t - last) < 1e-4);
          const cxp = Math.round(clamp(pcx + dragOff + Math.sin(t * 0.7) * 0.5, 9, n - 10));

          // Neon rain-sheen ripple rings & impact wave
          let impactWave = 0;
          for (const s0 of ss) {
            const tl = s0 + 0.62 * DUR, age = t - tl; if (age < 0 || age > 2.1) continue;
            if (age < 0.45) impactWave = Math.max(impactWave, Math.sin(age / 0.45 * Math.PI));
            for (let r = 0; r < 2; r++) {
              const a = age - r * 0.34; if (a < 0) continue;
              const rx = 4 + a * 12, ry = rx * 0.28;
              pudRing(d, n, isPud, cxp, pcy, rx, ry, r === 0 ? DS_.acc[3] : DS_.neon[3], Math.max(0, 0.92 - a * 0.4), false);
            }
          }
          for (let k = 0; k < 7; k++) {
            const slot = Math.floor(t * 2.8 + k * 0.41), a = t * 2.8 + k * 0.41 - slot;
            const idx = pudCells[Math.floor(K.hash(slot, k, lseed) * pudCells.length)];
            if (idx !== undefined) {
              const x = idx % n, y = (idx / n) | 0, w = a < 0.5 ? 1 : 2;
              for (const ox of [-w, w]) if (x + ox >= 0 && x + ox < n && isPud[y * n + x + ox]) d[y * n + x + ox] = mix(d[y * n + x + ox], DS_.acc[3], 0.65 - a * 0.5);
            }
          }
          for (const tp of taps) {
            const age = t - tp.t; if (age < 0 || age > 1.3) continue;
            if (tp.y < hy + 2) {
              const dir = tp.x < n / 2 ? 1 : -1;
              const hx_ = Math.round(tp.x + dir * age * 68);
              for (let q = 0; q < 10; q++) {
                const px = hx_ - dir * q, py = Math.round(tp.y);
                if (px >= 0 && px < n && py >= 1 && py < hy) {
                  d[py * n + px] = q === 0 ? WHITE : mix(d[py * n + px], q < 4 ? DS_.acc[2] : DS_.neon[2], 0.92 - q * 0.08);
                  if (py + 1 < hy && q < 6) d[(py + 1) * n + px] = mix(d[(py + 1) * n + px], DS_.neon[3], 0.6 - q * 0.09);
                }
              }
            } else {
              pudRing(d, n, isPud, tp.x, tp.y, 2 + age * 14, (2 + age * 14) * 0.3, WHITE, Math.max(0, 0.95 - age * 0.72), false);
            }
          }
          for (const wk of wake) {
            const age = t - wk.t; if (age > 0.8) continue;
            const px = Math.round(wk.x), py = Math.round(wk.y);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], age < 0.2 ? WHITE : DS_.acc[2], 0.88 - age);
            if (wk.y > hy + 2) pudRing(d, n, isPud, wk.x, wk.y, 1.5 + age * 9, (1.5 + age * 9) * 0.3, DS_.neon[3], Math.max(0, 0.78 - age * 0.9), false);
          }

          let lift = 0, crouch = 0, arms = 0;
          const jumpH = isSuper ? H * 1.24 : H;
          if (u >= 0 && u < 1) {
            if (u < 0.14) crouch = u / 0.14;
            else if (u < 0.62) { const v = (u - 0.14) / 0.48; lift = jumpH * Math.sin(Math.PI * v); arms = 1; crouch = v < 0.15 ? 0.45 : 0; }
            else if (u < 0.86) crouch = 1 - (u - 0.62) / 0.24;
          } else if (holding) { lift = Math.abs(Math.sin(t * 14)) * 2.5; arms = 0.75; }
          const yb = pcy + 1 - Math.round(lift);
          CL.d.fill(0); DL.d.fill(0); SPL.d.fill(0);
          drawChild(CL, cxp, yb, crouch, arms, steerFace, DS_.coat, DS_.boot, SK_, LG_, ink, DS_.neon[3], ink, { cyber: { trim: DS_.acc[2], visor: DS_.neon[3] } });

          // Futuristic Partner: Robo-Hound / Holo-Drone / Synth-Cat
          const dx = Math.round(clamp(cxp - steerFace * 13, 6, n - 7));
          const du = (t - last - 0.26) / 0.74;
          let dl = 0; if (du >= 0 && du < 1) dl = (isSuper ? 6.5 : 5) * Math.sin(Math.PI * du);
          if (partK === 'Holo-Drone') {
            const dy = Math.round(pcy - 12 - Math.sin(t * 4) * 1.6 - dl * 0.7 - impactWave * 2);
            for (let q = 1; q <= 5; q++) {
              const sy = dy + 2 + q;
              if (sy < n) for (let ox = -q; ox <= q; ox += 2) {
                const sx = dx + ox;
                if (sx >= 0 && sx < n) d[sy * n + sx] = addL(d[sy * n + sx], DS_.acc[2], 0.26 - q * 0.04);
              }
            }
            K.ell(DL, dx, dy, 2.7, 2.3, (x, y, nx, ny) => ny < -0.35 ? ROBOC[4] : nx < -0.2 ? ROBOC[3] : ROBOC[1]);
            put(DL, dx + steerFace, dy, impactWave > 0.2 ? WHITE : DS_.neon[3]);
            put(DL, dx + steerFace * 2, dy, DS_.acc[2]);
            put(DL, dx, dy - 3, DS_.acc[2]);
            put(DL, dx, dy + 3, (Math.floor(t * 14) & 1) ? WHITE : DS_.acc[2]);
          } else if (partK === 'Synth-Cat') {
            const catX = steerFace > 0 ? 4 : n - 14, startled = impactWave > 0.15 ? 1 : 0;
            const catY = pcy - 7 - (startled ? 2 : 0);
            const catMap = { i: ink, H: ROBOC[1], B: ROBOC[1], b: ROBOC[0], w: DS_.acc[2], l: ROBOC[2], t: DS_.neon[2], e: DS_.neon[3], n: WHITE };
            K.blit(DL, CAT_SPR[startled], catX, catY, catMap, steerFace < 0);
          } else {
            const air = du > 0.05 && du < 0.95 ? 1 : 0, wag = Math.floor(t * 7) & 1;
            const DS = DOGSPR[air][wag];
            const dmap = { i: ink, B: ROBOC[2], L: ROBOC[3], b: ROBOC[1], H: ROBOC[2], e: DS_.acc[2], n: WHITE, l: ROBOC[3], T: DS_.neon[3], t: DS_.neon[2] };
            K.blit(DL, DS, Math.round(dx - DS.w / 2), Math.round(pcy + 2 - DS.h + 1 - dl), dmap, steerFace < 0);
          }

          for (const Lr of [CL, DL]) {
            const s = Lr.d;
            for (let i = n; i < n * (n - 1); i++) {
              if (!s[i]) continue;
              if (!s[i - 1]) s[i] = addL(s[i], DS_.neon[2], 0.36);
              else if (!s[i + 1]) s[i] = addL(s[i], DS_.acc[2], 0.34);
            }
          }
          const wob = t * 9;
          for (const [Lr, gy0] of [[CL, pcy + 1], [DL, pcy + 2]]) {
            const s = Lr.d;
            for (let y = Math.max(0, gy0 - 24); y <= gy0; y++) for (let x = 0; x < n; x++) {
              const c = s[y * n + x]; if (!c) continue;
              const my = 2 * gy0 - y + 1, mx = x + Math.round(Math.sin(my * 1.3 + wob) * 0.6);
              if (my < n && mx >= 0 && mx < n && isPud[my * n + mx]) d[my * n + mx] = mix(d[my * n + mx], c, 0.44);
            }
          }
          K.commit(g, DL, ink);
          K.commit(g, CL, ink);

          for (const s0 of ss) {
            const tl = s0 + 0.62 * DUR, tau = t - tl;
            const sup = taps.some(tp => Math.abs(tp.t - s0) < 1e-4);
            if (tau >= 0 && tau < 0.72) cyberSplash(cxp, pcy + 1, tau, sup ? 1.24 : 1.0, SPL);
            const taud = t - (s0 + 0.26 + 0.92 * 0.74);
            if (partK === 'Robo-Hound' && taud >= 0 && taud < 0.6) cyberSplash(dx, pcy + 2, taud, 0.58, SPL);
          }
          for (const tp of taps) {
            const age = t - tp.t;
            if (age >= 0 && age < 0.5 && tp.y > hy + 2) cyberSplash(Math.round(tp.x), Math.round(tp.y), age, 0.65, SPL);
          }
          if (holding) {
            const stepT = (t * 4) % 1;
            if (stepT < 0.45) cyberSplash(cxp, pcy + 1, stepT, 0.48, SPL);
          }
          K.commit(g, SPL, 0);

          const sl = 0.24 + windTilt * 0.45;
          for (let k = 0; k < 28; k++) {
            const sp = 32 + K.hash(k, 4, lseed) * 14;
            const y0 = (K.hash(k, 5, lseed) * 62 + t * sp) % 62 - 6;
            const x0 = K.hash(k, 6, lseed) * (n + 12) - 4;
            const rcol = (k % 3 === 0) ? DS_.neon[3] : DS_.acc[2];
            for (let q = 0; q < 4; q++) {
              const px = Math.round(x0 - (y0 - q) * sl), py = Math.round(y0 - q);
              if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], rcol, 0.52 - q * 0.11);
            }
          }
        };
      }

      // =========================================================================
      // LEGENDARY 3: CIRCUIT SURGE (Tron-like Neon Circuit Conduit)
      // =========================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R, lseed = LR.int(1, 999);
        const routeK = wpick(LR, [['PCB Traces', 50], ['Laser Grid', 50]]);
        const archK = wpick(LR, [['Core Monolith', 34], ['Silicon Canyon', 33], ['Data Gateway', 33]]);
        const busK = wpick(LR, [['Cyan Overclock', 34], ['Solar Amber', 33], ['Pulse Magenta', 33]]);
        const unitK = wpick(LR, [['Bit-Hound', 50], ['Poly-Bit', 50]]);
        T(g, 'Bus', busK); T(g, 'Architecture', archK); T(g, 'Routing', routeK); T(g, 'Unit', unitK);

        const BUSES = {
          'Cyan Overclock': {
            v: pal(['#050816', '#090f24', '#0f1936', '#18274c']),
            p: pal(['#093b5c', '#1082b4', '#28dcff', '#9af4ff', '#ebffff']),
            a: pal(['#682c0a', '#c86014', '#ff9e24', '#ffdf7c', '#fff8d4']),
            suit: pal(['#080d20', '#111b3a', '#1d2d58', '#28dcff', '#ebffff']),
            boot: pal(['#0b142c', '#162850', '#28dcff', '#ebffff']),
          },
          'Solar Amber': {
            v: pal(['#080714', '#110e24', '#1c1736', '#2a224a']),
            p: pal(['#682e0a', '#c66614', '#ffaa28', '#ffe27a', '#fff9d6']),
            a: pal(['#0a4464', '#1896c8', '#42e8ff', '#b4f8ff', '#eeffff']),
            suit: pal(['#0c0a1c', '#181430', '#282048', '#ffaa28', '#fff9d6']),
            boot: pal(['#140e24', '#2a1c3a', '#ffaa28', '#fff9d6']),
          },
          'Pulse Magenta': {
            v: pal(['#080516', '#110a28', '#1c123e', '#2a1b56']),
            p: pal(['#621048', '#be2084', '#ff42b8', '#ffa2de', '#ffebf8']),
            a: pal(['#0a4860', '#189ec0', '#3eeeff', '#b4fbff', '#ecffff']),
            suit: pal(['#0c0820', '#181038', '#281a54', '#ff42b8', '#ffebf8']),
            boot: pal(['#160a2c', '#2c144e', '#ff42b8', '#ffebf8']),
          },
        };
        const TR = BUSES[busK];
        const f = LR.bool() ? 1 : -1;
        const pcx = LR.int(23, 27), pcy = LR.int(40, 41), prx = LR.range(16, 18.5), hy = 24, vpX = LR.int(23, 27);

        // ---- 1. Pitch-dark matte obsidian-indigo silicon substrate + horizon bloom
        grad(bg, 0, hy + 1, TR.v.slice(0, 3));
        for (let y = hy + 1; y < n; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = ((x + y) & 3) === 0 ? TR.v[1] : TR.v[0];
        }
        K.glow(bg, vpX, hy, 22, TR.p[1], 5, 0.32);

        // ---- 2. Routing: Authentic Luminous PCB Traces OR Tron Perspective Laser Grid
        const traces = [], vias = [];
        const addTrace = (pts, col, withVia) => {
          const cells = [];
          for (let s = 0; s < pts.length - 1; s++) {
            let [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
            const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
            for (let q = 0; q <= steps; q++) {
              const px = Math.round(x0 + (x1 - x0) * (steps ? q / steps : 0));
              const py = Math.round(y0 + (y1 - y0) * (steps ? q / steps : 0));
              if (px >= 0 && px < n && py >= 0 && py < n) {
                if (!cells.length || cells[cells.length - 1][0] !== px || cells[cells.length - 1][1] !== py) cells.push([px, py]);
                bg.d[py * n + px] = col;
              }
            }
          }
          if (withVia && pts.length) {
            const [vx_, vy_] = pts[pts.length - 1];
            for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(bg, vx_ + ox, vy_ + oy, TR.p[3]);
            put(bg, vx_, vy_, TR.v[0]);
            vias.push([vx_, vy_]);
          }
          if (cells.length > 3) traces.push(cells);
        };

        if (routeK === 'Laser Grid') {
          // Calmer deep Tron 3D perspective floor grid so conduit puddle, data packets & child POP!
          for (let gx = -28; gx <= n + 28; gx += 9) line(bg, vpX, hy, gx, n - 1, TR.p[0]);
          for (const gy of [hy + 2, hy + 5, hy + 9, hy + 14, hy + 20]) {
            const col = gy >= hy + 14 ? TR.p[1] : TR.p[0];
            for (let x = 0; x < n; x++) bg.d[gy * n + x] = col;
          }
          for (let gx = -16; gx <= n + 16; gx += 12) line(bg, vpX, hy - 14, gx, 0, TR.v[2]);
          for (const gy of [2, 5]) for (let x = 0; x < n; x++) if ((x & 1) === 0) bg.d[gy * n + x] = TR.v[2];
          addTrace([[pcx - 10, pcy - 2], [10, hy + 9], [2, hy + 5]], TR.p[1], true);
          addTrace([[pcx + 10, pcy - 2], [n - 11, hy + 9], [n - 3, hy + 5]], TR.p[1], true);
          addTrace([[pcx - 14, pcy + 2], [4, n - 3]], TR.p[1], true);
          addTrace([[pcx + 14, pcy + 2], [n - 5, n - 3]], TR.p[1], true);
          addTrace([[2, hy], [n - 3, hy]], TR.p[2], false);
          addTrace([[4, hy + 9], [n - 5, hy + 9]], TR.p[1], false);
        } else {
          // Authentic Matte-Silicon PCB Motherboard Traces (45-deg & 90-deg luminous buses + glowing solder vias!)
          addTrace([[pcx - 12, pcy - 3], [10, pcy - 3], [6, hy + 7], [6, 11]], TR.p[1], true);
          addTrace([[pcx - 15, pcy], [5, pcy], [2, pcy - 3], [2, hy + 4]], TR.p[1], true);
          addTrace([[pcx - 10, pcy + 4], [8, pcy + 4], [4, n - 2]], TR.p[1], true);
          addTrace([[pcx + 12, pcy - 3], [n - 11, pcy - 3], [n - 7, hy + 7], [n - 7, 11]], TR.p[1], true);
          addTrace([[pcx + 15, pcy], [n - 6, pcy], [n - 3, pcy - 3], [n - 3, hy + 4]], TR.p[1], true);
          addTrace([[pcx + 10, pcy + 4], [n - 9, pcy + 4], [n - 5, n - 2]], TR.p[1], true);
          addTrace([[pcx - 5, pcy - 4], [pcx - 5, hy + 3], [14, hy + 3], [10, hy - 1], [10, 6]], TR.p[1], true);
          addTrace([[pcx + 5, pcy - 4], [pcx + 5, hy + 3], [n - 15, hy + 3], [n - 11, hy - 1], [n - 11, 6]], TR.p[1], true);
          addTrace([[1, 7], [8, 7], [12, 11], [12, hy]], TR.p[0], true);
          addTrace([[n - 2, 7], [n - 9, 7], [n - 13, 11], [n - 13, hy]], TR.p[0], true);
        }

        // ---- 3. Hero Tron Architecture rising on the horizon
        for (let x = 0; x < n; x++) bg.d[hy * n + x] = TR.p[2];
        if (archK === 'Core Monolith') {
          const mx = vpX, topY = 4, mw = 10;
          for (let y = topY; y < hy; y++) {
            const hw = Math.round(mw * 0.5 + (y < topY + 4 ? (y - topY) - 4 : 0));
            for (let x = mx - hw; x <= mx + hw; x++) {
              const e = Math.abs(x - mx);
              bg.d[y * n + x] = e === hw ? TR.p[3] : e === 0 ? TR.a[2] : (e === 2 && y > topY + 3) ? TR.p[2] : TR.v[1];
            }
          }
          for (let x = mx - 9; x <= mx + 9; x++) {
            if (Math.abs(x - mx) > 5 || (x & 1) === 0) put(bg, x, topY + 5, TR.p[3]);
          }
          put(bg, mx, topY - 1, WHITE); put(bg, mx, topY, TR.a[3]);
          for (const px of [mx - 15, mx + 15]) {
            for (let y = hy - 8; y < hy; y++) { put(bg, px, y, TR.p[2]); put(bg, px + (px < mx ? -1 : 1), y, TR.v[2]); }
            put(bg, px, hy - 9, TR.a[2]);
          }
        } else if (archK === 'Silicon Canyon') {
          for (let y = 3; y < hy; y++) {
            const stepL = Math.max(4, 15 - Math.floor((y - 3) * 0.45));
            const stepR = n - 1 - stepL;
            for (let x = 0; x < stepL; x++) bg.d[y * n + x] = x === stepL - 1 ? TR.p[3] : (y % 4 === 0 && x < stepL - 2) ? TR.p[1] : TR.v[1];
            for (let x = stepR + 1; x < n; x++) bg.d[y * n + x] = x === stepR + 1 ? TR.p[3] : (y % 4 === 0 && x > stepR + 2) ? TR.p[1] : TR.v[1];
          }
          K.ell(bg, vpX, hy - 4, 7.5, 6.5, (x, y, nx, ny) => {
            if (y >= hy) return 0;
            if ((y & 1) === 1 && y > hy - 6) return TR.v[1];
            return ny < -0.25 ? TR.a[3] : TR.a[2];
          });
        } else {
          for (let k = 0; k <= 36; k++) {
            const a = Math.PI + k * Math.PI / 36;
            const ox = Math.round(vpX + Math.cos(a) * 16), oy = Math.round(hy + Math.sin(a) * 15);
            const ix = Math.round(vpX + Math.cos(a) * 12.5), iy = Math.round(hy + Math.sin(a) * 11.5);
            if (oy >= 1 && oy < hy) put(bg, ox, oy, TR.p[3]);
            if (iy >= 1 && iy < hy) put(bg, ix, iy, TR.p[2]);
            if (k % 6 === 0 && oy >= 1 && iy < hy) line(bg, ox, oy, ix, iy, TR.a[2]);
          }
          for (const [dx0, dy0] of [[6, 9], [n - 7, 9]]) {
            put(bg, dx0, dy0 - 2, TR.a[3]); put(bg, dx0, dy0 + 2, TR.a[3]);
            put(bg, dx0 - 2, dy0, TR.a[3]); put(bg, dx0 + 2, dy0, TR.a[3]);
            put(bg, dx0, dy0, WHITE);
          }
        }

        // ---- 4. Recessed Hard-Light Conduit Puddle Basin with dark obsidian silicon moat for razor contrast!
        const rxA = prx, ryA = 4.6;
        for (let y = hy + 3; y < n - 1; y++) for (let x = 2; x < n - 2; x++) {
          const nx = Math.abs(x - pcx) / rxA, ny = Math.abs(y - pcy) / ryA;
          if (nx <= 1 && ny <= 1 && (nx + ny) <= 1.48) isPud[y * n + x] = 1;
        }
        // Dark matte-silicon isolation bezel right outside the conduit rim so it pops sharply off any grid!
        for (let y = hy + 2; y < n; y++) for (let x = 1; x < n - 1; x++) {
          const i = y * n + x;
          if (!isPud[i] && ((y > 0 && isPud[i - n]) || (y < n - 1 && isPud[i + n]) || (x > 0 && isPud[i - 1]) || (x < n - 1 && isPud[i + 1]))) {
            bg.d[i] = TR.v[0];
          }
        }
        const pudCells = [];
        for (let y = hy + 3; y < n - 1; y++) for (let x = 2; x < n - 2; x++) {
          const i = y * n + x; if (!isPud[i]) continue;
          pudCells.push(i);
          const edge = !isPud[i - n] || !isPud[i + n] || !isPud[i - 1] || !isPud[i + 1];
          const innerEdge = !isPud[i - 2 * n] || !isPud[i + 2 * n];
          if (edge) bg.d[i] = TR.p[3];
          else if (innerEdge && ((x % 4) === 0)) bg.d[i] = TR.a[2];
          else if ((x % 5 === 0) || (y % 3 === 0)) bg.d[i] = TR.p[0];
          else bg.d[i] = TR.v[0];
        }
        K.glow(bg, pcx, pcy, prx * 1.1, TR.p[1], 4, 0.2);

        const J = LR.range(2.0, 2.55), DUR = 1.05, joff = LR.range(0, J), H = LR.range(8.2, 10.4), drop = LR.range(0, 9);
        const SK_ = [TR.v[1], TR.v[2], TR.p[2]];
        const LG_ = [TR.v[0], TR.v[1], TR.v[2]];
        let steerFace = f;

        function starts(t) {
          const k = Math.floor((t - joff) / J), list = [];
          for (let q = k - 3; q <= k; q++) { const s = joff + q * J; if (s <= t) list.push(s); }
          for (const tp of taps) if (tp.t <= t && tp.t > t - 8) list.push(tp.t);
          list.sort((a, b) => a - b);
          const keep = [];
          for (const s of list) {
            const isTap = taps.some(tp => Math.abs(tp.t - s) < 1e-4);
            if (!keep.length || s - keep[keep.length - 1] >= (isTap ? 0.22 : DUR)) keep.push(s);
          }
          return keep;
        }

        function circuitSplash(x, y, tau, size, out) {
          const grow = Math.min(1, tau / 0.13), fade = tau > 0.34 ? 1 - (tau - 0.34) / 0.2 : 1;
          if (fade <= 0) return;
          if (tau < 0.24) for (let xx = Math.round(x - 7 * size); xx <= Math.round(x + 7 * size); xx++) put(out, xx, y + 1, TR.p[4]);
          for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) {
            const th = 0.32 + j * 0.3 + Math.sin(j * 1.7 + drop) * 0.06, len = size * (11.5 - j * 1.7) * grow;
            const bx = Math.round(x + sd * (2.4 + j * 0.9) * size);
            const mx = Math.round(bx + sd * Math.sin(th) * len * 0.55), my = Math.round(y - Math.cos(th) * len * 0.55);
            const tx = Math.round(bx + sd * Math.sin(th) * len), ty = Math.round(y - Math.cos(th) * len);
            line(out, bx, y, mx, my, j & 1 ? TR.p[2] : TR.a[2]);
            line(out, mx, my, tx, ty, j & 1 ? TR.p[3] : TR.a[3]);
            put(out, tx, ty, WHITE);
            if (tau > 0.16) {
              const tt = tau - 0.16, v = 18 * Math.sqrt(size);
              const px = Math.round(tx + sd * Math.sin(th) * v * tt), py = Math.round(ty - Math.cos(th) * v * tt + 0.5 * 48 * tt * tt);
              if (py < y + 1) {
                put(out, px, py, WHITE);
                put(out, px + sd, py, j & 1 ? TR.p[3] : TR.a[2]);
              }
            }
          }
        }

        return (t, dt = 1 / 12) => {
          for (const tp of g.input.taps()) {
            taps.push({ t, x: tp.x * n, y: tp.y * n, id: ++tapSeq });
            if (taps.length > 10) taps.shift();
          }
          const holding = !!(g.input.down && g.input.inside);
          if (holding) {
            const tx = g.input.x * n, ty = g.input.y * n;
            const targ = clamp(tx - pcx, -12, 12);
            const dxm = (targ - dragOff) * 0.3;
            if (Math.abs(dxm) > 0.3) steerFace = dxm > 0 ? 1 : -1;
            dragOff += dxm;
            windTilt += ((g.input.x - 0.5) * 1.4 - windTilt) * 0.25;
            holdDur += dt;
            wake.push({ t, x: tx, y: clamp(ty, 4, n - 2) });
            if (wake.length > 18) wake.shift();
          } else {
            if (prevDown && holdDur > 0.1) { taps.push({ t, x: pcx + dragOff, y: pcy, id: ++tapSeq }); if (taps.length > 10) taps.shift(); }
            holdDur = 0; dragOff *= 0.95; windTilt *= 0.9;
          }
          prevDown = holding;

          d.set(bg.d);

          const ss = starts(t), last = ss.length ? ss[ss.length - 1] : -99, u = (t - last) / DUR;
          const isSuper = taps.some(tp => Math.abs(tp.t - last) < 1e-4);
          const cxp = Math.round(clamp(pcx + dragOff + Math.sin(t * 0.7) * 0.5, 9, n - 10));

          let impactWave = 0;
          for (const s0 of ss) {
            const tl = s0 + 0.62 * DUR, age = t - tl;
            if (age >= 0 && age < 0.55) impactWave = Math.max(impactWave, Math.sin(age / 0.55 * Math.PI));
          }

          // Pulsing horizontal energy scan-wave sweeping across recessed conduit pool
          const scanX = Math.round(pcx - prx + ((t * 24) % (prx * 2 + 4)));
          for (let y = pcy - 5; y <= pcy + 5; y++) {
            if (y >= 0 && y < n && scanX >= 0 && scanX < n && isPud[y * n + scanX]) {
              d[y * n + scanX] = addL(d[y * n + scanX], TR.p[2], 0.45);
            }
          }

          // Pulsing solder pad vias + dual staggered zipping data packets along every PCB trace!
          for (let k = 0; k < vias.length; k++) {
            const [vx_, vy_] = vias[k];
            if (Math.sin(t * 5 + k * 1.3) > 0.35 || impactWave > 0.25) put(g, vx_, vy_, TR.a[3]);
          }
          for (let k = 0; k < traces.length; k++) {
            const cells = traces[k], len = cells.length, cycle = len + 6;
            const speed = 15 + (k % 3) * 5;
            for (let pIdx = 0; pIdx < 2; pIdx++) {
              const head = Math.floor((t * speed + k * 7 + pIdx * (cycle * 0.5)) % cycle);
              const pCol = ((k + pIdx) % 2 === 0) ? TR.a[2] : TR.p[3];
              for (let q = 0; q < 4; q++) {
                const idx = head - q;
                if (idx >= 0 && idx < len) {
                  const [px, py] = cells[idx];
                  d[py * n + px] = q === 0 ? WHITE : q === 1 ? pCol : TR.p[2];
                }
              }
            }
            if (impactWave > 0.05) {
              const sIdx = Math.min(len - 1, Math.floor((1 - impactWave * 0.45) * len * 0.85));
              for (let q = 0; q < 3; q++) {
                const ii = sIdx - q;
                if (ii >= 0 && ii < len) {
                  const [px, py] = cells[ii];
                  d[py * n + px] = q === 0 ? WHITE : TR.a[3];
                }
              }
            }
          }

          for (const s0 of ss) {
            const tl = s0 + 0.62 * DUR, age = t - tl; if (age < 0 || age > 2.0) continue;
            for (let r = 0; r < 2; r++) {
              const a = age - r * 0.34; if (a < 0) continue;
              pudRing(d, n, isPud, cxp, pcy, 4 + a * 12, (4 + a * 12) * 0.28, r === 0 ? TR.a[3] : TR.p[3], Math.max(0, 0.95 - a * 0.44), r === 1);
            }
          }

          for (const tp of taps) {
            const age = t - tp.t; if (age < 0 || age > 1.3) continue;
            const rx = Math.round(tp.x), ry = Math.round(tp.y);
            pudRing(d, n, null, rx, ry, 2 + age * 12, 2 + age * 12, TR.a[2], Math.max(0, 0.92 - age * 0.68), false);
            const dist = Math.round(age * 28);
            for (const [dx_, dy_] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              for (let q = 0; q < 3; q++) {
                const px = rx + dx_ * (dist - q), py = ry + dy_ * (dist - q);
                if (px >= 1 && px < n - 1 && py >= 1 && py < n - 1) d[py * n + px] = q === 0 ? WHITE : TR.p[3];
              }
            }
          }
          for (let k = 0; k < wake.length; k++) {
            const wk = wake[k], age = t - wk.t; if (age > 0.85) continue;
            const px = Math.round(wk.x), py = Math.round(wk.y);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = age < 0.2 ? WHITE : TR.a[2];
            if (k > 0 && t - wake[k - 1].t < 0.85) {
              line(g, Math.round(wake[k - 1].x), Math.round(wake[k - 1].y), px, py, age < 0.35 ? TR.a[2] : TR.p[2]);
            }
          }

          let lift = 0, crouch = 0, arms = 0;
          const jumpH = isSuper ? H * 1.25 : H;
          if (u >= 0 && u < 1) {
            if (u < 0.14) crouch = u / 0.14;
            else if (u < 0.62) { const v = (u - 0.14) / 0.48; lift = jumpH * Math.sin(Math.PI * v); arms = 1; crouch = v < 0.15 ? 0.45 : 0; }
            else if (u < 0.86) crouch = 1 - (u - 0.62) / 0.24;
          } else if (holding) { lift = Math.abs(Math.sin(t * 14)) * 2.5; arms = 0.75; }
          const yb = pcy + 1 - Math.round(lift);
          CL.d.fill(0); DL.d.fill(0); SPL.d.fill(0);
          drawChild(CL, cxp, yb, crouch, arms, steerFace, TR.suit, TR.boot, SK_, LG_, TR.p[2], TR.a[2], TR.v[0], { tron: { glow: TR.p[3], acc: TR.a[2] } });

          const dx = Math.round(clamp(cxp - steerFace * 13, 6, n - 7));
          const du = (t - last - 0.26) / 0.74;
          let dl = 0; if (du >= 0 && du < 1) dl = (isSuper ? 7 : 5.5) * Math.sin(Math.PI * du);
          if (unitK === 'Poly-Bit') {
            const by = Math.round(pcy - 11 - Math.sin(t * 4.2) * 2.0 - dl * 0.75);
            const active = impactWave > 0.1 || lift > 2.5;
            const r = active ? 4 : 3;
            for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
              const md = Math.abs(ox) + Math.abs(oy);
              if (md <= r) put(DL, dx + ox, by + oy, md === r ? (active ? TR.a[3] : TR.p[3]) : md === 0 ? WHITE : (active ? TR.a[2] : TR.v[2]));
            }
            if (active) {
              for (const [sx, sy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) put(DL, dx + sx, by + sy, WHITE);
            }
          } else {
            const air = du > 0.05 && du < 0.95 ? 1 : 0, wag = Math.floor(t * 7) & 1;
            const DS = DOGSPR[air][wag];
            const dmap = { i: TR.p[2], B: TR.v[1], L: TR.p[3], b: TR.v[0], H: TR.v[1], e: TR.a[2], n: WHITE, l: TR.v[2], T: TR.a[2], t: TR.a[3] };
            K.blit(DL, DS, Math.round(dx - DS.w / 2), Math.round(pcy + 2 - DS.h + 1 - dl), dmap, steerFace < 0);
          }

          for (const [Lr, gy0] of [[CL, pcy + 1], [DL, pcy + 2]]) {
            const s = Lr.d;
            for (let y = Math.max(0, gy0 - 24); y <= gy0; y++) for (let x = 2; x < n - 2; x++) {
              const c = s[y * n + x]; if (!c) continue;
              const my = 2 * gy0 - y + 1;
              if (my < n - 1 && isPud[my * n + x] && ((my & 1) === 0)) d[my * n + x] = mix(d[my * n + x], c, 0.48);
            }
          }
          K.commit(g, DL, unitK === 'Poly-Bit' ? 0 : TR.p[2]);
          K.commit(g, CL, TR.p[2]);

          for (const s0 of ss) {
            const tl = s0 + 0.62 * DUR, tau = t - tl;
            const sup = taps.some(tp => Math.abs(tp.t - s0) < 1e-4);
            if (tau >= 0 && tau < 0.68) circuitSplash(cxp, pcy + 1, tau, sup ? 1.24 : 1.0, SPL);
            const taud = t - (s0 + 0.26 + 0.92 * 0.74);
            if (unitK === 'Bit-Hound' && taud >= 0 && taud < 0.58) circuitSplash(dx, pcy + 2, taud, 0.58, SPL);
          }
          for (const tp of taps) {
            const age = t - tp.t;
            if (age >= 0 && age < 0.5 && tp.y > hy + 3) circuitSplash(Math.round(tp.x), Math.round(tp.y), age, 0.65, SPL);
          }
          K.commit(g, SPL, 0);

          const sl = 0.14 + windTilt * 0.45;
          for (let k = 0; k < 22; k++) {
            const sp = 28 + K.hash(k, 4, lseed) * 14;
            const y0 = (K.hash(k, 5, lseed) * 58 + t * sp) % 58 - 4;
            const x0 = K.hash(k, 6, lseed) * (n + 8) - 2;
            const rcol = (k % 4 === 0) ? TR.a[2] : TR.p[2];
            for (let q = 0; q < 3; q++) {
              const px = Math.round(x0 - (y0 - q) * sl), py = Math.round(y0 - q);
              if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], q === 0 ? WHITE : rcol, 0.56 - q * 0.16);
            }
          }
        };
      }

      // =========================================================================
      // STANDARD EDITION (5 Weathers × 5 Places × 6 Outfits × 6 Companions × 4 Props)
      // =========================================================================
      const tr = g.alt || R;
      const wchoose = (home, opts) => { const v = wpick(tr, opts); return g.home ? home : v; };
      const lightK = wchoose('Grey Day', [['Grey Day', 34], ['Sunshower', 26], ['Dusk Lamp', 20], ['Autumn Gust', 14], ['Double Rainbow', 6]]);
      const placeK = wchoose('Country Lane', [['Country Lane', 32], ['Cottage Street', 24], ['Park Path', 20], ['Harbour Pier', 16], ['Stone Bridge', 8]]);
      const outfitK = wchoose('Yellow & Red', [['Yellow & Red', 36], ['Yellow & Blue', 18], ['Coral & Gold', 16], ['Sky & Pink', 13], ['Plum & Gold', 11], ['Froggy Cape', 6]]);
      const compK = wchoose('Terrier', [['Terrier', 32], ['Collie', 22], ['Spotty Pup', 18], ['Ducklings', 14], ['Dry Cat', 8], ['Puddle Frogs', 6]]);
      const propK = wchoose('Clear', [['Clear', 54], ['Paper Boat', 20], ['Fallen Leaves', 16], ['Rubber Duck', 10]]);
      const rf = rareOf(g, 'Puddle Jumping', 'Paper Umbrella', 'Golden Duck');
      T(g, 'Weather', lightK); T(g, 'Place', placeK); T(g, 'Outfit', outfitK); T(g, 'Companion', compK); T(g, 'Puddle', propK);
      T(g, 'Rare Find', rf.label);

      const LT = PJ_LIGHT[lightK], ink = LT.ink, OF = PJ_OUTFITS[outfitK];
      const dimC = c => LT.dim ? mix(c, LT.amb, LT.dim) : c;
      const CT = OF.coat.map(dimC), BT = OF.boot.map(dimC), SK = SKIN.map(dimC), LG = LEGS.map(dimC);
      const isDog = compK === 'Terrier' || compK === 'Collie' || compK === 'Spotty Pup';
      const DG = isDog ? DOGS[compK] : null, DC = DG ? DG.c.map(dimC) : null;
      const vx = g.home ? 26 : R.int(18, 32), hy = placeK === 'Park Path' || placeK === 'Harbour Pier' ? 22 : 20;
      const f = g.home ? 1 : (R.bool() ? 1 : -1);
      const pcx = g.home ? 26 : R.int(22, 28), pcy = g.home ? 40 : R.int(38, 41), prx = g.home ? 17 : R.range(14.5, 18.5);
      const sideFlip = g.home ? false : R.bool();

      // ---- 1. Sky + optional Double Rainbow + optional sun glow
      grad(bg, 0, hy + 3, LT.sky);
      if (LT.rainbow) {
        const rcx = sideFlip ? 34 : 18, rcy = hy + 9;
        for (let y = 0; y < hy + 3; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x - rcx, y - rcy);
          if (dist >= 15 && dist < 21) {
            const bi = Math.min(5, Math.floor(21 - dist));
            bg.d[y * n + x] = mix(bg.d[y * n + x], RAINBOW_COLS[bi], 0.52);
          }
          if (dist >= 24 && dist < 28) {
            const bi = Math.min(5, Math.floor((dist - 24) * 1.5));
            bg.d[y * n + x] = mix(bg.d[y * n + x], RAINBOW_COLS[bi], 0.24);
          }
        }
      }
      if (lightK === 'Sunshower') K.glow(bg, 6, 6, 22, LT.key, 5, 0.3);

      // ---- 2. Distinct Place Architectures & Framing!
      let chim = null, lighthouse = null;
      if (placeK === 'Country Lane') {
        const lEdge = y => vx - 1.5 - (y - hy) / 30 * (vx + 8), rEdge = y => vx + 1.5 + (y - hy) / 30 * (n - vx + 8);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, left = x < vx;
          const top = left ? hy - 2 - (vx - x) / vx * 14 : hy - 2 - (x - vx) / (n - vx) * 13;
          const rough = Math.round(K.hash(x >> 1, left ? 1 : 2, seed) * 2);
          if (y >= hy - 1) {
            const le = lEdge(y), re = rEdge(y), vw = 0.6 + (y - hy) * 0.22;
            if (x >= le && x < re) {
              const dep = (y - hy) / 30;
              let c = LT.lane[dep < 0.15 ? 1 : dep < 0.5 ? 2 : 3];
              if (K.hash(x, y, seed) < 0.06) c = LT.lane[dep < 0.5 ? 1 : 2];
              if (Math.abs(x + 0.5 - vx) < 0.4 + dep * 1.1 && (y & 3) < 2 && dep > 0.1) c = LT.lane[4];
              bg.d[i] = c; continue;
            }
            if (x >= le - vw && x < re + vw) { bg.d[i] = LT.verge[(x + y) % 4 === 0 ? 0 : x >= le - 1 && x < re + 1 ? 2 : 1]; continue; }
          }
          if (y >= top + rough) {
            const edge = y < top + rough + 2;
            bg.d[i] = edge ? LT.bg[3] : K.hash(x >> 1, y >> 1, seed + 5) < 0.3 ? LT.bg[0] : (x + y * 2) % 7 === 0 ? LT.bg[2] : LT.bg[1];
          }
        }
        // Layered sunlit oak tree (replaces old plain dark blob!)
        const tx = vx < 25 ? Math.min(n - 8, vx + 15) : Math.max(7, vx - 15), ty = hy - 12;
        const trunkC = pal(['#261b18', '#3e2c24', '#584032']);
        rect(bg, tx - 1, ty + 2, 3, 10, trunkC[0]);
        for (let y = ty + 3; y < ty + 11; y++) put(bg, tx + (LT.sunX < 0 ? -1 : 1), y, trunkC[1]);
        // Multi-cluster dappled oak canopy
        for (const [ox, oy, rx, ry] of [[-4, 2, 4.5, 3.6], [4.2, 2.2, 4.2, 3.4], [0, -1, 5.6, 4.2], [-2, -2.5, 3.2, 2.6], [2.5, 0, 3.4, 2.6]]) {
          K.ell(bg, tx + ox, ty + oy, rx, ry, (x, y, nx, ny) => {
            if (ny < -0.35 && nx * LT.sunX > -0.35) return LT.bg[3];
            if (ny > 0.42) return LT.bg[0];
            return ((x + y) % 3 === 0 && ny < 0.1) ? LT.bg[2] : LT.bg[1];
          });
        }
        // 5-bar wooden pasture gate on the opposite hedge side
        const gx = tx < 25 ? n - 10 : 2, gy = hy - 2;
        const gateC = dimC(hx('#7c6854')), gateD = dimC(hx('#483a2e')), gateH = dimC(hx('#a48e76'));
        for (const px of [gx, gx + 7]) rect(bg, px, gy - 3, 1, 8, gateD);
        for (let r = 0; r < 4; r++) rect(bg, gx, gy - 2 + r * 2, 8, 1, r === 0 ? gateH : gateC);
      } else if (placeK === 'Cottage Street') {
        // Cobblestone street + full gabled stone cottage with roof, chimney, window, door & opposite garden wall!
        const cotLeft = !sideFlip;
        const cw = 20, cx0 = cotLeft ? 0 : n - cw, wallTop = 14, baseBot = hy + 9;
        // Street cobbles from hy downward
        for (let y = hy; y < n; y++) for (let x = 0; x < n; x++) {
          const dep = (y - hy) / (n - hy), row = Math.floor((y - hy) / 2);
          const ox = (x + (row & 1) * 3) % 6;
          const mortar = ((y - hy) % 2 === 1 && dep > 0.25) || ox === 5;
          bg.d[y * n + x] = mortar ? LT.lane[0] : LT.lane[dep < 0.25 ? 1 : (K.hash(x >> 2, row, seed) < 0.35 ? 3 : 2)];
        }
        // Distant hedgerow beyond street gap
        for (let x = 0; x < n; x++) {
          const top = hy - 3 - Math.round(K.hash(x >> 1, 7, seed) * 2.5);
          for (let y = top; y <= hy; y++) bg.d[y * n + x] = y === top ? LT.bg[3] : LT.bg[1];
        }
        // Opposite low stone garden wall
        const wx0 = cotLeft ? n - 15 : 0;
        for (let y = hy - 1; y < hy + 10; y++) for (let x = wx0; x < wx0 + 15; x++) {
          const slop = cotLeft ? (x - wx0) * 0.45 : (14 - x) * 0.45;
          if (y < hy + 6 - slop) continue;
          bg.d[y * n + x] = y < hy + 7 - slop ? LT.wall[3] : ((y + (x >> 2)) % 3 === 0 ? LT.wall[0] : LT.wall[1]);
        }
        // Full gabled cottage wall + pitched tiled roof + chimney
        const chX = cotLeft ? cx0 + 13 : cx0 + 5;
        chim = { x: chX, y: 5 };
        rect(bg, chX - 1, 5, 3, 7, LT.wall[1]); rect(bg, chX - 1, 5, 3, 1, LT.wall[3]);
        for (let y = wallTop - 7; y < wallTop; y++) {
          const k = y - (wallTop - 7);
          const xL = cotLeft ? 0 : cx0 + 6 - k, xR = cotLeft ? cx0 + cw - 6 + k : n;
          for (let x = Math.max(0, xL); x < Math.min(n, xR); x++) {
            bg.d[y * n + x] = y === wallTop - 1 ? LT.roof[0] : ((y + (x >> 1)) % 2 === 0 ? LT.roof[2] : LT.roof[1]);
          }
        }
        for (let y = wallTop; y < baseBot; y++) for (let x = cx0; x < cx0 + cw; x++) {
          bg.d[y * n + x] = y === wallTop ? LT.wall[0] : ((y % 3 === 0 && ((x + y) % 5 === 0)) ? LT.wall[1] : LT.wall[2]);
        }
        // Mullioned window + timber door
        const winX = cotLeft ? cx0 + 3 : cx0 + 9, winY = wallTop + 3;
        const winCol = lightK === 'Dusk Lamp' ? LT.key : mix(LT.sky[2], LT.wall[0], 0.35);
        rect(bg, winX - 1, winY - 1, 8, 7, LT.wall[3]); rect(bg, winX, winY, 6, 5, winCol);
        rect(bg, winX + 3, winY, 1, 5, LT.wall[3]); rect(bg, winX, winY + 2, 6, 1, LT.wall[3]);
        if (lightK === 'Dusk Lamp') K.glow(bg, winX + 3, winY + 2.5, 10, LT.key, 4, 0.25);
        const doorX = cotLeft ? cx0 + 13 : cx0 + 2;
        rect(bg, doorX, wallTop + 5, 5, baseBot - wallTop - 5, LT.roof[1]);
        put(bg, doorX + (cotLeft ? 1 : 3), wallTop + 10, LT.key);
      } else if (placeK === 'Park Path') {
        // Open wide sky + rolling distant park treeline + sunlit lawn + wrought-iron park bench + curved footpath!
        for (let x = 0; x < n; x++) {
          const tl = hy - 5 - Math.round(Math.sin(x * 0.14 + seed) * 2.5 + Math.cos(x * 0.31) * 1.5);
          for (let y = tl; y < hy + 2; y++) bg.d[y * n + x] = y === tl ? mix(LT.bg[2], LT.sky[2], 0.35) : mix(LT.bg[1], LT.sky[1], 0.28);
        }
        // Rolling grass meadow + curved gravel footpath
        for (let y = hy; y < n; y++) for (let x = 0; x < n; x++) {
          const dep = (y - hy) / (n - hy);
          const center = vx + Math.sin(dep * 2.2) * (sideFlip ? -4 : 4);
          const pw = 4 + dep * 22;
          if (Math.abs(x - center) < pw) {
            let c = LT.lane[dep < 0.2 ? 2 : dep < 0.55 ? 3 : 4];
            if (K.hash(x, y, seed) < 0.12) c = LT.lane[dep < 0.5 ? 1 : 2];
            bg.d[y * n + x] = c;
          } else {
            let c = LT.verge[(x + y) % 5 === 0 ? 0 : (y < hy + 4 ? 2 : 1)];
            if (K.hash(x, y, seed + 11) < 0.025 && y > hy + 2) c = LT.key; // tiny daisies / petals
            bg.d[y * n + x] = c;
          }
        }
        // Wooden-slat & dark iron Park Bench in midground
        const bx = sideFlip ? 6 : n - 19, by = hy + 3;
        const woodB = pal(['#382218', '#5e3b24', '#865836']);
        rect(bg, bx, by, 13, 1, woodB[2]); rect(bg, bx, by + 2, 13, 1, woodB[1]); rect(bg, bx, by + 4, 13, 1, woodB[2]);
        for (const lx of [bx + 1, bx + 11]) { rect(bg, lx, by - 1, 1, 8, LT.lane[0]); }
        // Park lamp/tree silhouette on opposite side
        const tx = sideFlip ? n - 7 : 6;
        rect(bg, tx, hy - 8, 2, 10, LT.bg[0]);
        K.ell(bg, tx + 0.5, hy - 10, 5.5, 4.2, (x, y, nx, ny) => ny < -0.35 ? LT.bg[3] : ny > 0.35 ? LT.bg[0] : LT.bg[1]);
      } else if (placeK === 'Harbour Pier') {
        // Open sea horizon + wave glints + distant sailboat or coastal lighthouse + wet timber boardwalk planks + bollard!
        const seaTop = hy - 4, deckTop = hy + 5;
        for (let y = seaTop; y < deckTop; y++) for (let x = 0; x < n; x++) {
          const frac = (y - seaTop) / (deckTop - seaTop);
          let c = LT.sea[Math.min(3, Math.floor(frac * 3))];
          if (K.hash(x >> 2, y, seed) < 0.16 && (y % 2 === 0)) c = LT.sea[3];
          bg.d[y * n + x] = c;
        }
        // Distant sailboat or striped lighthouse on horizon
        const lx = sideFlip ? 9 : n - 11;
        if (R.bool()) {
          lighthouse = { x: lx, y: seaTop - 7 };
          rect(bg, lx - 1, seaTop - 7, 3, 8, LT.wall[3]);
          rect(bg, lx - 1, seaTop - 5, 3, 2, LT.roof[2]);
          rect(bg, lx - 1, seaTop - 2, 3, 2, LT.roof[2]);
          rect(bg, lx - 1, seaTop - 9, 3, 2, LT.key);
          K.glow(bg, lx, seaTop - 8, 7, LT.key, 3, 0.3);
        } else {
          // Distant white sailboat
          rect(bg, lx - 2, seaTop, 5, 1, LT.roof[1]);
          for (let q = 0; q < 5; q++) rect(bg, lx, seaTop - 1 - q, Math.max(1, 3 - (q >> 1)), 1, LT.wall[3]);
        }
        // Wet perspective timber boardwalk planks
        for (let y = deckTop; y < n; y++) for (let x = 0; x < n; x++) {
          const seamY = ((y - deckTop) % 4 === 0);
          const plankIdx = Math.floor((y - deckTop) / 4);
          const seamX = ((x + plankIdx * 11) % 16 === 0);
          let c = seamY ? LT.lane[0] : seamX ? LT.lane[1] : LT.lane[2 + (plankIdx & 1)];
          if (y === deckTop) c = LT.wall[2];
          bg.d[y * n + x] = c;
        }
        // Iron mooring bollard + timber safety post on side
        const bx = sideFlip ? n - 7 : 5;
        rect(bg, bx, deckTop - 4, 3, 7, LT.lane[0]); rect(bg, bx + 1, deckTop - 4, 1, 6, LT.lane[3]);
        rect(bg, bx - 1, deckTop - 5, 5, 1, LT.lane[4]);
      } else {
        // Stone Bridge (Rare 8%): dressed stone parapet wall across midground + misty valley + hanging willow fronds!
        for (let x = 0; x < n; x++) {
          const mist = hy - 2 - Math.round(Math.sin(x * 0.12 + seed) * 2);
          for (let y = mist; y < hy + 4; y++) bg.d[y * n + x] = mix(LT.bg[2], LT.sky[3], 0.55);
        }
        // Bridge parapet wall (y = hy - 1 .. hy + 8) with coping stones & recessed arch relief
        const parTop = hy - 1, parBot = hy + 8;
        for (let y = parTop; y < parBot; y++) for (let x = 0; x < n; x++) {
          if (y < parTop + 2) bg.d[y * n + x] = y === parTop ? LT.wall[3] : LT.wall[2];
          else {
            const row = (y - parTop) >> 1, ox = (x + (row & 1) * 4) % 8;
            bg.d[y * n + x] = (y - parTop) % 2 === 1 || ox === 7 ? LT.wall[0] : LT.wall[1 + (K.hash(x >> 3, row, seed) < 0.35 ? 1 : 0)];
          }
        }
        // Bridge flagstones from parBot down
        for (let y = parBot; y < n; y++) for (let x = 0; x < n; x++) {
          const row = Math.floor((y - parBot) / 3), ox = (x + (row & 1) * 5) % 10;
          bg.d[y * n + x] = (y - parBot) % 3 === 2 || ox === 9 ? LT.lane[0] : LT.lane[2 + ((row + (x >> 3)) & 1)];
        }
        // Cascading willow fronds hanging gracefully from top corner
        const wSide = sideFlip ? n - 1 : 0, wDir = sideFlip ? -1 : 1;
        for (let k = 0; k < 6; k++) {
          const fx = wSide + wDir * (2 + k * 3), flen = 13 - k + Math.round(K.hash(k, 4, seed) * 4);
          for (let y = 0; y < flen; y++) {
            const xx = Math.round(fx + Math.sin(y * 0.35 + k) * 1.1);
            put(bg, xx, y, y % 2 === 0 ? LT.bg[3] : LT.bg[2]);
            if (y > 2 && y % 3 === 0) put(bg, xx + wDir, y, LT.bg[1]);
          }
        }
      }

      // ---- 3. Street lamp at Dusk Lamp
      const lampX = vx < 25 ? n - 6 : 5, rimDir = LT.lamp ? (lampX > n / 2 ? 1 : -1) : LT.sunX;
      if (LT.lamp) {
        rect(bg, lampX, 8, 1, hy + 14 - 8, LT.bg[3]); rect(bg, lampX - 1, 6, 3, 2, LT.bg[3]);
        K.glow(bg, lampX + 0.5, 8.5, 14, LT.key, 5, 0.42);
        rect(bg, lampX - 1, 8, 3, 1, mix(LT.key, WHITE, 0.4));
      }

      // ---- 4. The Puddle: lumpy mask, sky/rainbow/lamp reflections baked cleanly
      const blobs = [[pcx, pcy, prx, 4.3], [pcx - prx * 0.45, pcy + 1, prx * 0.55, 3.4], [pcx + prx * 0.4, pcy - 0.5, prx * 0.6, 3.6]];
      for (const [bx, by, bw, bh] of blobs) K.ell(bg, bx, by, bw, bh, (x, y) => { if (x >= 0 && x < n && y >= 0 && y < n) isPud[y * n + x] = 1; return 0; });
      const pudCells = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (!isPud[i]) continue;
        pudCells.push(i);
        const up = y > 0 && !isPud[i - n], dn = y < n - 1 && !isPud[i + n];
        let c = up ? LT.pud[0] : dn ? LT.pud[2] : LT.pud[1];
        if (!up && y > 1 && !isPud[i - 2 * n]) c = mix(LT.pud[0], LT.pud[1], 0.5);
        if (LT.lamp && Math.abs(x - (lampX + (pcx - lampX) * 0.15)) < 1.3 && !up) c = mix(LT.pud[3], LT.pud[1], (y & 1) ? 0.5 : 0.1);
        if (LT.rainbow && !up && !dn) {
          // Inverted subtle rainbow reflection shimmering inside the puddle!
          const rcx = sideFlip ? 34 : 18;
          const dist = Math.hypot(x - rcx, (2 * pcy - y) - (hy + 9));
          if (dist >= 15 && dist < 21) c = mix(c, RAINBOW_COLS[Math.min(5, Math.floor(21 - dist))], 0.34);
        }
        bg.d[i] = c;
      }

      // ---- 5. Jumps, Props & Companions setup
      const J = g.home ? 2.4 : R.range(2.1, 2.75), DUR = 1.05, joff = g.home ? 2.2 : R.range(0, J), H = g.home ? 9 : R.range(7.5, 10.2);
      const drop = R.range(0, 9);
      const SPC = LT.lamp ? mix(LT.pud[2], LT.key, 0.5) : mix(LT.rain, WHITE, 0.55), SPB = mix(SPC, LT.pud[2], 0.4);
      const propX0 = pcx + f * (prx * 0.48), propY0 = pcy + 0.5;
      const floatLeaves = propK === 'Fallen Leaves' ? Array.from({ length: 5 }, (_, k) => ({ x: pcx + (K.hash(k, 1, seed) - 0.5) * prx * 1.4, y: pcy + (K.hash(k, 2, seed) - 0.5) * 4.5, c: k % 2 ? hx('#d46a2c') : hx('#e8b238') })) : [];
      const catPal = R.bool()
        ? { H: hx('#d87834'), B: hx('#c46224'), b: hx('#8a3e18'), w: hx('#f4ead8'), l: hx('#e8d8c4'), t: hx('#c46224'), e: hx('#9a481a'), n: ink, i: ink }
        : { H: hx('#282a38'), B: hx('#202230'), b: hx('#161824'), w: hx('#eceef2'), l: hx('#eceef2'), t: hx('#282a38'), e: hx('#3a3e50'), n: hx('#e8a0a8'), i: ink };
      const duckPal = { i: ink, Y: dimC(hx('#ffd848')), y: dimC(hx('#d89e1c')), w: dimC(hx('#fff4a8')), b: dimC(hx('#e86c28')), e: ink };
      const frogPal = { i: ink, G: dimC(hx('#3c8a44')), g: dimC(hx('#245a2e')), L: dimC(hx('#7ec462')), w: dimC(hx('#eef6e4')), e: ink };
      let steerFace = f;

      function starts(t) {
        const k = Math.floor((t - joff) / J), list = [];
        for (let q = k - 3; q <= k; q++) { const s = joff + q * J; if (s <= t) list.push(s); }
        for (const tp of taps) if (tp.t <= t && tp.t > t - 8) list.push(tp.t);
        list.sort((a, b) => a - b);
        const keep = [];
        for (const s of list) {
          const isTap = taps.some(tp => Math.abs(tp.t - s) < 1e-4);
          if (!keep.length || s - keep[keep.length - 1] >= (isTap ? 0.22 : DUR)) keep.push(s);
        }
        return keep;
      }

      function splash(x, y, tau, size, out) {
        const grow = Math.min(1, tau / 0.14), fade = tau > 0.32 ? 1 - (tau - 0.32) / 0.16 : 1;
        if (tau < 0.28) for (let xx = Math.round(x - 6 * size); xx <= Math.round(x + 6 * size); xx++) put(out, xx, y + 1, SPB);
        for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) {
          const th = 0.38 + j * 0.3 + Math.sin(j * 1.7 + drop) * 0.08, len = size * (10.5 - j * 1.7), bx = x + sd * (2.5 + j * 0.9) * size;
          const tx = bx + sd * Math.sin(th) * len * grow, ty = y - Math.cos(th) * len * grow;
          if (fade > 0) {
            const segs = Math.round(len * grow * fade);
            for (let q = 0; q <= segs; q++) { const v = 1 - q / Math.max(1, len * grow); put(out, Math.round(tx + (bx - tx) * v), Math.round(ty + (y - ty) * v), q === segs ? SPC : SPB); }
          }
          if (tau > 0.2) {
            const tt = tau - 0.2, v = 16 * Math.sqrt(size), px = tx + sd * Math.sin(th) * v * tt, py = ty - Math.cos(th) * v * tt + 0.5 * 55 * tt * tt;
            if (py < y + 1) { rect(out, Math.round(px), Math.round(py), size > 0.7 ? 2 : 1, 2, SPB); put(out, Math.round(px), Math.round(py), SPC); }
          } else rect(out, Math.round(tx), Math.round(ty), size > 0.7 ? 2 : 1, 2, SPC);
        }
      }

      return (t, dt = 1 / 12) => {
        for (const tp of g.input.taps()) {
          taps.push({ t, x: tp.x * n, y: tp.y * n, id: ++tapSeq });
          if (taps.length > 10) taps.shift();
        }
        const holding = !!(g.input.down && g.input.inside);
        if (holding) {
          const tx = g.input.x * n, ty = g.input.y * n;
          const targ = clamp(tx - pcx, -12, 12);
          const dxm = (targ - dragOff) * 0.3;
          if (Math.abs(dxm) > 0.3) steerFace = dxm > 0 ? 1 : -1;
          dragOff += dxm;
          windTilt += ((g.input.x - 0.5) * 1.4 - windTilt) * 0.25;
          holdDur += dt;
          wake.push({ t, x: tx, y: clamp(ty, 4, n - 2) });
          if (wake.length > 18) wake.shift();
        } else {
          if (prevDown && holdDur > 0.1) {
            taps.push({ t, x: pcx + dragOff, y: pcy, id: ++tapSeq });
            if (taps.length > 10) taps.shift();
          }
          holdDur = 0; dragOff *= 0.95; windTilt *= 0.9;
        }
        prevDown = holding;

        d.set(bg.d);
        // Subtle cottage chimney smoke or harbour lighthouse glint
        if (chim) {
          const svx = 8 + windTilt * 12;
          for (let k = 0; k < 4; k++) {
            const a = (t * 0.4 + k * 0.25) % 1;
            K.ell(g, chim.x + 0.5 + svx * a, chim.y - 1 - a * 8, 1 + a * 1.5, 0.9 + a * 1.1, mix(LT.sky[3], LT.sky[1], 0.35 + a * 0.5));
          }
        }
        if (lighthouse && Math.sin(t * 2.5) > 0.35) {
          put(g, lighthouse.x, lighthouse.y - 1, WHITE);
          put(g, lighthouse.x - 1, lighthouse.y - 1, LT.key); put(g, lighthouse.x + 1, lighthouse.y - 1, LT.key);
        }

        const ss = starts(t), last = ss.length ? ss[ss.length - 1] : -99, u = (t - last) / DUR;
        const isSuper = taps.some(tp => Math.abs(tp.t - last) < 1e-4);
        const cxp = Math.round(clamp(pcx + dragOff + Math.sin(t * 0.7) * 0.6, 9, n - 10));

        // Fast parametric landing ripples + rain rings + tap splashes + drag wake
        let impactWave = 0;
        for (const s0 of ss) {
          const tl = s0 + 0.62 * DUR, age = t - tl; if (age < 0 || age > 2.1) continue;
          if (age < 0.45) impactWave = Math.max(impactWave, Math.sin(age / 0.45 * Math.PI));
          for (let r = 0; r < 2; r++) {
            const a = age - r * 0.34; if (a < 0) continue;
            const rx = 4 + a * 11, ry = rx * 0.28;
            pudRing(d, n, isPud, cxp, pcy, rx, ry, LT.pud[3], Math.max(0, 0.68 - a * 0.3), false);
          }
        }
        for (let k = 0; k < 6; k++) {
          const slot = Math.floor(t * 2.2 + k * 0.41), a = t * 2.2 + k * 0.41 - slot;
          const idx = pudCells[Math.floor(K.hash(slot, k, seed) * pudCells.length)];
          const x = idx % n, y = (idx / n) | 0, w = a < 0.5 ? 1 : 2;
          for (const ox of [-w, w]) if (x + ox >= 0 && x + ox < n && isPud[y * n + x + ox]) d[y * n + x + ox] = mix(d[y * n + x + ox], LT.pud[3], 0.52 - a * 0.4);
        }
        for (const tp of taps) {
          const age = t - tp.t; if (age < 0 || age > 1.4) continue;
          if (tp.y > hy + 6) {
            pudRing(d, n, isPud, tp.x, tp.y, 2 + age * 13, (2 + age * 13) * 0.3, SPC, Math.max(0, 0.85 - age * 0.6), false);
          } else {
            // Sky cloudburst cluster dropping from tapped point!
            for (let k = 0; k < 6; k++) {
              const ox = (K.hash(tp.id, k, seed) - 0.5) * 10, py = Math.round(tp.y + age * (28 + k * 4));
              const px = Math.round(tp.x + ox - age * 5 * (0.2 + windTilt));
              if (px >= 0 && px < n && py >= 0 && py < n) { d[py * n + px] = SPC; if (py > 0) d[(py - 1) * n + px] = mix(d[(py - 1) * n + px], LT.rain, 0.65); }
            }
          }
        }
        for (const wk of wake) {
          const age = t - wk.t; if (age > 0.75) continue;
          if (wk.y > hy + 4) pudRing(d, n, isPud, wk.x, wk.y, 1.5 + age * 9, (1.5 + age * 9) * 0.3, SPC, Math.max(0, 0.78 - age * 0.95), false);
        }

        // Child pose (crouch, leap with both arms raised, squash, or splashing trot while dragging!)
        let lift = 0, crouch = 0, arms = 0;
        const jumpH = isSuper ? H * 1.24 : H;
        if (u >= 0 && u < 1) {
          if (u < 0.14) crouch = u / 0.14;
          else if (u < 0.62) { const v = (u - 0.14) / 0.48; lift = jumpH * Math.sin(Math.PI * v); arms = 1; crouch = v < 0.15 ? 0.45 : 0; }
          else if (u < 0.85) crouch = 1 - (u - 0.62) / 0.23;
        } else if (holding) {
          lift = Math.abs(Math.sin(t * 14)) * 2.5;
          arms = 0.75;
        }
        const yb = pcy + 1 - Math.round(lift);
        CL.d.fill(0); DL.d.fill(0); SPL.d.fill(0);
        drawChild(CL, cxp, yb, crouch, arms, steerFace, CT, BT, SK, LG, HAIR, CHEEK, ink, { frog: OF.frog });

        // Companion (Terrier / Collie / Spotty Pup / Ducklings / Dry Cat / Puddle Frogs)
        const dx = Math.round(clamp(cxp - steerFace * 14, 6, n - 7));
        const du = (t - last - 0.28) / 0.75;
        let dl = 0; if (du >= 0 && du < 1) dl = (isSuper ? 6.5 : 5) * Math.sin(Math.PI * du);
        if (isDog) {
          const air = du > 0.05 && du < 0.95 ? 1 : 0, wag = Math.floor(t * 6) & 1;
          const DS = DOGSPR[air][wag], dmap = { i: ink, B: DC[2], L: DC[3], b: DC[1], H: DC[2], e: DC[0], n: ink, l: DC[1], T: DC[2], t: hx('#d86a7a') };
          const dsx = Math.round(dx - DS.w / 2), dsy = Math.round(pcy + 2 - DS.h + 1 - dl);
          K.blit(DL, DS, dsx, dsy, DG.spots ? (ch, q, r) => { const c = dmap[String.fromCharCode(ch)]; return (ch === 66 || ch === 76) && K.hash(steerFace > 0 ? q >> 1 : (DS.w - 1 - q) >> 1, r >> 1, 3) < 0.3 ? DC[0] : c; } : DG.white ? (ch, q, r) => (ch === 98 || ch === 108 || ch === 116) ? (ch === 98 ? DC[4] : dmap[String.fromCharCode(ch)]) : ch === 72 && r > 2 ? DC[4] : dmap[String.fromCharCode(ch)] : dmap, steerFace < 0);
        } else if (compK === 'Ducklings') {
          for (let k = 0; k < 3; k++) {
            const dux = Math.round(clamp(dx + steerFace * (k * 5 - 3) + Math.sin(t * 1.8 + k * 2) * 1.5, 4, n - 8));
            const duy = Math.round(pcy - 2 + (k === 1 ? 2 : 0) - impactWave * (2.5 + k * 0.8));
            const fl = impactWave > 0.15 || ((Math.floor(t * 5 + k) & 3) === 0) ? 1 : 0;
            K.blit(DL, DUCK_SPR[fl], dux, duy, duckPal, steerFace < 0);
          }
        } else if (compK === 'Dry Cat') {
          const catX = steerFace > 0 ? 4 : n - 14, startled = impactWave > 0.15 ? 1 : 0;
          const catY = pcy - 7 - (startled ? 2 : 0);
          K.blit(DL, CAT_SPR[startled], catX, catY, catPal, steerFace < 0);
        } else {
          // Puddle Frogs: two pond frogs leaping in high arcs on splashes!
          for (let k = 0; k < 2; k++) {
            const fu = (t - last - 0.18 - k * 0.14) / 0.72;
            const flift = (fu >= 0 && fu < 1) ? (isSuper ? 8.5 : 6.5) * Math.sin(Math.PI * fu) : 0;
            const fx = Math.round(clamp(dx + (k === 0 ? -3 : 4) + (fu >= 0 && fu < 1 ? steerFace * Math.sin(Math.PI * fu) * 2 : 0), 4, n - 8));
            const fy = Math.round(pcy - 3 + k * 2 - flift);
            K.blit(DL, FROG_SPR[flift > 1.5 ? 1 : 0], fx, fy, frogPal, steerFace < 0);
          }
        }

        // Puddle Props (Paper Boat / Rubber Duck / Fallen Leaves) bobbing & launching on splash!
        if (propK === 'Paper Boat') {
          const bx = Math.round(clamp(propX0 + Math.sin(t * 1.3) * 2.2 - dragOff * 0.25, 4, n - 12));
          const by = Math.round(propY0 - 4 - impactWave * 3.5);
          K.blit(DL, BOAT_SPR, bx, by, { i: ink, w: dimC(hx('#f4f6f8')), b: dimC(hx('#d2dce6')) }, false);
        } else if (propK === 'Rubber Duck') {
          const bx = Math.round(clamp(propX0 + Math.cos(t * 1.5) * 2.0 - dragOff * 0.2, 4, n - 9));
          const by = Math.round(propY0 - 4 - impactWave * 4.0);
          K.blit(DL, RDUCK_SPR, bx, by, duckPal, steerFace > 0);
        } else if (propK === 'Fallen Leaves') {
          for (let k = 0; k < floatLeaves.length; k++) {
            const lf = floatLeaves[k];
            const lx = Math.round(lf.x + Math.sin(t * 1.1 + k) * 1.2), ly = Math.round(lf.y - impactWave * (k % 2 ? 2 : 1));
            if (lx > 0 && lx < n - 1 && ly > 0 && ly < n - 1) { put(DL, lx, ly, lf.c); put(DL, lx + 1, ly, mix(lf.c, LT.key, 0.35)); }
          }
        }

        // Bounded puddle reflections (fast!)
        const wob = t * 9;
        for (const [Lr, gy0] of [[CL, pcy + 1], [DL, pcy + 2]]) {
          const s = Lr.d;
          for (let y = Math.max(0, gy0 - 24); y <= gy0; y++) for (let x = 0; x < n; x++) {
            const c = s[y * n + x]; if (!c) continue;
            const my = 2 * gy0 - y + 1, mx = x + Math.round(Math.sin(my * 1.3 + wob) * 0.6);
            if (my < n && mx >= 0 && mx < n && isPud[my * n + mx]) d[my * n + mx] = mix(d[my * n + mx], c, 0.44);
          }
        }
        if (LT.rim) {
          for (const Lr of [CL, DL]) { const s = Lr.d; for (let i = n; i < n * n - 1; i++) if (s[i] && !s[i + rimDir]) s[i] = addL(s[i], LT.key, 0.32); }
        }
        K.commit(g, DL, ink);
        K.commit(g, CL, ink);

        // Multi-tiered splash crowns (regular + giant tap cannonball + tap-spot water plume + drag footsteps)
        for (const s0 of ss) {
          const tl = s0 + 0.62 * DUR, tau = t - tl;
          const sup = taps.some(tp => Math.abs(tp.t - s0) < 1e-4);
          if (tau >= 0 && tau < 1.15) splash(cxp, pcy + 1, tau, sup ? 1.24 : 1.0, SPL);
          const taud = t - (s0 + 0.28 + 0.94 * 0.75);
          if (isDog && taud >= 0 && taud < 0.88) splash(dx, pcy + 2, taud, 0.58, SPL);
        }
        for (const tp of taps) {
          const age = t - tp.t;
          if (age >= 0 && age < 0.55 && tp.y > hy + 8) splash(Math.round(tp.x), Math.round(tp.y), age, 0.62, SPL);
        }
        if (holding) {
          const stepT = (t * 4) % 1;
          if (stepT < 0.45) splash(cxp, pcy + 1, stepT, 0.48, SPL);
        }
        K.commit(g, SPL, 0);

        // Rain over everything, slanting with windTilt
        const sl = 0.2 + windTilt * 0.45;
        const rainN = lightK === 'Double Rainbow' ? 18 : 32;
        for (let k = 0; k < rainN; k++) {
          const sp = 30 + K.hash(k, 4, seed) * 12, y0 = (K.hash(k, 5, seed) * 64 + t * sp) % 64 - 8, x0 = K.hash(k, 6, seed) * (n + 10);
          for (let q = 0; q < 3; q++) {
            const px = Math.round(x0 - (y0 - q) * sl), py = Math.round(y0 - q);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], LT.rain, 0.42 - q * 0.12);
          }
        }
        // Swirling Autumn Gust leaves!
        if (LT.leaves) {
          const lcols = [hx('#d86024'), hx('#eba032'), hx('#b43a24')];
          for (let k = 0; k < 10; k++) {
            const lx = Math.round(((K.hash(k, 8, seed) * n - t * (10 + k % 4) + windTilt * 14) % n + n) % n);
            const ly = Math.round(((K.hash(k, 9, seed) * n + t * (5 + k % 3) + Math.sin(t * 4 + k) * 2) % n + n) % n);
            d[ly * n + lx] = lcols[k % 3];
          }
        }
        // Rare Find overlays (standard scene intact!)
        if (rf.tier === 1) {
          // Rare · Paper Umbrella: striped crimson-and-cream parasol resting on the puddle bank, bobbing gently with rain bounce
          const ux = clamp(Math.round(pcx + f * 15), 7, n - 8), uy = clamp(pcy - 6, 8, n - 10);
          const bobU = Math.sin(t * 2.2) > 0.35 ? -1 : 0;
          const uRed = dimC(hx('#d8343a')), uDark = dimC(hx('#8e1b24')), uCr = dimC(hx('#f6ecda')), uWd = dimC(hx('#7c4c28'));
          // curved handle & shaft
          for (let q = 0; q < 6; q++) put(g, ux - f * (q >> 1), uy + q + bobU, uWd);
          put(g, ux - f * 3, uy + 6 + bobU, uWd); put(g, ux - f * 4, uy + 5 + bobU, uWd);
          // scalloped dome canopy with 1px ink outline
          for (let dx1 = -5; dx1 <= 5; dx1++) {
            const h1 = Math.max(0, Math.round(3.2 - dx1 * dx1 * 0.12));
            for (let dy1 = 0; dy1 <= h1; dy1++) {
              const px = ux + dx1, py = uy - dy1 + bobU;
              const stripe = ((dx1 + 6) % 3 === 0);
              put(g, px, py, dy1 === h1 ? (stripe ? uCr : uRed) : dy1 === 0 ? uDark : (stripe ? uCr : uRed));
            }
            put(g, ux + dx1, uy - h1 - 1 + bobU, ink);
          }
          put(g, ux, uy - 4 + bobU, uCr);
          // tiny rain bounce sparkle on umbrella top
          if ((Math.floor(t * 6) & 1) === 0) put(g, ux + ((Math.floor(t * 3) % 5) - 2), uy - 4 + bobU, WHITE);
        } else if (rf.tier === 2) {
          // Secret · Golden Duck: crowned golden duck paddling across the puddle with shimmering gold wake & star glint
          const gx1 = clamp(Math.round(pcx + Math.sin(t * 0.85) * Math.min(11, prx * 0.58)), 6, n - 7);
          const dirD = Math.cos(t * 0.85) >= 0 ? 1 : -1;
          const gy1 = clamp(Math.round(pcy + 1 + Math.sin(t * 3.1) * 0.8 - impactWave * 3.0), 6, n - 5);
          const gHi = hx('#fff4a8'), gMid = hx('#f4be2c'), gSh = hx('#b87814'), gBk = hx('#e86424');
          // golden wake ripple
          const wr = 3 + ((t * 4) % 4);
          pudRing(d, n, isPud, gx1, gy1 + 2, wr, wr * 0.3, gHi, 0.55, false);
          // duck body (chunky 7x4 + head + tiny 3-point crown)
          for (let dx1 = -3; dx1 <= 3; dx1++) {
            put(g, gx1 + dx1, gy1 + 1, Math.abs(dx1) === 3 ? gSh : gMid);
            if (Math.abs(dx1) <= 2) put(g, gx1 + dx1, gy1, dx1 * dirD > 0 ? gHi : gMid);
          }
          put(g, gx1 - dirD * 3, gy1, gHi); // tail tip
          // head + beak + eye
          const hx1 = gx1 + dirD * 2, hy1 = gy1 - 2;
          rect(g, hx1 - 1, hy1, 3, 2, gMid);
          put(g, hx1, hy1, gHi); put(g, hx1 + dirD, hy1, ink); // eye
          put(g, hx1 + dirD * 2, hy1 + 1, gBk); // beak
          // tiny golden crown & animated star sparkle
          put(g, hx1 - 1, hy1 - 1, gHi); put(g, hx1, hy1 - 2, WHITE); put(g, hx1 + 1, hy1 - 1, gHi);
          if ((Math.floor(t * 5) % 3) === 0) {
            const sx1 = hx1 - dirD * 2, sy1 = hy1 - 3;
            put(g, sx1, sy1, WHITE); put(g, sx1 - 1, sy1, gHi); put(g, sx1 + 1, sy1, gHi); put(g, sx1, sy1 - 1, gHi); put(g, sx1, sy1 + 1, gHi);
          }
        }
      };
    },
  });
})();

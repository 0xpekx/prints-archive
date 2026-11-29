// Daily issue: from collections-replacements/lab/public/js/p112-workshop.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Workshop: hot, busy work by hand, drawn big in chunky cells: a blacksmith hammering a glowing bar on the
// anvil, a glassblower swelling a bubble of hot glass at the furnace, a bicycle upside down on the floor having its
// tube patched. Each is always gently moving and answers a tap. Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Workshop' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal, WHITE = 0xffffffff;
  // a seeded choice from [value, weight] pairs; the home variation (g.home) keeps `home`. Always draws once from R.
  const choose = (g, R, home, opts) => { let sum = 0; for (const o of opts) sum += o[1]; let r = R() * sum; if (g.home) return home; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  // the same from a value u in 0..1 (a hash of the variation's seed), so neighbouring variations don't share traits
  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const chooseU = (g, u, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = u * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, u) => a + (b - a) * u;

  // A capsule (arm, handle, pipe) from a to b, radius r, cel shaded across its width: T = [shadow, mid, lit, glint];
  // lx, ly is the direction the light comes from. Draws into anything with n and d (the picture or a layer).
  function limb(g, ax, ay, bx, by, r, T, lx = -0.6, ly = -0.8) {
    const { n, d } = g, vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1, len = Math.sqrt(L2);
    const px = -vy / len, py = vx / len, side = px * lx + py * ly >= 0 ? 1 : -1;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 1)), x1 = Math.min(n - 1, Math.ceil(Math.max(ax, bx) + r + 1));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 1)), y1 = Math.min(n - 1, Math.ceil(Math.max(ay, by) + r + 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const cx = x + 0.5 - ax, cy = y + 0.5 - ay, u = clamp((cx * vx + cy * vy) / L2, 0, 1);
      const qx = cx - vx * u, qy = cy - vy * u;
      if (qx * qx + qy * qy > r * r) continue;
      const v = (qx * px + qy * py) * side / r;     // -1 (shadow side) .. 1 (lit side)
      d[y * n + x] = v > 0.62 && T[3] ? T[3] : v > 0.15 ? T[2] : v > -0.5 ? T[1] : T[0];
    }
  }
  // a box centred at cx, cy whose long axis points along (ux, uy), half sizes hu (along) and hv (across);
  // col(u, v) gives each cell's colour from its place in the box (-1..1 both ways)
  function rbox(g, cx, cy, ux, uy, hu, hv, col) {
    const { n, d } = g, r = Math.hypot(hu, hv) + 1;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(n - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * ux + dy * uy, v = -dx * uy + dy * ux;
      if (Math.abs(u) > hu || Math.abs(v) > hv) continue;
      const c = col(u / hu, v / hv);
      if (c) d[y * n + x] = c;
    }
  }
  // mirror the finished frame left to right (a flipped layout for some variations)
  function mirror(g) { const { n, d } = g; for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[o + x]; d[o + x] = d[o + n - 1 - x]; d[o + n - 1 - x] = a; } } }
  // the cells a drawing makes, kept as [index, colour, ...] so static things are stamped back cheaply each frame
  const cellsOf = (n, draw) => { const L = K.layer(n); draw(L); const out = []; for (let i = 0; i < n * n; i++) if (L.d[i]) out.push(i, L.d[i]); return out; };
  const stamp = (g, cells) => { const d = g.d; for (let i = 0; i < cells.length; i += 2) d[cells[i]] = cells[i + 1]; };
  // the 1-cell ink outline round a layer's cells, kept the same way
  const inkOf = (n, L, ink) => { const s = L.d, out = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (s[i]) continue; if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) out.push(i, ink); } for (let i = 0; i < n * n; i++) if (s[i]) out.push(i, s[i]); return out; };

  // ---------------------------------------------------------------------------------------------------------
  // Blacksmith Forge: the anvil close up on its stump, a glowing bar held in tongs and hammered, sparks off every
  // blow; behind, the hearth's coal fire with the bellows pumping at its side; in front, the water trough the bar is
  // quenched in with a burst of steam, before it goes back into the fire.
  // Light: the forge fire at the back (orange-gold) and the hot iron itself, which is the brightest thing; everything
  // else sinks to a smoky blue-violet dark, with orange rims on the edges that face the fire and the bar. A small
  // high window gives a cool second note (night blue, dusk rose or day blue).
  const BF = {
    wall: pal('#0f0c16 #17121f #211a2a #2d2232 #3d2c36 #533a3a'),
    brick: pal('#1e0f10 #361815 #57261b #7c3922 #a45230'),
    hood: pal('#0d0b12 #1a1720 #2a2630 #3e3840'),
    fire: pal('#4a1206 #9a2a0c #d8561a #ff9230 #ffcf6a #fff4cc'),
    iron: pal('#100c16 #1e1826 #302a3a #4a4050 #726470'),
    rim: pal('#7a3a22 #c0662e #f0a050'),
    wood: pal('#170e0c #2a1a14 #3e281c #583a26 #7a5232'),
    water: pal('#0b151f #122634 #1c3c4a #2e5c66 #5a8c8c'),
    steam: pal('#3e3a4a #6c6674 #a29aa0 #d4ccc6 #f2ece4'),
    leather: pal('#24140e #3e2416 #5e3820 #84522c'),
    sleeve: pal('#141824 #20283a #323e56 #4a5a76'),
  };
  // the iron as it heats: 0 cold (dark grey) .. 7 white hot
  const BF_HOT = pal('#2a2830 #3e3238 #6a2818 #a8340e #e0601a #ff9a30 #ffd468 #fff6d8');
  const BF_SKIN = [pal('#3e2216 #74442c #a06a48 #c48e66'), pal('#2e1a12 #5a3624 #83563a #a8784e'), pal('#24140e #42281a #64402a #86603e'), pal('#4a2a20 #8a5a42 #b8866a #d8aa88')];
  const BF_WINDOW = { Night: pal('#0e1430 #1a2448 #2c3a66 #c8d0e8'), Dusk: pal('#2a1838 #5a2e52 #9a4e62 #f0a878'), Day: pal('#3a5470 #5a7c98 #8cb0c8 #dceaf0') };


  // ---------------------------------------------------------------------------------------------------------
  // Glassblowing: a glassblower takes a gather of molten glass from the furnace's glory hole on a long pipe, blows it
  // into a bubble puff by puff while turning the pipe, then rolls it on the bench arms and shapes it with a wet
  // wooden paddle (a hiss of steam) while the glow fades from orange into the glass's own colour. The finished piece
  // is knocked off and the pipe goes back for more.
  // Light: the glory hole (white-gold heat) at the left is the key, and the hot gather is the focal point; the studio
  // round it is a cool dusky teal; the glass on the shelf behind catches rims of furnace light on the side facing it.
  const GB = {
    wall: pal('#0b1316 #101c21 #17262b #203236 #2c4242 #3e5652'),
    floor: pal('#0e1414 #161e1e #202a28 #2c3632'),
    steel: pal('#0e1418 #182228 #283438 #3e4c50 #62706e'),
    fire: pal('#4a1206 #7a200c #b23a14 #dc5a1e #f08a3a'),
    hot: pal('#5a1a0a #a03a12 #e0701e #ffa43a #ffd47a #fff4cc'),
    pipe: pal('#1c1e26 #3e424c #7a7e88 #c4c8d0'),
    wood: pal('#1e120c #34221a #523822 #725032 #9a7048'),
    hair: [pal('#120c0a #22160f #3a281c'), pal('#2a120a #5a2412 #8a4022'), pal('#2a2620 #4e483c #7a7262')],
    shirt: { Teal: pal('#0e1a24 #16302e #24483e #3e6a52'), Rust: pal('#2a120c #4a2214 #6e3820 #94542e'), Navy: pal('#0e1222 #182038 #283656 #3e5078'), Moss: pal('#141a10 #24301a #384a28 #52683a') },
  };
  const GB_SKIN = [pal('#3e2216 #74442c #a06a48 #c48e66'), pal('#2e1a12 #5a3624 #83563a #a8784e'), pal('#24140e #42281a #64402a #86603e'), pal('#4a2a20 #8a5a42 #b8866a #d8aa88')];
  const GB_GLASS = { Cobalt: '#2a52c0', Sea: '#2a9a86', Amber: '#d08a24', Rose: '#d0587e', Violet: '#7a4ac0' };
  // the forms, as [v, radius] from the neck at the pipe (v = 0) to the far end (v = 1), and their length
  const GB_FORM = {
    Vase: { len: 13, p: [[0, 1.8], [0.14, 2], [0.32, 4.4], [0.72, 6.2], [0.94, 5.4], [1, 4.2]] },
    Bottle: { len: 14, p: [[0, 1.5], [0.32, 1.7], [0.46, 4.4], [0.6, 5.4], [0.94, 5.2], [1, 4]] },
    Bowl: { len: 9, p: [[0, 2.2], [0.18, 4.6], [0.6, 6.6], [0.92, 6.6], [1, 5.6]] },
    Float: { len: 12, p: [[0, 1.8], [0.1, 3.6], [0.3, 5.6], [0.5, 6], [0.7, 5.6], [0.9, 3.6], [1, 1.6]] },
  };
  const profAt = (pts, v) => {
    if (v <= pts[0][0]) return pts[0][1];
    for (let k = 1; k < pts.length; k++) if (v <= pts[k][0]) { const a = pts[k - 1], b = pts[k], u = (v - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (u * u * (3 - 2 * u)); }
    return pts[pts.length - 1][1];
  };
  // the glassblower's head in profile, facing left: H hair, h lit hair, L lit skin, S skin, s shaded skin, e eye,
  // N nose, m lips, E ear; the second has the cheeks puffed (P) for a breath into the pipe
  const GB_HEAD = [
    '....hHHHH...', '...hhHHHHHH.', '..hhHHHHHHHH', '..LLLHHHHHHH', '.LLLSSSHHHHH', '.LeLSSSSHHHH',
    '.LLSSSSESHH.', '.NLSSSSSSsH.', '.LLSSSSSSs..', '.mLSSSSSSs..', '..LSSSSSs...', '...SSSSs....'];
  const GB_PUFF = GB_HEAD.slice(0, 8).concat(['.PPPPSSSSs..', 'mPPPPSSSSs..', '.PPPSSSSs...', '..LSSSSs....']);
  const GB_HS = K.spr(GB_HEAD), GB_PS = K.spr(GB_PUFF);


  // ---------------------------------------------------------------------------------------------------------
  // Bicycle Repair: a hand-tuned bicycle in a working shop — upside down on the floor in a timber shed, brick
  // alley or sunlit veranda, or clamped upright in a garage repair stand. Road, Cruiser, BMX and High-Wheeler
  // frames spin while a punctured tube bubbles in an enamel basin alongside a radio, floor pump, shop cat or
  // robin. Three rare Legendaries transform the piece into a Solspire Velodrome sky-spire bay, Damascus Torque
  // forged-steel bench, or Midnight Neon night-repair alley.
  // Light: one directional light line per setting (afternoon gold, crisp morning, warm evening bulb, stormy
  // work-lamp); dark ambient behind the bike so chrome rims, painted frame and bright bubbling basin pop cleanly.
  const BR = {
    wall: pal('#111615 #18201d #212b26 #2d3830 #3b473c'),
    brick: pal('#1d1314 #2e1c1a #422823 #5a382e #744c3c'),
    shutter: pal('#13171e #1c222c #27303c #35404e #475464'),
    foliage: pal('#0e1a14 #162b1f #223f2b #325838 #487346'),
    board: pal('#2c2116 #443322 #5e472e #7a5e3e'),
    floor: pal('#191512 #26201a #352c22 #463a2c'),
    cobble: pal('#15171c #21252d #303540 #424854'),
    concrete: pal('#171a1e #23282e #31373e #434b54'),
    porch: pal('#211710 #352518 #4d3724 #684c32'),
    tyre: pal('#0d1110 #1a201e #29312d #404b44'),
    wwall: pal('#7c7666 #bcb49c #ebe3cc'),
    chrome: pal('#3b414d #6c7482 #abb4c2 #e6edf4 #fffdf2'),
    steel: pal('#1d2028 #383e48 #606874 #98a0ac'),
    wood: pal('#1d140e #35241a #513726 #735136'),
    water: pal('#132a38 #1f485a #337282 #64a8b0 #c4ece8'),
    saddle: pal('#130f0e #251c19 #3e2f28 #5a463c'),
    enamel: pal('#4b5258 #868e92 #c2c8c6 #ecf0ea'),
    brass: pal('#3a270c #6e4c18 #a87a2a #dfb24e #fae194'),
    copper: pal('#34160e #682c1c #a24b30 #d67a54 #f6b48e'),
    verdigris: pal('#112926 #1e4b45 #33766a #58a694 #9ad6c4'),
  };
  const BR_FRAME = {
    Crimson: pal('#3b0e12 #751c20 #b2302c #e25a4c #ffa48c'),
    Teal: pal('#0c292b #155154 #207d7b #42aca4 #a2e2d4'),
    Mustard: pal('#3b2808 #704e10 #aa7b1e #dba93a #f7de8e'),
    Cobalt: pal('#0e1a3b #1b2f68 #2c4c9e #4e78cc #9ebcf2'),
    Celadon: pal('#183328 #2c5b46 #47896a #75b792 #c0e6c8'),
  };
  const BR_LIGHT = {
    Afternoon: { key: hx('#ffd890'), amb: 0, sky: pal('#9c7048 #d49e5c #f2c87e #ffe8b8'), win: pal('#e4ac5e #f6cc80 #ffe8b8'), beam: 0.16, dark: false },
    Morning: { key: hx('#e2f0f4'), amb: 1, sky: pal('#4f7494 #769eb8 #a8cad8 #dceef2'), win: pal('#98b8ca #c4dce4 #eef7f6'), beam: 0.12, dark: false },
    Evening: { key: hx('#ffc26e'), amb: -1, sky: pal('#0b1024 #141c3c #222d58 #364272'), win: pal('#0e1530 #182348 #283864'), beam: 0, dark: true },
    Rainstorm: { key: hx('#ffca78'), amb: -1, sky: pal('#121a28 #1e2a3c #2e3e52 #465a6e'), win: pal('#1a2636 #2c3d50 #485e72'), beam: 0, dark: true, rain: true },
  };
  const BR_RADIO = {
    Cream: pal('#4b4132 #8c7c5e #cab990 #eee2be'),
    Red: pal('#3a1212 #722220 #aa3c32 #d66c5a'),
    Wood: pal('#2a180e #4e3020 #74482e #9a6a44'),
  };
  const BR_TOOLS = [
    K.spr(['M.M', 'MmM', '.M.', '.M.', '.M.', '.M.', '.M.', 'MmM']),
    K.spr(['.m.', '.m.', '.m.', 'HHH', 'HHH', 'HHH', 'HHH']),
    K.spr(['MMMMm', 'MMMMM', '..H..', '..H..', '..H..', '..H..', '..H..']),
    K.spr(['.MM', 'M.M', '.MM', '..M', '..M', '..M', '..M']),
  ];
  const BR_NOTE = K.spr(['.####', '.#..#', '.#..#', '##.##', '##.##']);
  const BR_SMNOTE = K.spr(['.##', '.#.', '##.']);
  const BR_HEART = K.spr(['.#.#.', '#####', '.###.', '..#..']);
  const BR_CAT = [
    K.spr(['.C...C.', '.CC.CC.', '.CECEC.', '.CCCCC.', '..CCC..', '.CCCCC.', '.CCCCC.', '.C.C.C.']),
    K.spr(['.C...C.', '.CC.CC.', '.C-C-C.', '.CCCCC.', '..CCC..', '.CCCCC.', '.CCCCC.', '.C.C.C.']),
  ];
  const BR_ROBIN = K.spr(['..BB..', '.BeBB.', 'yBRRB.', '.BRRBB', '..B.B.']);
  const BR_LEG_SOLSPIRE = {
    'Zenith Azure': {
      sky: pal('#0c2046 #183d76 #2b6ca8 #52a4d0 #9edcf2'),
      glass: pal('#0a3a48 #14707c #26b4b2 #6cf2e0 #d8fff8'),
      ceramic: pal('#5a6e86 #8aa0b6 #bed0df #e6f0f6 #fafdff'),
      gold: pal('#724212 #b4721e #e6aa36 #ffd86a #fff4bc'),
      ink: hx('#0c1a30'),
    },
    'Golden Dawn': {
      sky: pal('#1c1438 #482656 #90465a #de8c60 #ffd694'),
      glass: pal('#093a38 #126e62 #24b092 #62ecbe #d8ffec'),
      ceramic: pal('#6c6078 #9e96aa #d0ccd6 #f0ecf0 #fffcf8'),
      gold: pal('#783824 #bc6236 #ec9c52 #ffd07c #fff2c4'),
      ink: hx('#161028'),
    },
    'Stratos Dusk': {
      sky: pal('#09112b #14224e #263d76 #4466a4 #7ca0d6'),
      glass: pal('#0b3052 #166498 #2ea6e0 #78e0ff #e0faff'),
      ceramic: pal('#4c5e7a #7c92ae #b2c6dc #deecf6 #f6fbff'),
      gold: pal('#744a14 #b87e22 #ecba42 #ffe27c #fff6cc'),
      ink: hx('#080e24'),
    },
  };
  const BR_LEG_DAMASCUS = {
    'Raindrop Steel': {
      steel: pal('#0c131d #182334 #2b3d54 #4c6482 #84a0be #c6dcf2 #f4faff'),
      slate: pal('#080c13 #101723 #1b2535 #28364b #3a4c64'),
      ink: hx('#070a10'),
    },
    'Feather Fold': {
      steel: pal('#10101e #1e2036 #353756 #585c82 #8e94ba #c8ceee #f4f6ff'),
      slate: pal('#0a0a14 #131424 #1f2136 #2e314c #404464'),
      ink: hx('#080810'),
    },
    'Ladder Twist': {
      steel: pal('#0a1417 #16272d #264048 #446670 #7a9ea6 #bcdad8 #eefaf8'),
      slate: pal('#070e10 #0f1b1f #192b30 #253d44 #36525a'),
      ink: hx('#060b0d'),
    },
  };
  const BR_LEG_DAM_TEMPER = {
    'Arc White': pal('#1e4a7a #4894dc #9cd8ff #f2fbff'),
    'Forge Ember': pal('#6a1a0c #c83a16 #ff7a2a #ffd66e'),
    'Cobalt Blue': pal('#14266c #2a56c4 #5c9aff #c8e6ff'),
  };
  const BR_LEG_NEON = {
    'Magenta & Cyan': { a: pal('#4c1038 #a82078 #ff4ec4 #ffc4ec'), b: pal('#0e3a4c #1c88a8 #4ce8ff #c8faff'), sky: pal('#070816 #0d1028 #16183c #241d4c #38245c') },
    'Sunset & Violet': { a: pal('#4e1810 #b03a20 #ff7c40 #ffd6a8'), b: pal('#24124a #5828a8 #a464ff #e2c4ff'), sky: pal('#090716 #140e28 #24153e #3c1c4e #582658') },
    'Aqua & Tangerine': { a: pal('#0c3a3e #1c848a #48e4dc #c4fff6'), b: pal('#4e200a #b44c14 #ff9030 #ffdaa0'), sky: pal('#060c16 #0b1626 #122238 #1c314c #2a4360') },
  };

  add({
    name: 'Bicycle Repair', countTraits: ["Frame","Light","Extra","Rare Find"], seed: 2, sizes: [50], fps: 12,
    interactive: 'Tap wheels to spin them, tap the bowl for bubbles or props to wake them; drag to hand-spin the tyres, stir the water, or guide sparks.',
    recipe: 'A bicycle tuned in a working shop — upside down in a timber shed, brick alley or garden veranda, or clamped upright in a garage repair stand. Road, Cruiser, BMX and High-Wheeler frames spin while a punctured tube bubbles in an enamel basin alongside a radio, floor pump, shop cat or robin. Tap or drag wheels, bowl, and props. Rare 1/400 Legendaries: Solspire Velodrome, Damascus Torque, Midnight Neon.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Bicycle Repair', ['Solspire Velodrome', 'Damascus Torque', 'Midnight Neon']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard seeded draws (identical whether leg is null or non-null so R never shifts)
      const seed = R.int(1, 99999);
      const bikeK = chooseU(g, mixU(seed, 40), 'Road', [['Road', 36], ['Cruiser', 28], ['BMX', 22], ['High-Wheeler', 14]]);
      const frameK = chooseU(g, mixU(seed, 41), 'Crimson', [['Crimson', 32], ['Teal', 22], ['Mustard', 20], ['Cobalt', 16], ['Celadon', 10]]);
      const shopK = chooseU(g, mixU(seed, 42), 'Shed', [['Shed', 38], ['Alley', 26], ['Garage', 22], ['Veranda', 14]]);
      const lightK = chooseU(g, mixU(seed, 43), 'Afternoon', [['Afternoon', 36], ['Morning', 26], ['Evening', 22], ['Rainstorm', 16]]);
      const extraK = g.home ? 'Radio' : wpick(R, [['Radio', 44], ['Floor Pump', 28], ['Shop Cat', 18], ['Robin', 10]]);
      const radioK = choose(g, R, 'Cream', [['Cream', 2], ['Red', 1], ['Wood', 2]]);
      const SK = GB_SKIN[g.home ? 0 : R.int(0, 3)];
      const spokes = g.home ? 14 : R.pick([12, 14, 16, 18]);
      const bowlHue = g.home ? '#264a8c' : R.pick(['#264a8c', '#9a3228', '#2a6a5a']);
      const catCoat = R.int(0, 1);
      const offC = g.home ? 2.2 : R.range(0, 9);
      const initAng = R.range(0, TAU);
      const initRear = R.range(0, TAU);

      // Legendary-specific traits rolled strictly from leg.R
      let legTraits = null;
      const rf = !leg ? rareOf(g, 'Bicycle Repair', 'Brass Bell', 'Monarch Butterfly') : null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          const atmoK = wpick(LR, [['Zenith Azure', 40], ['Golden Dawn', 34], ['Stratos Dusk', 26]]);
          const spireK = wpick(LR, [['Solar Sails', 38], ['Aero Dome', 34], ['Wind Turbines', 28]]);
          const driveK = wpick(LR, [['Mag-Ring', 38], ['Solar Stream', 34], ['Ion Spokes', 28]]);
          legTraits = { atmoK, spireK, driveK, solSeed: LR.int(1, 9999) };
          T(g, 'Bike', bikeK); T(g, 'Atmosphere', atmoK); T(g, 'Spire', spireK); T(g, 'Drive', driveK);
        } else if (leg.id === 1) {
          const patK = wpick(LR, [['Raindrop Steel', 40], ['Feather Fold', 34], ['Ladder Twist', 26]]);
          const temperK = wpick(LR, [['Arc White', 38], ['Forge Ember', 34], ['Cobalt Blue', 28]]);
          const forgeK = wpick(LR, [['Damascus Monolith', 38], ['Quench Pillars', 34], ['Blade Rack', 28]]);
          legTraits = { patK, temperK, forgeK, damSeed: LR.int(1, 9999) };
          T(g, 'Bike', bikeK); T(g, 'Pattern', patK); T(g, 'Temper', temperK); T(g, 'Forge', forgeK);
        } else {
          const neonK = wpick(LR, [['Magenta & Cyan', 40], ['Sunset & Violet', 34], ['Aqua & Tangerine', 26]]);
          const backK = wpick(LR, [['Skyline', 38], ['Grid Horizon', 34], ['Rain Alley', 28]]);
          const fxK = wpick(LR, [['Holo Rings', 38], ['Starlight', 34], ['Lightning', 28]]);
          legTraits = { neonK, backK, fxK, citySeed: LR.int(1, 9999) };
          T(g, 'Bike', bikeK); T(g, 'Neon', neonK); T(g, 'Backdrop', backK); T(g, 'FX', fxK);
        }
      } else {
        T(g, 'Bike', bikeK); T(g, 'Frame', frameK); T(g, 'Shop', shopK); T(g, 'Light', lightK); T(g, 'Extra', extraK);
        T(g, 'Rare Find', rf.label);
      }

      // ---- Bike geometry (supports both upside-down on floor AND upright on stand / hover) ----
      const upright = (!leg && shopK === 'Garage') || (leg && (leg.id === 0 || leg.id === 2));
      const floorY = leg && leg.id === 2 ? 38 : leg && leg.id === 0 ? 39 : upright ? 41 : 39;
      function buildGeom() {
        if (!upright) {
          if (bikeK === 'High-Wheeler') {
            return {
              RH: [11.5, 28.5], rR: 5.5, FH: [33.0, 20.5], fR: 12.6,
              BB: [33.0, 20.5], SC: [22.0, 35.0], HT: [33.0, 34.5], HB: [33.0, 32.8],
              saddleY: floorY - 1, barY: floorY - 1, high: true,
            };
          }
          if (bikeK === 'BMX') {
            return {
              RH: [14.0, 24.5], rR: 8.6, FH: [35.8, 24.5], fR: 8.6,
              BB: [22.5, 24.5], SC: [20.5, 33.5], HT: [32.2, 33.2], HB: [33.0, 30.2],
              saddleY: floorY - 1, barY: floorY - 1, high: false,
            };
          }
          if (bikeK === 'Cruiser') {
            return {
              RH: [12.5, 22.8], rR: 9.8, FH: [36.8, 22.8], fR: 9.8,
              BB: [22.2, 22.2], SC: [19.5, 33.8], HT: [32.8, 33.8], HB: [33.8, 30.6],
              saddleY: floorY - 1, barY: floorY - 1, high: false,
            };
          }
          return {
            RH: [12.5, 22.2], rR: 10.2, FH: [36.8, 22.2], fR: 10.2,
            BB: [21.8, 21.4], SC: [19.4, 33.6], HT: [33.2, 33.6], HB: [34.0, 30.2],
            saddleY: floorY - 1, barY: floorY - 1, high: false,
          };
        } else {
          const baseY = leg && leg.id === 2 ? 25.0 : leg && leg.id === 0 ? 24.5 : 27.5;
          if (bikeK === 'High-Wheeler') {
            return {
              RH: [11.5, baseY + 4.0], rR: 5.2, FH: [32.5, baseY - 2.2], fR: 11.8,
              BB: [32.5, baseY - 2.2], SC: [22.0, baseY - 12.2], HT: [32.5, baseY - 14.5], HB: [32.5, baseY - 12.5],
              saddleY: baseY - 14.5, barY: baseY - 16.0, high: true,
            };
          }
          if (bikeK === 'BMX') {
            return {
              RH: [14.0, baseY + 0.5], rR: 8.2, FH: [35.5, baseY + 0.5], fR: 8.2,
              BB: [22.5, baseY + 0.5], SC: [20.5, baseY - 8.2], HT: [32.0, baseY - 8.2], HB: [32.8, baseY - 5.4],
              saddleY: baseY - 11.2, barY: baseY - 12.8, high: false,
            };
          }
          if (bikeK === 'Cruiser') {
            return {
              RH: [12.8, baseY], rR: 9.2, FH: [36.4, baseY], fR: 9.2,
              BB: [22.0, baseY + 0.6], SC: [19.5, baseY - 9.8], HT: [32.5, baseY - 9.8], HB: [33.5, baseY - 6.8],
              saddleY: baseY - 12.8, barY: baseY - 13.6, high: false,
            };
          }
          return {
            RH: [12.8, baseY], rR: 9.5, FH: [36.5, baseY], fR: 9.5,
            BB: [21.8, baseY + 0.8], SC: [19.4, baseY - 10.2], HT: [33.0, baseY - 10.2], HB: [33.8, baseY - 7.0],
            saddleY: baseY - 13.2, barY: baseY - 12.2, high: false,
          };
        }
      }
      const G = buildGeom();
      const { RH, FH, BB, SC, HT, HB, rR, fR } = G;

      // Helper to draw curved frame backbone / cruiser tube
      function drawCurve(L, ax, ay, mx, my, bx, by, r, T4) {
        const segs = 6;
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs, u1 = (i + 1) / segs;
          const x0 = (1 - u0) * (1 - u0) * ax + 2 * (1 - u0) * u0 * mx + u0 * u0 * bx;
          const y0 = (1 - u0) * (1 - u0) * ay + 2 * (1 - u0) * u0 * my + u0 * u0 * by;
          const x1 = (1 - u1) * (1 - u1) * ax + 2 * (1 - u1) * u1 * mx + u1 * u1 * bx;
          const y1 = (1 - u1) * (1 - u1) * ay + 2 * (1 - u1) * u1 * my + u1 * u1 * by;
          limb(L, x0, y0, x1, y1, r, T4);
        }
      }

      // Draw a bike frame into a layer with custom tube/metal/saddle/ink palettes
      function drawBikeFrame(L, T4, metal, sad, inkCol, opts = {}) {
        const tube = (a, b, r = 1.0) => limb(L, a[0], a[1], b[0], b[1], r, [T4[1], T4[2], T4[3], T4[4] || 0]);
        const up = upright ? -1 : 1; // +1 goes toward floor when upside-down, -1 goes toward sky when upright

        if (!G.high) {
          // Chainring & chain
          const crR = bikeK === 'BMX' ? 2.6 : 3.2;
          K.ell(L, BB[0], BB[1], crR, crR, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.65 ? metal[(x + y) & 1 ? 1 : 2] : r > 0.32 ? 0 : metal[2]; });
          X.line(L, BB[0], BB[1] - crR + 0.3, RH[0], RH[1] - 1.3, (x, y) => put(L, x, y, (x & 1) ? metal[1] : metal[2]));
          X.line(L, BB[0], BB[1] + crR - 0.3, RH[0], RH[1] + 1.3, (x, y) => put(L, x, y, (x & 1) ? metal[1] : metal[2]));
          // Rear triangle
          tube(RH, SC, 0.8);
          tube(RH, BB, 0.85);
          // Main triangle
          tube(BB, SC, 1.1);
          if (bikeK === 'Cruiser') {
            drawCurve(L, SC[0], SC[1], (SC[0] + HT[0]) * 0.5, SC[1] - up * 3.6, HT[0], HT[1], 1.0, [T4[1], T4[2], T4[3], T4[4] || 0]);
            drawCurve(L, BB[0], BB[1], (BB[0] + HB[0]) * 0.5 + 1, BB[1] + up * 2.5, HB[0], HB[1], 1.15, [T4[1], T4[2], T4[3], T4[4] || 0]);
          } else {
            tube(SC, HT, 1.0);
            tube(HB, BB, 1.15);
          }
          tube(HT, HB, 1.2);
          tube(HB, FH, 0.85);
        } else {
          // High-Wheeler curved backbone from tiny rear hub sweeping to giant front fork crown
          drawCurve(L, RH[0], RH[1], (RH[0] + HT[0]) * 0.45, SC[1] + up * 0.8, HT[0], HT[1], 1.15, [T4[1], T4[2], T4[3], T4[4] || 0]);
          tube(HT, FH, 1.05);
        }

        // Cruiser fenders hugging wheel arcs
        if (bikeK === 'Cruiser' && !opts.noFender) {
          for (const [cx, cy, rr] of [[RH[0], RH[1], rR], [FH[0], FH[1], fR]]) {
            for (let a = -0.8; a <= 0.8; a += 0.12) {
              const phi = (upright ? -Math.PI / 2 : Math.PI / 2) + a;
              put(L, Math.round(cx + Math.cos(phi) * (rr + 1.1)), Math.round(cy + Math.sin(phi) * (rr + 1.1)), T4[3]);
              put(L, Math.round(cx + Math.cos(phi) * (rr + 1.8)), Math.round(cy + Math.sin(phi) * (rr + 1.8)), T4[2]);
            }
          }
        }

        // Seatpost & saddle
        const spX = SC[0] - 0.5, spY = G.saddleY - up * 1.4;
        limb(L, SC[0], SC[1], spX, spY, 0.72, [metal[0], metal[1], metal[2], 0]);
        const sx0 = Math.round(spX - 3.6), sx1 = Math.round(spX + 3.4), sy = Math.round(G.saddleY);
        for (let x = sx0; x <= sx1; x++) {
          const v = (x - sx0) / Math.max(1, sx1 - sx0);
          put(L, x, sy, sad[2]);
          put(L, x, sy - up, v < 0.5 ? sad[3] : sad[1]);
          if (v < 0.35 && bikeK === 'Cruiser') put(L, x, sy - up * 2, sad[2]);
        }

        // Stem & Handlebars
        const stX = HT[0] + 0.3, stY = HT[1] + up * 2.3;
        limb(L, HT[0], HT[1], stX, stY, 0.75, [metal[0], metal[1], metal[2], 0]);
        const tape = [sad[1], sad[2], sad[3], 0];
        if (bikeK === 'Road') {
          const a = [stX + 2.0, stY + up * 0.4], b = [stX + 3.8, stY - up * 1.2], c2 = [stX + 3.3, stY - up * 3.4], e = [stX + 1.2, stY - up * 3.1];
          limb(L, stX, stY, a[0], a[1], 0.75, [metal[0], metal[1], metal[2], 0]);
          limb(L, a[0], a[1], b[0], b[1], 0.8, tape);
          limb(L, b[0], b[1], c2[0], c2[1], 0.8, tape);
          limb(L, c2[0], c2[1], e[0], e[1], 0.75, tape);
        } else if (bikeK === 'BMX') {
          const a = [stX - 3.8, stY + up * 1.6], b = [stX + 2.8, stY + up * 1.6];
          limb(L, stX, stY, a[0], a[1], 0.85, [metal[0], metal[1], metal[2], 0]);
          limb(L, stX, stY, b[0], b[1], 0.85, [metal[0], metal[1], metal[2], 0]);
          limb(L, a[0] + 1, stY + up * 0.7, b[0] - 1, stY + up * 0.7, 0.75, [T4[2], T4[3], T4[4] || T4[3], 0]); // crossbar pad
          limb(L, a[0], a[1], a[0] - 1.2, a[1], 0.95, tape);
        } else if (bikeK === 'Cruiser') {
          const a = [stX - 1.2, stY + up * 1.2], b = [stX - 6.0, stY + up * 0.7];
          limb(L, stX, stY, a[0], a[1], 0.75, [metal[0], metal[1], metal[2], 0]);
          limb(L, a[0], a[1], b[0], b[1], 0.75, [metal[0], metal[1], metal[2], 0]);
          limb(L, b[0] + 1.2, b[1], b[0] - 0.5, b[1], 0.95, tape);
        } else {
          // High-Wheeler moustache bar
          limb(L, stX - 3.2, stY + up * 0.6, stX + 3.2, stY + up * 0.6, 0.75, [metal[0], metal[1], metal[2], 0]);
          put(L, Math.round(stX - 3.5), Math.round(stY + up * 0.2), sad[3]);
          put(L, Math.round(stX + 3.5), Math.round(stY + up * 0.2), sad[3]);
        }

        // Rear hub + cog
        K.ell(L, RH[0], RH[1], 1.5, 1.5, (x, y, nx, ny) => (nx + ny < 0 ? metal[3] : metal[1]));
        if (!G.high) K.ell(L, RH[0], RH[1], 2.1, 2.1, (x, y, nx, ny) => (nx * nx + ny * ny > 0.42 ? metal[(x + y) & 1 ? 1 : 3] : 0));
        if (bikeK === 'BMX') {
          rect(L, Math.round(RH[0]) - 2, Math.round(RH[1]) - 1, 2, 2, metal[3]); // axle peg
        }
        return inkCol ? inkOf(n, L, inkCol) : cellsOf(n, dst => { for (let i = 0; i < n * n; i++) dst.d[i] = L.d[i]; });
      }

      // Draw spinning cranks + pedals at BB (dynamic so tapping rear wheel turns the pedals!)
      function drawCrank(dst, bb, a, metal, inkCol) {
        const len = bikeK === 'BMX' ? 3.2 : 3.8;
        const dx = Math.cos(a) * len, dy = Math.sin(a) * len;
        X.line(dst, bb[0], bb[1], bb[0] + dx, bb[1] + dy, metal[2]);
        X.line(dst, bb[0], bb[1], bb[0] - dx, bb[1] - dy, metal[1]);
        const px1 = Math.round(bb[0] + dx), py1 = Math.round(bb[1] + dy);
        const px2 = Math.round(bb[0] - dx), py2 = Math.round(bb[1] - dy);
        rect(dst, px1 - 1, py1, 3, 1, metal[3]);
        rect(dst, px2 - 1, py2, 3, 1, metal[2]);
        if (inkCol) { put(dst, px1 - 2, py1, inkCol); put(dst, px1 + 2, py1, inkCol); }
        put(dst, Math.round(bb[0]), Math.round(bb[1]), metal[3]);
      }

      // Helper for folded Damascus steel grain wave in 0..1 (broad, unmistakable flowing steel strata)
      function damascusWave(x, y, pat, s) {
        const ph = (s % 29) * 0.21;
        if (pat === 'Raindrop Steel') {
          const warp = Math.sin(x * 0.19 + ph) * 1.4 + Math.cos(y * 0.21 - ph) * 1.2;
          const r1 = Math.hypot((x - 17) * 0.78, (y - 19) * 0.88);
          const r2 = Math.hypot((x - 35) * 0.78, (y - 23) * 0.88);
          const w = Math.sin(r1 * 0.72 + warp) * 0.58 + Math.sin(r2 * 0.78 - warp * 0.7) * 0.42;
          return 0.5 + 0.5 * w;
        }
        if (pat === 'Feather Fold') {
          const ax = Math.abs(x - 24.5);
          const w = Math.sin(y * 0.56 - ax * 0.44 + Math.sin(ax * 0.26 + ph) * 1.8);
          return 0.5 + 0.5 * w;
        }
        // Ladder Twist: crisp diagonal folded Damascus bands
        const u = x * 0.36 + y * 0.26;
        const w = Math.sin(u * 1.05 + Math.sin((x - y) * 0.22 + ph) * 1.9);
        return 0.5 + 0.5 * w;
      }

      // =======================================================================================================
      // LEGENDARY 0: SOLSPIRE VELODROME (Futuristic Solarpunk Sky-Spire — white ceramic curves, teal glass, solar sails)
      // =======================================================================================================
      if (leg && leg.id === 0) {
        const SP = BR_LEG_SOLSPIRE[legTraits.atmoK];
        const ink = SP.ink;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };

        // Deep rich high-altitude atmospheric sky gradient (calm mid-dark backdrop so white ceramic pops!)
        for (let y = 0; y < floorY; y++) for (let x = 0; x < n; x++) {
          const v = y / floorY;
          bg[y * n + x] = SP.sky[clamp(Math.floor(v * 3.3 + X.dith4(x, y) * 0.65), 0, 3)];
        }
        // Low sunlit horizon cloud band just above the terrace edge (kept low so wheels stay razor-clear!)
        for (let x = 0; x < n; x++) {
          const cy = floorY - 3 - Math.round(Math.sin(x * 0.21 + legTraits.solSeed) * 1.6 + Math.cos(x * 0.47) * 1.0);
          for (let y = cy; y < floorY; y++) {
            bg[y * n + x] = y === cy ? SP.sky[4] : mix(SP.sky[3], SP.ceramic[2], 0.45);
          }
        }
        // Atmospheric distant sky-spire silhouettes (lower contrast haze for depth behind the hero bike)
        for (const [sx, sh, sw] of [[9, 15, 3], [25, 13, 4], [40, 16, 3]]) {
          for (let y = floorY - sh; y < floorY; y++) {
            const u = (y - (floorY - sh)) / sh;
            const hw = Math.max(1, Math.round(sw * (0.25 + u * 0.7)));
            for (let x = sx - hw; x <= sx + hw; x++) {
              if (x < 0 || x >= n) continue;
              bg[y * n + x] = (y % 4 === 0 && x === sx) ? SP.glass[2] : (x < sx ? SP.sky[3] : SP.sky[2]);
            }
          }
          put(g0, sx, floorY - sh - 1, SP.glass[3]);
        }

        // Architectural Spire variations (Solar Sails / Aero Dome / Wind Turbines)
        if (legTraits.spireK === 'Solar Sails') {
          // Sweeping gleaming white ceramic sky-spire flank arches with glowing teal energy glass inlays
          for (let y = 0; y < floorY; y++) {
            const curveL = Math.round(4.6 - Math.sin((y / floorY) * Math.PI) * 2.0);
            const curveR = Math.round(n - 5.6 + Math.sin((y / floorY) * Math.PI) * 2.0);
            for (let x = 0; x <= curveL; x++) put(g0, x, y, x === curveL ? SP.ceramic[4] : x === curveL - 1 ? SP.glass[3] : x === curveL - 2 ? SP.glass[2] : SP.ceramic[x < 2 ? 1 : 2]);
            for (let x = curveR; x < n; x++) put(g0, x, y, x === curveR ? SP.ceramic[4] : x === curveR + 1 ? SP.glass[3] : x === curveR + 2 ? SP.glass[2] : SP.ceramic[x > n - 3 ? 1 : 2]);
            put(g0, curveL + 1, y, ink); put(g0, curveR - 1, y, ink);
          }
        } else if (legTraits.spireK === 'Aero Dome') {
          // Grand sweeping curved white ceramic geodesic dome arch framing the velodrome bay
          K.ell(g0, 24.5, floorY + 2, 26.5, 36, (x, y, nx, ny) => {
            if (y >= floorY) return 0;
            const r = Math.sqrt(nx * nx + ny * ny);
            if (r > 0.91 && r <= 1.0) return r < 0.94 ? SP.ceramic[4] : SP.ceramic[2];
            if (r > 0.84 && r <= 0.91) return ((x + y) % 5 === 0) ? SP.ceramic[3] : SP.glass[2];
            if (r > 0.81 && r <= 0.84) return SP.glass[3];
            return 0;
          });
          // Hanging sky-spire conservatory energy prisms on upper flanks
          for (const bx of [5, 7, 42, 44]) {
            for (let dy = 0; dy < 4; dy++) put(g0, bx, 9 + dy, dy & 1 ? SP.glass[3] : SP.glass[2]);
          }
        } else {
          // Wind Turbines: twin sleek sky-spire pylons tucked cleanly on outer flanks above handlebars
          for (const [px, py] of [[5, 6], [44, 6]]) {
            for (let y = py; y < floorY; y++) {
              const w = y > floorY - 7 ? 1 : 0;
              for (let dx = -w; dx <= w; dx++) put(g0, px + dx, y, dx <= 0 ? SP.ceramic[3] : SP.ceramic[1]);
              if (y % 5 === 0) put(g0, px, y, SP.glass[3]);
            }
            K.ell(g0, px, py, 1.8, 1.8, (x, y, nx, ny) => (nx + ny < 0 ? SP.ceramic[4] : SP.glass[3]));
          }
        }

        // Sleek dark-cobalt & ceramic-trimmed terrace deck so white bike & glowing teal pads POP!
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          const v = (y - floorY) / (n - floorY);
          const seam = (Math.abs(x - 25) === 12 || y === floorY + 6);
          bg[y * n + x] = seam ? SP.glass[2] : (v < 0.35 ? SP.glass[0] : SP.sky[0]);
        }
        // Gleaming white ceramic-alloy terrace parapet rail & glowing teal energy strip
        for (let x = 0; x < n; x++) {
          put(g0, x, floorY, SP.ceramic[4]);
          put(g0, x, floorY + 1, SP.ceramic[2]);
          put(g0, x, floorY + 2, SP.glass[3]);
          put(g0, x, floorY + 3, ink);
        }
        // Mag-lev induction emitter pads directly beneath rear & front tyres
        for (const [px, pr] of [[RH[0], rR * 0.65], [FH[0], fR * 0.68]]) {
          K.ell(g0, px, floorY + 3.4, pr, 1.6, (x, y, nx, ny) => {
            const r = nx * nx + ny * ny;
            return r > 0.55 ? SP.glass[4] : r > 0.22 ? SP.glass[3] : SP.glass[1];
          });
        }
        // Prebake subtle teal energy-glass ambient aura & solar top-glint
        K.glow(g0, FH[0], FH[1], fR + 4, SP.glass[2], 3, 0.22);
        K.glow(g0, RH[0], RH[1], rR + 3, SP.glass[2], 3, 0.16);
        K.glow(g0, 25, 6, 12, SP.gold[3], 3, 0.15);

        // Precompute gleaming ceramic-alloy & glowing teal energy-glass rims with crisp outer ink silhouette
        const solRim = (cx, cy, rr) => {
          const L = K.layer(n);
          K.ell(L, cx, cy, rr + 0.5, rr + 0.5, (x, y, nx, ny) => {
            const r = Math.sqrt(nx * nx + ny * ny) * (rr + 0.5);
            if (r > rr - 0.9) return nx + ny < -0.3 ? SP.ceramic[4] : nx + ny > 0.65 ? SP.ceramic[1] : SP.ceramic[3];
            if (r > rr - 2.1) return nx + ny < -0.2 ? SP.glass[4] : SP.glass[3];
            if (r > rr - 2.7) return SP.glass[2];
            return 0;
          });
          return inkOf(n, L, ink);
        };
        const rimR = solRim(RH[0], RH[1], rR), rimF = solRim(FH[0], FH[1], fR);
        const solTube = [SP.ceramic[0], SP.ceramic[2], SP.ceramic[3], SP.ceramic[4], SP.glass[4]];
        const solMetal = [SP.gold[1], SP.gold[2], SP.gold[3], SP.gold[4]];
        const solSad = [SP.glass[0], SP.glass[1], SP.glass[2], SP.glass[4]];
        const frameCells = drawBikeFrame(K.layer(n), solTube, solMetal, solSad, ink);

        // Sleek circular glowing teal hydro-diagnostic ring on bottom-left terrace deck
        const bwx = 10, bwy = floorY + 5.6;
        const basinCells = (() => {
          const L = K.layer(n);
          K.ell(L, bwx, bwy + 0.3, 7.6, 3.0, (x, y, nx, ny) => {
            const r = nx * nx + ny * ny;
            if (r > 0.62) return ny < 0 ? SP.ceramic[4] : SP.ceramic[2];
            if (r > 0.42) return SP.glass[4];
            return SP.glass[1];
          });
          return inkOf(n, L, ink);
        })();

        // Helper for drawing a sleek translucent floating solar sail kite with crisp gold ribs
        function drawSolarSail(cx, cy, sw, sh, phase) {
          const bob = Math.sin(phase) * 1.0;
          const y0 = cy + bob;
          for (let dy = -sh; dy <= sh; dy++) {
            const u = 1 - Math.abs(dy) / (sh + 0.5);
            const hw = Math.round(sw * u);
            for (let dx = -hw; dx <= hw; dx++) {
              const edge = Math.abs(dx) === hw || Math.abs(dy) === sh;
              const rib = dx === 0 || dy === 0;
              put(g, Math.round(cx + dx), Math.round(y0 + dy), edge ? SP.gold[4] : rib ? SP.ceramic[4] : (dx + dy < 0 ? SP.glass[4] : SP.glass[3]));
            }
          }
          put(g, Math.round(cx), Math.round(y0 + sh + 1), SP.gold[3]);
          put(g, Math.round(cx), Math.round(y0 + sh + 2), SP.glass[3]);
        }

        let last = 0, ang = initAng, rAng = initRear, w = 8.5, rw = 3.2, surge = 0, tapN = 0;
        let prevDX = -1, prevDY = -1;
        const sparks = [], pulses = [];
        return (t) => {
          const dt = clamp(t - last, 0, 0.25); last = t;
          const tt = t + offC;
          for (const tp of g.input.taps()) {
            tapN++;
            const tx = tp.x * n, ty = tp.y * n;
            const dF = Math.hypot(tx - FH[0], ty - FH[1]);
            const dR = Math.hypot(tx - RH[0], ty - RH[1]);
            const dB = Math.hypot(tx - bwx, ty - bwy);
            if (dB < 9) {
              surge = 1.6;
              w = Math.min(24, w + 9);
            } else if (dR < rR + 5 && dR < dF) {
              rw = Math.min(22, rw + 12);
            } else {
              w = Math.min(26, w + 13);
            }
            pulses.push({ x: tx, y: ty, age: 0 });
            if (pulses.length > 4) pulses.shift();
            for (let k = 0; k < 8; k++) {
              const a = K.hash(k, tapN, legTraits.solSeed) * TAU;
              const spd = 10 + K.hash(k + 9, tapN, legTraits.solSeed) * 14;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 5, age: 0, gold: k & 1 });
            }
            if (sparks.length > 32) sparks.splice(0, sparks.length - 32);
          }
          if (g.input.down && g.input.inside) {
            const mx = g.input.x * n, my = g.input.y * n;
            const vx = prevDX >= 0 ? (mx - prevDX) / Math.max(0.02, dt) : 0;
            const vy = prevDY >= 0 ? (my - prevDY) / Math.max(0.02, dt) : 0;
            prevDX = mx; prevDY = my;
            const dF = Math.hypot(mx - FH[0], my - FH[1]), dR = Math.hypot(mx - RH[0], my - RH[1]);
            if (dF < fR + 7) {
              const rx = mx - FH[0], ry = my - FH[1], rr = Math.hypot(rx, ry) || 1;
              const tang = (rx * vy - ry * vx) / (rr * rr);
              w = Math.abs(vx) + Math.abs(vy) > 5 ? clamp(lerp(w, tang * 1.5, clamp(dt * 10, 0, 1)), -24, 24) : lerp(w, 17, clamp(dt * 6, 0, 1));
            } else if (dR < rR + 7) {
              const rx = mx - RH[0], ry = my - RH[1], rr = Math.hypot(rx, ry) || 1;
              const tang = (rx * vy - ry * vx) / (rr * rr);
              rw = Math.abs(vx) + Math.abs(vy) > 5 ? clamp(lerp(rw, tang * 1.5, clamp(dt * 10, 0, 1)), -22, 22) : lerp(rw, 15, clamp(dt * 6, 0, 1));
            } else {
              surge = Math.max(surge, 1.0);
              w = lerp(w, 16, clamp(dt * 4, 0, 1));
            }
          } else {
            prevDX = -1; prevDY = -1;
          }
          surge = Math.max(0, surge - dt * 1.0);
          w = lerp(w, 5.2 + surge * 4, clamp(dt * 0.45, 0, 1));
          rw = lerp(rw, 2.4 + surge * 3, clamp(dt * 0.45, 0, 1));
          ang += w * dt; rAng += rw * dt;

          d.set(bg);

          // Dynamic Spire sky elements
          if (legTraits.spireK === 'Solar Sails') {
            drawSolarSail(15 + Math.sin(tt * 0.5) * 1.5, 6.5, 5, 2.5, tt * 1.4);
            drawSolarSail(35 + Math.cos(tt * 0.42) * 1.4, 5.5, 4, 2.0, tt * 1.7 + 2.1);
            drawSolarSail(25 + Math.sin(tt * 0.35 + 1) * 1.0, 3.5, 2.5, 1.5, tt * 1.2 + 4.0);
          } else if (legTraits.spireK === 'Wind Turbines') {
            for (const [px, py, rad, dir] of [[5, 6, 4.8, 1], [44, 6, 4.6, -1]]) {
              for (let k = 0; k < 3; k++) {
                const a = tt * 1.6 * dir + (k / 3) * TAU;
                X.line(g, px, py, px + Math.cos(a) * rad, py + Math.sin(a) * rad, SP.ceramic[4]);
                put(g, Math.round(px + Math.cos(a) * rad), Math.round(py + Math.sin(a) * rad), SP.glass[4]);
              }
              put(g, px, py, SP.gold[4]);
            }
          } else {
            // Aero Dome: shimmering skylight solar glints & floating high-altitude solar motes
            for (let i = 0; i < 6; i++) {
              const u = frac(tt * 0.22 + i / 6);
              const mx = Math.round(10 + u * 30), my = Math.round(5 + Math.sin(u * Math.PI) * 4 + (i & 1) * 2);
              put(g, mx, my, i & 1 ? SP.gold[4] : SP.glass[4]);
            }
          }

          // Solar Stream sunbeams & drifting golden charge motes (when rolled)
          if (legTraits.driveK === 'Solar Stream') {
            for (let i = 0; i < 8; i++) {
              const u = frac(tt * 0.28 + i * 0.125);
              const mx = Math.round(6 + u * 36 + Math.sin(tt * 1.5 + i) * 2);
              const my = Math.round(4 + u * 28);
              put(g, mx, my, i & 1 ? SP.gold[4] : SP.glass[4]);
            }
          }

          // Mag-lev lift pillars under both tyres (vertical shimmering teal induction lines)
          for (const [hx2, hy2, rad] of [[RH[0], RH[1], rR], [FH[0], FH[1], fR]]) {
            const topY = Math.round(hy2 + rad + 1);
            for (let y = topY; y < floorY + 3; y++) {
              const pulse = ((y - Math.floor(tt * 10)) & 3) === 0;
              put(g, Math.round(hx2 - 2), y, pulse ? SP.glass[4] : SP.glass[2]);
              put(g, Math.round(hx2 + 2), y, pulse ? SP.glass[4] : SP.glass[2]);
              if (pulse) put(g, Math.round(hx2), y, SP.glass[3]);
            }
          }

          // Mag-Ring Drive FX: orbiting luminous teal & gold slipstream rings
          if (legTraits.driveK === 'Mag-Ring') {
            const mr = fR + 2.2;
            for (let k = 0; k < 10; k++) {
              const a = ang * 0.7 + k * 0.22;
              put(g, Math.round(FH[0] + Math.cos(a) * mr), Math.round(FH[1] + Math.sin(a) * mr), k > 6 ? SP.gold[4] : SP.glass[4]);
            }
            const pr = 3 + frac(tt * 1.1) * 5;
            put(g, Math.round(FH[0] - pr), floorY + 3, SP.glass[4]);
            put(g, Math.round(FH[0] + pr), floorY + 3, SP.glass[4]);
          }

          // Wheels: ceramic & teal energy-glass rims + dynamic aero spokes
          stamp(g, rimR); stamp(g, rimF);
          const spN = legTraits.driveK === 'Ion Spokes' ? 6 : 8;
          for (let k = 0; k < spN; k++) {
            const a1 = rAng + (k / spN) * TAU, a2 = ang + (k / spN) * TAU;
            const c1 = legTraits.driveK === 'Ion Spokes' ? SP.glass[3] : SP.ceramic[3];
            const c2 = legTraits.driveK === 'Ion Spokes' ? (k & 1 ? SP.glass[4] : SP.glass[3]) : (k & 1 ? SP.glass[4] : SP.ceramic[4]);
            X.line(g, RH[0] + Math.cos(a1) * 1.6, RH[1] + Math.sin(a1) * 1.6, RH[0] + Math.cos(a1) * (rR - 2.3), RH[1] + Math.sin(a1) * (rR - 2.3), c1);
            X.line(g, FH[0] + Math.cos(a2) * 1.6, FH[1] + Math.sin(a2) * 1.6, FH[0] + Math.cos(a2) * (fR - 2.3), FH[1] + Math.sin(a2) * (fR - 2.3), c2);
          }
          // Glowing teal persistence arc inside front rim + gold/teal hub cores
          for (let k = 0; k < 7; k++) {
            const a = ang - k * 0.19;
            put(g, Math.round(FH[0] + Math.cos(a) * (fR - 1.5)), Math.round(FH[1] + Math.sin(a) * (fR - 1.5)), k < 3 ? SP.glass[4] : SP.gold[4]);
          }
          stamp(g, frameCells);
          drawCrank(g, BB, rAng * 0.8, solMetal, ink);
          K.ell(g, FH[0], FH[1], 1.7, 1.7, (x, y, nx, ny) => (nx + ny < 0 ? SP.glass[4] : SP.gold[3]));
          K.ell(g, RH[0], RH[1], 1.5, 1.5, (x, y, nx, ny) => (nx + ny < 0 ? SP.glass[4] : SP.gold[3]));

          // Hydro-diagnostic energy ring & levitating teal/gold droplets
          stamp(g, basinCells);
          const bN = surge > 0.1 ? 6 : 4;
          for (let i = 0; i < bN; i++) {
            const u = frac(tt * (surge > 0.1 ? 1.5 : 0.85) + i / bN);
            const px = Math.round(bwx + Math.sin(u * 6 + i * 1.9) * 3.2), py = Math.round(bwy - u * (surge > 0.1 ? 9 : 6.5));
            put(g, px, py, u < 0.45 ? SP.glass[4] : SP.gold[4]);
            if (u < 0.35) put(g, px + 1, py, SP.glass[3]);
          }
          if (legTraits.driveK === 'Ion Spokes') {
            const ry = Math.round(bwy - 2 - frac(tt * 0.9) * 6);
            for (let dx = -3; dx <= 3; dx += 2) put(g, bwx + dx, ry, SP.glass[4]);
          }
          if (surge > 0.2) {
            X.line(g, bwx + 3, bwy - 2, FH[0] - 2, FH[1] + 2, SP.glass[4]);
          }

          // Expanding tap pulse rings + solar/teal sparks + magnetic drag cursor
          for (let i = pulses.length - 1; i >= 0; i--) {
            const p = pulses[i]; p.age += dt;
            if (p.age > 0.65) { pulses.splice(i, 1); continue; }
            const rr = 1.5 + p.age * 16;
            for (let k = 0; k < 12; k++) {
              const a = (k / 12) * TAU + p.age * 2;
              put(g, Math.round(p.x + Math.cos(a) * rr), Math.round(p.y + Math.sin(a) * rr), p.age < 0.3 ? SP.glass[4] : SP.gold[4]);
            }
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.age += dt;
            if (sp.age > 0.75) { sparks.splice(i, 1); continue; }
            sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 20 * dt;
            put(g, Math.round(sp.x), Math.round(sp.y), sp.gold ? SP.gold[4] : SP.glass[4]);
          }
          if (g.input.down && g.input.inside) {
            const mx = Math.round(g.input.x * n), my = Math.round(g.input.y * n);
            for (let k = 0; k < 8; k++) {
              const a = (k / 8) * TAU + tt * 5;
              put(g, Math.round(mx + Math.cos(a) * 2.5), Math.round(my + Math.sin(a) * 2.5), k & 1 ? SP.glass[4] : SP.gold[4]);
            }
            put(g, mx, my, SP.ceramic[4]);
          }
        };
      }

      // =======================================================================================================
      // LEGENDARY 1: DAMASCUS TORQUE (Metal · Forged Damascus Steel — rippled layered steel, razor silver edges, dark slate)
      // =======================================================================================================
      if (leg && leg.id === 1) {
        const DM = BR_LEG_DAMASCUS[legTraits.patK];
        const TP = BR_LEG_DAM_TEMPER[legTraits.temperK];
        const ST = DM.steel, SL = DM.slate, ink = DM.ink;
        const pat = legTraits.patK, dSeed = legTraits.damSeed;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };

        // Deep dark-slate forged bay wall with cold overhead arc-light falloff
        for (let y = 0; y < floorY; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot((x - 25) * 0.88, (y - 14) * 1.05);
          const v = clamp(1 - dist / 36, 0, 1);
          const seam = (x % 12 === 0 || y % 12 === 0) ? -1 : 0;
          bg[y * n + x] = SL[clamp(Math.floor(v * 2.7 + X.dith4(x, y) * 0.6) + seam, 0, 3)];
        }

        // Architectural Forge backdrops (Damascus Monolith / Quench Pillars / Blade Rack)
        if (legTraits.forgeK === 'Damascus Monolith') {
          // Monumental circular dark-etched Damascus steel medallion (rich dark ripples so silver bike slices off it!)
          K.ell(g0, 24.5, 20, 18.5, 17.5, (x, y, nx, ny) => {
            const r = Math.sqrt(nx * nx + ny * ny);
            if (r > 0.94) return nx + ny < -0.25 ? ST[5] : nx + ny > 0.45 ? ST[1] : ST[3];
            if (r > 0.89) return ink;
            const w = damascusWave(x, y, pat, dSeed);
            const band = w > 0.64 ? 3 : w > 0.38 ? 2 : w > 0.18 ? 1 : 0;
            const rimBoost = (nx + ny < -0.6 && band > 1) ? 1 : 0;
            return ST[clamp(band + rimBoost, 0, 3)];
          });
          // Four forged corner hex bolts with cold-silver glints
          for (const [bx, by] of [[5, 5], [44, 5], [5, 34], [44, 34]]) {
            rect(g0, bx - 1, by - 1, 3, 3, ST[2]);
            put(g0, bx - 1, by - 1, ST[5]); put(g0, bx, by, ST[4]);
          }
        } else if (legTraits.forgeK === 'Quench Pillars') {
          // Twin heavy fluted Damascus steel pillars flanking the bike with glowing temper vents
          for (const [x0, x1] of [[1, 7], [42, 48]]) {
            for (let y = 0; y < floorY; y++) for (let x = x0; x <= x1; x++) {
              const edge = (x === x0 && x0 > 10) || (x === x1 && x0 < 10);
              const w = damascusWave(x * 1.1, y * 0.85, pat, dSeed);
              const idx = edge ? 5 : clamp(Math.floor(0.8 + w * 2.8), 1, 3);
              bg[y * n + x] = ST[idx];
            }
            // Recessed vertical temper slit
            const sx = x0 < 10 ? 4 : 45;
            for (let y = 6; y < floorY - 5; y++) put(g0, sx, y, (y % 3 === 0) ? TP[2] : TP[1]);
          }
          // Subtle diagonal cold arc-light shafts
          for (let y = 0; y < floorY; y++) for (let x = 9; x < 41; x++) {
            const u = x - 14 - y * 0.32;
            if ((u > 0 && u < 5) || (u > 11 && u < 15)) bg[y * n + x] = mix(bg[y * n + x], ST[5], 0.14);
          }
        } else {
          // Blade Rack: forged steel overhead magnetic rail holding razor Damascus tools & calipers
          for (let x = 6; x < n - 6; x++) { put(g0, x, 3, ST[5]); put(g0, x, 4, ST[2]); put(g0, x, 5, ink); }
          for (const [tx, tw, th] of [[9, 3, 9], [16, 4, 8], [24, 3, 10], [32, 4, 8], [40, 3, 9]]) {
            for (let y = 5; y < 5 + th; y++) for (let dx = 0; dx < tw; dx++) {
              const w = damascusWave((tx + dx) * 1.2, y * 1.0, pat, dSeed);
              put(g0, tx + dx, y, dx === 0 ? ST[6] : ST[clamp(Math.floor(1.2 + w * 3.0), 1, 4)]);
            }
            put(g0, tx, 5 + th, ST[6]);
          }
        }

        // Forged Damascus steel bench floor with razor cold-silver chamfered lip
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          const w = damascusWave(x * 0.85, (y - floorY) * 1.4, pat, dSeed + 7);
          const v = 1 - (y - floorY) / (n - floorY);
          bg[y * n + x] = ST[clamp(Math.floor(0.3 + w * 2.1 + v * 0.9), 0, 3)];
        }
        for (let x = 0; x < n; x++) {
          put(g0, x, floorY, (x % 7 === 0) ? ST[6] : ST[5]);
          put(g0, x, floorY + 1, ST[2]);
          put(g0, x, floorY + 2, ink);
        }
        // Subtle prebaked cold arc-light & quench-trough glow
        K.glow(g0, 25, 10, 18, ST[5], 3, 0.12);
        K.glow(g0, 11, floorY + 4, 9, TP[2], 3, 0.16);

        // Precompute Forged Damascus rims (rippled layered steel body + razor cold-silver bevels + crisp ink outline!)
        const damRim = (cx, cy, rr) => {
          const L = K.layer(n);
          K.ell(L, cx, cy, rr + 0.55, rr + 0.55, (x, y, nx, ny) => {
            const r = Math.sqrt(nx * nx + ny * ny) * (rr + 0.55);
            const light = -(nx * 0.65 + ny * 0.75);
            if (r > rr - 0.55) return light > 0.25 ? ST[6] : light > -0.3 ? ST[5] : ST[3];
            if (r > rr - 1.95) {
              const w = damascusWave(x * 1.25, y * 1.25, pat, dSeed);
              return ST[clamp(Math.floor(1.5 + w * 3.5 + light * 1.0), 1, 5)];
            }
            if (r > rr - 2.65) return light > 0.1 ? ST[6] : ST[4];
            return 0;
          });
          return inkOf(n, L, ink);
        };
        const rimR = damRim(RH[0], RH[1], rR), rimF = damRim(FH[0], FH[1], fR);

        // Precompute Forged Damascus frame with post-pass etched Damascus steel grain & razor silver highlights
        const damFrame = (() => {
          const L = K.layer(n);
          drawBikeFrame(L, [ST[1], ST[2], ST[3], ST[5], ST[6]], [ST[2], ST[3], ST[5], ST[6]], [SL[0], SL[1], SL[2], ST[4]], 0);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x;
            if (!L.d[i]) continue;
            // Razor cold-silver highlight along top-left silhouette edge of forged tubes
            const topEdge = (y > 0 && !L.d[i - n]) || (x > 0 && !L.d[i - 1]);
            if (topEdge) { L.d[i] = ST[6]; continue; }
            const w = damascusWave(x * 1.5, y * 1.5, pat, dSeed + 3);
            L.d[i] = w > 0.68 ? ST[5] : w > 0.36 ? ST[3] : ST[2];
          }
          return inkOf(n, L, ink);
        })();

        // Heavy forged dark-slate & Damascus steel oil-quench trough (bottom-left, replacing enamel bowl)
        const bx0 = 11, by0 = floorY + 4.5;
        const troughCells = (() => {
          const L = K.layer(n);
          for (let y = by0 - 2; y <= by0 + 4; y++) for (let x = bx0 - 8; x <= bx0 + 8; x++) {
            const edge = y === by0 - 2 || x === bx0 - 8 || x === bx0 + 8;
            if (edge) { put(L, x, y, y === by0 - 2 ? ST[6] : ST[4]); continue; }
            if (y <= by0) continue; // open quench oil surface
            const w = damascusWave(x * 1.4, y * 1.5, pat, dSeed + 11);
            put(L, x, y, ST[clamp(Math.floor(1 + w * 3), 1, 4)]);
          }
          // Glowing heated tube arch dipping into quench oil
          for (let k = 0; k <= 8; k++) {
            const u = k / 8, x = Math.round(bx0 - 3 + u * 8), y = Math.round(by0 - 1 - Math.sin(u * Math.PI) * 2.3);
            put(L, x, y, u > 0.3 && u < 0.7 ? TP[3] : ST[5]);
          }
          return inkOf(n, L, ink);
        })();

        let last = 0, ang = initAng, rAng = initRear, w = 8.0, rw = 3.0, quench = 0, tapN = 0;
        let prevDX = -1, prevDY = -1;
        const sparks = [];
        return (t) => {
          const dt = clamp(t - last, 0, 0.25); last = t;
          const tt = t + offC;
          for (const tp of g.input.taps()) {
            tapN++;
            const tx = tp.x * n, ty = tp.y * n;
            const dF = Math.hypot(tx - FH[0], ty - FH[1]);
            const dR = Math.hypot(tx - RH[0], ty - RH[1]);
            const dQ = Math.hypot(tx - bx0, ty - by0);
            if (dQ < 9) {
              quench = 1.6;
              w = Math.min(24, w + 8);
            } else if (dR < rR + 5 && dR < dF) {
              rw = Math.min(22, rw + 13);
            } else {
              w = Math.min(26, w + 14);
            }
            for (let k = 0; k < 10; k++) {
              const a = K.hash(k, tapN, dSeed) * TAU;
              const spd = 12 + K.hash(k + 13, tapN, dSeed) * 18;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 8, age: 0, hot: k % 3 === 0 });
            }
            if (sparks.length > 36) sparks.splice(0, sparks.length - 36);
          }
          if (g.input.down && g.input.inside) {
            const mx = g.input.x * n, my = g.input.y * n;
            const vx = prevDX >= 0 ? (mx - prevDX) / Math.max(0.02, dt) : 0;
            const vy = prevDY >= 0 ? (my - prevDY) / Math.max(0.02, dt) : 0;
            prevDX = mx; prevDY = my;
            const dF = Math.hypot(mx - FH[0], my - FH[1]), dR = Math.hypot(mx - RH[0], my - RH[1]);
            if (dF < fR + 7) {
              const rx = mx - FH[0], ry = my - FH[1], rr = Math.hypot(rx, ry) || 1;
              const tang = (rx * vy - ry * vx) / (rr * rr);
              w = Math.abs(vx) + Math.abs(vy) > 5 ? clamp(lerp(w, tang * 1.5, clamp(dt * 10, 0, 1)), -24, 24) : lerp(w, 16, clamp(dt * 6, 0, 1));
            } else if (dR < rR + 7) {
              const rx = mx - RH[0], ry = my - RH[1], rr = Math.hypot(rx, ry) || 1;
              const tang = (rx * vy - ry * vx) / (rr * rr);
              rw = Math.abs(vx) + Math.abs(vy) > 5 ? clamp(lerp(rw, tang * 1.5, clamp(dt * 10, 0, 1)), -22, 22) : lerp(rw, 14, clamp(dt * 6, 0, 1));
            } else {
              quench = Math.max(quench, 1.0);
              w = lerp(w, 15, clamp(dt * 4, 0, 1));
            }
            if ((Math.floor(tt * 14) & 1) === 0) {
              sparks.push({ x: mx, y: my, vx: (K.hash(Math.floor(tt * 20), 1, dSeed) - 0.5) * 20, vy: -10 - K.hash(Math.floor(tt * 20), 2, dSeed) * 12, age: 0, hot: true });
              if (sparks.length > 36) sparks.shift();
            }
          } else {
            prevDX = -1; prevDY = -1;
          }
          quench = Math.max(0, quench - dt * 1.1);
          w = lerp(w, 4.6 + quench * 4, clamp(dt * 0.45, 0, 1));
          rw = lerp(rw, 2.2 + quench * 3, clamp(dt * 0.45, 0, 1));
          ang += w * dt; rAng += rw * dt;

          d.set(bg);

          // Traveling cold-silver specular sheen sweep across backdrop bevels
          const sheenX = Math.floor(frac(tt * 0.22) * (n + 16)) - 8;
          if (legTraits.forgeK === 'Damascus Monolith') {
            const aS = tt * 0.9;
            for (let k = 0; k < 5; k++) {
              const a = aS + k * 0.08;
              put(g, Math.round(24.5 + Math.cos(a) * 18.2), Math.round(20 + Math.sin(a) * 17.2), k === 2 ? ST[6] : TP[3]);
            }
          } else if (legTraits.forgeK === 'Blade Rack') {
            if (sheenX > 6 && sheenX < n - 6) { put(g, sheenX, 3, ST[6]); put(g, sheenX + 1, 3, TP[3]); }
          }

          // Forged Damascus wheels + bladed cold-silver spokes + razor rotating specular glint!
          stamp(g, rimR); stamp(g, rimF);
          const blSpokes = rR < 7 ? 6 : 8;
          for (let k = 0; k < blSpokes; k++) {
            const a1 = rAng + (k / blSpokes) * TAU, a2 = ang + (k / blSpokes) * TAU;
            const c1 = (k & 1) ? ST[5] : ST[3];
            const c2 = (k % 4 === 0) ? ST[6] : (k & 1) ? ST[5] : ST[3];
            X.line(g, RH[0] + Math.cos(a1) * 1.8, RH[1] + Math.sin(a1) * 1.8, RH[0] + Math.cos(a1) * (rR - 2.3), RH[1] + Math.sin(a1) * (rR - 2.3), c1);
            X.line(g, FH[0] + Math.cos(a2) * 1.8, FH[1] + Math.sin(a2) * 1.8, FH[0] + Math.cos(a2) * (fR - 2.3), FH[1] + Math.sin(a2) * (fR - 2.3), c2);
          }
          // Razor cold-silver specular arc + subtle temper glint sweeping around the front rim
          for (let k = 0; k < 6; k++) {
            const a = ang - k * 0.17;
            put(g, Math.round(FH[0] + Math.cos(a) * (fR - 0.4)), Math.round(FH[1] + Math.sin(a) * (fR - 0.4)), k < 2 ? ST[6] : k < 4 ? TP[3] : ST[5]);
          }
          stamp(g, damFrame);
          drawCrank(g, BB, rAng * 0.75, [ST[2], ST[4], ST[5], ST[6]], ink);
          // Forged Damascus hubs with glowing Temper jewel/core
          K.ell(g, FH[0], FH[1], 1.9, 1.9, (x, y, nx, ny) => (nx * nx + ny * ny > 0.55 ? ST[6] : nx + ny < 0 ? TP[3] : TP[2]));
          K.ell(g, RH[0], RH[1], 1.7, 1.7, (x, y, nx, ny) => (nx * nx + ny * ny > 0.55 ? ST[6] : nx + ny < 0 ? TP[3] : TP[2]));

          // Forged oil-quench trough: shimmering temper oil + rising vapor wisps & quench sparks
          stamp(g, troughCells);
          for (let x = bx0 - 7; x <= bx0 + 7; x++) {
            const rip = ((x + Math.floor(tt * 5)) % 4 === 0);
            put(g, x, by0 - 1, rip ? TP[3] : TP[1]);
            put(g, x, by0, rip ? TP[2] : TP[0]);
          }
          const qN = quench > 0.1 ? 6 : 4;
          for (let i = 0; i < qN; i++) {
            const u = frac(tt * (quench > 0.1 ? 1.5 : 0.85) + i / qN);
            const sx = Math.round(bx0 + Math.sin(u * 6 + i * 2.1) * 3.0);
            const sy = Math.round(by0 - 2 - u * (quench > 0.1 ? 9 : 6.5));
            put(g, sx, sy, u < 0.35 ? TP[3] : u < 0.7 ? ST[5] : ST[4]);
          }

          // Interactive razor-silver & temper forge sparks (bouncing off steel bench floor!)
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.age += dt;
            if (sp.age > 0.75) { sparks.splice(i, 1); continue; }
            sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 38 * dt;
            if (sp.y > floorY) { sp.y = floorY; sp.vy *= -0.5; sp.vx *= 0.8; }
            put(g, Math.round(sp.x), Math.round(sp.y), sp.hot ? TP[3] : ST[6]);
          }
          if (g.input.down && g.input.inside) {
            const mx = Math.round(g.input.x * n), my = Math.round(g.input.y * n);
            put(g, mx, my, ST[6]);
            put(g, mx - 1, my, TP[3]); put(g, mx + 1, my, TP[3]);
            put(g, mx, my - 1, TP[3]); put(g, mx, my + 1, TP[3]);
          }
        };
      }

      // =======================================================================================================
      // LEGENDARY 2: MIDNIGHT NEON (Glowing neon-tube bicycle hovering over a rain-slicked midnight floor)
      // =======================================================================================================
      if (leg && leg.id === 2) {
        const NP = BR_LEG_NEON[legTraits.neonK];
        const ink = hx('#070816');
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };

        // Midnight indigo-violet sky gradient + wet mirror floor
        for (let y = 0; y < floorY; y++) for (let x = 0; x < n; x++) {
          const v = y / floorY;
          bg[y * n + x] = NP.sky[clamp(Math.floor(v * 4.1 + X.dith4(x, y) * 0.75), 0, 4)];
        }
        // Wet reflective street floor
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          const v = (y - floorY) / (n - floorY);
          bg[y * n + x] = NP.sky[clamp(Math.floor((1 - v) * 2.2 + X.dith4(x, y) * 0.6), 0, 2)];
        }
        for (let x = 0; x < n; x++) bg[floorY * n + x] = NP.b[1];

        // Backdrop variations (Skyline, Grid Horizon, Rain Alley)
        if (legTraits.backK === 'Skyline') {
          let bx = 0;
          for (let i = 0; i < 10 && bx < n; i++) {
            const bw = 4 + (Math.floor(K.hash(i, 1, legTraits.citySeed) * 4));
            const bh = 9 + (Math.floor(K.hash(i, 2, legTraits.citySeed) * 14));
            const top = floorY - bh;
            rect(g0, bx, top, bw, bh, NP.sky[0]);
            for (let y = top + 2; y < floorY - 2; y += 3) for (let x = bx + 1; x < bx + bw - 1; x += 2) {
              if (K.hash(x, y, legTraits.citySeed) > 0.55) put(g0, x, y, (x + y) & 1 ? NP.a[2] : NP.b[2]);
            }
            bx += bw + 1;
          }
          // Glowing moon disc top-left
          K.ell(g0, 9, 7, 3.6, 3.6, (x, y, nx, ny) => (ny > 0.1 && (y & 1) ? NP.a[2] : NP.a[3]));
        } else if (legTraits.backK === 'Grid Horizon') {
          // Layered synth sun disc + perspective horizon grid
          K.ell(g0, 25, 19, 10, 10, (x, y, nx, ny) => {
            if (y > 22 && (y & 1) === 0) return NP.sky[3];
            return ny < -0.2 ? NP.a[3] : ny < 0.35 ? NP.a[2] : NP.a[1];
          });
          for (let y = floorY + 1; y < n; y += 2) for (let x = 0; x < n; x++) put(g0, x, y, mix(bg[y * n + x], NP.b[2], 0.45));
          for (let k = -4; k <= 4; k++) X.line(g0, 25 + k * 4, floorY, 25 + k * 14, n - 1, mix(NP.sky[1], NP.a[2], 0.45));
        } else {
          // Rain Alley: brick side silhouettes + glowing neon shop sign box top-right
          for (let y = 0; y < floorY; y++) for (let x = 0; x < 7; x++) put(g0, x, y, NP.sky[0]);
          for (let y = 0; y < floorY; y++) for (let x = n - 7; x < n; x++) put(g0, x, y, NP.sky[0]);
          rect(g0, 35, 3, 12, 7, NP.sky[0]);
          for (let x = 35; x < 47; x++) { put(g0, x, 3, NP.a[2]); put(g0, x, 9, NP.a[2]); }
          for (let y = 3; y <= 9; y++) { put(g0, 35, y, NP.a[2]); put(g0, 46, y, NP.a[2]); }
          // Abstract neon emblem inside sign
          rect(g0, 37, 5, 3, 3, NP.b[3]); rect(g0, 41, 5, 4, 1, NP.a[3]); rect(g0, 41, 7, 3, 1, NP.b[2]);
        }

        // Prebake ambient neon halos behind wheels & frame into bg (cuts frame time by >60%!)
        K.glow(g0, FH[0], FH[1], fR + 4, NP.b[2], 3, 0.24);
        K.glow(g0, RH[0], RH[1], rR + 3, NP.b[2], 3, 0.18);
        K.glow(g0, 25, 22, 12, NP.a[2], 3, 0.18);

        // Neon rim & frame cell lists
        const neonRim = (cx, cy, rr) => cellsOf(n, L => K.ell(L, cx, cy, rr + 0.5, rr + 0.5, (x, y, nx, ny) => {
          const r = Math.sqrt(nx * nx + ny * ny) * (rr + 0.5);
          if (r > rr - 0.9) return NP.b[3];
          if (r > rr - 2.0) return NP.b[2];
          if (r > rr - 2.7) return NP.b[1];
          return 0;
        }));
        const rimR = neonRim(RH[0], RH[1], rR), rimF = neonRim(FH[0], FH[1], fR);
        const frameCells = drawBikeFrame(K.layer(n), [NP.a[0], NP.a[1], NP.a[2], NP.a[3], NP.a[3]], NP.b, NP.a, ink);
        // Holographic diagnostic leak basin on the floor
        const bwx = 11, bwy = floorY + 4.5;

        let last = 0, ang = initAng, rAng = initRear, w = 9.5, rw = 3.5, tapN = 0;
        const sparks = [];
        return (t) => {
          const dt = clamp(t - last, 0, 0.25); last = t;
          const tt = t + offC;
          for (const tp of g.input.taps()) {
            tapN++;
            const tx = tp.x * n, ty = tp.y * n;
            w = Math.min(24, w + 11); rw = Math.min(20, rw + 9);
            for (let k = 0; k < 8; k++) {
              const a = K.hash(k, tapN, legTraits.citySeed) * TAU;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 18, vy: Math.sin(a) * 16 - 5, age: 0, alt: k & 1 });
            }
            if (sparks.length > 28) sparks.splice(0, sparks.length - 28);
          }
          if (g.input.down && g.input.inside) {
            w = lerp(w, 18, clamp(dt * 7, 0, 1));
            rw = lerp(rw, 14, clamp(dt * 7, 0, 1));
          }
          w = lerp(w, 5.5, clamp(dt * 0.4, 0, 1));
          rw = lerp(rw, 2.5, clamp(dt * 0.4, 0, 1));
          ang += w * dt; rAng += rw * dt;

          d.set(bg);
          // Sky FX (Starlight / Rain Alley streaks)
          if (legTraits.fxK === 'Starlight') {
            for (let i = 0; i < 16; i++) {
              const sx = Math.floor(K.hash(i, 11, legTraits.citySeed) * (n - 2)) + 1;
              const sy = Math.floor(K.hash(i, 12, legTraits.citySeed) * 18) + 1;
              const tw = Math.sin(tt * 4 + i * 1.7) > 0.2;
              put(g, sx, sy, tw ? NP.b[3] : NP.a[2]);
            }
            const su = frac(tt * 0.28);
            if (su < 0.25) X.line(g, 6 + su * 120, 2 + su * 28, 2 + su * 120, 1 + su * 28, NP.a[3]);
          }
          if (legTraits.backK === 'Rain Alley') {
            for (let i = 0; i < 18; i++) {
              const rx = Math.floor(frac(K.hash(i, 3, legTraits.citySeed) - tt * 0.45) * n);
              const ry = Math.floor(frac(K.hash(i, 4, legTraits.citySeed) + tt * 1.4) * floorY);
              put(g, rx, ry, NP.b[2]); put(g, rx - 1, ry + 1, NP.b[1]);
            }
          }

          // Holo Rings FX around front & rear hubs
          if (legTraits.fxK === 'Holo Rings') {
            const hr = 2 + frac(tt * 0.85) * (fR + 2);
            for (let k = 0; k < 16; k++) {
              const a = (k / 16) * TAU + tt;
              put(g, Math.round(FH[0] + Math.cos(a) * hr), Math.round(FH[1] + Math.sin(a) * hr), NP.a[2]);
            }
          }

          // Neon wheels + glowing spokes + persistence-of-vision light arcs
          stamp(g, rimR); stamp(g, rimF);
          for (let k = 0; k < 8; k++) {
            const a1 = rAng + (k / 8) * TAU, a2 = ang + (k / 8) * TAU;
            X.line(g, RH[0] + Math.cos(a1) * 1.5, RH[1] + Math.sin(a1) * 1.5, RH[0] + Math.cos(a1) * (rR - 2.2), RH[1] + Math.sin(a1) * (rR - 2.2), NP.b[1]);
            X.line(g, FH[0] + Math.cos(a2) * 1.5, FH[1] + Math.sin(a2) * 1.5, FH[0] + Math.cos(a2) * (fR - 2.2), FH[1] + Math.sin(a2) * (fR - 2.2), k & 1 ? NP.b[2] : NP.a[2]);
          }
          // Bright spinning trail arc on front wheel
          for (let k = 0; k < 7; k++) {
            const a = ang - k * 0.18;
            put(g, Math.round(FH[0] + Math.cos(a) * (fR - 1.2)), Math.round(FH[1] + Math.sin(a) * (fR - 1.2)), k < 3 ? NP.a[3] : NP.a[2]);
          }
          stamp(g, frameCells);
          drawCrank(g, BB, rAng, NP.b, ink);

          // Wet floor reflections directly below wheels & frame!
          for (let y = floorY + 1; y < n; y++) {
            const ry = floorY - (y - floorY);
            if (ry < 4) break;
            const wob = ((y + Math.floor(tt * 4)) & 1) ? 1 : -1;
            const fade = 0.52 * (1 - (y - floorY) / (n - floorY));
            const rowO = y * n, srcO = ry * n;
            for (let x = 2; x < n - 2; x++) {
              const src = d[srcO + x + wob];
              if (src === NP.a[2] || src === NP.a[3] || src === NP.b[2] || src === NP.b[3]) {
                d[rowO + x] = mix(d[rowO + x], src, fade);
              }
            }
          }

          // Holographic diagnostic scanner pool & rising glowing bubbles/particles
          K.ell(g, bwx, bwy, 7.5, 2.5, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.6 ? NP.b[2] : NP.b[0]; });
          for (let i = 0; i < 4; i++) {
            const u = frac(tt * 0.95 + i * 0.25);
            const px = Math.round(bwx + Math.sin(u * 6 + i * 2) * 3.5), py = Math.round(bwy - u * 7);
            put(g, px, py, u < 0.5 ? NP.b[3] : NP.a[3]);
          }

          // Lightning FX arcing live between diagnostic pool, rear hub & front hub
          if (legTraits.fxK === 'Lightning') {
            const tick = Math.floor(tt * 9);
            let lx = bwx + 3, ly = bwy - 2;
            const txE = (tick & 1) ? FH[0] : RH[0], tyE = (tick & 1) ? FH[1] : RH[1];
            for (let s = 1; s <= 5; s++) {
              const u = s / 5;
              const nx = lerp(bwx + 3, txE, u) + (s < 5 ? (K.hash(s, tick, legTraits.citySeed) - 0.5) * 6 : 0);
              const ny = lerp(bwy - 2, tyE, u) + (s < 5 ? (K.hash(s + 9, tick, legTraits.citySeed) - 0.5) * 5 : 0);
              X.line(g, lx, ly, nx, ny, NP.b[3]);
              lx = nx; ly = ny;
            }
          }

          // Interactive neon sparks & drag glow trail
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.age += dt;
            if (sp.age > 0.8) { sparks.splice(i, 1); continue; }
            sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 32 * dt;
            if (sp.y > floorY) { sp.y = floorY; sp.vy *= -0.55; }
            put(g, Math.round(sp.x), Math.round(sp.y), sp.alt ? NP.a[3] : NP.b[3]);
          }
          if (g.input.down && g.input.inside) {
            const mx = g.input.x * n, my = g.input.y * n;
            K.glow(g, mx, my, 6, NP.a[2], 2, 0.45);
            put(g, Math.round(mx), Math.round(my), NP.b[3]);
          }
        };
      }

      // =======================================================================================================
      // STANDARD EDITIONS (Shed / Alley / Garage / Veranda x 4 Bikes x 4 Lights x 5 Frames x 4 Extras)
      // =======================================================================================================
      const FR = BR_FRAME[frameK], Lt = BR_LIGHT[lightK];
      const RD = BR_RADIO[frameK === 'Crimson' && radioK === 'Red' ? 'Cream' : radioK];
      const ink = Lt.dark ? hx('#090b12') : hx('#0c100f');
      const wall = BR.wall.map(c => mix(c, Lt.key, Lt.dark ? 0.02 : (Lt.amb > 0 ? 0.08 : 0.05)));
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };

      // ---- 1. Precompute static Workshop Architecture ----
      if (shopK === 'Shed') {
        for (let y = 0; y < floorY; y++) for (let x = 0; x < n; x++) {
          const f = clamp(1 - Math.hypot(x - 6, y - 7) / 42, 0, 1), board = (x % 8) === 0;
          const k = Math.floor(f * 2.2 + X.dith4(x, y) * 0.8 + (Lt.dark ? -0.8 : 0)) - (board ? 1 : 0);
          bg[y * n + x] = wall[clamp(k, 0, 3)];
        }
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = BR.floor[clamp(Math.floor(1 + (y - floorY) / 5 + X.dith4(x, y) * 0.7) - ((y - floorY) % 3 === 0 ? 1 : 0), 0, 3)];
        }
        for (let x = 0; x < n; x++) bg[floorY * n + x] = BR.floor[0];
        // Window top-left (compact so it doesn't crowd the rear wheel)
        const wx = 1, wy = 1, ww = 10, wh = 8;
        rect(g0, wx - 1, wy - 1, ww + 2, wh + 2, BR.wood[1]);
        for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) {
          bg[(wy + y) * n + wx + x] = Lt.win[clamp(2 - ((y + (ww - x) * 0.35) / 5 | 0), 0, 2)];
        }
        if (lightK === 'Evening') { put(g0, wx + 6, wy + 2, hx('#e8ecf4')); put(g0, wx + 2, wy + 4, Lt.win[2]); }
        for (let y = 0; y < wh; y++) put(g0, wx + (ww >> 1), wy + y, BR.wood[2]);
        for (let x = 0; x < ww; x++) put(g0, wx + x, wy + (wh >> 1), BR.wood[2]);
        for (let x = -1; x <= ww; x++) { put(g0, wx + x, wy + wh, BR.wood[3]); put(g0, wx + x, wy + wh + 1, BR.wood[1]); }
        // Warm sunbeam onto floor
        if (Lt.beam) for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          const u = x - 3 - (y - 9) * 0.52;
          if (u > 0 && u < 12) bg[y * n + x] = mix(bg[y * n + x], Lt.key, Lt.beam * 1.5);
        }
        // Compact, low-contrast pegboard centered above the bike (y=1..9 so wheels stay clean!)
        const pbx = 14, pby = 1, pbw = 16, pbh = 8;
        for (let y = pby; y < pby + pbh; y++) for (let x = pbx; x < pbx + pbw; x++) {
          bg[y * n + x] = BR.board[(x - pbx) % 4 === 2 && (y - pby) % 3 === 1 ? 0 : y === pby ? 2 : 1];
        }
        for (let x = pbx - 1; x <= pbx + pbw; x++) { put(g0, x, pby - 1, ink); put(g0, x, pby + pbh, ink); }
        for (let y = pby - 1; y <= pby + pbh; y++) { put(g0, pbx - 1, y, ink); put(g0, pbx + pbw, y, ink); }
        const Lpb = K.layer(n);
        let tx = pbx + 2;
        for (const k of [0, 2, 1]) {
          const s = BR_TOOLS[k];
          if (tx + s.w > pbx + pbw - 1) break;
          K.blit(Lpb, s, tx, pby, { M: BR.steel[2], m: BR.steel[3], H: mix(FR[2], BR.board[2], 0.4) });
          tx += s.w + 2;
        }
        K.commit(g0, Lpb, ink);
      } else if (shopK === 'Alley') {
        // Open sky strip at top (y=0..10), brick courtyard wall (10..38), cobblestone floor (39..49)
        for (let y = 0; y < 11; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = Lt.sky[clamp(Math.floor((y / 11) * 3.4 + X.dith4(x, y) * 0.6), 0, 3)];
        }
        if (lightK === 'Evening') {
          for (const [sx, sy] of [[8, 3], [19, 2], [32, 4], [43, 2]]) put(g0, sx, sy, hx('#eef2fa'));
          K.ell(g0, 41, 5, 2.3, 2.3, () => hx('#f4e8c4'));
        } else if (!Lt.dark) {
          K.ell(g0, 12, 4, 5.5, 2.2, () => Lt.sky[3]); K.ell(g0, 37, 5, 6.2, 2.0, () => Lt.sky[3]);
        }
        // Brick courtyard wall (muted dark brick with central alcove shadow behind the bike)
        for (let y = 10; y < floorY; y++) for (let x = 0; x < n; x++) {
          const row = (y - 10) >> 2, bx = (x + (row & 1) * 3) % 6;
          const mortar = ((y - 10) & 3) === 3 || bx === 0;
          const alcove = (x > 9 && x < 41 && y > 13) ? -0.8 : 0.4;
          let k = Math.floor(1.8 + alcove + (Lt.dark ? -0.7 : 0.2) + X.dith4(x, y) * 0.6) - (mortar ? 1 : 0);
          bg[y * n + x] = BR.brick[clamp(k, 0, 4)];
        }
        for (let x = 0; x < n; x++) { put(g0, x, 10, BR.brick[3]); put(g0, x, 11, ink); }
        // Cobblestone floor
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          const row = (y - floorY) >> 1, cx = (x + (row & 1) * 3) % 5;
          const gap = cx === 0 || ((y - floorY) & 1) === 0 && ((x + row) % 5 === 0);
          bg[y * n + x] = BR.cobble[clamp(gap ? 0 : 1 + ((y - floorY) > 4 ? 1 : 0) + (Lt.dark ? 0 : 1), 0, 3)];
        }
        for (let x = 0; x < n; x++) bg[floorY * n + x] = BR.cobble[0];
        // Draped string-light cord across sky
        for (let x = 0; x < n; x++) {
          const cy = Math.round(3 + Math.sin((x / n) * Math.PI) * 4);
          put(g0, x, cy, ink);
        }
      } else if (shopK === 'Garage') {
        // Mechanic's repair bay: ceiling beam, corrugated shutter door, concrete floor, central repair stand!
        rect(g0, 0, 0, n, 4, BR.shutter[0]);
        for (let y = 4; y < floorY; y++) for (let x = 0; x < n; x++) {
          const rib = (y % 4 === 0) ? 1 : (y % 4 === 3) ? -1 : 0;
          const light = clamp(1 - Math.hypot((x - 25) * 0.85, (y - 12)) / 36, 0, 1);
          const k = Math.floor(light * 2.4 + rib * 0.6 + (Lt.dark ? -0.5 : 0.3) + X.dith4(x, y) * 0.5);
          bg[y * n + x] = BR.shutter[clamp(k, 0, 4)];
        }
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          const f = clamp(1 - Math.abs(x - 25) / 28, 0, 1);
          bg[y * n + x] = BR.concrete[clamp(Math.floor(0.8 + f * 1.5 + (y - floorY) / 9 + X.dith4(x, y) * 0.6), 0, 3)];
        }
        for (let x = 0; x < n; x++) bg[floorY * n + x] = BR.concrete[0];
        // Industrial overhead shade lamp at top centre
        { const L = K.layer(n);
          for (let y = 0; y < 3; y++) put(L, 25, y, BR.steel[1]);
          for (let y = 3; y <= 5; y++) for (let x = 25 - (y - 1); x <= 25 + (y - 1); x++) put(L, x, y, y === 5 ? BR.steel[3] : BR.steel[2]);
          put(L, 24, 6, Lt.key); put(L, 25, 6, hx('#fff8dc')); put(L, 26, 6, Lt.key);
          K.commit(g0, L, ink); }
        // Steel mechanic's repair stand (vertical mast + floor tripod legs + clamp arm gripping seatpost!)
        { const L = K.layer(n), mx = 23;
          limb(L, mx, floorY + 2, mx - 6, floorY + 4, 0.9, [BR.steel[0], BR.steel[1], BR.steel[2], 0]);
          limb(L, mx, floorY + 2, mx + 6, floorY + 4, 0.9, [BR.steel[0], BR.steel[1], BR.steel[2], 0]);
          rect(L, mx - 1, Math.round(SC[1]) - 1, 2, floorY + 3 - Math.round(SC[1]), BR.steel[1]);
          rect(L, mx - 1, Math.round(SC[1]) - 1, 1, floorY + 3 - Math.round(SC[1]), BR.steel[2]);
          rect(L, Math.round(SC[0]) - 1, Math.round(SC[1]) - 2, mx - Math.round(SC[0]) + 2, 2, BR.steel[2]); // clamp arm
          rect(L, Math.round(SC[0]) - 1, Math.round(SC[1]) - 2, 2, 3, FR[3]); // jaw clamp
          K.commit(g0, L, ink); }
      } else {
        // Veranda: sunlit/twilight garden porch with sky, layered greenery, wooden railing & warm deck!
        for (let y = 0; y < 14; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = Lt.sky[clamp(Math.floor((y / 14) * 3.3 + X.dith4(x, y) * 0.6), 0, 3)];
        }
        // Soft garden foliage bush silhouette behind the railing (kept calm & lower value behind bike!)
        for (let y = 10; y < floorY; y++) for (let x = 0; x < n; x++) {
          const top = 12 + Math.sin(x * 0.25 + 0.8) * 2.5 + Math.cos(x * 0.6) * 1.4;
          if (y < top) continue;
          const v = clamp(1 - (y - top) / 22, 0, 1);
          const leaf = K.hash(x >> 1, y >> 1, seed) > 0.65 ? 1 : 0;
          const k = Math.floor(v * 2.5 + leaf * 0.7 + (Lt.dark ? -1.1 : 0));
          bg[y * n + x] = BR.foliage[clamp(k, 0, 4)];
        }
        // Wooden porch railing & balusters
        for (let x = 0; x < n; x++) { put(g0, x, 21, BR.wood[3]); put(g0, x, 22, BR.wood[2]); put(g0, x, 23, ink); }
        for (let x = 3; x < n; x += 6) for (let y = 23; y < floorY; y++) { put(g0, x, y, BR.wood[1]); put(g0, x + 1, y, BR.wood[0]); }
        // Warm porch deck planks
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = BR.porch[clamp(Math.floor(1 + (y - floorY) / 4.5 + X.dith4(x, y) * 0.6) - ((y - floorY) % 3 === 0 ? 1 : 0), 0, 3)];
        }
        for (let x = 0; x < n; x++) bg[floorY * n + x] = BR.porch[0];
        if (Lt.beam) for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
          if (((x - y) % 10 + 10) % 10 < 4) bg[y * n + x] = mix(bg[y * n + x], Lt.key, Lt.beam * 1.3);
        }
      }

      // ---- 2. Static Props (Extra trait + patch tin) ----
      const rdx = shopK === 'Shed' ? 35 : 37;
      const rdy = shopK === 'Shed' ? 1 : floorY - 8;
      const pumpX = 45, pumpY = floorY - 1;
      const catX = 41, catY = floorY - 7;
      const robinPos = shopK === 'Shed' ? [7, 6] : shopK === 'Veranda' ? [42, 16] : shopK === 'Alley' ? [42, 5] : [38, 9];
      if (extraK === 'Radio') {
        const L = K.layer(n);
        if (shopK === 'Shed') {
          for (let x = rdx - 1; x < Math.min(n, rdx + 13); x++) { put(L, x, rdy + 9, BR.wood[3]); put(L, x, rdy + 10, BR.wood[1]); }
        }
        for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) {
          if ((y === 0 || y === 6) && (x === 0 || x === 9)) continue;
          put(L, rdx + x, rdy + 2 + y, y === 0 ? RD[3] : x === 0 ? RD[3] : RD[2]);
        }
        for (let y = 2; y < 6; y++) for (let x = 1; x < 5; x++) put(L, rdx + x, rdy + 2 + y, (y & 1) ? RD[0] : RD[1]);
        for (let x = 3; x < 7; x++) put(L, rdx + x, rdy, BR.steel[2]);
        put(L, rdx + 3, rdy + 1, BR.steel[1]); put(L, rdx + 6, rdy + 1, BR.steel[1]);
        K.commit(g0, L, ink);
        X.line(g0, rdx + 8, rdy + 2, rdx + 11, Math.max(0, rdy - 1), BR.steel[3]);
      } else if (extraK === 'Floor Pump') {
        const L = K.layer(n);
        // Pump foot base + cylinder + pressure gauge (handle is animated!)
        rect(L, pumpX - 2, pumpY + 1, 5, 2, BR.steel[1]);
        rect(L, pumpX - 1, pumpY - 13, 3, 14, BR.brass[2]);
        rect(L, pumpX - 1, pumpY - 13, 1, 14, BR.brass[4]);
        K.ell(L, pumpX - 2, pumpY - 2, 2.0, 2.0, (x, y, nx, ny) => (nx * nx + ny * ny > 0.4 ? BR.brass[3] : hx('#f0ead8')));
        K.commit(g0, L, ink);
        // Curved rubber air hose to front rim
        drawCurve(g0, pumpX - 2, pumpY - 1, pumpX - 6, pumpY + 3, Math.round(FH[0] + 4), Math.round(FH[1] + fR - 2), 0.45, [BR.tyre[0], BR.tyre[1], BR.tyre[2], 0]);
      } else if (shopK === 'Garage' && extraK === 'Robin') {
        // Compact red mechanic's tool chest on the far right in Garage when Robin perches up high
        const L = K.layer(n);
        rect(L, 42, floorY - 8, 7, 9, BR_FRAME.Crimson[2]);
        rect(L, 42, floorY - 8, 7, 1, BR_FRAME.Crimson[4]);
        for (let y = floorY - 6; y < floorY; y += 3) rect(L, 43, y, 5, 1, BR.chrome[3]);
        K.commit(g0, L, ink);
      }

      // Prebake static evening/rainstorm lamp glow & alley string-bulb glows into bg!
      if (lightK === 'Evening' || lightK === 'Rainstorm') {
        const lx = shopK === 'Garage' ? 25 : 24, ly = shopK === 'Garage' ? 7 : 3;
        K.glow(g0, lx, ly, 20, Lt.key, 4, 0.22);
        if (shopK === 'Shed') { put(g0, lx, 0, BR.steel[1]); put(g0, lx, 1, BR.steel[1]); put(g0, lx, 2, hx('#fff4cc')); }
      }
      if (shopK === 'Alley') {
        for (const bx of [10, 25, 40]) {
          const by = Math.round(3 + Math.sin((bx / n) * Math.PI) * 4) + 1;
          put(g0, bx, by, Lt.dark ? hx('#ffe8a4') : BR.chrome[3]);
          if (Lt.dark) K.glow(g0, bx, by, 5, hx('#ffc266'), 2, 0.25);
        }
      }

      // Patch tin & tyre lever on the floor right of the bowl
      { const L = K.layer(n), tx = 27, ty = floorY + 2;
        rect(L, tx, ty, 6, 3, BR.steel[2]); rect(L, tx, ty, 6, 1, BR.steel[3]); rect(L, tx + 1, ty + 1, 4, 1, FR[2]);
        rect(L, tx + 7, ty + 2, 4, 1, hx('#487aa0'));
        K.commit(g0, L, ink); }

      // ---- 3. Precompute Bike Wheels, Frame, and Bright Enamel Water Bowl ----
      const wheelCells = (cx, cy, rr) => cellsOf(n, L => K.ell(L, cx, cy, rr + 0.6, rr + 0.6, (x, y, nx, ny) => {
        const r = Math.sqrt(nx * nx + ny * ny) * (rr + 0.6);
        const tread = bikeK === 'BMX' && r > rr - 0.15 && ((Math.atan2(ny, nx) * 14 | 0) & 1);
        if (r > rr - 1.25) return tread ? BR.tyre[0] : nx + ny < -0.55 ? BR.tyre[3] : r > rr - 0.25 ? BR.tyre[1] : BR.tyre[2];
        if (bikeK === 'Cruiser' && r > rr - 2.0) return nx + ny < -0.3 ? BR.wwall[2] : BR.wwall[1];
        if (r > rr - (bikeK === 'Cruiser' ? 2.8 : 2.35)) return nx + ny < -0.4 ? BR.chrome[4] : nx + ny > 0.75 ? BR.chrome[1] : BR.chrome[2];
        return 0;
      }));
      const rimR = wheelCells(RH[0], RH[1], rR), rimF = wheelCells(FH[0], FH[1], fR);
      const frameCells = drawBikeFrame(K.layer(n), FR, BR.chrome, BR.saddle, ink);
      const forkTip = cellsOf(n, L => K.ell(L, FH[0], FH[1], 1.6, 1.6, (x, y, nx, ny) => (nx + ny < 0 ? BR.chrome[4] : BR.chrome[1])));

      // Bright high-contrast enamel water bowl + punctured tube in front!
      const bwx = 11, bwy = floorY + 4.0, brx = 9.8, bry = 3.5;
      const bowlRim = hx(bowlHue);
      const bowlInk = (() => {
        const L = K.layer(n);
        K.ell(L, bwx, bwy + 0.8, brx - 0.4, 6.2, (x, y, nx, ny) => (ny > 0 ? (nx < -0.35 ? BR.enamel[3] : nx < 0.35 ? BR.enamel[2] : BR.enamel[1]) : 0));
        K.ell(L, bwx, bwy, brx, bry, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.60 ? (ny < 0 ? mix(bowlRim, WHITE, 0.38) : bowlRim) : 0; });
        return inkOf(n, L, ink);
      })();
      const leak = { x: bwx + 2.8, y: bwy + 0.8 };

      // ---- 4. Dynamic Frame Loop + Rich Bespoke Interactions ----
      const C = 9;
      let last = 0, ang = initAng, rAng = initRear, w = 0, rw = 0, primed = false;
      let bowlBurst = 0, propPop = 0, radioStation = 0, tapCounter = 0;
      let prevDragX = -1, prevDragY = -1;
      const bursts = []; // { x, y, vx, vy, col, age, life }
      const extraNotes = []; // { x, y, age, flip }
      const L1 = K.layer(n);

      function spawnBurst(x, y, count, colA, colB, seedId) {
        for (let i = 0; i < count; i++) {
          const a = K.hash(i, seedId, seed) * TAU;
          const sp = 6 + K.hash(i + 17, seedId, seed) * 14;
          bursts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, col: i & 1 ? colA : colB, age: 0, life: 0.45 + K.hash(i + 31, seedId, seed) * 0.35 });
        }
        if (bursts.length > 32) bursts.splice(0, bursts.length - 32);
      }

      return (t) => {
        const dt = clamp(t - last, 0, 0.25); last = t;
        const tt = t + offC, cyc = Math.floor(tt / C), c = tt - cyc * C;
        if (!primed) { primed = true; const since = c > 2.1 ? c - 2.1 : c + C - 2.1; w = 11 * Math.exp(-since * 0.32); }

        // Location-aware taps!
        for (const tp of g.input.taps()) {
          tapCounter++;
          const tx = tp.x * n, ty = tp.y * n;
          const dF = Math.hypot(tx - FH[0], ty - FH[1]);
          const dR = Math.hypot(tx - RH[0], ty - RH[1]);
          const dB = Math.hypot(tx - bwx, ty - bwy);
          if (dB < 10) {
            bowlBurst = 1.6;
            spawnBurst(leak.x, leak.y - 1, 7, BR.water[4], BR.water[3], tapCounter);
          } else if (dR < rR + 4 && dR < dF) {
            rw = Math.min(22, rw + 13);
            spawnBurst(tx, ty, 6, BR.chrome[4], FR[4], tapCounter);
          } else if ((extraK === 'Radio' && Math.hypot(tx - (rdx + 5), ty - (rdy + 5)) < 8) ||
                     (extraK === 'Shop Cat' && Math.hypot(tx - (catX + 3), ty - (catY + 4)) < 8) ||
                     (extraK === 'Robin' && Math.hypot(tx - robinPos[0], ty - robinPos[1]) < 8) ||
                     (extraK === 'Floor Pump' && Math.hypot(tx - pumpX, ty - (pumpY - 8)) < 8)) {
            propPop = 1.2;
            if (extraK === 'Radio') {
              radioStation = (radioStation + 1) % 3;
              for (let k = 0; k < 3; k++) extraNotes.push({ x: rdx + 8 + k * 2, y: rdy + 4, age: k * 0.1, flip: k & 1 });
            } else if (extraK === 'Floor Pump') {
              w = Math.min(22, w + 8);
              spawnBurst(FH[0] + 3, FH[1] + fR - 2, 6, BR.chrome[4], BR.water[4], tapCounter);
            } else {
              spawnBurst(tx, ty - 2, 5, hx('#ff9488'), hx('#ffe29c'), tapCounter);
            }
          } else {
            // Front wheel spin + tactile chrome spark burst right at tap!
            w = Math.min(24, w + 12);
            spawnBurst(tx, ty, 6, BR.chrome[4], hx('#ffc868'), tapCounter);
          }
        }

        // Hold & Drag: hand-spin tyres in drag direction, stir water bowl, or pull warm sparks!
        let dragHand = null;
        if (g.input.down && g.input.inside) {
          const mx = g.input.x * n, my = g.input.y * n;
          const vx = prevDragX >= 0 ? (mx - prevDragX) / Math.max(0.02, dt) : 0;
          const vy = prevDragY >= 0 ? (my - prevDragY) / Math.max(0.02, dt) : 0;
          prevDragX = mx; prevDragY = my;
          dragHand = [mx, my];
          const dF = Math.hypot(mx - FH[0], my - FH[1]);
          const dR = Math.hypot(mx - RH[0], my - RH[1]);
          if (Math.hypot(mx - bwx, my - bwy) < 10) {
            bowlBurst = Math.max(bowlBurst, 0.9);
            if ((Math.floor(tt * 12) & 1) === 0) spawnBurst(mx, bwy, 2, BR.water[4], BR.water[3], Math.floor(tt * 20));
          } else if (dF < fR + 6) {
            // Cross product for directional tangential spin!
            const rx = mx - FH[0], ry = my - FH[1], rr = Math.hypot(rx, ry) || 1;
            const tang = (rx * vy - ry * vx) / (rr * rr);
            w = Math.abs(vx) + Math.abs(vy) > 6 ? clamp(lerp(w, tang * 1.4, clamp(dt * 10, 0, 1)), -22, 22) : w * Math.exp(-dt * 4);
            if (Math.abs(w) > 5 && (Math.floor(tt * 15) & 1) === 0) spawnBurst(mx, my, 2, BR.chrome[4], hx('#ffd47a'), Math.floor(tt * 25));
          } else if (dR < rR + 6) {
            const rx = mx - RH[0], ry = my - RH[1], rr = Math.hypot(rx, ry) || 1;
            const tang = (rx * vy - ry * vx) / (rr * rr);
            rw = Math.abs(vx) + Math.abs(vy) > 6 ? clamp(lerp(rw, tang * 1.4, clamp(dt * 10, 0, 1)), -20, 20) : rw * Math.exp(-dt * 4);
          } else {
            w = lerp(w, 12, clamp(dt * 3, 0, 1));
          }
        } else {
          prevDragX = -1; prevDragY = -1;
        }

        // Periodic mechanic's hand sweep on front tyre
        if (c >= 1.8 && c < 2.1) w = Math.max(w, 11.5 * (c - 1.8) / 0.3);
        w *= Math.exp(-dt * 0.32); if (Math.abs(w) < 0.25) w = 0;
        rw *= Math.exp(-dt * 0.45); if (Math.abs(rw) < 0.2) rw = 0;
        ang += w * dt; rAng += rw * dt;
        bowlBurst = Math.max(0, bowlBurst - dt * 1.1);
        propPop = Math.max(0, propPop - dt * 1.4);

        d.set(bg);

        // Weather atmosphere (diagonal rain streaks or sunlit dust motes)
        if (Lt.rain) {
          const rainLim = shopK === 'Shed' ? 8 : shopK === 'Veranda' ? 20 : shopK === 'Alley' ? 10 : 0;
          if (rainLim > 0) {
            const xMax = shopK === 'Shed' ? 11 : n;
            const xMin = shopK === 'Shed' ? 1 : 0;
            for (let i = 0; i < (shopK === 'Shed' ? 5 : 14); i++) {
              const rx = xMin + Math.floor(frac(K.hash(i, 7, seed) - tt * 0.55) * (xMax - xMin));
              const ry = 1 + Math.floor(frac(K.hash(i, 8, seed) + tt * 1.65) * (rainLim - 1));
              put(g, rx, ry, hx('#9ec4dc'));
              if (rx > xMin && ry + 1 < rainLim) put(g, rx - 1, ry + 1, hx('#62849e'));
            }
          }
        }
        if (Lt.beam && shopK === 'Shed') {
          // Floating sunlit dust motes in the afternoon/morning window shaft
          for (let i = 0; i < 4; i++) {
            const u = frac(tt * 0.14 + i * 0.25);
            const dx = Math.round(4 + u * 16 + Math.sin(tt * 1.3 + i) * 1.5);
            const dy = Math.round(10 + u * 26);
            put(g, dx, dy, hx('#fff0c8'));
          }
        }

        // ---- Rear Wheel ----
        stamp(g, rimR);
        for (let k = 0; k < spokes; k++) {
          const a = rAng + (k / spokes) * TAU;
          X.line(g, RH[0] + Math.cos(a) * 1.6, RH[1] + Math.sin(a) * 1.6, RH[0] + Math.cos(a) * (rR - 2.1), RH[1] + Math.sin(a) * (rR - 2.1), Math.abs(rw) > 5 ? BR.chrome[2] : BR.chrome[1]);
        }

        // ---- Front Wheel (spokes, blur, reflector, valve) ----
        stamp(g, rimF);
        const blur = clamp((Math.abs(w) - 4) / 10, 0, 1);
        if (blur > 0) K.ell(g, FH[0], FH[1], fR - 2.2, fR - 2.2, (x, y) => mix(d[y * n + x], BR.chrome[2], 0.10 + 0.12 * blur));
        const spCol = blur > 0.5 ? BR.chrome[2] : BR.chrome[1];
        for (let k = 0; k < spokes; k++) {
          const a = ang + (k / spokes) * TAU;
          X.line(g, FH[0] + Math.cos(a) * 1.6, FH[1] + Math.sin(a) * 1.6, FH[0] + Math.cos(a) * (fR - 2.1), FH[1] + Math.sin(a) * (fR - 2.1), spCol);
        }
        { const a = ang + 0.5 / spokes * TAU, rx = FH[0] + Math.cos(a) * (fR * 0.54), ry = FH[1] + Math.sin(a) * (fR * 0.54);
          rbox(g, rx, ry, Math.cos(a), Math.sin(a), 1.5, 1.0, (u, v) => (v < 0 ? hx('#ffb444') : hx('#d4721e')));
          const va = ang + 2.2, vx = FH[0] + Math.cos(va) * (fR - 2.3), vy = FH[1] + Math.sin(va) * (fR - 2.3);
          rbox(g, vx, vy, Math.cos(va), Math.sin(va), 1.1, 0.55, () => BR.chrome[4]); }

        // ---- Frame + Dynamic Crank + Fork Hub ----
        stamp(g, frameCells);
        drawCrank(g, BB, rAng * 0.7 + 0.5, BR.chrome, ink);
        stamp(g, forkTip);

        // ---- Bright Enamel Water Bowl + Punctured Tube + Rising Bubbles ----
        stamp(g, bowlInk);
        K.ell(g, bwx, bwy + 0.1, brx - 1.2, bry - 0.8, (x, y, nx, ny) => (ny < -0.5 ? BR.water[1] : (x + Math.floor(tt * 3)) % 6 === 0 && ny > 0 ? BR.water[4] : BR.water[2]));
        K.ell(g, bwx - 0.5, bwy + 0.2, brx - 3.2, bry - 1.3, (x, y, nx, ny) => {
          const r = Math.sqrt(nx * nx + ny * ny);
          return r > 0.64 ? (ny < -0.2 ? mix(BR.tyre[2], BR.water[2], 0.45) : ny < 0.3 ? BR.tyre[2] : BR.tyre[3]) : 0;
        });
        { const x0 = bwx + brx - 4.2, y0 = bwy + 1.2;
          for (let k = 0; k <= 9; k++) {
            const u = k / 9, x = Math.round(x0 + u * 5.6), y = Math.round(y0 - Math.sin(u * Math.PI) * 2.2 + u * u * 3.0);
            put(g, x, y - 1, ink); put(g, x, y, BR.tyre[3]); put(g, x, y + 1, BR.tyre[1]); put(g, x, y + 2, ink);
          } }
        const bubN = bowlBurst > 0.1 ? 6 : 3;
        for (let i = 0; i < bubN; i++) {
          const spd = bowlBurst > 0.1 ? 1.5 : 0.9;
          const a = frac(tt * spd + i / bubN);
          const bx = Math.round(leak.x + (K.hash(i, Math.floor(tt * spd + i / bubN), seed) - 0.5) * (bowlBurst > 0.1 ? 4.2 : 2.2));
          const by = Math.round(leak.y - a * (bowlBurst > 0.1 ? 4.5 : 2.4));
          if (a < 0.78) { put(g, bx, by, BR.water[4]); put(g, bx + 1, by, BR.water[3]); put(g, bx, by - 1, BR.water[4]); }
          else { put(g, bx - 1, by - 1, BR.water[4]); put(g, bx + 1, by - 1, BR.water[4]); put(g, bx, by - 2, WHITE); }
        }

        // ---- Animated Extra Prop ----
        if (extraK === 'Radio') {
          const dx2 = rdx + 5, dy2 = rdy + 4;
          const dialCol = radioStation === 1 ? hx('#8ae8e0') : radioStation === 2 ? hx('#ffa88c') : hx('#ffd67e');
          rect(g, dx2, dy2, 4, 2, dialCol);
          put(g, dx2 + 1 + ((tt * 0.4 | 0) & 1), dy2, hx('#7a2a10'));
          for (let i = 0; i < 2; i++) {
            const a = frac(tt * 0.36 + i * 0.5);
            const nx = rdx + (shopK === 'Shed' ? 10 : 8) + a * 2 + Math.sin(a * 7 + i) * 1.2;
            const ny = rdy + 4 - a * 8;
            if (a > 0.08 && a < 0.85) K.blit(g, BR_NOTE, nx, ny, { '#': a < 0.6 ? RD[3] : RD[2] }, i === 1);
          }
          for (let i = extraNotes.length - 1; i >= 0; i--) {
            const en = extraNotes[i]; en.age += dt;
            if (en.age > 1.2) { extraNotes.splice(i, 1); continue; }
            K.blit(g, BR_SMNOTE, en.x + Math.sin(en.age * 7) * 1.4, en.y - en.age * 9, { '#': hx('#ffe8a0') }, en.flip);
          }
        } else if (extraK === 'Floor Pump') {
          // Animated pump plunger + T-handle
          const stroke = propPop > 0 ? Math.sin(propPop * Math.PI * 2) * 3.5 : Math.max(0, Math.sin(tt * 1.4) - 0.7) * 4;
          const hy = Math.round(pumpY - 17 + stroke);
          for (let y = hy; y < pumpY - 13; y++) put(g, pumpX, y, BR.chrome[3]);
          rect(g, pumpX - 3, hy - 1, 7, 2, BR.wood[3]);
          rect(g, pumpX - 3, hy, 7, 1, BR.wood[1]);
        } else if (extraK === 'Shop Cat') {
          const fur = catCoat === 0 ? hx('#d4843a') : hx('#2a2e38');
          const eye = catCoat === 0 ? hx('#d8e878') : hx('#ffd666');
          const blink = frac(tt * 0.25) > 0.92;
          const hop = propPop > 0 ? -Math.round(Math.sin(propPop * Math.PI) * 2) : 0;
          L1.d.fill(0);
          K.blit(L1, BR_CAT[blink ? 1 : 0], catX, catY + hop, { C: fur, E: eye, '-': ink });
          // Swishing tail
          const sway = Math.sin(tt * (propPop > 0 ? 12 : 3.2)) * 2.2;
          X.line(L1, catX + 6, catY + 6 + hop, catX + 8 + sway, catY + 2 + hop, fur);
          K.commit(g, L1, ink);
          if (propPop > 0.2) K.blit(g, BR_HEART, catX + 1, catY - 5 - Math.round((1.2 - propPop) * 3), { '#': hx('#ff7e78') });
        } else if (extraK === 'Robin') {
          const hop = propPop > 0 ? -Math.round(Math.sin(propPop * Math.PI * 2) * 2.5) : (Math.abs(w) > 8 && ((tt * 5 | 0) & 1) ? -1 : 0);
          L1.d.fill(0);
          K.blit(L1, BR_ROBIN, robinPos[0], robinPos[1] + hop, { B: hx('#4e4036'), R: hx('#e05638'), e: ink, y: hx('#e8b848') });
          K.commit(g, L1, ink);
          if (propPop > 0.1 || frac(tt * 0.35) < 0.25) {
            const nu = propPop > 0.1 ? 1 - propPop / 1.2 : frac(tt * 0.35) / 0.25;
            K.blit(g, BR_SMNOTE, robinPos[0] - 2 - nu * 2, robinPos[1] - 3 - nu * 4, { '#': hx('#ffe698') });
          }
        }

        // ---- Mechanic's Hand (periodic sweep OR live drag hand!) ----
        let hp = -1, hxp = 0, hyp = 0;
        if (dragHand) {
          hp = 1; hxp = dragHand[0]; hyp = dragHand[1];
        } else if (c >= 1 && c < 2.9) {
          hp = c < 1.8 ? ease((c - 1) / 0.8) : c < 2.1 ? 1 : 1 - ease((c - 2.1) / 0.8);
          const sweep = c >= 1.8 && c < 2.1 ? ease((c - 1.8) / 0.3) : c >= 2.1 ? 1 : 0;
          const phi = lerp(-2.05, -0.95, sweep), rr = fR + 1.5;
          hxp = lerp(n + 6, FH[0] + Math.cos(phi) * rr, hp);
          hyp = lerp(-6, FH[1] + Math.sin(phi) * rr, hp);
        }
        if (hp > 0) {
          L1.d.fill(0);
          if (!dragHand) {
            const el = [hxp + 9, hyp - 8];
            limb(L1, el[0], el[1], hxp + 1.5, hyp - 1, 1.9, SK);
            limb(L1, el[0] + 5, el[1] - 5, el[0] - 0.5, el[1] + 0.5, 2.7, BR_FRAME.Cobalt.map(cc => mix(cc, BR.wall[2], 0.55)).slice(1));
          }
          K.ell(L1, hxp, hyp, 2.3, 1.8, (x, y, nx, ny) => (ny < -0.3 ? SK[3] : nx < -0.5 ? SK[1] : SK[2]));
          for (let f = 0; f < 4; f++) put(L1, Math.round(hxp - 2 + f), Math.round(hyp + 2), f & 1 ? SK[2] : SK[3]);
          K.commit(g, L1, ink);
        }

        // ---- Interactive Sparks / Bubble Splash Particles ----
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i]; b.age += dt;
          if (b.age > b.life) { bursts.splice(i, 1); continue; }
          b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 30 * dt;
          put(g, Math.round(b.x), Math.round(b.y), b.col);
        }
        // Rare Find bespoke additions (standard Bicycle Repair only, zero allocs)
        if (rf && rf.tier === 1) {
          // Rare · Brass Bell: gleaming gold brass bell on the handlebar/stem with pulsing chime arcs & golden hub glints!
          const bx0 = clamp(Math.round(HB[0]), 4, n - 5), by0 = clamp(Math.round(HB[1] - 3), 3, n - 5);
          const ring = frac(t * 0.45) < 0.35;
          rect(g, bx0 - 1, by0, 4, 2, BR.brass[2]);
          rect(g, bx0, by0 - 1, 2, 1, ring ? WHITE : BR.brass[4]);
          put(g, bx0 - 2, by0 + 1, BR.brass[1]);
          if (ring) {
            const p = frac(t * 3.5);
            const r = 2 + Math.round(p * 3);
            put(g, bx0 - r, by0 - 1, BR.brass[4]); put(g, bx0 + 2 + r, by0 - 1, BR.brass[4]);
            put(g, bx0 + 1, by0 - 1 - r, WHITE);
          }
          if (Math.sin(t * 5) > 0.2) { put(g, Math.round(FH[0]), Math.round(FH[1]), BR.brass[4]); put(g, Math.round(RH[0]), Math.round(RH[1]), BR.brass[4]); }
        } else if (rf && rf.tier === 2) {
          // Secret · Monarch Butterfly: vibrant orange-and-black monarch butterfly fluttering around the spinning wheel!
          const bx = Math.round(24 + Math.sin(t * 1.35) * 11);
          const by = Math.round(15 + Math.cos(t * 2.1) * 5);
          const open = Math.sin(t * 11) > -0.15;
          const mOr = hx('#f88224'), mHi = hx('#ffd058'), mBlk = ink;
          put(g, bx, by, mBlk); put(g, bx, by + 1, mBlk);
          if (open) {
            put(g, bx - 1, by, mOr); put(g, bx - 2, by - 1, mOr); put(g, bx - 2, by, mBlk); put(g, bx - 1, by - 1, mHi);
            put(g, bx + 1, by, mOr); put(g, bx + 2, by - 1, mOr); put(g, bx + 2, by, mBlk); put(g, bx + 1, by - 1, mHi);
            put(g, bx - 1, by + 1, mOr); put(g, bx + 1, by + 1, mOr);
          } else {
            put(g, bx - 1, by - 1, mOr); put(g, bx + 1, by - 1, mOr); put(g, bx, by - 2, mBlk);
          }
        }
      };
    },
  });
})();

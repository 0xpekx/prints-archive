// Daily issue: from collections-replacements/lab/public/js/p79-wonders.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Wonders: small marvels seen up close, as chunky pixel art (Daily issue lab). A glass garden misting
// over on a sill, a little satellite over a world's limb, and ants digging in a glass farm. Each piece has one clear
// light line, rich standard sibling variety, tactile tap + drag interaction, and three transformative 1/400 legendaries.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Specimen Shelf' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect, line } = X;
  const TAU = Math.PI * 2, hx = K.hx;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pal = a => a.map(hx);
  const addC = (v, c, k) => (255 << 24 | Math.min(255, (v >> 16 & 255) + (c >> 16 & 255) * k) << 16 | Math.min(255, (v >> 8 & 255) + (c >> 8 & 255) * k) << 8 | Math.min(255, (v & 255) + (c & 255) * k)) >>> 0;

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
  // tiny seeded generator for per-cycle rebuilds
  const rng = s => { let a = (s >>> 0) || 1; return () => { a = a + 0x6d2b79f5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };

  // K.glow's stepped halo without a square root per cell; addL = true adds light instead of mixing toward it
  function glow(g, cx, cy, r, col, steps = 4, a = 0.6, addL = false, mask) {
    const { n, d } = g, cr = col & 255, cg = col >> 8 & 255, cb = col >> 16 & 255, r2s = [], ks = [];
    for (let q = 1; q <= steps; q++) { const t = (q - 1) / steps; r2s.push((r * (1 - t)) * (r * (1 - t))); ks.push(q / steps * a); }
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(n - 1, Math.ceil(cy + r)); y++) {
      const dy = y + 0.5 - cy;
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
        const dx = x + 0.5 - cx, e = dx * dx + dy * dy, i = y * n + x;
        if (e >= r2s[0] || (mask && !mask[i])) continue;
        let q = 0; while (q + 1 < steps && e < r2s[q + 1]) q++;
        const k = ks[q], v = d[i], vr = v & 255, vg = v >> 8 & 255, vb = v >> 16 & 255;
        d[i] = addL ? (255 << 24 | Math.min(255, vb + cb * k) << 16 | Math.min(255, vg + cg * k) << 8 | Math.min(255, vr + cr * k)) >>> 0
          : (255 << 24 | (vb + (cb - vb) * k) << 16 | (vg + (cg - vg) * k) << 8 | (vr + (cr - vr) * k)) >>> 0;
      }
    }
  }
  function ring(g, cx, cy, rad, col, alpha = 0.85, mask = null) {
    const { n, d } = g, steps = Math.max(12, Math.ceil(rad * 6.5));
    for (let k = 0; k < steps; k++) {
      const a = k / steps * TAU, x = Math.round(cx + Math.cos(a) * rad), y = Math.round(cy + Math.sin(a) * rad);
      if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const i = y * n + x; if (mask && !mask[i]) continue;
      d[i] = alpha >= 0.99 ? col : mix(d[i], col, alpha);
    }
  }

  // ================================================================ TERRARIUM
  // Light line: sun through a side window (pale gold morning, warm apricot golden hour, cool silver rain, moonlit
  // night) or warm amber lamp; room stays calm behind so the glass rim, moss crest, flora and creature read clearly.
  const TR_LIGHTS = {
    Morning:       { key: '#ffe2a4', amb: '#283244', sink: 0.05, warm: 0.12, len: 1.0, wall: '#2a3236 #3a4846 #4f625a #688070 #869c86', sky: '#8cbcea #acd2f4 #d8eefa', fog: '#e2ece6', sill: 'oak' },
    'Golden Hour': { key: '#ffae5c', amb: '#2c182a', sink: 0.08, warm: 0.28, len: 1.25, wall: '#3c2026 #563030 #78463a #9e6448 #c4885a', sky: '#6c5086 #c8706c #ffc47e', fog: '#f2dac2', sill: 'mahogany' },
    'Rainy Day':   { key: '#d4e8f8', amb: '#1e2838', sink: 0.10, warm: 0.04, len: 0.65, wall: '#242d38 #34404e #485868 #5e7080 #7a8d9c', sky: '#586c82 #7a8fa4 #a4b8c8', fog: '#dce8f0', sill: 'cream' },
    Lamp:          { key: '#ffb05c', amb: '#1c1220', sink: 0.16, warm: 0.30, len: 0.85, wall: '#140c16 #22161f #362428 #50362e #70503a', fog: '#e0c8a4', sill: 'oak' },
    Moonlit:       { key: '#a8d8ff', amb: '#0c1426', sink: 0.24, warm: 0.18, len: 0.95, wall: '#0c1220 #141e30 #1e2d42 #2c4058 #3e5872', sky: '#0a1228 #122040 #223860', fog: '#c2dcf0', sill: 'slate' },
  };
  const TR_SILLS = {
    oak:      pal(['#2c120c', '#5e2e16', '#8a542d', '#a98460', '#c9b498']),
    mahogany: pal(['#220a08', '#481a14', '#723020', '#9a543a', '#c48060']),
    cream:    pal(['#3e3a38', '#68625c', '#948e84', '#beb8aa', '#e2dcd0']),
    slate:    pal(['#141822', '#262d3c', '#3e485a', '#5c687c', '#8492a6']),
  };
  const TR_MOSS = pal(['#0e2414', '#1e4418', '#356a1c', '#5e8e30', '#94b45c', '#c8d890']);
  const TR_FERN = pal(['#0c2a1e', '#1c5832', '#3e8a44', '#86b86a']);
  const TR_SOIL = pal(['#120a0a', '#2a1810', '#43301f']);
  const TR_SAND = pal(['#6a4228', '#9c663c', '#c8925a', '#e6be88']);
  const TR_GRAV = pal(['#4f4641', '#79695c', '#9e9283', '#c1bdb3']);
  const TR_STONE = pal(['#3a3a44', '#5c5c68', '#86868e', '#b4b2b2']);
  const TR_SHELL = pal(['#472215', '#8e480d', '#bd8547', '#dfc79f']);
  const TR_SLUG = pal(['#4a4038', '#7e7060', '#b0a088']);
  const TR_BUG = pal(['#4a0a0c', '#9a1a12', '#d8381c', '#ff8a5a']);
  const TR_FROG = pal(['#163414', '#2c6822', '#5ea034', '#a8d45e', '#f0e27c']);
  const TR_BEET = pal(['#14122e', '#28367a', '#4472b8', '#90c8ea', '#e8a858']);
  const TR_CAP = pal(['#4b1d1f', '#963622', '#c57145', '#e0b491']);
  const TR_STEM = pal(['#8a7a62', '#c4b494', '#ece0c4']);
  const TR_SUCC = pal(['#163333', '#28685e', '#699b87', '#b3cbba']);
  const TR_ORCH = pal(['#4a1236', '#982c68', '#dc649c', '#ffb6d4', '#ffe066']);
  const TR_BARK = pal(['#26140c', '#4c2c1a', '#74482c', '#9a6a44']);
  const TR_BLOSS = pal(['#6a2238', '#b8486a', '#ec8aa4', '#ffd0dc']);
  const TR_CORK = pal(['#3e2414', '#6e4a2c', '#9e7448', '#c8a272']);
  const TR_BRASS = pal(['#2a1c0a', '#644418', '#a67a2c', '#d8b058', '#f6e29c']);
  const TR_FRAME = pal(['#8a8478', '#b8b0a0', '#e0d8c4']);
  const TR_GLASS = hx('#eaf6f0');

  const TR_SNAIL = K.spr(['..SSS....', '.SHHSS..e', 'SHsssSS.b', 'SSsHsSS.b', '.SSssSbbb', 'bbbbbbbbb']);
  const TR_LADY  = K.spr(['.RHR..', 'RHRDRk', 'RDRRRk', '.l.l.l']);
  const TR_FROG_SP = K.spr(['..GG.e.', '.GHHGG.', 'GGgggGG', 'gG..gGg']);
  const TR_BEET_SP = K.spr(['..BBB.h', '.BHHBBh', 'BBbbbBB', '.l.l.l.']);

  // Half-width profile for 6 distinct glass jar silhouettes
  function trProfile(shape, cx, baseY, W, n) {
    const hw = new Float32Array(n); let top = n, bot = baseY - 1, body = 0;
    const deco = {};
    const set = (y, w) => { if (y >= 0 && y < n && w > hw[y]) { hw[y] = w; if (y < top) top = y; } };
    if (shape === 'Bottle') {
      const H = 26, cyb = baseY - H / 2, ry = H / 2, neck = 4.5, neckTop = baseY - H - 3;
      for (let y = baseY - H; y < baseY; y++) { const v = (y + 0.5 - cyb) / ry, p = v > 0 ? 4 : 2.1; set(y, W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), p)), 1 / p)); }
      for (let y = neckTop; y < baseY - H + 4; y++) set(y, y === neckTop ? neck + 1 : neck);
      deco.cork = neckTop; deco.neck = neck; body = baseY - H + 3;
    } else if (shape === 'Bowl') {
      const r = W + 1.4, cyc = baseY - r * 0.92, y0 = Math.round(cyc - r * 0.72);
      for (let y = y0; y < baseY; y++) { const dy = y + 0.5 - cyc; set(y, Math.sqrt(Math.max(0, r * r - dy * dy))); }
      deco.lip = y0; body = y0 + 2;
    } else if (shape === 'Dome') {
      const gb = baseY - 3, side = 12, y0 = Math.round(gb - side - W);
      for (let y = y0; y < gb; y++) { const dy = (gb - side) - (y + 0.5); set(y, dy > 0 ? Math.sqrt(Math.max(0, W * W - dy * dy)) : W); }
      bot = gb - 1; deco.base = gb; deco.knob = y0; body = y0 + 4;
    } else if (shape === 'Lantern') {
      const gb = baseY - 2, side = 15, roof = 10, y0 = gb - side - roof;
      for (let y = y0; y < gb; y++) {
        const dy = y - y0;
        const w = dy < roof ? Math.max(2.2, 2.2 + (W - 2.2) * (dy / roof)) : W;
        set(y, w);
      }
      bot = gb - 1; deco.lantern = { y0, roofY: y0 + roof, gb }; body = y0 + roof - 1;
    } else if (shape === 'Flask') {
      const H = 25, neckTop = baseY - H - 5, neck = 3.6;
      for (let y = neckTop; y < baseY; y++) {
        let w;
        if (y < baseY - H + 3) w = y === neckTop ? neck + 1 : neck;
        else if (y >= baseY - 4) w = W - (y - (baseY - 4)) * 0.55;
        else { const u = (y - (baseY - H + 3)) / (H - 7); w = neck + (W - neck) * Math.pow(u, 0.92); }
        set(y, w);
      }
      deco.cork = neckTop; deco.neck = neck; body = baseY - H + 5;
    } else { // Jar
      const H = 25, y0 = baseY - H;
      for (let y = y0; y < baseY; y++) { const k = y - y0, b = baseY - 1 - y; let w = W; if (b < 2) w -= [1.4, 0.5][b]; if (k < 3) w = W - 2.5 + [0, 1.4, 2.1][k]; set(y, w); }
      deco.lid = y0 - 2; body = y0 + 3;
    }
    return { hw, top, bot, body, deco };
  }

  // ---- Terrarium Legendaries
  function makeTerrariumLeg(leg, U, g) {
    const { n, d } = g, R = leg.R, seed = R.int(1, 99999);
    if (leg.id === 0) {
      // LEGENDARY 1: Bioluminescent Sanctuary
      const glowK = R.pick(['Cyan', 'Violet', 'Coral', 'Gold']);
      const floraK = R.pick(['Crystal Shrooms', 'Spore Ferns', 'Jelly Bloom']);
      const vesK = R.pick(['Alchemist Flask', 'Bell Dome', 'Hex Lantern']);
      T(g, 'Glow', glowK); T(g, 'Flora', floraK); T(g, 'Vessel', vesK);
      const GLOWS = {
        Cyan:   pal(['#082438', '#14587c', '#28a8cc', '#6ce8f8', '#d4fcff']),
        Violet: pal(['#1c0c36', '#4c1e84', '#9444dc', '#d28eff', '#f6dcff']),
        Coral:  pal(['#340a1c', '#7c1c42', '#cc3e70', '#ff88ac', '#ffdae6']),
        Gold:   pal(['#301c06', '#724410', '#c48024', '#ffc856', '#fff2b8']),
      };
      const GL = GLOWS[glowK], key = GL[3], hot = GL[4];
      const ROOM = pal(['#050712', '#0a0e1e', '#10162c', '#18223c']);
      const SHELF = pal(['#0a0c18', '#161b2c', '#262e44', '#3c4864']);
      const MOSS = pal(['#08101c', '#102032', '#1c384a', '#2e5868']);
      const ls = R.sign(), sy = 40, baseY = sy + 3;
      const shape = vesK === 'Alchemist Flask' ? 'Flask' : vesK === 'Bell Dome' ? 'Dome' : 'Lantern';
      const W = R.range(13.5, 15.2), cx = Math.round(n / 2 + R.range(-2.5, 2.5)) + 0.5;
      const P = trProfile(shape, cx, baseY, W, n), hw = P.hw, inJ = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) if (hw[y] > 0) for (let x = 0; x < n; x++) if (Math.abs(x + 0.5 - cx) <= hw[y]) inJ[y * n + x] = 1;
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; if (inJ[i] && inJ[i - 1] && inJ[i + 1] && inJ[i - n] && inJ[i + n]) inJ[i] = 2; }
      const IN = (x, y) => x >= 0 && y >= 0 && x < n && y < n && inJ[y * n + x] === 2;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      for (let y = 0; y < sy; y++) for (let x = 0; x < n; x++) {
        const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - (baseY - 14));
        bg[y * n + x] = ROOM[dist < 14 ? 3 : dist < 22 ? 2 : dist < 31 ? 1 : 0];
      }
      // distant starry window arch or dark alchemy bottles in background
      if (R.bool(0.55)) {
        const wx = ls < 0 ? 4 : n - 12;
        for (let y = 4; y < sy - 1; y++) for (let x = wx; x < wx + 8; x++) {
          const edge = x === wx || x === wx + 7 || y === 4 || y === 20;
          bg[y * n + x] = edge ? ROOM[3] : ROOM[0];
          if (!edge && K.hash(x, y, seed) < 0.08) bg[y * n + x] = mix(GL[2], WHITE, 0.5);
        }
      }
      // obsidian shelf
      for (let y = sy; y < n; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y === sy ? SHELF[2] : y < sy + 4 ? SHELF[3] : y === sy + 4 ? SHELF[2] : SHELF[y > sy + 7 ? 0 : 1];
      }
      // shelf glow spill directly beneath the jar
      glow(g0, cx, sy + 2.5, W + 6, GL[2], 5, 0.55, true);
      glow(g0, cx, baseY - 12, W + 9, GL[1], 5, 0.45, true);
      // dark velvet moss hills inside
      const gb = P.bot - 1, soilTop = gb - 4, mTop = new Int16Array(n);
      const h1 = R.range(-0.35, 0.35) * W, h2 = -h1 * 0.9;
      for (let x = 0; x < n; x++) {
        const hh = 5.2 * Math.exp(-(((x - (cx + h1)) / 5.5) ** 2)) + 3.2 * Math.exp(-(((x - (cx + h2)) / 4.8) ** 2));
        mTop[x] = Math.round(soilTop - 2 - hh);
      }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (inJ[i] !== 2) continue;
        if (y >= gb - 2) bg[i] = K.hash(x >> 1, y, seed) < 0.35 ? GL[0] : SHELF[1];
        else if (y >= soilTop) bg[i] = ROOM[1];
        else if (y >= mTop[x]) {
          const k = y - mTop[x];
          bg[i] = k === 0 ? mix(MOSS[3], GL[2], 0.45) : k === 1 ? MOSS[2] : MOSS[1];
        } else bg[i] = mix(bg[i], GL[0], 0.35);
      }
      if (P.deco.base) for (let y = P.deco.base; y < baseY; y++) for (let x = 0; x < n; x++) if (Math.abs(x + 0.5 - cx) <= W + 1.5) bg[y * n + x] = y === P.deco.base ? GL[2] : SHELF[1];
      let xa = n, xb = -1;
      for (let x = 0; x < n; x++) if (IN(x, mTop[x] - 3)) { xa = Math.min(xa, x); xb = Math.max(xb, x); }
      const atX = f => clamp(Math.round(xa + (xb - xa) * f), xa + 2, xb - 2);
      // flora nodes
      const nodes = [];
      if (floraK === 'Crystal Shrooms') {
        const cnt = R.int(3, 5);
        for (let k = 0; k < cnt; k++) {
          const tx = atX(0.16 + k / Math.max(1, cnt - 1) * 0.68 + R.range(-0.05, 0.05));
          nodes.push({ x: tx, y: mTop[tx], h: R.int(4, 9), r: R.int(2, 4), ph: R.range(0, TAU) });
        }
      } else if (floraK === 'Spore Ferns') {
        for (let k = 0; k < 2; k++) {
          const tx = atX(k === 0 ? R.range(0.28, 0.44) : R.range(0.58, 0.74));
          nodes.push({ x: tx, y: mTop[tx], size: k === 0 ? 12 : 9, ph: R.range(0, TAU) });
        }
      } else { // Jelly Bloom
        const cnt = R.int(2, 3);
        for (let k = 0; k < cnt; k++) {
          const tx = atX(0.24 + k * (cnt === 2 ? 0.5 : 0.26));
          nodes.push({ x: tx, y: mTop[tx] - R.int(6, 11), r: R.int(3, 4), ph: R.range(0, TAU) });
        }
      }
      const spores = Array.from({ length: 14 }, (_, k) => ({ x: cx + (K.hash(k, 1, seed) - 0.5) * W * 1.4, y: P.body + 3 + K.hash(k, 2, seed) * 16, sp: 1.5 + K.hash(k, 3, seed) * 2.5, ph: K.hash(k, 4, seed) * TAU }));
      const bursts = [], trail = [];
      let tapCnt = 0, pulseBoost = 0;
      const front = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (!inJ[i]) continue;
        if (inJ[i] === 1) front.push(i, 1);
        else if (P.deco.lantern && (y === P.deco.lantern.roofY || Math.abs(Math.abs(x + 0.5 - cx) - hw[y] * 0.5) < 0.7)) front.push(i, 3);
        else { const f = (x + 0.5 - cx) * ls / Math.max(1, hw[y]); if (f > 0.62 && f < 0.78 && y > P.body + 2 && y < P.bot - 6) front.push(i, 2); }
      }
      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        pulseBoost = Math.max(0, pulseBoost - dt * 1.8);
        for (const tp of g.input.taps()) {
          tapCnt++; pulseBoost = 1;
          const tx = tp.x * n, ty = tp.y * n;
          for (let k = 0; k < 10; k++) {
            const a = K.hash(tapCnt, k, 71) * TAU, sp = 3 + K.hash(tapCnt, k, 73) * 7;
            bursts.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, age: 0 });
          }
          if (bursts.length > 40) bursts.splice(0, bursts.length - 40);
        }
        if (g.input.down && g.input.inside) {
          trail.push({ x: g.input.x * n, y: g.input.y * n, age: 0 });
          if (trail.length > 22) trail.shift();
        }
        d.set(bg);
        const pulse = 0.72 + 0.28 * Math.sin(t * 2.1) + pulseBoost * 0.35;
        // pulsing shelf glow
        glow(g, cx, sy + 2.2, 8 + pulse * 3, GL[2], 3, 0.32 * pulse, true);
        // draw glowing flora
        if (floraK === 'Crystal Shrooms') {
          for (const m of nodes) {
            const mp = 0.7 + 0.3 * Math.sin(t * 2.4 + m.ph) + pulseBoost * 0.3;
            glow(g, m.x, m.y - m.h - 1, m.r + 3.5, GL[2], 3, 0.45 * mp, true, inJ);
            for (let q = 1; q <= m.h; q++) if (IN(m.x, m.y - q)) d[(m.y - q) * n + m.x] = q === m.h ? GL[3] : GL[1];
            for (let dy = -2; dy <= 0; dy++) for (let dx = -m.r; dx <= m.r; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > m.r + 1) continue;
              const px = m.x + dx, py = m.y - m.h + dy;
              if (IN(px, py)) d[py * n + px] = dy === -2 || (dy === -1 && Math.abs(dx) < m.r - 1) ? hot : dy === -1 ? key : GL[2];
            }
          }
        } else if (floraK === 'Spore Ferns') {
          for (const fr of nodes) {
            for (let k = 0; k < 7; k++) {
              const side = k - 3, len = fr.size * (1 - Math.abs(side) * 0.12);
              let x = fr.x + 0.5, y = fr.y - 0.5, a = -Math.PI / 2 + side * 0.34 + 0.08 * Math.sin(t * 1.1 + fr.ph + k);
              for (let q = 0; q < len; q++) {
                x += Math.cos(a); y += Math.sin(a); a += side * 0.05;
                const px = Math.round(x - 0.5), py = Math.round(y - 0.5);
                if (IN(px, py)) d[py * n + px] = q > len - 2.2 ? hot : q > len * 0.5 ? key : GL[1];
                if (q > 1 && q < len - 1 && (q & 1)) {
                  const nx = -Math.sin(a), ny = Math.cos(a);
                  for (const sg of [-1, 1]) { const lx = Math.round(x + nx * sg - 0.5), ly = Math.round(y + ny * sg - 0.5); if (IN(lx, ly)) d[ly * n + lx] = GL[2]; }
                }
              }
              const tx = Math.round(x - 0.5), ty = Math.round(y - 0.5);
              if (IN(tx, ty)) glow(g, tx, ty, 3, GL[2], 2, 0.35 * pulse, true, inJ);
            }
          }
        } else { // Jelly Bloom
          for (const jb of nodes) {
            const by = jb.y + Math.sin(t * 1.8 + jb.ph) * 1.4;
            glow(g, jb.x, by, jb.r + 4, GL[2], 3, 0.45 * pulse, true, inJ);
            for (let dx = -jb.r + 1; dx <= jb.r - 1; dx += 2) {
              for (let q = 1; q <= 6; q++) {
                const px = Math.round(jb.x + dx + Math.sin(t * 3 + q * 0.6 + jb.ph) * 0.6), py = Math.round(by + q);
                if (IN(px, py)) d[py * n + px] = q < 3 ? GL[3] : GL[1];
              }
            }
            for (let dy = -jb.r; dy <= 1; dy++) for (let dx = -jb.r; dx <= jb.r; dx++) {
              const e = (dx / jb.r) ** 2 + (dy / (jb.r * 0.85)) ** 2; if (e > 1) continue;
              const px = Math.round(jb.x + dx), py = Math.round(by + dy);
              if (IN(px, py)) d[py * n + px] = e < 0.3 ? hot : e < 0.7 ? key : GL[2];
            }
          }
        }
        // glowing sprite snail crawling along the moss
        {
          const rng2 = Math.max(2, xb - xa - 6);
          const ph = ((t * 1.1 + seed) % (rng2 * 2) + rng2 * 2) % (rng2 * 2);
          const fw = ph < rng2, bx = Math.round(xa + 2 + (fw ? ph : rng2 * 2 - ph)), by = mTop[clamp(bx, 0, n - 1)] - 1;
          glow(g, bx, by - 1, 4.2, GL[3], 2, 0.45, true, inJ);
          if (IN(bx, by)) d[by * n + bx] = hot;
          if (IN(bx + (fw ? 1 : -1), by)) d[by * n + bx + (fw ? 1 : -1)] = key;
          if (IN(bx, by - 1)) d[(by - 1) * n + bx] = hot;
          if (IN(bx - (fw ? 1 : -1), by - 1)) d[(by - 1) * n + bx - (fw ? 1 : -1)] = GL[2];
        }
        // rising glowing spores
        for (const sp of spores) {
          const spanY = Math.max(4, P.bot - P.body - 8);
          const yy = P.bot - 6 - ((t * sp.sp + sp.ph * 5) % spanY);
          const xx = sp.x + Math.sin(t * 1.4 + sp.ph) * 1.6;
          const ix = Math.round(xx), iy = Math.round(yy);
          if (IN(ix, iy)) d[iy * n + ix] = Math.sin(t * 4 + sp.ph) > 0 ? hot : key;
        }
        // tap bursts & drag luminous ribbon
        for (let q = bursts.length - 1; q >= 0; q--) {
          const b = bursts[q]; b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 2.5 * dt;
          if (b.age > 1.4) { bursts.splice(q, 1); continue; }
          const ix = Math.round(b.x), iy = Math.round(b.y);
          if (ix >= 0 && iy >= 0 && ix < n && iy < n) d[iy * n + ix] = mix(d[iy * n + ix], b.age < 0.5 ? hot : key, 1 - b.age / 1.4);
        }
        for (let q = trail.length - 1; q >= 0; q--) {
          const tr = trail[q]; tr.age += dt; tr.y -= dt * 2.2;
          if (tr.age > 1.6) { trail.splice(q, 1); continue; }
          glow(g, tr.x, tr.y, 2.5, key, 2, (1 - tr.age / 1.6) * 0.7, true);
        }
        // glass rim & shine
        for (let k = 0; k < front.length; k += 2) {
          const i = front[k], m = front[k + 1];
          d[i] = m === 1 ? mix(d[i], GL[3], 0.55) : m === 3 ? SHELF[2] : mix(d[i], hot, 0.55);
        }
      };
    }

    if (leg.id === 1) {
      // LEGENDARY 2: Bullion Dome (Metal — Solid 24k Gold Bullion)
      const bulK = R.pick(['24k Mirror', 'Rose Ingot', 'Imperial Gold']);
      const scpK = R.pick(['Gold Bonsai', 'Bullion Fern', 'Lotus Gem']);
      const vltK = R.pick(['Laser Grid', 'Ingot Stack', 'Vault Shafts']);
      T(g, 'Bullion', bulK); T(g, 'Sculpture', scpK); T(g, 'Vault', vltK);
      const BULS = {
        '24k Mirror':    { gd: pal(['#281404', '#623408', '#b67212', '#f4ba2e', '#ffe67a', '#fff8cc']), acc: pal(['#480818', '#b81c38', '#ff4868', '#ffc4d0']) },
        'Rose Ingot':    { gd: pal(['#2c0e0c', '#6c2418', '#bc5632', '#f49a5c', '#ffd8a2', '#fff4e0']), acc: pal(['#083028', '#14846c', '#48e8c0', '#c8fff0']) },
        'Imperial Gold': { gd: pal(['#221206', '#54320c', '#9e6c1a', '#e8b842', '#fff094', '#fffce8']), acc: pal(['#0c1e48', '#2058b4', '#5cc0ff', '#d4f2ff']) },
      }[bulK];
      const GD = BULS.gd, AC = BULS.acc;
      const VLT = pal(['#08060c', '#120e18', '#1e1624', '#2e2230']);
      const sy = 38, baseY = sy + 2, W = 14.2, cx = 25.5;
      const P = trProfile('Dome', cx, baseY, W, n), hw = P.hw, inJ = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) if (hw[y] > 0) for (let x = 0; x < n; x++) if (Math.abs(x + 0.5 - cx) <= hw[y]) inJ[y * n + x] = 1;
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; if (inJ[i] && inJ[i - 1] && inJ[i + 1] && inJ[i - n] && inJ[i + n]) inJ[i] = 2; }
      const IN = (x, y) => x >= 0 && y >= 0 && x < n && y < n && inJ[y * n + x] === 2;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      // Dark smoked-bronze vault backdrop with bespoke architectural variant
      for (let y = 0; y < sy + 4; y++) for (let x = 0; x < n; x++) {
        const dist = Math.hypot(x - cx, y - 22);
        let c = VLT[dist < 17 ? 3 : dist < 24 ? 2 : dist < 32 ? 1 : 0];
        if (vltK === 'Vault Shafts') {
          const beam = Math.abs((x - 10) - y * 0.42);
          if (beam < 4.2) c = mix(c, GD[2], 0.22);
          else if (Math.abs((x - 32) - y * 0.42) < 2.6) c = mix(c, GD[1], 0.22);
          if (x % 7 === 0) c = mix(c, VLT[0], 0.45);
        } else if (vltK === 'Laser Grid') {
          const rad = Math.hypot(x - cx, y - 24);
          if (Math.abs(rad - 21.5) < 0.7) c = mix(VLT[3], GD[1], 0.55);
          if (Math.abs((x + y * 1.1) - 36) < 0.55 || Math.abs((x - y * 1.1) - 10) < 0.55) c = mix(c, AC[1], 0.58);
        }
        bg[y * n + x] = c;
      }
      // Obsidian vault counter floor
      for (let y = sy + 2; y < n; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y === sy + 2 ? VLT[3] : y < sy + 6 ? VLT[2] : y < sy + 9 ? VLT[1] : VLT[0];
      }
      // Optional stacked 24k bullion bars flanking behind the dome
      if (vltK === 'Ingot Stack') {
        const drawBar = (bx, by, bw, bh) => {
          for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) {
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            const top = y === by, bot = y === by + bh - 1, lft = x === bx, rgt = x === bx + bw - 1;
            bg[y * n + x] = top ? GD[4] : lft ? GD[3] : (bot || rgt) ? GD[0] : (x - bx < bw * 0.45 ? GD[3] : GD[2]);
          }
        };
        drawBar(2, sy - 2, 10, 5); drawBar(4, sy - 6, 8, 4);
        drawBar(38, sy - 2, 10, 5); drawBar(39, sy - 6, 8, 4);
      }
      // Heavy trapezoidal 24k Gold Bullion plinth beneath the dome
      for (let y = sy - 1; y <= sy + 8; y++) {
        const taper = (y - (sy - 1)) * 0.55;
        const xl = Math.round(cx - W - 1.5 - taper), xr = Math.round(cx + W + 1.5 + taper);
        for (let x = xl; x <= xr; x++) {
          if (x < 0 || x >= n || y < 0 || y >= n) continue;
          const u = (x - xl) / Math.max(1, xr - xl);
          let c;
          if (y === sy - 1) c = u < 0.65 ? GD[5] : GD[4];
          else if (y === sy) c = u < 0.35 ? GD[4] : u < 0.72 ? GD[3] : GD[2];
          else if (y === sy + 8) c = GD[0];
          else if (x === xl || x === xl + 1) c = GD[4];
          else if (x === xr || x === xr - 1) c = GD[0];
          else c = u < 0.28 ? GD[4] : u < 0.55 ? GD[3] : u < 0.8 ? GD[2] : GD[1];
          bg[y * n + x] = c;
        }
      }
      // Stamped 999.9 bullion hallmark recess on front of plinth
      for (let y = sy + 2; y <= sy + 5; y++) for (let x = 18; x <= 32; x++) {
        const edge = y === sy + 2 || y === sy + 5 || x === 18 || x === 32;
        bg[y * n + x] = edge ? (y === sy + 5 || x === 32 ? GD[4] : GD[0]) : (y === sy + 3 && (x === 20 || x === 22 || x === 24 || x === 26 || x === 29) ? GD[0] : GD[2]);
      }
      // Warm gold spill onto dark counter
      glow(g0, cx, sy + 7.5, 16, GD[2], 4, 0.35, true);
      // Terraced solid-gold bullion strata inside the dome
      const gb = P.bot, strataTop = gb - 6;
      const ridge = new Int16Array(n);
      for (let x = 0; x < n; x++) ridge[x] = Math.round(strataTop - 1.8 * Math.exp(-(((x - cx) / 7.5) ** 2)));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (inJ[i] !== 2) continue;
        if (y >= ridge[x]) {
          const dy = y - ridge[x], u = (x + 0.5 - cx) / W;
          if (dy === 0) bg[i] = u < 0.25 ? GD[5] : GD[4];
          else if (dy === 3) bg[i] = GD[0];
          else if (dy === 4) bg[i] = u < 0.2 ? GD[4] : GD[3];
          else bg[i] = u < -0.2 ? GD[3] : u < 0.4 ? GD[2] : GD[1];
        } else {
          bg[i] = mix(VLT[1], GD[0], 0.38);
        }
      }
      // Crown finial atop the bullion dome
      for (let dx = -2; dx <= 2; dx++) put(g0, Math.round(cx + dx), P.deco.knob - 1, dx <= 0 ? GD[4] : GD[2]);
      put(g0, Math.round(cx), P.deco.knob - 2, GD[5]); put(g0, Math.round(cx), P.deco.knob - 3, WHITE);

      const star4 = (gx, gy, arm, hot) => {
        const ix = Math.round(gx), iy = Math.round(gy);
        put(g, ix, iy, WHITE);
        for (let q = 1; q <= arm; q++) {
          const col = q === 1 ? (hot ? WHITE : GD[5]) : q === 2 ? GD[4] : GD[3];
          put(g, ix - q, iy, col); put(g, ix + q, iy, col); put(g, ix, iy - q, col); put(g, ix, iy + q, col);
        }
      };
      const glintPts = [
        { x: cx - W + 1.5, y: P.body + 4, ph: 0.4, arm: 3 },
        { x: cx + W - 2.5, y: sy - 1, ph: 1.9, arm: 3 },
        { x: cx - W - 1.5, y: sy - 1, ph: 3.3, arm: 3 },
        { x: cx, y: P.deco.knob - 3, ph: 0.9, arm: 2 },
        { x: cx + 4, y: P.body + 7, ph: 4.5, arm: 2 },
      ];
      const flecks = Array.from({ length: 10 }, (_, k) => ({ x: cx + (K.hash(k, 1, seed) - 0.5) * W * 1.4, y: P.body + 3 + K.hash(k, 2, seed) * 16, ph: K.hash(k, 3, seed) * TAU }));
      const sparks = [];
      let sheenT = -9, tapCnt = 0;
      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        for (const tp of g.input.taps()) {
          tapCnt++; sheenT = t;
          const tx = tp.x * n, ty = tp.y * n;
          for (let k = 0; k < 12; k++) {
            const a = K.hash(tapCnt, k, 23) * TAU, sp = 5 + K.hash(tapCnt, k, 29) * 10;
            sparks.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, age: 0 });
          }
          if (sparks.length > 48) sparks.splice(0, sparks.length - 48);
        }
        const drag = g.input.down && g.input.inside;
        const spotX = drag ? g.input.x * n : cx - 6 + Math.sin(t * 0.7) * 6;
        const spotY = drag ? g.input.y * n : 14 + Math.cos(t * 0.55) * 3;
        if (drag) {
          sparks.push({ x: spotX, y: spotY, vx: (K.hash(Math.floor(t * 30), 1, seed) - 0.5) * 5, vy: -4, age: 0 });
          if (sparks.length > 48) sparks.shift();
        }
        d.set(bg);

        // Sweeping mirror-gold specular sheen across the bullion plinth
        const sweep = ((t - sheenT) < 1.1) ? -14 + (t - sheenT) * 36 : (spotX - cx) * 1.1;
        for (let y = sy - 1; y <= sy + 7; y++) {
          const sx = Math.round(cx + sweep - (y - sy) * 0.9);
          for (let dx = -1; dx <= 1; dx++) {
            const px = sx + dx;
            if (px > cx - W - 3 && px < cx + W + 3 && px >= 0 && px < n) {
              d[y * n + px] = dx === 0 ? GD[5] : mix(d[y * n + px], GD[4], 0.55);
            }
          }
        }

        // Solid 24k Gold Bullion Centerpiece Sculpture
        const baseX = Math.round(cx), baseTop = ridge[baseX];
        if (scpK === 'Gold Bonsai') {
          // Sculpted gnarled solid-gold trunk
          for (let q = 0; q <= 10; q++) {
            const tx = Math.round(baseX + Math.sin(q * 0.42) * 2.8), ty = baseTop - q;
            if (IN(tx, ty)) d[ty * n + tx] = GD[4];
            if (IN(tx - 1, ty)) d[ty * n + tx - 1] = GD[5];
            if (IN(tx + 1, ty)) d[ty * n + tx + 1] = GD[1];
          }
          // Three mirror-faceted bullion canopy slabs
          const pads = [[baseX - 4, baseTop - 8, 5, 2.6], [baseX + 4, baseTop - 7, 4.4, 2.3], [baseX + 1, baseTop - 12, 6.2, 3.0]];
          for (const [px, py, rx, ry] of pads) {
            K.ell(g, px, py, rx, ry, (x, y, nx, ny) => {
              if (!IN(x, y)) return 0;
              const lit = (x - spotX) * -0.08 + (ny < -0.25 ? 1.4 : ny > 0.35 ? -1.2 : 0);
              const mirrorBand = Math.abs((x - px) + (y - py) * 1.3 - Math.sin(t * 1.4) * 2.5) < 0.9;
              if (mirrorBand) return GD[5];
              return GD[clamp(Math.floor(2.6 + lit), 0, 5)];
            });
          }
        } else if (scpK === 'Bullion Fern') {
          // Faceted central gold ingot core + razor-edged hammered 24k blades
          for (let k = -3; k <= 3; k++) {
            const len = 13.5 - Math.abs(k) * 1.6;
            let x = baseX, y = baseTop, a = -Math.PI / 2 + k * 0.31 + Math.sin(t * 0.9 + k) * 0.04;
            for (let q = 0; q < len; q++) {
              x += Math.cos(a); y += Math.sin(a); a += k * 0.032;
              const ix = Math.round(x), iy = Math.round(y);
              if (IN(ix, iy)) d[iy * n + ix] = q > len - 2.5 ? GD[5] : k <= 0 ? GD[4] : GD[3];
              const nx = -Math.sin(a), ny = Math.cos(a);
              const lx = Math.round(x + nx), ly = Math.round(y + ny);
              const rx = Math.round(x - nx), ry = Math.round(y - ny);
              if (q > 1 && q < len - 1) {
                if (IN(lx, ly)) d[ly * n + lx] = GD[k < 0 ? 5 : 2];
                if (IN(rx, ry)) d[ry * n + rx] = GD[k > 0 ? 1 : 3];
              }
            }
          }
          K.ell(g, baseX, baseTop - 2, 3.2, 2.4, (x, y, nx, ny) => IN(x, y) ? GD[ny < 0 ? 5 : nx < 0 ? 4 : 2] : 0);
        } else { // Lotus Gem
          const cyL = baseTop - 6;
          // Sculpted solid-gold outer & inner lotus petals
          for (let k = -3; k <= 3; k++) {
            const a = -Math.PI / 2 + k * 0.36;
            const px = baseX + Math.cos(a) * 6.5, py = baseTop - 2 + Math.sin(a) * 5.2;
            K.ell(g, px, py, 2.4, 3.4, (x, y, nx, ny) => {
              if (!IN(x, y)) return 0;
              return GD[nx + ny < -0.3 ? 5 : nx < 0.2 ? 4 : ny > 0.3 ? 1 : 2];
            });
          }
          // Levitating faceted collector gem above the bullion lotus
          const gy = cyL - 3.5 + Math.sin(t * 2.1) * 1.1;
          glow(g, baseX, gy, 6.2, AC[2], 3, 0.42, true, inJ);
          for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) + Math.abs(dy) > 3) continue;
            const px = Math.round(baseX + dx), py = Math.round(gy + dy);
            if (IN(px, py)) d[py * n + px] = (dx <= 0 && dy < 0) ? AC[3] : dy === 0 ? AC[2] : dx > 0 ? AC[0] : AC[1];
          }
          put(g, baseX - 1, Math.round(gy) - 1, WHITE);
        }

        // Gleaming solid-gold scarab patrolling the bullion terrace
        {
          const span = 12, ph = ((t * 1.4 + seed) % (span * 2) + span * 2) % (span * 2);
          const fw = ph < span, bx = Math.round(cx - 6 + (fw ? ph : span * 2 - ph)), by = ridge[clamp(bx, 0, n - 1)] - 1;
          if (IN(bx, by)) { put(g, bx, by, GD[5]); put(g, bx - 1, by, GD[3]); put(g, bx + 1, by, GD[2]); put(g, bx, by - 1, WHITE); }
        }

        // Floating 24k gold-leaf flecks inside the dome
        for (const fl of flecks) {
          const yy = P.body + 3 + (((fl.y - P.body - t * 1.4) % 16) + 16) % 16;
          const xx = fl.x + Math.sin(t * 1.6 + fl.ph) * 1.4;
          const ix = Math.round(xx), iy = Math.round(yy);
          if (IN(ix, iy)) d[iy * n + ix] = Math.sin(t * 4.5 + fl.ph) > 0.2 ? GD[5] : GD[3];
        }

        // Mirror-polished 24k gold dome rim & razor specular reflections
        for (let y = P.top; y <= P.bot; y++) {
          const w = hw[y]; if (w <= 0) continue;
          const xl = Math.round(cx - w), xr = Math.round(cx + w);
          put(g, xl, y, GD[5]); put(g, xl + 1, y, mix(d[y * n + xl + 1], GD[4], 0.55));
          put(g, xr, y, GD[2]); put(g, xr - 1, y, mix(d[y * n + xr - 1], GD[1], 0.5));
          if (y > P.body + 1 && y < P.bot - 5) {
            const shX = Math.round(cx - w * 0.66 + clamp((spotX - cx) * 0.12, -2, 2));
            if (IN(shX, y)) d[y * n + shX] = mix(d[y * n + shX], WHITE, 0.72);
            if (IN(shX + 1, y)) d[y * n + shX + 1] = mix(d[y * n + shX + 1], GD[5], 0.42);
            const shR = Math.round(cx + w * 0.72);
            if (IN(shR, y) && y < P.body + 11) d[y * n + shR] = mix(d[y * n + shR], GD[4], 0.45);
          }
        }

        // Sharp 4-point star glints flashing on the hottest bullion edges!
        for (const gp of glintPts) {
          const pulse = Math.sin(t * 2.6 + gp.ph);
          if (pulse > -0.1) star4(gp.x, gp.y, pulse > 0.45 ? gp.arm : Math.max(2, gp.arm - 1), pulse > 0.45);
        }
        if (drag) star4(spotX, spotY, 3, true);
        // Tap golden spark shower
        for (let q = sparks.length - 1; q >= 0; q--) {
          const sp = sparks[q]; sp.age += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 12 * dt;
          if (sp.age > 0.75) { sparks.splice(q, 1); continue; }
          const ix = Math.round(sp.x), iy = Math.round(sp.y);
          if (sp.age < 0.22 && (q & 3) === 0) star4(ix, iy, 2, true);
          else put(g, ix, iy, sp.age < 0.35 ? WHITE : GD[4]);
        }
      };
    }

    // LEGENDARY 3: Comet Vessel (Astral/Space — Comet Tail Passage)
    const comK = R.pick(['Cyan-Gold Twin', 'Solar Flare', 'Ion Nova']);
    const trjK = R.pick(['Sweeping Arc', 'Orbital Halo', 'Twin Passage']);
    const bioK = R.pick(['Star Tree', 'Meteor Spires', 'Nebula Meadow']);
    T(g, 'Comet', comK); T(g, 'Trajectory', trjK); T(g, 'Biosphere', bioK);
    const COMS = {
      'Cyan-Gold Twin': { ion: pal(['#0a2442', '#165c92', '#2ea8e0', '#7aeaff', '#e4fcff']), dust: pal(['#3c1808', '#8c4212', '#e28624', '#ffd058', '#fff6c8']) },
      'Solar Flare':    { ion: pal(['#3e1606', '#983e0e', '#ee841e', '#ffd054', '#fff8d4']), dust: pal(['#0c2a42', '#1c729c', '#4cd6f4', '#a8f8ff', '#ecffff']) },
      'Ion Nova':       { ion: pal(['#0a1e48', '#1c54bc', '#42b0ff', '#98f2ff', '#f0ffff']), dust: pal(['#301044', '#7e2c8c', '#de7642', '#ffd468', '#fff6cc']) },
    }[comK];
    const ION = COMS.ion, DUST = COMS.dust;
    const SPC = pal(['#040614', '#080d24', '#10193c', '#1c2b5c']);
    const ROCK = pal(['#101424', '#222a44', '#3c4a6e', '#6c82ac']);
    const cx = 25, cy = 28, R_ORB = 12.6;
    const inO = new Uint8Array(n * n), bg = new Uint32Array(n * n), g0 = { n, d: bg };
    // Deep cosmic starfield with diagonal stardust nebula sweep
    const nebTilt = R.sign() * 0.42;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const distNeb = Math.abs((y - 22) - (x - 25) * nebTilt);
      const dth = (X.dith4(x, y) - 0.5) * 3.5;
      const lv = distNeb + dth < 6 ? 3 : distNeb + dth < 13 ? 2 : distNeb + dth < 21 ? 1 : 0;
      bg[y * n + x] = SPC[lv];
      const e = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (e <= R_ORB) inO[y * n + x] = e > R_ORB - 1.15 ? 1 : 2;
    }
    const IN = (x, y) => x >= 0 && y >= 0 && x < n && y < n && inO[y * n + x] === 2;
    glow(g0, cx - 12 * Math.sign(nebTilt), 11, 16, ION[1], 4, 0.34, true);
    glow(g0, cx + 12 * Math.sign(nebTilt), 38, 15, DUST[1], 4, 0.28, true);
    const stars = Array.from({ length: 34 }, (_, k) => ({
      x: 2 + (K.hash(k, 1, seed) * 46 | 0), y: 2 + (K.hash(k, 2, seed) * 46 | 0),
      b: K.hash(k, 3, seed), ph: K.hash(k, 4, seed) * TAU, warm: K.hash(k, 5, seed) > 0.55,
    }));
    // Floating rocky asteroid habitat inside the crystal sphere
    const astM = new Uint8Array(n * n), astTop = new Int16Array(n).fill(n);
    const astY = cy + 3;
    for (let y = cy - 1; y <= cy + 11; y++) for (let x = cx - 11; x <= cx + 11; x++) {
      if (!IN(x, y)) continue;
      const dx = (x - cx) / 9.2, dy = (y - (astY + 2)) / (y < astY + 2 ? 2.5 : 5.8);
      const crag = 1 + 0.16 * Math.sin(x * 0.75 + seed) + 0.1 * Math.cos(y * 0.9 - seed);
      if (dx * dx + dy * dy <= 0.94 * crag && y >= astY - 1 + Math.round(Math.sin(x * 0.45 + seed) * 0.9)) {
        astM[y * n + x] = 1;
        if (y < astTop[x]) astTop[x] = y;
      }
    }
    // Sweeping incandescent dual-tail comet renderer along a parametric arc function fn(s)
    const drawCometPath = (fn, sHead, sSpan, steps, frontOnly) => {
      for (let q = steps; q >= 1; q--) {
        const u = q / steps;
        const p0 = fn(sHead - u * sSpan), p1 = fn(sHead - Math.max(0, u - 0.04) * sSpan);
        const tx = p1.x - p0.x, ty = p1.y - p0.y, sp = Math.hypot(tx, ty) || 1;
        const nx = -ty / sp, ny = tx / sp;
        const fan = 0.75 + u * 2.8, alpha = Math.pow(1 - u, 0.85) * 0.92;
        const ci = ION[u < 0.18 ? 4 : u < 0.44 ? 3 : u < 0.74 ? 2 : 1];
        const cd = DUST[u < 0.18 ? 4 : u < 0.44 ? 3 : u < 0.74 ? 2 : 1];
        // Separated cyan ion plasma stream + golden curved dust stream
        for (let w = -1; w <= 1; w++) {
          const ix = Math.round(p0.x - nx * (fan * 0.55 + w * 0.8)), iy = Math.round(p0.y - ny * (fan * 0.55 + w * 0.8));
          if (ix >= 0 && ix < n && iy >= 0 && iy < n && (frontOnly || !inO[iy * n + ix])) {
            d[iy * n + ix] = addC(d[iy * n + ix], ci, alpha * (w === 0 ? 0.95 : 0.48));
          }
          const gx = Math.round(p0.x + nx * (fan * 0.65 + w * 0.85)), gy = Math.round(p0.y + ny * (fan * 0.65 + w * 0.85));
          if (gx >= 0 && gx < n && gy >= 0 && gy < n && (frontOnly || !inO[gy * n + gx])) {
            d[gy * n + gx] = addC(d[gy * n + gx], cd, alpha * (w === 0 ? 0.95 : 0.48));
          }
        }
        // White-hot inner core filament near the coma
        if (u < 0.38) {
          const cx0 = Math.round(p0.x), cy0 = Math.round(p0.y);
          if (cx0 >= 0 && cx0 < n && cy0 >= 0 && cy0 < n && (frontOnly || !inO[cy0 * n + cx0])) {
            d[cy0 * n + cx0] = u < 0.14 ? WHITE : mix(d[cy0 * n + cx0], WHITE, 0.68);
          }
        }
        // Incandescent trailing stardust sparks
        if ((q % 3 === 0) && u < 0.88) {
          const sx = Math.round(p0.x + nx * Math.sin(q * 2.3 + seed) * (1.2 + u * 3.0));
          const sy = Math.round(p0.y + ny * Math.cos(q * 1.9 + seed) * (1.2 + u * 3.0));
          if (sx >= 0 && sx < n && sy >= 0 && sy < n && (frontOnly || !inO[sy * n + sx])) {
            d[sy * n + sx] = (q & 1) ? DUST[4] : ION[4];
          }
        }
      }
      const hd = fn(sHead);
      const hx0 = Math.round(hd.x), hy0 = Math.round(hd.y);
      if (hx0 >= 0 && hx0 < n && hy0 >= 0 && hy0 < n && (frontOnly || !inO[hy0 * n + hx0])) {
        glow(g, hd.x, hd.y, 5.8, ION[3], 3, 0.62, true);
        glow(g, hd.x, hd.y, 3.2, DUST[4], 2, 0.78, true);
        put(g, hx0, hy0, WHITE);
        for (let r = 1; r <= 3; r++) {
          const c = r === 1 ? WHITE : r === 2 ? ION[4] : DUST[3];
          put(g, hx0 - r, hy0, c); put(g, hx0 + r, hy0, c); put(g, hx0, hy0 - r, c); put(g, hx0, hy0 + r, c);
        }
      }
    };
    const meteors = [], dragPts = [];
    let tapCnt = 0;
    return (t, dt) => {
      dt = Math.min(dt || 0.08, 0.25);
      for (const tp of g.input.taps()) {
        tapCnt++;
        const tx = tp.x * n, ty = tp.y * n;
        for (let k = 0; k < 10; k++) {
          const a = K.hash(tapCnt, k, 61) * TAU, sp = 6 + K.hash(tapCnt, k, 67) * 11;
          meteors.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, warm: (k & 1) === 0 });
        }
        if (meteors.length > 44) meteors.splice(0, meteors.length - 44);
      }
      const drag = g.input.down && g.input.inside;
      if (drag) {
        dragPts.push({ x: g.input.x * n, y: g.input.y * n, age: 0 });
        if (dragPts.length > 14) dragPts.shift();
      }
      d.set(bg);
      // Twinkling deep-space stars
      for (const st of stars) {
        if (inO[st.y * n + st.x]) continue;
        const tw = Math.sin(t * (2.2 + st.b * 2) + st.ph);
        put(g, st.x, st.y, tw > 0.55 ? WHITE : st.warm ? DUST[3] : ION[3]);
        if (st.b > 0.82 && tw > 0.3) {
          const c = st.warm ? DUST[2] : ION[2];
          put(g, st.x - 1, st.y, c); put(g, st.x + 1, st.y, c); put(g, st.x, st.y - 1, c); put(g, st.x, st.y + 1, c);
        }
      }

      // Parametric comet trajectories that ALWAYS show a glorious sweeping incandescent tail across the sky!
      const sweepFn = s => ({ x: 4 + s * 42, y: 15 - Math.sin(s * Math.PI) * 9.5 + (s - 0.5) * 6 });
      const haloFn = a => ({ x: cx + Math.cos(a) * 19.2, y: cy - 3 + Math.sin(a) * 9.2 - Math.cos(a) * 6.5 });
      const twinTop = s => ({ x: 3 + s * 44, y: 11 - Math.sin(s * Math.PI) * 5.5 + s * 3 });
      const twinBot = s => ({ x: 47 - s * 44, y: 44 - Math.sin(s * Math.PI) * 4.5 - s * 3 });

      let headP, cFront = false;
      if (trjK === 'Sweeping Arc') {
        const sHead = 0.72 + Math.sin(t * 0.35) * 0.18;
        headP = sweepFn(sHead);
        drawCometPath(sweepFn, sHead, 0.74, 34, false);
      } else if (trjK === 'Orbital Halo') {
        const aHead = -0.35 + t * 0.55;
        headP = haloFn(aHead);
        cFront = Math.sin(aHead) > 0.1;
        if (!cFront) drawCometPath(haloFn, aHead, 2.3, 36, false);
      } else { // Twin Passage
        const s1 = 0.74 + Math.sin(t * 0.38) * 0.16;
        const s2 = 0.68 + Math.cos(t * 0.34) * 0.16;
        headP = twinTop(s1);
        drawCometPath(twinTop, s1, 0.72, 32, false);
        drawCometPath(twinBot, s2, 0.66, 28, false);
      }
      const lightX = drag ? g.input.x * n : headP.x, lightY = drag ? g.input.y * n : headP.y;

      // Crystal sphere interior space tint + soft comet rim spill
      for (let y = Math.floor(cy - R_ORB); y <= Math.ceil(cy + R_ORB); y++) for (let x = Math.floor(cx - R_ORB); x <= Math.ceil(cx + R_ORB); x++) {
        if (!IN(x, y)) continue;
        d[y * n + x] = mix(SPC[1], ION[0], 0.38);
      }
      glow(g, cx, cy - 2, 10.5, ION[1], 3, 0.4, true, inO);

      // Floating asteroid island inside the orb (lit dynamically by comet!)
      for (let y = cy - 1; y <= cy + 11; y++) for (let x = cx - 11; x <= cx + 11; x++) {
        const i = y * n + x; if (!astM[i]) continue;
        const top = y === astTop[x];
        const toL = (x - lightX) * -0.06 + (y - lightY) * -0.06;
        d[i] = top ? (toL > 0 ? DUST[3] : ION[3]) : y === astTop[x] + 1 ? ROCK[3] : y < astTop[x] + 4 ? ROCK[2] : ROCK[y < astTop[x] + 7 ? 1 : 0];
      }

      // Bespoke Astral Biosphere inside the crystal vessel
      const tx0 = cx, ty0 = astTop[cx] < n ? astTop[cx] : cy + 3;
      if (bioK === 'Star Tree') {
        for (let q = 0; q <= 7; q++) {
          const sx = Math.round(tx0 + Math.sin(q * 0.45) * 1.8), sy = ty0 - q;
          if (IN(sx, sy)) d[sy * n + sx] = ROCK[3];
          if (IN(sx - 1, sy)) d[sy * n + sx - 1] = DUST[2];
        }
        const pads = [[tx0 - 4, ty0 - 6, 3.8, 2.1], [tx0 + 4, ty0 - 5, 3.5, 2.0], [tx0, ty0 - 9, 5.2, 2.7]];
        for (const [px, py, rx, ry] of pads) {
          K.ell(g, px, py, rx, ry, (x, y, nx, ny) => {
            if (!IN(x, y)) return 0;
            const litC = (x - lightX) * (px - cx) < 0 || ny < -0.3;
            return ny < -0.35 ? (litC ? DUST[4] : ION[4]) : ny < 0.25 ? (litC ? DUST[2] : ION[3]) : ION[1];
          });
        }
      } else if (bioK === 'Meteor Spires') {
        const spires = [[-5, 6, true], [-1, 10, false], [3, 8, true], [6, 5, false]];
        for (const [ox, h, warm] of spires) {
          const bx = cx + ox, by = astTop[clamp(bx, 0, n - 1)] < n ? astTop[bx] : cy + 3;
          const palS = warm ? DUST : ION;
          for (let q = 0; q < h; q++) {
            const w = q < h * 0.45 ? 1 : 0;
            for (let dx = -w; dx <= w; dx++) if (IN(bx + dx, by - q)) d[(by - q) * n + bx + dx] = q === h - 1 ? WHITE : dx < 0 ? palS[4] : q > h * 0.5 ? palS[3] : palS[2];
          }
        }
        const ma = t * 1.4, mx = Math.round(cx + Math.cos(ma) * 6.5), my = Math.round(cy - 6 + Math.sin(ma) * 1.8);
        if (IN(mx, my)) { put(g, mx, my, WHITE); put(g, mx - 1, my, DUST[3]); put(g, mx + 1, my, ION[3]); }
      } else { // Nebula Meadow: sweeping curved astral fern fronds + swirling glowing stardust vortex
        const ny0 = ty0 - 6.5 + Math.sin(t * 2) * 0.8;
        glow(g, cx, ny0, 5.2, ION[2], 3, 0.52, true, inO);
        glow(g, cx, ny0, 2.8, DUST[3], 2, 0.68, true, inO);
        for (let k = -2; k <= 2; k++) {
          let fx = cx + k * 1.4, fy = ty0, a = -Math.PI / 2 + k * 0.44 + Math.sin(t * 1.3 + k) * 0.08;
          const len = 7.5 - Math.abs(k) * 1.1;
          for (let q = 0; q < len; q++) {
            fx += Math.cos(a); fy += Math.sin(a); a += k * 0.09;
            const px = Math.round(fx), py = Math.round(fy);
            if (IN(px, py)) d[py * n + px] = q > len - 2 ? ((k & 1) ? DUST[4] : ION[4]) : q > len * 0.45 ? ION[3] : ION[2];
          }
        }
        for (let k = 0; k < 6; k++) {
          const a = t * 1.8 + k * TAU / 6, rx = Math.round(cx + Math.cos(a) * 4.2), ry = Math.round(ny0 + Math.sin(a) * 2.0);
          if (IN(rx, ry)) d[ry * n + rx] = (k & 1) ? DUST[4] : ION[4];
        }
        put(g, cx, Math.round(ny0), WHITE);
      }

      // Crystal orb luminous comet-lit glass rim & polar collars
      for (let y = Math.floor(cy - R_ORB - 1); y <= Math.ceil(cy + R_ORB + 1); y++) for (let x = Math.floor(cx - R_ORB - 1); x <= Math.ceil(cx + R_ORB + 1); x++) {
        if (x < 0 || x >= n || y < 0 || y >= n) continue;
        const i = y * n + x;
        if (inO[i] === 1) {
          const dot = ((x - cx) * (lightX - cx) + (y - cy) * (lightY - cy)) / (R_ORB * Math.max(1, Math.hypot(lightX - cx, lightY - cy)));
          d[i] = dot > 0.45 ? WHITE : dot > 0.05 ? ION[4] : dot > -0.35 ? DUST[3] : ION[2];
        } else if (inO[i] === 2) {
          const dx = x - cx, dy = y - cy;
          if (dx < -5 && dx > -9 && dy < -3 && dy > -8) d[i] = mix(d[i], WHITE, 0.45);
        }
      }
      for (let dx = -3; dx <= 3; dx++) {
        put(g, cx + dx, Math.round(cy - R_ORB), Math.abs(dx) < 2 ? DUST[4] : DUST[2]);
        put(g, cx + dx, Math.round(cy + R_ORB), Math.abs(dx) < 2 ? ION[3] : ROCK[3]);
      }
      put(g, cx, Math.round(cy - R_ORB) - 1, WHITE);

      // Front-pass orbital comet sweeping directly in front of the orb!
      if (trjK === 'Orbital Halo' && cFront) {
        drawCometPath(haloFn, -0.35 + t * 0.55, 2.3, 36, true);
      }

      // Interactive drag-steered live comet!
      for (let q = dragPts.length - 1; q >= 0; q--) {
        const dp = dragPts[q]; dp.age += dt;
        if (dp.age > 0.7) { dragPts.splice(q, 1); continue; }
        const a = 1 - dp.age / 0.7;
        glow(g, dp.x, dp.y, 2.2 + a * 1.8, (q & 1) ? ION[3] : DUST[3], 2, a * 0.65, true);
        put(g, Math.round(dp.x), Math.round(dp.y), a > 0.55 ? WHITE : ION[4]);
      }
      if (drag && dragPts.length >= 2) {
        const cur = dragPts[dragPts.length - 1], prev = dragPts[dragPts.length - 2];
        const vx = (cur.x - prev.x) || 1, vy = (cur.y - prev.y) || -0.3;
        drawCometPath(s => ({ x: cur.x + vx * s * 10, y: cur.y + vy * s * 10 }), 0, 1.2, 16, true);
      }
      // Tap meteor shower sparks
      for (let q = meteors.length - 1; q >= 0; q--) {
        const m = meteors[q]; m.age += dt; m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.age > 0.85) { meteors.splice(q, 1); continue; }
        const ix = Math.round(m.x), iy = Math.round(m.y);
        put(g, ix, iy, m.age < 0.25 ? WHITE : m.warm ? DUST[4] : ION[4]);
        put(g, Math.round(m.x - m.vx * 0.05), Math.round(m.y - m.vy * 0.05), m.warm ? DUST[2] : ION[2]);
      }
    };
  }

  add({
    name: 'Terrarium', countTraits: ["Accent","Trim","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap to spritz sparkling water mist and wake the creature; drag across the glass to wipe a crystal-clear path.',
    recipe: 'A miniature glass garden on a sunlit, rainy, moonlit, or lamp-lit sill: six distinct vessels, moss or desert flora, bonsai, orchids, mushrooms, and a living snail, ladybird, frog, or beetle inside. Mist gathers and beads run down the glass. Tap to spritz water droplets or wake the creature; drag to wipe the glass clear.',
    make(R, U, g) {
      const leg = legOf(g, 'Terrarium', ['Bioluminescent', 'Bullion Dome', 'Comet Vessel']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeTerrariumLeg(leg, U, g);

      const { n, d } = g, seed = R.int(1, 99999);
      const shape  = wchoose(R, g, 'Bottle',  [['Lantern', 18], ['Dome', 20], ['Bowl', 18], ['Jar', 16], ['Flask', 14], ['Bottle', 14]]);
      const plantK = wchoose(R, g, 'Fern',    [['Bonsai', 20], ['Toadstools', 22], ['Succulent', 22], ['Orchid', 18], ['Fern', 18]]);
      const bugK   = wchoose(R, g, 'Snail',   [['Tree Frog', 26], ['Ladybird', 26], ['Beetle', 20], ['Snail', 28]]);
      const lightK = wchoose(R, g, 'Morning', [['Golden Hour', 24], ['Rainy Day', 22], ['Lamp', 20], ['Moonlit', 16], ['Morning', 18]]);
      const propK  = wchoose(R, g, 'None',    [['Books', 24], ['Mister', 22], ['Clay Pot', 18], ['Teacup', 16], ['None', 20]]);
      const rf = rareOf(g, 'Terrarium', 'Crystal Geode', 'Glass Firefly');
      const E = extraOf(g, 'Terrarium');
      const accK = g.home ? 'Pebbles' : wpick(E, [['Pebbles', 22], ['Quartz Cluster', 22], ['Tiny Toadstool', 20], ['Driftwood', 18], ['Sea Shells', 18]]);
      const tagK = g.home ? 'Plain' : wpick(E, [['Plain', 22], ['Twine Bow', 22], ['Brass Tag', 20], ['Wax Seal', 18], ['Fairy Lights', 18]]);
      T(g, 'Jar', shape); T(g, 'Garden', plantK); T(g, 'Creature', bugK); T(g, 'Light', lightK);
      T(g, 'Accent', accK); T(g, 'Trim', tagK); T(g, 'Rare Find', rf.label);

      const L = TR_LIGHTS[lightK], key = hx(L.key), amb = hx(L.amb);
      const lamp = lightK === 'Lamp', rainy = lightK === 'Rainy Day', moon = lightK === 'Moonlit';
      const sink = c => mix(mix(c, key, L.warm * 0.5), amb, L.sink), sk = a => a.map(sink);
      const wood = sk(TR_SILLS[L.sill]), moss = sk(TR_MOSS), fern = sk(TR_FERN), soil = sk(TR_SOIL), sand = sk(TR_SAND), grav = sk(TR_GRAV), stone = sk(TR_STONE);
      const cork = sk(TR_CORK), brass = sk(TR_BRASS), frame = sk(TR_FRAME), shell = sk(TR_SHELL), slug = sk(TR_SLUG), bug = sk(TR_BUG);
      const frog = sk(TR_FROG), beet = sk(TR_BEET), capC = sk(TR_CAP), stem = sk(TR_STEM), succ = sk(TR_SUCC), orch = sk(TR_ORCH), bark = sk(TR_BARK), bloss = sk(TR_BLOSS);
      const WL = pal(L.wall.split(' ')), glassL = mix(TR_GLASS, key, 0.2), rimLit = mix(hx('#fffaf0'), key, 0.25), hiC = mix(WHITE, key, 0.08), fogC = mix(hx(L.fog), key, 0.15);

      const ls = g.home ? (R(), -1) : R.sign();
      const sy = g.home ? (R(), 40) : R.int(39, 41), baseY = sy + 3;
      const W0 = shape === 'Bottle' ? [13.5, 15.2] : shape === 'Bowl' ? [13.8, 15.2] : shape === 'Flask' ? [13.5, 15.0] : [12.5, 14.4];
      const W = g.home ? (R(), 15) : R.range(W0[0], W0[1]);
      const cxShift = propK !== 'None' ? ls * 2.5 : (g.home ? (R(), -ls * 1.5) : R.range(-2.5, 2.5));
      const cx = clamp(Math.round(n / 2 + cxShift), 18, 32) + 0.5;
      const off = g.home ? (R(), 11) : R.range(0, 28);
      const lit = x => (x + 0.5 - cx) * ls;

      // ---- room, window / lamp, sill, optional side prop
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      for (let y = 0; y < sy; y++) for (let x = 0; x < n; x++) {
        const u = ls < 0 ? x / n : 1 - x / n, v = 3.3 - u * 2.3 - (lamp ? 0 : y / sy * 0.4);
        bg[y * n + x] = WL[clamp(Math.floor(v), 0, 4)];
      }
      const winW = 8, wx0 = ls < 0 ? 0 : n - winW, wy0 = 3, wmid = Math.round(sy * 0.42);
      if (!lamp) {
        if (!rainy) {
          const p0 = winW + 2 + (g.home ? 1 : R.int(0, 3)), pw = g.home ? 11 : R.int(9, 12), py0 = R.int(5, 9), bar = Math.round((py0 + sy) / 2);
          for (let y = py0; y < sy; y++) {
            const sh = Math.round((y - py0) * (lightK === 'Golden Hour' ? 0.2 : 0.12));
            for (let k = 0; k < pw; k++) {
              const u = p0 + sh + k, x = ls < 0 ? u : n - 1 - u; if (x < 0 || x >= n || y === bar) continue;
              bg[y * n + x] = mix(WL[4], key, k === 0 || k === pw - 1 || y === py0 ? 0.12 : moon ? 0.2 : 0.28);
            }
          }
        }
        const SKY = pal(L.sky.split(' '));
        for (let y = wy0; y < sy; y++) for (let x = wx0; x < wx0 + winW; x++) {
          const q = ls < 0 ? winW - 1 - (x - wx0) : x - wx0;
          let c;
          if (q <= 1 || y === wy0 || y === wmid) c = q === 0 ? frame[2] : frame[1];
          else {
            const v = (y - wy0) / (sy - wy0);
            c = SKY[clamp(Math.floor(v * 3 + (X.dith4(x, y) - 0.5) * 0.5), 0, 2)];
            if (moon) {
              const mx = wx0 + (ls < 0 ? 3 : 4), my = wy0 + 6;
              if (Math.hypot(x - mx, y - my) < 2.1 && Math.hypot(x - (mx + 1), y - (my - 0.5)) > 1.7) c = hx('#eaf6ff');
              else if (K.hash(x, y, seed) < 0.06) c = hx('#c6e0ff');
            }
            const crest = sy - 7 - Math.round(2 * Math.sin(x * 0.8 + seed) + 1.5 * K.hash(x >> 1, 7, seed));
            if (y > crest) c = moon ? hx('#122230') : rainy ? hx('#2c4440') : y === crest + 1 ? mix(hx('#7aa850'), key, 0.3) : K.hash(x >> 1, y >> 1, seed) < 0.35 ? hx('#3e7a3a') : hx('#2e6430');
          }
          bg[y * n + x] = c;
        }
      } else {
        const lx = ls < 0 ? 4 : n - 5;
        glow(g0, lx, 8, 26, key, 6, 0.42);
        for (let y = 0; y < 8; y++) { const w = 3 + y * 0.5; for (let x = Math.round(lx - w); x <= Math.round(lx + w); x++) put(g0, x, y, y === 7 ? hx('#ffe6b0') : (x - lx) * ls > 0 ? hx('#e8a458') : hx('#c47c3e')); }
      }
      // sill
      for (let y = sy; y < n; y++) for (let x = 0; x < n; x++) {
        const u = clamp(lit(x) / 22, -1, 1), gr = K.hash((x + y * 7) >> 3, y, seed) < 0.22;
        let c;
        if (y === sy) c = wood[2];
        else if (y < sy + 4) c = mix(gr ? wood[2] : wood[3], key, u > 0 ? 0.18 * u : 0);
        else if (y === sy + 4) c = mix(wood[4], key, 0.15);
        else c = y > sy + 7 ? (gr ? wood[1] : wood[0]) : gr ? wood[2] : wood[1];
        bg[y * n + x] = c;
      }
      // optional side prop on the sill opposite the light
      const pxSide = ls < 0 ? n - 7 : 6;
      if (propK === 'Books') {
        const b1 = sk(pal(['#3e1a22', '#78343e', '#aa545a'])), b2 = sk(pal(['#1a2e3e', '#32566e', '#58829a']));
        for (let x = pxSide - 5; x <= pxSide + 4; x++) {
          put(g0, x, sy + 1, b1[1]); put(g0, x, sy, b1[2]);
          if (x > pxSide - 4 && x < pxSide + 4) { put(g0, x, sy - 1, b2[1]); put(g0, x, sy - 2, b2[2]); }
        }
        put(g0, pxSide - 4, sy, hx('#eadcc0')); put(g0, pxSide - 3, sy - 1, hx('#eadcc0'));
      } else if (propK === 'Mister') {
        for (let y = sy - 5; y <= sy + 1; y++) for (let x = pxSide - 2; x <= pxSide + 2; x++) {
          const w = y < sy - 3 ? 1 : 2; if (Math.abs(x - pxSide) > w) continue;
          put(g0, x, y, (x - pxSide) * ls > 0 ? brass[3] : brass[2]);
        }
        put(g0, pxSide, sy - 6, brass[4]); put(g0, pxSide + ls, sy - 6, brass[3]);
      } else if (propK === 'Clay Pot') {
        for (let y = sy - 4; y <= sy + 1; y++) for (let x = pxSide - 2; x <= pxSide + 2; x++) {
          if (y > sy - 1 && Math.abs(x - pxSide) > 1) continue;
          put(g0, x, y, y === sy - 4 ? capC[3] : (x - pxSide) * ls > 0 ? capC[2] : capC[1]);
        }
        put(g0, pxSide, sy - 5, fern[2]); put(g0, pxSide - 1, sy - 6, fern[3]); put(g0, pxSide + 1, sy - 6, fern[3]);
      } else if (propK === 'Teacup') {
        for (let y = sy - 3; y <= sy + 1; y++) for (let x = pxSide - 2; x <= pxSide + 2; x++) put(g0, x, y, (x - pxSide) * ls > 0 ? frame[2] : frame[1]);
        put(g0, pxSide + 3 * -ls, sy - 2, frame[1]); put(g0, pxSide + 3 * -ls, sy - 1, frame[1]);
      }

      // ---- glass profile & interior mask
      const P = trProfile(shape, cx, baseY, W, n), hw = P.hw, inJ = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) if (hw[y] > 0) for (let x = 0; x < n; x++) if (Math.abs(x + 0.5 - cx) <= hw[y]) inJ[y * n + x] = 1;
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; if (inJ[i] && inJ[i - 1] && inJ[i + 1] && inJ[i - n] && inJ[i + n]) inJ[i] = 2; }
      const IN = (x, y) => x >= 0 && y >= 0 && x < n && y < n && inJ[y * n + x] === 2;

      // shadow on sill + dome/lantern base
      let hwBase = 0; for (let y = P.bot - 3; y <= P.bot; y++) hwBase = Math.max(hwBase, hw[y]);
      const shx = cx - ls * (hwBase * 0.7 + 4 * L.len), srx = hwBase + 3 + 4 * L.len;
      for (let y = sy + 1; y < sy + 4; y++) for (let x = 0; x < n; x++) {
        const e = ((x + 0.5 - shx) / srx) ** 2 + ((y + 0.5 - (sy + 2.2)) / 1.9) ** 2;
        if (e < 1) bg[y * n + x] = mix(bg[y * n + x], amb, e < 0.5 ? 0.5 : 0.36);
      }
      if (P.deco.base) for (let y = P.deco.base; y < baseY; y++) {
        const w = W + 2 - (y === baseY - 1 ? 0.6 : 0);
        for (let x = 0; x < n; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) > w) continue; const f = dx * ls / w; bg[y * n + x] = y === P.deco.base ? mix(wood[4], key, 0.2) : f > 0.3 ? wood[3] : f > -0.4 ? wood[2] : wood[1]; }
      }
      if (P.deco.lantern) for (let y = P.deco.lantern.gb; y < baseY; y++) {
        for (let x = 0; x < n; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) > W + 1.2) continue; bg[y * n + x] = dx * ls > 0 ? brass[3] : brass[1]; }
      }

      // ---- ground inside: gravel, soil, moss hills (or desert sand for Succulent!)
      const desert = plantK === 'Succulent';
      const gb = P.bot - 1, soilTop = gb - 5, mTop = new Int16Array(n);
      const hills = Array.from({ length: g.home ? (R(), 2) : R.int(2, 3) }, (_, k) => ({ x: cx + (g.home ? [-0.3, 0.38][k] * ls * W : R.range(-0.6, 0.6) * W), h: g.home ? [6.5, 3.5][k] : R.range(2.5, 6.2), w: R.range(3.5, 7) }));
      for (let x = 0; x < n; x++) { let h = 0; for (const o of hills) h += o.h * Math.exp(-(((x - o.x) / o.w) ** 2)); mTop[x] = Math.round(soilTop - 2 - (desert ? h * 0.65 : h)); }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (!inJ[i]) continue;
        let c;
        if (inJ[i] === 1) c = bg[i];
        else if (y >= gb - 2) { const h = K.hash((x + (y & 1)) >> 1, y, seed); c = grav[h < 0.35 ? 1 : h < 0.7 ? 2 : h < 0.86 ? 0 : 3]; }
        else if (y === gb - 3) c = soil[0];
        else if (y >= soilTop) c = y === soilTop ? (desert ? sand[1] : soil[2]) : K.hash(x >> 1, y, seed + 3) < 0.25 ? soil[2] : soil[1];
        else if (y >= mTop[x]) {
          const k = y - mTop[x], f = lit(x) / W, clump = K.hash(x >> 1, (y + (x >> 1 & 1)) >> 1, seed + 5) < 0.3 ? 1 : 0;
          if (desert) c = sand[clamp((k === 0 ? 3 : k < 3 ? 2 : 1) + (f > 0.3 && k < 2 ? 0 : -clump), 0, 3)];
          else { let q = k === 0 ? 4 : k === 1 ? 3 : k === 2 ? 2 : 1; if (k > 0) q -= clump; if (f > 0.35 && k < 2) q++; c = moss[clamp(q, 0, 5)]; }
        } else c = mix(bg[i], glassL, 0.08);
        if (inJ[i] === 2 && y >= mTop[x]) c = mix(c, glassL, 0.05);
        bg[i] = c;
      }
      if (lamp) glow(g0, ls < 0 ? 4 : n - 5, 8, 40, key, 6, 0.22, true);
      if (!desert) for (let x = 0; x < n; x++) { const y = mTop[x] - 1; if (IN(x, y) && K.hash(x >> 1, 9, seed) < 0.3) bg[y * n + x] = lit(x) > 0 ? moss[4] : moss[3]; }
      const cput = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (IN(x, y)) d[y * n + x] = c; };
      const bput = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (IN(x, y)) bg[y * n + x] = c; };

      // interior span along the ground
      let xa = n, xb = -1;
      for (let x = 0; x < n; x++) if (IN(x, mTop[x] - 3) && IN(x - 2, mTop[x] - 3) && IN(x + 2, mTop[x] - 3)) { xa = Math.min(xa, x); xb = Math.max(xb, x); }
      if (xb < xa) { xa = Math.round(cx - 3); xb = Math.round(cx + 3); }
      const atX = f => clamp(Math.round(xa + (xb - xa) * f), xa, xb);

      // pebbles
      const pebbles = Array.from({ length: g.home ? 2 : R.int(1, 3) }, () => atX(R.range(0.1, 0.9)));
      for (const px of pebbles) K.ell(g0, px, mTop[px] + 0.3, 2.2, 1.4, (x, y, nx, ny) => IN(x, y) ? stone[ny < -0.3 ? (nx * ls > 0 ? 3 : 2) : nx * ls > 0.2 ? 2 : 1] : 0);

      // plants (animated & static)
      const fx = atX(g.home ? 0.5 + 0.22 * -ls : R.range(0.25, 0.75)), fx2 = atX(fx > (xa + xb) / 2 ? R.range(0.08, 0.25) : R.range(0.75, 0.92));
      const ferns = [], bonsai = null, orchid = null;
      const sakura = plantK === 'Bonsai' && R.bool(0.45);
      if (plantK === 'Fern' || plantK === 'Toadstools') {
        ferns.push({ x: fx, y: mTop[fx], size: g.home ? 12 : R.range(10, 12.5), ph: R.range(0, TAU), F: 7 });
        if (plantK === 'Fern') ferns.push({ x: fx2, y: mTop[fx2], size: 6.5, ph: R.range(0, TAU), F: 5 });
      }
      if (plantK === 'Toadstools') {
        const cnt = R.int(2, 4), x0 = R.range(0.08, 0.25);
        for (let k = 0; k < cnt; k++) {
          const tx = atX(x0 + k * 0.13 + (fx > (xa + xb) / 2 ? 0 : 0.45)), h = 2 + (k * 7 + seed) % 4, ty = mTop[tx];
          for (let q = 1; q <= h; q++) bput(tx, ty - q, q === h ? stem[1] : stem[2]);
          for (let q = -2; q <= 2; q++) { bput(tx + q, ty - h - 1, q * ls > 0 ? capC[2] : capC[1]); if (Math.abs(q) < 2) bput(tx + q, ty - h - 2, q * ls >= 0 ? capC[3] : capC[2]); }
          bput(tx + ls, ty - h - 2, stem[2]);
        }
      } else if (plantK === 'Succulent') {
        // rosette + mini ribbed cactus
        const ux = atX(R.range(0.2, 0.4)), uy = mTop[ux];
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI + (k + 0.5) / 7 * Math.PI, len = 2.8 + 2.8 * Math.sin((k + 0.5) / 7 * Math.PI);
          for (let q = 0; q <= len; q++) { const x = ux + Math.cos(a) * q * 1.15, y = uy - 0.5 + Math.sin(a) * q * 0.85; bput(x, y, q >= len - 0.6 ? mix(succ[3], hx('#e87a90'), 0.55) : Math.cos(a) * ls > 0 ? succ[2] : succ[1]); }
        }
        bput(ux, uy - 1, succ[3]);
        const kx = atX(R.range(0.62, 0.82)), ky = mTop[kx], kh = R.int(8, 11);
        for (let y = 0; y < kh; y++) for (let dx = -2; dx <= 2; dx++) {
          if (y === kh - 1 && Math.abs(dx) === 2) continue;
          bput(kx + dx, ky - y, dx * ls > 0 ? succ[2] : dx === 0 ? succ[3] : succ[1]);
        }
        // cactus arm + tiny yellow flower on top
        const armD = kx > cx ? -1 : 1;
        for (let q = 1; q <= 3; q++) bput(kx + armD * (2 + (q > 1 ? 1 : 0)), ky - 4 - (q > 1 ? q - 1 : 0), succ[2]);
        bput(kx, ky - kh, hx('#ffd258')); bput(kx + ls, ky - kh, hx('#ff9458'));
      } else if (plantK === 'Bonsai') {
        const bx = atX(R.range(0.35, 0.65)), by = mTop[bx], lean = bx > cx ? -1 : 1;
        // gnarly trunk into bg
        for (let q = 0; q <= 9; q++) {
          const tx = bx + lean * Math.sin(q * 0.35) * 3.2, ty = by - q;
          bput(tx, ty, bark[2]); bput(tx - ls, ty, bark[1]); if (q < 3) bput(tx + ls, ty, bark[3]);
        }
        const canPal = sakura ? bloss : fern;
        const pads = [
          { x: bx + lean * 2.5, y: by - 10, rx: 5.5, ry: 2.8, pal: canPal },
          { x: bx - lean * 3.5, y: by - 7.5, rx: 3.8, ry: 2.2, pal: canPal },
          { x: bx + lean * 5.2, y: by - 6.8, rx: 3.4, ry: 2.0, pal: canPal },
        ];
        ferns.push({ bonsai: pads, ph: R.range(0, TAU) });
      } else if (plantK === 'Orchid') {
        ferns.push({ orchid: { x: fx, y: mTop[fx], dir: fx > cx ? -1 : 1, h: R.int(10, 13), ph: R.range(0, TAU) } });
        ferns.push({ x: fx2, y: mTop[fx2], size: 6.5, ph: R.range(0, TAU), F: 5 });
      }
      void bonsai; void orchid;

      // ---- glass highlights & rims
      const front = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (!inJ[i]) continue;
        const f = lit(x) / Math.max(1, hw[y]);
        if (inJ[i] === 1) front.push(i, P.deco.lantern ? 8 : y >= P.bot ? 7 : f > 0.25 && y > P.top ? 1 : 2);
        else {
          if (P.deco.lantern && (y === P.deco.lantern.roofY || Math.abs(Math.abs(x + 0.5 - cx) - hw[y] * 0.52) < 0.65)) { front.push(i, 8); continue; }
          if (f > 0.25 && !IN(x + ls, y)) front.push(i, 3);
          const yb = (y - P.body) / Math.max(1, P.bot - P.body);
          if (yb > 0.04 && yb < 0.46 && f > 0.58 && f < 0.82) front.push(i, f > 0.63 && f < 0.77 && yb < 0.4 ? 4 : 5);
          else if (yb > 0.5 && yb < 0.62 && f > 0.6 && f < 0.78) front.push(i, 5);
          else if (yb > 0.1 && yb < 0.3 && f < -0.7 && f > -0.84) front.push(i, 6);
        }
      }
      const tops = [];
      const tput = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < n && y < n) tops.push(y * n + x, c); };
      if (P.deco.cork !== undefined) {
        const y0 = P.deco.cork - 3, cw0 = P.deco.neck + 0.1;
        for (let y = y0; y < P.deco.cork + 2; y++) { const w = y < y0 + 4 ? cw0 : cw0 - 0.9; for (let x = 0; x < n; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) > w) continue; const f = dx * ls / w; tput(x, y, y === y0 ? cork[3] : f > 0.4 ? cork[3] : f > -0.3 ? cork[2] : cork[1]); if (K.hash(x, y, seed + 9) < 0.12 && y > y0) tput(x, y, cork[1]); } }
        for (let x = 0; x < n; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) <= P.deco.neck + 1) tput(x, P.deco.cork + 2, dx * ls > 0 ? rimLit : glassL); }
      } else if (P.deco.lid !== undefined) {
        const y0 = P.deco.lid;
        for (let y = y0; y < y0 + 2; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) > W - 0.8) continue; tops.push(y * n + x, 0x10000 | (y === y0 ? (dx * ls > 0 ? 9 : 8) : 7)); }
        for (let y = y0 - 2; y < y0; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) > 1.6) continue; tops.push(y * n + x, 0x10000 | (dx * ls > 0 && y === y0 - 2 ? 9 : 8)); }
      } else if (P.deco.knob !== undefined) {
        K.ell({ n, d: new Uint32Array(n * n) }, cx, P.deco.knob - 1.4, 2.1, 1.8, (x, y, nx, ny) => { tops.push(y * n + x, 0x10000 | (nx * ls > 0.1 && ny < 0.2 ? 9 : 8)); return 0; });
      } else if (P.deco.lantern !== undefined) {
        const y0 = P.deco.lantern.y0;
        for (let dx = -2; dx <= 2; dx++) tput(cx + dx, y0, brass[3]);
        tput(cx, y0 - 1, brass[4]); tput(cx - 1, y0 - 2, brass[3]); tput(cx + 1, y0 - 2, brass[2]); tput(cx, y0 - 3, brass[4]);
      } else if (P.deco.lip !== undefined) {
        const lw = hw[P.deco.lip] + 0.3;
        for (let x = Math.round(cx - lw); x <= Math.round(cx + lw); x++) {
          const ex = (x + 0.5 - cx) / lw;
          tops.push(P.deco.lip * n + x, 0x10000 | (ex * ls > 0.2 ? 9 : 8));
        }
      }

      // ---- mist & droplets
      const cells = []; for (let i = 0; i < n * n; i++) if (inJ[i] === 2) cells.push(i);
      const span = Math.max(1, P.bot - P.top), FOGA = [0, 0.24, 0.4, 0.56];
      const cl = new Float32Array(n * n), qa = new Uint8Array(n * n), drops = [];
      const beads = [];
      for (let by = P.top; by < P.bot; by += 5) for (let bx = 0; bx < n; bx += 5) {
        const h = K.hash(bx, by, seed + 11); if (h > 0.7) continue;
        const x = bx + (K.hash(bx, by, seed + 12) * 3 | 0), y = by + (K.hash(bx, by, seed + 13) * 3 | 0);
        if (IN(x, y) && IN(x + 1, y + 1) && y < mTop[x] - 1) beads.push(x, y);
      }
      const C = 28, DS = 1.1;
      const fogA = tc => { const u = ((tc / C) % 1 + 1) % 1; return u < 0.12 ? 0 : u < 0.42 ? (u - 0.12) / 0.3 : u < 0.78 ? 1 : u < 0.92 ? 1 - (u - 0.78) / 0.14 : 0; };
      const wipes = [], sprays = [], dragDew = [], p1 = R.range(0, TAU), p2 = R.range(0, TAU);
      const bugSp = bugK === 'Snail' ? TR_SNAIL : bugK === 'Ladybird' ? TR_LADY : bugK === 'Tree Frog' ? TR_FROG_SP : TR_BEET_SP;
      const rng2 = Math.max(1, xb - xa - bugSp.w), Lc = K.layer(n), ink = mix(moss[0], hx('#140a0c'), 0.5);
      const bugPh = g.home ? (R(), Math.max(0, 0.15 * rng2 - 1.35)) : R.range(0, rng2 * 2);
      const bugV = bugK === 'Snail' ? 0.45 : bugK === 'Ladybird' ? 1.8 : bugK === 'Beetle' ? 1.2 : 0;
      const cax = cx - ls * (hwBase + 3 + 3 * L.len), cay = sy + 2.2;
      let tapCnt = 0, swayBoost = 0, frogPos = clamp(Math.round(xa + rng2 * 0.45), xa, xb - bugSp.w), frogJump = 0, frogFrom = frogPos, frogTo = frogPos, frogDir = 1, bugBoost = 0;

      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        const tc = t + off;
        swayBoost = Math.max(0, swayBoost - dt * 1.4);
        bugBoost = Math.max(0, bugBoost - dt * 1.2);
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = tp.x * n, ty = tp.y * n;
          wipes.push({ x: tx, y: ty, t: tc, r: 5.5 });
          if (wipes.length > 18) wipes.shift();
          swayBoost = 1.0; bugBoost = 1.8;
          // spritz water mist burst!
          for (let k = 0; k < 12; k++) {
            const a = K.hash(tapCnt, k, 31) * TAU, sp = 3 + K.hash(tapCnt, k, 37) * 9;
            sprays.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5, age: 0 });
          }
          if (sprays.length > 48) sprays.splice(0, sprays.length - 48);
          if (bugK === 'Tree Frog' && frogJump <= 0) {
            frogFrom = frogPos;
            frogTo = clamp(Math.round(xa + K.hash(tapCnt, 9, 41) * rng2), xa, xb - bugSp.w);
            frogDir = frogTo >= frogFrom ? 1 : -1; frogJump = 0.001;
          }
        }
        if (g.input.down && g.input.inside) {
          const dx = g.input.x * n, dy = g.input.y * n;
          wipes.push({ x: dx, y: dy, t: tc, r: 4.5 });
          if (wipes.length > 24) wipes.shift();
          dragDew.push({ x: dx, y: dy, age: 0 });
          if (dragDew.length > 18) dragDew.shift();
        }
        d.set(bg);

        // animated window rain streaks on Rainy Day
        if (rainy) {
          for (let k = 0; k < 7; k++) {
            const rx = wx0 + (ls < 0 ? 1 : 2) + (k % 5);
            const ry = wy0 + 1 + Math.floor((t * (6 + (k % 3) * 2) + k * 7.3) % (sy - wy0 - 3));
            if (ry !== wmid && ry >= wy0 + 1 && ry < sy - 1) {
              d[ry * n + rx] = hiC;
              if (ry > wy0 + 1 && ry - 1 !== wmid) d[(ry - 1) * n + rx] = mix(d[(ry - 1) * n + rx], hiC, 0.45);
            }
          }
        }
        // teacup steam wisp
        if (propK === 'Teacup') {
          for (let k = 0; k < 2; k++) {
            const stY = sy - 4 - Math.floor((t * 3 + k * 3.5) % 6);
            const stX = pxSide + Math.round(Math.sin(t * 2 + stY * 0.6 + k) * 0.9);
            if (stY > 2 && stX >= 0 && stX < n) d[stY * n + stX] = mix(d[stY * n + stX], fogC, 0.5);
          }
        }

        // caustic on sill
        const caShift = (g.input.down && g.input.inside && !IN(Math.round(g.input.x * n), Math.round(g.input.y * n))) ? clamp((g.input.x * n - cx) * 0.25, -4, 4) : 0;
        const caxNow = cax + caShift;
        for (let y = Math.floor(cay - 1.4); y <= Math.ceil(cay + 1.4); y++) for (let x = Math.floor(caxNow - 5.5); x <= Math.ceil(caxNow + 5.5); x++) {
          if (x < 0 || x >= n || y < 0 || y >= n || inJ[y * n + x]) continue;
          const e = ((x + 0.5 - caxNow) / 5.2) ** 2 + ((y + 0.5 - cay) / 1.5) ** 2; if (e >= 1) continue;
          const s = Math.sin(x * 1.3 - tc * 2.1) + Math.sin(x * 0.7 + y * 1.9 + tc * 1.4);
          d[y * n + x] = addC(d[y * n + x], key, (rainy ? 0.4 : 1) * (e < 0.45 ? (s > 0 ? 0.85 : 0.6) : s > 0.4 ? 0.42 : 0.26));
        }

        // plants
        const swAmp = 1 + swayBoost * 2.4;
        for (const fr of ferns) {
          if (fr.bonsai) {
            for (let pi = 0; pi < fr.bonsai.length; pi++) {
              const pd = fr.bonsai[pi], dxS = Math.sin(t * 1.1 + fr.ph + pi) * 0.45 * swAmp;
              K.ell(g, pd.x + dxS, pd.y, pd.rx, pd.ry, (x, y, nx, ny) => {
                if (!IN(x, y)) return 0;
                const h = K.hash(x, y, seed + pi);
                const k = ny < -0.25 ? (nx * ls > 0 ? 3 : 2) : ny < 0.35 ? (h < 0.3 ? 1 : 2) : 0;
                return pd.pal[k];
              });
            }
          } else if (fr.orchid) {
            const or = fr.orchid, sw = Math.sin(t * 1.2 + or.ph) * 0.08 * swAmp;
            let x = or.x, y = or.y, a = -Math.PI / 2 + or.dir * 0.15 + sw;
            for (let q = 0; q < or.h; q++) {
              x += Math.cos(a); y += Math.sin(a); a += or.dir * 0.095;
              cput(x, y, fern[1]);
              if (q === 5 || q === 8 || q === or.h - 1) {
                const bx = Math.round(x), by = Math.round(y);
                cput(bx - 1, by, orch[2]); cput(bx + 1, by, orch[2]); cput(bx, by - 1, orch[3]); cput(bx, by + 1, orch[1]); cput(bx, by, orch[4]);
              }
            }
          } else {
            for (let k = 0; k < fr.F; k++) {
              const side = k - (fr.F - 1) / 2, len = fr.size * (1 - Math.abs(side) * 0.12);
              let x = fr.x + 0.5, y = fr.y - 0.5, a = -Math.PI / 2 + side * 0.34 + 0.06 * swAmp * Math.sin(t * 0.9 + fr.ph + k * 0.7);
              for (let q = 0; q < len; q++) {
                x += Math.cos(a); y += Math.sin(a); a += side * 0.05 + Math.sign(side) * 0.035;
                const tip = 1 - q / len, nx = -Math.sin(a), ny = Math.cos(a);
                cput(x - 0.5, y - 0.5, fern[2]);
                if (q > 0 && q < len - 1) {
                  const lw = tip > 0.45 ? 2 - (q & 1) : 1 - (q & 1); if (!lw) continue;
                  for (let w = 1; w <= lw; w++) for (const sg of [1, -1]) { const px = x + nx * w * sg, py = y + ny * w * sg - (w > 1 ? 0.5 : 0); cput(px - 0.5, py - 0.5, (px - fr.x) * ls > 0 || py < y - 0.6 ? fern[3] : fern[2]); }
                }
              }
            }
          }
        }

        // creature
        {
          let bx, by, flip;
          if (bugK === 'Tree Frog') {
            if (frogJump <= 0 && Math.floor(t / 4.2) !== Math.floor((t - dt) / 4.2)) {
              frogFrom = frogPos;
              frogTo = clamp(Math.round(xa + K.hash(Math.floor(t), 5, seed) * rng2), xa, xb - bugSp.w);
              frogDir = frogTo >= frogFrom ? 1 : -1; frogJump = 0.001;
            }
            let hopArc = 0;
            if (frogJump > 0) {
              frogJump += dt * 1.9;
              if (frogJump >= 1) { frogPos = frogTo; frogJump = 0; }
              else { frogPos = frogFrom + (frogTo - frogFrom) * frogJump; hopArc = Math.sin(frogJump * Math.PI) * 5.2; }
            }
            bx = Math.round(frogPos); flip = frogDir < 0;
            const top = Math.min(mTop[clamp(bx + 3, 0, n - 1)], mTop[clamp(bx + 1, 0, n - 1)]) + 1;
            by = Math.round(top - bugSp.h - hopArc);
          } else {
            const effV = bugV * (1 + bugBoost * 0.9);
            let ph = (effV * (t + (bugK === 'Snail' ? 0 : 0.3 * Math.sin(t * 1.7))) + bugPh) % (rng2 * 2); if (ph < 0) ph += rng2 * 2;
            const fw = ph < rng2; bx = Math.round(xa + (fw ? ph : rng2 * 2 - ph)); flip = fw ? ls > 0 : ls < 0;
            const top = Math.min(mTop[clamp(bx + (bugSp.w >> 1), 0, n - 1)], mTop[clamp(bx + 1, 0, n - 1)], mTop[clamp(bx + bugSp.w - 2, 0, n - 1)]) + 1;
            by = top - bugSp.h + (bugK === 'Snail' ? 1 : 0);
          }
          const eyeUp = ((t * 1.3 | 0) & 3) !== 0;
          K.blit(Lc, bugSp, bx, by, (ch, q, r) => {
            const lq = flip ? bugSp.w - 1 - q : q, lt = (lq - bugSp.w / 2) * (flip ? -1 : 1) * ls > 0;
            switch (ch) {
              case 83: return lt || r < 2 ? shell[2] : shell[1];
              case 115: return shell[0];
              case 72: return bugK === 'Snail' ? shell[3] : bugK === 'Tree Frog' ? frog[3] : bugK === 'Beetle' ? beet[3] : bug[3];
              case 98: return bugK === 'Beetle' ? beet[0] : r === bugSp.h - 1 ? slug[1] : slug[2];
              case 101: return eyeUp ? (bugK === 'Tree Frog' ? frog[4] : slug[0]) : 0;
              case 82: return lt ? bug[2] : bug[1];
              case 71: return lt ? frog[2] : frog[1];
              case 103: return frog[0];
              case 66: return lt ? beet[2] : beet[1];
              case 104: return beet[4];
              case 68: case 107: return hx('#1c1016');
              case 108: return ink;
            }
            return 0;
          }, flip);
          for (let i = 0; i < n * n; i++) if (Lc.d[i] && inJ[i] !== 2) Lc.d[i] = 0;
          K.commit(g, Lc, ink);
        }

        // ambient dust motes (or fireflies at night)
        if (moon || lamp || lightK === 'Golden Hour') {
          for (let k = 0; k < 4; k++) {
            const fxm = cx + Math.sin(t * 0.7 + k * 2.1 + seed) * (W * 0.55);
            const fym = P.body + 4 + ((k * 4.7 + Math.cos(t * 0.9 + k) * 3) % Math.max(4, P.bot - P.body - 12));
            const ix = Math.round(fxm), iy = Math.round(fym);
            if (IN(ix, iy) && Math.sin(t * 3.2 + k * 1.7) > 0) d[iy * n + ix] = moon ? hx('#ffe884') : key;
          }
        }

        // mist, running drops, wipes
        const A = fogA(tc);
        cl.fill(0);
        if (A > 0) {
          const j1 = Math.floor(tc / DS);
          for (let j = j1 - 12; j <= j1; j++) {
            const t0 = j * DS + K.hash(j, 1, seed) * 1.2, age = tc - t0;
            if (age < 0 || fogA(t0) < 0.45) continue;
            const x = Math.round(cx + (K.hash(j, 2, seed) - 0.5) * 1.5 * W), y0 = P.body + 1 + (K.hash(j, 3, seed) * 6 | 0);
            if (!IN(x, y0) || !IN(x + 1, y0)) continue;
            const sp = 2.2 + 2 * K.hash(j, 4, seed), yEnd = Math.min(mTop[x], mTop[x + 1]) - 3;
            if (y0 >= yEnd) continue;
            const yh = Math.min(yEnd, y0 + sp * (age + 0.35 * Math.sin(age * 2.6)));
            for (let y = y0; y <= yh; y++) {
              const ta = age - (y - y0) / sp, c = ta < 4 ? 3 : 3 * (1 - (ta - 4) / 7);
              if (c <= 0) continue;
              for (let q = 0; q < 2; q++) { const i = y * n + x + q; if (c > cl[i]) cl[i] = c; }
            }
            if (yh < yEnd || age - (yEnd - y0) / sp < 2) drops.push(x, Math.floor(yh));
          }
          for (const w of wipes) {
            const age = tc - w.t; if (age < 0 || age > 13) continue;
            const c = age < 5 ? 3.8 : 3.8 * (1 - (age - 5) / 8), rw = w.r || 5.5;
            for (let y = Math.floor(w.y - rw); y <= w.y + rw; y++) for (let x = Math.floor(w.x - rw * 1.1); x <= w.x + rw * 1.1; x++) {
              if (!IN(x, y)) continue;
              const e = ((x + 0.5 - w.x) / (rw * 1.1)) ** 2 + ((y + 0.5 - w.y) / rw) ** 2; if (e >= 1) continue;
              const i = y * n + x; if (c > cl[i]) cl[i] = c;
            }
          }
          for (const i of cells) {
            const x = i % n, y = i / n | 0, yn = (y - P.top) / span, f = lit(x) / W;
            const nz = Math.sin(x * 0.42 + y * 0.17 + tc * 0.12 + p1) * Math.sin(y * 0.37 - x * 0.21 - tc * 0.08 + p2);
            const lv = A * (3.7 - 3.7 * yn) - 0.6 * Math.max(0, f) + 0.6 * nz - cl[i];
            const q = clamp(Math.floor(lv), 0, 3); qa[i] = q;
            if (q) d[i] = mix(d[i], fogC, FOGA[q]);
          }
          for (let k = 0; k < beads.length; k += 2) {
            const x = beads[k], y = beads[k + 1], i = y * n + x;
            if (!qa[i] || !qa[i + n + 1]) continue;
            d[i] = mix(d[i], hiC, 0.75); d[i + 1] = mix(d[i + 1], glassL, 0.45); d[i + n] = mix(d[i + n], glassL, 0.45); d[i + n + 1] = mix(d[i + n + 1], glassL, 0.15);
          }
          for (let k = 0; k < drops.length; k += 2) {
            const x = drops[k], y = drops[k + 1];
            for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) {
              if (!IN(x + q, y - 1 + r)) continue; const i = (y - 1 + r) * n + x + q;
              d[i] = r === 0 && q === (ls < 0 ? 0 : 1) ? hiC : mix(d[i], glassL, r === 2 ? 0.3 : 0.55);
            }
          }
          drops.length = 0;
        }

        // interactive spritz mist droplets + drag dew shimmer
        for (let q = sprays.length - 1; q >= 0; q--) {
          const sp = sprays[q]; sp.age += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 10 * dt;
          if (sp.age > 0.95) { sprays.splice(q, 1); continue; }
          const ix = Math.round(sp.x), iy = Math.round(sp.y);
          if (ix >= 0 && iy >= 0 && ix < n && iy < n) d[iy * n + ix] = mix(d[iy * n + ix], sp.age < 0.35 ? hiC : glassL, 1 - sp.age / 0.95);
        }
        for (let q = dragDew.length - 1; q >= 0; q--) {
          const dd = dragDew[q]; dd.age += dt;
          if (dd.age > 0.75) { dragDew.splice(q, 1); continue; }
          ring(g, dd.x, dd.y, 2.2 + dd.age * 2.5, hiC, (1 - dd.age / 0.75) * 0.55, inJ);
        }

        // glass over it all
        for (let k = 0; k < front.length; k += 2) {
          const i = front[k], m = front[k + 1], v = d[i];
          d[i] = m === 8 ? brass[2] : m === 1 ? rimLit : m === 2 ? mix(v, glassL, 0.4) : m === 3 ? mix(v, glassL, 0.28) : m === 4 ? hiC : m === 5 ? mix(v, glassL, 0.55) : m === 6 ? mix(v, glassL, 0.3) : mix(v, glassL, 0.5);
        }
        for (let k = 0; k < tops.length; k += 2) {
          const i = tops[k], c = tops[k + 1];
          d[i] = c >>> 16 === 1 ? ((c & 15) === 9 ? rimLit : mix(bg[i], glassL, (c & 15) === 8 ? 0.45 : 0.32)) : c;
        }

        // Extra diversity: Interior Accent nestled on moss bed inside the glass
        {
          const ax = clamp(Math.round(cx - ls * 5), xa + 2, xb - 2);
          const ay = clamp(mTop[ax] - 1, P.body + 4, P.bot - 4);
          if (IN(ax, ay)) {
            if (accK === 'Quartz Cluster') {
              put(g, ax, ay - 2, hx('#f4e8ff')); put(g, ax, ay - 1, hx('#d8c4f4')); put(g, ax - 1, ay - 1, hx('#e8dcfa')); put(g, ax + 1, ay, hx('#b49ce0'));
              if (Math.sin(t * 3.5) > 0.3) put(g, ax, ay - 2, WHITE);
            } else if (accK === 'Tiny Toadstool') {
              put(g, ax, ay, hx('#f2e8d4')); put(g, ax - 1, ay - 1, hx('#d8322c')); put(g, ax, ay - 1, hx('#fff6ee')); put(g, ax + 1, ay - 1, hx('#d8322c'));
            } else if (accK === 'Driftwood') {
              put(g, ax - 2, ay, hx('#7c5a3e')); put(g, ax - 1, ay - 1, hx('#a88462')); put(g, ax, ay, hx('#8c6848')); put(g, ax + 1, ay, hx('#62442e'));
            } else if (accK === 'Sea Shells') {
              put(g, ax - 1, ay, hx('#f2d8c8')); put(g, ax, ay - 1, hx('#ffeae0')); put(g, ax + 1, ay, hx('#d8b0a0'));
            } else {
              put(g, ax - 1, ay, stone[2]); put(g, ax, ay, stone[3]); put(g, ax + 1, ay, stone[1]);
            }
          }
        }

        // Extra diversity: Jar Neck/Rim Trim
        if (tagK !== 'Plain') {
          const ny0 = clamp(P.body - 1, 4, P.bot - 10);
          const nx0 = Math.round(cx);
          if (tagK === 'Twine Bow') {
            for (let q = -3; q <= 3; q++) put(g, nx0 + q, ny0, (q & 1) ? hx('#c8a268') : hx('#967242'));
            put(g, nx0 - 1, ny0 + 1, hx('#c8a268')); put(g, nx0 + 1, ny0 + 1, hx('#c8a268'));
          } else if (tagK === 'Brass Tag') {
            put(g, nx0 + 2, ny0, brass[3]);
            rect(g, nx0 + 2, ny0 + 1, 3, 2, brass[2]); put(g, nx0 + 3, ny0 + 1, brass[3]);
          } else if (tagK === 'Wax Seal') {
            put(g, nx0, ny0, hx('#b8242e')); put(g, nx0 + 1, ny0, hx('#e04648')); put(g, nx0, ny0 + 1, hx('#8a1820')); put(g, nx0 + 1, ny0 + 1, hx('#b8242e'));
          } else if (tagK === 'Fairy Lights') {
            for (let q = -4; q <= 4; q += 2) {
              const on = Math.sin(t * 4 + q) > -0.2;
              put(g, nx0 + q, ny0 + (Math.abs(q) >> 1), on ? hx('#fff0a4') : hx('#d89438'));
            }
          }
        }

        // Rare Find (Standard prints only): Tier 1 Crystal Geode / Tier 2 Glass Firefly
        if (rf.tier === 1) {
          // Glittering Amethyst & Gold Crystal Geode nestled on the moss inside the glass!
          const gx0 = clamp(Math.round(cx + ls * 5), xa + 3, xb - 3);
          const gy0 = clamp(mTop[gx0] - 1, P.body + 5, P.bot - 4);
          put(g, gx0 - 2, gy0, hx('#4e4656')); put(g, gx0 + 2, gy0, hx('#4e4656'));
          put(g, gx0 - 1, gy0, hx('#8442c4')); put(g, gx0, gy0, hx('#bc78f4')); put(g, gx0 + 1, gy0, hx('#8442c4'));
          put(g, gx0 - 1, gy0 - 1, hx('#b06ae8')); put(g, gx0, gy0 - 1, hx('#f4d2ff')); put(g, gx0 + 1, gy0 - 1, hx('#9a54d8'));
          put(g, gx0, gy0 - 2, hx('#ffe688')); // golden prism spire
          if (Math.sin(t * 4.2) > 0.15) {
            put(g, gx0, gy0 - 3, WHITE);
            put(g, gx0 - 1, gy0 - 2, hx('#e8c0ff'));
          }
        } else if (rf.tier === 2) {
          // Warm golden-amber Glass Firefly bobbing lazily inside the jar with a pulsing halo!
          const fx = clamp(Math.round(cx + Math.sin(t * 1.35) * (W * 0.42)), xa + 2, xb - 2);
          const fy = clamp(Math.round(P.body + 7 + Math.sin(t * 2.5) * 4.5), P.body + 3, P.bot - 10);
          const pls = 0.55 + 0.45 * Math.sin(t * 5.2);
          glow(g, fx, fy, 4.2, hx('#ffcf4a'), 3, 0.42 * pls, true, inJ);
          put(g, fx, fy, hx('#fffce4'));
          put(g, fx - 1, fy - 1, hx('#ffe688')); put(g, fx + 1, fy - 1, hx('#ffe688'));
          put(g, fx, fy + 1, hx('#ffae32'));
        }
      };
    },
  });

  // ================================================================ SATELLITE
  // Light line: sunrise/corona breaking along the planet's rim or ringed horizon; deep space stays rich night indigo
  // while the craft's foil/panels catch the light and the world below drifts beneath.
  const SAT_FOILS = {
    Gold:    ['#2a1806', '#5e3c0c', '#a0701c', '#dcaa44', '#fff0bc'],
    Silver:  ['#191a24', '#404554', '#727c8e', '#b0bccb', '#f2f8ff'],
    Copper:  ['#2a0c04', '#6d2600', '#ab571e', '#de9c62', '#ffe2c0'],
    Ceramic: ['#282c38', '#5c6476', '#9aa2b4', '#d4d8e4', '#fafcff'],
  };
  const SAT_PANELS = {
    Blue:   ['#0a0828', '#1c2466', '#2b519c', '#5283ba', '#a8cae8'],
    Violet: ['#14062a', '#381a5d', '#564597', '#7a7cc0', '#bcc4ec'],
    Teal:   ['#021218', '#03363f', '#09636a', '#3e9490', '#a0d4c8'],
    Amber:  ['#241008', '#5a2810', '#9c4e18', '#d88838', '#ffd288'],
  };

  // ---- Satellite Legendaries
  function makeSatelliteLeg(leg, U, g) {
    const { n, d } = g, R = leg.R, seed = R.int(1, 99999);
    if (leg.id === 0) {
      // LEGENDARY 1: Cryo-Stasis Core (Futuristic — Cryo-Stasis Chamber)
      const chsK = R.pick(['Cryo-Pod', 'Hexa Vault', 'Cryo-Ring']);
      const colK = R.pick(['Ice Cyan', 'Glacial Cobalt', 'Cryo Mint']);
      const hudK = R.pick(['Dual Gauges', 'Target Matrix', 'Radial HUD']);
      T(g, 'Chassis', chsK); T(g, 'Coolant', colK); T(g, 'Telemetry', hudK);
      const COLS = {
        'Ice Cyan':       { ice: pal(['#062034', '#0e5278', '#24a0d0', '#72eaff', '#e0fcff']), hud: pal(['#6c2808', '#d86e1c', '#ffb048', '#fff0a8']) },
        'Glacial Cobalt': { ice: pal(['#06183a', '#104290', '#2c88ea', '#80d4ff', '#e6f8ff']), hud: pal(['#681414', '#d44234', '#ff8c64', '#ffe2b8']) },
        'Cryo Mint':      { ice: pal(['#062426', '#0e5a5c', '#24b0a8', '#74f4e4', '#e0fff8']), hud: pal(['#5c2c08', '#cc7c1c', '#ffc854', '#fff4b8']) },
      }[colK];
      const ICE = COLS.ice, HUD = COLS.hud;
      const TIT = pal(['#101724', '#243248', '#485e78', '#829cb8', '#c8dceb', '#eef8ff']);
      const cx = 25, cy = 24;
      const inC = new Uint8Array(n * n), bg = new Uint32Array(n * n), g0 = { n, d: bg };
      // Frosted brushed-titanium chamber bulkhead backdrop
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const brush = K.hash(x >> 2, y, seed) < 0.28 ? 1 : 0;
        const seam = y === 6 || y === n - 7 || x === 7 || x === n - 8;
        const dist = Math.hypot(x - cx, y - cy);
        let c = TIT[dist < 18 ? 2 : dist < 26 ? 1 : 0];
        if (brush) c = mix(c, TIT[3], 0.25);
        if (seam) c = TIT[0];
        if (y === 7 || y === n - 6) c = mix(c, TIT[4], 0.35);
        bg[y * n + x] = c;
      }
      // Heavy beveled titanium containment housing + frosted stasis viewport mask
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        let e, shell;
        if (chsK === 'Cryo-Pod') {
          e = Math.hypot(dx / 11.2, dy / 14.5);
          shell = Math.hypot(dx / 14.5, dy / 17.5);
        } else if (chsK === 'Hexa Vault') {
          const ax = Math.abs(dx), ay = Math.abs(dy);
          e = Math.max(ax * 0.92 + ay * 0.52, ay * 0.98) / 12.2;
          shell = Math.max(ax * 0.92 + ay * 0.52, ay * 0.98) / 15.8;
        } else { // Cryo-Ring
          e = Math.hypot(dx, dy) / 12.5;
          shell = Math.hypot(dx, dy) / 16.5;
        }
        const i = y * n + x;
        if (e <= 1) {
          inC[i] = e > 0.89 ? 1 : 2;
          bg[i] = ICE[0];
        } else if (shell <= 1) {
          // Brushed titanium armored bezel with specular gradient
          const angLit = (-dx * 0.6 - dy * 0.8) / 18;
          const bNoise = K.hash(x >> 1, y, seed + 5) < 0.22 ? 0.45 : 0;
          bg[i] = TIT[clamp(Math.floor(2.6 + angLit * 2.2 + bNoise), 1, 5)];
          if (shell > 0.92) bg[i] = dx + dy < 0 ? TIT[5] : TIT[0];
        }
      }
      // Side armored cryo-clamps / radiator manifolds on titanium housing
      for (const dir of [-1, 1]) {
        for (let y = cy - 6; y <= cy + 6; y++) {
          const clampX = cx + dir * (chsK === 'Cryo-Pod' ? 14 : 16);
          for (let q = 0; q < 4; q++) {
            const px = clampX + dir * q;
            if (px >= 1 && px < n - 1) bg[y * n + px] = (y === cy - 6 || y === cy + 6) ? TIT[4] : ((y & 1) ? TIT[3] : TIT[1]);
          }
        }
      }
      // Rivets on corners of titanium housing
      for (const [rx, ry] of [[4, 4], [n - 5, 4], [4, n - 5], [n - 5, n - 5]]) {
        put(g0, rx, ry, TIT[4]); put(g0, rx + 1, ry + 1, TIT[0]);
      }
      // Luminous ice-cyan stasis spill onto the surrounding brushed titanium
      glow(g0, cx, cy, 20, ICE[2], 5, 0.36, true);
      // Frost crystal veins creeping from the inner corners of the viewport
      const frost = [];
      const cryoIdx = [], cryoX = [], cryoY = [], cryoD = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (!inC[i]) continue;
        if (inC[i] === 1) { bg[i] = (x - cx) + (y - cy) < 0 ? ICE[4] : ICE[2]; continue; }
        cryoIdx.push(i); cryoX.push(x); cryoY.push(y);
        cryoD.push((1 - Math.hypot((x - cx) / 11, (y - cy) / 14)) * 2.9);
        const nearRim = !inC[i - 1] || !inC[i + 1] || !inC[i - n] || !inC[i + n] || inC[i - 1] === 1 || inC[i + 1] === 1 || inC[i - n] === 1 || inC[i + n] === 1;
        if (nearRim && K.hash(x, y, seed + 19) < 0.45) frost.push(i);
      }
      const cIdx = new Uint16Array(cryoIdx), cX = new Int16Array(cryoX), cY = new Int16Array(cryoY), cD = new Float32Array(cryoD);
      const cosY1 = new Float32Array(n), cosY2 = new Float32Array(n);
      const motes = Array.from({ length: 16 }, (_, k) => ({ x: cx + (K.hash(k, 1, seed) - 0.5) * 20, y: cy + (K.hash(k, 2, seed) - 0.5) * 24, sp: 1.8 + K.hash(k, 3, seed) * 2.8, ph: K.hash(k, 4, seed) * TAU }));
      const vents = [];
      let purge = 0, tapCnt = 0;
      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        purge = Math.max(0, purge - dt * 1.6);
        for (const tp of g.input.taps()) {
          tapCnt++; purge = 1;
          const tx = tp.x * n, ty = tp.y * n;
          for (let k = 0; k < 14; k++) {
            const a = K.hash(tapCnt, k, 37) * TAU, sp = 5 + K.hash(tapCnt, k, 41) * 11;
            vents.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, age: 0 });
          }
          // Twin side cryo-vent blast
          for (let k = 0; k < 6; k++) {
            vents.push({ x: cx - 10, y: cy + (k - 2.5) * 2, vx: 10 + k, vy: (k - 2.5) * 2, age: 0 });
            vents.push({ x: cx + 10, y: cy + (k - 2.5) * 2, vx: -(10 + k), vy: (k - 2.5) * 2, age: 0 });
          }
          if (vents.length > 56) vents.splice(0, vents.length - 56);
        }
        d.set(bg);

        // Luminous swirling ice-cyan stasis mist inside the cryo chamber
        const pulse = 0.78 + 0.22 * Math.sin(t * 2.2) + purge * 0.4;
        const t14 = t * 1.4, t09 = t * 0.9, t18 = t * 1.8, p09 = purge * 0.9;
        for (let y = Math.max(0, cy - 15), yEnd = Math.min(n - 1, cy + 15); y <= yEnd; y++) {
          cosY1[y] = Math.cos(y * 0.28 - t09) + t14;
          cosY2[y] = Math.cos(y * 0.38 - t18) * 0.45;
        }
        for (let k = 0; k < cIdx.length; k++) {
          const y = cY[k], mist = Math.sin(cX[k] * 0.34 + cosY1[y]) * 0.55 + cosY2[y];
          const v = cD[k] + mist * 0.95 + p09;
          const ci = Math.floor(v);
          d[cIdx[k]] = ICE[ci < 0 ? 0 : ci > 4 ? 4 : ci];
        }
        // Bright sub-zero cryo glow behind the suspended satellite
        glow(g, cx, cy, 9.5 + pulse * 2, ICE[3], 3, 0.48 * pulse, true, inC);

        // Suspended Satellite Core hovering inside cryo-stasis (crisp dark rim for razor silhouette contrast!)
        const sy = cy + Math.round(Math.sin(t * 1.3) * 1.1);
        for (let dy = -5; dy <= 5; dy++) for (let dx = -10; dx <= 10; dx++) {
          const inWing = Math.abs(dx) >= 4 && Math.abs(dx) <= 10 && Math.abs(dy) <= 3;
          const inCore = Math.abs(dx) <= 4 && Math.abs(dy) <= 5 && !(Math.abs(dx) === 4 && Math.abs(dy) === 5);
          if ((inWing || inCore) && inC[(sy + dy) * n + cx + dx]) d[(sy + dy) * n + cx + dx] = TIT[0];
        }
        // Twin frosted titanium solar fins (compact inside chamber)
        for (const dir of [-1, 1]) {
          for (let c = 4; c <= 9; c++) for (let r = -2; r <= 2; r++) {
            const px = cx + dir * c, py = sy + r;
            if (!inC[py * n + px]) continue;
            const edge = c === 4 || c === 9 || Math.abs(r) === 2;
            d[py * n + px] = edge ? TIT[5] : r === 0 ? ICE[3] : TIT[2];
          }
        }
        // Central cryo-satellite octagonal titanium core + blazing stasis reactor heart
        for (let dy = -4; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) === 3 && Math.abs(dy) === 4) continue;
          const px = cx + dx, py = sy + dy;
          if (!inC[py * n + px]) continue;
          const rim = Math.abs(dx) === 3 || Math.abs(dy) === 4;
          d[py * n + px] = rim ? (dx + dy < 0 ? TIT[5] : TIT[1]) : (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? (pulse > 0.95 ? WHITE : ICE[4]) : TIT[3]);
        }
        put(g, cx, sy, WHITE);
        // Lower stasis dish emitter + top telemetry spire
        for (let dx = -3; dx <= 3; dx++) put(g, cx + dx, sy + 6 + (Math.abs(dx) > 1 ? 1 : 0), Math.abs(dx) <= 1 ? ICE[4] : TIT[4]);
        for (let q = 5; q <= 7; q++) put(g, cx, sy - q, TIT[4]);
        put(g, cx, sy - 8, (Math.sin(t * 5) > 0 || purge > 0.2) ? HUD[2] : HUD[1]);

        // Rising sub-zero stasis mist motes & creeping frost rim
        for (const mt of motes) {
          const yy = cy + 12 - (((t * mt.sp + mt.ph * 4) % 24 + 24) % 24);
          const xx = mt.x + Math.sin(t * 1.5 + mt.ph) * 1.5;
          const ix = Math.round(xx), iy = Math.round(yy);
          if (ix >= 0 && iy >= 0 && ix < n && iy < n && inC[iy * n + ix] === 2) d[iy * n + ix] = ICE[4];
        }
        for (const i of frost) d[i] = mix(d[i], TIT[5], 0.52);
        // Crisp diagonal frosted glass specular reflection
        for (let q = -7; q <= 5; q++) {
          const sx = cx - 6 + Math.round(q * 0.22), sy2 = cy + q;
          if (sx >= 0 && sy2 >= 0 && sx < n && sy2 < n && inC[sy2 * n + sx] === 2) d[sy2 * n + sx] = mix(d[sy2 * n + sx], WHITE, 0.42);
        }

        // Glowing HUD Telemetry Gauges (bespoke per Telemetry trait!)
        if (hudK === 'Dual Gauges') {
          // Left & right glowing cryo-pressure vertical bars
          for (let q = 0; q < 14; q++) {
            const lvL = Math.floor((0.55 + 0.35 * Math.sin(t * 2.1) + purge * 0.35) * 14);
            const lvR = Math.floor((0.5 + 0.35 * Math.cos(t * 1.7 + 1) + purge * 0.35) * 14);
            const y = 31 - q;
            put(g, 3, y, q < lvL ? (q > 10 ? HUD[2] : ICE[3]) : TIT[1]);
            put(g, 4, y, q < lvL ? (q > 10 ? HUD[3] : ICE[4]) : TIT[0]);
            put(g, n - 4, y, q < lvR ? (q > 10 ? HUD[2] : ICE[3]) : TIT[1]);
            put(g, n - 5, y, q < lvR ? (q > 10 ? HUD[3] : ICE[4]) : TIT[0]);
          }
          // Bottom scrolling cryogenic ECG waveform
          for (let x = 10; x <= 39; x++) {
            const wy = n - 4 + Math.round(Math.sin(x * 0.7 - t * 6) * (1.1 + purge * 0.7));
            put(g, x, wy, x % 5 === 0 ? HUD[3] : ICE[4]);
          }
        } else if (hudK === 'Target Matrix') {
          // Crisp corner glowing HUD brackets
          for (let q = 0; q < 5; q++) {
            put(g, 3 + q, 3, ICE[3]); put(g, 3, 3 + q, ICE[3]);
            put(g, n - 4 - q, 3, ICE[3]); put(g, n - 4, 3 + q, ICE[3]);
            put(g, 3 + q, n - 4, ICE[3]); put(g, 3, n - 4 - q, ICE[3]);
            put(g, n - 4 - q, n - 4, ICE[3]); put(g, n - 4, n - 4 - q, ICE[3]);
          }
          // Top-right cryo dial + bottom segmented thermal bar
          ring(g, n - 8, 9, 3.2, ICE[3], 0.9);
          const da = t * 1.8 + purge * 4;
          put(g, Math.round(n - 8 + Math.cos(da) * 2.3), Math.round(9 + Math.sin(da) * 2.3), HUD[3]);
          for (let k = 0; k < 10; k++) {
            const on = k < Math.floor(6 + Math.sin(t * 2.5) * 2.5 + purge * 3);
            const bx = 10 + k * 3;
            put(g, bx, n - 4, on ? (k > 7 ? HUD[2] : ICE[3]) : TIT[1]);
            put(g, bx + 1, n - 4, on ? (k > 7 ? HUD[3] : ICE[4]) : TIT[1]);
          }
        } else { // Radial HUD
          // Glowing segmented arc gauges around the cryo-viewport
          for (let k = 0; k < 28; k++) {
            if (k % 7 === 0) continue;
            const a = k / 28 * TAU + t * 0.25;
            const rx = Math.round(cx + Math.cos(a) * 18.2), ry = Math.round(cy + Math.sin(a) * 18.2);
            const hot = ((k + Math.floor(t * 6)) % 14) < 3;
            put(g, rx, ry, hot ? HUD[3] : ICE[3]);
          }
          // Corner pulsing status LEDs
          for (let k = 0; k < 4; k++) {
            const on = ((Math.floor(t * 4) + k) & 3) === 0;
            put(g, 8 + k * 3, 3, on ? HUD[3] : ICE[2]);
            put(g, n - 9 - k * 3, n - 4, on ? ICE[4] : HUD[1]);
          }
        }
        // Top status LEDs on titanium bezel
        put(g, cx - 3, 3, Math.sin(t * 3.5) > 0 ? ICE[4] : ICE[1]);
        put(g, cx, 3, purge > 0.2 ? WHITE : HUD[2]);
        put(g, cx + 3, 3, Math.sin(t * 3.5 + 1.5) > 0 ? ICE[4] : ICE[1]);

        // Cryo-vent mist bursts from tap
        for (let q = vents.length - 1; q >= 0; q--) {
          const vn = vents[q]; vn.age += dt; vn.x += vn.vx * dt; vn.y += vn.vy * dt; vn.vx *= 0.94; vn.vy *= 0.94;
          if (vn.age > 0.85) { vents.splice(q, 1); continue; }
          const a = 1 - vn.age / 0.85;
          glow(g, vn.x, vn.y, 1.8 + vn.age * 2, ICE[4], 2, a * 0.55, true);
          put(g, Math.round(vn.x), Math.round(vn.y), a > 0.5 ? WHITE : ICE[4]);
        }
        // Interactive drag diagnostic cryo-scan beam & lock reticle
        if (g.input.down && g.input.inside) {
          const tx = g.input.x * n, ty = g.input.y * n;
          line(g, cx, sy, Math.round(tx), Math.round(ty), ICE[4]);
          glow(g, tx, ty, 3.8, ICE[3], 2, 0.55, true);
          for (let q = -3; q <= 3; q++) {
            if (Math.abs(q) > 1) { put(g, Math.round(tx + q), Math.round(ty), HUD[3]); put(g, Math.round(tx), Math.round(ty + q), HUD[3]); }
          }
        }
      };
    }

    if (leg.id === 1) {
      // LEGENDARY 2: Hard-Light Array (Tron-like — Hard-Light Energy Construct)
      const spcK = R.pick(['Cyan & Magenta', 'Magenta & Cyan', 'Cyan & Amber']);
      const conK = R.pick(['Vector Relay', 'Light-Wing Probe', 'Hexa-Core Gate']);
      const grdK = R.pick(['Horizon Plane', 'Cyber Sphere', 'Data Tunnel']);
      T(g, 'Spectrum', spcK); T(g, 'Construct', conK); T(g, 'Grid', grdK);
      const CY = pal(['#06243a', '#0e648c', '#20caf4', '#78f4ff', '#e8ffff']);
      const MG = pal(['#2c0626', '#7a1462', '#dc2a9e', '#ff76d4', '#ffe0f8']);
      const AM = pal(['#361404', '#9e3e08', '#ff8e1c', '#ffd85c', '#fff6cc']);
      const PR = spcK === 'Magenta & Cyan' ? MG : CY;
      const SC = spcK === 'Magenta & Cyan' ? CY : spcK === 'Cyan & Amber' ? AM : MG;
      const VOID = pal(['#040412', '#080922', '#101236']);
      const horY = 33, vpX = 25;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      // Pitch-dark deep indigo-obsidian void with subtle horizon energy glow
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dHor = Math.abs(y - horY);
        bg[y * n + x] = VOID[dHor < 3 ? 2 : dHor < 10 ? 1 : 0];
      }
      // Static perspective rails / cyber sphere / data tunnel conduits into bg
      if (grdK === 'Horizon Plane') {
        for (let x = 0; x < n; x++) bg[horY * n + x] = SC[2];
        for (let k = -5; k <= 5; k++) {
          line(g0, vpX + k * 2, horY, Math.round(vpX + k * 14), n - 1, SC[1]);
        }
        glow(g0, vpX, horY, 16, SC[1], 4, 0.35, true);
      } else if (grdK === 'Cyber Sphere') {
        const Rp = 40, pcy = 34 + Rp;
        for (let y = 30; y < n; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x + 0.5 - vpX, y + 0.5 - pcy);
          if (Math.abs(dist - Rp) < 0.75) bg[y * n + x] = SC[3];
          else if (dist < Rp) {
            const ang = Math.atan2(x - vpX, pcy - y);
            const lon = Math.abs(Math.sin(ang * 14)) < 0.08;
            const lat = Math.abs((Rp - dist) % 4.5) < 0.65;
            bg[y * n + x] = (lon || lat) ? SC[1] : VOID[0];
          }
        }
        glow(g0, vpX, 34, 15, SC[1], 4, 0.35, true);
      } else { // Data Tunnel
        for (const [cx0, cy0] of [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1], [12, 0], [37, 0], [12, n - 1], [37, n - 1]]) {
          line(g0, cx0, cy0, vpX, 20, SC[0]);
        }
        for (const r of [14, 21]) ring(g0, vpX, 20, r, SC[1], 0.75);
      }
      // Subtle digital data stars in upper void
      const nodes = Array.from({ length: 16 }, (_, k) => ({ x: 3 + (K.hash(k, 1, seed) * 44 | 0), y: 2 + (K.hash(k, 2, seed) * 26 | 0), ph: K.hash(k, 3, seed) * TAU }));
      const waves = [], trails = [];
      let surge = 0;
      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        surge = Math.max(0, surge - dt * 1.8);
        for (const tp of g.input.taps()) {
          surge = 1;
          waves.push({ x: tp.x * n, y: tp.y * n, age: 0 });
        }
        const drag = g.input.down && g.input.inside;
        if (drag) {
          trails.push({ x: g.input.x * n, y: g.input.y * n, age: 0 });
          if (trails.length > 16) trails.shift();
        }
        d.set(bg);

        // Animated scrolling perspective grid / data pulses below!
        if (grdK === 'Horizon Plane') {
          for (let q = 0; q < 6; q++) {
            const u = ((q / 6 + t * 0.35) % 1);
            const y = Math.round(horY + u * u * (n - 1 - horY));
            if (y > horY && y < n) {
              const col = u > 0.65 ? SC[3] : u > 0.3 ? SC[2] : SC[1];
              for (let x = 0; x < n; x++) d[y * n + x] = mix(d[y * n + x], col, 0.85);
            }
          }
          // Neon light-cycle streaks zipping across the horizon
          const lx = Math.floor((t * 18) % (n + 12)) - 6;
          for (let q = 0; q < 7; q++) put(g, lx - q, horY, q === 0 ? WHITE : q < 3 ? PR[4] : PR[2]);
          const lx2 = n - Math.floor(((t * 14 + 20) % (n + 12)) - 6);
          for (let q = 0; q < 6; q++) put(g, lx2 + q, horY + 4, q === 0 ? WHITE : q < 3 ? SC[4] : SC[2]);
        } else if (grdK === 'Cyber Sphere') {
          const scanY = 34 + Math.floor((t * 7) % 15);
          for (let x = 0; x < n; x++) {
            const dist = Math.hypot(x + 0.5 - vpX, scanY + 0.5 - 74);
            if (dist < 40) d[scanY * n + x] = mix(d[scanY * n + x], PR[3], 0.85);
          }
        } else { // Data Tunnel pulsing rings
          const rr = 6 + ((t * 12) % 20);
          ring(g, vpX, 20, rr, SC[2], 0.72);
        }

        // Digital data-node pips in the void
        for (const nd of nodes) {
          if (Math.sin(t * 2.8 + nd.ph) > 0.25) put(g, nd.x, nd.y, (nd.x & 1) ? PR[2] : SC[2]);
        }

        // Translucent Hard-Light Energy Construct (3 distinct silhouettes!)
        const sx = 25, sy = 17 + Math.round(Math.sin(t * 1.1) * 1.1);
        const edgeP = surge > 0.2 ? WHITE : PR[4], edgeS = surge > 0.2 ? WHITE : SC[4];
        glow(g, sx, sy, 14 + surge * 5, PR[1], 4, 0.42 + surge * 0.25, true);

        if (conK === 'Vector Relay') {
          // Twin translucent hard-light trapezoidal energy wings with bright circuit edges
          for (const dir of [-1, 1]) {
            for (let c = 6; c <= 19; c++) {
              const halfH = c < 10 ? 3 : c < 16 ? 4 : 3;
              for (let r = -halfH; r <= halfH; r++) {
                const px = sx + dir * c, py = sy + r;
                const edge = c === 6 || c === 19 || Math.abs(r) === halfH;
                const bus = r === 0 || (c % 4 === 0 && Math.abs(r) < halfH);
                const pulseBit = ((c - Math.floor(t * 12) * dir) & 7) === 0;
                if (edge) put(g, px, py, pulseBit ? WHITE : edgeP);
                else if (bus) put(g, px, py, pulseBit ? edgeS : SC[3]);
                else d[py * n + px] = addC(d[py * n + px], PR[1], 0.75);
              }
            }
          }
          // Faceted hard-light diamond core
          for (let dy = -6; dy <= 6; dy++) for (let dx = -5; dx <= 5; dx++) {
            const m = Math.abs(dx) * 1.1 + Math.abs(dy);
            if (m > 6.2) continue;
            const px = sx + dx, py = sy + dy;
            if (m > 5.0) put(g, px, py, edgeS);
            else if (Math.abs(dx) === Math.abs(dy) || dx === 0) put(g, px, py, PR[3]);
            else d[py * n + px] = addC(d[py * n + px], PR[2], 0.65);
          }
          put(g, sx, sy, WHITE);
          // Projected laser dish cone + orbiting hard-light ring below
          const dr = 4.5 + Math.sin(t * 2.5) * 0.5;
          for (let k = 0; k < 20; k++) {
            const a = k / 20 * TAU + t * 1.6;
            put(g, Math.round(sx + Math.cos(a) * dr), Math.round(sy + 9 + Math.sin(a) * 1.6), (k & 3) === 0 ? WHITE : edgeS);
          }
          line(g, sx - 4, sy + 9, sx, sy + 6, SC[2]); line(g, sx + 4, sy + 9, sx, sy + 6, SC[2]);
        } else if (conK === 'Light-Wing Probe') {
          // Sweeping hard-light chevron delta wings
          for (let q = 0; q <= 15; q++) {
            const wy = sy - 5 + Math.round(q * 0.65);
            const span = Math.round(q * 1.15);
            for (const dir of [-1, 1]) {
              const xOut = sx + dir * (span + 2), xIn = sx + dir * Math.max(2, span - 3);
              for (let x = Math.min(xOut, xIn); x <= Math.max(xOut, xIn); x++) {
                const isEdge = x === xOut || x === xIn || q === 0 || q === 15;
                if (isEdge) put(g, x, wy, (q % 4 === Math.floor(t * 8) % 4) ? WHITE : edgeP);
                else if (x >= 0 && x < n && wy >= 0 && wy < n) d[wy * n + x] = addC(d[wy * n + x], PR[1], 0.78);
              }
            }
          }
          // Central hard-light lance + glowing thruster plasma core
          for (let y = sy - 9; y <= sy + 7; y++) {
            put(g, sx, y, y < sy - 6 ? WHITE : edgeS);
            if (y > sy - 5 && y < sy + 5) { put(g, sx - 1, y, PR[3]); put(g, sx + 1, y, PR[3]); }
          }
          glow(g, sx, sy + 8, 4.5, SC[3], 3, 0.72, true);
          put(g, sx, sy + 8, WHITE);
        } else { // Hexa-Core Gate
          // Twin side circuit bus panels
          for (const dir of [-1, 1]) {
            for (let c = 10; c <= 19; c++) for (let r = -2; r <= 2; r++) {
              const px = sx + dir * c, py = sy + r;
              const edge = c === 10 || c === 19 || Math.abs(r) === 2;
              if (edge) put(g, px, py, edgeS);
              else if (r === 0) put(g, px, py, ((c + Math.floor(t * 10)) & 3) === 0 ? WHITE : PR[3]);
              else d[py * n + px] = addC(d[py * n + px], SC[1], 0.7);
            }
          }
          // Outer & inner translucent hard-light hexagonal gate frames
          for (let dy = -8; dy <= 8; dy++) for (let dx = -9; dx <= 9; dx++) {
            const hex = Math.max(Math.abs(dx) * 0.9 + Math.abs(dy) * 0.52, Math.abs(dy));
            if (hex > 8.2) continue;
            const px = sx + dx, py = sy + dy;
            if (hex > 7.2) put(g, px, py, edgeP);
            else if (hex > 4.2 && hex < 5.1) put(g, px, py, edgeS);
            else d[py * n + px] = addC(d[py * n + px], PR[0], 0.7);
          }
          // Rotating central energy prism
          const a = t * 1.8;
          for (let k = 0; k < 4; k++) {
            const a1 = a + k * Math.PI / 2, a2 = a1 + Math.PI / 2;
            line(g, Math.round(sx + Math.cos(a1) * 3.5), Math.round(sy + Math.sin(a1) * 3.5), Math.round(sx + Math.cos(a2) * 3.5), Math.round(sy + Math.sin(a2) * 3.5), WHITE);
          }
          glow(g, sx, sy, 4, PR[4], 2, 0.7, true);
        }

        // Auto geometric laser pulse downward toward the grid
        const pulseY = sy + 7 + Math.floor((t * 14) % 18);
        if (pulseY < n - 2) {
          put(g, sx, pulseY, WHITE); put(g, sx - 1, pulseY, PR[3]); put(g, sx + 1, pulseY, PR[3]);
        }

        // Interactive tap hard-light geometric shockwaves!
        for (let q = waves.length - 1; q >= 0; q--) {
          const wv = waves[q]; wv.age += dt;
          if (wv.age > 0.95) { waves.splice(q, 1); continue; }
          const r = 2 + wv.age * 14, a = 1 - wv.age / 0.95;
          ring(g, wv.x, wv.y, r, a > 0.5 ? WHITE : PR[4], a);
          ring(g, wv.x, wv.y, Math.max(1, r - 2), SC[3], a * 0.85);
        }
        // Interactive drag hard-light laser tether & neon light trail
        for (let q = trails.length - 1; q >= 0; q--) {
          const tr = trails[q]; tr.age += dt;
          if (tr.age > 0.65) { trails.splice(q, 1); continue; }
          const a = 1 - tr.age / 0.65;
          glow(g, tr.x, tr.y, 2.2, (q & 1) ? PR[3] : SC[3], 2, a * 0.65, true);
          put(g, Math.round(tr.x), Math.round(tr.y), WHITE);
        }
        if (drag) {
          const tx = Math.round(g.input.x * n), ty = Math.round(g.input.y * n);
          line(g, sx, sy, tx, ty, PR[4]);
          for (let q = -3; q <= 3; q++) { put(g, tx + q, ty - (3 - Math.abs(q)), SC[4]); put(g, tx + q, ty + (3 - Math.abs(q)), SC[4]); }
        }
      };
    }

    // LEGENDARY 3: Celestial Astrolabe
    const metK = R.pick(['Gilded Gold', 'Burnished Silver', 'Rose Bronze']);
    const glbK = R.pick(['Lapis Lazuli', 'Malachite', 'Obsidian Star']);
    const vanK = R.pick(['Ruby Glass', 'Sapphire Glass', 'Amber Crystal']);
    T(g, 'Metal', metK); T(g, 'Globe', glbK); T(g, 'Vanes', vanK);
    const MT = {
      'Gilded Gold':      pal(['#342208', '#785214', '#bc8c2c', '#f0c858', '#fff4b8']),
      'Burnished Silver': pal(['#1c2030', '#485068', '#8490aa', '#c4d0e4', '#f8fcff']),
      'Rose Bronze':      pal(['#301410', '#703024', '#b45c44', '#e89c7c', '#ffe2d0']),
    }[metK];
    const GLB = {
      'Lapis Lazuli':  pal(['#0a1034', '#162468', '#26429c', '#486cc4']),
      Malachite:       pal(['#061c1c', '#0e423e', '#1e7264', '#46a88e']),
      'Obsidian Star': pal(['#0c0a18', '#18142c', '#2c2444', '#483c66']),
    }[glbK];
    const VN = {
      'Ruby Glass':    pal(['#4a0a18', '#9c1832', '#e4425c', '#ff9eb0']),
      'Sapphire Glass':pal(['#0c184a', '#1e3c9c', '#4674dc', '#a4c8ff']),
      'Amber Crystal': pal(['#482208', '#984c10', '#e08824', '#ffd874']),
    }[vanK];
    const SKY = pal(['#080614', '#100c22', '#1a1434']);
    const Rp = 44, pcx = 25, pcy = 35 + Rp;
    const plM = new Uint8Array(n * n), bg = new Uint32Array(n * n), g0 = { n, d: bg };
    const glIdxA = [], glLonA = [], glBaseA = [], glCosA = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, r = Math.hypot(x + 0.5 - pcx, y + 0.5 - pcy);
      if (r <= Rp) {
        plM[i] = 1;
        const dist = Rp - r;
        if (y >= 30) {
          if (dist < 1.5) bg[i] = MT[4];
          else if (dist < 2.5) bg[i] = MT[2];
          else if (Math.abs(Math.sin(dist * 0.45)) < 0.08) bg[i] = MT[3];
          else {
            bg[i] = GLB[0];
            const nx = (x - pcx) / Rp, ny = (y - pcy) / Rp;
            glIdxA.push(i);
            glLonA.push(Math.atan2(nx, Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny))));
            glBaseA.push(x * 0.2 + y * 0.15);
            glCosA.push(Math.cos(x * 0.12 - y * 0.22));
          }
        } else {
          bg[i] = GLB[0];
        }
        continue;
      }
      bg[i] = SKY[r - Rp < 8 ? 2 : r - Rp < 18 ? 1 : 0];
    }
    const glIdx = new Uint16Array(glIdxA), glLon = new Float32Array(glLonA), glBase = new Float32Array(glBaseA), glCos = new Float32Array(glCosA);
    // golden constellation web in sky
    const cStars = Array.from({ length: 12 }, (_, k) => ({ x: 4 + (K.hash(k, 1, seed) * 42 | 0), y: 3 + (K.hash(k, 2, seed) * 26 | 0) }));
    for (let k = 0; k < cStars.length - 1; k += 2) {
      const a = cStars[k], b = cStars[k + 1];
      if (Math.hypot(a.x - b.x, a.y - b.y) < 18) line(g0, a.x, a.y, b.x, b.y, mix(SKY[2], MT[2], 0.45));
    }
    const chimes = [];
    let spinBoost = 0, aimA = 0.4;
    return (t, dt) => {
      dt = Math.min(dt || 0.08, 0.25);
      spinBoost = Math.max(0, spinBoost - dt * 1.4);
      for (const tp of g.input.taps()) { spinBoost = 2.4; chimes.push({ x: tp.x * n, y: tp.y * n, age: 0 }); }
      if (g.input.down && g.input.inside) aimA = Math.atan2(g.input.y * n - 17, g.input.x * n - 25);
      else aimA = Math.PI / 2 + Math.sin(t * 0.7) * 0.55;
      d.set(bg);
      // twinkling constellation stars
      for (let k = 0; k < cStars.length; k++) {
        const s = cStars[k];
        if (!plM[s.y * n + s.x]) put(g, s.x, s.y, Math.sin(t * 2.6 + k) > 0 ? MT[4] : MT[2]);
      }
      // inlaid gemstone celestial globe with rotating brass meridians
      const rot = t * 0.25, rot4 = rot * 4;
      for (let k = 0; k < glIdx.length; k++) {
        const lon = glLon[k] + rot;
        if (Math.abs(Math.sin(lon * 6)) < 0.09) d[glIdx[k]] = MT[3];
        else { const v = Math.sin(glBase[k] + rot4) + glCos[k]; const ci = Math.floor(v + 2); d[glIdx[k]] = GLB[ci < 0 ? 0 : ci > 3 ? 3 : ci]; }
      }
      // ornate armillary astrolabe satellite
      const sx = 25, sy = 17 + Math.round(Math.sin(t * 0.65) * 0.8), sp = t * (1 + spinBoost);
      // stained-glass solar vanes on left & right
      for (const dir of [-1, 1]) {
        for (let c = 9; c <= 18; c++) for (let r = -3; r <= 3; r++) {
          const edge = c === 9 || c === 18 || Math.abs(r) === 3 || c === 13;
          put(g, sx + dir * c, sy + r, edge ? MT[3] : r < 0 ? VN[3] : r === 0 ? VN[2] : VN[1]);
        }
      }
      // concentric rotating brass armillary rings
      ring(g, sx, sy, 8.2, MT[3], 1);
      ring(g, sx, sy, 7.2, MT[1], 0.9);
      for (let k = 0; k < 24; k++) {
        const a = k / 24 * TAU + sp * 0.6;
        const rx = Math.round(sx + Math.cos(a) * 6.5 * Math.cos(sp * 0.4)), ry = Math.round(sy + Math.sin(a) * 6.5);
        put(g, rx, ry, MT[4]);
      }
      // alidade sighting pointer needle
      for (let q = -6; q <= 9; q++) put(g, Math.round(sx + Math.cos(aimA) * q), Math.round(sy + Math.sin(aimA) * q), q > 5 ? MT[4] : MT[2]);
      // central jeweled orb
      K.ell(g, sx, sy, 3.0, 3.0, (x, y, nx, ny) => nx + ny < -0.2 ? VN[3] : nx + ny < 0.4 ? VN[2] : VN[0]);
      put(g, sx - 1, sy - 1, WHITE);
      // live drag sighting beam
      if (g.input.down && g.input.inside) {
        for (let q = 9; q < 26; q += 2) put(g, Math.round(sx + Math.cos(aimA) * q), Math.round(sy + Math.sin(aimA) * q), MT[4]);
        glow(g, g.input.x * n, g.input.y * n, 3.5, MT[4], 2, 0.7, true);
      }
      for (let q = chimes.length - 1; q >= 0; q--) {
        const ch = chimes[q]; ch.age += dt;
        if (ch.age > 1.2) { chimes.splice(q, 1); continue; }
        ring(g, ch.x, ch.y, 1.5 + ch.age * 10, MT[4], 1 - ch.age / 1.2);
        glow(g, sx, sy, 10, MT[3], 3, (1 - ch.age / 1.2) * 0.45, true);
      }
    };
  }

  add({
    name: 'Satellite', countTraits: ["Craft","Planet","Finish","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to fire a scanning ping and thruster puff; hold and drag to steer the dish and sweep a live tracking beam.',
    recipe: 'A miniature spacecraft—relay, space telescope, modular station, or deep probe—orbiting above night cities, a ringed gas giant, polar auroras, red dunes, or ocean cyclones. Tap anywhere to send a targeted ping; hold and drag to steer the tracking beam.',
    make(R, U, g) {
      const leg = legOf(g, 'Satellite', ['Cryo-Stasis Core', 'Hard-Light Array', 'Celestial Astrolabe']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeSatelliteLeg(leg, U, g);

      const { n, d } = g, s = n / 50, seed = R.int(1, 99999);
      const craftK  = wchoose(R, g, 'Relay',        [['Relay', 30], ['Telescope', 26], ['Station', 24], ['Deep Probe', 20]]);
      const planetK = wchoose(R, g, 'Night Cities', [['Night Cities', 28], ['Ringed Giant', 22], ['Aurora Pole', 20], ['Red Dunes', 18], ['Ocean Storms', 12]]);
      const foilK   = wchoose(R, g, 'Gold',         [['Gold', 34], ['Silver', 26], ['Copper', 22], ['Ceramic', 18]]);
      const panelK  = wchoose(R, g, 'Blue',         [['Blue', 38], ['Violet', 24], ['Teal', 22], ['Amber', 16]]);
      const orbitK  = wchoose(R, g, 'Sunrise Right',[['Sunrise Right', 28], ['Sunrise Left', 24], ['Tilted Limb', 20], ['High Moon', 16], ['Eclipse', 12]]);
      const rf = rareOf(g, 'Satellite', 'Golden Record', 'Spacewalker');
      const E = extraOf(g, 'Satellite');
      const backK = g.home ? 'Deep Field' : wpick(E, [['Deep Field', 22], ['Distant Nebula', 22], ['Twin Moons', 20], ['Comet Tail', 18], ['Star Cluster', 18]]);
      const sigK = g.home ? 'Steady' : wpick(E, [['Steady', 22], ['Laser Link', 22], ['Telemetry Arc', 20], ['Orbit Track', 18], ['Docking Beacon', 18]]);
      T(g, 'Craft', craftK); T(g, 'Planet', planetK); T(g, 'Finish', foilK); T(g, 'Orbit', orbitK);
      T(g, 'Backdrop', backK); T(g, 'Signal', sigK); T(g, 'Rare Find', rf.label);

      const FO = pal(SAT_FOILS[foilK]), PA = pal(SAT_PANELS[panelK]);
      const SKY = pal(['#020310', '#050719', '#0a0c24', '#12143a']), MET = pal(['#1a1c2a', '#4a4e62', '#868ca2', '#c4c8d6']);
      const CITY = pal(['#a8582a', '#f0a040', '#ffe08a']), INK = hx('#03040e');
      // planet-specific ramps
      const PL_RAMP = {
        'Night Cities': { base: pal(['#060b22', '#0b1430', '#121c3e', '#1c2650']), air: pal(['#0e2250', '#1e3c80', '#3a64b0']), dusk: pal(['#3a1a3a', '#8a3a44', '#e0784a', '#ffc070', '#fff4d0']) },
        'Ringed Giant': { base: pal(['#2c1c16', '#5c3c28', '#966a44', '#cca06e']), air: pal(['#3c2824', '#744c3c', '#b8825a']), dusk: pal(['#442422', '#944a38', '#dc844c', '#ffc274', '#fff4d0']) },
        'Aurora Pole':  { base: pal(['#081426', '#122640', '#244668', '#78a8c8']), air: pal(['#0c2a3a', '#1c5c6a', '#389ca0']), dusk: pal(['#142a48', '#266678', '#38b4a4', '#7ae8d4', '#dffcf6']) },
        'Red Dunes':    { base: pal(['#2a100c', '#582218', '#8c3c24', '#bc623e']), air: pal(['#3c1816', '#783226', '#be5e3c']), dusk: pal(['#481a24', '#943c34', '#dc7448', '#ffb676', '#fff0cc']) },
        'Ocean Storms': { base: pal(['#061430', '#0c2858', '#1a4a8c', '#c8dcf4']), air: pal(['#0c3058', '#1c629c', '#48a4d4']), dusk: pal(['#1c244c', '#3c5494', '#789ed8', '#bce0ff', '#f2faff']) },
      }[planetK];
      const NIGHT = PL_RAMP.base, AIR = PL_RAMP.air, DUSK = PL_RAMP.dusk;

      const side = orbitK === 'Sunrise Left' ? -1 : orbitK === 'Eclipse' ? 0 : orbitK === 'Tilted Limb' ? (R.bool() ? 1 : -1) : 1;
      const litSide = side || 1;
      const Rp = (orbitK === 'High Moon' ? 38 : g.home ? 50 : R.range(43, 55)) * s;
      const pcx = n / 2 + (orbitK === 'Tilted Limb' ? -litSide * 15 : g.home ? -4 : R.range(-8, 8)) * s;
      const hor = (orbitK === 'High Moon' ? 37 : g.home ? 35 : R.range(33, 37)) * s, pcy = hor + Rp;
      const sx0 = n / 2 + (orbitK === 'Tilted Limb' ? litSide * 3 : g.home ? -1 : R.range(-5, 5)) * s;
      const sy0 = (g.home ? 16 : R.range(14, 18)) * s;

      const sunX = orbitK === 'Eclipse' ? clamp(pcx, 12, n - 12) : clamp(n / 2 + litSide * (g.home ? 17 : R.range(13, 19)) * s, 4, n - 5);
      const sunDy = sunX - pcx;
      const sunLimbY = pcy - Math.sqrt(Math.max(0, Rp * Rp - sunDy * sunDy));

      // fast 128x48 surface texture (3x faster make() than 192x64)
      const W = 128, H = 48, tex = new Uint8Array(W * H), nz = U.noise(R), o1 = R.range(0, 40), o2 = R.range(0, 40);
      for (let j = 0; j < H; j++) {
        const lat = ((j + 0.5) / H - 0.5) * Math.PI, cl = Math.cos(lat), sx = Math.sin(lat);
        for (let i = 0; i < W; i++) {
          const lon = (i + 0.5) / W * TAU;
          if (planetK === 'Ringed Giant') {
            // horizontal cloud belts aligned along the planetary curvature (lon runs across screen-y)
            const band = Math.sin(lon * 6 + o1) * 0.6 + Math.cos(lon * 13 + sx * 1.4 + o2) * 0.25 + nz.n2(lon * 3 + o1, sx * 2.2) * 0.25;
            tex[j * W + i] = band > 0.42 ? 3 : band > 0.02 ? 2 : band > -0.38 ? 1 : 0;
            continue;
          }
          const px = sx * 1.6, py = cl * Math.sin(lon) * 1.6, pz = cl * Math.cos(lon) * 1.6;
          const v = nz.n3(px + o1, py, pz) * 0.7 + nz.n3(px * 2.2, py * 2.2 + o2, pz * 2.2) * 0.3;
          let k = v > 0.04 ? 1 : 0;
          if (planetK === 'Night Cities') {
            if (k && v < 0.14 && K.hash(i, j, seed) < 0.65) k = K.hash(i, j, seed + 1) < 0.24 ? 4 : 2;
            else if (v > 0.36) k = 3;
          } else if (planetK === 'Aurora Pole') {
            k = Math.abs(lat) > 0.6 || v > 0.22 ? 3 : v > -0.05 ? 2 : 1;
          } else if (planetK === 'Red Dunes') {
            k = v > 0.26 ? 3 : v > -0.02 ? 2 : 1;
            if (k === 2 && K.hash(i, j, seed + 4) < 0.06) k = 4; // tiny glowing outpost
          } else { // Ocean Storms
            const sw = Math.sin(lon * 3 + lat * 7 + o1) * Math.cos(lat * 5 - o2);
            k = (v + sw * 0.35) > 0.42 ? 3 : v > 0.05 ? 2 : 1;
          }
          tex[j * W + i] = k;
        }
      }

      // precompute planet pixel map & ring mask (for Ringed Giant)
      const pl = new Int16Array(n * n).fill(-1), plon = new Float32Array(n * n), air = new Float32Array(n * n), sky = new Uint8Array(n * n);
      const rim = new Float32Array(n * n), warmAt = new Float32Array(n * n), ringM = new Uint8Array(n * n);
      const ringTilt = litSide * 0.28;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x, dx = x + 0.5 - pcx, dy = y + 0.5 - pcy, r = Math.hypot(dx, dy), e2 = (r / Rp) ** 2;
        rim[i] = Rp - r;
        warmAt[i] = clamp(1 - Math.hypot(x + 0.5 - sunX, (y + 0.5 - sunLimbY) * 1.5) / ((orbitK === 'Eclipse' ? 24 : 20) * s), 0, 1);
        if (e2 < 1) {
          const nx = dx / Rp, ny = dy / Rp, nzz = Math.sqrt(1 - e2);
          pl[i] = clamp(Math.floor((Math.asin(clamp(nx, -1, 1)) / Math.PI + 0.5) * H), 0, H - 1);
          plon[i] = Math.atan2(ny, nzz) / TAU * W;
          air[i] = r / Rp > 1 - 1.3 * s / Rp ? 1 : 0;
        } else {
          sky[i] = 1;
          const out = r - Rp;
          if (out < 3.2 * s) air[i] = 1 + out;
        }
        // dramatic sweeping planetary rings curving above & across the Ringed Giant!
        if (planetK === 'Ringed Giant') {
          const rcx = pcx, rcy = hor + 10 * s;
          const rx = (x + 0.5 - rcx) * Math.cos(ringTilt) - (y + 0.5 - rcy) * Math.sin(ringTilt);
          const ry = (x + 0.5 - rcx) * Math.sin(ringTilt) + (y + 0.5 - rcy) * Math.cos(ringTilt);
          const re = Math.hypot(rx / (Rp * 1.32), ry / (Rp * 0.26));
          if (re > 0.72 && re < 1.15 && (ry > -1 || sky[i])) {
            ringM[i] = re < 0.85 ? 1 : re < 0.92 ? 0 : re < 1.05 ? 2 : 1;
          }
        }
      }

      // sky background + stars + optional crescent moon
      const stars = Array.from({ length: 42 }, (_, k) => ({ x: K.hash(k, 1, seed) * n | 0, y: K.hash(k, 2, seed) * n * 0.82 | 0 }));
      const bg = new Uint32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (!sky[i]) continue;
        const up = Math.hypot(x + 0.5 - pcx, y + 0.5 - pcy) - Rp;
        bg[i] = SKY[up < 6 * s ? 3 : up < 13 * s ? 2 : up < 24 * s ? 1 : 0];
      }
      for (const st of stars) { const i = st.y * n + st.x; if (st.x >= 0 && st.x < n && sky[i] && !air[i]) bg[i] = -1 >>> 0; }
      if (orbitK === 'High Moon') {
        const mx = litSide > 0 ? 9 : n - 10, my = 9;
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const r1 = Math.hypot(dx, dy), r2 = Math.hypot(dx + litSide * 1.9, dy - 0.5);
          if (r1 <= 3.6 && r2 >= 2.8) bg[(my + dy) * n + (mx + dx)] = r1 < 2.6 ? hx('#f0ece2') : hx('#b4b8cc');
          else if (r1 <= 3.6) bg[(my + dy) * n + (mx + dx)] = SKY[2];
        }
      }

      const spin = g.home ? (R(), 0.2) : R.range(0, TAU), spinRate = TAU / (g.home ? 26 : R.range(20, 32)), dishPh = R.range(0, TAU), roll = R.range(0, 9);
      const rings = [], flashes = [], puffs = [], starLocks = [];
      let lastAuto = -1, tapCnt = 0;
      const sat = K.layer(n);
      const ringCol1 = hx('#c89c68'), ringCol2 = hx('#f0cfa0');
      const STAR_HI = hx('#c8d0f0'), STAR_LO = hx('#5a6090');
      const kPal = [NIGHT[0], NIGHT[1], planetK === 'Night Cities' ? CITY[0] : NIGHT[2], NIGHT[3], CITY[1]];
      const isOcean = planetK === 'Ocean Storms';

      // Pre-bake static sky atmosphere, rings, static planet limb pixels, and compact dynamic lists
      const starIdxA = [], starPhA = [], starRingA = [];
      const plIdxA = [], plJWA = [], plLonA = [], plMixA = [], plRingA = [];
      for (let i = 0; i < n * n; i++) {
        if (sky[i]) {
          let c = bg[i];
          if (c === (-1 >>> 0)) {
            const x = i % n, y = i / n | 0;
            starIdxA.push(i); starPhA.push(x * 0.7 + y); starRingA.push(ringM[i]);
            bg[i] = STAR_LO;
            continue;
          }
          if (air[i]) {
            const warm = warmAt[i], out = air[i] - 1;
            if (out < 1.1 * s) c = warm > 0.7 ? DUSK[4] : warm > 0.45 ? DUSK[3] : warm > 0.2 ? DUSK[2] : AIR[2];
            else if (out < 2.2 * s) c = warm > 0.55 ? DUSK[2] : warm > 0.25 ? DUSK[1] : AIR[0];
            else if (warm > 0.5) c = mix(c, DUSK[1], 0.5);
          }
          if (ringM[i]) c = mix(c, ringM[i] === 2 ? ringCol2 : ringCol1, 0.78);
          bg[i] = c;
          continue;
        }
        const dep = rim[i], w = warmAt[i];
        let staticC = 0, mixMode = 0;
        if (dep < 1.1 * s) {
          staticC = w > 0.62 ? DUSK[3] : w > 0.36 ? DUSK[2] : w > 0.14 ? DUSK[1] : AIR[1];
        } else if (dep < 2.2 * s) {
          if (w > 0.5) staticC = DUSK[1];
          else if (w > 0.25) mixMode = 1;
        } else if (w > 0.7 && dep < 4 * s) {
          mixMode = 2;
        }
        if (staticC) {
          if (ringM[i]) staticC = mix(staticC, ringM[i] === 2 ? ringCol2 : ringCol1, 0.72);
          bg[i] = staticC;
        } else {
          plIdxA.push(i); plJWA.push(pl[i] * W); plLonA.push(plon[i]); plMixA.push(mixMode); plRingA.push(ringM[i]);
        }
      }
      const starIdx = new Uint16Array(starIdxA), starPh = new Float32Array(starPhA), starRing = new Uint8Array(starRingA);
      const plIdx = new Uint16Array(plIdxA), plJW = new Int32Array(plJWA), plLon = new Float32Array(plLonA), plMix = new Uint8Array(plMixA), plRing = new Uint8Array(plRingA);
      const FLARE_COL = planetK === 'Aurora Pole' ? hx('#7ce8e0') : hx('#ffb060');
      const AU1 = hx('#32c8a8'), AU2 = hx('#74ecd8'), AU3 = hx('#8468e8');
      const BEAC_GL = hx('#ff6a5a'), BEAC_HI = hx('#ffe0d8'), BEAC_LO = hx('#b02a2a');
      const TRACK_L = hx('#90e0ff'), TRACK_R = hx('#c0f0ff'), TRACK_G = hx('#68c8ff');
      const PING_1 = hx('#7ab0f0'), PING_2 = hx('#2a4a90'), PING_3 = hx('#8ac8ff'), FLASH_C = hx('#a8e0ff'), LOCK_C = hx('#bfeaff'), PUFF_C = hx('#d8f0ff');

      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        // ---- sky, planet, air, rings
        d.set(bg);
        const t12 = t * 1.2;
        for (let k = 0; k < starIdx.length; k++) {
          let c = Math.sin(t12 + starPh[k]) > 0.3 ? STAR_HI : STAR_LO;
          const rm = starRing[k];
          if (rm) c = mix(c, rm === 2 ? ringCol2 : ringCol1, 0.78);
          d[starIdx[k]] = c;
        }
        const lonOff = t * 0.9 + spin * 20, t9 = t * 9;
        for (let m = 0; m < plIdx.length; m++) {
          const i = plIdx[m];
          const li = (((plLon[m] + lonOff) % W) + W) % W | 0;
          const k = tex[plJW[m] + li];
          let c = kPal[k];
          if (isOcean && k === 3 && Math.sin(t9 + (i % 17)) > 0.94) c = WHITE;
          const mm = plMix[m];
          if (mm === 1) c = mix(c, DUSK[0], 0.7);
          else if (mm === 2) c = mix(c, DUSK[0], 0.6);
          const rm = plRing[m];
          if (rm) c = mix(c, rm === 2 ? ringCol2 : ringCol1, 0.72);
          d[i] = c;
        }

        // ---- shimmering polar aurora ribbons on Aurora Pole
        if (planetK === 'Aurora Pole') {
          for (let x = 2; x < n - 2; x++) {
            const dy = x + 0.5 - pcx, limb = pcy - Math.sqrt(Math.max(0, Rp * Rp - dy * dy));
            const h = 3.5 + 2.5 * Math.sin(x * 0.22 + t * 1.4) + 1.5 * Math.cos(x * 0.45 - t * 2.1);
            for (let q = 0; q < h; q++) {
              const y = Math.round(limb - 1 - q);
              if (y < 0 || y >= n || !sky[y * n + x]) continue;
              const col = q < 1.5 ? AU2 : q < 3.5 ? AU1 : AU3;
              d[y * n + x] = addC(d[y * n + x], col, 0.55 * (1 - q / (h + 1)));
            }
          }
        }

        // ---- sunrise / eclipse diamond-ring flare
        const rise = 0.6 + 0.6 * Math.sin(t * TAU / 47);
        glow(g, sunX, sunLimbY - rise, (orbitK === 'Eclipse' ? 12 : 9) * s, FLARE_COL, 4, orbitK === 'Eclipse' ? 0.45 : 0.34, true, sky);
        for (let q = -10; q <= 10; q++) {
          const fx = Math.round(sunX + q * s * (0.9 + rise * 0.1));
          const yy = Math.round(pcy - Math.sqrt(Math.max(0, Rp * Rp - (fx + 0.5 - pcx) ** 2)) - 1);
          if (fx < 0 || fx >= n || yy < 0 || yy >= n) continue;
          d[yy * n + fx] = mix(d[yy * n + fx], DUSK[4], 1 - Math.abs(q) / 11);
        }
        K.ell(g, sunX, sunLimbY - rise + 0.3, 1.7 * s, 1.4 * s, (x, y) => sky[y * n + x] ? WHITE : 0);

        // ---- spacecraft (4 distinct silhouettes!)
        const bob = Math.round(Math.sin(t * 0.45 + roll) * 0.8), sx = Math.round(sx0), sy = Math.round(sy0) + bob;
        const ps = 0.75 * Math.sin(t * TAU / 19 + spin), ph = Math.round(Math.cos(ps) * 3.5);
        const glint = Math.abs(ps - 0.3 * litSide) < 0.12;
        let tipX = sx + 0.5, tipY = sy + 9, da = 0.55 * Math.sin(t * TAU / 17 + dishPh);
        if (g.input.down && g.input.inside) da = clamp(Math.atan2(g.input.x * n - sx, g.input.y * n - sy), -1.35, 1.35);

        if (craftK === 'Relay') {
          const bw = 4, bt = sy - 5, bb = sy + 4;
          for (const dir of [-1, 1]) {
            const ax = sx + dir * (bw + 1);
            for (let q = 0; q < 3; q++) put(sat, ax + dir * q, sy, MET[2]);
            const p0 = ax + dir * 3;
            for (let c = 0; c < 13; c++) for (let r = -ph; r <= ph; r++) {
              const x = p0 + dir * c, y = sy + r, edge = c === 0 || c === 12 || r === -ph || r === ph, grid = c % 4 === 0 || (ph >= 3 && r === 0);
              let col = (edge || grid) ? (dir === litSide && r === -ph ? FO[3] : MET[1]) : (r < 0 || ph === 0 ? (glint ? PA[4] : PA[3]) : PA[2]);
              if (!edge && !grid && ((c + r * 2 + Math.floor(t * 3)) % 23 === 0) && ph >= 2) col = PA[4];
              put(sat, x, y, col);
            }
          }
          const yaw = t * spinRate + spin, fq = Math.floor(yaw / (Math.PI / 2)), fr = yaw / (Math.PI / 2) - fq, seam = Math.round(fr * (2 * bw + 1));
          for (let y = bt; y <= bb; y++) for (let x = sx - bw; x <= sx + bw; x++) {
            const lx = x - sx, ly = y - bt, col = lx + bw, face = col < seam ? fq + 1 : fq, foil = (face & 3) !== 3;
            const fx = col - seam, lit = (col < seam ? 1 : -1) * litSide * -1;
            let c;
            if (foil) {
              const hsh = K.hash((fx + 40 + face * 7) >> 1, (ly + (fx & 1)) >> 1, seed + 3);
              c = FO[clamp(2 + (hsh < 0.3 ? 1 : hsh > 0.84 ? -1 : 0) + (lit > 0 ? 1 : 0) - (ly === 9 ? 1 : 0) + (ly === 0 ? 1 : 0), 0, 4)];
            } else c = (ly & 1) ? MET[lit > 0 ? 3 : 2] : MET[lit > 0 ? 2 : 1];
            if (col === seam && seam > 0) c = foil ? FO[4] : MET[3];
            put(sat, x, y, c);
          }
          rect(sat, sx - 2, bt - 2, 5, 2, MET[3]); put(sat, sx + 2 * litSide, bt - 2, WHITE);
          for (let q = 3; q <= 6; q++) put(sat, sx + 1, bt - q, MET[2]);
          const ca = Math.cos(da), sa = Math.sin(da), hubX = sx + 0.5, hubY = bb + 3.5;
          put(sat, sx, bb + 1, MET[2]); put(sat, sx, bb + 2, MET[2]);
          for (let y = Math.floor(hubY - 6); y <= hubY + 6; y++) for (let x = Math.floor(hubX - 6); x <= hubX + 6; x++) {
            const dx = x + 0.5 - hubX, dy = y + 0.5 - hubY, u = dx * ca - dy * sa, v = dx * sa + dy * ca;
            if (Math.abs(u) > 5.0) continue;
            const sh = 0.13 * u * u;
            if (v >= sh - 0.5 && v <= sh + 0.8) put(sat, x, y, u * litSide > 1 ? MET[3] : u * litSide > -2 ? MET[2] : MET[1]);
            else if (v > sh + 0.8 && v <= 3.3) put(sat, x, y, u * litSide > 0 ? WHITE : MET[3]);
          }
          tipX = hubX + sa * 5.0; tipY = hubY + ca * 5.0;
          for (let q = 1; q <= 5; q++) put(sat, Math.floor(hubX + sa * q), Math.floor(hubY + ca * q), MET[1]);
        } else if (craftK === 'Telescope') {
          // cylindrical space telescope with open baffle & vertical solar wings
          for (const dy of [-1, 1]) {
            for (let q = 4; q <= 10; q++) for (let dx = -2; dx <= 2; dx++) {
              const edge = q === 4 || q === 10 || Math.abs(dx) === 2;
              put(sat, sx + 2 + dx, sy + dy * q, edge ? MET[1] : (dx === 0 ? MET[2] : dy < 0 ? PA[3] : PA[2]));
            }
          }
          for (let x = sx - 8; x <= sx + 7; x++) for (let y = sy - 3; y <= sy + 3; y++) {
            const aft = x > sx + 1, rim = Math.abs(y - sy) === 3;
            let col = aft ? FO[y < sy ? 3 : y === sy ? 2 : 1] : MET[y < sy - 1 ? 3 : y < sy + 2 ? 2 : 1];
            if (rim && y < sy) col = aft ? FO[4] : WHITE;
            if (x === sx - 8) col = Math.abs(y - sy) <= 1 ? SKY[1] : MET[3]; // dark open lens aperture
            put(sat, x, y, col);
          }
          // open hinged aperture door on front
          for (let q = 1; q <= 4; q++) { put(sat, sx - 8 - q, sy - 3 - q, MET[3]); put(sat, sx - 7 - q, sy - 3 - q, FO[3]); }
          tipX = sx - 8; tipY = sy;
        } else if (craftK === 'Station') {
          // modular orbital station with warm glowing cupola window & 4 solar paddles
          for (let x = sx - 15; x <= sx + 15; x++) { put(sat, x, sy, MET[2]); put(sat, x, sy - 1, MET[3]); }
          for (const px of [-13, -9, 9, 13]) for (const dy of [-1, 1]) {
            for (let q = 2; q <= 7; q++) for (let dx = -1; dx <= 1; dx++) {
              put(sat, sx + px + dx, sy + dy * q, dx === 0 ? MET[1] : q === 2 || q === 7 ? FO[3] : dy < 0 ? PA[3] : PA[2]);
            }
          }
          // central pressurized habitat module + cupola
          rect(sat, sx - 5, sy - 3, 11, 7, MET[3]);
          rect(sat, sx - 4, sy - 2, 9, 5, FO[2]);
          for (let x = sx - 4; x <= sx + 4; x++) put(sat, x, sy - 3, WHITE);
          // warm lit cupola windows
          put(sat, sx - 2, sy, CITY[2]); put(sat, sx, sy, CITY[2]); put(sat, sx + 2, sy, CITY[1]);
          rect(sat, sx - 2, sy + 4, 5, 2, MET[2]);
          tipX = sx; tipY = sy + 6;
        } else { // Deep Probe
          // wide 3D high-gain top dish + octagonal gold foil bus + long boom + RTG fins
          for (let dx = -8; dx <= 8; dx++) {
            const dy = Math.round(dx * dx * 0.085);
            put(sat, sx + dx, sy - 9 + dy, dx * litSide > 0 ? WHITE : MET[3]);
            put(sat, sx + dx, sy - 8 + dy, dx * litSide > 0 ? MET[3] : MET[2]);
            if (Math.abs(dx) < 7) put(sat, sx + dx, sy - 7 + dy, dx * litSide > 0 ? MET[2] : MET[1]);
          }
          for (let q = 0; q <= 4; q++) put(sat, sx, sy - 12 + q, MET[3]);
          put(sat, sx, sy - 12, FO[4]);
          // compact octagonal gold bus
          for (let y = sy - 1; y <= sy + 4; y++) for (let x = sx - 4; x <= sx + 4; x++) {
            if ((y === sy - 1 || y === sy + 4) && Math.abs(x - sx) === 4) continue;
            put(sat, x, y, FO[(x - sx) * litSide > 1 ? 4 : (x - sx) * litSide > -1 ? 3 : 1]);
          }
          // magnetometer boom + warm glowing RTG fins
          for (let q = 1; q <= 12; q++) put(sat, sx + litSide * (4 + q), sy + 1 - Math.round(q * 0.25), MET[2]);
          put(sat, sx + litSide * 16, sy - 2, FO[4]);
          for (let q = 1; q <= 7; q++) { put(sat, sx - litSide * (4 + q), sy + 2, PA[2]); put(sat, sx - litSide * (4 + q), sy + 1, FO[3]); }
          tipX = sx; tipY = sy + 5;
        }
        K.commit(g, sat, INK);

        // blinking dish/status beacon
        const bl = (t * 0.8 + 0.3) % 1;
        if (bl < 0.16) { glow(g, tipX, tipY, 3.2 * s, hx('#ff6a5a'), 2, 0.55, true); put(g, Math.floor(tipX), Math.floor(tipY), hx('#ffe0d8')); }
        else put(g, Math.floor(tipX), Math.floor(tipY), hx('#b02a2a'));

        // ---- targeted pings & attitude thruster puffs
        const pingTo = (tx, ty) => {
          const ang = tx !== undefined ? Math.atan2(tx - tipX, ty - tipY) : da;
          let hd = 1;
          while (hd < 65) {
            const x = Math.floor(tipX + Math.sin(ang) * hd), y = Math.floor(tipY + Math.cos(ang) * hd);
            if (x < 0 || x >= n || y < 0 || y >= n || !sky[y * n + x]) break;
            hd++;
          }
          rings.push({ x: tipX, y: tipY, a: ang, age: 0, hd: Math.min(hd, tx !== undefined ? Math.hypot(tx - tipX, ty - tipY) : hd), hit: false, spaceHit: tx !== undefined && sky[clamp(Math.floor(ty), 0, n - 1) * n + clamp(Math.floor(tx), 0, n - 1)] === 1, tx, ty });
          // tiny cold-gas attitude thruster puff on opposite side of craft!
          puffs.push({ x: sx - Math.sin(ang) * 5, y: sy - Math.cos(ang) * 4, vx: -Math.sin(ang) * 8, vy: -Math.cos(ang) * 8, age: 0 });
        };
        const auto = Math.floor(t / 6.5);
        if (auto !== lastAuto) { if (lastAuto >= 0 || g.home) pingTo(); lastAuto = auto; }
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = tp.x * n, ty = tp.y * n;
          pingTo(tx, ty);
          starLocks.push({ x: tx, y: ty, age: 0 });
        }

        // live drag tracking beam!
        if (g.input.down && g.input.inside) {
          const gx = g.input.x * n, gy = g.input.y * n, dist = Math.hypot(gx - tipX, gy - tipY), steps = Math.max(6, Math.ceil(dist * 0.9));
          for (let k = 1; k <= steps; k++) {
            if (((k - Math.floor(t * 14)) & 3) === 0) continue;
            const px = Math.round(tipX + (gx - tipX) * k / steps), py = Math.round(tipY + (gy - tipY) * k / steps);
            if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = mix(d[py * n + px], hx('#90e0ff'), 0.78);
          }
          ring(g, gx, gy, 2.8 + Math.sin(t * 10) * 0.4, hx('#c0f0ff'), 0.85);
          glow(g, gx, gy, 3.2, hx('#68c8ff'), 2, 0.45, true);
        }

        for (let q = rings.length - 1; q >= 0; q--) {
          const rg = rings[q]; rg.age += dt;
          const rad = 1.5 * s + rg.age * 11 * s, fade = clamp(1 - rad / (rg.hd + 4) * 0.55, 0, 1);
          if (rad > rg.hd + 2.5 * s) { rings.splice(q, 1); continue; }
          const ax = Math.sin(rg.a), ay = Math.cos(rg.a), steps = Math.ceil(rad * 1.3);
          for (let k = -steps; k <= steps; k++) {
            const th = k / steps * 0.7, c = Math.cos(th), sn = Math.sin(th), vx = ax * c - ay * sn, vy = ax * sn + ay * c;
            for (const [rr2, col] of [[rad, mix(hx('#7ab0f0'), WHITE, fade)], [rad - 1, mix(hx('#2a4a90'), hx('#8ac8ff'), fade)]]) {
              const x = Math.floor(rg.x + vx * rr2), y = Math.floor(rg.y + vy * rr2);
              if (x < 0 || y < 0 || x >= n || y >= n) continue;
              d[y * n + x] = mix(d[y * n + x], col, 0.45 + 0.55 * fade);
            }
          }
          if (!rg.hit && rad >= rg.hd) {
            rg.hit = true;
            flashes.push({ x: rg.x + ax * rg.hd, y: clamp(rg.y + ay * rg.hd, 1, n - 2), age: 0, space: rg.spaceHit });
          }
        }
        for (let q = flashes.length - 1; q >= 0; q--) {
          const f = flashes[q]; f.age += dt;
          if (f.age > 1.3) { flashes.splice(q, 1); continue; }
          const rx = (1 + f.age * 6) * s, ry = f.space ? rx : rx * 0.36, steps = Math.ceil(rx * 4);
          for (let k = 0; k < steps; k++) {
            const th = k / steps * TAU, x = Math.floor(f.x + Math.cos(th) * rx), y = Math.floor(f.y + Math.sin(th) * ry);
            if (x < 0 || y < 0 || x >= n || y >= n) continue;
            d[y * n + x] = mix(d[y * n + x], hx('#a8e0ff'), 1 - f.age / 1.3);
          }
          if (f.age < 0.45) { put(g, Math.floor(f.x), Math.floor(f.y), WHITE); }
        }
        for (let q = starLocks.length - 1; q >= 0; q--) {
          const sl = starLocks[q]; sl.age += dt;
          if (sl.age > 0.75) { starLocks.splice(q, 1); continue; }
          ring(g, sl.x, sl.y, 1.8 + sl.age * 5, hx('#bfeaff'), 1 - sl.age / 0.75);
        }
        for (let q = puffs.length - 1; q >= 0; q--) {
          const pf = puffs[q]; pf.age += dt; pf.x += pf.vx * dt; pf.y += pf.vy * dt;
          if (pf.age > 0.55) { puffs.splice(q, 1); continue; }
          glow(g, pf.x, pf.y, 1.8 + pf.age * 1.6, hx('#d8f0ff'), 2, (1 - pf.age / 0.55) * 0.75, true);
        }

        // Extra diversity: Cosmic Backdrop feature in deep space sky
        if (backK === 'Distant Nebula') {
          const nx0 = litSide > 0 ? 10 : n - 11, ny0 = 7;
          glow(g, nx0, ny0, 7, hx('#8848c8'), 3, 0.32, true, sky);
          glow(g, nx0 + 3, ny0 + 2, 5, hx('#3a90c8'), 2, 0.28, true, sky);
        } else if (backK === 'Twin Moons') {
          const mx1 = litSide > 0 ? 8 : n - 9, my1 = 6;
          if (sky[my1 * n + mx1]) { K.ell(g, mx1, my1, 2.2, 2.2, (x, y, nx, ny) => sky[y * n + x] ? (nx * litSide > 0 ? hx('#e6e8f2') : hx('#6c7490')) : 0); }
          const mx2 = mx1 + (litSide > 0 ? 6 : -6), my2 = 10;
          if (sky[my2 * n + mx2]) { K.ell(g, mx2, my2, 1.3, 1.3, (x, y, nx, ny) => sky[y * n + x] ? hx('#c8d4e8') : 0); }
        } else if (backK === 'Comet Tail') {
          const cx0 = clamp(Math.round(((litSide > 0 ? 6 : n - 7) + Math.sin(t * 0.3) * 3)), 4, n - 5), cy0 = 6;
          for (let q = 0; q < 7; q++) {
            const tx0 = cx0 - litSide * q, ty0 = cy0 - (q >> 1);
            if (tx0 >= 0 && tx0 < n && ty0 >= 0 && sky[ty0 * n + tx0]) put(g, tx0, ty0, q === 0 ? WHITE : q < 3 ? hx('#a8e4ff') : hx('#4888c8'));
          }
        } else if (backK === 'Star Cluster') {
          const cx0 = litSide > 0 ? 9 : n - 10, cy0 = 7;
          for (let q = 0; q < 6; q++) {
            const sx2 = cx0 + ((q * 3) % 7) - 3, sy2 = cy0 + ((q * 5) % 5) - 2;
            if (sx2 >= 0 && sx2 < n && sy2 >= 0 && sky[sy2 * n + sx2]) put(g, sx2, sy2, Math.sin(t * 4 + q) > 0 ? WHITE : hx('#9cc8ff'));
          }
        }

        // Extra diversity: Orbital Signal accent
        if (sigK === 'Laser Link') {
          const lx1 = clamp(Math.round(sx + litSide * 10), 4, n - 5), ly1 = Math.min(n - 3, Math.round(hor + 3));
          for (let q = 0; q < 14; q++) {
            const u = q / 14;
            if (((q + Math.floor(t * 10)) & 3) !== 0) put(g, Math.round(tipX + (lx1 - tipX) * u), Math.round(tipY + (ly1 - tipY) * u), hx('#64e0ff'));
          }
        } else if (sigK === 'Telemetry Arc') {
          const phA = (t * 0.9) % 1;
          ring(g, sx, sy, 6 + phA * 10, hx('#7cc8ff'), (1 - phA) * 0.65, sky);
        } else if (sigK === 'Orbit Track') {
          for (let x = 2; x < n - 2; x += 3) {
            const oy = Math.round(sy0 + Math.sin((x - sx0) * 0.08) * 3.5);
            if (oy >= 1 && oy < n && sky[oy * n + x]) d[oy * n + x] = mix(d[oy * n + x], hx('#6ca8e8'), 0.45);
          }
        } else if (sigK === 'Docking Beacon') {
          const on = Math.sin(t * 6.5) > 0;
          put(g, sx - 2, sy - 6, on ? hx('#ff6858') : hx('#6a1e20'));
          put(g, sx + 2, sy - 6, on ? hx('#6ce8ff') : hx('#1e4a66'));
        }

        // Rare Find (Standard prints only): Tier 1 Golden Record / Tier 2 Spacewalker
        if (rf.tier === 1) {
          // Voyager-style engraved Golden Record floating & glinting beside the spacecraft!
          const gx0 = clamp(Math.round(sx + (litSide > 0 ? -15 : 15)), 6, n - 7);
          const gy0 = clamp(Math.round(sy - 4 + Math.sin(t * 1.4) * 1.5), 6, Math.round(hor) - 6);
          const ga = t * 2.1, gc = Math.cos(ga), gs = Math.sin(ga);
          for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
            const r2 = ox * ox + oy * oy; if (r2 > 11) continue;
            let c;
            if (r2 <= 1) c = hx('#7a4e10');
            else if (Math.abs(ox * gc + oy * gs) < 1.1) c = hx('#fffbe0');
            else c = ((ox + oy) & 1) ? hx('#f2c444') : hx('#c89022');
            put(g, gx0 + ox, gy0 + oy, c);
          }
          if (Math.sin(t * 4) > 0.25) { put(g, gx0 - 3, gy0 - 3, WHITE); put(g, gx0 + 3, gy0 + 2, hx('#ffe680')); }
        } else if (rf.tier === 2) {
          // Tiny white-suited Spacewalker with gold reflective visor tethered beside the satellite, gently waving!
          const ax = clamp(Math.round(sx + (litSide > 0 ? -15 : 15) + Math.sin(t * 0.9) * 2), 6, n - 7);
          const ay = clamp(Math.round(sy + 1 + Math.cos(t * 1.2) * 2.2), 7, Math.round(hor) - 6);
          const dir = litSide > 0 ? 1 : -1;
          // Curving white tether back to satellite hull
          for (let q = 1; q <= 5; q++) {
            const u = q / 6;
            const tx0 = Math.round(ax + (sx - ax) * u), ty0 = Math.round(ay + (sy - ay) * u + Math.sin(u * Math.PI) * 2.5);
            put(g, tx0, ty0, hx('#8ca0bc'));
          }
          // Backpack, suit torso, legs & waving arm
          put(g, ax - dir * 2, ay, hx('#a8b4c8')); put(g, ax - dir * 2, ay + 1, hx('#8490a6'));
          rect(g, ax - 1, ay, 3, 3, hx('#e8eef8'));
          put(g, ax - 1, ay + 3, hx('#c4cedc')); put(g, ax + 1, ay + 3, hx('#c4cedc'));
          const wave = Math.sin(t * 4.5) > 0 ? -1 : 0;
          put(g, ax + dir * 2, ay + wave, hx('#f4f8ff'));
          // Helmet with gleaming gold visor
          rect(g, ax - 1, ay - 2, 3, 2, WHITE);
          put(g, ax + dir, ay - 2, hx('#ffc432')); put(g, ax, ay - 2, hx('#ffe678'));
        }
        void tapCnt;
      };
    },
  });

  // ================================================================ ANT FARM
  // Light line: window daylight (or warm night desk lamp) fills the glass tank; the open air above the sand is bright,
  // the sand bands are calm lit mids, tunnels are shadowed hollows a step darker, and the ants are crisp darks with a
  // warm rim light.
  const AF_LIGHTS = {
    Afternoon:    { sky: ['#a8784a', '#e0b070', '#f8d498', '#fff0cc'], wall: ['#140a0c', '#22141a', '#33222a'] },
    Morning:      { sky: ['#5e84a8', '#a0c4e2', '#cfe4f4', '#f4faff'], wall: ['#0c0e18', '#161a28', '#242a3a'] },
    Sunset:       { sky: ['#a8504a', '#e4825a', '#ffb07e', '#ffdcbc'], wall: ['#16080e', '#261018', '#381a24'] },
    'Night Lamp': { sky: ['#0c1228', '#162040', '#24345c', '#ffe4b4'], wall: ['#0a0814', '#141022', '#221a32'] },
  };
  const AF_SANDS = {
    Layered:    ['#d8a24c', '#c4704a', '#e2c68c', '#986a48'],
    Desert:     ['#ecd4a2', '#d49862', '#e6bc7c', '#b47850'],
    Rainbow:    ['#68c4c8', '#ea8c70', '#f0c658', '#d6b8e0'],
    Volcanic:   ['#e6dcd0', '#c0b4a8', '#d8a48c', '#948e88'],
    'Gel Farm': ['#4ca4c4', '#3888ac', '#68bcd8', '#2c7296'],
  };
  const LEAF_SPR = K.spr(['..dddd......', '.dmllmmdd...', 'dllhhhhhmdds', '.dmmmmmdd..s', '..dddd......']);
  const ANT_SIDE = [[-4, -1, 2], [-3, -1, 0], [-4, 0, 0], [-3, 0, 0], [-2, 0, 1], [-1, 0, 0], [0, 0, 0], [0, -1, 0]];
  const ANT_SIDE_ANT = [[1, -1, 1]], ANT_SIDE_LEGS = [[[-3, 1], [-1, 1], [1, 1]], [[-4, 1], [-2, 1], [0, 1]]];
  const ANT_TOP = [[-4, 0, 2], [-3, 0, 0], [-3, 1, 0], [-4, 1, 0], [-2, 0, 1], [-1, 0, 0], [0, 0, 0], [0, 1, 0]];
  const ANT_TOP_ANT = [[1, -1, 1], [1, 2, 1]], ANT_TOP_LEGS = [[[-2, -1], [-1, 2], [-3, -1]], [[-1, -1], [-2, 2], [-3, 2]]];

  // Shared fast tunnel-network builder for standard & legendary ant farms
  function afBuildNet(k, seed, n, ix0, ix1, iy1, sTop, surf, doors) {
    const rnd = rng(Math.floor(K.hash(k, 3, seed) * 4294967296)), digT = new Float32Array(n * n).fill(1e9), routes = [], ents = [], rooms = [];
    const inside = (x, y) => x >= ix0 && x <= ix1 && y <= iy1 && y >= surf[x];
    const CUT = { h: [[0, 0], [0, -1], [0, 1]], v: [[0, 0], [1, 0]], d: [[0, 0], [1, 0], [0, -1]] };
    const stamp = (x, y, tt, kind = 'h') => {
      for (const [dx, dy] of CUT[kind]) { const xx = x + dx, yy = y + dy; if (!inside(xx, yy)) continue; const i = yy * n + xx; if (tt < digT[i]) digT[i] = tt; }
    };
    const room = (x, y, tt, kind) => {
      const rx = 3 + rnd() * 1.5, ry = 2.1, cy = y - 0.6;
      for (let yy = Math.floor(cy - ry); yy <= Math.ceil(cy + ry); yy++) for (let xx = Math.floor(x - rx); xx <= Math.ceil(x + rx); xx++) {
        const e = ((xx - x) / rx) ** 2 + ((yy - cy) / ry) ** 2;
        if (e > 1 || !inside(xx, yy) || yy < surf[xx] + 2) continue;
        const i = yy * n + xx, tt2 = tt + Math.sqrt(e) * 3; if (tt2 < digT[i]) digT[i] = tt2;
      }
      rooms.push({ x, fl: Math.min(iy1, Math.round(cy + ry) - 1), rx, t: tt + 3, kind, k: rooms.length });
    };
    const run = (pts, x1, y1) => {
      const p0 = pts[pts.length - 1]; let { x, y, t: tt } = p0;
      x1 = clamp(Math.round(x1), ix0 + 3, ix1 - 3); y1 = clamp(Math.round(y1), sTop + 1, iy1 - 3);
      while (x !== x1 || y !== y1) {
        const ex = Math.abs(x1 - x), ey = Math.abs(y1 - y);
        let kind = 'd';
        if (ex >= ey * 2) { x += Math.sign(x1 - x); kind = 'h'; } else if (ey >= ex * 2) { y += Math.sign(y1 - y); kind = 'v'; } else { x += Math.sign(x1 - x); y += Math.sign(y1 - y); }
        tt += 0.6; stamp(x, y, tt, kind); pts.push({ x, y, t: tt });
      }
      return pts;
    };
    const span = (ix1 - ix0 - 8) / doors;
    for (let e = 0; e < doors; e++) {
      const ex = Math.round(ix0 + 4 + (e + 0.5) * span + (rnd() - 0.5) * 3), ey = surf[ex], t0 = e * 6 + rnd() * 3, entR = [];
      ents.push({ x: ex, routes: entR, t0 }); stamp(ex, ey, t0);
      const main = [{ x: ex, y: ey - 1, t: t0 }, { x: ex, y: ey, t: t0 }];
      const target = sTop + (iy1 - sTop) * (0.6 + 0.35 * rnd()), knots = [];
      let sx = rnd() < 0.5 ? -1 : 1;
      const laneW = (ix1 - ix0) / doors, laneL = Math.round(ix0 + e * laneW + 2), laneR = Math.round(ix0 + (e + 1) * laneW - 2);
      run(main, ex, ey + 2 + (rnd() * 2 | 0));
      for (let s = 0; s < 4 && main[main.length - 1].y < target - 1; s++) {
        const q = main[main.length - 1];
        if (q.x < laneL + 3) sx = 1; else if (q.x > laneR - 3) sx = -1;
        run(main, clamp(q.x + sx * (3 + rnd() * 4), laneL, laneR), q.y + 3 + rnd() * 4);
        knots.push(main.length - 1);
        if (rnd() < 0.6) { const q2 = main[main.length - 1]; run(main, clamp(q2.x + sx * (3 + rnd() * 4), laneL, laneR), q2.y + (rnd() < 0.5 ? 1 : 0)); }
        if (rnd() < 0.5) sx = -sx;
      }
      if (!knots.length) knots.push(main.length - 1);
      const end = main[main.length - 1]; room(end.x, end.y, end.t + 1, e === 0 ? 'eggs' : 'food');
      routes.push(main); entR.push(main);
      const nb = 1 + (rnd() < 0.65 ? 1 : 0);
      for (let b = 0; b < nb; b++) {
        const ki = knots[clamp(b + (rnd() * 2 | 0), 0, knots.length - 1)], p0 = main[ki];
        const side = b === 0 ? (p0.x < (ix0 + ix1) / 2 ? -1 : 1) * (rnd() < 0.75 ? 1 : -1) : -Math.sign(routes[routes.length - 1].dirX || 1);
        const br = main.slice(0, ki + 1).map(q => ({ ...q }));
        const len = 6 + rnd() * 6, lt = p0.t + 4 + rnd() * 6;
        br[br.length - 1].t = lt;
        run(br, p0.x + side * len * 0.6, p0.y + rnd() * 2); run(br, p0.x + side * len, p0.y + 1 + rnd() * 2);
        br.dirX = side;
        const be = br[br.length - 1]; room(be.x, be.y, be.t + 1, rnd() < 0.5 ? 'food' : 'empty');
        routes.push(br); entR.push(br);
      }
    }
    let maxT = 0; for (const r of routes) maxT = Math.max(maxT, r[r.length - 1].t + 6);
    return { digT, routes, ents, rooms, maxT };
  }

  // ---- Ant Farm Legendaries
  function makeAntFarmLeg(leg, U, g) {
    const { n, d } = g, R = leg.R, seed = R.int(1, 99999);
    const frontIdx = (route, p) => { let i = 0; while (i + 1 < route.length && route[i + 1].t <= p) i++; return route[0].t <= p ? i : -1; };

    if (leg.id === 0) {
      // LEGENDARY 1: Crystal Geode
      const minK = R.pick(['Amethyst', 'Citrine', 'Aquamarine']);
      const stdK = R.pick(['Brass Cradle', 'Obsidian Plinth', 'Raw Slab']);
      const spkK = R.pick(['Veined Quartz', 'Starry Druzy', 'Luminous Core']);
      T(g, 'Mineral', minK); T(g, 'Stand', stdK); T(g, 'Sparkle', spkK);
      const MINS = {
        Amethyst:   { cry: pal(['#301058', '#6828b0', '#a85ef0', '#dfb4ff', '#f8ecff']), band: pal(['#1c162c', '#302448', '#483864', '#685486']) },
        Citrine:    { cry: pal(['#441c06', '#98480e', '#e49022', '#ffd268', '#fff6c8']), band: pal(['#241812', '#402c1e', '#624630', '#8a6848']) },
        Aquamarine: { cry: pal(['#082436', '#145a7c', '#2ea6c8', '#7ce6f8', '#defcff']), band: pal(['#101e2c', '#1c3448', '#2e5068', '#4a728c']) },
      }[minK];
      const BG = pal(['#080712', '#100e1e', '#1a162c']), CRUST = pal(['#14141e', '#262634', '#3c3c4c']);
      const STAND = stdK === 'Brass Cradle' ? pal(['#3c280c', '#886020', '#d8ae4e', '#f8e094']) : pal(['#141420', '#282838', '#44445a', '#686882']);
      const cx = 25, cy = 23, rx = 20, ry = 18;
      const inG = new Uint8Array(n * n), agCol = new Uint32Array(n * n), bg = new Uint32Array(n * n);
      const surf = new Int16Array(n).fill(12);
      const wob = R.range(0, TAU);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        bg[i] = BG[Math.hypot(x - cx, y - cy) < 22 ? 2 : Math.hypot(x - cx, y - cy) < 30 ? 1 : 0];
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, ang = Math.atan2(dy, dx);
        const edge = 1 + 0.08 * Math.sin(ang * 5 + wob) + 0.05 * Math.cos(ang * 3 - wob);
        const e = Math.hypot(dx, dy) / edge;
        if (e <= 1) {
          inG[i] = e > 0.88 ? 1 : 2;
          if (e > 0.88) agCol[i] = CRUST[K.hash(x, y, seed) < 0.35 ? 2 : 1];
          else {
            const bandIdx = clamp(Math.floor(e * 6 + (spkK === 'Veined Quartz' ? Math.sin(x * 0.4 + y * 0.2) * 0.5 : 0)) % 4, 0, 3);
            agCol[i] = MINS.band[bandIdx];
            if (spkK === 'Starry Druzy' && K.hash(x, y, seed + 5) < 0.06) agCol[i] = MINS.cry[2];
          }
        }
      }
      // stand below geode
      if (stdK !== 'Raw Slab') {
        for (let y = 40; y <= 46; y++) for (let x = 12; x <= 38; x++) {
          if (y < 43 && x > 15 && x < 35) continue;
          bg[y * n + x] = y === 43 || y === 40 ? STAND[3] : x < 25 ? STAND[2] : STAND[1];
        }
      }
      const ix0 = 10, ix1 = 40, iy1 = 36, sTop = 12;
      for (let x = 0; x < n; x++) surf[x] = 13 + Math.round(Math.sin(x * 0.3 + wob));
      const net = afBuildNet(0, seed, n, ix0, ix1, iy1, sTop, surf, 2);
      const ants = Array.from({ length: 7 }, (_, k) => ({ k, r: k % net.routes.length, idx: k * 3 + 2, dir: k & 1 ? 1 : -1 }));
      const gems = [], bursts = [];
      let tapCnt = 0;
      const drawCrystal = (x, y, h) => {
        for (let q = 0; q < h; q++) { put(g, x, y - q, q === h - 1 ? MINS.cry[4] : MINS.cry[3]); if (q < h - 1) put(g, x + 1, y - q, MINS.cry[2]); }
      };
      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = Math.round(tp.x * n), ty = Math.round(tp.y * n);
          gems.push({ x: tx, y: ty, h: 3 + (tapCnt % 2) });
          if (gems.length > 10) gems.shift();
          for (let k = 0; k < 8; k++) {
            const a = K.hash(tapCnt, k, 51) * TAU;
            bursts.push({ x: tx, y: ty, vx: Math.cos(a) * 10, vy: Math.sin(a) * 10 - 2, age: 0 });
          }
        }
        if (g.input.down && g.input.inside) {
          const gx = Math.round(g.input.x * n), gy = Math.round(g.input.y * n);
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = gx + dx, yy = gy + dy;
            if (xx >= ix0 && xx <= ix1 && yy >= sTop && yy <= iy1) net.digT[yy * n + xx] = 0;
          }
        }
        const p = net.maxT * 0.72 + Math.sin(t * 0.15) * net.maxT * 0.12;
        d.set(bg);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x; if (!inG[i]) continue;
          if (inG[i] === 1) { d[i] = agCol[i]; continue; }
          if (y < surf[x]) { d[i] = mix(MINS.cry[0], MINS.cry[1], 0.5); continue; }
          if (net.digT[i] <= p) {
            const rim = (y > 0 && net.digT[i - n] > p) || (y < n - 1 && net.digT[i + n] > p);
            d[i] = rim ? MINS.cry[2] : spkK === 'Luminous Core' ? MINS.cry[1] : MINS.cry[0];
          } else d[i] = agCol[i];
        }
        // glowing crystal clusters in chambers + top cavern
        for (const rm of net.rooms) {
          drawCrystal(Math.round(rm.x - 1), rm.fl, 3); drawCrystal(Math.round(rm.x + 1), rm.fl, 2);
          glow(g, rm.x, rm.fl - 1, 4.5, MINS.cry[3], 2, 0.35 + 0.12 * Math.sin(t * 2.5 + rm.k), true, inG);
        }
        drawCrystal(17, surf[17], 4); drawCrystal(25, surf[25], 5); drawCrystal(31, surf[31], 3);
        for (const gm of gems) { drawCrystal(gm.x, gm.y, gm.h); glow(g, gm.x, gm.y - 1, 3.5, MINS.cry[4], 2, 0.5, true); }
        // jeweled crystal ants patrolling the glowing fissures
        for (const a of ants) {
          const rt = net.routes[a.r % net.routes.length], fr = Math.max(2, frontIdx(rt, p));
          a.idx += a.dir * 3.5 * dt;
          if (a.idx >= fr) { a.idx = fr; a.dir = -1; } else if (a.idx <= 1) { a.idx = 1; a.dir = 1; }
          const pt = rt[clamp(Math.round(a.idx), 0, fr)];
          put(g, pt.x, pt.y, MINS.cry[4]); put(g, pt.x - a.dir, pt.y, MINS.cry[3]); put(g, pt.x + a.dir, pt.y, WHITE);
        }
        for (let q = bursts.length - 1; q >= 0; q--) {
          const b = bursts[q]; b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.age > 0.7) { bursts.splice(q, 1); continue; }
          put(g, Math.round(b.x), Math.round(b.y), b.age < 0.3 ? WHITE : MINS.cry[4]);
        }
      };
    }

    if (leg.id === 1) {
      // LEGENDARY 2: Circuit Hive (PCB micro-bot colony; zero #1afe49!)
      const brdK = R.pick(['Teal PCB', 'Cobalt PCB', 'Crimson PCB']);
      const sigK = R.pick(['Data Packets', 'Clock Pulses', 'Dual Bus']);
      const encK = R.pick(['Acrylic Case', 'Rack Module', 'Bench Rig']);
      T(g, 'Board', brdK); T(g, 'Signals', sigK); T(g, 'Enclosure', encK);
      const PCB = {
        'Teal PCB':    { mask: pal(['#06181c', '#0a262c', '#10363e']), trace: pal(['#6e4e18', '#b88628', '#f4c652']), sig: hx('#5ce2fa'), hi: hx('#e8fcff') },
        'Cobalt PCB':  { mask: pal(['#081026', '#0e1b3c', '#162854']), trace: pal(['#4e5c78', '#8ca0c4', '#d4e4f8']), sig: hx('#ffae42'), hi: hx('#fff2cc') },
        'Crimson PCB': { mask: pal(['#1a080e', '#2c0e18', '#421624']), trace: pal(['#6e3a1c', '#b86834', '#f2a464']), sig: hx('#ffe484'), hi: hx('#fff8dc') },
      }[brdK];
      const CASE = encK === 'Rack Module' ? pal(['#161820', '#2c303e', '#4c5268', '#78809a']) : pal(['#101218', '#202632', '#384254', '#86a2be']);
      const ix0 = 6, ix1 = 43, iy0 = 7, iy1 = 40, sTop = 13;
      const surf = new Int16Array(n).fill(sTop);
      const bg = new Uint32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const inBox = x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1;
        if (!inBox) {
          bg[y * n + x] = y > iy1 + 2 ? CASE[0] : (x === ix0 - 1 || x === ix1 + 1 || y === iy0 - 1 || y === iy1 + 1) ? CASE[3] : CASE[1];
          continue;
        }
        // solder mask with fine silkscreen grid & copper vias
        let c = PCB.mask[(y < sTop) ? 0 : ((x + y) % 8 === 0 ? 2 : 1)];
        if (y >= sTop && x % 6 === 0 && y % 6 === 0) c = PCB.trace[0];
        bg[y * n + x] = c;
      }
      // top heatsink / solar array prop
      for (let x = ix1 - 12; x <= ix1 - 2; x++) {
        bg[(sTop - 3) * n + x] = CASE[3]; bg[(sTop - 2) * n + x] = (x & 1) ? PCB.trace[1] : CASE[2]; bg[(sTop - 1) * n + x] = CASE[2];
      }
      const net = afBuildNet(0, seed, n, ix0 + 1, ix1 - 1, iy1 - 1, sTop, surf, 3);
      const bots = Array.from({ length: 8 }, (_, k) => ({ k, r: k % net.routes.length, idx: k * 2.5 + 1, dir: k & 1 ? 1 : -1 }));
      const pulses = [];
      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        for (const tp of g.input.taps()) pulses.push({ x: tp.x * n, y: tp.y * n, age: 0 });
        if (g.input.down && g.input.inside) {
          const gx = Math.round(g.input.x * n), gy = Math.round(g.input.y * n);
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = gx + dx, yy = gy + dy;
            if (xx > ix0 && xx < ix1 && yy >= sTop && yy < iy1) net.digT[yy * n + xx] = 0;
          }
        }
        const p = net.maxT * 0.85;
        d.set(bg);
        // copper bus traces (the tunnels!)
        for (let y = sTop; y < iy1; y++) for (let x = ix0 + 1; x < ix1; x++) {
          const i = y * n + x;
          if (net.digT[i] <= p) {
            const edge = net.digT[i - 1] > p || net.digT[i + 1] > p || net.digT[i - n] > p || net.digT[i + n] > p;
            d[i] = edge ? PCB.trace[1] : PCB.trace[0];
            if (!edge && ((x + y - Math.floor(t * (sigK === 'Clock Pulses' ? 8 : 5))) % 7 === 0)) d[i] = PCB.trace[2];
          }
        }
        // IC chip chambers with silver pins & blinking status LEDs
        for (const rm of net.rooms) {
          const rx = Math.round(rm.x), ry = rm.fl - 1;
          rect(g, rx - 3, ry - 1, 7, 3, CASE[0]);
          for (let dx = -2; dx <= 2; dx += 2) { put(g, rx + dx, ry - 2, PCB.trace[2]); put(g, rx + dx, ry + 2, PCB.trace[2]); }
          const blink = Math.sin(t * (sigK === 'Clock Pulses' ? 6 : 3.2) + rm.k * 1.7) > 0;
          put(g, rx, ry, blink ? PCB.sig : PCB.trace[1]);
          if (blink) glow(g, rx, ry, 2.8, PCB.sig, 2, 0.45, true);
        }
        // enclosure status LEDs
        for (let k = 0; k < 3; k++) put(g, ix0 + 2 + k * 2, iy0 - 2, ((Math.floor(t * 4) + k) % 3 === 0) ? PCB.sig : PCB.trace[1]);
        // micro-bot data crawlers
        for (const b of bots) {
          const rt = net.routes[b.r % net.routes.length], fr = Math.max(2, frontIdx(rt, p));
          b.idx += b.dir * 5.2 * dt;
          if (b.idx >= fr) { b.idx = fr; b.dir = -1; } else if (b.idx <= 0) { b.idx = 0; b.dir = 1; }
          const pt = rt[clamp(Math.round(b.idx), 0, fr)];
          put(g, pt.x, pt.y, PCB.hi); put(g, pt.x - b.dir, pt.y, PCB.sig); put(g, pt.x, pt.y - 1, PCB.trace[2]);
          if (sigK === 'Dual Bus') put(g, pt.x + b.dir, pt.y, PCB.sig);
        }
        for (let q = pulses.length - 1; q >= 0; q--) {
          const pl = pulses[q]; pl.age += dt;
          if (pl.age > 0.9) { pulses.splice(q, 1); continue; }
          ring(g, pl.x, pl.y, 1.5 + pl.age * 10, PCB.sig, 1 - pl.age / 0.9);
          glow(g, pl.x, pl.y, 3.5, PCB.hi, 2, (1 - pl.age / 0.9) * 0.65, true);
        }
      };
    }

    // LEGENDARY 3: Damascus Colony (Metal — Forged Damascus Steel)
    const grnK = R.pick(['Raindrop Wave', 'Feather Grain', 'Twist Strata']);
    const tmpK = R.pick(['Cold Silver', 'Blue Quench', 'Ember Temper']);
    const bilK = R.pick(['Bolted Slab', 'Anvil Block', 'Armored Case']);
    T(g, 'Grain', grnK); T(g, 'Temper', tmpK); T(g, 'Billet', bilK);
    // Strict value hierarchy: Damascus steel body stays in rich dark-to-mid folded gunmetal slate (grain[0..3]),
    // while ONLY razor cold-silver tunnel bevels, forged blade edges, billet frame rim, and chrome ants hit bright silver!
    const TMPS = {
      'Cold Silver':  { grain: pal(['#131b28', '#1e2b3f', '#2e415c', '#455e82']), hi: pal(['#8aa8cc', '#d4e8fc', '#f6fbff']), acc: pal(['#4a78b4', '#98d2ff', '#eaf8ff']), cav: hx('#070b14') },
      'Blue Quench':  { grain: pal(['#0e172e', '#18294e', '#264278', '#3c62a6']), hi: pal(['#84b4ea', '#cce8ff', '#f2faff']), acc: pal(['#1468b4', '#58dcff', '#e4fcff']), cav: hx('#050918') },
      'Ember Temper': { grain: pal(['#14151e', '#202230', '#32364a', '#4a5068']), hi: pal(['#9aa4be', '#dce4f4', '#f6faff']), acc: pal(['#a8320c', '#ff7828', '#ffe284']), cav: hx('#0b080e') },
    }[tmpK];
    const GR = TMPS.grain, HI = TMPS.hi, AC = TMPS.acc;
    const SLATE = pal(['#060910', '#0e1320', '#182032', '#26324a']);
    const ix0 = 5, ix1 = 44, iy0 = 7, iy1 = 42, sTop = 16;
    const surf = new Int16Array(n), steel = new Uint32Array(n * n), bg = new Uint32Array(n * n), g0 = { n, d: bg };
    const wPh = R.range(0, TAU), wPh2 = R.range(0, TAU);
    for (let x = 0; x < n; x++) surf[x] = sTop + Math.round(Math.sin(x * 0.22 + wPh) * 0.75);
    const inBlock = (x, y) => {
      if (x < ix0 || x > ix1 || y < iy0 || y > iy1) return false;
      if (bilK === 'Anvil Block' && y > iy1 - 4 && (x < ix0 + 4 || x > ix1 - 4)) return false;
      return true;
    };
    // Precompute dark-slate backdrop, forged billet frame, and folded Damascus steel grain
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (!inBlock(x, y)) {
        const dist = Math.hypot(x - 25, y - 24);
        let c = SLATE[dist < 23 ? 2 : dist < 30 ? 1 : 0];
        const nearB = inBlock(x + 1, y) || inBlock(x - 1, y) || inBlock(x, y + 1) || inBlock(x, y - 1);
        const nearB2 = inBlock(x + 2, y) || inBlock(x - 2, y) || inBlock(x, y + 2) || inBlock(x, y - 2);
        if (nearB) c = (x < 25 || y < 25) ? HI[1] : GR[1];
        else if (nearB2) c = (x < 25 || y < 25) ? GR[3] : SLATE[1];
        if (bilK === 'Anvil Block' && y > iy1 && y <= iy1 + 4 && ((x >= 8 && x <= 16) || (x >= 33 && x <= 41))) {
          c = y === iy1 + 1 ? HI[0] : x < 25 ? GR[3] : GR[1];
        }
        if (bilK === 'Armored Case' && (x === ix0 - 2 || x === ix1 + 2) && y >= iy0 - 1 && y <= iy1 + 1) {
          c = (y % 4 === 0) ? HI[2] : HI[0];
        }
        bg[i] = c;
        continue;
      }
      // Upper dark-slate recessed chamber above the forged steel billet
      if (y < surf[x]) {
        const topRim = y === iy0 || x === ix0;
        bg[i] = topRim ? GR[3] : SLATE[y < iy0 + 4 ? 0 : 1];
        continue;
      }
      // Rippled layered Damascus steel grain (precomputed smooth folded waves in dark-to-mid steel!)
      let v;
      if (grnK === 'Raindrop Wave') {
        const wx = x + Math.sin(y * 0.24 + wPh) * 2.5, wy = y + Math.cos(x * 0.22 + wPh2) * 2.2;
        const r1 = Math.hypot(wx - 15, wy - 25), r2 = Math.hypot(wx - 34, wy - 31), r3 = Math.hypot(wx - 24, wy - 19);
        v = Math.sin(Math.min(r1, r2, r3) * 1.05 + Math.sin(wx * 0.28 - wy * 0.18) * 1.2);
      } else if (grnK === 'Feather Grain') {
        const dx = Math.abs(x - 24.5);
        const fold = dx * 0.48 - y * 0.32 + Math.sin(y * 0.26 + wPh) * 1.1 + Math.cos(dx * 0.3) * 0.9;
        v = Math.sin(fold * 1.9);
      } else { // Twist Strata
        const warp = Math.sin(x * 0.2 + y * 0.16 + wPh) * 1.9 + Math.cos(x * 0.13 - y * 0.22 + wPh2) * 1.4;
        v = Math.sin((x * 0.32 + y * 0.54 + warp) * 1.35);
      }
      const lit = (25 - x) * 0.014 + (25 - y) * 0.01;
      const idx = clamp(Math.floor((v * 0.5 + 0.5) * 3.8 + lit), 0, 3);
      // Razor cold-silver specular top edge along the billet surface ridge
      steel[i] = y === surf[x] ? HI[2] : y === surf[x] + 1 ? HI[0] : GR[idx];
      bg[i] = steel[i];
    }
    // Corner hex bolts on Bolted Slab / Armored Case
    if (bilK !== 'Anvil Block') {
      for (const [bx, by] of [[ix0 - 1, iy0 - 1], [ix1 + 1, iy0 - 1], [ix0 - 1, iy1 + 1], [ix1 + 1, iy1 + 1]]) {
        put(g0, bx, by, HI[2]); put(g0, bx + 1, by, GR[3]); put(g0, bx, by + 1, GR[1]);
      }
    }
    // Sleek forged asymmetric Damascus katana-bevel fin resting on the billet ridge
    {
      const bx0 = 13, bx1 = 36;
      for (let x = bx0; x <= bx1; x++) {
        const u = (x - bx0) / (bx1 - bx0);
        const h = Math.round(Math.sin(u * Math.PI) * 5.2 * (u < 0.72 ? 1 : (1 - u) / 0.28));
        const by = surf[x];
        for (let q = 1; q <= h; q++) {
          if (!inBlock(x, by - q)) continue;
          const isEdge = q === h;
          bg[(by - q) * n + x] = isEdge ? (u < 0.65 ? HI[2] : HI[1]) : q === h - 1 ? HI[0] : GR[(x + q) & 1 ? 2 : 1];
        }
      }
    }

    const net = afBuildNet(0, seed, n, ix0 + 1, ix1 - 1, iy1 - 1, sTop, surf, 3);
    const ants = Array.from({ length: 8 }, (_, k) => ({ k, r: k % net.routes.length, idx: k * 2.8 + 1, dir: k & 1 ? 1 : -1 }));
    const sparks = [], strikes = [];
    let tapCnt = 0;
    const star4 = (gx, gy, arm) => {
      const ix = Math.round(gx), iy = Math.round(gy);
      put(g, ix, iy, WHITE);
      for (let q = 1; q <= arm; q++) {
        const c = q === 1 ? HI[2] : AC[1];
        put(g, ix - q, iy, c); put(g, ix + q, iy, c); put(g, ix, iy - q, c); put(g, ix, iy + q, c);
      }
    };
    return (t, dt) => {
      dt = Math.min(dt || 0.08, 0.25);
      for (const tp of g.input.taps()) {
        tapCnt++;
        const tx = tp.x * n, ty = tp.y * n;
        strikes.push({ x: tx, y: ty, age: 0 });
        for (let k = 0; k < 14; k++) {
          const a = K.hash(tapCnt, k, 43) * TAU, sp = 7 + K.hash(tapCnt, k, 47) * 12;
          sparks.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, age: 0 });
        }
        if (sparks.length > 52) sparks.splice(0, sparks.length - 52);
      }
      if (g.input.down && g.input.inside) {
        const gx = Math.round(g.input.x * n), gy = Math.round(g.input.y * n);
        let carved = false;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = gx + dx, yy = gy + dy;
          if (inBlock(xx, yy) && yy >= surf[xx] && xx > ix0 && xx < ix1 && yy < iy1) {
            if (net.digT[yy * n + xx] > 0) carved = true;
            net.digT[yy * n + xx] = 0;
          }
        }
        if (carved || (Math.floor(t * 24) & 1)) {
          sparks.push({ x: gx, y: gy, vx: (K.hash(Math.floor(t * 40), 1, seed) - 0.5) * 14, vy: -5 - K.hash(Math.floor(t * 40), 2, seed) * 7, age: 0 });
          if (sparks.length > 52) sparks.shift();
        }
      }
      const p = net.maxT * 0.85;
      d.set(bg);

      // Subtle animated cold-silver sheen sweeping diagonally over the dark Damascus steel folds
      const sheenX = ((t * 14) % 72) - 14;
      for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) {
        const i = y * n + x; if (!inBlock(x, y) || y < surf[x]) continue;
        if (net.digT[i] <= p) {
          // Deep milled obsidian-slate tunnels with razor-sharp cold-silver top/left specular bevel!
          const bevelTL = (y > surf[x] && net.digT[i - n] > p) || (x > ix0 && net.digT[i - 1] > p);
          const bevelBR = (y < iy1 && net.digT[i + n] > p) || (x < ix1 && net.digT[i + 1] > p);
          d[i] = bevelTL ? HI[1] : bevelBR ? GR[2] : TMPS.cav;
        } else {
          let c = steel[i];
          if (Math.abs((x - sheenX) + (y - sTop) * 0.65) < 1.3) c = mix(c, HI[1], 0.36);
          d[i] = c;
        }
      }
      // Forged chamber caches (tight molten embers in Ember Temper, gleaming cold-silver nuggets otherwise)
      for (const rm of net.rooms) {
        const rx = Math.round(rm.x), ry = Math.min(iy1 - 1, rm.fl);
        if (tmpK === 'Ember Temper') {
          glow(g, rx, ry - 1, 2.5, AC[1], 2, 0.42 + 0.14 * Math.sin(t * 3 + rm.k), true);
          put(g, rx, ry, AC[2]); put(g, rx - 1, ry, AC[1]); put(g, rx + 1, ry, AC[0]);
        } else {
          put(g, rx, ry, WHITE); put(g, rx - 1, ry, AC[1]); put(g, rx + 1, ry, HI[0]);
        }
      }
      // Crisp chrome-steel mechanical ants patrolling the deep milled tunnels!
      for (const a of ants) {
        const rt = net.routes[a.r % net.routes.length], fr = Math.max(2, frontIdx(rt, p));
        a.idx += a.dir * 3.8 * dt;
        if (a.idx >= fr) { a.idx = fr; a.dir = -1; } else if (a.idx <= 0) { a.idx = 0; a.dir = 1; }
        const pt = rt[clamp(Math.round(a.idx), 0, fr)];
        put(g, pt.x - a.dir * 2, pt.y, HI[0]);
        put(g, pt.x - a.dir, pt.y, HI[1]);
        put(g, pt.x, pt.y, WHITE);
        put(g, pt.x + a.dir, pt.y, AC[2]);
        put(g, pt.x - a.dir, pt.y - 1, HI[2]);
      }
      // Razor-sharp 4-point cold-silver specular star glints on forged blade crest & frame corners
      const glints = [[24, surf[24] - 5, 0.4], [ix0 - 1, iy0 - 1, 1.8], [ix1 + 1, iy0 - 1, 3.6]];
      for (const [gx, gy, ph] of glints) {
        const s = Math.sin(t * 2.8 + ph);
        if (s > 0.1) star4(gx, gy, s > 0.6 ? 2 : 1);
      }
      // Tap metallic strike rings & hot forge sparks
      for (let q = strikes.length - 1; q >= 0; q--) {
        const sk = strikes[q]; sk.age += dt;
        if (sk.age > 0.65) { strikes.splice(q, 1); continue; }
        ring(g, sk.x, sk.y, 1.5 + sk.age * 11, sk.age < 0.25 ? WHITE : AC[2], 1 - sk.age / 0.65);
      }
      for (let q = sparks.length - 1; q >= 0; q--) {
        const sp = sparks[q]; sp.age += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 18 * dt;
        if (sp.age > 0.65) { sparks.splice(q, 1); continue; }
        put(g, Math.round(sp.x), Math.round(sp.y), sp.age < 0.22 ? WHITE : AC[2]);
      }
    };
  }

  add({
    name: 'Ant Farm', countTraits: ["Buried","Desk","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap to drop tasty crumbs or tap the glass; hold and drag through the sand to carve your own custom tunnel!',
    recipe: 'A slim glass ant farm—wooden, terracotta, lab-ruled, or greenhouse-capped—filled with layered, desert, rainbow, volcanic, or translucent aqua gel. Ants dig tunnels to rooms with eggs and stores, and forage oak leaves, berries, blossoms, or sugar cubes. Tap to drop crumbs; drag through the sand to carve custom tunnels. In homage to the Formicary collection from Drop 01.',
    make(R, U, g) {
      const leg = legOf(g, 'Ant Farm', ['Crystal Geode', 'Circuit Hive', 'Damascus Colony']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeAntFarmLeg(leg, U, g);

      const { n, d } = g, seed = R.int(1, 99999);
      const sandName  = wchoose(R, g, 'Layered',      [['Layered', 26], ['Desert', 20], ['Rainbow', 20], ['Volcanic', 18], ['Gel Farm', 16]]);
      const tankName  = wchoose(R, g, 'Classic Wood', [['Classic Wood', 34], ['Terracotta', 24], ['Lab Glass', 24], ['Greenhouse', 18]]);
      const forageK   = wchoose(R, g, 'Oak Leaf',     [['Oak Leaf', 32], ['Berry Twig', 24], ['Blossom', 24], ['Sugar Cube', 20]]);
      const lightName = wchoose(R, g, 'Afternoon',    [['Afternoon', 28], ['Morning', 24], ['Sunset', 24], ['Night Lamp', 24]]);
      const colony = g.home ? (R(), 8) : R.int(7, 10), doors = g.home ? (R(), 3) : R.int(2, 3);
      const rf = rareOf(g, 'Ant Farm', 'Amber Nugget', 'Queen Ant');
      const E = extraOf(g, 'Ant Farm');
      const burK = g.home ? 'Pebbles' : wpick(E, [['Pebbles', 22], ['Ammonite Fossil', 22], ['Tiny Coin', 20], ['Crystal Shard', 18], ['Acorn Cap', 18]]);
      const deskK = g.home ? 'Clean' : wpick(E, [['Clean', 22], ['Magnifying Glass', 22], ['Field Notes', 20], ['Specimen Jar', 18], ['Brass Ruler', 18]]);
      T(g, 'Sand', sandName); T(g, 'Tank', tankName); T(g, 'Forage', forageK); T(g, 'Light', lightName);
      T(g, 'Buried', burK); T(g, 'Desk', deskK); T(g, 'Rare Find', rf.label);

      const isGel = sandName === 'Gel Farm', isNight = lightName === 'Night Lamp';
      const LT = AF_LIGHTS[lightName], SKY = pal(LT.sky), WALL = pal(LT.wall);
      const WOOD = tankName === 'Terracotta' ? pal(['#30100a', '#642416', '#9a4028', '#ca6a48', '#eb9c78'])
                 : tankName === 'Lab Glass'  ? pal(['#1a1e28', '#3c4252', '#6a7488', '#a0aac0', '#dce4f0'])
                 : pal(['#1e0c06', '#3e1e0e', '#64361a', '#8e5a2e', '#c08a50']);
      const DESK = isNight ? pal(['#140c10', '#28181a', '#442a26', '#664236', '#94684e']) : pal(['#22120c', '#3e2416', '#62402a', '#8a6240', '#b88c5c']);
      const ANT = isGel ? pal(['#120810', '#3c1824', '#c85840']) : pal(['#1a0806', '#3e1a10', '#8c4628']);
      const CRUMB = pal(['#c89a5a', '#f0d6a0', '#fff6e0']), EGG = pal(['#d8ccb0', '#fff8e8']);
      const LEAF = pal(['#1e3a16', '#3a6a24', '#6a9a34', '#a8cc5c']), PEB = pal(['#4a3e3a', '#7a6c64', '#a8988a']);

      // substrate layers
      const order = [0, 1, 2, 3];
      if (!g.home) for (let i = 3; i > 0; i--) { const j = R.int(0, i); [order[i], order[j]] = [order[j], order[i]]; }
      const nLay = g.home ? (R(), 4) : R.int(3, 4);
      const LAY = order.slice(0, nLay).map(k => {
        const raw = hx(AF_SANDS[sandName][k]);
        const b = isGel ? raw : shade(mix(raw, hx(LT.sky[2]), isNight ? 0.06 : 0.1), 0.92);
        const sh = isGel ? mix(shade(b, 0.58), hx('#08263c'), 0.25) : mix(shade(b, 0.52), hx('#4a2418'), 0.22);
        return { dk: shade(b, 0.86), b, lt: mix(b, WHITE, isGel ? 0.42 : 0.28), tun: sh, ceil: isGel ? mix(b, WHITE, 0.35) : shade(sh, 0.72), floor: mix(sh, b, 0.28) };
      });

      // layout
      const fw = g.home ? 42 : R.int(36, 42), fx0 = Math.round(n / 2 - fw / 2 + (g.home ? 0 : R.range(-2, 2))), fx1 = fx0 + fw - 1;
      const ft = tankName === 'Greenhouse' ? 10 : (g.home ? 7 : R.int(6, 9)), fb = 42, ix0 = fx0 + 1, ix1 = fx1 - 1, iy0 = ft + 1, iy1 = fb - 3;
      const gap = g.home ? 7 : R.int(6, 8), sTop = iy0 + gap;
      const surf = new Int16Array(n), sph = R.range(0, TAU);
      for (let x = 0; x < n; x++) surf[x] = sTop + Math.round(0.6 * Math.sin(x * 0.29 + sph));
      const bounds = [];
      for (let q = 1; q < nLay; q++) bounds.push({ y: sTop + (iy1 - sTop) * q / nLay + R.range(-1.5, 1.5), a: R.range(0.8, 1.8), f: R.range(0.1, 0.22), ph: R.range(0, TAU) });
      const layerAt = (x, y) => { let k = 0; for (const b of bounds) if (y >= b.y + b.a * Math.sin(x * b.f + b.ph)) k++; return k; };
      const leafLeft = g.home ? (R(), false) : R.bool(), leafX = leafLeft ? ix0 + 2 : ix1 - 12;

      // static room, desk, tank frame
      const base = new Uint32Array(n * n), g0 = { n, d: base };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c = (x < 2 || x > n - 3 || y < 1) ? WALL[1] : y < 4 ? SKY[1] : mix(SKY[1], SKY[0], 0.45);
        if (isNight && x > 2 && x < n - 3 && y > 1 && y < fb && K.hash(x, y, seed) < 0.04) c = hx('#dce8ff');
        if (x === 2 || x === n - 3 || y === 1 || x === 25 || y === 5) c = WALL[2];
        base[y * n + x] = c;
      }
      if (isNight) glow(g0, 6, 8, 28, hx('#ffb058'), 5, 0.35, true);
      for (let y = fb + 1; y < n; y++) for (let x = 0; x < n; x++) {
        const shadow = x >= fx0 && x <= fx1 + 3 && y <= fb + 3;
        let c = y === fb + 1 ? DESK[4] : y <= fb + 3 ? DESK[3] : y === fb + 4 ? DESK[2] : DESK[1];
        if (shadow) c = y === fb + 1 ? DESK[2] : DESK[1];
        if (y > fb + 4 && K.hash(x >> 2, y, 9) < 0.18) c = DESK[0];
        base[y * n + x] = c;
      }
      const frame = (x, y, c) => { if (x >= 0 && x < n && y >= 0 && y < n) base[y * n + x] = c; };
      for (let y = iy0; y <= iy1; y++) { frame(fx0, y, SKY[3]); frame(fx1, y, mix(SKY[2], SKY[3], 0.4)); }
      // tank-specific lid & stand
      if (tankName === 'Greenhouse') {
        const midX = Math.round((fx0 + fx1) / 2);
        for (let y = ft - 5; y <= ft; y++) {
          const hw = Math.round((fw / 2) * (y - (ft - 6)) / 6);
          for (let x = midX - hw + 1; x < midX + hw; x++) if (x >= 0 && x < n && y >= 0 && y < n) base[y * n + x] = mix(base[y * n + x], SKY[3], 0.25);
        }
        line(g0, midX, ft - 5, fx0 - 1, ft, WOOD[4]);
        line(g0, midX, ft - 5, fx1 + 1, ft, WOOD[3]);
        line(g0, midX, ft - 4, midX, ft, WOOD[3]);
        for (let x = fx0 - 1; x <= fx1 + 1; x++) { frame(x, ft - 1, WOOD[3]); frame(x, ft, WOOD[2]); }
        frame(midX, ft - 6, hx('#f4cc68')); frame(fx0 - 1, ft - 1, hx('#f4cc68')); frame(fx1 + 1, ft - 1, hx('#f4cc68'));
      } else {
        for (let x = fx0 - 1; x <= fx1 + 1; x++) { frame(x, ft - 1, WOOD[4]); frame(x, ft, WOOD[2]); }
        frame(fx0 - 1, ft, WOOD[1]); frame(fx1 + 1, ft, WOOD[1]);
        const corkX = Math.round((fx0 + fx1) / 2) - 1;
        const stopC = tankName === 'Lab Glass' ? pal(['#1a1c24', '#383c48']) : [shade(CRUMB[0], 0.75), CRUMB[0]];
        for (let x = corkX; x < corkX + 3; x++) { frame(x, ft - 3, stopC[1]); frame(x, ft - 2, stopC[0]); }
        if (tankName === 'Terracotta') { frame(fx0 - 1, ft + 1, hx('#e0b050')); frame(fx1 + 1, ft + 1, hx('#e0b050')); }
      }
      for (let x = fx0 - 2; x <= fx1 + 2; x++) { frame(x, fb - 2, WOOD[4]); frame(x, fb - 1, WOOD[3]); frame(x, fb, WOOD[2]); }
      frame(fx0 - 2, fb, WOOD[1]); frame(fx1 + 2, fb, WOOD[1]);

      // sand pixels
      const sand = new Uint32Array(n * n), lay = new Uint8Array(n * n);
      for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) {
        const i = y * n + x; if (y < surf[x]) continue;
        const L = layerAt(x, y), S = LAY[L], h = K.hash((x + (y & 1)) >> 1, y, seed);
        let c = h < 0.13 ? S.dk : h > 0.94 ? S.lt : S.b;
        if (isGel && K.hash(x, y, seed + 17) < 0.03) c = hx('#d0f6ff'); // tiny suspended gel bubble
        if (y === surf[x]) c = S.lt;
        sand[i] = c; lay[i] = L + 1;
      }
      if (!isGel) {
        const nPeb = R.int(3, 6);
        for (let q = 0; q < nPeb; q++) {
          const px = R.int(ix0 + 2, ix1 - 4), py = R.int(sTop + 3, iy1 - 2), w = R.int(2, 3);
          for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < w; xx++) {
            if (w === 3 && yy === 1 && xx !== 1 && R.bool(0.5)) continue;
            sand[(py + yy) * n + px + xx] = yy === 0 && xx === 0 ? PEB[2] : yy === 1 && xx === w - 1 ? PEB[0] : PEB[1];
          }
        }
      }

      let net = afBuildNet(0, seed, n, ix0, ix1, iy1, sTop, surf, doors), netK = 0, cycleStart = 0;
      const pMin = nt => nt.maxT * 0.4, cycleLen = nt => nt.maxT - pMin(nt) + 30 + 5;
      const off = g.home ? net.maxT * 0.5 : R.range(0.05, 0.6) * net.maxT;
      const nUnder = colony - 3;
      const under = Array.from({ length: nUnder }, (_, k) => ({ k, home: k % 2 === 1, r: k, idx: -1, dir: 1, load: 0, wait: 0, gait: k }));
      const top = Array.from({ length: 3 }, (_, k) => ({ x: leafX + 3 + k * 4, mode: k === 2 ? 'toDoor' : 'toLeaf', load: k === 2 ? 3 : 0, hid: 0, ent: k, flip: 1, step: k }));
      const crumbs = [], grains = [], tapRings = [];
      if (g.home || R.bool(0.5)) crumbs.push({ x: Math.round((ix0 + ix1) / 2 + (leafLeft ? 7 : -7)), y: sTop - 1, vy: 0, landed: true, claimed: false });
      const frontIdx = (route, p) => { let i = 0; while (i + 1 < route.length && route[i + 1].t <= p) i++; return route[0].t <= p ? i : -1; };
      const putA = (x, y, c) => { if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = c; };
      const forageCol = forageK === 'Berry Twig' ? hx('#e04458') : forageK === 'Blossom' ? hx('#ffae48') : forageK === 'Sugar Cube' ? WHITE : LEAF[2];
      const loadCol = (load, hi) => load === 1 ? CRUMB[hi ? 2 : 1] : load === 2 ? (hi ? mix(forageCol, WHITE, 0.4) : forageCol) : load === 3 ? (hi ? LAY[0].lt : LAY[0].b) : load;
      const drawAnt = (x, y, vert, dir, step, load, walking) => {
        const at = (a, c) => vert ? [x + c, y + a * dir] : [x + a * dir, y + c];
        const legs = (vert ? ANT_TOP_LEGS : ANT_SIDE_LEGS)[walking ? step & 1 : 0];
        for (const [a, c] of legs) { const [px, py] = at(a, c); putA(px, py, ANT[0]); }
        for (const [a, c, k] of vert ? ANT_TOP : ANT_SIDE) { const [px, py] = at(a, c); putA(px, py, ANT[k]); }
        if (load) {
          const c0 = loadCol(load, false), c1 = loadCol(load, true);
          const [p1x, p1y] = at(1, 0), [p2x, p2y] = at(1, -1), [p3x, p3y] = at(2, -1);
          putA(p1x, p1y, c0); putA(p2x, p2y, c1); putA(p3x, p3y, c0);
        } else for (const [a, c] of vert ? ANT_TOP_ANT : ANT_SIDE_ANT) { const [px, py] = at(a, c); putA(px, py, ANT[1]); }
      };
      const heapH = new Int8Array(n);
      let tapCnt = 0;

      return (t, dt) => {
        dt = Math.min(dt || 0.08, 0.25);
        let tc = t + off - cycleStart, C = cycleLen(net);
        if (tc >= C) { cycleStart += C; netK++; net = afBuildNet(netK, seed, n, ix0, ix1, iy1, sTop, surf, doors); tc = t + off - cycleStart; C = cycleLen(net); for (const a of under) a.idx = -1; }
        const pm = pMin(net), dEnd = net.maxT - pm + 30;
        const p = tc < dEnd ? Math.min(net.maxT, pm + tc) : pm + (net.maxT - pm) * clamp((C - tc) / 5, 0, 1);
        const { digT, routes, ents, rooms } = net;

        // interactive taps (drop crumbs OR tap glass & pocket-dig!) and drag-to-carve tunnels!
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = clamp(Math.round(tp.x * n), ix0 + 1, ix1 - 2), ty = Math.round(tp.y * n);
          if (ty < surf[tx] + 2) {
            crumbs.push({ x: tx, y: Math.max(iy0 + 1, ty), vy: 0, landed: false, claimed: false });
          } else {
            // glass tap ripple + excavate a small chamber + scatter sand grains!
            tapRings.push({ x: tx, y: ty, age: 0 });
            for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy <= 4) {
                const xx = tx + dx, yy = ty + dy;
                if (xx >= ix0 && xx <= ix1 && yy >= surf[xx] && yy <= iy1) digT[yy * n + xx] = 0;
              }
            }
            for (let k = 0; k < 6; k++) grains.push({ x: tx + (K.hash(tapCnt, k, 61) - 0.5) * 4, y: ty, vx: (K.hash(tapCnt, k, 62) - 0.5) * 8, vy: -4 - K.hash(tapCnt, k, 63) * 4, age: 0, col: LAY[0].lt });
          }
        }
        if (g.input.down && g.input.inside) {
          const gx = Math.round(g.input.x * n), gy = Math.round(g.input.y * n);
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = gx + dx, yy = gy + dy;
            if (xx >= ix0 && xx <= ix1 && yy >= surf[xx] && yy <= iy1) {
              if (digT[yy * n + xx] > p) grains.push({ x: xx, y: yy, vx: (K.hash(xx, yy, Math.floor(t * 12)) - 0.5) * 6, vy: -3, age: 0, col: LAY[Math.max(0, lay[yy * n + xx] - 1)].lt });
              digT[yy * n + xx] = 0;
            }
          }
          if (grains.length > 32) grains.splice(0, grains.length - 32);
        }

        d.set(base);
        // interior air, sand, shadowed tunnels
        for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) {
          const i = y * n + x, L = lay[i];
          if (!L) { d[i] = isNight ? (y < iy0 + 3 ? hx('#3a303c') : hx('#503d3c')) : (y < iy0 + 3 ? SKY[3] : mix(SKY[3], SKY[2], 0.6)); continue; }
          if (digT[i] <= p) {
            const S = LAY[L - 1], up = y > iy0 && lay[i - n] && digT[i - n] > p, dn = y < iy1 && digT[i + n] > p;
            d[i] = up ? S.ceil : dn ? S.floor : S.tun;
          } else d[i] = sand[i];
        }
        // heaps by doors
        heapH.fill(0);
        for (const e of ents) {
          const h = clamp(Math.floor((p - e.t0) / 14), 0, 2);
          for (let x = e.x - 1 - h * 2; x <= e.x + 1 + h * 2; x++) {
            if (Math.abs(x - e.x) <= 1 || x < ix0 || x > ix1) continue;
            const hh = Math.min(h, (h * 2 + 3 - Math.abs(x - e.x)) >> 1); if (hh <= 0) continue;
            heapH[x] = Math.max(heapH[x], hh);
            for (let q = 1; q <= hh; q++) { const L = LAY[1 + Math.floor(K.hash(x, q, seed) * (nLay - 1))]; d[(surf[x] - q) * n + x] = q === hh ? L.lt : L.b; }
          }
        }
        // room contents: eggs & crumbs
        for (const rm of rooms) {
          if (p < rm.t || rm.kind === 'empty') continue;
          const cnt = rm.kind === 'eggs' ? 3 : 2;
          for (let q = 0; q < cnt; q++) {
            const x = Math.round(rm.x - rm.rx + 1 + q * 2 + (rm.k & 1)), y = rm.fl;
            if (digT[y * n + x] > p || digT[y * n + x + 1] > p) continue;
            if (rm.kind === 'eggs') { putA(x, y, EGG[0]); putA(x + 1, y, EGG[1]); if (q === 1) putA(x, y - 1, EGG[1]); }
            else { putA(x, y, CRUMB[0]); putA(x + 1, y, CRUMB[1]); }
          }
        }
        // forage prop on top of sand
        if (forageK === 'Oak Leaf') {
          K.blit(g, LEAF_SPR, leafX, sTop - 4, { d: LEAF[0], m: LEAF[1], l: LEAF[2], h: LEAF[3], s: WOOD[3] }, leafLeft);
        } else if (forageK === 'Berry Twig') {
          for (let q = 0; q < 9; q++) putA(leafX + q, sTop - 1 - (q > 5 ? 1 : 0), hx('#52321e'));
          for (const [bx, by] of [[leafX + 2, sTop - 2], [leafX + 4, sTop - 3], [leafX + 6, sTop - 2], [leafX + 3, sTop - 1]]) {
            putA(bx, by, hx('#c82840')); putA(bx, by - 1, hx('#ff7888'));
          }
        } else if (forageK === 'Blossom') {
          const fx = leafX + 5, fy = sTop - 2;
          for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) putA(fx + dx, fy + dy, hx('#ffae48'));
          putA(fx, fy, hx('#a83c18')); putA(fx, fy - 1, hx('#ffe888')); putA(fx - 3, fy, LEAF[2]); putA(fx + 3, fy, LEAF[2]);
        } else { // Sugar Cube
          const sx = leafX + 3, sy = sTop - 4;
          rect(g, sx, sy, 5, 4, hx('#f4f2ec'));
          for (let x = sx; x < sx + 5; x++) putA(x, sy, WHITE);
          for (let y = sy; y < sy + 4; y++) putA(sx + 4, y, hx('#c8c4bc'));
          putA(sx + 1, sy + 1, WHITE);
        }
        // falling crumbs
        for (let q = crumbs.length - 1; q >= 0; q--) {
          const c = crumbs[q];
          if (c.gone) { crumbs.splice(q, 1); continue; }
          const gy = surf[c.x] - heapH[c.x] - 1;
          if (!c.landed) { c.vy += 40 * dt; c.y += c.vy * dt; if (c.y >= gy) { c.y = gy; c.landed = true; } }
          const cy = Math.round(c.y); putA(c.x, cy, CRUMB[1]); putA(c.x + 1, cy, CRUMB[0]); putA(c.x, cy - 1, CRUMB[2]); putA(c.x + 1, cy - 1, CRUMB[1]);
        }
        // ants below
        for (const a of under) {
          const rm = a.home && rooms[(a.k >> 1) % rooms.length];
          if (rm && p >= rm.t) {
            const span = Math.max(0.5, rm.rx - 2.5), ph = K.hash(a.k, 5, seed) * TAU, sp = 0.45 + 0.2 * K.hash(a.k, 6, seed);
            const u = Math.sin(t * sp + ph), x = Math.round(rm.x + span * u), dir = Math.cos(t * sp + ph) >= 0 ? 1 : -1;
            drawAnt(x + dir * 2, rm.fl - 1, false, dir, Math.floor(t * 6), 0, Math.abs(Math.cos(t * sp + ph)) >= 0.25);
            continue;
          }
          let route = routes[a.r % routes.length], fr = frontIdx(route, p);
          if (a.idx < 0) { if (fr < 1) continue; a.idx = K.hash(a.k, a.gait, seed) * fr; a.dir = K.hash(a.gait, 7, seed) < 0.5 ? 1 : -1; a.load = a.dir < 0 ? 3 : (K.hash(a.gait, 8, seed) < 0.5 ? 1 : 0); }
          if (fr < 1) { a.idx = -1; continue; }
          if (a.wait > 0) a.wait -= dt;
          else {
            a.idx += a.dir * 3 * dt;
            if (a.dir > 0 && a.idx >= fr) { a.idx = fr; a.dir = -1; a.wait = 1.0; a.load = 3; }
            else if (a.dir < 0 && a.idx <= 0) {
              a.idx = 0; a.dir = 1; a.wait = 0.8; a.gait++;
              a.load = K.hash(a.gait, a.k, seed) < 0.45 ? 1 : 0;
              const opts = routes.filter(rr => frontIdx(rr, p) >= 4), pick = opts[Math.floor(K.hash(a.gait, 11, seed) * opts.length)];
              if (pick) a.r = routes.indexOf(pick);
            }
          }
          route = routes[a.r % routes.length]; fr = Math.max(0, frontIdx(route, p)); a.idx = Math.min(a.idx, fr);
          const ci = clamp(Math.round(a.idx), 0, fr), h = route[ci], ah = route[clamp(ci + 2, 0, fr)], bh = route[clamp(ci - 2, 0, fr)];
          const dx = ah.x - bh.x, dy = ah.y - bh.y, vert = Math.abs(dy) > Math.abs(dx);
          const face = (vert ? Math.sign(dy) : Math.sign(dx)) * a.dir || a.dir;
          drawAnt(h.x, h.y, vert, face, Math.floor(a.idx * 2), a.load, a.wait <= 0);
        }
        // ants on top
        for (const a of top) {
          a.step += dt * 6;
          if (a.hid > 0) { a.hid -= dt; continue; }
          const door = ents[a.ent % ents.length];
          if (a.mode !== 'toCrumb' && !a.load) { const c = crumbs.find(cc => cc.landed && !cc.claimed); if (c) { c.claimed = true; a.mode = 'toCrumb'; a.c = c; } }
          const tx = a.mode === 'toLeaf' ? leafX + (leafLeft ? 3 : 6) : a.mode === 'toCrumb' ? a.c.x - a.flip : door.x;
          const dx = tx - a.x; let walking = true;
          if (Math.abs(dx) < 0.6) {
            walking = false;
            if (a.mode === 'toLeaf') { a.load = 2; a.mode = 'toDoor'; }
            else if (a.mode === 'toCrumb') { a.c.gone = true; a.c = null; a.load = 1; a.mode = 'toDoor'; }
            else { a.load = 0; a.mode = 'toLeaf'; a.hid = 1.2; a.ent++; }
          } else { a.flip = Math.sign(dx); a.x += a.flip * Math.min(Math.abs(dx), 3.2 * dt); }
          const x = clamp(Math.round(a.x), ix0 + 1, ix1 - 1);
          drawAnt(x, surf[x] - heapH[x] - 2, false, a.flip, Math.floor(a.step), a.load, walking);
        }
        // Lab Glass depth ruler ticks on right edge
        if (tankName === 'Lab Glass') {
          for (let y = sTop; y <= iy1; y += 3) {
            putA(ix1, y, WHITE); if ((y - sTop) % 6 === 0) putA(ix1 - 1, y, hx('#d0e0f0'));
          }
        }
        // falling excavated sand grains & glass-tap ripples
        for (let q = grains.length - 1; q >= 0; q--) {
          const gr = grains[q]; gr.age += dt; gr.x += gr.vx * dt; gr.vy += 26 * dt; gr.y += gr.vy * dt;
          if (gr.age > 0.7 || gr.y > iy1) { grains.splice(q, 1); continue; }
          putA(Math.round(gr.x), Math.round(gr.y), gr.col);
        }
        for (let q = tapRings.length - 1; q >= 0; q--) {
          const tr = tapRings[q]; tr.age += dt;
          if (tr.age > 0.7) { tapRings.splice(q, 1); continue; }
          ring(g, tr.x, tr.y, 1.5 + tr.age * 8, WHITE, (1 - tr.age / 0.7) * 0.75);
        }
        // glass reflection streak
        for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) {
          const s = (x - ix0) + (y - iy0) - 8;
          if (s < 0 || s > 3 || s === 2 || y > iy0 + 14) continue;
          const i = y * n + x; d[i] = mix(d[i], SKY[3], s === 3 ? 0.18 : 0.3);
        }

        // Extra diversity: Buried Treasure embedded visibly in the deep sand strata
        {
          const bx = clamp(Math.round(ix0 + (ix1 - ix0) * 0.74), ix0 + 4, ix1 - 4);
          const by = clamp(iy1 - 5, sTop + 8, iy1 - 2);
          if (burK === 'Ammonite Fossil') {
            putA(bx - 1, by - 1, hx('#d8ccb8')); putA(bx, by - 1, hx('#f0e6d4')); putA(bx + 1, by - 1, hx('#b8aa94'));
            putA(bx - 1, by, hx('#f0e6d4')); putA(bx, by, hx('#7e7060')); putA(bx + 1, by, hx('#d8ccb8'));
            putA(bx, by + 1, hx('#b8aa94'));
          } else if (burK === 'Tiny Coin') {
            putA(bx, by - 1, hx('#ffe668')); putA(bx - 1, by, hx('#d89c24')); putA(bx, by, hx('#fff4b0')); putA(bx + 1, by, hx('#b47818')); putA(bx, by + 1, hx('#c88e20'));
          } else if (burK === 'Crystal Shard') {
            putA(bx, by - 2, hx('#d8f4ff')); putA(bx, by - 1, hx('#7cd8f4')); putA(bx - 1, by, hx('#48a4cc')); putA(bx + 1, by, hx('#a8ecff'));
          } else if (burK === 'Acorn Cap') {
            putA(bx, by - 1, hx('#5c341a')); putA(bx - 1, by, hx('#7e4c28')); putA(bx, by, hx('#a46a3a')); putA(bx + 1, by, hx('#7e4c28')); putA(bx, by + 1, hx('#c89248'));
          } else {
            putA(bx - 1, by, PEB[1]); putA(bx, by, PEB[2]); putA(bx + 1, by, PEB[0]);
          }
        }

        // Extra diversity: Desk prop along the foreground desk below the tank
        if (deskK !== 'Clean') {
          const dy0 = Math.min(n - 3, fb + 3);
          if (deskK === 'Magnifying Glass') {
            const mx0 = clamp(fx0 + 7, 5, n - 10);
            K.ell(g, mx0, dy0, 2.3, 2.0, (x, y, nx, ny) => nx * nx + ny * ny > 0.45 ? hx('#c8983c') : hx('#a4d8f0'));
            putA(mx0 + 3, dy0 + 1, hx('#6a3c1e')); putA(mx0 + 4, dy0 + 1, hx('#8c5228')); putA(mx0 + 5, dy0 + 2, hx('#522c14'));
          } else if (deskK === 'Field Notes') {
            const nx0 = clamp(fx1 - 11, 4, n - 10);
            rect(g, nx0, dy0 - 1, 8, 4, hx('#f0e6ce'));
            rect(g, nx0 + 1, dy0, 5, 1, hx('#9a8c76')); rect(g, nx0 + 1, dy0 + 2, 4, 1, hx('#9a8c76'));
          } else if (deskK === 'Specimen Jar') {
            const jx0 = clamp(fx1 - 6, 4, n - 6);
            rect(g, jx0, dy0 - 2, 4, 4, hx('#9ec8d8')); putA(jx0 + 1, dy0 - 2, WHITE);
            rect(g, jx0, dy0 - 3, 4, 1, hx('#b07842')); putA(jx0 + 2, dy0, hx('#5a9c46'));
          } else if (deskK === 'Brass Ruler') {
            const rx0 = clamp(fx0 + 6, 3, n - 18);
            rect(g, rx0, dy0, 14, 2, hx('#d4a238'));
            for (let q = 0; q < 14; q += 2) putA(rx0 + q, dy0, hx('#7e5614'));
          }
        }

        // Rare Find (Standard prints only): Tier 1 Amber Nugget / Tier 2 Queen Ant
        if (rf.tier === 1) {
          // Glowing honey-gold prehistoric Amber Nugget embedded in the sand strata!
          const ax = clamp(Math.round(ix0 + (ix1 - ix0) * 0.28), ix0 + 4, ix1 - 4);
          const ay = clamp(iy1 - 6, sTop + 8, iy1 - 3);
          rect(g, ax - 2, ay - 1, 5, 3, hx('#d87c18'));
          rect(g, ax - 1, ay - 2, 3, 1, hx('#ffa828'));
          putA(ax - 1, ay - 1, hx('#ffe264')); putA(ax, ay - 1, hx('#fff8b8'));
          putA(ax, ay, hx('#422010')); // tiny ancient speck inside amber!
          putA(ax + 1, ay + 1, hx('#9c4a10'));
          if (Math.sin(t * 4.2) > 0.2) putA(ax - 1, ay - 2, WHITE);
        } else if (rf.tier === 2) {
          // Majestic golden-crowned Queen Ant with shimmering translucent wings in a royal chamber!
          const qrm = rooms.length ? rooms[rooms.length - 1] : { x: Math.round((ix0 + ix1) / 2), fl: iy1 - 2 };
          const qx = clamp(Math.round(qrm.x), ix0 + 4, ix1 - 5);
          const qy = clamp(Math.round(qrm.fl - 1), sTop + 4, iy1 - 2);
          const antW = (Math.floor(t * 6) & 1);
          // Royal larger segmented amber-crimson body
          putA(qx - 3, qy, hx('#7a1c14')); putA(qx - 2, qy, hx('#b8341c')); putA(qx - 2, qy - 1, hx('#e0682c'));
          putA(qx - 1, qy, hx('#962418')); putA(qx, qy, hx('#c84420')); putA(qx + 1, qy, hx('#962418'));
          putA(qx + 2, qy, hx('#7a1c14')); // head
          putA(qx + 3, qy - 1 + antW, hx('#e08a34')); // antennae
          // Shimmering translucent royal wings + tiny golden crown!
          putA(qx - 2, qy - 2, hx('#e0f4ff')); putA(qx - 1, qy - 2, WHITE); putA(qx, qy - 2, hx('#c4e8ff'));
          putA(qx + 1, qy - 2, hx('#ffd644')); putA(qx + 2, qy - 2, hx('#fff498')); // tiny gold crown!
          if (Math.sin(t * 4.5) > 0.3) putA(qx + 2, qy - 3, WHITE);
        }
      };
    },
  });
})();

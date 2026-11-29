// Daily issue: from collections-replacements/lab/public/js/p78-festive.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Festive: winter feast-days as chunky pixel art, each a close little scene lit by its own small lights
// (strings of coloured bulbs over a snowy street, a candle behind boiled-sweet windows, paper lanterns at dusk).
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Festive' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line, poly, rgb } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pal = a => a.map(hx);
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
  // a seeded choice; the opening variation keeps its home look (R is drawn either way, so later draws line up)
  const choose = (R, g, home, opts) => { const v = R.pick(opts); return g.home ? home : v; };
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  // pre-outline a string sprite with '_' so blitting costs ~0.005 ms per frame instead of full-grid commit
  function sprOut(rows) {
    const h = rows.length, w = rows[0].length, out = [];
    const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h && rows[y][x] !== '.');
    for (let y = -1; y <= h; y++) {
      let s = '';
      for (let x = -1; x <= w; x++) {
        if (at(x, y)) s += rows[y][x];
        else s += (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) ? '_' : '.';
      }
      out.push(s);
    }
    return K.spr(out);
  }
  // a vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp, x0 = 0, x1 = L.n) {
    const { n, d } = L, k = ramp.length - 1;
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / (y1 - y0) * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      for (let x = Math.max(0, x0); x < Math.min(n, x1); x++) d[y * n + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  // light is added, never mixed toward grey
  function addc(c, l, k) {
    let r = (c & 255) + ((l & 255) * k) | 0; if (r > 255) r = 255;
    let g = (c >> 8 & 255) + ((l >> 8 & 255) * k) | 0; if (g > 255) g = 255;
    let b = (c >> 16 & 255) + ((l >> 16 & 255) * k) | 0; if (b > 255) b = 255;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  // a stepped halo's cells and weights, precomputed once (sy squashes it into a pool)
  function halo(n, cx, cy, r, steps = 4, sy = 1) {
    const idx = [], w = [];
    for (let y = Math.max(0, Math.floor(cy - r * sy)); y <= Math.min(n - 1, Math.ceil(cy + r * sy)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
      const v = 1 - Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / sy) / r;
      if (v > 0) { idx.push(y * n + x); w.push(Math.ceil(v * steps) / steps); }
    }
    return { idx: Int32Array.from(idx), w: Float32Array.from(w) };
  }
  function shine(g, H, col, a) { const { d } = g, { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = addc(d[idx[k]], col, w[k] * a); }
  // a small additive glow: a stencil of offsets and stepped weights made once (centre at ox, oy within cell 0, 0)
  function stencil(r, ox = 0.5, oy = 0.5) {
    const o = [], w = [];
    for (let y = Math.floor(oy - r); y <= Math.ceil(oy + r); y++) for (let x = Math.floor(ox - r); x <= Math.ceil(ox + r); x++) {
      const v = 1 - Math.hypot(x + 0.5 - ox, y + 0.5 - oy) / r;
      if (v > 0) { o.push(x, y); w.push(Math.ceil(v * 3) / 3); }
    }
    return { o: Int8Array.from(o), w: Float32Array.from(w) };
  }
  function spark(g, x0, y0, S, col, a) {
    const { n, d } = g, { o, w } = S;
    for (let k = 0; k < w.length; k++) { const x = x0 + o[2 * k], y = y0 + o[2 * k + 1]; if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = addc(d[y * n + x], col, w[k] * a); }
  }
  const over = (g, L) => { const { d } = g, s = L.d; for (let i = 0; i < s.length; i++) if (s[i]) d[i] = s[i]; };
  // falling snow (or sugar): far flakes one cell, near ones a crisp grain
  function flakes(R, n, count) { const a = []; for (let k = 0; k < count; k++) a.push({ x0: R() * n, y0: R() * n, v: R.range(2.2, 4.6), ph: R.range(0, TAU), near: k % 3 === 0 }); return a; }
  function fall(g, F, t, near, wind, cFar, cNear, yTop = 0, yBot = g.n, twoPx = true) {
    const { n } = g, h = yBot - yTop + 4;
    for (const f of F) {
      if (f.near !== near) continue;
      const v = f.v * (near ? 1.25 : 1), y = yTop + ((f.y0 + v * t) % h) - 2, x = (((f.x0 + wind * t * (near ? 2.6 : 1.8) + Math.sin(t * 0.9 + f.ph) * (near ? 1.8 : 1.2)) % n) + n) % n;
      if (y >= yBot) continue;
      put(g, x, y, cNear || cFar);
      if (near && twoPx) put(g, x + 1, y, cFar);
    }
  }

  // ---------------------------------------------------------------- Christmas Lights
  // bulb colours: each is [off, dim, lit, core] — never #1afe49 or #000
  const bulb = h => { const c = hx(h); return [mix(c, hx('#121028'), 0.68), mix(c, hx('#121028'), 0.32), c, mix(c, hx('#fffdf2'), 0.65)]; };
  const CL_SETS = {
    Classic: ['#ff4548', '#ffc43e', '#2ec486'].map(bulb),
    'Warm Gold': ['#ffe290', '#ffba4a', '#e87c36'].map(bulb),
    Candy: ['#ff4458', '#fff0e8', '#ff84a2'].map(bulb),
    'Ice Blue': ['#5cb8ff', '#e6f4ff', '#8e94ff'].map(bulb),
    Jewel: ['#f04cb0', '#ffcb48', '#38ccd2'].map(bulb),
  };
  const CL_SKIES = {
    'Clear Night': { sky: pal(['#070a22', '#0b1030', '#13173e', '#1d1e4a', '#282556', '#352c60']), amb: hx('#12183a'), snow: 24, stars: 16, moon: true, aurora: false, blizzard: false },
    'Dusk Glow': { sky: pal(['#101234', '#1d1944', '#312352', '#4c305d', '#6d4064', '#8e5468']), amb: hx('#241c3c'), snow: 20, stars: 8, moon: true, aurora: false, blizzard: false },
    Blizzard: { sky: pal(['#0e122a', '#141a36', '#1c2344', '#252d50', '#30385c', '#3c4366']), amb: hx('#181f3c'), snow: 54, stars: 0, moon: false, aurora: false, blizzard: true },
    'Northern Lights': { sky: pal(['#05081a', '#080e28', '#0d1636', '#141e42', '#1c274e', '#253158']), amb: hx('#0d1936'), snow: 18, stars: 22, moon: false, aurora: true, blizzard: false },
    'Starry Frost': { sky: pal(['#06091e', '#0a102e', '#11183c', '#1a224a', '#242c58', '#303664']), amb: hx('#10183a'), snow: 22, stars: 28, moon: true, aurora: false, blizzard: false },
  };
  const CL_WALLS = ['#522630', '#26444a', '#442e4e', '#54402c', '#2b3656', '#4e2c38'];
  const CL_PATTERNS = ['Chase', 'Twinkle', 'Wave', 'Sparkle'];
  const WALK_TOP = ['...b...', '..hhh..', '.hhhhh.', '.kkfff.', '.kffff.', '..fff..', '.sssss.', '.ccccss', 'cccccs.', 'cdcccc.', 'cdcccc.', '.cccc..', '.cccc..'];
  const WALKER = [WALK_TOP.concat(['.l..l..', 'oo..oo.']), WALK_TOP.concat(['..ll...', '..oo...'])].map(sprOut);
  const CAROL_SPR = sprOut(['..hhh..', '.hhhhh.', '.kffff.', '..fff..', '.sssss.', 'ccbwbcc', 'ccbwbcc', '.ccccc.', '.ccccc.', '..l.l..', '.oo.oo.']);
  const SNOWMAN_SPR = sprOut(['..hhh..', '.hhhhh.', '..www..', '.wkwnw.', '..www..', '.sssss.', '.wwkww.', 'wwwwwww', 'wwwwwkw', '.wwwww.']);
  const SLEIGH_SPR = sprOut(['........g.', '.r.....rg.', '.rr...rrr.', '.rrrrrrrr.', 'rrrrrrrrr.', '..k....k..', 'kkkkkkkkkk']);
  const DEER_SPR = sprOut(['a..a....', '.aa.....', '.hh.....', 'hhh.....', '..hb....', '..bbbbb.', '..bbbbb.', '..b...b.', '..b...b.']);
  const COATS = ['#46284e', '#224238', '#562628', '#624c32', '#26365c'];
  const KNITS = ['#e8443e', '#eae6f2', '#ffc23e', '#36b87a', '#e8443e', '#eae6f2'];

  const S_BIG = stencil(4.2, 1, 2), S_SMALL = stencil(2.2), S_STAR = stencil(6.5), S_LANT = stencil(7.5), S_SPARK = stencil(3.2);

  // ---- Legendary 1: Glass Bauble (Blown-glass Christmas ornament world)
  function makeCLBauble(R, g, leg) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const glassK = LR.pick(['Ruby', 'Cobalt', 'Emerald', 'Champagne']);
    const crownK = LR.pick(['Filigree', 'Ribbon', 'Bell']);
    const glitK = LR.pick(['Gold Leaf', 'Silver Frost', 'Aurora Dust']);
    T(g, 'Glass', glassK); T(g, 'Crown', crownK); T(g, 'Glitter', glitK);

    const GLASS = {
      Ruby: { out: pal(['#1a0812', '#2c0e1c', '#421628']), rim: hx('#ff6e82'), tint: hx('#48142a'), bok: hx('#ff9488'), sky: pal(['#12081c', '#1e0e2e', '#2e1640', '#442052']) },
      Cobalt: { out: pal(['#070c22', '#0d1638', '#16224e']), rim: hx('#78c4ff'), tint: hx('#12285a'), bok: hx('#82d0ff'), sky: pal(['#08102c', '#0e1a44', '#18285c', '#243a74']) },
      Emerald: { out: pal(['#061818', '#0c2824', '#143c32']), rim: hx('#58d4a4'), tint: hx('#103e34'), bok: hx('#ffe28a'), sky: pal(['#061a24', '#0c2a34', '#143c44', '#205256']) },
      Champagne: { out: pal(['#18101c', '#261a28', '#382634']), rim: hx('#ffe098'), tint: hx('#483424'), bok: hx('#ffd882'), sky: pal(['#141028', '#221a3a', '#34264e', '#4c3662']) },
    }[glassK];
    const GLIT = {
      'Gold Leaf': [hx('#ffd060'), hx('#fff2b0'), hx('#ff9c3a')],
      'Silver Frost': [hx('#b8dcff'), hx('#f0f8ff'), hx('#88b2f0')],
      'Aurora Dust': [hx('#68d8c8'), hx('#f4b4ff'), hx('#ffe898')],
    }[glitK];
    const ink = hx('#0c0a18'), gold = pal(['#6a4218', '#a87028', '#e4a840', '#ffe48a', '#fff8d4']);
    const SN = pal(['#384674', '#566494', '#7e8ab8', '#b4bce0', '#e4e8f8']);
    const cx = 25, cy = 27.5, rad = 20.5;
    const treeOff = LR.pick([-6, -1, 5]), bulbSet = LR.pick([CL_SETS.Classic, CL_SETS['Warm Gold'], CL_SETS['Ice Blue'], CL_SETS.Jewel]);
    const hShift = LR.int(0, 2), swagY = LR.int(-13, -10);
    const bg = K.layer(n);
    // dark evergreen boughs & festive bokeh outside the bauble
    grad(bg, 0, n, GLASS.out);
    for (let k = 0; k < 14; k++) {
      const bx = LR.int(1, n - 2), by = LR.int(1, n - 2);
      if (Math.hypot(bx - cx, by - cy) > rad - 1) spark(bg, bx, by, S_SPARK, GLASS.bok, LR.range(0.18, 0.42));
    }
    // evergreen pine needles peeking in at top corners
    const PINE = pal(['#0a2220', '#163c32', '#265a44']);
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k < 7; k++) {
        const x0 = s < 0 ? 0 : n - 1, y0 = 2 + k * 2;
        line(bg, x0, y0, x0 - s * (8 + (k % 3) * 3), y0 + 4 + (k & 1) * 2, (x, y, i) => put(bg, x, y, PINE[i % 3]));
      }
    }
    // sphere mask + interior winter town scene
    const inBall = new Uint8Array(n * n);
    const bulbs = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.hypot(dx, dy);
      if (rr <= rad) {
        inBall[y * n + x] = 1;
        const v = clamp((y - (cy - rad)) / (rad * 1.4), 0, 0.999);
        const si = Math.min(GLASS.sky.length - 1, Math.floor(v * GLASS.sky.length));
        bg.d[y * n + x] = GLASS.sky[si];
      }
    }
    // tiny curved snowy ground inside globe
    for (let y = Math.floor(cy + 8); y < n; y++) for (let x = 0; x < n; x++) {
      if (!inBall[y * n + x]) continue;
      const curve = Math.pow((x - cx) / rad, 2) * 3.5;
      if (y >= cy + 9 + curve) bg.d[y * n + x] = y > cy + 14 ? SN[1] : y > cy + 11 ? SN[2] : SN[3];
    }
    // miniature village gables inside globe
    const townY = Math.round(cy + 10);
    const hcols = [hx('#4e2a38'), hx('#2e4456'), hx('#583a30')];
    const hlist = [
      { x: cx - 15, w: 9, h: 9 + (hShift === 0 ? 2 : 0), c: hcols[hShift % 3] },
      { x: cx - 6, w: 10, h: 11 + (hShift === 1 ? 2 : 0), c: hcols[(hShift + 1) % 3] },
      { x: cx + 4, w: 10, h: 10 + (hShift === 2 ? 2 : 0), c: hcols[(hShift + 2) % 3] },
    ];
    for (const H of hlist) {
      const mid = Math.round(H.x + H.w / 2), top = townY - H.h;
      for (let y = top; y < townY; y++) for (let x = H.x; x < H.x + H.w; x++) {
        if (!inBall[y * n + x]) continue;
        if (y < top + 4 && Math.abs(x - mid) > (y - top) * 1.2 + 1) continue;
        bg.d[y * n + x] = H.c;
      }
      // glowing warm windows
      for (let wx = H.x + 2; wx < H.x + H.w - 2; wx += 3) {
        const wy = townY - 5;
        if (inBall[wy * n + wx]) { rect(bg, wx, wy, 2, 2, hx('#ffd468')); shine(bg, halo(n, wx + 1, wy + 1, 3), hx('#ffa638'), 0.25); }
      }
      // roof snow cap
      line(bg, H.x, top + 4, mid, top, (x, y) => { if (inBall[y * n + x]) put(bg, x, y, SN[4]); });
      line(bg, mid, top, H.x + H.w - 1, top + 4, (x, y) => { if (inBall[y * n + x]) put(bg, x, y, SN[3]); });
    }
    // miniature Christmas tree inside the bauble
    const tx = cx + treeOff, tyTop = Math.round(cy - 9), tyBot = Math.round(cy + 12);
    const TR = pal(['#0a2224', '#143c34', '#225842', '#347652']);
    for (let k = 0; k < 4; k++) {
      const y0 = tyTop + 2 + k * 4, y1 = y0 + 5, hw = 2 + k * 1.9;
      for (let y = y0; y <= y1; y++) {
        const u = (y - y0) / (y1 - y0), half = Math.round(1 + u * hw);
        for (let x = tx - half; x <= tx + half; x++) {
          if (!inBall[y * n + x]) continue;
          bg.d[y * n + x] = x < tx ? TR[2] : TR[1];
        }
      }
      for (let q = -1; q <= 1; q++) {
        const bx = Math.round(tx + q * (1 + k * 1.1)), by = y0 + 3 + (q === 0 ? 1 : 0);
        if (inBall[by * n + bx]) bulbs.push({ x: bx, y: by, i: bulbs.length, c: bulbSet[bulbs.length % bulbSet.length], s: 1 });
      }
    }
    // arcing festoon garland inside the upper bauble
    for (let x = cx - 15; x <= cx + 15; x += 4) {
      const u = (x - (cx - 15)) / 30, y = Math.round(cy + swagY + 4 * u * (1 - u) * 5);
      if (inBall[y * n + x]) bulbs.push({ x, y, i: bulbs.length, c: bulbSet[bulbs.length % bulbSet.length], s: 2 });
    }
    // glass sphere rim shading + curved specular highlights
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.hypot(dx, dy);
      if (rr > rad - 1.8 && rr <= rad + 0.9) {
        const rimA = Math.atan2(dy, dx);
        bg.d[y * n + x] = rr > rad ? ink : (rimA < -0.5 && rimA > -2.5 ? mix(GLASS.rim, hx('#fffcf2'), 0.45) : mix(GLASS.rim, GLASS.tint, 0.55));
      } else if (rr < rad - 1.8 && rr > rad - 4.6) {
        const ang = Math.atan2(dy, dx);
        if (ang > -2.55 && ang < -1.55) bg.d[y * n + x] = mix(bg.d[y * n + x], hx('#fffef6'), 0.52);
        else if (ang > 0.35 && ang < 1.15) bg.d[y * n + x] = mix(bg.d[y * n + x], GLASS.rim, 0.28);
      }
    }
    // bauble crown cap & hanger at top
    rect(bg, cx - 4, 4, 9, 4, gold[1]); rect(bg, cx - 4, 4, 9, 1, gold[3]); rect(bg, cx - 3, 5, 2, 2, gold[4]);
    rect(bg, cx - 5, 7, 11, 1, gold[0]);
    // ring / hanger loop
    rect(bg, cx - 2, 1, 5, 1, gold[3]); put(bg, cx - 2, 2, gold[2]); put(bg, cx + 2, 2, gold[2]); put(bg, cx - 2, 3, gold[1]); put(bg, cx + 2, 3, gold[1]);
    if (crownK === 'Ribbon') {
      const rc = hx('#d83244'), rl = hx('#ff7280');
      poly(bg, [cx - 3, 5, cx - 10, 2, cx - 9, 8], rc); poly(bg, [cx + 3, 5, cx + 10, 2, cx + 9, 8], rc);
      line(bg, cx - 4, 5, cx - 9, 3, rl); line(bg, cx + 4, 5, cx + 9, 3, rl);
    } else if (crownK === 'Bell') {
      K.ell(bg, cx - 6, 6, 2.2, 2.2, gold[2]); put(bg, cx - 7, 5, gold[4]);
      K.ell(bg, cx + 6, 6, 2.2, 2.2, gold[2]); put(bg, cx + 5, 5, gold[4]);
    } else {
      for (let x = cx - 3; x <= cx + 3; x += 2) put(bg, x, 6, gold[4]);
    }

    const glits = [];
    for (let k = 0; k < 34; k++) glits.push({ a: LR.range(0, TAU), r: LR.range(3, rad - 3), vr: LR.range(0.5, 1.3), ph: LR.range(0, TAU), ci: k % 3 });
    const waves = [], trail = [];
    let shakeT = -10, tapCnt = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        shakeT = t;
        waves.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapCnt++ });
        if (waves.length > 4) waves.shift();
      }
      if (g.input.down && g.input.inside) {
        trail.push({ x: g.input.x * n, y: g.input.y * n, t0: t });
        if (trail.length > 14) trail.shift();
      }
      d.set(bg.d);
      const shake = Math.max(0, 1 - (t - shakeT) * 0.55);
      // live glowing bulbs inside bauble
      for (const B of bulbs) {
        let lv = ((B.i - Math.floor(t * 4)) % 3 + 3) % 3 === 0 ? 0.5 : 1;
        for (const w of waves) {
          const r = (t - w.t0) * 26, dd = Math.abs(Math.hypot(B.x - w.x, B.y - w.y) - r);
          if (dd < 5 && t - w.t0 < 1.8) lv = 1.6;
        }
        spark(g, B.x, B.y, S_SMALL, B.c[2], 0.32 * Math.min(1.4, lv));
        put(g, B.x, B.y, lv > 1.2 ? hx('#fffdf2') : lv > 0.7 ? B.c[3] : B.c[2]);
      }
      // star on top of mini tree
      const st = 0.5 + 0.5 * Math.sin(t * 2.5);
      spark(g, tx, tyTop, S_STAR, hx('#ffc44a'), 0.34 + 0.18 * st + shake * 0.25);
      rect(g, tx - 1, tyTop - 1, 3, 3, hx('#ffe696'));
      put(g, tx, tyTop - 2, hx('#ffc440')); put(g, tx, tyTop + 2, hx('#ffc440'));
      put(g, tx - 2, tyTop, hx('#ffc440')); put(g, tx + 2, tyTop, hx('#ffc440'));
      put(g, tx, tyTop, hx('#fffef4'));
      // swirling glitter inside bauble
      for (const m of glits) {
        const spin = t * (0.55 + shake * 2.4) * m.vr + m.a;
        const gx = Math.round(cx + Math.cos(spin) * m.r);
        const gy = Math.round(cy + Math.sin(spin * 0.8 + m.ph) * m.r * 0.82);
        if (gx >= 0 && gy >= 0 && gx < n && gy < n && inBall[gy * n + gx]) {
          const tw = Math.sin(t * 5 + m.ph) > -0.2;
          put(g, gx, gy, tw ? GLIT[m.ci] : mix(GLIT[m.ci], GLASS.sky[1], 0.45));
        }
      }
      // tap sparkle burst
      for (const w of waves) {
        const dt = t - w.t0; if (dt < 0 || dt > 1.7) continue;
        const fade = 1 - dt / 1.7;
        for (let k = 0; k < 12; k++) {
          const ang = k * TAU / 12 + K.hash(k, w.id, seed) * 0.4, rr = dt * 13 + 2;
          const px = Math.round(w.x + Math.cos(ang) * rr), py = Math.round(w.y + Math.sin(ang) * rr);
          put(g, px, py, fade > 0.45 ? GLIT[k % 3] : GLASS.rim);
        }
      }
      // drag glass gleam trail
      for (const tr of trail) {
        const dt = t - tr.t0; if (dt > 1.0) continue;
        const f = 1 - dt;
        spark(g, Math.round(tr.x), Math.round(tr.y), S_SPARK, GLASS.rim, 0.35 * f);
        put(g, Math.round(tr.x), Math.round(tr.y), hx('#fffcf0'));
      }
    };
  }

  // ---- Legendary 2: Orbital Solstice (Zero-G Orbital Horizon over a curved glowing planetary limb)
  function makeCLOrbital(R, g, leg) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const atmoK = LR.pick(['Cerulean Limb', 'Solar Eclipse', 'Nebula Rose']);
    const orbitK = LR.pick(['Ringed Horizon', 'Twin Moons', 'Comet Arc']);
    const arrayK = LR.pick(['Floating Spire', 'Twin Beacons', 'Halo Ring']);
    T(g, 'Atmosphere', atmoK); T(g, 'Orbit', orbitK); T(g, 'Array', arrayK);

    const OP = {
      'Cerulean Limb': {
        space: pal(['#040718', '#070d26', '#0b1538', '#11204c']),
        planet: pal(['#05081a', '#09102a', '#0f1a3e']),
        atmo: pal(['#164488', '#2c84d4', '#66ccff', '#c8f2ff', '#f2fdff']),
        neb: hx('#24387c'), glow: hx('#58c8ff'),
        city: [hx('#ffc85a'), hx('#ff9442'), hx('#7ce0ff')],
        bulbs: CL_SETS['Warm Gold'].concat(CL_SETS['Ice Blue']),
        star: pal(['#ffae36', '#ffd868', '#fff4b8', '#fffef4']),
        tree: pal(['#0c1e3c', '#183862', '#2c5c8e', '#5ca4d8']),
      },
      'Solar Eclipse': {
        space: pal(['#080614', '#100b22', '#1a1234', '#261a48']),
        planet: pal(['#0a0614', '#140c20', '#201430']),
        atmo: pal(['#8a2a1c', '#d85c24', '#ffaa38', '#ffe284', '#fffbe4']),
        neb: hx('#4a2048'), glow: hx('#ffaa3c'),
        city: [hx('#ffe07c'), hx('#ff8444'), hx('#ffa8c8')],
        bulbs: CL_SETS.Classic.concat(CL_SETS['Warm Gold']),
        star: pal(['#ff9c2c', '#ffd262', '#fff2b0', '#fffef4']),
        tree: pal(['#1a142c', '#342444', '#5c3c58', '#a8685c']),
      },
      'Nebula Rose': {
        space: pal(['#09061a', '#120b2c', '#1e1244', '#2c1a5c']),
        planet: pal(['#0a0618', '#140c2c', '#201442']),
        atmo: pal(['#6c1e6e', '#b83c98', '#f272c4', '#ffc0e8', '#fff2fa']),
        neb: hx('#3a1e6e'), glow: hx('#f474c8'),
        city: [hx('#78e4ff'), hx('#ffd872'), hx('#ff88cc')],
        bulbs: CL_SETS.Jewel.concat(CL_SETS['Ice Blue']),
        star: pal(['#ffbc48', '#ffe282', '#fff6c8', '#fffef6']),
        tree: pal(['#161238', '#2a225c', '#4c3886', '#8c68be']),
      },
    }[atmoK];

    const bg = K.layer(n);
    grad(bg, 0, n, OP.space);

    // Subtle cosmic nebula wisp sweeping diagonally across deep space
    const nebTilt = LR.pick([-0.45, 0.45]);
    for (let y = 0; y < 38; y++) for (let x = 0; x < n; x++) {
      const band = Math.abs((y - 16) - (x - 25) * nebTilt + Math.sin(x * 0.18 + seed) * 2.5);
      if (band < 6.5) {
        const w = (1 - band / 6.5) * (0.28 + 0.14 * Math.sin(x * 0.25 + y * 0.2 + seed));
        if (w > 0.18 && X.dith4(x, y) < w * 1.4) bg.d[y * n + x] = addc(bg.d[y * n + x], OP.neb, w);
      }
    }

    // Crisp starfield
    const bgStars = [];
    for (let k = 0; k < 34; k++) {
      const sx = LR.int(1, n - 2), sy = LR.int(1, 35);
      const bright = k < 9;
      bgStars.push({ x: sx, y: sy, ph: LR.range(0, TAU), bright });
      bg.d[sy * n + sx] = bright ? OP.atmo[3] : mix(OP.space[2], OP.atmo[2], 0.55);
    }

    // Orbit upper-sky hero motif (Ringed Horizon, Twin Moons, or Comet Arc)
    const motifSide = LR.pick([-1, 1]);
    if (orbitK === 'Ringed Horizon') {
      // Diagonal translucent planetary ring slicing dramatically across deep space
      for (let x = 0; x < n; x++) {
        const u = (x - 25) / 25;
        const ry = Math.round(22 + u * motifSide * 13 + u * u * 3.5);
        for (let dy = -2; dy <= 2; dy++) {
          const y = ry + dy;
          if (y < 2 || y >= 37) continue;
          const col = dy === 0 ? OP.atmo[3] : Math.abs(dy) === 1 ? OP.atmo[1] : OP.atmo[0];
          if (Math.abs(dy) < 2 || ((x + y) & 1) === 0) bg.d[y * n + x] = addc(bg.d[y * n + x], col, dy === 0 ? 0.55 : 0.3);
        }
      }
    } else if (orbitK === 'Twin Moons') {
      const mx = motifSide < 0 ? 9 : 40, my = 9;
      shine(bg, halo(n, mx, my, 6.5), OP.atmo[1], 0.35);
      K.ell(bg, mx, my, 3.8, 3.8, (x, y, nx, ny) => {
        const lit = nx * (-motifSide) - ny * 0.45;
        return lit > 0.25 ? OP.atmo[3] : lit > -0.15 ? OP.atmo[2] : lit > -0.5 ? OP.atmo[0] : OP.space[1];
      });
      const m2x = motifSide < 0 ? 41 : 8, m2y = 12;
      shine(bg, halo(n, m2x, m2y, 3.5), OP.star[0], 0.32);
      K.ell(bg, m2x, m2y, 1.6, 1.6, OP.star[2]);
    } else {
      // Blazing diagonal comet streaking across upper deep space
      const cx0 = motifSide < 0 ? 10 : 39, cy0 = 7;
      for (let k = 1; k <= 20; k++) {
        const tx = Math.round(cx0 - motifSide * k * 1.15), ty = Math.round(cy0 + k * 0.42);
        const f = 1 - k / 21;
        if (tx >= 0 && tx < n && ty >= 0 && ty < 36) {
          bg.d[ty * n + tx] = addc(bg.d[ty * n + tx], OP.atmo[3], 0.65 * f);
          if (ty + 1 < 36 && f > 0.35) bg.d[(ty + 1) * n + tx] = addc(bg.d[(ty + 1) * n + tx], OP.atmo[1], 0.4 * f);
        }
      }
      shine(bg, halo(n, cx0, cy0, 5), OP.atmo[2], 0.48);
      put(bg, cx0, cy0, OP.atmo[4]);
      put(bg, cx0 - motifSide, cy0, OP.atmo[3]);
    }

    // Curved glowing planet horizon sweeping across the lower canvas!
    const pxC = 25 + LR.int(-3, 3), pyC = 86, pRad = 50.5;
    const sunX = 25 + motifSide * 6;
    const inPlanet = new Uint8Array(n * n);
    const cityPts = [];
    for (let y = 26; y < n; y++) for (let x = 0; x < n; x++) {
      const dist = Math.hypot(x + 0.5 - pxC, y + 0.5 - pyC);
      const alt = dist - pRad;
      const sunW = clamp(1 - Math.abs(x - sunX) / 36, 0.35, 1);
      if (alt <= 0) {
        inPlanet[y * n + x] = 1;
        // Dark night-side curved planet surface with atmospheric rim bounce
        if (alt > -1.3) bg.d[y * n + x] = mix(OP.planet[2], OP.atmo[2], 0.52 * sunW);
        else if (alt > -3.5) bg.d[y * n + x] = OP.planet[2];
        else if (alt > -7.5) bg.d[y * n + x] = OP.planet[1];
        else bg.d[y * n + x] = OP.planet[0];
      } else if (alt < 7.5) {
        // Multi-band curved glowing atmospheric limb!
        if (alt < 1.1) bg.d[y * n + x] = sunW > 0.72 ? OP.atmo[4] : OP.atmo[3];
        else if (alt < 2.3) bg.d[y * n + x] = mix(OP.atmo[2], OP.atmo[3], sunW * 0.6);
        else if (alt < 4.2) bg.d[y * n + x] = addc(bg.d[y * n + x], OP.atmo[1], (1 - (alt - 2.3) / 2.4) * 0.75 * sunW);
        else bg.d[y * n + x] = addc(bg.d[y * n + x], OP.atmo[0], (1 - (alt - 4.2) / 3.4) * 0.5 * sunW);
      }
    }
    // Twinkling orbital city-light clusters across the dark planetary curvature
    for (let k = 0; k < 22; k++) {
      const cx = LR.int(3, n - 4), cy = LR.int(38, n - 2);
      if (inPlanet[cy * n + cx]) cityPts.push({ x: cx, y: cy, ci: k % 3, ph: LR.range(0, TAU) });
    }

    // Floating Zero-G Holiday Array (3 drastically different orbital silhouettes!)
    const bulbs = [], treePx = [];
    const starX = 25, starY = arrayK === 'Twin Beacons' ? 12 : 9;
    const ink = hx('#050818');
    const hl = K.layer(n);

    if (arrayK === 'Floating Spire' || arrayK === 'Halo Ring') {
      // Sleek zero-G floating orbital holiday spire suspended cleanly above the horizon!
      const tTop = starY + 2;
      for (let k = 0; k < 4; k++) {
        const y0 = tTop + k * 5, y1 = y0 + 4, hw = 2 + k * 2.5;
        for (let y = y0; y <= y1; y++) {
          const u = (y - y0) / (y1 - y0), half = Math.round(1 + u * hw);
          for (let x = starX - half; x <= starX + half; x++) {
            const edge = Math.abs(x - starX) === half || y === y1;
            const col = y === y1 ? OP.atmo[2] : edge ? OP.tree[3] : x < starX ? OP.tree[2] : OP.tree[1];
            put(hl, x, y, col);
            treePx.push([x, y]);
          }
        }
        // Zero-G glowing festive bulbs along each tier
        for (let q = -1; q <= 1; q++) {
          const bx = Math.round(starX + q * (1.2 + k * 1.35)), by = y0 + 2 + (q === 0 ? 1 : 0);
          bulbs.push({ x: bx, y: by, i: bulbs.length, c: OP.bulbs[bulbs.length % OP.bulbs.length], s: 1, z: 1 });
        }
      }
      // Floating bottom gravity-stabilizer crystal hovering cleanly above the planet limb
      poly(hl, [starX - 2, tTop + 20, starX + 2, tTop + 20, starX, tTop + 22], OP.atmo[2]);
      put(hl, starX, tTop + 21, OP.atmo[4]);
      K.commit(bg, hl, ink);

      if (arrayK === 'Floating Spire') {
        // Sweeping zero-G curved light-festoon arcs tethering the spire to space!
        for (const [xa, ya, xb, yb, sag] of [[2, 13, starX - 4, 17, 4], [starX + 4, 17, n - 3, 12, 4], [4, 24, starX - 7, 25, 3.5], [starX + 7, 25, n - 5, 24, 3.5]]) {
          for (let s = 0; s <= 12; s++) {
            const u = s / 12, x = Math.round(xa + (xb - xa) * u), y = Math.round(ya + (yb - ya) * u + 4 * u * (1 - u) * sag);
            bg.d[y * n + x] = addc(bg.d[y * n + x], OP.atmo[1], 0.45);
            if (s === 3 || s === 7 || s === 10) bulbs.push({ x, y, i: bulbs.length, c: OP.bulbs[bulbs.length % OP.bulbs.length], s: 2, z: 1 });
          }
        }
      } else {
        // Halo Ring: tilted 3D luminous orbital festoon ring circling the floating spire!
        for (let a = 0; a < 44; a++) {
          const th = a * TAU / 44;
          const rx = Math.cos(th) * 16, ry = Math.sin(th) * 5.2;
          const x = Math.round(starX + rx * 0.96 - ry * 0.25), y = Math.round(22 + rx * 0.22 + ry * 0.96);
          const front = Math.sin(th) > -0.15;
          if (x > 1 && x < n - 2 && y > 2 && y < 35) {
            if (front || bg.d[y * n + x] === OP.space[0] || bg.d[y * n + x] === OP.space[1] || bg.d[y * n + x] === OP.space[2]) {
              bg.d[y * n + x] = addc(bg.d[y * n + x], front ? OP.atmo[2] : OP.atmo[0], front ? 0.65 : 0.35);
            }
            if (a % 5 === 0) bulbs.push({ x, y, i: bulbs.length, c: OP.bulbs[bulbs.length % OP.bulbs.length], s: front ? 2 : 1, z: front ? 1 : 0, orb: true, th0: th });
          }
        }
      }
    } else {
      // Twin Beacons: two sleek levitating orbital holiday pylons stringing double zero-G bulb arcs across the horizon!
      for (const bx of [9, 41]) {
        poly(hl, [bx, 11, bx - 3, 26, bx, 30, bx + 3, 26], (x, y) => x < bx ? OP.tree[3] : OP.tree[1]);
        line(hl, bx, 12, bx, 29, OP.atmo[2]);
        put(hl, bx, 11, OP.atmo[4]);
        put(hl, bx, 30, OP.atmo[3]);
      }
      K.commit(bg, hl, ink);
      for (const [ya, yb, sag] of [[15, 15, 6.5], [23, 23, 5.5]]) {
        for (let x = 11; x <= 39; x++) {
          const u = (x - 11) / 28, y = Math.round(ya + (yb - ya) * u + 4 * u * (1 - u) * sag);
          bg.d[y * n + x] = addc(bg.d[y * n + x], OP.atmo[1], 0.38);
          if ((x - 13) % 5 === 0) bulbs.push({ x, y, i: bulbs.length, c: OP.bulbs[bulbs.length % OP.bulbs.length], s: 2, z: 1 });
        }
      }
      // Subtle energy rays linking the beacons to the floating zenith Solstice Star
      line(bg, 9, 12, starX, starY, (x, y) => { if (x % 2 === 0) bg.d[y * n + x] = addc(bg.d[y * n + x], OP.atmo[1], 0.3); });
      line(bg, 41, 12, starX, starY, (x, y) => { if (x % 2 === 0) bg.d[y * n + x] = addc(bg.d[y * n + x], OP.atmo[1], 0.3); });
    }

    // Zero-G floating starlit particles
    const motes = [];
    for (let k = 0; k < 28; k++) {
      motes.push({ x0: LR.range(2, n - 2), y0: LR.range(2, 34), vx: LR.range(-1.4, 1.4), vy: LR.range(-0.9, 0.9), ph: LR.range(0, TAU), big: k < 8 });
    }
    const pulses = [], trail = [];
    let flareT = -10, tapId = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        flareT = t;
        pulses.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapId++ });
        if (pulses.length > 5) pulses.shift();
      }
      const down = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      if (down) {
        trail.push({ x: mx, y: my, t0: t });
        if (trail.length > 14) trail.shift();
      }

      d.set(bg.d);

      // Gentle starfield twinkle + planetary city lights
      for (const st of bgStars) if (st.bright) {
        if (Math.sin(t * 2.8 + st.ph) > 0.35) put(g, st.x, st.y, OP.atmo[4]);
      }
      for (const c of cityPts) {
        const tw = Math.sin(t * 2.2 + c.ph);
        put(g, c.x, c.y, tw > 0.25 ? OP.city[c.ci] : mix(OP.city[c.ci], OP.planet[0], 0.55));
      }

      // Live atmospheric horizon shimmer traveling across the curved limb
      const limbX = Math.round(25 + Math.sin(t * 0.7) * 14);
      const limbY = Math.round(pyC - Math.sqrt(Math.max(1, pRad * pRad - (limbX - pxC) * (limbX - pxC))));
      spark(g, limbX, limbY - 1, S_LANT, OP.glow, 0.34);

      // Floating zero-G starlit particles (pulled gently toward cursor when dragging!)
      for (const m of motes) {
        let px = ((m.x0 + m.vx * t + Math.sin(t * 0.8 + m.ph) * 2.2) % (n - 2) + (n - 2)) % (n - 2) + 1;
        let py = ((m.y0 + m.vy * t + Math.cos(t * 0.7 + m.ph) * 1.6) % 34 + 34) % 34 + 1;
        if (down) {
          const ddx = mx - px, ddy = my - py, dd = Math.hypot(ddx, ddy);
          if (dd < 16 && dd > 1) { px += ddx * 0.22; py += ddy * 0.22; }
        }
        const tw = Math.sin(t * 4.2 + m.ph);
        const col = m.big && tw > 0 ? OP.star[2] : tw > 0.2 ? OP.atmo[3] : OP.atmo[2];
        put(g, px, py, col);
      }

      // Zero-G floating festive bulbs (orbiting gently if Halo Ring!)
      for (const B of bulbs) {
        let bx = B.x, by = B.y;
        if (B.orb) {
          const th = B.th0 + t * 0.65;
          const rx = Math.cos(th) * 16, ry = Math.sin(th) * 5.2;
          bx = Math.round(starX + rx * 0.96 - ry * 0.25);
          by = Math.round(22 + rx * 0.22 + ry * 0.96);
        } else {
          by = Math.round(B.y + Math.sin(t * 2.1 + B.i * 0.9) * 0.65);
        }
        let lv = ((B.i - Math.floor(t * 3.5)) % 3 + 3) % 3 === 0 ? 0.55 : 1.05;
        for (const p of pulses) {
          const dt = t - p.t0; if (dt < 0 || dt > 1.8) continue;
          if (Math.abs(Math.hypot(bx - p.x, by - p.y) - dt * 26) < 5) lv = 1.6;
        }
        if (down && Math.hypot(bx - mx, by - my) < 10) lv = 1.6;
        spark(g, bx, by, B.s > 1 ? S_SPARK : S_SMALL, B.c[2], 0.32 * Math.min(1.4, lv));
        put(g, bx, by, lv > 1.3 ? hx('#fffef6') : lv > 0.8 ? B.c[3] : B.c[2]);
      }

      // Blazing Focal Solstice Star Beacon (brightest point in greyscale!)
      const boost = Math.max(0, 1 - (t - flareT) * 0.75);
      const st = 0.55 + 0.45 * Math.sin(t * 2.6) + boost * 0.65;
      spark(g, starX, starY, S_STAR, OP.star[0], 0.36 + 0.22 * Math.min(1.4, st));
      rect(g, starX - 1, starY - 1, 3, 3, OP.star[2]);
      for (let k = -3; k <= 3; k++) {
        put(g, starX + k, starY, Math.abs(k) < 2 ? OP.star[3] : OP.star[1]);
        put(g, starX, starY + k, Math.abs(k) < 2 ? OP.star[3] : OP.star[1]);
      }
      if (st > 0.6) {
        put(g, starX - 4, starY, OP.star[0]); put(g, starX + 4, starY, OP.star[0]);
        put(g, starX, starY - 4, OP.star[0]); put(g, starX, starY + 4, OP.star[0]);
      }
      put(g, starX, starY, OP.star[3]);

      // Tap zero-G gravitational pulse & starlit burst
      for (const p of pulses) {
        const dt = t - p.t0; if (dt < 0 || dt > 1.7) continue;
        const fade = 1 - dt / 1.7, rad = 2 + dt * 16;
        for (let a = 0; a < 18; a++) {
          const th = a * TAU / 18 + K.hash(a, p.id, seed) * 0.25;
          put(g, Math.round(p.x + Math.cos(th) * rad), Math.round(p.y + Math.sin(th) * rad), fade > 0.45 ? OP.atmo[4] : OP.star[1]);
        }
      }
      // Drag comet-tail gravity beam
      for (const tr of trail) {
        const dt = t - tr.t0; if (dt > 0.95) continue;
        const f = 1 - dt / 0.95;
        spark(g, Math.round(tr.x), Math.round(tr.y), S_SPARK, OP.glow, 0.36 * f);
        put(g, Math.round(tr.x), Math.round(tr.y), f > 0.5 ? OP.atmo[4] : OP.star[2]);
      }
    };
  }

  // ---- Legendary 3: Ion Festoon (Anti-Grav Hover Tech — levitating aerodynamic composite shells + glowing blue ion thruster rings)
  function makeCLIon(R, g, leg) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const thruK = LR.pick(['Cyan Ion', 'Cobalt Plasma', 'Cryo Azure']);
    const chasK = LR.pick(['Arctic Ceramic', 'Stealth Carbon', 'Titanium Gold', 'Crimson Aero']);
    const formK = LR.pick(['Stacked Spire', 'Tri-Pod Array', 'Orbital Ring']);
    const bgK = LR.pick(['Orbital Arch', 'Arcology', 'Twin Pylons']);
    T(g, 'Chassis', chasK); T(g, 'Formation', formK); T(g, 'Thruster', thruK);

    const CH = {
      'Arctic Ceramic': {
        sky: pal(['#060b1c', '#0b142c', '#122040', '#1c2f56']),
        shell: pal(['#263652', '#4c6486', '#88a4c4', '#c8def2', '#f2f8ff']),
        trim: hx('#ff4d62'), deck: pal(['#0a1020', '#141e34', '#223250']),
        bulbs: CL_SETS.Classic,
      },
      'Stealth Carbon': {
        sky: pal(['#050816', '#091026', '#101b3a', '#182850']),
        shell: pal(['#101628', '#1e2a46', '#344a70', '#5e80b0', '#a8cef2']),
        trim: hx('#ffae38'), deck: pal(['#080c18', '#10182c', '#1c2a46']),
        bulbs: CL_SETS['Warm Gold'],
      },
      'Titanium Gold': {
        sky: pal(['#0a0a1e', '#141232', '#221c48', '#32265e']),
        shell: pal(['#2e2638', '#5e4c52', '#a48466', '#e2c48c', '#fff4ce']),
        trim: hx('#58e0ff'), deck: pal(['#0e0e22', '#1a1836', '#2a2450']),
        bulbs: CL_SETS.Jewel,
      },
      'Crimson Aero': {
        sky: pal(['#0c081c', '#161030', '#241a46', '#34245c']),
        shell: pal(['#381224', '#6e2038', '#b0364c', '#e66c74', '#ffd0cc']),
        trim: hx('#ffd258'), deck: pal(['#100a1c', '#1c122e', '#2c1e44']),
        bulbs: CL_SETS['Warm Gold'],
      },
    }[chasK];

    const TH = {
      'Cyan Ion': { ion: pal(['#0c4c8a', '#1c96e8', '#52dcff', '#c4f6ff', '#f4feff']), glow: hx('#2ec8ff') },
      'Cobalt Plasma': { ion: pal(['#18288e', '#3260f2', '#709cff', '#cedeff', '#f4f8ff']), glow: hx('#4e82ff') },
      'Cryo Azure': { ion: pal(['#0c5670', '#1cb0c8', '#68f2ec', '#d4fffa', '#f6ffff']), glow: hx('#3ee6e0') },
    }[thruK];

    const ink = hx('#060a18');
    const bg = K.layer(n);
    const DECK_Y = 39;
    grad(bg, 0, DECK_Y, CH.sky);

    // Futuristic orbital backdrop architecture (varies cleanly per hash!)
    if (bgK === 'Orbital Arch') {
      // Giant metallic holographic orbital ring-gate framing the hovering spire
      for (let a = 0; a < 64; a++) {
        const th = Math.PI + a * Math.PI / 63;
        const gx = Math.round(25 + Math.cos(th) * 21), gy = Math.round(DECK_Y + Math.sin(th) * 24);
        if (gx >= 0 && gx < n && gy >= 2 && gy < DECK_Y) {
          bg.d[gy * n + gx] = CH.deck[2];
          if (gx + 1 < n) bg.d[gy * n + gx + 1] = TH.ion[0];
        }
      }
    } else if (bgK === 'Twin Pylons') {
      // Sleek flanking anti-grav dock stanchions with blue status LEDs
      for (const px of [2, n - 5]) {
        rect(bg, px, 14, 3, DECK_Y - 14, CH.deck[1]);
        rect(bg, px + (px < 10 ? 2 : 0), 14, 1, DECK_Y - 14, CH.deck[2]);
        for (let py = 18; py < DECK_Y - 2; py += 5) put(bg, px + 1, py, TH.ion[2]);
      }
    } else {
      // Distant futuristic arcology skyline along horizon
      for (let x = 0; x < n; x++) {
        const bId = Math.floor(x / 6);
        const bh = 4 + Math.floor(K.hash(bId, 3, seed) * 9);
        if (K.hash(bId, 7, seed) > 0.25) {
          for (let y = DECK_Y - bh; y < DECK_Y; y++) bg.d[y * n + x] = mix(CH.sky[2], CH.deck[1], 0.55);
          if (x % 6 === 2 && bh > 5) bg.d[(DECK_Y - bh + 1) * n + x] = TH.ion[1];
        }
      }
    }
    // High-altitude crisp stars
    for (let k = 0; k < 16; k++) {
      const sx = LR.int(1, n - 2), sy = LR.int(1, 14);
      bg.d[sy * n + sx] = mix(CH.sky[1], TH.ion[3], 0.45);
    }

    // Sleek dark anti-grav maglev launch pad below with recessed perspective energy rails
    grad(bg, DECK_Y, n, [CH.deck[2], CH.deck[1], CH.deck[0], CH.deck[0]]);
    rect(bg, 0, DECK_Y, n, 1, TH.ion[1]);
    for (let y = DECK_Y + 1; y < n; y++) {
      const sp = (y - DECK_Y) * 1.4;
      for (const s of [-1, 1]) {
        const rx = Math.round(25 + s * (7 + sp));
        if (rx >= 0 && rx < n) bg.d[y * n + rx] = TH.ion[0];
      }
    }
    // Recessed anti-grav deck pad ring + blue ion bounce glow directly beneath the hovering spire
    const padXs = formK === 'Tri-Pod Array' ? [10, 25, 40] : [25];
    for (const px of padXs) {
      const rx = px === 25 ? 11 : 5;
      shine(bg, halo(n, px, 43.5, rx + 2, 4, 0.38), TH.glow, 0.38);
      for (let a = 0; a < 32; a++) {
        const th = a * TAU / 32;
        const ex = Math.round(px + Math.cos(th) * rx), ey = Math.round(43.5 + Math.sin(th) * 2.2);
        if (ex >= 0 && ex < n && ey >= DECK_Y && ey < n) bg.d[ey * n + ex] = TH.ion[2];
      }
    }

    // Build precomputed levitating aerodynamic composite shell definitions!
    // Each shell: { cx, y0, hw, h, ph, trimY, lights[] }
    const shells = [];
    const drones = [];
    const apexX = 25, apexY = 8;

    if (formK === 'Stacked Spire') {
      // 4 sleek levitating aerodynamic composite tiers with clean air-gaps + glowing ion rings under each!
      shells.push(
        { cx: 25, y0: 12, hw: 4.5, h: 4, ph: 0.0, ringR: 3.5 },
        { cx: 25, y0: 18, hw: 7.5, h: 4, ph: 0.9, ringR: 6.2 },
        { cx: 25, y0: 25, hw: 10.5, h: 4, ph: 1.8, ringR: 8.8 },
        { cx: 25, y0: 32, hw: 13.5, h: 4, ph: 2.7, ringR: 11.2 }
      );
      // 6 sleek mini aerodynamic hover-bulb drones suspended across the upper sky
      for (let k = 0; k < 6; k++) {
        const dx = 5 + k * 8;
        const u = k / 5;
        const dy = Math.round(5 + 4 * u * (1 - u) * 5);
        if (Math.abs(dx - 25) > 5) drones.push({ x: dx, y0: dy, ph: k * 1.1, c: CH.bulbs[k % CH.bulbs.length] });
      }
    } else if (formK === 'Tri-Pod Array') {
      // Central 3-tier hover spire + two flanking aerodynamic wing-pod hover trees!
      shells.push(
        { cx: 25, y0: 12, hw: 4.5, h: 4, ph: 0.0, ringR: 3.5 },
        { cx: 25, y0: 20, hw: 7.5, h: 4, ph: 1.1, ringR: 6.2 },
        { cx: 25, y0: 29, hw: 10.0, h: 4, ph: 2.2, ringR: 8.4 },
        { cx: 9, y0: 22, hw: 4.2, h: 3, ph: 0.6, ringR: 3.4 },
        { cx: 9, y0: 30, hw: 6.0, h: 4, ph: 1.7, ringR: 4.8 },
        { cx: 41, y0: 22, hw: 4.2, h: 3, ph: 0.6, ringR: 3.4 },
        { cx: 41, y0: 30, hw: 6.0, h: 4, ph: 1.7, ringR: 4.8 }
      );
      for (const [dx, dy, ci] of [[15, 13, 0], [18, 16, 1], [32, 16, 2], [35, 13, 0]]) {
        drones.push({ x: dx, y0: dy, ph: ci * 1.3, c: CH.bulbs[ci % CH.bulbs.length] });
      }
    } else {
      // Orbital Ring: 3-tier sleek hover spire encircled by a levitating angled composite gimbal ring!
      shells.push(
        { cx: 25, y0: 12, hw: 4.5, h: 4, ph: 0.0, ringR: 3.5 },
        { cx: 25, y0: 20, hw: 8.0, h: 4, ph: 1.0, ringR: 6.8 },
        { cx: 25, y0: 30, hw: 11.0, h: 4, ph: 2.0, ringR: 9.2 }
      );
      for (let k = 0; k < 6; k++) {
        const dx = 4 + k * 8.4;
        if (Math.abs(dx - 25) > 5) drones.push({ x: Math.round(dx), y0: 8 + (k & 1) * 3, ph: k * 0.9, c: CH.bulbs[k % CH.bulbs.length] });
      }
    }

    // Helper: draw one sleek aerodynamic curved composite shell + blazing blue ion thruster ring below it!
    function drawAeroShell(cx, yTop, hw, h, ringR, flare, leanX, idx, t) {
      const sx = Math.round(cx + leanX);
      // 1. Glowing blue ion thruster ring tucked right underneath the shell!
      const ry = yTop + h + 1;
      const ir = Math.max(2, Math.round(ringR));
      spark(g, sx, ry, S_SPARK, TH.glow, 0.34 + flare * 0.25);
      for (let dx = -ir; dx <= ir; dx++) {
        const u = Math.abs(dx) / Math.max(1, ir);
        const col = flare > 0.45 && u < 0.65 ? TH.ion[4] : u < 0.45 ? TH.ion[3] : u < 0.8 ? TH.ion[2] : TH.ion[1];
        put(g, sx + dx, ry, col);
        if (u < 0.72) put(g, sx + dx, ry + 1, u < 0.35 ? TH.ion[2] : TH.ion[0]);
      }
      // Subtle animated downward ion plasma thrust ticks
      if (((Math.floor(t * 10) + idx) & 1) === 0 || flare > 0.2) {
        put(g, sx - Math.round(ir * 0.45), ry + 2, TH.ion[2]);
        put(g, sx + Math.round(ir * 0.45), ry + 2, TH.ion[2]);
        put(g, sx, ry + 2, TH.ion[3]);
      }

      // 2. Sleek aerodynamic curved composite shell body (tapered airfoil silhouette with sharp specular bevel!)
      for (let r = 0; r < h; r++) {
        const v = r / Math.max(1, h - 1);
        const half = Math.round(hw * (0.48 + 0.52 * Math.sin(v * Math.PI * 0.62)));
        const y = yTop + r;
        put(g, sx - half - 1, y, ink); put(g, sx + half + 1, y, ink);
        for (let dx = -half; dx <= half; dx++) {
          const nx = dx / Math.max(1, half);
          let col;
          if (r === 0) col = nx < 0.25 ? CH.shell[4] : CH.shell[3]; // razor top aerodynamic highlight
          else if (r === h - 1) col = Math.abs(nx) < 0.7 ? CH.shell[0] : CH.shell[1]; // dark underside bevel above thruster
          else if (nx < -0.25 && nx > -0.75) col = CH.shell[4]; // curved chrome/ceramic specular streak!
          else if (nx < 0.15) col = CH.shell[3];
          else if (nx < 0.65) col = CH.shell[2];
          else col = CH.shell[1];
          put(g, sx + dx, y, col);
        }
      }
      // 3. Festive glowing emitter nodes embedded along the composite wing edge
      const litY = yTop + Math.min(h - 2, 1);
      const step = Math.max(3, Math.round(hw * 0.55));
      for (let dx = -Math.round(hw * 0.72); dx <= Math.round(hw * 0.72); dx += step) {
        const c = CH.bulbs[Math.abs(dx + idx) % CH.bulbs.length];
        const on = ((idx + Math.abs(dx) + Math.floor(t * 4)) % 3) !== 0;
        put(g, sx + dx, litY, on ? (flare > 0.35 ? hx('#fffef6') : c[3]) : CH.trim);
      }
    }

    const ionDust = [];
    for (let k = 0; k < 20; k++) ionDust.push({ x0: LR.range(4, n - 4), y0: LR.range(8, DECK_Y), v: LR.range(2.2, 4.8), ph: LR.range(0, TAU) });
    const surges = [], trail = [];
    let surgeT = -10, tapId = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        surgeT = t;
        surges.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapId++ });
        if (surges.length > 5) surges.shift();
      }
      const down = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      if (down) {
        trail.push({ x: mx, y: my, t0: t });
        if (trail.length > 14) trail.shift();
      }

      d.set(bg.d);
      const surge = Math.max(0, 1 - (t - surgeT) * 0.85);
      const jump = surge > 0 ? Math.sin(surge * Math.PI) * -2.2 : 0;
      const leanX = down ? clamp((mx - 25) * 0.1, -2.5, 2.5) : 0;

      // Subtle rising ion plasma motes from the maglev deck
      for (const m of ionDust) {
        const my0 = DECK_Y - 1 - ((m.y0 + t * m.v * (1 + surge)) % (DECK_Y - 6));
        const mx0 = m.x0 + Math.sin(t * 1.4 + m.ph) * 1.2;
        put(g, mx0, my0, Math.sin(t * 5 + m.ph) > 0 ? TH.ion[3] : TH.ion[1]);
      }

      // If Orbital Ring formation, draw back half of tilted levitating composite gimbal ring behind spire
      if (formK === 'Orbital Ring') {
        for (let a = 18; a < 36; a++) {
          const th = a * TAU / 36;
          const rx = Math.cos(th) * 18, ry = Math.sin(th) * 4.5;
          const gx = Math.round(25 + leanX + rx), gy = Math.round(25 + ry + Math.sin(t * 2) * 0.6 + jump);
          put(g, gx, gy, CH.shell[1]);
          if (a % 4 === 0) put(g, gx, gy + 1, TH.ion[1]);
        }
      }

      // Draw crisp glowing laser-festoon tether arcs between hovering drones
      for (let k = 0; k < drones.length - 1; k++) {
        const a = drones[k], b = drones[k + 1];
        if (Math.abs(a.x - b.x) > 16) continue;
        const ay = Math.round(a.y0 + Math.sin(t * 2.4 + a.ph) * 0.8 + jump * 0.6);
        const by = Math.round(b.y0 + Math.sin(t * 2.4 + b.ph) * 0.8 + jump * 0.6);
        line(g, a.x, ay, b.x, by, (x, y, i) => { if ((i & 1) === 0) d[y * n + x] = addc(d[y * n + x], TH.glow, 0.35); });
      }

      // Draw each sleek levitating aerodynamic composite shell + glowing blue ion thruster ring!
      for (let i = 0; i < shells.length; i++) {
        const sh = shells[i];
        const bob = Math.round(Math.sin(t * 2.4 + sh.ph) * 0.85 + jump);
        drawAeroShell(sh.cx, sh.y0 + bob, sh.hw, sh.h, sh.ringR, surge, leanX * (1 - i * 0.12), i, t);
      }

      // If Orbital Ring formation, draw front half of sleek composite gimbal ring + orbiting festive nodes!
      if (formK === 'Orbital Ring') {
        const rBob = Math.sin(t * 2) * 0.6 + jump;
        for (let a = 0; a <= 18; a++) {
          const th = a * TAU / 36;
          const rx = Math.cos(th) * 18, ry = Math.sin(th) * 4.5;
          const gx = Math.round(25 + leanX + rx), gy = Math.round(25 + ry + rBob);
          put(g, gx, gy - 1, CH.shell[4]);
          put(g, gx, gy, CH.shell[2]);
          put(g, gx, gy + 1, TH.ion[2]);
        }
        for (let k = 0; k < 5; k++) {
          const th = ((t * 0.9 + k * TAU / 5) % TAU + TAU) % TAU;
          if (th <= Math.PI) {
            const gx = Math.round(25 + leanX + Math.cos(th) * 18), gy = Math.round(25 + Math.sin(th) * 4.5 + rBob);
            const c = CH.bulbs[k % CH.bulbs.length];
            spark(g, gx, gy, S_SMALL, c[2], 0.36);
            put(g, gx, gy, c[3]);
          }
        }
      }

      // Draw sleek levitating mini hover-bulb drones (each with its own tiny blue ion ring!)
      for (let k = 0; k < drones.length; k++) {
        const dr = drones[k];
        const dy = Math.round(dr.y0 + Math.sin(t * 2.6 + dr.ph) * 0.85 + jump * 0.6);
        const dx = Math.round(dr.x + leanX * 0.4);
        // Tiny blue ion ring under drone
        spark(g, dx, dy + 2, S_SMALL, TH.glow, 0.32 + surge * 0.2);
        put(g, dx - 1, dy + 2, TH.ion[2]); put(g, dx, dy + 2, TH.ion[4]); put(g, dx + 1, dy + 2, TH.ion[2]);
        // Sleek composite drone shell + glowing festive emitter tip
        put(g, dx - 1, dy, CH.shell[4]); put(g, dx, dy, dr.c[3]); put(g, dx + 1, dy, CH.shell[2]);
        put(g, dx - 1, dy + 1, CH.shell[1]); put(g, dx, dy + 1, CH.shell[2]); put(g, dx + 1, dy + 1, CH.shell[1]);
        spark(g, dx, dy, S_SMALL, dr.c[2], 0.28);
      }

      // Levitating Plasma Apex Star (brightest focal point!)
      const sx = Math.round(apexX + leanX), sy = Math.round(apexY + Math.sin(t * 2.4) * 0.8 + jump);
      const st = 0.55 + 0.45 * Math.sin(t * 3.0) + surge * 0.65;
      spark(g, sx, sy, S_STAR, TH.glow, 0.32 + 0.18 * Math.min(1.4, st));
      spark(g, sx, sy, S_SPARK, hx('#ffcf54'), 0.38 + 0.18 * Math.min(1.4, st));
      rect(g, sx - 1, sy - 1, 3, 3, hx('#fff0b4'));
      for (let k = -3; k <= 3; k++) {
        put(g, sx + k, sy, Math.abs(k) < 2 ? hx('#fffef6') : TH.ion[3]);
        put(g, sx, sy + k, Math.abs(k) < 2 ? hx('#fffef6') : hx('#ffd668'));
      }
      put(g, sx, sy, hx('#fffef8'));

      // Tap anti-grav thruster overcharge shockwave + ion sparks
      for (const s of surges) {
        const dt = t - s.t0; if (dt < 0 || dt > 1.5) continue;
        const fade = 1 - dt / 1.5, rad = 2 + dt * 18;
        for (let a = 0; a < 20; a++) {
          const th = a * TAU / 20;
          put(g, Math.round(s.x + Math.cos(th) * rad), Math.round(s.y + Math.sin(th) * rad * 0.6), fade > 0.45 ? TH.ion[4] : TH.ion[2]);
        }
      }
      // Drag tractor-beam ion ring & glowing trail
      for (const tr of trail) {
        const dt = t - tr.t0; if (dt > 0.9) continue;
        const f = 1 - dt / 0.9;
        spark(g, Math.round(tr.x), Math.round(tr.y), S_SMALL, TH.glow, 0.36 * f);
        put(g, Math.round(tr.x), Math.round(tr.y), f > 0.5 ? TH.ion[4] : TH.ion[2]);
      }
      if (down) {
        const ix = Math.round(mx), iy = Math.round(my);
        for (let a = 0; a < 12; a++) {
          const th = a * TAU / 12 + t * 3;
          put(g, Math.round(ix + Math.cos(th) * 4), Math.round(iy + Math.sin(th) * 2.5), TH.ion[3]);
        }
      }
    };
  }

  add({
    name: 'Christmas Lights', countTraits: ["Setting","Pattern","Visitor","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to send a light-ripple wave and festive sparks (tap the star to switch patterns); hold and drag to sweep a warm lantern glow and swirl the snow.',
    recipe: 'A winter holiday scene lit by strings of jewel-bright bulbs and a glowing gold star: a snowy town square, a canal footbridge with shimmering reflections, a cozy lantern-canopied alley or a festive market plaza, with walkers, carollers, a sleigh or a rare reindeer.',
    make(R, U, g) {
      const leg = legOf(g, 'Christmas Lights', ['Glass Bauble', 'Orbital Solstice', 'Ion Festoon']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeCLBauble(R, g, leg);
        if (leg.id === 1) return makeCLOrbital(R, g, leg);
        return makeCLIon(R, g, leg);
      }

      const { n, d } = g, seed = R.int(1, 999);
      const settingK = wchoose(R, g, 'Square', [['Square', 36], ['Canal', 26], ['Alley', 22], ['Market', 16]]);
      const skyK = wchoose(R, g, 'Clear Night', [['Clear Night', 38], ['Dusk Glow', 24], ['Blizzard', 20], ['Northern Lights', 10], ['Starry Frost', 8]]);
      const setK = wchoose(R, g, 'Classic', [['Classic', 38], ['Warm Gold', 24], ['Candy', 18], ['Ice Blue', 12], ['Jewel', 8]]);
      let pat = g.home ? 0 : R.int(0, CL_PATTERNS.length - 1);
      const visitorK = wchoose(R, g, 'Walkers', [['Walkers', 46], ['Carollers', 24], ['Sleigh', 16], ['Snowman', 10], ['Reindeer', 4]]);
      const rf = rareOf(g, 'Christmas Lights', 'Holiday Bell', 'Snow Robin');
      T(g, 'Setting', settingK); T(g, 'Sky', skyK); T(g, 'Lights', setK); T(g, 'Pattern', CL_PATTERNS[pat]); T(g, 'Visitor', visitorK);
      T(g, 'Rare Find', rf.label);

      const SK = CL_SKIES[skyK], BC = CL_SETS[setK], sky = SK.sky, amb = SK.amb, ink = hx('#0a0b1e');
      const warm = hx('#ffb848'), WIN = pal(['#7a4424', '#d88836', '#ffc662', '#ffeba8']);
      // controlled cool snow ramp so the tree star & lit bulbs stay clearly brightest in greyscale!
      const SN = pal(['#26325c', '#3c487c', '#566298', '#747eb4', '#98a0ce', '#c4c8e6']);
      const TR = pal(['#081c22', '#10302e', '#1a4638', '#2a5e42', '#3e784e']);

      const G = settingK === 'Canal' ? 30 : settingK === 'Alley' ? 39 : 38;
      const treeX = settingK === 'Market' || settingK === 'Alley' ? 25 : Math.round(n * (g.home ? 0.27 : R.pick([0.26, 0.5, 0.74])));
      const treeH = settingK === 'Canal' ? 21 : settingK === 'Alley' ? 23 : (g.home ? 27 : R.int(23, 28));
      const treeBot = settingK === 'Canal' ? 34 : 46;

      // ---- static background layer
      const bg = K.layer(n);
      grad(bg, 0, G, sky);
      const starPts = [];
      if (SK.stars) for (let k = 0; k < SK.stars; k++) {
        const sx = R.int(1, n - 2), sy = R.int(1, 13);
        const big = skyK === 'Starry Frost' && k < 5;
        starPts.push({ x: sx, y: sy, ph: R.range(0, TAU), big });
        bg.d[sy * n + sx] = mix(sky[1], SN[4], R.range(0.35, 0.65));
      }
      if (SK.moon) {
        const mx = g.home ? 41 : (treeX > 25 ? R.pick([8, 13]) : R.pick([37, 42])), my = g.home ? 6 : R.int(5, 8);
        shine(bg, halo(n, mx, my, 5.5), hx('#2c2e5e'), 0.45);
        K.ell(bg, mx, my, 2.2, 2.2, (x, y, nx, ny) => nx + ny < -0.3 ? hx('#dad6c2') : hx('#b4b0a2'));
      }

      const bulbs = [], wins = [];
      const frame = mix(hx('#281a24'), amb, 0.3);

      // ---- architecture by Setting
      if (settingK === 'Alley') {
        // Cozy receding cobblestone alley with tall gabled facades on left and right, open starry pocket above centre tree!
        const wL = hx(R.pick(CL_WALLS)), wR = hx(R.pick(CL_WALLS));
        const WTL = K.tones(mix(wL, amb, 0.18)), WTR = K.tones(mix(wR, amb, 0.18));
        poly(bg, [0, G, 0, 12, 8, 5, 16, 15, 16, G], (x, y) => (y % 4 === 0 && y > 14) ? WTL[0] : WTL[1]);
        poly(bg, [n - 1, G, n - 1, 11, n - 9, 4, n - 17, 15, n - 17, G], (x, y) => (y % 4 === 0 && y > 14) ? WTR[0] : WTR[1]);
        // distant low back gables framing the centre tree without blocking its star
        rect(bg, 16, 25, 18, G - 25, mix(hx('#242646'), amb, 0.4));
        // snowy roof edges
        line(bg, 0, 12, 8, 5, (x, y) => { put(bg, x, y - 1, SN[4]); put(bg, x, y, SN[3]); });
        line(bg, 8, 5, 16, 15, (x, y) => { put(bg, x, y - 1, SN[4]); put(bg, x, y, SN[3]); });
        line(bg, n - 1, 11, n - 9, 4, (x, y) => { put(bg, x, y - 1, SN[4]); put(bg, x, y, SN[3]); });
        line(bg, n - 9, 4, n - 17, 15, (x, y) => { put(bg, x, y - 1, SN[4]); put(bg, x, y, SN[3]); });
        // side glowing shop windows & upper flats
        wins.push({ x: 3, y: 16, w: 4, h: 5, on: true }, { x: 10, y: 18, w: 3, h: 4, on: R.bool(0.7) }, { x: 2, y: 29, w: 8, h: 7, on: true, shop: true });
        wins.push({ x: n - 8, y: 16, w: 4, h: 5, on: true }, { x: n - 14, y: 18, w: 3, h: 4, on: R.bool(0.7) }, { x: n - 11, y: 29, w: 8, h: 7, on: true, shop: true });
        // snow-dusted cobblestone alley receding to centre
        grad(bg, G, n, [SN[0], SN[1], SN[2], SN[2]]);
        for (let y = G + 1; y < n; y++) {
          const half = Math.round(7 + (y - G) * 1.4);
          for (let x = 25 - half; x <= 25 + half; x++) if (x >= 0 && x < n) {
            bg.d[y * n + x] = ((x + (y & 1) * 2) % 4 === 0 || y % 3 === 0) ? SN[1] : SN[2];
          }
        }
      } else if (settingK === 'Market') {
        // Festive plaza: crisp silhouetted clocktower/spire behind, flanking timber market stalls with striped awnings
        const towX = R.pick([10, 38]);
        rect(bg, towX - 4, 10, 9, G - 10, mix(hx('#34365c'), amb, 0.2));
        rect(bg, towX - 4, 10, 1, G - 10, SN[2]); rect(bg, towX + 4, 10, 1, G - 10, hx('#161830'));
        poly(bg, [towX - 5, 10, towX, 2, towX + 5, 10], mix(hx('#282a4c'), amb, 0.2));
        line(bg, towX - 5, 10, towX, 2, SN[3]);
        K.ell(bg, towX, 14, 2.1, 2.1, hx('#ffd676')); put(bg, towX, 14, hx('#2a2030'));
        // low background terrace
        for (let hx0 = 0; hx0 < n; hx0 += 17) {
          const hw = 17, he = 22;
          poly(bg, [hx0, G, hx0, he, hx0 + 8, he - 6, hx0 + hw, he, hx0 + hw, G], mix(hx(R.pick(CL_WALLS)), amb, 0.45));
          wins.push({ x: hx0 + 4, y: he + 2, w: 3, h: 4, on: R.bool(0.75) }, { x: hx0 + 10, y: he + 2, w: 3, h: 4, on: R.bool(0.65) });
        }
        // two timber market stalls left & right with striped awnings (warm honey glow, softer than the focal star!)
        const awC = [hx('#b42a36'), hx('#c8c2d8')];
        for (const sx of [1, 35]) {
          const sw = 14, sy = 25;
          rect(bg, sx, sy + 5, sw, G - sy - 5, hx('#3a221c'));
          rect(bg, sx + 1, sy + 5, sw - 2, 5, hx('#d89444')); // cozy amber lit stall interior
          rect(bg, sx + 2, sy + 6, sw - 4, 3, hx('#f0b65a'));
          shine(bg, halo(n, sx + sw / 2, sy + 7, 6), WIN[1], 0.22);
          rect(bg, sx, sy + 10, sw, G - sy - 10, hx('#563022'));
          rect(bg, sx, sy + 10, sw, 1, hx('#8a5234'));
          // striped awning
          for (let x = sx - 1; x <= sx + sw; x++) for (let y = sy; y < sy + 5; y++) {
            put(bg, x, y, awC[((x - sx) >> 1) & 1]);
          }
          for (let x = sx; x < sx + sw; x += 3) bulbs.push({ x, y: sy + 5, s: 1 });
        }
        grad(bg, G, n, [SN[1], SN[2], SN[2], SN[3]]);
        for (let x = 0; x < n; x++) put(bg, x, G, SN[0]);
      } else {
        // Square OR Canal: gabled terrace across the back!
        const houses = [], HOMEW = [17, 20, 18];
        let hxp = g.home ? -3 : -R.int(1, 6);
        while (hxp < n) {
          const w = g.home && houses.length < 3 ? HOMEW[houses.length] : R.int(15, 20);
          const eave = settingK === 'Canal' ? R.int(12, 15) : R.int(15, 19);
          const peak = eave - Math.round(w * R.range(0.38, 0.46));
          houses.push({ x0: hxp, w, eave, peak, col: hx(R.pick(CL_WALLS)) });
          hxp += w;
        }
        const far = houses.filter(H => H.x0 + H.w > 2 && H.x0 < n - 2 && Math.abs(H.x0 + H.w / 2 - treeX) > 11);
        const shop = far.length ? far[g.home ? 0 : R.int(0, far.length - 1)] : houses[houses.length - 1];
        for (const H of houses) {
          const cx = H.x0 + H.w / 2, WT = K.tones(mix(H.col, amb, 0.2));
          poly(bg, [H.x0, G, H.x0, H.eave, cx, H.peak, H.x0 + H.w, H.eave, H.x0 + H.w, G], (x, y) => ((y - H.eave) % 4 === 3 && y > H.eave) ? WT[0] : WT[1]);
          for (let y = H.eave; y < G; y++) put(bg, H.x0, y, WT[0]);
          const roofL = [], roofR = [];
          line(bg, H.x0 - 1, H.eave + 1, Math.floor(cx), H.peak, (x, y) => { roofL.push([x, y]); });
          line(bg, Math.floor(cx) + 1, H.peak, H.x0 + H.w + 1, H.eave + 1, (x, y) => { roofR.push([x, y]); });
          for (const [x, y] of roofL) { put(bg, x, y - 1, SN[4]); put(bg, x, y, SN[3]); put(bg, x, y + 1, mix(SN[0], ink, 0.3)); }
          for (const [x, y] of roofR) { put(bg, x, y - 1, SN[3]); put(bg, x, y, SN[2]); put(bg, x, y + 1, mix(SN[0], ink, 0.3)); }
          // cleaner bulb spacing along gables (every 4 px so thumbnail stays crisp!)
          [...roofL, ...roofR].forEach(([x, y], k) => { if (k % 4 === 2 && x >= 0 && x < n) bulbs.push({ x, y: y + 2, s: 1 }); });
          const floors = [];
          for (let y = H.eave + 2; y + 5 < G - 7; y += 7) floors.push(y);
          if (H.eave - H.peak > 5) wins.push({ x: Math.round(cx - 1.5), y: H.peak + 3, w: 3, h: 3, on: R.bool(0.7) });
          for (const y of floors) for (const fx of [Math.round(H.x0 + H.w * 0.28 - 2), Math.round(H.x0 + H.w * 0.72 - 2)]) wins.push({ x: fx, y, w: 4, h: 5, on: R.bool(0.8) });
          const dx = H === shop ? Math.round(H.x0 + H.w - 6) : Math.round(H.x0 + H.w * (R.bool() ? 0.72 : 0.28) - 2), dy = G - 7;
          rect(bg, dx - 1, dy - 1, 6, 8, WT[0]); rect(bg, dx, dy, 4, 7, mix(hx('#3a1a14'), amb, 0.22));
          put(bg, dx + 1, dy + 2, hx('#2a6638')); put(bg, dx + 2, dy + 2, hx('#1c4828')); put(bg, dx + 1, dy + 3, hx('#1c4828')); put(bg, dx + 2, dy + 3, hx('#d8343a'));
          if (H === shop) {
            const sw = Math.max(6, dx - H.x0 - 4), sx = H.x0 + 2, sy = G - 8;
            wins.push({ x: sx, y: sy, w: sw, h: 6, on: true, shop: true });
            for (let x = sx - 1; x <= sx + sw; x += 3) bulbs.push({ x, y: sy - 2, s: 1 });
          } else if (dx > H.x0 + H.w / 2) wins.push({ x: Math.round(H.x0 + H.w * 0.28 - 2), y: G - 8, w: 4, h: 5, on: R.bool(0.8) });
          else wins.push({ x: Math.round(H.x0 + H.w * 0.72 - 2), y: G - 8, w: 4, h: 5, on: R.bool(0.8) });
        }
        if (settingK === 'Canal') {
          // Snowy quay wall + dark icy canal water + arched stone bridge!
          rect(bg, 0, G, n, 4, SN[2]); rect(bg, 0, G, n, 1, SN[4]); rect(bg, 0, G + 4, n, 2, hx('#2a304c'));
          grad(bg, G + 6, n, pal(['#0a1026', '#0e1634', '#141e42', '#1a2852']));
          // arched stone bridge spanning the right/left side opposite the tree
          const bx = treeX < 25 ? 34 : 15;
          for (let dx = -12; dx <= 12; dx++) {
            const x = bx + dx; if (x < 0 || x >= n) continue;
            const archTop = Math.round(G + 3 - Math.cos(dx / 12 * Math.PI * 0.5) * 3.5);
            const archBot = Math.round(G + 10 - Math.cos(dx / 12 * Math.PI * 0.5) * 5.2);
            for (let y = archTop; y <= archBot; y++) put(bg, x, y, y === archTop ? SN[4] : y === archTop + 1 ? hx('#585e80') : hx('#383e5e'));
            if (dx % 4 === 0) bulbs.push({ x, y: archTop + 2, s: 1 });
          }
        } else {
          grad(bg, G, n, [SN[1], SN[2], SN[2], SN[3]]);
          for (let x = 0; x < n; x++) put(bg, x, G, SN[0]);
        }
      }
      // draw all windows
      for (const W of wins) {
        rect(bg, W.x - 1, W.y - 1, W.w + 2, W.h + 2, frame);
        if (W.on) shine(bg, halo(n, W.x + W.w / 2, W.y + W.h / 2, W.w / 2 + 3), WIN[1], 0.24);
        grad(bg, W.y, W.y + W.h, W.on ? [WIN[3], WIN[2], WIN[2], WIN[1]] : [hx('#342a44'), hx('#24203a')], W.x, W.x + W.w);
        if (W.shop) { for (let x = W.x + 3; x < W.x + W.w; x += 4) for (let y = W.y; y < W.y + W.h; y++) put(bg, x, y, frame); rect(bg, W.x, W.y + W.h - 2, W.w, 2, WIN[1]); }
        else if (W.w > 3) { for (let y = W.y; y < W.y + W.h; y++) put(bg, W.x + (W.w >> 1), y, frame); for (let x = W.x; x < W.x + W.w; x++) put(bg, x, W.y + 2, frame); }
        rect(bg, W.x - 1, W.y + W.h, W.w + 2, 1, SN[3]);
      }
      if (settingK !== 'Canal') {
        for (const W of wins) if (W.on && W.y + W.h > G - 10) shine(bg, halo(n, W.x + W.w / 2, G + 2, W.w / 2 + 3, 3, 0.45), WIN[1], 0.25);
      }

      // ---- the Christmas tree (focal silhouette + clear dark halo behind star!)
      const top = treeBot - treeH, tl = K.layer(n), tbulbs = [];
      if (settingK !== 'Canal') shine(bg, halo(n, treeX, treeBot, 14, 4, 0.3), warm, 0.3);
      // darken a subtle contrast pocket behind the star so it always dominates in greyscale
      K.ell(bg, treeX, top + 2, 5.5, 5.5, (x, y) => mix(bg.d[y * n + x], sky[0], 0.45));
      for (let k = 0; k < 4; k++) {
        const y0 = Math.round(top + 3 + k * treeH * 0.2), y1 = Math.round(top + 3 + (k + 1) * treeH * 0.21 + 2), hw = 2 + (k + 1) * treeH * 0.082;
        for (let y = y0; y <= y1; y++) {
          const u = (y - y0) / (y1 - y0), half = Math.round(1 + u * hw);
          for (let x = treeX - half; x <= treeX + half; x++) {
            const nx = (x - treeX) / Math.max(1, half);
            put(tl, x, y, nx < -0.45 ? TR[2] : nx < 0.65 ? TR[1] : TR[0]);
          }
          if (y === y1) for (let x = treeX - half; x <= treeX + half; x += 2) { put(tl, x, y + 1, TR[1]); if ((x + k) % 4 === 0) put(tl, x, y, SN[3]); }
        }
        const half0 = Math.round(1 + 0.3 * hw) - 1, half1 = Math.round(1 + hw) - 1, gy0 = y0 + Math.round((y1 - y0) * 0.3), gy1 = y1 - 1;
        for (let q = 0; q <= 6; q++) { const u = q / 6, x = Math.round(treeX - half0 + u * (half0 + half1)), y = Math.round(gy0 + u * (gy1 - gy0)); if (q % 2 === 0) tbulbs.push({ x, y, s: 1 }); else put(tl, x, y, TR[3]); }
      }
      rect(tl, treeX - 1, treeBot - 1, 3, 2, hx('#3a2418')); rect(tl, treeX - 3, treeBot, 7, 3, hx('#7a4428')); rect(tl, treeX - 3, treeBot, 7, 1, hx('#a0643a'));
      for (let k = 0; k < 5; k++) {
        const v = 0.32 + k * 0.14, y = Math.round(top + 4 + v * (treeH - 8)), half = Math.round(v * treeH * 0.3);
        const x = Math.round(treeX + (k % 2 ? 1 : -1) * R.range(0.2, 0.55) * half - 0.5), c = BC[k % BC.length];
        if (tl.d[y * n + x] && tl.d[(y + 1) * n + x + 1]) { put(tl, x, y, c[3]); put(tl, x + 1, y, c[2]); put(tl, x, y + 1, c[2]); put(tl, x + 1, y + 1, c[1]); }
      }
      K.commit(bg, tl, ink);
      const starY = top;
      shine(bg, halo(n, treeX + 0.5, starY + 2.5, 8.5), warm, 0.38);
      const bulbAll = bulbs.concat(tbulbs);

      // ---- overhead swags across street/alley/canal
      const swags = [];
      const nSwag = settingK === 'Alley' ? 2 : (g.home ? 1 : R.int(1, 2));
      for (let k = 0; k < nSwag; k++) {
        const ya = k ? R.int(8, 11) : (g.home ? 0 : R.int(-1, 2)), yb = ya + (g.home ? 2 : R.int(-2, 3)), sag = g.home ? 5.5 : R.range(4, 6.5);
        const pts = [];
        for (let x = -1; x <= n; x++) { const u = (x + 1) / (n + 1); pts.push([x, Math.round(ya + (yb - ya) * u + sag * 4 * u * (1 - u))]); }
        const sb = [];
        for (let x = 4 + k * 3; x < n - 3; x += 7) sb.push({ x, y: pts[x + 1][1] + 1, s: 2 });
        swags.push({ pts, sb });
      }
      let bi = 0;
      for (const B of bulbAll) { B.i = bi++; B.c = BC[B.i % BC.length]; }
      for (const S of swags) for (const B of S.sb) { B.i = bi++; B.c = BC[B.i % BC.length]; }

      // ---- live cast (Walkers, Carollers, Sleigh, Snowman, Reindeer)
      const people = [];
      const nPeople = visitorK === 'Walkers' ? (g.home ? 2 : R.int(2, 3)) : visitorK === 'Snowman' ? 1 : 0;
      const walkY = settingK === 'Canal' ? 18 : 33;
      for (let k = 0; k < nPeople; k++) {
        const dir = k % 2 ? -1 : 1;
        people.push({ dir, x0: g.home ? [6, 30][k] : R.range(0, n), v: R.range(1.6, 2.4) * dir, y: walkY + k * 2, coat: hx(COATS[(seed + k) % COATS.length]), knit: hx(KNITS[(seed + k * 2) % KNITS.length]), knit2: hx(KNITS[(seed + k * 2 + 1) % KNITS.length]), ph: R.range(0, 9) });
      }
      const skin = hx('#b07c64'), hair = hx('#3a2420');
      const F = flakes(R, n, SK.snow);
      const carolX = treeX < 25 ? treeX + 12 : treeX - 18;
      const propY = settingK === 'Canal' ? 23 : 37;

      // precompute aurora ribbon palette if Northern Lights
      const AUR = [hx('#2cb898'), hx('#54d4b0'), hx('#7c78e8')];

      // interactive state (deterministic, zero R draws!)
      const ripples = [], trail = [];
      let tapId = 0, starBoostT = -10;

      function level(B, t) {
        const i = B.i, p = CL_PATTERNS[pat];
        let base = 1;
        if (p === 'Chase') { const s = Math.floor(t * 5); base = ((i - s) % 3 + 3) % 3 === 0 ? 0.45 : 1; }
        else if (p === 'Twinkle') { const sl = Math.floor(t * 2.2 + K.hash(i, 1, seed) * 7); base = K.hash(i, sl, seed) < 0.74 ? 1 : 0.15; }
        else if (p === 'Wave') { const v = 0.5 + 0.5 * Math.sin(B.x * 0.38 - t * 4 + (B.s > 1 ? 0 : B.y * 0.25)); base = v > 0.5 ? 1 : v > 0.2 ? 0.5 : 0.15; }
        else { const v = Math.sin(t * 5.2 + K.hash(i, 2, seed) * TAU); base = v > 0.35 ? 1.15 : v > -0.35 ? 0.65 : 0.15; }
        for (const rp of ripples) {
          const dt = t - rp.t0; if (dt < 0 || dt > 1.8) continue;
          const r = dt * 28, dd = Math.abs(Math.hypot(B.x - rp.x, B.y - rp.y) - r);
          if (dd < 5.5) base = Math.max(base, 1.5);
        }
        return base;
      }

      function drawBulb(B, t, mx, my, down) {
        let L = level(B, t);
        if (down && Math.hypot(B.x - mx, B.y - my) < 11) L = Math.max(L, 1.45);
        const c = B.c;
        if (B.s > 1) {
          if (L > 0.4) spark(g, B.x, B.y, S_BIG, c[2], 0.26 * Math.min(1.4, L));
          put(g, B.x, B.y, hx('#2a2a3a')); put(g, B.x + 1, B.y, hx('#2a2a3a'));
          put(g, B.x, B.y + 1, L > 1.2 ? hx('#fffef2') : L > 0.8 ? c[3] : L > 0.4 ? c[2] : c[0]);
          put(g, B.x + 1, B.y + 1, L > 0.4 ? c[2] : c[0]);
          put(g, B.x, B.y + 2, L > 0.4 ? c[2] : c[0]); put(g, B.x + 1, B.y + 2, L > 0.4 ? c[1] : c[0]);
        } else {
          if (L > 0.4) spark(g, B.x, B.y, S_SMALL, c[2], 0.28 * Math.min(1.4, L));
          put(g, B.x, B.y, L > 1.2 ? hx('#fffef2') : L > 0.8 ? c[3] : L > 0.4 ? c[2] : c[0]);
        }
      }

      return (t) => {
        const sx = treeX, sy = starY + 2;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (Math.hypot(tx - sx, ty - sy) < 11) { pat = (pat + 1) % CL_PATTERNS.length; starBoostT = t; }
          else { starBoostT = t; }
          ripples.push({ x: tx, y: ty, t0: t, id: tapId++ });
          if (ripples.length > 5) ripples.shift();
        }
        const down = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (down) {
          trail.push({ x: mx, y: my, t0: t });
          if (trail.length > 14) trail.shift();
        }
        const wind = (SK.blizzard ? 2.4 : 0.5) + 0.4 * Math.sin(t * 0.3 + seed) + (down ? (mx - 25) * 0.06 : 0);
        d.set(bg.d);

        // live Northern Lights aurora curtain or twinkling frost stars
        if (SK.aurora) {
          for (let x = 0; x < n; x++) {
            const y0 = Math.round(4 + Math.sin(x * 0.14 + t * 0.8) * 2.5 + Math.sin(x * 0.07 - t * 0.5) * 1.5);
            const col = AUR[(Math.floor(x / 10 + t * 0.4)) % 3];
            for (let k = 0; k < 6; k++) {
              const yy = y0 + k;
              if (yy >= 0 && yy < 16) d[yy * n + x] = addc(d[yy * n + x], col, (1 - Math.abs(k - 2) / 4) * 0.32);
            }
          }
        }
        if (skyK === 'Starry Frost') {
          for (const stp of starPts) if (stp.big) {
            const tw = Math.sin(t * 3.2 + stp.ph) > 0;
            put(g, stp.x, stp.y, hx('#f4f4ff'));
            if (tw) { put(g, stp.x - 1, stp.y, SN[4]); put(g, stp.x + 1, stp.y, SN[4]); put(g, stp.x, stp.y - 1, SN[4]); put(g, stp.x, stp.y + 1, SN[4]); }
          }
        }

        // Canal shimmering live reflections
        if (settingK === 'Canal') {
          for (let y = G + 7; y < n; y++) {
            const sh = Math.round(Math.sin(t * 2.6 + y * 0.7) * 1.1);
            const srcY = Math.max(4, G - (y - G - 6) * 1.2 | 0);
            for (let x = 0; x < n; x++) {
              if ((y + x) % 3 === 0) continue;
              const sx0 = clamp(x + sh, 0, n - 1);
              const sc = bg.d[srcY * n + sx0];
              if ((sc & 255) > 160 || ((sc >> 8) & 255) > 140) d[y * n + x] = addc(d[y * n + x], sc, 0.36 * (1 - (y - G - 6) / 16));
            }
          }
        }

        fall(g, F, t, false, wind, SN[3], 0, 0, n, false);
        for (const B of bulbAll) drawBulb(B, t, mx, my, down);

        // the gold star: unmistakably the brightest focal point!
        const boost = Math.max(0, 1 - (t - starBoostT) * 0.8);
        const st = 0.5 + 0.5 * Math.sin(t * 2.2) + boost * 0.6;
        spark(g, sx, sy, S_STAR, warm, 0.28 + 0.22 * Math.min(1.4, st));
        const SG = hx('#ffc23e'), SL = hx('#ffe694');
        rect(g, sx - 1, sy - 1, 3, 3, SL); rect(g, sx, sy - 3, 1, 7, SG); rect(g, sx - 3, sy, 7, 1, SG);
        put(g, sx, sy - 2, SL); put(g, sx, sy + 2, SL); put(g, sx - 2, sy, SL); put(g, sx + 2, sy, SL);
        put(g, sx, sy, hx('#fffef6')); put(g, sx + 1, sy - 1, st > 0.5 ? hx('#fff8d8') : SL);
        if (st > 0.65) { put(g, sx, sy - 4, SG); put(g, sx, sy + 4, SG); put(g, sx - 4, sy, SG); put(g, sx + 4, sy, SG); }

        // Visitors (ultra-fast pre-outlined blits!)
        for (const p of people) {
          const span = n + 16, x = Math.round(((p.x0 + p.v * t) % span + span) % span - 8), fr = Math.floor(t * 3.5 + p.ph) & 1;
          K.blit(g, WALKER[fr], x - 1, p.y - 1, { _: ink, b: p.knit2, h: p.knit, k: hair, f: skin, s: p.knit2, c: p.coat, d: mix(p.coat, ink, 0.45), l: hx('#2a2236'), o: hx('#1e1828') }, p.dir < 0);
        }
        if (visitorK === 'Carollers') {
          for (let k = 0; k < 2; k++) {
            const cx0 = clamp(carolX + k * 7, 2, n - 10), bob = (Math.floor(t * 2.5 + k) & 1);
            K.blit(g, CAROL_SPR, cx0, propY - 1 + bob, { _: ink, h: hx(KNITS[k]), k: hair, f: skin, s: hx(KNITS[k + 1]), c: hx(COATS[k]), b: hx('#5a2824'), w: hx('#f4e8d4'), l: hx('#262034'), o: hx('#1a1624') });
          }
          // warm caroller lantern & drifting musical notes
          const lx = clamp(carolX + 6, 4, n - 5), ly = propY + 4;
          spark(g, lx, ly, S_SMALL, warm, 0.45); put(g, lx, ly, hx('#fff4c4'));
          const ny = propY - 3 - Math.floor((t * 3) % 7), nx = lx + Math.round(Math.sin(t * 2.5) * 2);
          put(g, nx, ny, hx('#ffe28a')); put(g, nx + 1, ny - 1, hx('#ffe28a'));
        } else if (visitorK === 'Sleigh') {
          const sx0 = Math.round(((t * 5.2 + seed) % (n + 18)) - 10), sy0 = settingK === 'Canal' ? 40 : 39;
          K.blit(g, SLEIGH_SPR, sx0, sy0, { _: ink, r: hx('#c82e38'), g: hx('#ffcf50'), k: settingK === 'Canal' ? hx('#6e82b4') : hx('#787890') });
          spark(g, sx0 + 9, sy0 + 1, S_SMALL, warm, 0.45);
        } else if (visitorK === 'Snowman') {
          const smx = treeX < 25 ? treeX + 12 : treeX - 16;
          K.blit(g, SNOWMAN_SPR, clamp(smx, 3, n - 11), propY, { _: ink, h: hx('#282438'), w: SN[5], k: ink, n: hx('#f27828'), s: hx('#d8323e') });
        } else if (visitorK === 'Reindeer') {
          const dx0 = treeX < 25 ? treeX + 12 : treeX - 15;
          K.blit(g, DEER_SPR, clamp(dx0, 3, n - 12), propY, { _: ink, a: hx('#d2a468'), h: hx('#8a5230'), b: hx('#6a3c24') });
          const clx = clamp(dx0, 3, n - 12) + 3, cly = propY + 4;
          spark(g, clx, cly, S_SMALL, hx('#ff4848'), 0.55); put(g, clx, cly, hx('#ffe28a'));
          // tiny sky sleigh gliding across the moonlit upper sky
          const flyX = Math.round(((t * 4.5) % (n + 12)) - 6), flyY = 4 + Math.round(Math.sin(t * 1.4));
          put(g, flyX, flyY, hx('#ffe08a')); put(g, flyX - 2, flyY, SN[4]); put(g, flyX + 2, flyY, hx('#ff6464'));
        }

        // foreground swags
        for (const S of swags) {
          for (const [x, y] of S.pts) put(g, x, y, hx('#181a2c'));
          for (const B of S.sb) drawBulb(B, t, mx, my, down);
        }

        // tap festive spark bursts + expanding shimmer ring
        for (const rp of ripples) {
          const dt = t - rp.t0; if (dt < 0 || dt > 1.6) continue;
          const fade = 1 - dt / 1.6;
          spark(g, Math.round(rp.x), Math.round(rp.y), S_SPARK, warm, 0.36 * fade);
          for (let k = 0; k < 12; k++) {
            const ang = k * TAU / 12 + K.hash(k, rp.id, seed) * 0.35, dist = 2 + dt * 15;
            const px = Math.round(rp.x + Math.cos(ang) * dist), py = Math.round(rp.y + Math.sin(ang) * dist + dt * dt * 4);
            const c = BC[k % BC.length];
            put(g, px, py, fade > 0.45 ? c[3] : c[2]);
          }
        }
        // drag handheld lantern glow + swirling warm motes
        for (const tr of trail) {
          const dt = t - tr.t0; if (dt > 0.95) continue;
          const f = 1 - dt / 0.95;
          spark(g, Math.round(tr.x), Math.round(tr.y), S_SPARK, warm, 0.28 * f);
          put(g, Math.round(tr.x), Math.round(tr.y), f > 0.55 ? hx('#fff4c4') : hx('#ffc458'));
        }
        if (down) spark(g, Math.round(mx), Math.round(my), S_LANT, warm, 0.32);

        fall(g, F, t, true, wind, SN[4], SN[5], 0, n, false);

        // Rare Find (Standard prints only): Tier 1 Holiday Bell / Tier 2 Snow Robin
        if (rf.tier === 1) {
          // Gleaming golden Holiday Bell & holly ribbon swaying from the upper festive wire!
          const bx0 = clamp(treeX < 25 ? 36 : 13, 7, n - 8), by0 = 9;
          const sw = Math.round(Math.sin(t * 2.4) * 1.1);
          const bx = bx0 + sw;
          // Holly leaves & red bow atop bell
          put(g, bx - 2, by0 - 2, hx('#2a7a3e')); put(g, bx + 2, by0 - 2, hx('#2a7a3e'));
          put(g, bx - 1, by0 - 2, hx('#e03038')); put(g, bx, by0 - 2, hx('#ff7870')); put(g, bx + 1, by0 - 2, hx('#e03038'));
          // Burnished gold bell body
          rect(g, bx - 1, by0 - 1, 3, 2, hx('#e4b034'));
          rect(g, bx - 2, by0 + 1, 5, 2, hx('#ffd254'));
          put(g, bx - 1, by0, hx('#fff6b8')); put(g, bx - 1, by0 + 1, hx('#fffef0'));
          put(g, bx + 2, by0 + 1, hx('#a87218')); put(g, bx + 2, by0 + 2, hx('#a87218'));
          put(g, bx + sw, by0 + 3, hx('#ffe684')); // swinging clapper
          if (Math.sin(t * 4.5) > 0.25) spark(g, bx, by0, S_SMALL, warm, 0.42);
        } else if (rf.tier === 2) {
          // Plump red-breasted Snow Robin fluttering across the snowy scene with warm chirp notes!
          const rx = clamp(Math.round(n * 0.5 + Math.sin(t * 1.05) * 15), 5, n - 6);
          const ry = clamp(Math.round(14 + Math.sin(t * 2.7) * 3.2), 6, G - 8);
          const dir = Math.cos(t * 1.05) >= 0 ? 1 : -1;
          const wf = (Math.floor(t * 10) & 1);
          const b1 = hx('#4e362a'), b2 = hx('#866048'), red = hx('#e43e32'), bk = hx('#f4bc38');
          put(g, rx - dir * 2, ry + 1, b1); put(g, rx - dir, ry, b2); put(g, rx, ry, b2);
          put(g, rx + dir, ry, red); put(g, rx, ry + 1, red); // bright robin breast!
          put(g, rx + dir, ry - 1, b2); put(g, rx + dir * 2, ry - 1, ink); put(g, rx + dir * 3, ry - 1, bk);
          // Flapping wings
          put(g, rx - dir, ry - (wf ? 2 : 1), b1); put(g, rx, ry - (wf ? 2 : 1), hx('#c4a488'));
          // Warm golden note trail
          if (Math.sin(t * 3.8) > 0.35) put(g, rx - dir * 3, ry - 1, hx('#ffe884'));
        }
      };
    },
  });

  // ---------------------------------------------------------------- Gingerbread House
  const GH_SETTINGS = {
    'Evening Kitchen': { wall: pal(['#0b1026', '#121832', '#1b1d40', '#25224c', '#302956']), table: pal(['#261c2c', '#362836', '#463440', '#58444c']), amb: hx('#1a1838'), mode: 'win' },
    'Bakery Hearth': { wall: pal(['#201218', '#2c1820', '#3a2028', '#482930', '#583438']), table: pal(['#301c16', '#462a20', '#5c3828', '#724832']), amb: hx('#281620'), mode: 'pan' },
    'Pantry Tiles': { wall: pal(['#0c1822', '#11202c', '#172936', '#1e3340', '#263d4a']), table: pal(['#222432', '#303240', '#404250', '#525260']), amb: hx('#14202e'), mode: 'tile' },
    'Snowy Sill': { wall: pal(['#060b20', '#0b1432', '#122048', '#1c2e5e', '#283e74']), table: pal(['#2e324a', '#424864', '#58607e', '#707898']), amb: hx('#121c3a'), mode: 'sill' },
  };
  // sweets: [deep, base, lit] for each of three colours — zero #1afe49!
  const GH_SWEETS = {
    'Cherry & Gold': [['#7a1424', '#dc2c3e', '#ff8082'], ['#a85216', '#ffaa32', '#ffd878'], ['#186238', '#34aa62', '#8ee0a2']],
    Peppermint: [['#801628', '#e23244', '#ff8892'], ['#7886a8', '#c8d2e8', '#f6f0f4'], ['#1a4e88', '#4aa8e8', '#a6dcff']],
    Citrus: [['#966410', '#ffca38', '#fff29c'], ['#9e3a14', '#f2742c', '#ffb668'], ['#7a1848', '#d83878', '#ff94be']],
    Sugarplum: [['#6c1646', '#c83882', '#ff92c8'], ['#3e2478', '#7c58d8', '#c0a8ff'], ['#9e6414', '#ffc448', '#fff0a4']],
  };
  const GH_PLATES = { Blue: '#3858ac', Holly: '#aa2a36', Gold: '#c48c28', Sage: '#3a7a68' };
  const GMAN_SPR = sprOut(['..gg..', '.gwgw.', '..gg..', 'gggggg', '.gbgb.', '.gggg.', '.g..g.']);
  const MOUSE_SPR = sprOut(['.p.p.', 'wwwww', 'wkwww', '.wwww', '....p']);

  // ---- Legendary 1: Sugar Crystal (Spun-sugar & winter-ice palace on a frozen mirror pond)
  function makeGHCrystal(R, g, leg) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const crysK = LR.pick(['Glacier', 'Amethyst', 'Opaline']);
    const spireK = LR.pick(['Twin Turrets', 'Crown Peak', 'Crystal Arch']);
    const aurK = LR.pick(['Calm', 'Curtain', 'Starfall']);
    T(g, 'Crystal', crysK); T(g, 'Spire', spireK); T(g, 'Aurora', aurK);

    const CR = {
      Glacier: { sky: pal(['#060d24', '#0b183a', '#122652', '#1c386c']), wall: pal(['#244c7c', '#427cb0', '#74b4de', '#b8e4fa', '#eaf8ff']), pond: pal(['#08122a', '#0e1e40', '#162c58']), core: pal(['#ffaa38', '#ffd868', '#fff4b8', '#fffef0']), aur: [hx('#48c8d8'), hx('#88a8ff')] },
      Amethyst: { sky: pal(['#100824', '#1c103c', '#2c1a56', '#3e2672']), wall: pal(['#44266e', '#6c429e', '#a06ed0', '#d2a8f2', '#f4e6ff']), pond: pal(['#120a26', '#1e123e', '#2c1c56']), core: pal(['#ffae44', '#ffda7a', '#fff4c0', '#fffef2']), aur: [hx('#c868e8'), hx('#74b8f8')] },
      Opaline: { sky: pal(['#081822', '#102836', '#1a3c4c', '#265264']), wall: pal(['#2c626e', '#4c949c', '#82c8c8', '#c6ece8', '#f2fffc']), pond: pal(['#0a1a24', '#122a38', '#1c3e50']), core: pal(['#ff8c48', '#ffc46a', '#ffebb0', '#fffdf0']), aur: [hx('#68d8c0'), hx('#ffaa8c')] },
    }[crysK];

    const ink = hx('#0c1228'), bg = K.layer(n), hl = K.layer(n), panes = [];
    const PY = 38;
    grad(bg, 0, PY, CR.sky);
    grad(bg, PY, n, CR.pond);
    for (let x = 0; x < n; x++) put(bg, x, PY, CR.wall[1]);
    // distant crystal stalagmites / icy mountains
    for (let x = 0; x < n; x++) {
      const mh = Math.round(5 + Math.abs(Math.sin(x * 0.22 + seed)) * 7);
      for (let y = PY - mh; y < PY; y++) if (bg.d[y * n + x]) bg.d[y * n + x] = mix(CR.sky[2], CR.wall[0], 0.5);
    }
    // spun-sugar crystal house silhouette (varied framing, crystal pines & candy-crystal trim from LR!)
    const cx = 25 + LR.pick([-2, 0, 2]), yb = PY, wallH = 14, ye = yb - wallH, pky = ye - 11;
    const moonX = cx < 25 ? 41 : 9, hasMoon = LR.bool(0.55);
    if (hasMoon) {
      shine(bg, halo(n, moonX, 8, 5.5), CR.aur[0], 0.32);
      K.ell(bg, moonX, 8, 2.6, 2.6, CR.wall[4]);
    }
    // little crystal sugar pines flanking the frozen shore
    const treeSide = LR.pick([-1, 1, 0]);
    for (const sx of treeSide === 0 ? [6, 43] : [treeSide < 0 ? 6 : 43]) {
      for (let k = 0; k < 3; k++) {
        for (let y = 0; y < 4; y++) {
          const hw = 1 + k + (y >> 1);
          for (let x = sx - hw; x <= sx + hw; x++) put(hl, x, 27 + k * 3 + y, y === 0 ? CR.wall[4] : CR.wall[2]);
        }
      }
    }
    // crystalline main gable body with faceted shading
    for (let y = pky; y < yb; y++) for (let x = cx - 12; x <= cx + 12; x++) {
      if (y < ye && Math.abs(x - cx) > (y - pky) / (ye - pky) * 12) continue;
      const facetV = ((x - cx + y) % 5 === 0) ? 3 : x < cx ? 2 : 1;
      put(hl, x, y, CR.wall[facetV]);
    }
    // crystalline roof icicles & sugar-crystal gumdrops along eaves
    line(hl, cx - 13, ye + 1, cx, pky - 1, (x, y) => { put(hl, x, y, CR.wall[4]); put(hl, x, y + 1, CR.wall[3]); });
    line(hl, cx, pky - 1, cx + 13, ye + 1, (x, y) => { put(hl, x, y, CR.wall[3]); put(hl, x, y + 1, CR.wall[2]); });
    for (let x = cx - 12; x <= cx + 12; x += 3) {
      const len = 1 + (Math.abs(x) % 3);
      for (let q = 0; q < len; q++) put(hl, x, ye + 2 + q, CR.wall[4 - Math.min(2, q)]);
      put(hl, x, yb - 2, CR.aur[Math.abs(x) & 1]);
    }
    // Spire structural variation!
    if (spireK === 'Twin Turrets') {
      for (const sx of [cx - 11, cx + 11]) {
        rect(hl, sx - 2, ye - 5, 5, wallH + 5, CR.wall[2]);
        rect(hl, sx - 2, ye - 5, 2, wallH + 5, CR.wall[3]);
        poly(hl, [sx - 3, ye - 5, sx, ye - 13, sx + 3, ye - 5], CR.wall[4]);
      }
    } else if (spireK === 'Crown Peak') {
      poly(hl, [cx - 4, pky + 2, cx, pky - 7, cx + 4, pky + 2], CR.wall[4]);
      put(hl, cx - 5, pky - 2, CR.wall[4]); put(hl, cx + 5, pky - 2, CR.wall[4]);
    } else {
      // Crystal Arch wings
      for (const s of [-1, 1]) {
        poly(hl, [cx + s * 12, yb, cx + s * 12, ye + 2, cx + s * 17, ye + 5, cx + s * 17, yb], CR.wall[1]);
        line(hl, cx + s * 12, ye + 2, cx + s * 17, ye + 5, CR.wall[4]);
      }
    }
    // glowing prism-lit arched doorway & lancet crystal windows
    for (let y = yb - 9; y < yb; y++) for (let x = cx - 3; x <= cx + 3; x++) {
      if (y < yb - 7 && Math.abs(x - cx) > 1 + (y - (yb - 9))) continue;
      if (x === cx - 3 || x === cx + 3 || y === yb - 9) put(hl, x, y, CR.wall[4]);
      else { put(hl, x, y, CR.core[1]); panes.push({ x, y, i: y * n + x, w: 1 - Math.abs(x - cx) * 0.2 }); }
    }
    for (const wx of [cx - 8, cx + 7]) {
      rect(hl, wx - 1, ye + 3, 4, 6, CR.wall[4]);
      for (let y = ye + 4; y < ye + 8; y++) for (let x = wx; x < wx + 2; x++) {
        put(hl, x, y, CR.core[1]); panes.push({ x, y, i: y * n + x, w: 0.85 });
      }
    }
    // round rose crystal window in gable
    K.ell(hl, cx, pky + 6, 2.8, 2.8, CR.wall[4]);
    K.ell(hl, cx, pky + 6, 1.8, 1.8, (x, y) => { panes.push({ x, y, i: y * n + x, w: 0.9 }); return CR.core[2]; });
    K.commit(bg, hl, ink);
    const glowH = halo(n, cx, ye + 6, 11);

    const motes = [];
    for (let k = 0; k < 24; k++) motes.push({ x: LR.range(2, n - 2), y0: LR.range(0, PY), v: LR.range(1.5, 3.8), ph: LR.range(0, TAU) });
    const chimes = [], trail = [];
    let tapId = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        chimes.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapId++ });
        if (chimes.length > 5) chimes.shift();
      }
      if (g.input.down && g.input.inside) {
        trail.push({ x: g.input.x * n, y: g.input.y * n, t0: t });
        if (trail.length > 14) trail.shift();
      }
      d.set(bg.d);
      // aurora shimmer in background sky
      if (aurK !== 'Calm') {
        for (let x = 0; x < n; x++) {
          const ay = Math.round(5 + Math.sin(x * 0.16 + t * 0.9) * 3);
          for (let k = 0; k < 5; k++) {
            const yy = ay + k;
            if (yy >= 0 && yy < 16 && bg.d[yy * n + x] === CR.sky[Math.min(3, Math.floor(yy / 10))]) {
              d[yy * n + x] = addc(d[yy * n + x], CR.aur[(x >> 4) & 1], 0.25);
            }
          }
        }
      }
      // pulsing prism lantern core inside crystal house
      const pulse = 0.78 + 0.22 * Math.sin(t * 4.2);
      shine(g, glowH, CR.core[0], 0.26 * pulse);
      for (const p of panes) {
        const k = p.w * pulse;
        d[p.i] = k > 0.72 ? CR.core[3] : k > 0.48 ? CR.core[2] : CR.core[1];
      }
      // mirrored rippled reflection in the frozen pond below!
      for (let y = PY + 1; y < n; y++) {
        const srcY = PY - (y - PY) * 2;
        if (srcY < 4) continue;
        const sh = Math.round(Math.sin(t * 2.5 + y * 0.9) * 1);
        for (let x = 6; x < n - 6; x++) {
          const sc = d[srcY * n + clamp(x + sh, 0, n - 1)];
          if ((sc & 255) > 100 || (sc >> 16 & 255) > 130) d[y * n + x] = addc(d[y * n + x], sc, 0.34 * (1 - (y - PY) / 13));
        }
      }
      // rising prismatic sugar motes
      for (const m of motes) {
        const my = ((m.y0 - t * m.v) % PY + PY) % PY;
        const mx = m.x + Math.sin(t * 1.1 + m.ph) * 1.5;
        put(g, mx, my, Math.sin(t * 4 + m.ph) > 0 ? CR.wall[4] : CR.aur[0]);
      }
      // tap crystal chime burst
      for (const ch of chimes) {
        const dt = t - ch.t0; if (dt < 0 || dt > 1.7) continue;
        const fade = 1 - dt / 1.7;
        spark(g, Math.round(ch.x), Math.round(ch.y), S_SPARK, CR.wall[4], 0.45 * fade);
        for (let k = 0; k < 10; k++) {
          const ang = k * TAU / 10 + K.hash(k, ch.id, seed) * 0.3, rr = 2 + dt * 14;
          put(g, Math.round(ch.x + Math.cos(ang) * rr), Math.round(ch.y + Math.sin(ang) * rr), k & 1 ? CR.core[3] : CR.aur[0]);
        }
      }
      // drag frost-beam sparkle trail
      for (const tr of trail) {
        const dt = t - tr.t0; if (dt > 1.0) continue;
        const f = 1 - dt;
        spark(g, Math.round(tr.x), Math.round(tr.y), S_SPARK, CR.wall[3], 0.35 * f);
        put(g, Math.round(tr.x), Math.round(tr.y), hx('#fffef6'));
      }
    };
  }

  // ---- Legendary 2: Vector Chalet (Tron-like Laser Wireframe Matrix on indigo-black perspective grid)
  function makeGHVector(R, g, leg) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const gridK = LR.pick(['Legacy Cyan', 'Solar Amber', 'Synth Magenta']);
    const modelK = LR.pick(['Iso Chalet', 'Twin Gable', 'Spire Tower', 'Cyber A-Frame']);
    const scanK = LR.pick(['Vertical Sweep', 'Horizon Pulse', 'Dual Cross']);
    T(g, 'Grid', gridK); T(g, 'Model', modelK); T(g, 'Scan', scanK);

    const TR = {
      'Legacy Cyan': {
        void: pal(['#040614', '#060a1e', '#09102c', '#0e183c']),
        grid: hx('#102a54'), gridHi: hx('#1e548e'), fill: hx('#091632'),
        wireDim: hx('#165a8a'), wire: hx('#34d8ff'), wireHot: hx('#b8f6ff'), core: hx('#f4feff'),
        acc: hx('#ff9a2e'), accHot: hx('#ffe288'), scan: hx('#58eeff'),
      },
      'Solar Amber': {
        void: pal(['#070516', '#0c0922', '#130e32', '#1c1544']),
        grid: hx('#3a241c'), gridHi: hx('#704422'), fill: hx('#181028'),
        wireDim: hx('#8e4e18'), wire: hx('#ffae34'), wireHot: hx('#ffe696'), core: hx('#fffdf0'),
        acc: hx('#38e0ff'), accHot: hx('#c4f8ff'), scan: hx('#ffd058'),
      },
      'Synth Magenta': {
        void: pal(['#080416', '#100824', '#1a0e36', '#26144a']),
        grid: hx('#381448'), gridHi: hx('#6a227c'), fill: hx('#1a0c30'),
        wireDim: hx('#7a1c68'), wire: hx('#ff48bc'), wireHot: hx('#ffb8e8'), core: hx('#fff2fc'),
        acc: hx('#3ce8ff'), accHot: hx('#c8f8ff'), scan: hx('#ff74d2'),
      },
    }[gridK];

    const bg = K.layer(n);
    const wire = new Uint8Array(n * n); // 0=none, 1=dim depth edge, 2=primary neon edge, 3=vertex node, 4=window core
    const winPx = [], nodes = [], chimVoxels = [];
    const GY = 36;

    // Deep tinted indigo-black cyber void
    grad(bg, 0, GY, TR.void);
    grad(bg, GY, n, [TR.void[2], TR.void[1], TR.void[0]]);

    // Faint distant cyber horizon peaks above GY
    for (let x = 0; x < n; x++) {
      const mh = Math.round(2 + Math.abs(Math.sin(x * 0.21 + seed)) * 4.5);
      put(bg, x, GY - mh, TR.grid);
    }

    // Crisp Tron perspective grid floor receding to vanishing point (25, 31)
    rect(bg, 0, GY, n, 1, TR.gridHi);
    const gridRows = [37, 39, 42, 46];
    for (const ry of gridRows) rect(bg, 0, ry, n, 1, TR.grid);
    for (let k = -4; k <= 4; k++) {
      const bx = 25 + k * 9;
      line(bg, 25 + Math.round(k * 2.2), GY, bx, n - 1, (x, y) => {
        if (x >= 0 && x < n && y >= GY && y < n) bg.d[y * n + x] = TR.grid;
      });
    }

    // Holographic circular platter ring projected onto the Tron floor beneath the chalet
    for (let a = 0; a < 44; a++) {
      const th = a * TAU / 44;
      const px = Math.round(25 + Math.cos(th) * 18), py = Math.round(39 + Math.sin(th) * 3.2);
      if (px > 1 && px < n - 2 && py >= GY && py < n - 1) {
        bg.d[py * n + px] = TR.wireDim;
        wire[py * n + px] = 1;
      }
    }

    // Vector wireframe drawing helpers
    const drawEdge = (x0, y0, x1, y1, lvl = 2, col = null) => {
      const c = col || (lvl === 1 ? TR.wireDim : TR.wire);
      line(bg, x0, y0, x1, y1, (x, y) => {
        if (x >= 0 && y >= 0 && x < n && y < n && wire[y * n + x] <= lvl) {
          bg.d[y * n + x] = c;
          wire[y * n + x] = lvl;
        }
      });
    };
    const addNode = (x, y, acc = false) => {
      if (x >= 1 && y >= 1 && x < n - 1 && y < n - 1) {
        bg.d[y * n + x] = acc ? TR.accHot : TR.wireHot;
        wire[y * n + x] = 3;
        nodes.push({ x, y, acc });
      }
    };
    const fillInterior = (pts) => {
      poly(bg, pts, (x, y) => mix(bg.d[y * n + x], TR.fill, 0.72));
    };
    const drawWin = (x0, y0, w, h) => {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
        bg.d[y * n + x] = TR.acc;
        wire[y * n + x] = 4;
        winPx.push(y * n + x);
      }
      drawEdge(x0 - 1, y0 - 1, x0 + w, y0 - 1, 2);
      drawEdge(x0 - 1, y0 + h, x0 + w, y0 + h, 2);
      drawEdge(x0 - 1, y0 - 1, x0 - 1, y0 + h, 2);
      drawEdge(x0 + w, y0 - 1, x0 + w, y0 + h, 2);
    };
    const drawScallop = (x0, x1, y) => {
      for (let x = x0; x <= x1; x++) {
        const sy = y + ((x % 4 === 0 || x % 4 === 3) ? 0 : 1);
        bg.d[sy * n + x] = TR.wireHot;
        wire[sy * n + x] = 2;
      }
    };

    const yb = 38;
    let chimPos = { x: 31, y: 8 };

    if (modelK === 'Iso Chalet') {
      // Iconic 3/4 3D isometric Tron wireframe gingerbread chalet with visible internal back-frame depth!
      const fx0 = 9, fx1 = 27, sx1 = 40, ye = 24, pky = 12, sye = 20, spky = 8;
      fillInterior([fx0, yb, fx0, ye, 18, pky, 31, spky, sx1, sye, sx1, yb - 4, fx1, yb]);
      // Back-face hidden wireframe depth vectors (dimmer cyan/amber/magenta so 3D hologram reads instantly!)
      drawEdge(fx0 + 13, yb - 4, sx1, yb - 4, 1);
      drawEdge(fx0 + 13, sye, fx0 + 13, yb - 4, 1);
      drawEdge(fx0, yb, fx0 + 13, yb - 4, 1);
      drawEdge(fx0, ye, fx0 + 13, sye, 1);
      // Roof wireframe lattice ribs
      for (let k = 1; k < 4; k++) {
        drawEdge(18 + k * 3, pky - k, fx1 + k * 3, ye - k, 1);
        addNode(18 + k * 3, pky - k, true);
      }
      // Primary blazing 3D outer wireframe silhouette
      drawEdge(fx0, yb, fx1, yb, 2); drawEdge(fx1, yb, sx1, yb - 4, 2);
      drawEdge(fx0, ye, fx0, yb, 2); drawEdge(fx1, ye, fx1, yb, 2); drawEdge(sx1, sye, sx1, yb - 4, 2);
      drawEdge(fx0 - 1, ye + 1, 18, pky, 2); drawEdge(18, pky, fx1 + 1, ye + 1, 2);
      drawEdge(18, pky, 31, spky, 2); drawEdge(31, spky, sx1 + 1, sye + 1, 2);
      drawEdge(fx1 + 1, ye + 1, sx1 + 1, sye + 1, 2);
      drawScallop(fx0, fx1, ye + 1);
      // Chimney wireframe
      drawEdge(30, 12, 30, 6, 2); drawEdge(34, 14, 34, 6, 2); drawEdge(29, 6, 35, 6, 2);
      chimPos = { x: 32, y: 5 };
      // Arched neon candy-cane portal door + glowing accent windows!
      drawEdge(15, yb, 15, 30, 2); drawEdge(21, yb, 21, 30, 2);
      drawEdge(15, 30, 18, 28, 2); drawEdge(18, 28, 21, 30, 2);
      drawEdge(16, 36, 20, 32, 1, TR.acc); drawEdge(16, 33, 19, 30, 1, TR.acc);
      drawWin(16, 17, 4, 4);
      drawWin(30, 26, 4, 5);
      // Key blazing vector vertices
      for (const [vx, vy] of [[fx0, yb], [fx1, yb], [sx1, yb - 4], [18, pky], [31, spky], [fx0, ye], [fx1, ye], [sx1, sye]]) addNode(vx, vy);
    } else if (modelK === 'Twin Gable') {
      // Grand symmetrical double-peaked wireframe manor with X-truss depth & twin glowing bay windows!
      const x0 = 8, x1 = 42, ye = 23, pky = 10;
      fillInterior([x0, yb, x0, ye, 16, pky, 25, ye - 4, 34, pky, x1, ye, x1, yb]);
      // Internal wireframe roof trusses & floor deck
      drawEdge(x0 + 1, ye, x1 - 1, ye, 1);
      drawEdge(16, pky + 2, 16, ye, 1); drawEdge(34, pky + 2, 34, ye, 1);
      drawEdge(x0, yb, 25, ye, 1); drawEdge(x1, yb, 25, ye, 1);
      // Primary crisp neon outer wireframe
      drawEdge(x0, yb, x1, yb, 2); drawEdge(x0, ye, x0, yb, 2); drawEdge(x1, ye, x1, yb, 2);
      drawEdge(x0 - 1, ye + 1, 16, pky, 2); drawEdge(16, pky, 25, ye - 4, 2);
      drawEdge(25, ye - 4, 34, pky, 2); drawEdge(34, pky, x1 + 1, ye + 1, 2);
      drawScallop(x0, x1, ye + 1);
      // Dual wireframe chimneys
      drawEdge(10, 17, 10, 9, 2); drawEdge(13, 14, 13, 9, 2); drawEdge(9, 9, 14, 9, 2);
      drawEdge(37, 14, 37, 9, 2); drawEdge(40, 17, 40, 9, 2); drawEdge(36, 9, 41, 9, 2);
      chimPos = { x: 11, y: 8 };
      // Central grand arched cyber door + 4 blazing glowing windows
      drawEdge(22, yb, 22, 29, 2); drawEdge(28, yb, 28, 29, 2);
      drawEdge(22, 29, 25, 27, 2); drawEdge(25, 27, 28, 29, 2);
      drawEdge(23, 36, 27, 32, 1, TR.acc); drawEdge(23, 33, 27, 29, 1, TR.acc);
      drawWin(11, 28, 5, 5); drawWin(34, 28, 5, 5);
      drawWin(14, 16, 4, 4); drawWin(32, 16, 4, 4);
      for (const [vx, vy, ac] of [[x0, yb, false], [x1, yb, false], [16, pky, true], [34, pky, true], [25, ye - 4, true], [x0, ye, false], [x1, ye, false]]) addNode(vx, vy, ac);
    } else if (modelK === 'Spire Tower') {
      // Spire Tower: wireframe cottage fused with a tall conical Tron turret spire & latitude rings!
      const c0 = 8, c1 = 27, ye = 24, pky = 13, tx = 34, tTop = 17, sTop = 6;
      fillInterior([c0, yb, c0, ye, 17, pky, c1, ye, c1, tTop, tx, sTop, tx + 6, tTop, tx + 6, yb]);
      // Internal wireframe depth & conical turret latitude rings
      drawEdge(c0 + 1, ye, c1 - 1, ye, 1);
      drawEdge(17, pky + 2, 17, ye, 1);
      drawEdge(tx - 4, 23, tx + 4, 23, 1); drawEdge(tx - 4, 30, tx + 4, 30, 1);
      drawEdge(tx, sTop + 2, tx, yb, 1);
      // Primary crisp wireframe silhouette
      drawEdge(c0, yb, tx + 5, yb, 2);
      drawEdge(c0, ye, c0, yb, 2); drawEdge(c1, ye, c1, yb, 2);
      drawEdge(c0 - 1, ye + 1, 17, pky, 2); drawEdge(17, pky, c1 + 1, ye + 1, 2);
      drawScallop(c0, c1, ye + 1);
      // Tall pointed wireframe turret spire
      drawEdge(tx - 5, tTop, tx - 5, yb, 2); drawEdge(tx + 5, tTop, tx + 5, yb, 2);
      drawEdge(tx - 6, tTop + 1, tx, sTop, 2); drawEdge(tx, sTop, tx + 6, tTop + 1, 2);
      drawEdge(tx - 5, tTop, tx + 5, tTop, 2);
      // Cottage chimney
      drawEdge(10, 19, 10, 11, 2); drawEdge(13, 16, 13, 11, 2); drawEdge(9, 11, 14, 11, 2);
      chimPos = { x: 11, y: 10 };
      // Arched cottage doorway + gable oculus + twin vertical turret lancet windows
      drawEdge(14, yb, 14, 30, 2); drawEdge(20, yb, 20, 30, 2);
      drawEdge(14, 30, 17, 28, 2); drawEdge(17, 28, 20, 30, 2);
      drawEdge(15, 36, 19, 32, 1, TR.acc);
      drawWin(15, 18, 4, 4);
      drawWin(tx - 2, 20, 4, 5); drawWin(tx - 2, 29, 4, 5);
      for (const [vx, vy, ac] of [[c0, yb, false], [tx + 5, yb, false], [17, pky, true], [tx, sTop, true], [tx - 6, tTop + 1, false], [tx + 6, tTop + 1, false]]) addNode(vx, vy, ac);
    } else {
      // Cyber A-Frame: steep futuristic alpine Tron wireframe chalet with balcony deck & glowing attic windows!
      const pky = 7, xL = 8, xR = 42, balY = 24;
      fillInterior([xL, yb, 25, pky, xR, yb]);
      // Internal A-frame wireframe truss rafters & central spine
      drawEdge(25, pky + 2, 25, balY, 1);
      drawEdge(16, balY, 25, 16, 1); drawEdge(34, balY, 25, 16, 1);
      drawEdge(xL + 4, yb, 25, balY, 1); drawEdge(xR - 4, yb, 25, balY, 1);
      // Primary blazing outer A-frame vectors + balcony rail
      drawEdge(xL, yb, xR, yb, 2);
      drawEdge(xL - 1, yb, 25, pky, 2); drawEdge(25, pky, xR + 1, yb, 2);
      drawEdge(14, balY, 36, balY, 2);
      drawEdge(15, balY + 2, 35, balY + 2, 1);
      drawScallop(14, 36, balY);
      // Chimney perched on right slope
      drawEdge(32, 16, 32, 8, 2); drawEdge(36, 20, 36, 8, 2); drawEdge(31, 8, 37, 8, 2);
      chimPos = { x: 34, y: 7 };
      // Central arched portal + flanking bay windows + twin upper attic windows
      drawEdge(22, yb, 22, 30, 2); drawEdge(28, yb, 28, 30, 2);
      drawEdge(22, 30, 25, 28, 2); drawEdge(25, 28, 28, 30, 2);
      drawEdge(23, 36, 27, 32, 1, TR.acc);
      drawWin(14, 29, 5, 5); drawWin(31, 29, 5, 5);
      drawWin(19, 17, 4, 4); drawWin(27, 17, 4, 4);
      for (const [vx, vy, ac] of [[xL, yb, false], [xR, yb, false], [25, pky, true], [14, balY, true], [36, balY, true]]) addNode(vx, vy, ac);
    }

    // Subtle soft glow pre-baked around the blazing windows so the chalet radiates onto the void
    for (const wi of winPx) {
      const wx = wi % n, wy = (wi / n) | 0;
      if ((wx + wy) % 3 === 0) spark(bg, wx, wy, S_SMALL, TR.acc, 0.14);
    }

    // Precompute wire pixel list for fast per-frame laser scan ignition!
    const wirePts = [];
    for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) {
      const w = wire[y * n + x];
      if (w > 0) wirePts.push({ x, y, i: y * n + x, w });
    }
    for (let k = 0; k < 5; k++) chimVoxels.push({ off: k * 0.45 });

    const pulses = [], trail = [];
    let scanBoostT = -10, tapId = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        scanBoostT = t;
        pulses.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapId++ });
        if (pulses.length > 5) pulses.shift();
      }
      const down = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      if (down) {
        trail.push({ x: mx, y: my, t0: t });
        if (trail.length > 14) trail.shift();
      }

      d.set(bg.d);

      // Animated Tron perspective floor pulse wave rolling toward viewer
      const gWave = GY + ((t * 5.5) % (n - GY));
      const gy0 = Math.round(gWave);
      if (gy0 >= GY && gy0 < n) {
        for (let x = 0; x < n; x++) d[gy0 * n + x] = addc(d[gy0 * n + x], TR.wire, 0.24);
      }

      // Crisp reflected wireframe glow mirrored softly on the Tron perspective grid floor
      for (let y = GY + 1; y < n - 1; y += 2) {
        const srcY = yb - (y - GY) * 2;
        if (srcY < 10 || srcY >= yb) continue;
        const fade = 0.24 * (1 - (y - GY) / 14);
        for (let x = 7; x < n - 7; x++) {
          const w = wire[srcY * n + x];
          if (w >= 2) d[y * n + x] = addc(d[y * n + x], w === 4 ? TR.acc : TR.wire, fade);
        }
      }

      // Sweeping Laser Scan-Beam across the wireframe chalet!
      const boost = Math.max(0, 1 - (t - scanBoostT) * 0.7);
      const scanX = ((t * 15 + 16) % (n + 8)) - 4;
      const scanY = 40 - ((t * 12 + 14) % 34);

      if (scanK === 'Vertical Sweep' || scanK === 'Dual Cross') {
        const sx = Math.round(scanX);
        if (sx >= 2 && sx < n - 2) {
          for (let y = 4; y < GY + 3; y++) {
            const ef = 1 - Math.abs(y - 22) / 24;
            d[y * n + sx] = addc(d[y * n + sx], TR.scan, (0.28 + boost * 0.2) * Math.max(0.25, ef));
            if (sx - 1 >= 2) d[y * n + sx - 1] = addc(d[y * n + sx - 1], TR.wireDim, 0.2 * Math.max(0.25, ef));
          }
          put(g, sx, 4, TR.wireHot); put(g, sx, GY + 2, TR.wireHot);
        }
      }
      if (scanK === 'Horizon Pulse' || scanK === 'Dual Cross') {
        const sy = Math.round(scanY);
        if (sy >= 5 && sy < n - 3) {
          for (let x = 4; x < n - 4; x++) {
            const ef = 1 - Math.abs(x - 25) / 26;
            d[sy * n + x] = addc(d[sy * n + x], TR.scan, (0.3 + boost * 0.2) * Math.max(0.25, ef));
            if (sy + 1 < n - 3) d[(sy + 1) * n + x] = addc(d[(sy + 1) * n + x], TR.wireDim, 0.2 * Math.max(0.25, ef));
          }
          put(g, 4, sy, TR.wireHot); put(g, n - 5, sy, TR.wireHot);
        }
      }
      if (scanK === 'Dual Cross' && scanX >= 3 && scanX < n - 3 && scanY >= 3 && scanY < GY + 3) {
        spark(g, Math.round(scanX), Math.round(scanY), S_SPARK, TR.scan, 0.52);
        put(g, Math.round(scanX), Math.round(scanY), TR.core);
      }

      // Ignite every wireframe pixel crossed by the laser scan-beam, tap ring, or drag reticle!
      for (const wp of wirePts) {
        let hot = 0;
        if (scanK === 'Vertical Sweep' || scanK === 'Dual Cross') {
          const dd = Math.abs(wp.x - scanX);
          if (dd < 3.2) hot = Math.max(hot, 1 - dd / 3.2);
        }
        if (scanK === 'Horizon Pulse' || scanK === 'Dual Cross') {
          const dd = Math.abs(wp.y - scanY);
          if (dd < 2.8) hot = Math.max(hot, 1 - dd / 2.8);
        }
        for (const p of pulses) {
          const dt = t - p.t0; if (dt < 0 || dt > 1.6) continue;
          const dd = Math.abs(Math.hypot(wp.x - p.x, wp.y - p.y) - dt * 28);
          if (dd < 3.2) hot = Math.max(hot, (1 - dd / 3.2) * (1 - dt / 1.6));
        }
        if (down) {
          const dd = Math.hypot(wp.x - mx, wp.y - my);
          if (dd < 9) hot = Math.max(hot, 1 - dd / 9);
        }
        if (hot > 0.55) d[wp.i] = TR.core;
        else if (hot > 0.18) d[wp.i] = wp.w === 4 ? TR.accHot : TR.wireHot;
      }

      // Live pulsing glowing accent windows & blazing vertex nodes (clear brightest hierarchy!)
      const pulse = 0.65 + 0.35 * Math.sin(t * 5.2) + boost * 0.4;
      for (const wi of winPx) {
        if (d[wi] !== TR.core) d[wi] = pulse > 0.88 ? TR.accHot : TR.acc;
      }
      for (const nd of nodes) {
        const tw = Math.sin(t * 4.5 + nd.x * 0.4 + nd.y * 0.3);
        if (nd.acc || tw > 0.35) {
          spark(g, nd.x, nd.y, S_SMALL, nd.acc ? TR.acc : TR.wire, 0.28);
          put(g, nd.x, nd.y, TR.core);
        }
      }

      // Ascending digital wireframe voxel data-smoke from the chimney
      for (const v of chimVoxels) {
        const age = ((t * 1.2 + v.off) % 2.2) / 2.2;
        const vy = Math.round(chimPos.y - age * 8);
        const vx = Math.round(chimPos.x + Math.sin(age * 4 + t * 1.5) * 1.4);
        if (vy >= 1) put(g, vx, vy, age < 0.45 ? TR.wireHot : TR.wireDim);
      }

      // Tap Tron sonar ring & vector sparks
      for (const p of pulses) {
        const dt = t - p.t0; if (dt < 0 || dt > 1.5) continue;
        const fade = 1 - dt / 1.5, rad = 2 + dt * 20;
        spark(g, Math.round(p.x), Math.round(p.y), S_SPARK, TR.scan, 0.45 * fade);
        for (let a = 0; a < 20; a++) {
          const th = a * TAU / 20;
          put(g, Math.round(p.x + Math.cos(th) * rad), Math.round(p.y + Math.sin(th) * rad), fade > 0.4 ? TR.core : TR.acc);
        }
      }

      // Drag hard-light laser reticle + light-ribbon trail
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        const dt = t - b.t0; if (dt > 0.9) continue;
        const f = 1 - dt / 0.9;
        line(g, Math.round(a.x), Math.round(a.y), Math.round(b.x), Math.round(b.y), (x, y) => put(g, x, y, f > 0.5 ? TR.core : TR.acc));
      }
      if (down) {
        const ix = Math.round(mx), iy = Math.round(my);
        spark(g, ix, iy, S_LANT, TR.scan, 0.35);
        for (let k = -5; k <= 5; k++) if (Math.abs(k) > 1) {
          put(g, ix + k, iy, TR.accHot);
          put(g, ix, iy + k, TR.accHot);
        }
        put(g, ix, iy, TR.core);
      }
    };
  }

  // ---- Legendary 3: Ember Oven (Live inside the glowing arched brick bakery oven!)
  function makeGHOven(R, g, leg) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const fireK = LR.pick(['Hearth Gold', 'Cherry Coal', 'Blue Flame']);
    const ovenK = LR.pick(['Brick Arch', 'Iron Door', 'Stone Hearth']);
    const bakeK = LR.pick(['Cottage', 'Twin Gable', 'Spire']);
    T(g, 'Fire', fireK); T(g, 'Oven', ovenK); T(g, 'Bake', bakeK);

    const OV = {
      'Hearth Gold': { inner: pal(['#260c08', '#48180c', '#742810', '#a84214', '#dc6a1c']), coal: pal(['#8a1c0c', '#dc4414', '#ff8824', '#ffd862', '#fff8d0']), brick: pal(['#1a0c0c', '#2c1414', '#401c1a']), glow: hx('#ff8a28') },
      'Cherry Coal': { inner: pal(['#220810', '#400e1c', '#6a182a', '#9c2838', '#d24448']), coal: pal(['#7a1020', '#c82434', '#ff5c4a', '#ffc062', '#fff4d0']), brick: pal(['#180a10', '#28121a', '#3a1a24']), glow: hx('#ff5844') },
      'Blue Flame': { inner: pal(['#0e122a', '#182046', '#263464', '#384c82', '#526a9c']), coal: pal(['#163278', '#2664b8', '#48a4e8', '#a8e2ff', '#fff8d8']), brick: pal(['#0e101e', '#1a2032', '#283048']), glow: hx('#58b8ff') },
    }[fireK];

    const GB = pal(['#481e0e', '#7c3818', '#b05a22', '#dc8434', '#f4b054']);
    const TOAST = pal(['#c89c78', '#ead2b0', '#fff2dc']); // toasted warm icing trim!
    const ink = hx('#180a08'), bg = K.layer(n), hl = K.layer(n), panes = [];
    const trayY = 39;
    grad(bg, 0, trayY, OV.inner);
    // bed of coals under the baking sheet
    grad(bg, trayY + 2, n, [OV.coal[1], OV.coal[2], OV.coal[1], OV.coal[0]]);
    // baking sheet silhouette with warm metallic edge
    rect(bg, 6, trayY, n - 12, 2, hx('#2c242a')); rect(bg, 7, trayY, n - 14, 1, hx('#6c5c62'));

    // Caramelizing baking gingerbread house inside oven — full icing eaves, candy door, gumdrops & glowing mullions!
    const cx = 25, yb = trayY, wallH = 13, ye = yb - wallH;
    const candyRed = hx('#d8323e');
    const drawDoor = (dx) => {
      for (let y = yb - 7; y < yb; y++) for (let x = dx - 2; x <= dx + 2; x++) {
        if (y === yb - 7 && Math.abs(x - dx) === 2) continue;
        put(hl, x, y, (x + y) % 3 === 0 ? candyRed : TOAST[2]);
      }
      rect(hl, dx - 2, yb - 8, 5, 1, TOAST[2]);
    };
    const drawWin = (wx, wy, ww, wh) => {
      rect(hl, wx - 1, wy - 1, ww + 2, wh + 2, TOAST[1]);
      for (let y = wy; y < wy + wh; y++) for (let x = wx; x < wx + ww; x++) {
        if (x === wx + (ww >> 1) || y === wy + (wh >> 1)) put(hl, x, y, TOAST[0]);
        else { put(hl, x, y, OV.coal[3]); panes.push(y * n + x); }
      }
    };
    if (bakeK === 'Twin Gable') {
      for (const ox of [-7, 7]) {
        poly(hl, [cx + ox - 7, yb, cx + ox - 7, ye, cx + ox, ye - 8, cx + ox + 7, ye, cx + ox + 7, yb], (x, y) => K.hash(x, y, seed) < 0.08 ? GB[1] : y < ye ? GB[3] : GB[2]);
        line(hl, cx + ox - 7, ye, cx + ox, ye - 8, (x, y) => { put(hl, x, y, TOAST[2]); put(hl, x, y + 1, TOAST[1]); });
        line(hl, cx + ox, ye - 8, cx + ox + 7, ye, (x, y) => { put(hl, x, y, TOAST[2]); put(hl, x, y + 1, TOAST[1]); });
        put(hl, cx + ox, ye - 9, candyRed);
        drawWin(cx + ox - 2, ye + 3, 5, 5);
      }
      drawDoor(cx);
    } else if (bakeK === 'Spire') {
      poly(hl, [cx - 10, yb, cx - 10, ye, cx - 1, ye - 12, cx + 8, ye, cx + 8, yb], (x, y) => K.hash(x, y, seed) < 0.08 ? GB[1] : x < cx ? GB[3] : GB[2]);
      rect(hl, cx + 7, ye - 6, 5, wallH + 6, GB[2]);
      poly(hl, [cx + 6, ye - 6, cx + 9, ye - 13, cx + 13, ye - 6], GB[3]);
      line(hl, cx - 10, ye, cx - 1, ye - 12, (x, y) => { put(hl, x, y, TOAST[2]); put(hl, x, y + 1, TOAST[1]); });
      line(hl, cx - 1, ye - 12, cx + 8, ye, (x, y) => { put(hl, x, y, TOAST[2]); put(hl, x, y + 1, TOAST[1]); });
      line(hl, cx + 6, ye - 6, cx + 9, ye - 13, TOAST[2]); line(hl, cx + 9, ye - 13, cx + 13, ye - 6, TOAST[1]);
      drawDoor(cx - 1);
      drawWin(cx - 7, ye + 3, 3, 4); drawWin(cx + 8, ye - 3, 3, 4);
      K.ell(hl, cx - 1, ye - 5, 2.2, 2.2, TOAST[2]); K.ell(hl, cx - 1, ye - 5, 1.3, 1.3, (x, y) => { panes.push(y * n + x); return OV.coal[3]; });
    } else {
      poly(hl, [cx - 12, yb, cx - 12, ye, cx - 2, ye - 10, cx + 12, ye, cx + 12, yb], (x, y) => K.hash(x, y, seed) < 0.08 ? GB[1] : x < cx ? GB[3] : GB[2]);
      line(hl, cx - 12, ye, cx - 2, ye - 10, (x, y) => { put(hl, x, y, TOAST[2]); put(hl, x, y + 1, TOAST[1]); });
      line(hl, cx - 2, ye - 10, cx + 12, ye, (x, y) => { put(hl, x, y, TOAST[2]); put(hl, x, y + 1, TOAST[1]); });
      put(hl, cx - 2, ye - 11, candyRed); put(hl, cx + 4, ye - 7, OV.coal[3]);
      drawDoor(cx - 4);
      drawWin(cx + 3, ye + 3, 5, 5);
      K.ell(hl, cx - 2, ye - 4, 2.2, 2.2, TOAST[2]); K.ell(hl, cx - 2, ye - 4, 1.3, 1.3, (x, y) => { panes.push(y * n + x); return OV.coal[3]; });
    }
    K.commit(bg, hl, ink);

    // Outer oven mouth arch framing the corners
    const archMask = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x - 25, dy = y - 24;
      const inArch = ovenK === 'Iron Door'
        ? (x >= 5 && x <= n - 6 && y >= 5 && y <= n - 3 && (y > 14 || Math.hypot(dx, (y - 14) * 1.1) < 20))
        : (Math.hypot(dx * 0.92, (y < 24 ? dy * 1.05 : dy * 0.65)) < 22.5 && y < n - 2);
      if (!inArch) {
        archMask[y * n + x] = 1;
        const brickRow = Math.floor(y / 4), brickCol = (x + (brickRow & 1) * 4) % 8;
        bg.d[y * n + x] = ovenK === 'Iron Door' ? OV.brick[0] : (y % 4 === 0 || brickCol === 0) ? OV.brick[0] : OV.brick[1 + ((brickRow + (x >> 3)) & 1)];
      }
    }
    // inner glowing rim along the oven arch
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
      if (archMask[y * n + x] && (!archMask[(y + 1) * n + x] || !archMask[y * n + x + 1] || !archMask[y * n + x - 1])) {
        bg.d[y * n + x] = mix(OV.brick[2], OV.glow, 0.35);
      }
    }

    const embers = [];
    for (let k = 0; k < 22; k++) embers.push({ x: LR.range(8, n - 8), y0: LR.range(0, trayY), v: LR.range(4, 8), ph: LR.range(0, TAU) });
    const gusts = [], trail = [];
    let stokeT = -10, tapId = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        stokeT = t;
        gusts.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapId++ });
        if (gusts.length > 5) gusts.shift();
      }
      const down = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      if (down) { trail.push({ x: mx, y: my, t0: t }); if (trail.length > 14) trail.shift(); }

      d.set(bg.d);
      const stoke = Math.max(0, 1 - (t - stokeT) * 0.7);
      // live pulsing bed of embers under tray
      for (let y = trayY + 2; y < n - 2; y++) for (let x = 6; x < n - 6; x++) {
        if (archMask[y * n + x]) continue;
        const v = 0.5 + 0.5 * Math.sin(x * 0.65 + t * 5 + K.hash(x, y, seed) * 6) + stoke * 0.45;
        d[y * n + x] = OV.coal[v > 1.05 ? 4 : v > 0.72 ? 3 : v > 0.42 ? 2 : 1];
      }
      // molten glowing sweet windows
      const fl = 0.75 + 0.25 * Math.sin(t * 9.5) + stoke * 0.3;
      for (const pi of panes) d[pi] = fl > 0.9 ? OV.coal[4] : OV.coal[3];
      // rising live sparks inside the oven mouth
      for (const e of embers) {
        const ey = ((e.y0 - t * e.v * (1 + stoke * 0.8)) % (trayY + 2) + (trayY + 2)) % (trayY + 2);
        const ex = Math.round(e.x + Math.sin(t * 2.2 + e.ph) * 2.2);
        if (ey > 5 && ex > 5 && ex < n - 5 && !archMask[(ey | 0) * n + ex]) put(g, ex, ey, Math.sin(t * 8 + e.ph) > 0 ? OV.coal[4] : OV.coal[2]);
      }
      // tap ember stoke burst
      for (const gu of gusts) {
        const dt = t - gu.t0; if (dt < 0 || dt > 1.6) continue;
        const fade = 1 - dt / 1.6;
        spark(g, Math.round(gu.x), Math.round(gu.y), S_LANT, OV.glow, 0.45 * fade);
        for (let k = 0; k < 12; k++) {
          const ang = K.hash(k, gu.id, seed) * TAU, sp = 6 + K.hash(k, gu.id + 2, seed) * 10;
          const px = Math.round(gu.x + Math.cos(ang) * dt * sp), py = Math.round(gu.y + Math.sin(ang) * dt * sp - dt * 8);
          put(g, px, py, fade > 0.45 ? OV.coal[4] : OV.coal[2]);
        }
      }
      // drag bellows flame trail
      for (const tr of trail) {
        const dt = t - tr.t0; if (dt > 0.95) continue;
        const f = 1 - dt / 0.95;
        spark(g, Math.round(tr.x), Math.round(tr.y), S_SPARK, OV.glow, 0.42 * f);
        put(g, Math.round(tr.x), Math.round(tr.y), f > 0.5 ? OV.coal[4] : OV.coal[3]);
      }
    };
  }

  add({
    name: 'Gingerbread House', countTraits: ["Build","Roof","Charm","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to shake a puff of icing sugar and stoke the candle inside; hold and drag to pipe glowing sugar sparkles and warm the windows.',
    recipe: 'A handcrafted gingerbread cottage, chalet, turret tower or twin-gable manor on a plate, lit from within by a flickering candle behind boiled-sweet windows. Delicate icing sugar drifts down, chimney steam curls up, and every print bakes its own build, roof, kitchen setting, sweets and plate charm.',
    make(R, U, g) {
      const leg = legOf(g, 'Gingerbread House', ['Sugar Crystal', 'Vector Chalet', 'Ember Oven']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeGHCrystal(R, g, leg);
        if (leg.id === 1) return makeGHVector(R, g, leg);
        return makeGHOven(R, g, leg);
      }

      const { n, d } = g, seed = R.int(1, 999);
      const buildK = wchoose(R, g, 'Cottage', [['Chalet', 26], ['Tower', 25], ['Manor', 24], ['Cottage', 25]]);
      const roofK = wchoose(R, g, 'Snow Icing', [['Snow Icing', 30], ['Gumdrop', 25], ['Wafer', 25], ['Pretzel', 20]]);
      const setK = wchoose(R, g, 'Evening Kitchen', [['Evening Kitchen', 30], ['Bakery Hearth', 26], ['Pantry Tiles', 24], ['Snowy Sill', 20]]);
      const swK = wchoose(R, g, 'Cherry & Gold', [['Cherry & Gold', 34], ['Peppermint', 24], ['Citrus', 22], ['Sugarplum', 20]]);
      const charmK = wchoose(R, g, 'Gumdrop Path', [['Gumdrop Path', 32], ['Ginger Man', 26], ['Candy Fence', 20], ['Steaming Mug', 14], ['Sugar Mouse', 8]]);
      const rf = rareOf(g, 'Gingerbread House', 'Candy Cane', 'Ginger Cat');
      T(g, 'Build', buildK); T(g, 'Roof', roofK); T(g, 'Setting', setK); T(g, 'Sweets', swK); T(g, 'Charm', charmK);
      T(g, 'Rare Find', rf.label);

      const KT = GH_SETTINGS[setK], SW = GH_SWEETS[swK].map(pal), amb = KT.amb;
      const plK = choose(R, g, 'Blue', Object.keys(GH_PLATES));
      const flip = g.home ? false : R.bool();
      const GB = pal(['#3a1a10', '#663016', '#904c1e', '#b66c2c', '#d49046']);
      // controlled icing ramp (cooled midtones so candlelit sweet windows win greyscale!)
      const IC = pal(['#485076', '#727aa0', '#a0a4c2', '#d8d0de']);
      const ink = hx('#200e0c'), candle = pal(['#ffa232', '#ffd25c', '#fff0a4', '#fffce8']);
      const plateY = 43, yb = 41;

      // ---- Setting background & plate
      const bg = K.layer(n), TB = 33;
      grad(bg, 0, TB, KT.wall);
      if (KT.mode === 'tile') {
        for (let y = 0; y < TB; y++) for (let x = 0; x < n; x++) if (y % 6 === 5 || (x + (Math.floor(y / 6) & 1) * 3) % 6 === 5) bg.d[y * n + x] = KT.wall[0];
      } else if (KT.mode === 'win') {
        const kwx = g.home ? 36 : R.pick([2, 36, 4, 34]);
        rect(bg, kwx - 1, 3, 13, 15, KT.wall[0]); grad(bg, 4, 17, pal(['#162048', '#202c60', '#2e3c7e', '#404c90']), kwx, kwx + 11);
        for (let k = 0; k < 8; k++) put(bg, kwx + R.int(0, 10), R.int(4, 16), hx('#808ac0'));
        rect(bg, kwx + 5, 4, 1, 13, KT.wall[0]); rect(bg, kwx, 10, 11, 1, KT.wall[0]); rect(bg, kwx - 2, 17, 15, 2, KT.wall[3]);
      } else if (KT.mode === 'pan') {
        // Cozy bakery wall shelf + hanging copper pan silhouettes
        rect(bg, 0, 14, n, 2, KT.table[1]); rect(bg, 0, 14, n, 1, KT.table[2]);
        for (const px of [6, 42]) {
          line(bg, px, 16, px, 21, hx('#6c3e2a'));
          K.ell(bg, px, 23, 3.2, 3.2, hx('#844c30')); K.ell(bg, px - 1, 22, 1.2, 1.2, hx('#b67448'));
        }
        // glowing jar on shelf
        rect(bg, 37, 8, 4, 6, hx('#7c5042')); rect(bg, 38, 9, 2, 4, hx('#d29a58'));
      } else {
        // Snowy Sill: frost-framed windowpane looking out over starry winter pines!
        for (let k = 0; k < 16; k++) put(bg, R.int(3, n - 4), R.int(2, 16), hx('#9aa4d4'));
        for (let x = 0; x < n; x++) {
          const ph = Math.round(5 + Math.abs(Math.sin(x * 0.35 + seed)) * 6);
          for (let y = TB - ph; y < TB; y++) put(bg, x, y, hx('#10203a'));
        }
        rect(bg, 0, 0, n, 3, KT.table[0]); rect(bg, 0, 0, 3, TB, KT.table[0]); rect(bg, n - 3, 0, 3, TB, KT.table[0]);
      }
      grad(bg, TB, n, KT.table);
      for (let x = 0; x < n; x++) put(bg, x, TB, KT.table[3]);

      const PC = hx(GH_PLATES[plK]), PL = [mix(IC[0], amb, 0.35), IC[0], IC[1], IC[2]];
      if (buildK === 'Manor') {
        // Tiered wooden cake stand for Manor
        rect(bg, 21, plateY + 2, 8, 5, hx('#5c3420')); rect(bg, 15, plateY + 5, 20, 2, hx('#744428'));
        K.ell(bg, 25, plateY, 22.5, 4.8, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.85 ? hx('#966038') : hx('#744628'));
      } else {
        K.ell(bg, 25, plateY + 1.2, 23.5, 6.2, mix(KT.table[0], amb, 0.45));
        K.ell(bg, 25, plateY, 23, 5.8, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r > 0.93 ? (ny < 0 ? PL[3] : PL[1]) : r > 0.8 ? (ny < -0.2 ? mix(PC, IC[3], 0.12) : PC) : r > 0.72 ? PL[1] : PL[2]; });
      }
      for (let k = 0; k < 20; k++) { const a = R() * TAU, r = R.range(0.5, 0.88); put(bg, Math.round(25 + Math.cos(a) * r * 20), Math.round(plateY + Math.sin(a) * r * 4.8), IC[3]); }

      // ---- Build-specific Gingerbread House architecture
      const hl = K.layer(n), panes = [];
      let chimPos = null;

      function paintRoofCell(x, y, u, v) {
        let c;
        if (roofK === 'Snow Icing') c = v < 0.14 ? IC[3] : v < 0.58 ? IC[2] : IC[1];
        else if (roofK === 'Wafer') { const row = v * 6, fr = row - Math.floor(row), sc = Math.abs(((u * 6 + Math.floor(row) * 0.5) % 1) - 0.5); c = fr > 0.76 - sc * 0.45 ? IC[2] : (Math.floor(row) & 1 ? GB[1] : GB[2]); }
        else if (roofK === 'Pretzel') { const lat = ((Math.round(u * 12) + Math.round(v * 10)) % 4 === 0) || ((Math.round(u * 12) - Math.round(v * 10) + 20) % 4 === 0); c = lat ? GB[3] : v < 0.2 ? IC[3] : GB[1]; }
        else c = v < 0.22 ? GB[2] : GB[1];
        put(hl, x, y, c);
      }

      if (buildK === 'Chalet') {
        // Wide alpine A-frame chalet with overhanging double-pitched roof, iced balcony & twin glowing dormers!
        const cx = 25, w = 28, x0 = cx - 14, x1 = cx + 14, ye = 26, pky = 10;
        K.ell(bg, cx, yb, 17, 3, mix(PL[1], amb, 0.5));
        for (let y = pky; y < yb; y++) for (let x = x0; x <= x1; x++) {
          if (y < ye && Math.abs(x - cx) > (y - pky) / (ye - pky) * 14) continue;
          const sp = K.hash(x, y, seed) < 0.07;
          put(hl, x, y, sp ? GB[1] : x < cx ? GB[2] : GB[1]);
        }
        // deep overhanging alpine eaves + textured roof bands
        for (let y = pky - 1; y <= ye + 2; y++) {
          const half = Math.round((y - pky + 1) / (ye - pky + 2) * 17);
          for (let k = 0; k < 4; k++) {
            const u = (y - pky) / (ye - pky + 2);
            paintRoofCell(cx - half + k, y, u, k / 4);
            paintRoofCell(cx + half - k, y, u, k / 4);
          }
          put(hl, cx - half, y, IC[3]); put(hl, cx + half, y, IC[2]);
        }
        // iced alpine balcony across upper middle
        rect(hl, cx - 9, ye + 1, 19, 3, IC[2]); rect(hl, cx - 9, ye + 1, 19, 1, IC[3]);
        for (let x = cx - 8; x <= cx + 8; x += 2) put(hl, x, ye + 2, SW[(x + 20) % 3][1]);
        // central candy-cane door + flanking glowing ground windows + twin upper attic windows
        const dx0 = cx - 3, dy0 = yb - 8;
        for (let y = dy0; y < yb; y++) for (let x = dx0; x <= dx0 + 5; x++) put(hl, x, y, (x + y) % 4 < 2 ? SW[0][1] : IC[3]);
        rect(hl, dx0 - 1, dy0 - 1, 8, 1, IC[3]);
        for (const wx of [cx - 10, cx + 6]) {
          rect(hl, wx - 1, yb - 8, 6, 6, IC[2]);
          for (let y = yb - 7; y < yb - 3; y++) for (let x = wx; x < wx + 4; x++) {
            if (x === wx + 2) put(hl, x, y, IC[2]); else { put(hl, x, y, SW[1][1]); panes.push({ x, y, c: SW[1], w: 0.9 }); }
          }
        }
        for (const wx of [cx - 5, cx + 2]) {
          rect(hl, wx - 1, ye - 5, 5, 5, IC[2]);
          for (let y = ye - 4; y < ye - 1; y++) for (let x = wx; x < wx + 3; x++) { put(hl, x, y, SW[0][1]); panes.push({ x, y, c: SW[0], w: 0.85 }); }
        }
        // chimney at peak side
        rect(hl, cx + 5, pky + 1, 4, 6, GB[3]); rect(hl, cx + 4, pky, 6, 2, IC[3]);
        chimPos = { x: cx + 7, y: pky - 1 };
      } else if (buildK === 'Tower') {
        // Storybook cottage with a tall icing-capped gingerbread turret tower & pointed spire!
        const cx = 21, yb0 = yb, ye = 27, pky = 16;
        K.ell(bg, 25, yb, 17, 3, mix(PL[1], amb, 0.5));
        // main cottage body on left
        for (let y = pky; y < yb0; y++) for (let x = 9; x <= 28; x++) {
          if (y < ye && Math.abs(x - 18.5) > (y - pky) / (ye - pky) * 9.5) continue;
          put(hl, x, y, K.hash(x, y, seed) < 0.07 ? GB[1] : GB[2]);
        }
        // tall round gingerbread turret on right!
        const tx = 33, tyTop = 18;
        for (let y = tyTop; y < yb0; y++) for (let x = tx - 5; x <= tx + 5; x++) {
          put(hl, x, y, x < tx - 2 ? GB[3] : x > tx + 2 ? GB[1] : GB[2]);
        }
        // pointed witch-hat icing spire on turret
        for (let y = 7; y <= tyTop + 1; y++) {
          const hw = Math.round((y - 7) / (tyTop - 6) * 7);
          for (let x = tx - hw; x <= tx + hw; x++) paintRoofCell(x, y, (x - (tx - hw)) / Math.max(1, hw * 2), (y - 7) / 12);
          put(hl, tx - hw, y, IC[3]); put(hl, tx + hw, y, IC[2]);
        }
        // turret lancet glowing windows
        for (const wy of [22, 31]) {
          rect(hl, tx - 2, wy - 1, 5, 6, IC[2]);
          for (let y = wy; y < wy + 4; y++) for (let x = tx - 1; x <= tx + 1; x++) { put(hl, x, y, SW[1][1]); panes.push({ x, y, c: SW[1], w: 0.95 }); }
        }
        // cottage gable icing & door + sweet window
        line(hl, 8, ye + 1, 18, pky - 1, (x, y) => { put(hl, x, y, IC[3]); put(hl, x, y + 1, IC[2]); });
        line(hl, 18, pky - 1, 28, ye + 1, (x, y) => { put(hl, x, y, IC[3]); put(hl, x, y + 1, IC[2]); });
        for (let y = yb0 - 8; y < yb0; y++) for (let x = 15; x <= 20; x++) put(hl, x, y, (x + y) % 4 < 2 ? SW[0][1] : IC[3]);
        rect(hl, 14, yb0 - 9, 8, 1, IC[3]);
        K.ell(hl, 18, pky + 6, 2.8, 2.8, IC[3]);
        K.ell(hl, 18, pky + 6, 1.8, 1.8, (x, y) => { panes.push({ x, y, c: SW[0], w: 0.9 }); return SW[0][1]; });
        rect(hl, 11, pky + 2, 3, 5, GB[3]); rect(hl, 10, pky + 1, 5, 2, IC[3]);
        chimPos = { x: 12, y: pky };
      } else if (buildK === 'Manor') {
        // Grand symmetrical twin-gable gingerbread townhouse on a cake stand!
        const x0 = 9, x1 = 41, ye = 24, pky = 12;
        K.ell(bg, 25, yb, 17, 2.5, mix(hx('#482818'), amb, 0.5));
        rect(hl, x0, ye, x1 - x0, yb - ye, GB[2]);
        for (let y = ye; y < yb; y++) for (let x = x0; x < x1; x++) if (K.hash(x, y, seed) < 0.08) put(hl, x, y, GB[1]);
        // twin peaked gables left & right
        for (const gx of [17, 33]) {
          for (let y = pky; y < ye; y++) {
            const hw = Math.round((y - pky) / (ye - pky) * 8);
            for (let x = gx - hw; x <= gx + hw; x++) put(hl, x, y, GB[2]);
            put(hl, gx - hw, y, IC[3]); put(hl, gx + hw, y, IC[3]);
          }
          // gable sweet window
          rect(hl, gx - 2, pky + 5, 5, 5, IC[2]);
          for (let y = pky + 6; y < pky + 9; y++) for (let x = gx - 1; x <= gx + 1; x++) { put(hl, x, y, SW[1][1]); panes.push({ x, y, c: SW[1], w: 0.9 }); }
        }
        // connecting roof between gables
        for (let y = pky + 4; y < ye; y++) for (let x = 18; x <= 32; x++) paintRoofCell(x, y, (x - 18) / 14, (y - pky - 4) / (ye - pky - 4));
        // dual chimneys
        for (const cx0 of [11, 36]) { rect(hl, cx0, pky + 2, 3, 6, GB[3]); rect(hl, cx0 - 1, pky + 1, 5, 2, IC[3]); }
        chimPos = { x: 12, y: pky };
        // grand central candy door & twin bay windows
        for (let y = yb - 9; y < yb; y++) for (let x = 22; x <= 27; x++) put(hl, x, y, (x + y) % 4 < 2 ? SW[0][1] : IC[3]);
        rect(hl, 21, yb - 10, 8, 1, IC[3]);
        for (const wx of [12, 32]) {
          rect(hl, wx - 1, yb - 10, 7, 7, IC[2]);
          for (let y = yb - 9; y < yb - 4; y++) for (let x = wx; x < wx + 5; x++) {
            if (x === wx + 2 || y === yb - 7) put(hl, x, y, IC[2]); else { put(hl, x, y, SW[0][1]); panes.push({ x, y, c: SW[0], w: 0.92 }); }
          }
        }
      } else {
        // Classic signature 3/4 Cottage (home composition, improved values & crisp details!)
        const fw = g.home ? 18 : R.int(15, 19), sd = g.home ? 14 : R.int(11, 15), skew = 4, wallH = g.home ? 14 : R.int(12, 15), ph = Math.round(fw * (g.home ? 0.7 : R.range(0.62, 0.78)));
        const ye = yb - wallH, fx0 = Math.round((n - fw - sd) / 2) + (g.home ? -1 : R.int(-2, 1)), fx1 = fx0 + fw, pkx = fx0 + fw / 2, pky = ye - ph;
        const roofAt = (u, v) => [pkx + u * sd + v * (fx1 + 1 - pkx), pky - u * skew + v * (ye + 1 - pky)];
        K.ell(bg, fx0 + (fw + sd) / 2, yb, (fw + sd) / 2 + 3, 3, mix(PL[1], amb, 0.5));
        const slant = x => Math.round(-(x - fx1) * skew / sd);
        for (let x = fx1; x < fx1 + sd; x++) for (let y = ye + slant(x); y < yb + slant(x); y++) {
          put(hl, x, y, K.hash(x, y, seed) < 0.08 ? GB[0] : mix(GB[1], amb, 0.25));
        }
        const nWin = g.home ? 2 : R.int(1, 2);
        const wpos = nWin === 2 ? [0.18, 0.6] : [0.36];
        for (const u of wpos) {
          const wx = Math.round(fx1 + u * sd), ww = Math.max(3, Math.round(sd * 0.28)), wy = ye + 4;
          for (let x = wx - 1; x <= wx + ww; x++) for (let y = wy - 1; y <= wy + 5; y++) put(hl, x, y + slant(x), IC[1]);
          for (let x = wx; x < wx + ww; x++) for (let y = wy; y < wy + 5; y++) {
            const cross = x === wx + (ww >> 1) || y === wy + 2, cy = y + slant(x);
            if (cross) put(hl, x, cy, IC[2]); else { put(hl, x, cy, SW[0][1]); panes.push({ x, y: cy, c: SW[(x < wx + (ww >> 1) ? 0 : 1) ^ (y > wy + 2 ? 1 : 0)], w: 1 - Math.abs(x - wx - ww / 2) / ww }); }
          }
        }
        for (let x = fx1 + 1; x < fx1 + sd - 1; x += 3) { const c = SW[(x >> 1) % 3], y = yb - 3 + slant(x); put(hl, x, y, c[2]); put(hl, x + 1, y, c[1]); put(hl, x, y + 1, c[1]); put(hl, x + 1, y + 1, c[0]); }
        for (let y = Math.max(0, pky); y < yb; y++) for (let x = fx0; x < fx1; x++) {
          if (y < ye) { const half = (y - pky) / ph * fw / 2; if (Math.abs(x + 0.5 - pkx) > half) continue; }
          put(hl, x, y, K.hash(x, y, seed + 1) < 0.07 ? GB[1] : x < fx0 + 2 ? GB[3] : GB[2]);
        }
        const A = [sd, -skew], B = [fx1 + 1 - pkx, ye + 1 - pky], det = A[0] * B[1] - A[1] * B[0];
        for (let y = 0; y < yb; y++) for (let x = Math.floor(pkx); x < fx1 + sd + 2; x++) {
          const px = x + 0.5 - pkx, py = y + 0.5 - pky, u = (px * B[1] - py * B[0]) / det, v = (A[0] * py - A[1] * px) / det;
          if (u < 0 || u > 1 || v < 0 || v > 1.02) continue;
          paintRoofCell(x, y, u, v);
        }
        if (roofK === 'Gumdrop') for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) {
          const [x, y] = roofAt((q + 0.5 + (r & 1) * 0.5) / 6.5, 0.2 + r * 0.2), c = SW[(q + r) % 3];
          put(hl, x, y, c[2]); put(hl, x + 1, y, c[1]); put(hl, x, y + 1, c[1]); put(hl, x + 1, y + 1, c[0]);
        }
        if (roofK === 'Snow Icing') for (let k = 0; k < 6; k++) { const [x, y] = roofAt(R.range(0.1, 0.9), R.range(0.3, 0.8)), c = SW[k % 3]; put(hl, x, y, c[2]); put(hl, x + 1, y, c[1]); }
        // chimney
        const [cx, cy] = roofAt(0.7, 0.3);
        rect(hl, cx - 1, cy - 5, 4, 6, GB[3]); rect(hl, cx + 2, cy - 5, 1, 6, GB[2]); rect(hl, cx - 2, cy - 6, 6, 2, IC[3]); put(hl, cx + 3, cy - 4, IC[2]);
        chimPos = { x: Math.round(cx + 1), y: Math.round(cy - 7) };
        const ice = (x0, y0, x1, y1, c = IC[3], c2 = IC[2]) => line(hl, Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), (x, y) => { put(hl, x, y, c); put(hl, x, y + 1, c2); });
        ice(fx0 - 1, ye + 1, pkx - 0.5, pky - 1); ice(pkx, pky - 1, fx1 + 1, ye + 1);
        ice(pkx, pky - 1, pkx + sd, pky - 1 - skew); ice(pkx + sd, pky - 1 - skew, fx1 + sd + 1, ye + 1 - skew, IC[2], IC[1]);
        line(hl, fx1 + 1, ye + 2, fx1 + sd + 1, ye + 2 - skew, (x, y) => { put(hl, x, y, IC[2]); const len = 1 + Math.floor(K.hash(x, 5, seed) * 3); for (let q = 1; q <= len; q++) put(hl, x, y + q, q === len ? IC[1] : IC[2]); });
        for (let y = ye + 1; y < yb; y++) { put(hl, fx0, y, IC[2]); if (y % 2) put(hl, fx1, y, IC[3]); }
        for (let x = fx0; x < fx1; x += 2) put(hl, x, yb - 1, IC[3]);
        for (let k = 1; k < 5; k++) { const [x, y] = roofAt(k / 5, 0), c = SW[k % 3]; put(hl, x, y - 3, c[2]); put(hl, x + 1, y - 3, c[1]); put(hl, x - 1, y - 2, c[1]); put(hl, x, y - 2, c[2]); put(hl, x + 1, y - 2, c[1]); put(hl, x + 2, y - 2, c[0]); }
        const dw = 6, dh = Math.min(9, wallH - 3), dx0 = Math.round(pkx - dw / 2), dy0 = yb - dh;
        for (let y = dy0 - 1; y < yb; y++) for (let x = dx0 - 1; x <= dx0 + dw; x++) {
          const arch = y - dy0 < 2 && Math.abs(x + 0.5 - pkx) > (y - dy0 + 1) * 1.6 + 0.5; if (arch) continue;
          const edgeC = x === dx0 - 1 || x === dx0 + dw || y === dy0 - 1;
          put(hl, x, y, edgeC ? IC[3] : ((x + y) % 4 < 2 ? SW[0][1] : (x < pkx ? IC[3] : IC[2])));
        }
        put(hl, dx0 + dw - 2, yb - 4, hx('#34aa62'));
        const rwy = Math.round(pky + ph * 0.62);
        K.ell(hl, pkx, rwy, 3.2, 3.2, IC[3]);
        K.ell(hl, pkx, rwy, 2.2, 2.2, (x, y) => { panes.push({ x, y, c: SW[1], w: 0.92 }); return SW[1][1]; });
        for (const sx of [fx0 + 3, fx1 - 4]) K.ell(hl, sx, yb - 5, 2, 2, (x, y, nx, ny) => (Math.atan2(ny, nx) + Math.hypot(nx, ny) * 3 + 7) % 1.6 < 0.8 ? hx('#e0303e') : IC[3]);
      }

      if (flip && buildK === 'Cottage') {
        for (let y = 0; y < n; y++) hl.d.subarray(y * n, y * n + n).reverse();
        for (const p of panes) p.x = n - 1 - p.x;
        if (chimPos) chimPos.x = n - 1 - chimPos.x;
      }

      // ---- Charm props on plate/table!
      if (charmK === 'Gumdrop Path') {
        // Frosted cookie pine tree beside the house + stepping sweets
        const tx = flip ? 42 : 7, ty = 32;
        for (let k = 0; k < 3; k++) {
          for (let y = 0; y < 4; y++) {
            const hw = 1 + k + (y >> 1);
            for (let x = tx - hw; x <= tx + hw; x++) put(hl, x, ty + k * 3 + y, y === 0 ? IC[3] : hx('#2a7248'));
          }
        }
        for (let k = 0; k < 4; k++) { const c = SW[k % 3]; put(bg, 19 + k * 3, 44 + (k & 1), c[2]); put(bg, 20 + k * 3, 44 + (k & 1), c[1]); }
      } else if (charmK === 'Ginger Man') {
        K.blit(hl, GMAN_SPR, flip ? 39 : 4, 34, { _: ink, g: GB[3], w: IC[3], b: SW[0][1] });
      } else if (charmK === 'Candy Fence') {
        for (let x = 6; x <= 44; x += 4) if (x < 17 || x > 33) {
          rect(bg, x, 41, 2, 4, IC[3]); put(bg, x, 41, SW[0][1]);
        }
      } else if (charmK === 'Steaming Mug') {
        const mx = flip ? 4 : 40;
        rect(bg, mx, 34, 6, 7, hx('#b82c38')); rect(bg, mx, 34, 6, 1, IC[3]);
        rect(bg, mx + 6, 36, 2, 3, hx('#b82c38')); put(bg, mx + 6, 37, KT.table[1]);
      } else if (charmK === 'Sugar Mouse') {
        K.blit(bg, MOUSE_SPR, flip ? 39 : 6, 40, { _: ink, w: IC[3], p: hx('#ff94b4'), k: ink });
        put(bg, flip ? 37 : 12, 43, SW[0][2]); put(bg, flip ? 38 : 13, 43, SW[0][1]);
      }

      // Candle glow pooling onto plate & walls
      let gx = 0, gy = 0; for (const p of panes) { gx += p.x; gy += p.y; } gx /= panes.length || 1; gy /= panes.length || 1;
      shine(bg, halo(n, gx, yb + 1, 15, 4, 0.33), candle[0], 0.45);
      K.commit(bg, hl, ink);
      const glowH = panes.length ? halo(n, gx + 0.5, gy + 0.5, 7.5) : null;
      for (const p of panes) p.i = p.y * n + p.x;

      // Delicate ambient sugar grains (1px, non-confetti!) + tap sieve puffs + drag icing sparkles
      const F = flakes(R, n, g.home ? 22 : R.int(16, 28));
      const puffs = [], icing = [];
      let stokeT = -10, tapId = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          stokeT = t;
          puffs.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapId++ });
          if (puffs.length > 6) puffs.shift();
        }
        const down = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (down) {
          icing.push({ x: mx, y: my, t0: t, ci: (Math.floor(t * 12) + icing.length) % 3 });
          if (icing.length > 22) icing.shift();
        }
        d.set(bg.d);
        const stoke = Math.max(0, 1 - (t - stokeT) * 0.75);
        const fl = 0.78 + 0.12 * Math.sin(t * 10.5) + 0.1 * Math.sin(t * 6.3 + 1.1) + stoke * 0.35 + (down ? 0.15 : 0);
        const fq = Math.round(fl * 4) / 4;
        if (glowH) shine(g, glowH, candle[1], 0.28 * fq);
        for (const p of panes) {
          const k = p.w * fq;
          d[p.i] = k > 0.65 ? candle[3] : k > 0.44 ? candle[2] : k > 0.25 ? mix(p.c[2], candle[2], 0.55) : p.c[2];
        }
        // gentle curling chimney steam (and cocoa mug steam if Steaming Mug!)
        if (chimPos) {
          for (let k = 0; k < 4; k++) {
            const age = ((t * 1.4 + k * 0.55) % 2.2) / 2.2;
            const sy = Math.round(chimPos.y - age * 8), sx = Math.round(chimPos.x + Math.sin(age * 5 + t) * 1.6);
            if (sy >= 0) put(g, sx, sy, age < 0.5 ? IC[2] : IC[1]);
          }
        }
        if (charmK === 'Steaming Mug') {
          const mugX = flip ? 6 : 42;
          for (let k = 0; k < 3; k++) {
            const age = ((t * 1.6 + k * 0.6) % 1.8) / 1.8;
            put(g, Math.round(mugX + Math.sin(t * 2 + k)), Math.round(33 - age * 7), IC[2]);
          }
        }
        const wind = 0.3 + 0.25 * Math.sin(t * 0.21 + seed);
        // subtle 1px sugar dust (not blocky 2px confetti!)
        fall(g, F, t, false, wind, IC[1], 0, 0, plateY + 2, false);
        fall(g, F, t, true, wind, IC[2], IC[3], 0, plateY + 2, false);
        // tap sugar sieve puff + landing frosting flecks
        for (const p of puffs) {
          const dt = t - p.t0; if (dt < 0 || dt > 2.2) continue;
          const fade = 1 - dt / 2.2;
          spark(g, Math.round(p.x), Math.round(p.y), S_SPARK, candle[2], 0.28 * fade);
          for (let k = 0; k < 18; k++) {
            const a = dt - K.hash(k, p.id, seed) * 0.35; if (a < 0) continue;
            const y = p.y - 4 + a * (8 + K.hash(k, p.id + 1, seed) * 6);
            const x = p.x + (K.hash(k, p.id + 2, seed) - 0.5) * 11 * (1 + a * 0.2) + Math.sin(t * 1.8 + k) * 0.8;
            if (y < plateY + 3) put(g, x, y, k % 3 === 0 ? hx('#fffdf6') : IC[3]);
          }
        }
        // drag piped glowing sugar-icing sparkles & candy sprinkles
        for (const ic of icing) {
          const dt = t - ic.t0; if (dt > 1.2) continue;
          const f = 1 - dt / 1.2, ix = Math.round(ic.x), iy = Math.round(ic.y + dt * 2.5);
          spark(g, ix, iy, S_SMALL, candle[1], 0.34 * f);
          put(g, ix, iy, f > 0.5 ? hx('#fffef6') : SW[ic.ci][2]);
          put(g, ix + 1, iy, SW[ic.ci][1]);
        }

        // Rare Find (Standard prints only): Tier 1 Candy Cane / Tier 2 Ginger Cat
        if (rf.tier === 1) {
          // Tall peppermint-striped Candy Cane with satin red bow propped beside the gingerbread house!
          const cx0 = clamp(flip ? 43 : 6, 5, n - 6), cy0 = plateY - 1;
          const dir = flip ? -1 : 1;
          const rd = hx('#e02e38'), wh = hx('#faf6f0');
          // Striped vertical shaft
          for (let q = 0; q < 10; q++) {
            const c = (q & 1) ? rd : wh;
            put(g, cx0, cy0 - q, c); put(g, cx0 + 1, cy0 - q, c === rd ? hx('#b81e28') : hx('#dcd4cc'));
          }
          // Curved candy hook at top
          put(g, cx0 + dir, cy0 - 10, wh); put(g, cx0 + dir * 2, cy0 - 10, rd);
          put(g, cx0 + dir * 3, cy0 - 9, wh); put(g, cx0 + dir * 3, cy0 - 8, rd);
          // Little green-and-gold holly bow tied around the cane
          put(g, cx0 - 1, cy0 - 5, hx('#2a7c3c')); put(g, cx0 + 2, cy0 - 5, hx('#2a7c3c'));
          put(g, cx0, cy0 - 5, hx('#ffd248')); put(g, cx0 + 1, cy0 - 5, hx('#ffd248'));
          if (Math.sin(t * 4) > 0.35) put(g, cx0 + dir, cy0 - 11, hx('#fffef4'));
        } else if (rf.tier === 2) {
          // Cozy icing-piped Ginger Cat sitting beside the plate rim, curling its tail & blinking!
          const kx = clamp(flip ? 42 : 7, 5, n - 6), ky = plateY - 1;
          const dir = flip ? -1 : 1;
          const c1 = hx('#a84c1c'), c2 = hx('#de7832'), c3 = hx('#f8b664'), icW = hx('#fff4e4');
          const blink = Math.sin(t * 1.9) > -0.84;
          const sw = Math.sin(t * 3.5) > 0 ? -1 : 0;
          // Curled striped tail
          put(g, kx - dir * 3, ky - 1, c1); put(g, kx - dir * 4, ky - 2 + sw, c2); put(g, kx - dir * 3, ky - 3 + sw, c3);
          // Plump sitting cat body & iced collar
          rect(g, kx - 2, ky - 3, 5, 4, c2);
          put(g, kx - 1, ky - 2, c3); put(g, kx, ky - 1, c3);
          rect(g, kx - 1, ky - 3, 3, 1, icW); // sugar-icing collar!
          // Cat head, pointed ears & blinking eyes
          rect(g, kx - 2, ky - 6, 5, 3, c2);
          put(g, kx - 2, ky - 7, c1); put(g, kx + 2, ky - 7, c1); // pointed ears
          put(g, kx - 1, ky - 5, blink ? hx('#ffe664') : c1);
          put(g, kx + 1, ky - 5, blink ? hx('#ffe664') : c1);
          put(g, kx, ky - 4, hx('#f48ca0')); // pink nose
        }
      };
    },
  });
  // ---------------------------------------------------------------- Lantern Shop
  // paper colours: [deep, base, lit, core]; the core leans toward the candle inside
  const LS_PAPERS = {
    Red: pal(['#5e1418', '#b0261e', '#ec5430', '#ffb070']),
    Gold: pal(['#6a3c10', '#c8801a', '#ffbc3a', '#fff0b0']),
    Jade: pal(['#123e3c', '#24806a', '#5ac498', '#d4ffd8']),
    Cream: pal(['#6e5040', '#c8a078', '#f4d6a0', '#fff6dc']),
    Rose: pal(['#5a1436', '#b02a62', '#ea6496', '#ffc8d8']),
  };
  const LS_SETS = { 'Red and Gold': ['Red', 'Gold', 'Red', 'Gold', 'Red'], Festival: ['Red', 'Gold', 'Jade', 'Red', 'Gold', 'Rose'], 'Paper White': ['Cream', 'Cream', 'Red', 'Cream'], Amber: ['Gold', 'Red', 'Gold', 'Cream'] };
  const LS_HOURS = {
    Dusk: { sky: pal(['#241c48', '#3a2656', '#5a3462', '#80466a', '#a85e6e']), street: pal(['#14182e', '#1d1f3c', '#292848', '#363254', '#463c5e']), amb: hx('#22203e'), rain: false },
    'Blue Hour': { sky: pal(['#0e1438', '#142048', '#1c2c5a', '#283a6a', '#344878']), street: pal(['#101428', '#161c34', '#1e2440', '#272e4c', '#323858']), amb: hx('#161e3c'), rain: false },
    Rain: { sky: pal(['#161a32', '#1e223e', '#282c4a', '#323656', '#3e4060']), street: pal(['#10121e', '#161a2a', '#1e2236', '#262a40', '#30344a']), amb: hx('#1a1e36'), rain: true },
  };
  const LS_SHAPES = ['Round', 'Tall', 'Round', 'Ribbed', 'Ribbed', 'Tall', 'Round'];
  const KEEPER = K.spr(['..hhh..', '.hhhhh.', '.fffhh.', '.fffhh.', '..ffh..', '.ccccc.', 'cccccc.', '.caaac.', '.caaac.', '.caaac.', '.caaac.', '.caaa..', '..l.l..', '..l.l..', '.oo.oo']);

})();

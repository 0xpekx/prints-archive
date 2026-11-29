// Daily issue: from collections-replacements/lab/public/js/p108-mountains.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Mountains: cosy days and evenings high up, as chunky pixel art (Daily issue lab).
// Three mountain vignettes — Mountain Hut, Mountain Goats, and Alpine Lake — with rich standard variety,
// tactile tap/drag interactions, pre-baked stamps for sub-millisecond frames, and three transformative Legendaries each.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Mountains' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line, poly } = X;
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

  // Fast inline additive pixel tint
  const addL = (c, l, a) => {
    const r = Math.min(255, (c & 255) + (l & 255) * a) | 0;
    const g = Math.min(255, ((c >> 8) & 255) + ((l >> 8) & 255) * a) | 0;
    const b = Math.min(255, ((c >> 16) & 255) + ((l >> 16) & 255) * a) | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  };
  // Stepped additive halo (no Math.hypot, tight bounds)
  function glow(g, cx, cy, r, col, steps = 4, a = 0.6, sy = 1) {
    const { n, d } = g, r2 = r * r, invR = 1 / r, invSy = 1 / sy;
    const y0 = Math.max(0, Math.floor(cy - r * sy)), y1 = Math.min(n - 1, Math.ceil(cy + r * sy));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const lr = col & 255, lg = (col >> 8) & 255, lb = (col >> 16) & 255;
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5 - cy) * invSy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dd = dx * dx + dy2;
        if (dd >= r2) continue;
        const k = Math.ceil((1 - Math.sqrt(dd) * invR) * steps) / steps * a;
        const c = d[row + x];
        const nr = Math.min(255, (c & 255) + lr * k) | 0;
        const ng = Math.min(255, ((c >> 8) & 255) + lg * k) | 0;
        const nb = Math.min(255, ((c >> 16) & 255) + lb * k) | 0;
        d[row + x] = (0xff000000 | (nb << 16) | (ng << 8) | nr) >>> 0;
      }
    }
  }
  // Vertical dithered ramp gradient (only neighbouring steps dithered)
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1;
    const yy0 = Math.max(0, y0), yy1 = Math.min(n, y1), span = Math.max(1, y1 - y0);
    for (let y = yy0; y < yy1; y++) {
      const v = (y - y0 + 0.5) / span * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      const row = y * n;
      for (let x = 0; x < n; x++) d[row + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  // Pre-bake a static layer with optional 1-cell ink outline into flat [idx, col] Uint32Array
  function bakeLayer(L, ink) {
    const { n, d } = L, out = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, c = d[i];
      if (c) { out.push(i, c); continue; }
      if (ink && ((x > 0 && d[i - 1]) || (x + 1 < n && d[i + 1]) || (y > 0 && d[i - n]) || (y + 1 < n && d[i + n]))) out.push(i, ink);
    }
    return new Uint32Array(out);
  }
  function stampLayer(g, arr) {
    const d = g.d;
    for (let k = 0, m = arr.length; k < m; k += 2) d[arr[k]] = arr[k + 1];
  }
  // Pre-bake a movable sprite/layer with optional 1-cell ink outline relative to origin (ox, oy)
  function bakeStamp(L, ink, ox, oy) {
    const { n, d } = L, xy = [], col = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, c = d[i];
      if (c) { xy.push(x - ox, y - oy); col.push(c); continue; }
      if (ink && ((x > 0 && d[i - 1]) || (x + 1 < n && d[i + 1]) || (y > 0 && d[i - n]) || (y + 1 < n && d[i + n]))) {
        xy.push(x - ox, y - oy); col.push(ink);
      }
    }
    return { xy: new Int16Array(xy), col: new Uint32Array(col) };
  }
  function blitStamp(g, st, bx, by) {
    const { n, d } = g, { xy, col } = st, rx = Math.round(bx), ry = Math.round(by);
    for (let k = 0, m = col.length; k < m; k++) {
      const x = rx + xy[k * 2], y = ry + xy[k * 2 + 1];
      if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = col[k];
    }
  }
  // Draw a crisp alpine conifer tree onto a layer
  function drawPine(L, px, baseY, h, C, lightLeft) {
    const { n, d } = L;
    for (let r = 0; r < h; r++) {
      const tier = r % 3 === 0 && r > 2 ? 1 : 0;
      const hw = Math.max(0, Math.floor(r * 0.42) - tier);
      const y = baseY - h + r;
      if (y < 0 || y >= n) continue;
      for (let x = px - hw; x <= px + hw; x++) {
        if (x < 0 || x >= n) continue;
        const lit = lightLeft ? x < px : x > px;
        d[y * n + x] = r < 2 ? C[3] : lit ? C[2] : x === px ? C[1] : C[0];
      }
    }
    if (baseY >= 0 && baseY < n && px >= 0 && px < n) d[baseY * n + px] = C[0];
  }
  // Draw a crisp circle / disk
  function disk(L, cx, cy, r, c) {
    const { n, d } = L, r2 = r * r;
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        if (dx * dx + dy2 <= r2) d[row + x] = c;
      }
    }
  }
  // Draw a jagged mountain range with uneven slopes, blunt/notched tops and leaning ridges
  function makeRange(R, n, o) {
    const peaks = [], c = o.count;
    for (let k = 0; k < c; k++) {
      const span = (o.x1 - o.x0) / c;
      peaks.push({
        px: o.x0 + span * (k + 0.5) + R.range(-0.3, 0.3) * span, py: R.range(o.hi, o.lo),
        sl: R.range(0.5, 1.0), sr: R.range(0.5, 1.0), flat: R.range(0.8, 2.6), lean: R.range(-0.35, 0.35),
        sd: R.range(3, 6), notch: R.bool(0.5) ? R.range(-1.5, 1.5) : 99, seed: R.int(1, 9999),
      });
    }
    const main = peaks[o.main == null ? R.int(0, c - 1) : o.main];
    main.py = o.hi - R.range(0, 1.5); main.flat = Math.max(main.flat, 1.4);
    if (Math.abs(main.sl - main.sr) < 0.3) main.sr = main.sl + (main.sl < 0.75 ? 0.3 : -0.3);
    if (main.notch > 9) main.notch = main.flat * (R.bool() ? 0.6 : -0.6);
    for (const p of peaks) if (Math.abs(p.sl - p.sr) < 0.2) p.sr = p.sl + (p.sl < 0.75 ? 0.25 : -0.25);
    const top = new Int16Array(n), own = new Int8Array(n);
    for (let x = 0; x < n; x++) {
      let best = 1e9, bk = 0;
      for (let k = 0; k < peaks.length; k++) {
        const p = peaks[k], dx = x + 0.5 - p.px, ax = Math.abs(dx) - p.flat;
        let v = p.py + Math.max(0, ax) * (dx < 0 ? p.sl : p.sr);
        if (ax > 0) v += Math.floor(K.hash(x >> 1, k, p.seed) * 2.2) * 0.6;
        if (Math.abs(dx - p.notch) < 0.7) v += 1;
        if (v < best) { best = v; bk = k; }
      }
      top[x] = Math.min(o.base, Math.round(best)); own[x] = bk;
    }
    const lit = (x, y) => {
      const p = peaks[own[x]], dx = x + 0.5 - p.px - p.lean * (y - p.py) - (K.hash(y >> 1, own[x], p.seed) < 0.3 ? 1 : 0);
      return o.lightLeft ? dx < 0 : dx > 0;
    };
    const snow = (x, y) => {
      const p = peaks[own[x]], j = Math.floor(K.hash(x >> 1, 7, p.seed) * 2), dy = y - p.py;
      if (dy < p.sd * (o.snowK || 1) + j) return true;
      const ray = Math.round((x + 0.5 - p.px) / (dy + 3) * 5);
      return K.hash(ray, 3, p.seed) < 0.4 && dy < p.sd * (o.snowK || 1) + 3 + K.hash(ray, 4, p.seed) * 9;
    };
    return { peaks, top, own, lit, snow };
  }
  function drawRange(L, rg, y1, C, haze) {
    const { n, d } = L;
    for (let x = 0; x < n; x++) for (let y = Math.max(0, rg.top[x]); y < Math.min(n, y1); y++) {
      const l = rg.lit(x, y), s = rg.snow(x, y), e = y - rg.top[x];
      const ramp = s ? (l ? C.snowLit : C.snowShade) : (l ? C.rockLit : C.rockShade);
      let c = e === 0 ? ramp[ramp.length - 1] : e < 3 && l ? ramp[ramp.length - 2] : ramp[Math.max(0, ramp.length - 3)];
      if (!s && K.hash(x, y >> 1, 11) < 0.12) c = ramp[0];
      if (haze && y > haze[1]) {
        const k = clamp((y - haze[1]) / (haze[2] - haze[1]), 0, 1);
        c = mix(c, haze[0], Math.round(k * 3 + (X.dith4(x, y) - 0.5) * 0.7) / 3 * 0.78);
      }
      d[y * n + x] = c;
    }
  }

  // ============================================================================
  // 1. MOUNTAIN HUT
  // ============================================================================
  const HUT_LIGHTS = {
    'Rose Dusk': {
      sky: ['#181c4a', '#21265a', '#2d3168', '#3c3a74', '#52457e', '#6e5284', '#8e6288', '#ac748c'],
      snowLit: ['#a06288', '#ca829c', '#e4a2ac', '#f4c2be'], rockLit: ['#4a3452', '#6a465e', '#8c5c6c'],
      snowShade: ['#343a6e', '#464a84', '#5e5a98', '#786aa8'], rockShade: ['#1c1e38', '#27284a', '#35345c'],
      stars: true, moon: false, aurora: false,
    },
    'Amber Dusk': {
      sky: ['#1a204c', '#242b5a', '#303766', '#42436e', '#5e4f72', '#825f6e', '#a67268', '#c88c66'],
      snowLit: ['#a46c5c', '#d09476', '#e8b68c', '#f6d2a8'], rockLit: ['#4c3846', '#6e4e50', '#906658'],
      snowShade: ['#363866', '#4a487a', '#64588c', '#806a9a'], rockShade: ['#1e1e34', '#2a2844', '#383454'],
      stars: true, moon: false, aurora: false,
    },
    'Moonlit': {
      sky: ['#0c122e', '#111a3e', '#18244e', '#20305e', '#2b3e6e', '#384e7e', '#48608e', '#5a749e'],
      snowLit: ['#6e84aa', '#92aac8', '#b8cce0', '#dce8f4'], rockLit: ['#2c3858', '#425274', '#5c6e8e'],
      snowShade: ['#1e284c', '#2a3860', '#3a4a74', '#4e608a'], rockShade: ['#12182e', '#1a223e', '#242e4e'],
      stars: true, moon: true, aurora: false,
    },
    'Alpenglow Dawn': {
      sky: ['#2c3064', '#3d3e76', '#544e86', '#726092', '#967498', '#ba8a9a', '#daa498', '#f0c29e'],
      snowLit: ['#c27a82', '#e09a94', '#f4bca6', '#ffe0c6'], rockLit: ['#5a425c', '#7c566a', '#a06e76'],
      snowShade: ['#484e82', '#5e6298', '#7878ae', '#9490c2'], rockShade: ['#282c4c', '#363a5e', '#464870'],
      stars: false, moon: false, aurora: false,
    },
    'Aurora': {
      sky: ['#0b1228', '#101a36', '#162444', '#1e3054', '#273e62', '#324e70', '#406080', '#507290'],
      snowLit: ['#4a8298', '#6ca8b4', '#94ccd0', '#c4e8e6'], rockLit: ['#22384c', '#325264', '#466e7c'],
      snowShade: ['#1c284a', '#28385e', '#384a72', '#4c6088'], rockShade: ['#121a30', '#1a243e', '#24304e'],
      stars: true, moon: false, aurora: true,
    },
  };
  const HUT_GROUND = {
    Clear: ['#121c28', '#182830', '#203436', '#2a423e', '#365248', '#466450'],
    Snowfall: ['#2a345e', '#364472', '#465686', '#5a6c9c', '#7286b4', '#90a4cc'],
    Autumn: ['#1c1624', '#2a2026', '#3c2a2a', '#52382e', '#6c4a34', '#86603e'],
    Fireflies: ['#101c26', '#16282e', '#1e3636', '#28463e', '#345848', '#446c52'],
  };
  const HUT_MATS = {
    Stone: { wall: ['#242230', '#343242', '#464454', '#5c5868', '#746e7c'], upper: ['#1e141c', '#2e1e22', '#422c28', '#583a30', '#704c3a'] },
    Timber: { wall: ['#1e141a', '#2e1e20', '#422a24', '#5a3a2c', '#744e36'], upper: ['#1e141a', '#2e1e20', '#422a24', '#5a3a2c', '#744e36'] },
    'A-Frame': { wall: ['#241a22', '#382628', '#503630', '#6a4838', '#845e44'], upper: ['#1c1622', '#2c222e', '#40303a', '#564048', '#705458'] },
    Watchtower: { wall: ['#2a2c3e', '#3c3e52', '#525268', '#6a687e', '#868296'], upper: ['#1e141c', '#2e1e22', '#422c28', '#583a30', '#704c3a'] },
  };
  const SHUTTERS = [pal(['#4a1a22', '#7a2a30', '#a8423e']), pal(['#183a30', '#245a44', '#3a7c5c']), pal(['#1e2e52', '#2e4878', '#4c6ca4'])];
  const JACKETS = [pal(['#5c1c20', '#9e302c', '#d6543e']), pal(['#6c4c16', '#b48220', '#e8b848']), pal(['#1c3c6c', '#2c5ca4', '#4e88d0']), pal(['#1c4c3c', '#2c7e5e', '#50aa80'])];
  const PACKS = [pal(['#22202e', '#3a3648', '#5c5668']), pal(['#2c2218', '#4c3c2c', '#6e5840']), pal(['#1c2c26', '#30483c', '#4a6854'])];
  const LAMP = pal(['#7a3a1e', '#c06a2a', '#f2a442', '#ffd67c', '#fff0c8']);
  const WALK_R = [
    K.spr(['...hh..', 'rr.hhhh', 'rrpss..', 'kppsS..', 'kppjjj.', 'kppjJjs', 'kppjjj.', '..jqq..', '..l..l.', '.bb..bb']),
    K.spr(['...hh..', 'rr.hhhh', 'rrpss..', 'kppsS..', 'kppjjj.', 'kppjJs.', 'kppjjj.', '..jqq..', '...ll..', '...bbb.']),
  ];
  const DOG_R = [
    K.spr(['....dd.', 't..dddS', '.ddddd.', '.d..d..']),
    K.spr(['....dd.', '.t.dddS', '.ddddd.', '..dd..d']),
  ];
  function buildHikerStamps(pp, dir, ink) {
    const SKIN = hx('#b07860'), LEG = hx('#2a2e42'), BOOT = hx('#3e2c26');
    return WALK_R.map((sp, fr) => {
      const L = K.layer(20);
      K.blit(L, sp, 6, 4, { h: pp.hat, s: SKIN, S: mix(SKIN, LAMP[3], 0.2), j: pp.J[1], J: pp.J[2], q: pp.J[0], p: pp.Pk[1], P: pp.Pk[2], k: pp.Pk[0], r: hx('#5c6e4e'), l: LEG, b: BOOT }, dir < 0);
      if (dir > 0) line(L, 12, 9, 12 + (fr ? 0 : 2), 14, hx('#7a7892'));
      else line(L, 7, 9, 7 - (fr ? 0 : 2), 14, hx('#7a7892'));
      return bakeStamp(L, ink, 10, 14);
    });
  }
  function buildDogStamps(dir, ink) {
    return DOG_R.map(sp => {
      const L = K.layer(14);
      K.blit(L, sp, 3, 4, { d: hx('#c88e52'), t: hx('#e8c896'), S: hx('#f0dcc0') }, dir < 0);
      return bakeStamp(L, ink, 6, 8);
    });
  }

  // ---- Mountain Hut Legendaries ----
  function makeHutCircuit(R, g) {
    const { n, d } = g;
    const busName = wpick(R, [['Cyber Cyan', 34], ['Plasma Amber', 33], ['Hyper Magenta', 33]]);
    const boardName = wpick(R, [['Trace Grid', 34], ['Relay Tower', 33], ['Data Cascade', 33]]);
    const pktName = wpick(R, [['Optical Surge', 35], ['Drone Relay', 35], ['Overclock', 30]]);
    T(g, 'Bus', busName); T(g, 'Board', boardName); T(g, 'Packets', pktName); T(g, 'Medium', 'Neon Circuit');

    const BUSES = {
      'Cyber Cyan': {
        sil: ['#060916', '#0b1126', '#121c3a', '#1b2b52', '#283f72'],
        tr: ['#0c486b', '#1896d2', '#4ee4ff', '#dcfeff'],
        ac: ['#8c3810', '#e4821c', '#ffce58'],
      },
      'Plasma Amber': {
        sil: ['#100916', '#1b1124', '#281a36', '#3a264c', '#503666'],
        tr: ['#782a0c', '#d05c14', '#ffb230', '#fff4c2'],
        ac: ['#0e5c78', '#24b8e0', '#8ef4ff'],
      },
      'Hyper Magenta': {
        sil: ['#0c0718', '#170f2c', '#241842', '#36245e', '#4c347c'],
        tr: ['#6e1254', '#c82894', '#ff62d8', '#ffe0fa'],
        ac: ['#0e6876', '#28cee2', '#98faff'],
      },
    };
    const BS = BUSES[busName], SIL = pal(BS.sil), TR = pal(BS.tr), AC = pal(BS.ac), INK = SIL[0];
    const seed = R.int(1, 9999), hutLeft = R.bool(0.5);
    const bg = K.layer(n);
    grad(bg, 0, 32, SIL);

    // Subtle dark matte silicon wafer micro-grid
    for (let y = 3; y < 32; y += 6) for (let x = 1; x < n - 1; x += 2) bg.d[y * n + x] = mix(bg.d[y * n + x], SIL[3], 0.28);

    const vias = [];
    const addVia = (vx, vy, col) => {
      if (vx < 2 || vx >= n - 2 || vy < 2 || vy >= n - 2) return;
      put(bg, vx - 1, vy, col); put(bg, vx + 1, vy, col); put(bg, vx, vy - 1, col); put(bg, vx, vy + 1, col);
      put(bg, vx, vy, SIL[0]);
      vias.push([vx, vy]);
    };

    // Board-specific sky PCB architecture
    const towerX = hutLeft ? 38 : 11;
    if (boardName === 'Trace Grid') {
      // Crisp 45-degree chamfered PCB bus traces fanning across sky
      for (let k = 0; k < 5; k++) {
        const y0 = 3 + k * 3, x0 = k % 2 ? 3 : 12 + k * 4, x1 = x0 + 9 + (k * 3) % 7, y1 = y0 + 5;
        line(bg, x0, y0, x1, y0, TR[1]); line(bg, x1, y0, x1 + 5, y1, TR[0]);
        addVia(x0, y0, TR[2]); addVia(x1 + 5, y1, k % 2 ? AC[2] : TR[2]);
      }
    } else if (boardName === 'Relay Tower') {
      // Tall glowing neon transmission spire rising in open sky
      line(bg, towerX, 3, towerX, 22, TR[3]);
      line(bg, towerX - 1, 9, towerX - 4, 22, TR[1]);
      line(bg, towerX + 1, 9, towerX + 4, 22, TR[1]);
      line(bg, towerX - 5, 7, towerX + 5, 7, TR[2]);
      line(bg, towerX - 3, 11, towerX + 3, 11, TR[1]);
      put(bg, towerX, 2, WHITE);
      glow(bg, towerX, 4, 8, TR[2], 4, 0.42);
      addVia(towerX - 7, 13, AC[2]); addVia(towerX + 7, 13, TR[2]);
    } else {
      // Data Cascade: crisp vertical fiber bus lanes + silicon IC chip package
      for (let x = 5; x < n - 3; x += 7) {
        line(bg, x, 1, x, 24, x % 14 === 5 ? TR[1] : TR[0]);
        addVia(x, 3 + ((x * 3) % 6), TR[2]);
      }
      const icX = hutLeft ? 31 : 7;
      rect(bg, icX, 4, 10, 7, SIL[1]);
      for (let x = icX + 1; x < icX + 10; x += 2) { put(bg, x, 3, TR[2]); put(bg, x, 11, TR[2]); }
      rect(bg, icX + 2, 6, 6, 3, TR[0]); put(bg, icX + 4, 7, AC[2]); put(bg, icX + 5, 7, AC[2]);
    }

    // PCB mountain range: dark matte silicon slopes with razor neon crests & 45-deg chamfered PCB traces
    const rg = makeRange(R, n, { count: 3, x0: -2, x1: n + 2, hi: 9, lo: 17, base: 33, lightLeft: !hutLeft, snowK: 1.0 });
    const ridgePts = [];
    for (let x = 0; x < n; x++) {
      const ty = rg.top[x];
      ridgePts.push([x, ty]);
      for (let y = Math.max(0, ty); y < 34; y++) {
        const e = y - ty, l = rg.lit(x, y);
        let c = e === 0 ? (l ? TR[3] : TR[2]) : e === 1 ? (l ? TR[1] : TR[0]) : (l ? SIL[2] : SIL[1]);
        bg.d[y * n + x] = c;
      }
    }
    // Crisp orthogonal + 45-degree PCB bus traces etched cleanly onto the dark silicon mountain faces!
    for (let x = 5; x < n - 5; x += 9) {
      const sy = rg.top[x] + 3;
      if (sy < 29) {
        const yMid = Math.min(28, sy + 5), dx = (x & 1) ? 4 : -4;
        line(bg, x, sy, x, yMid, TR[0]);
        line(bg, x, yMid, clamp(x + dx, 1, n - 2), Math.min(32, yMid + 4), TR[1]);
        addVia(x, sy, TR[2]);
      }
    }

    // Foreground matte silicon PCB slope with parallel conduit lanes
    const slopeY = new Int16Array(n);
    for (let x = 0; x < n; x++) slopeY[x] = Math.round(33 + Math.sin(x * 0.11 + seed) * 1.4 + (hutLeft ? x * 0.08 : (n - x) * 0.08));
    for (let x = 0; x < n; x++) for (let y = slopeY[x]; y < n; y++) {
      const e = y - slopeY[x];
      bg.d[y * n + x] = e === 0 ? TR[2] : e === 1 ? TR[0] : (y % 5 === 0 ? SIL[2] : SIL[0]);
    }
    // Crisp horizontal + 45-deg PCB bus lines across foreground silicon
    for (let k = 0; k < 3; k++) {
      const fy = 37 + k * 4;
      line(bg, 1, fy, 16, fy, TR[0]); line(bg, 16, fy, 20, fy + 4, TR[0]);
      line(bg, 30, fy, n - 2, fy, TR[0]);
    }

    // Glowing PCB trail conduit leading up to the cyber-refuge door
    const hx0 = hutLeft ? 8 : 25, hw = 16, base = 40, wallTop = 30, ax = hx0 + hw / 2, ay = 20;
    const doorX = hutLeft ? hx0 + hw - 6 : hx0 + 2, winX = hutLeft ? hx0 + 3 : hx0 + hw - 6;
    const P0 = [hutLeft ? n + 1 : -2, 48], P1 = [doorX + (hutLeft ? 10 : -10), 46], P2 = [doorX + 2, base];
    const bez = s => { const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; return [a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1]]; };
    for (let k = 0; k <= 70; k++) {
      const [px, py] = bez(k / 70), w = 1.4 + (1 - k / 70) * 1.4, y = Math.round(py);
      for (let x = Math.floor(px - w); x <= Math.ceil(px + w); x++) {
        if (x >= 0 && x < n && y >= 0 && y < n) {
          const edge = Math.abs(x - px) > w - 0.75;
          bg.d[y * n + x] = edge ? TR[2] : (Math.abs(x - px) < 0.6 ? TR[1] : SIL[0]);
        }
      }
    }

    // Geometric wireframe cyber-pines on opposite bank
    const pineL = K.layer(n);
    const pineX = hutLeft ? [38, 44] : [5, 11];
    for (const [px, ph] of [[pineX[0], 11], [pineX[1], 8]]) {
      const py = slopeY[px] + 4;
      poly(pineL, [px, py - ph, px - (ph >> 1), py, px + (ph >> 1), py], SIL[1]);
      line(pineL, px, py - ph, px - (ph >> 1), py, TR[2]);
      line(pineL, px, py - ph, px + (ph >> 1), py, TR[1]);
      line(pineL, px, py - ph + 2, px, py, TR[0]);
      put(pineL, px, py - ph, TR[3]);
    }
    K.commit(bg, pineL, INK);

    // Sleek Neon Circuit Refuge Hut
    const H = K.layer(n);
    poly(H, [ax, ay - 1, hx0 - 3, wallTop + 1, hx0 + hw + 3, wallTop + 1], SIL[2]);
    for (let y = ay; y <= wallTop + 1; y++) for (let x = hx0 - 3; x <= hx0 + hw + 3; x++) {
      if (x >= 0 && x < n && H.d[y * n + x] === SIL[2]) {
        if ((y - ay) % 3 === 0) H.d[y * n + x] = TR[0];
        else if (x === Math.round(ax)) H.d[y * n + x] = TR[2];
        else H.d[y * n + x] = x < ax ? SIL[3] : SIL[1];
      }
    }
    line(H, ax, ay - 1, hx0 - 3, wallTop + 1, TR[3]);
    line(H, ax, ay - 1, hx0 + hw + 3, wallTop + 1, TR[2]);
    put(H, Math.round(ax), ay - 1, WHITE);
    rect(H, hx0, wallTop + 1, hw, base - wallTop, SIL[1]);
    for (let y = wallTop + 1; y <= base; y++) for (let x = hx0; x < hx0 + hw; x++) {
      H.d[y * n + x] = (x === hx0 || x === hx0 + hw - 1) ? TR[2] : (y === wallTop + 2 ? TR[1] : ((x - hx0) % 4 === 0 ? SIL[0] : SIL[2]));
    }
    // Luminous holographic core window + gable telemetry LED
    rect(H, winX, wallTop + 3, 4, 4, TR[2]);
    rect(H, winX + 1, wallTop + 4, 2, 2, TR[3]);
    put(H, winX + 1, wallTop + 4, WHITE);
    put(H, Math.round(ax) - 1, ay + 4, AC[2]); put(H, Math.round(ax), ay + 4, AC[2]);
    // Uplink antenna spire (chimney conduit)
    const chX = hutLeft ? hx0 + 3 : hx0 + hw - 4, chY = ay + 4;
    rect(H, chX, chY - 5, 2, 6, SIL[3]);
    line(H, chX, chY - 7, chX, chY - 1, TR[2]);
    put(H, chX, chY - 7, WHITE);
    K.commit(bg, H, INK);
    glow(bg, winX + 2, wallTop + 5, 7, TR[1], 3, 0.44);
    glow(bg, chX, chY - 7, 5, AC[1], 3, 0.36);

    // Pre-bake bespoke sleek Tron cyber-walker stamps (obsidian suit + glowing neon visor & trim!)
    const dir = hutLeft ? -1 : 1;
    const buildCyberWalker = (trimCol, visorCol) => WALK_R.map((sp, fr) => {
      const L = K.layer(20);
      K.blit(L, sp, 6, 4, { h: SIL[2], s: SIL[0], S: visorCol, j: SIL[1], J: trimCol, q: SIL[0], p: SIL[2], P: trimCol, k: SIL[0], r: visorCol, l: SIL[1], b: trimCol }, dir < 0);
      if (dir > 0) line(L, 12, 9, 12 + (fr ? 0 : 2), 14, trimCol);
      else line(L, 7, 9, 7 - (fr ? 0 : 2), 14, trimCol);
      return bakeStamp(L, INK, 10, 14);
    });
    const h1 = buildCyberWalker(TR[3], WHITE);
    const h2 = buildCyberWalker(AC[2], TR[3]);
    const sparks = [];
    let openUntil = -1, surgeUntil = -1, tapId = 0, beamX = -99, beamY = -99, beamUntil = -1;

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        openUntil = t + 3.5; surgeUntil = t + 1.8; tapId++;
        for (let k = 0; k < 8; k++) {
          const ang = K.hash(tapId, k, 17) * TAU, spd = 5 + K.hash(tapId, k, 29) * 7;
          sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, t0: t, col: k % 2 ? TR[3] : AC[2] });
        }
        if (sparks.length > 48) sparks.splice(0, sparks.length - 48);
      }
      if (g.input.down && g.input.inside) { beamX = g.input.x * n; beamY = g.input.y * n; beamUntil = t + 1.2; }
      d.set(bg.d);

      // Pulsing PCB via-pads
      for (let k = 0; k < vias.length; k++) {
        const [vx, vy] = vias[k];
        if (Math.sin(t * 3.8 + k * 1.3) > 0.35 || surgeUntil > t) put(g, vx, vy, k % 2 ? TR[3] : AC[2]);
      }
      // Board-specific live signal animations
      if (boardName === 'Relay Tower') {
        const rad = 2 + ((t * 7) % 12);
        for (let k = 0; k < 14; k++) {
          const a = -Math.PI * 0.85 + (k / 13) * Math.PI * 0.7;
          put(g, towerX + Math.cos(a) * rad, 4 + Math.sin(a) * rad, rad < 8 ? TR[3] : TR[1]);
        }
      } else if (boardName === 'Data Cascade') {
        for (let x = 5; x < n - 3; x += 7) {
          const py = ((t * (10 + (x % 5) * 2) + x * 3) % 22) | 0;
          if (py < rg.top[x]) { put(g, x, py, TR[3]); if (py > 1) put(g, x, py - 1, TR[1]); }
        }
      }

      // Zipping neon data packets racing across the mountain ridge PCB lines!
      const speedMul = surgeUntil > t ? 2.2 : 1.0;
      const pkCount = pktName === 'Overclock' ? 4 : 2;
      for (let k = 0; k < pkCount; k++) {
        const u = ((t * 0.34 * speedMul + k / pkCount) % 1);
        const idx = Math.min(n - 1, Math.floor(u * n));
        const col = (pktName === 'Overclock' && k % 2) ? AC[2] : TR[3];
        for (let s = 0; s < 4; s++) {
          const j = idx - s;
          if (j >= 0 && j < n) put(g, ridgePts[j][0], ridgePts[j][1], s === 0 ? WHITE : s === 1 ? col : TR[1]);
        }
      }

      // Vertical uplink data packets streaming from roof antenna (bends toward drag cursor!)
      const windBias = beamUntil > t ? clamp((beamX - chX) * 0.1, -1.8, 1.8) : 0;
      for (let k = 0; k < 6; k++) {
        const a = ((t * 1.4 * speedMul + k / 6) % 1);
        const ux = chX + windBias * a * 12;
        const uy = chY - 8 - a * 16;
        put(g, ux, uy, a < 0.35 ? WHITE : a < 0.7 ? TR[3] : TR[1]);
        put(g, ux, uy + 1, TR[1]);
      }

      // High-speed data packets zipping along the trail conduit into the hut!
      for (let k = 0; k < 4; k++) {
        const u = ((t * 0.55 * speedMul + k * 0.25) % 1);
        const [px, py] = bez(u);
        put(g, px, py, WHITE);
        const [tx2, ty2] = bez(Math.max(0, u - 0.04));
        put(g, tx2, ty2, k % 2 ? AC[2] : TR[3]);
      }

      // Overclock energy shield halo around hut
      if (pktName === 'Overclock' || surgeUntil > t) {
        const pulse = 0.22 + 0.14 * Math.sin(t * 6);
        glow(g, ax, wallTop + 4, 11, TR[2], 3, pulse);
      }

      // Glowing cyber doorway
      const cyc = (t + 7) % 24, p1 = cyc / 17, p2 = (cyc - 5.5) / 17;
      const autoOpen = Math.max(clamp(Math.min((p1 - 0.88) * 10, (1.12 - p1) * 10), 0, 1), clamp(Math.min((p2 - 0.88) * 10, (1.12 - p2) * 10), 0, 1));
      const ok = ease(Math.max(autoOpen, openUntil > t ? clamp((openUntil - t) * 1.5, 0, 1) : 0));
      rect(g, doorX, base - 6, 4, 7, SIL[0]);
      if (ok > 0) {
        const w = Math.max(1, Math.round(ok * 4));
        rect(g, doorX, base - 6, w, 7, TR[3]);
        put(g, doorX + 1, base - 4, WHITE);
        glow(g, doorX + 2, base - 2, 8, TR[2], 4, 0.45 * ok);
      }

      // Cyber hikers or hovering relay drones on the conduit
      if (pktName === 'Drone Relay') {
        for (let k = 0; k < 2; k++) {
          const u = ((t * 0.18 + k * 0.48) % 0.92) + 0.04;
          const [dx2, dy2] = bez(u);
          const hy = dy2 - 5 + Math.sin(t * 5 + k * 2) * 1.4;
          rect(g, Math.round(dx2) - 2, Math.round(hy), 5, 2, SIL[3]);
          put(g, dx2, hy, WHITE); put(g, dx2 - 2, hy, TR[3]); put(g, dx2 + 2, hy, TR[3]);
          put(g, dx2, hy + 2, AC[2]);
          glow(g, dx2, hy + 1, 5, TR[1], 3, 0.34);
        }
      } else {
        const fr = Math.floor(t * 3.5) & 1;
        if (p2 >= 0 && p2 <= 0.97) { const [px, py] = bez(p2); blitStamp(g, h2[fr], px, py); }
        if (p1 >= 0 && p1 <= 0.97) { const [px, py] = bez(p1); blitStamp(g, h1[fr], px, py); }
      }

      // Tap voltage sparks & drag reticle
      for (const s of sparks) {
        const age = t - s.t0; if (age < 0 || age > 1.6) continue;
        put(g, s.x + s.vx * age, s.y + s.vy * age, age < 0.5 ? WHITE : s.col);
      }
      if (beamUntil > t) {
        const fade = clamp((beamUntil - t) / 1.2, 0, 1);
        glow(g, beamX, beamY, 8.5, TR[2], 4, 0.46 * fade);
        put(g, beamX, beamY, WHITE);
        put(g, beamX - 2, beamY, AC[2]); put(g, beamX + 2, beamY, AC[2]);
        put(g, beamX, beamY - 2, AC[2]); put(g, beamX, beamY + 2, AC[2]);
      }
    };
  }

  function makeHutQuicksilver(R, g) {
    const { n, d } = g;
    const alloyName = wpick(R, [['Pure Mercury', 34], ['Obsidian Chrome', 33], ['Titanium Ice', 33]]);
    const skyName = wpick(R, [['Chrome Horizon', 34], ['Mercury Eclipse', 33], ['Liquid Ribbons', 33]]);
    const flowName = wpick(R, [['Mirror Ripples', 35], ['Floating Drops', 35], ['Quicksilver Surge', 30]]);
    T(g, 'Alloy', alloyName); T(g, 'Skyline', skyName); T(g, 'Flow', flowName); T(g, 'Medium', 'Liquid Chrome');

    const ALLOYS = {
      'Pure Mercury': { m: ['#06080f', '#101624', '#26344c', '#586f90', '#a6bedc', '#e4f0ff'], hor: '#4a8cd4', glint: '#ffffff' },
      'Obsidian Chrome': { m: ['#0a0712', '#181228', '#342c4c', '#6e648c', '#b4accc', '#eae6fc'], hor: '#d09058', glint: '#fff8ec' },
      'Titanium Ice': { m: ['#050b12', '#0e1e2c', '#204254', '#4e849c', '#9ad2e4', '#def8ff'], hor: '#3ac8de', glint: '#f6ffff' },
    };
    const AL = ALLOYS[alloyName], M = pal(AL.m), HOR = hx(AL.hor), GLINT = hx(AL.glint), INK = M[0];
    // High-contrast 16-step Sorayama mirror-chrome reflection curve: deep obsidian dominant with razor-sharp bright bands!
    const CHROME_LUT = new Uint32Array([
      M[0], M[0], M[1], M[1], M[2], HOR, M[4], GLINT,
      M[2], M[0], M[0], M[1], M[2], M[3], M[5], GLINT,
    ]);
    const seed = R.int(1, 9999), hutLeft = R.bool(0.5);
    const bg = K.layer(n), reflMap = new Uint8Array(n * n), reflMask = new Uint8Array(n * n);

    // Deep obsidian sky with razor-thin liquid-chrome horizon reflection band!
    for (let y = 0; y < 32; y++) {
      let c;
      if (y < 10) c = M[0];
      else if (y < 18) c = M[1];
      else if (y < 23) c = M[2];
      else if (y < 26) c = HOR;
      else if (y === 26) c = M[5];
      else if (y === 27) c = GLINT;
      else c = M[1];
      for (let x = 0; x < n; x++) bg.d[y * n + x] = c;
    }
    // Crisp specular pinpoint glints in obsidian upper sky
    for (let k = 0; k < 14; k++) {
      const sx = K.hash(k, 1, seed) * n | 0, sy = K.hash(k, 2, seed) * 14 | 0;
      put(bg, sx, sy, k % 3 === 0 ? GLINT : M[4]);
    }

    // Mirror-polished faceted chrome mountain range (kept slightly lower so sky orb/ribbons shine cleanly!)
    const rg = makeRange(R, n, { count: 3, x0: -2, x1: n + 2, hi: 11, lo: 19, base: 34, lightLeft: !hutLeft, snowK: 1.0 });

    // Skyline centerpiece: floating mirror-chrome Mercury Eclipse orb high in obsidian sky!
    const orbX = hutLeft ? 36 : 13, orbY = 8;
    if (skyName === 'Mercury Eclipse') {
      const r = 5.4;
      for (let y = Math.floor(orbY - r - 1); y <= Math.ceil(orbY + r + 1); y++) {
        for (let x = Math.floor(orbX - r - 1); x <= Math.ceil(orbX + r + 1); x++) {
          if (x < 0 || x >= n || y < 0 || y >= n) continue;
          const dx = (x - orbX) / r, dy = (y - orbY) / r, dd = dx * dx + dy * dy;
          if (dd > 1) continue;
          const nz = Math.sqrt(Math.max(0, 1 - dd));
          const env = clamp(Math.floor(((dy * 0.85 - dx * 0.4 + nz * 0.4) * 0.5 + 0.5) * 15), 0, 15);
          bg.d[y * n + x] = CHROME_LUT[env];
          if (dx < -0.2 && dy < -0.25 && dd > 0.2 && dd < 0.7) bg.d[y * n + x] = GLINT;
          reflMap[y * n + x] = env; reflMask[y * n + x] = 1;
        }
      }
      glow(bg, orbX - 2, orbY - 2, 6, M[4], 3, 0.26);
    }

    // Draw liquid-chrome mountain range: dark obsidian faces split by razor specular crests & reflected horizon bands!
    for (let x = 0; x < n; x++) {
      const ty = rg.top[x];
      for (let y = Math.max(0, ty); y < 34; y++) {
        const e = y - ty, l = rg.lit(x, y);
        const wave = Math.sin(x * 0.22 + y * 0.34);
        const env = e === 0 ? (l ? 15 : 6) : e === 1 ? (l ? 14 : 2) : l ? clamp(Math.floor(6 + wave * 3.5 + (e < 5 ? 2 : 0)), 1, 14) : clamp(Math.floor(1 + wave * 2 + (y > 24 ? 4 : 0)), 0, 8);
        const i = y * n + x;
        bg.d[i] = CHROME_LUT[env];
        reflMap[i] = env; reflMask[i] = 1;
      }
    }

    // Undulating liquid-mercury foreground terrain: glossy dark obsidian mirror with razor horizontal silver bands
    const slopeY = new Int16Array(n);
    for (let x = 0; x < n; x++) slopeY[x] = Math.round(33 + Math.sin(x * 0.13 + seed) * 1.4 + (hutLeft ? x * 0.08 : (n - x) * 0.08));
    for (let x = 0; x < n; x++) for (let y = slopeY[x]; y < n; y++) {
      const e = y - slopeY[x];
      const ripple = Math.sin(x * 0.18 + y * 0.72) * 2.2;
      const env = e === 0 ? 15 : e === 1 ? 5 : clamp(Math.floor(((e * 1.15 + ripple) % 16 + 16) % 16), 0, 15);
      const i = y * n + x;
      bg.d[i] = CHROME_LUT[env];
      reflMap[i] = env; reflMask[i] = 2;
    }

    // Winding molten-mercury trail leading to the chalet doorway
    const hx0 = hutLeft ? 9 : 24, hw = 17, base = 40, wallTop = 30, ax = hx0 + hw / 2, ay = 20;
    const doorX = hutLeft ? hx0 + hw - 6 : hx0 + 2, winX = hutLeft ? hx0 + 3 : hx0 + hw - 6;
    const P0 = [hutLeft ? n + 1 : -2, 50], P1 = [doorX + (hutLeft ? 10 : -10), 47], P2 = [doorX + 2, base];
    const bez = s => { const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; return [a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1]]; };
    for (let k = 0; k <= 70; k++) {
      const [px, py] = bez(k / 70), w = 1.3 + (1 - k / 70) * 1.8, y = Math.round(py);
      for (let x = Math.floor(px - w); x <= Math.ceil(px + w); x++) {
        if (x >= 0 && x < n && y >= 0 && y < n) {
          const d0 = Math.abs(x - px);
          bg.d[y * n + x] = d0 > w - 0.7 ? M[0] : d0 < 0.65 ? GLINT : M[3];
        }
      }
    }

    // Sculpted Liquid Mercury Chalet (dramatic dark-obsidian-to-razor-white chrome reflections, NOT flat white!)
    const H = K.layer(n);
    poly(H, [ax, ay - 1, hx0 - 3, wallTop + 1, hx0 + hw + 3, wallTop + 1], M[2]);
    for (let y = ay; y <= wallTop + 1; y++) for (let x = hx0 - 3; x <= hx0 + hw + 3; x++) {
      if (x >= 0 && x < n && H.d[y * n + x] === M[2]) {
        // Curved chrome reflection: dark obsidian core split by razor-white specular diagonal + warm/cool horizon band!
        const dy = y - ay, dx = x - ax;
        const env = (Math.abs(dx + dy * 0.35) < 1.3) ? 15 : dy === 3 ? 5 : dy === 4 ? 7 : dy === 6 ? 0 : dy === 8 ? 13 : (dx < 0 ? 3 : 1);
        H.d[y * n + x] = CHROME_LUT[env];
        reflMap[y * n + x] = env; reflMask[y * n + x] = 3;
      }
    }
    line(H, ax, ay - 1, hx0 - 3, wallTop + 1, GLINT);
    line(H, ax, ay - 1, hx0 + hw + 3, wallTop + 1, M[4]);
    rect(H, hx0, wallTop + 1, hw, base - wallTop, M[1]);
    for (let y = wallTop + 1; y <= base; y++) for (let x = hx0; x < hx0 + hw; x++) {
      // Chrome wall plating: dark under-eave shadow -> razor silver horizon reflection -> deep obsidian lower panel -> bright bevel
      const ry = y - wallTop;
      const env = ry <= 2 ? 0 : ry === 3 ? 5 : ry === 4 ? 15 : ry === 5 ? 2 : ry === 6 ? 1 : ry === 8 ? 13 : 3;
      H.d[y * n + x] = CHROME_LUT[env];
    }
    // Mirror-chrome vertical corner pillars + dark-beveled blazing core window
    rect(H, hx0, wallTop + 1, 2, base - wallTop, M[3]); line(H, hx0, wallTop + 1, hx0, base, GLINT);
    rect(H, hx0 + hw - 2, wallTop + 1, 2, base - wallTop, M[2]); line(H, hx0 + hw - 2, wallTop + 1, hx0 + hw - 2, base, M[4]);
    rect(H, winX - 1, wallTop + 2, 6, 6, M[0]);
    rect(H, winX, wallTop + 3, 4, 4, HOR); rect(H, winX + 1, wallTop + 4, 2, 2, GLINT);
    // Chrome smokestack emitting floating mercury spheres
    const chX = hutLeft ? hx0 + 3 : hx0 + hw - 5, chY = ay + 4;
    rect(H, chX, chY - 5, 3, 6, M[2]); line(H, chX, chY - 5, chX, chY, GLINT); line(H, chX + 2, chY - 5, chX + 2, chY, M[0]);
    const hutStamp = bakeLayer(H, INK);
    stampLayer(bg, hutStamp);
    glow(bg, winX + 2, wallTop + 5, 7, HOR, 3, 0.38);

    // Bespoke liquid-chrome mirrored walker stamps (no muddy flesh/brown — pure obsidian & razor specular silver!)
    const dir = hutLeft ? -1 : 1;
    const buildChromeWalker = (hiCol) => WALK_R.map((sp, fr) => {
      const L = K.layer(20);
      K.blit(L, sp, 6, 4, { h: GLINT, s: M[3], S: GLINT, j: M[2], J: M[5], q: M[0], p: M[1], P: hiCol, k: M[0], r: hiCol, l: M[1], b: M[4] }, dir < 0);
      if (dir > 0) line(L, 12, 9, 12 + (fr ? 0 : 2), 14, M[5]);
      else line(L, 7, 9, 7 - (fr ? 0 : 2), 14, M[5]);
      return bakeStamp(L, INK, 10, 14);
    });
    const h1 = buildChromeWalker(GLINT);
    const h2 = buildChromeWalker(HOR);
    const drops = [];
    let openUntil = -1, rippleT = -10, rippleX = 25, rippleY = 25, tapSeq = 0, spotX = -99, spotY = -99, spotUntil = -1;

    const drawMercuryOrb = (cx, cy, r) => {
      disk(g, cx, cy, r + 0.45, M[0]);
      disk(g, cx, cy, r, M[2]);
      if (r >= 1.3) { put(g, cx - 0.5, cy - 0.5, GLINT); put(g, cx + 0.5, cy + 0.5, HOR); }
      else put(g, cx, cy, GLINT);
    };

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        openUntil = t + 3.2; rippleT = t; rippleX = tx; rippleY = ty; tapSeq++;
        for (let k = 0; k < 7; k++) {
          const ang = K.hash(tapSeq, k, 13) * TAU, spd = 4 + K.hash(tapSeq, k, 23) * 6;
          drops.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 5, t0: t });
        }
        if (drops.length > 40) drops.splice(0, drops.length - 40);
      }
      if (g.input.down && g.input.inside) { spotX = g.input.x * n; spotY = g.input.y * n; spotUntil = t + 1.2; }
      d.set(bg.d);

      // Animated liquid-chrome specular sweep & tap ripple across metallic peaks/slope/roof!
      const sweep = ((t * 15) % (n + 24)) - 12;
      const rAge = t - rippleT, hasRip = rAge >= 0 && rAge < 1.8, ripRad = rAge * 20;
      const doSurge = flowName === 'Quicksilver Surge' || hasRip;
      if (doSurge) {
        for (let y = 3; y < n; y++) {
          const row = y * n;
          for (let x = 0; x < n; x++) {
            const i = row + x, mk = reflMask[i];
            if (!mk) continue;
            let shift = 0;
            if (flowName === 'Quicksilver Surge') {
              const dist = Math.abs((x + y * 0.5) - sweep);
              if (dist < 4.5) shift += Math.round((1 - dist / 4.5) * 4);
            }
            if (hasRip) {
              const dr = Math.abs(Math.hypot(x - rippleX, y - rippleY) - ripRad);
              if (dr < 3.2) shift += Math.round((1 - dr / 3.2) * (1 - rAge / 1.8) * 6);
            }
            if (shift) d[i] = CHROME_LUT[(reflMap[i] + shift) & 15];
          }
        }
      } else {
        // Mirror Ripples: crisp gliding horizontal specular gleams on the liquid mercury slope!
        for (let k = 0; k < 5; k++) {
          const ry = 36 + k * 3, rx = ((t * (5 + k) + k * 13) % n);
          if (ry < n) {
            put(g, rx, ry, GLINT); put(g, (rx + 1) % n, ry, M[5]); put(g, (rx + 2) % n, ry, HOR);
          }
        }
      }

      // Liquid Ribbons arching cleanly across the obsidian upper sky if selected
      if (skyName === 'Liquid Ribbons') {
        for (let x = 2; x < n - 2; x++) {
          const y1 = Math.round(7 + Math.sin(x * 0.16 + t * 1.5) * 3.0);
          const y2 = Math.round(12 + Math.cos(x * 0.13 - t * 1.2) * 2.2);
          if (y1 < rg.top[x]) { put(g, x, y1, M[0]); put(g, x, y1 - 1, ((x + (t * 8 | 0)) % 8 < 2) ? GLINT : M[4]); }
          if (y2 < rg.top[x]) { put(g, x, y2, M[1]); put(g, x, y2 - 1, ((x - (t * 6 | 0) + 90) % 10 < 2) ? GLINT : HOR); }
        }
      }
      // Orbiting chrome beads around Mercury Eclipse
      if (skyName === 'Mercury Eclipse') {
        for (let k = 0; k < 3; k++) {
          const a = t * (1.2 + k * 0.4) + k * 2.1;
          drawMercuryOrb(orbX + Math.cos(a) * (7.5 + k * 1.6), orbY + Math.sin(a) * 2.8, 1.2);
        }
      }

      // Floating liquid-mercury droplets rising from chrome chimney stack
      const wind = spotUntil > t ? clamp((spotX - chX) * 0.08, -1.6, 1.6) : (hutLeft ? -0.7 : 0.7);
      for (let k = 0; k < 5; k++) {
        const a = ((t * 0.85 + k * 0.2) % 1);
        const mx = chX + 1 + wind * a * 9 + Math.sin(t * 3 + k) * 1.1;
        const my = chY - 6 - a * 15;
        drawMercuryOrb(mx, my, 1.1 + (1 - a) * 0.9);
      }
      // Extra levitating chrome orbs around chalet if Floating Drops
      if (flowName === 'Floating Drops') {
        for (let k = 0; k < 4; k++) {
          const fx = 6 + k * 12, fy = 27 + Math.sin(t * 2.4 + k * 1.5) * 2.5;
          drawMercuryOrb(fx, fy, k % 2 ? 1.7 : 1.3);
        }
      }

      // Blazing mirror-chrome chalet doorway
      const cyc = (t + 6) % 24, p1 = cyc / 17, p2 = (cyc - 5.5) / 17;
      const autoOpen = Math.max(clamp(Math.min((p1 - 0.88) * 10, (1.12 - p1) * 10), 0, 1), clamp(Math.min((p2 - 0.88) * 10, (1.12 - p2) * 10), 0, 1));
      const ok = ease(Math.max(autoOpen, openUntil > t ? clamp((openUntil - t) * 1.5, 0, 1) : 0));
      rect(g, doorX, base - 6, 4, 7, M[0]);
      if (ok > 0) {
        const w = Math.max(1, Math.round(ok * 4));
        rect(g, doorX, base - 6, w, 7, M[5]); put(g, doorX + 1, base - 4, GLINT);
        glow(g, doorX + 2, base - 2, 8, HOR, 4, 0.42 * ok);
      }

      // Sleek chrome walkers
      const fr = Math.floor(t * 3.5) & 1;
      if (p2 >= 0 && p2 <= 0.97) { const [px, py] = bez(p2); blitStamp(g, h2[fr], px, py); }
      if (p1 >= 0 && p1 <= 0.97) { const [px, py] = bez(p1); blitStamp(g, h1[fr], px, py); }

      // Splashing liquid-mercury tap droplets & live specular drag spotlight
      for (const dr of drops) {
        const age = t - dr.t0; if (age < 0 || age > 1.7) continue;
        const sx = dr.x + dr.vx * age, sy = dr.y + dr.vy * age + 6 * age * age;
        put(g, sx, sy, GLINT); put(g, sx, sy + 1, M[2]);
      }
      if (spotUntil > t) {
        const fade = clamp((spotUntil - t) / 1.2, 0, 1);
        glow(g, spotX, spotY, 9, M[4], 4, 0.45 * fade);
        put(g, spotX, spotY, GLINT);
        put(g, spotX - 1, spotY, M[5]); put(g, spotX + 1, spotY, M[5]);
        put(g, spotX, spotY - 1, M[5]); put(g, spotX, spotY + 1, M[5]);
      }
    };
  }

  function makeHutStainedGlass(R, g) {
    const { n, d } = g;
    const glassName = wpick(R, [['Cathedral', 38], ['Aurora', 34], ['Rose Window', 28]]);
    const leadName = wpick(R, [['Radial', 40], ['Diamond', 32], ['Arch', 28]]);
    const shimName = wpick(R, [['Sunbeam', 38], ['Candlelit', 34], ['Prism', 28]]);
    T(g, 'Glass', glassName); T(g, 'Lead', leadName); T(g, 'Shimmer', shimName); T(g, 'Medium', 'Stained Glass');

    const GLASS = {
      Cathedral: { sky: ['#1a2e72', '#26489c', '#3c6cc4', '#5894dc'], peak: ['#5c287c', '#8e40a8', '#c668c8', '#f0a6d4'], slope: ['#144c4e', '#1e6e6c', '#2e948a'], hut: ['#8e242a', '#c43a34', '#e86e44'], glow: '#ffd666' },
      Aurora: { sky: ['#142854', '#1c4878', '#287298', '#42a4b8'], peak: ['#342c7c', '#5446a8', '#826cd2', '#baa2f0'], slope: ['#163c4c', '#205868', '#2e7884'], hut: ['#883a68', '#ba5888', '#e68aa8'], glow: '#ffe488' },
      'Rose Window': { sky: ['#2e143c', '#4e1e56', '#78306e', '#a84c82'], peak: ['#6c243a', '#9e384c', '#d05c60', '#f49888'], slope: ['#241c44', '#382a60', '#503c7e'], hut: ['#9e461e', '#d26a2a', '#f29e44'], glow: '#fff0a8' },
    };
    const G = GLASS[glassName], SKY = pal(G.sky), PK = pal(G.peak), SL = pal(G.slope), HT = pal(G.hut), GL = hx(G.glow), LEAD = hx('#141220');
    const bg = K.layer(n), paneId = new Int16Array(n * n);
    const rg = makeRange(R, n, { count: 3, x0: -2, x1: n + 2, hi: 7, lo: 16, base: 34, lightLeft: true });
    const sunX = 25, sunY = 20;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      let pid = 0, c = SKY[0];
      if (y < rg.top[x]) {
        if (leadName === 'Radial') {
          const ang = Math.atan2(y - sunY, x - sunX), rad = Math.hypot(x - sunX, y - sunY);
          const s1 = Math.floor((ang + Math.PI) / (Math.PI / 5)), s2 = Math.floor(rad / 8);
          pid = 10 + s1 * 7 + s2;
          c = SKY[clamp(3 - (s2 % 4), 0, 3)];
        } else if (leadName === 'Diamond') {
          const u = Math.floor((x + y) / 9), v = Math.floor((x - y + 60) / 9);
          pid = 10 + u * 13 + v;
          c = SKY[clamp(Math.floor(y / 8), 0, 3)];
        } else {
          const rad = Math.hypot(x - 25, y - 24);
          pid = 10 + Math.floor(rad / 6) * 11 + Math.floor(x / 10);
          c = SKY[clamp(3 - Math.floor(rad / 9), 0, 3)];
        }
      } else if (y < 35) {
        const s = rg.snow(x, y), l = rg.lit(x, y);
        const diag = Math.floor((x + (l ? y : -y + 60) * 0.85) / 8);
        pid = 200 + rg.own[x] * 20 + (s ? 10 : 0) + (l ? 5 : 0) + (diag & 3);
        c = s ? (l ? PK[3] : PK[2]) : (l ? PK[1] : PK[0]);
      } else {
        const gDiag = Math.floor((x + y * 0.5) / 9);
        pid = 400 + gDiag + Math.floor((y - 35) / 6) * 11;
        c = SL[clamp(Math.floor((n - y) / 5), 0, 2)];
      }
      // Gothic arch frame if Arch
      if (leadName === 'Arch' && (x < 3 || x >= n - 3 || y < 3 || Math.hypot(x - 25, y - 25) > 25.5)) {
        pid = 999; c = HT[0];
      }
      paneId[i] = pid;
      bg.d[i] = c;
    }
    // Draw stained-glass hut directly into paneId & bg
    const hx0 = 19, hw = 16, base = 40, wallTop = 31, ax = hx0 + hw / 2, ay = 22, doorX = hx0 + 3, winX = hx0 + 10;
    for (let y = ay; y <= base; y++) for (let x = hx0 - 2; x <= hx0 + hw + 2; x++) {
      if (x < 0 || x >= n || y < 0 || y >= n) continue;
      if (y <= wallTop) {
        const half = (y - ay) + 1.5;
        if (Math.abs(x - ax) <= half) {
          paneId[y * n + x] = 600 + (x < ax ? 1 : 2) + ((y - ay) >> 2) * 3;
          bg.d[y * n + x] = x < ax ? HT[2] : HT[1];
        }
      } else if (x >= hx0 && x < hx0 + hw) {
        paneId[y * n + x] = 700 + ((x - hx0) >> 2) + ((y - wallTop) >> 2) * 5;
        bg.d[y * n + x] = HT[1];
      }
    }
    // Radiant golden window & gable rose
    for (let y = wallTop + 3; y <= wallTop + 6; y++) for (let x = winX; x < winX + 4; x++) { paneId[y * n + x] = 801; bg.d[y * n + x] = GL; }
    for (let y = ay + 3; y <= ay + 5; y++) for (let x = ax - 1; x <= ax + 1; x++) { paneId[y * n + x] = 802; bg.d[y * n + x] = GL; }
    // Lead came lines wherever neighbouring paneId differs, plus bright glass bevel highlight
    const leadMask = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, p = paneId[i];
      if (x === 0 || y === 0 || x === n - 1 || y === n - 1 || paneId[i - 1] !== p || paneId[i - n] !== p) {
        bg.d[i] = LEAD; leadMask[i] = 1;
      } else if (y > 1 && leadMask[i - n] && !leadMask[i]) {
        bg.d[i] = mix(bg.d[i], WHITE, 0.22);
      }
    }
    const ripples = [];
    let openUntil = -1, torchX = -99, torchY = -99, torchUntil = -1;
    return (t) => {
      for (const tp of g.input.taps()) {
        ripples.push({ x: tp.x * n, y: tp.y * n, t0: t });
        openUntil = t + 3.0;
        if (ripples.length > 6) ripples.shift();
      }
      if (g.input.down && g.input.inside) { torchX = g.input.x * n; torchY = g.input.y * n; torchUntil = t + 1.2; }
      d.set(bg.d);
      // Shimmering sunbeam sweep across stained glass (skip lead came lines)
      const sweep = ((t * 14) % (n * 2)) - n * 0.4;
      for (let y = 1; y < n - 1; y++) {
        const row = y * n;
        for (let x = 1; x < n - 1; x++) {
          const i = row + x; if (leadMask[i]) continue;
          if (shimName === 'Sunbeam') {
            const dist = Math.abs((x + y * 0.65) - sweep);
            if (dist < 4.5) d[i] = addL(d[i], GL, (1 - dist / 4.5) * 0.28);
          } else if (shimName === 'Prism') {
            const band = Math.sin((x - y) * 0.22 - t * 2.2);
            if (band > 0.72) d[i] = addL(d[i], (x + y) % 2 ? GL : PK[3], 0.24);
          } else {
            const flick = 0.14 + 0.08 * Math.sin(t * 5 + paneId[i]);
            if (paneId[i] >= 600) d[i] = addL(d[i], GL, flick);
          }
        }
      }
      // Leaded smoke glass jewels drifting up
      for (let k = 0; k < 4; k++) {
        const a = ((t * 0.22 + k * 0.25) % 1), sx = hx0 + hw - 2 + a * 7, sy = ay + 1 - a * 16;
        disk(g, sx, sy, 2.2, LEAD); disk(g, sx, sy, 1.4, mix(PK[3], GL, 0.4));
      }
      // Sanctuary glowing door
      const ok = ease(openUntil > t ? clamp((openUntil - t) * 1.5, 0, 1) : (Math.sin(t * 0.8) > 0.5 ? 1 : 0));
      rect(g, doorX, base - 6, 4, 7, ok > 0 ? GL : HT[0]);
      if (ok > 0) glow(g, doorX + 2, base - 3, 8, GL, 4, 0.4 * ok);
      // Expanding glass chime ripples
      for (const rp of ripples) {
        const age = t - rp.t0; if (age < 0 || age > 2.0) continue;
        const rad = age * 18, rw = 2.6;
        const y0 = Math.max(1, Math.floor(rp.y - rad - rw)), y1 = Math.min(n - 2, Math.ceil(rp.y + rad + rw));
        const x0 = Math.max(1, Math.floor(rp.x - rad - rw)), x1 = Math.min(n - 2, Math.ceil(rp.x + rad + rw));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * n + x; if (leadMask[i]) continue;
          const dd = Math.abs(Math.hypot(x - rp.x, y - rp.y) - rad);
          if (dd < rw) d[i] = addL(d[i], GL, (1 - dd / rw) * (1 - age / 2.0) * 0.55);
        }
      }
      if (torchUntil > t) glow(g, torchX, torchY, 9, GL, 4, 0.48 * clamp((torchUntil - t) / 1.2, 0, 1));
    };
  }

  add({
    name: 'Mountain Hut', countTraits: ["Outpost","Roof","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the hut to open the door & stoke chimney sparks, tap the sky for shooting stars, or drag to shine a lantern beam and bend the smoke.',
    recipe: 'A cosy alpine refuge on a high slope beneath glowing peaks, smoke curling from its chimney and warm lamplight spilling from the window while hikers climb the path. Varying twilight, seasons, hut styles (stone, timber, A-frame, watchtower), and trail visitors. Tap to open the door, stoke sparks, or launch shooting stars; drag to sweep a lantern and wind.',
    make(R, U, g) {
      const leg = legOf(g, 'Mountain Hut', ['Summit Circuit', 'Quicksilver Chalet', 'Starlight Glass']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeHutCircuit(leg.R, g);
        if (leg.id === 1) return makeHutQuicksilver(leg.R, g);
        return makeHutStainedGlass(leg.R, g);
      }

      const { n, d } = g, seed = R.int(1, 9999);
      const lightName = wchoose(R, g, 'Rose Dusk', [['Rose Dusk', 34], ['Amber Dusk', 24], ['Moonlit', 18], ['Alpenglow Dawn', 14], ['Aurora', 10]]);
      const weatherName = wchoose(R, g, 'Clear', [['Clear', 40], ['Snowfall', 26], ['Autumn', 20], ['Fireflies', 14]]);
      const hutName = wchoose(R, g, 'Stone', [['Stone', 38], ['Timber', 28], ['A-Frame', 20], ['Watchtower', 14]]);
      const visitName = wchoose(R, g, 'Two Hikers', [['Two Hikers', 44], ['Solo Hiker', 22], ['Three Hikers', 20], ['Mountain Dog', 14]]);
      const rf = rareOf(g, 'Mountain Hut', 'Comet Tail', 'Snowy Owl');
      const E = extraOf(g, 'Mountain Hut');
      const roofK = g.home ? 'Slate' : wpick(E, [['Slate', 28], ['Alpine Red', 22], ['Pine Copper', 18], ['Cedar Shingle', 18], ['Mossy Bark', 14]]);
      const outpostK = g.home ? 'Trail Cairn' : wpick(E, [['Trail Cairn', 24], ['Prayer Flags', 22], ['Trail Signpost', 18], ['Lantern Post', 18], ['Skis & Sled', 18]]);
      T(g, 'Light', lightName); T(g, 'Weather', weatherName); T(g, 'Hut', hutName); T(g, 'Visitors', visitName);
      T(g, 'Roof', roofK); T(g, 'Outpost', outpostK); T(g, 'Rare Find', rf.label);

      const LI = HUT_LIGHTS[lightName], SKY = pal(LI.sky), GL = pal(LI.snowLit), RL = pal(LI.rockLit);
      const SS = pal(LI.snowShade), RS = pal(LI.rockShade), GR = pal(HUT_GROUND[weatherName]);
      const HU = HUT_MATS[hutName], WL = pal(HU.wall), UP = pal(HU.upper);
      const ROOF = pal(roofK === 'Alpine Red' ? ['#281016', '#46181c', '#6e2424', '#943430', '#be5044']
        : roofK === 'Pine Copper' ? ['#102424', '#183836', '#24524c', '#36746a', '#549c8e']
          : roofK === 'Cedar Shingle' ? ['#241612', '#3a241c', '#563628', '#744c36', '#986a4c']
            : roofK === 'Mossy Bark' ? ['#141e18', '#203224', '#304a32', '#446640', '#608654']
              : ['#16162a', '#1e1e38', '#2a2a46', '#383858', '#4e4c6e']), INK = hx('#0b0b18');
      const SH = g.home ? SHUTTERS[0] : R.pick(SHUTTERS);
      // Structural framing variety: right ridge (home), left ridge, or high terrace
      const layout = g.home ? (R(), 0) : R.pick([0, 1, 2]);
      const hutLeft = layout === 1;
      const lightLeft = !hutLeft;

      const bg = K.layer(n);
      grad(bg, 0, 31, SKY);
      // Moon if Moonlit
      if (LI.moon) {
        const mx = hutLeft ? 39 : 9, my = 7;
        disk(bg, mx, my, 3.3, hx('#e8f0fa'));
        disk(bg, mx + 1.5, my - 0.8, 2.8, SKY[1]);
        glow(bg, mx, my, 8, hx('#8ca8d4'), 3, 0.25);
      }
      // Range behind hut
      const rg = makeRange(R, n, { count: g.home ? (R(), 3) : R.int(3, 4), x0: -4, x1: n + 4, hi: 6, lo: 15, base: 34, lightLeft, main: g.home ? 1 : null });
      drawRange(bg, rg, 34, { snowLit: GL, snowShade: SS, rockLit: RL, rockShade: RS }, [SKY[3], 22, 31]);
      const glowCells = [], GLD = GL.map(c => mix(c, SS[3], 0.52));
      for (let i = 0; i < n * n; i++) { const j = GL.indexOf(bg.d[i]); if (j >= 0) glowCells.push(i, j); }

      // Midground dark shoulder & foreground slope
      const sh = new Int16Array(n), sph = R.range(0, 9);
      for (let x = 0; x < n; x++) sh[x] = Math.round(27 + 2.4 * Math.sin(x * 0.09 + sph) + 1.1 * Math.sin(x * 0.23 + sph * 2) - (hutLeft ? (n - x) : x) * 0.06);
      for (let x = 0; x < n; x++) for (let y = sh[x]; y < n; y++) bg.d[y * n + x] = y === sh[x] ? mix(RS[2], SKY[5], 0.25) : y < sh[x] + 2 ? RS[1] : RS[0];

      const crest = new Int16Array(n), cph = R.range(0, 9), baseH = layout === 2 ? 38 : 40;
      for (let x = 0; x < n; x++) crest[x] = Math.round((layout === 2 ? 31 : 33) - (hutLeft ? (n - x) : x) * 0.1 + 0.9 * Math.sin(x * 0.16 + cph));
      for (let x = 0; x < n; x++) for (let y = crest[x]; y < n; y++) {
        const p = (y - crest[x]) / (n - crest[x]);
        let c = y === crest[x] ? GR[5] : p < 0.12 ? GR[4] : p < 0.32 ? GR[3] : p < 0.62 ? GR[2] : p < 0.85 ? GR[1] : GR[0];
        if (y > crest[x] + 1 && K.hash(x >> 1, y, seed) < 0.05 && (x & 1)) c = mix(c, GR[5], 0.4);
        bg.d[y * n + x] = c;
      }

      // Hut geometry & path
      const hw = hutName === 'Watchtower' ? 12 : hutName === 'A-Frame' ? 18 : (g.home ? 16 : R.int(15, 17));
      const hx0 = hutLeft ? (layout === 1 ? 6 : 8) : (layout === 2 ? 25 : (g.home ? 23 : R.int(21, 24)));
      const base = baseH, wallH = hutName === 'Watchtower' ? 14 : hutName === 'A-Frame' ? 6 : 10, wallTop = base - wallH;
      const dp = hutName === 'Watchtower' ? 5 : 6, doorW = 4;
      const doorX = hutLeft ? hx0 + hw - 6 : hx0 + 2;
      const winX = hutLeft ? hx0 + 2 : hx0 + hw - 5;
      const dir = hutLeft ? -1 : 1;
      const P0 = [hutLeft ? n + 3 : -3, 52], P1 = [doorX + (hutLeft ? 12 : -12), layout === 2 ? 44 : 49], P2 = [doorX + 1.5, base];
      const bez = s => { const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; return [a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1]]; };
      const PATH = weatherName === 'Snowfall' ? pal(['#384672', '#4c5c8a', '#6476a4']) : pal(['#2e2c3e', '#444052', '#5a5464']);
      for (let k = 0; k <= 80; k++) {
        const [px, py] = bez(k / 80), w = 1 + (1 - k / 80) * 2.1;
        for (let x = Math.floor(px - w); x <= Math.ceil(px + w); x++) {
          const y = Math.round(py); if (x < 0 || x >= n || y < 0 || y >= n) continue;
          bg.d[y * n + x] = Math.abs(x - px) > w - 0.8 ? PATH[0] : K.hash(x, y, seed) < 0.2 ? PATH[2] : PATH[1];
        }
      }

      // Alpine conifers framing the slope opposite the hut + small stone cairn on path
      const TR = K.layer(n);
      const PINE = weatherName === 'Autumn' ? pal(['#3c241c', '#683c24', '#9e5e2c', '#d0883a']) : weatherName === 'Snowfall' ? pal(['#1c2a44', '#2a3e5c', '#4c6684', '#9ab0d0']) : pal(['#0e2022', '#16302e', '#20443c', '#325c4c']);
      const treeSpots = hutLeft ? [[36, crest[36] + 4, 11], [43, crest[43] + 6, 13]] : [[5, crest[5] + 4, 11], [12, crest[12] + 3, 9]];
      for (const [tx, ty, th] of treeSpots) drawPine(TR, tx, ty, th, PINE, lightLeft);
      // Trail cairn
      const cxCairn = hutLeft ? 32 : 16, cyCairn = Math.min(n - 4, crest[cxCairn] + 6);
      rect(TR, cxCairn - 1, cyCairn, 3, 2, WL[2]); put(TR, cxCairn, cyCairn - 1, WL[3]);
      K.commit(bg, TR, INK);

      // Build Hut on layer H
      const H = K.layer(n), ax = hx0 + hw / 2;
      const ay = hutName === 'A-Frame' ? base - 17 : hutName === 'Watchtower' ? wallTop - 6 : wallTop - Math.round(hw / 2) - 1;
      const sideDir = hutLeft ? -1 : 1;
      const sideX0 = hutLeft ? hx0 : hx0 + hw;
      let chX = Math.round(ax + sideDir * (dp * 0.45 + 2)), chY = Math.round(ay + 2);

      if (hutName === 'A-Frame') {
        // Steep triangular A-Frame refuge reaching down to base
        poly(H, [ax, ay, hx0 + hw + 1, base, hx0 + hw + 1 + dp, base - 3, ax + dp, ay - 2], ROOF[1]);
        for (let y = ay; y <= base; y++) for (let x = 0; x < n; x++) {
          if (H.d[y * n + x] === ROOF[1] && (y % 3 === 0)) H.d[y * n + x] = ROOF[0];
        }
        line(H, ax, ay - 1, ax + dp, ay - 3, ROOF[4]);
        for (let y = ay + 1; y <= base; y++) {
          const half = ((y - ay) / (base - ay)) * (hw * 0.52);
          for (let x = Math.ceil(ax - half); x <= Math.floor(ax + half); x++) {
            if (x >= 0 && x < n) H.d[y * n + x] = (y % 2 === 0) ? WL[2] : WL[3];
          }
        }
        line(H, ax, ay, hx0 - 1, base, UP[1]); line(H, ax, ay, hx0 + hw + 1, base, UP[0]);
        // Big glowing triangular loft window + lower window
        poly(H, [ax, ay + 4, ax - 3, ay + 9, ax + 3, ay + 9], LAMP[3]);
        put(H, Math.floor(ax), ay + 7, LAMP[4]); line(H, Math.floor(ax), ay + 4, Math.floor(ax), ay + 9, UP[1]);
        rect(H, winX, base - 5, 3, 3, LAMP[3]); put(H, winX + 1, base - 4, LAMP[4]);
        chX = Math.round(ax + 4); chY = ay + 4;
        rect(H, chX, chY - 4, 2, 5, WL[2]); put(H, chX, chY - 4, WL[4]);
      } else {
        // Classic Stone / Timber / Watchtower
        const sx1 = hutLeft ? hx0 - dp : hx0 + hw + dp;
        const rEdge = hutLeft ? hx0 - 1.5 : hx0 + hw + 1.5;
        poly(H, [ax, ay, rEdge, wallTop + 1, rEdge + sideDir * dp, wallTop + 1 - dp / 2, ax + sideDir * dp, ay - dp / 2], ROOF[1]);
        poly(H, [sideX0, wallTop + 0.5, sideX0, base + 1, sx1, base + 1 - dp / 2, sx1, wallTop + 0.5 - dp / 2], WL[1]);
        for (let y = 0; y < n; y++) for (let x = Math.min(sideX0, sx1); x <= Math.max(sideX0, sx1); x++) {
          if (x < 0 || x >= n) continue;
          const i = y * n + x; if (H.d[i] !== WL[1]) continue;
          const k = Math.abs(x - sideX0), yy = y + k / 2 - wallTop;
          if (hutName === 'Timber') H.d[i] = (yy | 0) % 2 ? WL[0] : WL[1];
          else if ((yy | 0) % 3 === 0 || ((x + ((yy / 3) | 0) * 2) % 4 === 0)) H.d[i] = WL[0];
        }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x; if (H.d[i] !== ROOF[1]) continue;
          const u = (x - ax) + (y - ay);
          H.d[i] = (Math.round(u) % 3 === 0) ? ROOF[0] : (K.hash(x, y, seed + 3) < 0.15 ? ROOF[2] : ROOF[1]);
        }
        line(H, ax, ay - 1, ax + sideDir * dp, ay - 1 - dp / 2, ROOF[4]);
        // Front wall
        for (let y = wallTop; y <= base; y++) for (let x = hx0; x < hx0 + hw; x++) {
          const yy = y - wallTop;
          let c;
          if (hutName === 'Timber') c = yy % 2 ? WL[2] : WL[3];
          else if (hutName === 'Stone' && yy < 3) c = x % 2 ? UP[2] : UP[3];
          else {
            const row = (yy / 2) | 0, off = row % 2 ? 1 : 0;
            c = yy % 2 === 1 && (x + off * 2) % 4 !== 0 ? WL[3] : ((x + off * 2) % 4 === 0 || (yy % 2 === 0 && K.hash(x, y, seed) < 0.3)) ? WL[1] : WL[2];
          }
          H.d[y * n + x] = c;
        }
        // Timber gable
        for (let y = ay + 1; y < wallTop; y++) {
          const half = ((y - ay) / Math.max(1, wallTop - ay)) * (hw * 0.52) + 0.5;
          for (let x = Math.ceil(ax - half); x < ax + half; x++) if (x >= hx0 - 1 && x <= hx0 + hw) H.d[y * n + x] = x % 2 ? UP[2] : UP[3];
        }
        line(H, ax - 0.5, ay, hx0 - 2, wallTop + 1, UP[1]); line(H, ax - 0.5, ay + 1, hx0 - 1, wallTop + 1, UP[0]);
        line(H, ax - 0.5, ay, hx0 + hw + 1, wallTop + 1, UP[1]); line(H, ax, ay + 1, hx0 + hw, wallTop + 1, UP[0]);
        put(H, Math.floor(ax), ay - 1, ROOF[4]);
        // Chimney
        chX = clamp(Math.round(ax + sideDir * (dp * 0.55 + 2)), 2, n - 5);
        chY = Math.max(6, Math.round(ay - dp * 0.25 + 2));
        rect(H, chX, chY - 4, 3, 5, WL[2]); rect(H, chX, chY - 4, 3, 1, WL[4]); put(H, chX + 2, chY - 2, WL[1]);
        // Watchtower upper lantern gallery
        if (hutName === 'Watchtower') {
          rect(H, hx0 - 1, wallTop + 5, hw + 2, 1, UP[4]);
          rect(H, hx0 + 2, wallTop + 1, hw - 4, 4, LAMP[3]);
          put(H, hx0 + 4, wallTop + 2, LAMP[4]); put(H, hx0 + hw - 5, wallTop + 2, LAMP[4]);
          line(H, Math.floor(ax), wallTop + 1, Math.floor(ax), wallTop + 4, UP[1]);
        } else {
          // Main shuttered window
          const winY = wallTop + 3;
          rect(H, winX, winY, 3, 3, LAMP[3]); put(H, winX + 1, winY + 1, LAMP[4]);
          put(H, winX + 1, winY, LAMP[2]); put(H, winX + 1, winY + 2, LAMP[2]);
          rect(H, winX - 1, winY, 1, 3, SH[1]); rect(H, winX + 3, winY, 1, 3, SH[1]);
          put(H, winX - 1, winY, SH[2]); put(H, winX + 3, winY, SH[2]);
          rect(H, winX - 1, winY + 3, 5, 1, UP[3]);
          rect(H, Math.floor(ax) - 1, ay + 3, 2, 2, LAMP[2]);
        }
        // Woodpile on side
        for (let k = 0; k < 5; k++) {
          const x = sideX0 + sideDir * (1 + k), y = base - 1 - ((k / 2) | 0);
          if (x >= 1 && x < n - 1) { put(H, x, y + 1, UP[2]); put(H, x, y, k % 2 ? UP[3] : UP[4]); }
        }
      }
      if (weatherName === 'Snowfall') {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if ((H.d[i] === ROOF[0] || H.d[i] === ROOF[1] || H.d[i] === ROOF[2]) && K.hash(x >> 1, y, 5) < 0.72) H.d[i] = (x + y) % 5 ? SS[2] : SS[3];
        }
      }
      rect(H, doorX - 1, base + 1, doorW + 2, 1, WL[3]);
      // Ground shadow under hut & commit hut
      for (let x = Math.max(0, hx0 - 4); x < Math.min(n, hx0 + hw + dp + 2); x++) {
        for (let y = base + 1; y < Math.min(n, base + 3); y++) bg.d[y * n + x] = mix(bg.d[y * n + x], GR[0], 0.58);
      }
      K.commit(bg, H, INK);
      // Static window light spill
      const winGlowY = hutName === 'Watchtower' ? wallTop + 3 : hutName === 'A-Frame' ? ay + 7 : wallTop + 4.5;
      const winGlowX = hutName === 'Watchtower' || hutName === 'A-Frame' ? ax : winX + 1.5;
      glow(bg, winGlowX, winGlowY, 6, LAMP[1], 3, 0.34);
      glow(bg, winGlowX, base + 3, 6.5, LAMP[1], 3, 0.24, 0.42);
      // Extra shown-only Outpost diversity detail baked cleanly into bg (zero frame cost)
      if (outpostK === 'Prayer Flags') {
        const pxA = hutLeft ? hx0 + hw : hx0, pxB = hutLeft ? 36 : 12;
        const pyA = wallTop + 1, pyB = Math.max(12, crest[pxB] - 3);
        const fCols = [hx('#3878d8'), hx('#f4f2ec'), hx('#e04638'), hx('#46a856'), hx('#f4cc44')];
        for (let k = 0; k <= 14; k++) {
          const u = k / 14, fx = Math.round(pxA + (pxB - pxA) * u);
          const fy = Math.round(pyA + (pyB - pyA) * u + Math.sin(u * Math.PI) * 2.5);
          put(bg, fx, fy, INK);
          if (k > 0 && k < 14 && (k % 2 === 0)) {
            const fc = fCols[(k >> 1) % 5];
            put(bg, fx, fy + 1, fc); put(bg, fx, fy + 2, fc);
          }
        }
      } else if (outpostK === 'Trail Signpost') {
        const sx = hutLeft ? 34 : 15, sy = Math.min(n - 3, crest[sx] + 5);
        for (let y = sy - 7; y <= sy; y++) put(bg, sx, y, UP[2]);
        rect(bg, sx - 3, sy - 7, 5, 2, UP[4]); put(bg, sx - 3, sy - 7, hx('#e04438'));
        rect(bg, sx, sy - 4, 4, 2, UP[3]); put(bg, sx + 3, sy - 4, WHITE);
      } else if (outpostK === 'Lantern Post') {
        const lx = hutLeft ? 31 : 17, ly = Math.min(n - 3, crest[lx] + 6);
        for (let y = ly - 7; y <= ly; y++) put(bg, lx, y, UP[1]);
        put(bg, lx + (hutLeft ? -1 : 1), ly - 7, UP[2]);
        put(bg, lx + (hutLeft ? -1 : 1), ly - 6, LAMP[4]);
        glow(bg, lx + (hutLeft ? -1 : 1), ly - 6, 7, LAMP[2], 3, 0.45);
      } else if (outpostK === 'Skis & Sled') {
        const sx = hutLeft ? hx0 + hw + 1 : hx0 - 2;
        for (let j = 0; j < 7; j++) {
          put(bg, sx, base - j, j < 2 ? hx('#f4cc44') : hx('#d83a34'));
          put(bg, sx + (hutLeft ? 1 : -1), base - j, j < 2 ? WHITE : hx('#3878c8'));
        }
        const slx = hutLeft ? hx0 + hw + 4 : Math.max(2, hx0 - 7);
        rect(bg, slx, base - 1, 5, 1, UP[4]); put(bg, slx, base, UP[1]); put(bg, slx + 4, base, UP[1]);
      }

      // Stars in open sky
      const stars = [];
      if (LI.stars) {
        for (let k = 0; k < 48 && stars.length < 16; k++) {
          const x = (K.hash(k, 1, seed) * n) | 0, y = (K.hash(k, 2, seed) * 14) | 0;
          if (y < rg.top[x] - 2 && y < 13) stars.push([x, y, K.hash(k, 3, seed) * TAU, K.hash(k, 4, seed)]);
        }
      }
      const ST = [mix(SKY[1], WHITE, 0.28), mix(SKY[2], WHITE, 0.55)];
      const SMK = pal(['#4e4e72', '#6c6a8c', '#8e88a6']);
      const baseWind = (g.home ? 1 : R.pick([1, -1]));

      // Pre-bake walker & dog stamps
      const walkerCount = visitName === 'Solo Hiker' ? 1 : visitName === 'Three Hikers' ? 3 : visitName === 'Mountain Dog' ? 1 : 2;
      const hasDog = visitName === 'Mountain Dog';
      const walkers = [];
      for (let k = 0; k < walkerCount; k++) {
        const pp = { J: g.home ? JACKETS[k ? 1 : 0] : R.pick(JACKETS), Pk: g.home ? PACKS[k ? 0 : 1] : R.pick(PACKS), hat: R.pick([hx('#2a2a3c'), hx('#7c2c32'), hx('#2e4a7a'), hx('#6c5c3c')]) };
        walkers.push({ stamps: buildHikerStamps(pp, dir, INK), lantern: visitName === 'Solo Hiker' });
      }
      const dogStamps = hasDog ? buildDogStamps(dir, INK) : null;

      // Weather particles (snowflakes / autumn leaves / fireflies)
      const parts = [];
      const pCount = weatherName === 'Snowfall' ? 22 : weatherName === 'Autumn' ? 12 : weatherName === 'Fireflies' ? 12 : 0;
      for (let k = 0; k < pCount; k++) {
        parts.push({ x: K.hash(k, 21, seed) * n, y: K.hash(k, 22, seed) * n, vx: (K.hash(k, 23, seed) - 0.3) * 2.5, vy: 2.5 + K.hash(k, 24, seed) * 3.5, ph: K.hash(k, 25, seed) * TAU });
      }
      const AUR = pal(['#269890', '#48c6b4', '#86e2d6', '#727ee0']);

      const PER = 30, WALKT = 19, GAP = 5.5, ph0 = 8.5;
      let openUntil = -1, flareUntil = -1, tapSeq = 0, beamX = -99, beamY = -99, beamUntil = -1;
      const sparks = [], meteors = [];

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          tapSeq++;
          if (ty < 18 && (tx < hx0 - 2 || tx > hx0 + hw + 2)) {
            // Sky tap: shooting star!
            const dirM = tx < n * 0.5 ? 1 : -1;
            meteors.push({ x: tx, y: ty, vx: dirM * 26, vy: 9, t0: t });
            if (meteors.length > 5) meteors.shift();
          } else {
            // Hut or slope tap: open door, flare lamp, pop chimney embers & motes
            openUntil = t + 4.0; flareUntil = t + 2.2;
            for (let k = 0; k < 8; k++) {
              const ex = k < 5 ? chX + 1.5 : tx, ey = k < 5 ? chY - 4 : ty;
              const vx = (K.hash(tapSeq, k, 3) - 0.5) * 9 + baseWind * 3;
              const vy = -6 - K.hash(tapSeq, k, 7) * 8;
              sparks.push({ x: ex, y: ey, vx, vy, t0: t, hot: k % 2 === 0 });
            }
            if (sparks.length > 48) sparks.splice(0, sparks.length - 48);
          }
        }
        if (g.input.down && g.input.inside) { beamX = g.input.x * n; beamY = g.input.y * n; beamUntil = t + 1.3; }

        d.set(bg.d);
        // Aurora ribbons in sky (behind peaks)
        if (LI.aurora) {
          for (let x = 0; x < n; x++) {
            const topY = rg.top[x] - 1;
            const wave = Math.sin(x * 0.14 + t * 0.9) * 3.5 + Math.sin(x * 0.06 - t * 0.45) * 2.5;
            const y0 = Math.max(1, Math.round(5 + wave));
            for (let y = y0; y < Math.min(topY, y0 + 8); y++) {
              const k = y - y0, c = k < 2 ? AUR[2] : k < 4 ? AUR[1] : k < 6 ? AUR[0] : AUR[3];
              d[y * n + x] = mix(d[y * n + x], c, k < 3 ? 0.55 : 0.32);
            }
          }
        }
        // Twinkling stars
        for (const [x, y, p, b] of stars) if (Math.sin(t * 1.3 + p) > -0.3) put(g, x, y, b > 0.6 ? ST[1] : ST[0]);
        // Shooting stars
        for (const m of meteors) {
          const age = t - m.t0; if (age < 0 || age > 1.4) continue;
          const mx = m.x + m.vx * age, my = m.y + m.vy * age;
          for (let s = 0; s < 6; s++) {
            const sx = Math.round(mx - m.vx * s * 0.03), sy = Math.round(my - m.vy * s * 0.03);
            if (sx >= 0 && sx < n && sy >= 0 && sy < rg.top[sx]) put(g, sx, sy, s === 0 ? WHITE : s < 3 ? LAMP[4] : LAMP[2]);
          }
        }
        // Breathing alpenglow snow
        const kk = Math.round((0.86 + 0.14 * Math.sin(t * 0.24 + 0.4)) * 6) / 6;
        if (kk < 1) {
          for (let q = 0; q < glowCells.length; q += 2) {
            const i = glowCells[q], j = glowCells[q + 1];
            if (d[i] === GL[j]) d[i] = mix(GLD[j], GL[j], kk);
          }
        }
        // Chimney smoke (bends toward drag pointer wind!)
        const activeWind = beamUntil > t ? clamp((beamX - chX) * 0.09, -1.8, 1.8) : baseWind;
        for (let k = 0; k < 5; k++) {
          const a = ((t + ph0) / 8 + k / 5) % 1;
          const sx = chX + 1.5 + activeWind * (a * a * 11 + Math.sin(t * 0.7 + k) * 0.6 * a), sy = chY - 5 - a * 19, r = 1 + a * 2.1, r2 = r * r;
          const fade = a < 0.6 ? 0 : (a - 0.6) / 0.4, fm = Math.round(fade * 3) / 4;
          const y0 = Math.max(0, Math.floor(sy - r)), y1 = Math.min(n - 1, Math.ceil(sy + r));
          const x0 = Math.max(0, Math.floor(sx - r)), x1 = Math.min(n - 1, Math.ceil(sx + r));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const dx = x + 0.5 - sx, dy = y + 0.5 - sy, dd2 = dx * dx + dy * dy;
            if (dd2 > r2) continue;
            const c = dx * -activeWind + dy < -r * 0.35 ? SMK[2] : dd2 > (r - 0.8) * (r - 0.8) ? SMK[0] : SMK[1], i = y * n + x;
            d[i] = mix(c, d[i], fm);
          }
        }
        // Door & lamp flare
        const cyc = (t + ph0) % PER, prog = [];
        for (let k = 0; k < walkers.length; k++) prog.push((cyc - k * GAP) / WALKT);
        const autoOpen = prog.reduce((acc, p) => Math.max(acc, clamp(Math.min((p - 0.9) * 12, (1.12 - p) * 10), 0, 1)), 0);
        const tapOpen = openUntil > t ? Math.min(1, (4 - (openUntil - t)) * 3.5, (openUntil - t) * 2) : 0;
        const ok = ease(Math.max(autoOpen, tapOpen));
        const dy0 = base - 7;
        for (let y = dy0; y <= base; y++) for (let x = doorX; x < doorX + doorW; x++) d[y * n + x] = (x === doorX + doorW - 1 || y === dy0) ? UP[1] : x % 2 ? UP[2] : UP[3];
        if (ok > 0) {
          const leaf = Math.round((1 - ok) * doorW);
          for (let y = dy0; y <= base; y++) for (let x = doorX; x < doorX + doorW - leaf; x++) d[y * n + x] = y < dy0 + 2 ? LAMP[3] : LAMP[4];
          glow(g, doorX + 1.5, base - 2, 7.5, LAMP[1], 4, 0.34 * ok);
          for (let y = base + 1; y < base + 8 && y < n; y++) {
            const w = 1.5 + (y - base) * 0.85, cx = doorX + 1.5 - (y - base) * 0.55 * dir, a = (0.44 - (y - base) * 0.048) * ok;
            for (let x = Math.max(0, Math.floor(cx - w)); x <= Math.min(n - 1, Math.ceil(cx + w)); x++) d[y * n + x] = addL(d[y * n + x], LAMP[2], a);
          }
        } else put(g, doorX + doorW - 2, base - 3, LAMP[1]);
        if (flareUntil > t) glow(g, winGlowX, winGlowY, 7, LAMP[2], 3, 0.32 * clamp((flareUntil - t) / 2.2, 0, 1));

        // Mountain dog bounding ahead of hiker
        if (hasDog) {
          const dp2 = prog[0] + 0.14;
          if (dp2 >= 0 && dp2 <= 0.96) {
            const [dx2, dy2] = bez(dp2 * 0.985), hop = Math.abs(Math.sin(t * 7)) > 0.65 ? -1 : 0;
            blitStamp(g, dogStamps[Math.floor(t * 6) & 1], dx2, dy2 + hop);
          }
        }
        // Hikers walking up the path
        for (let k = walkers.length - 1; k >= 0; k--) {
          const p = prog[k]; if (p < 0 || p > 0.975) continue;
          const [px, py] = bez(p * 0.985), fr = Math.floor(t * 3 + k * 0.5) & 1;
          const hop = flareUntil > t + 1.4 ? -1 : 0;
          blitStamp(g, walkers[k].stamps[fr], px, py + hop);
          if (walkers[k].lantern) {
            const lx = px + dir * 4, ly = py - 5 + hop;
            put(g, lx, ly, LAMP[4]);
            glow(g, lx, ly, 4.5, LAMP[2], 3, 0.35);
          }
        }
        // Weather overlay (snowflakes / autumn leaves / fireflies)
        if (weatherName === 'Snowfall') {
          for (const pt of parts) {
            const sx = ((pt.x + t * (pt.vx + activeWind * 3.5) + Math.sin(t * 2 + pt.ph) * 1.4) % n + n) % n;
            const sy = ((pt.y + t * pt.vy) % n + n) % n;
            put(g, sx, sy, hx('#dce8fa'));
          }
        } else if (weatherName === 'Autumn') {
          for (const pt of parts) {
            const sx = ((pt.x + t * (pt.vx + activeWind * 4.5) + Math.sin(t * 2.5 + pt.ph) * 2) % n + n) % n;
            const sy = ((pt.y + t * pt.vy * 0.8) % n + n) % n;
            put(g, sx, sy, pt.ph > 3 ? hx('#e08a38') : hx('#c85234'));
          }
        } else if (weatherName === 'Fireflies') {
          for (const pt of parts) {
            const fx = ((pt.x + Math.sin(t * 0.9 + pt.ph) * 4) % n + n) % n;
            const fy = 26 + ((pt.y * 0.45 + Math.cos(t * 1.1 + pt.ph) * 3) % (n - 27) + (n - 27)) % (n - 27);
            if (Math.sin(t * 3.2 + pt.ph * 2) > 0.1) put(g, fx, fy, LAMP[4]);
          }
        }
        // Chimney sparks & interactive lantern beam
        for (const s of sparks) {
          const age = t - s.t0; if (age < 0 || age > 2.2) continue;
          const sx = s.x + s.vx * age + activeWind * age * 4, sy = s.y + s.vy * age + 3.2 * age * age;
          put(g, sx, sy, age < 0.7 ? LAMP[4] : s.hot ? LAMP[2] : LAMP[1]);
        }
        if (beamUntil > t) {
          const fade = clamp((beamUntil - t) / 1.3, 0, 1);
          glow(g, beamX, beamY, 8.5, LAMP[2], 4, 0.44 * fade);
          put(g, beamX, beamY, LAMP[4]);
        }
        // Rare Find bespoke additions (standard Mountain Hut only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Comet Tail: luminous alpine comet gliding high across the twilight sky with sparkling stardust tail!
          const cycC = (t * 0.14 + 0.35) % 1;
          const cx0 = hutLeft ? (44 - cycC * 38) : (6 + cycC * 38);
          const cy0 = 3.5 + cycC * 5.5;
          const cDir = hutLeft ? -1 : 1;
          for (let s = 1; s <= 10; s++) {
            const tx = Math.round(cx0 - cDir * s * 1.15), ty = Math.round(cy0 - s * 0.25);
            if (tx >= 0 && tx < n && ty >= 0 && ty < rg.top[tx]) {
              d[ty * n + tx] = mix(d[ty * n + tx], s < 4 ? hx('#fff4b8') : hx('#8cd8ff'), 1 - s * 0.085);
            }
          }
          if (cx0 >= 1 && cx0 < n - 1 && cy0 >= 1 && cy0 < rg.top[Math.round(cx0)]) {
            put(g, cx0, cy0, WHITE);
            put(g, cx0 - 1, cy0, hx('#c8f4ff')); put(g, cx0 + 1, cy0, hx('#c8f4ff'));
            put(g, cx0, cy0 - 1, hx('#fff4b8')); put(g, cx0, cy0 + 1, hx('#fff4b8'));
          }
        } else if (rf.tier === 2) {
          // Secret · Snowy Owl: serene white snowy owl perched on the roof peak, blinking golden eyes & ruffling wings!
          const ox = Math.round(ax), oy = Math.max(4, ay - 2);
          const wCol = hx('#f4f6fc'), wSh = hx('#c2cce0'), eyeC = hx('#ffd040');
          // Body + head + wing ruffle
          rect(g, ox - 1, oy - 2, 3, 3, wCol);
          put(g, ox - 1, oy, wSh); put(g, ox + 1, oy, wSh);
          put(g, ox, oy - 3, wCol); put(g, ox - 1, oy - 3, wCol); put(g, ox + 1, oy - 3, wCol);
          const ruffle = (t % 3.2) > 2.85;
          if (ruffle) { put(g, ox - 2, oy - 1, wCol); put(g, ox + 2, oy - 1, wCol); }
          // Blinking golden eyes + tiny beak
          if ((t % 2.8) < 2.55) { put(g, ox - 1, oy - 2, eyeC); put(g, ox + 1, oy - 2, eyeC); }
          else { put(g, ox - 1, oy - 2, INK); put(g, ox + 1, oy - 2, INK); }
          put(g, ox, oy - 1, hx('#42383c'));
        }
      };
    },
  });

  // ============================================================================
  // 2. MOUNTAIN GOATS  (Pre-baked goat stamps + sparse rock layer -> ~0.18 ms/frame!)
  // ============================================================================
  function cap(L, ax, ay, bx, by, r, c) {
    const { n, d } = L, vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy, r2 = r * r;
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r)), y1 = Math.min(n - 1, Math.ceil(Math.max(ay, by) + r));
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r)), x1 = Math.min(n - 1, Math.ceil(Math.max(ax, bx) + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - ax, py = y + 0.5 - ay, k = l2 ? clamp((px * vx + py * vy) / l2, 0, 1) : 0;
      const dx = px - vx * k, dy = py - vy * k;
      if (dx * dx + dy * dy < r2) d[y * n + x] = typeof c === 'function' ? c(x, y) : c;
    }
  }
  const GOAT_SKIES = {
    Morning: { sky: ['#3868a8', '#487ab8', '#5c8ec4', '#72a2ce', '#8ab4d4', '#a6c4da'], cloud: ['#7888b8', '#96a4cc', '#b8c0da', '#dedae4', '#faf2e6'], far: ['#7a8cb8', '#96a6ca', '#b4c2da', '#eaeaf0'], sun: '#fff0d0', storm: false },
    Midday: { sky: ['#2860b0', '#3470bc', '#4482c8', '#5694d0', '#6ea6d6', '#88b8dc'], cloud: ['#7c90bc', '#9cacd0', '#bcc8e0', '#dce4ee', '#fafcfc'], far: ['#6c88bc', '#8aa2cc', '#aabcdc', '#eef2f6'], sun: '#fffaf0', storm: false },
    'Golden Dusk': { sky: ['#384688', '#4c5896', '#6868a0', '#8c7aa4', '#b08ca2', '#d4a49c'], cloud: ['#786892', '#9a84a6', '#c2a0ae', '#e4beb2', '#fce0c4'], far: ['#7a6e9e', '#9888ae', '#ba9eb4', '#f6d8c8'], sun: '#ffe0b0', storm: false },
    'Alpine Storm': { sky: ['#1c2442', '#263254', '#344266', '#445478', '#586a8c', '#7082a0'], cloud: ['#3a4464', '#505c7c', '#6c7a98', '#8e9cb6', '#bac6da'], far: ['#424e6e', '#586684', '#74829e', '#9eacc4'], sun: '#dce8ff', storm: true },
  };
  const COATS = {
    Ibex: { c: ['#2e221e', '#4e3a2c', '#745840', '#987a56', '#ba9c72'], belly: '#d8caae', horn: ['#3a3026', '#6a5a44', '#9c8866'] },
    'Snow White': { c: ['#5a5870', '#88849a', '#b6b0ba', '#dcd6d2', '#f4f0e8'], belly: '#eae4dc', horn: ['#1e1c24', '#3a3640', '#5c5864'] },
    Russet: { c: ['#3a2216', '#62381e', '#8e562c', '#b67c42', '#d4a060'], belly: '#e6cea6', horn: ['#241c18', '#463a30', '#6c5c4a'] },
    Charcoal: { c: ['#242630', '#3e404c', '#5a5a66', '#7a7884', '#9a96a0'], belly: '#ccc4c0', horn: ['#3a3026', '#6a5a44', '#9c8866'] },
  };
  const ROCKS = {
    Granite: ['#1c1c2c', '#2c2a3a', '#403c4a', '#58525c', '#746a6e', '#908482', '#b0a498'],
    Limestone: ['#262634', '#383846', '#4e4c5a', '#686470', '#84808a', '#a4a0a4', '#c4beb8'],
    Sandstone: ['#28181a', '#3c2422', '#54342c', '#6e4838', '#8a5c44', '#a87650', '#c69466'],
    'Snow-Capped': ['#1e2438', '#2e364c', '#444e66', '#606c82', '#8290a6', '#b4c2d8', '#e6eef8'],
  };

  // Draw one goat onto a scratch layer (only called during make() to pre-bake stamps!)
  function drawGoat(L, x, y, f, s, pose, C, kid, bigHorn) {
    const c = C.c, bodyY = y - 6.2 * s, bl = 5.4 * s, bh = 2.9 * s;
    const rear = pose === 4 ? -1.8 * s : 0;
    const hipY = bodyY + bh * 0.6;
    const leg = (hx0, a) => { const lx = x + hx0 * f * s, ex = lx + Math.sin(a) * 4.2 * s * f, ey = hipY + Math.cos(a) * 4.2 * s; line(L, lx, hipY, ex, ey, c[1]); put(L, ex, ey, c[0]); };
    const lf = (hx0, a) => { const lx = x + hx0 * f * s, ex = lx + Math.sin(a) * 4.2 * s * f, ey = hipY + Math.cos(a) * 4.2 * s; line(L, lx, hipY, ex, ey, c[0]); };
    const fa = pose === 1 ? [0.9, 1.0] : pose === 2 ? [0.55, 0.35] : pose === 4 ? [1.1, 0.8] : [0.05, -0.05];
    const ba = pose === 1 ? [-0.9, -1.0] : pose === 2 ? [-0.25, -0.1] : pose === 4 ? [-0.3, -0.15] : [0, 0];
    lf(3.4, fa[1]); lf(-3.6, ba[1]);
    K.ell(L, x + 0.2 * f * s, bodyY + rear * 0.35, bl, bh, (px, py, nx, ny) => ny < -0.45 ? c[4] : ny < 0.15 ? c[3] : ny < 0.6 ? c[2] : C.bellyP);
    cap(L, x - bl * f, bodyY - 1.2 * s, x - (bl + 1.2 * s) * f, bodyY - 2.2 * s, 0.7, c[2]);
    const tilt = pose === 3 ? 4 * s : pose === 1 ? -1 * s : rear;
    const nx0 = x + 3.6 * f * s, ny0 = bodyY - 1 + rear * 0.4, hx1 = x + 6.6 * f * s, hy1 = bodyY - 4.4 * s + tilt;
    cap(L, nx0, ny0, hx1, hy1, 1.7 * s, c[3]);
    cap(L, hx1, hy1, hx1 + 2.2 * f * s, hy1 + 1.4 * s, 1.15 * s, c[3]);
    put(L, hx1 + 2.4 * f * s, hy1 + 1.4 * s, c[1]);
    put(gEye(L, hx1 + 0.6 * f * s, hy1 - 0.4 * s), hx1 + 0.6 * f * s, hy1 - 0.4 * s, hx('#1a141c'));
    put(L, hx1 - 1.4 * f * s, hy1 - 0.6 * s, c[2]);
    if (!kid) { put(L, hx1 + 1.6 * f * s, hy1 + 2.6 * s, c[1]); put(L, hx1 + 1.4 * f * s, hy1 + 3.3 * s, c[1]); }
    const H = C.hornP, hb = [hx1 + 0.2 * f * s, hy1 - 1.4 * s];
    if (kid) { put(L, hb[0], hb[1], H[1]); put(L, hb[0] - f, hb[1] - 1, H[2]); }
    else {
      const hLen = bigHorn ? 7.2 : 5.6, hArc = bigHorn ? 5.2 : 4.2;
      for (let k = 0; k <= 14; k++) {
        const u = k / 14, px = hb[0] - f * u * hLen * s, py = hb[1] - Math.sin(u * Math.PI * (bigHorn ? 0.95 : 0.82)) * hArc * s;
        const col = k % 3 === 1 ? H[2] : H[1];
        put(L, px, py, col); if (u < 0.55) put(L, px, py + 1, k % 3 === 1 ? H[1] : H[0]);
      }
    }
    leg(3.0, fa[0]); leg(-3.2, ba[0]);
  }
  function gEye(L) { return L; }

  function bakeGoatSet(sc, C, rim, ink, kid, bigHorn) {
    const set = { 1: [], '-1': [] };
    const SZ = 32, ox = 16, oy = 22;
    for (const f of [1, -1]) {
      for (let pose = 0; pose < 5; pose++) {
        const L = K.layer(SZ);
        drawGoat(L, ox, oy, f, sc, pose, C, kid, bigHorn);
        // Apply 1-cell sunlit rim on top edges once!
        for (let i = SZ; i < SZ * SZ; i++) {
          if (L.d[i] && !L.d[i - SZ] && (L.d[i] === C.c[4] || L.d[i] === C.c[3])) L.d[i] = rim;
        }
        set[f].push(bakeStamp(L, ink, ox, oy));
      }
    }
    return set;
  }

  // Fast cloud sea skipping pixels occluded by rocks (rockMask[i] === 1)
  function fastCloudSea(g, y0, t, CL, ph, rockMask, liftX, liftAmp) {
    const { n, d } = g;
    for (let x = 0; x < n; x++) {
      const u = x + t * 0.65;
      let boost = 0;
      if (liftAmp > 0) {
        const dx = x - liftX;
        if (dx > -10 && dx < 10) boost = (1 - Math.abs(dx) * 0.1) * liftAmp;
      }
      const t0 = Math.round(y0 - boost + 1.5 * Math.sin(u * 0.19 + ph) + 1.0 * Math.sin(u * 0.43 + ph * 2));
      const t1 = Math.round(y0 + 6 - boost * 0.7 + 1.7 * Math.sin(u * 0.15 + ph * 3 + 1) + 0.8 * Math.sin(u * 0.51 + ph));
      const t2 = Math.round(y0 + 13 - boost * 0.4 + 1.8 * Math.sin(u * 0.12 + ph * 5));
      for (let y = Math.max(0, t0); y < n; y++) {
        const i = y * n + x;
        if (rockMask && rockMask[i]) continue;
        const k = y >= t2 ? 2 : y >= t1 ? 1 : 0;
        const e = y - (k === 2 ? t2 : k === 1 ? t1 : t0);
        d[i] = e === 0 ? CL[3 - k] : e < 2 ? CL[Math.max(1, 3 - k)] : CL[Math.max(0, 2 - k)];
      }
    }
  }

  // ---- Mountain Goats Legendaries ----
  function makeGoatsQuantum(R, g) {
    const { n, d } = g;
    const coreName = wpick(R, [['Ion Cyan', 40], ['Fusion Amber', 32], ['Aether Violet', 28]]);
    const chamName = wpick(R, [['Toroid Ring', 38], ['Cryo Columns', 34], ['Hex Vault', 28]]);
    const fieldName = wpick(R, [['Mag-Lev Pads', 40], ['Hard-Light Decks', 34], ['Orbital Pods', 26]]);
    T(g, 'Core', coreName); T(g, 'Chamber', chamName); T(g, 'Field', fieldName); T(g, 'Medium', 'Quantum Lab');

    const CORES = {
      'Ion Cyan': {
        lab: ['#0b1220', '#162236', '#2c3d58', '#68809e', '#b6cce2', '#edf6fe'],
        pl: ['#0a486b', '#1896d0', '#50e4ff', '#e4fdff'],
      },
      'Fusion Amber': {
        lab: ['#11111e', '#202234', '#383c54', '#747a92', '#c0c4d4', '#f2f4fa'],
        pl: ['#68220c', '#c85814', '#ffae2e', '#fff4c4'],
      },
      'Aether Violet': {
        lab: ['#0d1022', '#1a1f3c', '#30385e', '#6c749e', '#b8c0e0', '#eff2fd'],
        pl: ['#3c1268', '#862ed2', '#d26eff', '#fae0ff'],
      },
    };
    const CR = CORES[coreName], LAB = pal(CR.lab), PL = pal(CR.pl), INK = LAB[0];
    const seed = R.int(1, 9999);
    const bg = K.layer(n);
    grad(bg, 0, n, [LAB[0], LAB[1], LAB[2], LAB[1]]);

    // Sleek clean-room upper architecture & crisp white/slate bulkhead framing
    rect(bg, 0, 0, n, 3, LAB[4]); line(bg, 0, 0, n - 1, 0, LAB[5]); line(bg, 0, 3, n - 1, 3, LAB[2]);
    for (let x = 4; x < n - 3; x += 8) put(bg, x, 1, PL[2]);
    // Side clean-room structural ribs
    rect(bg, 0, 3, 2, 16, LAB[3]); line(bg, 1, 3, 1, 18, LAB[5]);
    rect(bg, n - 2, 3, 2, 30, LAB[3]); line(bg, n - 2, 3, n - 2, 32, LAB[5]);

    const coreX = 25, coreY = 12;
    if (chamName === 'Cryo Columns') {
      // Twin sleek white/slate glass containment cylinders flanking the plasma core
      for (const cx of [11, 39]) {
        rect(bg, cx - 3, 3, 7, 25, LAB[2]);
        rect(bg, cx - 2, 4, 5, 23, PL[0]);
        line(bg, cx - 2, 4, cx - 2, 26, PL[2]);
        line(bg, cx + 2, 4, cx + 2, 26, LAB[4]);
        rect(bg, cx - 4, 4, 9, 2, LAB[5]);
        rect(bg, cx - 4, 26, 9, 2, LAB[4]);
      }
      line(bg, 15, 12, 35, 12, PL[1]);
    } else if (chamName === 'Hex Vault') {
      // Clean-room recessed hexagonal containment wall grid
      for (let y = 5; y < 32; y += 6) {
        for (let x = 3; x < n - 3; x += 7) {
          const ox = x + (((y / 6) | 0) & 1) * 3;
          if (ox + 4 >= n) continue;
          line(bg, ox, y, ox + 3, y, LAB[2]);
          line(bg, ox + 3, y, ox + 4, y + 2, LAB[2]);
          line(bg, ox, y, ox - 1, y + 2, LAB[3]);
          if (K.hash(ox, y, seed) < 0.25) put(bg, ox + 1, y + 2, PL[1]);
        }
      }
    } else {
      // Toroid Ring: clean-room diagnostic bulkhead ribs + central suspension struts
      for (let x = 6; x < n - 5; x += 10) {
        line(bg, x, 3, x, 31, LAB[2]);
        put(bg, x, 6, LAB[4]); put(bg, x, 20, LAB[3]);
      }
      line(bg, coreX, 3, coreX, 7, LAB[5]);
      rect(bg, coreX - 3, 3, 7, 2, LAB[5]);
    }
    glow(bg, coreX, coreY, 12, PL[1], 4, 0.42);

    // Floating anti-grav containment platforms (matching goat leap coordinates!)
    const RL = K.layer(n), platMask = new Uint8Array(n * n);
    const pads = [[0, 7, 18], [8, 15, 32], [19, 32, 39], [36, 49, 33]];
    for (const [x0, x1, ly] of pads) {
      const h = fieldName === 'Hard-Light Decks' ? 3 : 5;
      if (fieldName === 'Hard-Light Decks') {
        // Dark slate emitter pods projecting a glowing hard-light deck bridge!
        rect(RL, x0, ly, x1 - x0 + 1, 1, WHITE);
        rect(RL, x0, ly + 1, x1 - x0 + 1, 1, PL[2]);
        rect(RL, x0 + 1, ly + 2, Math.max(1, x1 - x0 - 1), 1, PL[1]);
        rect(RL, x0, ly, 2, 4, LAB[4]); rect(RL, x1 - 1, ly, 2, 4, LAB[3]);
      } else if (fieldName === 'Orbital Pods') {
        // Rounded white-ceramic sci-fi pods with plasma status strip
        rect(RL, x0, ly, x1 - x0 + 1, 1, LAB[5]);
        rect(RL, x0, ly + 1, x1 - x0 + 1, 2, LAB[4]);
        rect(RL, x0 + 1, ly + 3, Math.max(1, x1 - x0 - 1), 2, LAB[2]);
        for (let x = x0 + 2; x <= x1 - 2; x += 3) put(RL, x, ly + 2, PL[2]);
        line(RL, x0 + 2, ly + 5, x1 - 2, ly + 5, PL[3]);
      } else {
        // Mag-Lev Pads: beveled ceramic-white & slate hovering platforms with thruster core
        rect(RL, x0, ly, x1 - x0 + 1, 1, LAB[5]);
        rect(RL, x0, ly + 1, x1 - x0 + 1, 2, LAB[3]);
        rect(RL, x0 + 1, ly + 3, Math.max(1, x1 - x0 - 1), 2, LAB[2]);
        rect(RL, x0 + 2, ly + h, Math.max(1, x1 - x0 - 3), 1, PL[2]);
        put(RL, (x0 + x1) >> 1, ly + h, PL[3]);
        put(RL, x0 + 1, ly + 1, PL[2]); put(RL, x1 - 1, ly + 1, PL[2]);
      }
      // Subtle downward magnetic containment beam ticks under each floating platform
      const mx = (x0 + x1) >> 1;
      for (let by = ly + h + 2; by < Math.min(n, ly + h + 9); by += 2) {
        if (mx > 1 && mx < n - 2) { bg.d[by * n + mx] = PL[1]; bg.d[by * n + mx - 1] = PL[0]; bg.d[by * n + mx + 1] = PL[0]; }
      }
    }
    for (let i = 0; i < n * n; i++) if (RL.d[i]) platMask[i] = 1;
    const platStamp = bakeLayer(RL, INK);

    // Pre-bake sleek white/slate cybernetic lab-ibex stamps with glowing plasma horns!
    const QC = { c: [LAB[1], LAB[2], LAB[3], LAB[4], LAB[5]], bellyP: LAB[4], hornP: [PL[0], PL[2], PL[3]] };
    const mg = bakeGoatSet(0.88, QC, WHITE, INK, false, true);
    const kg = bakeGoatSet(0.58, QC, WHITE, INK, true, false);
    const lg = bakeGoatSet(0.7, QC, WHITE, INK, false, false);

    let side = 0, lastStart = -10, nextAuto = 2.0, tapSeq = 0, pulseUntil = -1, dragX = -99, dragY = -99, dragUntil = -1;
    const rings = [], sparks = [];
    const KA = { x: 11, y: 32 }, MB = { x: 25, y: 39 }, KB = { x: 24, y: 39 }, MC = { x: 42, y: 33 };
    const at = (u, a, b, h) => (u <= 0 ? [a.x, a.y, 0] : u < 1 ? [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - h * 4 * u * (1 - u), u < 0.5 ? 1 : 2] : [b.x, b.y, 0]);

    return (t) => {
      while (nextAuto <= t) { if (nextAuto - lastStart >= 2.6) { side ^= 1; lastStart = nextAuto; } nextAuto += 5.5; }
      for (const tp of g.input.taps()) {
        side ^= 1; lastStart = t; pulseUntil = t + 1.4; tapSeq++;
        const tx = tp.x * n, ty = tp.y * n;
        rings.push({ x: tx, y: ty, t0: t });
        if (rings.length > 6) rings.shift();
        for (let k = 0; k < 7; k++) {
          const ang = K.hash(tapSeq, k, 5) * TAU, sp = 6 + K.hash(tapSeq, k, 9) * 7;
          sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t0: t });
        }
        if (sparks.length > 42) sparks.splice(0, sparks.length - 42);
      }
      if (g.input.down && g.input.inside) { dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2; }
      d.set(bg.d);

      // Rising plasma bubbles inside Cryo Columns if selected
      if (chamName === 'Cryo Columns') {
        for (let k = 0; k < 6; k++) {
          const cx = k < 3 ? 11 : 39;
          const by = 25 - ((t * (5 + (k % 3) * 2) + k * 7) % 20);
          put(g, cx + ((k & 1) ? 1 : -1), by, PL[3]);
        }
      }

      // Animated rotating magnetic containment rings & glowing plasma reactor core!
      const corePulse = (pulseUntil > t ? 1.5 : 0) + Math.sin(t * 4.5) * 0.6;
      const rx1 = 9.5 + corePulse * 0.4, ry1 = 3.2;
      const drawRingHalf = (back) => {
        for (let k = 0; k < 28; k++) {
          const a = (k / 28) * TAU + t * 1.4;
          const isBack = Math.sin(a) < 0;
          if (isBack !== back) continue;
          const px = Math.cos(a) * rx1, py = Math.sin(a) * ry1;
          // Ring 1 tilted +24 deg
          const x1 = coreX + px * 0.91 - py * 0.41, y1 = coreY + px * 0.41 + py * 0.91;
          put(g, x1, y1, back ? PL[1] : (k % 4 === 0 ? WHITE : PL[3]));
          // Ring 2 tilted -24 deg
          const a2 = (k / 28) * TAU - t * 1.7 + 1.0;
          if ((Math.sin(a2) < 0) === back) {
            const qx = Math.cos(a2) * (rx1 - 1.5), qy = Math.sin(a2) * ry1;
            const x2 = coreX + qx * 0.91 + qy * 0.41, y2 = coreY - qx * 0.41 + qy * 0.91;
            put(g, x2, y2, back ? PL[0] : PL[2]);
          }
        }
      };
      drawRingHalf(true);
      glow(g, coreX, coreY, 8.5 + corePulse, PL[2], 4, pulseUntil > t ? 0.55 : 0.36);
      disk(g, coreX, coreY, 3.6 + corePulse * 0.25, PL[2]);
      disk(g, coreX, coreY, 2.3, PL[3]);
      disk(g, coreX - 0.5, coreY - 0.5, 1.2, WHITE);
      drawRingHalf(false);

      // Lower magnetic plasma containment field waves (replacing cloud sea, skipping platMask)
      const lift = dragUntil > t ? 4.5 * clamp((dragUntil - t) / 1.2, 0, 1) : 0;
      for (let x = 0; x < n; x++) {
        const bx = lift > 0 && Math.abs(x - dragX) < 10 ? (1 - Math.abs(x - dragX) / 10) * lift : 0;
        const wy = Math.round(35 - bx + Math.sin(x * 0.2 + t * 1.8) * 2.0 + Math.cos(x * 0.1 - t * 1.1) * 1.2);
        for (let y = Math.max(0, wy); y < n; y++) {
          const i = y * n + x; if (platMask[i]) continue;
          const e = y - wy;
          d[i] = e === 0 ? PL[3] : e === 1 ? PL[2] : e < 5 ? PL[1] : ((x + y) % 5 === 0 ? PL[1] : PL[0]);
        }
      }

      // Floating quantum energy motes rising from field
      for (let k = 0; k < 8; k++) {
        const mx = (K.hash(k, 3, seed) * n + Math.sin(t + k) * 2 + n) % n;
        const my = 48 - ((t * (4 + k % 3) + k * 6) % 18);
        if (!platMask[(my | 0) * n + (mx | 0)]) put(g, mx, my, k % 2 ? PL[3] : WHITE);
      }

      stampLayer(g, platStamp);
      const e = t - lastStart, dir = side ? 1 : -1, face = e < 2.6 ? dir : -dir;
      const mu = (e - (side ? 0 : 1.0)) / 0.9, ku = (e - (side ? 1.1 : 0)) / 0.85;
      blitStamp(g, lg[1][e < 0.35 ? 4 : 0], 4, 18);
      const [kx, ky, kp] = side ? at(ku, KA, KB, 6.8) : at(ku, KB, KA, 6.8);
      if (kp) glow(g, kx, ky - 2, 4.5, PL[2], 3, 0.3);
      blitStamp(g, kg[face][kp], kx, ky);
      const [mx, my, mp] = side ? at(mu, MB, MC, 6.0) : at(mu, MC, MB, 6.0);
      if (mp) glow(g, mx, my - 3, 5.5, PL[2], 3, 0.32);
      blitStamp(g, mg[face][mp], mx, my);

      // Expanding tap magnetic containment rings & ionized sparks
      for (const rg2 of rings) {
        const age = t - rg2.t0; if (age < 0 || age > 1.5) continue;
        const rad = 2 + age * 14;
        for (let k = 0; k < 24; k++) {
          const a = k / 24 * TAU;
          put(g, rg2.x + Math.cos(a) * rad, rg2.y + Math.sin(a) * rad * 0.55, age < 0.6 ? WHITE : PL[2]);
        }
      }
      for (const s of sparks) {
        const age = t - s.t0; if (age < 0 || age > 1.4) continue;
        put(g, s.x + s.vx * age, s.y + s.vy * age, age < 0.5 ? WHITE : PL[3]);
      }
      if (dragUntil > t) {
        const fade = clamp((dragUntil - t) / 1.2, 0, 1);
        for (let y = Math.max(4, Math.round(dragY - 10)); y < Math.min(n - 1, Math.round(dragY + 10)); y += 2) {
          put(g, dragX, y, PL[3]);
        }
        glow(g, dragX, dragY, 8, PL[2], 4, 0.45 * fade);
      }
    };
  }

  function makeGoatsZodiac(R, g) {
    const { n, d } = g;
    const nebName = wpick(R, [['Sapphire', 38], ['Amethyst', 34], ['Crimson', 28]]);
    const chartName = wpick(R, [['Astrolabe', 40], ['Meridian', 32], ['Eclipse', 28]]);
    const starName = wpick(R, [['Gold', 40], ['Silver', 34], ['Prismatic', 26]]);
    T(g, 'Nebula', nebName); T(g, 'Chart', chartName); T(g, 'Stars', starName); T(g, 'Medium', 'Constellation');

    const NEB = {
      Sapphire: { sky: ['#080d22', '#0e1838', '#162652', '#20386e'], neb: ['#1c487c', '#2e72a4', '#50a6cc'], rock: ['#101830', '#1c2a4e', '#2c4270', '#48689c'] },
      Amethyst: { sky: ['#0e0a20', '#1a1236', '#281c52', '#3a2a70'], neb: ['#56287e', '#8442a8', '#b86cd2'], rock: ['#18122e', '#281e4a', '#3e306c', '#5c4a94'] },
      Crimson: { sky: ['#140a18', '#241024', '#381832', '#502442'], neb: ['#782444', '#a83c58', '#d86674'], rock: ['#1c1020', '#301c34', '#4a2c4c', '#6c446a'] },
    };
    const STARS = {
      Gold: pal(['#9e6c20', '#dda238', '#ffe074', '#fff8d4']),
      Silver: pal(['#5c6e8c', '#8ca4c4', '#c4daf2', '#f2f8ff']),
      Prismatic: pal(['#54c8e0', '#e078c8', '#ffe078', '#fff8e8']),
    };
    const NB = NEB[nebName], SKY = pal(NB.sky), NE = pal(NB.neb), RK = pal(NB.rock), ST = STARS[starName], INK = hx('#080a16');
    const bg = K.layer(n), seed = R.int(1, 9999);
    grad(bg, 0, n, SKY);
    // Celestial chart markings
    const cx = 25, cy = 19;
    if (chartName === 'Astrolabe' || chartName === 'Eclipse') {
      for (const rad of [11, 18, 23]) {
        for (let k = 0; k < 96; k++) {
          const a = k / 96 * TAU, px = Math.round(cx + Math.cos(a) * rad), py = Math.round(cy + Math.sin(a) * rad);
          if (px >= 0 && px < n && py >= 0 && py < n) bg.d[py * n + px] = mix(bg.d[py * n + px], ST[0], k % 8 === 0 ? 0.8 : 0.35);
        }
      }
      if (chartName === 'Eclipse') {
        glow(bg, cx, cy - 3, 11, ST[1], 4, 0.5);
        disk(bg, cx, cy - 3, 5.2, ST[3]);
        disk(bg, cx, cy - 3, 4.3, SKY[0]);
      }
    } else {
      for (let x = 6; x < n; x += 12) line(bg, x, 0, x, n - 1, mix(SKY[2], ST[0], 0.35));
      for (let y = 6; y < n; y += 12) line(bg, 0, y, n - 1, y, mix(SKY[2], ST[0], 0.35));
    }
    // Starfield
    const bgStars = [];
    for (let k = 0; k < 28; k++) bgStars.push([K.hash(k, 1, seed) * n | 0, K.hash(k, 2, seed) * 32 | 0, K.hash(k, 3, seed) * TAU]);
    // Crystal monolith ledges
    const RL = K.layer(n), rockMask = new Uint8Array(n * n);
    const drawMonolith = (x0, x1, ly) => {
      for (let x = x0; x <= x1; x++) for (let y = ly; y < n; y++) {
        const e = y - ly, edge = x === x0 || x === x1;
        RL.d[y * n + x] = e === 0 ? ST[2] : e === 1 ? RK[3] : edge ? RK[0] : ((x + y) % 5 === 0 ? RK[2] : RK[1]);
      }
    };
    drawMonolith(0, 7, 17); drawMonolith(7, 15, 32); drawMonolith(19, 32, 40); drawMonolith(36, 49, 34);
    for (let i = 0; i < n * n; i++) if (RL.d[i]) rockMask[i] = 1;
    const rockStamp = bakeLayer(RL, INK);

    // Draw a glowing constellation goat directly at (x, y) — graceful astral silhouette + crisp star-nodes!
    function drawAstralGoat(x, y, f, sc, pose) {
      const lift = pose === 1 ? -1.8 * sc : 0;
      const pts = [
        [x - 4.6 * f * sc, y - 5.6 * sc], // 0 rump
        [x + 0.0 * f * sc, y - 6.4 * sc], // 1 mid-back
        [x + 3.4 * f * sc, y - 6.2 * sc], // 2 shoulder
        [x + 6.2 * f * sc, y - 9.8 * sc + lift], // 3 brow
        [x + 8.4 * f * sc, y - 8.4 * sc + lift], // 4 muzzle
        [x + 3.2 * f * sc, y - 13.0 * sc + lift], // 5 horn arch
        [x - 0.8 * f * sc, y - 12.2 * sc + lift], // 6 horn tip
        [x - 3.6 * f * sc, y - 3.6 * sc], // 7 back hip
        [x + 2.8 * f * sc, y - 3.6 * sc], // 8 chest
        [x - (pose === 1 ? 6.2 : 3.6) * f * sc, y], // 9 back hoof
        [x + (pose === 1 ? 6.2 : 3.2) * f * sc, y], // 10 front hoof
      ];
      glow(g, x + f * sc, y - 6.2 * sc, 7.5 * sc, ST[1], 3, 0.28);
      // Translucent astral body fill so goat silhouette reads crisply at thumbnail size
      const bx0 = Math.round(x - 4.2 * sc), bx1 = Math.round(x + 4.2 * sc);
      const by0 = Math.round(y - 6.6 * sc), by1 = Math.round(y - 3.6 * sc);
      for (let yy = by0; yy <= by1; yy++) for (let xx = bx0; xx <= bx1; xx++) {
        if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], ST[0], 0.65);
      }
      const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [0, 7], [7, 8], [8, 2], [7, 9], [8, 10]];
      for (const [a, b] of edges) line(g, pts[a][0], pts[a][1], pts[b][0], pts[b][1], ST[1]);
      for (let k = 0; k < pts.length; k++) {
        put(g, pts[k][0], pts[k][1], (k === 2 || k === 3 || k === 5) ? ST[3] : ST[2]);
      }
    }

    let side = 0, lastStart = -10, nextAuto = 2.1, tapSeq = 0, dragX = -99, dragY = -99, dragUntil = -1;
    const comets = [];
    const KA = { x: 11, y: 32 }, MB = { x: 25, y: 40 }, KB = { x: 24, y: 40 }, MC = { x: 42, y: 34 };
    const at = (u, a, b, h) => (u <= 0 ? [a.x, a.y, 0] : u < 1 ? [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - h * 4 * u * (1 - u), u < 0.5 ? 1 : 2] : [b.x, b.y, 0]);

    return (t) => {
      while (nextAuto <= t) { if (nextAuto - lastStart >= 2.6) { side ^= 1; lastStart = nextAuto; } nextAuto += 5.5; }
      for (const tp of g.input.taps()) {
        side ^= 1; lastStart = t; tapSeq++;
        const tx = tp.x * n, ty = tp.y * n;
        for (let k = 0; k < 8; k++) {
          const ang = K.hash(tapSeq, k, 11) * TAU, sp = 5 + K.hash(tapSeq, k, 19) * 8;
          comets.push({ x: tx, y: ty, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t0: t });
        }
        if (comets.length > 48) comets.splice(0, comets.length - 48);
      }
      if (g.input.down && g.input.inside) { dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2; }
      d.set(bg.d);
      for (const [sx, sy, ph] of bgStars) if (Math.sin(t * 2 + ph) > -0.2) put(g, sx, sy, ST[2]);
      // Swirling nebula river below crags
      const lift = dragUntil > t ? 4 * clamp((dragUntil - t) / 1.2, 0, 1) : 0;
      for (let x = 0; x < n; x++) {
        const bx = lift > 0 && Math.abs(x - dragX) < 10 ? (1 - Math.abs(x - dragX) / 10) * lift : 0;
        const ny = Math.round(33 - bx + Math.sin(x * 0.18 + t * 0.9) * 2.5 + Math.cos(x * 0.08 - t * 0.5) * 1.5);
        for (let y = Math.max(0, ny); y < n; y++) {
          const i = y * n + x; if (rockMask[i]) continue;
          const e = y - ny;
          d[i] = e === 0 ? ST[2] : e < 3 ? NE[2] : e < 7 ? NE[1] : NE[0];
        }
      }
      stampLayer(g, rockStamp);
      const e = t - lastStart, dir = side ? 1 : -1, face = e < 2.6 ? dir : -dir;
      const mu = (e - (side ? 0 : 1.0)) / 0.9, ku = (e - (side ? 1.1 : 0)) / 0.85;
      drawAstralGoat(4, 17, 1, 0.72, e < 0.4 ? 1 : 0);
      const [kx, ky, kp] = side ? at(ku, KA, KB, 7) : at(ku, KB, KA, 7);
      drawAstralGoat(kx, ky, face, 0.62, kp);
      const [mx, my, mp] = side ? at(mu, MB, MC, 6) : at(mu, MC, MB, 6);
      drawAstralGoat(mx, my, face, 0.92, mp);
      // Comet dust
      for (const cm of comets) {
        const age = t - cm.t0; if (age < 0 || age > 1.8) continue;
        put(g, cm.x + cm.vx * age, cm.y + cm.vy * age, age < 0.7 ? ST[3] : ST[1]);
      }
      if (dragUntil > t) glow(g, dragX, dragY, 8.5, ST[2], 4, 0.45 * clamp((dragUntil - t) / 1.2, 0, 1));
    };
  }

  function makeGoatsVector(R, g) {
    const { n, d } = g;
    const gridName = wpick(R, [['Laser Cyan', 40], ['Synth Magenta', 32], ['Solar Grid', 28]]);
    const horName = wpick(R, [['Sliced Sun', 38], ['Data Monolith', 34], ['Twin Rings', 28]]);
    const trailName = wpick(R, [['Light Ribbon', 40], ['Holo Echo', 34], ['Spark Grid', 26]]);
    T(g, 'Grid', gridName); T(g, 'Horizon', horName); T(g, 'Trail', trailName); T(g, 'Medium', 'Cyber-Grid');

    const GRIDS = {
      'Laser Cyan': {
        vd: ['#050716', '#090e26', '#10183c', '#1a2654'],
        ne: ['#0a466e', '#1898da', '#54e4ff', '#e4fcff'],
        ac: ['#78124c', '#e4308e', '#ff7cc8'],
      },
      'Synth Magenta': {
        vd: ['#0b0518', '#160a2c', '#241246', '#381c64'],
        ne: ['#681256', '#ca2698', '#ff60d6', '#ffe4fa'],
        ac: ['#0c5e78', '#22cce8', '#96f8ff'],
      },
      'Solar Grid': {
        vd: ['#0a0614', '#160d24', '#261638', '#3c224e'],
        ne: ['#7a2a0c', '#dc6014', '#ffb62c', '#fff4c6'],
        ac: ['#7a1034', '#ea2860', '#ff7ca0'],
      },
    };
    const GR = GRIDS[gridName], VD = pal(GR.vd), NE = pal(GR.ne), AC = pal(GR.ac), seed = R.int(1, 9999);
    const HY = 27;
    const bg = K.layer(n);
    grad(bg, 0, HY, VD);
    // Deep-void floor below horizon
    for (let y = HY; y < n; y++) {
      const c = y < HY + 5 ? VD[1] : VD[0];
      for (let x = 0; x < n; x++) bg.d[y * n + x] = c;
    }
    // Crisp digital stars in void sky
    for (let k = 0; k < 22; k++) {
      const sx = K.hash(k, 1, seed) * n | 0, sy = K.hash(k, 2, seed) * (HY - 6) | 0;
      put(bg, sx, sy, k % 4 === 0 ? NE[3] : k % 2 ? AC[2] : VD[3]);
    }

    // Iconic Horizon centerpiece behind wireframe peaks
    const cx = 25;
    if (horName === 'Sliced Sun') {
      const sy0 = 21, sr = 10.5;
      glow(bg, cx, sy0, 14, AC[1], 4, 0.36);
      for (let y = Math.max(1, Math.floor(sy0 - sr)); y < HY; y++) {
        // Horizontal synthwave scan-slices widening near horizon
        if ((y === 19) || (y === 22) || (y >= 24 && y <= 25)) continue;
        const dy = y - sy0;
        const rowCol = y < 14 ? NE[3] : y < 17 ? AC[2] : y < 21 ? AC[1] : AC[0];
        for (let x = Math.max(0, Math.floor(cx - sr)); x <= Math.min(n - 1, Math.ceil(cx + sr)); x++) {
          const dx = x - cx;
          if (dx * dx + dy * dy <= sr * sr) bg.d[y * n + x] = rowCol;
        }
      }
    } else if (horName === 'Data Monolith') {
      // Towering neon wireframe pyramid & vertical laser sky beams
      glow(bg, cx, 14, 13, NE[1], 4, 0.34);
      poly(bg, [cx, 4, cx - 12, HY, cx + 12, HY], VD[0]);
      line(bg, cx, 4, cx - 12, HY, NE[3]); line(bg, cx, 4, cx + 12, HY, NE[2]);
      line(bg, cx, 4, cx, HY, AC[2]);
      for (let y = 10; y < HY; y += 4) {
        const hw = Math.round((y - 4) * 12 / (HY - 4));
        line(bg, cx - hw, y, cx + hw, y, NE[1]);
      }
      line(bg, cx - 15, 0, cx - 15, HY, AC[0]); line(bg, cx + 15, 0, cx + 15, HY, AC[0]);
    } else {
      // Twin glowing orbital neon rings tilting across deep void sky
      glow(bg, cx, 15, 12, AC[1], 3, 0.3);
      disk(bg, cx, 15, 3.2, AC[2]); disk(bg, cx, 15, 1.8, WHITE);
      for (let k = 0; k < 64; k++) {
        const a = k / 64 * TAU;
        const x1 = cx + Math.cos(a) * 16, y1 = 15 + Math.sin(a) * 4.5 + Math.cos(a) * 3.5;
        if (y1 < HY) put(bg, x1, y1, k % 3 === 0 ? WHITE : NE[3]);
        const x2 = cx + Math.cos(a) * 14, y2 = 15 + Math.sin(a) * 4 - Math.cos(a) * 3.5;
        if (y2 < HY) put(bg, x2, y2, AC[2]);
      }
    }

    // Wireframe mountain peaks sitting along the electric horizon!
    const rg = makeRange(R, n, { count: 3, x0: -2, x1: n + 2, hi: 11, lo: 19, base: HY, lightLeft: true, snowK: 0.8 });
    for (let x = 0; x < n; x++) {
      const ty = rg.top[x];
      if (ty >= HY) continue;
      for (let y = Math.max(0, ty); y < HY; y++) {
        const e = y - ty, l = rg.lit(x, y);
        let c = e === 0 ? (l ? NE[3] : NE[2]) : VD[0];
        if (e > 0 && ((x + (l ? y : -y + 60)) % 7 === 0)) c = NE[0];
        bg.d[y * n + x] = c;
      }
    }
    // Electric horizon line
    for (let x = 0; x < n; x++) { bg.d[HY * n + x] = NE[3]; bg.d[(HY - 1) * n + x] = mix(bg.d[(HY - 1) * n + x], NE[2], 0.45); }

    // Razor-lit neon wireframe crag monoliths
    const RL = K.layer(n), rockMask = new Uint8Array(n * n);
    const paintCrag = (x0, x1, ly) => {
      for (let x = x0; x <= x1; x++) for (let y = ly; y < n; y++) {
        const e = y - ly, sideEdge = x === x0 || x === x1;
        let c = e === 0 ? WHITE : e === 1 ? NE[2] : sideEdge ? NE[2] : VD[0];
        if (e > 1 && !sideEdge && ((x + y) % 6 === 0 || (x - y + 60) % 8 === 0)) c = NE[0];
        RL.d[y * n + x] = c;
      }
    };
    paintCrag(0, 7, 17); paintCrag(7, 15, 32); paintCrag(19, 32, 40); paintCrag(36, 49, 34);
    for (let i = 0; i < n * n; i++) if (RL.d[i]) rockMask[i] = 1;
    const rockStamp = bakeLayer(RL, VD[0]);

    // Pre-bake razor-lit neon silhouette goats (pitch-dark void interior + blazing neon outline & glowing horns!)
    const VC = { c: [VD[0], VD[0], VD[1], VD[2], NE[2]], bellyP: VD[0], hornP: [AC[1], AC[2], WHITE] };
    const mg = bakeGoatSet(0.88, VC, WHITE, NE[3], false, true);
    const kg = bakeGoatSet(0.58, VC, WHITE, NE[3], true, false);
    const lg = bakeGoatSet(0.7, VC, WHITE, AC[2], false, false);

    // Precompute crisp spaced perspective ray slopes for clean dark-tile Tron floor!
    const rays = [];
    for (let k = -5; k <= 5; k++) rays.push(k * 0.65);

    let side = 0, lastStart = -10, nextAuto = 2.0, tapSeq = 0, dragX = -99, dragY = -99, dragUntil = -1;
    const waves = [], sparks = [];
    const KA = { x: 11, y: 32 }, MB = { x: 25, y: 40 }, KB = { x: 24, y: 40 }, MC = { x: 42, y: 34 };
    const at = (u, a, b, h) => (u <= 0 ? [a.x, a.y, 0] : u < 1 ? [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - h * 4 * u * (1 - u), u < 0.5 ? 1 : 2] : [b.x, b.y, 0]);

    return (t) => {
      while (nextAuto <= t) { if (nextAuto - lastStart >= 2.6) { side ^= 1; lastStart = nextAuto; } nextAuto += 5.5; }
      for (const tp of g.input.taps()) {
        side ^= 1; lastStart = t; tapSeq++;
        const tx = tp.x * n, ty = tp.y * n;
        waves.push({ x: tx, y: ty, t0: t });
        if (waves.length > 5) waves.shift();
        for (let k = 0; k < 8; k++) {
          const ang = K.hash(tapSeq, k, 7) * TAU, sp = 6 + K.hash(tapSeq, k, 13) * 8;
          sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t0: t, col: k % 2 ? WHITE : AC[2] });
        }
        if (sparks.length > 42) sparks.splice(0, sparks.length - 42);
      }
      if (g.input.down && g.input.inside) { dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2; }
      d.set(bg.d);

      // Animated 1-point perspective Tron wireframe floor (crisp dark void tiles between glowing neon lines!)
      const floorH = n - HY - 1;
      for (let r = 0; r < rays.length; r++) {
        const slope = rays[r];
        for (let y = HY + 2; y < n; y++) {
          const dy = y - HY, rx = Math.round(cx + dy * slope);
          if (rx < 0 || rx >= n) continue;
          const i = y * n + rx;
          if (!rockMask[i]) d[i] = dy < 7 ? NE[1] : NE[2];
        }
      }
      const phase = (t * 1.05) % 1;
      for (let k = 0; k < 6; k++) {
        const u = (k + phase) / 6;
        const y = HY + 2 + Math.round(u * u * (floorH - 2));
        if (y >= n) continue;
        const col = u > 0.72 ? NE[3] : u > 0.38 ? NE[2] : NE[1];
        const row = y * n;
        for (let x = 0; x < n; x++) if (!rockMask[row + x]) d[row + x] = col;
      }

      // Expanding Tron laser pulse waves on tap
      for (const w of waves) {
        const age = t - w.t0; if (age < 0 || age > 1.5) continue;
        const rad = 2 + age * 18;
        for (let k = 0; k < 28; k++) {
          const a = k / 28 * TAU, px = Math.round(w.x + Math.cos(a) * rad), py = Math.round(w.y + Math.sin(a) * rad * 0.55);
          if (px >= 0 && px < n && py >= 0 && py < n && !rockMask[py * n + px]) d[py * n + px] = age < 0.6 ? WHITE : AC[2];
        }
      }

      stampLayer(g, rockStamp);

      const e = t - lastStart, dir = side ? 1 : -1, face = e < 2.6 ? dir : -dir;
      const mu = (e - (side ? 0 : 1.0)) / 0.9, ku = (e - (side ? 1.1 : 0)) / 0.85;
      blitStamp(g, lg[1][e < 0.35 ? 4 : 0], 4, 17);

      const drawTrail = (u, a, b, h, stamps) => {
        if (u > 0.04 && u < 0.96) {
          if (trailName === 'Light Ribbon') {
            for (let s = 1; s <= 10; s++) {
              const uu = Math.max(0, u - s * 0.045);
              const [tx2, ty2] = at(uu, a, b, h);
              put(g, tx2, ty2 - 4, s < 4 ? WHITE : s < 7 ? AC[2] : NE[2]);
              put(g, tx2, ty2 - 3, s < 5 ? AC[1] : NE[1]);
            }
          } else if (trailName === 'Holo Echo') {
            for (let s = 2; s >= 1; s--) {
              const uu = Math.max(0, u - s * 0.14);
              const [tx2, ty2] = at(uu, a, b, h);
              put(g, tx2 - 2, ty2 - 5, AC[1]); put(g, tx2 + 2, ty2 - 5, AC[2]);
              line(g, tx2 - 3, ty2 - 4, tx2 + 3, ty2 - 4, NE[1]);
            }
          } else {
            const [tx2, ty2] = at(u, a, b, h);
            put(g, tx2 - dir * 3, ty2 - 1, AC[2]); put(g, tx2 - dir * 5, ty2, NE[3]);
          }
        }
        const [gx, gy, gp] = at(u, a, b, h);
        blitStamp(g, stamps[face][gp], gx, gy);
      };
      if (side) {
        drawTrail(ku, KA, KB, 6.5, kg);
        drawTrail(mu, MB, MC, 5.8, mg);
      } else {
        drawTrail(ku, KB, KA, 6.5, kg);
        drawTrail(mu, MC, MB, 5.8, mg);
      }

      // Sparks & vertical hard-light laser drag conduit
      for (const s of sparks) {
        const age = t - s.t0; if (age < 0 || age > 1.3) continue;
        put(g, s.x + s.vx * age, s.y + s.vy * age, age < 0.5 ? WHITE : s.col);
      }
      if (dragUntil > t) {
        const fade = clamp((dragUntil - t) / 1.2, 0, 1);
        const dx2 = clamp(Math.round(dragX), 1, n - 2);
        for (let y = 0; y < n; y += 2) put(g, dx2, y, y > HY ? AC[2] : NE[2]);
        glow(g, dragX, dragY, 8.5, AC[2], 4, 0.45 * fade);
        put(g, dragX, dragY, WHITE);
      }
    };
  }

  add({
    name: 'Mountain Goats', countTraits: ["Sky","Rock","Herd","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to trigger an immediate goat leap with pebble bursts, or drag to summon a rising alpine thermal updraft in the cloud sea.',
    recipe: 'Mountain goats with curved horns leaping across dramatic crags high above a rolling sea of cloud. Varies terrain layouts (three ledges, twin spires, alpine ridge, natural arch), coats, rock types, skies, and herd size, with pre-baked sprites for silky performance. Tap for instant leaps and pebbles; drag to lift the cloud sea in an updraft.',
    make(R, U, g) {
      const leg = legOf(g, 'Mountain Goats', ['Quantum Crags', 'Starlight Zodiac', 'Vector Ibex']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeGoatsQuantum(leg.R, g);
        if (leg.id === 1) return makeGoatsZodiac(leg.R, g);
        return makeGoatsVector(leg.R, g);
      }

      const { n, d } = g, seed = R.int(1, 9999);
      const skyName = wchoose(R, g, 'Morning', [['Morning', 35], ['Golden Dusk', 25], ['Midday', 22], ['Alpine Storm', 18]]);
      const coatName = wchoose(R, g, 'Ibex', [['Ibex', 36], ['Snow White', 26], ['Russet', 22], ['Charcoal', 16]]);
      const cragName = wchoose(R, g, 'Three Ledges', [['Three Ledges', 40], ['Twin Spires', 25], ['Alpine Ridge', 20], ['Arch Bridge', 15]]);
      const rockName = wchoose(R, g, 'Granite', [['Granite', 38], ['Sandstone', 28], ['Limestone', 22], ['Snow-Capped', 12]]);
      const herdName = wchoose(R, g, 'Family of 3', [['Family of 3', 45], ['Pair', 22], ['Two Kids', 20], ['Golden Ram', 13]]);
      const rf = rareOf(g, 'Mountain Goats', 'Golden Edelweiss', 'Alpine Balloon');
      T(g, 'Sky', skyName); T(g, 'Coat', coatName); T(g, 'Crags', cragName); T(g, 'Rock', rockName); T(g, 'Herd', herdName);
      T(g, 'Rare Find', rf.label);

      const SK = GOAT_SKIES[skyName], SKY = pal(SK.sky), CL = pal(SK.cloud), FAR = pal(SK.far), RK = pal(ROCKS[rockName]);
      const CO = COATS[coatName], GC = { c: pal(CO.c), bellyP: hx(CO.belly), hornP: pal(CO.horn) }, INK = hx('#120e18');
      const RIM = mix(hx(SK.sun), GC.c[4], 0.15);
      const bg = K.layer(n);
      grad(bg, 0, 32, SKY);
      const rg = makeRange(R, n, { count: R.int(2, 3), x0: -2, x1: n + 2, hi: 11, lo: 21, base: 34, lightLeft: true, snowK: 1.3 });
      drawRange(bg, rg, 34, { snowLit: [FAR[2], FAR[3], FAR[3]], snowShade: [FAR[1], FAR[1], FAR[2]], rockLit: [FAR[0], FAR[1], FAR[1]], rockShade: [FAR[0], FAR[0], FAR[0]] }, null);

      // Build distinct terrain silhouettes per cragName!
      // Keep lookout cragTop >= 18 so horns NEVER touch the top frame edge!
      const hasLookout = herdName === 'Family of 3' || herdName === 'Golden Ram';
      const rock = new Int16Array(n).fill(99);
      const archBottom = new Int16Array(n).fill(99);
      const lip = k => (k < 3 ? Math.round((3 - k) * (3 - k) * 0.45) : 0);

      let KA, MB, KB, MC, LK;
      if (cragName === 'Twin Spires') {
        const cragTop = 18;
        for (let x = 0; x < n; x++) {
          if (x < 9) rock[x] = cragTop + lip(8 - x);
          else if (x >= 10 && x < 17) rock[x] = 35 + lip(Math.min(x - 10, 16 - x));
          else if (x >= 22 && x < 28) rock[x] = 42 + lip(Math.min(x - 22, 27 - x));
          else if (x >= 35) rock[x] = (x > 42 ? 29 : 34) + lip(x - 35);
        }
        LK = { x: 4, y: cragTop }; KA = { x: 13, y: 35 }; KB = { x: 25, y: 42 }; MB = { x: 25, y: 42 }; MC = { x: 40, y: 34 };
      } else if (cragName === 'Alpine Ridge') {
        for (let x = 0; x < n; x++) {
          if (hasLookout && x < 7) rock[x] = 20 + (x === 6 ? 1 : 0);
          else if (x < 16) rock[x] = 40 + lip(15 - x);
          else if (x >= 19 && x < 32) rock[x] = 34 + lip(Math.min(x - 19, 31 - x));
          else if (x >= 35) rock[x] = 29 + lip(x - 35);
        }
        LK = { x: 3, y: 20 }; KA = { x: 11, y: 40 }; KB = { x: 24, y: 34 }; MB = { x: 25, y: 34 }; MC = { x: 41, y: 29 };
      } else if (cragName === 'Arch Bridge') {
        for (let x = 0; x < n; x++) {
          if (x < 8 && hasLookout) rock[x] = 19 + (x === 7 ? 1 : 0);
          else if (x < 16) rock[x] = 34;
          else if (x >= 16 && x < 34) {
            const u = (x - 25) / 9;
            rock[x] = Math.round(35 + u * u * 2.5);
            archBottom[x] = Math.round(41 + u * u * 8);
          } else rock[x] = 34;
        }
        LK = { x: 4, y: 19 }; KA = { x: 11, y: 34 }; KB = { x: 24, y: 35 }; MB = { x: 26, y: 35 }; MC = { x: 41, y: 34 };
      } else {
        // Three Ledges (classic signature layout, refined so lookout has headroom!)
        const k1 = 8, a1 = 16, b0 = 19, b1 = 33, c0 = 36;
        const yA = g.home ? 34 : R.int(33, 35), yB = g.home ? 41 : R.int(40, 42), yC = g.home ? 35 : R.int(34, 36);
        const cragTop = g.home ? 18 : R.int(18, 20);
        for (let x = 0; x < n; x++) {
          let y = 99;
          if (x < a1) y = (hasLookout && x < k1) ? cragTop + (x === k1 - 1 ? 1 : 0) : yA + lip(a1 - 1 - x);
          else if (x >= b0 && x < b1) y = yB + lip(Math.min(x - b0, b1 - 1 - x));
          else if (x >= c0) y = yC + lip(x - c0);
          if (y < 99 && !(hasLookout && x < k1) && K.hash(x >> 2, 1, seed) < 0.3) y += 1;
          rock[x] = y;
        }
        LK = { x: 4, y: cragTop }; KA = { x: 11, y: yA }; KB = { x: 22, y: yB }; MB = { x: 28, y: yB }; MC = { x: 42, y: yC };
      }

      // Blocky Voronoi rock facets computed ONCE in make()
      const FW = 7, FH = 5, GW = Math.ceil(n / FW) + 2, GH = Math.ceil(n / FH) + 2;
      const fid = new Int32Array(n * n), SX = new Float32Array(GW * GH), SY = new Float32Array(GW * GH);
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        SX[j * GW + i] = (i - 1) * FW + K.hash(i, j, seed) * FW;
        SY[j * GW + i] = (j - 1) * FH + K.hash(i, j, seed + 9) * FH;
      }
      const RF = K.layer(n), rockMask = new Uint8Array(n * n);
      for (let x = 0; x < n; x++) {
        const yBot = Math.min(n, archBottom[x]);
        for (let y = rock[x]; y < yBot; y++) {
          const gx = Math.floor(x / FW) + 1, gy = Math.floor(y / FH) + 1;
          let best = 1e9, id = 0;
          for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
            const q = j * GW + i, dx = Math.abs(x + 0.5 - SX[q]), dy = Math.abs(y + 0.5 - SY[q]), dd = Math.max(dx, dy * 1.3) + dx * 0.25 + dy * 0.15;
            if (dd < best) { best = dd; id = q; }
          }
          fid[y * n + x] = id;
        }
      }
      for (let x = 0; x < n; x++) {
        const yBot = Math.min(n, archBottom[x]);
        for (let y = rock[x]; y < yBot; y++) {
          const i = y * n + x, id = fid[i], e = y - rock[x], fv = K.hash(id, 1, seed);
          let k = fv < 0.3 ? 4 : fv < 0.75 ? 3 : 2;
          if (y > 0 && fid[i - n] !== id && e > 1) k = 5;
          else if ((x < n - 1 && fid[i + 1] !== id) || (y < n - 1 && fid[i + n] !== id)) k = 1;
          if (e === 0) k = 6; else if (e === 1) k = Math.max(k, 5);
          const underArch = archBottom[x] < n && y >= yBot - 2 ? 2 : 0;
          const dark = (y > 46 ? 1 : 0) + underArch;
          RF.d[i] = RK[Math.max(0, k - dark)];
          rockMask[i] = 1;
        }
      }
      // Alpine grass tufts, flowers, or snow-caps + optional cliff pine on Alpine Ridge
      const GRS = rockName === 'Snow-Capped' ? pal(['#8ca0bc', '#bacce2', '#eef4fc']) : pal(['#2a4c2a', '#3e6c36', '#5c8c40']);
      const FLW = hx(R.pick(['#e6e2f6', '#f2d262', '#dc7aa8']));
      for (let x = 1; x < n - 1; x++) if (rock[x] < 90 && K.hash(x, 5, seed) < 0.3) {
        const y = rock[x];
        put(RF, x, y - 1, GRS[1]); put(RF, x, y, GRS[2]);
        if (K.hash(x, 6, seed) < 0.4) put(RF, x + 1, y - 1, GRS[0]);
        if (rockName !== 'Snow-Capped' && K.hash(x, 7, seed) < 0.32) { put(RF, x, y - 2, FLW); put(RF, x + 1, y - 2, FLW); }
      }
      if (cragName === 'Alpine Ridge') drawPine(RF, 4, rock[4], 9, pal(['#142a22', '#1e3e2e', '#2c543a', '#426e48']), true);
      const rockStamp = bakeLayer(RF, INK);

      // Pre-bake ALL goat pose stamps ONCE in make()!
      const motherStamps = bakeGoatSet(0.88, GC, RIM, INK, false, false);
      const kidStamps = bakeGoatSet(0.58, GC, RIM, INK, true, false);
      const lookoutStamps = hasLookout ? bakeGoatSet(0.7, GC, RIM, INK, false, herdName === 'Golden Ram') : null;
      const lookoutFace = 1;

      const bankY = 45, puffs = [];
      for (let k = 0; k < 8; k++) puffs.push({ x: k * (n + 20) / 8 + R.range(-2, 2), y: bankY + R.range(-1, 2), r: R.range(3, 4.6), v: R.range(0.55, 0.85) });
      const hasEagle = herdName === 'Pair' || herdName === 'Golden Ram';

      const D = 0.95, KD = 0.85, W = 0.18, TT = D + W + KD;
      let side = 0, lastStart = -99, nextAuto = 2.0, tapSeq = 0, hopUntil = -1;
      let dragX = -99, dragY = -99, dragUntil = -1, birdUntil = -1, birdStart = -10, birdDir = 1, birdY = 9;
      const pebbles = [];

      const at = (u, a, b, h) => (u <= 0 ? [a.x, a.y + (u > -0.2 ? 1 : 0), 0] : u < 1 ? [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - h * 4 * u * (1 - u), u < 0.5 ? 1 : 2] : [b.x, b.y, 0]);

      return (t) => {
        while (nextAuto <= t) { if (nextAuto - lastStart >= TT + 1.2) { side ^= 1; lastStart = nextAuto; } nextAuto += 6.0; }
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          tapSeq++;
          // Trigger immediate leap (or happy vertical hop if already mid-leap!)
          if (t - lastStart >= TT + 0.35) { side ^= 1; lastStart = t; }
          else hopUntil = t + 0.9;
          if (ty < 18) { birdUntil = t + 3.5; birdStart = t; birdDir = tx < 25 ? 1 : -1; birdY = clamp(ty, 5, 16); }
          // Kick up pebbles & cloud spray right at the tap / leaping ledges
          for (let k = 0; k < 8; k++) {
            const ox = k < 4 ? tx : MB.x, oy = k < 4 ? ty : MB.y;
            const vx = (K.hash(tapSeq, k, 2) - 0.5) * 14, vy = -5 - K.hash(tapSeq, k, 6) * 8;
            pebbles.push({ x: ox, y: oy, vx, vy, t0: t, col: k % 2 ? RK[5] : CL[4] });
          }
          if (pebbles.length > 48) pebbles.splice(0, pebbles.length - 48);
        }
        if (g.input.down && g.input.inside) { dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2; }

        d.set(bg.d);
        // Storm distant lightning behind far peaks (deterministic pulse)
        if (SK.storm && Math.sin(t * 2.1) > 0.96) {
          line(g, 34, 2, 31, 10, WHITE); line(g, 31, 10, 34, 16, CL[4]);
        }
        // Soaring alpine eagle in open sky
        if (hasEagle || birdUntil > t) {
          const bt = birdUntil > t ? (t - birdStart) * 14 : (t * 4.2 + 9);
          const bx = birdUntil > t ? (birdDir > 0 ? -4 + bt : n + 4 - bt) : ((bt % (n + 14)) - 7);
          const by = birdUntil > t ? birdY + Math.sin(t * 4) * 1.2 : (7 + Math.sin(t * 0.8) * 2.2);
          const w = Math.sin(t * 6.5) > 0 ? -1 : 1;
          put(g, bx, by, INK); put(g, bx - 1, by + w, INK); put(g, bx + 1, by + w, INK); put(g, bx - 2, by + w, RK[2]); put(g, bx + 2, by + w, RK[2]);
        }
        // Fast cloud sea (skips pixels behind rocks!)
        const liftAmp = dragUntil > t ? 4.5 * clamp((dragUntil - t) / 1.2, 0, 1) : 0;
        fastCloudSea(g, 32, t, CL, seed % 7, rockMask, dragX, liftAmp);
        // Near cloud puffs (squared distance, skips rockMask!)
        for (const p of puffs) {
          const px = ((p.x + t * p.v) % (n + 20) + n + 20) % (n + 20) - 10, r = p.r, r2 = r * r;
          const y0 = Math.max(0, Math.floor(p.y - r)), y1 = Math.min(n - 1, Math.ceil(p.y + r));
          const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(n - 1, Math.ceil(px + r));
          for (let y = y0; y <= y1; y++) {
            const dy = y + 0.5 - p.y, dy2 = dy * dy, row = y * n;
            for (let xx = x0; xx <= x1; xx++) {
              const i = row + xx; if (rockMask[i]) continue;
              const dx = xx + 0.5 - px, dd2 = dx * dx + dy2;
              if (dd2 > r2) continue;
              d[i] = dx * 0.6 + dy < -r * 0.45 ? CL[4] : (dd2 > (r - 1) * (r - 1) && dy > 0) ? CL[1] : dy > r * 0.3 ? CL[2] : CL[3];
            }
          }
        }
        for (let y = bankY; y < n; y++) {
          const row = y * n, cc = y < bankY + 2 ? CL[2] : CL[1];
          for (let x = 0; x < n; x++) if (!rockMask[row + x]) d[row + x] = cc;
        }
        // Stamp pre-baked rock ledges + outline in ~0.015 ms!
        stampLayer(g, rockStamp);

        // Stamp goats in ~0.008 ms total!
        const e = t - lastStart, dir = side ? 1 : -1, face = e < TT + 1.1 ? dir : -dir, rest = e >= TT + 0.35;
        const mu = (e - (side ? 0 : KD + W)) / D, ku = (e - (side ? D + W : 0)) / KD;
        const happy = hopUntil > t ? Math.round(Math.sin((hopUntil - t) * Math.PI / 0.9) * -3) : 0;
        if (hasLookout) {
          const lp = happy < 0 ? 4 : (Math.sin(t * 0.5 + 1) > 0.78 ? 3 : 0);
          blitStamp(g, lookoutStamps[lookoutFace][lp], LK.x, LK.y + happy);
        }
        const [kx, ky, kp] = side ? at(ku, KA, KB, 6.5) : at(ku, KB, KA, 6.5);
        blitStamp(g, kidStamps[face][kp || (happy < 0 ? 4 : rest && Math.sin(t * 0.55 + 2) > 0.85 ? 3 : 0)], kx, ky + (kp ? 0 : happy));
        if (herdName === 'Two Kids') {
          const ku2 = (e - (side ? D + W + 0.3 : 0.28)) / KD;
          const [k2x, k2y, k2p] = side ? at(ku2, { x: KA.x - 4, y: KA.y }, { x: KB.x - 4, y: KB.y }, 5.5) : at(ku2, { x: KB.x - 4, y: KB.y }, { x: KA.x - 4, y: KA.y }, 5.5);
          blitStamp(g, kidStamps[face][k2p], k2x, k2y);
        }
        const [mx, my, mp] = side ? at(mu, MB, MC, 5.5) : at(mu, MC, MB, 5.5);
        blitStamp(g, motherStamps[face][mp || (rest && Math.sin(t * 0.4) > 0.82 ? 3 : 0)], mx, my);

        // Tumbling pebbles & dust
        for (const pb of pebbles) {
          const age = t - pb.t0; if (age < 0 || age > 1.6) continue;
          put(g, pb.x + pb.vx * age, pb.y + pb.vy * age + 12 * age * age, pb.col);
        }
        // Drag thermal updraft wind ribbons
        if (dragUntil > t) {
          const fade = clamp((dragUntil - t) / 1.2, 0, 1);
          for (let k = 0; k < 7; k++) {
            const prog = ((t * 2.2 + k * 0.15) % 1);
            const wx = dragX + Math.sin(prog * 8 + k * 1.7) * (2 + prog * 3.5);
            const wy = dragY + 5 - prog * 18;
            put(g, wx, wy, prog < 0.6 ? CL[4] : CL[3]);
          }
          glow(g, dragX, dragY, 6.5, CL[4], 3, 0.22 * fade);
        }
        // Rare Find bespoke additions (standard Mountain Goats only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Golden Edelweiss: twinkling alpine edelweiss star-blossoms on the crag ledges + gilded horn glints!
          const gHi = hx('#fff6b0'), gMid = hx('#f4c438');
          const ePts = [KA, KB, MC];
          for (let k = 0; k < ePts.length; k++) {
            const ex = clamp(Math.round(ePts[k].x + (k === 1 ? 4 : -3)), 2, n - 3);
            const ey = rock[ex] < 90 ? rock[ex] - 2 : ePts[k].y - 2;
            const tw = Math.sin(t * 4.2 + k * 2.1) > 0.1;
            put(g, ex, ey, gMid);
            put(g, ex - 1, ey, WHITE); put(g, ex + 1, ey, WHITE);
            put(g, ex, ey - 1, tw ? gHi : WHITE); put(g, ex, ey + 1, hx('#488c42'));
          }
          // Sunlit golden shimmer on leaping mother's horns & lookout
          if (Math.sin(t * 5) > 0) {
            put(g, Math.round(mx + face * 3), Math.round(my - 10), gHi);
            if (hasLookout) put(g, LK.x + 2, LK.y - 8, gHi);
          }
        } else if (rf.tier === 2) {
          // Secret · Alpine Balloon: red-and-gold striped hot-air balloon drifting lazily above the mountain peaks!
          const bx0 = Math.round(((t * 1.1 + 28) % (n + 10)) - 5);
          const by0 = Math.round(7 + Math.sin(t * 0.9) * 1.4);
          const rA = hx('#e03c34'), rB = hx('#f6c844'), rHi = hx('#fff0a8'), bsk = hx('#6c4628');
          if (bx0 > 1 && bx0 < n - 2) {
            rect(g, bx0 - 2, by0 - 2, 5, 3, rA);
            rect(g, bx0 - 1, by0 - 3, 3, 1, rB);
            rect(g, bx0 - 1, by0 + 1, 3, 1, rB);
            put(g, bx0, by0 - 2, rB); put(g, bx0, by0 - 1, rB); put(g, bx0, by0, rB);
            put(g, bx0 - 1, by0 - 2, rHi); // sunlit highlight
            // Flickering burner flame + basket
            put(g, bx0, by0 + 2, Math.sin(t * 7) > 0.1 ? hx('#ffe878') : hx('#ff8c34'));
            rect(g, bx0 - 1, by0 + 3, 3, 2, bsk);
          }
        }
      };
    },
  });

  // ============================================================================
  // 3. ALPINE LAKE
  // ============================================================================
  const LAKE_TIMES = {
    Morning: { sky: ['#4884c4', '#5894cc', '#6aa4d2', '#80b2d8', '#98c2de', '#b6d2e2'], snowLit: ['#b8c2d8', '#d8dae2', '#f0e8dc', '#fff6e4'], rockLit: ['#68687a', '#888692', '#a8a4aa'], pine: ['#0e2420', '#163028', '#1e4032', '#2e543c'], shore: ['#1e3a24', '#2a4e2c', '#3c6636', '#527e3e', '#6c9642'], night: false, autumn: false },
    Alpenglow: { sky: ['#3c4c8e', '#505c9a', '#6c6ca6', '#8e7eae', '#b48eae', '#daa6ac'], snowLit: ['#d29ca0', '#eebaa8', '#fcd6ba', '#fff0de'], rockLit: ['#785c6e', '#9a7278', '#ba8c86'], pine: ['#121c26', '#1c2a34', '#283a44', '#3a4e54'], shore: ['#282e28', '#384032', '#4c563a', '#646e42', '#80884a'], night: false, autumn: false },
    'Golden Autumn': { sky: ['#4a7ab4', '#608ec2', '#7aa4ce', '#98bada', '#bad0e0', '#dce2dc'], snowLit: ['#c2c6d4', '#e0dce0', '#f4eada', '#fff6e4'], rockLit: ['#6c6674', '#8e8488', '#b0a29e'], pine: ['#3e2014', '#6c381c', '#a85c24', '#de9032'], shore: ['#2c2218', '#44321e', '#624824', '#86622c', '#ae8238'], night: false, autumn: true },
    'Starry Night': { sky: ['#0a102a', '#101a3c', '#18264e', '#223460', '#2e4472', '#3e5684'], snowLit: ['#5e749e', '#829abe', '#acc2dc', '#d8e6f4'], rockLit: ['#26304c', '#384666', '#4e5e80'], pine: ['#0a1420', '#10202e', '#182e3e', '#243e50'], shore: ['#101c26', '#182832', '#223640', '#2e4650', '#3e5862'], night: true, autumn: false },
  };
  const WATERS = {
    Turquoise: ['#0e4a5a', '#126270', '#1a7c86', '#2c969a', '#48b0ae', '#72cac2'],
    Emerald: ['#0c4038', '#105446', '#186c56', '#268468', '#3ca07c', '#60b892'],
    Sapphire: ['#102e5e', '#16407a', '#1e5698', '#2e70b4', '#488ece', '#70aee2'],
    'Amber Mirror': ['#362834', '#4e3840', '#6e4c4a', '#946652', '#bc865e', '#e2ac72'],
  };
  const BOATS = {
    'Red Rowboat': { col: ['#4a1418', '#84242a', '#b63e3a', '#da6652'], canoe: false },
    'Blue Rowboat': { col: ['#142a52', '#1e4482', '#3060aa', '#5086cc'], canoe: false },
    'White Skiff': { col: ['#4a5262', '#8a92a0', '#c4c8ce', '#eeece6'], canoe: false },
    'Cedar Canoe': { col: ['#3a1c12', '#64321c', '#944e28', '#c2743c'], canoe: true },
  };
  const BLOOMS = [pal(['#5c308c', '#8e56c8']), pal(['#aa7c16', '#f2ca3a']), pal(['#aa3c6c', '#ea74a2']), pal(['#9c9caa', '#f6f4f0']), pal(['#30509c', '#5c84de'])];

  function bakeBoatStamp(BT, WD, canoe, ink) {
    const L = K.layer(26), ox = 13, oy = 14;
    if (canoe) {
      // Sleek curved cedar canoe with raised pointed tips & paddle
      for (let x = ox - 8; x <= ox + 8; x++) {
        const u = Math.abs(x - ox), up = u > 4 ? Math.round((u - 4) * 0.75) : 0;
        if (u <= 6) put(L, x, oy - 1 - up, WD[2]);
        put(L, x, oy - up, BT[3]);
        if (u <= 7) put(L, x, oy + 1 - (u > 6 ? 1 : 0), BT[2]);
        if (u <= 5) put(L, x, oy + 2, BT[1]);
      }
      line(L, ox - 4, oy - 2, ox + 5, oy - 3, WD[5]); put(L, ox + 6, oy - 3, WD[4]);
    } else {
      for (let x = ox - 7; x <= ox + 7; x++) {
        const u = Math.abs(x - ox), up = u > 5 ? u - 5 : 0;
        if (u <= 6) put(L, x, oy - 1 - up, WD[3]);
        put(L, x, oy - up, BT[3]);
        if (u <= 6) put(L, x, oy + 1, BT[2]);
        if (u <= 5) put(L, x, oy + 2, BT[1]);
      }
      put(L, ox - 2, oy - 2, WD[2]); put(L, ox + 2, oy - 2, WD[2]);
      line(L, ox - 3, oy - 2, ox + 6, oy - 3, WD[5]); put(L, ox + 7, oy - 3, WD[4]); put(L, ox + 8, oy - 3, WD[4]);
    }
    return { stamp: bakeStamp(L, ink, ox, oy), layer: L, ox, oy };
  }

  // ---- Alpine Lake Legendaries ----
  function makeLakeBiolum(R, g) {
    const { n, d } = g;
    const glowName = wpick(R, [['Abyssal Cyan', 40], ['Amethyst', 32], ['Solar Opal', 28]]);
    const skyName = wpick(R, [['Milky Way', 38], ['Crescent Moon', 34], ['Meteor Shower', 28]]);
    const lifeName = wpick(R, [['Glow Spores', 38], ['Lantern Boat', 34], ['Crystal Islet', 28]]);
    T(g, 'Glow', glowName); T(g, 'Sky', skyName); T(g, 'Life', lifeName); T(g, 'Medium', 'Bioluminescent');

    const GLOWS = {
      'Abyssal Cyan': pal(['#0c3048', '#145a78', '#2296b4', '#48d6e8', '#c2f8ff']),
      Amethyst: pal(['#261042', '#4c1e78', '#8634b4', '#cc62e8', '#ffd2ff']),
      'Solar Opal': pal(['#381a10', '#6c3218', '#b05624', '#ee9e38', '#fff0b8']),
    };
    const GL = GLOWS[glowName], SKY = pal(['#070a18', '#0b1024', '#101834', '#182448', '#22325c']);
    const PK = pal(['#101830', '#182442', '#26365c', '#3c5280']), WD = pal(['#181422', '#282234', '#3e364c', '#5c526c']), INK = hx('#070812');
    const H = 23, seed = R.int(1, 9999);
    const bg = K.layer(n);
    grad(bg, 0, H, SKY);
    // Milky Way or Moon
    if (skyName === 'Milky Way') {
      for (let x = 0; x < n; x++) {
        const cy = 18 - x * 0.34;
        for (let y = Math.max(0, Math.floor(cy - 4)); y <= Math.min(H - 1, Math.ceil(cy + 4)); y++) {
          const k = 1 - Math.abs(y - cy) / 4.5;
          if (k > 0 && K.hash(x, y, seed) < k * 0.65) bg.d[y * n + x] = mix(bg.d[y * n + x], GL[3], k * 0.45);
        }
      }
    } else if (skyName === 'Crescent Moon') {
      disk(bg, 38, 7, 3.6, GL[4]); disk(bg, 39.6, 6.2, 3.0, SKY[1]);
      glow(bg, 38, 7, 9, GL[2], 3, 0.3);
    }
    const rg = makeRange(R, n, { count: 3, x0: -2, x1: n + 2, hi: 5, lo: 13, base: H, lightLeft: true, snowK: 1.0 });
    drawRange(bg, rg, H, { snowLit: [PK[2], PK[3], GL[3]], snowShade: [PK[1], PK[1], PK[2]], rockLit: [PK[1], PK[2], PK[2]], rockShade: [PK[0], PK[0], PK[1]] }, null);
    for (let x = 0; x < n; x++) bg.d[H * n + x] = GL[1];

    // Near shore & optional crystal islet
    const shore = new Int16Array(n);
    for (let x = 0; x < n; x++) shore[x] = Math.round(45 + Math.sin(x * 0.14 + seed) * 1.4 - Math.max(0, 8 - x) * 1.4);
    for (let x = 0; x < n; x++) for (let y = shore[x]; y < n; y++) {
      bg.d[y * n + x] = y === shore[x] ? GL[3] : y === shore[x] + 1 ? GL[1] : PK[0];
    }
    // Jetty + glowing rim + boat
    const jy = 33, jEnd = 24;
    const JL = K.layer(n);
    for (let x = 0; x <= jEnd; x++) { put(JL, x, jy, WD[3]); put(JL, x, jy + 1, WD[2]); put(JL, x, jy + 2, WD[1]); }
    for (let x = jEnd - 1; x > 5; x -= 5) for (let y = jy + 3; y <= jy + 6; y++) put(JL, x, y, WD[1]);
    put(JL, jEnd - 1, jy - 1, WD[3]); put(JL, jEnd - 1, jy - 2, GL[4]);
    const jettyStamp = bakeLayer(JL, INK);
    const boat = bakeBoatStamp([WD[0], WD[1], WD[2], GL[2]], WD, false, INK);
    const bx = jEnd + 2, by = jy + 5;
    const stars = [];
    for (let k = 0; k < 22; k++) { const x = K.hash(k, 1, seed) * n | 0, y = K.hash(k, 2, seed) * 14 | 0; if (y < rg.top[x] - 1) stars.push([x, y, K.hash(k, 3, seed) * TAU]); }
    // Pre-bake static bioluminescent water mirror + shore rim into bg.d, plus sy -> water row map for live stars/meteor
    const bioLakeY0 = H + 1;
    const syToY = new Int16Array(H); syToY.fill(-1);
    for (let y = bioLakeY0; y < n; y++) {
      const dd = y - H, sy = clamp(Math.round(H - dd * 1.15), 0, H - 1), row = y * n, srow = sy * n;
      if (syToY[sy] < 0) syToY[sy] = y;
      for (let x = 0; x < n; x++) {
        if (y >= shore[x]) continue;
        bg.d[row + x] = y === shore[x] - 1 ? GL[4] : y === shore[x] - 2 ? GL[2] : mix(bg.d[srow + x], GL[0], 0.56);
      }
    }
    const mirrorCol = (x, sy) => {
      const ix = x | 0, isy = sy | 0;
      if (ix < 0 || ix >= n || isy < 0 || isy >= H) return;
      const wy = syToY[isy];
      if (wy > 0 && wy < shore[ix] - 2) d[wy * n + ix] = mix(d[isy * n + ix], GL[0], 0.56);
    };
    const ripples = [];
    let dragX = -99, dragY = -99, dragUntil = -1, rockUntil = -1;

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        ripples.push({ x: tx, y: Math.max(H + 2, ty), t0: t });
        if (Math.abs(tx - bx) < 10 && Math.abs(ty - by) < 8) rockUntil = t + 2.0;
        if (ripples.length > 7) ripples.shift();
      }
      if (g.input.down && g.input.inside) { dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2; }
      d.set(bg.d);
      for (const [sx, sy, ph] of stars) if (Math.sin(t * 2 + ph) > -0.2) { put(g, sx, sy, GL[4]); mirrorCol(sx, sy); }
      if (skyName === 'Meteor Shower') {
        const mp = (t * 0.7) % 1, mx = 8 + mp * 34, my = 2 + mp * 11;
        if (my < rg.top[clamp(mx | 0, 0, n - 1)]) { put(g, mx, my, WHITE); mirrorCol(mx, my); put(g, mx - 2, my - 1, GL[3]); mirrorCol(mx - 2, my - 1); }
      }
      // Bioluminescent plankton currents (water mirror & shore rim pre-baked in bg.d!)
      const t17 = t * 1.7, t09 = t * 0.9;
      for (let y = bioLakeY0; y < n; y++) {
        const y65 = y * 0.65 - t17, y28 = -y * 0.28 + t09, row = y * n;
        for (let x = 0; x < n; x++) {
          if (y >= shore[x] - 2) continue;
          const rib = Math.sin(x * 0.28 + y65) * Math.cos(x * 0.12 + y28);
          if (rib > 0.78) d[row + x] = GL[3];
          else if (rib > 0.56 && ((x + y) & 1)) d[row + x] = GL[2];
        }
      }
      // Crystal islet if chosen
      if (lifeName === 'Crystal Islet') {
        poly(g, [37, 30, 34, 34, 41, 34], GL[2]);
        line(g, 37, 30, 37, 34, GL[4]);
        glow(g, 37, 32, 6, GL[3], 3, 0.38);
      }
      // Ripples bloom brilliantly in bioluminescent water!
      for (const rp of ripples) {
        const age = t - rp.t0; if (age < 0 || age > 2.4) continue;
        const rad = 1.5 + age * 9;
        for (let k = 0; k < 32; k++) {
          const a = k / 32 * TAU, rx = Math.round(rp.x + Math.cos(a) * rad), ry = Math.round(rp.y + Math.sin(a) * rad * 0.45);
          if (rx >= 0 && rx < n && ry > H && ry < shore[rx]) d[ry * n + rx] = age < 1.1 ? GL[4] : GL[3];
        }
      }
      if (dragUntil > t) {
        const wy = clamp(dragY, H + 2, n - 4);
        glow(g, dragX, wy, 7.5, GL[3], 4, 0.55 * clamp((dragUntil - t) / 1.2, 0, 1), 0.5);
        put(g, dragX, wy, GL[4]);
      }
      // Bioluminescent spores drifting
      if (lifeName === 'Glow Spores') {
        for (let k = 0; k < 10; k++) {
          const sx = (K.hash(k, 4, seed) * n + Math.sin(t + k) * 3 + n) % n;
          const sy = H + 2 + (K.hash(k, 5, seed) * 18 + Math.cos(t * 1.3 + k) * 2 + 18) % 18;
          if (sy < shore[clamp(sx | 0, 0, n - 1)]) put(g, sx, sy, GL[4]);
        }
      }
      stampLayer(g, jettyStamp);
      const bob = rockUntil > t ? Math.round(Math.sin(t * 14) * 1.2) : (Math.sin(t * 1.1) > 0.6 ? 1 : 0);
      glow(g, bx, by + 3, 8, GL[2], 3, 0.36, 0.45);
      blitStamp(g, boat.stamp, bx, by + bob);
      if (lifeName === 'Lantern Boat') {
        put(g, bx + 5, by - 3 + bob, hx('#fff0b8'));
        glow(g, bx + 5, by - 3 + bob, 6.5, hx('#ffa838'), 3, 0.45);
      }
    };
  }

  function makeLakeFoundry(R, g) {
    const { n, d } = g;
    const magmaName = wpick(R, [['Solar Forge', 40], ['Plasma Forge', 32], ['Cobalt Smelt', 28]]);
    const armorName = wpick(R, [['Rivet Plates', 38], ['Foundry Stacks', 34], ['Tectonic Core', 28]]);
    const vesselName = wpick(R, [['Ironclad Skiff', 40], ['Crucible Barge', 34], ['Smelter Pier', 26]]);
    T(g, 'Magma', magmaName); T(g, 'Armor', armorName); T(g, 'Vessel', vesselName); T(g, 'Medium', 'Molten Foundry');

    const MAGMAS = {
      'Solar Forge': {
        gm: ['#0b0e16', '#1a202e', '#323c52', '#5e6d88', '#a6b6ce', '#e6effa'],
        mg: ['#4c1008', '#a4220c', '#ee6414', '#ffcc3c', '#fff6cc'],
        sky: ['#0a0c14', '#141622', '#221c28', '#382226', '#582822'],
      },
      'Plasma Forge': {
        gm: ['#0a0d18', '#182034', '#303e5c', '#5c7298', '#a4bce0', '#e4f0ff'],
        mg: ['#3a0a2e', '#8c1860', '#e83e8a', '#ff9cd2', '#fff0fa'],
        sky: ['#090b16', '#131426', '#221834', '#381c44', '#56224c'],
      },
      'Cobalt Smelt': {
        gm: ['#0c0e14', '#1c202c', '#363c4e', '#646c84', '#aeb6cc', '#ecf0fa'],
        mg: ['#08243c', '#125a8a', '#28ace6', '#8eedff', '#f2feff'],
        sky: ['#090c14', '#121826', '#1c263c', '#263a54', '#34526e'],
      },
    };
    const MF = MAGMAS[magmaName], GM = pal(MF.gm), MG = pal(MF.mg), SKY = pal(MF.sky), INK = GM[0];
    const H = 23, seed = R.int(1, 9999);
    const bg = K.layer(n);
    grad(bg, 0, H, SKY);

    // Optional towering blast-furnace smokestacks silhouetted clearly above the caldera peaks
    const stackXs = [];
    if (armorName === 'Foundry Stacks') {
      for (const [sx, sh] of [[9, 19], [23, 20], [42, 18]]) {
        rect(bg, sx - 2, H - sh, 4, sh, GM[1]);
        line(bg, sx - 2, H - sh, sx - 2, H - 1, GM[4]);
        rect(bg, sx - 2, H - sh, 4, 1, GM[5]);
        put(bg, sx, H - sh + 2, MG[4]); put(bg, sx, H - sh + 5, MG[3]);
        glow(bg, sx, H - sh, 6, MG[2], 3, 0.38);
        stackXs.push([sx, H - sh]);
      }
    }

    // Brushed gunmetal armor-plated mountain range split by glowing incandescent magma seams!
    const rg = makeRange(R, n, { count: 3, x0: -2, x1: n + 2, hi: 6, lo: 13, base: H, lightLeft: true, snowK: 0.9 });
    for (let x = 0; x < n; x++) {
      const ty = rg.top[x];
      for (let y = Math.max(0, ty); y < H; y++) {
        const e = y - ty, l = rg.lit(x, y);
        // Armor plate grid seams + brushed steel horizontal grain + organic magma fractures
        const plateSeam = (y % 6 === 0) || ((x + ((y / 6) | 0) * 5) % 11 === 0);
        const magmaVein = Math.abs(Math.sin(x * 0.21 + y * 0.31 + seed) + Math.sin(x * 0.13 - y * 0.45) * 0.55) < 0.13;
        let c;
        if (e === 0) c = l ? GM[5] : GM[4];
        else if (magmaVein && e > 1) c = y > H - 5 ? MG[4] : MG[3];
        else if (plateSeam) c = y > H - 4 ? MG[1] : GM[0];
        else {
          const brush = (x + (y * 3)) % 5 === 0 ? 1 : 0;
          c = l ? GM[3 - brush] : GM[2 - brush];
          // Fiery underglow lighting lower armor edges from the caldera below!
          if (y >= H - 3) c = mix(c, MG[2], 0.35);
        }
        // Bright steel rivets in armor plate corners
        if (armorName === 'Rivet Plates' && !magmaVein && (y % 6 === 2) && ((x + ((y / 6) | 0) * 5) % 11 === 2)) c = GM[5];
        bg.d[y * n + x] = c;
      }
    }
    // Glowing molten magma horizon rim
    for (let x = 0; x < n; x++) bg.d[H * n + x] = (x % 3 === 0) ? MG[3] : MG[2];

    // If Tectonic Core, carve a glowing molten lava cascade pouring down central canyon
    const fallX = 28;
    if (armorName === 'Tectonic Core') {
      for (let y = Math.max(8, rg.top[fallX] + 3); y <= H; y++) {
        put(bg, fallX, y, MG[4]); put(bg, fallX - 1, y, MG[2]); put(bg, fallX + 1, y, MG[2]);
      }
      glow(bg, fallX, H - 1, 7, MG[2], 3, 0.45);
    }

    // Armored gunmetal foundry deck shoreline
    const shore = new Int16Array(n);
    for (let x = 0; x < n; x++) shore[x] = Math.round(45 + Math.sin(x * 0.13 + seed) * 1.1 - Math.max(0, 7 - x) * 1.4);
    for (let x = 0; x < n; x++) for (let y = shore[x]; y < n; y++) {
      const e = y - shore[x];
      bg.d[y * n + x] = e === 0 ? GM[5] : e === 1 ? MG[2] : (x % 6 === 0 ? GM[0] : GM[2]);
    }

    // Precompute organic tectonic molten foundry caldera crust & magma rivers (static crust baked into bg.d!)
    const sm1IdxA = [], sm1XA = [], sm2IdxA = [], sm2XYA = [];
    for (let y = H + 1; y < n; y++) {
      const dd = y - H, sy = clamp(Math.round(H - dd * 1.15), 0, H - 1), row = y * n, srow = sy * n;
      for (let x = 0; x < n; x++) {
        if (y >= shore[x]) continue;
        const w1 = Math.sin(x * 0.18 + Math.sin(y * 0.25 + seed) * 1.4 + y * 0.32);
        const w2 = Math.sin(x * 0.09 - y * 0.48 + seed * 0.7) * 0.55;
        const v = Math.abs(w1 * 0.75 + w2);
        if (v < 0.12 || y === shore[x] - 1) { sm2IdxA.push(row + x); sm2XYA.push(x + y); }
        else if (v < 0.23) { sm1IdxA.push(row + x); sm1XA.push(x); }
        else { bg.d[row + x] = mix(bg.d[srow + x], GM[1], 0.56); }
      }
    }
    const sm1Idx = new Uint16Array(sm1IdxA), sm1X = new Int16Array(sm1XA);
    const sm2Idx = new Uint16Array(sm2IdxA), sm2XY = new Int16Array(sm2XYA);

    // Riveted brushed-gunmetal steel gantry pier
    const jy = 33, jEnd = 24, JL = K.layer(n);
    for (let x = 0; x <= jEnd; x++) {
      put(JL, x, jy, x % 4 === 0 ? GM[3] : GM[5]);
      put(JL, x, jy + 1, x % 2 === 0 ? GM[2] : GM[3]);
      put(JL, x, jy + 2, GM[1]);
    }
    for (let x = jEnd - 1; x > 5; x -= 5) for (let y = jy + 3; y <= jy + 6; y++) put(JL, x, y, y === jy + 3 ? GM[3] : GM[1]);
    put(JL, jEnd - 1, jy - 1, GM[4]); put(JL, jEnd - 1, jy - 2, MG[4]);
    if (vesselName === 'Smelter Pier') {
      rect(JL, jEnd - 3, jy - 2, 4, 2, GM[3]); put(JL, jEnd, jy - 1, MG[3]);
    }
    const jettyStamp = bakeLayer(JL, INK);

    // Pre-bake heavy armored gunmetal vessel (Ironclad Skiff or Crucible Barge)
    const boat = bakeBoatStamp([GM[0], GM[1], GM[3], vesselName === 'Crucible Barge' ? MG[3] : GM[5]], GM, false, INK);
    const bx = jEnd + 3, by = jy + 5;

    // Ambient floating forge embers
    const embers = [];
    for (let k = 0; k < 14; k++) {
      embers.push({ x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * n, vy: 3 + K.hash(k, 3, seed) * 4, ph: K.hash(k, 4, seed) * TAU });
    }
    const ripples = [], sparks = [];
    let dragX = -99, dragY = -99, dragUntil = -1, rockUntil = -1, tapSeq = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        tapSeq++;
        ripples.push({ x: tx, y: Math.max(H + 2, ty), t0: t });
        if (ripples.length > 6) ripples.shift();
        if (Math.abs(tx - bx) < 10 && Math.abs(ty - by) < 8) rockUntil = t + 2.0;
        for (let k = 0; k < 10; k++) {
          const ang = -Math.PI * 0.15 - K.hash(tapSeq, k, 9) * Math.PI * 0.7, spd = 7 + K.hash(tapSeq, k, 17) * 9;
          sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, t0: t });
        }
        if (sparks.length > 56) sparks.splice(0, sparks.length - 56);
      }
      if (g.input.down && g.input.inside) { dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2; }
      d.set(bg.d);

      // Animated molten foundry caldera lake: static crust pre-baked in bg.d, update only pulsing magma seams!
      const pulseC = Math.sin(t * 2.6) > 0.25 ? MG[3] : MG[2];
      const shift = Math.floor(t * 2.2);
      for (let k = 0; k < sm2Idx.length; k++) {
        d[sm2Idx[k]] = ((sm2XY[k] + shift) % 5 === 0) ? MG[4] : pulseC;
      }
      for (let k = 0; k < sm1Idx.length; k++) {
        d[sm1Idx[k]] = ((sm1X[k] + shift) & 1) ? MG[2] : MG[1];
      }

      // Pouring molten stream for Tectonic Core or Smelter Pier
      if (armorName === 'Tectonic Core') {
        for (let y = 12; y <= H + 1; y++) {
          if (((y - Math.floor(t * 9)) & 3) === 0) put(g, fallX, y, WHITE);
        }
      }
      if (vesselName === 'Smelter Pier') {
        for (let y = jy; y <= jy + 7; y++) {
          put(g, jEnd, y, ((y - Math.floor(t * 10)) & 2) === 0 ? MG[4] : MG[2]);
        }
        glow(g, jEnd, jy + 7, 5, MG[2], 3, 0.42, 0.5);
      }
      // Blast furnace plumes if Foundry Stacks
      for (const [sx, sy] of stackXs) {
        for (let k = 0; k < 3; k++) {
          const a = ((t * 0.9 + k * 0.33) % 1);
          put(g, sx + Math.sin(t * 3 + k) * 1.2, sy - 1 - a * 8, a < 0.4 ? MG[4] : MG[2]);
        }
      }

      // Expanding incandescent magma shockwave rings on tap
      for (const rp of ripples) {
        const age = t - rp.t0; if (age < 0 || age > 2.0) continue;
        const rad = 1.5 + age * 10;
        for (let k = 0; k < 28; k++) {
          const a = k / 28 * TAU, rx = Math.round(rp.x + Math.cos(a) * rad), ry = Math.round(rp.y + Math.sin(a) * rad * 0.46);
          if (rx >= 0 && rx < n && ry > H && ry < shore[rx]) d[ry * n + rx] = age < 0.7 ? MG[4] : MG[2];
        }
      }
      // Superheated molten drag trail
      if (dragUntil > t) {
        const wy = clamp(dragY, H + 2, n - 4), fade = clamp((dragUntil - t) / 1.2, 0, 1);
        glow(g, dragX, wy, 8, MG[3], 4, 0.58 * fade, 0.55);
        put(g, dragX, wy, WHITE);
      }

      stampLayer(g, jettyStamp);
      glow(g, jEnd - 1, jy - 2, 5, MG[2], 3, 0.38);

      const bob = rockUntil > t ? Math.round(Math.sin(t * 15) * 1.2) : (Math.sin(t * 1.0) > 0.65 ? 1 : 0);
      glow(g, bx, by + 3, 7, MG[2], 3, 0.35, 0.45);
      blitStamp(g, boat.stamp, bx, by + bob);
      // Glowing molten crucible ingot core inside Crucible Barge
      if (vesselName === 'Crucible Barge') {
        rect(g, bx - 2, by - 2 + bob, 5, 2, MG[3]);
        put(g, bx, by - 2 + bob, WHITE);
        glow(g, bx, by - 2 + bob, 6.5, MG[2], 3, 0.44);
      }

      // Rising ambient forge embers & blazing parabolic tap sparks
      for (const em of embers) {
        const ex = (em.x + Math.sin(t * 1.6 + em.ph) * 2.5 + n) % n;
        const ey = (n - ((em.y + t * em.vy) % n)) % n;
        if (Math.sin(t * 4 + em.ph) > -0.2) put(g, ex, ey, ey < 20 ? MG[2] : MG[4]);
      }
      for (const sp of sparks) {
        const age = t - sp.t0; if (age < 0 || age > 1.5) continue;
        put(g, sp.x + sp.vx * age, sp.y + sp.vy * age + 11 * age * age, age < 0.45 ? WHITE : age < 0.9 ? MG[3] : MG[2]);
      }
    };
  }

  function makeLakeFrozen(R, g) {
    const { n, d } = g;
    const skyName = wpick(R, [['Aurora Curtain', 40], ['Polar Dawn', 32], ['Diamond Dust', 28]]);
    const iceName = wpick(R, [['Black Ice', 38], ['Glacier Blue', 34], ['Rose Frost', 28]]);
    const featName = wpick(R, [['Icicle Pier', 38], ['Ice Lantern', 34], ['Frost Ring', 28]]);
    T(g, 'Sky', skyName); T(g, 'Ice', iceName); T(g, 'Feature', featName); T(g, 'Medium', 'Frozen Mirror');

    const ICES = {
      'Black Ice': pal(['#0e182e', '#182a48', '#264066', '#466a94', '#a8cee8']),
      'Glacier Blue': pal(['#1a4262', '#265c82', '#3a7ea4', '#64aac8', '#c6edf8']),
      'Rose Frost': pal(['#2c2444', '#463862', '#6e527e', '#a47a9c', '#f0cad8']),
    };
    const SKIES = {
      'Aurora Curtain': pal(['#0b142c', '#122040', '#1c3258', '#2a4870', '#3e6288']),
      'Polar Dawn': pal(['#2a3a6a', '#445084', '#6c689c', '#a486ac', '#e0b0ba']),
      'Diamond Dust': pal(['#0c1228', '#141e3e', '#1e2c54', '#2c406c', '#405884']),
    };
    const IC = ICES[iceName], SKY = SKIES[skyName], SN = pal(['#98aec8', '#c2d4e8', '#e4eef8', '#f8fcff']);
    const WD = pal(['#222030', '#383448', '#524c62', '#706a82']), INK = hx('#0c1220');
    const H = 23, seed = R.int(1, 9999);
    const bg = K.layer(n);
    grad(bg, 0, H, SKY);
    const rg = makeRange(R, n, { count: 3, x0: -2, x1: n + 2, hi: 4, lo: 12, base: H, lightLeft: true, snowK: 1.7 });
    drawRange(bg, rg, H, { snowLit: SN, snowShade: [IC[2], IC[3], SN[0], SN[1]], rockLit: [IC[1], IC[2], IC[3]], rockShade: [IC[0], IC[1], IC[1]] }, null);
    // Frosted pines on far shore & icy horizon rim (zero dark seam at y = H)
    for (let x = 0; x < n; x++) { bg.d[H * n + x] = IC[2]; bg.d[(H - 1) * n + x] = IC[1]; }
    for (let x = 0; x < n; x += 2) if (K.hash(x, 1, seed) < 0.78) drawPine(bg, x, H - 1, 3 + (K.hash(x, 2, seed) * 4 | 0), [IC[0], IC[1], IC[3], SN[1]], true);
    for (let x = 0; x < n; x++) if (K.hash(x >> 1, 9, seed) < 0.55) bg.d[H * n + x] = SN[1];
    // Snowy near bank
    const shore = new Int16Array(n);
    for (let x = 0; x < n; x++) shore[x] = Math.round(45 + Math.sin(x * 0.14 + seed) * 1.3 - Math.max(0, 8 - x) * 1.4);
    for (let x = 0; x < n; x++) for (let y = shore[x]; y < n; y++) {
      bg.d[y * n + x] = y === shore[x] ? SN[3] : y < shore[x] + 2 ? SN[2] : SN[1];
    }
    // Pre-compute frozen mirror surface & static pressure cracks into bg!
    for (let y = H + 1; y < n; y++) {
      const dd = y - H, sy = clamp(Math.round(H - dd * 1.15), 0, H - 1);
      for (let x = 0; x < n; x++) {
        if (y >= shore[x]) continue;
        bg.d[y * n + x] = mix(bg.d[sy * n + x], IC[clamp(1 + (dd / 7 | 0), 1, 3)], 0.48);
      }
    }
    // Natural glacial pressure cracks in the black ice
    const drawCrack = (L, x0, y0, x1, y1, col) => {
      const steps = 16;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps, cx = Math.round(x0 + (x1 - x0) * u + Math.sin(u * 9 + x0) * 1.5), cy = Math.round(y0 + (y1 - y0) * u);
        if (cx >= 0 && cx < n && cy > H && cy < shore[cx]) L.d[cy * n + cx] = col;
      }
    };
    drawCrack(bg, 10, 27, 42, 39, IC[4]);
    drawCrack(bg, 32, 25, 16, 43, SN[2]);
    if (featName === 'Frost Ring') {
      for (let k = 0; k < 7; k++) {
        const a = k / 7 * TAU;
        drawCrack(bg, 32, 34, 32 + Math.cos(a) * 14, 34 + Math.sin(a) * 6, SN[3]);
      }
    }
    // Snow-laden jetty with icicles
    const jy = 33, jEnd = 24, JL = K.layer(n);
    for (let x = 0; x <= jEnd; x++) {
      put(JL, x, jy - 1, SN[3]); put(JL, x, jy, WD[3]); put(JL, x, jy + 1, WD[1]);
      if (featName === 'Icicle Pier' && x % 3 === 1) { put(JL, x, jy + 2, SN[2]); if (x % 6 === 1) put(JL, x, jy + 3, SN[3]); }
    }
    for (let x = jEnd - 1; x > 5; x -= 5) for (let y = jy + 2; y <= jy + 6; y++) put(JL, x, y, WD[1]);
    put(JL, jEnd - 1, jy - 2, WD[3]);
    const jettyStamp = bakeLayer(JL, INK);
    const boat = bakeBoatStamp(pal(['#4a1a22', '#7e2a34', '#b44248', '#e0726c']), WD, false, INK);
    const bx = jEnd + 1, by = jy + 5;

    const cracks = [], AUR = pal(['#26a29a', '#48ccb8', '#8ae8da', '#827ce8']);
    let dragX = -99, dragY = -99, dragUntil = -1;

    return (t) => {
      for (const tp of g.input.taps()) {
        cracks.push({ x: tp.x * n, y: Math.max(H + 2, tp.y * n), t0: t });
        if (cracks.length > 7) cracks.shift();
      }
      if (g.input.down && g.input.inside) { dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2; }
      d.set(bg.d);
      // Shimmering aurora reflected in the frozen ice!
      if (skyName === 'Aurora Curtain') {
        for (let x = 0; x < n; x++) {
          const wy = Math.round(6 + Math.sin(x * 0.16 + t * 0.9) * 3);
          for (let k = 0; k < 5; k++) {
            const y = wy + k;
            if (y > 0 && y < rg.top[x]) {
              const ac = AUR[k < 2 ? 2 : k < 4 ? 1 : 3];
              d[y * n + x] = mix(d[y * n + x], ac, 0.52);
              const ry = H + Math.round((H - y) * 0.85);
              if (ry > H && ry < shore[x]) d[ry * n + x] = mix(d[ry * n + x], ac, 0.28);
            }
          }
        }
      }
      // Travelling diagonal crystalline sheen across the ice
      const sheen = ((t * 16) % (n + 26)) - 12;
      for (let y = H + 1; y < n - 3; y++) {
        const sx = Math.round(sheen + (y - H) * 0.8);
        if (sx >= 1 && sx < n - 1 && y < shore[sx]) d[y * n + sx] = mix(d[y * n + sx], WHITE, 0.35);
      }
      // Interactive starburst frost cracks!
      for (const cr of cracks) {
        const age = t - cr.t0; if (age < 0 || age > 2.5) continue;
        const len = Math.min(11, 2 + age * 14);
        for (let b = 0; b < 6; b++) {
          const a = b / 6 * TAU + cr.x * 0.2;
          for (let s = 1; s <= len; s++) {
            const rx = Math.round(cr.x + Math.cos(a) * s), ry = Math.round(cr.y + Math.sin(a) * s * 0.45);
            if (rx >= 0 && rx < n && ry > H && ry < shore[rx]) d[ry * n + rx] = s < len - 1 ? SN[3] : IC[4];
          }
        }
      }
      if (dragUntil > t) {
        const wy = clamp(dragY, H + 2, n - 4);
        glow(g, dragX, wy, 7, SN[3], 3, 0.45 * clamp((dragUntil - t) / 1.2, 0, 1), 0.5);
        put(g, dragX, wy, WHITE);
      }
      stampLayer(g, jettyStamp);
      blitStamp(g, boat.stamp, bx, by);
      // Warm ice-lantern on pier post if Ice Lantern
      if (featName === 'Ice Lantern') {
        put(g, jEnd - 1, jy - 3, hx('#fff0b8'));
        glow(g, jEnd - 1, jy - 3, 7, hx('#f4a03c'), 3, 0.42);
      }
      // Diamond dust falling glitter
      if (skyName === 'Diamond Dust') {
        for (let k = 0; k < 14; k++) {
          const fx = (K.hash(k, 7, seed) * n + t * 1.5) % n, fy = (K.hash(k, 8, seed) * n + t * 3.5) % n;
          if (Math.sin(t * 6 + k) > 0) put(g, fx, fy, WHITE);
        }
      }
    };
  }

  add({
    name: 'Alpine Lake', countTraits: ["Water","View","Shore","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the water to send concentric ripples & leap a trout, tap the boat to rock it, or drag across the lake to paint sparkling wakes.',
    recipe: 'A crystal-clear alpine lake beneath snowy peaks, reflecting the range until ripples break the mirror. Varies time of day (morning, alpenglow, golden autumn, starry night), water hues, layout views (side jetty, center pier, cove cabin, island tarn), and vessels. Tap for skipping ripples and leaping trout; drag to sweep live wakes.',
    make(R, U, g) {
      const leg = legOf(g, 'Alpine Lake', ['Bioluminescent', 'Foundry Caldera', 'Frozen Mirror']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeLakeBiolum(leg.R, g);
        if (leg.id === 1) return makeLakeFoundry(leg.R, g);
        return makeLakeFrozen(leg.R, g);
      }

      const { n, d } = g, seed = R.int(1, 9999);
      const timeName = wchoose(R, g, 'Morning', [['Morning', 34], ['Alpenglow', 26], ['Golden Autumn', 22], ['Starry Night', 18]]);
      const waterName = wchoose(R, g, 'Turquoise', [['Turquoise', 36], ['Emerald', 26], ['Sapphire', 22], ['Amber Mirror', 16]]);
      const viewName = wchoose(R, g, 'Side Jetty', [['Side Jetty', 38], ['Center Pier', 24], ['Cove Cabin', 22], ['Island Tarn', 16]]);
      const boatName = wchoose(R, g, 'Red Rowboat', [['Red Rowboat', 34], ['Blue Rowboat', 22], ['White Skiff', 22], ['Cedar Canoe', 22]]);
      const shoreName = wchoose(R, g, 'Wildflowers', [['Wildflowers', 42], ['Golden Lupines', 26], ['Violet Heather', 20], ['Autumn Reeds', 12]]);
      const rf = rareOf(g, 'Alpine Lake', 'Alpine Rainbow', 'Lake Loon');
      T(g, 'Time', timeName); T(g, 'Water', waterName); T(g, 'View', viewName); T(g, 'Boat', boatName); T(g, 'Shore', shoreName);
      T(g, 'Rare Find', rf.label);

      const TI = LAKE_TIMES[timeName], SKY = pal(TI.sky), GL = pal(TI.snowLit), RL = pal(TI.rockLit), W = pal(WATERS[waterName]);
      const SS = TI.night ? pal(['#2c385e', '#3c4c76', '#526690', '#6e84ae']) : pal(['#52649a', '#6878aa', '#8490b8', '#a8acc8']);
      const RS = TI.night ? pal(['#1a223a', '#242e4c', '#323e60']) : pal(['#363e5a', '#46506c', '#56607e']);
      const PN = pal(TI.pine), GR = pal(TI.shore), BO = BOATS[boatName], BT = pal(BO.col);
      const WD = pal(['#2a1a14', '#4a3020', '#6e4a30', '#966a40', '#ba8c56', '#d8ac6e']), INK = hx('#0c141c');
      const lightLeft = timeName !== 'Alpenglow';
      const H = g.home ? 23 : R.int(22, 24);

      const bg = K.layer(n);
      grad(bg, 0, H, SKY);
      // Moon & stars if Starry Night
      const stars = [];
      let moonX = -1, moonY = -1;
      if (TI.night) {
        moonX = R.int(10, 38); moonY = 6;
        disk(bg, moonX, moonY, 3.0, hx('#eef4fc'));
        glow(bg, moonX, moonY, 7, hx('#7c98c8'), 3, 0.28);
      }
      // Peaks with gentle haze
      const rg = makeRange(R, n, { count: g.home ? (R(), 3) : R.int(3, 4), x0: -3, x1: n + 3, hi: 3, lo: 11, base: H, lightLeft, snowK: 1.2 });
      drawRange(bg, rg, H, { snowLit: GL, snowShade: SS, rockLit: RL, rockShade: RS }, [SKY[4], H - 7, H]);
      if (TI.night) {
        for (let k = 0; k < 28 && stars.length < 12; k++) {
          const x = K.hash(k, 1, seed) * n | 0, y = K.hash(k, 2, seed) * 12 | 0;
          if (y < rg.top[x] - 2 && Math.hypot(x - moonX, y - moonY) > 5) stars.push([x, y, K.hash(k, 3, seed) * TAU]);
        }
      }
      // Far pine / autumn larch shore
      for (let x = 0; x < n; x++) { bg.d[H * n + x] = PN[0]; bg.d[(H - 1) * n + x] = PN[1]; }
      for (let x = -1; x < n + 1; x += 2) if (K.hash(x, 1, seed) < 0.82) {
        const px = x + (K.hash(x, 2, seed) * 2 | 0), h = 2 + (K.hash(x, 3, seed) * 4 | 0);
        drawPine(bg, px, H - 1, h + 1, PN, lightLeft);
      }
      for (let x = 0; x < n; x++) if (K.hash(x >> 1, 9, seed) < 0.55) bg.d[H * n + x] = mix(PN[0], SKY[5], 0.3);

      // Near shoreline depends on View!
      const shore = new Int16Array(n), sph = R.range(0, 9);
      const jy = g.home ? 33 : R.int(32, 34), bankW = g.home ? 5 : R.int(4, 6);
      for (let x = 0; x < n; x++) {
        if (viewName === 'Center Pier') {
          const edge = Math.abs(x - 25);
          shore[x] = Math.round(46 - Math.max(0, edge - 14) * 0.45 + Math.sin(x * 0.18 + sph) * 0.8);
        } else if (viewName === 'Cove Cabin') {
          shore[x] = Math.round(45 + Math.sin(x * 0.12 + sph) * 1.1 - Math.max(0, x - 33) * 0.95);
        } else if (viewName === 'Island Tarn') {
          shore[x] = Math.round(45 + Math.sin(x * 0.14 + sph) * 1.2);
        } else {
          shore[x] = Math.round(45 + 1.2 * Math.sin(x * 0.11 + sph) + 0.7 * Math.sin(x * 0.31 + sph * 2) - Math.max(0, bankW + 4 - x) * 1.6);
        }
      }
      for (let x = 0; x < n; x++) for (let y = shore[x]; y < n; y++) {
        const e = y - shore[x];
        let c = e === 0 ? hx('#8a8a84') : e === 1 ? GR[1] : e < 3 ? GR[4] : e < 5 ? GR[3] : GR[2];
        if (e === 0 && K.hash(x, 4, seed) < 0.4) c = hx('#a8a49a');
        if (e > 2 && K.hash(x, y, seed) < 0.08) c = GR[1];
        bg.d[y * n + x] = c;
      }

      // Build View-specific foreground structure (pre-baked into JL stamp!)
      const JL = K.layer(n), jetty = new Uint8Array(n * n), posts = [];
      let bx = 24, by = jy + 5, jEnd = g.home ? 27 : R.int(24, 29), postBot = jy + 6;
      let ropeA = null, ropeB = null, lanternPt = null;

      if (viewName === 'Center Pier') {
        // 1-point perspective pier thrusting forward from bottom-center!
        const pTop = 34;
        for (let y = pTop; y < n; y++) {
          const hw = Math.round(2.5 + (y - pTop) * 0.34);
          for (let x = 25 - hw; x <= 25 + hw; x++) {
            if (x < 0 || x >= n) continue;
            const seam = y % 2 === 0;
            put(JL, x, y, seam ? WD[3] : (x === 25 - hw || x === 25 + hw ? WD[2] : WD[5]));
            jetty[y * n + x] = 1;
          }
        }
        put(JL, 22, pTop - 2, WD[5]); put(JL, 22, pTop - 1, WD[3]);
        put(JL, 28, pTop - 2, WD[5]); put(JL, 28, pTop - 1, WD[3]);
        bx = 35; by = 37; ropeA = [bx - 6, by - 1]; ropeB = [28, pTop - 1];
        if (TI.night || timeName === 'Alpenglow') lanternPt = [22, pTop - 3];
      } else if (viewName === 'Cove Cabin') {
        // Cozy timber boathouse on right rocky spit + mini dock
        const cx = 37, cy = 35;
        poly(JL, [cx + 5, cy - 5, cx - 1, cy, cx + 11, cy], WD[1]);
        line(JL, cx + 5, cy - 5, cx - 1, cy, WD[4]);
        rect(JL, cx, cy, 10, 6, WD[2]);
        rect(JL, cx + 2, cy + 2, 3, 3, LAMP[3]); put(JL, cx + 3, cy + 3, LAMP[4]);
        for (let x = cx - 7; x <= cx; x++) { put(JL, x, cy + 4, WD[4]); put(JL, x, cy + 5, WD[2]); jetty[(cy + 4) * n + x] = 1; }
        put(JL, cx - 6, cy + 3, WD[5]); posts.push(cx - 6, cx - 2); postBot = cy + 8;
        for (const px of posts) for (let y = cy + 6; y <= postBot; y++) put(JL, px, y, WD[1]);
        bx = 21; by = 38; ropeA = [bx + 7, by - 1]; ropeB = [cx - 6, cy + 3];
        lanternPt = [cx + 3, cy + 3];
      } else if (viewName === 'Island Tarn') {
        // Pine-crowned rocky islet right in the lake + moored boat in foreground!
        const ix = 33, iy = 31;
        poly(JL, [ix - 6, iy + 2, ix - 3, iy - 1, ix + 3, iy - 1, ix + 6, iy + 2], GR[2]);
        line(JL, ix - 5, iy + 2, ix + 5, iy + 2, hx('#8c8c86'));
        drawPine(JL, ix - 2, iy, 6, PN, lightLeft);
        drawPine(JL, ix + 2, iy, 8, PN, lightLeft);
        bx = 16; by = 38;
        if (TI.night) lanternPt = [bx + 5, by - 3];
      } else {
        // Classic Side Jetty (v0 home signature!)
        for (let x = 0; x <= jEnd; x++) {
          const seam = x % 3 === 0;
          put(JL, x, jy, seam ? WD[3] : WD[5]); put(JL, x, jy + 1, seam ? WD[2] : WD[4]); put(JL, x, jy + 2, WD[1]);
          for (let y = jy; y <= jy + 2; y++) jetty[y * n + x] = 1;
        }
        for (let x = jEnd - 1; x > bankW; x -= 5) posts.push(x);
        for (const x of posts) for (let y = jy + 3; y <= postBot; y++) { put(JL, x, y, y === jy + 3 ? WD[1] : WD[2]); jetty[y * n + x] = 1; }
        for (let y = jy - 2; y < jy; y++) { put(JL, jEnd - 1, y, WD[3]); jetty[y * n + jEnd - 1] = 1; }
        put(JL, jEnd - 1, jy - 2, WD[5]);
        bx = jEnd - (g.home ? 3 : R.int(1, 4)); by = jy + 5;
        ropeA = [bx + 7, by - 1]; ropeB = [jEnd - 1, jy - 1];
        if (TI.night || timeName === 'Alpenglow') lanternPt = [jEnd - 1, jy - 3];
      }
      const jettyStamp = bakeLayer(JL, INK);
      const boat = bakeBoatStamp(BT, WD, BO.canoe, INK);

      // Shore flowers / reeds
      const flowers = [];
      const cols = shoreName === 'Violet Heather' ? [BLOOMS[0], BLOOMS[4], BLOOMS[3]] : shoreName === 'Golden Lupines' ? [BLOOMS[1], BLOOMS[1], BLOOMS[3]] : shoreName === 'Autumn Reeds' ? [pal(['#8a5624', '#c88c3c']), pal(['#74421c', '#aa6c2e'])] : [BLOOMS[0], BLOOMS[1], BLOOMS[2], BLOOMS[3]];
      for (let k = 0; k < 64 && flowers.length < 15; k++) {
        const x = 1 + (K.hash(k, 11, seed) * (n - 2) | 0), y = shore[x] + 2 + (K.hash(k, 12, seed) * Math.max(1, n - shore[x] - 2) | 0);
        if (y >= n || jetty[y * n + x]) continue;
        if (flowers.some(f => Math.abs(f.x - x) < 3 && Math.abs(f.y - y) < 3)) continue;
        flowers.push({ x, y, c: cols[k % cols.length], big: K.hash(k, 13, seed) < 0.45, ph: K.hash(k, 14, seed) * TAU });
      }
      flowers.sort((a, b) => a.y - b.y);

      const clouds = [];
      for (let k = 0; k < (TI.night ? 0 : g.home ? 2 : R.int(1, 3)); k++) clouds.push({ x: R.range(0, n + 20), y: R.range(2, 9), w: R.range(5, 9), v: R.range(0.25, 0.45) });
      const CW = timeName === 'Alpenglow' ? pal(['#c4a0b2', '#e8c4c0', '#fce2d4']) : pal(['#c8d4e4', '#e6eef4', '#f8fafc']);
      const lakeMask = new Uint8Array(n * n);
      for (let y = H + 1; y < n; y++) for (let x = 0; x < n; x++) {
        if (y < shore[x] && !(viewName === 'Side Jetty' && x < bankW && y > jy)) lakeMask[y * n + x] = 1;
      }

      // Optional calm swan gliding on the lake (for Island Tarn or 30% roll)
      const hasSwan = viewName === 'Island Tarn' || (!g.home && R.bool(0.28));
      const ripples = [], splashes = [];
      let gustAt = 6, rockUntil = -1, dragX = -99, dragY = -99, dragUntil = -1, boatPull = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (ty <= H) {
            gustAt = t;
          } else {
            ripples.push({ x: tx, y: ty, t0: t });
            if (ripples.length > 6) ripples.shift();
            if (Math.abs(tx - bx) < 9 && Math.abs(ty - by) < 6) {
              rockUntil = t + 2.0;
            } else {
              // Leaping silver trout at tapped water!
              splashes.push({ x: tx, y: ty, t0: t, dir: tx < 25 ? 1 : -1 });
              if (splashes.length > 4) splashes.shift();
            }
          }
        }
        if (g.input.down && g.input.inside) {
          dragX = g.input.x * n; dragY = g.input.y * n; dragUntil = t + 1.2;
          if (Math.abs(dragX - bx) < 12 && Math.abs(dragY - by) < 10) boatPull = clamp((dragX - bx) * 0.25, -2.5, 2.5);
        } else {
          boatPull *= 0.85;
        }

        d.set(bg.d);
        for (const [sx, sy, ph] of stars) if (Math.sin(t * 1.4 + ph) > -0.3) put(g, sx, sy, WHITE);
        // Drifting clouds
        for (const c of clouds) {
          const x0 = ((c.x + t * c.v) % (n + 20)) - 10;
          for (let y = Math.max(0, Math.floor(c.y - 2)); y <= c.y + 1; y++) for (let x = Math.max(0, Math.floor(x0 - c.w / 2)); x <= Math.min(n - 1, Math.ceil(x0 + c.w / 2)); x++) {
            if (y >= rg.top[x]) continue;
            const ex = Math.abs(x + 0.5 - x0) / (c.w / 2), ey = (y + 0.5 - c.y) / 2;
            if (ex * ex + (ey < 0 ? ey * ey * 2.2 : 0) > 1 || ey > 0.6) continue;
            d[y * n + x] = ey < -0.5 ? CW[2] : ey < 0.1 ? CW[1] : CW[0];
          }
        }

        // Fast water reflection with organic breeze + interactive concentric ripples + drag wake!
        const per = 11, gt = Math.min((t - 6 + per * 10) % per, t - gustAt >= 0 ? t - gustAt : 99);
        const gx = gt / 4 * (n + 30) - 15, gustOn = gt < 4.5, t55 = t * 5.5, t5 = Math.floor(t * 5), t3 = t * 3;
        const nRip = [];
        for (let ri = 0; ri < ripples.length; ri++) {
          const r = ripples[ri], age = t - r.t0;
          if (age >= 0 && age < 2.4) {
            const rad = 1.5 + age * 8.5, rMax = rad + 2.0, rMin = Math.max(0, rad - 2.0);
            nRip.push({ x: r.x, y: r.y, rad, rMax, rMax2: rMax * rMax, rMin2: rMin * rMin, fade: 1 - age / 2.4 });
          }
        }
        const rLen = nRip.length;
        const hasDragWake = dragUntil > t && dragY > H;
        const MOON_COL = hx('#eef6ff');
        for (let y = H + 1; y < n; y++) {
          const dd = y - H, sy = clamp(Math.round(H - dd * 1.18), 0, H - 1), wk = clamp(0.18 + dd * 0.022, 0.18, 0.54);
          const waterCol = W[clamp(1 + (dd / 5 | 0), 1, 4)], row = y * n, yEven = !(y & 1), yOdd = y & 1;
          const y3t5 = y * 3 + t5, y19t = y * 1.9 + t55, dragDy = hasDragWake ? (y - dragY) * 1.9 : 99, dragDy2 = dragDy * dragDy, dragYOk = hasDragWake && dragDy2 < 42.25;
          const dragSin = dragYOk ? Math.sin(y * 2 + t * 9) : 0;
          for (let x = 0; x < n; x++) {
            const idx = row + x; if (!lakeMask[idx]) continue;
            const band = gustOn ? clamp(1 - Math.abs(x - gx + dd * 0.6) / 9, 0, 1) : 0;
            let wob = band > 0 ? Math.round(Math.sin(y19t + x * 0.15) * (1 + band * 2.0)) : 0;
            let glint = 0;
            for (let ri = 0; ri < rLen; ri++) {
              const rp = nRip[ri], dx = x - rp.x, dy = (y - rp.y) * 2.1, d2 = dx * dx + dy * dy;
              if (d2 >= rp.rMax2 || d2 <= rp.rMin2) continue;
              const dr = Math.abs(Math.sqrt(d2) - rp.rad);
              if (dr < 2.0) {
                const str = (1 - dr * 0.5) * rp.fade;
                wob += Math.round((dx < 0 ? -1 : 1) * str * 3);
                if (dr < 1.0 && str * 0.8 > glint) glint = str * 0.8;
              }
            }
            if (dragYOk) {
              const dx = x - dragX, d2 = dx * dx + dragDy2;
              if (d2 < 42.25) {
                const ds = 1 - Math.sqrt(d2) / 6.5;
                wob += Math.round(dragSin * ds * 3);
                if (ds * 0.7 > glint) glint = ds * 0.7;
              }
            }
            const sx = clamp(x + wob, 0, n - 1), syy = clamp(sy + (band > 0.4 && yOdd ? 1 : 0), 0, H - 1);
            let c = mix(d[syy * n + sx], waterCol, wk);
            if (glint > 0.15) c = mix(c, SKY[5], glint);
            else if (band > 0.28 && yEven && ((x + y3t5) % 6) < 3) c = mix(c, SKY[5], 0.52 * band);
            if (TI.night && Math.abs(x - moonX) <= 2 && ((y + Math.floor(t3 + x)) % 3 === 0)) c = mix(c, MOON_COL, 0.65);
            d[idx] = c;
          }
        }

        // Boat, islet & post reflections
        if (viewName === 'Island Tarn') {
          for (let y = 24; y <= 33; y++) for (let x = 27; x <= 39; x++) {
            const c = JL.d[y * n + x]; if (!c) continue;
            const ry = 34 + (33 - y);
            if (ry < n && lakeMask[ry * n + x]) d[ry * n + x] = mix(c, W[1], 0.52);
          }
        }
        const rock = rockUntil > t ? Math.round(Math.sin(t * 15) * 1.1) : 0;
        const bob = (Math.sin(t * 0.9) > 0.6 ? 1 : 0) + rock;
        const curBx = Math.round(bx + boatPull);
        for (let y = -4; y <= 2; y++) for (let x = -7; x <= 7; x++) {
          const c = boat.layer.d[(boat.oy + y) * 26 + (boat.ox + x)]; if (!c) continue;
          const ry = by + 3 + (2 - y) + bob, rx = curBx + x;
          if (rx >= 0 && rx < n && ry >= 0 && ry < n && lakeMask[ry * n + rx]) d[ry * n + rx] = mix(c, W[1], 0.55);
        }
        for (const px of posts) for (let k = 1; k <= 3; k++) {
          const ry = postBot + k; if (ry < n && lakeMask[ry * n + px]) d[ry * n + px] = mix(WD[1], W[1], 0.3 + k * 0.15);
        }

        // Gliding swan
        if (hasSwan) {
          const swx = ((t * 1.4 + 14) % 34) + 8, swy = H + 5;
          if (lakeMask[swy * n + Math.round(swx)]) {
            put(g, swx, swy, WHITE); put(g, swx - 1, swy, CW[1]); put(g, swx + 1, swy - 1, WHITE); put(g, swx + 2, swy - 1, hx('#e89438'));
            put(g, swx - 2, swy + 1, SKY[5]);
          }
        }
        // Stamp pre-baked jetty/cabin/islet + boat in ~0.015 ms!
        stampLayer(g, jettyStamp);
        blitStamp(g, boat.stamp, curBx, by + bob);
        if (ropeA && ropeB) line(g, ropeA[0] + Math.round(boatPull), ropeA[1] + bob, ropeB[0], ropeB[1], WD[4]);
        // Warm dusk/night lantern glow
        if (lanternPt) {
          put(g, lanternPt[0], lanternPt[1], LAMP[4]);
          glow(g, lanternPt[0], lanternPt[1], 6, LAMP[2], 3, 0.38);
        }
        // Leaping silver trout splash!
        for (const sp of splashes) {
          const age = t - sp.t0; if (age < 0 || age > 1.1) continue;
          const u = age / 0.8;
          if (u <= 1) {
            const fx = sp.x + sp.dir * (u - 0.5) * 7, fy = sp.y - Math.sin(u * Math.PI) * 5.5;
            put(g, fx, fy, WHITE); put(g, fx - sp.dir, fy + (u < 0.5 ? 1 : -1), SKY[4]);
          }
          if (age < 0.35 || age > 0.7) {
            put(g, sp.x - 1, sp.y - 1, WHITE); put(g, sp.x + 1, sp.y - 1, WHITE);
          }
        }
        // Nodding wildflowers / autumn reeds
        for (const f of flowers) {
          const sw = Math.sin(t * 1.4 + f.ph) > 0.7 ? 1 : 0, { x, y } = f;
          put(g, x, y, GR[0]); put(g, x, y - 1, GR[1]);
          if (shoreName === 'Autumn Reeds') {
            put(g, x + sw, y - 2, f.c[0]); put(g, x + sw, y - 3, f.c[1]);
          } else {
            const bx2 = x + sw, by2 = y - (f.big ? 3 : 2);
            put(g, bx2, by2, f.c[1]); put(g, bx2 + 1, by2, f.c[1]); put(g, bx2, by2 + 1, f.c[0]); put(g, bx2 + 1, by2 + 1, f.c[1]);
            if (f.big) { put(g, bx2, by2 - 1, f.c[1]); put(g, bx2 - 1, by2, f.c[0]); }
          }
        }
        // Rare Find bespoke additions (standard Alpine Lake only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Alpine Rainbow: shimmering rainbow arc arching over the mountain range + mirrored reflection in the lake!
          const rcx = 25, rcy = H, R0 = 19;
          const RCOLS = [hx('#f46658'), hx('#fad04a'), hx('#68d46c'), hx('#5ea8f8')];
          const al = 0.44 + 0.1 * Math.sin(t * 2.0);
          for (let i = 0; i <= 28; i++) {
            const ang = Math.PI + (i / 28) * Math.PI;
            const cs = Math.cos(ang), sn = Math.sin(ang);
            for (let b = 0; b < 4; b++) {
              const rx = Math.round(rcx + cs * (R0 - b)), ry = Math.round(rcy + sn * (R0 - b) * 0.85);
              if (rx >= 0 && rx < n && ry >= 0 && ry < H) d[ry * n + rx] = mix(d[ry * n + rx], RCOLS[b], al);
              const my = Math.round(H + (H - ry) * 0.72);
              if (rx >= 0 && rx < n && my > H && my < n && lakeMask[my * n + rx]) {
                d[my * n + rx] = mix(d[my * n + rx], RCOLS[b], al * 0.55);
              }
            }
          }
        } else if (rf.tier === 2) {
          // Secret · Lake Loon: checkered black-and-white alpine loon with crimson eye gliding & diving across the mirror water!
          const lx = Math.round(10 + ((t * 2.2) % 30));
          const ly = H + 6;
          const diving = (t % 7.0) > 5.8;
          if (diving) {
            const dr = 1 + Math.round(((t % 7.0) - 5.8) * 3.5);
            for (let q = -dr; q <= dr; q += Math.max(1, dr)) {
              const rx = lx + q;
              if (rx >= 0 && rx < n && lakeMask[ly * n + rx]) d[ly * n + rx] = WHITE;
            }
          } else if (lx > 2 && lx < n - 4 && lakeMask[ly * n + lx]) {
            const blk = hx('#141c24'), grn = hx('#1e4438');
            // Wake trail
            for (let q = 1; q <= 4; q++) if (lx - q >= 0 && lakeMask[ly * n + lx - q]) d[ly * n + lx - q] = mix(d[ly * n + lx - q], SKY[5], 0.6 - q * 0.12);
            // Checkered back & neck collar
            rect(g, lx - 2, ly - 1, 5, 2, blk);
            put(g, lx - 1, ly - 1, WHITE); put(g, lx + 1, ly - 1, WHITE); // checkered back spots
            put(g, lx + 2, ly - 2, WHITE); // white neck ring
            put(g, lx + 2, ly - 3, grn); put(g, lx + 3, ly - 3, grn); // head
            put(g, lx + 3, ly - 3, hx('#e83830')); // signature crimson loon eye
            put(g, lx + 4, ly - 3, hx('#2c343e')); // sleek beak
          }
        }
      };
    },
  });
})();

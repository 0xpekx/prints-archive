// Daily issue: from collections-replacements/lab/public/js/p111-shops.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Shops: little made-up shops seen close over the counter, as chunky pixel art (Daily issue lab). A
// cheesemonger wiring a slice off a big wheel, a fishmonger's slab on crushed ice, an old sweet shop's tall jars. Each
// scene has one light in it, and the thing being sold is what that light falls on.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Shops' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X, hx = K.hx, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = (a, b) => Math.sqrt(a * a + b * b);
  const ramp = a => a.map(hx);
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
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
  // a seeded choice; the opening variation keeps its home look (R is drawn either way, so later draws line up)
  const choose = (R, g, home, opts) => { const v = R.pick(opts); return g.home ? home : v; };
  // a paint under the scene's light: [deep, shade, base, lit, bright], shadows toward the ambient, lights toward the key
  const lit5 = (c, key, amb) => [mix(c, amb, 0.62), mix(c, amb, 0.34), c, mix(c, key, 0.32), mix(c, key, 0.62)];
  // light adds: brighten a colour by a share of the light's colour
  const addL = (c, l, a) => X.rgb(Math.min(255, (c & 255) + (l & 255) * a), Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * a), Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * a));
  const scaleC = (c, f) => X.rgb((c & 255) * f, (c >> 8 & 255) * f, (c >> 16 & 255) * f);
  // a stepped halo baked once (cells and weights), laid on at any strength; sy squashes it
  function halo(n, cx, cy, r, steps = 3, sy = 1) {
    const idx = [], w = [];
    for (let y = Math.max(0, Math.floor(cy - r * sy)); y <= Math.min(n - 1, Math.ceil(cy + r * sy)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
      const v = 1 - hyp(x + 0.5 - cx, (y + 0.5 - cy) / sy) / r;
      if (v > 0) { idx.push(y * n + x); w.push(Math.ceil(v * steps) / steps); }
    }
    return { idx: Int32Array.from(idx), w: Float32Array.from(w) };
  }
  const shineAdd = (d, H, col, a) => { const { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = addL(d[idx[k]], col, w[k] * a); };
  // mirror a finished frame left to right (layouts are planned one way, then flipped on some prints)
  function mirror(g) { const { n, d } = g; for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[o + x]; d[o + x] = d[o + n - 1 - x]; d[o + n - 1 - x] = a; } } }
  // taps and pointer in grid cells, flipped when the frame is mirrored
  const tapsOf = (g, flip) => g.input.taps().map(p => ({ x: (flip ? 1 - p.x : p.x) * g.n, y: p.y * g.n }));
  const ptrOf = (g, flip) => ({ x: (flip ? 1 - g.input.x : g.input.x) * g.n, y: g.input.y * g.n });

  // skin tones in the mid values (a pale face under a light hat reads as a skull in greyscale): [shade, base, lit]
  const SKINS = [['#8a5440', '#b07258', '#cc8e6c'], ['#5e382a', '#86533c', '#a46a4c'], ['#94604a', '#b88062', '#d29a78'], ['#74503a', '#9c6c4c', '#ba8662']];
  const HAIRS = ['#2a1a16', '#4a2e1e', '#6a6a72', '#1c1820', '#7a4a26', '#a8a0a0'];
  // A shopkeeper behind the counter, drawn into layer L (committed with an ink outline): head top at `top`, chest down
  // to `bot`. o: sk [shade, base, lit], hair, style ('short' | 'bun' | 'cap' | 'bald'), cap colour, shirt and apron
  // ramps (5), stripe colour for a striped apron, tache, blink
  function keeper(L, cx, top, bot, o) {
    const sk = o.sk, sh = o.shirt, ap = o.apron;
    for (let y = top + 8; y < bot; y++) {
      const w = y === top + 8 ? 5 : 6;
      for (let x = cx - w; x < cx + w; x++) {
        let c = x === cx - w ? sh[3] : x === cx + w - 1 ? sh[1] : sh[2];
        const bib = y >= top + 9 && x >= cx - 3 && x < cx + 3, skirt = y >= top + 12 && x >= cx - 5 && x < cx + 5;
        if (ap && (bib || skirt)) {
          const e = x - (cx - (skirt ? 5 : 3)), last = x === cx + (skirt ? 4 : 2);
          c = o.stripe && ((x - cx + 20) % 3 !== 1) ? o.stripe : e === 0 ? ap[3] : last ? ap[1] : ap[2];
          if (y === top + 9 && !skirt) c = ap[3];
        }
        put(L, x, y, c);
      }
    }
    if (ap) { put(L, cx - 4, top + 8, ap[2]); put(L, cx + 3, top + 8, ap[1]); }
    rect(L, cx - 1, top + 7, 2, 1, sk[0]);
    // the head: 6 x 7, round corners, lit from the left
    for (let r = 0; r < 7; r++) for (let q = -3; q < 3; q++) {
      if ((r === 0 || r === 6) && (q === -3 || q === 2)) continue;
      put(L, cx + q, top + r, q === -3 ? sk[2] : q === 2 || r === 6 ? sk[0] : sk[1]);
    }
    const hair = o.hair;
    if (o.style === 'cap') { rect(L, cx - 3, top - 1, 6, 2, o.cap[2]); put(L, cx - 3, top - 1, o.cap[3]); rect(L, cx - 4, top + 1, 8, 1, o.cap[1]); }
    else if (o.style === 'bald') { put(L, cx - 3, top + 2, hair); put(L, cx + 2, top + 2, hair); put(L, cx - 3, top + 3, hair); put(L, cx + 2, top + 3, hair); }
    else {
      rect(L, cx - 3, top, 6, 2, hair); put(L, cx - 2, top - 1, hair); put(L, cx - 1, top - 1, hair); put(L, cx, top - 1, hair); put(L, cx + 1, top - 1, hair);
      put(L, cx - 3, top + 2, hair); put(L, cx + 2, top + 2, hair); put(L, cx - 2, top, mix(hair, WHITE, 0.25));
      if (o.style === 'bun') { rect(L, cx - 1, top - 3, 3, 2, hair); put(L, cx - 1, top - 3, mix(hair, WHITE, 0.25)); }
    }
    const eye = o.blink ? sk[0] : hx('#1c1418');
    put(L, cx - 2, top + 3, eye); put(L, cx + 1, top + 3, eye);
    put(L, cx - 3, top + 4, mix(sk[2], hx('#e07a6a'), 0.35));
    if (o.tache) rect(L, cx - 2, top + 5, 4, 1, hair); else put(L, cx, top + 5, sk[0]);
  }
  // an arm from shoulder to hand: sleeve, then forearm, then a 2 x 2 hand
  function arm(g, sx, sy, ex, ey, sleeve, sk, roll = 0.45) {
    const mx = Math.round(sx + (ex - sx) * roll), my = Math.round(sy + (ey - sy) * roll);
    K.thick(g, sx, sy, mx, my, 2, sleeve); K.thick(g, mx, my, ex, ey, 2, sk[1]);
    rect(g, Math.round(ex) - 1, Math.round(ey) - 1, 2, 2, sk[2]); put(g, Math.round(ex), Math.round(ey), sk[1]);
  }

  // ------------------------------------------------------------------ Cheese Shop
  // paste and rind ramps under a warm lamp: paste [deep, shade, base, lit, bright], rind [deep, shade, base, lit]
  const CHEESES = {
    Holey: { paste: ['#a8782a', '#d0a23c', '#ecc456', '#fadc80', '#fff2bc'], rind: ['#7a5a1c', '#b08a32', '#d6b04a', '#ecce72'], mark: 'holes' },
    Blue: { paste: ['#9a9480', '#c8c0a2', '#e6dec2', '#f6f0da', '#fffcf0'], rind: ['#5c5648', '#8a806a', '#ada28a', '#cac0a6'], mark: 'veins', vein: ['#2a4462', '#46668a'] },
    Orange: { paste: ['#963e18', '#c85a26', '#e87a30', '#f89c50', '#ffc486'], rind: ['#6a2e12', '#984218', '#b85a24', '#d6783a'], mark: 'cracks' },
    Rinded: { paste: ['#ae9658', '#d6be74', '#ecd894', '#f8eab4', '#fff8dc'], rind: ['#3e2a1c', '#62442a', '#84623c', '#a88252'], mark: 'none' },
  };
  const APRONS = { Green: '#3a7050', Navy: '#30406e', Burgundy: '#7a2e3a', Mustard: '#b08a2a' };
  const WALLS = { Sage: '#56705c', Teal: '#3e6670', Cream: '#9c8c6c', Brick: '#7a4a3a' };
  // marks on a cut face, local cell (x, y): returns a paste index or a vein colour, or -1 for plain
  function markOf(C, x, y, sd) {
    if (C.mark === 'holes') {
      const gx = Math.floor(x / 5), gy = Math.floor(y / 4), h = K.hash(gx, gy, sd);
      if (h < 0.62) {
        const hx0 = gx * 5 + 1 + (K.hash(gx, gy, sd + 1) * 2 | 0), hy0 = gy * 4 + (K.hash(gx, gy, sd + 2) * 2 | 0), w = h < 0.3 ? 3 : 2;
        if (x >= hx0 && x < hx0 + w && y >= hy0 && y < hy0 + 2) return y === hy0 ? 0 : 1;
        if (y === hy0 + 2 && x >= hx0 && x < hx0 + w) return 3;
      }
      return -1;
    }
    if (C.mark === 'veins') {
      const a = Math.floor((x + y) / 3), b = Math.floor((x - y + 40) / 5);
      if (K.hash(a, b, sd) < 0.38 && (x + y) % 3 !== 2) return K.hash(a, b, sd + 3) < 0.5 ? 10 : 11;
      return -1;
    }
    if (C.mark === 'cracks') { if (K.hash(x >> 2, y, sd) < 0.12 && (x & 3) !== 3) return 1; return -1; }
    return -1;
  }
  const pasteAt = (C, x, y, sd, base) => { const m = markOf(C, x, y, sd); return m === 10 ? hx(C.vein[0]) : m === 11 ? hx(C.vein[1]) : m >= 0 ? C.P[m] : C.P[base]; };

  // ------------------------------------------------------------------ Fishmonger
  // fish under daylight: back, side, belly, fin; stripes, spots, stripe or sheen on the back
  const FISH = {
    Mackerel: { back: ['#142c3c', '#244e60', '#3a7482'], side: ['#9ab4bc', '#cce0e4'], belly: '#eef6f4', fin: '#2e4e58', mark: 'bars' },
    Bream: { back: ['#44526a', '#5e6e88', '#7c8ea8'], side: ['#c2a8aa', '#e4d0d0'], belly: '#f8eeec', fin: '#6c6e8a', mark: 'none' },
    Mullet: { back: ['#7c2620', '#ac4238', '#d26250'], side: ['#e08c78', '#f4b6a4'], belly: '#fae4d8', fin: '#b45844', mark: 'none' },
    Cod: { back: ['#4a422e', '#6c6244', '#8e845e'], side: ['#b2a88c', '#d4ccb0'], belly: '#f0eadc', fin: '#6a6044', mark: 'spots' },
    Bass: { back: ['#323d4c', '#4c586a', '#6a7a8c'], side: ['#aab6c2', '#d4dce4'], belly: '#f2f4f6', fin: '#525e6e', mark: 'line' },
    Salmon: { back: ['#2c4252', '#446072', '#648294'], side: ['#dc8c7e', '#f4b0a2'], belly: '#fae6de', fin: '#486070', mark: 'spots' },
    Dorado: { back: ['#1e5a54', '#2e8878', '#4cb096'], side: ['#e4b644', '#fae07c'], belly: '#fff6c4', fin: '#287a6a', mark: 'bars' },
  };
  const LOBSTERS = {
    Red: ['#4a120e', '#7e2216', '#b83822', '#e45e38', '#ff9a6a'],
    Blue: ['#10183a', '#1e2c58', '#2c4880', '#4a6aa8', '#8aa8d8'],
    Crab: ['#581e10', '#8c3418', '#c85424', '#ee7c3e', '#ffb678'],
    Octo: ['#3c1638', '#6a2658', '#9c3e74', '#ce6292', '#f49ab8'],
  };
  const STRIPES = { Blue: '#2e4e8e', Green: '#2e6a4a', Red: '#a83a34', Navy: '#20284a', Oilskin: '#d49a24' };
  const DAYS = {
    Bright: { sky: ['#8ac4ec', '#a6d4f2', '#c4e4f6'], sea: ['#2e6a9a', '#4a8ab4', '#a8d4ec'], key: '#fff6e4', amb: '#3a4e66' },
    Sunset: { sky: ['#c8564c', '#ec885a', '#fcc884'], sea: ['#4e3c6e', '#7e5a82', '#fcc884'], key: '#ffe0b0', amb: '#362e4e' },
    Squall: { sky: ['#526274', '#6c7c8e', '#8c9aa8'], sea: ['#2e4254', '#445c70', '#7e94a4'], key: '#ffe8b8', amb: '#2c3846' },
    Fog: { sky: ['#aeb8c2', '#c4ccd4', '#dce2e8'], sea: ['#6c8090', '#889aa8', '#bcc8d2'], key: '#f2f4f6', amb: '#424e5a' },
    'Night Catch': { sky: ['#0c1630', '#162448', '#243662'], sea: ['#0c1c34', '#183254', '#48688c'], key: '#ffd280', amb: '#182238' },
  };
  const GULL = K.spr(['....hh..', '...hhhey', '...hhh..', 'gggghhh.', 'kgggghhh', '.kggghh.', '..hhhh..', '...l.l..']);
  const GULL_PECK = K.spr(['........', '........', '....hh..', 'gggghhhe', 'kgggghhy', '.kggghh.', '..hhhh..', '...l.l..']);
  const GULL_HOP = K.spr(['.k..hh..', 'kggghhey', '.ggghhh.', '..gghhh.', '...hhhh.', '....l.l.', '........', '........']);
  const FLY = [K.spr(['k......k', '.hhh.hhh', '...hh...']), K.spr(['........', 'hhhhhhhh', 'k..hh..k'])];

  // Shared fishmonger slab creatures: fish, lobster, king crab, oysters, curled octopus
  function drawFishBody(L, f, lift, sq, INK, opts) {
    const [x0, cy0, len, ht, C, right] = f, cy = cy0 - lift, a = Math.abs(sq), inv = sq < 0;
    const pulse = opts && opts.pulse || 0, glowC = opts && opts.glow, cyber = opts && opts.cyber, optic = opts && opts.optic;
    const glow2 = opts && opts.glow2 || glowC;
    for (let i = 0; i < len; i++) {
      const u = i / (len - 1), x = right ? x0 + len - 1 - i : x0 + i, tail = u > 0.76;
      const prof = tail ? 0.24 + 0.76 * (u - 0.76) / 0.24 : Math.pow(Math.sin(Math.PI * Math.min(1, (u + 0.12) / 0.94)), 0.6);
      const hh = Math.max(0.7, ht / 2 * prof * a);
      for (let y = Math.round(cy - hh); y < Math.round(cy + hh); y++) {
        let v = (y + 0.5 - cy) / hh; if (inv) v = -v;
        if (tail && u > 0.87 && Math.abs(v) < 0.5 * (u - 0.87) / 0.13) continue;
        let c;
        if (optic) {
          const edge = Math.abs(v) > 0.7 || (tail && u > 0.88);
          const spine = !tail && u > 0.18 && Math.abs(v + 0.04) < 0.22;
          const rib = !tail && u > 0.24 && (i % 4 === 0) && Math.abs(v) < 0.72;
          const pkt = spine && (((i + Math.floor(pulse * 12)) % 9) < 2);
          c = pkt ? WHITE : spine ? glowC : edge ? glow2 : rib ? C.back[2] : (v < 0 ? C.back[0] : C.back[1]);
        } else {
          if (tail) c = v < -0.25 ? C.back[1] : C.fin;
          else if (v < -0.38) {
            c = C.back[v < -0.78 ? 0 : 1];
            if (C.mark === 'bars' && ((i + Math.round(v * 2.5)) % 3 === 0) && u > 0.22) c = INK;
            if (C.mark === 'spots' && K.hash(i, y, 3) < 0.28 && u > 0.2) c = C.back[0];
          } else if (v < -0.08) c = C.back[2];
          else if (v < 0.42) c = v < 0.12 ? C.side[1] : C.side[0];
          else c = C.belly;
          if (C.mark === 'line' && Math.abs(v + 0.04) < 0.18 && u > 0.2) c = C.side[1];
          if (!tail && u > 0.2 && u < 0.24 && Math.abs(v) < 0.68) c = C.back[0];
          if (cyber) {
            if (!tail && u > 0.24 && (i % 5 === 0) && Math.abs(v) < 0.65) c = INK;
            if (!tail && u > 0.22 && Math.abs(v + 0.06) < 0.2) c = ((i + Math.floor(pulse * 6)) % 4 === 0) ? WHITE : glowC;
            else if (!tail && v < -0.52 && v > -0.82 && u > 0.22) c = C.side[1];
            else if (!tail && v > 0.55) c = C.back[0];
            if (tail && u > 0.86) c = glowC;
          } else if (glowC && !tail && u > 0.22 && ((Math.abs(v + 0.12) < 0.18 && ((i + Math.round(pulse * 5)) % 3 === 0)) || (u > 0.72 && Math.abs(v) < 0.25))) c = glowC;
        }
        put(L, x, y, c);
      }
      if (!tail && a > 0.5 && u > 0.35 && u < 0.58) put(L, x, Math.round(cy - hh) - 1, (optic || cyber || (glowC && (i & 1))) ? glowC : C.fin);
      if (!tail && a > 0.55 && u > 0.28 && u < 0.44) put(L, x, Math.round(cy + hh * 0.35), optic ? glow2 : C.fin);
    }
    if (a > 0.5) {
      const ex = right ? x0 + len - 1 - Math.round(len * 0.1) : x0 + Math.round(len * 0.1), ey = Math.round(cy - ht * 0.12);
      put(L, ex, ey, (optic || cyber || glowC) ? (optic ? WHITE : glowC) : INK);
      put(L, ex + (right ? 1 : -1), ey, (optic || cyber || glowC) ? (optic ? glowC : WHITE) : hx('#f4f0e8'));
      if (!optic) put(L, ex, ey - 1, hx('#f4f0e8'));
    }
  }

  function drawLobster(L, cx, cy, t, lob, INK, snap, glowC) {
    const sh = (x, y, nx, ny) => (ny < -0.45 ? lob[3] : ny > 0.45 ? lob[1] : nx + ny < -0.5 ? lob[4] : lob[2]);
    for (let k = 0; k < 4; k++) K.ell(L, cx + 3.5 + k * 1.7, cy + 0.5, 1.3, 2.5 - k * 0.3, k % 2 ? sh : (x, y, nx, ny) => (ny < -0.4 ? lob[3] : lob[2]));
    X.poly(L, [cx + 9.2, cy + 0.5, cx + 12.2, cy - 2.4, cx + 12.2, cy + 3.4], lob[1]);
    for (let y = cy - 1; y <= cy + 2; y++) put(L, cx + 11, y, glowC || lob[3]);
    K.ell(L, cx, cy + 0.5, 3.6, 2.7, sh);
    rect(L, cx - 2, cy - 1, 4, 1, glowC || lob[4]);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) put(L, cx - 1 + k * 2, cy + 0.5 + s * 3.4, lob[1]);
    const nip = snap || (Math.sin(t * 1.4) > 0.68 ? 1 : 0);
    for (const s of [-1, 1]) {
      const ay = cy + 0.5 + s * 1.4;
      X.line(L, cx - 3, ay, cx - 5, ay + s * 1.4, lob[2]);
      K.ell(L, cx - 7.8, ay + s * 2.3, 2.9, 1.8, sh);
      const py = Math.round(ay + s * 2.3 - 0.5);
      put(L, cx - 10, py, 0); put(L, cx - 9, py, 0);
      if (nip) put(L, cx - 8, py, 0);
    }
    put(L, cx - 2, cy - 1, glowC || INK); put(L, cx - 2, cy + 1, glowC || INK);
  }

  function drawCrab(L, cx, cy, t, cr, INK, snap) {
    const sh = (x, y, nx, ny) => (ny < -0.35 ? cr[3] : ny > 0.45 ? cr[1] : nx + ny < -0.4 ? cr[4] : cr[2]);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const lx = cx + s * (4 + k), ly = cy + k * 1.6 - 1;
      X.line(L, cx + s * 3, cy + k - 1, lx + s * 2, ly + 1, cr[1]);
      put(L, Math.round(lx + s * 2), Math.round(ly + 2), cr[0]);
    }
    const nip = snap ? 2 : (Math.sin(t * 1.7) > 0.6 ? 1 : 0);
    for (const s of [-1, 1]) {
      X.line(L, cx + s * 3, cy - 2, cx + s * 5, cy - 4, cr[2]);
      K.ell(L, cx + s * 6, cy - 5, 2.3, 1.8, sh);
      if (nip) put(L, Math.round(cx + s * 6), Math.round(cy - 6), 0);
    }
    K.ell(L, cx, cy, 4.6, 3.2, sh);
    rect(L, cx - 2, cy - 2, 4, 1, cr[4]);
    put(L, cx - 2, cy - 3, INK); put(L, cx + 2, cy - 3, INK);
  }

  function drawOysters(L, cx, cy, t, INK, pop) {
    const sh = ramp(['#262c3a', '#464e60', '#707a8c', '#d8d4c8', '#fff8e8']);
    const pts = [[-4, 0], [2, -1], [-1, 3]];
    for (let k = 0; k < pts.length; k++) {
      const ox = cx + pts[k][0], oy = cy + pts[k][1];
      K.ell(L, ox, oy, 3.2, 2.1, (x, y, nx, ny) => (nx * nx + ny * ny > 0.52 ? (ny < 0 ? sh[2] : sh[0]) : sh[3]));
      K.ell(L, ox + 0.3, oy + 0.2, 1.6, 1.1, sh[4]);
    }
    const pGlow = pop || ((t % 2.8) < 0.5);
    put(L, cx + 2, cy - 1, pGlow ? WHITE : sh[4]);
    if (pGlow) { put(L, cx + 1, cy - 1, sh[4]); put(L, cx + 2, cy - 2, sh[4]); }
  }

  function drawOctopus(L, cx, cy, t, oc, INK, active, glowC) {
    const sh = (x, y, nx, ny) => (ny < -0.4 ? oc[3] : ny > 0.45 ? oc[1] : nx + ny < -0.45 ? oc[4] : oc[2]);
    const w = active ? 2.2 : 1.0;
    for (let k = 0; k < 5; k++) {
      const ang = -1.1 + k * 0.55;
      for (let s = 1; s <= 7; s++) {
        const tx = Math.round(cx + Math.cos(ang) * s * 1.2 + Math.sin(t * 2.4 + k * 1.3 + s * 0.5) * w * (s / 7));
        const ty = Math.round(cy + 1 + Math.sin(ang) * s * 0.8 + s * 0.45);
        put(L, tx, ty, s % 2 === 0 ? oc[3] : oc[2]);
        if (s === 4 || s === 6) put(L, tx, ty + 1, glowC || oc[4]);
      }
    }
    K.ell(L, cx, cy - 1, 3.6, 3.1, sh);
    put(L, cx - 2, cy - 2, oc[4]);
    put(L, cx - 1, cy, glowC || INK); put(L, cx + 1, cy, glowC || INK);
  }

  // Crushed ice baker for standard slab
  function bakeIce(bg, n, WB, SL, ICE, steel, seed) {
    for (let y = WB; y < SL; y++) for (let x = 0; x < n; x++) {
      let d1 = 9, d2 = 9, ox = 0, oy = 0;
      const gx = Math.floor(x / 4), gy = Math.floor(y / 4);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = (gx + i) * 4 + 0.8 + K.hash(gx + i, gy + j, seed) * 2.4;
        const cy = (gy + j) * 4 + 0.8 + K.hash(gx + i, gy + j, seed + 1) * 2.4;
        const dd = hyp(x + 0.5 - cx, y + 0.5 - cy);
        if (dd < d1) { d2 = d1; d1 = dd; ox = x + 0.5 - cx; oy = y + 0.5 - cy; } else if (dd < d2) d2 = dd;
      }
      const back = y < WB + 3;
      bg[y * n + x] = y === WB ? steel[2] : y === WB + 1 ? steel[0] : d2 - d1 < 0.52 ? ICE[back ? 1 : 2] : ox + oy < -1.35 ? (back ? ICE[3] : mix(ICE[3], ICE[4], 0.55)) : ox + oy > 1.35 ? ICE[2] : ICE[3];
    }
  }

  add({
    name: 'Fishmonger', countTraits: ["Stall","Apron","Rare Find"], seed: 2, sizes: [50], fps: 12,
    interactive: 'Tap fish or shellfish to flip and splash ice; tap the harbour or gull to toss a sprat; hold and drag to scatter shimmering ice crystals and lure claws.',
    recipe: "Close up over a fishmonger's counter on crushed ice: bold coastal fish and shellfish (lobster, king crab, oysters or octopus) with lemon halves and parsley, while the fishmonger wraps a parcel in paper. Different stalls open onto harbour doors, wide quay windows, striped market awnings or tiled alcoves in bright sun, sunset, squall, fog or night catch. Rare legendary editions transform the shop into a bioluminescent deep-sea trench, a rain-slicked cyber-metropolis skydeck, or an obsidian optic-fiber wharf.",
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Fishmonger', ['Deep Abyss', 'Skydeck Catch', 'Optic Wharf']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ================= LEGENDARY 0: DEEP ABYSS =================
      if (leg && leg.id === 0) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const glowK = T(g, 'Glow', LR.pick(['Abyssal Cyan', 'Jelly Violet', 'Lantern Gold', 'Coral Biolume']));
        const portK = T(g, 'Portal', LR.pick(['Sub Porthole', 'Sunken Arch', 'Coral Trench']));
        const specK = T(g, 'Specimen', LR.pick(['Lantern Fish', 'Ghost Lobster', 'Abyssal Squid']));
        T(g, 'Depth', LR.pick(['Midnight Zone', 'Hadal Shelf', 'Sunken Quay']));
        const GLOWS = {
          'Abyssal Cyan': ['#105478', '#2296be', '#58dcf0', '#c8fcff'],
          'Jelly Violet': ['#481e78', '#843ec4', '#c274f8', '#f2d0ff'],
          'Lantern Gold': ['#7a4810', '#c6821c', '#f8c242', '#fff4b4'],
          'Coral Biolume': ['#7c2038', '#c84264', '#ff7894', '#ffd2de'],
        };
        const G = ramp(GLOWS[glowK]), INK = hx('#060c1a'), deep = ramp(['#071022', '#0d1c36', '#162c4e', '#22406c', '#365a8a']);
        const brass = ramp(['#3a2a16', '#6c4e24', '#a87e3a', '#dcaf56', '#f8dc8c']);
        const basalt = ramp(['#101828', '#1a263c', '#263854', '#385072', '#527096']);
        const WB = 22, SL = 43, MX = portK === 'Coral Trench' ? 26 : 32;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < WB) {
            c = portK === 'Coral Trench' ? deep[cl(Math.floor(y / 6), 0, 3)] : ((x % 8 === 0 || y % 6 === 0) ? deep[0] : (x % 8 === 1 && y % 6 === 1) ? deep[2] : deep[1]);
          } else if (y < SL) {
            const h = K.hash(x >> 2, y >> 2, lseed);
            c = y === WB ? brass[2] : y === WB + 1 ? brass[0] : ((x + y) % 5 === 0 && h > 0.65) ? G[1] : ((x % 4 === 0 || y % 4 === 0) ? basalt[0] : h > 0.55 ? basalt[2] : basalt[1]);
          } else if (y === SL) c = brass[3];
          else if (y === SL + 1) c = brass[1];
          else c = (x % 8 === 0) ? deep[0] : deep[1];
          bg[y * n + x] = c;
        }
        // Portal backdrop
        if (portK === 'Sub Porthole') {
          K.ell(B, 10.5, 11.5, 8.2, 8.2, brass[2]);
          K.ell(B, 10.5, 11.5, 7.1, 7.1, brass[3]);
          K.ell(B, 10.5, 11.5, 6.2, 6.2, (x, y) => deep[cl(Math.floor((y - 5) / 3.5), 0, 3)]);
          for (let a = 0; a < 8; a++) { const rx = Math.round(10.5 + Math.cos(a * 0.785) * 7.2), ry = Math.round(11.5 + Math.sin(a * 0.785) * 7.2); put(B, rx, ry, brass[4]); }
        } else if (portK === 'Sunken Arch') {
          for (let y = 2; y < WB; y++) for (let x = 2; x <= 16; x++) {
            const dx = x - 9, arch = y < 9 ? (dx * dx + (y - 9) * (y - 9) <= 49) : true;
            if (!arch) continue;
            const rim = (y < 9 && dx * dx + (y - 9) * (y - 9) > 36) || x === 2 || x === 16;
            bg[y * n + x] = rim ? basalt[3] : deep[cl(Math.floor((y - 2) / 5), 0, 3)];
          }
        } else {
          // Coral Trench: glowing coral spires rising in the background
          for (const [cx, h] of [[5, 14], [12, 11], [39, 13], [45, 15]]) {
            for (let y = WB - h; y < WB; y++) { put(B, cx, y, G[0]); put(B, cx + 1, y, G[1]); if ((y + cx) % 3 === 0) put(B, cx - 1, y, G[2]); }
          }
        }
        shineAdd(bg, halo(n, 24, 32, 24, 4, 0.55), scaleC(G[2], 0.45), 0.7);
        // Crystal shards baked on obsidian slab (cleanly placed around edges so fish pop)
        for (let k = 0; k < 7; k++) {
          const cx = 2 + Math.floor(K.hash(k, 1, lseed) * 45), cy = k < 3 ? WB + 3 : SL - 3;
          put(B, cx, cy, G[2]); put(B, cx + 1, cy, G[1]); put(B, cx, cy - 1, G[3]);
        }
        const fA = { back: [deep[0], deep[1], deep[2]], side: [deep[2], G[1]], belly: G[2], fin: G[1], mark: 'line' };
        const fB = { back: [deep[0], deep[2], G[0]], side: [G[0], G[2]], belly: G[3], fin: G[2], mark: 'bars' };
        const fish = [[3, 29, 19, 7, fA, false], [17, 38, 25, 8, fB, true]];
        const lobR = [deep[0], G[0], G[1], G[2], G[3]];
        const flipAt = [-99, -99], rings = [], sparks = [];
        let ev = 0, snapAt = -99, prevDown = false;
        const lay = { n, d: new Uint32Array(n * n) };
        return (t, dt) => {
          for (const p of tapsOf(g, false)) {
            ev++;
            rings.push({ x: p.x, y: p.y, t0: t });
            if (rings.length > 5) rings.shift();
            for (let k = 0; k < 9; k++) {
              const a = K.hash(ev, k, 11) * 6.283, sp = 5 + K.hash(ev, k, 22) * 10;
              sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, life: 0.9, c: k & 1 ? G[3] : G[2] });
            }
            let hit = -1, bd = 9;
            fish.forEach((f, k) => { const dd = Math.abs(p.x - (f[0] + f[2] / 2)) / (f[2] / 2) + Math.abs(p.y - f[1]) / 4.5; if (dd < bd) { bd = dd; hit = k; } });
            if (hit >= 0) flipAt[hit] = t; else snapAt = t;
          }
          if (g.input.down && g.input.inside) {
            ev++;
            const pt = ptrOf(g, false);
            for (let k = 0; k < 2; k++) sparks.push({ x: pt.x + (K.hash(ev, k, 3) - 0.5) * 3, y: pt.y + (K.hash(ev, k, 4) - 0.5) * 3, vx: (K.hash(ev, k, 5) - 0.5) * 5, vy: -4 - K.hash(ev, k, 6) * 6, life: 0.75, c: k ? G[3] : G[2] });
            if (!prevDown) rings.push({ x: pt.x, y: pt.y, t0: t });
          }
          prevDown = g.input.down;
          while (sparks.length > 42) sparks.shift();
          d.set(bg);
          // Rising ocean bubbles & jellyfish in portal
          for (let k = 0; k < 8; k++) {
            const bx = 3 + ((K.hash(k, 7, lseed) * 44 + Math.sin(t * 1.4 + k) * 2) % 44);
            const by = (WB - 2) - ((t * (3 + k % 3) + k * 7) % (WB - 3));
            put(g, Math.round(bx), Math.round(by), k & 1 ? G[2] : G[3]);
          }
          // Glowing jellyfish drifting past portal
          const jx = 5 + ((t * 2.1 + lseed) % 10), jy = 7 + Math.sin(t * 1.7) * 2;
          if (portK !== 'Coral Trench' || jx < 16) {
            rect(g, Math.round(jx), Math.round(jy), 3, 2, G[2]); put(g, Math.round(jx) + 1, Math.round(jy), G[3]);
            put(g, Math.round(jx), Math.round(jy) + 2, G[1]); put(g, Math.round(jx) + 2, Math.round(jy) + 2, G[1]);
          }
          // Brass-helmeted deep-sea diver fishmonger with brass collar, arms & air hose
          const bob = Math.sin(t * 2) > 0 ? 1 : 0;
          X.line(g, MX + 3, 5 + bob, MX + 9, 0, brass[1]);
          lay.d.fill(0);
          for (let y = 13 + bob; y < WB + 2; y++) for (let x = MX - 6; x < MX + 6; x++) put(lay, x, y, x === MX - 6 ? deep[3] : x === MX + 5 ? deep[0] : (Math.abs(x - MX) <= 2 ? brass[2] : deep[2]));
          // Brass shoulder collar & chest rivets
          rect(lay, MX - 5, 13 + bob, 10, 2, brass[2]); rect(lay, MX - 5, 13 + bob, 10, 1, brass[3]);
          put(lay, MX - 2, 16 + bob, brass[4]); put(lay, MX + 1, 16 + bob, brass[4]);
          // Diver arms resting forward on the slab edge
          arm(lay, MX - 6, 15 + bob, MX - 9, 20 + bob, deep[3], [brass[1], brass[2], brass[3]], 0.55);
          arm(lay, MX + 5, 15 + bob, MX + 8, 20 + bob, deep[1], [brass[1], brass[2], brass[3]], 0.55);
          // Riveted brass diving helmet with cross-grilled glowing viewport
          K.ell(lay, MX - 0.5, 8.5 + bob, 4.6, 4.8, (x, y, nx, ny) => (nx + ny < -0.5 ? brass[4] : nx + ny > 0.5 ? brass[1] : brass[2]));
          K.ell(lay, MX - 0.5, 8.5 + bob, 2.5, 2.3, (x, y, nx, ny) => (nx + ny < -0.3 ? G[3] : G[2]));
          put(lay, MX - 1, 8 + bob, WHITE);
          K.commit(g, lay, INK);
          // Abyssal shellfish (ghost lobster or abyssal squid)
          lay.d.fill(0);
          if (specK === 'Abyssal Squid') drawOctopus(lay, 39, 28, t, lobR, INK, t - snapAt < 1.2, G[3]);
          else drawLobster(lay, 38, 28, t, lobR, INK, t - snapAt < 1.0, G[3]);
          K.commit(g, lay, INK);
          // Bioluminescent fish on slab
          fish.forEach((f, k) => {
            const p = cl((t - flipAt[k]) / 0.85, 0, 1), air = p > 0 && p < 1;
            const lift = air ? Math.round(Math.sin(p * Math.PI) * 6) : 0, sq = air ? Math.cos(p * Math.PI * 2) : 1;
            lay.d.fill(0);
            drawFishBody(lay, f, lift, sq, INK, { pulse: t + k * 0.7, glow: G[3] });
            K.commit(g, lay, INK);
          });
          // Sonar rings + plankton sparks
          for (let i = rings.length - 1; i >= 0; i--) {
            const age = t - rings[i].t0;
            if (age > 0.8) { rings.splice(i, 1); continue; }
            const r = 1.5 + age * 16;
            for (let a = 0; a < 16; a++) {
              const rx = Math.round(rings[i].x + Math.cos(a * 0.3927) * r), ry = Math.round(rings[i].y + Math.sin(a * 0.3927) * r * 0.7);
              put(g, rx, ry, age < 0.35 ? G[3] : G[2]);
            }
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
            if (sp.life <= 0) { sparks.splice(i, 1); continue; }
            put(g, Math.round(sp.x), Math.round(sp.y), sp.c);
          }
        };
      }

      // ================= LEGENDARY 1: SKYDECK CATCH (FUTURISTIC) =================
      if (leg && leg.id === 1) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const neoK = T(g, 'Neon', LR.pick(['Hyper Cyan', 'Laser Magenta', 'Solar Amber', 'Plasma Violet']));
        const skyK = T(g, 'Skyline', LR.pick(['Mega Spires', 'Orbital Bridge', 'Holo Towers']));
        const wthK = T(g, 'Weather', LR.pick(['Neon Downpour', 'Acid Mist', 'Lightning Storm']));
        const catK = T(g, 'Catch', LR.pick(['Chrome Tuna', 'Neon Snapper', 'Holo Squid']));
        const NEOS = {
          'Hyper Cyan':    { pri: ['#0c4c6e', '#1698be', '#46e4ff', '#d4fcff'], acc: ['#70164a', '#c8287e', '#ff5cb4', '#ffd8f0'], sky: ['#070b1c', '#0e1634', '#17254e', '#223a6c'] },
          'Laser Magenta': { pri: ['#6a124e', '#be247c', '#ff54b4', '#ffd8f0'], acc: ['#0c4c6e', '#189ac0', '#48e6ff', '#d4fcff'], sky: ['#120820', '#200f36', '#341850', '#4c226c'] },
          'Solar Amber':   { pri: ['#6e300c', '#c86416', '#ffae30', '#fff2b0'], acc: ['#0e4e5c', '#1e96a6', '#4ce0e8', '#d4fcff'], sky: ['#0b0d1e', '#16162e', '#281e38', '#422a3a'] },
          'Plasma Violet': { pri: ['#46167e', '#8432d0', '#c46cff', '#f0d8ff'], acc: ['#7c480c', '#d88818', '#ffd248', '#fff6bc'], sky: ['#09081e', '#141034', '#221a50', '#342670'] },
        };
        const NP = NEOS[neoK], PRI = ramp(NP.pri), ACC = ramp(NP.acc), SKY = ramp(NP.sky);
        const INK = hx('#060814');
        const twr = ramp(['#090e1e', '#111a30', '#1c2946', '#2e4066']);
        const chr = ramp(['#1a2438', '#3e4e6a', '#7c92b4', '#c4d8f0', '#f4faff']);
        const WB = 22, SL = 43, MX = 30;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Rain-slicked night rooftop sky & reflective carbon-metal cryo slab
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < WB) {
            const band = cl(Math.floor(y / 5.5), 0, 3);
            c = SKY[band];
            if (y > 14 && ((x + y) & 1) === 0) c = mix(c, PRI[0], 0.35);
          } else if (y < SL) {
            if (y === WB) c = PRI[2];
            else if (y === WB + 1) c = chr[1];
            else {
              const seam = (x % 12 === 0 || y === WB + 10);
              c = seam ? twr[0] : (y % 4 === 0 ? twr[2] : twr[1]);
            }
          } else if (y === SL) c = chr[4];
          else if (y === SL + 1) c = PRI[2];
          else if (y === SL + 2) c = twr[0];
          else {
            const p = x % 16;
            c = (p === 0) ? twr[0] : (y === SL + 4 && p > 2 && p < 14) ? ACC[2] : (y === SL + 5 && p > 2 && p < 14) ? ACC[0] : twr[1];
          }
          bg[y * n + x] = c;
        }
        // Far hazy megastructures
        const farBld = [[1, 8, 6], [9, 5, 7], [18, 9, 5], [35, 6, 7], [43, 4, 6]];
        for (const [bx, by, bw] of farBld) {
          rect(B, bx, by, bw, WB - by, SKY[2]);
          for (let y = by + 2; y < WB - 2; y += 3) for (let x = bx + 1; x < bx + bw - 1; x += 2) if (K.hash(x, y, lseed) > 0.4) put(B, x, y, mix(PRI[1], SKY[3], 0.4));
        }
        // Near iconic cyber-metropolis architecture per Skyline trait
        if (skyK === 'Mega Spires') {
          // Colossal tapered cyberpunk arcology + twin needle towers
          for (let y = 3; y < WB; y++) {
            const hw = Math.floor(2 + (y - 3) * 0.42);
            rect(B, 11 - hw, y, hw * 2 + 1, 1, twr[0]);
            put(B, 11 - hw, y, twr[2]);
            if (y > 6 && y % 2 === 0) for (let wx = 11 - hw + 2; wx < 11 + hw - 1; wx += 2) put(B, wx, y, (wx + y) % 4 === 0 ? PRI[2] : ACC[1]);
          }
          rect(B, 11, 1, 1, 3, chr[3]); put(B, 11, 1, ACC[3]);
          rect(B, 1, 7, 5, WB - 7, twr[0]); rect(B, 2, 9, 1, 8, PRI[2]);
          rect(B, 42, 4, 7, WB - 4, twr[0]); rect(B, 44, 6, 2, 11, ACC[2]); rect(B, 45, 2, 1, 3, chr[2]); put(B, 45, 2, PRI[3]);
        } else if (skyK === 'Orbital Bridge') {
          // Towering neon pylons + sweeping lit skyway arch across the metropolis
          rect(B, 2, 4, 5, WB - 4, twr[0]); rect(B, 3, 6, 1, 10, PRI[2]); put(B, 4, 3, ACC[3]);
          rect(B, 43, 5, 6, WB - 5, twr[0]); rect(B, 46, 7, 1, 11, ACC[2]); put(B, 45, 4, PRI[3]);
          for (let x = 0; x < n; x++) {
            const ay = Math.round(13 - Math.sin((x / n) * Math.PI) * 5);
            put(B, x, ay, PRI[2]); put(B, x, ay + 1, twr[0]); put(B, x, ay + 2, twr[1]);
            if (x % 5 === 0) put(B, x, ay - 1, ACC[3]);
          }
          rect(B, 15, 11, 6, WB - 11, twr[0]); rect(B, 17, 13, 2, 6, PRI[1]);
        } else {
          // Holo Towers: dense neon megastructures with glowing vertical billboards
          const nearT = [[0, 6, 7], [8, 4, 8], [17, 9, 6], [39, 5, 6], [46, 3, 4]];
          for (let ti = 0; ti < nearT.length; ti++) {
            const [bx, by, bw] = nearT[ti];
            rect(B, bx, by, bw, WB - by, twr[0]);
            rect(B, bx, by, 1, WB - by, twr[2]);
            for (let y = by + 2; y < WB - 2; y += 2) for (let x = bx + 2; x < bx + bw - 1; x += 2) {
              if (K.hash(x, y, lseed + ti) > 0.32) put(B, x, y, (ti & 1) ? ACC[2] : PRI[2]);
            }
          }
          // Giant vertical holo-billboards
          rect(B, 10, 6, 3, 9, PRI[1]); rect(B, 11, 7, 1, 7, PRI[3]);
          rect(B, 41, 7, 3, 8, ACC[1]); rect(B, 42, 8, 1, 6, ACC[3]);
        }
        // Overhead neon rooftop stall canopy bar
        rect(B, 0, 0, n, 2, twr[0]);
        for (let x = 2; x < n - 2; x++) if (x < 18 || x > 32) put(B, x, 2, (x < 24) ? PRI[2] : ACC[2]);
        // Wet rain-sheen horizontal neon reflections shimmering across the dark rooftop slab
        for (let y = WB + 3; y < SL - 1; y += 2) {
          const rf = (y - WB) / (SL - WB);
          for (const [rx, rw, C4] of [[4, 5, PRI], [12, 6, PRI], [24, 5, ACC], [37, 6, ACC], [44, 4, PRI]]) {
            const shift = ((y * 3 + lseed) % 3) - 1;
            for (let x = rx + shift; x < rx + rw + shift; x++) {
              if (x >= 1 && x < n - 1) bg[y * n + x] = mix(bg[y * n + x], C4[rf < 0.45 ? 2 : 1], 0.42);
            }
          }
        }
        shineAdd(bg, halo(n, 24, 24, 26, 4, 0.65), scaleC(PRI[2], 0.36), 0.65);
        shineAdd(bg, halo(n, 42, 12, 14, 3), scaleC(ACC[2], 0.36), 0.52);

        // Hover-traffic lanes baked metadata
        const cars = [];
        for (let k = 0; k < 7; k++) {
          cars.push({
            y: 5 + (k * 2) % 13,
            dir: k & 1 ? 1 : -1,
            sp: 10 + K.hash(k, 1, lseed) * 14,
            off: K.hash(k, 2, lseed) * 55,
            c: k % 3 === 0 ? ACC : PRI,
          });
        }
        const fC1 = { back: [twr[1], chr[0], chr[1]], side: [chr[1], chr[3]], belly: chr[2], fin: PRI[2], mark: 'none' };
        const fC2 = { back: [twr[0], chr[0], chr[2]], side: [chr[2], chr[4]], belly: chr[3], fin: ACC[2], mark: 'line' };
        const fish = [[3, 29, 19, 7, fC1, false], [17, 38, 25, 8, fC2, true]];
        const lobR = [twr[0], chr[1], PRI[1], PRI[2], PRI[3]];
        const crabR = [twr[0], ACC[0], ACC[1], ACC[2], ACC[3]];
        const flipAt = [-99, -99], ripples = [], sparks = [];
        let ev = 0, snapAt = -99, surgeAt = -99;
        const lay = { n, d: new Uint32Array(n * n) };
        return (t, dt) => {
          const surge = (t - surgeAt) < 1.2 ? 2.4 : 1.0;
          for (const p of tapsOf(g, false)) {
            ev++;
            if (p.y < WB) {
              surgeAt = t;
            } else {
              ripples.push({ x: p.x, y: p.y, t0: t });
              if (ripples.length > 5) ripples.shift();
              let hit = -1, bd = 9;
              fish.forEach((f, k) => { const dd = Math.abs(p.x - (f[0] + f[2] / 2)) / (f[2] / 2) + Math.abs(p.y - f[1]) / 4.5; if (dd < bd) { bd = dd; hit = k; } });
              if (hit >= 0) flipAt[hit] = t; else snapAt = t;
            }
            for (let k = 0; k < 10; k++) {
              const a = K.hash(ev, k, 19) * 6.283, sp = 6 + K.hash(ev, k, 23) * 14;
              sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, life: 0.7, c: k & 1 ? PRI[3] : ACC[3] });
            }
          }
          if (g.input.down && g.input.inside) {
            ev++;
            const pt = ptrOf(g, false);
            for (let k = 0; k < 2; k++) sparks.push({ x: pt.x + (K.hash(ev, k, 7) - 0.5) * 3, y: pt.y, vx: (K.hash(ev, k, 8) - 0.5) * 8, vy: -5 - K.hash(ev, k, 9) * 6, life: 0.55, c: k ? PRI[3] : ACC[2] });
          }
          while (sparks.length > 44) sparks.shift();
          d.set(bg);

          // Lightning flash in skyline for Lightning Storm
          if (wthK === 'Lightning Storm' && (t % 3.4) < 0.18) {
            const lx = 14 + Math.floor(K.hash(Math.floor(t / 3.4), 1, lseed) * 18);
            for (let y = 2; y < 17; y++) {
              const jx = lx + ((y & 2) ? 1 : -1);
              put(g, jx, y, WHITE); put(g, jx + 1, y, PRI[3]);
            }
          }
          // Sweeping volumetric skyline searchlight for Acid Mist
          if (wthK === 'Acid Mist') {
            const bx = 6 + Math.sin(t * 0.9) * 14;
            for (let y = 2; y < WB; y++) {
              const cx = Math.round(bx + (WB - y) * 0.75);
              for (let ox = -1; ox <= 1; ox++) {
                const xx = cx + ox;
                if (xx >= 0 && xx < n) d[y * n + xx] = addL(d[y * n + xx], PRI[2], ox === 0 ? 0.34 : 0.16);
              }
            }
          }
          // Zipping hover-traffic light trails across the metropolis!
          for (const cr of cars) {
            const raw = (cr.off + t * cr.sp * surge) % 62;
            const hx0 = cr.dir > 0 ? Math.floor(raw) - 6 : n + 5 - Math.floor(raw);
            put(g, hx0, cr.y, WHITE);
            put(g, hx0 - cr.dir, cr.y, cr.c[3]);
            put(g, hx0 - cr.dir * 2, cr.y, cr.c[2]);
            put(g, hx0 - cr.dir * 3, cr.y, cr.c[1]);
            put(g, hx0 - cr.dir * 4, cr.y, cr.c[0]);
          }
          // Hovering holo-drone beside the fishmonger
          const dy = 8 + Math.round(Math.sin(t * 2.6) * 1.3);
          rect(g, 42, dy, 4, 2, chr[2]); put(g, 43, dy, PRI[3]); put(g, 44, dy, WHITE);
          put(g, 43, dy + 2, PRI[2]); put(g, 44, dy + 3, PRI[1]);

          // Cybernetic rooftop fishmonger with glowing visor & techwear hood
          const bob = Math.sin(t * 2.1) > 0 ? 1 : 0;
          lay.d.fill(0);
          for (let y = 12 + bob; y < WB + 2; y++) for (let x = MX - 6; x < MX + 6; x++) {
            const rim = x === MX - 6 || x === MX + 5;
            put(lay, x, y, rim ? PRI[2] : (Math.abs(x - MX) <= 2 ? chr[1] : twr[1]));
          }
          rect(lay, MX - 5, 13 + bob, 10, 1, PRI[3]); // neon collar
          rect(lay, MX - 2, 16 + bob, 4, 2, ACC[2]); put(lay, MX - 1, 16 + bob, ACC[3]); // chest display
          arm(lay, MX - 6, 14 + bob, MX - 9, 20 + bob, twr[2], [chr[1], chr[2], chr[4]], 0.5);
          arm(lay, MX + 5, 14 + bob, MX + 8, 20 + bob, twr[1], [chr[1], chr[2], chr[4]], 0.5);
          // Techwear hood + glowing cyber-visor head (sleek rounded silhouette)
          rect(lay, MX - 4, 5 + bob, 8, 7, twr[1]); rect(lay, MX - 3, 4 + bob, 6, 1, twr[2]); rect(lay, MX - 2, 3 + bob, 4, 1, twr[2]);
          put(lay, MX - 4, 5 + bob, PRI[2]); put(lay, MX + 3, 5 + bob, PRI[2]);
          rect(lay, MX - 3, 7 + bob, 6, 2, PRI[2]); rect(lay, MX - 2, 7 + bob, 4, 1, WHITE); // blazing visor
          rect(lay, MX - 2, 10 + bob, 4, 1, chr[2]);
          K.commit(g, lay, INK);

          // Cyber shellfish on wet cryo slab
          lay.d.fill(0);
          if (catK === 'Holo Squid') drawOctopus(lay, 39, 28, t, lobR, INK, t - snapAt < 1.2, ACC[3]);
          else if (catK === 'Neon Snapper') drawCrab(lay, 39, 30, t, crabR, INK, t - snapAt < 1.0);
          else drawLobster(lay, 38, 28, t, lobR, INK, t - snapAt < 1.0, ACC[3]);
          K.commit(g, lay, INK);

          // Chrome & neon augmented cyber-fish
          fish.forEach((f, k) => {
            const p = cl((t - flipAt[k]) / 0.85, 0, 1), air = p > 0 && p < 1;
            const lift = air ? Math.round(Math.sin(p * Math.PI) * 6) : 0, sq = air ? Math.cos(p * Math.PI * 2) : 1;
            lay.d.fill(0);
            drawFishBody(lay, f, lift, sq, INK, { cyber: true, pulse: t + k * 0.6, glow: k ? ACC[3] : PRI[3] });
            K.commit(g, lay, INK);
          });

          // Animated diagonal neon rain streaks + wet slab splash glints
          const nRain = wthK === 'Neon Downpour' ? 18 : 11;
          for (let k = 0; k < nRain; k++) {
            const rx = (Math.floor(K.hash(k, 1, lseed) * 50) + Math.floor(t * 7)) % n;
            const ry = (Math.floor(K.hash(k, 2, lseed) * 42) + Math.floor(t * 26)) % (SL - 1);
            const rc = k % 3 === 0 ? ACC[3] : PRI[3];
            put(g, rx, ry, rc);
            if (ry + 1 < SL) put(g, rx - 1, ry + 1, k % 3 === 0 ? ACC[1] : PRI[1]);
          }
          // Tap wet-slab ripples & electric rain sparks
          for (let i = ripples.length - 1; i >= 0; i--) {
            const age = t - ripples[i].t0;
            if (age > 0.75) { ripples.splice(i, 1); continue; }
            const r = 1.5 + age * 14;
            for (let a = 0; a < 16; a++) {
              const rx = Math.round(ripples[i].x + Math.cos(a * 0.3927) * r), ry = Math.round(ripples[i].y + Math.sin(a * 0.3927) * r * 0.55);
              if (ry >= WB && ry < SL) put(g, rx, ry, age < 0.3 ? WHITE : PRI[3]);
            }
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 20 * dt; sp.life -= dt;
            if (sp.life <= 0) { sparks.splice(i, 1); continue; }
            put(g, Math.round(sp.x), Math.round(sp.y), sp.c);
          }
        };
      }

      // ================= LEGENDARY 2: OPTIC WHARF (TRON-LIKE) =================
      if (leg && leg.id === 2) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const corK = T(g, 'Core', LR.pick(['Zero Cyan', 'Solar Orange', 'Pulse Magenta', 'Cobalt Overdrive']));
        const topK = T(g, 'Topology', LR.pick(['Perspective Grid', 'Fiber Conduit', 'Hex Matrix']));
        const nodK = T(g, 'Nodes', LR.pick(['Data Packets', 'Laser Scan', 'Core Surge']));
        const catK = T(g, 'Catch', LR.pick(['Optic Mackerel', 'Vector Bream', 'Pulse Snapper']));
        const CORS = {
          'Zero Cyan':        { pri: ['#0b4668', '#1492cc', '#3ee6ff', '#d8fcff'], acc: ['#6e2808', '#cc5a14', '#ff9e2c', '#fff0b4'] },
          'Solar Orange':     { pri: ['#6b2408', '#c85212', '#ff9628', '#fff0b0'], acc: ['#0b4668', '#1492cc', '#3ee6ff', '#d8fcff'] },
          'Pulse Magenta':    { pri: ['#5c104c', '#b4228c', '#ff4cd6', '#ffd6f6'], acc: ['#0b4668', '#1898c8', '#44e8ff', '#d8fcff'] },
          'Cobalt Overdrive': { pri: ['#122874', '#265ce0', '#589eff', '#dcecff'], acc: ['#6e440a', '#c88218', '#ffd044', '#fff6bc'] },
        };
        const CP = CORS[corK], N = ramp(CP.pri), A = ramp(CP.acc);
        const INK = hx('#050712'), obs = ramp(['#060916', '#0b1024', '#121b38', '#1d2b54']);
        const WB = 22, SL = 43, MX = 31;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Pitch-dark obsidian chamber + glowing Tron perspective slab grid
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = obs[0];
          if (y < WB) {
            c = y < 8 ? obs[0] : obs[1];
          } else if (y < SL) {
            if (y === WB) c = N[3];
            else if (y === WB + 1) c = N[1];
            else {
              // Receding Tron perspective grid on obsidian slab!
              const depth = (y - WB) / (SL - WB);
              const u = (x - 25) / (0.38 + depth * 1.45);
              const vGrid = Math.abs(((u + 50) % 5) - 2.5) < 0.24;
              const hGrid = (y === WB + 4 || y === WB + 9 || y === WB + 15 || y === SL - 2);
              c = (vGrid && hGrid) ? N[3] : (vGrid || hGrid) ? N[1] : obs[0];
            }
          } else if (y === SL) c = WHITE;
          else if (y === SL + 1) c = N[2];
          else if (y === SL + 2) c = obs[0];
          else {
            // Obsidian fascia with recessed fiber-optic rails
            c = (y === SL + 4) ? N[1] : (y === SL + 6 && (x % 8 < 5)) ? A[1] : (x % 10 === 0) ? obs[2] : obs[0];
          }
          bg[y * n + x] = c;
        }
        // Distinct Tron optic-fiber backdrop architecture
        if (topK === 'Perspective Grid') {
          // Horizon laser line + receding floor/ceiling rays + concentric Tron optic-ring core on left
          const hy = 18;
          rect(B, 0, hy, n, 1, N[2]);
          for (let ray = -5; ray <= 5; ray++) X.line(B, 13, hy, 13 + ray * 9, 0, N[0]);
          for (const gy of [4, 9, 13, 16]) rect(B, 0, gy, n, 1, obs[2]);
          K.ell(B, 11.5, 10.5, 6.4, 6.4, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            return rr > 0.78 ? N[3] : rr > 0.54 ? obs[0] : rr > 0.34 ? A[2] : rr > 0.14 ? obs[1] : WHITE;
          });
          put(B, 11, 10, WHITE);
          // Crisp optic fiber leads radiating from ring core
          X.line(B, 11, 4, 11, 1, N[2]); X.line(B, 5, 10, 1, 10, N[2]); X.line(B, 18, 10, 23, 10, A[2]);
        } else if (topK === 'Fiber Conduit') {
          // Bundled curved fiber-optic strands arcing across the obsidian chamber
          for (let s = 0; s < 5; s++) {
            const col = s === 2 ? A[2] : (s & 1) ? N[2] : N[1];
            for (let x = 0; x < n; x++) {
              const cy = Math.round(3 + s * 3.4 + Math.sin(x * 0.11 + s * 0.4) * 2.5);
              if (cy >= 1 && cy < WB - 1) put(B, x, cy, col);
            }
          }
          // Vertical obsidian clamp bars with bright node joints
          for (const cx of [8, 20, 42]) {
            rect(B, cx, 1, 2, WB - 2, obs[2]);
            for (let y = 4; y < WB - 2; y += 4) put(B, cx, y, N[3]);
          }
        } else {
          // Hex Matrix: crisp glowing diamond/hex optic lattice with pulsing vertices
          for (let y = 1; y < WB - 1; y++) for (let x = 1; x < n - 1; x++) {
            const d1 = (x + y) % 8 === 0, d2 = (x - y + 64) % 8 === 0;
            if (d1 && d2) bg[y * n + x] = N[3];
            else if (d1 || d2) bg[y * n + x] = N[0];
          }
          // Central data node ring on left
          K.ell(B, 11, 10, 5.2, 5.2, (x, y, nx, ny) => (nx * nx + ny * ny > 0.65 ? A[2] : obs[0]));
          put(B, 11, 10, A[3]);
        }
        // Subtle additive glow from core & counter rail
        shineAdd(bg, halo(n, 12, 11, 16, 4), scaleC(N[2], 0.38), 0.62);
        shineAdd(bg, halo(n, 24, 32, 24, 4, 0.55), scaleC(N[2], 0.32), 0.55);

        const fO1 = { back: [obs[0], obs[1], N[1]], side: [N[1], N[2]], belly: N[3], fin: N[2], mark: 'none' };
        const fO2 = { back: [obs[0], obs[1], A[1]], side: [A[1], A[2]], belly: A[3], fin: A[2], mark: 'none' };
        const fish = [[3, 29, 19, 7, fO1, false], [17, 38, 25, 8, fO2, true]];
        const lobR = [obs[0], obs[1], N[1], N[2], N[3]];
        const octR = [obs[0], obs[1], A[1], A[2], A[3]];
        const flipAt = [-99, -99], waves = [], ribbon = [], sparks = [];
        let ev = 0, snapAt = -99, boost = 0;
        const lay = { n, d: new Uint32Array(n * n) };
        return (t, dt) => {
          boost = Math.max(0, boost - dt * 1.5);
          for (const p of tapsOf(g, false)) {
            ev++; boost = 2.6;
            waves.push({ x: p.x, y: p.y, t0: t });
            if (waves.length > 5) waves.shift();
            for (let k = 0; k < 10; k++) {
              const a = K.hash(ev, k, 31) * 6.283, sp = 7 + K.hash(ev, k, 32) * 14;
              sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.65, c: k & 1 ? WHITE : N[3] });
            }
            let hit = -1, bd = 9;
            fish.forEach((f, k) => { const dd = Math.abs(p.x - (f[0] + f[2] / 2)) / (f[2] / 2) + Math.abs(p.y - f[1]) / 4.5; if (dd < bd) { bd = dd; hit = k; } });
            if (hit >= 0) flipAt[hit] = t; else snapAt = t;
          }
          if (g.input.down && g.input.inside) {
            boost = 2.0;
            const pt = ptrOf(g, false);
            ribbon.push({ x: pt.x, y: pt.y, life: 0.7 });
          }
          while (ribbon.length > 34) ribbon.shift();
          while (sparks.length > 42) sparks.shift();
          d.set(bg);

          const spd = 1 + boost;
          // Live optic fiber pulses & mode animations
          if (nodK === 'Laser Scan') {
            const sy = Math.floor((t * 14 * spd) % (SL - 2)) + 1;
            for (let x = 0; x < n; x++) d[sy * n + x] = addL(d[sy * n + x], N[3], 0.45);
          } else if (nodK === 'Core Surge') {
            const r = ((t * 10 * spd) % 24);
            for (let a = 0; a < 20; a++) {
              const rx = Math.round(12 + Math.cos(a * 0.314) * r), ry = Math.round(11 + Math.sin(a * 0.314) * r);
              if (ry >= 1 && ry < WB) put(g, rx, ry, A[3]);
            }
          }
          // Racing light-packets along counter optic rails & vertical grid strands
          for (let k = 0; k < 5; k++) {
            const px = Math.floor((t * (14 + k * 4) * spd + k * 11) % n);
            const py = k < 2 ? WB : k < 4 ? SL : SL + 4;
            put(g, px, py, WHITE); put(g, (px - 1 + n) % n, py, k & 1 ? A[3] : N[3]); put(g, (px - 2 + n) % n, py, k & 1 ? A[2] : N[2]);
          }
          // Vertical pulsing fiber nodes along upper backdrop
          for (let k = 0; k < 6; k++) {
            const nx = 4 + k * 8, ny = 2 + Math.floor((t * 8 * spd + k * 5) % (WB - 3));
            put(g, nx, ny, k & 1 ? A[3] : N[3]);
          }

          // Tron hard-light grid fishmonger avatar (pitch-obsidian stitched with glowing neon seams)
          const bob = Math.sin(t * 2.2) > 0 ? 1 : 0;
          lay.d.fill(0);
          for (let y = 12 + bob; y < WB + 2; y++) for (let x = MX - 6; x < MX + 6; x++) {
            const edge = x === MX - 6 || x === MX + 5 || y === 12 + bob;
            put(lay, x, y, edge ? N[2] : obs[1]);
          }
          // Glowing identity disc / fiber core on chest + stitched shoulder ribs
          K.ell(lay, MX - 0.5, 16.5 + bob, 2.3, 2.3, (x, y, nx, ny) => (nx * nx + ny * ny > 0.45 ? N[3] : obs[0]));
          put(lay, MX - 1, 16 + bob, WHITE);
          X.line(lay, MX - 5, 13 + bob, MX - 2, 16 + bob, A[2]);
          X.line(lay, MX + 4, 13 + bob, MX + 1, 16 + bob, A[2]);
          // Hard-light arms with neon wrist cuffs
          arm(lay, MX - 6, 14 + bob, MX - 9, 20 + bob, obs[2], [obs[1], N[1], N[3]], 0.5);
          arm(lay, MX + 5, 14 + bob, MX + 8, 20 + bob, obs[2], [obs[1], N[1], N[3]], 0.5);
          put(lay, MX - 9, 19 + bob, WHITE); put(lay, MX + 8, 19 + bob, WHITE);
          // Sleek obsidian Tron helmet with rounded crown, glowing curved visor & edge seam
          rect(lay, MX - 3, 5 + bob, 6, 6, obs[1]);
          rect(lay, MX - 2, 4 + bob, 4, 1, N[3]);
          put(lay, MX - 3, 5 + bob, N[2]); put(lay, MX + 2, 5 + bob, N[2]);
          rect(lay, MX - 2, 7 + bob, 4, 1, WHITE); put(lay, MX - 3, 7 + bob, N[3]); put(lay, MX + 2, 7 + bob, N[3]);
          rect(lay, MX - 2, 9 + bob, 4, 1, A[2]);
          K.commit(g, lay, INK);

          // Optic-stitched shellfish on right of slab
          lay.d.fill(0);
          if (catK === 'Vector Bream') drawOctopus(lay, 39, 28, t * spd, octR, INK, t - snapAt < 1.1, A[3]);
          else if (catK === 'Pulse Snapper') drawCrab(lay, 39, 30, t * spd, lobR, INK, t - snapAt < 1.0);
          else drawLobster(lay, 38, 28, t * spd, lobR, INK, t - snapAt < 1.0, WHITE);
          K.commit(g, lay, INK);

          // Obsidian & fiber-optic stitched fish!
          fish.forEach((f, k) => {
            const p = cl((t - flipAt[k]) / 0.85, 0, 1), air = p > 0 && p < 1;
            const lift = air ? Math.round(Math.sin(p * Math.PI) * 6) : 0, sq = air ? Math.cos(p * Math.PI * 2) : 1;
            lay.d.fill(0);
            drawFishBody(lay, f, lift, sq, INK, { optic: true, pulse: t * spd + k * 0.8, glow: k ? A[3] : N[3], glow2: k ? A[2] : N[2] });
            K.commit(g, lay, INK);
          });

          // Hard-light diamond shockwaves on tap
          for (let i = waves.length - 1; i >= 0; i--) {
            const age = t - waves[i].t0;
            if (age > 0.7) { waves.splice(i, 1); continue; }
            const r = Math.round(2 + age * 20);
            const wx = Math.round(waves[i].x), wy = Math.round(waves[i].y), col = age < 0.25 ? WHITE : N[3];
            for (let k = -r; k <= r; k++) {
              const dy = r - Math.abs(k);
              put(g, wx + k, wy - dy, col); put(g, wx + k, wy + dy, col);
            }
          }
          // Live Tron light-ribbon drag trail
          for (let i = ribbon.length - 1; i >= 0; i--) {
            const rb = ribbon[i]; rb.life -= dt;
            if (rb.life <= 0) { ribbon.splice(i, 1); continue; }
            const rx = Math.round(rb.x), ry = Math.round(rb.y);
            put(g, rx, ry, rb.life > 0.4 ? WHITE : N[3]);
            put(g, rx + 1, ry, N[2]); put(g, rx, ry + 1, A[2]);
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
            if (sp.life <= 0) { sparks.splice(i, 1); continue; }
            put(g, Math.round(sp.x), Math.round(sp.y), sp.c);
          }
        };
      }

      // ================= STANDARD FISHMONGER =================
      const rf = rareOf(g, 'Fishmonger', 'Pearl Oyster', 'Harbour Puffin');
      const seed = R.int(1, 9999);
      const stallK = T(g, 'Stall', wchoose(R, g, 'Harbour Door', [['Harbour Door', 30], ['Wide Window', 26], ['Market Awning', 24], ['Tile Alcove', 20]]));
      const dayK = T(g, 'Weather', wchoose(R, g, 'Bright', [['Bright', 34], ['Sunset', 24], ['Squall', 22], ['Fog', 14], ['Night Catch', 6]]));
      const kinds = ['Mackerel', 'Bream', 'Mullet', 'Cod', 'Bass', 'Salmon'];
      const k1 = wchoose(R, g, 'Mackerel', [['Mackerel', 24], ['Mullet', 18], ['Cod', 16], ['Bass', 16], ['Salmon', 16], ['Dorado', 10]]);
      const k2a = choose(R, g, 'Bream', kinds), k2 = k2a === k1 ? kinds[(kinds.indexOf(k1) + 2) % kinds.length] : k2a;
      const three = g.home ? (R(), false) : R() < 0.42;
      const k3 = kinds[(kinds.indexOf(k2) + 1 + (R() * 3 | 0)) % kinds.length];
      T(g, 'Catch', k1 + ' & ' + k2 + (three ? '+' : ''));
      const shellK = T(g, 'Shellfish', wchoose(R, g, 'Red Lobster', [['Red Lobster', 44], ['Blue Lobster', 18], ['King Crab', 18], ['Oysters', 12], ['Octopus', 8]]));
      const apK = T(g, 'Apron', wchoose(R, g, 'Blue', [['Blue', 34], ['Green', 24], ['Red', 22], ['Navy', 14], ['Oilskin', 6]]));
      T(g, 'Rare Find', rf.label);
      const flip = g.home ? (R(), false) : R() < 0.45;
      const nFly = g.home ? (R(), 2) : R.int(1, 3), standing = g.home ? (R(), true) : R() < 0.8;
      const skin = (g.home ? (R(), SKINS[1]) : R.pick(SKINS)).map(hx), hair = hx(g.home ? (R(), HAIRS[3]) : R.pick(HAIRS));
      const style = g.home ? (R(), 'short') : R.pick(['short', 'cap', 'bun', 'bald']), tache = g.home ? (R(), false) : R() < 0.3;
      const awnCol = g.home ? '#b83c36' : R.pick(['#b83c36', '#2e5896', '#2e7652']);

      const DY = DAYS[dayK], isNight = dayK === 'Night Catch', isSquall = dayK === 'Squall', isFog = dayK === 'Fog';
      const key = hx(DY.key), amb = hx(DY.amb), INK = hx('#141c2a');
      const tile = lit5(hx(isNight ? '#4c6878' : '#94aeb8'), key, amb);
      const dado = lit5(hx(isNight ? '#1e3a56' : '#2e5a7a'), key, amb);
      const frame = lit5(hx(g.home ? '#3a6a6a' : R.pick(['#3a6a6a', '#7a3a3a', '#3a4a7a', '#6e5232'])), key, amb);
      const ICE = ramp(isNight ? ['#2e4a66', '#4c7090', '#7ca0bc', '#b6d2e4', '#e4f4fc'] : ['#5a7a94', '#8aa8be', '#b6d0de', '#dcebf2', '#eef6fa']);
      const steel = ramp(['#3a4250', '#6a7480', '#a8b2bc', '#e4eaee']);
      const sky = ramp(DY.sky), sea = ramp(DY.sea), quay = lit5(hx('#8a8478'), key, amb);
      const ap = lit5(hx(apK === 'Oilskin' ? '#e6b234' : '#e8e6e0'), key, amb), stripe = apK === 'Oilskin' ? 0 : hx(STRIPES[apK]);
      const shirt = lit5(hx(g.home ? '#3e4a5e' : R.pick(['#3e4a5e', '#5e4236', '#3a4a3a'])), key, amb);
      const cap = lit5(hx('#2a3448'), key, amb), paper = lit5(hx('#d0c6ae'), key, amb);
      const wood = lit5(hx('#785234'), key, hx('#22161a'));
      const lob = LOBSTERS[shellK === 'Blue Lobster' ? 'Blue' : shellK === 'King Crab' ? 'Crab' : shellK === 'Octopus' ? 'Octo' : 'Red'].map(hx);
      const LEM = ramp(['#9a7810', '#d4aa1e', '#f2d440', '#fff2a0']), PARS = ramp(['#1a4220', '#2a6e2e', '#4a9a3c', '#86cc5a']);
      const F = k => { const f = FISH[k]; return { back: f.back.map(hx), side: f.side.map(hx), belly: hx(f.belly), fin: hx(f.fin), mark: f.mark }; };

      // ---- Distinct structural layouts by Stall
      const WB = 22, SL = 43;
      const MX = stallK === 'Harbour Door' ? 33 : stallK === 'Tile Alcove' ? 26 : 25;
      const DX0 = stallK === 'Harbour Door' ? 1 : stallK === 'Wide Window' ? 2 : stallK === 'Market Awning' ? 2 : 3;
      const DX1 = stallK === 'Harbour Door' ? 14 : stallK === 'Wide Window' ? 47 : stallK === 'Market Awning' ? 47 : 15;
      const DT = stallK === 'Market Awning' ? 6 : 2;
      const openBot = stallK === 'Wide Window' ? 15 : WB;
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      // Base tiles & counter front
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (y < WB) {
          if (stallK === 'Tile Alcove') {
            const dia = ((x + y) % 8 === 0 || (x - y + 60) % 8 === 0);
            c = y >= WB - 3 ? (y === WB - 3 ? dado[3] : dado[2]) : dia ? dado[3] : ((x >> 2) + (y >> 2)) & 1 ? tile[3] : tile[2];
          } else {
            c = y >= WB - 3 ? (y === WB - 3 ? dado[3] : dado[2]) : (x % 5 === 4 || y % 5 === 4) ? tile[1] : (x % 5 === 0 && y % 5 === 0) ? tile[3] : tile[2];
          }
        } else if (y < SL) c = ICE[2];
        else if (y === SL) c = steel[3];
        else if (y === SL + 1) c = steel[1];
        else if (stallK === 'Market Awning' || stallK === 'Wide Window') {
          c = y === SL + 2 ? wood[0] : (x % 7 === 0) ? wood[1] : (x % 7 === 1) ? wood[3] : wood[2];
        } else {
          c = y === SL + 2 ? dado[0] : (x % 6 === 5 || (y - SL) % 3 === 2) ? dado[0] : dado[1];
        }
        bg[y * n + x] = c;
      }
      bakeIce(bg, n, WB, SL, ICE, steel, seed);

      // Harbour opening tailored to Stall
      if (stallK === 'Tile Alcove') {
        // Round brass porthole window + chalkboard menu on the right
        K.ell(B, 9, 10, 6.6, 6.6, frame[2]);
        K.ell(B, 9, 10, 5.5, 5.5, (x, y) => (y < 11 ? sky[cl(Math.floor((y - 4) / 2.6), 0, 2)] : y < 14 ? sea[1] : quay[2]));
        // Hanging chalkboard menu on right wall
        rect(B, 39, 4, 9, 11, frame[1]); rect(B, 40, 5, 7, 9, hx('#1c242c'));
        rect(B, 41, 7, 5, 1, hx('#e8e4d4')); rect(B, 41, 9, 4, 1, hx('#c8c4b4')); rect(B, 41, 11, 5, 1, hx('#e8e4d4'));
      } else {
        for (let y = DT; y < openBot; y++) for (let x = DX0; x <= DX1; x++) {
          let c;
          const rim = x === DX0 || x === DX1 || y === DT || (stallK === 'Wide Window' && (y === openBot - 1 || x === 17 || x === 33));
          const seaTop = stallK === 'Wide Window' ? DT + 8 : DT + 10;
          const quayTop = stallK === 'Wide Window' ? DT + 11 : DT + 13;
          if (rim) c = x === DX1 ? frame[1] : frame[3];
          else if (y < seaTop) c = sky[cl(Math.floor((y - DT - 1) / 3.2), 0, 2)];
          else if (y < quayTop) c = y === seaTop ? sea[2] : (x + y) % 5 === 0 ? sea[2] : sea[1];
          else c = y === quayTop ? quay[4] : (x * 3 + y) % 7 === 0 ? quay[1] : quay[2];
          bg[y * n + x] = c;
        }
        // Distant sailboat mast / harbour lighthouse in wide openings
        if (stallK === 'Wide Window' || stallK === 'Market Awning') {
          const bx = 9, by = DT + 8;
          for (let y = by - 5; y <= by; y++) put(B, bx, y, hx('#e8e6e0'));
          X.poly(B, [bx + 1, by - 5, bx + 1, by - 1, bx + 4, by - 1], hx('#f4eee2'));
          rect(B, bx - 2, by, 6, 1, hx('#a83a34'));
          // Distant lighthouse on right side of harbour
          rect(B, 42, DT + 4, 2, 5, hx('#efeae0')); put(B, 42, DT + 6, hx('#c03830')); put(B, 43, DT + 6, hx('#c03830'));
          put(B, 42, DT + 3, hx('#ffe884')); put(B, 43, DT + 3, hx('#ffe884'));
        }
        if (stallK === 'Market Awning') {
          const awR = lit5(hx(awnCol), key, amb), awW = lit5(hx('#ece6d8'), key, amb);
          for (let x = 0; x < n; x++) {
            const stripeA = ((x >> 2) & 1) === 0, R5 = stripeA ? awR : awW;
            const sc = ((x & 3) === 1 || (x & 3) === 2) ? 6 : 5;
            for (let y = 0; y < sc; y++) bg[y * n + x] = y === sc - 1 ? R5[0] : y === 0 ? R5[3] : R5[2];
          }
          rect(B, 1, 6, 2, WB - 6, wood[2]); rect(B, 47, 6, 2, WB - 6, wood[1]);
        }
      }
      // Night stars & crescent moon in opening
      if (isNight) {
        const mx = stallK === 'Tile Alcove' ? 9 : 7, my = DT + 4;
        K.ell(B, mx, my, 2.2, 2.2, hx('#fff2b8')); K.ell(B, mx + 1.2, my - 0.5, 1.8, 1.8, sky[0]);
        for (const [sx, sy] of [[4, DT + 2], [11, DT + 3], [38, DT + 3], [44, DT + 2]]) if (sx > DX0 && sx < DX1 && sy < DT + 8) put(B, sx, sy, hx('#eef4ff'));
      }
      // Light spill from harbour door / overhead lantern
      if (isNight || isSquall || stallK === 'Tile Alcove') {
        shineAdd(bg, halo(n, 24, 24, 25, 4, 0.7), scaleC(key, 0.5), isNight ? 0.85 : 0.55);
      } else {
        shineAdd(bg, halo(n, stallK === 'Harbour Door' ? DX1 + 2 : 24, WB + 4, 22, 4, 0.6), scaleC(key, 0.48), 0.52);
      }

      // Lemon halves and parsley laid on the ice
      const extra = { n, d: new Uint32Array(n * n) };
      const lemons = g.home ? [[24, 33], [11, 40], [45, 38]] : [[23 + R.int(-2, 2), 33 + R.int(-1, 1)], [11 + R.int(-2, 3), 40], [45, 37 + R.int(0, 2)]];
      for (const [lx, ly] of lemons) K.ell(extra, lx, ly, 2.7, 2.1, (x, y, nx, ny) => (nx * nx + ny * ny > 0.5 ? (ny < 0 ? LEM[2] : LEM[1]) : nx + ny < -0.2 ? LEM[3] : mix(LEM[3], WHITE, 0.4)));
      const pars = g.home ? [[22, 26], [5, 36], [42, 41]] : [[22 + R.int(-2, 2), 26], [5, 35 + R.int(-1, 1)], [41 + R.int(-2, 1), 41]];
      for (const [px, py] of pars) for (const [ox, oy, r] of [[0, 0, 1.5], [2, -1, 1.3], [1, 1.4, 1.2], [-1.4, 1, 1.1]]) K.ell(extra, px + ox, py + oy, r, r, (x, y, nx, ny) => (nx + ny < -0.4 ? PARS[3] : nx + ny > 0.5 ? PARS[1] : PARS[2]));
      K.commit(B, extra, INK);

      // Uncluttered fish + shellfish placement
      const fish = three
        ? [[2, 29, 18, 7, F(k1), false], [18, 39, 24, 8, F(k2), true], [1, 38, 15, 6, F(k3), true]]
        : [[3 + (g.home ? (R(), 0) : R.int(-1, 1)), 29, 19, 7, F(k1), false], [17 + (g.home ? (R(), 0) : R.int(-2, 2)), 38, 25, 8, F(k2), true]];
      const LBX = g.home ? (R(), 38) : R.int(37, 39), LBY = shellK === 'King Crab' ? 31 : (g.home ? (R(), 29) : R.int(28, 30));
      const C1 = F(k1);
      const flipAt = fish.map(() => -99);
      let snapAt = -99, tossAt = -99, ev = 0;
      const parts = []; // ice splashes & sparkles
      const lay = { n, d: new Uint32Array(n * n) };
      const shadowOf = (Ld, dx) => { for (let y = n - 2; y >= WB; y--) for (let x = 0; x < n - dx; x++) { const i = y * n + x; if (Ld[i] && !Ld[i + n + dx] && y < SL - 1) d[i + n + dx] = mix(d[i + n + dx], ICE[0], 0.55); } };
      const burstIce = (bx, by, count) => {
        ev++;
        for (let k = 0; k < count; k++) {
          const a = -0.3 - K.hash(ev, k, 17) * 2.5, sp = 7 + K.hash(ev, k, 23) * 14;
          parts.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, life: 0.65, c: k % 3 === 0 ? WHITE : ICE[4] });
        }
        while (parts.length > 48) parts.shift();
      };
      const gullX = stallK === 'Harbour Door' ? DX0 + 4 : stallK === 'Tile Alcove' ? 7 : 8;
      const gullY = stallK === 'Harbour Door' ? DT + 8 : stallK === 'Wide Window' ? DT + 6 : DT + 8;

      return (t, dt) => {
        const ptr = ptrOf(g, flip), down = g.input.down && g.input.inside;
        for (const p of tapsOf(g, flip)) {
          burstIce(p.x, p.y, 10);
          if (p.y < WB) {
            tossAt = t;
          } else if (hyp(p.x - LBX, p.y - LBY) < 9) {
            snapAt = t;
          } else {
            let best = -1, bd = 9;
            fish.forEach((f, k) => { const cx = f[0] + f[2] / 2, dd = Math.abs(p.x - cx) / (f[2] / 2) + Math.abs(p.y - f[1]) / 4.5; if (dd < bd) { bd = dd; best = k; } });
            if (best >= 0) flipAt[best] = t;
            else { flipAt[0] = t; snapAt = t; }
          }
        }
        if (down) {
          ev++;
          for (let k = 0; k < 2; k++) parts.push({ x: ptr.x + (K.hash(ev, k, 71) - 0.5) * 3, y: ptr.y + (K.hash(ev, k, 72) - 0.5) * 2, vx: (K.hash(ev, k, 73) - 0.5) * 8, vy: -5 - K.hash(ev, k, 74) * 7, life: 0.55, c: k ? WHITE : ICE[4] });
          while (parts.length > 48) parts.shift();
        }
        d.set(bg);
        // Weather animation in harbour opening
        if (isSquall) {
          for (let k = 0; k < 14; k++) {
            const rx = DX0 + 1 + ((k * 7 + Math.floor(t * 16)) % Math.max(2, DX1 - DX0 - 2));
            const ry = DT + 1 + ((k * 5 + Math.floor(t * 22)) % Math.max(2, openBot - DT - 2));
            if (stallK === 'Tile Alcove' && hyp(rx - 9, ry - 10) > 5) continue;
            put(g, rx, ry, ICE[4]); put(g, rx - 1, ry + 1, ICE[3]);
          }
        } else if (isFog) {
          const pulse = (Math.sin(t * 2.2) + 1) * 0.5;
          if (pulse > 0.35 && stallK !== 'Tile Alcove') {
            const lx = stallK === 'Harbour Door' ? DX0 + 8 : 42, ly = DT + 3;
            put(g, lx, ly, hx('#fff4b8')); if (pulse > 0.7) { put(g, lx - 1, ly, key); put(g, lx + 1, ly, key); }
          }
        }
        // Wheeling gulls over the harbour (crisper 8x3 silhouette)
        for (let k = 0; k < nFly; k++) {
          const sp = 2.0 + K.hash(k, 1, seed) * 1.6, span = DX1 - DX0 + 14;
          let gx = DX0 - 7 + ((t * sp + K.hash(k, 2, seed) * span) % span), gy = DT + 2 + k * 2.3 + Math.sin(t * 1.1 + k * 2) * 1.2;
          if (down && ptr.y < WB) { gx += (ptr.x - gx) * 0.25; gy += (ptr.y - gy) * 0.2; }
          const s = FLY[(t * 3.4 + k) % 2 < 1 ? 0 : 1];
          for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) {
            const ch = s.c[r * s.w + q], x = Math.round(gx) + q, y = Math.round(gy) + r;
            if (ch === 46 || x <= DX0 || x >= DX1 || y <= DT || y >= openBot - 3) continue;
            if (stallK === 'Tile Alcove' && hyp(x - 9, y - 10) > 5) continue;
            d[y * n + x] = ch === 107 ? hx('#3a3e48') : hx('#f6f6f2');
          }
        }
        // Waiting gull on the step/sill (hops when a sprat is tossed!)
        const tossP = cl((t - tossAt) / 0.85, 0, 1);
        if (standing && stallK !== 'Tile Alcove') {
          const hop = tossP > 0.55 && tossP < 0.95;
          const spr = hop ? GULL_HOP : (t % 3.1) > 2.7 ? GULL_PECK : GULL;
          K.blit(g, spr, gullX, gullY - (hop ? 2 : 0), { h: hx('#f4f4f0'), g: hx('#9aa4b0'), k: hx('#2a2a34'), e: INK, y: hx('#f0b830'), l: hx('#e08a50') });
        }
        // Overhead lamp for Night Catch / Squall / Tile Alcove
        if (isNight || isSquall || stallK === 'Tile Alcove') {
          const lx = stallK === 'Tile Alcove' ? 19 : 21;
          rect(g, lx, 0, 1, 2, steel[0]); rect(g, lx - 2, 2, 5, 1, dado[3]); rect(g, lx - 3, 3, 7, 1, dado[2]);
          rect(g, lx - 1, 4, 3, 1, hx('#fff8d4'));
        }
        // Fishmonger behind the counter wrapping a fish in paper
        const bob = (t % 2.6) < 1.3 ? 0 : 1;
        lay.d.fill(0);
        keeper(lay, MX, 3 + bob, WB + 2, { sk: skin, hair, style, cap, shirt, apron: ap, stripe, tache, blink: (t % 3.7) < 0.15 });
        K.commit(g, lay, INK);
        const BX0 = MX - 7, BX1 = MX + 6, BY = 15 + bob;
        lay.d.fill(0);
        for (let y = BY; y < BY + 5; y++) for (let x = BX0 - 4; x < BX0; x++) {
          const v = y - BY - 2, e = BX0 - x;
          if ((e === 4 && Math.abs(v) > 0) || (e === 3 && Math.abs(v) > 1)) continue;
          put(lay, x, y, v < 0 ? C1.back[2] : v === 0 ? C1.side[1] : C1.belly);
        }
        put(lay, BX0 - 3, BY + 1, INK); put(lay, BX0 - 4, BY + 2, C1.back[0]);
        for (let y = BY - 1; y < BY + 6; y++) for (let x = BX1 + 1; x <= BX1 + 3; x++) { const v = Math.abs(y - BY - 2), e = x - BX1; if (v <= e - (e === 3 && v === 0 ? 9 : 0) + (e === 1 ? 0 : 1) && !(e === 3 && v < 2)) put(lay, x, y, e === 1 ? C1.back[1] : C1.fin); }
        for (let y = BY; y < BY + 5; y++) for (let x = BX0; x <= BX1; x++) {
          if ((y === BY || y === BY + 4) && (x === BX0 || x === BX1)) continue;
          put(lay, x, y, y === BY ? paper[4] : y === BY + 4 ? paper[1] : x === BX0 ? paper[3] : (x - BX0) % 4 === 2 && y > BY + 1 ? paper[1] : paper[2]);
        }
        const fa = ((t * 0.45) % 1) * Math.PI, fx = BX0 + 3 + Math.round(6 * (1 - Math.cos(fa)) / 2), fhgt = Math.round(5 * Math.sin(fa));
        X.poly(lay, [BX0 + 2, BY + 4, BX1 - 1, BY + 4, fx + 3, BY + 4 - fhgt - 1, fx - 1, BY + 4 - fhgt - 1], paper[3]);
        K.commit(g, lay, INK);
        arm(g, MX - 5, 12 + bob, BX0 + 1, BY + 2, shirt[2], skin, 0.5);
        arm(g, MX + 4, 12 + bob, fx + 1, BY + 3 - fhgt, shirt[1], skin, 0.5);

        // Tossed sprat arcing to the gull!
        if (tossP > 0 && tossP < 0.85) {
          const u = tossP / 0.85;
          const sx = Math.round(MX - 4 + (gullX + 4 - (MX - 4)) * u);
          const sy = Math.round(14 + (gullY + 2 - 14) * u - Math.sin(u * Math.PI) * 9);
          put(g, sx, sy, WHITE); put(g, sx - 1, sy, steel[2]); put(g, sx + 1, sy, steel[1]);
        }

        // Shellfish on the ice slab (Lobster / King Crab / Oysters / Octopus)
        const snapped = (t - snapAt) < 1.1;
        lay.d.fill(0);
        if (shellK === 'King Crab') drawCrab(lay, LBX, LBY, t, lob, INK, snapped);
        else if (shellK === 'Oysters') drawOysters(lay, LBX, LBY, t, INK, snapped);
        else if (shellK === 'Octopus') drawOctopus(lay, LBX, LBY, t, lob, INK, snapped);
        else drawLobster(lay, LBX, LBY, t, lob, INK, snapped);
        shadowOf(lay.d, 1); K.commit(g, lay, INK);
        if (shellK === 'Red Lobster' || shellK === 'Blue Lobster') {
          const aim = down ? cl((ptr.y - LBY) * 0.2, -3, 3) : 0;
          for (const s of [-1, 1]) {
            const sw = Math.sin(t * (snapped ? 6 : 0.9) + s) * 2 + aim;
            X.line(g, LBX - 4, LBY + s, LBX - 7, LBY + s * 4 + sw * 0.3, lob[3]);
            X.line(g, LBX - 7, LBY + s * 4 + sw * 0.3, LBX - 12, LBY + s * 6 + sw, lob[2]);
          }
        }

        // Fish on the ice (leaping & flipping on tap, wiggling when pointer drags near)
        fish.forEach((f, k) => {
          const p = cl((t - flipAt[k]) / 0.85, 0, 1), air = p > 0 && p < 1;
          const near = down && Math.abs(ptr.x - (f[0] + f[2] / 2)) < 12 && Math.abs(ptr.y - f[1]) < 6;
          const lift = air ? Math.round(Math.sin(p * Math.PI) * 6) : near ? (Math.floor(t * 10) & 1) : 0;
          const sq = air ? Math.cos(p * Math.PI * 2) : 1;
          lay.d.fill(0);
          drawFishBody(lay, f, lift, sq, INK);
          if (!air) shadowOf(lay.d, 1);
          K.commit(g, lay, INK);
        });

        // Ice glint + live ice splash particles + pointer frost shimmer
        const gk = Math.floor(t / 1.4), gx = 4 + Math.floor(K.hash(gk, 1, seed) * 42), gy = WB + 2 + Math.floor(K.hash(gk, 2, seed) * 18);
        if ((t % 1.4) < 0.5 && (d[gy * n + gx] === ICE[3] || d[gy * n + gx] === ICE[4])) { put(g, gx, gy, WHITE); put(g, gx - 1, gy, ICE[4]); put(g, gx + 1, gy, ICE[4]); put(g, gx, gy - 1, ICE[4]); put(g, gx, gy + 1, ICE[4]); }
        if (down && ptr.y >= WB && ptr.y < SL) {
          const px = Math.round(ptr.x), py = Math.round(ptr.y);
          put(g, px, py, WHITE); put(g, px - 1, py, ICE[4]); put(g, px + 1, py, ICE[4]); put(g, px, py - 1, ICE[4]);
        }
        for (let i = parts.length - 1; i >= 0; i--) {
          const sp = parts[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 26 * dt; sp.life -= dt;
          if (sp.life <= 0) { parts.splice(i, 1); continue; }
          put(g, Math.round(sp.x), Math.round(sp.y), sp.c);
        }
        // Rare Find bespoke additions (standard Fishmonger only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Pearl Oyster: open pearlescent shell on the ice cradling a gleaming mother-of-pearl orb with twinkling sparkles!
          const ox = 28, oy = 25;
          rect(g, ox - 2, oy, 6, 3, hx('#586274'));
          rect(g, ox - 1, oy + 1, 4, 2, hx('#d8e2ec'));
          rect(g, ox - 1, oy - 1, 4, 1, hx('#7c889c'));
          // Luminous pearl in center
          const gl = Math.sin(t * 4.5) > 0.15;
          rect(g, ox, oy, 2, 2, gl ? WHITE : hx('#fff4d8'));
          put(g, ox + 1, oy + 1, hx('#f4d2e0'));
          if (gl) { put(g, ox, oy - 2, hx('#fff8cc')); put(g, ox + 2, oy - 1, WHITE); }
        } else if (rf.tier === 2) {
          // Secret · Harbour Puffin: charming black-and-white puffin with bright striped orange beak perched on the front steel rail!
          const px = 6, py = SL - 1;
          const bob = Math.sin(t * 3.8) > 0.4 ? -1 : 0;
          // Orange webbed feet on steel rail
          put(g, px, py + 1, hx('#f07c28')); put(g, px + 2, py + 1, hx('#f07c28'));
          // Plump tuxedo body & white belly
          rect(g, px - 1, py - 3 + bob, 4, 4, hx('#1c202c'));
          rect(g, px + 1, py - 2 + bob, 2, 3, WHITE);
          // Head, white cheek, eye & striped bright orange-yellow parrot beak!
          rect(g, px, py - 6 + bob, 3, 3, hx('#1c202c'));
          rect(g, px + 1, py - 5 + bob, 2, 2, WHITE);
          put(g, px + 1, py - 5 + bob, INK);
          put(g, px + 3, py - 5 + bob, hx('#f46a24')); put(g, px + 4, py - 5 + bob, hx('#ffd23c'));
          put(g, px + 3, py - 4 + bob, hx('#e04422'));
        }
        if (flip) mirror(g);
      };
    },
  });

  // ------------------------------------------------------------------ Sweet Shop
  const SWEETS = { Cherry: '#d42e3a', Orange: '#f07a24', Lemon: '#f0c82c', Lime: '#56b43c', Blueberry: '#3a74d4', Strawberry: '#ee6a9e', Violet: '#8a50c6', Mint: '#78cbb8' };
  const SWALLS = { Plum: '#4a2838', Green: '#26443a', Navy: '#262c4e', Brown: '#4a3222', Rose: '#643448' };
  const BAGS = { Red: '#c83a3a', Blue: '#3a5aa8', Green: '#3a8a4a', Pink: '#e070a0', Gold: '#d4a02c' };

  add({
    name: 'Sweet Shop', countTraits: ["Shop Style","Counter","Bag","Rare Find"], seed: 3, sizes: [50], fps: 12,
    interactive: 'Tap any jar to pop colourful sweets out into the shop; tap the brass scales to weigh and tip them; hold and drag to pour a bouncing stream of candies.',
    recipe: 'Over an old sweet shop counter: tall jars and apothecary globes line the shelves, each filled with its own bright sweets, while the shopkeeper scoops from an open jar into brass scales and tips them into a striped paper bag. Victorian shelves, apothecary arches, striped parlours and bay windows pair with lollipop crocks, gumball globes or a curious shop cat. Rare legendary editions transform the shop into a Sugar Crystal geode, a solid 24k gold Bullion Mint vault, or an Earthrise Sweets lunar crater outpost.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Sweet Shop', ['Sugar Crystal', 'Bullion Mint', 'Earthrise Sweets']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const SLOT = [[-5, 0], [-3, 0], [-1, 0], [1, 0], [3, 0], [-4, -2], [-2, -2], [0, -2], [2, -2], [-3, -4], [-1, -4], [1, -4]];
      const PAN = []; for (let u = -6; u <= 6; u++) PAN.push([u, 0, u === -6 || u === 6 ? 2 : 3]); for (let u = -5; u <= 5; u++) PAN.push([u, 1, u < -2 ? 3 : u > 2 ? 1 : 2]); for (let u = -3; u <= 3; u++) PAN.push([u, 2, u > 1 ? 0 : 1]);
      const drawSweet = (G, x, y, C, k, rb) => {
        const P5 = rb ? rb[k % rb.length] : C;
        x = Math.round(x); y = Math.round(y);
        put(G, x, y, P5[3]); put(G, x + 1, y, P5[2]); put(G, x, y + 1, P5[2]); put(G, x + 1, y + 1, P5[1]);
        if (k % 3 === 0) put(G, x, y, P5[4]);
      };
      const drawPan = (G, cx, cy, a, pile, scC, met, rb) => {
        const ca = Math.cos(a), sa = Math.sin(a), P2 = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
        for (let k = 0; k < Math.min(pile, SLOT.length); k++) { const [u, v] = SLOT[k], [x, y] = P2(u, v - 2); drawSweet(G, x, y, scC, k, rb); }
        for (const [u, v, i] of PAN) for (const du of [0, 0.5]) { const [x, y] = P2(u + du, v); put(G, Math.round(x), Math.round(y), v === 0 && u < 0 && u > -5 ? met[4] : met[i]); }
      };

      // ================= LEGENDARY 0: SUGAR CRYSTAL =================
      if (leg && leg.id === 0) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const flvK = T(g, 'Flavor', LR.pick(['Rose Quartz', 'Glacier Mint', 'Lavender Ice', 'Peach Prism']));
        const crnK = T(g, 'Crown', LR.pick(['Sugar Icicles', 'Crystal Arch', 'Prism Rays']));
        const snwK = T(g, 'Snow', LR.pick(['Prism Flakes', 'Sugar Orbs', 'Star Dust']));
        T(g, 'Sweets', LR.pick(['Rock Candy', 'Prism Drops', 'Spun Sugar']));
        const FLVS = {
          'Rose Quartz': { bg: ['#341830', '#5a2a50', '#8c4878', '#c880aa', '#f6c4dc'], gem: ['#a62c64', '#e05a94', '#ff9ec8', '#ffe4f2'], ice: ['#869ec4', '#b4cce8', '#dcf0fc', '#ffffff'] },
          'Glacier Mint': { bg: ['#122c38', '#224c5c', '#3c7a88', '#74b4be', '#bce8ec'], gem: ['#227688', '#46b2be', '#88e2e8', '#dcffff'], ice: ['#8ab2d4', '#b8d8f0', '#e0f4fc', '#ffffff'] },
          'Lavender Ice': { bg: ['#22183c', '#3e2c68', '#684ea0', '#a084d4', '#d8c8f8'], gem: ['#5e38b0', '#9668e4', '#caa2ff', '#f0e2ff'], ice: ['#9aa6d8', '#c6d0f4', '#e6ecfc', '#ffffff'] },
          'Peach Prism': { bg: ['#3a2022', '#643836', '#9a5a4e', '#d6907c', '#fcd0bc'], gem: ['#b84a34', '#ec7c58', '#ffb48c', '#ffe8d4'], ice: ['#c2b4d8', '#ded6f0', '#f4f0fc', '#ffffff'] },
        };
        const FL = FLVS[flvK], BG5 = ramp(FL.bg), GEM = ramp(FL.gem), ICE4 = ramp(FL.ice), INK = hx('#1a1024');
        const silv = ramp(['#56647a', '#8698b0', '#bccce0', '#e4eef8', '#ffffff']);
        const candyR = [
          [BG5[0], GEM[0], GEM[1], GEM[2], GEM[3]],
          [BG5[0], hx('#3278b8'), hx('#5ea6e4'), hx('#9ed4fc'), WHITE],
          [BG5[0], hx('#c88a24'), hx('#f4be44'), hx('#ffe282'), WHITE],
          [BG5[0], hx('#8a42b8'), hx('#be72e8'), hx('#e4b0ff'), WHITE],
        ];
        const MX = 25, CT = 35, SH1 = 17, SH2 = 32, PX = 25, PY = 25, BGX = 34, BGY = 23, JX = 9;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Faceted crystalline geode walls (rich mid-dark backdrop so bright crystal jars pop!) & panelled crystal counter
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < CT) {
            const fac = ((x + y) >> 3) ^ ((x - y + 60) >> 3);
            const idx = cl((fac & 1) + (crnK === 'Prism Rays' && Math.abs(x - 25) < y * 0.42 ? 1 : 0), 0, 2);
            c = BG5[idx];
            if ((x + y) % 8 === 0 || (x - y + 60) % 8 === 0) c = BG5[idx + 1];
          } else if (y < CT + 3) c = y === CT ? ICE4[3] : ICE4[2];
          else if (y === CT + 3) c = BG5[0];
          else {
            const px = x % 16;
            if (y === CT + 4 || y === n - 1) c = BG5[0];
            else if (y === CT + 5 && px >= 2 && px <= 13) c = BG5[0];
            else if (y === n - 3 && px >= 2 && px <= 13) c = ICE4[2];
            else if (y === n - 2) c = GEM[2];
            else if (px === 2) c = BG5[0];
            else if (px === 13) c = BG5[3];
            else if (px > 2 && px < 13) c = ((px + y) % 6 === 0) ? BG5[2] : BG5[1];
            else c = BG5[2];
          }
          bg[y * n + x] = c;
        }
        // Sugar shelves with hanging crystal icicles
        for (const sy of [SH1, SH2]) {
          rect(B, 0, sy, n, 1, ICE4[3]); rect(B, 0, sy + 1, n, 1, ICE4[1]);
          if (crnK === 'Sugar Icicles') for (let x = 3; x < n; x += 6) { put(B, x, sy + 2, ICE4[2]); if (x % 12 === 3) put(B, x, sy + 3, ICE4[3]); }
        }
        if (crnK === 'Crystal Arch') {
          for (let x = 14; x <= 36; x++) { const ay = Math.round(4 + Math.pow((x - 25) / 11, 2) * 8); put(B, x, ay, ICE4[3]); put(B, x, ay + 1, GEM[2]); }
        }
        shineAdd(bg, halo(n, 25, 16, 26, 4), scaleC(GEM[2], 0.45), 0.75);
        // Diamond-cut crystal candy jars on shelves
        const drawCJar = (L, x0, yb, h, C5, open) => {
          const yt = yb - h;
          for (let y = yt; y <= yb; y++) for (let x = x0; x < x0 + 8; x++) {
            const sx = x - x0, neck = y < yt + 2;
            if (neck && (sx < 2 || sx > 5)) continue;
            if ((y === yt + 2 || y === yb) && (sx === 0 || sx === 7)) continue;
            const rim = sx === 0 || sx === 7 || y === yb || (neck && (sx === 2 || sx === 5));
            let c = rim ? ICE4[sx < 4 ? 3 : 1] : y < yt + 4 ? mix(BG5[2], ICE4[2], 0.4) : C5[((x + y) % 3 === 0) ? 4 : ((x - y + 30) % 2 === 0) ? 3 : 2];
            if (!rim && sx === 1 && y > yt + 3 && y < yb - 1) c = ICE4[3];
            put(L, x, y, c);
          }
          if (!open) { put(L, x0 + 3, yt - 2, ICE4[3]); put(L, x0 + 4, yt - 2, ICE4[2]); rect(L, x0 + 2, yt - 1, 4, 1, silv[3]); }
        };
        const shL = { n, d: new Uint32Array(n * n) };
        const jarPos = [[1, SH1 - 1, 11, 0], [10, SH1 - 1, 12, 1], [33, SH1 - 1, 12, 2], [42, SH1 - 1, 11, 3], [1, SH2 - 1, 10, 2], [42, SH2 - 1, 10, 1]];
        jarPos.forEach(([x, yb, h, ci]) => drawCJar(shL, x, yb, h, candyR[ci], false));
        K.commit(B, shL, INK);
        const lay = { n, d: new Uint32Array(n * n) };
        const drops = [];
        let ev = 0, panKick = -99, pile = 5;
        return (t, dt) => {
          for (const p of tapsOf(g, false)) {
            ev++;
            if (hyp(p.x - PX, p.y - PY) < 9) { panKick = t; pile = Math.min(12, pile + 3); }
            for (let k = 0; k < 10; k++) {
              const a = K.hash(ev, k, 11) * 6.283, sp = 7 + K.hash(ev, k, 12) * 14;
              drops.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 9, life: 1.1, C: candyR[(ev + k) % candyR.length] });
            }
          }
          if (g.input.down && g.input.inside) {
            ev++;
            const pt = ptrOf(g, false);
            drops.push({ x: pt.x, y: pt.y, vx: (K.hash(ev, 1, 19) - 0.5) * 10, vy: -5 - K.hash(ev, 2, 19) * 6, life: 1.0, C: candyR[ev % candyR.length] });
          }
          while (drops.length > 44) drops.shift();
          d.set(bg);
          // Frost-sugar confectioner keeper in tall white spun-sugar toque + arms
          const gSk = [hx('#8e5838'), hx('#b8784e'), hx('#dca072')];
          lay.d.fill(0);
          keeper(lay, MX, 7, CT, { sk: gSk, hair: GEM[2], style: 'short', shirt: candyR[0], apron: silv, tache: false, blink: (t % 3.8) < 0.15 });
          // Tall chef toque hat
          rect(lay, MX - 3, 2, 6, 4, ICE4[2]); rect(lay, MX - 2, 1, 4, 2, ICE4[3]); put(lay, MX - 3, 2, ICE4[3]);
          K.commit(g, lay, INK);
          arm(g, MX - 5, 16, JX + 4, 23, candyR[0][2], gSk, 0.5);
          arm(g, MX + 4, 16, BGX - 1, 25, candyR[0][1], gSk, 0.5);
          // Open crystal jar + silver scales + crystal bag
          lay.d.fill(0);
          drawCJar(lay, JX, CT, 12, candyR[0], true);
          for (let y = PY + 4; y < CT; y++) for (let x = PX - 5; x <= PX + 5; x++) put(lay, x, y, x === PX - 5 ? silv[4] : x === PX + 5 ? silv[1] : silv[2]);
          K.ell(lay, PX + 0.5, PY + 7.5, 2.8, 2.4, ICE4[3]);
          const na = -1.0 + Math.sin(t * 2 + (t - panKick < 0.8 ? 8 : 0)) * 1.1;
          put(lay, PX, PY + 7, INK); put(lay, PX + Math.round(Math.sin(na) * 2), PY + 7 - Math.round(Math.cos(na) * 2), GEM[1]);
          // Crystal bag filled with prism rock candy
          for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) drawSweet(lay, BGX + 1 + r + i * 2, BGY + 1 - r * 1.6, candyR[(i + r) % 4], i);
          rect(lay, BGX, BGY + 1, 9, CT - BGY - 1, ICE4[2]); rect(lay, BGX, BGY + 6, 9, 2, GEM[2]); rect(lay, BGX, BGY + 1, 1, CT - BGY - 1, ICE4[3]);
          K.commit(g, lay, INK);
          const pa = t - panKick < 0.7 ? Math.sin((t - panKick) / 0.7 * Math.PI) * 0.65 : Math.sin(t * 1.2) * 0.08;
          lay.d.fill(0);
          drawPan(lay, PX, PY - (t - panKick < 0.7 ? 2 : 0), pa, pile, candyR[0], silv, candyR);
          K.commit(g, lay, INK);
          // Drifting sugar snow / prism sparkles
          for (let k = 0; k < 12; k++) {
            const sx = (K.hash(k, 1, lseed) * 48 + Math.sin(t * 1.2 + k) * 3 + 50) % 50;
            const sy = (K.hash(k, 2, lseed) * 44 + t * (snwK === 'Sugar Orbs' ? 3 : 5)) % 46;
            const rx = Math.round(sx), ry = Math.round(sy);
            put(g, rx, ry, k % 3 === 0 ? WHITE : GEM[3]);
            if (snwK === 'Star Dust' && k % 3 === 0) { put(g, rx + 1, ry, ICE4[3]); put(g, rx, ry + 1, ICE4[3]); }
          }
          for (let i = drops.length - 1; i >= 0; i--) {
            const sp = drops[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 28 * dt;
            if (sp.y > CT - 1) { sp.y = CT - 1; sp.vy = -Math.abs(sp.vy) * 0.45; sp.vx *= 0.75; }
            sp.life -= dt; if (sp.life <= 0) { drops.splice(i, 1); continue; }
            drawSweet(g, sp.x, sp.y, sp.C, i);
          }
        };
      }

      // ================= LEGENDARY 1: BULLION MINT (METAL — SOLID 24K GOLD BULLION) =================
      if (leg && leg.id === 1) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const alyK = T(g, 'Alloy', LR.pick(['24k Sovereign', 'Burnished 24k', 'Champagne 24k', 'Black Bullion']));
        const vltK = T(g, 'Vault', LR.pick(['Ingot Wall', 'Vault Door', 'Fluted Pillars']));
        const mntK = T(g, 'Mint', LR.pick(['Gold Coins', 'Ruby Bullion', 'Platinum Bars']));
        const glnK = T(g, 'Glint', LR.pick(['Star Flashes', 'Sheen Sweep', 'Molten Rim']));
        const ALYS = {
          '24k Sovereign': { wall: ['#1e1004', '#4a2a08', '#8e5810', '#dca024', '#ffe46c'], met: ['#341c06', '#844e0e', '#d6961c', '#ffd84c', '#fff9cc'], ink: '#160a03' },
          'Burnished 24k': { wall: ['#1a0d05', '#3c200a', '#744412', '#c4821e', '#fad058'], met: ['#321906', '#7e4a0c', '#d29218', '#ffd444', '#fff8c4'], ink: '#140903' },
          'Champagne 24k': { wall: ['#141620', '#2c3044', '#525870', '#9a9688', '#e8d8a4'], met: ['#342208', '#846018', '#d4a836', '#ffe47c', '#fffce0'], ink: '#0d0e16' },
          'Black Bullion': { wall: ['#0c0e18', '#181c2c', '#2a3046', '#46506e', '#7684a8'], met: ['#361e06', '#844e0e', '#d8981c', '#ffd84c', '#fff8c8'], ink: '#070910' },
        };
        const AL = ALYS[alyK], W5 = ramp(AL.wall), AU = ramp(AL.met), INK = hx(AL.ink);
        const plat = ramp(['#2c3448', '#687690', '#b0c0d8', '#e6f0fc', '#ffffff']);
        const ruby = ramp(['#3c0814', '#861428', '#d42442', '#ff647c', '#ffd8e0']);
        const emld = ramp(['#083224', '#146e4c', '#28b478', '#6ce8ac', '#d8fff0']);
        const sweetR = mntK === 'Ruby Bullion' ? [AU, ruby, emld, AU] : mntK === 'Platinum Bars' ? [AU, plat, AU, [AU[0], AU[1], AU[2], AU[4], WHITE]] : [AU, AU, [AU[0], AU[1], AU[2], AU[4], WHITE], plat];
        const MX = 25, CT = 35, SH1 = 17, SH2 = 32, PX = 25, PY = 25, BGX = 34, BGY = 23, JX = 9;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Heavy mirror-polished bullion vault backdrop + cast-gold counter
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < CT) {
            const diag = ((x + y) % 19);
            const spec = (diag === 5 || diag === 6) ? 1 : 0;
            if (vltK === 'Ingot Wall') {
              const row = Math.floor(y / 6), off = (row & 1) ? 5 : 0;
              const bx = (x + off) % 10, by = y % 6;
              if (bx === 0 || by === 0) c = W5[0];
              else if (by === 1 || bx === 1) c = W5[cl(3 + spec, 0, 4)];
              else if (by === 5 || bx === 9) c = W5[1];
              else c = W5[cl(2 + spec, 0, 4)];
            } else if (vltK === 'Vault Door') {
              const dx = x - 25, dy = y - 14, rr = hyp(dx, dy), ang = Math.atan2(dy, dx);
              const spoke = Math.abs(Math.sin(ang * 4)) < 0.14 && rr > 4 && rr < 14;
              if (Math.abs(rr - 14.5) < 1.1 || Math.abs(rr - 5.5) < 0.9) c = AU[3];
              else if (Math.abs(rr - 15.8) < 0.9 || Math.abs(rr - 13.0) < 0.8) c = W5[0];
              else if (spoke) c = AU[rr < 10 ? 4 : 2];
              else if (rr < 14.5) c = W5[cl((Math.floor(rr) & 1) + 1 + spec, 0, 4)];
              else c = (x % 8 === 0 || y % 8 === 0) ? W5[0] : W5[1 + spec];
            } else {
              // Fluted Pillars
              const fl = x % 6;
              c = fl === 0 ? W5[0] : fl === 1 ? W5[3 + (spec ? 1 : 0)] : fl === 2 ? W5[4] : fl === 3 ? W5[2] : W5[1];
            }
          } else if (y === CT) c = AU[4];
          else if (y === CT + 1) c = AU[3];
          else if (y === CT + 2) c = AU[2];
          else if (y === CT + 3) c = INK;
          else {
            // Solid cast bullion fascia bays with beveled ingot frames
            const px = x % 16;
            if (y === CT + 4 || y === n - 1) c = W5[0];
            else if (y === CT + 5 && px >= 2 && px <= 13) c = AU[4];
            else if (y === n - 3 && px >= 2 && px <= 13) c = W5[0];
            else if (y === n - 2) c = AU[3];
            else if (px === 2 && y > CT + 4 && y < n - 2) c = AU[3];
            else if (px === 13 && y > CT + 4 && y < n - 2) c = W5[0];
            else if (px > 2 && px < 13) c = ((px + y) % 9 === 0) ? AU[3] : (y === CT + 9 && px >= 5 && px <= 10 ? AU[4] : W5[2]);
            else c = W5[1];
          }
          bg[y * n + x] = c;
        }
        // Heavy mirror-beveled bullion shelves
        for (const sy of [SH1, SH2]) {
          rect(B, 0, sy, n, 1, AU[4]); rect(B, 0, sy + 1, n, 1, AU[2]); rect(B, 0, sy + 2, n, 1, INK);
        }
        // Overhead vault spotlight halo
        shineAdd(bg, halo(n, 25, 14, 24, 4), scaleC(AU[3], 0.45), glnK === 'Molten Rim' ? 0.95 : 0.68);
        shineAdd(bg, halo(n, 25, CT, 22, 4, 0.25), scaleC(AU[4], 0.42), 0.72);

        // Mirror-faceted bullion vault jars on shelves
        const drawBJar = (L, x0, yb, h, C5, open) => {
          const yt = yb - h;
          for (let y = yt; y <= yb; y++) for (let x = x0; x < x0 + 8; x++) {
            const sx = x - x0, neck = y < yt + 2;
            if (neck && (sx < 1 || sx > 6)) continue;
            const rim = sx === 0 || sx === 7 || y === yb || (neck && (sx === 1 || sx === 6));
            let c;
            if (rim) c = sx < 4 ? AU[4] : AU[1];
            else if (y < yt + 3) c = mix(W5[1], AU[3], 0.35);
            else {
              const bar = mntK === 'Platinum Bars'
                ? ((y - yt) % 3 === 0 ? 1 : (y - yt) % 3 === 1 ? (sx < 4 ? 4 : 3) : 2)
                : (((x + y) % 3 === 0) ? 4 : ((x - y + 30) % 2 === 0) ? 3 : 2);
              c = C5[bar];
            }
            if (!rim && sx === 1 && y > yt + 3 && y < yb - 1) c = WHITE;
            put(L, x, y, c);
          }
          if (!open) { rect(L, x0, yt - 2, 8, 2, AU[2]); rect(L, x0, yt - 2, 8, 1, AU[4]); put(L, x0 + 1, yt - 2, WHITE); }
        };
        const shL = { n, d: new Uint32Array(n * n) };
        [[1, SH1 - 1, 11, 0], [10, SH1 - 1, 12, 1], [33, SH1 - 1, 12, 2], [42, SH1 - 1, 11, 3], [1, SH2 - 1, 10, 1], [42, SH2 - 1, 10, 2]].forEach(([x, yb, h, ci]) => drawBJar(shL, x, yb, h, sweetR[ci], false));
        K.commit(B, shL, INK);

        const starGlint = (G, gx, gy, r) => {
          put(G, gx, gy, WHITE);
          for (let s = 1; s <= r; s++) {
            const col = s === 1 ? AU[4] : AU[3];
            put(G, gx - s, gy, col); put(G, gx + s, gy, col); put(G, gx, gy - s, col); put(G, gx, gy + s, col);
          }
        };
        const glintPts = [[3, 6], [12, 5], [35, 6], [44, 7], [11, 23], [24, 24], [38, 24], [7, 35], [30, 35], [43, 41]];
        const lay = { n, d: new Uint32Array(n * n) };
        const coins = [], flashes = [];
        let ev = 0, panKick = -99, pile = 6;
        return (t, dt) => {
          for (const p of tapsOf(g, false)) {
            ev++;
            flashes.push({ x: Math.round(p.x), y: Math.round(p.y), t0: t });
            if (flashes.length > 6) flashes.shift();
            if (hyp(p.x - PX, p.y - PY) < 9) { panKick = t; pile = Math.min(12, pile + 3); }
            for (let k = 0; k < 10; k++) {
              const a = K.hash(ev, k, 21) * 6.283, sp = 7 + K.hash(ev, k, 22) * 14;
              coins.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 9, life: 1.1, C: sweetR[(ev + k) % sweetR.length] });
            }
          }
          if (g.input.down && g.input.inside) {
            ev++;
            const pt = ptrOf(g, false);
            coins.push({ x: pt.x, y: pt.y, vx: (K.hash(ev, 1, 29) - 0.5) * 10, vy: -5 - K.hash(ev, 2, 29) * 6, life: 0.95, C: sweetR[ev % sweetR.length] });
            if ((ev % 4) === 0) flashes.push({ x: Math.round(pt.x), y: Math.round(pt.y), t0: t });
          }
          while (coins.length > 46) coins.shift();
          while (flashes.length > 8) flashes.shift();
          d.set(bg);

          // Animated diagonal mirror-polished sheen sweep across vault metal!
          const swX = ((t * 22) % 92) - 18;
          for (let y = 0; y < n; y++) {
            const sx = Math.round(swX - y * 0.55);
            for (let ox = 0; ox < (glnK === 'Sheen Sweep' ? 4 : 2); ox++) {
              const x = sx + ox;
              if (x >= 0 && x < n && d[y * n + x] !== INK) d[y * n + x] = addL(d[y * n + x], AU[4], ox === 0 ? 0.42 : 0.22);
            }
          }

          // Gilded bullion-vault confectioner in solid-gold vest, obsidian jacket & mirror visor
          lay.d.fill(0);
          keeper(lay, MX, 6, CT, { sk: [AU[1], AU[2], AU[4]], hair: INK, style: 'cap', cap: AU, shirt: [W5[0], W5[0], W5[1], W5[2], AU[3]], apron: AU, tache: false, blink: (t % 4.0) < 0.15 });
          // Gleaming gold visor glint on eyes + mirror-beveled cap crown
          rect(lay, MX - 2, 5, 4, 1, AU[4]); put(lay, MX - 2, 5, WHITE);
          put(lay, MX - 2, 9, WHITE); put(lay, MX + 1, 9, AU[4]);
          K.commit(g, lay, INK);
          arm(g, MX - 5, 15, JX + 4, 23, W5[1], [AU[1], AU[3], AU[4]], 0.5);
          arm(g, MX + 4, 15, BGX - 1, 25, W5[0], [AU[1], AU[3], AU[4]], 0.5);

          // Open bullion jar + solid 24k gold scales + sovereign bullion ingot box
          lay.d.fill(0);
          drawBJar(lay, JX, CT, 12, sweetR[0], true);
          for (let y = PY + 4; y < CT; y++) for (let x = PX - 5; x <= PX + 5; x++) {
            put(lay, x, y, x === PX - 5 ? AU[4] : x === PX - 4 ? WHITE : x === PX + 5 ? AU[0] : y === PY + 4 ? AU[4] : AU[2]);
          }
          K.ell(lay, PX + 0.5, PY + 7.5, 2.8, 2.4, W5[0]);
          K.ell(lay, PX + 0.5, PY + 7.5, 2.0, 1.7, AU[4]);
          const na = -1.0 + Math.sin(t * 2 + (t - panKick < 0.8 ? 10 : 0)) * 1.1;
          put(lay, PX, PY + 7, INK); put(lay, PX + Math.round(Math.sin(na) * 2), PY + 7 - Math.round(Math.cos(na) * 2), ruby[2]);
          // Sovereign gold bullion ingot chest overflowing with minted coins
          for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) drawSweet(lay, BGX + 1 + r + i * 2, BGY + 1 - r * 1.6, sweetR[(i + r) % sweetR.length], i);
          rect(lay, BGX, BGY + 1, 9, CT - BGY - 1, AU[2]);
          rect(lay, BGX, BGY + 1, 1, CT - BGY - 1, AU[4]); rect(lay, BGX + 1, BGY + 1, 1, CT - BGY - 1, WHITE);
          rect(lay, BGX + 8, BGY + 1, 1, CT - BGY - 1, AU[0]);
          rect(lay, BGX, BGY + 5, 9, 2, W5[0]); rect(lay, BGX + 3, BGY + 5, 3, 2, AU[4]); put(lay, BGX + 4, BGY + 5, WHITE);
          // Mini stacked 24k gold bullion bar on left counter edge
          for (let y = CT - 3; y < CT; y++) {
            const ins = CT - 1 - y;
            for (let x = 1 + ins; x <= 7 - ins; x++) put(lay, x, y, y === CT - 3 ? WHITE : x === 1 + ins ? AU[4] : AU[2]);
          }
          K.commit(g, lay, INK);

          const pa = t - panKick < 0.7 ? Math.sin((t - panKick) / 0.7 * Math.PI) * 0.65 : Math.sin(t * 1.2) * 0.08;
          lay.d.fill(0);
          drawPan(lay, PX, PY - (t - panKick < 0.7 ? 2 : 0), pa, pile, sweetR[0], AU, sweetR);
          K.commit(g, lay, INK);

          // Crisp 4-point specular star glints twinkling across mirror bullion!
          for (let k = 0; k < glintPts.length; k++) {
            const ph = (t * 1.5 + k * 0.47 + K.hash(k, 1, lseed)) % 1.8;
            if (ph < 0.78) {
              const r = ph > 0.16 && ph < 0.56 ? (glnK === 'Star Flashes' ? 3 : 2) : 1;
              starGlint(g, glintPts[k][0], glintPts[k][1], r);
            }
          }
          for (let i = flashes.length - 1; i >= 0; i--) {
            const age = t - flashes[i].t0;
            if (age > 0.55) { flashes.splice(i, 1); continue; }
            starGlint(g, flashes[i].x, flashes[i].y, age < 0.22 ? 3 : 2);
          }
          for (let i = coins.length - 1; i >= 0; i--) {
            const sp = coins[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 32 * dt;
            if (sp.y > CT - 1) { sp.y = CT - 1; sp.vy = -Math.abs(sp.vy) * 0.5; sp.vx *= 0.78; }
            sp.life -= dt; if (sp.life <= 0) { coins.splice(i, 1); continue; }
            drawSweet(g, sp.x, sp.y, sp.C, i);
          }
        };
      }

      // ================= LEGENDARY 2: EARTHRISE SWEETS (ASTRAL/SPACE — LUNAR CRATER HORIZON) =================
      if (leg && leg.id === 2) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const ertK = T(g, 'Earthrise', LR.pick(['Blue Marble', 'Crescent Earth', 'Aurora Earth', 'Orbital Ring']));
        const horK = T(g, 'Horizon', LR.pick(['Tycho Basin', 'Rille Ridge', 'Mare Sea']));
        const sutK = T(g, 'Suit', LR.pick(['Apollo Gold', 'Cyan Visor', 'Solar Orange']));
        const grvK = T(g, 'Gravity', LR.pick(['Floating Drops', 'Comet Arc', 'Starlight Dust']));
        const INK = hx('#050814');
        const spc = ramp(['#050816', '#0a1026', '#111b3b', '#1b2b58']);
        const reg = ramp(['#0c1224', '#26324c', '#62728e', '#b4c4d8', '#f2f7ff']);
        const ert = ramp(['#103c90', '#2070d8', '#4cb0f8', '#9aeaff']);
        const visR = sutK === 'Cyan Visor' ? ramp(['#0c4868', '#1c96c8', '#56e8ff', '#dcfcff']) : ramp(['#5c360a', '#b87216', '#f4be3c', '#fff6b4']);
        const trimC = sutK === 'Solar Orange' ? hx('#ff6e24') : sutK === 'Cyan Visor' ? hx('#3ee2ff') : hx('#f0b834');
        const cosmicR = [
          [spc[0], hx('#1c64c8'), hx('#46a8f8'), hx('#9ce8ff'), WHITE],
          [spc[0], hx('#b87418'), hx('#f4be3c'), hx('#ffe884'), WHITE],
          [spc[0], hx('#7428a8'), hx('#b854e8'), hx('#eb9cff'), WHITE],
          [spc[0], hx('#b82452'), hx('#f25484'), hx('#ff9ec0'), WHITE],
        ];
        const MX = 26, CT = 35, SH1 = 17, SH2 = 32, PX = 25, PY = 25, BGX = 34, BGY = 23, JX = 9;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Airless deep-space starfield + stark cratered lunar horizon + lunar-titanium outpost counter
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < 23) {
            c = y < 10 ? spc[0] : spc[1];
          } else if (y < CT) {
            // Stark sunlit lunar regolith plain below horizon ridge
            c = (y < 26) ? reg[2] : ((x + y * 3) % 11 === 0 ? reg[1] : reg[2]);
          } else if (y === CT) c = reg[4];
          else if (y === CT + 1) c = reg[3];
          else if (y === CT + 2) c = reg[2];
          else if (y === CT + 3) c = INK;
          else {
            // Pressurized spacecraft-hull counter fascia with mission stripe & rivets
            const px = x % 16;
            if (y === CT + 4 || y === n - 1) c = reg[0];
            else if (y === CT + 6) c = trimC;
            else if (px === 0) c = reg[0];
            else if (px === 1) c = reg[3];
            else if (y === CT + 9 && (px === 4 || px === 11)) c = ert[3];
            else c = reg[1];
          }
          bg[y * n + x] = c;
        }
        // Crisp starfield across airless space
        const stars = [];
        for (let k = 0; k < 28; k++) {
          const sx = Math.floor(K.hash(k, 1, lseed) * n), sy = Math.floor(K.hash(k, 2, lseed) * 16);
          const sc = k % 5 === 0 ? ert[3] : k % 7 === 0 ? hx('#ffe8a8') : hx('#dce8ff');
          bg[sy * n + sx] = sc;
          if (k < 10) stars.push([sx, sy, sc]);
        }
        // Iconic Earthrise above the lunar crater horizon (ALWAYS rich blue Earthrise, varied phase/atmosphere!)
        const EX = 11, EY = 8, ER = 5.6;
        const glowCol = ertK === 'Aurora Earth' ? hx('#46f0b4') : ert[2];
        shineAdd(bg, halo(n, EX, EY, 10.2, 4), scaleC(glowCol, 0.44), 0.78);
        K.ell(B, EX, EY, ER, ER, (x, y, nx, ny) => {
          const term = ertK === 'Crescent Earth' ? (nx * 0.92 + ny * 0.25 + 0.35) : (nx * 0.85 + ny * 0.3);
          if (term > 0.48) return spc[0];
          if (term > 0.24) return ert[0];
          const rr = nx * nx + ny * ny;
          if (ertK === 'Aurora Earth' && ny < -0.58 && rr > 0.42) return hx('#58f8c4');
          if (rr > 0.72 && term < 0.14) return ert[3];
          const cld = Math.sin(nx * 4.4 + ny * 3.4 + lseed) > 0.46;
          if (cld) return WHITE;
          const land = Math.sin(nx * 3.2 - ny * 4.1 + 0.7) > 0.42;
          return land ? hx('#3cb474') : term < -0.18 ? ert[2] : ert[1];
        });
        // Optional sleek orbital ring around Earth or tiny distant orbital station in upper-right sky
        if (ertK === 'Orbital Ring') {
          for (let dx = -7; dx <= 7; dx++) {
            const ry = Math.round(EY + dx * 0.28);
            if (Math.abs(dx) > 4 || dx > 0) put(B, EX + dx, ry, hx('#f4e2a8'));
          }
        } else if (ertK === 'Crescent Earth') {
          // Tiny sunlit orbital station gliding in upper-right sky
          rect(B, 39, 5, 5, 1, reg[4]); rect(B, 41, 3, 1, 5, ert[3]); put(B, 41, 5, WHITE);
        }
        // Stark high-contrast cratered lunar horizon ridge (y = 14..25)
        for (let x = 0; x < n; x++) {
          let hy = 17 + Math.round(Math.sin(x * 0.15 + lseed) * 1.6 + Math.cos(x * 0.34) * 0.9);
          if (horK === 'Rille Ridge') hy -= Math.round(Math.max(0, 4 - Math.abs(x - 19) * 0.45));
          else if (horK === 'Tycho Basin') hy += Math.round(Math.max(0, 3 - Math.abs(x - 14) * 0.35));
          for (let y = hy; y < 26; y++) {
            bg[y * n + x] = y === hy ? reg[4] : y === hy + 1 ? reg[3] : (x + y * 2) % 7 === 0 ? reg[1] : reg[2];
          }
        }
        // Dramatic high-contrast raking-light lunar craters (blinding rim + pitch-indigo shadow bowl!)
        const craters = horK === 'Tycho Basin' ? [[12, 22, 6.2, 2.5], [37, 21, 3.8, 1.7], [4, 26, 3.2, 1.5]]
          : horK === 'Mare Sea' ? [[8, 22, 4.4, 1.8], [39, 22, 4.6, 1.9], [19, 25, 3.0, 1.3]]
          : [[9, 23, 4.0, 1.7], [38, 22, 4.2, 1.8], [21, 21, 3.0, 1.3]];
        for (const [cx, cy, rx, ry] of craters) {
          K.ell(B, cx, cy, rx + 0.8, ry + 0.6, (x, y, nx, ny) => (nx < 0.25 ? reg[4] : reg[1]));
          K.ell(B, cx, cy, rx - 0.5, ry - 0.3, (x, y, nx, ny) => (nx < 0.1 ? reg[0] : reg[2]));
        }
        // Distant lunar lander on Rille Ridge or comm spire on Mare Sea
        if (horK === 'Rille Ridge') {
          rect(B, 17, 13, 3, 2, visR[2]); put(B, 18, 13, visR[3]);
          put(B, 16, 15, reg[3]); put(B, 20, 15, reg[3]); put(B, 18, 12, reg[4]);
        } else if (horK === 'Mare Sea') {
          for (let y = 11; y < 17; y++) put(B, 44, y, reg[3]);
          put(B, 44, 10, trimC);
        }
        // Side titanium outpost shelves (placed on flanks so Earthrise & craters remain wide open!)
        rect(B, 33, SH1, 17, 1, reg[4]); rect(B, 33, SH1 + 1, 17, 1, reg[1]);
        rect(B, 0, SH2, 11, 1, reg[4]); rect(B, 0, SH2 + 1, 11, 1, reg[1]);
        rect(B, 40, SH2, 10, 1, reg[4]); rect(B, 40, SH2 + 1, 10, 1, reg[1]);

        // Pressurized zero-G containment globes on the side shelves
        const drawPod = (L, cx, yb, r, C5) => {
          K.ell(L, cx, yb - r - 1, r, r, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            if (rr > 0.7) return nx < 0 ? reg[4] : reg[1];
            if (ny < -0.25 && rr < 0.55) return spc[1];
            return ((x + y) % 3 === 0) ? C5[4] : ((x - y + 30) & 1) ? C5[3] : C5[2];
          });
          put(L, cx - 1, yb - r - 2, WHITE);
          rect(L, cx - 3, yb - 1, 7, 2, reg[2]); rect(L, cx - 3, yb - 1, 7, 1, reg[4]);
        };
        const shL = { n, d: new Uint32Array(n * n) };
        [[37, SH1 - 1, 3.4, cosmicR[0]], [45, SH1 - 1, 3.4, cosmicR[1]], [5, SH2 - 1, 3.4, cosmicR[2]], [45, SH2 - 1, 3.4, cosmicR[3]]].forEach(([cx, yb, r, C5]) => drawPod(shL, cx, yb, r, C5));
        K.commit(B, shL, INK);

        const lay = { n, d: new Uint32Array(n * n) };
        const drops = [];
        let ev = 0, panKick = -99, cometAt = -2, pile = 6;
        return (t, dt) => {
          for (const p of tapsOf(g, false)) {
            ev++;
            if (p.y < 16) cometAt = t;
            if (hyp(p.x - PX, p.y - PY) < 9) { panKick = t; pile = Math.min(12, pile + 3); }
            for (let k = 0; k < 10; k++) {
              const a = K.hash(ev, k, 51) * 6.283, sp = 4 + K.hash(ev, k, 52) * 9;
              drops.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, life: 1.5, C: cosmicR[(ev + k) % cosmicR.length] });
            }
          }
          if (g.input.down && g.input.inside) {
            ev++;
            const pt = ptrOf(g, false);
            drops.push({ x: pt.x, y: pt.y, vx: (K.hash(ev, 1, 59) - 0.5) * 7, vy: -3 - K.hash(ev, 2, 59) * 4, life: 1.4, C: cosmicR[ev % cosmicR.length] });
          }
          while (drops.length > 44) drops.shift();
          d.set(bg);

          // Twinkling stars + shooting comet arc across airless lunar sky!
          for (let k = 0; k < stars.length; k++) {
            if (((Math.floor(t * 3) + k) % 4) === 0) put(g, stars[k][0], stars[k][1], WHITE);
          }
          const cAge = t - cometAt;
          const autoC = grvK === 'Comet Arc' ? (t % 3.6) : (t % 7.5);
          const ca = (cAge >= 0 && cAge < 1.1) ? cAge : (autoC < 1.1 ? autoC : -1);
          if (ca >= 0) {
            const cx = Math.round(4 + ca * 40), cy = Math.round(2 + ca * 9);
            put(g, cx, cy, WHITE); put(g, cx - 1, cy, ert[3]); put(g, cx - 2, cy - 1, ert[2]); put(g, cx - 3, cy - 1, ert[1]); put(g, cx - 4, cy - 1, spc[2]);
          }
          // Blinking beacon on lunar lander / comm spire
          if ((Math.floor(t * 2.5) & 1) === 0) {
            if (horK === 'Rille Ridge') put(g, 18, 12, WHITE);
            else if (horK === 'Mare Sea') put(g, 44, 10, WHITE);
          }

          // Astronaut Confectioner in stark high-contrast sunlit EVA suit & mirror visor!
          const bob = Math.sin(t * 1.8) > 0.3 ? 1 : 0;
          lay.d.fill(0);
          // Life-support PLSS backpack behind shoulders
          rect(lay, MX - 7, 13 + bob, 14, 7, reg[2]); rect(lay, MX - 7, 13 + bob, 2, 7, reg[4]); rect(lay, MX + 5, 13 + bob, 2, 7, reg[0]);
          // EVA torso (stark white-lit left, deep indigo shadow right)
          for (let y = 13 + bob; y < CT; y++) for (let x = MX - 5; x < MX + 5; x++) {
            put(lay, x, y, x <= MX - 3 ? reg[4] : x <= MX ? reg[3] : x <= MX + 2 ? reg[1] : reg[0]);
          }
          // Chest mission control module + blinking telemetry pip
          rect(lay, MX - 3, 16 + bob, 6, 3, reg[1]); rect(lay, MX - 3, 16 + bob, 6, 1, reg[3]);
          put(lay, MX - 2, 17 + bob, trimC); put(lay, MX, 17 + bob, ert[3]); put(lay, MX + 2, 17 + bob, WHITE);
          // EVA helmet with curved gold/cyan reflective visor!
          K.ell(lay, MX - 0.5, 8.5 + bob, 4.6, 4.4, (x, y, nx, ny) => (nx < -0.15 ? reg[4] : nx < 0.3 ? reg[3] : reg[1]));
          K.ell(lay, MX - 0.5, 8.8 + bob, 3.1, 2.4, (x, y, nx, ny) => (nx + ny < -0.4 ? visR[3] : nx + ny < 0.15 ? visR[2] : visR[1]));
          put(lay, MX - 2, 8 + bob, WHITE); put(lay, MX + 1, 9 + bob, ert[2]); // Earth reflection in visor!
          K.commit(g, lay, INK);
          arm(g, MX - 5, 15 + bob, JX + 4, 24, reg[4], [reg[1], reg[3], reg[4]], 0.5);
          arm(g, MX + 4, 15 + bob, BGX - 1, 25, reg[1], [reg[0], reg[1], reg[3]], 0.5);

          // Open zero-G lunar pod + titanium mass scales + silver foil ration pouch
          lay.d.fill(0);
          drawPod(lay, JX + 4, CT, 4.3, cosmicR[0]);
          for (let y = PY + 4; y < CT; y++) for (let x = PX - 5; x <= PX + 5; x++) {
            put(lay, x, y, x <= PX - 3 ? reg[4] : x <= PX + 1 ? reg[2] : reg[0]);
          }
          K.ell(lay, PX + 0.5, PY + 7.5, 2.8, 2.4, spc[1]);
          const na = -0.9 + Math.sin(t * 2 + (t - panKick < 0.8 ? 9 : 0)) * 1.1;
          put(lay, PX, PY + 7, ert[3]); put(lay, PX + Math.round(Math.sin(na) * 2), PY + 7 - Math.round(Math.cos(na) * 2), trimC);
          // Mirror-silver foil lunar ration bag overflowing with glowing cosmic star-sweets
          for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) drawSweet(lay, BGX + 1 + r + i * 2, BGY + 1 - r * 1.6, cosmicR[(i + r) % 4], i);
          rect(lay, BGX, BGY + 1, 9, CT - BGY - 1, reg[3]);
          rect(lay, BGX, BGY + 1, 2, CT - BGY - 1, reg[4]); rect(lay, BGX + 7, BGY + 1, 2, CT - BGY - 1, reg[1]);
          rect(lay, BGX, BGY + 6, 9, 2, trimC); put(lay, BGX + 4, BGY + 4, ert[3]);
          K.commit(g, lay, INK);

          // Hovering 1/6th-gravity scale pan
          const panBob = Math.round(Math.sin(t * 2.2) * 0.8);
          const pa = t - panKick < 0.7 ? Math.sin((t - panKick) / 0.7 * Math.PI) * 0.65 : Math.sin(t * 1.3) * 0.08;
          lay.d.fill(0);
          drawPan(lay, PX, PY - 1 + panBob - (t - panKick < 0.7 ? 2 : 0), pa, pile, cosmicR[0], reg, cosmicR);
          K.commit(g, lay, INK);

          // Low-gravity ambient floating cosmic star-drops & regolith dust glints
          for (let k = 0; k < 7; k++) {
            const fx = 6 + ((k * 7 + Math.sin(t * 1.3 + k) * 2.5) % 38);
            const fy = CT - 2 - ((t * (2.5 + k % 3) + k * 5) % 16);
            const C5 = cosmicR[k % cosmicR.length];
            put(g, Math.round(fx), Math.round(fy), grvK === 'Starlight Dust' && (k & 1) ? WHITE : C5[3]);
            if (grvK === 'Floating Drops' && k < 4) put(g, Math.round(fx) + 1, Math.round(fy), C5[2]);
          }
          // 1/6th lunar-gravity floating & softly bouncing interactive cosmic candies!
          for (let i = drops.length - 1; i >= 0; i--) {
            const sp = drops[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 8 * dt;
            if (sp.y > CT - 1) { sp.y = CT - 1; sp.vy = -Math.abs(sp.vy) * 0.7; sp.vx *= 0.9; }
            sp.life -= dt; if (sp.life <= 0) { drops.splice(i, 1); continue; }
            drawSweet(g, sp.x, sp.y, sp.C, i);
          }
        };
      }

      // ================= STANDARD SWEET SHOP =================
      const rf = rareOf(g, 'Sweet Shop', 'Golden Ticket', 'Sugar Mouse');
      const seed = R.int(1, 9999);
      const names = Object.keys(SWEETS);
      const styleK = T(g, 'Shop Style', wchoose(R, g, 'Victorian Shelf', [['Victorian Shelf', 36], ['Apothecary Arch', 24], ['Striped Parlour', 22], ['Bay Window', 18]]));
      const scoopK = T(g, 'Sweets', wchoose(R, g, 'Cherry', [['Cherry', 20], ['Lemon', 14], ['Blueberry', 14], ['Orange', 12], ['Strawberry', 12], ['Violet', 10], ['Lime', 8], ['Humbug', 6], ['Rainbow', 4]]));
      const hourK = T(g, 'Hour', wchoose(R, g, 'Afternoon', [['Afternoon', 36], ['Morning', 26], ['Evening', 24], ['Candlelight', 14]]));
      const propK = T(g, 'Counter', wchoose(R, g, 'Coin & Hands', [['Coin & Hands', 38], ['Lollipop Crock', 24], ['Gumball Globe', 22], ['Shop Cat', 16]]));
      const bagK = T(g, 'Bag', wchoose(R, g, 'Red', [['Red', 32], ['Blue', 24], ['Green', 22], ['Pink', 16], ['Gold', 6]]));
      T(g, 'Rare Find', rf.label);
      const wallK = choose(R, g, 'Plum', Object.keys(SWALLS));
      const flip = g.home ? (R(), false) : R() < 0.45;
      const pool = names.filter(k => k !== scoopK);
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const a = pool[i]; pool[i] = pool[j]; pool[j] = a; }
      const jarK = g.home ? ['Strawberry', 'Lemon', 'Lime', 'Blueberry', 'Orange', 'Violet'] : pool.slice(0, 6);
      const tallness = g.home ? [0, 0, 0, 0, 0, -1] : jarK.map(() => R.int(-2, 1));
      const skin = (g.home ? (R(), SKINS[2]) : R.pick(SKINS)).map(hx), hair = hx(g.home ? (R(), HAIRS[5]) : R.pick(HAIRS));
      const style = g.home ? (R(), 'bun') : R.pick(['bun', 'short', 'bald', 'bun']), tache = g.home ? (R(), false) : R() < 0.25;
      const cuSk = (g.home ? (R(), SKINS[0]) : R.pick(SKINS)).map(hx), cuffC = hx(g.home ? (R(), '#2e4e86') : R.pick(['#2e4e86', '#8a2e2a', '#2e6a46', '#5a3a6e']));
      const catGinger = g.home ? (R(), true) : R() < 0.55;

      const eve = hourK === 'Evening', morn = hourK === 'Morning', cand = hourK === 'Candlelight';
      const key = hx(morn ? '#fff2d8' : cand ? '#ffbe68' : '#ffd48a');
      const amb = hx(eve ? '#181226' : cand ? '#24141c' : morn ? '#363242' : '#261c28');
      const wall = lit5(mix(hx(SWALLS[wallK]), amb, 0.2), key, amb), wood = lit5(hx('#6a4228'), key, hx('#1c1018'));
      const top = lit5(hx('#8a5a36'), key, hx('#2a1a1a'));
      const brass = ramp(['#5a3c14', '#9a6e24', '#d4a23a', '#f6d878', '#fff6d0']);
      const enamel = lit5(hx('#b8ae98'), key, amb), glass = ramp(['#4a5a68', '#8aa0ae', '#c8dae2', '#f0f8fa']);
      const card = lit5(hx(g.home ? '#6a5a8a' : R.pick(['#6a5a8a', '#3a6a5a', '#8a4a3a', '#4a5a7a'])), key, amb);
      const bagC = lit5(hx(BAGS[bagK]), key, amb), bagW = lit5(hx('#dcd0ba'), key, amb);
      const cuff = lit5(cuffC, key, amb), coin = ramp(['#8a6a1c', '#c8a232', '#f2d45a', '#fff6c4']), INK = hx('#160e14');
      const SW = k => lit5(hx(SWEETS[k] || '#d42e3a'), key, amb);
      const allSweets = names.map(SW);
      const humbugR = [lit5(hx('#38241e'), key, amb), lit5(hx('#e8dcc6'), key, amb)];
      const scoopC = scoopK === 'Humbug' ? humbugR[0] : scoopK === 'Rainbow' ? allSweets[0] : SW(scoopK);
      const scoopMulti = scoopK === 'Rainbow' ? allSweets : scoopK === 'Humbug' ? humbugR : null;

      // ---- Layout
      const MX = styleK === 'Bay Window' ? 27 : 25, CT = 35, SH1 = 17, SH2 = 32;
      const PX = 25, PY = 25, BGX = 33, BGY = 23, BGW = 10, JX = 9, JY = 22, LX = 36;
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (y < CT) {
          if (styleK === 'Striped Parlour') {
            c = ((x >> 2) & 1) ? wall[3] : wall[1];
          } else {
            c = (x % 7 === 0) ? wall[1] : (x % 7 === 1) ? wall[3] : wall[2];
          }
        } else if (y < CT + 3) c = y === CT ? top[4] : top[3];
        else if (y === CT + 3) c = top[0];
        else {
          // Carved wainscoting panels + brass rail on lower counter front!
          const panelX = x % 16;
          if (y === CT + 4) c = wood[2];
          else if (y === CT + 5) c = (panelX >= 2 && panelX <= 13) ? wood[0] : wood[2];
          else if (y === n - 3) c = (panelX >= 2 && panelX <= 13) ? wood[4] : wood[2];
          else if (y === n - 2) c = brass[2];
          else if (y === n - 1) c = wood[0];
          else if (panelX === 2) c = wood[0];
          else if (panelX === 13) c = wood[3];
          else if (panelX > 2 && panelX < 13) c = wood[1];
          else c = wood[2];
        }
        bg[y * n + x] = c;
      }

      // Architecture by Shop Style
      if (styleK === 'Striped Parlour') {
        const b1 = bagC, b2 = bagW;
        for (let x = 0; x < n; x++) {
          const R5 = ((x >> 2) & 1) ? b1 : b2, sc = ((x & 3) === 1 || (x & 3) === 2) ? 5 : 4;
          for (let y = 0; y < sc; y++) bg[y * n + x] = y === sc - 1 ? R5[0] : R5[2];
        }
      } else if (styleK === 'Apothecary Arch') {
        for (let y = 0; y < CT; y++) for (let x = 16; x <= 34; x++) {
          const dx = x - 25, rr = dx * dx + (y - 10) * (y - 10);
          if (y < 10 && rr > 81) bg[y * n + x] = wood[1];
          else if ((y < 10 && rr > 66) || (y >= 10 && (x === 16 || x === 34))) bg[y * n + x] = wood[3];
        }
        // Brass wall sconces left & right
        for (const sx of [16, 34]) { rect(B, sx - 1, 13, 3, 2, brass[2]); put(B, sx, 11, WHITE); put(B, sx, 12, key); }
      } else if (styleK === 'Bay Window') {
        // Mullioned bay window on the left showing sky outside
        const wSky = eve || cand ? ramp(['#101834', '#1c284e', '#2c3c6e']) : morn ? ramp(['#88c4ec', '#b0dcf6', '#d8f0fc']) : ramp(['#d88058', '#f2ac70', '#fce0a0']);
        for (let y = 2; y < 22; y++) for (let x = 1; x <= 18; x++) {
          const mull = x === 1 || x === 18 || x === 9 || x === 10 || y === 2 || y === 12 || y === 21;
          bg[y * n + x] = mull ? wood[3] : wSky[cl(Math.floor((y - 2) / 7), 0, 2)];
        }
        if (eve || cand) { put(B, 4, 5, hx('#fff4c4')); put(B, 14, 7, hx('#fff4c4')); put(B, 6, 15, hx('#ffd480')); }
      }
      for (const sy of [SH1, SH2]) {
        const sx0 = (styleK === 'Bay Window' && sy === SH1) ? 20 : 0;
        rect(B, sx0, sy, n - sx0, 1, wood[4]); rect(B, sx0, sy + 1, n - sx0, 1, wood[1]); rect(B, sx0, sy + 2, n - sx0, 1, wall[0]);
      }
      shineAdd(bg, halo(n, PX + 3, 16, 26, 5), scaleC(key, 0.5), eve || cand ? 0.9 : 0.65);
      shineAdd(bg, halo(n, PX + 2, CT + 1, 20, 4, 0.25), scaleC(key, 0.48), 0.8);

      const piles = new Map();
      const pileOf = (h, open, sd) => {
        const pk = sd * 64 + h * 2 + (open ? 1 : 0);
        let m = piles.get(pk); if (m) return m;
        m = new Int8Array(8 * (h + 1)).fill(-1);
        const topY = open ? 4 : 3, list = [];
        for (let row = 0, y = topY - 1; y < h; row++, y += 2.3) for (let col = 0; col < 3; col++) {
          const k = row * 3 + col, s = K.hash(k, 1, sd) < 0.45 ? 3 : 2;
          list.push({ x: Math.round(1 + col * 2.1 + (K.hash(k, 2, sd) - 0.5) * 2.2), y: Math.round(y + (K.hash(k, 3, sd) - 0.3) * 1.6), s, dim: K.hash(k, 4, sd) < 0.3 ? 1 : 0, o: K.hash(k, 5, sd) });
        }
        list.sort((a, b) => a.o - b.o);
        const S2 = [[3, 2], [2, 1]], S3 = [[3, 3, 2], [3, 2, 1], [2, 1, 1]];
        for (const p of list) for (let v = 0; v < p.s; v++) for (let u = 0; u < p.s; u++) {
          const x = p.x + u, y = p.y + v;
          if (x < 1 || x > 6 || y < topY - 1 || y >= h) continue;
          if (p.s === 3 && (u === 2 || u === 0) && (v === 2 || v === 0) && !(u === 0 && v === 0)) continue;
          let i = (p.s === 3 ? S3 : S2)[v][u] - p.dim;
          if (u === 0 && v === 0 && p.s === 3 && !p.dim) i = 4;
          m[y * 8 + x] = i;
        }
        piles.set(pk, m);
        return m;
      };
      const drawJar = (L, x0, yb, h, C, open, sd, globe, multi) => {
        const yt = yb - h, w = 8;
        if (globe && !open) {
          const r = 3.8, cx = x0 + 3.5, cy = yb - 4;
          K.ell(L, cx, cy, r, r, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            if (rr > 0.72) return nx < 0 ? glass[2] : glass[1];
            if (ny < -0.3) return mix(wall[1], glass[1], 0.35);
            const Cuse = multi ? multi[((x + y) % multi.length)] : C;
            return ((x + y) & 1) ? Cuse[3] : Cuse[2];
          });
          put(L, x0 + 1, yb - 5, glass[3]);
          rect(L, x0 + 1, yb - 9, 6, 2, brass[2]); rect(L, x0 + 1, yb - 9, 6, 1, brass[3]);
          return;
        }
        for (let y = yt; y <= yb; y++) for (let x = x0; x < x0 + w; x++) {
          const neck = y < yt + 2, sx = x - x0;
          if (neck && (sx < 1 || sx > 6)) continue;
          if (y === yt + 2 && (sx === 0 || sx === w - 1)) continue;
          const rim = sx === (neck ? 1 : 0) || sx === (neck ? 6 : w - 1) || y === yb;
          let c;
          if (rim) c = sx === 0 || (neck && sx === 1) ? glass[2] : glass[1];
          else if (y < yt + (open ? 4 : 3)) c = mix(wall[1], glass[1], 0.35);
          else {
            const i = pileOf(h, open, sd)[(y - yt) * 8 + sx];
            const Cuse = multi ? multi[((x >> 1) + (y >> 1)) % multi.length] : C;
            c = i >= 0 ? Cuse[i] : y < yt + (open ? 5 : 4) ? mix(wall[1], glass[1], 0.35) : Cuse[0];
          }
          if (!rim && sx === 1 && y > yt + 4 && y < yb - 2) c = mix(c, glass[3], 0.55);
          put(L, x, y, c);
        }
        if (!open) { rect(L, x0, yt - 2, 8, 2, brass[2]); rect(L, x0, yt - 2, 8, 1, brass[3]); put(L, x0, yt - 1, brass[1]); put(L, x0 + 7, yt - 1, brass[1]); }
      };

      // Shelf jars metadata (so tapping a jar pops THAT jar's exact sweets!)
      const isGlobe = styleK === 'Apothecary Arch';
      const jarMeta = [];
      if (styleK !== 'Bay Window') {
        jarMeta.push({ x: 1, yb: SH1 - 1, h: 12 + tallness[0], C: SW(jarK[0]), sd: seed + 0, popAt: -99 });
        jarMeta.push({ x: 10, yb: SH1 - 1, h: 12 + tallness[1], C: SW(jarK[1]), sd: seed + 1, popAt: -99 });
      }
      jarMeta.push({ x: 33, yb: SH1 - 1, h: 12 + tallness[2], C: SW(jarK[2]), sd: seed + 2, popAt: -99 });
      jarMeta.push({ x: 42, yb: SH1 - 1, h: 12 + tallness[3], C: SW(jarK[3]), sd: seed + 3, popAt: -99 });
      if (styleK !== 'Bay Window') jarMeta.push({ x: 1, yb: SH2 - 1, h: 10 + tallness[4], C: SW(jarK[4]), sd: seed + 9, popAt: -99 });
      jarMeta.push({ x: 42, yb: SH2 - 1, h: 10 + tallness[5], C: SW(jarK[5]), sd: seed + 11, popAt: -99 });

      const shelf = { n, d: new Uint32Array(n * n) };
      jarMeta.forEach(jm => drawJar(shelf, jm.x, jm.yb, jm.h, jm.C, false, jm.sd, isGlobe));
      K.commit(B, shelf, INK);

      const lay = { n, d: new Uint32Array(n * n) }, lay2 = { n, d: new Uint32Array(n * n) };
      const apronR = lit5(hx('#a89884'), key, amb);
      const catR = catGinger ? lit5(hx('#d47634'), key, amb) : lit5(hx('#383440'), key, amb);
      let act = 'idle', actAt = -0.2, actLen = 0.4, scoops = 0, extra = 0, pile = 3, bagFill = 2;
      let ev = 0, panChime = -99, propKick = -99;
      const drops = [];
      const SC = 2.3, TP = 2.6, JM = [JX + 4, JY], PM = [PX, PY - 4], BM = [BGX + 5, BGY - 9];
      const spawnCandy = (bx, by, C, count, multi) => {
        ev++;
        for (let k = 0; k < count; k++) {
          const a = -0.4 - K.hash(ev, k, 21) * 2.3, sp = 8 + K.hash(ev, k, 22) * 15;
          const Cuse = multi ? multi[(ev + k) % multi.length] : C;
          drops.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 8, life: 1.15, C: Cuse });
        }
        while (drops.length > 48) drops.shift();
      };

      return (t, dt) => {
        const ptr = ptrOf(g, flip), down = g.input.down && g.input.inside;
        for (const p of tapsOf(g, flip)) {
          extra = Math.min(2, extra + 1);
          // Check shelf jars first
          let hitJar = null;
          for (const jm of jarMeta) {
            if (p.x >= jm.x - 1 && p.x <= jm.x + 9 && p.y >= jm.yb - jm.h - 3 && p.y <= jm.yb + 1) { hitJar = jm; break; }
          }
          if (hitJar) {
            hitJar.popAt = t;
            spawnCandy(hitJar.x + 4, hitJar.yb - hitJar.h, hitJar.C, 8);
          } else if (hyp(p.x - PX, p.y - PY) < 9) {
            panChime = t; pile = Math.min(SLOT.length, pile + 3); bagFill = Math.min(4, bagFill + 1);
            spawnCandy(PX, PY - 2, scoopC, 7, scoopMulti);
          } else if (p.x < 14 && p.y > 24) {
            propKick = t;
            spawnCandy(p.x, p.y, scoopC, 8, allSweets);
          } else {
            spawnCandy(p.x, p.y, scoopC, 8, scoopMulti || allSweets);
          }
        }
        if (down) {
          ev++;
          const Cuse = scoopMulti ? scoopMulti[ev % scoopMulti.length] : allSweets[ev % allSweets.length];
          drops.push({ x: ptr.x, y: ptr.y, vx: (K.hash(ev, 1, 88) - 0.5) * 9, vy: -4 - K.hash(ev, 2, 88) * 6, life: 1.0, C: Cuse });
          while (drops.length > 48) drops.shift();
        }

        if (t - actAt >= actLen) {
          if (act === 'scoop') { pile = Math.min(SLOT.length, pile + 3); scoops++; }
          if (act === 'tip') { pile = 0; scoops = 0; extra = 0; bagFill = bagFill >= 4 ? 2 : bagFill + 1; }
          actAt = t;
          if (act === 'tip') { act = 'idle'; actLen = 0.8; }
          else if (scoops < 2 + extra && pile < SLOT.length) { act = 'scoop'; actLen = SC; }
          else { act = 'tip'; actLen = TP; }
        }
        const c = t - actAt;
        d.set(bg);
        // Lamp or candlelight flame
        for (let y = 0; y < 2; y++) put(g, LX, y, wood[0]);
        rect(g, LX - 2, 2, 5, 1, brass[2]); rect(g, LX - 3, 3, 7, 1, mix(key, WHITE, 0.2)); rect(g, LX - 1, 4, 3, 1, WHITE); put(g, LX - 3, 3, brass[3]); put(g, LX + 3, 3, brass[1]);
        // Jar lid hop on tapped shelf jars
        for (const jm of jarMeta) {
          const jp = cl((t - jm.popAt) / 0.45, 0, 1);
          if (jp > 0 && jp < 1) {
            const lift = Math.round(Math.sin(jp * Math.PI) * 3);
            rect(g, jm.x + 1, jm.yb - jm.h - 2 - lift, 6, 2, brass[4]);
          }
        }
        // Shopkeeper
        lay.d.fill(0);
        keeper(lay, MX, 6, CT, { sk: skin, hair, style, shirt: card, apron: apronR, tache, blink: (t % 3.9) < 0.15 });
        K.commit(g, lay, INK);
        // Hands & scoop/tip animation
        let hand = [MX - 8, 24], scoopA = 0, panAt = [PX, PY], panA = 0, falling = [], hold = [MX + 6, 26];
        if (act === 'scoop') {
          const u = c / SC;
          if (u < 0.25) hand = [JM[0], JM[1] + 3 * Math.sin(u / 0.25 * Math.PI)];
          else if (u < 0.55) { const v = ease((u - 0.25) / 0.3); hand = [JM[0] + (PM[0] - JM[0]) * v, JM[1] + (PM[1] - JM[1]) * v - 4 * Math.sin(v * Math.PI)]; }
          else if (u < 0.8) { hand = PM; scoopA = 1; const v = (u - 0.55) / 0.25; for (let k = 0; k < 3; k++) { const f = cl(v * 1.6 - k * 0.3, 0, 1); if (f > 0 && f < 1) falling.push([PM[0] + 1 + k - 2, PM[1] + 1 + f * 4, k]); } }
          else { const v = ease((u - 0.8) / 0.2); hand = [PM[0] + (JM[0] - PM[0]) * v, PM[1] + (JM[1] - PM[1]) * v - 2 * Math.sin(v * Math.PI)]; }
        } else if (act === 'tip') {
          const u = c / TP, lift = ease(u / 0.3) * (1 - ease((u - 0.75) / 0.25));
          panAt = [PX + (BM[0] - PX) * lift, PY + (BM[1] - PY) * lift];
          panA = 0.75 * ease((u - 0.3) / 0.2) * (1 - ease((u - 0.62) / 0.13));
          hold = [panAt[0] - 6 * Math.cos(panA), panAt[1] - 6 * Math.sin(panA) + 1];
          if (u > 0.4 && u < 0.7) for (let k = 0; k < 4; k++) { const f = ((u - 0.4) / 0.3 * 2 + k * 0.27) % 1; falling.push([BGX + 2 + (k % 3), BM[1] + 2 + f * 6, k]); }
        }
        // Pan bounce when tapped
        const chiming = (t - panChime) < 0.55;
        if (chiming) { panAt[1] -= Math.round(Math.sin((t - panChime) / 0.55 * Math.PI) * 2); panA += Math.sin((t - panChime) * 18) * 0.22; }

        // Open jar on counter + lid (tucked away if a counter prop occupies the left edge) + brass candle in Candlelight
        lay2.d.fill(0);
        drawJar(lay2, JX, CT, 12, scoopC, true, seed + 20, false, scoopMulti);
        if (propK === 'Coin & Hands') { rect(lay2, JX - 6, CT - 1, 6, 1, brass[2]); rect(lay2, JX - 6, CT - 2, 6, 1, brass[3]); }
        if (cand) {
          rect(lay2, 44, CT - 4, 2, 4, bagW[3]); rect(lay2, 43, CT - 1, 4, 1, brass[3]);
          const fl = Math.floor(t * 7) & 1;
          put(lay2, 44 + fl, CT - 5, hx('#ffaa38')); put(lay2, 44, CT - 6, hx('#fff4b8'));
        }
        K.commit(g, lay2, INK);
        // Scales body & spinning dial needle
        lay2.d.fill(0);
        for (let y = PY + 4; y < CT; y++) for (let x = PX - 5; x <= PX + 5; x++) put(lay2, x, y, x === PX - 5 ? enamel[3] : x === PX + 5 ? enamel[1] : y === PY + 4 ? enamel[3] : enamel[2]);
        K.ell(lay2, PX + 0.5, PY + 7.5, 3, 2.6, enamel[4]);
        const needle = -1.2 + Math.min(pile, 12) / 12 * 2.2 * (act === 'tip' && panAt[1] < PY - 1 ? 0 : 1) + (chiming ? Math.sin(t * 24) * 1.2 : 0);
        put(lay2, PX, PY + 7, INK); put(lay2, PX + Math.round(Math.sin(needle) * 2), PY + 7 - Math.round(Math.cos(needle) * 2), hx('#b8342a'));
        rect(lay2, PX - 1, PY + 3, 3, 1, brass[2]);
        K.commit(g, lay2, INK);
        // Striped paper bag heaped with sweets
        lay2.d.fill(0);
        for (let r = 0; r < bagFill; r++) for (let i = 0; i < 4 - r; i++) drawSweet(lay2, BGX + 1 + r + i * 2, BGY + 1 - r * 1.6, scoopC, i + r * 3, scoopMulti);
        const pinch = [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0];
        for (let y = BGY + 1; y < CT; y++) {
          const ry = y - BGY, pl = pinch[ry] || 0, pr = ry > 2 && ry < 9 ? 1 : 0;
          for (let x = BGX + pl; x < BGX + BGW - pr; x++) {
            const sx = x - BGX, band = ry >= 6 && ry <= 7, P5 = band ? bagC : bagW;
            let c = x === BGX + pl ? P5[3] : x === BGX + BGW - pr - 1 ? P5[1] : P5[2];
            if (ry === 1) c = bagW[sx < 2 ? 4 : 3];
            if (ry === 2) c = bagW[0];
            if (!band && ((ry === 4 && sx === 6) || (ry === 9 && sx === 3) || (ry === 10 && sx === 2))) c = bagW[1];
            put(lay2, x, y, c);
          }
        }
        for (let x = BGX; x < BGX + BGW; x += 2) put(lay2, x, BGY, bagW[3]);
        drawSweet(lay2, BGX - 3, CT - 2, scoopC, 0, scoopMulti); drawSweet(lay2, BGX - 2, CT - 1, scoopC, 1, scoopMulti);
        K.commit(g, lay2, INK);
        // Pan and pile
        lay2.d.fill(0);
        drawPan(lay2, panAt[0], panAt[1], panA, pile, scoopC, brass, scoopMulti);
        K.commit(g, lay2, INK);
        if (chiming) { put(g, PX - 7, PY - 2, WHITE); put(g, PX + 7, PY - 2, brass[4]); }
        for (const [x, y, k] of falling) drawSweet(g, x, y, scoopC, k, scoopMulti);
        // Shopkeeper arms & scoop
        arm(g, MX - 5, 15, hand[0], hand[1], card[2], skin, 0.5);
        const sc = Math.round(hand[0]), sy = Math.round(hand[1]);
        if (scoopA) { rect(g, sc - 1, sy + 1, 4, 2, glass[2]); put(g, sc + 2, sy + 2, glass[1]); }
        else { rect(g, sc - 2, sy + 1, 4, 2, glass[2]); put(g, sc - 2, sy + 1, glass[3]); if (act === 'scoop' && c / SC > 0.25 && c / SC < 0.55) drawSweet(g, sc - 2, sy - 1, scoopC, 0, scoopMulti); }
        arm(g, MX + 4, 15, hold[0], hold[1], card[1], skin, 0.5);

        // Counter edge props: Coin & Hands / Lollipop Crock / Gumball Globe / Shop Cat
        lay2.d.fill(0);
        const offer = act === 'tip' ? 1 : 0, tapF = (t % 2.3) < 0.25 ? 1 : 0, perk = (t - propKick) < 0.8;
        if (propK === 'Lollipop Crock') {
          rect(lay2, 2, CT - 4, 6, 5, bagW[2]); rect(lay2, 2, CT - 4, 6, 1, bagW[4]); rect(lay2, 2, CT - 2, 6, 1, bagC[2]);
          const pops = [[2, CT - 9, allSweets[0]], [5, CT - 11, allSweets[2]], [7, CT - 8, allSweets[4]]];
          for (const [lx, ly, PC] of pops) {
            X.line(lay2, lx, ly + 2, 5, CT - 4, bagW[3]);
            K.ell(lay2, lx, ly - (perk ? 1 : 0), 2.2, 2.2, PC[3]); put(lay2, lx, ly - (perk ? 1 : 0), WHITE);
          }
        } else if (propK === 'Gumball Globe') {
          rect(lay2, 2, CT - 3, 6, 4, bagC[2]); rect(lay2, 3, CT - 4, 4, 1, brass[3]);
          K.ell(lay2, 4.5, CT - 7.5, 3.6, 3.4, (x, y, nx, ny) => (nx * nx + ny * ny > 0.68 ? glass[2] : allSweets[(x + y + (perk ? Math.floor(t * 12) : 0)) % allSweets.length][3]));
          put(lay2, 3, CT - 9, WHITE);
        } else if (propK === 'Shop Cat') {
          rect(lay2, 2, CT - 5, 5, 5, catR[2]); rect(lay2, 3, CT - 4, 3, 3, catGinger ? catR[3] : bagW[3]);
          rect(lay2, 2, CT - 8, 5, 3, catR[2]); put(lay2, 2, CT - 9 - (perk ? 1 : 0), catR[3]); put(lay2, 6, CT - 9 - (perk ? 1 : 0), catR[3]);
          put(lay2, 3, CT - 7, hx('#f4e268')); put(lay2, 5, CT - 7, hx('#f4e268'));
          const tw = Math.sin(t * (perk ? 9 : 2.5)) > 0 ? 1 : 0;
          put(lay2, 1, CT - 2 - tw, catR[2]); put(lay2, 0, CT - 3 - tw, catR[3]);
        } else {
          // Left hand tapping counter
          rect(lay2, 14, CT, 4, 2, cuSk[1]); put(lay2, 14, CT, cuSk[2]); put(lay2, 17, CT + 1, cuSk[0]);
          if (tapF) put(lay2, 15, CT - 1, cuSk[2]);
          rect(lay2, 14, CT + 2, 4, 2, cuff[1]); put(lay2, 14, CT + 2, cuff[2]);
        }
        // Right customer hand holding out a gleaming gold coin
        const ry0 = CT - offer;
        rect(lay2, 28, ry0, 4, 2, cuSk[1]); put(lay2, 28, ry0, cuSk[2]); put(lay2, 31, ry0 + 1, cuSk[0]);
        rect(lay2, 28, ry0 + 2, 4, 2, cuff[1]); put(lay2, 28, ry0 + 2, cuff[2]);
        rect(lay2, 29, ry0 - 3, 3, 3, coin[2]); put(lay2, 29, ry0 - 3, coin[3]); put(lay2, 31, ry0 - 1, coin[0]);
        K.commit(g, lay2, INK);

        // Live bouncing candies from taps & drag stream!
        for (let i = drops.length - 1; i >= 0; i--) {
          const sp = drops[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 30 * dt;
          if (sp.y > CT - 1) { sp.y = CT - 1; sp.vy = -Math.abs(sp.vy) * 0.45; sp.vx *= 0.78; }
          sp.life -= dt; if (sp.life <= 0) { drops.splice(i, 1); continue; }
          drawSweet(g, sp.x, sp.y, sp.C, i);
        }
        // Rare Find bespoke additions (standard Sweet Shop only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Golden Ticket: gleaming gold foil ticket peeking out of the striped sweet bag with sweeping shimmer glint!
          const gx = BGX + 5, gy = BGY - 4;
          const sheen = Math.floor(t * 7) % 6;
          rect(g, gx, gy, 5, 4, hx('#d89c20'));
          rect(g, gx + 1, gy + 1, 3, 2, hx('#f8d658'));
          put(g, gx, gy, hx('#fff4b8')); put(g, gx + 4, gy + 3, hx('#986814'));
          if (sheen < 4) { put(g, gx + sheen, gy + 1, WHITE); put(g, gx + sheen, gy + 2, hx('#fff6c0')); }
          if (Math.sin(t * 5) > 0.35) { put(g, gx - 1, gy - 1, WHITE); put(g, gx + 5, gy, hx('#ffe878')); }
        } else if (rf.tier === 2) {
          // Secret · Sugar Mouse: adorable spun-sugar pink & white candy mouse scurrying along the wooden counter ledge!
          const mx0 = Math.round(19 + Math.sin(t * 1.4) * 3.5), my0 = CT + 1;
          const dir = Math.cos(t * 1.4) >= 0 ? 1 : -1;
          const mBody = hx('#ffc2d4'), mHi = hx('#fff4f8'), mEar = hx('#f07ca0');
          // Plump sugar-mouse body + head + pink ears + dark sugar-bead eye + licorice tail
          rect(g, mx0 - 2, my0 - 2, 5, 3, mBody);
          put(g, mx0 - 1, my0 - 2, mHi); put(g, mx0, my0 - 2, mHi);
          put(g, mx0 + dir * 2, my0 - 1, mHi); put(g, mx0 + dir * 2, my0 - 2, INK);
          put(g, mx0 + dir, my0 - 3, mEar); put(g, mx0, my0 - 3, mEar);
          const tw = Math.sin(t * 6) > 0 ? -1 : 0;
          put(g, mx0 - dir * 3, my0 - 1, hx('#3a2430'));
          put(g, mx0 - dir * 4, my0 - 1 + tw, hx('#3a2430'));
        }
        if (flip) mirror(g);
      };
    },
  });
})();

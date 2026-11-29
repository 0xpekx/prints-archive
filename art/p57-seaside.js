// Daily issue: from collections-replacements/lab/public/js/p57-seaside.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Seaside: painted beach huts on the front, a sandcastle with the tide coming in, and fishing boats in a
// little harbour. Each piece has rich standard variety, tactile tap & drag interactions, and three transformative
// Legendary editions (1/400 total = 1/1200 each).
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Seaside' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X, hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const sm = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };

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

  const ramp = a => a.map(hx);
  const lit5 = (c, key, amb) => [mix(c, amb, 0.62), mix(c, amb, 0.34), c, mix(c, key, 0.32), mix(c, key, 0.62)];
  const addPk = (a, b, k) => {
    const r = Math.min(255, (a & 255) + (((b & 255) * k) | 0));
    const gv = Math.min(255, ((a >> 8) & 255) + ((((b >> 8) & 255) * k) | 0));
    const bl = Math.min(255, ((a >> 16) & 255) + ((((b >> 16) & 255) * k) | 0));
    return (0xff000000 | (bl << 16) | (gv << 8) | r) >>> 0;
  };
  const line = (g, x0, y0, x1, y1, col) => {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let steps = 0; steps < 180; steps++) {
      put(g, x0, y0, col);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  };
  const addGlowDot = (g, cx, cy, rad, col, str) => {
    const n = g.n, d = g.d, r = Math.ceil(rad);
    const x0 = Math.max(0, (cx - r) | 0), x1 = Math.min(n - 1, (cx + r) | 0);
    const y0 = Math.max(0, (cy - r) | 0), y1 = Math.min(n - 1, (cy + r) | 0);
    const rr = rad * rad;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dd = dx * dx + dy * dy;
        if (dd < rr) {
          const f = (1 - Math.sqrt(dd) / rad);
          d[y * n + x] = addPk(d[y * n + x], col, f * f * str);
        }
      }
    }
  };

  // Commit a scratch layer within a box onto the picture, with a 1-cell ink outline
  const commitBox = (gg, L, ik, x0, y0, x1, y1) => {
    const n = gg.n, sd = L.d;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(n - 1, x1 | 0); y1 = Math.min(n - 1, y1 | 0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x; if (sd[i]) continue;
      if ((x > 0 && sd[i - 1]) || (x < n - 1 && sd[i + 1]) || (y > 0 && sd[i - n]) || (y < n - 1 && sd[i + n])) gg.d[i] = ik;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (sd[i]) { gg.d[i] = sd[i]; sd[i] = 0; } }
  };

  // ---------------------------------------------------------------- gulls, shared
  const GULL_FLY = [
    K.spr(['k.....k', '.g...g.', '..gwg..', '...w...']),
    K.spr(['.......', '.......', 'kggwggk', '...w...']),
    K.spr(['.......', '.......', '.ggwgg.', 'k..w..k']),
    K.spr(['.......', 'k.....k', '.ggwgg.', '...w...']),
  ];
  const GULL_SIT = K.spr(['..ww..', '..wwo.', 'kgwww.', '.gggw.', '..o.o.']);
  const GULL_SIT2 = K.spr(['......', '..ww..', 'kgwwwo', '.gggw.', '..o.o.']);
  const gullFly = (g, x, y, k, C) => K.blit(g, GULL_FLY[k], Math.round(x) - 3, Math.round(y) - 2, { k: C.tip, g: C.wing, w: C.body });
  const gullSit = (g, x, y, flip, peck, C) => {
    const sp = peck ? GULL_SIT2 : GULL_SIT, x0 = Math.round(x) - (flip ? 3 : 2), y0 = Math.round(y) - 4, body = ch => (ch === 111 ? 0 : C.out);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) K.blit(g, sp, x0 + dx, y0 + dy, body, flip);
    K.blit(g, sp, x0, y0, { k: C.tip, g: C.wing, w: C.body, o: C.beak }, flip);
  };
  const gullCols = (key, amb) => ({ body: mix(hx('#f6f6f2'), key, 0.15), wing: mix(hx('#a8b0c0'), amb, 0.15), tip: mix(hx('#262838'), amb, 0.2), beak: hx('#f2b030'), out: mix(hx('#1e2238'), amb, 0.3) });
  const flapFrame = (t, ph) => { const c = frac(t * 0.35 + ph); return c < 0.55 ? [0, 1, 2, 1][Math.floor(t * 7 + ph * 10) & 3] : 3; };

  // ================================================================ 1. BEACH HUTS
  const HUT_SKY = {
    Bright: {
      sky: ramp(['#4688d6', '#5f9ede', '#7ab4e8', '#9ecbf0']), sea: ramp(['#a8d2ec', '#3a78b8', '#2f6aa8', '#3886b8', '#56aac6']), foam: hx('#f4fafc'),
      cloud: ramp(['#a8c2e0', '#dce8f4', '#ffffff']), key: hx('#fff0c8'), amb: hx('#2a386a'), sunL: true,
    },
    Blustery: {
      sky: ramp(['#46587e', '#5d7094', '#768aa8', '#94a6be']), sea: ramp(['#9eaec2', '#3c5874', '#314c68', '#42647e', '#5c8296']), foam: hx('#edf2f6'),
      cloud: ramp(['#5e6c88', '#94a2b8', '#c8d2e0']), key: hx('#e8ecea'), amb: hx('#202842'), sunL: true, rain: true,
    },
    Sunset: {
      sky: ramp(['#363474', '#5e468a', '#96548a', '#ce6a7c', '#f2986c']), sea: ramp(['#f2aa78', '#7c5488', '#58447e', '#62508c', '#7c6698']), foam: hx('#ffe2c4'),
      cloud: ramp(['#684276', '#c06c7c', '#ffbe8a']), key: hx('#ffb464'), amb: hx('#322658'), sun: ramp(['#ff9448', '#ffd07a', '#fff4d4']), sunL: false, lamp: true,
    },
    Twilight: {
      sky: ramp(['#101534', '#18204a', '#262c60', '#3d3a76', '#5c4b84']), sea: ramp(['#524a7c', '#1e2854', '#162048', '#1e2c5c', '#2c3f70']), foam: hx('#b8cae6'),
      cloud: ramp(['#1c2450', '#30386a', '#4c5286']), key: hx('#ffc474'), amb: hx('#121636'), moon: true, sunL: false, lamp: true, lights: true,
    },
    Rainbow: {
      sky: ramp(['#4a86ce', '#66a0de', '#86bae8', '#b0d4f0']), sea: ramp(['#b6daee', '#3876b4', '#2e68a2', '#3c88b8', '#5eb0ca']), foam: hx('#f6fcfe'),
      cloud: ramp(['#a0bad8', '#d8e6f4', '#ffffff']), key: hx('#fff4d0'), amb: hx('#2c3c6e'), sunL: true, rainbow: true,
    },
  };
  const HUT_PAINT = {
    Pastel: ['#62c29a', '#f2cc4e', '#ee8a9e', '#64a8e4', '#a68ed8', '#f29a64'],
    Bright: ['#d8483a', '#f2be2e', '#3a76c8', '#2e9a6a', '#ee7a3a', '#2e5aa8'],
    Striped: ['#d8483a', '#3a76c8', '#2e9a6a', '#f2be2e', '#e2607e'],
    Nautical: ['#244478', '#e6dfd0', '#c83e36', '#326a8e', '#d8a642'],
  };
  const TRIM = hx('#e8e2d2'), INK_H = hx('#1e2036');
  const ROOFS = ['#f4f0e4', '#c8463a', '#3a4868', '#2c6a8a', '#f4f0e4'];
  const FLAGS = ['#e0483a', '#f4c430', '#3a78d0', '#f4f0e4', '#2e9a6a', '#ee86a2'];

  // ---------------- Beach Huts Legendaries
  function makeBeachHutsLeg(leg, U, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, seed = LR.int(1, 999);
    const hor = Math.round(n * 0.42), backY = Math.round(n * 0.64), B = Math.round(n * 0.8);

    // L0: Lantern Pier — Nocturnal glowing paper-lantern pavilions over a bioluminescent / mirror sea
    if (leg.id === 0) {
      const glowK = wpick(LR, [['Amber', 3], ['Jade', 2.5], ['Vermilion', 2.5]]);
      const seaK = wpick(LR, [['Biolum', 3], ['Mirror', 2.5], ['Starlit', 2]]);
      const skyK = wpick(LR, [['Lanterns', 3], ['Crescent', 2.5], ['Fireworks', 2.2]]);
      T(g, 'Glow', glowK); T(g, 'Sea', seaK); T(g, 'Sky', skyK);
      const glowR = glowK === 'Amber' ? ramp(['#6a2a12', '#c85c1c', '#f6a838', '#ffe28c', '#fff7d8'])
        : glowK === 'Jade' ? ramp(['#0e3e44', '#1e7c78', '#44c2aa', '#96ecd2', '#e4fff4'])
        : ramp(['#58141c', '#b42a32', '#f0584c', '#ffa688', '#ffe4d4']);
      const bioC = glowK === 'Jade' ? hx('#ffe08c') : hx('#58d8e8');
      const skyR = ramp(['#070b1e', '#0d1532', '#16224a', '#243260']);
      const seaR = ramp(['#1c2c52', '#121e3e', '#0c1632', '#0a1228']);
      const ink = hx('#090c1c'), wood = ramp(['#141224', '#241e34', '#382e4a', '#564868']);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, skyR);
      for (let y = hor; y < n; y++) { const v = (y - hor) / (n - hor); const sc = seaR[v < 0.25 ? 0 : v < 0.55 ? 1 : v < 0.82 ? 2 : 3]; for (let x = 0; x < n; x++) bg[y * n + x] = sc; }
      for (let k = 0; k < Math.round(14 * s); k++) put(g0, LR.int(1, n - 2), LR.int(1, hor - 3), mix(hx('#eef4ff'), skyR[1], LR.range(0.1, 0.55)));
      const open = LR.sign();
      const huts = [];
      const count = LR.int(3, 4);
      const hw = Math.round((count === 3 ? 9.5 : 7.5) * s);
      let x = Math.round(s);
      for (let k = 0; k < count; k++) {
        const wallH = Math.round(hw * LR.range(1.0, 1.18)), roofH = Math.round(hw * 0.44);
        const top = B - wallH;
        huts.push({ x, w: hw, wallH, roofH, top, k, open: LR.bool(0.75) ? 1 : 0, force: 0, forceT: -99, flare: 0 });
        x += hw + Math.round(2 * s);
      }
      if (open < 0) { const shift = n - (huts[huts.length - 1].x + huts[huts.length - 1].w) - Math.round(s); for (const h of huts) h.x += shift; }
      const moonX = open > 0 ? Math.round(n * 0.84) : Math.round(n * 0.16), moonY = Math.round(hor * 0.36);
      if (skyK === 'Crescent') {
        K.glow(g0, moonX, moonY, 7.5 * s, glowR[3], 3, 0.28);
        K.ell(g0, moonX, moonY, 3 * s, 3 * s, (x2, y2, nx, ny) => (Math.hypot(nx - 0.52, ny + 0.18) < 0.82 ? 0 : glowR[4]));
      }
      // Static pier deck & pilings + silhouetted pavilion frames
      const Lr = K.layer(n);
      const pierX0 = Math.max(0, huts[0].x - Math.round(2 * s)), pierX1 = Math.min(n - 1, huts[huts.length - 1].x + huts[huts.length - 1].w + Math.round(2 * s));
      rect(Lr, pierX0, B, pierX1 - pierX0 + 1, Math.max(2, Math.round(2 * s)), wood[2]);
      rect(Lr, pierX0, B, pierX1 - pierX0 + 1, 1, mix(wood[3], glowR[2], 0.35));
      for (let px = pierX0 + 1; px <= pierX1 - 1; px += Math.round(6 * s)) rect(Lr, px, B + Math.round(2 * s), Math.max(1, Math.round(1.2 * s)), n - B, wood[1]);
      for (const h of huts) {
        // Dark lacquered timber pavilion with upturned curved eaves
        rect(Lr, h.x, h.top, h.w, h.wallH, wood[1]);
        rect(Lr, h.x, h.top, 1, h.wallH, wood[3]); rect(Lr, h.x + h.w - 1, h.top, 1, h.wallH, wood[0]);
        for (let r = 0; r < h.roofH; r++) {
          const y = h.top - h.roofH + r;
          const half = Math.round((r + 1) / h.roofH * (h.w / 2 + 1.8 * s));
          const cx = h.x + h.w / 2;
          for (let xx = Math.round(cx - half); xx < Math.round(cx + half); xx++) {
            if (xx < 0 || xx >= n) continue;
            const rim = r === h.roofH - 1 || xx === Math.round(cx - half) || xx === Math.round(cx + half) - 1;
            Lr.d[y * n + xx] = rim ? mix(wood[3], glowR[2], 0.45) : wood[0];
          }
        }
        put(Lr, Math.round(h.x + h.w / 2), h.top - h.roofH - 1, glowR[3]);
        // Glowing shoji paper window/door grid inside
        h.dx = h.x + Math.max(1, Math.round(h.w * 0.2)); h.dw = h.w - (h.dx - h.x) * 2;
        h.dy = h.top + Math.round(2 * s); h.dh = h.wallH - Math.round(3 * s);
      }
      const front = new Uint32Array(n * n);
      K.commit({ n, d: front }, Lr, ink);
      // Floating sky lanterns & fireworks
      const floaters = Array.from({ length: skyK === 'Lanterns' ? 6 : 2 }, (_, i) => ({
        x: LR.range(0.08, 0.92) * n, y: LR.range(0.06, hor - 2), sp: LR.range(0.8, 1.8) * s, ph: LR.range(0, TAU),
      }));
      const sparks = [];
      let tapId = 0, dragX = -1, dragY = -1, dragAmt = 0;
      const anchors = huts.map(h => [h.x + h.w / 2, h.top - h.roofH - Math.round(2 * s)]);
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapId++;
          let hit = null, bd = 1e9;
          for (const h of huts) { const dd = Math.hypot(h.x + h.w / 2 - tx, h.top + h.wallH / 2 - ty); if (dd < bd) { bd = dd; hit = h; } }
          if (hit && ty > hor * 0.7) {
            hit.open = hit.open ? 0 : 1; hit.flare = 1;
            sparks.push({ x: hit.x + hit.w / 2, y: hit.top - 1, vx: (K.hash(tapId, 1, seed) - 0.5) * 2, vy: -2.4 * s, life: 4.5, kind: 'lantern' });
          } else {
            for (let k = 0; k < 10; k++) {
              const a = k / 10 * TAU + K.hash(tapId, k, seed) * 0.4, sp2 = (3 + K.hash(k, tapId, seed) * 4) * s;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, life: 1.6, kind: 'burst' });
            }
          }
        }
        if (g.input.down && g.input.inside) {
          dragX = g.input.x * n; dragY = g.input.y * n; dragAmt = 1;
          if (((t * 12) | 0) % 2 === 0) sparks.push({ x: dragX, y: dragY, vx: (K.hash((t * 20) | 0, 3, seed) - 0.5) * 3, vy: -1.6 * s, life: 1.4, kind: 'mote' });
        } else dragAmt = Math.max(0, dragAmt - dt * 2);

        d.set(bg);
        // Sea reflections of the glowing huts + seaK effects
        for (const h of huts) {
          const lit = h.open ? 0.72 + 0.15 * Math.sin(t * 2.4 + h.k) + h.flare * 0.25 : 0.28;
          const cx = h.x + h.w / 2;
          for (let y = B + Math.round(2 * s); y < n; y++) {
            const v = (y - B) / (n - B), wob = Math.round(Math.sin(y * 1.4 + t * 2.8 + h.k) * (0.8 + v * 1.4));
            const hw2 = Math.max(1, Math.round(h.dw * 0.55 * (1 - v * 0.35)));
            const rowOn = seaK === 'Mirror' ? true : K.hash(y, ((t * 4) | 0) + h.k, seed) < 0.72;
            if (!rowOn) continue;
            for (let xx = Math.round(cx - hw2) + wob; xx <= Math.round(cx + hw2) + wob; xx++) {
              if (xx >= 0 && xx < n) d[y * n + xx] = addPk(d[y * n + xx], glowR[2], lit * (1 - v * 0.65) * 0.75);
            }
          }
        }
        if (seaK === 'Biolum') {
          for (let k = 0; k < Math.round(16 * s); k++) {
            const bx = Math.floor(frac(K.hash(k, 1, seed) + t * 0.03 * (k & 1 ? 1 : -1)) * n);
            const by = Math.floor(hor + 1 + K.hash(k, 2, seed) * (n - hor - 2));
            const br = Math.sin(t * 3 + k * 1.7) * 0.5 + 0.5;
            if (br > 0.35) { d[by * n + bx] = addPk(d[by * n + bx], bioC, br * 0.85); if (bx + 1 < n) d[by * n + bx + 1] = addPk(d[by * n + bx + 1], bioC, br * 0.45); }
          }
        } else if (seaK === 'Starlit') {
          for (let k = 0; k < Math.round(14 * s); k++) {
            const sx = Math.floor(K.hash(k, 5, seed) * n), sy = Math.floor(hor + 1 + K.hash(k, 6, seed) * (B - hor - 2));
            if (Math.sin(t * 4 + k * 2.1) > 0.2) put(g, sx, sy, glowR[3]);
          }
        }
        // Sky lanterns & periodic fireworks
        for (const fl of floaters) {
          const ly = ((fl.y - t * fl.sp) % (hor + 4) + (hor + 4)) % (hor + 4) - 2;
          const lx = fl.x + Math.sin(t * 0.9 + fl.ph) * 2.2 * s;
          if (ly >= 0 && ly < hor) {
            addGlowDot(g, lx, ly, 3.2 * s, glowR[1], 0.5);
            put(g, Math.round(lx), Math.round(ly), glowR[4]);
            put(g, Math.round(lx), Math.round(ly) + 1, glowR[2]);
          }
        }
        if (skyK === 'Fireworks') {
          const cyc = t * 0.45, ci = Math.floor(cyc), ph = frac(cyc);
          if (ph < 0.72) {
            const fx = open > 0 ? n * (0.72 + K.hash(ci, 1, seed) * 0.2) : n * (0.08 + K.hash(ci, 1, seed) * 0.2);
            const fy = hor * (0.24 + K.hash(ci, 2, seed) * 0.32);
            const rad = sm(ph / 0.55) * 6.5 * s, fade = 1 - sm((ph - 0.25) / 0.47);
            for (let k = 0; k < 10; k++) {
              const a = k / 10 * TAU + ci;
              const px = Math.round(fx + Math.cos(a) * rad), py = Math.round(fy + Math.sin(a) * rad + ph * ph * 2.5 * s);
              if (px >= 0 && px < n && py >= 0 && py < hor) d[py * n + px] = addPk(d[py * n + px], k & 1 ? glowR[4] : bioC, fade);
            }
          }
        }
        // Front pavilions + glowing paper doors + overhead lantern string
        for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
        for (const h of huts) {
          h.flare = Math.max(0, h.flare - dt * 1.4);
          const pulse = 0.85 + 0.15 * Math.sin(t * 3 + h.k * 1.9);
          const on = h.open || h.flare > 0.1;
          for (let y = h.dy; y < h.dy + h.dh; y++) for (let xx = h.dx; xx < h.dx + h.dw; xx++) {
            if (xx < 0 || xx >= n) continue;
            const bar = (xx === h.dx + (h.dw >> 1)) || (y === h.dy + (h.dh >> 1));
            d[y * n + xx] = bar ? wood[1] : on ? (y < h.dy + 2 ? glowR[4] : glowR[3]) : glowR[1];
          }
          if (on) addGlowDot(g, h.dx + h.dw / 2, h.dy + h.dh / 2, h.dw * 0.95, glowR[2], 0.38 * pulse + h.flare * 0.25);
        }
        // String of glowing round paper lanterns
        for (let a = 0; a + 1 < anchors.length; a++) {
          const [x0, y0] = anchors[a], [x1, y1] = anchors[a + 1], span = x1 - x0;
          for (let xx = Math.max(0, Math.floor(x0)); xx <= Math.min(n - 1, Math.ceil(x1)); xx++) {
            const u = (xx - x0) / Math.max(1, span), yy = Math.round(y0 + (y1 - y0) * u + (1.5 + Math.sin(t * 2 + a) * 0.4) * s * 4 * u * (1 - u));
            put(g, xx, yy, wood[3]);
            if (Math.round(xx - x0) % Math.max(3, Math.round(3.5 * s)) === 2 && u > 0.1 && u < 0.9) {
              addGlowDot(g, xx, yy + 2, 2.6 * s, glowR[1], 0.45);
              rect(g, xx - 1, yy + 1, 2, 2, glowR[3]); put(g, xx, yy + 1, glowR[4]);
            }
          }
        }
        // Interactive sparks & rising lanterns
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
          if (sp.kind === 'burst') sp.vy += 3.5 * s * dt;
          if (sp.life <= 0) { sparks.splice(i, 1); continue; }
          const px = Math.round(sp.x), py = Math.round(sp.y);
          if (px >= 0 && px < n && py >= 0 && py < n) {
            if (sp.kind === 'lantern') { addGlowDot(g, px, py, 3 * s, glowR[2], 0.55); put(g, px, py, glowR[4]); put(g, px, py + 1, glowR[3]); }
            else d[py * n + px] = addPk(d[py * n + px], sp.kind === 'mote' ? bioC : glowR[4], Math.min(1, sp.life));
          }
        }
        if (dragAmt > 0.05) addGlowDot(g, dragX, dragY, 4.5 * s, bioC, dragAmt * 0.45);
      };
    }

    // L1: Mercury Cabanas — Liquid Mercury Chrome beach huts with mirror-polished silver reflections, razor white speculars & dark obsidian
    if (leg.id === 1) {
      const alloyK = wpick(LR, [['Liquid Silver', 3], ['Obsidian Gold', 2.5], ['Cobalt Chrome', 2.5]]);
      const seaK = wpick(LR, [['Mercury Swell', 3], ['Mirror Pool', 2.5], ['Levitation', 2.5]]);
      const skyK = wpick(LR, [['Eclipse Arc', 3], ['Chrome Rings', 2.5], ['Horizon Beam', 2.5]]);
      T(g, 'Alloy', alloyK); T(g, 'Sea', seaK); T(g, 'Sky', skyK);
      const pal = alloyK === 'Liquid Silver'
        ? { sky: ramp(['#050814', '#0b1226', '#14203e', '#22345c']), sea: ramp(['#060a18', '#0d162c', '#182848']), chr: ramp(['#0a1020', '#243658', '#6888b2', '#c8def6', '#f4faff']), spec: hx('#ffffff'), glint: hx('#82e4ff'), deck: ramp(['#060914', '#0e1528', '#1c2a48']), ink: hx('#060914') }
        : alloyK === 'Obsidian Gold'
        ? { sky: ramp(['#0a0814', '#141024', '#221a36', '#36284c']), sea: ramp(['#0c0a18', '#18142a', '#2a2240']), chr: ramp(['#100d1c', '#362d48', '#867892', '#ecd6a6', '#fff8e2']), spec: hx('#fffef6'), glint: hx('#ffd874'), deck: ramp(['#090812', '#161324', '#28223a']), ink: hx('#090812') }
        : { sky: ramp(['#060718', '#0e1230', '#1a2050', '#2b3274']), sea: ramp(['#070a1c', '#12183a', '#202a5c']), chr: ramp(['#0a0d22', '#28346a', '#6e82c8', '#cad8fa', '#f4f7ff']), spec: hx('#ffffff'), glint: hx('#98b4ff'), deck: ramp(['#060816', '#101634', '#202b58']), ink: hx('#060816') };

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const mHor = Math.round(n * 0.48);
      K.bands(g0, 0, mHor, pal.sky);
      // Pinpoint chrome star-glints in dark obsidian sky
      for (let k = 0; k < Math.round(12 * s); k++) put(g0, LR.int(1, n - 2), LR.int(1, mHor - 5), mix(pal.chr[3], pal.sky[1], LR.range(0.15, 0.55)));
      // Deep obsidian-mercury sea backdrop
      for (let y = mHor; y < B; y++) {
        const v = (y - mHor) / Math.max(1, B - mHor);
        const sc = pal.sea[v < 0.25 ? 2 : v < 0.65 ? 1 : 0];
        for (let x = 0; x < n; x++) bg[y * n + x] = sc;
      }
      // Sleek liquid-mercury horizon seam (muted silver except bright hotspot near celestial light so roofs pop cleanly)
      const open = LR.sign();
      const celX = open > 0 ? Math.round(n * 0.8) : Math.round(n * 0.2), celY = Math.round(mHor * 0.4);
      for (let x = 0; x < n; x++) {
        const near = Math.max(0, 1 - Math.abs(x - celX) / (n * 0.36));
        bg[mHor * n + x] = (skyK === 'Horizon Beam' || near > 0.55) ? pal.chr[3] : pal.chr[2];
        if (mHor > 0 && near > 0.2) bg[(mHor - 1) * n + x] = mix(bg[(mHor - 1) * n + x], pal.glint, near * (skyK === 'Horizon Beam' ? 0.55 : 0.25));
      }
      if (skyK === 'Eclipse Arc') {
        K.glow(g0, celX, celY, 8.5 * s, pal.glint, 3, 0.4);
        K.ell(g0, celX, celY, 4.2 * s, 4.2 * s, pal.spec);
        K.ell(g0, celX, celY, 3.2 * s, 3.2 * s, pal.sky[0]);
        put(g0, celX - Math.round(3.6 * s), celY - Math.round(1.4 * s), pal.spec);
        put(g0, celX - Math.round(3.6 * s) - 1, celY - Math.round(1.4 * s), pal.glint);
        put(g0, celX - Math.round(3.6 * s) + 1, celY - Math.round(1.4 * s), pal.glint);
      } else if (skyK === 'Chrome Rings') {
        K.glow(g0, celX, celY, 7.5 * s, pal.glint, 3, 0.26);
        for (const rr of [4.4 * s, 7.2 * s]) {
          for (let a = 0; a < 36; a++) {
            const ang = a / 36 * TAU, px = Math.round(celX + Math.cos(ang) * rr), py = Math.round(celY + Math.sin(ang) * rr * 0.52);
            if (px >= 0 && px < n && py >= 0 && py < mHor) bg[py * n + px] = (a % 6 === 0) ? pal.spec : pal.chr[2];
          }
        }
        K.ell(g0, celX, celY, 2.3 * s, 2.3 * s, (x2, y2, nx, ny) => (ny < -0.15 ? pal.spec : ny < 0.25 ? pal.chr[3] : pal.chr[1]));
      } else {
        // Horizon Beam: sleek obsidian studio light shafts flaring above horizon
        K.glow(g0, celX, mHor - 1, 9.5 * s, pal.glint, 3, 0.46);
        for (let y = 0; y < mHor - 1; y++) {
          const half = Math.round((mHor - y) * 0.42 + 1.4 * s);
          const lx = celX - half, rx = celX + half;
          if (lx >= 0 && lx < n) bg[y * n + lx] = mix(bg[y * n + lx], pal.chr[3], 0.36);
          if (rx >= 0 && rx < n) bg[y * n + rx] = mix(bg[y * n + rx], pal.chr[3], 0.36);
        }
      }
      // Mirror-polished obsidian boardwalk deck (y >= B)
      for (let y = B; y < n; y++) {
        const v = (y - B) / Math.max(1, n - B);
        for (let x = 0; x < n; x++) {
          bg[y * n + x] = y === B ? pal.chr[2] : pal.deck[v < 0.35 ? 1 : 0];
        }
      }

      // Sculpted Liquid Mercury Chrome Cabanas (3 sleek hero cabanas with clear spacing so silhouettes pop)
      const huts = [], cnt = LR.bool(0.65) ? 3 : 4, hw = Math.round((cnt === 3 ? 9.5 : 7.5) * s);
      let hx0 = Math.round(1.5 * s);
      for (let k = 0; k < cnt; k++) {
        const wallH = Math.round(hw * LR.range(0.95, 1.1)), roofH = Math.round(hw * 0.46), top = B - wallH;
        const dw = Math.max(3, Math.round(hw * 0.44)), dx = hx0 + ((hw - dw) >> 1), dh = wallH - Math.round(2.4 * s);
        huts.push({ x: hx0, w: hw, wallH, roofH, top, dx, dw, dy: B - dh, dh, k, open: LR.bool(0.55) ? 1 : 0, flash: 0 });
        hx0 += hw + Math.round((cnt === 3 ? 2.6 : 1.8) * s);
      }
      if (open < 0) {
        const sh = n - (huts[huts.length - 1].x + huts[huts.length - 1].w) - Math.round(1.5 * s);
        for (const h of huts) { h.x += sh; h.dx += sh; }
      }
      // Precompute smooth liquid-mercury chrome cabanas into a crisp layer
      const Lr = K.layer(n), hutMask = new Uint8Array(n * n);
      for (const h of huts) {
        // Silky-smooth horizontal chrome horizon reflection profile (no noisy 1px stripes!)
        for (let y = h.top; y < B; y++) {
          const v = (y - h.top) / Math.max(1, h.wallH - 1);
          for (let q = 0; q < h.w; q++) {
            const xx = h.x + q; if (xx < 0 || xx >= n) continue;
            let col;
            if (q === 0) col = v < 0.55 ? pal.spec : pal.chr[3];
            else if (q === h.w - 1) col = pal.chr[0];
            else if (v < 0.22) col = pal.chr[1];
            else if (v < 0.36) col = q < h.w * 0.65 ? pal.spec : pal.chr[4];
            else if (v < 0.48) col = pal.glint;
            else if (v < 0.64) col = pal.chr[2];
            else if (v < 0.84) col = pal.chr[0];
            else col = pal.chr[1];
            Lr.d[y * n + xx] = col;
            hutMask[y * n + xx] = 1 + h.k;
          }
        }
        // Sculpted mirror-chrome gable roof with bold split-facet specular contrast
        const cx = h.x + h.w / 2;
        for (let r = 0; r < h.roofH; r++) {
          const y = h.top - h.roofH + r, u = (r + 1) / h.roofH;
          const half = Math.round(u * (h.w / 2 + 1.5 * s));
          for (let xx = Math.round(cx - half); xx < Math.round(cx + half); xx++) {
            if (xx < 0 || xx >= n || y < 0) continue;
            const leftEdge = xx === Math.round(cx - half), rightEdge = xx === Math.round(cx + half) - 1;
            let col;
            if (r === 0 || leftEdge) col = pal.spec;
            else if (r === h.roofH - 1) col = xx < cx ? pal.chr[4] : pal.chr[2];
            else if (rightEdge) col = pal.chr[0];
            else if (xx < cx) col = r < h.roofH * 0.55 ? pal.chr[4] : pal.chr[3];
            else col = r < h.roofH * 0.4 ? pal.chr[2] : pal.chr[1];
            Lr.d[y * n + xx] = col;
            hutMask[y * n + xx] = 1 + h.k;
          }
        }
        put(Lr, Math.round(cx), h.top - h.roofH - 1, pal.spec);
      }
      const front = new Uint32Array(n * n);
      K.commit({ n, d: front }, Lr, pal.ink);
      const anchors = huts.map(h => [h.x + h.w / 2, h.top - h.roofH - Math.round(1.5 * s)]);
      const floatOrbs = Array.from({ length: seaK === 'Levitation' ? 6 : 2 }, (_, i) => ({
        x: LR.range(0.08, 0.92) * n, y: LR.range(mHor + 1, B - 2), r: LR.range(1.1, 2.0) * s, ph: LR.range(0, TAU),
      }));
      const drops = [], ripples = [];
      let tapId = 0, sweepBoost = 0, dragX = -1, dragY = -1, dragAmt = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapId++;
          let hit = null, bd = 1e9;
          for (const h of huts) { const dd = Math.hypot(h.x + h.w / 2 - tx, h.top + h.wallH / 2 - ty); if (dd < bd) { bd = dd; hit = h; } }
          if (hit && ty > mHor * 0.6 && bd < hit.w * 1.1) {
            hit.open = hit.open ? 0 : 1; hit.flash = 1; sweepBoost = 1;
            for (const h2 of huts) h2.flash = Math.max(h2.flash, 0.55);
            for (let k = 0; k < 7; k++) drops.push({
              x: hit.x + hit.w / 2, y: hit.dy + 2,
              vx: (K.hash(tapId, k, seed) - 0.5) * 9 * s, vy: -(4.5 + K.hash(k, tapId, seed) * 4.5) * s, life: 1.9, big: k === 0,
            });
          } else {
            ripples.push({ x: tx, y: cl(ty, mHor + 2, B - 1), r: 1, life: 2.0 });
            sweepBoost = 0.8;
            for (let k = 0; k < 6; k++) drops.push({
              x: tx, y: ty, vx: (K.hash(tapId, k, seed) - 0.5) * 7 * s, vy: -(3 + K.hash(k, tapId, seed) * 4) * s, life: 1.5, big: false,
            });
          }
        }
        if (g.input.down && g.input.inside) {
          dragX = g.input.x * n; dragY = g.input.y * n; dragAmt = 1;
          if (((t * 14) | 0) % 2 === 0) drops.push({
            x: dragX + (K.hash((t * 20) | 0, 1, seed) - 0.5) * 3, y: dragY + (K.hash((t * 20) | 0, 2, seed) - 0.5) * 3,
            vx: (K.hash((t * 20) | 0, 3, seed) - 0.5) * 3 * s, vy: -1.8 * s, life: 1.1, big: false,
          });
        } else dragAmt = Math.max(0, dragAmt - dt * 2.2);
        sweepBoost = Math.max(0, sweepBoost - dt * 1.1);

        d.set(bg);
        // Animated liquid-mercury sea (mHor .. B)
        if (seaK === 'Mercury Swell') {
          for (let row = 0; row < 4; row++) {
            const by = Math.round(mHor + 2 + row * (B - mHor - 3) / 4);
            const ph = t * (1.5 + row * 0.35) + row * 1.9;
            for (let x = 0; x < n; x++) {
              const w = Math.sin(x * 0.22 + ph) * 1.3 * s + Math.sin(x * 0.5 - ph * 1.2) * 0.5 * s;
              const wy = Math.round(by - w);
              if (wy > mHor && wy < B) {
                d[wy * n + x] = w > 0.75 * s ? pal.spec : w > 0.1 ? pal.chr[3] : pal.chr[2];
                if (wy + 1 < B) d[(wy + 1) * n + x] = pal.chr[0];
              }
            }
          }
        } else {
          // Mirror Pool & Levitation: crisp horizontal liquid-silver reflection streaks + celestial reflection
          for (let y = mHor + 1; y < B; y++) {
            const v = (y - mHor) / Math.max(1, B - mHor);
            const wob = Math.round(Math.sin(y * 1.5 + t * 2.8) * (0.9 + v * 1.5) * s);
            const halfW = Math.max(1, Math.round((3.4 - v * 2.0) * s));
            if (((y + ((t * 5) | 0)) % 2) === 0) {
              for (let xx = celX - halfW + wob; xx <= celX + halfW + wob; xx++) {
                if (xx >= 0 && xx < n) d[y * n + xx] = Math.abs(xx - (celX + wob)) <= 1 ? pal.spec : pal.chr[3];
              }
            }
            if (K.hash(y, ((t * 3) | 0), seed) < 0.26) {
              const sx = Math.floor(K.hash(y, 7, seed) * n);
              rect(g, sx, y, Math.max(2, Math.round(3 * s)), 1, pal.chr[2]);
            }
          }
        }
        // Levitating liquid-mercury chrome orbs hovering over the sea
        if (seaK === 'Levitation') {
          for (const ob of floatOrbs) {
            const oy = ob.y + Math.sin(t * 2.2 + ob.ph) * 2.0 * s;
            const ox = ob.x + Math.cos(t * 1.1 + ob.ph) * 1.1 * s;
            K.ell(g, Math.round(ox), Math.round(oy), ob.r, ob.r, (x2, y2, nx, ny) => (nx < -0.1 && ny < -0.1 ? pal.spec : ny < 0.25 ? pal.chr[3] : pal.chr[1]));
          }
        }
        // Expanding liquid-mercury shockwave ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]; rp.r += 7.5 * s * dt; rp.life -= dt;
          if (rp.life <= 0) { ripples.splice(i, 1); continue; }
          for (let a = 0; a < 20; a++) {
            const ang = a / 20 * TAU, px = Math.round(rp.x + Math.cos(ang) * rp.r), py = Math.round(rp.y + Math.sin(ang) * rp.r * 0.34);
            if (px >= 0 && px < n && py > mHor && py < B) d[py * n + px] = (a & 1) ? pal.spec : pal.glint;
          }
        }
        // Sleek calm mirror reflections of the chrome cabanas on the polished obsidian deck (y >= B)
        for (const h of huts) {
          for (let y = B + 1; y < n; y++) {
            const v = (y - B) / Math.max(1, n - B);
            const fade = (1 - v * 0.78);
            for (let q = 0; q < h.w; q++) {
              const xx = h.x + q; if (xx < 0 || xx >= n) continue;
              const inDoor = xx >= h.dx && xx < h.dx + h.dw;
              if (inDoor && h.open) d[y * n + xx] = mix(d[y * n + xx], pal.glint, fade * 0.68);
              else if (q === 0) d[y * n + xx] = mix(d[y * n + xx], pal.chr[3], fade * 0.58);
              else if (q < h.w - 1) d[y * n + xx] = mix(d[y * n + xx], pal.chr[2], fade * 0.26);
            }
          }
        }
        // Subtle horizontal liquid-obsidian floor sheen
        const sheenY = B + 1 + ((Math.floor(t * 2)) % Math.max(2, n - B - 2));
        for (let x = 0; x < n; x++) if ((x & 3) < 2) d[sheenY * n + x] = mix(d[sheenY * n + x], pal.chr[2], 0.2);

        // Blit chrome cabanas + live sweeping razor-white specular highlight across chrome facets
        for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
        const lightPos = dragAmt > 0.1 ? dragX : ((t * 14 * s) % (n * 1.8)) - n * 0.25;
        for (const h of huts) {
          h.flash = Math.max(0, h.flash - dt * 1.8);
          const yMin = Math.max(0, h.top - h.roofH), yMax = B - 1;
          for (let y = yMin; y <= yMax; y++) {
            for (let x = Math.max(0, h.x - 2); x <= Math.min(n - 1, h.x + h.w + 1); x++) {
              if (hutMask[y * n + x] !== 1 + h.k) continue;
              const diag = x + (y - h.top) * 0.55 - lightPos;
              const band = Math.abs(diag);
              if (band < 1.15 * s || h.flash > 0.55) d[y * n + x] = pal.spec;
              else if (band < 2.4 * s || h.flash > 0.25) d[y * n + x] = mix(d[y * n + x], pal.glint, 0.5);
            }
          }
          // Chrome doorway: open mirror-core alcove vs beveled chrome twin doors
          if (h.open) {
            rect(g, h.dx, h.dy, h.dw, h.dh, pal.chr[0]);
            rect(g, h.dx + 1, h.dy + 1, Math.max(1, h.dw - 2), h.dh - 1, pal.chr[2]);
            const mid = h.dx + (h.dw >> 1);
            line(g, mid, h.dy + 1, mid, B - 1, pal.spec);
            put(g, h.dx + 1, h.dy + 1, pal.glint);
            if (h.dw >= 4) put(g, h.dx + h.dw - 2, h.dy + 1, pal.glint);
            addGlowDot(g, mid, h.dy + h.dh * 0.5, h.dw * 0.65, pal.glint, 0.34 + h.flash * 0.25);
          } else {
            rect(g, h.dx, h.dy, h.dw, h.dh, pal.chr[1]);
            rect(g, h.dx, h.dy, 1, h.dh, pal.chr[4]);
            line(g, h.dx + (h.dw >> 1), h.dy, h.dx + (h.dw >> 1), B - 1, pal.ink);
            put(g, h.dx + (h.dw >> 1) - 1, h.dy + (h.dh >> 1), pal.spec);
            put(g, h.dx + (h.dw >> 1) + 1, h.dy + (h.dh >> 1), pal.spec);
          }
        }
        // Overhead liquid-mercury bead wire strung between gable finials
        for (let a = 0; a + 1 < anchors.length; a++) {
          const [x0, y0] = anchors[a], [x1, y1] = anchors[a + 1], span = x1 - x0;
          for (let xx = Math.max(0, Math.floor(x0)); xx <= Math.min(n - 1, Math.ceil(x1)); xx++) {
            const u = (xx - x0) / Math.max(1, span);
            const yy = Math.round(y0 + (y1 - y0) * u + (1.4 + Math.sin(t * 2.4 + a) * 0.3) * s * 4 * u * (1 - u));
            put(g, xx, yy, pal.chr[2]);
            if (Math.round(xx - x0) % Math.max(3, Math.round(3.5 * s)) === 2 && u > 0.12 && u < 0.88) {
              const sparkle = Math.sin(t * 5 + xx * 0.8) > 0.45 || sweepBoost > 0.2;
              put(g, xx, yy + 1, sparkle ? pal.spec : pal.chr[3]);
              put(g, xx, yy + 2, pal.chr[1]);
            }
          }
        }
        // Bouncing liquid-mercury droplets & drag magnetic cursor glint
        for (let i = drops.length - 1; i >= 0; i--) {
          const dr = drops[i];
          if (dragAmt > 0.2) {
            const dx2 = dragX - dr.x, dy2 = dragY - dr.y, dd = Math.hypot(dx2, dy2) + 0.5;
            if (dd < 12 * s) { dr.vx += (dx2 / dd) * 18 * s * dt; dr.vy += (dy2 / dd) * 18 * s * dt; }
          }
          dr.x += dr.vx * dt; dr.y += dr.vy * dt; dr.vy += 12 * s * dt;
          if (dr.y > B + 2 * s) { dr.y = B + 2 * s; dr.vy = -Math.abs(dr.vy) * 0.55; }
          dr.life -= dt;
          if (dr.life <= 0) { drops.splice(i, 1); continue; }
          const px = Math.round(dr.x), py = Math.round(dr.y);
          if (dr.big) {
            rect(g, px - 1, py - 1, 2, 2, pal.chr[3]); put(g, px - 1, py - 1, pal.spec); put(g, px, py, pal.chr[1]);
          } else {
            put(g, px, py, dr.life > 0.6 ? pal.spec : pal.glint);
          }
        }
        if (dragAmt > 0.1) {
          addGlowDot(g, dragX, dragY, 4 * s, pal.glint, dragAmt * 0.48);
          put(g, Math.round(dragX), Math.round(dragY), pal.spec);
        }
      };
    }

    // L2: Frostbound Cabins — Arctic Aurora snow-draped cabins on sea-ice floes
    const aurK = wpick(LR, [['Teal & Violet', 3], ['Rose & Gold', 2.5], ['Ice & Indigo', 2.5]]);
    const cabK = wpick(LR, [['Red Timber', 3], ['Ice Crystal', 2.5], ['Pine & Gold', 2.5]]);
    const snowK = wpick(LR, [['Flurry', 3], ['Still Frost', 2.5]]);
    T(g, 'Aurora', aurK); T(g, 'Cabins', cabK); T(g, 'Snow', snowK);
    // Strict no #1afe49: aurora uses clean cyan/teal/violet/rose/gold ramps
    const aurR = aurK === 'Teal & Violet' ? ramp(['#1b4c6e', '#2ea4a8', '#78dce0', '#9668c8'])
      : aurK === 'Rose & Gold' ? ramp(['#6e2458', '#d45484', '#f8a678', '#ffe29c'])
      : ramp(['#1c3876', '#4682d4', '#9ed4f8', '#c6b0f0']);
    const skyR = ramp(['#080e24', '#0e1838', '#16264e', '#223866']);
    const iceSea = ramp(['#122242', '#1c345a', '#2c4c78']);
    const snowR = ramp(['#8ea8cc', '#c2d6ec', '#ebf4fc']);
    const hearth = ramp(['#d86820', '#ffae44', '#fff0b0']);
    const ink = hx('#0c1428');
    const bg = new Uint32Array(n * n), g0 = { n, d: bg };
    K.bands(g0, 0, hor, skyR);
    for (let k = 0; k < Math.round(16 * s); k++) put(g0, LR.int(0, n - 1), LR.int(0, hor - 2), mix(hx('#eef6ff'), skyR[1], LR.range(0.1, 0.5)));
    for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) {
      if (y < backY) bg[y * n + x] = iceSea[Math.min(2, Math.floor((y - hor) / Math.max(1, backY - hor) * 3))];
      else {
        const drift = Math.sin(x * 0.22 + y * 0.45) > 0.35;
        bg[y * n + x] = y < B ? snowR[1] : drift ? snowR[1] : snowR[2];
      }
    }
    // Jagged ice floes floating in polar sea
    for (let k = 0; k < 4; k++) {
      const fx = Math.round(LR.range(0.05, 0.85) * n), fy = Math.round(hor + 2 + k * (backY - hor - 3) / 4), fw = Math.round(LR.range(5, 10) * s);
      rect(g0, fx, fy, fw, 1, snowR[2]); rect(g0, fx + 1, fy + 1, Math.max(2, fw - 2), 1, snowR[0]);
    }
    const open = LR.sign(), huts = [], cnt = LR.int(3, 4), hw = Math.round((cnt === 3 ? 9 : 7.4) * s);
    let hx0 = Math.round(s);
    for (let k = 0; k < cnt; k++) {
      const wallH = Math.round(hw * LR.range(0.95, 1.12)), roofH = Math.round(hw * 0.45), top = B - wallH;
      const baseC = cabK === 'Red Timber' ? hx('#a8322c') : cabK === 'Ice Crystal' ? hx('#62b4d8') : hx('#a6723e');
      huts.push({ x: hx0, w: hw, wallH, roofH, top, col: baseC, k, open: LR.bool(0.6) ? 1 : 0, burst: 0 });
      hx0 += hw + Math.round(2 * s);
    }
    if (open < 0) { const sh = n - (huts[huts.length - 1].x + huts[huts.length - 1].w) - Math.round(s); for (const h of huts) h.x += sh; }
    const Lr = K.layer(n);
    for (const h of huts) {
      const Tp = lit5(h.col, hx('#d8eeff'), hx('#162448'));
      for (let y = h.top; y < B; y++) for (let q = 0; q < h.w; q++) {
        const xx = h.x + q; if (xx < 0 || xx >= n) continue;
        const seam = cabK === 'Ice Crystal' ? ((q + y) % 4 === 0) : ((y - h.top) % 2 === 0);
        Lr.d[y * n + xx] = q === 0 ? Tp[3] : q === h.w - 1 ? Tp[1] : seam ? Tp[1] : Tp[2];
      }
      // Snow-heaped gable roof + icicles
      for (let r = 0; r < h.roofH; r++) {
        const y = h.top - h.roofH + r, half = Math.round((r + 1) / h.roofH * (h.w / 2 + 1.5 * s)), cx = h.x + h.w / 2;
        for (let xx = Math.round(cx - half); xx < Math.round(cx + half); xx++) {
          if (xx < 0 || xx >= n) continue;
          const cap = r < Math.max(2, Math.round(h.roofH * 0.45)) || xx <= Math.round(cx - half) + 1 || xx >= Math.round(cx + half) - 2;
          Lr.d[y * n + xx] = cap ? (xx < cx ? snowR[2] : snowR[1]) : Tp[2];
        }
      }
      // Chimney on roof
      rect(Lr, h.x + Math.round(h.w * 0.72), h.top - h.roofH, Math.max(2, Math.round(1.5 * s)), Math.round(h.roofH * 0.6), mix(snowR[0], ink, 0.4));
      // Icicles hanging from eaves
      for (let q = 1; q < h.w; q += 3) put(Lr, h.x + q, h.top, snowR[2]);
      h.dx = h.x + Math.max(2, Math.round(h.w * 0.25)); h.dw = Math.max(3, h.w - (h.dx - h.x) * 2);
      h.dy = h.top + Math.round(2 * s); h.dh = h.wallH - Math.round(2 * s);
    }
    const front = new Uint32Array(n * n);
    K.commit({ n, d: front }, Lr, ink);
    const flakes = Array.from({ length: snowK === 'Flurry' ? Math.round(22 * s) : Math.round(10 * s) }, () => ({
      x: LR.range(0, n), y: LR.range(0, n), sp: LR.range(2.2, 4.8) * s, ph: LR.range(0, TAU),
    }));
    const embers = [];
    let aurPulse = 0, vortexX = -1, vortexY = -1, vortexAmt = 0, tapId = 0;
    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n; tapId++;
        if (ty < hor) { aurPulse = 1; }
        else {
          let best = null, bd = 1e9;
          for (const h of huts) { const dd = Math.abs(h.x + h.w / 2 - tx); if (dd < bd) { bd = dd; best = h; } }
          if (best) {
            best.open = best.open ? 0 : 1; best.burst = 1;
            for (let k = 0; k < 7; k++) embers.push({ x: best.x + best.w / 2, y: best.dy + 2, vx: (K.hash(tapId, k, seed) - 0.5) * 4 * s, vy: -(2 + K.hash(k, tapId, seed) * 3) * s, life: 1.8 });
          }
        }
      }
      if (g.input.down && g.input.inside) { vortexX = g.input.x * n; vortexY = g.input.y * n; vortexAmt = 1; }
      else vortexAmt = Math.max(0, vortexAmt - dt * 1.8);
      aurPulse = Math.max(0, aurPulse - dt * 1.1);

      d.set(bg);
      // Animated aurora curtains in the upper sky (fast column-based wave)
      for (let x = 0; x < n; x++) {
        const w1 = Math.sin(x * 0.17 + t * 0.9) * 2.4 * s + Math.sin(x * 0.31 - t * 0.6) * 1.2 * s;
        const base = Math.round(hor * 0.52 + w1);
        const hgt = Math.round((4.5 + Math.sin(x * 0.23 + t * 1.3) * 2 + aurPulse * 3.5) * s);
        for (let r = 0; r < hgt; r++) {
          const y = base - r; if (y < 0 || y >= hor) continue;
          const u = r / hgt, ci = u < 0.25 ? 2 : u < 0.6 ? 1 : u < 0.85 ? 3 : 0;
          const str = (1 - u) * (0.42 + aurPulse * 0.35);
          d[y * n + x] = addPk(d[y * n + x], aurR[ci], str);
        }
      }
      // Subtle aurora glint on the polar sea
      for (let y = hor + 1; y < backY; y += 2) for (let x = 0; x < n; x += 2) {
        if (K.hash(x >> 1, y, ((t * 2) | 0) + seed) < 0.22) d[y * n + x] = addPk(d[y * n + x], aurR[2], 0.3);
      }
      // Cabins + warm hearth glow + snow spill
      for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
      for (const h of huts) {
        h.burst = Math.max(0, h.burst - dt * 1.2);
        const flick = 0.85 + 0.15 * Math.sin(t * 7 + h.k * 2.3);
        if (h.open) {
          rect(g, h.dx, h.dy, h.dw, h.dh, hearth[0]);
          rect(g, h.dx + 1, h.dy + 1, Math.max(1, h.dw - 2), Math.max(1, h.dh - 2), hearth[1]);
          put(g, h.dx + (h.dw >> 1), h.dy + h.dh - 2, hearth[2]);
          // Warm hearth light spilling onto snow in front (tinted warm amber-gold so it reads clearly over bright snow)
          for (let y = B; y < Math.min(n, B + Math.round(5 * s)); y++) {
            const f = (1 - (y - B) / (5 * s)) * 0.65 * flick;
            for (let xx = h.dx - 1; xx <= h.dx + h.dw; xx++) if (xx >= 0 && xx < n) d[y * n + xx] = mix(d[y * n + xx], hearth[1], f);
          }
        } else {
          // Shut door with tiny glowing frosted window pane
          rect(g, h.dx, h.dy, h.dw, h.dh, mix(h.col, ink, 0.35));
          rect(g, h.dx + 1, h.dy + 1, Math.max(1, h.dw - 2), Math.max(1, Math.round(1.5 * s)), hearth[1]);
        }
        // Gentle chimney smoke puff
        const sy = Math.round(h.top - h.roofH - 1 - frac(t * 0.5 + h.k * 0.3) * 4 * s);
        const sx = Math.round(h.x + h.w * 0.75 + Math.sin(t * 2 + h.k) * s);
        put(g, sx, sy, snowR[1]);
      }
      // Snowflakes + drag snow vortex + hearth embers
      for (const fl of flakes) {
        let fx = ((fl.x + t * (snowK === 'Flurry' ? 2.2 : 0.4) * s + Math.sin(t * 1.4 + fl.ph) * 1.5 * s) % n + n) % n;
        let fy = ((fl.y + t * fl.sp) % n + n) % n;
        if (vortexAmt > 0.1) {
          const dx = fx - vortexX, dy = fy - vortexY, dd = Math.hypot(dx, dy);
          if (dd < 11 * s && dd > 0.5) { fx += (-dy / dd) * 2.5 * s * vortexAmt; fy += (dx / dd) * 2.5 * s * vortexAmt; }
        }
        put(g, Math.round(fx), Math.round(fy), snowR[2]);
      }
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt;
        if (e.life <= 0) { embers.splice(i, 1); continue; }
        put(g, Math.round(e.x), Math.round(e.y), e.life > 0.8 ? hearth[2] : hearth[1]);
      }
      if (vortexAmt > 0.1) {
        for (let k = 0; k < 6; k++) {
          const a = t * 6 + k * TAU / 6, r = (2 + (k % 3) * 1.8) * s;
          put(g, Math.round(vortexX + Math.cos(a) * r), Math.round(vortexY + Math.sin(a) * r), aurR[2]);
        }
      }
    };
  }

  add({
    name: 'Beach Huts', countTraits: ["Weather","Setting","Extra","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap a hut to swing its doors and pop out a beach ball; tap sky or sea for gulls and splashes; drag to whip a sea breeze through bunting and waves.',
    recipe: 'A row of painted beach huts on the promenade, sand, or timber stilts, with bunting or twilight string-lights strung from roof to roof. Doors swing open to show deckchairs, kettles, and towels while waves roll in and gulls glide by. Tap huts, sky, or sea, or drag to whip a breeze.',
    make(R, U, g) {
      const leg = legOf(g, 'Beach Huts', ['Lantern Pier', 'Mercury Cabanas', 'Frostbound Cabins']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeBeachHutsLeg(leg, U, g);

      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const rf = rareOf(g, 'Beach Huts', 'Golden Weathervane', 'Leaping Dolphin');
      const wK = g.home ? 'Bright' : wpick(R, [['Bright', 3.0], ['Sunset', 2.6], ['Blustery', 2.0], ['Twilight', 1.8], ['Rainbow', 0.9]]), C = HUT_SKY[wK];
      const paintK = g.home ? 'Pastel' : wpick(R, [['Pastel', 2.8], ['Bright', 2.4], ['Striped', 2.0], ['Nautical', 1.8]]);
      const setting = g.home ? 'Promenade' : wpick(R, [['Promenade', 3.0], ['Sand', 2.6], ['Stilts', 1.7]]);
      const view = g.home ? 'Row' : wpick(R, [['Row', 2.5], ['Close', 2.4], ['Terrace', 2.3], ['Long', 1.9]]);
      const extra = g.home ? 'Deckchair' : wpick(R, [['Deckchair', 3.0], ['Surfboards', 2.4], ['Umbrella', 2.0], ['Beach Cat', 1.9], ['Ice Cream', 0.9]]);
      T(g, 'Huts', paintK); T(g, 'Weather', wK); T(g, 'Setting', setting); T(g, 'View', view); T(g, 'Extra', extra); T(g, 'Rare Find', rf.label);
      const rfDolPh = rf.tier === 2 ? rf.R.range(0, TAU) : 0;

      const key = C.key, amb = C.amb, ink = mix(INK_H, amb, 0.3), sunL = C.sunL;
      const wind0 = wK === 'Blustery' ? 1 : wK === 'Sunset' || wK === 'Twilight' ? 0.35 : 0.55;
      const hor = Math.round(n * (view === 'Long' ? 0.44 : 0.4));
      const B = Math.round(n * (setting === 'Sand' ? 0.8 : setting === 'Stilts' ? 0.74 : 0.84));
      const backY = Math.round(n * (setting === 'Stilts' ? 0.72 : 0.64));
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };

      K.bands(g0, 0, hor, C.sky);
      if (C.moon) {
        for (let k = 0; k < Math.round(12 * s); k++) put(g0, R.int(0, n - 1), R.int(0, hor - 3), mix(hx('#edf2ff'), C.sky[0], R.range(0.15, 0.55)));
      }
      if (C.rainbow) {
        // Soft coastal rainbow arc over the sea (zero #1afe49)
        const rcx = n * 0.62, rcy = hor + 4 * s, rcols = ramp(['#ee6a68', '#f6b058', '#f8e078', '#5ec4c8', '#7892e4']);
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
          const rad = Math.hypot(x - rcx, y - rcy) / s;
          if (rad >= 11 && rad < 16) { const bi = Math.min(4, Math.floor(16 - rad)); bg[y * n + x] = mix(bg[y * n + x], rcols[bi], 0.42); }
        }
      }
      const sea = C.sea;
      const seaY = y => { const v = (y - hor) / Math.max(1, backY - hor); return y === hor ? sea[0] : v < 0.3 ? sea[1] : v < 0.62 ? sea[2] : v < 0.86 ? sea[3] : sea[4]; };
      for (let y = hor; y < (setting === 'Stilts' ? n : backY); y++) {
        const sc = y < backY ? seaY(y) : mix(sea[4], amb, 0.18 + (y - backY) / Math.max(1, n - backY) * 0.25);
        for (let x = 0; x < n; x++) bg[y * n + x] = sc;
      }
      const sand = ramp(['#a8885c', '#c8a874', '#e2c690', '#f4e0b0']).map(c => mix(c, key, wK === 'Sunset' ? 0.22 : wK === 'Twilight' ? 0.0 : 0.05)).map(c => wK === 'Twilight' ? mix(c, amb, 0.45) : c);
      const pave = ramp(['#58546a', '#74708a', '#928ea2', '#b2acb8']).map(c => mix(c, key, wK === 'Sunset' ? 0.2 : 0.04)).map(c => wK === 'Twilight' ? mix(c, amb, 0.45) : c);
      if (setting === 'Promenade') {
        for (let y = backY; y < n; y++) {
          const v = y - backY, rowH = Math.round(3 * s), row = Math.floor(v / rowH), off = (row & 1) * Math.round(3 * s), sw = Math.round(7 * s);
          for (let x = 0; x < n; x++) {
            const u = (x + off) % sw, joint = v % rowH === rowH - 1 || u === 0;
            bg[y * n + x] = v === 0 ? pave[3] : joint ? pave[1] : K.hash((x + off) / sw | 0, row, seed) < 0.3 ? mix(pave[2], pave[1], 0.4) : pave[2];
          }
        }
      } else if (setting === 'Sand') {
        for (let y = backY; y < n; y++) for (let x = 0; x < n; x++) {
          const rip = Math.sin(x * 0.5 + y * 1.9 + Math.sin(x * 0.13) * 2) > 0.75;
          bg[y * n + x] = y < backY + 2 * s ? mix(sand[1], sea[4], 0.25) : rip ? sand[1] : K.hash(x, y, seed) < 0.05 ? sand[3] : sand[2];
        }
      }

      const open = g.home ? 1 : R.sign();
      const P0 = HUT_PAINT[paintK], huts = [];
      const hw = () => 2 * Math.round((g.home ? 5 : view === 'Close' ? R.range(6.6, 7.4) : view === 'Long' ? R.range(3.7, 4.3) : R.range(4.6, 5.8)) * s);
      let x = g.home ? -Math.round(s) : -Math.round(R.range(0, 3) * s), k = 0;
      const stop = n * (g.home ? 0.84 : view === 'Close' ? 0.76 : R.range(0.72, 0.86));
      const used = [];
      while (x < stop - 6 * s) {
        const w = hw(), roofH = Math.round(w * 0.42);
        const stepUp = view === 'Terrace' ? Math.round((k % 2) * 3.5 * s) : 0;
        const base = B - stepUp;
        const wallH = Math.min(base - Math.round(n * 0.32), base - roofH - Math.round(n * 0.28), Math.round(w * R.range(1.02, 1.18) + 1 * s));
        let pi; do { pi = R.int(0, P0.length - 1); } while (used.length && used[used.length - 1] === pi && P0.length > 1);
        used.push(pi);
        const paint = hx(g.home ? ['#62c29a', '#f2cc4e', '#64a8e4', '#ee8a9e'][k % 4] : P0[pi]);
        const pat = paintK === 'Striped' ? 'Stripes' : g.home ? ['Solid', 'Stripes', 'Solid', 'Solid'][k % 4] : wpick(R, [['Solid', 3], ['Stripes', 1.3], ['Panels', 1.5]]);
        const roof = hx(g.home ? '#f4f0e4' : R.pick(ROOFS)), stuff = g.home ? ['chairs', 'shelf', 'towel'][k % 3] : R.pick(['chairs', 'shelf', 'towel']);
        huts.push({ x, w, wallH, roofH, base, paint, pat, roof, stuff, ph: R.range(0, 1), per: R.range(11, 17), o: 0, force: 0, forceT: -99, k });
        x += w + Math.round(R.range(1.6, 3.0) * s); k++;
      }
      if (open < 0) for (const h of huts) h.x = n - h.x - h.w;
      for (const h of huts) h.top = h.base - h.wallH;

      let sunX = 0, sunY = 0;
      if (C.sun || C.moon) {
        const end = open > 0 ? Math.max(...huts.map(q => q.x + q.w)) : Math.min(...huts.map(q => q.x));
        const room = open > 0 ? n - end : end;
        sunX = room > 8 * s ? Math.round(open > 0 ? (end + n) / 2 : end / 2) : Math.round(n * (open > 0 ? 0.82 : 0.18));
        sunY = C.moon ? Math.round(hor * 0.34) : (room > 8 * s ? hor - Math.round(3.5 * s) : Math.max(Math.round(4 * s), Math.min(...huts.map(q => q.top - q.roofH)) - Math.round(5 * s)));
        if (C.sun) {
          K.glow(g0, sunX, sunY, 13 * s, C.sun[0], 4, 0.45);
          K.ell(g0, sunX, sunY, 3.2 * s, 3.2 * s, (x2, y2, nx, ny) => (y2 >= hor ? 0 : ny < -0.2 && nx < 0.3 ? C.sun[2] : C.sun[1]));
        } else {
          K.glow(g0, sunX, sunY, 7 * s, hx('#d8e2ff'), 3, 0.25);
          K.ell(g0, sunX, sunY, 2.8 * s, 2.8 * s, hx('#f4f4e8'));
          K.ell(g0, sunX + Math.round(1.3 * s), sunY - Math.round(0.6 * s), 2.4 * s, 2.4 * s, C.sky[1]);
        }
      }

      const Lr = K.layer(n), wood = ramp(['#2e1c14', '#4a3020', '#6c4a30', '#946a44']).map(c => mix(c, amb, wK === 'Twilight' ? 0.42 : 0.15));
      const lamp = !!C.lamp;
      for (const h of huts) {
        const { x: hx0, w, wallH, roofH, base, top } = h;
        const pCol = wK === 'Twilight' ? mix(h.paint, amb, 0.38) : h.paint;
        const Tp = lit5(pCol, key, amb), Tt = lit5(wK === 'Twilight' ? mix(TRIM, amb, 0.35) : TRIM, key, amb), Tr = lit5(wK === 'Twilight' ? mix(h.roof, amb, 0.35) : h.roof, key, amb);
        h.dw = 2 * Math.max(2, Math.round(w * 0.22)); h.dx = hx0 + ((w - h.dw) >> 1); h.dh = wallH - Math.round(3 * s); h.T = Tp; h.Tt = Tt;
        const sw = Math.max(2, Math.round(2 * s));
        for (let y = top; y < base; y++) for (let q = 0; q < w; q++) {
          const xx = hx0 + q; if (xx < 0 || xx >= n) continue;
          const corner = q === 0 || q === w - 1, litSide = sunL ? q === 0 : q === w - 1, shSide = sunL ? q >= w - 2 : q <= 1;
          let T5 = Tp;
          if (h.pat === 'Stripes') T5 = Math.floor(q / sw) & 1 ? Tt : Tp;
          else if (h.pat === 'Panels') T5 = y < top + Math.round(wallH * 0.38) ? Tt : Tp;
          if (corner) T5 = Tt;
          let c = y === top ? T5[1] : litSide ? T5[3] : shSide ? T5[1] : T5[2];
          if (!corner && h.pat !== 'Stripes' && q % Math.round(3 * s) === 0 && y > top) c = mix(c, T5[1], 0.35);
          Lr.d[y * n + xx] = c;
        }
        for (let r = 0; r < roofH; r++) {
          const y = top - roofH + r, half = Math.round((r + 1) / roofH * (w / 2 + 1)), cx = hx0 + w / 2;
          for (let xx = Math.round(cx - half); xx < Math.round(cx + half); xx++) {
            if (xx < 0 || xx >= n) continue;
            const edge = xx < Math.round(cx - half) + Math.max(1, Math.round(1.2 * s)) || xx >= Math.round(cx + half) - Math.max(1, Math.round(1.2 * s));
            const lft = xx < cx;
            Lr.d[y * n + xx] = edge ? (lft === sunL ? Tr[3] : Tr[1]) : r === roofH - 1 ? h.T[1] : h.pat === 'Stripes' ? Tt[2] : Tp[lft === sunL ? 3 : 2];
          }
        }
        rect(Lr, hx0 + (w >> 1) - 1, top - roofH - 1, 2, 1, Tr[sunL ? 3 : 2]);
        rect(Lr, hx0 + (w >> 1) - 1, top - Math.round(roofH * 0.55), 2, 2, mix(wood[1], amb, 0.3));
        if (setting === 'Sand' || setting === 'Stilts') {
          const legH = setting === 'Stilts' ? Math.max(4, n - base - 2) : Math.round(2 * s);
          rect(Lr, hx0 - 1, base, w + 2, Math.max(1, Math.round(1.3 * s)), wood[3]);
          for (const q of [0, w - 1]) rect(Lr, hx0 + q, base + 1, Math.max(1, Math.round(s)), legH, wood[1]);
          if (setting === 'Sand') rect(Lr, h.dx + 1, base + Math.round(1.5 * s), h.dw - 2, 1, wood[2]);
        } else {
          rect(Lr, hx0, base, w, B - base + 1, mix(pave[0], amb, 0.2));
        }
        rect(Lr, h.dx - 1, base - h.dh - 1, h.dw + 2, 1, Tt[sunL ? 3 : 2]);
        if (w - h.dw >= 6) { rect(Lr, h.dx - 1, base - h.dh, 1, h.dh, Tt[sunL ? 3 : 1]); rect(Lr, h.dx + h.dw, base - h.dh, 1, h.dh, Tt[sunL ? 1 : 3]); }
      }
      const front = new Uint32Array(n * n), frontD = new Uint32Array(n * n);
      K.commit({ n, d: front }, Lr, ink);

      // Door interiors
      const inside = new Uint32Array(n * n), gi = { n, d: inside };
      const stuffCols = R.pick([['#e0483a', '#f4f0e4'], ['#3a78d0', '#f4f0e4'], ['#2e9a6a', '#f4d77a'], ['#ee86a2', '#f4f0e4']]).map(hx);
      for (const h of huts) {
        const y0 = h.base - h.dh, x0 = h.dx, dw = h.dw, dh = h.dh, dark = mix(wood[1], amb, 0.3);
        const wallIn = mix(TRIM, amb, 0.42), seamIn = mix(TRIM, amb, 0.55);
        for (let y = y0; y < h.base; y++) for (let xx = x0; xx < x0 + dw; xx++) if (xx >= 0 && xx < n) inside[y * n + xx] = y >= h.base - Math.round(1.5 * s) ? wood[3] : y === y0 ? dark : (xx - x0) % Math.round(2 * s) === 0 ? seamIn : wallIn;
        if (h.stuff === 'towel') {
          const tx = x0 + 1, tw = Math.max(2, Math.round(2 * s)), th = Math.round(dh * 0.5);
          for (let r = 0; r < th; r++) for (let q = 0; q < tw; q++) put(gi, tx + q, y0 + 2 + r, ((r / Math.max(1, Math.round(s))) | 0) % 2 ? stuffCols[1] : stuffCols[0]);
          put(gi, tx + tw, y0 + 1, wood[3]);
          rect(gi, x0 + dw - 3, h.base - Math.round(1.5 * s) - 2, 2, 2, mix(hx('#3a78d0'), amb, 0.3));
        } else if (h.stuff === 'shelf') {
          const sy = y0 + Math.round(dh * 0.4);
          rect(gi, x0, sy, dw, 1, wood[3]);
          rect(gi, x0 + 1, sy - 2, 2, 2, hx('#c8ccd4')); put(gi, x0 + 3, sy - 2, hx('#c8ccd4')); put(gi, x0 + 1, sy - 3, hx('#8a8e9a'));
          for (let q = 4; q < dw - 1; q += 2) put(gi, x0 + q, sy - 1, hx(['#f4f0e4', '#e0483a', '#3a78d0'][q % 3]));
        } else {
          for (let c = 0; c < 2; c++) for (let r = 0; r < dh - 3; r++) { const xx = x0 + 1 + c * 3 + (r >> 2); for (let q = 0; q < 2; q++) put(gi, xx + q, y0 + 2 + r, q === 0 ? wood[3] : ((r >> 1) & 1) ? stuffCols[1] : stuffCols[0]); }
        }
        if (lamp) { K.glow(gi, x0 + dw / 2, y0 + 2, dw * 0.95, hx('#ffc070'), 3, 0.55); rect(gi, Math.round(x0 + dw / 2) - 1, y0 + 1, 2, 2, hx('#fff4c4')); }
      }

      // Foreground Extras (Deckchair, Surfboards, Umbrella, Beach Cat, Ice Cream cart)
      const props = new Uint32Array(n * n), gp = { n, d: props }, PL = K.layer(n);
      const endX = open > 0 ? Math.max(...huts.map(q => q.x + q.w)) + Math.round(2 * s) : Math.min(...huts.map(q => q.x)) - Math.round(7 * s);
      const exX = Math.round(cl(endX, 1, n - Math.round(7 * s))), exY = Math.min(n - 2, setting === 'Stilts' ? B : B + Math.round(3 * s));
      if (setting === 'Stilts') {
        // Ground any stilt-pier foreground prop on a small timber pier deck & pilings
        rect(PL, exX - 1, exY, Math.round(7 * s), Math.max(1, Math.round(1.3 * s)), wood[3]);
        rect(PL, exX, exY + 1, Math.max(1, Math.round(s)), n - exY, wood[1]);
        rect(PL, exX + Math.round(5 * s), exY + 1, Math.max(1, Math.round(s)), n - exY, wood[1]);
      }
      let catX = -1, catY = -1;
      if (extra === 'Deckchair') {
        const cw = Math.round(5 * s), ch = Math.round(6 * s);
        for (let r = 0; r < ch; r++) { put(PL, exX, exY - ch + r, wood[3]); put(PL, exX + cw - 1, exY - ch + r, wood[2]); }
        for (let q = 1; q < cw - 1; q++) { const sag = q > 1 && q < cw - 2 ? 1 : 0; for (let r = 1; r < ch - 2 + sag; r++) put(PL, exX + q, exY - ch + r, (q & 1) ? stuffCols[0] : stuffCols[1]); }
        rect(PL, exX, exY - ch, cw, 1, wood[3]); rect(PL, exX, exY, 1, Math.round(s), wood[1]); rect(PL, exX + cw - 1, exY, 1, Math.round(s), wood[1]);
      } else if (extra === 'Surfboards') {
        const sc1 = lit5(hx('#ee6248'), key, amb), sc2 = lit5(hx('#38b0c4'), key, amb);
        for (let r = 0; r < Math.round(10 * s); r++) {
          const hw2 = r < 2 ? 1 : r > 8 * s ? 1 : 2;
          rect(PL, exX + 1, exY - Math.round(10 * s) + r, hw2, 1, r % 3 === 0 ? sc1[4] : sc1[2]);
          rect(PL, exX + 3, exY - Math.round(9 * s) + r, hw2, 1, r % 3 === 0 ? sc2[4] : sc2[2]);
        }
      } else if (extra === 'Umbrella') {
        const ux = Math.round(cl(exX + 2 * s, 4 * s, n - 5 * s)), uy = exY - Math.round(8 * s);
        rect(PL, ux, uy, 1, Math.round(8 * s), wood[3]);
        for (let r = 0; r < Math.round(3 * s); r++) {
          const hw2 = Math.round((r + 1.5) * 1.4 * s);
          for (let q = -hw2; q <= hw2; q++) put(PL, ux + q, uy + r, (Math.floor((q + hw2) / 2) & 1) ? stuffCols[0] : stuffCols[1]);
        }
      } else if (extra === 'Beach Cat') {
        catX = exX + Math.round(2 * s); catY = exY - Math.round(2 * s);
        const catC = lit5(hx(R.pick(['#e89444', '#e8e2d8', '#687082'])), key, amb);
        rect(PL, catX - 2, catY, 4, 2, catC[2]); put(PL, catX - 2, catY - 1, catC[3]); put(PL, catX - 1, catY - 1, catC[3]); // head & ears
        put(PL, catX - 2, catY - 2, catC[3]); put(PL, catX, catY - 2, catC[2]);
      } else if (extra === 'Ice Cream') {
        const cx = Math.round(cl(exX, 2, n - Math.round(8 * s))), cy = exY - Math.round(4 * s);
        rect(PL, cx, cy, Math.round(6 * s), Math.round(4 * s), lit5(hx('#f4f0e4'), key, amb)[3]);
        rect(PL, cx, cy - Math.round(4 * s), 1, Math.round(4 * s), wood[3]); rect(PL, cx + Math.round(5 * s), cy - Math.round(4 * s), 1, Math.round(4 * s), wood[3]);
        for (let q = -1; q <= Math.round(6 * s); q++) put(PL, cx + q, cy - Math.round(4 * s), (q & 1) ? hx('#e0483a') : hx('#f4f0e4'));
        for (let q = -1; q <= Math.round(6 * s); q++) put(PL, cx + q, cy - Math.round(3 * s), (q & 1) ? hx('#e0483a') : hx('#f4f0e4'));
        rect(PL, cx + 1, exY, 2, 2, ink); rect(PL, cx + Math.round(4 * s), exY, 2, 2, ink);
      }
      if (setting === 'Sand' && extra !== 'Ice Cream') {
        const bx = Math.round(open > 0 ? n * 0.86 : n * 0.08), by = n - Math.round(4 * s), bc = lit5(hx(R.pick(['#e0483a', '#3a78d0', '#f4c430'])), key, amb);
        for (let r = 0; r < Math.round(3 * s); r++) { const ww = Math.round(3 * s) + (r >> 1); rect(PL, bx - (r >> 2), by + r, ww, 1, r === 0 ? bc[3] : bc[2]); }
        rect(PL, bx + Math.round(4 * s), by - Math.round(2 * s), 1, Math.round(4 * s), wood[3]); rect(PL, bx + Math.round(4 * s) - 1, by + Math.round(2 * s), 3, 2, hx('#c8ccd4'));
      }
      K.commit(gp, PL, ink);

      const rail = new Uint32Array(n * n), gr = { n, d: rail }, rT = lit5(TRIM, key, amb);
      if (setting === 'Promenade') {
        const ry = backY - Math.round(4 * s);
        for (let xx = 0; xx < n; xx++) { put(gr, xx, ry, rT[3]); put(gr, xx, ry + 1, ink); put(gr, xx, ry + Math.round(2 * s) + 1, rT[2]); if (xx % Math.round(5 * s) === 0) rect(gr, xx, ry, 1, backY - ry, rT[1]); }
      }
      const clouds = Array.from({ length: wK === 'Blustery' ? 4 : R.int(2, 3) }, () => ({ x: R.range(0, n * 1.6), y: R.range(0.08, 0.27) * n, w: R.range(5, 8.5) * s, sp: R.range(0.6, 1.2) * (wK === 'Blustery' ? 3 : 1) }));
      const gc = gullCols(key, amb);
      const gulls = Array.from({ length: R.int(2, 3) }, () => ({ x: R.range(0, n), y: R.range(0.07, 0.28) * n, sp: R.range(1.4, 2.6) * s * (R.bool(0.6) ? 1 : -1), ph: R.range(0, 1), bob: R.range(0, TAU) }));

      const sorted = huts.slice().sort((a, b) => a.x - b.x), poleH = Math.round(5 * s), anchors = [];
      for (const h of sorted) { h.pole = h.top - h.roofH - 1 - poleH; anchors.push([h.x + h.w / 2 - 0.5, h.pole]); }
      if (open > 0) anchors.unshift([-8 * s, anchors[0][1] + 1]); else anchors.push([n + 8 * s, anchors[anchors.length - 1][1] + 1]);
      for (const h of sorted) rect({ n, d: front }, Math.round(h.x + h.w / 2) - 1, h.pole, 1, poleH + 1, lit5(TRIM, key, amb)[sunL ? 3 : 1]);
      const fl = FLAGS.map(c => lit5(hx(c), key, amb)), fsp = Math.round(3 * s), fh = Math.max(3, Math.round(3 * s));

      // Interactive state (deterministic, zero R calls!)
      const balls = [], splashes = [], puffs = [], tapGulls = [];
      let gust = 0, gustDir = 1, lastDragX = -1, dragX = -1, dragY = -1, tapCount = 0;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapCount++;
          if (ty < hor) {
            tapGulls.push({ x: tx, y: ty, sp: (tx < n / 2 ? 3.8 : -3.8) * s, ph: K.hash(tapCount, 1, seed), life: 6 });
          } else {
            let best = null, bd = 1e9;
            for (const h of huts) { const dd = Math.abs(h.x + h.w / 2 - tx); if (dd < bd) { bd = dd; best = h; } }
            if (best && bd < best.w * 0.85 && ty >= best.top - best.roofH) {
              const opening = best.o <= 0.5;
              best.force = opening ? 1 : -1; best.forceT = t;
              if (opening) {
                balls.push({ x: best.dx + best.dw / 2, y: best.base - 2, vx: (open > 0 ? 7 : -7) * s, vy: -9 * s, life: 3.5, col: fl[tapCount % fl.length][3] });
                for (let q = 0; q < 4; q++) puffs.push({ x: best.dx + best.dw / 2 + (q - 1.5), y: best.base - best.dh * 0.5, vy: -2.8 * s, life: 1.5 });
              }
            } else {
              splashes.push({ x: tx, y: cl(ty, hor + 1, backY), r: 0.5, life: 1.4 });
            }
          }
        }
        if (g.input.down && g.input.inside) {
          const nx2 = g.input.x * n, ny2 = g.input.y * n;
          if (lastDragX >= 0 && Math.abs(nx2 - lastDragX) > 0.3) gustDir = nx2 >= lastDragX ? 1 : -1;
          lastDragX = nx2; dragX = nx2; dragY = ny2;
          gust = cl(gust + dt * 3.5, 0, 1.4);
          // Sweeping past a hut nudges its door open
          for (const h of huts) if (Math.abs(h.x + h.w / 2 - nx2) < h.w * 0.5 && ny2 > h.top) { h.force = 1; h.forceT = t; }
        } else {
          lastDragX = -1; gust = Math.max(0, gust - dt * 1.4);
        }
        const wind = wind0 + gust * 1.2;

        d.set(bg);
        for (const c of clouds) {
          const span = n + 3 * c.w, cx = ((c.x + t * c.sp + gust * gustDir * 3 * s) % span + span) % span - 1.5 * c.w, cy = c.y;
          const part = (ox, oy, rx, ry) => K.ell(g, cx + ox, cy + oy, rx, ry, (x2, y2, nx, ny) => (y2 >= hor ? 0 : ny > 0.3 ? C.cloud[0] : ny > -0.3 ? C.cloud[1] : C.cloud[2]));
          part(0, 0, c.w * 0.55, c.w * 0.3); part(-c.w * 0.5, c.w * 0.1, c.w * 0.4, c.w * 0.2); part(c.w * 0.5, c.w * 0.12, c.w * 0.34, c.w * 0.2);
          rect(g, cx - c.w * 0.8, cy + c.w * 0.22, c.w * 1.6, 1, C.cloud[0]);
        }
        if (C.sun || C.moon) for (let y = hor + 1; y < backY; y++) {
          const v = (y - hor) / (backY - hor), hw2 = 1 + v * 3.8 * s;
          const glint = C.sun ? C.sun[1] : hx('#dce6ff');
          for (let xx = Math.round(sunX - hw2); xx <= Math.round(sunX + hw2); xx++) if (xx >= 0 && xx < n && K.hash(xx >> 1, y, ((t * 3) | 0) + seed) < 0.55 - v * 0.2) d[y * n + xx] = mix(d[y * n + xx], glint, 0.72 - v * 0.35);
        }
        const nW = 4, per = wK === 'Blustery' ? 4.0 : 5.8;
        for (let i = 0; i < nW; i++) {
          const p = frac(t / per + i / nW), id = Math.floor(t / per + i / nW) * nW + i, y = Math.round(hor + 2 + p * p * (backY - hor - 2));
          if (y >= backY) continue;
          const dens = 0.25 + p * 0.6 + (wK === 'Blustery' ? 0.15 : 0) + gust * 0.15, th = p > 0.7 ? 2 : 1;
          for (let xx = 0; xx < n; xx++) {
            const seg = K.hash((xx + id * 7) / (3 + p * 8 * s) | 0, id, seed);
            if (seg > dens) continue;
            for (let q = 0; q < th; q++) { const yy = y + q; if (yy < backY) d[yy * n + xx] = mix(d[yy * n + xx], C.foam, q ? 0.45 : 0.6 + p * 0.35); }
          }
        }
        if (setting === 'Sand') {
          const up = Math.round((Math.sin(t * TAU / per) * 0.5 + 0.5) * (2.5 + gust * 1.5) * s);
          for (let xx = 0; xx < n; xx++) { const yy = backY + up + Math.round(Math.sin(xx * 0.4 + t) * 0.6); for (let y = backY; y < yy && y < n; y++) d[y * n + xx] = mix(sea[4], C.foam, 0.2); if (yy < n) d[yy * n + xx] = C.foam; }
        } else if (setting === 'Stilts') {
          // Gentle horizontal rippled reflections of the huts in the water beneath the pilings
          for (const h of huts) {
            for (let y = h.base + 2; y < n; y++) {
              const wob = Math.round(Math.sin(y * 1.4 + t * 2.6 + h.k) * 1.1 * s);
              const f = 0.34 * (1 - (y - h.base) / Math.max(1, n - h.base));
              for (let q = 1; q < h.w - 1; q++) {
                const xx = h.x + q + wob;
                if (xx >= 0 && xx < n && ((y + ((t * 3) | 0)) % 3 !== 0)) d[y * n + xx] = mix(d[y * n + xx], h.T[2], f);
              }
            }
          }
        }
        if (wK === 'Blustery' || gust > 0.35) {
          for (let k2 = 0; k2 < 6 * s; k2++) {
            const xx = Math.floor(frac(K.hash(k2, 1, seed) + t * 0.05) * n), yy = Math.floor(hor + 2 + K.hash(k2, 2, seed) * (backY - hor - 4));
            if (frac(t * 0.4 + K.hash(k2, 3, seed)) < 0.35) { put(g, xx, yy, C.foam); put(g, xx + 1, yy, C.foam); }
          }
        }
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i]; sp.r += 5 * s * dt; sp.life -= dt;
          if (sp.life <= 0) { splashes.splice(i, 1); continue; }
          for (let k2 = 0; k2 < 8; k2++) { const a = k2 * TAU / 8; put(g, Math.round(sp.x + Math.cos(a) * sp.r), Math.round(sp.y + Math.sin(a) * sp.r * 0.45), C.foam); }
        }
        for (const gl of gulls) {
          const span = n + 16, xx = ((gl.x + t * gl.sp) % span + span) % span - 8, yy = gl.y + Math.sin(t * 0.8 + gl.bob) * 1.5 * s;
          gullFly(g, xx, yy, flapFrame(t, gl.ph), gc);
        }
        for (let i = tapGulls.length - 1; i >= 0; i--) {
          const tg = tapGulls[i]; tg.x += tg.sp * dt; tg.life -= dt;
          if (tg.life <= 0) { tapGulls.splice(i, 1); continue; }
          gullFly(g, tg.x, tg.y + Math.sin(t * 3 + tg.ph * 6) * 1.2 * s, flapFrame(t * 1.3, tg.ph), gc);
        }
        for (let i = 0; i < n * n; i++) if (rail[i]) d[i] = rail[i];
        // Rare Find Tier 2: Secret Leaping Dolphin arcing out of the coastal sea!
        if (rf.tier === 2) {
          const cyc = frac(t * 0.28 + rfDolPh * 0.16);
          const waterY = Math.round(hor + (backY - hor) * 0.55);
          const baseX = open > 0 ? Math.round(n * 0.86) : Math.round(n * 0.14);
          const dir = open > 0 ? -1 : 1;
          if (cyc < 0.72) {
            const u = cyc / 0.72, arc = Math.sin(u * Math.PI);
            const dx = Math.round(baseX + dir * (u - 0.5) * 10 * s);
            const dy = Math.round(waterY - arc * 6.5 * s);
            const d0 = hx('#2c4a6e'), d1 = hx('#547fa8'), d2 = hx('#b8d4ee');
            // Arched dolphin silhouette (nose, dorsal fin, belly, fluke tail)
            put(g, dx, dy, d1); put(g, dx + dir, dy + (u > 0.5 ? 1 : 0), d1); put(g, dx + 2 * dir, dy + (u > 0.5 ? 1 : 0), d2);
            put(g, dx - dir, dy + (u < 0.5 ? 1 : 0), d0); put(g, dx - 2 * dir, dy + 1, d0);
            put(g, dx, dy - 1, d0); // dorsal fin
            put(g, dx, dy + 1, d2); // pale belly
            if (u < 0.22 || u > 0.78) {
              put(g, dx - 1, waterY, C.foam); put(g, dx + 1, waterY, C.foam); put(g, dx, waterY - 1, C.foam);
            }
          } else {
            // Lingering seafoam splash ring where it dove in
            const u = (cyc - 0.72) / 0.28, rx = Math.round(baseX + dir * 4 * s);
            put(g, rx - Math.round(u * 3), waterY, C.foam); put(g, rx + Math.round(u * 3), waterY, C.foam);
          }
        }

        for (const h of huts) {
          const cyc = t / h.per + h.ph, ci = Math.floor(cyc), ph = frac(cyc);
          let want = K.hash(h.k, ci, seed) < 0.55 && ph > 0.2 && ph < 0.6 ? 1 : 0;
          if (g.home && t < 9) want = h.k === 1 ? 1 : 0;
          if (h.force && t - h.forceT < 7) want = h.force > 0 ? 1 : 0; else h.force = 0;
          h.o += cl(want - h.o, -dt * 1.6, dt * 1.6);
        }
        const fr = { n, d: frontD };
        frontD.set(front);
        for (const h of huts) {
          const y0 = h.base - h.dh, Tp = h.T, o = sm(h.o), th = o * Math.PI * 0.92, c = Math.cos(th), sn = Math.sin(th), lw = h.dw / 2;
          if (o > 0.01) for (let y = y0; y < h.base; y++) for (let xx = h.dx; xx < h.dx + h.dw; xx++) if (xx >= 0 && xx < n) frontD[y * n + xx] = inside[y * n + xx];
          for (const side of [-1, 1]) {
            const hinge = side < 0 ? h.dx : h.dx + h.dw, pw = Math.round(lw * Math.abs(c)), grow = sn > 0.45 ? 1 : 0;
            if (pw < 1) { for (let y = y0 - grow; y < h.base + grow; y++) put(fr, side < 0 ? hinge - (c < 0 ? 1 : 0) : hinge - (c < 0 ? 0 : 1), y, ink); continue; }
            const xa = c >= 0 ? (side < 0 ? hinge : hinge - pw) : (side < 0 ? hinge - pw : hinge), facing = c >= 0, towardSun = (side < 0) === sunL;
            for (let q = 0; q < pw; q++) for (let y = y0 - grow; y < h.base + grow; y++) {
              const xx = xa + q, free = side < 0 ? (facing ? q === pw - 1 : q === 0) : (facing ? q === 0 : q === pw - 1);
              const r = y - y0, edgeR = r === -grow || r === h.dh - 1 + grow;
              let col;
              if (facing) {
                const panel = pw > 2 && (r === 2 || r === h.dh - 3 || r === Math.round(h.dh * 0.45)) && !free;
                col = o < 0.02 ? (panel ? Tp[1] : Tp[2]) : panel ? Tp[1] : mix(Tp[2], towardSun ? key : amb, 0.15 + (1 - c) * 0.3);
              } else { const pin = mix(h.paint, TRIM, 0.35); col = towardSun ? mix(pin, key, 0.3) : mix(pin, amb, 0.25); }
              if (free || edgeR) col = ink;
              put(fr, xx, y, col);
            }
            if (facing && pw > 1 && o < 0.4) put(fr, side < 0 ? xa + pw - 2 : xa + 1, y0 + (h.dh >> 1), lit5(hx('#e8c860'), key, amb)[3]);
          }
          if (lamp && o > 0.25) for (let y = h.base; y < Math.min(n, h.base + 5 * s); y++) for (let xx = h.dx - 1; xx < h.dx + h.dw + 1; xx++) if (xx >= 0 && xx < n) { const i = y * n + xx; if (!frontD[i]) d[i] = addPk(d[i], hx('#ffbc64'), (o - 0.25) * 0.45 * (1 - (y - h.base) / (5 * s))); }
        }
        for (let i = 0; i < n * n; i++) { if (props[i]) d[i] = props[i]; else if (frontD[i]) d[i] = frontD[i]; }
        // Beach cat animated tail flick
        if (catX >= 0) {
          const flick = Math.sin(t * 3.5) > 0 ? 1 : 0;
          put(g, catX + 2, catY - flick, hx('#e89444')); put(g, catX + 3, catY - 1 - flick, hx('#f4d29a'));
        }
        // Rare Find Tier 1: Golden Weathervanes spinning on hut roof peaks + gilded life-ring
        if (rf.tier === 1) {
          const g0 = hx('#9a6412'), g1 = hx('#e8b230'), g2 = hx('#fff296');
          const spin = Math.sin(t * 2.4) > 0 ? 1 : -1;
          for (let hi = 0; hi < sorted.length; hi++) {
            const h = sorted[hi], vx = Math.round(h.x + h.w / 2) - 1, vy = h.pole;
            if (vx >= 2 && vx < n - 2 && vy >= 3) {
              put(g, vx, vy - 1, g1); put(g, vx, vy - 2, g2);
              put(g, vx + spin, vy - 2, g1); put(g, vx - spin, vy - 2, g0);
              put(g, vx + spin, vy - 3, g2);
              if (((t * 4 + hi) | 0) % 3 === 0) put(g, vx, vy - 3, hx('#ffffff'));
            }
          }
        }
        // Bunting (or warm glowing string-lights at Twilight)
        const bounce = Math.sin(t * 2.3) * 0.5 * wind;
        for (let a = 0; a + 1 < anchors.length; a++) {
          const [x0, y0] = anchors[a], [x1, y1] = anchors[a + 1], span = x1 - x0, sag = (0.8 + span / (14 * s)) * s + bounce;
          if (span <= 0) continue;
          for (let xx = Math.max(0, Math.floor(x0)); xx <= Math.min(n - 1, Math.ceil(x1)); xx++) {
            const u = (xx - x0) / span, yy = Math.round(y0 + (y1 - y0) * u + sag * 4 * u * (1 - u));
            put(g, xx, yy, ink);
            const fi = Math.round(xx - x0);
            if (fi % fsp === 1 && u > 0.05 && u < 0.95) {
              if (C.lights) {
                const lc = ((a + Math.floor(fi / fsp)) & 1) ? hx('#ffe088') : hx('#ffa258');
                addGlowDot(g, xx, yy + 1, 2.2 * s, lc, 0.5); put(g, xx, yy + 1, hx('#fff6d4'));
              } else {
                const F = fl[(a * 7 + Math.floor(fi / fsp)) % fl.length];
                const flap = (Math.sin(t * (3 + wind * 5) + xx * 0.9) * (0.6 + wind * 1.1) + gust * gustDir * 1.8);
                const lift = wind > 0.85 && Math.sin(t * 4.1 + xx) > 0.2 ? 1 : 0;
                for (let r = 0; r < fh - lift; r++) {
                  const half = (fh - r) / fh * 1.5, sx = Math.round(flap * r / fh);
                  for (let q = Math.round(-half + 0.5); q <= Math.round(half - 0.5); q++) put(g, xx + q + sx, yy + 1 + r, q < 0 ? F[3] : F[2]);
                }
              }
            }
          }
        }
        // Blustery rain streaks
        if (C.rain) {
          for (let k2 = 0; k2 < Math.round(14 * s); k2++) {
            const rx = Math.floor(frac(K.hash(k2, 7, seed) + t * 0.45) * n), ry = Math.floor(frac(K.hash(k2, 8, seed) + t * 1.1) * n);
            put(g, rx, ry, C.foam); put(g, rx - 1, ry + 1, mix(C.foam, C.sky[2], 0.4));
          }
        }
        // Interactive beach balls, steam puffs, and breeze wind-ribbons
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 26 * s * dt; b.life -= dt;
          if (b.y > B + 2 * s) { b.y = B + 2 * s; b.vy = -Math.abs(b.vy) * 0.58; b.vx *= 0.85; }
          if (b.life <= 0 || b.x < -3 || b.x > n + 3) { balls.splice(i, 1); continue; }
          const bx = Math.round(b.x), by = Math.round(b.y);
          rect(g, bx - 1, by - 1, 3, 3, ink); rect(g, bx - 1, by, 3, 1, b.col); put(g, bx, by - 1, hx('#fff8ec')); put(g, bx, by + 1, b.col);
        }
        for (let i = puffs.length - 1; i >= 0; i--) {
          const pf = puffs[i]; pf.y += pf.vy * dt; pf.x += gust * gustDir * 4 * s * dt; pf.life -= dt;
          if (pf.life <= 0) { puffs.splice(i, 1); continue; }
          put(g, Math.round(pf.x), Math.round(pf.y), C.foam);
        }
        if (gust > 0.15) {
          for (let r = 0; r < 3; r++) {
            const wy = Math.round(cl(dragY + (r - 1) * 4 * s, 2, n - 3));
            const wx = Math.round(dragX + Math.sin(t * 9 + r * 2) * 2 * s);
            line(g, wx - Math.round(3 * s * gustDir), wy, wx + Math.round(3 * s * gustDir), wy, C.foam);
          }
        }
      };
    },
  });

  // ================================================================ 2. SANDCASTLE
  const SC_SKY = {
    Sunny: { sky: ramp(['#4686d6', '#62a0e0', '#88bae8', '#b8d6ec']), sea: ramp(['#2a66a6', '#3680b8', '#48a0c6', '#78c6d2']), foam: hx('#f6fbfc'), key: hx('#fff0cc'), amb: hx('#2c3a6c'), cloud: ramp(['#b0c8e2', '#e4eef8', '#ffffff']) },
    Hazy: { sky: ramp(['#8ea8c8', '#a8bcd4', '#c4d0dc', '#e2d8cc']), sea: ramp(['#5c7e9e', '#6e90ac', '#86a8bc', '#a8c6cc']), foam: hx('#f4f6f4'), key: hx('#fff2dc'), amb: hx('#46506c'), cloud: ramp(['#b4bccc', '#d8dce2', '#f2efea']) },
    Evening: { sky: ramp(['#46468a', '#7c5490', '#c46a8a', '#f09a74', '#ffcc8a']), sea: ramp(['#4e4884', '#6c5490', '#a66a8c', '#dc9a88']), foam: hx('#ffe6cc'), key: hx('#ffb46c'), amb: hx('#38295c'), cloud: ramp(['#7a4c7c', '#d47c84', '#ffc890']) },
    Starlit: { sky: ramp(['#0c1230', '#162048', '#223062', '#344478']), sea: ramp(['#101b3d', '#182b56', '#243d6e', '#365884']), foam: hx('#b8d4ee'), key: hx('#ffd88c'), amb: hx('#101634'), cloud: ramp(['#1a2448', '#283660', '#40507c']), night: true },
  };
  const SANDS = {
    Golden: ['#6e5034', '#9c7648', '#c89e64', '#e4c084', '#f8e0aa'],
    Pale: ['#6e6458', '#988c78', '#c4b89e', '#e2d8c0', '#f8f2e2'],
    Red: ['#663424', '#94502e', '#bc7044', '#d89462', '#f0bc8c'],
    Volcanic: ['#1d1c26', '#302f3d', '#474556', '#666478', '#9290a4'],
  };

  // ---------------- Sandcastle Legendaries
  function makeSandcastleLeg(leg, U, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, seed = LR.int(1, 999);
    const baseY = Math.round(n * 0.78), cx = Math.round(n * 0.5);
    const y0ok = y => y >= 0 && y < n;

    // Helper: shared multi-tower castle geometry with style variation
    const makeCastleEls = (spreadS, tall) => {
      const tw = Math.round(6 * s), sp = Math.round(spreadS * s);
      const els = [
        { kind: 'wall', x: cx - sp * 0.5, y: baseY - Math.round(s), wb: sp + 1, h: Math.round(5.5 * s), order: 0 },
        { kind: 'wall', x: cx + sp * 0.5, y: baseY - Math.round(s), wb: sp + 1, h: Math.round(5.5 * s), order: 0 },
        { kind: 'tower', x: cx - sp * 0.5, y: baseY - Math.round(3 * s), wb: tw - 1, h: Math.round((tall ? 12 : 10) * s), back: 1, order: 1 },
        { kind: 'tower', x: cx + sp * 0.5, y: baseY - Math.round(3 * s), wb: tw - 1, h: Math.round((tall ? 12 : 10) * s), back: 1, order: 1 },
        { kind: 'tower', x: cx - sp, y: baseY, wb: tw, h: Math.round(10 * s), order: 2 },
        { kind: 'tower', x: cx + sp, y: baseY, wb: tw, h: Math.round(10 * s), order: 2 },
        { kind: 'keep', x: cx, y: baseY, wb: Math.round(9 * s), h: Math.round((tall ? 16 : 14.5) * s), order: 3 },
      ];
      return els;
    };

    // L0: Sunken Atlantis — Underwater coral-and-marble palace on the seabed with caustic shafts, kelp & marine life
    if (leg.id === 0) {
      const reefK = wpick(LR, [['Coral', 3], ['Emerald Kelp', 2.5], ['Pearl', 2.5]]);
      const depthK = wpick(LR, [['Sunlit Shallows', 3], ['Twilight Abyss', 2.5]]);
      const lifeK = wpick(LR, [['Fish School', 3], ['Jellyfish', 2.5], ['Manta', 2.2]]);
      T(g, 'Reef', reefK); T(g, 'Depth', depthK); T(g, 'Life', lifeK);
      const waterR = depthK === 'Sunlit Shallows' ? ramp(['#3ea8c4', '#227ea6', '#165a86', '#103e66', '#0c2a4a'])
        : ramp(['#1a3668', '#142652', '#0e1a3e', '#0a122e', '#080e24']);
      const stoneR = reefK === 'Coral' ? ramp(['#523244', '#864e60', '#c27a82', '#eaa8a4', '#fce0d4'])
        : reefK === 'Emerald Kelp' ? ramp(['#1c424a', '#2e686c', '#4a9894', '#80c8bc', '#c8f0e4'])
        : ramp(['#423c62', '#6a628e', '#9e94be', '#d2cae6', '#f4f0fc']);
      const accentC = reefK === 'Coral' ? hx('#ff8c52') : reefK === 'Emerald Kelp' ? hx('#f6c858') : hx('#6ae2ea');
      const shaftC = depthK === 'Sunlit Shallows' ? hx('#9ef0f8') : hx('#58b8e8');
      const ink = hx('#09162a'), floorR = ramp(['#102642', '#1c3e5e', '#2d5a78', '#487c96']);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, Math.round(n * 0.66), waterR);
      for (let y = Math.round(n * 0.66); y < n; y++) for (let x = 0; x < n; x++) {
        const h = K.hash(x, y, seed); bg[y * n + x] = floorR[h < 0.1 ? 0 : h > 0.9 ? 2 : 1];
      }
      // Sunken moat ring
      const mrx = 15 * s, mry = 4.2 * s, mcy = baseY - 1.5 * s;
      for (let y = Math.round(n * 0.66); y < n; y++) for (let x = 0; x < n; x++) {
        const r = Math.hypot((x - cx) / mrx, (y - mcy) / mry);
        if (r < 1 && r > 0.78) bg[y * n + x] = floorR[0];
      }
      // Pre-render the sunken marble/coral palace into a static layer
      const els = makeCastleEls(9.5, LR.bool(0.5)), Lr = K.layer(n), castle = new Uint32Array(n * n), gc = { n, d: castle };
      for (const e of els) {
        const top = e.y - e.h;
        for (let y = top; y < e.y; y++) {
          const v = (y - top) / e.h, half = (e.wb * (0.8 + 0.2 * v)) / 2;
          for (let x = Math.round(e.x - half); x < Math.round(e.x + half); x++) {
            if (x < 0 || x >= n || y < 0) continue;
            const nx = (x + 0.5 - e.x) / half;
            let c = nx < -0.45 ? stoneR[3] : nx > 0.5 ? stoneR[1] : stoneR[2];
            if (y === top) c = stoneR[4];
            if (e.kind !== 'wall' && (y - top) % Math.max(2, Math.round(2.5 * s)) === 0) c = mix(c, stoneR[1], 0.3);
            Lr.d[y * n + x] = c;
          }
        }
        // Broken crenellations & coral polyps
        for (let x = Math.round(e.x - e.wb * 0.4); x < Math.round(e.x + e.wb * 0.4); x += 2) if (y0ok(top - 1) && K.hash(x, e.order, seed) < 0.75) { put(Lr, x, top - 1, stoneR[4]); if (K.hash(x, 9, seed) < 0.35) put(Lr, x, top - 2, accentC); }
        if (e.kind === 'keep') {
          rect(Lr, cx - Math.round(1.5 * s), e.y - Math.round(4 * s), Math.round(3 * s), Math.round(4 * s), accentC);
          put(Lr, cx, e.y - Math.round(2.5 * s), hx('#fff6d0'));
        }
        commitBox(gc, Lr, ink, Math.floor(e.x - e.wb / 2 - 2), Math.max(0, top - 4), Math.ceil(e.x + e.wb / 2 + 2), e.y + 1);
      }
      const kelp = Array.from({ length: 5 }, (_, i) => ({ x: Math.round((i < 2 ? 0.08 + i * 0.08 : 0.76 + (i - 2) * 0.08) * n), h: Math.round(LR.range(10, 18) * s), ph: LR.range(0, TAU) }));
      const bubbles = Array.from({ length: Math.round(14 * s) }, () => ({ x: LR.range(4, n - 4), y: LR.range(4, baseY), sp: LR.range(2.2, 4.4) * s, ph: LR.range(0, TAU) }));
      const fish = Array.from({ length: 6 }, (_, i) => ({ x: LR.range(0, n), y: LR.range(4, n * 0.56), sp: LR.range(3.5, 6.5) * s * (i & 1 ? 1 : -1), c: i & 1 ? accentC : hx('#ffd868') }));
      const tapBubs = [];
      let curX = -1, curY = -1, curAmt = 0, tapId = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapId++;
          for (let k = 0; k < 8; k++) tapBubs.push({ x: tp.x * n + (K.hash(tapId, k, seed) - 0.5) * 4 * s, y: tp.y * n + (K.hash(k, tapId, seed) - 0.5) * 3 * s, sp: (3.5 + K.hash(k, 2, seed) * 3) * s, life: 2.8 });
        }
        if (g.input.down && g.input.inside) { curX = g.input.x * n; curY = g.input.y * n; curAmt = 1; }
        else curAmt = Math.max(0, curAmt - dt * 1.8);

        d.set(bg);
        // Angled sunlit caustic shafts
        for (let sh = 0; sh < 3; sh++) {
          const sx0 = (0.18 + sh * 0.32) * n + Math.sin(t * 0.7 + sh) * 2.5 * s;
          const sw = (2.6 + (sh === 1 ? 1 : 0)) * s;
          for (let y = 0; y < baseY; y += 1) {
            const xx = sx0 + y * 0.22, f = (1 - y / baseY) * (depthK === 'Sunlit Shallows' ? 0.28 : 0.16);
            for (let q = Math.round(xx - sw); q <= Math.round(xx + sw); q++) if (q >= 0 && q < n) d[y * n + q] = addPk(d[y * n + q], shaftC, f);
          }
        }
        // Swaying kelp stalks
        const kelpC = reefK === 'Coral' ? hx('#267a6c') : hx('#2a9072');
        for (const kp of kelp) {
          for (let r = 0; r < kp.h; r++) {
            const sw = Math.sin(t * 2 + kp.ph + r * 0.35) * (1.2 + curAmt) * s * (r / kp.h);
            put(g, Math.round(kp.x + sw), n - 1 - r, r % 3 === 0 ? mix(kelpC, shaftC, 0.35) : kelpC);
          }
        }
        for (let i = 0; i < n * n; i++) if (castle[i]) d[i] = castle[i];
        // Swaying underwater coral pennant / trident spire atop the central keep
        const kTop = baseY - els[els.length - 1].h;
        line(g, cx, kTop - Math.round(5 * s), cx, kTop, stoneR[4]);
        for (let q = 1; q <= Math.round(4 * s); q++) {
          const wv = Math.round(Math.sin(t * 3.5 - q * 0.8) * 0.8);
          put(g, cx + q, kTop - Math.round(5 * s) + wv, accentC);
          if (q < 3 * s) put(g, cx + q, kTop - Math.round(4 * s) + wv, stoneR[3]);
        }
        // Glowing doorway beacon
        addGlowDot(g, cx, baseY - 2 * s, 4 * s, accentC, 0.42 + 0.12 * Math.sin(t * 3));
        // Marine life (Fish School / Jellyfish / Manta)
        if (lifeK === 'Fish School') {
          for (const f of fish) {
            const span = n + 10, fx = ((f.x + t * f.sp) % span + span) % span - 5;
            const fy = Math.round(f.y + Math.sin(t * 2.5 + f.x) * 1.4 * s), dir = f.sp > 0 ? 1 : -1;
            put(g, Math.round(fx), fy, f.c); put(g, Math.round(fx) + dir, fy, hx('#fff4d4')); put(g, Math.round(fx) - dir, fy - 1, f.c); put(g, Math.round(fx) - dir, fy + 1, f.c);
          }
        } else if (lifeK === 'Jellyfish') {
          for (let j = 0; j < 3; j++) {
            const jx = Math.round((0.2 + j * 0.3) * n + Math.sin(t * 0.8 + j * 2) * 3 * s);
            const jy = Math.round(n * 0.22 + (j & 1 ? 4 * s : 0) + Math.sin(t * 1.6 + j) * 2.5 * s);
            addGlowDot(g, jx, jy, 3.5 * s, accentC, 0.4);
            rect(g, jx - 1, jy - 1, 3, 2, hx('#fff0e8')); put(g, jx, jy - 2, accentC);
            put(g, jx - 1, jy + 1, accentC); put(g, jx + 1, jy + 2, accentC);
          }
        } else {
          const span = n + 18, mx = ((t * 4.5 * s) % span) - 9, my = Math.round(n * 0.22 + Math.sin(t * 1.5) * 2 * s);
          const wing = Math.round(Math.sin(t * 3) * 1.2 * s);
          rect(g, Math.round(mx) - 3, my, 7, 2, hx('#162c4e'));
          put(g, Math.round(mx) - 4, my + wing, hx('#2a507c')); put(g, Math.round(mx) + 4, my + wing, hx('#2a507c'));
          line(g, Math.round(mx) - 4, my + 1, Math.round(mx) - 7, my + 2, hx('#162c4e'));
        }
        // Rising bubbles + interactive current
        for (const b of bubbles) {
          const by = ((b.y - t * b.sp) % baseY + baseY) % baseY, bx = b.x + Math.sin(t * 2.5 + b.ph) * 1.2 * s;
          put(g, Math.round(bx), Math.round(by), hx('#dcf8ff'));
        }
        for (let i = tapBubs.length - 1; i >= 0; i--) {
          const b = tapBubs[i]; b.y -= b.sp * dt; b.x += Math.sin(t * 6 + i) * 2 * dt; b.life -= dt;
          if (b.life <= 0 || b.y < 0) { tapBubs.splice(i, 1); continue; }
          put(g, Math.round(b.x), Math.round(b.y), hx('#ffffff')); put(g, Math.round(b.x) + 1, Math.round(b.y), shaftC);
        }
        if (curAmt > 0.08) addGlowDot(g, curX, curY, 4.5 * s, shaftC, curAmt * 0.45);
      };
    }

    // L1: Glass Citadel — Faceted prismatic sea-glass spire castle over a mirror-smooth twilight tidal flat
    if (leg.id === 1) {
      const crysK = wpick(LR, [['Aquamarine', 3], ['Rose Quartz', 2.5], ['Amethyst', 2.5]]);
      const skyK = wpick(LR, [['Mirage Dusk', 3], ['Starlight', 2.5]]);
      const haloK = wpick(LR, [['Prism Rays', 3], ['Moon Ring', 2.5]]);
      T(g, 'Crystal', crysK); T(g, 'Sky', skyK); T(g, 'Halo', haloK);
      const crysR = crysK === 'Aquamarine' ? ramp(['#1a4c6e', '#2d8aa4', '#5ed0d8', '#b0f4f4', '#f2ffff'])
        : crysK === 'Rose Quartz' ? ramp(['#5c2046', '#a84072', '#e878a4', '#ffb8d4', '#fff0f6'])
        : ramp(['#341e60', '#6440a8', '#9c78e0', '#d0b8fc', '#f6f0ff']);
      const skyR = skyK === 'Mirage Dusk' ? ramp(['#1a1842', '#3a265e', '#763e72', '#c06878', '#f2a47c'])
        : ramp(['#080c24', '#10183e', '#1c285a', '#2c3c76']);
      const hor = Math.round(n * 0.56), ink = hx('#12142c');
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, skyR);
      if (skyK === 'Starlight') for (let k = 0; k < Math.round(18 * s); k++) put(g0, LR.int(0, n - 1), LR.int(0, hor - 2), mix(hx('#f4f6ff'), skyR[1], LR.range(0.1, 0.5)));
      // Mirror tidal flat below hor
      for (let y = hor; y < n; y++) {
        const sy = Math.max(0, Math.min(hor - 1, hor - 1 - Math.round((y - hor) * 1.1)));
        for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[sy * n + x], hx('#101834'), 0.34 + (y - hor) / (n - hor) * 0.25);
      }
      if (haloK === 'Moon Ring') {
        const mr = Math.round(11 * s), my = Math.round(baseY - 12 * s);
        for (let a = 0; a < 48; a++) { const ang = a / 48 * TAU; put(g0, Math.round(cx + Math.cos(ang) * mr), Math.round(my + Math.sin(ang) * mr), mix(crysR[3], skyR[skyR.length - 1], 0.35)); }
      }
      // Faceted crystal spires castle
      const els = makeCastleEls(9.5, true), Lr = K.layer(n), castle = new Uint32Array(n * n), gc = { n, d: castle };
      for (const e of els) {
        const top = e.y - e.h;
        for (let y = top; y < e.y; y++) {
          const v = (y - top) / e.h, half = (e.wb * (0.72 + 0.28 * v)) / 2;
          for (let x = Math.round(e.x - half); x < Math.round(e.x + half); x++) {
            if (x < 0 || x >= n || y < 0) continue;
            const nx = (x + 0.5 - e.x) / half;
            const facet = ((x - Math.round(e.x)) + (y >> 2)) & 1;
            let c = nx < -0.55 ? crysR[4] : nx < -0.1 ? crysR[3] : nx > 0.55 ? crysR[0] : facet ? crysR[2] : crysR[1];
            if (y === top) c = crysR[4];
            Lr.d[y * n + x] = c;
          }
        }
        // Sharp pointed crystal spire tips
        if (e.kind !== 'wall') {
          const sh = Math.round((e.kind === 'keep' ? 5 : 3.5) * s);
          for (let r = 1; r <= sh; r++) {
            const hw = Math.max(0.5, (1 - r / (sh + 1)) * e.wb * 0.36);
            for (let x = Math.round(e.x - hw); x <= Math.round(e.x + hw); x++) if (y0ok(top - r) && x >= 0 && x < n) Lr.d[(top - r) * n + x] = x <= e.x ? crysR[4] : crysR[2];
          }
        }
        if (e.kind === 'keep') rect(Lr, cx - 1, e.y - Math.round(4 * s), 3, Math.round(4 * s), crysR[4]);
        commitBox(gc, Lr, ink, Math.floor(e.x - e.wb / 2 - 2), Math.max(0, top - 7 * s), Math.ceil(e.x + e.wb / 2 + 2), e.y + 1);
      }
      // Precompute upside-down crystal mirror reflection below baseY
      const cRefl = new Uint32Array(n * n);
      for (let y = baseY; y < n; y++) {
        const sy = baseY - 1 - (y - baseY);
        if (sy < 0) continue;
        for (let x = 0; x < n; x++) { const p = castle[sy * n + x]; if (p && p !== ink) cRefl[y * n + x] = p; }
      }
      const ripples = [], trail = [];
      let flash = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) { ripples.push({ x: tp.x * n, y: Math.max(baseY - 2, tp.y * n), r: 1, life: 2.2 }); flash = 1; }
        if (g.input.down && g.input.inside) {
          trail.push({ x: g.input.x * n, y: g.input.y * n, life: 1.4 });
          if (trail.length > 18) trail.shift();
        }
        flash = Math.max(0, flash - dt * 1.4);
        d.set(bg);
        if (haloK === 'Prism Rays') {
          for (let k = -2; k <= 2; k++) {
            const ang = -Math.PI / 2 + k * 0.36 + Math.sin(t * 0.6 + k) * 0.08;
            const len = (18 + flash * 6) * s;
            for (let r = 3; r < len; r++) {
              const px = Math.round(cx + Math.cos(ang) * r), py = Math.round(baseY - 10 * s + Math.sin(ang) * r);
              if (px >= 0 && px < n && py >= 0 && py < hor) d[py * n + px] = addPk(d[py * n + px], crysR[3], (1 - r / len) * (0.4 + flash * 0.3));
            }
          }
        }
        // Shimmering crystal reflection in mirror flat
        for (let y = baseY; y < n; y++) {
          const wob = Math.round(Math.sin(y * 1.4 + t * 2.5) * (0.7 + (y - baseY) * 0.12));
          const fade = 0.55 * (1 - (y - baseY) / Math.max(1, n - baseY));
          for (let x = 0; x < n; x++) {
            const sx = cl(x + wob, 0, n - 1), p = cRefl[y * n + sx];
            if (p) d[y * n + x] = addPk(d[y * n + x], p, fade);
          }
        }
        // Horizontal prism wave glint
        for (let x = 0; x < n; x++) if (K.hash(x >> 1, (t * 3) | 0, seed) < 0.35) put(g, x, hor, crysR[3]);
        for (let i = 0; i < n * n; i++) if (castle[i]) d[i] = castle[i];
        // Inner core refraction glow + glints
        addGlowDot(g, cx, baseY - 7 * s, (6 + flash * 3) * s, crysR[2], 0.35 + flash * 0.3);
        for (let k = 0; k < 5; k++) {
          const gx = Math.round(cx + (K.hash(k, 3, seed) - 0.5) * 20 * s), gy = Math.round(baseY - (4 + K.hash(k, 4, seed) * 14) * s);
          if (Math.sin(t * 4.5 + k * 2.1) > 0.45) { put(g, gx, gy, crysR[4]); put(g, gx - 1, gy, crysR[3]); put(g, gx + 1, gy, crysR[3]); put(g, gx, gy - 1, crysR[3]); put(g, gx, gy + 1, crysR[3]); }
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]; rp.r += 7 * s * dt; rp.life -= dt;
          if (rp.life <= 0) { ripples.splice(i, 1); continue; }
          for (let a = 0; a < 20; a++) {
            const ang = a / 20 * TAU, px = Math.round(rp.x + Math.cos(ang) * rp.r), py = Math.round(rp.y + Math.sin(ang) * rp.r * 0.35);
            if (px >= 0 && px < n && py >= hor && py < n) d[py * n + px] = addPk(d[py * n + px], crysR[4], Math.min(1, rp.life));
          }
        }
        for (let i = trail.length - 1; i >= 0; i--) {
          const tr = trail[i]; tr.life -= dt;
          if (tr.life <= 0) { trail.splice(i, 1); continue; }
          addGlowDot(g, tr.x, tr.y, 2.2 * s, crysR[3], tr.life * 0.5);
          put(g, Math.round(tr.x), Math.round(tr.y), crysR[4]);
        }
      };
    }

    // L2: Ember Obsidian — Volcanic basalt fortress with glowing molten lava moat & fiery ash sky
    const magK = wpick(LR, [['Solar Gold', 3], ['Crimson', 2.5], ['Blue Sulfur', 2.2]]);
    const skyK = wpick(LR, [['Ash Storm', 3], ['Blood Moon', 2.5]]);
    const forgeK = wpick(LR, [['Cracked Core', 3], ['Spire Brazier', 2.5]]);
    T(g, 'Magma', magK); T(g, 'Sky', skyK); T(g, 'Forge', forgeK);
    const magR = magK === 'Solar Gold' ? ramp(['#781a0c', '#d84414', '#ff8c24', '#ffd858', '#fff8c8'])
      : magK === 'Crimson' ? ramp(['#520814', '#a41628', '#e83440', '#ff8878', '#ffe4d8'])
      : ramp(['#10285c', '#1e5cb4', '#3ca4ec', '#94e2ff', '#eafaff']);
    const skyR = magK === 'Blue Sulfur' ? ramp(['#0c1024', '#161e3c', '#243058', '#344872'])
      : ramp(['#180d1c', '#2c1628', '#4c2030', '#743038']);
    const basR = ramp(['#181422', '#282236', '#3c344c', '#564c66']);
    const ink = hx('#100c18'), hor = Math.round(n * 0.28), shore0 = Math.round(n * 0.44);
    const bg = new Uint32Array(n * n), g0 = { n, d: bg };
    K.bands(g0, 0, hor, skyR);
    if (skyK === 'Blood Moon') {
      const mx = Math.round(n * 0.22), my = Math.round(hor * 0.55);
      K.glow(g0, mx, my, 9 * s, magR[1], 3, 0.45);
      K.ell(g0, mx, my, 3.6 * s, 3.6 * s, magR[3]);
    }
    for (let y = hor; y < shore0; y++) for (let x = 0; x < n; x++) bg[y * n + x] = magR[(y - hor) < 2 ? 0 : 1];
    for (let y = shore0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = basR[K.hash(x, y, seed) < 0.14 ? 0 : K.hash(x, y, seed) > 0.9 ? 2 : 1];
    // Molten moat mask
    const moat = new Uint8Array(n * n), mrx = 15.5 * s, mry = 4.6 * s, mcy = baseY - 1.5 * s;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const r = Math.hypot((x + 0.5 - cx) / mrx, (y + 0.5 - mcy) / mry);
      if (r < 1 && r > 0.78) moat[y * n + x] = 1;
    }
    // Pre-render dark obsidian castle with glowing cracks or spire braziers
    const els = makeCastleEls(9.5, true), Lr = K.layer(n), castle = new Uint32Array(n * n), gc = { n, d: castle };
    const braziers = [];
    for (const e of els) {
      const top = e.y - e.h;
      for (let y = top; y < e.y; y++) {
        const v = (y - top) / e.h, half = (e.wb * (0.76 + 0.24 * v)) / 2;
        for (let x = Math.round(e.x - half); x < Math.round(e.x + half); x++) {
          if (x < 0 || x >= n || y < 0) continue;
          const nx = (x + 0.5 - e.x) / half;
          let c = nx < -0.5 ? basR[3] : nx > 0.5 ? basR[0] : basR[2];
          if (y === top) c = mix(basR[3], magR[2], 0.3);
          // Cracked glowing lava veins inside masonry
          if (forgeK === 'Cracked Core' && e.kind !== 'wall' && Math.abs((x - Math.round(e.x)) - Math.round(Math.sin(y * 0.7 + e.order) * 1.4)) === 0 && y > top + 2) c = magR[3];
          Lr.d[y * n + x] = c;
        }
      }
      if (e.kind !== 'wall') {
        for (let x = Math.round(e.x - e.wb * 0.36); x < Math.round(e.x + e.wb * 0.36); x += 2) if (y0ok(top - 1)) put(Lr, x, top - 1, basR[3]);
        if (forgeK === 'Spire Brazier') braziers.push([Math.round(e.x), top - 2]);
      }
      if (e.kind === 'keep') {
        rect(Lr, cx - 1, e.y - Math.round(4 * s), 3, Math.round(4 * s), magR[2]);
        put(Lr, cx, e.y - Math.round(2 * s), magR[4]);
      }
      commitBox(gc, Lr, ink, Math.floor(e.x - e.wb / 2 - 2), Math.max(0, top - 3), Math.ceil(e.x + e.wb / 2 + 2), e.y + 1);
    }
    const embers = Array.from({ length: Math.round(16 * s) }, () => ({ x: LR.range(0, n), y: LR.range(0, n), sp: LR.range(2.5, 5.5) * s, ph: LR.range(0, TAU) }));
    const burst = [];
    let surge = 0, windX = 0, tapId = 0;
    return (t, dt) => {
      for (const tp of g.input.taps()) {
        tapId++; surge = 1;
        for (let k = 0; k < 10; k++) burst.push({ x: cx + (K.hash(tapId, k, seed) - 0.5) * 6 * s, y: baseY - 12 * s, vx: (K.hash(k, tapId, seed) - 0.5) * 9 * s, vy: -(4 + K.hash(k, 3, seed) * 6) * s, life: 1.8 });
      }
      if (g.input.down && g.input.inside) {
        windX = (g.input.x - 0.5) * 14 * s;
        burst.push({ x: g.input.x * n, y: g.input.y * n, vx: windX * 0.4, vy: -5 * s, life: 1.1 });
        if (burst.length > 26) burst.shift();
      } else windX *= Math.max(0, 1 - dt * 3);
      surge = Math.max(0, surge - dt * 0.9);

      d.set(bg);
      // Churning molten lava sea + advancing lava surge wave
      const lavaY = Math.round(shore0 + (1.5 + Math.sin(t * 1.4) * 1.5 + surge * 5) * s);
      for (let y = hor; y < Math.min(n, lavaY + 1); y++) for (let x = 0; x < n; x++) {
        const w = Math.sin(x * 0.3 + t * 2 + y * 0.5) + Math.sin(x * 0.15 - t * 1.3);
        d[y * n + x] = y >= lavaY - 1 ? magR[3] : w > 0.7 ? magR[3] : w > -0.2 ? magR[2] : magR[1];
      }
      // Glowing molten moat
      for (let i = 0; i < n * n; i++) if (moat[i]) {
        const x = i % n, y = (i / n) | 0;
        const glow = Math.sin(x * 0.4 + t * 3.5 + y) > 0.25 ? 3 : 2;
        d[i] = surge > 0.3 && glow === 3 ? magR[4] : magR[glow];
      }
      for (let i = 0; i < n * n; i++) if (castle[i]) d[i] = castle[i];
      // Flickering ember flame banner atop the basalt keep
      const kTopE = baseY - els[els.length - 1].h;
      line(g, cx, kTopE - Math.round(5 * s), cx, kTopE, basR[3]);
      for (let q = 1; q <= Math.round(4 * s); q++) {
        const wv = Math.round(Math.sin(t * 7 - q * 1.1) * 0.8);
        put(g, cx + q, kTopE - Math.round(5 * s) + wv, q === 1 ? magR[4] : magR[3]);
        if (q < 3 * s) put(g, cx + q, kTopE - Math.round(4 * s) + wv, magR[2]);
      }
      // Pulsing doorway & spire braziers
      addGlowDot(g, cx, baseY - 2 * s, (4.5 + surge * 2) * s, magR[2], 0.48 + 0.15 * Math.sin(t * 6));
      for (const [bx, by] of braziers) {
        const fl = Math.round(Math.sin(t * 9 + bx) * 0.8);
        addGlowDot(g, bx, by, 3 * s, magR[1], 0.5);
        put(g, bx, by, magR[4]); put(g, bx, by - 1, magR[3]); put(g, bx + fl, by - 2, magR[2]);
      }
      // Rising glowing embers
      for (const e of embers) {
        const ey = ((e.y - t * e.sp) % n + n) % n, ex = ((e.x + Math.sin(t * 2 + e.ph) * 2 * s + windX * 0.3) % n + n) % n;
        put(g, Math.round(ex), Math.round(ey), e.ph > 3 ? magR[3] : magR[2]);
      }
      for (let i = burst.length - 1; i >= 0; i--) {
        const b = burst[i]; b.x += (b.vx + windX) * dt; b.y += b.vy * dt; b.vy += 4 * s * dt; b.life -= dt;
        if (b.life <= 0) { burst.splice(i, 1); continue; }
        put(g, Math.round(b.x), Math.round(b.y), b.life > 0.7 ? magR[4] : magR[2]);
      }
    };
  }

  add({
    name: 'Sandcastle', countTraits: ["Sand","Sky","Visitor","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap the sea to send a crashing wave, tap the castle to patch and raise its towers with a puff of sand, or drag across the beach to sprinkle sand and stir the surf.',
    recipe: 'A sandcastle close up on the beach—bucket towers, drip spires, twin-tower fortress, or tiered citadel—with shells, starfish, or a scuttling beach crab beside the moat. The tide creeps in and wears the walls down before rebuilding. Tap sea for waves, tap castle to mend, or drag to sculpt.',
    make(R, U, g) {
      const leg = legOf(g, 'Sandcastle', ['Sunken Atlantis', 'Glass Citadel', 'Ember Obsidian']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeSandcastleLeg(leg, U, g);

      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const rf = rareOf(g, 'Sandcastle', 'Pearl Treasure', 'Baby Sea Turtle');
      const E = extraOf(g, 'Sandcastle');
      const skyK = g.home ? 'Sunny' : wpick(R, [['Sunny', 2.8], ['Evening', 2.4], ['Hazy', 1.8], ['Starlit', 1.5]]), C = SC_SKY[skyK];
      const sandK = g.home ? 'Golden' : wpick(R, [['Golden', 3.0], ['Pale', 2.2], ['Red', 1.8], ['Volcanic', 1.2]]);
      const style = g.home ? 'Buckets' : wpick(R, [['Buckets', 2.6], ['Drips', 2.2], ['Fortress', 2.4], ['Citadel', 1.9]]);
      const visitor = g.home ? 'Shells' : wpick(R, [['Shells', 2.6], ['Crab', 2.4], ['Starfish', 2.2], ['Driftwood', 1.6], ['Bottle', 0.9]]);
      const banK = g.home ? 'Single Flag' : wpick(E, [['Single Flag', 24], ['Twin Pennants', 22], ['Shell Crown', 20], ['Feather Plume', 18], ['Seagrass Garland', 16]]);
      const horK = g.home ? 'Open Sea' : wpick(E, [['Open Sea', 22], ['Distant Sail', 22], ['Pier Silhouette', 20], ['Pelican Glide', 18], ['Buoy Bell', 18]]);
      T(g, 'Castle', style); T(g, 'Sand', sandK); T(g, 'Sky', skyK); T(g, 'Visitor', visitor);
      T(g, 'Crest', banK); T(g, 'Horizon', horK); T(g, 'Rare Find', rf.label);
      const horSide = E.bool() ? 1 : -1;
      const rfTurtle = rf.tier === 2 ? { x: n * rf.R.range(0.18, 0.82), dir: rf.R.bool() ? 1 : -1, ph: rf.R.range(0, TAU) } : null;

      const key = C.key, amb = C.amb, night = !!C.night;
      const S = SANDS[sandK].map(hx).map((c, i) => mix(c, i > 2 ? key : amb, night ? (i > 2 ? 0.14 : 0.35) : (i > 2 ? 0.12 : 0.1)));
      const wetS = S.map(c => mix(c, amb, 0.36)), ink = mix(S[0], amb, 0.5);
      const hor = Math.round(n * 0.24), shore0 = Math.round(n * 0.4), baseY = Math.round(n * 0.78), cx = Math.round(n * (g.home ? 0.5 : R.range(0.45, 0.55)));
      const sunL = skyK !== 'Evening' || R.bool();

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);
      if (skyK === 'Evening') {
        const sx = sunL ? n * 0.16 : n * 0.84;
        K.glow(g0, sx, hor - 2 * s, 10 * s, hx('#ffb060'), 4, 0.5);
        K.ell(g0, sx, hor - 1 * s, 3 * s, 3 * s, (x, y, nx, ny) => (y >= hor ? 0 : ny < -0.3 ? hx('#fff2cc') : hx('#ffd27a')));
      } else if (night) {
        for (let k = 0; k < Math.round(10 * s); k++) put(g0, R.int(0, n - 1), R.int(0, hor - 2), mix(hx('#eef4ff'), C.sky[0], R.range(0.1, 0.5)));
        const mx = sunL ? n * 0.2 : n * 0.8, my = hor * 0.46;
        K.glow(g0, mx, my, 7 * s, hx('#c8dcff'), 3, 0.28);
        K.ell(g0, mx, my, 2.8 * s, 2.8 * s, (x2, y2, nx, ny) => (Math.hypot(nx - 0.5, ny + 0.15) < 0.82 ? 0 : hx('#f8f6e8')));
      }
      if (!night) for (let k = 0; k < (skyK === 'Hazy' ? 1 : 2); k++) {
        const ccx = R.range(0.1, 0.9) * n, ccy = R.range(0.3, 0.6) * hor, w = R.range(5, 8) * s;
        const part = (ox, oy, rx, ry) => K.ell(g0, ccx + ox, ccy + oy, rx, ry, (x2, y2, nx, ny) => (y2 >= hor ? 0 : ny > 0.3 ? C.cloud[0] : ny > -0.3 ? C.cloud[1] : C.cloud[2]));
        part(0, 0, w * 0.5, w * 0.28); part(-w * 0.45, w * 0.1, w * 0.36, w * 0.18); part(w * 0.45, w * 0.1, w * 0.3, w * 0.18);
      }
      for (let y = hor; y < shore0; y++) { const v = (y - hor) / (shore0 - hor); for (let x = 0; x < n; x++) bg[y * n + x] = C.sea[v < 0.25 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : 3]; }
      const grain = (x, y) => { const h = K.hash(x, y, seed); return h < 0.08 ? 1 : h > (sandK === 'Volcanic' ? 0.97 : 0.94) ? 3 : 2; };
      for (let y = shore0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = S[grain(x, y)];

      // Moat oval
      const mrx = 15.5 * s, mry = 4.6 * s, mcy = baseY - 1.5 * s, mw = 2.3 * s;
      const moat = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const nx = (x + 0.5 - cx) / mrx, ny = (y + 0.5 - mcy) / mry, r = Math.sqrt(nx * nx + ny * ny), w = mw / mrx;
        if (r < 1 && r > 1 - w * (ny > 0 ? 1.3 : 0.8)) moat[y * n + x] = ny > 0 ? 2 : 1;
      }
      const moatBack = Math.round(mcy - mry);

      // Shells & beach visitor props
      const shellCols = visitor === 'Starfish' ? ['#f06858', '#f4a848', '#f6d2c0', '#8ab4e0'] : ['#f6d2c0', '#f2a48c', '#fbe8d8', '#eebc98'];
      const shell = (gg, x, y, c, big) => {
        const T5 = lit5(hx(c), key, amb);
        rect(gg, x, y, big ? 3 : 2, 1, T5[3]); rect(gg, x, y + 1, big ? 3 : 2, 1, T5[2]);
        if (big) { put(gg, x + 1, y - 1, T5[4]); put(gg, x + 1, y + 1, T5[1]); }
      };
      for (let k = 0; k < 6 * s; k++) { const x = R.int(1, n - 4), y = R.int(shore0 + 3, n - 3); if (!moat[y * n + x] && Math.abs(x - cx) > 15 * s) shell(g0, x, y, R.pick(shellCols), R.bool(0.4)); }

      // Bucket & spade + visitor static props
      const toy = lit5(hx(g.home ? '#e0483a' : R.pick(['#e0483a', '#2e7ad0', '#f4c430', '#2e9a6a', '#ee6aa0'])), key, amb), side = g.home ? -1 : R.sign();
      const bx = Math.round(side < 0 ? 1 * s : n - 8 * s), by = n - Math.round(9 * s), bw = Math.round(6 * s), bh = Math.round(6 * s);
      const TL = K.layer(n);
      for (let r = 0; r < bh; r++) { const in2 = Math.round(r / bh * 1.2 * s); for (let q = in2; q < bw - in2; q++) put(TL, bx + q, by + r, r === 0 ? toy[4] : q <= in2 + (sunL ? 1 : 0) && sunL ? toy[3] : q >= bw - in2 - 1 ? toy[1] : toy[2]); }
      rect(TL, bx + 1, by + Math.round(2 * s), bw - 2, 1, toy[3]);
      const sx2 = side < 0 ? n - Math.round(5 * s) : Math.round(3 * s), sy2 = n - Math.round(12 * s);
      rect(TL, sx2, sy2, 1, Math.round(6 * s), hx('#c89a5a')); rect(TL, sx2 - 1, sy2 - 1, 3, 1, hx('#c89a5a'));
      rect(TL, sx2 - 1, sy2 + Math.round(6 * s), 3, Math.round(3 * s), mix(toy[2], hx('#3a78d0'), side < 0 ? 0 : 0.6));
      if (visitor === 'Starfish') {
        const stx = Math.round(side < 0 ? n * 0.78 : n * 0.22), sty = n - Math.round(4 * s), stc = lit5(hx('#ee624c'), key, amb);
        put(TL, stx, sty, stc[4]); put(TL, stx, sty - 2, stc[3]); put(TL, stx, sty - 1, stc[3]);
        put(TL, stx - 2, sty, stc[3]); put(TL, stx - 1, sty, stc[2]); put(TL, stx + 1, sty, stc[2]); put(TL, stx + 2, sty, stc[1]);
        put(TL, stx - 1, sty + 1, stc[2]); put(TL, stx + 1, sty + 1, stc[1]);
      } else if (visitor === 'Driftwood') {
        const dx = Math.round(side < 0 ? n * 0.68 : n * 0.14), dy = n - Math.round(4 * s);
        rect(TL, dx, dy, Math.round(8 * s), 2, mix(hx('#8e7a66'), amb, 0.2)); rect(TL, dx + 1, dy, Math.round(6 * s), 1, hx('#b6a28a'));
      } else if (visitor === 'Bottle') {
        const btx = Math.round(side < 0 ? n * 0.74 : n * 0.2), bty = n - Math.round(5 * s);
        rect(TL, btx, bty, 4, 2, hx('#4ca88c')); put(TL, btx + 4, bty, hx('#70c8aa')); put(TL, btx + 5, bty, hx('#b8864c')); put(TL, btx + 1, bty, hx('#f2e4bc'));
      }
      const toys = new Uint32Array(n * n); K.commit({ n, d: toys }, TL, ink);

      // Castle layout tailored to style (Buckets, Drips, Fortress, Citadel)
      const els = [], tw = Math.round(R.range(5.8, 6.8) * s), spread = Math.round((g.home ? 10 : R.range(9, 11)) * s);
      if (style === 'Fortress') {
        // Wide twin-tower gatehouse fortress with a central bridge wall
        els.push({ kind: 'wall', x: cx, y: baseY - Math.round(1 * s), wb: spread * 1.45, h: Math.round(7.5 * s) });
        for (const sg of [-1, 1]) els.push({ kind: 'keep', x: cx + sg * Math.round(spread * 0.72), y: baseY, wb: Math.round(8.2 * s), h: Math.round(13.5 * s), twin: sg });
        for (const sg of [-1, 1]) els.push({ kind: 'tower', x: cx + sg * Math.round(spread * 1.15), y: baseY + Math.round(0.5 * s), wb: Math.round(5.5 * s), h: Math.round(8.5 * s) });
      } else if (style === 'Citadel') {
        // Tall 3-tiered wedding-cake keep + small flanking turrets
        els.push({ kind: 'wall', x: cx, y: baseY - Math.round(1 * s), wb: Math.round(18 * s), h: Math.round(5 * s) });
        els.push({ kind: 'keep', x: cx, y: baseY, wb: Math.round(13 * s), h: Math.round(8.5 * s), tier: 1 });
        els.push({ kind: 'keep', x: cx, y: baseY - Math.round(7 * s), wb: Math.round(9 * s), h: Math.round(7.5 * s), tier: 2 });
        els.push({ kind: 'keep', x: cx, y: baseY - Math.round(13 * s), wb: Math.round(5.5 * s), h: Math.round(5.5 * s), tier: 3 });
        for (const sg of [-1, 1]) els.push({ kind: 'tower', x: cx + sg * Math.round(10 * s), y: baseY, wb: Math.round(5.5 * s), h: Math.round(9 * s) });
      } else {
        const kw = Math.round(R.range(8.2, 9.6) * s), kh = Math.round(R.range(14, 16) * s);
        const backs = g.home ? 2 : R.int(1, 2);
        for (const sg of backs === 2 ? [-1, 1] : [R.sign()]) els.push({ kind: 'tower', x: cx + sg * spread * 0.5, y: baseY - Math.round(3 * s), wb: tw - 1, h: Math.round(R.range(10, 12) * s), back: 1 });
        for (const sg of [-1, 1]) els.push({ kind: 'wall', x: cx + sg * spread * 0.5, y: baseY - Math.round(1 * s), wb: spread + 1, h: Math.round(5 * s) });
        els.push({ kind: 'keep', x: cx, y: baseY, wb: kw, h: kh });
        for (const sg of [-1, 1]) els.push({ kind: 'tower', x: cx + sg * spread, y: baseY, wb: tw, h: Math.round(R.range(9, 11) * s) });
      }
      els.forEach((e, i) => { e.order = e.kind === 'wall' ? 0 : e.back ? 1 : e.kind === 'tower' ? 2 : (e.tier ? 2 + e.tier : 3); e.dmg = 0; e.i = i; e.sh = []; });
      for (const e of els) if (!e.back && e.kind !== 'wall' && (!e.tier || e.tier < 3)) {
        const m = e.kind === 'keep' ? 2 : 1;
        for (let k = 0; k < m; k++) e.sh.push({ dx: m === 1 ? -0.1 : (k - (m - 1) / 2) * 0.32, dy: m === 1 ? 0.6 : k & 1 ? 0.45 : 0.7, c: R.pick(shellCols) });
      }
      const flagC = lit5(hx(g.home ? '#e0483a' : R.pick(['#e0483a', '#2e7ad0', '#f4c430', '#2e9a6a', '#ee6aa0'])), key, amb);
      const Lr = K.layer(n), gc = gullCols(key, amb), y0ok = y => y >= 0 && y < n;

      const drawEl = (e, h, wetY) => {
        if (h <= 0.02) return;
        const H = Math.max(1, Math.round(e.h * (0.18 + 0.82 * h))), top = e.y - H;
        const wTop = e.kind === 'wall' ? e.wb : e.wb * (style === 'Drips' ? 0.55 : 0.78) * (0.45 + 0.55 * h), wBot = e.wb + (1 - h) * 4 * s;
        const round = h < 0.75 ? Math.round((0.75 - h) * 6 * s) : 0;
        for (let y = top; y < e.y; y++) {
          const v = (y + 0.5 - top) / H, prof = style === 'Drips' && e.kind !== 'wall' ? Math.pow(v, 0.7) : v;
          let half = (wTop + (wBot - wTop) * prof) / 2;
          if (round && y - top < round) half -= (round - (y - top)) * 0.8;
          if (half < 0.5) continue;
          for (let x = Math.round(e.x - half); x < Math.round(e.x + half); x++) {
            if (x < 0 || x >= n || y < 0) continue;
            const nx = (x + 0.5 - e.x) / half * (sunL ? 1 : -1), wet = y >= wetY;
            const T5 = wet ? wetS : S;
            let c = nx < -0.5 ? T5[3] : nx > 0.5 ? T5[1] : T5[2];
            if (y === top && h > 0.5) c = T5[4];
            if (style === 'Buckets' && e.kind !== 'wall' && h > 0.6 && (y - top) % Math.round(3 * s) === 2 && nx < 0.55) c = T5[3];
            if (style === 'Drips' && e.kind !== 'wall' && K.hash(x, y >> 1, seed + e.i) < 0.18) c = nx > 0.2 ? T5[1] : T5[4];
            Lr.d[y * n + x] = c;
          }
        }
        if (h > 0.78) {
          if (style === 'Drips' && e.kind !== 'wall') {
            for (let r = 1; r <= Math.round(3 * s); r++) { const hw = Math.max(0, wTop / 2 - r * 0.9); for (let x = Math.round(e.x - hw); x < Math.round(e.x + hw); x++) if (y0ok(top - r) && x >= 0 && x < n) Lr.d[(top - r) * n + x] = x < e.x ? S[3] : S[2]; }
          } else {
            const step = Math.max(2, Math.round(2 * s)), x0 = Math.round(e.x - wTop / 2);
            for (let x = x0; x < Math.round(e.x + wTop / 2); x++) if (Math.floor((x - x0) / step) % 2 === 0 && x >= 0 && x < n) for (let r = 1; r <= Math.max(1, Math.round(1.5 * s)); r++) if (y0ok(top - r)) Lr.d[(top - r) * n + x] = (x < e.x) === sunL ? S[4] : S[3];
          }
        }
        if (h > 0.55 && !e.back) {
          const doorC = night ? hx('#ffc462') : mix(S[0], amb, 0.35);
          if ((e.kind === 'keep' && (!e.tier || e.tier === 1) && !e.twin) || (style === 'Fortress' && e.kind === 'wall')) {
            const dw = Math.max(2, Math.round(3 * s)), dh = Math.round(4 * s * h), x0 = Math.round(e.x - dw / 2);
            rect(Lr, x0, e.y - dh, dw, dh, doorC); rect(Lr, x0 + 1, e.y - dh - 1, dw - 2, 1, doorC);
            if (night) put(Lr, Math.round(e.x), e.y - Math.round(2 * s), hx('#fff6d2'));
          } else if (e.kind === 'tower' || e.twin || e.tier === 2) {
            rect(Lr, Math.round(e.x) - (sunL ? 0 : 1), top + Math.round(H * 0.3), 1, Math.round(2 * s), night ? hx('#ffd27a') : mix(S[0], amb, 0.25));
          }
          for (const sh of e.sh) { const yy = Math.round(top + H * sh.dy), xx = Math.round(e.x + sh.dx * wTop); if (yy < e.y - 1 && h > 0.7) shell(Lr, xx, yy, sh.c, false); }
        }
        return top;
      };

      const PC = 44, off = g.home ? 7 : R.range(5, 10), wp = 4.6, low = shore0 + 3 * s, high = baseY + 6 * s;
      const tide = ph => ph < 0.3 ? low : ph < 0.72 ? low + (high - low) * sm((ph - 0.3) / 0.42) : ph < 0.86 ? high : low + (high - low) * (1 - sm((ph - 0.86) / 0.14));
      const reachOf = i => { const t0 = i * wp + K.hash(i, 1, seed) * 1.2; return { t0, r: shore0 + (tide(frac((t0 + off) / PC)) - shore0) * (0.72 + 0.28 * K.hash(i, 2, seed)) }; };
      const prof = a => (a < 0 ? 0 : a < 1.3 ? 1 - (1 - a / 1.3) ** 2 : a < 1.6 ? 1 : a < 3.6 ? 1 - sm((a - 1.6) / 2) : 0);

      const taps = [], grains = [];
      let lastC = -1, buildT = 0, moatFill = 0, wetMax = shore0, tapId = 0;
      let crabX = cx + 8 * s, crabDir = -1, crabScuttle = 0;
      const order = els.slice().sort((a, b) => a.order - b.order);

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapId++;
          if (ty < shore0 + 4 * s) {
            taps.push({ t0: t, r: baseY + 5 * s });
          } else {
            // Patch & raise the nearest castle element with a burst of sand grains!
            let best = null, bd = 1e9;
            for (const e of els) { const dd = Math.abs(e.x - tx); if (dd < bd) { bd = dd; best = e; } }
            if (best) best.dmg = Math.max(0, best.dmg - 0.45);
            crabScuttle = 2.5;
            for (let k = 0; k < 10; k++) grains.push({
              x: tx, y: ty, vx: (K.hash(tapId, k, seed) - 0.5) * 10 * s, vy: -(4 + K.hash(k, tapId, seed) * 6) * s, life: 1.3, c: k & 1 ? S[4] : S[3],
            });
          }
        }
        if (g.input.down && g.input.inside) {
          const mx = g.input.x * n, my = g.input.y * n;
          if (my < shore0 + 4 * s) {
            if (!taps.length || t - taps[taps.length - 1].t0 > 0.6) taps.push({ t0: t, r: baseY + 4 * s });
          } else {
            for (const e of els) if (Math.abs(e.x - mx) < e.wb) e.dmg = Math.max(0, e.dmg - dt * 0.7);
            for (let k = 0; k < 2; k++) grains.push({
              x: mx + (K.hash((t * 24) | 0, k, seed) - 0.5) * 3 * s, y: my,
              vx: (K.hash(k, (t * 24) | 0, seed) - 0.5) * 3 * s, vy: 4 * s, life: 0.9, c: k ? S[4] : S[2],
            });
          }
        }
        while (taps.length && t - taps[0].t0 > 4) taps.shift();

        const T0 = t + off, ci = Math.floor(T0 / PC);
        if (ci !== lastC) { lastC = ci; buildT = ci * PC - off; for (const e of els) e.dmg = 0; moatFill = 0; }
        let front = shore0, strong = 0;
        const i1 = Math.floor(t / wp);
        for (let i = i1 - 1; i <= i1; i++) { const w = reachOf(i), a = t - w.t0, f = shore0 + (w.r - shore0) * prof(a); if (f > front) { front = f; strong = a < 1.6 ? 1 : 0.4; } }
        for (const w of taps) { const a = t - w.t0, f = shore0 + (w.r - shore0) * prof(a); if (f > front) { front = f; strong = a < 1.6 ? 1.1 : 0.4; } }
        wetMax = Math.max(front, wetMax - dt * 0.6 * s);
        const bt = t - buildT, building = bt < order.length * 0.45 + 1.2;
        if (front > moatBack) moatFill = 1; else moatFill = Math.max(0, moatFill - dt * 0.02);
        for (const e of els) if (!building && front > e.y - e.wb * 0.35) e.dmg = Math.min(1, e.dmg + dt * 0.2 * strong * Math.min(1, (front - (e.y - e.wb * 0.35)) / (3 * s)) * (e.kind === 'wall' ? 1.4 : 1));

        d.set(bg);
        // Subtle directional ground cast shadow behind/beside castle for strong greyscale separation
        const shDir = sunL ? 1 : -1;
        for (let y = baseY - Math.round(2 * s); y < Math.min(n, baseY + Math.round(2 * s)); y++) {
          for (let x = Math.max(0, Math.round(cx - spread * 0.9 + shDir * 2 * s)); x < Math.min(n, Math.round(cx + spread * 0.9 + shDir * 3 * s)); x++) {
            d[y * n + x] = mix(d[y * n + x], S[0], 0.35);
          }
        }
        const castleHalf = spread + tw / 2;
        for (let x = 0; x < n; x++) {
          const ob = Math.abs(x + 0.5 - cx) < castleHalf ? Math.max(0, 1 - Math.abs(x + 0.5 - cx) / castleHalf) : 0;
          const wob = Math.sin(x * 0.35 + t * 1.3) * 0.8 * s + Math.sin(x * 0.13 - t * 0.7) * 1.2 * s;
          const fy = Math.round(front + wob - (front > moatBack ? ob * ob * (front - moatBack) * 0.7 : 0)), wy = Math.round(wetMax + wob * 0.5);
          for (let y = shore0; y < Math.min(n, Math.max(fy, wy)); y++) {
            const i = y * n + x;
            if (y < fy) { const deep = (fy - y) / (4 * s); d[i] = deep > 1 ? mix(C.sea[3], wetS[2], 0.35) : mix(wetS[2], C.sea[3], 0.45 + deep * 0.2); if (fy - y === Math.round(3 * s) && K.hash(x >> 1, (t * 2) | 0, seed) < 0.7) d[i] = mix(d[i], C.foam, 0.35); }
            else d[i] = wetS[grain(x, y)];
          }
          if (fy >= shore0 && fy < n) { d[fy * n + x] = C.foam; if (fy - 1 >= shore0 && K.hash(x >> 1, (t * 3) | 0, seed) < 0.6) d[(fy - 1) * n + x] = mix(C.foam, C.sea[3], 0.3); }
        }
        for (let k = 0; k < 3; k++) { const p = frac(t / 5 + k / 3), y = Math.round(hor + 1 + p * (shore0 - hor - 2)); for (let x = 0; x < n; x++) if (K.hash((x + k * 13) >> 2, Math.floor(t / 5 + k / 3), seed) < 0.3 + p * 0.5) d[y * n + x] = mix(d[y * n + x], C.foam, 0.4 + p * 0.4); }
        for (let i = 0; i < n * n; i++) if (moat[i]) { const y = (i / n) | 0; d[i] = moatFill > 0.05 ? (moat[i] === 2 && K.hash(i, (t * 2) | 0, seed) < 0.06 ? C.foam : mix(wetS[1], C.sea[2], 0.35 + moatFill * 0.4)) : moat[i] === 2 ? wetS[0] : wetS[1]; if (y > 0 && !moat[i - n] && moat[i] === 2) d[i] = moatFill > 0.05 ? mix(C.sea[3], C.foam, 0.4) : wetS[0]; }
        for (let i = 0; i < n * n; i++) if (toys[i]) d[i] = toys[i];

        const flagSpots = [];
        for (const e of order) {
          const b = building ? sm((bt - 0.3 - order.indexOf(e) * 0.45) / 0.45) : 1, h = b * (1 - e.dmg);
          const atGround = e.y >= baseY - 4 * s;
          const wetY = atGround && (front > e.y - e.wb * 0.35 || wetMax > e.y - 2 * s) ? e.y - Math.round(Math.min(e.h, (wetMax - (e.y - 3 * s)) * 0.6 + 1)) : n;
          const tp = drawEl(e, h, wetY);
          if (e.kind === 'keep' && (!e.tier || e.tier === 3)) flagSpots.push({ x: e.x, top: tp, h });
          if (tp !== undefined) commitBox(g, Lr, ink, Math.floor(e.x - e.wb / 2 - 4 * s), Math.max(0, tp - 6 * s), Math.ceil(e.x + e.wb / 2 + 4 * s), e.y + 1);
        }
        for (const fs of flagSpots) {
          if (fs.h > 0.35 && fs.top >= 0) {
            const lean = fs.h > 0.75 ? 0 : (0.75 - fs.h) * 2.2, ph = Math.round(5 * s);
            const crown = fs.top - (fs.h > 0.78 && style !== 'Drips' ? Math.round(1.5 * s) : style === 'Drips' && fs.h > 0.78 ? Math.round(3 * s) : 0);
            let px = Math.round(fs.x), py = crown;
            for (let r = 1; r <= ph; r++) { px = Math.round(fs.x) + Math.round(Math.sin(lean) * r * (sunL ? 1 : -1)); py = crown - Math.round(Math.cos(lean) * r); put(g, px, py, mix(hx('#f4f0e4'), amb, 0.15)); }
            const fw = Math.round(4 * s), fh = Math.max(3, Math.round(3 * s));
            for (let q = 1; q <= fw; q++) { const k = (q - 1) / fw, hh = Math.max(1, Math.round(fh * (1 - k * 0.7))), wv = Math.round(Math.sin(t * 6 - q * 0.9) * 0.6 * k); for (let r = 0; r < hh; r++) put(g, px + q, py + r + wv + Math.round(Math.sin(lean) * q), r === 0 ? flagC[3] : flagC[2]); }
          }
        }
        if (night) addGlowDot(g, cx, baseY - 2 * s, 4.5 * s, hx('#ffb854'), 0.4);
        // Animated beach crab scuttling across the foreground sand
        if (visitor === 'Crab') {
          crabScuttle = Math.max(0, crabScuttle - dt);
          const spd = (2.8 + crabScuttle * 3.5) * s;
          crabX += crabDir * spd * dt;
          if (crabX > n - 7 * s) crabDir = -1; else if (crabX < 7 * s) crabDir = 1;
          const cy = n - Math.round(3.5 * s), cx2 = Math.round(crabX), step = (Math.floor(t * 8) & 1);
          const cr = hx('#e0483a'), crL = hx('#ff8a68');
          rect(g, cx2 - 1, cy, 3, 2, cr); put(g, cx2 - 1, cy, crL);
          put(g, cx2 - 2, cy - 1 + step, cr); put(g, cx2 + 2, cy - 1 + (1 - step), cr); // claws
          put(g, cx2 - 2, cy + 1, ink); put(g, cx2 + 2, cy + 1, ink); // legs
        }
        for (let k = 0; k < 2; k++) { const sp = (1.5 + K.hash(k, 4, seed)) * s * (k ? -1 : 1), span = n + 16, xx = ((K.hash(k, 5, seed) * n + t * sp) % span + span) % span - 8; gullFly(g, xx, hor * (0.3 + 0.35 * k) + Math.sin(t + k) * s, flapFrame(t, k * 0.4), gc); }
        // Extra shown-only Horizon diversity
        if (horK === 'Distant Sail') {
          const sx = Math.round(((n * (horSide > 0 ? 0.78 : 0.22) + t * 0.7 * horSide) % n + n) % n), sy = hor + 1;
          rect(g, sx - 2, sy, 4, 1, ink); put(g, sx, sy - 1, hx('#f8f4ea')); put(g, sx, sy - 2, hx('#f8f4ea')); put(g, sx + 1, sy - 1, hx('#e8dcc6'));
        } else if (horK === 'Pier Silhouette') {
          const px0 = horSide > 0 ? Math.round(n * 0.74) : 0, pw = Math.round(n * 0.26);
          rect(g, px0, hor, pw, 1, mix(ink, C.sea[0], 0.35));
          for (let xx = px0 + 1; xx < px0 + pw; xx += 3) rect(g, xx, hor + 1, 1, 2, mix(ink, C.sea[0], 0.35));
          if (night) put(g, horSide > 0 ? px0 + 1 : px0 + pw - 2, hor - 1, hx('#ffd87a'));
        } else if (horK === 'Pelican Glide') {
          const px = Math.round(((t * 4.2 * horSide + n) % (n + 10) + (n + 10)) % (n + 10) - 5);
          const py = Math.round(hor + 1 + Math.sin(t * 2.1) * 1.1);
          const p0 = hx('#7a8290'), p1 = hx('#eef0f6'), pBk = hx('#ee9a3a');
          put(g, px, py, p1); put(g, px - horSide, py - 1, p0); put(g, px + horSide, py - 1, p0); put(g, px + horSide, py, pBk);
        } else if (horK === 'Buoy Bell') {
          const bx = Math.round(n * (horSide > 0 ? 0.82 : 0.18)), by = hor + 2 + (Math.sin(t * 2.5) > 0.2 ? 1 : 0);
          rect(g, bx - 1, by, 3, 1, hx('#d84438')); put(g, bx, by - 1, hx('#f4e8d4'));
          if (((t * 2) | 0) & 1) put(g, bx, by - 2, hx('#ffe478'));
        }
        // Extra shown-only Crest detail on the castle
        if (flagSpots.length && flagSpots[0].h > 0.45 && flagSpots[0].top >= 2) {
          const fs0 = flagSpots[0], fx = Math.round(fs0.x), fy = fs0.top;
          if (banK === 'Twin Pennants') {
            for (const sd of [-1, 1]) {
              const tx = fx + sd * Math.round(4 * s);
              if (tx >= 2 && tx < n - 2) {
                for (let r = 1; r <= 3; r++) put(g, tx, fy - r + 1, hx('#f4f0e4'));
                put(g, tx + sd, fy - 2, flagC[3]); put(g, tx + sd * 2, fy - 2 + (((t * 5) | 0) & 1), flagC[2]);
              }
            }
          } else if (banK === 'Shell Crown') {
            for (let q = -2; q <= 2; q += 2) { put(g, fx + q, fy - 1, hx('#fbe8d8')); put(g, fx + q, fy, hx('#f2a48c')); }
          } else if (banK === 'Feather Plume') {
            const sw = Math.sin(t * 3.5) > 0 ? 1 : 0;
            put(g, fx - 1, fy - 2, hx('#eef4fc')); put(g, fx - 2 + sw, fy - 3, hx('#ffffff')); put(g, fx - 2 + sw, fy - 4, hx('#c8d8ee'));
          } else if (banK === 'Seagrass Garland') {
            for (let q = -3; q <= 3; q++) {
              const gy = fy + 2 + ((q & 1) ? 1 : 0);
              if (gy < n - 2) put(g, fx + q, gy, (q & 1) ? hx('#4e8a48') : hx('#2e6234'));
            }
          }
        }
        // Rare Find Tier 1: Giant Pearl Treasure shell glowing beside the moat!
        if (rf.tier === 1) {
          const px = side < 0 ? Math.round(n * 0.78) : Math.round(n * 0.22), py = n - Math.round(5.5 * s);
          const sh0 = hx('#a84e68'), sh1 = hx('#ee8ea4'), sh2 = hx('#ffd0dc');
          // Open scalloped giant clam shell
          rect(g, px - 2, py + 1, 5, 1, sh0); rect(g, px - 2, py, 5, 1, sh1);
          rect(g, px - 2, py - 2, 5, 1, sh1); put(g, px - 1, py - 3, sh2); put(g, px + 1, py - 3, sh2);
          // Radiant luminous pearl nestled inside + star twinkle
          put(g, px, py, hx('#fffdf2')); put(g, px, py - 1, hx('#e6f4ff'));
          const tw = ((t * 5) | 0) % 4;
          if (tw < 2) { put(g, px, py - 2, hx('#ffffff')); if (tw === 0) { put(g, px - 1, py - 1, hx('#fff4cc')); put(g, px + 1, py - 1, hx('#fff4cc')); } }
        }
        // Rare Find Tier 2: Secret Baby Sea Turtle waddling along the beach sand!
        if (rfTurtle) {
          rfTurtle.x += rfTurtle.dir * 1.4 * s * dt;
          if (rfTurtle.x > n - 6 * s) rfTurtle.dir = -1;
          else if (rfTurtle.x < 6 * s) rfTurtle.dir = 1;
          const tx = Math.round(rfTurtle.x), ty = n - Math.round(2.5 * s), f = rfTurtle.dir;
          const step = ((t * 6) | 0) & 1;
          const t0 = hx('#244e32'), t1 = hx('#42864e'), t2 = hx('#86c470'), tSh = hx('#c89c42');
          // Tiny flipper track dots behind
          put(g, tx - f * 4, ty + 1, wetS[0]); put(g, tx - f * 6, ty + 1, wetS[1]);
          // Domed shell + olive head + paddling flippers
          rect(g, tx - 1, ty - 1, 3, 2, t0); put(g, tx, ty - 1, tSh); put(g, tx - f, ty - 1, t1);
          put(g, tx + 2 * f, ty - 1, t2); put(g, tx + 2 * f, ty, t1); // head
          put(g, tx + f, ty + 1 - step, t2); put(g, tx - f, ty + step, t1); // flippers
        }
        for (let i = grains.length - 1; i >= 0; i--) {
          const gr = grains[i]; gr.x += gr.vx * dt; gr.y += gr.vy * dt; gr.vy += 18 * s * dt; gr.life -= dt;
          if (gr.life <= 0) { grains.splice(i, 1); continue; }
          put(g, Math.round(gr.x), Math.round(gr.y), gr.c);
        }
      };
    },
  });

  // ================================================================ 3. HARBOUR BOATS
  const HB_TIME = {
    Morning: { sky: ramp(['#6e9ad0', '#8eb0d8', '#b4c6dc', '#e4d4c4', '#f6dcb4']), key: hx('#ffd8a0'), amb: hx('#3c4a72'), water: hx('#5a7aa0'), sun: ramp(['#ffc880', '#fff2d4']), mist: hx('#e6dcd0') },
    Noon: { sky: ramp(['#3e86d4', '#56a0e2', '#7cb8ec', '#a6d0f4']), key: hx('#fff4d8'), amb: hx('#28366a'), water: hx('#2e6a9c'), sun: null },
    Dusk: { sky: ramp(['#1e2250', '#2c2c62', '#463a76', '#6a4a84', '#9a5e88']), key: hx('#ffc070'), amb: hx('#161a3e'), water: hx('#1e2650'), sun: null, lamp: ramp(['#e88a40', '#ffc266', '#ffe6a8', '#fff8e4']) },
    Sunset: { sky: ramp(['#302658', '#68386e', '#b65274', '#e88264', '#ffbe78']), key: hx('#ffb868'), amb: hx('#2a204c'), water: hx('#483c6c'), sun: ramp(['#ff8e48', '#ffe49c']), lamp: ramp(['#e88a40', '#ffc266', '#ffe6a8', '#fff8e4']) },
    Squall: { sky: ramp(['#26324c', '#364662', '#4c5e78', '#687a92']), key: hx('#cfd8e0'), amb: hx('#182238'), water: hx('#243850'), sun: null, rain: true, lamp: ramp(['#e88a40', '#ffc266', '#ffe6a8', '#fff8e4']) },
  };
  const HOUSE_COLS = ['#dcd6c8', '#d4cec2', '#debcb4', '#aec4d8', '#e2cc94', '#b8c8aa', '#9ea0a2'];
  const HULLS = ['#c8382e', '#2e64b0', '#2e8a5e', '#f2c030', '#f2eee4', '#2a8a9a', '#1e3a6a'];

  const fishBoat = (W, s, cabin, kind) => {
    const Hh = Math.max(3, Math.round(W * 0.24)), sheer = Math.round(2.2 * s);
    const mh = Math.round(W * (kind === 'Sailboats' ? 0.82 : kind === 'Tug & Skiff' && cabin ? 0.5 : 0.62));
    const ch = cabin ? Math.max(3, Math.round(W * (kind === 'Tug & Skiff' ? 0.22 : 0.17))) : 0;
    const top = mh + 2, w = W + 2, h = top + Hh + 1, c = new Uint8Array(w * h), ox = 1;
    const set = (q, r, v) => { if (q >= 0 && q < w && r >= 0 && r < h) c[r * w + q] = v; };
    const yT = q => { const u = q / (W - 1); return -Math.round(sheer * Math.max(0, (u - 0.55) / 0.45) ** 2) - (u < 0.08 ? 1 : 0); };
    const sb = Math.max(1, Math.round(W * 0.025)), stripe = 1;
    for (let q = 0; q < W; q++) {
      const yt = yT(q);
      for (let r = yt; r < Hh; r++) {
        const bowCut = Math.round(Math.max(0, r - yt) * 0.9 * (Hh / 4)), lo = r >= Hh - 1 ? sb : 0;
        if (q > W - 1 - bowCut * 0.7 - (r > Hh * 0.5 ? (r - Hh * 0.5) * 1.6 : 0) || q < lo) continue;
        const v = r - yt < stripe ? 4 : r === Hh - 1 ? 5 : r - yt === stripe ? 3 : r >= Hh - 2 ? 3 : q < 2 ? 2 : 1;
        set(ox + q, top + r, v);
      }
    }
    let cx0 = 0, cw = 0;
    if (cabin) {
      cw = Math.max(4, Math.round(W * (kind === 'Tug & Skiff' ? 0.28 : 0.22))); cx0 = Math.round(W * 0.3);
      for (let q = 0; q < cw; q++) for (let r = 1; r <= ch; r++) set(ox + cx0 + q, top - r, r === ch ? 8 : r === ch - 2 && q > 0 && q < cw - 1 ? (q === 1 ? 11 : 7) : 6);
      for (let q = -1; q <= cw; q++) set(ox + cx0 + q, top - ch - 1, 8);
      if (kind === 'Tug & Skiff') {
        // Striped tugboat funnel behind wheelhouse
        const fx = ox + cx0 - Math.max(2, Math.round(1.6 * s));
        for (let r = 1; r <= ch + Math.round(2 * s); r++) { set(fx, top - r, r === ch + Math.round(2 * s) ? 8 : r === ch ? 4 : 1); set(fx + 1, top - r, r === ch + Math.round(2 * s) ? 8 : r === ch ? 4 : 2); }
      }
    }
    const mx = Math.round(W * (kind === 'Sailboats' ? 0.52 : cabin ? 0.66 : 0.5));
    return { w, h, c, top, Hh, mx: ox + mx, mh, cx0: ox + cx0, cw, ch };
  };

  // ---------------- Harbour Boats Legendaries
  function makeHarbourBoatsLeg(leg, U, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, seed = LR.int(1, 999);
    const quayTop = Math.round(n * 0.36), wl = Math.round(n * 0.52);

    // L0: Ghost Fleet — Spectral moonlit fog harbour with glowing phantom vessels & spirit lantern wisps
    if (leg.id === 0) {
      const specK = wpick(LR, [['Seafoam Mist', 3], ['Violet Wraith', 2.5], ['Amber Lantern', 2.5]]);
      const moonK = wpick(LR, [['Full Moon', 3], ['Eclipse', 2.5], ['Fog Bank', 2.5]]);
      const rigK = wpick(LR, [['Tattered Sails', 3], ['Lantern Masts', 2.5]]);
      T(g, 'Specter', specK); T(g, 'Moon', moonK); T(g, 'Rigging', rigK);
      // Safe cyan/seafoam/violet/amber spectral palettes (zero #1afe49)
      const spR = specK === 'Seafoam Mist' ? ramp(['#10344c', '#1e6e84', '#4ec4cc', '#a4f2ec', '#e8fffc'])
        : specK === 'Violet Wraith' ? ramp(['#24164a', '#523494', '#926ce0', '#cfb8fc', '#f4eeff'])
        : ramp(['#4c2014', '#9e4422', '#e88838', '#ffd278', '#fff4d0']);
      const skyR = ramp(['#060918', '#0b1028', '#121a3c', '#1c2650']);
      const ink = hx('#070a18');
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, quayTop, skyR);
      for (let k = 0; k < Math.round(14 * s); k++) put(g0, LR.int(0, n - 1), LR.int(0, quayTop - 3), mix(spR[4], skyR[1], LR.range(0.2, 0.6)));
      const mx0 = Math.round(n * (LR.bool() ? 0.24 : 0.76)), my0 = Math.round(quayTop * 0.42);
      if (moonK === 'Full Moon') {
        K.glow(g0, mx0, my0, 10 * s, spR[2], 4, 0.35);
        K.ell(g0, mx0, my0, 4.2 * s, 4.2 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.9 ? (K.hash(x >> 1, y >> 1, seed) < 0.25 ? spR[3] : spR[4]) : spR[3]));
      } else if (moonK === 'Eclipse') {
        K.glow(g0, mx0, my0, 10 * s, spR[3], 4, 0.48);
        K.ell(g0, mx0, my0, 4.2 * s, 4.2 * s, spR[4]);
        K.ell(g0, mx0, my0, 3.2 * s, 3.2 * s, skyR[0]);
      }
      // Dark silhouetted Gothic quay gables with subtle rim highlight & stone wall
      let hx0 = -1;
      const gRim = mix(spR[1], skyR[3], 0.45);
      while (hx0 < n) {
        const hw = Math.round(LR.range(6, 9) * s), hh = Math.round(LR.range(5, 8) * s), rh = Math.round(hw * 0.55);
        rect(g0, hx0, quayTop - hh, hw, hh, hx('#0d1226'));
        for (let r = 0; r < rh; r++) {
          const half = (r + 1) / rh * (hw / 2 + 1), lx2 = Math.round(hx0 + hw / 2 - half), rx2 = Math.round(hx0 + hw / 2 + half);
          rect(g0, lx2, quayTop - hh - rh + r, Math.max(1, rx2 - lx2), 1, hx('#0d1226'));
          put(g0, lx2, quayTop - hh - rh + r, gRim);
        }
        if (LR.bool(0.45)) put(g0, hx0 + (hw >> 1), quayTop - hh + 2, spR[2]);
        hx0 += hw;
      }
      for (let y = quayTop; y < wl; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === quayTop ? mix(spR[1], skyR[3], 0.5) : (y % 3 === 0 ? hx('#0d1328') : hx('#131b36'));
      for (let y = wl; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = mix(hx('#080d20'), spR[0], (y - wl) / (n - wl) * 0.35);

      const ships = [
        { x: Math.round(n * (LR.bool() ? 0.36 : 0.64)), y: Math.round(n * 0.8), W: Math.round(20 * s), flip: LR.bool(), ph: LR.range(0, TAU), kick: 0 },
        { x: Math.round(n * 0.72), y: Math.round(wl + 6 * s), W: Math.round(13 * s), flip: LR.bool(), ph: LR.range(0, TAU), kick: 0 },
      ];
      if (ships[0].x > n * 0.5) ships[1].x = Math.round(n * 0.25);
      ships.sort((a, b) => a.y - b.y);
      for (const b of ships) b.spr = fishBoat(b.W, s, true, 'Sailboats');
      const wisps = [], ripples = [];
      let dragX = -1, dragY = -1, dragAmt = 0, tapId = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapId++;
          ripples.push({ x: tx, y: Math.max(wl + 1, ty), r: 1, life: 2.2 });
          for (const b of ships) b.kick = 1;
          for (let k = 0; k < 6; k++) wisps.push({ x: tx + (K.hash(tapId, k, seed) - 0.5) * 4, y: ty, vx: (K.hash(k, tapId, seed) - 0.5) * 4 * s, vy: -(2.5 + K.hash(k, 2, seed) * 3) * s, life: 2.6 });
        }
        if (g.input.down && g.input.inside) {
          dragX = g.input.x * n; dragY = g.input.y * n; dragAmt = 1;
          if (((t * 12) | 0) % 2 === 0) wisps.push({ x: dragX, y: dragY, vx: (K.hash((t * 17) | 0, 1, seed) - 0.5) * 3, vy: -2 * s, life: 1.5 });
        } else dragAmt = Math.max(0, dragAmt - dt * 1.8);

        d.set(bg);
        // Rolling spectral fog banks across quay & waterline
        const fogRows = moonK === 'Fog Bank' ? 10 : 5;
        for (let r = 0; r < fogRows; r++) {
          const fy = Math.round(wl - 3 * s + r * 1.4 * s);
          if (fy < 0 || fy >= n) continue;
          const sh = t * (1.2 + (r & 1) * 0.7) * (r & 1 ? 1 : -1) * s;
          for (let x = 0; x < n; x++) {
            const w = Math.sin((x + sh) * 0.16 + r * 1.9);
            if (w > 0.15) d[fy * n + x] = addPk(d[fy * n + x], spR[2], (w - 0.15) * (moonK === 'Fog Bank' ? 0.34 : 0.2));
          }
        }
        // Spectral boats + glowing tattered sails / lantern masts + ghostly water reflections
        for (const b of ships) {
          b.kick = Math.max(0, b.kick - dt * 1.3);
          const bx = b.x + Math.round(Math.sin(t * 0.4 + b.ph) * s);
          const by = b.y + Math.round(Math.sin(t * 1.5 + b.ph) * (0.9 + b.kick * 1.4));
          const S2 = b.spr, x0 = bx - (S2.w >> 1), y0 = by - S2.h + 1;
          const mq = b.flip ? S2.w - 1 - S2.mx : S2.mx, mTop = y0 + S2.top - S2.mh;
          // Smooth liquid ghostly reflection below hull
          for (let y = by + 1; y < Math.min(n, by + Math.round(S2.Hh * 2.5)); y++) {
            const wob = Math.round(Math.sin(y * 1.5 + t * 3 + b.ph) * 1.3 * s);
            const f = (1 - (y - by) / (S2.Hh * 2.5)) * 0.44;
            if (((y + ((t * 4) | 0)) % 3) === 0) continue;
            for (let q = 2; q < S2.w - 2; q++) { const xx = x0 + q + wob; if (xx >= 0 && xx < n) d[y * n + xx] = addPk(d[y * n + xx], spR[2], f); }
          }
          // Spectral mast & tattered sail / floating lantern orbs
          line(g, x0 + mq, mTop, x0 + mq, y0 + S2.top, spR[3]);
          if (rigK === 'Tattered Sails') {
            const dir = b.flip ? -1 : 1, sh = Math.round(S2.mh * 0.78);
            for (let r = 1; r < sh; r++) {
              const span = Math.max(1, Math.round(r / sh * S2.w * 0.36));
              const billow = Math.round(Math.sin(t * 3 + r * 0.4 + b.ph) * 0.7);
              for (let q = 1; q <= span; q++) {
                if (r > sh - 3 && ((q + r) & 1)) continue; // tattered hem
                const px = x0 + mq + dir * q + billow, py = mTop + r;
                if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addPk(d[py * n + px], q === span ? spR[4] : spR[2], 0.62);
              }
            }
          } else {
            const ly = mTop - 1 + Math.round(Math.sin(t * 2.8 + b.ph) * s);
            addGlowDot(g, x0 + mq, ly, 4 * s, spR[2], 0.6); put(g, x0 + mq, ly, spR[4]);
            addGlowDot(g, x0 + (b.flip ? 2 : S2.w - 3), y0 + S2.top - 1, 2.5 * s, spR[3], 0.5);
          }
          // Translucent glowing hull with bright rim & internal ribs
          for (let r = 0; r < S2.h; r++) for (let q = 0; q < S2.w; q++) {
            const v = S2.c[r * S2.w + (b.flip ? S2.w - 1 - q : q)]; if (!v) continue;
            const xx = x0 + q, yy = y0 + r;
            if (xx >= 0 && xx < n && yy >= 0 && yy < n) {
              const rim = v === 4 || v === 8 || v === 7;
              d[yy * n + xx] = rim ? spR[4] : addPk(d[yy * n + xx], q % 3 === 0 ? spR[3] : spR[1], 0.78);
            }
          }
          addGlowDot(g, bx, by - 2, S2.w * 0.38, spR[1], 0.32 + b.kick * 0.2);
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]; rp.r += 6 * s * dt; rp.life -= dt;
          if (rp.life <= 0) { ripples.splice(i, 1); continue; }
          for (let a = 0; a < 18; a++) {
            const ang = a / 18 * TAU, px = Math.round(rp.x + Math.cos(ang) * rp.r), py = Math.round(rp.y + Math.sin(ang) * rp.r * 0.38);
            if (px >= 0 && px < n && py >= wl && py < n) d[py * n + px] = addPk(d[py * n + px], spR[4], Math.min(1, rp.life));
          }
        }
        for (let i = wisps.length - 1; i >= 0; i--) {
          const w = wisps[i]; w.x += w.vx * dt; w.y += w.vy * dt; w.life -= dt;
          if (w.life <= 0) { wisps.splice(i, 1); continue; }
          const px = Math.round(w.x), py = Math.round(w.y);
          if (px >= 0 && px < n && py >= 0 && py < n) { addGlowDot(g, px, py, 2 * s, spR[2], 0.45); put(g, px, py, spR[4]); }
        }
        if (dragAmt > 0.1) addGlowDot(g, dragX, dragY, 4 * s, spR[3], dragAmt * 0.4);
      };
    }

    // L1: Earthrise Fleet — Lunar Crater Horizon with stark high-contrast moonlight, cratered regolith & Earthrise above
    if (leg.id === 1) {
      const earthK = wpick(LR, [['Blue Marble', 3], ['Solar Eclipse', 2.5], ['Crescent Earth', 2.5]]);
      const terrK = wpick(LR, [['Tycho Rim', 3], ['Basalt Basin', 2.5]]);
      const shipK = wpick(LR, [['Solar Sails', 3], ['Lunar Trawlers', 2.5]]);
      T(g, 'Earthrise', earthK); T(g, 'Terrain', terrK); T(g, 'Vessels', shipK);
      const pal = earthK === 'Solar Eclipse'
        ? {
            vac: ramp(['#040612', '#070a1c', '#0b1028']),
            reg: ramp(['#080c1c', '#1c2440', '#586484', '#c8c8d4', '#fff6dc']),
            mare: ramp(['#060918', '#0c1228', '#162040']),
            limb: hx('#ff9e38'), limbHi: hx('#fff2b4'),
            foil: hx('#f4bc44'), foilHi: hx('#fff4c4'),
            hull: ramp(['#0a0f22', '#2e3854', '#a4b2c8', '#fff8e4']),
            ink: hx('#050814'),
          }
        : earthK === 'Crescent Earth'
        ? {
            vac: ramp(['#040614', '#070b20', '#0c1230']),
            reg: ramp(['#080d20', '#1e2c4e', '#5a7098', '#b8cce6', '#f2f8ff']),
            mare: ramp(['#05091a', '#0a1430', '#142652']),
            limb: hx('#44c8ff'), limbHi: hx('#dcf8ff'),
            foil: hx('#58dcff'), foilHi: hx('#e8fcff'),
            hull: ramp(['#090e22', '#263a64', '#94b6dc', '#f4faff']),
            ink: hx('#050816'),
          }
        : {
            vac: ramp(['#040612', '#070c1e', '#0c1430']),
            reg: ramp(['#080c1e', '#202a46', '#5e6e8e', '#c0cfe4', '#f6faff']),
            mare: ramp(['#060a1c', '#0c1634', '#162856']),
            limb: hx('#3a96f2'), limbHi: hx('#b8ecff'),
            foil: hx('#f2be48'), foilHi: hx('#fff4c8'),
            hull: ramp(['#0a0f22', '#2c3c60', '#9eb4d4', '#f6faff']),
            ink: hx('#050814'),
          };

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, quayTop, pal.vac);
      // Crisp airless vacuum starfield (2 brightness tiers, deterministic)
      const stars = [];
      for (let k = 0; k < Math.round(22 * s); k++) {
        const sx = LR.int(1, n - 2), sy = LR.int(1, quayTop - 3);
        const br = LR.bool(0.32) ? pal.reg[4] : pal.reg[2];
        bg[sy * n + sx] = br;
        if (k < 6) stars.push({ x: sx, y: sy, ph: LR.range(0, TAU) });
      }
      // Iconic Earthrise hanging prominently over the lunar crater horizon!
      const sunL = LR.bool();
      const ex = Math.round(n * (sunL ? 0.74 : 0.26)), ey = Math.round(n * 0.2);
      const er = Math.round((earthK === 'Crescent Earth' ? 6.2 : 5.4) * s);
      if (earthK === 'Solar Eclipse') {
        K.glow(g0, ex, ey, er * 2.2, pal.limb, 4, 0.52);
        K.ell(g0, ex, ey, er + 1, er + 1, pal.limb);
        K.ell(g0, ex, ey, er, er, (x2, y2, nx, ny) => {
          const r2 = nx * nx + ny * ny;
          if (r2 > 0.72) return (nx * (sunL ? -1 : 1) + ny < -0.25) ? pal.limbHi : pal.limb;
          return pal.vac[0];
        });
        // Blazing diamond-ring flare on the sunlit limb
        const dx2 = ex + Math.round((sunL ? -0.78 : 0.78) * er), dy2 = ey - Math.round(0.45 * er);
        K.glow(g0, dx2, dy2, 3.8 * s, pal.limbHi, 3, 0.7);
        put(g0, dx2, dy2, hx('#ffffff')); put(g0, dx2 - 1, dy2, pal.limbHi); put(g0, dx2 + 1, dy2, pal.limbHi);
        put(g0, dx2, dy2 - 1, pal.limbHi); put(g0, dx2, dy2 + 1, pal.limbHi);
      } else {
        const seaB = hx('#1a52b4'), seaM = hx('#2e84e4'), landC = hx('#42a298'), cld = hx('#eef7ff'), nightC = hx('#081028');
        K.glow(g0, ex, ey, er * 2.0, pal.limb, 4, 0.36);
        K.ell(g0, ex, ey, er, er, (x2, y2, nx, ny) => {
          const lit = (sunL ? -nx : nx) * 0.85 - ny * 0.45;
          const cut = earthK === 'Crescent Earth' ? 0.26 : -0.28;
          if (lit < cut) return (nx * nx + ny * ny > 0.82 && lit > cut - 0.32) ? pal.limb : nightC;
          if (nx * nx + ny * ny > 0.84) return pal.limbHi;
          const sw = Math.sin(ny * 5.2 + nx * 2.1 + seed) + Math.cos(nx * 4.4 - ny * 3.1);
          if (sw > 0.78) return cld;
          if (sw < -0.55 && earthK === 'Blue Marble') return landC;
          return lit > cut + 0.45 ? seaM : seaB;
        });
      }
      // Stark high-contrast cratered lunar mountain horizon rising behind the mare quay
      const ridgeH = new Int16Array(n);
      for (let x = 0; x < n; x++) {
        const u = x / n;
        const c1 = Math.abs(Math.sin(u * Math.PI * 2.2 + seed * 0.1)) * (terrK === 'Tycho Rim' ? 7.2 : 4.8) * s;
        const c2 = Math.max(0, Math.cos((u - (sunL ? 0.28 : 0.72)) * Math.PI * 3.2)) * 3.5 * s;
        // Carve a crisp crater dip right under the Earthrise so Earthrise frames dramatically
        const dip = Math.max(0, 1 - Math.abs(x - ex) / (er * 1.7)) * 4.2 * s;
        ridgeH[x] = Math.max(1, Math.round(c1 + c2 - dip));
      }
      for (let x = 0; x < n; x++) {
        const topY = quayTop - ridgeH[x];
        const slope = (x + 1 < n ? ridgeH[x + 1] : ridgeH[x]) - (x > 0 ? ridgeH[x - 1] : ridgeH[x]);
        const litSide = sunL ? slope > 0 : slope < 0;
        for (let y = Math.max(0, topY); y < quayTop; y++) {
          const dTop = y - topY;
          let col;
          if (dTop === 0) col = litSide ? pal.reg[4] : pal.reg[2];
          else if (dTop <= 2) col = litSide ? pal.reg[3] : pal.reg[1];
          else col = litSide ? pal.reg[2] : pal.reg[0];
          bg[y * n + x] = col;
        }
      }
      // Outpost detail on the crater rim: Lunar Dome (Tycho Rim) or Beacon Lighthouse (Basalt Basin)
      const outX = Math.round(n * (sunL ? 0.2 : 0.8));
      const outY = quayTop - ridgeH[cl(outX, 0, n - 1)];
      if (terrK === 'Tycho Rim') {
        K.ell(g0, outX, outY, 3.2 * s, 2.2 * s, (x2, y2, nx, ny) => (ny > 0 ? 0 : nx * (sunL ? -1 : 1) > 0 ? pal.reg[4] : pal.reg[2]));
        rect(g0, outX - 1, outY - 1, 2, 1, pal.foilHi);
      } else {
        const lhH = Math.round(6.5 * s);
        rect(g0, outX - 1, outY - lhH, 2, lhH, pal.reg[3]);
        rect(g0, outX, outY - lhH, 1, lhH, pal.reg[1]);
        put(g0, outX, outY - lhH - 1, pal.foilHi);
      }
      // Cratered lunar regolith basin ledge (quayTop .. wl) — subtle dark regolith so ships & Earthrise dominate!
      for (let y = quayTop; y < wl; y++) {
        for (let x = 0; x < n; x++) {
          const edgeLit = y === quayTop && ((sunL ? (x < ex - er || x > ex + er * 0.6) : (x > ex + er || x < ex - er * 0.6)) && (K.hash(x >> 2, 1, seed) < 0.65));
          bg[y * n + x] = edgeLit ? pal.reg[2] : (K.hash(x >> 1, y, seed) < 0.28 ? pal.reg[0] : pal.reg[1]);
        }
      }
      // Sculpted elliptical lunar impact craters along the regolith basin ledge (crisp silver rim, pitch shadow bowl)
      const craters = [
        [Math.round(n * 0.15), Math.round(quayTop + (wl - quayTop) * 0.52), Math.round(3.6 * s)],
        [Math.round(n * 0.50), Math.round(quayTop + (wl - quayTop) * 0.46), Math.round(4.2 * s)],
        [Math.round(n * 0.85), Math.round(quayTop + (wl - quayTop) * 0.56), Math.round(3.5 * s)],
      ];
      for (const [cx2, cy2, cr] of craters) {
        const ry = Math.max(1, Math.round(cr * 0.4));
        K.ell(g0, cx2, cy2, cr, ry, (x2, y2, nx, ny) => {
          const rr = nx * nx + ny * ny;
          if (rr > 0.64) return ((sunL ? nx : -nx) > 0 || ny > 0.3) ? pal.reg[3] : pal.reg[0];
          return (sunL ? nx : -nx) < 0.25 ? pal.reg[0] : pal.reg[1];
        });
      }
      // Dark glassy basaltic lunar mare (wl .. n)
      for (let y = wl; y < n; y++) {
        const v = (y - wl) / Math.max(1, n - wl);
        const mc = pal.mare[v < 0.35 ? 2 : v < 0.72 ? 1 : 0];
        for (let x = 0; x < n; x++) bg[y * n + x] = y === wl ? pal.reg[1] : mc;
      }

      // Two high-contrast lunar harbour vessels cleanly separated on the dark mare
      const ships = [
        { x: Math.round(n * (sunL ? 0.32 : 0.68)), y: Math.round(n * 0.84), W: Math.round(20 * s), flip: !sunL, ph: LR.range(0, TAU), kick: 0 },
        { x: Math.round(n * (sunL ? 0.74 : 0.26)), y: Math.round(wl + 4.8 * s), W: Math.round(13 * s), flip: sunL, ph: LR.range(0, TAU), kick: 0 },
      ];
      ships.sort((a, b) => a.y - b.y);
      for (const b of ships) b.spr = fishBoat(b.W, s, true, shipK === 'Solar Sails' ? 'Sailboats' : 'Trawlers');
      const meteors = [], ripples = [], motes = [];
      let tapId = 0, dragX = -1, dragY = -1, dragAmt = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapId++;
          if (ty < quayTop) {
            // Launch a blazing meteor across the lunar vacuum sky!
            meteors.push({ x: tx, y: ty, vx: (tx > n * 0.5 ? -18 : 18) * s, vy: 5.5 * s, life: 1.4 });
          } else {
            ripples.push({ x: tx, y: Math.max(wl + 1, ty), r: 1, life: 2.2 });
            for (const b of ships) b.kick = 1;
            for (let k = 0; k < 8; k++) motes.push({
              x: tx, y: ty, vx: (K.hash(tapId, k, seed) - 0.5) * 6 * s, vy: -(2.5 + K.hash(k, tapId, seed) * 4) * s, life: 2.1,
            });
          }
        }
        if (g.input.down && g.input.inside) {
          dragX = g.input.x * n; dragY = g.input.y * n; dragAmt = 1;
          if (((t * 12) | 0) % 2 === 0) motes.push({ x: dragX, y: dragY, vx: (K.hash((t * 19) | 0, 1, seed) - 0.5) * 3 * s, vy: -1.6 * s, life: 1.3 });
        } else dragAmt = Math.max(0, dragAmt - dt * 2.0);

        d.set(bg);
        // Subtle star twinkles + ambient comet in Crescent Earth mode
        for (const st of stars) if (Math.sin(t * 3.5 + st.ph) > 0.35) put(g, st.x, st.y, pal.limbHi);
        if (earthK === 'Crescent Earth') {
          const cph = frac(t * 0.18), cx2 = sunL ? n * (0.08 + cph * 0.42) : n * (0.92 - cph * 0.42), cy2 = n * (0.07 + cph * 0.12);
          const dir = sunL ? -1 : 1;
          for (let q = 0; q < Math.round(7 * s); q++) {
            const px = Math.round(cx2 + dir * q), py = Math.round(cy2 - q * 0.35);
            if (px >= 0 && px < n && py >= 0 && py < quayTop) d[py * n + px] = addPk(d[py * n + px], q < 2 ? pal.limbHi : pal.limb, 1 - q / (7 * s));
          }
          put(g, Math.round(cx2), Math.round(cy2), hx('#ffffff'));
        }
        // Pulsing lunar beacon on Basalt Basin lighthouse
        if (terrK === 'Basalt Basin') {
          const bp = Math.sin(t * 4.2) * 0.5 + 0.5;
          addGlowDot(g, outX, outY - Math.round(6.5 * s) - 1, 3.2 * s, pal.foil, 0.35 + bp * 0.45);
        }
        // Shimmering Earthrise reflection column dancing down the dark lunar mare
        for (let y = wl + 1; y < n; y++) {
          const v = (y - wl) / Math.max(1, n - wl);
          const wob = Math.round(Math.sin(y * 1.4 + t * 2.2) * (1.0 + v * 1.8) * s);
          const hw2 = Math.max(1, Math.round(er * 0.65 * (1 - v * 0.45)));
          if (((y + ((t * 3) | 0)) % 2) === 0) {
            for (let xx = ex - hw2 + wob; xx <= ex + hw2 + wob; xx++) {
              if (xx >= 0 && xx < n) {
                const center = Math.abs(xx - (ex + wob)) < Math.max(1, hw2 * 0.4);
                d[y * n + xx] = addPk(d[y * n + xx], center ? pal.limbHi : pal.limb, (1 - v * 0.62) * (center ? 0.58 : 0.38));
              }
            }
          }
        }
        // Lunar harbour vessels + crisp reflections + solar sails / telemetry masts
        for (const b of ships) {
          b.kick = Math.max(0, b.kick - dt * 1.1);
          const bx = b.x + Math.round(Math.sin(t * 0.45 + b.ph) * s);
          const by = b.y + Math.round(Math.sin(t * 1.3 + b.ph) * (0.7 + b.kick * 1.6));
          const S2 = b.spr, x0 = bx - (S2.w >> 1), y0 = by - S2.h + 1;
          const mq = b.flip ? S2.w - 1 - S2.mx : S2.mx, mTop = y0 + S2.top - S2.mh;
          // Crisp glassy reflection below hull
          for (let y = by + 1; y < Math.min(n, by + Math.round(S2.Hh * 2.2)); y++) {
            const wob = Math.round(Math.sin(y * 1.7 + t * 2.5 + b.ph) * 1.1 * s);
            const f = (1 - (y - by) / (S2.Hh * 2.2)) * 0.42;
            if (((y + ((t * 3) | 0)) % 3) === 0) continue;
            for (let q = 2; q < S2.w - 2; q++) { const xx = x0 + q + wob; if (xx >= 0 && xx < n) d[y * n + xx] = addPk(d[y * n + xx], pal.limb, f); }
          }
          // Glowing lunar mooring line to a tiny floating beacon buoy
          const buoyX = bx + (b.flip ? -Math.round(S2.w * 0.6) : Math.round(S2.w * 0.6)), buoyY = by;
          if (buoyX >= 2 && buoyX < n - 2) {
            line(g, bx + (b.flip ? -Math.round(S2.w * 0.35) : Math.round(S2.w * 0.35)), by - 1, buoyX, buoyY, pal.reg[2]);
            put(g, buoyX, buoyY - 1, pal.foilHi); put(g, buoyX, buoyY, pal.foil);
          }
          // Mast + Solar Sails or Apollo Radar Rig
          line(g, x0 + mq, mTop, x0 + mq, y0 + S2.top, pal.hull[3]);
          if (shipK === 'Solar Sails') {
            const dir = b.flip ? -1 : 1, sh = Math.round(S2.mh * 0.82);
            for (let r = 1; r < sh; r++) {
              const span = Math.max(1, Math.round(r / sh * S2.w * 0.38));
              const shim = Math.sin(t * 2.6 + r * 0.45 + b.ph) > 0.35;
              for (let q = 1; q <= span; q++) {
                const px = x0 + mq + dir * q, py = mTop + r;
                if (px >= 0 && px < n && py >= 0 && py < n) {
                  const rim = q === span || r === sh - 1;
                  d[py * n + px] = rim ? pal.foilHi : (shim && q === 1) ? hx('#ffffff') : ((r + q) % 3 === 0 ? pal.foil : pal.limb);
                }
              }
            }
          } else {
            // Lunar Trawler: angled gold-foil telemetry crossbar & rotating dish glint
            const rw = Math.max(2, Math.round(2.4 * s));
            line(g, x0 + mq - rw, mTop + 2, x0 + mq + rw, mTop + 2, pal.foil);
            put(g, x0 + mq + Math.round(Math.sin(t * 3 + b.ph) * rw), mTop + 1, pal.foilHi);
          }
          // Masthead navigation strobe
          const strobe = Math.sin(t * 5 + b.ph) > 0.25 || b.kick > 0.2;
          if (strobe) addGlowDot(g, x0 + mq, mTop - 1, 2.4 * s, pal.foil, 0.55);
          put(g, x0 + mq, mTop - 1, strobe ? hx('#ffffff') : pal.foil);
          // High-contrast sunlit lunar hull (stark sunlit silver topside + Kapton gold stripe + deep shadow underside)
          for (let r = 0; r < S2.h; r++) for (let q = 0; q < S2.w; q++) {
            const v = S2.c[r * S2.w + (b.flip ? S2.w - 1 - q : q)]; if (!v) continue;
            const xx = x0 + q, yy = y0 + r;
            if (xx < 0 || xx >= n || yy < 0 || yy >= n) continue;
            let col;
            if (v === 8 || v === 4) col = pal.hull[3]; // razor sunlit roof & gunwale
            else if (v === 7 || v === 11) col = pal.foilHi; // glowing viewport
            else if (v === 6) col = (sunL ? q < S2.w * 0.55 : q > S2.w * 0.45) ? pal.hull[2] : pal.hull[1];
            else if (v === 3) col = pal.foil; // gold Kapton hull stripe
            else if (v === 5) col = pal.hull[0]; // deep vacuum hull shadow
            else col = (sunL ? q < S2.w * 0.45 : q > S2.w * 0.55) ? pal.hull[2] : pal.hull[1];
            d[yy * n + xx] = col;
          }
        }
        // Interactive lunar ripples, shooting meteors & zero-G stardust motes
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]; rp.r += 5.5 * s * dt; rp.life -= dt;
          if (rp.life <= 0) { ripples.splice(i, 1); continue; }
          for (let a = 0; a < 18; a++) {
            const ang = a / 18 * TAU, px = Math.round(rp.x + Math.cos(ang) * rp.r), py = Math.round(rp.y + Math.sin(ang) * rp.r * 0.36);
            if (px >= 0 && px < n && py >= wl && py < n) d[py * n + px] = addPk(d[py * n + px], (a & 1) ? pal.limbHi : pal.foil, Math.min(1, rp.life));
          }
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i]; m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt;
          if (m.life <= 0) { meteors.splice(i, 1); continue; }
          for (let q = 0; q < 6; q++) {
            const px = Math.round(m.x - m.vx * q * 0.025), py = Math.round(m.y - m.vy * q * 0.025);
            if (px >= 0 && px < n && py >= 0 && py < quayTop) d[py * n + px] = addPk(d[py * n + px], q < 2 ? hx('#ffffff') : pal.limbHi, (1 - q / 6) * Math.min(1, m.life));
          }
        }
        for (let i = motes.length - 1; i >= 0; i--) {
          const mt = motes[i]; mt.x += mt.vx * dt; mt.y += mt.vy * dt; mt.life -= dt;
          if (mt.life <= 0) { motes.splice(i, 1); continue; }
          const px = Math.round(mt.x), py = Math.round(mt.y);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addPk(d[py * n + px], mt.life > 1 ? pal.foilHi : pal.limbHi, Math.min(1, mt.life));
        }
        if (dragAmt > 0.1) addGlowDot(g, dragX, dragY, 4.2 * s, pal.limbHi, dragAmt * 0.45);
      };
    }

    // L2: Holo-Fleet Deck — Volumetric Hologram Deck with translucent flickering cyan/gold 3D hologram rising from a sleek emitter base with scanlines
    const coreK = wpick(LR, [['Cyan & Gold', 4.5], ['Amber & Ice', 2.2], ['Azure & Magenta', 2.2]]);
    const emitK = wpick(LR, [['Orbital Table', 3], ['Array Deck', 2.5]]);
    const modeK = wpick(LR, [['Volumetric', 3.2], ['Wireframe 3D', 2.4]]);
    T(g, 'Core', coreK); T(g, 'Emitter', emitK); T(g, 'Mode', modeK);
    const pal = coreK === 'Cyan & Gold'
      ? {
          void: ramp(['#040712', '#060c1e', '#09142c']),
          holo: ramp(['#0d3654', '#1c7ea8', '#52dcf8', '#ccfaff']),
          acc: ramp(['#6e4210', '#d88c24', '#ffd05c', '#fff6c8']),
          base: ramp(['#070b16', '#131d32', '#263858', '#6a8ab6']),
        }
      : coreK === 'Amber & Ice'
      ? {
          void: ramp(['#080612', '#100c1e', '#1a142c']),
          holo: ramp(['#52280e', '#b8621c', '#ffb644', '#fff0b8']),
          acc: ramp(['#103c5c', '#2890c8', '#6ce4ff', '#dcfaff']),
          base: ramp(['#0a0b16', '#181b2e', '#2e3450', '#7c86a8']),
        }
      : {
          void: ramp(['#050616', '#0a0d26', '#11163a']),
          holo: ramp(['#162c6c', '#3674e4', '#80ccff', '#e4f6ff']),
          acc: ramp(['#58144a', '#c43498', '#ff6ed4', '#ffd0f4']),
          base: ramp(['#08091a', '#161a34', '#2c3258', '#7884b8']),
        };

    const emitY = Math.round(n * 0.82), holoTop = Math.round(n * 0.34), holoWl = Math.round(n * 0.48);
    const bg = new Uint32Array(n * n), g0 = { n, d: bg };
    K.bands(g0, 0, emitY, pal.void);
    // Subtle dark futuristic chamber vertical panel lines at outer edges
    for (let y = 0; y < emitY; y++) {
      bg[y * n + 2] = pal.base[1]; bg[y * n + n - 3] = pal.base[1];
      if (y % Math.max(4, Math.round(4 * s)) === 0) { bg[y * n + 1] = pal.base[2]; bg[y * n + n - 2] = pal.base[2]; }
    }
    // Precompute volumetric upward projector light cones fanning from the emitter lenses into the chamber
    const lensXs = emitK === 'Orbital Table'
      ? [Math.round(n * 0.22), Math.round(n * 0.36), Math.round(n * 0.5), Math.round(n * 0.64), Math.round(n * 0.78)]
      : [Math.round(n * 0.25), Math.round(n * 0.5), Math.round(n * 0.75)];
    for (let y = Math.round(n * 0.12); y < emitY; y++) {
      const v = (y - n * 0.12) / Math.max(1, emitY - n * 0.12); // 0 top, 1 at emitter
      const halfCone = n * (0.45 - v * 0.13);
      const scan = (y & 1) === 0 ? 1.0 : 0.42;
      for (let x = 0; x < n; x++) {
        const dx = Math.abs(x - n * 0.5);
        if (dx < halfCone) {
          const edge = 1 - dx / halfCone;
          const rim = Math.abs(dx - halfCone) < 1.2 ? 0.28 : 0;
          const beam = ((0.1 + v * 0.3) * Math.pow(edge, 0.72) + rim * (0.3 + v * 0.7)) * scan;
          bg[y * n + x] = addPk(bg[y * n + x], pal.holo[1], beam);
        }
      }
    }
    // Sleek dark titanium-obsidian holographic emitter deck base (y >= emitY)
    for (let y = emitY; y < n; y++) {
      const v = y - emitY;
      for (let x = 0; x < n; x++) {
        if (emitK === 'Orbital Table') {
          const margin = Math.max(0, Math.round((3 - v) * 0.9 * s));
          if (x < margin || x >= n - margin) { bg[y * n + x] = pal.void[0]; continue; }
          const rim = v === 0 || x === margin || x === n - margin - 1;
          bg[y * n + x] = rim ? pal.base[3] : v === 1 ? pal.base[2] : v === 2 ? pal.base[1] : pal.base[0];
        } else {
          const rim = v === 0 || (v === 2 && (x % 4 === 0));
          bg[y * n + x] = rim ? pal.base[3] : v < 3 ? pal.base[2] : pal.base[1];
        }
      }
    }
    // Side projector fins for Orbital Table
    if (emitK === 'Orbital Table') {
      rect(g0, 1, emitY - 2, 2, 4, pal.base[2]); put(g0, 1, emitY - 2, pal.acc[2]);
      rect(g0, n - 3, emitY - 2, 2, 4, pal.base[2]); put(g0, n - 2, emitY - 2, pal.acc[2]);
    }
    // Precompute holographic quay cottage silhouettes along holoTop
    const quayGables = [];
    let qx = Math.round(n * 0.14);
    while (qx < n * 0.84) {
      const qw = Math.round(LR.range(5.5, 8) * s), qh = Math.round(LR.range(4, 6.2) * s);
      quayGables.push({ x: qx, w: qw, h: qh, rh: Math.round(qw * 0.42) });
      qx += qw + Math.round(s);
    }

    const boats = [
      { x: Math.round(n * (LR.bool() ? 0.34 : 0.66)), y: Math.round(emitY - 4.2 * s), W: Math.round(20 * s), flip: LR.bool(), ph: LR.range(0, TAU), depth: 1.0 },
      { x: Math.round(n * 0.74), y: Math.round(holoWl + 4.8 * s), W: Math.round(13 * s), flip: LR.bool(), ph: LR.range(0, TAU), depth: 0.55 },
    ];
    if (boats[0].x > n * 0.5) boats[1].x = Math.round(n * 0.26);
    boats.sort((a, b) => a.y - b.y);
    for (const b of boats) b.spr = fishBoat(b.W, s, true, 'Trawlers');

    const rings = [], voxels = [];
    let glitch = 0, tapId = 0, dragX = n * 0.5, dragY = n * 0.5, dragAmt = 0;
    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n; tapId++;
        glitch = 1.0;
        rings.push({ x: tx, y: cl(ty, holoWl, emitY - 2), r: 1.5, life: 1.8 });
        for (let k = 0; k < 10; k++) voxels.push({
          x: tx + (K.hash(tapId, k, seed) - 0.5) * 4, y: ty,
          vx: (K.hash(k, tapId, seed) - 0.5) * 7 * s, vy: -(3.5 + K.hash(tapId, k + 9, seed) * 5) * s, life: 1.5, acc: (k & 1) === 0,
        });
      }
      if (g.input.down && g.input.inside) {
        dragX = g.input.x * n; dragY = g.input.y * n; dragAmt = 1;
        if (((t * 14) | 0) % 2 === 0) voxels.push({
          x: dragX, y: dragY, vx: (K.hash((t * 18) | 0, 1, seed) - 0.5) * 3 * s, vy: -3.5 * s, life: 1.0, acc: true,
        });
      } else dragAmt = Math.max(0, dragAmt - dt * 2.4);
      glitch = Math.max(0, glitch - dt * 2.1);

      d.set(bg);
      const tiltX = dragAmt > 0.05 ? (dragX / n - 0.5) * 6 * s * dragAmt : 0;
      const liftY = dragAmt > 0.05 ? (0.5 - dragY / n) * 2.2 * s * dragAmt : 0;
      const scanY = Math.round(emitY - 2 - frac(t * 0.45) * (emitY - n * 0.14));
      const flicker = 0.88 + 0.12 * Math.sin(t * 19) * Math.cos(t * 7.3);

      // Pulsing recessed optical emitter lenses + rising vertical beam filaments
      for (let li = 0; li < lensXs.length; li++) {
        const lx = lensXs[li], isCenter = li === (lensXs.length >> 1);
        const lc = isCenter ? pal.acc[2] : pal.holo[2], lHi = isCenter ? pal.acc[3] : pal.holo[3];
        rect(g, lx - 1, emitY + 1, 3, 2, lc); put(g, lx, emitY + 1, lHi);
        addGlowDot(g, lx, emitY, 3.2 * s, lc, (0.42 + glitch * 0.35) * flicker);
        for (let y = holoTop; y < emitY; y += 2) {
          const u = (emitY - y) / Math.max(1, emitY - holoTop);
          const bx = Math.round(lx + (lx - n * 0.5) * u * 0.36);
          if (bx >= 1 && bx < n - 1) d[y * n + bx] = addPk(d[y * n + bx], lc, (1 - u * 0.72) * 0.22);
        }
      }
      // Perspective 3D holographic water grid hovering above the emitter base
      const gridBot = emitY - 2;
      for (let row = 0; row < 5; row++) {
        const u = row / 4;
        const gy = Math.round(holoWl + u * (gridBot - holoWl) - liftY * 0.5);
        if (gy <= 0 || gy >= emitY) continue;
        const margin = Math.round((1 - u) * n * 0.14 + 2);
        const isScan = Math.abs(gy - scanY) <= 1;
        for (let x = margin; x < n - margin; x++) {
          const wave = Math.sin(x * 0.25 + t * 2.6 + row * 1.4) > 0.35;
          const col = isScan ? pal.holo[3] : wave ? pal.holo[2] : pal.holo[1];
          d[gy * n + x] = addPk(d[gy * n + x], col, (isScan ? 0.72 : 0.42) * flicker);
        }
      }
      // Perspective converging longitude lines on the floating holo-plane
      for (let k = -3; k <= 3; k++) {
        const xTop = Math.round(n * 0.5 + k * n * 0.11 + tiltX * 0.4);
        const xBot = Math.round(n * 0.5 + k * n * 0.145 + tiltX * 0.7);
        for (let y = holoWl; y < gridBot; y += 2) {
          const u = (y - holoWl) / Math.max(1, gridBot - holoWl);
          const xx = Math.round(xTop + (xBot - xTop) * u);
          if (xx >= 1 && xx < n - 1) d[y * n + xx] = addPk(d[y * n + xx], pal.holo[1], 0.38 * flicker);
        }
      }
      // Translucent scanline-sliced holographic quay cottages along the rear edge
      for (const q of quayGables) {
        const xq = Math.round(q.x + tiltX * 0.35), yq = Math.round(holoWl - liftY * 0.3);
        for (let y = yq - q.h; y < yq; y += 2) {
          if (y < 2 || y >= emitY) continue;
          const hot = Math.abs(y - scanY) <= 1;
          for (let x = xq; x < xq + q.w; x++) {
            if (x < 1 || x >= n - 1) continue;
            const edge = x === xq || x === xq + q.w - 1 || y === yq - q.h;
            d[y * n + x] = addPk(d[y * n + x], hot ? pal.holo[3] : edge ? pal.holo[2] : pal.holo[0], (edge ? 0.65 : 0.35) * flicker);
          }
        }
        // Holographic gable roof contour
        line(g, xq, yq - q.h, xq + (q.w >> 1), yq - q.h - q.rh, pal.holo[1]);
        line(g, xq + q.w - 1, yq - q.h, xq + (q.w >> 1), yq - q.h - q.rh, pal.holo[1]);
      }
      // Mode-specific holographic HUD element: rotating 3D radar ring (Wireframe 3D) or corner emitter brackets (Array Deck)
      if (modeK === 'Wireframe 3D') {
        const rcx = Math.round(n * 0.5 + tiltX * 0.25), rcy = Math.round(n * 0.17), rr = Math.round(5.5 * s);
        for (let a = 0; a < 24; a++) {
          const ang = a / 24 * TAU + t * 0.8;
          const px = Math.round(rcx + Math.cos(ang) * rr), py = Math.round(rcy + Math.sin(ang) * rr * 0.38);
          if (px >= 1 && px < n - 1 && py >= 1 && py < holoWl) d[py * n + px] = addPk(d[py * n + px], (a % 6 === 0) ? pal.acc[3] : pal.acc[2], 0.78);
        }
        line(g, rcx, rcy, Math.round(rcx + Math.cos(t * 1.9) * rr * 0.85), Math.round(rcy + Math.sin(t * 1.9) * rr * 0.3), pal.acc[3]);
      }
      if (emitK === 'Array Deck') {
        const bCol = pal.acc[2];
        // Floating holographic framing brackets around the projection volume
        line(g, 4, 4, 8, 4, bCol); line(g, 4, 4, 4, 8, bCol);
        line(g, n - 5, 4, n - 9, 4, bCol); line(g, n - 5, 4, n - 5, 8, bCol);
        line(g, 4, emitY - 3, 8, emitY - 3, bCol); line(g, 4, emitY - 3, 4, emitY - 7, bCol);
        line(g, n - 5, emitY - 3, n - 9, emitY - 3, bCol); line(g, n - 5, emitY - 3, n - 5, emitY - 7, bCol);
      }

      // Volumetric 3D Hologram Vessels floating inside the projection beams!
      for (const b of boats) {
        const glOff = glitch > 0.25 ? Math.round((K.hash((t * 30) | 0, b.W, seed) - 0.5) * 3 * glitch) : 0;
        const bx = Math.round(b.x + Math.sin(t * 0.65 + b.ph) * 1.2 * s + tiltX * b.depth) + glOff;
        const by = Math.round(b.y + Math.sin(t * 1.8 + b.ph) * 0.9 - liftY * b.depth);
        const S2 = b.spr, x0 = bx - (S2.w >> 1), y0 = by - S2.h + 1;
        const mq = b.flip ? S2.w - 1 - S2.mx : S2.mx, mTop = y0 + S2.top - S2.mh;
        // Glowing gold/accent holographic mast, yardarm & laser sail/rigging vectors
        line(g, x0 + mq, mTop, x0 + mq, y0 + S2.top, pal.acc[3]);
        const bowX = b.flip ? x0 + 1 : x0 + S2.w - 2, sternX = b.flip ? x0 + S2.w - 2 : x0 + 1;
        for (let k = 0; k <= 8; k++) {
          const u = k / 8;
          const sx1 = Math.round(x0 + mq + (bowX - (x0 + mq)) * u), sy1 = Math.round(mTop + (y0 + S2.top - mTop) * u);
          const sx2 = Math.round(x0 + mq + (sternX - (x0 + mq)) * u), sy2 = Math.round(mTop + (y0 + S2.top - mTop) * u);
          if (sx1 >= 0 && sx1 < n && sy1 >= 0 && sy1 < emitY && (k & 1) === 0) d[sy1 * n + sx1] = addPk(d[sy1 * n + sx1], pal.acc[2], 0.8);
          if (sx2 >= 0 && sx2 < n && sy2 >= 0 && sy2 < emitY && (k & 1) === 0) d[sy2 * n + sx2] = addPk(d[sy2 * n + sx2], pal.holo[2], 0.65);
        }
        addGlowDot(g, x0 + mq, mTop, 2.5 * s, pal.acc[2], 0.65 * flicker);
        put(g, x0 + mq, mTop, pal.acc[3]);
        // Translucent scanline-sliced volumetric 3D hull & wireframe ribs
        for (let r = 0; r < S2.h; r++) for (let q = 0; q < S2.w; q++) {
          const srcQ = b.flip ? S2.w - 1 - q : q;
          const v = S2.c[r * S2.w + srcQ]; if (!v) continue;
          const xx = x0 + q, yy = y0 + r;
          if (xx < 0 || xx >= n || yy < 0 || yy >= emitY) continue;
          const edge = q === 0 || q === S2.w - 1 || r === 0 || r === S2.h - 1
            || !S2.c[r * S2.w + (b.flip ? S2.w - q : q - 1)]
            || !S2.c[r * S2.w + (b.flip ? S2.w - 2 - q : q + 1)]
            || !S2.c[(r - 1) * S2.w + srcQ]
            || !S2.c[(r + 1) * S2.w + srcQ];
          const hotScan = Math.abs(yy - scanY) <= 1 || glitch > 0.55;
          const onScan = (yy & 1) === 0;
          if (v === 7 || v === 11) {
            d[yy * n + xx] = pal.acc[3];
          } else if (edge || v === 4 || v === 8) {
            d[yy * n + xx] = hotScan ? hx('#ffffff') : (v === 4 ? pal.acc[2] : pal.holo[3]);
          } else if (modeK === 'Wireframe 3D') {
            if (q % 3 === 0 || onScan) d[yy * n + xx] = addPk(d[yy * n + xx], hotScan ? pal.holo[3] : (q % 3 === 0 ? pal.holo[2] : pal.holo[1]), 0.68 * flicker);
          } else {
            // Volumetric solid translucent scanline fill
            const fillC = hotScan ? pal.holo[3] : onScan ? pal.holo[2] : pal.holo[0];
            d[yy * n + xx] = addPk(d[yy * n + xx], fillC, (onScan ? 0.72 : 0.34) * flicker);
          }
        }
        // Floating glowing holographic base ring directly under hero vessel
        if (b === boats[boats.length - 1]) {
          for (let q = 1; q < S2.w - 1; q += 2) {
            const xx = x0 + q, yy = by + 2;
            if (xx >= 0 && xx < n && yy < emitY) d[yy * n + xx] = addPk(d[yy * n + xx], pal.acc[2], 0.75 * flicker);
          }
        }
      }
      // Travelling bright horizontal laser refresh scanline across the hologram beam
      if (scanY > n * 0.14 && scanY < emitY) {
        const margin = Math.round(n * 0.08);
        for (let x = margin; x < n - margin; x++) d[scanY * n + x] = addPk(d[scanY * n + x], pal.holo[2], 0.25 + glitch * 0.35);
      }
      // Interactive radial laser rings & floating holo-data voxels
      for (let i = rings.length - 1; i >= 0; i--) {
        const rp = rings[i]; rp.r += 8 * s * dt; rp.life -= dt;
        if (rp.life <= 0) { rings.splice(i, 1); continue; }
        for (let a = 0; a < 20; a++) {
          const ang = a / 20 * TAU, px = Math.round(rp.x + Math.cos(ang) * rp.r), py = Math.round(rp.y + Math.sin(ang) * rp.r * 0.36);
          if (px >= 1 && px < n - 1 && py >= holoWl && py < emitY) d[py * n + px] = addPk(d[py * n + px], (a & 1) ? pal.acc[3] : pal.holo[3], Math.min(1, rp.life));
        }
      }
      for (let i = voxels.length - 1; i >= 0; i--) {
        const vx = voxels[i]; vx.x += vx.vx * dt; vx.y += vx.vy * dt; vx.life -= dt;
        if (vx.life <= 0) { voxels.splice(i, 1); continue; }
        const px = Math.round(vx.x), py = Math.round(vx.y);
        if (px >= 0 && px < n && py >= 0 && py < emitY) d[py * n + px] = addPk(d[py * n + px], vx.acc ? pal.acc[3] : pal.holo[3], Math.min(1, vx.life));
      }
      // Drag tracking reticle & emitter focus beam
      if (dragAmt > 0.1) {
        const cx2 = Math.round(dragX), cy2 = Math.round(cl(dragY, 3, emitY - 2));
        line(g, n >> 1, emitY, cx2, cy2, pal.acc[1]);
        put(g, cx2, cy2, pal.acc[3]);
        put(g, cx2 - 2, cy2, pal.holo[3]); put(g, cx2 + 2, cy2, pal.holo[3]);
        put(g, cx2, cy2 - 2, pal.holo[3]); put(g, cx2, cy2 + 2, pal.holo[3]);
      }
    };
  }

  add({
    name: 'Harbour Boats', countTraits: ["Time","Harbour","Boats","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap a boat to rock it with splash rings and a steam puff, tap the sky to call a gull onto a mast, or drag across the water to push wake ripples through the fleet.',
    recipe: 'Small trawlers, rigged sailboats, tugboats, or regatta-flagged craft bobbing at their moorings beside a stone quay, lighthouse, or timber boathouse, with cottages reflected in the ripples and gulls perching on masts. Tap boats, water, or sky, or drag a wake across the harbour.',
    make(R, U, g) {
      const leg = legOf(g, 'Harbour Boats', ['Ghost Fleet', 'Earthrise Fleet', 'Holo-Fleet Deck']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeHarbourBoatsLeg(leg, U, g);

      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const rf = rareOf(g, 'Harbour Boats', 'Brass Ship Bell', 'Curious Seal');
      const E = extraOf(g, 'Harbour Boats');
      const timeK = g.home ? 'Noon' : wpick(R, [['Noon', 2.2], ['Morning', 2.2], ['Dusk', 2.2], ['Sunset', 2.0], ['Squall', 1.6]]), C = HB_TIME[timeK];
      const harbourK = g.home ? 'High Quay' : wpick(R, [['High Quay', 2.6], ['Low Tide', 2.2], ['Lighthouse', 2.0], ['Boathouse', 1.8]]);
      const fleetK = g.home ? 'Trawlers' : wpick(R, [['Trawlers', 2.8], ['Sailboats', 2.5], ['Tug & Skiff', 2.0], ['Regatta', 1.2]]);
      const boatsK = g.home ? 'Painted' : wpick(R, [['Painted', 2.8], ['Blues', 2.2], ['Reds', 2.0], ['Whites', 1.6]]);
      const quayK = g.home ? 'Clear' : wpick(E, [['Clear', 20], ['Lobster Pots', 22], ['Fish Crates', 20], ['Anchor & Chain', 20], ['Drying Nets', 18]]);
      const skyDetK = g.home ? 'Calm' : wpick(E, [['Calm', 22], ['Chimney Smoke', 22], ['Harbour Clock', 20], ['Flying Kite', 18], ['Channel Buoy', 18]]);
      T(g, 'Time', timeK); T(g, 'Harbour', harbourK); T(g, 'Fleet', fleetK); T(g, 'Boats', boatsK);
      T(g, 'Quay Gear', quayK); T(g, 'Harbour Life', skyDetK); T(g, 'Rare Find', rf.label);
      const quaySide = E.bool() ? 1 : -1;
      const rfSealX = rf.tier === 2 ? Math.round(n * rf.R.range(0.22, 0.78)) : Math.round(n * 0.5);
      const rfSealPh = rf.tier === 2 ? rf.R.range(0, TAU) : 0;

      const key = C.key, amb = C.amb, dusk = timeK === 'Dusk' || timeK === 'Sunset' || timeK === 'Squall';
      const darkSky = timeK === 'Dusk' || timeK === 'Squall';
      const ink = mix(hx('#14182e'), amb, 0.3);
      const quayTop = Math.round(n * 0.36), wl = Math.round(n * (harbourK === 'Low Tide' ? 0.6 : 0.51));
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, quayTop, C.sky);
      if (C.sun) { const sx = timeK === 'Sunset' ? n * 0.78 : n * 0.2; K.glow(g0, sx, 4 * s, 12 * s, C.sun[0], 4, 0.5); K.ell(g0, sx, 4 * s, 2.8 * s, 2.8 * s, C.sun[1]); }
      if (timeK === 'Dusk') for (let k = 0; k < 6 * s; k++) put(g0, R.int(0, n - 1), R.int(0, Math.round(quayTop * 0.5)), mix(hx('#e8e8f4'), C.sky[0], R.range(0.2, 0.6)));

      // Cottages along the quay — softened slightly toward sky/ambient haze so hero boats pop cleanly in greyscale
      const L = K.layer(n), lamps = [], windows = [];
      const roofs = ramp(['#3a3a52', '#4a4a64', '#8a4a3a', '#5a4a4a']);
      const lhSide = harbourK === 'Lighthouse' ? (R.bool() ? 1 : -1) : 0;
      let lhX = -1, lhY = -1;
      let hxp = -R.int(0, 3);
      while (hxp < n) {
        const hw = Math.round(R.range(7, 10.5) * s), hh = Math.round(R.range(5, 7.2) * s), rh = Math.round(hw * R.range(0.3, 0.42));
        if (lhSide < 0 && hxp < Math.round(n * 0.22)) { hxp += Math.round(8 * s); continue; }
        if (lhSide > 0 && hxp > Math.round(n * 0.72)) break;
        const baseWall = mix(hx(R.pick(HOUSE_COLS)), C.sky[C.sky.length - 1], timeK === 'Noon' ? 0.22 : 0.12);
        const wc = lit5(baseWall, key, amb), rc = lit5(R.pick(roofs), key, amb);
        const y0 = quayTop - hh;
        for (let y = y0; y < quayTop; y++) for (let x = hxp; x < hxp + hw; x++) if (x >= 0 && x < n) L.d[y * n + x] = darkSky ? (x === hxp + hw - 1 ? mix(wc[0], amb, 0.3) : wc[0]) : x === hxp ? wc[2] : x === hxp + hw - 1 ? wc[1] : mix(wc[2], wc[1], 0.3);
        for (let r = 0; r < rh; r++) { const half = (r + 1) / rh * (hw / 2 + 1); for (let x = Math.round(hxp + hw / 2 - half); x < Math.round(hxp + hw / 2 + half); x++) if (x >= 0 && x < n) L.d[(y0 - rh + r) * n + x] = darkSky ? (r === 0 ? rc[2] : rc[0]) : r === 0 ? rc[3] : x < hxp + hw / 2 ? rc[2] : rc[1]; }
        if (R.bool(0.7)) { const chx = hxp + (R.bool() ? 1 : hw - 3); rect(L, chx, y0 - rh - 1, 2, Math.round(rh * 0.7) + 1, wc[1]); rect(L, chx, y0 - rh - 1, 2, 1, rc[0]); }
        const ww = Math.max(2, Math.round(1.6 * s));
        for (const [fx, fy] of [[0.22, 0.2], [0.62, 0.2], [0.22, 0.58]]) { const wx = Math.round(hxp + hw * fx), wy = Math.round(y0 + hh * fy); if (wy + ww < quayTop) windows.push([wx, wy, ww, K.hash(wx, wy, seed) < 0.45]); }
        rect(L, Math.round(hxp + hw * 0.62), quayTop - Math.round(4 * s), Math.max(2, Math.round(2 * s)), Math.round(4 * s), mix(rc[1], amb, 0.2));
        hxp += hw + (R.bool(0.25) ? Math.round(2 * s) : 0);
      }
      if (harbourK === 'Lighthouse') {
        lhX = Math.round(lhSide > 0 ? n * 0.84 : n * 0.14);
        const lhH = Math.round(14 * s), lhW = Math.round(4.5 * s);
        lhY = quayTop - lhH + 1;
        const lhR = lit5(hx('#d44234'), key, amb), lhW2 = lit5(hx('#ece6d8'), key, amb);
        for (let r = 0; r < lhH; r++) {
          const hw = Math.max(2, Math.round(lhW * (0.65 + 0.35 * r / lhH)));
          const band = (Math.floor(r / Math.max(2, Math.round(3 * s))) & 1) ? lhR : lhW2;
          for (let q = 0; q < hw; q++) L.d[(quayTop - lhH + r) * n + (lhX - (hw >> 1) + q)] = q === 0 ? band[3] : q === hw - 1 ? band[1] : band[2];
        }
        rect(L, lhX - 2, lhY - 2, 5, 2, C.lamp ? C.lamp[3] : hx('#ffe8a0'));
        rect(L, lhX - 2, lhY - 3, 5, 1, lhR[1]);
      }
      for (const [wx, wy, ww, on] of windows) rect(L, wx, wy, ww, ww, dusk && on && C.lamp ? C.lamp[2] : mix(hx('#2a3448'), amb, 0.3));
      K.commit(g0, L, ink);
      for (const [wx, wy, ww, on] of windows) if (dusk && on && C.lamp) { rect(g0, wx, wy, ww, ww, C.lamp[0]); put(g0, wx, wy, C.lamp[1]); }

      // Stone harbour wall
      const stone = lit5(mix(hx('#8a8478'), amb, 0.12), key, amb);
      for (let y = quayTop; y < wl; y++) {
        const v = y - quayTop, ch = Math.round(3 * s), row = Math.floor((v - 1) / ch), bw = Math.round(6 * s), off = (row & 1) * Math.round(3 * s);
        for (let x = 0; x < n; x++) {
          const u = (x + off) % bw, joint = v > 0 && ((v - 1) % ch === ch - 1 || u === 0);
          let c = v === 0 ? stone[3] : v === 1 ? stone[1] : joint ? stone[0] : K.hash((x + off) / bw | 0, row, seed) < 0.3 ? stone[1] : stone[2];
          if (darkSky) c = mix(c, amb, 0.35);
          const fromW = wl - y;
          if (harbourK === 'Low Tide' && fromW <= Math.round(3 * s)) c = fromW <= Math.round(1.5 * s) ? mix(hx('#2e3a1e'), amb, 0.3) : mix(c, hx('#4a5a2a'), 0.55);
          else if (fromW <= Math.round(5 * s) && harbourK === 'Low Tide') c = mix(c, amb, 0.3);
          bg[y * n + x] = c;
        }
      }
      // Boathouse timber shed on pilings if harbourK === 'Boathouse'
      if (harbourK === 'Boathouse') {
        const bhSide = R.bool() ? 1 : -1, bw2 = Math.round(10 * s), bh2 = Math.round(7 * s);
        const bx0 = bhSide > 0 ? n - bw2 - 1 : 1, by0 = wl - bh2 + 1;
        const timber = lit5(hx('#7c5438'), key, amb);
        const BL2 = K.layer(n);
        rect(BL2, bx0, by0, bw2, bh2, timber[2]); rect(BL2, bx0, by0, 1, bh2, timber[3]);
        for (let r = 0; r < Math.round(3.5 * s); r++) { const half = (r + 1) / Math.round(3.5 * s) * (bw2 / 2 + 1); rect(BL2, Math.round(bx0 + bw2 / 2 - half), by0 - Math.round(3.5 * s) + r, Math.round(half * 2), 1, timber[1]); }
        rect(BL2, bx0 + 2, by0 + 2, Math.max(3, bw2 - 4), bh2 - 2, mix(timber[0], amb, 0.4));
        K.commit(g0, BL2, ink);
      }

      const stepsL = g.home ? true : R.bool();
      const sx0 = stepsL ? Math.round(n * 0.06) : Math.round(n * 0.94);
      if (harbourK !== 'Boathouse') {
        for (let y = quayTop + 1; y < wl; y++) { const k = y - quayTop, x = sx0 + (stepsL ? k : -k); rect(g0, Math.min(x, x + (stepsL ? -2 : 2)), y, 3, 1, k % 2 ? stone[3] : stone[1]); }
      }
      const lx = stepsL ? Math.round(n * 0.86) : Math.round(n * 0.14);
      for (let y = quayTop; y < wl; y++) { put(g0, lx, y, ink); put(g0, lx + 2, y, ink); if ((y - quayTop) % 2 === 1) put(g0, lx + 1, y, ink); }
      for (const fx of [0.3, 0.62]) { const bxx = Math.round(n * fx + R.range(-2, 2) * s); rect(g0, bxx - 1, quayTop - 2, 3, 2, ink); put(g0, bxx, quayTop - 2, mix(stone[3], ink, 0.5)); }
      if (dusk && C.lamp) {
        for (const fx of stepsL ? [0.22, 0.76] : [0.24, 0.8]) {
          const px = Math.round(n * fx), lh = Math.round(7 * s);
          rect(g0, px, quayTop - lh, 1, lh, ink); rect(g0, px - 1, quayTop - lh - 2, 3, 2, C.lamp[3]); rect(g0, px - 1, quayTop - lh - 3, 3, 1, ink);
          lamps.push([px, quayTop - lh - 1]);
        }
        for (const [px, py] of lamps) K.glow(g0, px + 0.5, py, 6 * s, C.lamp[1], 3, 0.4);
        for (const [px, py] of lamps) rect(g0, px - 1, py - 1, 3, 2, C.lamp[3]);
      }

      const wtr = C.water, mist = timeK === 'Morning';
      const rsrc = new Uint32Array(n * n);
      for (let y = 0; y < wl; y++) for (let x = 0; x < n; x++) { const i = y * n + x; let c = bg[i]; if (c === ink || (y >= quayTop && y < wl)) c = y >= quayTop && y < wl ? mix(stone[2], amb, darkSky ? 0.35 : 0) : y > 0 ? rsrc[i - n] || C.sky[0] : C.sky[0]; rsrc[i] = c; }
      const refl = new Uint32Array(n * n);
      for (let y = wl; y < n; y++) for (let x = 0; x < n; x++) { const sy = Math.round(wl - 1 - (y - wl) * 1.1); refl[y * n + x] = mix(sy >= 0 ? rsrc[sy * n + x] : C.sky[0], wtr, (darkSky ? 0.5 : 0.44) + (y - wl) / (n - wl) * 0.35); }

      const hullsOf = { Painted: HULLS, Blues: ['#2e64b0', '#1e3a6a', '#2a8a9a', '#f2eee4'], Reds: ['#c8382e', '#8a2a2a', '#e86a3a', '#f2eee4'], Whites: ['#f2eee4', '#e8e4d8', '#c8d8e4'] }[boatsK];
      const bandOf = c => (c === '#f2eee4' || c === '#e8e4d8' || c === '#c8d8e4' || c === '#f2c030' ? R.pick(['#2e64b0', '#c8382e', '#2e8a5e']) : '#f2eee4');
      const boats = [], nb = n >= 50 && R.bool(0.32) ? 3 : 2;
      const spots = g.home ? [[0.36, 0.88, 21, 0], [0.74, 0.0, 13, 1]] : (nb === 3 ? [[R.range(0.3, 0.42), 0.9, 19, 0], [R.range(0.68, 0.78), 0.3, 13, 1], [R.range(0.18, 0.3), 0.05, 11, 2]] : [[R.range(0.3, 0.7), 0.9, R.range(19, 22), 0], [0, 0.1, R.range(12, 14), 1]]);
      const flip0 = g.home ? false : R.bool();
      for (const [fx0, fy, ww, k] of spots) {
        const W = Math.round(ww * s), hc = g.home ? ['#c8382e', '#2e64b0', '#2e8a5e'][k] : R.pick(hullsOf);
        const cabin = fleetK === 'Sailboats' ? false : fleetK === 'Tug & Skiff' ? k === 0 : (g.home ? k !== 2 : k === 0 || R.bool(0.6));
        let fx = fx0;
        if (!fx) fx = boats[0].x / n > 0.5 ? R.range(0.18, 0.3) : R.range(0.7, 0.82);
        const spr = fishBoat(W, s, cabin, fleetK), flip = k === 0 ? flip0 : (k === 1 ? !flip0 : R.bool());
        const y = Math.round(wl + 4 * s + fy * (n * 0.84 - wl - 4 * s));
        const hT = lit5(hx(hc), key, amb), bT = lit5(hx(g.home && k === 0 ? '#f2eee4' : bandOf(hc)), key, amb);
        boats.push({ x: Math.round(n * fx), y, W, spr, flip, hT, bT, ph: R.range(0, TAU), sw: R.range(0, TAU), k, kick: 0, flag: lit5(hx(R.pick(['#e0483a', '#f4c430', '#3a78d0', '#2e9a6a'])), key, amb), sailC: lit5(hx(R.pick(['#faf6ec', '#f6e4c4', '#e8d4b8'])), key, amb), ropes: [] });
      }
      boats.sort((a, b) => a.y - b.y);
      const cab = lit5(hx('#f4f0e4'), key, amb), cabRoof = lit5(hx('#3a4048'), key, amb), boot = lit5(hx('#2a2430'), key, amb), mastC = lit5(hx('#e8dcc4'), key, amb);
      for (const b of boats) {
        const bowX = b.flip ? b.x - b.W / 2 + 1 : b.x + b.W / 2 - 1, sternX = b.flip ? b.x + b.W / 2 - 1 : b.x - b.W / 2 + 1;
        const deckY = b.y - b.spr.Hh, nearWall = b.y - wl < 9 * s;
        if (nearWall) b.ropes.push({ ax: bowX - b.x, ay: deckY - b.y + 1, bx: cl(bowX + (b.flip ? -3 : 3) * s, 1, n - 2), by: wl - Math.round(1.5 * s), ring: 1 });
        else b.ropes.push({ ax: bowX - b.x, ay: deckY - b.y + 1, bx: cl(bowX + (b.flip ? -5 : 5) * s, 2, n - 3), by: b.y + Math.round(2 * s), buoy: 1 });
        if (b.k === 0) b.ropes.push({ ax: sternX - b.x, ay: deckY - b.y + 1, bx: cl(sternX + (b.flip ? 5 : -5) * s, 2, n - 3), by: b.y + Math.round(3 * s), buoy: 1 });
        for (const r of b.ropes) r.L = Math.hypot(b.x + r.ax - r.bx, b.y + r.ay - r.by) * 1.03 + 1;
      }
      for (const b of boats) for (const r of b.ropes) if (r.ring) { put(g0, Math.round(r.bx), Math.round(r.by), ink); put(g0, Math.round(r.bx), Math.round(r.by) + 1, mix(stone[3], ink, 0.4)); }

      const gc = gullCols(key, amb);
      const masts = boats.map((b, i) => ({ b, i, st: 0, t0: 0, next: K.hash(i, 9, seed) * 8 + 1, from: [0, 0], fl: false }));
      if (g.home || R.bool(0.7)) { const m = masts.find(q => q.b.k === 0) || masts[0]; m.st = 2; m.t0 = -6; m.dur = 30; }
      const flyers = Array.from({ length: R.int(1, 2) }, () => ({ x: R.range(0, n), y: R.range(0.05, 0.2) * n, sp: R.range(1.6, 2.6) * s * R.sign(), ph: R.range(0, 1) }));
      const regCols = FLAGS.map(hx);

      // Interactive state (deterministic, zero R calls)
      const ripples = [], puffs = [];
      let swell = 0, wakeX = -1, wakeY = -1, tapId = 0;

      const tiltAt = (b, q, tk) => (q < b.spr.w * 0.3 ? -tk : q >= b.spr.w * 0.7 ? tk : 0);
      const pose = (b, t) => {
        const amp = (C.rain ? 1.35 : 1) + b.kick * 1.8 + swell * 0.7;
        return {
          x: b.x + Math.round(Math.sin(t * 0.35 + b.sw) * 0.9 * s),
          y: b.y + Math.round(Math.sin(t * (1.3 + b.kick * 2) + b.ph) * 0.75 * amp),
          tk: Math.sin(t * (0.9 + b.kick * 2.5) + b.ph) > 0.5 ? 1 : Math.sin(t * (0.9 + b.kick * 2.5) + b.ph) < -0.5 ? -1 : 0,
        };
      };
      const mastTop = (b, p) => { const q = b.flip ? b.spr.w - 1 - b.spr.mx : b.spr.mx, x0 = p.x - (b.spr.w >> 1); return [x0 + q, p.y - b.spr.h + 1 + (b.spr.top - b.spr.mh) - 1 + tiltAt(b, q, p.tk)]; };
      const BL = K.layer(n);

      const drawBoat = (b, p, t) => {
        const S2 = b.spr, x0 = p.x - (S2.w >> 1), y0 = p.y - S2.h + 1;
        const col = v => v === 1 ? b.hT[2] : v === 2 ? b.hT[3] : v === 3 ? b.hT[1] : v === 4 ? b.bT[3] : v === 5 ? boot[2] : v === 6 ? cab[3] : v === 7 ? (dusk && C.lamp ? C.lamp[2] : mix(hx('#2a3448'), amb, 0.2)) : v === 8 ? cabRoof[2] : v === 11 ? (dusk && C.lamp ? C.lamp[3] : mix(hx('#8ab0d0'), key, 0.3)) : 0;
        for (let r = 0; r < S2.h; r++) for (let q = 0; q < S2.w; q++) {
          const v = S2.c[r * S2.w + (b.flip ? S2.w - 1 - q : q)]; if (!v) continue;
          const depth = S2.h - 1 - r, yy = p.y + 1 + depth - tiltAt(b, q, p.tk); if (depth > S2.Hh + S2.ch + 6 * s) continue;
          const xx = x0 + q + (((yy * 3 + ((t * 5) | 0)) % 7 === 0) ? 1 : ((yy + ((t * 4) | 0)) % 9 === 0) ? -1 : 0);
          if (xx < 0 || xx >= n || yy >= n || yy <= wl) continue;
          const i = yy * n + xx; d[i] = mix(d[i], shade(col(v) || ink, 0.75), Math.max(0, 0.7 - depth / (S2.Hh * 3 + 2)));
        }
        const mq = b.flip ? S2.w - 1 - S2.mx : S2.mx, mTop = y0 + S2.top - S2.mh, mTilt = tiltAt(b, mq, p.tk);
        for (let y = mTop; y < y0 + S2.top; y++) put(g, x0 + mq, y + mTilt, y === mTop ? mastC[4] : mastC[3]);
        if (fleetK !== 'Sailboats') rect(g, x0 + mq - Math.round(2 * s), mTop + Math.round(3 * s) + mTilt, Math.round(4 * s) + 1, 1, mastC[1]);
        // Rigged triangular canvas sails for Sailboats
        if (fleetK === 'Sailboats') {
          const dir = b.flip ? -1 : 1, sh = Math.round(S2.mh * 0.78);
          for (let r = 1; r < sh; r++) {
            const span = Math.max(1, Math.round(r / sh * S2.w * 0.36));
            const belly = Math.round(Math.sin(t * 2 + b.ph + r * 0.25) * 0.45);
            for (let q = 1; q <= span; q++) put(g, x0 + mq - dir * q + belly, mTop + r + mTilt, q === 1 ? b.sailC[4] : q === span ? b.sailC[1] : b.sailC[3]);
          }
        }
        // Festive regatta signal pennants strung bow-to-masthead-to-stern
        if (fleetK === 'Regatta') {
          const bow = b.flip ? x0 + 1 : x0 + S2.w - 2, stern = b.flip ? x0 + S2.w - 2 : x0 + 1;
          for (const [ex, ey] of [[bow, y0 + S2.top - 1], [stern, y0 + S2.top - 1]]) {
            for (let k = 1; k < 6; k++) {
              const u = k / 6, px = Math.round(x0 + mq + (ex - (x0 + mq)) * u), py = Math.round(mTop + mTilt + (ey - (mTop + mTilt)) * u);
              put(g, px, py, ink); put(g, px, py + 1, regCols[(k + b.k * 2) % regCols.length]);
            }
          }
        }
        for (let q = 1; q <= Math.round(3 * s); q++) put(g, x0 + mq + (b.flip ? -q : q), mTop + 1 + mTilt + Math.round(Math.sin(t * 5 + q) * 0.5 * q / 3), q === 1 ? b.flag[3] : b.flag[2]);
        for (let r = 0; r < S2.h; r++) for (let q = 0; q < S2.w; q++) {
          const v = S2.c[r * S2.w + (b.flip ? S2.w - 1 - q : q)]; if (!v) continue;
          const xx = x0 + q, yy = y0 + r + tiltAt(b, q, p.tk);
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) BL.d[yy * n + xx] = col(v);
        }
        commitBox(g, BL, ink, x0 - 1, y0 - 2, x0 + S2.w + 1, y0 + S2.h + 2);
        if (dusk && C.lamp) { K.glow(g, x0 + mq + 0.5, mTop + mTilt, 3 * s, C.lamp[1], 2, 0.5); put(g, x0 + mq, mTop + mTilt, C.lamp[3]); }
      };
      const rope = (x0, y0, x1, y1, L2) => {
        const D = Math.hypot(x1 - x0, y1 - y0), sag = D < L2 ? Math.sqrt(L2 * L2 - D * D) * 0.55 : 0, m = Math.max(2, Math.ceil(D * 1.2));
        for (let k = 0; k <= m; k++) { const u = k / m, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)); put(g, x, y, sag > 0.6 ? mix(hx('#c8b48a'), amb, 0.35) : mix(hx('#e2d2a8'), key, 0.2)); }
      };

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapId++;
          let hitBoat = null, bd = 1e9;
          for (const b of boats) { const dd = Math.hypot(b.x - tx, b.y - 2 * s - ty); if (dd < bd) { bd = dd; hitBoat = b; } }
          if (hitBoat && bd < hitBoat.W * 0.6 && ty >= wl - 3 * s) {
            hitBoat.kick = 1.2;
            ripples.push({ x: hitBoat.x, y: hitBoat.y + 1, r: hitBoat.W * 0.25, life: 1.8 });
            for (let k = 0; k < 4; k++) puffs.push({ x: hitBoat.x + (K.hash(tapId, k, seed) - 0.5) * 3, y: hitBoat.y - hitBoat.spr.Hh - 3 * s, vx: (K.hash(k, tapId, seed) - 0.5) * 2 * s, vy: -(2.5 + k * 0.7) * s, life: 1.6 });
          } else if (ty >= wl) {
            ripples.push({ x: tx, y: ty, r: 1, life: 1.6 });
            for (const b of boats) if (Math.abs(b.x - tx) < 16 * s) b.kick = Math.max(b.kick, 0.75);
          } else {
            let best = null, md = 1e9;
            for (const m of masts) { if (m.st) continue; const p = pose(m.b, t), [mx, my] = mastTop(m.b, p), dd = Math.hypot(mx - tx, my - ty); if (dd < md) { md = dd; best = m; } }
            if (best) { best.st = 1; best.t0 = t; best.from = [tp.x < 0.5 ? n + 6 : -6, Math.round(n * 0.05)]; best.dur = 6 + K.hash(best.i, (t * 10) | 0, seed) * 6; }
            else { const m0 = masts.find(m => m.st === 2); if (m0) { m0.st = 3; m0.t0 = t; m0.to = [tp.x < 0.5 ? n + 8 : -8, -4]; } }
          }
        }
        if (g.input.down && g.input.inside) {
          wakeX = g.input.x * n; wakeY = g.input.y * n;
          swell = cl(swell + dt * 3, 0, 1.2);
          if (wakeY >= wl && ((t * 12) | 0) % 2 === 0) ripples.push({ x: wakeX, y: wakeY, r: 0.8, life: 1.2 });
          for (const b of boats) if (Math.abs(b.x - wakeX) < 12 * s) b.kick = Math.max(b.kick, 0.65);
        } else swell = Math.max(0, swell - dt * 1.4);

        for (const m of masts) {
          if (m.st === 0 && t >= m.next) { m.st = 1; m.t0 = t; const left = K.hash(m.i, (t | 0), seed) < 0.5; m.from = [left ? -6 : n + 6, Math.round(n * (0.02 + K.hash(m.i, 3 + (t | 0), seed) * 0.15))]; m.dur = 5 + K.hash(m.i, 5 + (t | 0), seed) * 8; }
          else if (m.st === 1 && t - m.t0 > 2.4) { m.st = 2; m.t0 = t; }
          else if (m.st === 2 && t - m.t0 > m.dur) { m.st = 3; m.t0 = t; m.to = [K.hash(m.i, 7 + (t | 0), seed) < 0.5 ? -8 : n + 8, -4]; }
          else if (m.st === 3 && t - m.t0 > 2.2) { m.st = 0; m.next = t + 3 + K.hash(m.i, 11 + (t | 0), seed) * 9; }
        }
        // Ambient tugboat smokestack puff
        if (fleetK === 'Tug & Skiff' && ((t * 4) | 0) !== (((t - dt) * 4) | 0)) {
          const tug = boats.find(b => b.k === 0);
          if (tug) puffs.push({ x: tug.x - (tug.flip ? -2 : 2) * s, y: tug.y - tug.spr.Hh - 4 * s, vx: 1.2 * s, vy: -2.2 * s, life: 1.5 });
        }

        for (let y = 0; y < wl; y++) d.set(bg.subarray(y * n, y * n + n), y * n);
        // Sweeping lighthouse beam
        if (lhX >= 0) {
          const ang = Math.sin(t * 1.1) * 0.65 + (lhX > n / 2 ? Math.PI : 0);
          const len = (dusk ? 18 : 11) * s, bCol = C.lamp ? C.lamp[2] : hx('#fff4c8');
          for (let r = 2; r < len; r++) {
            const bx = Math.round(lhX + Math.cos(ang) * r), by = Math.round(lhY - 1 + Math.sin(ang) * r * 0.45);
            if (bx >= 0 && bx < n && by >= 0 && by < wl) d[by * n + bx] = addPk(d[by * n + bx], bCol, (1 - r / len) * (dusk ? 0.55 : 0.25));
          }
        }
        for (let y = wl; y < n; y++) {
          const v = (y - wl) / (n - wl), sh = Math.sin(y * 0.7 - t * (1.1 + swell)) > 0.2 ? Math.round(Math.sin(y * 1.9 + t * 2.1) * (0.6 + v * (1.4 + swell) * s)) : 0;
          for (let x = 0; x < n; x++) {
            const sx = cl(x + sh, 0, n - 1);
            let c = refl[y * n + sx];
            if (y === wl) c = mix(c, key, darkSky ? 0.1 : 0.35);
            if (K.hash((x + ((t * (1 + (y & 1))) | 0)) >> 2, y, seed) < 0.07 * (1 + v)) c = mix(c, key, darkSky ? 0.12 : 0.3);
            if (mist && y < wl + 4 * s && K.hash(x >> 2, y, ((t * 0.5) | 0) + seed) < 0.6 - (y - wl) / (4 * s) * 0.5) c = mix(c, C.mist, 0.35);
            d[y * n + x] = c;
          }
        }
        if (dusk && C.lamp) for (const [px, py] of lamps) {
          const y0 = 2 * wl - 1 - py;
          for (let y = Math.max(wl + 1, y0 - 4 * s); y < n; y++) if (K.hash(y, ((t * 3) | 0), seed + px) < 0.6) {
            const w = 1 + (K.hash(y, 2, px) < 0.4 ? 1 : 0), x0 = px + Math.round(Math.sin(y * 1.3 + t * 2) * 0.8);
            for (let x = x0 - (w >> 1); x <= x0 + (w >> 1); x++) if (x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], C.lamp[1], 0.75 - (y - wl) / n * 0.5);
          }
        }
        // Water ripple rings from taps & drag wake
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]; rp.r += 5.5 * s * dt; rp.life -= dt;
          if (rp.life <= 0) { ripples.splice(i, 1); continue; }
          const rc = mix(key, hx('#ffffff'), 0.45);
          for (let a = 0; a < 16; a++) {
            const ang = a / 16 * TAU, px = Math.round(rp.x + Math.cos(ang) * rp.r), py = Math.round(rp.y + Math.sin(ang) * rp.r * 0.38);
            if (px >= 0 && px < n && py >= wl && py < n) d[py * n + px] = mix(d[py * n + px], rc, Math.min(0.85, rp.life));
          }
        }
        for (const f of flyers) { const span = n + 16, xx = ((f.x + t * f.sp) % span + span) % span - 8; gullFly(g, xx, f.y + Math.sin(t + f.ph * 6) * s, flapFrame(t, f.ph), gc); }

        for (const b of boats) {
          b.kick = Math.max(0, b.kick - dt * 1.2);
          const p = pose(b, t);
          for (const r of b.ropes) if (r.buoy) { const bxx = Math.round(r.bx), byy = Math.round(r.by + Math.sin(t * 1.3 + 1) * 0.5); rect(g, bxx - 1, byy - 1, 3, 2, hx('#e8642e')); put(g, bxx - 1, byy - 1, hx('#ffa060')); rect(g, bxx - 1, byy + 1, 3, 1, mix(hx('#e8642e'), C.water, 0.6)); }
          drawBoat(b, p, t);
          for (const r of b.ropes) rope(p.x + r.ax, p.y + r.ay, r.bx, r.by, r.L);
          const m = masts.find(q => q.b === b);
          if (m && m.st) {
            const [mx, my] = mastTop(b, p);
            if (m.st === 2) gullSit(g, mx, my, (mx < n / 2) === b.flip, Math.sin((t - m.t0) * 2.1 + m.i) > 0.8, gc);
            else {
              const a = cl((t - m.t0) / (m.st === 1 ? 2.4 : 2.2), 0, 1), A = m.st === 1 ? m.from : [mx, my - 1], B2 = m.st === 1 ? [mx, my - 1] : m.to, e = m.st === 1 ? 1 - (1 - a) * (1 - a) : a * a;
              const xx = A[0] + (B2[0] - A[0]) * e, yy = A[1] + (B2[1] - A[1]) * e - Math.sin(a * Math.PI) * 4 * s;
              gullFly(g, xx, yy, m.st === 1 && a > 0.75 ? 0 : flapFrame(t, m.i * 0.3), gc);
            }
          }
        }
        // Smoke / steam puffs
        for (let i = puffs.length - 1; i >= 0; i--) {
          const pf = puffs[i]; pf.x += pf.vx * dt; pf.y += pf.vy * dt; pf.life -= dt;
          if (pf.life <= 0) { puffs.splice(i, 1); continue; }
          put(g, Math.round(pf.x), Math.round(pf.y), mix(hx('#f4f2ec'), C.sky[1], 1 - cl(pf.life, 0, 1)));
        }
        // Extra shown-only Quay Gear on the stone harbour edge
        if (quayK !== 'Clear') {
          const qx = quaySide > 0 ? Math.round(n * 0.46) : Math.round(n * 0.56), qy = quayTop;
          if (quayK === 'Lobster Pots') {
            rect(g, qx - 2, qy - 3, 5, 3, hx('#8a5e32')); rect(g, qx - 1, qy - 3, 3, 1, hx('#c89a5a'));
            put(g, qx - 1, qy - 2, ink); put(g, qx + 1, qy - 2, ink);
            put(g, qx + 3, qy - 1, hx('#e0483a')); put(g, qx + 4, qy - 1, hx('#f4f0e4')); // buoy float
          } else if (quayK === 'Fish Crates') {
            rect(g, qx - 3, qy - 3, 5, 3, hx('#9a6c3c')); rect(g, qx - 3, qy - 3, 5, 1, hx('#c89a64'));
            rect(g, qx + 1, qy - 2, 4, 2, hx('#4c76a4')); put(g, qx + 2, qy - 3, hx('#dce8f4')); put(g, qx + 3, qy - 3, hx('#b8cde0'));
          } else if (quayK === 'Anchor & Chain') {
            rect(g, qx, qy - 4, 1, 4, hx('#2a2e3c')); rect(g, qx - 2, qy - 3, 5, 1, hx('#4c5268'));
            put(g, qx - 2, qy - 1, hx('#3a4052')); put(g, qx + 2, qy - 1, hx('#3a4052')); put(g, qx, qy - 5, hx('#707890'));
          } else if (quayK === 'Drying Nets') {
            for (let dy = 0; dy < 5; dy++) for (let dx = -3; dx <= 3; dx++) {
              if (((dx + dy) & 1) === 0 && qy + dy < wl) put(g, qx + dx, qy + dy, hx('#6c8478'));
            }
            rect(g, qx - 3, qy, 7, 1, hx('#c8823c'));
          }
        }
        // Extra shown-only Harbour Life
        if (skyDetK === 'Chimney Smoke') {
          const sx = Math.round(n * 0.34), sy = Math.max(4, quayTop - Math.round(9 * s));
          for (let q = 0; q < 4; q++) {
            const u = frac(t * 0.35 + q * 0.25);
            const px = Math.round(sx + u * 6 * s + Math.sin(u * 6) * 0.8), py = Math.round(sy - u * 6 * s);
            if (py >= 1 && px < n - 1) d[py * n + px] = mix(d[py * n + px], hx('#e8e4dc'), (1 - u) * 0.65);
          }
        } else if (skyDetK === 'Harbour Clock') {
          const cx = Math.round(n * 0.5), cy = Math.max(4, quayTop - Math.round(6 * s));
          rect(g, cx - 2, cy - 2, 5, 5, ink); rect(g, cx - 1, cy - 1, 3, 3, hx('#f4eedc'));
          put(g, cx, cy, ink); put(g, cx + ((((t * 0.8) | 0) & 1) ? 1 : 0), cy - 1, ink);
        } else if (skyDetK === 'Flying Kite') {
          const kx = Math.round(n * 0.52 + Math.sin(t * 1.4) * 3.5 * s), ky = Math.round(Math.max(3, quayTop * 0.38) + Math.cos(t * 2.1) * 1.4);
          put(g, kx, ky - 1, hx('#ee4e44')); put(g, kx - 1, ky, hx('#f8cc3a')); put(g, kx + 1, ky, hx('#3c84d8')); put(g, kx, ky + 1, hx('#ee4e44'));
          put(g, kx - 1, ky + 2, hx('#f8cc3a')); put(g, kx - 2, ky + 3 + (((t * 4) | 0) & 1), hx('#ffffff'));
        } else if (skyDetK === 'Channel Buoy') {
          const bx = Math.round(n * (quaySide > 0 ? 0.90 : 0.10)), by = Math.round(wl + 3 * s + Math.sin(t * 2.2) * 0.6);
          rect(g, bx - 1, by, 3, 2, hx('#d83e32')); put(g, bx, by - 1, hx('#f4ece0'));
          if (((t * 2.2) | 0) & 1) put(g, bx, by - 2, hx('#ffdf68'));
        }
        // Rare Find Tier 1: Brass Ship Bell mounted on a timber gallows post at the quay edge!
        if (rf.tier === 1) {
          const bx = stepsL ? Math.round(n * 0.72) : Math.round(n * 0.28), by = quayTop;
          const b0 = hx('#9a6412'), b1 = hx('#e4ac2c'), b2 = hx('#fff08c');
          const sw = Math.sin(t * 3.2) > 0.4 ? 1 : Math.sin(t * 3.2) < -0.4 ? -1 : 0;
          rect(g, bx - 2, by - 6, 1, 6, hx('#4a301c')); rect(g, bx - 2, by - 6, 4, 1, hx('#6c482a'));
          put(g, bx + 1, by - 5, ink);
          put(g, bx + 1 + sw, by - 4, b2); rect(g, bx + sw, by - 3, 3, 2, b1); put(g, bx + 2 + sw, by - 2, b0);
          put(g, bx + 1 + sw, by - 1, b2); // clapper
          if (((t * 4) | 0) % 3 === 0) put(g, bx + 3, by - 4, hx('#ffffff'));
        }
        // Rare Find Tier 2: Secret Curious Seal popping up out of the harbour water!
        if (rf.tier === 2) {
          const pop = Math.sin(t * 1.1 + rfSealPh);
          const sx = cl(rfSealX, 5, n - 6), sy = Math.min(n - 3, Math.round(wl + (n - wl) * 0.68));
          const s0 = hx('#3a3e4c'), s1 = hx('#686e80'), s2 = hx('#a2a8b8');
          const blink = ((t * 0.7 + rfSealPh) % 4) > 3.7;
          // Gentle water ring around the seal
          for (let dx = -3; dx <= 3; dx += 2) if (sx + dx >= 0 && sx + dx < n) d[(sy + 1) * n + sx + dx] = mix(d[(sy + 1) * n + sx + dx], key, 0.55);
          if (pop > -0.35) {
            const up = pop > 0.25 ? 1 : 0;
            rect(g, sx - 2, sy - 1 - up, 5, 2 + up, s1);
            rect(g, sx - 1, sy - 2 - up, 3, 2, s2);
            // Dark shiny nose & blinking eyes + whiskers!
            put(g, sx - 1, sy - 2 - up, blink ? s1 : ink);
            put(g, sx + 1, sy - 2 - up, blink ? s1 : ink);
            put(g, sx, sy - 1 - up, ink);
            put(g, sx - 3, sy - 1 - up, s2); put(g, sx + 3, sy - 1 - up, s2);
            // Flipper wave on peak bob
            if (up) put(g, sx + 3, sy - up, s0);
          }
        }
        // Squall rain streaks
        if (C.rain) {
          for (let k = 0; k < Math.round(14 * s); k++) {
            const rx = Math.floor(frac(K.hash(k, 7, seed) + t * 0.45) * n), ry = Math.floor(frac(K.hash(k, 8, seed) + t * 1.15) * n);
            put(g, rx, ry, hx('#c8d8e8')); put(g, rx - 1, ry + 1, hx('#8ca2bc'));
          }
        }
      };
    },
  });
})();

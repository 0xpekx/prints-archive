// Daily issue: from collections-replacements/lab/public/js/p81-cafe.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Café: the counter of a small café close up, the cakes under glass, the milkshakes and the waffles, as chunky
// pixel art in the Set 4 way (flat stepped tones, 1-cell ink outlines, light that spills), always gently moving, each
// answering tap and drag with rich standard variety and 3 transformative Legendaries (1/400 total).
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Café' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal;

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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const grab = (n, L, ink) => { const tmp = { n, d: new Uint32Array(n * n) }; K.commit(tmp, L, ink); const out = []; for (let i = 0; i < n * n; i++) if (tmp.d[i]) out.push(i, tmp.d[i]); return out; };
  const stamp = (d, s) => { for (let k = 0; k < s.length; k += 2) d[s[k]] = s[k + 1]; };
  const litRamp = (r, key, amb, ka = 0.12, aa = 0.22) => r.map((c, i) => i < 2 ? mix(c, amb, aa * (2 - i) / 2 + 0.05) : i > 2 ? mix(c, key, ka) : c);
  const cspr = (w, h) => ({ w, h, c: new Uint32Array(w * h) });
  function draw(g, s, x0, y0, clipY = 1e9, flip = false) {
    const { n, d } = g; x0 = Math.round(x0); y0 = Math.round(y0);
    for (let r = 0; r < s.h; r++) {
      const y = y0 + r; if (y < 0 || y >= n || y >= clipY) continue;
      for (let q = 0; q < s.w; q++) { const c = s.c[r * s.w + (flip ? s.w - 1 - q : q)]; const x = x0 + q; if (c && x >= 0 && x < n) d[y * n + x] = c; }
    }
  }
  function inked(s, ink) {
    const o = cspr(s.w + 2, s.h + 2);
    for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) if (s.c[r * s.w + q]) o.c[(r + 1) * o.w + q + 1] = s.c[r * s.w + q];
    for (let r = 0; r < o.h; r++) for (let q = 0; q < o.w; q++) {
      if (o.c[r * o.w + q]) continue;
      const on = (a, b) => a >= 0 && b >= 0 && a < o.w && b < o.h && o.c[b * o.w + a] && o.c[b * o.w + a] !== ink;
      if (on(q - 1, r) || on(q + 1, r) || on(q, r - 1) || on(q, r + 1)) o.c[r * o.w + q] = ink;
    }
    return o;
  }
  const shadowAt = (g, x, y, amb, k = 0.38) => { if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = mix(X.shade(g.d[i], 0.72), amb, k * 0.5); } };
  function steam(g, x, y, t, ph, h, col, a = 0.55) {
    const { n, d } = g;
    for (let w = 0; w < 2; w++) for (let k = 0; k < 9; k++) {
      const p = (t * 0.6 + ph + w * 0.5 + k * 0.1) % 1, yy = Math.round(y - p * h), xx = Math.round(x + w * 2 - 1 + Math.sin(p * 6 + t * 1.2 + ph + w) * 1.5 * p);
      if (p > 0.85 || (p > 0.55 && (k & 1)) || yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
      const i = yy * n + xx; d[i] = mix(d[i], col, a - p * 0.35);
    }
  }
  function cupOnSaucer(L, x, y, C, side, drink) {
    K.ell(L, x, y + 0.5, 6.5, 1.8, (xx, yy, nx, ny) => ny < -0.2 ? C[3] : nx * side > 0.3 ? C[3] : C[2]);
    K.lathe(L, x, y - 6, y, v => 3.8 - v * v * 1.2, C, side * 0.6);
    for (let yy = y - 5; yy < y - 2; yy++) put(L, x - side * 4, yy, C[1]);
    put(L, x - side * 5, y - 4, C[1]); put(L, x - side * 5, y - 3, C[1]);
    for (let xx = x - 3; xx <= x + 3; xx++) { put(L, xx, y - 7, C[3]); put(L, xx, y - 6, Math.abs(xx - x) === 3 ? C[2] : drink); }
    put(L, x + side, y - 6, mix(drink, WHITE, 0.3));
  }
  function teapotOnCounter(L, x, y, C, side) {
    K.ell(L, x, y - 3.2, 5.2, 3.8, (xx, yy, nx, ny) => ny > 0.5 ? C[0] : nx * side > 0.3 && ny < 0.2 ? C[4] : nx * side > -0.2 ? C[3] : C[1]);
    K.ell(L, x, y - 7.1, 2.8, 1.1, (xx, yy, nx) => nx * side > 0 ? C[4] : C[2]);
    put(L, x, y - 8, C[4]);
    // spout toward stand, handle away
    put(L, x + side * 5, y - 3, C[2]); put(L, x + side * 6, y - 4, C[3]); put(L, x + side * 6, y - 5, C[4]);
    for (let yy = y - 5; yy <= y - 2; yy++) put(L, x - side * 6, yy, C[1]);
    put(L, x - side * 5, y - 5, C[2]); put(L, x - side * 5, y - 2, C[1]);
  }
  function budVase(L, x, y, C, side, fl) {
    K.lathe(L, x, y - 6, y + 1, v => v < 0.35 ? 1.6 : 1.6 + Math.sin((v - 0.35) * 4.5) * 1.9, C, side * 0.6);
    put(L, x, y - 7, hx('#3b6e38')); put(L, x + side, y - 8, hx('#4e8a46')); put(L, x - side, y - 8, hx('#3b6e38'));
    rect(L, x - 1, y - 10, 3, 2, fl[1]); put(L, x, y - 10, fl[2]); put(L, x + side, y - 9, fl[0]);
  }
  function serviceBell(L, x, y, B, side) {
    K.ell(L, x, y + 0.5, 5.2, 1.4, (xx, yy, nx, ny) => ny > 0.2 ? B[0] : B[2]);
    for (let yy = y - 3; yy <= y; yy++) {
      const r = Math.round(Math.sqrt(Math.max(0, 1 - ((y - yy) / 4.2) ** 2)) * 4.5);
      for (let xx = x - r; xx <= x + r; xx++) put(L, xx, yy, (xx - x) * side > r * 0.25 ? B[3] : (xx - x) * side < -r * 0.4 ? B[0] : B[2]);
    }
    put(L, x, y - 4, B[3]); put(L, x, y - 5, B[4]);
  }
  // 4-point star sparkle
  function star4(g, x, y, col, r = 1) {
    x = Math.round(x); y = Math.round(y);
    put(g, x, y, WHITE);
    for (let k = 1; k <= r; k++) { put(g, x - k, y, col); put(g, x + k, y, col); put(g, x, y - k, col); put(g, x, y + k, col); }
  }

  // Precompute a glass bell dome relative to (0, 0) as a flat [dx, dy, kind] table (kind: 1=edge, 2=hi, 3=rim, 4=topHi, 5=body, 6=topBody, 7=knobHi, 8=knobRim, 9=rib)
  function bakeDome(domeR, domeH, side, withRib = false) {
    const pad = Math.ceil(domeR) + 3, w = pad * 2 + 1, h = Math.ceil(domeH) + 8;
    const ox = pad, oy = Math.ceil(domeH) + 4;
    const mask = new Uint8Array(w * h);
    const top = -domeH;
    for (let y = Math.floor(top) - 2; y <= 3; y++) for (let x = -pad + 1; x < pad; x++) {
      const u = (x + 0.5) / domeR; if (Math.abs(u) >= 1) continue;
      const e = 2.4 * Math.sqrt(1 - u * u), v = (y + 0.5 - top) / domeH;
      const r = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, v)) ** 2)) * (v > 0.92 ? 1.04 : 1);
      if (y + 0.5 > 0.5 + e || v < 0 || Math.abs(u) > r) continue;
      mask[(y + oy) * w + (x + ox)] = 1;
    }
    for (let y = Math.floor(top) - 2; y < Math.floor(top) + 1; y++) for (let x = -1; x <= 0; x++) mask[(y + oy) * w + (x + ox)] = 2;
    const pts = [];
    for (let my = 1; my < h - 1; my++) for (let mx = 1; mx < w - 1; mx++) {
      const i = my * w + mx, m = mask[i]; if (!m) continue;
      const dx = mx - ox, dy = my - oy;
      if (m === 2) { pts.push(dx, dy, dx * side >= 0 ? 7 : 8); continue; }
      const edge = !mask[i - 1] || !mask[i + 1] || !mask[i - w] || !mask[i + w];
      const u = (dx + 0.5) / domeR, v = (dy + 0.5 - top) / domeH;
      let kind = 5;
      if (edge) kind = 1;
      else if (withRib && Math.abs(u) < 0.05 && v < 0.35) kind = 9;
      else if (u * side > 0.5 && u * side < 0.66 && v > 0.2 && v < 0.86) kind = 2;
      else if (u * side < -0.62 && u * side > -0.72 && v > 0.4 && v < 0.8) kind = 3;
      else if (v < 0.2 && u * side > 0.1 && u * side < 0.32) kind = 4;
      else if (v <= 0.05) kind = 6;
      pts.push(dx, dy, kind);
    }
    return pts;
  }
  function stampDome(d, n, pts, cx, cy, edgeC, edgeA, hiC, rimC, tintC, tintA, topA, knobHi, knobRim, ribC) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let k = 0; k < pts.length; k += 3) {
      const x = cx + pts[k], y = cy + pts[k + 1];
      if (x < 0 || x >= n || y < 0 || y >= n) continue;
      const i = y * n + x, m = pts[k + 2];
      if (m === 1) d[i] = edgeA >= 1 ? edgeC : mix(d[i], edgeC, edgeA);
      else if (m === 2) d[i] = hiC;
      else if (m === 3) d[i] = mix(d[i], rimC, 0.5);
      else if (m === 4) d[i] = mix(d[i], hiC, 0.7);
      else if (m === 5) d[i] = mix(d[i], tintC, tintA);
      else if (m === 6) d[i] = mix(d[i], tintC, topA);
      else if (m === 7) d[i] = knobHi;
      else if (m === 8) d[i] = knobRim;
      else if (m === 9) d[i] = ribC;
    }
  }

  // ---------------------------------------------------------------------------------------------------------
  // Cake Stand
  // ---------------------------------------------------------------------------------------------------------
  const CAKES = {
    Strawberry: { sp: pal('#8a5a34 #c08e52 #e4bc7c #f6d8a0'), fi: pal('#6e1428 #b03444 #e46a70'), fr: pal('#b08a94 #e2bcc0 #f8dede #fff4f0'), de: pal('#4e0a16 #b41e2e #ff6e66') },
    Chocolate: { sp: pal('#2e140e #4e2416 #70381e #925030'), fi: pal('#8a6c56 #d2b898 #f2e2c8'), fr: pal('#2a120c #4e2618 #7a4428 #a86a44'), de: pal('#4e0a16 #b41e2e #ff6e66') },
    Lemon: { sp: pal('#8e6e28 #c89e3e #eccb6c #faeaa8'), fi: pal('#a87c10 #e8be2a #fde282'), fr: pal('#aca690 #dcd8c0 #f6f2e0 #fffcf2'), de: pal('#6e5a08 #e2b81c #fff07a') },
    'Red Velvet': { sp: pal('#4a0e16 #7a1c24 #a42e32 #c44a44'), fi: pal('#a49a8a #dcd4c4 #f6f0e4'), fr: pal('#aca69a #dcd6cc #f6f2ea #fffcf6'), de: pal('#4e0a16 #b41e2e #ff6e66') },
    Matcha: { sp: pal('#3c5226 #627e3c #8aa65a #b2c882'), fi: pal('#a49a8a #dcd4c4 #f6f0e4'), fr: pal('#a4ac98 #d4dcc6 #eef4e2 #fafff2'), de: pal('#4e0a16 #b41e2e #ff6e66') },
    Blackberry: { sp: pal('#5a4668 #8a7098 #b69cc4 #dcc8e8'), fi: pal('#34124a #6c2894 #a85cd4'), fr: pal('#9c86aa #ccb8dc #ebe0f4 #fbf4ff'), de: pal('#220c3a #58208a #b67ef4') },
    Tiramisu: { sp: pal('#5e3e24 #8c623c #bc9262 #e0be8c'), fi: pal('#a4927c #d8c8b2 #f4ead8'), fr: pal('#462414 #724024 #a26640 #d2986c'), de: pal('#34180c #6c381e #b47044') },
  };
  const CAFE_WALLS = { Teal: pal('#0e2430 #16383f #234c4e #36645e #507e72'), Plum: pal('#26142a #34203a #46304e #5e4466 #7a5e80'), Ochre: pal('#4a3014 #604020 #7c562e #9a7040 #b88c58'), Slate: pal('#1a2230 #26303e #343f50 #4a5668 #647286'), Sage: pal('#182a24 #243e34 #345648 #4c7260 #6c927e') };
  const CAFE_TOPS = { Oak: pal('#4a2a1a #6e4228 #946038 #b88050 #dcaa74'), Marble: pal('#5a5a66 #807e88 #a4a0a4 #c2bcb8 #dcd4cc'), Zinc: pal('#3a4048 #5c646c #848c92 #aab2b4 #d2d8d6'), Walnut: pal('#2c1812 #44261c #623a2a #84543e #ac785a') };
  const RIMS = { Gold: hx('#d8a43c'), Mint: hx('#6cbca0'), Rose: hx('#d87a8c'), Blue: hx('#5a8ac8') };
  const CUPC = [pal('#5e5a56 #9a948c #d0c8bc #ece6da #fffaf0'), pal('#1e3a5a #2e5a86 #4a82b4 #84b0d8 #d0e4f4'), pal('#5a2a1a #8a4430 #c06a48 #e89a74 #ffd4bc'), pal('#2e4a36 #4a7054 #6e9a78 #a2c6a4 #e0f0d8')];

  function drawCake(L, cx, yTop, h, rx, C, side, seed, notch, garnish) {
    const ry = Math.max(2, Math.round(rx * 0.32)), n = L.n;
    const strata = dy => (dy % 4 === 3 ? 'f' : 's');
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx; if (Math.abs(u) > 1 || x < 0 || x >= n) continue;
      const e = ry * Math.sqrt(1 - u * u), lit = u * side;
      const k = lit > 0.5 ? 3 : lit > -0.15 ? 2 : lit > -0.7 ? 1 : 0;
      const drip = K.hash(x, 7, seed) < (garnish === 'Drip Glaze' ? 0.65 : 0.4) ? 1 + Math.floor(K.hash(x, 9, seed) * (garnish === 'Drip Glaze' ? 4 : 3)) : 0;
      const inNotch = notch && u * side > 0.08 && u * side < 0.62;
      const y0 = Math.round(yTop - e), y1 = Math.round(yTop + h + e);
      for (let y = y0; y <= y1; y++) {
        if (y < 0 || y >= n) continue;
        let c;
        if (inNotch && y >= yTop) {
          const dy = y - yTop, near = u * side < 0.35;
          if (dy === 0) c = C.fr[near ? 1 : 3];
          else { const s = strata(dy - 1); c = s === 'f' ? C.fi[near ? 0 : 2] : C.sp[near ? 1 : 3]; }
          if (Math.abs(u * side - 0.35) < 0.07 || Math.abs(u * side - 0.1) < 0.05) c = mix(c, C.sp[0], 0.6);
        } else if (y <= yTop + e - 0.5) c = y >= Math.round(yTop + e) - 1 ? C.fr[2] : C.fr[lit > 0.2 ? 3 : 2];
        else {
          const dy = y - Math.round(yTop + e);
          if (dy < 1 + drip) c = garnish === 'Drip Glaze' ? C.fi[Math.min(2, Math.max(0, k - 1 + (dy === 0 ? 1 : 0)))] : C.fr[Math.min(3, k + (dy === 0 ? 1 : 0))];
          else if (y === y1) c = C.sp[0];
          else { const s = strata(dy - 1); c = s === 'f' ? C.fi[Math.min(2, Math.max(0, k - 1))] : C.sp[k]; }
        }
        put(L, x, y, c);
      }
    }
    const nb = Math.max(3, Math.round(rx * 0.7));
    for (let b = 0; b < nb; b++) {
      const a = (b + 0.5) / nb * Math.PI, bx = Math.round(cx + Math.cos(a) * (rx - 2.2)), by = Math.round(yTop - Math.sin(a) * (ry - 0.8)) - 1;
      if (notch && (bx + 0.5 - cx) / rx * side > 0.05 && (bx + 0.5 - cx) / rx * side < 0.7) continue;
      if (garnish === 'Gold Leaf') {
        rect(L, bx, by, 2, 2, hx('#e4b43c')); put(L, bx + (side > 0 ? 1 : 0), by, hx('#fff0a4'));
      } else {
        rect(L, bx, by, 2, 2, C.de[1]); put(L, bx + (side > 0 ? 1 : 0), by, C.de[2]); put(L, bx + (side > 0 ? 0 : 1), by + 1, C.de[0]);
      }
    }
  }
  function cakeSlice(C, w, h) {
    const s = cspr(w, h + 2);
    for (let r = 0; r < h + 2; r++) for (let q = 0; q < w; q++) {
      let c = 0;
      if (r === 0) c = q >= w - 3 || q < 1 ? 0 : C.fr[3];
      else if (r === 1) c = C.fr[q < w * 0.5 ? 3 : 2];
      else {
        const dy = r - 2; if (q > w - 1 - Math.floor(dy * 0.4)) c = 0;
        else c = dy === h - 1 ? C.sp[0] : dy % 4 === 3 ? C.fi[q < 2 ? 2 : 1] : C.sp[q < 2 ? 3 : q > w - 3 ? 1 : 2];
      }
      s.c[r * w + q] = c;
    }
    s.c[1] = C.de[1]; s.c[2] = C.de[2]; s.c[w + 1] = C.de[1]; s.c[w + 2] = C.de[0];
    return s;
  }

  add({
    name: 'Cake Stand', countTraits: ["Cake","Stand","Garnish","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to serve a slice, take a bite, or dust sugar sparkles; hold and drag to lift and tilt the glass dome.',
    recipe: 'A patisserie cake stand under a glass bell dome on a café counter, with varied tiers, time-of-day light, counter companions and garnish. The dome lifts to serve a slice onto a plate with falling crumbs and a fork taking bites; tap to serve, bite or sprinkle sugar, hold and drag to steer the dome. In homage to the Cut Cake collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Cake Stand', ['Carbon Cloche', 'Celestial Dome', 'Quasar Halo']);
      R(); R();
      const cakeK = choose(g, R, 'Strawberry', [['Strawberry', 26], ['Chocolate', 22], ['Lemon', 18], ['Red Velvet', 15], ['Matcha', 11], ['Blackberry', 5], ['Tiramisu', 3]]);
      const wallK = choose(g, R, 'Teal', [['Teal', 28], ['Plum', 20], ['Ochre', 20], ['Slate', 18], ['Sage', 14]]);
      const topK = choose(g, R, 'Oak', [['Oak', 35], ['Marble', 25], ['Zinc', 22], ['Walnut', 18]]);
      const lightK = choose(g, R, 'Lamp', [['Lamp', 34], ['Morning', 24], ['Dusk', 20], ['Rainy', 12], ['Candlelight', 10]]);
      const rimK = choose(g, R, 'Gold', [['Gold', 35], ['Mint', 22], ['Rose', 23], ['Blue', 20]]);
      const standK = choose(g, R, 'Two Tier', [['Two Tier', 46], ['Pedestal', 32], ['Three Tier', 22]]);
      const compK = choose(g, R, 'Coffee', [['Coffee', 44], ['Teapot', 24], ['Bud Vase', 19], ['Service Bell', 13]]);
      const garnishK = choose(g, R, 'Berries', [['Berries', 52], ['Drip Glaze', 24], ['Gold Leaf', 14], ['Birthday Candle', 10]]);
      const side = g.home ? 1 : R.sign();
      const sx = g.home ? 24 : R.int(21, 27) + (side > 0 ? -1 : 1);
      const nLow = g.home ? 3 : R.int(2, 4);
      const tall = g.home ? true : R.bool(0.6);
      const lowFl = [0, 1, 2, 3].map(k => k === 0 || (g.home && k < 2) ? cakeK : choose(g, R, cakeK, [[cakeK, 20], ['Strawberry', 18], ['Chocolate', 18], ['Lemon', 15], ['Red Velvet', 14], ['Matcha', 10], ['Blackberry', 5]]));
      const seed = R.int(1, 999);
      const cupPick = g.home ? 0 : R.int(0, CUPC.length - 1);
      const wallThing = choose(g, R, 'Shelf', [['Shelf', 30], ['Menu', 25], ['Picture', 22], ['Mirror', 23]]);

      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (!leg) {
        T(g, 'Cake', cakeK);
        T(g, 'Stand', standK);
        T(g, 'Light', lightK);
        T(g, 'Companion', compK);
        T(g, 'Garnish', garnishK);
      }

      // ================= LEGENDARY 0: CARBON CLOCHE =================
      if (leg && leg.id === 0) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const accK = wpick(LR, [['Crimson Pulse', 34], ['Ice Cyan', 33], ['Volt Amber', 33]]);
        const chsK = wpick(LR, [['Carbon Weave', 34], ['Milled Titanium', 33], ['Gunmetal Vault', 33]]);
        const tierK = wpick(LR, [['Twin Deck', 52], ['Monolith', 48]]);
        const lSide = LR.sign(), lMono = tierK === 'Monolith', lSx = LR.int(23, 27);
        T(g, 'Accent', accK); T(g, 'Chassis', chsK); T(g, 'Tier', tierK); T(g, 'Finish', 'Brushed Platinum');

        const CARB = pal('#0c0f17 #151b28 #212a3d #33405a #4e5e7e');
        const PLAT = pal('#2a3346 #586780 #94a5c0 #d2def0 #f4f9ff');
        const ACC = {
          'Crimson Pulse': { d: hx('#5a0b1d'), m: hx('#d81c40'), b: hx('#ff3d60'), h: hx('#ffb8c8') },
          'Ice Cyan': { d: hx('#093c54'), m: hx('#10a8d8'), b: hx('#2cf0ff'), h: hx('#ccfaff') },
          'Volt Amber': { d: hx('#582c08'), m: hx('#e07c10'), b: hx('#ffbe2e'), h: hx('#fff2b4') },
        }[accK];
        const ink = CARB[0], CY = 37, plX = lSide > 0 ? n - 10 : 9, plY = 44, cupX = lSide > 0 ? 7 : n - 8;

        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < CY) {
            if (chsK === 'Carbon Weave') {
              const tw = ((x + y) & 3) < 2;
              const lit = Math.abs(x - lSx) < 16 - y * 0.15;
              c = CARB[lit ? (tw ? 2 : 1) : (tw ? 1 : 0)];
              if (y === 0 && Math.abs(x - lSx) <= 13) c = PLAT[3];
              else if (y === 1 && Math.abs(x - lSx) <= 12) c = WHITE;
              else if (y === 2 && Math.abs(x - lSx) <= 13) c = PLAT[1];
            } else if (chsK === 'Milled Titanium') {
              const rib = y % 3 === 0;
              c = CARB[rib ? 1 : 2];
              if (x >= 4 && x <= 7 || x >= n - 8 && x <= n - 5) {
                const edge = x === 4 || x === n - 8;
                c = edge ? PLAT[3] : (x === 7 || x === n - 5) ? PLAT[0] : PLAT[2];
              } else if (y === 12 && x > 8 && x < n - 9) c = ACC.b;
              else if ((y === 11 || y === 13) && x > 8 && x < n - 9) c = ACC.d;
            } else {
              const seam = x === 12 || x === n - 13 || y === 17;
              const bevel = x === 13 || x === n - 12 || y === 18;
              c = seam ? CARB[0] : bevel ? CARB[3] : CARB[1 + (y < 17 ? 1 : 0)];
              if (y === 4 && x > 14 && x < n - 15) c = ACC.b;
              else if ((y === 3 || y === 5) && x > 14 && x < n - 15) c = ACC.d;
            }
          } else {
            // Brushed carbon-platinum deck with specular reflection pool
            const pool = Math.abs(x - lSx) < 13 - (y - CY) * 0.35;
            const brush = ((x * 3 + y * 11 + seed) % 19 === 0);
            if (y === CY) c = PLAT[3];
            else if (y === CY + 1) c = mix(CARB[2], ACC.b, 0.35);
            else if (y >= 47) c = y === 47 ? PLAT[1] : CARB[0];
            else c = pool ? (brush ? PLAT[3] : CARB[3]) : (brush ? CARB[2] : CARB[1]);
          }
          bg.d[y * n + x] = c;
        }
        // Razor-bright horizontal LED accent rail along counter back edge
        for (let x = 0; x < n; x++) {
          bg.d[(CY - 2) * n + x] = ACC.d;
          bg.d[(CY - 1) * n + x] = ACC.b;
        }
        if (chsK === 'Gunmetal Vault') {
          for (const [rx, ry] of [[3, 3], [n - 4, 3], [3, 15], [n - 4, 15], [3, 21], [n - 4, 21]]) put(bg, rx, ry, PLAT[3]);
        }
        K.glow(bg, lSx, 18, 18, PLAT[3], 3, 0.16);

        // Machined brushed-platinum & carbon cake stand
        const L = K.layer(n), yLow = 31, yTopP = lMono ? 27 : 20;
        K.ell(L, lSx, CY + 0.5, 7, 1.9, (x, y, nx) => nx * lSide > 0.35 ? WHITE : nx * lSide > -0.2 ? PLAT[3] : PLAT[1]);
        for (let y = (lMono ? yTopP + 2 : yLow + 2); y < CY; y++) {
          const w = 1 + Math.round((y - (lMono ? yTopP + 2 : yLow + 2)) / 10 * 2.5);
          const ring = y === CY - 3 || y === (lMono ? yTopP + 4 : yLow + 3);
          for (let x = lSx - w; x <= lSx + w; x++) {
            const lit = (x - lSx) * lSide;
            put(L, x, y, ring ? ACC.b : lit > w * 0.35 ? WHITE : lit > -0.2 ? PLAT[3] : lit < -w * 0.45 ? CARB[1] : PLAT[1]);
          }
        }
        const mPlate = (py, rx, ry, withLed) => {
          K.ell(L, lSx, py + 1, rx, ry, (x, y, nx, ny) => withLed && ny > 0.45 ? ACC.b : ny > 0.35 ? PLAT[0] : PLAT[2]);
          K.ell(L, lSx, py, rx, ry, (x, y, nx, ny) => nx * nx + ny * ny > 0.7 ? (nx * lSide > 0.15 ? WHITE : PLAT[3]) : nx * lSide > 0.25 ? PLAT[4] : PLAT[2]);
        };
        if (!lMono) {
          mPlate(yLow, 15.5, 3, false);
          for (let y = yTopP + 1; y < yLow; y++) { put(L, lSx - 1, y, PLAT[1]); put(L, lSx, y, WHITE); put(L, lSx + 1, y, PLAT[2]); }
        }
        const standS = grab(n, L, ink);
        mPlate(yTopP, lMono ? 13.5 : 11.5, lMono ? 2.7 : 2.2, true);
        const topPlateS = grab(n, L, ink);

        // Sculpted carbon-platinum cake with razor-bright LED accent layers
        const MC = {
          sp: [CARB[0], CARB[1], CARB[2], CARB[4]],
          fi: [ACC.d, ACC.m, ACC.b],
          fr: [PLAT[1], PLAT[2], PLAT[3], PLAT[4]],
          de: [ACC.d, ACC.b, ACC.h],
        };
        const crx = lMono ? 10 : 8, ch = lMono ? 9 : 7, cyTop = yTopP - ch - 1;
        drawCake(L, lSx, cyTop, ch, crx, MC, lSide, seed, true, 'Berries');
        const cakeS = grab(n, L, ink);
        const sliceS = inked(cakeSlice(MC, 7, ch - 1), ink);
        const lowS = [];
        if (!lMono) for (const o of [-11, -3, 6]) lowS.push({ s: inked(cakeSlice(MC, 6, 5), ink), x: lSx + o, y: yLow - 7, flip: o > 0 });
        // Machined platinum thermal carafe companion with LED indicator
        teapotOnCounter(L, cupX, plY, PLAT, lSide);
        put(L, cupX + lSide * 2, plY - 3, ACC.b);
        const cupS = grab(n, L, ink);
        K.ell(bg, plX, plY + 1.5, 8, 2.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? ACC.b : nx * lSide > 0 ? PLAT[3] : PLAT[2]);

        const domePts = bakeDome(lMono ? 13.8 : 11.8, lMono ? 19.5 : 16.5, lSide);
        const sparks = [];
        let t0 = -4, dragLift = 0, dragX = 0, tapSeq = 0, pulseT = -9;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapSeq++; t0 = t - 0.1; pulseT = t;
            const tx = Math.round(tp.x * n), ty = Math.round(tp.y * n);
            for (let k = 0; k < 8; k++) {
              const a = k / 8 * TAU;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 14, vy: Math.sin(a) * 11 - 4, t0: t });
            }
            if (sparks.length > 26) sparks.splice(0, sparks.length - 26);
          }
          if (g.input.down && g.input.inside) {
            dragLift = lerp(dragLift, clamp((0.68 - g.input.y) * 26, 2, 16), 0.38);
            dragX = lerp(dragX, clamp((g.input.x - 0.5) * 14, -7, 7), 0.38);
            sparks.push({ x: Math.round(g.input.x * n), y: Math.round(g.input.y * n), vx: (K.hash(Math.floor(t * 22), 1, seed) - 0.5) * 7, vy: -5, t0: t });
            if (sparks.length > 26) sparks.shift();
          } else { dragLift *= 0.88; dragX *= 0.88; }
          if (t - t0 >= 12) t0 += 12 * Math.floor((t - t0) / 12);
          const c = t - t0;
          d.set(bg.d);
          // Traveling LED pulse along the razor counter rail
          const px0 = Math.floor((t * 18) % n), hot = t - pulseT < 0.8;
          for (let dx = -3; dx <= 3; dx++) {
            const xx = (px0 + dx + n) % n;
            d[(CY - 1) * n + xx] = Math.abs(dx) <= 1 ? WHITE : ACC.h;
          }
          if (hot) for (let x = 0; x < n; x += 2) d[(CY - 1) * n + x] = ACC.h;

          stamp(d, standS);
          for (const s of lowS) draw(g, s.s, s.x, s.y, 1e9, s.flip);
          stamp(d, topPlateS); stamp(d, cakeS);
          // Traveling brushed-platinum specular sheen across top plate rim
          const gx0 = lSx - 9 + Math.floor((t * 14) % 19);
          put(g, gx0, yTopP, WHITE); put(g, gx0 + 1, yTopP, PLAT[4]);

          const LM = lMono ? 15 : 12;
          const autoLift = c < 1.2 ? ease(c / 1.2) * LM : c < 3.6 ? LM : c < 4.8 ? (1 - ease((c - 3.6) / 1.2)) * LM : 0;
          const lift = Math.max(autoLift, dragLift), ldx = Math.round(-lSide * (autoLift / LM) * 3 + dragX);
          const sX0 = lSx + lSide * 3 - (lSide > 0 ? 0 : sliceS.w - 1), sY0 = cyTop - 1, sX1 = plX - 4, sY1 = plY - sliceS.h + 2;
          if (c >= 1.6 && c < 3.2) { const k = ease((c - 1.6) / 1.6); draw(g, sliceS, lerp(sX0, sX1, k), lerp(sY0, sY1, k) - Math.sin(k * Math.PI) * 6, 1e9, lSide < 0); }
          else if (c >= 3.2) draw(g, sliceS, sX1, sY1, 1e9, lSide < 0);
          stamp(d, cupS);
          steam(g, cupX + lSide * 6, plY - 7, t, 0.5, 13, PLAT[4], 0.65);
          stampDome(d, n, domePts, lSx + ldx, yTopP - lift, PLAT[3], 0.9, WHITE, PLAT[4], PLAT[3], 0.1, 0.24, ACC.b, PLAT[3], PLAT[4]);
          // Crisp apex specular glint on dome knob
          put(g, Math.round(lSx + ldx), Math.round(yTopP - lift - (lMono ? 20.5 : 17.5)), WHITE);
          for (let k = sparks.length - 1; k >= 0; k--) {
            const p = sparks[k], age = t - p.t0;
            if (age > 1.7) { sparks.splice(k, 1); continue; }
            put(g, Math.round(p.x + p.vx * age), Math.round(p.y + p.vy * age + 11 * age * age), age < 0.35 ? WHITE : (k & 1 ? ACC.b : PLAT[4]));
          }
        };
      }

      // ================= LEGENDARY 1: CELESTIAL DOME =================
      if (leg && leg.id === 1) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const nebK = wpick(LR, [['Amethyst', 34], ['Solar Gold', 33], ['Sapphire', 33]]);
        const orrK = wpick(LR, [['Ringed Planet', 34], ['Crescent Moon', 33], ['Comet Arc', 33]]);
        const metK = wpick(LR, [['Brass', 35], ['Starlight Silver', 35], ['Rose Copper', 30]]);
        const lSx = LR.int(23, 27), lSide = LR.sign();
        T(g, 'Nebula', nebK); T(g, 'Orrery', orrK); T(g, 'Metal', metK); T(g, 'Stand', 'Astral Orrery');

        const NEB = {
          Amethyst: { sky: pal('#09081c #141034 #241954 #3e287c #6a42a8'), cake: { sp: pal('#241448 #4a2884 #824ec4 #c696f8'), fi: pal('#641450 #c83e98 #ffa4e4'), fr: pal('#564084 #9272c8 #d0b8f8 #f8ecff'), de: pal('#8a4e0c #f4b838 #fff6b8') }, glow: hx('#c488ff') },
          'Solar Gold': { sky: pal('#0d0b1a #1c1630 #342446 #5c3a4e #8c5a44'), cake: { sp: pal('#3a1e14 #723a1c #b8682c #f0a850'), fi: pal('#7a2810 #e26824 #ffd278'), fr: pal('#7a5a3c #bc925e #f0d094 #fff6d4'), de: pal('#5c2e08 #f6c438 #fff8c4') }, glow: hx('#ffca68') },
          Sapphire: { sky: pal('#070d1e #0e1c3a #183260 #28528e #467cc0'), cake: { sp: pal('#102648 #224c84 #4484c4 #8ec8f8'), fi: pal('#10485e #28a4b8 #9cf0f8'), fr: pal('#4a729c #86b4dc #cae8fc #f4fcff'), de: pal('#7c5a08 #f4c83c #fff6b8') }, glow: hx('#7ad8ff') },
        }[nebK];
        const MET = {
          Brass: pal('#3c2810 #724e1e #b48434 #e6bc5e #fff0a8'),
          'Starlight Silver': pal('#2c3248 #525c7c #8896b8 #c2d0ea #f2f8ff'),
          'Rose Copper': pal('#421c1e #7a3638 #b8605e #e6988e #ffd4ca'),
        }[metK];
        const ink = hx('#0b0a1a'), CY = 37, plX = lSide > 0 ? n - 9 : 8, plY = 44, cupX = lSide > 0 ? 7 : n - 8;

        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < CY) {
            const dist = Math.hypot(x - lSx, (y - 16) * 1.15);
            const k = dist < 11 ? 4 : dist < 18 ? 3 : dist < 26 ? 2 : dist < 34 ? 1 : 0;
            bg.d[y * n + x] = NEB.sky[k];
          } else {
            // Obsidian observatory table with astrolabe rings
            const r = Math.hypot((x - lSx) * 0.7, (y - CY - 5) * 1.8);
            const ring = Math.abs(r - 12) < 0.7 || Math.abs(r - 20) < 0.7;
            bg.d[y * n + x] = y === CY ? MET[2] : y >= 47 ? NEB.sky[0] : ring ? MET[1] : NEB.sky[1];
          }
        }
        // Starfield + cosmic emblem in upper corner
        const stars = [];
        for (let k = 0; k < 28; k++) {
          const x = Math.floor(K.hash(k, 1, seed) * n), y = Math.floor(K.hash(k, 2, seed) * (CY - 3));
          stars.push([x, y, k % 5 === 0]);
          bg.d[y * n + x] = k % 3 === 0 ? NEB.glow : NEB.sky[4];
        }
        const mx = lSide > 0 ? 8 : n - 9, my = 8;
        if (orrK === 'Crescent Moon') {
          K.ell(bg, mx, my, 4.2, 4.2, () => MET[4]);
          K.ell(bg, mx + lSide * 2, my - 1, 3.6, 3.6, () => NEB.sky[1]);
        } else if (orrK === 'Ringed Planet') {
          K.ell(bg, mx, my, 3.2, 3.2, (x, y, nx) => nx > 0 ? MET[3] : MET[1]);
          for (let k = -6; k <= 6; k++) put(bg, mx + k, Math.round(my + k * 0.3), MET[4]);
        } else {
          for (let k = 0; k < 9; k++) put(bg, mx + k * lSide, my - 3 + Math.round(k * 0.5), k < 3 ? WHITE : NEB.glow);
        }

        const L = K.layer(n), yTopP = 25;
        K.ell(L, lSx, CY + 0.5, 7, 1.9, (x, y, nx) => nx * lSide > 0 ? MET[4] : MET[2]);
        for (let y = yTopP + 2; y < CY; y++) { const w = 1 + Math.round((y - yTopP - 2) / 10 * 2.4); for (let x = lSx - w; x < lSx + w; x++) put(L, x, y, (x - lSx) * lSide > 0 ? MET[4] : MET[1]); }
        // Brass orrery ring around stem
        K.ell(L, lSx, yTopP + 6, 11, 2.2, (x, y, nx, ny) => Math.abs(nx * nx + ny * ny - 0.85) < 0.35 ? MET[3] : 0);
        K.ell(L, lSx, yTopP + 1, 13.5, 2.8, (x, y, nx, ny) => ny > 0.3 ? MET[1] : MET[3]);
        K.ell(L, lSx, yTopP, 13.5, 2.8, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? MET[4] : MET[2]);
        const standS = grab(n, L, ink);
        drawCake(L, lSx, yTopP - 10, 9, 9.5, NEB.cake, lSide, seed, true, 'Gold Leaf');
        const cakeS = grab(n, L, ink);
        const sliceS = inked(cakeSlice(NEB.cake, 7, 8), ink);
        cupOnSaucer(L, cupX, plY - 1, MET, lSide, NEB.glow);
        const cupS = grab(n, L, ink);
        K.ell(bg, plX, plY + 1.5, 7.5, 2.4, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? MET[3] : NEB.sky[2]);

        const domePts = bakeDome(14, 20, lSide);
        const sparks = [];
        let t0 = -4, dragLift = 0, dragX = 0, tapSeq = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapSeq++; t0 = t - 0.1;
            const tx = Math.round(tp.x * n), ty = Math.round(tp.y * n);
            for (let k = 0; k < 8; k++) {
              const a = k / 8 * TAU;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 14, vy: Math.sin(a) * 12, t0: t });
            }
          }
          if (g.input.down && g.input.inside) {
            dragLift = lerp(dragLift, clamp((0.68 - g.input.y) * 26, 2, 14), 0.35);
            dragX = lerp(dragX, clamp((g.input.x - 0.5) * 14, -7, 7), 0.35);
            sparks.push({ x: Math.round(g.input.x * n), y: Math.round(g.input.y * n), vx: (K.hash(Math.floor(t * 20), 1, seed) - 0.5) * 6, vy: -5, t0: t });
            if (sparks.length > 24) sparks.shift();
          } else { dragLift *= 0.88; dragX *= 0.88; }
          if (t - t0 >= 12) t0 += 12 * Math.floor((t - t0) / 12);
          const c = t - t0;
          d.set(bg.d);
          // Twinkling stars
          for (let k = 0; k < stars.length; k++) if (((Math.floor(t * 4) + k) % 7) === 0) put(g, stars[k][0], stars[k][1], WHITE);
          // Back orbiting planets
          const LM = 12, autoLift = c < 1.2 ? ease(c / 1.2) * LM : c < 3.6 ? LM : c < 4.8 ? (1 - ease((c - 3.6) / 1.2)) * LM : 0;
          const lift = Math.max(autoLift, dragLift), ldx = Math.round(-lSide * (autoLift / LM) * 2 + dragX);
          const orbs = [0, 1, 2].map(k => {
            const ang = t * (1.2 + k * 0.45) + k * 2.1;
            return { x: lSx + ldx + Math.cos(ang) * (10.5 - k * 1.5), y: yTopP - 9 - lift * 0.7 + Math.sin(ang) * 3.5 + (k - 1) * 3, z: Math.sin(ang), c: k === 0 ? MET[4] : k === 1 ? NEB.glow : WHITE };
          });
          for (const o of orbs) if (o.z < 0) star4(g, o.x, o.y, o.c, 1);
          stamp(d, standS); stamp(d, cakeS);
          const sX0 = lSx + lSide * 3 - (lSide > 0 ? 0 : sliceS.w - 1), sY0 = yTopP - 11, sX1 = plX - 4, sY1 = plY - sliceS.h + 2;
          if (c >= 1.6 && c < 3.2) { const k = ease((c - 1.6) / 1.6); draw(g, sliceS, lerp(sX0, sX1, k), lerp(sY0, sY1, k) - Math.sin(k * Math.PI) * 6, 1e9, lSide < 0); }
          else if (c >= 3.2) draw(g, sliceS, sX1, sY1, 1e9, lSide < 0);
          stamp(d, cupS);
          steam(g, cupX, plY - 9, t, 1.2, 13, NEB.glow, 0.7);
          stampDome(d, n, domePts, lSx + ldx, yTopP - lift, MET[4], 0.8, WHITE, MET[4], NEB.glow, 0.1, 0.25, MET[4], MET[3], MET[4]);
          for (const o of orbs) if (o.z >= 0) star4(g, o.x, o.y, o.c, 1);
          for (let k = sparks.length - 1; k >= 0; k--) {
            const p = sparks[k], age = t - p.t0;
            if (age > 1.8) { sparks.splice(k, 1); continue; }
            put(g, Math.round(p.x + p.vx * age), Math.round(p.y + p.vy * age), age < 0.4 ? WHITE : NEB.glow);
          }
        };
      }

      // ================= LEGENDARY 2: QUASAR HALO =================
      if (leg && leg.id === 2) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const quaK = wpick(LR, [['Violet Gold', 34], ['Magenta Nova', 33], ['Ultraviolet Flare', 33]]);
        const lenK = wpick(LR, [['Tilted Ring', 34], ['Polar Jets', 33], ['Double Halo', 33]]);
        const coreK = wpick(LR, [['Pulsar Core', 34], ['Eclipse Singularity', 33], ['Crown Flare', 33]]);
        const lSx = LR.int(23, 27), lSide = LR.sign();
        T(g, 'Quasar', quaK); T(g, 'Lensing', lenK); T(g, 'Core', coreK); T(g, 'Horizon', 'Accretion Halo');

        const QA = {
          'Violet Gold': { vd: pal('#070414 #12092a #201048'), vio: pal('#48168c #842cd8 #c664ff #f0c2ff'), gld: pal('#8a4008 #de8614 #ffc838 #fff6be') },
          'Magenta Nova': { vd: pal('#0d0414 #1d0926 #341040'), vio: pal('#6c1054 #bc227c #ff58b0 #ffc2e6'), gld: pal('#8c460c #e4901c #ffd452 #fff8cc') },
          'Ultraviolet Flare': { vd: pal('#050818 #0c1434 #16265a'), vio: pal('#22389c #4e68ec #8caaff #dce8ff'), gld: pal('#7a3e08 #da8616 #ffd044 #fff6c2') },
        }[quaK];
        const ink = QA.vd[0], CY = 37, yTopP = 26, qy = 17, plX = lSide > 0 ? n - 9 : 8, plY = 44, cupX = lSide > 0 ? 7 : n - 8;

        // Precompute deep cosmic void + radiant gravity-bent violet & gold accretion halo + mirror horizon
        const bg = { n, d: new Uint32Array(n * n) };
        const tilt = lSide * 0.25, cs = Math.cos(tilt), sn = Math.sin(tilt);
        const haloPts = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < CY) {
            const dx = x - lSx, dy = y - qy;
            const r = Math.hypot(dx, dy);
            // Rotated accretion disk coordinates
            const rx = dx * cs + dy * sn, ry = -dx * sn + dy * cs;
            const dDisk = Math.hypot(rx / 23, ry / 5.4);
            // Gravity-bent Einstein lensing ring arching over dome
            const ring1 = Math.abs(r - 14.5);
            const ring2 = lenK === 'Double Halo' ? Math.abs(r - 20.5) : 99;
            let c = r < 20 ? QA.vd[2] : r < 30 ? QA.vd[1] : QA.vd[0];
            if (lenK === 'Polar Jets') {
              const jw = 1.6 + Math.abs(dy) * 0.14;
              if (Math.abs(dx) < jw) c = Math.abs(dx) < jw * 0.35 ? QA.gld[3] : Math.abs(dx) < jw * 0.7 ? QA.vio[2] : QA.vio[0];
            }
            if (ring2 < 2.2) c = ring2 < 0.7 ? QA.vio[3] : QA.vio[1];
            if (ring1 < 2.8) {
              c = ring1 < 0.75 ? QA.gld[3] : ring1 < 1.55 ? QA.gld[2] : ring1 < 2.2 ? QA.vio[2] : QA.vio[0];
              if (ring1 < 1.2 && ((x + y) & 3) === 0) haloPts.push(x, y);
            }
            if (dDisk > 0.32 && dDisk < 1.05 && Math.abs(ry) < 5.6) {
              const band = Math.abs(dDisk - 0.68);
              c = band < 0.08 ? WHITE : band < 0.17 ? QA.gld[3] : band < 0.26 ? QA.gld[2] : QA.vio[2];
              if (band < 0.14 && ((x + y) & 3) === 0) haloPts.push(x, y);
            }
            bg.d[y * n + x] = c;
          } else {
            // Event-horizon mirror counter with sleek vertical reflections & open dark flanks
            const dist = Math.abs(x - lSx), dyC = y - CY;
            if (y === CY) bg.d[y * n + x] = dist < 11 ? QA.gld[3] : dist < 20 ? QA.vio[2] : QA.vio[0];
            else if (y >= 47) bg.d[y * n + x] = QA.vd[0];
            else if (dist < 8 && (dyC % 2 === 1) && ((x + dyC) % 3 !== 0)) bg.d[y * n + x] = dyC < 4 ? QA.gld[2] : QA.vio[1];
            else if (dist < 15 && (dyC % 3 === 1) && (x % 2 === 0)) bg.d[y * n + x] = QA.vio[0];
            else bg.d[y * n + x] = dist < 14 && dyC < 6 ? QA.vd[1] : QA.vd[0];
          }
        }
        // Crisp distant starfield in dark corners
        const stars = [];
        for (let k = 0; k < 22; k++) {
          const sx0 = Math.floor(K.hash(k, 1, seed) * n), sy0 = Math.floor(K.hash(k, 2, seed) * (CY - 2));
          if (bg.d[sy0 * n + sx0] === QA.vd[0] || bg.d[sy0 * n + sx0] === QA.vd[1]) {
            bg.d[sy0 * n + sx0] = k % 3 === 0 ? QA.gld[3] : QA.vio[3];
            stars.push([sx0, sy0]);
          }
        }

        // Anti-grav obsidian & gold cake stand (levitating upper platter above plasma gap!)
        const L = K.layer(n);
        K.ell(L, lSx, CY + 0.5, 7.5, 2, (x, y, nx) => nx * lSide > 0.2 ? QA.gld[3] : nx * lSide > -0.3 ? QA.vio[2] : QA.vd[2]);
        for (let y = CY - 4; y < CY; y++) { const w = 2 + Math.round((y - (CY - 4)) * 0.6); for (let x = lSx - w; x <= lSx + w; x++) put(L, x, y, (x - lSx) * lSide > 0 ? QA.gld[2] : QA.vio[1]); }
        // Floating energy stabilizer ring in the anti-grav gap
        K.ell(L, lSx, CY - 6, 8.5, 1.5, (x, y, nx, ny) => Math.abs(nx * nx + ny * ny - 0.78) < 0.35 ? QA.gld[3] : 0);
        K.ell(L, lSx, yTopP + 1, 13.5, 2.7, (x, y, nx, ny) => ny > 0.35 ? QA.vio[1] : QA.gld[2]);
        K.ell(L, lSx, yTopP, 13.5, 2.7, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? QA.gld[3] : QA.vd[2]);
        const standS = grab(n, L, ink);

        // Gravity-core cosmic cake with glowing molten-gold accretion strata
        const QC = {
          sp: [QA.vd[1], QA.vio[0], QA.vio[1], QA.vio[2]],
          fi: [QA.gld[1], QA.gld[2], QA.gld[3]],
          fr: [QA.vio[1], QA.vio[2], QA.gld[2], QA.gld[3]],
          de: [QA.vio[0], QA.gld[2], WHITE],
        };
        const ch = 8, crx = 9, cyTop = yTopP - ch - 1;
        drawCake(L, lSx, cyTop, ch, crx, QC, lSide, seed, true, 'Gold Leaf');
        const cakeS = grab(n, L, ink);
        const sliceS = inked(cakeSlice(QC, 7, ch - 1), ink);
        // Floating plasma chalice companion
        cupOnSaucer(L, cupX, plY - 1, [QA.vd[2], QA.vio[1], QA.gld[2], QA.gld[3], WHITE], lSide, QA.gld[3]);
        const cupS = grab(n, L, ink);
        K.ell(bg, plX, plY + 1.5, 7.5, 2.4, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? QA.gld[3] : QA.vd[2]);

        const domePts = bakeDome(13.8, 19.5, lSide);
        const ripples = [];
        let t0 = -4, dragLift = 0, dragX = 0;
        return (t) => {
          for (const tp of g.input.taps()) { t0 = t - 0.1; ripples.push({ x: tp.x * n, y: tp.y * n, t0: t }); if (ripples.length > 5) ripples.shift(); }
          if (g.input.down && g.input.inside) {
            dragLift = lerp(dragLift, clamp((0.68 - g.input.y) * 26, 2, 13), 0.35);
            dragX = lerp(dragX, clamp((g.input.x - 0.5) * 12, -6, 6), 0.35);
          } else { dragLift *= 0.88; dragX *= 0.88; }
          if (t - t0 >= 12) t0 += 12 * Math.floor((t - t0) / 12);
          const c = t - t0;
          d.set(bg.d);
          // Twinkling stars + shimmering accretion photon glints
          for (let k = 0; k < stars.length; k++) if (((Math.floor(t * 5) + k) % 6) === 0) put(g, stars[k][0], stars[k][1], WHITE);
          const hp = Math.floor(t * 10);
          for (let k = 0; k < haloPts.length; k += 2) if ((((k >> 1) + hp) % 5) === 0) put(g, haloPts[k], haloPts[k + 1], WHITE);

          // Anti-grav core beam pulsing in the floating stand gap
          const beamW = (Math.floor(t * 8) & 1) ? 2 : 1;
          for (let y = yTopP + 2; y <= CY - 4; y++) for (let dx = -beamW; dx <= beamW; dx++) put(g, lSx + dx, y, dx === 0 ? WHITE : QA.gld[2]);

          const LM = 11, autoLift = c < 1.2 ? ease(c / 1.2) * LM : c < 3.6 ? LM : c < 4.8 ? (1 - ease((c - 3.6) / 1.2)) * LM : 0;
          const lift = Math.max(autoLift, dragLift), ldx = Math.round(-lSide * (autoLift / LM) * 2 + dragX);

          // Orbiting accretion photons (back half)
          const photons = [];
          for (let k = 0; k < 6; k++) {
            const ang = t * (1.8 + (k & 1) * 0.5) + k * (TAU / 6);
            const ox = Math.cos(ang) * (13.5 + (k % 3) * 1.5), oy = Math.sin(ang) * 4.2;
            photons.push({ x: lSx + ldx + ox * cs - oy * sn, y: qy - lift * 0.45 + ox * sn + oy * cs, z: Math.sin(ang), c: k & 1 ? QA.gld[3] : QA.vio[3] });
          }
          for (const ph of photons) if (ph.z < 0) star4(g, ph.x, ph.y, ph.c, 1);

          stamp(d, standS); stamp(d, cakeS);
          // Pulsing stellar core phenomenon right above the cake inside the cloche!
          const coreX = lSx + ldx, coreY = Math.round(cyTop - 4 - lift * 0.35);
          const pulse = Math.sin(t * 5);
          if (coreK === 'Pulsar Core') {
            star4(g, coreX, coreY, QA.gld[3], pulse > 0 ? 3 : 2);
            put(g, coreX - 1, coreY - 1, QA.vio[2]); put(g, coreX + 1, coreY + 1, QA.vio[2]);
            put(g, coreX + 1, coreY - 1, QA.gld[2]); put(g, coreX - 1, coreY + 1, QA.gld[2]);
          } else if (coreK === 'Eclipse Singularity') {
            K.ell(g, coreX, coreY, 3.2, 3.2, (x, y, nx, ny) => { const r2 = nx * nx + ny * ny; return r2 > 0.52 ? (r2 > 0.8 ? QA.vio[2] : WHITE) : QA.vd[0]; });
          } else {
            // Crown Flare: arcing golden plasma loops
            for (let k = 0; k < 5; k++) {
              const a = (k / 4) * Math.PI + Math.sin(t * 3 + k) * 0.15;
              const fx = Math.round(coreX + Math.cos(a) * 5.5), fy = Math.round(coreY + 2 - Math.sin(a) * 4.2);
              put(g, fx, fy, k === 2 ? WHITE : QA.gld[3]); put(g, fx, fy + 1, QA.vio[2]);
            }
            star4(g, coreX, coreY + 1, QA.gld[2], 1);
          }

          const sX0 = lSx + lSide * 2, sY0 = cyTop, sX1 = plX - 4, sY1 = plY - sliceS.h + 2;
          if (c >= 1.6 && c < 3.2) { const k = ease((c - 1.6) / 1.6); draw(g, sliceS, lerp(sX0, sX1, k), lerp(sY0, sY1, k) - Math.sin(k * Math.PI) * 6, 1e9, lSide < 0); }
          else if (c >= 3.2) draw(g, sliceS, sX1, sY1, 1e9, lSide < 0);
          stamp(d, cupS);
          steam(g, cupX, plY - 9, t, 1.1, 12, QA.gld[3], 0.72);
          stampDome(d, n, domePts, lSx + ldx, yTopP - lift, QA.gld[3], 0.85, WHITE, QA.vio[3], QA.vio[2], 0.1, 0.24, WHITE, QA.gld[2], QA.gld[3]);
          for (const ph of photons) if (ph.z >= 0) star4(g, ph.x, ph.y, ph.c, 1);
          // Tap gravitational-lens shock ripples
          for (let k = ripples.length - 1; k >= 0; k--) {
            const rp = ripples[k], age = t - rp.t0; if (age > 1.7) { ripples.splice(k, 1); continue; }
            const rad = age * 22;
            for (let a = 0; a < 24; a++) {
              const rx0 = Math.round(rp.x + Math.cos(a / 24 * TAU) * rad), ry0 = Math.round(rp.y + Math.sin(a / 24 * TAU) * rad);
              put(g, rx0, ry0, age < 0.35 ? WHITE : (a & 1 ? QA.gld[3] : QA.vio[2]));
            }
          }
        };
      }

      // ================= STANDARD CAKE STAND =================
      const rf = rareOf(g, 'Cake Stand', 'Sugar Lace Doily', 'Macaron Mouse');
      T(g, 'Rare Find', rf.label);
      const ink = hx('#1c1018');
      const LIGHT = {
        Lamp: { key: hx('#ffd890'), amb: hx('#1a3a44'), sky: null },
        Morning: { key: hx('#fff2d4'), amb: hx('#3a5470'), sky: pal('#7ab0dc #a4cce8 #d4e8f2') },
        Dusk: { key: hx('#ffb880'), amb: hx('#3a2a5a'), sky: pal('#5a4a8a #c47a8a #f4b48a') },
        Rainy: { key: hx('#ffd69a'), amb: hx('#24384e'), sky: pal('#344c66 #4c6882 #6c88a0') },
        Candlelight: { key: hx('#ffbe6a'), amb: hx('#181a34'), sky: pal('#101630 #1c2448 #2a3460') },
      }[lightK];
      const key = LIGHT.key, amb = LIGHT.amb;
      const WL = litRamp(CAFE_WALLS[wallK], key, amb, 0.08, 0.18), CT = litRamp(CAFE_TOPS[topK], key, amb, 0.15, 0.22);
      const C = CAKES[cakeK], STAND = litRamp(pal('#5a5c6e #9a9cac #ccccd4 #eceae6 #fffcf4'), key, amb, 0.1, 0.15), rim = RIMS[rimK];
      const CUP = litRamp(CUPC[cupPick], key, amb);
      const CY = 37, cupX = side > 0 ? 6 : n - 7, plX = side > 0 ? n - 10 : 9, plY = 44;
      const one = standK === 'Pedestal', three = standK === 'Three Tier';

      const bg = { n, d: new Uint32Array(n * n) };
      const lx = side > 0 ? n - 9 : 8;
      for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
        let c;
        if (y < 22) c = WL[1 + (Math.abs(x - lx) < 14 - y * 0.2 ? 1 : 0)];
        else if (y === 22) c = WL[4];
        else if (y === 23) c = WL[0];
        else { const b = (x + 2) % 8; c = b === 0 ? WL[0] : b === 1 ? WL[3] : y === 25 || y === CY - 2 ? WL[1] : WL[2]; }
        if (lightK === 'Candlelight' && y < CY) c = mix(c, amb, 0.35);
        bg.d[y * n + x] = c;
      }
      const wx0 = side > 0 ? n - 16 : 1, wx1 = wx0 + 14;
      if (LIGHT.sky) {
        const frame = pal('#4a3a30 #8a7460 #c4ac90');
        for (let y = 1; y <= 19; y++) for (let x = wx0; x <= wx1; x++) {
          const fr = x === wx0 || x === wx1 || y === 1 || y === 19 || x === ((wx0 + wx1) >> 1);
          bg.d[y * n + x] = fr ? frame[x === wx0 + (side > 0 ? 0 : 14) ? 0 : 2] : LIGHT.sky[y < 7 ? 0 : y < 13 ? 1 : 2];
        }
        if (lightK === 'Candlelight') {
          for (let k = 0; k < 7; k++) put(bg, wx0 + 2 + ((k * 3) % 11), 3 + ((k * 5) % 12), hx('#fff4c4'));
        }
        for (let x = wx0 - 1; x <= wx1 + 1; x++) { bg.d[20 * n + x] = frame[2]; bg.d[21 * n + x] = frame[0]; }
      } else {
        K.glow(bg, lx + 0.5, 6, 15, key, 4, 0.35);
        for (let y = 0; y < 2; y++) bg.d[y * n + lx] = ink;
        const shade = pal('#1e3a30 #2e5a48 #4a8068');
        for (let y = 2; y < 6; y++) for (let x = lx - 1 - (y - 2); x <= lx + 1 + (y - 2); x++) bg.d[y * n + x] = y === 2 ? shade[1] : (x - lx) * side < 0 ? shade[2] : shade[0];
        for (let x = lx - 3; x <= lx + 3; x++) bg.d[6 * n + x] = hx('#fff4d0');
        bg.d[7 * n + lx] = hx('#ffe6a0');
      }
      // Wall prop on dark side
      const ox = side > 0 ? 1 : n - 11;
      if (wallThing === 'Shelf') {
        for (let x = ox - 1; x <= ox + 10; x++) { bg.d[15 * n + x] = hx('#b88454'); bg.d[16 * n + x] = hx('#5a3420'); bg.d[17 * n + x] = mix(WL[1], amb, 0.4); }
        const cups = [[ox + 1, CUPC[1]], [ox + 5, CUPC[0]], [ox + 8, CUPC[2]]];
        for (const [cx0, cc] of cups) for (let y = 11; y < 15; y++) for (let x = cx0; x < cx0 + 3; x++) bg.d[y * n + x] = y === 11 ? cc[3] : x === cx0 ? cc[3] : x === cx0 + 2 ? cc[1] : cc[2];
        for (let y = 12; y < 14; y++) bg.d[y * n + ox + 4] = CUPC[1][1];
      } else if (wallThing === 'Menu') {
        const board = pal('#1a2420 #26342e #e8e4d4');
        for (let y = 4; y < 18; y++) for (let x = ox; x < ox + 10; x++) bg.d[y * n + x] = x === ox || x === ox + 9 || y === 4 || y === 17 ? hx('#7a5430') : board[(x + y * 3) % 11 ? 1 : 0];
        for (let r = 0; r < 5; r++) { const len = 3 + Math.floor(K.hash(r, 2, seed) * 5); for (let x = ox + 2; x < ox + 2 + len; x++) if (K.hash(x, r, seed) > 0.18) bg.d[(6 + r * 2) * n + x] = mix(board[2], WL[2], r === 0 ? 0 : 0.3); }
      } else if (wallThing === 'Mirror') {
        const mf = hx('#c89c4c');
        for (let y = 4; y < 19; y++) for (let x = ox + 1; x < ox + 10; x++) {
          const dx = x - (ox + 5), dy = y - 8;
          if (y < 8 && dx * dx + dy * dy > 18) continue;
          const rimM = x === ox + 1 || x === ox + 9 || y === 18 || (y < 8 && dx * dx + dy * dy > 12);
          bg.d[y * n + x] = rimM ? mf : ((x + y) % 5 === 0 ? mix(WL[4], key, 0.45) : mix(WL[2], key, 0.15));
        }
      } else {
        const art = [hx('#e6c890'), hx('#c86a4a'), hx('#4a7a5a'), hx('#2e4a5a')];
        for (let y = 5; y < 17; y++) for (let x = ox; x < ox + 9; x++) {
          const fr = x === ox || x === ox + 8 || y === 5 || y === 16;
          bg.d[y * n + x] = fr ? hx('#c49a5a') : y > 12 - Math.round(Math.sin(x * 0.9 + seed) * 1.2) ? art[2] : (x - ox - 5) ** 2 + (y - 9) ** 2 < 5 ? art[1] : y > 10 ? art[3] : art[0];
        }
      }
      // Counter
      for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
        let k = 2;
        if (topK === 'Oak' || topK === 'Walnut') { if ((y - CY) % 4 === 3) k = 1; }
        else if (topK === 'Marble') { const v = Math.sin(x * 0.3 + y * 0.6 + Math.sin(y * 0.4 + seed) * 2); if (Math.abs(v) < 0.06) k = 1; }
        else if ((x * 3 + y * 7 + seed) % 23 === 0) k = 3;
        if (y === CY) k = 4;
        const pool = Math.abs(x - lx + side * (y - CY) * 0.8) < 12 - (y - CY) * 0.3;
        if (pool && k < 4) k++;
        if (y >= 47) k = y === 47 ? 3 : 0;
        bg.d[y * n + x] = CT[k];
      }
      for (let x = 0; x < n; x++) bg.d[(CY - 1) * n + x] = WL[0];
      const cast = (x0, x1, y, len) => { for (let x = x0; x <= x1; x++) for (let k = 0; k < len; k++) shadowAt(bg, x - side * Math.round(k * 1.2), y - (k >> 1), amb); };
      cast(sx - 7, sx + 7, CY + 1, 4);
      cast(cupX - 5, cupX + 5, plY - 1, 2);

      // Stand: Two Tier, Pedestal, or Three Tier
      const L = K.layer(n), yLow = three ? 32 : 30, yMid = 24, yTopP = one ? 27 : three ? 16 : 19;
      K.ell(L, sx, CY + 0.5, 6.5, 1.8, (x, y, nx, ny) => ny < -0.3 ? STAND[3] : nx * side > 0.2 ? STAND[3] : STAND[2]);
      const stemTop = one ? yTopP + 2 : yLow + 2;
      for (let y = stemTop; y < CY; y++) { const w = 1 + Math.round((y - stemTop) / Math.max(1, CY - stemTop) * 2.5); for (let x = sx - w; x < sx + w; x++) put(L, x, y, (x + 0.5 - sx) * side > w * 0.3 ? STAND[3] : (x + 0.5 - sx) * side < -w * 0.4 ? STAND[1] : STAND[2]); }
      const plate = (L0, py, rx, ry) => {
        K.ell(L0, sx, py + 1, rx, ry, (x, y, nx, ny) => ny > 0.35 ? (ny > 0.7 ? STAND[1] : rim) : STAND[2]);
        K.ell(L0, sx, py, rx, ry, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? (ny > 0 ? STAND[4] : STAND[2]) : nx * side > 0.3 && ny < 0 ? STAND[4] : STAND[3]);
      };
      if (!one) {
        plate(L, yLow, 16, 3);
        if (three) plate(L, yMid, 12.5, 2.3);
        for (let y = yTopP + 1; y < yLow; y++) { put(L, sx - 1, y, side > 0 ? STAND[2] : STAND[3]); put(L, sx, y, side > 0 ? STAND[3] : STAND[2]); }
      }
      const lowS = [];
      const pickSlots = nLow === 4 ? [-13, -6, 1, 8] : nLow === 3 ? [-13, -5, 7] : [-11, 5];
      if (!one) pickSlots.forEach((o, k) => { const s = inked(cakeSlice(CAKES[lowFl[k]], 6, 5), ink); lowS.push({ s, x: sx + o - 1, y: yLow - 7 + (k & 1), flip: (k & 1) === 1 }); });
      if (three) {
        // Petite macarons on middle tier
        for (const o of [-9, -3, 3, 8]) {
          const mc = CAKES[lowFl[Math.abs(o) % 4]].de;
          rect(L, sx + o - 1, yMid - 3, 4, 2, mc[1]); put(L, sx + o, yMid - 3, mc[2]); rect(L, sx + o - 1, yMid - 1, 4, 1, C.fr[3]);
        }
      }
      const standS = grab(n, L, ink);
      plate(L, yTopP, one ? 13 : three ? 9.5 : 11, one ? 2.6 : 2.1);
      const topPlateS = grab(n, L, ink);
      const crx = one ? 10 : three ? 7 : 8, ch = (tall ? 8 : 6) + (one ? 2 : three ? -1 : 0), cyTop = yTopP - ch - 1;
      drawCake(L, sx, cyTop, ch, crx, C, side, seed, true, garnishK);
      const cakeS = grab(n, L, ink);
      const sliceS = inked(cakeSlice(C, 7, Math.max(5, ch - 1)), ink);

      // Counter companion
      if (compK === 'Coffee') cupOnSaucer(L, cupX, plY - 1, CUP, side, hx('#3e2014'));
      else if (compK === 'Teapot') teapotOnCounter(L, cupX + side, plY, CUP, side);
      else if (compK === 'Bud Vase') budVase(L, cupX + side, plY - 1, CUP, side, C.de);
      else serviceBell(L, cupX + side, plY - 1, pal('#5a3e14 #9e7024 #d8a43c #f6d478 #fff6c8'), side);
      const compS = grab(n, L, ink);

      const PL = litRamp(pal('#6a6a7a #a8a6b0 #d8d4d4 #f2eee8 #fffcf6'), key, amb);
      K.ell(bg, plX - side, plY + 2.5, 8, 2.6, mix(CT[1], amb, 0.4));
      K.ell(bg, plX, plY + 1.5, 8, 2.6, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.8 ? (ny > 0 ? PL[1] : PL[3]) : r > 0.62 ? rim : PL[3]; });

      const domePts = bakeDome(one ? 13.5 : three ? 10.5 : 11.5, (tall ? 17 : 15) + (one ? 3 : three ? -2 : 0), side);
      const glassRim = hx('#dceef0'), glassHi = hx('#fbfffc'), glassTint = hx('#bfe4e2');
      const drawDome = (lift, dx) => stampDome(d, n, domePts, sx + dx, yTopP - lift, glassRim, 0.75, glassHi, glassRim, glassTint, 0.06, 0.3, glassHi, glassRim, glassRim);

      const PER = 12, steamPh = K.hash(seed, 3) * 3;
      let t0 = -4, dragLift = 0, dragX = 0, bellRing = -9, tapSeq = 0;
      const crumbs = [], sparkles = [];
      const fork = pal('#5a5e6e #a8aebe #e6eaf2');

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = Math.round(tp.x * n), ty = Math.round(tp.y * n);
          if (Math.hypot(tx - plX, ty - plY) < 11) {
            // Instant fork bite!
            t0 = t - 8.55;
          } else if (Math.hypot(tx - cupX, ty - plY) < 10) {
            bellRing = t;
          } else {
            t0 = t - 0.15;
          }
          // Immediate sugar & berry sparkle burst right at tap
          for (let k = 0; k < 7; k++) {
            const a = (k / 7) * TAU + K.hash(tapSeq, k, seed);
            sparkles.push({ x: tx, y: ty, vx: Math.cos(a) * 11, vy: Math.sin(a) * 9 - 5, col: k % 3 === 0 ? C.de[2] : WHITE, t0: t });
          }
          if (sparkles.length > 28) sparkles.splice(0, sparkles.length - 28);
        }
        if (g.input.down && g.input.inside) {
          dragLift = lerp(dragLift, clamp((0.68 - g.input.y) * 26, 2, 15), 0.38);
          dragX = lerp(dragX, clamp((g.input.x - 0.5) * 14, -7, 7), 0.38);
          sparkles.push({ x: Math.round(g.input.x * n), y: Math.round(g.input.y * n), vx: (K.hash(Math.floor(t * 24), 1, seed) - 0.5) * 6, vy: 5, col: hx('#fff6dc'), t0: t });
          if (sparkles.length > 28) sparkles.shift();
        } else { dragLift *= 0.88; dragX *= 0.88; }

        if (t - t0 >= PER) t0 += PER * Math.floor((t - t0) / PER);
        const c = t - t0;
        d.set(bg.d);

        // Weather / atmospheric light details
        if (lightK === 'Rainy') {
          for (let k = 0; k < 6; k++) {
            const rx0 = wx0 + 2 + ((k * 3 + seed) % 11), ry0 = 2 + Math.floor((t * 16 + k * 7) % 16);
            put(g, rx0, ry0, hx('#c2ddf0')); put(g, rx0, ry0 + 1, hx('#8cb4d0'));
          }
        } else if (lightK === 'Morning') {
          // Drifting dust motes in morning beam
          for (let k = 0; k < 4; k++) {
            const mx = Math.round(lx - side * (4 + ((t * 2 + k * 5) % 14))), my = Math.round(6 + ((t * 1.5 + k * 6) % 24));
            if (mx >= 0 && mx < n && my < CY) d[my * n + mx] = mix(d[my * n + mx], hx('#fff8de'), 0.45);
          }
        }

        stamp(d, standS);
        for (const s of lowS) draw(g, s.s, s.x, s.y, 1e9, s.flip);
        stamp(d, topPlateS); stamp(d, cakeS);

        // Rare chase: flickering birthday candle on top of cake
        if (garnishK === 'Birthday Candle') {
          const cx0 = sx - side * 2, cy0 = cyTop - 4;
          for (let yy = cy0; yy < cyTop; yy++) put(g, cx0, yy, (yy & 1) ? hx('#f8e4d4') : hx('#e86878'));
          const fl = Math.floor(t * 10) & 1;
          put(g, cx0, cy0 - 1, hx('#fff6b8')); put(g, cx0 + (fl ? 0 : side), cy0 - 2, hx('#ffaa38'));
        }

        const LM = one ? 16 : 12;
        const autoLift = c < 1.2 ? ease(c / 1.2) * LM : c < 3.6 ? LM : c < 4.8 ? (1 - ease((c - 3.6) / 1.2)) * LM : 0;
        const lift = Math.max(autoLift, dragLift);
        const ldx = Math.round(-side * (autoLift / LM) * 3 + dragX);

        const sX0 = sx + side * 3 - (side > 0 ? 0 : sliceS.w - 1) - 1, sY0 = cyTop - 1;
        const sX1 = plX - 4, sY1 = plY - sliceS.h + 2;
        let sxp = null, syp = 0, bites = 0;
        if (c >= 1.6 && c < 3.2) { const k = ease((c - 1.6) / 1.6); sxp = lerp(sX0, sX1, k); syp = lerp(sY0, sY1, k) - Math.sin(k * Math.PI) * 6; }
        else if (c >= 3.2) { sxp = sX1; syp = sY1; bites = c < 8.5 ? 0 : c < 9.5 ? 1 : c < 10.5 ? 2 : 3; }

        crumbs.length = 0;
        if (c > 2.2) for (let k = 0; k < 2; k++) {
          const t1 = c - 2.2 - k * 0.5; if (t1 < 0) continue;
          const kk = (2.2 + k * 0.5 - 1.6) / 1.6, e2 = ease(kk), cx0 = lerp(sX0, sX1, e2) + 3 + k * 2, cy0 = lerp(sY0, sY1, e2) - Math.sin(e2 * Math.PI) * 6 + sliceS.h - 1;
          crumbs.push([Math.round(cx0 + side * t1 * 2), Math.round(Math.min(plY + 1 + k, cy0 + 70 * t1 * t1))]);
        }
        if (sxp !== null) {
          const cut = bites * 2, flip = side < 0;
          for (let r = 0; r < sliceS.h; r++) for (let q = 0; q < sliceS.w; q++) {
            const qq = flip ? sliceS.w - 1 - q : q; if (qq >= sliceS.w - cut - (bites ? 1 : 0)) continue;
            const col = sliceS.c[r * sliceS.w + qq]; if (!col) continue;
            const x = Math.round(sxp) + q, y = Math.round(syp) + r; if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = col;
          }
          if (bites && bites < 3) for (let r = 1; r < sliceS.h - 1; r++) { const q = sliceS.w - cut - 1, x = Math.round(sxp) + (flip ? sliceS.w - 1 - q : q), y = Math.round(syp) + r; put(g, x, y, ink); }
          if (c < 3.4) {
            const bx = Math.round(sxp), by = Math.round(syp) + sliceS.h - 1;
            for (let x = bx; x < bx + sliceS.w; x++) put(g, x, by, fork[2]);
            const hx0 = side > 0 ? bx + sliceS.w : bx - 1;
            for (let k = 0; k < 9; k++) { put(g, hx0 + side * k, by - (k >> 2), k < 2 ? fork[1] : hx('#6a3a22')); put(g, hx0 + side * k, by - (k >> 2) + 1, k < 2 ? fork[0] : hx('#3e1e12')); }
          }
        }
        if (c > 7.8 && c < 11.2) {
          const ph = ((c - 7.8) % 1), dip = ph < 0.5 ? ease(ph * 2) : 1 - ease((ph - 0.5) * 2);
          const fx = sX1 + (side > 0 ? sliceS.w - 2 - bites * 2 : -bites * 2 + 1) + side * 2, fy = Math.round(plY - 9 + dip * 5);
          for (let k = 0; k < 8; k++) put(g, fx + side * Math.round(k * 0.6), fy - k, k < 3 ? fork[2] : fork[1]);
          put(g, fx - 1, fy, fork[2]); put(g, fx + 1, fy, fork[2]); put(g, fx - 1, fy + 1, fork[1]); put(g, fx + 1, fy + 1, fork[1]); put(g, fx, fy + 1, fork[1]);
        }
        for (const [x, y] of crumbs) { put(g, x, y, C.sp[2]); put(g, x + 1, y, C.sp[1]); }

        stamp(d, compS);
        if (compK === 'Coffee' || compK === 'Teapot') {
          const boost = (t - bellRing < 1.5) ? 1.5 : 1;
          steam(g, compK === 'Teapot' ? cupX + side * 6 : cupX, plY - 9, t * boost, steamPh, 14, hx('#f4fff8'), 0.72);
        } else if (compK === 'Service Bell' && t - bellRing < 1.4) {
          const rad = (t - bellRing) * 10;
          for (let a = -2; a <= 2; a++) put(g, Math.round(cupX + side + Math.sin(a * 0.5) * rad), Math.round(plY - 6 - Math.cos(a * 0.5) * rad * 0.7), hx('#fff4b8'));
        }
        drawDome(lift, ldx);
        // Sugar/berry sparkles
        for (let k = sparkles.length - 1; k >= 0; k--) {
          const sp = sparkles[k], age = t - sp.t0;
          if (age > 1.8) { sparkles.splice(k, 1); continue; }
          const px = Math.round(sp.x + sp.vx * age), py = Math.round(Math.min(plY + 2, sp.y + sp.vy * age + 14 * age * age));
          put(g, px, py, sp.col);
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Sugar Lace Doily: scalloped white-and-gold lace doily under stand foot + twinkling sugar prism glints
          const laceW = hx('#fff9ef'), laceG = hx('#f0c868');
          for (let dx1 = -10; dx1 <= 10; dx1++) {
            const lx1 = sx + dx1, ly1 = CY + 2 + ((Math.abs(dx1) & 1) ? 1 : 0);
            if (Math.abs(dx1) >= 6 || ly1 > CY + 2) {
              put(g, lx1, ly1, (dx1 & 1) ? laceW : laceG);
              put(g, lx1, ly1 + 1, mix(laceW, CT[1], 0.45));
            }
          }
          // scalloped lace rim around serving plate
          for (let k = -9; k <= 9; k += 2) put(g, plX + k, plY + 4 - (Math.abs(k) > 5 ? 1 : 0), laceW);
          // gentle sugar-crystal twinkle on dome & doily
          if ((Math.floor(t * 4) % 3) === 0) star4(g, sx + side * 8, yTopP - 10 - lift * 0.7, hx('#ffeaa8'), 1);
          if ((Math.floor(t * 4 + 1) % 3) === 0) put(g, sx - side * 9, CY + 2, WHITE);
        } else if (rf.tier === 2) {
          // Secret · Macaron Mouse: adorable café mouse in a white chef toque peeking on counter, nibbling a pink macaron!
          const mx = clamp(sx - side * 12, 5, n - 7), my = CY + 5;
          const bob = (Math.floor(t * 5) % 4 === 0) ? -1 : 0;
          const mFur = hx('#a89aa4'), mHi = hx('#d2c6ce'), mEar = hx('#f0a4b2'), mMac = hx('#f47ea0'), mCr = hx('#fff4e4');
          // curving tail
          put(g, mx - side * 3, my + 2, mEar); put(g, mx - side * 4, my + 1 + ((Math.floor(t * 4) & 1)), mEar);
          // round body + outline
          rect(g, mx - 2, my - 1, 5, 4, mFur);
          put(g, mx - 1, my - 1, mHi); put(g, mx, my, mHi);
          // ears (twitching)
          put(g, mx - 2, my - 2 + bob, mFur); put(g, mx - 1, my - 2, mEar);
          put(g, mx + 2, my - 2, mFur); put(g, mx + 1, my - 2, mEar);
          // tiny white chef toque on top of head!
          rect(g, mx - 1, my - 5 + bob, 3, 2, WHITE);
          put(g, mx, my - 6 + bob, WHITE);
          rect(g, mx - 1, my - 3 + bob, 3, 1, hx('#e6dfd6'));
          // bright dark eye & pink nose
          put(g, mx + side, my, ink);
          put(g, mx + side * 2, my + 1, mEar);
          // pastel pink macaron held in tiny paws (nibble animation)
          const macX = mx + side * 3, macY = my + 1 + ((Math.floor(t * 7) & 1) ? 0 : 1);
          rect(g, macX - 1, macY - 1, 3, 1, mMac);
          rect(g, macX - 1, macY, 3, 1, mCr);
          rect(g, macX - 1, macY + 1, 3, 1, mMac);
        }
      };
    },
  });

  // ---------------------------------------------------------------------------------------------------------
  // Milkshake Bar
  // ---------------------------------------------------------------------------------------------------------
  const SHAKES = {
    Strawberry: pal('#6e2440 #a84462 #dc7088 #f4a0b0 #ffd0d4'),
    Chocolate: pal('#36180e #5a2c1c #80462c #a46846 #c88e6c'),
    Vanilla: pal('#7e6a48 #b49c70 #dcc696 #f0e0ba #fff6de'),
    Mint: pal('#285e4c #42886c #6eb292 #9ed6b8 #d2f2e0'),
    Banana: pal('#7e6818 #b89c34 #e4cc62 #f4e294 #fff6c8'),
    Blueberry: pal('#342a62 #52448e #7c6cb8 #a89cd8 #d4ccee'),
    Neapolitan: pal('#6e2440 #a84462 #dc7088 #f4a0b0 #ffd0d4'),
    'Matcha Swirl': pal('#2a4e26 #48783e #72a45c #a2cc84 #d6ecc0'),
  };
  const DINER_WALLS = { Mint: pal('#2e5450 #42706a #5e8e86 #84b0a4 #b0d2c4'), Pink: pal('#5e3444 #7e4c5e #a06a7c #c290a0 #e2b8c2'), Butter: pal('#6a5630 #8c7444 #b0965c #d0b67a #ead6a2'), Blue: pal('#2c4262 #405c80 #5a7a9e #82a0bc #aec6da') };
  const FORMICA = { Red: pal('#4a1016 #761c22 #a42c30 #cc4a46 #ec7c6c'), Mint: pal('#28524a #3e7868 #5c9e88 #88c2a8 #bce2cc'), Cream: pal('#6a5c46 #988668 #c4b08c #e0d0ac #f6ead0'), Pearl: pal('#3e4256 #5c6278 #82889e #aab0c2 #d2d6e0') };
  const STEEL = pal('#2a2e3e #4c5266 #7c8498 #b2b8c6 #e2e6ec #fffaf2');
  const CREAM = pal('#a08e86 #cfc0b2 #ebdccc #f8eee0 #fff8ec');

  add({
    name: 'Milkshake Bar', countTraits: ["Glass","Topping","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to sip, pop fizzy bubbles, or turbo-whirr the blender; hold and drag to bend the straw and swirl the shake.',
    recipe: 'A frosty milkshake on a diner counter with whipped cream, cherry and striped straw across classic counter, soda fountain, double-date and corner-booth scenes. The blender whirs, bubbles rise on every sip; tap to sip and fizz, hold and drag to steer the straw and stir.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Milkshake Bar', ['Neon Arcade', 'Crystal Fountain', 'Solar Spire']);
      R(); R();
      const shakeK = choose(g, R, 'Strawberry', [['Strawberry', 22], ['Chocolate', 18], ['Vanilla', 15], ['Mint', 14], ['Banana', 11], ['Blueberry', 10], ['Neapolitan', 6], ['Matcha Swirl', 4]]);
      const wallK = choose(g, R, 'Mint', [['Mint', 28], ['Pink', 24], ['Butter', 24], ['Blue', 24]]);
      const topK = choose(g, R, 'Red', [['Red', 30], ['Mint', 24], ['Cream', 23], ['Pearl', 23]]);
      const glassK = choose(g, R, 'Tall', [['Tall', 34], ['Tulip', 26], ['Tumbler', 22], ['Mason Jar', 18]]);
      const toppingK = choose(g, R, 'Cherry', [['Cherry', 32], ['Sprinkles', 22], ['Wafer', 20], ['Twin Cherries', 14], ['Umbrella', 12]]);
      const lightK = choose(g, R, 'Noon', [['Noon', 34], ['Sunset', 24], ['Late', 24], ['Neon Rain', 18]]);
      const sceneK = choose(g, R, 'Classic', [['Classic', 32], ['Double Date', 26], ['Soda Fountain', 22], ['Booth', 20]]);
      const backK = choose(g, R, wallK === 'Pink' ? 'Strawberry' : shakeK, [['Strawberry', 18], ['Chocolate', 18], ['Vanilla', 16], ['Mint', 16], ['Banana', 16], ['Blueberry', 16]]);
      const flipL = g.home ? false : R.bool(0.5);
      const gx = g.home ? 24 : sceneK === 'Double Date' ? 19 : sceneK === 'Booth' ? (flipL ? 31 : 19) : R.int(22, 27);
      const lean = g.home ? 1 : R.sign();
      const seed = R.int(1, 999);
      const strawPick = g.home ? 0 : R.int(0, 3);
      const enaPick = g.home ? 0 : R.int(0, 2);

      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (!leg) {
        T(g, 'Shake', shakeK);
        T(g, 'Glass', glassK);
        T(g, 'Topping', toppingK);
        T(g, 'Scene', sceneK);
        T(g, 'Light', lightK);
      }

      // ================= LEGENDARY 0: NEON ARCADE =================
      if (leg && leg.id === 0) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const neonK = wpick(LR, [['Hot Magenta', 34], ['Electric Cyan', 33], ['Laser Gold', 33]]);
        const signK = wpick(LR, [['Open Bar', 34], ['Palm Wave', 33], ['Starburst', 33]]);
        const gridK = wpick(LR, [['Perspective', 34], ['Checker Glow', 33], ['Chrome Wave', 33]]);
        const lgx = LR.int(22, 27), lLean = LR.sign();
        T(g, 'Neon', neonK); T(g, 'Sign', signK); T(g, 'Grid', gridK); T(g, 'Mood', 'Midnight Arcade');

        const NE = {
          'Hot Magenta': { p: pal('#3a0a36 #88166c #dc2c98 #ff70c8 #ffd6f0'), s: hx('#36e4ff'), bg: pal('#0c071c #160c30 #241448'), grid: hx('#9c28b0') },
          'Electric Cyan': { p: pal('#0a2842 #145c86 #28a8d8 #74e4ff #d8faff'), s: hx('#ff4ca8'), bg: pal('#071022 #0e1c38 #182c52'), grid: hx('#2488b8') },
          'Laser Gold': { p: pal('#421e0a #8c4212 #de801c #ffbe48 #fff2b0'), s: hx('#c458ff'), bg: pal('#120a1c #201230 #321c48'), grid: hx('#c46824') },
        }[neonK];
        const CY = 30, FY = 43, ink = hx('#0b0716');
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < CY) {
            bg.d[y * n + x] = NE.bg[y < 10 ? 0 : y < 22 ? 1 : 2];
            if (y === 14) bg.d[y * n + x] = NE.s;
            if (y === 13 || y === 15) bg.d[y * n + x] = mix(NE.bg[1], NE.s, 0.35);
          } else if (y < FY) {
            const dy = (y - CY + 1) / (FY - CY);
            let on = false;
            if (gridK === 'Perspective') {
              const px = ((x - 25) / (0.35 + dy * 1.4));
              on = Math.abs(px - Math.round(px / 5) * 5) < 0.45 || y === CY + 2 || y === CY + 6 || y === CY + 11;
            } else if (gridK === 'Checker Glow') {
              on = (((x >> 2) + ((y - CY) >> 1)) & 1) === 0;
            } else {
              on = Math.abs(Math.sin(x * 0.28 + y * 0.35)) > 0.85;
            }
            bg.d[y * n + x] = on ? mix(NE.bg[2], NE.grid, gridK === 'Checker Glow' ? 0.55 : 0.9) : NE.bg[0];
          } else {
            bg.d[y * n + x] = y === FY ? NE.s : y === FY + 1 ? NE.p[2] : (x % 4 === 0 ? NE.bg[2] : NE.bg[0]);
          }
        }
        // Back wall neon motif
        const sx0 = lgx < 25 ? 38 : 11;
        if (signK === 'Open Bar') {
          rect(bg, sx0 - 7, 3, 15, 8, NE.bg[0]);
          for (let x = sx0 - 7; x <= sx0 + 7; x++) { put(bg, x, 3, NE.s); put(bg, x, 10, NE.s); }
          for (let y = 3; y <= 10; y++) { put(bg, sx0 - 7, y, NE.s); put(bg, sx0 + 7, y, NE.s); }
          for (let k = -4; k <= 4; k += 2) { put(bg, sx0 + k, 6, NE.p[4]); put(bg, sx0 + k, 7, NE.p[3]); }
        } else if (signK === 'Palm Wave') {
          for (let y = 6; y <= 13; y++) put(bg, sx0 + Math.round((y - 10) * 0.2), y, NE.p[3]);
          for (const [dx, dy] of [[-4, -1], [-3, -2], [-2, -1], [2, -1], [3, -2], [4, -1], [-2, 1], [2, 1]]) put(bg, sx0 + dx, 6 + dy, NE.s);
        } else {
          star4(bg, sx0, 7, NE.s, 4);
          star4(bg, sx0 - 6, 5, NE.p[3], 2); star4(bg, sx0 + 6, 9, NE.p[3], 2);
        }
        K.glow(bg, lgx, 22, 16, NE.p[2], 3, 0.25);

        const gTop = 12, gBot = 35;
        const prof = y => 3.2 + 4.6 * Math.pow((gBot - y) / (gBot - gTop), 0.78);
        const bowl = new Uint8Array(n * n);
        for (let y = gTop; y <= gBot; y++) { const r = prof(y); for (let x = Math.round(lgx - r); x < Math.round(lgx + r); x++) bowl[y * n + x] = 1; }
        const L = K.layer(n);
        for (let y = gBot + 1; y <= FY - 3; y++) { put(L, lgx - 1, y, NE.s); put(L, lgx, y, NE.p[3]); }
        K.ell(L, lgx, FY - 2, 6, 1.6, (x, y, nx) => nx < 0 ? WHITE : NE.s);
        const footS = grab(n, L, ink);
        for (const [cy, rx, ry, ox] of [[11, 8.4, 2.4, 0], [8.5, 6.8, 2.3, -0.5], [6, 4.8, 2, 0.5], [4, 2.5, 1.5, 0]]) {
          K.ell(L, lgx + ox, cy, rx, ry, (x, y, nx, ny) => ny > 0.45 ? NE.p[1] : nx < -0.25 ? WHITE : NE.p[4]);
        }
        const creamS = grab(n, L, ink);
        K.ell(L, lgx, 2.5, 2.2, 2.2, (x, y, nx) => nx < 0 ? WHITE : NE.s);
        const topS = grab(n, L, ink);

        const bubbles = [], rings = [];
        let sipT = -9, bend = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            sipT = t;
            rings.push({ x: tp.x * n, y: tp.y * n, t0: t });
            if (rings.length > 5) rings.shift();
          }
          if (g.input.down && g.input.inside) bend = lerp(bend, clamp((g.input.x - 0.5) * 14, -7, 7), 0.4);
          else bend *= 0.88;
          const autoSip = Math.floor(t / 3.8), sipStart = Math.max(sipT, autoSip * 3.8 + 1.0);
          const ts = t - sipStart, sipping = ts >= 0 && ts < 1.6;
          d.set(bg.d);
          // Neon plasma blender on side
          const bx = lgx < 25 ? 40 : 9, sw = Math.floor(t * 14);
          for (let y = CY - 15; y < CY - 4; y++) for (let x = bx - 3; x <= bx + 3; x++) {
            const e = x === bx - 3 || x === bx + 3;
            put(g, x, y, e ? NE.s : ((y + x + sw) & 3) === 0 ? NE.p[4] : NE.p[2]);
          }
          rect(g, bx - 4, CY - 4, 9, 5, NE.bg[2]);
          put(g, bx, CY - 2, (sw & 2) ? WHITE : NE.s);
          // Main neon milkshake glass
          stamp(d, footS);
          for (let y = gTop; y <= gBot; y++) for (let x = lgx - 9; x <= lgx + 9; x++) {
            const i = y * n + x; if (!bowl[i]) continue;
            const e = !bowl[i - 1] || !bowl[i + 1] || y === gBot;
            const r = prof(y), u = (x + 0.5 - lgx) / r;
            const scan = ((y + Math.floor(t * 8)) % 4 === 0);
            let c = e ? NE.s : u < -0.5 ? NE.p[4] : scan ? NE.p[3] : NE.p[2];
            if (!e && u > -0.7 && u < -0.52 && y > gTop + 2 && y < gBot - 2) c = WHITE;
            d[i] = c;
          }
          if ((sipping || Math.abs(bend) > 0.5) && bubbles.length < 10) bubbles.push({ t0: t, x: lgx - 2 + Math.floor(K.hash(Math.floor(t * 16), bubbles.length, seed) * 5) });
          for (let k = bubbles.length - 1; k >= 0; k--) {
            const b = bubbles[k], age = t - b.t0; if (age > 2.2) { bubbles.splice(k, 1); continue; }
            const yy = Math.round(gBot - 2 - age * 11); if (yy < gTop + 1) { bubbles.splice(k, 1); continue; }
            put(g, b.x, yy, WHITE); put(g, b.x + 1, yy, NE.s);
          }
          // Glowing bendable straw
          const s0x = lgx + lLean * 3, s0y = 9, s1x = lgx + lLean * 13 + bend, s1y = -1;
          for (let k = 0; k <= 16; k++) {
            const px = Math.round(lerp(s0x, s1x, k / 16)), py = Math.round(lerp(s0y, s1y, k / 16));
            put(g, px, py, ((k >> 1) & 1) ? NE.s : WHITE); put(g, px + 1, py, NE.p[3]);
          }
          stamp(d, creamS); stamp(d, topS);
          for (let k = rings.length - 1; k >= 0; k--) {
            const rp = rings[k], age = t - rp.t0; if (age > 1.6) { rings.splice(k, 1); continue; }
            const rad = age * 18;
            for (let a = 0; a < 20; a++) put(g, Math.round(rp.x + Math.cos(a / 20 * TAU) * rad), Math.round(rp.y + Math.sin(a / 20 * TAU) * rad), age < 0.4 ? WHITE : NE.s);
          }
        };
      }

      // ================= LEGENDARY 1: CRYSTAL FOUNTAIN =================
      if (leg && leg.id === 1) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const elixK = wpick(LR, [['Rose Quartz', 34], ['Aurora Frost', 33], ['Amethyst Mist', 33]]);
        const backK2 = wpick(LR, [['Ice Arch', 34], ['Aurora Curtain', 33], ['Frost Mirror', 33]]);
        const facK = wpick(LR, [['Diamond Cut', 34], ['Spiral Flute', 33], ['Royal Goblet', 33]]);
        const lgx = LR.int(23, 27), lLean = LR.sign();
        T(g, 'Elixir', elixK); T(g, 'Backdrop', backK2); T(g, 'Facet', facK); T(g, 'Vessel', 'Cut Crystal');

        const CRX = {
          'Rose Quartz': { ice: pal('#142038 #203658 #365884 #6c9cc4 #b8dcf4'), elix: pal('#5c1e42 #9e3e6e #dc72a4 #f8b2d2 #ffeaf4'), acc: hx('#ff94c8') },
          'Aurora Frost': { ice: pal('#0c1e30 #163650 #265a7a #569cb8 #a8e4f2'), elix: pal('#164a5c #2a869a #56c6d0 #a4f0f0 #e8ffff'), acc: hx('#8ef8ec') },
          'Amethyst Mist': { ice: pal('#161634 #242654 #3e4082 #7478b8 #c2c6f0'), elix: pal('#3a1c64 #6c3aa8 #a46ee0 #d4b0fa #f6ecff'), acc: hx('#d49eff') },
        }[elixK];
        const CY = 32, FY = 44, ink = hx('#0e1428');
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < CY) {
            let c = CRX.ice[y < 10 ? 0 : y < 22 ? 1 : 2];
            if (backK2 === 'Ice Arch') {
              const ax = Math.abs(x - lgx);
              if (Math.abs(ax - 17) < 1 || (y < 12 && Math.abs(Math.hypot(ax, 12 - y) - 17) < 1.2)) c = CRX.ice[4];
            } else if (backK2 === 'Frost Mirror') {
              if (x > 6 && x < n - 7 && y > 3 && y < CY - 2) c = ((x + y) % 7 === 0) ? CRX.ice[4] : CRX.ice[2];
              if (x === 6 || x === n - 7 || y === 3) c = WHITE;
            }
            bg.d[y * n + x] = c;
          } else {
            // Frozen marble slab with faceted reflections
            const f = ((x * 2 + y * 3) % 13 === 0);
            bg.d[y * n + x] = y === CY ? WHITE : y >= FY ? CRX.ice[0] : f ? CRX.ice[4] : CRX.ice[2];
          }
        }
        // Icicle chandeliers along ceiling
        for (let x = 3; x < n - 2; x += 6) {
          const len = 3 + ((x * 5 + seed) % 6);
          for (let y = 0; y < len; y++) put(bg, x, y, y < len - 1 ? CRX.ice[4] : WHITE);
        }

        const gTop = 12, gBot = 35;
        const prof = y => {
          const v = (gBot - y) / (gBot - gTop);
          if (facK === 'Royal Goblet') return 3.4 + 4.8 * Math.sin(v * 2.5);
          if (facK === 'Spiral Flute') return 2.8 + 4.2 * v + Math.sin(v * 9) * 0.5;
          return 3.0 + 5.0 * Math.pow(v, 0.72);
        };
        const bowl = new Uint8Array(n * n);
        for (let y = gTop; y <= gBot; y++) { const r = prof(y); for (let x = Math.round(lgx - r); x < Math.round(lgx + r); x++) bowl[y * n + x] = 1; }
        const L = K.layer(n);
        for (let y = gBot + 1; y <= FY - 3; y++) { put(L, lgx - 1, y, WHITE); put(L, lgx, y, CRX.ice[3]); }
        K.ell(L, lgx, FY - 2, 6.5, 1.8, (x, y, nx) => nx < -0.2 ? WHITE : CRX.ice[4]);
        const footS = grab(n, L, ink);
        for (const [cy, rx, ry, ox] of [[11, 8.6, 2.4, 0], [8.5, 7, 2.3, -0.5], [6, 5, 2.1, 0.5], [4, 2.6, 1.6, 0]]) {
          K.ell(L, lgx + ox, cy, rx, ry, (x, y, nx, ny) => ny > 0.45 ? CRX.ice[3] : nx < -0.2 ? WHITE : CRX.elix[4]);
        }
        const creamS = grab(n, L, ink);
        // Jewel-cut crystal cherry
        K.ell(L, lgx, 2.5, 2.3, 2.3, (x, y, nx, ny) => nx < -0.1 && ny < 0 ? WHITE : nx > 0.3 ? CRX.elix[0] : CRX.elix[2]);
        const topS = grab(n, L, ink);

        const motes = [];
        let sipT = -9, bend = 0, tapSeq = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            sipT = t; tapSeq++;
            for (let k = 0; k < 8; k++) {
              const a = k / 8 * TAU;
              motes.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 10, vy: Math.sin(a) * 8 - 4, t0: t });
            }
            if (motes.length > 26) motes.splice(0, motes.length - 26);
          }
          if (g.input.down && g.input.inside) {
            bend = lerp(bend, clamp((g.input.x - 0.5) * 14, -7, 7), 0.4);
            motes.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(Math.floor(t * 20), 2, seed) - 0.5) * 5, vy: -6, t0: t });
            if (motes.length > 26) motes.shift();
          } else bend *= 0.88;
          d.set(bg.d);
          // Animated aurora curtain if selected
          if (backK2 === 'Aurora Curtain') {
            for (let x = 2; x < n - 2; x++) {
              const wy = Math.round(12 + Math.sin(x * 0.18 + t * 1.4) * 4);
              for (let dy = -3; dy <= 3; dy++) {
                const yy = wy + dy; if (yy > 1 && yy < CY - 2) d[yy * n + x] = mix(d[yy * n + x], CRX.acc, 0.38 - Math.abs(dy) * 0.08);
              }
            }
          }
          stamp(d, footS);
          // Faceted crystal bowl with shimmering prism glint
          const glintY = gTop + Math.floor((t * 14) % (gBot - gTop));
          for (let y = gTop; y <= gBot; y++) for (let x = lgx - 9; x <= lgx + 9; x++) {
            const i = y * n + x; if (!bowl[i]) continue;
            const e = !bowl[i - 1] || !bowl[i + 1] || y === gBot;
            const r = prof(y), u = (x + 0.5 - lgx) / r;
            const facet = facK === 'Diamond Cut' ? (((x + y) & 3) === 0 || ((x - y + 40) & 3) === 0) : ((x + (y >> 1)) % 3 === 0);
            let c = e ? WHITE : u < -0.45 ? CRX.elix[3] : facet ? CRX.elix[4] : u > 0.45 ? CRX.elix[1] : CRX.elix[2];
            if (!e && Math.abs(y - glintY) <= 1 && u < 0.2) c = WHITE;
            d[i] = c;
          }
          // Silver filigree straw
          const s0x = lgx + lLean * 3, s0y = 9, s1x = lgx + lLean * 13 + bend, s1y = -1;
          for (let k = 0; k <= 16; k++) {
            const px = Math.round(lerp(s0x, s1x, k / 16)), py = Math.round(lerp(s0y, s1y, k / 16));
            put(g, px, py, WHITE); put(g, px + 1, py, CRX.ice[3]);
          }
          stamp(d, creamS); stamp(d, topS);
          // Ambient frost sparkles + tap burst
          for (let k = 0; k < 5; k++) {
            const fx = Math.round((k * 11 + t * 3 + seed) % n), fy = Math.round((k * 9 + t * 5) % (CY - 2));
            star4(g, fx, fy, CRX.acc, ((Math.floor(t * 4) + k) & 3) === 0 ? 1 : 0);
          }
          for (let k = motes.length - 1; k >= 0; k--) {
            const m = motes[k], age = t - m.t0; if (age > 1.8) { motes.splice(k, 1); continue; }
            star4(g, m.x + m.vx * age, m.y + m.vy * age, CRX.acc, age < 0.5 ? 1 : 0);
          }
        };
      }

      // ================= LEGENDARY 2: SOLAR SPIRE =================
      if (leg && leg.id === 2) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const atmK = wpick(LR, [['Zenith Azure', 34], ['Golden Solstice', 33], ['Stratosphere Mint', 33]]);
        const sailK = wpick(LR, [['Twin Wings', 34], ['Orbital Ring', 33], ['Kite Array', 33]]);
        const vesK = wpick(LR, [['Hover Chalice', 34], ['Spire Flute', 33], ['Aero Dome', 33]]);
        const lgx = LR.int(23, 27), lLean = LR.sign();
        T(g, 'Atmosphere', atmK); T(g, 'Sails', sailK); T(g, 'Vessel', vesK); T(g, 'Era', 'Solarpunk');

        const ATM = {
          'Zenith Azure': { sky: pal('#12467e #2278bc #4eb2e6 #94dcf8 #daf6ff'), moss: pal('#145a4a #28a074 #6ce2a4'), ink: hx('#10263c') },
          'Golden Solstice': { sky: pal('#224c7a #5284ae #9cb8cc #ecc698 #ffedc6'), moss: pal('#1c6448 #38a868 #82e698'), ink: hx('#182436') },
          'Stratosphere Mint': { sky: pal('#0c4460 #187a96 #38b6c8 #80e4e6 #d0faf8'), moss: pal('#145a52 #24a488 #70eab8'), ink: hx('#0d2634') },
        }[atmK];
        const CER = pal('#64809a #9ebad2 #d6eaf6 #f2f9fd #ffffff');
        const TEAL = pal('#084858 #10909c #22e0d8 #82fcf2 #e8ffff');
        const GOLD = pal('#7c4c10 #c6861e #f6be3c #ffea8c #fffce2');
        const CY = 32, FY = 43, ink = ATM.ink;

        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < CY) {
            const k = y < 6 ? 0 : y < 13 ? 1 : y < 20 ? 2 : y < 26 ? 3 : 4;
            bg.d[y * n + x] = ATM.sky[k];
          } else if (y < FY) {
            // Gleaming curved white ceramic-alloy sky-terrace deck with inlaid teal power conduits
            const conduit = y === CY + 3 || y === CY + 8 || Math.abs(x - lgx) === 13;
            const ring = Math.abs(Math.hypot((x - lgx) * 0.75, (y - (FY - 4)) * 2.2) - 6.5) < 0.85;
            bg.d[y * n + x] = y === CY ? WHITE : ring ? TEAL[3] : conduit ? TEAL[2] : (y < CY + 3 ? CER[3] : CER[2]);
          } else {
            bg.d[y * n + x] = y === FY ? GOLD[2] : y === FY + 1 ? CER[4] : (x % 6 === 0 ? TEAL[2] : CER[1]);
          }
        }
        // Distant sleek solarpunk white ceramic sky-spires (lower atmospheric contrast so foreground pops!)
        const spires = [[4, 15, 7], [13, 19, 6], [36, 17, 7], [44, 13, 6]];
        for (const [sx0, sy0, sw] of spires) {
          for (let y = sy0; y < CY; y++) {
            const tap = Math.floor((y - sy0) * 0.12);
            const hw = Math.max(1, (sw >> 1) - Math.max(0, 2 - tap));
            for (let x = sx0 - hw; x <= sx0 + hw; x++) {
              if (x < 0 || x >= n) continue;
              const win = (x === sx0) && (y > sy0 + 2) && ((y & 1) === 0);
              const garden = y === CY - 2 || y === CY - 3;
              bg.d[y * n + x] = garden ? ATM.moss[(x + y) & 1 ? 2 : 1] : win ? TEAL[2] : x === sx0 - hw ? CER[3] : x === sx0 + hw ? CER[0] : CER[1];
            }
          }
          put(bg, sx0, sy0 - 1, GOLD[2]); put(bg, sx0, sy0 - 2, CER[3]);
        }
        // Orbital Ring sky-bridge architecture if rolled
        if (sailK === 'Orbital Ring') {
          for (let x = 1; x < n - 1; x++) {
            const ry = Math.round(9 + ((x - 25) * (x - 25)) * 0.015);
            if (ry > 1 && ry < CY - 2) {
              put(bg, x, ry, WHITE); put(bg, x, ry + 1, CER[2]);
              if (x % 5 === 0) put(bg, x, ry - 1, GOLD[3]);
              if (x % 7 === 0) put(bg, x, ry + 1, TEAL[3]);
            }
          }
        }
        K.glow(bg, lgx, 22, 16, TEAL[3], 3, 0.18);

        const gTop = 12, gBot = 34;
        const prof = y => {
          const v = (gBot - y) / (gBot - gTop);
          if (vesK === 'Spire Flute') return 2.8 + 4.8 * v;
          if (vesK === 'Aero Dome') return 3.3 + 4.8 * Math.sin(v * 2.25);
          return 3.1 + 4.9 * Math.pow(v, 0.72);
        };
        const bowl = new Uint8Array(n * n);
        for (let y = gTop; y <= gBot; y++) { const r = prof(y); for (let x = Math.round(lgx - r); x < Math.round(lgx + r); x++) bowl[y * n + x] = 1; }
        const L = K.layer(n);
        if (vesK === 'Hover Chalice') {
          // Floating ceramic pedestal with glowing maglev gap above counter emitter pad
          K.ell(L, lgx, FY - 2, 6.5, 1.5, (x, y, nx) => Math.abs(nx) > 0.65 ? TEAL[3] : CER[2]);
          K.ell(L, lgx, gBot + 3, 4.2, 1.3, (x, y, nx) => nx < 0 ? WHITE : CER[3]);
        } else {
          for (let y = gBot + 1; y <= FY - 3; y++) { put(L, lgx - 1, y, WHITE); put(L, lgx, y, CER[3]); put(L, lgx + 1, y, CER[1]); }
          K.ell(L, lgx, FY - 2, 6.5, 1.7, (x, y, nx) => nx < -0.15 ? WHITE : nx > 0.45 ? CER[1] : CER[3]);
        }
        const footS = grab(n, L, ink);
        // Sculpted aero pearl-white cloud crown with cool teal bounce underneath
        for (const [cy, rx, ry, ox] of [[11, 8.6, 2.4, 0], [8.5, 6.9, 2.3, -0.5], [6, 4.9, 2, 0.5], [4, 2.6, 1.5, 0]]) {
          K.ell(L, lgx + ox, cy, rx, ry, (x, y, nx, ny) => ny > 0.48 ? TEAL[3] : nx < -0.2 ? WHITE : CER[3]);
        }
        const creamS = grab(n, L, ink);
        // Floating solar-gold energy sphere topper
        K.ell(L, lgx, 2.5, 2.3, 2.3, (x, y, nx, ny) => nx < -0.1 && ny < 0 ? WHITE : nx > 0.35 ? GOLD[1] : GOLD[3]);
        const topS = grab(n, L, ink);

        const bubbles = [], sparks = [];
        let sipT = -9, bend = 0, tapSeq = 0;
        const bx = lgx < 25 ? 41 : 8;
        return (t) => {
          for (const tp of g.input.taps()) {
            sipT = t; tapSeq++;
            for (let k = 0; k < 8; k++) {
              const a = k / 8 * TAU;
              sparks.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 12, vy: Math.sin(a) * 10 - 4, t0: t });
            }
            if (sparks.length > 26) sparks.splice(0, sparks.length - 26);
          }
          if (g.input.down && g.input.inside) {
            bend = lerp(bend, clamp((g.input.x - 0.5) * 14, -7, 7), 0.4);
            sparks.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(Math.floor(t * 20), 2, seed) - 0.5) * 5, vy: -6, t0: t });
            if (sparks.length > 26) sparks.shift();
          } else bend *= 0.88;
          const autoSip = Math.floor(t / 3.8), sipStart = Math.max(sipT, autoSip * 3.8 + 1.0);
          const ts = t - sipStart, sipping = ts >= 0 && ts < 1.6;
          d.set(bg.d);

          // Floating golden solar sails bobbing gently in the sky
          const drawSail = (cx0, cy0, rx, ry, dir) => {
            const cy1 = Math.round(cy0 + Math.sin(t * 1.8 + cx0 * 0.2) * 1.3);
            for (let dy = -ry; dy <= ry; dy++) {
              const span = Math.max(0, Math.round((1 - Math.abs(dy) / (ry + 0.5)) * rx));
              for (let dx = -span; dx <= span; dx++) {
                const edge = Math.abs(dx) === span || Math.abs(dy) === ry;
                put(g, cx0 + dx + Math.round(dy * dir * 0.35), cy1 + dy, edge ? WHITE : (dx + dy) & 1 ? GOLD[3] : GOLD[2]);
              }
            }
            put(g, cx0, cy1 + ry + 1, TEAL[3]);
          };
          if (sailK === 'Twin Wings') {
            drawSail(9, 7, 5, 2, 1); drawSail(n - 10, 8, 5, 2, -1);
          } else if (sailK === 'Kite Array') {
            drawSail(8, 6, 3, 2, 0); drawSail(n - 9, 5, 4, 2, 0); drawSail(lgx < 25 ? 36 : 14, 13, 3, 1, 0);
          } else {
            // Glinting solar collectors along the orbital ring
            const gx0 = 4 + Math.floor((t * 10) % (n - 8));
            const ry = Math.round(9 + ((gx0 - 25) * (gx0 - 25)) * 0.015);
            star4(g, gx0, ry, GOLD[3], 1);
          }

          // Sleek curved white ceramic-alloy nutrient synthesizer pod on counter side
          const sw = Math.floor(t * 12);
          for (let y = CY - 14; y < CY - 2; y++) for (let x = bx - 3; x <= bx + 3; x++) {
            const shell = x === bx - 3 || x === bx + 3 || y === CY - 14;
            put(g, x, y, shell ? (x === bx - 3 ? WHITE : CER[2]) : ((y + sw) % 3 === 0 ? TEAL[4] : TEAL[2]));
          }
          rect(g, bx - 4, CY - 2, 9, 3, CER[3]);
          put(g, bx, CY - 1, (sw & 2) ? GOLD[3] : TEAL[3]);

          // Main futuristic energy-glass milkshake vessel
          stamp(d, footS);
          if (vesK === 'Hover Chalice') {
            // Glowing anti-grav plasma field between pad and floating chalice
            const w = sipping ? 4 : 3;
            for (let dx = -w; dx <= w; dx++) put(g, lgx + dx, gBot + 5, Math.abs(dx) < 2 ? WHITE : TEAL[3]);
          }
          const hoverY = vesK === 'Hover Chalice' ? Math.round(Math.sin(t * 2.5) * 0.6) : 0;
          for (let y = gTop; y <= gBot; y++) for (let x = lgx - 10; x <= lgx + 10; x++) {
            const i = y * n + x, yy = y + hoverY;
            if (yy < 0 || yy >= n) continue;
            if (!bowl[i]) {
              // Crisp 1px ink outline around the energy-glass silhouette so it pops off bright spires
              if ((x > 0 && bowl[i - 1]) || (x < n - 1 && bowl[i + 1]) || (y < n - 1 && bowl[i + n])) d[yy * n + x] = ink;
              continue;
            }
            const e = !bowl[i - 1] || !bowl[i + 1] || y === gBot;
            const r = prof(y), u = (x + 0.5 - lgx) / r;
            const rib = vesK === 'Spire Flute' && (Math.abs(u) > 0.72 || Math.abs(u) < 0.14);
            const swirl = Math.sin(y * 0.45 + u * 3 + t * 3 + bend * 0.4) > 0.45;
            let c = e ? CER[3] : rib ? WHITE : u < -0.5 ? TEAL[4] : swirl ? TEAL[3] : u > 0.45 ? TEAL[1] : TEAL[2];
            if (!e && !rib && u > -0.68 && u < -0.5 && y > gTop + 2 && y < gBot - 2) c = WHITE;
            d[yy * n + x] = c;
          }
          if (vesK === 'Aero Dome') {
            // Sleek curved holographic energy ring orbiting mid-vessel
            for (let dx = -8; dx <= 8; dx++) {
              const ry = 23 + Math.round((1 - (dx * dx) / 64) * 1.4);
              const edge = Math.abs(dx) >= 7;
              put(g, lgx + dx, ry, edge ? GOLD[3] : Math.abs(dx) < 3 ? WHITE : TEAL[4]);
              if (edge) put(g, lgx + dx, ry + 1, ink);
            }
          }

          if ((sipping || Math.abs(bend) > 0.4) && bubbles.length < 10) bubbles.push({ t0: t, x: lgx - 2 + Math.floor(K.hash(Math.floor(t * 16), bubbles.length, seed) * 5) });
          for (let k = bubbles.length - 1; k >= 0; k--) {
            const b = bubbles[k], age = t - b.t0; if (age > 2.2) { bubbles.splice(k, 1); continue; }
            const yy = Math.round(gBot - 2 - age * 11); if (yy < gTop + 1) { bubbles.splice(k, 1); continue; }
            put(g, b.x, yy, WHITE); put(g, b.x + 1, yy, TEAL[4]);
          }
          // Glowing teal & gold photonic straw
          const s0x = lgx + lLean * 3, s0y = 9, s1x = lgx + lLean * 13 + bend, s1y = -1;
          for (let k = 0; k <= 16; k++) {
            const px = Math.round(lerp(s0x, s1x, k / 16)), py = Math.round(lerp(s0y, s1y, k / 16));
            const pulse = sipping && (((k - Math.floor(t * 18)) & 3) === 0);
            put(g, px, py, pulse ? WHITE : ((k >> 1) & 1) ? TEAL[3] : GOLD[3]);
            put(g, px + 1, py, CER[4]);
          }
          stamp(d, creamS); stamp(d, topS);
          // Ambient golden solar pollen motes + tap bursts
          for (let k = 0; k < 5; k++) {
            const mx = Math.round((t * 4.5 + k * 11 + seed) % (n - 2)) + 1, my = Math.round(3 + ((t * 2 + k * 7) % (CY - 5)));
            put(g, mx, my, k & 1 ? GOLD[4] : WHITE);
          }
          for (let k = sparks.length - 1; k >= 0; k--) {
            const p = sparks[k], age = t - p.t0; if (age > 1.7) { sparks.splice(k, 1); continue; }
            star4(g, p.x + p.vx * age, p.y + p.vy * age, k & 1 ? GOLD[3] : TEAL[3], age < 0.45 ? 1 : 0);
          }
        };
      }

      // ================= STANDARD MILKSHAKE BAR =================
      const rf = rareOf(g, 'Milkshake Bar', 'Maraschino Sparkler', 'Jukebox Cat');
      T(g, 'Rare Find', rf.label);
      const ink = hx('#1e1420');
      const late = lightK === 'Late' || lightK === 'Neon Rain';
      const sunset = lightK === 'Sunset';
      const key = late ? hx('#ffd8a0') : sunset ? hx('#ffcaa0') : hx('#fff4dc');
      const amb = late ? hx('#2a2a50') : sunset ? hx('#583a5c') : hx('#4a7a8a');
      const dim = r => late ? r.map((c, i) => mix(c, amb, 0.32 - i * 0.04)) : r;
      const WL = dim(litRamp(DINER_WALLS[wallK], key, amb, 0.08, 0.15)), CT = litRamp(FORMICA[topK], key, amb, 0.12, 0.18);
      const SH = litRamp(SHAKES[shakeK], key, amb, 0.1, 0.15), SB = litRamp(SHAKES[backK], key, amb, 0.1, 0.15), CR = litRamp(CREAM, key, amb, 0.05, 0.1);
      const NEO_CHOC = litRamp(SHAKES.Chocolate, key, amb, 0.1, 0.15), NEO_VAN = litRamp(SHAKES.Vanilla, key, amb, 0.1, 0.15);
      const strawC = [hx('#d8323a'), hx('#2e6ac8'), hx('#2e9a62'), hx('#e07a1e')][strawPick], strawW = hx('#fbf6ee');
      const CY = 30, FY = 42;
      const bx = flipL ? n - 9 : 8, px = flipL ? 9 : n - 9;

      const bg = { n, d: new Uint32Array(n * n) };
      for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
        let c = WL[y < 4 ? 3 : 2];
        if (y === 4) c = WL[4];
        if (y === 13 || y === 15) c = STEEL[2]; if (y === 14) c = STEEL[4];
        if (y >= 23 && y < CY - 1) c = ((x >> 1) + ((y - 23) >> 1)) & 1 ? mix(WL[4], key, 0.3) : WL[0];
        if (y === CY - 1) c = WL[0];
        bg.d[y * n + x] = c;
      }
      if (late) for (let x = 0; x < n; x++) for (let y = 0; y < 4; y++) bg.d[y * n + x] = mix(WL[1], amb, 0.3);

      // Scene-specific backdrop: Corner Booth has big diner window; others have chrome window band
      const SKY = late ? pal('#141a3a #1e2650 #2a3466') : sunset ? pal('#5a3e72 #c86a78 #f4b27c') : pal('#8cc0e4 #a8d2ee #cce6f4');
      const mull = seed % 5;
      const winBot = sceneK === 'Booth' ? 22 : 12;
      for (let y = 6; y <= winBot; y++) for (let x = 0; x < n; x++) {
        const fr = y === 6 || y === winBot || (sceneK === 'Booth' ? (x === 0 || x === n - 1 || x === 25) : ((x + mull) % 13 === 0));
        let c = fr ? WL[4] : SKY[y < 10 ? 0 : y < 16 ? 1 : 2];
        if (!fr && !late && ((x - 10 - seed % 20) / 4) ** 2 + ((y - 9) / 1.4) ** 2 < 1) c = hx('#f4faff');
        if (!fr && late && y >= 9 && K.hash(x >> 1, y, seed) < 0.12) c = (x + y) & 1 ? hx('#ffd080') : hx('#ffb060');
        if (!fr && sceneK === 'Booth' && y >= 18) c = late ? hx('#181c30') : hx('#4e725c'); // distant horizon
        bg.d[y * n + x] = c;
      }
      if (lightK === 'Neon Rain') {
        for (let x = 2; x < n - 2; x++) put(bg, x, 7, (x % 3 === 0) ? hx('#ff66b8') : hx('#ff3c96'));
      }
      for (const lx of [8, 25, 42]) {
        K.glow(bg, lx + 0.5, 1, late ? 12 : 8, key, 3, late ? 0.4 : 0.22);
        for (let x = lx - 2; x <= lx + 2; x++) { bg.d[0 * n + x] = STEEL[3]; bg.d[1 * n + x] = Math.abs(x - lx) < 2 ? hx('#fff8e0') : STEEL[2]; }
      }
      for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (y < FY) {
          const sp = K.hash(x, y, seed) < 0.05 ? 3 : 2;
          c = CT[y === CY ? 3 : sp];
          if (sp === 3 && K.hash(x, y, seed) < 0.02) c = CT[1];
        } else if (y === FY) c = STEEL[4];
        else if (y === FY + 1) c = STEEL[2];
        else c = (x % 4 === 0) ? CT[0] : (x % 4 === 1 ? CT[2] : CT[1]);
        bg.d[y * n + x] = c;
      }
      // Corner Booth adds red vinyl booth seat cushion edge in corner
      if (sceneK === 'Booth') {
        const vx0 = flipL ? 0 : n - 12;
        for (let y = 19; y < CY; y++) for (let x = vx0; x < vx0 + 12; x++) {
          bg.d[y * n + x] = y === 19 ? hx('#e86c68') : (x % 3 === 0 ? hx('#7a1c22') : hx('#b43238'));
        }
      }
      // Soda Fountain adds chrome soda dispenser tower on back counter
      if (sceneK === 'Soda Fountain') {
        const fx0 = flipL ? 11 : n - 12;
        for (let y = 14; y < CY; y++) for (let x = fx0 - 4; x <= fx0 + 4; x++) {
          bg.d[y * n + x] = x === fx0 - 4 ? STEEL[4] : x === fx0 + 4 ? STEEL[1] : (x === fx0 ? STEEL[5] : STEEL[2]);
        }
        rect(bg, fx0 - 5, 13, 11, 2, STEEL[4]);
        put(bg, fx0 - 2, 18, hx('#d8323a')); put(bg, fx0 + 2, 18, hx('#2e8ac8'));
      }

      const sx0 = flipL ? n - 17 : 13;
      const L = K.layer(n);
      const ENA = litRamp([pal('#4a1a1e #7a2a2e #b04040 #d86c62 #f4a090'), pal('#2a3a4e #3e5674 #5a7aa0 #86a4c4 #c0d4e4'), pal('#5a4a2a #8a7244 #b89c62 #dcc488 #f4e6bc')][enaPick], key, amb);
      for (let y = CY - 6; y <= CY; y++) { const w = 4 + (y > CY - 3 ? 1 : 0); for (let x = bx - w; x <= bx + w; x++) put(L, x, y, y === CY - 6 ? STEEL[3] : x - bx < -w + 2 ? ENA[3] : x - bx > w - 2 ? ENA[1] : ENA[2]); }
      K.ell(L, bx, CY - 3, 1.5, 1.5, STEEL[4]);
      const baseS = grab(n, L, ink);

      for (let k = 0; k < 6; k++) for (let x = gx - 7; x <= gx + 7; x++) if (Math.abs(x - gx) < 7 - k * 0.6) X.put(bg, x + k, FY - 1 - (k >> 1), mix(bg.d[(FY - 1 - (k >> 1)) * n + x + k], amb, 0.35));
      for (let y = CY - 4; y <= CY + 3; y++) for (let x = sx0 - 2; x <= sx0 + 2; x++) {
        if (y < CY - 1) put(L, x, y, y === CY - 4 ? STEEL[4] : x === sx0 - 2 ? STEEL[3] : STEEL[1 + (x & 1)]);
        else put(L, x, y, y < CY + 1 ? mix(WL[3], WHITE, 0.3) : x === sx0 + 2 ? hx('#aaa6a4') : hx('#d4d0ca'));
      }
      put(L, sx0, CY - 5, STEEL[3]);
      const sugarS = grab(n, L, ink);

      const gTop = 12, gBot = glassK === 'Tumbler' || glassK === 'Mason Jar' ? 37 : 34;
      const prof = y => {
        const v = (gBot - y) / (gBot - gTop);
        if (glassK === 'Tall') return 3 + 4.5 * Math.pow(v, 0.75);
        if (glassK === 'Tulip') return 4.2 + 3.4 * Math.sin(v * 2.4) - (v > 0.9 ? 0.5 : 0);
        if (glassK === 'Mason Jar') return v > 0.88 ? 4.4 : 5.6;
        return 4.8 + 2 * v + (v > 0.95 ? 0.5 : 0);
      };
      const rim = hx('#e6f4f4'), hi = hx('#fffef8');
      const bowl = new Uint8Array(n * n);
      for (let y = gTop; y <= gBot; y++) { const r = prof(y); for (let x = Math.round(gx - r); x < Math.round(gx + r); x++) bowl[y * n + x] = 1; }
      if (glassK === 'Mason Jar') {
        for (let y = gBot + 1; y <= FY - 2; y++) for (let x = gx - 5; x < gx + 5; x++) put(L, x, y, x === gx - 5 ? hi : x === gx + 4 ? mix(rim, SH[1], 0.4) : rim);
        // Mason jar handle
        for (let y = 18; y <= 31; y++) put(L, gx + 7, y, rim);
        put(L, gx + 6, 18, hi); put(L, gx + 6, 31, rim);
      } else {
        for (let y = gBot + 1; y <= FY - 4; y++) { put(L, gx - 1, y, rim); put(L, gx, y, mix(rim, SH[1], 0.3)); }
        K.ell(L, gx, FY - 2, 6, 1.6, (x, y, nx, ny) => ny < -0.2 ? hi : nx < -0.4 ? rim : mix(rim, CT[1], 0.35));
      }
      const footS = grab(n, L, ink);

      const creamTiers = [[11, 8.6, 2.5, 0], [8.4, 7, 2.4, -0.6], [6, 5, 2.2, 0.6], [4, 2.6, 1.6, 0]];
      for (const [cy, rx, ry, ox] of creamTiers) {
        K.ell(L, gx + ox, cy, rx, ry, (x, y, nx, ny) => ny > 0.5 ? (nx > 0.2 ? CR[0] : CR[1]) : nx < -0.35 && ny < 0.2 ? CR[4] : ny < -0.25 || nx < 0 ? CR[3] : CR[2]);
      }
      if (toppingK === 'Sprinkles') {
        const SP = [hx('#e84a5a'), hx('#4a9ae0'), hx('#f2c43a'), hx('#5ab86a')];
        for (let k = 0; k < 14; k++) { const a = K.hash(k, 1, seed), b = K.hash(k, 2, seed), tier = creamTiers[k % 3]; const x = Math.round(gx + (a * 2 - 1) * tier[1] * 0.8), y = Math.round(tier[0] - tier[2] * 0.5 + b); if (L.d[y * n + x]) { put(L, x, y, SP[k & 3]); if (k & 1) put(L, x + 1, y, SP[k & 3]); } }
      }
      const creamS = grab(n, L, ink);
      if (toppingK === 'Wafer') {
        for (let y = 0; y < 8; y++) for (let x = gx - 4; x <= gx - 3; x++) put(L, x - (y < 4 ? 1 : 0), y, (y + x) % 3 === 0 ? hx('#9a5a24') : x === gx - 4 ? hx('#f0c47a') : hx('#d49a4e'));
      } else if (toppingK === 'Umbrella') {
        for (let y = 2; y < 8; y++) put(L, gx - 2, y, hx('#c4985a'));
        for (let dx = -5; dx <= 5; dx++) { const dy = Math.floor(Math.abs(dx) * 0.45); put(L, gx - 2 + dx, 1 + dy, (dx & 1) ? hx('#f25268') : hx('#fff4e4')); put(L, gx - 2 + dx, 2 + dy, (dx & 1) ? hx('#c8283e') : hx('#e8d4bc')); }
      } else {
        K.ell(L, gx + 0.5, 2.5, 2.2, 2.2, (x, y, nx, ny) => nx < -0.2 && ny < -0.2 ? hx('#ff9a8a') : nx > 0.3 || ny > 0.4 ? hx('#8a0e1e') : hx('#d42232'));
        put(L, gx - 1, 1, hx('#ffe4d8')); put(L, gx + 1, 0, hx('#4a7a2a')); put(L, gx + 2, 0, hx('#4a7a2a'));
        if (toppingK === 'Twin Cherries') {
          K.ell(L, gx - 3.2, 3.8, 1.9, 1.9, (x, y, nx) => nx < 0 ? hx('#ff9a8a') : hx('#c81e2e'));
          put(L, gx - 4, 3, hx('#ffe4d8'));
        }
      }
      const topS = grab(n, L, ink);

      // Double Date second foreground shake
      let twinS = null;
      const gx2 = gx + 16;
      if (sceneK === 'Double Date') {
        for (let y = 17; y <= 36; y++) {
          const r = 2.6 + 3.2 * Math.pow((36 - y) / 19, 0.8);
          for (let x = Math.round(gx2 - r); x < Math.round(gx2 + r); x++) {
            const e = x === Math.round(gx2 - r) || x === Math.round(gx2 + r) - 1;
            put(L, x, y, e ? rim : (x - gx2) < -1 ? SB[3] : (x - gx2) > 1 ? SB[1] : SB[2]);
          }
        }
        for (let y = 37; y <= FY - 3; y++) put(L, gx2, y, rim);
        K.ell(L, gx2, FY - 2, 4.5, 1.4, () => rim);
        K.ell(L, gx2, 16, 6, 2.2, (x, y, nx) => nx < 0 ? CR[4] : CR[2]);
        K.ell(L, gx2, 13.5, 4, 1.8, (x, y, nx) => nx < 0 ? CR[4] : CR[3]);
        K.ell(L, gx2, 11.2, 1.6, 1.6, () => hx('#d42232'));
        twinS = grab(n, L, ink);
      }

      const bTop = 19, bBot = 27, bprof = y => 2 + 2.2 * Math.pow((bBot - y) / (bBot - bTop), 0.8);
      const hand = hx('#c08a6a'), handD = hx('#8a5a44'), sleeve = pal('#9a9aa8 #d4d4dc #f4f2ee'), cuff = hx('#c83a3a');
      function backGlass(x0, level, dollop) {
        for (let y = bTop; y <= bBot; y++) { const r = bprof(y); for (let x = Math.round(x0 - r); x < Math.round(x0 + r); x++) { const e = x === Math.round(x0 - r) || x === Math.round(x0 + r) - 1; put(g, x, y, e ? mix(rim, WL[2], 0.3) : y >= level ? SB[(x - x0) < -1 ? 3 : (x - x0) > 1 ? 1 : 2] : mix(d[y * n + x], rim, 0.15)); } }
        for (let y = bBot + 1; y < CY; y++) put(g, Math.round(x0) - 1, y, rim);
        for (let x = Math.round(x0) - 3; x <= Math.round(x0) + 2; x++) put(g, x, CY, rim);
        if (dollop > 0) { const k = Math.min(1, dollop); K.ell(g, x0 - 0.5, bTop - 1 - k * 1.2, 4 * k + 0.5, 1.8 * k + 0.4, (x, y, nx, ny) => ny > 0.4 ? CR[1] : nx < -0.3 ? CR[4] : CR[3]); }
      }
      const sg = flipL ? 1 : -1, pvx = px - sg * 6, pvy = 9;
      function tin(th) {
        const ph = sg * th, cs = Math.cos(ph), sn = Math.sin(ph);
        for (let y = pvy - 8; y <= pvy + 8; y++) for (let x = pvx - 8; x <= pvx + 8; x++) {
          const dx = x + 0.5 - pvx, dy = y + 0.5 - pvy, lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs + 4.5;
          if (ly < 0 || ly > 9) continue;
          const w = 3.6 - ly * 0.12; if (Math.abs(lx) > w) continue;
          const e = Math.abs(lx) > w - 1, q = lx * -sg;
          put(g, x, y, ly < 1.1 ? (th > 0.4 ? SB[1] : STEEL[5]) : ly > 8 ? STEEL[1] : e ? (q > 0 ? STEEL[4] : STEEL[1]) : ly < 2.2 ? STEEL[4] : q > 1 ? STEEL[3] : q < -1.2 ? STEEL[1] : STEEL[2]);
        }
        const gxp = pvx - sg * 3, gyp = pvy + 1;
        K.thick(g, gxp - sg * 14, -4, gxp - sg * 2, gyp - 1, 4, sleeve[1]);
        K.thick(g, gxp - sg * 13, -4, gxp - sg * 2, gyp - 2, 1, sleeve[2]);
        K.thick(g, gxp - sg * 3, gyp - 2, gxp - sg * 2, gyp - 1, 3, cuff);
        rect(g, gxp - 1, gyp - 1, 3, 4, hand); put(g, gxp - 1 + (sg > 0 ? 2 : 0), gyp + 2, handD); put(g, gxp, gyp + 2, handD);
        const lx0 = sg * 3.4, ly0 = -4.5;
        return [Math.round(pvx + lx0 * cs - ly0 * sn), Math.round(pvy + lx0 * sn + ly0 * cs)];
      }

      const bubbles = [], pops = [];
      const P2 = 8, sipP = 4.2, ph0 = K.hash(seed, 11) * 2;
      let sipT = -9, turboT = -9, bend = 0, stirPhase = 0, tapSeq = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = Math.round(tp.x * n), ty = Math.round(tp.y * n);
          sipT = t;
          if (Math.hypot(tx - bx, ty - (CY - 10)) < 11) turboT = t;
          for (let k = 0; k < 6; k++) {
            const a = k / 6 * TAU;
            pops.push({ x: tx, y: ty, vx: Math.cos(a) * 10, vy: Math.sin(a) * 8 - 5, t0: t });
          }
          if (pops.length > 24) pops.splice(0, pops.length - 24);
          for (let k = 0; k < 3; k++) bubbles.push({ t0: t - k * 0.1, x: gx - 2 + Math.floor(K.hash(tapSeq, k, seed) * 5) });
        }
        if (g.input.down && g.input.inside) {
          bend = lerp(bend, clamp((g.input.x - 0.5) * 14, -7, 7), 0.38);
          stirPhase += 0.45;
          if (bubbles.length < 10) bubbles.push({ t0: t, x: gx - 2 + Math.floor(K.hash(Math.floor(t * 20), bubbles.length, seed) * 5) });
        } else { bend *= 0.88; }

        const autoSip = Math.floor((t + ph0) / sipP), sipStart = Math.max(sipT, autoSip * sipP - ph0 + 1.2);
        const ts = t - sipStart, sipping = ts >= 0 && ts < 1.6;
        d.set(bg.d);

        // Neon Rain streaks in window
        if (lightK === 'Neon Rain') {
          for (let k = 0; k < 8; k++) {
            const rx = (k * 7 + seed) % n, ry = 7 + Math.floor((t * 14 + k * 5) % (winBot - 7));
            put(g, rx, ry, hx('#98d8f8'));
          }
        }

        // Blender whirring (with turbo boost on tap)
        if (sceneK !== 'Booth') {
          const turbo = t - turboT < 2.0 ? 2.2 : 1;
          const jx = bx + ((Math.floor(t * 12 * turbo) % 3) - 1) * (turbo > 1 ? 0.8 : 0.4);
          for (let y = CY - 20; y < CY - 6; y++) {
            const v = (y - (CY - 20)) / 14, r = 4.6 - v * 1.4;
            for (let x = Math.round(jx - r); x < Math.round(jx + r); x++) {
              const e = x === Math.round(jx - r) || x === Math.round(jx + r) - 1;
              const sw = Math.floor((y + (x - jx) * 1.6 + t * 22 * turbo) / 3) & 1;
              put(g, x, y, e ? mix(rim, WL[2], 0.25) : y < CY - 17 ? mix(d[y * n + x], rim, 0.2) : sw ? SB[3] : SB[2]);
            }
          }
          const hs = flipL ? 1 : -1, hx1 = Math.round(jx) + hs * 5 - (hs < 0 ? 1 : 0);
          for (let y = CY - 18; y < CY - 9; y++) put(g, hx1 + hs, y, y === CY - 18 || y === CY - 10 ? ENA[2] : ENA[1]);
          put(g, hx1, CY - 18, ENA[2]); put(g, hx1, CY - 10, ENA[1]);
          for (let x = Math.round(jx) - 5; x <= Math.round(jx) + 4; x++) { put(g, x, CY - 21, STEEL[4]); put(g, x, CY - 22, x === Math.round(jx) || x === Math.round(jx) - 1 ? STEEL[3] : d[(CY - 22) * n + x]); }
          stamp(d, baseS);
          put(g, bx + 3, CY - 2, (Math.floor(t * 6 * turbo) & 1) ? hx('#ffd060') : hx('#62e098'));
          for (let k = 0; k < 3; k++) { const yy = CY - 18 + k * 4 + (Math.floor(t * 8 * turbo + k) & 1); put(g, Math.round(jx) - 7, yy, WL[4]); put(g, Math.round(jx) + 6, yy + 1, WL[4]); }
        }

        // Back glass pour cycle (Classic & Soda Fountain)
        if (sceneK === 'Classic' || sceneK === 'Soda Fountain') {
          const c2 = (t + 2.5) % P2;
          const slideIn = ease(c2 / 0.9), slideOut = ease((c2 - 6.8) / 1.2), dirOut = flipL ? 1 : -1;
          const x2 = px + (1 - slideIn) * -dirOut * 14 + slideOut * dirOut * 22;
          const pourK = c2 < 1.1 ? 0 : c2 < 1.6 ? ease((c2 - 1.1) / 0.5) : c2 < 4.2 ? 1 : c2 < 4.7 ? 1 - ease((c2 - 4.2) / 0.5) : 0;
          const fill = c2 < 1.5 ? 0 : c2 < 4.3 ? (c2 - 1.5) / 2.8 : 1;
          const level = Math.round(bBot + 1 - fill * (bBot - bTop + 0.6));
          backGlass(x2, c2 > 6.8 || c2 < 1.5 ? (c2 > 6.8 ? bTop : bBot + 1) : level, c2 > 4.8 ? (c2 - 4.8) / 0.4 : 0);
          if (sceneK === 'Classic') {
            const [lpx, lpy] = tin(pourK * 1.1);
            if (pourK > 0.85 && c2 < 4.3) for (let y = lpy + 1; y < level; y++) { const x = Math.round(lerp(lpx, x2, clamp((y - lpy) / 4, 0, 1))) - 1 + ((y + Math.floor(t * 10)) % 6 === 0 ? 1 : 0); put(g, x, y, SB[3]); put(g, x + 1, y, SB[2]); }
          } else if (pourK > 0.85 && c2 < 4.3) {
            for (let y = 19; y < level; y++) { put(g, Math.round(x2), y, SB[3]); put(g, Math.round(x2) + 1, y, WHITE); }
          }
        }

        if (sceneK !== 'Double Date') stamp(d, sugarS);
        if (twinS) stamp(d, twinS);
        stamp(d, footS);

        // Main glass bowl (supports Neapolitan tri-layer & Matcha Swirl + drag stirring!)
        for (let y = gTop; y <= gBot; y++) for (let x = gx - 9; x <= gx + 9; x++) {
          const i = y * n + x; if (!bowl[i]) continue;
          const e = !bowl[i - 1] || !bowl[i + 1] || y === gBot;
          const r = prof(y), u = (x + 0.5 - gx) / r;
          let ramp = SH;
          if (shakeK === 'Neapolitan') ramp = y < 20 ? SH : y < 28 ? NEO_VAN : NEO_CHOC;
          let c = u < -0.55 ? ramp[3] : u < 0.55 ? ramp[2] : ramp[1];
          if (shakeK === 'Matcha Swirl' && Math.sin(y * 0.5 + u * 3 + stirPhase) > 0.35) c = NEO_VAN[3];
          else if (stirPhase > 0.1 && Math.sin(y * 0.6 + u * 2.5 + stirPhase) > 0.55) c = ramp[4];
          if (glassK === 'Tumbler' && (x - gx + 9) % 3 === 0 && u > -0.4) c = ramp[3];
          if (y > gBot - 2) c = ramp[1];
          if (e) c = y === gBot ? rim : mix(rim, ramp[1], u > 0 ? 0.35 : 0);
          else if (u > -0.72 && u < -0.5 && y > gTop + 2 && y < gBot - 2) c = hi;
          d[i] = c;
        }

        if (sipping && Math.floor(ts * 10) % 3 === 0 && bubbles.length < 8 && !bubbles.some(b => t - b.t0 < 0.25)) bubbles.push({ t0: t, x: gx - 2 + Math.floor(K.hash(Math.floor(t * 10), 4, seed) * 5) });
        for (let k = bubbles.length - 1; k >= 0; k--) {
          const b = bubbles[k], a = t - b.t0; if (a < 0 || a > 3) { bubbles.splice(k, 1); continue; }
          const y = Math.round(gBot - 2 - a * 8), x = b.x + Math.round(Math.sin(a * 5 + b.x) * 0.8);
          if (y < gTop + 1) { bubbles.splice(k, 1); continue; }
          put(g, x, y, SH[4]); put(g, x + 1, y, SH[3]); put(g, x, y + 1, SH[3]); put(g, x + 1, y + 1, SH[2]);
        }

        // Dynamic bendable striped straw
        const sipFill = sipping ? (ts < 0.5 ? ts / 0.5 : ts < 1.1 ? 1 : 1 - (ts - 1.1) / 0.5) : 0;
        const s0x = gx + lean * 3, s0y = 9, s1x = gx + lean * 14 + bend, s1y = -2;
        const sl = Math.hypot(s1x - s0x, s1y - s0y);
        for (let k = 0; k <= sl; k++) {
          const x = Math.round(lerp(s0x, s1x, k / sl)), y = Math.round(lerp(s0y, s1y, k / sl));
          const filled = k / sl < sipFill * 1.05, st = (k >> 1) & 1;
          put(g, x, y, filled ? SH[2] : st ? strawC : strawW);
          put(g, x + 1, y, filled ? SH[1] : st ? mix(strawC, ink, 0.3) : hx('#d8d0cc'));
        }
        stamp(d, creamS); stamp(d, topS);
        if (sipping && toppingK !== 'Wafer' && toppingK !== 'Umbrella' && ts < 0.4) put(g, gx - 1, 1, hx('#fff6ee'));
        // Fizzy bubble pop sparkles from taps
        for (let k = pops.length - 1; k >= 0; k--) {
          const p = pops[k], age = t - p.t0; if (age > 1.6) { pops.splice(k, 1); continue; }
          put(g, Math.round(p.x + p.vx * age), Math.round(p.y + p.vy * age), age < 0.4 ? WHITE : SH[4]);
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Maraschino Sparkler: crackling golden party sparkler planted in the whipped cream!
          const sx1 = clamp(gx - lean * 4, 4, n - 5), sy1 = 8;
          const stickC = hx('#9a7e5c'), goldH = hx('#fff4b0'), goldM = hx('#ffbe3c'), roseS = hx('#ff7898');
          for (let q = 0; q < 5; q++) put(g, sx1 - lean * (q >> 1), sy1 - q, q === 4 ? goldH : stickC);
          const tipX = sx1 - lean * 2, tipY = sy1 - 4;
          star4(g, tipX, tipY, (Math.floor(t * 10) & 1) ? goldH : goldM, 1);
          for (let k = 0; k < 5; k++) {
            const ph = (t * 2.6 + k * 0.21) % 1;
            const ang = k * 1.25 + Math.floor(t * 3 + k) * 0.7;
            const px1 = Math.round(tipX + Math.cos(ang) * (1.5 + ph * 4.5));
            const py1 = Math.round(tipY + Math.sin(ang) * (1.2 + ph * 3.5) + ph * ph * 2.5);
            if (px1 >= 0 && px1 < n && py1 >= 0 && py1 < n) put(g, px1, py1, ph < 0.35 ? WHITE : (k & 1) ? goldM : roseS);
          }
        } else if (rf.tier === 2) {
          // Secret · Jukebox Cat: cool diner ginger tabby wearing tiny shades bobbing to a floating music note!
          const cx1 = clamp(gx > 25 ? 7 : n - 8, 5, n - 6), cy1 = FY + 2;
          const bob = Math.sin(t * 5.2) > 0.2 ? -1 : 0;
          const fur = hx('#de843c'), furD = hx('#a25020'), furH = hx('#f8be74'), creamC = hx('#fff2dc'), shadeC = hx('#1a1c2c'), glintC = hx('#68d8f8');
          // shoulders peeking over counter front
          rect(g, cx1 - 3, cy1 + 1, 7, 4, fur);
          rect(g, cx1 - 1, cy1 + 2, 3, 3, creamC);
          // head + ears
          rect(g, cx1 - 2, cy1 - 3 + bob, 5, 4, fur);
          put(g, cx1 - 2, cy1 - 4 + bob, furD); put(g, cx1 + 2, cy1 - 4 + bob, furD);
          put(g, cx1, cy1 - 3 + bob, furH); // tabby forehead stripe
          // tiny cool shades with cyan glint
          rect(g, cx1 - 2, cy1 - 2 + bob, 2, 1, shadeC);
          rect(g, cx1 + 1, cy1 - 2 + bob, 2, 1, shadeC);
          put(g, cx1, cy1 - 2 + bob, furD);
          put(g, cx1 - 2, cy1 - 2 + bob, glintC); put(g, cx1 + 1, cy1 - 2 + bob, glintC);
          // tiny pink nose & paws on counter rim
          put(g, cx1, cy1 - 1 + bob, hx('#f08a98'));
          put(g, cx1 - 3, cy1, creamC); put(g, cx1 + 3, cy1, creamC);
          // floating musical note bobbing up!
          const np = (t * 0.75) % 1;
          const nx1 = clamp(Math.round(cx1 + (cx1 < 25 ? 4 : -4) + Math.sin(t * 4) * 1.2), 2, n - 4);
          const ny1 = clamp(Math.round(cy1 - 5 - np * 8), 2, n - 4);
          const noteC = (Math.floor(t * 4) & 1) ? hx('#ffe478') : hx('#ff7eb8');
          put(g, nx1, ny1, noteC); put(g, nx1 + 1, ny1 - 1, noteC); put(g, nx1 + 1, ny1 - 2, noteC); put(g, nx1 + 2, ny1 - 2, noteC);
        }
      };
    },
  });

  // ---------------------------------------------------------------------------------------------------------
  // Waffle Iron
  // ---------------------------------------------------------------------------------------------------------
  const IRONS = {
    Cast: pal('#303042 #4a4a5c #6c6c7e #9896a6 #c8c4d2'),
    Red: pal('#360c10 #621818 #962a24 #c44836 #e8785e'),
    Teal: pal('#0c2a2e #164448 #246262 #42887e #74b2a2'),
    Silver: pal('#383c46 #5c626e #868c98 #b0b6c0 #dadee6'),
    Copper: pal('#4a1e10 #7c381c #b65e32 #e2945c #ffcaa0'),
  };
  const STOVES = { Slate: pal('#141428 #1c2232 #283240 #3a4650 #56645e'), Green: pal('#10201c #1a3027 #264234 #365a46 #50786a'), Cream: pal('#5c5446 #7e7462 #a09480 #bcb09a #d8ceb8'), Red: pal('#280c10 #3e1418 #561e20 #72302c #96483e') };
  const WAF = pal('#6a3810 #9a581a #c8862c #e6ac48 #f8d282 #fff0c4');
  const BATTER = pal('#b49660 #d8bc84 #ecd8a8 #f8eccc');
  const PLATE_IN = pal('#121218 #22222c #34343f #4c4a58');
  const SYRUPS = {
    Maple: pal('#4a1e08 #7e3810 #b45a18 #e08a3a'),
    Honey: pal('#6a4208 #a8700e #d89e22 #f4c850'),
    Chocolate: pal('#1e0c08 #3a1a10 #5c2c1a #84462c'),
    'Berry Jam': pal('#4a0a1e #8a1638 #c83058 #f47494'),
  };
  const TOPS = {
    Berries: [pal('#141c4a #2a3a8a #6a80d0'), pal('#5a0a16 #c4202e #ff7a70 #ffe0d4')],
    Cherries: [pal('#3a0610 #900e22 #e0485a'), pal('#3a0610 #900e22 #e0485a #ffb0b0')],
    Banana: [pal('#141c4a #2a3a8a #6a80d0'), pal('#a08840 #e4d084 #f4e6a8 #fff8dc')],
    'Butter Pat': [pal('#a87c18 #ecc43c #fff298'), pal('#a87c18 #ecc43c #fff298 #fffce0')],
    'Whipped Cream': [pal('#5a0a16 #c4202e #ff7a70'), pal('#b8aca2 #e6ddd2 #f8f2e8 #ffffff')],
  };
  // Fast algebraic shape metric (0..1 inside) — zero trig!
  function shapeR(u, v, shape) {
    const u2 = u * u, v2 = v * v;
    if (shape === 'Round') return u2 + v2;
    if (shape === 'Clover') {
      const r2 = u2 + v2;
      if (r2 < 1e-6) return 0;
      const cos4 = (u2 * u2 - 6 * u2 * v2 + v2 * v2) / (r2 * r2);
      return r2 * (1 - 0.24 * cos4);
    }
    return u2 * u2 + v2 * v2;
  }

  add({
    name: 'Waffle Iron', countTraits: ["Shape","Iron","Topping","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to flip the iron lid or drop extra toppings; hold and drag to drizzle syrup and stoke the flames.',
    recipe: 'A hinged waffle iron on a gas stove beside a plated waffle stack, with varied iron shapes, toppings, syrups and kitchen light. The lid swings open on a golden grid waffle in a puff of steam as berries drop and syrup fills the squares; tap to flip the lid or add toppings, hold and drag to drizzle syrup.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Waffle Iron', ['Ember Forge', 'Vector Press', 'Goldsmith']);
      R(); R();
      const ironK = choose(g, R, 'Teal', [['Teal', 26], ['Cast', 24], ['Red', 22], ['Silver', 16], ['Copper', 12]]);
      const stoveK = choose(g, R, 'Slate', [['Slate', 34], ['Green', 24], ['Cream', 22], ['Red', 20]]);
      const topK = choose(g, R, 'Berries', [['Berries', 34], ['Cherries', 22], ['Banana', 20], ['Butter Pat', 14], ['Whipped Cream', 10]]);
      const syrupK = choose(g, R, 'Maple', [['Maple', 38], ['Honey', 26], ['Chocolate', 22], ['Berry Jam', 14]]);
      const lightK = choose(g, R, 'Morning', [['Morning', 36], ['Golden', 26], ['Evening', 24], ['Midnight', 14]]);
      const shapeK = choose(g, R, 'Belgian', [['Belgian', 44], ['Round', 30], ['Clover', 26]]);
      const farProp = choose(g, R, 'Burner', [['Burner', 32], ['Moka Pot', 36], ['Syrup Jug', 32]]);
      const side = g.home ? -1 : R.sign();
      const flip = g.home ? false : R.bool(0.5);
      const seed = R.int(1, 999);
      const tilePick = g.home ? 0 : R.int(0, 2);
      const nb = g.home ? 4 : R.int(3, 5);

      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (!leg) {
        T(g, 'Shape', shapeK);
        T(g, 'Iron', ironK);
        T(g, 'Topping', topK);
        T(g, 'Syrup', syrupK);
        T(g, 'Light', lightK);
      }

      // Shared helper to build an optimized waffle iron renderer (used by Standard + Ember Forge + Goldsmith + Vector Press)
      function buildIronWorld(cfg) {
        const {
          bg, IR, WAF_P, BAT_P, PLIN, SY_P, TP_P, PL_P, flameP, steamC, ink,
          ix, iy, plx, ply, shape, lightSide, flipX, isForge, isGold, goldGem, isCyber, cybC, rareTier = 0,
        } = cfg;
        const A = 13, B = 11, SQ = 0.55, NP = 4, PA = 8, PB = 8, TH = 3;
        const lidIn = mix(PLIN[1], WAF_P[1], 0.4);
        let cook = 0;

        // Precompute shape boundary table for bottom() and plated() (eliminates Math.pow in frame loop!)
        const bx0 = Math.max(0, Math.floor(ix - A)), bx1 = Math.min(n - 1, Math.ceil(ix + A));
        const vfBot = new Float32Array(n);
        for (let x = bx0; x <= bx1; x++) {
          const u = (x + 0.5 - ix) / A;
          if (Math.abs(u) <= 1) vfBot[x] = shape === 'Round' ? Math.sqrt(Math.max(0, 1 - u * u)) : Math.pow(Math.max(0, 1 - u * u * u * u), 0.25);
        }
        const RING = [];
        for (let k = 0; k < 84; k++) {
          const th = k / 84 * TAU, cu = Math.cos(th), cv = Math.sin(th);
          const m = shape === 'Round' ? 1 : shape === 'Clover' ? Math.sqrt(1 / (1 - 0.24 * Math.cos(4 * th))) : Math.pow(cu ** 4 + cv ** 4, 0.25);
          RING.push(cu / m, cv / m);
        }

        function surf(u, v, kind, rimCol, syr) {
          const r = shapeR(u, v, shape); if (r > 1) return 0;
          if (isCyber) {
            if (r > 0.8) return u * lightSide < -0.25 ? WHITE : cybC.hi;
            const gu = (u * 0.98 + 1) * 2, gv = (v * 0.98 + 1) * 2, fu = gu - (gu | 0), fv = gv - (gv | 0);
            const ridge = fu < 0.27 || fv < 0.27, node = fu < 0.27 && fv < 0.27;
            if (kind === 0) return ridge ? cybC.dim : cybC.void;
            if (kind === 3) return ridge ? cybC.neo : cybC.body;
            if (kind === 1) return ridge ? cybC.hi : (cook > 0.35 ? cybC.dim : cybC.body);
            const platedCell = syr !== null;
            return ridge ? (node && !platedCell ? WHITE : platedCell ? cybC.neo : cybC.hi) : (syr && syr[(gv | 0) * 4 + (gu | 0)] ? cybC.acc : cybC.body);
          }
          if (r > 0.78) return rimCol;
          const gu = (u * 0.98 + 1) * 2, gv = (v * 0.98 + 1) * 2, cu = gu | 0, cv = gv | 0, fu = gu - cu, fv = gv - cv;
          const ridge = fu < 0.26 || fv < 0.26, lip = !ridge && (fu < 0.42 && lightSide < 0 || fu > 0.84 && lightSide > 0 || fv > 0.84);
          if (kind === 0) return ridge ? PLIN[2] : lip ? PLIN[3] : PLIN[0];
          if (kind === 3) return ridge ? IR[2] : lip ? WAF_P[1] : lidIn;
          if (kind === 1) return cook > 0 ? (ridge ? mix(BAT_P[3], WAF_P[4], cook) : lip ? mix(BAT_P[2], WAF_P[3], cook) : mix(BAT_P[1], WAF_P[2], cook)) : ridge ? BAT_P[3] : lip ? BAT_P[2] : BAT_P[1];
          if (syr && !ridge && syr[cv * 4 + cu]) return lip ? SY_P[3] : SY_P[2];
          if (syr && ridge && syr[cv * 4 + cu] && fu < 0.26 && fv < 0.26) return SY_P[2];
          const edge = r > 0.6;
          return ridge ? (edge ? WAF_P[3] : WAF_P[4]) : lip ? WAF_P[3] : (edge ? WAF_P[1] : WAF_P[2]);
        }

        // Pre-bake static bottom iron (kind 0=bare, kind 2=cooked waffle) into fast [idx, col] stamps
        function bakeBottom(kind) {
          const out = [], rimB = IR[3];
          for (let x = bx0; x <= bx1; x++) {
            const u = (x + 0.5 - ix) / A; if (Math.abs(u) > 1) continue;
            const vf = vfBot[x];
            const y0 = Math.max(0, Math.floor(iy - vf * B * SQ) - 1), y1 = Math.min(n - 1, Math.ceil(iy + vf * B * SQ) + 4);
            for (let y = y0; y <= y1; y++) {
              const v = (iy - (y + 0.5)) / (B * SQ), rr = shapeR(u, v, shape);
              if (rr <= 1) out.push(y * n + x, surf(u, v, kind, rr > 0.9 ? (v > 0 ? IR[2] : IR[4]) : rimB, null));
              else if (v < 0 && y + 0.5 <= iy + vf * B * SQ + 3.2) {
                const c = isCyber ? (y + 0.5 > iy + vf * B * SQ + 2.2 ? cybC.hi : Math.abs(u) > 0.86 ? cybC.neo : cybC.body) : (y + 0.5 > iy + vf * B * SQ + 2.2 ? IR[0] : u * lightSide < -0.5 ? IR[3] : u * lightSide > 0.6 ? IR[1] : IR[2]);
                out.push(y * n + x, c);
              }
            }
          }
          return out;
        }
        const botBareS = bakeBottom(0), botCookedS = bakeBottom(2);
        function bottom(kind, spread) {
          if (kind === 0) { stamp(d, botBareS); return; }
          if (kind === 2) { stamp(d, botCookedS); return; }
          const rimB = IR[3], sp2 = spread * spread;
          for (let x = bx0; x <= bx1; x++) {
            const u = (x + 0.5 - ix) / A; if (Math.abs(u) > 1) continue;
            const vf = vfBot[x];
            const y0 = Math.max(0, Math.floor(iy - vf * B * SQ) - 1), y1 = Math.min(n - 1, Math.ceil(iy + vf * B * SQ) + 4);
            for (let y = y0; y <= y1; y++) {
              const v = (iy - (y + 0.5)) / (B * SQ), rr = shapeR(u, v, shape);
              if (rr <= 1) {
                const k = u * u + v * v > sp2 ? 0 : 1;
                d[y * n + x] = surf(u, v, k, rr > 0.9 ? (v > 0 ? IR[2] : IR[4]) : rimB, null);
              } else if (v < 0 && y + 0.5 <= iy + vf * B * SQ + 3.2) {
                if (isCyber) d[y * n + x] = y + 0.5 > iy + vf * B * SQ + 2.2 ? cybC.hi : Math.abs(u) > 0.86 ? cybC.neo : cybC.body;
                else d[y * n + x] = y + 0.5 > iy + vf * B * SQ + 2.2 ? IR[0] : u * lightSide < -0.5 ? IR[3] : u * lightSide > 0.6 ? IR[1] : IR[2];
              }
            }
          }
        }

        const zb = new Float32Array(n * n), lidC = new Uint32Array(n * n), touched = [];
        function splat(x, y, z, c) { x = Math.round(x - 0.5); y = Math.round(y - 0.5); if (x < 0 || y < 0 || x >= n || y >= n) return; const i = y * n + x; if (!lidC[i]) touched.push(i); else if (zb[i] >= z) return; zb[i] = z; lidC[i] = c; }
        function commitLid() { for (let k = 0; k < touched.length; k++) { const i = touched[k]; d[i] = lidC[i]; lidC[i] = 0; } touched.length = 0; }

        function lid(a) {
          const ca = Math.cos(a), sa = Math.sin(a);
          let px = 0, py = 0, pz = 0;
          const P3 = (u, v, h) => { const dz = v * B - B, Z = B + dz * ca + h * sa, H = -dz * sa + h * ca; px = ix + u * A; py = iy - Z * SQ - H; pz = -Z + SQ * H; };
          const outerLit = -sa + SQ * ca;
          for (let k = 0; k < RING.length; k += 2) {
            const u = RING[k], v = RING[k + 1];
            for (let h = 0; h <= TH; h += 1.0) {
              P3(u, v, h);
              splat(px, py, pz - 0.02, isCyber ? (h < 0.6 ? cybC.neo : h > TH - 0.6 ? cybC.hi : cybC.body) : (h < 0.6 ? IR[0] : u * lightSide < -0.4 ? IR[3] : IR[2]));
            }
          }
          commitLid();
          const den = ca * SQ - sa;
          if (Math.abs(den) > 0.06) {
            const outer = outerLit > 0, h = outer ? TH : 0, base = iy - B * SQ - h * (sa * SQ + ca), tilt = a > 0.35 ? 1 : 0;
            const y0 = Math.max(0, Math.floor(Math.min(base, base + 2 * B * den))), y1 = Math.min(n - 1, Math.ceil(Math.max(base, base + 2 * B * den)));
            for (let y = y0; y <= y1; y++) {
              const v = 1 + (base - (y + 0.5)) / den / B;
              for (let x = bx0; x <= bx1; x++) {
                const u = (x + 0.5 - ix) / A, r = shapeR(u, v, shape); if (r > 1) continue;
                let c;
                if (outer) {
                  const rr2 = u * u + v * v;
                  if (isCyber) c = r > 0.85 ? cybC.hi : (rr2 > 0.22 && rr2 < 0.34) ? cybC.neo : rr2 < 0.055 ? cybC.acc : (Math.abs(u) < 0.07 || Math.abs(v) < 0.07) ? cybC.dim : cybC.body;
                  else if (isGold && rr2 < 0.05) c = goldGem;
                  else if (isForge && rr2 > 0.23 && rr2 < 0.34) c = flameP[2];
                  else c = rr2 > 0.23 && rr2 < 0.36 ? IR[(u - v) * lightSide < 0 ? 4 - tilt : 2] : rr2 < 0.026 ? IR[4] : r > 0.85 ? IR[v > 0 ? 2 : 4 - tilt] : IR[3 - tilt];
                } else c = surf(u, -v, 3, r > 0.9 ? IR[2] : IR[3], null);
                d[y * n + x] = c;
              }
            }
          }
          const out = []; for (const v of [-1, -2.15, -3.1]) { P3(0.1, v, TH * 0.5); out.push(px, py); }
          return out;
        }

        const syr = new Uint8Array(16), syrOrder = [];
        for (let k = 0; k < 16; k++) syrOrder.push(k);
        syrOrder.sort((a, b) => (Math.hypot((a % 4) - 1.5, (a >> 2) - 1.5) + K.hash(a, 3, seed) * 1.2) - (Math.hypot((b % 4) - 1.5, (b >> 2) - 1.5) + K.hash(b, 3, seed) * 1.2));

        function plated(cx, cy, scale, h0, layers, syrN) {
          if (scale === 1 && layers === 2 && syrN === 16 && cx === plx && cy === ply && h0 === 3) { stamp(d, platedFullS); return; }
          syr.fill(0); for (let k = 0; k < syrN; k++) syr[syrOrder[k]] = 1;
          const a = PA * scale, b = PB * scale;
          for (let L2 = layers - 1; L2 >= 0; L2--) {
            const yo = cy - h0 + L2 * 1.5;
            for (let x = Math.max(0, Math.floor(cx - a)); x <= Math.min(n - 1, Math.ceil(cx + a)); x++) {
              const u = (x + 0.5 - cx) / a; if (Math.abs(u) > 1) continue;
              const u2 = u * u, vf = shape === 'Round' ? Math.sqrt(Math.max(0, 1 - u2)) : Math.sqrt(Math.sqrt(Math.max(0, 1 - u2 * u2)));
              for (let y = Math.max(0, Math.floor(yo - b * SQ) - 1); y <= Math.min(n - 1, Math.ceil(yo + b * SQ) + 2); y++) {
                const v = (yo - (y + 0.5)) / (b * SQ), rr = shapeR(u, v, shape);
                if (L2 === 0 && rr <= 1) d[y * n + x] = surf(u, v, 2, rr > 0.88 ? WAF_P[v > 0 ? 3 : 2] : WAF_P[3], syr);
                else if (v < 0 && rr > 1 && y + 0.5 <= yo + vf * b * SQ + 2) d[y * n + x] = isCyber ? (y + 0.5 > yo + vf * b * SQ + 1.2 ? cybC.neo : cybC.body) : (y + 0.5 > yo + vf * b * SQ + 1.2 ? WAF_P[0] : WAF_P[1]);
                else if (L2 > 0 && rr <= 1) d[y * n + x] = isCyber ? cybC.dim : WAF_P[2];
              }
            }
          }
        }
        const platedFullS = (() => {
          const tmp = new Uint32Array(n * n);
          syr.fill(1);
          for (let L2 = 1; L2 >= 0; L2--) {
            const yo = ply - 3 + L2 * 1.5;
            for (let x = Math.max(0, Math.floor(plx - PA)); x <= Math.min(n - 1, Math.ceil(plx + PA)); x++) {
              const u = (x + 0.5 - plx) / PA; if (Math.abs(u) > 1) continue;
              const u2 = u * u, vf = shape === 'Round' ? Math.sqrt(Math.max(0, 1 - u2)) : Math.sqrt(Math.sqrt(Math.max(0, 1 - u2 * u2)));
              for (let y = Math.max(0, Math.floor(yo - PB * SQ) - 1); y <= Math.min(n - 1, Math.ceil(yo + PB * SQ) + 2); y++) {
                const v = (yo - (y + 0.5)) / (PB * SQ), rr = shapeR(u, v, shape);
                if (L2 === 0 && rr <= 1) tmp[y * n + x] = surf(u, v, 2, rr > 0.88 ? WAF_P[v > 0 ? 3 : 2] : WAF_P[3], syr);
                else if (v < 0 && rr > 1 && y + 0.5 <= yo + vf * PB * SQ + 2) tmp[y * n + x] = isCyber ? (y + 0.5 > yo + vf * PB * SQ + 1.2 ? cybC.neo : cybC.body) : (y + 0.5 > yo + vf * PB * SQ + 1.2 ? WAF_P[0] : WAF_P[1]);
                else if (L2 > 0 && rr <= 1) tmp[y * n + x] = isCyber ? cybC.dim : WAF_P[2];
              }
            }
          }
          const out = []; for (let i = 0; i < n * n; i++) if (tmp[i]) out.push(i, tmp[i]); return out;
        })();

        const berries = [];
        for (let k = 0; k < nb; k++) {
          const a = (k + K.hash(k, 1, seed) * 0.55) / nb * TAU, rr = 0.34 + K.hash(k, 2, seed) * 0.28;
          berries.push({ u: Math.cos(a) * rr, v: Math.sin(a) * rr, kind: topK === 'Banana' ? (k % 3 ? 1 : 0) : k & 1, t: 6.0 + k * 0.32 });
        }
        berries.sort((p, q) => q.v - p.v);

        function drawBerry(x, y, kind) {
          if (isCyber) {
            const c = kind === 0 ? cybC.accHi : cybC.hi;
            put(g, x + 1, y + 1, WHITE); put(g, x, y + 1, c); put(g, x + 2, y + 1, c); put(g, x + 1, y, c); put(g, x + 1, y + 2, cybC.void);
            put(g, x, y, cybC.void); put(g, x + 2, y, cybC.void);
            return;
          }
          const C0 = TP_P[kind];
          if (kind === 0) {
            rect(g, x, y, 3, 3, C0[1]); put(g, x, y, C0[2]); put(g, x + 1, y + 1, C0[2]); put(g, x + 2, y + 2, C0[0]);
            for (let q = 0; q < 3; q++) put(g, x + q, y + 3, ink);
            put(g, x - 1, y + 1, ink); put(g, x - 1, y + 2, ink); put(g, x + 3, y + 1, ink); put(g, x + 3, y + 2, ink);
          } else {
            rect(g, x - 1, y, 4, 2, C0[1]); rect(g, x, y + 2, 2, 1, C0[1]); put(g, x - 1, y, C0[2]); put(g, x, y, C0[3]); put(g, x + 1, y + 1, C0[2]); put(g, x + 2, y + 1, C0[0]); put(g, x + 1, y + 2, C0[0]);
            if (topK !== 'Banana' && topK !== 'Butter Pat' && topK !== 'Whipped Cream') { put(g, x, y - 1, hx('#4a6a2a')); put(g, x + 1, y - 1, hx('#6a8a36')); }
            put(g, x - 2, y, ink); put(g, x - 2, y + 1, ink); put(g, x + 3, y, ink); put(g, x + 3, y + 1, ink); put(g, x - 1, y + 2, ink); put(g, x + 2, y + 2, ink); put(g, x, y + 3, ink); put(g, x + 1, y + 3, ink);
          }
        }

        function peek() {
          const bA = A + 2.2, bB = B * SQ + 2.8, cy = iy - 1;
          for (let y = Math.max(0, Math.floor(cy - bB)); y <= Math.min(n - 1, Math.ceil(cy + bB)); y++) for (let x = Math.max(0, Math.floor(ix - bA)); x <= Math.min(n - 1, Math.ceil(ix + bA)); x++) {
            const u = (x + 0.5 - ix) / bA, v = (cy - (y + 0.5)) / bB; if (shapeR(u, v, shape) > 1) continue;
            if (shapeR((x + 0.5 - ix) / A, (cy - (y + 0.5)) / (B * SQ), shape) <= 1) continue;
            d[y * n + x] = isCyber ? ((x + y) & 1 ? cybC.hi : cybC.acc) : ((x + y) % 4 === 0 ? WAF_P[2] : u * lightSide < -0.3 || v > 0.6 ? WAF_P[4] : WAF_P[3]);
          }
        }

        const plateDraw = () => {
          if (isCyber) {
            K.ell(g, plx, ply, 11, 5.2, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.82 ? cybC.hi : r > 0.65 ? cybC.dim : cybC.void; });
          } else {
            K.ell(g, plx, ply, 11, 5.2, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.82 ? (ny > 0 ? PL_P[1] : PL_P[3]) : r > 0.62 ? PL_P[2] : PL_P[3]; });
          }
        };

        const PER = 12, steamPh = K.hash(seed, 5) * 4;
        const jugC = isCyber ? [cybC.body, cybC.dim, cybC.neo, cybC.hi] : litRamp(pal('#4a5a7a #6a7ea0 #94a8c4 #c4d2e2 #eef2f6'), hx('#fff0d0'), hx('#3a4a6a'));
        const extraTops = [], syrupDrops = [], sparks = [];
        let t0 = 0.4, flameBoost = 0, tapSeq = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            tapSeq++;
            const tx = Math.round(tp.x * n), ty = Math.round(tp.y * n);
            if (Math.hypot(tx - plx, ty - ply) < 12) {
              // Drop an extra topping onto the plated waffle!
              extraTops.push({ x: clamp(tx, Math.round(plx - 6), Math.round(plx + 6)), y: clamp(ty, Math.round(ply - 6), Math.round(ply - 1)), kind: tapSeq & 1, t0: t });
              if (extraTops.length > 6) extraTops.shift();
            } else {
              // Flip the iron lid open/closed with a steam puff & flame flare!
              const cur = (t - t0) % PER;
              t0 = cur > 0.9 && cur < 8.7 ? t - 8.72 : t - 0.92;
              flameBoost = 1.0;
            }
            for (let k = 0; k < 6; k++) {
              const a = k / 6 * TAU;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 10, vy: Math.sin(a) * 8 - 6, t0: t });
            }
            if (sparks.length > 24) sparks.splice(0, sparks.length - 24);
          }
          const dragging = g.input.down && g.input.inside;
          if (dragging) {
            flameBoost = Math.min(1.4, flameBoost + 0.18);
            const dx = Math.round(g.input.x * n), dy = Math.round(g.input.y * n);
            syrupDrops.push({ x: dx, y: dy, t0: t });
            if (syrupDrops.length > 26) syrupDrops.shift();
          } else {
            flameBoost *= 0.9;
          }

          if (t - t0 >= PER) t0 += PER * Math.floor((t - t0) / PER);
          const c = t - t0;
          d.set(bg.d);

          // Cyber-Grid Horizon animated perspective floor pulse
          if (isCyber) {
            const pRows = [14, 17, 21, 26, 32, 39, 47];
            const waveY = pRows[Math.floor(t * 7) % pRows.length];
            const row = waveY * n;
            for (let x = 0; x < n; x++) {
              const cur = d[row + x];
              if (cur === cybC.neo || cur === cybC.dim) d[row + x] = WHITE;
              else if (cur === cybC.void) d[row + x] = cybC.dim;
            }
          }

          // Burner flames (gas blue / volcanic forge / golden pearls / cyber plasma arcs)
          for (let k = 0; k < 22; k += 2) {
            const a = k / 22 * TAU, fl = 0.55 + 0.45 * K.hash(k, Math.floor(t * 8), seed) + flameBoost * 0.5;
            if (Math.sin(a) < -0.3) continue;
            const xf = Math.round(ix + Math.cos(a) * (A + 0.5)), yf = Math.round(iy + 3.5 + Math.sin(a) * (B * SQ + 0.5));
            put(g, xf, yf, flameP[0]); put(g, xf + 1, yf, flameP[1]); put(g, xf, yf - 1, flameP[1]); put(g, xf + 1, yf - 1, flameP[2]);
            if (fl > 0.6) put(g, xf + (k & 2 ? 1 : 0), yf - 2, flameP[3]);
            if (fl > 1.0) put(g, xf + (k & 2 ? 1 : 0), yf - 3, WHITE);
          }

          const OPEN = 1.05;
          const a = c < 0.9 ? 0 : c < 1.7 ? ease((c - 0.9) / 0.8) * OPEN : c < 8.7 ? OPEN : c < 9.5 ? (1 - ease((c - 8.7) / 0.8)) * OPEN : 0;
          const kind = c < 5.0 ? 2 : c < 5.6 ? 0 : 1;
          const spread = c < 5.6 ? 0 : clamp((c - 5.65) / 1.0, 0, 1) * 1.2;
          cook = clamp((c - 6.6) / 2.0, 0, 1) * 0.8;
          bottom(kind, spread);
          if (a < 0.3) peek();

          const hb0 = [ix + 1, iy + B * SQ + 1.5], hb1 = [ix + 3, iy + B * SQ + 7], hb2 = [ix + 4, iy + B * SQ + 12];
          const gripC = isCyber ? cybC.body : isGold ? IR[3] : isForge ? hx('#3a201a') : hx('#5a3420');
          const gripH = isCyber ? cybC.hi : isGold ? IR[4] : isForge ? flameP[2] : hx('#8a5a36');
          K.thick(g, hb0[0], hb0[1], hb1[0], hb1[1], 2, IR[1]); K.thick(g, hb1[0], hb1[1], hb2[0], hb2[1], 3, gripC); X.line(g, hb1[0] - 1, hb1[1] + 1, hb2[0] - 1, hb2[1], gripH);
          const hl = lid(a);
          commitLid();
          const lh1 = [Math.round(hl[2]) - 1, Math.round(hl[3])], lh2 = [Math.round(hl[4]) - 1, Math.round(hl[5])];
          K.thick(g, Math.round(hl[0]) - 1, Math.round(hl[1]), lh1[0], lh1[1], 2, IR[2]); K.thick(g, lh1[0], lh1[1], lh2[0], lh2[1], 3, gripC); X.line(g, lh1[0] - 1, lh1[1], lh2[0] - 1, lh2[1], gripH);

          // Cyber-Grid live laser hinge-angle vector arc
          if (isCyber) {
            const arcSteps = Math.max(3, Math.round(a * 8));
            for (let k = 0; k <= arcSteps; k++) {
              const aa = k / 8;
              put(g, Math.round(ix + A + 2 - Math.cos(aa) * 2), Math.round(iy - B * SQ - Math.sin(aa) * 8), k === arcSteps ? WHITE : cybC.acc);
            }
          }

          if (c > 5.3 && c < 6.7) {
            const k = c < 5.6 ? ease((c - 5.3) / 0.3) : c > 6.4 ? 1 - ease((c - 6.4) / 0.3) : 1;
            const jx = Math.round(ix + (1 - k) * 14 * (flipX ? -1 : 1) + (flipX ? -9 : 9)), jy = iy - 14;
            K.ell(g, jx, jy, 4, 3.5, (x, y, nx, ny) => nx * lightSide < -0.3 ? jugC[3] : ny > 0.4 ? jugC[1] : jugC[2]);
            const lipx = jx - (flipX ? -4 : 4);
            rect(g, lipx - 1, jy - 3, 3, 2, jugC[3]); put(g, lipx, jy - 3, BAT_P[2]);
            for (let y = jy - 2; y < jy + 3; y++) put(g, jx + (flipX ? -5 : 5), y, jugC[1]);
            if (k > 0.9 && c > 5.65 && c < 6.45) for (let y = jy - 2; y < iy; y++) { const x = Math.round(lerp(lipx - (flipX ? -1 : 1), ix, clamp((y - jy + 2) / 5, 0, 1))); put(g, x, y, BAT_P[3]); put(g, x + 1, y, BAT_P[1]); }
          }

          plateDraw();
          if (c >= 5.0 && c < 5.9) {
            const k = ease((c - 5.0) / 0.9), cx = lerp(ix, plx, k), cy = lerp(iy, ply - 3, k) - Math.sin(k * Math.PI) * 9;
            plated(plx, ply, 1, 3, 2, 16);
            for (const b of berries) drawBerry(Math.round(plx + b.u * PA) - 1, Math.round(ply - 3 - b.v * PB * SQ) - 1, b.kind);
            plated(cx, cy, lerp(1.25, 1, k), 1, 1, 0);
          } else {
            const fresh = c >= 5.9, syrN = fresh ? Math.floor(clamp((c - 7.6) / 3.2, 0, 1) * 16) : 16;
            plated(plx, ply, 1, 3, 2, syrN);
            for (const b of berries) {
              const tb = fresh ? c - b.t : 99; if (tb < 0) continue;
              const fall = tb < 0.35 ? (1 - tb / 0.35) ** 2 * 14 : tb < 0.5 ? Math.sin((tb - 0.35) / 0.15 * Math.PI) : 0;
              drawBerry(Math.round(plx + b.u * PA) - 1, Math.round(ply - 3 - b.v * PB * SQ - fall) - 1, b.kind);
            }
            if (fresh && c > 7.4 && c < 11.0) {
              const k = (c - 7.4) / 3.6, sxp = Math.round(plx + Math.sin(k * TAU * 1.5) * PA * 0.5), syp = Math.round(ply - 3 - Math.cos(k * TAU) * 1.5);
              for (let y = 0; y < syp; y++) put(g, sxp + ((y + Math.floor(t * 6)) % 7 === 0 ? 1 : 0), y, y % 3 ? SY_P[2] : SY_P[3]);
              put(g, sxp - 1, syp, SY_P[2]); put(g, sxp + 1, syp, SY_P[1]);
            }
            if (syrN > 6) { const gx0 = Math.round(plx - PA * 0.5 + ((t * 3) % 10)); put(g, gx0, ply - 3, SY_P[3]); }
          }
          // Extra toppings dropped by tapping the plate!
          for (const et of extraTops) {
            const age = t - et.t0, fall = age < 0.3 ? (1 - age / 0.3) ** 2 * 10 : 0;
            drawBerry(et.x, Math.round(et.y - fall), et.kind);
          }

          // Interactive hold-and-drag syrup drizzle stream + lingering glistening drops
          if (dragging) {
            const dx = Math.round(g.input.x * n), dy = Math.round(g.input.y * n);
            for (let y = 0; y <= dy; y++) put(g, dx + ((y + Math.floor(t * 8)) % 6 === 0 ? 1 : 0), y, y % 3 ? SY_P[2] : SY_P[3]);
            put(g, dx - 1, dy, SY_P[3]); put(g, dx + 1, dy, SY_P[2]);
          }
          for (let k = syrupDrops.length - 1; k >= 0; k--) {
            const sd = syrupDrops[k], age = t - sd.t0; if (age > 2.2) { syrupDrops.splice(k, 1); continue; }
            put(g, sd.x, sd.y, SY_P[3]); put(g, sd.x + 1, sd.y, SY_P[2]);
          }

          // Steam wisps (fast lightweight loop)
          const seamY = Math.round(iy + B * SQ - 0.5);
          if (a < 0.25 || isForge) for (let w = 0; w < 3; w++) for (let k = 0; k < 6; k++) {
            const p = (t * 0.55 + w * 0.33 + k * 0.12 + steamPh) % 1, yy = Math.round(seamY - 2 - p * 16), xx = Math.round(ix - 6 + w * 6 + Math.sin(p * 5 + t + w) * 2 * p);
            if (p > 0.8 || (p > 0.5 && (k & 1)) || yy < 0 || xx < 0 || xx >= n) continue;
            d[yy * n + xx] = isCyber ? mix(d[yy * n + xx], cybC.hi, 0.72 - p * 0.45) : mix(d[yy * n + xx], steamC, 0.6 - p * 0.45);
          }
          // Steam puff on lid open (fast box-radius without Math.hypot)
          if (c > 0.9 && c < 2.6) {
            const k = (c - 0.9) / 1.7, al = (1 - k) * 0.48;
            for (let b = 0; b < 5; b++) {
              const bx = ix + (K.hash(b, 1, seed) - 0.5) * 14 + Math.sin(c * 2 + b) * 1.5, by = iy - 4 - k * 20 - K.hash(b, 2, seed) * 5;
              const r = 2 + k * 2.8, r2 = r * r;
              for (let y = Math.max(0, Math.floor(by - r)); y <= Math.min(n - 1, Math.ceil(by + r)); y++) for (let x = Math.max(0, Math.floor(bx - r)); x <= Math.min(n - 1, Math.ceil(bx + r)); x++) {
                const dx = x + 0.5 - bx, dy = y + 0.5 - by; if (dx * dx + dy * dy > r2) continue;
                const i = y * n + x; d[i] = isCyber ? mix(d[i], cybC.neo, al) : mix(d[i], steamC, al);
              }
            }
          }
          // Forge embers / Goldsmith sparkles / Tap sparks
          if (isForge) {
            for (let k = 0; k < 8; k++) {
              const ep = (t * 0.7 + k * 0.17) % 1;
              const ex = Math.round(ix - 10 + ((k * 7 + seed) % 21) + Math.sin(t * 3 + k) * 2), ey = Math.round(iy + 4 - ep * 32);
              if (ey >= 0 && ey < n && ex >= 0 && ex < n) put(g, ex, ey, ep < 0.4 ? WHITE : flameP[2]);
            }
          } else if (isGold) {
            for (let k = 0; k < 4; k++) if (((Math.floor(t * 5) + k) % 4) === 0) {
              const gx0 = ix - 8 + ((k * 5 + seed) % 17), gy0 = iy - 5 + ((k * 3) % 10);
              star4(g, gx0, gy0, IR[4], 1);
            }
          }
          for (let k = sparks.length - 1; k >= 0; k--) {
            const sp = sparks[k], age = t - sp.t0; if (age > 1.5) { sparks.splice(k, 1); continue; }
            put(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age + 12 * age * age), age < 0.35 ? WHITE : flameP[2]);
          }
          // Rare Find overlays (Standard Waffle Iron only)
          if (rareTier === 1) {
            // Rare · Cinnamon Dust: copper cinnamon shaker on counter corner + glittering cinnamon-sugar motes floating onto the plated stack
            const shx = flipX ? 4 : n - 7, shy = 18;
            const cD = hx('#5e2810'), cM = hx('#b85a24'), cH = hx('#f2a65a'), cCap = hx('#e8ecee');
            rect(g, shx - 1, shy - 3, 4, 5, cM);
            rect(g, shx - 1, shy - 3, 1, 5, cH);
            rect(g, shx + 2, shy - 3, 1, 5, cD);
            rect(g, shx - 1, shy - 5, 4, 2, cCap);
            put(g, shx, shy - 5, cD); put(g, shx + 2, shy - 5, cD);
            // warm twinkling cinnamon-sugar dust drifting over the waffle plate
            for (let k = 0; k < 6; k++) {
              const p = (t * 0.55 + k * 0.17) % 1;
              const dx1 = Math.round(plx - 5 + ((k * 3 + Math.sin(t * 2 + k) * 2) % 11));
              const dy1 = Math.round(ply - 14 + p * 12);
              if (dx1 >= 0 && dx1 < n && dy1 >= 0 && dy1 < n) put(g, dx1, dy1, (k & 1) ? hx('#ffe8a4') : hx('#e49642'));
            }
          } else if (rareTier === 2) {
            // Secret · Honeybee Scout: plump golden-striped honeybee hovering in a figure-8 over the waffles & syrup!
            const bx1 = clamp(Math.round(plx + Math.sin(t * 2.1) * 7.5), 4, n - 5);
            const by1 = clamp(Math.round(ply - 14 + Math.sin(t * 4.2) * 3.2), 4, n - 5);
            const dirB = Math.cos(t * 2.1) >= 0 ? 1 : -1;
            const wingUp = (Math.floor(t * 12) & 1);
            const bY = hx('#ffd43c'), bHi = hx('#fff6a8'), bDk = hx('#241812'), wC = hx('#eaf6ff');
            // shimmering golden trail speck
            put(g, bx1 - dirB * 4, by1 + 1, bHi);
            // fluttering wings
            put(g, bx1 - 1, by1 - 1 - wingUp, WHITE); put(g, bx1, by1 - 1 - wingUp, wC);
            put(g, bx1 + 1, by1 - 2 + wingUp, wC);
            // striped plump body (5x2)
            put(g, bx1 - 2, by1, bDk); put(g, bx1 - 1, by1, bY); put(g, bx1, by1, bDk); put(g, bx1 + 1, by1, bY); put(g, bx1 + 2, by1, bDk);
            put(g, bx1 - 1, by1 + 1, bHi); put(g, bx1, by1 + 1, bDk); put(g, bx1 + 1, by1 + 1, bY);
            // tiny stinger & glint
            put(g, bx1 - dirB * 3, by1, bDk);
            if ((Math.floor(t * 5) % 3) === 0) put(g, bx1 + dirB * 2, by1 - 2, bHi);
          }
        };
      }

      // ================= LEGENDARY 0: EMBER FORGE =================
      if (leg && leg.id === 0) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const flmK = wpick(LR, [['Solar Forge', 34], ['Dragon Crimson', 33], ['Blue Furnace', 33]]);
        const hrtK = wpick(LR, [['Basalt Bricks', 34], ['Anvil Iron', 33], ['Runed Stone', 33]]);
        const shpK = wpick(LR, [['Belgian', 36], ['Round', 32], ['Clover', 32]]);
        const lFlip = LR.bool(0.5), ix = lFlip ? 18 : 32, iy = 31, plx = lFlip ? 38.5 : 11.5, ply = 42;
        T(g, 'Flame', flmK); T(g, 'Hearth', hrtK); T(g, 'Shape', shpK); T(g, 'Heat', 'Volcanic');

        const FLM = {
          'Solar Forge': pal('#9a2208 #df5412 #ff9824 #ffe878'),
          'Dragon Crimson': pal('#6a0814 #b81628 #f4444a #ffb8a8'),
          'Blue Furnace': pal('#162c8a #2468d4 #52b8ff #c8f4ff'),
        }[flmK];
        const bg = { n, d: new Uint32Array(n * n) };
        const ST_F = hrtK === 'Basalt Bricks' ? pal('#140d10 #22161a #322226 #483236') : hrtK === 'Anvil Iron' ? pal('#16161e #242430 #343444 #4c4c60') : pal('#181018 #2a1c28 #3e2a3a #583e50');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y < 9 ? (((x + (y >> 2 & 1) * 4) % 8 === 0 || y % 4 === 3) ? ST_F[0] : ST_F[2]) : ST_F[y === 9 ? 3 : 1];
          if (hrtK === 'Runed Stone' && y > 10 && y < 22 && (x === 8 || x === 42) && (y & 1)) c = FLM[1];
          // Glowing coal embers beneath iron
          if (y > 18 && Math.hypot(x - ix, (y - iy) * 1.4) < 17 && K.hash(x, y, seed) < 0.14) c = FLM[0];
          bg.d[y * n + x] = c;
        }
        K.glow(bg, ix, iy + 3, 20, FLM[1], 4, 0.38);
        K.ell(bg, plx + 1, ply + 1.5, 11, 5.2, ST_F[0]);

        return buildIronWorld({
          bg, IR: pal('#1e181e #342a30 #504248 #7a666c #b49aa0'),
          WAF_P: flmK === 'Blue Furnace' ? pal('#22488a #3c78c8 #6cb4f2 #a8dcff #e0f6ff #ffffff') : pal('#6a1e08 #b84210 #ec7818 #ffb838 #ffe888 #fff8d0'),
          BAT_P: pal('#8a3210 #c85a1c #f29434 #ffd478'),
          PLIN: pal('#160c0e #2c1618 #4c2220 #78342a'),
          SY_P: FLM,
          TP_P: [FLM, pal('#7a1214 #d42828 #ff7248 #ffe498')],
          PL_P: pal('#1c1820 #342e38 #504854 #726878 #9c92a4'),
          flameP: FLM, steamC: FLM[3], ink: hx('#100a0e'),
          ix, iy, plx, ply, shape: shpK, lightSide: lFlip ? 1 : -1, flipX: lFlip, isForge: true, isGold: false, isCyber: false,
        });
      }

      // ================= LEGENDARY 1: VECTOR PRESS =================
      if (leg && leg.id === 1) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const cirK = wpick(LR, [['Cyan Overdrive', 34], ['Solar Clu', 33], ['Ultraviolet Pulse', 33]]);
        const horK = wpick(LR, [['Synth Sun', 34], ['Data Towers', 33], ['Laser Grid', 33]]);
        const shpK = wpick(LR, [['Belgian', 36], ['Round', 32], ['Clover', 32]]);
        const lFlip = LR.bool(0.5), ix = lFlip ? 18 : 32, iy = 31, plx = lFlip ? 38.5 : 11.5, ply = 42;
        T(g, 'Circuit', cirK); T(g, 'Horizon', horK); T(g, 'Shape', shpK); T(g, 'Grid', 'Cyber Horizon');

        const CYB = {
          'Cyan Overdrive': { void: hx('#050918'), body: hx('#0d1630'), dim: hx('#144a78'), neo: hx('#18c8ff'), hi: hx('#98f6ff'), acc: hx('#ff2ea6'), accHi: hx('#ffb4e4') },
          'Solar Clu': { void: hx('#0a0616'), body: hx('#1a1228'), dim: hx('#783a10'), neo: hx('#ff9418'), hi: hx('#ffe888'), acc: hx('#24e8ff'), accHi: hx('#c4fbff') },
          'Ultraviolet Pulse': { void: hx('#07061a'), body: hx('#181034'), dim: hx('#6620a4'), neo: hx('#d442ff'), hi: hx('#f4bcff'), acc: hx('#22f0ff'), accHi: hx('#c4fcff') },
        }[cirK];
        const HY = 11;
        const hRows = new Set([14, 17, 21, 26, 32, 39, 47]);
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = CYB.void;
          if (y < HY) {
            if (horK === 'Synth Sun') {
              const d2 = (x - 25) * (x - 25) + (y - HY) * (y - HY);
              if (d2 < 86 && (y % 2 === 0 || y < 6)) c = d2 < 26 ? WHITE : d2 < 52 ? CYB.accHi : CYB.acc;
            } else if (horK === 'Laser Grid') {
              const dz = (HY - y) / HY;
              const gx = (x - 25) / (0.18 + dz * 1.45);
              if (Math.abs(gx - Math.round(gx / 6) * 6) < 0.36 || y === 3 || y === 7) c = CYB.dim;
            }
            if (y === HY - 1) c = mix(c, CYB.neo, 0.45);
          } else if (y === HY) {
            c = Math.abs(x - 25) < 10 ? WHITE : Math.abs(x - 25) < 20 ? CYB.hi : CYB.neo;
          } else {
            // Glowing perspective wireframe floor radiating from vanishing point (25, HY)
            const dz = (y - HY) / (n - HY);
            const gx = (x - 25) / (0.18 + dz * 1.38);
            const onV = Math.abs(gx - Math.round(gx / 6) * 6) < 0.36;
            const onH = hRows.has(y);
            if (y === HY + 1) c = mix(CYB.void, CYB.neo, 0.32);
            else if (onV && onH) c = CYB.hi;
            else if (onV || onH) c = y < 18 ? CYB.neo : CYB.dim;
          }
          bg.d[y * n + x] = c;
        }
        if (horK === 'Data Towers') {
          // Razor-lit obsidian cyber skyline silhouettes along the electric horizon
          const towers = [[2, 5, 6], [9, 3, 5], [16, 6, 6], [28, 4, 6], [36, 2, 6], [43, 5, 5]];
          for (const [tx, ty, tw] of towers) {
            for (let y = ty; y < HY; y++) for (let x = tx; x < tx + tw; x++) {
              const edge = x === tx || x === tx + tw - 1 || y === ty;
              const bus = (x === tx + (tw >> 1)) && (y > ty + 1) && ((y & 1) === 0);
              put(bg, x, y, edge ? (y === ty ? CYB.hi : CYB.neo) : bus ? CYB.acc : CYB.body);
            }
          }
        }
        K.glow(bg, ix, iy + 3, 18, CYB.neo, 3, 0.28);

        const cybRamp = [CYB.void, CYB.body, CYB.dim, CYB.neo, CYB.hi];
        return buildIronWorld({
          bg, IR: cybRamp, WAF_P: [CYB.void, CYB.body, CYB.dim, CYB.neo, CYB.hi, WHITE], BAT_P: [CYB.dim, CYB.neo, CYB.hi, WHITE],
          PLIN: [CYB.void, CYB.body, CYB.dim, CYB.neo], SY_P: [CYB.dim, CYB.acc, CYB.accHi, WHITE], TP_P: [cybRamp, cybRamp], PL_P: cybRamp,
          flameP: [CYB.acc, CYB.acc, CYB.accHi, WHITE], steamC: CYB.hi, ink: CYB.void,
          ix, iy, plx, ply, shape: shpK, lightSide: lFlip ? 1 : -1, flipX: lFlip, isForge: false, isGold: false, isCyber: true, cybC: CYB,
        });
      }

      // ================= LEGENDARY 2: GOLDSMITH =================
      if (leg && leg.id === 2) {
        const LR = leg.R; for (let k = 0; k < 6; k++) LR();
        const velK = wpick(LR, [['Royal Plum', 34], ['Imperial Emerald', 33], ['Crimson Damask', 33]]);
        const gemK = wpick(LR, [['Ruby Studs', 34], ['Sapphire Studs', 33], ['Pearl Trim', 33]]);
        const gildK = wpick(LR, [['Burnished Gold', 36], ['Rose Gold', 32], ['Platinum Crown', 32]]);
        const shpK = wpick(LR, [['Clover', 36], ['Round', 32], ['Belgian', 32]]);
        const lFlip = LR.bool(0.5), ix = lFlip ? 18 : 32, iy = 31, plx = lFlip ? 38.5 : 11.5, ply = 42;
        T(g, 'Velvet', velK); T(g, 'Inlay', gemK); T(g, 'Gilding', gildK); T(g, 'Shape', shpK);

        const VEL = {
          'Royal Plum': pal('#180a22 #281238 #3e1e54 #5a2e76'),
          'Imperial Emerald': pal('#0a1c18 #123028 #1e4a3e #2e6a58'),
          'Crimson Damask': pal('#220a10 #3a121c #581e2c #7a2c40'),
        }[velK];
        const GLD = {
          'Burnished Gold': pal('#5a380c #9a6816 #d8a228 #f6d260 #fff6ba'),
          'Rose Gold': pal('#5c2624 #9a4a44 #d47c70 #f4b2a4 #ffe6dc'),
          'Platinum Crown': pal('#3a3e4e #6a7288 #a2acc2 #d4dcee #f6faff'),
        }[gildK];
        const GEM = gemK === 'Ruby Studs' ? hx('#e82c4a') : gemK === 'Sapphire Studs' ? hx('#3c78f2') : hx('#fff8ee');
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const damask = ((x + y) % 8 === 0 || (x - y + 60) % 8 === 0) && y < 9;
          bg.d[y * n + x] = y === 9 ? GLD[3] : y === 10 ? GLD[1] : damask ? GLD[2] : VEL[y < 9 ? 2 : 1];
        }
        K.glow(bg, ix, iy + 3, 18, GLD[3], 3, 0.25);
        K.ell(bg, plx + 1, ply + 1.5, 11, 5.2, VEL[0]);

        return buildIronWorld({
          bg, IR: GLD,
          WAF_P: pal('#7a4810 #b47418 #e2a62c #f8cf5c #ffea9c #fffbe0'),
          BAT_P: pal('#c4a468 #e4ca90 #f4e2b4 #fff6d8'),
          PLIN: pal('#2a1c0a #4c3210 #785218 #b28228'),
          SY_P: pal('#7a480c #c48214 #f0b830 #fff094'),
          TP_P: [pal('#3a0814 #a81832 #f85a72'), pal('#22104a #4832a8 #9282f8 #e8e2ff')],
          PL_P: pal('#6a6474 #b0a8b4 #e0d8dc #f4eef0 #fffcfc'),
          flameP: pal('#a86814 #e4a428 #ffe278 #fff8d0'), steamC: hx('#fff6d8'), ink: VEL[0],
          ix, iy, plx, ply, shape: shpK, lightSide: lFlip ? 1 : -1, flipX: lFlip, isForge: false, isGold: true, goldGem: GEM, isCyber: false,
        });
      }

      // ================= STANDARD WAFFLE IRON =================
      const rf = rareOf(g, 'Waffle Iron', 'Cinnamon Dust', 'Honeybee Scout');
      T(g, 'Rare Find', rf.label);
      const ink = hx('#120e14');
      const LT = {
        Morning: { key: hx('#fff0d0'), amb: hx('#3a4a6a') },
        Golden: { key: hx('#ffd288'), amb: hx('#4a3c58') },
        Evening: { key: hx('#ffc890'), amb: hx('#3a2e56') },
        Midnight: { key: hx('#ffdca0'), amb: hx('#1e2240') },
      }[lightK];
      const key = LT.key, amb = LT.amb;
      const IR = litRamp(IRONS[ironK], key, amb, 0.1, 0.12), ST = litRamp(STOVES[stoveK], key, amb, 0.1, 0.15);
      const ix = flip ? 18 : 32, iy = 31, plx = flip ? 38.5 : 11.5, ply = 42;

      const bg = { n, d: new Uint32Array(n * n) };
      const TILE = litRamp([pal('#5a6478 #7e889a #a4acb8 #c6ccd4 #e4e8ec'), pal('#3e5e58 #56807a #78a49a #9cc4b8 #c4e0d4'), pal('#6a5440 #8e745a #b2987a #d0b89a #ecdcc2')][tilePick], key, amb, 0.1, 0.2);
      const BY = 8;
      for (let y = 0; y < BY; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = (x + (y >> 2 & 1) * 3) % 6 === 0 || y % 4 === 3 ? TILE[1] : TILE[(x - (side < 0 ? 0 : n)) * side > -18 ? 3 : 2];
      const wx0 = side < 0 ? 2 : n - 15;
      for (let y = 0; y < BY - 1; y++) for (let x = wx0; x < wx0 + 13; x++) {
        const fr = x === wx0 || x === wx0 + 12 || y === BY - 2 || x === wx0 + 6;
        bg.d[y * n + x] = fr ? hx('#e8e2d6') : lightK === 'Midnight' ? (y < 3 ? hx('#121836') : hx('#1e2850')) : lightK === 'Evening' ? (y < 3 ? hx('#e89a7a') : hx('#f8c890')) : lightK === 'Golden' ? (y < 3 ? hx('#f0b868') : hx('#ffe6a4')) : (y < 3 ? hx('#9cc8ea') : hx('#c8e2f2'));
      }
      if (lightK === 'Midnight') { put(bg, wx0 + 3, 2, hx('#fff6c8')); put(bg, wx0 + 9, 4, hx('#fff6c8')); }
      for (let y = BY; y < n; y++) for (let x = 0; x < n; x++) {
        let k = y === BY ? 4 : y === BY + 1 ? 1 : 2;
        bg.d[y * n + x] = lightK === 'Midnight' ? mix(ST[k], amb, 0.35) : ST[k];
      }
      // Golden morning sunbeam slanting across stove
      if (lightK === 'Golden') {
        for (let y = BY + 2; y < n; y++) for (let x = 0; x < n; x++) {
          const sx0 = side < 0 ? 6 + (y - BY) * 0.55 : n - 7 - (y - BY) * 0.55;
          if (Math.abs(x - sx0) < 6) bg.d[y * n + x] = mix(bg.d[y * n + x], key, 0.22);
        }
      }
      // Far counter prop (Burner / Moka Pot / Syrup Jug)
      const fbx = flip ? 40 : 10, fby = 15;
      K.ell(bg, fbx, fby, 6, 3, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.75 ? PLATE_IN[1] : r > 0.4 ? PLATE_IN[2] : ny < 0 ? PLATE_IN[3] : PLATE_IN[1]; });
      if (farProp === 'Moka Pot') {
        const MK = pal('#3c4252 #6a7284 #a8b0c0 #e6eaf2');
        for (let y = fby - 8; y <= fby; y++) {
          const w = y < fby - 4 ? 3 : y === fby - 4 ? 2 : 3;
          for (let x = fbx - w; x <= fbx + w; x++) put(bg, x, y, x === fbx - w ? MK[3] : x === fbx + w ? MK[0] : MK[2]);
        }
        put(bg, fbx, fby - 9, MK[0]);
        for (let y = fby - 7; y <= fby - 3; y++) put(bg, fbx + (flip ? -4 : 4), y, MK[0]);
      } else if (farProp === 'Syrup Jug') {
        const JG = SYRUPS[syrupK];
        K.ell(bg, fbx, fby - 3, 3.6, 3.6, (x, y, nx) => nx < -0.2 ? JG[3] : nx > 0.3 ? JG[0] : JG[2]);
        rect(bg, fbx - 1, fby - 8, 3, 3, hx('#e6e2da'));
      } else {
        K.ell(bg, fbx, fby - 0.5, 2.5, 1.3, PLATE_IN[3]);
      }

      for (const o of [-6, 6]) { X.line(bg, ix - 16, iy + 2 + o * 0.3, ix + 16, iy + 2 + o * 0.3, PLATE_IN[1]); X.line(bg, ix - 16, iy + 3 + o * 0.3, ix + 16, iy + 3 + o * 0.3, PLATE_IN[0]); }
      for (const o of [-8, 8]) for (let y = iy - 8; y < iy + 9; y++) { put(bg, ix + o, y, PLATE_IN[1]); put(bg, ix + o + 1, y, PLATE_IN[0]); }
      K.glow(bg, ix + 0.5, iy + 4, 18, hx('#4a7aff'), 3, lightK === 'Midnight' ? 0.34 : 0.22);
      const PL = litRamp(pal('#6a6878 #a6a4ae #d4d0d0 #eeeae4 #fbf8f2'), key, amb);
      K.ell(bg, plx + 1, ply + 1.5, 11, 5.2, mix(ST[0], amb, 0.3));

      return buildIronWorld({
        bg, IR, WAF_P: WAF, BAT_P: BATTER, PLIN: PLATE_IN, SY_P: SYRUPS[syrupK], TP_P: TOPS[topK], PL_P: PL,
        flameP: pal('#2a3ac8 #3a6aff #6aa8ff #a8e0ff'), steamC: hx('#f6f8fa'), ink,
        ix, iy, plx, ply, shape: shapeK, lightSide: side, flipX: flip, isForge: false, isGold: false, isCyber: false, rareTier: rf.tier,
      });
    },
  });
})();

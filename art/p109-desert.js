// Daily issue: from collections-replacements/lab/public/js/p109-desert.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Desert: travellers, camels and camps in made-up dunes, as chunky pixel art (Daily issue lab).
// Three refined pieces with weighted collector traits, tactile tap/drag interactions, fast <0.5ms frame loops,
// and 3 transformative 1/1200 Legendary editions each (1/400 total).
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Dune Trail' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { put, line } = X;
  const TAU = Math.PI * 2, hx = K.hx;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pal = a => a.map(hx);
  const hv = (g, home, v) => (g.home ? home : v);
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

  // Precomputed sin LUT (256 entries) for fast ripple & shimmer math
  const SIN256 = new Float32Array(256);
  for (let i = 0; i < 256; i++) SIN256[i] = Math.sin((i / 256) * TAU);
  const fsin = a => SIN256[(Math.floor(a * 40.7436654315) & 255)];

  // Fast inline packed-colour blend and additive light (zero intermediate objects/calls)
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const r = (ar + ((b & 255) - ar) * t) | 0;
    const gr = (ag + (((b >> 8) & 255) - ag) * t) | 0;
    const bl = (ab + (((b >> 16) & 255) - ab) * t) | 0;
    return (0xff000000 | (bl << 16) | (gr << 8) | r) >>> 0;
  }
  function addL(c, l, a) {
    let r = (c & 255) + (((l & 255) * a) | 0); if (r > 255) r = 255;
    let gr = ((c >> 8) & 255) + ((((l >> 8) & 255) * a) | 0); if (gr > 255) gr = 255;
    let bl = ((c >> 16) & 255) + ((((l >> 16) & 255) * a) | 0); if (bl > 255) bl = 255;
    return (0xff000000 | (bl << 16) | (gr << 8) | r) >>> 0;
  }

  // Dirty-bounding-box layer so rim, commit and clear only touch drawn pixels
  const mkLayer = n => ({ n, d: new Uint32Array(n * n), x0: n, y0: n, x1: -1, y1: -1 });
  function markBox(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  function putL(L, x, y, c) {
    x |= 0; y |= 0;
    const n = L.n;
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    L.d[y * n + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function lineL(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = L.n;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, guard = 4 * n;
    for (;;) {
      if (x0 >= 0 && y0 >= 0 && x0 < n && y0 < n) {
        L.d[y0 * n + x0] = c;
        if (x0 < L.x0) L.x0 = x0;
        if (x0 > L.x1) L.x1 = x0;
        if (y0 < L.y0) L.y0 = y0;
        if (y0 > L.y1) L.y1 = y0;
      }
      if ((x0 === x1 && y0 === y1) || guard-- < 0) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  // Stepped halo (rings toward col, squashed by sy) — fast squared-distance reject
  function glow(g, cx, cy, r, col, steps = 4, a = 0.6, addOn = true, sy = 1) {
    const { n, d } = g;
    const y0 = Math.max(0, Math.floor(cy - r * sy)), y1 = Math.min(n - 1, Math.ceil(cy + r * sy));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const r2 = r * r, invR = 1 / r, invSy = 1 / sy;
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5 - cy) * invSy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 >= r2) continue;
        const v = 1 - Math.sqrt(d2) * invR;
        const k = (Math.ceil(v * steps) / steps) * a, i = row + x;
        d[i] = addOn ? addL(d[i], col, k) : mix(d[i], col, k);
      }
    }
  }
  // Precompute glow offsets for fast per-frame additive pools
  function bakeGlow(n, cx, cy, r, steps, sy) {
    const idx = [], wt = [];
    const y0 = Math.max(0, Math.floor(cy - r * sy)), y1 = Math.min(n - 1, Math.ceil(cy + r * sy));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const r2 = r * r, invR = 1 / r, invSy = 1 / sy;
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5 - cy) * invSy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 >= r2) continue;
        const v = 1 - Math.sqrt(d2) * invR;
        idx.push(row + x);
        wt.push(Math.ceil(v * steps) / steps);
      }
    }
    return { idx: new Int32Array(idx), wt: new Float32Array(wt) };
  }
  function applyGlow(d, gl, col, a) {
    const idx = gl.idx, wt = gl.wt, m = idx.length;
    for (let q = 0; q < m; q++) d[idx[q]] = addL(d[idx[q]], col, wt[q] * a);
  }
  // Vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1, span = y1 - y0;
    if (span <= 0) return;
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = ((y - y0 + 0.5) / span) * (k + 1) - 0.5, b = Math.floor(v), f = v - b, row = y * n;
      const c0 = ramp[clamp(b, 0, k)], c1 = ramp[clamp(b + 1, 0, k)];
      if (f <= 0.7) { d.fill(c0, row, row + n); continue; }
      const thr = (f - 0.7) / 0.3;
      for (let x = 0; x < n; x++) d[row + x] = thr > X.dith4(x, y) ? c1 : c0;
    }
  }
  function starfield(seed, count, w, h, keep) {
    const out = [];
    for (let k = 0; k < count * 4 && out.length < count; k++) {
      const x = (K.hash(k, 1, seed) * w) | 0, y = (K.hash(k, 2, seed) * h) | 0;
      if (keep && !keep(x, y)) continue;
      out.push({ x, y, b: K.hash(k, 3, seed), ph: K.hash(k, 4, seed) * TAU });
    }
    return out;
  }
  function drawStars(g, stars, t, C) {
    const n = g.n, d = g.d, c0 = C[0], c1 = C[1], c2 = C[2];
    for (let k = 0; k < stars.length; k++) {
      const s = stars[k], tw = fsin(t * 1.3 + s.ph) > 0.55, x = s.x, y = s.y;
      if (s.b > 0.9) {
        d[y * n + x] = c2;
        const a = tw ? c1 : c0;
        if (x > 0) d[y * n + x - 1] = a;
        if (x < n - 1) d[y * n + x + 1] = a;
        if (y > 0) d[(y - 1) * n + x] = a;
        if (y < n - 1) d[(y + 1) * n + x] = a;
      } else if (s.b > 0.55) d[y * n + x] = tw ? c2 : c1;
      else d[y * n + x] = tw ? c1 : c0;
    }
  }
  // Fast capsule fill (no Math.hypot, updates bbox once)
  function cap(L, ax, ay, bx, by, r, c) {
    const n = L.n, isFn = typeof c === 'function';
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r));
    const x1 = Math.min(n - 1, Math.ceil(Math.max(ax, bx) + r));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r));
    const y1 = Math.min(n - 1, Math.ceil(Math.max(ay, by) + r));
    if (x0 > x1 || y0 > y1) return;
    if (L.x0 !== undefined) markBox(L, x0, y0, x1, y1);
    const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy, invL = len2 > 0 ? 1 / len2 : 0, r2 = r * r;
    const ld = L.d;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5 - ay, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - ax;
        let k = invL ? (px * vx + py * vy) * invL : 0;
        if (k < 0) k = 0; else if (k > 1) k = 1;
        const dx = px - vx * k, dy = py - vy * k;
        if (dx * dx + dy * dy < r2) ld[row + x] = isFn ? c(x, y) : c;
      }
    }
  }
  // Fast ellipse fill (updates bbox once)
  function oval(L, cx, cy, rx, ry, c) {
    const n = L.n, isFn = typeof c === 'function';
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
    if (x0 > x1 || y0 > y1) return;
    if (L.x0 !== undefined) markBox(L, x0, y0, x1, y1);
    const invRx = 1 / rx, invRy = 1 / ry, ld = L.d;
    for (let y = y0; y <= y1; y++) {
      const ny = (y + 0.5 - cy) * invRy, ny2 = ny * ny, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) * invRx;
        if (nx * nx + ny2 > 1) continue;
        const v = isFn ? c(x, y, nx, ny) : c;
        if (v) ld[row + x] = v;
      }
    }
  }
  // Shared scratch buffer for fast bbox-only rim shading
  let RIM_BUF = new Int32Array(2500);
  function rimLayer(L, dx, dy, col, a) {
    if (L.x1 < L.x0) return;
    const n = L.n, d = L.d;
    if (RIM_BUF.length < n * n) RIM_BUF = new Int32Array(n * n);
    let cnt = 0;
    const x0 = L.x0, x1 = L.x1, y0 = L.y0, y1 = L.y1;
    for (let y = y0; y <= y1; y++) {
      const row = y * n, yy = y + dy, yOut = yy < 0 || yy >= n;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!d[i]) continue;
        const xx = x + dx;
        if (yOut || xx < 0 || xx >= n || !d[yy * n + xx]) RIM_BUF[cnt++] = i;
      }
    }
    for (let k = 0; k < cnt; k++) { const i = RIM_BUF[k]; d[i] = mix(d[i], col, a); }
  }
  // Fast bbox-only commit with 4-neighbour 1-cell outline, then clear bbox
  function commitL(g, L, ink) {
    if (L.x1 < L.x0) return;
    const n = L.n, ld = L.d, gd = g.d;
    const x0 = L.x0, x1 = L.x1, y0 = L.y0, y1 = L.y1;
    if (ink) {
      for (let y = y0; y <= y1; y++) {
        const row = y * n;
        for (let x = x0; x <= x1; x++) {
          const i = row + x, v = ld[i];
          if (!v) continue;
          gd[i] = v;
          if (x > 0 && !ld[i - 1]) gd[i - 1] = ink;
          if (x < n - 1 && !ld[i + 1]) gd[i + 1] = ink;
          if (y > 0 && !ld[i - n]) gd[i - n] = ink;
          if (y < n - 1 && !ld[i + n]) gd[i + n] = ink;
        }
      }
    } else {
      for (let y = y0; y <= y1; y++) {
        const row = y * n;
        for (let x = x0; x <= x1; x++) {
          const i = row + x, v = ld[i];
          if (v) gd[i] = v;
        }
      }
    }
    for (let y = y0; y <= y1; y++) ld.fill(0, y * n + x0, y * n + x1 + 1);
    L.x0 = n; L.y0 = n; L.x1 = -1; L.y1 = -1;
  }
  const flipFrame = (n, d) => {
    const half = n >> 1;
    for (let y = 0; y < n; y++) {
      const row = y * n;
      for (let x = 0; x < half; x++) {
        const i = row + x, j = row + n - 1 - x, v = d[i];
        d[i] = d[j]; d[j] = v;
      }
    }
  };

  // ---------------------------------------------------------------- shared fast camel
  // Zero-allocation version of the one-humped camel. Extra optional `headLift` for tap reaction!
  function camel(L, ox, oy, dir, s, ph, pose, C, pack, LL = L, headLift = 0) {
    const ds = dir * s;
    const sit = pose === 'sit', rest = pose === 'rest' || sit, drink = pose === 'drink';
    const lift = rest ? -5.6 : 0, bob = pose === 'walk' ? 0.45 * Math.abs(Math.sin(ph)) : 0;
    const by = 10 + lift - bob;
    const c0 = C[0], c1 = C[1], c2 = C[2], c3 = C[3];
    const bodyC = (x, y, nx, ny) => (ny < -0.35 ? c3 : ny > 0.45 ? c1 : c2);
    const humpC = (x, y, nx, ny) => (ny < -0.1 ? c3 : c2);

    const drawLeg = (hu, far, front) => {
      const p = ph + (far ? Math.PI : 0) + (front ? 0 : 0.35);
      const col = far ? c1 : c2;
      if (rest) {
        const eU = hu + (front ? 1.6 : -1.4);
        cap(L, ox + (hu - 0.8) * ds, oy - 1.6 * s, ox + eU * ds, oy - 0.9 * s, 0.9 * s, col);
        lineL(L, ox + eU * ds - 0.5, oy - 0.6 * s - 0.5, ox + (hu + (front ? 3.2 : 0.6)) * ds - 0.5, oy - 0.5 * s - 0.5, col);
        return;
      }
      const sw = pose === 'walk' ? Math.sin(p) : 0, up = pose === 'walk' ? Math.max(0, Math.cos(p)) * 1.3 : 0;
      const fu = hu + 1.7 * sw + (drink && front ? 0.8 : 0), fv = up;
      const ku = (hu + fu) * 0.5 + (front ? 0.5 + up * 0.5 : -0.6 - up * 0.3), kv = 4.2 + up * 0.6;
      cap(L, ox + hu * ds, oy - (by - 1.6) * s, ox + ku * ds, oy - (kv + 1.4) * s, 0.95 * s, col);
      const kx = ox + ku * ds - 0.5, ky1 = oy - (kv + 1.5) * s - 0.5, ky2 = oy - (kv - 0.2) * s - 0.5;
      lineL(LL, kx, ky1, kx, ky2, col);
      const fx = ox + fu * ds - 0.5, fy = oy - (fv + 0.6) * s - 0.5;
      lineL(LL, kx, oy - kv * s - 0.5, fx, fy, col);
      const px = Math.round(fx), py = Math.round(oy - (fv + 0.2) * s - 0.5);
      putL(LL, px, py, col); putL(LL, px + dir, py, col);
    };
    drawLeg(3.0, true, true); drawLeg(-3.0, true, false);
    const tw = Math.sin(ph * 0.5 + 1) * 0.5;
    cap(L, ox - 4.6 * ds, oy - (by + 0.6) * s, ox + (-5.3 + tw) * ds, oy - (by - 2.6) * s, 0.55 * s, c1);
    oval(L, ox - 0.2 * ds, oy - by * s, 4.9 * s, 2.3 * s, bodyC);
    oval(L, ox + 2.9 * ds, oy - (by - 0.3) * s, 2.3 * s, 2.5 * s, bodyC);
    oval(L, ox - 0.3 * ds, oy - (by + 1.8) * s, 2.6 * s, 2.9 * s, humpC);

    const hb = pose === 'walk' ? Math.sin(ph * 2) * 0.35 : 0;
    let n0u, n0v, n1u, n1v, h0u, h0v, h1u, h1v;
    if (drink) { n0u = 4.6; n0v = by - 0.2; n1u = 7.4; n1v = by - 4.8 + headLift * 2.4; h0u = 8.6; h0v = 2.1 + headLift * 3.2; h1u = 9.8; h1v = 0.7 + headLift * 3.5; }
    else if (sit) { const ch = Math.sin(ph * 2.2) * 0.25; n0u = 4.0; n0v = by + 0.6; n1u = 6.0; n1v = by + 0.8; h0u = 6.5; h0v = by + 6.8 + headLift; h1u = 8.5 + ch; h1v = by + 6.3 - ch + headLift * 1.4; }
    else if (rest) { n0u = 4.2; n0v = by + 0.3; n1u = 6.2; n1v = by - 0.6 + headLift; h0u = 7.0; h0v = by + 3.6 + headLift * 1.6; h1u = 9.0; h1v = by + 3.2 + headLift * 1.8; }
    else { n0u = 4.3; n0v = by + 0.2; n1u = 6.6 + hb; n1v = by - 1.0 + headLift * 0.8; h0u = 7.4 + hb; h0v = by + 3.2 + headLift * 1.8; h1u = 9.4 + hb; h1v = by + 2.7 + headLift * 2.2; }
    cap(L, ox + n0u * ds, oy - n0v * s, ox + n1u * ds, oy - n1v * s, 1.45 * s, c2);
    cap(L, ox + n1u * ds, oy - n1v * s, ox + h0u * ds, oy - (h0v - 0.4) * s, 1.0 * s, c2);
    cap(L, ox + h0u * ds, oy - h0v * s, ox + h1u * ds, oy - h1v * s, (sit ? 1.3 : 1.05) * s, c3);
    putL(L, Math.round(ox + (h0u - 0.5) * ds - 0.5), Math.round(oy - (h0v + 1.3) * s - 0.5), c2);
    if (!drink) putL(L, Math.round(ox + (h0u + 0.7) * ds - 0.5), Math.round(oy - (h0v + 0.3) * s - 0.5), c0);

    drawLeg(3.0, false, true); drawLeg(-3.0, false, false);
    if (pack) {
      const { cloth, bag, roll } = pack, n = L.n, invDs = 1 / ds, invS = 1 / s;
      const x0 = Math.max(0, Math.floor(ox - 3 * s)), x1 = Math.min(n - 1, Math.ceil(ox + 3 * s));
      const yTop = Math.max(0, Math.round(oy - (by + 2.6) * s)), yBot = Math.min(n - 1, Math.ceil(oy - (by - 1.8) * s));
      if (x0 <= x1 && yTop <= yBot) {
        markBox(L, x0, yTop, x1, yBot);
        const ld = L.d;
        for (let y = yTop; y <= yBot; y++) {
          const v = (oy - y - 0.5) * invS, row = y * n;
          if (v < by - 1.8) continue;
          const bot = v < by - 1.3;
          for (let x = x0; x <= x1; x++) {
            const u = (x + 0.5 - ox) * invDs;
            if (u < -2.2 || u > 2.0) continue;
            const tH = (u + 0.3) / 2.6, sq = 1 - tH * tH;
            if (sq <= 0) continue;
            const hump = by + 1.8 + 2.9 * Math.sqrt(sq);
            const capV = hump - 0.9 < by + 2.6 ? hump - 0.9 : by + 2.6;
            if (v > capV) continue;
            const r = y - Math.max(yTop, Math.round(oy - (hump - 0.9) * s));
            ld[row + x] = bot ? ((x & 1) ? cloth[0] : cloth[1]) : r <= 0 ? cloth[2] : r % 3 === 1 ? cloth[3] : cloth[1];
          }
        }
      }
      oval(L, ox + 0.6 * ds, oy - (by - 1.3) * s, 1.3 * s, 1.3 * s, (x, y, nx, ny) => (ny < -0.3 ? bag[2] : ny > 0.5 ? bag[0] : bag[1]));
      if (roll) cap(L, ox - 1.4 * ds, oy - (by + 3.9) * s, ox + 1.2 * ds, oy - (by + 4.1) * s, 0.75 * s, (x, y) => (((x + y) & 1) ? roll[1] : roll[2]));
    }
  }

  // ---------------------------------------------------------------- PIECE 1: Camel Caravan
  const CV_SKIES = {
    Sunset: { sky: ['#1e1a48', '#2c2056', '#442862', '#62306a', '#8a3c6c', '#b44e64', '#d86a58', '#f0904e'], sun: ['#fff6d6', '#ffe09a', '#f8b060'], sand: ['#2c1a30', '#46263a', '#643440', '#864646', '#a85c4c', '#c87a54', '#e29c62', '#f4c07a'], sunY: 9, ink: '#170e20' },
    Golden: { sky: ['#3a3c7a', '#4a4886', '#5e5490', '#7a6096', '#9c6c92', '#c27e86', '#e2987a', '#f4b674'], sun: ['#fffae6', '#fff0b4', '#ffd07a'], sand: ['#442a3a', '#643a44', '#864e4a', '#a86852', '#c8845a', '#e0a268', '#f0be7a', '#fae09e'], sunY: 13, ink: '#1e1222' },
    Dusk: { sky: ['#0e1236', '#161a44', '#22224e', '#342a5a', '#4e3262', '#94466a', '#bc5a64', '#e07a5e'], sun: ['#ffe2b0', '#ffb070', '#e8704a'], sand: ['#1c142a', '#2e1c34', '#46283e', '#623846', '#824c4e', '#a46656', '#c68462', '#e4a674'], sunY: 6, ink: '#0e0a1a' },
    Dawn: { sky: ['#202c56', '#303e6c', '#485080', '#6a628e', '#947494', '#be8a90', '#e0a486', '#f6c896'], sun: ['#fff9e4', '#ffe8b8', '#f6c080'], sand: ['#2c243a', '#44364a', '#624854', '#84605c', '#a87a64', '#c89870', '#e2b882', '#f4d69e'], sunY: 5, ink: '#1a1626' },
    Sandstorm: { sky: ['#422c24', '#5a3a2a', '#764c32', '#94623c', '#b27a48', '#cc9456', '#e2ae68', '#f2ca82'], sun: ['#fff8dc', '#f6dca0', '#e0b068'], sand: ['#301c1a', '#4a2c22', '#683e2a', '#885434', '#a86c40', '#c6884e', '#e0a660', '#f4c67c'], sunY: 11, ink: '#221414' },
  };
  const CV_CAMELS = {
    Tan: ['#2e1a28', '#4e2c30', '#764436', '#a0623e', '#f0b070'],
    Pale: ['#3a2430', '#644038', '#946448', '#bc8a5c', '#f8cc8a'],
    Dark: ['#24141e', '#3a2026', '#56302e', '#7a4636', '#e09a60'],
    White: ['#4a3a46', '#7c6a6c', '#b09e92', '#dcd0be', '#fff4d8'],
  };
  const CLOTHS = [['#2a0e18', '#7e1e26', '#b03a30', '#e0a040'], ['#14183a', '#283470', '#40549a', '#d8b050'], ['#2c1424', '#6a2a4a', '#9a4060', '#e8c070'], ['#1e1a14', '#5a4a2a', '#8a7a46', '#c84a34']];
  const BAGS = [['#3a2416', '#6e4a2a', '#9a6e3e'], ['#2a2a24', '#5a5640', '#86805c'], ['#3a1a14', '#6e3424', '#9a5034']];
  const ROLLS = [['#4a1418', '#9a2e2a', '#d0a050'], ['#1a2048', '#34449a', '#c8a050'], ['#3a2e20', '#7a6440', '#b0905a']];
  const WRAPS = [['#4a2a1c', '#8a5a2e', '#b88440'], ['#3a1a1e', '#7a3030', '#a84a3a'], ['#2a2a40', '#4a4a6a', '#6e6a8a']];
  const ROBES = [['#161630', '#222858', '#384286', '#6e68a6'], ['#3a2a28', '#6a4e40', '#987458', '#c4a078'], ['#2e1418', '#5e2626', '#8c3c30', '#b85c3e'], ['#38101c', '#741e2e', '#a83440', '#dc6c5a']];

  add({
    name: 'Camel Caravan', countTraits: ["Sky","Sand","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a camel to kick up sand and bob its head, or tap and drag to whip desert wind streams across the dunes.',
    recipe: 'Laden camels walking single file along a sweeping dune ridge, swaying with their pacing gait as long shadows stretch down the sand and wind lifts glowing wisps off the crest. Variations shift sky, formation, camel coats, pennants, lanterns and flocks. Tap a camel or drag to whip wind across the crest. In homage to the Market Arrival collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Camel Caravan', ['Starlight Silk', 'Ion Hover Convoy', 'Mirage Fata Morgana']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters first so R stream never shifts
      const skyName = wchoose(R, g, 'Sunset', [['Sunset', 34], ['Golden', 24], ['Dusk', 22], ['Dawn', 14], ['Sandstorm', 6]]);
      const formName = wchoose(R, g, 'Three', [['Three', 42], ['Pair', 22], ['Procession', 20], ['Steep Climb', 16]]);
      const camName = wchoose(R, g, 'Tan', [['Tan', 45], ['Pale', 28], ['Dark', 20], ['White', 7]]);
      const detailName = wchoose(R, g, 'Clear', [['Clear', 45], ['Pennants', 24], ['Birds', 18], ['Lanterns', 13]]);
      const robeRamp = pal(hv(g, ROBES[0], R.pick(ROBES)));
      const wrapRamp = pal(hv(g, WRAPS[0], R.pick(WRAPS)));
      const flip = hv(g, (R(), false), R.bool());
      const baseS = hv(g, 0.8, R.range(0.77, 0.82));
      const baseGap = hv(g, 3, R.range(3, 3.5));
      const leftJit = hv(g, 0, R.range(-0.6, 0.6));
      const cy0Base = hv(g, 37, R.range(34, 39));
      const slopeBase = hv(g, 0.04, R.range(-0.06, 0.06));
      const wph = R.range(0, 9);
      const camPacks = [];
      for (let k = 0; k < 3; k++) {
        camPacks.push({
          ph: k * 1.9 + R.range(0, 0.8),
          cloth: pal(R.pick(CLOTHS)),
          bag: pal(R.pick(BAGS)),
          roll: k && R.bool(0.6) ? pal(R.pick(ROLLS)) : null,
        });
      }
      if (g.home) {
        camPacks[0].cloth = pal(CLOTHS[1]); camPacks[1].cloth = pal(CLOTHS[0]); camPacks[2].cloth = pal(CLOTHS[2]);
        camPacks[1].roll = pal(ROLLS[1]); camPacks[2].roll = null;
      }
      const sunXJit = R.range(0, 1);
      const sunRBase = hv(g, 4.5, R.range(4, 5));

      // Legendary-specific overrides from leg.R
      let legMode = leg ? leg.id : -1; // 0: Starlight Silk, 1: Ion Hover Convoy, 2: Mirage
      let legSubA = '', legSubB = '', legSubC = '';
      const rf = !leg ? rareOf(g, 'Camel Caravan', 'Sun Dogs', 'Fennec Fox') : null;
      let sandK = 'Ochre', horizK = 'Open Dunes';
      if (leg) {
        const LR = leg.R;
        if (legMode === 0) {
          legSubA = wpick(LR, [['Sapphire', 38], ['Amethyst', 34], ['Teal Gold', 28]]);
          legSubB = wpick(LR, [['Ringed Moon', 36], ['Comet', 34], ['Eclipse Halo', 30]]);
          legSubC = wpick(LR, [['Gold Thread', 40], ['Silver Ice', 32], ['Rose Star', 28]]);
          T(g, 'Nebula', legSubA); T(g, 'Celestial', legSubB); T(g, 'Thread', legSubC); T(g, 'Formation', formName);
        } else if (legMode === 1) {
          legSubA = wpick(LR, [['Ceramic White', 38], ['Stealth Carbon', 34], ['Titanium Cobalt', 28]]);
          legSubB = wpick(LR, [['Orbital Ring', 38], ['Relay Spires', 34], ['Maglev Pylons', 28]]);
          legSubC = wpick(LR, [['Cobalt Ion', 38], ['Plasma Cyan', 34], ['Solar Gold', 28]]);
          T(g, 'Hull', legSubA); T(g, 'Skyline', legSubB); T(g, 'Thruster', legSubC); T(g, 'Formation', formName);
        } else {
          legSubA = wpick(LR, [['Gold & Turquoise', 38], ['Rose & Cobalt', 34], ['Amber & Violet', 28]]);
          legSubB = wpick(LR, [['Floating Spires', 38], ['Twin Suns', 34], ['Split Arch', 28]]);
          legSubC = wpick(LR, [['Liquid Mirror', 52], ['Heat Bands', 48]]);
          T(g, 'Prism', legSubA); T(g, 'Horizon', legSubB); T(g, 'Mirage', legSubC); T(g, 'Formation', formName);
        }
      } else {
        const E = extraOf(g, 'Camel Caravan');
        sandK = g.home ? 'Ochre' : wpick(E, [['Ochre', 26], ['Red Sahara', 22], ['Rose Quartz', 18], ['Pale Gypsum', 18], ['Copper Dune', 16]]);
        horizK = g.home ? 'Open Dunes' : wpick(E, [['Open Dunes', 26], ['Pyramids', 22], ['Ruined Arch', 18], ['Desert Mesa', 18], ['Distant Oasis', 16]]);
        T(g, 'Sky', skyName); T(g, 'Formation', formName); T(g, 'Camels', camName); T(g, 'Detail', detailName);
        T(g, 'Sand', sandK); T(g, 'Horizon', horizK); T(g, 'Rare Find', rf.label);
      }

      // Build palette based on standard sky or legendary world
      const SK = CV_SKIES[skyName];
      let SKY = pal(SK.sky), SUN = pal(SK.sun), SAND = pal(SK.sand);
      if (legMode < 0 && sandK !== 'Ochre') {
        const tint = sandK === 'Red Sahara' ? hx('#c24e2c') : sandK === 'Rose Quartz' ? hx('#d48690') : sandK === 'Pale Gypsum' ? hx('#eee2cc') : hx('#a65c28');
        SAND = SAND.map((c, idx) => mix(c, tint, idx < 2 ? 0.25 : 0.42));
      }
      let CAM = pal(CV_CAMELS[camName]), INK_CV = hx(SK.ink), RIM = SUN[2];
      let ROBE = robeRamp, WRAP = wrapRamp, SKIN = pal(['#4a2a24', '#7a4a36', '#a06a4a']);
      let THREAD_C = hx('#ffd880'), ION_PAL = pal(['#1448a8', '#2888f0', '#58c8ff', '#d8f8ff']), VISOR_C = hx('#ff9c38');
      let MIRAGE_PAL = pal(['#123c4e', '#1e6878', '#3ca09e', '#88d4b8', '#f0c878']);

      if (legMode === 0) {
        // Starlight Silk: deep velvet cosmic sky + luminous starlight thread camels
        const nebMap = {
          Sapphire: { sky: ['#05081a', '#09102c', '#101a42', '#1a285c', '#263876', '#344c90', '#4a64a8', '#6882be'], sand: ['#060918', '#0a1026', '#101836', '#18244a', '#223260', '#32487c', '#4a649a', '#8aa8d8'], cam: ['#080d22', '#121c3c', '#1e2e5c', '#344c84', '#b8dcff'] },
          Amethyst: { sky: ['#0a061c', '#140b2e', '#201246', '#321c60', '#48287a', '#643892', '#824ea8', '#a86ec0'], sand: ['#0c081a', '#160f2a', '#22183c', '#322252', '#44306a', '#5c4284', '#7e5ca4', '#c49ce0'], cam: ['#120a24', '#22143e', '#36205c', '#523480', '#e4b8ff'] },
          'Teal Gold': { sky: ['#04101c', '#081c2c', '#0e2c3e', '#163e52', '#205266', '#2e6a7a', '#44868e', '#6aa4a2'], sand: ['#061018', '#0a1a24', '#122834', '#1c3846', '#284c5a', '#3a6672', '#56868c', '#9ec8be'], cam: ['#08141e', '#122432', '#1e384a', '#325468', '#ffe090'] },
        };
        const N = nebMap[legSubA];
        SKY = pal(N.sky); SAND = pal(N.sand); CAM = pal(N.cam);
        const thMap = { 'Gold Thread': ['#ffe28a', '#fff6d0', '#f4b448'], 'Silver Ice': ['#c8e8ff', '#f2faff', '#84c0f0'], 'Rose Star': ['#ffb8d8', '#fff0f6', '#e878aa'] };
        SUN = pal(thMap[legSubC]); THREAD_C = SUN[0]; RIM = SUN[0]; INK_CV = hx('#040512');
        ROBE = pal(['#101630', '#1e2a54', '#34467c', '#6c80b4']);
      } else if (legMode === 1) {
        // Ion Hover Convoy: anti-grav aerodynamic composite hover-camels with glowing blue/cyan/gold ion thruster rings
        const hullMap = {
          'Ceramic White': { sky: ['#060b1e', '#0b1430', '#122146', '#1c3260', '#2a487c', '#3e6498', '#5c84b4', '#86accf'], sand: ['#080d1a', '#0f172a', '#18243e', '#233454', '#32486e', '#46628e', '#6282ae', '#90b4dc'], cam: ['#1c2a42', '#405676', '#7490b0', '#b8cee4', '#f2f8ff'], vis: '#ff9c38' },
          'Stealth Carbon': { sky: ['#07081a', '#0d102a', '#161b40', '#212958', '#2f3a72', '#42508c', '#5b6ca8', '#7e90c4'], sand: ['#070a16', '#0e1324', '#161f36', '#202e4c', '#2c4064', '#3c547e', '#52709c', '#7c9ec8'], cam: ['#0e1424', '#1d2b44', '#32486a', '#56749e', '#9ec0e8'], vis: '#ff5a38' },
          'Titanium Cobalt': { sky: ['#050e20', '#091832', '#10264a', '#183866', '#245084', '#366ca0', '#508ab8', '#78aecf'], sand: ['#08101e', '#0f1c30', '#182c46', '#244060', '#34587e', '#48749e', '#6494be', '#92bee2'], cam: ['#0f1e3e', '#1e3c74', '#3664ae', '#6496dc', '#c2e4ff'], vis: '#ffd048' },
        };
        const ionMap = {
          'Cobalt Ion': ['#1448a8', '#2888f0', '#58c8ff', '#d8f8ff'],
          'Plasma Cyan': ['#0a5478', '#149cc4', '#3eeeff', '#e4ffff'],
          'Solar Gold': ['#7a3a10', '#d67c1e', '#ffc23c', '#fff6c4'],
        };
        const H = hullMap[legSubA];
        SKY = pal(H.sky); SAND = pal(H.sand); CAM = pal(H.cam); VISOR_C = hx(H.vis);
        ION_PAL = pal(ionMap[legSubC]);
        SUN = [ION_PAL[3], ION_PAL[2], ION_PAL[1]];
        RIM = ION_PAL[2]; INK_CV = hx('#050814');
        ROBE = pal(['#121a2e', '#243456', '#425c88', '#86aad4']);
        WRAP = pal(['#16223a', '#2e4670', '#648ec0']);
      } else if (legMode === 2) {
        // Mirage Fata Morgana: inverted liquid crystal mirage below ridge + prism sky
        const prMap = {
          'Gold & Turquoise': { sky: ['#14344e', '#1c4c66', '#28687c', '#3c868e', '#5ea69c', '#90c29e', '#cca87c', '#f4ca78'], sand: ['#182838', '#263e4e', '#3a5c68', '#547e82', '#7aa094', '#b4b88e', '#e2c47c', '#fae29c'], mir: ['#0c2c40', '#144c60', '#207480', '#44a8a2', '#f4d080'], cam: ['#1a1e34', '#2c3450', '#485272', '#707c98', '#ffe498'] },
          'Rose & Cobalt': { sky: ['#141a4e', '#222668', '#383480', '#584492', '#82589c', '#b4729e', '#de9298', '#f8bc96'], sand: ['#201838', '#34244e', '#503464', '#724878', '#986488', '#be8492', '#e0a89a', '#f8d2b4'], mir: ['#121844', '#262e6e', '#4c4696', '#946ca8', '#f6b49c'], cam: ['#1a1230', '#30224c', '#4c386e', '#725694', '#ffd8c0'] },
          'Amber & Violet': { sky: ['#22123c', '#361a52', '#522668', '#743878', '#9c507c', '#c67074', '#e69868', '#f8c66e'], sand: ['#281430', '#422042', '#643252', '#8a485e', '#b26464', '#d48668', '#eca870', '#fce094'], mir: ['#1c1034', '#382058', '#6a3876', '#b86878', '#f8c870'], cam: ['#24122c', '#402240', '#643854', '#8e5468', '#ffe090'] },
        };
        const M = prMap[legSubA];
        SKY = pal(M.sky); SAND = pal(M.sand); MIRAGE_PAL = pal(M.mir); CAM = pal(M.cam);
        SUN = pal(['#fffbe4', '#ffe8a8', '#f8c468']); RIM = SUN[1]; INK_CV = hx('#141224');
      }

      // Formation geometry: count, scale, ridge height & slope
      let camCount = 3, s = baseS, gap = baseGap, cy0 = cy0Base, slope = slopeBase;
      if (legMode === 2) { cy0 = 31; slope = 0.02; } // Mirage needs room below crest for inverted reflection!
      else if (formName === 'Pair') { camCount = 2; s = 0.94; gap = 4.6; cy0 = Math.min(39, cy0Base + 1); }
      else if (formName === 'Steep Climb') { camCount = 3; s = 0.76; gap = 2.6; cy0 = 35; slope = -0.22; }
      else if (formName === 'Procession') { camCount = 3; s = 0.78; gap = 2.8; cy0 = Math.max(36, cy0Base); }

      const span = 17.2 * s;
      const left = (n - span * camCount - gap * (camCount - 1)) / 2 + leftJit;
      const crestArr = new Int16Array(n);
      let cTop = n, cBot = 0;
      for (let x = 0; x < n; x++) {
        const y = clamp(Math.round(cy0 + slope * (x - n / 2) + (formName === 'Steep Climb' ? 1.1 : 0.8) * Math.sin(x * 0.09 + wph)), 22, n - 8);
        crestArr[x] = y;
        if (y < cTop) cTop = y;
        if (y > cBot) cBot = y;
      }
      const bandTop = Math.max(8, cTop - (formName === 'Pair' ? 16 : 14));
      const camels = [];
      for (let k = 0; k < camCount; k++) {
        const pk = camPacks[k];
        camels.push({
          x: left + 10.9 * s + k * (span + gap), s, ph: pk.ph, C: CAM,
          pack: { cloth: pk.cloth, bag: pk.bag, roll: pk.roll },
          kickT: -99,
        });
      }
      const sunX = hv(g, 31, (camCount > 1 ? camels[1].x - 5 : 28) + sunXJit * Math.max(6, n - 8 - (camCount > 1 ? camels[1].x - 5 : 28)));
      const sunR = legMode === 1 ? 5.2 : sunRBase;
      const sunY = clamp(Math.round(bandTop - SK.sunY + (formName === 'Steep Climb' ? 2 : 0)), 7, bandTop - 2);
      const sunSide = sunX < n / 2 ? -1 : 1;

      // ---- Precompute static sky + backdrop + dune base
      const sky = mkLayer(n);
      grad(sky, 0, bandTop, SKY.slice(0, 5));
      grad(sky, bandTop, cBot + 2, SKY.slice(5));

      if (legMode === 0) {
        // Starlight Silk celestial feature + faint nebula band
        for (let y = 0; y < cBot; y++) for (let x = 0; x < n; x++) {
          const dist = Math.abs((y - bandTop * 0.6) * 0.85 + (x - n * 0.5) * 0.35 + Math.sin(x * 0.14 + seed) * 2);
          if (dist < 6 && X.dith4(x, y) < (1 - dist / 6) * 0.55) sky.d[y * n + x] = addL(sky.d[y * n + x], SKY[6], 0.35);
        }
        if (legSubB === 'Ringed Moon') {
          glow(sky, sunX, sunY, 15, THREAD_C, 4, 0.25, true);
          oval(sky, sunX, sunY, 4.2, 4.2, (x, y, nx, ny) => (nx * nx + ny * ny < 0.45 ? SUN[1] : SUN[0]));
          for (let q = -8; q <= 8; q++) {
            const rx = Math.round(sunX + q), ry = Math.round(sunY + q * 0.32 + Math.sin(q * 0.35) * 0.8);
            if (Math.abs(q) > 2.6 || q > 0) put(sky, rx, ry, SUN[1]);
          }
        } else if (legSubB === 'Comet') {
          for (let q = 0; q < 20; q++) {
            const cx0 = sunX - q * 0.9, cy0c = sunY - q * 0.25;
            const r = Math.max(0.8, 2.2 - q * 0.08);
            oval(sky, cx0, cy0c, r, r * 0.7, (x, y) => addL(sky.d[y * n + x], THREAD_C, (1 - q / 22) * 0.55));
          }
          oval(sky, sunX, sunY, 2.6, 2.6, SUN[1]);
        } else {
          // Eclipse Halo
          glow(sky, sunX, sunY, 17, THREAD_C, 5, 0.35, true);
          oval(sky, sunX, sunY, 5.2, 5.2, SUN[0]);
          oval(sky, sunX, sunY, 3.6, 3.6, SKY[0]);
        }
      } else if (legMode === 1) {
        // Ion Hover Convoy: high-tech stratospheric skyline (Orbital Ring / Relay Spires / Maglev Pylons)
        glow(sky, sunX, sunY, 16, ION_PAL[1], 4, 0.25, true, 0.6);
        if (legSubB === 'Orbital Ring') {
          // Sweeping megastructure orbital ring + sci-fi exo-moon
          oval(sky, sunX, sunY, 4.4, 4.4, (x, y, nx, ny) => (nx * nx + ny * ny < 0.45 ? SKY[7] : mix(SKY[5], ION_PAL[2], 0.45)));
          oval(sky, sunX + 1.4, sunY - 0.6, 3.6, 3.6, SKY[1]);
          for (let x = 0; x < n; x++) {
            const ry = Math.round(bandTop - 4 - Math.sin((x / n) * Math.PI) * 9);
            if (ry >= 1 && ry < cBot - 2) {
              put(sky, x, ry, (x % 6 === 0) ? ION_PAL[3] : ION_PAL[2]);
              put(sky, x, ry + 1, SKY[4]);
            }
          }
        } else if (legSubB === 'Relay Spires') {
          // Distant sci-fi needle relay towers rising above far ridge with glowing aviation strips
          const farCol = mix(SKY[2], SAND[1], 0.5);
          for (let x = 0; x < n; x++) {
            const fy = Math.round(cTop - 6 + 1.8 * Math.sin(x * 0.11 + wph));
            for (let y = fy; y < crestArr[x]; y++) sky.d[y * n + x] = y === fy ? ION_PAL[0] : farCol;
          }
          for (const [sx0, sh0] of [[7, 14], [19, 17], [34, 15], [43, 12]]) {
            const base = Math.min(cTop - 2, Math.round(cTop - 5 + 1.8 * Math.sin(sx0 * 0.11 + wph)));
            for (let q = 0; q < sh0; q++) {
              const py = base - q;
              if (py < 2) continue;
              put(sky, sx0, py, q > sh0 - 3 ? VISOR_C : (q & 1) ? ION_PAL[2] : CAM[1]);
              if (q < sh0 - 4) { put(sky, sx0 - 1, py, CAM[0]); put(sky, sx0 + 1, py, CAM[0]); }
              if (q < sh0 - 8) { put(sky, sx0 - 2, py, SKY[2]); put(sky, sx0 + 2, py, SKY[2]); }
            }
          }
        } else {
          // Maglev Pylons: sleek angled guideway towers & overhead plasma tether line
          for (const px0 of [6, 24, 43]) {
            const base = crestArr[clamp(px0, 0, n - 1)];
            const topY = Math.max(4, base - 16);
            line(sky, px0 - 1, base, px0 + 1, topY, CAM[2]);
            line(sky, px0, base, px0 + 2, topY, CAM[0]);
            put(sky, px0 + 1, topY, ION_PAL[3]);
            put(sky, px0 + 2, topY + 2, VISOR_C);
          }
          for (let x = 7; x <= 44; x++) {
            const sag = Math.sin(((x - 6) % 19) / 19 * Math.PI) * 2.2;
            const py = Math.round(cTop - 14 + sag);
            if (py >= 2 && py < cBot) sky.d[py * n + x] = addL(sky.d[py * n + x], ION_PAL[2], (x & 1) ? 0.55 : 0.25);
          }
        }
      } else if (legMode === 2) {
        // Mirage Fata Morgana: twin suns / floating spires / split arch
        glow(sky, sunX, sunY, 20, SUN[2], 5, 0.3, true, 0.65);
        oval(sky, sunX, sunY, sunR, sunR, (x, y, nx, ny) => (nx * nx + ny * ny < 0.5 ? SUN[0] : SUN[1]));
        if (legSubB === 'Twin Suns') {
          const sx2 = n - sunX;
          glow(sky, sx2, sunY + 3, 13, MIRAGE_PAL[3], 4, 0.28, true, 0.6);
          oval(sky, sx2, sunY + 3, 3.2, 3.2, MIRAGE_PAL[4]);
        } else if (legSubB === 'Floating Spires') {
          for (const sp of [[10, 12, 7], [38, 10, 6], [23, 8, 5]]) {
            const [sx0, sy0, sh0] = sp;
            for (let q = 0; q < sh0; q++) {
              const hw = Math.max(0, Math.round((1 - q / sh0) * 2.2));
              for (let xx = sx0 - hw; xx <= sx0 + hw; xx++) {
                put(sky, xx, sy0 - q, q < 2 ? MIRAGE_PAL[3] : MIRAGE_PAL[2]);
                put(sky, xx, sy0 + Math.round(q * 0.6) + 1, MIRAGE_PAL[1]);
              }
            }
          }
        } else {
          // Split Arch hovering in mirage sky
          for (let a = 0; a <= 24; a++) {
            const ang = Math.PI + (a / 24) * Math.PI;
            const ax = Math.round(n * 0.5 + Math.cos(ang) * 16), ay = Math.round(bandTop + 2 + Math.sin(ang) * 10);
            put(sky, ax, ay, MIRAGE_PAL[3]); put(sky, ax, ay + 1, MIRAGE_PAL[2]);
          }
        }
      } else {
        // Standard sun + glow + optional far background ridge for Procession / Pair / Golden
        glow(sky, sunX, sunY, skyName === 'Sandstorm' ? 16 : 22, SUN[2], 5, skyName === 'Sandstorm' ? 0.22 : 0.26, true, 0.6);
        glow(sky, sunX, sunY, 9, SUN[1], 3, 0.3, true);
        oval(sky, sunX, sunY, sunR, sunR, (x, y, nx, ny) => (nx * nx + ny * ny < 0.5 ? SUN[0] : SUN[1]));
        if (skyName === 'Dusk') {
          const mx = sunX > n / 2 ? 10 : n - 10, my = 8;
          glow(sky, mx, my, 6, hx('#3c386e'), 3, 0.35);
          oval(sky, mx, my, 3.1, 3.1, (x, y, nx, ny) => (Math.hypot(nx - 0.55, ny + 0.2) > 0.84 ? hx('#f4ead0') : 0));
        }
        if (formName === 'Procession' || formName === 'Pair') {
          // Distant haze dune sweeping higher behind the main ridge + tiny silhouette camels for Procession
          const farCol = mix(SKY[6], SAND[3], 0.35), farTopC = mix(SKY[7], SAND[5], 0.4);
          for (let x = 0; x < n; x++) {
            const fy = Math.round(cTop - 8 + 2.6 * Math.sin(x * 0.1 + wph + 1.8));
            for (let y = fy; y < crestArr[x]; y++) sky.d[y * n + x] = y === fy ? farTopC : farCol;
          }
          if (formName === 'Procession') {
            const silC = mix(SKY[5], SAND[2], 0.48);
            for (const fx of [5, 16, 43]) {
              const fy = Math.round(cTop - 8 + 2.6 * Math.sin(fx * 0.1 + wph + 1.8));
              put(sky, fx, fy - 1, silC); put(sky, fx + 1, fy - 1, silC); put(sky, fx + 2, fy - 1, silC);
              put(sky, fx + 1, fy - 2, silC); put(sky, fx - 1, fy - 2, silC); put(sky, fx - 1, fy - 3, silC);
              put(sky, fx, fy, silC); put(sky, fx + 2, fy, silC);
            }
          }
        }
        // Extra shown-only Horizon landmark (baked cleanly into sky layer, zero frame cost!)
        const lmCol = mix(SKY[5], SAND[2], 0.55), lmLit = mix(SUN[2], SAND[5], 0.5);
        const lmSide = sunX > n / 2 ? 10 : n - 12;
        if (horizK === 'Pyramids') {
          for (const [px0, ph] of [[lmSide, 8], [lmSide + 8, 5]]) {
            const baseY = crestArr[clamp(px0, 0, n - 1)];
            for (let q = 0; q < ph; q++) {
              const y = baseY - ph + q;
              for (let dx = -q; dx <= q; dx++) {
                const xx = px0 + dx;
                if (xx >= 0 && xx < n && y >= 0 && y < baseY) sky.d[y * n + xx] = (dx * sunSide > 0) ? lmLit : lmCol;
              }
            }
          }
        } else if (horizK === 'Ruined Arch') {
          const ax = lmSide, baseY = crestArr[clamp(ax, 0, n - 1)];
          for (let y = baseY - 8; y < baseY; y++) {
            put(sky, ax - 3, y, lmCol); put(sky, ax - 2, y, lmLit);
            put(sky, ax + 3, y, lmCol); put(sky, ax + 2, y, lmLit);
          }
          for (let x = ax - 3; x <= ax + 3; x++) { put(sky, x, baseY - 8, lmLit); put(sky, x, baseY - 7, lmCol); }
        } else if (horizK === 'Desert Mesa') {
          for (const [mx0, mw, mh] of [[lmSide, 7, 7], [lmSide + 9, 4, 5]]) {
            const baseY = crestArr[clamp(mx0, 0, n - 1)];
            for (let y = baseY - mh; y < baseY; y++) {
              const extra = Math.floor((y - (baseY - mh)) * 0.4);
              for (let x = mx0 - mw - extra; x <= mx0 + mw + extra; x++) {
                if (x >= 0 && x < n && y >= 0) sky.d[y * n + x] = y === baseY - mh ? lmLit : lmCol;
              }
            }
          }
        } else if (horizK === 'Distant Oasis') {
          const ox = lmSide, baseY = crestArr[clamp(ox, 0, n - 1)];
          for (const dx of [-3, 0, 3]) {
            const h = dx === 0 ? 7 : 5;
            for (let q = 0; q < h; q++) put(sky, ox + dx, baseY - q, lmCol);
            put(sky, ox + dx - 1, baseY - h, lmLit); put(sky, ox + dx + 1, baseY - h, lmCol);
            put(sky, ox + dx - 2, baseY - h + 1, lmCol); put(sky, ox + dx + 2, baseY - h + 1, lmCol);
          }
        }
      }

      // Precompute dune static depth/dither indices & row wave offset (zero sin/dither in inner frame loop!)
      const duneBase = new Int8Array(n * n).fill(-1);
      const rowWave = new Float32Array(n);
      for (let y = 0; y < n; y++) rowWave[y] = y * 1.3 + Math.sin(y * 0.7) * 1.5;
      for (let x = 0; x < n; x++) {
        const top = crestArr[x];
        for (let y = top; y < n; y++) {
          const dep = y - top;
          let k = dep === 0 ? 7 : dep < 3 ? 6 : dep < 6 ? 5 : dep < 9 ? 4 : 3;
          if (dep > 9 && X.dith4(x, y) < (dep - 9) / 6) k = 2;
          duneBase[y * n + x] = k;
        }
      }

      const stars = (skyName === 'Dusk' || legMode === 0 || legMode === 1) ? starfield(seed, legMode === 0 ? 48 : legMode === 1 ? 26 : 12, n, bandTop - 4, (x, y) => Math.hypot(x - sunX, y - sunY) > 7) : [];
      const SC = legMode === 0 ? [mix(SKY[3], WHITE, 0.25), mix(SKY[5], WHITE, 0.55), SUN[1]] : legMode === 1 ? [mix(SKY[3], ION_PAL[2], 0.25), ION_PAL[2], ION_PAL[3]] : [mix(SKY[2], WHITE, 0.15), mix(SKY[3], WHITE, 0.35), hx('#e8e0f6')];
      const wisps = Array.from({ length: skyName === 'Sandstorm' ? 28 : 18 }, (_, k) => ({
        x0: K.hash(k, 7, seed) * n, sp: 0.22 + K.hash(k, 8, seed) * 0.18,
        off: K.hash(k, 9, seed), len: 3 + ((K.hash(k, 10, seed) * 3) | 0), extra: k >= 10,
      }));
      const flock = detailName === 'Birds' ? Array.from({ length: 5 }, (_, k) => ({
        x0: 6 + k * 5.2, y0: 6 + (k % 3) * 2.5, ph: k * 1.3,
      })) : [];

      // Interaction state (deterministic, zero R calls!)
      let gust = -99, gustX = n * 0.5, gustY = cy0;
      const bursts = []; // { t0, x, y }
      const FL = mkLayer(n), LG = mkLayer(n);
      const sk = new Int8Array(n * n), fig = new Uint8Array(n * n);
      const WALK = 2.2, GROUND = 3.3 / (WALK / 2);
      const rope = mix(INK_CV, SAND[2], 0.5);
      const penCols = [hx('#c83430'), hx('#e8b444'), hx('#3068a4')];
      const lanternC = [hx('#d87028'), hx('#ffc858'), hx('#fff2c4')];
      const mirageBuf = legMode === 2 ? new Uint32Array(n * n) : null;

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          gust = t; gustX = tx; gustY = ty;
          bursts.push({ t0: t, x: tx, y: ty });
          if (bursts.length > 6) bursts.shift();
          // Check if tapped near a camel -> bob head & kick sand!
          for (let k = 0; k < camels.length; k++) {
            const c = camels[k], cy = crestArr[clamp(Math.round(c.x), 0, n - 1)] - 7;
            if (Math.hypot(tx - c.x, ty - cy) < 11) c.kickT = t;
          }
        }
        const dragOn = g.input.down && g.input.inside;
        const dragX = dragOn ? (flip ? 1 - g.input.x : g.input.x) * n : n * 0.5;
        const dragY = dragOn ? g.input.y * n : cy0;
        const gk = clamp(Math.max(1 - (t - gust) / 2.8, dragOn ? 0.78 : 0), 0, 1);

        d.set(sky.d);
        if (stars.length) drawStars(g, stars, t, SC);

        // Animated dune face (fast LUT ripples, zero sin/dither per pixel)
        const gs = t * GROUND;
        sk.fill(-1); fig.fill(0);
        if (legMode === 1) {
          // Ion Hover Convoy: carbon-basalt dune with glowing animated maglev guideway rail & pulse chevrons
          const pulsePos = gs * 1.4;
          for (let x = 0; x < n; x++) {
            const top = crestArr[x], chev = Math.floor(x - pulsePos) & 7;
            for (let y = top; y < n; y++) {
              const dep = y - top, i = y * n + x;
              let k = duneBase[i];
              if (dep === 0) {
                sk[i] = 6; d[i] = chev < 2 ? ION_PAL[3] : chev < 4 ? ION_PAL[2] : ION_PAL[0];
              } else if (dep === 1) {
                sk[i] = 1; d[i] = SAND[0];
              } else if (dep === 4 && ((x - Math.floor(pulsePos * 0.6)) & 5) === 0) {
                sk[i] = 4; d[i] = mix(SAND[k], ION_PAL[2], 0.55);
              } else {
                const rip = fsin((x - gs) * 0.38 + rowWave[y]);
                if (rip > 0.85) k = k > 1 ? k - 1 : 1;
                sk[i] = k; d[i] = SAND[k];
              }
            }
          }
        } else {
          for (let x = 0; x < n; x++) {
            const top = crestArr[x], xPhase = (x - gs) * 0.42 - slope * x * 1.3;
            for (let y = top; y < n; y++) {
              const i = y * n + x, dep = y - top;
              let k = duneBase[i];
              if (dep > 1) {
                const rip = fsin(xPhase + rowWave[y]);
                if (rip > 0.82) k = k > 1 ? k - 1 : 1;
                else if (dep > 2 && rip < -0.9) k = k < 7 ? k + 1 : 7;
              }
              if (legMode === 0 && dep > 0 && ((dep + Math.floor((x - gs) * 0.25)) % 4 === 0) && ((x + y) & 1)) {
                sk[i] = k; d[i] = mix(SAND[k], THREAD_C, 0.28);
              } else {
                sk[i] = k; d[i] = SAND[k];
              }
            }
          }
        }

        // Bbox-scoped shadow & figure placement (5x faster than full-grid scan!)
        const place = () => {
          const x0 = Math.min(FL.x0, LG.x0), x1 = Math.max(FL.x1, LG.x1);
          const y0 = Math.min(FL.y0, LG.y0), y1 = Math.max(FL.y1, LG.y1);
          if (x1 >= x0 && y1 >= y0 && legMode !== 2) {
            for (let y = y0; y <= y1; y++) {
              const row = y * n;
              for (let x = x0; x <= x1; x++) {
                const i = row + x;
                if (!FL.d[i] && !LG.d[i]) continue;
                fig[i] = 1;
                if (x > 0) fig[i - 1] = 1;
                if (x < n - 1) fig[i + 1] = 1;
                if (y > 0) fig[i - n] = 1;
                const base = crestArr[x], h = base - y;
                if (h < 0) continue;
                const sx = x - sunSide * h * 0.7, sy = Math.round(base + 1 + h * 0.55);
                if (sy >= n) continue;
                const q0 = Math.floor(sx), q1 = Math.ceil(sx + 1), sRow = sy * n;
                for (let q = q0; q < q1; q++) {
                  if (q >= 0 && q < n) {
                    const j = sRow + q;
                    if (sk[j] >= 0 && !fig[j]) {
                      const nk = sk[j] - 2;
                      d[j] = SAND[nk < 1 ? 1 : nk > 3 ? 3 : nk];
                      sk[j] = -2;
                    }
                  }
                }
              }
            }
          }
          rimLayer(FL, 0, -1, RIM, legMode === 0 ? 0.8 : 0.55);
          rimLayer(FL, sunSide, 0, RIM, 0.35);
          commitL(g, FL, INK_CV);
          commitL(g, LG, 0);
        };

        const sh = (t * TAU) / WALK;
        // Lead ropes / holographic ion tow-beams between camels
        for (let k = 1; k < camCount; k++) {
          const c = camels[k], p = camels[k - 1];
          const liftO = legMode === 1 ? 3.2 : 0;
          const ax = p.x + 3.8 * s, ay = crestArr[clamp(Math.round(p.x), 0, n - 1)] - 8.4 * s - liftO;
          const bx = c.x - 9.6 * s, by = crestArr[clamp(Math.round(c.x), 0, n - 1)] - 11.6 * s - liftO;
          const rc = legMode === 0 ? THREAD_C : legMode === 1 ? ION_PAL[2] : rope;
          for (let q = 0; q <= 8; q++) {
            const u = q / 8;
            const py = legMode === 1 ? ay + (by - ay) * u : ay + (by - ay) * u + Math.sin(u * Math.PI) * 1.2;
            const cc = (legMode === 1 && ((q + Math.floor(t * 10)) % 3 === 0)) ? ION_PAL[3] : rc;
            put(g, Math.round(ax + (bx - ax) * u - 0.5), Math.round(py - 0.5), cc);
          }
        }

        // Draw camels back to front
        for (let k = camCount - 1; k >= 0; k--) {
          const c = camels[k], groundY = crestArr[clamp(Math.round(c.x), 0, n - 1)] + 0.5, ph = sh + c.ph;
          const kickAge = t - c.kickT;
          const boostK = (kickAge >= 0 && kickAge < 1.1) ? Math.sin((kickAge / 1.1) * Math.PI) : 0;
          const headLift = boostK * 1.2;
          const hoverY = legMode === 1 ? (3.2 + Math.sin(t * 3.1 + c.ph) * 0.75 + boostK * 2.6) : 0;
          const oy = groundY - hoverY;

          if (legMode === 1) {
            // Sleek levitating anti-grav aerodynamic composite hover-camel chassis!
            const ds = -s, by = 8.4;
            const c0 = c.C[0], c1 = c.C[1], c2 = c.C[2], c3 = c.C[3], c4 = c.C[4];
            // Ion thruster ground wash on dune crest directly beneath levitating hull
            glow(g, c.x, groundY + 1.2, 6.2 * s + boostK * 2.4, ION_PAL[1], 4, 0.48 + boostK * 0.25, true, 0.35);
            oval(g, c.x, groundY + 0.8, 4.4 * s, 1.1 * s, (x, y, nx, ny) => addL(d[y * n + x], ION_PAL[2], (1 - nx * nx) * 0.55));
            // Aerodynamic composite fuselage + sleek swept hump fairing + aero tail fin
            oval(FL, c.x - 0.3 * ds, oy - by * s, 5.6 * s, 2.2 * s, (x, y, nx, ny) => (ny < -0.45 ? c4 : ny < 0.05 ? c3 : ny > 0.55 ? c0 : c2));
            oval(FL, c.x - 0.5 * ds, oy - (by + 2.1) * s, 2.9 * s, 2.6 * s, (x, y, nx, ny) => (ny < -0.25 ? c4 : ny < 0.3 ? c3 : c2));
            // Glowing energy cargo core rib along the aero hump
            lineL(FL, c.x - 2.2 * ds, oy - (by + 1.8) * s, c.x + 1.4 * ds, oy - (by + 1.8) * s, ION_PAL[2]);
            putL(FL, Math.round(c.x - 0.4 * ds), Math.round(oy - (by + 2.8) * s), ION_PAL[3]);
            // Swept aero tail spoiler & under-belly composite nacelle skirt
            cap(FL, c.x - 4.8 * ds, oy - (by + 0.5) * s, c.x - 6.8 * ds, oy - (by + 1.7) * s, 0.65 * s, c2);
            cap(FL, c.x - 3.6 * ds, oy - (by - 1.9) * s, c.x + 3.4 * ds, oy - (by - 1.9) * s, 0.85 * s, c1);
            // Sleek articulated cyber-camel neck & aerodynamic visor head
            const hb = Math.sin(t * 2.4 + c.ph) * 0.25;
            cap(FL, c.x + 4.2 * ds, oy - (by + 0.2) * s, c.x + (6.6 + hb) * ds, oy - (by - 0.4 + headLift * 0.6) * s, 1.3 * s, c2);
            cap(FL, c.x + (6.6 + hb) * ds, oy - (by - 0.4 + headLift * 0.6) * s, c.x + (7.5 + hb) * ds, oy - (by + 3.0 + headLift * 1.4) * s, 0.95 * s, c3);
            cap(FL, c.x + (7.5 + hb) * ds, oy - (by + 3.0 + headLift * 1.4) * s, c.x + (9.8 + hb) * ds, oy - (by + 2.5 + headLift * 1.6) * s, 1.0 * s, c4);
            // Glowing optical sensor visor & twin glowing thruster pods under belly
            putL(LG, Math.round(c.x + (8.4 + hb) * ds), Math.round(oy - (by + 2.8 + headLift * 1.5) * s), VISOR_C);
            putL(LG, Math.round(c.x + (9.2 + hb) * ds), Math.round(oy - (by + 2.7 + headLift * 1.5) * s), ION_PAL[3]);
            // Glowing twin blue/cyan/gold anti-grav ion thruster rings right underneath chassis!
            for (const tu of [-2.5, 2.3]) {
              const tx0 = c.x + tu * ds, ty0 = oy - (by - 3.1) * s;
              oval(LG, tx0, ty0, 2.6 * s, 0.95 * s, (x, y, nx, ny) => (nx * nx < 0.35 ? ION_PAL[3] : ION_PAL[2]));
              // Crisp downward ion ring echo
              const echoY = ty0 + 1.9 + ((t * 5 + k) % 1.4);
              if (echoY < groundY) {
                lineL(LG, tx0 - 1.9 * s, echoY, tx0 + 1.9 * s, echoY, ION_PAL[2]);
                putL(LG, Math.round(tx0), Math.round(echoY), ION_PAL[3]);
              }
            }
          } else {
            camel(FL, c.x, oy, -1, s, ph, 'walk', c.C, legMode === 0 ? null : c.pack, LG, headLift);
          }

          // Starlight Silk: glowing constellation skeleton dots & threads inside each camel!
          if (legMode === 0) {
            const by = 10 - 0.45 * Math.abs(Math.sin(ph));
            const pts = [[-3.2, by], [0, by + 2.4], [3.2, by], [6.8, by + 2.2]];
            for (let p = 0; p < pts.length - 1; p++) {
              lineL(LG, c.x - pts[p][0] * s, oy - pts[p][1] * s, c.x - pts[p + 1][0] * s, oy - pts[p + 1][1] * s, mix(THREAD_C, CAM[3], 0.4));
            }
            for (const pt of pts) putL(LG, Math.round(c.x - pt[0] * s), Math.round(oy - pt[1] * s), SUN[1]);
          }

          // Rider on the lead camel
          if (k === 0) {
            const by = (legMode === 1 ? 8.4 : 10) - (legMode === 1 ? 0 : 0.45 * Math.abs(Math.sin(ph))), sway = Math.sin(ph) * 0.25;
            const capS = (u0, v0, u1, v1, r, col) => cap(FL, c.x - u0 * s, oy - v0 * s, c.x - u1 * s, oy - v1 * s, r * s, col);
            const ovS = (u, v, ru, rv, col) => oval(FL, c.x - u * s, oy - v * s, ru * s, rv * s, col);
            capS(0.4, by + 4.6, 1.9, by + 2.4, 0.8, ROBE[1]);
            capS(-0.6, by + 4.8, -0.3 + sway, by + 8.4, 1.75, (x) => ((x - c.x) * sunSide > 0.5 ? ROBE[3] : ROBE[2]));
            capS(0.2 + sway, by + 7.6, 2.4, by + 6.4, 0.62, ROBE[1]);
            ovS(sway, by + 10.4, 1.6, 1.6, (x, y, nx, ny) => (nx < -0.1 && ny > -0.2 ? (legMode === 1 ? VISOR_C : SKIN[1]) : WRAP[ny < -0.3 ? 2 : 1]));
            const fl = Math.sin(t * (5.3 + gk * 6)) * (0.5 + gk * 1.1);
            capS(-1.0 + sway, by + 10.6, -2.8 - gk * 1.2, by + 9.6 + fl, 0.55, legMode === 1 ? ION_PAL[2] : WRAP[0]);
            lineL(LG, c.x - 2.4 * s - 0.5, oy - (by + 6.4) * s - 0.5, c.x - 8.6 * s - 0.5, oy - (by + 3.4) * s - 0.5, legMode === 1 ? ION_PAL[2] : rope);
          }

          // Optional pennants (or Pair banner pole)
          if (detailName === 'Pennants' || (formName === 'Pair' && k === 0 && legMode < 0)) {
            const px = Math.round(c.x + 1.5 * s), pyTop = Math.round(oy - 18.5 * s), pyBot = Math.round(oy - 11.5 * s);
            lineL(LG, px, pyBot, px, pyTop, legMode === 0 ? SUN[2] : legMode === 1 ? CAM[3] : hx('#7a5234'));
            const pCol = legMode === 0 ? (k & 1 ? SUN[1] : THREAD_C) : legMode === 1 ? (k & 1 ? VISOR_C : ION_PAL[2]) : penCols[k % 3];
            const flutter = Math.sin(t * (6 + gk * 6) + k * 2) * (0.8 + gk * 0.9);
            for (let q = 1; q <= 4; q++) {
              const wy = Math.round(pyTop + q * 0.25 + flutter * (q * 0.3));
              putL(LG, px + q, wy, pCol);
              if (q < 3) putL(LG, px + q, wy + 1, pCol);
            }
          }

          place();

          // Optional hanging saddle lanterns (or Starlight Silk astral lanterns / Ion Hover thruster bloom)
          if (legMode === 1) {
            glow(g, c.x, oy - 5.2 * s, 4.5 * s, ION_PAL[2], 3, 0.36 + boostK * 0.3, true, 0.45);
          } else if (detailName === 'Lanterns' || legMode === 0) {
            const lx = Math.round(c.x + 2.4 * s), ly = Math.round(oy - 8.4 * s);
            const lc = legMode === 0 ? THREAD_C : lanternC[1];
            glow(g, lx, ly, 4.2, lc, 3, 0.34, true);
            put(g, lx, ly, legMode === 0 ? SUN[1] : lanternC[2]);
            put(g, lx, ly + 1, lc);
          }

          // Kick dust puff / ion afterburner surge if camel was tapped!
          if (kickAge >= 0 && kickAge < 1.1) {
            const u = kickAge / 1.1;
            const pCol = legMode === 1 ? ION_PAL[3] : SAND[7];
            for (let q = 0; q < 5; q++) {
              const px = Math.round(c.x + (q - 2) * 2.1 + u * 4), py = Math.round(groundY - 1 - u * 5 - (q & 1) * 2);
              if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], pCol, (1 - u) * 0.75);
            }
          }
        }

        // Mirage Fata Morgana: inverted shimmering liquid reflection below crest!
        if (legMode === 2) {
          mirageBuf.set(d);
          const waterBase = legSubC === 'Liquid Mirror' ? 0.55 : 0.42;
          for (let x = 0; x < n; x++) {
            const top = crestArr[x] + 2;
            for (let y = top; y < n; y++) {
              const dep = y - top;
              const wav = Math.round(fsin(y * 0.9 + t * 3.8 + x * 0.15) * (legSubC === 'Heat Bands' ? 1.8 : 1.0));
              const sx = clamp(x + wav, 0, n - 1), sy = clamp(top - dep - 2, 0, top - 1);
              const src = mirageBuf[sy * n + sx];
              const mCol = MIRAGE_PAL[clamp(Math.floor((dep / (n - top)) * 4), 0, 4)];
              let c = mix(mCol, src, waterBase * (1 - dep / (n - top + 6)));
              if (legSubC === 'Heat Bands' && ((y + Math.floor(t * 5)) % 4 === 0)) c = addL(c, MIRAGE_PAL[4], 0.18);
              d[y * n + x] = c;
            }
          }
        }

        // Optional desert swifts gliding across the sky
        if (flock.length && legMode < 0) {
          const bCol = INK_CV;
          for (let k = 0; k < flock.length; k++) {
            const b = flock[k];
            const bx = Math.round((b.x0 + t * 3.2) % (n + 6) - 3);
            const by = Math.round(b.y0 + Math.sin(t * 2 + b.ph) * 1.2);
            const wing = Math.sin(t * 8 + b.ph) > 0 ? -1 : 1;
            put(g, bx, by, bCol); put(g, bx - 1, by + wing, bCol); put(g, bx + 1, by + wing, bCol);
          }
        }

        // Sand wisps (or starlight sparks / ion slipstream streaks / rising heat motes)
        const wispCol = legMode === 0 ? THREAD_C : legMode === 1 ? ION_PAL[2] : legMode === 2 ? MIRAGE_PAL[4] : SAND[6];
        for (let k = 0; k < wisps.length; k++) {
          const w = wisps[k];
          const age = (t * w.sp * (legMode === 1 ? 1.55 : 1) * (1 + gk * 1.6) + w.off) % 1;
          const x = w.x0 + age * 20 * (1 + gk * 1.1);
          const y0 = crestArr[clamp(Math.round(w.x0), 0, n - 1)];
          const yb = legMode === 2 ? y0 - age * 14 : legMode === 1 ? y0 - 4 - age * 6 : y0 - 1 - age * (5 + gk * 4) - Math.sin(age * 6 + w.off * 9) * 0.8;
          const a = Math.sin(age * Math.PI) * (0.6 + gk * 0.4) * (w.extra ? Math.max(gk, skyName === 'Sandstorm' ? 0.7 : 0) : 1);
          if (a < 0.12) continue;
          const y = Math.round(yb);
          if (y < 0 || y >= n) continue;
          const len = w.len + (gk > 0.3 || legMode === 1 ? 2 : 0), row = y * n;
          for (let q = 0; q < len; q++) {
            const xx = Math.round(x) - q;
            if (xx >= 0 && xx < n) d[row + xx] = addL(d[row + xx], wispCol, a * (q === 0 ? 0.7 : 0.45) * (1 - q / (len + 3)));
          }
        }

        // Tap sand-devil bursts + live drag wind ribbon
        for (let k = 0; k < bursts.length; k++) {
          const b = bursts[k], age = t - b.t0;
          if (age < 0 || age > 1.4) continue;
          const u = age / 1.4, fade = 1 - u;
          for (let p = 0; p < 10; p++) {
            const ang = (p / 10) * TAU + age * 4.5, rad = 2 + u * 9;
            const px = Math.round(b.x + Math.cos(ang) * rad + u * 6), py = Math.round(b.y + Math.sin(ang) * rad * 0.45 - u * 4);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], SUN[1], fade * 0.75);
          }
        }
        if (dragOn) {
          for (let q = -6; q <= 6; q++) {
            const wx = Math.round(dragX + q * 1.6), wy = Math.round(dragY + Math.sin(q * 0.7 + t * 9) * 1.5);
            if (wx >= 0 && wx < n && wy >= 0 && wy < n) d[wy * n + wx] = addL(d[wy * n + wx], SUN[0], (1 - Math.abs(q) / 7) * 0.75);
          }
        }
        // Rare Find bespoke additions (standard Camel Caravan only, zero allocs)
        if (rf && rf.tier === 1) {
          // Rare · Sun Dogs: radiant parhelia halo & shimmering vertical solar pillar around the desert sun!
          const pulse = 0.45 + 0.2 * fsin(t * 2.4);
          for (let y = Math.max(1, sunY - 9); y <= Math.min(cTop - 1, sunY + 9); y++) {
            const a = (1 - Math.abs(y - sunY) / 10) * pulse;
            const sx = Math.round(sunX);
            if (sx >= 0 && sx < n) d[y * n + sx] = addL(d[y * n + sx], SUN[0], a);
          }
          for (const sd of [-1, 1]) {
            const dx = Math.round(sunX + sd * 10), dy = Math.round(sunY);
            if (dx >= 1 && dx < n - 1 && dy >= 1 && dy < cTop) {
              d[dy * n + dx] = addL(d[dy * n + dx], SUN[0], 0.85);
              d[dy * n + dx - sd] = addL(d[dy * n + dx - sd], hx('#ff7a4c'), 0.45);
              d[(dy - 1) * n + dx] = addL(d[(dy - 1) * n + dx], SUN[1], pulse);
              d[(dy + 1) * n + dx] = addL(d[(dy + 1) * n + dx], SUN[1], pulse);
            }
          }
        } else if (rf && rf.tier === 2) {
          // Secret · Fennec Fox: adorable big-eared desert fennec fox bounding along the foreground dune slope!
          const fx = Math.round(6 + ((t * 4.5 + 14) % (n - 12)));
          const fy = clamp(crestArr[fx] + 6, 26, n - 4);
          const hop = (Math.floor(t * 7) & 1) ? -1 : 0;
          const fFur = hx('#eed09c'), fSh = hx('#c4985e'), fEar = hx('#f4a4a8'), fTip = hx('#3a241c');
          // Body + bushy tail + big triangular ears facing right
          put(g, fx - 2, fy + hop, fFur); put(g, fx - 1, fy + hop, fFur); put(g, fx, fy + hop, fFur); put(g, fx + 1, fy + hop, fSh);
          put(g, fx - 3, fy - 1 + hop, fFur); put(g, fx - 4, fy - 1 + hop, fTip); // fluffy tail
          put(g, fx + 1, fy - 1 + hop, fFur); put(g, fx + 2, fy - 1 + hop, fFur); // head + snout
          put(g, fx + 2, fy - 1 + hop, INK_CV); // tiny dark nose/eye
          put(g, fx, fy - 2 + hop, fFur); put(g, fx, fy - 3 + hop, fEar); // big left ear!
          put(g, fx + 1, fy - 2 + hop, fFur); put(g, fx + 1, fy - 3 + hop, fEar); // big right ear!
          put(g, fx - 1, fy + 1 + hop, fSh); put(g, fx + 1, fy + 1 + hop, fSh); // legs
        }

        if (flip) flipFrame(n, d);
      };
    },
  });

  // ---------------------------------------------------------------- PIECE 2: Oasis
  const OA_HOURS = {
    Noon: {
      sky: ['#2a5aa8', '#3468b4', '#4278be', '#5488c6', '#6a9ace', '#86acd2', '#a6c2d6'],
      far: [['#d6b48a', '#c09a7a', '#a8848a'], ['#e6c494', '#cca880', '#b08e86']],
      sand: ['#8a6a6a', '#a8806a', '#c49a74', '#d8b282', '#e8c890', '#f2daa6', '#faeac0'],
      pool: ['#08344a', '#0a4c5e', '#0c686c', '#12847a', '#26a28a', '#5cc4a4', '#a0e4cc'],
      palm: ['#14261e', '#1e3a26', '#2a522c', '#3c6c30', '#5a8a36', '#82a840'],
      trunk: ['#3a2a26', '#5a4232', '#7a5e44', '#9a7c58'],
      camel: ['#5e3c34', '#86583e', '#ac7a50', '#cc9c66', '#f0cc90'],
      shade: '#7a6a8a', light: '#fff6dc', ink: '#22161c', sunX: null,
    },
    Golden: {
      sky: ['#2a3c7c', '#3c4a88', '#56588e', '#76688e', '#9c7a88', '#c48e7e', '#e2a676'],
      far: [['#c87a5a', '#a05e5a', '#7a4a5a'], ['#de9060', '#b46e58', '#8a5658']],
      sand: ['#5a3a4a', '#7e4e52', '#a46656', '#c4805c', '#dc9a64', '#ecb472', '#f6cc88'],
      pool: ['#0e2a3e', '#14404c', '#1c5858', '#2a7062', '#46886a', '#8a9a78', '#e8b88a'],
      palm: ['#141c1c', '#1e2c22', '#2c4026', '#40562a', '#62702e', '#968a3a'],
      trunk: ['#2a1c20', '#4a2e2a', '#6e4632', '#9a6a44'],
      camel: ['#3e2430', '#62383a', '#8a5444', '#b47452', '#f4b070'],
      shade: '#4a3456', light: '#ffd690', ink: '#1a1020', sunX: 0.14,
    },
    Morning: {
      sky: ['#48629a', '#6476a8', '#8488b4', '#a89cb8', '#ccaea8', '#e6bfb0', '#f6d4bc'],
      far: [['#cca4a0', '#b48e96', '#9a7a90'], ['#deb4a4', '#c49a96', '#a8848e']],
      sand: ['#7a6270', '#9a7874', '#ba907c', '#d2a88a', '#e4c29a', '#f0d6b2', '#fae8ce'],
      pool: ['#0c3852', '#125068', '#186a7c', '#248690', '#3ca4a4', '#6ec4bc', '#b0e6dc'],
      palm: ['#162c24', '#224230', '#305a38', '#447640', '#649248', '#8eb054'],
      trunk: ['#3c3030', '#5e4a3e', '#7e6652', '#9e846a'],
      camel: ['#543c38', '#7c5646', '#a47858', '#c69a70', '#eccaa0'],
      shade: '#6a608a', light: '#fff0dc', ink: '#1e1624', sunX: 0.82,
    },
    Moonlit: {
      sky: ['#060a1e', '#0a122e', '#101c40', '#182854', '#223668', '#2e467c', '#3e5a90'],
      far: [['#202c4e', '#182240', '#121a34'], ['#2a385c', '#202c4a', '#16203a']],
      sand: ['#12182c', '#1c243c', '#26324e', '#324262', '#425478', '#566c90', '#748cb0'],
      pool: ['#061428', '#0a203c', '#103052', '#1a446c', '#2c608a', '#5288b0', '#a6d2ec'],
      palm: ['#08101c', '#0e1c28', '#162c36', '#224046', '#34585c', '#587e7e'],
      trunk: ['#121422', '#202434', '#30364a', '#465068'],
      camel: ['#181c2e', '#282e44', '#3c445c', '#545e78', '#90a4c4'],
      shade: '#0c1024', light: '#cce4ff', ink: '#060814', sunX: 0.78,
    },
  };
  const BIRD_COLS = [['#2a2a3a', '#c86a3a'], ['#3a2a24', '#e0b040'], ['#1e2e3a', '#4aa8c8']];

  add({
    name: 'Oasis', countTraits: ["Sandstone","Shoreline","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the pool to splash ripples and leaping fish, tap the palms to shake dates and flush birds, or drag to stir the water and sway the fronds.',
    recipe: 'A desert hollow holding a clear spring pool with leaning date palms reflected in the water, a camel visiting the bank, and darting birds. Variations span Noon, Golden, Morning and Moonlit skies, twin pools, shade canopies, wading flamingos and varied groves. Tap water or palms, or drag to stir ripples. In homage to the Oasis collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Oasis', ['Hex-Pulse Oasis', 'Bioluminescent Lagoon', 'Anodized Oasis']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const hourName = wchoose(R, g, 'Noon', [['Noon', 30], ['Golden', 30], ['Moonlit', 22], ['Morning', 18]]);
      const sceneName = wchoose(R, g, 'Drinking', [['Drinking', 36], ['Resting', 22], ['Twin Pools', 20], ['Caravan Rest', 14], ['Flamingos', 8]]);
      const waterName = wchoose(R, g, 'Jade', [['Jade', 42], ['Turquoise', 32], ['Cobalt', 18], ['Amber Spring', 8]]);
      const palmCount = wchoose(R, g, 3, [[3, 45], [2, 22], [4, 22], [5, 11]]);
      const flip = hv(g, (R(), false), R.bool());
      const hor = hv(g, 19, R.int(16, 21));
      const pcx = hv(g, 23, R.range(20, 27)), pcy = hv(g, 37, R.range(36, 39));
      const prx = hv(g, 16, R.range(14, 17.5)), pry = hv(g, 6.2, R.range(5.4, 6.8));
      const fph = R.range(0, 9);
      const sunJit = R.range(0, 0.08);
      const vxBase = R.range(38, 42), vyBase = R.range(44.5, 47.5);
      const clothPick = R.pick(CLOTHS);
      const birdCount = hv(g, 4, R.int(3, 5));

      const legMode = leg ? leg.id : -1;
      let legSubA = '', legSubB = '', legSubC = '';
      const rf = !leg ? rareOf(g, 'Oasis', 'Golden Dragonflies', 'Desert Gazelle') : null;
      let sandK = 'Golden Sand', shoreK = 'Natural Bank';
      if (leg) {
        const LR = leg.R;
        if (legMode === 0) {
          legSubA = wpick(LR, [['Electric Cyan', 38], ['Hyper Magenta', 34], ['Solar Amber', 28]]);
          legSubB = wpick(LR, [['Data Towers', 38], ['Light Pillars', 32], ['Wireframe Sun', 30]]);
          legSubC = wpick(LR, [['Hex Pulse', 38], ['Light Arcs', 34], ['Twin Rings', 28]]);
          T(g, 'Grid', legSubA); T(g, 'Arena', legSubB); T(g, 'Shockwave', legSubC); T(g, 'Scene', sceneName);
        } else if (legMode === 1) {
          legSubA = wpick(LR, [['Aqua Cyan', 38], ['Orchid Violet', 34], ['Coral Gold', 28]]);
          legSubB = wpick(LR, [['Aurora Ribbon', 38], ['Star Spiral', 32], ['Twin Moons', 30]]);
          legSubC = wpick(LR, [['Glowing Reeds', 36], ['Crystal Spires', 34], ['Lotus Lanterns', 30]]);
          T(g, 'Glow', legSubA); T(g, 'Sky', legSubB); T(g, 'Flora', legSubC); T(g, 'Scene', sceneName);
        } else {
          legSubA = wpick(LR, [['Cobalt & Gold', 38], ['Violet & Teal', 34], ['Oil-Slick Full', 28]]);
          legSubB = wpick(LR, [['Faceted Hollow', 38], ['Brushed Ribbons', 34], ['Prism Monoliths', 28]]);
          legSubC = wpick(LR, [['Mirror Chrome', 38], ['Satin Heat-Tint', 34], ['Damascus Ripple', 28]]);
          T(g, 'Anodize', legSubA); T(g, 'Cut', legSubB); T(g, 'Finish', legSubC); T(g, 'Scene', sceneName);
        }
      } else {
        const E = extraOf(g, 'Oasis');
        sandK = g.home ? 'Golden Sand' : wpick(E, [['Golden Sand', 26], ['Terracotta', 22], ['Rose Canyon', 18], ['Silver Dune', 18], ['Amber Clay', 16]]);
        shoreK = g.home ? 'Natural Bank' : wpick(E, [['Natural Bank', 24], ['Stone Well', 20], ['Lily Blooms', 20], ['Sandstone Ruins', 18], ['Woven Rugs', 18]]);
        T(g, 'Hour', hourName); T(g, 'Scene', sceneName); T(g, 'Water', waterName); T(g, 'Palms', ['', '', 'Two', 'Three', 'Four', 'Grove'][palmCount]);
        T(g, 'Sandstone', sandK); T(g, 'Shoreline', shoreK); T(g, 'Rare Find', rf.label);
      }

      const H = OA_HOURS[hourName];
      let SKY = pal(H.sky), SAND = pal(H.sand), PALM = pal(H.palm), TR = pal(H.trunk), CAM = pal(H.camel);
      if (legMode < 0 && sandK !== 'Golden Sand') {
        const sTint = sandK === 'Terracotta' ? hx('#c25a34') : sandK === 'Rose Canyon' ? hx('#d48c96') : sandK === 'Silver Dune' ? hx('#e2e4ec') : hx('#b87430');
        SAND = SAND.map((c, idx) => mix(c, sTint, idx < 2 ? 0.25 : 0.4));
      }
      let FAR = H.far.map(pal), POOL = pal(H.pool), SHADE = hx(H.shade), LIGHT = hx(H.light), INK = hx(H.ink);
      let DATE_C = [hx('#e09a3a'), hx('#b0602a'), hx('#c87a30')];
      let GLOW_C = hx('#44e8ff'), NEON = pal(['#0e5c8a', '#1cb4e0', '#58ecff', '#d8feff']), ACCENT = hx('#ff3c9c');
      let ANO = pal(['#0c1228', '#1a3070', '#2e52b0', '#6044b8', '#b05698', '#e6a648', '#fae090', '#f4f8ff']);

      if (legMode < 0) {
        if (waterName === 'Turquoise') POOL = POOL.map((c, k) => mix(c, hx(['#0a2c4a', '#0e4260', '#145a72', '#1e7684', '#36949a', '#5ab4b4', '#9ad8dc'][k]), 0.72));
        else if (waterName === 'Cobalt') POOL = POOL.map((c, k) => mix(c, hx(['#0c1a48', '#142864', '#1e3c84', '#2c54a4', '#4674c4', '#729ee0', '#b8d4f8'][k]), 0.75));
        else if (waterName === 'Amber Spring') POOL = POOL.map((c, k) => mix(c, hx(['#2a2c24', '#3c4832', '#52683e', '#708a4c', '#98ac5e', '#c8c878', '#f2e6a4'][k]), 0.7));
      } else if (legMode === 0) {
        // Hex-Pulse Oasis: Tron-like Pulse Arena (deep obsidian void, glowing hexagonal energy grid, neon shockwaves & wireframe flora)
        const trMap = {
          'Electric Cyan': { sky: ['#040614', '#060a1e', '#09102a', '#0c1638', '#101e48', '#16285a', '#1e3670'], sand: ['#040712', '#060b1c', '#081026', '#0b1632', '#0e1e40', '#132852', '#1a3668'], neon: ['#0c5c8c', '#1cb4e0', '#58ecff', '#d8feff'], acc: '#ff3c9c' },
          'Hyper Magenta': { sky: ['#0a0414', '#110620', '#180a2e', '#220e3e', '#2d1450', '#3a1a64', '#4a247a'], sand: ['#090412', '#10071c', '#170a28', '#200f36', '#2a1546', '#361c58', '#46266e'], neon: ['#80165c', '#c8288c', '#ff58be', '#ffdcf4'], acc: '#2ce4ff' },
          'Solar Amber': { sky: ['#0b0712', '#120b1c', '#1a1026', '#241632', '#301d40', '#3e264e', '#50325e'], sand: ['#0a0710', '#110c1a', '#181124', '#211830', '#2c203e', '#382a4e', '#483660'], neon: ['#844010', '#d0721c', '#ffae34', '#fff2ba'], acc: '#34dcff' },
        };
        const TRM = trMap[legSubA];
        SKY = pal(TRM.sky); SAND = pal(TRM.sand); NEON = pal(TRM.neon); ACCENT = hx(TRM.acc);
        FAR = [[NEON[1], SAND[3], SAND[1]], [NEON[0], SAND[2], SAND[0]]];
        POOL = [SAND[0], SAND[1], mix(SAND[2], NEON[0], 0.55), NEON[0], NEON[1], NEON[2], NEON[3]];
        PALM = [SAND[0], SAND[0], SAND[1], SAND[3], NEON[1], NEON[2]];
        TR = [SAND[0], SAND[1], SAND[3], NEON[2]];
        CAM = [SAND[0], SAND[1], SAND[3], NEON[1], NEON[3]];
        GLOW_C = NEON[2]; LIGHT = NEON[3]; SHADE = SAND[0]; INK = NEON[1];
        DATE_C = [ACCENT, NEON[1], NEON[2]];
      } else if (legMode === 1) {
        // Bioluminescent Lagoon: obsidian midnight desert lit from below by glowing pool!
        const bioMap = {
          'Aqua Cyan': { pool: ['#061c2e', '#0a3650', '#125a7a', '#1e8aa8', '#38c0d4', '#74e8f4', '#d4fcff'], glow: '#38e4ff', palm: ['#081020', '#0e1e34', '#16324c', '#225070', '#3886a6', '#7ce6f8'], sand: ['#060814', '#0a0e20', '#101830', '#182442', '#223458', '#304a70', '#486c92'], cam: ['#0a1022', '#14203a', '#223458', '#385880', '#88ecff'] },
          'Orchid Violet': { pool: ['#140826', '#281248', '#461e72', '#6e30a0', '#9e4cd0', '#d082f4', '#f6d8ff'], glow: '#c870ff', palm: ['#0e081c', '#1a1030', '#2c1a4c', '#462870', '#7442a4', '#d490ff'], sand: ['#0a0614', '#120a20', '#1c1230', '#281a44', '#38245c', '#4e3478', '#6e4c9a'], cam: ['#120a22', '#201438', '#342254', '#50367c', '#e4a8ff'] },
          'Coral Gold': { pool: ['#220c18', '#401624', '#682430', '#983c3c', '#ce6248', '#f49a5c', '#ffe6a0'], glow: '#ff9650', palm: ['#140a16', '#241222', '#3a1e30', '#582e40', '#8a4c54', '#f4a86c'], sand: ['#0e0814', '#180e1e', '#26162a', '#382238', '#4e3048', '#6a445c', '#8e6072'], cam: ['#180c1c', '#2a162a', '#44263c', '#683e50', '#ffc478'] },
        };
        const B = bioMap[legSubA];
        SKY = pal(['#040614', '#060a1e', '#0a102a', '#101838', '#162248', '#1e2c58', '#28386a']);
        FAR = [pal(['#101834', '#0c1228', '#080c1c']), pal(['#162244', '#101834', '#0a1024'])];
        SAND = pal(B.sand); POOL = pal(B.pool); PALM = pal(B.palm); TR = pal(['#0c1020', '#161e34', '#22304c', '#364c70']); CAM = pal(B.cam);
        GLOW_C = hx(B.glow); LIGHT = GLOW_C; SHADE = hx('#050712'); INK = hx('#04050e');
        DATE_C = [POOL[6], POOL[3], POOL[4]];
      } else if (legMode === 2) {
        // Anodized Oasis: Metal — Anodized Oil-Slick Titanium (iridescent cobalt/violet/gold metallic sheen over machined facets)
        const anoMap = {
          'Cobalt & Gold': { sky: ['#080c1c', '#0e1632', '#17244c', '#243466', '#38467e', '#5a5692', '#947c9e'], ano: ['#0c1228', '#1a3070', '#2e52b0', '#6044b8', '#b05698', '#e6a648', '#fae090', '#f4f8ff'] },
          'Violet & Teal': { sky: ['#0a081c', '#141032', '#221a4c', '#342468', '#4a3082', '#3a588e', '#5894b2'], ano: ['#0e0b24', '#261a5c', '#582e9c', '#9c3ca8', '#3488a8', '#5cd0d4', '#a8f2f0', '#f4fcff'] },
          'Oil-Slick Full': { sky: ['#080b1c', '#121836', '#222254', '#3c266c', '#623078', '#8c5472', '#b88e70'], ano: ['#0b1024', '#18347c', '#4a36a8', '#a83892', '#e27c44', '#f4ca54', '#70dce4', '#f6fbff'] },
        };
        const A = anoMap[legSubA];
        SKY = pal(A.sky); ANO = pal(A.ano);
        FAR = [[ANO[5], ANO[3], ANO[1]], [ANO[6], ANO[2], ANO[0]]];
        SAND = [ANO[0], ANO[1], ANO[2], ANO[3], ANO[4], ANO[5], ANO[6]];
        POOL = [ANO[0], ANO[1], ANO[2], ANO[3], ANO[4], ANO[5], ANO[7]];
        PALM = [ANO[0], ANO[1], ANO[2], ANO[3], ANO[5], ANO[6]];
        TR = [ANO[0], ANO[1], ANO[3], ANO[6]];
        CAM = [ANO[0], ANO[1], ANO[2], ANO[4], ANO[7]];
        INK = hx('#070a18'); SHADE = ANO[0]; LIGHT = ANO[7]; GLOW_C = ANO[5];
        DATE_C = [ANO[7], ANO[4], ANO[5]];
      }

      const golden = hourName === 'Golden' && legMode < 0;
      const moonlit = (hourName === 'Moonlit' && legMode < 0) || legMode === 1;
      const twin = sceneName === 'Twin Pools';
      const inPool = (x, y) => {
        if (legMode === 0) {
          // Hexagonal / octagonal Tron pulse core arena
          const dx = Math.abs(x + 0.5 - pcx) / prx, dy = Math.abs(y + 0.5 - pcy) / pry;
          return dx < 1 && dy < 1 && (dx * 0.65 + dy) < 1.25;
        }
        if (legMode === 2 && legSubB === 'Faceted Hollow') {
          const dx = Math.abs(x + 0.5 - pcx) / prx, dy = Math.abs(y + 0.5 - pcy) / pry;
          return dx < 1 && dy < 1 && (dx + dy) < 1.5;
        }
        if (twin) {
          const a = ((x + 0.5 - (pcx - 7.5)) / 9.5) ** 2 + ((y + 0.5 - (pcy + 0.5)) / 5.2) ** 2 < 1;
          const b = ((x + 0.5 - (pcx + 9.5)) / 8.0) ** 2 + ((y + 0.5 - (pcy - 1.2)) / 4.4) ** 2 < 1;
          return a || b;
        }
        return ((x + 0.5 - pcx) / prx) ** 2 + ((y + 0.5 - pcy) / pry) ** 2 < 1;
      };
      const mirror = pcy - pry;

      // Palms setup
      const palms = [];
      const slots = [
        { bx: pcx - prx * 0.82, by: pcy - 0.5, lean: 5, h: 27, far: false },
        { bx: pcx + prx * 0.62, by: mirror - 0.5, lean: 4, h: 22, far: false },
        { bx: pcx + prx * 0.02, by: mirror - 1.5, lean: 2, h: 15, far: true },
        { bx: pcx + prx + 3, by: mirror + 0.5, lean: -2, h: 14, far: true },
        { bx: pcx - prx * 0.45, by: mirror - 1.8, lean: -3, h: 17, far: true },
      ];
      for (let k = 0; k < palmCount; k++) {
        const sl = slots[k], far = sl.far, bx = sl.bx + R.range(-1.1, 1.1), by = sl.by + R.range(-0.5, 0.5);
        const h = sl.h * hv(g, 1, R.range(0.9, 1.05)), lean = sl.lean * R.range(0.7, 1.15), nf = far ? 6 : 7;
        const fronds = [];
        for (let i = 0; i < nf; i++) {
          const a = -2.2 + i * (4.4 / (nf - 1)) + R.range(-0.12, 0.12);
          fronds.push({ a, L: (far ? 6.5 : 10.2) * (0.75 + 0.3 * Math.abs(Math.sin(a))) * R.range(0.9, 1.08), ph: R.range(0, TAU) });
        }
        palms.push({ bx, by, tx: bx + lean, ty: by - h, cx: bx + lean * 0.1, cy: by - h * 0.55, w: far ? 1.6 : 2.3, far, fronds, dates: R.bool(far ? 0.4 : 0.9), ph: R.range(0, TAU) });
      }
      palms.sort((a, b) => (a.far === b.far ? 0 : a.far ? -1 : 1));

      // ---- Static background layer
      const bg = mkLayer(n);
      grad(bg, 0, hor + 2, SKY);
      if (legMode === 0) {
        // Hex-Pulse Oasis Tron arena skyline
        glow(bg, n * 0.5, hor, 22, NEON[0], 5, 0.42, true, 0.45);
        // Subtle ceiling perspective laser lines
        for (let q = -2; q <= 2; q++) {
          line(bg, Math.round(n * 0.5 + q * 16), 0, Math.round(n * 0.5 + q * 5), hor, mix(SKY[2], NEON[0], 0.42));
        }
        if (legSubB === 'Wireframe Sun') {
          const sx = n * 0.5, sy = hor - 5;
          glow(bg, sx, sy, 14, NEON[1], 4, 0.35, true);
          oval(bg, sx, sy, 8.2, 8.2, (x, y, nx, ny) => {
            if (y > hor) return 0;
            if ((y & 1) === 0 && ny > -0.1) return 0; // retro horizontal slice gaps!
            return ny < -0.35 ? NEON[3] : ny < 0.15 ? NEON[2] : ACCENT;
          });
        } else if (legSubB === 'Data Towers') {
          for (const [tx0, tw, th] of [[5, 4, 13], [13, 3, 9], [31, 4, 15], [39, 5, 11], [45, 3, 8]]) {
            for (let y = Math.max(2, hor - th); y <= hor; y++) {
              for (let x = tx0; x < Math.min(n, tx0 + tw); x++) {
                const edge = x === tx0 || x === tx0 + tw - 1 || y === hor - th;
                bg.d[y * n + x] = edge ? NEON[1] : (x === tx0 + 1 && (y % 3 === 0)) ? ACCENT : SAND[0];
              }
            }
          }
        } else {
          // Light Pillars: vertical neon laser beams rising from the arena horizon
          for (const [px0, col] of [[8, NEON[2]], [19, ACCENT], [31, NEON[2]], [42, NEON[1]]]) {
            for (let y = 1; y <= hor; y++) {
              const a = (y / hor) * 0.6;
              bg.d[y * n + px0] = addL(bg.d[y * n + px0], col, a);
              if (px0 > 0) bg.d[y * n + px0 - 1] = addL(bg.d[y * n + px0 - 1], col, a * 0.35);
              if (px0 < n - 1) bg.d[y * n + px0 + 1] = addL(bg.d[y * n + px0 + 1], col, a * 0.35);
            }
          }
        }
      } else if (legMode === 1) {
        if (legSubB === 'Twin Moons') {
          glow(bg, 14, 8, 9, GLOW_C, 4, 0.28, true); oval(bg, 14, 8, 2.8, 2.8, POOL[6]);
          glow(bg, 38, 6, 7, POOL[5], 3, 0.25, true); oval(bg, 38, 6, 1.8, 1.8, POOL[5]);
        } else if (legSubB === 'Star Spiral') {
          for (let q = 0; q < 42; q++) {
            const ang = q * 0.42, rad = 1.5 + q * 0.32;
            const sx = Math.round(n * 0.52 + Math.cos(ang) * rad * 1.4), sy = Math.round(9 + Math.sin(ang) * rad * 0.5);
            if (sy < hor - 2) put(bg, sx, sy, q % 3 === 0 ? POOL[6] : POOL[5]);
          }
        } else {
          // Aurora Ribbon in sky
          for (let x = 0; x < n; x++) {
            const ay = Math.round(8 + Math.sin(x * 0.14 + seed) * 2.5);
            for (let q = 0; q < 5; q++) if (ay - q >= 0) bg.d[(ay - q) * n + x] = addL(bg.d[(ay - q) * n + x], GLOW_C, (1 - q / 5) * 0.45);
          }
        }
      } else if (legMode === 2) {
        // Anodized Oasis: brushed oil-slick titanium sky sheen + optional Prism Monoliths
        for (let y = 0; y < hor + 2; y++) for (let x = 0; x < n; x++) {
          const band = Math.sin((x * 0.13 + y * 0.22) + seed * 0.1) * 0.5 + 0.5;
          if (band > 0.62) bg.d[y * n + x] = mix(bg.d[y * n + x], ANO[Math.min(6, 2 + Math.floor(band * 5))], (band - 0.62) * 0.65);
        }
        glow(bg, n * 0.55, hor - 2, 18, ANO[5], 5, 0.32, true, 0.45);
        if (legSubB === 'Prism Monoliths') {
          for (const [mx0, mw, mh] of [[8, 4, 12], [24, 5, 14], [40, 4, 11]]) {
            for (let q = 0; q < mh; q++) {
              const py = hor - q;
              if (py < 2) continue;
              const hw = Math.max(0, Math.round(mw * (1 - q / (mh + 2))));
              for (let dx = -hw; dx <= hw; dx++) {
                const px = mx0 + dx;
                if (px >= 0 && px < n) {
                  bg.d[py * n + px] = dx < 0 ? (dx === -hw ? ANO[7] : ANO[5]) : dx === 0 ? ANO[6] : ANO[2];
                }
              }
            }
          }
        }
      } else if (golden || (hourName === 'Morning' && legMode < 0)) {
        const sx = (H.sunX + sunJit) * n;
        glow(bg, sx, hor - 3, 14, LIGHT, 4, 0.3, true, 0.6);
        oval(bg, sx, hor - 3, 3.3, 3.3, (x, y, nx, ny) => (nx * nx + ny * ny < 0.5 ? hx('#fff8e0') : hx('#ffe0a0')));
      } else if (moonlit) {
        const mx = (H.sunX + sunJit * 0.5) * n, my = 8;
        glow(bg, mx, my, 10, LIGHT, 4, 0.25, true);
        oval(bg, mx, my, 3.0, 3.0, (x, y, nx, ny) => (Math.hypot(nx - 0.5, ny + 0.15) > 0.82 ? hx('#eef6ff') : 0));
      }

      const farTop = (x, k) => legMode === 2
        ? Math.round(hor - 2 + k * 4 - Math.abs(((x + k * 9 + (seed & 7)) % 16) - 8) * 0.55)
        : Math.round(hor - 3 + k * 4 - 2.2 * Math.sin(x * (0.08 + k * 0.05) + fph * (k + 1)) - Math.sin(x * 0.21 + k * 3));
      for (let k = 0; k < 2; k++) for (let x = 0; x < n; x++) {
        const top = farTop(x, k);
        const slopeRight = farTop(x + 1, k) > top;
        for (let y = Math.max(0, top); y < n; y++) {
          if (legMode === 2) {
            bg.d[y * n + x] = y === top ? ANO[7] : slopeRight ? ANO[k === 0 ? 5 : 4] : ANO[k === 0 ? 2 : 1];
          } else {
            bg.d[y * n + x] = y === top ? FAR[k][0] : y < top + 3 ? FAR[k][1] : FAR[k][2];
          }
        }
      }
      const nearTopArr = new Int16Array(n);
      let minNear = n;
      for (let x = 0; x < n; x++) {
        nearTopArr[x] = legMode === 0 ? hor + 3 : Math.round(hor + 5 + 1.2 * Math.sin(x * 0.12 + fph));
        if (nearTopArr[x] < minNear) minNear = nearTopArr[x];
      }
      for (let x = 0; x < n; x++) for (let y = nearTopArr[x]; y < n; y++) {
        const dp = Math.hypot((x + 0.5 - pcx) / (prx + 8), (y + 0.5 - pcy) / (pry + 7));
        let k = y === nearTopArr[x] ? 6 : dp < 1.05 ? 3 : dp < 1.35 ? 4 : 5;
        if (y > nearTopArr[x] + 1 && Math.sin(x * 0.5 + y * 1.6 + Math.sin(x * 0.13) * 3) > 0.9) k--;
        bg.d[y * n + x] = legMode === 0 ? (y === nearTopArr[x] ? NEON[2] : SAND[clamp(Math.floor((y - nearTopArr[x]) / 6), 0, 3)]) : SAND[clamp(k, 0, 6)];
      }
      // Wet bank / Tron neon arena rim / Anodized machined titanium chamfer rim
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (inPool(x, y)) continue;
        if (legMode === 0) {
          const adj = inPool(x - 1, y) || inPool(x + 1, y) || inPool(x, y - 1) || inPool(x, y + 1);
          if (adj) bg.d[y * n + x] = NEON[3];
          else if (inPool(x - 2, y) || inPool(x + 2, y) || inPool(x, y - 2) || inPool(x, y + 2)) bg.d[y * n + x] = NEON[1];
        } else if (legMode === 2) {
          const adj = inPool(x - 1, y) || inPool(x + 1, y) || inPool(x, y - 1) || inPool(x, y + 1);
          if (adj) bg.d[y * n + x] = y < pcy ? ANO[7] : ANO[5];
          else if (inPool(x - 2, y) || inPool(x + 2, y) || inPool(x, y - 2) || inPool(x, y + 2)) bg.d[y * n + x] = y < pcy ? ANO[3] : ANO[1];
        } else {
          const e = twin
            ? Math.min(((x + 0.5 - (pcx - 7.5)) / 11) ** 2 + ((y + 0.5 - (pcy + 0.5)) / 6.4) ** 2, ((x + 0.5 - (pcx + 9.5)) / 9.5) ** 2 + ((y + 0.5 - (pcy - 1.2)) / 5.5) ** 2)
            : ((x + 0.5 - pcx) / (prx + 1.6)) ** 2 + ((y + 0.5 - pcy) / (pry + 1.3)) ** 2;
          if (e < 1) bg.d[y * n + x] = SAND[y < pcy ? 2 : 1];
        }
      }
      // Bioluminescent Lagoon ambient glow from the pool onto the dark canyon sand
      if (legMode === 1) glow(bg, pcx, pcy, prx + 7, GLOW_C, 5, 0.28, true, 0.55);

      // Precompute Hex-Pulse Oasis perspective hexagonal energy grid table (blistering fast per-frame pulse!)
      const hexI = [], hexD = [];
      if (legMode === 0) {
        for (let y = minNear + 1; y < n; y++) {
          const persp = 0.42 + ((y - minNear) / Math.max(1, n - minNear)) * 0.95;
          const v = (y - minNear) / (3.4 * persp);
          for (let x = 0; x < n; x++) {
            if (inPool(x, y)) continue;
            const u = (x - n * 0.5) / (5.2 * persp);
            const row = Math.floor(v), fv = v - row;
            const uOff = u + (row & 1) * 0.5;
            const fu = uOff - Math.floor(uOff);
            // Crisp hexagonal cell edges!
            const onVert = fu < 0.14 || fu > 0.86;
            const onDiag = Math.abs(fv - (fu < 0.5 ? fu * 0.55 : (1 - fu) * 0.55)) < 0.16;
            if (onVert || onDiag) {
              const dist = Math.hypot((x - pcx) / (prx * 0.85), (y - pcy) / (pry * 1.15));
              hexI.push(y * n + x);
              hexD.push(dist);
              bg.d[y * n + x] = mix(bg.d[y * n + x], NEON[0], 0.72);
            }
          }
        }
      }
      const hexIdx = new Int32Array(hexI), hexDist = new Float32Array(hexD);

      // Anodized Oasis: bake crisp machined oil-slick metallic facets + precompute specular bevel glint table!
      const glI = [], glP = [];
      if (legMode === 2) {
        for (let y = minNear; y < n; y++) {
          for (let x = 0; x < n; x++) {
            if (y < nearTopArr[x] || inPool(x, y)) continue;
            // Skip immediate chamfer rim so it stays crisp
            if (inPool(x - 1, y) || inPool(x + 1, y) || inPool(x, y - 1) || inPool(x, y + 1)) continue;
            let idx, isEdge = false;
            if (legSubB === 'Brushed Ribbons') {
              const dist = Math.hypot((x - pcx) * 0.65, (y - pcy) * 1.45);
              const band = Math.floor(dist / 3.8);
              const frac = (dist / 3.8) - band;
              // Smooth oil-slick metallic hue turn from cobalt -> violet -> gold across machined ribbons!
              const sheen = Math.sin(x * 0.11 + y * 0.08 + band * 0.9) * 0.5 + 0.5;
              idx = clamp(1 + Math.floor(sheen * 4.2) + ((band & 1) ? 0 : 1), 1, 5);
              if (frac < 0.14) { isEdge = true; idx = 6; }
            } else {
              // Bold cohesive angular machined titanium facets (9x7 planes with razor-clean bevel creases!)
              const fx = Math.floor((x + (y >> 1)) / 9), fy = Math.floor((y - (x >> 2)) / 7);
              const lx = ((x + (y >> 1)) % 9 + 9) % 9, ly = ((y - (x >> 2)) % 7 + 7) % 7;
              const tri = (lx * 7 + ly * 9) > 63 ? 1 : 0;
              const hVal = K.hash(fx * 2 + tri, fy, seed + 91);
              idx = clamp(1 + Math.floor(hVal * 4.2) + (tri ? 1 : 0), 1, 5);
              if (lx === 0 || ly === 0 || Math.abs(lx * 7 + ly * 9 - 63) < 4) isEdge = true;
            }
            if (legSubC === 'Damascus Ripple') {
              const dam = Math.sin(x * 0.35 + y * 0.55 + Math.sin(x * 0.14 - y * 0.18) * 2.6);
              if (dam > 0.72) idx = Math.min(5, idx + 1);
              else if (dam < -0.72) idx = Math.max(0, idx - 1);
            }
            bg.d[y * n + x] = isEdge ? ANO[Math.min(6, idx + 1)] : ANO[idx];
            if (isEdge) { glI.push(y * n + x); glP.push((x * 0.16 + y * 0.11)); }
          }
        }
      }
      const metalGlintIdx = new Int32Array(glI), metalGlintPh = new Float32Array(glP);

      // Caravan Rest scene: pitched desert shade awning on the left bank!
      if (sceneName === 'Caravan Rest') {
        const ax = Math.max(4, Math.round(pcx - prx * 0.7)), ay = Math.round(mirror + 1);
        const awC = pal(clothPick);
        for (let q = 0; q < 9; q++) {
          const py = ay - 6 + Math.floor(q * 0.35);
          for (let h = 0; h < 3; h++) put(bg, ax + q, py + h, (q & 1) ? awC[2] : awC[3]);
        }
        line(bg, ax, ay - 6, ax, ay + 2, TR[1]);
        line(bg, ax + 8, ay - 3, ax + 8, ay + 2, TR[1]);
      }
      // Extra shown-only Shoreline diversity props (baked into bg, zero frame cost!)
      if (legMode < 0 && shoreK === 'Stone Well') {
        const wx = clamp(Math.round(pcx - prx + 1), 3, 14), wy = clamp(Math.round(pcy + 5), 38, n - 5);
        for (let y = wy; y <= wy + 3; y++) for (let x = wx; x <= wx + 5; x++) bg.d[y * n + x] = (x === wx || x === wx + 5 || y === wy + 3) ? SAND[1] : y === wy ? SAND[6] : SAND[3];
        put(bg, wx + 7, wy + 2, hx('#b85234')); put(bg, wx + 7, wy + 1, hx('#e0784c')); // clay amphora jug
        put(bg, wx + 8, wy + 2, hx('#8c3824'));
      } else if (legMode < 0 && shoreK === 'Sandstone Ruins') {
        const rx = clamp(Math.round(pcx + prx - 3), 28, n - 8), ry = Math.round(mirror + 1);
        for (let y = ry - 8; y <= ry; y++) { put(bg, rx, y, SAND[5]); put(bg, rx + 1, y, SAND[3]); put(bg, rx + 4, y, SAND[4]); put(bg, rx + 5, y, SAND[2]); }
        for (let x = rx - 1; x <= rx + 6; x++) put(bg, x, ry - 8, SAND[6]);
      } else if (legMode < 0 && shoreK === 'Woven Rugs') {
        const rx = 5, ry = clamp(Math.round(pcy + 6), 38, n - 5);
        for (let y = ry; y <= ry + 3; y++) for (let x = rx; x <= rx + 10; x++) {
          if (x < n && y < n) bg.d[y * n + x] = (x === rx || x === rx + 10) ? hx('#f4d278') : ((x + y) & 1) ? hx('#b8302c') : hx('#e4a83c');
        }
        put(bg, rx + 5, ry + 1, hx('#ffe688')); put(bg, rx + 6, ry + 1, hx('#c89228')); // brass tea tray
      }

      // Bioluminescent Lagoon flora props on bank
      if (legMode === 1 && legSubC === 'Crystal Spires') {
        for (const [cx0, cy0, ch] of [[pcx - prx - 1, pcy, 6], [pcx + prx + 1, pcy - 2, 5], [pcx - 4, mirror - 2, 4]]) {
          for (let q = 0; q < ch; q++) {
            put(bg, Math.round(cx0), Math.round(cy0 - q), q > ch - 3 ? POOL[6] : POOL[4]);
            if (q < ch - 2) put(bg, Math.round(cx0) + 1, Math.round(cy0 - q), POOL[3]);
          }
        }
      }

      // Palm shadows on sand
      for (const p of palms) {
        const sx = golden ? p.bx + 8 : p.tx, sy = p.by + 1.5;
        oval(bg, sx, sy, golden ? 9 : 5, 1.6, (x, y) => (inPool(x, y) || y < nearTopArr[x] ? 0 : mix(bg.d[y * n + x], SHADE, 0.42)));
      }

      // Precompute pool pixel table (eliminates inPool, K.hash, Math.hypot from frame loop!)
      const pI = [], pX = [], pY = [], pSy = [], pBase = [], pEdge = [], pGl = [], pGlPh = [], pDist = [];
      for (let y = Math.max(0, Math.floor(pcy - pry - 2)); y <= Math.min(n - 1, Math.ceil(pcy + pry + 2)); y++) {
        for (let x = Math.max(0, Math.floor(pcx - prx - 3)); x <= Math.min(n - 1, Math.ceil(pcx + prx + 3)); x++) {
          if (!inPool(x, y)) continue;
          const sy = clamp(Math.round(2 * mirror - y - 1), 0, n - 1);
          const depth = clamp((y - (pcy - pry)) / (2 * pry), 0, 1);
          const edge = !inPool(x - 1, y) || !inPool(x + 1, y) || !inPool(x, y - 1) || !inPool(x, y + 1);
          const gl = K.hash(x >> 1, y, seed);
          pI.push(y * n + x); pX.push(x); pY.push(y); pSy.push(sy);
          pBase.push(POOL[depth < 0.25 ? 3 : depth < 0.6 ? 2 : 1]);
          pEdge.push(edge ? 1 : 0);
          pGl.push(gl > 0.96 ? 2 : gl > 0.89 ? 1 : 0);
          pGlPh.push(gl * 40);
          pDist.push(Math.hypot((x - pcx) * 0.9, (y - pcy) * 2.35));
        }
      }
      const poolLen = pI.length;
      const poolI = new Int32Array(pI), poolX = new Int16Array(pX), poolY = new Int16Array(pY), poolSy = new Int16Array(pSy);
      const poolBase = new Uint32Array(pBase), poolEdge = new Uint8Array(pEdge), poolGl = new Uint8Array(pGl), poolGlPh = new Float32Array(pGlPh), poolDist = new Float32Array(pDist);

      const tufts = [];
      for (let k = 0; k < 15; k++) {
        const a = R.range(0, TAU), x = Math.round(pcx + Math.cos(a) * (prx + 1.2)), y = Math.round(pcy + Math.sin(a) * (pry + 1.0));
        if (!inPool(x, y)) tufts.push({ x, y, h: R.int(2, 3), ph: R.range(0, TAU) });
      }
      const sitting = sceneName === 'Resting';
      const vx = sitting ? hv(g, 41, vxBase) : hv(g, 40, clamp(vxBase, 37, 42));
      const vy = sitting ? clamp(vyBase, 46.8, 48.2) : hv(g, 45, clamp(vyBase, 44, 46));
      const edgeY = x => pcy + pry * Math.sqrt(Math.max(0, 1 - ((x - pcx) / prx) ** 2));
      const drinkX = sitting ? Math.round(pcx - prx * 0.35) : Math.round(vx - 9.6);
      const drinkY = Math.round(Math.min(sitting ? pcy - 1 : edgeY(drinkX) - 1, n - 2));
      const PACK = { cloth: pal(sitting ? clothPick : CLOTHS[1]), bag: pal(BAGS[0]), roll: null };

      // Wading flamingos for the Flamingos chase scene
      const flamingos = sceneName === 'Flamingos' ? [
        { x: Math.round(pcx - 5), y: Math.round(pcy + 1), dir: 1, ph: 0.4 },
        { x: Math.round(pcx + 1), y: Math.round(pcy - 1), dir: -1, ph: 2.3 },
      ] : [];
      const stars = moonlit ? starfield(seed, 28, n, hor - 2, null) : [];
      const SC = [mix(SKY[4], WHITE, 0.25), mix(SKY[5], WHITE, 0.5), hx('#eaf4ff')];
      const fireflies = (moonlit || legMode === 1 || legMode === 0) ? Array.from({ length: 12 }, (_, k) => ({
        x0: pcx + (K.hash(k, 11, seed) - 0.5) * 32, y0: pcy - 4 - K.hash(k, 12, seed) * 14, ph: K.hash(k, 13, seed) * TAU,
      })) : [];

      const perches = [];
      for (const p of palms) for (const f of p.fronds) if (Math.abs(f.a) > 0.6 && Math.abs(f.a) < 2.2) perches.push({ p, f });
      const birds = Array.from({ length: birdCount }, () => ({ a: R.pick(perches), b: R.pick(perches), per: R.range(4, 7), off: R.range(0, 10), col: pal(R.pick(BIRD_COLS)) }));

      // Interaction state (zero R calls!)
      let scare = -99, camTapT = -99, windPush = 0, tapSeq = 0;
      const ripples = []; // { t0, x, y, maxR }
      const drops = [];   // falling dates { t0, x, y0, y1 }
      const fish = [];    // jumping silver fish { t0, x, y, dir }
      let lastDragT = -99;

      const PL = mkLayer(n), FL = mkLayer(n), rowBuf = new Uint32Array(n), WHITEISH = hx('#f4fff8');

      // Direct non-allocating perch coordinate
      const perchAt = (pr, t, wOff) => {
        const p = pr.p, f = pr.f;
        const tx = p.tx + fsin(t * 0.7 + p.ph) * 0.5 + wOff * 1.4;
        const ty = p.ty + Math.abs(fsin(t * 0.7 + p.ph)) * 0.2;
        const a = f.a + fsin(t * 0.9 + f.ph + p.ph) * 0.06 + wOff * 0.14;
        const q = f.L * 0.8;
        return [tx + Math.sin(a) * q, ty - Math.cos(a) * q + 0.045 * q * q * (Math.abs(Math.sin(a)) + 0.6) - 1.2];
      };

      function drawPalm(L, p, t, wOff) {
        const tx = p.tx + fsin(t * 0.7 + p.ph) * 0.5 + wOff * 1.4;
        const ty = p.ty + Math.abs(fsin(t * 0.7 + p.ph)) * 0.2;
        const steps = Math.ceil((p.by - p.ty) * 1.5);
        for (let s = 0; s <= steps; s++) {
          const u = s / steps, om = 1 - u;
          const x = om * om * p.bx + 2 * u * om * p.cx + u * u * tx;
          const y = om * om * p.by + 2 * u * om * p.cy + u * u * ty;
          const w = p.w * (1 - u * 0.35), ring = Math.floor(s / 2) & 1, yi = Math.round(y - 0.5);
          const xStart = Math.floor(x - w * 0.5), xEnd = Math.floor(x + w * 0.5 - 0.01);
          for (let xx = xStart; xx <= xEnd; xx++) {
            const side = (xx + 0.5 - x) / w;
            putL(L, xx, yi, golden ? (side < -0.2 ? TR[3] : ring ? TR[1] : TR[2]) : (side < -0.25 ? TR[3] : side > 0.25 ? TR[1] : ring ? TR[1] : TR[2]));
          }
        }
        if (p.dates) {
          for (const dx of [-1.5, 1.2]) oval(L, tx + dx, ty + 2.2, 1.3, 1.5, (x, y, nx, ny) => (ny < -0.2 ? DATE_C[0] : ((x + y) & 1) ? DATE_C[1] : DATE_C[2]));
        }
        const fronds = p.fronds, baseLL = p.far ? 1.2 : 2.2;
        for (let fi = 0; fi < fronds.length; fi++) {
          const f = fronds[fi], a = f.a + fsin(t * 0.9 + f.ph + p.ph) * 0.06 + wOff * 0.14;
          const sinA = Math.sin(a), cosA = Math.cos(a), droop = 0.045 * (Math.abs(sinA) + 0.6);
          const side = f.a < 0 ? -1 : 1, len = f.L, m = Math.floor(len * 2);
          for (let q = 2; q <= m; q++) {
            const qq = q * 0.5, k = q / m;
            const xi = Math.round(tx + sinA * qq - 0.5);
            const yi = Math.round(ty - cosA * qq + droop * qq * qq - 0.5);
            const ll = baseLL * Math.sin(Math.min(1, k * 1.3) * Math.PI * 0.9);
            if ((q & 1) === 0) {
              const lim = Math.round(ll);
              for (let j = 1; j <= lim; j++) putL(L, xi + side * (j >> 1), yi + j, PALM[j === 1 ? 3 : 2]);
            }
            if ((q & 3) === 1 && ll > 1.4) putL(L, xi + side, yi - 1, PALM[3]);
            putL(L, xi, yi, PALM[k < 0.45 ? 5 : 4]);
          }
        }
        oval(L, tx, ty, 1.5, 1.2, PALM[3]);
      }

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          tapSeq++;
          if (inPool(Math.round(tx), Math.round(ty)) || ty > mirror - 2) {
            ripples.push({ t0: t, x: clamp(tx, pcx - prx + 2, pcx + prx - 2), y: clamp(ty, pcy - pry + 1, pcy + pry - 1), maxR: 11 });
            if (ripples.length > 6) ripples.shift();
            fish.push({ t0: t, x: clamp(tx, pcx - prx + 3, pcx + prx - 3), y: clamp(ty, pcy - pry + 2, pcy + pry - 1), dir: (tapSeq & 1) ? 1 : -1 });
            if (fish.length > 4) fish.shift();
          } else {
            scare = t;
            // Shake ripe dates from the nearest palm into the pool!
            const p0 = palms[tapSeq % palms.length];
            drops.push({ t0: t, x: p0.tx, y0: p0.ty + 2, y1: clamp(pcy - 1, p0.ty + 10, n - 4) });
            if (drops.length > 4) drops.shift();
          }
          if (Math.hypot(tx - vx, ty - (vy - 7)) < 11) camTapT = t;
        }
        const dragOn = g.input.down && g.input.inside;
        const dragX = dragOn ? (flip ? 1 - g.input.x : g.input.x) * n : pcx;
        const dragY = dragOn ? g.input.y * n : pcy;
        if (dragOn) {
          windPush += (clamp((dragX - n * 0.5) / 14, -1.4, 1.4) - windPush) * 0.25;
          if (t - lastDragT > 0.16 && (inPool(Math.round(dragX), Math.round(dragY)) || dragY > mirror - 2)) {
            ripples.push({ t0: t, x: clamp(dragX, pcx - prx + 1, pcx + prx - 1), y: clamp(dragY, pcy - pry + 1, pcy + pry - 1), maxR: 7 });
            if (ripples.length > 6) ripples.shift();
            lastDragT = t;
          }
        } else {
          windPush *= 0.9;
        }

        d.set(bg.d);
        if (stars.length) drawStars(g, stars, t, SC);

        // Hex-Pulse Oasis: animated hexagonal energy grid shockwaves radiating from the pool!
        if (legMode === 0 && hexIdx.length) {
          const wave1 = (t * 0.95) % 2.6;
          const wave2 = legSubC === 'Twin Rings' ? ((t * 0.95 + 0.55) % 2.6) : -9;
          const tapAge = ripples.length ? t - ripples[ripples.length - 1].t0 : 99;
          const tapW = tapAge >= 0 && tapAge < 1.5 ? tapAge * 2.2 : -9;
          for (let q = 0; q < hexIdx.length; q++) {
            const dist = hexDist[q];
            const w1 = Math.max(0, 1 - Math.abs(dist - wave1) * 3.8);
            const w2 = wave2 > 0 ? Math.max(0, 1 - Math.abs(dist - wave2) * 4.2) : 0;
            const wt = tapW > 0 ? Math.max(0, 1 - Math.abs(dist - tapW) * 3.2) : 0;
            const boost = Math.max(w1, w2 * 0.85, wt);
            if (boost > 0.08) {
              const col = wt > 0.4 ? ACCENT : boost > 0.65 ? NEON[3] : NEON[2];
              d[hexIdx[q]] = addL(d[hexIdx[q]], col, boost * 0.85);
            }
          }
        }

        // Anodized Oasis: dynamic sweeping mirror-chrome specular glint across machined titanium bevels!
        if (legMode === 2 && metalGlintIdx.length) {
          const specShift = t * 1.6 + (dragOn ? (dragX - n * 0.5) * 0.14 : 0);
          const glintGain = legSubC === 'Mirror Chrome' ? 0.85 : legSubC === 'Satin Heat-Tint' ? 0.45 : 0.65;
          for (let q = 0; q < metalGlintIdx.length; q++) {
            const s = fsin(metalGlintPh[q] - specShift);
            if (s > 0.58) d[metalGlintIdx[q]] = addL(d[metalGlintIdx[q]], ANO[7], (s - 0.58) * 2.1 * glintGain);
          }
        }

        // Heat shimmer (zero allocations using rowBuf!)
        if (!moonlit && legMode !== 0 && legMode !== 2) {
          const shim = golden ? 0.35 : 0.8;
          const yStart = Math.max(0, hor - 8), yEnd = minNear - 1;
          for (let y = yStart; y < yEnd; y++) {
            const o = Math.round(fsin(y * 1.7 + t * 3.1) * shim);
            if (!o) continue;
            const row = y * n;
            for (let x = 0; x < n; x++) rowBuf[x] = d[row + x];
            for (let x = 0; x < n; x++) d[row + x] = rowBuf[clamp(x - o, 0, n - 1)];
          }
        }

        // Grass / glowing reeds / neon spikes tufts
        for (let k = 0; k < tufts.length; k++) {
          const tf = tufts[k];
          const cTop = legMode === 0 ? NEON[2] : (legMode === 1 && legSubC === 'Glowing Reeds') ? POOL[6] : legMode === 2 ? ANO[6] : PALM[4];
          const cBot = legMode === 0 ? NEON[0] : (legMode === 1 && legSubC === 'Glowing Reeds') ? POOL[4] : legMode === 2 ? ANO[3] : PALM[3];
          for (let q = 0; q < tf.h; q++) {
            const sw = q === tf.h - 1 && fsin(t * 1.1 + tf.ph) > 0.4 ? 1 : 0;
            put(g, tf.x + sw, tf.y - q, q ? cTop : cBot);
            put(g, tf.x - 1, tf.y - (q >> 1), cBot);
          }
        }

        // Palms (bbox-only rim + commit!)
        for (let k = 0; k < palms.length; k++) {
          drawPalm(PL, palms[k], t, windPush);
          if (golden) rimLayer(PL, -1, 0, LIGHT, 0.3);
          else if (legMode === 0) { rimLayer(PL, 0, -1, NEON[3], 0.8); rimLayer(PL, -1, 0, NEON[2], 0.55); }
          else if (legMode === 1) rimLayer(PL, 0, 1, GLOW_C, 0.45);
          else if (legMode === 2) { rimLayer(PL, 0, -1, ANO[7], 0.72); rimLayer(PL, -1, 0, ANO[5], 0.45); }
          else rimLayer(PL, 0, -1, LIGHT, 0.22);
          commitL(g, PL, INK);
        }

        // Fast precomputed pool rendering (zero inPool/K.hash/Math.hypot!)
        const drinkT = t % 3.2, ringR = drinkT * 2.6, ringFade = drinkT < 2.4 ? 0.5 * (1 - drinkT / 2.4) : 0;
        const activeRip = [];
        for (let k = 0; k < ripples.length; k++) {
          const rp = ripples[k], age = t - rp.t0;
          if (age >= 0 && age < 1.8) activeRip.push(rp.x, rp.y, age * (rp.maxR / 1.8), 1 - age / 1.8);
        }
        const nRip = activeRip.length;
        const pulseR = legMode === 0 ? ((t * 7.5) % (prx * 1.15)) : 0;
        const anoShift = legMode === 2 ? (t * 2.2 + (dragOn ? (dragX - n * 0.5) * 0.16 : 0)) : 0;
        for (let k = 0; k < poolLen; k++) {
          const i = poolI[k], x = poolX[k], y = poolY[k], sy = poolSy[k];
          const src = d[sy * n + x];
          let c = mix(poolBase[k], src, legMode === 2 ? 0.48 : (sy < hor + 4 ? 0.42 : 0.24));
          if (legMode === 0) {
            // Tron pulse arena core: expanding concentric neon shockwaves inside the dark mirror basin!
            const pDist = poolDist[k];
            if (Math.abs(pDist - pulseR) < 0.85) c = mix(c, NEON[3], 0.88);
            else if (legSubC === 'Twin Rings' && Math.abs(pDist - ((pulseR + prx * 0.5) % (prx * 1.15))) < 0.75) c = mix(c, ACCENT, 0.78);
            if (poolEdge[k]) c = NEON[2];
          } else if (legMode === 2) {
            // Liquid-mercury chrome oil-slick interference bands!
            const band = fsin(x * 0.26 + y * 0.72 - anoShift) + fsin(x * 0.12 - y * 0.38 + anoShift * 0.6);
            const aIdx = clamp(Math.floor((band * 0.25 + 0.5) * 5.8), 1, 5);
            c = mix(c, ANO[aIdx], 0.42);
            if (poolEdge[k]) c = ANO[7];
          } else if (poolEdge[k]) {
            c = mix(c, POOL[0], 0.35);
          }
          if (ringFade > 0) {
            const dx = x - drinkX, dy = (y - drinkY) * 2.5, d2 = dx * dx + dy * dy;
            if (Math.abs(d2 - ringR * ringR) < ringR + 1.2) c = mix(c, POOL[5], ringFade);
          }
          for (let r = 0; r < nRip; r += 4) {
            const dx = x - activeRip[r], dy = (y - activeRip[r + 1]) * 2.4, rr = activeRip[r + 2];
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (Math.abs(dist - rr) < 0.7) c = mix(c, legMode === 0 ? ACCENT : POOL[6], activeRip[r + 3] * 0.85);
          }
          const gl = poolGl[k];
          if (gl && sy < hor) {
            const sVal = fsin(t * 1.6 + poolGlPh[k]);
            if (gl === 2 && sVal > 0.5) c = legMode === 0 ? NEON[3] : legMode === 1 ? POOL[6] : legMode === 2 ? ANO[7] : WHITEISH;
            else if (sVal > 0) c = mix(c, POOL[6], 0.6);
          }
          d[i] = c;
        }

        // Hex-Pulse Oasis: trailing neon light-arcs orbiting the arena basin rim!
        if (legMode === 0) {
          const arcCount = legSubC === 'Light Arcs' ? 3 : 2;
          for (let a = 0; a < arcCount; a++) {
            const baseA = t * 2.4 + (a * TAU) / arcCount;
            const col = (a & 1) ? ACCENT : NEON[3];
            for (let q = 0; q < 7; q++) {
              const ang = baseA - q * 0.14;
              const ax = Math.round(pcx + Math.cos(ang) * (prx + 0.4)), ay = Math.round(pcy + Math.sin(ang) * (pry + 0.3));
              if (ax >= 0 && ax < n && ay >= 0 && ay < n) d[ay * n + ax] = addL(d[ay * n + ax], col, (1 - q / 7) * 0.9);
            }
          }
        }

        // Bioluminescent Lotus Lanterns floating on the pool
        if (legMode === 1 && legSubC === 'Lotus Lanterns') {
          for (const [lx, ly, ph] of [[pcx - 5, pcy + 1, 0], [pcx + 4, pcy - 1, 2], [pcx - 1, pcy + 3, 4]]) {
            const bx = Math.round(lx + Math.sin(t + ph) * 0.5), by = Math.round(ly);
            put(g, bx, by, POOL[6]); put(g, bx - 1, by, POOL[5]); put(g, bx + 1, by, POOL[5]); put(g, bx, by - 1, WHITEISH);
          }
        }

        // Wading flamingos
        if (flamingos.length) {
          const flCol = hx('#f27888'), flHi = hx('#ffc2c8'), flLeg = hx('#6a2838');
          for (const f of flamingos) {
            const bob = Math.sin(t * 2 + f.ph) > 0.5 ? 1 : 0;
            put(g, f.x, f.y, flLeg); put(g, f.x, f.y - 1, flLeg);
            put(g, f.x - f.dir, f.y - 1, flLeg);
            put(g, f.x, f.y - 2, flCol); put(g, f.x - f.dir, f.y - 2, flHi);
            put(g, f.x + f.dir, f.y - 3 + bob, flCol); put(g, f.x + f.dir * 2, f.y - 4 + bob, flHi);
            put(g, f.x + f.dir * 3, f.y - 4 + bob, INK);
          }
        }

        // Falling tapped dates -> splash ripple when hitting water
        for (let k = 0; k < drops.length; k++) {
          const dr = drops[k], age = t - dr.t0;
          if (age < 0 || age > 1.2) continue;
          if (age < 0.55) {
            const u = age / 0.55, dy = Math.round(dr.y0 + (dr.y1 - dr.y0) * u * u);
            put(g, Math.round(dr.x), dy, DATE_C[0]); put(g, Math.round(dr.x), dy + 1, DATE_C[1]);
          } else {
            const u = (age - 0.55) / 0.65, rr = u * 6;
            for (let a = 0; a < 8; a++) {
              const ang = (a / 8) * TAU;
              const rx = Math.round(dr.x + Math.cos(ang) * rr), ry = Math.round(dr.y1 + Math.sin(ang) * rr * 0.4);
              if (inPool(rx, ry)) put(g, rx, ry, POOL[6]);
            }
          }
        }

        // Leaping silver fish on pool tap!
        for (let k = 0; k < fish.length; k++) {
          const fs = fish[k], age = t - fs.t0;
          if (age < 0 || age > 0.8) continue;
          const u = age / 0.8, fx = Math.round(fs.x + fs.dir * (u - 0.5) * 6), fy = Math.round(fs.y - Math.sin(u * Math.PI) * 5.5);
          put(g, fx, fy, WHITEISH); put(g, fx - fs.dir, fy + (u < 0.5 ? 1 : -1), POOL[6]);
        }

        // Visitor camel (fast bbox commit!)
        oval(g, vx - (sitting ? 0 : 1), vy + 0.6, sitting ? 7.5 : 7, 1.3, (x, y) => mix(d[y * n + x], SHADE, 0.45));
        const cAge = t - camTapT, headLift = (cAge >= 0 && cAge < 1.0) ? Math.sin((cAge / 1.0) * Math.PI) * 1.1 : 0;
        const camPack = legMode === 0
          ? { cloth: [SAND[0], NEON[0], NEON[2], ACCENT], bag: [SAND[1], NEON[0], NEON[1]], roll: null }
          : legMode === 2
          ? { cloth: [ANO[1], ANO[3], ANO[5], ANO[7]], bag: [ANO[0], ANO[2], ANO[4]], roll: null }
          : PACK;
        camel(FL, vx, vy, -1, 1.0, t * 0.6, sitting ? 'sit' : 'drink', CAM, camPack, FL, headLift);
        if (golden) rimLayer(FL, -1, 0, LIGHT, 0.4);
        else if (legMode === 0) { rimLayer(FL, 0, -1, NEON[3], 0.85); rimLayer(FL, -1, 0, ACCENT, 0.4); }
        else if (legMode === 1) rimLayer(FL, -1, 0, GLOW_C, 0.55);
        else if (legMode === 2) { rimLayer(FL, 0, -1, ANO[7], 0.78); rimLayer(FL, -1, 0, ANO[5], 0.45); }
        else rimLayer(FL, 0, -1, LIGHT, 0.35);
        commitL(g, FL, INK);

        // Birds flitting between fronds (or Tron light-arc drones / anodized chrome swifts!)
        for (let k = 0; k < birds.length; k++) {
          const b = birds[k], cyc = (t + b.off) % (b.per * 2), seg = cyc < b.per ? 0 : 1, local = cyc - seg * b.per;
          const from = seg ? b.b : b.a, to = seg ? b.a : b.b;
          let [x, y] = perchAt(from, t, windPush), flying = false, dir = 1;
          if (local > b.per - 1.8) {
            const ek = ease((local - (b.per - 1.8)) / 1.8), [x2, y2] = perchAt(to, t, windPush);
            dir = x2 >= x ? 1 : -1; x = x + (x2 - x) * ek; y = y + (y2 - y) * ek - Math.sin(ek * Math.PI) * 7; flying = true;
          }
          const sc = t - scare;
          if (sc >= 0 && sc < 5) {
            const ek = sc < 1 ? ease(sc) : sc > 4 ? ease(5 - sc) : 1, a = sc * 2.2 + b.off;
            x = x + (pcx + Math.cos(a) * 11 - x) * ek; y = y + (7 + Math.sin(a) * 3 - y) * ek; flying = true; dir = Math.sin(a) > 0 ? -1 : 1;
          } else if (dragOn && dragY < mirror) {
            const a = t * 3 + k * 1.7;
            x = x + (dragX + Math.cos(a) * 5 - x) * 0.7; y = y + (dragY + Math.sin(a) * 3 - y) * 0.7; flying = true; dir = Math.sin(a) > 0 ? -1 : 1;
          }
          const xi = Math.round(x), yi = Math.round(y);
          const dk = legMode === 0 ? NEON[2] : legMode === 2 ? ANO[3] : b.col[0];
          const br = legMode === 0 ? ACCENT : legMode === 1 ? POOL[6] : legMode === 2 ? ANO[7] : b.col[1];
          const beak = legMode === 0 ? NEON[3] : hx('#e8c070');
          if (legMode === 0 && flying) {
            for (let q = 1; q <= 4; q++) {
              const tx = xi - dir * q, ty = yi + (q >> 1);
              if (tx >= 0 && tx < n && ty >= 0 && ty < n) d[ty * n + tx] = addL(d[ty * n + tx], (k & 1) ? ACCENT : NEON[2], (1 - q / 5) * 0.85);
            }
          }
          put(g, xi - dir, yi, dk); put(g, xi, yi, dk); put(g, xi + dir, yi, br); put(g, xi + dir, yi - 1, dk); put(g, xi + 2 * dir, yi - 1, beak);
          if (!flying) { put(g, xi - 2 * dir, yi + 1, dk); put(g, xi, yi + 1, br); }
          else {
            const up = (Math.floor(t * 9 + b.off * 3) & 1);
            put(g, xi - 2 * dir, yi, dk);
            if (up) { put(g, xi, yi - 1, dk); put(g, xi - dir, yi - 2, dk); }
            else { put(g, xi, yi + 1, dk); put(g, xi - dir, yi + 2, dk); }
          }
        }

        // Fireflies / glowing spores / Tron data motes
        if (fireflies.length) {
          const fCol = legMode === 0 ? ACCENT : legMode === 1 ? GLOW_C : hx('#ffe688');
          for (let k = 0; k < fireflies.length; k++) {
            const ff = fireflies[k], pulse = fsin(t * 2.4 + ff.ph);
            if (pulse < -0.2) continue;
            const fx = Math.round(ff.x0 + fsin(t * 0.9 + ff.ph) * 2.5 + (dragOn ? (dragX - ff.x0) * 0.12 : 0));
            const fy = Math.round(ff.y0 + fsin(t * 1.3 + ff.ph * 2) * 1.8 - ((legMode === 1 || legMode === 0) ? ((t * 3 + k * 4) % 10) * 0.4 : 0));
            if (fx >= 0 && fx < n && fy >= 0 && fy < n) d[fy * n + fx] = addL(d[fy * n + fx], (legMode === 0 && (k & 1)) ? NEON[2] : fCol, 0.55 + pulse * 0.4);
          }
        }

        // Hex-Pulse Oasis: live hard-light drag laser ribbon!
        if (legMode === 0 && dragOn) {
          for (let q = -5; q <= 5; q++) {
            const lx = Math.round(dragX + q * 1.4), ly = Math.round(dragY + Math.sin(q * 0.8 + t * 10) * 1.2);
            if (lx >= 0 && lx < n && ly >= 0 && ly < n) d[ly * n + lx] = addL(d[ly * n + lx], ACCENT, (1 - Math.abs(q) / 6) * 0.9);
          }
        }
        // Extra shown-only Lily Blooms floating on pool (standard Oasis)
        if (legMode < 0 && shoreK === 'Lily Blooms') {
          const lCol = PALM[4], lFlw = hx('#f8a8c4'), lCtr = hx('#ffe878');
          for (const [dx, dy, ph] of [[-7, 1, 0], [-1, 3, 2], [5, -1, 4], [2, 2, 1]]) {
            const lx = Math.round(pcx + dx + fsin(t * 0.8 + ph) * 0.5), ly = Math.round(pcy + dy);
            if (inPool(lx, ly)) {
              put(g, lx - 1, ly, lCol); put(g, lx, ly, lCol); put(g, lx + 1, ly, lCol);
              put(g, lx, ly - 1, lFlw); if ((ph & 1) === 0) put(g, lx, ly, lCtr);
            }
          }
        }
        // Rare Find bespoke additions (standard Oasis only, zero allocs)
        if (rf && rf.tier === 1) {
          // Rare · Golden Dragonflies: glittering golden date clusters & shimmering gold-winged dragonflies zipping over the spring!
          const gHi = hx('#fff6b0'), gMid = hx('#f4c238');
          for (let k = 0; k < 3; k++) {
            const dx = Math.round(pcx + Math.sin(t * (1.8 + k * 0.5) + k * 2.1) * 10);
            const dy = Math.round(pcy - 4 + Math.cos(t * (2.6 + k * 0.4) + k) * 3);
            const wUp = (Math.floor(t * 14 + k) & 1) ? -1 : 0;
            put(g, dx, dy, gMid); put(g, dx - 1, dy, gHi);
            put(g, dx, dy - 1 + wUp, WHITE); put(g, dx + 1, dy - 1 + wUp, gHi);
          }
          for (let k = 0; k < palms.length; k++) {
            if (Math.sin(t * 4.5 + k * 1.9) > 0.2) put(g, Math.round(palms[k].tx), Math.round(palms[k].ty + 2), gHi);
          }
        } else if (rf && rf.tier === 2) {
          // Secret · Desert Gazelle: graceful slender tan gazelle with curved horns sipping at the left bank of the spring!
          const gx = clamp(Math.round(pcx - prx + 2), 4, 15), gy = Math.round(pcy + 3);
          const dip = Math.sin(t * 1.6) > 0.35 ? 1 : 0;
          const gzB = hx('#d8a668'), gzL = hx('#f4e2bc'), gzD = hx('#7a4e2a');
          // Slender legs
          put(g, gx, gy, gzD); put(g, gx, gy - 1, gzB); put(g, gx + 3, gy, gzD); put(g, gx + 3, gy - 1, gzB);
          // Body + white belly + flicking tail
          put(g, gx, gy - 2, gzB); put(g, gx + 1, gy - 2, gzB); put(g, gx + 2, gy - 2, gzB); put(g, gx + 3, gy - 2, gzB);
          put(g, gx + 1, gy - 1, gzL); put(g, gx + 2, gy - 1, gzL);
          put(g, gx - 1, gy - 2 + (Math.sin(t * 5) > 0.4 ? -1 : 0), gzD);
          // Graceful neck, head & curved lyre horns dipping to water
          put(g, gx + 3, gy - 3, gzB); put(g, gx + 4, gy - 4 + dip, gzB); put(g, gx + 5, gy - 4 + dip, gzL);
          put(g, gx + 3, gy - 5 + dip, gzD); put(g, gx + 4, gy - 6 + dip, gzD);
        }

        if (flip) flipFrame(n, d);
      };
    },
  });

  // ---------------------------------------------------------------- PIECE 3: Desert Camp
  const DC_SKIES = {
    Indigo: { sky: ['#04061a', '#070a24', '#0b0f2e', '#101538', '#161b42', '#1e214c', '#282856'], mw: ['#262a5c', '#363c74', '#50548c'], rim: '#5a64a0' },
    Violet: { sky: ['#06051a', '#0b0824', '#120d30', '#1a133c', '#231a48', '#2e2052', '#3c285c'], mw: ['#2e2456', '#423470', '#5e4a8a'], rim: '#745ca8' },
    Teal: { sky: ['#03081a', '#050e24', '#08152e', '#0c1c38', '#122442', '#182c4a', '#223654'], mw: ['#1c3458', '#2a4a6e', '#426886'], rim: '#4c7ea0' },
    'Blue Hour': { sky: ['#0a1230', '#141e44', '#222b58', '#3a3b6a', '#644c72', '#9e606c', '#d48264'], mw: ['#2a3466', '#404880', '#606498'], rim: '#9c7c9a' },
    'Blood Moon': { sky: ['#0a0414', '#14081c', '#200e26', '#2e1630', '#401e3a', '#562844', '#70344c'], mw: ['#381c3a', '#522848', '#743a58'], rim: '#b45c6c' },
  };
  const DC_CLOTH = {
    Sand: ['#221c2c', '#3a3446', '#524a5a', '#9a6a46', '#d49a5e'],
    Madder: ['#24121e', '#46202e', '#5a3a48', '#9a4430', '#d07a4a'],
    Indigo: ['#141630', '#26294a', '#3c405e', '#6a5458', '#b08660'],
    Saffron: ['#2a1c18', '#523826', '#765434', '#be843c', '#f0be62'],
  };
  const LANTERN = ['#7a3a1e', '#c06a2a', '#f0a040', '#ffd27a', '#fff2c8'];

  add({
    name: 'Desert Camp', countTraits: ["Sky","Camp Gear","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the sky for shooting stars, tap the fire or tents to stoke embers and flare lanterns, or drag to trace stardust.',
    recipe: 'Striped cloth tents and pavilions pitched in the night dunes under stars, Milky Way, comets or floating sky lanterns, with glowing doorways, sitters by a campfire and a resting camel. Tap the sky for meteors, tap the fire to stoke sparks, or drag across the sky to trace stardust.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Desert Camp', ['Quasar Horizon', 'Cryo-Stasis Camp', 'Aurora Frost']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const skyName = wchoose(R, g, 'Indigo', [['Indigo', 36], ['Violet', 24], ['Teal', 20], ['Blue Hour', 14], ['Blood Moon', 6]]);
      const clothName = wchoose(R, g, 'Sand', [['Sand', 40], ['Madder', 28], ['Indigo', 22], ['Saffron', 10]]);
      const campName = wchoose(R, g, 'Two Tents', [['Two Tents', 38], ['Three Tents', 22], ['Pavilion', 20], ['Dune Hollow', 20]]);
      const skyFeat = wchoose(R, g, 'Milky Way', [['Milky Way', 44], ['Crescent', 24], ['Comet', 18], ['Lantern Sky', 14]]);
      const flip = hv(g, (R(), false), R.bool());
      const hor = hv(g, 31, R.int(29, 33));
      const t0x = hv(g, 15, R.range(13, 17)), t0gy = hor + hv(g, 9, R.int(8, 10));
      const t1x = hv(g, 36, R.range(34, 38)), t2x = R.range(24, 27);
      const fireXBase = hv(g, 27, R.range(25, 28)), fireYBase = n - hv(g, 5, R.int(4, 6));
      const camXBase = hv(g, 40.5, R.range(39.5, 41.5));
      const mwA = hv(g, -0.55, R.range(-0.8, 0.8)), mwC = hv(g, 0.4, R.range(0.3, 0.5)) * hor;
      const mx = R.range(0.65, 0.88) * n, my = R.range(5, 9);
      const fph = R.range(0, 9);
      const sPh0 = R.range(0, TAU), sPh1 = R.range(0, TAU);

      const legMode = leg ? leg.id : -1;
      let legSubA = '', legSubB = '', legSubC = '';
      const rf = !leg ? rareOf(g, 'Desert Camp', 'Zodiac Stars', 'Desert Owl') : null;
      let fireK = 'Amber Hearth', gearK = 'Classic Camp';
      if (leg) {
        const LR = leg.R;
        if (legMode === 0) {
          legSubA = wpick(LR, [['Violet & Gold', 38], ['Magenta & Amber', 34], ['Ultraviolet & Cyan', 28]]);
          legSubB = wpick(LR, [['Polar Jets', 38], ['Double Halo', 34], ['Binary Core', 28]]);
          legSubC = wpick(LR, [['Deep Nebula', 38], ['Star Cluster', 34], ['Comet Swarm', 28]]);
          T(g, 'Accretion', legSubA); T(g, 'Phenomenon', legSubB); T(g, 'Skyfield', legSubC); T(g, 'Camp', campName);
        } else if (legMode === 1) {
          legSubA = wpick(LR, [['Ice Cyan', 38], ['Glacier Mint', 34], ['Arctic Cobalt', 28]]);
          legSubB = wpick(LR, [['Hex Viewport', 38], ['Ribbed Bulkhead', 34], ['Glass Dome', 28]]);
          legSubC = wpick(LR, [['Thermal Bars', 38], ['Wave Monitor', 34], ['Full Readout', 28]]);
          T(g, 'Coolant', legSubA); T(g, 'Housing', legSubB); T(g, 'Telemetry', legSubC); T(g, 'Camp', campName);
        } else {
          legSubA = wpick(LR, [['Emerald & Violet', 38], ['Cyan & Rose', 34], ['Gold & Indigo', 28]]);
          legSubB = wpick(LR, [['Snowfall', 38], ['Ice Crystals', 34], ['Clear Freeze', 28]]);
          legSubC = wpick(LR, [['Warm Amber', 40], ['Ruby Coal', 32], ['Blue Flame', 28]]);
          T(g, 'Aurora', legSubA); T(g, 'Frost', legSubB); T(g, 'Hearth', legSubC); T(g, 'Camp', campName);
        }
      } else {
        const E = extraOf(g, 'Desert Camp');
        fireK = g.home ? 'Amber Hearth' : wpick(E, [['Amber Hearth', 28], ['Ember Crimson', 20], ['Copper Gold', 20], ['Saffron Spice', 18], ['Blue Flame', 14]]);
        gearK = g.home ? 'Classic Camp' : wpick(E, [['Classic Camp', 24], ['Telescope', 20], ['Banner Poles', 20], ['Coffee Kettle', 18], ['Desert Oud', 18]]);
        T(g, 'Sky', skyName); T(g, 'Tents', clothName); T(g, 'Camp', campName); T(g, 'Skyline', skyFeat);
        T(g, 'Firelight', fireK); T(g, 'Camp Gear', gearK); T(g, 'Rare Find', rf.label);
      }

      const SK = DC_SKIES[skyName];
      let SKY = pal(SK.sky), MW = pal(SK.mw), CL = pal(DC_CLOTH[clothName]), LMP = pal(LANTERN);
      let SAND = pal(['#07060f', '#0c0a18', '#120f20', '#1a1528', '#241c30']), DUNE = pal(['#090a1a', '#0e1024', '#16182e']);
      let RIMC = hx(SK.rim), INK = hx('#05040c'), FIRE = pal(['#8a2a14', '#d0561e', '#f8962e', '#ffd070']);
      if (legMode < 0 && fireK !== 'Amber Hearth') {
        if (fireK === 'Ember Crimson') { FIRE = pal(['#6c121a', '#b82428', '#ec5238', '#ffae78']); LMP = pal(['#6c1820', '#b42e28', '#e8603c', '#ffaa74', '#ffe8d4']); }
        else if (fireK === 'Copper Gold') { FIRE = pal(['#7c3c10', '#c8761c', '#f4b638', '#fff29c']); LMP = pal(['#743c14', '#be7824', '#ecb440', '#ffe484', '#fffad4']); }
        else if (fireK === 'Saffron Spice') { FIRE = pal(['#8a4a12', '#d88c1c', '#f8cc3a', '#ffffb8']); LMP = pal(['#804c14', '#c88e24', '#f4c848', '#ffea8e', '#fffcd8']); }
        else if (fireK === 'Blue Flame') { FIRE = pal(['#163874', '#266cc4', '#50b4f4', '#ccf0ff']); LMP = pal(['#1c386e', '#3268b8', '#68aef0', '#b8e4ff', '#eef8ff']); }
      }
      let CAM = pal(['#1e1520', '#2e2030', '#42303c', '#5a4048', '#c87a4a']);
      let Q_HALO = pal(['#5a22b0', '#9444e8', '#d278ff']), Q_DISK = pal(['#b85c18', '#f0a030', '#ffe078', '#fff8de']);
      let TITAN = pal(['#0d1522', '#1a283c', '#2e425c', '#4c6686', '#7896b6', '#b4d0e8', '#e6f4ff']);
      let CRYO = pal(['#0b4868', '#1484b0', '#2cd0f4', '#84f0ff', '#e4fdff']), ALERT_C = hx('#ff8a34');
      let AUR_A = hx('#24d898'), AUR_B = hx('#8858e8');

      if (legMode === 0) {
        // Quasar Horizon: Astral/Space — Quasar Accretion Halo (radiant violet & gold gravity-bent light ring, pulsing stellar core)
        const qMap = {
          'Violet & Gold': { sky: ['#040310', '#07051a', '#0c0826', '#140d36', '#1e1348', '#2a1b5c', '#3a2672'], halo: ['#5820b0', '#9444e8', '#d67cff'], disk: ['#b85c18', '#f0a030', '#ffe078', '#fff8de'] },
          'Magenta & Amber': { sky: ['#090310', '#11051c', '#1a082a', '#260d3a', '#34134c', '#461a5e', '#5a2470'], halo: ['#7a1858', '#c43086', '#ff6cb8'], disk: ['#a83c14', '#e87828', '#ffc054', '#fff2c8'] },
          'Ultraviolet & Cyan': { sky: ['#030412', '#060820', '#0a0e32', '#101646', '#18205c', '#222c74', '#2e3c8e'], halo: ['#32249c', '#5c4ce8', '#9888ff'], disk: ['#1678a8', '#3cc8f0', '#a4f2ff', '#f2fcff'] },
        };
        const Q = qMap[legSubA];
        SKY = pal(Q.sky); Q_HALO = pal(Q.halo); Q_DISK = pal(Q.disk);
        SAND = pal(['#070412', '#100922', '#1c1036', '#2c1a4e', '#42286c']);
        DUNE = pal(['#0c071c', '#160d30', '#241548']);
        RIMC = Q_DISK[2]; INK = hx('#04020a');
        LMP = [Q_HALO[0], Q_DISK[0], Q_DISK[1], Q_DISK[2], Q_DISK[3]];
        FIRE = [Q_HALO[1], Q_DISK[0], Q_DISK[2], Q_DISK[3]];
        CL = [hx('#0b071c'), hx('#181034'), hx('#2a1c52'), Q_HALO[1], Q_DISK[2]];
        CAM = [hx('#0c071a'), hx('#1c1238'), hx('#32205c'), Q_HALO[1], Q_DISK[2]];
      } else if (legMode === 1) {
        // Cryo-Stasis Camp: Futuristic — frosted brushed titanium housing, luminous ice-cyan stasis mist, glowing HUD gauges
        const crMap = {
          'Ice Cyan': { cryo: ['#0b4868', '#1484b0', '#2cd0f4', '#84f0ff', '#e4fdff'], alert: '#ff8a34' },
          'Glacier Mint': { cryo: ['#0a4c44', '#128c7a', '#28d8b8', '#84f8dc', '#e4fff6'], alert: '#ff4c9c' },
          'Arctic Cobalt': { cryo: ['#103278', '#1e5ec0', '#449cff', '#98d0ff', '#e8f6ff'], alert: '#ffb838' },
        };
        const C = crMap[legSubA];
        CRYO = pal(C.cryo); ALERT_C = hx(C.alert);
        SKY = pal(['#050c18', '#081426', '#0d1e36', '#142a48', '#1c385c', '#264872', '#345c8a']);
        SAND = pal(['#091422', '#122438', '#1e3852', '#2e5070', '#466e92']);
        DUNE = pal(['#0c182a', '#162a42', '#24405e']);
        RIMC = CRYO[3]; INK = hx('#050a14');
        LMP = [CRYO[0], CRYO[1], CRYO[2], CRYO[3], CRYO[4]];
        FIRE = [CRYO[0], CRYO[1], CRYO[2], CRYO[4]];
        CL = [TITAN[0], TITAN[1], TITAN[3], TITAN[4], CRYO[2]];
        CAM = [TITAN[0], TITAN[2], TITAN[3], TITAN[5], CRYO[3]];
      } else if (legMode === 2) {
        // Aurora Frost: frozen starlit desert with animated polar aurora curtains!
        SKY = pal(['#050a1c', '#081028', '#0c1836', '#122246', '#182e58', '#203c6c', '#2c4c80']);
        SAND = pal(['#1a2640', '#283858', '#3a4e72', '#526a90', '#748eb4']);
        DUNE = pal(['#141e36', '#203050', '#32466a']);
        RIMC = hx('#a8d8f8'); INK = hx('#081022');
        const auMap = { 'Emerald & Violet': ['#24d898', '#8858e8'], 'Cyan & Rose': ['#34d4f0', '#e868a8'], 'Gold & Indigo': ['#f4c458', '#5c68e4'] };
        AUR_A = hx(auMap[legSubA][0]); AUR_B = hx(auMap[legSubA][1]);
        const hrMap = { 'Warm Amber': ['#7a3a1e', '#c06a2a', '#f0a040', '#ffd27a', '#fff2c8'], 'Ruby Coal': ['#681822', '#a82a34', '#e0484a', '#ff8878', '#ffd8cc'], 'Blue Flame': ['#143868', '#2264a8', '#3c9ee0', '#7ed4ff', '#dcf8ff'] };
        LMP = pal(hrMap[legSubC]); FIRE = [LMP[0], LMP[1], LMP[2], LMP[3]];
        CL = pal(['#20304e', '#364c70', '#546e94', '#a87c52', '#e8ba78']);
        CAM = pal(['#222c46', '#384666', '#546488', '#788ab0', '#d8e8fa']);
      }

      // Camp layout & tent definitions
      let tents, fireX = fireXBase, fireY = fireYBase, camX = camXBase, camY = n - 2;
      if (campName === 'Pavilion') {
        tents = [{ cx: 24, gy: hor + 8, w: 24, wall: 5, peak: 8, dome: true }];
        fireX = 33; fireY = n - 5; camX = 10.5; camY = n - 3;
      } else if (campName === 'Dune Hollow') {
        tents = [
          { cx: 22, gy: hor + 9, w: 15, wall: 4, peak: 6.5 },
          { cx: 38, gy: hor + 6, w: 12, wall: 3, peak: 5 },
        ];
        fireX = 31; fireY = n - 4; camX = 7.5; camY = hor + 5;
      } else {
        tents = [
          { cx: t0x, gy: t0gy, w: 17, wall: 4, peak: 7 },
          { cx: t1x, gy: hor + 4, w: 11, wall: 3, peak: 4.5 },
        ];
        if (campName === 'Three Tents') tents.unshift({ cx: t2x, gy: hor + 2, w: 8, wall: 2, peak: 3.5 });
      }
      tents.sort((a, b) => a.gy - b.gy);

      // ---- Static background layer: sky, Milky Way / Clouds / Orrery base, moon/comet, dunes, sand, AND baked static tents!
      const bg = mkLayer(n);
      grad(bg, 0, hor + 1, SKY);
      const mwD = (x, y) => (y - mwC) * Math.cos(mwA) - (x - n / 2) * Math.sin(mwA) + Math.sin(x * 0.15 + seed) * 1.5;
      if (legMode < 0 && skyFeat === 'Milky Way') {
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
          const e = Math.abs(mwD(x, y)), i = y * n + x, lane = Math.abs(mwD(x, y) - 0.8 - Math.sin(x * 0.3 + seed) * 0.8) < 0.9;
          const v = Math.max(0, 1 - e / 7.5) * (0.8 + 0.2 * Math.sin(x * 0.4 + y * 0.2 + seed));
          if (v <= 0) continue;
          const st = v * 3 - (lane ? 1.3 : 0) + X.dith4(x, y) * 0.9 - 0.45;
          if (st >= 2.2) bg.d[i] = MW[2]; else if (st >= 1.3) bg.d[i] = MW[1]; else if (st >= 0.5) bg.d[i] = MW[0];
        }
      }

      // Sky hero features
      const hasMoon = (legMode < 0 && (skyFeat === 'Crescent' || skyName === 'Blood Moon'));
      if (hasMoon) {
        if (skyName === 'Blood Moon' && legMode < 0) {
          glow(bg, mx, my, 10, hx('#c8443c'), 4, 0.45, true);
          oval(bg, mx, my, 3.6, 3.6, (x, y, nx, ny) => (nx * nx + ny * ny < 0.4 ? hx('#f48458') : hx('#c43832')));
        } else {
          glow(bg, mx, my, 8, hx('#2c3466'), 3, 0.45);
          oval(bg, mx, my, 3.0, 3.0, (x, y, nx, ny) => (Math.hypot(nx - 0.55, ny + 0.2) > 0.84 ? hx('#f2eccc') : 0));
        }
      }
      if (legMode < 0 && skyFeat === 'Comet') {
        const cx0 = 14, cy0 = 9;
        for (let q = 0; q < 22; q++) {
          const r = 0.6 + q * 0.08;
          oval(bg, cx0 + q * 0.9, cy0 - q * 0.28, r, r, (x, y) => addL(bg.d[y * n + x], hx('#a8ccff'), (1 - q / 24) * 0.45));
        }
        oval(bg, cx0, cy0, 1.8, 1.8, hx('#fff8e0'));
      }
      // Quasar Horizon: deep nebula / star cluster / comet swarm + precomputed gravity-bent quasar accretion halo!
      const qcx = n * 0.5, qcy = 13.0, qER = 4.5;
      const qDI = [], qDA = [], qDR = [], qDF = [];
      if (legMode === 0) {
        if (legSubC === 'Deep Nebula') {
          for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
            const dist = Math.abs((y - qcy) * 0.72 + (x - qcx) * 0.34 + Math.sin(x * 0.16 + seed) * 2.5);
            if (dist < 8 && X.dith4(x, y) < (1 - dist / 8) * 0.52) bg.d[y * n + x] = addL(bg.d[y * n + x], Q_HALO[0], 0.24);
          }
        } else if (legSubC === 'Comet Swarm') {
          for (const [cx0, cy0, dx, dy] of [[8, 6, 0.9, -0.3], [40, 8, -0.9, -0.25], [12, 20, 0.8, -0.35]]) {
            for (let q = 0; q < 10; q++) {
              const px = Math.round(cx0 + q * dx), py = Math.round(cy0 + q * dy);
              if (px >= 0 && px < n && py >= 0 && py < hor - 2) bg.d[py * n + px] = addL(bg.d[py * n + px], q < 2 ? Q_DISK[3] : Q_HALO[2], (1 - q / 11) * 0.75);
            }
          }
        }
        // Broad radiant cosmic corona around the singularity
        glow(bg, qcx, qcy, 19, Q_HALO[0], 5, 0.42, true, 0.72);
        glow(bg, qcx, qcy, 11, Q_HALO[1], 4, 0.38, true, 0.82);
        // Precompute tilted accretion disk & gravity-bent upper/lower photon lensing arches!
        const cosT = Math.cos(-0.2), sinT = Math.sin(-0.2);
        for (let y = 1; y < hor - 1; y++) {
          for (let x = 2; x < n - 2; x++) {
            const dx = x + 0.5 - qcx, dy = y + 0.5 - qcy;
            const rSphere = Math.hypot(dx, dy);
            const rx = dx * cosT - dy * sinT, ry = dx * sinT + dy * cosT;
            const dDisk = Math.hypot(rx / 16.5, ry / 3.4);
            const inDisk = dDisk >= 0.32 && dDisk <= 1.02;
            const inLens = rSphere >= qER * 0.98 && rSphere <= qER * 1.62;
            // Front half of tilted disk slashes cleanly IN FRONT of the black hole; back/lens bends OVER & UNDER!
            const isFrontDisk = inDisk && ry >= -0.8;
            if (isFrontDisk || (inLens && rSphere >= qER * 0.98) || (inDisk && rSphere >= qER * 0.98)) {
              const ang = Math.atan2(ry * 3.5, rx);
              qDI.push(y * n + x);
              qDA.push(ang);
              qDR.push(isFrontDisk ? dDisk : (rSphere / (qER * 1.62)));
              qDF.push(isFrontDisk ? 2 : inLens ? 1 : 0);
            }
          }
        }
      }
      const qDiskI = new Int32Array(qDI), qDiskA = new Float32Array(qDA), qDiskR = new Float32Array(qDR), qDiskF = new Uint8Array(qDF);

      // Cryo-Stasis Camp: cryo-bay background structural ribs & subtle frosted conduit lighting
      if (legMode === 1) {
        for (const cx0 of [11, 20, 30, 39]) {
          for (let y = 2; y < hor; y++) {
            bg.d[y * n + cx0] = TITAN[1];
            if (cx0 + 1 < n) bg.d[y * n + cx0 + 1] = mix(bg.d[y * n + cx0 + 1], TITAN[2], 0.45);
          }
          // Glowing vertical coolant capillary line below the top HUD zone
          if (cx0 === 11 || cx0 === 39) {
            for (let y = 12; y < hor - 2; y += 2) bg.d[y * n + cx0] = CRYO[1];
          }
        }
        glow(bg, n * 0.5, hor + 2, 22, CRYO[1], 5, 0.32, true, 0.45);
      }

      // Far dunes
      const farTop = (x, k) => Math.round(hor - 2 + k * 3 - 1.8 * Math.sin(x * (0.08 + k * 0.05) + fph * (k + 1)) - 0.8 * Math.sin(x * 0.23 + k));
      for (let k = 0; k < 2; k++) for (let x = 0; x < n; x++) {
        const top = farTop(x, k);
        for (let y = Math.max(0, top); y < n; y++) bg.d[y * n + x] = y === top ? mix(DUNE[k], RIMC, legMode === 0 ? 0.72 : legMode === 1 ? 0.65 : 0.4) : DUNE[k];
      }
      // Near sand / cryo-bay floor decking
      for (let y = hor + 3; y < n; y++) for (let x = 0; x < n; x++) {
        const p = (y - hor) / (n - hor);
        let k = p < 0.2 ? 3 : p < 0.5 ? 2 : p < 0.8 ? 1 : 0;
        if (Math.sin(x * 0.45 + y * 1.4 + Math.sin(x * 0.11) * 3) > 0.9) k = Math.min(4, k + 1);
        if (y > farTop(x, 1) + 2) {
          if (legMode === 1 && ((y - hor) % 5 === 0 || ((x + (y >> 1)) % 12 === 0 && (y - hor) > 3))) {
            bg.d[y * n + x] = mix(SAND[k], CRYO[2], 0.36);
          } else {
            bg.d[y * n + x] = SAND[k];
          }
        }
      }
      // Dune Hollow foreground left ridge
      if (campName === 'Dune Hollow') {
        for (let x = 0; x < 16; x++) {
          const ty = Math.round(hor + 1 + x * 0.75);
          for (let y = ty; y < n; y++) bg.d[y * n + x] = y === ty ? mix(SAND[3], RIMC, 0.35) : SAND[0];
        }
      }
      // Aurora Frost ice crystals on dunes
      if (legMode === 2 && legSubB === 'Ice Crystals') {
        for (const [ix, iy, ih] of [[5, hor + 8, 5], [44, hor + 5, 4], [11, n - 4, 4]]) {
          for (let q = 0; q < ih; q++) { put(bg, ix, iy - q, RIMC); if (q < ih - 1) put(bg, ix + 1, iy - q, SAND[4]); }
        }
      }

      // Pre-bake static tents + guy ropes + poles directly onto `bg` (huge speedup: zero per-frame poly/commit for tents!)
      const TL = mkLayer(n);
      const tentGlows = [];
      for (const tn of tents) {
        const { cx, gy, w, wall, peak } = tn, x0 = Math.round(cx - w / 2), x1 = Math.round(cx + w / 2), wy = gy - wall, py = wy - peak;
        const rdx = Math.round(w * 0.3), rdy = Math.round(w * 0.12), dw = Math.max(1, Math.round(w * 0.12));
        tentGlows.push({ cx, gy, w, lx: cx, ly: Math.round(wy - peak * 0.35) + 1, gl: bakeGlow(n, cx, gy + 1.5, w * 0.6, 4, 0.35), lgl: bakeGlow(n, cx, Math.round(wy - peak * 0.35) + 2, 2.5 + w * 0.12, 3, 1), flareT: -99 });
        if (!tn.dome) {
          X.poly(TL, [cx, py, cx + rdx, py - rdy, x1 + rdx, wy - rdy, x1, wy], (x, y) => (Math.abs(y + 0.5 - (py - rdy * (x + 0.5 - cx) / rdx)) < 0.8 ? mix(CL[1], RIMC, 0.5) : CL[0]));
          X.poly(TL, [x1, wy, x1 + rdx, wy - rdy, x1 + rdx, gy - rdy, x1, gy], () => CL[0]);
        }
        for (let y = Math.floor(py); y <= gy; y++) for (let x = x0; x <= x1; x++) {
          const u = (y + 0.5 - py) / peak;
          const halfW = tn.dome ? (w * 0.5) * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, u)) ** 2)) : (w * 0.5) * Math.min(1, u);
          if (y < wy && Math.abs(x + 0.5 - cx) > halfW) continue;
          const stripe = (Math.floor((x - x0) / 2) & 1);
          const lit = (Math.abs(x + 0.5 - cx) - dw) / 1.9 + Math.max(0, wy - peak * 0.35 - y) / 1.5;
          let c = lit < 0.65 ? (stripe ? CL[4] : CL[3]) : lit < 1.25 ? mix(stripe ? CL[2] : CL[1], stripe ? CL[4] : CL[3], 0.35) : stripe ? CL[2] : CL[1];
          if (legMode === 2 && y <= py + 2) c = RIMC; // frost on tent ridge!
          if (legMode === 1 && y === wy) c = CRYO[3]; // cryo-pod luminous trim strip!
          if (legMode === 1 && y <= py + 1) c = TITAN[5]; // brushed titanium cryo-pod crown!
          if (legMode === 0 && y <= py + 1) c = Q_DISK[2]; // quasar light rim on tent peak!
          if (y === gy) c = CL[0];
          putL(TL, x, y, c);
        }
        // Doorway + rug + flaps
        const doorTop = Math.round(wy - peak * 0.35);
        for (let y = doorTop; y <= gy; y++) for (let x = Math.round(cx - dw); x < Math.round(cx + dw); x++) {
          const k = (y - doorTop) / Math.max(1, gy - doorTop);
          const rugC = legMode === 1 ? ((x & 1) ? TITAN[4] : CRYO[2]) : legMode === 0 ? ((x & 1) ? Q_HALO[1] : Q_DISK[1]) : ((x & 1) ? hx('#9a3a2a') : hx('#c89040'));
          putL(TL, x, y, y >= gy - 1 ? rugC : k < 0.4 ? LMP[3] : k < 0.75 ? LMP[2] : LMP[1]);
        }
        for (const sd of [-1, 1]) {
          X.poly(TL, [cx + sd * dw, doorTop, cx + sd * (dw + 2.4), gy - 1, cx + sd * dw, gy - 0.5], () => CL[4]);
        }
        markBox(TL, Math.max(0, x0 - 2), Math.max(0, Math.floor(py - 2)), Math.min(n - 1, x1 + rdx + 2), Math.min(n - 1, gy + 1));
        commitL(bg, TL, INK);
        put(bg, Math.round(cx - 0.5), Math.round(py) - 2, legMode === 0 ? Q_DISK[2] : legMode === 1 ? TITAN[5] : hx('#6a5040'));
        put(bg, Math.round(cx - 0.5), Math.round(py) - 3, legMode === 0 ? Q_DISK[3] : legMode === 1 ? CRYO[4] : mix(hx('#6a5040'), RIMC, 0.4));
        const ropeC = mix(CL[1], RIMC, 0.35);
        line(bg, x0 - 1, Math.round(wy), x0 - Math.round(w * 0.2), gy, (x, y) => put(bg, x, y, ropeC));
        if (!tn.dome) line(bg, x1 + rdx, Math.round(wy - rdy), x1 + rdx + Math.round(w * 0.15), gy - rdy + 1, (x, y) => put(bg, x, y, ropeC));
      }
      // Three Tents: festoon string of tiny warm bulbs between front two tents!
      if (campName === 'Three Tents' && tents.length >= 2) {
        const a = tents[1], b = tents[2];
        for (let q = 1; q < 8; q++) {
          const u = q / 8, fx = Math.round(a.cx + (b.cx - a.cx) * u), fy = Math.round((a.gy - a.wall - a.peak) + ((b.gy - b.wall - b.peak) - (a.gy - a.wall - a.peak)) * u + Math.sin(u * Math.PI) * 2.5);
          put(bg, fx, fy, (q & 1) ? LMP[3] : LMP[2]);
        }
      }
      // Pavilion: woven carpet / cryo-grate deck / cosmic runner laid out in front of the doorway
      if (campName === 'Pavilion') {
        const cA = legMode === 1 ? TITAN[2] : legMode === 0 ? Q_HALO[0] : hx('#8e2e2a');
        const cB = legMode === 1 ? CRYO[1] : legMode === 0 ? Q_DISK[1] : hx('#d8a048');
        for (let y = hor + 9; y <= hor + 12; y++) for (let x = 19; x <= 29; x++) {
          put(bg, x, y, ((x + y) & 1) ? cA : cB);
        }
      }
      // Extra shown-only Camp Gear diversity props (baked into bg, zero frame cost!)
      if (legMode < 0 && gearK === 'Telescope') {
        const tx = 6, ty = hor + 10;
        line(bg, tx, ty - 4, tx - 2, ty + 1, hx('#7a6856'));
        line(bg, tx, ty - 4, tx + 2, ty + 1, hx('#7a6856'));
        line(bg, tx - 2, ty - 3, tx + 3, ty - 7, hx('#e0b048'));
        put(bg, tx + 3, ty - 7, hx('#fff4b8'));
      } else if (legMode < 0 && gearK === 'Banner Poles') {
        for (const [bx, bc] of [[5, hx('#c83834')], [45, hx('#e4a83c')]]) {
          const by = hor + 8;
          for (let y = by - 9; y <= by; y++) put(bg, bx, y, hx('#8a6846'));
          for (let q = 1; q <= 4; q++) { put(bg, bx + (bx < 25 ? q : -q), by - 9, bc); if (q < 4) put(bg, bx + (bx < 25 ? q : -q), by - 8, bc); }
          put(bg, bx, by - 10, hx('#ffe688'));
        }
      } else if (legMode < 0 && gearK === 'Coffee Kettle') {
        const kx = clamp(Math.round(fireX - 9), 4, n - 8), ky = fireY - 1;
        put(bg, kx, ky, hx('#e0a838')); put(bg, kx + 1, ky, hx('#f8d668')); put(bg, kx, ky - 1, hx('#c88a28'));
        put(bg, kx + 2, ky - 1, hx('#f8d668')); // spout
        for (let y = ky - 1; y <= ky + 1; y++) for (let x = kx - 4; x <= kx - 2; x++) if (x >= 0) bg.d[y * n + x] = (y === ky - 1) ? hx('#b8743c') : hx('#7c4824'); // chest
      } else if (legMode < 0 && gearK === 'Desert Oud') {
        const ox = clamp(Math.round(fireX - 9), 5, n - 8), oy = fireY;
        // Plush red & gold cushions + leaning wooden oud & brass floor lantern
        put(bg, ox - 1, oy, hx('#b83232')); put(bg, ox, oy, hx('#e05a44')); put(bg, ox + 1, oy, hx('#d8a43c'));
        put(bg, ox + 2, oy - 1, hx('#a86832')); put(bg, ox + 2, oy - 2, hx('#d0904c'));
        put(bg, ox + 3, oy - 3, hx('#7c4c26')); put(bg, ox + 4, oy - 4, hx('#a86832'));
        put(bg, ox - 3, oy - 1, LMP[4]); glow(bg, ox - 3, oy - 1, 4, LMP[2], 2, 0.35);
      }

      // Precompute Cryo-Stasis frosted brushed-titanium viewport housing mask (fast <0.03ms per frame!)
      const cfI = [], cfC = [];
      if (legMode === 1) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let hit = 0, col = 0;
          const dx = Math.min(x, n - 1 - x), dy = Math.min(y, n - 1 - y);
          if (legSubB === 'Hex Viewport') {
            const corner = dx + dy;
            if (dx < 2 || dy < 2 || corner < 8) {
              hit = 1;
              const bevel = (dx === 1 && dy >= 7) || (dy === 1 && dx >= 7) || corner === 7;
              const brush = ((x + y) % 3 === 0) ? 1 : 0;
              col = bevel ? (y < n / 2 ? TITAN[5] : CRYO[2]) : (dx === 0 || dy === 0) ? TITAN[1] : TITAN[2 + brush];
              if (corner === 4 && dx === 2) col = TITAN[6]; // armor bolt highlight
            }
          } else if (legSubB === 'Ribbed Bulkhead') {
            if (dy < 3 || dx < 2) {
              hit = 1;
              const bevel = (dy === 2 || dx === 1);
              col = bevel ? (dy === 2 ? CRYO[2] : TITAN[5]) : (x % 5 === 0 ? TITAN[4] : TITAN[2]);
            }
          } else {
            // Glass Dome: curved upper armored cryo-observation arch
            const distTop = Math.hypot((x + 0.5 - n * 0.5) / (n * 0.56), (y + 0.5 - n * 0.58) / (n * 0.62));
            if (y < hor && distTop > 1.0) {
              hit = 1;
              col = distTop < 1.07 ? TITAN[6] : distTop < 1.13 ? CRYO[2] : TITAN[2 + ((x + y) & 1)];
            } else if (dx < 1 || y === n - 1) {
              hit = 1; col = dx === 0 ? TITAN[3] : TITAN[2];
            }
          }
          if (hit) { cfI.push(y * n + x); cfC.push(col); }
        }
      }
      const cryoFrameI = new Int32Array(cfI), cryoFrameC = new Uint32Array(cfC);

      // Precompute fire glow & starfields
      const fireGl = bakeGlow(n, fireX + 0.5, fireY, 12, 5, 0.4);
      const stars = starfield(seed, legMode === 0 && legSubC === 'Star Cluster' ? 92 : legMode === 1 ? 18 : 62, n, hor - 2, (x, y) => (!hasMoon || Math.hypot(x - mx, y - my) > 5) && (legMode !== 0 || Math.hypot(x - qcx, y - qcy) > qER + 2) && y < farTop(x, 0) - 1);
      const mwStars = (legMode < 0 && skyFeat === 'Milky Way') ? (() => {
        const out = [];
        for (let k = 0; k < 180 && out.length < 40; k++) {
          const x = (K.hash(k, 21, seed) * n) | 0, y = (K.hash(k, 22, seed) * hor) | 0;
          if (Math.abs(mwD(x, y)) < 5 && y < farTop(x, 0) - 1) out.push({ x, y, b: K.hash(k, 23, seed) * 0.8, ph: K.hash(k, 24, seed) * TAU });
        }
        return out;
      })() : [];
      const SC = legMode === 0 ? [Q_HALO[1], Q_DISK[2], Q_DISK[3]] : legMode === 1 ? [TITAN[3], CRYO[2], CRYO[4]] : [mix(SKY[4], WHITE, 0.2), mix(SKY[5], WHITE, 0.45), hx('#e4e8ff')];

      // Floating sky lanterns for Lantern Sky chase trait
      const skyLanterns = (legMode < 0 && skyFeat === 'Lantern Sky') ? Array.from({ length: 7 }, (_, k) => ({
        x0: 8 + K.hash(k, 51, seed) * (n - 16), y0: hor - 2, sp: 1.6 + K.hash(k, 52, seed) * 1.4, off: K.hash(k, 53, seed) * 12,
      })) : [];
      // Snowflakes for Aurora Frost Snowfall
      const snows = (legMode === 2 && legSubB === 'Snowfall') ? Array.from({ length: 28 }, (_, k) => ({
        x0: K.hash(k, 61, seed) * n, y0: K.hash(k, 62, seed) * n, sp: 3 + K.hash(k, 63, seed) * 3, ph: K.hash(k, 64, seed) * TAU,
      })) : [];

      // Interaction state (zero R calls!)
      const shots = [];
      let shotSeq = 0, nextAuto = 3, stokeT = -99, scanT = -99;
      const trail = []; // drag stardust trail { t0, x, y }
      const spawnShot = (t, x, y) => {
        const sId = ++shotSeq;
        const dir = K.hash(sId, 31, seed) < 0.5 ? -1 : 1;
        shots.push({
          t0: t,
          x: x == null ? 8 + K.hash(sId, 32, seed) * (n - 16) : x,
          y: y == null ? 3 + K.hash(sId, 33, seed) * (hor * 0.45) : y,
          vx: dir * (16 + K.hash(sId, 34, seed) * 6),
          vy: 5 + K.hash(sId, 35, seed) * 4,
        });
        if (shots.length > 10) shots.shift();
      };

      const FL = mkLayer(n);
      const sitters = [
        { x: fireX - 4, dir: 1, col: pal(['#10142a', '#1c2240', '#283058']), wrap: pal(['#2a1418', '#4a2026', '#6a2c30']), ph: sPh0 },
        { x: fireX + 4, dir: -1, col: pal(['#1e1418', '#30222a', '#443038']), wrap: pal(['#1c1c2c', '#2e2e44', '#44445a']), ph: sPh1 },
      ];
      // Pre-bake camel & sitters? Wait: camel & sitters only have tiny bbox (18x14 + 2x 7x7), with commitL they take <0.05ms!
      const shotTailC = legMode === 1 ? CRYO[3] : legMode === 0 ? Q_DISK[2] : hx('#c8d4ff');

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          scanT = t;
          if (ty < hor) {
            spawnShot(t, tx, ty);
          } else {
            stokeT = t;
            for (const tg of tentGlows) if (Math.hypot(tx - tg.cx, ty - (tg.gy - 4)) < 14) tg.flareT = t;
          }
        }
        const dragOn = g.input.down && g.input.inside;
        if (dragOn) {
          const dx = (flip ? 1 - g.input.x : g.input.x) * n, dy = g.input.y * n;
          trail.push({ t0: t, x: dx, y: dy });
          if (trail.length > 26) trail.shift();
          if (dy >= hor - 4) stokeT = Math.max(stokeT, t - 0.6);
        }
        if (t >= nextAuto) { spawnShot(t); nextAuto = t + 7 + K.hash(Math.floor(t), 5, seed) * 6; }

        d.set(bg.d);

        // Aurora Frost: animated curtains rippling across the night sky!
        if (legMode === 2) {
          for (let x = 0; x < n; x++) {
            const topY = Math.round(3 + fsin(x * 0.14 + t * 0.9) * 2.5 + fsin(x * 0.27 - t * 0.5) * 1.5);
            const h = Math.round(10 + fsin(x * 0.19 + t * 1.1) * 4);
            const blend = 0.5 + 0.5 * fsin(x * 0.11 + t * 0.6);
            const aCol = mix(AUR_A, AUR_B, blend);
            for (let q = 0; q < h; q++) {
              const y = topY + q;
              if (y >= 0 && y < hor - 2) d[y * n + x] = addL(d[y * n + x], aCol, (1 - q / h) * 0.58);
            }
          }
        }

        // Quasar Horizon: animated radiant violet & gold gravity-bent accretion halo + pitch-dark event horizon!
        if (legMode === 0) {
          const qFlare = clamp(1 - (t - scanT) / 1.4, 0, 1);
          // Relativistic Polar Jets shooting vertically from quasar poles
          if (legSubB === 'Polar Jets') {
            for (let y = 0; y < hor - 1; y++) {
              const distY = Math.abs(y - qcy);
              if (distY < qER * 0.8) continue;
              const jetA = Math.max(0, 1 - distY / 16) * (0.68 + 0.25 * fsin(t * 5.2 - distY * 0.6) + qFlare * 0.3);
              const px = Math.round(qcx);
              d[y * n + px] = addL(d[y * n + px], Q_DISK[3], jetA);
              d[y * n + px - 1] = addL(d[y * n + px - 1], Q_HALO[2], jetA * 0.6);
              d[y * n + px + 1] = addL(d[y * n + px + 1], Q_HALO[2], jetA * 0.6);
            }
          }
          // Double Halo outer gravitational Einstein ring
          if (legSubB === 'Double Halo') {
            const pulse = 0.72 + 0.22 * fsin(t * 2.6) + qFlare * 0.3;
            for (let q = 0; q < 44; q++) {
              const ang = (q / 44) * TAU;
              const hx0 = Math.round(qcx + Math.cos(ang) * 10.6), hy0 = Math.round(qcy + Math.sin(ang) * 9.2);
              if (hx0 >= 0 && hx0 < n && hy0 >= 0 && hy0 < hor - 2) d[hy0 * n + hx0] = addL(d[hy0 * n + hx0], (q & 1) ? Q_HALO[2] : Q_DISK[2], pulse * 0.58);
            }
          }
          // Event horizon dark singularity sphere
          oval(g, qcx, qcy, qER, qER, INK);
          // Swirling Doppler-brightened accretion disk & bent photon lensing ring (precomputed table!)
          const qLen = qDiskI.length;
          for (let q = 0; q < qLen; q++) {
            const idx = qDiskI[q], ang = qDiskA[q], rad = qDiskR[q], kind = qDiskF[q];
            const swirl = fsin(ang * 3 - t * 3.8 + rad * 5.2) * 0.5 + 0.5;
            const doppler = 0.55 + 0.45 * fsin(ang + 1.1); // brighter on approaching side
            if (kind === 1) {
              // Gravity-bent upper/lower photon arch
              const ringK = clamp(1.25 - Math.abs(rad - 0.72) * 3.2, 0, 1);
              const col = ringK > 0.65 ? Q_DISK[3] : ringK > 0.35 ? Q_DISK[2] : Q_HALO[2];
              d[idx] = addL(d[idx], col, (0.42 + swirl * 0.45 + qFlare * 0.35) * (0.45 + ringK * 0.55));
            } else {
              // Sweeping relativistic accretion disk (kind===2 slashes right in front of the black hole!)
              const heat = swirl * 0.55 + doppler * 0.45 + qFlare * 0.25;
              const col = heat > 0.84 ? Q_DISK[3] : heat > 0.62 ? Q_DISK[2] : heat > 0.4 ? Q_DISK[1] : Q_HALO[1];
              d[idx] = kind === 2 ? mix(d[idx], col, clamp(0.65 + (1 - rad) * 0.35, 0, 1)) : addL(d[idx], col, clamp((1 - rad * 0.6) * 0.75, 0, 0.9));
            }
          }
          // Crisp razor photon ring around event horizon edge
          for (let q = 0; q < 32; q++) {
            const a = (q / 32) * TAU + t * 0.8;
            const px = Math.round(qcx + Math.cos(a) * (qER + 0.4)), py = Math.round(qcy + Math.sin(a) * (qER + 0.4));
            if (px >= 0 && px < n && py >= 0 && py < hor - 1) d[py * n + px] = addL(d[py * n + px], (q & 1) ? Q_DISK[3] : Q_DISK[2], 0.72);
          }
          // Binary Core companion star siphoning matter into the quasar
          if (legSubB === 'Binary Core') {
            const ba = t * 1.4, bx = qcx + Math.cos(ba) * 14.5, by = qcy + Math.sin(ba) * 5.2;
            if (by < hor - 2) {
              glow(g, bx, by, 4.5, Q_DISK[2], 3, 0.42, true);
              oval(g, bx, by, 1.5, 1.5, Q_DISK[3]);
            }
          }
        }

        drawStars(g, stars, t, SC);
        for (let k = 0; k < mwStars.length; k++) {
          const s = mwStars[k];
          d[s.y * n + s.x] = fsin(t * 1.1 + s.ph) > 0.3 + s.b ? SC[1] : SC[0];
        }

        // Floating sky lanterns
        if (skyLanterns.length) {
          for (let k = 0; k < skyLanterns.length; k++) {
            const sl = skyLanterns[k], age = (t * sl.sp + sl.off) % (hor + 4);
            const ly = Math.round(sl.y0 - age), lx = Math.round(sl.x0 + fsin(t * 1.2 + k) * 2);
            if (ly > 1 && ly < hor - 1) {
              put(g, lx, ly, LMP[3]); put(g, lx, ly - 1, LMP[2]);
              if (lx > 0) d[ly * n + lx - 1] = addL(d[ly * n + lx - 1], LMP[1], 0.4);
            }
          }
        }

        // Shooting stars
        for (let k = 0; k < shots.length; k++) {
          const s = shots[k], age = t - s.t0;
          if (age < 0 || age > 1.1) continue;
          const hx0 = s.x + s.vx * age, hy0 = s.y + s.vy * age, fade = age > 0.8 ? (1.1 - age) / 0.3 : 1, len = Math.min(10, age * 30);
          for (let q = len; q >= 0; q -= 0.7) {
            const x = Math.round(hx0 - (s.vx * 0.05) * q), y = Math.round(hy0 - (s.vy * 0.05) * q);
            if (x >= 0 && y >= 0 && x < n && y < hor) d[y * n + x] = addL(d[y * n + x], shotTailC, (1 - q / 10) * 0.8 * fade);
          }
          const xi = Math.round(hx0), yi = Math.round(hy0);
          if (xi >= 0 && yi >= 0 && xi < n && yi < hor) d[yi * n + xi] = mix(d[yi * n + xi], WHITE, fade);
        }

        // Drag stardust trail
        for (let k = 0; k < trail.length; k++) {
          const tr = trail[k], age = t - tr.t0;
          if (age < 0 || age > 1.4) continue;
          const fade = 1 - age / 1.4, tx = Math.round(tr.x), ty = Math.round(tr.y);
          if (tx >= 0 && tx < n && ty >= 0 && ty < n) {
            d[ty * n + tx] = addL(d[ty * n + tx], ty < hor ? shotTailC : FIRE[3], fade * 0.85);
            if (tx + 1 < n && fade > 0.5) d[ty * n + tx + 1] = addL(d[ty * n + tx + 1], LMP[3], fade * 0.4);
          }
        }

        const stokeK = clamp(1 - (t - stokeT) / 2.2, 0, 1);
        const fl = 1 + 0.07 * fsin(t * 7.1) + 0.05 * fsin(t * 12.7 + 1) + stokeK * 0.35;

        // Fast prebaked fire glow & tent lantern glows!
        applyGlow(d, fireGl, FIRE[1], 0.34 * fl);
        for (let k = 0; k < tentGlows.length; k++) {
          const tg = tentGlows[k], fK = clamp(1 - (t - tg.flareT) / 1.8, 0, 1);
          const swing = fsin(t * (0.9 + fK * 3) + tg.cx) * (0.4 + fK * 0.7);
          applyGlow(d, tg.gl, LMP[1], (0.38 + fK * 0.28) * fl);
          applyGlow(d, tg.lgl, LMP[2], 0.3 + fK * 0.3);
          const lxi = Math.round(tg.lx + swing - 0.5), lyi = Math.round(tg.ly);
          put(g, lxi, lyi - 1, hx('#3a2a20')); put(g, lxi, lyi, LMP[4]); put(g, lxi, lyi + 1, LMP[3]);
          if (tg.w > 10) { put(g, lxi - 1, lyi, LMP[3]); put(g, lxi - 1, lyi + 1, LMP[2]); }
        }

        // Resting camel (bbox commit!)
        const camDir = campName === 'Pavilion' ? -1 : campName === 'Dune Hollow' ? 1 : 1;
        camel(FL, camX, camY, camDir, campName === 'Dune Hollow' ? 0.88 : 1.0, t * 0.3, 'rest', CAM, null);
        rimLayer(FL, 0, -1, RIMC, 0.5);
        rimLayer(FL, campName === 'Pavilion' || campName === 'Dune Hollow' ? 1 : -1, 0, FIRE[1], 0.48);
        commitL(g, FL, INK);

        // Sitters by the fire (bbox commit!)
        for (let k = 0; k < sitters.length; k++) {
          const s = sitters[k], sx = s.x, sy = fireY + 0.5, sw = fsin(t * 0.6 + s.ph) * 0.35;
          oval(FL, sx, sy - 1.0, 2.3, 1.1, s.col[1]);
          cap(FL, sx, sy - 1.8, sx + sw, sy - 3.6, 1.2, s.col[2]);
          oval(FL, sx + sw + s.dir * 0.3, sy - 5.3, 1.3, 1.3, (x, y, nx, ny) => (nx * s.dir > -0.1 && ny > -0.2 ? hx('#6a4030') : s.wrap[1]));
          cap(FL, sx + sw + s.dir * 0.4, sy - 3.4, sx + s.dir * 1.8, sy - 2.4, 0.6, s.col[2]);
          rimLayer(FL, 0, -1, RIMC, 0.25); rimLayer(FL, s.dir, 0, FIRE[2], 0.5 + stokeK * 0.25);
          commitL(g, FL, INK);
        }

        // Campfire + stoked embers
        const fx0 = Math.round(fireX);
        put(g, fx0 - 1, fireY, hx('#3a2418')); put(g, fx0 + 2, fireY, hx('#3a2418'));
        put(g, fx0, fireY, FIRE[0]); put(g, fx0 + 1, fireY, FIRE[0]);
        const fh = 2 + (fsin(t * 9.3) > 0.2 ? 1 : 0) + (stokeK > 0.25 ? 2 : 0);
        for (let q = 0; q < fh; q++) {
          const fx = fx0 + (q >= fh - 1 ? (fsin(t * 6.1) > 0 ? 1 : 0) : 0);
          put(g, fx, fireY - 1 - q, FIRE[q === 0 ? 3 : q === 1 ? 2 : q === 2 ? 1 : 0]);
          if (q === 0) put(g, fx + 1, fireY - 1, FIRE[2]);
        }
        const sparkCnt = stokeK > 0.1 ? 8 : 3;
        for (let k = 0; k < sparkCnt; k++) {
          const a = (t * (0.75 + stokeK * 0.6) + k * (1 / sparkCnt)) % 1;
          if (a < 0.78) {
            const sx = Math.round(fireX + fsin(a * 9 + k * 2) * (1.6 + stokeK * 2.5));
            const sy = Math.round(fireY - 4 - a * (9 + stokeK * 8));
            if (sx >= 0 && sx < n && sy >= 0 && sy < n) d[sy * n + sx] = mix(FIRE[3], SKY[3], a);
          }
        }

        // Aurora Frost falling snow
        if (snows.length) {
          const sCol = hx('#e4f4ff');
          for (let k = 0; k < snows.length; k++) {
            const sn = snows[k];
            const sx = Math.round((sn.x0 + fsin(t * 1.1 + sn.ph) * 2 + n) % n);
            const sy = Math.round((sn.y0 + t * sn.sp) % n);
            d[sy * n + sx] = mix(d[sy * n + sx], sCol, 0.75);
          }
        }

        // Cryo-Stasis Camp: billowing luminous ice-cyan stasis mist, brushed-titanium housing & animated HUD telemetry gauges!
        if (legMode === 1) {
          // Low-lying luminous stasis mist drifting across the cryo-chamber floor
          for (let y = hor + 5; y < n - 2; y++) {
            const row = y * n, fadeY = Math.sin(((y - hor - 4) / (n - hor - 5)) * Math.PI);
            for (let x = 2; x < n - 2; x++) {
              const mVal = fsin(x * 0.24 - t * 1.6 + y * 0.35) + fsin(x * 0.13 + t * 1.1 - y * 0.2);
              if (mVal > 0.72) d[row + x] = addL(d[row + x], CRYO[3], (mVal - 0.72) * 0.42 * fadeY * (1 + stokeK * 0.5));
            }
          }
          // Tap-triggered holographic diagnostic scanline sweep across the chamber!
          const scanAge = t - scanT;
          if (scanAge >= 0 && scanAge < 1.1) {
            const sy = Math.round((scanAge / 1.1) * (n - 4) + 2);
            if (sy >= 2 && sy < n - 2) {
              const row = sy * n;
              for (let x = 2; x < n - 2; x++) d[row + x] = addL(d[row + x], CRYO[4], 0.55);
            }
          }
          // Stamp precomputed frosted brushed-titanium viewport housing
          for (let q = 0; q < cryoFrameI.length; q++) d[cryoFrameI[q]] = cryoFrameC[q];

          // Animated glowing HUD telemetry gauges (top-left & top-right)
          const pulseLed = fsin(t * 5.2) > 0.1 ? ALERT_C : CRYO[2];
          if (legSubC === 'Thermal Bars' || legSubC === 'Full Readout') {
            // Animated 4-bar cryo-temperature gauge top-left
            for (let b = 0; b < 4; b++) {
              const bh = 2 + Math.round((0.5 + 0.5 * fsin(t * 2.8 + b * 1.4)) * 3 + stokeK * 1.5);
              const bx = 5 + b * 2;
              for (let q = 0; q < bh && q < 6; q++) put(g, bx, 9 - q, q >= 4 ? ALERT_C : q >= 2 ? CRYO[4] : CRYO[2]);
            }
            // Top-right target reticle / pressure status pip
            put(g, n - 7, 5, CRYO[3]); put(g, n - 9, 5, CRYO[2]); put(g, n - 5, 5, CRYO[2]);
            put(g, n - 7, 4, CRYO[2]); put(g, n - 7, 6, CRYO[2]); put(g, n - 7, 8, pulseLed);
          }
          if (legSubC === 'Wave Monitor' || legSubC === 'Full Readout') {
            // Live oscillating cryo-vitals sine waveform top-right (or top-left for Wave Monitor)
            const ox = legSubC === 'Wave Monitor' ? 5 : n - 15;
            for (let q = 0; q < 9; q++) {
              const wy = Math.round(7 + fsin(t * 6.0 - q * 0.7) * (1.8 + stokeK));
              put(g, ox + q, clamp(wy, 4, 10), q === 8 ? CRYO[4] : CRYO[3]);
            }
            put(g, legSubC === 'Wave Monitor' ? n - 6 : 15, 5, pulseLed);
          }
          // Crisp holographic corner HUD bracket ticks inside viewport
          put(g, 4, 4, CRYO[3]); put(g, 5, 4, CRYO[2]); put(g, 4, 5, CRYO[2]);
          put(g, n - 5, 4, CRYO[3]); put(g, n - 6, 4, CRYO[2]); put(g, n - 5, 5, CRYO[2]);
        }
        // Rare Find bespoke additions (standard Desert Camp only, zero allocs)
        if (rf && rf.tier === 1) {
          // Rare · Zodiac Stars: golden-white desert constellation lines & pulsing bright vertex stars across the night sky!
          const pts = [[10, 12], [15, 9], [21, 11], [27, 7], [33, 10], [31, 15], [24, 16]];
          const lCol = hx('#8ab4f8'), sHi = hx('#fff6b8'), sMid = hx('#ffd058');
          for (let k = 0; k < pts.length - 1; k++) {
            const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
            const steps = 6;
            for (let q = 1; q < steps; q++) {
              const rx = Math.round(x0 + (x1 - x0) * (q / steps)), ry = Math.round(y0 + (y1 - y0) * (q / steps));
              if (ry < hor - 2) d[ry * n + rx] = addL(d[ry * n + rx], lCol, 0.38);
            }
          }
          for (let k = 0; k < pts.length; k++) {
            const [sx, sy] = pts[k];
            const tw = fsin(t * 3.8 + k * 1.4) > 0.15;
            put(g, sx, sy, tw ? WHITE : sHi);
            if (tw) { put(g, sx - 1, sy, sMid); put(g, sx + 1, sy, sMid); put(g, sx, sy - 1, sMid); put(g, sx, sy + 1, sMid); }
          }
        } else if (rf && rf.tier === 2) {
          // Secret · Desert Owl: silent golden-brown eagle-owl gliding across the starlit sky with glowing amber eyes!
          const ox = Math.round(((t * 3.2 + 12) % (n + 8)) - 4);
          const oy = Math.round(11 + fsin(t * 1.6) * 2.2);
          const flap = fsin(t * 6.5) > 0 ? -1 : 1;
          const oB = hx('#b88a56'), oL = hx('#e8cfa0'), oD = hx('#5e3e24');
          if (ox > 2 && ox < n - 3) {
            put(g, ox - 1, oy, oB); put(g, ox, oy, oL); put(g, ox + 1, oy, oB);
            put(g, ox, oy - 1, oB); put(g, ox + 1, oy - 1, hx('#ffd040')); // glowing amber owl eye!
            // Sweeping owl wings
            put(g, ox - 2, oy + flap, oB); put(g, ox - 3, oy + flap * 2, oD);
            put(g, ox + 2, oy + flap, oB); put(g, ox + 3, oy + flap * 2, oD);
          }
        }

        if (flip) flipFrame(n, d);
      };
    },
  });
})();

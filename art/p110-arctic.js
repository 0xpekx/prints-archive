// Daily issue: from collections-replacements/lab/public/js/p110-arctic.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Arctic: the far north seen up close, as chunky pixel art. A mother polar bear and her cub crossing the sea
// ice under a low pink-gold sun, a white arctic fox listening to the snow and diving into it nose first, and someone ice
// fishing beside a little hut on a frozen lake. Each scene has one low sun and everything in it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Arctic' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const pal = a => a.map(hx);
  // a seeded choice; the opening variation keeps its home look (R is drawn either way, so later draws line up)
  const choose = (R, g, home, opts) => { const v = R.pick(opts); return g.home ? home : v; };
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
  // fast bounding-box mask drawing + lighting + commit for Polar Bear (< 0.3ms/frame)
  function pbOval(M, n, Q, cx, cy, rx, ry, ang, id, bb) {
    const py = cy + (Q.oy || 0), qc = Math.cos(Q.a), qs = Math.sin(Q.a);
    const X0 = Q.x + Q.f * Q.s * (cx * qc - py * qs), Y0 = Q.y + Q.s * (cx * qs + py * qc);
    const a = Q.f > 0 ? Q.a + ang : -(Q.a + ang), c = Math.cos(a), s = Math.sin(a);
    rx *= Q.s; ry *= Q.s;
    const irx = 1 / (rx || 1e-4), iry = 1 / (ry || 1e-4), r = Math.max(rx, ry) + 1;
    const y0 = Math.max(0, Math.floor(Y0 - r)), y1 = Math.min(n - 1, Math.ceil(Y0 + r));
    const x0 = Math.max(0, Math.floor(X0 - r)), x1 = Math.min(n - 1, Math.ceil(X0 + r));
    if (x0 < bb[0]) bb[0] = x0; if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1; if (y1 > bb[3]) bb[3] = y1;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - Y0, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - X0, u = (dx * c + dy * s) * irx, v = (-dx * s + dy * c) * iry;
        if (u * u + v * v <= 1) M[row + x] = id;
      }
    }
  }
  function pbLimb(M, n, Q, lx0, ly0, lx1, ly1, r, id, bb) {
    const oy = Q.oy || 0, qc = Math.cos(Q.a), qs = Math.sin(Q.a);
    const p0y = ly0 + oy, p1y = ly1 + oy;
    const ax = Q.x + Q.f * Q.s * (lx0 * qc - p0y * qs), ay = Q.y + Q.s * (lx0 * qs + p0y * qc);
    const bx = Q.x + Q.f * Q.s * (lx1 * qc - p1y * qs), by = Q.y + Q.s * (lx1 * qs + p1y * qc);
    const R_ = r * Q.s, R2 = R_ * R_, vx = bx - ax, vy = by - ay, il2 = 1 / (vx * vx + vy * vy || 1);
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - R_)), y1 = Math.min(n - 1, Math.ceil(Math.max(ay, by) + R_));
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - R_)), x1 = Math.min(n - 1, Math.ceil(Math.max(ax, bx) + R_));
    if (x0 < bb[0]) bb[0] = x0; if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1; if (y1 > bb[3]) bb[3] = y1;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5 - ay, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - ax;
        let u = (px * vx + py * vy) * il2;
        if (u < 0) u = 0; else if (u > 1) u = 1;
        const ex = px - u * vx, ey = py - u * vy;
        if (ex * ex + ey * ey <= R2) M[row + x] = id;
      }
    }
  }
  function pbPaint(L, M, mats, lx, ly, bb) {
    const n = L.n, ld = L.d, ln = Math.hypot(lx, ly) || 1;
    const ox1 = Math.round(lx / ln), oy1 = Math.round(ly / ln);
    const ox2 = Math.round(lx / ln * 2), oy2 = Math.round(ly / ln * 2);
    const ox3 = Math.round(lx / ln * 3), oy3 = Math.round(ly / ln * 3);
    const x0 = Math.max(0, bb[0]), y0 = Math.max(0, bb[1]), x1 = Math.min(n - 1, bb[2]), y1 = Math.min(n - 1, bb[3]);
    for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const m = M[row + x];
        if (!m) continue;
        let idx = 2;
        const tx1 = x + ox1, ty1 = y + oy1;
        if (tx1 >= 0 && ty1 >= 0 && tx1 < n && ty1 < n && M[ty1 * n + tx1] !== m) idx = 4;
        else {
          const tx2 = x + ox2, ty2 = y + oy2, tx3 = x + ox3, ty3 = y + oy3;
          if ((tx2 >= 0 && ty2 >= 0 && tx2 < n && ty2 < n && M[ty2 * n + tx2] !== m) ||
              (tx3 >= 0 && ty3 >= 0 && tx3 < n && ty3 < n && M[ty3 * n + tx3] !== m)) idx = 3;
          else {
            const ax1 = x - ox1, ay1 = y - oy1;
            if (ax1 >= 0 && ay1 >= 0 && ax1 < n && ay1 < n && M[ay1 * n + ax1] !== m) idx = 0;
            else {
              const ax2 = x - ox2, ay2 = y - oy2, ax3 = x - ox3, ay3 = y - oy3;
              if ((ax2 >= 0 && ay2 >= 0 && ax2 < n && ay2 < n && M[ay2 * n + ax2] !== m) ||
                  (ax3 >= 0 && ay3 >= 0 && ax3 < n && ay3 < n && M[ay3 * n + ax3] !== m)) idx = 1;
            }
          }
        }
        ld[row + x] = mats[m][idx];
      }
    }
  }
  function pbCommit(g, L, ink, bb) {
    const n = g.n, d = g.d, ld = L.d;
    const x0 = Math.max(0, bb[0] - 1), y0 = Math.max(0, bb[1] - 1), x1 = Math.min(n - 1, bb[2] + 1), y1 = Math.min(n - 1, bb[3] + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const v = ld[row + x];
        if (v) d[row + x] = v;
        else if ((x > 0 && ld[row + x - 1]) || (x + 1 < n && ld[row + x + 1]) || (y > 0 && ld[row - n + x]) || (y + 1 < n && ld[row + n + x])) d[row + x] = ink;
      }
    }
    for (let y = y0; y <= y1; y++) ld.fill(0, y * n + x0, y * n + x1 + 1);
  }
  function pbShadow(d, n, M, gy, len, shade, bb) {
    const x0 = Math.max(0, bb[0]), y0 = Math.max(0, bb[1]), x1 = Math.min(n - 1, bb[2]), y1 = Math.min(gy, bb[3]);
    for (let y = y0; y <= y1; y++) {
      const h = gy + 1 - y, yy = gy + 1 + Math.round(h * 0.22);
      if (yy >= n || yy < 0) continue;
      const dx = Math.round(h * len), row = y * n, srow = yy * n;
      for (let x = x0; x <= x1; x++) {
        if (!M[row + x]) continue;
        const xx = x + dx;
        if (xx >= 0 && xx < n) d[srow + xx] = shade;
      }
    }
  }
  // a vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp, bias = 0.7) {
    const { n, d } = L, k = ramp.length - 1;
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / (y1 - y0) * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      for (let x = 0; x < n; x++) d[y * n + x] = ramp[clamp(f > bias && (f - bias) / (1 - bias) > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  // light adds: brighten a colour by a share of the light's colour
  const addL = (c, l, a) => X.rgb(Math.min(255, (c & 255) + (l & 255) * a), Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * a), Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * a));
  // keyframes [[t, v], ...] -> value at t, eased between keys
  function keys(K_, t) {
    if (t <= K_[0][0]) return K_[0][1];
    for (let i = 1; i < K_.length; i++) if (t <= K_[i][0]) { const [t0, v0] = K_[i - 1], [t1, v1] = K_[i]; return lerp(v0, v1, ease((t - t0) / (t1 - t0 || 1))); }
    return K_[K_.length - 1][1];
  }

  // ---- shapes drawn into a material mask (ids), then lit as one body
  // a pose: origin (x, y), turn a (radians, + turns the nose down), scale s, facing f (+1 right, -1 left)
  const tf = (Q, px, py) => { py += Q.oy || 0; const c = Math.cos(Q.a), s = Math.sin(Q.a); return [Q.x + Q.f * Q.s * (px * c - py * s), Q.y + Q.s * (px * s + py * c)]; };
  // a filled ellipse turned by ang, in the pose's frame
  function oval(M, n, Q, cx, cy, rx, ry, ang, id) {
    const [X0, Y0] = tf(Q, cx, cy), a = Q.f > 0 ? Q.a + ang : -(Q.a + ang), c = Math.cos(a), s = Math.sin(a);
    rx *= Q.s; ry *= Q.s;
    const r = Math.max(rx, ry) + 1;
    for (let y = Math.max(0, Math.floor(Y0 - r)); y <= Math.min(n - 1, Math.ceil(Y0 + r)); y++) for (let x = Math.max(0, Math.floor(X0 - r)); x <= Math.min(n - 1, Math.ceil(X0 + r)); x++) {
      const dx = x + 0.5 - X0, dy = y + 0.5 - Y0, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry;
      if (u * u + v * v <= 1) M[y * n + x] = id;
    }
  }
  // a limb: every cell within r of the segment, in the pose's frame
  function limb(M, n, Q, x0, y0, x1, y1, r, id) {
    const [ax, ay] = tf(Q, x0, y0), [bx, by] = tf(Q, x1, y1), R_ = r * Q.s, vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R_)); y <= Math.min(n - 1, Math.ceil(Math.max(ay, by) + R_)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R_)); x <= Math.min(n - 1, Math.ceil(Math.max(ax, bx) + R_)); x++) {
      const px = x + 0.5 - ax, py = y + 0.5 - ay, u = clamp((px * vx + py * vy) / l2, 0, 1), ex = px - u * vx, ey = py - u * vy;
      if (ex * ex + ey * ey <= R_ * R_) M[y * n + x] = id;
    }
  }
  // light the mask: cells near the edge facing the light get the lit steps, cells near the far edge the shadow steps.
  // mats[id] = [deep, shadow, mid, lit, highlight]
  function paint(L, M, mats, lx, ly) {
    const { n } = L, ln = Math.hypot(lx, ly) || 1, o = [1, 2, 3, 4, 5].map(k => [Math.round(lx / ln * k), Math.round(ly / ln * k)]);
    const out = (x, y, m) => x >= 0 && y >= 0 && x < n && y < n && M[y * n + x] !== m;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const m = M[y * n + x];
      if (!m) continue;
      let kt = 9, ka = 9;
      for (let k = 0; k < 5; k++) if (out(x + o[k][0], y + o[k][1], m)) { kt = k + 1; break; }
      for (let k = 0; k < 5; k++) if (out(x - o[k][0], y - o[k][1], m)) { ka = k + 1; break; }
      const R_ = mats[m];
      L.d[y * n + x] = R_[kt === 1 ? 4 : kt <= 3 ? 3 : ka === 1 ? 0 : ka <= 3 ? 1 : 2];
    }
  }
  // falling snow on its own clocks, wrapped round the frame
  function makeFlakes(R, n, count, wind) {
    return Array.from({ length: count }, () => ({ x: R.range(0, n), y: R.range(0, n), v: R.range(1.4, 3.2), sw: R.range(0, TAU), big: R.bool(0.25), w: wind * R.range(0.7, 1.4) }));
  }
  function flakeAt(f, t, n) {
    const y = ((f.y + f.v * (f.big ? 1.5 : 1) * t) % (n + 4) + n + 4) % (n + 4) - 2;
    const x = ((f.x + f.w * t + Math.sin(t * 1.1 + f.sw) * 1.2) % n + n) % n;
    return [Math.floor(x), Math.floor(y)];
  }
  function drawFlakes(g, F, t, col, colBig) {
    for (const f of F) { const [x, y] = flakeAt(f, t, g.n); put(g, x, y, f.big ? colBig : col); if (f.big) put(g, x + 1, y, colBig); }
  }

  // ---------------------------------------------------------------- Polar Bear
  // sky top to horizon, the sun/moon, the sea ice far to near, shadow on the ice, fur [deep, shadow, mid, lit, highlight]
  const PB_SUN = {
    'Rose Gold': { sky: pal(['#2c2f66', '#3e3d7a', '#56498a', '#755696', '#9a6498', '#c27896', '#e29890', '#f4b890']), sun: pal(['#ffc890', '#ffe4b4', '#fff8e8']), glow: hx('#ff9c78'),
      ice: pal(['#f4cab4', '#d4aab6', '#b098b8', '#9488b2', '#7e7caa', '#6c6ea2']), shade: hx('#565a98'), fur: pal(['#54528a', '#8280b2', '#c6c0da', '#f6dcd0', '#fff4e8']), ink: hx('#1c1a40'), sunUp: 4, night: false },
    'Aurora Night': { sky: pal(['#080d22', '#0e1634', '#162248', '#1e2e5c', '#263a6c', '#2e467a', '#385486', '#466292']), sun: pal(['#c4d8f2', '#e2ecfa', '#f6faff']), glow: hx('#6698cc'),
      ice: pal(['#8ca4cc', '#728cb8', '#5c76a4', '#4a6292', '#3a507e', '#2c3e6c']), shade: hx('#1e2a50'), fur: pal(['#26345c', '#526694', '#94a6ca', '#d4e2f4', '#f2f8ff']), ink: hx('#0e142c'), sunUp: 9, night: true },
    Amber: { sky: pal(['#22345e', '#30446e', '#46567e', '#646684', '#8e7686', '#ba8a7e', '#e0a46e', '#f8c47c']), sun: pal(['#ffc060', '#ffe09a', '#fff6dc']), glow: hx('#ffa050'),
      ice: pal(['#f6d4a6', '#d6b6a8', '#b0a2ac', '#9292aa', '#7c82a4', '#68729a']), shade: hx('#4c5a8e'), fur: pal(['#424a7c', '#7e86ae', '#c4c6d6', '#f8e0c0', '#fff6e2']), ink: hx('#161e3a'), sunUp: 6, night: false },
    'Polar Day': { sky: pal(['#3e5c9c', '#4c6aa8', '#5e7cb4', '#7290c0', '#88a4cc', '#a0b6d6', '#bac8de', '#d6d8e4']), sun: pal(['#ffe6b8', '#fff4dc', '#fffdf6']), glow: hx('#ffe0b0'),
      ice: pal(['#eceaf0', '#cdd4e6', '#b0bcda', '#98a6cc', '#8494c0', '#7284b4']), shade: hx('#5868a4'), fur: pal(['#48548a', '#8690b8', '#ced0de', '#fff2dc', '#fffaf0']), ink: hx('#182240'), sunUp: 9, night: false },
    'Lilac Dusk': { sky: pal(['#1a1c46', '#28265c', '#3a346e', '#524080', '#6e4c8a', '#8e5e8e', '#b07290', '#d28e94']), sun: pal(['#ffa898', '#ffcab4', '#ffe6d8']), glow: hx('#f08890'),
      ice: pal(['#d4a4b0', '#b090ac', '#9282a8', '#7a74a0', '#686898', '#585a8c']), shade: hx('#42487e'), fur: pal(['#3a3a72', '#6c6c9e', '#aaa6c8', '#e6ccd4', '#fae8ee']), ink: hx('#14143a'), sunUp: 2, night: false },
  };
  // a polar bear facing Q.f, ground at y = 0, body centre at x = 0. ph: walk phase; cub: bigger head, short legs.
  function bearWalk(M, n, Q, ph, cub, stop, bb, headLift = 0) {
    const hb = cub ? 1.25 : 1, lg = cub ? 0.85 : 1, bob = stop ? 0 : Math.abs(Math.sin(ph)) * 0.6, y0 = -bob;
    const legTop = -12.5 * lg + y0, swing = stop ? 0 : (cub ? 3.4 : 3);
    const leg = (hxp, off, id) => {
      const s = Math.sin(ph + off), lift = stop ? 0 : Math.max(0, Math.cos(ph + off)) * 1.4, fx = hxp + swing * s;
      pbLimb(M, n, Q, hxp, legTop, fx, -1.4 - lift, cub ? 2.4 : 2.3, id, bb);
      pbOval(M, n, Q, fx + 0.9, -1.1 - lift, cub ? 2.8 : 2.9, 1.5, 0, id, bb);
    };
    leg(5, Math.PI * 1.5, 2); leg(-11, Math.PI, 2);
    const by = (cub ? -12.5 : -15.5) + y0;
    pbOval(M, n, Q, -8, by - 0.4, 6.6, 6.4, 0, 1, bb);
    pbOval(M, n, Q, 0, by, 12, 6.2, 0, 1, bb);
    pbOval(M, n, Q, 6, by, 6, 6.4, 0, 1, bb);
    pbOval(M, n, Q, -14.2, by - 2.6, 1.4, 1.1, 0, 1, bb);
    const hd = (stop ? 2.1 : Math.sin(ph * 2) * 0.4) - headLift;
    pbOval(M, n, Q, 13, by + 1.2 + hd * 0.4, 5.6, 3.9, 0.42 - headLift * 0.1, 1, bb);
    const hx_ = cub ? 17.6 : 18.6, hy = by + 3.6 + hd;
    pbOval(M, n, Q, hx_, hy, 4.5 * hb, 3.7 * hb, 0.15 - headLift * 0.08, 1, bb);
    pbOval(M, n, Q, hx_ + 3.4 * hb, hy + 0.9, (cub ? 2.0 : 2.9) * hb, 1.9 * hb, 0.25 - headLift * 0.08, 1, bb);
    pbOval(M, n, Q, hx_ - 2.2 * hb, hy - 3.1 * hb, 1.3 * hb, 1.3 * hb, 0, 1, bb);
    leg(8, Math.PI * 0.5, 1); leg(-8, 0, 1);
    return { eye: [hx_ + 0.9 * hb, hy - 1.2 * hb], nose: [hx_ + (cub ? 5.2 : 6.1) * hb, hy + 0.4], ear: [hx_ - 2.2 * hb, hy - 3.1 * hb] };
  }
  function bearSlide(M, n, Q, w, bb) {
    pbOval(M, n, Q, -15, -1.8, 5.4, 1.9, -0.1 + w * 0.1, 2, bb);
    pbOval(M, n, Q, 15, -1.6, 5.4, 1.9, 0.1, 2, bb);
    pbOval(M, n, Q, -1, -5.4, 13.5, 5, 0, 1, bb);
    pbOval(M, n, Q, -12.5, -7.2, 1.4, 1.1, 0, 1, bb);
    pbOval(M, n, Q, 15.5, -5.2, 5.2, 4.4, 0, 1, bb);
    pbOval(M, n, Q, 20.2, -3.6, 2.6, 2.2, 0.2, 1, bb);
    pbOval(M, n, Q, 13, -9.4, 1.6, 1.6, 0, 1, bb);
    return { eye: [17.2, -6.8], nose: [22.6, -3.8], ear: [13, -9.4] };
  }
  add({
    name: 'Polar Bear', countTraits: ["Light","Ice Tint","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to make the cub belly-slide in a burst of snow and puff warm breath; hold and drag to whip up an arctic snow gust that lures the cub.',
    recipe: 'A mother polar bear and her cub crossing the arctic sea ice under shifting polar light — from rose-gold midnight sun to rippling aurora nights, past icebergs, glacier walls, or open water leads. The mother plods steadily while the cub sniffs, tumbles, gallops, and slides. Tap for an instant belly-slide and snowburst; hold and drag to whip up a gust and steer the cub.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Polar Bear', ['Aurora Spirit', 'Photon Icepack', 'Crystal Prism']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      // Standard rolls (always drawn from R consistently)
      const sunK = wchoose(R, g, 'Rose Gold', [['Rose Gold', 32], ['Aurora Night', 20], ['Amber', 20], ['Polar Day', 16], ['Lilac Dusk', 12]]);
      const iceK = wchoose(R, g, 'Sea Floe', [['Sea Floe', 30], ['Icebergs', 25], ['Open Lead', 22], ['Pressure Ridge', 15], ['Glacier Wall', 8]]);
      const compK = wchoose(R, g, 'One Cub', [['One Cub', 46], ['Twins', 24], ['Cub Ahead', 20], ['With Terns', 10]]);
      const weatherK = wchoose(R, g, 'Drifting', [['Drifting', 40], ['Snowfall', 26], ['Diamond Dust', 20], ['Sun Halo', 14]]);
      const flip = g.home ? false : R.bool(0.35);
      const yHz0 = g.home ? 19 : R.int(16, 22), sunX0 = g.home ? 9 : R.range(6, 28);
      const mx0 = g.home ? 27 : (compK === 'Cub Ahead' ? R.range(18, 21) : compK === 'Twins' ? R.range(28, 31) : R.range(25, 30));
      const myG0 = g.home ? 41 : R.int(39, 42), ms0 = g.home ? 0.84 : R.range(0.8, 0.88);
      const cubOffX = compK === 'Cub Ahead' ? R.range(12, 14) : -(g.home ? 15 : compK === 'Twins' ? R.range(10, 12) : R.range(12, 15));
      const ph0 = R.range(0, TAU), cubPer = g.home ? 11 : R.range(10, 13), cubOff = g.home ? 0 : R.range(0, cubPer);
      const twinsDx = R.range(-4.5, -3.5), twinsOff = R.range(1.6, 3.2);
      const leadY = yHz0 + R.int(3, 5), leadX0 = R.range(-8, 8), leadX1 = R.range(36, 58);
      const blockList = Array.from({ length: R.int(5, 8) }, (_, k) => ({ x: R.range(0, 90), z: R.range(0.16, 0.58), w: R.int(3, 6), h: R.int(2, 5), k }));
      const bergList = Array.from({ length: R.int(2, 4) }, (_, k) => ({ x: Math.round(k * 16 + R.range(3, 12)), w: R.int(8, 14), h: R.int(6, 12), peak: R.range(0.3, 0.7) }));
      const speed = 2.6, stride = 16;

      // Shared mask buffers & helper for cub cycle
      const MM = new Uint8Array(n * n), MC1 = new Uint8Array(n * n), MC2 = new Uint8Array(n * n), L = K.layer(n);
      const bbM = [n, n, -1, -1], bbC1 = [n, n, -1, -1], bbC2 = [n, n, -1, -1];
      const resetBB = bb => { bb[0] = n; bb[1] = n; bb[2] = -1; bb[3] = -1; };
      function cubState(ct) {
        if (ct < 3) return { m: 'walk', rel: 0 };
        if (ct < 4.6) return { m: 'stop', rel: -speed * (ct - 3) };
        const r0 = -speed * 1.6;
        if (ct < 5.4) { const u = (ct - 4.6) / 0.8; return { m: 'gallop', rel: lerp(r0, r0 + 3, u) }; }
        if (ct < 6.6) { const u = (ct - 5.4) / 1.2; return { m: 'ball', rel: lerp(r0 + 3, r0 + 8, u), u }; }
        if (ct < 8.4) { const u = (ct - 6.6) / 1.8; return { m: 'gallop', rel: lerp(r0 + 8, 1, ease(u)) }; }
        return { m: 'walk', rel: lerp(1, 0, clamp((ct - 8.4) / 1.5, 0, 1)) };
      }

      // ======================== LEGENDARY 0: AURORA SPIRIT ========================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const aurK = wpick(LR, [['Teal Violet', 38], ['Solar Rose', 34], ['Cobalt Gold', 28]]);
        const starK = wpick(LR, [['Ursa Lines', 36], ['Nebula Glow', 34], ['Moon Crown', 30]]);
        const horK = wpick(LR, [['Mirror Lake', 55], ['Cosmic Floes', 45]]);
        T(g, 'Aurora', aurK); T(g, 'Starlight', starK); T(g, 'Horizon', horK);
        const AP = {
          'Teal Violet': { sky: pal(['#060a1c', '#0a122e', '#101a42', '#182454', '#222e66']), a1: hx('#28b8a8'), a2: hx('#66e4cc'), a3: hx('#8866e0'), rim: hx('#9cf6e8'), rim2: hx('#58c8c0'), core: hx('#101c3c'), core2: hx('#1a2a54'), star: hx('#fff6d6'), floe: pal(['#16264c', '#243c6c', '#3c6294', '#6898c0']) },
          'Solar Rose': { sky: pal(['#0e081c', '#180e30', '#241446', '#341c58', '#462666']), a1: hx('#e0548c'), a2: hx('#ffa498'), a3: hx('#9858d0'), rim: hx('#ffd8d0'), rim2: hx('#e8789e'), core: hx('#201036'), core2: hx('#341850'), star: hx('#fff4cc'), floe: pal(['#26143c', '#3c1e58', '#603476', '#985c94']) },
          'Cobalt Gold': { sky: pal(['#060c20', '#0c1636', '#12224e', '#1a2e64', '#243c78']), a1: hx('#3a88e0'), a2: hx('#f0c060'), a3: hx('#78b4f4'), rim: hx('#ffe498'), rim2: hx('#6cb2f2'), core: hx('#0e1c40'), core2: hx('#1a3060'), star: hx('#fff8dc'), floe: pal(['#12244a', '#1e3a6e', '#345e98', '#6892c2']) },
        }[aurK];
        const yHz = horK === 'Mirror Lake' ? 24 : 20;
        const mx = LR.range(24, 30), myG = horK === 'Mirror Lake' ? 34 : 38, cubX = mx - LR.range(13, 16), cubG = myG + 3;
        const moonX = LR.range(8, 42), moonY = LR.range(6, 12);
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        grad(B, 0, yHz, AP.sky);
        // Starfield in sky (and abyss if Cosmic Floes)
        const stars = Array.from({ length: 42 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, horK === 'Cosmic Floes' ? n - 2 : yHz - 2), ph: LR.range(0, TAU), b: LR.bool(0.3) }));
        if (horK === 'Cosmic Floes') {
          grad(B, yHz, n, [AP.sky[1], AP.sky[0], AP.sky[0], AP.sky[1]]);
        } else {
          grad(B, yHz, n, [AP.sky[3], AP.sky[2], AP.sky[1], AP.sky[0]]);
        }
        // Aurora ribbon phase table
        const aurWave = new Float32Array(n);
        for (let x = 0; x < n; x++) aurWave[x] = Math.sin(x * 0.14) * 3 + Math.cos(x * 0.07) * 2;
        const burst = []; let slideT = -99, lureX = null;
        function drawSpiritBear(M, bb, Q, ft, t, isMom) {
          const x0 = Math.max(0, bb[0] - 1), y0 = Math.max(0, bb[1] - 1), x1 = Math.min(n - 1, bb[2] + 1), y1 = Math.min(n - 1, bb[3] + 1);
          for (let y = y0; y <= y1; y++) {
            const row = y * n;
            for (let x = x0; x <= x1; x++) {
              const m = M[row + x];
              if (m) {
                const edge = (x === 0 || !M[row + x - 1]) || (x + 1 >= n || !M[row + x + 1]) || (y === 0 || !M[row - n + x]) || (y + 1 >= n || !M[row + n + x]);
                if (edge) d[row + x] = (y < Q.y - (isMom ? 10 : 5)) ? AP.star : AP.rim;
                else {
                  const rim2 = (x > 1 && !M[row + x - 2]) || (x + 2 < n && !M[row + x + 2]) || (y > 1 && !M[row - 2 * n + x]);
                  if (rim2) d[row + x] = AP.rim2;
                  else if (starK === 'Nebula Glow') {
                    const sw = Math.sin((x - Q.x) * 0.4 + (y - Q.y) * 0.3 + t * 2);
                    d[row + x] = sw > 0.35 ? mix(AP.core2, AP.a1, 0.55) : sw < -0.35 ? mix(AP.core2, AP.a3, 0.45) : AP.core;
                  } else d[row + x] = m === 2 ? AP.core : AP.core2;
                }
              }
            }
          }
          // Starlight constellations inside the bear
          const nodes = isMom ? [[-7, -15], [-1, -16], [5, -15], [12, -13], [17, -11], [-8, -9], [7, -9]] : [[-4, -12], [2, -13], [11, -11]];
          if (starK === 'Ursa Lines') {
            for (let k = 0; k < nodes.length - 1; k++) {
              if (isMom && k === 4) continue;
              const a = tf(Q, nodes[k][0], nodes[k][1]), b = tf(Q, nodes[k + 1][0], nodes[k + 1][1]);
              X.line(g, a[0], a[1], b[0], b[1], mix(AP.rim2, AP.core2, 0.45));
            }
          }
          for (let k = 0; k < nodes.length; k++) {
            const p = tf(Q, nodes[k][0], nodes[k][1]);
            const tw = ((Math.floor(t * 4) + k) % 3) === 0;
            put(g, p[0], p[1], tw ? AP.star : AP.rim);
          }
          const eye = tf(Q, ft.eye[0], ft.eye[1]);
          put(g, eye[0], eye[1], AP.star);
          // Mirror reflection on Mirror Lake
          if (horK === 'Mirror Lake') {
            for (let y = y0; y <= Math.min(Q.y, y1); y += 2) {
              const ry = Math.round(Q.y + (Q.y - y) * 0.62) + 1;
              if (ry >= n) continue;
              const row = y * n, rrow = ry * n, rip = Math.round(Math.sin(t * 3 + y * 0.8) * 0.8);
              for (let x = x0; x <= x1; x++) if (M[row + x]) {
                const rx = x + rip;
                if (rx >= 0 && rx < n) d[rrow + rx] = mix(d[rrow + rx], AP.rim2, 0.42);
              }
            }
          }
        }
        return (t) => {
          for (const tp of g.input.taps()) {
            slideT = t;
            burst.push({ x: tp.x * n, y: tp.y * n, t0: t });
            if (burst.length > 4) burst.shift();
          }
          const drag = g.input.down && g.input.inside;
          const dxp = g.input.x * n, dyp = g.input.y * n;
          lureX = drag ? dxp : null;
          d.set(bg);
          // Twinkling stars
          for (let i = 0; i < stars.length; i++) {
            const st = stars[i], tw = Math.sin(t * 2.4 + st.ph);
            if (tw > -0.3) put(g, st.x, st.y, tw > 0.65 || st.b ? AP.star : mix(AP.rim2, AP.sky[2], 0.45));
          }
          // Animated aurora ribbons across the sky (fast band loop)
          const shift = drag ? (dxp - 25) * 0.15 : 0;
          for (let x = 0; x < n; x++) {
            const w1 = aurWave[x] + Math.sin(x * 0.18 + t * 1.4 + shift) * 2.2;
            const top = Math.max(1, Math.round(7 + w1)), bot = Math.min(yHz - 1, top + 9 + Math.round(Math.sin(x * 0.25 - t) * 2));
            for (let y = top; y < bot; y++) {
              const u = (y - top) / (bot - top);
              const col = u < 0.28 ? AP.a3 : u < 0.68 ? AP.a1 : AP.a2;
              const a = (1 - Math.abs(u - 0.55) * 1.6) * 0.55;
              if (a > 0.08) d[y * n + x] = mix(d[y * n + x], col, a);
            }
            // Mirror aurora in Mirror Lake
            if (horK === 'Mirror Lake') {
              const my = Math.min(n - 2, yHz + 2 + ((x * 3 + Math.floor(t * 3)) & 3));
              if (Math.sin(x * 0.22 + t * 1.5) > -0.2) d[my * n + x] = mix(d[my * n + x], AP.a1, 0.38);
            }
          }
          // Crisp Moon Crown drawn over aurora so crescent shines bright
          if (starK === 'Moon Crown') {
            K.ell(g, moonX, moonY, 3.1, 3.1, AP.star);
            K.ell(g, moonX + 1.4, moonY - 0.8, 2.6, 2.6, AP.sky[1]);
            for (let a = 0; a < 16; a++) {
              const ang = a / 16 * TAU + t * 0.25;
              put(g, Math.round(moonX + Math.cos(ang) * 6.5), Math.round(moonY + Math.sin(ang) * 6.5), a & 1 ? AP.rim : AP.a2);
            }
          }
          // Ground: glowing star bridge or floating crystal floes
          if (horK === 'Cosmic Floes') {
            for (let k = 0; k < 3; k++) {
              const fx = ((k * 20 - t * 2.2 + 70) % 64) - 8, fy = k === 1 ? myG : myG + (k === 0 ? -3 : 5), fw = k === 1 ? 30 : 14;
              for (let x = Math.max(0, Math.round(fx)); x < Math.min(n, Math.round(fx + fw)); x++) {
                d[fy * n + x] = AP.floe[3];
                if (fy + 1 < n) d[(fy + 1) * n + x] = AP.floe[2];
                if (fy + 2 < n && x > fx + 2 && x < fx + fw - 2) d[(fy + 2) * n + x] = AP.floe[1];
                if (fy + 3 < n && x > fx + 5 && x < fx + fw - 5) d[(fy + 3) * n + x] = AP.floe[0];
              }
            }
          } else {
            // Mirror Lake luminous ice shelf line
            for (let x = 0; x < n; x++) {
              d[yHz * n + x] = mix(AP.rim2, AP.sky[3], 0.4);
              d[myG * n + x] = ((x + Math.floor(t * 3)) % 5 === 0) ? AP.rim : AP.floe[2];
              if (myG + 1 < n) d[(myG + 1) * n + x] = AP.floe[0];
            }
          }
          // Glowing pawprints trailing behind mother
          for (let k = 0; k < 5; k++) {
            const px = Math.round(mx - 6 - ((t * 2.6 + k * 6) % 30));
            if (px >= 1 && px < n - 1) { put(g, px, myG, AP.star); put(g, px + 1, myG, AP.rim); }
          }
          const dist = speed * t, phM = dist / stride * TAU;
          MM.fill(0); resetBB(bbM);
          const QM = { x: mx, y: myG, a: 0, s: 0.84, f: 1 };
          const ftM = bearWalk(MM, n, QM, phM, false, false, bbM, t - slideT < 1.2 ? 1.5 : 0);
          MC1.fill(0); resetBB(bbC1);
          const ct = ((t + cubOff) % cubPer + cubPer) % cubPer, st = cubState(ct), since = t - slideT;
          let mode = st.m, rel = st.rel, extra = 0, wig = 0;
          if (since >= 0 && since < 1.8) { mode = 'slide'; extra = 14 * (1 - (1 - since / 1.8) ** 2); wig = Math.sin(since * 10); }
          else if (lureX !== null) { mode = 'gallop'; extra = clamp(lureX - cubX, -8, 16) * 0.65; }
          const QC = { x: cubX + rel + extra, y: cubG, a: 0, s: 0.5, f: 1 };
          let ftC;
          if (mode === 'ball') { const hop = Math.sin((st.u || 0) * Math.PI) * 4; QC.oy = 12; QC.y = cubG - 6 - hop; QC.a = ease(st.u || 0) * TAU; ftC = bearWalk(MC1, n, QC, 0.8, true, true, bbC1); }
          else if (mode === 'slide') ftC = bearSlide(MC1, n, QC, wig, bbC1);
          else ftC = bearWalk(MC1, n, QC, mode === 'stop' ? 0 : mode === 'gallop' ? t * 13 : phM * 1.7 + 1, true, mode === 'stop', bbC1);
          drawSpiritBear(MM, bbM, QM, ftM, t, true);
          drawSpiritBear(MC1, bbC1, QC, ftC, t, false);
          // Comet-dust trail on slide/drag & tap star-nova bursts
          if (mode === 'slide' || drag) {
            for (let k = 0; k < 10; k++) {
              const age = ((t * 1.6 + K.hash(k, 3)) % 1);
              const ox = drag ? dxp : QC.x + 4, oy = drag ? dyp : cubG - 2;
              const px = Math.round(ox + (K.hash(k, 5) - 0.5) * 14 * age), py = Math.round(oy + (K.hash(k, 7) - 0.5) * 10 * age - age * 3);
              put(g, px, py, k & 1 ? AP.star : AP.a2);
            }
          }
          for (const b of burst) {
            const age = (t - b.t0) / 1.1;
            if (age >= 0 && age < 1) for (let k = 0; k < 12; k++) {
              const ang = k / 12 * TAU + age * 1.5, rad = 2 + age * 11;
              put(g, Math.round(b.x + Math.cos(ang) * rad), Math.round(b.y + Math.sin(ang) * rad), k & 1 ? AP.star : AP.a2);
            }
          }
        };
      }

      // ======================== LEGENDARY 1: PHOTON ICEPACK ========================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const specK = wpick(LR, [['Solar Cyan', 40], ['Plasma Amber', 32], ['Hyper Magenta', 28]]);
        const skyK = wpick(LR, [['Laser Spires', 36], ['Vector Ring', 34], ['Circuit Towers', 30]]);
        const trlK = wpick(LR, [['Light Ribbons', 52], ['Spark Nodes', 48]]);
        T(g, 'Spectrum', specK); T(g, 'Skyline', skyK); T(g, 'Trail', trlK);
        const TP = {
          'Solar Cyan': {
            sky: pal(['#050818', '#080d24', '#0c1434', '#121d46', '#1a285a']),
            gnd: pal(['#101a3c', '#0b122c', '#080d22', '#050818']),
            railA: pal(['#6c280c', '#cc5218', '#ff8424', '#ffc65c', '#fff4cc']),
            railB: pal(['#0e4260', '#1a8cb8', '#3cd6f8', '#98f2ff', '#ecfcff']),
            body: pal(['#070c22', '#0f1838', '#182854']),
            grid: hx('#16365c'), gridHi: hx('#2ec4ee'), hz: hx('#ff8428'),
          },
          'Plasma Amber': {
            sky: pal(['#0a071a', '#120c28', '#1c1238', '#281848', '#36205a']),
            gnd: pal(['#1e1234', '#160d28', '#100a1e', '#0a0716']),
            railA: pal(['#0e4464', '#2094c4', '#48e0ff', '#a4f6ff', '#f0feff']),
            railB: pal(['#70260c', '#d45418', '#ff8a24', '#ffca5c', '#fff4cc']),
            body: pal(['#0e0c24', '#18163a', '#262454']),
            grid: hx('#4e241c'), gridHi: hx('#ff8628'), hz: hx('#40dcff'),
          },
          'Hyper Magenta': {
            sky: pal(['#08061a', '#100b2a', '#1a123e', '#261a52', '#342266']),
            gnd: pal(['#1a1038', '#120c2a', '#0c081e', '#080616']),
            railA: pal(['#6a1448', '#c8287c', '#ff4ea2', '#ffa6d2', '#ffeaf5']),
            railB: pal(['#0e4462', '#1c90c2', '#40dcff', '#9cf4ff', '#eefeff']),
            body: pal(['#0c0a24', '#16143c', '#242058']),
            grid: hx('#2e1850'), gridHi: hx('#40d6f8'), hz: hx('#ff4ea0'),
          },
        }[specK];
        const yHz = 20, vpX = 25, mx = LR.range(25, 29), myG = 40, cubX = mx - 14, cubG = 44;
        const sunX = LR.int(12, 38), sunY = 11;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        grad(B, 0, yHz, TP.sky);
        grad(B, yHz, n, TP.gnd);
        // Subtle star-data motes in deep obsidian sky
        const nodes = Array.from({ length: 22 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, yHz - 3), ph: LR.range(0, TAU), alt: LR.bool(0.45) }));
        // Perspective Tron vanishing-point laser grid rays baked into floor
        for (let k = -6; k <= 6; k++) {
          const bx = Math.round(vpX + k * 9.5);
          X.line(B, vpX + Math.round(k * 1.4), yHz + 1, bx, n - 1, Math.abs(k) % 2 === 0 ? mix(TP.grid, TP.gridHi, 0.35) : TP.grid);
        }
        // Sky landmarks: crisp laser-vector architecture
        if (skyK === 'Laser Spires') {
          const peaks = [[8, 13, 8], [22, 9, 6], [39, 14, 9]];
          for (const [px, ph_, pw] of peaks) {
            const topY = yHz - ph_;
            for (let y = topY; y < yHz; y++) {
              const u = (y - topY) / ph_, hw = Math.max(1, Math.round(u * pw));
              for (let x = px - hw; x <= px + hw; x++) if (x >= 0 && x < n) {
                bg[y * n + x] = (x === px - hw || x === px + hw) ? TP.railB[3] : (x === px ? TP.railA[2] : ((y - topY) % 3 === 0 ? mix(TP.body[2], TP.railB[1], 0.45) : TP.body[0]));
              }
            }
            put(B, px, topY, TP.railA[4]);
            for (let y = 1; y < topY; y += 2) put(B, px, y, mix(TP.railA[2], TP.sky[1], 0.55));
          }
        } else if (skyK === 'Vector Ring') {
          K.glow(B, sunX, sunY, 14, TP.railA[1], 4, 0.3);
          for (let y = sunY - 7; y <= sunY + 7; y++) {
            if (y < 1 || y >= yHz) continue;
            const dy = y - sunY, cut = (dy >= 1 && (dy & 1) === 1);
            for (let x = sunX - 7; x <= sunX + 7; x++) {
              if (x < 0 || x >= n) continue;
              const r = Math.hypot(x - sunX, dy);
              if (r <= 7.1 && r >= 5.8) bg[y * n + x] = dy < 0 ? TP.railA[4] : TP.railB[3];
              else if (r < 5.8 && !cut) bg[y * n + x] = dy < -2 ? TP.railA[3] : (dy < 1 ? TP.railA[2] : TP.railB[2]);
            }
          }
          // Twin razor-thin photon sky-beams flanking the Vector Ring
          X.line(B, 0, sunY, Math.max(0, sunX - 9), sunY, TP.railA[2]);
          X.line(B, Math.min(n - 1, sunX + 9), sunY, n - 1, sunY, TP.railA[2]);
          X.line(B, 0, yHz - 3, Math.max(0, sunX - 8), yHz - 3, TP.railB[2]);
          X.line(B, Math.min(n - 1, sunX + 8), yHz - 3, n - 1, yHz - 3, TP.railB[2]);
        } else {
          // Circuit Towers: sleek obsidian monoliths with neon bus lines
          const tws = [[3, 6, 13], [11, 5, 9], [34, 6, 11], [42, 6, 15]];
          for (let i = 0; i < tws.length; i++) {
            const [tx, tw, th] = tws[i], ty = yHz - th, ac = i & 1 ? TP.railA : TP.railB;
            rect(B, tx, ty, tw, th, TP.body[0]);
            for (let x = tx; x < tx + tw; x++) put(B, x, ty, ac[3]);
            for (let y = ty; y < yHz; y++) { put(B, tx, y, ac[2]); put(B, tx + tw - 1, y, TP.body[2]); }
            for (let y = ty + 2; y < yHz - 1; y += 3) rect(B, tx + 2, y, tw - 3, 1, ac[1]);
          }
        }
        // Blazing double horizon photon rail
        for (let x = 0; x < n; x++) {
          bg[(yHz - 1) * n + x] = mix(bg[(yHz - 1) * n + x], TP.hz, 0.35);
          bg[yHz * n + x] = TP.railB[3];
          bg[(yHz + 1) * n + x] = mix(TP.gnd[0], TP.hz, 0.45);
        }
        let slideT = -99, tapX = -1, tapY = -1;
        function drawTronBear(M, bb, Q, ft, t, isMom) {
          const x0 = Math.max(0, bb[0] - 1), y0 = Math.max(0, bb[1] - 1), x1 = Math.min(n - 1, bb[2] + 1), y1 = Math.min(n - 1, bb[3] + 1);
          const pri = isMom ? TP.railA : TP.railB, sec = isMom ? TP.railB : TP.railA;
          const scan = Math.floor(t * 7);
          // Glossy mirror-grid reflection beneath paws
          for (let y = y0; y <= Math.min(Q.y, y1); y += 2) {
            const ry = Math.round(Q.y + 1 + (Q.y - y) * 0.42);
            if (ry >= n) continue;
            const row = y * n, rrow = ry * n;
            for (let x = x0; x <= x1; x++) if (M[row + x]) {
              const edge = (x === 0 || !M[row + x - 1]) || (x + 1 >= n || !M[row + x + 1]) || (y === 0 || !M[row - n + x]);
              d[rrow + x] = mix(d[rrow + x], edge ? pri[2] : sec[0], edge ? 0.52 : 0.25);
            }
          }
          // Obsidian armor body + razor-thin photon laser contours + internal circuit ribs
          for (let y = y0; y <= y1; y++) {
            const row = y * n;
            for (let x = x0; x <= x1; x++) {
              const m = M[row + x];
              if (!m) continue;
              const topE = y === 0 || !M[row - n + x];
              const botE = y + 1 >= n || !M[row + n + x];
              const rgtE = x + 1 >= n || !M[row + x + 1];
              const lftE = x === 0 || !M[row + x - 1];
              if (topE || rgtE) d[row + x] = (topE && rgtE) ? pri[4] : pri[3];
              else if (botE || lftE) d[row + x] = sec[3];
              else {
                const rim2 = (y > 1 && !M[row - 2 * n + x]) || (x + 2 < n && !M[row + x + 2]);
                if (rim2) d[row + x] = pri[1];
                else if (m === 2) d[row + x] = TP.body[0];
                else if (((y + scan) & 3) === 0 && ((x - Math.floor(Q.x)) & 1) === 0) d[row + x] = mix(TP.body[2], sec[2], 0.55);
                else d[row + x] = TP.body[1];
              }
            }
          }
          // Internal horizontal photon spine circuit inside mother/cub
          const spA = tf(Q, isMom ? -9 : -5, isMom ? -15 : -12), spB = tf(Q, isMom ? 9 : 5, isMom ? -15 : -12);
          X.line(g, spA[0], spA[1], spB[0], spB[1], sec[2]);
          put(g, Math.round(lerp(spA[0], spB[0], (t * 0.9) % 1)), Math.round(lerp(spA[1], spB[1], (t * 0.9) % 1)), pri[4]);
          // Blazing neon visor eye & nose sensor
          const eye = tf(Q, ft.eye[0], ft.eye[1]), nose = tf(Q, ft.nose[0], ft.nose[1]);
          put(g, eye[0], eye[1], pri[4]); put(g, eye[0] + 1, eye[1], sec[4]);
          put(g, nose[0], nose[1], sec[3]);
        }
        return (t) => {
          for (const tp of g.input.taps()) { slideT = t; tapX = tp.x * n; tapY = tp.y * n; }
          const drag = g.input.down && g.input.inside, dxp = g.input.x * n, dyp = g.input.y * n;
          d.set(bg);
          // Twinkling data-nodes in sky
          for (let i = 0; i < nodes.length; i++) {
            const st = nodes[i], tw = Math.sin(t * 3 + st.ph);
            if (tw > -0.2) put(g, st.x, st.y, tw > 0.65 ? (st.alt ? TP.railA[4] : TP.railB[4]) : (st.alt ? TP.railA[1] : TP.railB[1]));
          }
          // Animated sky pulse accents
          if (skyK === 'Circuit Towers') {
            for (let k = 0; k < 4; k++) {
              const tx = [5, 13, 36, 44][k], py = yHz - 2 - Math.floor(((t * 6 + k * 3) % 10));
              if (py > 4) put(g, tx, py, k & 1 ? TP.railA[4] : TP.railB[4]);
            }
          } else if (skyK === 'Vector Ring') {
            const ang = t * 1.4, ox = Math.round(sunX + Math.cos(ang) * 9.5), oy = Math.round(sunY + Math.sin(ang) * 5.5);
            if (oy > 1 && oy < yHz - 1) { put(g, ox, oy, TP.railA[4]); put(g, ox - 1, oy, TP.railB[3]); }
          } else {
            // Sweeping horizontal laser scan pulse across horizon
            const sx = Math.round(((t * 18) % (n + 10)) - 5);
            for (let q = 0; q < 6; q++) if (sx - q >= 0 && sx - q < n) put(g, sx - q, yHz, q < 2 ? TP.railA[4] : TP.railA[2]);
          }
          // Scrolling perspective Tron depth rails on floor
          for (let k = 0; k < 6; k++) {
            const u = (k / 6 + t * 0.22) % 1, ry = Math.floor(yHz + 1 + u * u * (n - yHz - 2));
            const rc = u > 0.68 ? TP.gridHi : mix(TP.grid, TP.gridHi, u * 0.7);
            for (let x = 0; x < n; x++) d[ry * n + x] = mix(d[ry * n + x], rc, 0.72);
          }
          // Scrolling energy pylons along floor for Spark Nodes trait
          if (trlK === 'Spark Nodes') {
            for (let k = 0; k < 4; k++) {
              const px = Math.round(((k * 14 - t * 4.5) % 56 + 56) % 56) - 3, py = yHz + 4 + (k & 1) * 5;
              if (px >= 1 && px < n - 1) {
                put(g, px, py, TP.railB[4]); put(g, px, py - 1, TP.railB[2]);
                put(g, px - 1, py, TP.railA[2]); put(g, px + 1, py, TP.railA[2]);
              }
            }
          }
          const dist = speed * t, phM = dist / stride * TAU;
          MM.fill(0); resetBB(bbM);
          const QM = { x: mx, y: myG, a: 0, s: 0.84, f: 1 };
          const ftM = bearWalk(MM, n, QM, phM, false, false, bbM, t - slideT < 1.2 ? 1.5 : 0);
          MC1.fill(0); resetBB(bbC1);
          const ct = ((t + cubOff) % cubPer + cubPer) % cubPer, st = cubState(ct), since = t - slideT;
          let mode = st.m, rel = st.rel, extra = 0, wig = 0;
          if (since >= 0 && since < 1.8) { mode = 'slide'; extra = 14 * (1 - (1 - since / 1.8) ** 2); wig = Math.sin(since * 10); }
          else if (drag) { mode = 'gallop'; extra = clamp(dxp - cubX, -8, 16) * 0.65; }
          const QC = { x: cubX + rel + extra, y: cubG, a: 0, s: 0.5, f: 1 };
          let ftC;
          if (mode === 'ball') { const hop = Math.sin((st.u || 0) * Math.PI) * 4; QC.oy = 12; QC.y = cubG - 6 - hop; QC.a = ease(st.u || 0) * TAU; ftC = bearWalk(MC1, n, QC, 0.8, true, true, bbC1); }
          else if (mode === 'slide') ftC = bearSlide(MC1, n, QC, wig, bbC1);
          else ftC = bearWalk(MC1, n, QC, mode === 'stop' ? 0 : mode === 'gallop' ? t * 13 : phM * 1.7 + 1, true, mode === 'stop', bbC1);
          // Razor-thin Photon Rail Light-Trails behind mother & cub paws!
          const mTail = Math.max(0, Math.round(mx - 10)), cTail = Math.max(0, Math.round(QC.x - 5));
          if (trlK === 'Light Ribbons') {
            for (let x = 0; x < mTail; x++) {
              const u = x / (mTail || 1);
              if (u > 0.15) {
                d[myG * n + x] = mix(d[myG * n + x], u > 0.72 ? TP.railA[4] : TP.railA[2], u * 0.85);
                if (myG - 1 > yHz && u > 0.45) d[(myG - 1) * n + x] = mix(d[(myG - 1) * n + x], TP.railB[2], u * 0.45);
              }
            }
            for (let x = 0; x < cTail; x++) {
              const u = x / (cTail || 1);
              if (u > 0.1) d[cubG * n + x] = mix(d[cubG * n + x], u > 0.65 ? TP.railB[4] : TP.railB[2], u * 0.9);
            }
          } else {
            for (let k = 0; k < 7; k++) {
              const age = (t * 1.8 + k / 7) % 1;
              const px = Math.round(mx - 8 - age * 22), py = myG - Math.round(Math.sin(age * Math.PI) * 2.5);
              if (px >= 0) { put(g, px, py, k & 1 ? TP.railA[4] : TP.railB[3]); put(g, px - 1, myG, TP.railA[2]); }
            }
          }
          drawTronBear(MM, bbM, QM, ftM, t, true);
          drawTronBear(MC1, bbC1, QC, ftC, t, false);
          // Digital spark bursts & razor-thin laser wakes kicking off paws & turbo belly-slide
          for (let k = 0; k < (mode === 'slide' ? 14 : 9); k++) {
            const age = (t * 2.2 + K.hash(k, 3)) % 1;
            const bx = (k & 1) ? mx - 5 : QC.x + 1, by = (k & 1) ? myG - 1 : cubG - 1;
            const px = Math.round(bx - age * (mode === 'slide' ? 15 : 10) + (K.hash(k, 7) - 0.5) * 4);
            const py = Math.round(by - age * 6 + (K.hash(k, 9) - 0.5) * 3);
            const sc = age < 0.35 ? TP.railA[4] : (k & 1 ? TP.railA[3] : TP.railB[3]);
            put(g, px, py, sc);
            if (k < 3 && age < 0.45) { put(g, px - 1, py, TP.railB[2]); put(g, px + 1, py, TP.railA[2]); }
          }
          // High-speed overhead photon laser streak slicing across the night sky
          const lx_ = Math.round(((t * 22 + 12) % (n + 24)) - 12), ly_ = 4 + ((Math.floor(t * 0.7) * 3) % 8);
          for (let q = 0; q < 7; q++) {
            const sx = lx_ - q;
            if (sx >= 0 && sx < n) put(g, sx, ly_, q === 0 ? TP.railA[4] : (q < 3 ? TP.railA[3] : TP.railB[2]));
          }
          // Tap: razor-sharp expanding digital diamond laser burst!
          if (since >= 0 && since < 1.1 && tapX >= 0) {
            const rad = 2 + since * 12;
            for (let k = 0; k < 16; k++) {
              const ang = k / 16 * TAU, dr = rad * (1 - 0.25 * Math.abs(Math.sin(ang * 2)));
              const px = Math.round(tapX + Math.cos(ang) * dr), py = Math.round(tapY + Math.sin(ang) * dr);
              put(g, px, py, k % 4 === 0 ? TP.railA[4] : (k & 1 ? TP.railA[2] : TP.railB[3]));
            }
          }
          // Drag: active photon targeting laser beam + crisp diamond reticle!
          if (drag) {
            X.line(g, vpX, yHz, dxp, dyp, TP.railB[2]);
            X.line(g, QC.x + 4, cubG - 3, dxp, dyp, TP.railA[3]);
            const rr = 2 + (Math.floor(t * 8) & 1);
            put(g, Math.round(dxp), Math.round(dyp), TP.railA[4]);
            put(g, Math.round(dxp - rr), Math.round(dyp), TP.railB[4]); put(g, Math.round(dxp + rr), Math.round(dyp), TP.railB[4]);
            put(g, Math.round(dxp), Math.round(dyp - rr), TP.railA[3]); put(g, Math.round(dxp), Math.round(dyp + rr), TP.railA[3]);
          }
        };
      }

      // ======================== LEGENDARY 2: CRYSTAL PRISM ========================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const minK = wpick(LR, [['Glacier Quartz', 36], ['Amethyst Ice', 34], ['Fire Opal', 30]]);
        const cavK = wpick(LR, [['Cathedral Spires', 36], ['Icicle Vault', 34], ['Starburst', 30]]);
        const refK = wpick(LR, [['Light Shafts', 52], ['Prism Shards', 48]]);
        T(g, 'Mineral', minK); T(g, 'Cavern', cavK); T(g, 'Refraction', refK);
        const CP = {
          'Glacier Quartz': { bg: pal(['#081024', '#0e1a38', '#14284e', '#1c3866']), fl: pal(['#162c54', '#224474', '#346496', '#5690be']), facets: pal(['#285284', '#4284b4', '#72c2e0', '#bceeff', '#f2fbff']), caust: pal(['#ff9eb8', '#ffd890', '#88f0ff']), ink: hx('#0b1630') },
          'Amethyst Ice': { bg: pal(['#120a24', '#1e1238', '#2e1a50', '#42246a']), fl: pal(['#241642', '#3a2262', '#563486', '#7a52ac']), facets: pal(['#42246e', '#6e42a4', '#a46cd4', '#d8a8f4', '#f8e6ff']), caust: pal(['#ffc070', '#ff88c0', '#90d8ff']), ink: hx('#160c2a') },
          'Fire Opal': { bg: pal(['#1a1020', '#2a1830', '#3c2240', '#502e50']), fl: pal(['#301c34', '#4c2c4a', '#6e4262', '#98647e']), facets: pal(['#663a5c', '#a85a6c', '#e48c78', '#ffd0a8', '#fff4e4']), caust: pal(['#68e0dc', '#ff9070', '#ffe480']), ink: hx('#1c101e') },
        }[minK];
        const yHz = 22, mx = LR.range(24, 29), myG = 40, cubX = mx - 14, cubG = 45;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        grad(B, 0, yHz, CP.bg);
        grad(B, yHz, n, [CP.fl[2], CP.fl[1], CP.fl[0], CP.bg[0]]);
        // Geometric crystal cavern architecture
        if (cavK === 'Cathedral Spires') {
          const spires = [[4, 19, 5], [12, 13, 4], [38, 15, 4], [45, 20, 5]];
          for (const [sx, sh, sw] of spires) {
            for (let y = yHz - sh; y < yHz; y++) {
              const u = (y - (yHz - sh)) / sh, hw = Math.max(1, Math.round(u * sw));
              for (let x = sx - hw; x <= sx + hw; x++) if (x >= 0 && x < n && y >= 0) {
                bg[y * n + x] = x === sx - hw ? CP.facets[3] : x < sx ? CP.facets[2] : (x === sx ? CP.facets[4] : CP.facets[0]);
              }
            }
          }
        } else if (cavK === 'Icicle Vault') {
          for (let x = 0; x < n; x++) {
            const len = 3 + Math.round(Math.abs(Math.sin(x * 0.37)) * 8 + (x < 10 || x > 40 ? 6 : 0));
            for (let y = 0; y < len; y++) bg[y * n + x] = (x % 3 === 0) ? CP.facets[3] : (y === len - 1 ? CP.facets[4] : CP.facets[1]);
          }
        } else {
          // Starburst geometric rays from behind mother
          for (let y = 0; y < yHz; y++) for (let x = 0; x < n; x++) {
            const a = Math.atan2(y - yHz, x - 25), ray = Math.floor((a + Math.PI) * 5);
            if (ray & 1) bg[y * n + x] = mix(bg[y * n + x], CP.facets[1], 0.35);
          }
        }
        // Faceted ice floor grid cracks
        for (let y = yHz; y < n; y++) for (let x = 0; x < n; x++) {
          const f = ((x * 2 + y * 3) ^ (x * 3 - y)) & 7;
          if (f === 0) bg[y * n + x] = mix(bg[y * n + x], CP.facets[2], 0.25);
        }
        let slideT = -99, tapX = -1, tapY = -1;
        function drawCrystalBear(M, bb, Q, ft, t, beamX) {
          const x0 = Math.max(0, bb[0] - 1), y0 = Math.max(0, bb[1] - 1), x1 = Math.min(n - 1, bb[2] + 1), y1 = Math.min(n - 1, bb[3] + 1);
          const qx = Math.round(Q.x), qy = Math.round(Q.y);
          for (let y = y0; y <= y1; y++) {
            const row = y * n;
            for (let x = x0; x <= x1; x++) {
              const m = M[row + x];
              if (m) {
                const topE = (y === 0 || !M[row - n + x]) || (x === 0 || !M[row + x - 1]);
                const rx = x - qx, ry = y - qy;
                // Clean large geometric crystal facet planes anchored to bear body
                const u = Math.floor((rx * 2 + ry * 3) / 9), v = Math.floor((rx * 3 - ry * 2) / 9);
                const ridge = ((rx * 2 + ry * 3) % 9 === 0) || ((rx * 3 - ry * 2) % 9 === 0);
                const cell = ((u * 3 + v * 5) & 3);
                const nearBeam = Math.abs((x - beamX) + (y - 25) * 0.45) < 4.5;
                if (topE) d[row + x] = nearBeam ? CP.caust[(u + v) & 1] : CP.facets[4];
                else if (m === 2) d[row + x] = CP.facets[cell & 1];
                else if (ridge && ry < -5) d[row + x] = nearBeam ? CP.caust[1] : CP.facets[3];
                else {
                  const base = ry < -12 ? 3 : ry < -7 ? 2 : 1;
                  const fIdx = clamp(base + (cell === 0 ? 1 : cell === 3 ? -1 : 0) + (nearBeam ? 1 : 0), 0, 4);
                  d[row + x] = (nearBeam && cell === 2 && !ridge) ? mix(CP.facets[fIdx], CP.caust[0], 0.45) : CP.facets[fIdx];
                }
              } else if ((x > 0 && M[row + x - 1]) || (x + 1 < n && M[row + x + 1]) || (y > 0 && M[row - n + x]) || (y + 1 < n && M[row + n + x])) {
                d[row + x] = CP.ink;
              }
            }
          }
          const eye = tf(Q, ft.eye[0], ft.eye[1]), nose = tf(Q, ft.nose[0], ft.nose[1]);
          put(g, eye[0], eye[1], CP.ink); put(g, nose[0], nose[1], CP.ink);
        }
        return (t) => {
          for (const tp of g.input.taps()) { slideT = t; tapX = tp.x * n; tapY = tp.y * n; }
          const drag = g.input.down && g.input.inside, dxp = g.input.x * n, dyp = g.input.y * n;
          d.set(bg);
          const beamX = drag ? dxp : 12 + ((t * 6) % 34);
          if (refK === 'Light Shafts' || drag) {
            for (let y = 0; y < n; y++) {
              const cx = Math.round(beamX - (y - 12) * 0.45);
              for (let dx = -2; dx <= 2; dx++) {
                const xx = cx + dx;
                if (xx >= 0 && xx < n) d[y * n + xx] = mix(d[y * n + xx], CP.caust[Math.abs(dx) % 3], dx === 0 ? 0.28 : 0.14);
              }
            }
          }
          const dist = speed * t, phM = dist / stride * TAU;
          MM.fill(0); resetBB(bbM);
          const QM = { x: mx, y: myG, a: 0, s: 0.84, f: 1 };
          const ftM = bearWalk(MM, n, QM, phM, false, false, bbM, t - slideT < 1.2 ? 1.5 : 0);
          MC1.fill(0); resetBB(bbC1);
          const ct = ((t + cubOff) % cubPer + cubPer) % cubPer, st = cubState(ct), since = t - slideT;
          let mode = st.m, rel = st.rel, extra = 0, wig = 0;
          if (since >= 0 && since < 1.8) { mode = 'slide'; extra = 13 * (1 - (1 - since / 1.8) ** 2); wig = Math.sin(since * 10); }
          else if (drag) { mode = 'gallop'; extra = clamp(dxp - cubX, -7, 15) * 0.65; }
          const QC = { x: cubX + rel + extra, y: cubG, a: 0, s: 0.5, f: 1 };
          let ftC;
          if (mode === 'ball') { const hop = Math.sin((st.u || 0) * Math.PI) * 4; QC.oy = 12; QC.y = cubG - 6 - hop; QC.a = ease(st.u || 0) * TAU; ftC = bearWalk(MC1, n, QC, 0.8, true, true, bbC1); }
          else if (mode === 'slide') ftC = bearSlide(MC1, n, QC, wig, bbC1);
          else ftC = bearWalk(MC1, n, QC, mode === 'stop' ? 0 : mode === 'gallop' ? t * 13 : phM * 1.7 + 1, true, mode === 'stop', bbC1);
          // Prismatic caustic reflection on ice floor
          pbShadow(d, n, MM, myG, 0.65, CP.fl[0], bbM);
          pbShadow(d, n, MC1, cubG, 0.65, CP.fl[0], bbC1);
          drawCrystalBear(MM, bbM, QM, ftM, t, beamX);
          drawCrystalBear(MC1, bbC1, QC, ftC, t, beamX);
          // Drifting diamond shards / tap shatter
          if (refK === 'Prism Shards') {
            for (let k = 0; k < 12; k++) {
              const sx = Math.round(((K.hash(k, 2) * n + t * (1.2 + (k & 3) * 0.5)) % n)), sy = Math.round(((K.hash(k, 4) * n + Math.sin(t * 2 + k) * 2 + n) % n));
              const gl = ((Math.floor(t * 5) + k) % 4) === 0;
              put(g, sx, sy, gl ? CP.facets[4] : CP.caust[k % 3]);
            }
          }
          if (since >= 0 && since < 1.1 && tapX >= 0) {
            for (let k = 0; k < 12; k++) {
              const ang = k / 12 * TAU, rad = 1.5 + since * 12;
              put(g, Math.round(tapX + Math.cos(ang) * rad), Math.round(tapY + Math.sin(ang) * rad), k % 3 === 0 ? CP.facets[4] : CP.caust[k % 3]);
            }
          }
          if (drag) { put(g, dxp, dyp, CP.facets[4]); put(g, dxp - 1, dyp, CP.caust[0]); put(g, dxp + 1, dyp, CP.caust[2]); put(g, dxp, dyp - 1, CP.caust[1]); put(g, dxp, dyp + 1, CP.caust[1]); }
        };
      }

      // ======================== STANDARD POLAR BEAR ========================
      const rf = rareOf(g, 'Polar Bear', 'Nacreous Clouds', 'Breaching Narwhal');
      const E = extraOf(g, 'Polar Bear');
      const iceTintK = g.home ? 'Glacier Ice' : wpick(E, [['Glacier Ice', 26], ['Cobalt Shelf', 20], ['Rose Snow', 20], ['Mint Glacier', 18], ['Silver Frost', 16]]);
      const signK = g.home ? 'Open Horizon' : wpick(E, [['Open Horizon', 26], ['Inukshuk', 20], ['Expedition Ship', 20], ['Ice Arch', 18], ['Flag Pole', 16]]);
      T(g, 'Light', sunK); T(g, 'Ice', iceK); T(g, 'Company', compK); T(g, 'Weather', weatherK);
      T(g, 'Ice Tint', iceTintK); T(g, 'Arctic Sign', signK); T(g, 'Rare Find', rf.label);
      const S0 = PB_SUN[sunK];
      const iceArr = iceTintK === 'Glacier Ice' ? S0.ice
        : S0.ice.map((c, idx) => mix(c, iceTintK === 'Cobalt Shelf' ? hx('#3c74c8') : iceTintK === 'Rose Snow' ? hx('#f2b4b8') : iceTintK === 'Mint Glacier' ? hx('#58c4c0') : hx('#e8eef8'), idx === 0 ? 0.2 : 0.36));
      const S = Object.assign({}, S0, { ice: iceArr }), ink = S.ink;
      const yHz = yHz0, sunX = sunX0, sunY = yHz - S.sunUp;
      const mx = mx0, myG = myG0, ms = ms0;
      const cubs = compK === 'Twins' ? 2 : 1;
      const cubX = clamp(mx + cubOffX, 7, n - 9), cubG = Math.min(n - 3, myG + (compK === 'Cub Ahead' ? 4 : 6)), cs = 0.5;
      // ---- Precompute static sky, sun/moon, halo, horizon/icebergs/glacier AND base sea-ice gradient into bg!
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      grad(B, 0, yHz, S.sky);
      if (S.night) {
        // Twinkling stars baked dim + animated bright subset later
        for (let k = 0; k < 24; k++) {
          const sx = Math.floor(K.hash(k, 17, yHz) * n), sy = Math.floor(K.hash(k, 23, yHz) * (yHz - 2));
          put(B, sx, sy, mix(S.sun[0], S.sky[2], 0.4));
        }
        K.glow(B, sunX, sunY, 14, S.glow, 4, 0.28);
        K.ell(B, sunX, sunY, 2.8, 2.8, S.sun[1]);
        K.ell(B, sunX + 1.1, sunY - 0.6, 2.2, 2.2, S.sky[2]);
      } else {
        K.glow(B, sunX, sunY, 22, S.glow, 6, 0.32);
        K.glow(B, sunX, sunY, 9, S.sun[0], 4, 0.5);
        K.ell(B, sunX, sunY, 3.6, 3.6, S.sun[1]); K.ell(B, sunX - 0.4, sunY - 0.4, 2.2, 2.2, S.sun[2]);
      }
      // Rare Sun Halo / Parhelia arc
      if (weatherK === 'Sun Halo') {
        const hr = 10;
        for (let a = -24; a <= 24; a++) {
          const ang = a / 24 * Math.PI, hx_ = Math.round(sunX + Math.cos(ang) * hr), hy_ = Math.round(sunY + Math.sin(ang) * hr * 0.85);
          if (hx_ >= 0 && hx_ < n && hy_ >= 0 && hy_ < yHz) bg[hy_ * n + hx_] = mix(bg[hy_ * n + hx_], S.sun[1], 0.35);
        }
        for (const side of [-1, 1]) {
          const px = Math.round(sunX + side * hr), py = Math.round(sunY);
          if (px >= 1 && px < n - 1 && py >= 1 && py < yHz) { put(B, px, py, S.sun[2]); put(B, px, py - 1, S.sun[0]); put(B, px, py + 1, S.sun[0]); }
        }
      }
      // Horizon silhouette based on Ice trait
      const hz = mix(S.ice[1], S.sky[S.sky.length - 1], 0.38);
      if (iceK === 'Icebergs') {
        for (const b of bergList) {
          const px = b.x + Math.round(b.w * b.peak);
          for (let y = Math.max(0, yHz - b.h); y < yHz; y++) {
            const u = (y - (yHz - b.h)) / b.h, x0 = Math.round(lerp(px, b.x, u)), x1 = Math.round(lerp(px, b.x + b.w, u));
            for (let x = Math.max(0, x0); x <= Math.min(n - 1, x1); x++) {
              bg[y * n + x] = x <= px ? mix(S.ice[0], S.sun[0], 0.32) : mix(S.ice[3], S.shade, 0.35);
            }
          }
        }
      } else if (iceK === 'Glacier Wall') {
        for (let x = 0; x < n; x++) {
          const h = 4 + ((x * 3 + Math.floor(ph0 * 5)) % 9 < 5 ? 2 : 0) + (x > 16 && x < 38 ? 2 : 0);
          const top = Math.max(1, yHz - h);
          bg[top * n + x] = S.ice[0];
          for (let y = top + 1; y < yHz; y++) bg[y * n + x] = (x % 6 === 0) ? S.shade : (x % 6 === 1 ? S.ice[1] : S.ice[2]);
        }
      } else {
        for (let x = 0; x < n; x++) {
          const top = yHz - Math.round(1 + 1.6 * Math.max(0, Math.sin(x * 0.21 + ph0)) + Math.max(0, Math.sin(x * 0.53 + ph0 * 2)));
          for (let y = top; y < yHz; y++) bg[y * n + x] = y === top ? mix(hz, S.sun[0], 0.45) : hz;
        }
      }
      // Precompute entire static sea-ice gradient + sun/moon glare into bg!
      for (let y = yHz; y < n; y++) {
        const u = (y - yHz) / (n - yHz), v = Math.pow(u, 0.7) * 5.6, k = Math.floor(v), fr = v - k;
        for (let x = 0; x < n; x++) {
          let c = S.ice[clamp(fr > 0.6 && (fr - 0.6) / 0.4 > X.dith4(x, y) ? k + 1 : k, 0, 5)];
          if (u < 0.32) { const gl = 1 - Math.abs(x - sunX) / 14 - u * 2.8; if (gl > 0) c = addL(c, S.glow, Math.ceil(gl * 3) / 3 * 0.18); }
          bg[y * n + x] = c;
        }
      }
      // Extra shown-only Arctic Sign landmark baked into bg (zero frame cost!)
      const signX = sunX > 24 ? 10 : 39;
      if (signK === 'Inukshuk') {
        const stD = mix(S.shade, ink, 0.4), stL = mix(S.ice[1], S.sun[0], 0.3);
        rect(B, signX - 1, yHz - 2, 1, 3, stD); rect(B, signX + 1, yHz - 2, 1, 3, stD); // legs
        rect(B, signX - 2, yHz - 4, 5, 2, stD); put(B, signX - 2, yHz - 4, stL); // wide arms
        rect(B, signX - 1, yHz - 6, 3, 2, stD); put(B, signX, yHz - 6, stL); // head stone
      } else if (signK === 'Expedition Ship') {
        const hull = mix(S.shade, ink, 0.5), sail = mix(S.ice[0], S.sun[0], 0.35);
        rect(B, signX - 4, yHz - 2, 9, 2, hull); put(B, signX - 5, yHz - 2, hull);
        for (let y = yHz - 9; y < yHz - 2; y++) { put(B, signX - 1, y, hull); put(B, signX + 2, y, hull); }
        rect(B, signX - 3, yHz - 7, 2, 4, sail); rect(B, signX, yHz - 8, 2, 4, sail);
      } else if (signK === 'Ice Arch') {
        for (let a = 0; a <= 16; a++) {
          const ang = Math.PI + (a / 16) * Math.PI;
          const ax = Math.round(signX + Math.cos(ang) * 5.5), ay = Math.round(yHz + 1 + Math.sin(ang) * 6.5);
          put(B, ax, ay, S.ice[0]); put(B, ax, ay + 1, S.ice[2]); put(B, ax + 1, ay + 1, S.shade);
        }
      } else if (signK === 'Flag Pole') {
        for (let y = yHz - 7; y <= yHz + 2; y++) put(B, signX, y, hx('#483834'));
        rect(B, signX + 1, yHz - 7, 4, 2, hx('#d83c34'));
        put(B, signX + 2, yHz - 7, hx('#ffe270'));
      }
      // Precompute fast moving sastrugi descriptors with pre-mixed colours
      const sastrugi = [];
      for (let y = yHz + 4; y < n; y += 2) {
        const u = (y - yHz) / (n - yHz), baseC = bg[y * n + 25];
        const hi = mix(baseC, S.sun[0], 0.3), sh = mix(baseC, S.shade, 0.34);
        const per = 14 + (y * 7) % 11, ln = Math.round(2 + u * 4.5), vel = 0.25 + u * 1.3;
        sastrugi.push({ y, per, ln, vel, hi, sh, off: (y * 31) % per });
      }
      const lead = iceK === 'Open Lead' ? { y: leadY, h: 3, x0: leadX0, x1: leadX1 } : null;
      const blocks = iceK === 'Pressure Ridge' ? blockList : [];
      const F = makeFlakes(R, n, weatherK === 'Snowfall' ? 32 : weatherK === 'Diamond Dust' ? 8 : 14, weatherK === 'Diamond Dust' ? 0.5 : 3.0);
      const drift = weatherK === 'Diamond Dust' ? 0 : weatherK === 'Snowfall' ? 0.6 : 1;
      const matsM = { 1: S.fur, 2: [S.fur[0], S.fur[0], S.fur[1], S.fur[2], S.fur[2]] };
      const noseC = mix(ink, S.fur[0], 0.22), flakeDim = mix(S.fur[3], S.sky[4], 0.3), driftHi = mix(S.ice[2], S.fur[3], 0.72), driftLo = mix(S.ice[3], S.fur[3], 0.42);
      const blkSh = mix(S.ice[3], S.shade, 0.32), blkBase = mix(S.ice[3], S.shade, 0.6);
      const lx = -1, ly = -(0.5 + S.sunUp * 0.05);
      // Night aurora palette (zero #1afe49!)
      const aurC1 = hx('#2ca8a0'), aurC2 = hx('#62dcc4'), aurC3 = hx('#866ad8');

      function face(Lr, Q, ft, big) {
        const [ex, ey] = tf(Q, ft.eye[0], ft.eye[1]), [nx, ny] = tf(Q, ft.nose[0], ft.nose[1]), [ax, ay] = tf(Q, ft.ear[0], ft.ear[1]);
        put(Lr, ex, ey, ink); put(Lr, nx, ny, noseC); put(Lr, nx - Q.f, ny, noseC);
        if (big) { put(Lr, nx, ny + 1, noseC); put(Lr, ex - Q.f, ey, ink); put(Lr, ex, ey - 1, S.fur[4]); }
        put(Lr, ax, ay, S.fur[1]);
      }
      let slideT = -99, tapX = -1, tapY = -1, gustDir = 0;
      return (t) => {
        for (const tp of g.input.taps()) {
          if (t - slideT > 0.3) slideT = t;
          tapX = (flip ? 1 - tp.x : tp.x) * n;
          tapY = tp.y * n;
        }
        const drag = g.input.down && g.input.inside;
        const dxp = (flip ? 1 - g.input.x : g.input.x) * n, dyp = g.input.y * n;
        gustDir = drag ? clamp((dxp - 25) * 0.14, -3.5, 3.5) : 0;
        const dist = speed * t;
        d.set(bg);
        // Aurora Night animated northern lights ribbon in sky
        if (S.night) {
          for (let x = 0; x < n; x++) {
            const w = Math.sin(x * 0.16 + t * 1.2 + gustDir * 0.4) * 2.4 + Math.cos(x * 0.09 - t * 0.7) * 1.4;
            const top = Math.max(1, Math.round(4 + w)), bot = Math.min(yHz - 2, top + 6);
            for (let y = top; y < bot; y++) {
              const u = (y - top) / (bot - top);
              d[y * n + x] = mix(d[y * n + x], u < 0.35 ? aurC3 : u < 0.75 ? aurC1 : aurC2, 0.42);
            }
          }
        }
        // Fast precomputed sastrugi streaks
        for (let i = 0; i < sastrugi.length; i++) {
          const s = sastrugi[i], row = s.y * n, sh = Math.floor(dist * s.vel) + s.off;
          let x = s.per - (sh % s.per); if (x === s.per) x = 0;
          for (; x < n; x += s.per) {
            d[row + x] = s.hi;
            for (let q = 1; q < s.ln && x + q < n; q++) d[row + x + q] = s.sh;
          }
        }
        // Open water lead with bobbing ringed seal
        if (lead) {
          const sh = Math.round(dist * 0.12);
          for (let y = lead.y; y < lead.y + lead.h; y++) {
            const row = y * n;
            for (let x = 0; x < n; x++) {
              const xx = x + sh, edge = Math.round(1.4 * Math.sin(xx * 0.28));
              const xm = ((xx - (lead.x0 + edge)) % 80 + 80) % 80;
              if (xm < lead.x1 - lead.x0) d[row + x] = Math.abs(x - sunX) < 3 && y === lead.y ? S.sun[1] : y === lead.y ? S.sky[S.sky.length - 3] : S.sky[1];
            }
          }
          // Cute peeking seal head bobbing in the lead!
          const sx = Math.round(12 + Math.sin(t * 0.4) * 4), bob = Math.sin(t * 2.2) > 0.2 ? 1 : 0;
          put(g, sx, lead.y + 1 - bob, S.shade); put(g, sx + 1, lead.y + 1 - bob, S.fur[1]); put(g, sx, lead.y - bob, ink);
          put(g, sx - 2, lead.y + 1, S.ice[0]); put(g, sx + 2, lead.y + 1, S.ice[0]);
        }
        // Pressure ridge blocks
        for (let i = 0; i < blocks.length; i++) {
          const b = blocks[i], bx = Math.round(((b.x - dist * b.z * 0.6) % 90 + 90) % 90) - 20;
          const base = Math.round(yHz + 1 + b.z * 11), w = Math.max(2, Math.round(b.w * (0.5 + b.z))), h = Math.max(1, Math.round(b.h * (0.5 + b.z)));
          for (let y = Math.max(0, base - h); y < base; y++) {
            const dy = y - (base - h), row = y * n;
            for (let x = Math.max(0, bx); x < Math.min(n, bx + w); x++) d[row + x] = dy < 1 ? S.ice[0] : (x - bx) < dy * 0.6 + 1 ? S.ice[1] : blkSh;
          }
          for (let x = Math.max(0, bx); x < Math.min(n, bx + w + 3); x++) if (base < n) d[base * n + x] = blkBase;
        }
        // Wheeling arctic terns overhead (chase company)
        if (compK === 'With Terns') {
          for (let k = 0; k < 2; k++) {
            const tx = Math.round(((t * (5 + k * 2) + k * 24) % (n + 10)) - 5);
            const ty = Math.round(5 + k * 4 + Math.sin(t * 3.5 + k * 2) * 1.8), fl = Math.sin(t * 9 + k * 3) > 0 ? -1 : 1;
            put(g, tx, ty, S.fur[4]); put(g, tx - 1, ty + fl, S.fur[3]); put(g, tx + 1, ty + fl, S.fur[3]); put(g, tx + 2, ty, S.sun[0]);
          }
        }
        // ---- The Bears (fast bbox masks + paint + shadow + commit)
        MM.fill(0); resetBB(bbM);
        const phM = dist / stride * TAU, headLift = t - slideT < 1.3 ? 1.6 : (drag ? 1.0 : 0);
        const QM = { x: mx, y: myG, a: 0, s: ms, f: 1 };
        const ftM = bearWalk(MM, n, QM, phM, false, false, bbM, headLift);
        const cubsNow = [];
        for (let c = 0; c < cubs; c++) {
          const ct = ((t + cubOff + (c ? twinsOff : 0)) % cubPer + cubPer) % cubPer, st = cubState(ct);
          const since = t - slideT;
          let mode = st.m, rel = st.rel, extra = 0, wig = 0;
          if (since >= 0 && since < 1.6) { mode = 'slide'; extra = 13 * (1 - (1 - since / 1.6) ** 2); wig = Math.sin(since * 9); }
          else if (since >= 1.6 && since < 4.5) extra = 13 * (1 - ease((since - 1.6) / 2.9));
          else if (drag) { mode = 'gallop'; extra = clamp(dxp - cubX, -8, 15) * 0.65; }
          if (mode === 'slide' && since < 0.22) mode = 'gallop';
          const cx0 = cubX + (c ? twinsDx : 0), gy = cubG - (c ? 2 : 0);
          cubsNow.push({ mode, x: clamp(cx0 + rel + extra, 4, n - 5), gy, ct, u: st.u || 0, wig, since, c, M: c === 0 ? MC1 : MC2, bb: c === 0 ? bbC1 : bbC2 });
        }
        cubsNow.sort((a, b) => a.gy - b.gy);
        pbShadow(d, n, MM, myG, 0.9, S.shade, bbM);
        for (let i = 0; i < cubsNow.length; i++) {
          const cb = cubsNow[i];
          cb.M.fill(0); resetBB(cb.bb);
          const Q = { x: cb.x, y: cb.gy, a: 0, s: cs, f: 1 };
          let ft;
          if (cb.mode === 'ball') { const hop = Math.sin(cb.u * Math.PI) * 4; Q.oy = 12; Q.y = cb.gy - 12 * cs - hop; Q.a = ease(cb.u) * TAU; ft = bearWalk(cb.M, n, Q, 0.8, true, true, cb.bb); }
          else if (cb.mode === 'slide') ft = bearSlide(cb.M, n, Q, cb.wig, cb.bb);
          else { const ph = cb.mode === 'stop' ? 0 : cb.mode === 'gallop' ? t * 13 : phM * 1.7 + 1; ft = bearWalk(cb.M, n, Q, ph, true, cb.mode === 'stop', cb.bb); }
          pbShadow(d, n, cb.M, cb.gy, 0.9, S.shade, cb.bb);
          cb.Q = Q; cb.ft = ft;
        }
        pbPaint(L, MM, matsM, lx, ly, bbM); face(L, QM, ftM, true); pbCommit(g, L, ink, bbM);
        // Warm breath puff from mother's nose (periodic or on tap!)
        const breathPhase = t - slideT < 1.2 ? (t - slideT) / 1.2 : ((t * 0.35) % 1);
        if (breathPhase < 0.55) {
          const [nx, ny] = tf(QM, ftM.nose[0], ftM.nose[1]), u = breathPhase / 0.55;
          put(g, Math.round(nx + 2 + u * 4), Math.round(ny - u * 3), S.fur[4]);
          if (u < 0.7) put(g, Math.round(nx + 3 + u * 3), Math.round(ny - 1 - u * 2), S.fur[3]);
        }
        for (let i = 0; i < cubsNow.length; i++) {
          const cb = cubsNow[i];
          pbPaint(L, cb.M, matsM, lx, ly, cb.bb); face(L, cb.Q, cb.ft, false); pbCommit(g, L, ink, cb.bb);
          if (cb.mode === 'slide' || cb.mode === 'ball') for (let k = 0; k < 10; k++) {
            const per = 0.5, age = ((t + K.hash(k, 3, cb.c) * per) % per) / per, front = cb.mode === 'slide';
            const ox = cb.x + (front ? 11 : 0), vx = front ? (4 + K.hash(k, 5) * 6) : -(3 + K.hash(k, 5) * 5), vy = -(3 + K.hash(k, 7) * 4);
            const px = Math.round(ox + vx * age), py = Math.round(cb.gy - 1 + vy * age + 7 * age * age);
            if (age < 0.85) { put(g, px, py, S.fur[4]); if (k % 3 === 0) put(g, px + 1, py, S.fur[2]); }
          }
        }
        // Snow drift streaks along ice
        if (drift) for (let k = 0; k < 12; k++) {
          const per = 3 + K.hash(k, 1) * 3, age = ((t + K.hash(k, 2) * per) % per) / per, yy = Math.round(lerp(yHz + 4, n - 1, K.hash(k, 4)));
          const x = Math.round(-8 + (n + 16) * age + gustDir * 3), ln = 2 + Math.round(K.hash(k, 6) * 3) + (yy > 36 ? 1 : 0), wob = Math.round(Math.sin(t * 2 + k) * 0.7);
          const yw = yy + wob;
          if (yw >= 0 && yw < n) for (let q = 0; q < ln; q++) { const xx = x + q; if (xx >= 0 && xx < n) d[yw * n + xx] = q === ln - 1 ? driftHi : driftLo; }
        }
        // Diamond dust sparkles
        if (weatherK === 'Diamond Dust') for (let k = 0; k < 16; k++) {
          const sp = Math.sin(t * 4.5 + k * 2.1);
          if (sp > 0.45) put(g, Math.floor(K.hash(k, 13) * n), Math.floor(K.hash(k, 19) * n), sp > 0.82 ? S.sun[2] : S.fur[4]);
        }
        // Falling flakes (steered by drag gust!)
        for (let i = 0; i < F.length; i++) {
          const f = F[i];
          const fy = ((f.y + f.v * (f.big ? 1.5 : 1) * t) % (n + 4) + n + 4) % (n + 4) - 2;
          const fx = ((f.x + (f.w + gustDir * 2.2) * t + Math.sin(t * 1.1 + f.sw) * 1.2) % n + n) % n;
          const ix = Math.floor(fx), iy = Math.floor(fy);
          put(g, ix, iy, f.big ? S.fur[4] : flakeDim);
          if (f.big) put(g, ix + 1, iy, S.fur[3]);
        }
        // Tap snowburst right at (tapX, tapY)
        const tapAge = t - slideT;
        if (tapAge >= 0 && tapAge < 0.9 && tapX >= 0) {
          for (let k = 0; k < 10; k++) {
            const ang = k / 10 * TAU + K.hash(k, 9) * 0.4, rad = 1.5 + tapAge * 10;
            const px = Math.round(tapX + Math.cos(ang) * rad), py = Math.round(tapY + Math.sin(ang) * rad + tapAge * tapAge * 4);
            put(g, px, py, k & 1 ? S.fur[4] : S.sun[1]);
          }
        }
        // Drag swirling snow-gust ribbon right under cursor
        if (drag) {
          for (let k = -5; k <= 5; k++) {
            const px = Math.round(dxp + k * 1.3), py = Math.round(dyp + Math.sin(k * 0.7 + t * 10) * 1.8);
            put(g, px, py, Math.abs(k) < 2 ? S.sun[2] : S.fur[4]);
          }
        }
        // Rare Find bespoke additions (standard Polar Bear only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Nacreous Clouds: luminous iridescent mother-of-pearl polar ribbons rippling high in the arctic sky!
          const pA = hx('#56e4d8'), pB = hx('#f488c8'), pC = hx('#ffe884');
          for (let x = 3; x < n - 3; x++) {
            const wy = Math.round(5 + Math.sin(x * 0.18 + t * 1.4) * 2.2 + Math.cos(x * 0.09 - t * 0.8));
            if (wy >= 1 && wy < yHz - 4) {
              const col = ((x + Math.floor(t * 4)) % 9) < 3 ? pA : ((x + Math.floor(t * 4)) % 9) < 6 ? pB : pC;
              d[wy * n + x] = mix(d[wy * n + x], col, 0.62);
              d[(wy + 1) * n + x] = mix(d[(wy + 1) * n + x], pA, 0.34);
            }
          }
        } else if (rf.tier === 2) {
          // Secret · Breaching Narwhal: arctic narwhal surfacing from an open lead with its spiraled golden-ivory tusk!
          const nx = 40, ny = yHz + 5;
          // Dark open pool patch on right mid-floe
          for (let q = -4; q <= 4; q++) {
            put(g, nx + q, ny + 1, S.sky[1]);
            if (Math.abs(q) < 4) put(g, nx + q, ny + 2, S.sky[2]);
          }
          const bob = Math.sin(t * 2.4) > 0.25 ? -1 : 0;
          const nBody = hx('#3e5a74'), nSpot = hx('#c6d8e8'), tusk = hx('#fff2be');
          // Rounded mottled narwhal head & back
          rect(g, nx - 2, ny - 1 + bob, 4, 2, nBody);
          put(g, nx - 1, ny - 1 + bob, nSpot); put(g, nx + 1, ny + bob, nSpot);
          put(g, nx + 1, ny - 1 + bob, ink); // bright eye
          // Long diagonal spiraled ivory tusk pointing skyward!
          for (let q = 1; q <= 5; q++) put(g, nx + 1 + q, ny - 1 - q + bob, (q & 1) ? tusk : hx('#e0c480'));
          // Tiny splash glint
          if (Math.sin(t * 5) > 0) { put(g, nx - 3, ny + bob, S.ice[0]); put(g, nx + 3, ny + bob, S.ice[0]); }
        }
        if (flip) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
      };
    },
  });

  // ---------------------------------------------------------------- Arctic Fox
  const AF_LIGHT = {
    Dawn: { sky: pal(['#3a3c7e', '#524c8e', '#6e5c9a', '#92709e', '#ba869c', '#dca098', '#f0bc9c']), sun: hx('#ffd6a8'), glow: hx('#ffa880'),
      trees: pal(['#202048', '#2e2c5a', '#483a6a']), snow: pal(['#e8c8c0', '#c8b0c4', '#a89cc0', '#8e8ab6', '#7a7aac', '#6a6ca2']), shade: hx('#575c9a'), sunUp: 6 },
    Morning: { sky: pal(['#3c64a8', '#4a74b4', '#5e86c0', '#7698ca', '#90acd4', '#aec0dc', '#cad2e2']), sun: hx('#fff0cc'), glow: hx('#ffe2a8'),
      trees: pal(['#1a2c44', '#233a54', '#2e4a64']), snow: pal(['#f0ecee', '#d2d6e6', '#b4bed8', '#9aa8cc', '#8494c0', '#7282b2']), shade: hx('#5868a4'), sunUp: 14 },
    Overcast: { sky: pal(['#5e6884', '#68728e', '#747e98', '#808aa2', '#8e96ac', '#9ca2b4', '#aaaebc']), sun: hx('#d8d8e0'), glow: hx('#c8c8d4'),
      trees: pal(['#262c3e', '#30384c', '#3c445a']), snow: pal(['#c8ccd8', '#b4bacc', '#a0a8c0', '#8e96b4', '#7e86a8', '#70789c']), shade: hx('#646c94'), sunUp: -99 },
    Dusk: { sky: pal(['#1c1c4a', '#2a265c', '#3c306c', '#563c7a', '#764a84', '#9a5c88', '#c0748c']), sun: hx('#ffb49c'), glow: hx('#f08888'),
      trees: pal(['#141432', '#1c1c40', '#26244e']), snow: pal(['#c6a0b4', '#a68eae', '#8a7ea8', '#7472a0', '#626496', '#525888']), shade: hx('#40467e'), sunUp: 2 },
  };
  const AF_COAT = {
    White: pal(['#5a5c92', '#9898c0', '#d4d2e2', '#f8ecdf', '#fffaf2']),
  };
  // the fox facing right, origin at the middle of its body, paws at y = 8 standing. tilt: the head's cock; ta: the
  // tail's lift (0 level, + up); legs: each foot's offset from its shoulder or hip
  function fox(M, n, Q, tilt, ta, legs) {
    const hp = [9.6, -4.6], hr = (px, py) => { const c = Math.cos(tilt), s = Math.sin(tilt), dx = px - hp[0], dy = py - hp[1]; return [hp[0] + dx * c - dy * s, hp[1] + dx * s + dy * c]; };
    const ho = (cx, cy, rx, ry, a, id) => { const [x, y] = hr(cx, cy); oval(M, n, Q, x, y, rx, ry, a + tilt, id); };
    const leg = (sx, sy, ft, r, id) => { const fx = sx + ft[0], fy = sy + ft[1]; limb(M, n, Q, sx, sy, fx, fy - 0.6, r, id); oval(M, n, Q, fx + 0.6, fy - 0.4, 1.5, 0.9, 0, id); };
    // far legs (in shade) behind the body
    leg(5, 1.6, legs.ff, 1.15, 2);
    leg(-6, 1.4, legs.hf, 1.25, 2);
    // the tail: a long full brush from the rump with a rounded tip
    const ca = Math.cos(ta), sa = Math.sin(ta), tb = [-8.4, -1.2];
    oval(M, n, Q, tb[0] - 7.4 * ca, tb[1] - 7.4 * sa, 7.4, 3.3, ta, 3);
    oval(M, n, Q, tb[0] - 12.2 * ca + 0.3 * sa, tb[1] - 12.2 * sa + 0.4, 3.4, 3, ta - 0.2, 3);
    // a compact body: rump, barrel, chest
    oval(M, n, Q, -4.6, -0.3, 4.5, 4.5, 0, 1);
    oval(M, n, Q, 0, 0, 6.4, 4.5, 0, 1);
    oval(M, n, Q, 4.6, 0.3, 4.2, 4.6, 0, 1);
    // a short thick neck, a round head with a cheek ruff, a pointed muzzle and small rounded ears
    oval(M, n, Q, 7.4, -2.4, 3, 3.2, -0.5, 1);
    ho(9.6, -4.8, 3.5, 3.2, 0, 4);
    ho(8.8, -3.3, 2.7, 2.4, 0, 4);
    ho(14, -3.6, 3.2, 1.5, 0.2, 4);
    ho(16.6, -3, 1.2, 1, 0.2, 4);
    ho(8.1, -8, 1.3, 1.9, -0.35, 4);
    ho(11, -8.2, 1.3, 1.9, 0.25, 4);
    // near legs over the body
    leg(6.4, 2, legs.fn, 1.2, 1);
    leg(-4.4, 1.8, legs.hn, 1.35, 1);
    return { eye: hr(11.4, -5.4), nose: hr(17.4, -2.9), ear: hr(8.1, -7.9), ear2: hr(11, -8.1) };
  }
  // light the fox from (lx, ly): a bright rim and a cream band on the edges facing the sun, the underside two steps
  // down (darker than the snow it stands on), the far legs in shade
  function foxPaint(L, M, CO, lx, ly) {
    const { n, d } = L, ln = Math.hypot(lx, ly) || 1, o = [1, 2, 3].map(k => [Math.round(lx / ln * k), Math.round(ly / ln * k)]);
    // the head (4) lights as one piece with the body (1) but keeps its face bright: only its chin is shaded
    const grp = m => m === 4 ? 1 : m, out = (x, y, m) => x >= 0 && y >= 0 && x < n && y < n && grp(M[y * n + x]) !== m, belly = mix(CO[1], CO[2], 0.5);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const m0 = M[y * n + x], m = grp(m0);
      if (!m0) continue;
      let kt = 9;
      for (let k = 0; k < 3; k++) if (out(x + o[k][0], y + o[k][1], m)) { kt = k + 1; break; }
      const kb = out(x, y + 1, m) ? 1 : out(x, y + 2, m) ? 2 : 9, ka = out(x - o[0][0], y - o[0][1], m);
      d[y * n + x] = m0 === 4 ? (kt === 1 ? CO[4] : kb === 1 ? belly : kt <= 2 ? CO[3] : CO[2]) : m === 2 ? (kt === 1 ? belly : CO[1]) : kt === 1 ? CO[4] : kb <= 2 ? CO[1] : kt <= 3 ? CO[3] : ka || out(x, y + 3, m) ? belly : CO[2];
    }
  }
  const lerpLegs = (A, B, u) => { const o = {}; for (const k in A) o[k] = [lerp(A[k][0], B[k][0], u), lerp(A[k][1], B[k][1], u)]; return o; };

  // ---------------------------------------------------------------- Ice Fishing
  const IF_SKY = {
    Gold: { sky: pal(['#40508a', '#52609a', '#6a70a4', '#8a80a8', '#b092a4', '#d8a89c', '#f2c49a']), sun: pal(['#ffcc80', '#ffe6b0', '#fffaea']), glow: hx('#ffb070'),
      far: pal(['#3a3a6a', '#4a4878']), ice: pal(['#e8d0c4', '#cabcc8', '#acaac6', '#9498bc', '#8086b0', '#6e76a4']), shade: hx('#5a6098'), sunUp: 6, night: false, snow: false },
    'Rose Dusk': { sky: pal(['#26245c', '#363270', '#4e4084', '#6c4e8e', '#926092', '#b87694', '#dc9696']), sun: pal(['#ffa898', '#ffcab4', '#ffeadc']), glow: hx('#f08a8a'),
      far: pal(['#22224c', '#32305e']), ice: pal(['#d4aab8', '#b496b4', '#987eaa', '#827aa2', '#6e6c98', '#5c5e8c']), shade: hx('#464a82'), sunUp: 2, night: false, snow: false },
    'Bright Day': { sky: pal(['#3864ae', '#4672b8', '#5884c2', '#6e96ca', '#88aad4', '#a6bede', '#c6d4e6']), sun: pal(['#ffeecc', '#fff8e4', '#fffdf6']), glow: hx('#fff0c8'),
      far: pal(['#253a5a', '#324c6e']), ice: pal(['#f0eef2', '#d4dae8', '#b6c2dc', '#9eaed0', '#8898c4', '#7484b6']), shade: hx('#5a6ca8'), sunUp: 11, night: false, snow: false },
    'Aurora Night': { sky: pal(['#080d22', '#0e1634', '#162248', '#1e2e5c', '#263a6c', '#30487c', '#3c568c']), sun: pal(['#c8dcf6', '#e4eefc', '#f8fbff']), glow: hx('#6698cc'),
      far: pal(['#101830', '#1c2848']), ice: pal(['#7e96be', '#667eaa', '#526a96', '#405684', '#324470', '#26345e']), shade: hx('#1a2448'), sunUp: 10, night: true, snow: false },
    'Snowy Grey': { sky: pal(['#56607e', '#626c8a', '#6e7894', '#7c849e', '#8a90a8', '#9a9eb2', '#a8aabc']), sun: pal(['#d0d0dc', '#e0e0e8', '#eeeef2']), glow: hx('#c8c8d8'),
      far: pal(['#2c3246', '#383e54']), ice: pal(['#c8ccd8', '#b4bacc', '#a2a8c0', '#9098b4', '#8088a8', '#70789c']), shade: hx('#5c6490'), sunUp: -99, night: false, snow: true },
  };
  const IF_HUT = { Red: pal(['#4a1a22', '#7a2a2c', '#a83c34', '#cc5a44']), Ochre: pal(['#4a3018', '#7a5424', '#a87a30', '#cc9e44']), Green: pal(['#16302a', '#22503c', '#2e7050', '#4a926a']), Blue: pal(['#1a2448', '#26386e', '#34508e', '#4c6eae']) };
  const IF_COAT = { Orange: pal(['#5a2412', '#a0441c', '#e0702c', '#f89a4c']), Blue: pal(['#16224a', '#22387a', '#3256aa', '#5078c8']), Green: pal(['#1a3a22', '#2a5a30', '#3e8040', '#62a45a']), Red: pal(['#4a1420', '#8a2030', '#c03438', '#e05e4c']) };
  const IF_FISH_PAL = {
    Perch: { d: hx('#3a5436'), b: hx('#9aa862'), w: hx('#e8e4c8'), s: hx('#263624'), t: hx('#e8743a') },
    'Arctic Char': { d: hx('#2c445c'), b: hx('#6688a4'), w: hx('#e85c4a'), s: hx('#1e3044'), t: hx('#f49a70') },
    'Northern Pike': { d: hx('#284638'), b: hx('#52805e'), w: hx('#dce2b6'), s: hx('#1c3228'), t: hx('#c89c4a') },
    'Golden Trout': { d: hx('#8a4e16'), b: hx('#e0a030'), w: hx('#fff0a8'), s: hx('#5e3210'), t: hx('#f26838') },
  };
  const IF_MAN = K.spr([
    '......pp.......',
    '.....pppp......',
    '.....hhhhH.....',
    '....hhhhhhH....',
    '...hhhhhhhhH...',
    '...kkkkkkkkkk..',
    '...ffffffkkkk..',
    '..eefffffkkkk..',
    '..ffffffkkkk...',
    '...fffffkkk....',
    '...sssssssSS...',
    '..ccsssssccCC..',
    '.ccccccccccCCC.',
    'gcccccccccccCC.',
    'gg..cccccccCCC.',
    '....cccccccCCC.',
    '..lllllllllCCC.',
    '.lllllllllluuu.',
    'll.....lluuuuu.',
    'BB......uuuuuu.',
    'BB......uuuuuu.',
    'BBB.....uuuuuu.',
  ]);
  const IF_FISH = [K.spr(['.dd.', 'dbwd', 'sbws', 'dbwt', 'sbwd', '.bw.', '.sw.', 'tt.t', 't..t']), K.spr(['.dd.', 'dbwd', 'sbws', 'tbwd', 'sbwd', '.bw.', '.ws.', '.t.tt', '.t..t'])];
  // Blit sprite with optional horizontal flip
  function blitFlip(L, spr, x, y, cols, fl) {
    const h = spr.h, w = spr.w, c = spr.c;
    for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      const ch = c[r * w + (fl ? w - 1 - q : q)];
      if (ch && ch !== 46) put(L, x + q, y + r, cols[String.fromCharCode(ch)]);
    }
  }
  add({
    name: 'Ice Fishing', countTraits: ["Sky","Gear Trim","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to hook a live fish in a splash of icy droplets; hold and drag to jig the rod, sway the line, and steer the wind.',
    recipe: 'Someone ice fishing on a frozen northern lake across different shelters and hours — a painted shanty, glowing canvas tent, tip-up sled camp, or pine cove under gold sun, rose dusk, or aurora nights. Tap to hook a live flapping fish in a burst of icy water droplets; hold and drag to jig the rod, sway the line, and steer the breeze. In homage to the Through the Ice collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Ice Fishing', ['Under-Ice World', 'Supernova Cast', 'Titanium Icebore']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      // Standard rolls (always drawn from R consistently)
      const skyK = wchoose(R, g, 'Gold', [['Gold', 22], ['Rose Dusk', 22], ['Bright Day', 20], ['Aurora Night', 20], ['Snowy Grey', 16]]);
      const setupK = wchoose(R, g, 'Wooden Hut', [['Wooden Hut', 28], ['Canvas Tent', 26], ['Tip-Up Camp', 24], ['Pine Cove', 22]]);
      const shoreK = wchoose(R, g, 'Pines', [['Pines', 28], ['Mountains', 26], ['Village', 24], ['Beacon', 22]]);
      const catchK = wchoose(R, g, 'Perch', [['Perch', 42], ['Arctic Char', 28], ['Northern Pike', 18], ['Golden Trout', 12]]);
      const hutK = choose(R, g, 'Red', Object.keys(IF_HUT));
      const coatK = choose(R, g, 'Orange', Object.keys(IF_COAT));
      const HATS = [pal(['#1e2e5a', '#2e4a8a', '#e8dcc8']), pal(['#1e4a5a', '#2e7484', '#f0e8d8']), pal(['#5a4a1a', '#9a7e2a', '#f0e8d8']), pal(['#3a2a5a', '#5a4688', '#f0d8c8'])];
      const hat = g.home ? HATS[0] : R.pick(HATS);
      const yHz0 = g.home ? 21 : R.int(19, 23), ph = R.range(0, TAU);
      const catchAt = g.home ? 7.5 : R.range(5.5, 9), catchEvery = g.home ? 1 : R.pick([1, 1, 2]);
      const villXs = [Math.round(R.range(20, 28)), Math.round(R.range(31, 38)), Math.round(R.range(40, 46))];
      const crackSeed = [R.range(4, 44), R.range(4, 44), R.range(1.5, 2.8) * (R.bool() ? 1 : -1), R.range(1.5, 2.8) * (R.bool() ? 1 : -1)];
      const L = K.layer(n), FL = K.layer(n);

      // ======================== LEGENDARY 0: UNDER-ICE WORLD ========================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const depK = wpick(LR, [['Glacier Teal', 38], ['Abyssal Glow', 34], ['Sunlit Kelp', 28]]);
        const lifeK = wpick(LR, [['Fish School', 38], ['Giant Sturgeon', 32], ['Ice Jellies', 30]]);
        const abvK = wpick(LR, [['Sunset Shanty', 55], ['Starry Tent', 45]]);
        T(g, 'Depths', depK); T(g, 'Life', lifeK); T(g, 'Above', abvK);
        const WP = {
          'Glacier Teal': { water: pal(['#1a5a78', '#144868', '#0e3656', '#0a2644', '#081a34']), shaft: hx('#7ce4f0'), ice: pal(['#e4f6ff', '#a8dcf0', '#64b0d4', '#3a84ae']), floor: hx('#0c1e34'), kelp: pal(['#1a4648', '#2c6c64']), lure: hx('#ffd860'), fish: [hx('#f28c44'), hx('#ffd470'), hx('#e46050')] },
          'Abyssal Glow': { water: pal(['#141e4c', '#10163e', '#0c1032', '#080c26', '#06081c']), shaft: hx('#7898f0'), ice: pal(['#cce0ff', '#86aee6', '#4e78be', '#2e508e']), floor: hx('#0a0c20'), kelp: pal(['#262458', '#443e88']), lure: hx('#78f4e8'), fish: [hx('#78e8f0'), hx('#c880f4'), hx('#ff94c2')] },
          'Sunlit Kelp': { water: pal(['#225e64', '#1a4c54', '#143a44', '#0e2a36', '#0a1e28']), shaft: hx('#ffe498'), ice: pal(['#f2f4e4', '#c2d8c8', '#82b0a8', '#4e8482']), floor: hx('#162624'), kelp: pal(['#2a5436', '#4a8048']), lure: hx('#ff9848'), fish: [hx('#f4c048'), hx('#e8703c'), hx('#98d084')] },
        }[depK];
        const iceY = 17, iceH = 4, holeX = LR.int(18, 30);
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Top 34%: snowy surface world above the ice
        const topSky = abvK === 'Starry Tent'
          ? pal(['#0a102a', '#121c40', '#1c2a58', '#2a3c70'])
          : pal(['#38467e', '#6a5e8e', '#b67e8c', '#f0b688']);
        grad(B, 0, iceY - 3, topSky);
        if (abvK === 'Starry Tent') {
          for (let k = 0; k < 14; k++) put(B, LR.int(1, n - 2), LR.int(1, iceY - 5), hx('#f4f2dc'));
          // Glowing canvas tent on left
          for (let r = 0; r < 6; r++) {
            const w = 1 + r * 2;
            rect(B, 8 - r, iceY - 9 + r, w, 1, r < 2 ? hx('#e6a048') : hx('#ffd078'));
            put(B, 8 - r, iceY - 9 + r, hx('#161830')); put(B, 8 + r, iceY - 9 + r, hx('#161830'));
          }
          rect(B, 7, iceY - 5, 3, 2, hx('#fff4c8'));
        } else {
          // Sun + cozy wooden shanty on left
          K.ell(B, 38, 6, 3, 3, hx('#ffe6a8'));
          rect(B, 3, iceY - 9, 9, 6, hx('#a83c34'));
          rect(B, 2, iceY - 11, 11, 2, hx('#e6e8f0'));
          rect(B, 5, iceY - 7, 3, 2, hx('#ffd070'));
          rect(B, 9, iceY - 13, 2, 3, hx('#302c3c'));
        }
        // Snow top crust & crisp miniature fisher sitting beside hole
        rect(B, 0, iceY - 3, n, 3, WP.ice[0]);
        const fx = holeX + 5;
        rect(B, fx + 1, iceY - 10, 4, 4, hx('#2a4884')); // hat
        rect(B, fx, iceY - 8, 2, 2, hx('#e0a480')); // face
        rect(B, fx + 1, iceY - 6, 5, 4, hx('#e06c2c')); // coat
        rect(B, fx + 2, iceY - 3, 4, 2, hx('#7c8698')); // bucket
        X.line(B, fx, iceY - 5, holeX, iceY - 7, hx('#302420')); // tiny rod
        // Thick beveled translucent ice slab cross-section
        for (let y = iceY; y < iceY + iceH; y++) {
          const c = WP.ice[y - iceY];
          for (let x = 0; x < n; x++) {
            if (Math.abs(x - holeX) < 3) continue;
            bg[y * n + x] = (Math.abs(x - holeX) === 3) ? WP.ice[0] : c;
          }
        }
        // Underwater abyss gradient
        grad(B, iceY + iceH, n, WP.water);
        // Cutaway hole channel through ice
        for (let y = iceY - 2; y < iceY + iceH; y++) for (let x = holeX - 2; x <= holeX + 2; x++) bg[y * n + x] = WP.water[0];
        // Lakebed rocks & kelp anchors
        for (let x = 0; x < n; x++) {
          const bh = 2 + Math.round(Math.sin(x * 0.25) * 1.4 + Math.cos(x * 0.52) * 0.8);
          for (let y = n - bh; y < n; y++) bg[y * n + x] = WP.floor;
        }
        const kelps = Array.from({ length: 6 }, (_, k) => ({ x: 4 + k * 8 + LR.int(-2, 2), h: LR.int(7, 14), ph: LR.range(0, TAU) }));
        const school = Array.from({ length: lifeK === 'Fish School' ? 6 : 4 }, (_, k) => ({
          x: LR.range(4, n - 4), y: LR.range(iceY + 8, n - 7), spd: LR.range(3.5, 7) * (k & 1 ? 1 : -1),
          col: WP.fish[k % WP.fish.length], ph: LR.range(0, TAU), sz: k === 0 ? 2 : 1
        }));
        const bubs = Array.from({ length: 10 }, (_, k) => ({ x: holeX + LR.range(-12, 12), ph: k / 10, spd: LR.range(4, 8) }));
        let biteT = -99, tapX = holeX, tapY = 34;
        return (t) => {
          for (const tp of g.input.taps()) { biteT = t; tapX = tp.x * n; tapY = tp.y * n; }
          const drag = g.input.down && g.input.inside, dxp = g.input.x * n, dyp = g.input.y * n;
          d.set(bg);
          // Diagonal sunlit/bioluminescent water shafts streaming through the ice hole!
          for (let y = iceY + iceH; y < n - 2; y++) {
            const spread = 2.5 + (y - iceY) * 0.36, sway = Math.sin(t * 1.4 + y * 0.12) * 0.8;
            for (let x = Math.max(0, Math.floor(holeX - spread + sway)); x <= Math.min(n - 1, Math.ceil(holeX + spread + sway)); x++) {
              const e = 1 - Math.abs(x - holeX - sway) / spread;
              if (e > 0.25) d[y * n + x] = mix(d[y * n + x], WP.shaft, e * 0.22);
            }
          }
          // Swaying underwater kelp
          for (const kp of kelps) for (let r = 0; r < kp.h; r++) {
            const wx = Math.round(kp.x + Math.sin(t * 1.8 + kp.ph + r * 0.4) * (r * 0.18));
            const wy = n - 2 - r;
            put(g, wx, wy, (r & 1) ? WP.kelp[1] : WP.kelp[0]);
            if (r > 2 && r % 3 === 0) put(g, wx + ((r & 2) ? 1 : -1), wy, WP.kelp[1]);
          }
          // Dangling fishing line & glowing lure (steered by drag, jerked by tap!)
          const biteAge = t - biteT, activeBite = biteAge >= 0 && biteAge < 2.8;
          const lureX = drag ? clamp(dxp, 6, n - 6) : holeX + Math.sin(t * 1.6) * 2.5;
          const lureY = drag ? clamp(dyp, iceY + 5, n - 6) : (activeBite ? lerp(35, iceY + 5, Math.sin(biteAge / 2.8 * Math.PI)) : 33 + Math.sin(t * 2.4) * 2.2);
          X.line(g, holeX, iceY - 7, holeX, iceY + 3, hx('#e6f4ff'));
          X.line(g, holeX, iceY + 3, lureX, lureY, hx('#a8d8ee'));
          // Glowing lure pulse
          const pulse = activeBite || drag || Math.sin(t * 5) > 0.2;
          put(g, lureX, lureY, WP.lure);
          put(g, lureX, lureY + 1, hx('#fff8dc'));
          if (pulse) {
            put(g, lureX - 1, lureY, mix(WP.lure, WP.shaft, 0.5));
            put(g, lureX + 1, lureY, mix(WP.lure, WP.shaft, 0.5));
            put(g, lureX, lureY - 1, WP.shaft);
          }
          // Underwater creatures based on Life trait!
          if (lifeK === 'Giant Sturgeon') {
            const sx = ((24 + t * 3.2) % (n + 20)) - 10, sy = 36 + Math.sin(t * 1.1) * 2.5;
            const fl = Math.sin(t * 5) * 1.2;
            K.ell(g, sx, sy, 8.5, 2.5, WP.fish[0]);
            K.ell(g, sx + 1, sy - 0.7, 6.5, 1.2, WP.fish[1]);
            K.ell(g, sx - 1, sy + 1.1, 5.5, 0.9, WP.shaft);
            // Dorsal fin & forked tail
            put(g, sx - 2, sy - 3, WP.fish[0]); put(g, sx - 3, sy - 3, WP.fish[1]);
            X.line(g, sx - 8, sy, sx - 12, sy - 2 + fl, WP.fish[0]);
            X.line(g, sx - 8, sy, sx - 12, sy + 2 + fl, WP.fish[0]);
            put(g, sx + 6, sy - 1, hx('#0c1024'));
            // Escort little fish darting near lure
            for (let k = 0; k < 3; k++) {
              const fx_ = Math.round(lureX + Math.cos(t * 2 + k * 2.1) * (activeBite ? 4 : 9)), fy_ = Math.round(lureY + Math.sin(t * 2.5 + k * 2.1) * 4);
              put(g, fx_, fy_, WP.fish[2]); put(g, fx_ - 1, fy_, WP.fish[1]);
            }
          } else if (lifeK === 'Ice Jellies') {
            for (let k = 0; k < 4; k++) {
              const s = school[k], jx = Math.round(((s.x + t * s.spd * 0.45) % (n - 6) + (n - 6)) % (n - 6) + 3);
              const jy = Math.round(clamp(s.y + Math.sin(t * 2.2 + s.ph) * 3.5 + (drag ? (lureY - s.y) * 0.25 : 0), iceY + 6, n - 8));
              const bell = Math.sin(t * 4 + s.ph) > 0 ? 1 : 0;
              rect(g, jx - 2, jy - 1, 5, 2, s.col); rect(g, jx - 1, jy - 2, 3, 1, hx('#f4f8ff'));
              put(g, jx - 1, jy + 1 + bell, s.col); put(g, jx + 1, jy + 1 + (1 - bell), s.col); put(g, jx, jy + 2 + bell, WP.shaft);
            }
          } else {
            // Darting school of colourful fish attracted to lure on tap/drag!
            for (let k = 0; k < school.length; k++) {
              const s = school[k];
              let fx_ = ((s.x + t * s.spd) % (n + 8) + (n + 8)) % (n + 8) - 4;
              let fy_ = s.y + Math.sin(t * 2.6 + s.ph) * 2.2;
              if (activeBite || drag) {
                const pull = activeBite ? 0.65 : 0.45;
                fx_ = lerp(fx_, lureX + Math.cos(k * 1.4 + t * 3) * 4, pull);
                fy_ = lerp(fy_, lureY + Math.sin(k * 1.4 + t * 3) * 3, pull);
              }
              const dir = (activeBite || drag) ? (lureX >= fx_ ? 1 : -1) : (s.spd > 0 ? 1 : -1);
              const ix = Math.round(fx_), iy = Math.round(fy_);
              put(g, ix, iy, s.col); put(g, ix + dir, iy, s.col); put(g, ix - dir, iy, WP.shaft);
              put(g, ix - dir * 2, iy + (((Math.floor(t * 8) + k) & 1) ? -1 : 1), s.col);
              put(g, ix + dir, iy - 1, hx('#fff8e0'));
            }
          }
          // Rising air bubbles + tap bubble burst
          for (const b of bubs) {
            const age = (t * 0.25 * b.spd / 5 + b.ph) % 1, by = Math.round(lerp(n - 3, iceY + 2, age)), bx = Math.round(b.x + Math.sin(age * 8 + b.ph * 9) * 1.2);
            put(g, bx, by, age > 0.7 ? hx('#f4fcff') : WP.shaft);
          }
          if (activeBite && biteAge < 1.1) {
            for (let k = 0; k < 10; k++) {
              const bx = Math.round(tapX + (K.hash(k, 3) - 0.5) * 14 * biteAge), by = Math.round(tapY - biteAge * 14 + (K.hash(k, 5) - 0.5) * 6);
              if (by > iceY) put(g, bx, by, hx('#f4fcff'));
            }
          }
        };
      }

      // ======================== LEGENDARY 1: SUPERNOVA CAST ========================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Magenta Gold', 38], ['Teal Pulsar', 34], ['Crimson Nova', 28]]);
        const remK = wpick(LR, [['Shock Ring', 36], ['Twin Filaments', 34], ['Eclipse Core', 30]]);
        const outK = wpick(LR, [['Obsidian Dome', 52], ['Star Shanty', 48]]);
        T(g, 'Nebula', nebK); T(g, 'Remnant', remK); T(g, 'Outpost', outK);
        const NP = {
          'Magenta Gold': {
            sky: pal(['#060516', '#0c0824', '#160d34', '#221244', '#301850']),
            mag: pal(['#4e1244', '#9a246a', '#e84492', '#ff8ec4', '#ffe6f4']),
            gold: pal(['#683014', '#c8641c', '#ffa838', '#ffe27e', '#fffad8']),
            teal: pal(['#0e3c4c', '#187e8e', '#30d4d4', '#8cf8ee', '#e8fffc']),
            ice: pal(['#2c1846', '#1e1234', '#130d26', '#0a081c']),
            suit: pal(['#161230', '#2a2252', '#4c3c7e']), ink: hx('#080618'),
          },
          'Teal Pulsar': {
            sky: pal(['#050a18', '#081228', '#0e1c3a', '#14284e', '#1c3662']),
            mag: pal(['#3e1854', '#8230a4', '#cc56ec', '#f2a0ff', '#fceaff']),
            gold: pal(['#643414', '#c66e20', '#ffb242', '#ffe686', '#fffbe0']),
            teal: pal(['#0c4654', '#189aa8', '#38e6e2', '#98fcf4', '#ecfffe']),
            ice: pal(['#162e4e', '#10203a', '#0b162a', '#070e1e']),
            suit: pal(['#101a34', '#1e325c', '#36548a']), ink: hx('#060a18'),
          },
          'Crimson Nova': {
            sky: pal(['#0c0514', '#160822', '#240c32', '#341242', '#44184e']),
            mag: pal(['#5e122c', '#b8224a', '#f6426c', '#ff90a8', '#ffe6ee']),
            gold: pal(['#703410', '#d26e1c', '#ffb038', '#ffe682', '#fffad8']),
            teal: pal(['#10404c', '#208c96', '#42deda', '#9afaf4', '#ecfffe']),
            ice: pal(['#32143a', '#220e2a', '#160a1e', '#0e0616']),
            suit: pal(['#1c102a', '#341e4c', '#5a3476']), ink: hx('#0a0514'),
          },
        }[nebK];
        const yHz = 24, novaX = LR.int(17, 34), novaY = 11;
        const manX = 27, manY = 25, holeX = 17, holeY = 44, hutX = 3, hutY = 28;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        grad(B, 0, yHz, NP.sky);
        grad(B, yHz, n, NP.ice);
        // Precompute expanding Supernova Filament Cloud sweeping across the cosmic sky!
        for (let y = 0; y < yHz; y++) for (let x = 0; x < n; x++) {
          const dx = x - novaX, dy = (y - novaY) * 1.15, r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
          if (remK === 'Shock Ring') {
            // Sweeping luminous asymmetric supernova shell + spiral plasma tendrils in magenta-gold & teal
            const sp = Math.sin(ang * 3 - r * 0.32) * 1.6 + Math.cos(ang * 2 + r * 0.22) * 1.2;
            const outer = Math.abs(r - (11.5 + sp * 1.2));
            const mid = Math.abs(r - (6.8 - sp * 0.7));
            const wisp = Math.abs(Math.sin(ang * 2.5 - r * 0.24));
            const isTeal = Math.sin(ang * 2 + r * 0.16) > 0.25;
            if (mid < 1.35) bg[y * n + x] = mid < 0.65 ? NP.gold[3] : (isTeal ? NP.teal[2] : NP.mag[3]);
            else if (outer < 1.65) bg[y * n + x] = isTeal ? (outer < 0.75 ? NP.teal[3] : NP.teal[2]) : (outer < 0.75 ? NP.mag[3] : NP.mag[2]);
            else if (r > 4 && r < 22 && wisp < 0.18) bg[y * n + x] = isTeal ? NP.teal[1] : NP.mag[1];
            else if (outer < 3.4 && X.dith4(x, y) < (3.4 - outer) / 2.2) bg[y * n + x] = isTeal ? NP.teal[1] : NP.mag[1];
            else if (r < 6.2 && X.dith4(x, y) < (6.2 - r) / 6.5) bg[y * n + x] = NP.gold[1];
          } else if (remK === 'Twin Filaments') {
            const u = (x - novaX) * 0.13, curve1 = novaY + Math.sin(u) * 5.6 - u * 0.55;
            const curve2 = novaY - Math.sin(u + 0.85) * 5.0 + u * 0.48;
            const d1 = Math.abs(y - curve1), d2 = Math.abs(y - curve2);
            if (d1 < 1.45) bg[y * n + x] = d1 < 0.65 ? NP.gold[3] : NP.mag[2];
            else if (d1 < 3.2 && X.dith4(x, y) < (3.2 - d1) / 2.0) bg[y * n + x] = NP.mag[1];
            if (d2 < 1.35) bg[y * n + x] = d2 < 0.6 ? NP.teal[3] : NP.teal[2];
            else if (d2 < 3.0 && X.dith4(x, y) < (3.0 - d2) / 2.0) bg[y * n + x] = mix(bg[y * n + x], NP.teal[1], 0.78);
          } else {
            // Eclipse Core: dramatic dark singularity with blazing gold-magenta accretion halo + sweeping plasma tendrils
            const jet = Math.abs(dx * 0.78 - dy * 0.62);
            const arm = Math.abs(Math.sin(ang * 2 - r * 0.25));
            if (r > 5.0 && jet < 1.35 + (r - 5.0) * 0.08) bg[y * n + x] = jet < 0.6 ? NP.teal[3] : NP.teal[1];
            else if (r > 7.0 && r < 20 && arm < 0.15) bg[y * n + x] = (dx * dy > 0) ? NP.mag[1] : NP.teal[1];
            const halo = Math.abs(r - 5.4);
            if (halo < 1.4) bg[y * n + x] = halo < 0.65 ? NP.gold[4] : NP.mag[3];
            else if (halo < 3.0 && r > 5.0 && X.dith4(x, y) < (3.0 - halo) / 1.8) bg[y * n + x] = NP.mag[1];
          }
        }
        // Central supernova star or dark eclipse singularity
        if (remK === 'Eclipse Core') {
          K.ell(B, novaX, novaY, 4.1, 4.1, NP.ink);
          K.ell(B, novaX, novaY, 3.3, 3.3, NP.sky[0]);
        } else {
          K.glow(B, novaX, novaY, 7, NP.gold[2], 3, 0.38);
          K.ell(B, novaX, novaY, 2.2, 2.2, NP.gold[4]);
          X.line(B, novaX - 6, novaY, novaX + 6, novaY, NP.gold[3]);
          X.line(B, novaX, novaY - 5, novaX, novaY + 5, NP.gold[3]);
          put(B, novaX, novaY, NP.gold[4]);
        }
        // Distant jagged obsidian mountain silhouettes rim-lit in supernova gold & teal
        for (let x = 0; x < n; x++) {
          const h = Math.round(1 + 3.2 * Math.max(0, Math.sin(x * 0.16 + ph)) + 1.8 * Math.max(0, Math.cos(x * 0.34)));
          const top = yHz - h;
          put(B, x, top, Math.abs(x - novaX) < 12 ? NP.gold[3] : NP.teal[2]);
          for (let y = top + 1; y < yHz; y++) bg[y * n + x] = NP.ink;
        }
        // Glassy mirror star-ice horizontal reflections of supernova filaments
        for (let y = yHz; y < n; y++) {
          const u = (y - yHz) / (n - yHz), halfW = 10 + u * 11;
          const wave = Math.sin(y * 1.15) * 2.4;
          if ((y & 1) === 0) for (let x = 0; x < n; x++) {
            const dx = Math.abs(x - (novaX + wave));
            if (dx < halfW) {
              const e = (1 - dx / halfW) * (0.48 - u * 0.22);
              const rc = dx < 3.5 ? NP.gold[3] : (x < novaX ? NP.mag[2] : NP.teal[2]);
              bg[y * n + x] = mix(bg[y * n + x], rc, e);
            }
          }
        }
        // Glowing astral cracks radiating from the rift hole
        X.line(B, holeX - 5, holeY, 2, yHz + 8, NP.teal[1]);
        X.line(B, holeX + 5, holeY - 1, 36, yHz + 6, NP.mag[1]);
        X.line(B, holeX - 2, holeY + 3, 8, n - 1, NP.gold[1]);
        // Cosmic Outpost on left ice bank
        const H_ = K.layer(n);
        if (outK === 'Obsidian Dome') {
          K.ell(H_, hutX + 6, hutY + 7, 6.2, 6.2, NP.suit[2]);
          K.ell(H_, hutX + 5, hutY + 7, 4.8, 5.2, NP.suit[1]);
          rect(H_, hutX, hutY + 7, 13, 5, NP.suit[1]);
          rect(H_, hutX, hutY + 11, 13, 1, NP.teal[2]);
          rect(H_, hutX + 3, hutY + 4, 6, 3, NP.gold[3]);
          rect(H_, hutX + 4, hutY + 5, 4, 2, NP.gold[4]);
          X.line(H_, hutX + 6, hutY + 1, hutX + 9, hutY - 3, NP.teal[3]);
          put(H_, hutX + 9, hutY - 3, NP.gold[4]);
          // Bright rim along dome top facing supernova
          for (let x = hutX + 2; x <= hutX + 10; x++) put(H_, x, hutY + 2, x > hutX + 6 ? NP.gold[3] : NP.teal[3]);
        } else {
          rect(H_, hutX, hutY + 2, 12, 9, NP.suit[1]);
          rect(H_, hutX + 7, hutY + 4, 3, 7, NP.suit[0]);
          rect(H_, hutX + 2, hutY + 4, 4, 3, NP.gold[3]);
          rect(H_, hutX + 3, hutY + 5, 2, 2, NP.gold[4]);
          for (let r = 0; r < 5; r++) rect(H_, hutX - 1 + r, hutY + 1 - r, 14 - r * 2, 1, r === 4 ? NP.gold[3] : (r === 3 ? NP.mag[2] : NP.suit[0]));
          rect(H_, hutX + 9, hutY - 5, 2, 4, NP.suit[0]);
        }
        K.commit(B, H_, NP.ink);
        // Blazing Supernova Rift ice hole
        K.glow(B, holeX, holeY, 10, NP.mag[2], 4, 0.35);
        K.ell(B, holeX, holeY, 6.5, 3.0, NP.teal[2]);
        K.ell(B, holeX, holeY + 0.2, 5.2, 2.2, NP.mag[3]);
        K.ell(B, holeX, holeY + 0.3, 3.4, 1.3, NP.gold[4]);
        const stars = Array.from({ length: 28 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, yHz - 2), ph: LR.range(0, TAU), col: LR.pick([NP.gold[4], NP.teal[3], NP.mag[3]]) }));
        const motes = Array.from({ length: 14 }, (_, k) => ({ ang: k / 14 * TAU + LR.range(-0.2, 0.2), spd: LR.range(0.18, 0.38), ph: LR.range(0, 1), col: k % 3 === 0 ? NP.gold[3] : (k % 3 === 1 ? NP.mag[3] : NP.teal[3]) }));
        const MAN = { p: NP.gold[4], h: NP.teal[2], H: NP.suit[1], k: NP.suit[0], f: NP.gold[3], e: NP.ink, s: NP.mag[3], S: NP.mag[1], c: NP.suit[2], C: NP.suit[0], g: NP.teal[3], l: NP.suit[1], B: NP.ink, u: NP.teal[1] };
        let hookT = -99, tapX = -1, tapY = -1;
        return (t) => {
          for (const tp of g.input.taps()) { hookT = t; tapX = tp.x * n; tapY = tp.y * n; }
          const drag = g.input.down && g.input.inside, dxp = g.input.x * n, dyp = g.input.y * n;
          d.set(bg);
          // Twinkling stars + expanding supernova plasma wisps
          for (let i = 0; i < stars.length; i++) {
            const st = stars[i], tw = Math.sin(t * 2.6 + st.ph);
            if (tw > -0.1) put(g, st.x, st.y, tw > 0.6 ? st.col : mix(st.col, NP.sky[1], 0.55));
          }
          for (let i = 0; i < motes.length; i++) {
            const m = motes[i], age = (t * m.spd + m.ph) % 1, rad = 2.5 + age * 14;
            const ang = m.ang + age * 0.55 + (drag ? (dxp - 25) * 0.015 : 0);
            const mx_ = Math.round(novaX + Math.cos(ang) * rad), my_ = Math.round(novaY + Math.sin(ang) * rad * 0.78);
            if (my_ >= 1 && my_ < yHz - 1) put(g, mx_, my_, age < 0.7 ? m.col : mix(m.col, NP.sky[2], 0.5));
          }
          // Pulsing supernova diffraction flare
          const flare = Math.sin(t * 3.2) > 0.25 || (t - hookT >= 0 && t - hookT < 1.2);
          if (flare && remK !== 'Eclipse Core') {
            put(g, novaX - 7, novaY, NP.gold[3]); put(g, novaX + 7, novaY, NP.gold[3]);
            put(g, novaX, novaY - 6, NP.teal[3]); put(g, novaX, novaY + 6, NP.teal[3]);
          }
          // Rising cosmic stardust from shanty chimney or observatory beacon
          for (let q = 0; q < 5; q++) {
            const age = (t * 0.28 + q / 5) % 1;
            const sx_ = Math.round(hutX + 10 + Math.sin(age * 6 + q) * 1.5 + (drag ? (dxp - 25) * 0.12 : 0));
            const sy_ = Math.round(hutY - 5 - age * 12);
            if (sy_ > 1) put(g, sx_, sy_, q & 1 ? NP.gold[3] : NP.teal[3]);
          }
          // Swirling cosmic plasma sparks inside the ice rift
          for (let q = 0; q < 6; q++) {
            const ang = t * 2.2 + q / 6 * TAU;
            const rx = Math.round(holeX + Math.cos(ang) * 4.4), ry = Math.round(holeY + Math.sin(ang) * 1.8);
            put(g, rx, ry, q & 1 ? NP.gold[4] : NP.teal[3]);
          }
          const since = t - hookT, k = Math.floor(t / 12), ct = t - k * 12;
          const catching = (since >= 0 && since < 3.2) || (ct > 6.5 && ct < 9.5);
          const pull = since >= 0 && since < 3.2 ? keys([[0, 0], [0.35, 1], [2.4, 1], [3.2, 0]], since) : (ct > 6.5 && ct < 9.5 ? keys([[6.5, 0], [7, 1], [8.8, 1], [9.5, 0]], ct) : 0);
          const jig = drag ? clamp((25 - dyp) * 0.26, -4, 6) : 0;
          const tipX = manX - 9 + (drag ? clamp((dxp - 25) * 0.16, -3, 3) : 0), tipY = Math.round(manY + 11 - pull * 6 - jig);
          L.d.fill(0);
          K.blit(L, IF_MAN, manX, manY, MAN);
          X.line(L, manX - 1, manY + 14, tipX, tipY, NP.gold[3]);
          K.commit(g, L, NP.ink);
          // Supernova rim highlight along front of angler
          for (let y = manY; y < manY + 18; y++) for (let x = manX; x < manX + 14; x++) {
            const i = y * n + x;
            if (x > 0 && d[i - 1] === NP.ink && d[i] !== NP.ink && d[i] !== MAN.e) { d[i] = addL(d[i], NP.gold[2], 0.35); break; }
          }
          // Luminous golden plasma tether into the rift + Celestial Star-Fish!
          const fishY = Math.round(lerp(holeY, tipY + 3, pull));
          X.line(g, tipX, tipY, catching ? tipX : holeX, catching ? fishY : holeY, NP.gold[4]);
          if (catching && pull > 0.15) {
            const fr = Math.floor(t * 9) & 1, fx = tipX + Math.round(Math.sin(t * 7));
            const fc = { d: NP.mag[3], b: NP.gold[3], w: NP.gold[4], s: NP.teal[3], t: NP.mag[4] };
            FL.d.fill(0); blitFlip(FL, IF_FISH[fr], fx - 1, fishY, fc, false); K.commit(g, FL, NP.ink);
            for (let q = 0; q < 5; q++) {
              const age = (t * 1.9 + q / 5) % 1;
              put(g, fx + Math.round(Math.sin(q * 3 + t * 5) * 2), Math.round(fishY + 5 + age * 9), q & 1 ? NP.gold[4] : NP.teal[3]);
            }
          }
          // Tap: expanding supernova filament burst!
          if (since >= 0 && since < 1.1 && tapX >= 0) {
            for (let q = 0; q < 14; q++) {
              const ang = q / 14 * TAU + since * 1.8, rad = 1.5 + since * 11;
              put(g, Math.round(tapX + Math.cos(ang) * rad), Math.round(tapY + Math.sin(ang) * rad), q % 3 === 0 ? NP.gold[4] : (q % 3 === 1 ? NP.mag[3] : NP.teal[3]));
            }
          }
          // Drag: cosmic plasma vortex around cursor
          if (drag) {
            for (let q = 0; q < 6; q++) {
              const ang = t * 5 + q / 6 * TAU;
              put(g, Math.round(dxp + Math.cos(ang) * 3), Math.round(dyp + Math.sin(ang) * 2), q & 1 ? NP.gold[4] : NP.teal[3]);
            }
            put(g, Math.round(dxp), Math.round(dyp), NP.mag[4]);
          }
        };
      }

      // ======================== LEGENDARY 2: TITANIUM ICEBORE ========================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const chrK = wpick(LR, [['Cryo Titanium', 38], ['Mercury Cobalt', 34], ['Damascus Gold', 28]]);
        const rigK = wpick(LR, [['Derrick Mast', 36], ['Cryo Reactor', 34], ['Gantry Crane', 30]]);
        const borK = wpick(LR, [['Abyssal Shaft', 52], ['Mercury Pool', 48]]);
        T(g, 'Chrome', chrK); T(g, 'Rig', rigK); T(g, 'Bore', borK);
        const MP = {
          'Cryo Titanium': {
            sky: pal(['#081020', '#0e1a32', '#162848', '#203860', '#2c4a78']),
            ice: pal(['#2c4e74', '#1d3656', '#12223c', '#0a1426']),
            met: pal(['#10192c', '#2c4264', '#6888b0', '#bedaf2', '#f4fbff']),
            trim: pal(['#10192c', '#324c74', '#7294be', '#c6e2f8', '#f6fcff']),
            cryo: pal(['#0c4e72', '#1a9cd0', '#42e4ff', '#a6f8ff', '#f0feff']),
            acc: hx('#ff7a28'), accHi: hx('#ffd86c'), ink: hx('#080e1c'),
          },
          'Mercury Cobalt': {
            sky: pal(['#070d22', '#0c1638', '#142450', '#1e346a', '#2a4684']),
            ice: pal(['#224470', '#163054', '#0e1e3a', '#081228']),
            met: pal(['#0c1430', '#243c72', '#5e82c4', '#b6d4fa', '#f0f8ff']),
            trim: pal(['#0c1430', '#2a4884', '#6c92d4', '#c4e0ff', '#f4faff']),
            cryo: pal(['#0a4c5c', '#18a0a0', '#36edd6', '#9effec', '#ecfffa']),
            acc: hx('#ff4868'), accHi: hx('#ffaac0'), ink: hx('#070b1c'),
          },
          'Damascus Gold': {
            sky: pal(['#0a0f1e', '#121a30', '#1c2846', '#28385c', '#364a72']),
            ice: pal(['#264060', '#182c46', '#101d32', '#0a1222']),
            met: pal(['#121828', '#344058', '#7484a2', '#c4d2e4', '#f4f8ff']),
            trim: pal(['#5e3e12', '#aa7624', '#eeb442', '#ffe688', '#fffad6']),
            cryo: pal(['#0c5076', '#1ca2d4', '#46e6ff', '#aaf8ff', '#f2feff']),
            acc: hx('#f0b642'), accHi: hx('#fff2a6'), ink: hx('#090d1a'),
          },
        }[chrK];
        const yHz = 21, manX = 29, manY = 24, holeX = 18, holeY = 42;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        grad(B, 0, yHz, MP.sky);
        grad(B, yHz, n, MP.ice);
        // Asymmetric faceted steel-glacier peaks along horizon
        const pks = [[5, 7, 9], [23, 5, 7], [38, 10, 12], [47, 7, 7]];
        for (const [px, ph_, pw] of pks) {
          for (let y = yHz - ph_; y < yHz; y++) {
            const u = (y - (yHz - ph_)) / ph_, hw = Math.max(1, Math.round(u * pw));
            for (let x = px - hw; x <= px + hw; x++) if (x >= 0 && x < n && y >= 0) {
              bg[y * n + x] = x === px - hw ? MP.met[4] : (x < px ? MP.met[2] : (x === px ? MP.met[3] : MP.met[0]));
            }
          }
        }
        // Glossy glacier ice specular glare + intense icy-cyan light pool around abyssal bore
        for (let y = yHz; y < n; y++) {
          const u = (y - yHz) / (n - yHz);
          for (let x = 0; x < n; x++) {
            const distB = Math.hypot((x - holeX) * 0.85, (y - holeY) * 1.65);
            if (distB < 15) bg[y * n + x] = mix(bg[y * n + x], MP.cryo[2], (1 - distB / 15) * 0.44);
            else if (y % 4 === 0 && ((x * 5 + y) % 17 < 4)) bg[y * n + x] = mix(bg[y * n + x], MP.met[3], 0.28 + u * 0.1);
          }
        }
        // Mirror reflection of chrome rig on glossy ice below yHz
        for (let y = 36; y < 44; y++) {
          if ((y & 1) === 0) for (let x = 3; x < 11; x++) bg[y * n + x] = mix(bg[y * n + x], x < 6 ? MP.met[3] : MP.cryo[1], 0.35);
        }
        // Glowing cyan ice fractures radiating from the bore
        if (borK === 'Abyssal Shaft') {
          X.line(B, holeX - 7, holeY + 1, 1, yHz + 10, MP.cryo[2]);
          X.line(B, holeX + 7, holeY - 1, 46, yHz + 8, MP.cryo[1]);
          X.line(B, holeX - 3, holeY + 4, 9, n - 1, MP.cryo[3]);
        }
        // Mirror-Polished Titanium Drill Rig architecture baked with chrome horizon-band contrast!
        const R_ = K.layer(n);
        if (rigK === 'Derrick Mast') {
          // Towering angular titanium A-frame derrick directly left-to-over bore
          X.line(R_, 4, 36, 11, 5, MP.met[3]); X.line(R_, 5, 36, 12, 5, MP.met[4]);
          X.line(R_, 18, 34, 12, 5, MP.met[2]); X.line(R_, 17, 34, 11, 5, MP.met[0]);
          // Cross-braces & mirror-chrome crown block
          for (const cy of [12, 19, 26, 33]) {
            const hw = Math.round((cy - 5) * 0.24) + 1;
            rect(R_, 11 - hw, cy, hw * 2 + 1, 2, MP.trim[2]);
            rect(R_, 11 - hw, cy, hw * 2 + 1, 1, MP.trim[4]);
          }
          // Cantilever drill head extending right over holeX
          rect(R_, 10, 14, 10, 3, MP.met[3]); rect(R_, 10, 16, 10, 1, MP.met[0]);
          rect(R_, 16, 13, 5, 5, MP.trim[3]); rect(R_, 17, 14, 3, 2, MP.cryo[3]);
          // Armored cryo-tank base on left
          rect(R_, 2, 27, 8, 9, MP.met[2]); rect(R_, 3, 27, 2, 9, MP.met[4]); rect(R_, 7, 27, 2, 9, MP.met[0]);
          rect(R_, 4, 29, 3, 5, MP.cryo[2]); rect(R_, 5, 30, 1, 3, MP.cryo[4]);
        } else if (rigK === 'Cryo Reactor') {
          // Armored mirror-chrome cylindrical reactor dome + twin glowing cyan coolant conduits
          for (let y = 17; y <= 35; y++) {
            const w = y < 22 ? Math.round(Math.sqrt(Math.max(0, 25 - (22 - y) * (22 - y))) * 1.4) : 7;
            for (let x = 10 - w; x <= 10 + w; x++) if (x >= 1) {
              const rx = x - 10;
              R_.d[y * n + x] = rx < -w * 0.45 ? MP.met[4] : rx < 0 ? MP.met[3] : rx < w * 0.35 ? MP.met[0] : MP.met[2];
            }
          }
          // Glowing cyan vertical coolant tubes + gold/chrome clamping rings
          rect(R_, 7, 22, 2, 11, MP.cryo[3]); rect(R_, 12, 22, 2, 11, MP.cryo[3]);
          rect(R_, 3, 25, 15, 2, MP.trim[3]); rect(R_, 3, 31, 15, 2, MP.trim[3]);
          // Overhead bridge pipe feeding bore
          rect(R_, 14, 19, 6, 2, MP.met[4]); rect(R_, 14, 21, 6, 1, MP.met[0]);
        } else {
          // Heavy cantilevered industrial Gantry Crane arcing over the ice bore
          rect(R_, 3, 14, 5, 22, MP.met[2]); rect(R_, 4, 14, 1, 22, MP.met[4]); rect(R_, 6, 14, 2, 22, MP.met[0]);
          rect(R_, 2, 33, 8, 3, MP.trim[3]);
          rect(R_, 3, 11, 19, 3, MP.met[3]); rect(R_, 3, 11, 19, 1, MP.met[4]); rect(R_, 3, 13, 19, 1, MP.met[0]);
          for (let x = 8; x < 21; x += 3) put(R_, x, 12, MP.trim[2]);
          rect(R_, 16, 14, 4, 3, MP.trim[3]); rect(R_, 17, 15, 2, 1, MP.cryo[4]);
          // Armored power cell box at foot
          rect(R_, 8, 28, 5, 7, MP.met[1]); rect(R_, 9, 29, 3, 4, MP.cryo[2]); rect(R_, 10, 30, 1, 2, MP.cryo[4]);
        }
        K.commit(B, R_, MP.ink);
        // Heavy armored mirror-chrome collar & glowing abyssal ice bore!
        K.ell(B, holeX, holeY, 8.2, 3.8, MP.met[0]);
        K.ell(B, holeX, holeY - 0.3, 7.6, 3.3, MP.met[3]);
        K.ell(B, holeX, holeY + 0.1, 6.4, 2.6, MP.cryo[0]);
        K.ell(B, holeX, holeY + 0.2, 5.2, 2.0, MP.cryo[2]);
        K.ell(B, holeX, holeY + 0.2, 3.3, 1.2, MP.cryo[4]);
        // Bright chrome flange bolts around bore rim
        for (let a = 0; a < 8; a++) {
          const ang = a / 8 * TAU;
          put(B, Math.round(holeX + Math.cos(ang) * 7.2), Math.round(holeY + Math.sin(ang) * 3.1), a < 4 ? MP.met[4] : MP.trim[3]);
        }
        const beaconPos = rigK === 'Derrick Mast' ? [11, 4] : (rigK === 'Cryo Reactor' ? [10, 15] : [4, 10]);
        const MAN = { p: MP.met[4], h: MP.met[4], H: MP.met[0], k: MP.met[0], f: MP.cryo[4], e: MP.ink, s: MP.acc, S: MP.trim[1], c: MP.met[3], C: MP.met[0], g: MP.trim[4], l: MP.met[2], B: MP.met[0], u: MP.met[1] };
        let surgeT = -99, tapX = -1, tapY = -1;
        return (t) => {
          for (const tp of g.input.taps()) { surgeT = t; tapX = tp.x * n; tapY = tp.y * n; }
          const drag = g.input.down && g.input.inside, dxp = g.input.x * n, dyp = g.input.y * n;
          d.set(bg);
          const since = t - surgeT, surging = since >= 0 && since < 3.2;
          const k = Math.floor(t / 12), ct = t - k * 12;
          const catching = surging || (ct > 6.5 && ct < 9.5);
          const pull = surging ? keys([[0, 0], [0.3, 1], [2.4, 1], [3.2, 0]], since) : (ct > 6.5 && ct < 9.5 ? keys([[6.5, 0], [7, 1], [8.8, 1], [9.5, 0]], ct) : 0);
          // Sweeping diagonal razor-sharp chrome specular sheen across the rig!
          const sheen = ((t * 14) % 52) - 8;
          for (let y = 5; y < 36; y++) {
            const sx = Math.round(sheen - (y - 16) * 0.45);
            if (sx >= 2 && sx < 22 && bg[y * n + sx] === MP.met[3]) d[y * n + sx] = MP.met[4];
          }
          // Vertical abyssal cyan cryo-beam rising from bore shaft (intensifies on tap/drag!)
          const beamW = (surging || drag) ? 3 : 2;
          const beamTop = borK === 'Abyssal Shaft' ? (surging ? 14 : 20) : (surging ? 22 : 29);
          for (let y = beamTop; y < holeY; y++) {
            const u = (y - beamTop) / (holeY - beamTop || 1);
            for (let dx = -beamW; dx <= beamW; dx++) {
              const bx = holeX + dx;
              if (bx >= 0 && bx < n) {
                const e = (1 - Math.abs(dx) / (beamW + 0.6)) * (0.2 + u * 0.42);
                d[y * n + bx] = addL(d[y * n + bx], dx === 0 ? MP.cryo[3] : MP.cryo[1], e);
              }
            }
          }
          // Animated reciprocating titanium auger/piston & spinning helix over the bore!
          const rpm = surging ? 14 : 5, pistonY = 18 + Math.round(Math.sin(t * rpm) * 2);
          X.line(g, holeX, 17, holeX, pistonY + 7, MP.met[4]);
          X.line(g, holeX - 1, 17, holeX - 1, pistonY + 5, MP.met[0]);
          if (borK === 'Abyssal Shaft') {
            // Spinning helical chrome auger flutes plunging down into bore
            for (let y = pistonY + 7; y <= holeY; y += 2) {
              const fl = Math.round(Math.sin(y * 0.9 - t * rpm) * 1.4);
              put(g, holeX + fl, y, MP.met[4]); put(g, holeX - fl, y, MP.cryo[3]);
            }
          } else {
            // Cryo-injector laser tether + swirling liquid-mercury pool rings + levitating chrome droplets!
            X.line(g, holeX, pistonY + 7, holeX, holeY, MP.cryo[3]);
            for (let q = 0; q < 6; q++) {
              const ang = t * (surging ? 5 : 2.5) + q / 6 * TAU;
              put(g, Math.round(holeX + Math.cos(ang) * 4.5), Math.round(holeY + Math.sin(ang) * 1.6), q & 1 ? MP.met[4] : MP.cryo[4]);
              const age = (t * 0.6 + q / 6) % 1;
              const ly = Math.round(holeY - 2 - age * 14), lx = Math.round(holeX + Math.sin(age * 7 + q * 2) * 3.2);
              put(g, lx, ly, q & 1 ? MP.met[4] : MP.cryo[3]);
            }
          }
          // Pulsing hazard beacon light at rig peak
          const blink = Math.sin(t * (surging ? 14 : 4.5)) > -0.15;
          put(g, beaconPos[0], beaconPos[1], blink ? MP.accHi : MP.acc);
          if (blink) {
            put(g, beaconPos[0] - 1, beaconPos[1], MP.acc); put(g, beaconPos[0] + 1, beaconPos[1], MP.acc);
            put(g, beaconPos[0], beaconPos[1] - 1, MP.acc);
          }
          // Mirror-chrome Cryo-Angler & hydraulic winch rod
          const jig = drag ? clamp((25 - dyp) * 0.25, -4, 6) : 0;
          const tipX = manX - 10 + (drag ? clamp((dxp - 25) * 0.16, -3, 3) : 0), tipY = Math.round(manY + 11 - pull * 6 - jig);
          L.d.fill(0);
          K.blit(L, IF_MAN, manX, manY, MAN);
          X.line(L, manX - 1, manY + 14, tipX, tipY, MP.met[4]);
          K.commit(g, L, MP.ink);
          // Razor cyan bore under-glow + specular top rim on chrome angler
          for (let y = manY; y < manY + 18; y++) for (let x = manX; x < manX + 14; x++) {
            const i = y * n + x;
            if (x > 0 && d[i - 1] === MP.ink && d[i] !== MP.ink && d[i] !== MAN.e) { d[i] = addL(d[i], MP.cryo[2], 0.4); break; }
          }
          // High-tension chrome cable + Liquid-Mercury Cyber-Fish haul!
          const fishY = Math.round(lerp(holeY - 1, tipY + 3, pull));
          X.line(g, tipX, tipY, catching ? tipX : holeX, catching ? fishY : holeY, MP.met[4]);
          if (catching && pull > 0.15) {
            const fr = Math.floor(t * 10) & 1, fx = tipX + Math.round(Math.sin(t * 8));
            const fc = { d: MP.met[0], b: MP.met[3], w: MP.met[4], s: MP.cryo[3], t: MP.acc };
            FL.d.fill(0); blitFlip(FL, IF_FISH[fr], fx - 1, fishY, fc, false); K.commit(g, FL, MP.ink);
            // Dripping liquid-mercury & icy-cyan cryo beads
            for (let q = 0; q < 5; q++) {
              const age = (t * 2 + q / 5) % 1;
              put(g, fx + q - 2, Math.round(fishY + 6 + age * 9), q & 1 ? MP.met[4] : MP.cryo[3]);
            }
          }
          // Rising cryo-vapor sparks from bore
          for (let q = 0; q < 6; q++) {
            const age = (t * 0.45 + q / 6) % 1;
            const vx = Math.round(holeX + Math.sin(age * 6 + q * 2) * 3.5 + (drag ? (dxp - 25) * 0.12 : 0));
            const vy = Math.round(holeY - 2 - age * 15);
            if (vy > 2) put(g, vx, vy, age < 0.45 ? MP.cryo[4] : MP.cryo[2]);
          }
          // Tap: metallic chrome + cryo-cyan spark burst!
          if (since >= 0 && since < 1.0 && tapX >= 0) {
            for (let q = 0; q < 12; q++) {
              const ang = q / 12 * TAU, rad = 1.5 + since * 12;
              put(g, Math.round(tapX + Math.cos(ang) * rad), Math.round(tapY + Math.sin(ang) * rad), q & 1 ? MP.met[4] : MP.cryo[3]);
            }
          }
          // Drag: magnetic liquid-mercury orbit around cursor
          if (drag) {
            for (let q = 0; q < 4; q++) {
              const ang = t * 6 + q * Math.PI * 0.5;
              put(g, Math.round(dxp + Math.cos(ang) * 2.5), Math.round(dyp + Math.sin(ang) * 2.5), q & 1 ? MP.met[4] : MP.cryo[4]);
            }
            put(g, Math.round(dxp), Math.round(dyp), MP.accHi);
          }
        };
      }

      // ======================== STANDARD ICE FISHING ========================
      const rf = rareOf(g, 'Ice Fishing', 'Aurora Veil', 'Harp Seal Pup');
      const E = extraOf(g, 'Ice Fishing');
      const iceSurfK = g.home ? 'Clear Ice' : wpick(E, [['Clear Ice', 26], ['Snow Drifts', 20], ['Star Cracks', 20], ['Blue Mirror', 18], ['Frost Ripples', 16]]);
      const gearK = g.home ? 'Thermos' : wpick(E, [['Thermos', 24], ['Red Bucket', 22], ['Warm Brazier', 18], ['Fish Crate', 18], ['Kick Sled', 18]]);
      T(g, 'Sky', skyK); T(g, 'Setup', setupK); T(g, 'Shore', shoreK); T(g, 'Catch', catchK);
      T(g, 'Ice Surface', iceSurfK); T(g, 'Gear Trim', gearK); T(g, 'Rare Find', rf.label);
      const S0 = IF_SKY[skyK];
      const iceArr = iceSurfK === 'Blue Mirror' ? S0.ice.map((c, idx) => mix(c, hx('#2864a8'), idx === 0 ? 0.15 : 0.42))
        : iceSurfK === 'Snow Drifts' ? S0.ice.map(c => mix(c, hx('#f4f6fc'), 0.25))
          : S0.ice;
      const S = Object.assign({}, S0, { ice: iceArr }), HT = IF_HUT[hutK], CO = IF_COAT[coatK], ink = mix(S.far[0], hx('#0c0e20'), 0.5);
      const faceR = setupK === 'Canvas Tent'; // Canvas Tent puts fisher on left facing right, tent on right!
      const yHz = yHz0;
      const manX = faceR ? 6 : (setupK === 'Tip-Up Camp' ? 29 : 27);
      const manY = g.home ? 27 : 26;
      const holeX = faceR ? manX + 20 : manX - 10, holeY = manY + 18;
      const hutX = faceR ? 33 : 2, hutY = 29, hutW = 13, hutH = 9;
      const thX = faceR ? manX - 4 : manX + 15, thY = manY + 21;
      const sunX = faceR ? 13 : (setupK === 'Wooden Hut' ? 24 : 20), sunY = yHz - S.sunUp;
      const tipHoleX = 11, tipHoleY = 41;
      // ---- Precompute static background: sky, sun/moon, far shore, frozen lake, shelter/props, ice hole
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      grad(B, 0, yHz, S.sky);
      if (S.night) {
        for (let k = 0; k < 22; k++) put(B, Math.floor(K.hash(k, 11, yHz) * n), Math.floor(K.hash(k, 19, yHz) * (yHz - 3)), mix(S.sun[0], S.sky[2], 0.3));
        K.glow(B, sunX, sunY, 12, S.glow, 4, 0.28);
        K.ell(B, sunX, sunY, 2.8, 2.8, S.sun[1]);
        K.ell(B, sunX + 1.1, sunY - 0.6, 2.2, 2.2, S.sky[1]);
      } else if (S.sunUp > -50) {
        K.glow(B, sunX, sunY, 22, S.glow, 6, 0.3); K.glow(B, sunX, sunY, 8, S.sun[0], 4, 0.45);
        K.ell(B, sunX, sunY, 3.4, 3.4, S.sun[1]); K.ell(B, sunX - 0.4, sunY - 0.4, 2, 2, S.sun[2]);
      }
      // Far shore silhouette
      for (let x = 0; x < n; x++) {
        let top;
        if (shoreK === 'Mountains') {
          const pk = Math.max(0, 7 - Math.abs(((x + Math.round(ph * 6)) % 18) - 9) * 1.1) + Math.max(0, 5 - Math.abs(((x + 9) % 24) - 12) * 0.8);
          top = Math.max(2, yHz - Math.round(2 + pk));
        } else {
          const P_ = 5 + (K.hash(Math.floor((x + 40) / 5), 2, 7) * 3 | 0), q = ((x + Math.round(ph * 7)) % 5 + 5) % 5;
          const hgt = 2 + Math.round(K.hash(Math.floor((x + Math.round(ph * 7)) / 5), 4, 9) * 3);
          top = yHz - 1 - Math.max(0, hgt - Math.abs(q - 2) * (P_ > 6 ? 1 : 2));
        }
        for (let y = Math.max(0, top); y < yHz; y++) {
          if (shoreK === 'Mountains' && y <= top + 2) bg[y * n + x] = y === top ? S.ice[0] : S.ice[2];
          else bg[y * n + x] = y === top && S.sunUp > -50 ? S.far[1] : S.far[0];
        }
      }
      if (shoreK === 'Village') for (let k = 0; k < 3; k++) {
        const vx = villXs[k], vw = 4;
        rect(B, vx, yHz - 4, vw, 3, S.far[1]); put(B, vx + 1, yHz - 3, hx('#ffd070'));
        for (let q = 0; q < vw + 2; q++) put(B, vx - 1 + q, yHz - 5 + (Math.abs(q - (vw + 1) / 2) > 1.5 ? 1 : 0), S.ice[0]);
      }
      const beaconX = faceR ? 41 : 39;
      if (shoreK === 'Beacon') {
        rect(B, beaconX, yHz - 9, 3, 9, hx('#ece8e4'));
        rect(B, beaconX, yHz - 7, 3, 2, hx('#c03434'));
        rect(B, beaconX, yHz - 3, 3, 2, hx('#c03434'));
        rect(B, beaconX - 1, yHz - 10, 5, 1, S.far[0]);
        put(B, beaconX + 1, yHz - 11, hx('#ffe688'));
      }
      // Lake ice gradient, glare, streaks & cracks
      for (let y = yHz; y < n; y++) {
        const u = (y - yHz) / (n - yHz), v = Math.pow(u, 0.75) * 5.6, k = Math.floor(v), fr = v - k;
        for (let x = 0; x < n; x++) {
          let c = S.ice[clamp(fr > 0.6 && (fr - 0.6) / 0.4 > X.dith4(x, y) ? k + 1 : k, 0, 5)];
          if (S.sunUp > -50 && u < 0.45) { const gl = 1 - Math.abs(x - sunX) / (6 + u * 10) - u * 2; if (gl > 0) c = addL(c, S.glow, Math.ceil(gl * 3) / 3 * 0.22); }
          bg[y * n + x] = c;
        }
        if (u > 0.1 && y % 3 === 0) { const per = 15 + (y * 5) % 9, sh = Math.round(K.hash(y, 9) * per); for (let x = 0; x < n; x++) if ((x + sh) % per < 3 + Math.round(u * 3)) bg[y * n + x] = mix(bg[y * n + x], S.ice[0], 0.5); }
      }
      for (let c = 0; c < 2; c++) {
        let x = crackSeed[c], y = yHz + 5 + c * 3; const dx = crackSeed[2 + c];
        while (y < n && x >= 0 && x < n) { bg[Math.round(y) * n + Math.round(x)] = mix(bg[Math.round(y) * n + Math.round(x)], S.shade, 0.5); x += dx * 0.9; y += 1; }
      }
      // Extra shown-only Ice Surface patterns baked into bg (zero frame cost!)
      if (iceSurfK === 'Star Cracks') {
        for (let k = 0; k < 6; k++) {
          const ang = k * (TAU / 6) + 0.35;
          X.line(B, holeX, holeY, Math.round(holeX + Math.cos(ang) * 16), Math.round(holeY + Math.sin(ang) * 8), S.ice[0]);
        }
      } else if (iceSurfK === 'Snow Drifts') {
        for (const [dx0, dy0, rw, rh] of [[8, yHz + 5, 8, 2.2], [35, yHz + 7, 9, 2.5], [22, yHz + 11, 7, 2.0]]) {
          K.ell(B, dx0, dy0, rw, rh, S.ice[0]);
        }
      } else if (iceSurfK === 'Frost Ripples') {
        for (let y = yHz + 3; y < n; y += 4) for (let x = 0; x < n; x++) {
          if (((x + y * 2) % 9) < 4) bg[y * n + x] = mix(bg[y * n + x], S.ice[0], 0.45);
        }
      }
      // Shelter / Setup art baked into bg!
      const H_ = K.layer(n);
      let smokeOrigin = null, lanternPos = null;
      if (setupK === 'Wooden Hut') {
        const roofC = pal(['#3a3440', '#565060']), snowR = S.ice[0];
        for (let x = hutX; x < hutX + hutW; x++) for (let y = hutY; y < hutY + hutH; y++) { const left = x - hutX; H_.d[y * n + x] = (left % 3 === 2) ? HT[1] : left < 2 ? HT[3] : HT[2]; }
        for (let r = 0; r < 5; r++) { const y = hutY - 1 - r, w0 = hutX - 1 + r * 1.6, w1 = hutX + hutW + 1 - r * 1.6; for (let x = Math.round(w0); x < Math.round(w1); x++) if (y >= 0 && x >= 0 && x < n) H_.d[y * n + x] = r === 4 || x < w0 + 1.5 ? snowR : r === 0 ? roofC[0] : roofC[1]; }
        rect(H_, hutX + hutW - 5, hutY + 2, 3, hutH - 2, HT[0]); put(H_, hutX + hutW - 3, hutY + 5, hx('#d8b060'));
        rect(H_, hutX + 2, hutY + 2, 4, 3, hx('#ffc870')); rect(H_, hutX + 3, hutY + 2, 1, 3, HT[0]); rect(H_, hutX + 2, hutY + 3, 4, 1, hx('#ffb050'));
        rect(H_, hutX + hutW - 3, hutY - 8, 2, 5, hx('#3a3440')); put(H_, hutX + hutW - 3, hutY - 8, hx('#5a5466'));
        K.commit(B, H_, ink);
        for (let x = hutX + 1; x < hutX + 8; x++) for (let y = hutY + hutH; y < hutY + hutH + 3; y++) if (x < n && y < n) bg[y * n + x] = addL(bg[y * n + x], hx('#ffb050'), (3 - (y - hutY - hutH)) * (S.night ? 0.14 : 0.06));
        smokeOrigin = [hutX + hutW - 2, hutY - 9];
      } else if (setupK === 'Canvas Tent') {
        const tx = hutX + 1, ty = hutY + 9;
        for (let r = 0; r < 12; r++) {
          const hw = Math.round(r * 0.62) + 1;
          for (let x = tx + 6 - hw; x <= tx + 6 + hw; x++) if (x >= 0 && x < n) H_.d[(ty - 12 + r) * n + x] = x < tx + 6 ? HT[3] : HT[2];
        }
        // Glowing warm tent entrance & lantern on pole
        rect(H_, tx + 4, ty - 6, 4, 6, hx('#ffc468')); rect(H_, tx + 5, ty - 5, 2, 5, hx('#ffe698'));
        X.line(H_, tx - 3, ty, tx - 3, ty - 10, hx('#4a3c32'));
        rect(H_, tx - 4, ty - 9, 2, 3, hx('#ffe080'));
        K.commit(B, H_, ink);
        lanternPos = [tx - 3, ty - 8];
        for (let x = tx - 5; x < tx + 11; x++) for (let y = ty; y < ty + 3; y++) if (x >= 0 && x < n && y < n) bg[y * n + x] = addL(bg[y * n + x], hx('#ffb458'), (3 - (y - ty)) * (S.night ? 0.14 : 0.07));
      } else if (setupK === 'Tip-Up Camp') {
        // Loaded wooden toboggan sled + warm lantern on left + second ice hole
        rect(H_, 3, 32, 12, 3, hx('#8a522a')); rect(H_, 4, 31, 10, 1, hx('#b8743e'));
        rect(H_, 2, 34, 14, 1, hx('#4a382c')); // runner
        rect(H_, 5, 28, 4, 3, HT[2]); rect(H_, 10, 29, 3, 3, hx('#ffd272')); // pack + lantern
        K.commit(B, H_, ink);
        lanternPos = [11, 30];
        K.ell(B, tipHoleX, tipHoleY, 3.8, 1.8, S.ice[1]);
        K.ell(B, tipHoleX, tipHoleY + 0.3, 2.8, 1.2, hx('#1c2a48'));
        // Crossed wooden tip-up frame over second hole
        X.line(B, tipHoleX - 3, tipHoleY, tipHoleX + 3, tipHoleY, hx('#6c4424'));
      } else {
        // Pine Cove: snow-laden pine on far left + glowing barrel stove + upright ice auger
        const px = 4, py = 36;
        for (let r = 0; r < 16; r++) {
          const hw = Math.floor(r * 0.42) + (r % 3 === 2 ? 1 : 0);
          for (let x = Math.max(0, px - hw); x <= Math.min(n - 1, px + hw); x++) H_.d[(py - 16 + r) * n + x] = (r % 3 === 0) ? S.ice[0] : (x < px ? hx('#264c42') : hx('#1a3430'));
        }
        rect(H_, px - 1, py, 3, 3, hx('#4e3222'));
        // Barrel stove with glowing fire slit & stovepipe
        rect(H_, 12, 32, 5, 6, hx('#3e3c48')); rect(H_, 13, 34, 3, 2, hx('#ff9c42'));
        rect(H_, 14, 25, 1, 7, hx('#32303c'));
        // Ice auger stuck in snow on right
        X.line(H_, 45, 34, 45, 43, hx('#34608c')); X.line(H_, 43, 34, 47, 34, hx('#2a2834'));
        K.commit(B, H_, ink);
        smokeOrigin = [14, 24];
        lanternPos = [14, 35];
      }
      // Main fishing hole: dark water inside rim of broken ice + shavings
      const hrx = 5, hry = 2.2;
      K.ell(B, holeX, holeY, hrx + 1.6, hry + 1.2, S.ice[1]);
      K.ell(B, holeX, holeY + 0.3, hrx + 0.6, hry + 0.4, S.shade);
      K.ell(B, holeX, holeY + 0.5, hrx, hry, hx('#182440'));
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + ph, x = Math.round(holeX + Math.cos(a) * (hrx + 2.2)), y = Math.round(holeY + Math.sin(a) * (hry + 1.5)); put(B, x, y, S.ice[0]); put(B, x + 1, y, S.ice[1]); }
      // Extra shown-only Gear Trim prop baked cleanly into bg (zero frame cost!)
      const gX = faceR ? clamp(manX - 2, 1, 6) : clamp(manX + 14, 38, n - 8);
      const gY = manY + 18;
      if (gearK === 'Red Bucket') {
        rect(B, gX, gY - 4, 5, 5, hx('#d43832')); rect(B, gX, gY - 4, 2, 5, hx('#f05c4c'));
        rect(B, gX - 1, gY - 5, 7, 1, hx('#ece8e4'));
        put(B, gX + 3, gY - 6, hx('#f4cc44')); put(B, gX + 4, gY - 7, hx('#f4cc44')); // yellow ladle handle
      } else if (gearK === 'Warm Brazier') {
        rect(B, gX, gY - 2, 5, 3, hx('#3a3640'));
        rect(B, gX + 1, gY - 4, 3, 2, hx('#ff8c2c')); put(B, gX + 2, gY - 5, hx('#ffe678'));
        K.glow(B, gX + 2, gY - 3, 7, hx('#ff9c38'), 3, 0.35);
      } else if (gearK === 'Fish Crate') {
        rect(B, gX, gY - 4, 6, 5, hx('#9a6c3c')); rect(B, gX + 1, gY - 3, 4, 1, hx('#c49054'));
        rect(B, gX + 1, gY - 1, 4, 1, hx('#c49054'));
        put(B, gX + 2, gY - 5, hx('#84c8e8')); put(B, gX + 3, gY - 5, hx('#dceef8')); // silver fish tail peeking out!
      } else if (gearK === 'Kick Sled') {
        rect(B, gX - 1, gY + 1, 8, 1, hx('#52443c')); // steel runner
        rect(B, gX, gY - 4, 1, 5, hx('#8e5a30')); rect(B, gX + 4, gY - 2, 1, 3, hx('#8e5a30'));
        rect(B, gX + 1, gY - 2, 4, 2, hx('#c83834')); put(B, gX + 2, gY - 2, hx('#f4cc44')); // plaid wool seat
      }
      const MAN = { p: hat[2], h: hat[1], H: hat[0], k: hat[0], f: hx('#e2a684'), e: hx('#2a181c'), s: hat[1], S: hat[0], c: CO[2], C: CO[1], g: hx('#3a2e2a'), l: hx('#2e3448'), B: hx('#2a2026'), u: hx('#8a909c') };
      const fishC = IF_FISH_PAL[catchK];
      const sm = Array.from({ length: 6 }, (_, k) => ({ ph: k / 6, dx: (K.hash(k, 3) - 0.5) * 1.8 }));
      const smoke = Array.from({ length: 5 }, (_, k) => ({ ph: k / 5 }));
      const F = S.snow ? makeFlakes(R, n, 24, 1.4) : [];
      const lineC = mix(S.ice[0], hx('#fffef8'), 0.35);
      const aurC1 = hx('#2ca8a0'), aurC2 = hx('#62dcc4'), aurC3 = hx('#866ad8');
      let hookT = -99, tapX = -1, tapY = -1;
      return (t) => {
        for (const tp of g.input.taps()) { hookT = t; tapX = tp.x * n; tapY = tp.y * n; }
        const drag = g.input.down && g.input.inside, dxp = g.input.x * n, dyp = g.input.y * n;
        const wind = drag ? clamp((dxp - 25) * 0.22, -4, 4) : 0;
        d.set(bg);
        // Aurora Night northern lights in sky
        if (S.night) {
          for (let x = 0; x < n; x++) {
            const w = Math.sin(x * 0.16 + t * 1.1 + wind * 0.2) * 2.2 + Math.cos(x * 0.08 - t * 0.6) * 1.2;
            const top = Math.max(1, Math.round(3 + w)), bot = Math.min(yHz - 2, top + 6);
            for (let y = top; y < bot; y++) d[y * n + x] = mix(d[y * n + x], (y - top) < 2 ? aurC3 : (y - top) < 4 ? aurC1 : aurC2, 0.42);
          }
        }
        // Sweeping lighthouse beacon beam
        if (shoreK === 'Beacon') {
          const bw = Math.sin(t * 1.6);
          if (bw > -0.3) {
            const dir = bw >= 0 ? 1 : -1, len = Math.round(4 + Math.abs(bw) * 10);
            for (let q = 1; q <= len; q++) {
              const bx = beaconX + 1 + dir * q, by = yHz - 11 - Math.round(q * 0.15);
              if (bx >= 0 && bx < n && by >= 0) d[by * n + bx] = addL(d[by * n + bx], hx('#ffe488'), (1 - q / (len + 1)) * 0.35);
            }
          }
        }
        // Flickering lantern glow
        if (lanternPos) {
          const flk = 0.22 + Math.sin(t * 9) * 0.05;
          K.glow(g, lanternPos[0], lanternPos[1], 6, hx('#ffb854'), 3, flk);
        }
        // Catch timing: automatic cycle OR immediate on tap!
        const since = t - hookT, tapCatch = since >= 0 && since < 3.6;
        const k = Math.floor(t / 14), ct = t - k * 14, autoCatch = k % catchEvery === 0 && ct > catchAt && ct < catchAt + 3.2;
        const catching = tapCatch || autoCatch;
        const pull = tapCatch
          ? keys([[0, 0], [0.35, 1], [2.7, 1], [3.6, 0]], since)
          : autoCatch ? keys([[catchAt, 0], [catchAt + 0.5, 1], [catchAt + 2.6, 1], [catchAt + 3.2, 0]], ct) : 0;
        const slot = Math.floor(t * 3), nib = K.hash(slot, 11) > 0.82 ? 1 : 0;
        const jigY = drag ? clamp((30 - dyp) * 0.24, -3, 6) : 0;
        const jigX = drag ? clamp((dxp - holeX) * 0.18, -3, 3) : 0;
        const rodBx = faceR ? manX + 15 : manX - 1, rodBy = manY + 14;
        const tipX = Math.round((faceR ? rodBx + 7 : rodBx - 7) + jigX);
        const tipY = Math.round(rodBy - 2 - nib - pull * 6 - jigY);
        // Tip-up flag springs up on bite or tap!
        if (setupK === 'Tip-Up Camp') {
          const up = catching || drag;
          X.line(g, tipHoleX, tipHoleY, tipHoleX + (up ? 0 : 3), tipHoleY - (up ? 7 : 2), hx('#342820'));
          if (up) { rect(g, tipHoleX + 1, tipHoleY - 7, 3, 2, hx('#e84038')); }
          else put(g, tipHoleX + 3, tipHoleY - 2, hx('#e84038'));
        }
        // Shadow of fisher
        if (S.sunUp > -50 && !S.night) for (let r = 0; r < 4; r++) {
          const sx0 = faceR ? manX - 2 : manX + 4;
          for (let x = Math.max(0, sx0); x < Math.min(n, sx0 + 18 - r * 3); x++) {
            const y = manY + 21 + r; if (y < n) d[y * n + x] = mix(d[y * n + x], S.shade, 0.45);
          }
        }
        L.d.fill(0);
        blitFlip(L, IF_MAN, manX, manY, MAN, faceR);
        X.line(L, rodBx, rodBy, tipX, tipY, hx('#4a3a30'));
        // Thermos and cup
        if (thX >= 0 && thX + 5 < n) {
          rect(L, thX, thY - 6, 3, 6, hx('#3e7a6a')); rect(L, thX, thY - 6, 1, 6, hx('#5aa088'));
          rect(L, thX, thY - 7, 3, 1, hx('#c8c8cc')); rect(L, thX + 4, thY - 2, 2, 2, hx('#c8c8cc'));
        }
        K.commit(g, L, ink);
        // Warm sun rim on fisher's front
        if (S.sunUp > -50 && !S.night) for (let y = manY; y < manY + 18; y++) for (let x = manX; x < manX + 15; x++) {
          const i = y * n + x; if (x > 0 && d[i - 1] === ink && d[i] !== ink && d[i] !== MAN.e) { d[i] = addL(d[i], S.sun[0], 0.22); break; }
        }
        // Fishing line, ripples, splash droplets & flapping catch
        const wx = holeX + Math.round(jigX * 0.5), wy = holeY;
        const fishY = Math.round(lerp(wy, tipY + 3, pull));
        X.line(g, tipX, tipY, catching ? tipX : wx, catching ? fishY - 1 : wy, lineC);
        if (nib || catching || drag) {
          const rr = 2 + (Math.floor(t * 5) % 3);
          put(g, wx - rr, wy, S.ice[0]); put(g, wx + rr, wy, S.ice[0]);
          put(g, wx - rr + 1, wy + 1, S.ice[2]); put(g, wx + rr - 1, wy + 1, S.ice[2]);
        }
        if (catching && pull > 0.12) {
          const fr = Math.floor(t * 9) & 1, sw = Math.round(Math.sin(t * 7) * 1.4);
          const fx = tipX + sw, fy = fishY;
          FL.d.fill(0);
          blitFlip(FL, IF_FISH[fr], fx - 1, fy, fishC, faceR);
          K.commit(g, FL, ink);
          put(g, fx, fy + 1, hx('#1c1c28'));
          // Falling water drops + golden sparkle for Golden Trout
          for (let q = 0; q < 4; q++) {
            const age = (t * 1.5 + q / 4) % 1;
            put(g, fx + q - 1, Math.round(fy + 6 + age * 8), catchK === 'Golden Trout' && (q & 1) ? hx('#ffe880') : S.ice[0]);
          }
        }
        // Splash droplets leaping out of hole on fresh tap!
        if (tapCatch && since < 0.85) {
          for (let q = 0; q < 8; q++) {
            const vx = (K.hash(q, 5) - 0.5) * 14, vy = -(6 + K.hash(q, 7) * 7);
            const sx = Math.round(holeX + vx * since), sy = Math.round(holeY + vy * since + 14 * since * since);
            put(g, sx, sy, q & 1 ? S.sun[1] : S.ice[0]);
          }
        }
        // Tactile tap ring right at (tapX, tapY)
        if (since >= 0 && since < 0.8 && tapX >= 0) {
          for (let q = 0; q < 8; q++) {
            const ang = q / 8 * TAU, rad = 1.5 + since * 9;
            put(g, Math.round(tapX + Math.cos(ang) * rad), Math.round(tapY + Math.sin(ang) * rad), q & 1 ? S.sun[1] : S.ice[0]);
          }
        }
        // Thermos steam
        if (thX >= 0 && thX + 5 < n) for (const s of sm) {
          const age = (t * 0.45 + s.ph) % 1, y = Math.round(thY - 3 - age * 9);
          const x = Math.round(thX + 5 + Math.sin(age * 6 + s.ph * 9) * 1.1 + (s.dx + wind * 0.5) * age * 2);
          if (age < 0.85) { put(g, x, y, mix(S.ice[0], S.sky[3], age * 0.75)); }
        }
        // Chimney / stove smoke (steered gently away from sun + by wind)
        if (smokeOrigin) for (const s of smoke) {
          const age = (t * 0.22 + s.ph) % 1, y = Math.round(smokeOrigin[1] - age * 14);
          const x = Math.round(smokeOrigin[0] + (wind - 1.5) * age * 2.2 + Math.sin(age * 5 + s.ph * 7));
          const c = mix(S.sky[4], S.ice[1], 0.5 - age * 0.4), r = 1 + age * 1.8;
          if (y > 0) K.ell(g, x, y, r, r * 0.8, c);
        }
        // Falling snow (Snowy Grey) + drag wind glint
        if (F.length) for (const f of F) {
          const fy = ((f.y + f.v * t) % (n + 4) + n + 4) % (n + 4) - 2;
          const fx = ((f.x + (f.w + wind) * t + Math.sin(t + f.sw)) % n + n) % n;
          put(g, Math.floor(fx), Math.floor(fy), S.ice[0]);
        }
        if (drag) {
          for (let q = -2; q <= 2; q++) put(g, Math.round(dxp + q), Math.round(dyp + Math.sin(q + t * 8)), q === 0 ? S.sun[2] : S.ice[0]);
        }
        // Rare Find bespoke additions (standard Ice Fishing only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Aurora Veil: sweeping emerald-violet-gold polar curtain dancing across the top sky + crystal sparkles!
          const aA = hx('#42d4c2'), aB = hx('#9c70f0'), aC = hx('#ffe884');
          for (let x = 2; x < n - 2; x++) {
            const top = Math.max(1, Math.round(3 + Math.sin(x * 0.16 + t * 1.5) * 2.0 + Math.cos(x * 0.08 - t * 0.9)));
            const bot = Math.min(yHz - 3, top + 5);
            for (let y = top; y < bot; y++) {
              const col = y === top ? aC : y - top < 3 ? aA : aB;
              d[y * n + x] = mix(d[y * n + x], col, 0.52);
            }
          }
          for (let k = 0; k < 4; k++) {
            if (Math.sin(t * 5 + k * 2.1) > 0.2) put(g, 8 + k * 11, 2 + (k & 1) * 2, hx('#fff8d4'));
          }
        } else if (rf.tier === 2) {
          // Secret · Harp Seal Pup: fluffy white seal pup on the ice watching the fishing hole & wiggling its flippers!
          const sx = clamp(holeX + (faceR ? 8 : -9), 3, n - 8), sy = clamp(holeY + 2, yHz + 8, n - 4);
          const sW = hx('#f6f8fc'), sSh = hx('#c6d2e4'), sFlip = hx('#7a88a0');
          const wig = Math.sin(t * 4.2) > 0.2 ? -1 : 0;
          // Plump white body + round head facing hole
          rect(g, sx - 2, sy - 2, 5, 3, sW);
          rect(g, sx - 2, sy, 5, 1, sSh);
          const hdX = faceR ? sx - 3 : sx + 3;
          rect(g, hdX - 1, sy - 3, 3, 2, sW);
          put(g, hdX, sy - 3, ink); // big glossy dark eye
          put(g, hdX + (faceR ? -1 : 1), sy - 2, ink); // tiny black nose
          // Wiggling tail flippers on opposite end
          const tlX = faceR ? sx + 3 : sx - 3;
          put(g, tlX, sy - 1 + wig, sFlip); put(g, tlX + (faceR ? 1 : -1), sy - 2 + wig, sW);
        }
      };
    },
  });
})();

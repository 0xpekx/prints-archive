// Set 4 · Cartography: maps that draw themselves, cell by cell.
(function () {
  'use strict';
  const P = window.Proto, U = P.U, X = U.X, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Cartography' }, def));
  const { rgb, mixPk: mix, shade, put, line, rect, disc, text } = X;
  const TAU = Math.PI * 2;
  const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  // 3 x 5 digits for soundings, mileages and clocks
  const DIG = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7] };
  function digits(g, str, x, y, c) {
    for (const ch of String(str)) { const r = DIG[ch]; if (r) for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) if (r[j] >> (2 - b) & 1) put(g, x + b, y + j, c); x += 4; }
    return x;
  }
  // a w x w square at every Bresenham step
  function thick(g, x0, y0, x1, y1, w, c) { const h = w >> 1; line(g, x0, y0, x1, y1, (x, y) => rect(g, x - h, y - h, w, w, c)); }
  // value 0..1 to one of k levels, with ordered dither between them
  const lvl = (v, k, x, y) => Math.max(0, Math.min(k - 1, Math.floor(v * (k - 1) + X.dith4(x, y))));
  // 2D fbm from the 2D simplex (cheaper than the 3D one in lib)
  const fbm2 = (nz, x, y, oct) => { let v = 0, a = 0.5, f = 1; for (let o = 0; o < oct; o++) { v += a * nz.n2(x * f, y * f); a *= 0.5; f *= 2.03; } return v; };
  // a dissolve between cycles: cells drop to `c` in ordered-dither order as k goes 0 -> 1
  function dissolve(g, k, c) { if (k <= 0) return; const { n, d } = g; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (X.dith8(x, y) < k) d[y * n + x] = c; }

  // ---------- K4: a small pixel-art kit shared by the Set 4 files p31–p35 ----------
  // Chunky flat-colour pixel art: hex palettes, ASCII sprites, cel shading with
  // hard tone steps, stepped glows, 1-cell outlines and banded skies. p32–p35
  // load after this file and use it as U.K4.
  U.K4 = (() => {
    const hx = h => { const v = parseInt(h.replace('#', ''), 16); return rgb(v >> 16 & 255, v >> 8 & 255, v & 255); };
    const pal = s => s.trim().split(/\s+/).map(hx);
    // a sprite from rows of characters; '.' and ' ' are see-through
    const spr = rows => { const h = rows.length, w = Math.max(...rows.map(r => r.length)), c = new Uint8Array(w * h); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) c[y * w + x] = r.charCodeAt(x); }); return { w, h, c }; };
    // map: { char: colour } (or a function of char, x, y); chars it lacks are skipped
    function blit(g, s, x, y, map, flip = false, sc = 1) {
      const { n, d } = g, fn = typeof map === 'function';
      x = Math.round(x); y = Math.round(y);
      for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) {
        const ch = s.c[r * s.w + (flip ? s.w - 1 - q : q)];
        if (!ch || ch === 46 || ch === 32) continue;
        const col = fn ? map(ch, q, r) : map[String.fromCharCode(ch)];
        if (!col) continue;
        for (let yy = 0; yy < sc; yy++) { const py = y + r * sc + yy; if (py < 0 || py >= n) continue; for (let xx = 0; xx < sc; xx++) { const px = x + q * sc + xx; if (px >= 0 && px < n) d[py * n + px] = col; } }
      }
    }
    // filled ellipse; c is a colour or fn(x, y, nx, ny) -> colour (0 skips)
    function ell(g, cx, cy, rx, ry, c) {
      const { n, d } = g, fn = typeof c === 'function';
      for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(n - 1, Math.ceil(cy + ry)); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(n - 1, Math.ceil(cx + rx)); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        const v = fn ? c(x, y, nx, ny) : c;
        if (v) d[y * n + x] = v;
      }
    }
    // cel shading on a sphere normal: tones T = [shadow, mid, lit, highlight], hard steps
    function cel(nx, ny, L, T) {
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = nx * L[0] + ny * L[1] + nz * L[2];
      return l > 0.9 ? T[3] : l > 0.5 ? T[2] : l > 0.05 ? T[1] : T[0];
    }
    // a stepped halo: rings toward `col`, strongest in the middle (pixel-art glow, no blur)
    function glow(g, cx, cy, r, col, steps = 4, a = 0.6) {
      const { n, d } = g;
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(n - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
        const t = 1 - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
        if (t <= 0) continue;
        const k = Math.ceil(t * steps) / steps, i = y * n + x;
        d[i] = mix(d[i], col, k * a);
      }
    }
    // 1-cell outline in `col` round every cell where mask is set, drawn outside it
    function edge(g, mask, col) {
      const { n, d } = g;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (mask[i]) continue;
        if ((x > 0 && mask[i - 1]) || (x < n - 1 && mask[i + 1]) || (y > 0 && mask[i - n]) || (y < n - 1 && mask[i + n])) d[i] = col;
      }
    }
    const hash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    // bands of flat colour from y0 to y1 (top to bottom) with a one-row checker at each seam
    function bands(g, y0, y1, cols) {
      const { n, d } = g, k = cols.length;
      for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
        const v = (y - y0) / (y1 - y0) * k, b = Math.min(k - 1, Math.floor(v)), seam = b > 0 && y === Math.ceil(y0 + b * (y1 - y0) / k);
        for (let x = 0; x < n; x++) d[y * n + x] = seam && ((x + y) & 1) ? cols[b - 1] : cols[b];
      }
    }
    function thick(g, x0, y0, x1, y1, w, c) { const h = (w - 1) / 2; line(g, x0, y0, x1, y1, (x, y) => rect(g, x - Math.floor(h), y - Math.floor(h), w, w, c)); }
    // a short ramp of hard tones from one colour: [deep, shadow, base, lit, highlight]
    const tones = c => [shade(c, 0.35), shade(c, 0.62), c, mix(c, WHITE, 0.3), mix(c, WHITE, 0.7)];
    // A scratch layer the size of the grid: draw one object into it with the
    // usual helpers (it has n and d), then commit() it onto the picture with a
    // 1-cell ink outline round it, so overlapping objects stay readable.
    function layer(n) { return { n, d: new Uint32Array(n * n) }; }
    function commit(g, L, ink) {
      const { n, d } = g, s = L.d;
      if (ink) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (s[i]) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
      }
      for (let i = 0; i < n * n; i++) if (s[i]) { d[i] = s[i]; s[i] = 0; }
    }
    // a turned solid (cup, vase, bottle): half-width prof(v) for v = 0 (top) .. 1 (bottom), cel shaded across
    function lathe(g, cx, y0, y1, prof, T, side = -0.6) {
      const { n, d } = g;
      for (let y = Math.max(0, Math.ceil(y0)); y < Math.min(n, Math.ceil(y1)); y++) {
        const r = prof((y + 0.5 - y0) / (y1 - y0));
        if (r < 0.5) continue;
        for (let x = Math.max(0, Math.round(cx - r)); x < Math.min(n, Math.round(cx + r)); x++) {
          const nx = (x + 0.5 - cx) / r;
          d[y * n + x] = cel(nx, 0, [side, -0.3, 0.75], [T[1], T[1], T[2], T[3]]);
          if (nx > side * 0.55 - 0.12 && nx < side * 0.55 + 0.1 && T[4]) d[y * n + x] = T[4];
        }
      }
    }
    // An alternative mode drawn on a coarser grid of about m cells, blown up into
    // the stage's own grid (whose size the original's R draws decide), so the
    // reworked modes keep their chunky look. build(g2) returns the frame function.
    function chunky(g, m, build) {
      const k = Math.max(1, Math.round(g.n / m)), mm = Math.floor(g.n / k);
      const g2 = { n: mm, d: new Uint32Array(mm * mm), S: g.S, input: g.input, sound: g.sound, alt: g.alt, home: g.home };
      const f = build(g2);
      return (t, dt, fi) => {
        f(t, dt, fi);
        const { n, d } = g, s = g2.d;
        for (let y = 0; y < n; y++) { const sy = Math.min(mm - 1, (y / k) | 0) * mm; for (let x = 0; x < n; x++) d[y * n + x] = s[sy + Math.min(mm - 1, (x / k) | 0)]; }
      };
    }
    return { hx, pal, spr, blit, ell, cel, glow, edge, hash, bands, thick, tones, layer, commit, lathe, chunky };
  })();
  const K = U.K4;
  // the original look: always on a prototype's opening variation, and on half the
  // others; the other half get an extra mode. Drawn from g.alt, never from R.
  const ogLook = g => g.home || g.alt() < 0.5;
  // Traits: T names what a variation rolled (shown in the large view); alt() rolls a new trait from
  // g.alt with weights, after every existing draw, and the opening variation always keeps `home`
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const alt = (g, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = g.alt() * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };

  add({
    name: 'Metro', seed: 0, sizes: [100, 200], fps: 12,
    interactive: 'Click to start a new line from where you click.',
    recipe: 'A transit diagram that lays itself out in fat pixel lines: lines run only at right angles and diagonals, grow stop by stop beside a river, meet at interchanges, and then the trains start to run. Light, night, blueprint or sepia. Click to start a new line.',
    make(R, U, g) {
      const { n } = g, off = n * 0.08;
      let m = 14, u = (n - 2 * off) / m, w = Math.max(2, Math.round(n / 45));
      const COLS = [rgb(220, 36, 31), rgb(0, 40, 168), rgb(0, 128, 52), rgb(250, 200, 0), rgb(130, 24, 100), rgb(239, 123, 16), rgb(137, 78, 36), rgb(236, 140, 170), rgb(0, 160, 226), rgb(110, 190, 160)];
      const dark = R.bool(0.3), scheme = ogLook(g) ? (dark ? 'dark' : 'light') : g.alt.pick(['blue', 'sepia', dark ? 'light' : 'dark']), SCH = { light: ['#f6f2e8', '#b6d6ec', '#1e1e28', '#ffffff'], dark: ['#16181e', '#1c304a', '#ececec', '#16181e'], blue: ['#1a3a7a', '#24488a', '#e8f0ff', '#1a3a7a'], sepia: ['#ecdcb8', '#c8b48a', '#3a2a18', '#f6ead0'] }[scheme].map(K.hx);
      const [ground, river, ink, stop] = SCH;
      T(g, 'Scheme', { light: 'Day', dark: 'Night', blue: 'Blueprint', sepia: 'Sepia' }[scheme]);
      // new traits: how fine the network's lattice is, and what water it is drawn beside
      const net = T(g, 'Network', alt(g, 'City', [['City', 3], ['Dense', 1.2], ['Bold', 1.2]])), water = T(g, 'Water', alt(g, 'River', [['River', 3], ['Canal', 1], ['Two Rivers', 1], ['Dry', 0.6]]));
      if (net === 'Dense') m = 18; else if (net === 'Bold') { m = 10; w = Math.max(3, Math.round(n / 32)); }
      u = (n - 2 * off) / m; T(g, 'Grid', n);
      if (scheme === 'blue') COLS.splice(0, COLS.length, ...['#ffffff', '#ffd23a', '#7ad0ff', '#ff8a8a', '#a8ffa8', '#ffb07a'].map(K.hx));
      if (scheme === 'sepia') COLS.splice(0, COLS.length, ...['#8a2a1a', '#2a4a6a', '#3a6a2a', '#c8901a', '#6a3a6a', '#1a1a1a'].map(K.hx));
      const at = p => [Math.round(off + p[0] * u), Math.round(off + p[1] * u)];
      let map = null, born = 0;
      function build() {
        const cols = R.shuffle(COLS.slice()), L = R.int(4, 7), seen = new Map(), lines = [];
        for (let l = 0; l < L; l++) {
          let x = R.int(1, m - 1), y = R.int(1, m - 1), di = R.int(0, 7);
          const pts = [[x, y]];
          for (let s = 0; s < 60 && pts.length < 11; s++) {
            if (R() < 0.4) di = (di + R.sign() + 8) % 8;
            const len = R.int(1, 3), nx = x + D8[di][0] * len, ny = y + D8[di][1] * len;
            if (nx < 1 || ny < 1 || nx > m - 1 || ny > m - 1) { di = (di + R.pick([2, 3, 5, 6])) % 8; continue; }
            x = nx; y = ny; pts.push([x, y]);
          }
          const cum = [0];
          for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.max(Math.abs(pts[i][0] - pts[i - 1][0]), Math.abs(pts[i][1] - pts[i - 1][1])));
          for (const p of pts) { const k = p[0] * 100 + p[1]; seen.set(k, (seen.get(k) || 0) + 1); }
          lines.push({ pts, cum, c: cols[l % cols.length], start: 0.6 + l * 1.4, trains: [R(), R()] });
        }
        const rv = [];
        for (let i = 0; i <= 7; i++) rv.push([-0.5 + i * (m + 1) / 7, m * 0.5 + R.range(-3.5, 3.5)]);
        // a canal runs dead straight with one right-angled step; a second river mirrors the first
        if (water === 'Canal') { const y0 = Math.round(rv[2][1]), y1 = Math.round(rv[5][1]); rv.forEach((p, i) => { p[1] = i < 4 ? y0 : y1; }); rv.splice(4, 0, [rv[3][0], y1]); }
        const rv2 = water === 'Two Rivers' ? rv.map(([x, y]) => [x, m - y + (y > m / 2 ? -1.5 : 1.5)]) : null;
        return { lines, seen, rv, rv2 };
      }
      // the point `s` lattice units along a line
      function along(L, s) {
        const { pts, cum } = L;
        let i = 1;
        while (i < pts.length - 1 && cum[i] < s) i++;
        const f = U.clamp((s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1));
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
      }
      // a short bar across a line's end, the way transit maps mark a terminus
      function terminus(p, q, c) {
        const [x, y] = at(p), dx = Math.sign(q[0] - p[0]), dy = Math.sign(q[1] - p[1]), h = w >> 1;
        // perpendicular to the last segment, w thick and 3w long
        for (let k = -w; k <= w; k++) rect(g, x - h - dy * k, y - h + dx * k, w, w, c);
      }
      return (t) => {
        // the first map opens already a few seconds into its drawing, so the first frame is never empty
        if (!map || t - born > 34) { const first = !map; map = build(); born = first ? t - 5 : t; }
        const age = t - born;
        for (const tp of g.input.taps()) {
          // a new line grows from the clicked lattice point
          const A = g.alt;   // a click never draws from R
          let x = Math.max(1, Math.min(m - 1, Math.round((tp.x * n - off) / u))), y = Math.max(1, Math.min(m - 1, Math.round((tp.y * n - off) / u))), di = A.int(0, 7);
          const pts = [[x, y]];
          for (let q = 0; q < 60 && pts.length < 10; q++) { if (A() < 0.4) di = (di + A.sign() + 8) % 8; const len = A.int(1, 3), nx = x + D8[di][0] * len, ny = y + D8[di][1] * len; if (nx < 1 || ny < 1 || nx > m - 1 || ny > m - 1) { di = (di + A.pick([2, 3, 5, 6])) % 8; continue; } x = nx; y = ny; pts.push([x, y]); }
          const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.max(Math.abs(pts[i][0] - pts[i - 1][0]), Math.abs(pts[i][1] - pts[i - 1][1])));
          // visitors' lines join the map; only the newest four are kept, the map's own lines always stay
          map.lines.push({ pts, cum, c: A.pick(COLS), start: age, trains: [A(), A()], user: true });
          if (map.lines.filter(L => L.user).length > 4) map.lines.splice(map.lines.findIndex(L => L.user), 1);
          map.seen.clear();
          for (const L of map.lines) for (const p of L.pts) { const k = p[0] * 100 + p[1]; map.seen.set(k, (map.seen.get(k) || 0) + 1); }
        }
        g.d.fill(ground);
        if (water !== 'Dry') for (const rv of [map.rv, map.rv2]) if (rv) for (let i = 1; i < rv.length; i++) { const a = at(rv[i - 1]), b = at(rv[i]); thick(g, a[0], a[1], b[0], b[1], Math.round(w * 2.2), river); }
        for (const L of map.lines) {
          const grown = Math.min(L.cum[L.cum.length - 1], (age - L.start) * 3.2);
          if (grown <= 0) continue;
          for (let i = 1; i < L.pts.length && L.cum[i - 1] < grown; i++) {
            const a = at(L.pts[i - 1]), b = at(L.cum[i] <= grown ? L.pts[i] : along(L, grown));
            thick(g, a[0], a[1], b[0], b[1], w, L.c);
          }
          const last = L.pts.length - 1;
          if (last > 0) { terminus(L.pts[0], L.pts[1], L.c); if (grown >= L.cum[last]) terminus(L.pts[last], L.pts[last - 1], L.c); }
          // stations: a tick beside the line, or an interchange ring where lines meet
          for (let i = 0; i < L.pts.length && L.cum[i] <= grown; i++) {
            const p = L.pts[i], [x, y] = at(p);
            if (map.seen.get(p[0] * 100 + p[1]) > 1) continue;
            const q = L.pts[Math.min(i + 1, L.pts.length - 1)], r0 = L.pts[Math.max(i - 1, 0)], dx = Math.sign(q[0] - r0[0]), dy = Math.sign(q[1] - r0[1]);
            rect(g, x - (w >> 1) - dy * w, y - (w >> 1) + dx * w, w, w, L.c);
          }
        }
        for (const L of map.lines) {
          const total = L.cum[L.cum.length - 1], grown = (age - L.start) * 3.2;
          for (let i = 0; i < L.pts.length && L.cum[i] <= grown; i++) {
            const p = L.pts[i];
            if (map.seen.get(p[0] * 100 + p[1]) < 2) continue;
            const [x, y] = at(p);
            disc(g, x + 0.5, y + 0.5, w * 1.25, ink); disc(g, x + 0.5, y + 0.5, w * 0.7, stop);
          }
          if (grown < total + 1) continue;
          for (const ph of L.trains) {
            let s = ((age - L.start - total / 3.2) * 1.1 + ph * total * 2) % (total * 2);
            if (s > total) s = total * 2 - s;
            const [x, y] = at(along(L, s));
            rect(g, x - w + 1, y - w + 1, w * 2 - 1, w * 2 - 1, ink); rect(g, x - (w >> 1), y - (w >> 1), w, w, stop);
          }
        }
        dissolve(g, (age - 32) / 2, ground);
      };
    },
  });

  // the lab's helpers for Treasure Map (import-daily-issue.mjs)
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
  const wpick = (R, opts) => { let s = 0; for (const o of opts) s += o[1]; let r = R() * s; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };

  const TM_SPR = {
    mount: K.spr(['...o...', '..oSo..', '.oLLDo.', 'oLLLDD.', 'oLLDDDo']),
    hill: K.spr(['..oo..', '.oLDo.', 'oLLDDo']),
    palm: K.spr(['g.g.g', '.gGg.', '..t..', '..t..', '.o.o.']),
    pine: K.spr(['..o..', '.oGo.', 'oGGgo', '.oGo.', '..t..']),
    skull: K.spr(['..ooooo..', '.oWWWWWo.', 'oWWoWoWWo', 'oWWoWoWWo', '.oWWoWWo.', '..oWoWo..', '..ooooo..']),
    volc: K.spr(['..oFFo..', '.oDDDDoo', 'oDDLLDDo', 'oDDLLDDo', 'oDDDDDDo']),
    fort: K.spr(['o.o.o.o.o', 'oLLLLLLLo', 'oLLoLoLLo', 'oLDDDDDLo', 'oLLLLLLLo', 'ooooooooo']),
    light: K.spr(['..o..', '.oYo.', '.oWo.', '.oRo.', '.oWo.', '.oRo.', 'oWWWo']),
    boat: K.spr(['..o..', '..W..', '.WWo.', 'oHHHo', '.ooo.']),
    galleon: K.spr(['....r....', '...oWo...', '..oWWWo..', '.oWWoWWo.', '....o....', 'oHHHHHHHo', '.oHHHHHo.', '..ooooo..']),
    junk: K.spr(['...rrr...', '..rWWWr..', '..rWWWr..', '...rWr...', 'oHHHHHHHo', '.oHHHHHo.']),
    holoCraft: K.spr(['...g...', '..gCg..', '.gCCCg.', 'cCCHCCc', '..c.c..']),
    tronCraft: K.spr(['...w...', '..wCw..', '.wCWCw.', 'aCCCCCw', '..a.a..']),
    nn: K.spr(['k..k', 'kk.k', 'k.kk', 'k..k']),
  };

  // the lab's helpers for Treasure Map (import-daily-issue.mjs)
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
  add({
    name: 'Treasure Map', countTraits: ["Chart","At Sea","Atmosphere","Rare Find"], seed: 0, sizes: [80, 100], fps: 12,
    interactive: 'Tap anywhere to plant a new X (or splash sea & spin compass); hold and drag to sail the ship and sweep the spyglass.',
    recipe: 'A hand-charted pixel treasure map with diverse archipelagos, landmarks (skull crag, volcano, lighthouse, ruined fort, twin falls), compass rose, rhumb lines, sea creatures or galleons, and an animated dotted route walking to the X. Tap to move the X or splash the sea; hold and drag to steer the ship and sweep a spyglass.',
    make(R, U, g) {
      const { n, d } = g, s = n / 80, half = n * 0.5;
      const leg = legOf(g, 'Treasure Map', ['Astral Brass', 'Holo-Atlas Deck', 'Laser Topo Grid']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard trait rolls (always draw the same R stream so R never shifts on legendaries)
      const chartRoll = wpick(R, [['Parchment', 38], ['Aged Hide', 24], ['Sea Chart', 22], ['Midnight Map', 16]]);
      const archRoll = wpick(R, [['Twin Isles', 30], ['Crescent Atoll', 24], ['Skull Isle', 22], ['Three Cays', 16], ['Sunken Ring', 8]]);
      const markRoll = wpick(R, [['Skull Crag', 28], ['Volcano', 24], ['Lighthouse', 20], ['Ruined Fort', 18], ['Twin Falls', 10]]);
      const seaRoll = wpick(R, [['Galleon', 32], ['Sea Serpent', 26], ['Kraken', 18], ['Whale Pod', 14], ['Ghost Sloop', 10]]);
      const atmoRoll = wpick(R, [['Trade Winds', 36], ['Squall', 24], ['Sunburst', 22], ['Lantern Glow', 18]]);
      const chartName = g.home ? 'Parchment' : chartRoll;
      const archName = g.home ? 'Twin Isles' : archRoll;
      const markName = g.home ? 'Skull Crag' : markRoll;
      const seaName = g.home ? 'Galleon' : seaRoll;
      const atmoName = g.home ? 'Trade Winds' : atmoRoll;

      // Legendary-specific traits from leg.R (each rolls 3 visible traits)
      let legT1 = '', legT2 = '', legT3 = '';
      if (leg) {
        if (leg.id === 0) {
          legT1 = wpick(leg.R, [['Lapis', 40], ['Obsidian', 32], ['Malachite', 28]]);
          legT2 = wpick(leg.R, [['Burnished Gold', 42], ['Rose Copper', 30], ['Moon Silver', 28]]);
          legT3 = wpick(leg.R, [['Solar Eclipse', 36], ['Comet Arc', 34], ['Zodiac Ring', 30]]);
          T(g, 'Enamel', legT1); T(g, 'Metal', legT2); T(g, 'Transit', legT3); T(g, 'Archipelago', archName);
        } else if (leg.id === 1) {
          legT1 = wpick(leg.R, [['Cyan & Gold', 40], ['Solar Amber', 32], ['Prism Violet', 28]]);
          legT2 = wpick(leg.R, [['Ring Deck', 38], ['Tri-Core', 34], ['Orbital Pad', 28]]);
          legT3 = wpick(leg.R, [['Holo-Scanlines', 38], ['Contour Slice', 32], ['Tactical Lock', 30]]);
          T(g, 'Projection', legT1); T(g, 'Emitter', legT2); T(g, 'Scan Mode', legT3); T(g, 'Archipelago', archName);
        } else {
          legT1 = wpick(leg.R, [['Tron Cyan', 40], ['Clu Amber', 32], ['Synth Magenta', 28]]);
          legT2 = wpick(leg.R, [['Perspective', 38], ['Hex Matrix', 32], ['Circuit Bus', 30]]);
          legT3 = wpick(leg.R, [['Linear Sweep', 38], ['Radar Arc', 34], ['Cross-Scan', 28]]);
          T(g, 'Laser', legT1); T(g, 'Matrix', legT2); T(g, 'Scanner', legT3); T(g, 'Archipelago', archName);
        }
      }
      let rf = null;
      if (!leg) {
        T(g, 'Chart', chartName);
        T(g, 'Archipelago', archName);
        T(g, 'Landmark', markName);
        T(g, 'At Sea', seaName);
        T(g, 'Atmosphere', atmoName);
        rf = rareOf(g, 'Treasure Map', 'Wax Seal', 'Pirate Parrot');
        T(g, 'Rare Find', rf.label);
      }

      // Curated OKLCH-disciplined ramps (zero #000000, zero #1afe49)
      const STD_PAL = {
        Parchment: {
          sea: ['#efe0b8', '#e3ce9b', '#cfb178', '#b0884c'],
          border: ['#6e4620', '#482a12', '#2f1a0b'],
          sand: '#f8eed2', land: ['#92a84e', '#638034', '#3f5724'],
          mt: ['#d8c08e', '#a48454', '#f8f0d8'],
          ink: '#2d1a0d', rhumb: '#cfb482', wave: '#ba9962', foam: '#fbf4de',
          red: '#cc2c1e', redHi: '#f45e42', gold: '#f2c144', goldHi: '#fff0a6',
          sail: '#fbf4e2', hull: '#6a3c1e', water: '#5890a4', dark: false,
        },
        'Aged Hide': {
          sea: ['#d9be8e', '#c6a56e', '#a88148', '#805a2c'],
          border: ['#543318', '#38200e', '#241308'],
          sand: '#ebd9ac', land: ['#788f44', '#4e682c', '#32471d'],
          mt: ['#c2a472', '#8a683e', '#ede0bc'],
          ink: '#221208', rhumb: '#b5925b', wave: '#9c7844', foam: '#f2e4be',
          red: '#b8221c', redHi: '#e84c36', gold: '#e8b33c', goldHi: '#ffea98',
          sail: '#efe2c2', hull: '#542d16', water: '#4c7c88', dark: false,
        },
        'Sea Chart': {
          sea: ['#a8c6c2', '#8eb4b4', '#6d989d', '#49737c'],
          border: ['#3a5662', '#243a46', '#16252f'],
          sand: '#f2e1b4', land: ['#dfc282', '#c09c5a', '#8e6b38'],
          mt: ['#b58f52', '#7e5c30', '#f5ebd0'],
          ink: '#182834', rhumb: '#7ea4a8', wave: '#5e8890', foam: '#e6f2ee',
          red: '#cf3224', redHi: '#f7644a', gold: '#f0be46', goldHi: '#fff0aa',
          sail: '#f6f2e6', hull: '#4e2e1c', water: '#629eb0', dark: false,
        },
        'Midnight Map': {
          sea: ['#1c3054', '#152544', '#0f1b34', '#0a1226'],
          border: ['#2a446e', '#172848', '#080e1d'],
          sand: '#d8e0ea', land: ['#9bb0c4', '#6e88a2', '#47617c'],
          mt: ['#d2b46e', '#94783e', '#f5e8bc'],
          ink: '#081020', rhumb: '#2a4674', wave: '#325282', foam: '#d2e2f2',
          red: '#ff5240', redHi: '#ff967a', gold: '#f4c852', goldHi: '#fff2b4',
          sail: '#e6eef8', hull: '#7e5232', water: '#58a0d4', dark: true,
        },
      };

      const hx = K.hx;
      let pal;
      if (!leg) {
        const sp = STD_PAL[chartName];
        pal = {
          sea: sp.sea.map(hx), border: sp.border.map(hx), sand: hx(sp.sand),
          land: sp.land.map(hx), mt: sp.mt.map(hx), ink: hx(sp.ink),
          rhumb: hx(sp.rhumb), wave: hx(sp.wave), foam: hx(sp.foam),
          red: hx(sp.red), redHi: hx(sp.redHi), gold: hx(sp.gold), goldHi: hx(sp.goldHi),
          sail: hx(sp.sail), hull: hx(sp.hull), water: hx(sp.water), dark: sp.dark,
        };
      } else if (leg.id === 0) {
        const en = {
          Lapis: ['#13254c', '#0e1d3d', '#09142c', '#060d1e', '#1f3b72', '#2c5092'],
          Obsidian: ['#221836', '#181028', '#110b1d', '#0a0714', '#362652', '#4a356e'],
          Malachite: ['#103030', '#0b2426', '#071a1c', '#051114', '#1a4c4a', '#266864'],
        }[legT1];
        const mt = {
          'Burnished Gold': ['#4c3210', '#865b1e', '#c69238', '#e8c464', '#fff0a8', '#ff643c'],
          'Rose Copper': ['#4e241a', '#8c4432', '#c87256', '#ea9e7e', '#ffe0c4', '#ffca54'],
          'Moon Silver': ['#2a3444', '#566882', '#92a8c2', '#c8daf0', '#f4f8ff', '#ff6e5a'],
        }[legT2];
        pal = {
          sea: en.slice(0, 4).map(hx), border: [hx(mt[1]), hx(mt[2]), hx(mt[0])],
          sand: hx(mt[3]), land: [hx(mt[2]), hx(mt[1]), hx(mt[0])],
          mt: [hx(mt[3]), hx(mt[1]), hx(mt[4])], ink: hx(en[3]),
          rhumb: hx(en[4]), wave: hx(en[5]), foam: hx(mt[4]),
          red: hx(mt[5]), redHi: hx(mt[4]), gold: hx(mt[3]), goldHi: hx(mt[4]),
          sail: hx(mt[4]), hull: hx(mt[1]), water: hx(en[5]), dark: true,
          metal: mt.map(hx),
        };
      } else if (leg.id === 1) {
        // Holo-Atlas Deck: Futuristic Volumetric Hologram Deck (OKLCH ramps, zero #000000 / #1afe49)
        const vd = {
          'Cyan & Gold': ['#060b18', '#0a1226', '#101d3a', '#182b52'],
          'Solar Amber': ['#070a18', '#0d1228', '#151c3c', '#1e2854'],
          'Prism Violet': ['#08061a', '#100c2c', '#191342', '#241c5a'],
        }[legT1];
        const ho = {
          'Cyan & Gold': ['#0b2c46', '#145a82', '#22a4d6', '#56e6ff', '#cefaff'],
          'Solar Amber': ['#381d0a', '#7c4012', '#d27a1c', '#ffc042', '#fff2ac'],
          'Prism Violet': ['#240e40', '#54208a', '#9640e0', '#d682ff', '#f6dcff'],
        }[legT1];
        const ac = {
          'Cyan & Gold': ['#764410', '#d68a1e', '#ffc83c', '#fff3a8'],
          'Solar Amber': ['#104c68', '#22a4d6', '#66ecff', '#d6fbff'],
          'Prism Violet': ['#0e525c', '#1ec8cc', '#62f8ec', '#d4fff9'],
        }[legT1];
        const dk = ['#131d2e', '#22334e', '#3a5478', '#6c90ba', '#c8e2fa'];
        pal = {
          sea: vd.map(hx), border: [hx(ho[2]), hx(ho[3]), hx(vd[0])],
          sand: hx(ho[2]), land: [hx(ho[1]), hx(ho[2]), hx(ho[3])],
          mt: [hx(ho[3]), hx(ho[1]), hx(ac[3])], ink: hx(vd[0]),
          rhumb: hx(ho[0]), wave: hx(ho[1]), foam: hx(ho[4]),
          red: hx(ac[2]), redHi: hx(ac[3]), gold: hx(ac[2]), goldHi: hx(ac[3]),
          sail: hx(ho[4]), hull: hx(dk[2]), water: hx(ho[3]), dark: true,
          holo: ho.map(hx), accent: ac.map(hx), deck: dk.map(hx),
        };
      } else {
        // Laser Topo Grid: Tron-like Laser Wireframe Matrix on pitch-dark indigo void
        const vd = {
          'Tron Cyan': ['#050718', '#080c24', '#0e163a', '#162454'],
          'Clu Amber': ['#08061a', '#0f0a28', '#1a123e', '#261c56'],
          'Synth Magenta': ['#070518', '#0e0926', '#19103c', '#261856'],
        }[legT1];
        const wr = {
          'Tron Cyan': ['#0c2f5c', '#1672b0', '#24ccff', '#8ef4ff', '#eafdff'],
          'Clu Amber': ['#4d1e08', '#a8460e', '#ff8e1c', '#ffd46a', '#fff6ce'],
          'Synth Magenta': ['#480a3a', '#a41a78', '#ff36b4', '#ff9ae0', '#ffe6f9'],
        }[legT1];
        const ac = {
          'Tron Cyan': ['#6c2a08', '#d66014', '#ff9824', '#ffe488'],
          'Clu Amber': ['#0c4866', '#1caae0', '#5ef0ff', '#d8fcff'],
          'Synth Magenta': ['#0c4c60', '#1ebadc', '#60f4ff', '#daffff'],
        }[legT1];
        pal = {
          sea: vd.map(hx), border: [hx(wr[1]), hx(wr[2]), hx(vd[0])],
          sand: hx(wr[2]), land: [hx(wr[1]), hx(wr[2]), hx(wr[3])],
          mt: [hx(wr[2]), hx(wr[0]), hx(wr[4])], ink: hx(vd[0]),
          rhumb: hx(wr[0]), wave: hx(wr[1]), foam: hx(wr[4]),
          red: hx(ac[2]), redHi: hx(ac[3]), gold: hx(ac[2]), goldHi: hx(ac[3]),
          sail: hx(wr[4]), hull: hx(wr[1]), water: hx(wr[2]), dark: true,
          wire: wr.map(hx), accent: ac.map(hx),
        };
      }

      const bg = new Uint32Array(n * n);
      const land = new Uint8Array(n * n);
      const coast = new Uint8Array(n * n);
      const H = new Float32Array(n * n);
      const nz = U.noise(R);
      const tilt = R.range(0, TAU);
      const mrg = leg && leg.id === 0 ? Math.round(n * 0.13) : leg && leg.id === 2 ? Math.round(n * 0.08) : Math.round(n * 0.095);
      const mrgBot = leg && leg.id === 1 ? Math.round(n * 0.24) : mrg;
      const emY = Math.round(n * 0.875);

      // Archipelago height field generator
      const cays = [];
      if (archName === 'Twin Isles') {
        const ax = Math.cos(tilt) * n * 0.175, ay = Math.sin(tilt) * n * 0.155;
        cays.push({ x: half - ax * 0.78, y: half - ay * 0.78, rx: n * 0.21, ry: n * 0.19 });
        cays.push({ x: half + ax * 1.08, y: half + ay * 1.08, rx: n * 0.135, ry: n * 0.125 });
      } else if (archName === 'Skull Isle') {
        cays.push({ x: half + R.range(-0.04, 0.04) * n, y: half + R.range(-0.03, 0.03) * n, rx: n * 0.275, ry: n * 0.245 });
        cays.push({ x: half + Math.cos(tilt) * n * 0.29, y: half + Math.sin(tilt) * n * 0.25, rx: n * 0.075, ry: n * 0.07 });
      } else if (archName === 'Three Cays') {
        for (let k = 0; k < 3; k++) {
          const a = tilt + k * (TAU / 3) + R.range(-0.22, 0.22);
          const dist = n * (k === 0 ? 0.19 : R.range(0.19, 0.23));
          cays.push({ x: half + Math.cos(a) * dist, y: half + Math.sin(a) * dist * 0.9, rx: n * (k === 0 ? 0.155 : 0.125), ry: n * (k === 0 ? 0.145 : 0.115) });
        }
      }
      const mouthAng = R.range(0, TAU);
      const whirlX = half + R.range(-0.03, 0.03) * n, whirlY = half + R.range(-0.03, 0.03) * n;
      const f = 3.2 / n;
      // Fast coarse-grid 2-octave simplex noise with bilinear interpolation (4x fewer noise evals -> make < 8ms!)
      const gw = (n >> 1) + 2, cg = new Float32Array(gw * gw);
      for (let gy = 0; gy < gw; gy++) {
        const py = gy * 2 * f;
        for (let gx = 0; gx < gw; gx++) {
          const px = gx * 2 * f;
          cg[gy * gw + gx] = nz.n2(px, py) * 0.68 + nz.n2(px * 2.07 + 7.1, py * 2.07 + 3.4) * 0.32;
        }
      }
      const noiseBuf = new Float32Array(n * n);

      const needRC_H = archName === 'Crescent Atoll' || archName === 'Sunken Ring' || (leg && leg.id === 0);
      for (let y = 0; y < n; y++) {
        const gy = y >> 1, fy = (y & 1) * 0.5, r0 = gy * gw, r1 = r0 + gw;
        const ny = y - half, ny2 = ny * ny;
        for (let x = 0; x < n; x++) {
          const i = y * n + x, gx = x >> 1, fx = (x & 1) * 0.5;
          const a = cg[r0 + gx] + (cg[r0 + gx + 1] - cg[r0 + gx]) * fx;
          const b = cg[r1 + gx] + (cg[r1 + gx + 1] - cg[r1 + gx]) * fx;
          const nRaw = a + (b - a) * fy;
          const nx = x - half, rC = needRC_H ? Math.sqrt(nx * nx + ny2) : 0;
          noiseBuf[i] = nRaw;
          const nv = nRaw * 0.34;
          let h = -1;
          if (archName === 'Crescent Atoll') {
            const ang = Math.atan2(ny, nx);
            let da = Math.abs(((ang - mouthAng + Math.PI * 3) % TAU) - Math.PI);
            const ring = 1 - Math.abs(rC - n * 0.215) / (n * 0.105);
            const cut = da < 0.72 ? (0.72 - da) * 1.9 : 0;
            h = ring - cut + nv * 0.85;
          } else if (archName === 'Sunken Ring') {
            const ang = Math.atan2(ny, nx) + tilt;
            const ring = 1 - Math.abs(rC - n * 0.225) / (n * 0.092);
            const breaks = Math.sin(ang * 3.0) * 0.36;
            h = ring + breaks + nv * 0.7;
          } else {
            for (let k = 0; k < cays.length; k++) {
              const c = cays[k], ux = (x - c.x) / c.rx, uy = (y - c.y) / c.ry;
              const v = 1 - Math.sqrt(ux * ux + uy * uy);
              if (v > h) h = v;
            }
            if (archName === 'Twin Isles') {
              const midX = (cays[0].x * 0.42 + cays[1].x * 0.58), midY = (cays[0].y * 0.42 + cays[1].y * 0.58);
              const mx = x - midX, my = y - midY, dMid = Math.sqrt(mx * mx + my * my) / (n * 0.085);
              if (dMid < 1) h -= (1 - dMid) * 0.42;
            } else if (archName === 'Skull Isle') {
              const c1x = x - (half - n * 0.22), c1y = y - (half + n * 0.1);
              const cove1 = Math.sqrt(c1x * c1x + c1y * c1y) / (n * 0.11);
              const c2x = x - (half + n * 0.22), c2y = y - (half - n * 0.08);
              const cove2 = Math.sqrt(c2x * c2x + c2y * c2y) / (n * 0.1);
              if (cove1 < 1) h -= (1 - cove1) * 0.55;
              if (cove2 < 1) h -= (1 - cove2) * 0.48;
            }
            h += nv;
          }
          // Taper cleanly near edges (or astrolabe bezel / floating holo-plate bounds)
          const edgeD = leg && leg.id === 0
            ? (n * 0.395 - rC)
            : leg && leg.id === 1
              ? Math.min(x - mrg * 0.9, n - 1 - x - mrg * 0.9, y - mrg * 0.85, (n - mrgBot) - y)
              : Math.min(x, y, n - 1 - x, n - 1 - y) - mrg * 0.78;
          if (edgeD < 5 * s) h -= (5 * s - edgeD) / (4.5 * s);
          H[i] = h;
          land[i] = h > 0 ? 1 : 0;
        }
      }

      // Compute coast & shallow ring masks
      for (let y = 1; y < n - 1; y++) {
        for (let x = 1; x < n - 1; x++) {
          const i = y * n + x;
          if (land[i] && (!land[i - 1] || !land[i + 1] || !land[i - n] || !land[i + n])) coast[i] = 1;
        }
      }

      // Helper writing to static bg
      const bgPut = (x, y, c) => { const ix = Math.round(x), iy = Math.round(y); if (ix >= 0 && iy >= 0 && ix < n && iy < n) bg[iy * n + ix] = c; };
      const bgMix = (x, y, c, a) => { const ix = Math.round(x), iy = Math.round(y); if (ix >= 0 && iy >= 0 && ix < n && iy < n) { const ii = iy * n + ix; bg[ii] = mix(bg[ii], c, a); } };
      const bgLine = (x0, y0, x1, y1, c, step = 1) => {
        const dx = x1 - x0, dy = y1 - y0, L = Math.max(Math.abs(dx), Math.abs(dy));
        for (let k = 0; k <= L; k += step) bgPut(x0 + dx * (k / (L || 1)), y0 + dy * (k / (L || 1)), c);
      };

      // ---- Bake Static Background (Sea, Border, Land, Topography) ----
      const holoEdges = []; // shimmering holographic rim pixels for Holo-Atlas Deck
      const holoSlices = leg && leg.id === 1 ? Array.from({ length: 16 }, () => []) : null;
      const wireMask = leg && leg.id === 2 ? new Uint8Array(n * n) : null;
      const wireNodes = []; // pulsing matrix nodes for Laser Topo Grid
      const waterGlints = []; // shimmering water pixels
      const plateBot = n - mrgBot;

      const needRC_BG = leg && (leg.id === 0 || leg.id === 2);
      for (let y = 0; y < n; y++) {
        const dy = y - half, dy2 = dy * dy;
        for (let x = 0; x < n; x++) {
          const i = y * n + x;
          const e = Math.min(x, y, n - 1 - x, n - 1 - y);
          const dx = x - half, rC = needRC_BG ? Math.sqrt(dx * dx + dy2) : 0;
          let c = pal.sea[0];

          if (leg && leg.id === 0) {
            // Astral Brass: deep celestial enamel disc inside riveted brass bezel
            const rOuter = n * 0.475, rMid = n * 0.435, rInner = n * 0.405;
            if (rC > rOuter) {
              c = pal.sea[3];
            } else if (rC > rInner) {
              const ang = Math.atan2(dy, dx);
              const lit = Math.cos(ang + 0.85) * 0.5 + 0.5;
              const ringBand = rC > rOuter - 1.2 * s || rC < rInner + 1.2 * s;
              const degTick = Math.abs(rC - rMid) < 1.2 * s && (Math.round(((ang + Math.PI) / TAU) * 48) % 2 === 0);
              c = ringBand ? pal.metal[0] : degTick ? pal.metal[4] : lit > 0.65 ? pal.metal[3] : lit > 0.32 ? pal.metal[2] : pal.metal[1];
            } else {
              const grad = rC / rInner;
              c = grad > 0.78 ? pal.sea[2] : grad > 0.45 ? pal.sea[1] : pal.sea[0];
              // Subtle engraved concentric latitude rings & rhumb spokes
              if (Math.abs(rC - n * 0.28) < 0.55 || Math.abs(rC - n * 0.14) < 0.55) c = pal.rhumb;
              else if (Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.65) {
                if ((x + y) % 3 === 0) c = pal.rhumb;
              }
            }
          } else if (leg && leg.id === 1) {
            // Holo-Atlas Deck: Deep bridge chamber void + upward volumetric projection cone + floating holo-grid plate
            const ny01 = y / n;
            c = ny01 > 0.72 ? pal.sea[2] : ny01 > 0.35 ? pal.sea[1] : pal.sea[0];
            // Volumetric light cone fanning upward from emitter core (half, emY) to floating holo-plate edges
            if (y <= emY && y >= mrg - 2) {
              const coneF = (emY - y) / Math.max(1, emY - mrg);
              const halfW = n * (0.14 + coneF * 0.32);
              const absX = Math.abs(dx);
              if (absX < halfW) {
                const edgeSoft = 1 - absX / halfW;
                const beamBoost = (y & 1) === 0 ? 0.34 : 0.18;
                c = mix(c, pal.holo[1], beamBoost * (0.35 + edgeSoft * 0.65));
                // Crisp volumetric fan rays rising from emitter aperture
                if (Math.abs(absX - halfW * 0.96) < 0.9 || Math.abs(absX - halfW * 0.52) < 0.65) {
                  c = mix(c, pal.holo[2], 0.42);
                }
              }
            }
            // Floating holographic chart plate grid (subtle glowing coordinate lattice)
            if (x >= mrg && x <= n - mrg && y >= mrg && y <= plateBot) {
              const gx = (x - mrg) % 8, gy = (y - mrg) % 8;
              if (gx === 0 && gy === 0) c = pal.holo[2];
              else if ((gx === 0 || gy === 0) && ((x + y) & 1) === 0) c = mix(c, pal.holo[1], 0.45);
              else if ((y & 1) === 0) c = mix(c, pal.holo[0], 0.38);
            }
          } else if (leg && leg.id === 2) {
            // Laser Topo Grid: Pitch-dark deep indigo-black void with glowing Tron perspective/hex/circuit matrix
            const hLineY = Math.round(mrg + 7 * s);
            c = rC < n * 0.34 ? pal.sea[1] : pal.sea[0];
            if (e >= 4 && e < n) {
              if (legT2 === 'Perspective') {
                if (y < hLineY) {
                  const tSky = y / Math.max(1, hLineY);
                  c = tSky > 0.72 ? pal.sea[3] : tSky > 0.38 ? pal.sea[2] : pal.sea[0];
                } else if (y === hLineY) {
                  c = pal.wire[2];
                } else {
                  const depth = (y - hLineY) / Math.max(1, n - mrg - hLineY);
                  const perspZ = 1 / (depth + 0.16);
                  const rayU = (dx / (n * 0.5)) * (0.28 + depth * 1.45);
                  const hGrid = Math.abs((perspZ * 2.15) - Math.round(perspZ * 2.15)) < 0.082;
                  const vGrid = Math.abs(rayU * 5.2 - Math.round(rayU * 5.2)) < 0.042 * (1 + depth * 0.25);
                  if (hGrid && vGrid) { c = pal.wire[2]; if (K.hash(x, y, 23) < 0.25) wireNodes.push(i); }
                  else if (hGrid || vGrid) c = depth > 0.55 ? pal.wire[1] : pal.wire[0];
                }
              } else if (legT2 === 'Hex Matrix') {
                const cell = 8;
                const row = Math.floor(y / 7);
                const hx0 = ((x + (row & 1) * 4) % cell);
                const hy0 = y % 7;
                const onEdge = (hy0 === 0 && hx0 >= 2 && hx0 <= 6) || (hy0 > 0 && hy0 < 4 && (hx0 === 2 - (hy0 >> 1) || hx0 === 6 + (hy0 >> 1))) || (hy0 >= 4 && (hx0 === (hy0 - 3) || hx0 === 7 - (hy0 - 4)));
                if (onEdge) c = (hy0 === 0 && (hx0 === 2 || hx0 === 6)) ? pal.wire[2] : pal.wire[0];
                if (hy0 === 0 && hx0 === 2 && K.hash(x, y, 37) < 0.35) wireNodes.push(i);
              } else {
                // Circuit Bus: sleek 45-degree routed PCB/Tron conduits radiating from corners
                const gx = x % 10, gy = y % 10;
                const diag = Math.abs(((x + y) % 16) - 8) === 0 || Math.abs(((x - y + 256) % 16) - 8) === 0;
                if (gx === 0 && gy === 0) { c = pal.wire[2]; if (K.hash(x, y, 51) < 0.35) wireNodes.push(i); }
                else if (gx === 0 || gy === 0) c = pal.wire[0];
                else if (diag && (e < Math.round(16 * s) || ((x >> 3) + (y >> 3)) % 3 === 0)) c = pal.wire[0];
              }
            }
          } else {
            // Standard Cartography: ragged scorched / inked chart border + stained parchment or tinted sea
            const borderLim = 6 * s;
            let inBorder = false;
            if (e < borderLim) {
              const rag = K.hash(x, y, 5) * 1.8 * s + (noiseBuf[i] + 0.5) * 1.8 * s;
              if (e < 1.2 * s + rag * 0.45) { c = pal.border[2]; inBorder = true; }
              else if (e < 2.4 * s + rag * 0.6) { c = pal.border[1]; inBorder = true; }
              else if (e < 3.6 * s + rag * 0.5) { c = pal.border[0]; inBorder = true; }
            }
            if (!inBorder) {
              const st = noiseBuf[i] + 0.5;
              c = st > 0.66 ? pal.sea[1] : st < 0.32 && chartName === 'Midnight Map' ? pal.sea[2] : pal.sea[0];
              if (e < 5.2 * s && K.hash(x, y, 17) < 0.22) c = pal.sea[2];
              if ((chartName === 'Sea Chart' || chartName === 'Midnight Map') && e === Math.round(4.6 * s)) {
                c = ((x + y) >> 2) & 1 ? pal.ink : pal.sand;
              }
            }
          }

          // Paint land elevation bands
          if (land[i]) {
            const h = H[i];
            if (leg && leg.id === 0) {
              // Hammered metal relief island with lit top-left facet & engraved contour ring
              const slope = (x > 0 && y > 0) ? (h - H[(y - 1) * n + (x - 1)]) : 0;
              if (coast[i]) c = pal.metal[4];
              else if (h > 0.56) c = slope > -0.01 ? pal.metal[4] : pal.metal[3];
              else if (h > 0.24) c = slope > 0 ? pal.metal[3] : pal.metal[2];
              else c = pal.metal[1];
              if (Math.abs(h - 0.35) < 0.03) c = pal.metal[0];
            } else if (leg && leg.id === 1) {
              // Holo-Atlas Deck base footprint shadow on floating plate (3D extruded hologram drawn right after loop!)
              c = coast[i] ? pal.holo[2] : mix(c, pal.holo[0], 0.72);
            } else if (leg && leg.id === 2) {
              // Laser Topo Grid: obsidian-indigo dark core with crisp neon topographic contour isobars & blazing shoreline
              if (coast[i]) {
                c = pal.wire[4];
                wireMask[i] = 2;
              } else if (Math.abs(h - 0.20) < 0.028 || Math.abs(h - 0.40) < 0.028 || Math.abs(h - 0.60) < 0.03) {
                c = h > 0.5 ? pal.wire[3] : pal.wire[2];
                wireMask[i] = 1;
              } else {
                c = h > 0.45 ? pal.sea[2] : h > 0.2 ? pal.sea[1] : pal.sea[0];
              }
            } else {
              // Standard cel-stepped cartography island
              if (coast[i]) c = pal.ink;
              else if (h > 0.56) c = pal.land[2];
              else if (h > 0.22) c = pal.land[1];
              else if (h > 0.09) c = pal.land[0];
              else c = pal.sand;
              if (!coast[i] && h <= 0.14 && x > 1 && y > 1 && coast[(y - 1) * n + (x - 1)]) c = pal.foam;
            }
          } else {
            // Shallow shoreline contour ring & ripple dots on open water
            const borderSafe = leg && leg.id === 0 ? rC < n * 0.39 : e > Math.round(5.5 * s);
            if (borderSafe && !leg) {
              let d2 = false, d4 = false;
              if (x >= 2 && x < n - 2 && y >= 2 && y < n - 2) {
                if (land[i - 2] || land[i + 2] || land[i - 2 * n] || land[i + 2 * n]) d2 = true;
                else if (x >= 4 && x < n - 4 && y >= 4 && y < n - 4 && (land[i - 4] || land[i + 4] || land[i - 4 * n] || land[i + 4 * n])) d4 = true;
              }
              if (d2 && ((x + y) & 1) === 0) c = pal.wave;
              else if (d4 && ((x + y) % 3 === 0)) c = pal.rhumb;
              if (d2 && K.hash(x, y, 83) < 0.08) waterGlints.push(i);
            } else if (borderSafe && leg && leg.id === 2) {
              // Crisp stepped 1-2px neon outer glow spill around laser wireframe island coasts
              if (x >= 1 && x < n - 1 && y >= 1 && y < n - 1 && (land[i - 1] || land[i + 1] || land[i - n] || land[i + n])) {
                c = pal.wire[1];
              } else if (x >= 2 && x < n - 2 && y >= 2 && y < n - 2 && (land[i - 2] || land[i + 2] || land[i - 2 * n] || land[i + 2 * n])) {
                c = mix(c, pal.wire[0], 0.72);
              }
            }
          }
          bg[i] = c;
        }
      }

      // ---- Post-Bake 3D Volumetric Hologram (leg 1) & 3D Laser Wireframe Mesh + Bezel (leg 2) ----
      if (leg && leg.id === 1) {
        // 1. Back-to-front 3D volumetric holographic terrain extrusion (lifted upward by elevation!)
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            const i = y * n + x;
            if (!land[i]) continue;
            const h = H[i];
            const lift = Math.min(Math.round(5.5 * s), Math.max(1, Math.floor(h * 7.2 * s)));
            const topY = y - lift;
            // Vertical translucent holographic extrusion wall with crisp scanline banding
            for (let py = y; py > topY; py--) {
              if (py < 0 || py >= n) continue;
              const wallC = coast[i]
                ? ((py & 1) ? pal.holo[2] : pal.holo[1])
                : ((py & 1) ? pal.holo[1] : pal.holo[0]);
              bg[py * n + x] = mix(bg[py * n + x], wallC, coast[i] ? 0.85 : 0.65);
            }
            // Top holographic terrace cap + crisp glowing contour rims (translucent scanlined interior, no flat blobs!)
            if (topY >= 0 && topY < n) {
              const ti = topY * n + x;
              const isContour = Math.abs(h - 0.24) < 0.030 || Math.abs(h - 0.46) < 0.030 || Math.abs(h - 0.64) < 0.032;
              let capC;
              if (coast[i]) {
                capC = pal.holo[4];
                if (K.hash(x, y, 67) < 0.45) holoEdges.push(ti);
              } else if (isContour) {
                capC = h > 0.42 ? pal.accent[2] : pal.holo[3];
                if (K.hash(x, y, 79) < 0.35) holoEdges.push(ti);
              } else if (h > 0.52) {
                capC = ((topY & 1) === 0) ? pal.holo[3] : pal.holo[2];
                if (K.hash(x, y, 73) < 0.22) holoEdges.push(ti);
              } else if (h > 0.26) {
                capC = ((topY & 1) === 0) ? pal.holo[2] : pal.holo[1];
              } else {
                capC = ((topY & 1) === 0) ? pal.holo[1] : pal.holo[0];
              }
              bg[ti] = capC;
              // Bucket into 16 elevation slices for ultra-fast animated Contour Slice mode!
              const sl = Math.min(15, Math.max(0, Math.floor(h * 18)));
              if (holoSlices[sl].length < 180) holoSlices[sl].push(ti);
            }
          }
        }
        // 2. Floating Holo-Plate crisp glowing frame & HUD corner brackets
        const pL = mrg - 1, pR = n - mrg, pT = mrg - 1, pB = plateBot + 1;
        bgLine(pL, pT, pR, pT, pal.holo[1]); bgLine(pL, pB, pR, pB, pal.holo[2]);
        bgLine(pL, pT, pL, pB, pal.holo[1]); bgLine(pR, pT, pR, pB, pal.holo[1]);
        const bLen = Math.round(6 * s);
        for (const [cx, cy, sx, sy] of [[pL, pT, 1, 1], [pR, pT, -1, 1], [pL, pB, 1, -1], [pR, pB, -1, -1]]) {
          bgLine(cx, cy, cx + sx * bLen, cy, pal.holo[4]);
          bgLine(cx, cy, cx, cy + sy * bLen, pal.holo[4]);
          bgPut(cx + sx, cy + sy, pal.accent[2]);
        }
        // Top HUD telemetry ticks
        for (let k = 0; k < 7; k++) {
          const tx0 = Math.round(half - 12 * s + k * 4 * s);
          bgPut(tx0, pT - 2, k === 3 ? pal.accent[2] : pal.holo[2]);
          bgPut(tx0 + 1, pT - 2, k === 3 ? pal.accent[3] : pal.holo[1]);
        }
        // 3. Sleek Brushed-Titanium Emitter Pedestal at Bottom (3 distinct hardware designs via legT2!)
        if (legT2 === 'Ring Deck') {
          const rx = n * 0.40, ry = n * 0.068;
          for (let yy = -Math.ceil(ry + 3); yy <= Math.ceil(ry + 3); yy++) {
            for (let xx = -Math.ceil(rx + 3); xx <= Math.ceil(rx + 3); xx++) {
              const px = Math.round(half + xx), py = emY + yy;
              if (px < 0 || py < 0 || px >= n || py >= n) continue;
              const u = (xx * xx) / (rx * rx) + (yy * yy) / (ry * ry);
              const uLow = (xx * xx) / ((rx + 1) * (rx + 1)) + ((yy - 2.2 * s) * (yy - 2.2 * s)) / (ry * ry);
              if (u <= 1.0) {
                const lit = 0.5 - (xx / rx) * 0.35 + (yy > 0 ? 0.25 : -0.15);
                if (u < 0.34) bg[py * n + px] = u < 0.14 ? pal.holo[4] : pal.holo[3];
                else if (u < 0.52) bg[py * n + px] = pal.holo[1];
                else if (u > 0.82) bg[py * n + px] = (yy > 0 && Math.abs(xx) < rx * 0.5) ? pal.deck[4] : lit > 0.55 ? pal.deck[3] : pal.deck[2];
                else bg[py * n + px] = pal.deck[0];
              } else if (uLow <= 1.0 && yy > 0) {
                bg[py * n + px] = Math.abs(xx) < rx * 0.25 ? pal.deck[2] : pal.deck[1];
              }
            }
          }
          // Lateral thruster/stabilizer pods
          for (const side of [-1, 1]) {
            const sx0 = Math.round(half + side * (rx + 1));
            bgPut(sx0, emY, pal.deck[3]); bgPut(sx0 + side, emY, pal.accent[2]);
            bgPut(sx0, emY + 1, pal.deck[1]);
          }
        } else if (legT2 === 'Tri-Core') {
          const bw = Math.round(n * 0.39), bh = Math.round(4.5 * s);
          for (let yy = -bh; yy <= bh; yy++) {
            const shrink = Math.max(0, -yy) * 1.4;
            const wRow = Math.round(bw - shrink);
            for (let xx = -wRow; xx <= wRow; xx++) {
              const px = Math.round(half + xx), py = emY + yy;
              if (px < 0 || py < 0 || px >= n || py >= n) continue;
              const isEdge = Math.abs(xx) >= wRow - 1 || yy === -bh || yy === bh;
              const litSpec = yy === -bh + 1 && Math.abs(xx) < wRow * 0.4;
              bg[py * n + px] = yy === -bh ? pal.deck[4] : litSpec ? pal.deck[3] : isEdge ? pal.deck[2] : yy > 1 ? pal.deck[0] : pal.deck[1];
            }
          }
          // Three glowing emitter nodes & converging projection beams + front accent status slits
          for (const ox of [-Math.round(n * 0.21), 0, Math.round(n * 0.21)]) {
            const ex = Math.round(half + ox), ey = emY - bh;
            for (let dx = -2; dx <= 2; dx++) {
              bgPut(ex + dx, ey, Math.abs(dx) <= 1 ? pal.holo[4] : pal.holo[2]);
              bgPut(ex + dx, ey + 1, Math.abs(dx) <= 1 ? pal.holo[3] : pal.holo[1]);
            }
            bgPut(ex, emY + 1, pal.accent[2]); bgPut(ex - 1, emY + 1, pal.holo[2]); bgPut(ex + 1, emY + 1, pal.holo[2]);
            bgLine(ex, ey - 1, Math.round(half + ox * 1.65), plateBot + 1, pal.holo[2]);
          }
        } else {
          // Orbital Pad: sleek command console deck with front telemetry LED strip
          const bw = Math.round(n * 0.43), bh = Math.round(4.2 * s);
          for (let yy = -bh; yy <= bh; yy++) {
            const wRow = yy < 0 ? bw + yy : bw;
            for (let xx = -wRow; xx <= wRow; xx++) {
              const px = Math.round(half + xx), py = emY + yy;
              if (px < 0 || py < 0 || px >= n || py >= n) continue;
              if (yy === -bh) bg[py * n + px] = Math.abs(xx) < bw * 0.65 ? pal.holo[3] : pal.deck[3];
              else if (yy === -bh + 1 && Math.abs(xx) < bw * 0.58) bg[py * n + px] = pal.holo[4];
              else if (yy === 1 && (Math.abs(xx) % 5 === 0) && Math.abs(xx) < bw - 4) bg[py * n + px] = (Math.abs(xx) % 10 === 0) ? pal.accent[2] : pal.holo[3];
              else if (yy === bh) bg[py * n + px] = pal.deck[0];
              else bg[py * n + px] = Math.abs(xx) >= wRow - 1 ? pal.deck[3] : pal.deck[1];
            }
          }
        }
      } else if (leg && leg.id === 2) {
        // 1. 3D Displaced Laser Wireframe Terrain Mesh inside every island!
        const meshStep = Math.max(5, Math.round(5.5 * s));
        for (let y = mrg; y < n - mrg; y++) {
          for (let x = mrg; x < n - mrg; x++) {
            const i = y * n + x;
            if (!land[i]) continue;
            const onX = (x % meshStep) === 0, onY = (y % meshStep) === 0;
            if (!onX && !onY) continue;
            const h = H[i];
            const lift = Math.round(h * 6.5 * s);
            const py = y - lift;
            if (py >= mrg && py < n - mrg) {
              const pi = py * n + x;
              const mc = (onX && onY) ? pal.wire[4] : h > 0.42 ? pal.wire[3] : pal.wire[2];
              bg[pi] = mc;
              wireMask[pi] = Math.max(wireMask[pi], (onX && onY) ? 2 : 1);
            }
          }
        }
        // 2. Razor-sharp Chamfered Tron Neon Frame & Corner Circuit Traces
        const b1 = 2, b2 = 4, ch = Math.round(6 * s);
        for (let k = ch; k < n - ch; k++) {
          bgPut(k, b1, pal.wire[2]); bgPut(k, n - 1 - b1, pal.wire[2]);
          bgPut(b1, k, pal.wire[2]); bgPut(n - 1 - b1, k, pal.wire[2]);
          if (k % 3 !== 0) {
            bgPut(k, b2, pal.wire[0]); bgPut(k, n - 1 - b2, pal.wire[0]);
            bgPut(b2, k, pal.wire[0]); bgPut(n - 1 - b2, k, pal.wire[0]);
          }
        }
        // 45-degree beveled neon corners
        for (let q = 0; q <= ch - b1; q++) {
          bgPut(b1 + q, ch - q, pal.wire[4]); bgPut(n - 1 - b1 - q, ch - q, pal.wire[4]);
          bgPut(b1 + q, n - 1 - ch + q, pal.wire[4]); bgPut(n - 1 - b1 - q, n - 1 - ch + q, pal.wire[4]);
        }
        // Bright corner accent nodes
        for (const [cx, cy] of [[b1 + 1, ch + 1], [n - 2 - b1, ch + 1], [b1 + 1, n - 2 - ch], [n - 2 - b1, n - 2 - ch]]) {
          bgPut(cx, cy, pal.accent[2]);
        }
      }

      // Subtle compass rhumb lines across open water (standard Trade Winds / Sunburst / Sea Chart / Midnight)
      const roseMargin = leg && leg.id === 0 ? Math.round(n * 0.264) : leg && leg.id === 1 ? Math.round(n * 0.19) : Math.round(n * 0.185);
      const RC = leg && leg.id === 1
        ? [
          [n - roseMargin, roseMargin + Math.round(6 * s)],
          [roseMargin, roseMargin + Math.round(6 * s)],
        ]
        : [
          [n - roseMargin, roseMargin + Math.round(2 * s)],
          [roseMargin, roseMargin + Math.round(2 * s)],
          [n - roseMargin, n - roseMargin],
          [roseMargin, n - roseMargin],
        ];
      let rose = RC[0], bestRose = 1e9;
      for (const [rx, ry] of RC) {
        let cnt = 0;
        for (let yy = ry - 8; yy <= ry + 8; yy++) for (let xx = rx - 8; xx <= rx + 8; xx++) {
          if (xx >= 0 && yy >= 0 && xx < n && yy < n && land[yy * n + xx]) cnt++;
        }
        if (cnt < bestRose) { bestRose = cnt; rose = [rx, ry]; }
      }
      if ((!leg && (atmoName === 'Trade Winds' || atmoName === 'Sunburst' || chartName === 'Sea Chart' || chartName === 'Midnight Map')) || (leg && leg.id === 0)) {
        const [rx, ry] = rose;
        for (let k = 0; k < 16; k++) {
          const a = k * (TAU / 16), ca = Math.cos(a), sa = Math.sin(a);
          for (let q = Math.round(8 * s); q < n * 1.1; q += 2) {
            const px = Math.round(rx + ca * q), py = Math.round(ry + sa * q);
            if (px < mrg || py < mrg || px >= n - mrg || py >= n - mrg) break;
            if (leg && leg.id === 0 && Math.hypot(px - half, py - half) > n * 0.395) break;
            const idx = py * n + px;
            if (!land[idx]) bg[idx] = pal.rhumb;
          }
        }
      }

      // Standard open-sea wave crests (staggered, clean of land & rose)
      if (!leg) {
        const stepY = Math.round(7 * s), stepX = Math.round(10 * s);
        for (let y = mrg + 2; y < n - mrg - 2; y += stepY) {
          for (let x0 = mrg + 2 + (((y / stepY) | 0) & 1) * (stepX >> 1); x0 < n - mrg - 4; x0 += stepX) {
            if (Math.hypot(x0 - rose[0], y - rose[1]) < 9 * s) continue;
            let clear = true;
            for (let dy = -2; dy <= 2 && clear; dy++) for (let dx = -2; dx <= 4; dx++) {
              const xx = x0 + dx, yy = y + dy;
              if (xx < 0 || yy < 0 || xx >= n || yy >= n || land[yy * n + xx]) { clear = false; break; }
            }
            if (!clear) continue;
            bgPut(x0, y, pal.wave); bgPut(x0 + 1, y - 1, pal.wave); bgPut(x0 + 2, y, pal.wave);
            if (K.hash(x0, y, 41) < 0.32) waterGlints.push(y * n + x0 + 1);
          }
        }
      }

      // Legendary-specific static celestial / holographic / vector motifs
      if (leg && leg.id === 0) {
        // Astral Brass corner celestial emblem outside the astrolabe bezel
        for (const [cx, cy] of [[4, 4], [n - 5, 4], [4, n - 5], [n - 5, n - 5]]) {
          bgPut(cx, cy, pal.metal[4]);
          bgPut(cx - 1, cy, pal.metal[2]); bgPut(cx + 1, cy, pal.metal[2]);
          bgPut(cx, cy - 1, pal.metal[2]); bgPut(cx, cy + 1, pal.metal[2]);
        }
        if (legT3 === 'Solar Eclipse') {
          const ex = rose[0] > half ? Math.round(n * 0.24) : Math.round(n * 0.76);
          const ey = rose[1] > half ? Math.round(n * 0.24) : Math.round(n * 0.76);
          for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) {
            const r = Math.hypot(xx, yy);
            if (r > 3.0 && r <= 4.6) bgPut(ex + xx, ey + yy, pal.metal[4]);
            else if (r <= 3.0) bgPut(ex + xx, ey + yy, pal.sea[3]);
          }
        }
      } else if (leg && leg.id === 1) {
        // Holo-Atlas Deck corner HUD telemetry data block opposite the azimuth dial
        const hx0 = rose[0] > half ? Math.round(mrg + 2 * s) : Math.round(n - mrg - 11 * s);
        const hy0 = Math.round(mrg + 2 * s);
        for (let r = 0; r < 3; r++) {
          const len = (r === 1 ? 8 : r === 0 ? 6 : 4);
          for (let q = 0; q < len; q++) bgPut(hx0 + q, hy0 + r * 2, q === 0 ? pal.accent[2] : pal.holo[2]);
        }
      }

      // ---- Place Main Centerpiece Landmark & Secondary Terrain Features ----
      let peakX = Math.round(half), peakY = Math.round(half), peakH = -9;
      for (let y = mrg; y < n - mrgBot; y++) for (let x = mrg; x < n - mrg; x++) {
        const h = H[y * n + x];
        if (h > peakH) { peakH = h; peakX = x; peakY = y; }
      }
      // Find a coastal headland for Lighthouse
      let headX = peakX, headY = peakY, bestHead = -9;
      for (let y = mrg + 2; y < n - mrgBot - 2; y++) for (let x = mrg + 2; x < n - mrg - 2; x++) {
        const i = y * n + x;
        if (land[i] && !coast[i] && H[i] > 0.1 && H[i] < 0.42) {
          const score = Math.hypot(x - rose[0], y - rose[1]) * 0.02 + (y < half ? 1.2 : 0) + K.hash(x, y, 7) * 0.4;
          if (score > bestHead) { bestHead = score; headX = x; headY = y; }
        }
      }
      const mainMark = {
        x: markName === 'Lighthouse' ? headX : peakX,
        y: markName === 'Lighthouse' ? headY : peakY,
        kind: markName,
      };

      const spots = [];
      const minMarkSq = (7.5 * s) * (7.5 * s), minSpotSq = (5.5 * s) * (5.5 * s);
      for (let k = 0; k < 800 && spots.length < 18; k++) {
        const x = R.int(mrg + 2, n - mrg - 3), y = R.int(mrg + 2, n - mrg - 3), h = H[y * n + x];
        if (y < n - mrgBot - 2 && h > 0.16) {
          const dmx = x - mainMark.x, dmy = y - mainMark.y;
          if (dmx * dmx + dmy * dmy > minMarkSq) {
            let far = true;
            for (let j = 0; j < spots.length; j++) {
              const dx = spots[j].x - x, dy = spots[j].y - y;
              if (dx * dx + dy * dy < minSpotSq) { far = false; break; }
            }
            if (far) spots.push({ x, y, kind: h > 0.48 ? 'mount' : R.bool(0.32) ? 'hill' : 'tree' });
          }
        }
      }

      // Use hoisted pixel-art sprites (zero per-make allocation)
      const { mount: MOUNT_SP, hill: HILL_SP, palm: PALM_SP, pine: PINE_SP, skull: SKULL_SP, volc: VOLC_SP, fort: FORT_SP, light: LIGHT_SP, boat: BOAT_SP, galleon: GALLEON_SP, junk: JUNK_SP, holoCraft: HOLO_SP, tronCraft: TRON_SP, nn: NN_SP } = TM_SPR;

      // Bake static landmarks into bg so frame() stays < 0.25 ms!
      const bgG = { n, d: bg };
      const treeSp = chartName === 'Sea Chart' ? PINE_SP : PALM_SP;
      const isHoloOrTron = leg && (leg.id === 1 || leg.id === 2);
      const liftAt = (px, py) => (leg && (leg.id === 1 || leg.id === 2)) ? Math.round(Math.max(0, H[U.clamp(py, 0, n - 1) * n + U.clamp(px, 0, n - 1)]) * (leg.id === 1 ? 6.5 : 5.5) * s) : 0;
      for (const p of spots) {
        const ly = p.y - liftAt(p.x, p.y);
        if (isHoloOrTron) {
          // Futuristic holographic / laser-wireframe elevation spires & waypoint markers
          if (p.kind === 'mount') {
            const peakC = leg.id === 1 ? pal.holo[4] : pal.wire[4];
            const midC = leg.id === 1 ? pal.holo[3] : pal.wire[2];
            bgLine(p.x - 3, ly + 1, p.x, ly - 3, midC);
            bgLine(p.x + 3, ly + 1, p.x, ly - 3, midC);
            bgPut(p.x, ly - 3, peakC);
            if (wireMask && ly >= 2 && ly < n - 2) wireMask[(ly - 2) * n + p.x] = 2;
          } else if (p.kind === 'hill') {
            const c0 = leg.id === 1 ? pal.holo[3] : pal.wire[2];
            bgPut(p.x, ly - 1, c0); bgPut(p.x - 1, ly, c0); bgPut(p.x + 1, ly, c0);
          } else {
            // Subtle holo-node / vector spire
            bgPut(p.x, ly, leg.id === 1 ? pal.holo[3] : pal.wire[2]);
            bgPut(p.x, ly - 1, leg.id === 1 ? pal.accent[2] : pal.wire[3]);
          }
        } else if (p.kind === 'mount') {
          K.blit(bgG, MOUNT_SP, p.x - 3, p.y - 3, { o: pal.ink, S: pal.mt[2], L: pal.mt[0], D: pal.mt[1] });
        } else if (p.kind === 'hill') {
          K.blit(bgG, HILL_SP, p.x - 3, p.y - 2, { o: pal.ink, L: pal.land[0], D: pal.land[2] });
        } else {
          K.blit(bgG, treeSp, p.x - 2, p.y - 4, { o: pal.ink, g: pal.land[2], G: pal.land[1], t: pal.hull });
        }
      }
      // Bake centerpiece landmark base (lifted neatly onto 3D terrain peak for Holo/Tron!)
      const mmY = mainMark.y - liftAt(mainMark.x, mainMark.y);
      const mmOutline = leg && leg.id === 1 ? pal.holo[3] : leg && leg.id === 2 ? pal.wire[3] : pal.ink;
      const mmFill = leg && leg.id === 1 ? pal.accent[3] : leg && leg.id === 2 ? pal.sea[0] : pal.mt[2];
      if (mainMark.kind === 'Skull Crag') {
        K.blit(bgG, SKULL_SP, mainMark.x - 4, mmY - 4, { o: mmOutline, W: mmFill });
      } else if (mainMark.kind === 'Volcano') {
        K.blit(bgG, VOLC_SP, mainMark.x - 4, mmY - 3, { o: mmOutline, F: pal.redHi, L: pal.mt[0], D: pal.mt[1] });
      } else if (mainMark.kind === 'Ruined Fort') {
        K.blit(bgG, FORT_SP, mainMark.x - 4, mmY - 3, { o: mmOutline, L: mmFill, D: pal.mt[1] });
      } else if (mainMark.kind === 'Lighthouse') {
        K.blit(bgG, LIGHT_SP, mainMark.x - 2, mmY - 5, { o: mmOutline, Y: pal.goldHi, W: pal.sail, R: pal.red });
      } else if (mainMark.kind === 'Twin Falls') {
        K.blit(bgG, MOUNT_SP, mainMark.x - 3, mmY - 4, { o: mmOutline, S: pal.mt[2], L: pal.mt[0], D: pal.mt[1] });
        // Carve a short river down from the peak
        let rx = mainMark.x, ry = mmY + 1;
        for (let k = 0; k < 10 && ry < n - mrgBot; k++) {
          bgPut(rx, ry, pal.water); bgPut(rx + 1, ry, pal.foam);
          ry++; if ((k & 1) === 0) rx += (rx < half ? -1 : 1);
          if (!land[U.clamp(ry, 0, n - 1) * n + U.clamp(rx, 0, n - 1)]) break;
        }
      }

      // Bake static compass rose dial & N letter (high-contrast on both light & dark seas!)
      const roseInk = pal.dark ? (leg && leg.id === 0 ? pal.metal[3] : leg && leg.id === 1 ? pal.holo[3] : leg && leg.id === 2 ? pal.wire[3] : pal.sand) : pal.ink;
      const roseMid = pal.dark ? (leg && leg.id === 0 ? pal.metal[2] : leg && leg.id === 1 ? pal.holo[1] : leg && leg.id === 2 ? pal.wire[1] : pal.rhumb) : pal.wave;
      {
        const [rx, ry] = rose, rr = Math.round(5 * s);
        // Clean circular compass backing disc so rose always reads cleanly even over waves or edge of shore
        for (let yy = -rr - 1; yy <= rr + 1; yy++) for (let xx = -rr - 1; xx <= rr + 1; xx++) {
          if (xx * xx + yy * yy <= (rr + 1) * (rr + 1)) {
            const px = rx + xx, py = ry + yy;
            if (px >= 0 && py >= 0 && px < n && py < n && (land[py * n + px] || pal.dark)) {
              bg[py * n + px] = pal.sea[0];
            }
          }
        }
        // Compass outer circle & cardinal ticks
        for (let a = 0; a < 36; a++) {
          const ang = a * (TAU / 36);
          bgPut(rx + Math.cos(ang) * rr, ry + Math.sin(ang) * rr, roseInk);
        }
        bgLine(rx - rr - 1, ry, rx + rr + 1, ry, roseInk);
        bgLine(rx, ry - rr - 1, rx, ry + rr + 1, roseInk);
        // Diagonal short ticks
        const dr = Math.round(rr * 0.65);
        bgLine(rx - dr, ry - dr, rx + dr, ry + dr, roseMid);
        bgLine(rx - dr, ry + dr, rx + dr, ry - dr, roseMid);
        K.blit(bgG, NN_SP, rx - 2, ry - rr - 6, { k: pal.dark ? pal.goldHi : pal.ink });
      }

      // ---- Pick Anchored Boat, Sea Patrol Path & Initial Treasure X ----
      const beaches = [];
      const roseMin10Sq = (10 * s) * (10 * s);
      for (let y = mrg + 2; y < n - mrgBot - 2; y++) for (let x = mrg + 2; x < n - mrg - 2; x++) {
        const i = y * n + x;
        if (!land[i] && (land[i + 1] || land[i - 1] || land[i + n] || land[i - n])) {
          const dx = x - rose[0], dy = y - rose[1];
          if (dx * dx + dy * dy > roseMin10Sq) beaches.push([x, y]);
        }
      }
      const boat = beaches.length ? beaches[R.int(0, beaches.length - 1)] : [mrg + 4, Math.round((mrg + plateBot) * 0.5)];

      // Choose X solidly inland (never clipped on the coast) and far from the anchored boat!
      const landPts = [];
      const markMin65Sq = (6.5 * s) * (6.5 * s);
      for (let y = mrg + 3; y < n - mrgBot - 3; y += 2) for (let x = mrg + 3; x < n - mrg - 3; x += 2) {
        const i = y * n + x;
        if (land[i] && H[i] > 0.14 && !coast[i] && land[i - 2] && land[i + 2] && land[i - 2 * n] && land[i + 2 * n]) {
          const dx = x - mainMark.x, dy = y - mainMark.y;
          if (dx * dx + dy * dy > markMin65Sq) landPts.push([x, y]);
        }
      }
      if (!landPts.length) {
        for (let y = mrg + 2; y < n - mrgBot - 2; y += 2) for (let x = mrg + 2; x < n - mrg - 2; x += 2) {
          if (land[y * n + x] && !coast[y * n + x]) landPts.push([x, y]);
        }
      }
      landPts.sort((a, b) => ((b[0] - boat[0]) * (b[0] - boat[0]) + (b[1] - boat[1]) * (b[1] - boat[1])) - ((a[0] - boat[0]) * (a[0] - boat[0]) + (a[1] - boat[1]) * (a[1] - boat[1])));
      const initXPt = landPts.length ? landPts[R.int(0, Math.min(8, landPts.length - 1))] : [Math.round(half), Math.round((mrg + plateBot) * 0.5)];
      let tx = initXPt[0], ty = initXPt[1], xOnSea = false;

      // Open-sea patrol anchor for ship / serpent / kraken / whale
      const seaPts = [];
      const roseMin12Sq = (12 * s) * (12 * s), astMaxSq = (n * 0.36) * (n * 0.36);
      for (let y = mrg + 5; y < n - mrgBot - 5; y += 3) for (let x = mrg + 5; x < n - mrg - 5; x += 3) {
        if (leg && leg.id === 0) { const dx = x - half, dy = y - half; if (dx * dx + dy * dy > astMaxSq) continue; }
        const rdx = x - rose[0], rdy = y - rose[1];
        if (rdx * rdx + rdy * rdy < roseMin12Sq) continue;
        let ok = true;
        for (let dy = -4; dy <= 4 && ok; dy += 2) for (let dx = -4; dx <= 4; dx += 2) {
          if (land[(y + dy) * n + (x + dx)]) { ok = false; break; }
        }
        if (ok) seaPts.push([x, y]);
      }
      const seaHome = seaPts.length ? seaPts[R.int(0, seaPts.length - 1)] : [rose[0] > half ? mrg + 10 : n - mrg - 10, n - mrgBot - 8];
      let shipX = seaHome[0], shipY = seaHome[1], shipDir = 1;
      let shipTargetX = seaHome[0], shipTargetY = seaHome[1], shipManual = 0;

      // Deterministic route builder (never calls R!)
      let route = [], born = -1.8, tapCounter = 0;
      function plot(tNow, seedK) {
        route = []; born = tNow;
        // Pick 1-2 intermediate waypoints near spots or curved midpoint
        const dx = tx - boat[0], dy = ty - boat[1], dist = Math.hypot(dx, dy) || 1;
        const perpX = -dy / dist, perpY = dx / dist;
        const bend = ((seedK & 1) ? 1 : -1) * Math.min(12 * s, dist * 0.28);
        const mx1 = U.clamp(boat[0] + dx * 0.36 + perpX * bend, mrg + 2, n - mrg - 3);
        const my1 = U.clamp(boat[1] + dy * 0.36 + perpY * bend, mrg + 2, n - mrg - 3);
        const mx2 = U.clamp(boat[0] + dx * 0.70 - perpX * bend * 0.55, mrg + 2, n - mrg - 3);
        const my2 = U.clamp(boat[1] + dy * 0.70 - perpY * bend * 0.55, mrg + 2, n - mrg - 3);
        const pts = [boat, [mx1, my1], [mx2, my2], [tx, ty]];
        for (let k = 1; k < pts.length; k++) {
          const [ax, ay] = pts[k - 1], [bx, by] = pts[k], L = Math.hypot(bx - ax, by - ay);
          const steps = Math.max(2, Math.ceil(L));
          for (let q = 0; q < steps; q++) {
            const u = q / steps;
            const wob = Math.sin(q * 0.55 + k * 2.1) * 0.65;
            route.push([ax + (bx - ax) * u + perpX * wob, ay + (by - ay) * u + perpY * wob]);
          }
        }
        route.push([tx, ty]);
      }
      plot(-1.8, R.int(0, 7));

      // Pre-seeded ambient particles (stars, embers, gulls, rain, fireflies)
      const stars = [];
      for (let k = 0; k < 28; k++) {
        const sx = R.int(mrg, n - mrg - 1), sy = R.int(mrg, n - mrg - 1);
        if (!land[sy * n + sx] && (!leg || leg.id !== 0 || Math.hypot(sx - half, sy - half) < n * 0.39)) {
          stars.push([sx, sy, R.range(0, TAU), R.range(1.5, 4.0)]);
        }
      }
      const embers = Array.from({ length: 22 }, () => ({ x: R.range(mrg, n - mrg), y: R.range(mrg, n - mrg), sp: R.range(4, 10), ph: R.range(0, TAU) }));
      const gulls = Array.from({ length: 4 }, (_, k) => ({ x: R.range(mrg, n - mrg), y: R.range(mrg, n - mrg), sp: R.range(3.5, 6.5), ph: k * 1.7 + R.range(0, 2) }));

      // Interactive state (rings, bursts, wake dots, compass spin — zero R draws!)
      const bursts = []; // { x, y, t0, kind }
      const wake = [];   // { x, y, t0 }
      let needleAng = -Math.PI * 0.5, needleVel = 0;
      let dragTrail = [];

      // Fast bounds-checked pixel writer
      const putC = (x, y, c) => { const ix = Math.round(x), iy = Math.round(y); if (ix >= 0 && iy >= 0 && ix < n && iy < n) d[iy * n + ix] = c; };
      const mixC = (x, y, c, a) => { const ix = Math.round(x), iy = Math.round(y); if (ix >= 0 && iy >= 0 && ix < n && iy < n) { const idx = iy * n + ix; d[idx] = mix(d[idx], c, a); } };
      const drawRing = (cx, cy, r, c) => {
        const segs = Math.max(12, Math.round(r * 6));
        for (let k = 0; k < segs; k++) {
          const a = (k / segs) * TAU;
          putC(cx + Math.cos(a) * r, cy + Math.sin(a) * r, c);
        }
      };

      return (t, dt) => {
        // ---- Handle Taps (plant X / splash sea / spin compass) ----
        for (const tp of g.input.taps()) {
          tapCounter++;
          const ix = U.clamp(Math.round(tp.x * n), 2, n - 3);
          const iy = U.clamp(Math.round(tp.y * n), 2, n - 3);
          if (Math.hypot(ix - rose[0], iy - rose[1]) < 8 * s) {
            needleVel += 12;
            bursts.push({ x: rose[0], y: rose[1], t0: t, kind: 'compass' });
          } else {
            tx = ix; ty = iy;
            xOnSea = !land[iy * n + ix];
            plot(t, tapCounter);
            bursts.push({ x: ix, y: iy, t0: t, kind: xOnSea ? 'splash' : 'gold' });
            needleVel += (ix > rose[0] ? 5 : -5);
            if (xOnSea) { shipTargetX = ix; shipTargetY = iy; shipManual = t + 6; }
          }
          if (bursts.length > 8) bursts.shift();
        }

        // ---- Handle Hold / Drag (steer ship + spyglass reticle + compass tracking) ----
        const dragging = g.input.down && g.input.inside;
        const ptrX = U.clamp(g.input.x * n, 2, n - 3);
        const ptrY = U.clamp(g.input.y * n, 2, n - 3);
        if (dragging) {
          const aim = Math.atan2(ptrY - rose[1], ptrX - rose[0]);
          const diff = Math.atan2(Math.sin(aim - needleAng), Math.cos(aim - needleAng));
          needleAng += diff * 0.35;
          if (!land[Math.round(ptrY) * n + Math.round(ptrX)]) {
            shipTargetX = ptrX; shipTargetY = ptrY; shipManual = t + 4;
          }
          if (!dragTrail.length || Math.hypot(ptrX - dragTrail[dragTrail.length - 1][0], ptrY - dragTrail[dragTrail.length - 1][1]) >= 2) {
            dragTrail.push([ptrX, ptrY, t]);
            if (dragTrail.length > 26) dragTrail.shift();
          }
        } else {
          // Gentle trade-wind needle sway & damped spin recovery
          const rest = -Math.PI * 0.5 + Math.sin(t * 1.4) * 0.12;
          const diff = Math.atan2(Math.sin(rest - needleAng), Math.cos(rest - needleAng));
          needleVel = (needleVel + diff * 14 * dt) * 0.86;
          needleAng += needleVel * dt;
        }

        // Auto-cycle treasure X gently after 28s of idle (deterministic via landPts index, never touches R)
        if (t - born > 28 && landPts.length > 1) {
          tapCounter++;
          const next = landPts[(tapCounter * 7) % landPts.length];
          tx = next[0]; ty = next[1]; xOnSea = false;
          plot(t, tapCounter);
        }

        // ---- 1. Copy Pre-baked Static Map ----
        d.set(bg);

        // ---- 2. Animated Ocean / Border Shimmer ----
        if (leg && leg.id === 0) {
          // Astral Brass: twinkling stars + rotating astrolabe bezel pips + Zodiac / Comet
          for (let k = 0; k < stars.length; k++) {
            const st = stars[k], tw = Math.sin(t * st[3] + st[2]);
            if (tw > 0.2) d[st[1] * n + st[0]] = tw > 0.72 ? pal.metal[4] : pal.metal[3];
          }
          // Rotating bezel pointers
          const rRot = n * 0.435;
          for (let k = 0; k < 4; k++) {
            const a = t * 0.25 + k * (Math.PI * 0.5);
            putC(half + Math.cos(a) * rRot, half + Math.sin(a) * rRot, pal.metal[4]);
          }
          if (legT3 === 'Zodiac Ring') {
            for (let k = 0; k < 12; k++) {
              const a = -t * 0.14 + k * (TAU / 12);
              const px = Math.round(half + Math.cos(a) * n * 0.37), py = Math.round(half + Math.sin(a) * n * 0.37);
              if (px >= 0 && py >= 0 && px < n && py < n && !land[py * n + px]) d[py * n + px] = (k % 3 === 0) ? pal.red : pal.metal[3];
            }
          } else if (legT3 === 'Comet Arc') {
            const ca = t * 0.55;
            for (let q = 0; q < 8; q++) {
              const a = ca - q * 0.09;
              const px = Math.round(half + Math.cos(a) * n * 0.35), py = Math.round(half + Math.sin(a) * n * 0.35);
              if (px >= 0 && py >= 0 && px < n && py < n && !land[py * n + px]) d[py * n + px] = q === 0 ? pal.metal[4] : q < 4 ? pal.metal[3] : pal.rhumb;
            }
          }
        } else if (leg && leg.id === 1) {
          // Holo-Atlas Deck: volumetric scanline sweep, emitter pulse, rising holo-motes & Scan Mode overlays
          const pH = Math.max(8, plateBot - mrg);
          const scanY = mrg + ((t * 16 * s) % pH) | 0;
          // Crisp volumetric horizontal scanline refresh wave
          for (let sy = scanY - 2; sy <= scanY + 1; sy++) {
            if (sy < mrg || sy > plateBot) continue;
            const a = sy === scanY ? 0.58 : sy === scanY - 1 ? 0.28 : 0.14;
            const row = sy * n;
            for (let x = mrg; x <= n - mrg; x++) {
              d[row + x] = mix(d[row + x], pal.holo[4], a);
            }
          }
          // Shimmering holographic terrain rims (flicker interference)
          const flk = (t * 9) | 0;
          for (let k = 0; k < holoEdges.length; k++) {
            if (((k + flk) & 3) === 0) d[holoEdges[k]] = ((k + flk) & 7) === 0 ? pal.accent[3] : pal.holo[4];
          }
          // Pulsing projector emitter core glow
          const corePulse = 0.5 + 0.5 * Math.sin(t * 5.2);
          const coreC = corePulse > 0.65 ? pal.accent[3] : pal.holo[4];
          for (let dx = -4; dx <= 4; dx++) {
            putC(half + dx, emY - (legT2 === 'Ring Deck' ? 1 : Math.round(4 * s)), Math.abs(dx) < 2 ? coreC : pal.holo[3]);
          }
          // Scan Mode bespoke volumetric animation
          if (legT3 === 'Contour Slice' && holoSlices) {
            const slIdx = ((t * 5.5) | 0) % 14;
            const buck = holoSlices[slIdx];
            for (let k = 0; k < buck.length; k++) d[buck[k]] = pal.accent[3];
            const buck2 = holoSlices[(slIdx + 1) % 14];
            for (let k = 0; k < buck2.length; k++) d[buck2[k]] = pal.accent[2];
          } else if (legT3 === 'Tactical Lock') {
            // Rotating segmented orbital target lock around main island landmark
            const rLock = Math.round(10 * s);
            const a0 = t * 1.1;
            for (let seg = 0; seg < 4; seg++) {
              for (let q = 0; q < 5; q++) {
                const a = a0 + seg * (Math.PI * 0.5) + q * 0.14;
                putC(mainMark.x + Math.cos(a) * rLock, mmY + Math.sin(a) * rLock, q === 2 ? pal.accent[3] : pal.accent[2]);
              }
            }
          }
          // Rising volumetric photon motes drifting up from the emitter cone into the hologram
          for (let k = 0; k < 16; k++) {
            const em = embers[k];
            const span = emY - mrg - 4;
            const prog = ((t * (0.28 + (k % 4) * 0.08) + em.ph) % 1 + 1) % 1;
            const my = emY - 3 - prog * span;
            const spread = (0.12 + prog * 0.34) * n;
            const mx = half + Math.sin(em.ph * 3.7 + k) * spread;
            putC(mx, my, prog > 0.72 ? pal.accent[3] : pal.holo[4]);
          }
        } else if (leg && leg.id === 2) {
          // Laser Topo Grid: sweeping high-intensity laser scan-beam igniting wireframe contours & matrix nodes!
          for (let k = 0; k < wireNodes.length; k++) {
            if (Math.sin(t * 3.8 + k * 1.7) > 0.55) d[wireNodes[k]] = pal.wire[4];
          }
          if (legT3 === 'Linear Sweep') {
            const span = n - 12;
            const sx = 6 + (((t * 22 * s + span * 0.42) % span) | 0);
            // Glowing laser emitter caps sliding along top & bottom neon rails
            for (let dx = -1; dx <= 1; dx++) {
              putC(sx + dx, 2, dx === 0 ? pal.accent[3] : pal.accent[2]);
              putC(sx + dx, 3, pal.accent[2]);
              putC(sx + dx, n - 3, dx === 0 ? pal.accent[3] : pal.accent[2]);
              putC(sx + dx, n - 4, pal.accent[2]);
            }
            for (let y = 4; y < n - 4; y++) {
              const row = y * n;
              // Crisp 6px trailing laser phosphor band with blazing leading beam
              for (let dtX = 0; dtX < 6; dtX++) {
                const px = sx - dtX;
                if (px < 5 || px >= n - 5) continue;
                const ii = row + px;
                if (dtX === 0) {
                  d[ii] = wireMask[ii] ? pal.wire[4] : mix(d[ii], pal.accent[3], 0.85);
                } else if (wireMask[ii]) {
                  d[ii] = dtX <= 2 ? pal.accent[3] : pal.wire[4];
                } else if (dtX <= 4) {
                  d[ii] = mix(d[ii], pal.accent[2], (5 - dtX) * 0.11);
                }
              }
            }
          } else if (legT3 === 'Radar Arc') {
            const ang0 = t * 1.25;
            const maxR = n * 0.44;
            for (let trail = 0; trail < 5; trail++) {
              const a = ang0 - trail * 0.055, ca = Math.cos(a), sa = Math.sin(a);
              for (let r = 3; r < maxR; r += 1) {
                const px = Math.round(half + ca * r), py = Math.round(half + sa * r);
                if (px < 5 || py < 5 || px >= n - 5 || py >= n - 5) break;
                const ii = py * n + px;
                if (trail === 0) d[ii] = wireMask[ii] ? pal.accent[3] : mix(d[ii], pal.accent[2], 0.82);
                else if (wireMask[ii]) d[ii] = trail < 3 ? pal.accent[3] : pal.wire[4];
                else if (trail < 3) d[ii] = mix(d[ii], pal.wire[2], (3 - trail) * 0.12);
              }
            }
          } else {
            // Cross-Scan: synchronized orthogonal laser scanner beams with rail emitters & blazing intersection node
            const span = n - 12;
            const sx = 6 + (((t * 18 * s + span * 0.3) % span) | 0);
            const sy = 6 + (((t * 13 * s + span * 0.45) % span) | 0);
            putC(sx, 2, pal.accent[3]); putC(sx, n - 3, pal.accent[3]);
            putC(2, sy, pal.accent[3]); putC(n - 3, sy, pal.accent[3]);
            for (let y = 4; y < n - 4; y++) {
              const ii = y * n + sx;
              d[ii] = wireMask[ii] ? pal.accent[3] : mix(d[ii], pal.accent[2], 0.62);
              if (sx > 5 && wireMask[ii - 1]) d[ii - 1] = pal.wire[4];
            }
            const row = sy * n;
            for (let x = 4; x < n - 4; x++) {
              const ii = row + x;
              d[ii] = wireMask[ii] ? pal.accent[3] : mix(d[ii], pal.accent[2], 0.62);
              if (sy > 5 && wireMask[ii - n]) d[ii - n] = pal.wire[4];
            }
            // Blazing laser intersection diamond
            putC(sx, sy, pal.accent[3]);
            putC(sx - 1, sy, pal.accent[2]); putC(sx + 1, sy, pal.accent[2]);
            putC(sx, sy - 1, pal.accent[2]); putC(sx, sy + 1, pal.accent[2]);
          }
        } else {
          // Standard shimmering water glints & Sunken Ring whirlpool
          for (let k = 0; k < waterGlints.length; k++) {
            if (Math.sin(t * 2.6 + k * 2.3) > 0.62) d[waterGlints[k]] = atmoName === 'Sunburst' ? pal.goldHi : pal.foam;
          }
          if (chartName === 'Midnight Map') {
            for (let k = 0; k < stars.length; k++) {
              const st = stars[k];
              if (Math.sin(t * st[3] + st[2]) > 0.55) d[st[1] * n + st[0]] = pal.goldHi;
            }
          }
        }

        // Sunken Ring animated central whirlpool
        if (archName === 'Sunken Ring') {
          for (let a = 0; a < 2; a++) {
            for (let q = 1; q < 9; q++) {
              const ang = t * 1.8 + a * Math.PI + q * 0.65;
              const rr = q * 0.75 * s;
              const px = Math.round(whirlX + Math.cos(ang) * rr), py = Math.round(whirlY + Math.sin(ang) * rr);
              if (px >= 0 && py >= 0 && px < n && py < n && !land[py * n + px]) d[py * n + px] = q < 4 ? pal.ink : pal.foam;
            }
          }
        }

        // ---- 3. Animated Centerpiece Landmark Flourish ----
        if (mainMark.kind === 'Volcano') {
          for (let k = 0; k < 3; k++) {
            const p = (t * 0.9 + k * 0.33) % 1;
            const sx = mainMark.x + Math.sin(t * 1.6 + k * 2) * 1.4 + p * 3;
            const sy = mmY - 3.5 - p * 6 * s;
            putC(sx, sy, p < 0.35 ? pal.redHi : pal.mt[2]);
            if (p > 0.25) putC(sx + 1, sy, pal.mt[1]);
          }
        } else if (mainMark.kind === 'Lighthouse') {
          const ba = t * 1.4;
          for (let q = 2; q < 11 * s; q++) {
            const bx = mainMark.x + Math.cos(ba) * q, by = mmY - 4 + Math.sin(ba) * q;
            mixC(bx, by, pal.goldHi, 0.55 * (1 - q / (12 * s)));
          }
          putC(mainMark.x, mmY - 4, (t * 4 | 0) & 1 ? pal.goldHi : pal.gold);
        } else if (mainMark.kind === 'Ruined Fort') {
          // Fluttering pennant
          const fy = mmY - 5;
          putC(mainMark.x, fy, mmOutline); putC(mainMark.x, fy + 1, mmOutline);
          const fl = (t * 5 | 0) & 1;
          putC(mainMark.x + 1, fy, pal.red); putC(mainMark.x + 2, fy + fl, pal.redHi);
        } else if (mainMark.kind === 'Twin Falls') {
          // Animated waterfall shimmer
          const step = (t * 8 | 0) % 4;
          putC(mainMark.x, mmY + 1 + step, pal.foam);
          putC(mainMark.x + 1, mmY + 2 + ((step + 2) % 4), pal.foam);
        } else if (mainMark.kind === 'Skull Crag') {
          // Occasional glint in skull eye
          if (Math.sin(t * 2.2) > 0.72) putC(mainMark.x - 1, mmY - 1, pal.goldHi);
        }

        // ---- 4. Animated Sea Vessel / Creature ----
        const patrolX = seaHome[0] + Math.sin(t * 0.55) * 4.5 * s;
        const patrolY = seaHome[1] + Math.cos(t * 0.42) * 2.5 * s;
        const goalX = t < shipManual ? shipTargetX : patrolX;
        const goalY = t < shipManual ? shipTargetY : patrolY;
        const sdx = goalX - shipX, sdy = goalY - shipY, sDist = Math.hypot(sdx, sdy);
        if (sDist > 0.35) {
          const spd = (t < shipManual ? 18 : 6) * s * dt;
          const step = Math.min(sDist, spd);
          const nx = shipX + (sdx / sDist) * step, ny = shipY + (sdy / sDist) * step;
          if (!land[U.clamp(Math.round(ny), 0, n - 1) * n + U.clamp(Math.round(nx), 0, n - 1)] || t < shipManual) {
            shipX = nx; shipY = ny;
          }
          if (Math.abs(sdx) > 0.25) shipDir = sdx >= 0 ? 1 : -1;
          if ((t * 12 | 0) % 3 === 0) {
            wake.push({ x: shipX - shipDir * 3, y: shipY + 2, t0: t });
            if (wake.length > 14) wake.shift();
          }
        }
        // Draw ship/creature wake dots (glowing plasma / hard-light ribbon on Holo/Tron!)
        for (let k = wake.length - 1; k >= 0; k--) {
          const age = t - wake[k].t0;
          if (age > 2.2) { wake.splice(k, 1); continue; }
          if (leg && leg.id === 2) {
            putC(wake[k].x, wake[k].y, age < 0.7 ? pal.accent[3] : age < 1.4 ? pal.accent[2] : pal.accent[1]);
          } else {
            putC(wake[k].x, wake[k].y, age < 0.8 ? pal.foam : pal.wave);
          }
        }

        const effectiveSea = leg ? (leg.id === 1 ? 'HoloCraft' : leg.id === 2 ? 'TronCraft' : 'Galleon') : seaName;
        if (effectiveSea === 'HoloCraft') {
          const bob = Math.sin(t * 3.4) * 0.7;
          K.blit(g, HOLO_SP, shipX - 3, shipY - 3 + bob, { g: pal.accent[3], C: pal.holo[3], c: pal.holo[2], H: pal.holo[4] }, shipDir < 0);
          putC(shipX - shipDir * 4, shipY + bob, pal.accent[2]);
        } else if (effectiveSea === 'TronCraft') {
          const bob = Math.sin(t * 3.0) * 0.4;
          K.blit(g, TRON_SP, shipX - 3, shipY - 3 + bob, { w: pal.wire[4], C: pal.wire[2], W: pal.wire[3], a: pal.accent[2] }, shipDir < 0);
          putC(shipX - shipDir * 4, shipY + bob, pal.accent[3]);
        } else if (effectiveSea === 'Galleon' || effectiveSea === 'Ghost Sloop' || effectiveSea === 'Junk') {
          const bob = Math.sin(t * 3.1) * 0.6;
          const sp = effectiveSea === 'Junk' ? JUNK_SP : GALLEON_SP;
          const isGhost = effectiveSea === 'Ghost Sloop';
          const hullC = isGhost ? pal.water : pal.hull;
          const sailC = isGhost ? pal.foam : pal.sail;
          K.blit(g, sp, shipX - 4, shipY - 5 + bob, { o: pal.ink, H: hullC, W: sailC, r: pal.red }, shipDir < 0);
          if (isGhost) putC(shipX + shipDir * 3, shipY - 1 + bob, pal.goldHi);
        } else if (effectiveSea === 'Sea Serpent') {
          for (let k = 0; k < 4; k++) {
            const sx = shipX + (k - 1.5) * 3.2 * s, sy = shipY + Math.sin(t * 2.8 + k * 1.1) * 1.6 * s;
            putC(sx, sy - 2, pal.ink); putC(sx - 1, sy - 1, pal.ink); putC(sx + 1, sy - 1, pal.ink);
            putC(sx, sy - 1, pal.land[1]); putC(sx, sy, pal.land[0]);
            putC(sx - 1, sy + 1, pal.foam); putC(sx + 1, sy + 1, pal.foam);
            if (k === 0) { putC(sx - 1, sy - 2, pal.redHi); putC(sx - 2, sy - 1, pal.ink); }
          }
        } else if (effectiveSea === 'Kraken') {
          for (let k = 0; k < 4; k++) {
            const ang = k * 1.55 + Math.sin(t * 2.2 + k) * 0.35;
            for (let q = 1; q <= 4; q++) {
              const tx0 = shipX + Math.cos(ang) * q * 1.3 + Math.sin(t * 3 + q + k) * 0.7;
              const ty0 = shipY + Math.sin(ang) * q * 1.1 - q * 0.5;
              putC(tx0, ty0, q === 4 ? pal.redHi : pal.red);
              putC(tx0, ty0 + 1, pal.ink);
            }
          }
          putC(shipX, shipY, pal.ink); putC(shipX + 1, shipY, pal.red);
        } else if (effectiveSea === 'Whale Pod') {
          const bob = Math.sin(t * 1.8) * 0.8;
          for (let dx = -3; dx <= 2; dx++) putC(shipX + dx, shipY + bob, pal.ink);
          for (let dx = -2; dx <= 1; dx++) putC(shipX + dx, shipY - 1 + bob, pal.water);
          putC(shipX + 3, shipY - 1 + bob, pal.ink); putC(shipX + 3, shipY + 1 + bob, pal.ink);
          // Periodic water spout
          const spPhase = (t * 0.9) % 2.4;
          if (spPhase < 0.9) {
            const hSp = Math.round(spPhase * 5);
            for (let q = 1; q <= hSp; q++) putC(shipX - 1, shipY - 1 - q + bob, pal.foam);
            if (hSp >= 3) { putC(shipX - 2, shipY - 1 - hSp + bob, pal.foam); putC(shipX, shipY - 1 - hSp + bob, pal.foam); }
          }
        }

        // ---- 5. Dotted Animated Treasure Route, Anchored Boat & Pulsing X ----
        const walked = Math.min(route.length, Math.max(4, ((t - born) * 14) | 0));
        const dashOut = pal.dark ? pal.ink : pal.sand;
        if (leg && leg.id === 2) {
          // Tron hard-light continuous neon vector path with crisp void halo + travelling photon packet
          const pkt = ((t * 20) | 0) % Math.max(1, walked);
          for (let k = 0; k < walked; k++) {
            const rx = Math.round(route[k][0]), ry = Math.round(route[k][1]) - liftAt(route[k][0], route[k][1]);
            putC(rx + 1, ry + 1, pal.sea[0]);
            const hot = Math.abs(k - pkt) <= 2;
            putC(rx, ry, hot ? pal.accent[3] : pal.accent[2]);
          }
          // Glowing vector launch node
          putC(boat[0], boat[1], pal.wire[4]);
          putC(boat[0] - 1, boat[1], pal.wire[2]); putC(boat[0] + 1, boat[1], pal.wire[2]);
          putC(boat[0], boat[1] - 1, pal.wire[2]); putC(boat[0], boat[1] + 1, pal.wire[2]);
        } else if (leg && leg.id === 1) {
          // Holographic glowing waypoint route + hovering landing beacon pod
          const pkt = ((t * 16) | 0) % Math.max(1, walked);
          for (let k = 0; k < walked; k += 2) {
            const rx = Math.round(route[k][0]), ry = Math.round(route[k][1]) - liftAt(route[k][0], route[k][1]);
            putC(rx, ry, Math.abs(k - pkt) <= 3 ? pal.accent[3] : pal.accent[2]);
          }
          // Hovering holo-anchor pod
          putC(boat[0], boat[1] - 1, pal.holo[4]);
          putC(boat[0] - 1, boat[1], pal.holo[3]); putC(boat[0] + 1, boat[1], pal.holo[3]);
          putC(boat[0], boat[1], pal.accent[2]);
        } else {
          for (let k = 0; k < walked; k += 3) {
            const rx = Math.round(route[k][0]), ry = Math.round(route[k][1]);
            putC(rx + 1, ry + 1, dashOut);
            putC(rx, ry, pal.red);
            if (k + 1 < walked) putC(Math.round(route[k + 1][0]), Math.round(route[k + 1][1]), pal.red);
          }
          // Anchored landing boat
          K.blit(g, BOAT_SP, boat[0] - 2, boat[1] - 3, { o: pal.ink, W: pal.sail, H: pal.hull }, boat[0] > half);
        }

        // Bold 2-cell-thick Treasure X (with crisp contrasting outline & treasure gleam / Holo beacon / Laser lock)
        const arrived = walked >= route.length - 1;
        const pulse = arrived && ((t * 3.5) | 0) % 2 === 0;
        const xr = Math.max(3, Math.round(3.0 * s));
        const xLift = liftAt(tx, ty);
        const xty = ty - xLift;
        if (leg && leg.id === 1) {
          // Volumetric Vertical Light Pillar rising from the holographic treasure X!
          const beamH = Math.round(11 * s);
          for (let q = 1; q <= beamH; q++) {
            const a = 0.72 * (1 - q / (beamH + 2));
            mixC(tx, xty - q, pal.accent[3], a);
            mixC(tx - 1, xty - q, pal.accent[2], a * 0.45);
            mixC(tx + 1, xty - q, pal.accent[2], a * 0.45);
          }
          // Hovering diamond holo-marker atop beacon
          const bTop = xty - beamH - (((t * 4) | 0) & 1);
          putC(tx, bTop, pal.accent[3]);
          putC(tx - 1, bTop + 1, pal.accent[2]); putC(tx + 1, bTop + 1, pal.accent[2]);
        }
        const xOut = pal.dark ? pal.ink : pal.foam;
        for (let k = -xr; k <= xr; k++) {
          putC(tx + k, xty + k - 1, xOut); putC(tx + k, xty + k + 1, xOut);
          putC(tx + k + 1, xty + k, xOut); putC(tx + k - 1, xty + k, xOut);
          putC(tx + k, xty - k - 1, xOut); putC(tx + k, xty - k + 1, xOut);
          putC(tx + k + 1, xty - k, xOut); putC(tx + k - 1, xty - k, xOut);
        }
        for (let k = -xr; k <= xr; k++) {
          const col = (pulse && Math.abs(k) <= 1) ? pal.goldHi : (Math.abs(k) === 0 ? pal.redHi : pal.red);
          putC(tx + k, xty + k, col);
          putC(tx + k, xty - k, col);
          if (Math.abs(k) < xr) { putC(tx + k + 1, xty + k, col); putC(tx + k + 1, xty - k, col); }
        }
        if (arrived) {
          const spR = xr + 1 + (((t * 4) | 0) & 1);
          putC(tx - spR, xty, pal.goldHi); putC(tx + spR, xty, pal.goldHi);
          putC(tx, xty - spR, pal.goldHi); putC(tx, xty + spR, pal.goldHi);
          if (leg && leg.id === 2) {
            // Pulsing laser diamond lock-box around X
            const lr = xr + 3;
            for (let q = 0; q <= lr; q++) {
              const lc = (q & 1) ? pal.accent[2] : pal.wire[3];
              putC(tx + q, xty - lr + q, lc); putC(tx - q, xty - lr + q, lc);
              putC(tx + q, xty + lr - q, lc); putC(tx - q, xty + lr - q, lc);
            }
          }
        }

        // ---- 6. Live Compass Rose Needle ----
        {
          const [rx, ry] = rose, nr = Math.round(4.4 * s);
          const nx = Math.cos(needleAng) * nr, ny = Math.sin(needleAng) * nr;
          line(g, rx, ry, rx + nx, ry + ny, pal.red);
          line(g, rx, ry, rx - nx * 0.85, ry - ny * 0.85, roseInk);
          putC(rx, ry, pal.goldHi);
        }

        // ---- 7. Atmosphere / Weather Overlay (Standard) ----
        if (!leg) {
          if (atmoName === 'Trade Winds') {
            for (let k = 0; k < gulls.length; k++) {
              const gl = gulls[k];
              const gx = ((gl.x + t * gl.sp) % (n - mrg * 2)) + mrg;
              const gy = gl.y + Math.sin(t * 2 + gl.ph) * 2;
              const fl = Math.sin(t * 5.5 + gl.ph) > 0 ? -1 : 0;
              putC(gx, gy, pal.ink); putC(gx - 1, gy + fl, pal.ink); putC(gx + 1, gy + fl, pal.ink);
            }
          } else if (atmoName === 'Squall') {
            // Slanted ink-blue rain streaks across upper-left or moving squall band
            for (let k = 0; k < 20; k++) {
              const rx = ((k * 13 + t * 14) % (n - mrg * 2)) + mrg;
              const ry = ((k * 19 + t * 24) % (n - mrg * 2)) + mrg;
              putC(rx, ry, pal.water); putC(rx - 1, ry + 1, pal.foam);
            }
          } else if (atmoName === 'Lantern Glow') {
            // Warm stepped lantern glow centered near the treasure island + fireflies
            for (let k = 0; k < 6; k++) {
              const fx = half + Math.sin(t * 0.9 + k * 1.4) * n * 0.24;
              const fy = half + Math.cos(t * 0.7 + k * 1.9) * n * 0.22;
              if (Math.sin(t * 4 + k * 2) > 0) putC(fx, fy, pal.goldHi);
            }
          }

          // ---- 7b. Standard Rare Find Overlays (Wax Seal / Pirate Parrot) ----
          if (rf && rf.tier === 1) {
            // Rare · Wax Seal: embossed crimson royal wax seal + fluttering silk ribbons in corner opposite compass rose
            const sx = rose[0] > half ? Math.round(n * 0.17) : Math.round(n * 0.83);
            const sy = rose[1] > half ? Math.round(n * 0.18) : Math.round(n * 0.82);
            const sr = Math.max(4, Math.round(4.6 * s));
            const waxDk = K.hx('#6e141c'), waxMd = K.hx('#b6202e'), waxHi = K.hx('#e84a4f');
            const ribC = K.hx('#d89c32'), ribHi = K.hx('#fff0a8');
            // Twin fluttering silk ribbons beneath seal
            const sw1 = Math.round(Math.sin(t * 2.4) * 1.1), sw2 = Math.round(Math.cos(t * 2.1) * 1.1);
            for (let q = 0; q < Math.round(5 * s); q++) {
              putC(sx - 2 + ((q > 2) ? sw1 : 0), sy + sr + q, q & 1 ? ribC : waxDk);
              putC(sx + 2 + ((q > 2) ? sw2 : 0), sy + sr + q, q & 1 ? ribC : waxDk);
            }
            // Scalloped wax body + raised embossed ring + gilded crown mark
            for (let dy = -sr; dy <= sr; dy++) for (let dx = -sr; dx <= sr; dx++) {
              const dist = Math.hypot(dx, dy);
              const scallop = sr - 0.35 + Math.sin(Math.atan2(dy, dx) * 8) * 0.45;
              if (dist <= scallop) {
                let col = dist > scallop - 1.0 ? waxDk : (dx + dy < -1 ? waxHi : waxMd);
                if (Math.abs(dist - (sr - 1.8)) < 0.65) col = ribC;
                putC(sx + dx, sy + dy, col);
              }
            }
            // Mini embossed gold crown center + animated specular glint
            putC(sx - 1, sy, ribC); putC(sx, sy, ribHi); putC(sx + 1, sy, ribC);
            putC(sx - 1, sy - 1, ribHi); putC(sx + 1, sy - 1, ribHi);
            putC(sx, sy - 2, ribHi);
            if (((t * 3.5) | 0) % 4 === 0) {
              putC(sx - 2, sy - 2, ribHi);
              putC(sx + 2, sy - 1, ribHi);
            }
          } else if (rf && rf.tier === 2) {
            // Secret · Pirate Parrot: lively scarlet-and-gold macaw perched on chart corner!
            const onLeft = rose[0] > half;
            const px = Math.round(onLeft ? n * 0.15 : n * 0.85);
            const py = Math.round(rose[1] > half ? n * 0.21 : n * 0.80);
            const dir = onLeft ? 1 : -1;
            const bob = ((t * 2.6) | 0) % 3 === 0 ? -1 : 0;
            const blink = ((t * 1.4) % 4) > 3.65;
            const red = K.hx('#d92c34'), redHi = K.hx('#ff685c'), gold = K.hx('#ffd24a');
            const blue = K.hx('#2c78c8'), blueHi = K.hx('#68b8f2'), cream = K.hx('#fff4dc');
            // Wooden perch bar
            for (let dx = -4; dx <= 4; dx++) { putC(px + dx, py + 3, pal.ink); putC(px + dx, py + 2, pal.hull); }
            // Long blue-and-gold tail feathers swaying gently below perch
            const tw = Math.round(Math.sin(t * 2.8) * 1.0);
            for (let q = 3; q <= 7; q++) {
              putC(px - dir * 2 + (q > 5 ? tw : 0), py + q, q < 5 ? blue : blueHi);
              putC(px - dir * 1 + (q > 5 ? tw : 0), py + q, q === 3 ? gold : blue);
            }
            // Scarlet torso + golden-blue wing
            for (let dy = -2; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
              putC(px + dx * dir, py + dy + bob, dx < 0 ? (dy < 0 ? gold : blue) : (dy < 0 ? redHi : red));
            }
            // Head + white cheek patch + curved dark beak + animated blinking eye
            for (let dy = -5; dy <= -3; dy++) for (let dx = -1; dx <= 2; dx++) {
              putC(px + dx * dir, py + dy + bob, dy === -5 ? redHi : red);
            }
            putC(px + 1 * dir, py - 4 + bob, cream);
            putC(px + 1 * dir, py - 4 + bob + (blink ? 1 : 0), blink ? cream : pal.ink);
            // Curved pirate beak
            putC(px + 3 * dir, py - 4 + bob, gold);
            putC(px + 3 * dir, py - 3 + bob, pal.ink);
            // Tiny golden squawk-glint notes when bobbing
            if (bob < 0) {
              putC(px + 5 * dir, py - 5, pal.goldHi);
              putC(px + 6 * dir, py - 6, pal.gold);
            }
          }
        }

        // ---- 8. Interactive Effects (Bursts, Drag Trail & Spyglass Reticle) ----
        for (let k = bursts.length - 1; k >= 0; k--) {
          const b = bursts[k], age = t - b.t0;
          if (age > 1.4) { bursts.splice(k, 1); continue; }
          const r1 = 2 + age * 11 * s;
          drawRing(b.x, b.y, r1, b.kind === 'splash' ? pal.foam : pal.goldHi);
          if (b.kind === 'gold' && age < 0.9) {
            for (let j = 0; j < 6; j++) {
              const a = j * (TAU / 6) + age * 2;
              putC(b.x + Math.cos(a) * r1 * 0.85, b.y + Math.sin(a) * r1 * 0.85, pal.redHi);
            }
          }
        }
        // Explorer drag trail
        for (let k = dragTrail.length - 1; k >= 0; k--) {
          const age = t - dragTrail[k][2];
          if (age > 2.0) { dragTrail.splice(k, 1); continue; }
          putC(dragTrail[k][0], dragTrail[k][1], age < 0.7 ? pal.goldHi : pal.gold);
        }
        // Brass spyglass / Holographic scanner / Laser target reticle while holding/dragging
        if (dragging) {
          const sr = Math.round(6 * s);
          if (leg && (leg.id === 1 || leg.id === 2)) {
            const retHi = leg.id === 1 ? pal.holo[4] : pal.wire[4];
            const retMid = leg.id === 1 ? pal.accent[2] : pal.accent[2];
            for (let yy = -sr; yy <= sr; yy++) for (let xx = -sr; xx <= sr; xx++) {
              const dist = Math.hypot(xx, yy);
              if (dist < sr - 0.8 && ((xx + yy) & 1) === 0) mixC(ptrX + xx, ptrY + yy, retHi, 0.16);
              else if (Math.abs(dist - sr) < 0.75) putC(ptrX + xx, ptrY + yy, retHi);
            }
            // Precision glowing crosshairs
            for (let q = 2; q <= sr + 3; q++) {
              putC(ptrX - q, ptrY, retMid); putC(ptrX + q, ptrY, retMid);
              putC(ptrX, ptrY - q, retMid); putC(ptrX, ptrY + q, retMid);
            }
            putC(ptrX, ptrY, pal.goldHi);
          } else {
            for (let yy = -sr; yy <= sr; yy++) for (let xx = -sr; xx <= sr; xx++) {
              const dist = Math.hypot(xx, yy);
              if (dist < sr - 0.8) mixC(ptrX + xx, ptrY + yy, pal.goldHi, 0.22);
              else if (Math.abs(dist - sr) < 0.75) putC(ptrX + xx, ptrY + yy, pal.gold);
              else if (Math.abs(dist - (sr + 1)) < 0.65) putC(ptrX + xx, ptrY + yy, pal.ink);
            }
            putC(ptrX - sr - 2, ptrY, pal.ink); putC(ptrX + sr + 2, ptrY, pal.ink);
            putC(ptrX, ptrY - sr - 2, pal.ink); putC(ptrX, ptrY + sr + 2, pal.ink);
          }
        }
      };
    },
  });

  add({
    name: 'Coastline', seed: 1, sizes: [100, 200], fps: 12,
    recipe: 'How long is a coast? A pair of dividers walks round an island with a long stride, then a shorter one and a shorter one, each pass in a new colour; the measured length keeps growing as the ruler shrinks.',
    make(R, U, g) {
      const { n, d } = g, bg = new Uint32Array(n * n), c = n / 2;
      const CSL = [['#0a1630', '#102242', '#968458', '#b09e70', '#ece2c4'], ['#0e2a2a', '#143838', '#5a8a3a', '#6aa048', '#e8f0d0'], ['#e8dcc0', '#dccfae', '#a88a5a', '#c0a070', '#3a2a1a'], ['#14261c', '#182c20', '#d8d2b8', '#e6e0c8', '#ffffff']];
      const og = ogLook(g), csi = og ? 0 : g.alt.pick([0, 1, 2, 3]), CS = CSL[csi].map(K.hx);
      T(g, 'Chart', ['Night Sea', 'Fen', 'Paper', 'Chalk'][csi]);
      // new traits: how ragged the coast is and the island's overall form
      const rough = T(g, 'Coast', alt(g, 'Rocky', [['Rocky', 3], ['Fjords', 1], ['Smooth', 1]])), form = T(g, 'Form', alt(g, 'Round', [['Round', 3], ['Long', 1], ['Tall', 1]])), T2 = T(g, 'Grid', n);
      const kExp = { Rocky: -1.15, Fjords: -0.9, Smooth: -1.5 }[rough], kAmp = { Rocky: 0.42, Fjords: 0.36, Smooth: 0.5 }[rough], fx = { Round: 1, Long: 1.16, Tall: 0.74 }[form], fy = { Round: 0.92, Long: 0.66, Tall: 1.08 }[form];
      const sea = og ? [rgb(10, 22, 48), rgb(16, 34, 66)] : [CS[0], CS[1]], sand = og ? [rgb(150, 132, 92), rgb(176, 158, 112)] : [CS[2], CS[3]], coast = og ? rgb(236, 226, 196) : CS[4];
      // on a light chart the dividers and passes are inked dark; on a dark sea they shine
      const paperSea = X.lum(sea[0]) > 0.5, metal = paperSea ? rgb(60, 52, 44) : rgb(200, 206, 214), tip = paperSea ? rgb(30, 24, 20) : WHITE, passB = paperSea ? 62 : 100, big = n >= 200 ? 2 : 1;
      // digits drawn `big` cells per pixel so the tallies stay readable on the fine grid
      const tally = (str, x, y, c) => { for (const ch of String(str)) { const r = DIG[ch]; if (r) for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) if (r[j] >> (2 - b) & 1) rect(g, x + b * big, y + j * big, big, big, c); x += 4 * big; } };
      let passes, born = -99, h0;
      function build() {
        const K = 48, amp = [], ph = [], N = 900, R0 = n * 0.34;
        for (let k = 2; k < K; k++) { amp[k] = R.range(0.4, 1) * Math.pow(k, kExp) * kAmp; ph[k] = R() * TAU; }
        const pts = [];
        for (let i = 0; i < N; i++) {
          const a = i / N * TAU; let r = 1;
          for (let k = 2; k < K; k++) r += amp[k] * Math.sin(k * a + ph[k]);
          pts.push([c + Math.cos(a) * R0 * r * fx, c + Math.sin(a) * R0 * r * fy]);
        }
        const G = { n, d: bg };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = sea[(x * 3 + y * 5) % 11 === 0 ? 1 : 0];
        X.poly(G, pts.flat(), (x, y) => sand[og ? (X.dith4(x, y) < 0.3 ? 1 : 0) : (x + y) % 5 === 0 ? 1 : 0]);
        for (let i = 0; i < N; i++) put(G, pts[i][0], pts[i][1], coast);
        h0 = R.range(0, 100);
        passes = [];
        let start = 1.5;
        for (const step of [n / 3, n / 6, n / 12, n / 24, n / 48].filter(s => s >= 2.5)) {
          const ch = [pts[0]];
          let j = 0;
          for (;;) {
            const p = ch[ch.length - 1];
            let k = j + 1;
            while (k < N && Math.hypot(pts[k][0] - p[0], pts[k][1] - p[1]) < step) k++;
            if (k >= N) { ch.push(pts[0]); break; }
            ch.push(pts[k]); j = k;
          }
          const dt = Math.min(0.5, 7 / ch.length);
          passes.push({ step, ch, start, dt, col: X.hsbPk(h0 + passes.length * 19, 75, passB) });
          start += ch.length * dt + 1.2;
        }
        passes.end = start + 3;
      }
      return (t) => {
        if (!passes || t - born > passes.end) { build(); born = t; }
        const age = t - born;
        d.set(bg);
        let row = 2 + big;
        for (const p of passes) {
          if (age < p.start) break;
          const k = Math.min(p.ch.length - 1, Math.floor((age - p.start) / p.dt)), done = k >= p.ch.length - 1;
          const col = done ? X.mixPk(p.col, sea[0], 0.35) : p.col;
          // on the fine grid every pass is 2 cells wide so it holds up at tile size
          for (let i = 1; i <= k; i++) { if (big > 1) thick(g, p.ch[i - 1][0], p.ch[i - 1][1], p.ch[i][0], p.ch[i][1], 2, col); else line(g, p.ch[i - 1][0], p.ch[i - 1][1], p.ch[i][0], p.ch[i][1], col); }
          for (let i = 0; i <= k; i++) put(g, p.ch[i][0], p.ch[i][1], tip);
          if (!done && k >= 1) {
            // the dividers: two legs up to a hinge outside the chord
            const [ax, ay] = p.ch[k - 1], [bx, by] = p.ch[k], mx = (ax + bx) / 2, my = (ay + by) / 2, ox = mx - c, oy = my - c, ol = Math.hypot(ox, oy) || 1, hl = p.step * 0.7;
            const hx = mx + ox / ol * hl, hy = my + oy / ol * hl;
            if (big > 1) { thick(g, ax, ay, hx, hy, 2, metal); thick(g, bx, by, hx, hy, 2, metal); } else { line(g, ax, ay, hx, hy, metal); line(g, bx, by, hx, hy, metal); }
            rect(g, hx - big, hy - big, 2 * big, 2 * big, tip);
          }
          const len = Math.round((done ? p.ch.length - 1 : k) * p.step * 10 / n * 10);
          // the tally: a swatch of the pass colour on a small plate, then the measured length
          rect(g, 1, row - 1, (4 + String(len).length * 4) * big + 2, 5 * big + 2, sea[0]);
          rect(g, 2, row, 2 * big, 5 * big, p.col); tally(len, 2 + 4 * big, row, done ? X.mixPk(p.col, tip, 0.5) : tip);
          row += 7 * big;
        }
        // the island dissolves into open sea before the next one is charted
        dissolve(g, (age - (passes.end - 1.4)) / 1.2, sea[0]);
      };
    },
  });

  add({
    name: 'Desire Paths', seed: 3, sizes: [80, 100], fps: 12,
    interactive: 'Click the lawn to plant a tree in the way.',
    recipe: 'A walled park lawn crossed all day by people going gate to gate. Each walker leans toward ground that is already worn, so bare earth paths emerge, merge and fade as the grass grows back.',
    make(R, U, g) {
      const { n, d } = g, wear = new Float32Array(n * n), block = new Uint8Array(n * n), base = new Uint32Array(n * n);
      const sni = ogLook(g) ? -1 : g.alt.pick([0, 1, 2, 3]), SEASON = sni < 0 ? null : [
        [['#40803a', '#5c8c3c', '#969654', '#b6a070', '#ccba92'], ['#1e4622', '#2a582c']],
        [['#8a8a3a', '#a08a3a', '#b4844a', '#c09a6a', '#d0b48a'], ['#6a3a1a', '#8a4a20']],
        [['#e8eef4', '#d8e0ea', '#a8b0bc', '#8a8a90', '#6a6a70'], ['#2a3a3a', '#3a4a4a']],
        [['#4a9a5a', '#5aa868', '#8ab070', '#b0a070', '#c8b890'], ['#2a5a3a', '#346a44']],
      ][sni];
      T(g, 'Season', ['Summer', 'Midsummer', 'Autumn', 'Snow', 'Spring'][sni + 1]);
      // new traits: what stands in the middle of the park, and how busy it is
      const centre = T(g, 'Centre', alt(g, 'Fountain', [['Fountain', 3], ['Pond', 1], ['Bandstand', 1], ['Statue', 0.8], ['Open Lawn', 0.6]])), crowd = T(g, 'Crowd', alt(g, 'Steady', [['Steady', 3], ['Quiet', 1], ['Busy', 1]]));
      const turf = SEASON ? SEASON[0].map(K.hx) : [rgb(64, 128, 52), rgb(92, 140, 60), rgb(150, 150, 84), rgb(182, 160, 112), rgb(204, 186, 146)], turf0 = shade(turf[0], 0.92), B4 = X.bayer(4);
      const hedge = SEASON ? SEASON[1].map(K.hx) : [rgb(30, 70, 34), rgb(42, 88, 44)], gates = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (x < 2 || y < 2 || x > n - 3 || y > n - 3) block[y * n + x] = 1;
      const G = R.int(4, 6);
      for (let k = 0; k < G; k++) {
        const side = k % 4, p = R.int(8, n - 9);
        const [x, y] = side === 0 ? [p, 0] : side === 1 ? [n - 1, p] : side === 2 ? [p, n - 1] : [0, p];
        for (let a = -2; a <= 2; a++) for (let b = 0; b < 3; b++) { const xx = side % 2 ? (side === 1 ? n - 1 - b : b) : x + a, yy = side % 2 ? y + a : (side === 2 ? n - 1 - b : b); if (xx >= 0 && yy >= 0 && xx < n && yy < n) block[yy * n + xx] = 0; }
        gates.push([side % 2 ? (side === 1 ? n - 4 : 3) : x, side % 2 ? y : (side === 2 ? n - 4 : 3)]);
      }
      const obst = [];
      const fx = n * R.range(0.38, 0.62), fy = n * R.range(0.38, 0.62), fr = n * { Fountain: 0.07, Pond: 0.11, Bandstand: 0.075, Statue: 0.035, 'Open Lawn': 0 }[centre];
      if (fr) obst.push([fx, fy, fr, centre === 'Fountain' ? 'fountain' : centre]);
      for (let k = 0; k < R.int(2, 5); k++) obst.push([R.range(0.15, 0.85) * n, R.range(0.15, 0.85) * n, n * R.range(0.03, 0.05), 'tree']);
      T(g, 'Trees', obst.filter(o => o[3] === 'tree').length); T(g, 'Gates', G);
      const stampAll = () => {
        for (let i = 0; i < n * n; i++) if (block[i] === 2) block[i] = 0;
        for (const [ox, oy, r] of obst) for (let y = Math.floor(oy - r); y <= oy + r; y++) for (let x = Math.floor(ox - r); x <= ox + r; x++) if (x >= 2 && y >= 2 && x < n - 2 && y < n - 2 && Math.hypot(x + 0.5 - ox, y + 0.5 - oy) < r) block[y * n + x] = 2;
      };
      for (const [ox, oy, r] of obst) for (let y = Math.floor(oy - r); y <= oy + r; y++) for (let x = Math.floor(ox - r); x <= ox + r; x++) if (x >= 0 && y >= 0 && x < n && y < n && Math.hypot(x + 0.5 - ox, y + 0.5 - oy) < r) block[y * n + x] = 2;
      const planted = obst.length;   // trees after these were planted by visitors (kept, at most 14)
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) base[y * n + x] = ((x >> 3) & 1) ? 0 : 1;
      const people = [], CL = [rgb(220, 60, 60), rgb(240, 200, 60), rgb(60, 110, 220), WHITE, rgb(240, 120, 40), rgb(160, 70, 200)];
      const spawn = p => { const a = R.int(0, gates.length - 1); let b = R.int(0, gates.length - 2); if (b >= a) b++; p.x = gates[a][0]; p.y = gates[a][1]; p.tx = gates[b][0]; p.ty = gates[b][1]; p.life = 0; p.c = R.pick(CL); };
      for (let k = 0; k < Math.round(n * { Steady: 0.28, Quiet: 0.16, Busy: 0.42 }[crowd]); k++) { const p = {}; spawn(p); p.x += R.range(-1, 1); people.push(p); }
      const free = (x, y) => x >= 0 && y >= 0 && x < n && y < n && !block[(y | 0) * n + (x | 0)];
      const wearAt = (x, y) => (x >= 0 && y >= 0 && x < n && y < n) ? wear[(y | 0) * n + (x | 0)] : 0;
      function walk(p) {
        const dx = p.tx - p.x, dy = p.ty - p.y;
        if (dx * dx + dy * dy < 4 || ++p.life > n * 6) return spawn(p);
        const h = Math.atan2(dy, dx);
        let best = -1e9, ba = h;
        for (const k of [-0.9, -0.5, -0.25, 0, 0.25, 0.5, 0.9]) {
          const a = h + k, px = p.x + Math.cos(a) * 2.5, py = p.y + Math.sin(a) * 2.5;
          if (!free(px, py)) continue;
          const w = wearAt(px, py), s = Math.cos(k) + 0.55 * w / (w + 3) + R() * 0.08;
          if (s > best) { best = s; ba = a; }
        }
        if (best < -1e8) ba = h + R.range(-2, 2);
        const nx = p.x + Math.cos(ba) * 0.8, ny = p.y + Math.sin(ba) * 0.8;
        if (free(nx, ny)) { p.x = nx; p.y = ny; }
        const i = (p.y | 0) * n + (p.x | 0);
        wear[i] = Math.min(24, wear[i] + 1);
      }
      for (let s = 0; s < 700; s++) for (const p of people) walk(p);
      let tick = 0;
      return () => {
        let added = false;
        for (const tp of g.input.taps()) {
          // a tree planted where you click stays (a visitor's mark); the oldest planted one goes past 14
          const ox = tp.x * n, oy = tp.y * n;
          if (ox < 3 || oy < 3 || ox > n - 3 || oy > n - 3) continue;
          obst.push([ox, oy, n * 0.04, 'tree']); added = true;
          if (obst.length - planted > 14) obst.splice(planted, 1);
        }
        if (added) stampAll();
        if (++tick % 6 === 0) for (let i = 0; i < wear.length; i++) wear[i] *= 0.9892;   // 0.9982 per frame, applied every sixth
        for (const p of people) walk(p);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, b = block[i];
          if (b === 1) { d[i] = hedge[(x * 7 + y * 3) % 5 === 0 ? 1 : 0]; continue; }
          if (b === 2) { d[i] = 0; continue; }
          // a worn path frays a cell into the grass on either side (drawn only; the walkers see the true wear)
          let w = wear[i];
          if (w < 6 && x > 0 && y > 0 && x < n - 1 && y < n - 1) { const m = Math.max(wear[i - 1], wear[i + 1], wear[i - n], wear[i + n]) * 0.42; if (m > w) w = m; }
          const q = w >= 9 ? 4 : (w * 0.4445 + B4[(y & 3) * 4 + (x & 3)]) | 0;
          d[i] = q === 0 && base[i] ? turf0 : turf[q];
        }
        for (const [ox, oy, r, kind] of obst) {
          if (kind === 'fountain') {
            disc(g, ox + 1, oy + 1, r, shade(turf[0], 0.6)); disc(g, ox, oy, r, rgb(190, 190, 180)); disc(g, ox, oy, r - 1.2, rgb(70, 130, 190)); disc(g, ox, oy, r * 0.3, rgb(220, 236, 250));
            // the jet glints as it plays
            const a = tick * 0.9; put(g, ox + Math.cos(a) * r * 0.55, oy + Math.sin(a) * r * 0.55, rgb(200, 226, 250));
          }
          else if (kind === 'Pond') { disc(g, ox + 1, oy + 1, r, shade(turf[0], 0.6)); disc(g, ox, oy, r, rgb(60, 110, 70)); disc(g, ox, oy, r - 1, rgb(50, 100, 150)); disc(g, ox - r * 0.3, oy - r * 0.25, r * 0.35, rgb(80, 140, 190)); for (let k = 0; k < 3; k++) disc(g, ox + Math.cos(k * 2.2 + 1) * r * 0.5, oy + Math.sin(k * 2.2 + 1) * r * 0.5, 1.2, rgb(70, 150, 60)); }
          else if (kind === 'Bandstand') { disc(g, ox + 1.5, oy + 1.5, r, shade(turf[0], 0.6)); for (let k = 0; k < 8; k++) put(g, ox + Math.cos(k * TAU / 8) * (r - 0.5), oy + Math.sin(k * TAU / 8) * (r - 0.5), rgb(240, 236, 226)); disc(g, ox, oy, r * 0.75, rgb(170, 60, 50)); disc(g, ox, oy, r * 0.45, rgb(200, 80, 64)); disc(g, ox - r * 0.2, oy - r * 0.2, r * 0.2, rgb(230, 120, 100)); put(g, ox, oy, rgb(250, 220, 120)); }
          else if (kind === 'Statue') { disc(g, ox + 1, oy + 1, r + 1, shade(turf[0], 0.6)); disc(g, ox, oy, r + 1, rgb(170, 166, 156)); disc(g, ox, oy, r * 0.6, rgb(110, 140, 120)); put(g, ox - 1, oy - 1, rgb(160, 200, 170)); }
          else { disc(g, ox + 1, oy + 1, r, rgb(30, 50, 26)); disc(g, ox, oy, r, rgb(40, 100, 40)); disc(g, ox - r * 0.3, oy - r * 0.3, r * 0.45, rgb(70, 140, 56)); }
        }
        for (const p of people) put(g, p.x, p.y, p.c);
      };
    },
  });

  add({
    name: 'Night Flights', seed: 1, sizes: [50, 80], fps: 12,
    interactive: 'Click the map to send a plane there from the nearest city.',
    recipe: 'A world map in a few flat colours panning slowly while a hard line between day and night sweeps across it. Cities light up as single cells on the dark side, and planes trace great-circle arcs between them, trailing dotted wakes. Click to send a plane where you click.',
    make(R, U, g) {
      const { n, d } = g, W = 2 * n, H = n, nz = U.noise(R), day = new Uint32Array(W * H), night = new Uint32Array(W * H), isLand = new Uint8Array(W * H);
      const sinP = new Float32Array(H), cosP = new Float32Array(H), cosL = new Float32Array(W), sinL = new Float32Array(W);
      // map schemes: deep sea, shallow sea, land, high land, dry land, ice; night sea, night land; city light, plane
      const SCH = R.pick([
        ['#1c4a8c', '#2a62a8', '#4e8a40', '#76783e', '#c4aa70', '#e2eaf0', '#050a1a', '#101416', '#ffd27a', '#ffffff'],
        ['#0a2a2a', '#124040', '#c8b070', '#a89058', '#e0c890', '#f0f0e8', '#020a0a', '#141008', '#ffb02a', '#e8fff8'],
        ['#000000', '#141008', '#c87a1a', '#a85a10', '#f0a030', '#ffd080', '#000000', '#1a0e04', '#ffd27a', '#fff0c0'],
        ['#021408', '#04200e', '#1a8a3a', '#2aa04a', '#3ac05a', '#8affa0', '#000802', '#021006', '#aaffaa', '#e8ffe8'],
        ['#2a1a4a', '#3a2a6a', '#e86a8a', '#c84a7a', '#f2a07a', '#fff0f0', '#0a0614', '#1a0a14', '#ffe07a', '#ffffff'],
      ]);
      T(g, 'Map', ['#1c4a8c', '#0a2a2a', '#000000', '#021408', '#2a1a4a'].indexOf(SCH[0]) >= 0 ? ['Atlas', 'Verdigris', 'Amber', 'Phosphor', 'Sunset'][['#1c4a8c', '#0a2a2a', '#000000', '#021408', '#2a1a4a'].indexOf(SCH[0])] : 'Atlas');
      SCH.splice(0, SCH.length, ...SCH.map(hx => { const v = parseInt(hx.slice(1), 16); return rgb(v >> 16 & 255, v >> 8 & 255, v & 255); }));
      for (let j = 0; j < H; j++) { const lat = Math.PI / 2 - (j + 0.5) / H * Math.PI; sinP[j] = Math.sin(lat); cosP[j] = Math.cos(lat); }
      const dusk = SCH[8];
      for (let i = 0; i < W; i++) { const lon = i / W * TAU - Math.PI; cosL[i] = Math.cos(lon); sinL[i] = Math.sin(lon); }
      const thr = R.range(0.06, 0.12), cities = [];
      // night land sits a step above the night sea so the continents still read in the dark
      const nightLand = mix(SCH[7], SCH[2], 0.16), nightIce = mix(SCH[6], SCH[5], 0.22);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const x = cosP[j] * cosL[i], y = cosP[j] * sinL[i], z = sinP[j], k = W * H;
        const v = nz.fbm(x * 1.15, y * 1.15, z * 1.15, 4), dry = nz.n3(x * 1.6 + 9, y * 1.6, z * 1.6), idx = j * W + i;
        const ice0 = Math.abs(sinP[j]) > 0.94;   // the original cap: still decides where cities may stand
        // the polar ice is ragged, reaching further down over land, so it never reads as a band
        const alat = Math.abs(Math.asin(sinP[j])) * 57.3, ice = alat > (v > thr ? 70 + 9 * nz.n3(x * 3 + 4, y * 3, z * 3) : 85 + 4 * nz.n3(x * 4, y * 4 + 2, z * 4));
        if (ice) { day[idx] = SCH[5]; night[idx] = nightIce; isLand[idx] = 1; }
        else if (v > thr) {
          isLand[idx] = 1;
          day[idx] = dry > 0.15 ? SCH[4] : v > thr + 0.18 ? SCH[3] : SCH[2];
          night[idx] = nightLand;
        } else { day[idx] = v > thr - 0.07 ? SCH[1] : SCH[0]; night[idx] = SCH[6]; }
        if ((v > thr || ice0) && !ice0 && Math.abs(sinP[j]) < 0.8 && R() < 30 / k * 2) cities.push({ j, i, b: R.range(0.5, 1) });
      }
      // the coast is one cell of shallow-sea tint on the day side, so land meets water crisply
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const idx = j * W + i;
        if (isLand[idx]) continue;
        const l = isLand[j * W + (i + 1) % W] || isLand[j * W + (i + W - 1) % W] || (j > 0 && isLand[idx - W]) || (j < H - 1 && isLand[idx + W]);
        if (l) { day[idx] = SCH[1]; night[idx] = mix(SCH[6], nightLand, 0.45); }
      }
      const vec = c => { const lat = Math.asin(sinP[c.j]), lon = c.i / W * TAU - Math.PI; return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]; };
      const flights = [];
      const launch = (f, from) => {
        f.a = from || R.pick(cities); f.b = R.pick(cities);
        const A = vec(f.a), B = vec(f.b), dot = U.clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1);
        f.A = A; f.B = B; f.om = Math.acos(dot); f.s = 0; f.v = 0.12 / Math.max(0.3, f.om);
        if (f.om < 0.2) f.s = 1;
      };
      T(g, 'Land', thr < 0.08 ? 'Continents' : thr < 0.1 ? 'Coasts' : 'Islands'); T(g, 'Cities', cities.length);
      // new traits: how many planes are up, and the season (how far the sun's path tilts the day/night line)
      const traffic = T(g, 'Traffic', alt(g, 'Steady', [['Steady', 3], ['Quiet', 1], ['Rush Hour', 1]])), season = T(g, 'Sun', alt(g, 'Turning Year', [['Turning Year', 3], ['Equinox', 1], ['Midnight Sun', 1]])); T(g, 'Grid', n);
      if (cities.length > 2) for (let k = 0; k < { Steady: 16, Quiet: 7, 'Rush Hour': 28 }[traffic]; k++) { const f = {}; launch(f); f.s = R(); flights.push(f); }
      const slerp = (f, s) => {
        const so = Math.sin(f.om) || 1, a = Math.sin((1 - s) * f.om) / so, b = Math.sin(s * f.om) / so;
        const x = a * f.A[0] + b * f.B[0], y = a * f.A[1] + b * f.B[1], z = a * f.A[2] + b * f.B[2];
        return [Math.atan2(y, x), Math.asin(U.clamp(z, -1, 1))];
      };
      const kk = 1;
      let offT = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) if (cities.length > 2) {
          // the nearest city to the click becomes the destination of a new flight from a random city
          const off0 = Math.floor(offT) % W, tx = (Math.floor(tp.x * n) + off0) % W, ty = Math.floor(tp.y * n);
          let best = cities[0], bd = 1e9;
          for (const c of cities) { const dx = Math.min(Math.abs(c.i - tx), W - Math.abs(c.i - tx)), dd = dx * dx + (c.j - ty) ** 2; if (dd < bd) { bd = dd; best = c; } }
          const f = {}; launch(f); f.b = best; const A = vec(f.a), B = vec(f.b); f.A = A; f.B = B; f.om = Math.acos(U.clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)); f.s = 0; f.v = 0.25 / Math.max(0.3, f.om); flights.push(f); if (flights.length > 36) flights.shift();
        }
        offT = t * 1.2;
        const off = Math.floor(t * 1.2) % W, lonL = off / W * TAU - Math.PI;
        const sl = -t * 0.18, dec = season === 'Equinox' ? 0.02 : season === 'Midnight Sun' ? 0.4 : 0.38 * Math.sin(t * 0.03), sd = Math.sin(dec), cd = Math.cos(dec), csl = Math.cos(sl), ssl = Math.sin(sl);
        for (let y = 0; y < n; y++) {
          const a = sinP[y] * sd, b = cosP[y] * cd, row = y * W;
          for (let x = 0; x < n; x++) {
            const i = (x + off) % W, cz = a + b * (cosL[i] * csl + sinL[i] * ssl);
            // a hard terminator: full day, one warm sunset step, one dusk step, then night
            d[y * n + x] = cz > 0.07 ? day[row + i] : cz > 0 ? mix(day[row + i], dusk, 0.32) : cz > -0.07 ? mix(night[row + i], day[row + i], 0.22) : night[row + i];
          }
        }
        const toView = (lon, lat) => { let x = ((lon - lonL) % TAU + TAU) % TAU * n / Math.PI; return [x, (Math.PI / 2 - lat) * n / Math.PI]; };
        for (const c of cities) {
          const x = ((c.i - off) % W + W) % W;
          if (x >= n) continue;
          const cz = sinP[c.j] * sd + cosP[c.j] * cd * (cosL[c.i] * csl + sinL[c.i] * ssl);
          if (cz < -0.04) {
            const w = 0.6 + 0.4 * Math.sin(t * 2 + c.i), col = X.mixPk(shade(SCH[8], 0.5), SCH[8], c.b * w);
            // the bigger cities spill a little light into the cells round them
            if (c.b > 0.72) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ox, yy = c.j + oy; if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = X.mixPk(d[yy * n + xx], SCH[8], 0.3 * w); }
            put(g, x, c.j, col);
          }
        }
        for (const f of flights) {
          f.s += f.v * dt;
          if (f.s >= 1) { launch(f, f.b); continue; }
          let px = null;
          for (let q = 0; q <= 24; q++) {
            const s = f.s - 0.2 * (1 - q / 24);
            if (s < 0) continue;
            const [lon, lat] = slerp(f, s), [x, y] = toView(lon, lat);
            if (x < n && q % 3 === 0) put(g, x, y, X.mixPk(SCH[0], SCH[9], q / 24));
            px = [x, y];
          }
          if (px && px[0] < n) rect(g, px[0], px[1], kk, kk, SCH[9]);
        }
      };
    },
  });

  add({
    name: 'Sea Chart', seed: 0, sizes: [50, 80], fps: 12,
    interactive: 'Click the water to set the ship a new course.',
    recipe: 'A nautical chart in chunky flat tints: buff land, banded shallows, dotted depth contours, a few soundings, a compass rose and a lighthouse sweeping its sector. A ship steams along its pencilled course. Click the water to set it a new heading.',
    make(R, U, g) {
      const { n, d } = g, s = n / 50, bg = new Uint32Array(n * n), H = new Float32Array(n * n), nz = U.noise(R), f = 2.6 / n;
      const SCH = R.pick([
        ['#f0dca0', '#c8b070', '#a8d4ec', '#cde6f4', '#f6fafc', '#1a2a4a', '#c8281e'],
        ['#e8e0cc', '#c0b090', '#9ec8c0', '#c4e0da', '#f4f8f4', '#2a2a2a', '#b82a20'],
        ['#d8c8a0', '#b0a078', '#8ab0c8', '#b4d0e0', '#e8f0f4', '#3a2a1a', '#d03a2a'],
      ]);
      T(g, 'Chart', ['Admiralty', 'Survey', 'Antique'][['#f0dca0', '#e8e0cc', '#d8c8a0'].indexOf(SCH[0])]);
      SCH.splice(0, SCH.length, ...SCH.map(K.hx));
      const [landC, landD, sh1, sh2, deep, ink, red] = SCH;
      const lvl = R.range(0.02, 0.12), off = R.range(0, 9);
      // new traits: the lie of the land (a mainland shore along one side, or islands) and the scale of the coast
      const lie = T(g, 'Waters', alt(g, 'Islands', [['Islands', 3], ['Mainland West', 0.8], ['Mainland East', 0.8], ['Strait', 0.8], ['Open Sea', 0.6]])), sc = T(g, 'Scale', alt(g, 'Harbour', [['Harbour', 3], ['Archipelago', 1], ['Bay', 1]]));
      const ff = f * { Harbour: 1, Archipelago: 1.7, Bay: 0.62 }[sc], slope = (x, y) => lie === 'Mainland West' ? (0.5 - x / n) * 0.55 : lie === 'Mainland East' ? (x / n - 0.5) * 0.55 : lie === 'Strait' ? Math.abs(y / n - 0.5) * 0.7 - 0.12 : lie === 'Open Sea' ? -0.08 : 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x, h = nz.fbm(x * ff + off, y * ff, 0.5, 4) + (x / n - 0.5) * R.range(-0.4, 0.4) * 0 + slope(x, y);
        H[i] = h;
        bg[i] = h > lvl ? ((x + y) % 4 === 0 && h > lvl + 0.15 ? landD : landC) : h > lvl - 0.08 ? sh1 : h > lvl - 0.18 ? sh2 : deep;
      }
      // coast in ink, depth contours dotted
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const i = y * n + x, a = H[i] > lvl;
        if (a && (H[i - 1] <= lvl || H[i + 1] <= lvl || H[i - n] <= lvl || H[i + n] <= lvl)) bg[i] = ink;
        for (const c of [lvl - 0.08, lvl - 0.18, lvl - 0.3]) if (H[i] <= c && (H[i + 1] > c || H[i + n] > c) && (x + y) % 2 === 0) bg[i] = mix(ink, deep, 0.45);
      }
      // a few soundings, a light, a rose
      const sound = []; for (let k = 0; k < 200 && sound.length < R.int(4, 8); k++) { const x = R.int(3, n - 8), y = R.int(3, n - 7); if (H[y * n + x] < lvl - 0.1 && H[(y + 4) * n + x + 4] < lvl - 0.1 && !sound.some(p => Math.abs(p.x - x) < 8 && Math.abs(p.y - y) < 7)) sound.push({ x, y, v: String(Math.round((lvl - H[y * n + x]) * 90)) }); }
      // a sounding is only printed where every cell of its digits is open water
      for (let k = sound.length - 1; k >= 0; k--) { const p = sound[k], w = p.v.length * 4; let ok = true; for (let y = p.y; y < p.y + 5 && ok; y++) for (let x = p.x; x < p.x + w - 1; x++) if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1 || H[y * n + x] > lvl - 0.02) { ok = false; break; } if (!ok) sound.splice(k, 1); }
      T(g, 'Soundings', sound.length); T(g, 'Grid', n);
      const coastPts = []; for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) if (bg[y * n + x] === ink) coastPts.push([x, y]);
      const light = coastPts.length ? coastPts[R.int(0, coastPts.length - 1)] : [n / 2, n / 2];
      const ROSE = K.spr(['....i....', '...iri...', '..i.r.i..', '.i..r..i.', 'irrrkrrri', '.i..r..i.', '..i.r.i..', '...iri...', '....i....']);
      const rx = R.bool() ? 3 : n - 12, ry = R.bool() ? 3 : n - 12;
      const water = []; for (let k = 0; k < 500 && water.length < 6; k++) { const x = R.int(4, n - 5), y = R.int(4, n - 5); if (H[y * n + x] < lvl - 0.12) water.push([x, y]); }
      let ship = water[0] ? { x: water[0][0], y: water[0][1] } : { x: n / 2, y: n / 2 }, wp = 1, target = water[1] || [n / 2, n / 2];
      const trail = [];
      return (t) => {
        for (const tp of g.input.taps()) { const x = tp.x * n, y = tp.y * n; if (H[(y | 0) * n + (x | 0)] < lvl) target = [x, y]; }
        d.set(bg);
        for (const p of sound) digits(g, p.v, p.x, p.y, mix(ink, deep, 0.25));
        K.blit(g, ROSE, rx, ry, { i: ink, r: red, k: deep });
        // the lighthouse sweeps a sector of light
        const la = t * 0.9;
        for (let r = 2; r < 9 * s; r++) for (let k = -2; k <= 2; k++) { const a = la + k * 0.05; const x = Math.round(light[0] + Math.cos(a) * r), y = Math.round(light[1] + Math.sin(a) * r); if (x >= 0 && y >= 0 && x < n && y < n && H[y * n + x] < lvl) d[y * n + x] = mix(d[y * n + x], K.hx('#fff2a0'), 0.55); }
        rect(g, light[0] - 1, light[1] - 1, 3, 3, red); put(g, light[0], light[1], K.hx('#fff2a0'));
        // the ship heads for its target, leaving a pencil line
        const dx = target[0] - ship.x, dy = target[1] - ship.y, dd = Math.hypot(dx, dy);
        if (dd < 1.5) { wp = (wp + 1) % water.length; target = water[wp] || target; }
        else { const nx = ship.x + dx / dd * 0.12 * s, ny = ship.y + dy / dd * 0.12 * s; if (H[(ny | 0) * n + (nx | 0)] < lvl) { ship.x = nx; ship.y = ny; } else { wp = (wp + 1) % water.length; target = water[wp] || target; } }
        if ((t * 4 | 0) !== (trail.lastT || -1)) { trail.push([ship.x, ship.y]); trail.lastT = t * 4 | 0; if (trail.length > 60) trail.shift(); }
        for (let k = 0; k < trail.length; k += 2) put(g, trail[k][0], trail[k][1], mix(ink, deep, 0.3));
        for (let q = 0; q < dd; q += 3) put(g, ship.x + dx / dd * q, ship.y + dy / dd * q, mix(red, deep, 0.4));
        // the ship: a hull pointing where it is going, a white sail and its wake
        { const sx = Math.round(ship.x), sy = Math.round(ship.y), fd = dx >= 0 ? 1 : -1;
          put(g, sx - fd * 2, sy + 1, mix(deep, WHITE, 0.6)); put(g, sx - fd * 3, sy + 1, mix(deep, ink, 0.15));
          rect(g, sx - 1, sy, 3, 1, ink); put(g, sx + fd * 2, sy, ink); put(g, sx, sy + 1, ink); put(g, sx - fd, sy + 1, ink);
          put(g, sx, sy - 1, ink); put(g, sx, sy - 2, ink); put(g, sx - fd, sy - 1, WHITE); put(g, sx - fd, sy - 2, WHITE); }
        line(g, target[0] - 1, target[1] - 1, target[0] + 1, target[1] + 1, red); line(g, target[0] - 1, target[1] + 1, target[0] + 1, target[1] - 1, red);
      };
    },
  });

  add({
    name: 'Fog of War', seed: 3, sizes: [80, 100], fps: 12,
    interactive: 'Click a seen floor cell and the explorer walks there.',
    recipe: 'A dungeon minimap that starts black. An explorer heads for the nearest unknown edge each time, lighting what it can see; rooms, treasure and lurking things are remembered dimly behind it until the level is clear.',
    make(R, U, g) {
      const { n, d } = g;
      let map, seen, lit, items, px, py, path, trail, level = 0, doneAt = -1;
      const FWi = ogLook(g) ? -1 : g.alt.pick([0, 1, 2]), FW = FWi < 0 ? [rgb(150, 128, 96), rgb(52, 46, 44), rgb(214, 196, 160), rgb(96, 88, 80)] : [['#5a8a5a', '#1e2e22', '#a8d0a0', '#3e5a44'], ['#7a9ac8', '#1e2638', '#d0e0ff', '#4a5a78'], ['#c8603a', '#3a1a14', '#ffb07a', '#7a3a2a']][FWi].map(K.hx);
      T(g, 'Dungeon', ['Sandstone', 'Mossy', 'Frozen', 'Lava'][FWi + 1]);
      // new traits: the floor plan (a few great halls, rooms, or a warren of cells) and how far the explorer sees
      const plan = T(g, 'Plan', alt(g, 'Rooms', [['Rooms', 3], ['Great Halls', 1], ['Warren', 1]])), torch = T(g, 'Light', alt(g, 'Torch', [['Torch', 3], ['Candle', 1], ['Lantern', 1]])); T(g, 'Grid', n);
      const PL = { Rooms: [9, 7, 8, 5, 4], 'Great Halls': [15, 4.5, 5.5, Math.round(n / 9), Math.round(n / 10)], Warren: [6, 10, 11, 4, 3] }[plan];
      // and what the unexplored map is: black fog, blank vellum, or blueprint squares
      const fog = T(g, 'Unknown', alt(g, 'Black', [['Black', 3], ['Vellum', 1], ['Blueprint', 1]])), FOG = { Black: [0xff000000, 0xff000000], Vellum: [rgb(214, 198, 160), rgb(196, 178, 138)], Blueprint: [rgb(20, 40, 72), rgb(34, 58, 96)] }[fog];
      const fogAt = (x, y) => fog === 'Vellum' ? ((x + y) % 5 === 0 ? FOG[1] : FOG[0]) : fog === 'Blueprint' ? (x % 5 === 0 || y % 5 === 0 ? FOG[1] : FOG[0]) : FOG[0];
      function build() {
        map = new Uint8Array(n * n); seen = new Uint8Array(n * n); lit = new Uint8Array(n * n); items = []; trail = []; path = [];
        const rooms = [];
        for (let k = 0; k < 120 && rooms.length < Math.round(n / PL[0]); k++) {
          const w = R.int(PL[3], Math.round(n / PL[1])), h = R.int(PL[4], Math.round(n / PL[2])), x = R.int(2, n - w - 3), y = R.int(6, n - h - 3);
          if (rooms.some(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
          rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) });
        }
        rooms.sort((a, b) => a.cx - b.cx);
        for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) map[y * n + x] = 1;
        const carve = (a, b) => {
          let x = a.cx, y = a.cy;
          const hFirst = R.bool();
          const go = (tx, ty) => { while (x !== tx) { x += Math.sign(tx - x); map[y * n + x] = 1; } while (y !== ty) { y += Math.sign(ty - y); map[y * n + x] = 1; } };
          if (hFirst) { go(b.cx, y); go(b.cx, b.cy); } else { go(x, b.cy); go(b.cx, b.cy); }
        };
        for (let i = 1; i < rooms.length; i++) carve(rooms[i - 1], rooms[i]);
        for (let k = 0; k < 2 && rooms.length > 3; k++) carve(R.pick(rooms), R.pick(rooms));
        for (const r of rooms.slice(1)) if (R() < 0.7) items.push({ x: R.int(r.x, r.x + r.w - 1), y: R.int(r.y, r.y + r.h - 1), kind: R() < 0.55 ? 'gold' : 'foe', got: false });
        px = rooms[0].cx; py = rooms[0].cy; level++; doneAt = -1;
      }
      function look() {
        lit.fill(0);
        const rv = Math.round(n / { Torch: 11, Candle: 15, Lantern: 8 }[torch]);
        for (let a = 0; a < 96; a++) {
          const ex = px + Math.cos(a / 96 * Math.PI * 2) * rv, ey = py + Math.sin(a / 96 * Math.PI * 2) * rv;
          let stop = false;
          line(g, px, py, ex, ey, (x, y) => {
            if (stop || x < 0 || y < 0 || x >= n || y >= n) { stop = true; return; }
            const i = y * n + x; seen[i] = 1; lit[i] = 1;
            if (!map[i]) stop = true;
          });
        }
      }
      function frontier() {
        const prev = new Int32Array(n * n).fill(-1), q = [py * n + px];
        prev[q[0]] = q[0];
        for (let h = 0; h < q.length; h++) {
          const i = q[h], x = i % n, y = (i / n) | 0;
          let edge = false;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * n + x + dx; if (x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n && !seen[j]) edge = true; }
          if (edge && h > 0) { const out = []; let k = i; while (k !== q[0]) { out.push(k); k = prev[k]; } return out.reverse(); }
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const x2 = x + dx, y2 = y + dy, j = y2 * n + x2;
            if (x2 < 0 || y2 < 0 || x2 >= n || y2 >= n || !map[j] || prev[j] >= 0) continue;
            prev[j] = i; q.push(j);
          }
        }
        return null;
      }
      build(); look();
      const [floorL, floorD, wallL, wallD] = FW;
      function pathTo(goal) {
        const prev = new Int32Array(n * n).fill(-1), q = [py * n + px]; prev[q[0]] = q[0];
        for (let h = 0; h < q.length; h++) {
          const i = q[h]; if (i === goal) { const out = []; let k = i; while (k !== q[0]) { out.push(k); k = prev[k]; } return out.reverse(); }
          const x = i % n, y = (i / n) | 0;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x2 = x + dx, y2 = y + dy, j = y2 * n + x2; if (x2 < 0 || y2 < 0 || x2 >= n || y2 >= n || !map[j] || prev[j] >= 0) continue; prev[j] = i; q.push(j); }
        }
        return null;
      }
      function explore(t, steps) {
        for (let s = 0; s < steps; s++) {
          if (doneAt >= 0) break;
          if (!path || !path.length) { path = frontier(); if (!path) { doneAt = t; break; } }
          const i = path.shift(); px = i % n; py = (i / n) | 0;
          trail.push(i); if (trail.length > 40) trail.shift();
          for (const it of items) if (!it.got && it.x === px && it.y === py) it.got = true;
          look();
        }
      }
      // the first level opens a little way in, so the first frame already shows a few rooms
      explore(0, Math.round(n * 0.5));
      return (t) => {
        // only the last click of a frame counts (a burst of replayed clicks costs one search)
        let goal = -1;
        for (const tp of g.input.taps()) { const j = Math.floor(Math.min(0.999, tp.y) * n) * n + Math.floor(Math.min(0.999, tp.x) * n); if (map[j] && seen[j]) goal = j; }
        if (goal >= 0) { const p = pathTo(goal); if (p) path = p; }
        explore(t, 2);
        if (doneAt >= 0 && t - doneAt > 4) { build(); look(); }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (!seen[i]) { d[i] = fogAt(x, y); continue; }
          if (map[i]) d[i] = lit[i] ? (Math.hypot(x - px, y - py) > n / 16 && X.dith4(x, y) < 0.4 ? X.mixPk(floorL, floorD, 0.5) : floorL) : floorD;
          else {
            let edge = false;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x2 = x + dx, y2 = y + dy; if (x2 >= 0 && y2 >= 0 && x2 < n && y2 < n && map[y2 * n + x2]) edge = true; }
            d[i] = edge ? (lit[i] ? wallL : wallD) : fogAt(x, y);
          }
        }
        trail.forEach((i, k) => { if (k % 2 === 0) d[i] = X.mixPk(floorD, rgb(240, 200, 80), 0.25 + 0.4 * k / trail.length); });
        for (const it of items) {
          if (!seen[it.y * n + it.x] || it.got) continue;
          const c = it.kind === 'gold' ? rgb(250, 210, 40) : (Math.floor(t * 3) % 2 ? rgb(230, 50, 50) : rgb(150, 30, 40));
          put(g, it.x, it.y, c);
        }
        put(g, px, py, Math.floor(t * 4) % 2 ? WHITE : rgb(255, 230, 90));
        text(g, 'LV' + level, 2, 2, fog === 'Vellum' ? rgb(60, 40, 24) : rgb(220, 210, 180));
        if (doneAt >= 0) text(g, 'CLEAR', (n - X.textWidth('CLEAR')) >> 1, n >> 1, rgb(255, 230, 90));
      };
    },
  });

  add({
    name: 'Isochrone', seed: 1, sizes: [100, 200], fps: 12,
    interactive: 'Click a street to start the clock from there.',
    recipe: 'A city of streets, blocks, parks and a river crossed by a few bridges. Travel time spreads from one doorstep, fast along the roads and slow through the blocks, painted as hue bands cut by hard black lines.',
    make(R, U, g) {
      const { n, d } = g, cost = new Float32Array(n * n), kind = new Uint8Array(n * n), T = new Float32Array(n * n), col = new Uint32Array(n * n);
      const roads = [];
      for (let p = R.int(2, 6); p < n; p += R.int(6, 12)) roads.push(p);
      const rows = [];
      for (let p = R.int(2, 6); p < n; p += R.int(6, 12)) rows.push(p);
      const ry = n * R.range(0.45, 0.65), ra = n * R.range(0.06, 0.12), rf = R.range(2, 4) * TAU / n, rp = R() * TAU, rw = Math.max(2, n / 30);
      const parks = Array.from({ length: R.int(1, 3) }, () => [R.int(0, n - 20), R.int(0, n - 20), R.int(10, 22), R.int(8, 18)]);
      const bridged = roads.filter(() => R() < 0.4).concat([R.pick(roads)]), diag = R.bool(0.7), dk = R.range(-0.6, 0.6), d0 = R.range(0.2, 0.8) * n;
      g.trait('Avenue', diag ? 'Diagonal' : 'None'); g.trait('Parks', parks.length);
      // new traits: the colours the time bands run through, and the river (none, the usual, or a wide one)
      const pal = g.trait('Palette', alt(g, 'Spectrum', [['Spectrum', 3], ['Heat', 1], ['Tide', 1], ['Neon', 0.8], ['Mono', 0.6]])), riv = g.trait('River', alt(g, 'River', [['River', 3], ['Broad River', 1], ['No River', 0.8]])); g.trait('Grid', n);
      const rwv = riv === 'Broad River' ? rw * 1.9 : rw, STOPS = { Heat: ['#3a0a12', '#a8201a', '#f0702a', '#ffd23a', '#fff4c0'], Tide: ['#0a2a4a', '#1a6a8a', '#3ab0b0', '#a8e8d0', '#f0fff8'], Neon: ['#7700a6', '#fe00fe', '#defe47', '#00b3fe', '#0016ee'], Mono: ['#2a2a34', '#6a6a7a', '#b0b0bc', '#f0f0f4'] }[pal];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        let k = 1; // block
        if (parks.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)) k = 2;
        if (roads.includes(x) || rows.includes(y) || (diag && Math.abs(y - (d0 + (x - n / 2) * dk)) < 0.8)) k = 3;
        if (riv !== 'No River' && Math.abs(y - (ry + ra * Math.sin(x * rf + rp))) < rwv) k = bridged.includes(x) ? 5 : 4;
        kind[i] = k; cost[i] = [0, 5, 2.4, 1, Infinity, 1.2][k];
      }
      // bridges stay passable everywhere along a chosen road
      const SH = X.hsbPk, base = [0, rgb(30, 30, 36), rgb(26, 44, 30), rgb(62, 62, 72), rgb(18, 34, 60), rgb(90, 80, 70)];
      let born = -99, maxT = 1, h0 = R.range(0, 100), band = 1, lut;
      let HK = new Float64Array(4096), HV = new Int32Array(4096);
      // rng: R for the original timing; a click re-solves with g.alt so it never draws from R
      function solve(o, rng = R) {
        if (o === undefined) for (let k = 0; k < 200; k++) { o = R.int(0, n * n - 1); if (kind[o] === 3) break; }
        T.fill(Infinity); T[o] = 0;
        // a binary heap in typed arrays (no allocation per push), same shortest times as before
        let hn = 0;
        const push = (k, v) => { if (hn >= HK.length) { const k2 = new Float64Array(HK.length * 2), v2 = new Int32Array(HK.length * 2); k2.set(HK); v2.set(HV); HK = k2; HV = v2; } let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (HK[p] <= k) break; HK[i] = HK[p]; HV[i] = HV[p]; i = p; } HK[i] = k; HV[i] = v; };
        let popK = 0;
        const pop = () => { const top = HV[0]; popK = HK[0]; const k = HK[--hn], v = HV[hn]; let i = 0; for (;;) { const l = 2 * i + 1; if (l >= hn) break; const m = l + 1 < hn && HK[l + 1] < HK[l] ? l + 1 : l; if (HK[m] >= k) break; HK[i] = HK[m]; HV[i] = HV[m]; i = m; } HK[i] = k; HV[i] = v; return top; };
        push(0, o);
        maxT = 0;
        while (hn) {
          const i = pop(), tt = popK;
          if (tt > T[i]) continue;
          maxT = Math.max(maxT, tt);
          const x = i % n, y = (i / n) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const x2 = x + dx, y2 = y + dy;
            if (x2 < 0 || y2 < 0 || x2 >= n || y2 >= n) continue;
            const j = y2 * n + x2, c = (cost[i] + cost[j]) * 0.5 * (dx && dy ? 1.414 : 1), nt = tt + c;
            if (nt < T[j]) { T[j] = nt; push(nt, j); }
          }
        }
        h0 = (h0 + rng.range(20, 50)) % 100; band = maxT / rng.int(9, 15);
        lut = STOPS ? Array.from({ length: 64 }, (_, k) => { const c = U.pk(U.ramp(STOPS.map(U.hex), (h0 / 100 + k * 0.09) % 1, true)); return [c, shade(c, 0.62)]; }) : Array.from({ length: 64 }, (_, k) => [SH(h0 + k * 7, 80, 95), SH(h0 + k * 7, 85, 62)]);
        for (let i = 0; i < n * n; i++) {
          const tt = T[i];
          if (tt === Infinity) { col[i] = base[kind[i]] || 0xff000000; continue; }
          const b = Math.floor(tt / band), f = tt / band - b;
          col[i] = f < 0.1 ? 0xff000000 : lut[b % 64][kind[i] === 3 || kind[i] === 5 ? 0 : 1];
        }
        return o;
      }
      let origin;
      return (t) => {
        // the nearest street cell to the click; of a burst of clicks only the last one is solved
        let pick = -1;
        for (const tp of g.input.taps()) {
          const cx = Math.floor(tp.x * n), cy = Math.floor(tp.y * n);
          let best = -1, bd = 1e9;
          for (let y = Math.max(0, cy - 8); y < Math.min(n, cy + 9); y++) for (let x = Math.max(0, cx - 8); x < Math.min(n, cx + 9); x++) if (kind[y * n + x] === 3) { const dd = (x - cx) ** 2 + (y - cy) ** 2; if (dd < bd) { bd = dd; best = y * n + x; } }
          if (best >= 0) pick = best;
        }
        if (pick >= 0) { origin = solve(pick, g.alt); born = t; }
        // the first clock opens a few seconds in, so the first frame already shows the spread
        if (t - born > 19) { const first = born < -50; origin = solve(); born = first ? t - 3.5 : t; }
        const now = (t - born) / 14 * maxT;
        const glow = band * 0.25;
        for (let i = 0; i < n * n; i++) {
          const tt = T[i];
          d[i] = tt > now ? (base[kind[i]] || 0xff000000) : now - tt < glow && col[i] !== 0xff000000 ? WHITE : col[i];
        }
        const ox = origin % n, oy = (origin / n) | 0, s = Math.floor(t * 3) % 2 ? 3 : 2;
        rect(g, ox - s + 1, oy - s + 1, 2 * s - 1, 2 * s - 1, WHITE);
        if (t - born > 18) U.fadePx(d, 1 - (t - born - 18));
      };
    },
  });

  add({
    name: 'Train Graph', seed: 0, sizes: [100, 200], fps: 12,
    recipe: 'A timetable drawn as a Marey chart: stations down the side, time running right. Locals stair-step through every stop, expresses cut steep lines and freight crawls; the chart scrolls past a bright line marking now.',
    make(R, U, g) {
      const { n, d } = g, S = R.int(8, 12), big = n >= 200, left = big ? 22 : 6, top = Math.round(n * 0.1), bot = Math.round(n * 0.94);
      const gaps = Array.from({ length: S - 1 }, () => R.range(0.5, 1.6)), tot = gaps.reduce((a, b) => a + b, 0);
      const sy = [top]; gaps.forEach(gp => sy.push(sy[sy.length - 1] + gp / tot * (bot - top)));
      const pal = R.pick([
        { bg: rgb(240, 236, 224), grid: rgb(214, 208, 192), hour: rgb(180, 170, 150), ink: rgb(60, 50, 40), kinds: [rgb(30, 60, 160), rgb(200, 40, 30), rgb(40, 110, 50)] },
        { bg: rgb(20, 24, 34), grid: rgb(40, 46, 60), hour: rgb(70, 80, 100), ink: rgb(200, 200, 210), kinds: [rgb(90, 170, 255), rgb(255, 90, 80), rgb(150, 220, 120)] },
      ]), EXTRA = [
        { bg: rgb(26, 58, 122), grid: rgb(40, 76, 144), hour: rgb(90, 130, 200), ink: rgb(230, 240, 255), kinds: [rgb(255, 255, 255), rgb(255, 210, 60), rgb(120, 220, 255)] },
        { bg: rgb(8, 6, 2), grid: rgb(40, 26, 6), hour: rgb(90, 60, 14), ink: rgb(255, 176, 42), kinds: [rgb(255, 176, 42), rgb(255, 230, 140), rgb(200, 110, 20)] },
      ];
      const paperNm = pal.bg === rgb(240, 236, 224) ? 'Paper' : 'Night';
      if (!ogLook(g)) { const e = g.alt.pick([0, 1]); Object.assign(pal, EXTRA[e]); T(g, 'Timetable', ['Blueprint', 'Amber Screen'][e]); } else T(g, 'Timetable', paperNm);
      T(g, 'Stations', S);
      // new trait: the kind of service on the line (the mix of locals, expresses and freight, and how often they run)
      const service = T(g, 'Service', alt(g, 'Mixed', [['Mixed', 3], ['Express Line', 1], ['Freight', 1], ['Commuter', 1]])), SV = { Mixed: [0.5, 0.7, 3, 9], 'Express Line': [0.25, 0.92, 4, 9], Freight: [0.3, 0.25, 4, 10], Commuter: [0.86, 0.85, 2.5, 6] }[service]; T(g, 'Grid', n);
      const names = Array.from({ length: S }, () => { const C = 'BCDFGHKLMNPRSTVW', V = 'AEIOU'; return C[R.int(0, 15)] + V[R.int(0, 4)] + C[R.int(0, 15)]; });
      const span = 90, kx = (n - left - 2) / span;
      const trains = [];
      let nextDep = -span, flip = 0;
      function make(dep) {
        const kind = R() < SV[0] ? 0 : R() < SV[1] ? 1 : 2, down = (flip++ + R.int(0, 1)) % 2 === 0;
        const speed = [1.3, 2.4, 0.8][kind], dwell = [2, 0, 4][kind];
        const order = down ? [...Array(S).keys()] : [...Array(S).keys()].reverse(), pts = [[dep, sy[order[0]]]];
        let tt = dep;
        for (let k = 1; k < S; k++) {
          const a = sy[order[k - 1]], b = sy[order[k]];
          tt += Math.abs(b - a) / (bot - top) * 60 / speed;
          pts.push([tt, b]);
          const stops = kind === 0 || (kind === 1 && k % 3 === 0) || (kind === 2 && R() < 0.25);
          if (stops && k < S - 1) { tt += kind === 2 ? R.range(3, 9) : dwell; pts.push([tt, b]); }
        }
        return { kind, pts, end: tt };
      }
      return (t) => {
        const t0 = t * 1.6, now = t0 + span * 0.72;
        while (nextDep < t0 + span) { trains.push(make(nextDep)); nextDep += R.range(SV[2], SV[3]); }
        for (let k = trains.length - 1; k >= 0; k--) if (trains[k].end < t0) trains.splice(k, 1);
        d.fill(pal.bg);
        for (const y of sy) for (let x = left; x < n; x++) put(g, x, y, pal.grid);
        for (let m = Math.ceil(t0 / 10) * 10; m < t0 + span; m += 10) {
          const x = left + (m - t0) * kx, hour = m % 60 === 0;
          for (let y = top - 2; y <= bot; y += hour ? 1 : 2) put(g, x, y, hour ? pal.hour : pal.grid);
          if (hour) digits(g, (m / 60 | 0) % 24, x + 2, top - 7, pal.hour);
        }
        const X2 = tm => left + (tm - t0) * kx;
        for (const tr of trains) {
          const c = pal.kinds[tr.kind];
          for (let k = 1; k < tr.pts.length; k++) {
            const [ta, ya] = tr.pts[k - 1], [tb, yb] = tr.pts[k];
            if (tb < t0 || ta > t0 + span) continue;
            line(g, X2(ta), ya, X2(tb), yb, (x, y, i) => { if (x < left || x >= n) return; const fut = (x - left) / kx + t0 > now; if (!fut || i % 3 === 0) put(g, x, y, fut ? X.mixPk(c, pal.bg, 0.3) : c); });
          }
          // where each train is now
          for (let k = 1; k < tr.pts.length; k++) {
            const [ta, ya] = tr.pts[k - 1], [tb, yb] = tr.pts[k];
            if (now >= ta && now <= tb) { const y = ya + (yb - ya) * ((now - ta) / ((tb - ta) || 1)); rect(g, X2(now) - 1, y - 1, 3, 3, c); put(g, X2(now), y, WHITE); }
          }
        }
        const nx = Math.round(X2(now));
        for (let y = top - 2; y <= bot + 1; y++) put(g, nx, y, X.mixPk(pal.ink, pal.bg, 0.2));
        rect(g, 0, 0, left, n, pal.bg);
        for (let k = 0; k < S; k++) { if (big) text(g, names[k], 2, sy[k] - 3, pal.ink); else rect(g, 2, sy[k] - 1, 3, 3, pal.ink); }
      };
    },
  });

  add({
    name: 'Strip Map', seed: 3, sizes: [100, 200], fps: 12,
    recipe: 'An old road-book strip map that never ends: one road climbs the scroll past towns with red churches, bridges over rivers, woods, hills drawn in hachures and numbered milestones, all in ink on parchment.',
    make(R, U, g) {
      const { n, d } = g, k = Math.max(1, Math.round(n / 100)), a = Math.round(n * 0.2), b = Math.round(n * 0.8), cx = (a + b) / 2;
      const parch = rgb(236, 220, 180), parch2 = rgb(226, 206, 160), ink = rgb(70, 50, 30), red = rgb(170, 50, 40), blue = rgb(80, 120, 170), green = rgb(100, 124, 60);
      const f1 = R.range(0.02, 0.04), f2 = R.range(0.006, 0.012), p1 = R() * TAU, p2 = R() * TAU, A1 = n * 0.05, A2 = n * 0.12;
      const roadX = yw => cx + A1 * Math.sin(yw * f1 + p1) + A2 * Math.sin(yw * f2 + p2);
      const chunks = new Map(), CH = 40;
      const margin = Array.from({ length: 8 }, (_, y) => Uint32Array.from({ length: n }, (_, x) => (x < a - 2 || x > b + 2) && X.dith8(x, y) < 0.12 ? parch2 : parch));
      function chunk(c) {
        if (chunks.has(c)) return chunks.get(c);
        const fs = [], y0 = c * CH;
        const kind = R.pick(['town', 'river', 'wood', 'hill', 'branch', 'town', 'wood']);
        const y = y0 + R.int(8, CH - 8);
        if (kind === 'town') { const m = R.int(4, 8); for (let q = 0; q < m; q++) fs.push({ k: 'house', y: y + R.int(-6, 6), dx: R.sign() * R.int(4, 14) * k }); fs.push({ k: 'church', y, dx: R.sign() * R.int(5, 10) * k }); }
        if (kind === 'river') fs.push({ k: 'river', y, ph: R() * TAU });
        if (kind === 'wood') { const s = R.sign(), m = R.int(5, 10); for (let q = 0; q < m; q++) fs.push({ k: 'tree', y: y + R.int(-7, 7), dx: s * R.int(5, 20) * k }); }
        if (kind === 'hill') fs.push({ k: 'hill', y, dx: R.sign() * R.int(8, 16) * k, w: R.int(6, 12) * k });
        if (kind === 'branch') fs.push({ k: 'branch', y, s: R.sign() });
        chunks.set(c, fs);
        return fs;
      }
      return (t) => {
        const s = t * 2.2 * k, Y = yw => Math.round(s + n - yw);
        const sf = Math.floor(s);
        for (let y = 0; y < n; y++) d.set(margin[(y + sf) & 7], y * n);
        const c0 = Math.floor(s / CH) - 1, c1 = Math.floor((s + n) / CH) + 1;
        for (const c of [...chunks.keys()]) if (c < c0 - 2) chunks.delete(c);
        for (let c = c0; c <= c1; c++) for (const f of chunk(c)) {
          const y = Y(f.y), rx = roadX(f.y);
          if (f.k === 'river') { for (let x = a; x <= b; x++) { const yy = y + Math.round(2 * k * Math.sin(x * 0.15 + f.ph)); rect(g, x, yy, 1, 2 * k, blue); } }
          else if (f.k === 'house') { const x = rx + f.dx; if (x > a + 2 && x < b - 4) { rect(g, x, y, 3 * k, 2 * k, ink); put(g, x + k, y - k, red); rect(g, x, y - k, 3 * k, k, red); } }
          else if (f.k === 'church') { const x = rx + f.dx; if (x > a + 2 && x < b - 4) { rect(g, x, y, 4 * k, 3 * k, red); rect(g, x + k, y - 4 * k, k, 4 * k, ink); put(g, x + k, y - 5 * k, ink); } }
          else if (f.k === 'tree') { const x = rx + f.dx; if (x > a + 2 && x < b - 3) { disc(g, x + k, y, 1.6 * k, green); put(g, x + k, y + 2 * k, ink); } }
          else if (f.k === 'hill') { const x0 = rx + f.dx; for (let q = -f.w; q <= f.w; q++) { const h = Math.round((1 - (q / f.w) ** 2) * 4 * k), x = x0 + q; if (x > a && x < b && q % 2 === 0) for (let j = 0; j < h; j++) put(g, x, y - j, ink); } }
          else if (f.k === 'branch') { line(g, rx, y, f.s > 0 ? b : a, y - 14 * k, (x, yy, i) => { if (i % 3 < 2) put(g, x, yy, ink); }); }
        }
        // the road: a double line, with milestones
        for (let y = 0; y < n; y++) {
          const yw = s + n - y, x = Math.round(roadX(yw));
          put(g, x - k - 1, y, ink); put(g, x + k + 1, y, ink);
          for (let q = -k; q <= k; q++) put(g, x + q, y, parch);
        }
        const mile = 20 * k;
        for (let m = Math.ceil(s / mile) * mile; m < s + n; m += mile) { const y = Y(m), x = Math.round(roadX(m)); digits(g, Math.round(m / mile), x + 3 * k, y - 2, red); put(g, x + k + 2, y, red); }
        for (const x of [a - 2, a, b, b + 2]) for (let y = 0; y < n; y++) put(g, x, y, ink);
        // compass in the margin
        const qx = Math.round(b + (n - b) / 2), qy = Math.round(n * 0.12);
        line(g, qx, qy - 5 * k, qx, qy + 5 * k, ink); line(g, qx - 3 * k, qy, qx + 3 * k, qy, ink); rect(g, qx - k, qy - 6 * k, 2 * k + 1, 2 * k, red);
      };
    },
  });
})();

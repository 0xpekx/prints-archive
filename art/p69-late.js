// Daily issue: from collections-replacements/lab/public/js/p69-late.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Late: places that are still lit when everyone else has gone home, seen close as chunky pixel art
// (Daily issue lab). A night bus at the stop, a laundromat window, a drive-in screen under the stars. Each scene has
// one light in it, and everything round it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Late Night' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = (a, b) => Math.sqrt(a * a + b * b);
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
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  // light adds: brighten a colour by a share of the light's colour
  const addL = (c, l, a) => {
    let r = (c & 255) + (l & 255) * a; if (r > 255) r = 255;
    let g = ((c >> 8) & 255) + ((l >> 8) & 255) * a; if (g > 255) g = 255;
    let b = ((c >> 16) & 255) + ((l >> 16) & 255) * a; if (b > 255) b = 255;
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  };
  // 4x4 Bayer matrix normalized 0..15 for crisp woodblock / risograph dithering
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;

  // a stepped halo baked once (cells and weights), laid on each frame at any strength; sy squashes it
  function halo(n, cx, cy, r, steps = 3, sy = 1) {
    const idx = [], w = [];
    for (let y = Math.max(0, Math.floor(cy - r * sy)); y <= Math.min(n - 1, Math.ceil(cy + r * sy)); y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
        const v = 1 - hyp(x + 0.5 - cx, (y + 0.5 - cy) / sy) / r;
        if (v > 0) { idx.push(y * n + x); w.push(Math.ceil(v * steps) / steps); }
      }
    return { idx: Int32Array.from(idx), w: Float32Array.from(w) };
  }
  const shine = (d, H, col, a) => { const { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = mix(d[idx[k]], col, w[k] * a); };
  const shineAdd = (d, H, col, a) => { const { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = addL(d[idx[k]], col, w[k] * a); };

  // a 3x5 font for signs and destination blinds (made-up words only)
  const F3 = {
    A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7],
    F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2],
    K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2],
    P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2],
    U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2],
    Z: [7, 1, 2, 4, 7], 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6],
    4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6], 6: [3, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 6]
  };
  function text3(fn, str, x, y) {
    for (const ch of str) {
      const r = F3[ch];
      if (r) for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) if ((r[j] >> (2 - b)) & 1) fn(x + b, y + j);
      x += 4;
    }
    return x;
  }
  const tw3 = s => s.length * 4 - 1;

  // night sky stars keyed to their place
  function stars(g, y1, t, count, seed, col, skip) {
    const { n, d } = g;
    for (let k = 0; k < count; k++) {
      const x = (K.hash(k, 1, seed) * n) | 0, y = (K.hash(k, 2, seed) * y1) | 0, i = y * n + x;
      if (skip && skip(x, y)) continue;
      const tw = K.hash(k, ((t * 1.5) | 0) + k * 7, seed);
      if (tw < 0.12) continue;
      d[i] = K.hash(k, 3, seed) > 0.8 ? (tw > 0.5 ? col : mix(d[i], col, 0.6)) : mix(d[i], col, tw > 0.6 ? 0.45 : 0.25);
    }
  }
  // falling rain or sleet: slanted streaks, lit where they cross a light
  function rain(g, drops, t, speed, lean, dim, lit, len) {
    const { n, d } = g;
    for (const r of drops) {
      const y = ((r.y * (n + 6) + t * speed * r.sp) % (n + 6)) - 3;
      const x = (((r.x * n * 1.3 + y * lean) % n) + n) % n;
      for (let q = 0; q < len; q++) {
        const yy = Math.round(y + q), xx = Math.round(x + q * lean);
        if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
        const i = yy * n + xx;
        d[i] = mix(d[i], X.lum(d[i]) > 0.4 ? lit : dim, q ? 0.55 : 0.35);
      }
    }
  }
  // soft dynamic disc glow (small radius, fast, zero sqrt)
  function softGlow(d, n, cx, cy, r, col, a, add = true) {
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const r2 = r * r, r6 = r2 * 0.444, r3 = r2 * 0.111;
    if (add) {
      const lr = col & 255, lg = (col >> 8) & 255, lb = (col >> 16) & 255;
      for (let y = y0; y <= y1; y++) {
        const dy = y + 0.5 - cy, dy2 = dy * dy;
        if (dy2 >= r2) continue;
        const row = y * n;
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
          if (d2 < r2) {
            const s = (d2 < r3 ? 1 : d2 < r6 ? 0.667 : 0.333) * a, c = d[row + x];
            let rr = (c & 255) + lr * s; if (rr > 255) rr = 255;
            let gg = ((c >> 8) & 255) + lg * s; if (gg > 255) gg = 255;
            let bb = ((c >> 16) & 255) + lb * s; if (bb > 255) bb = 255;
            d[row + x] = (0xff000000 | ((bb & 255) << 16) | ((gg & 255) << 8) | (rr & 255)) >>> 0;
          }
        }
      }
    } else {
      for (let y = y0; y <= y1; y++) {
        const dy = y + 0.5 - cy, dy2 = dy * dy;
        if (dy2 >= r2) continue;
        const row = y * n;
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
          if (d2 < r2) d[row + x] = mix(d[row + x], col, (d2 < r3 ? 1 : d2 < r6 ? 0.667 : 0.333) * a);
        }
      }
    }
  }
  function flipBuf(d, n) {
    for (let y = 0; y < n; y++) {
      const r = y * n;
      for (let x = 0; x < (n >> 1); x++) { const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a; }
    }
  }

  // ================================================================== 1. Night Bus
  // livery ramps [deep, shadow, base, lit, rim] and a belt ramp; generic two-tone, no operator
  const LIVERY = {
    Teal: { b: ['#0a1c22', '#123a40', '#1c5a5e', '#2e7c7a', '#5aa8a0'], belt: ['#3c3428', '#7a6a50', '#c0ac80', '#e6d4a6'] },
    Blue: { b: ['#0a1230', '#16285a', '#22408a', '#3a5ea8', '#6a8ccc'], belt: ['#2e303e', '#6a6c7e', '#a8aab8', '#d6d8e2'] },
    Green: { b: ['#081c16', '#0e3826', '#1a5838', '#2c784a', '#5aa468'], belt: ['#3a3226', '#7a6a50', '#baa478', '#e2d2a0'] },
    Cream: { b: ['#1c1814', '#352e24', '#524836', '#6e6248', '#8e8062'], belt: ['#0a1c22', '#123a40', '#1c5a5e', '#2e7c7a'] },
    Burgundy: { b: ['#1c0914', '#3a1224', '#5c1e36', '#84304c', '#b45a74'], belt: ['#46361c', '#8a6c34', '#caa858', '#f0d88a'] },
  };
  add({
    name: 'Night Bus', countTraits: ["Livery","Weather","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to ring the bell, honk, or splash puddles; hold and drag to sweep a warm torch beam and steer the weather.',
    recipe: 'A lit night coach — single-deck, double-deck, articulated, or tram — pulls into a late stop in rain, fog, snow, or starlight, with warm windows, sleepy passengers, and a waiting commuter, couple, dog walker, or stray cat. Tap to ring the bell, flash the horn, wave at riders, or splash puddles; hold and drag to sweep a torch beam and blow the rain. In homage to the Top Deck collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Night Bus', ['Spirit Express', 'Damascus Liner', 'Nova Nightliner']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---------------- LEGENDARY 0: SPIRIT EXPRESS ----------------
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const auraK = T(g, 'Aura', wpick(LR, [['Spectral Cyan', 38], ['Astral Violet', 34], ['Lantern Gold', 28]]));
        const crossK = T(g, 'Crossing', wpick(LR, [['Cloud Viaduct', 36], ['Starlight River', 34], ['Moonlit Mist', 30]]));
        const guideK = T(g, 'Guide', wpick(LR, [['Lantern Keeper', 36], ['Spirit Fox', 34], ['Paper Shrine', 30]]));
        const seed = LR.int(1, 9999), flip = LR() < 0.45, route0 = LR.int(0, 9);
        const AURAS = {
          'Spectral Cyan': { sky: ['#050818', '#091128', '#0e1b3c', '#162854', '#1e386c'], body: ['#0c2234', '#163c58', '#26688a', '#48a4c2', '#9ae4f2'], glow: ['#1c5268', '#38a0ba', '#78e6f4', '#d8fffc'], wisp: '#78f0ff', rim: '#c4fffc' },
          'Astral Violet': { sky: ['#09061a', '#130b2c', '#1f1244', '#2e1a5e', '#402678'], body: ['#1e1038', '#381e62', '#5c3698', '#8c5ed2', '#c8a6ff'], glow: ['#4a247a', '#8c4cd4', '#c88cff', '#f4e0ff'], wisp: '#d49eff', rim: '#f2dcff' },
          'Lantern Gold': { sky: ['#0a0818', '#141028', '#20183c', '#2e2252', '#3e2c64'], body: ['#261812', '#4a2e1a', '#7a4c24', '#ba7c34', '#f2be62'], glow: ['#6e3814', '#c87224', '#ffba48', '#fff2be'], wisp: '#ffd278', rim: '#ffefc0' },
        }[auraK];
        const SKY = pal(AURAS.sky), BD = pal(AURAS.body), GL = pal(AURAS.glow);
        const WISP = hx(AURAS.wisp), RIM = hx(AURAS.rim), INK = hx('#0c0a1e'), SIL = hx('#1a1434'), STAR = hx('#e0eaff');
        const ARCH = pal(['#10122c', '#1c2046', '#2c3264', '#444e8a']), CLOUD = pal(['#161c3a', '#242e58', '#38487c']);
        const SIDE = 34, FW = 11, BW = SIDE + FW, TOP = 11, G0 = 15, G1 = 24, BOT = 31;
        const BX0 = LR.int(31, 38) - BW;

        const bg = new Uint32Array(n * n), B = { n, d: bg };
        K.bands(B, 0, 38, SKY);
        // Moon high in corner
        const moonX = LR.int(5, 14), moonY = LR.int(5, 9);
        K.glow(B, moonX, moonY, 9, GL[1], 3, 0.25);
        K.ell(B, moonX, moonY, 3.2, 3.2, (x, y) => (hyp(x + 0.5 - moonX - 1.3, y + 0.5 - moonY + 0.5) < 2.8 ? 0 : GL[3]));
        if (crossK === 'Cloud Viaduct') {
          // Stone spirit viaduct arches floating above nocturnal clouds
          for (let y = 35; y < 38; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 35 ? ARCH[3] : ARCH[1];
          for (let y = 38; y < n; y++) for (let x = 0; x < n; x++) {
            const p = (x + 4) % 14 - 7, dy = y - 38;
            bg[y * n + x] = (p * p * 0.18 + dy * 0.5 < 5.5 && dy < 9) ? SKY[1] : ARCH[y > 44 ? 0 : 1];
          }
          for (let k = 0; k < 6; k++) K.ell(B, k * 10 + 3, 47 + (k & 1), 8, 3.5, (x, y, nx, ny) => ny < -0.2 ? CLOUD[2] : CLOUD[1]);
        } else if (crossK === 'Starlight River') {
          // Mirror river below row 35 with distant torii/spire reflections
          for (let y = 35; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 35 ? GL[1] : SKY[Math.max(0, 3 - ((y - 35) >> 2))];
          for (let k = 0; k < 5; k++) {
            const rx = 4 + k * 10 + LR.int(-1, 1);
            rect(B, rx, 26, 2, 9, ARCH[1]); rect(B, rx - 1, 25, 4, 1, ARCH[2]);
          }
        } else {
          // Swirling nebula mist & floating stepping stones over luminous astral haze
          for (let y = 36; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = SKY[Math.min(4, 1 + ((y - 36) >> 2))];
          for (let k = 0; k < 7; k++) K.ell(B, k * 8 + LR.int(-2, 2), 34 + (k % 3) * 4, 9, 4, (x, y, nx, ny) => ny < -0.3 ? CLOUD[2] : CLOUD[1]);
          for (let x = 0; x < n; x++) { bg[36 * n + x] = mix(ARCH[2], GL[1], 0.35); bg[37 * n + x] = ARCH[1]; }
        }
        // Floating spirit stop lantern post on the right
        const POLE = Math.min(n - 4, BX0 + BW + 7);
        for (let y = 14; y < 44; y++) bg[y * n + POLE] = ARCH[2];
        rect(B, POLE - 3, 13, 6, 1, ARCH[3]); rect(B, POLE - 2, 14, 3, 4, GL[2]); rect(B, POLE - 1, 15, 1, 2, GL[3]);
        K.glow(B, POLE - 1, 16, 7, GL[2], 3, 0.28);

        const wisps = Array.from({ length: 18 }, (_, k) => ({ x: LR(), y: LR.range(0.15, 0.85), sp: LR.range(0.5, 1.3), ph: k * 1.7 }));
        let off = 2.5, chimeT = -9, burstX = 25, burstY = 25, tapN = 0;
        const PER = 14;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapN++; chimeT = t;
            burstX = (flip ? 1 - tp.x : tp.x) * n; burstY = tp.y * n;
            const p = (t + off) % PER;
            if (p > 3 && p < 9) off += 9.2 - p;
          }
          d.set(bg);
          stars(g, 33, t, 32, seed, STAR);
          const tc = t + off, p = tc % PER;
          const slide = p < 2.5 ? -56 * (1 - p / 2.5) ** 2 : p < 9.5 ? 0 : 56 * ((p - 9.5) / 4.5) ** 2;
          const bx = BX0 + Math.round(slide), bob = Math.round(Math.sin(t * 2.4) * 1.2);
          const topY = TOP + bob, botY = BOT + bob;
          const busOn = bx < n && bx + BW > 0;
          // Trailing ectoplasmic spirit tail behind the bus
          if (busOn) {
            for (let k = 0; k < 14; k++) {
              const wx = bx - 1 - k + Math.round(Math.sin(t * 4 + k) * 1);
              const wy = topY + 6 + Math.round(Math.sin(t * 3 + k * 0.6) * 3.5) + (k % 3) * 3;
              if (wx >= 0 && wx < n && wy >= 0 && wy < n) {
                const a = Math.max(0.15, 0.8 - k * 0.055);
                d[wy * n + wx] = addL(d[wy * n + wx], WISP, a);
              }
            }
            // Hover glow beneath the spectral coach
            for (let x = Math.max(0, bx + 2); x < Math.min(n, bx + BW - 2); x++) {
              const e = Math.sin(x * 0.5 + t * 4) * 0.5 + 0.5;
              d[(botY + 3) * n + x] = addL(d[(botY + 3) * n + x], GL[2], 0.25 + e * 0.2);
              if (botY + 4 < n) d[(botY + 4) * n + x] = addL(d[(botY + 4) * n + x], GL[1], 0.15);
            }
            // Spectral bus hull (semi-translucent luminous bodywork + arched spirit windows)
            for (let y = topY; y <= botY; y++) for (let q = 0; q < BW; q++) {
              const x = bx + q; if (x < 0 || x >= n) continue;
              const yr = y - topY, front = q >= SIDE, fq = q - SIDE;
              if (yr === 0 && (q < 2 || q > BW - 3)) continue;
              let c = 0;
              if (!front) {
                const pill = q % 7 === 0;
                if (yr === 0) c = RIM;
                else if (yr === 1) c = BD[4];
                else if (y >= topY + 4 && y <= topY + 13 && !pill && q < SIDE - 2) {
                  c = y === topY + 4 ? GL[3] : y <= topY + 7 ? GL[2] : GL[1];
                  // Floating lantern spirit silhouettes in alternating windows
                  const pane = (q / 7) | 0, wq = q % 7;
                  if ((pane + route0) % 2 === 0 && wq >= 2 && wq <= 4 && y >= topY + 7 + ((Math.sin(t * 2 + pane) > 0) ? 0 : 1) && y <= topY + 12) {
                    c = (y === topY + 8 && wq === 3) ? GL[3] : SIL;
                  }
                } else if (yr === 15 || yr === 16) c = GL[2];
                else c = yr > 18 ? BD[0] : BD[2];
              } else {
                const inner = fq >= 1 && fq <= FW - 2;
                if (yr === 0) c = BD[4];
                else if (yr >= 2 && yr <= 6 && inner) c = INK;
                else if (yr >= 8 && yr <= 15 && inner) c = GL[1];
                else c = BD[1];
              }
              if (c) d[y * n + x] = mix(d[y * n + x], c, yr > 17 ? 0.72 : 0.92);
            }
            // Hovering luminous spirit wheels (rings of light)
            for (const wc of [10, 22]) {
              const cx = bx + wc, cy = botY + 2;
              for (let a = 0; a < 8; a++) {
                const ang = a * TAU / 8 + t * 3;
                put(g, Math.round(cx + Math.cos(ang) * 3.1), Math.round(cy + Math.sin(ang) * 2.4), a & 1 ? GL[3] : WISP);
              }
              put(g, cx, cy, GL[3]);
            }
            // Spirit headlamps + beam
            for (const q of [SIDE + 1, SIDE + FW - 3]) rect(g, bx + q, botY - 2, 2, 2, GL[3]);
            const fx = bx + BW;
            for (let y = botY - 6; y <= Math.min(n - 1, botY + 5); y++) for (let x = Math.max(0, fx); x < n; x++) {
              const dx = x - fx, dy = Math.abs(y - (botY - 1));
              if (dy < 1.5 + dx * 0.35) d[y * n + x] = addL(d[y * n + x], GL[2], Math.max(0.03, 0.22 - dx * 0.015));
            }
          }
          // Starlight river reflection
          if (crossK === 'Starlight River') {
            for (let y = 36; y < n; y++) {
              const src = clamp(35 - (y - 35) * 1.4 | 0, 4, 34), wob = Math.round(Math.sin(y * 1.4 + t * 2.6) * 0.8);
              const srow = src * n, drow = y * n, mf = 0.45 * (1 - (y - 36) / 16);
              for (let x = 0; x < n; x++) {
                let sx = x + wob; if (sx < 0) sx = 0; else if (sx >= n) sx = n - 1;
                const sc = d[srow + sx];
                if (0.299 * (sc & 255) + 0.587 * ((sc >> 8) & 255) + 0.114 * ((sc >> 16) & 255) > 63.75) d[drow + x] = mix(d[drow + x], sc, mf);
              }
            }
          }
          // Guide at the stop: Lantern Keeper / Spirit Fox / Paper Shrine
          const gx = Math.min(n - 6, BX0 + BW + 2), gy = 43;
          if (guideK === 'Spirit Fox') {
            // Luminous seated fox silhouette with swaying twin tails
            rect(g, gx, gy - 5, 4, 5, BD[4]); rect(g, gx + 1, gy - 8, 3, 3, GL[3]);
            put(g, gx + 1, gy - 9, GL[2]); put(g, gx + 3, gy - 9, GL[2]); put(g, gx + 1, gy - 7, INK);
            const wag = Math.round(Math.sin(t * 3.5) * 1.2);
            rect(g, gx + 4, gy - 4 + wag, 3, 2, GL[2]); put(g, gx + 6, gy - 5 + wag, GL[3]);
          } else if (guideK === 'Paper Shrine') {
            // Floating paper talismans dancing around a stone lantern
            rect(g, gx + 1, gy - 6, 3, 6, ARCH[2]); rect(g, gx, gy - 7, 5, 1, ARCH[3]); rect(g, gx + 2, gy - 5, 1, 2, GL[3]);
            for (let k = 0; k < 4; k++) {
              const px = gx + 2 + Math.round(Math.cos(t * 2 + k * 1.6) * 4), py = gy - 10 + Math.round(Math.sin(t * 2.5 + k * 2) * 3);
              put(g, px, py, GL[3]); put(g, px, py + 1, GL[2]);
            }
          } else {
            // Cloaked Lantern Keeper holding a glowing hanging spirit lantern
            rect(g, gx + 1, gy - 10, 3, 10, SIL); rect(g, gx, gy - 5, 5, 5, ARCH[1]); rect(g, gx + 1, gy - 13, 3, 3, GL[2]);
            const lx = gx - 1, ly = gy - 9 + Math.round(Math.sin(t * 2.5) * 0.6);
            rect(g, lx, ly, 2, 3, GL[3]); softGlow(d, n, lx + 1, ly + 1.5, 4.5, GL[2], 0.35);
          }
          // Drifting ambient spirit wisps (drawn toward cursor when held!)
          const hold = g.input.down && g.input.inside;
          const hx0 = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, hy0 = hold ? g.input.y * n : -99;
          for (let k = 0; k < wisps.length; k++) {
            const w = wisps[k];
            let wx = ((w.x * n + t * 5 * w.sp) % n), wy = w.y * n + Math.sin(t * 2 + w.ph) * 2.5;
            if (hold) { wx += (hx0 - wx) * 0.35; wy += (hy0 - wy) * 0.35; }
            const ix = Math.round(wx), iy = Math.round(wy);
            if (ix >= 0 && ix < n && iy >= 0 && iy < n) {
              d[iy * n + ix] = addL(d[iy * n + ix], WISP, 0.8);
              if (ix > 0) d[iy * n + ix - 1] = addL(d[iy * n + ix - 1], GL[1], 0.4);
            }
          }
          if (hold) softGlow(d, n, hx0, hy0, 7, WISP, 0.42);
          // Tap chime burst (lingers 2.4s)
          const ca = t - chimeT;
          if (ca >= 0 && ca < 2.4) {
            const rad = 2 + ca * 7, fade = (1 - ca / 2.4) * 0.8;
            for (let k = 0; k < 12; k++) {
              const ang = k * TAU / 12 + ca * 1.4 + tapN * 0.7;
              const rx = Math.round(burstX + Math.cos(ang) * rad), ry = Math.round(burstY + Math.sin(ang) * rad);
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], GL[3], fade);
            }
            softGlow(d, n, burstX, burstY, 6 * (1 - ca / 2.6), WISP, fade * 0.5);
          }
          if (flip) flipBuf(d, n);
          // Spirit route glyph on front sign
          if (busOn) {
            const rs = 'S' + route0, rx0 = bx + SIDE + 2, sx = flip ? n - 1 - (rx0 + tw3(rs) - 1) : rx0;
            text3((x, y) => put(g, x, y, GL[3]), rs, sx, topY + 2);
          }
        };
      }

      // ---------------- LEGENDARY 1: DAMASCUS LINER ----------------
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const tempK = T(g, 'Temper', wpick(LR, [['Quench Blue', 38], ['Forge Ember', 34], ['Chrome Violet', 28]]));
        const patK = T(g, 'Pattern', wpick(LR, [['Wave Fold', 36], ['Feather Blade', 34], ['Raindrop Forged', 30]]));
        const armK = T(g, 'Armor', wpick(LR, [['Bullet Nose', 36], ['Heavy Rig', 34], ['Monorail Blade', 30]]));
        const seed = LR.int(1, 9999), flip = LR() < 0.45, route0 = LR.int(12, 88);
        const TEMP = {
          'Quench Blue': {
            sky: ['#070b16', '#0d1426', '#162038', '#22304e'],
            steel: ['#090d18', '#141d30', '#24334c', '#425878', '#7894b8', '#b8d2ec', '#eef7ff'],
            acc: ['#103254', '#1e78b8', '#56d4ff', '#d8faff'],
          },
          'Forge Ember': {
            sky: ['#090912', '#131320', '#1e1f30', '#2d2f46'],
            steel: ['#0c0c14', '#1a1b26', '#2d3040', '#4f546a', '#868da4', '#c8cedc', '#f5f7fc'],
            acc: ['#5a180a', '#b83c12', '#ff8c28', '#ffe496'],
          },
          'Chrome Violet': {
            sky: ['#080716', '#110f28', '#1d1940', '#2c265a'],
            steel: ['#0c0a1a', '#181530', '#2a264c', '#4c4678', '#827cb4', '#c4c0ea', '#f4f2ff'],
            acc: ['#3c1464', '#8632cc', '#d47cff', '#f6e4ff'],
          },
        }[tempK];
        const SKY = pal(TEMP.sky), STL = pal(TEMP.steel), ACC = pal(TEMP.acc);
        const damVal = (x, y) => {
          if (patK === 'Wave Fold') return Math.sin(y * 0.68 + Math.sin(x * 0.25 + y * 0.14) * 2.6 + Math.cos(x * 0.12 - y * 0.32) * 1.3);
          if (patK === 'Feather Blade') return Math.sin(Math.abs(y - 23) * 0.74 - x * 0.36 + Math.sin(y * 0.45) * 1.8);
          return Math.sin(hyp(((x + 4) % 12) - 6, ((y + 3) % 10) - 5) * 1.38 + Math.sin(x * 0.28 + y * 0.22) * 1.2);
        };
        const SIDE = 34, FW = 12, BW = SIDE + FW, TOP = armK === 'Heavy Rig' ? 10 : 12, G0 = 16, G1 = 24, BOT = armK === 'Monorail Blade' ? 33 : 36;
        const BX0 = LR.int(33, 39) - BW;

        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Forged dark-slate sky with subtle folded Damascus contour ripples
        for (let y = 0; y < 35; y++) for (let x = 0; x < n; x++) {
          const dv = damVal(x + (seed & 15), y);
          const base = SKY[clamp((y / 9) | 0, 0, 3)];
          bg[y * n + x] = dv > 0.76 ? mix(base, STL[4], 0.32) : dv < -0.7 ? STL[0] : base;
        }
        // Distant forged-steel monolith towers & viaduct piers (darker than bus so coach is razor-bright focal point)
        for (let b = 0; b < 4; b++) {
          const x0 = b * 13 + (seed % 3) - 1, w = 9 + (b & 1) * 2, top = 7 + ((b * 5 + seed) % 8);
          for (let y = top; y < 35; y++) for (let x = Math.max(0, x0); x < Math.min(n, x0 + w); x++) {
            const dv = damVal(x, y);
            let c = y === top ? STL[3] : x === x0 ? STL[2] : x === x0 + w - 1 ? STL[0] : (dv > 0.45 ? STL[2] : STL[1]);
            if (y > top + 2 && y < 30 && ((y - top) % 4 === 0) && x > x0 + 1 && x < x0 + w - 2 && ((x + b) % 3 === 0)) c = ACC[0];
            bg[y * n + x] = c;
          }
        }
        // Wet forged gunmetal street, razor-silver kerb, and Damascus steel pavement
        for (let y = 35; y < n; y++) for (let x = 0; x < n; x++) {
          const dv = damVal(x * 1.2, y * 1.4);
          if (y === 35) bg[y * n + x] = STL[3];
          else if (y < 41) bg[y * n + x] = dv > 0.55 ? STL[2] : STL[0];
          else if (y === 41) bg[y * n + x] = STL[0];
          else if (y === 42) bg[y * n + x] = STL[5];
          else bg[y * n + x] = dv > 0.45 ? STL[2] : dv < -0.5 ? STL[0] : STL[1];
        }
        if (armK === 'Monorail Blade') {
          for (let x = 0; x < n; x++) { bg[37 * n + x] = STL[5]; bg[38 * n + x] = STL[3]; bg[39 * n + x] = ACC[1]; }
        }
        // Chrome stop totem on right with glowing temper beacon
        const POLE = Math.min(n - 3, BX0 + BW + 6);
        for (let y = 13; y < 44; y++) { bg[y * n + POLE] = STL[5]; if (POLE + 1 < n) bg[y * n + POLE + 1] = STL[1]; }
        rect(B, POLE - 3, 12, 6, 4, STL[2]);
        for (let x = POLE - 3; x < POLE + 3; x++) bg[12 * n + x] = STL[6];
        rect(B, POLE - 2, 13, 4, 2, ACC[2]);
        K.glow(B, POLE, 14, 7, ACC[2], 3, 0.25);

        // Precompute bus Damascus ripple table for fast razor-crisp metallic rendering
        const BH = BOT - TOP + 1, hullDam = new Float32Array(BW * BH);
        for (let yr = 0; yr < BH; yr++) for (let q = 0; q < BW; q++) hullDam[yr * BW + q] = damVal(q * 1.15, yr * 1.25);
        const sparks = Array.from({ length: 24 }, () => ({ x: LR(), y: LR(), sp: LR.range(0.8, 1.35) }));
        let off = 2.6, flashT = -9, flashX = 25, flashY = 25, tapN = 0;
        const PER = 15;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapN++; flashT = t;
            flashX = (flip ? 1 - tp.x : tp.x) * n; flashY = tp.y * n;
            const p = (t + off) % PER;
            if (p > 3.5 && p < 9.5) off += 9.8 - p;
          }
          d.set(bg);
          const hold = g.input.down && g.input.inside;
          const hx0 = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, hy0 = hold ? g.input.y * n : -99;
          const tc = t + off, p = tc % PER;
          const slide = p < 2.6 ? -58 * (1 - p / 2.6) ** 2 : p < 10.2 ? 0 : 58 * ((p - 10.2) / 4.8) ** 2;
          const bx = BX0 + Math.round(slide);
          const busOn = bx < n && bx + BW > 0;
          const surge = t - flashT >= 0 && t - flashT < 1.6;
          const sheenPos = ((t * 14 + (surge ? (t - flashT) * 28 : 0)) % 64) - 10;

          if (busOn) {
            // Deep steel under-shadow
            for (let y = BOT + 1; y <= Math.min(40, BOT + 4); y++)
              for (let x = Math.max(0, bx + 1); x < Math.min(n, bx + BW - 1); x++) d[y * n + x] = STL[0];
            // Armored Damascus steel coach hull with moving razor-silver specular sheen!
            const surgeQ = (t - flashT) * 32;
            for (let y = TOP; y <= BOT; y++) {
              const yr = y - TOP, row = y * n, hRow = yr * BW, dyH = y - hy0, dyH2 = dyH * dyH;
              const qStart = bx < 0 ? -bx : 0, qEnd = bx + BW > n ? n - bx : BW;
              for (let q = qStart; q < qEnd; q++) {
                const x = bx + q;
                const front = q >= SIDE, fq = q - SIDE;
                if (armK === 'Bullet Nose' && front && yr < 5 && fq > FW - 5 + yr) continue;
                if (armK === 'Monorail Blade' && front && (yr < 3 || yr > BH - 4) && fq > FW - 4) continue;
                if (yr === 0 && (q < 2 || q > BW - 3)) continue;
                const dv = hullDam[hRow + q];
                const sheen = Math.abs(q + yr * 0.7 - sheenPos);
                const nearHold = hold && ((x - hx0) * (x - hx0) + dyH2 < 81);
                const hiBoost = sheen < 2.2 || nearHold || (surge && Math.abs(q - surgeQ) < 4);
                let c;
                if (yr === 0) c = STL[6]; // razor cold-silver top roof bevel!
                else if (yr === 1) c = hiBoost ? STL[6] : STL[4];
                else if (!front) {
                  const pillar = q % 7 === 0 || (armK === 'Heavy Rig' && q % 7 === 1);
                  if (y >= G0 && y <= G1 && !pillar && q < SIDE - 1) {
                    c = y === G0 ? ACC[3] : y <= G0 + 2 ? ACC[2] : ACC[1];
                    // Armored rider silhouette in glowing temper slit windows
                    const pane = (q / 7) | 0, wq = q % 7;
                    if ((pane + route0) % 2 === 0 && wq >= 2 && wq <= 4 && y >= G0 + 3) c = STL[0];
                  } else if (y === G1 + 1) {
                    c = STL[5]; // crisp silver beltline crease
                  } else if (y === BOT) {
                    c = STL[0];
                  } else {
                    const lvl = clamp(Math.floor((dv + 1) * 2.4) + (hiBoost ? 2 : 0), 1, 6);
                    c = STL[lvl];
                    if (armK === 'Heavy Rig' && yr === BH - 3 && (q % 4 === 0)) c = STL[6]; // rivets
                  }
                } else {
                  const inner = fq >= 1 && fq <= FW - 2;
                  if (yr >= 2 && yr <= 6 && inner) c = STL[0]; // route matrix box
                  else if (yr >= 8 && yr <= 14 && inner) c = y === TOP + 8 ? ACC[3] : ACC[1]; // armored visor screen
                  else if (armK === 'Heavy Rig' && yr >= BH - 5 && yr <= BH - 2 && inner && (fq & 1)) c = STL[5]; // chrome grill
                  else c = fq === 0 ? STL[5] : hiBoost ? STL[5] : STL[clamp(Math.floor((dv + 1) * 2.2), 1, 4)];
                }
                d[row + x] = c;
              }
            }
            if (armK === 'Heavy Rig') {
              // Twin roof lightbar beacons
              for (const rq of [6, 18, 30]) { put(g, bx + rq, TOP - 1, ACC[3]); put(g, bx + rq + 1, TOP - 1, STL[6]); }
            }
            // Machined turbine steel wheels (or maglev arc-bogies for Monorail Blade)
            if (armK === 'Monorail Blade') {
              for (let x = Math.max(0, bx + 4); x < Math.min(n, bx + BW - 4); x++) {
                const arc = ((x + ((t * 16) | 0)) % 5) === 0;
                d[(BOT + 2) * n + x] = addL(d[(BOT + 2) * n + x], arc ? ACC[3] : ACC[2], arc ? 0.85 : 0.35);
                if (arc) put(g, x, BOT + 3, STL[6]);
              }
            } else {
              const roll = t * 4 + (bx - BX0) * 0.5;
              for (const wc of [10, 23]) {
                const cx = bx + wc, cy = BOT;
                for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) {
                  if (x < 0 || x >= n || y < 0 || y >= n) continue;
                  const rr = hyp(x + 0.5 - cx, y + 0.5 - cy); if (rr > 4.2) continue;
                  d[y * n + x] = rr < 1.3 ? ACC[3] : rr < 2.6 ? STL[5] : rr < 3.4 ? STL[2] : STL[0];
                }
                for (let a = 0; a < 4; a++) {
                  const ang = a * Math.PI / 2 + roll;
                  put(g, Math.round(cx + Math.cos(ang) * 2.1), Math.round(cy + Math.sin(ang) * 2.1), STL[6]);
                }
              }
            }
            // Razor laser-slit headlamps & intense beam cone
            for (const q of [SIDE + 1, SIDE + FW - 3]) rect(g, bx + q, BOT - 3, 2, 2, surge ? WHITE : ACC[3]);
            const fx = bx + BW, bStr = surge ? 1.8 : 1;
            for (let y = BOT - 6; y <= 41; y++) for (let x = Math.max(0, fx); x < n; x++) {
              const dx = x - fx, dy = Math.abs(y - (BOT - 2));
              if (dy < 1.2 + dx * 0.32) d[y * n + x] = addL(d[y * n + x], ACC[2], Math.max(0.04, (0.28 - dx * 0.018) * bStr));
            }
            // Liquid-mercury / specular Damascus reflections on wet steel street below
            for (let x = Math.max(0, bx + 2); x < Math.min(n, bx + SIDE); x++) {
              if (K.hash(x, 7, seed) < 0.32) continue;
              const len = 2 + ((K.hash(x, 8, seed) * 4) | 0);
              const wob = Math.round(Math.sin(t * 2.5 + x * 0.8) * 0.6);
              const rx = clamp(x + wob, 0, n - 1);
              for (let k = 0; k < len; k++) {
                const yy = 43 + k; if (yy < n) d[yy * n + rx] = mix(d[yy * n + rx], k === 0 ? STL[6] : ACC[2], 0.52 * (1 - k / (len + 1)));
              }
            }
          }
          // Armored commuter waiting at metallic totem with chrome shoulder rim & glowing visor
          const wx = Math.min(n - 5, BX0 + BW + 2), wy = 46;
          rect(g, wx, wy - 9, 4, 9, STL[1]); rect(g, wx, wy - 9, 1, 8, STL[5]); // chrome rim-light
          rect(g, wx + 1, wy - 12, 3, 3, STL[2]); put(g, wx + 1, wy - 11, ACC[3]); // visor glint
          put(g, wx + 1, wy - 12, STL[6]);

          // Falling razor-silver steel rain/sparks tilted by hold/drag
          const lean = hold ? -0.45 + ((hx0 / n) - 0.5) * 0.9 : -0.28;
          for (const sp of sparks) {
            const sy = ((sp.y * (n + 6) + t * 24 * sp.sp) % (n + 6)) - 3;
            const sx = (((sp.x * n * 1.3 + sy * lean) % n) + n) % n;
            for (let q = 0; q < 2; q++) {
              const yy = Math.round(sy + q), xx = Math.round(sx + q * lean);
              if (yy >= 0 && yy < n && xx >= 0 && xx < n)
                d[yy * n + xx] = mix(d[yy * n + xx], q === 0 ? STL[6] : ACC[2], 0.65);
            }
          }
          // Hold specular spotlight across Damascus steel + tap forge-spark shockwave
          if (hold) softGlow(d, n, hx0, hy0, 8.5, STL[6], 0.34, true);
          const fa = t - flashT;
          if (fa >= 0 && fa < 2.0) {
            const rad = 2 + fa * 7, fade = (1 - fa / 2.0) * 0.85;
            for (let k = 0; k < 14; k++) {
              const ang = k * TAU / 14 + fa * 2 + tapN;
              const rx = Math.round(flashX + Math.cos(ang) * rad), ry = Math.round(flashY + Math.sin(ang) * rad);
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], k & 1 ? STL[6] : ACC[3], fade);
            }
            softGlow(d, n, flashX, flashY, 6 * (1 - fa / 2.2), ACC[2], fade * 0.45, true);
          }
          if (flip) flipBuf(d, n);
          if (busOn) {
            const rs = 'D' + (route0 % 9 + 1), rx0 = bx + SIDE + 2, sx = flip ? n - 1 - (rx0 + tw3(rs) - 1) : rx0;
            text3((x, y) => put(g, x, y, ACC[3]), rs, sx, TOP + 2);
          }
        };
      }

      // ---------------- LEGENDARY 2: NOVA NIGHTLINER ----------------
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const nebK = T(g, 'Nebula', wpick(LR, [['Magenta Gold', 38], ['Teal Supernova', 34], ['Solar Veil', 28]]));
        const coreK = T(g, 'Core', wpick(LR, [['Pulsar Ring', 36], ['Twin Filaments', 34], ['Collapse Star', 30]]));
        const hullK = T(g, 'Hull', wpick(LR, [['Observatory', 36], ['Solar Sail', 34], ['Void Cruiser', 30]]));
        const seed = LR.int(1, 9999), flip = LR() < 0.45, route0 = LR.int(1, 9);
        const NEB = {
          'Magenta Gold': {
            void: ['#050516', '#0c0822', '#180d34'],
            filA: ['#5c1448', '#b42474', '#ff54a8', '#ffba68', '#fff4cc'],
            filB: ['#0c344a', '#16748c', '#38d2e2', '#b4f8ff'],
            hull: ['#12102a', '#24224c', '#484880', '#96a8dc', '#eaf2ff'],
          },
          'Teal Supernova': {
            void: ['#040918', '#09122a', '#101e3e'],
            filA: ['#0c4252', '#18889c', '#42e4e8', '#ffe082', '#fff9d8'],
            filB: ['#4a1242', '#9e2470', '#f45ca8', '#ffc6e8'],
            hull: ['#0e182e', '#1c3252', '#3a6088', '#84b8dc', '#e8f8ff'],
          },
          'Solar Veil': {
            void: ['#0a0618', '#160b28', '#24123c'],
            filA: ['#6c2418', '#c85820', '#ffb038', '#ffe478', '#fff8d4'],
            filB: ['#143858', '#2274a4', '#4cd8f0', '#ff64b8'],
            hull: ['#1a142c', '#34284e', '#624e82', '#b8a0d4', '#f8ecff'],
          },
        }[nebK];
        const VD = pal(NEB.void), FA = pal(NEB.filA), FB = pal(NEB.filB), HL = pal(NEB.hull);
        const STAR = hx('#eef4ff');
        const SIDE = 32, FW = 11, BW = SIDE + FW, TOP = 13, G0 = 17, G1 = 24, BOT = 32;
        const BX0 = LR.int(32, 38) - BW;

        // Precompute expanding supernova filament cloud + shimmering ridge indices
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        const hotIdx = [], coreX = coreK === 'Collapse Star' ? LR.int(10, 18) : 24, coreY = coreK === 'Collapse Star' ? 9 : 16;
        const ph0 = (seed % 31) * 0.2;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const u = (x - coreX) / 22, v = (y - coreY) / 22, rr = hyp(u, v);
          const wx = u + 0.42 * Math.sin(v * 3.8 + ph0) + 0.22 * Math.cos(u * 5.0 - v * 2.2);
          const wy = v + 0.42 * Math.cos(u * 3.4 - ph0) + 0.22 * Math.sin(v * 4.6 + u * 2.4);
          let rA = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(wx * 4.2 + wy * 2.6))), 2.6);
          let rB = Math.pow(Math.max(0, 1 - Math.abs(Math.cos(wx * 3.0 - wy * 4.8))), 2.8);
          // Modulate by Core formation so hashes look drastically different!
          if (coreK === 'Pulsar Ring') {
            const ring = Math.exp(-Math.pow((rr - 0.62) * 5.5, 2));
            const jet = Math.exp(-Math.pow((u * 0.65 - v * 0.75) * 9, 2)) * Math.max(0, 1 - rr * 0.6);
            rA = Math.min(1, rA * 0.75 + ring * 0.85);
            rB = Math.min(1, rB * 0.75 + jet * 0.95);
          } else if (coreK === 'Twin Filaments') {
            const band1 = Math.exp(-Math.pow((u * 0.55 + v * 0.85 - 0.15 * Math.sin(wx * 3)) * 3.2, 2));
            const band2 = Math.exp(-Math.pow((u * 0.55 + v * 0.85 + 0.45) * 3.6, 2));
            rA = Math.min(1, rA * 0.6 + band1 * 0.85);
            rB = Math.min(1, rB * 0.6 + band2 * 0.85);
          } else {
            const burst = Math.exp(-rr * 2.4);
            const spike = Math.max(Math.exp(-Math.abs(u) * 18), Math.exp(-Math.abs(v) * 18)) * Math.exp(-rr * 1.4);
            rA = Math.min(1, rA * 0.65 + burst * 0.95 + spike * 0.9);
            rB = Math.min(1, rB * 0.8 + Math.exp(-Math.pow((rr - 0.85) * 4, 2)) * 0.65);
          }
          const fall = Math.max(0.18, 1 - rr * 0.52);
          const a = rA * fall, b = rB * fall;
          let c = VD[rr < 0.7 ? 2 : rr < 1.2 ? 1 : 0];
          const db = bayer(x, y) * 0.14;
          if (a > b && a > 0.22 + db) {
            c = FA[clamp(Math.floor((a - 0.18) * 6.2), 0, 4)];
            if (a > 0.78 && ((x + y) & 1)) hotIdx.push(y * n + x);
          } else if (b > 0.22 + db) {
            c = FB[clamp(Math.floor((b - 0.18) * 5.2), 0, 3)];
            if (b > 0.76 && ((x + y) & 1)) hotIdx.push(y * n + x);
          }
          bg[y * n + x] = c;
        }
        // Luminous cosmic plasma transit causeway ribbon arching across y=36..38
        for (let x = 0; x < n; x++) {
          const arcY = 36 + Math.round(Math.sin(x / n * Math.PI) * 1.4);
          bg[arcY * n + x] = mix(bg[arcY * n + x], FB[3], 0.72);
          bg[(arcY + 1) * n + x] = mix(bg[(arcY + 1) * n + x], FA[2], 0.58);
          bg[(arcY + 2) * n + x] = mix(bg[(arcY + 2) * n + x], FB[1], 0.45);
        }
        // Glowing orbital waypoint beacon on the right
        const POLE = Math.min(n - 3, BX0 + BW + 6);
        for (let y = 14; y < 40; y++) bg[y * n + POLE] = HL[2];
        rect(B, POLE - 2, 12, 5, 3, FA[3]);
        put(B, POLE, 13, FA[4]);
        K.glow(B, POLE, 13, 6, FA[2], 3, 0.35);

        const motes = Array.from({ length: 20 }, (_, k) => ({ x: LR(), y: LR.range(0.08, 0.92), sp: LR.range(0.6, 1.5), ph: k * 1.9, col: k & 1 ? FA[3] : FB[3] }));
        let off = 2.4, novaT = -9, novaX = 25, novaY = 20, tapN = 0;
        const PER = 14;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapN++; novaT = t;
            novaX = (flip ? 1 - tp.x : tp.x) * n; novaY = tp.y * n;
            const p = (t + off) % PER;
            if (p > 3 && p < 9) off += 9.2 - p;
          }
          d.set(bg);
          // Shimmering hot supernova filament crests
          for (let k = 0; k < hotIdx.length; k++) {
            const idx = hotIdx[k];
            if (Math.sin(t * 3.5 + k * 0.7) > 0.35) d[idx] = addL(d[idx], k & 1 ? FA[3] : FB[3], 0.45);
          }
          stars(g, 48, t, 36, seed, STAR);
          // Pulsing supernova core heart
          if (coreK === 'Collapse Star' || coreK === 'Pulsar Ring') {
            const cp = 0.35 + Math.sin(t * 3.2) * 0.14;
            softGlow(d, n, coreX, coreY, coreK === 'Collapse Star' ? 6.5 : 4.5, FA[4], cp, true);
          }

          const tc = t + off, p = tc % PER;
          const slide = p < 2.4 ? -56 * (1 - p / 2.4) ** 2 : p < 9.5 ? 0 : 56 * ((p - 9.5) / 4.5) ** 2;
          const bx = BX0 + Math.round(slide), bob = Math.round(Math.sin(t * 2.2) * 1.0);
          const topY = TOP + bob, botY = BOT + bob;
          const busOn = bx < n && bx + BW > 0;

          if (busOn) {
            // Luminous magenta-gold & teal supernova plasma exhaust trail behind the cosmic coach
            for (let k = 0; k < 15; k++) {
              const tx = bx - 1 - k;
              const ty1 = topY + 8 + Math.round(Math.sin(t * 5 + k * 0.55) * 2.2);
              const ty2 = botY - 4 + Math.round(Math.cos(t * 4.5 + k * 0.5) * 1.8);
              const a = Math.max(0.15, 0.88 - k * 0.055);
              if (tx >= 0 && tx < n) {
                if (ty1 >= 0 && ty1 < n) d[ty1 * n + tx] = addL(d[ty1 * n + tx], k & 1 ? FA[3] : FA[2], a);
                if (ty2 >= 0 && ty2 < n) d[ty2 * n + tx] = addL(d[ty2 * n + tx], FB[2], a);
              }
            }
            // Hull variant extras: Observatory glass dome or Solar Sail photonic fins!
            if (hullK === 'Observatory') {
              for (let q = 5; q < SIDE - 4; q++) {
                const x = bx + q; if (x < 0 || x >= n) continue;
                const arch = Math.round(Math.sin(((q - 5) / (SIDE - 9)) * Math.PI) * 3.2);
                for (let dy = 1; dy <= arch; dy++) {
                  const yy = topY - dy;
                  if (yy >= 0) d[yy * n + x] = dy === arch ? FA[4] : (q % 5 === 0 ? HL[3] : mix(d[yy * n + x], FB[2], 0.55));
                }
              }
            } else if (hullK === 'Solar Sail') {
              for (let k = 0; k < 6; k++) {
                const sx1 = bx + 2 + k, sy1 = topY - 1 - k;
                const sx2 = bx + SIDE - 3 - k, sy2 = topY - 1 - ((k * 0.7) | 0);
                if (sx1 >= 0 && sx1 < n && sy1 >= 0) { put(g, sx1, sy1, FA[4]); put(g, sx1 + 1, sy1, HL[0]); if (sy1 + 1 < topY) put(g, sx1 + 1, sy1 + 1, FB[2]); }
                if (sx2 >= 0 && sx2 < n && sy2 >= 0) { put(g, sx2, sy2, FB[3]); put(g, sx2 - 1, sy2, HL[0]); }
              }
            }
            // Cosmic starliner hull catching gold & teal nebula rim-light
            for (let y = topY; y <= botY; y++) for (let q = 0; q < BW; q++) {
              const x = bx + q; if (x < 0 || x >= n) continue;
              const yr = y - topY, front = q >= SIDE, fq = q - SIDE;
              if (yr === 0 && (q < 2 || q > BW - 3)) continue;
              if (front && yr < 3 && fq > FW - 3 + yr) continue;
              let c;
              if (yr === 0) c = FA[4]; // blazing gold top rim
              else if (yr === 1) c = HL[4];
              else if (!front) {
                const pill = q % 7 === 0;
                if (y >= topY + 4 && y <= topY + 11 && !pill && q < SIDE - 1) {
                  c = y === topY + 4 ? FA[4] : y <= topY + 7 ? FA[3] : FB[2];
                  const pane = (q / 7) | 0, wq = q % 7;
                  if ((pane + route0) % 2 === 0 && wq >= 2 && wq <= 4 && y >= topY + 7) c = HL[0];
                } else if (yr === 13) c = FB[3]; // glowing teal plasma beltline
                else if (y === botY) c = FB[2]; // bottom cyan rim bounce
                else c = HL[yr > 14 ? 1 : 2];
              } else {
                const inner = fq >= 1 && fq <= FW - 2;
                if (yr >= 2 && yr <= 6 && inner) c = VD[0];
                else if (yr >= 8 && yr <= 13 && inner) c = FB[2];
                else c = fq === 0 ? HL[3] : HL[1];
              }
              d[y * n + x] = c;
            }
            // Dual hovering plasma-ring thrusters beneath the cosmic coach
            for (const wc of [9, 22]) {
              const cx = bx + wc, cy = botY + 2;
              for (let dx = -3; dx <= 3; dx++) {
                const rx = cx + dx;
                if (rx >= 0 && rx < n && cy < n) d[cy * n + rx] = Math.abs(dx) <= 1 ? FA[4] : FB[3];
                if (rx >= 0 && rx < n && cy + 1 < n && Math.abs(dx) <= 2) d[(cy + 1) * n + rx] = addL(d[(cy + 1) * n + rx], FA[2], 0.55);
              }
              if (hullK === 'Void Cruiser') softGlow(d, n, cx, cy + 1, 4, FB[2], 0.35, true);
            }
            // Starliner headlamps + plasma beam
            for (const q of [SIDE + 1, SIDE + FW - 3]) rect(g, bx + q, botY - 2, 2, 2, FA[4]);
            const fx = bx + BW;
            for (let y = botY - 5; y <= Math.min(n - 1, botY + 4); y++) for (let x = Math.max(0, fx); x < n; x++) {
              const dx = x - fx, dy = Math.abs(y - (botY - 1));
              if (dy < 1.3 + dx * 0.34) d[y * n + x] = addL(d[y * n + x], FA[3], Math.max(0.03, 0.24 - dx * 0.016));
            }
          }
          // Tiny silhouetted astronaut waiting at the orbital stop beacon
          const ax = Math.min(n - 5, BX0 + BW + 2), ay = 41;
          rect(g, ax, ay - 6, 3, 6, HL[3]); rect(g, ax, ay - 9, 3, 3, HL[4]);
          put(g, ax, ay - 8, FA[3]); put(g, ax + 1, ay - 8, FA[4]); // gold visor
          rect(g, ax + 3, ay - 6, 1, 4, HL[2]); // backpack

          // Drifting glowing nebula stardust motes (pulled into vortex on hold!)
          const hold = g.input.down && g.input.inside;
          const hx0 = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, hy0 = hold ? g.input.y * n : -99;
          for (const m of motes) {
            let mx = ((m.x * n + t * 4.5 * m.sp) % n), my = m.y * n + Math.sin(t * 2 + m.ph) * 2.2;
            if (hold) {
              const ang = Math.atan2(my - hy0, mx - hx0) + 0.9;
              const dist = Math.max(2, hyp(mx - hx0, my - hy0) * 0.55);
              mx = hx0 + Math.cos(ang) * dist; my = hy0 + Math.sin(ang) * dist;
            }
            const ix = Math.round(mx), iy = Math.round(my);
            if (ix >= 0 && ix < n && iy >= 0 && iy < n) d[iy * n + ix] = addL(d[iy * n + ix], m.col, 0.85);
          }
          if (hold) { softGlow(d, n, hx0, hy0, 7.5, FA[3], 0.38, true); softGlow(d, n, hx0, hy0, 4, FB[3], 0.42, true); }
          // Tap expanding supernova shockwave ring
          const na = t - novaT;
          if (na >= 0 && na < 2.2) {
            const rad = 2 + na * 7.5, fade = (1 - na / 2.2) * 0.9;
            for (let k = 0; k < 16; k++) {
              const ang = k * TAU / 16 + na * 1.5 + tapN;
              const rx = Math.round(novaX + Math.cos(ang) * rad), ry = Math.round(novaY + Math.sin(ang) * rad);
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], k & 1 ? FA[4] : FB[3], fade);
            }
            softGlow(d, n, novaX, novaY, 5.5 * (1 - na / 2.4), FA[2], fade * 0.45, true);
          }
          if (flip) flipBuf(d, n);
          if (busOn) {
            const rs = 'N' + route0, rx0 = bx + SIDE + 2, sx = flip ? n - 1 - (rx0 + tw3(rs) - 1) : rx0;
            text3((x, y) => put(g, x, y, FA[4]), rs, sx, topY + 2);
          }
        };
      }

      // ---------------- STANDARD NIGHT BUS ----------------
      const rf = rareOf(g, 'Night Bus', 'Neon Star Sign', 'Night Owl');
      T(g, 'Rare Find', rf.label);
      const coachK = T(g, 'Coach', wchoose(R, g, 'Single-Deck', [['Single-Deck', 50], ['Double-Deck', 24], ['Articulated', 16], ['Tram', 10]]));
      const livK = T(g, 'Livery', wchoose(R, g, 'Teal', [['Teal', 35], ['Blue', 25], ['Green', 22], ['Cream', 13], ['Burgundy', 5]]));
      const weather = T(g, 'Weather', wchoose(R, g, 'Rain', [['Rain', 35], ['Fog', 22], ['Snow', 20], ['Clear', 18], ['Storm', 5]]));
      const stopK = T(g, 'Stop', wchoose(R, g, 'Town', [['Town', 35], ['Shelter', 25], ['Bridge', 20], ['Park', 15], ['Arcade', 5]]));
      const waitK = T(g, 'Waiting', wchoose(R, g, 'Commuter', [['Commuter', 55], ['Couple', 22], ['Dog Walker', 15], ['Cat', 8]]));
      const lampK = g.home ? (R(), 'Behind') : R.pick(['Behind', 'Front']);
      const LB = pal(LIVERY[livK].b), BE = pal(LIVERY[livK].belt);
      const seed = R.int(1, 9999), flip = g.home ? (R(), false) : R() < 0.45, route0 = R.int(10, 89);
      const FRONT = g.home ? (R(), 37) : R.int(32, 40);
      const wet = weather === 'Rain' || weather === 'Storm';
      const snowy = weather === 'Snow', foggy = weather === 'Fog', stormy = weather === 'Storm';

      // Palette: warm cabin light brightest, headlamps hottest; blue-violet night ambient
      const SKY = snowy ? pal(['#080c1e', '#0d142c', '#141e3c', '#1c284c', '#26345c', '#30406c'])
        : foggy ? pal(['#0b1024', '#121830', '#1a223e', '#242e4e', '#303c5e', '#3c4a6e'])
        : pal(['#060818', '#090c24', '#0d112e', '#121638', '#181c42', '#1e224c']);
      const FAC = pal(['#0a0c20', '#151a3a', '#1a2044', '#222850', '#2e3462']);
      const ROAD = pal(['#080914', '#0d0f1e', '#13162a', '#1b2038', '#262c4a']);
      const PAV = pal(['#12142a', '#1a1d36', '#22264a', '#2c3258', '#40487a']);
      const TREE = pal(['#08121c', '#0f1e2a', '#162a36', '#1e3640']);
      const WIN = pal(['#5a2c22', '#8a4a2a', '#c87a38', '#f0a848', '#ffcc78', '#fff0c8']);
      const SIL = pal(['#3a1a1e', '#52282a']), INK = hx('#0a0812'), WELL = hx('#090814');
      const TYRE = hx('#120f1c'), HUB = pal(['#3a3650', '#6c6886', '#a6a2bc']), AMB = hx('#ffb030'), TAIL = pal(['#5a0a10', '#d02a20']);
      const LED = pal(['#2a1208', '#ffb43c']), SIGN = pal(['#2a3058', '#6a74a4', '#b4bcde']), DIM = hx('#363c68'), SNOWC = hx('#d2dcf2');
      const COATS = [['#3e2a40', '#5e4460'], ['#4a3424', '#6e5236'], ['#283650', '#3e5070'], ['#263a30', '#3a5644']].map(pal);
      const RIM = hx('#ffcf8a'), POST = pal(['#09080f', '#1c1828']), NEON_A = hx('#ff7854'), NEON_B = hx('#56c8e8');

      // Coach geometry varies cleanly by coachK!
      const isDD = coachK === 'Double-Deck', isArt = coachK === 'Articulated', isTram = coachK === 'Tram';
      const SIDE = isArt ? 40 : 36, FW = 12, BW = SIDE + FW;
      const TOP = isDD ? 3 : 9;
      const G0 = isDD ? 21 : 14, G1 = isDD ? 28 : 25, U0 = 6, U1 = 13;
      const BOT = 35, GROUND = 40, GUT = 41, KERB = 42, PAVE = 44, FY = 47;
      const WH = isArt ? [9, 24, 34] : [11, 23], WY = 35.5, DOOR0 = isArt ? 31 : 29, DOOR1 = isArt ? 36 : 34;
      const DEST0 = isDD ? 15 : 11, SCR0 = isDD ? 22 : 18, SCR1 = 28;
      const BX = FRONT - BW, POLE = Math.min(n - 2, FRONT + 9), WX = FRONT + 2;

      // ---- Static street background
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, 33, SKY);
      const skyC = bg.slice();
      const facC = y => (y < 12 ? FAC[1] : y < 24 ? FAC[2] : FAC[3]);
      if (stopK === 'Park') {
        for (let k = 0; k < 8; k++) {
          const cx = k * 7 + R.range(-2, 3), cy = R.range(8, 13), r = R.range(5.5, 8);
          rect(B, Math.round(cx), Math.round(cy), 2, 33 - Math.round(cy), TREE[0]);
          K.ell(B, cx, cy, r, r * 0.8, (x, y, nx, ny) => (ny < -0.6 ? TREE[3] : nx + ny < -0.4 ? TREE[2] : TREE[1]));
        }
        // Wrought-iron park fence
        for (let y = 26; y < 33; y++) for (let x = 0; x < n; x++) bg[y * n + x] = (y === 26 || x % 3 === 0) ? FAC[0] : TREE[1];
      } else if (stopK === 'Bridge') {
        // Distant city skyline across dark shimmering river + stone parapet
        for (let k = 0; k < 12; k++) {
          const bx1 = k * 5 - 1, bh = R.int(12, 21), bw = R.int(3, 5);
          rect(B, bx1, bh, bw, 24 - bh, FAC[1]);
          if (K.hash(k, 2, seed) > 0.45) put(B, bx1 + 1, bh + 2, WIN[2]);
        }
        for (let y = 24; y < 29; y++) for (let x = 0; x < n; x++) bg[y * n + x] = ((x + y) % 7 === 0) ? FAC[4] : SKY[1];
        for (let y = 29; y < 33; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 29 ? PAV[3] : (x % 8 === 0 ? FAC[4] : FAC[2]);
      } else {
        const arcade = stopK === 'Arcade';
        let x = -R.int(0, 6), lit = R.int(0, 3);
        while (x < n) {
          const w = R.int(9, 14), top = arcade ? R.int(5, 9) : R.int(1, 6), gable = !arcade && K.hash(x, 5, seed) > 0.6;
          for (let y = top - (gable ? 3 : 0); y < 33; y++) for (let q = x; q < x + w; q++) {
            if (q < 0 || q >= n) continue;
            if (y < top && Math.abs(q - x - w / 2 + 0.5) > (y - top + 3) * 1.8 + 1) continue;
            bg[y * n + q] = q === x ? FAC[0] : q === x + w - 1 ? FAC[4] : facC(y);
          }
          if (snowy) for (let q = Math.max(0, x); q < Math.min(n, x + w); q++) put(B, q, top, SNOWC);
          for (let wy = top + 2; wy < (arcade ? 20 : 28); wy += 5) for (let wx = x + 2; wx + 2 < x + w; wx += 4) {
            if (K.hash(wx, wy, seed) < 0.7) continue;
            const one = lit-- === 0;
            rect(B, wx, wy, 2, 3, one ? WIN[1] : mix(WIN[0], FAC[2], 0.3));
            if (one) rect(B, wx, wy, 2, 1, WIN[2]);
          }
          if (arcade) {
            const warm = K.hash(x, 9, seed) > 0.35, nc = K.hash(x, 3, seed) > 0.5 ? NEON_A : NEON_B;
            for (let y = 22; y < 33; y++) for (let q = x + 1; q < x + w - 1; q++)
              if (q >= 0 && q < n) bg[y * n + q] = y === 22 ? nc : y < 25 ? FAC[1] : y > 31 ? FAC[0] : warm ? mix(WIN[1], FAC[2], 0.35) : FAC[2];
          }
          x += w + R.int(0, 2);
        }
      }
      const skyMask = new Uint8Array(n * n);
      for (let i = 0; i < n * n; i++) skyMask[i] = bg[i] === skyC[i] ? 1 : 0;
      // Overhead tram catenary wire
      if (isTram) for (let x = 0; x < n; x++) bg[2 * n + x] = FAC[4];
      // Clear-night crescent moon
      if (weather === 'Clear') {
        const mx = FRONT > 35 ? 6 : 42, my = 5;
        K.ell(B, mx, my, 2.5, 2.5, (x, y) => (hyp(x + 0.5 - mx - 1.1, y + 0.5 - my + 0.3) < 2.2 ? 0 : hx('#ece6cc')));
      }
      // Road, gutter, kerb, pavement
      for (let x = 0; x < n; x++) {
        bg[33 * n + x] = snowy ? mix(PAV[3], SNOWC, 0.55) : PAV[3];
        for (let y = 34; y < GUT; y++) bg[y * n + x] = y < 36 ? ROAD[2] : ROAD[1];
        if (isTram) { bg[38 * n + x] = FAC[3]; bg[40 * n + x] = FAC[3]; }
        bg[GUT * n + x] = wet ? ROAD[3] : ROAD[2];
        bg[KERB * n + x] = snowy ? SNOWC : PAV[4]; bg[(KERB + 1) * n + x] = PAV[0];
        for (let y = PAVE; y < n; y++) bg[y * n + x] = y < PAVE + 2 ? PAV[2] : y < PAVE + 4 ? PAV[1] : PAV[0];
      }
      // Foreground props: streetlamp + stop pole OR full glass Bus Shelter!
      const fg = new Uint32Array(n * n), FG = { n, d: fg };
      let LX = 0, glowH = null, poolH = null;
      if (lampK === 'Behind') {
        LX = R.int(13, 27);
        for (let y = 3; y < 33; y++) bg[y * n + LX] = FAC[0];
        rect(B, LX - 1, 2, 4, 1, FAC[3]); rect(B, LX + 1, 3, 2, 1, WIN[3]);
        K.glow(B, LX + 2, 4, foggy ? 10 : 6, WIN[1], 3, foggy ? 0.35 : 0.24);
      } else {
        LX = R.int(3, 11);
        for (let y = 3; y < FY + 1; y++) { fg[y * n + LX] = POST[0]; fg[y * n + LX + 1] = POST[1]; }
        rect(FG, LX - 1, FY - 1, 4, 2, POST[0]);
        rect(FG, LX, 2, 5, 1, POST[0]); rect(FG, LX + 3, 1, 5, 3, POST[1]); rect(FG, LX + 3, 1, 5, 1, POST[0]); rect(FG, LX + 4, 4, 3, 1, WIN[4]);
        glowH = halo(n, LX + 5, 5, foggy ? 11 : 8, 3); poolH = halo(n, LX + 4, FY, 8, 3, 0.3);
      }
      if (stopK === 'Shelter') {
        // Illuminated bus shelter on the near pavement right ahead of the bus nose
        const sx0 = Math.min(n - 11, FRONT + 1), sx1 = Math.min(n - 1, sx0 + 10);
        rect(FG, sx0, 27, sx1 - sx0 + 1, 2, FAC[4]);
        if (snowy) rect(FG, sx0, 26, sx1 - sx0 + 1, 1, SNOWC);
        for (let y = 29; y < FY + 1; y++) { fg[y * n + sx0] = POST[0]; fg[y * n + sx1] = POST[1]; }
        // Glowing backlit timetable panel inside shelter
        rect(FG, sx1 - 4, 31, 4, 11, WIN[2]); rect(FG, sx1 - 3, 32, 2, 9, WIN[4]);
        put(FG, sx1 - 3, 34, FAC[2]); put(FG, sx1 - 2, 37, FAC[2]);
        // Shelter bench
        rect(FG, sx0 + 1, 42, sx1 - sx0 - 5, 1, FAC[4]);
      } else {
        for (let y = 5; y < FY; y++) { fg[y * n + POLE] = INK; fg[y * n + POLE + 1] = FAC[3]; }
        for (let y = 4; y < 10; y++) for (let x = POLE - 4; x <= POLE + 1; x++)
          fg[y * n + x] = (y === 4 || y === 9 || x === POLE - 4 || x === POLE + 1) ? SIGN[0] : SIGN[1];
        rect(FG, POLE - 3, 6, 4, 2, SIGN[2]); fg[8 * n + POLE - 3] = SIGN[0]; fg[8 * n + POLE] = SIGN[0];
        if (snowy) rect(FG, POLE - 4, 3, 6, 1, SNOWC);
      }
      const fgIdx = []; for (let i = 0; i < n * n; i++) if (fg[i]) fgIdx.push(i);

      // ---- Bus body template (kinds: 2 lower glass, 3 door, 4 windscreen, 5 upper glass, 6 body, 7 dest, 8 bellows)
      const tpl = new Uint32Array(BW * n), kind = new Uint8Array(BW * n);
      for (let q = 0; q < BW; q++) {
        const front = q >= SIDE, fq = q - SIDE;
        for (let y = TOP; y <= BOT; y++) {
          const yr = y - TOP;
          if (yr === 0 && (q < 1 || q > BW - 3)) continue;
          if (yr === 1 && q > BW - 2) continue;
          let c = 0, k = 6;
          if (!front) {
            const pillar = q % 7 === 0;
            const bellows = isArt && q >= 15 && q <= 18 && y > TOP + 1 && y < BOT;
            if (bellows) { c = (q & 1) ? INK : FAC[1]; k = 8; }
            else if (yr === 0) c = snowy ? SNOWC : LB[4];
            else if (yr === 1) c = LB[3];
            else if (isDD && y >= U0 && y <= U1) {
              if (pillar || q >= SIDE - 2) c = LB[1]; else { c = WIN[3]; k = 5; }
            } else if (isDD && y > U1 && y < G0) {
              c = y === U1 + 2 ? BE[3] : y === U1 + 3 ? BE[2] : LB[2];
            } else if (y < G0) c = y === G0 - 1 ? LB[1] : LB[2];
            else if (q >= DOOR0 && q <= DOOR1 && y <= BOT - 1) { c = WIN[3]; k = 3; }
            else if (y <= G1) { if (pillar || q > DOOR1) c = LB[1]; else { c = WIN[3]; k = 2; } }
            else {
              c = y === G1 + 2 ? BE[3] : y === G1 + 3 ? BE[2] : y === BOT ? LB[0] : y === BOT - 1 ? LB[1] : LB[2];
              if (!isTram) for (const wc of WH) if (hyp(q + 0.5 - wc, y + 0.5 - WY) < 5.2) c = WELL;
            }
            if (q === SIDE - 1 && y > TOP + 1 && c !== WELL && k === 6) c = LB[3];
          } else {
            const inner = fq >= 1 && fq <= FW - 2;
            if (yr === 0) c = snowy ? SNOWC : LB[3];
            else if (yr === 1) c = LB[2];
            else if (isDD && y >= U0 && y <= U1 - 1) { if (inner) { c = WIN[2]; k = 5; } else c = LB[0]; }
            else if (y >= DEST0 && y <= DEST0 + 5) { if (inner) { c = LED[0]; k = 7; } else c = LB[0]; }
            else if (y >= SCR0 && y <= SCR1) { if (inner) { c = WIN[2]; k = 4; } else c = LB[0]; }
            else c = y === BOT ? INK : y === BOT - 1 ? BE[2] : fq === 0 ? LB[0] : LB[1];
          }
          if (c) { tpl[y * BW + q] = c; kind[y * BW + q] = k; }
        }
      }
      const HEAD = isTram ? [[SIDE + 4, BOT - 3]] : [[SIDE + 1, BOT - 3], [SIDE + FW - 3, BOT - 3]];

      const PER = 16, ARR = 3, LEAVE = 11, GONE = 14, BELL = 10.2, DOOR_O = 3.4, DOOR_C = 10, WALK0 = 6.2, WALK1 = 8.8;
      let off = ARR, lastBell = -9, hornT = -9, wavePane = -1, waveT = -9, splashT = -9, splashX = 25, splashY = 44, tapN = 0;
      const dropCount = stormy ? 46 : weather === 'Rain' ? 32 : snowy ? 28 : 0;
      const drops = Array.from({ length: dropCount }, () => ({ x: R(), y: R(), sp: R.range(0.75, 1.25) }));
      const UMB = [['#0e1c24', '#16303a', '#2c6a70'], ['#12122c', '#20224a', '#4a4e96'], ['#24180c', '#3a2814', '#94682a'], ['#1c0c20', '#2e1636', '#6a3474']].map(pal);
      const umbC = k => UMB[Math.floor(K.hash(k, 11, seed) * UMB.length)];
      const SKIN = hx('#a8765c');
      const pos = p => (p < ARR ? -62 * (1 - p / ARR) ** 2 : p < LEAVE ? 0 : 62 * ((p - LEAVE) / (GONE - LEAVE)) ** 2);
      const riders = cyc => {
        const m = 2 + Math.floor(K.hash(cyc, 1, seed) * 3), out = new Uint8Array(6);
        for (let k = 0, got = 0; got < m && k < 24; k++) { const s = Math.floor(K.hash(cyc, k + 3, seed) * 5); if (!out[s]) { out[s] = 1; got++; } }
        return out;
      };
      const refl = new Uint32Array(n), texts = [];
      let rCyc = -1, ride = null;
      return (t) => {
        for (const tp of g.input.taps()) {
          tapN++;
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          lastBell = t; hornT = t;
          const p = (t + off) % PER;
          if (p > WALK1 && p < BELL) off += BELL - p;
          else if (p >= GONE) off += PER - p + 0.8;
          // Tap on a window pane wakes/waves a rider; tap on pavement splashes a puddle!
          const curBx = BX + Math.round(pos(p));
          if (ty >= TOP && ty <= G1 && tx >= curBx && tx < curBx + SIDE) {
            wavePane = clamp(Math.floor((tx - curBx) / 7), 0, 5); waveT = t;
          }
          splashT = t; splashX = tx; splashY = Math.max(GUT, Math.min(n - 2, ty));
        }
        const tc = t + off, cyc = Math.floor(tc / PER), p = tc - cyc * PER;
        if (cyc !== rCyc) { rCyc = cyc; ride = riders(cyc); }
        const bx = BX + Math.round(pos(p));
        const lean = p < ARR && p > ARR - 1 ? 1 : p >= LEAVE && p < LEAVE + 1.2 ? -1 : 0;
        const route = String(10 + (route0 + cyc * 17) % 80);
        const doorO = p < DOOR_O ? 0 : p < DOOR_O + 0.5 ? (p - DOOR_O) / 0.5 : p < DOOR_C ? 1 : p < DOOR_C + 0.5 ? 1 - (p - DOOR_C) / 0.5 : 0;
        const hold = g.input.down && g.input.inside;
        const holdX = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, holdY = hold ? g.input.y * n : -99;

        d.set(bg);
        // Storm lightning occasional distant sky flash
        if (stormy && K.hash(cyc, (t * 2) | 0, seed + 17) > 0.94) {
          for (let i = 0; i < 33 * n; i++) if (skyMask[i]) d[i] = addL(d[i], hx('#7890c8'), 0.4);
        }
        if (weather === 'Clear') stars(g, 13, t, 16, seed, hx('#b8bae6'), (x, y) => !skyMask[y * n + x] || (lampK === 'Behind' && Math.abs(x - LX - 1) < 4 && y < 8));
        texts.length = 0;
        const busOn = bx < n && bx + BW > 0;
        const honking = t - hornT < 1.6;
        if (busOn) {
          for (let y = BOT + 1; y <= GROUND; y++) for (let x = Math.max(0, bx + 1); x < Math.min(n, bx + BW - 1); x++) d[y * n + x] = ROAD[0];
          // Tram pantograph connecting roof to wire + occasional blue-gold arc spark!
          if (isTram) {
            const px = bx + 18;
            for (let k = 0; k < 7; k++) { put(g, px - 2 + (k > 3 ? 6 - k : k), TOP - 1 - k, FAC[4]); put(g, px + 3 - (k > 3 ? 6 - k : k), TOP - 1 - k, FAC[3]); }
            if (p >= LEAVE && p < LEAVE + 1.8 && ((t * 9) | 0) % 3 === 0) softGlow(d, n, px + 1, 2.5, 4.5, hx('#a8e8ff'), 0.65);
          }
          const wipe = !wet ? -0.9 : Math.sin(t * (stormy ? 4.4 : 3.2));
          for (let y = TOP; y <= BOT; y++) for (let q = 0; q < BW; q++) {
            const x = bx + q; if (x < 0 || x >= n) continue;
            const j = y * BW + q, k = kind[j]; let c = tpl[j]; if (!c) continue;
            if (k === 2 || k === 5) {
              const pane = Math.floor(q / 7), wq = q % 7 - 1;
              const yTop = k === 5 ? U0 : G0, yBot = k === 5 ? U1 : G1;
              c = y === yTop ? WIN[5] : y === yTop + 1 ? WIN[4] : y >= yBot - 1 ? WIN[2] : WIN[3];
              const hasR = k === 5 ? ride[(pane + 2) % 5] : ride[pane];
              const waving = pane === wavePane && t - waveT < 2.2;
              if (hasR || waving) {
                const nod = K.hash(pane + (k === 5 ? 7 : 0), (t * 0.3) | 0, seed) > 0.88 ? 1 : 0;
                const hc = 2 + lean + (pane & 1), hy = yBot - (k === 5 ? 6 : 7) + nod;
                const dx = wq - hc;
                if (y >= hy && y < hy + 3 && Math.abs(dx) <= 1) c = y === hy && dx ? mix(c, SIL[1], 0.45) : SIL[1];
                else if (y === hy + 3 && dx === 0) c = SIL[0];
                else if (y > hy + 3 && dx >= -2 && dx <= 2) c = y === hy + 4 && Math.abs(dx) === 2 ? mix(c, SIL[0], 0.5) : SIL[0];
                if (waving && y === hy + 1 && dx === ((((t * 8) | 0) & 1) ? 2 : -2)) c = SIL[1];
              }
            } else if (k === 3) {
              const dq = q - DOOR0, half = dq < 3 ? dq : 5 - dq, open = half < Math.round(doorO * 2.4);
              if (open) c = y >= BOT - 2 ? WIN[3] : y === G0 ? WIN[5] : WIN[4];
              else c = half === Math.round(doorO * 2.4) || dq === 2 || dq === 3 ? LB[1] : y === G0 ? WIN[4] : y > G1 + 1 ? mix(WIN[2], LB[1], 0.45) : WIN[3];
            } else if (k === 4) {
              const fq = q - SIDE;
              c = y === SCR0 ? WIN[3] : WIN[2];
              if (fq >= 5 && fq <= 7 && y >= SCR0 + 3 && y <= SCR0 + 5) c = y === SCR0 + 3 && fq !== 6 ? mix(c, SIL[1], 0.45) : SIL[1];
              if (fq >= 4 && fq <= 8 && y >= SCR0 + 7) c = SIL[0];
              if (fq === 6 && y === SCR0 + 6) c = SIL[0];
            } else if (k === 7) c = y === DEST0 || y === DEST0 + 5 ? mix(LED[0], LB[0], 0.5) : LED[0];
            d[y * n + x] = c;
          }
          // Wiper
          {
            const a = 0.55 + wipe * 0.6, len = SCR1 - SCR0 - 1, pq = SIDE + 2;
            for (let s = 1; s <= len; s++) {
              const x = Math.round(bx + pq + Math.sin(a) * s * 0.6), y = Math.round(SCR1 - Math.cos(a) * s);
              if (x >= bx + SIDE + 1 && x < bx + BW - 1 && y >= SCR0 && y <= SCR1) put(g, x, y, INK);
            }
          }
          // Wheels (smaller steel bogies for Tram, chunky tyres for buses)
          const roll = (bx - BX) / 3.4;
          for (const wc of WH) {
            const cx = bx + wc, cy = WY, rMax = isTram ? 3.4 : 4.5;
            for (let y = 30; y <= GROUND; y++) for (let x = cx - 5; x <= cx + 5; x++) {
              const r = hyp(x + 0.5 - cx, y + 0.5 - cy); if (r > rMax || x < 0 || x >= n) continue;
              d[y * n + x] = r < (isTram ? 1.8 : 2.3) ? (r < 1.1 ? HUB[2] : HUB[1]) : r > rMax - 0.6 && y < cy ? mix(TYRE, HUB[0], 0.5) : TYRE;
            }
            put(g, Math.round(cx - 0.5 + Math.cos(roll) * 1.5), Math.round(cy - 0.5 + Math.sin(roll) * 1.5), HUB[0]);
          }
          texts.push({ x0: bx + SIDE + 1, x1: bx + BW - 2, y: DEST0 + 1, s: route });
          // Headlamps (boosted brightly when honking!)
          for (const [q, y] of HEAD) rect(g, bx + q, y, 2, 2, honking ? WHITE : WIN[5]);
          if (p < ARR + 0.6 && p > 0.8) { rect(g, bx, G1 + 2, 1, 3, TAIL[1]); K.glow(g, bx, G1 + 3, 4, TAIL[1], 2, 0.35); }
          if ((p > BELL - 0.4 && p < LEAVE + 2 && ((t * 3) | 0) % 2 === 0) || (honking && ((t * 8) | 0) % 2 === 0)) {
            rect(g, bx + SIDE - 2, G1 + 2, 2, 2, AMB); K.glow(g, bx + SIDE - 1, G1 + 3, 4, AMB, 2, 0.32);
          }
          const fx = bx + BW, beamBoost = honking ? 1.9 : foggy ? 1.7 : 1;
          for (let y = BOT - 9; y <= KERB; y++) for (let x = Math.max(0, fx); x < n; x++) {
            const dx = x - fx, i = y * n + x;
            if (y <= BOT) {
              const dy = y - (BOT - 2.5);
              if (Math.abs(dy) < 1.3 + dx * (foggy ? 0.42 : 0.3)) d[i] = addL(d[i], WIN[3], (dx < 5 ? 0.14 : 0.08) * beamBoost);
            } else {
              const e = hyp(dx / 11, (y - GROUND) / 2.6);
              if (e < 1) d[i] = addL(d[i], WIN[2], (e < 0.55 ? 0.22 : 0.11) * beamBoost);
            }
          }
          // Honk visual sound-wave arcs from bus nose
          if (honking) {
            const ha = t - hornT;
            for (let w = 0; w < 2; w++) {
              const r = 2 + ((ha * 8 + w * 4) % 9);
              for (let a = -2; a <= 2; a++) {
                const hx1 = Math.round(fx + r * Math.cos(a * 0.25)), hy1 = Math.round(BOT - 3 + r * Math.sin(a * 0.25));
                if (hx1 >= 0 && hx1 < n && hy1 >= 0 && hy1 < n) d[hy1 * n + hx1] = mix(d[hy1 * n + hx1], WIN[5], 0.7);
              }
            }
          }
        }
        // Wet pavement reflections / kerb spill
        for (let x = 0; x < n; x++) {
          if (busOn && x >= bx + SIDE && x < bx + BW) { refl[x] = 0; continue; }
          let best = 0;
          for (let y = G0 + 2, bl = 0.45; y <= G1 - 1; y++) { const c = d[y * n + x], l = X.lum(c); if (l > bl) { bl = l; best = c; } }
          refl[x] = best;
        }
        for (let x = 0; x < n; x++) {
          const r = refl[x]; if (!r) continue;
          d[GUT * n + x] = mix(d[GUT * n + x], WIN[1], wet ? 0.45 : 0.22);
          d[KERB * n + x] = mix(d[KERB * n + x], WIN[2], wet ? 0.32 : 0.22);
          if (!wet) { d[PAVE * n + x] = mix(d[PAVE * n + x], WIN[1], 0.14); continue; }
          if (K.hash(x, 6, seed) < 0.38) continue;
          const ph = t * 0.9 + K.hash(x, 8, seed) * 6, len = 2 + Math.floor(K.hash(x, 7, seed) * 3 + (Math.sin(ph) + 1) * 0.9);
          const gap = Math.floor(ph * 1.3) % 5, xx = x + Math.round(Math.sin(t * 1.7 + x * 0.9) * 0.55);
          if (xx < 0 || xx >= n) continue;
          for (let k = 0; k < len; k++) {
            const y = PAVE + k; if (y >= n) break;
            if (k === gap && k) continue;
            d[y * n + xx] = mix(d[y * n + xx], WIN[2], 0.5 * (1 - k / (len + 1)));
          }
        }
        if (busOn) for (const [q] of HEAD) for (let xx = bx + q; xx < bx + q + 2; xx++) {
          if (xx < 0 || xx >= n) continue;
          d[GUT * n + xx] = mix(d[GUT * n + xx], WIN[4], 0.5);
          if (wet) for (let k = 0; k < 5; k++) {
            if (K.hash(xx, k * 5 + Math.floor(t * 2), seed) < 0.2) continue;
            const y = PAVE + k, x2 = xx + Math.round(Math.sin(t * 2.3 + xx) * 0.55);
            if (x2 >= 0 && x2 < n) d[y * n + x2] = mix(d[y * n + x2], WIN[3], 0.5 * (1 - k / 6));
          }
        }
        if (glowH) { shineAdd(d, glowH, WIN[1], foggy ? 0.42 : 0.3); shineAdd(d, poolH, WIN[1], wet ? 0.28 : 0.18); }
        for (const i of fgIdx) d[i] = fg[i];

        // ---- Waiting cast: Commuter / Couple / Dog Walker / Cat
        let mx = null, my = FY;
        const dcx = bx + DOOR0 + 1;
        if (p >= GONE) mx = n + 4 - (p - GONE) / (PER - GONE) * (n + 4 - WX);
        else if (p < WALK0) mx = WX;
        else if (p < WALK1) { const u = (p - WALK0) / (WALK1 - WALK0); mx = WX + (dcx - WX) * u; my = Math.round(FY + (GROUND + 1 - FY) * Math.min(1, u * 1.3)); }
        const pk = p >= GONE ? cyc + 1 : cyc;
        const drawPerson = (x0, py, coat, umb, lit, step, hasUmb, scarf) => {
          put(g, x0, py, INK); put(g, x0 + 2, py - step, INK);
          for (let y = py - 11; y < py; y++) for (let x = x0 - 1; x <= x0 + 3; x++)
            if (!(y === py - 11 && (x === x0 - 1 || x === x0 + 3)))
              put(g, x, y, y > py - 3 && x === x0 + 1 ? INK : x === x0 - 1 && lit ? mix(coat[1], WIN[2], 0.3) : coat[0]);
          if (scarf) rect(g, x0 - 1, py - 11, 4, 2, hx('#d45a46'));
          rect(g, x0, py - 14, 3, 3, INK); put(g, x0 + (lit ? 0 : 2), py - 13, SKIN);
          if (hasUmb) {
            const ux = x0 + 1, uy = py - 19;
            for (let y = uy; y < uy + 4; y++) for (let x = ux - 6; x <= ux + 6; x++) {
              const w = [2, 4, 5, 5][y - uy], ax = Math.abs(x - ux);
              if (ax > w || (y === uy + 3 && ax % 3 === 1)) continue;
              put(g, x, y, y === uy || (y === uy + 1 && ax >= 3) ? (lit ? RIM : umb[2]) : y === uy + 3 ? umb[0] : umb[1]);
            }
            for (let y = uy + 4; y < py - 14; y++) put(g, ux, y, INK);
          }
        };
        if (mx !== null) {
          const x0 = Math.round(mx), step = (p >= GONE || (p >= WALK0 && p < WALK1)) ? ((t * 6) | 0) & 1 : 0;
          const closing = !wet || (p > WALK1 - 0.8 && p < WALK1), uc = umbC(pk), lit = busOn && x0 > bx + 4;
          const COAT = COATS[Math.floor(K.hash(pk, 12, seed) * COATS.length)];
          drawPerson(x0, my, COAT, uc, lit, step, wet && !closing, snowy);
          if (waitK === 'Couple') {
            const COAT2 = COATS[(Math.floor(K.hash(pk, 12, seed) * COATS.length) + 1) % COATS.length];
            drawPerson(x0 + 4, my, COAT2, uc, lit, 1 - step, false, snowy);
          } else if (waitK === 'Dog Walker') {
            // Little silhouetted dog trotting beside the commuter with a wagging tail!
            const dx = x0 - 5, dy = my;
            rect(g, dx, dy - 3, 4, 2, COATS[1][1]); put(g, dx, dy - 1, INK); put(g, dx + 3, dy - 1 - step, INK);
            rect(g, dx - 1, dy - 5, 2, 2, COATS[1][1]); put(g, dx + 4, dy - 4 - (((t * 6) | 0) & 1), COATS[1][1]);
            put(g, dx + 1, dy - 4, RIM); // leash glint
          }
        }
        if (waitK === 'Cat') {
          // Stray night cat perched on the kerb/stop with blinking amber eyes and curling tail
          const cx = Math.min(n - 4, FRONT + 6), cy = FY;
          rect(g, cx, cy - 3, 3, 3, INK); rect(g, cx, cy - 5, 3, 2, INK);
          put(g, cx, cy - 6, INK); put(g, cx + 2, cy - 6, INK);
          if (((t * 0.7) | 0) % 5 !== 0) { put(g, cx, cy - 4, AMB); put(g, cx + 2, cy - 4, AMB); }
          put(g, cx + 3, cy - 1, INK); put(g, cx + 3 + (((t * 2) | 0) & 1), cy - 2, INK);
        }

        // ---- Atmospheric Fog drift / Rain / Snow (tilted by drag!)
        if (foggy) {
          for (let k = 0; k < 5; k++) {
            const fx0 = ((k * 13 + t * (2 + k * 0.4)) % (n + 16)) - 8, fy0 = 26 + k * 4;
            softGlow(d, n, fx0, fy0, 7, hx('#48587a'), 0.2, true);
          }
        }
        const fxb = busOn ? bx + BW : 999;
        const dragLean = hold ? ((holdX / n - 0.5) * 0.9) : 0;
        for (const r of drops) {
          const sp = snowy ? 9 : stormy ? 38 : 30, ln = stormy ? 4 : weather === 'Rain' ? 3 : 1;
          const lean = (snowy ? Math.sin(t * 2 + r.x * 10) * 0.3 : stormy ? -0.45 : -0.25) + dragLean;
          const y = ((r.y * (n + 6) + t * sp * r.sp) % (n + 6)) - 3;
          const x = (((r.x * n * 1.3 + y * lean) % n) + n) % n;
          for (let q = 0; q < ln; q++) {
            const yy = Math.round(y + q), xx = Math.round(x + q * lean);
            if (yy < 0 || yy >= n || xx < 0 || xx >= n) continue;
            const i = yy * n + xx; if (!snowy && X.lum(d[i]) > 0.55) continue;
            const inBeam = (xx >= fxb && yy > BOT - 9 && yy < GROUND + 2) || (hold && hyp(xx - holdX, yy - holdY) < 9);
            d[i] = mix(d[i], inBeam ? hx('#fff0d0') : snowy ? SNOWC : DIM, inBeam ? 0.72 : snowy ? 0.65 : q ? 0.5 : 0.3);
          }
        }
        // Tap puddle splash rings (persists 2.0s)
        const spa = t - splashT;
        if (spa >= 0 && spa < 2.0) {
          const rad = 1.5 + spa * 4.5, fade = (1 - spa / 2.0) * 0.75;
          for (let a = 0; a < 12; a++) {
            const ang = a * TAU / 12;
            const rx = Math.round(splashX + Math.cos(ang) * rad), ry = Math.round(splashY + Math.sin(ang) * rad * 0.45);
            if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], WIN[4], fade);
          }
        }
        // Hold warm torch beam across wet street
        if (hold) softGlow(d, n, holdX, holdY, 8.5, WIN[3], 0.34, true);

        if (flip) flipBuf(d, n);
        for (const tx of texts) {
          const w = tw3(tx.s), span = tx.x1 - tx.x0 + 1, sx = tx.x0 + Math.floor((span - w) / 2), dx = flip ? n - 1 - (sx + w - 1) - sx : 0;
          text3((x, y) => { const xx = x + dx; if (xx >= 0 && xx < n && !fg[y * n + (flip ? n - 1 - xx : xx)]) put(g, xx, y, LED[1]); }, tx.s, sx, tx.y);
        }
        // Bell chime rings over the cab (persists 2.0s after tap!)
        const sinceBell = Math.min(t - lastBell, p > BELL && p < BELL + 1.0 ? p - BELL : 9);
        if (busOn && sinceBell >= 0 && sinceBell < 2.0) {
          let bxp = bx + SIDE - 3, by = Math.max(2, TOP - 2); if (flip) bxp = n - 1 - bxp;
          const r = 1 + Math.floor(sinceBell * 3.5);
          put(g, bxp, by, WIN[5]);
          if (((sinceBell * 8) | 0) % 2 === 0) {
            put(g, bxp - r, by - 1, WIN[4]); put(g, bxp + r, by - 1, WIN[4]);
            put(g, bxp, Math.max(0, by - r), WIN[5]);
          }
        }
        // Sub-legendary Rare Find overlays for Night Bus
        if (rf.tier === 1) {
          // Rare · Neon Star Sign glowing on the dark facade above the stop with wet-street reflection
          const sx0 = flip ? 8 : n - 9, sy0 = 6;
          const pulse = Math.sin(t * 5.2) > -0.25;
          const nA = pulse ? hx('#ff5888') : hx('#b8305a'), nB = pulse ? hx('#62e8ff') : hx('#2a8ca8');
          softGlow(d, n, sx0, sy0, 6.5, nA, pulse ? 0.36 : 0.18, true);
          put(g, sx0, sy0 - 2, nB); put(g, sx0, sy0 + 2, nB); put(g, sx0 - 2, sy0, nA); put(g, sx0 + 2, sy0, nA);
          put(g, sx0 - 1, sy0 - 1, nA); put(g, sx0 + 1, sy0 - 1, nA); put(g, sx0 - 1, sy0 + 1, nA); put(g, sx0 + 1, sy0 + 1, nA);
          put(g, sx0, sy0, WHITE);
          // Shimmer reflection on wet pavement below
          if (n - 3 >= 0) { put(g, sx0, n - 3, mix(d[(n - 3) * n + sx0], nA, 0.55)); put(g, sx0 + 1, n - 2, mix(d[(n - 2) * n + sx0 + 1], nB, 0.45)); }
        } else if (rf.tier === 2) {
          // Secret · Night Owl perched high on the streetlamp/building eaves, blinking golden eyes!
          const ox0 = flip ? 7 : n - 8, oy0 = 8;
          const blink = Math.sin(t * 2.1) > 0.88, tilt = Math.sin(t * 1.4) > 0.4 ? 1 : 0;
          const o0 = hx('#3c2e28'), o1 = hx('#7a6250'), o2 = hx('#c6b49c');
          rect(g, ox0 - 2, oy0 - 1, 5, 4, o1); put(g, ox0 - 1, oy0 + 1, o2); put(g, ox0 + 1, oy0 + 1, o2);
          put(g, ox0 - 2, oy0 - 2, o0); put(g, ox0 + 2, oy0 - 2, o0); // ear tufts
          rect(g, ox0 - 1, oy0 - 2, 3, 2, o2);
          put(g, ox0 - 1 + tilt, oy0 - 1, blink ? o0 : hx('#ffd648')); put(g, ox0 + 1, oy0 - 1, blink ? o0 : hx('#ffd648'));
          put(g, ox0, oy0, hx('#f09c2c')); // beak
          put(g, ox0 - 1, oy0 + 3, hx('#e6a838')); put(g, ox0 + 1, oy0 + 3, hx('#e6a838'));
        }
      };
    },
  });

  // ================================================================== 2. Laundromat at Night
  const TUBES = {
    Mint: { wall: ['#2c4446', '#4e6e6c', '#7c9e96', '#aecbbe', '#d6eadf'], tube: '#f4fff6', glow: '#8ee0c0', en: ['#3e5258', '#6c8686', '#a4bebb', '#d4e8e2', '#f2fffa'] },
    Cold: { wall: ['#2a3a50', '#4a6080', '#7890b0', '#a8bed6', '#d4e2f2'], tube: '#f4f8ff', glow: '#9cc4f4', en: ['#3c4a60', '#6a7c96', '#a2b4ca', '#d0deec', '#f2f8ff'] },
    Warm: { wall: ['#46382a', '#6e5a40', '#a08a62', '#cab88c', '#ece0b8'], tube: '#fffae6', glow: '#f0d48a', en: ['#4e4638', '#7e745e', '#b4a888', '#ddd2b4', '#fbf5e4'] },
    Pink: { wall: ['#422a3c', '#6c4862', '#9e7290', '#caa2bc', '#edd2e4'], tube: '#fff2fa', glow: '#f29ed0', en: ['#4c3c4a', '#7c6478', '#b298ac', '#dcc8d8', '#faf0f8'] },
    Flicker: { wall: ['#28384a', '#445c76', '#6e88a6', '#9ab4ce', '#c8dcf0'], tube: '#eef6ff', glow: '#8cbef0', en: ['#38485c', '#627690', '#96aac4', '#c4d6e8', '#ecf4fc'] },
  };
  const WASH = {
    Brights: [['#7a1a1a', '#d84430'], ['#8a6410', '#f0be38'], ['#1a3a7a', '#3e76d6'], ['#7a7266', '#ebe2d0']],
    Pastels: [['#8a4a66', '#f2a4c4'], ['#3e7a6a', '#92e0c4'], ['#5a4a8a', '#b8a4f0'], ['#8a7a4a', '#f6e29c']],
    Darks: [['#141a34', '#344888'], ['#3a1020', '#862840'], ['#2a2a30', '#646476'], ['#1c3020', '#44764c']],
    Whites: [['#8a8e9a', '#f6f6f2'], ['#8a8e9a', '#eaeef6'], ['#7a1a1a', '#d84430'], ['#8a8e9a', '#f2f2ea']],
    Quilts: [['#8c1c2c', '#f05044'], ['#185266', '#44b8cc'], ['#8c6412', '#f8d048'], ['#4a226c', '#b46ce8']],
  };
  const SHOPS = ['LAUNDRY', 'WASH', 'SUDS', 'COIN WASH', 'SPIN', 'SPIN 24H'];
  add({
    name: 'Laundromat at Night', countTraits: ["Layout","Wash","Weather","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap machines to turbo-spin with suds or tap the glass to wake the visitor; drag across the window to wipe rain and trail bubbles.',
    recipe: 'A glowing laundromat window on a dark street late at night: stacked or mega-drum machines tumbling colourful wash, a folding table or neon OPEN door, and a night-owl reading, dozing over coffee, chatting, or sharing the warmth with a curled cat. Tap machines to turbo-spin with suds; drag across the glass to wipe rain and trail bubbles. In homage to the Spin Cycle collection from Drop 04.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Laundromat at Night', ['Aquarium Wash', 'Cryo Stasis Bay', 'Circuit Cycles']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---------------- LEGENDARY 0: AQUARIUM WASH ----------------
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const reefK = T(g, 'Reef', wpick(LR, [['Bioluminescent', 38], ['Golden Kelp', 32], ['Abyssal Violet', 30]]));
        const faunaK = T(g, 'Fauna', wpick(LR, [['Jellyfish', 36], ['Clownfish', 34], ['Seahorses', 30]]));
        const tankK = T(g, 'Tank', wpick(LR, [['Submerged Bench', 36], ['Sunken Arch', 34], ['Bubble Curtain', 30]]));
        const seed = LR.int(1, 9999), flip = LR() < 0.45, nW = LR.pick([3, 4]);
        const REEF = {
          Bioluminescent: { out: ['#040916', '#081226', '#0f203c'], water: ['#08243a', '#0e3c58', '#185c7e', '#2c88aa', '#62c4de'], rim: '#8cf4ff', kelp: ['#0c3834', '#1a685c', '#34a48a'], fauna: ['#ff6884', '#ffb84a', '#7cf2ff'] },
          'Golden Kelp': { out: ['#060b14', '#0c1622', '#142434'], water: ['#0e2a2c', '#184440', '#24665a', '#3c9278', '#78c89c'], rim: '#ffe694', kelp: ['#3a4814', '#6c8222', '#b0c63e'], fauna: ['#ffaa38', '#ff6442', '#fff0a4'] },
          'Abyssal Violet': { out: ['#080618', '#100c2a', '#1a1440'], water: ['#161442', '#262064', '#3e308e', '#6248bc', '#9a78ea'], rim: '#f0a8ff', kelp: ['#1c244e', '#324080', '#5870b8'], fauna: ['#ff74c4', '#74e8ff', '#ffd878'] },
        }[reefK];
        const OUT = pal(REEF.out), WAT = pal(REEF.water), RIM = hx(REEF.rim), KELP = pal(REEF.kelp), FAU = pal(REEF.fauna);
        const BRASS = pal(['#2c241c', '#5a4a32', '#9a8050', '#d4b878']), INK = hx('#080a16'), W0 = 2, W1 = 47, WT = 7, WB = 39;
        const MW = 9, MX0 = W1 - nW * MW;

        const bg = new Uint32Array(n * n), B = { n, d: bg };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = ((x + y) & 3) === 0 ? OUT[0] : OUT[1];
        rect(B, 0, 0, n, 6, OUT[0]); rect(B, 0, 6, n, 1, OUT[2]);
        // Deep flooded aquarium interior with caustic rays from above
        for (let y = WT + 1; y < WB; y++) for (let x = W0; x <= W1; x++) {
          const depth = (y - WT) / (WB - WT);
          let c = WAT[clamp(Math.floor((1 - depth) * 4.5), 0, 4)];
          if (y > 35) c = (x & 2) ? BRASS[1] : BRASS[0]; // sandy/stone seabed floor
          bg[y * n + x] = c;
        }
        // Sunken arch masonry or submerged bench on left
        if (tankK === 'Sunken Arch') {
          for (let y = WT + 2; y < 36; y++) for (let x = W0 + 1; x < MX0 - 1; x++) {
            const cx = (W0 + MX0) * 0.5, arch = hyp((x - cx) * 1.1, y - 22);
            if (arch > 5.5 && arch < 8.5 && y < 34) bg[y * n + x] = BRASS[1];
          }
        } else {
          for (let x = W0 + 2; x < MX0 - 1; x++) { bg[30 * n + x] = BRASS[2]; bg[31 * n + x] = BRASS[1]; }
          for (let y = 32; y < 36; y++) { bg[y * n + W0 + 3] = BRASS[0]; bg[y * n + MX0 - 3] = BRASS[0]; }
        }
        // Brass submarine machine housings
        const ports = [];
        for (let m = 0; m < nW; m++) {
          const x0 = MX0 + m * MW;
          for (let y = 11; y < 36; y++) for (let x = x0; x < x0 + MW; x++)
            bg[y * n + x] = (x === x0 || y === 22) ? BRASS[0] : (y === 11 || y === 23) ? BRASS[3] : (x === x0 + MW - 1 ? BRASS[1] : BRASS[2]);
          ports.push({ cx: x0 + 4.5, cy: 16.5, r: 3.6, ph: LR() * 10, spin: -9 });
          ports.push({ cx: x0 + 4.5, cy: 29, r: 4.0, ph: LR() * 10, spin: -9 });
        }
        // Window frame & caustic pavement below
        for (let x = 0; x < n; x++) { bg[WT * n + x] = OUT[2]; bg[WB * n + x] = BRASS[2]; bg[(WB + 1) * n + x] = OUT[2]; }
        for (let y = WT; y <= WB; y++) { bg[y * n + W0 - 1] = OUT[2]; bg[y * n + W1 + 1] = OUT[2]; }
        for (let y = WB + 2; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = OUT[y > 45 ? 0 : 1];

        const bubbles = Array.from({ length: tankK === 'Bubble Curtain' ? 28 : 16 }, () => ({ x: LR.range(W0 + 1, W1 - 1), y: LR(), sp: LR.range(4, 9) }));
        let burstT = -9, burstX = 25, burstY = 25, tapN = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapN++; burstT = t;
            burstX = (flip ? 1 - tp.x : tp.x) * n; burstY = tp.y * n;
            for (const pt of ports) if (hyp(burstX - pt.cx, burstY - pt.cy) < 8) pt.spin = t;
          }
          d.set(bg);
          // Animated dancing underwater caustic light shafts across the tank
          for (let y = WT + 1; y < 36; y++) {
            const shift = Math.sin(t * 1.4 + y * 0.15) * 2;
            for (let k = 0; k < 4; k++) {
              const rx = Math.round(W0 + 5 + k * 11 + shift + (y - WT) * 0.25);
              if (rx >= W0 && rx <= W1) d[y * n + rx] = addL(d[y * n + rx], RIM, 0.12);
            }
          }
          // Swaying kelp fronds on the left side
          for (let k = 0; k < 3; k++) {
            const kx0 = W0 + 2 + k * 3;
            for (let y = 12 + k * 3; y < 36; y++) {
              const kx = Math.round(kx0 + Math.sin(t * 1.8 + y * 0.28 + k) * 1.3);
              if (kx > W0 && kx < MX0) { put(g, kx, y, KELP[2]); put(g, kx + 1, y, KELP[1]); }
            }
          }
          // Glowing aquarium portholes with animated sea creatures inside!
          for (let pIdx = 0; pIdx < ports.length; pIdx++) {
            const pt = ports[pIdx], { cx, cy, r } = pt, ri = r - 0.9, turbo = t - pt.spin < 3;
            for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
              const rr = hyp(x + 0.5 - cx, y + 0.5 - cy); if (rr > r) continue;
              d[y * n + x] = rr > ri ? (y < cy ? BRASS[3] : BRASS[0]) : (rr > ri - 0.9 ? WAT[0] : WAT[2 + ((y < cy) ? 1 : 0)]);
            }
            const om = turbo ? 7 : 2.1, a = t * om + pt.ph;
            const fx = Math.round(cx + Math.cos(a) * (ri - 1.5)), fy = Math.round(cy + Math.sin(a) * (ri - 1.6));
            const fc = FAU[pIdx % FAU.length];
            if (faunaK === 'Jellyfish') {
              put(g, fx, fy - 1, fc); put(g, fx - 1, fy, fc); put(g, fx + 1, fy, fc); put(g, fx, fy + 1, RIM);
            } else if (faunaK === 'Clownfish') {
              put(g, fx, fy, fc); put(g, fx + 1, fy, WHITE); put(g, fx - 1, fy, fc);
            } else {
              put(g, fx, fy - 1, fc); put(g, fx, fy, fc); put(g, fx + 1, fy + 1, RIM);
            }
            put(g, Math.round(cx - 1.5), Math.round(cy - 1.5), RIM);
          }
          // Rising bioluminescent bubbles
          const hold = g.input.down && g.input.inside;
          const hx0 = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, hy0 = hold ? g.input.y * n : -99;
          for (const b of bubbles) {
            const by = WB - 2 - ((b.y * 30 + t * b.sp) % (WB - WT - 3));
            const bx = clamp(b.x + Math.sin(t * 2.5 + b.y * 12) * 1.1, W0 + 1, W1 - 1);
            put(g, Math.round(bx), Math.round(by), RIM);
          }
          // Glowing caustic water reflections on the pavement below
          for (let y = WB + 2; y < n; y++) {
            const fade = 1 - (y - WB - 2) / 10;
            for (let x = W0; x <= W1; x++) {
              const wave = Math.sin(x * 0.45 + t * 3 + y * 0.7) * Math.cos(x * 0.25 - t * 2);
              if (wave > 0.35) d[y * n + x] = addL(d[y * n + x], RIM, 0.38 * fade);
            }
          }
          // Tap bubble school & hold glowing plankton swarm
          const ba = t - burstT;
          if (ba >= 0 && ba < 2.2) {
            for (let k = 0; k < 10; k++) {
              const bx = Math.round(burstX + Math.sin(k * 2.3 + ba * 4 + tapN) * (2 + ba * 3));
              const by = Math.round(burstY - ba * (4 + (k % 3) * 2) + (k % 4) - 2);
              if (bx >= W0 && bx <= W1 && by > WT && by < WB) put(g, bx, by, k & 1 ? RIM : FAU[k % 3]);
            }
          }
          if (hold) {
            softGlow(d, n, hx0, hy0, 6.5, RIM, 0.42);
            for (let k = 0; k < 6; k++) put(g, Math.round(hx0 + Math.cos(t * 5 + k) * 3.5), Math.round(hy0 + Math.sin(t * 4 + k * 1.5) * 2.5), FAU[k % 3]);
          }
          if (flip) flipBuf(d, n);
          const sw = tw3('REEF WASH'), sx = Math.floor((n - sw) / 2);
          text3((x, y) => put(g, x, y, RIM), 'REEF WASH', sx, 1);
        };
      }

      // ---------------- LEGENDARY 1: CRYO STASIS BAY ----------------
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const coolK = T(g, 'Coolant', wpick(LR, [['Glacier Cyan', 38], ['Arctic Cobalt', 34], ['Liquid Nitrogen', 28]]));
        const podsK = T(g, 'Pods', wpick(LR, [['Twin Cryo Vats', 36], ['Stacked Array', 34], ['Reactor Drum', 30]]));
        const hudK = T(g, 'HUD', wpick(LR, [['Frost Rim', 36], ['Scan Array', 34], ['Vent Purge', 30]]));
        const seed = LR.int(1, 9999), flip = LR() < 0.45, signTxt = LR.pick(['CRYO BAY', 'STASIS 1', 'SUBZERO']);
        const COOL = {
          'Glacier Cyan': {
            out: ['#070d16', '#0e1828', '#192a42'],
            ti: ['#223044', '#3d526c', '#68829e', '#a0bacf', '#dcebf6'],
            ice: ['#10425c', '#1e88aa', '#4ce4ff', '#aefaff', '#ebffff'],
            hud: '#ffaa38', hud2: '#56e8ff',
          },
          'Arctic Cobalt': {
            out: ['#070a18', '#0e142e', '#1a244c'],
            ti: ['#202840', '#384668', '#5e729a', '#92a8cc', '#d4e2f6'],
            ice: ['#163478', '#2a6ce0', '#58b4ff', '#b8e4ff', '#eef8ff'],
            hud: '#ff6c48', hud2: '#72d4ff',
          },
          'Liquid Nitrogen': {
            out: ['#060f14', '#0c1c24', '#16303c'],
            ti: ['#20343a', '#3a5860', '#648a90', '#9cc2c4', '#daf0ef'],
            ice: ['#0e484a', '#1c948c', '#48ecd8', '#b0fff2', '#ecfffc'],
            hud: '#ffd248', hud2: '#68ffe8',
          },
        }[coolK];
        const OUT = pal(COOL.out), TI = pal(COOL.ti), ICE = pal(COOL.ice), HUD = hx(COOL.hud), HUD2 = hx(COOL.hud2);
        const W0 = 2, W1 = 47, WT = 7, WB = 39;

        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Brushed dark exterior titanium fascia & marquee bezel
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const streak = K.hash(x >> 2, y, seed) > 0.72 ? 2 : 1;
          bg[y * n + x] = y < 6 ? OUT[0] : y >= WB + 2 ? OUT[y > 45 ? 0 : 1] : OUT[streak];
        }
        for (let x = 0; x < n; x++) { bg[6 * n + x] = TI[2]; bg[WT * n + x] = TI[4]; bg[WB * n + x] = TI[3]; bg[(WB + 1) * n + x] = OUT[0]; }
        for (let y = WT; y <= WB; y++) { bg[y * n + W0 - 1] = TI[3]; bg[y * n + W1 + 1] = TI[1]; }
        // Frosted brushed titanium interior bay walls & cryo piping
        for (let y = WT + 1; y < WB; y++) for (let x = W0; x <= W1; x++) {
          const br = K.hash(x >> 2, y, seed + 11) > 0.65 ? 1 : 0;
          if (y === WT + 1 || y === WT + 2) bg[y * n + x] = y === WT + 1 ? TI[4] : ICE[2]; // overhead cryo light tube
          else if (y >= 36) bg[y * n + x] = ((x >> 2) & 1) ? TI[1] : TI[0]; // cold gridded deck
          else bg[y * n + x] = TI[br];
        }
        // Build distinct futuristic cryo-chamber pod geometry by podsK
        const pods = [];
        if (podsK === 'Twin Cryo Vats') {
          // Left diagnostic cryo-terminal + 2 towering cylindrical vertical cryo-stasis chambers!
          rect(B, 4, 28, 10, 8, TI[0]); rect(B, 4, 27, 10, 1, TI[4]);
          rect(B, 4, 12, 9, 8, TI[2]); rect(B, 5, 13, 7, 6, OUT[0]); rect(B, 5, 12, 7, 1, HUD2);
          for (const vx of [17, 32]) {
            for (let y = 11; y < 36; y++) for (let x = vx; x < vx + 12; x++) {
              const cap = y < 14 || y > 32;
              const edge = x === vx || x === vx + 11;
              bg[y * n + x] = cap ? (y === 11 || y === 33 ? TI[4] : TI[2]) : edge ? TI[3] : ICE[0];
            }
            pods.push({ cx: vx + 6, cy: 23, r: 5.0, kind: 'vat', vx, ph: LR() * 6, spin: -9 });
          }
        } else if (podsK === 'Stacked Array') {
          // Left slim holographic console + 3x2 heavy brushed-titanium cryo-centrifuge hatches
          rect(B, 4, 24, 10, 12, TI[0]); rect(B, 4, 23, 10, 1, TI[4]);
          rect(B, 5, 15, 8, 6, OUT[0]); rect(B, 5, 14, 8, 1, HUD2);
          for (let m = 0; m < 3; m++) {
            const x0 = 17 + m * 10;
            for (let y = 11; y < 36; y++) for (let x = x0; x < x0 + 9; x++) {
              bg[y * n + x] = (x === x0 || y === 23) ? TI[0] : (y === 11 || y === 24) ? TI[4] : (x === x0 + 8 ? TI[1] : TI[2]);
            }
            pods.push({ cx: x0 + 4.5, cy: 17, r: 3.6, kind: 'drum', ph: LR() * 6, spin: -9 });
            pods.push({ cx: x0 + 4.5, cy: 30, r: 3.9, kind: 'drum', ph: LR() * 6, spin: -9 });
          }
        } else {
          // Colossal central mega-cryo centrifuge chamber flanked by twin vertical coolant pressure columns!
          for (const gx of [5, 40]) {
            rect(B, gx, 12, 5, 24, TI[0]);
            for (let y = 12; y < 36; y++) { bg[y * n + gx] = TI[3]; bg[y * n + gx + 4] = TI[1]; }
            rect(B, gx, 11, 5, 1, TI[4]); rect(B, gx, 35, 5, 1, TI[4]);
          }
          // Heavy chamfered titanium reactor housing around center
          for (let y = 11; y < 36; y++) for (let x = 13; x < 37; x++) {
            bg[y * n + x] = (y === 11 || x === 13) ? TI[4] : (y === 35 || x === 36) ? TI[0] : TI[2];
          }
          pods.push({ cx: 25, cy: 23.5, r: 9.2, kind: 'reactor', ph: LR() * 6, spin: -9 });
        }
        // Corner titanium rivets
        for (const [rx, ry] of [[3, 8], [46, 8], [3, 38], [46, 38]]) bg[ry * n + rx] = TI[4];

        const mist = Array.from({ length: hudK === 'Vent Purge' ? 28 : 16 }, () => ({ x: LR.range(W0 + 1, W1 - 1), y: LR(), sp: LR.range(3, 7) }));
        let purgeT = -9, purgeX = 25, purgeY = 23, tapN = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapN++; purgeT = t;
            purgeX = (flip ? 1 - tp.x : tp.x) * n; purgeY = tp.y * n;
            for (const pt of pods) if (hyp(purgeX - pt.cx, purgeY - pt.cy) < pt.r + 5) pt.spin = t;
          }
          d.set(bg);
          const hold = g.input.down && g.input.inside;
          const hx0 = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, hy0 = hold ? g.input.y * n : -99;
          if (hold) for (const pt of pods) if (hyp(hx0 - pt.cx, hy0 - pt.cy) < pt.r + 3) pt.spin = t;
          const spike = t - purgeT >= 0 && t - purgeT < 1.8;

          // Animate cryo-stasis pods with swirling luminous ice-cyan vapor & frost crystals!
          for (let pIdx = 0; pIdx < pods.length; pIdx++) {
            const pt = pods[pIdx], { cx, cy, r } = pt, turbo = t - pt.spin < 3.2;
            const om = turbo ? 7.5 : 1.7;
            if (pt.kind === 'vat') {
              // Tall glowing vertical cryo cylinder with floating stasis core silhouette & rising cryo-bubbles
              for (let y = 14; y <= 32; y++) for (let x = pt.vx + 1; x < pt.vx + 11; x++) {
                const dx = Math.abs(x - cx + 0.5) / 5;
                const swirl = Math.sin(y * 0.45 - t * (turbo ? 9 : 2.5) + pt.ph + dx * 3);
                let c = dx > 0.78 ? ICE[1] : swirl > 0.4 ? ICE[3] : ICE[2];
                if (x === pt.vx + 2) c = ICE[4]; // crisp specular glass highlight strip
                d[y * n + x] = c;
              }
              // Suspended levitating cryogenic core/suit silhouette bobbing inside vat
              const by = Math.round(cy + Math.sin(t * 2 + pt.ph) * 1.6);
              rect(g, Math.round(cx) - 2, by - 4, 4, 8, ICE[0]);
              rect(g, Math.round(cx) - 1, by - 3, 2, 2, ICE[4]);
              if (turbo) softGlow(d, n, cx, cy, 7, ICE[3], 0.42, true);
            } else {
              // Circular armored titanium cryo-drum or colossal central reactor centrifuge
              const ri = r - 1.1;
              for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
                const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = hyp(dx, dy); if (rr > r) continue;
                if (rr > ri) {
                  // Heavy beveled titanium locking ring with 4 bolts
                  d[y * n + x] = (dy < -0.5 && dx < 0.5) ? TI[4] : dy > 1.0 ? TI[0] : TI[3];
                  continue;
                }
                const ang = Math.atan2(dy, dx) + t * om * (pIdx & 1 ? -1 : 1) + pt.ph + rr * 0.45;
                const arm = Math.sin(ang * (pt.kind === 'reactor' ? 3 : 2));
                let c = rr < (pt.kind === 'reactor' ? 2.4 : 1.1) ? ICE[4] : arm > 0.35 ? ICE[3] : arm > -0.25 ? ICE[2] : ICE[1];
                if (rr > ri - 0.9) c = ICE[0];
                d[y * n + x] = c;
              }
              // Razor glass glint + locking status pips
              put(g, Math.round(cx - r * 0.4), Math.round(cy - r * 0.4), WHITE);
              put(g, Math.round(cx + r - 1), Math.round(cy - r + 1), turbo || spike ? HUD : HUD2);
            }
          }

          // Animated glowing HUD telemetry gauges & cryo-console bars (zero #1afe49!)
          if (podsK === 'Reactor Drum') {
            for (const gx of [6, 41]) {
              const lvl = Math.round(10 + Math.sin(t * 2.2 + gx) * 5 + (spike ? 5 : 0));
              for (let k = 0; k < 20; k++) {
                const yy = 34 - k;
                const lit = k < lvl;
                const c = !lit ? OUT[1] : k > 15 ? HUD : k > 9 ? ICE[3] : ICE[2];
                if ((k & 1) === 0) rect(g, gx, yy, 3, 1, c);
              }
            }
          } else {
            // Left glowing diagnostic HUD screen with live waveform & status bars
            const top = podsK === 'Twin Cryo Vats' ? 14 : 15;
            for (let k = 0; k < 6; k++) {
              const barH = 1 + ((Math.abs(Math.sin(t * 3.2 + k * 1.4) * 3.8) + (spike ? 2 : 0)) | 0);
              for (let b = 0; b < Math.min(4, barH); b++) put(g, 6 + k, top + 4 - b, b >= 3 ? HUD : HUD2);
            }
            // Cryo-tech silhouette standing at console with glowing visor
            rect(g, 7, 26, 4, 9, OUT[1]); rect(g, 7, 26, 1, 8, TI[2]);
            rect(g, 8, 23, 3, 3, TI[3]); put(g, 8, 24, HUD2);
          }

          // HUD variant overlays: Frost Rim / Scan Array / Vent Purge
          if (hudK === 'Frost Rim') {
            for (let y = WT + 1; y < WT + 10; y++) for (let x = W0; x <= W1; x++) {
              const dCorner = Math.min(hyp(x - W0, y - WT), hyp(W1 - x, y - WT));
              if (dCorner < 8.5 && ((x ^ y) & 1) && K.hash(x, y, seed) > 0.38)
                d[y * n + x] = mix(d[y * n + x], ICE[4], (1 - dCorner / 9) * 0.85);
            }
          } else if (hudK === 'Scan Array') {
            const scanX = W0 + (Math.floor(t * 16) % (W1 - W0));
            for (let y = WT + 1; y < WB; y++) d[y * n + scanX] = addL(d[y * n + scanX], HUD2, 0.32);
            put(g, scanX, WT + 2, HUD); put(g, scanX, WB - 2, HUD);
          } else {
            // Vent Purge: overhead cryo ducts releasing plumes of luminous ice-cyan vapor!
            for (const vx of [11, 25, 39]) {
              const py = WT + 3 + ((t * 7 + vx) % 10);
              softGlow(d, n, vx + Math.sin(t * 2 + vx), py, 4.2, ICE[3], 0.34, true);
            }
          }

          // Billowing floor cryo-stasis mist & drifting frost motes
          for (const m of mist) {
            const my = WB - 2 - ((m.y * 12 + t * m.sp * 0.45) % 9);
            const mx = W0 + 1 + ((m.x + t * m.sp * 0.8) % (W1 - W0 - 2));
            d[Math.round(my) * n + Math.round(mx)] = addL(d[Math.round(my) * n + Math.round(mx)], ICE[3], 0.55);
          }
          for (let x = W0 + 1; x < W1; x++) {
            const h = 2 + Math.round((Math.sin(x * 0.35 + t * 2) + 1) * 1.1);
            for (let k = 0; k < h; k++) d[(WB - 1 - k) * n + x] = addL(d[(WB - 1 - k) * n + x], ICE[2], 0.28 * (1 - k / (h + 1)));
          }
          // Luminous ice-cyan stasis spill & reflections on cold dark walkway below
          for (let y = WB + 2; y < n; y++) {
            const k = y - WB - 2, fade = Math.max(0.08, 0.56 - k * 0.065);
            const wob = Math.round(Math.sin(y * 1.6 + t * 2.4) * 0.7);
            for (let x = W0; x <= W1; x++) {
              const sc = d[(WB - 2 - k) * n + clamp(x + wob, W0, W1)];
              if (X.lum(sc) > 0.3) d[y * n + x] = addL(d[y * n + x], sc, fade);
            }
          }
          // Tap frost-crystal burst & hold glowing HUD scanner reticle
          const pa = t - purgeT;
          if (pa >= 0 && pa < 2.0) {
            const rad = 2 + pa * 6.5, fade = (1 - pa / 2.0) * 0.9;
            for (let k = 0; k < 12; k++) {
              const ang = k * TAU / 12 + pa * 1.8 + tapN;
              const px = Math.round(purgeX + Math.cos(ang) * rad), py = Math.round(purgeY + Math.sin(ang) * rad);
              if (px >= W0 && px <= W1 && py > WT && py < WB) d[py * n + px] = addL(d[py * n + px], k & 1 ? ICE[4] : HUD, fade);
            }
            softGlow(d, n, purgeX, purgeY, 6 * (1 - pa / 2.2), ICE[3], fade * 0.45, true);
          }
          if (hold) {
            const ix = Math.round(hx0), iy = Math.round(hy0);
            softGlow(d, n, hx0, hy0, 6.5, ICE[3], 0.4, true);
            for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) put(g, ix + dx, iy + dy, HUD);
            put(g, ix, iy, ICE[4]);
          }
          if (flip) flipBuf(d, n);
          const sw = tw3(signTxt), sx = Math.floor((n - sw) / 2);
          text3((x, y) => put(g, x, y, ICE[4]), signTxt, sx, 1);
        };
      }

      // ---------------- LEGENDARY 2: CIRCUIT CYCLES ----------------
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const busK = T(g, 'Bus', wpick(LR, [['Cyan & Amber', 38], ['Magenta & Cyan', 34], ['Volt Gold & Blue', 28]]));
        const topoK = T(g, 'Topology', wpick(LR, [['Hex Core', 36], ['Rack Matrix', 34], ['Twin Turbines', 30]]));
        const floorK = T(g, 'Floor', wpick(LR, [['Perspective Grid', 36], ['PCB Highway', 34], ['Mirror Silicon', 30]]));
        const seed = LR.int(1, 9999), flip = LR() < 0.45, shop = LR.pick(['CYC 24H', 'GRID 24H', 'CORE 24H']);
        const BUS = {
          'Cyan & Amber': {
            sil: ['#050814', '#090f22', '#101a36', '#1c2c52'],
            n1: ['#0e4e6c', '#1ea4d4', '#46f0ff', '#d6ffff'],
            n2: ['#6c2c0a', '#d86818', '#ffae34', '#fff0b0'],
          },
          'Magenta & Cyan': {
            sil: ['#080616', '#110c28', '#1e1642', '#302464'],
            n1: ['#681252', '#c82696', '#ff48c4', '#ffd8f4'],
            n2: ['#0e4e6c', '#1ea4d4', '#4cf4ff', '#dcffff'],
          },
          'Volt Gold & Blue': {
            sil: ['#050918', '#0a122c', '#122048', '#1e346c'],
            n1: ['#143888', '#2a74e8', '#5cb4ff', '#dceeff'],
            n2: ['#6c4c0a', '#d49e18', '#ffe448', '#fff8c8'],
          },
        }[busK];
        const SIL = pal(BUS.sil), N1 = pal(BUS.n1), N2 = pal(BUS.n2);
        const W0 = 2, W1 = 47, WT = 7, WB = 38;

        // Precompute dark matte silicon substrate + precision-routed PCB conduits & packet paths!
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const micro = (y > WT && y < WB && x > W0 && x < W1 && ((x % 6 === 0 && (y & 1)) || (y % 6 === 0 && (x & 1)))) ? SIL[2] : ((x + y) & 1) ? SIL[0] : SIL[1];
          bg[y * n + x] = ((x & 3) === 0 && (y & 3) === 0) ? SIL[2] : micro;
        }
        // Storefront neon hard-light frame
        for (let x = W0; x <= W1; x++) { bg[WT * n + x] = N1[2]; bg[WB * n + x] = N1[2]; }
        for (let y = WT; y <= WB; y++) { bg[y * n + W0] = N1[2]; bg[y * n + W1] = N1[2]; }
        for (const [cx, cy] of [[W0, WT], [W1, WT], [W0, WB], [W1, WB]]) bg[cy * n + cx] = N1[3];

        // Helper to draw & record a PCB trace path for zipping data packets
        const traces = [];
        const addTrace = (pts, col = N1[1]) => {
          const path = [];
          for (let i = 0; i < pts.length - 1; i++) {
            let [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
            const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
            for (let s = 0; s <= steps; s++) {
              const px = Math.round(x0 + (x1 - x0) * (steps ? s / steps : 0));
              const py = Math.round(y0 + (y1 - y0) * (steps ? s / steps : 0));
              if (px >= 0 && px < n && py >= 0 && py < n) {
                bg[py * n + px] = col;
                path.push([px, py]);
              }
            }
          }
          // Glowing copper/neon via pads at endpoints
          for (const [vx, vy] of [pts[0], pts[pts.length - 1]]) {
            if (vx >= 0 && vx < n && vy >= 0 && vy < n) bg[vy * n + vx] = N1[2];
          }
          traces.push(path);
        };

        // Topology-specific neon machine architecture & routed PCB conduits
        const drums = [];
        if (topoK === 'Hex Core') {
          // 4 glowing wireframe drums wired via 45-degree PCB traces into a central pulsing CPU bus!
          const coords = [[14, 16, 5.2], [35, 16, 5.2], [14, 30, 5.2], [35, 30, 5.2]];
          for (const [cx, cy, r] of coords) drums.push({ cx, cy, r, ph: LR() * 6, spin: -9 });
          addTrace([[4, 10], [10, 10], [14, 14], [21, 21], [25, 23]]);
          addTrace([[45, 10], [39, 10], [35, 14], [29, 21], [25, 23]]);
          addTrace([[4, 35], [10, 35], [14, 31], [21, 25], [25, 23]]);
          addTrace([[45, 35], [39, 35], [35, 31], [29, 25], [25, 23]]);
          addTrace([[25, 9], [25, 37]], N1[0]);
          addTrace([[4, 23], [45, 23]], N1[0]);
          // Central glowing processor bus square
          rect(B, 22, 20, 7, 7, SIL[0]);
          for (let i = 0; i < 7; i++) { bg[20 * n + 22 + i] = N2[2]; bg[26 * n + 22 + i] = N2[2]; bg[(20 + i) * n + 22] = N2[2]; bg[(20 + i) * n + 28] = N2[2]; }
        } else if (topoK === 'Rack Matrix') {
          // Left neon light-cycle data terminal + 3x2 mainframe wash-node array with PCB power rails!
          for (let m = 0; m < 3; m++) {
            const x0 = 16 + m * 10;
            for (let y = 10; y <= 36; y++) { bg[y * n + x0] = N1[0]; bg[y * n + x0 + 8] = N1[0]; }
            for (let x = x0; x <= x0 + 8; x++) { bg[10 * n + x] = N1[1]; bg[23 * n + x] = N1[1]; bg[36 * n + x] = N1[1]; }
            drums.push({ cx: x0 + 4, cy: 16.5, r: 3.6, ph: LR() * 6, spin: -9 });
            drums.push({ cx: x0 + 4, cy: 29.5, r: 3.8, ph: LR() * 6, spin: -9 });
            addTrace([[x0 + 4, 8], [x0 + 4, 10], [x0 + 4, 37]]);
          }
          addTrace([[5, 11], [11, 11], [14, 14], [14, 33], [11, 36], [5, 36]]);
          addTrace([[4, 23], [14, 23], [46, 23]]);
          addTrace([[6, 15], [10, 15], [10, 29], [6, 29]], N2[1]);
        } else {
          // Twin Turbines: 2 colossal hard-light centrifuge rings + dense horizontal PCB buses!
          drums.push({ cx: 15.5, cy: 23, r: 7.4, ph: LR() * 6, spin: -9 });
          drums.push({ cx: 34.5, cy: 23, r: 7.4, ph: LR() * 6, spin: -9 });
          addTrace([[4, 11], [22, 11], [25, 14], [25, 32], [28, 35], [45, 35]]);
          addTrace([[4, 35], [22, 35], [25, 32], [25, 14], [28, 11], [45, 11]]);
          addTrace([[4, 17], [8, 17], [8, 29], [4, 29]], N2[1]);
          addTrace([[45, 17], [41, 17], [41, 29], [45, 29]], N2[1]);
          addTrace([[16, 9], [16, 15], [34, 15], [34, 9]], N1[1]);
          addTrace([[16, 37], [16, 31], [34, 31], [34, 37]], N1[1]);
        }
        // Floor PCB highway traces when floorK === 'PCB Highway'
        if (floorK === 'PCB Highway') {
          for (let k = 0; k < 5; k++) {
            const fx = 7 + k * 9;
            addTrace([[fx, 39], [fx, 43], [fx + (k < 2 ? -3 : k > 2 ? 3 : 0), 46], [fx + (k < 2 ? -3 : k > 2 ? 3 : 0), 49]], N1[1]);
          }
        }
        // Zipping data packets pre-assigned to PCB traces
        const packets = Array.from({ length: 18 }, (_, k) => ({
          tr: k % traces.length,
          off: LR(),
          sp: LR.range(0.32, 0.72),
          alt: k % 3 === 0,
        }));

        let surgeT = -9, surgeX = 25, surgeY = 23, tapN = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapN++; surgeT = t;
            surgeX = (flip ? 1 - tp.x : tp.x) * n; surgeY = tp.y * n;
            for (const dr of drums) if (hyp(surgeX - dr.cx, surgeY - dr.cy) < dr.r + 5) dr.spin = t;
          }
          d.set(bg);
          const hold = g.input.down && g.input.inside;
          const hx0 = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, hy0 = hold ? g.input.y * n : -99;
          if (hold) for (const dr of drums) if (hyp(hx0 - dr.cx, hy0 - dr.cy) < dr.r + 3) dr.spin = t;

          // Exterior Tron floor below WB (y=39..49)
          if (floorK === 'Perspective Grid') {
            for (let y = WB + 1; y < n; y++) {
              const dy = (y - WB) / (n - WB);
              const isH = (((Math.pow(dy, 0.58) * 3.8 - t * 1.5) % 1 + 1) % 1) < 0.22;
              if (isH) for (let x = 0; x < n; x++) d[y * n + x] = N1[1];
            }
            for (let gi = -5; gi <= 5; gi++) {
              for (let y = WB + 1; y < n; y++) {
                const dy = (y - WB) / (n - WB);
                const x = Math.round(25 + gi * (3.5 + dy * 12));
                if (x >= 0 && x < n) d[y * n + x] = N1[2];
              }
            }
          }

          // Zipping glowing data packets racing along the PCB conduit traces!
          const surgeBoost = (t - surgeT >= 0 && t - surgeT < 1.8) ? 2.1 : 1;
          for (const pk of packets) {
            const path = traces[pk.tr];
            if (!path || path.length < 2) continue;
            const head = Math.floor(((pk.off + t * pk.sp * surgeBoost) % 1) * path.length);
            const C = pk.alt ? N1 : N2;
            for (let q = 0; q < 4; q++) {
              const idx = (head - q + path.length) % path.length;
              const [px, py] = path[idx];
              d[py * n + px] = q === 0 ? C[3] : q === 1 ? C[2] : C[1];
            }
          }

          // Central pulsing CPU node for Hex Core
          if (topoK === 'Hex Core') {
            const pulse = (((t * 4) | 0) & 1);
            rect(g, 24, 22, 3, 3, pulse ? N2[3] : N2[2]);
            put(g, 25, 23, WHITE);
          }

          // Hard-light spinning wireframe Tron drums!
          for (let di = 0; di < drums.length; di++) {
            const dr = drums[di], { cx, cy, r } = dr, turbo = t - dr.spin < 3.2;
            const om = (turbo ? 8.5 : 2.6) * (di & 1 ? -1 : 1);
            for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
              if (x < 0 || x >= n || y < 0 || y >= n) continue;
              const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = hyp(dx, dy); if (rr > r) continue;
              if (rr > r - 0.95) { d[y * n + x] = turbo ? N2[3] : N1[2]; continue; }
              if (rr < 1.4) { d[y * n + x] = turbo ? WHITE : N2[3]; continue; }
              const ang = ((Math.atan2(dy, dx) + t * om + dr.ph) % TAU + TAU) % TAU;
              const midRing = Math.abs(rr - r * 0.55) < 0.72;
              const arc1 = ang < 1.35 || (ang > Math.PI && ang < Math.PI + 1.35);
              if (midRing && arc1) d[y * n + x] = ang < 0.35 || (ang > Math.PI && ang < Math.PI + 0.35) ? N2[3] : N2[2];
              else if (Math.abs(rr - r * 0.8) < 0.55 && !arc1) d[y * n + x] = N1[1];
              else d[y * n + x] = SIL[0];
            }
          }

          // Mirror Silicon crisp vertical neon reflection below WB
          if (floorK === 'Mirror Silicon') {
            for (let y = WB + 1; y < n; y++) {
              const k = y - WB, src = clamp(WB - 1 - k * 2, WT + 1, WB - 1);
              const fade = Math.max(0.12, 0.65 - k * 0.055);
              for (let x = W0; x <= W1; x++) {
                const sc = d[src * n + x];
                if (X.lum(sc) > 0.25) d[y * n + x] = addL(d[y * n + x], sc, fade);
              }
            }
          }

          // Tap high-voltage geometric diamond surge + hold live orthogonal hard-light PCB beam!
          const sa = t - surgeT;
          if (sa >= 0 && sa < 2.0) {
            const rad = Math.round(2 + sa * 8), fade = (1 - sa / 2.0) * 0.9;
            for (let k = -rad; k <= rad; k++) {
              const a = rad - Math.abs(k);
              for (const [px, py] of [[Math.round(surgeX) + k, Math.round(surgeY) - a], [Math.round(surgeX) + k, Math.round(surgeY) + a]]) {
                if (px >= 1 && px < n - 1 && py >= 1 && py < n - 1) d[py * n + px] = addL(d[py * n + px], (k & 1) ? N2[3] : N1[3], fade);
              }
            }
          }
          if (hold) {
            const ix = clamp(Math.round(hx0), 2, n - 3), iy = clamp(Math.round(hy0), 2, n - 3);
            // Live orthogonal L-shaped neon circuit conduit routed from center (25, 23) to cursor!
            for (let x = Math.min(25, ix); x <= Math.max(25, ix); x++) put(g, x, 23, N2[2]);
            for (let y = Math.min(23, iy); y <= Math.max(23, iy); y++) put(g, ix, y, N2[3]);
            softGlow(d, n, ix, iy, 5.5, N2[2], 0.45, true);
            put(g, ix, iy, WHITE);
          }
          if (flip) flipBuf(d, n);
          const sw = tw3(shop), sx = Math.floor((n - sw) / 2);
          text3((x, y) => { put(g, x, y + 1, N1[0]); put(g, x, y, N1[3]); }, shop, sx, 1);
        };
      }

      // ---------------- STANDARD LAUNDROMAT AT NIGHT ----------------
      const rf = rareOf(g, 'Laundromat at Night', 'Neon Heart Sign', 'Midnight Fox');
      T(g, 'Rare Find', rf.label);
      const lightK = T(g, 'Light', wchoose(R, g, 'Mint', [['Mint', 38], ['Warm', 24], ['Cold', 20], ['Pink', 13], ['Flicker', 5]]));
      const layK = T(g, 'Layout', wchoose(R, g, 'Stacked', [['Stacked', 40], ['Wide', 25], ['Corner', 20], ['Folding', 15]]));
      const washK = T(g, 'Wash', wchoose(R, g, 'Brights', [['Brights', 35], ['Pastels', 25], ['Whites', 22], ['Darks', 13], ['Quilts', 5]]));
      const visK = T(g, 'Visitor', wchoose(R, g, 'Reader', [['Reader', 40], ['Dozing', 22], ['Cat', 18], ['Empty', 12], ['Duo', 8]]));
      const weather = T(g, 'Weather', wchoose(R, g, 'Rain', [['Rain', 40], ['Clear', 25], ['Snow', 20], ['Steam', 15]]));
      const L = TUBES[lightK], WALL = pal(L.wall), EN = pal(L.en), TUBE = hx(L.tube), GLOW = hx(L.glow);
      const WC = WASH[washK].map(pal);
      const seed = R.int(1, 9999), flip = g.home ? (R(), false) : R() < 0.45;
      const shop = g.home ? (R(), 'LAUNDRY') : R.pick(SHOPS);
      const readerProp = g.home ? (R(), 'Book') : R.pick(['Book', 'Paper']);

      const FAC = pal(['#07060e', '#0d0b1a', '#151228', '#201b38', '#2e264c']);
      const PAVE = pal(['#070810', '#0c0e1c', '#13162c', '#1e2240']);
      const GLASS = pal(['#141e28', '#243442', '#3c5464']), INK = hx('#0a0812');
      // Brighter drum interior ramp so portholes sparkle cleanly at thumbnail size
      const DRUM = [shade(EN[0], 0.65), shade(EN[1], 0.78), shade(EN[2], 0.86), shade(EN[3], 0.92)];
      const SWEAT = pal(['#5a2418', '#9e4024', '#d86e38']), SWEAT2 = pal(['#24465a', '#38728c', '#5ca6c0']);
      const SKIN = pal(['#8a5040', '#d09070']), HAIR = hx('#2a1a1c'), JEANS = pal(['#1c2440', '#324270']);
      const NEON = pal(['#4a0a2a', '#d83076', '#ff74ac', '#ffd0e4']), PAGE = pal(['#a8a08c', '#f4eedc']), SNOWC = hx('#d6e0f4');
      const W0 = 2, W1 = layK === 'Corner' ? 36 : 47, WT = 7, WB = 39;
      const nW = layK === 'Wide' ? 3 : layK === 'Corner' ? 3 : (g.home ? (R(), 4) : R.pick([3, 4]));
      const dryers = layK === 'Stacked' || layK === 'Corner';
      const MW = layK === 'Wide' ? 11 : 9, MX0 = W1 - nW * MW;
      const DRY_CY = 15, WASH_CY = layK === 'Wide' ? 27.5 : 28.5, FLOOR = 36;

      // ---- Static shop background
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = (y % 3 === 2 || (x + ((y / 3) | 0) * 3) % 6 === 0) ? FAC[0] : FAC[1];
      rect(B, 0, 0, n, 6, FAC[0]); rect(B, 0, 6, n, 1, FAC[3]);
      if (weather === 'Snow') rect(B, 0, 6, n, 1, SNOWC);
      // Room walls & tiled floor
      for (let y = WT + 1; y < WB; y++) for (let x = W0; x <= W1; x++) {
        let c = y < WT + 3 ? WALL[3] : y < FLOOR ? ((x % 6 === 0 || y % 6 === 4) && y > 20 ? mix(WALL[1], WALL[2], 0.5) : y < 16 || (y === 16 && (x & 1)) ? WALL[3] : WALL[2]) : (((x >> 2) + (y >> 1)) & 1 ? WALL[1] : WALL[2]);
        if (y === FLOOR) c = WALL[1];
        bg[y * n + x] = c;
      }
      // Corner entrance door on the right when Layout === 'Corner'
      if (layK === 'Corner') {
        rect(B, 38, WT + 1, 10, WB - WT + 1, FAC[0]);
        rect(B, 39, WT + 2, 8, 17, mix(WALL[1], FAC[1], 0.45));
        rect(B, 40, WT + 19, 6, 12, FAC[2]); put(B, 40, WT + 18, hx('#e0c070')); // brass handle
        // Glowing pink-coral OPEN bar in the door glass
        rect(B, 40, WT + 6, 6, 3, NEON[1]); rect(B, 41, WT + 7, 4, 1, NEON[3]);
        K.glow(B, 43, WT + 7.5, 6, NEON[2], 3, 0.25);
      }
      // Notice board & wall clock over left wall
      const BX0 = W0 + 1;
      if (MX0 - BX0 >= 8) {
        rect(B, BX0 + 1, 11, 7, 5, WALL[1]); rect(B, BX0 + 2, 12, 2, 2, hx('#e8e4d0')); rect(B, BX0 + 5, 12, 2, 3, hx('#e8b0a0')); rect(B, BX0 + 3, 14, 2, 1, hx('#b0d0e8'));
      }
      if (MX0 - BX0 > 10) { K.ell(B, BX0 + 10, 12.5, 2, 2, EN[4]); put(B, BX0 + 9, 12, INK); put(B, BX0 + 9, 11, INK); }
      if (!dryers) {
        // Soap shelf & bright detergent boxes above single-row washers
        for (let x = MX0; x < W1; x++) { bg[17 * n + x] = WALL[0]; bg[16 * n + x] = WALL[1]; }
        for (let k = 0, x = MX0 + 1; x < W1 - 3; k++) {
          const w = 2 + ((K.hash(k, 7, seed) * 2) | 0), h = 3 + ((K.hash(k, 8, seed) * 3) | 0), c = WC[k % WC.length];
          rect(B, x, 16 - h, w, h, c[1]); rect(B, x, 16 - h, w, 1, mix(c[1], WHITE, 0.35));
          x += w + 1 + ((K.hash(k, 9, seed) * 3) | 0);
        }
      }
      // Machine cabinets & portholes
      const ports = [];
      for (let m = 0; m < nW; m++) {
        const x0 = MX0 + m * MW;
        if (dryers) {
          for (let y = WT + 2; y < 21; y++) for (let x = x0; x < x0 + MW; x++)
            bg[y * n + x] = x === x0 ? EN[1] : y === WT + 2 ? EN[4] : y < WT + 4 ? EN[2] : x === x0 + MW - 1 ? EN[2] : EN[3];
          rect(B, x0 + 2, WT + 3, 3, 1, EN[1]); put(B, x0 + 6, WT + 3, hx('#ff5a3a'));
          ports.push({ m, dry: true, cx: x0 + MW / 2 + 0.5, cy: DRY_CY, r: 3.7 });
        }
        const wTop = layK === 'Wide' ? 19 : 21;
        for (let y = wTop; y < FLOOR + 1; y++) for (let x = x0; x < x0 + MW; x++)
          bg[y * n + x] = x === x0 ? EN[1] : y === wTop ? EN[4] : y < wTop + 3 ? EN[2] : y >= FLOOR - 1 ? EN[1] : x === x0 + MW - 1 ? EN[2] : EN[3];
        rect(B, x0 + 2, wTop + 1, 2, 1, INK); put(B, x0 + MW - 3, wTop + 1, EN[0]);
        ports.push({ m, dry: false, cx: x0 + MW / 2 + 0.5, cy: WASH_CY, r: layK === 'Wide' ? 4.8 : 4.2 });
      }
      // Bench OR Folding Table with stacked laundry!
      if (layK === 'Folding') {
        for (let x = BX0; x < MX0 - 1; x++) { bg[27 * n + x] = hx('#a67244'); bg[28 * n + x] = hx('#6c482a'); }
        for (const lx of [BX0 + 1, MX0 - 3]) for (let y = 29; y < FLOOR + 1; y++) bg[y * n + lx] = hx('#3e2a1e');
        // Neatly folded warm laundry piles on the table
        rect(B, BX0 + 2, 24, 4, 3, WC[0][1]); rect(B, BX0 + 2, 24, 4, 1, mix(WC[0][1], WHITE, 0.3));
        rect(B, BX0 + 7, 25, 3, 2, WC[1][1]); rect(B, BX0 + 7, 23, 3, 2, WC[2][1]);
      } else if (MX0 - BX0 >= 6) {
        for (let x = BX0; x < MX0 - 1; x++) { bg[30 * n + x] = hx('#8a5a36'); bg[31 * n + x] = hx('#5a3a24'); }
        for (const lx of [BX0 + 1, MX0 - 3]) for (let y = 32; y < FLOOR + 1; y++) bg[y * n + lx] = hx('#3a2a20');
      }
      if (MX0 - BX0 >= 9) {
        rect(B, MX0 - 8, 33, 5, 4, hx('#c4b080')); rect(B, MX0 - 8, 33, 5, 1, hx('#e8d8a8'));
        rect(B, MX0 - 7, 32, 3, 1, WC[0][1]); put(B, MX0 - 4, 32, WC[1][1]);
      }
      // Window frame, sill, mullion, pavement spill
      for (let x = 0; x < n; x++) bg[WT * n + x] = FAC[2];
      for (let y = WT; y <= WB; y++) for (const x of [W0 - 1, W1 + 1]) if (x >= 0 && x < n) bg[y * n + x] = FAC[2];
      for (let x = 0; x < n; x++) { bg[WB * n + x] = weather === 'Snow' ? SNOWC : FAC[4]; bg[(WB + 1) * n + x] = FAC[2]; bg[(WB + 2) * n + x] = FAC[1]; }
      const MUL = Math.min(W1 - 2, MX0 + Math.floor(nW / 2) * MW - 1);
      for (let y = WT; y < WB; y++) bg[y * n + MUL] = FAC[2];
      const PV = WB + 3;
      for (let y = PV; y < n; y++) for (let x = 0; x < n; x++) {
        const k = y - PV, e = Math.abs(x + 0.5 - (W0 + W1 + 1) / 2) - (W1 - W0) / 2 - k * 1.2;
        let c = (k % 3 === 2 && (x + k) % 7 !== 0) ? PAVE[1] : PAVE[2];
        const mq = Math.abs(x + 0.5 - (MUL + 0.5 + (MUL + 0.5 - (W0 + W1 + 1) / 2) * k * 0.05)) < 0.9 + k * 0.15;
        if (e < 0 && !mq) c = addL(c, GLOW, weather === 'Rain' ? (k < 3 ? 0.16 : 0.08) : (k < 2 ? 0.22 : k < 4 ? 0.13 : k < 6 ? 0.08 : 0.04));
        else if (e < 2) c = addL(c, GLOW, 0.04);
        bg[y * n + x] = c;
      }
      // Fluorescent tubes
      for (const [a, b] of [[W0 + 3, Math.min(W1 - 2, W0 + 15)], [Math.min(W1 - 6, MX0 + 3), W1 - 2]]) {
        for (let x = a; x < b; x++) { put(B, x, WT + 1, TUBE); put(B, x, WT + 2, mix(WALL[4], TUBE, 0.5)); }
        K.glow(B, (a + b) / 2, WT + 2, 9, GLOW, 3, 0.2);
      }
      // Clothes bundles in each drum
      for (let k = 0; k < ports.length; k++) {
        const pt = ports[k];
        pt.items = Array.from({ length: pt.dry ? 4 : 3 + ((K.hash(k, 1, seed) * 2) | 0) }, (_, j) => ({
          c: WC[(K.hash(k, j, seed + 5) * WC.length) | 0],
          a: j / 3.4 * TAU + K.hash(k, j, seed) * 1.5,
          w: 2 + (K.hash(k, j + 9, seed) > 0.5 ? 1 : 0)
        }));
        pt.ph = K.hash(k, 4, seed) * 30; pt.per = 18 + K.hash(k, 5, seed) * 10;
        pt.idle = !g.home && K.hash(k, 6, seed) < 0.18; pt.spin = -99;
      }
      const drops = Array.from({ length: weather === 'Rain' ? 34 : weather === 'Snow' ? 28 : 0 }, () => ({ x: R(), y: R(), sp: R.range(0.75, 1.25) }));
      // Interactive trail of soap bubbles & wiped glass spots (ring buffer, zero allocation per frame)
      const trail = Array.from({ length: 18 }, () => ({ x: -9, y: -9, t: -9, r: 1 }));
      let trI = 0, wakeT = -9, tapN = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          tapN++;
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          let best = null, bd = 1e9;
          for (const pt of ports) { const dd = hyp(tx - pt.cx, ty - pt.cy); if (dd < bd) { bd = dd; best = pt; } }
          if (best && bd < 12) best.spin = t;
          else if (ports.length) ports[tapN % ports.length].spin = t;
          wakeT = t;
          for (let k = 0; k < 5; k++) {
            trail[trI] = { x: tx + (K.hash(tapN, k, 71) - 0.5) * 6, y: ty + (K.hash(tapN, k, 73) - 0.5) * 5, t, r: k & 1 ? 2 : 1 };
            trI = (trI + 1) % trail.length;
          }
        }
        const hold = g.input.down && g.input.inside;
        if (hold) {
          const hx0 = (flip ? 1 - g.input.x : g.input.x) * n, hy0 = g.input.y * n;
          for (const pt of ports) if (hyp(hx0 - pt.cx, hy0 - pt.cy) < 7) pt.spin = t;
          trail[trI] = { x: hx0, y: hy0, t, r: 2 }; trI = (trI + 1) % trail.length;
        }
        d.set(bg);
        // Flicker light subtle overhead pulse
        if (lightK === 'Flicker' && K.hash(1, (t * 8) | 0, seed) > 0.86) {
          for (let y = WT + 1; y < 20; y++) for (let x = W0; x <= MX0; x++) d[y * n + x] = shade(d[y * n + x], 0.82);
        }
        // ---- Round doors with tumbling clothes, brighter water & foam suds!
        for (const pt of ports) {
          const { cx, cy, r } = pt, ri = r - 0.9;
          const cyc = ((t + pt.ph) % pt.per) / pt.per;
          const turbo = t - pt.spin < 3.6;
          const spinning = (!pt.dry && cyc > 0.78 && cyc < 0.93) || turbo, still = pt.idle && !turbo;
          const om = turbo ? 12 : spinning ? 9 : pt.dry ? 2.2 : 1.6, water = !pt.dry && !spinning && cyc < 0.72;
          const vib = turbo ? ((((t * 18) | 0) & 1) ? 0.5 : -0.5) : 0;
          for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            const dx = x + 0.5 - (cx + vib), dy = y + 0.5 - cy, rr = hyp(dx, dy); if (rr > r) continue;
            let c;
            if (rr > ri) c = dy < -0.2 && dx < 0.6 ? EN[4] : dy > 0.6 ? EN[1] : EN[3];
            else {
              c = rr > ri - 0.8 ? DRUM[0] : dy < -1.1 ? DRUM[3] : rr > ri - 1.8 ? DRUM[1] : DRUM[2];
              if (water && dy > 0.9 - Math.sin(x * 1.3 + t * 3) * 0.5) c = mix(c, hx('#48a2e0'), 0.5);
            }
            d[y * n + x] = c;
          }
          if (spinning) {
            for (let k = 0; k < 10; k++) {
              const a = k / 10 * TAU + t * om, x = Math.round(cx + vib - 0.5 + Math.cos(a) * (ri - 0.9)), y = Math.round(cy - 0.5 + Math.sin(a) * (ri - 0.9));
              put(g, x, y, turbo && (k % 3 === 0) ? WHITE : pt.items[k % pt.items.length].c[1]);
            }
          } else for (const it of pt.items) {
            const a = it.a + (still ? 0 : t * om), x = cx - 0.5 + Math.cos(a) * (ri - 1.5), y = cy - 0.3 + Math.max(-0.4, Math.sin(a)) * (ri - 1.5) * 0.9 + 0.7;
            const x0 = Math.round(x - it.w / 2 + 0.5), y0 = Math.round(y - 0.5);
            for (let yy = y0; yy < y0 + 2; yy++) for (let xx = x0; xx < x0 + it.w; xx++)
              if (hyp(xx + 0.5 - cx, yy + 0.5 - cy) < ri - 0.4) put(g, xx, yy, yy === y0 ? it.c[1] : it.c[0]);
          }
          if (water || turbo) for (let k = 0; k < 4; k++) {
            const x = Math.round(cx - 2 + k * 1.3 + Math.sin(t * 2.5 + k) * 0.6), y = Math.round(cy + (turbo ? -1 + (k & 1) * 2 : 0.8));
            if (hyp(x + 0.5 - cx, y + 0.5 - cy) < ri - 0.4) put(g, x, y, mix(EN[4], WHITE, 0.55));
          }
          // Crisp glass glint
          put(g, Math.round(cx - 2), Math.round(cy - 2), WHITE);
          put(g, Math.round(cx - 1), Math.round(cy - 2), EN[4]);
          // Status indicator LED (safe emerald-mint, never #1afe49)
          const lx = Math.round(cx + 1.5), ly = pt.dry ? WT + 3 : (layK === 'Wide' ? 20 : 22);
          put(g, lx, ly, still ? hx('#ff5a3a') : turbo ? hx('#ffdc50') : ((t * 2) | 0) % 2 ? hx('#74f0a0') : hx('#38a864'));
        }

        // ---- Visitor cast inside the laundromat
        const woken = t - wakeT < 2.2;
        if (visK !== 'Empty' && MX0 - BX0 >= 6) {
          const x0 = BX0 + 1;
          if (visK === 'Cat') {
            // Curled ginger-and-cream laundromat cat on the bench (or top of washer), blinking & twitching tail!
            const cx = x0 + 2, cy = layK === 'Folding' ? 27 : 30;
            rect(g, cx, cy - 3, 5, 3, hx('#d87c38')); rect(g, cx + 1, cy - 2, 3, 1, hx('#f4d29c'));
            rect(g, cx + 3, cy - 5, 3, 2, hx('#d87c38')); put(g, cx + 3, cy - 6, hx('#d87c38')); put(g, cx + 5, cy - 6, hx('#d87c38'));
            if (woken || ((t * 0.6) | 0) % 4 !== 0) put(g, cx + 5, cy - 4, hx('#ffe878'));
            put(g, cx - 1, cy - 2 - (((t * (woken ? 6 : 2)) | 0) & 1), hx('#b85c24'));
          } else if (visK === 'Dozing') {
            // Sleepy visitor nodding over a steaming coffee cup
            const nod = woken ? 0 : (((t * 0.6) | 0) % 3 === 0 ? 2 : 1), hy = 21 + nod;
            rect(g, x0 + 1, hy, 4, 4, SKIN[1]); rect(g, x0 + 1, hy, 4, 1, HAIR); rect(g, x0 + 1, hy, 2, 3, HAIR);
            for (let y = 25; y < 30; y++) for (let x = x0; x < x0 + 5; x++) put(g, x, y, x === x0 ? SWEAT2[0] : SWEAT2[x === x0 + 4 ? 2 : 1]);
            rect(g, x0, 29, 7, 2, JEANS[1]); rect(g, x0 + 5, 31, 2, 5, JEANS[1]); rect(g, x0 + 5, 36, 3, 1, INK);
            // Steaming cup beside them on the bench
            rect(g, x0 + 6, 27, 2, 3, PAGE[1]); put(g, x0 + 6 + (((t * 2) | 0) & 1), 25 - (((t * 2) | 0) & 1), mix(WALL[4], WHITE, 0.5));
          } else {
            // Reader (or Duo with a second friend!)
            const look = woken || K.hash(3, (t / 3) | 0, seed) > 0.75 ? 1 : 0, turn = woken || K.hash(4, (t * 2) | 0, seed) > 0.92;
            const hy = (layK === 'Folding' ? 18 : 20) + (look ? 0 : 1);
            rect(g, x0 + 1, hy, 4, 4, SKIN[1]); rect(g, x0 + 1, hy, 4, 1, HAIR); rect(g, x0 + 1, hy, 2, 3, HAIR); put(g, x0 + 4, hy + 1 + (look ? 0 : 1), INK);
            for (let y = hy + 4; y < hy + 10; y++) for (let x = x0; x < x0 + 5; x++) put(g, x, y, x === x0 ? SWEAT[0] : SWEAT[x === x0 + 4 ? 2 : 1]);
            rect(g, x0 + 4, hy + 7, 3, 1, SWEAT[1]); put(g, x0 + 7, hy + 7, SKIN[1]);
            if (visK === 'Reader') {
              if (readerProp === 'Paper') { rect(g, x0 + 6, hy + 2, 4, 6, PAGE[1]); for (let y = hy + 3; y < hy + 7; y += 2) rect(g, x0 + 7, y, 2, 1, PAGE[0]); }
              else { rect(g, x0 + 6, hy + 4, 4, 4, PAGE[1]); for (let y = hy + 4; y < hy + 8; y++) put(g, x0 + 8, y, PAGE[0]); rect(g, x0 + 6, hy + 8, 4, 1, SWEAT[0]); if (turn) rect(g, x0 + 9, hy + 3, 2, 3, PAGE[1]); }
            }
            if (layK !== 'Folding') { rect(g, x0, 29, 7, 2, JEANS[1]); rect(g, x0 + 5, 31, 2, 5, JEANS[1]); rect(g, x0 + 5, 36, 3, 1, INK); }
            if (visK === 'Duo' && MX0 - BX0 >= 12) {
              const x2 = x0 + 7, h2 = 21 + (((t * 1.2) | 0) & 1);
              rect(g, x2, h2, 3, 3, SKIN[1]); rect(g, x2, h2, 3, 1, HAIR);
              rect(g, x2, 24, 4, 6, SWEAT2[1]); rect(g, x2 - 1, 29, 5, 2, JEANS[0]); rect(g, x2 - 1, 31, 2, 5, JEANS[0]);
            }
          }
        }

        // ---- Window glass glints, condensation steam, and rain/snow
        for (let y = WT + 1; y < WB; y++) for (const s of [6, 22]) {
          const x = Math.round(W0 + s + (WB - y) * 0.7);
          if (x >= W0 && x <= W1) { const i = y * n + x; d[i] = addL(d[i], hx('#202830'), 1); if (x + 1 <= W1) d[i + 1] = addL(d[i + 1], hx('#141a20'), 1); }
        }
        if (weather === 'Steam') {
          // Soft misty condensation corners & warm dryer vent puffs outside
          for (let y = WT + 1; y < WT + 11; y++) for (let x = W0; x <= W1; x++) {
            const corner = Math.max(0, 1 - hyp((x - W0) / 11, (y - WT) / 9)) + Math.max(0, 1 - hyp((W1 - x) / 11, (y - WT) / 9));
            if (corner > 0.2) d[y * n + x] = mix(d[y * n + x], EN[4], Math.min(0.45, corner * 0.45));
          }
          for (let k = 0; k < 5; k++) {
            const sy = 10 - ((t * 3 + k * 2.4) % 9), sx = W0 + 4 + k * 3 + Math.sin(t + k) * 1.5;
            softGlow(d, n, sx, sy, 3.5, EN[3], 0.22);
          }
        }
        if (weather === 'Rain') {
          for (let k = 0; k < 14; k++) {
            const x = W0 + Math.floor(K.hash(k, 1, seed) * (W1 - W0)), sp = 2 + K.hash(k, 2, seed) * 3;
            const y = WT + 1 + ((K.hash(k, 3, seed) * 40 + t * sp) % (WB - WT - 1));
            for (let q = 0; q < 2; q++) { const yy = Math.floor(y) - q; if (yy > WT) { const i = yy * n + x; d[i] = q ? mix(d[i], GLASS[1], 0.25) : mix(d[i], GLASS[2], 0.45); } }
          }
          // Wet upside-down pavement reflection
          for (let y = PV; y < n; y++) {
            const k = y - PV, src = WB - 2 - Math.round(k * 1.6), a = 0.62 - k * 0.06, wob = k > 1 ? Math.round(Math.sin(y * 1.9 + t * 2.5) * 0.6) : 0;
            if ((k + Math.floor(t * 2)) % 4 === 3) continue;
            for (let x = 0; x < n; x++) { const i = y * n + x, sx = clamp(x + wob, 0, n - 1); d[i] = mix(d[i], shade(d[src * n + sx], 0.9), a); }
          }
          rain(g, drops, t, 30, -0.2, hx('#3a3e66'), mix(GLOW, WHITE, 0.4), 2);
        } else if (weather === 'Snow') {
          for (const r of drops) {
            const y = ((r.y * (n + 6) + t * 9 * r.sp) % (n + 6)) - 3;
            const x = (((r.x * n + Math.sin(t * 2 + r.y * 9) * 1.5) % n) + n) % n;
            const yy = Math.round(y), xx = Math.round(x);
            if (yy >= 0 && yy < n && xx >= 0 && xx < n) d[yy * n + xx] = mix(d[yy * n + xx], SNOWC, 0.72);
          }
        }
        // Interactive floating soap bubbles & warm wiped glass sheen (persists 2.5s!)
        for (const b of trail) {
          const age = t - b.t;
          if (age < 0 || age > 2.5) continue;
          const bx = Math.round(b.x + Math.sin(age * 4 + b.y) * 1.4), by = Math.round(b.y - age * 4.5);
          if (bx >= 1 && bx < n - 1 && by >= 1 && by < n - 1) {
            d[by * n + bx] = mix(d[by * n + bx], WHITE, (1 - age / 2.5) * 0.85);
            if (b.r > 1) {
              d[by * n + bx + 1] = addL(d[by * n + bx + 1], GLOW, (1 - age / 2.5) * 0.5);
              d[(by + 1) * n + bx] = addL(d[(by + 1) * n + bx], NEON[2], (1 - age / 2.5) * 0.45);
            }
          }
        }
        if (hold) softGlow(d, n, (flip ? 1 - g.input.x : g.input.x) * n, g.input.y * n, 5.5, GLOW, 0.3);

        if (flip) flipBuf(d, n);
        const sw = tw3(shop), sx = Math.floor((n - sw) / 2);
        text3((x, y) => put(g, x, y, mix(TUBE, GLOW, 0.3)), shop, sx, 1);
        // Sub-legendary Rare Find overlays for Laundromat at Night
        if (rf.tier === 1) {
          // Rare · Neon Heart Sign glowing brightly in the upper window pane!
          const hx0 = flip ? 9 : n - 10, hy0 = 13;
          const pulse = Math.sin(t * 5.5) > -0.3;
          const nP = pulse ? hx('#ff5694') : hx('#b8285c'), nC = pulse ? hx('#ffbcd6') : hx('#d86a92');
          softGlow(d, n, hx0, hy0, 6, nP, pulse ? 0.38 : 0.2, true);
          put(g, hx0 - 2, hy0 - 1, nP); put(g, hx0 - 1, hy0 - 2, nC); put(g, hx0 + 1, hy0 - 2, nC); put(g, hx0 + 2, hy0 - 1, nP);
          put(g, hx0 - 2, hy0, nP); put(g, hx0 - 1, hy0, nC); put(g, hx0, hy0 - 1, nP); put(g, hx0 + 1, hy0, nC); put(g, hx0 + 2, hy0, nP);
          put(g, hx0 - 1, hy0 + 1, nP); put(g, hx0, hy0 + 1, WHITE); put(g, hx0 + 1, hy0 + 1, nP);
          put(g, hx0, hy0 + 2, nP);
        } else if (rf.tier === 2) {
          // Secret · Midnight Fox trotting along the glowing pavement outside the laundromat window!
          const u = (t * 0.14) % 1;
          const fx0 = Math.round(5 + (n - 11) * (u < 0.5 ? u * 2 : (1 - u) * 2));
          const dir = u < 0.5 ? 1 : -1;
          const fy0 = n - 4, step = ((t * 7) | 0) & 1;
          const f0 = hx('#a83c18'), f1 = hx('#e46a26'), f2 = hx('#f8a04c'), fDk = hx('#1c141c');
          // Fluffy tail with white tip + body + pointed ears
          put(g, fx0 - dir * 3, fy0 - 1, f1); put(g, fx0 - dir * 4, fy0 - 2, WHITE);
          rect(g, fx0 - 2, fy0 - 2, 5, 2, f1); put(g, fx0, fy0 - 2, f2);
          put(g, fx0 + dir * 2, fy0 - 3, f1); put(g, fx0 + dir * 3, fy0 - 3, f2); put(g, fx0 + dir * 4, fy0 - 3, fDk);
          put(g, fx0 + dir * 2, fy0 - 4, f0); put(g, fx0 + dir * 3, fy0 - 4, f1);
          put(g, fx0 + dir * 2, fy0 - 3, hx('#ffe668')); // eye glint
          put(g, fx0 - dir, fy0 + step, fDk); put(g, fx0 + dir, fy0 + (1 - step), fDk);
        }
      };
    },
  });

  // ================================================================== 3. Drive-in Screen
  const FILMS = {
    Sunset: {
      pal: { sky: ['#3a1a5a', '#6e2468', '#b23a62', '#e8644e', '#fca04e', '#ffd47c'], sea: ['#1c1846', '#2a2560', '#3c3274'], sun: ['#ffc860', '#fff2b8'], ink: '#1a0c1e' },
      shots: t => [{ fx: 0.5, fy: 0.27, z: 1 }, { fx: boatX(t), fy: 0.27, z: 2.2 }],
      prep: t => ({ t, sunY: 0.2 + 0.1 * (0.5 - 0.5 * Math.cos(t * TAU / 40)), bx: boatX(t), ph: Math.floor(t * 3) }),
      at(X, Y, S, P) {
        const H = 0.33, sunY = S.sunY, sx = 0.5, sr = 0.075, bx = S.bx, sd = hyp(X - sx, Y - sunY), hy = Y - H;
        if (hy > -0.022 && hy < 0.006 && Math.abs(X - bx) < 0.05 + hy * 0.9) return P.ink;
        if (hy <= -0.022 && hy > -0.14 && X > bx - 0.005 && X < bx + 0.003 + (hy + 0.14) * 0.36) return P.ink;
        if (hy <= -0.022 && hy > -0.1 && X < bx - 0.008 && X > bx - 0.008 - (hy + 0.1) * 0.25) return P.ink;
        if (Y < H) { if (sd < sr) return sd < sr * 0.6 ? P.sun[1] : P.sun[0]; return P.sky[clamp(Math.floor((Y / H + (sd < sr * 1.8 ? 0.16 : 0)) * 5.6), 0, 5)]; }
        const k = (Y - H) / 0.22, row = Math.floor((Y - H) * 60);
        if (Math.abs(X - sx) < sr * (0.9 - k * 0.5) && (row + S.ph) % 3 !== 2 && sunY < H) return k < 0.3 ? P.sun[0] : P.sky[4];
        return P.sea[k < 0.25 ? 2 : k < 0.6 ? 1 : 0];
      },
    },
    Balloon: {
      pal: { sky: ['#4a8ad8', '#6aa6e6', '#90c2ef', '#bcdcf4'], hill: ['#2e7a3e', '#4a9c48', '#7cc05a'], cloud: ['#d6e4f2', '#ffffff'], bal: ['#b8282c', '#e84a3a', '#ffd04a', '#fff0b0'], ink: '#3a2418' },
      shots: t => { const b = balloonAt(t); return [{ fx: 0.5, fy: 0.27, z: 1 }, { fx: b[0], fy: b[1] + 0.03, z: 2.1 }]; },
      prep: t => ({ b: balloonAt(t), cl: [0, 1, 2].map(k => [((k * 0.41 + t * 0.012) % 1.4) - 0.2, 0.08 + k * 0.07]) }),
      col: X => [0.4 + 0.035 * Math.sin(X * 9 + 1), 0.46 + 0.03 * Math.sin(X * 6 + 4)],
      at(X, Y, S, P, C) {
        const [bx, by] = S.b, r = 0.085, dx = X - bx, dy = Y - by;
        if (hyp(dx, dy * 1.05) < r && dy < r * 0.7) { const s = Math.floor((dx / r + 1) * 3.5); return dx < -r * 0.45 && dy < -r * 0.2 ? P.bal[3] : s % 2 ? P.bal[2] : P.bal[1]; }
        if (dy > r * 0.5 && dy < r * 1.15 && Math.abs(dx) < r * 0.55 * (1 - (dy - r * 0.5) / (r * 0.8)) + 0.012 && Math.abs(dx) > r * 0.55 * (1 - (dy - r * 0.5) / (r * 0.8)) - 0.012) return P.ink;
        if (dy >= r * 1.15 && dy < r * 1.55 && Math.abs(dx) < r * 0.3) return P.ink;
        const h1 = C ? C[0] : 0.4 + 0.035 * Math.sin(X * 9 + 1), h2 = C ? C[1] : 0.46 + 0.03 * Math.sin(X * 6 + 4);
        if (Y > h2) return P.hill[0];
        if (Y > h1) return Y < h1 + 0.015 ? P.hill[2] : P.hill[1];
        for (let k = 0; k < 3; k++) { const cx = S.cl[k][0], cy = S.cl[k][1]; if (hyp((X - cx) * 0.6, Y - cy) < 0.035 || hyp((X - cx - 0.04) * 0.6, Y - cy + 0.02) < 0.03) return Y > cy + 0.01 ? P.cloud[0] : P.cloud[1]; }
        return P.sky[clamp(Math.floor(Y / 0.4 * 4), 0, 3)];
      },
    },
    Island: {
      pal: { sky: ['#2aa0c8', '#56bcd8', '#8ad4e2', '#c2ecee'], sea: ['#1a6aa0', '#2088b4', '#3aa8c8'], sand: ['#d8b468', '#f4dc94'], leaf: ['#1e6a34', '#3a9a44'], trunk: '#7a4a24', sun: ['#ffe27a', '#fff8d0'], ink: '#24303c' },
      shots: t => [{ fx: 0.5, fy: 0.27, z: 1 }, { fx: 0.5, fy: 0.24, z: 2 }],
      prep: t => {
        const sway = Math.sin(t * 1.3) * 0.008, tx = 0.53 + sway;
        return { sway, leaves: [0, 1, 2, 3, 4].map(k => { const a = -Math.PI + k * Math.PI / 4 + Math.sin(t * 1.3 + k) * 0.06; return [tx + Math.cos(a) * 0.06, 0.15 + Math.sin(a) * 0.035 + 0.015]; }), gx: 0.2 + 0.12 * Math.sin(t * 0.3), gy: 0.1 + 0.02 * Math.sin(t * 0.7), flap: Math.sin(t * 6) > 0 ? 1 : -1, ph: Math.floor(t * 2) };
      },
      at(X, Y, S, P) {
        const H = 0.34, ix = 0.5, sway = S.sway, sd = hyp(X - 0.82, Y - 0.08), ty0 = H - 0.01, ty1 = 0.15;
        if (Y > ty1 && Y < ty0) { const v = (ty0 - Y) / (ty0 - ty1), cx = ix + 0.03 * v * v + sway * v; if (Math.abs(X - cx) < 0.012) return P.trunk; }
        if (Y < 0.22 && Y > 0.1) for (let k = 0; k < 5; k++) { const lx = S.leaves[k][0], ly = S.leaves[k][1]; if (hyp((X - lx) / 1.8, Y - ly) < 0.017) return k % 2 ? P.leaf[1] : P.leaf[0]; }
        const gx = S.gx, gy = S.gy, gdx = X - gx;
        if (Math.abs(gdx) < 0.03 && Math.abs(Y - gy - Math.abs(gdx) * 0.5 * S.flap) < 0.006) return P.ink;
        if (Y < H) { if (sd < 0.05) return sd < 0.03 ? P.sun[1] : P.sun[0]; return P.sky[clamp(Math.floor(Y / H * 4), 0, 3)]; }
        const id = hyp((X - ix) / 2.6, (Y - H) * 1.3);
        if (id < 0.05 && Y < H + 0.03) return Y < H + 0.01 ? P.sand[1] : P.sand[0];
        const k = (Y - H) / 0.2, row = Math.floor((Y - H) * 60);
        if ((row + S.ph + Math.floor(X * 9)) % 7 === 0) return P.sea[2];
        return P.sea[k < 0.35 ? 1 : 0];
      },
    },
    Space: {
      pal: { bg: ['#0e1234', '#161e4e', '#242c6e'], plan: ['#c4483a', '#e87c4a', '#ffd27a'], ring: ['#78c8e8', '#d2f4ff'], ship: ['#d8e0ee', '#ff5442', '#ffdc58'], star: '#eef4ff' },
      shots: t => { const rx = ((t * 0.035 + 0.2) % 1.3) - 0.15; return [{ fx: 0.5, fy: 0.27, z: 1 }, { fx: clamp(rx, 0.25, 0.75), fy: 0.23, z: 2.0 }]; },
      prep: t => ({ rx: ((t * 0.035 + 0.2) % 1.3) - 0.15, ry: 0.22 + Math.sin(t * 1.4) * 0.025, fl: ((t * 10) | 0) & 1 }),
      at(X, Y, S, P) {
        const dx = X - S.rx, dy = Y - S.ry;
        // Retro rocket streaking left-to-right with flame jet
        if (dx > -0.055 && dx < 0.055 && Math.abs(dy) < 0.024 * (1 - Math.max(0, dx) / 0.065)) return dx > 0.02 ? P.ship[1] : P.ship[0];
        if (dx <= -0.055 && dx > -0.11 - S.fl * 0.02 && Math.abs(dy) < 0.016) return dx > -0.08 ? P.ship[2] : P.ship[1];
        // Ringed planet
        const px = 0.68, py = 0.3, pd = hyp(X - px, Y - py);
        const rx = (X - px) * 0.9 + (Y - py) * 0.4, ry = -(X - px) * 0.4 + (Y - py) * 0.9;
        const onRing = Math.abs(ry) < 0.022 && Math.abs(rx) > 0.08 && Math.abs(rx) < 0.18;
        if (onRing && Y > py) return P.ring[1];
        if (pd < 0.095) return (X - px) + (Y - py) < -0.03 ? P.plan[2] : (X - px) + (Y - py) < 0.03 ? P.plan[1] : P.plan[0];
        if (onRing) return P.ring[0];
        if (K.hash(Math.floor(X * 42), Math.floor(Y * 42), 91) > 0.96) return P.star;
        return P.bg[clamp(Math.floor(Y * 5), 0, 2)];
      },
    },
    Western: {
      pal: { sky: ['#5a1c38', '#a0343a', '#e06636', '#f8a846', '#ffe082'], mesa: ['#2a1020', '#481c2c', '#742e38'], dust: ['#9e462e', '#d07642'], sun: ['#ffd464', '#fff4c4'] },
      shots: t => [{ fx: 0.5, fy: 0.27, z: 1 }, { fx: 0.55, fy: 0.3, z: 2.0 }],
      prep: t => ({ twx: ((t * 0.04) % 1.2) - 0.1, rot: Math.floor(t * 5) }),
      at(X, Y, S, P) {
        const H = 0.37, sd = hyp(X - 0.52, Y - 0.24);
        // Saguaro cactus silhouette on right ridge (clear trunk + curved arms)
        if (Y > 0.19 && Y < H && Math.abs(X - 0.78) < 0.018) return P.mesa[0];
        if (Y > 0.23 && Y < 0.30 && (Math.abs(X - 0.735) < 0.014 || Math.abs(X - 0.825) < 0.014)) return P.mesa[0];
        if (Y >= 0.28 && Y < 0.31 && X > 0.73 && X < 0.83) return P.mesa[0];
        // Rolling tumbleweed
        if (hyp(X - S.twx, Y - (H + 0.02)) < 0.022) return P.mesa[1];
        // Flat-topped canyon mesas
        const m1 = (X > 0.12 && X < 0.38) ? 0.24 : (X > 0.38 && X < 0.44) ? 0.24 + (X - 0.38) * 2 : H;
        if (Y > m1 && Y < H) return Y < m1 + 0.02 ? P.mesa[2] : P.mesa[1];
        if (Y >= H) return (Y - H) < 0.04 ? P.dust[1] : P.dust[0];
        if (sd < 0.07) return sd < 0.04 ? P.sun[1] : P.sun[0];
        return P.sky[clamp(Math.floor(Y / H * 5), 0, 4)];
      },
    },
  };
  const FILM_NAMES = Object.keys(FILMS);
  function boatX(t) { return ((t * 0.018 + 0.42) % 1.3) - 0.15; }
  function balloonAt(t) { return [0.32 + 0.3 * ((t * 0.01) % 1), 0.24 - 0.08 * ((t * 0.01) % 1) + 0.012 * Math.sin(t * 0.9)]; }
  const PAINT = {
    teal: ['#0e2a30', '#1c4a50', '#2e6a6e', '#4e9290'],
    cream: ['#2a2626', '#4e4640', '#7a6c5c', '#a6947a'],
    cherry: ['#2a0c14', '#4e1620', '#78242c', '#a0403a'],
    mint: ['#12281e', '#22443a', '#36665a', '#5a9282'],
    lilac: ['#1e1630', '#36284e', '#544070', '#7a6496'],
    sky: ['#101c34', '#1c3054', '#2e4c7a', '#4a6ea0'],
  };

  add({
    name: 'Drive-in Screen', countTraits: ["Sky","View","Crowd","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the screen to switch films, cars to flash headlights, or sky for shooting stars; drag to sweep a projector beam.',
    recipe: 'A drive-in cinema under stars, meteors, or fireflies: near cars, convertibles, or pickup trucks facing a glowing outdoor screen playing Sunset, Balloon, Island, Space, or Western reels that cut in close, with flickering screen light along the roofs and a warm snack or popcorn hut. Tap the screen to cut reels, cars to flash headlights, or the sky for shooting stars; drag to sweep a projector beam. In homage to the Second Feature collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Drive-in Screen', ['Silver Nitrate', 'Synthwave Horizon', 'Earthrise Cinema']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---------------- LEGENDARY 0: SILVER NITRATE ----------------
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const stockK = T(g, 'Stock', wpick(LR, [['Warm Sepia', 38], ['Silver Gelatin', 34], ['Tinted Amber', 28]]));
        const reelK = T(g, 'Reel', wpick(LR, [['Moon Rocket', 36], ['Lighthouse', 34], ['Steam Train', 30]]));
        const wearK = T(g, 'Wear', wpick(LR, [['Archive Clean', 36], ['Dust & Scratches', 34], ['Double Frame', 30]]));
        const seed = LR.int(1, 9999);
        const STK = {
          'Warm Sepia': ['#120c08', '#22170f', '#3c2a1b', '#684c32', '#a27e54', '#d8ba8c', '#fff2d2'],
          'Silver Gelatin': ['#0b0e16', '#161b26', '#283040', '#485266', '#7c869a', '#bac4d4', '#f2f6ff'],
          'Tinted Amber': ['#160e06', '#2c1c0a', '#4e3212', '#82561c', '#bc822a', '#eebc58', '#fff4b8'],
        }[stockK].map(hx);
        const SX0 = 9, SW = 32, SY0 = 4, SH = 19, HZ = 28;
        const bg = new Uint32Array(n * n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (x < 5 || x >= n - 5) { bg[y * n + x] = STK[0]; continue; } // 35mm film margins
          if (y < HZ) bg[y * n + x] = STK[y < 14 ? 1 : 2];
          else bg[y * n + x] = STK[y < 36 ? 1 : 0];
        }
        // Screen frame & stilts inside the film frame
        for (const lx of [SX0 + 4, SX0 + SW - 5]) for (let y = SY0 + SH; y < HZ + 2; y++) bg[y * n + lx] = STK[0];
        for (let y = SY0; y < SY0 + SH; y++) for (let x = SX0; x < SX0 + SW; x++)
          bg[y * n + x] = (y === SY0 || y === SY0 + SH - 1 || x === SX0 || x === SX0 + SW - 1) ? STK[4] : STK[0];

        let spliceT = -9, crankOff = 0, tapN = 0;
        return (t) => {
          for (const tp of g.input.taps()) { tapN++; spliceT = t; crankOff += 2.2; }
          const hold = g.input.down && g.input.inside;
          const ts = t + crankOff + (hold ? g.input.x * 4 : 0);
          d.set(bg);
          // Scrolling 35mm sprocket holes along left & right film rails!
          const spOff = Math.floor(ts * 12) % 6;
          for (let y = 0; y < n; y++) {
            const hole = ((y + spOff) % 6) < 3;
            if (hole) {
              for (const sx of [1, 2, n - 3, n - 2]) d[y * n + sx] = STK[5];
            }
          }
          // Double Frame horizontal splice bar drift
          if (wearK === 'Double Frame') {
            const barY = (Math.floor(ts * 2.5) % n);
            if (barY > 1 && barY < n - 2) for (let x = 5; x < n - 5; x++) d[barY * n + x] = STK[0];
          }
          // Carbon-arc projector beam cone slicing from top-left to the screen
          const fl = K.hash((ts * 14) | 0, 3, seed) > 0.8 ? 0.78 : 1;
          for (let y = 2; y < SY0 + SH; y++) for (let x = 6; x < SX0 + SW; x++) {
            if (x >= SX0 && y >= SY0) continue;
            const beamY = 2 + (x - 5) * 0.4;
            if (Math.abs(y - beamY) < 2 + (x - 5) * 0.25) d[y * n + x] = addL(d[y * n + x], STK[4], 0.16 * fl);
          }
          // Silent-era monochrome reel on the screen!
          const FX0 = SX0 + 1, FY0 = SY0 + 1, FW = SW - 2, FH = SH - 2;
          for (let py = 0; py < FH; py++) for (let px = 0; px < FW; px++) {
            let v = 1;
            const u = px / FW, w = py / FH;
            if (reelK === 'Moon Rocket') {
              const md = hyp(u - 0.74, w - 0.36);
              if (md < 0.24 && hyp(u - 0.82, w - 0.30) > 0.2) v = 6; // luminous crescent moon
              if (K.hash(px, py, seed + 5) > 0.965) v = 5;
              const rx = ((ts * 0.22 + 0.35) % 1.2) - 0.15, ry = 0.62 - rx * 0.28;
              if (Math.abs(u - rx) < 0.11 && Math.abs(w - ry) < 0.075 * (1 - Math.max(0, u - rx) / 0.12)) v = 5;
              if (u < rx - 0.09 && u > rx - 0.21 && Math.abs(w - ry) < 0.045) v = 6;
            } else if (reelK === 'Lighthouse') {
              const beamAng = Math.sin(ts * 1.4) * 0.4;
              const ang = Math.atan2(w - 0.32, u - 0.3);
              if (w > 0.72) v = ((py + ((ts * 4) | 0)) & 1) ? 3 : 2;
              else if (Math.abs(u - 0.28) < 0.06 && w > 0.25) v = 1;
              else if (u > 0.28 && Math.abs(ang - beamAng) < 0.2) v = 6;
              else v = 2;
            } else {
              // Steam Train puffing across a viaduct!
              const tx = ((ts * 0.15) % 1.3) - 0.15;
              if (w > 0.66) v = ((px % 6) < 2) ? 1 : 3;
              else if (u > tx - 0.25 && u < tx + 0.12 && w > 0.46) v = 1;
              else if (u < tx + 0.1 && u > tx - 0.3 && w > 0.2 && w < 0.46 && hyp((u - (tx + 0.04 - (0.46 - w) * 0.6)) * 2, w - 0.32) < 0.14) v = 6;
              else v = 4;
            }
            if (fl < 1) v = Math.max(0, v - 1);
            d[(FY0 + py) * n + FX0 + px] = STK[v];
          }
          // Classic monochrome cars facing the screen (rounded cabin & shoulders against glowing rear window)
          for (const cx of [16, 33]) {
            const x0 = cx - 7, roof = 34;
            rect(g, x0 + 3, roof, 8, 1, STK[6]);
            rect(g, x0 + 2, roof + 1, 10, 5, STK[2]);
            rect(g, x0 + 3, roof + 2, 8, 4, STK[5]);
            // Two silhouettes with head + shoulders resting on window sill
            put(g, x0 + 5, roof + 3, STK[0]); rect(g, x0 + 4, roof + 4, 3, 2, STK[0]);
            put(g, x0 + 8, roof + 3, STK[0]); rect(g, x0 + 7, roof + 4, 3, 2, STK[0]);
            rect(g, x0 + 1, roof + 6, 12, 1, STK[4]);
            rect(g, x0, roof + 7, 14, 5, STK[3]);
            rect(g, x0 + 1, roof + 9, 2, 2, STK[6]); rect(g, x0 + 11, roof + 9, 2, 2, STK[6]);
            rect(g, x0 + 5, roof + 10, 4, 1, STK[4]);
            rect(g, x0 + 1, roof + 12, 3, 2, STK[0]); rect(g, x0 + 10, roof + 12, 3, 2, STK[0]);
          }
          // Authentic vertical nitrate scratches & grain
          const scCount = wearK === 'Dust & Scratches' ? 4 : 1;
          for (let k = 0; k < scCount; k++) {
            if (K.hash((ts * 10) | 0, k + 9, seed) > 0.65) {
              const sx = 6 + ((K.hash((ts * 10) | 0, k + 21, seed) * (n - 12)) | 0);
              for (let y = 2; y < n - 2; y++) d[y * n + sx] = mix(d[y * n + sx], STK[6], 0.35);
            }
          }
          // Tap carbon-arc splice flash & hold beam
          const sa = t - spliceT;
          if (sa >= 0 && sa < 1.8) {
            const f = Math.max(0, 1 - sa / 1.8);
            softGlow(d, n, 25, 14, 18 * f + 4, STK[6], 0.45 * f);
          }
          if (hold) softGlow(d, n, g.input.x * n, g.input.y * n, 9, STK[6], 0.38);
        };
      }

      // ---------------- LEGENDARY 1: SYNTHWAVE HORIZON ----------------
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const palK = T(g, 'Palette', wpick(LR, [['Outrun Magenta', 38], ['Laser Sunset', 32], ['Cyber Cyan', 30]]));
        const gridK = T(g, 'Grid', wpick(LR, [['Laser Grid', 36], ['Chrome Floor', 34], ['Twin Sun', 30]]));
        const progK = T(g, 'Program', wpick(LR, [['Vector Canyon', 36], ['Star Tunnel', 34], ['Pulse Wave', 30]]));
        const seed = LR.int(1, 9999);
        const SYN = {
          'Outrun Magenta': { sky: ['#09061e', '#1a0a38', '#3c105a', '#7c1a72', '#c83482'], grid: '#38e8ff', grid2: '#ff3ca4', sun: ['#ff4488', '#ff9838', '#ffe458'], car: ['#140a2c', '#2a1654', '#ff3ca4', '#38e8ff'] },
          'Laser Sunset': { sky: ['#12061c', '#2a0c2e', '#58163e', '#9c2642', '#e0523c'], grid: '#ffbe38', grid2: '#ff4874', sun: ['#ff3858', '#ff8c28', '#fff078'], car: ['#1c0a24', '#3c1640', '#ffbe38', '#ff4874'] },
          'Cyber Cyan': { sky: ['#050c22', '#0b183e', '#142a62', '#1e4288', '#3668b4'], grid: '#46f0ff', grid2: '#ff6496', sun: ['#ff5884', '#ff9e64', '#ffe894'], car: ['#0c122e', '#1a2858', '#46f0ff', '#ff6496'] },
        }[palK];
        const SKY = pal(SYN.sky), G1 = hx(SYN.grid), G2 = hx(SYN.grid2), SUN = pal(SYN.sun), CAR = pal(SYN.car), INK = hx('#080518');
        const SX0 = 7, SW = 36, SY0 = 4, SH = 19, HZ = 28;
        const bg = new Uint32Array(n * n), B = { n, d: bg };
        K.bands(B, 0, HZ, SKY);
        // Striped retro sun(s) peeking behind the screen & jagged neon mountains
        const drawSun = (cx, cy, r) => {
          for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            if (x < 0 || x >= n || y < 0 || y >= HZ) continue;
            if (hyp(x - cx, y - cy) > r) continue;
            if (y > cy + 1 && (y & 1)) continue; // classic sliced sun bars
            bg[y * n + x] = y < cy - 2 ? SUN[2] : y < cy + 2 ? SUN[1] : SUN[0];
          }
        };
        if (gridK === 'Twin Sun') { drawSun(10, 16, 7); drawSun(41, 13, 5); }
        else drawSun(25, 19, 11);
        for (let x = 0; x < n; x++) {
          const mh = HZ - 2 - Math.abs(((x * 3 + seed) % 14) - 7);
          for (let y = mh; y < HZ; y++) bg[y * n + x] = y === mh ? G2 : INK;
        }
        // Receding perspective neon floor pre-base
        for (let y = HZ; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = INK;
        // Screen neon frame & legs
        for (const lx of [SX0 + 4, SX0 + SW - 5]) for (let y = SY0 + SH; y < HZ + 1; y++) bg[y * n + lx] = G2;
        for (let y = SY0; y < SY0 + SH; y++) for (let x = SX0; x < SX0 + SW; x++)
          bg[y * n + x] = (y === SY0 || y === SY0 + SH - 1 || x === SX0 || x === SX0 + SW - 1) ? G1 : INK;

        let pulseT = -9, progOff = 0;
        const PROGS = ['Vector Canyon', 'Star Tunnel', 'Pulse Wave'];
        const baseProg = PROGS.indexOf(progK);
        return (t) => {
          for (const tp of g.input.taps()) { pulseT = t; progOff = (progOff + 1) % 3; }
          d.set(bg);
          const hold = g.input.down && g.input.inside;
          const vpX = hold ? g.input.x * n : 25;
          // Crisp receding perspective Outrun grid floor (clean straight radials + depth-spaced horizontals!)
          const pa = t - pulseT, pulseY = (pa >= 0 && pa < 2.2) ? n - 1 - Math.round((pa / 2.2) * (n - HZ)) : -9;
          for (let y = HZ; y < n; y++) {
            const dy = (y - HZ + 1) / (n - HZ);
            const isH = (((Math.pow(dy, 0.52) * 5 - t * 1.4) % 1 + 1) % 1) < 0.16;
            const isP = Math.abs(y - pulseY) <= 1;
            if (isP) { for (let x = 0; x < n; x++) d[y * n + x] = SUN[2]; }
            else if (isH) {
              const hc = gridK === 'Chrome Floor' ? mix(G2, SUN[1], dy) : G2;
              for (let x = 0; x < n; x++) d[y * n + x] = hc;
            }
          }
          for (let gIdx = -6; gIdx <= 6; gIdx++) {
            for (let y = HZ; y < n; y++) {
              const dy = (y - HZ + 1) / (n - HZ);
              const x = Math.round(vpX + gIdx * (2.2 + dy * 13));
              if (x >= 0 && x < n) d[y * n + x] = gridK === 'Chrome Floor' ? mix(G1, SUN[1], dy) : G1;
            }
          }
          // Animated retro vector program on the giant drive-in screen!
          const curP = PROGS[(baseProg + progOff) % 3];
          const FX0 = SX0 + 1, FY0 = SY0 + 1, FW = SW - 2, FH = SH - 2;
          for (let py = 0; py < FH; py++) for (let px = 0; px < FW; px++) {
            let c = SKY[0];
            if (curP === 'Vector Canyon') {
              const u = (px - FW / 2) / FW, v = py / FH;
              if (v < 0.48) { c = SKY[clamp(Math.floor(v * 9), 0, 4)]; if (hyp(px - FW / 2, py - 7) < 4.5) c = SUN[py < 6 ? 2 : 1]; }
              else { const z = (v - 0.45) * 8; const ridge = Math.abs(Math.sin(u * 12 + t * 2)) * 0.25; c = (Math.abs(u) > 0.22 + ridge) ? G2 : (((Math.floor(z - t * 3) + Math.floor(u * 8 / (v - 0.42))) & 1) ? G1 : INK); }
            } else if (curP === 'Star Tunnel') {
              const dx = px - FW / 2, dy = py - FH / 2, rr = hyp(dx, dy);
              const ring = (((rr * 0.28 - t * 2.2) % 1 + 1) % 1) < 0.22;
              const ray = Math.abs(((Math.atan2(dy, dx) / TAU * 8) % 1 + 1) % 1 - 0.5) < 0.06;
              c = rr < 2 ? SUN[2] : ring ? G1 : ray ? G2 : INK;
            } else {
              const wave = Math.sin(px * 0.35 + t * 5) * 3.5 + Math.cos(px * 0.18 - t * 3) * 2.5 + FH / 2;
              const dist = Math.abs(py - wave);
              c = dist < 1.1 ? SUN[2] : dist < 2.4 ? G1 : (py % 4 === 0 ? SKY[1] : INK);
            }
            d[(FY0 + py) * n + FX0 + px] = c;
          }
          // Sleek wedge retro sports cars with neon light-bars & underglow!
          for (const cx of [14, 36]) {
            const x0 = cx - 8, roof = 36;
            // Underglow pool on the neon grid
            for (let x = x0 - 1; x <= x0 + 17; x++) if (x >= 0 && x < n) d[(roof + 11) * n + x] = addL(d[(roof + 11) * n + x], G2, 0.55);
            // Low wedge cabin & louvers
            rect(g, x0 + 3, roof, 10, 1, G1);
            rect(g, x0 + 2, roof + 1, 12, 4, CAR[0]);
            for (let r = 1; r < 5; r++) rect(g, x0 + 4, roof + r, 8, 1, r & 1 ? CAR[1] : mix(CAR[0], G1, 0.45));
            // Wide rear deck & full-width glowing neon tail light bar!
            rect(g, x0, roof + 5, 16, 5, CAR[1]);
            rect(g, x0 + 1, roof + 6, 14, 2, CAR[2]);
            rect(g, x0 + 3, roof + 6, 10, 1, SUN[2]);
            rect(g, x0 + 1, roof + 10, 4, 2, INK); rect(g, x0 + 11, roof + 10, 4, 2, INK);
          }
          // Hold laser beam sweep
          if (hold) softGlow(d, n, g.input.x * n, g.input.y * n, 8, G1, 0.42);
        };
      }

      // ---------------- LEGENDARY 2: EARTHRISE CINEMA ----------------
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const earthK = T(g, 'Earth', wpick(LR, [['Blue Marble', 38], ['Crescent Terra', 34], ['Eclipse Ring', 28]]));
        const terrK = T(g, 'Terrain', wpick(LR, [['Crater Rim', 36], ['Mare Basin', 34], ['Rille Canyon', 30]]));
        const reelK = T(g, 'Reel', wpick(LR, [['Orbital Launch', 36], ['Saturn Flyby', 34], ['Deep Space Pulse', 30]]));
        const seed = LR.int(1, 9999), earthLeft = LR() < 0.5;
        const SKY = pal(['#040716', '#070c22', '#0c1432']);
        const REG = pal(['#0b1122', '#162038', '#2a3a5c', '#52688e', '#8aa2c4', '#c4d8f0', '#eff7ff']);
        const GOLD = pal(['#6c4412', '#c48622', '#ffca48', '#fff4b8']);
        const CYAN = pal(['#186488', '#48ccf0', '#d0faff']);
        const STAR = hx('#e8f2ff');
        const EX = earthLeft ? 10 : 40, EY = 8, ER = 5.6;
        const SX0 = earthLeft ? 19 : 3, SW = 28, SY0 = 10, SH = 16, HZ = 28;
        const sunDir = earthLeft ? -1 : 1; // sunlight rakes from Earthrise side for stark contrast!

        const bg = new Uint32Array(n * n), B = { n, d: bg };
        // Deep cosmic indigo space sky + faint Milky Way band
        for (let y = 0; y < HZ; y++) for (let x = 0; x < n; x++) {
          const mw = Math.abs(y - (18 - x * 0.28)) < 3.5 && K.hash(x, y, seed + 3) > 0.62;
          bg[y * n + x] = mw ? SKY[2] : SKY[y > 18 ? 1 : 0];
        }
        // Earthrise orb hanging dramatically in the lunar sky!
        const E_COL = {
          'Blue Marble': { sea: hx('#1448a8'), sea2: hx('#2884e8'), limb: hx('#64e2ff'), cld: hx('#eef8ff'), lnd: hx('#46a47c'), shd: hx('#09142c') },
          'Crescent Terra': { sea: hx('#0e2c78'), sea2: hx('#389cff'), limb: hx('#b8f0ff'), cld: hx('#f4fbff'), lnd: hx('#ffca58'), shd: hx('#070d20') },
          'Eclipse Ring': { sea: hx('#080e22'), sea2: hx('#12244c'), limb: hx('#68d8ff'), cld: hx('#ffbe42'), lnd: hx('#fff6d0'), shd: hx('#060a18') },
        }[earthK];
        K.glow(B, EX, EY, ER + 4.5, earthK === 'Eclipse Ring' ? GOLD[2] : E_COL.limb, 3, 0.28);
        for (let y = Math.max(0, Math.floor(EY - ER - 1)); y <= Math.min(HZ - 1, Math.ceil(EY + ER + 1)); y++) {
          for (let x = Math.max(0, Math.floor(EX - ER - 1)); x <= Math.min(n - 1, Math.ceil(EX + ER + 1)); x++) {
            const dx = x + 0.5 - EX, dy = y + 0.5 - EY, rr = hyp(dx, dy);
            if (rr > ER) continue;
            if (earthK === 'Eclipse Ring') {
              if (rr > ER - 1.15) bg[y * n + x] = dx * sunDir < 0 ? E_COL.cld : E_COL.limb;
              else bg[y * n + x] = E_COL.shd;
              continue;
            }
            const nx = dx / ER, ny = dy / ER;
            const litDot = nx * (-sunDir * 0.78) - ny * 0.48;
            const thresh = earthK === 'Crescent Terra' ? 0.25 : -0.22;
            if (litDot < thresh) {
              // Dark night side of Earth with tiny golden city light specks on Crescent Terra!
              const city = earthK === 'Crescent Terra' && K.hash(x, y, seed + 9) > 0.9;
              bg[y * n + x] = city ? E_COL.lnd : E_COL.shd;
            } else if (rr > ER - 1.0 && litDot > thresh + 0.15) {
              bg[y * n + x] = E_COL.limb; // blazing atmospheric limb
            } else {
              const swirl = Math.sin(nx * 5.2 + ny * 3.8 + seed) + Math.cos(ny * 6.5 - nx * 2.5);
              const land = Math.sin(nx * 3.8 - ny * 2.2 + seed * 0.7) > 0.45 && earthK === 'Blue Marble';
              bg[y * n + x] = swirl > 0.85 ? E_COL.cld : land ? E_COL.lnd : litDot > 0.35 ? E_COL.sea2 : E_COL.sea;
            }
          }
        }
        // Diamond-ring solar flare on Eclipse Ring edge
        if (earthK === 'Eclipse Ring') {
          const fx = Math.round(EX - sunDir * (ER - 0.5)), fy = Math.round(EY - 2);
          for (let k = -2; k <= 2; k++) { put(B, fx + k, fy, GOLD[3]); put(B, fx, fy + k, GOLD[3]); }
          put(B, fx, fy, WHITE);
        }

        // Stark high-contrast lunar crater horizon ridge (y = 24..28)
        for (let x = 0; x < n; x++) {
          const ridge = terrK === 'Crater Rim'
            ? 25 + Math.round(Math.pow((x - 25) / 25, 2) * 3.5 + Math.sin(x * 0.35 + seed) * 1.1)
            : terrK === 'Rille Canyon'
              ? 26 + Math.round(Math.sin(x * 0.22 + seed) * 1.6 + Math.cos(x * 0.51 - seed) * 0.9)
              : 27 + Math.round(Math.sin(x * 0.24 + seed) * 1.3);
          for (let y = ridge; y < HZ + 2; y++) {
            const slope = Math.sin((x + 1) * 0.35 + seed) - Math.sin((x - 1) * 0.35 + seed);
            const sunlit = y === ridge || (y === ridge + 1 && slope * sunDir < 0.2);
            bg[y * n + x] = y === ridge ? REG[6] : sunlit ? REG[4] : REG[1];
          }
        }
        // Lunar regolith floor sculpted with high-contrast craters!
        for (let y = HZ + 1; y < n; y++) for (let x = 0; x < n; x++) {
          const dust = K.hash(x, y, seed + 17) > 0.76 ? 1 : 0;
          const depth = (y - HZ) / (n - HZ);
          bg[y * n + x] = REG[clamp(2 + Math.floor(depth * 2.2) + dust, 1, 4)];
        }
        const drawCrater = (cx, cy, rx, ry) => {
          for (let y = Math.max(HZ, Math.floor(cy - ry - 1)); y <= Math.min(n - 1, Math.ceil(cy + ry + 1)); y++) {
            for (let x = Math.max(0, Math.floor(cx - rx - 1)); x <= Math.min(n - 1, Math.ceil(cx + rx + 1)); x++) {
              const dx = (x - cx) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
              if (d2 > 1.25) continue;
              if (d2 > 0.85) {
                // Sharp sunlit rim lip on side facing sun, deep shadow outside opposite
                bg[y * n + x] = (dx * sunDir < 0.1 || dy > 0.25) ? REG[6] : REG[2];
              } else {
                // Stark deep-indigo shadow bowl on sun-facing inner wall, bright sunlit opposite wall!
                bg[y * n + x] = (dx * sunDir < 0.25) ? REG[0] : (dx * sunDir < 0.55 ? REG[1] : REG[5]);
              }
            }
          }
        };
        if (terrK === 'Crater Rim') {
          drawCrater(25, 36, 17, 6);
          drawCrater(7, 45, 7, 3); drawCrater(43, 44, 6, 2.8);
        } else if (terrK === 'Mare Basin') {
          drawCrater(11, 33, 5.5, 2.4); drawCrater(37, 32, 6.2, 2.6);
          drawCrater(24, 42, 7.5, 3.0); drawCrater(44, 45, 5, 2.2); drawCrater(6, 46, 4.5, 2.0);
        } else {
          // Dramatic jagged diagonal lunar rille canyon + boulders
          for (let y = HZ + 1; y < n; y++) {
            const cx = Math.round(25 + (y - 38) * 1.1 + Math.sin(y * 0.5 + seed) * 2.5);
            for (let dx = -4; dx <= 4; dx++) {
              const x = cx + dx; if (x < 0 || x >= n) continue;
              bg[y * n + x] = dx === -4 ? REG[6] : dx === 4 ? REG[5] : dx < 1 ? REG[0] : REG[1];
            }
          }
          drawCrater(10, 35, 5, 2.4); drawCrater(40, 34, 5.5, 2.4);
        }

        // Giant truss-mounted orbital drive-in screen frame & support struts
        for (const lx of [SX0 + 3, SX0 + SW - 4]) {
          for (let y = SY0 + SH; y < HZ + 4; y++) {
            bg[y * n + lx] = REG[5];
            bg[y * n + lx + 1] = REG[0];
          }
        }
        // Diagonal cross-bracing beneath screen
        for (let k = 0; k < 4; k++) {
          put(B, SX0 + 4 + k, SY0 + SH + k, REG[3]);
          put(B, SX0 + SW - 5 - k, SY0 + SH + k, REG[3]);
        }
        // Top comms antenna mast on screen corner
        const antX = earthLeft ? SX0 + SW - 3 : SX0 + 2;
        for (let y = SY0 - 4; y < SY0; y++) bg[y * n + antX] = REG[4];
        for (let y = SY0; y < SY0 + SH; y++) for (let x = SX0; x < SX0 + SW; x++) {
          const edge = y === SY0 || y === SY0 + SH - 1 || x === SX0 || x === SX0 + SW - 1;
          bg[y * n + x] = edge ? (y === SY0 || x === SX0 ? REG[6] : REG[3]) : SKY[0];
        }

        const REELS = ['Orbital Launch', 'Saturn Flyby', 'Deep Space Pulse'];
        const baseReel = REELS.indexOf(reelK);
        let reelOff = 0, flashT = -9, headT = -9, metT = -9, metX = 10, metY = 5, tapN = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapN++;
            const tx = tp.x * n, ty = tp.y * n;
            if (tx >= SX0 && tx < SX0 + SW && ty >= SY0 && ty < SY0 + SH) { reelOff = (reelOff + 1) % 3; flashT = t; }
            else if (ty < HZ) { metT = t; metX = tx; metY = ty; }
            else { headT = t; }
          }
          d.set(bg);
          // Crisp twinkling stars only in open space (never overlapping Earthrise or screen)
          stars(g, HZ - 1, t, 38, seed, STAR, (x, y) =>
            hyp(x + 0.5 - EX, y + 0.5 - EY) < ER + 1.5 || (x >= SX0 - 1 && x <= SX0 + SW && y >= SY0 - 1 && y <= SY0 + SH));
          // Blinking gold/cyan comms beacon atop screen antenna
          put(g, antX, SY0 - 4, (((t * 3) | 0) & 1) ? CYAN[2] : GOLD[2]);

          // Animated high-contrast space transmission reel on the lunar drive-in screen!
          const curR = REELS[(baseReel + reelOff) % 3];
          const FX0 = SX0 + 1, FY0 = SY0 + 1, FW = SW - 2, FH = SH - 2;
          const splice = t - flashT >= 0 && t - flashT < 0.35;
          for (let py = 0; py < FH; py++) for (let px = 0; px < FW; px++) {
            const u = px / FW, v = py / FH;
            let c = SKY[0];
            if (splice) {
              c = K.hash(px, py, (t * 24) | 0) > 0.5 ? REG[6] : CYAN[1];
            } else if (curR === 'Orbital Launch') {
              // Ascending silver rocket + blazing gold exhaust flame over lunar pad
              const ry = 0.85 - ((t * 0.16) % 0.95);
              if (K.hash(px, py, seed + 41) > 0.94) c = STAR;
              if (v > 0.82) c = REG[3];
              if (Math.abs(u - 0.5) < 0.08 * (1 - Math.max(0, ry - v) * 2) && v > ry - 0.25 && v < ry) c = u < 0.5 ? REG[6] : REG[4];
              if (v >= ry && v < ry + 0.28 && Math.abs(u - 0.5) < 0.06 + (v - ry) * 0.22) {
                const fl = ((t * 14 + py) | 0) & 1;
                c = v < ry + 0.12 ? GOLD[3] : fl ? GOLD[2] : GOLD[1];
              }
            } else if (curR === 'Saturn Flyby') {
              // Giant golden ringed gas giant drifting across the starfield!
              const cx = 0.5 + Math.sin(t * 0.4) * 0.12, cy = 0.48;
              const dx = u - cx, dy = (v - cy) * 0.62, pd = hyp(dx, dy);
              const rx = dx * 0.92 + dy * 0.38, ry = -dx * 0.38 + dy * 0.92;
              const ring = Math.abs(ry) < 0.045 && Math.abs(rx) > 0.18 && Math.abs(rx) < 0.42;
              if (K.hash(px, py, seed + 53) > 0.93) c = STAR;
              if (ring && dy > 0) c = CYAN[2];
              else if (pd < 0.21) c = dx + dy < -0.06 ? GOLD[3] : dx + dy < 0.06 ? GOLD[2] : GOLD[1];
              else if (ring) c = CYAN[1];
            } else {
              // Deep Space Pulse: rotating orbital wheel-station + pulsing cyan-white pulsar wavefronts!
              const dx = (px - FW / 2) / FW, dy = (py - FH / 2) / FH * 0.65, rr = hyp(dx, dy);
              const wave = (((rr * 5 - t * 1.4) % 1 + 1) % 1) < 0.18;
              const ang = Math.atan2(dy, dx) + t * 0.9;
              const spoke = Math.abs(Math.sin(ang * 2)) < 0.12 && rr < 0.24;
              const wheel = Math.abs(rr - 0.22) < 0.04;
              c = rr < 0.06 ? WHITE : (wheel || spoke) ? REG[6] : wave ? CYAN[1] : SKY[1];
            }
            d[(FY0 + py) * n + FX0 + px] = c;
          }
          // Crisp screen glow spill onto regolith beneath the screen
          softGlow(d, n, SX0 + SW / 2, SY0 + SH + 4, 12, CYAN[1], 0.18, true);

          // Blazing shooting star / meteor on sky tap (or occasional ambient meteor!)
          const ma = t - metT;
          if (ma >= 0 && ma < 1.6) {
            const mx = metX + ma * 18 * sunDir, my = metY + ma * 6;
            for (let k = 0; k < 6; k++) {
              const px = Math.round(mx - k * sunDir), py = Math.round(my - k * 0.35);
              if (px >= 0 && px < n && py >= 0 && py < HZ) d[py * n + px] = k === 0 ? WHITE : k < 3 ? CYAN[2] : CYAN[1];
            }
          }

          // Foreground parked Lunar Rovers (2 open-frame buggies with gold foil, wire wheels & astronauts!)
          const headsOn = t - headT >= 0 && t - headT < 2.2;
          const rovers = earthLeft ? [17, 36] : [13, 32];
          for (let ri = 0; ri < rovers.length; ri++) {
            const cx = rovers[ri], x0 = cx - 7, by = 37;
            // Stark cast shadow beneath rover
            rect(g, x0 + 1, by + 8, 13, 2, REG[0]);
            // Twin high-beam headlights when tapped
            if (headsOn) {
              for (let k = 1; k <= 7; k++) {
                const ly = by - k;
                if (ly > HZ) {
                  d[ly * n + clamp(x0 + 2, 0, n - 1)] = addL(d[ly * n + clamp(x0 + 2, 0, n - 1)], GOLD[3], 0.38 * (1 - k / 8));
                  d[ly * n + clamp(x0 + 12, 0, n - 1)] = addL(d[ly * n + clamp(x0 + 12, 0, n - 1)], GOLD[3], 0.38 * (1 - k / 8));
                }
              }
            }
            // High-gain parabolic dish antenna & mast on right corner of each rover
            for (let y = by - 4; y <= by + 2; y++) put(g, x0 + 12, y, REG[5]);
            rect(g, x0 + 11, by - 5, 3, 1, REG[6]); put(g, x0 + 12, by - 6, headsOn || (((t * 3 + ri) | 0) & 1) ? CYAN[2] : GOLD[2]);
            // Two helmeted astronauts seated in rover facing the glowing screen (sun/screen-lit white tops + gold visors!)
            for (const ax of [x0 + 3, x0 + 8]) {
              rect(g, ax, by - 2, 3, 3, REG[6]); // sunlit space helmet
              put(g, ax + 1, by - 1, GOLD[2]); // gold visor glint
              rect(g, ax - 1, by + 1, 5, 3, REG[4]); // spacesuit shoulders
              put(g, ax - 1, by + 1, REG[6]); // razor rim-light
            }
            // Open-frame gold-foil lunar rover deck & rollbar
            rect(g, x0 + 1, by + 3, 12, 1, REG[6]); // top chrome bar
            rect(g, x0, by + 4, 14, 3, GOLD[1]);
            rect(g, x0 + 1, by + 4, 12, 1, GOLD[2]); // gold thermal foil highlight
            rect(g, x0 + 2, by + 5, 2, 1, CYAN[2]); rect(g, x0 + 10, by + 5, 2, 1, CYAN[2]); // rear telemetry lamps
            // Big rugged wire-mesh lunar wheels (high-contrast silver rim + dark hub)
            for (const wx of [x0, x0 + 11]) {
              rect(g, wx, by + 6, 3, 3, REG[0]);
              put(g, wx + 1, by + 6, REG[6]); put(g, wx + 1, by + 7, REG[4]);
            }
            // Expanding cyan radio-dish pulse rings when tapped
            if (headsOn) {
              const ha = t - headT, rRing = 1 + ha * 4;
              for (let a = 0; a < 8; a++) {
                const ang = a * TAU / 8;
                const px = Math.round(x0 + 12 + Math.cos(ang) * rRing), py = Math.round(by - 6 + Math.sin(ang) * rRing);
                if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], CYAN[2], (1 - ha / 2.2) * 0.8);
              }
            }
          }
          // Hold & drag stark orbital moonlight spotlight + glinting moon-dust motes!
          if (g.input.down && g.input.inside) {
            const hx0 = g.input.x * n, hy0 = g.input.y * n;
            softGlow(d, n, hx0, hy0, 8, REG[6], 0.36, true);
            for (let k = 0; k < 6; k++) {
              const dx = Math.round(hx0 + Math.cos(t * 4 + k * 1.9) * (2.5 + k * 0.7));
              const dy = Math.round(hy0 + Math.sin(t * 3.5 + k * 1.3) * (2 + k * 0.5));
              if (dx >= 0 && dx < n && dy >= 0 && dy < n) put(g, dx, dy, k & 1 ? WHITE : CYAN[2]);
            }
          }
        };
      }

      // ---------------- STANDARD DRIVE-IN SCREEN ----------------
      const rf = rareOf(g, 'Drive-in Screen', 'Shooting Comet', 'Screen Cat');
      T(g, 'Rare Find', rf.label);
      const filmK = T(g, 'Film', wchoose(R, g, 'Sunset', [['Sunset', 28], ['Balloon', 22], ['Island', 20], ['Space', 18], ['Western', 12]]));
      const skyK = T(g, 'Sky', wchoose(R, g, 'Starry', [['Starry', 35], ['Moonlit', 22], ['Dusk', 20], ['Meteor', 13], ['Fireflies', 10]]));
      const viewK = T(g, 'View', wchoose(R, g, 'Back Row', [['Back Row', 42], ['Front Row', 24], ['Hood Seat', 18], ['Projector', 16]]));
      const crowdK = T(g, 'Crowd', wchoose(R, g, 'Couples', [['Couples', 42], ['Convertibles', 24], ['Trucks', 20], ['Full Lot', 14]]));
      const snackK = T(g, 'Booth', wchoose(R, g, 'Snack Hut', [['Snack Hut', 50], ['Popcorn', 30], ['Quiet', 20]]));

      // Pre-pack all 5 film palettes so tapping the screen can seamlessly cycle reels!
      const ALL_FP = {};
      for (const fk of FILM_NAMES) {
        const FP = {};
        for (const k in FILMS[fk].pal) FP[k] = Array.isArray(FILMS[fk].pal[k]) ? pal(FILMS[fk].pal[k]) : hx(FILMS[fk].pal[k]);
        ALL_FP[fk] = FP;
      }
      const baseFilmIdx = FILM_NAMES.indexOf(filmK);

      const nNear = crowdK === 'Full Lot' ? 3 : viewK === 'Front Row' ? 2 : (g.home ? (R(), 2) : R.pick([2, 2, 3]));
      const nFar = crowdK === 'Full Lot' ? 5 : viewK === 'Front Row' ? 2 : (g.home ? (R(), 4) : R.int(3, 5));
      const seed = R.int(1, 9999), flip = g.home ? (R(), false) : R() < 0.45;

      const SKY = skyK === 'Dusk' ? pal(['#0a0c26', '#161a3c', '#282452', '#483062', '#78466a'])
        : skyK === 'Fireflies' ? pal(['#050a1c', '#09122a', '#101d3c', '#182a4e', '#223660'])
        : pal(['#04061a', '#080c26', '#0e1434', '#161c42', '#20244e']);
      const GROUND = pal(['#06060e', '#0a0b18', '#101222', '#181a30', '#242642']);
      const TREE = hx('#090a18'), INK = hx('#06050c');
      const FRAME = pal(['#2a2a3e', '#4e4e68', '#84849e']), HUT = pal(['#1c1418', '#3a2a28', '#6a4a34']);
      const WARM = pal(['#7a3a1a', '#d07a2a', '#ffc060', '#ffe8b0']);
      const MOON = hx('#f4ecd0'), HUTWIN = hx('#e8a04a');
      // Warm amber-gold concession sign so it harmonizes instead of fighting the red tail lights
      const SIGN = pal(['#4e2214', '#e88a32', '#ffd87a']), TAIL = pal(['#4a0810', '#d02820']), STAR = hx('#e6e8ff');
      const PLATE = pal(['#5a5a64', '#9a9888']);

      // Screen size & framing varies cleanly by View!
      const SW = viewK === 'Front Row' ? 42 : viewK === 'Hood Seat' ? 34 : 38;
      const SH = viewK === 'Front Row' ? 23 : 21;
      const SX0 = viewK === 'Hood Seat' ? 2 : viewK === 'Front Row' ? 4 : (6 + (g.home ? 0 : R.int(-1, 1)));
      const SY0 = viewK === 'Front Row' ? 2 : 3;
      const FX0 = SX0 + 1, FY0 = SY0 + 1, FW = SW - 2, FH = SH - 2;
      const HZ = viewK === 'Front Row' ? 30 : 29, FAR = 36, NEAR = 49;
      const hutL = viewK === 'Hood Seat' ? false : (R() < 0.5);
      const HX = hutL ? 1 : n - 15, HY = 37;

      // ---- Static drive-in lot background
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, HZ, SKY);
      const MX = hutL ? n - 4 : 3;
      if (skyK === 'Moonlit') {
        K.glow(B, MX, 6.5, 6, hx('#8a90c0'), 3, 0.16);
        K.ell(B, MX + 0.5, 6.5, 2.4, 2.4, (x, y) => (hyp(x + 0.5 - MX - (hutL ? 1.6 : -0.6), y + 0.5 - 5.7) < 2.2 ? 0 : MOON));
      }
      for (let x = 0; x < n; x++) {
        const h = HZ - 2 - Math.round(2.5 * K.hash(x >> 1, 4, seed) + 1.5 * Math.sin(x * 0.4));
        for (let y = h; y < HZ; y++) bg[y * n + x] = TREE;
      }
      for (let y = HZ; y < n; y++) for (let x = 0; x < n; x++)
        bg[y * n + x] = ((y - HZ) % 4 === 3 && K.hash(x >> 2, y, seed) > 0.5) ? GROUND[2] : y < HZ + 3 ? GROUND[1] : GROUND[0];
      for (const lx of [SX0 + 4, SX0 + (SW >> 1) - 1, SX0 + SW - 5])
        for (let y = SY0 + SH; y < HZ + 2; y++) { bg[y * n + lx] = INK; bg[y * n + lx + 1] = FRAME[0]; }
      for (let x = SX0 + 3; x < SX0 + SW - 3; x++) bg[(SY0 + SH + 3) * n + x] = INK;
      for (let y = SY0; y < SY0 + SH; y++) for (let x = SX0; x < SX0 + SW; x++)
        bg[y * n + x] = (y === SY0 || y === SY0 + SH - 1 || x === SX0 || x === SX0 + SW - 1) ? FRAME[1] : INK;

      // Cars (far row + near row)
      const paints = Object.keys(PAINT), cars = [];
      const NW = 19, NH = 16, FWD = 11, FHT = 7;
      for (let k = 0; k < nFar; k++) {
        const cx = (k + 0.5) * n / nFar + (g.home ? 0 : R.range(-2, 2));
        if (snackK !== 'Quiet' && Math.abs(cx - (HX + 6.5)) < 9) continue;
        cars.push({ cx, base: FAR, w: FWD, h: FHT, near: false, paint: pal(PAINT[R.pick(paints)]), heads: 0, ph: R.range(0, 9) });
      }
      const nearAt = nNear === 2 ? [n / 2 - 11.5, n / 2 + 11.5] : [n / 2 - 22, n / 2, n / 2 + 22];
      const jog = g.home ? 0 : R.range(-2, 2);
      for (const c0 of nearAt) {
        cars.push({
          cx: c0 + jog, base: NEAR, w: NW, h: NH, near: true,
          paint: pal(PAINT[g.home ? (R(), c0 < n / 2 ? 'teal' : 'cream') : R.pick(paints)]),
          heads: R() < 0.2 ? 1 : 2, ph: R.range(0, 9),
          style: crowdK === 'Convertibles' ? 'conv' : crowdK === 'Trucks' ? 'truck' : 'sedan'
        });
      }
      const flash = cars.map(() => -9);
      const fireflies = skyK === 'Fireflies' ? Array.from({ length: 14 }, (_, k) => ({ x: R.range(2, n - 2), y: R.range(HZ - 6, NEAR - 4), ph: k * 1.9, sp: R.range(0.6, 1.4) })) : [];

      const texts = [];
      const film = new Uint32Array(FW * FH);
      const HUTPOOL = halo(n, HX + 6.5, HY + 1, 13, 2, 0.35), SIGNGLOW = halo(n, HX + 6.5, HY - 12.5, 8, 3);
      let filmOff = 0, cutFlashT = -9, hutPopT = -9, meteorT = -9, meteorX = 10, meteorY = 4, tapN = 0;

      const drawHut = (t) => {
        if (snackK === 'Quiet') return;
        const popActive = t - hutPopT < 1.8;
        shineAdd(d, HUTPOOL, WARM[1], popActive ? 0.28 : 0.16);
        rect(g, HX, HY - 8, 13, 8, HUT[1]); rect(g, HX, HY - 8, 1, 8, HUT[0]);
        rect(g, HX - 1, HY - 10, 15, 1, HUT[2]); rect(g, HX - 1, HY - 9, 15, 1, HUT[0]);
        if (snackK === 'Popcorn') {
          // Striped retro awning on popcorn booth!
          for (let q = 0; q < 13; q++) put(g, HX + q, HY - 9, q & 1 ? WARM[3] : TAIL[1]);
        }
        rect(g, HX + 2, HY - 7, 9, 4, HUTWIN); rect(g, HX + 2, HY - 7, 9, 1, WARM[2]);
        const sx = HX + 5 + Math.round(Math.sin(t * 0.5) * 1.5);
        rect(g, sx, HY - 6, 2, 2, HUT[0]); rect(g, sx - 1, HY - 4, 4, 1, HUT[0]);
        rect(g, HX + 1, HY - 3, 11, 1, WARM[1]);
        // Roof sign
        rect(g, HX, HY - 16, 13, 7, INK); rect(g, HX, HY - 16, 13, 1, SIGN[0]);
        const blink = ((t * 0.7) | 0) % 7 === 3 && ((t * 8) | 0) % 2;
        texts.push({ x: HX + 1, y: HY - 15, s: snackK === 'Popcorn' ? 'POP' : 'EAT', c: popActive ? WARM[3] : blink ? SIGN[0] : SIGN[1] });
        shine(d, SIGNGLOW, SIGN[1], popActive ? 0.22 : 0.11);
        if (popActive) {
          const pa = t - hutPopT;
          for (let k = 0; k < 4; k++) put(g, HX + 3 + k * 2, Math.max(0, HY - 17 - Math.round(pa * 6 + (k & 1) * 2)), WARM[3]);
        }
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          tapN++;
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          if (tx >= SX0 && tx < SX0 + SW && ty >= SY0 && ty < SY0 + SH) {
            // Tapped screen: switch film reel & trigger splice cut flash!
            filmOff = (filmOff + 1) % FILM_NAMES.length; cutFlashT = t;
          } else if (snackK !== 'Quiet' && tx >= HX - 2 && tx <= HX + 14 && ty >= HY - 16 && ty <= HY) {
            hutPopT = t;
          } else if (ty < HZ) {
            // Tapped sky: launch shooting star!
            meteorT = t; meteorX = tx; meteorY = ty;
          }
          // Also flash closest car headlights if tapped in lot (or any tap triggers nearest car if not sky!)
          if (ty >= HZ - 4 || (tx < SX0 || tx >= SX0 + SW)) {
            let best = -1, bd = 1e9;
            cars.forEach((c, k) => { const dd = hyp(tx - c.cx, (ty - (c.base - c.h / 2)) * 1.5); if (dd < bd) { bd = dd; best = k; } });
            if (best >= 0 && bd < 18) flash[best] = t;
          }
        }
        const hold = g.input.down && g.input.inside;
        const holdX = hold ? (flip ? 1 - g.input.x : g.input.x) * n : -99, holdY = hold ? g.input.y * n : -99;
        const tFilm = hold && holdX >= SX0 && holdX < SX0 + SW && holdY >= SY0 && holdY < SY0 + SH ? t + holdX * 0.4 : t;

        d.set(bg);
        texts.length = 0;
        if (skyK !== 'Dusk') {
          stars(g, HZ - 4, t, skyK === 'Moonlit' ? 22 : 46, seed, STAR, (x, y) =>
            (x >= SX0 - 1 && x <= SX0 + SW && y >= SY0 - 1 && y <= SY0 + SH) || (skyK === 'Moonlit' && Math.abs(x - MX) < 4 && y < 11));
        }
        // Ambient Meteor shower & interactive tap shooting star!
        const drawMeteor = (mx, my, prog) => {
          if (prog < 0 || prog > 1) return;
          const hx1 = mx + prog * 22, hy1 = my + prog * 9;
          for (let q = 0; q < 7; q++) {
            const px = Math.round(hx1 - q * 1.1), py = Math.round(hy1 - q * 0.45);
            if (px >= 0 && px < n && py >= 0 && py < HZ && !(px >= SX0 && px < SX0 + SW && py >= SY0 && py < SY0 + SH))
              d[py * n + px] = addL(d[py * n + px], q < 2 ? WHITE : STAR, 0.9 - q * 0.12);
          }
        };
        if (skyK === 'Meteor') {
          const mp = (t * 0.25) % 1;
          if (mp < 0.35) drawMeteor(4 + (Math.floor(t * 0.25) * 17) % 24, 2 + (Math.floor(t * 0.25) * 5) % 6, mp / 0.35);
        }
        if (t - meteorT >= 0 && t - meteorT < 1.8) drawMeteor(meteorX, meteorY, (t - meteorT) / 1.8);

        // ---- Film projection
        const curFilmK = FILM_NAMES[(baseFilmIdx + filmOff) % FILM_NAMES.length];
        const FILM = FILMS[curFilmK], FP = ALL_FP[curFilmK];
        const shotN = Math.floor(tFilm / 8), shots = FILM.shots(tFilm), sh = shots[shotN % 2];
        const FS = FILM.prep(tFilm), fl = K.hash((t * 12) | 0, 7, seed) > 0.85 ? 0.88 : 1;
        let ar = 0, ag = 0, ab = 0;
        for (let px = 0; px < FW; px++) {
          const Xs = sh.fx + (px + 0.5 - FW / 2) / FW / sh.z, CC = FILM.col ? FILM.col(Xs) : null;
          for (let py = 0; py < FH; py++) {
            const Ys = sh.fy + (py + 0.5 - FH / 2) / FW / sh.z;
            let c = FILM.at(Xs, Ys, FS, FP, CC);
            if (fl < 1) c = shade(c, fl);
            film[py * FW + px] = c; ar += c & 255; ag += (c >> 8) & 255; ab += (c >> 16) & 255;
          }
        }
        const scr = K.hash((t * 12) | 0, 9, seed) > 0.9 ? Math.floor(K.hash((t * 12) | 0, 10, seed) * FW) : -1;
        const cut = (tFilm - shotN * 8 < 0.12) || (t - cutFlashT >= 0 && t - cutFlashT < 0.35);
        for (let py = 0; py < FH; py++) for (let px = 0; px < FW; px++) {
          let c = film[py * FW + px];
          if (px === scr) c = mix(c, WHITE, 0.35);
          if (cut) c = mix(c, WHITE, 0.42);
          film[py * FW + px] = c; d[(FY0 + py) * n + FX0 + px] = c;
        }
        const m = FW * FH, LIT = X.rgb(ar / m, ag / m, ab / m), LITB = mix(LIT, WHITE, 0.25), fk = fl * (cut ? 1.25 : 1);
        for (let x = SX0; x < SX0 + SW; x++) { put(g, x, SY0, mix(FRAME[1], LITB, 0.38)); put(g, x, SY0 + SH - 1, mix(FRAME[2], LITB, 0.42)); }
        for (let y = HZ; y < HZ + 6; y++) for (let x = SX0 - 4; x < SX0 + SW + 4; x++) {
          if (x < 0 || x >= n) continue;
          d[y * n + x] = addL(d[y * n + x], LIT, (0.12 - (y - HZ) * 0.017) * fk);
        }
        // Projector beam cone when View === 'Projector' (or when dragging!)
        if (viewK === 'Projector') {
          for (let y = 0; y < SY0 + SH; y++) {
            const prog = y / (SY0 + SH), cxB = n / 2, halfB = 2 + prog * (SW * 0.42);
            for (let x = Math.max(0, Math.floor(cxB - halfB)); x <= Math.min(n - 1, Math.ceil(cxB + halfB)); x++) {
              if (x >= SX0 && x < SX0 + SW && y >= SY0 && y < SY0 + SH) continue;
              d[y * n + x] = addL(d[y * n + x], LITB, 0.08 * fk);
            }
          }
        }

        // ---- Cars far to near
        let hutDone = false;
        const RIM = mix(LITB, WHITE, 0.18), GLASS = mix(GROUND[1], LITB, 0.88 * fk), GLASS2 = mix(GROUND[1], LITB, 0.72 * fk), FGLASS = mix(GROUND[1], LITB, 0.68 * fk);
        cars.forEach((c, k) => {
          if (c.near && !hutDone) { drawHut(t); hutDone = true; }
          const { cx, base, w, h, near, paint: Pp } = c, x0 = Math.round(cx - w / 2), roof = base - h + 1;
          const fa = t - flash[k];
          if (fa >= 0 && fa < 1.8 && ((fa * 6) | 0) % 2 === 0) {
            for (let y = HZ + 1; y < roof + 2; y++) for (let x = 0; x < n; x++) {
              const v = (y - HZ) / Math.max(1, roof + 2 - HZ), half = w * 0.55 * v + 1.5, cc = SX0 + SW / 2 + (cx - SX0 - SW / 2) * v;
              if (Math.abs(x + 0.5 - cc) < half) d[y * n + x] = addL(d[y * n + x], WARM[3], 0.14 + 0.12 * v);
            }
            // Cute horn-honk arcs above roof
            put(g, Math.round(cx - 2), roof - 2, WARM[3]); put(g, Math.round(cx + 2), roof - 2, WARM[3]);
          }
          const brake = fa >= 0 && fa < 1.8;
          const tl = brake ? TAIL[1] : mix(TAIL[0], TAIL[1], 0.55), tlT = brake ? hx('#ff6a50') : TAIL[1];
          if (near) {
            const lean = c.heads === 2 && K.hash(k, (t * 0.2 + c.ph) | 0, seed) > 0.7 ? 1 : 0;
            const bob = K.hash(k, (t * 0.5 + c.ph) | 0, seed) > 0.85 ? 1 : 0;
            const heads = c.heads === 2 ? [5 + lean, w - 6 - lean] : [Math.floor(w / 2) + (K.hash(k, 5, seed) > 0.5 ? 3 : -3)];
            const isConv = c.style === 'conv', isTruck = c.style === 'truck';
            const INS = isTruck ? [3, 3, 2, 2, 2, 2, 2, 1, 1] : [5, 4, 4, 3, 3, 3, 3, 2, 2];
            for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
              const x = x0 + q, y = roof + r; if (x < 0 || x >= n) continue;
              let col = 0;
              if (r < 9) {
                if (isConv && r < 3) continue; // open-top convertible!
                const ins = INS[r]; if (q < ins || q >= w - ins) continue;
                if (isConv) {
                  if (r === 3 && (q === ins || q === w - ins - 1)) col = RIM;
                  else if (r >= 4 && r < 9) {
                    col = r === 8 ? Pp[2] : (q === ins || q === w - ins - 1) ? RIM : 0;
                    for (let hh = 0; hh < heads.length; hh++) {
                      const dx = q - heads[hh], hy = 4 + bob, ax = Math.abs(dx);
                      if (r >= hy && r < 7 && ax <= 1) col = INK;
                      else if (r >= 7 && ax <= 2) col = INK;
                    }
                    if (!col) continue;
                  } else continue;
                } else {
                  if (r === 0) col = RIM;
                  else if (r === 1) col = q === ins || q === w - ins - 1 ? mix(Pp[2], LITB, 0.35) : Pp[1];
                  else if (r === 8) col = Pp[1];
                  else if (q === ins || q === w - ins - 1) col = q === ins ? mix(Pp[2], LITB, 0.3) : Pp[1];
                  else {
                    col = r < 5 ? GLASS : GLASS2;
                    for (let hh = 0; hh < heads.length; hh++) {
                      const dx = q - heads[hh], hy = 3 + bob, ax = Math.abs(dx);
                      if (r >= hy && r < 6 && ax <= 1) col = r === hy && dx ? mix(col, INK, 0.5) : INK;
                      else if (r >= 6 && ax <= 2) col = r === 6 && ax === 2 ? mix(col, INK, 0.6) : INK;
                    }
                  }
                }
              } else if (r === 9) { if (q === 0 || q === w - 1) continue; col = q < 3 || q > w - 4 ? mix(Pp[3], LITB, 0.45 * fk) : Pp[2]; }
              else if (r < 14) {
                col = q === 0 || q === w - 1 ? Pp[0] : Pp[r === 13 ? 1 : 2];
                if (r === 11 || r === 12) { if ((q >= 1 && q <= 3) || (q >= w - 4 && q <= w - 2)) col = r === 11 ? tlT : tl; }
                if (r >= 12 && q >= w / 2 - 2.5 && q < w / 2 + 2.5) col = r === 12 ? PLATE[1] : PLATE[0];
              } else if (r === 14) col = q === 0 || q === w - 1 ? FRAME[0] : mix(FRAME[1], LITB, 0.2);
              else { if ((q >= 1 && q <= 4) || (q >= w - 5 && q <= w - 2)) col = INK; else continue; }
              d[y * n + x] = col;
            }
            if (brake) for (const tx of [x0 + 2, x0 + w - 3]) K.glow(g, tx, roof + 11.5, 4, TAIL[1], 2, 0.32);
            const px = x0 + w + 1;
            if (px > 0 && px < n - 1) {
              for (let y = base - 8; y <= base; y++) put(g, px, y, INK);
              rect(g, px - 1, base - 10, 3, 2, FRAME[0]);
              put(g, px - 1, base - 10, mix(FRAME[1], LITB, 0.5)); put(g, px, base - 10, mix(FRAME[1], LITB, 0.5));
            }
          } else {
            const INS = [3, 2, 2];
            for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
              const x = x0 + q, y = roof + r; if (x < 0 || x >= n) continue;
              let col = 0;
              if (r < 3) { const ins = INS[r]; if (q < ins || q >= w - ins) continue; col = r === 0 ? mix(Pp[2], LITB, 0.65 * fk) : q === ins || q === w - ins - 1 ? Pp[0] : FGLASS; }
              else if (r === 3) { if (q === 0 || q === w - 1) continue; col = q < 2 || q > w - 3 ? mix(Pp[2], LITB, 0.45 * fk) : Pp[1]; }
              else if (r < 6) { col = r === 4 && ((q >= 1 && q <= 2) || (q >= w - 3 && q <= w - 2)) ? tl : r === 4 ? Pp[0] : mix(Pp[0], INK, 0.5); }
              else { if ((q >= 1 && q <= 2) || (q >= w - 3 && q <= w - 2)) col = INK; else continue; }
              d[y * n + x] = col;
            }
          }
        });
        if (!hutDone) drawHut(t);
        // Drifting summer fireflies over the treeline & cars!
        for (const ff of fireflies) {
          const glow = Math.sin(t * 3 * ff.sp + ff.ph);
          if (glow < 0.1) continue;
          const fx1 = Math.round(ff.x + Math.sin(t * 0.8 + ff.ph) * 2.5), fy1 = Math.round(ff.y + Math.cos(t * 1.1 + ff.ph) * 1.8);
          if (fx1 >= 0 && fx1 < n && fy1 >= 0 && fy1 < n) d[fy1 * n + fx1] = addL(d[fy1 * n + fx1], WARM[3], glow * 0.85);
        }
        // Hold projector spotlight beam sweeping across the lot!
        if (hold) softGlow(d, n, holdX, holdY, 8.5, WARM[3], 0.36);

        if (flip) flipBuf(d, n);
        if (flip) {
          const fx0 = n - FX0 - FW;
          for (let py = 0; py < FH; py++) for (let px = 0; px < FW; px++) d[(FY0 + py) * n + fx0 + px] = film[py * FW + px];
        }
        for (const tx of texts) {
          const w = tw3(tx.s), sx = flip ? n - 1 - (tx.x + w - 1) : tx.x;
          text3((x, y) => put(g, x, y, tx.c), tx.s, sx, tx.y);
        }
        // Sub-legendary Rare Find overlays for Drive-in Screen
        if (rf.tier === 1) {
          // Rare · Shooting Comet streaking gracefully across the dark night sky above the screen!
          const u = (t * 0.38) % 1;
          const sx0 = 4 + u * (n - 8), sy0 = 2 + u * 6;
          for (let q = 0; q < 9; q++) {
            const tx = Math.round(sx0 - q * 1.25), ty = Math.round(sy0 - q * 0.38);
            if (tx >= 0 && tx < n && ty >= 0 && ty < 12) {
              put(g, tx, ty, q === 0 ? WHITE : q < 3 ? hx('#fff298') : q < 6 ? hx('#84dcff') : mix(d[ty * n + tx], hx('#84dcff'), 0.45));
            }
          }
          put(g, Math.round(sx0), Math.max(0, Math.round(sy0) - 1), hx('#fff4b4'));
          put(g, Math.round(sx0) + 1, Math.round(sy0), hx('#fff4b4'));
        } else if (rf.tier === 2) {
          // Secret · Screen Cat perched right atop the drive-in screen frame watching the cars!
          const cx0 = flip ? Math.min(n - 6, n - FX0 - 4) : Math.max(5, FX0 + 4), cy0 = Math.max(4, FY0 - 1);
          const wag = Math.round(Math.sin(t * 4.4) * 1.4), blink = Math.sin(t * 2.1) > 0.9;
          const c0 = hx('#12101c'), cHi = hx('#36324c');
          rect(g, cx0 - 2, cy0 - 2, 5, 3, c0); put(g, cx0 - 1, cy0 - 2, cHi);
          put(g, cx0 - 2, cy0 - 3, c0); put(g, cx0 + 1, cy0 - 3, c0); // pointed ears
          put(g, cx0 - 1, cy0 - 1, blink ? cHi : hx('#ffd648')); put(g, cx0 + 1, cy0 - 1, blink ? cHi : hx('#ffd648'));
          put(g, cx0 + 3, cy0, c0); put(g, cx0 + 4, cy0 - 1 + wag, c0); put(g, cx0 + 4, cy0 - 2 + wag, cHi);
        }
      };
    },
  });
})();

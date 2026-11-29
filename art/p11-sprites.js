// Set 2 · Sprites: little generated characters and the worlds they move in.
(function () {
  'use strict';
  const P = window.Proto, U = P.U, X = U.X, BLACK = 0xff000000, WHITE = 0xffffffff;

  // ---------- curated pixel palettes, shared by the Set 2 files as X.PIX ----------
  // Each scheme is a ground (darkest first) and ramps of three (shadow, base, light),
  // so every sprite is shaded from one coherent set instead of random inks.
  const hex = h => X.rgb(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
  const SCHEMES = [
    { name: 'Sweetie', ground: ['#1a1c2c', '#333c57', '#29366f'], ramps: [['#5d275d', '#b13e53', '#ef7d57'], ['#b13e53', '#ef7d57', '#ffcd75'], ['#257179', '#38b764', '#a7f070'], ['#29366f', '#3b5dc9', '#41a6f6'], ['#257179', '#41a6f6', '#73eff7'], ['#566c86', '#94b0c2', '#f4f4f4']] },
    { name: 'Pico', ground: ['#000000', '#1d2b53', '#5f574f'], ramps: [['#7e2553', '#ff004d', '#ff77a8'], ['#008751', '#00e436', '#fff1e8'], ['#1d2b53', '#29adff', '#c2c3c7'], ['#ab5236', '#ffa300', '#ffccaa'], ['#5f574f', '#83769c', '#fff1e8'], ['#ab5236', '#ffec27', '#fff1e8']] },
    { name: 'Neon', ground: ['#07020f', '#140829', '#1f0d40'], ramps: [['#3b0a5e', '#b026ff', '#f0a8ff'], ['#0b3d4a', '#00e5ff', '#c4fbff'], ['#4a0b2a', '#ff2a6d', '#ffb3c9'], ['#2e4a0b', '#9dff00', '#eaffb3'], ['#4a3a0b', '#ffd000', '#fff4b3']] },
    { name: 'Ember', ground: ['#170c10', '#2b1418', '#3e2731'], ramps: [['#3e2731', '#a22633', '#e43b44'], ['#733e39', '#be4a2f', '#d77643'], ['#be4a2f', '#feae34', '#fee761'], ['#5a6988', '#8b9bb4', '#c0cbdc'], ['#265c42', '#3e8948', '#63c74d']] },
    { name: 'Ice', ground: ['#0b1021', '#121a33', '#1d2b4a'], ramps: [['#1d3a6b', '#3a7bd5', '#9ad1ff'], ['#2a2a5a', '#6b6bd6', '#c9c9ff'], ['#1a4a4a', '#2ec4b6', '#cbf3f0'], ['#4a4a6a', '#9a9ab8', '#f0f0ff'], ['#5a1a4a', '#d65db1', '#ffc6e8']] },
    { name: 'Game Boy', ground: ['#0f380f', '#0f380f', '#306230'], ramps: [['#0f380f', '#306230', '#8bac0f'], ['#306230', '#8bac0f', '#9bbc0f']] },
    { name: 'Candy', ground: ['#21102b', '#331a40', '#1a0f2b'], ramps: [['#ad2f6b', '#ff6fae', '#ffd1e8'], ['#2f6bad', '#6fd3ff', '#d1f5ff'], ['#6bad2f', '#b8ff6f', '#efffd1'], ['#ad8a2f', '#ffd36f', '#fff5d1'], ['#6b2fad', '#b86fff', '#e8d1ff']] },
    { name: 'Dusk', ground: ['#0d0b1e', '#1b1736', '#2b2350'], ramps: [['#3d2c6b', '#7a4fb8', '#c49bf0'], ['#6b2c4f', '#c4527a', '#f5a3bd'], ['#6b4a2c', '#d18f4a', '#f5d08a'], ['#2c5a6b', '#4fa3b8', '#a3e8f0'], ['#4a4a5a', '#8a8aa0', '#e0e0f0']] },
  ];
  const PACKED = SCHEMES.map(s => ({ name: s.name, ground: s.ground.map(hex), ramps: s.ramps.map(r => r.map(hex)) }));
  const scheme = (R, names) => R.pick(names ? PACKED.filter(s => names.includes(s.name)) : PACKED);
  // for traits: which collection palette a list of packed inks (X.inks) came from, or Spectrum
  const inkName = cols => { const p = U.PALETTES.find(pl => cols.every(c => pl.cols.some(q => U.pk(q) === c))); return p ? p.name : 'Spectrum'; };
  const cap = w => w[0].toUpperCase() + w.slice(1);
  // A mask (rows: 0 empty, 1 body, 2 accent, 3 white, 4 dark) shaded with a ramp and
  // given a one-cell outline: lit from above, so top edges are light and bottom and
  // right edges dark. Returns rows of packed colours (0 = transparent), 2 cells larger.
  function shadeSprite(mask, ramp, accent, line = BLACK) {
    const h = mask.length, w = mask[0].length, out = Array.from({ length: h + 2 }, () => new Uint32Array(w + 2));
    const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? mask[y][x] : 0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = mask[y][x];
      if (!v) continue;
      let c;
      if (v === 3) c = WHITE;
      else if (v === 4) c = line;
      else {
        const r = v === 2 ? accent : ramp, up = at(x, y - 1), dn = at(x, y + 1), rt = at(x + 1, y);
        c = !up ? r[2] : !dn || !rt ? r[0] : r[1];
      }
      out[y + 1][x + 1] = c;
    }
    for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) if (!out[y][x] && (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y))) out[y][x] = line;
    return out;
  }
  // draw shaded rows into the grid; flip mirrors left-right; scale blows cells up
  function blit(g, spr, x0, y0, flip, scale = 1) {
    const { n, d } = g, h = spr.length, w = spr[0].length;
    x0 = Math.round(x0); y0 = Math.round(y0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = spr[y][flip ? w - 1 - x : x];
      if (!c) continue;
      for (let sy = 0; sy < scale; sy++) {
        const yy = y0 + y * scale + sy;
        if (yy < 0 || yy >= n) continue;
        for (let sx = 0; sx < scale; sx++) { const xx = x0 + x * scale + sx; if (xx >= 0 && xx < n) d[yy * n + xx] = c; }
      }
    }
  }
  X.PIX = { hex, SCHEMES: PACKED, scheme, shadeSprite, blit };

  // ---------- 101 Hatchery ----------
  // A creature: a mirrored blob grown by smoothing noise, one connected body,
  // eyes with pupils, legs in two poses, maybe spots, horns or antennae.
  function creatureMasks(R, w, h) {
    const half = Math.ceil(w / 2);
    let m = Array.from({ length: h }, () => new Uint8Array(w));
    const mirror = () => { for (let y = 0; y < h; y++) for (let x = 0; x < half; x++) m[y][w - 1 - x] = m[y][x]; };
    const body = h - 2;
    for (let y = 0; y < body; y++) for (let x = 0; x < half; x++) {
      const cy = Math.abs((y + 0.5) / body - 0.5) * 2, cx = (x + 0.5) / half;
      m[y][x] = R() < 0.45 - 0.35 * cy * cy + 0.45 * cx ? 1 : 0;
    }
    mirror();
    for (let pass = 0; pass < 2; pass++) {
      const nm = m.map(r => r.slice());
      for (let y = 0; y < body; y++) for (let x = 0; x < half; x++) {
        let k = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && y + dy >= 0 && y + dy < body && x + dx >= 0 && x + dx < w && m[y + dy][x + dx]) k++;
        nm[y][x] = k >= 5 ? 1 : k <= 2 ? 0 : m[y][x];
      }
      m = nm; mirror();
    }
    for (let y = 1; y < body - 1; y++) m[y][half - 1] = m[y][w - half] = 1;   // a spine keeps it in one piece
    // spots or a belly patch in the accent colour
    const deco = R.pick(['spots', 'belly', 'none', 'stripe']);
    for (let y = 1; y < body - 1; y++) for (let x = 1; x < half; x++) {
      if (!m[y][x] || !m[y - 1][x] || !m[y + 1][x] || !m[y][x - 1]) continue;
      if ((deco === 'spots' && R() < 0.12) || (deco === 'belly' && y > body * 0.55 && x > half * 0.45) || (deco === 'stripe' && y % 3 === 0)) { m[y][x] = 2; m[y][w - 1 - x] = 2; }
    }
    // horns or antennae on the top row
    if (R.bool(0.5)) { let top = 0; while (top < body && !m[top][half - 2]) top++; const hx = Math.max(0, half - R.int(2, 3)); if (top > 0) { m[top - 1][hx] = m[top - 1][w - 1 - hx] = 2; } }
    // eyes: the highest row with room, a white cell and a pupil
    let ey = -1, ex = -1;
    for (let y = 1; y < body * 0.6 && ey < 0; y++) for (let x = Math.max(1, half - 3); x >= 1; x--) if (m[y][x] && m[y][x - 1] && m[y - 1][x] && m[y + 1][x]) { ey = y; ex = x; break; }
    if (ey < 0) { ey = Math.max(1, body >> 2); ex = Math.max(1, half - 2); }
    // legs: under the body, in two poses
    const legs = [];
    for (let x = 0; x < half - 1; x++) if (m[body - 1][x] && (legs.length === 0 || x - legs[legs.length - 1] > 1) && R() < 0.55) legs.push(x);
    if (!legs.length) legs.push(Math.max(0, half - 2));
    const frames = [];
    for (let pose = 0; pose < 2; pose++) for (let eye = 0; eye < 3; eye++) {
      const f = m.map(r => r.slice());
      for (const lx of legs) {
        const ox = pose ? (lx & 1 ? 1 : -1) : 0;
        f[body][lx] = f[body][w - 1 - lx] = 1;
        const bx = Math.max(0, Math.min(half - 1, lx + ox));
        f[body + 1][bx] = f[body + 1][w - 1 - bx] = 1;
      }
      // eye: 0 looking right, 1 looking left, 2 shut
      const L = [ex, w - 1 - ex];
      for (const x of L) { f[ey][x] = eye === 2 ? 4 : 3; }
      if (eye < 2) { const dx = eye === 0 ? 1 : -1; for (const x of L) if (f[ey][x + dx] !== undefined && f[ey][x + dx]) f[ey][x + dx] = 4; }
      frames.push(f);
    }
    return frames;
  }

  P.addPixel({
    name: 'Hatchery', fam: 'Sprites', sizes: [50, 80], fps: 8,
    listens: 'Clap and the creatures hop.',
    recipe: 'A nursery of creatures, each a mirrored body grown from noise and shaded from one palette: they bob, look about, blink and shuffle their feet, and now and then an egg wobbles, cracks and hatches a new one.',
    make(R, U, g) {
      const { n, d } = g, sc = scheme(R), k = R.pick([1, 2, 2, 3, 3, 4]), cell = n / k, inp = g.input;
      // two to a row on the big grid: draw them at double size so they fill their cells
      const big2 = k === 2 && n >= 80;
      const sz = big2 ? Math.min(15, Math.max(7, Math.round(cell * 0.72 / 2) - 2)) : Math.min(15, Math.max(7, Math.round(cell * 0.62))), scale = big2 ? 2 : Math.max(1, Math.floor(cell * 0.8 / (sz + 2)));
      const ground = sc.ground[0], floor = sc.ground[1], line = BLACK;
      const deco = R.pick(['plain', 'grid', 'dots', 'nests']);
      g.trait('Palette', sc.name); g.trait('Brood', k * k); g.trait('Floor', cap(deco)); g.trait('Grid', n);
      const shell = [hex('#8a7a66'), hex('#e8dcc4'), WHITE];
      const make = (born) => {
        const w = sz | 1, frames = creatureMasks(R, w, sz), ramp = R.pick(sc.ramps), accent = R.pick(sc.ramps.filter(r => r !== ramp)) || ramp;
        const egg = Array.from({ length: sz }, (_, y) => Uint8Array.from({ length: w }, (_, x) => { const u = (x + 0.5 - w / 2) / (w * 0.42), v = (y + 0.5 - sz * 0.55) / (sz * 0.5); return u * u + v * v * (v < 0 ? 0.8 : 1) < 1 ? (R() < 0.08 ? 2 : 1) : 0; }));
        return { spr: frames.map(f => shadeSprite(f, ramp, accent, line)), egg: shadeSprite(egg, shell, accent, line), w: w + 2, h: sz + 2, phase: R.int(0, 30), blink: R.int(24, 60), look: R.int(30, 90), born };
      };
      const herd = Array.from({ length: k * k }, () => make(-10));
      let next = k === 1 ? 7 : 2;
      const hops = new Float32Array(k * k).fill(-9), alt = g.alt, nestDark = X.mixPk(sc.ramps[0][0], BLACK, 0.3);
      return (t, dt, f) => {
        // Listen: a clap sets every creature hopping, each a moment after the last
        if (inp.listening && inp.beats()) for (let j = 0; j < hops.length; j++) if (t - hops[j] > 0.5) hops[j] = t + alt() * 0.25;
        d.fill(ground);
        if (deco === 'grid') for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (x % cell < 1 || y % cell < 1) d[y * n + x] = floor; }
        if (deco === 'dots') for (let y = 2; y < n; y += 4) for (let x = (y >> 2) & 1 ? 2 : 0; x < n; x += 4) d[y * n + x] = floor;
        if (t > next) { next = t + R.range(1.6, 3.2) * (k === 1 ? 4 : k === 2 ? 2 : 1); herd[R.int(0, herd.length - 1)] = make(t); }
        herd.forEach((c, j) => {
          const W = c.w * scale, H = c.h * scale, cx = (j % k) * cell + (cell - W) / 2, cy = (j / k | 0) * cell + (cell - H) / 2;
          // a nest or a soft oval shadow underneath (smaller while the creature is in the air)
          const hp = t - hops[j], air = hp > 0 && hp < 0.45 ? Math.sin(hp / 0.45 * Math.PI) : 0, lift = Math.round(air * 3) * scale;
          const sy = Math.round(cy + H - scale), rx = W * (deco === 'nests' ? 0.55 : 0.4) * (1 - air * 0.3), ry = scale + 0.5, mx = cx + W / 2;
          for (let y = -scale; y <= scale; y++) {
            const w = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2));
            for (let x = Math.round(mx - w); x < Math.round(mx + w); x++) X.put(g, x, sy + y, deco === 'nests' ? ((x + y) & 1 ? sc.ramps[0][0] : y > 0 ? nestDark : floor) : floor);
          }
          const age = t - c.born;
          if (age < 1.6) {                     // an egg wobbles, then cracks
            const wob = age < 1.1 ? Math.round(Math.sin(age * 22) * (age > 0.5 ? 1 : 0)) * scale : 0;
            blit(g, c.egg, cx + wob, cy, false, scale);
            if (age > 1.1) { const yy = Math.round(cy + H * 0.45); for (let x = 2; x < c.w - 2; x++) X.rect(g, cx + x * scale, yy + ((x & 1) ? 0 : scale), scale, scale, line); }
            return;
          }
          const pose = ((f + c.phase) >> 2) & 1, blink = (f + c.phase) % c.blink < 2, look = ((f + c.phase) / c.look | 0) & 1;
          const spr = c.spr[pose * 3 + (blink ? 2 : look)], bob = pose ? 0 : scale;
          blit(g, spr, cx, cy + bob - scale - lift, false, scale);
          if (age < 2.2) {                     // the shell's halves fall away
            const a = (age - 1.6) / 0.6, top = c.egg.slice(0, c.h >> 1);
            blit(g, top, cx - a * 4 * scale, cy - a * 6 * scale, false, scale);
          }
        });
      };
    },
  });

  // ---------- 102 Fleet ----------
  // A ship faces right: a hull that tapers to the nose, swept wings, tail fins,
  // a canopy, engines at the back; shaded with light from above.
  function shipSprite(R, L, ramp, accent, glass) {
    const H = Math.max(3, Math.round(L * R.range(0.26, 0.38))), h = 2 * H + 1, w = L, mid = H;
    const m = Array.from({ length: h }, () => new Uint8Array(w));
    const hullW = R.range(0.3, 0.55), noseLen = R.range(0.2, 0.4), wingAt = R.range(0.12, 0.45), wingLen = R.range(0.2, 0.38), span = R.range(0.7, 1), fins = R.bool(0.6), finH = R.range(0.4, 0.8);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      let e = H * hullW;
      if (u > 1 - noseLen) e *= Math.pow((1 - u) / noseLen, 0.6);
      if (u < 0.06) e *= 0.8;
      if (u >= wingAt && u <= wingAt + wingLen) e = Math.max(e, H * span * (1 - (u - wingAt) / wingLen * 0.85));
      if (fins && u < 0.14) e = Math.max(e, H * finH * (1 - u / 0.14));
      const top = Math.round(e);
      for (let y = mid - top; y <= mid + top; y++) if (y >= 0 && y < h) m[y][x] = 1;
    }
    // accent bands across the wings and a stripe down the hull
    const band = Math.round((wingAt + wingLen * 0.5) * (w - 1));
    for (let y = 0; y < h; y++) if (m[y][band] && Math.abs(y - mid) > 1) m[y][band] = 2;
    if (R.bool(0.5)) for (let x = 2; x < w - 3; x++) if (m[mid][x]) m[mid][x] = 2;
    // canopy
    const cp = Math.round(w * R.range(0.62, 0.78));
    for (let x = cp; x < Math.min(w - 1, cp + R.int(2, 3)); x++) if (m[mid - 1] && m[mid - 1][x]) m[mid - 1][x] = 5;
    // engines
    for (let y = mid - 1; y <= mid + 1; y++) if (m[y][0]) m[y][0] = 4;
    const out = Array.from({ length: h + 2 }, () => new Uint32Array(w + 2));
    const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[y][x] : 0);
    // lit from above like a cylinder: a bright band along the top of each column,
    // the base colour, a half shadow and a dark underside, with a glint on the long hull
    for (let x = 0; x < w; x++) {
      let top = -1, bot = -1;
      for (let y = 0; y < h; y++) if (m[y][x]) { if (top < 0) top = y; bot = y; }
      if (top < 0) continue;
      const span = Math.max(1, bot - top), mids = x > w * 0.2 && x < w * 0.75;
      for (let y = top; y <= bot; y++) {
        const v = m[y][x];
        if (!v) continue;
        let c;
        if (v === 4) c = y === top ? hex('#4a4a56') : hex('#2a2a33');
        else if (v === 5) c = y < mid - 1 || !at(x, y - 1) ? glass[2] : glass[1];
        else {
          const r = v === 2 ? accent : ramp, q = (y - top) / span;
          c = !at(x, y - 1) || q < 0.17 ? r[2] : q < 0.5 ? r[1] : q < 0.78 || at(x, y + 1) ? X.mixPk(r[1], r[0], 0.55) : r[0];
          if (mids && v === 1 && y === top + 1 && span >= 4) c = X.mixPk(r[2], WHITE, 0.45);
        }
        out[y + 1][x + 1] = c;
      }
    }
    for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) if (!out[y][x] && (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y))) out[y][x] = BLACK;
    return { spr: out, w: w + 2, h: h + 2, mid: mid + 1 };
  }

  // the lab's helpers for Fleet (import-daily-issue.mjs)
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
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
  const wpick = (R, opts) => { let s = 0; for (const o of opts) s += o[1]; let r = R() * s; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };

  // ---------- 101 Hatchery ----------
  // A creature: a mirrored blob grown by smoothing noise, one connected body,
  // eyes with pupils, legs in two poses, maybe spots, horns or antennae.
  const flPal = a => a.map(hex);
  const flH32 = x => { x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0; x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

  const FL_SECTORS = {
    'Deep Orbit': {
      sky: flPal(['#060918', '#0a1028', '#111a3a', '#1a264e', '#263664']),
      neb: flPal(['#182854', '#264076', '#385c94']),
      planet: flPal(['#0e1a34', '#1b325a', '#2e5282', '#4a76a6']),
      ring: flPal(['#223656', '#3c5a80', '#6688ae']),
      ink: hex('#050816'),
      stars: flPal(['#3c4e78', '#7d96c4', '#dce8ff', '#ffe8bc']),
      flame: flPal(['#d4483c', '#f28a38', '#ffd86b', '#fff6dc']),
      boltA: hex('#ff6858'), boltB: hex('#5cd4ff'),
      cloud: flPal(['#141e3c', '#24365e', '#3c5686', '#5e7eaa']),
    },
    'Solar Dawn': {
      sky: flPal(['#0e081c', '#1c1032', '#341a46', '#5c2a50', '#8c4452']),
      neb: flPal(['#46224a', '#743658', '#a85662']),
      planet: flPal(['#1c122e', '#38224a', '#643a5e', '#9c5a6c']),
      ring: flPal(['#3c2444', '#6e4260', '#b4747c']),
      ink: hex('#0c0616'),
      stars: flPal(['#684878', '#a682a8', '#f2d8e4', '#ffe2a4']),
      flame: flPal(['#d44058', '#f28246', '#ffd268', '#fff4d8']),
      boltA: hex('#ff8654'), boltB: hex('#82d4ff'),
      cloud: flPal(['#2c183c', '#52284e', '#86425a', '#c6746c']),
    },
    'Crimson Nebula': {
      sky: flPal(['#120612', '#200c1e', '#34142c', '#4c1e3a', '#6a2c48']),
      neb: flPal(['#3a1630', '#602446', '#8c3a5e']),
      planet: flPal(['#221020', '#441e34', '#70324c', '#a24e68']),
      ring: flPal(['#462238', '#743c54', '#ac6478']),
      ink: hex('#100510'),
      stars: flPal(['#744462', '#b07894', '#f4d4e0', '#ffdc9e']),
      flame: flPal(['#cc3852', '#f47842', '#ffce62', '#fff4d4']),
      boltA: hex('#ff7282'), boltB: hex('#68dcff'),
      cloud: flPal(['#2e1226', '#52203a', '#803452', '#b65c72']),
    },
    'Emerald Drift': {
      sky: flPal(['#061016', '#0a1c24', '#102c36', '#1a404c', '#265864']),
      neb: flPal(['#143640', '#20525e', '#327480']),
      planet: flPal(['#0c202a', '#183c48', '#285e6a', '#44848c']),
      ring: flPal(['#1c3e48', '#346874', '#58949c']),
      ink: hex('#050c12'),
      stars: flPal(['#3a6470', '#74a4b0', '#d2f0f4', '#ffe8b4']),
      flame: flPal(['#d65432', '#f4923a', '#ffdc6e', '#fff6dc']),
      boltA: hex('#ff8c48'), boltB: hex('#76f0d2'),
      cloud: flPal(['#102630', '#1c404c', '#2e626e', '#4c8c94']),
    },
    'Amber Dust': {
      sky: flPal(['#100b08', '#1e140e', '#302016', '#462e1e', '#62422a']),
      neb: flPal(['#382418', '#5a3a22', '#825632']),
      planet: flPal(['#1e1612', '#3a2a20', '#5e4432', '#8a6648']),
      ring: flPal(['#3e2c20', '#6a4e36', '#a07c58']),
      ink: hex('#0d0806'),
      stars: flPal(['#6c5442', '#aa8e72', '#f2e0c8', '#ffe09c']),
      flame: flPal(['#d64234', '#f28236', '#ffd264', '#fff6da']),
      boltA: hex('#ff8240'), boltB: hex('#78ccff'),
      cloud: flPal(['#261a12', '#442e1e', '#6c4a30', '#9c704c']),
    },
  };

  const FL_LIVERIES = {
    'Ivory & Crimson': { hull: flPal(['#5a647c', '#98a6be', '#d6e0ec', '#f8f6ee']), trim: flPal(['#8c2432', '#d43c46', '#ff7a68']), glass: flPal(['#22587c', '#4cb4dc', '#ccf4ff']) },
    'Cobalt & Gold': { hull: flPal(['#365084', '#6088c2', '#9ec2ec', '#e4f2ff']), trim: flPal(['#8e5c1c', '#d89a2c', '#ffe278']), glass: flPal(['#2c6472', '#5cc4c8', '#d4fff8']) },
    'Steel & Amber': { hull: flPal(['#4a566a', '#7c8ba4', '#b8c6da', '#eef4fa']), trim: flPal(['#94481c', '#e07a2c', '#ffc862']), glass: flPal(['#1e5274', '#46a8d6', '#c8f0ff']) },
    'Ochre & Teal': { hull: flPal(['#6c5030', '#ae8450', '#e0b87c', '#faf0d4']), trim: flPal(['#1c5c64', '#329ca0', '#86e4dc']), glass: flPal(['#264c72', '#529cd4', '#ccf0ff']) },
    'Obsidian & Rose': { hull: flPal(['#32304c', '#58567c', '#9294ba', '#dce0f6']), trim: flPal(['#942654', '#e0487c', '#ffa6c4']), glass: flPal(['#6a2c68', '#c85cc4', '#ffd8f8']) },
    'Gilded White': { hull: flPal(['#7a6e5e', '#bab09e', '#ebe4d4', '#fffdf4']), trim: flPal(['#9a6c1c', '#e4b038', '#fff098']), glass: flPal(['#2c5a88', '#5cb4ec', '#dcffff']) },
  };

  // Build one starship sprite for a given class (0 flagship, 1 cruiser, 2 dart, 3 carrier)
  // and medium style ('std', 'chrome', 'grid', 'abyssal').
  function buildFleetShip(R, cls, L, pal, style, ink) {
    const H = cls === 0 ? Math.max(5, Math.round(L * 0.31))
      : cls === 1 ? Math.max(4, Math.round(L * 0.34))
        : cls === 2 ? Math.max(3, Math.round(L * 0.33))
          : Math.max(4, Math.round(L * 0.30));
    const h = 2 * H + 1, w = Math.max(10, L), mid = H;
    const m = Array.from({ length: h }, () => new Uint8Array(w));
    const sweep = R.range(0.16, 0.42), wingLen = R.range(0.24, 0.40), hullK = cls === 3 ? 0.56 : cls === 0 ? 0.36 : cls === 1 ? 0.28 : 0.24;
    const noseK = cls === 3 ? 0.16 : cls === 2 ? 0.46 : 0.30;
    const fwdSweep = cls === 1 && R.bool(0.32);

    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      let e = H * hullK;
      if (u > 1 - noseK) e *= Math.pow((1 - u) / noseK, cls === 2 ? 0.78 : 0.58);
      if (u < 0.08) e *= 0.85;
      if (cls === 3) {
        // Catamaran twin-boom freighter / carrier (sleek twin-needle liquid-chrome catamaran in chrome edition)
        const taper = style === 'chrome' ? 0.64 : 0.82;
        const outer = H * (u < taper ? (style === 'chrome' ? 0.72 * Math.pow(Math.min(1, u / 0.14), 0.35) : 0.78) : (style === 'chrome' ? 0.72 : 0.78) * Math.pow(1 - (u - taper) / (1 - taper), style === 'chrome' ? 0.75 : 1));
        const inner = u > 0.16 && u < (style === 'chrome' ? 0.66 : 0.72) ? Math.max(1, Math.round(H * 0.26)) : 0;
        const top = Math.round(outer);
        for (let y = mid - top; y <= mid + top; y++) {
          if (y >= 0 && y < h && (Math.abs(y - mid) >= inner || u <= 0.18 || u >= 0.68 || Math.abs(u - 0.44) < 0.06)) m[y][x] = 1;
        }
        continue;
      }
      if (style === 'abyssal') {
        // Graceful swept-back crescent manta / nautilus bio-cruiser profile
        const bodyH = H * (cls === 2 ? 0.28 : 0.34) * (u > 0.72 ? Math.pow((1 - u) / 0.28, 0.7) : (0.55 + 0.45 * Math.sin(u * Math.PI)));
        const wingStart = 0.22, wingEnd = 0.80;
        let wingTop = bodyH, wingBot = 0;
        if (u >= wingStart && u <= wingEnd) {
          const wt = (u - wingStart) / (wingEnd - wingStart);
          // Leading edge curves gently back; trailing edge scoops inward for a crisp crescent manta silhouette
          const lead = H * 0.98 * Math.sin(Math.pow(wt, 0.65) * Math.PI);
          wingTop = Math.max(bodyH, lead);
          if (wt < 0.36 && cls !== 2) wingBot = Math.max(0, Math.round(H * 0.34 * (1 - wt / 0.36)));
        }
        const top = Math.round(wingTop);
        const coreB = Math.round(bodyH);
        for (let y = mid - top; y <= mid + top; y++) {
          if (y < 0 || y >= h) continue;
          const ay = Math.abs(y - mid);
          if (ay <= coreB || ay >= wingBot) m[y][x] = 1;
        }
        continue;
      } else if (style === 'grid') {
        // Sleek angular Tron light-jet / cyber-stealth delta profile
        const bodyH = H * (cls === 0 ? 0.34 : cls === 1 ? 0.28 : 0.24) * (u > 0.62 ? Math.pow((1 - u) / 0.38, 0.88) : 1);
        let wingTop = bodyH;
        const w0 = cls === 0 ? 0.14 : 0.10, w1 = cls === 0 ? 0.68 : 0.72;
        if (u >= w0 && u <= w1) {
          const wt = (u - w0) / (w1 - w0);
          // Razor swept-back angular delta wing with sharp trailing cutoff
          const delta = H * (cls === 2 ? 0.94 : 0.98) * (1 - wt * 0.86);
          wingTop = Math.max(wingTop, delta);
        }
        // Crisp rear stabilizer tail-fin spikes on flagship & cruisers
        if (u < 0.12 && cls <= 1) wingTop = Math.max(wingTop, H * 0.72 * (1 - u / 0.12));
        const top = Math.round(wingTop);
        const notch = u > 0.10 && u < 0.22 && cls <= 1 ? Math.max(1, Math.round(H * 0.36)) : 0;
        for (let y = mid - top; y <= mid + top; y++) {
          if (y < 0 || y >= h) continue;
          const ay = Math.abs(y - mid);
          if (!notch || ay <= Math.round(bodyH) || ay >= notch) m[y][x] = 1;
        }
        continue;
      } else if (style === 'chrome') {
        // Liquid Mercury Chrome: sleek needle-prow fuselage + sharp swept-back crescent chrome blade wings
        const noseT = u > 0.48 ? Math.pow((1 - u) / 0.52, 0.78) : Math.pow(Math.min(1, u / 0.18), 0.40);
        const bodyH = H * (cls === 0 ? 0.36 : cls === 1 ? 0.30 : 0.24) * noseT;
        let wingTop = bodyH;
        const w0 = cls === 0 ? 0.14 : 0.10, w1 = cls === 0 ? 0.64 : 0.70;
        if (u >= w0 && u <= w1) {
          const wt = (u - w0) / (w1 - w0);
          // Razor swept-back liquid-chrome wing: tall near trailing root, tapering sharply forward into the fuselage
          const blade = H * (cls === 2 ? 0.90 : 0.98) * Math.pow(1 - wt, 0.72) * Math.min(1, wt * 5.2);
          wingTop = Math.max(wingTop, blade);
        }
        // Sleek rear dorsal tail-fin spike on flagship & cruisers
        if (u < 0.15 && cls <= 1) wingTop = Math.max(wingTop, H * 0.56 * (1 - u / 0.15));
        const top = Math.round(wingTop);
        const scoop = u >= 0.10 && u < 0.24 && cls <= 1 ? Math.max(1, Math.round(H * 0.36 * (1 - (u - 0.10) / 0.14))) : 0;
        for (let y = mid - top; y <= mid + top; y++) {
          if (y < 0 || y >= h) continue;
          const ay = Math.abs(y - mid);
          if (!scoop || ay <= Math.round(bodyH) || ay >= scoop + Math.round(bodyH * 0.45)) m[y][x] = 1;
        }
        continue;
      } else {
        if (u >= sweep && u <= sweep + wingLen) {
          const tW = (u - sweep) / wingLen;
          const prof = fwdSweep ? (0.25 + 0.75 * tW) : (1 - tW * 0.82);
          e = Math.max(e, H * (cls === 2 ? 0.92 : 0.96) * prof);
        }
        if (u < 0.16 && cls !== 3) e = Math.max(e, H * (cls === 0 ? 0.68 : 0.56) * (1 - u / 0.16));
      }
      const top = Math.round(e);
      for (let y = mid - top; y <= mid + top; y++) if (y >= 0 && y < h) m[y][x] = 1;
    }

    // Flagship bridge superstructure (or cyber-jet dorsal spire)
    if (cls === 0) {
      const bx0 = Math.round(w * 0.24), bx1 = Math.round(w * 0.46);
      for (let x = bx0; x <= bx1; x++) {
        let top = mid;
        while (top > 1 && m[top - 1][x]) top--;
        if (top > 1) m[top - 1][x] = 1;
        if (top > 2 && x > bx0 && x < bx1) m[top - 2][x] = (x === bx1 - 1 ? 5 : 1);
      }
      // Prow spire / antenna
      if (w >= 24) m[mid][w - 1] = 2;
    }
    if (style === 'grid' && cls <= 1) {
      // Razor forward-swept energy stabilizer fin
      const cx0 = Math.round(w * 0.20), cx1 = Math.round(w * 0.42);
      for (let x = cx0; x <= cx1; x++) {
        let top = mid;
        while (top > 1 && m[top - 1][x]) top--;
        if (top > 1 && x <= cx0 + ((cx1 - cx0) >> 1)) m[top - 1][x] = 2;
      }
    }

    // Accent trim: wing stripes + hull racing stripe
    const band = Math.round((sweep + wingLen * 0.42) * (w - 1));
    for (let y = 0; y < h; y++) if (m[y][band] && Math.abs(y - mid) > 1) m[y][band] = 2;
    if (cls <= 1 || R.bool(0.5)) for (let x = 2; x < w - 3; x++) if (m[mid][x] === 1) m[mid][x] = 2;

    // Canopy / bridge windows / carrier portholes
    if (cls === 3) {
      for (let x = Math.round(w * 0.24); x < Math.round(w * 0.72); x += 3) {
        if (m[mid - 2] && m[mid - 2][x]) m[mid - 2][x] = 5;
        if (m[mid + 2] && m[mid + 2][x]) m[mid + 2][x] = 5;
      }
    } else {
      const cp = Math.round(w * (cls === 2 ? 0.56 : 0.64));
      const clen = cls === 0 ? 3 : 2;
      for (let x = cp; x < Math.min(w - 1, cp + clen); x++) {
        if (m[mid - 1] && m[mid - 1][x]) m[mid - 1][x] = 5;
        if (cls === 0 && m[mid] && m[mid][x]) m[mid][x] = 5;
      }
    }

    // Engine ports at stern
    const engines = [];
    if (cls === 0 || cls === 3) {
      const eo = Math.max(1, Math.min(H - 1, Math.round(H * 0.42)));
      for (const ey of [mid - eo, mid, mid + eo]) if (ey >= 0 && ey < h && m[ey][0]) { m[ey][0] = 4; engines.push(ey + 1); }
    } else {
      for (let ey = mid - 1; ey <= mid + 1; ey++) if (ey >= 0 && ey < h && m[ey][0]) m[ey][0] = 4;
      engines.push(mid + 1);
    }
    if (!engines.length) engines.push(mid + 1);

    const out = Array.from({ length: h + 2 }, () => new Uint32Array(w + 2));
    const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[y][x] : 0);

    if (style === 'chrome') {
      // Liquid Mercury Chrome: authentic mirror-chrome reflection shader!
      // High-contrast top razor-white specular -> bright mirror chrome -> sharp dark obsidian horizon band -> coloured metallic bounce -> dark lower rim.
      const { dark, band, mid: midC, hi, spec, bounce, acc, glass } = pal;
      for (let x = 0; x < w; x++) {
        let top = -1, bot = -1;
        for (let y = 0; y < h; y++) if (m[y][x]) { if (top < 0) top = y; bot = y; }
        if (top < 0) continue;
        const span = Math.max(1, bot - top);
        const u = x / Math.max(1, w - 1);
        // Subtle organic horizon ripple along fuselage length so chrome reads as liquid metal
        const horShift = Math.sin(u * 5.2) * 0.05;
        for (let y = top; y <= bot; y++) {
          const v = m[y][x];
          if (!v) continue;
          const topE = !at(x, y - 1), botE = !at(x, y + 1);
          const q = (y - top) / span;
          let c;
          if (v === 5) {
            // Obsidian mirror cockpit visor with razor specular glint
            c = topE ? spec : y < mid ? glass[2] : glass[0];
          } else if (v === 4) {
            // Engine nozzle port glowing hot
            c = y === mid ? acc[3] : acc[2];
          } else if (topE) {
            // Blazing razor-white specular ridge along every upward-facing chrome contour
            c = (x > 1 && x < w - 1) ? spec : hi;
          } else if (botE) {
            // Crisp dark-metal underside rim with subtle reflected bounce near prow
            c = (u > 0.55 && span >= 3) ? band : dark;
          } else if (v === 2 && Math.abs(y - mid) > 1) {
            // Sculpted chrome bevel seam reflecting environment accent
            c = q < 0.45 ? spec : q < 0.62 ? dark : acc[2];
          } else {
            // True sky-horizon-ground chrome reflection curve
            const r = q + horShift;
            if (r < 0.22) c = (y === top + 1 && u > 0.16 && u < 0.84) ? spec : hi;
            else if (r < 0.40) c = hi;
            else if (r < 0.50) c = midC;
            else if (r < 0.62) c = dark;       // signature razor-sharp dark mirror horizon band!
            else if (r < 0.74) c = band;
            else if (r < 0.88) c = bounce;     // warm/cool reflected horizon glow on underside curve
            else c = band;
          }
          // Razor prow glint at needle nose tip
          if (x >= w - 2 && Math.abs(y - mid) <= 1) c = spec;
          out[y + 1][x + 1] = c;
        }
      }
      // 1-cell deep obsidian separator outline so razor-white chrome rims pop with maximum contrast
      for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
        if (!out[y][x] && (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y))) out[y][x] = ink;
      }
      return { spr: out, w: w + 2, h: h + 2, mid: mid + 1, engines, cls };
    }

    if (style === 'abyssal') {
      // Translucent bioluminescent organism: dark membrane inside, glowing rim & dorsal spots!
      const mem = pal.mem, midC = pal.mid, rim = pal.rim, acc = pal.acc, core = pal.core;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const v = m[y][x];
        if (!v) continue;
        const border = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1);
        const topEdge = !at(x, y - 1);
        let c = mem;
        if (v === 5) c = core;
        else if (topEdge) c = core;
        else if (border) c = rim;
        else if (v === 2 && ((x + y) & 1)) c = acc;
        else if (Math.abs(y - mid) <= 1 && x % 3 === 1 && x > 2 && x < w - 2) c = acc;
        else if (Math.abs(y - mid) <= 2) c = midC;
        out[y + 1][x + 1] = c;
      }
      for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
        if (!out[y][x] && (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y))) out[y][x] = ink;
      }
      return { spr: out, w: w + 2, h: h + 2, mid: mid + 1, engines, cls };
    }

    if (style === 'grid') {
      // Lightcycle Squadron: glossy obsidian core + razor-bright neon edge outline + blazing energy circuit veins
      const hull = pal.hull, neon = pal.neon, acc = pal.acc;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const v = m[y][x];
        if (!v) continue;
        const topE = !at(x, y - 1), botE = !at(x, y + 1), lftE = !at(x - 1, y), rgtE = !at(x + 1, y);
        const border = topE || botE || lftE || rgtE;
        let c = hull[0];
        if (v === 5) c = acc[3];
        else if (v === 4) c = acc[3];
        else if (x >= w - 2 && Math.abs(y - mid) <= 1) c = neon[2];
        else if (topE) c = neon[2];
        else if (border) c = neon[1];
        else if (v === 2) c = (y === mid) ? acc[2] : neon[1];
        else if (y === mid && x > 2 && x < w - 2) c = acc[2];
        else if (((x - y) & 7) === 2) c = hull[2];
        else if (y < mid) c = hull[1];
        out[y + 1][x + 1] = c;
      }
      // 1-cell tinted cyber-void separator outline so neon rims pop razor-sharp over gridlines & landmarks
      for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
        if (!out[y][x] && (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y))) out[y][x] = ink;
      }
      return { spr: out, w: w + 2, h: h + 2, mid: mid + 1, engines, cls };
    }

    // Standard shaded cylindrical hulls (lit cleanly from above-left)
    const hull = pal.hull, trim = pal.trim, glass = pal.glass;
    for (let x = 0; x < w; x++) {
      let top = -1, bot = -1;
      for (let y = 0; y < h; y++) if (m[y][x]) { if (top < 0) top = y; bot = y; }
      if (top < 0) continue;
      const span = Math.max(1, bot - top), mids = x > w * 0.18 && x < w * 0.78;
      for (let y = top; y <= bot; y++) {
        const v = m[y][x];
        if (!v) continue;
        let c;
        if (v === 4) c = y === top ? hull[1] : hull[0];
        else if (v === 5) c = (!at(x, y - 1) || y < mid) ? glass[2] : glass[1];
        else if (v === 2) {
          const q = (y - top) / span;
          c = !at(x, y - 1) || q < 0.25 ? trim[2] : q < 0.72 ? trim[1] : trim[0];
        } else {
          const q = (y - top) / span;
          c = !at(x, y - 1) ? hull[3] : q < 0.26 ? hull[2] : q < 0.66 ? hull[1] : hull[0];
          if (mids && y === top + 1 && span >= 4) c = hull[3];
        }
        out[y + 1][x + 1] = c;
      }
    }
    // 1-cell ambient-tinted outline (NEVER neutral #000000!)
    for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
      if (!out[y][x] && (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y))) out[y][x] = ink;
    }
    return { spr: out, w: w + 2, h: h + 2, mid: mid + 1, engines, cls };
  }

  // Build small pre-shaded faceted asteroid sprite for Asteroid Field landmark.
  function buildAsteroid(R, rad, ramp, ink) {
    const s = rad * 2 + 3, cx = rad + 1, cy = rad + 1;
    const m = Array.from({ length: s }, () => new Uint8Array(s));
    const a0 = R.range(0, U.TAU), a1 = R.range(0, U.TAU);
    for (let y = 1; y < s - 1; y++) for (let x = 1; x < s - 1; x++) {
      const dx = x - cx, dy = y - cy, ang = Math.atan2(dy, dx);
      const r = rad * (0.82 + 0.18 * Math.sin(ang * 3 + a0) + 0.1 * Math.cos(ang * 5 + a1));
      if (dx * dx + dy * dy <= r * r) m[y][x] = 1;
    }
    const out = Array.from({ length: s }, () => new Uint32Array(s));
    for (let y = 1; y < s - 1; y++) for (let x = 1; x < s - 1; x++) {
      if (!m[y][x]) continue;
      const lit = (-(x - cx) * 0.6 - (y - cy) * 0.8) / Math.max(1, rad);
      out[y][x] = lit > 0.35 ? ramp[3] : lit > -0.05 ? ramp[2] : lit > -0.45 ? ramp[1] : ramp[0];
    }
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      if (!out[y][x] && ((y > 0 && m[y - 1][x]) || (y + 1 < s && m[y + 1][x]) || (x > 0 && m[y][x - 1]) || (x + 1 < s && m[y][x + 1]))) out[y][x] = ink;
    }
    return { spr: out, w: s, h: s };
  }

  // Fast integer-bounded sprite blit (flip mirrors horizontally)
  function flBlit(d, n, spr, w, h, x0, y0, flip) {
    const ix = Math.round(x0), iy = Math.round(y0);
    const sy0 = Math.max(0, -iy), sy1 = Math.min(h, n - iy);
    const sx0 = Math.max(0, -ix), sx1 = Math.min(w, n - ix);
    for (let y = sy0; y < sy1; y++) {
      const row = spr[y], dst = (iy + y) * n + ix;
      if (flip) {
        for (let x = sx0; x < sx1; x++) { const c = row[w - 1 - x]; if (c) d[dst + x] = c; }
      } else {
        for (let x = sx0; x < sx1; x++) { const c = row[x]; if (c) d[dst + x] = c; }
      }
    }
  }

  // Crisp 1-cell ring into packed buffer
  function flRing(d, n, cx, cy, r, col) {
    if (r < 0.7) return;
    const steps = Math.max(12, Math.round(r * 6.5));
    for (let i = 0; i < steps; i++) {
      const a = i / steps * U.TAU;
      const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r);
      if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = col;
    }
  }

  // the lab's helpers for Fleet (import-daily-issue.mjs)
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
  P.addPixel({
    name: 'Fleet', countTraits: ["Formation","Livery","Rare Find"], seed: 1, fam: 'Sprites', sizes: [80, 100], fps: 12,
    interactive: 'Tap anywhere to fire a flare salvo and summon a dart escort; hold and drag to deploy a steering beacon that bends the fleet.',
    recipe: 'Starship armadas built to one light: flagships, cruisers, interceptors and twin-hull carriers crossing ringed worlds, orbital arcs, asteroid belts and dawn cloud decks in V-wedge, convoy, skirmish, patrol or warp formations.',
    make(R, U, g) {
      const { n, d } = g, inp = g.input, scN = n / 100;
      const leg = legOf(g, 'Fleet', ['Quicksilver Vanguard', 'Lightcycle Squadron', 'Abyssal Armada']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const wchoose = (rng, home, opts) => { const v = wpick(rng, opts); return g.home ? home : v; };

      // Standard traits rolled cleanly from R (never shifted by leg)
      const sectorName = wchoose(R, 'Deep Orbit', [['Deep Orbit', 22], ['Solar Dawn', 22], ['Crimson Nebula', 20], ['Emerald Drift', 19], ['Amber Dust', 17]]);
      const formName = wchoose(R, 'V-Wedge', [['V-Wedge', 24], ['Convoy', 22], ['Skirmish', 22], ['Patrol', 18], ['Warp Jump', 14]]);
      const markName = wchoose(R, 'Ringed World', [['Ringed World', 24], ['Twin Moons', 20], ['Nebula Rift', 18], ['Orbital Ring', 15], ['Asteroid Field', 12], ['Cloud Horizon', 11]]);
      const livName = wchoose(R, 'Ivory & Crimson', [['Ivory & Crimson', 24], ['Cobalt & Gold', 22], ['Steel & Amber', 20], ['Ochre & Teal', 18], ['Obsidian & Rose', 10], ['Gilded White', 6]]);

      let sec = FL_SECTORS[sectorName];
      let liv = FL_LIVERIES[livName];
      let style = 'std';
      let ink = sec.ink;
      let flame = sec.flame;
      let boltA = sec.boltA, boltB = sec.boltB;
      let activeForm = formName;

      // Legendary configuration (all sub-traits drawn strictly from leg.R)
      let legCfg = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          // 0: Quicksilver Vanguard (Metal: Liquid Mercury Chrome hulls, razor speculars & dark obsidian space)
          style = 'chrome';
          const alloy = wpick(LR, [['Liquid Mercury', 38], ['Solar Titanium', 34], ['Prism Chrome', 28]]);
          const backdrop = wpick(LR, [['Eclipse Ring', 36], ['Chrome Horizon', 34], ['Starburst Rift', 30]]);
          const wake = wpick(LR, [['Mercury Beads', 38], ['Specular Streaks', 32], ['Glint Slipstream', 30]]);
          activeForm = wpick(LR, [['V-Wedge', 42], ['Convoy', 30], ['Skirmish', 28]]);
          const flipScene = LR.bool(0.5);
          T(g, 'Alloy', alloy); T(g, 'Backdrop', backdrop); T(g, 'Wake', wake); T(g, 'Formation', activeForm);
          const chSets = {
            'Liquid Mercury': {
              sky: flPal(['#040710', '#070c1a', '#0c1428', '#131e38']),
              ink: hex('#03050d'),
              dark: hex('#141e32'), band: hex('#344664'), mid: hex('#7a92b6'), hi: hex('#cedff4'), spec: hex('#f7fcff'),
              bounce: hex('#4ea6dc'),
              acc: flPal(['#16446e', '#349ae0', '#86e6ff', '#f2fdff']),
              glass: flPal(['#091428', '#2a6ea6', '#b2f0ff']),
              stars: flPal(['#384a6c', '#7c96be', '#d8e8ff', '#ffffff']),
            },
            'Solar Titanium': {
              sky: flPal(['#080610', '#100c1c', '#1a132a', '#261c3a']),
              ink: hex('#06040c'),
              dark: hex('#221828'), band: hex('#5a423e'), mid: hex('#ad9068'), hi: hex('#eed8a6'), spec: hex('#fffdf0'),
              bounce: hex('#dc943c'),
              acc: flPal(['#783410', '#d87620', '#ffca56', '#fff8d8']),
              glass: flPal(['#160e22', '#64468a', '#f2d4ff']),
              stars: flPal(['#5a4a68', '#a892b4', '#f4e4c4', '#fffcf0']),
            },
            'Prism Chrome': {
              sky: flPal(['#060412', '#0c0820', '#140e32', '#1f1748']),
              ink: hex('#05030e'),
              dark: hex('#1a1436'), band: hex('#4c3474'), mid: hex('#789ccc'), hi: hex('#d8e4ff'), spec: hex('#fbfdff'),
              bounce: hex('#d85eb8'),
              acc: flPal(['#581c76', '#be42dc', '#72f0ff', '#f4feff']),
              glass: flPal(['#101634', '#2c8ab8', '#baf8ff']),
              stars: flPal(['#4a3e72', '#9288c4', '#e4e8ff', '#ffffff']),
            },
          };
          const ch = chSets[alloy];
          // Contrasting Obsidian Gunmetal chrome finish for Skirmish opposing wing
          const rivalCh = {
            ...ch,
            dark: ch.ink, band: ch.dark, mid: ch.band, hi: ch.mid, spec: ch.acc[2], bounce: ch.acc[1],
            acc: [ch.dark, ch.band, ch.hi, ch.spec],
          };
          liv = ch; ink = ch.ink;
          flame = ch.acc;
          boltA = ch.spec; boltB = ch.acc[2];
          const horY = Math.round(n * 0.74);
          legCfg = { id: 0, alloy, backdrop, wake, flipScene, ch, rivalCh, horY };
        } else if (leg.id === 1) {
          // 1: Lightcycle Squadron (Tron-like pitch-dark cyber void, glowing perspective grid floor & light-ribbons)
          style = 'grid';
          const circuit = wpick(LR, [['Cyan & Amber', 38], ['Amber & Cyan', 34], ['Violet & Ice', 28]]);
          const arena = wpick(LR, [['Cyber Sun', 34], ['Recognizer Arch', 33], ['Data Spire', 33]]);
          const lightwall = wpick(LR, [['Stepped Walls', 34], ['Solid Ribbons', 33], ['Pulse Trails', 33]]);
          activeForm = wpick(LR, [['V-Wedge', 42], ['Skirmish', 33], ['Convoy', 25]]);
          const arenaFlip = LR.bool(0.5);
          const horRatio = LR.range(0.61, 0.67);
          T(g, 'Circuit', circuit); T(g, 'Arena', arena); T(g, 'Lightwall', lightwall); T(g, 'Formation', activeForm);
          const grSets = {
            'Cyan & Amber': {
              sky: flPal(['#040712', '#060c1d', '#09132b', '#0d1d3e']),
              floor: flPal(['#040814', '#071022', '#0a1830']),
              grid: flPal(['#0c3e5e', '#1488b8', '#42deff', '#dcfcff']),
              hull: flPal(['#070c1c', '#111e38', '#243e68']),
              neon: flPal(['#1494c8', '#42e4ff', '#e8fdff']),
              acc: flPal(['#8c2a0c', '#ea6216', '#ffae38', '#fff4d0']),
              ink: hex('#040712'),
            },
            'Amber & Cyan': {
              sky: flPal(['#080410', '#10081a', '#1a0d26', '#28132c']),
              floor: flPal(['#090512', '#120a1c', '#1e1026']),
              grid: flPal(['#662810', '#c8581a', '#ff9e36', '#fff2cc']),
              hull: flPal(['#100918', '#1e122c', '#3a2446']),
              neon: flPal(['#c8581a', '#ff9e36', '#fff2cc']),
              acc: flPal(['#0c4c6e', '#1cb8ea', '#76f2ff', '#ecfeff']),
              ink: hex('#080410'),
            },
            'Violet & Ice': {
              sky: flPal(['#060412', '#0c0820', '#160e34', '#241648']),
              floor: flPal(['#070514', '#100a26', '#1a113a']),
              grid: flPal(['#521a76', '#a834dc', '#f26eff', '#ffe8ff']),
              hull: flPal(['#0d081e', '#1a1236', '#342460']),
              neon: flPal(['#a834dc', '#f26eff', '#ffecff']),
              acc: flPal(['#0c4a6c', '#20bae8', '#82f4ff', '#ecfeff']),
              ink: hex('#060412'),
            },
          };
          const gr = grSets[circuit];
          const rivalGr = { hull: gr.hull, neon: [gr.acc[1], gr.acc[2], gr.acc[3]], acc: [gr.grid[0], gr.grid[1], gr.grid[2], gr.grid[3]] };
          liv = { hull: gr.hull, neon: gr.neon, acc: gr.acc };
          ink = gr.ink;
          flame = [gr.acc[0], gr.acc[1], gr.acc[2], gr.acc[3]];
          boltA = gr.acc[2]; boltB = gr.neon[1];
          const horY = Math.round(n * horRatio);
          const floorH = Math.max(1, n - 1 - horY);
          const gridRowCol = new Uint32Array(n);
          for (let y = horY + 1; y < n; y++) {
            const f0 = (y - horY) / floorH;
            gridRowCol[y] = f0 > 0.48 ? gr.grid[2] : f0 > 0.16 ? gr.grid[1] : gr.grid[0];
          }
          legCfg = { id: 1, circuit, arena, lightwall, gr, rivalGr, horY, floorH, arenaFlip, gridRowMask: new Uint8Array(n), gridRowCol };
        } else {
          // 2: Abyssal Armada
          style = 'abyssal';
          const glow = wpick(LR, [['Cyan & Violet', 40], ['Coral & Gold', 35], ['Seafoam & Aqua', 25]]);
          const depths = wpick(LR, [['Light Shafts', 38], ['Thermal Vents', 32], ['Spore Bloom', 30]]);
          const wake = wpick(LR, [['Plasma Tendrils', 38], ['Spore Wake', 32], ['Sonar Rings', 30]]);
          activeForm = wpick(LR, [['V-Wedge', 45], ['Convoy', 30], ['Patrol', 25]]);
          T(g, 'Glow', glow); T(g, 'Depths', depths); T(g, 'Wake', wake); T(g, 'Formation', activeForm);
          const abSets = {
            'Cyan & Violet': {
              sky: flPal(['#040816', '#070f26', '#0b183a', '#10224e', '#162e62']),
              shaft: flPal(['#0c1d44', '#143064', '#1e4884']),
              mem: hex('#0e2246'), mid: hex('#226498'), rim: hex('#56e6ff'), acc: hex('#d868ff'), core: hex('#dffcff'),
              ink: hex('#040714'), vent: hex('#7a32b4'),
            },
            'Coral & Gold': {
              sky: flPal(['#061018', '#0a1a26', '#102636', '#183448', '#22465c']),
              shaft: flPal(['#122e40', '#1c445a', '#2a5e76']),
              mem: hex('#261828'), mid: hex('#8a3846'), rim: hex('#ff8268'), acc: hex('#ffd466'), core: hex('#fff2d4'),
              ink: hex('#050d14'), vent: hex('#d45c44'),
            },
            'Seafoam & Aqua': {
              sky: flPal(['#051014', '#081a20', '#0d2830', '#143842', '#1c4a56']),
              shaft: flPal(['#0e303a', '#184854', '#246672']),
              mem: hex('#0c2a30'), mid: hex('#227468'), rim: hex('#7cf0a4'), acc: hex('#5cd8ff'), core: hex('#e4fff4'),
              ink: hex('#040c10'), vent: hex('#2ea488'),
            },
          };
          const ab = abSets[glow];
          liv = ab; ink = ab.ink;
          flame = [ab.mid, ab.acc, ab.rim, ab.core];
          boltA = ab.rim; boltB = ab.acc;
          legCfg = { id: 2, glow, depths, wake, ab };
        }
      }
      let rf = null, navBeacon = null, shieldOpt = null, rfData = null, extraData = null;
      if (!leg) {
        T(g, 'Sector', sectorName);
        T(g, 'Formation', formName);
        T(g, 'Landmark', markName);
        T(g, 'Livery', livName);
        rf = rareOf(g, 'Fleet', 'Icy Comet', 'Space Whale');
        T(g, 'Rare Find', rf.label);
        const E = extraOf(g, 'Fleet');
        navBeacon = g.home ? 'Wingtip Strobe' : wpick(E, [['Wingtip Strobe', 26], ['Relay Buoys', 22], ['Jump Gate', 20], ['Meteor Shower', 18], ['Signal Array', 14]]);
        shieldOpt = g.home ? 'Hull Bare' : wpick(E, [['Hull Bare', 28], ['Amber Aegis', 20], ['Ion Halo', 20], ['Twin Drones', 18], ['Gold Pennant', 14]]);
        T(g, 'Nav Beacon', navBeacon);
        T(g, 'Shielding', shieldOpt);
        extraData = {
          gateX: Math.round(n * (E.bool(0.5) ? 0.16 : 0.84)),
          gateY: Math.round(n * (markName === 'Cloud Horizon' ? 0.20 : E.bool(0.5) ? 0.18 : 0.80)),
          buoys: [
            { x: Math.round(n * 0.14), y: Math.round(n * 0.16), ph: 0 },
            { x: Math.round(n * 0.52), y: Math.round(n * (markName === 'Cloud Horizon' ? 0.12 : 0.88)), ph: 2.1 },
            { x: Math.round(n * 0.86), y: Math.round(n * 0.22), ph: 4.2 },
          ],
          meteors: Array.from({ length: 3 }, (_, i) => ({ x0: E.range(0.18, 0.95) * n, y0: E.range(0.06, 0.36) * n, ph: i * 19 + E.int(0, 11) })),
          satY: Math.round(n * (markName === 'Cloud Horizon' ? 0.15 : 0.85)),
          satDir: E.bool(0.5) ? 1 : -1,
        };
        if (rf.tier === 1) {
          rfData = {
            x0: rf.R.range(0.62, 0.88) * n,
            y0: rf.R.range(0.12, 0.26) * n,
            dir: rf.R.bool(0.5) ? -1 : 1,
            tailLen: Math.round(n * 0.24),
          };
        } else if (rf.tier === 2) {
          const lane = markName === 'Cloud Horizon' ? 0.14 : (rf.R.bool(0.5) ? 0.14 : 0.82);
          rfData = {
            x0: rf.R.range(0.22, 0.72) * n,
            y0: Math.round(n * lane),
            dir: rf.R.bool(0.5) ? 1 : -1,
            ph: rf.R.range(0, U.TAU),
          };
        }
      }

      // ---------- Precompute static background layer (0.01 ms copy per frame!) ----------
      const bg = new Uint32Array(n * n);
      const putBg = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < n && y >= 0 && y < n) bg[y * n + x] = c; };

      const fillSkyGrad = (ramp, invert) => {
        const k = ramp.length - 1;
        for (let y = 0; y < n; y++) {
          const tY = invert ? (1 - y / (n - 1)) : (y / (n - 1));
          const v = tY * (k + 0.6) - 0.3, b = Math.floor(v), f = v - b;
          const row = y * n;
          for (let x = 0; x < n; x++) {
            const idx = Math.max(0, Math.min(k, f > 0.65 && (f - 0.65) / 0.35 > X.dith4(x, y) ? b + 1 : b));
            bg[row + x] = ramp[idx];
          }
        }
      };

      const drawDiscBg = (cx, cy, rad, ramp, lx, ly, banded) => {
        const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(n - 1, Math.ceil(cy + rad));
        const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(n - 1, Math.ceil(cx + rad));
        for (let y = y0; y <= y1; y++) {
          const dy = (y + 0.5 - cy) / rad, row = y * n;
          for (let x = x0; x <= x1; x++) {
            const dx = (x + 0.5 - cx) / rad, q = dx * dx + dy * dy;
            if (q > 1) continue;
            const z = Math.sqrt(1 - q);
            let lit = dx * lx + dy * ly + z * 0.52;
            if (banded) lit += Math.sin((dy + Math.sin(dx * 2.5) * 0.08) * 13) * 0.14;
            const v = lit + (X.dith4(x, y) - 0.5) * 0.26;
            const k = ramp.length - 1;
            const idx = Math.max(0, Math.min(k, Math.floor((v + 0.55) * (k + 0.6) / 1.35)));
            bg[row + x] = ramp[idx];
          }
        }
      };

      const drawRingArc = (cx, cy, rx, ry, tilt, ringRamp, front, pr) => {
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        const y0 = Math.max(0, Math.floor(cy - rx - 4)), y1 = Math.min(n - 1, Math.ceil(cy + rx + 4));
        const x0 = Math.max(0, Math.floor(cx - rx - 4)), x1 = Math.min(n - 1, Math.ceil(cx + rx + 4));
        for (let y = y0; y <= y1; y++) {
          const row = y * n;
          for (let x = x0; x <= x1; x++) {
            const ox = x + 0.5 - cx, oy = y + 0.5 - cy;
            const u = (ox * ct + oy * st) / rx, v = (-ox * st + oy * ct) / ry;
            const rr = u * u + v * v;
            if (rr < 0.54 || rr > 1.0) continue;
            if (front ? v < 0 : v >= 0) continue;
            if (!front && ox * ox + oy * oy < pr * pr) continue;
            const band = rr > 0.82 ? ringRamp[2] : rr > 0.68 ? ringRamp[1] : ringRamp[0];
            if ((rr > 0.74 && rr < 0.78) && ((x + y) & 1)) continue;
            bg[row + x] = band;
          }
        }
      };

      const asteroids = [];

      if (legCfg && legCfg.id === 0) {
        // ---- Quicksilver Vanguard: Dark Obsidian Space + High-Contrast Chrome Monument ----
        const { ch, backdrop, flipScene, horY } = legCfg;
        fillSkyGrad(ch.sky, backdrop !== 'Chrome Horizon');

        // Helper: render a mirror-polished liquid-mercury sphere into bg
        const drawChromeOrb = (cx, cy, rad) => {
          const y0 = Math.max(0, Math.floor(cy - rad - 1)), y1 = Math.min(n - 1, Math.ceil(cy + rad + 1));
          const x0 = Math.max(0, Math.floor(cx - rad - 1)), x1 = Math.min(n - 1, Math.ceil(cx + rad + 1));
          for (let y = y0; y <= y1; y++) {
            const dy = (y + 0.5 - cy) / rad, row = y * n;
            for (let x = x0; x <= x1; x++) {
              const dx = (x + 0.5 - cx) / rad, q = dx * dx + dy * dy;
              if (q > 1) continue;
              const z = Math.sqrt(1 - q);
              // Razor specular dot high-left, sky reflection top, sharp dark horizon equator, bounce underneath
              const specD = (dx + 0.36) * (dx + 0.36) + (dy + 0.42) * (dy + 0.42);
              let col;
              if (specD < 0.065) col = ch.spec;
              else if (specD < 0.16) col = ch.hi;
              else if (dy < -0.10 + Math.sin(dx * 3) * 0.05) col = z > 0.55 ? ch.hi : ch.mid;
              else if (dy < 0.16 + Math.sin(dx * 3) * 0.05) col = ch.dark;
              else if (dy < 0.46) col = z > 0.5 ? ch.bounce : ch.band;
              else col = ch.dark;
              bg[row + x] = col;
            }
          }
        };

        if (backdrop === 'Eclipse Ring') {
          // Massive pitch-obsidian eclipsed body with blazing liquid-chrome corona & diamond-ring flare!
          const ecx = Math.round(n * (flipScene ? 0.74 : 0.26));
          const ecy = Math.round(n * 0.54);
          const er = n * 0.24;
          const haloR = er * 1.58;
          const y0 = Math.max(0, Math.floor(ecy - haloR)), y1 = Math.min(n - 1, Math.ceil(ecy + haloR));
          const x0 = Math.max(0, Math.floor(ecx - haloR)), x1 = Math.min(n - 1, Math.ceil(ecx + haloR));
          for (let y = y0; y <= y1; y++) {
            const dy = y - ecy, row = y * n;
            for (let x = x0; x <= x1; x++) {
              const dx = x - ecx, dist = Math.hypot(dx, dy);
              if (dist > haloR) continue;
              if (dist < er - 0.9) {
                // Pitch-dark obsidian eclipse disc with faint curved chrome reflection rim
                const nearEdge = dist > er - 2.6 && (dx * (flipScene ? -1 : 1) + dy * -0.8) > 0;
                bg[row + x] = nearEdge ? ch.band : ch.ink;
              } else if (dist <= er + 1.1) {
                // Blazing mirror-chrome corona ring
                const hot = (dx * (flipScene ? -0.7 : 0.7) - dy * 0.7) > 0;
                bg[row + x] = hot ? ch.spec : ch.hi;
              } else {
                const fHalo = 1 - (dist - er) / (haloR - er);
                const bias = 0.72 + 0.28 * ((dx * (flipScene ? -0.7 : 0.7) - dy * 0.7) / Math.max(1, dist));
                const q = fHalo * fHalo * bias + (X.dith4(x, y) - 0.5) * 0.24;
                if (q > 0.56) bg[row + x] = ch.acc[2];
                else if (q > 0.30) bg[row + x] = ch.acc[1];
                else if (q > 0.14) bg[row + x] = ch.acc[0];
              }
            }
          }
          // Razor diamond-ring specular flare spike on upper lit rim
          const fx = Math.round(ecx + (flipScene ? -er * 0.72 : er * 0.72));
          const fy = Math.round(ecy - er * 0.70);
          for (let k = -11; k <= 11; k++) {
            const ak = Math.abs(k);
            const c = ak <= 2 ? ch.spec : ak <= 6 ? ch.hi : ch.acc[2];
            putBg(fx + k, fy, c);
            putBg(fx, fy + k, c);
            if (ak <= 5) { putBg(fx + k, fy + k, ak <= 2 ? ch.hi : ch.acc[1]); putBg(fx + k, fy - k, ak <= 2 ? ch.hi : ch.acc[1]); }
          }
          // Twin tiny orbiting mercury droplet moons
          drawChromeOrb(ecx + (flipScene ? -er * 1.45 : er * 1.45), ecy + er * 0.65, Math.max(3, Math.round(n * 0.042)));
        } else if (backdrop === 'Chrome Horizon') {
          // Liquid-mercury mirror planetary limb across bottom 26% with razor specular sheen & reflected glow
          // Subtle upper-sky specular light beam illuminating the horizon
          const sunX = Math.round(n * (flipScene ? 0.28 : 0.72));
          for (let y = 0; y < horY; y++) {
            const row = y * n;
            const fy = y / Math.max(1, horY);
            for (let x = 0; x < n; x++) {
              const dx = Math.abs(x - sunX) / (n * 0.42);
              const q = fy * fy * Math.max(0, 1 - dx) + (X.dith4(x, y) - 0.5) * 0.24;
              if (q > 0.68) bg[row + x] = ch.acc[1];
              else if (q > 0.38) bg[row + x] = ch.acc[0];
            }
          }
          // Curved liquid-chrome horizon surface
          for (let x = 0; x < n; x++) {
            const u = (x - n * 0.5) / (n * 0.5);
            const curveY = Math.round(horY + u * u * n * 0.045);
            const sunDist = Math.abs(x - sunX) / (n * 0.26);
            for (let y = curveY; y < n; y++) {
              const dy = y - curveY;
              let col;
              if (dy === 0) col = sunDist < 0.85 ? ch.spec : ch.hi;
              else if (dy === 1) col = sunDist < 0.65 ? ch.hi : ch.mid;
              else if (dy === 2) col = sunDist < 0.45 ? ch.acc[2] : ch.band;
              else if (dy < 6) col = ch.dark;
              else {
                // Rippling liquid-mercury mirror bands + dazzling specular column under the key light
                const wave = Math.sin(dy * 0.85 + Math.sin(x * 0.14) * 1.1);
                const gl = Math.max(0, 1 - sunDist * (0.75 + dy * 0.04));
                if (gl > 0.58 && (dy & 1) === 0) col = ch.spec;
                else if (gl > 0.34 && wave > 0.0) col = ch.hi;
                else if (gl > 0.18 && wave > 0.25) col = ch.acc[2];
                else if (wave > 0.62) col = ch.band;
                else col = dy > 14 ? ch.ink : ch.dark;
              }
              bg[y * n + x] = col;
            }
          }
          // Key-star specular glint perched right on the chrome horizon
          for (let k = -8; k <= 8; k++) {
            const ak = Math.abs(k);
            const c = ak <= 2 ? ch.spec : ak <= 5 ? ch.hi : ch.acc[2];
            putBg(sunX + k, horY, c);
            if (ak <= 5) putBg(sunX, horY + k, c);
          }
        } else {
          // Starburst Rift: razor diagonal silver-chrome light-blade cutting obsidian space + floating liquid-mercury orbs
          const slope = flipScene ? -0.58 : 0.58;
          const off = flipScene ? 0.78 : 0.22;
          for (let y = 0; y < n; y++) {
            const row = y * n, v = y / n;
            for (let x = 0; x < n; x++) {
              const u = x / n;
              const dist = Math.abs(v - (off + u * slope + Math.sin(u * 7.5) * 0.025));
              if (dist < 0.16) {
                const q = (1 - dist / 0.16);
                const qd = q * q + (X.dith4(x, y) - 0.5) * 0.22;
                if (dist < 0.007) bg[row + x] = ch.spec;
                else if (dist < 0.017) bg[row + x] = ch.hi;
                else if (qd > 0.54) bg[row + x] = ch.acc[2];
                else if (qd > 0.30) bg[row + x] = ch.acc[1];
                else if (qd > 0.14) bg[row + x] = ch.acc[0];
              }
            }
          }
          // Floating mirror-chrome mercury spheres catching the rift light
          const orbs = flipScene
            ? [[0.20, 0.24, 0.095], [0.80, 0.76, 0.072], [0.68, 0.18, 0.045]]
            : [[0.80, 0.24, 0.095], [0.20, 0.76, 0.072], [0.32, 0.18, 0.045]];
          for (const [ox, oy, or] of orbs) drawChromeOrb(n * ox, n * oy, Math.max(3, Math.round(n * or)));
        }
      } else if (legCfg && legCfg.id === 1) {
        // ---- Lightcycle Squadron: Pitch-Dark Cyber Void + Arena Horizon + Perspective Grid Floor ----
        const { gr, arena, horY, arenaFlip, gridRowMask } = legCfg;
        // 1. Upper dark cyber void sky (dithered subtle glow concentrated low near horizon)
        for (let y = 0; y < horY; y++) {
          const tY = Math.pow(y / Math.max(1, horY - 1), 2.1);
          const v = tY * (gr.sky.length - 0.5), b = Math.floor(v), f = v - b, row = y * n;
          for (let x = 0; x < n; x++) {
            const idx = Math.max(0, Math.min(gr.sky.length - 1, f > 0.55 && (f - 0.55) / 0.45 > X.dith4(x, y) ? b + 1 : b));
            bg[row + x] = gr.sky[idx];
          }
        }
        // Subtle cyber-horizon atmospheric rim right above horY
        for (let x = 0; x < n; x++) {
          if (horY >= 2) bg[(horY - 2) * n + x] = (x & 1) ? gr.sky[3] : gr.grid[0];
          if (horY >= 1) bg[(horY - 1) * n + x] = gr.grid[0];
        }

        // 2. Arena Landmark rising dramatically from the cyber horizon
        if (arena === 'Recognizer Arch') {
          const drawArch = (cx, archW, archH, bright) => {
            const x0 = Math.round(cx - archW * 0.5), x1 = Math.round(cx + archW * 0.5);
            const yTop = Math.max(4, horY - archH);
            const legW = Math.max(3, Math.round(archW * 0.20));
            const barH = Math.max(4, Math.round(archH * 0.24));
            const edgeC = bright ? gr.grid[2] : gr.grid[1];
            const hotC = bright ? gr.grid[3] : gr.grid[2];
            const ribC = bright ? gr.grid[1] : gr.grid[0];
            for (let y = yTop; y < horY; y++) {
              const inBar = y < yTop + barH;
              const lean = Math.round((y - yTop) * 0.08);
              const lx0 = x0 - lean, lx1 = x0 + legW - lean;
              const rx0 = x1 - legW + lean, rx1 = x1 + lean;
              for (let x = lx0; x <= rx1; x++) {
                if (x < 0 || x >= n) continue;
                const solid = inBar || (x <= lx1) || (x >= rx0);
                if (!solid) continue;
                const isOuter = y === yTop || x === lx0 || x === rx1;
                const isInner = (!inBar && (x === lx1 || x === rx0)) || (y === yTop + barH - 1 && x > lx1 && x < rx0);
                let col = gr.hull[0];
                if (y === yTop) col = hotC;
                else if (isOuter || isInner) col = edgeC;
                else if (inBar && y === yTop + (barH >> 1) && x > x0 + 2 && x < x1 - 2) col = bright ? gr.acc[2] : ribC;
                else if (!inBar && ((y - yTop) % 5 === 0)) col = ribC;
                bg[y * n + x] = col;
              }
            }
            // Recognizer central core slit + twin beacon pylons on top
            if (bright) {
              const mx = Math.round(cx), my = yTop + (barH >> 1);
              for (let dx = -2; dx <= 2; dx++) putBg(mx + dx, my, Math.abs(dx) <= 1 ? gr.acc[3] : gr.acc[2]);
              for (let k = 1; k <= 3; k++) { putBg(x0 + 1, yTop - k, k === 3 ? gr.acc[2] : edgeC); putBg(x1 - 1, yTop - k, k === 3 ? gr.acc[2] : edgeC); }
            }
          };
          const mainX = arenaFlip ? n * 0.34 : n * 0.66;
          const subX = arenaFlip ? n * 0.78 : n * 0.22;
          drawArch(subX, Math.round(n * 0.22), Math.round(n * 0.20), false);
          drawArch(mainX, Math.round(n * 0.38), Math.round(n * 0.36), true);
        } else if (arena === 'Cyber Sun') {
          const sunX = arenaFlip ? n * 0.36 : n * 0.62;
          const sunR = Math.round(n * 0.23);
          const sunY = horY - Math.round(sunR * 0.34);
          for (let y = Math.max(2, sunY - sunR); y < horY; y++) {
            const dy = y - sunY, row = y * n;
            // Iconic razor-sharp cyber-sun horizontal void scanline slices widening toward the horizon
            const visY = (y - (sunY - sunR)) / Math.max(1, horY - (sunY - sunR));
            if (visY > 0.44 && ((y - horY) % 4 === 0 || (visY > 0.72 && (y - horY + 1) % 4 === 0))) continue;
            for (let x = Math.max(0, Math.floor(sunX - sunR)); x <= Math.min(n - 1, Math.ceil(sunX + sunR)); x++) {
              const dx = x - sunX, rr = dx * dx + dy * dy;
              if (rr > sunR * sunR) continue;
              const rim = rr > (sunR - 1.3) * (sunR - 1.3);
              bg[row + x] = rim && dy < 0 ? gr.acc[3] : visY < 0.28 ? gr.acc[3] : visY < 0.56 ? gr.acc[2] : visY < 0.80 ? gr.acc[1] : gr.acc[0];
            }
          }
          // Low angular neon-rimmed cyber mesas flanking the horizon
          for (let x = 0; x < n; x++) {
            const dSun = Math.abs(x - sunX) / sunR;
            if (dSun < 0.88) continue;
            const u = x / n;
            const hM = Math.round(Math.max(2, (Math.abs(Math.sin(u * 9.5 + (arenaFlip ? 1.1 : 0))) * 7 + Math.abs(Math.cos(u * 19)) * 3) * Math.min(1, (dSun - 0.88) * 2.2)));
            const topY = Math.max(4, horY - hM);
            for (let y = topY; y < horY; y++) bg[y * n + x] = y === topY ? gr.grid[2] : (x % 7 === 0 ? gr.grid[0] : gr.hull[0]);
          }
        } else {
          // Data Spire: faceted wireframe cyber-citadel peaks + blazing orbital uplink beams
          const peaks = arenaFlip
            ? [[0.24, 0.34, 0.16], [0.58, 0.22, 0.14], [0.80, 0.38, 0.17]]
            : [[0.20, 0.38, 0.17], [0.46, 0.22, 0.14], [0.76, 0.34, 0.16]];
          for (const [pxF, phF, pwF] of peaks) {
            const px = Math.round(pxF * n), ph = Math.round(phF * n), pw = Math.round(pwF * n);
            for (let y = Math.max(3, horY - ph); y < horY; y++) {
              const frac = (y - (horY - ph)) / Math.max(1, ph);
              const hw = Math.max(0, Math.round(frac * pw));
              for (let x = Math.max(0, px - hw); x <= Math.min(n - 1, px + hw); x++) {
                const isEdge = x === px - hw || x === px + hw || x === px;
                const isBand = ((horY - y) % 6 === 0);
                bg[y * n + x] = x === px && y < horY - ph + 4 ? gr.grid[3] : isEdge ? gr.grid[2] : isBand ? gr.grid[1] : (x < px ? gr.hull[1] : gr.hull[0]);
              }
            }
          }
          // Twin vertical orbital uplink laser beams shooting up from the tall spires
          for (const [pxF, phF] of [peaks[0], peaks[2]]) {
            const bx = Math.round(pxF * n), topSpire = Math.max(3, horY - Math.round(phF * n));
            for (let y = 0; y < topSpire; y++) {
              bg[y * n + bx] = (y & 3) === 0 ? gr.acc[3] : gr.acc[2];
              if (bx > 0 && (y & 1) === 0) bg[y * n + bx - 1] = gr.grid[0];
              if (bx < n - 1 && (y & 1) === 0) bg[y * n + bx + 1] = gr.grid[0];
            }
            putBg(bx, topSpire, gr.acc[3]);
          }
        }

        // 3. Lower Perspective Floor base + razor-bright horizon beam + perspective horizontal gridlines
        const floorH = Math.max(1, n - 1 - horY);
        for (let y = horY; y < n; y++) {
          const frac = (y - horY) / floorH;
          const baseC = frac < 0.22 ? gr.floor[2] : frac < 0.58 ? gr.floor[1] : gr.floor[0];
          const row = y * n;
          for (let x = 0; x < n; x++) bg[row + x] = baseC;
        }
        // Blazing horizon beam
        for (let x = 0; x < n; x++) {
          bg[horY * n + x] = ((x & 3) === 0) ? gr.grid[3] : gr.grid[2];
          if (horY + 1 < n) bg[(horY + 1) * n + x] = gr.grid[1];
        }
        // True perspective-spaced horizontal gridlines (tight near horizon, wide near bottom)
        let lastGy = n + 4;
        for (let k = 0; k < 12; k++) {
          const gy = Math.round(horY + floorH / (1 + k * 0.48));
          if (gy <= horY + 1 || gy >= n || lastGy - gy < 2) continue;
          lastGy = gy;
          gridRowMask[gy] = 1;
          const frac = (gy - horY) / floorH;
          const lineC = frac > 0.50 ? gr.grid[2] : frac > 0.18 ? gr.grid[1] : gr.grid[0];
          const row = gy * n;
          for (let x = 0; x < n; x++) bg[row + x] = lineC;
        }
      } else if (legCfg && legCfg.id === 2) {
        // ---- Abyssal Armada Static Depths ----
        const { ab, depths } = legCfg;
        fillSkyGrad(ab.sky, true);
        if (depths === 'Light Shafts') {
          for (let y = 0; y < n; y++) {
            const row = y * n, fade = Math.max(0, 1 - y / (n * 0.92));
            for (let x = 0; x < n; x++) {
              const u = (x - y * 0.42) / n;
              const beam = Math.sin(u * 19) * 0.5 + 0.5;
              const beam2 = Math.sin(u * 11 + 1.4) * 0.5 + 0.5;
              const v = (beam * beam * 0.65 + beam2 * 0.35) * fade;
              if (v > 0.34 + (X.dith4(x, y) - 0.5) * 0.25) bg[row + x] = v > 0.68 ? ab.shaft[2] : v > 0.48 ? ab.shaft[1] : ab.shaft[0];
            }
          }
        } else if (depths === 'Thermal Vents') {
          // Craggy abyssal volcanic chimneys along bottom with glowing mineral vents
          const vents = [[0.20, 0.19], [0.54, 0.24], [0.83, 0.17]];
          for (let x = 0; x < n; x++) {
            const u = x / n;
            let hV = 0.08 + 0.04 * Math.sin(u * 17 + 0.4) + 0.025 * Math.cos(u * 31);
            for (const [vx, vh] of vents) {
              const dV = Math.abs(u - vx);
              if (dV < 0.09) hV = Math.max(hV, vh * (1 - dV / 0.09) + 0.06);
            }
            const topY = Math.max(n - Math.round(n * 0.28), n - Math.round(n * hV));
            for (let y = topY; y < n; y++) bg[y * n + x] = y === topY ? ab.shaft[2] : y === topY + 1 ? ab.shaft[0] : ab.ink;
          }
          for (const [vxF, vhF] of vents) {
            const vx = Math.round(vxF * n), vy = n - Math.round((vhF + 0.06) * n);
            putBg(vx, vy, ab.core); putBg(vx - 1, vy, ab.acc); putBg(vx + 1, vy, ab.acc);
            putBg(vx, vy - 1, ab.rim); putBg(vx, vy + 1, ab.vent);
          }
        } else {
          // Spore Bloom: soft bokeh rings in deep background
          for (let k = 0; k < 10; k++) {
            const bx = flH32(k * 71 + 3) * n, by = flH32(k * 97 + 11) * n, br = 3 + flH32(k * 43 + 5) * 7;
            flRing(bg, n, bx, by, br, ab.shaft[1]);
            if (br > 5) flRing(bg, n, bx, by, br - 1, ab.shaft[0]);
          }
        }
      } else {
        // ---- Standard Sector & Celestial Landmark ----
        fillSkyGrad(sec.sky, sectorName === 'Deep Orbit' || sectorName === 'Emerald Drift');
        // Subtle dithered nebula ribbon across every sector for atmospheric depth
        const nSlope = R.range(-0.45, 0.45), nOff = R.range(0.28, 0.72);
        const nW = markName === 'Nebula Rift' ? 0.30 : 0.16;
        for (let y = 0; y < n; y++) {
          const row = y * n;
          for (let x = 0; x < n; x++) {
            const u = x / n, v = y / n;
            const dN = Math.abs(v - (nOff + (u - 0.5) * nSlope + Math.sin(u * 6.5) * 0.06));
            if (dN < nW) {
              const q = 1 - dN / nW + (X.dith4(x, y) - 0.5) * 0.38;
              if (q > 0.72) bg[row + x] = sec.neb[2];
              else if (q > 0.45) bg[row + x] = sec.neb[1];
              else if (q > 0.22) bg[row + x] = sec.neb[0];
            }
          }
        }

        if (markName === 'Ringed World') {
          const px = g.home ? n * 0.18 : R.pick([0.16, 0.84]) * n;
          const py = g.home ? n * 0.84 : R.pick([0.82, 0.86, 0.16]) * n;
          const pr = n * (g.home ? 0.22 : R.range(0.18, 0.25));
          const tilt = px < n * 0.5 ? -0.34 : 0.34;
          drawRingArc(px, py, pr * 2.05, pr * 0.46, tilt, sec.ring, false, pr);
          drawDiscBg(px, py, pr, sec.planet, -0.58, -0.52, true);
          drawRingArc(px, py, pr * 2.05, pr * 0.46, tilt, sec.ring, true, pr);
        } else if (markName === 'Twin Moons') {
          const side = R.bool(0.5) ? 1 : -1;
          const m1x = n * (side > 0 ? 0.20 : 0.80), m1y = n * 0.24, m1r = n * 0.15;
          drawDiscBg(m1x, m1y, m1r, sec.planet, -0.62, -0.48, false);
          drawDiscBg(m1x + side * n * 0.19, m1y + n * 0.10, n * 0.065, sec.ring, -0.62, -0.48, false);
        } else if (markName === 'Orbital Ring') {
          // Sweeping orbital megastructure arc across space with tiny lit beacons
          const rcx = n * 0.5, rcy = n * 1.42, rRad = n * 1.18;
          for (let x = 0; x < n; x++) {
            const dx = x - rcx, yArc = rcy - Math.sqrt(Math.max(1, rRad * rRad - dx * dx));
            const iy = Math.round(yArc);
            if (iy < 3 || iy >= n - 3) continue;
            bg[(iy - 1) * n + x] = sec.ring[2];
            bg[iy * n + x] = sec.ring[1];
            bg[(iy + 1) * n + x] = sec.ring[0];
            if (x % 9 === 0) { bg[(iy - 2) * n + x] = sec.ring[2]; bg[(iy + 2) * n + x] = sec.ring[0]; }
            if (x % 14 === 4) bg[iy * n + x] = sec.stars[3];
          }
        } else if (markName === 'Cloud Horizon') {
          // Dramatic low atmospheric twilight cloud deck along bottom 26%
          for (let x = 0; x < n; x++) {
            const u = x / n;
            const c1 = Math.round(n * (0.76 + 0.045 * Math.sin(u * 11 + 0.5) + 0.025 * Math.cos(u * 23)));
            const c2 = Math.round(n * (0.84 + 0.035 * Math.sin(u * 15 + 2.2) + 0.02 * Math.sin(u * 29)));
            for (let y = c1; y < n; y++) {
              const q = (y - c1) / Math.max(1, n - c1);
              let col = y === c1 ? sec.cloud[3] : q < 0.25 ? sec.cloud[2] : sec.cloud[1];
              if (y >= c2) col = y === c2 ? sec.cloud[2] : (y - c2 < 3 ? sec.cloud[1] : sec.cloud[0]);
              bg[y * n + x] = col;
            }
          }
        } else if (markName === 'Asteroid Field') {
          const countA = 6;
          for (let k = 0; k < countA; k++) {
            const rad = R.int(2, 4);
            asteroids.push({
              ...buildAsteroid(R, rad, sec.planet, ink),
              x: R.range(0, n), y: R.range(n * 0.14, n * 0.86),
              vx: -R.range(0.08, 0.22), vy: R.range(-0.02, 0.03),
            });
          }
        }
      }

      // ---------- Parallax Stars / Motes (fixed array, deterministic drift) ----------
      const starCount = style === 'grid' ? 28 : style === 'chrome' ? 44 : 54;
      const stars = Array.from({ length: starCount }, (_, i) => ({
        x: R.range(0, n), y: R.range(2, n - 3),
        z: R.pick([0.14, 0.34, 0.72]),
        ph: (i * 1.37) % U.TAU,
        ci: i % 4,
      }));

      // ---------- Build Fleet Squadron ----------
      const rivalLiv = FL_LIVERIES[livName === 'Cobalt & Gold' ? 'Ivory & Crimson' : 'Cobalt & Gold'];
      const makeShip = (cls, side, x, y, speedMul, useRival) => {
        const baseL = cls === 0 ? 30 : cls === 1 ? 21 : cls === 2 ? 13 : 24;
        const L = Math.max(10, Math.round((baseL + R.int(-2, 2)) * scN));
        const usePal = useRival ? (style === 'std' ? rivalLiv : style === 'grid' ? legCfg.rivalGr : style === 'chrome' ? legCfg.rivalCh : liv) : liv;
        const s = buildFleetShip(R, cls, L, usePal, style, ink);
        return Object.assign(s, {
          x, y, baseY: y, vy: 0,
          v: (0.28 + 5.5 / L) * speedMul * side,
          bob: R.range(0, U.TAU),
          side, cool: R.int(8, 28),
          escort: false, life: 9999, rival: !!useRival,
        });
      };

      const fleet = [];
      const bgShips = [];
      if (activeForm === 'V-Wedge') {
        const leadY = n * 0.44;
        fleet.push(
          makeShip(0, 1, n * 0.44, leadY - 7 * scN, 0.88, false),
          makeShip(1, 1, n * 0.24, leadY - 22 * scN, 0.88, false),
          makeShip(1, 1, n * 0.24, leadY + 12 * scN, 0.88, false),
          makeShip(2, 1, n * 0.07, leadY - 30 * scN, 0.88, false),
          makeShip(2, 1, n * 0.07, leadY + 24 * scN, 0.88, false),
        );
      } else if (activeForm === 'Convoy') {
        fleet.push(
          makeShip(3, 1, n * 0.50, n * 0.34, 0.78, false),
          makeShip(0, 1, n * 0.18, n * 0.56, 0.78, false),
          makeShip(2, 1, n * 0.66, n * 0.18, 0.95, false),
          makeShip(2, 1, n * 0.42, n * 0.74, 0.95, false),
          makeShip(1, 1, n * 0.08, n * 0.24, 0.85, false),
        );
      } else if (activeForm === 'Skirmish') {
        fleet.push(
          makeShip(0, 1, n * 0.14, n * 0.40, 0.72, false),
          makeShip(2, 1, n * 0.28, n * 0.20, 0.88, false),
          makeShip(2, 1, n * 0.24, n * 0.68, 0.88, false),
          makeShip(1, -1, n * 0.66, n * 0.36, 0.78, true),
          makeShip(2, -1, n * 0.58, n * 0.62, 0.92, true),
          makeShip(2, -1, n * 0.74, n * 0.18, 0.92, true),
        );
      } else if (activeForm === 'Patrol') {
        fleet.push(
          makeShip(0, 1, n * 0.40, n * 0.36, 0.86, false),
          makeShip(1, 1, n * 0.14, n * 0.58, 0.86, false),
          makeShip(1, -1, n * 0.62, n * 0.18, 0.82, false),
          makeShip(2, 1, n * 0.60, n * 0.66, 0.96, false),
        );
        // Distant silhouette patrol pair in far background
        bgShips.push(
          { x: n * 0.20, y: n * 0.14, v: 0.18, w: Math.max(5, Math.round(7 * scN)) },
          { x: n * 0.72, y: n * 0.82, v: -0.15, w: Math.max(5, Math.round(6 * scN)) },
        );
      } else {
        // Warp Jump: staggered fast strike echelon
        fleet.push(
          makeShip(0, 1, n * 0.52, n * 0.42, 1.25, false),
          makeShip(1, 1, n * 0.26, n * 0.22, 1.32, false),
          makeShip(1, 1, n * 0.24, n * 0.66, 1.28, false),
          makeShip(2, 1, n * 0.08, n * 0.44, 1.38, false),
        );
      }

      // Pre-built dart escort template for tap summoning (never touches R at runtime!)
      const escortSpr = buildFleetShip(R, 2, Math.max(10, Math.round(13 * scN)), liv, style, ink);

      const bolts = [], booms = [], flares = [], escorts = [], spores = [];
      let tapSeq = 0;
      const FL_GOLD_HI = hex('#fff6c8'), FL_GOLD = hex('#ffd25a'), FL_GOLD_DK = hex('#b87420');
      const FL_CYAN_HI = hex('#dffcff'), FL_CYAN = hex('#5ee6ff'), FL_CYAN_DK = hex('#1d7aa8');
      const FL_RED_HI = hex('#ff6e78'), FL_WHALE_BODY = hex('#2c5288'), FL_WHALE_HI = hex('#6aa8de'), FL_WHALE_BELLY = hex('#d8eefc'), FL_WHALE_DK = hex('#142544');

      // ---------- Frame Loop (fast, 100% deterministic, zero R() calls) ----------
      return (t, dt, f) => {
        d.set(bg);

        // 1. Handle taps: immediate flare ring + homing torpedo salvo + wingman escort!
        const taps = inp.taps();
        for (const tp of taps) {
          tapSeq++;
          const tx = Math.max(3, Math.min(n - 4, tp.x * n));
          const ty = Math.max(3, Math.min(n - 4, tp.y * n));
          flares.push({ x: tx, y: ty, age: 0, max: 16 });
          // Launch 2 homing bolts from nearest ships toward tap
          const sorted = fleet.slice().sort((a, b) => ((a.x - tx) ** 2 + (a.y - ty) ** 2) - ((b.x - tx) ** 2 + (b.y - ty) ** 2));
          for (let k = 0; k < Math.min(2, sorted.length); k++) {
            const s = sorted[k];
            const sx = s.v >= 0 ? s.x + s.w : s.x, sy = s.y + s.mid;
            const dx = tx - sx, dy = ty - sy, dist = Math.max(1, Math.hypot(dx, dy));
            bolts.push({ x: sx, y: sy, vx: dx / dist * 3.1, vy: dy / dist * 3.1, tx, ty, homing: true, c: k === 0 ? boltA : boltB, life: Math.min(28, Math.ceil(dist / 3.1) + 2), side: s.side });
          }
          // Summon a dart wingman escort zooming across the tap altitude (cap at 4)
          const side = (tapSeq & 1) ? 1 : -1;
          escorts.push({
            spr: escortSpr.spr, w: escortSpr.w, h: escortSpr.h, mid: escortSpr.mid, engines: escortSpr.engines,
            x: side > 0 ? -escortSpr.w + 2 : n - 2,
            y: Math.max(3, Math.min(n - escortSpr.h - 3, ty - escortSpr.mid)),
            v: side * 2.1, life: 70, bob: tapSeq * 1.7,
          });
          if (escorts.length > 4) escorts.shift();
          // Immediate bright spark burst at tap
          booms.push({ x: tx, y: ty, a: 0, big: true });
        }

        const steering = inp.down && inp.inside;
        const bx = steering ? inp.x * n : 0;
        const by = steering ? inp.y * n : 0;

        // 2. Stars / Lightcycle Perspective Grid / Blueprint Radar / Abyssal Bubbles / Warp Streaks
        if (style === 'grid') {
          const { gr, horY, floorH, gridRowMask, gridRowCol } = legCfg;
          const vpX = n * 0.5, gStep = Math.max(10, Math.round(n * 0.14));
          const scroll = (t * 15 * (steering ? 1.55 : 1)) % gStep;
          const invH = 1 / floorH, hotNode = gr.grid[3];
          // Fast incremental 3D perspective receding longitudinal gridlines + pinpoint intersection nodes
          for (let m = -8; m <= 8; m++) {
            const worldX = m * gStep - scroll;
            const xTop = vpX + worldX * 0.13;
            const stepX = (worldX * 1.42) * invH;
            let fx = xTop + stepX;
            for (let y = horY + 1; y < n; y++) {
              const nx = fx + stepX;
              let xa = (fx + 0.5) | 0, xb = (nx + 0.5) | 0;
              if (xa > xb) { const tmp = xa; xa = xb; xb = tmp; }
              if (xb >= 0 && xa < n) {
                if (xa < 0) xa = 0;
                if (xb >= n) xb = n - 1;
                const row = y * n, col = gridRowCol[y];
                for (let x = xa; x <= xb; x++) d[row + x] = col;
                if (gridRowMask[y]) d[row + ((xa + xb) >> 1)] = hotNode;
              }
              fx = nx;
            }
          }
          // Subtle cyber-void digital motes drifting in upper sky above horizon
          const skySpan = horY - 5, invN = 1 / n;
          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.x -= s.z * (steering ? 1.35 : 0.75);
            if (s.x < 0) s.x += n;
            const iy = ((s.y * invN * skySpan) | 0) + 2;
            const ix = s.x | 0;
            if (ix >= 0 && ix < n && iy >= 1 && iy < horY - 2) {
              const tw = ((f + s.ci * 5) & 7) === 0;
              d[iy * n + ix] = tw ? gr.neon[2] : s.z > 0.5 ? gr.grid[2] : gr.grid[0];
            }
          }
        } else if (style === 'chrome') {
          const { ch, backdrop, horY } = legCfg;
          const maxY = backdrop === 'Chrome Horizon' ? horY - 2 : n - 2;
          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.x -= s.z * (steering ? 1.55 : 0.9);
            if (s.x < 0) s.x += n;
            const ix = s.x | 0, iy = Math.min(maxY, Math.max(1, s.y | 0));
            if (ix < 0 || ix >= n) continue;
            const glint = s.z > 0.5 && ((f + i * 7) % 13) < 2;
            if (glint) {
              // Razor 4-point diamond star-glint sparkle in obsidian void
              d[iy * n + ix] = ch.spec;
              if (ix > 0) d[iy * n + ix - 1] = ch.hi;
              if (ix + 1 < n) d[iy * n + ix + 1] = ch.hi;
              if (iy > 0) d[(iy - 1) * n + ix] = ch.hi;
              if (iy + 1 < maxY) d[(iy + 1) * n + ix] = ch.hi;
            } else {
              d[iy * n + ix] = s.z > 0.5 ? ch.stars[3] : s.z > 0.25 ? ch.stars[2] : ch.stars[s.ci & 1];
            }
          }
        } else if (style === 'abyssal') {
          const ab = legCfg.ab;
          if (legCfg.depths === 'Thermal Vents') {
            // Rising luminous micro-bubble streams above each seabed vent chimney
            for (const [vxF, vhF] of [[0.20, 0.19], [0.54, 0.24], [0.83, 0.17]]) {
              const vx = Math.round(vxF * n), vy0 = n - Math.round((vhF + 0.07) * n);
              for (let k = 0; k < 5; k++) {
                const age = ((t * 9 + k * 5.2 + vxF * 13) % 26);
                const by = Math.round(vy0 - age * 1.1);
                const bx = Math.round(vx + Math.sin(age * 0.55 + k) * 1.5);
                if (bx >= 0 && bx < n && by >= 0 && by < n) d[by * n + bx] = age < 7 ? ab.core : age < 16 ? ab.rim : ab.mid;
              }
            }
          }
          for (const s of stars) {
            s.x -= s.z * 0.35; s.y -= s.z * 0.22;
            if (s.x < 0) s.x += n; if (s.y < 0) s.y += n;
            const ix = Math.round(s.x), iy = Math.round(s.y);
            if (ix >= 0 && ix < n && iy >= 0 && iy < n) {
              const tw = ((f + s.ci * 3) & 7) === 0;
              d[iy * n + ix] = tw ? ab.core : s.z > 0.5 ? ab.rim : s.z > 0.25 ? ab.mid : ab.shaft[1];
            }
          }
        } else {
          // Standard starfield + Warp Jump slipstream streaks
          const warp = activeForm === 'Warp Jump';
          for (const s of stars) {
            s.x -= s.z * (warp ? 3.2 : activeForm === 'Patrol' ? 0.45 : 1.05) * (steering ? 1.35 : 1);
            if (s.x < 0) { s.x += n; s.y = 2 + Math.floor(flH32(f * 31 + s.ci * 97 + Math.round(s.ph * 100)) * (n - 4)); }
            const ix = Math.round(s.x), iy = Math.round(s.y);
            if (iy < 0 || iy >= n) continue;
            const col = s.z > 0.5 ? sec.stars[3] : s.z > 0.25 ? sec.stars[2] : sec.stars[s.ci & 1];
            if (warp) {
              const slen = s.z > 0.5 ? 7 : s.z > 0.25 ? 4 : 2;
              for (let k = 0; k < slen; k++) { const xx = ix + k; if (xx >= 0 && xx < n) d[iy * n + xx] = k === 0 ? sec.stars[3] : col; }
            } else if (ix >= 0 && ix < n) {
              d[iy * n + ix] = ((f + s.ci * 5) % 19 === 0 && s.z > 0.5) ? sec.stars[3] : col;
            }
          }
        }

        // 3. Mid-layer drifting asteroids or distant patrol silhouettes
        for (const a of asteroids) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < -a.w) a.x = n + 2;
          if (a.y < 4) a.y = n - 6; if (a.y > n - 6) a.y = 4;
          flBlit(d, n, a.spr, a.w, a.h, a.x, a.y, false);
        }
        for (const bs of bgShips) {
          bs.x += bs.v;
          if (bs.v > 0 && bs.x > n + 6) bs.x = -bs.w - 4;
          if (bs.v < 0 && bs.x < -bs.w - 6) bs.x = n + 4;
          const bx0 = Math.round(bs.x), by0 = Math.round(bs.y);
          for (let k = 0; k < bs.w; k++) {
            const xx = bx0 + k;
            if (xx >= 0 && xx < n && by0 >= 0 && by0 < n) d[by0 * n + xx] = sec.neb[2];
          }
          if (bx0 - (bs.v > 0 ? 1 : -bs.w) >= 0 && bx0 - (bs.v > 0 ? 1 : -bs.w) < n && by0 >= 0 && by0 < n) {
            d[by0 * n + (bs.v > 0 ? bx0 - 1 : bx0 + bs.w)] = flame[2];
          }
        }

        // 4. Update & draw Fleet ships + Edition wakes/callouts/tendrils
        const lead = fleet[0];
        for (let si = 0; si < fleet.length; si++) {
          const s = fleet[si];
          // Steering beacon pulls formation smoothly toward pointer altitude & boosts speed
          if (steering) {
            const targetY = Math.max(3, Math.min(n - s.h - 3, by + (s.baseY - lead.baseY) * 0.85 - s.mid));
            s.y += (targetY - s.y) * 0.14;
            const pullX = (bx - (s.x + s.w * 0.5)) * 0.018;
            s.x += s.v * 1.15 + pullX;
          } else {
            s.y += (s.baseY - s.y) * 0.04;
            if (activeForm === 'Patrol' && ((s.x > n - s.w - 3 && s.v > 0) || (s.x < 3 && s.v < 0))) s.v = -s.v;
            s.x += s.v;
          }

          if (s.v > 0 && s.x > n + 5) s.x = -s.w - 4;
          if (s.v < 0 && s.x < -s.w - 5) s.x = n + 4;

          const flip = s.v < 0;
          const x0 = Math.round(s.x), y0 = Math.round(s.y + Math.sin(t * 1.1 + s.bob) * 1.1);

          // Edition-specific trailing wakes drawn behind ship
          if (style === 'chrome') {
            const { ch, wake, backdrop, horY } = legCfg;
            const dir = flip ? 1 : -1;
            const tailX = flip ? x0 + s.w - 1 : x0;
            const wLen = (s.cls === 0 ? 24 : s.cls === 1 ? 18 : 13) + (steering ? 6 : 0);
            if (wake === 'Mercury Beads') {
              // Coalescing liquid-mercury mirror droplets trailing off stern & wingtips!
              const beads = s.cls === 0 ? 5 : 4;
              for (let b = 0; b < beads; b++) {
                const dist = 3 + b * 4 + ((f + si + b) & 1);
                const bx0 = tailX + dir * dist;
                const by0 = y0 + s.mid + Math.round(Math.sin(t * 4.5 + b * 1.4 + s.bob) * (b < 2 ? 0.6 : 1.4));
                if (bx0 < 1 || bx0 >= n - 1 || by0 < 1 || by0 >= n - 1) continue;
                if (b < 2 && s.cls <= 1) {
                  // 3x3 mirror-chrome droplet with dark core & razor white top-left specular
                  d[by0 * n + bx0] = ch.hi;
                  d[(by0 - 1) * n + bx0] = ch.spec;
                  d[(by0 + 1) * n + bx0] = ch.dark;
                  d[by0 * n + bx0 - 1] = ch.mid;
                  d[by0 * n + bx0 + 1] = ch.bounce;
                } else {
                  d[by0 * n + bx0] = b === 2 ? ch.spec : ch.hi;
                  d[(by0 + 1) * n + bx0] = ch.band;
                }
              }
            } else if (wake === 'Specular Streaks') {
              // Razor-sharp needle-thin silver/white contrail ribbons with travelling chrome glint pulses
              for (const ey of s.engines) {
                const wy = y0 + ey;
                if (wy < 0 || wy >= n) continue;
                const row = wy * n;
                for (let k = 0; k < wLen; k++) {
                  const wx = tailX + dir * k;
                  if (wx < 0 || wx >= n) continue;
                  const pulse = ((k - f * 2 + si * 5) & 7) === 0;
                  d[row + wx] = (k < 4 || pulse) ? ch.spec : k < wLen * 0.55 ? ch.hi : k < wLen * 0.8 ? ch.acc[2] : ch.band;
                }
              }
            } else {
              // Glint Slipstream: chrome Mach-cone shockwave chevron + crisp wingtip condensation ribbons
              const wy0 = y0 + 2, wy1 = y0 + s.h - 3;
              for (let k = 0; k < wLen; k++) {
                const wx = tailX + dir * k;
                if (wx < 0 || wx >= n) continue;
                const col = k < 5 ? ch.spec : k < wLen * 0.45 ? ch.hi : k < wLen * 0.75 ? ch.acc[2] : ch.acc[1];
                if (k < wLen * 0.55 || (k & 1) === 0) {
                  if (wy0 >= 0 && wy0 < n) d[wy0 * n + wx] = col;
                  if (wy1 >= 0 && wy1 < n) d[wy1 * n + wx] = col;
                }
              }
              // Crisp Mach-cone bow glint flanking flagship & cruiser noses
              if (s.cls <= 1) {
                const noseX = flip ? x0 : x0 + s.w - 1;
                for (let k = 1; k <= 4; k++) {
                  const mx = noseX + dir * k;
                  const mu = y0 + s.mid - k, md = y0 + s.mid + k;
                  const mc = k <= 2 ? ch.spec : ch.acc[2];
                  if (mx >= 0 && mx < n) {
                    if (mu >= 0 && mu < n) d[mu * n + mx] = mc;
                    if (md >= 0 && md < n) d[md * n + mx] = mc;
                  }
                }
              }
            }
            // Live mirror reflection streak shimmering on the Chrome Horizon surface directly under the flagship & cruisers
            if (backdrop === 'Chrome Horizon' && s.cls <= 1) {
              const cx = x0 + (s.w >> 1);
              const ry = Math.min(n - 2, horY + 3 + Math.round(((horY - Math.min(horY, y0 + s.mid)) / Math.max(1, horY)) * (n - horY - 6)));
              const hw = s.cls === 0 ? 7 : 4;
              for (let dx = -hw; dx <= hw; dx++) {
                const rx = cx + dx;
                if (rx >= 0 && rx < n && ry >= 0 && ry < n) {
                  const ad = Math.abs(dx);
                  d[ry * n + rx] = ad <= 1 ? ch.spec : ad <= 3 ? ch.hi : ch.acc[2];
                }
              }
            }
          } else if (style === 'grid') {
            const { gr, lightwall, horY } = legCfg;
            const dir = flip ? 1 : -1;
            const tailX = flip ? x0 + s.w - 1 : x0;
            const rib = s.rival ? gr.grid : gr.acc;
            const rLen = (s.cls === 0 ? 30 : s.cls === 1 ? 23 : 17) + (steering ? 6 : 0);
            if (lightwall === 'Solid Ribbons') {
              // Razor-straight, high-speed glowing 3-cell Lightcycle ribbon + crisp vertical energy ticks
              const wy = y0 + s.mid;
              if (wy >= 1 && wy < n - 1) {
                const rMid = (rLen * 0.65) | 0, rRim = (rLen * 0.55) | 0;
                const rowM = wy * n, rowU = (wy - 1) * n, rowD = (wy + 1) * n, rowD2 = wy + 2 < n ? (wy + 2) * n : -1;
                for (let k = 0; k < rLen; k++) {
                  const wx = tailX + dir * k;
                  if (wx < 0 || wx >= n) continue;
                  d[rowM + wx] = k < 6 ? rib[3] : k < rMid ? rib[2] : rib[1];
                  const rc = k < rRim ? rib[1] : rib[0];
                  d[rowU + wx] = rc; d[rowD + wx] = rc;
                  if (rowD2 >= 0 && k > 2 && (k & 3) === 0) d[rowD2 + wx] = rib[0];
                }
              }
            } else if (lightwall === 'Stepped Walls') {
              // Iconic 90-degree Tron Lightcycle right-angle stepped energy walls with glowing turn nodes
              const step1 = Math.round(rLen * 0.36);
              const step2 = Math.round(rLen * 0.72);
              const jog = (si & 1) ? -5 : 5;
              const yA = y0 + s.mid;
              const yB = Math.max(4, Math.min(n - 5, yA + jog));
              const yC = Math.max(4, Math.min(n - 5, yB - Math.sign(jog) * 3));
              const drawSegH = (xa, xb, y, bright) => {
                const lo = Math.max(0, Math.min(xa, xb)), hi = Math.min(n - 1, Math.max(xa, xb));
                for (let x = lo; x <= hi; x++) {
                  if (y >= 0 && y < n) d[y * n + x] = bright ? rib[3] : rib[2];
                  if (y + 1 >= 0 && y + 1 < n) d[(y + 1) * n + x] = rib[1];
                  if (y + 2 >= 0 && y + 2 < n && ((x + f) & 1) === 0) d[(y + 2) * n + x] = rib[0];
                }
              };
              const drawSegV = (x, ya, yb) => {
                if (x < 0 || x >= n) return;
                const lo = Math.max(0, Math.min(ya, yb)), hi = Math.min(n - 1, Math.max(ya, yb));
                for (let y = lo; y <= hi; y++) d[y * n + x] = (y === lo || y === hi) ? rib[3] : rib[2];
              };
              const x1 = tailX + dir * step1, x2 = tailX + dir * step2, x3 = tailX + dir * rLen;
              drawSegH(tailX, x1, yA, true);
              drawSegV(x1, yA, yB);
              drawSegH(x1, x2, yB, false);
              drawSegV(x2, yB, yC);
              drawSegH(x2, x3, yC, false);
            } else {
              // Pulse Trails: twin/triple multi-engine energy beams + vertical grid-lock drop beam onto perspective floor
              for (const ey of s.engines) {
                for (let k = 0; k < rLen; k++) {
                  const wx = tailX + dir * k, wy = y0 + ey;
                  if (wx < 0 || wx >= n || wy < 0 || wy >= n) continue;
                  const pulse = ((k + f * 2 + si * 3) % 7) === 0;
                  d[wy * n + wx] = (k < 3 || pulse) ? rib[3] : k < rLen * 0.55 ? rib[2] : rib[0];
                }
              }
              const cx = x0 + (s.w >> 1);
              const floorY = Math.min(n - 3, horY + 3 + Math.round((Math.max(0, Math.min(horY, y0 + s.mid)) / Math.max(1, horY)) * (n - horY - 7)));
              if (cx >= 1 && cx < n - 1) {
                for (let y = y0 + s.h; y < floorY; y += 3) if (y >= 0 && y < n) d[y * n + cx] = gr.grid[0];
                d[floorY * n + cx] = rib[3];
                d[floorY * n + cx - 1] = rib[2]; d[floorY * n + cx + 1] = rib[2];
                if (floorY - 1 >= 0) d[(floorY - 1) * n + cx] = rib[1];
                if (floorY + 1 < n) d[(floorY + 1) * n + cx] = rib[1];
              }
            }
            // Subtle glowing reflection streak on the perspective floor beneath the flagship (ties ship light to grid!)
            if (si === 0 && lightwall !== 'Pulse Trails') {
              const cx = x0 + (s.w >> 1);
              const ry = Math.min(n - 3, horY + 4 + Math.round((Math.max(0, Math.min(horY, y0 + s.mid)) / Math.max(1, horY)) * (n - horY - 9)));
              for (let dx = -5; dx <= 5; dx++) {
                const rx = cx + dx;
                if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = Math.abs(dx) <= 1 ? rib[2] : Math.abs(dx) <= 3 ? rib[1] : gr.grid[1];
              }
            }
          } else if (style === 'abyssal') {
            const ab = legCfg.ab;
            const dir = flip ? 1 : -1;
            const tailX = flip ? x0 + s.w - 1 : x0;
            // Delicate trailing bio-filaments on every abyssal vessel (extra long & sinuous for Plasma Tendrils)
            const tLen = legCfg.wake === 'Plasma Tendrils' ? (s.cls === 0 ? 16 : 11) : (s.cls === 0 ? 8 : 5);
            for (const ey of s.engines) {
              for (let k = 0; k < tLen; k++) {
                const wx = tailX + dir * k;
                const wy = y0 + ey + Math.round(Math.sin(t * 5 - k * 0.48 + s.bob + ey) * (0.9 + k * 0.08));
                if (wx >= 0 && wx < n && wy >= 0 && wy < n) d[wy * n + wx] = k < 2 ? ab.core : k < 6 ? ab.rim : k < 10 ? ab.acc : ab.mid;
              }
            }
            if (legCfg.wake === 'Spore Wake' && ((f + si) & 1) === 0) {
              spores.push({ x: tailX, y: y0 + s.mid + ((f + si) % 3 - 1), age: 0, max: 14 });
            } else if (legCfg.wake === 'Sonar Rings' && si === 0) {
              const rS = ((t * 14) % 24);
              if (rS > 2) flRing(d, n, x0 + (s.w >> 1), y0 + s.mid, rS, rS < 12 ? ab.rim : ab.mid);
            }
          }

          // Blit ship sprite
          flBlit(d, n, s.spr, s.w, s.h, x0, y0, flip);

          // Liquid Mercury Chrome: animated specular sheen gliding across hull + razor 4-point star-glint on flagship prow
          if (style === 'chrome') {
            const ch = legCfg.ch;
            const sheenX = 2 + ((f * 2 + si * 5) % Math.max(4, s.w - 4));
            const sx = x0 + (flip ? s.w - 1 - sheenX : sheenX);
            const sy = y0 + Math.max(1, s.mid - 1);
            if (sx >= 0 && sx < n && sy >= 0 && sy < n && s.spr[Math.max(1, s.mid - 1)][sheenX]) {
              d[sy * n + sx] = ch.spec;
              if (sx + 1 < n && s.spr[Math.max(1, s.mid - 1)][Math.min(s.w - 1, sheenX + 1)]) d[sy * n + sx + 1] = ch.spec;
            }
            if (si === 0 && (f % 10) < 4) {
              const gx = flip ? x0 + 2 : x0 + s.w - 3, gy = y0 + s.mid;
              const arm = (f % 10) < 2 ? 3 : 2;
              for (let k = -arm; k <= arm; k++) {
                const c = Math.abs(k) <= 1 ? ch.spec : ch.hi;
                if (gx + k >= 0 && gx + k < n && gy >= 0 && gy < n) d[gy * n + gx + k] = c;
                if (gy + k >= 0 && gy + k < n && gx >= 0 && gx < n) d[(gy + k) * n + gx] = c;
              }
            }
          }

          // Thruster plumes (Standard, Chrome plasma-white core, Lightcycle hot core, Abyssal glow core)
          const boost = steering || activeForm === 'Warp Jump' ? 2 : 0;
          const pLen = (style === 'chrome' ? 4 : style === 'grid' ? 4 : style === 'abyssal' ? 3 : 3) + (((f + si * 3) & 1) + (s.cls === 0 ? 1 : 0)) + boost;
          const dir = flip ? 1 : -1;
          const useFlame = (style === 'grid' && s.rival) ? legCfg.gr.grid : (style === 'chrome' && s.rival) ? legCfg.rivalCh.acc : flame;
          for (const ey of s.engines) {
            for (let k = 0; k < pLen; k++) {
              const fx = flip ? x0 + s.w + k : x0 - 1 - k, fy = y0 + ey;
              if (fx < 0 || fx >= n || fy < 0 || fy >= n) continue;
              const ci = Math.max(0, 3 - Math.floor(k * 4 / Math.max(1, pLen)));
              d[fy * n + fx] = useFlame[ci];
              if (s.cls === 0 && k < pLen - 2 && fy > 1 && fy < n - 2 && style === 'std') {
                const c2 = useFlame[Math.max(0, ci - 1)];
                d[(fy - 1) * n + fx] = c2; d[(fy + 1) * n + fx] = c2;
              }
            }
          }

          // Skirmish autonomous laser exchanges (deterministic cooldown, no R() calls!)
          if (activeForm === 'Skirmish' && --s.cool <= 0 && x0 > 3 && x0 < n - s.w - 3) {
            s.cool = 14 + Math.floor(flH32(f * 17 + si * 53 + 7) * 20);
            bolts.push({
              x: flip ? x0 - 1 : x0 + s.w, y: y0 + s.mid,
              vx: Math.sign(s.v) * 2.8, vy: 0, homing: false,
              c: s.side > 0 ? boltA : boltB, life: 36, side: s.side,
            });
          }
        }

        // 5. Draw summoned wingman escorts
        for (let i = escorts.length - 1; i >= 0; i--) {
          const e = escorts[i];
          e.x += e.v; e.life--;
          const flip = e.v < 0, x0 = Math.round(e.x), y0 = Math.round(e.y + Math.sin(t * 3 + e.bob) * 0.9);
          flBlit(d, n, e.spr, e.w, e.h, x0, y0, flip);
          const eLen = style === 'grid' ? 14 : style === 'chrome' ? 10 : 5;
          for (let k = 0; k < eLen; k++) {
            const fx = flip ? x0 + e.w + k : x0 - 1 - k, fy = y0 + e.mid;
            if (fx >= 0 && fx < n && fy >= 0 && fy < n) {
              d[fy * n + fx] = flame[Math.max(0, 3 - Math.floor(k * 4 / eLen))];
              if (style === 'grid' && k < eLen - 3) {
                if (fy - 1 >= 0) d[(fy - 1) * n + fx] = flame[1];
                if (fy + 1 < n) d[(fy + 1) * n + fx] = flame[1];
              }
            }
          }
          if (e.life <= 0 || e.x < -e.w - 8 || e.x > n + 8) escorts.splice(i, 1);
        }

        // 6. Abyssal spore wake particles
        if (spores.length) {
          const ab = legCfg.ab;
          for (let i = spores.length - 1; i >= 0; i--) {
            const sp = spores[i];
            sp.age++; sp.x -= 0.25; sp.y -= 0.15;
            const ix = Math.round(sp.x), iy = Math.round(sp.y);
            if (ix >= 0 && ix < n && iy >= 0 && iy < n) d[iy * n + ix] = sp.age < 5 ? ab.core : sp.age < 10 ? ab.rim : ab.mid;
            if (sp.age >= sp.max) spores.splice(i, 1);
          }
        }

        // 7. Bolts / Torpedoes
        for (let i = bolts.length - 1; i >= 0; i--) {
          const b = bolts[i];
          b.x += b.vx; b.y += b.vy; b.life--;
          const bx0 = Math.round(b.x), by0 = Math.round(b.y);
          const sx = Math.sign(b.vx), sy = Math.sign(b.vy);
          if (bx0 >= 0 && bx0 < n && by0 >= 0 && by0 < n) d[by0 * n + bx0] = flame[3];
          for (let k = 1; k <= 2; k++) {
            const tx = Math.round(b.x - b.vx * k * 0.35), ty = Math.round(b.y - b.vy * k * 0.35);
            if (tx >= 0 && tx < n && ty >= 0 && ty < n) d[ty * n + tx] = b.c;
          }
          let hit = false;
          if (b.homing) {
            if ((b.x - b.tx) ** 2 + (b.y - b.ty) ** 2 < 9) hit = true;
          } else {
            for (const s of fleet) {
              if (s.side * b.side < 0 && b.x > s.x && b.x < s.x + s.w && b.y > s.y && b.y < s.y + s.h) { hit = true; break; }
            }
          }
          if (hit || b.life <= 0 || bx0 < -2 || bx0 > n + 2 || by0 < -2 || by0 > n + 2) {
            if (hit) booms.push({ x: b.x, y: b.y, a: 0, big: b.homing });
            bolts.splice(i, 1);
          }
        }

        // 8. Expanding tap flare rings + starbursts
        for (let i = flares.length - 1; i >= 0; i--) {
          const fl = flares[i];
          fl.age++;
          const rad = fl.age * 0.95;
          const ringC = fl.age < 5 ? flame[3] : fl.age < 10 ? boltA : boltB;
          flRing(d, n, fl.x, fl.y, rad, ringC);
          if (fl.age < 8) {
            const arm = Math.max(2, 6 - (fl.age >> 1));
            const fx = Math.round(fl.x), fy = Math.round(fl.y);
            for (let k = -arm; k <= arm; k++) {
              if (fx + k >= 0 && fx + k < n && fy >= 0 && fy < n) d[fy * n + fx + k] = flame[3];
              if (fy + k >= 0 && fy + k < n && fx >= 0 && fx < n) d[(fy + k) * n + fx] = flame[3];
            }
          }
          if (fl.age >= fl.max) flares.splice(i, 1);
        }

        // 9. Pixel burst booms
        for (let i = booms.length - 1; i >= 0; i--) {
          const b = booms[i];
          b.a++;
          const r = b.a * (b.big ? 0.9 : 0.7), pts = b.big ? 12 : 8;
          const col = flame[Math.max(0, 3 - (b.a >> 1))];
          for (let k = 0; k < pts; k++) {
            const a = k / pts * U.TAU + b.a * 0.15;
            const px = Math.round(b.x + Math.cos(a) * r), py = Math.round(b.y + Math.sin(a) * r);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = col;
          }
          if (b.a > 7) booms.splice(i, 1);
        }

        // 10. Hold/Drag Steering Beacon Reticle + Dotted Guide Tether to Flagship
        if (steering) {
          const gx = Math.round(bx), gy = Math.round(by);
          const pulse = 3 + ((f >> 1) & 1);
          flRing(d, n, gx, gy, pulse + 1.2, boltB);
          for (let k = -pulse; k <= pulse; k++) {
            if (Math.abs(k) >= 2) {
              if (gx + k >= 0 && gx + k < n && gy >= 0 && gy < n) d[gy * n + gx + k] = flame[3];
              if (gy + k >= 0 && gy + k < n && gx >= 0 && gx < n) d[(gy + k) * n + gx] = flame[3];
            }
          }
          if (gx >= 0 && gx < n && gy >= 0 && gy < n) d[gy * n + gx] = flame[2];
          // Subtle dotted guide vector to flagship nose
          const lx = lead.v >= 0 ? lead.x + lead.w : lead.x, ly = lead.y + lead.mid;
          const steps = 10;
          for (let k = 1; k < steps; k += 2) {
            const tx = Math.round(lx + (gx - lx) * k / steps), ty = Math.round(ly + (gy - ly) * k / steps);
            if (tx >= 0 && tx < n && ty >= 0 && ty < n) d[ty * n + tx] = boltB;
          }
        }

        // 11. Standard shown-only diversity traits & Rare Find overlays (never on legendaries)
        if (!leg) {
          const putP = (x, y, c) => { const ix = x | 0, iy = y | 0; if (ix >= 0 && ix < n && iy >= 0 && iy < n) d[iy * n + ix] = c; };
          // Extra trait 1: Nav Beacon
          if (navBeacon === 'Wingtip Strobe') {
            const on = (f % 8) < 3;
            for (let si = 0; si < fleet.length; si++) {
              const s = fleet[si];
              const sx = Math.round(s.x + (s.w >> 1));
              const syT = Math.round(s.y + 1), syB = Math.round(s.y + s.h - 2);
              if (on) {
                putP(sx, syT, (si & 1) ? FL_CYAN : FL_RED_HI);
                putP(sx, syB, (si & 1) ? FL_RED_HI : FL_CYAN);
              }
            }
          } else if (navBeacon === 'Relay Buoys' && extraData) {
            for (let bi = 0; bi < extraData.buoys.length; bi++) {
              const bu = extraData.buoys[bi];
              const bx0 = bu.x, by0 = bu.y + Math.round(Math.sin(t * 2.2 + bu.ph) * 0.9);
              putP(bx0, by0 - 2, ((f + bi * 5) % 10) < 4 ? FL_GOLD_HI : FL_GOLD_DK);
              putP(bx0, by0 - 1, FL_CYAN_DK);
              putP(bx0 - 1, by0, FL_WHALE_DK); putP(bx0, by0, FL_CYAN); putP(bx0 + 1, by0, FL_WHALE_DK);
              putP(bx0, by0 + 1, FL_WHALE_DK);
              if (((f + bi * 5) % 10) === 0) flRing(d, n, bx0, by0 - 2, 3, FL_CYAN_DK);
            }
          } else if (navBeacon === 'Jump Gate' && extraData) {
            const gx0 = extraData.gateX, gy0 = extraData.gateY, gr = Math.max(5, Math.round(6.5 * scN));
            flRing(d, n, gx0, gy0, gr, FL_CYAN_DK);
            flRing(d, n, gx0, gy0, gr - 1, FL_CYAN);
            for (let k = 0; k < 4; k++) {
              const ang = t * 1.4 + k * (Math.PI * 0.5);
              putP(Math.round(gx0 + Math.cos(ang) * gr), Math.round(gy0 + Math.sin(ang) * gr), FL_GOLD_HI);
            }
            if ((f & 3) < 2) putP(gx0, gy0, FL_CYAN_HI);
          } else if (navBeacon === 'Meteor Shower' && extraData) {
            for (let mi = 0; mi < extraData.meteors.length; mi++) {
              const mt = extraData.meteors[mi];
              const age = (f + mt.ph) % 30;
              if (age < 12) {
                const mx = mt.x0 - age * 2.4 * scN, my = mt.y0 + age * 1.15 * scN;
                for (let k = 0; k < 5; k++) {
                  putP(Math.round(mx + k * 1.3), Math.round(my - k * 0.65), k === 0 ? FL_GOLD_HI : k < 3 ? FL_GOLD : FL_CYAN_DK);
                }
              }
            }
          } else if (navBeacon === 'Signal Array' && extraData) {
            const sx0 = ((n * 0.5 + extraData.satDir * t * 3.5) % n + n) % n;
            const sy0 = extraData.satY + Math.round(Math.sin(t * 1.8) * 1.1);
            const ix = Math.round(sx0);
            for (let dx = -3; dx <= 3; dx++) putP(ix + dx, sy0, Math.abs(dx) >= 2 ? FL_CYAN : FL_WHALE_HI);
            putP(ix, sy0 - 1, FL_GOLD); putP(ix, sy0 + 1, FL_WHALE_DK);
            const arcR = 3 + (f % 6);
            putP(ix + extraData.satDir * arcR, sy0 - 2, FL_CYAN_HI);
            putP(ix + extraData.satDir * arcR, sy0 - 1, FL_CYAN);
          }

          // Extra trait 2: Flagship Shielding
          if (lead && shieldOpt !== 'Hull Bare') {
            const lFlip = lead.v < 0;
            const lx0 = Math.round(lead.x), ly0 = Math.round(lead.y + Math.sin(t * 1.1 + lead.bob) * 1.1);
            const lMid = ly0 + lead.mid;
            const noseX = lFlip ? lx0 - 2 : lx0 + lead.w + 1;
            const dirN = lFlip ? -1 : 1;
            if (shieldOpt === 'Amber Aegis' || shieldOpt === 'Ion Halo') {
              const sHi = shieldOpt === 'Amber Aegis' ? FL_GOLD_HI : FL_CYAN_HI;
              const sMid = shieldOpt === 'Amber Aegis' ? FL_GOLD : FL_CYAN;
              const sDk = shieldOpt === 'Amber Aegis' ? FL_GOLD_DK : FL_CYAN_DK;
              const radH = Math.max(4, (lead.h >> 1) + 1);
              for (let dy = -radH; dy <= radH; dy++) {
                const curve = Math.round((1 - (dy * dy) / (radH * radH + 1)) * 2.5);
                const px = noseX + dirN * curve, py = lMid + dy;
                const bright = ((Math.abs(dy) + (f >> 1)) & 3) === 0;
                putP(px, py, bright ? sHi : Math.abs(dy) < radH - 1 ? sMid : sDk);
              }
            } else if (shieldOpt === 'Twin Drones') {
              const lcx = lx0 + (lead.w >> 1);
              for (let di = 0; di < 2; di++) {
                const ang = t * 2.6 + di * Math.PI;
                const dx = Math.round(lcx + Math.cos(ang) * (lead.w * 0.55));
                const dy = Math.round(lMid + Math.sin(ang) * (lead.h * 0.65 + 2));
                putP(dx, dy, FL_GOLD_HI);
                putP(dx - 1, dy, FL_CYAN); putP(dx + 1, dy, FL_CYAN);
              }
            } else if (shieldOpt === 'Gold Pennant') {
              const tailX = lFlip ? lx0 + lead.w : lx0 - 1;
              const dirT = lFlip ? 1 : -1;
              for (const wy of [ly0 + 1, ly0 + lead.h - 2]) {
                for (let k = 0; k < 10; k++) {
                  const px = tailX + dirT * k;
                  const py = wy + Math.round(Math.sin(t * 5 - k * 0.55) * 1.1);
                  putP(px, py, k < 3 ? FL_GOLD_HI : k < 7 ? FL_GOLD : FL_GOLD_DK);
                }
              }
            }
          }

          // Rare Find Tier 1: Icy Comet (luminous nucleus + sweeping twin ion/gold tail)
          if (rf && rf.tier === 1 && rfData) {
            const drift = ((t * 1.6) % (n * 0.35)) - n * 0.14;
            const cx = Math.round(rfData.x0 + rfData.dir * drift);
            const cy = Math.round(rfData.y0 + Math.sin(t * 0.9) * 1.6);
            const tDir = -rfData.dir;
            for (let k = 1; k <= rfData.tailLen; k++) {
              const u = k / rfData.tailLen;
              const tx = cx + tDir * k;
              const ty = cy - Math.round(k * 0.32);
              const w = u < 0.35 ? 2 : u < 0.72 ? 1 : 0;
              const colCore = u < 0.25 ? FL_GOLD_HI : u < 0.58 ? FL_CYAN_HI : FL_CYAN;
              const colEdge = u < 0.45 ? FL_CYAN : FL_CYAN_DK;
              if (u < 0.82 || ((k + f) & 1) === 0) putP(tx, ty, colCore);
              if (w >= 1) { putP(tx, ty - 1, colEdge); putP(tx, ty + 1, u < 0.4 ? FL_GOLD : colEdge); }
              if (w >= 2 && ((k + f) & 1) === 0) { putP(tx, ty - 2, FL_CYAN_DK); putP(tx, ty + 2, FL_GOLD_DK); }
            }
            // Bright comet head + 4-point star glint
            putP(cx, cy, FL_GOLD_HI);
            putP(cx - 1, cy, FL_GOLD_HI); putP(cx + 1, cy, FL_GOLD_HI);
            putP(cx, cy - 1, FL_CYAN_HI); putP(cx, cy + 1, FL_GOLD);
            if ((f % 6) < 3) {
              putP(cx - 2, cy, FL_CYAN); putP(cx + 2, cy, FL_CYAN);
              putP(cx, cy - 2, FL_GOLD_HI); putP(cx, cy + 2, FL_GOLD_HI);
            }
          }

          // Rare Find Tier 2: Secret Space Whale (serene animated cosmic whale with star-bubbles!)
          if (rf && rf.tier === 2 && rfData) {
            const wx = ((rfData.x0 + rfData.dir * t * 3.8) % (n + 26) + (n + 26)) % (n + 26) - 13;
            const wy = Math.round(rfData.y0 + Math.sin(t * 1.5 + rfData.ph) * 2.2);
            const ix = Math.round(wx), dir = rfData.dir;
            const tailWag = Math.round(Math.sin(t * 4.5 + rfData.ph) * 1.2);
            const blink = (f % 36) === 0;
            // Whale body (13x5 crisp shaded pixel silhouette)
            for (let dx = -5; dx <= 5; dx++) {
              const px = ix + dx * dir;
              const top = dx >= -2 && dx <= 3 ? -2 : -1;
              const bot = dx >= -3 && dx <= 4 ? 1 : 0;
              for (let dy = top; dy <= bot; dy++) {
                let c = FL_WHALE_BODY;
                if (dy === top) c = FL_WHALE_HI;
                else if (dy === bot && dx >= -1 && dx <= 4) c = FL_WHALE_BELLY;
                else if (dx === -5 || dx === 5) c = FL_WHALE_DK;
                putP(px, wy + dy, c);
              }
            }
            // Pectoral fin + undulating tail fluke
            putP(ix + 1 * dir, wy + 2, FL_WHALE_HI);
            putP(ix + 0 * dir, wy + 2, FL_WHALE_DK);
            putP(ix - 6 * dir, wy + tailWag, FL_WHALE_BODY);
            putP(ix - 7 * dir, wy + tailWag - 1, FL_WHALE_HI);
            putP(ix - 7 * dir, wy + tailWag + 1, FL_WHALE_BODY);
            putP(ix - 8 * dir, wy + tailWag - 2, FL_CYAN);
            putP(ix - 8 * dir, wy + tailWag + 2, FL_WHALE_DK);
            // Eye + luminous star-spot markings on back
            putP(ix + 3 * dir, wy, blink ? FL_WHALE_DK : FL_GOLD_HI);
            putP(ix - 1 * dir, wy - 1, FL_CYAN_HI);
            putP(ix - 3 * dir, wy - 1, FL_GOLD);
            // Rising golden star-bubbles from blowhole
            for (let b = 0; b < 3; b++) {
              const bAge = (f * 0.45 + b * 4.3) % 12;
              const bx1 = ix + 2 * dir - Math.round(bAge * 0.35 * dir);
              const by1 = wy - 3 - Math.round(bAge * 0.65);
              putP(bx1, by1, bAge < 4 ? FL_GOLD_HI : bAge < 8 ? FL_CYAN_HI : FL_CYAN_DK);
            }
          }
        }
      };
    },
  });

  // ---------- 103 Herbarium ----------
  P.addPixel({
    name: 'Herbarium', seed: 2, fam: 'Sprites', sizes: [80, 100], fps: 10,
    recipe: 'Potted plants grown from rules on a shelf, a window sill or a greenhouse bench: stems fork, leaves bud along them and flowers open at the tips; ferns unroll, cacti swell and vines climb. When all have bloomed, a new set is planted.',
    make(R, U, g) {
      // the original, exactly, on the opening variation and at least half the rolls; the rework otherwise
      return g.home || g.alt() < 0.5 ? og(R, U, g) : rework(R, U, g);
      function og(R, U, g) {
      const { n, d } = g, inks = X.inks(R, 6, 0.4);
      let plants = [], wall, shelf, wallTone;
      const GROW = 12, HOLD = 5, CYCLE = GROW + HOLD + 1.5;
      const green = [0xff2e9e4a, 0xff1f7a3a, 0xff5bc46a, 0xff3fae7c, 0xff78c850].map(c => c);
      const plant = (x0, y0, kind) => {
        const segs = [], leaves = [], flowers = [], flower = inks[R.int(0, inks.length - 1)], leaf = R.pick(green);
        const grow = (x, y, ang, len, depth, t0) => {
          const x1 = x + Math.cos(ang) * len, y1 = y - Math.sin(ang) * len, t1 = t0 + len / 9;
          segs.push({ x, y, x1, y1, t0, t1 });
          if (kind !== 'cactus') for (let k = 0.4; k < 1; k += R.range(0.25, 0.45)) leaves.push({ x: x + (x1 - x) * k, y: y + (y1 - y) * k, side: R.sign(), t: t0 + (t1 - t0) * k + 0.4 });
          if (depth <= 0 || len < 3) { flowers.push({ x: x1, y: y1, t: t1 + R.range(0.5, 2) }); return; }
          const forks = kind === 'tulip' ? 0 : R.int(1, 3);
          if (!forks) { flowers.push({ x: x1, y: y1, t: t1 + 1 }); return; }
          for (let k = 0; k < forks; k++) grow(x1, y1, ang + R.range(-0.7, 0.7), len * R.range(0.55, 0.8), depth - 1, t1);
        };
        if (kind === 'cactus') {
          const h = R.int(10, 18);
          segs.push({ x: x0, y: y0, x1: x0, y1: y0 - h, t0: 0, t1: 5, w: 2 });
          for (let k = 0; k < R.int(1, 3); k++) { const ay = y0 - R.int(4, h - 3), s = R.sign(); segs.push({ x: x0, y: ay, x1: x0 + 3 * s, y1: ay, t0: 3, t1: 4, w: 1 }, { x: x0 + 3 * s, y: ay, x1: x0 + 3 * s, y1: ay - R.int(3, 6), t0: 4, t1: 6, w: 1 }); }
          flowers.push({ x: x0, y: y0 - h - 1, t: 8 });
        } else grow(x0, y0, Math.PI / 2 + R.range(-0.15, 0.15), R.range(13, 20) * n / 100 * 1.25, kind === 'tulip' ? 0 : R.int(2, 3), 0);
        return { segs, leaves, flowers, flower, leaf, kind };
      };
      const plantShelf = () => {
        wallTone = X.shade(inks[R.int(0, inks.length - 1)], 0.3); wall = wallTone; shelf = X.shade(inks[R.int(0, inks.length - 1)], 0.5);
        const k = R.int(3, 5), base = n - Math.round(n * 0.14);
        plants = Array.from({ length: k }, (_, i) => ({ ...plant(Math.round((i + 0.5) * n / k), base - 7, R.pick(['bush', 'bush', 'tulip', 'cactus'])), px: Math.round((i + 0.5) * n / k), base, pot: inks[R.int(0, inks.length - 1)] }));
      };
      plantShelf();
      g.trait('Setting', 'Wall shelf'); g.trait('Palette', inkName(inks)); g.trait('Pots', plants.length); g.trait('Cacti', plants.filter(p => p.kind === 'cactus').length); g.trait('Grid', n);
      let cyc = 0;
      return t => {
        t += 7;   // open on plants already sprouting, not on empty pots
        const k = Math.floor(t / CYCLE);
        if (k !== cyc) { cyc = k; plantShelf(); }
        const local = t - k * CYCLE, grown = local * 0.85, fade = local > GROW + HOLD ? 1 - (local - GROW - HOLD) / 1.5 : 1, base = plants[0].base;
        // the wall a little darker toward the top, as if lit from the shelf's window side
        for (let y = 0; y < n; y++) d.fill(y > base ? shelf : X.shade(X.dith4(0, y) < 0.5 && y % 8 === 0 ? X.shade(wall, 1.25) : wall, 0.8 + 0.2 * Math.min(1, y / base + (X.dith4(y, 0) - 0.5) * 0.08)), y * n, y * n + n);
        X.rect(g, 0, base, n, 2, X.shade(shelf, 1.6)); X.rect(g, 0, base + 2, n, 1, X.shade(shelf, 0.7));
        for (const p of plants) {
          // pot, with its shadow falling right onto the wall
          X.rect(g, p.px + 5, base - 6, 2, 6, X.shade(wall, 0.72));
          for (let y = 0; y < 7; y++) { const w = 5 - (y >> 2); X.rect(g, p.px - w, p.base - 7 + y, w * 2, 1, y === 0 ? X.shade(p.pot, 1.3) : X.shade(p.pot, 1 - y * 0.05)); X.put(g, p.px + w - 1, p.base - 7 + y, X.shade(p.pot, 0.72 - y * 0.03)); }
          for (const s of p.segs) {
            if (grown < s.t0) continue;
            const u = Math.min(1, (grown - s.t0) / (s.t1 - s.t0)), col = p.kind === 'cactus' ? 0xff3a9a52 : X.shade(p.leaf, 0.8);
            X.line(g, s.x, s.y, s.x + (s.x1 - s.x) * u, s.y + (s.y1 - s.y) * u, (x, y) => { X.put(g, x, y, col); if (s.w) for (let q = 1; q <= s.w; q++) { X.put(g, x - q, y, X.shade(col, 0.8)); X.put(g, x + q, y, X.shade(col, 1.15)); } });
          }
          for (const l of p.leaves) if (grown > l.t) { X.put(g, l.x + l.side, l.y, p.leaf); X.put(g, l.x + 2 * l.side, l.y - 1, p.leaf); X.put(g, l.x + l.side, l.y - 1, X.shade(p.leaf, 1.25)); }
          for (const fl of p.flowers) {
            if (grown < fl.t) continue;
            const open = Math.min(1, (grown - fl.t) / 1.2), cx = Math.round(fl.x), cy = Math.round(fl.y);
            if (open < 0.5) { X.put(g, cx, cy, X.shade(p.flower, 0.7)); continue; }
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) X.put(g, cx + dx, cy + dy, p.flower);
            if (open >= 1) for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) X.put(g, cx + dx, cy + dy, X.shade(p.flower, 0.7));
            X.put(g, cx, cy, 0xff40e0ff);
          }
        }
        if (fade < 1) U.fadePx(d, fade);
      };
      }
      function rework(R, U, g) {
      const { n, d } = g, sc = scheme(R, ['Sweetie', 'Pico', 'Ember', 'Candy', 'Dusk']);
      const setting = R.pick(['shelf', 'window', 'bench']);
      let plants = [], cyc = -1;
      const GROW = 12, HOLD = 5, CYCLE = GROW + HOLD + 1.5;
      const greens = [['#1f4d2b', '#2e8a3e', '#7fd068'], ['#1d3d2a', '#3e8948', '#a7f070'], ['#24402a', '#4f7a3a', '#b5c96a'], ['#173d3a', '#2a7a6a', '#7ad0b0']].map(r => r.map(hex));
      const plant = (x0, y0, kind) => {
        const segs = [], leaves = [], flowers = [], flower = R.pick(sc.ramps), leaf = R.pick(greens);
        const grow = (x, y, ang, len, depth, t0) => {
          const x1 = x + Math.cos(ang) * len, y1 = y - Math.sin(ang) * len, t1 = t0 + len / 9;
          segs.push({ x, y, x1, y1, t0, t1 });
          if (kind !== 'cactus') for (let k = 0.35; k < 1; k += R.range(0.2, 0.4)) leaves.push({ x: x + (x1 - x) * k, y: y + (y1 - y) * k, side: R.sign(), t: t0 + (t1 - t0) * k + 0.4, big: kind === 'fern' || R.bool(0.3) });
          if (depth <= 0 || len < 3) { if (kind !== 'fern') flowers.push({ x: x1, y: y1, t: t1 + R.range(0.5, 2) }); return; }
          const forks = kind === 'tulip' ? 0 : kind === 'fern' ? 2 : R.int(1, 3);
          if (!forks) { flowers.push({ x: x1, y: y1, t: t1 + 1 }); return; }
          for (let k = 0; k < forks; k++) grow(x1, y1, ang + (kind === 'fern' ? (k ? 0.6 : -0.6) : R.range(-0.7, 0.7)), len * R.range(0.55, 0.8), depth - 1, t1);
        };
        if (kind === 'cactus') {
          const h = R.int(10, 18) * n / 100;
          segs.push({ x: x0, y: y0, x1: x0, y1: y0 - h, t0: 0, t1: 5, w: 2 });
          for (let k = 0; k < R.int(1, 3); k++) { const ay = y0 - R.int(4, Math.max(5, h - 3)), s = R.sign(); segs.push({ x: x0, y: ay, x1: x0 + 3 * s, y1: ay, t0: 3, t1: 4, w: 1 }, { x: x0 + 3 * s, y: ay, x1: x0 + 3 * s, y1: ay - R.int(3, 6), t0: 4, t1: 6, w: 1 }); }
          flowers.push({ x: x0, y: y0 - h - 1, t: 8 });
        } else grow(x0, y0, Math.PI / 2 + R.range(-0.15, 0.15), R.range(13, 22) * n / 100 * 1.25, kind === 'tulip' ? 0 : kind === 'fern' ? 3 : R.int(2, 3), 0);
        return { segs, leaves, flowers, flower, leaf, kind };
      };
      const plantSet = () => {
        const k = R.int(3, 5), base = n - Math.round(n * (setting === 'bench' ? 0.2 : 0.14));
        plants = Array.from({ length: k }, (_, i) => ({ ...plant(Math.round((i + 0.5) * n / k), base - 7, R.pick(['bush', 'bush', 'tulip', 'cactus', 'fern'])), px: Math.round((i + 0.5) * n / k), base, pot: R.pick(sc.ramps), potShape: R.pick(['flower', 'tin', 'bowl']) }));
        if (!g.traits.some(t => t[0] === 'Pots')) { g.trait('Pots', plants.length); g.trait('Cacti', plants.filter(p => p.kind === 'cactus').length); g.trait('Ferns', plants.filter(p => p.kind === 'fern').length); }
      };
      g.trait('Setting', { shelf: 'Shelf', window: 'Window sill', bench: 'Greenhouse' }[setting]); g.trait('Palette', sc.name); g.trait('Grid', n);
      const wall = sc.ground[1], wallLo = sc.ground[0], wood = [hex('#4a2c1a'), hex('#7a4a2a'), hex('#b07a4a')], sky = R.pick(sc.ramps);
      return t => {
        t += 7;   // open on plants already sprouting, not on empty pots
        const k = Math.floor(t / CYCLE);
        if (k !== cyc) { cyc = k; plantSet(); }
        const local = t - k * CYCLE, grown = local * 0.85, fade = local > GROW + HOLD ? 1 - (local - GROW - HOLD) / 1.5 : 1, base = plants[0].base;
        for (let y = 0; y < n; y++) d.fill(y >= base ? wood[1] : wall, y * n, y * n + n);
        if (setting === 'window') {          // a window with sky behind the plants
          const x0 = Math.round(n * 0.12), x1 = Math.round(n * 0.88), y0 = Math.round(n * 0.1);
          for (let y = y0; y < base; y++) for (let x = x0; x < x1; x++) { const v = (y - y0) / (base - y0) + (X.dith4(x, y) - 0.5) * 0.3; d[y * n + x] = v < 0.35 ? sky[2] : v < 0.75 ? sky[1] : X.mixPk(sky[1], sky[2], 0.5); }
          X.rect(g, x0 - 2, y0 - 2, x1 - x0 + 4, 2, wood[2]); X.rect(g, x0 - 2, y0, 2, base - y0, wood[1]); X.rect(g, x1, y0, 2, base - y0, wood[0]); X.rect(g, (x0 + x1) >> 1, y0, 1, base - y0, wood[1]);
        } else if (setting === 'bench') {    // greenhouse panes
          for (let y = 0; y < base; y++) for (let x = 0; x < n; x++) if (x % 20 === 0 || y % 20 === 0) d[y * n + x] = wallLo; else if ((x + y) % 23 === 0) d[y * n + x] = X.mixPk(wall, WHITE, 0.15);
        } else for (let y = 6; y < base; y += 8) X.rect(g, 0, y, n, 1, wallLo);
        X.rect(g, 0, base, n, 1, wood[2]); X.rect(g, 0, base + 1, n, 1, wood[1]); X.rect(g, 0, base + 3, n, n, wood[0]);
        if (setting === 'bench') for (let x = 4; x < n; x += Math.round(n / 3)) X.rect(g, x, base + 3, 3, n, wood[1]);
        for (const p of plants) {
          // pot, with its shadow falling right onto the wall or the window
          X.rect(g, p.px + 5, p.base - 6, 2, 6, X.mixPk(d[(p.base - 3) * n + Math.min(n - 1, p.px + 6)], BLACK, 0.35));
          const pr = p.pot;
          for (let y = 0; y < 7; y++) {
            const w = p.potShape === 'tin' ? 4 : p.potShape === 'bowl' ? 6 - (y > 3 ? y - 3 : 0) : 5 - (y >> 2);
            for (let x = -w; x < w; x++) X.put(g, p.px + x, p.base - 7 + y, y === 0 ? pr[2] : x < -w + 2 ? pr[2] : x >= w - 2 ? pr[0] : pr[1]);
            X.put(g, p.px - w - 1, p.base - 7 + y, BLACK); X.put(g, p.px + w, p.base - 7 + y, BLACK);
          }
          X.rect(g, p.px - 5, p.base - 8, 10, 1, hex('#3a2416'));
          for (const s of p.segs) {
            if (grown < s.t0) continue;
            const u = Math.min(1, (grown - s.t0) / (s.t1 - s.t0)), col = p.kind === 'cactus' ? p.leaf[1] : p.leaf[0];
            X.line(g, s.x, s.y, s.x + (s.x1 - s.x) * u, s.y + (s.y1 - s.y) * u, (x, y) => { X.put(g, x, y, col); if (s.w) for (let q = 1; q <= s.w; q++) { X.put(g, x - q, y, p.leaf[q === s.w ? 0 : 1]); X.put(g, x + q, y, p.leaf[q === s.w ? 0 : 2]); } });
          }
          for (const l of p.leaves) if (grown > l.t) {
            const lx = Math.round(l.x), ly = Math.round(l.y), s = l.side;
            X.put(g, lx + s, ly, p.leaf[1]); X.put(g, lx + 2 * s, ly - 1, p.leaf[1]); X.put(g, lx + s, ly - 1, p.leaf[2]);
            if (l.big) { X.put(g, lx + 3 * s, ly - 1, p.leaf[1]); X.put(g, lx + 2 * s, ly, p.leaf[0]); X.put(g, lx + 3 * s, ly - 2, p.leaf[2]); }
          }
          for (const fl of p.flowers) {
            if (grown < fl.t) continue;
            const open = Math.min(1, (grown - fl.t) / 1.2), cx = Math.round(fl.x), cy = Math.round(fl.y), c = p.flower;
            if (open < 0.5) { X.put(g, cx, cy, c[0]); X.put(g, cx, cy - 1, c[1]); continue; }
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) X.put(g, cx + dx, cy + dy, c[1]);
            if (open >= 1) { for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) X.put(g, cx + dx, cy + dy, c[0]); X.put(g, cx - 1, cy - 1, c[2]); }
            X.put(g, cx, cy, hex('#ffec27'));
          }
        }
        if (fade < 1) U.fadePx(d, fade);
      };
      }

    },
  });

  // ---------- 104 Sitters ----------
  // A 20 x 20 portrait drawn like a pixel artist would: an oval head with a
  // shadowed side, ears, brows, eyes with whites and pupils, a nose shadow, lips,
  // hair in a style with its own highlight, and a collar.
  const SKINS = [['#5b3a29', '#8d5a3b', '#b97a50'], ['#7a4a2f', '#b5784c', '#d9a066'], ['#a0613f', '#d9956a', '#f2c39b'], ['#c48a63', '#eab48f', '#fcd9bd'], ['#3d261b', '#6b4430', '#99643f'], ['#8a5a44', '#c98f6f', '#efc4a4']].map(r => r.map(hex));
  const HAIRS = [['#0f0f14', '#24242e', '#454558'], ['#2e1b10', '#5a3620', '#8a5a34'], ['#8a6420', '#d4a83a', '#f5df8a'], ['#5e1e0e', '#a83c18', '#e07a3d'], ['#5a5a62', '#9a9aa4', '#e0e0e8']].map(r => r.map(hex));
  const RIMS = ['#6a6a7c', '#8a5a2e', '#c49a3a', '#a83c3c'].map(hex);
  function portrait(R, sc, alt) {
    const skin = R.pick(SKINS), hair = R.bool(0.2) ? R.pick(sc.ramps) : R.pick(HAIRS);
    return {
      skin, hair, bg: R.pick(sc.ramps)[R.int(0, 1)], shirt: R.pick(sc.ramps), lip: X.mixPk(skin[0], hex('#b13e53'), 0.5),
      style: R.pick(['short', 'long', 'bob', 'afro', 'bun', 'mohawk', 'bald', 'cap', 'side']), wide: R.int(5, 6), jaw: R.bool(0.5),
      glasses: R.bool(0.22), earring: R.bool(0.2), beard: R.bool(0.15), freckles: R.bool(0.15), blush: R.bool(0.25), smile: R.bool(0.6),
      hat: R.pick(sc.ramps), blink: R.int(24, 60), phase: R.int(0, 60), look: R.int(40, 120), born: 0, rim: alt ? alt.pick(RIMS) : RIMS[0],
    };
  }
  // mood (Listen): attn 0..1 makes a sitter look at you with raised brows; open 0..1 opens the mouth
  function drawPortrait(buf, s, f, attn = 0, open = 0) {
    const S = 20, set = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c; };
    const sk = s.skin, hr = s.hair, cx = 9.5, cy = 9, rx = s.wide, ry = 6.5;
    buf.fill(s.bg);
    for (let y = 0; y < S; y += 2) for (let x = (y >> 1) & 1; x < S; x += 4) set(x, y, X.mixPk(s.bg, BLACK, 0.12));
    // long hair falls behind the shoulders
    if (s.style === 'long' || s.style === 'side') for (let y = 5; y < 17; y++) for (let x = 2; x < 18; x++) if (Math.abs(x + 0.5 - cx) > rx - 1 && Math.abs(x + 0.5 - cx) < rx + 2.5) set(x, y, x < cx ? hr[1] : hr[0]);
    // shoulders and collar
    for (let y = 16; y < S; y++) for (let x = 2; x < 18; x++) { const e = 3 + (S - 1 - y) * 1.5; if (Math.abs(x + 0.5 - cx) < 8.5 - (S - 1 - y) * 0.6 + 0.5) set(x, y, x < cx - 3 ? s.shirt[2] : x > cx + 3 ? s.shirt[0] : s.shirt[1]); }
    set(8, 16, s.shirt[0]); set(11, 16, s.shirt[0]); set(9, 17, s.shirt[2]); set(10, 17, s.shirt[2]);
    // neck
    for (let y = 14; y < 17; y++) for (let x = 8; x < 12; x++) set(x, y, x > 9 ? sk[0] : sk[1]);
    // head: an oval, a little narrower at the chin
    for (let y = 2; y < 16; y++) for (let x = 2; x < 18; x++) {
      const dy = (y + 0.5 - cy) / ry, w = rx * (dy > 0.3 && s.jaw ? 1 - (dy - 0.3) * 0.45 : 1), dx = (x + 0.5 - cx) / w;
      if (dx * dx + dy * dy > 1) continue;
      set(x, y, dx > 0.55 || dy > 0.85 ? sk[0] : dx < -0.45 && dy < 0.3 ? sk[2] : sk[1]);
    }
    // ears
    const el = Math.round(cx - rx - 0.5), er = Math.round(cx + rx - 0.5);
    set(el, 9, sk[1]); set(el, 10, sk[0]); set(er, 9, sk[0]); set(er, 10, sk[0]);
    if (s.earring) set(el, 11, hex('#ffec27'));
    // eyes: whites, pupils that look around, brows; blinking shuts them
    const blink = (f + s.phase) % s.blink < 2 && attn < 0.9, look = attn > 0.3 ? 0 : ((f + s.phase) / s.look | 0) % 3 - 1;
    const eyes = [[7, 8], [11, 12]], pupil = hex('#1a1c2c');
    for (const [a, b] of eyes) {
      if (blink) { set(a, 9, sk[0]); set(b, 9, sk[0]); continue; }
      set(a, 9, WHITE); set(b, 9, WHITE);
      set(look < 0 ? a : look > 0 ? b : (a === 7 ? b : a), 9, pupil);
      set(a, 8, sk[0]); set(b, 8, sk[1]);
    }
    const by = attn > 0.3 ? 6 : 7;   // brows lift when something catches their attention
    for (const x of [6, 7, 8]) set(x, by, hr[0]);
    for (const x of [11, 12, 13]) set(x, by, hr[0]);
    // nose and mouth
    set(10, 10, sk[0]); set(10, 11, sk[0]); set(9, 11, sk[2]);
    const my = 13;
    set(9, my, s.lip); set(10, my, s.lip);
    if (open > 0.35) { set(9, my, pupil); set(10, my, pupil); set(8, my, s.lip); set(11, my, s.lip); set(9, my - 1, s.lip); set(10, my - 1, s.lip); set(9, my + 1, s.lip); set(10, my + 1, s.lip); }
    else if (s.smile) { set(8, my - 1, s.lip); set(11, my - 1, s.lip); set(9, my + 1, sk[0]); set(10, my + 1, sk[0]); } else { set(8, my, s.lip); set(11, my, sk[0]); }
    if (s.blush) { set(6, 11, X.mixPk(sk[1], hex('#ff77a8'), 0.5)); set(13, 11, X.mixPk(sk[0], hex('#ff77a8'), 0.4)); }
    if (s.freckles) { set(7, 11, sk[0]); set(12, 11, sk[0]); set(8, 10, sk[0]); }
    if (s.beard) for (let y = 12; y < 16; y++) for (let x = 5; x < 15; x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1 && !(y === my && x > 7 && x < 12)) set(x, y, x < cx ? hr[1] : hr[0]); }
    // glasses: thin rims open at the bottom, so the eyes stay readable (not a mask)
    if (s.glasses) { const fr = s.rim; for (const [a, b] of eyes) { for (let x = a - 1; x <= b + 1; x++) set(x, 8, fr); set(a - 1, 9, fr); set(b + 1, 9, fr); set(a - 1, 10, X.mixPk(fr, sk[1], 0.5)); set(b + 1, 10, X.mixPk(fr, sk[1], 0.5)); set(a, 10, X.mixPk(sk[1], WHITE, 0.35)); } }
    // hair on top, by style
    const top = (x, y) => set(x, y, x < cx - 1 && y < 5 ? hr[2] : x > cx + 2 ? hr[0] : hr[1]);
    const crown = (y0, y1, inset = 0) => { for (let y = y0; y <= y1; y++) for (let x = 2; x < 18; x++) { const dy = (y + 0.5 - cy) / (ry + 1), dx = (x + 0.5 - cx) / (rx + 1 - inset); if (dx * dx + dy * dy <= 1) top(x, y); } };
    switch (s.style) {
      case 'short': crown(1, 4); top(4, 5); top(15, 5); break;
      case 'long': crown(1, 4); for (let y = 5; y < 9; y++) { top(3, y); top(16, y); } break;
      case 'side': crown(1, 4); for (let x = 5; x < 11; x++) top(x, 5); top(4, 6); break;
      case 'bob': crown(1, 5); for (let y = 6; y < 13; y++) { top(3, y); top(4, y); top(15, y); top(16, y); } break;
      case 'afro': for (let y = 0; y < 9; y++) for (let x = 1; x < 19; x++) { const dx = (x + 0.5 - cx) / 8.5, dy = (y + 0.5 - 4.5) / 5; if (dx * dx + dy * dy <= 1 && (y < 5 || Math.abs(x + 0.5 - cx) > rx - 1)) set(x, y, X.dith4(x, y) < 0.25 ? hr[2] : x > cx + 3 ? hr[0] : hr[1]); } break;
      case 'bun': crown(2, 4); for (let y = 0; y < 3; y++) for (let x = 8; x < 12; x++) top(x, y); break;
      case 'mohawk': for (let y = 0; y < 5; y++) { top(9, y); top(10, y); } break;
      case 'cap': for (let y = 1; y < 5; y++) for (let x = 3; x < 17; x++) { const dy = (y + 0.5 - cy) / (ry + 1), dx = (x + 0.5 - cx) / (rx + 1); if (dx * dx + dy * dy <= 1) set(x, y, y === 4 ? s.hat[0] : x < cx ? s.hat[2] : s.hat[1]); } for (let x = 9; x < 19; x++) set(x, 5, s.hat[0]); break;
      default: set(7, 3, sk[2]); break;   // bald: a highlight on the crown
    }
  }

  P.addPixel({
    name: 'Sitters', fam: 'Sprites', sizes: [80], fps: 8,
    recipe: 'A wall of twenty-pixel portraits, each face drawn like a pixel artist would: shadowed cheek, ears, brows, eyes that look about and blink, a nose, lips, a hairstyle with its own highlight. Now and then a new sitter takes a frame.',
    listens: 'Clap and every sitter looks up at you; talk and they open their mouths.',
    make(R, U, g) {
      // the one-green handheld scheme turned every sitter into the same olive: swap it for a warmer set
      let sc = scheme(R);
      if (sc.name === 'Game Boy') sc = scheme(g.alt, ['Sweetie', 'Pico', 'Dusk', 'Candy', 'Ember']);
      const { n, d } = g, layout = R.pick(['wall', 'wall', 'pairs', 'frames', 'one']), inp = g.input;
      const k = layout === 'one' ? 1 : layout === 'pairs' ? 2 : 4, scale = 4 / k * (layout === 'frames' ? 0.8 : 1);
      const people = Array.from({ length: k * k }, () => portrait(R, sc, g.alt)), buf = new Uint32Array(400);
      for (const s of people) s.born = 1;   // the first wall is already hung; only newcomers fade in
      const frame = [hex('#4a2c1a'), hex('#b07a4a'), hex('#e0b070')], gold = [hex('#6b4a10'), hex('#d4a83a'), hex('#fff1a8')], fr = R.bool(0.5) ? gold : frame;
      let last = 0, attn = 0;
      g.trait('Hang', { wall: 'Wall', pairs: 'Pairs', frames: 'Framed', one: 'Portrait' }[layout]); g.trait('Sitters', k * k); g.trait('Palette', sc.name); g.trait('Frame', layout === 'frames' ? (fr === gold ? 'Gilt' : 'Wood') : 'None');
      return (t, dt, f) => {
        if (layout === 'frames') d.fill(sc.ground[1]);
        if (f - last > 36 && k > 1) { last = f; people[R.int(0, people.length - 1)] = portrait(R, sc, g.alt); }
        // Listen: a clap turns every head; loudness opens the mouths
        if (inp.listening) { if (inp.beats()) attn = 1.6; attn = Math.max(0, attn - dt); } else attn = 0;
        const open = inp.listening ? inp.level : 0;
        people.forEach((s, j) => {
          if (s.born < 1) s.born = Math.min(1, s.born + 0.1);
          drawPortrait(buf, s, f, Math.min(1, attn), open * (0.7 + 0.6 * ((j * 7) % 5) / 4));
          const size = Math.floor(n / k), cs = Math.max(1, Math.floor(size * (layout === 'frames' ? 0.8 : 1) / 20)), off = Math.floor((size - cs * 20) / 2);
          const ox = (j % k) * size + off, oy = (j / k | 0) * size + off;
          if (layout === 'frames') { X.rect(g, ox - 2, oy - 2, cs * 20 + 4, cs * 20 + 4, fr[0]); X.rect(g, ox - 2, oy - 2, cs * 20 + 3, 1, fr[2]); X.rect(g, ox - 2, oy - 2, 1, cs * 20 + 3, fr[1]); }
          for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
            if (s.born < 1 && X.dith4(x, y) > s.born) continue;
            X.rect(g, ox + x * cs, oy + y * cs, cs, cs, buf[y * 20 + x]);
          }
        });
      };
    },
  });

  // ---------- 105 Aquarium ----------
  // Fish shaded the way a pixel artist shades them: a darker back, a light belly,
  // fins and markings in a second ramp, a white eye with a pupil, a beating tail.
  function fishSprites(R, kind, body, fin) {
    let L, H;
    if (kind === 'tall') { L = R.int(8, 11); H = R.int(5, 7); }
    else if (kind === 'round') { L = R.int(8, 10); H = R.int(4, 5); }
    else if (kind === 'long') { L = R.int(16, 22); H = 2; }
    else if (kind === 'tiny') { L = 5; H = 1; }
    else { L = R.int(10, 15); H = R.int(3, 5); }
    const T = kind === 'tiny' ? 2 : kind === 'long' ? 2 : R.int(3, 4), fork = R.bool(0.5), w = L + T, h = 2 * H + 1 + (kind === 'tall' ? 6 : 2), mid = (h >> 1);
    const marks = R.pick(['plain', 'stripes', 'spots', 'band', 'stripes']);
    const frames = [0, 1].map(fr => {
      const m = Array.from({ length: h }, () => new Uint8Array(w));
      for (let x = 0; x < L; x++) {
        const u = x / (L - 1);
        let e;
        if (kind === 'tall') e = H * (1 - Math.abs(u - 0.45) / 0.6);
        else if (kind === 'round') e = H * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.5) / 0.55, 2)));
        else if (kind === 'long') e = u > 0.85 ? 1 : H * 0.9;
        else if (kind === 'tiny') e = u > 0.8 ? 0 : 1;
        else e = H * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.42) / 0.6, 2))) * (u > 0.8 ? 1 - (u - 0.8) * 1.6 : 1);
        e = Math.max(kind === 'tiny' ? 0 : 1, Math.round(e));
        for (let y = mid - e; y <= mid + e; y++) {
          const back = y < mid - e * 0.35, belly = y > mid + e * 0.3;
          let v = belly ? 6 : back ? 7 : 1;
          if (marks === 'stripes' && Math.floor(u * 7) % 2 === 1 && u > 0.15 && u < 0.85) v = 2;
          if (marks === 'band' && u > 0.45 && u < 0.6) v = 2;
          if (marks === 'spots' && ((x * 7 + y * 13) % 5 === 0) && !belly) v = 2;
          m[y][x + T] = v;
        }
        // fins: a dorsal on the back, an anal fin below
        if (kind === 'tall') { if (u > 0.2 && u < 0.6) { for (let y = mid - e - 3; y < mid - e; y++) m[y][x + T] = 5; for (let y = mid + e + 1; y <= mid + e + 3; y++) m[y][x + T] = 5; } }
        else if (kind !== 'tiny' && u > 0.3 && u < 0.55) { m[mid - e - 1][x + T] = 5; if (u < 0.45) m[mid + e + 1][x + T] = 5; }
      }
      // tail, beating between two frames
      const sway = fr ? 1 : 0;
      for (let k = 0; k < T; k++) {
        const s = k + 1 + (kind === 'tiny' ? 0 : 1);
        for (let y = -s; y <= s; y++) if (!(fork && Math.abs(y) < s - 1 && k > 0)) { const yy = mid + y + (k === T - 1 ? sway : 0); if (yy >= 0 && yy < h) m[yy][T - 1 - k] = 5; }
      }
      // eye near the nose
      const ex = T + Math.round(L * 0.78), ey = mid - (kind === 'tiny' ? 0 : 1);
      if (kind === 'tiny') m[ey][ex] = 4;
      else { m[ey][ex] = 3; m[ey][Math.min(w - 1, ex + 1)] = 4; }
      // gill line
      if (kind === 'normal' || kind === 'round') for (let y = mid - 1; y <= mid + 1; y++) if (m[y][ex - 2] === 1 || m[y][ex - 2] === 6 || m[y][ex - 2] === 7) m[y][ex - 2] = 8;
      return m;
    });
    const cols = v => v === 1 ? body[1] : v === 6 ? body[2] : v === 7 ? body[0] : v === 2 ? fin[1] : v === 5 ? fin[0] : v === 3 ? WHITE : v === 4 ? hex('#1a1c2c') : v === 8 ? body[0] : 0;
    return frames.map(m => {
      const out = Array.from({ length: h + 2 }, () => new Uint32Array(w + 2));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y][x]) out[y + 1][x + 1] = cols(m[y][x]);
      for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
        if (out[y][x]) continue;
        const at = (a, b) => a >= 0 && b >= 0 && a < w && b < h && m[b][a];
        if (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y)) out[y][x] = X.mixPk(body[0], BLACK, 0.55);
      }
      return out;
    });
  }

  P.addPixel({
    name: 'Aquarium', fam: 'Sprites', sizes: [100], fps: 12,
    listens: 'Clap and the fish dart; the louder the room, the faster the bubbles rise.',
    recipe: 'A tank of generated fish: oval, tall, round and long bodies with darker backs, light bellies, fins and markings in a second colour and a beating tail, swimming over sand and stones. A reef with coral, a planted tank with a school of tetras, or a dark tank lit from above.',
    make(R, U, g) {
      const { n, d } = g, mode = R.pick(['reef', 'planted', 'planted', 'reef', 'night']), alt = g.alt;
      // new tanks (from the second stream, so every existing roll keeps its fish): a bright shallow
      // lagoon, a kelp forest, and rarely the deep sea
      const tank = !g.home && alt() < 0.34 ? alt.pick(['lagoon', 'lagoon', 'kelp', 'kelp', 'deep']) : mode;
      const WATER = { reef: ['#0b2a3c', '#0f4c5c', '#16707f', '#2a9fb0', '#5fd0dc'], planted: ['#0d2418', '#14402c', '#1d5e3c', '#2e8550', '#6fbf7a'], night: ['#040612', '#0a1028', '#121d42', '#1b2d5e', '#2e4a8a'], lagoon: ['#16707f', '#2a9fb0', '#4fc4cc', '#7fe0dc', '#c4f6ec'], kelp: ['#0b1a14', '#11281c', '#1a3a26', '#2a5032', '#4a7a46'], deep: ['#010205', '#03060f', '#060c1c', '#0a1428', '#101e3a'] }[tank].map(hex);
      const sc = scheme(R, ['Sweetie', 'Pico', 'Candy', 'Ember', 'Neon']);
      const sand = n - 9, sandC = (tank === 'lagoon' ? ['#c4b48a', '#efe4c4', '#fffaf0'] : tank === 'kelp' ? ['#3a3a40', '#5e5e66', '#8a8a92'] : tank === 'deep' ? ['#141420', '#262634', '#3e3e52'] : ['#8a6a3a', '#c2a26b', '#e6cf9a']).map(hex);
      const fishes = [];
      const kinds = mode === 'planted' ? ['normal', 'tall', 'long', 'normal'] : ['normal', 'tall', 'round', 'normal', 'long'];
      for (let k = 0; k < R.int(4, 7); k++) {
        const kind = R.pick(kinds), body = R.pick(sc.ramps), fin = R.pick(sc.ramps), spr = fishSprites(R, kind, body, fin);
        fishes.push({ spr, w: spr[0][0].length, h: spr[0].length, x: R.range(0, n - 20), y: R.range(8, sand - 22), v: R.range(0.2, 0.55) * R.sign(), ph: R.range(0, 6), pause: 0 });
      }
      const school = mode === 'planted' || R.bool(0.4) ? (() => { const body = [hex('#1d3a6b'), hex('#29adff'), hex('#c4fbff')], fin = [hex('#ff004d'), hex('#ff004d'), WHITE]; const spr = fishSprites(R, 'tiny', body, fin); return Array.from({ length: R.int(10, 18) }, () => ({ spr, ox: R.range(-10, 10), oy: R.range(-6, 6), ph: R.range(0, 6) })); })() : [];
      // spread the tetras until no two overlap, so the school reads as fish and not a tangle
      for (let it = 0; it < 60; it++) for (let a = 0; a < school.length; a++) for (let b = a + 1; b < school.length; b++) {
        const A = school[a], B = school[b], dx = (B.ox - A.ox) / 8, dy = (B.oy - A.oy) / 4.5, q = dx * dx + dy * dy;
        if (q < 1) { const k = (1 - Math.sqrt(q)) * 0.5, l = Math.sqrt(q) || 1, ux = q ? dx / l : 1, uy = q ? dy / l : 0; A.ox -= ux * k * 8 * 0.5; B.ox += ux * k * 8 * 0.5; A.oy -= uy * k * 4.5 * 0.5; B.oy += uy * k * 4.5 * 0.5; }
      }
      // sometimes a tank of a few big fish, drawn at twice the size
      const big = !g.home && alt() < 0.25;
      if (big) { fishes.sort((a, b) => b.w * b.h - a.w * a.h); fishes.length = Math.min(fishes.length, 3); for (const fs of fishes) { fs.s = 2; fs.w *= 2; fs.h *= 2; fs.y = Math.min(fs.y, sand - fs.h - 2); } }
      const lead = { x: n / 2, y: n * 0.4, a: 0 };
      const rocks = Array.from({ length: R.int(2, 4) }, () => ({ x: R.int(0, n - 16), w: R.int(8, 18), h: R.int(5, 10) }));
      const grey = [hex('#3a3a46'), hex('#6a6a7a'), hex('#a0a0b0')];
      const plants = Array.from({ length: R.int(5, 10) }, () => ({ x: R.int(2, n - 3), h: R.int(n * 0.25, n * 0.65), ph: R.range(0, 6), ramp: mode === 'reef' ? R.pick(sc.ramps) : [hex('#1f4d2b'), hex('#2e8a3e'), hex('#7fd068')], kind: mode === 'reef' ? R.pick(['coral', 'fan', 'coral']) : R.pick(['blade', 'leafy']) }));
      if (tank === 'kelp') for (const p of plants) { p.kind = 'blade'; p.h = Math.min(Math.round(n * 0.92), Math.round(p.h * 1.5)); p.ramp = [hex('#2a3010'), hex('#5a6a1a'), hex('#a0a03a')]; }
      if (tank === 'lagoon') for (const p of plants) { p.kind = alt.pick(['coral', 'fan', 'coral']); p.ramp = alt.pick(sc.ramps); p.h = Math.round(p.h * 0.7); }
      if (tank === 'deep') { plants.length = Math.min(plants.length, 3); for (const p of plants) { p.kind = 'fan'; p.ramp = [hex('#1a0a2a'), hex('#3a1a5a'), hex('#7a4fb8')]; } }
      g.trait('Tank', cap(tank)); g.trait('Palette', sc.name); g.trait('Fish', fishes.length); g.trait('Size', big ? 'Large' : 'Small'); g.trait('School', school.length ? 'Tetras' : 'None');
      const bubbles = Array.from({ length: 12 }, () => ({ x: 0, y: R.range(0, n), v: R.range(0.35, 0.7) }));
      const bubbler = R.int(10, n - 10), inp = g.input;
      let dart = 0;
      return (t, dt, f) => {
        // Listen: a clap makes every fish dart and the school burst apart, then regroup
        if (inp.listening) { if (inp.beats()) dart = 1; dart = Math.max(0, dart - dt * 0.8); } else dart = 0;
        const rush = 1 + 3 * dart * dart, puff = inp.listening ? 1 + inp.level * 1.5 : 1;
        // water: dithered depth bands, light rays near the top
        for (let y = 0; y < sand; y++) {
          const z = (1 - y / sand) * (WATER.length - 1.2);
          for (let x = 0; x < n; x++) {
            let v = z + (X.dith4(x, y) - 0.5);
            if (tank !== 'night' && tank !== 'deep' && ((x + y * 0.45 + t * 2) % 26) < 4) v += (tank === 'kelp' ? 0.6 : 0.9) * (1 - y / sand);
            d[y * n + x] = WATER[Math.max(0, Math.min(WATER.length - 1, Math.round(v)))];
          }
        }
        for (let y = sand; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = y === sand ? sandC[2] : ((x * 7 + y * 13) % 9 === 0 ? sandC[0] : (x * 3 + y * 5) % 7 === 0 ? sandC[2] : sandC[1]);
        for (const r of rocks) for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
          const dx = (x + 0.5 - r.w / 2) / (r.w / 2), dy = (r.h - y - 0.5) / r.h;
          if (dx * dx + dy * dy * 1.2 > 1) continue;
          d[(sand - y) * n + r.x + x] = dx < -0.2 && dy > 0.5 ? grey[2] : dx > 0.4 || dy < 0.2 ? grey[0] : grey[1];
        }
        for (const p of plants) {
          const r = p.ramp;
          for (let k = 0; k < p.h; k++) {
            const u = k / p.h, sway = Math.round(Math.sin(t * 0.9 + p.ph + k * 0.15) * 2.5 * u), x = p.x + sway, y = sand - k;
            if (p.kind === 'blade') { X.put(g, x, y, r[1]); if (k % 3 === 0) X.put(g, x + 1, y, r[2]); X.put(g, x - 1, y, r[0]); }
            else if (p.kind === 'leafy') { X.put(g, x, y, r[0]); if (k % 4 === 1) { X.put(g, x + 1, y, r[1]); X.put(g, x + 2, y - 1, r[2]); } if (k % 4 === 3) { X.put(g, x - 1, y, r[1]); X.put(g, x - 2, y - 1, r[2]); } }
            else if (p.kind === 'fan') { if (k < p.h * 0.5) { const wdt = Math.round(k * 0.5); for (let q = -wdt; q <= wdt; q++) if ((q + k) % 3 !== 0) X.put(g, x + q, y, q < 0 ? r[2] : r[1]); } }
            else { X.put(g, x, y, r[1]); if (k % 5 === 2) { X.put(g, x + 1, y - 1, r[2]); X.put(g, x + 2, y - 2, r[1]); } if (k % 6 === 4) { X.put(g, x - 1, y - 1, r[0]); X.put(g, x - 2, y - 2, r[1]); } }
          }
        }
        for (const fs of fishes) {
          if (fs.pause > 0 && !dart) fs.pause--; else fs.x += fs.v * rush;
          if ((fs.x < -2 && fs.v < 0) || (fs.x > n - fs.w + 2 && fs.v > 0)) { fs.v = -fs.v; fs.pause = R.int(4, 20); fs.y = Math.max(6, Math.min(sand - fs.h - 2, fs.y + R.range(-15, 15))); }
          const tail = fs.pause && !dart ? 0 : ((f * (dart ? 2 : 1) + fs.ph * 4 | 0) >> 1) & 1;
          blit(g, fs.spr[tail], fs.x, fs.y + Math.sin(t * 0.7 + fs.ph) * 1.5, fs.v < 0, fs.s || 1);
        }
        if (school.length) {
          lead.a += 0.012 * (1 + dart); lead.x = n / 2 + Math.sin(lead.a) * n * 0.36; lead.y = n * 0.42 + Math.sin(lead.a * 2.3) * n * 0.15;
          const flip = Math.cos(lead.a) < 0, spread = 1 + 1.6 * dart;
          for (const s of school) blit(g, s.spr[(f >> 1) & 1], lead.x + s.ox * spread + Math.sin(t * 2 + s.ph), lead.y + s.oy * spread + Math.cos(t * 1.7 + s.ph), flip);
        }
        for (const b of bubbles) {
          b.y -= b.v * puff; if (b.y < 0) { b.y = sand - 2; b.x = 0; }
          const bx = bubbler + Math.round(Math.sin(b.y * 0.25) * 1.5) + b.x;
          X.put(g, bx, b.y, hex('#c4fbff')); if (b.v > 0.55) { X.put(g, bx + 1, b.y, hex('#5fd0dc')); X.put(g, bx, b.y - 1, hex('#5fd0dc')); }
        }
        X.rect(g, bubbler - 1, sand - 1, 3, 2, grey[1]);
      };
    },
  });

  // ---------- 106 Crawl ----------
  P.addPixel({
    name: 'Crawl', seed: 1, fam: 'Sprites', sizes: [100], fps: 10,
    interactive: 'Click a lit floor tile and the explorer walks there.',
    recipe: 'A dungeon of rooms and corridors cut fresh each time, in stone, ice, moss or sandstone. A lone explorer walks it room by room, picking up gold, and the map is only drawn as far as their torch has reached.',
    make(R, U, g) {
      // the original, exactly, on the opening variation and at least half the rolls; the rework otherwise
      return g.home || g.alt() < 0.5 ? og(R, U, g) : rework(R, U, g);
      function og(R, U, g) {
      const { n, d } = g, T = 4, M = n / T, inks = X.inks(R, 5, 0.4);
      let map, seen, rooms, hero, path, gold;
      const stone = X.shade(inks[R.int(0, inks.length - 1)], 0.55), floorC = X.shade(inks[R.int(0, inks.length - 1)], 0.22), heroC = WHITE, goldC = 0xff30d0ff;
      const build = () => {
        map = new Uint8Array(M * M); seen = new Uint8Array(M * M); rooms = []; gold = [];
        for (let k = 0; k < 40 && rooms.length < 8; k++) {
          const w = R.int(3, 7), h = R.int(3, 6), x = R.int(1, M - w - 2), y = R.int(1, M - h - 2);
          if (rooms.some(r => x < r.x + r.w + 1 && x + w + 1 > r.x && y < r.y + r.h + 1 && y + h + 1 > r.y)) continue;
          rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), seen: false });
          for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) map[yy * M + xx] = 1;
          if (R.bool(0.6)) gold.push({ x: R.int(x, x + w - 1), y: R.int(y, y + h - 1) });
        }
        rooms.sort((a, b) => a.cx - b.cx);
        for (let k = 1; k < rooms.length; k++) {
          const a = rooms[k - 1], b = rooms[k];
          for (let x = Math.min(a.cx, b.cx); x <= Math.max(a.cx, b.cx); x++) map[a.cy * M + x] = 1;
          for (let y = Math.min(a.cy, b.cy); y <= Math.max(a.cy, b.cy); y++) map[y * M + b.cx] = 1;
        }
        hero = { x: rooms[0].cx, y: rooms[0].cy, px: rooms[0].cx * T, py: rooms[0].cy * T }; path = [];
      };
      const bfs = (sx, sy, tx, ty) => {
        const prev = new Int32Array(M * M).fill(-1), q = [sy * M + sx];
        prev[sy * M + sx] = sy * M + sx;
        while (q.length) {
          const i = q.shift();
          if (i === ty * M + tx) break;
          for (const o of [1, -1, M, -M]) { const j = i + o; if (j >= 0 && j < M * M && map[j] && prev[j] < 0) { prev[j] = i; q.push(j); } }
        }
        const out = [];
        for (let i = ty * M + tx; prev[i] >= 0 && i !== sy * M + sx; i = prev[i]) out.unshift(i);
        return out;
      };
      const visible = (x0, y0, x1, y1) => { let ok = true; X.line({ n: M, d: map }, x0, y0, x1, y1, (x, y) => { if (!map[y * M + x] && !(x === x1 && y === y1)) ok = false; }); return ok; };
      const torches = [];
      build();
      g.trait('Masonry', 'Dyed'); g.trait('Palette', inkName(inks)); g.trait('Plan', 'Rooms'); g.trait('Rooms', rooms.length); g.trait('Torch', 'Short');
      let rest = 0, idle = 99;
      const inp = g.input, vis = new Uint8Array(M * M), light = new Float32Array(M * M);
      const frame = (t, dt, f) => {
        for (const tap of inp.taps()) {          // walk where the viewer clicked, and leave a torch burning there
          const tx = Math.floor(tap.x * n / T), ty = Math.floor(tap.y * n / T);
          if (!(tx >= 0 && ty >= 0 && tx < M && ty < M && map[ty * M + tx])) continue;
          if (!torches.some(o => o.x === tx && o.y === ty)) { torches.push({ x: tx, y: ty, ph: (tx * 7 + ty * 3) % 5 }); if (torches.length > 16) torches.shift(); }
          if (seen[ty * M + tx]) { path = bfs(hero.x, hero.y, tx, ty); idle = 0; }
        }
        idle += dt || 0.1;
        if (!path.length && idle > 5) {
          const todo = rooms.filter(r => !r.seen);
          if (!todo.length) { if (++rest > 25) { rest = 0; build(); torches.length = 0; } }
          else { const r = todo[0]; path = bfs(hero.x, hero.y, r.cx, r.cy); r.seen = true; }
        }
        if (path.length) {
          const nx = (path[0] % M) * T, ny = (path[0] / M | 0) * T;
          hero.px += Math.sign(nx - hero.px); hero.py += Math.sign(ny - hero.py);
          if (hero.px === nx && hero.py === ny) { const i = path.shift(); hero.x = i % M; hero.y = i / M | 0; }
        }
        // the torch light falls off with distance and flickers a little
        vis.fill(0); light.fill(0.4);
        const flick = 1 + 0.04 * Math.sin(t * 9.3) + 0.03 * Math.sin(t * 23.1);
        for (let y = hero.y - 5; y <= hero.y + 5; y++) for (let x = hero.x - 5; x <= hero.x + 5; x++) {
          const r2 = (x - hero.x) ** 2 + (y - hero.y) ** 2;
          if (x < 0 || y < 0 || x >= M || y >= M || r2 > 26) continue;
          const wall = !map[y * M + x] && [1, -1, M, -M].some(o => map[y * M + x + o]);
          if ((map[y * M + x] || wall) && visible(hero.x, hero.y, x, y)) { vis[y * M + x] = 1; seen[y * M + x] = 1; light[y * M + x] = Math.min(1.1, (1 - 0.42 * r2 / 26) * flick); }
        }
        for (const o of torches) for (let y = o.y - 2; y <= o.y + 2; y++) for (let x = o.x - 2; x <= o.x + 2; x++) {
          const r2 = (x - o.x) ** 2 + (y - o.y) ** 2;
          if (x < 0 || y < 0 || x >= M || y >= M || r2 > 5 || !(map[y * M + x] || [1, -1, M, -M].some(q => map[y * M + x + q]))) continue;
          seen[y * M + x] = 1; light[y * M + x] = Math.max(light[y * M + x], 0.9 - 0.08 * r2);
        }
        gold = gold.filter(c => !(c.x === hero.x && c.y === hero.y));
        d.fill(BLACK);
        for (let ty = 0; ty < M; ty++) for (let tx = 0; tx < M; tx++) {
          const i = ty * M + tx;
          if (!seen[i]) continue;
          const lit = light[i], isFloor = map[i];
          for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
            const c = isFloor ? (x === 1 && y === 2 ? X.shade(floorC, 1.6) : floorC) : (y === 0 || (x === (ty & 1) * 2 && y === 2) ? X.shade(stone, 1.3) : y === 3 ? X.shade(stone, 0.7) : stone);
            d[(ty * T + y) * n + tx * T + x] = lit !== 1 ? X.shade(c, lit) : c;
          }
        }
        for (const c of gold) if (seen[c.y * M + c.x]) X.rect(g, c.x * T + 1, c.y * T + 1, 2, 2, vis[c.y * M + c.x] ? goldC : X.shade(goldC, 0.4));
        for (const o of torches) { const fl = ((f >> 1) + o.ph) & 1; X.put(g, o.x * T + 1, o.y * T + 2, 0xff1a3a5a); X.put(g, o.x * T + 1, o.y * T + 1, fl ? 0xff30d0ff : 0xff40a0ff); if (fl) X.put(g, o.x * T + 1, o.y * T, 0xffa0f0ff); }
        X.rect(g, hero.px + 1, hero.py, 2, 1, 0xff60c0ff); X.rect(g, hero.px + 1, hero.py + 1, 2, 2, heroC); X.put(g, hero.px, hero.py + 3, heroC); X.put(g, hero.px + 3, hero.py + 3, heroC);
      };
      // begin a few steps in, with the first room and corridor already found
      for (let i = 0; i < 60; i++) frame(i * 0.1, 0.1, i);
      let fc = 60;
      return (t, dt) => frame(t + 6, dt, fc++);
      }
      function rework(R, U, g) {
      const { n, d } = g, T = R.pick([4, 5]), M = Math.floor(n / T), inp = g.input;
      const STYLES = [['#2a2a3a', '#4a4a62', '#7a7a9a', '#14141c', '#26263a'], ['#1d3a4a', '#3a6b8a', '#8ac4e0', '#0b1a24', '#163044'], ['#24361d', '#3e5e2e', '#7aa05a', '#101a0c', '#1e2e16'], ['#4a3418', '#8a6430', '#d4a85a', '#24180a', '#3a2a14']].map(r => r.map(hex));
      const style = R.pick(STYLES), [s0, s1, s2, f0, f1] = style, goldC = hex('#ffec27'), torch = R.int(4, 6);
      // the plan: many small rooms, a few great halls, or a warren of cells
      const plan = g.alt.pick(['Rooms', 'Rooms', 'Halls', 'Cells']);
      let map, seen, rooms, hero, path, gold, idle = 99;
      const build = () => {
        map = new Uint8Array(M * M); seen = new Uint8Array(M * M); rooms = []; gold = [];
        const most = plan === 'Halls' ? 5 : plan === 'Cells' ? 16 : 10;
        for (let k = 0; k < 90 && rooms.length < R.int(Math.min(6, most - 1), most); k++) {
          const w = plan === 'Halls' ? R.int(6, 11) : plan === 'Cells' ? R.int(2, 4) : R.int(3, 7), h = plan === 'Halls' ? R.int(5, 9) : plan === 'Cells' ? R.int(2, 4) : R.int(3, 6), x = R.int(1, M - w - 2), y = R.int(1, M - h - 2);
          if (rooms.some(r => x < r.x + r.w + 1 && x + w + 1 > r.x && y < r.y + r.h + 1 && y + h + 1 > r.y)) continue;
          rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), seen: false });
          for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) map[yy * M + xx] = 1;
          if (R.bool(0.7)) gold.push({ x: R.int(x, x + w - 1), y: R.int(y, y + h - 1) });
        }
        rooms.sort((a, b) => a.cx - b.cx);
        for (let k = 1; k < rooms.length; k++) {
          const a = rooms[k - 1], b = rooms[k];
          for (let x = Math.min(a.cx, b.cx); x <= Math.max(a.cx, b.cx); x++) map[a.cy * M + x] = 1;
          for (let y = Math.min(a.cy, b.cy); y <= Math.max(a.cy, b.cy); y++) map[y * M + b.cx] = 1;
        }
        hero = { x: rooms[0].cx, y: rooms[0].cy, px: rooms[0].cx * T, py: rooms[0].cy * T }; path = [];
      };
      const prev = new Int32Array(M * M), q = new Int32Array(M * M);
      const bfs = (sx, sy, tx, ty) => {
        prev.fill(-1); let h = 0, e = 0; q[e++] = sy * M + sx; prev[sy * M + sx] = sy * M + sx;
        while (h < e) {
          const i = q[h++];
          if (i === ty * M + tx) break;
          for (const o of [1, -1, M, -M]) { const j = i + o; if (j >= 0 && j < M * M && map[j] && prev[j] < 0) { prev[j] = i; q[e++] = j; } }
        }
        const out = [];
        for (let i = ty * M + tx; prev[i] >= 0 && i !== sy * M + sx; i = prev[i]) out.unshift(i);
        return out;
      };
      const visible = (x0, y0, x1, y1) => { let ok = true; X.line({ n: M, d: map }, x0, y0, x1, y1, (x, y) => { if (!map[y * M + x] && !(x === x1 && y === y1)) ok = false; }); return ok; };
      const torches = [];
      build();
      g.trait('Masonry', ['Stone', 'Ice', 'Moss', 'Sandstone'][STYLES.indexOf(style)]); g.trait('Plan', plan); g.trait('Rooms', rooms.length); g.trait('Torch', torch > 5 ? 'Long' : torch > 4 ? 'Medium' : 'Short'); g.trait('Tile', T);
      let rest = 0;
      const vis = new Uint8Array(M * M), light = new Float32Array(M * M), T2 = torch * torch + 1;
      const frame = (t, dt, f) => {
        for (const tap of inp.taps()) {          // walk where the viewer clicked, and leave a torch burning there
          const tx = Math.floor(tap.x * n / T), ty = Math.floor(tap.y * n / T);
          if (!(tx >= 0 && ty >= 0 && tx < M && ty < M && map[ty * M + tx])) continue;
          if (!torches.some(o => o.x === tx && o.y === ty)) { torches.push({ x: tx, y: ty, ph: (tx * 7 + ty * 3) % 5 }); if (torches.length > 16) torches.shift(); }
          if (seen[ty * M + tx]) { path = bfs(hero.x, hero.y, tx, ty); idle = 0; }
        }
        idle += dt;
        if (!path.length && idle > 5) {
          const todo = rooms.filter(r => !r.seen);
          if (!todo.length) { if (++rest > 25) { rest = 0; build(); torches.length = 0; } }
          else { const r = todo[0]; path = bfs(hero.x, hero.y, r.cx, r.cy); r.seen = true; }
        }
        if (path.length) {
          const nx = (path[0] % M) * T, ny = (path[0] / M | 0) * T;
          hero.px += Math.sign(nx - hero.px); hero.py += Math.sign(ny - hero.py);
          if (hero.px === nx && hero.py === ny) { const i = path.shift(); hero.x = i % M; hero.y = i / M | 0; for (const r of rooms) if (hero.x >= r.x && hero.x < r.x + r.w && hero.y >= r.y && hero.y < r.y + r.h) r.seen = true; }
        }
        vis.fill(0); light.fill(0.4);
        const flick = 1 + 0.04 * Math.sin(t * 9.3) + 0.03 * Math.sin(t * 23.1);
        for (let y = hero.y - torch; y <= hero.y + torch; y++) for (let x = hero.x - torch; x <= hero.x + torch; x++) {
          const r2 = (x - hero.x) ** 2 + (y - hero.y) ** 2;
          if (x < 0 || y < 0 || x >= M || y >= M || r2 > T2) continue;
          const wall = !map[y * M + x] && [1, -1, M, -M].some(o => map[y * M + x + o]);
          if ((map[y * M + x] || wall) && visible(hero.x, hero.y, x, y)) { vis[y * M + x] = 1; seen[y * M + x] = 1; light[y * M + x] = Math.min(1.1, (1 - 0.42 * r2 / T2) * flick); }
        }
        for (const o of torches) for (let y = o.y - 2; y <= o.y + 2; y++) for (let x = o.x - 2; x <= o.x + 2; x++) {
          const r2 = (x - o.x) ** 2 + (y - o.y) ** 2;
          if (x < 0 || y < 0 || x >= M || y >= M || r2 > 5 || !(map[y * M + x] || [1, -1, M, -M].some(q => map[y * M + x + q]))) continue;
          seen[y * M + x] = 1; light[y * M + x] = Math.max(light[y * M + x], 0.9 - 0.08 * r2);
        }
        gold = gold.filter(c => !(c.x === hero.x && c.y === hero.y));
        d.fill(BLACK);
        for (let ty = 0; ty < M; ty++) for (let tx = 0; tx < M; tx++) {
          const i = ty * M + tx;
          if (!seen[i]) continue;
          const lit = light[i], isFloor = map[i];
          for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
            let c;
            if (isFloor) c = (x + y + tx + ty) % 5 === 0 ? f1 : f0;
            else { const face = map[i + M]; c = y === 0 ? s2 : face && y >= T - 2 ? s0 : (x === ((ty & 1) ? 1 : T - 2) && y === T >> 1) ? s0 : s1; }
            d[(ty * T + y) * n + tx * T + x] = lit !== 1 ? X.shade(c, lit) : c;
          }
        }
        for (const c of gold) if (seen[c.y * M + c.x]) { const b = vis[c.y * M + c.x] && (f >> 2) & 1 ? WHITE : goldC; X.rect(g, c.x * T + 1, c.y * T + 1, T - 2, T - 2, vis[c.y * M + c.x] ? goldC : X.shade(goldC, 0.4)); X.put(g, c.x * T + 1, c.y * T + 1, b); }
        for (const o of torches) { const fl = ((f >> 1) + o.ph) & 1, mx = o.x * T + (T >> 1); X.put(g, mx, o.y * T + T - 2, hex('#5a3a22')); X.put(g, mx, o.y * T + T - 3, fl ? hex('#ffec27') : hex('#ffa300')); if (fl) X.put(g, mx, o.y * T + T - 4, hex('#fff1e8')); }
        // the explorer: hat, face, cloak, a flickering torch
        const hx = hero.px, hy = hero.py;
        X.rect(g, hx, hy, T, T, BLACK);
        X.rect(g, hx + 1, hy, T - 2, 1, hex('#ab5236')); X.put(g, hx + 1, hy + 1, hex('#ffccaa')); X.put(g, hx + T - 2, hy + 1, hex('#ffccaa'));
        X.rect(g, hx + 1, hy + 2, T - 2, T - 2, hex('#29adff'));
        X.put(g, hx + T - 1, hy + 1 + ((f >> 1) & 1), (f & 2) ? hex('#ffec27') : hex('#ffa300'));
      };
      // begin a few steps in, with the first room and corridor already found
      for (let i = 0; i < 60; i++) frame(i * 0.1, 0.1, i);
      let fc = 60;
      return (t, dt) => frame(t + 6, dt, fc++);
      }

    },
  });

  // ---------- 107 Runner ----------
  P.addPixel({
    name: 'Runner', fam: 'Sprites', sizes: [100], fps: 12,
    interactive: 'Click or tap to jump; leave it and it runs itself.',
    recipe: 'A side-scrolling world that never ends, in hills, desert, snow or a night city: layers of scenery sliding at their own pace, coins to catch, and a small runner who leaps whatever the ground puts in the way.',
    make(R, U, g) {
      // the original, exactly, on the opening variation and at least half the rolls; the rework otherwise
      return g.home || g.alt() < 0.5 ? og(R, U, g) : rework(R, U, g);
      function og(R, U, g) {
      const { n, d } = g, inks = X.inks(R, 6, 0.4, true), nz = U.noise(R), ground = n - 18;
      const sky = X.rampPk([X.shade(inks[0], 0.5), X.mixPk(inks[inks.length - 1], WHITE, 0.3)], 6), far = X.shade(inks[1], 0.6), mid = X.shade(inks[2], 0.75), turf = inks[3], soil = X.shade(inks[3], 0.45);
      const runner = [
        ['..##..', '..##..', '.####.', '#.##.#', '..##..', '.#..#.', '#....#', '......'],
        ['..##..', '..##..', '.####.', '.###..', '..##..', '..##..', '.#.#..', '.#..#.'],
        ['..##..', '..##..', '.####.', '#.##.#', '..##..', '.#..#.', '.#..#.', '......'],
        ['..##..', '..##..', '.####.', '..###.', '..##..', '..##..', '..#.#.', '.#..#.'],
      ].map(f => f.map(r => [...r].map(c => (c === '#' ? 1 : 0))));
      const hero = X.mixPk(inks[inks.length - 1], WHITE, 0.4), heroHead = X.mixPk(hero, WHITE, 0.45), heroLegs = X.shade(hero, 0.68);
      const farHi = X.mixPk(far, sky[4], 0.4), midHi = X.mixPk(mid, WHITE, 0.16), obC = inks[0] === inks[1] ? BLACK : X.shade(inks[0], 0.8), obHi = X.mixPk(obC, WHITE, 0.3), obLo = X.shade(obC, 0.6), shadowC = X.shade(turf, 0.55);
      let x = 0, y = 0, vy = 0, obstacles = [], nextOb = 40, clouds = Array.from({ length: 4 }, () => ({ x: R.range(0, n), y: R.int(5, 30), w: R.int(8, 16) }));
      const inp = g.input;
      let player = 0;
      g.trait('Land', 'Hills'); g.trait('Palette', inkName(inks)); g.trait('Coins', 'None'); g.trait('Clouds', clouds.length);
      return (t, dt, f) => {
        const taps = inp.taps();
        if (taps.length) player = 6;
        player = Math.max(0, player - (dt || 0));
        x += 1;
        // sky bands with a dithered seam between each (cell by cell, not row by row, so no stripes)
        for (let yy = 0; yy < ground; yy++) { const z = yy / ground * 6, row = yy * n; for (let xx = 0; xx < n; xx++) d[row + xx] = sky[Math.min(5, Math.floor(z + (X.dith4(xx, yy) - 0.5) * 0.4))]; }
        for (const c of clouds) { c.x -= 0.15; if (c.x < -c.w) { c.x = n; c.y = R.int(5, 30); } X.rect(g, c.x, c.y, c.w, 2, X.mixPk(sky[2], WHITE, 0.5)); X.rect(g, c.x + 2, c.y - 1, c.w - 5, 1, X.mixPk(sky[2], WHITE, 0.5)); }
        for (let sx = 0; sx < n; sx++) {
          const hf = Math.round(ground - 30 - 18 * nz.n2((sx + x * 0.25) * 0.02, 1)), hm = Math.round(ground - 12 - 10 * nz.n2((sx + x * 0.5) * 0.035, 7));
          for (let yy = hf; yy < ground; yy++) d[yy * n + sx] = yy === hf ? farHi : far;
          for (let yy = hm; yy < ground; yy++) d[yy * n + sx] = yy === hm ? midHi : mid;
          for (let yy = ground; yy < n; yy++) d[yy * n + sx] = yy === ground ? turf : (yy === ground + 1 && ((sx + x) & 3) === 0) ? turf : ((sx + x) * 3 + yy * 5) % 11 === 0 ? X.shade(soil, 1.4) : soil;
        }
        if (x >= nextOb) { obstacles.push({ x: x + n, h: R.int(3, 7), w: R.int(2, 4) }); nextOb = x + R.int(30, 70); }
        obstacles = obstacles.filter(o => o.x - x > -10);
        const hx = 20;
        for (const o of obstacles) { const ox = o.x - x; X.rect(g, ox, ground - o.h, o.w, o.h, obC); X.rect(g, ox, ground - o.h, o.w, 1, obHi); X.rect(g, ox + o.w - 1, ground - o.h + 1, 1, o.h - 1, obLo); }
        const ahead = obstacles.find(o => o.x - x > hx - 2 && o.x - x < hx + 9);
        if (player > 0) { if (taps.length && y === 0) vy = 3.6; }
        else if (ahead && y === 0) vy = 3.4;
        y += vy; vy -= 0.45; if (y <= 0) { y = 0; vy = 0; }
        // a shadow on the turf that shrinks as the runner leaves the ground
        const sw = Math.max(1, 3 - Math.round(y / 4)); X.rect(g, hx + 3 - sw, ground, sw * 2, 1, shadowC);
        const frame = y > 0 ? runner[1] : runner[(f >> 1) & 3];
        for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) if (frame[r][c]) X.put(g, hx + c, ground - 8 - Math.round(y) + r, r < 2 ? heroHead : r > 4 ? heroLegs : hero);
      };
      }
      function rework(R, U, g) {
      const { n, d } = g, nz = U.noise(R), ground = n - 18, inp = g.input;
      const BIOMES = {
        hills: { sky: ['#29366f', '#3b5dc9', '#41a6f6', '#73eff7'], far: '#257179', mid: '#38b764', turf: '#a7f070', soil: '#5d275d', ob: ['#333c57', '#566c86', '#94b0c2'] },
        desert: { sky: ['#b13e53', '#ef7d57', '#ffcd75', '#fff1e8'], far: '#ab5236', mid: '#d77643', turf: '#feae34', soil: '#733e39', ob: ['#265c42', '#3e8948', '#63c74d'] },
        snow: { sky: ['#1d2b53', '#29366f', '#566c86', '#94b0c2'], far: '#566c86', mid: '#94b0c2', turf: '#f4f4f4', soil: '#333c57', ob: ['#1d3a6b', '#3a7bd5', '#9ad1ff'] },
        city: { sky: ['#07020f', '#140829', '#3b0a5e', '#7e2553'], far: '#1f0d40', mid: '#3b0a5e', turf: '#ff2a6d', soil: '#140829', ob: ['#0b3d4a', '#00e5ff', '#c4fbff'] },
      };
      const bk = R.pick(Object.keys(BIOMES)), B = BIOMES[bk], sky = B.sky.map(hex), far = hex(B.far), mid = hex(B.mid), turf = hex(B.turf), soil = hex(B.soil), ob = B.ob.map(hex);
      const runner = [
        ['..##..', '..##..', '.####.', '#.##.#', '..##..', '.#..#.', '#....#', '......'],
        ['..##..', '..##..', '.####.', '.###..', '..##..', '..##..', '.#.#..', '.#..#.'],
        ['..##..', '..##..', '.####.', '#.##.#', '..##..', '.#..#.', '.#..#.', '......'],
        ['..##..', '..##..', '.####.', '..###.', '..##..', '..##..', '..#.#.', '.#..#.'],
      ].map(f => f.map(r => [...r].map(c => (c === '#' ? 1 : 0))));
      const hero = R.pick([hex('#fff1e8'), hex('#ffec27'), hex('#ff77a8'), hex('#00e436')]), heroDark = X.mixPk(hero, BLACK, 0.45), heroLegs = X.mixPk(hero, BLACK, 0.3);
      const winC = hex('#ffd000'), farHi = X.mixPk(far, sky[3], 0.4), midHi = X.mixPk(mid, WHITE, 0.16), shadowC = X.mixPk(turf, BLACK, 0.45);
      const stars = bk === 'city' || bk === 'snow' ? Array.from({ length: 30 }, () => ({ x: R.int(0, n - 1), y: R.int(0, ground - 30) })) : [];
      let x = 0, y = 0, vy = 0, obstacles = [], coins = [], nextOb = 40, score = 0, hurt = 0, player = 0;
      g.trait('Land', { hills: 'Hills', desert: 'Desert', snow: 'Snow', city: 'Night city' }[bk]); g.trait('Runner', ['Pale', 'Gold', 'Pink', 'Lime'][[hex('#fff1e8'), hex('#ffec27'), hex('#ff77a8'), hex('#00e436')].indexOf(hero)]); g.trait('Coins', 'Yes'); g.trait('Stars', stars.length ? 'Yes' : 'None');
      return (t, dt, f) => {
        const taps = inp.taps();
        if (taps.length) player = 6;
        player = Math.max(0, player - dt);
        x += 1 + Math.min(1, x / 3000);
        for (let yy = 0; yy < ground; yy++) { const z = yy / ground * 4, row = yy * n; for (let xx = 0; xx < n; xx++) d[row + xx] = sky[Math.min(3, Math.floor(z + (X.dith4(xx, yy) - 0.5) * 0.5))]; }
        for (const s of stars) if ((s.x + s.y + (f >> 3)) % 7) X.put(g, s.x, s.y, WHITE);
        for (let sx = 0; sx < n; sx++) {
          let hf, hm;
          if (bk === 'city') { const b = Math.floor((sx + x * 0.25) / 9), bh = 20 + (b * 7919 % 23); hf = ground - 18 - bh; const c = Math.floor((sx + x * 0.5) / 7); hm = ground - 6 - (c * 104729 % 19); }
          else { hf = Math.round(ground - 30 - 18 * nz.n2((sx + x * 0.25) * 0.02, 1)); hm = Math.round(ground - 12 - 10 * nz.n2((sx + x * 0.5) * 0.035, 7)); }
          for (let yy = Math.max(0, hf); yy < ground; yy++) d[yy * n + sx] = bk === 'city' && ((sx + Math.floor(x * 0.25)) % 4 === 1) && (yy % 5 === 2) && ((sx * 31 + yy) % 3) ? winC : yy === hf && bk !== 'city' ? farHi : far;
          for (let yy = Math.max(0, hm); yy < ground; yy++) d[yy * n + sx] = yy === hm ? midHi : mid;
          for (let yy = ground; yy < n; yy++) d[yy * n + sx] = yy === ground ? turf : (yy === ground + 1 && ((sx + x | 0) & 3) === 0) ? turf : ((sx + (x | 0)) * 3 + yy * 5) % 11 === 0 ? X.shade(soil, 1.6) : soil;
        }
        if (x >= nextOb) {
          obstacles.push({ x: x + n, h: R.int(3, 8), w: R.int(2, 5), kind: R.int(0, 2) });
          if (R.bool(0.6)) coins.push({ x: x + n + R.int(-12, 12), y: ground - R.int(14, 26) });
          nextOb = x + R.int(28, 70);
        }
        obstacles = obstacles.filter(o => o.x - x > -10);
        coins = coins.filter(c => c.x - x > -4 && !c.got);
        const hx = 20;
        for (const o of obstacles) {
          const ox = Math.round(o.x - x);
          X.rect(g, ox, ground - o.h, o.w, o.h, ob[1]); X.rect(g, ox, ground - o.h, o.w, 1, ob[2]); X.rect(g, ox + o.w - 1, ground - o.h + 1, 1, o.h - 1, ob[0]);
          if (o.kind === 0 && o.w > 2) X.put(g, ox - 1, ground - o.h + 2, ob[1]);   // a cactus arm or a ledge
        }
        for (const c of coins) { const cx = Math.round(c.x - x), spin = (f >> 1) & 3; X.rect(g, cx + (spin === 2 ? 1 : 0), c.y, spin === 2 ? 1 : 3, 3, hex('#ffec27')); X.put(g, cx, c.y, WHITE); }
        const ahead = obstacles.find(o => o.x - x > hx - 2 && o.x - x < hx + 9);
        if (player > 0) { if (taps.length && y === 0) vy = 3.6; }
        else if (ahead && y === 0) vy = 3.4;
        y += vy; vy -= 0.45; if (y <= 0) { y = 0; vy = 0; }
        // collisions: a stumble flashes the runner, coins are counted
        const top = ground - 8 - Math.round(y);
        if (!hurt && obstacles.some(o => o.x - x < hx + 5 && o.x - x + o.w > hx + 1 && ground - o.h < top + 8)) { hurt = 12; score = 0; }
        if (hurt) hurt--;
        for (const c of coins) if (Math.abs(c.x - x - hx - 3) < 4 && Math.abs(c.y - top - 3) < 5) { c.got = true; score++; }
        const frame = y > 0 ? runner[1] : runner[(f >> 1) & 3];
        const sw = Math.max(1, 3 - Math.round(y / 4)); X.rect(g, hx + 3 - sw, ground, sw * 2, 1, shadowC);
        if (!(hurt & 2)) for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) if (frame[r][c]) X.put(g, hx + c, top + r, r < 2 && c === 3 ? heroDark : r > 4 ? heroLegs : hero);
        X.text(g, String(score), 2, 2, WHITE);
      };
      }

    },
  });

  // ---------- 108 Chase ----------
  P.addPixel({
    name: 'Chase', fam: 'Sprites', sizes: [100], fps: 12,
    interactive: 'Point where to go and the round one heads there; leave it and it plays itself.',
    recipe: 'A mirrored maze full of dots and four power pills. A hungry round thing eats its way through them while ghosts hunt it along the corridors, turning blue and fleeing when it eats a pill; when the dots are gone, the maze refills.',
    make(R, U, g) {
      // the original, exactly, on the opening variation and at least half the rolls; the rework otherwise
      return g.home || g.alt() < 0.5 ? og(R, U, g) : rework(R, U, g);
      function og(R, U, g) {
      const { n, d } = g, T = 5, M = n / T, inks = X.inks(R, 6, 0.4);
      const wallC = inks[R.int(0, inks.length - 1)], dotC = 0xffd0e0ff, hero = 0xff30e0ff, ghostCols = [inks[0], inks[2 % inks.length], inks[4 % inks.length]];
      // maze: carve the left half by a random walk, mirror it, then knock out some walls so there are loops
      const open = new Uint8Array(M * M);
      const H = M >> 1;
      const carve = (x, y) => {
        open[y * M + x] = 1;
        for (const [dx, dy] of R.shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]])) {
          const xx = x + dx, yy = y + dy;
          if (xx < 1 || yy < 1 || xx >= H || yy >= M - 1 || open[yy * M + xx]) continue;
          open[(y + dy / 2) * M + x + dx / 2] = 1; carve(xx, yy);
        }
      };
      carve(1, 1);
      for (let y = 1; y < M - 1; y++) open[y * M + H] = open[y * M + H - 1] && R.bool(0.5) ? 1 : 0;
      for (let k = 0; k < M * 2; k++) { const x = R.int(1, H - 1), y = R.int(1, M - 2); if ((x + y) & 1) open[y * M + x] = 1; }
      for (let y = 0; y < M; y++) for (let x = 0; x < H; x++) open[y * M + M - 1 - x] = open[y * M + x];
      for (let y = 1; y < M - 1; y++) if (open[y * M + H - 1]) open[y * M + H] = 1;
      const cells = []; for (let i = 0; i < M * M; i++) if (open[i]) cells.push(i);
      let dots;
      const refill = () => { dots = new Uint8Array(M * M); for (const i of cells) dots[i] = 1; };
      refill();
      const nb = i => [1, -1, M, -M].map(o => i + o).filter(j => j >= 0 && j < M * M && open[j] && Math.abs((j % M) - (i % M)) <= 1);
      const bfsStep = (from, goal) => {
        const prev = new Int32Array(M * M).fill(-1), q = [from]; prev[from] = from;
        while (q.length) { const i = q.shift(); if (goal(i)) { let j = i; while (prev[j] !== from && j !== from) j = prev[j]; return j; } for (const j of nb(i)) if (prev[j] < 0) { prev[j] = i; q.push(j); } }
        return from;
      };
      const actor = (i, speed) => ({ i, to: i, px: (i % M) * T, py: (i / M | 0) * T, speed, dir: 0 });
      let pac = actor(cells[0], 1), ghosts = ghostCols.map((c, k) => Object.assign(actor(cells[cells.length - 1 - k * 7], 1), { col: c }));
      g.trait('Palette', inkName(inks)); g.trait('Walls', 'Outline'); g.trait('Maze', 'Classic'); g.trait('Ghosts', ghosts.length); g.trait('Pills', 'None');
      const advance = (a, chooser) => {
        const tx = (a.to % M) * T, ty = (a.to / M | 0) * T;
        if (a.px === tx && a.py === ty) { a.i = a.to; a.to = chooser(a); a.dir = a.to - a.i; }
        const nx = (a.to % M) * T, ny = (a.to / M | 0) * T;
        a.px += Math.sign(nx - a.px); a.py += Math.sign(ny - a.py);
      };
      const inp = g.input;
      let idle = 99;
      return (t, dt, f) => {
        inp.taps();
        if (inp.inside && inp.live) idle = 0; else idle += dt || 0;
        const c = idle < 4 ? inp.cell(M) : null;
        advance(pac, a => {
          dots[a.i] = 0;
          if (c) {   // the viewer steers: the open neighbour nearest the pointer
            let best = a.i, bd = (a.i % M - c.x) ** 2 + ((a.i / M | 0) - c.y) ** 2;
            for (const j of nb(a.i)) { const dd = (j % M - c.x) ** 2 + ((j / M | 0) - c.y) ** 2; if (dd < bd) { bd = dd; best = j; } }
            return best;
          }
          return bfsStep(a.i, j => dots[j] && j !== a.i);
        });
        dots[pac.i] = 0;
        if ((f & 7) !== 0) ghosts.forEach(gh => advance(gh, a => (R.bool(0.75) ? bfsStep(a.i, j => j === pac.i) : R.pick(nb(a.i)))));
        if (!dots.some(v => v)) refill();
        if (ghosts.some(gh => Math.abs(gh.px - pac.px) + Math.abs(gh.py - pac.py) < 3)) { ghosts = ghostCols.map((c, k) => Object.assign(actor(cells[cells.length - 1 - k * 7], 1), { col: c })); }
        d.fill(BLACK);
        for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
          if (open[y * M + x]) { if (dots[y * M + x]) X.put(g, x * T + 2, y * T + 2, dotC); continue; }
          for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
            const edge = (u === 0 && x > 0 && open[y * M + x - 1]) || (u === T - 1 && x < M - 1 && open[y * M + x + 1]) || (v === 0 && y > 0 && open[(y - 1) * M + x]) || (v === T - 1 && y < M - 1 && open[(y + 1) * M + x]);
            if (edge) d[(y * T + v) * n + x * T + u] = wallC;
          }
        }
        const mouth = (f >> 1) & 1, dir = pac.dir === 1 ? [1, 0] : pac.dir === -1 ? [-1, 0] : pac.dir === M ? [0, 1] : [0, -1];
        for (let v = 0; v < 5; v++) for (let u = 0; u < 5; u++) {
          const dx = u - 2, dy = v - 2;
          if (dx * dx + dy * dy > 5) continue;
          if (mouth && dx * dir[0] + dy * dir[1] > 0 && Math.abs(dx * dir[1] - dy * dir[0]) <= dx * dir[0] + dy * dir[1]) continue;
          X.put(g, pac.px + u, pac.py + v, hero);
        }
        for (const gh of ghosts) {
          const sk = (f >> 2) & 1;
          for (let v = 0; v < 5; v++) for (let u = 0; u < 5; u++) {
            if (v === 0 && (u === 0 || u === 4)) continue;
            if (v === 4 && (u + sk) % 2) continue;
            X.put(g, gh.px + u, gh.py + v, gh.col);
          }
          X.put(g, gh.px + 1, gh.py + 1, WHITE); X.put(g, gh.px + 3, gh.py + 1, WHITE);
        }
      };
      }
      function rework(R, U, g) {
      const { n, d } = g, T = R.pick([5, 5, 4]), M = Math.floor(n / T), inp = g.input, sc = scheme(R, ['Pico', 'Neon', 'Sweetie', 'Dusk', 'Candy']);
      const wallC = R.pick(sc.ramps), dotC = hex('#ffccaa'), heroC = hex('#ffec27'), ghostCols = R.shuffle(sc.ramps.map(r => r[1])).slice(0, R.int(2, 4)), wallStyle = R.pick(['line', 'double', 'solid']);
      const open = new Uint8Array(M * M), H = M >> 1;
      const carve = (x, y) => {
        open[y * M + x] = 1;
        for (const [dx, dy] of R.shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]])) {
          const xx = x + dx, yy = y + dy;
          if (xx < 1 || yy < 1 || xx >= H || yy >= M - 1 || open[yy * M + xx]) continue;
          open[(y + dy / 2) * M + x + dx / 2] = 1; carve(xx, yy);
        }
      };
      carve(1, 1);
      for (let y = 1; y < M - 1; y++) open[y * M + H] = open[y * M + H - 1] && R.bool(0.5) ? 1 : 0;
      // how many walls are knocked through: a tight labyrinth, the classic, or an open arena
      const mazeK = g.alt.pick(['Classic', 'Classic', 'Tight', 'Open']);
      for (let k = 0; k < M * (mazeK === 'Open' ? 6 : mazeK === 'Tight' ? 0.6 : 2); k++) { const x = R.int(1, H - 1), y = R.int(1, M - 2); if ((x + y) & 1) open[y * M + x] = 1; }
      for (let y = 0; y < M; y++) for (let x = 0; x < H; x++) open[y * M + M - 1 - x] = open[y * M + x];
      for (let y = 1; y < M - 1; y++) if (open[y * M + H - 1]) open[y * M + H] = 1;
      const cells = []; for (let i = 0; i < M * M; i++) if (open[i]) cells.push(i);
      g.trait('Palette', sc.name); g.trait('Walls', cap(wallStyle)); g.trait('Maze', mazeK); g.trait('Ghosts', ghostCols.length); g.trait('Pills', 'Four'); g.trait('Tile', T);
      const corners = [cells[0], cells[cells.length - 1], cells.find(i => i % M > M / 2), cells.slice().reverse().find(i => i % M < M / 2)];
      let dots, frightened = 0, idle = 99;
      const refill = () => { dots = new Uint8Array(M * M); for (const i of cells) dots[i] = 1; for (const c of corners) dots[c] = 2; };
      refill();
      const nb = i => [1, -1, M, -M].map(o => i + o).filter(j => j >= 0 && j < M * M && open[j] && Math.abs((j % M) - (i % M)) <= 1);
      const prev = new Int32Array(M * M), q = new Int32Array(M * M);
      const bfsStep = (from, goal) => {
        prev.fill(-1); let h = 0, e = 0; q[e++] = from; prev[from] = from;
        while (h < e) { const i = q[h++]; if (goal(i)) { let j = i; while (prev[j] !== from && j !== from) j = prev[j]; return j; } for (const j of nb(i)) if (prev[j] < 0) { prev[j] = i; q[e++] = j; } }
        return from;
      };
      const actor = (i) => ({ i, to: i, px: (i % M) * T, py: (i / M | 0) * T, dir: 1 });
      const home = () => ghostCols.map((c, k) => Object.assign(actor(cells[(cells.length >> 1) + k * 3] || cells[0]), { col: c }));
      let pac = actor(cells[0]), ghosts = home();
      const advance = (a, chooser) => {
        const tx = (a.to % M) * T, ty = (a.to / M | 0) * T;
        if (a.px === tx && a.py === ty) { a.i = a.to; a.to = chooser(a); if (a.to !== a.i) a.dir = a.to - a.i; }
        const nx = (a.to % M) * T, ny = (a.to / M | 0) * T;
        a.px += Math.sign(nx - a.px); a.py += Math.sign(ny - a.py);
      };
      return (t, dt, f) => {
        inp.taps();
        if (inp.inside && inp.live) idle = 0; else idle += dt;
        const target = idle < 4 ? (() => { const c = inp.cell(M); return c ? c.y * M + c.x : -1; })() : -1;
        advance(pac, a => {
          if (target >= 0) {   // the viewer steers: the open neighbour nearest the pointer
            const tx = target % M, ty = target / M | 0;
            let best = a.i, bd = (a.i % M - tx) ** 2 + ((a.i / M | 0) - ty) ** 2;
            for (const j of nb(a.i)) { const dd = (j % M - tx) ** 2 + ((j / M | 0) - ty) ** 2; if (dd < bd) { bd = dd; best = j; } }
            return best;
          }
          return bfsStep(a.i, j => dots[j] && j !== a.i);
        });
        if (dots[pac.i] === 2) frightened = 90;
        dots[pac.i] = 0;
        if (frightened) frightened--;
        if ((f & 7) !== 0 && (!frightened || (f & 1))) ghosts.forEach(gh => advance(gh, a => frightened ? R.pick(nb(a.i)) : (R.bool(0.7) ? bfsStep(a.i, j => j === pac.i) : R.pick(nb(a.i)))));
        if (!dots.some(v => v)) refill();
        for (const gh of ghosts) if (Math.abs(gh.px - pac.px) + Math.abs(gh.py - pac.py) < 3) {
          if (frightened) Object.assign(gh, actor(cells[cells.length >> 1]));
          else { ghosts = home(); pac = actor(cells[0]); break; }
        }
        d.fill(BLACK);
        for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
          if (open[y * M + x]) {
            if (dots[y * M + x] === 1) X.put(g, x * T + (T >> 1), y * T + (T >> 1), dotC);
            else if (dots[y * M + x] === 2 && (f >> 2) & 1) X.rect(g, x * T + 1, y * T + 1, T - 2, T - 2, dotC);
            continue;
          }
          for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
            const edge = (u === 0 && x > 0 && open[y * M + x - 1]) || (u === T - 1 && x < M - 1 && open[y * M + x + 1]) || (v === 0 && y > 0 && open[(y - 1) * M + x]) || (v === T - 1 && y < M - 1 && open[(y + 1) * M + x]);
            const inner = wallStyle === 'double' && !edge && ((u === 1 && x > 0 && open[y * M + x - 1]) || (u === T - 2 && x < M - 1 && open[y * M + x + 1]) || (v === 1 && y > 0 && open[(y - 1) * M + x]) || (v === T - 2 && y < M - 1 && open[(y + 1) * M + x]));
            if (edge) d[(y * T + v) * n + x * T + u] = wallC[2];
            else if (inner) d[(y * T + v) * n + x * T + u] = wallC[1];
            else if (wallStyle === 'solid') d[(y * T + v) * n + x * T + u] = wallC[0];
          }
        }
        const mouth = (f >> 1) & 1, dir = pac.dir === 1 ? [1, 0] : pac.dir === -1 ? [-1, 0] : pac.dir === M ? [0, 1] : [0, -1], c2 = (T - 1) / 2;
        for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
          const dx = u - c2, dy = v - c2;
          if (dx * dx + dy * dy > c2 * c2 + 1) continue;
          if (mouth && dx * dir[0] + dy * dir[1] > 0 && Math.abs(dx * dir[1] - dy * dir[0]) <= dx * dir[0] + dy * dir[1]) continue;
          X.put(g, pac.px + u, pac.py + v, heroC);
        }
        for (const gh of ghosts) {
          const sk = (f >> 2) & 1, col = frightened ? ((frightened < 25 && (f & 2)) ? WHITE : hex('#3b5dc9')) : gh.col;
          for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
            if (v === 0 && (u === 0 || u === T - 1)) continue;
            if (v === T - 1 && (u + sk) % 2) continue;
            X.put(g, gh.px + u, gh.py + v, col);
          }
          X.put(g, gh.px + 1, gh.py + 1, WHITE); X.put(g, gh.px + T - 2, gh.py + 1, WHITE);
        }
      };
      }

    },
  });

  // ---------- 109 Serpent ----------
  P.addPixel({
    name: 'Serpent', seed: 1, fam: 'Sprites', sizes: [25, 40], fps: 10,
    interactive: 'Point and the snake heads for the pointer; leave it and it plays itself.',
    recipe: 'A snake on a black board that plays its own game: it plans a path to the next fruit, checks it can still reach its tail afterwards, and grows a gradient body until it fills the board.',
    make(R, U, g) {
      // the original, exactly, on the opening variation and at least half the rolls; the rework otherwise
      return g.home || g.alt() < 0.5 ? og(R, U, g) : rework(R, U, g);
      function og(R, U, g) {
      const { n, d } = g, N = n * n, inks0 = X.inks(R, 5, 0.5), ramp = X.rampPk(inks0, 32, true), fruitC = WHITE, floorA = BLACK, floorB = BLACK;
      g.trait('Palette', inkName(inks0)); g.trait('Board', 'Black'); g.trait('Fruit', 'White'); g.trait('Grid', n);   // the founder asked for a black background
      let body, food, dead = 0;
      // walls on the board (second stream): none as before, pillars, two bars or a box with doors; the snake plans round them
      const walls = g.home ? 'None' : g.alt.pick(['None', 'None', 'Pillars', 'Bars', 'Box']), W = walls === 'None' ? null : new Uint8Array(n * n);
      if (W) { const q = n >> 2, mid = n >> 1, set = (x, y) => { if (x >= 0 && y >= 0 && x < n && y < n && Math.abs(y - mid) > 1) W[y * n + x] = 1; };
        if (walls === 'Pillars') for (const py of [q, n - q - 2]) for (let px = q - 1; px < n - 2; px += q) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) set(px + a, py + b);
        else if (walls === 'Bars') for (const px of [q - 1, n - q]) for (let y = Math.round(n * 0.18); y < Math.round(n * 0.82); y++) set(px, y);
        else { const a = 2, b = n - 3; for (let k = a; k <= b; k++) { if (Math.abs(k - mid) > 1) { set(k, a); set(k, b); set(a, k); set(b, k); } } } }
      g.trait('Walls', walls);
      const place = () => { const occ = new Set(body); const free = []; for (let i = 0; i < N; i++) if (!occ.has(i) && !(W && W[i])) free.push(i); food = free.length ? R.pick(free) : -1; };
      const reset = () => { const c = (n >> 1) * n + (n >> 1); body = [c, c - 1, c - 2, c - 3, c - 4]; place(); dead = 0; };
      reset();
      const nb = i => { const x = i % n, y = i / n | 0, o = []; if (x > 0) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y > 0) o.push(i - n); if (y < n - 1) o.push(i + n); return W ? o.filter(j => !W[j]) : o; };
      const path = (from, to, blocked) => {
        const prev = new Int32Array(N).fill(-1), q = [from]; prev[from] = from;
        for (let h = 0; h < q.length; h++) { const i = q[h]; if (i === to) break; for (const j of nb(i)) if (prev[j] < 0 && (!blocked.has(j) || j === to)) { prev[j] = i; q.push(j); } }
        if (prev[to] < 0) return null;
        const out = []; for (let i = to; i !== from; i = prev[i]) out.unshift(i); return out;
      };
      const inp = g.input;
      let idle = 99, warm = true;
      const frame = (t, dt, f) => {
        inp.taps();
        if (inp.inside && inp.live && !warm) idle = 0; else idle += dt || 0;
        const c = idle < 4 ? inp.cell(n) : null;
        // after a crash the snake flashes, then winds itself in from the tail before a new one starts
        for (let rep = 0; rep < (c ? 1 : 2); rep++) if (dead) { dead++; if (dead > 12) { for (let k = Math.max(1, Math.ceil(body.length / 16)); k > 0 && body.length > 1; k--) body.pop(); if (body.length <= 1) reset(); } }
        else {
          const head = body[0], blocked = new Set(body.slice(0, -1));
          let move = null;
          if (c) {   // the viewer steers: the free neighbour nearest the pointer
            let bd = Infinity;
            for (const j of nb(head)) if (!blocked.has(j)) { const dd = (j % n - c.x) ** 2 + ((j / n | 0) - c.y) ** 2; if (dd < bd) { bd = dd; move = j; } }
          } else {
          const p = food >= 0 ? path(head, food, blocked) : null;
          if (p) {
            const future = [...p.reverse(), ...body].slice(0, body.length + 1);
            p.reverse();
            const fb = new Set(future.slice(0, -1));
            if (path(future[0], future[future.length - 1], fb)) move = p[0];
          }
          if (move === null) {
            const tailPath = path(head, body[body.length - 1], blocked);
            const opts = nb(head).filter(j => !blocked.has(j));
            move = opts.length ? opts.sort((a, b) => (path(b, body[body.length - 1], new Set(body.slice(0, -1))) ? 1 : 0) - (path(a, body[body.length - 1], new Set(body.slice(0, -1))) ? 1 : 0))[0] : tailPath ? tailPath[0] : null;
          }
          }
          if (move === null || (blocked.has(move) && move !== body[body.length - 1])) dead = 1;
          else { body.unshift(move); if (move === food) place(); else body.pop(); if (food < 0) dead = 1; }
        }
        for (let i = 0; i < N; i++) d[i] = ((i % n) + (i / n | 0)) & 1 ? floorA : floorB;
        if (W) for (let i = 0; i < N; i++) if (W[i]) d[i] = (i / n | 0) > 0 && W[i - n] ? 0xff3a3644 : 0xff5a566a;
        body.forEach((i, k) => { d[i] = dead && dead <= 12 && (dead >> 1) & 1 ? WHITE : ramp[(k + f) % 32]; });
        if (body.length && !dead) d[body[0]] = X.mixPk(ramp[f % 32], WHITE, 0.45);
        if (food >= 0) d[food] = fruitC;
      };
      // open on a snake that has already eaten a few fruit, not a five-cell stub
      const PRE = n >= 40 ? 300 : 200;
      for (let i = 0; i < PRE; i++) frame(0, 0.1, i);
      warm = false;
      return (t, dt, f) => frame(t, dt, f + PRE);
      }
      function rework(R, U, g) {
      const { n, d } = g, N = n * n, sc = scheme(R), ramp = X.rampPk(R.pick([[...R.pick(sc.ramps), ...R.pick(sc.ramps)], X.inks(R, 5, 0.6)]), 32, true), fruitC = R.pick([hex('#ff004d'), hex('#ffec27'), WHITE]), inp = g.input;
      const dotsC = R.bool(0.5) ? hex('#111118') : BLACK;
      g.trait('Palette', sc.name); g.trait('Board', dotsC === BLACK ? 'Black' : 'Dotted'); g.trait('Fruit', fruitC === WHITE ? 'White' : fruitC === hex('#ff004d') ? 'Cherry' : 'Lemon'); g.trait('Grid', n);
      let body, food, dead = 0, idle = 99;
      const occ = new Uint8Array(N);
      // walls on the board (second stream): none as before, pillars, two bars or a box with doors; the snake plans round them
      const walls = g.home ? 'None' : g.alt.pick(['None', 'None', 'Pillars', 'Bars', 'Box']), W = walls === 'None' ? null : new Uint8Array(n * n);
      if (W) { const q = n >> 2, mid = n >> 1, set = (x, y) => { if (x >= 0 && y >= 0 && x < n && y < n && Math.abs(y - mid) > 1) W[y * n + x] = 1; };
        if (walls === 'Pillars') for (const py of [q, n - q - 2]) for (let px = q - 1; px < n - 2; px += q) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) set(px + a, py + b);
        else if (walls === 'Bars') for (const px of [q - 1, n - q]) for (let y = Math.round(n * 0.18); y < Math.round(n * 0.82); y++) set(px, y);
        else { const a = 2, b = n - 3; for (let k = a; k <= b; k++) { if (Math.abs(k - mid) > 1) { set(k, a); set(k, b); set(a, k); set(b, k); } } } }
      g.trait('Walls', walls);
      const place = () => { occ.fill(0); for (const i of body) occ[i] = 1; const free = []; for (let i = 0; i < N; i++) if (!occ[i] && !(W && W[i])) free.push(i); food = free.length ? R.pick(free) : -1; };
      const reset = () => { const c = (n >> 1) * n + (n >> 1); body = [c, c - 1, c - 2, c - 3, c - 4]; place(); dead = 0; };
      reset();
      const nb = i => { const x = i % n, y = i / n | 0, o = []; if (x > 0) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y > 0) o.push(i - n); if (y < n - 1) o.push(i + n); return W ? o.filter(j => !W[j]) : o; };
      const prev = new Int32Array(N), q = new Int32Array(N);
      const path = (from, to, blocked) => {
        prev.fill(-1); let h = 0, e = 0; q[e++] = from; prev[from] = from;
        while (h < e) { const i = q[h++]; if (i === to) break; for (const j of nb(i)) if (prev[j] < 0 && (!blocked.has(j) || j === to)) { prev[j] = i; q[e++] = j; } }
        if (prev[to] < 0) return null;
        const out = []; for (let i = to; i !== from; i = prev[i]) out.unshift(i); return out;
      };
      let warm = true;
      const frame = (t, dt, f) => {
        inp.taps();
        if (inp.inside && inp.live && !warm) idle = 0; else idle += dt;
        // after a crash the snake flashes, then winds itself in from the tail before a new one starts
        for (let rep = 0; rep < 2; rep++) if (dead) { dead++; if (dead > 12) { for (let k = Math.max(1, Math.ceil(body.length / 16)); k > 0 && body.length > 1; k--) body.pop(); if (body.length <= 1) reset(); } }
        else {
          const head = body[0], blocked = new Set(body.slice(0, -1));
          let move = null;
          const c = idle < 4 ? inp.cell(n) : null;
          if (c) {   // the viewer steers: the free neighbour nearest the pointer
            let best = null, bd = Infinity;
            for (const j of nb(head)) if (!blocked.has(j)) { const dd = (j % n - c.x) ** 2 + ((j / n | 0) - c.y) ** 2; if (dd < bd) { bd = dd; best = j; } }
            move = best;
          } else {
            const p = food >= 0 ? path(head, food, blocked) : null;
            if (p) {
              const future = [...p.slice().reverse(), ...body].slice(0, body.length + 1);
              const fb = new Set(future.slice(0, -1));
              if (path(future[0], future[future.length - 1], fb)) move = p[0];
            }
            if (move === null) {
              const tailPath = path(head, body[body.length - 1], blocked);
              const opts = nb(head).filter(j => !blocked.has(j));
              move = opts.length ? opts.sort((a, b) => (path(b, body[body.length - 1], new Set(body.slice(0, -1))) ? 1 : 0) - (path(a, body[body.length - 1], new Set(body.slice(0, -1))) ? 1 : 0))[0] : tailPath ? tailPath[0] : null;
            }
          }
          if (move === null || (blocked.has(move) && move !== body[body.length - 1])) dead = 1;
          else { body.unshift(move); if (move === food) place(); else body.pop(); if (food < 0) dead = 1; }
          if (c) break;   // one step a frame when the viewer steers
        }
        d.fill(BLACK);
        if (dotsC !== BLACK) for (let i = 0; i < N; i++) if ((i % n) % 2 === 0 && ((i / n | 0) % 2 === 0)) d[i] = dotsC;
        if (W) for (let i = 0; i < N; i++) if (W[i]) d[i] = (i / n | 0) > 0 && W[i - n] ? sc.ground[1] : X.mixPk(sc.ground[2], WHITE, 0.2);
        body.forEach((i, k) => { d[i] = dead && dead <= 12 && (dead >> 1) & 1 ? WHITE : ramp[(k + f) % 32]; });
        if (body.length && !dead) d[body[0]] = WHITE;
        if (food >= 0) d[food] = (f >> 2) & 1 ? fruitC : X.mixPk(fruitC, WHITE, 0.4);
      };
      // open on a snake that has already eaten a few fruit, not a five-cell stub
      const PRE = n >= 40 ? 300 : 200;
      for (let i = 0; i < PRE; i++) frame(0, 0.1, i);
      warm = false;
      return (t, dt, f) => frame(t, dt, f + PRE);
      }

    },
  });

  // ---------- 110 Stack ----------
  P.addPixel({
    name: 'Stack', seed: 2, fam: 'Sprites', sizes: [100], fps: 12,
    interactive: 'Move the pointer to steer the falling piece, click to turn it; leave it and the machine plays.',
    recipe: 'Falling blocks played by a patient machine: it tries every turn and column for each piece, weighs height, holes and roughness, and drops it where the stack stays tidiest. Classic bevelled blocks, neon outlines or a four-green handheld.',
    make(R, U, g) {
      // the original, exactly, on the opening variation and at least half the rolls; the rework otherwise
      return g.home || g.alt() < 0.5 ? og(R, U, g) : rework(R, U, g);
      function og(R, U, g) {
      const { n, d } = g, BW = 10, BH = 22, C = 4, ox = 8, oy = n - BH * C - 6;
      const SH = [[[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
      const inks = X.inks(R, 7, 0.5), cols = SH.map((_, k) => inks[k % inks.length]);
      g.trait('Style', 'Bevel'); g.trait('Palette', inkName(inks)); g.trait('Well', 'Left'); g.trait('Ghost', 'None');
      const rot = (s, r) => { let p = s; for (let k = 0; k < r; k++) p = p.map(([x, y]) => [-y, x]); const mx = Math.min(...p.map(q => q[0])), my = Math.min(...p.map(q => q[1])); return p.map(([x, y]) => [x - mx, y - my]); };
      let board, cur, next, lines, flash, clearing;
      const fits = (b, s, x, y) => s.every(([u, v]) => x + u >= 0 && x + u < BW && y + v < BH && (y + v < 0 || !b[(y + v) * BW + x + u]));
      const score = b => {
        const hs = []; let holes = 0, full = 0;
        for (let x = 0; x < BW; x++) { let h = 0; for (let y = 0; y < BH; y++) if (b[y * BW + x]) { h = BH - y; break; } hs.push(h); for (let y = BH - h; y < BH; y++) if (!b[y * BW + x]) holes++; }
        for (let y = 0; y < BH; y++) { let k = 0; for (let x = 0; x < BW; x++) if (b[y * BW + x]) k++; if (k === BW) full++; }
        let bump = 0; for (let x = 1; x < BW; x++) bump += Math.abs(hs[x] - hs[x - 1]);
        return -0.51 * hs.reduce((a, c) => a + c, 0) + 0.76 * full - 0.36 * holes - 0.18 * bump - 0.6 * Math.max(...hs) - 0.05 * Math.max(...hs) ** 2;
      };
      const plan = type => {
        let best = null;
        for (let r = 0; r < 4; r++) {
          const s = rot(SH[type], r), w = Math.max(...s.map(q => q[0])) + 1;
          for (let x = 0; x + w <= BW; x++) {
            let y = -2; if (!fits(board, s, x, y)) continue;
            while (fits(board, s, x, y + 1)) y++;
            const b = board.slice(); s.forEach(([u, v]) => { if (y + v >= 0) b[(y + v) * BW + x + u] = type + 1; });
            const sc = score(b);
            if (!best || sc > best.sc) best = { sc, r, x };
          }
        }
        return best;
      };
      const spawn = () => {
        const type = next; next = R.int(0, 6);
        const p = plan(type);
        if (!p) { reset(); return; }
        cur = { type, s: rot(SH[type], p.r), x: 3, y: -2, tx: p.x };
      };
      const reset = () => { board = new Uint8Array(BW * BH); lines = 0; flash = 0; next = R.int(0, 6); spawn(); };
      reset();
      const cell = (x, y, c) => { X.rect(g, ox + x * C, oy + y * C, C, C, c); X.rect(g, ox + x * C, oy + y * C, C, 1, X.mixPk(c, WHITE, 0.4)); X.rect(g, ox + x * C + C - 1, oy + y * C + 1, 1, C - 1, X.shade(c, 0.55)); X.rect(g, ox + x * C, oy + y * C + C - 1, C, 1, X.shade(c, 0.55)); };
      const inp = g.input;
      let idle = 99, warm = true;
      const frame = (t, dt, f) => {
        const taps = warm ? [] : inp.taps();
        if (((inp.inside && inp.live) || taps.length) && !warm) idle = 0; else idle += dt || 0;
        if (!clearing && idle < 5) {   // the viewer steers: column under the pointer, a click turns the piece
          if (taps.length) { const s2 = rot(cur.s, 1); if (fits(board, s2, cur.x, cur.y)) cur.s = s2; }
          const w = Math.max(...cur.s.map(q => q[0])) + 1;
          cur.tx = Math.max(0, Math.min(BW - w, Math.floor((inp.x * n - ox) / C - w / 2 + 0.5)));
        }
        if (clearing) {
          if (++flash > 4) { for (const y of clearing) { board.copyWithin(BW, 0, y * BW); board.fill(0, 0, BW); } lines += clearing.length; clearing = null; flash = 0; spawn(); }
        } else {
          if (cur.x !== cur.tx) { const nx = cur.x + Math.sign(cur.tx - cur.x); if (fits(board, cur.s, nx, cur.y)) cur.x = nx; }
          if (fits(board, cur.s, cur.x, cur.y + 1)) cur.y++;
          else {
            if (cur.y < 0) { reset(); }
            else {
              cur.s.forEach(([u, v]) => { board[(cur.y + v) * BW + cur.x + u] = cur.type + 1; });
              const full = []; for (let y = 0; y < BH; y++) { let k = 0; for (let x = 0; x < BW; x++) if (board[y * BW + x]) k++; if (k === BW) full.push(y); }
              if (full.length) clearing = full; else spawn();
            }
          }
        }
        d.fill(0xff101010);
        X.rect(g, ox - 2, oy - 2, BW * C + 4, BH * C + 4, 0xff3a3a3a); X.rect(g, ox, oy, BW * C, BH * C, BLACK);
        for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
          const v = board[y * BW + x];
          if (v) cell(x, y, clearing && clearing.includes(y) && (flash & 1) ? WHITE : cols[v - 1]);
        }
        if (!clearing) cur.s.forEach(([u, v]) => { if (cur.y + v >= 0) cell(cur.x + u, cur.y + v, cols[cur.type]); });
        const px = ox + BW * C + 10;
        X.text(g, 'NEXT', px, oy, 0xff909090);
        rot(SH[next], 0).forEach(([u, v]) => { X.rect(g, px + u * C, oy + 12 + v * C, C, C, cols[next]); });
        X.text(g, 'LINES', px, oy + 30, 0xff909090);
        X.text(g, String(lines), px, oy + 40, WHITE);
      };
      // open on a game already under way, with a stack to look at
      for (let i = 0; i < 300; i++) frame(i / 12, 1 / 12, i);
      warm = false;
      return (t, dt, f) => frame(t, dt, f + 300);
      }
      function rework(R, U, g) {
      const { n, d } = g, BW = 10, BH = 22, C = 4, ox = R.pick([8, 30]), oy = n - BH * C - 6, inp = g.input;
      const SH = [[[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
      const style = R.pick(['bevel', 'bevel', 'neon', 'handheld']), sc = style === 'handheld' ? PACKED.find(s => s.name === 'Game Boy') : scheme(R, ['Pico', 'Sweetie', 'Neon', 'Candy', 'Ember']);
      const rampsFor = SH.map((_, k) => sc.ramps[k % sc.ramps.length]);
      g.trait('Style', cap(style)); g.trait('Palette', sc.name); g.trait('Well', ox > 8 ? 'Centre' : 'Left'); g.trait('Ghost', 'Shown');
      const bg = style === 'handheld' ? sc.ground[0] : hex('#0c0c12'), well = style === 'handheld' ? sc.ramps[0][1] : BLACK, frame = style === 'handheld' ? sc.ramps[1][2] : sc.ground[2];
      const rot = (s, r) => { let p = s; for (let k = 0; k < r; k++) p = p.map(([x, y]) => [-y, x]); const mx = Math.min(...p.map(q => q[0])), my = Math.min(...p.map(q => q[1])); return p.map(([x, y]) => [x - mx, y - my]); };
      let board, cur, next, lines, flash, clearing, idle = 99;
      const fits = (b, s, x, y) => s.every(([u, v]) => x + u >= 0 && x + u < BW && y + v < BH && (y + v < 0 || !b[(y + v) * BW + x + u]));
      const score = b => {
        const hs = []; let holes = 0, full = 0;
        for (let x = 0; x < BW; x++) { let h = 0; for (let y = 0; y < BH; y++) if (b[y * BW + x]) { h = BH - y; break; } hs.push(h); for (let y = BH - h; y < BH; y++) if (!b[y * BW + x]) holes++; }
        for (let y = 0; y < BH; y++) { let k = 0; for (let x = 0; x < BW; x++) if (b[y * BW + x]) k++; if (k === BW) full++; }
        let bump = 0; for (let x = 1; x < BW; x++) bump += Math.abs(hs[x] - hs[x - 1]);
        return -0.51 * hs.reduce((a, c) => a + c, 0) + 0.76 * full - 0.36 * holes - 0.18 * bump - 0.6 * Math.max(...hs) - 0.05 * Math.max(...hs) ** 2;
      };
      const plan = type => {
        let best = null;
        for (let r = 0; r < 4; r++) {
          const s = rot(SH[type], r), w = Math.max(...s.map(q => q[0])) + 1;
          for (let x = 0; x + w <= BW; x++) {
            let y = -2; if (!fits(board, s, x, y)) continue;
            while (fits(board, s, x, y + 1)) y++;
            const b = board.slice(); s.forEach(([u, v]) => { if (y + v >= 0) b[(y + v) * BW + x + u] = type + 1; });
            const sc2 = score(b);
            if (!best || sc2 > best.sc) best = { sc: sc2, r, x };
          }
        }
        return best;
      };
      const spawn = () => {
        const type = next; next = R.int(0, 6);
        const p = plan(type);
        if (!p) { reset(); return; }
        cur = { type, r: 0, s: rot(SH[type], p.r), x: 3, y: -2, tx: p.x, pr: p.r };
      };
      const reset = () => { board = new Uint8Array(BW * BH); lines = 0; flash = 0; next = R.int(0, 6); spawn(); };
      reset();
      const cell = (x, y, r) => {
        const px = ox + x * C, py = oy + y * C;
        if (style === 'neon') { X.rect(g, px, py, C, C, BLACK); X.rect(g, px, py, C, 1, r[2]); X.rect(g, px, py, 1, C, r[2]); X.rect(g, px + C - 1, py, 1, C, r[1]); X.rect(g, px, py + C - 1, C, 1, r[1]); return; }
        X.rect(g, px, py, C, C, r[1]); X.rect(g, px, py, C, 1, r[2]); X.rect(g, px, py, 1, C - 1, r[2]); X.rect(g, px + C - 1, py + 1, 1, C - 1, r[0]); X.rect(g, px, py + C - 1, C, 1, r[0]);
      };
      let warm = true;
      const tick = (t, dt, f) => {
        const taps = warm ? [] : inp.taps();
        if (((inp.inside && inp.live) || taps.length) && !warm) idle = 0; else idle += dt;
        if (clearing) {
          if (++flash > 4) { for (const y of clearing) { board.copyWithin(BW, 0, y * BW); board.fill(0, 0, BW); } lines += clearing.length; clearing = null; flash = 0; spawn(); }
        } else {
          if (idle < 5) {   // the viewer steers: column under the pointer, a click turns the piece
            if (taps.length) { const s2 = rot(cur.s, 1); if (fits(board, s2, cur.x, cur.y)) cur.s = s2; }
            const w = Math.max(...cur.s.map(q => q[0])) + 1;
            cur.tx = Math.max(0, Math.min(BW - w, Math.floor((inp.x * n - ox) / C - w / 2 + 0.5)));
          }
          if (cur.x !== cur.tx) { const nx = cur.x + Math.sign(cur.tx - cur.x); if (fits(board, cur.s, nx, cur.y)) cur.x = nx; }
          if ((idle >= 5 || (f & 1)) && fits(board, cur.s, cur.x, cur.y + 1)) cur.y++;
          else if (!fits(board, cur.s, cur.x, cur.y + 1)) {
            if (cur.y < 0) { reset(); }
            else {
              cur.s.forEach(([u, v]) => { board[(cur.y + v) * BW + cur.x + u] = cur.type + 1; });
              const full = []; for (let y = 0; y < BH; y++) { let k = 0; for (let x = 0; x < BW; x++) if (board[y * BW + x]) k++; if (k === BW) full.push(y); }
              if (full.length) clearing = full; else spawn();
            }
          }
        }
        d.fill(bg);
        if (style !== 'handheld') for (let y = 0; y < n; y += 6) for (let x = (y / 6) & 1 ? 3 : 0; x < n; x += 6) d[y * n + x] = sc.ground[1];
        X.rect(g, ox - 2, oy - 2, BW * C + 4, BH * C + 4, frame); X.rect(g, ox, oy, BW * C, BH * C, well);
        for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
          const v = board[y * BW + x];
          if (v) cell(x, y, clearing && clearing.includes(y) && (flash & 1) ? [WHITE, WHITE, WHITE] : rampsFor[v - 1]);
        }
        if (!clearing) {
          // ghost of where it will land
          let gy = cur.y; while (fits(board, cur.s, cur.x, gy + 1)) gy++;
          if (gy > cur.y + 1) cur.s.forEach(([u, v]) => { if (gy + v >= 0) X.rect(g, ox + (cur.x + u) * C + 1, oy + (gy + v) * C + 1, C - 2, C - 2, rampsFor[cur.type][0]); });
          cur.s.forEach(([u, v]) => { if (cur.y + v >= 0) cell(cur.x + u, cur.y + v, rampsFor[cur.type]); });
        }
        const px = ox + BW * C + 8, tc = style === 'handheld' ? sc.ramps[1][2] : hex('#9a9ab8');
        if (px + 24 < n) {
          X.text(g, 'NEXT', px, oy, tc);
          rot(SH[next], 0).forEach(([u, v]) => cell((px - ox) / C + u, (oy + 12 - oy) / C + v, rampsFor[next]));
          X.text(g, 'LINES', px, oy + 30, tc);
          X.text(g, String(lines), px, oy + 40, style === 'handheld' ? sc.ramps[1][2] : WHITE);
        } else {
          X.text(g, String(lines), 2, 2, tc);
        }
      };
      // open on a game already under way, with a stack to look at
      for (let i = 0; i < 300; i++) tick(i / 12, 1 / 12, i);
      warm = false;
      return (t, dt, f) => tick(t, dt, f + 300);
      }

    },
  });
})();

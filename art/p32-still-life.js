// Set 4 · Still Life: chunky pixel still lifes with a little life in them.
// Every object is drawn in flat cel-shaded tones (hard steps, no gradients) on
// a coarse grid, outlined in one dark ink, and the room around it is chosen
// from a set of designed colour schemes. Several respond to the pointer.
(function () {
  'use strict';
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Still Life' }, def));
  const { rgb, mixPk: mix, shade, put, line, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, T5 = c => K.tones(hx(c));

  // Rooms: wall, wall pattern, table top, table front, ink (outlines) and light
  const ROOMS = [
    { wall: '#2b2840', pat: '#35314f', top: '#9a6440', front: '#5e3a26', ink: '#120e18', light: '#ffe2a8' },
    { wall: '#1d3b3c', pat: '#244a4b', top: '#d6c4a0', front: '#8f7a5f', ink: '#0b1514', light: '#fff1c9' },
    { wall: '#5c2630', pat: '#6c2e39', top: '#2e2a38', front: '#1a1822', ink: '#12080b', light: '#ffd28c' },
    { wall: '#e8d9b8', pat: '#dbc89f', top: '#3f6a92', front: '#294a68', ink: '#1a1724', light: '#ffffff' },
    { wall: '#0f1a26', pat: '#152434', top: '#b8473b', front: '#7c2b24', ink: '#04070b', light: '#bfe0ff' },
    { wall: '#3a4c2c', pat: '#455a34', top: '#e3c063', front: '#a5852b', ink: '#13180d', light: '#fff4d0' },
    { wall: '#2a1f3d', pat: '#ff6f91', top: '#1b9aaa', front: '#106d78', ink: '#0d0918', light: '#fff0f5' },
  ].map((r, i) => Object.assign(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, hx(v)])), { nm: ['Plum', 'Teal', 'Wine', 'Cream', 'Midnight', 'Olive', 'Candy'][i] }));
  // Traits: T names what a variation rolled; alt() rolls a new trait from g.alt (the opening variation keeps `home`)
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const alt = (g, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = g.alt() * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const CAP = w => w.charAt(0).toUpperCase() + w.slice(1);
  // wall (with one of several patterns) above `edge`, table below, a lit lip along the table edge
  function room(n, R, edge, rm) {
    const bg = new Uint32Array(n * n), kind = R.pick(['plain', 'stripes', 'dots', 'diamonds', 'panel', 'check']), step = R.pick([3, 4, 5]), cloth = R.bool(0.35), clothC = R.pick(ROOMS).top;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let c;
      if (y < edge) {
        c = rm.wall;
        if (kind === 'stripes' && x % (step * 2) < step) c = rm.pat;
        else if (kind === 'dots' && x % step === 1 && y % step === 1 + ((x / step | 0) & 1)) c = rm.pat;
        else if (kind === 'diamonds' && (Math.abs(x % (step * 2) - step) + Math.abs(y % (step * 2) - step)) === step) c = rm.pat;
        else if (kind === 'panel' && y > edge * 0.62) c = y === Math.round(edge * 0.62) + 1 || x % (step * 3) === 0 ? rm.ink : rm.pat;
        else if (kind === 'check' && ((x / step | 0) + (y / step | 0)) & 1) c = rm.pat;
      } else if (y === edge) c = mix(rm.top, WHITE, 0.25);
      else if (edge >= 0 && y > n - Math.max(2, n / 14)) c = rm.front;
      else c = cloth && (((x >> 2) + ((y - edge) >> 1)) & 1) ? mix(rm.top, clothC, 0.5) : rm.top;
      bg[y * n + x] = c;
    }
    bg.wall = kind; bg.cloth = cloth;
    return bg;
  }
  // a flat cast shadow on the table, only over background cells
  function shadow(g, bg, cx, cy, rx, ry, k = 0.65) {
    K.ell(g, cx, cy, rx, ry, (x, y) => g.d[y * g.n + x] === bg[y * g.n + x] ? shade(bg[y * g.n + x], k) : 0);
  }
  const lightDir = (t, sp = 0.12, side = 0) => { const a = Math.sin(t * sp) * 0.9 + side; return [Math.sin(a) * 0.75, -0.55, 0.6]; };

  add({
    name: 'Fruit Bowl', seed: 4, sizes: [40, 50], fps: 12,
    interactive: 'Click a fruit to take it; click above the bowl to drop a new one in.',
    recipe: 'A heap of fruit in a bowl or basket, every piece cel-shaded in hard tones with one dark outline. The light swings slowly round it and a fly does its rounds. Click a fruit to take it, or above the bowl to drop another in.',
    make(R, U, g) {
      const { n, d } = g, rm = R.pick(ROOMS), edge = Math.round(n * R.range(0.42, 0.52)), bg = room(n, R, edge, rm), Lr = K.layer(n), s = n / 40;
      const basket = R.bool(0.3), bowlC = T5(R.pick(['#e9e4d8', '#3b78c2', '#d0703c', '#3f9a7a', '#c9a227', '#7b4fb0'])), band = R.bool(0.6) ? T5(R.pick(['#c23b3b', '#1b2a4a', '#f2d36b', '#ffffff'])) : null;
      const KINDS = {
        apple: () => ({ T: T5(R.pick(['#d4322c', '#83c240', '#e8862a'])), r: R.range(4.2, 5.2), sx: 1, sy: 0.92, stem: true, leaf: R.bool(0.6) }),
        orange: () => ({ T: T5('#f28a1e'), r: R.range(4.6, 5.4), sx: 1, sy: 1, dots: true }),
        lemon: () => ({ T: T5('#f4d23a'), r: R.range(3.6, 4.2), sx: 1.35, sy: 0.85, tips: true }),
        plum: () => ({ T: T5('#6b2f8a'), r: R.range(3.4, 4), sx: 1, sy: 1, stem: true }),
        pear: () => ({ T: T5(R.pick(['#b9c43c', '#d9a43a'])), r: R.range(4, 4.6), sx: 1, sy: 1, pear: true, stem: true }),
        grapes: () => ({ T: T5(R.pick(['#5a2d78', '#9ac54a'])), r: 4.5, grapes: Array.from({ length: 9 }, (_, k) => [((k % 3) - 1) * 0.55 + (k / 3 | 0) * 0.1, (k / 3 | 0) * 0.5 - 0.4]) }),
        banana: () => ({ T: T5('#f5d547'), r: 6, banana: R.sign() }),
        cherry: () => ({ T: T5('#c8102e'), r: 2, cherry: true }),
      };
      const mixKinds = R.shuffle(Object.keys(KINDS)).slice(0, R.int(3, 6));
      const cx = n / 2 + R.range(-2, 2) * s, rim = edge + (n - edge) * 0.42, bw = n * R.range(0.34, 0.42), depth = (n - edge) * R.range(0.35, 0.5);
      const fruit = [];
      const newFruit = (x, y, fall) => { const f = Object.assign(KINDS[R.pick(mixKinds)](), { x, y, vy: 0, fall }); f.r *= s; return f; };
      for (let k = 0, m = R.int(6, 10); k < m; k++) fruit.push(newFruit(cx + R.range(-0.75, 0.75) * bw, rim - R.range(0.5, 2.6) * 4 * s, false));
      fruit.sort((a, b) => a.y - b.y);
      T(g, 'Room', rm.nm); T(g, 'Wallpaper', CAP(bg.wall)); T(g, 'Vessel', basket ? 'Basket' : 'Bowl'); T(g, 'Fruit Kinds', mixKinds.length); T(g, 'Pieces', fruit.length);
      let fly = { x: n * 0.3, y: n * 0.3, a: 0 };
      function drawFruit(f, L) {
        const { x, y, r, T } = f;
        if (f.grapes) { for (const [a, b] of f.grapes) K.ell(Lr, x + a * r, y + b * r, 1.6 * s, 1.6 * s, (px, py, nx, ny) => K.cel(nx, ny, L, [T[0], T[1], T[2], T[3]])); return; }
        if (f.cherry) { for (const o of [-1.4, 1.4]) { K.ell(Lr, x + o * s, y, r, r, (px, py, nx, ny) => K.cel(nx, ny, L, [T[0], T[1], T[2], T[4]])); line(Lr, x + o * s, y - r, x, y - r - 3 * s, hx('#4a7a2a')); } return; }
        if (f.banana) { for (let k = 0; k < 9; k++) { const u = k / 8, bx = x + (u - 0.5) * r * 2 * f.banana, by = y - Math.sin(u * Math.PI) * r * 0.5; K.ell(Lr, bx, by, 1.4 * s, 1.4 * s, (px, py, nx, ny) => ny < -0.3 ? T[3] : ny > 0.4 ? T[1] : T[2]); } put(Lr, x - r * f.banana, y, hx('#3a2a14')); return; }
        if (f.pear) { K.ell(Lr, x, y - r * 0.9, r * 0.6, r * 0.7, (px, py, nx, ny) => K.cel(nx, ny, L, [T[0], T[1], T[2], T[3]])); }
        K.ell(Lr, x, y, r * f.sx, r * f.sy, (px, py, nx, ny) => K.cel(nx, ny, L, [T[0], T[1], T[2], T[3]]));
        if (f.dots) for (let k = 0; k < 4; k++) put(Lr, x + Math.cos(k * 2.1) * r * 0.45, y + Math.sin(k * 2.7) * r * 0.45, T[1]);
        if (f.tips) { put(Lr, x - r * 1.35, y, T[1]); put(Lr, x + r * 1.35 - 1, y, T[1]); }
        if (f.stem) { const top = y - r * (f.pear ? 1.6 : 0.95); line(Lr, x, top, x + 1, top - 2 * s, hx('#4a3016')); if (f.leaf) K.ell(Lr, x + 2.2 * s, top - 1.2 * s, 1.6 * s, 0.9 * s, hx('#4e9a2c')); }
      }
      const frame = (t) => {
        const L = lightDir(t, 0.1);
        // taps: take a fruit, or drop one in from above
        for (const tp of g.input.taps()) {
          const px = tp.x * n, py = tp.y * n;
          let hit = -1;
          fruit.forEach((f, k) => { if (Math.hypot(px - f.x, py - f.y) < f.r * 1.3 && !f.fall) hit = k; });
          if (hit >= 0) fruit.splice(hit, 1);
          else if (fruit.length < 18) fruit.push(newFruit(Math.max(cx - bw * 0.8, Math.min(cx + bw * 0.8, px)), Math.min(py, rim - 6 * s), true));
        }
        for (const f of fruit) if (f.fall) {
          const floor = rim - 2 * s - fruit.filter(o => o !== f && !o.fall && Math.abs(o.x - f.x) < (o.r + f.r) * 0.8).length * 2.5 * s;
          f.vy += 0.5 * s; f.y += f.vy; if (f.y >= floor) { f.y = floor; f.fall = false; fruit.sort((a, b) => (a.fall - b.fall) || a.y - b.y); }
        }
        d.set(bg);
        shadow(g, bg, cx - L[0] * 4 * s, rim + depth * 0.95, bw * 1.05, 3 * s);
        // back of the bowl, fruit, then the front of the bowl over them
        if (!basket) { K.ell(Lr, cx, rim, bw, 2.2 * s, bowlC[0]); K.commit(g, Lr, rm.ink); }
        for (const f of fruit) { drawFruit(f, L); K.commit(g, Lr, rm.ink); }
        if (basket) {
          for (let y = Math.round(rim - 1); y < rim + depth; y++) {
            const v = (y - rim) / depth, w = bw * (1 - 0.25 * v * v);
            for (let x = Math.round(cx - w); x < cx + w; x++) Lr.d[y * n + x] = ((x + (y >> 1)) & 3) === 0 ? hx('#5a3a1a') : ((y & 1) ? hx('#b07a3a') : hx('#c89048'));
          }
        } else K.ell(Lr, cx, rim, bw, depth, (x, y, nx, ny) => ny < 0 ? 0 : band && ny > 0.25 && ny < 0.45 ? band[2] : K.cel(nx, ny * 0.6, L, [bowlC[0], bowlC[1], bowlC[2], bowlC[3]]));
        rect(Lr, cx - bw * 0.3, rim + depth - 1, bw * 0.6, 1.5 * s, bowlC[1]);
        K.commit(g, Lr, rm.ink);
        // the fly
        fly.a += R.range(-0.8, 0.8); fly.x += Math.cos(fly.a) * 0.7 * s; fly.y += Math.sin(fly.a) * 0.5 * s;
        if (fly.x < 2 || fly.x > n - 3 || fly.y < 2 || fly.y > rim) fly.a += Math.PI;
        fly.x = Math.max(1, Math.min(n - 2, fly.x)); fly.y = Math.max(1, Math.min(n - 2, fly.y));
        put(g, fly.x, fly.y, rm.ink); if ((t * 20 | 0) & 1) put(g, fly.x + 1, fly.y - 1, mix(rm.ink, WHITE, 0.6));
      };
      return frame;
    },
  });

  // the lab's helpers for Morning Coffee (import-daily-issue.mjs)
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
  // wall (with one of several patterns) above `edge`, table below, a lit lip along the table edge
  const MC_COS = new Float32Array(256), MC_SIN = new Float32Array(256);
  function mcCommitBox(g, L, ink, bx0, by0, bx1, by1) {
    const { n, d } = g, s = L.d;
    const x0 = Math.max(0, bx0 | 0), y0 = Math.max(0, by0 | 0);
    const x1 = Math.min(n - 1, bx1 | 0), y1 = Math.min(n - 1, by1 | 0);
    if (ink) for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (s[i]) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (s[i]) { d[i] = s[i]; s[i] = 0; }
      }
    }
  }
  const mcRamp = arr => arr.map(hx);

  // the lab's helpers for Morning Coffee (import-daily-issue.mjs)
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
    name: 'Morning Coffee', countTraits: ["Drink","Side","Rare Find"], seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Tap to clink the spoon, ripple the crema and puff steam; drag across the cup to stir swirls and bend the steam.',
    recipe: 'A steaming morning coffee framed by a sunlit window or overhead on a café table, with glazed cups, swirling latte art, flaky pastries and a clinking spoon. Tap to clink and ripple, or drag to stir and waft the steam.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n);
      const leg = legOf(g, 'Morning Coffee', ['Crucible Roast', 'Astral Brew', 'Zero-G Espresso']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Shared fast particle pool for interactive taps & drags (strictly deterministic via K.hash)
      const sparks = [];
      let tapSeq = 0;
      const addSpark = (x, y, vx, vy, c, life, kind = 0) => {
        if (sparks.length >= 24) sparks.shift();
        sparks.push({ x, y, vx, vy, c, life, max: life, kind });
      };
      const stepSparks = (gOut, t, windX) => {
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.x += p.vx + windX * 0.12;
          p.y += p.vy;
          if (p.kind === 1) p.vy += 0.06 * s; // crumb/drop gravity
          else p.vy -= 0.015 * s;             // rising sparkle/mote
          p.life--;
          if (p.life <= 0) { sparks.splice(i, 1); continue; }
          const px = p.x | 0, py = p.y | 0;
          if (px >= 0 && px < n && py >= 0 && py < n) {
            const idx = py * n + px;
            gOut.d[idx] = p.life < p.max * 0.35 ? mix(gOut.d[idx], p.c, 0.55) : p.c;
          }
        }
      };

      // =========================================================================
      // LEGENDARY 0: CRUCIBLE ROAST (Molten Foundry Metal — gunmetal armor & magma seams)
      // =========================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const alloyNm = T(g, 'Alloy', wpick(LR, [['Gunmetal Steel', 38], ['Dark Titanium', 32], ['Forged Bronze', 30]]));
        const magmaNm = T(g, 'Magma', wpick(LR, [['Solar Slag', 40], ['Blue Smelt', 30], ['Crimson Core', 30]]));
        const vesNm   = T(g, 'Vessel', wpick(LR, [['Crucible Mug', 38], ['Foundry Goblet', 32], ['Reactor Tankard', 30]]));
        const fndNm   = T(g, 'Foundry', wpick(LR, [['Furnace Glow', 36], ['Chain Hoist', 34], ['Ingot Vault', 30]]));

        const ink = hx('#0a0c14');
        const ALLOY = {
          'Gunmetal Steel': mcRamp(['#181e2c', '#2b354a', '#485770', '#8295b3', '#dce8f8']),
          'Dark Titanium':  mcRamp(['#171526', '#2a2645', '#49426e', '#7e79ab', '#d8d8ff']),
          'Forged Bronze':  mcRamp(['#1c1614', '#382a20', '#634934', '#9e7c56', '#f0d8a8']),
        }[alloyNm];
        const MAGMA = {
          'Solar Slag':   mcRamp(['#3d0c0e', '#8c1c14', '#e05012', '#ffaa22', '#fff4b8']),
          'Blue Smelt':   mcRamp(['#0a1a3d', '#14448a', '#1e88db', '#5ad8ff', '#e4ffff']),
          'Crimson Core': mcRamp(['#330818', '#7d122d', '#d9264a', '#ff7068', '#ffe4d6']),
        }[magmaNm];

        const edge = Math.round(n * 0.65);
        const staticBg = new Uint32Array(n * n);
        const bgG = { n, d: staticBg };
        const cx = n * (LR() < 0.5 ? 0.48 : 0.52);
        const base = edge + (n - edge) * 0.58;

        // Deep dark foundry chamber backdrop (tinted indigo-charcoal, open dark space around focal vessel)
        for (let y = 0; y < edge; y++) {
          const v = y / edge;
          const baseWall = v < 0.3 ? hx('#0b0e18') : v < 0.72 ? hx('#111624') : hx('#181f30');
          for (let x = 0; x < n; x++) {
            let c = baseWall;
            if (fndNm === 'Furnace Glow') {
              // Massive rear blast-furnace arch hearth casting hot magma glow upward
              const fx = (x - n * 0.5) / (n * 0.34);
              const archY = edge * 0.16 + fx * fx * edge * 0.52;
              if (Math.abs(fx) < 1 && y > archY) {
                const hv = (y - archY) / Math.max(1, edge - archY);
                c = hv > 0.78 ? MAGMA[3] : hv > 0.56 ? MAGMA[2] : hv > 0.3 ? MAGMA[1] : MAGMA[0];
                // Vertical cast-iron blast-furnace grate bars
                if (x % Math.max(4, Math.round(4.5 * s)) === 0) c = ALLOY[0];
              } else if (Math.abs(fx) < 1.12 && y > archY - 1.5 * s) {
                c = y < archY + 1.5 * s ? ALLOY[2] : ALLOY[1];
              }
            } else if (fndNm === 'Chain Hoist') {
              // Heavy riveted steel overhead gantry I-beam
              if (y < Math.round(4 * s)) {
                c = y === Math.round(4 * s) - 1 ? ALLOY[3] : y === 0 ? ALLOY[2] : ALLOY[1];
                if (y === Math.round(2 * s) && (x % Math.max(4, Math.round(4 * s)) === 2)) c = ALLOY[4];
              } else if (y === Math.round(4 * s)) {
                c = ink;
              }
              // Vertical forged iron crane chains on flanks
              for (const chX of [Math.round(n * 0.16), Math.round(n * 0.84)]) {
                if (Math.abs(x - chX) <= 1 && y >= Math.round(4 * s) && y < edge - 2 * s) {
                  const link = (y >> 1) & 1;
                  if (x === chX) c = link ? ALLOY[3] : ALLOY[0];
                  else if (!link) c = x < chX ? ALLOY[2] : ALLOY[1];
                }
              }
            } else {
              // Ingot Vault: stepped bolted steel bulkhead plates + recessed glowing thermal vents
              const px = x % Math.max(8, Math.round(10 * s));
              const py = y % Math.max(6, Math.round(8 * s));
              if (px === 0 || py === 0) c = ink;
              else if (px === 1 || py === 1) c = ALLOY[1];
              // Recessed glowing thermal slit vents on left & right wings
              if (y > edge * 0.25 && y < edge * 0.72 && (y % 3 === 0)) {
                if ((x > n * 0.08 && x < n * 0.24) || (x > n * 0.76 && x < n * 0.92)) {
                  c = (y > edge * 0.52) ? MAGMA[2] : MAGMA[1];
                }
              }
              // Hazard chevron trim just above steel counter
              if (y >= edge - Math.max(2, Math.round(2.4 * s))) {
                c = (((x + y) >> 1) & 1) ? MAGMA[2] : ALLOY[0];
              }
            }
            staticBg[y * n + x] = c;
          }
        }
        // Subtle ambient magma bounce in chamber air behind vessel
        K.glow(bgG, cx, edge - 4 * s, n * 0.34, MAGMA[1], 3, 0.28);

        // Tilted overhead smelter ladle suspended from right/left gantry chain in Chain Hoist variant
        let dripX = -1, dripY0 = 0;
        if (fndNm === 'Chain Hoist') {
          const lx = cx > n * 0.5 ? Math.round(n * 0.16) : Math.round(n * 0.84);
          const dirL = lx < cx ? 1 : -1;
          const ly = Math.round(edge * 0.36);
          K.ell(Lr, lx, ly, 4.0 * s, 3.0 * s, (x, y, nx, ny) => ny < -0.45 ? MAGMA[3] : nx * dirL < -0.2 ? ALLOY[3] : ALLOY[1]);
          K.thick(Lr, lx + dirL * 2.5 * s, ly - 1.2 * s, lx + dirL * 4.8 * s, ly - 0.3 * s, 1, ALLOY[2]);
          put(Lr, lx + dirL * 4.8 * s, ly - 0.3 * s, MAGMA[4]);
          K.commit(bgG, Lr, ink);
          dripX = lx + dirL * 5.0 * s;
          dripY0 = ly + 0.5 * s;
        }

        // Heavy brushed steel anvil counter with bolted plate seams & magma reflection pool
        for (let y = edge; y < n; y++) {
          const v = (y - edge) / (n - edge);
          for (let x = 0; x < n; x++) {
            const dx = Math.abs(x - cx);
            let c;
            if (y === edge) c = dx < n * 0.30 ? MAGMA[3] : ALLOY[3];
            else if (y === edge + 1) c = dx < n * 0.24 ? MAGMA[1] : ALLOY[2];
            else if (v > 0.86) c = ALLOY[0];
            else {
              const seam = (x === Math.round(n * 0.20) || x === Math.round(n * 0.80));
              c = seam ? ink : (K.hash(x >> 2, y, 17) < 0.12 ? ALLOY[1] : ALLOY[0]);
              // Warm incandescent magma spill under the crucible
              const pool = Math.hypot((x - cx) * 0.8, (y - base) * 2.1);
              if (!seam && pool < 11.5 * s) {
                c = pool < 6.5 * s ? mix(c, MAGMA[2], 0.55) : mix(c, MAGMA[1], 0.40);
              }
            }
            staticBg[y * n + x] = c;
          }
        }
        // Bolted circular steel anvil coaster under crucible
        K.ell(Lr, cx, base + 0.6 * s, 11.6 * s, 2.7 * s, (x, y, nx, ny) => {
          const rr = nx * nx + ny * ny;
          if (rr > 0.82) return nx < -0.2 ? ALLOY[4] : nx > 0.4 ? ALLOY[1] : ALLOY[2];
          return rr < 0.48 ? MAGMA[1] : ALLOY[0];
        });
        K.commit(bgG, Lr, ink);

        // Hero Crucible Vessel geometry
        const h = (vesNm === 'Reactor Tankard' ? 0.36 : vesNm === 'Foundry Goblet' ? 0.34 : 0.32) * n;
        const w = (vesNm === 'Foundry Goblet' ? 0.23 : vesNm === 'Reactor Tankard' ? 0.20 : 0.21) * n;
        const topY = base - h;
        const prof = v => vesNm === 'Foundry Goblet'
          ? (v < 0.66 ? w * (1.02 - 0.38 * (v / 0.66) * (v / 0.66)) : v < 0.84 ? w * 0.42 : w * (0.42 + (v - 0.84) * 2.6))
          : vesNm === 'Reactor Tankard'
            ? w * (0.88 + 0.20 * v)
            : w * (1.0 - 0.14 * v * v);

        // Luminous heat bloom rising right behind the molten mouth of the crucible
        K.glow(bgG, cx, topY - 1 * s, w * 1.9, MAGMA[2], 3, 0.32);

        // Heavy industrial handle(s)
        if (vesNm === 'Foundry Goblet') {
          for (const sd of [-1, 1]) {
            const hx0 = cx + sd * (prof(0.32) + 1.5 * s);
            rect(Lr, hx0 - 1.2 * s, topY + h * 0.18, 2.5 * s, h * 0.32, sd < 0 ? ALLOY[3] : ALLOY[1]);
            put(Lr, hx0, topY + h * 0.24, ALLOY[4]);
            put(Lr, hx0, topY + h * 0.42, ALLOY[4]);
          }
          K.commit(bgG, Lr, ink);
        } else {
          // Chunky armored C-handle / guarded tankard grip with sharp specular ridge
          const hSide = cx <= n * 0.5 ? 1 : -1;
          const hcx = cx + hSide * (prof(0.45) + 2.0 * s);
          K.ell(Lr, hcx, base - h * 0.52, 3.2 * s, h * 0.28, (x, y, nx, ny) => {
            const r2 = nx * nx + ny * ny;
            if (r2 < 0.34) return 0;
            return ny < -0.45 ? ALLOY[4] : nx * hSide > 0.35 ? ALLOY[3] : ALLOY[1];
          });
          K.commit(bgG, Lr, ink);
        }

        // Anisotropic brushed gunmetal armor shader for the crucible body (clean heavy armor slabs!)
        for (let y = Math.round(topY); y < Math.round(base); y++) {
          const v = (y - topY) / h, rw = prof(v);
          const isFlange = v < 0.12 || v > 0.88;
          const isPlateSeam = vesNm === 'Reactor Tankard' && (Math.abs(v - 0.38) < 0.04 || Math.abs(v - 0.68) < 0.04);
          for (let x = Math.round(cx - rw); x <= Math.round(cx + rw); x++) {
            const nx = (x + 0.5 - cx) / Math.max(1, rw);
            let c;
            if (nx < -0.74) c = ALLOY[1];
            else if (nx < -0.50) c = ALLOY[4]; // razor specular chrome highlight
            else if (nx < -0.22) c = ALLOY[3];
            else if (nx < 0.12)  c = ALLOY[2];
            else if (nx < 0.46)  c = ALLOY[0]; // deep metallic reflection crease
            else if (nx < 0.76)  c = ALLOY[1];
            else                 c = mix(ALLOY[2], MAGMA[2], 0.36); // hot foundry rim bounce
            if (isFlange) c = nx < -0.2 ? ALLOY[4] : nx < 0.35 ? ALLOY[2] : ALLOY[1];
            else if (isPlateSeam) c = nx < -0.35 ? ALLOY[3] : ink;
            else if (K.hash(x >> 1, y, 83) < 0.06) c = mix(c, ALLOY[3], 0.3); // subtle brushed steel sheen
            Lr.d[y * n + x] = c;
          }
        }
        // Crisp bolts on top & bottom armor flanges (away from central magma cleft)
        for (const rv of [0.16, 0.84]) {
          const ry = Math.round(topY + h * rv), rw = prof(rv);
          for (const rxOff of [-0.66, 0.66]) {
            const rx = Math.round(cx + rxOff * rw);
            put(Lr, rx, ry, ALLOY[4]);
            if (ry + 1 < base) put(Lr, rx, ry + 1, ink);
          }
        }

        // Split the gunmetal armor plates with a bold, unmistakable jagged incandescent magma fissure!
        const veins = [];
        const veinSeen = new Uint8Array(n * n);
        const addSeam = (x0, y0, x1, y1, ord0) => {
          let seq = ord0;
          line(bgG, x0, y0, x1, y1, (vx, vy) => {
            if (vy >= Math.round(topY + 2 * s) && vy < Math.round(base - 1.5 * s)) {
              const v = (vy - topY) / h, rw = prof(v) - 1.0;
              if (Math.abs(vx + 0.5 - cx) <= rw) {
                const idx = vy * n + vx;
                if (!veinSeen[idx]) {
                  veinSeen[idx] = 1;
                  veins.push({ i: idx, ord: seq++, core: 1 });
                  Lr.d[idx] = MAGMA[4];
                  // Crisp glowing magma shoulder on left/right of the split armor plate
                  for (const ox of [-1, 1]) {
                    const nx2 = vx + ox;
                    if (Math.abs(nx2 + 0.5 - cx) <= rw) {
                      const ni = vy * n + nx2;
                      if (!veinSeen[ni]) {
                        veinSeen[ni] = 2;
                        veins.push({ i: ni, ord: seq, core: 0 });
                        Lr.d[ni] = MAGMA[2];
                      }
                    }
                  }
                }
              }
            }
          });
          return seq;
        };
        const dir = LR() < 0.5 ? 1 : -1;
        let ord = 0;
        // One bold primary lightning-bolt magma rift splitting the front armor + one sharp side fracture
        const j1x = cx - dir * w * 0.24, j1y = topY + h * 0.36;
        const j2x = cx + dir * w * 0.16, j2y = topY + h * 0.62;
        ord = addSeam(cx + dir * w * 0.08, topY + 2 * s, j1x, j1y, ord);
        ord = addSeam(j1x, j1y, j2x, j2y, ord);
        ord = addSeam(j2x, j2y, cx - dir * w * 0.08, base - 1.5 * s, ord);
        ord = addSeam(j1x, j1y, cx + dir * w * 0.44, topY + h * 0.46, ord);
        K.commit(bgG, Lr, ink);

        // Bespoke Foundry side prop: glowing forged "sugar ingots" stacked on the steel bench
        const propX = cx <= n * 0.5 ? n * 0.80 : n * 0.20;
        const propY = base + 0.5 * s;
        for (const [ox, oy, iw, ih] of [[-2.6, 0.2, 3.6, 2.2], [1.2, 0.4, 3.4, 2.1], [-0.8, -1.9, 3.5, 2.1]]) {
          const rx0 = Math.round(propX + ox * s), ry0 = Math.round(propY + oy * s);
          const rw0 = Math.max(2, Math.round(iw * s)), rh0 = Math.max(2, Math.round(ih * s));
          rect(Lr, rx0, ry0, rw0, rh0, ALLOY[1]);
          rect(Lr, rx0 + 1, ry0 + 1, Math.max(1, rw0 - 2), Math.max(1, rh0 - 1), MAGMA[2]);
          put(Lr, rx0, ry0, ALLOY[4]);
          put(Lr, rx0 + 1, ry0 + 1, MAGMA[4]);
        }
        K.commit(bgG, Lr, ink);

        // Crisp dark outline behind top rim
        K.ell(bgG, cx, topY, prof(0) * 0.99 + 1, Math.max(1.6, 1.8 * s) + 0.8, (x, y, nx, ny) => ny < 0.2 ? ink : 0);

        // Precompute molten rim pool pixels
        const rimRx = prof(0) * 0.96, rimRy = Math.max(1.6, 1.8 * s);
        const rimPx = [];
        for (let y = Math.max(0, Math.floor(topY - rimRy - 1)); y <= Math.min(n - 1, Math.ceil(topY + rimRy + 1)); y++) {
          for (let x = Math.max(0, Math.floor(cx - rimRx - 1)); x <= Math.min(n - 1, Math.ceil(cx + rimRx + 1)); x++) {
            const nx = (x + 0.5 - cx) / rimRx, ny = (y + 0.5 - topY) / rimRy;
            const r2 = nx * nx + ny * ny;
            if (r2 <= 1) rimPx.push({ i: y * n + x, nx, ny, rr: Math.sqrt(r2), a0: Math.atan2(ny, nx) });
          }
        }
        // Ambient foundry embers rising from the molten crucible
        const embers = Array.from({ length: 10 }, (_, k) => ({
          ox: (LR() - 0.5) * w * 1.45,
          ph: LR.range(0, TAU),
          sp: LR.range(0.65, 1.35),
          h0: LR.range(0, topY - 3 * s),
        }));

        let strike = 0, pulsePos = 0, swirl = 0, bendX = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            const px = tp.x * n, py = tp.y * n;
            strike = 1; pulsePos = 0; swirl += 1.4;
            bendX = Math.max(-5, Math.min(5, (px - cx) * 0.38));
            // Anvil-strike spark shower (both arcing gravity sparks and rising embers)
            for (let k = 0; k < 10; k++) {
              const a = -Math.PI * 0.1 - K.hash(k, tapSeq, 37) * Math.PI * 0.8;
              const spd = (0.45 + K.hash(k, tapSeq, 43) * 0.65) * s;
              addSpark(px, py, Math.cos(a) * spd, Math.sin(a) * spd - 0.25 * s, k % 3 === 0 ? MAGMA[4] : MAGMA[3], 14 + (k & 3) * 3, k & 1);
            }
            tapSeq++;
          }
          if (g.input.down && g.input.inside) {
            const px = g.input.x * n, py = g.input.y * n;
            swirl += 0.26; strike = Math.max(strike, 0.65);
            bendX += ((px - cx) * 0.42 - bendX) * 0.35;
            if (((t * 12) | 0) % 2 === 0) {
              addSpark(px, py, (K.hash(px | 0, py | 0, (t * 12) | 0) - 0.5) * 0.65, -0.45 * s, MAGMA[4], 13, 0);
            }
          } else {
            bendX *= 0.88;
          }
          strike *= 0.91;
          swirl += 0.06 + strike * 0.22;
          pulsePos += 2.2;

          d.set(staticBg);

          // Animated incandescent magma pulse surging through split gunmetal armor seams
          const wave = (t * 8.5) % Math.max(14, ord + 8);
          for (let k = 0; k < veins.length; k++) {
            const v = veins[k];
            const dWave = Math.abs(v.ord - wave);
            const dPulse = strike > 0.08 ? Math.abs(v.ord - pulsePos) : 99;
            if (v.core) {
              d[v.i] = (dPulse < 3.2 || dWave < 1.6) ? MAGMA[4] : (dPulse < 6.5 || dWave < 4.2 || strike > 0.45) ? MAGMA[3] : MAGMA[2];
            } else {
              d[v.i] = (dPulse < 3.5 || dWave < 2.2) ? MAGMA[2] : MAGMA[1];
            }
          }

          // Molten crucible rim: sharp chrome bezel + swirling incandescent slag & crust
          for (let k = 0; k < rimPx.length; k++) {
            const p = rimPx[k];
            if (p.rr > 0.80) {
              d[p.i] = p.nx < -0.15 ? ALLOY[4] : p.ny > 0 ? ALLOY[3] : ALLOY[2];
              continue;
            }
            const rip = strike > 0.08 && Math.abs(p.rr - ((t * 2.0) % 0.82)) < 0.15;
            const sw = Math.sin(p.a0 * 2 + p.rr * 6.0 - swirl);
            d[p.i] = (rip || p.rr < 0.24 + strike * 0.16) ? MAGMA[4] : sw > 0.35 ? MAGMA[3] : sw > -0.35 ? MAGMA[2] : MAGMA[0];
          }

          // Animated falling molten drop from smelter ladle in Chain Hoist variant
          if (dripX >= 0) {
            const span = Math.max(6, edge - dripY0 - 2);
            const dy = dripY0 + ((t * 9.5) % span);
            const ix = dripX | 0, iy = dy | 0;
            if (iy < edge) {
              put(g, ix, iy, MAGMA[4]);
              if (iy - 1 >= dripY0) put(g, ix, iy - 1, MAGMA[2]);
            }
          }

          // Rising heat-shimmer columns + crisp incandescent foundry sparks
          const maxH = Math.max(6, topY - 2 * s);
          for (let k = 0; k < embers.length; k++) {
            const em = embers[k];
            const lift = (em.h0 + t * (4.2 + strike * 4.5) * em.sp * s) % maxH;
            const prog = lift / maxH;
            const fx = cx + em.ox * (0.75 + prog * 0.45) + Math.sin(t * 2.4 + em.ph + prog * 5) * (1.2 + prog * 1.8) * s + bendX * prog;
            const fy = topY - 1.5 * s - lift;
            const ix = fx | 0, iy = fy | 0;
            if (ix >= 1 && ix < n - 1 && iy >= 1 && iy < n - 1) {
              const hot = prog < 0.38 || strike > 0.35;
              d[iy * n + ix] = hot ? MAGMA[4] : prog < 0.72 ? MAGMA[3] : MAGMA[2];
              if (hot && iy + 1 < topY) d[(iy + 1) * n + ix] = mix(d[(iy + 1) * n + ix], MAGMA[2], 0.55);
            }
          }
          stepSparks(g, t, bendX);
        };
      }

      // =========================================================================
      // LEGENDARY 1: ASTRAL BREW (Observatory chalice holding a living nebula)
      // =========================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const nebNm = T(g, 'Nebula', wpick(LR, [['Solar Amber', 36], ['Aurora Cyan', 34], ['Violet Nova', 30]]));
        const skyNm = T(g, 'Sky', wpick(LR, [['Astrolabe Arch', 36], ['Ringed Planet', 34], ['Crescent Eclipse', 30]]));
        const vesNm = T(g, 'Vessel', wpick(LR, [['Brass Chalice', 36], ['Star Glass', 34], ['Obsidian Mug', 30]]));
        const orbNm = T(g, 'Orbit', wpick(LR, [['Twin Moons', 36], ['Comet Ring', 32], ['Stardust Spoon', 32]]));

        const ink = hx('#08091a');
        const NEB = {
          'Solar Amber': mcRamp(['#38162a', '#7c2b36', '#cc5e30', '#f5a840', '#fff2b0']),
          'Aurora Cyan': mcRamp(['#0d203d', '#194a6e', '#2a859e', '#5cd1d6', '#d6ffff']),
          'Violet Nova': mcRamp(['#1f103d', '#4b2278', '#8a3eb5', '#d072e0', '#fce0ff']),
        }[nebNm];
        const BRASS = mcRamp(['#3d2a12', '#70501e', '#ab7e30', '#dfb44e', '#fff0a0']);
        const OBSID = mcRamp(['#101226', '#1e223d', '#31375c', '#525b85', '#9aa6cc']);

        const edge = Math.round(n * 0.66);
        const staticBg = new Uint32Array(n * n);
        const bgG = { n, d: staticBg };
        // Deep indigo cosmic void backdrop
        for (let y = 0; y < edge; y++) {
          const v = y / edge;
          const skyC = v < 0.35 ? hx('#0a0c21') : v < 0.7 ? hx('#121636') : hx('#1b2048');
          for (let x = 0; x < n; x++) staticBg[y * n + x] = skyC;
        }
        // Cosmic backdrop motif
        const cx = n * 0.5, base = edge + (n - edge) * 0.54;
        if (skyNm === 'Astrolabe Arch') {
          const acy = edge * 0.56;
          for (const rr of [13.5 * s, 9.8 * s]) {
            for (let k = 0; k < 72; k++) {
              const a = k * TAU / 72;
              const px = Math.round(cx + Math.cos(a) * rr), py = Math.round(acy + Math.sin(a) * rr);
              if (py >= 1 && py < edge && px >= 1 && px < n - 1) staticBg[py * n + px] = (k % 6 === 0) ? BRASS[3] : BRASS[1];
            }
          }
          line(bgG, cx - 14 * s, acy, cx + 14 * s, acy, BRASS[0]);
          line(bgG, cx, 2, cx, edge - 1, BRASS[0]);
        } else if (skyNm === 'Ringed Planet') {
          const px0 = n * 0.72, py0 = edge * 0.36, pr = 4.8 * s;
          // Back arc of tilted planetary ring
          for (let k = 0; k < 48; k++) {
            const a = Math.PI + k * Math.PI / 48;
            const ex = Math.cos(a) * pr * 1.85, ey = Math.sin(a) * pr * 0.48;
            const rx = Math.round(px0 + ex * 0.94 - ey * 0.34), ry = Math.round(py0 + ex * 0.34 + ey * 0.94);
            if (rx >= 1 && rx < n - 1 && ry >= 1 && ry < edge) staticBg[ry * n + rx] = NEB[2];
          }
          K.ell(bgG, px0, py0, pr, pr, (x, y, nx, ny) => K.cel(nx, ny, [-0.6, -0.5, 0.6], [NEB[0], NEB[1], NEB[2], NEB[3]]));
          // Front luminous arc of ring crossing in front of planet
          for (let k = 0; k <= 48; k++) {
            const a = k * Math.PI / 48;
            const ex = Math.cos(a) * pr * 1.85, ey = Math.sin(a) * pr * 0.48;
            const rx = Math.round(px0 + ex * 0.94 - ey * 0.34), ry = Math.round(py0 + ex * 0.34 + ey * 0.94);
            if (rx >= 1 && rx < n - 1 && ry >= 1 && ry < edge) staticBg[ry * n + rx] = k % 5 === 0 ? NEB[3] : NEB[4];
          }
        } else {
          // Crescent Eclipse
          const ex = n * 0.5, ey = edge * 0.34, er = 6.2 * s;
          K.glow(bgG, ex, ey, er * 2.1, NEB[2], 3, 0.45);
          K.ell(bgG, ex, ey, er, er, NEB[4]);
          K.ell(bgG, ex + 1.1 * s, ey - 0.6 * s, er * 0.88, er * 0.88, hx('#0b0d24'));
        }
        // Engraved brass astrolabe tabletop
        for (let y = edge; y < n; y++) {
          const v = (y - edge) / (n - edge);
          for (let x = 0; x < n; x++) {
            let c = y === edge ? BRASS[3] : y === edge + 1 ? BRASS[1] : v > 0.85 ? hx('#0d0f22') : hx('#151936');
            const ring = Math.hypot((x - cx) * 0.7, (y - base) * 2.2);
            if (y > edge + 1 && Math.abs(ring - 11.5 * s) < 0.65) c = BRASS[1];
            staticBg[y * n + x] = c;
          }
        }

        // Hero Vessel
        const h = (vesNm === 'Star Glass' ? 0.38 : vesNm === 'Brass Chalice' ? 0.36 : 0.34) * n;
        const w = (vesNm === 'Obsidian Mug' ? 0.21 : 0.19) * n;
        const topY = base - h;
        const prof = v => vesNm === 'Brass Chalice'
          ? (v < 0.62 ? w * (1.02 - 0.55 * (v / 0.62) * (v / 0.62)) : v < 0.86 ? w * 0.22 : w * (0.22 + (v - 0.86) * 4.5))
          : vesNm === 'Star Glass'
            ? w * (0.98 - 0.18 * v)
            : w;

        // Saucer / base glow
        K.glow(bgG, cx, topY, w * 2.1, NEB[2], 3, 0.32);
        if (vesNm === 'Obsidian Mug') {
          K.ell(Lr, cx, base + 0.5 * s, w * 1.75, 1.8 * s, (x, y, nx, ny) => ny < -0.2 ? BRASS[3] : BRASS[1]);
          K.commit(bgG, Lr, ink);
          K.ell(Lr, cx + w + 1.6 * s, base - h * 0.52, 2.8 * s, h * 0.24, (x, y, nx, ny) => nx * nx + ny * ny > 0.36 ? BRASS[2] : 0);
          K.commit(bgG, Lr, ink);
        }
        const glassPx = [];
        if (vesNm === 'Star Glass') {
          // Translucent glass outline + dynamic nebula interior list
          for (let y = Math.round(topY); y < base; y++) {
            const v = (y - topY) / h, rw = prof(v);
            for (let x = Math.round(cx - rw); x <= Math.round(cx + rw); x++) {
              const nx = (x + 0.5 - cx) / rw;
              if (Math.abs(nx) > 0.82 || y >= base - 1.5 * s) Lr.d[y * n + x] = nx < 0 ? BRASS[3] : BRASS[2];
              else {
                Lr.d[y * n + x] = NEB[1];
                glassPx.push({ i: y * n + x, nx, v, isHi: Math.abs(nx + 0.55) < 0.14 });
              }
            }
          }
          K.commit(bgG, Lr, ink);
        } else {
          const Tmat = vesNm === 'Brass Chalice' ? BRASS : OBSID;
          K.lathe(Lr, cx, topY, base, prof, Tmat, -0.55);
          // Engraved stars on Obsidian Mug or filigree band on Brass Chalice
          for (let k = 0; k < 5; k++) {
            const sx = Math.round(cx + (k - 2) * w * 0.36), sy = Math.round(topY + h * (0.32 + (k & 1) * 0.24));
            put(Lr, sx, sy, vesNm === 'Obsidian Mug' ? BRASS[4] : NEB[4]);
          }
          K.commit(bgG, Lr, ink);
        }

        // Precompute rim nebula swirl pixels
        const rimRx = prof(0) * 0.96, rimRy = Math.max(1.8, 2.1 * s);
        const rimPx = [];
        for (let y = Math.max(0, Math.floor(topY - rimRy - 1)); y <= Math.min(n - 1, Math.ceil(topY + rimRy + 1)); y++) {
          for (let x = Math.max(0, Math.floor(cx - rimRx - 1)); x <= Math.min(n - 1, Math.ceil(cx + rimRx + 1)); x++) {
            const nx = (x + 0.5 - cx) / rimRx, ny = (y + 0.5 - topY) / rimRy;
            const r2 = nx * nx + ny * ny;
            if (r2 <= 1) rimPx.push({ i: y * n + x, rr: Math.sqrt(r2), a0: Math.atan2(ny, nx), nx, ny });
          }
        }
        // Static stars list for twinkling
        const stars = Array.from({ length: 18 }, (_, k) => ({
          x: Math.round(LR.range(2, n - 2)),
          y: Math.round(LR.range(2, edge - 2)),
          ph: LR.range(0, TAU),
          c: k % 3 === 0 ? NEB[4] : hx('#dce8ff'),
        }));
        const nodes = [0, 1, 2, 3, 4].map(k => ({ ph: LR.range(0, TAU), ox: (k - 2) * w * 0.32, h: (3 + k * 2.7) * s }));

        let nova = 0, swirl = 0, bendX = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            const px = tp.x * n, py = tp.y * n;
            nova = 1; swirl += 1.2;
            bendX = Math.max(-5, Math.min(5, (px - cx) * 0.35));
            for (let k = 0; k < 8; k++) {
              const a = k * TAU / 8 + K.hash(k, tapSeq, 55) * 0.4;
              addSpark(px, py, Math.cos(a) * 0.65 * s, Math.sin(a) * 0.65 * s - 0.15 * s, k & 1 ? NEB[4] : NEB[3], 15 + (k & 3) * 3, 0);
            }
            tapSeq++;
          }
          if (g.input.down && g.input.inside) {
            const px = g.input.x * n, py = g.input.y * n;
            swirl += 0.24; nova = Math.max(nova, 0.55);
            bendX += ((px - cx) * 0.42 - bendX) * 0.35;
            if (((t * 12) | 0) % 2 === 0) addSpark(px, py, (K.hash(px | 0, py | 0, (t * 12) | 0) - 0.5) * 0.5, -0.3 * s, NEB[4], 14, 0);
          } else {
            bendX *= 0.88;
          }
          nova *= 0.91;
          swirl += 0.08 + nova * 0.25;

          d.set(staticBg);
          // Twinkling stars
          for (let k = 0; k < stars.length; k++) {
            const st = stars[k];
            const tw = Math.sin(t * 2.2 + st.ph);
            if (tw > -0.3) d[st.y * n + st.x] = tw > 0.55 ? st.c : mix(d[st.y * n + st.x], st.c, 0.5);
          }
          // Star Glass living interior swirl
          for (let k = 0; k < glassPx.length; k++) {
            const p = glassPx[k];
            if (p.isHi) { d[p.i] = mix(NEB[3], NEB[4], 0.65); continue; }
            const sw = Math.sin(p.nx * 4.5 + p.v * 7 - swirl) + Math.cos(p.v * 5 + swirl * 0.7);
            d[p.i] = sw > 0.9 ? NEB[4] : sw > 0.2 ? NEB[3] : sw > -0.6 ? NEB[2] : NEB[1];
          }
          // Rim spiral nebula
          for (let k = 0; k < rimPx.length; k++) {
            const p = rimPx[k];
            const arm = Math.sin(p.a0 * 2 + p.rr * 5.5 - swirl);
            const core = p.rr < 0.28 + nova * 0.2;
            d[p.i] = core ? NEB[4] : arm > 0.35 ? NEB[3] : arm > -0.35 ? NEB[2] : NEB[0];
          }
          // Constellation steam plume (stars + gossamer connecting lines)
          let prevX = -1, prevY = -1;
          for (let k = 0; k < nodes.length; k++) {
            const nd = nodes[k];
            const lift = (nd.h + ((t * 2.2 + k * 2.1) % (topY - 3 * s))) % Math.max(5, topY - 3 * s);
            const prog = lift / Math.max(6, topY - 3 * s);
            const nx2 = cx + nd.ox * (1 - prog * 0.25) + Math.sin(t * 1.4 + nd.ph + prog * 3) * (1.5 + prog * 2.5) * s + bendX * prog;
            const ny2 = topY - 2 * s - lift;
            if (ny2 > 1.5) {
              if (prevX >= 0 && Math.abs(prevY - ny2) < 9 * s) {
                line(g, prevX, prevY, nx2, ny2, (lx, ly) => {
                  if ((lx + ly) & 1) { const idx = ly * n + lx; if (idx >= 0 && idx < n * n) d[idx] = mix(d[idx], NEB[3], 0.45); }
                });
              }
              put(g, nx2, ny2, prog < 0.65 ? NEB[4] : NEB[3]);
              if (prog < 0.45 || nova > 0.3) { put(g, nx2 + 1, ny2, mix(NEB[3], NEB[2], 0.5)); put(g, nx2, ny2 - 1, mix(NEB[3], NEB[2], 0.5)); }
              prevX = nx2; prevY = ny2;
            }
          }
          // Orbiting cosmic prop
          if (orbNm === 'Twin Moons') {
            for (let m = 0; m < 2; m++) {
              const a = t * (0.9 + m * 0.45) + m * Math.PI + swirl * 0.15;
              const mx = cx + Math.cos(a) * (w + 4.5 * s), my = topY + 2 * s + Math.sin(a) * 3.5 * s;
              K.ell(g, mx, my, (1.4 - m * 0.3) * s, (1.4 - m * 0.3) * s, m === 0 ? BRASS[4] : NEB[4]);
            }
          } else if (orbNm === 'Comet Ring') {
            const a = t * 1.1 + swirl * 0.12;
            for (let q = 0; q < 6; q++) {
              const aq = a - q * 0.16;
              const mx = cx + Math.cos(aq) * (w + 5 * s), my = topY + 1.5 * s + Math.sin(aq) * 4 * s;
              put(g, mx, my, q === 0 ? NEB[4] : q < 3 ? NEB[3] : NEB[2]);
            }
          } else {
            // Stardust Spoon tilting in the nebula
            const sx0 = cx - w * 0.35 + Math.sin(t * 2 + swirl) * (0.6 + nova * 2.2) * s;
            const sy0 = topY - 5.5 * s;
            K.thick(Lr, sx0, sy0, cx + w * 0.08, topY + 0.5 * s, 1, BRASS[3]);
            put(Lr, sx0, sy0, NEB[4]);
            mcCommitBox(g, Lr, ink, sx0 - 3, sy0 - 3, cx + w * 0.4 + 3, topY + 4);
          }
          stepSparks(g, t, bendX);
        };
      }

      // =========================================================================
      // LEGENDARY 2: ZERO-G ESPRESSO (Orbital Space Station Bay — titanium viewport & curved planet)
      // =========================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const bayNm = T(g, 'Bay', wpick(LR, [['Panoramic Dome', 36], ['Hex Viewport', 34], ['Bridge Canopy', 30]]));
        const plNm  = T(g, 'Planet', wpick(LR, [['Terra Azure', 38], ['Titan Amber', 32], ['Helios Ring', 30]]));
        const chNm  = T(g, 'Chassis', wpick(LR, [['Orbital White', 38], ['Stealth Carbon', 32], ['Solar Chrome', 30]]));
        const hudNm = T(g, 'HUD', wpick(LR, [['Cyan Holo', 38], ['Amber Vector', 32], ['Plasma Coral', 30]]));

        const ink = hx('#070a14');
        const HULL = mcRamp(['#121928', '#212d44', '#394b6b', '#6d84ab', '#c4d8f2']);
        const CHAS = {
          'Orbital White':  mcRamp(['#3c4b61', '#6e829c', '#a8bcd4', '#dce8f5', '#f8fcff']),
          'Stealth Carbon': mcRamp(['#121724', '#222c42', '#3a4a6b', '#6d82ab', '#cce0ff']),
          'Solar Chrome':   mcRamp(['#382812', '#735320', '#b88b32', '#ebd06a', '#fff8cc']),
        }[chNm];
        const PLAN = {
          'Terra Azure': mcRamp(['#0a1d42', '#14427a', '#2478b5', '#68e4ff', '#e8fbff']),
          'Titan Amber': mcRamp(['#331814', '#7a3e1c', '#c97a28', '#ffbe4a', '#fff2c4']),
          'Helios Ring': mcRamp(['#260e33', '#5c1d6e', '#b5388a', '#ff7ab8', '#ffe4f2']),
        }[plNm];
        const HUD = {
          'Cyan Holo':    mcRamp(['#0a364d', '#1484a8', '#38e8ff', '#d6ffff']),
          'Amber Vector': mcRamp(['#4a2408', '#b86214', '#ffb838', '#fff2b8']),
          'Plasma Coral': mcRamp(['#4a0e2c', '#b52468', '#ff5ca8', '#ffd8ec']),
        }[hudNm];

        const edge = Math.round(n * 0.64);
        const staticBg = new Uint32Array(n * n);
        const bgG = { n, d: staticBg };
        const cx = n * (LR() < 0.5 ? 0.47 : 0.53);
        const base = edge + (n - edge) * 0.56;

        // Viewport mask helper: returns true if (x, y) is open space glass vs titanium station bulkhead
        const inGlass = (x, y) => {
          if (y < 2 || y >= edge - 1 || x < 2 || x >= n - 2) return false;
          if (bayNm === 'Hex Viewport') {
            const dx = Math.abs(x - n * 0.5), dy = y - edge * 0.5;
            if (dx + Math.max(0, -dy) * 0.85 > n * 0.54) return false;
            if (x < 3 * s || x >= n - 3 * s || y < 2.5 * s) return false;
            return true;
          }
          if (bayNm === 'Bridge Canopy') {
            const inset = Math.max(1.5 * s, (1 - y / edge) * 5.2 * s);
            return x >= inset && x < n - inset && y >= 2 * s;
          }
          // Panoramic Dome
          const nx = (x - n * 0.5) / (n * 0.52), ny = Math.min(0, (y - edge * 0.78) / (edge * 0.78));
          return (nx * nx + ny * ny) < 0.94 && y >= 2 * s;
        };

        // Planet horizon geometry (curved orbital limb sweeping dramatically across the viewport)
        const plSide = cx > n * 0.5 ? -1 : 1;
        const plCx = n * (0.5 + plSide * 0.24);
        const plR = n * 0.72;
        const plCy = edge + plR * 0.66;

        // Render deep space, curved exoplanet with luminous atmospheric limb, glass reflections & titanium bay frame
        const glassMask = new Uint8Array(n * n);
        for (let y = 0; y < edge; y++) {
          for (let x = 0; x < n; x++) {
            const glass = inGlass(x, y);
            let c;
            if (glass) {
              glassMask[y * n + x] = 1;
              const pd = Math.hypot(x - plCx, y - plCy);
              if (pd < plR) {
                // Curved planet surface with atmospheric limb, terminator shadow & crisp cloud bands
                const depth = plR - pd;
                const nx = (x - plCx) / plR;
                const lit = (plSide > 0 ? -nx : nx) + 0.52;
                if (depth < 1.2 * s) c = PLAN[4];       // razor atmospheric limb corona
                else if (depth < 2.6 * s) c = PLAN[3];  // bright upper atmosphere glow
                else {
                  const band = Math.sin(depth * 0.65 + Math.sin(x * 0.14) * 1.8);
                  if (lit < 0.12) c = PLAN[0];
                  else if (band > 0.62 && lit > 0.28) c = PLAN[3];
                  else if (lit > 0.42) c = PLAN[2];
                  else c = PLAN[1];
                }
              } else if (pd < plR + 3.0 * s) {
                // Crisp stepped atmospheric bloom into deep space
                c = pd < plR + 1.4 * s ? mix(hx('#060a1c'), PLAN[3], 0.48) : mix(hx('#060a1c'), PLAN[2], 0.24);
              } else {
                // Deep space void (tinted space navy, never #000000)
                c = y < edge * 0.42 ? hx('#050816') : hx('#080e22');
              }
              // Subtle reinforced-glass diagonal specular glint
              if (Math.abs((x + y * 1.15) - n * 0.44) < 0.7 && pd >= plR + 1.2) {
                c = mix(c, HULL[4], 0.18);
              }
            } else {
              // Sleek dark-titanium pressurized bulkhead (keep brightest values for planet & cup!)
              const nearGlass = inGlass(x + 1, y) || inGlass(x - 1, y) || inGlass(x, y + 1) || inGlass(x, y - 1);
              const outerBevel = inGlass(x + 2, y) || inGlass(x - 2, y) || inGlass(x, y + 2) || inGlass(x, y - 2);
              if (nearGlass) c = (y < edge * 0.35 && x < n * 0.55) ? HULL[3] : HULL[2];
              else if (outerBevel) c = ink;
              else c = (y < edge * 0.35 && ((x + y) & 7) === 0) ? HULL[2] : HULL[1];
            }
            staticBg[y * n + x] = c;
          }
        }

        // Distant orbital moon in upper space opposite the planet peak (inside central viewport span)
        const moonX = Math.round(n * (0.5 - plSide * 0.14)), moonY = Math.round(edge * 0.22);
        if (glassMask[moonY * n + moonX] && Math.hypot(moonX - plCx, moonY - plCy) > plR + 5 * s) {
          K.ell(bgG, moonX, moonY, 1.9 * s, 1.9 * s, (x, y, nx, ny) => glassMask[y * n + x] ? (nx < 0.1 ? HULL[4] : HULL[2]) : 0);
        }

        // Planetary ring arc for Helios Ring variant (tilted luminous band across the space viewport)
        if (plNm === 'Helios Ring') {
          for (let k = 0; k < 72; k++) {
            const u = (k / 71) * 2 - 1;
            const rx = Math.round(plCx + u * n * 0.62);
            const ry = Math.round(edge * 0.38 - u * plSide * edge * 0.28 + u * u * 3.5 * s);
            if (rx >= 2 && rx < n - 2 && ry >= 2 && ry < edge - 1 && glassMask[ry * n + rx]) {
              const pd = Math.hypot(rx - plCx, ry - plCy);
              if (pd >= plR - 0.5) {
                staticBg[ry * n + rx] = (k % 5 === 0) ? PLAN[4] : PLAN[3];
                if (ry + 1 < edge && glassMask[(ry + 1) * n + rx]) staticBg[(ry + 1) * n + rx] = mix(staticBg[(ry + 1) * n + rx], PLAN[2], 0.6);
              }
            }
          }
        }

        // Wide-spaced angled titanium window mullions (keep central planet & cup unobstructed!)
        if (bayNm !== 'Hex Viewport') {
          for (const side of [-1, 1]) {
            const xTop = n * 0.5 + side * (bayNm === 'Bridge Canopy' ? n * 0.31 : n * 0.34);
            const xBot = n * 0.5 + side * (bayNm === 'Bridge Canopy' ? n * 0.41 : n * 0.42);
            line(bgG, xTop, 2, xBot, edge - 1, (mx, my) => {
              if (my >= 2 && my < edge && mx >= 1 && mx < n - 1) {
                staticBg[my * n + mx] = HULL[1];
                if (mx - side >= 1 && mx - side < n - 1) staticBg[my * n + (mx - side)] = HULL[2];
              }
            });
          }
        }
        // Subtle viewport HUD corner reticle pips
        for (const [rx, ry] of [[Math.round(n * 0.20), Math.round(edge * 0.18)], [Math.round(n * 0.80), Math.round(edge * 0.18)]]) {
          if (glassMask[ry * n + rx]) staticBg[ry * n + rx] = HUD[1];
        }
        put(bgG, Math.round(2 * s), Math.round(edge - 3 * s), HUD[2]);
        put(bgG, Math.round(n - 2.5 * s), Math.round(edge - 3 * s), HUD[2]);

        // Pressurized titanium console deck (bottom ~36%)
        for (let y = edge; y < n; y++) {
          const v = (y - edge) / (n - edge);
          for (let x = 0; x < n; x++) {
            let c;
            if (y === edge) c = HULL[3];
            else if (y === edge + 1) c = HULL[2];
            else if (v > 0.86) c = HULL[0];
            else {
              const seam = (x === Math.round(n * 0.16) || x === Math.round(n * 0.84));
              c = seam ? ink : (v < 0.32 ? HULL[1] : HULL[0]);
            }
            staticBg[y * n + x] = c;
          }
        }
        // Glowing circular Maglev Dock Pad beneath the hovering cup
        K.glow(bgG, cx, base + 1.0 * s, 12.0 * s, HUD[1], 3, 0.34);
        const padPx = [];
        K.ell(Lr, cx, base + 1.1 * s, 10.6 * s, 2.7 * s, (x, y, nx, ny) => {
          const rr = nx * nx + ny * ny;
          if (rr > 0.72) { padPx.push({ i: y * n + x, rr }); return HUD[2]; }
          if (rr > 0.52) return HULL[2];
          return HULL[0];
        });
        K.commit(bgG, Lr, ink);

        // Hero Hovering Titanium Mag-Cup (unmistakable 2*s levitation air gap above maglev dock!)
        const hoverGap = Math.max(2, Math.round(2.1 * s));
        const cupBase = base - hoverGap;
        const h = n * 0.29, w = n * 0.18, topY = cupBase - h;
        const prof = v => w * (1.0 - 0.10 * v - (v > 0.86 ? (v - 0.86) * 1.1 : 0));

        // Crisp angular aerospace D-loop handle with clean open interior
        const hSide = cx <= n * 0.5 ? 1 : -1;
        const hcx = cx + hSide * (prof(0.45) + 2.1 * s);
        K.ell(Lr, hcx, topY + h * 0.50, 3.3 * s, h * 0.29, (x, y, nx, ny) => {
          const r2 = nx * nx + ny * ny;
          if (r2 < 0.36) return 0;
          return ny < -0.4 ? CHAS[4] : nx * hSide > 0.3 ? CHAS[3] : CHAS[1];
        });
        K.commit(bgG, Lr, ink);

        // Sleek pressurized titanium cup body with razor vertical specular + horizontal HUD telemetry stripe!
        const gaugePx = [];
        for (let y = Math.round(topY); y < Math.round(cupBase); y++) {
          const v = (y - topY) / h, rw = prof(v);
          const isHudBand = Math.abs(v - 0.54) < 0.065;
          const isCollar = v > 0.84;
          for (let x = Math.round(cx - rw); x <= Math.round(cx + rw); x++) {
            const nx = (x + 0.5 - cx) / Math.max(1, rw);
            let c;
            if (isHudBand) {
              if (Math.abs(nx) < 0.72) {
                gaugePx.push({ i: y * n + x, nx });
                c = HUD[2];
              } else {
                c = HULL[0];
              }
            } else if (isCollar) {
              c = nx < -0.25 ? HULL[3] : nx < 0.35 ? HULL[2] : HULL[1];
            } else {
              if (nx < -0.68) c = CHAS[1];
              else if (nx < -0.40) c = CHAS[4]; // razor aerospace chrome highlight
              else if (nx < -0.06) c = CHAS[3];
              else if (nx < 0.36)  c = CHAS[2];
              else if (nx < 0.74)  c = CHAS[1];
              else                 c = mix(CHAS[2], PLAN[3], 0.38); // planetary limb bounce!
            }
            Lr.d[y * n + x] = c;
          }
        }
        K.commit(bgG, Lr, ink);

        // Bespoke Futuristic Side Prop: miniature floating Holo-Telemetry Pad on console opposite handle
        const propX = cx <= n * 0.5 ? Math.round(n * 0.16) : Math.round(n * 0.84);
        const propY = Math.round(base + 0.9 * s);
        rect(Lr, propX - 2.4 * s, propY, 4.8 * s, 1.5 * s, HULL[2]);
        put(Lr, propX - 1 * s, propY, HUD[2]);
        put(Lr, propX + 1 * s, propY, HUD[2]);
        K.commit(bgG, Lr, ink);

        // Crisp dark outline behind cup top rim
        K.ell(bgG, cx, topY, prof(0) * 0.99 + 1, Math.max(1.5, 1.7 * s) + 0.8, (x, y, nx, ny) => ny < 0.2 ? ink : 0);

        // Precompute rim pressurized espresso pixels
        const rimRx = prof(0) * 0.95, rimRy = Math.max(1.5, 1.7 * s);
        const rimPx = [];
        for (let y = Math.max(0, Math.floor(topY - rimRy - 1)); y <= Math.min(n - 1, Math.ceil(topY + rimRy + 1)); y++) {
          for (let x = Math.max(0, Math.floor(cx - rimRx - 1)); x <= Math.min(n - 1, Math.ceil(cx + rimRx + 1)); x++) {
            const nx = (x + 0.5 - cx) / rimRx, ny = (y + 0.5 - topY) / rimRy;
            const r2 = nx * nx + ny * ny;
            if (r2 <= 1) rimPx.push({ i: y * n + x, nx, ny, rr: Math.sqrt(r2), a0: Math.atan2(ny, nx) });
          }
        }

        // Crisp deep-space starfield inside viewport glass (only above planet horizon!)
        const stars = [];
        for (let k = 0; k < 28; k++) {
          const sx = Math.round(LR.range(3, n - 4));
          const sy = Math.round(LR.range(3, edge - 3));
          if (glassMask[sy * n + sx] && Math.hypot(sx - plCx, sy - plCy) > plR + 2.5 * s) {
            stars.push({ i: sy * n + sx, ph: LR.range(0, TAU), c: k % 4 === 0 ? PLAN[4] : hx('#dceeff') });
          }
        }
        // Floating Zero-G espresso micro-spheres hovering above the pressurized rim
        const drops = Array.from({ length: 4 }, (_, k) => ({
          ox: (k - 1.5) * w * 0.42,
          h0: (2.6 + k * 2.6) * s,
          ph: LR.range(0, TAU),
          big: k === 1 || k === 2,
        }));
        const espDark = hx('#1c100d'), espCrema = hx('#9e6438'), espHi = hx('#f8e4c8');
        const shutY = Math.round(LR.range(4 * s, edge * 0.34));

        let pulse = 0, swirl = 0, bendX = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            const px = tp.x * n, py = tp.y * n;
            pulse = 1; swirl += 1.3;
            bendX = Math.max(-5, Math.min(5, (px - cx) * 0.38));
            for (let k = 0; k < 8; k++) {
              const a = k * TAU / 8 + K.hash(k, tapSeq, 91) * 0.35;
              addSpark(px, py, Math.cos(a) * 0.55 * s, Math.sin(a) * 0.55 * s - 0.2 * s, k & 1 ? HUD[3] : HUD[2], 15 + (k & 3) * 2, 0);
            }
            tapSeq++;
          }
          if (g.input.down && g.input.inside) {
            const px = g.input.x * n, py = g.input.y * n;
            swirl += 0.25; pulse = Math.max(pulse, 0.6);
            bendX += ((px - cx) * 0.42 - bendX) * 0.35;
            if (((t * 12) | 0) % 2 === 0) addSpark(px, py, (K.hash(px | 0, py | 0, (t * 12) | 0) - 0.5) * 0.5, -0.32 * s, HUD[3], 13, 0);
          } else {
            bendX *= 0.88;
          }
          pulse *= 0.91;
          swirl += 0.05 + pulse * 0.2;

          d.set(staticBg);

          // Twinkling orbital starfield
          for (let k = 0; k < stars.length; k++) {
            const st = stars[k];
            const tw = Math.sin(t * 2.4 + st.ph);
            if (tw > -0.25) d[st.i] = tw > 0.5 ? st.c : mix(d[st.i], st.c, 0.5);
          }
          // Distant passing orbital shuttle / satellite beacon crossing the viewport
          const sx = Math.round(((t * 3.2) % (n + 8)) - 4);
          if (sx >= 2 && sx < n - 3 && glassMask[shutY * n + sx] && Math.hypot(sx - plCx, shutY - plCy) > plR + 2 * s) {
            d[shutY * n + sx] = HULL[4];
            if (glassMask[shutY * n + sx - 1]) d[shutY * n + sx - 1] = ((t * 6 | 0) & 1) ? HUD[2] : HUD[1];
          }

          // Maglev dock ring energy shimmer + pulse wave
          const ringBright = pulse > 0.25 || Math.sin(t * 4.2) > 0.3;
          for (let k = 0; k < padPx.length; k++) {
            const p = padPx[k];
            d[p.i] = pulse > 0.35 ? HUD[3] : ringBright ? HUD[2] : HUD[1];
          }
          // Crisp pulsating maglev energy beams across the open levitation air-gap below cup
          const gapY = Math.round(cupBase + hoverGap * 0.6);
          if (gapY < n) {
            const span = Math.round(w * 0.55);
            for (let dx = -span; dx <= span; dx += 2) {
              const gx = Math.round(cx + dx + ((t * 5) % 2));
              if (gx >= 1 && gx < n - 1) d[gapY * n + gx] = (Math.abs(dx) < span * 0.5 || pulse > 0.25) ? HUD[3] : HUD[2];
            }
          }

          // Animated horizontal HUD telemetry scanner stripe on the cup body
          const scanX = Math.sin(t * 2.2) * 0.65;
          for (let k = 0; k < gaugePx.length; k++) {
            const gp = gaugePx[k];
            const hit = Math.abs(gp.nx - scanX) < 0.22;
            d[gp.i] = (hit || pulse > 0.35) ? HUD[3] : Math.abs(gp.nx) < 0.55 ? HUD[2] : HUD[1];
          }

          // Floating hologram telemetry bars over side console pad
          for (let b = 0; b < 3; b++) {
            const bh = Math.max(1, Math.round((1.5 + Math.sin(t * 3.1 + b * 1.7 + pulse * 4) * 1.1) * s));
            const bx = Math.round(propX + (b - 1) * 1.4 * s);
            for (let j = 0; j < bh; j++) {
              const by = Math.round(propY - 1.5 * s - j);
              if (by > edge && bx >= 1 && bx < n - 1) d[by * n + bx] = j === bh - 1 ? HUD[3] : HUD[2];
            }
          }

          // Rim pressurized espresso with crisp titanium lip & animated crema ripple
          for (let k = 0; k < rimPx.length; k++) {
            const p = rimPx[k];
            if (p.rr > 0.80) { d[p.i] = p.nx < -0.1 ? CHAS[4] : CHAS[3]; continue; }
            const rip = pulse > 0.08 && Math.abs(p.rr - ((t * 2.0) % 0.8)) < 0.14;
            const sw = Math.sin(p.a0 * 2 + p.rr * 5.2 - swirl);
            d[p.i] = rip ? HUD[3] : sw > 0.52 ? espHi : sw > -0.15 ? espCrema : espDark;
          }

          // Floating Zero-G espresso glossy micro-spheres + delicate HUD containment pings above rim
          const maxLift = Math.max(6, topY - 4 * s);
          for (let k = 0; k < drops.length; k++) {
            const dr = drops[k];
            const lift = (dr.h0 + Math.sin(t * 1.6 + dr.ph) * 1.5 * s + t * 1.3 * s) % maxLift;
            const prog = lift / maxLift;
            const dx = cx + dr.ox * (1 + prog * 0.18) + Math.sin(t * 1.3 + dr.ph) * 1.2 * s + bendX * prog;
            const dy = topY - 2.2 * s - lift;
            const ix = dx | 0, iy = dy | 0;
            if (ix >= 2 && ix < n - 2 && iy >= 2 && iy < edge) {
              if (dr.big) {
                // Crisp 2x2 glossy zero-G espresso sphere
                d[iy * n + ix] = espHi;
                d[iy * n + ix + 1] = espCrema;
                d[(iy + 1) * n + ix] = espCrema;
                d[(iy + 1) * n + ix + 1] = espDark;
                if (pulse > 0.25 || ((k + ((t * 3) | 0)) % 3 === 0)) d[(iy - 1) * n + ix] = HUD[2];
              } else {
                d[iy * n + ix] = espHi;
                d[(iy + 1) * n + ix] = HUD[2];
              }
            }
          }
          stepSparks(g, t, bendX);
        };
      }

      // =========================================================================
      // STANDARD EDITION (Cozy, richly varied Window Side & Overhead Flat-Lay)
      // =========================================================================
      const setting = T(g, 'Setting', g.home ? 'Sunlit Café' : wpick(R, [
        ['Sunlit Café', 30], ['Rainy Window', 22], ['Golden Porch', 20], ['Snowy Cabin', 14], ['Bistro Dusk', 14],
      ]));
      const view = T(g, 'View', g.home ? 'Window Side' : wpick(R, [['Window Side', 58], ['Overhead', 42]]));
      const cupKind = T(g, 'Cup', g.home ? 'Mug' : wpick(R, [['Mug', 34], ['Teacup', 28], ['Latte Glass', 20], ['Espresso', 18]]));
      const drink = T(g, 'Drink', g.home ? 'Latte' : wpick(R, [['Latte', 34], ['Espresso', 22], ['Spiced Cocoa', 18], ['Amber Tea', 16], ['Matcha', 10]]));
      const accomp = T(g, 'Side', g.home ? 'Croissant' : wpick(R, [
        ['Croissant', 30], ['Biscuit', 24], ['Sugar Cubes', 20], ['Jam Toast', 20], ['Café Cat', 6],
      ]));
      const rf = rareOf(g, 'Morning Coffee', 'Gold Rim', 'Table Mouse');
      T(g, 'Rare Find', rf.label);
      const MC_GOLD_HI = hx('#fff6be'), MC_GOLD = hx('#f0be48'), MC_GOLD_DK = hx('#a66e1c');
      const MC_MS_BODY = hx('#9a929e'), MC_MS_HI = hx('#cfc8d4'), MC_MS_DK = hx('#564e5c'), MC_MS_PINK = hx('#eba0a8');

      // Hand-crafted hue-turning lighting worlds (each with one clear light line, zero #000, zero #1afe49)
      const WORLD = {
        'Sunlit Café': {
          ink: hx('#15101b'), wall: mcRamp(['#231b29', '#32263a', '#46364d']),
          trim: hx('#5c4654'), frame: hx('#785442'),
          sky: mcRamp(['#669fd2', '#9ac8e6', '#f5dca4']), far: hx('#5c6c82'),
          sun: hx('#fff2be'), beam: hx('#ffe39c'), mote: hx('#fff5cf'),
          table: mcRamp(['#3c2117', '#613823', '#8c5534', '#ba7a4a', '#dfa36b']),
          cloth: hx('#c95848'), steam: hx('#fff5dc'),
        },
        'Rainy Window': {
          ink: hx('#0d1320'), wall: mcRamp(['#151e2e', '#213047', '#324661']),
          trim: hx('#435870'), frame: hx('#3a4859'),
          sky: mcRamp(['#455f7d', '#6886a3', '#9db8cf']), far: hx('#2e4057'),
          sun: hx('#d2e4f2'), beam: hx('#8eb2d4'), mote: hx('#c4dcf0'),
          table: mcRamp(['#211d26', '#3d333c', '#5e4d52', '#826c6b', '#a89088']),
          cloth: hx('#3c6682'), steam: hx('#f0f5fc'),
        },
        'Golden Porch': {
          ink: hx('#1a1014'), wall: mcRamp(['#332125', '#4d3234', '#6b4744']),
          trim: hx('#82574c'), frame: hx('#5e3729'),
          sky: mcRamp(['#c95e58', '#eb9368', '#ffe09e']), far: hx('#334736'),
          sun: hx('#fff2b8'), beam: hx('#ffc980'), mote: hx('#ffebb8'),
          table: mcRamp(['#422219', '#6e3a27', '#9c5838', '#c97e4f', '#eba972']),
          cloth: hx('#487556'), steam: hx('#fff0d2'),
        },
        'Snowy Cabin': {
          ink: hx('#140d0c'), wall: mcRamp(['#211614', '#38251e', '#52372b']),
          trim: hx('#6b4836'), frame: hx('#4a3024'),
          sky: mcRamp(['#6c8eb5', '#a6c4e0', '#e8f2fc']), far: hx('#3a5066'),
          sun: hx('#f5faff'), beam: hx('#cfe4f7'), mote: hx('#f2f8ff'),
          table: mcRamp(['#382016', '#5e3624', '#8a5235', '#b5744c', '#d99e6e']),
          cloth: hx('#9e3834'), steam: hx('#fff6e6'),
        },
        'Bistro Dusk': {
          ink: hx('#0d0914'), wall: mcRamp(['#211221', '#361d34', '#4f2c48']),
          trim: hx('#663e58'), frame: hx('#2e1c2b'),
          sky: mcRamp(['#111733', '#212b54', '#474778']), far: hx('#161b36'),
          sun: hx('#ffe8a6'), beam: hx('#ffcf78'), mote: hx('#ffeab3'),
          table: mcRamp(['#241926', '#402c3d', '#634657', '#8a6875', '#b8989e']),
          cloth: hx('#9c4452'), steam: hx('#ffeed0'),
        },
      }[setting];

      const GLAZES = [
        mcRamp(['#5c4a3e', '#947e6d', '#cbbca8', '#ebe2d0', '#fffaf0']), // Cream
        mcRamp(['#4a1f1b', '#7e3528', '#b8543a', '#de7f58', '#f5b68a']), // Terracotta
        mcRamp(['#141e3d', '#233b6e', '#3862a4', '#6394cc', '#a8ccf0']), // Cobalt
        mcRamp(['#1b302a', '#2e5446', '#4a7f67', '#78ad8e', '#b6dbc0']), // Sage
        mcRamp(['#4f2d12', '#87501c', '#c27e2b', '#e6ad49', '#ffe08c']), // Ochre
        mcRamp(['#381424', '#66243e', '#9c3c5c', '#cc6882', '#f0a6b4']), // Berry
      ];
      const cupC = g.home ? GLAZES[0] : R.pick(GLAZES);
      const pat = g.home ? 'band' : wpick(R, [['band', 32], ['stripes', 22], ['dots', 22], ['speckle', 14], ['none', 10]]);
      const patC = g.home ? hx('#b8543a') : hx(R.pick(['#b8543a', '#2b4a7a', '#d99e36', '#3a6e54', '#f4ead8', '#6e2e46']));
      const DRINKS = {
        'Latte':        { dark: hx('#663a1f'), mid: hx('#996038'), crema: hx('#e8cfa6'), foam: hx('#fff5df') },
        'Espresso':     { dark: hx('#24120c'), mid: hx('#3f2014'), crema: hx('#a86834'), foam: hx('#e6aa65') },
        'Spiced Cocoa': { dark: hx('#3b1c15'), mid: hx('#613224'), crema: hx('#cc9872'), foam: hx('#faf0e1') },
        'Amber Tea':    { dark: hx('#6b2812'), mid: hx('#ab4c1c'), crema: hx('#e08a38'), foam: hx('#ffd480') },
        'Matcha':       { dark: hx('#224527'), mid: hx('#3f783f'), crema: hx('#7bb86a'), foam: hx('#daf2c4') },
      }[drink];
      const tableStyle = g.home ? 'wood' : wpick(R, [['wood', 52], ['marble', 24], ['cloth', 24]]);
      const latteArt = g.home ? 'heart' : R.pick(['heart', 'rosetta', 'tulip', 'swirl']);

      const staticBg = new Uint32Array(n * n);
      const bgG = { n, d: staticBg };

      // Helper to paint tabletop texture at (x, y)
      const tableCol = (x, y, y0) => {
        if (tableStyle === 'marble') {
          const vein = Math.sin(x * 0.25 + y * 0.18 + Math.sin(y * 0.3) * 2);
          return vein > 0.85 ? WORLD.table[1] : vein < -0.7 ? WORLD.table[4] : mix(WORLD.table[3], hx('#efe7dc'), 0.45);
        }
        if (tableStyle === 'cloth') {
          const cs = Math.max(3, Math.round(3.5 * s));
          const cx2 = ((x / cs) | 0) & 1, cy2 = (((y - y0) / cs) | 0) & 1;
          return (cx2 && cy2) ? WORLD.cloth : (cx2 ^ cy2) ? mix(WORLD.table[3], WORLD.cloth, 0.45) : mix(WORLD.table[4], hx('#f7efe0'), 0.45);
        }
        // Wood grain planks
        const plank = Math.max(4, Math.round(5 * s));
        if ((y - y0) % plank === 0) return WORLD.table[1];
        return K.hash(x >> 2, y, 17) < 0.1 ? WORLD.table[1] : WORLD.table[2];
      };

      // =========================================================================
      // STANDARD A: OVERHEAD FLAT-LAY VIEW (Pre-baked table/sunbeam/saucer/props)
      // =========================================================================
      if (view === 'Overhead') {
        const cx = n * (0.46 + (R() - 0.5) * 0.06);
        const cy = n * (0.50 + (R() - 0.5) * 0.06);
        const r = n * ({ Mug: 0.24, Teacup: 0.23, 'Latte Glass': 0.22, Espresso: 0.19 }[cupKind]);

        // Pre-bake table + slanting window-pane sunbeam & mullion shadow across table!
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            let c = tableCol(x, y, 0);
            // Slanted sunlit window beam from upper-left to lower-right
            const diag = (x * 0.72 + y * 0.68) / n;
            const perp = (x * 0.68 - y * 0.72) / n;
            const inBeam = perp > -0.34 && perp < 0.34 && diag > 0.12 && diag < 1.15;
            const mullion = Math.abs(perp) < 0.035 || Math.abs(diag - 0.62) < 0.035;
            if (inBeam && !mullion) c = mix(c, WORLD.beam, setting === 'Rainy Window' ? 0.16 : 0.28);
            else if (setting === 'Bistro Dusk' || setting === 'Rainy Window') c = shade(c, 0.78);
            staticBg[y * n + x] = c;
          }
        }
        // Cast shadow under saucer
        K.ell(bgG, cx + 2.4 * s, cy + 2.4 * s, r * 1.62, r * 1.62, (x, y) => shade(staticBg[y * n + x], 0.62));
        // Saucer
        if (cupKind !== 'Latte Glass') {
          K.ell(Lr, cx, cy, r * 1.56, r * 1.56, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            const lit = (nx + ny) < -0.15;
            if (rr > 0.86) return lit ? cupC[4] : cupC[1];
            if (rr > 0.74) return lit ? cupC[3] : cupC[2];
            return lit ? cupC[3] : cupC[1];
          });
          K.commit(bgG, Lr, WORLD.ink);
        }
        // Cup handle + rim
        const hAng = R.pick([0, 0.35, -0.35]);
        if (cupKind !== 'Latte Glass') {
          const hx2 = cx + Math.cos(hAng) * r * 1.24, hy2 = cy + Math.sin(hAng) * r * 1.24;
          K.ell(Lr, hx2, hy2, r * 0.34, r * 0.21, (x, y, nx, ny) => ny < 0 ? cupC[3] : cupC[1]);
        }
        K.ell(Lr, cx, cy, r * 1.13, r * 1.13, (x, y, nx, ny) => {
          const rr = nx * nx + ny * ny;
          if (rr < 0.72) return 0;
          const lit = (nx + ny) < 0;
          if (pat !== 'none' && (((Math.atan2(ny, nx) * 6 / Math.PI) | 0) & 1)) return lit ? mix(patC, WHITE, 0.2) : shade(patC, 0.75);
          return lit ? cupC[4] : cupC[2];
        });
        K.commit(bgG, Lr, WORLD.ink);

        // Corner Accompaniment prop (baked cleanly into staticBg)
        const pxProp = cx > n * 0.48 ? n * 0.16 : n * 0.84;
        const pyProp = n * 0.19;
        if (accomp === 'Croissant') {
          K.ell(bgG, pxProp + 1.2 * s, pyProp + 1.4 * s, 5.4 * s, 4.2 * s, (x, y) => shade(staticBg[y * n + x], 0.65));
          for (let k = 0; k < 5; k++) {
            const a = -0.7 + k * 0.35;
            const ox = Math.cos(a) * 2.8 * s, oy = Math.sin(a) * 2.2 * s;
            const sz = (k === 2 ? 2.5 : k === 1 || k === 3 ? 2.1 : 1.5) * s;
            K.ell(Lr, pxProp + ox, pyProp + oy, sz, sz * 0.9, (x, y, nx, ny) => ny < -0.2 ? hx('#f2c06b') : nx > 0.35 ? hx('#96521e') : hx('#cf8834'));
          }
          K.commit(bgG, Lr, WORLD.ink);
        } else if (accomp === 'Biscuit') {
          K.ell(bgG, pxProp + 1.2 * s, pyProp + 1.2 * s, 4.2 * s, 4.2 * s, (x, y) => shade(staticBg[y * n + x], 0.65));
          K.ell(Lr, pxProp, pyProp, 3.8 * s, 3.8 * s, (x, y, nx, ny) => K.hash(x, y, 9) < 0.16 ? hx('#5c3018') : (nx + ny) < -0.2 ? hx('#eab765') : hx('#c98c3e'));
          K.commit(bgG, Lr, WORLD.ink);
        } else if (accomp === 'Sugar Cubes') {
          for (const [ox, oy] of [[-1.8, -1.2], [1.6, -0.6], [-0.2, 1.8]]) {
            rect(Lr, pxProp + ox * s - 1.4 * s, pyProp + oy * s - 1.4 * s, 2.8 * s, 2.8 * s, hx('#f5f0e6'));
            rect(Lr, pxProp + ox * s - 1.4 * s, pyProp + oy * s + 0.5 * s, 2.8 * s, 0.9 * s, hx('#cfc6b8'));
          }
          K.commit(bgG, Lr, WORLD.ink);
        } else if (accomp === 'Jam Toast') {
          rect(Lr, pxProp - 3.6 * s, pyProp - 3.2 * s, 7.2 * s, 6.4 * s, hx('#965524'));
          rect(Lr, pxProp - 2.8 * s, pyProp - 2.4 * s, 5.6 * s, 4.8 * s, hx('#e6b365'));
          K.ell(Lr, pxProp, pyProp, 2.1 * s, 1.8 * s, (x, y, nx, ny) => (nx + ny) < -0.3 ? hx('#f05e68') : hx('#b82436'));
          K.commit(bgG, Lr, WORLD.ink);
        } else {
          // Café Cat peeking paw on the table corner!
          K.ell(Lr, pxProp - 1.5 * s, pyProp - 1.5 * s, 4.2 * s, 3.2 * s, (x, y, nx, ny) => (nx + ny) < 0 ? hx('#d4904a') : hx('#9c5e28'));
          for (let toe = -1; toe <= 1; toe++) K.ell(Lr, pxProp + 2.2 * s + toe * 0.7 * s, pyProp + 1.2 * s + Math.abs(toe) * 0.6 * s, 1.2 * s, 1.2 * s, hx('#f2dec2'));
          K.commit(bgG, Lr, WORLD.ink);
        }

        // Precompute liquid pixel list for blazing-fast swirling (< 0.12 ms/frame!)
        const liqIdx = [], liqR = [], liqA = [];
        for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(n - 1, Math.ceil(cy + r)); y++) {
          for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
            const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r, r2 = nx * nx + ny * ny;
            if (r2 <= 0.96) {
              liqIdx.push(y * n + x);
              liqR.push(Math.sqrt(r2));
              liqA.push(Math.atan2(ny, nx));
            }
          }
        }
        const LCOUNT = liqIdx.length;
        const lIdx = new Int32Array(liqIdx), lR = new Float32Array(liqR), lA = new Float32Array(liqA);
        const lAng256 = new Int32Array(LCOUNT);
        for (let i = 0; i < LCOUNT; i++) lAng256[i] = Math.round(((lA[i] % TAU) + TAU) * (256 / TAU)) & 255;

        let swirl = R.range(0, TAU), stir = 0, clink = 0, ripple = 0, bendX = 0, bendY = 0;
        let lastDragA = 0, wasDown = false;
        const steamW = [0, 1, 2].map(k => ({ ph: R.range(0, TAU), ox: (k - 1) * r * 0.35 }));

        return (t) => {
          for (const tp of g.input.taps()) {
            const px = tp.x * n, py = tp.y * n;
            const dCup = Math.hypot(px - cx, py - cy);
            if (dCup < r * 1.75) {
              stir = 1; clink = 1; ripple = 1;
              for (let k = 0; k < 6; k++) {
                const a = k * TAU / 6 + K.hash(k, tapSeq, 13) * 0.4;
                addSpark(px, py, Math.cos(a) * 0.45 * s, Math.sin(a) * 0.45 * s, k & 1 ? DRINKS.foam : WORLD.sun, 14 + (k & 3) * 2, 0);
              }
            } else {
              // Tapped pastry / table -> crumbs or sunbeam sparkle!
              stir = Math.max(stir, 0.45);
              for (let k = 0; k < 5; k++) {
                const a = K.hash(k, tapSeq, 19) * TAU;
                addSpark(px, py, Math.cos(a) * 0.5 * s, Math.sin(a) * 0.4 * s - 0.2 * s, k & 1 ? hx('#f2c06b') : WORLD.sun, 15, 1);
              }
            }
            tapSeq++;
          }
          if (g.input.down && g.input.inside) {
            const px = g.input.x * n, py = g.input.y * n;
            const curA = Math.atan2(py - cy, px - cx);
            if (wasDown) {
              let da = curA - lastDragA;
              if (da > Math.PI) da -= TAU;
              if (da < -Math.PI) da += TAU;
              swirl += da * 0.85 + 0.14;
            } else swirl += 0.18;
            lastDragA = curA; wasDown = true;
            stir = Math.min(1, stir + 0.25);
            clink = Math.max(clink, 0.45);
            bendX += ((px - cx) * 0.28 - bendX) * 0.35;
            bendY += ((py - cy) * 0.28 - bendY) * 0.35;
            if (((t * 12) | 0) % 2 === 0) addSpark(px, py, (K.hash(px | 0, py | 0, (t * 12) | 0) - 0.5) * 0.3, -0.25 * s, WORLD.mote, 12, 0);
          } else {
            wasDown = false; bendX *= 0.88; bendY *= 0.88;
          }
          stir *= 0.94; clink *= 0.86; ripple *= 0.92;
          swirl += 0.045 + stir * 0.26;

          d.set(staticBg);
          // Fast swirling liquid + latte art via 256-entry trig LUT
          const sw256 = Math.round(((swirl % TAU) + TAU) * (256 / TAU));
          const ripR = ripple > 0.06 ? (1 - ripple) * 0.92 : -1;
          for (let i = 0; i < LCOUNT; i++) {
            const rr = lR[i];
            const twist = Math.round((1 - rr * 0.85) * (sw256 + stir * 58));
            const aIdx = (lAng256[i] + twist) & 255;
            const ux = MC_COS[aIdx] * rr, uy = MC_SIN[aIdx] * rr;
            let c;
            if (ripR > 0 && Math.abs(rr - ripR) < 0.11) {
              c = DRINKS.foam;
            } else if (drink === 'Espresso' || drink === 'Amber Tea') {
              const ring = rr > 0.78 || (Math.abs(rr - 0.42) < 0.08 && ux < 0.2);
              const glint = rr < 0.35 && ux < -0.05 && uy < -0.05;
              c = ring ? DRINKS.crema : glint ? DRINKS.foam : rr > 0.55 ? DRINKS.mid : DRINKS.dark;
            } else if (drink === 'Spiced Cocoa') {
              const m1 = Math.hypot(ux - 0.24, uy + 0.18) < 0.2;
              const m2 = Math.hypot(ux + 0.26, uy - 0.14) < 0.18;
              const m3 = Math.hypot(ux - 0.02, uy - 0.3) < 0.16;
              c = (m1 || m2 || m3) ? DRINKS.foam : rr > 0.82 ? DRINKS.crema : rr > 0.45 ? DRINKS.mid : DRINKS.dark;
            } else {
              // Latte or Matcha latte art
              let artOn = false;
              if (latteArt === 'heart') {
                const hx2 = ux * 1.55, hy2 = -uy * 1.55 + 0.22;
                const q = hx2 * hx2 + hy2 * hy2 - 0.85;
                artOn = q * q * q - hx2 * hx2 * hy2 * hy2 * hy2 < 0;
              } else if (latteArt === 'rosetta') {
                const stem = Math.abs(ux) < 0.09 && uy > -0.58 && uy < 0.62;
                const leaf = Math.abs(ux) < (0.56 - Math.abs(uy) * 0.48) && (((Math.floor((uy + 1) * 5.5)) & 1) === 0);
                artOn = stem || leaf;
              } else if (latteArt === 'tulip') {
                artOn = Math.hypot(ux, uy + 0.26) < 0.26 || (Math.hypot(ux, uy - 0.06) < 0.36 && uy > -0.18) || (Math.hypot(ux, uy - 0.32) < 0.24);
              } else {
                artOn = Math.abs(rr - 0.46) < 0.11 || rr < 0.16 || (Math.abs(ux) < 0.1 && rr < 0.68);
              }
              c = artOn ? DRINKS.foam : rr > 0.85 ? DRINKS.crema : rr > 0.55 ? DRINKS.mid : DRINKS.dark;
            }
            d[lIdx[i]] = c;
          }

          // Animated teaspoon resting on lower-right saucer (tilts & glints on clink/stir!)
          const spWag = Math.sin(t * 14) * clink * 2.2 * s;
          const sx0 = cx + r * 0.92 + spWag * 0.4, sy0 = cy + r * 0.86 - spWag * 0.5;
          const sx1 = cx + r * 1.65 - spWag * 0.3, sy1 = cy + r * 1.52 + spWag * 0.4;
          K.thick(Lr, sx0, sy0, sx1, sy1, 1, hx('#bcc4cf'));
          K.ell(Lr, sx0 - 0.8 * s, sy0 - 0.8 * s, 1.7 * s, 1.2 * s, clink > 0.25 ? WHITE : hx('#e4ebf2'));
          mcCommitBox(g, Lr, WORLD.ink, Math.min(sx0, sx1) - 5, Math.min(sy0, sy1) - 5, Math.max(sx0, sx1) + 5, Math.max(sy0, sy1) + 5);
          if (clink > 0.35) {
            put(g, sx0 - 2 * s, sy0 - 2 * s, WORLD.sun);
            put(g, sx0 + 1 * s, sy0 - 3 * s, WHITE);
          }

          // Overhead curling steam wisps drifting diagonally across the sunlit brew
          for (let wi = 0; wi < steamW.length; wi++) {
            const st = steamW[wi];
            for (let k = 0; k < 8; k++) {
              const prog = k / 8;
              const fx = cx + st.ox + k * 0.55 * s + Math.sin(t * 1.8 + st.ph + k * 0.6) * 1.4 * s + bendX * prog;
              const fy = cy - k * 1.05 * s + bendY * prog;
              const ix = fx | 0, iy = fy | 0;
              if (ix >= 0 && ix < n && iy >= 0 && iy < n && K.hash(k, (t * 4 + wi) | 0, 29) > prog * 0.45) {
                d[iy * n + ix] = mix(d[iy * n + ix], WORLD.steam, 0.55 - prog * 0.35);
              }
            }
          }
          stepSparks(g, t, bendX * 0.5);

          // Rare Find overlays (Overhead view)
          if (rf.tier === 1) {
            // Rare · Gold Rim: gilded 24k cup lip + shimmering specular star-glints
            const pts = 28;
            const gr = r * 1.07;
            for (let k = 0; k < pts; k++) {
              const a = (k / pts) * TAU;
              const gx = cx + Math.cos(a) * gr, gy = cy + Math.sin(a) * gr;
              put(g, gx, gy, (k + ((t * 6) | 0)) % 9 === 0 ? MC_GOLD_HI : (Math.cos(a) + Math.sin(a) < 0 ? MC_GOLD : MC_GOLD_DK));
            }
            const ga = t * 1.1;
            const sx = cx + Math.cos(ga) * gr, sy = cy + Math.sin(ga) * gr;
            put(g, sx, sy, MC_GOLD_HI); put(g, sx - 1, sy, MC_GOLD); put(g, sx + 1, sy, MC_GOLD); put(g, sx, sy - 1, MC_GOLD); put(g, sx, sy + 1, MC_GOLD);
          } else if (rf.tier === 2) {
            // Secret · Table Mouse peeking from opposite lower corner sniffing toward the cup!
            const onLeft = pxProp > n * 0.5;
            const mx = Math.round(onLeft ? n * 0.16 : n * 0.84);
            const my = Math.round(n * 0.84);
            const dir = onLeft ? 1 : -1;
            const twitch = ((t * 3.2) | 0) % 4 === 0 ? 1 : 0;
            const blink = ((t * 1.3) % 4) > 3.7;
            // Curled pink tail
            for (let q = 1; q <= 4; q++) put(g, mx - dir * (2 + q), my + 1 + Math.round(Math.sin(t * 3 + q * 0.8) * 0.8), MC_MS_PINK);
            // Round grey mouse body + highlight
            K.ell(g, mx, my, 2.8 * s, 2.1 * s, (x, y, nx, ny) => ny < -0.25 ? MC_MS_HI : ny > 0.35 ? MC_MS_DK : MC_MS_BODY);
            // Pointed snout + twitching pink nose
            put(g, mx + dir * Math.round(3 * s), my, MC_MS_HI);
            put(g, mx + dir * Math.round(3.6 * s), my - twitch, MC_MS_PINK);
            // Round pink-lined ears
            put(g, mx - dir * Math.round(0.6 * s), my - Math.round(2.4 * s) - twitch, MC_MS_BODY);
            put(g, mx + dir * Math.round(1.1 * s), my - Math.round(2.4 * s), MC_MS_PINK);
            // Bright blinking eye
            if (!blink) put(g, mx + dir * Math.round(1.6 * s), my - Math.round(0.7 * s), WORLD.ink);
          }
        };
      }

      // =========================================================================
      // STANDARD B: WINDOW SIDE VIEW (Signature cozy morning coffee by a window!)
      // =========================================================================
      const edge = Math.round(n * 0.63);
      const winSide = g.home ? -1 : wpick(R, [[-1, 45], [0, 25], [1, 30]]); // -1 left, 0 center, 1 right
      const winShape = g.home ? 'arch' : wpick(R, [['arch', 40], ['paned', 35], ['wide', 25]]);

      // Window rect bounds
      const wx0 = Math.round(winSide < 0 ? n * 0.06 : winSide > 0 ? n * 0.50 : n * 0.14);
      const ww = Math.round((winShape === 'wide' || winSide === 0 ? 0.72 : 0.44) * n);
      const wx1 = Math.min(n - 3, wx0 + ww);
      const wy0 = Math.round(n * 0.07), wy1 = Math.round(edge - 2 * s);
      const winCx = (wx0 + wx1) * 0.5, winRad = (wx1 - wx0) * 0.5;
      const inWin = (x, y) => {
        if (x < wx0 || x > wx1 || y < wy0 || y > wy1) return false;
        if (winShape === 'arch' && y < wy0 + winRad * 0.65) {
          const dx = (x - winCx) / winRad, dy = (y - (wy0 + winRad * 0.65)) / (winRad * 0.65);
          return dx * dx + dy * dy <= 1;
        }
        return true;
      };

      // Pre-bake wall, wainscot, window sky/horizon/frame, sunbeam & tabletop
      const wallStep = Math.max(4, Math.round(5 * s));
      for (let y = 0; y < edge; y++) {
        for (let x = 0; x < n; x++) {
          let c = (x % wallStep === 0) ? WORLD.wall[0] : (y > edge * 0.74 ? WORLD.wall[2] : WORLD.wall[1]);
          if (y === Math.round(edge * 0.74)) c = WORLD.trim;
          if (inWin(x, y)) {
            const v = (y - wy0) / Math.max(1, wy1 - wy0);
            c = v < 0.35 ? WORLD.sky[0] : v < 0.72 ? WORLD.sky[1] : WORLD.sky[2];
            // Distant horizon silhouette (hills / trees / rooftops)
            const hh = setting === 'Snowy Cabin'
              ? (4 + Math.abs(((x * 2) % 7) - 3) * 1.4) * s
              : setting === 'Bistro Dusk'
                ? (3 + (K.hash(x >> 2, 7) * 5 | 0)) * s
                : (3.2 + Math.sin(x * 0.22 + 1) * 1.8 + Math.cos(x * 0.1) * 1.2) * s;
            if (y > wy1 - hh) {
              c = WORLD.far;
              if (setting === 'Bistro Dusk' && (x & 1) && y === Math.round(wy1 - hh + 2 * s) && K.hash(x, 9) > 0.55) c = WORLD.sun;
            }
          }
          staticBg[y * n + x] = c;
        }
      }
      // Sun / Moon inside window
      const sunX = wx0 + (wx1 - wx0) * (winSide > 0 ? 0.68 : 0.34);
      const sunY = wy0 + (wy1 - wy0) * 0.34;
      if (setting === 'Bistro Dusk') {
        K.ell(bgG, sunX, sunY, 2.5 * s, 2.5 * s, (x, y) => inWin(x, y) ? WORLD.sun : 0);
        K.ell(bgG, sunX + 1.1 * s, sunY - 0.5 * s, 2.2 * s, 2.2 * s, (x, y) => inWin(x, y) ? WORLD.sky[0] : 0);
      } else if (setting !== 'Rainy Window') {
        K.ell(bgG, sunX, sunY, 2.6 * s, 2.6 * s, (x, y) => inWin(x, y) ? WORLD.sun : 0);
      }
      // Window mullions & outer frame + sill
      const midWx = Math.round(winCx), midWy = Math.round(wy0 + (wy1 - wy0) * 0.56);
      for (let y = wy0 - 1; y <= wy1 + 1; y++) {
        for (let x = wx0 - 1; x <= wx1 + 1; x++) {
          if (x < 0 || x >= n || y < 0 || y >= edge) continue;
          const inside = inWin(x, y);
          if (!inside) {
            if (inWin(x - 1, y) || inWin(x + 1, y) || inWin(x, y - 1) || inWin(x, y + 1)) staticBg[y * n + x] = WORLD.frame;
          } else if (x === midWx || (winShape === 'paned' && y === midWy)) {
            staticBg[y * n + x] = WORLD.frame;
          }
        }
      }
      // Window sill
      rect(bgG, wx0 - 1, wy1 + 1, wx1 - wx0 + 3, Math.max(1, Math.round(1.5 * s)), WORLD.trim);
      if (setting === 'Snowy Cabin') rect(bgG, wx0, wy1 - 1, wx1 - wx0 + 1, 2, hx('#eef6ff'));

      // Tabletop
      const frontY = n - Math.max(2, Math.round(2.5 * s));
      for (let y = edge; y < n; y++) {
        for (let x = 0; x < n; x++) {
          staticBg[y * n + x] = y === edge ? WORLD.table[4] : y >= frontY ? WORLD.table[0] : tableCol(x, y, edge);
        }
      }

      // Slanting morning sunbeam / dusk lamp light pool onto wall & table!
      const beamDir = winSide > 0 ? -0.55 : 0.55;
      for (let y = wy0 + 2; y < frontY; y++) {
        const shift = (y - wy0) * beamDir;
        const bx0 = wx0 + shift + 2 * s, bx1 = wx1 + shift - 2 * s;
        for (let x = Math.max(0, bx0 | 0); x < Math.min(n, bx1 | 0); x++) {
          if (y < edge && inWin(x, y)) continue;
          const k = y >= edge ? (setting === 'Bistro Dusk' ? 0.24 : 0.22) : (setting === 'Rainy Window' ? 0.08 : 0.14);
          staticBg[y * n + x] = mix(staticBg[y * n + x], WORLD.beam, k);
        }
      }

      // Hero Cup placement & proportions
      const cx = Math.round(n * (winSide < 0 ? 0.48 : winSide > 0 ? 0.52 : 0.47));
      const base = Math.round(edge + (n - edge) * 0.54);
      const h = { Mug: 0.37, Teacup: 0.27, 'Latte Glass': 0.43, Espresso: 0.24 }[cupKind] * n;
      const w = { Mug: 0.20, Teacup: 0.23, 'Latte Glass': 0.16, Espresso: 0.15 }[cupKind] * n;
      const topY = base - h;
      const prof = v => cupKind === 'Teacup'
        ? w * (1 - 0.34 * v * v)
        : cupKind === 'Latte Glass'
          ? w * (0.98 - 0.16 * v)
          : cupKind === 'Espresso'
            ? w * (1 - 0.24 * v)
            : w;

      // Cast shadow on table
      const shDir = winSide > 0 ? -2.8 * s : 2.8 * s;
      K.ell(bgG, cx + shDir, base + 0.8 * s, w * 1.95, 2.2 * s, (x, y) => y >= edge && y < frontY ? shade(staticBg[y * n + x], 0.62) : 0);

      // Saucer
      if (cupKind !== 'Latte Glass') {
        K.ell(Lr, cx, base + 0.2 * s, w * 1.8, 1.8 * s, (x, y, nx, ny) => ny < -0.25 ? cupC[4] : ny > 0.35 ? cupC[1] : cupC[2]);
        K.commit(bgG, Lr, WORLD.ink);
      }

      // Cup handle (clear glass handle for Latte Glass, glazed ceramic handle for others)
      const hSide = winSide > 0 ? -1 : 1;
      const hy = base - h * 0.52;
      const hLit = cupKind === 'Latte Glass' ? hx('#dceff8') : cupC[3];
      const hShd = cupKind === 'Latte Glass' ? hx('#8eb2c7') : cupC[1];
      K.ell(Lr, cx + hSide * (prof(0.5) + 1.5 * s), hy, 2.9 * s, h * 0.26, (x, y, nx, ny) => nx * nx + ny * ny > 0.34 ? (ny < 0 ? hLit : hShd) : 0);
      K.commit(bgG, Lr, WORLD.ink);

      // Cup body (baked into staticBg!)
      const lightSide = winSide > 0 ? 0.6 : -0.6;
      if (cupKind === 'Latte Glass') {
        for (let y = Math.round(topY); y < base; y++) {
          const v = (y - topY) / h, rw = prof(v);
          const layerC = v < 0.22 ? DRINKS.foam : v < 0.54 ? DRINKS.crema : v < 0.78 ? DRINKS.mid : DRINKS.dark;
          for (let x = Math.round(cx - rw); x <= Math.round(cx + rw); x++) {
            const nx = (x + 0.5 - cx) / rw;
            const spec = Math.abs(nx - lightSide * 0.7) < 0.16;
            const rimEdge = Math.abs(nx) > 0.84;
            Lr.d[y * n + x] = spec ? mix(layerC, WHITE, 0.62) : rimEdge ? mix(layerC, hx('#d6e8f2'), 0.35) : layerC;
          }
        }
      } else {
        K.lathe(Lr, cx, topY, base, prof, cupC, lightSide);
        if (pat !== 'none') {
          for (let y = Math.round(topY + 1); y < base; y++) {
            const v = (y - topY) / h, rw = prof(v);
            for (let x = Math.round(cx - rw + 1); x < cx + rw - 1; x++) {
              const nx = (x + 0.5 - cx) / rw;
              const lit = nx * lightSide > -0.15;
              const on = pat === 'band' ? (v > 0.36 && v < 0.53)
                : pat === 'stripes' ? (((x - Math.round(cx - rw)) % 4) === 0)
                : pat === 'dots' ? (x % 4 === 1 && y % 4 === ((x >> 2) & 1) * 2)
                : (K.hash(x, y, 47) < 0.11);
              if (on) Lr.d[y * n + x] = lit ? patC : shade(patC, 0.7);
            }
          }
        }
      }
      K.commit(bgG, Lr, WORLD.ink);

      // Accompaniment on table (or Café Cat on the sunlit window sill!)
      const sideX = winSide > 0 ? n * 0.18 : n * 0.82;
      const sideY = base + 0.6 * s;
      let catX = -1, catY = -1;
      if (accomp === 'Croissant') {
        K.ell(bgG, sideX + shDir * 0.5, sideY + 1.2 * s, 5.2 * s, 1.5 * s, (x, y) => y >= edge && y < frontY ? shade(staticBg[y * n + x], 0.65) : 0);
        K.ell(Lr, sideX, sideY + 0.4 * s, 5.2 * s, 1.4 * s, hx('#e6dfd0')); K.commit(bgG, Lr, WORLD.ink);
        for (let k = -2; k <= 2; k++) {
          const sz = (2.3 - Math.abs(k) * 0.45) * s;
          K.ell(Lr, sideX + k * 1.4 * s, sideY - 1.1 * s + Math.abs(k) * 0.35 * s, sz, sz * 0.85, (x, y, nx, ny) => ny < -0.25 ? hx('#f5c973') : nx > 0.35 ? hx('#96521e') : hx('#d48b35'));
        }
        K.commit(bgG, Lr, WORLD.ink);
      } else if (accomp === 'Biscuit') {
        K.ell(bgG, sideX + shDir * 0.4, sideY + 1 * s, 4.2 * s, 1.4 * s, (x, y) => y >= edge && y < frontY ? shade(staticBg[y * n + x], 0.65) : 0);
        K.ell(Lr, sideX, sideY - 0.8 * s, 3.6 * s, 2.2 * s, (x, y, nx, ny) => K.hash(x, y, 5) < 0.18 ? hx('#5c3018') : ny < -0.2 ? hx('#edc06d') : hx('#c98c3e'));
        K.commit(bgG, Lr, WORLD.ink);
      } else if (accomp === 'Sugar Cubes') {
        K.ell(Lr, sideX, sideY + 0.2 * s, 4.2 * s, 1.3 * s, cupC[2]); K.commit(bgG, Lr, WORLD.ink);
        for (const [ox, oy] of [[-1.5, -1.2], [1.4, -1.2], [0, -3.4]]) {
          rect(Lr, sideX + ox * s - 1.2 * s, sideY + oy * s - 1.1 * s, 2.5 * s, 2.3 * s, hx('#f7f2e8'));
          rect(Lr, sideX + ox * s + 0.2 * s, sideY + oy * s - 1.1 * s, 1.1 * s, 2.3 * s, hx('#d4cbc0'));
        }
        K.commit(bgG, Lr, WORLD.ink);
      } else if (accomp === 'Jam Toast') {
        K.ell(Lr, sideX, sideY + 0.4 * s, 4.8 * s, 1.4 * s, hx('#e6dfd0')); K.commit(bgG, Lr, WORLD.ink);
        rect(Lr, sideX - 3.2 * s, sideY - 3.8 * s, 6.4 * s, 4.2 * s, hx('#965524'));
        rect(Lr, sideX - 2.4 * s, sideY - 3.1 * s, 4.8 * s, 2.8 * s, hx('#e8b86a'));
        K.ell(Lr, sideX, sideY - 1.9 * s, 1.9 * s, 1.1 * s, hx('#c42838'));
        K.commit(bgG, Lr, WORLD.ink);
      } else {
        // Rare Chase: Cozy Café Cat perched on the window sill!
        catX = Math.round(wx0 + (wx1 - wx0) * (winSide < 0 ? 0.34 : 0.66));
        catY = wy1;
        K.ell(Lr, catX, catY - 2.2 * s, 3.2 * s, 2.6 * s, (x, y, nx) => nx * lightSide > 0 ? hx('#d4904a') : hx('#9e5e28'));
        K.ell(Lr, catX + 0.8 * s, catY - 5.2 * s, 2.1 * s, 1.9 * s, (x, y, nx) => nx * lightSide > 0 ? hx('#e6a862') : hx('#b06c30'));
        put(Lr, catX - 0.6 * s, catY - 7.1 * s, hx('#d4904a'));
        put(Lr, catX + 2.1 * s, catY - 7.1 * s, hx('#d4904a'));
        K.commit(bgG, Lr, WORLD.ink);
      }

      // Crisp back-rim ink lip so the cup top edge separates cleanly from the sunlit window
      K.ell(bgG, cx, topY, prof(0) * 0.98 + 1, Math.max(1.5, 1.6 * s) + 0.8, (x, y, nx, ny) => ny < 0.15 ? WORLD.ink : 0);

      // Precompute rim coffee pixels
      const rimRx = prof(0) * 0.96, rimRy = Math.max(1.5, 1.6 * s);
      const rimPx = [];
      for (let y = Math.max(0, Math.floor(topY - rimRy - 1)); y <= Math.min(n - 1, Math.ceil(topY + rimRy + 1)); y++) {
        for (let x = Math.max(0, Math.floor(cx - rimRx - 1)); x <= Math.min(n - 1, Math.ceil(cx + rimRx + 1)); x++) {
          const nx = (x + 0.5 - cx) / rimRx, ny = (y + 0.5 - topY) / rimRy;
          const r2 = nx * nx + ny * ny;
          if (r2 <= 1) rimPx.push({ i: y * n + x, nx, ny, rr: Math.sqrt(r2) });
        }
      }

      // Dynamic window weather particles + curling steam wisps
      const weather = Array.from({ length: 14 }, (_, k) => ({
        u: R.range(0, 1), v: R.range(0, 1), sp: R.range(0.6, 1.3), ph: R.range(0, TAU),
      }));
      const steam = [0, 1, 2, 3].map(k => ({ x: cx + (k - 1.5) * w * 0.36, ph: R.range(0, TAU) }));

      let stir = 0, clink = 0, ripple = 0, bendX = 0;
      return (t) => {
        for (const tp of g.input.taps()) {
          const px = tp.x * n, py = tp.y * n;
          if (Math.abs(px - cx) < w * 1.9 && py > topY - 10 * s) {
            stir = 1; clink = 1; ripple = 1;
            bendX = Math.max(-5, Math.min(5, (px - cx) * 0.35));
            for (let k = 0; k < 6; k++) {
              const a = K.hash(k, tapSeq, 37) * TAU;
              addSpark(cx + (px - cx) * 0.3, topY - 1 * s, Math.cos(a) * 0.45 * s, -Math.abs(Math.sin(a)) * 0.5 * s - 0.2 * s, k & 1 ? WHITE : WORLD.sun, 15 + (k & 3) * 2, 0);
            }
          } else if (Math.hypot(px - sideX, py - sideY) < 7 * s) {
            // Tapped pastry -> golden crumbs!
            for (let k = 0; k < 6; k++) {
              const a = K.hash(k, tapSeq, 43) * TAU;
              addSpark(px, py, Math.cos(a) * 0.5 * s, -0.45 * s - K.hash(k, tapSeq, 44) * 0.3, k & 1 ? hx('#f5c973') : hx('#c98c3e'), 16, 1);
            }
          } else {
            // Tapped window / air -> shimmer burst & waft steam!
            bendX = Math.max(-6, Math.min(6, (px - cx) * 0.4));
            stir = Math.max(stir, 0.5);
            for (let k = 0; k < 5; k++) {
              const a = k * TAU / 5 + K.hash(k, tapSeq, 51) * 0.5;
              addSpark(px, py, Math.cos(a) * 0.45 * s, Math.sin(a) * 0.45 * s, WORLD.mote, 14, 0);
            }
          }
          tapSeq++;
        }
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n, py = g.input.y * n;
          stir = Math.min(1, stir + 0.24);
          clink = Math.max(clink, 0.45);
          bendX += ((px - cx) * 0.4 - bendX) * 0.36;
          if (((t * 12) | 0) % 2 === 0) addSpark(px, py, (K.hash(px | 0, py | 0, (t * 12) | 0) - 0.5) * 0.35, -0.3 * s, WORLD.mote, 13, 0);
        } else {
          bendX *= 0.88;
        }
        stir *= 0.93; clink *= 0.86; ripple *= 0.91;

        d.set(staticBg);

        // Dynamic window weather & sunlit motes (clipped cleanly to window/beam)
        if (setting === 'Rainy Window') {
          const dropC = hx('#c8e2f8');
          for (let k = 0; k < weather.length; k++) {
            const wp = weather[k];
            const rx = wx0 + ((wp.u * (wx1 - wx0) - t * 2.5 * wp.sp + (wx1 - wx0) * 8) % Math.max(1, wx1 - wx0));
            const ry = wy0 + ((wp.v * (wy1 - wy0) + t * 9 * wp.sp) % Math.max(1, wy1 - wy0));
            if (inWin(rx | 0, ry | 0)) put(g, rx, ry, dropC);
            if (inWin((rx - 0.5) | 0, (ry + 1) | 0)) put(g, rx - 0.5, ry + 1, mix(WORLD.sky[1], dropC, 0.5));
          }
        } else if (setting === 'Snowy Cabin') {
          const snowC = hx('#f4f9ff');
          for (let k = 0; k < weather.length; k++) {
            const wp = weather[k];
            const rx = wx0 + ((wp.u * (wx1 - wx0) + Math.sin(t * 0.9 + wp.ph) * 2 + (wx1 - wx0) * 4) % Math.max(1, wx1 - wx0));
            const ry = wy0 + ((wp.v * (wy1 - wy0) + t * 2.6 * wp.sp) % Math.max(1, wy1 - wy0));
            if (inWin(rx | 0, ry | 0)) put(g, rx, ry, snowC);
          }
        } else if (setting === 'Bistro Dusk') {
          for (let k = 0; k < 10; k++) {
            const wp = weather[k];
            const rx = (wx0 + wp.u * (wx1 - wx0)) | 0, ry = (wy0 + wp.v * (wy1 - wy0) * 0.65) | 0;
            if (inWin(rx, ry) && Math.sin(t * 2.4 + wp.ph) > 0.1) put(g, rx, ry, hx('#e6efff'));
          }
        } else {
          // Floating sunlit dust motes drifting lazily in the sunbeam
          for (let k = 0; k < 8; k++) {
            const wp = weather[k];
            const my = wy0 + 3 + ((wp.v * (edge - wy0) + t * 0.9 * wp.sp) % Math.max(4, edge - wy0 + 4));
            const mx = wx0 + 3 + wp.u * (wx1 - wx0 - 4) + (my - wy0) * beamDir + Math.sin(t * 1.1 + wp.ph) * 1.4;
            if (mx > 1 && mx < n - 1 && my > 1 && my < frontY && Math.sin(t * 2 + wp.ph) > -0.25) {
              const idx = (my | 0) * n + (mx | 0);
              d[idx] = mix(d[idx], WORLD.mote, 0.72);
            }
          }
        }

        // Café Cat live animation (blinking golden eyes & gently swaying tail!)
        if (catX >= 0) {
          const blink = ((t * 1.5) % 4) > 3.7;
          if (!blink) { put(g, catX + 0.3 * s, catY - 5.2 * s, hx('#ffe27a')); put(g, catX + 1.6 * s, catY - 5.2 * s, hx('#ffe27a')); }
          const tw = Math.sin(t * 2.5 + stir * 4) * 1.4 * s;
          line(g, catX - 2.6 * s, catY - 1.2 * s, catX - 4.4 * s + tw, catY - 3.6 * s, hx('#b06c30'));
        }

        // Cup Rim coffee + crema + animated ripple
        const ripR = ripple > 0.06 ? (1 - ripple) * 0.85 : -1;
        for (let k = 0; k < rimPx.length; k++) {
          const p = rimPx[k];
          if (p.rr > 0.84) { d[p.i] = cupKind === 'Latte Glass' ? hx('#d8ebf5') : cupC[3]; continue; }
          const rip = ripR > 0 && Math.abs(p.rr - ripR) < 0.16;
          const sw = Math.sin(p.nx * 4.5 + t * (1.8 + stir * 6)) > 0.45;
          d[p.i] = rip ? DRINKS.foam : (drink === 'Espresso' || drink === 'Amber Tea') ? (sw ? DRINKS.crema : DRINKS.dark) : (sw ? DRINKS.foam : DRINKS.crema);
        }

        // Sleek animated clinking teaspoon peeking out of the cup (crisp silver + 1-side shadow)
        const spTilt = Math.sin(t * (3 + stir * 11)) * (0.4 + stir * 2.4) * s;
        const sx0 = cx - hSide * w * 0.36 + spTilt;
        const sy0 = topY - 4.8 * s + Math.abs(spTilt) * 0.25;
        const sx1 = cx + hSide * w * 0.06 - spTilt * 0.25;
        const sy1 = topY + 0.3 * s;
        line(g, sx0 + hSide, sy0, sx1 + hSide, sy1, WORLD.ink);
        line(g, sx0, sy0, sx1, sy1, clink > 0.3 ? WHITE : hx('#d8e2ec'));
        put(g, sx0, sy0, WHITE);
        put(g, sx0 - hSide, sy0, hx('#9aa6b5'));
        if (clink > 0.35) {
          put(g, sx0 - hSide * 2 * s, sy0 - 1.5 * s, WORLD.sun);
          put(g, sx0, sy0 - 2.2 * s, WHITE);
        }

        // Lush curling morning steam wisps (respond smoothly to drag wind & tap puffs!)
        for (let si = 0; si < steam.length; si++) {
          const st = steam[si];
          const maxK = stir > 0.15 ? 14 : 11;
          for (let k = 0; k < maxK; k++) {
            const fy = topY - 1.5 - k * 1.25 * s;
            if (fy < 1) break;
            const prog = k / maxK;
            const fx = st.x + Math.sin(t * 1.55 + st.ph + k * 0.46) * (0.9 + k * 0.2) * s + bendX * prog;
            const ix = fx | 0, iy = fy | 0;
            if (ix < 1 || ix >= n - 1 || iy < 1 || iy >= n - 1) continue;
            if (K.hash(k, (t * 5 + si) | 0, 79) < prog * 0.46) continue;
            const idx = iy * n + ix;
            d[idx] = mix(d[idx], WORLD.steam, 0.78 - prog * 0.46);
          }
        }
        stepSparks(g, t, bendX);

        // Rare Find overlays (Window Side view)
        if (rf.tier === 1) {
          // Rare · Gold Rim: gilded cup lip, warm gold gleam on rim & golden sparkles in steam
          for (let dx = -Math.round(rimRx); dx <= Math.round(rimRx); dx++) {
            const gx = cx + dx;
            const gy = Math.round(topY + Math.sqrt(Math.max(0, 1 - (dx / (rimRx + 0.5)) ** 2)) * rimRy);
            put(g, gx, gy, Math.abs(dx) < 2 ? MC_GOLD_HI : dx < 0 ? MC_GOLD : MC_GOLD_DK);
          }
          // Animated specular star glint traveling along gilded rim
          const glX = cx + Math.sin(t * 1.8) * rimRx * 0.72;
          const glY = topY + rimRy * 0.6;
          put(g, glX, glY, MC_GOLD_HI);
          if (((t * 4) | 0) & 1) {
            put(g, glX - 1, glY, MC_GOLD); put(g, glX + 1, glY, MC_GOLD);
            put(g, glX, glY - 1, MC_GOLD); put(g, glX, glY + 1, MC_GOLD);
          }
          // Golden sparkle specks dancing in the rising steam
          for (let k = 0; k < 3; k++) {
            const sy = topY - 3 * s - ((t * 5 + k * 4.5) % (10 * s));
            const sx = cx + Math.sin(t * 2.2 + k * 2.1) * w * 0.5;
            if (sy > 2) put(g, sx, sy, k === 0 ? MC_GOLD_HI : MC_GOLD);
          }
        } else if (rf.tier === 2) {
          // Secret · Table Mouse: tiny adorable mouse perched on tabletop opposite the side pastry!
          const onLeft = sideX > n * 0.5;
          const mx = Math.round(onLeft ? n * 0.14 : n * 0.86);
          const my = Math.round(base - 0.5 * s);
          const dir = onLeft ? 1 : -1;
          const earHop = ((t * 2.8) | 0) % 5 === 0 ? 1 : 0;
          const blink = ((t * 1.2) % 4) > 3.7;
          // Curled tail wagging gently along tabletop
          for (let q = 1; q <= 4; q++) put(g, mx - dir * (2 + q), my + Math.round(Math.sin(t * 3.5 + q) * 0.8), MC_MS_PINK);
          // Plump mouse silhouette with crisp outline hint
          K.ell(g, mx, my, 2.5 * s, 1.9 * s, (x, y, nx, ny) => ny < -0.3 ? MC_MS_HI : ny > 0.35 ? MC_MS_DK : MC_MS_BODY);
          // Cute round ears
          put(g, mx - dir * Math.round(0.4 * s), my - Math.round(2.3 * s) - earHop, MC_MS_BODY);
          put(g, mx + dir * Math.round(0.9 * s), my - Math.round(2.4 * s), MC_MS_PINK);
          // Snout + nose + bright eye
          put(g, mx + dir * Math.round(2.7 * s), my - Math.round(0.3 * s), MC_MS_HI);
          put(g, mx + dir * Math.round(3.3 * s), my - earHop, MC_MS_PINK);
          if (!blink) put(g, mx + dir * Math.round(1.5 * s), my - Math.round(0.8 * s), WORLD.ink);
        }
      };
    },
  });

  add({
    name: 'Desk at Night', seed: 3, sizes: [40, 50], fps: 12,
    interactive: 'Click the lamp to switch it off and on.',
    recipe: 'A desk in a dark room. A lamp throws a hard-edged pool of light onto the paper, where a pen writes line after line; books, a mug and a plant sit at the edge of the light, and a window shows the night. Click the lamp to switch it.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), edge = Math.round(n * 0.56);
      const warm = R.pick(['#ffd27a', '#fff1c9', '#9fe7ff', '#ffb36b', '#c4ffb0']), lampC = T5(R.pick(['#2f5f9e', '#c23b3b', '#2e9c7a', '#1d1d24', '#e0b030', '#e889b5']));
      const wall = hx(R.pick(['#141826', '#1b1424', '#10201c', '#201812'])), deskC = hx(R.pick(['#5a3420', '#3a2a22', '#24303c', '#4a3a28'])), ink = hx('#05060a');
      const right = R.bool(), lampX = right ? n * 0.78 : n * 0.22, paperX = n * 0.5 + (right ? -3 : 3) * s, paperY = edge + (n - edge) * 0.45, pw = 9 * s, ph = 5.5 * s;
      const win = { x: right ? n * 0.08 : n * 0.58, y: n * 0.08, w: n * 0.34, h: n * 0.3 }, moon = R.bool(0.7), city = R.bool(0.5);
      const books = Array.from({ length: R.int(3, 6) }, () => ({ w: R.int(2, 3) * s, h: R.int(7, 12) * s, c: T5(R.pick(['#c23b3b', '#2f6db5', '#e0b030', '#2e9c7a', '#7b4fb0', '#e8e0d0'])) }));
      const stars = Array.from({ length: 12 }, () => [R.range(0, 1), R.range(0, 1)]);
      let on = true, line0 = 0;
      T(g, 'Lamp', ['Blue', 'Red', 'Green', 'Black', 'Brass', 'Pink'][['#2f5f9e', '#c23b3b', '#2e9c7a', '#1d1d24', '#e0b030', '#e889b5'].map(hx).indexOf(lampC[2])]);
      T(g, 'Bulb', { '#ffd27a': 'Warm', '#fff1c9': 'White', '#9fe7ff': 'Cool', '#ffb36b': 'Amber', '#c4ffb0': 'Green' }[warm]);
      T(g, 'Books', books.length);
      // new traits: the weather in the window, and what else is on the desk
      const lampK = T(g, 'Lamp Type', alt(g, 'Anglepoise', [['Anglepoise', 3], ['Banker', 1.2], ['Candle', 1]]));
      const wx = T(g, 'Outside', alt(g, moon ? 'Moonlit' : 'Starry', [[moon ? 'Moonlit' : 'Starry', 3], ['Rain', 1], ['Snow', 1], ['Aurora', 0.5]])), extra = T(g, 'Desk', alt(g, 'Tidy', [['Tidy', 3], ['Plant', 1], ['Cat', 0.7], ['Globe', 0.8]]));
      return (t) => {
        for (const tp of g.input.taps()) if (Math.abs(tp.x * n - lampX) < 7 * s && tp.y * n < edge + 2 * s) on = !on;
        const k = on ? 1 : 0;
        // room
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = y < edge ? wall : y === edge ? shade(deskC, 1.3) : deskC;
        // window
        rect(g, win.x - 1, win.y - 1, win.w + 2, win.h + 2, ink);
        rect(g, win.x, win.y, win.w, win.h, hx('#0b1a3a'));
        for (const [a, b] of stars) if (K.hash(a * 99, b * 99, t * 2 | 0) > 0.15) put(g, win.x + a * win.w, win.y + b * win.h * 0.7, hx('#cfe0ff'));
        if (moon) { K.ell(g, win.x + win.w * 0.7, win.y + win.h * 0.3, 2.2 * s, 2.2 * s, hx('#f4f0d8')); K.ell(g, win.x + win.w * 0.7 + 1.2 * s, win.y + win.h * 0.3 - 0.5 * s, 2 * s, 2 * s, hx('#0b1a3a')); }
        if (city) for (let x = 0; x < win.w; x += 2) { const bh = (K.hash(x, 7) * win.h * 0.5) | 0; rect(g, win.x + x, win.y + win.h - bh, 2, bh, hx('#131c30')); if (K.hash(x, 9, t | 0) > 0.6) put(g, win.x + x, win.y + win.h - bh + 2, hx('#ffd27a')); }
        // the weather in the window
        if (wx === 'Rain') for (let k = 0; k < 14; k++) { const x0 = win.x + K.hash(k, 3) * win.w, y0 = win.y + ((K.hash(k, 4) * win.h + t * 9) % win.h); for (let q = 0; q < 2; q++) if (y0 + q < win.y + win.h) put(g, x0 - q * 0.5, y0 + q, hx('#5a7ab0')); }
        else if (wx === 'Snow') for (let k = 0; k < 16; k++) put(g, win.x + ((K.hash(k, 3) * win.w + Math.sin(t * 0.8 + k) * 1.2) % win.w), win.y + ((K.hash(k, 4) * win.h + t * 2.2) % win.h), hx('#e8eef8'));
        else if (wx === 'Aurora') for (let x = 0; x < win.w; x++) { const y0 = win.y + win.h * (0.22 + 0.1 * Math.sin(x * 0.4 + t * 0.3)); for (let q = 0; q < 3 * s; q++) put(g, win.x + x, y0 + q, mix(hx('#0b1a3a'), hx(q < s ? '#8affb0' : '#3ab08a'), 0.75 - q / (6 * s))); }
        rect(g, win.x + win.w / 2 - 0.5, win.y, 1, win.h, ink); rect(g, win.x, win.y + win.h / 2, win.w, 1, ink);
        // the pool of light: stepped, hard-edged rings on wall and desk
        if (on) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dx = (x + 0.5 - paperX) / (n * 0.48), dy = (y + 0.5 - paperY) / (n * 0.3), r = Math.hypot(dx, dy);
          if (r < 1) { const i = y * n + x; d[i] = mix(d[i], hx(warm), r < 0.4 ? 0.5 : r < 0.7 ? 0.3 : 0.14); }
        }
        // books at the back
        let bx = right ? n * 0.06 : n * 0.68;
        for (const b of books) { rect(Lr, bx, edge - b.h + 2, b.w, b.h, b.c[on ? 2 : 1]); rect(Lr, bx, edge - b.h + 4, b.w, 1, b.c[4]); bx += b.w + 0.01; K.commit(g, Lr, ink); }
        // paper, writing, pen
        rect(Lr, paperX - pw / 2, paperY - ph / 2, pw, ph, on ? hx('#f6f1e4') : hx('#6c6a64')); K.commit(g, Lr, ink);
        const per = 9, step = (t * 6 | 0), lines = Math.max(1, Math.floor(ph / 2) - 1), cur = (step / per | 0) % (lines + 2);
        if (cur === 0) line0 = (line0 + 1) % 100;
        let px = paperX - pw / 2 + 1, py = paperY - ph / 2 + 1;
        for (let l = 0; l < lines; l++) {
          const len = l < cur ? pw - 2 : l === cur ? (step % per) / per * (pw - 2) : 0;
          for (let x = 0; x < len; x++) if (K.hash(x, l, line0) > 0.25) put(g, paperX - pw / 2 + 1 + x, paperY - ph / 2 + 1 + l * 2, hx('#2a3a6a'));
          if (l === cur) { px = paperX - pw / 2 + 1 + len; py = paperY - ph / 2 + 1 + l * 2; }
        }
        K.thick(Lr, px, py, px + 3 * s, py - 3 * s, 1, hx('#d23b3b')); put(Lr, px, py, hx('#e0b030')); K.commit(g, Lr, ink);
        // the extra thing on the desk: a plant or a globe at the back, a sleeping cat at the front
        { const ex = right ? n * 0.36 : n * 0.64, dim = c => on ? c : shade(c, 0.55);
          if (extra === 'Plant') { rect(Lr, ex - 1.5 * s, edge - 2 * s, 3 * s, 3 * s, dim(hx('#c0603a'))); for (let k = 0; k < 4; k++) K.ell(Lr, ex + (k - 1.5) * 1.3 * s, edge - 4 * s - (k % 2) * 1.5 * s, 1.1 * s, 2 * s, dim(hx(k & 1 ? '#3f8a2a' : '#5cae3a'))); K.commit(g, Lr, ink); }
          if (extra === 'Globe') { K.ell(Lr, ex, edge - 4 * s, 2.6 * s, 2.6 * s, (x, y) => dim(K.hash(x >> 1, y >> 1, 3) < 0.4 ? hx('#5cae3a') : hx('#3a7ad8'))); rect(Lr, ex - 0.5, edge - 1.5 * s, 1, 1.5 * s, dim(hx('#c9a227'))); rect(Lr, ex - 1.5 * s, edge, 3 * s, 1, dim(hx('#c9a227'))); K.commit(g, Lr, ink); }
          if (extra === 'Cat') { const cx2 = right ? n * 0.28 : n * 0.72, cy2 = n - 3 * s, breathe = Math.sin(t * 2) > 0.3 ? 0.3 : 0; K.ell(Lr, cx2, cy2, 4 * s, (1.7 + breathe) * s, dim(hx('#3a3a44'))); K.ell(Lr, cx2 + (right ? -3.4 : 3.4) * s, cy2 - 0.6 * s, 1.6 * s, 1.4 * s, dim(hx('#3a3a44'))); put(Lr, cx2 + (right ? -4.2 : 4.2) * s, cy2 - 2 * s, dim(hx('#3a3a44'))); put(Lr, cx2 + (right ? -2.8 : 2.8) * s, cy2 - 2 * s, dim(hx('#3a3a44'))); K.commit(g, Lr, ink); }
        }
        // mug
        const mx = right ? n * 0.2 : n * 0.8;
        K.lathe(Lr, mx, edge + 1, edge + 6 * s, () => 2.2 * s, K.tones(hx('#e8e4da')).map(c => on ? c : shade(c, 0.55)), right ? 0.6 : -0.6);
        K.ell(Lr, mx + (right ? -2.8 : 2.8) * s, edge + 3.5 * s, 1.2 * s, 1.5 * s, (x, y, nx, ny) => nx * nx + ny * ny > 0.3 ? hx(on ? '#d0ccc2' : '#6e6c66') : 0);
        K.commit(g, Lr, ink);
        // the lamp: base, two arm segments, the shade, the bulb
        const bxL = lampX, by = edge + 2 * s, ex = lampX + (right ? -5 : 5) * s, ey = edge - 9 * s, hx2 = ex + (right ? -4 : 4) * s, hy = edge - 6 * s;
        if (lampK === 'Banker') {
          // a banker's lamp: a brass stem and a long half-round glass shade
          K.ell(Lr, bxL, by, 3.5 * s, 1.3 * s, hx('#a8861a')); rect(Lr, bxL - 0.5, edge - 6 * s, Math.max(1, s), 7 * s, hx('#c9a227'));
          K.ell(Lr, bxL, edge - 6 * s, 5 * s, 2.2 * s, (x, y, nx, ny) => ny > 0.1 ? 0 : ny < -0.5 ? lampC[3] : lampC[2]);
        } else if (lampK === 'Candle') {
          // a candle in a brass stick
          K.ell(Lr, bxL, by, 3 * s, 1.1 * s, hx('#c9a227')); rect(Lr, bxL - 0.5 * s, edge - 2 * s, s, 3 * s, hx('#c9a227')); rect(Lr, bxL - s, edge - 8 * s, 2 * s, 6 * s, hx('#f2ece0')); rect(Lr, bxL - s, edge - 8 * s, Math.max(1, s), 6 * s, hx('#d8d0c0'));
        } else {
          K.ell(Lr, bxL, by, 3.5 * s, 1.3 * s, lampC[1]);
          K.thick(Lr, bxL, by, ex, ey, Math.max(1, s | 0), lampC[2]); K.thick(Lr, ex, ey, hx2, hy, Math.max(1, s | 0), lampC[2]);
          K.ell(Lr, hx2, hy, 3.4 * s, 2.4 * s, (x, y, nx, ny) => ny > 0.35 ? 0 : ny < -0.4 ? lampC[3] : lampC[2]);
        }
        K.commit(g, Lr, ink);
        if (on && lampK === 'Anglepoise') { rect(g, hx2 - 1.5 * s, hy + 0.6 * s, 3 * s, 1, hx(warm)); K.glow(g, hx2, hy + s, 3 * s, hx(warm), 2, 0.5); }
        if (on && lampK === 'Banker') { rect(g, bxL - 3 * s, edge - 5.6 * s, 6 * s, 1, hx(warm)); K.glow(g, bxL, edge - 4.5 * s, 4 * s, hx(warm), 2, 0.45); }
        if (on && lampK === 'Candle') { const fy = edge - 8 * s, fl = (t * 8 | 0) & 1; K.glow(g, bxL, fy - 2 * s, 5 * s, hx(warm), 3, 0.4); rect(g, bxL - 0.5 * s, fy - 3 * s + fl, Math.max(1, s), 3 * s - fl, hx('#ffb02a')); put(g, bxL, fy - 2 * s, hx('#fff4c0')); }
      };
    },
  });

  add({
    name: 'Bottles', seed: 1, sizes: [40, 50], fps: 12,
    recipe: 'Coloured glass bottles on a window sill against the sky. The glass tints whatever is behind it, a bright stripe runs down each lit side, and each one lays a coloured pool on the sill. The sky outside goes round from morning to night.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), sill = Math.round(n * R.range(0.68, 0.76)), ink = hx('#151320');
      const SH = {
        wine: v => v < 0.35 ? 1.1 + v * 0.6 : 3.2, flask: v => v < 0.4 ? 1.2 : 1.2 + (v - 0.4) * 6.5, jar: v => v < 0.12 ? 2.8 : 3.4, potion: v => v < 0.3 ? 1 : 3.6 * Math.sin(Math.min(1, (v - 0.3) / 0.7 * 1.6) * Math.PI * 0.62 + 0.3),
        vase: v => 1.6 + 2 * Math.sin(v * Math.PI * 0.95), cola: v => v < 0.3 ? 1.1 + v * 3 : 2.2 + 0.4 * Math.sin(v * 9), carafe: v => v < 0.25 ? 1.3 : 1.3 + (v - 0.25) * 5,
      };
      const GLASS = ['#3fb4d8', '#2e9c5a', '#d8483a', '#e0b030', '#7b4fb0', '#e889b5', '#2f6db5', '#a8e0d0', '#f08a2a'];
      const m = R.int(3, 6), gap = n / (m + 0.5), bottles = Array.from({ length: m }, (_, k) => ({ x: gap * (k + 0.75) + R.range(-1, 1) * s, h: R.range(0.3, 0.52) * n, prof: SH[R.pick(Object.keys(SH))], c: hx(R.pick(GLASS)), sc: R.range(0.85, 1.25) * s }));
      const SKIES = [['#7ec8f0', '#a8dcf5', '#d6efff'], ['#ff9a6b', '#ffc48a', '#ffe0a8'], ['#1c2550', '#3b3f80', '#7a5aa0'], ['#5aa0d0', '#9ac8e0', '#e6f0f0'], ['#2b2f3a', '#46505e', '#6c7684']];
      const wall = hx(R.pick(['#e8dcc0', '#2a2f4a', '#3a2a24', '#d0d8d0'])), sillC = T5(R.pick(['#f2efe6', '#9a6440', '#6a7a8a'])), frameC = hx(R.pick(['#f2efe6', '#2a2a30', '#5a7a5a']));
      const wx0 = n * 0.06, wx1 = n * 0.94, wy0 = n * 0.06;
      T(g, 'Bottles', m); T(g, 'Sill', ['White', 'Oak', 'Slate'][['#f2efe6', '#9a6440', '#6a7a8a'].map(hx).indexOf(sillC[2])]); T(g, 'Wall', ['Cream', 'Navy', 'Brown', 'Sage'][['#e8dcc0', '#2a2f4a', '#3a2a24', '#d0d8d0'].map(hx).indexOf(wall)]);
      // new traits: how the bottles stand, what is in them, and the view behind
      const arr = T(g, 'Arrangement', alt(g, 'Row', [['Row', 3], ['Huddle', 1], ['Tall and Short', 1]])), fill = T(g, 'Contents', alt(g, 'Empty', [['Empty', 3], ['Flowers', 1], ['Messages', 0.7]])), view = T(g, 'View', alt(g, 'Hills', [['Hills', 3], ['Sea', 1], ['Town', 1]]));
      const hourOff = { Morning: 0, Sunset: 0.2, Night: 0.4, Noon: 0.6, Rain: 0.8 }[T(g, 'Opens At', alt(g, 'Morning', [['Morning', 2], ['Sunset', 1], ['Night', 1], ['Noon', 1], ['Rain', 1]]))];
      if (arr === 'Huddle') bottles.forEach((b, k) => { b.x = n / 2 + (k - (m - 1) / 2) * gap * 0.62; });
      if (arr === 'Tall and Short') bottles.forEach((b, k) => { b.h = Math.min(0.56 * n, b.h * (k % 2 ? 0.7 : 1.2)); });
      const BLOOM = K.spr(['.p.', 'pyp', '.p.']), bloomC = [hx('#e8322a'), hx('#f2c230'), hx('#e889b5'), hx('#ffffff')];
      return (t) => {
        const ph = (t * 0.02 + hourOff) % 1, sky = SKIES[Math.floor(ph * SKIES.length)].map(hx);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = wall;
        K.bands(g, wy0, sill, sky.slice().reverse());
        // hills or roofs on the horizon
        for (let x = 0; x < n; x++) {
          if (view === 'Sea') { const hh = Math.round(6 * s); rect(g, x, sill - hh, 1, hh, mix(sky[0], hx('#1a4a7a'), 0.6)); if ((x + (t * 2 | 0)) % 6 < 2) put(g, x, sill - hh + 1 + (x % 3), mix(sky[2], WHITE, 0.4)); continue; }
          const hh = view === 'Town' ? Math.round((4 + 6 * K.hash(x >> 2, 7) + ((x >> 2) % 3 === 0 ? 3 : 0)) * s) : (Math.sin(x * 0.21) * 2 + Math.sin(x * 0.07 + 1) * 3 + 5) * s;
          rect(g, x, sill - hh, 1, hh, mix(sky[0], ink, 0.55));
          if (view === 'Town' && (x & 1) && K.hash(x, 9) > 0.7 && hh > 4 * s) put(g, x, sill - hh + 2 * s, ph > 0.4 ? hx('#ffd27a') : mix(sky[0], ink, 0.4));
        }
        // the window frame
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (x < wx0 || x >= wx1 || y < wy0) d[y * n + x] = wall;
        rect(g, wx0 - s, wy0 - s, s, sill - wy0 + s, frameC); rect(g, wx1, wy0 - s, s, sill - wy0 + s, frameC); rect(g, wx0 - s, wy0 - s, wx1 - wx0 + 2 * s, s, frameC); rect(g, n / 2 - s / 2, wy0, s, sill - wy0, frameC);
        // the sill
        rect(g, 0, sill, n, n - sill, sillC[2]); rect(g, 0, sill, n, Math.max(1, s), sillC[3]); rect(g, 0, n - 2 * s, n, 2 * s, sillC[1]);
        const sunX = Math.sin(t * 0.05) * 6 * s;
        for (const b of bottles) {
          const y0 = sill - b.h, hgt = b.h;
          // coloured pool of light on the sill, thrown away from the sun
          for (let y = sill + 1; y < sill + 5 * s && y < n; y++) for (let x = Math.round(b.x - 3 * b.sc + sunX * (y - sill) / (5 * s)); x < b.x + 3 * b.sc + sunX * (y - sill) / (5 * s); x++) if (x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], b.c, 0.45);
          for (let y = Math.round(y0); y < sill; y++) {
            const v = (y - y0) / hgt, r = b.prof(v) * b.sc;
            for (let x = Math.round(b.x - r); x < b.x + r; x++) {
              if (x < 0 || x >= n) continue;
              const nx = (x + 0.5 - b.x) / r, i = y * n + x;
              let c = mix(d[i], b.c, 0.5 + 0.35 * nx * nx);
              if (nx > -0.65 && nx < -0.35 && v > 0.1 && v < 0.92) c = mix(c, WHITE, 0.65);
              Lr.d[i] = c;
            }
          }
          if (fill === 'Flowers') { const bi = bottles.indexOf(b); line(Lr, b.x, y0, b.x + (bi % 2 ? 1 : -1), y0 - 5 * s, hx('#3f8a2a')); K.blit(Lr, BLOOM, b.x + (bi % 2 ? 1 : -1) - 1, y0 - 5 * s - 2, { p: bloomC[bi % 4], y: hx('#f2c230') }, false, 1); }
          else rect(Lr, b.x - b.prof(0) * b.sc, y0 - 1, b.prof(0) * b.sc * 2, 1.5 * s, hx('#8a6a4a'));
          if (fill === 'Messages' && bottles.indexOf(b) % 2 === 0) rect(Lr, b.x - 0.5, y0 + b.h * 0.45, 1.5, b.h * 0.35, mix(Lr.d[Math.round(y0 + b.h * 0.6) * n + Math.round(b.x)] || WHITE, hx('#f2e8c8'), 0.7));
          K.commit(g, Lr, ink);
        }
      };
    },
  });

  add({
    name: 'Vase', seed: 2, sizes: [40, 50], fps: 12,
    recipe: 'A bunch of flowers in a patterned vase, big in the frame: daisies, tulips, roses, poppies, lavender and cornflowers on nodding stems, every flower a crisp little sprite. Now and then a petal falls to the table.',
    make(R, U, g) {
      const { n, d } = g, rm = R.pick(ROOMS), s = n / 40, edge = Math.round(n * R.range(0.66, 0.74)), bg = room(n, R, edge, rm), Lr = K.layer(n);
      const vC = T5(R.pick(['#f2efe6', '#2f6db5', '#c23b3b', '#2e9c7a', '#e0b030', '#1d1d24', '#e889b5', '#7b4fb0'])), patC = hx(R.pick(['#1b2a4a', '#ffffff', '#f2d36b', '#c23b3b']));
      const shape = R.pick(['round', 'tall', 'urn', 'bottle']), pat = R.pick(['band', 'stripes', 'zigzag', 'dots', 'none']);
      T(g, 'Room', rm.nm); T(g, 'Vase', CAP(shape)); T(g, 'Glaze', CAP(pat));
      const prof = { round: v => 6 * Math.sin(0.25 + v * 2.6) + 1, tall: v => 3 + v * 2.2, urn: v => v < 0.2 ? 4.5 - v * 6 : 3 + 3.5 * Math.sin((v - 0.2) / 0.8 * Math.PI), bottle: v => v < 0.35 ? 1.8 : 1.8 + Math.min(1, (v - 0.35) * 3) * 4 }[shape];
      const cx = n / 2, vb = edge + (n - edge) * 0.55, vh = n * R.range(0.28, 0.36), vt = vb - vh;
      const FL = {
        daisy: { spr: K.spr(['.w.w.', 'wwyww', '.wyw.', 'ww.ww']), map: c => ({ w: hx('#ffffff'), y: hx('#f2c230') }) },
        tulip: { spr: K.spr(['p.p.p', 'ppppp', 'ppPpp', '.pPp.']), map: c => ({ p: c, P: shade(c, 0.7) }) },
        rose: { spr: K.spr(['.ppp.', 'pPpPp', 'ppPpp', '.ppp.']), map: c => ({ p: c, P: shade(c, 0.62) }) },
        poppy: { spr: K.spr(['.ppp.', 'ppppp', 'ppkpp', 'ppppp', '.ppp.']), map: c => ({ p: hx('#e8322a'), k: hx('#1a1018') }) },
        lavender: { spr: K.spr(['.p.', 'ppp', '.p.', 'ppp', '.p.', 'ppp']), map: c => ({ p: hx('#9a7ad8') }) },
        corn: { spr: K.spr(['b.b.b', '.bbb.', 'bbkbb', '.bbb.', 'b.b.b']), map: c => ({ b: hx('#3a6ad8'), k: hx('#1a1a40') }) },
        sun: { spr: K.spr(['.yyy.', 'yybyy', 'ybbby', 'yybyy', '.yyy.']), map: c => ({ y: hx('#f2c230'), b: hx('#5a3418') }) },
      };
      const kinds = R.shuffle(Object.keys(FL)).slice(0, R.int(2, 4));
      const flowers = Array.from({ length: R.int(7, 12) }, (_, k) => {
        const kind = R.pick(kinds), a = R.range(-1.05, 1.05), len = R.range(0.55, 1) * n * 0.42;
        return { kind, a, len, c: hx(R.pick(['#e8322a', '#f2c230', '#e889b5', '#ffffff', '#ff7a3a', '#c23b9a'])), ph: R.range(0, TAU), leaf: R.bool(0.6) };
      }).sort((a, b) => a.len - b.len);
      const petals = [];
      T(g, 'Flowers', kinds.map(k => ({ daisy: 'Daisies', tulip: 'Tulips', rose: 'Roses', poppy: 'Poppies', lavender: 'Lavender', corn: 'Cornflowers', sun: 'Sunflowers' }[k])).slice(0, 2).join(' and ')); T(g, 'Stems', flowers.length);
      return (t) => {
        d.set(bg);
        shadow(g, bg, cx + 3 * s, vb + 0.5, 8 * s, 1.6 * s);
        // stems and flowers behind the vase mouth
        for (const f of flowers) {
          const sway = Math.sin(t * 0.8 + f.ph) * 0.05, a = f.a * 0.62 + sway, hx2 = cx + Math.sin(a) * f.len, hy = vt - Math.cos(a) * f.len;
          const mx = cx + Math.sin(a * 0.5) * f.len * 0.5, my = vt - Math.cos(a * 0.4) * f.len * 0.55;
          line(Lr, cx, vt + 2, mx, my, hx('#3f8a2a')); line(Lr, mx, my, hx2, hy, hx('#3f8a2a'));
          if (f.leaf) K.ell(Lr, mx + (f.a > 0 ? 1.5 : -1.5) * s, my + 1, 1.8 * s, 0.9 * s, hx('#5cae3a'));
          const fl = FL[f.kind];
          K.blit(Lr, fl.spr, hx2 - fl.spr.w * Math.max(1, s | 0) / 2, hy - fl.spr.h * Math.max(1, s | 0) / 2, fl.map(f.c), false, Math.max(1, s | 0));
          K.commit(g, Lr, rm.ink);
          if (R() < 0.004 && petals.length < 6) petals.push({ x: hx2, y: hy, c: f.kind === 'daisy' ? WHITE : f.kind === 'poppy' ? hx('#e8322a') : f.c, vx: R.range(-0.2, 0.2) });
        }
        // the vase
        K.lathe(Lr, cx, vt, vb, v => prof(v) * s, vC, -0.6);
        if (pat !== 'none') for (let y = Math.round(vt); y < vb; y++) {
          const v = (y - vt) / vh, r = prof(v) * s;
          for (let x = Math.round(cx - r); x < cx + r; x++) {
            const u = x - Math.round(cx - r);
            const on = pat === 'band' ? (v > 0.42 && v < 0.5) || (v > 0.56 && v < 0.6) : pat === 'stripes' ? u % 3 === 0 && v > 0.15 : pat === 'zigzag' ? Math.abs(((u + 0) % 4) - 2) === Math.round((v * vh) % 4 / 2) && v > 0.3 && v < 0.7 : (u % 3 === 1 && (y - Math.round(vt)) % 3 === 1);
            if (on) Lr.d[y * n + x] = x < cx ? patC : shade(patC, 0.72);
          }
        }
        K.commit(g, Lr, rm.ink);
        for (let k = petals.length - 1; k >= 0; k--) {
          const p = petals[k]; p.y += 0.35 * s; p.x += p.vx + Math.sin(t * 3 + k) * 0.15;
          if (p.y > edge + (n - edge) * 0.7) { p.vx = 0; p.life = (p.life || 60) - 1; if (p.life <= 0) petals.splice(k, 1); }
          put(g, p.x, p.y, p.c);
        }
      };
    },
  });

  add({
    name: 'Breakfast', seed: 3, sizes: [40, 50], fps: 12,
    interactive: 'Click the food to take a bite.',
    recipe: 'Breakfast from above, filling the table: eggs and toast, a stack of pancakes, a croissant with jam or a bowl of yoghurt and fruit, with coffee, juice and cutlery, on wood or a checked cloth. Click the food to take a bite out of it.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), ink = hx('#1a120e');
      const wood = R.bool(0.55), woodC = T5(R.pick(['#9a6440', '#c08a50', '#6a4228'])), clothA = hx(R.pick(['#e8e4da', '#ffffff'])), clothB = hx(R.pick(['#c23b3b', '#2f6db5', '#2e9c7a', '#e0b030']));
      const menu = R.pick(['eggs', 'pancakes', 'croissant', 'yoghurt', 'english']), plateC = T5(R.pick(['#f4f2ec', '#e6eef4', '#2a3a5a', '#f2e0b8']));
      const bg = new Uint32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = wood ? (y % (5 * s | 0 || 5) === 0 ? woodC[1] : K.hash(x >> 2, y, 5) < 0.08 ? woodC[1] : woodC[2]) : ((((x / (3 * s)) | 0) + ((y / (3 * s)) | 0)) & 1 ? mix(clothA, clothB, 0.5) : (((x / (3 * s)) | 0) & 1) && (((y / (3 * s)) | 0) & 1) ? clothB : clothA);
      const pcx = n * 0.46, pcy = n * 0.52, pr = n * 0.3, bites = [];
      // new traits: one more thing on the table, and the light
      const side = T(g, 'Also', alt(g, 'Nothing', [['Nothing', 3], ['Newspaper', 1], ['Flowers', 1], ['Jam Jar', 1]])), sun = T(g, 'Light', alt(g, 'Soft', [['Soft', 3], ['Sunbeam', 1]]));
      T(g, 'Menu', { eggs: 'Fried Eggs', pancakes: 'Pancakes', croissant: 'Croissant', yoghurt: 'Yoghurt', english: 'Full English' }[menu]); T(g, 'Table', wood ? 'Wood' : 'Checked Cloth'); T(g, 'Plate', ['White', 'Pale Blue', 'Navy', 'Cream'][['#f4f2ec', '#e6eef4', '#2a3a5a', '#f2e0b8'].map(hx).indexOf(plateC[2])]);
      const food = (x, y) => {
        for (const b of bites) if (Math.hypot(x + 0.5 - b[0], y + 0.5 - b[1]) < b[2]) return false;
        return true;
      };
      return (t) => {
        for (const tp of g.input.taps()) if (Math.hypot(tp.x * n - pcx, tp.y * n - pcy) < pr * 0.85) bites.push([tp.x * n, tp.y * n, R.range(2.2, 3.2) * s]);
        if (bites.length > 40) bites.splice(0, bites.length);
        // after a while, a fresh plate
        if (!g.input.down && (t % 40) < 0.1) bites.length = 0;
        d.set(bg);
        // cup of coffee, juice, cutlery
        const ccx = n * 0.84, ccy = n * 0.2;
        shadow(g, bg, ccx + 1.5 * s, ccy + 1.5 * s, 5.4 * s, 5.4 * s, 0.75);
        K.ell(Lr, ccx, ccy, 5 * s, 5 * s, hx('#f2efe6')); K.commit(g, Lr, ink);
        K.ell(Lr, ccx, ccy, 3.5 * s, 3.5 * s, (x, y, nx, ny) => nx * nx + ny * ny > 0.7 ? hx('#b07a46') : hx('#3a1e10')); K.ell(Lr, ccx + 5.4 * s, ccy, 1.4 * s, 1 * s, hx('#f2efe6')); K.commit(g, Lr, ink);
        const jx = n * 0.13, jy = n * 0.16;
        K.ell(Lr, jx, jy, 3.6 * s, 3.6 * s, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? hx('#dfe8ee') : (nx < -0.2 && ny < -0.2) ? hx('#ffd27a') : hx('#f59a1a')); K.commit(g, Lr, ink);
        rect(Lr, n * 0.84, n * 0.42, 1.2 * s, n * 0.4, hx('#c9ced6')); K.ell(Lr, n * 0.84 + 0.6 * s, n * 0.42, 1.8 * s, 2.6 * s, hx('#c9ced6')); K.commit(g, Lr, ink);
        rect(Lr, n * 0.08, n * 0.38, 1.2 * s, n * 0.44, hx('#c9ced6')); for (let k = 0; k < 3; k++) rect(Lr, n * 0.08 - 1 + k, n * 0.38 - 3 * s, 0.6, 3 * s, hx('#c9ced6')); K.commit(g, Lr, ink);
        // plate
        shadow(g, bg, pcx + 2 * s, pcy + 2 * s, pr * 1.02, pr * 1.02, 0.75);
        K.ell(Lr, pcx, pcy, pr, pr, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.8 ? plateC[2] : r > 0.72 ? plateC[1] : plateC[3]; }); K.commit(g, Lr, ink);
        const F = (cx, cy, rx, ry, fn) => K.ell(Lr, cx, cy, rx, ry, (x, y, nx, ny) => food(x, y) ? (typeof fn === 'function' ? fn(x, y, nx, ny) : fn) : 0);
        if (menu === 'eggs' || menu === 'english') {
          for (const [ox, oy] of menu === 'eggs' ? [[-0.35, -0.2], [0.05, 0.3]] : [[-0.4, -0.3]]) {
            F(pcx + ox * pr, pcy + oy * pr, 6 * s, 5 * s, (x, y, nx, ny) => K.hash(x, y, 2) < 0.04 ? hx('#e8d8b0') : WHITE);
            F(pcx + ox * pr + 0.5 * s, pcy + oy * pr, 2.4 * s, 2.4 * s, (x, y, nx, ny) => nx < -0.3 && ny < -0.3 ? hx('#ffe07a') : hx('#f5a70a'));
          }
          K.commit(g, Lr, ink);
          for (let k = 0; k < 2; k++) { const tx = pcx + (0.25 + k * 0.08) * pr, ty = pcy + (-0.3 + k * 0.12) * pr; F(tx, ty, 5 * s, 5.5 * s, (x, y, nx, ny) => Math.abs(nx) > 0.78 || Math.abs(ny) > 0.82 ? hx('#9a5a24') : Math.abs(nx) < 0.3 && Math.abs(ny) < 0.3 ? hx('#ffe48a') : hx('#e0a85a')); K.commit(g, Lr, ink); }
          if (menu === 'english') { for (let k = 0; k < 2; k++) { F(pcx + (-0.1 + k * 0.18) * pr, pcy + 0.42 * pr, 1.6 * s, 6 * s, (x, y) => (y & 2) ? hx('#c0503a') : hx('#e88a7a')); K.commit(g, Lr, ink); } F(pcx - 0.48 * pr, pcy + 0.3 * pr, 4 * s, 3 * s, (x, y) => K.hash(x, y, 8) < 0.3 ? hx('#5a2a10') : hx('#b85a2a')); K.commit(g, Lr, ink); }
        } else if (menu === 'pancakes') {
          for (let k = 0; k < 4; k++) { F(pcx, pcy + 2 * s - k * 1.6 * s, pr * 0.62, pr * 0.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.82 ? hx('#a0602a') : hx('#e2a858')); K.commit(g, Lr, ink); }
          F(pcx, pcy - 4.4 * s, pr * 0.42, pr * 0.32, (x, y, nx, ny) => K.hash(x, y, 1) < 0.1 ? hx('#c8761a') : hx('#9a4a10'));
          F(pcx - 1.5 * s, pcy - 5 * s, 2 * s, 1.5 * s, hx('#fff2a8')); K.commit(g, Lr, 0);
          for (let k = 0; k < 5; k++) F(pcx + Math.cos(k * 1.3) * pr * 0.75, pcy + Math.sin(k * 1.3) * pr * 0.65, 1.3 * s, 1.3 * s, hx(k & 1 ? '#3a4ad8' : '#d8203a'));
          K.commit(g, Lr, ink);
        } else if (menu === 'croissant') {
          for (let k = 0; k < 7; k++) { const a = Math.PI * (0.15 + k * 0.12); F(pcx + Math.cos(a) * pr * 0.42 - 2 * s, pcy - Math.sin(a) * pr * 0.25 + 3 * s, (k === 3 ? 4 : 3) * s, (k === 3 ? 4 : 3) * s, (x, y, nx, ny) => ny < -0.3 ? hx('#f0c070') : nx > 0.6 ? hx('#9a5a1a') : hx('#d8963a')); }
          K.commit(g, Lr, ink);
          F(pcx + 0.42 * pr, pcy - 0.42 * pr, 3.4 * s, 3.4 * s, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 ? hx('#e6eef4') : nx < -0.2 && ny < -0.2 ? hx('#ff6a7a') : hx('#b0102a')); K.commit(g, Lr, ink);
          F(pcx - 0.45 * pr, pcy - 0.42 * pr, 3 * s, 2 * s, (x, y, nx, ny) => ny < -0.2 ? hx('#fff6c0') : hx('#f2d880')); K.commit(g, Lr, ink);
        } else {
          F(pcx, pcy, pr * 0.72, pr * 0.72, (x, y, nx, ny) => nx * nx + ny * ny > 0.8 ? hx('#3f6a92') : hx('#f6f2ea')); K.commit(g, Lr, ink);
          for (let k = 0; k < 14; k++) { const a = k * 2.4, r = pr * 0.45 * Math.sqrt(k / 14); F(pcx + Math.cos(a) * r, pcy + Math.sin(a) * r, 1.4 * s, 1.4 * s, hx(['#d8203a', '#3a4ad8', '#f2c230', '#5ab03a'][k % 4])); }
          K.commit(g, Lr, ink);
          for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.4; F(pcx + Math.cos(a) * pr * 0.2, pcy + Math.sin(a) * pr * 0.2, 1, 1, hx('#e8c070')); }
          K.commit(g, Lr, 0);
        }
        // the extra on the table, and a beam of morning sun across it
        if (side === 'Newspaper') { rect(Lr, n * 0.52, n * 0.86, n * 0.44, n * 0.16, hx('#e8e4da')); K.commit(g, Lr, ink); for (let k = 0; k < 4; k++) for (let x = Math.round(n * 0.55); x < n * 0.93; x++) if (K.hash(x, k, 4) > 0.3) put(g, x, n * 0.89 + k * 2, hx('#6a6a72')); rect(g, n * 0.55, n * 0.88, n * 0.12, 2, hx('#2a2a30')); }
        if (side === 'Flowers') { K.ell(Lr, n * 0.14, n * 0.89, 3.2 * s, 3.2 * s, hx('#3a7ab0')); K.commit(g, Lr, ink); for (let k = 0; k < 5; k++) { const a = k * 1.26, c = hx(['#e8322a', '#f2c230', '#ffffff', '#e889b5', '#f28a1e'][k]); K.ell(g, n * 0.14 + Math.cos(a) * 2 * s, n * 0.89 + Math.sin(a) * 2 * s, 1.1 * s, 1.1 * s, c); } put(g, n * 0.14, n * 0.89, hx('#f2d23a')); }
        if (side === 'Jam Jar') { K.ell(Lr, n * 0.14, n * 0.88, 3 * s, 3 * s, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 ? hx('#e8e4da') : hx('#a8102a')); K.commit(g, Lr, ink); put(g, n * 0.13, n * 0.87, hx('#ff6a7a')); }
        if (sun === 'Sunbeam') for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x + y * 0.7 - n * 0.55; if (u > 0 && u < n * 0.22) { const i = y * n + x; d[i] = mix(d[i], hx('#fff4d0'), 0.2); } }
        // steam over the coffee
        for (let k = 0; k < 6; k++) put(g, ccx + Math.sin(t * 1.5 + k * 0.8) * 1.5 * s, ccy - 2 * s - k * s, mix(d[0], WHITE, 0.5 + 0.08 * k));
      };
    },
  });

  add({
    name: 'Bookshelf', seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Click a book to pull it out.',
    recipe: 'Shelves packed edge to edge with books of every height and colour, with banded spines, a few lying flat, and a plant, a globe or a candle between them. A bar of sunlight creeps across. Click a book to pull it out and push it back.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, ink = hx('#120d0a'), Lr = K.layer(n);
      const wood = T5(R.pick(['#8a5a36', '#5a3a26', '#c0905a', '#3a3a44', '#e8e2d6']));
      const BOOKS = R.pick([['#c23b3b', '#2f6db5', '#e0b030', '#2e9c7a', '#7b4fb0', '#e8e0d0', '#1d1d24', '#e8722a'], ['#7a2e2e', '#2e4a3a', '#3a3a5a', '#8a6a3a', '#5a2a4a', '#2a2a2a'], ['#ff6f91', '#ffc75f', '#00c9a7', '#845ec2', '#4d8076', '#f9f871'], ['#e8e4da', '#1d1d24', '#c23b3b']]).map(hx);
      const rows = R.int(3, 4), shelfH = Math.floor((n - 2) / rows), books = [];
      for (let r = 0; r < rows; r++) {
        const base = (r + 1) * shelfH - 1;
        let x = 2 * s;
        while (x < n - 3 * s) {
          const roll = R();
          if (roll < 0.06) { books.push({ obj: R.pick(['plant', 'globe', 'candle', 'cat']), x, base, w: 6 * s }); x += 7 * s; continue; }
          if (roll < 0.12) { const k = R.int(2, 4), w = R.int(6, 9) * s; for (let j = 0; j < k; j++) books.push({ flat: true, x, base: base - j * 1.6 * s, w: w - j, h: 1.6 * s, c: K.tones(R.pick(BOOKS)) }); x += w + s; continue; }
          const w = R.int(2, 4) * s * 0.8, h = R.range(0.55, 0.9) * (shelfH - 2), c = K.tones(R.pick(BOOKS));
          books.push({ x, base, w, h, c, band: R.int(0, 3), lean: x > n - 8 * s && R.bool(0.3), out: 0, want: 0 });
          x += w + (R.bool(0.15) ? 0.01 : 0);
        }
      }
      let lastTap = -99;
      T(g, 'Wood', ['Oak', 'Walnut', 'Pine', 'Grey', 'White'][['#8a5a36', '#5a3a26', '#c0905a', '#3a3a44', '#e8e2d6'].map(hx).indexOf(wood[2])]);
      T(g, 'Books', ['Rainbow', 'Leather', 'Pop', 'Classic'][['#c23b3b', '#7a2e2e', '#ff6f91', '#e8e4da'].map(hx).indexOf(BOOKS[0])]); T(g, 'Shelves', rows); T(g, 'Curios', books.filter(b => b.obj).length);
      return (t) => {
        for (const tp of g.input.taps()) { lastTap = t; for (const b of books) if (!b.flat && !b.obj && tp.x * n >= b.x && tp.x * n < b.x + b.w && tp.y * n > b.base - b.h && tp.y * n <= b.base) b.want = b.want ? 0 : 1; }
        if (t - lastTap > 6) for (const b of books) { if (b.flat || b.obj) continue; if (!b.want && R() < 0.0015) b.want = 1; else if (b.want && R() < 0.02) b.want = 0; }
        // back panel and shelves
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = (x & 7) === 0 ? wood[0] : wood[1];
        for (let r = 0; r < rows; r++) { const yb = (r + 1) * shelfH - 1; rect(g, 0, yb, n, Math.max(1, s), wood[3]); rect(g, 0, yb + Math.max(1, s), n, 1, wood[0]); }
        rect(g, 0, 0, Math.max(1, s), n, wood[2]); rect(g, n - Math.max(1, s), 0, Math.max(1, s), n, wood[2]);
        // the sunbeam: a slanted bar that brightens what it crosses
        const sx = ((t * 0.6) % (n * 1.6)) - n * 0.3;
        for (const b of books) {
          if (b.obj) {
            const cx = b.x + b.w / 2, by = b.base;
            if (b.obj === 'plant') { rect(Lr, cx - 2 * s, by - 3 * s, 4 * s, 3 * s, hx('#c0603a')); for (let k = 0; k < 5; k++) K.ell(Lr, cx + (k - 2) * 1.3 * s, by - 4.5 * s - Math.abs(k - 2) * -0.6 * s, 1.4 * s, 2 * s, hx(k & 1 ? '#3f8a2a' : '#5cae3a')); }
            else if (b.obj === 'globe') { K.ell(Lr, cx, by - 4.5 * s, 3 * s, 3 * s, (x, y) => K.hash(x >> 1, y >> 1, 3) < 0.4 ? hx('#5cae3a') : hx('#3a7ad8')); rect(Lr, cx - 2 * s, by - s, 4 * s, s, hx('#c9a227')); }
            else if (b.obj === 'candle') { rect(Lr, cx - s, by - 5 * s, 2 * s, 5 * s, hx('#f2ece0')); put(Lr, cx, by - 6 * s, hx((t * 8 | 0) & 1 ? '#ffd27a' : '#ff9a3a')); }
            else { K.ell(Lr, cx, by - 2 * s, 3 * s, 2 * s, hx('#2a2a2a')); K.ell(Lr, cx + 2 * s, by - 3.5 * s, 1.6 * s, 1.4 * s, hx('#2a2a2a')); put(Lr, cx + 1.5 * s, by - 5 * s, hx('#2a2a2a')); put(Lr, cx + 2.6 * s, by - 5 * s, hx('#2a2a2a')); put(Lr, cx + 2.4 * s, by - 3.6 * s, hx('#c8e040')); }
            K.commit(g, Lr, ink); continue;
          }
          if (b.flat) { rect(Lr, b.x, b.base - b.h, b.w, b.h, b.c[2]); rect(Lr, b.x, b.base - b.h, b.w, 1, b.c[3]); K.commit(g, Lr, ink); continue; }
          b.out += (b.want - b.out) * 0.2;
          const lift = Math.round(b.out * 3 * s), x0 = Math.round(b.x), w = Math.max(1, Math.round(b.w));
          for (let y = Math.round(b.base - b.h - lift); y < b.base - lift; y++) for (let x = x0; x < x0 + w; x++) {
            const v = (y - (b.base - b.h - lift)) / b.h, lit = Math.abs(x - (sx - (n - y) * 0.6)) < 3 * s;
            let c = x === x0 ? b.c[1] : b.c[2];
            if ((b.band === 1 && (v > 0.12 && v < 0.18 || v > 0.82 && v < 0.88)) || (b.band === 2 && v > 0.3 && v < 0.45)) c = b.c[4];
            if (b.band === 3 && v > 0.4 && v < 0.6 && x > x0 && ((y & 1) === 0)) c = b.c[0];
            Lr.d[y * n + x] = lit ? mix(c, WHITE, 0.3) : c;
          }
          K.commit(g, Lr, ink);
        }
      };
    },
  });

  add({
    name: 'Hourglass', seed: 2, sizes: [40, 50], fps: 15,
    interactive: 'Click to turn the hourglass over.',
    recipe: 'A big hourglass of real grains: coloured layers of sand drain through the neck one grain at a time and pile up below at their angle of rest. When the top is empty it turns over and starts again. Click to turn it whenever you like.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, ink = hx('#140f0c');
      const bgC = T5(R.pick(['#22263a', '#3a2430', '#1c3434', '#e8dcc0', '#2a2a2a'])), frameC = T5(R.pick(['#8a5a36', '#c9a227', '#3a3a44', '#d8d0c0']));
      const SANDS = [['#f2c230', '#f28a1e', '#e8322a', '#c23b9a', '#5a3ad8'], ['#e8d4a0', '#d8b880', '#c09a60', '#a07a40'], ['#ff6f91', '#ffc75f', '#00c9a7', '#845ec2'], ['#ffffff', '#c8d8e8', '#90b0d0', '#5a80b0'], ['#5cae3a', '#2e9c7a', '#3a7ad8', '#7b4fb0']].map(a => a.map(hx));
      const bgSoft = mix(bgC[1], bgC[2], 0.4), glassT = X.lum(bgC[2]) > 0.5 ? hx('#5a6a80') : hx('#9ac0e0');
      const sand = R.pick(SANDS); let bulb = R.range(0.34, 0.42) * n; const neck = Math.max(1, Math.round(s * 0.6)), top = Math.round(n * 0.1), bot = n - Math.round(n * 0.1), mid = n / 2;
      T(g, 'Sand', ['Sunset', 'Desert', 'Candy', 'Frost', 'Forest'][SANDS.indexOf(sand)]); T(g, 'Frame', ['Walnut', 'Brass', 'Iron', 'Bone'][['#8a5a36', '#c9a227', '#3a3a44', '#d8d0c0'].map(hx).indexOf(frameC[2])]);
      // new traits: the shape of the glass, the wall behind it, and how the sand is laid
      const form = T(g, 'Glass', alt(g, 'Classic', [['Classic', 3], ['Slender', 1], ['Round', 1]])), back = T(g, 'Backdrop', alt(g, 'Checks', [['Checks', 3], ['Plain', 1], ['Stripes', 1], ['Starry', 0.7]])), lay = T(g, 'Layers', alt(g, 'Bands', [['Bands', 3], ['Speckled', 1], ['Single', 0.7]]));
      if (form === 'Slender') bulb *= 0.68;
      const inside = new Uint8Array(n * n), grains = new Uint8Array(n * n), col = new Uint32Array(n * n);
      for (let y = top + 2; y < bot - 2; y++) {
        const v = Math.abs(y + 0.5 - mid) / (mid - top - 2), u = (v - 0.55) / 0.47, w = Math.max(neck / 2 + 0.5, bulb * Math.pow(Math.max(0, 1 - u * u), form === 'Round' ? 0.3 : 0.5) * (form === 'Round' ? 0.9 : 0.98));
        for (let x = Math.round(n / 2 - w); x < n / 2 + w; x++) inside[y * n + x] = 1;
      }
      function fill() {
        grains.fill(0);
        let k = 0;
        for (let y = top + 2; y < mid - 2; y++) for (let x = 0; x < n; x++) if (inside[y * n + x] && y > top + 2 + (mid - top) * 0.1) { grains[y * n + x] = 1; col[y * n + x] = lay === 'Speckled' ? sand[(K.hash(x, y, 5) * sand.length) | 0] : lay === 'Single' ? sand[1] : sand[Math.floor((y - top) / (mid - top) * sand.length * 1.4) % sand.length]; k++; }
      }
      function turn() { for (let y = 0; y < n / 2; y++) for (let x = 0; x < n; x++) { const a = y * n + x, b = (n - 1 - y) * n + x; const g1 = grains[a], c1 = col[a]; grains[a] = grains[b]; col[a] = col[b]; grains[b] = g1; col[b] = c1; } }
      fill();
      let flips = 0, idle = 0;
      return (t) => {
        if (g.input.taps().length) turn();
        // one pass bottom-up: fall, then slide diagonally; the neck lets one grain through per step
        let moved = 0;
        for (let y = bot - 3; y >= top; y--) {
          const dir = (y + flips) & 1 ? 1 : -1;
          for (let k = 0; k < n; k++) {
            const x = dir > 0 ? k : n - 1 - k, i = y * n + x;
            if (!grains[i]) continue;
            const b = i + n;
            if (inside[b] && !grains[b]) { grains[b] = 1; col[b] = col[i]; grains[i] = 0; moved++; continue; }
            const sx = x + (R() < 0.5 ? 1 : -1), bs = b - x + sx;
            if (inside[bs] && !grains[bs] && R() < 0.9) { grains[bs] = 1; col[bs] = col[i]; grains[i] = 0; moved++; }
          }
        }
        idle = moved ? 0 : idle + 1;
        if (idle > 20) { turn(); flips++; idle = 0; }
        // draw: background, glass, sand, frame
        // a quiet checked wall (two close tones), so the sand is the brightest, busiest thing in the frame
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = back === 'Checks' ? (((x >> 2) + (y >> 2)) & 1 ? bgC[1] : bgSoft) : back === 'Stripes' ? ((x >> 2) & 1 ? bgC[1] : bgSoft) : back === 'Starry' ? (K.hash(x, y, 8) < 0.03 ? mix(bgC[0], WHITE, 0.5 + 0.3 * Math.sin(t + x)) : mix(bgC[0], hx('#0a0c1a'), 0.6)) : bgSoft;
        for (let y = top; y < bot; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          // empty glass is a cool, slightly dark tint over the wall; sand grains get a lit and a shaded side
          if (inside[i]) d[i] = grains[i] ? (grains[i - 1] || !inside[i - 1] ? (grains[i + 1] || !inside[i + 1] ? col[i] : shade(col[i], 0.82)) : mix(col[i], WHITE, 0.22)) : mix(d[i], glassT, 0.32);
          else if ((x > 0 && inside[i - 1]) || (x < n - 1 && inside[i + 1]) || inside[i - n] || inside[i + n]) d[i] = mix(hx('#e8f4ff'), ink, 0.2);
        }
        // glints on the glass
        for (let y = top + 4; y < bot - 4; y += 1) { const i = y * n + Math.round(n / 2 - bulb * 0.55); if (inside[i] && Math.abs(y - mid) > 4 * s && !grains[i]) d[i] = mix(d[i], WHITE, 0.6); }
        // the frame: two plates and two posts that stand clear of the bulbs
        const pl = Math.max(1, Math.round(n / 2 - bulb - 2 * s)), pr = Math.min(n - 1, Math.round(n / 2 + bulb + 2 * s));
        rect(g, pl - s, top - 2 * s, pr - pl + 2 * s, 2 * s, frameC[2]); rect(g, pl - s, top - 2 * s, pr - pl + 2 * s, 1, frameC[3]);
        rect(g, pl - s, bot, pr - pl + 2 * s, 2 * s, frameC[1]); rect(g, pl - s, bot, pr - pl + 2 * s, 1, frameC[2]); rect(g, pl - s, bot + 2 * s, pr - pl + 2 * s, 1, frameC[0]);
        for (const px of [pl, pr - Math.max(1, s)]) { rect(g, px, top, Math.max(1, s), bot - top, frameC[1]); rect(g, px, top, 1, bot - top, frameC[3]); }
      };
    },
  });

  add({
    name: 'Shells', seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Click to send a wave up the beach.',
    recipe: 'Shells on rippled sand at the tideline, each one a crisp hand-drawn sprite with its own ribs, whorls and markings: scallops, moon snails, cowries, a conch, a sand dollar, a cockle and a starfish, among pebbles and weed. Waves wash up, darken the sand and slide back. Click to send one in.',
    make(R, U, g) {
      const { n, d } = g, ink = hx('#2a1c14');
      const SANDS = [['#f2dfb0', '#e2c890', '#c9a870'], ['#4a4a4e', '#3a3a3e', '#2a2a2e'], ['#f6d8d0', '#e8bfb4', '#d0a090'], ['#fff6e0', '#f0e2c0', '#dcc89c']];
      const sd = R.pick(SANDS).map(hx), sea = hx(R.pick(['#2a8ac8', '#1a6a8a', '#3ab0b0', '#2a4a8a'])), foam = WHITE;
      // o outline, a body, b ribs or shade, c inner, k dark mark
      const SH = {
        scallop: K.spr(['....ooo....', '..oaabaao..', '.oaabbbaao.', 'oaababababo', 'oababababao', 'oababababao', '.oabababao.', '..ooaaaoo..', '...ooaoo...', '....ooo....']),
        snail: K.spr(['..ooooo..', '.oaaaaao.', 'oaabbbaao', 'oabcccbao', 'oabcokbao', 'oabcccbao', 'oaabbbaao', '.oaaaaaoo', '..ooooo..']),
        cowrie: K.spr(['..ooo..', '.oaaao.', 'oaabaao', 'oabkbao', 'oabkbao', 'oabkbao', 'oabkbao', 'oaabaao', '.oaaao.', '..ooo..']),
        conch: K.spr(['.......oo..', '.....ooaao.', '...ooaabbao', '.ooaabbccao', 'oaabbccccao', '.oaabbccao.', '..ooaabao..', '....oooo...']),
        dollar: K.spr(['..ooooo..', '.oaaaaao.', 'oaakaakao', 'oaaakaaao', 'oakkbkkao', 'oaaakaaao', 'oaakaakao', '.oaaaaao.', '..ooooo..']),
        cockle: K.spr(['..ooooo..', '.oababao.', 'oabababao', 'oabababao', 'oabababao', '.oababao.', '..ooooo..']),
        star: K.spr(['....o....', '...oao...', '...obo...', 'oooobaooo', 'oabbcbbao', '.oaabaao.', '..oabao..', '.oao.oao.', 'oao...oao', 'oo.....oo']),
      };
      const COLS = [['#f4e6d0', '#e89a6a', '#fff6e8'], ['#e8c0a0', '#a0603a', '#f6dcc8'], ['#f2f0ea', '#c8b8a0', '#ffffff'], ['#e8a0b0', '#c06080', '#f8d0d8'], ['#f0d080', '#d08a3a', '#fff0c0'], ['#d8c8f0', '#8a6ac0', '#f0e8ff']];
      const kinds = R.shuffle(Object.keys(SH)).slice(0, R.int(3, 5));
      const shells = [];
      for (let k = 0; k < 200 && shells.length < R.int(4, 7); k++) {
        const kd = R.pick(kinds), sp = SH[kd], x = R.range(0.04, 0.96) * n - sp.w / 2, y = R.range(0.45, 0.88) * n - sp.h / 2;
        if (shells.some(o => Math.abs(o.x - x) < 11 && Math.abs(o.y - y) < 10)) continue;
        const c = R.pick(COLS).map(hx);
        shells.push({ k: kd, x, y, flip: R.bool(), map: kd === 'star' ? { o: ink, a: hx('#e8622a'), b: hx('#ff9a5a'), c: hx('#ffd0a0') } : { o: ink, a: c[0], b: c[1], c: c[2], k: shade(c[1], 0.55) } });
      }
      const pebbles = Array.from({ length: R.int(4, 10) }, () => ({ x: R.range(0, n), y: R.range(0.4, 1) * n, r: R.range(0.8, 1.8), c: hx(R.pick(['#8a8a90', '#6a6a70', '#b0a090', '#5a5a5e'])) }));
      T(g, 'Sand', ['Golden', 'Volcanic', 'Coral', 'White'][SANDS.map(a => hx(a[0])).indexOf(sd[0])]); T(g, 'Sea', ['Azure', 'Deep', 'Lagoon', 'Navy'][['#2a8ac8', '#1a6a8a', '#3ab0b0', '#2a4a8a'].map(hx).indexOf(sea)]); T(g, 'Shell Kinds', kinds.length); T(g, 'Shells', shells.length);
      const find = T(g, 'Also', alt(g, 'Pebbles', [['Pebbles', 3], ['Footprints', 1], ['Driftwood', 1]]));
      const weed = R.bool(0.6) ? Array.from({ length: R.int(2, 5) }, () => ({ x: R.range(0, n), y: R.range(0.4, 0.95) * n, len: R.int(4, 9) })) : [];
      let push = 0;
      return (t) => {
        if (g.input.taps().length) push = 1;
        push *= 0.985;
        const wave = (Math.sin(t * 0.45) * 0.5 + 0.5) * 0.3 + push * 0.4, shore = n * (0.18 + wave);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, sw = shore + Math.sin(x * 0.35 + t * 1.2) * 1.2;
          if (y < sw - 1.2) d[i] = ((y + Math.round(Math.sin(x * 0.4 + t))) % 4 === 0) ? mix(sea, WHITE, 0.25) : y < n * 0.12 ? shade(sea, 0.8) : sea;
          else if (y < sw) d[i] = foam;
          else {
            const ripple = ((y + Math.round(Math.sin(x * 0.25) * 1.5)) % 3 === 0), wet = y < n * (0.2 + 0.3 * Math.max(wave, 0.15)) + 2;
            d[i] = ripple ? sd[1] : wet ? sd[2] : sd[0];
          }
        }
        for (const w of weed) if (w.y > shore) for (let q = 0; q < w.len; q++) put(g, w.x + q, w.y + Math.sin(q * 0.9) * 1.2, q & 1 ? hx('#3a6a2a') : hx('#2a5a24'));
        for (const p of pebbles) if (p.y > shore + 2) K.ell(g, p.x, p.y, p.r, p.r * 0.8, (x, y, nx, ny) => nx < -0.2 && ny < -0.2 ? mix(p.c, WHITE, 0.35) : p.c);
        // footprints wander across the dry sand (each wave above them washes the wet ones away), or a driftwood log lies there
        if (find === 'Footprints') for (let k = 0; k < 14; k++) { const u = k / 13, x = n * (0.05 + 0.9 * u), y = n * (0.55 + 0.25 * Math.sin(u * 3 + 1)) + (k & 1 ? 1.5 : -1.5); if (y > shore + 3) { rect(g, x, y, 2, 1, shade(sd[0], 0.82)); put(g, x + (k & 1 ? 0 : 1), y - 1, shade(sd[0], 0.82)); } }
        if (find === 'Driftwood') { const y0 = Math.round(n * 0.62); if (y0 > shore + 2) { for (let x = Math.round(n * 0.25); x < n * 0.7; x++) { const yy = y0 + Math.round((x - n * 0.25) * 0.12); put(g, x, yy, hx('#b8a080')); put(g, x, yy + 1, hx('#8a7258')); put(g, x, yy + 2, hx('#5a4a3a')); } put(g, n * 0.45, y0 + 2, hx('#4a3a2a')); line(g, n * 0.55, y0 + 1, n * 0.6, y0 - 3, hx('#8a7258')); } }
        for (const sh of shells) { if (sh.y + SH[sh.k].h * 0.5 < shore) continue; K.blit(g, SH[sh.k], sh.x, sh.y, sh.map, sh.flip, 1); }
      };
    },
  });

  add({
    name: 'Window Sill', seed: 3, sizes: [40, 50], fps: 12,
    interactive: 'Click the cat to wake it.',
    listens: 'Clap or make a noise and the cat wakes up.',
    recipe: 'A cat asleep on a window sill beside a plant and a cup, while a whole day passes outside: dawn, noon, dusk and night over hills, a city or the sea. Its sides rise and fall, its tail twitches; click it and it wakes, looks round and settles again.',
    make(R, U, g) {
      const { n, d } = g, s = Math.max(1, Math.round(n / 40)), ink = hx('#120e14'), Lr = K.layer(n);
      const wall = T5(R.pick(['#e8dcc0', '#3a4a6a', '#6a3a3a', '#2a5a5a', '#f2c8b8'])), frameC = T5(R.pick(['#f4f2ea', '#2a2a30', '#8a5a36', '#2f6db5']));
      const CATS = [['#2a2a30', '#3e3e48', '#f2c230'], ['#e8822a', '#f2a65a', '#5cae3a'], ['#8a8a94', '#b0b0ba', '#3ab0d8'], ['#f4f2ea', '#d8d4cc', '#3ab0d8'], ['#3a2a20', '#e8822a', '#5cae3a']].map(a => a.map(hx));
      const cat = R.pick(CATS), view = R.pick(['hills', 'city', 'sea', 'trees']), curtains = R.bool(0.5) ? T5(R.pick(['#c23b3b', '#2e9c7a', '#e0b030', '#7b4fb0'])) : null;
      const wx = Math.round(n * 0.14), wy = Math.round(n * 0.08), ww = n - 2 * wx, wh = Math.round(n * 0.54), sill = wy + wh;
      const SKY = [['#ffb08a', '#ffd6a0', '#fff0c8'], ['#5ab0f0', '#8ccaf5', '#c0e4ff'], ['#ff7a5a', '#ffaa6a', '#5a3a8a'], ['#0a1430', '#142050', '#1e2c66']].map(a => a.map(hx));
      const skyline = Array.from({ length: ww }, (_, x) => view === 'city' ? Math.round((K.hash(x >> 2, 3) * 0.45 + 0.15) * wh) : view === 'trees' ? Math.round((0.25 + 0.12 * Math.sin(x * 0.7) + 0.1 * K.hash(x, 2)) * wh) : view === 'hills' ? Math.round((0.18 + 0.12 * Math.sin(x * 0.12 + 1) + 0.05 * Math.sin(x * 0.4)) * wh) : Math.round(wh * 0.35));
      let awake = 0, look = 0;
      // new traits: the wallpaper, the weather outside, and what keeps the cat company on the sill
      const paper = T(g, 'Wallpaper', alt(g, 'Diagonal', [['Diagonal', 3], ['Stripes', 1], ['Sprigs', 1], ['Plain', 0.7]])), wthr = T(g, 'Weather', alt(g, 'Fair', [['Fair', 3], ['Rain', 1], ['Snow', 0.8]])), thing = T(g, 'Beside', alt(g, 'Cup', [['Cup', 3], ['Books', 1], ['Fishbowl', 0.7]]));
      const dayOff = { Dawn: 0, Noon: 0.25, Dusk: 0.5, Night: 0.75 }[T(g, 'Opens At', alt(g, 'Dawn', [['Dawn', 2], ['Noon', 1], ['Dusk', 1], ['Night', 1]]))];
      T(g, 'Cat', ['Black', 'Ginger', 'Grey', 'White', 'Tortie'][CATS.indexOf(cat)]); T(g, 'View', CAP(view)); T(g, 'Curtains', curtains ? 'Yes' : 'None'); T(g, 'Wall', ['Cream', 'Blue', 'Red', 'Teal', 'Peach'][['#e8dcc0', '#3a4a6a', '#6a3a3a', '#2a5a5a', '#f2c8b8'].map(hx).indexOf(wall[2])]);
      const radC = K.tones(mix(wall[2], hx('#f2efe6'), 0.62));
      const catSpr = K.spr([
        '.e...e..........',
        '.ee.ee..........',
        '.hhhhh...bbbbb..',
        'hhkhkhh.bbbbbbbb',
        'hhhnhhhbbbbbbbbbb',
        '.hwwwhbbbbbbbbbbb',
        '..wwbbbbbbbbbbbbb',
        '.ttttttttttttbbb.',
      ]);
      return (t) => {
        const cx = Math.round(n * 0.52), cy = sill - 7 * s;
        for (const tp of g.input.taps()) if (Math.abs(tp.x * n - cx - 6 * s) < 9 * s && Math.abs(tp.y * n - cy - 3 * s) < 6 * s) awake = 6;
        // Listen: a clap or a bang in the room wakes the cat too
        if (g.input.listening && g.input.beats() && g.input.level > 0.12) awake = 6;
        awake = Math.max(0, awake - 1 / 12);
        const day = (t * 0.03 + dayOff) % 1, ph = Math.floor(day * 4), sky = SKY[ph], night = ph === 3;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = (paper === 'Diagonal' ? (x + y) % 6 === 0 : paper === 'Stripes' ? x % 5 === 0 : paper === 'Sprigs' ? (x % 6 === 2 && y % 6 === 2) || (x % 6 === 5 && y % 6 === 5) : false) ? wall[1] : wall[2];
        // sky and view inside the window
        for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) {
          const b = Math.min(2, Math.floor(y / wh * 3.2)), i = (wy + y) * n + wx + x;
          d[i] = sky[b];
          if (wh - y <= skyline[x]) d[i] = view === 'sea' ? (y % 3 === 0 ? mix(sky[0], hx('#2a6aa8'), 0.4) : shade(hx('#2a6aa8'), night ? 0.4 : 1)) : view === 'city' ? (night && K.hash(x >> 1, y >> 1, 9) > 0.8 ? hx('#ffd27a') : shade(hx('#3a4a6a'), night ? 0.5 : 1)) : view === 'trees' ? shade(hx('#2e7a3a'), night ? 0.4 : 1 - 0.15 * (x & 1)) : shade(hx('#5aa04a'), night ? 0.4 : 1);
        }
        // sun or moon crossing
        const a = (day * 4 % 1), bx = wx + a * ww, by = wy + wh * (0.75 - Math.sin(a * Math.PI) * 0.6);
        K.ell(g, bx, by, 2.5 * s, 2.5 * s, night ? hx('#f4f0d8') : hx('#fff2a8'));
        if (night) for (let k = 0; k < 10; k++) put(g, wx + K.hash(k, 1) * ww, wy + K.hash(k, 2) * wh * 0.5, hx('#e0e8ff'));
        for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (x < wx || x >= wx + ww || y < wy || y >= sill) { const i = y * n + x; if (d[i] !== wall[1] && d[i] !== wall[2]) d[i] = wall[2]; }
        // the weather outside
        if (wthr === 'Rain') for (let k = 0; k < 18; k++) { const x0 = wx + K.hash(k, 3) * ww, y0 = wy + ((K.hash(k, 4) * wh + t * 9) % wh); for (let q = 0; q < 2; q++) if (y0 + q < sill) put(g, x0, y0 + q, mix(sky[1], hx('#3a4a6a'), 0.5)); }
        else if (wthr === 'Snow') for (let k = 0; k < 20; k++) put(g, wx + ((K.hash(k, 3) * ww + Math.sin(t * 0.8 + k) * 1.5 + ww) % ww), wy + ((K.hash(k, 4) * wh + t * 2.2) % wh), WHITE);
        // frame, mullions, sill
        rect(g, wx - s, wy - s, ww + 2 * s, s, frameC[2]); rect(g, wx - s, wy, s, wh, frameC[2]); rect(g, wx + ww, wy, s, wh, frameC[1]); rect(g, wx + ww / 2, wy, s, wh, frameC[2]); rect(g, wx, wy + wh / 2, ww, s, frameC[2]);
        rect(g, wx - 3 * s, sill, ww + 6 * s, 2 * s, frameC[3]); rect(g, wx - 3 * s, sill + 2 * s, ww + 6 * s, s, frameC[1]);
        if (curtains) for (const side of [0, 1]) for (let y = wy - s; y < sill + 6 * s; y++) for (let x = 0; x < 5 * s; x++) { const px = side ? wx + ww + s - x + 2 * s : wx - 3 * s + x; put(g, px, y, ((x + (y >> 2)) & 3) === 0 ? curtains[1] : curtains[2]); }
        // under the sill: a ribbed radiator and a skirting board, so the lower wall is a room, not a gap
        { const rx0 = Math.round(wx + 3 * s), rx1 = Math.round(wx + ww - 3 * s), ry0 = Math.round(sill + 3 * s + Math.max(2, 3 * s)), ry1 = Math.round(n - 3 * s - Math.max(1, s));
          for (let y = ry0; y < ry1; y++) for (let x = rx0; x < rx1; x++) { const f = (x - rx0) % 3; Lr.d[y * n + x] = y === ry0 ? radC[3] : f === 2 ? radC[0] : f === 0 ? radC[2] : radC[1]; }
          rect(Lr, rx0 + s, ry1, Math.max(1, s), Math.max(1, s), radC[0]); rect(Lr, rx1 - 2 * s, ry1, Math.max(1, s), Math.max(1, s), radC[0]);
          K.commit(g, Lr, ink);
          rect(g, 0, n - 2 * s, n, 2 * s, frameC[2]); rect(g, 0, n - 2 * s, n, 1, frameC[3]); }
        // plant and cup
        const px = wx + 3 * s;
        rect(Lr, px, sill - 4 * s, 5 * s, 4 * s, hx('#c0603a')); rect(Lr, px, sill - 4 * s, 5 * s, s, hx('#d8804a'));
        for (let k = 0; k < 5; k++) K.ell(Lr, px + 2.5 * s + (k - 2) * 1.6 * s, sill - 6 * s - (2 - Math.abs(k - 2)) * 1.5 * s, 1.2 * s, 2.2 * s, hx(k & 1 ? '#3f8a2a' : '#5cae3a'));
        K.commit(g, Lr, ink);
        const qx = wx + ww - 6 * s;
        if (thing === 'Cup') { rect(Lr, qx, sill - 4 * s, 3 * s, 4 * s, hx('#f2efe6')); rect(Lr, qx + 3 * s, sill - 3 * s, s, 2 * s, hx('#d8d4cc')); }
        else if (thing === 'Books') { const BK = ['#c23b3b', '#2f6db5', '#e0b030']; for (let k = 0; k < 3; k++) { rect(Lr, qx - s + k * 0.5, sill - (k + 1) * 1.5 * s, 5 * s - k, 1.5 * s, hx(BK[k])); rect(Lr, qx - s + k * 0.5, sill - (k + 1) * 1.5 * s, 1, 1.5 * s, hx('#f2ece0')); } }
        else { K.ell(Lr, qx + 1.5 * s, sill - 2.6 * s, 2.8 * s, 2.6 * s, (x, y, nx, ny) => ny < -0.55 ? 0 : ny < -0.25 ? hx('#cfe8f0') : nx < -0.5 && ny < 0.2 ? hx('#e8f6ff') : hx('#8ac8e0')); const fx = qx + 1.5 * s + Math.sin(t * 0.9) * 1.4 * s; put(Lr, fx, sill - 2 * s, hx('#f28a1e')); put(Lr, fx + (Math.cos(t * 0.9) > 0 ? -1 : 1), sill - 2 * s, hx('#e8622a')); }
        K.commit(g, Lr, ink);
        // the cat: breathing, tail twitch, head lifted while awake
        const breathe = Math.sin(t * 2.2) > 0.3 ? 1 : 0, lift = awake > 0.5 ? s : 0;
        const open = awake > 0.5;
        K.blit(Lr, catSpr, cx - 2 * s, cy - s - (open ? s : 0) * 0, (ch, q, r) => {
          const c = String.fromCharCode(ch), headRow = r <= 6 && q <= 6;
          if (open && headRow && r < 2) return 0;
          return c === 'b' ? cat[0] : c === 'h' || c === 'e' ? cat[1] : c === 'w' ? mix(cat[1], WHITE, 0.6) : c === 'n' ? hx('#f08a9a') : c === 'k' ? (open ? cat[2] : ink) : c === 't' ? cat[0] : 0;
        }, false, s);
        if (breathe) rect(Lr, cx + 6 * s, cy + s, 8 * s, s, cat[0]);
        if (open) { rect(Lr, cx - s, cy - 3 * s, s, 2 * s, cat[1]); rect(Lr, cx + 2 * s, cy - 3 * s, s, 2 * s, cat[1]); }
        if (Math.sin(t * 3) > 0.7) rect(Lr, cx + 12 * s, cy + 5 * s, 2 * s, s, cat[0]);
        K.commit(g, Lr, ink);
      };
    },
  });
})();

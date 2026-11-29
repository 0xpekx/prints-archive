// Set 2 · Physics: small simulations, stepped every frame and drawn in cells.
(function () {
  'use strict';
  const P = window.Proto, U = P.U, X = U.X, BLACK = 0xff000000, WHITE = 0xffffffff;

  P.addPixel({
    name: 'Surf', fam: 'Physics', sizes: [80, 100, 200], fps: 12,
    listens: 'The swell rises with the noise in the room; a clap throws up spray.',
    recipe: 'A beach seen side on: swells of several lengths add up and steepen, their crests spill into foam, and the depth of the water is painted in dithered bands.',
    make(R, U, g) {
      const VG = X.VG, inks = VG.inksN(R, 4, 0.35, true), waves = Array.from({ length: 4 }, (_, k) => ({ A: g.n * R.range(0.015, 0.04) / (k + 1) ** 0.5, k: R.range(0.04, 0.09) * (k + 1) * 100 / g.n, w: R.range(0.6, 1.2), p: R.range(0, 6) }));
      const { n, d } = g;
      g.trait('Sky', inks.name);
      const sw0 = waves.reduce((a, w) => a + w.A, 0) / n; g.trait('Swell', sw0 < 0.05 ? 'Gentle' : sw0 < 0.065 ? 'Rolling' : 'Heavy');
      // the hour, what stands at the shore, the water and where the horizon sits
      const time = VG.pick(g, 'Time', 'Day', ['Day', 'Day', 'Day', 'Sunset', 'Night', 'Dawn']), coast = VG.pick(g, 'Shore', 'Beach', ['Beach', 'Beach', 'Cliff', 'Pier', 'Rocks']);
      const water = VG.pick(g, 'Water', 'Blue', ['Blue', 'Blue', 'Tropical', 'Storm']), hz = VG.pick(g, 'Horizon', 'Middle', ['Middle', 'Middle', 'Low', 'High']);
      const horizon = Math.round(n * (hz === 'Low' ? 0.44 : hz === 'High' ? 0.28 : 0.36)), level = hz === 'Middle' ? n * 0.6 : horizon + n * 0.24;
      let seaC = water === 'Tropical' ? [X.rgb(150, 240, 225), X.rgb(30, 190, 190), X.rgb(10, 110, 140), X.rgb(5, 50, 80)] : water === 'Storm' ? [X.rgb(150, 170, 160), X.rgb(70, 100, 100), X.rgb(35, 55, 60), X.rgb(15, 25, 30)] : [X.mixPk(inks[2], 0xffd0c060, 0.5), 0xffa06020, 0xff602808, 0xff301004];
      let skyC = time === 'Sunset' ? [X.rgb(40, 20, 70), X.rgb(150, 50, 110), X.rgb(240, 120, 70), X.rgb(255, 200, 110)] : time === 'Night' ? [X.rgb(4, 6, 20), X.rgb(14, 22, 52), X.rgb(30, 44, 86)] : time === 'Dawn' ? [X.rgb(90, 120, 190), X.rgb(200, 170, 200), X.rgb(255, 210, 190)] : [X.shade(inks[0], 0.6), X.mixPk(inks[3], WHITE, 0.5)];
      if (time === 'Night') seaC = seaC.map(c => X.shade(c, 0.42)); else if (time === 'Sunset') seaC = seaC.map(c => X.mixPk(c, X.rgb(200, 90, 60), 0.22));
      const sea = X.rampPk(seaC, 6), sky = X.rampPk(skyC, 6), sand = time === 'Night' ? X.shade(0xff80c0e0, 0.45) : time === 'Sunset' ? X.mixPk(0xff80c0e0, X.rgb(220, 120, 90), 0.3) : 0xff80c0e0, far = X.mixPk(sea[1], sky[5], 0.35);
      // a sun or moon low over the water, and its broken reflection on the far sea
      const sunX = (g.home ? 0.5 : g.alt.range(0.25, 0.6)) * n, sunR = n * 0.06, sunY = time === 'Sunset' ? horizon - sunR * 0.3 : horizon - n * 0.16, sunC = time === 'Night' ? X.rgb(235, 235, 210) : time === 'Sunset' ? X.rgb(255, 230, 140) : X.rgb(255, 245, 220);
      const stars = time === 'Night' ? Array.from({ length: Math.round(n * 0.5) }, () => [g.alt.int(0, n - 1), g.alt.int(0, horizon - 3), g.alt()]) : [];
      const rock = time === 'Night' ? [X.rgb(18, 18, 26), X.rgb(30, 30, 40), X.rgb(46, 46, 58)] : [X.rgb(40, 34, 36), X.rgb(70, 60, 58), X.rgb(110, 96, 86)];
      const cliffTop = new Int16Array(n), rocks = coast === 'Rocks' ? Array.from({ length: 3 }, (_, k) => [n * (0.18 + k * 0.27 + g.alt.range(-0.05, 0.05)), n * g.alt.range(0.06, 0.11)]) : [];
      for (let x = 0; x < n; x++) cliffTop[x] = Math.round(horizon - n * 0.14 + Math.sin(x * 0.3) * 1.5 + (n - x) * 0.25);
      // the last of each wave running up the sand: a lace of foam, and wet sand darker behind it
      const wetSand = X.shade(sand, 0.78), wetSand2 = X.shade(sand, 0.68), lace = X.mixPk(WHITE, sea[0], 0.25);
      const foam = [], H = new Float32Array(n), S = new Float32Array(n), inp = g.input;
      let amp = 1;
      return (t, dt, f) => {
        // listening, the swell follows the room's loudness (eased, so it heaves rather than jumps)
        amp += ((inp.listening ? 1 + inp.level * 1.6 : 1) - amp) * 0.15;
        const claps = inp.listening ? inp.beats() : 0;
        for (let y = 0; y < n; y++) { const z = Math.min(5.99, y / horizon * 5.99); for (let x = 0; x < n; x++) d[y * n + x] = y >= horizon ? ((y - horizon) % 4 === 0 && (x + y * 3 + Math.floor(t * 3)) % 9 < 3 ? X.mixPk(far, WHITE, 0.25) : X.mixPk(far, sea[2], (y - horizon) / (level - horizon) * 0.6)) : sky[Math.min(5, Math.floor(z) + (X.dith4(x, y) < z % 1 ? 1 : 0))]; }
        if (time !== 'Day') {
          for (const [x, y, b] of stars) d[y * n + x] = b > 0.85 ? WHITE : X.rgb(110, 120, 160);
          for (let y = Math.max(0, Math.floor(sunY - sunR)); y < Math.min(horizon, sunY + sunR); y++) for (let x = Math.max(0, Math.floor(sunX - sunR)); x < Math.min(n, sunX + sunR); x++) if ((x + 0.5 - sunX) ** 2 + (y + 0.5 - sunY) ** 2 < sunR * sunR) d[y * n + x] = sunC;
          // the glitter path: short bright dashes under the sun that come and go
          for (let y = horizon + 1; y < level; y++) { const wdt = (y - horizon) * 0.35 + sunR * 0.6; for (let x = Math.max(0, Math.floor(sunX - wdt)); x < Math.min(n, sunX + wdt); x++) if ((x * 7 + y * 13 + Math.floor(t * 4) * 5) % 9 < 2) d[y * n + x] = X.mixPk(sunC, far, 0.35); }
        }
        for (let x = 0; x < n; x++) {
          let h = 0, s = 0;
          for (const w of waves) { const ph = w.k * x - w.w * t + w.p; h += w.A * Math.sin(ph); s += w.A * w.k * Math.cos(ph); }
          H[x] = level - h * amp; S[x] = s * amp;
        }
        // rocks stand in the surf: drawn before the water, so each wave washes over their feet
        for (const [rx, rr] of rocks) for (let x = Math.max(0, Math.floor(rx - rr)); x < Math.min(n, rx + rr); x++) {
          const top = Math.round(level - Math.sqrt(Math.max(0, rr * rr - (x + 0.5 - rx) ** 2)) * 0.8);
          for (let y = Math.max(0, top); y < n; y++) d[y * n + x] = y === top ? rock[2] : x > rx + rr * 0.2 ? rock[0] : rock[1];
        }
        for (let x = 0; x < n; x++) {
          const top = Math.round(H[x]), beach = n - Math.round((x / n) * n * 0.18) - 3, sw = Math.round(1.5 + 1.5 * Math.sin(t * 1.1 - x * 0.08) * (n / 100));
          for (let y = Math.max(0, top); y < n; y++) {
            if (y >= beach) { const wet = y - beach; d[y * n + x] = wet < 2 ? wetSand2 : wet < 4 + (sw > 1 ? 1 : 0) ? wetSand : (x * 3 + y * 7) % 11 ? sand : X.shade(sand, 0.85); continue; }
            if (y >= beach - 1 - sw) { d[y * n + x] = (x + y + (f >> 1)) % 3 ? lace : sea[1]; continue; }
            const z = (y - top) / (n - level) * 5;
            d[y * n + x] = sea[Math.min(5, Math.floor(z) + (X.dith4(x, y) < z % 1 ? 1 : 0))];
          }
          if (S[x] < -0.55 && R() < 0.5 && (amp === 1 || foam.length < 900)) foam.push({ x, y: top, life: 1, vx: -0.4 - R() * 0.6, vy: -R() * 0.4 });
          if (claps && foam.length < 600 && x % 2 === 0) foam.push({ x, y: top, life: 1, vx: g.alt.range(-0.8, 0.4), vy: -g.alt.range(0.6, 1.6) * n / 100 });
          if (S[x] < -0.3) { X.put(g, x, top, WHITE); X.put(g, x, top + 1, 0xffe0e0e0); }
        }
        // a headland: a lit grassy top edge, strata, a shadowed face toward the sea
        if (coast === 'Cliff') for (let x = Math.floor(n * 0.78); x < n; x++) for (let y = Math.max(0, cliffTop[x]); y < n; y++) d[y * n + x] = y - cliffTop[x] < 2 ? rock[2] : (x * 5 + (y >> 2) * 3) % 7 === 0 || x < n * 0.8 ? rock[0] : rock[1];
        if (coast === 'Cliff') for (let k = 0; k < 3; k++) { const x = Math.floor(n * 0.78) - 1 - k, y = Math.round(H[Math.max(0, x)]) - ((f + k * 3) % 6); if (y > 0) X.put(g, x, y, WHITE); }
        if (coast === 'Pier') {
          const deckY = Math.round(horizon + n * 0.08), x0 = Math.round(n * 0.4), sp = Math.max(4, Math.round(n / 14));
          for (let x = x0; x < n; x += sp) for (let y = deckY; y < n; y++) for (let xx = x; xx < Math.min(n, x + (n >= 100 ? 2 : 1)); xx++) d[y * n + xx] = y > H[xx] ? X.shade(rock[1], 0.7) : xx > x ? rock[0] : rock[1];
          X.rect(g, x0 - 1, deckY - 2, n - x0 + 1, 2, rock[2]); X.rect(g, x0 - 1, deckY, n - x0 + 1, 1, rock[0]);
          for (let x = x0; x < n; x += 3) X.put(g, x, deckY - 4, rock[1]); X.rect(g, x0 - 1, deckY - 5, n - x0 + 1, 1, rock[1]);
        }
        // spray where the swell meets a rock
        for (const [rx, rr] of rocks) for (let x = Math.max(0, Math.floor(rx - rr)); x < Math.min(n, rx + rr); x++) { const top = Math.round(level - Math.sqrt(Math.max(0, rr * rr - (x + 0.5 - rx) ** 2)) * 0.8); if (H[x] < top + 3 && (x + f) % 3 === 0) X.put(g, x, top - 1 - ((x + f) & 1), WHITE); }
        for (const p of foam) { p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= 0.04; if (p.life > 0) X.put(g, p.x, p.y, p.life > 0.5 ? WHITE : 0xffd0c8c0); }
        for (let k = foam.length - 1; k >= 0; k--) if (foam[k].life <= 0) foam.splice(k, 1);
      };
    },
  });

  P.addPixel({
    name: 'Ball Pit', fam: 'Physics', sizes: [80, 100], fps: 12,
    interactive: 'Click to drop a ball where you point.',
    listens: 'A clap makes every ball jump; a loud room keeps them bouncing.',
    recipe: 'Balls of every size poured into a box, falling, bouncing off one another and settling into a heap; when the box is full it tips them out and fills again.',
    make(R, U, g) {
      // the original palette on the opening variation and at least half the rolls; a curated pixel scheme otherwise
      const VG = X.VG;
      if (g.home || g.alt() < 0.5) { const inks = VG.inksN(R, 6, 0.5); g.trait('Palette', inks.name); return pit(R, g, inks, X.shade(inks[0], 0.15), X.shade(inks[1], 0.08)); }
      const sc = X.PIX.scheme(R);
      g.trait('Palette', sc.name);
      return pit(R, g, sc.ramps.map(r => r[1]), sc.ground[2], sc.ground[0]);
      function pit(R, g, inks, floorC, bg) {
        const { n, d } = g, balls = [], inp = g.input;
        g.trait('Grid', n);
        // where the balls pour in, how big they run, and the wall behind the box
        const pour = VG.pick(g, 'Pour', 'Middle', ['Middle', 'Middle', 'Left', 'Right', 'Two spouts']), sizes = VG.pick(g, 'Balls', 'Mixed', ['Mixed', 'Mixed', 'Marbles', 'Beach balls']);
        const wall = VG.pick(g, 'Wall', 'Plain', ['Plain', 'Plain', 'Tiles', 'Stripes', 'Dots']), SZ = sizes === 'Marbles' ? 0.62 : sizes === 'Beach balls' ? 1.45 : 1, cap = n * 0.9 / (SZ * SZ);
        const wallC = X.mixPk(bg, X.shade(inks[2 % inks.length], 0.5), 0.22), wallP = new Uint32Array(n * n).fill(bg);
        if (wall !== 'Plain') for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (wall === 'Tiles' ? x % 10 === 0 || y % 10 === 0 : wall === 'Stripes' ? (x >> 2) % 3 === 0 : x % 7 === 3 && y % 7 === 3) wallP[y * n + x] = wallC;
        let tip = 0;
        // the smallest balls are kept big enough to read as balls, not specks
        const add = (x, y, vx, r, c) => balls.push({ x, y, vx, vy: 0, r: Math.max(2.5, r) * n / 100, c });
        let spout = 0;
        const sim = f => {
          if (!tip && f % 3 === 0 && balls.length < cap) { let x = n / 2 + R.range(-n * 0.2, n * 0.2); if (pour === 'Left') x = n * 0.2 + (x - n / 2) * 0.5; else if (pour === 'Right') x = n * 0.8 + (x - n / 2) * 0.5; else if (pour === 'Two spouts') x = ((spout++) & 1 ? n * 0.75 : n * 0.25) + (x - n / 2) * 0.4; add(x, -4, R.range(-0.5, 0.5), R.pick([2, 2.5, 3, 3.5, 4.5, 5.5]) * SZ, inks[R.int(0, inks.length - 1)]); }
          if (balls.length >= cap && !tip) tip = 1;
          const floorY = tip ? n * 3 : n - 2;
          for (let it = 0; it < 3; it++) {
            for (const b of balls) {
              if (it === 0) { b.vy += 0.12; b.x += b.vx; b.y += b.vy; b.vx *= 0.99; }
              if (b.y > floorY - b.r) { b.y = floorY - b.r; b.vy *= -0.3; b.vx *= 0.9; }
              if (b.x < b.r) { b.x = b.r; b.vx *= -0.5; } if (b.x > n - b.r) { b.x = n - b.r; b.vx *= -0.5; }
            }
            for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
              const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), m = a.r + b.r;
              if (dist < m && dist > 0) {
                const push = (m - dist) / 2, ux = dx / dist, uy = dy / dist;
                a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
                const rel = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
                if (rel < 0) { a.vx += ux * rel * 0.5; a.vy += uy * rel * 0.5; b.vx -= ux * rel * 0.5; b.vy -= uy * rel * 0.5; }
              }
            }
          }
          if (tip) { for (const b of balls) b.vx += 0.02; if (balls.every(b => b.y > n + 8 || b.x > n + 8)) { balls.length = 0; tip = 0; } }
        };
        // the box is already filling when the piece opens
        const WARM = 120;
        for (let k = 0; k < WARM; k++) sim(k);
        return (t, dt, f) => {
          // taps drop balls (a burst of remembered taps is capped by the box: past full they wait for the next fill)
          for (const tap of inp.taps()) if (!tip && balls.length < cap + 6) add(tap.x * n, tap.y * n, 0, g.alt.pick([3, 4, 5.5]), inks[g.alt.int(0, inks.length - 1)]);
          if (inp.listening) {
            // a clap kicks every ball upward; a loud room keeps the top of the heap jostling
            const claps = inp.beats();
            if (claps) for (const b of balls) { b.vy -= g.alt.range(0.7, 1.5) * n / 100; b.vx += g.alt.range(-0.6, 0.6); }
            if (inp.level > 0.25) for (const b of balls) if (g.alt() < inp.level * 0.08) b.vy -= g.alt.range(0.3, 1) * inp.level * n / 100;
          }
          sim(f + WARM);
          if (wall === 'Plain') d.fill(bg); else d.set(wallP);
          // the floor is a trapdoor: when the box tips it swings open from the middle
          if (!tip) X.rect(g, 0, n - 2, n, 2, floorC); else { X.rect(g, 0, n - 2, 3, 2, floorC); X.rect(g, n - 3, n - 2, 3, 2, floorC); }
          for (const b of balls) X.disc(g, b.x, b.y, b.r, (x, y) => { const lx = (x + 0.5 - b.x) / b.r, ly = (y + 0.5 - b.y) / b.r; return lx < -0.2 && ly < -0.2 && lx * lx + ly * ly < 0.5 ? X.mixPk(b.c, WHITE, 0.5) : lx + ly > 0.7 ? X.shade(b.c, 0.65) : b.c; });
        };
      }
    },
  });

  P.addPixel({
    name: 'Ink Drop', seed: 2, fam: 'Physics', sizes: [50, 80], fps: 12,
    interactive: 'Drag through the water to stir in ink; click to let a drop fall.',
    recipe: 'Ink in water, solved as a real fluid: jets that slowly turn push the water, the ink rides the current and curls into eddies, and the colours are kept to a few flat inks.',
    make(R, U, g) {
      const { n, d } = g, N = n * n, inks = X.VG.inksN(R, 4, 0.5), cols = inks.map(X.unpk), inp = g.input;
      let lpx = null, lpy = null, stir = 0, drops = 0;
      const VG = X.VG;
      let u = new Float32Array(N), v = new Float32Array(N), u2 = new Float32Array(N), v2 = new Float32Array(N), p = new Float32Array(N), div = new Float32Array(N);
      let dr = new Float32Array(N), dg = new Float32Array(N), db = new Float32Array(N), dr2 = new Float32Array(N), dg2 = new Float32Array(N), db2 = new Float32Array(N);
      const jets = Array.from({ length: R.int(2, 3) }, (_, k) => ({ a: R.range(0, U.TAU), r: R.range(0.2, 0.35), spin: R.range(0.15, 0.3) * R.sign(), col: cols[k % cols.length] }));
      g.trait('Palette', inks.name); g.trait('Grid', n); g.trait('Jets', jets.length);
      // how the jets are set (circling, facing each other across the tank, or rising from the floor), what the water is
      // (dark, or milk the ink clouds on), and how many steps of strength the ink is cut to
      const layout = VG.pick(g, 'Jets set', 'Circling', ['Circling', 'Circling', 'Facing', 'Fountain']), water = VG.pick(g, 'Water', 'Dark', ['Dark', 'Dark', 'Milk', 'Deep blue']), shades = VG.pick(g, 'Shades', 4, [4, 4, 2, 6]);
      const paper = water === 'Milk' ? [240, 236, 226] : water === 'Deep blue' ? [6, 14, 34] : [0, 0, 0], QS = 256 / shades;
      const I = (x, y) => Math.max(0, Math.min(n - 1, y)) * n + Math.max(0, Math.min(n - 1, x));
      const sample = (f, x, y) => { x = Math.max(0, Math.min(n - 1.001, x)); y = Math.max(0, Math.min(n - 1.001, y)); const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, i = y0 * n + x0; return (f[i] * (1 - fx) + f[i + 1] * fx) * (1 - fy) + (f[i + n] * (1 - fx) + f[i + n + 1] * fx) * fy; };
      // ink and push laid down in a soft round spot, so a nozzle is a bead of colour, not a square stamp
      const spot = (cx, cy, rad, c, fx, fy) => {
        for (let y = Math.ceil(-rad); y <= rad; y++) for (let x = Math.ceil(-rad); x <= rad; x++) {
          const q = 1 - (x * x + y * y) / (rad * rad + 0.5);
          if (q <= 0) continue;
          const i = I(Math.round(cx + x), Math.round(cy + y)), w = Math.min(1, q * 1.6);
          u[i] += fx * w; v[i] += fy * w; dr[i] += (c[0] - dr[i]) * w; dg[i] += (c[1] - dg[i]) * w; db[i] += (c[2] - db[i]) * w;
        }
      };
      const step = t => {
        jets.forEach((j, k) => {
          const a = j.a + t * j.spin;
          let cx = n / 2 + Math.cos(a) * n * j.r, cy = n / 2 + Math.sin(a) * n * j.r, dir = a + Math.PI / 2 + 0.6;
          if (layout === 'Facing') { const b = j.a * 0.2 + k * U.TAU / jets.length + Math.sin(a) * 0.35; cx = n / 2 + Math.cos(b) * n * 0.36; cy = n / 2 + Math.sin(b) * n * 0.36; dir = b + Math.PI + Math.sin(a * 1.3) * 0.5; }
          else if (layout === 'Fountain') { cx = n * (k + 1) / (jets.length + 1) + Math.sin(a) * n * 0.08; cy = n * 0.86; dir = -Math.PI / 2 + Math.sin(a * 1.3) * 0.6; }
          // the round spot covers ~15 cells' worth of weight where the original square stamp
          // covered 25, so each cell is pushed 1.0 (not 0.6): the same total push, the original pace
          spot(cx, cy, 2.5, j.col, Math.cos(dir), Math.sin(dir));
        });
        // advect velocity and dye backwards along the flow
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, sx = x - u[i], sy = y - v[i];
          u2[i] = sample(u, sx, sy) * 0.995; v2[i] = sample(v, sx, sy) * 0.995;
          dr2[i] = sample(dr, sx, sy) * 0.996; dg2[i] = sample(dg, sx, sy) * 0.996; db2[i] = sample(db, sx, sy) * 0.996;
        }
        [u, u2] = [u2, u]; [v, v2] = [v2, v]; [dr, dr2] = [dr2, dr]; [dg, dg2] = [dg2, dg]; [db, db2] = [db2, db];
        // make it incompressible
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; div[i] = -0.5 * (u[i + 1] - u[i - 1] + v[i + n] - v[i - n]); p[i] = 0; }
        for (let k = 0; k < 16; k++) for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; p[i] = (div[i] + p[i - 1] + p[i + 1] + p[i - n] + p[i + n]) / 4; }
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; u[i] -= 0.5 * (p[i + 1] - p[i - 1]); v[i] -= 0.5 * (p[i + n] - p[i - n]); }
      };
      // the water already holds a few seconds of ink when the piece opens
      const WARM = 2.5, dt0 = 1 / 12;
      for (let k = 0; k < WARM * 12; k++) step(k * dt0);
      return t => {
        // a click lets a drop of ink fall: it lands as a bead and blooms outward
        for (const tap of inp.taps()) {
          const c = cols[(drops++) % cols.length], cx = tap.x * n, cy = tap.y * n;
          for (let a = 0; a < 8; a++) { const ang = a / 8 * U.TAU; spot(cx + Math.cos(ang) * 1.5, cy + Math.sin(ang) * 1.5, 1.5, c, Math.cos(ang) * 0.5, Math.sin(ang) * 0.5); }
          spot(cx, cy, 2.2, c, 0, 0);
        }
        if (inp.down) {   // the viewer stirs: push along the drag and lay down ink
          const px = inp.x * n, py = inp.y * n;
          if (lpx !== null) { const vx = Math.max(-2, Math.min(2, px - lpx)), vy = Math.max(-2, Math.min(2, py - lpy)), c = cols[(stir >> 4) % cols.length]; spot(px, py, 2.5, c, vx * 0.84, vy * 0.84); stir++; }
          lpx = px; lpy = py;
        } else lpx = null;
        step(t + WARM);
        // each cell keeps the hue of the ink in it and only its strength is cut to four
        // dithered steps, so thin ink fades in clean grains of its own colour
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, r = dr[i], gg = dg[i], b = db[i], m = Math.max(r, gg, b);
          if (water === 'Dark' && shades === 4) {
            if (m < 1) { d[i] = BLACK; continue; }
            const L = Math.min(4, Math.floor(m / 64 + X.dith4(x, y))) * 64, k = Math.min(255, L) / m;
            d[i] = X.rgb(Math.min(255, r * k), Math.min(255, gg * k), Math.min(255, b * k));
            continue;
          }
          // the ink's strength in a few dithered steps, laid over the water's own colour
          const a = m < 1 ? 0 : Math.min(shades, Math.floor(m * (water === 'Milk' ? 1.6 : 1) / QS + X.dith4(x, y))) / shades, k = m < 1 ? 0 : (water === 'Milk' ? 175 : 255) / m;
          d[i] = X.rgb(paper[0] + (Math.min(255, r * k) - paper[0]) * a, paper[1] + (Math.min(255, gg * k) - paper[1]) * a, paper[2] + (Math.min(255, b * k) - paper[2]) * a);
        }
      };
    },
  });

  P.addPixel({
    name: 'Window', fam: 'Physics', sizes: [80, 100], fps: 12,
    interactive: 'Drag across the glass to wipe it clear; a click wipes a spot.',
    listens: 'The rain comes down harder as the room gets louder.',
    recipe: 'Rain on a window at night, with the city out of focus behind it. Small drops cling; big ones grow, give way and run down, swallowing the drops in their path and leaving a clear trail.',
    make(R, U, g) {
      const { n, d } = g, N = n * n, VG = X.VG, inks = VG.inksN(R, 5, 0.4), bg = new Uint32Array(N), inp = g.input;
      g.trait('Lights', inks.name); g.trait('Grid', n);
      // what is out there (a city, a street, a harbour or a fair), the hour, and the window's own frame
      const scene = VG.pick(g, 'View', 'City', ['City', 'City', 'Street', 'Harbour', 'Fairground']), hour = VG.pick(g, 'Hour', 'Night', ['Night', 'Night', 'Dusk']), frame = VG.pick(g, 'Frame', 'None', ['None', 'None', 'Cross bars', 'Sash']);
      const duskA = X.rgb(70, 60, 120), duskB = X.rgb(150, 90, 110);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = hour === 'Dusk' ? X.mixPk(X.mixPk(duskA, duskB, y / n), X.shade(inks[0], 0.3), 0.35) : X.shade(inks[0], 0.06 + 0.06 * y / n);
      const hzY = Math.round(n * 0.52);
      if (scene === 'Harbour') for (let y = hzY; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = X.shade(bg[y * n + x], 0.55);
      // the city's lights out of focus: discs of light that add up where they overlap, each with the
      // slightly brighter rim a lens gives them
      const glowAdd = (i, c, k) => { const v = bg[i]; bg[i] = X.rgb(Math.min(255, (v & 255) + (c & 255) * k), Math.min(255, (v >> 8 & 255) + (c >> 8 & 255) * k), Math.min(255, (v >> 16 & 255) + (c >> 16 & 255) * k)); };
      for (let k = 0; k < 40; k++) {
        let cx = R.range(0, n), cy = R.range(n * 0.2, n), r = R.range(2, 6) * n / 100, c = X.shade(inks[R.int(0, inks.length - 1)], R.range(0.35, 0.8));
        // the same lights, set out as a street of lamps and tail-lights, a waterfront, or a wheel of bulbs
        if (scene === 'Street') { cy = n * 0.55 + (cy / n - 0.2) / 0.8 * n * 0.3; if (k % 3 === 0) c = X.rgb(255, 60, 40); else if (k % 3 === 1) c = X.rgb(255, 235, 200); r *= 0.8; }
        else if (scene === 'Harbour') { cy = n * 0.36 + (cy / n - 0.2) / 0.8 * n * 0.14; r *= 0.75; }
        else if (scene === 'Fairground') { const a = cx / n * U.TAU, rr = n * (k % 2 ? 0.3 : 0.18); cx = n * 0.5 + Math.cos(a) * rr; cy = n * 0.5 + Math.sin(a) * rr; r *= 0.6; }
        X.disc({ n, d: bg }, cx, cy, r, (x, y) => { const q = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r; glowAdd(y * n + x, c, q > 0.72 ? 0.9 : 0.68); return bg[y * n + x]; });
        // on the water, each harbour light trails a broken column of reflection
        if (scene === 'Harbour') for (let y = hzY + 1; y < n; y += 2) { const w = Math.max(0.6, r * 0.6), sx = cx + Math.sin(y * 0.7 + k) * 1.2; for (let x = Math.floor(sx - w); x < sx + w; x++) if (x >= 0 && x < n) glowAdd(y * n + x, c, 0.3 * (1 - (y - hzY) / (n - hzY) * 0.7)); }
      }
      if (scene === 'Fairground') for (let y = Math.round(n * 0.5); y < n; y++) for (let x = Math.round(n * 0.5) - 1; x <= Math.round(n * 0.5); x++) glowAdd(y * n + x, inks[1], 0.15);
      // far lights too small to blur: a scatter of pin-points low in the view
      for (let k = 0; k < n * 0.4; k++) { const x = g.alt.int(0, n - 1), y = g.alt.int(Math.round(n * 0.45), n - 1); glowAdd(y * n + x, inks[g.alt.int(0, inks.length - 1)], 0.5); }
      // the fogged glass: the same view softened and lifted, so wiped and run-down glass shows it sharp
      const fogBg = new Uint32Array(N), haze = X.mixPk(X.shade(inks[0], 0.3), 0xff504840, 0.6);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let r = 0, gg = 0, b = 0, c = 0;
        for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const xx = x + u, yy = y + v; if (xx < 0 || yy < 0 || xx >= n || yy >= n) continue; const q = bg[yy * n + xx]; r += q & 255; gg += q >> 8 & 255; b += q >> 16 & 255; c++; }
        fogBg[y * n + x] = X.mixPk(X.rgb(r / c, gg / c, b / c), haze, 0.32);
      }
      const drops = [], fog = new Float32Array(N).fill(1);
      const wipe = (cx, cy, r) => { for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(n, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(n, cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) fog[y * n + x] = 0; for (const a of drops) if ((a.x - cx) ** 2 + (a.y - cy) ** 2 < r * r) a.dead = true; };
      const sim = rain => {
        for (let k = 0; k < rain; k++) drops.push({ x: R.range(0, n), y: R.range(0, n), r: R.range(0.6, 1.4) * n / 100, vy: 0 });
        for (const a of drops) {
          if (a.r > 2.2 * n / 100) { a.vy = Math.min(1.2, a.vy + 0.05); a.y += a.vy; a.x += Math.sin(a.y * 0.3) * 0.15; for (let k = -1; k <= 1; k++) { const i = Math.floor(a.y - a.r) * n + Math.floor(a.x) + k; if (i >= 0 && i < N) fog[i] = 0; } }
          else a.r += 0.004;
        }
        for (let i = 0; i < drops.length; i++) for (let j = i + 1; j < drops.length; j++) {
          const a = drops[i], b = drops[j];
          if (a.dead || b.dead) continue;
          if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r) { const big = a.r >= b.r ? a : b, small = big === a ? b : a; big.r = Math.sqrt(big.r * big.r + small.r * small.r); small.dead = true; }
        }
        for (let k = drops.length - 1; k >= 0; k--) if (drops[k].dead || drops[k].y > n + 5) drops.splice(k, 1);
        while (drops.length > 260) drops.shift();
        for (let i = 0; i < N; i++) fog[i] = Math.min(1, fog[i] + 0.002);
      };
      // it has been raining for a while when the piece opens
      for (let k = 0; k < 90; k++) sim(2);
      return (t, dt, f) => {
        // listening, the rain thickens with the room's loudness
        sim(inp.listening ? 2 + Math.round(inp.level * 9) : 2);
        if (inp.down) wipe(inp.x * n, inp.y * n, n * 0.06);
        for (const tap of inp.taps()) wipe(tap.x * n, tap.y * n, n * 0.06);
        for (let i = 0; i < N; i++) d[i] = X.mixPk(bg[i], fogBg[i], fog[i] * 0.88);
        for (const a of drops) X.disc(g, a.x, a.y, Math.max(0.7, a.r), (x, y) => {
          const lx = (x + 0.5 - a.x) / a.r, ly = (y + 0.5 - a.y) / a.r, sx = Math.round(a.x - lx * a.r * 2.5), sy = Math.round(a.y - ly * a.r * 2.5);
          if (lx < -0.3 && ly < -0.3) return 0xffe0e0e0;
          const seen = bg[Math.max(0, Math.min(n - 1, sy)) * n + Math.max(0, Math.min(n - 1, sx))];
          // each drop is a little lens: the view through it, upside down and gathered brighter, lit along its lower rim
          return X.mixPk(seen, WHITE, 0.24 + (ly > 0.5 ? 0.22 : 0));
        });
        // the window's frame, in front of everything: dark wood with a lit inner edge
        if (frame !== 'None') {
          const fw = Math.max(2, Math.round(n * 0.03)), wood = X.rgb(26, 20, 18), edge = X.rgb(64, 52, 44);
          if (frame === 'Cross bars') { X.rect(g, Math.round(n / 2 - fw / 2), 0, fw, n, wood); X.rect(g, 0, Math.round(n / 2 - fw / 2), n, fw, wood); X.rect(g, Math.round(n / 2 - fw / 2), 0, 1, n, edge); X.rect(g, 0, Math.round(n / 2 - fw / 2), n, 1, edge); }
          else { const y0 = Math.round(n * 0.4); X.rect(g, 0, y0, n, fw + 1, wood); X.rect(g, 0, y0, n, 1, edge); X.rect(g, 0, 0, fw, n, wood); X.rect(g, n - fw, 0, fw, n, wood); X.rect(g, fw, 0, 1, n, edge); }
        }
      };
    },
  });

  P.addPixel({
    name: 'Galton', fam: 'Physics', sizes: [80, 100], fps: 12,
    interactive: 'Click to pour in a handful of beads.',
    recipe: 'Beads poured through a triangle of pegs, each knocked left or right at every row by chance, collect in columns that grow into the bell curve, or a lopsided one when the board leans.',
    make(R, U, g) {
      // the original palette on the opening variation and at least half the rolls; a curated scheme and a leaning board otherwise
      const VG = X.VG;
      if (g.home || g.alt() < 0.5) { const inks = VG.inksN(R, 5, 0.5); g.trait('Palette', inks.name); return board(inks, 0xff8a8a8a, 0xff101010, g.home ? 0.5 : g.alt.pick([0.5, 0.5, 0.5, 0.36, 0.64])); }
      const sc = X.PIX.scheme(R);
      g.trait('Palette', sc.name);
      return board(sc.ramps.map(r => r[1]), sc.ramps[0][2], sc.ground[0], R.pick([0.5, 0.5, 0.5, 0.35, 0.65]));
      function board(inks, peg, bg, lean) {
        g.trait('Board', lean < 0.45 ? 'Leans right' : lean > 0.55 ? 'Leans left' : 'Level'); g.trait('Grid', g.n);
        // how fine the pins are set, how the beads are coloured, and the case the board is built in
        const pins = VG.pick(g, 'Pins', 'Standard', ['Standard', 'Standard', 'Fine', 'Coarse']), fill = VG.pick(g, 'Beads', 'Bands', ['Bands', 'Bands', 'Confetti', 'By column']), cased = VG.pick(g, 'Case', 'Plain', ['Plain', 'Plain', 'Wood', 'Glass']);
        const { n, d } = g, sp = pins === 'Fine' ? 3 : pins === 'Coarse' ? 5 : 4, rows = pins === 'Standard' ? Math.floor(n / 10) : Math.floor(n * 0.4 / sp), top = 6, cx = n / 2, bins = new Uint16Array(rows + 1), stacks = Array.from({ length: rows + 1 }, () => []), inp = g.input;
        // coarser pins take a frame longer per row, so the beads never fall faster than on the standard board
        const SUBN = sp === 5 ? 3 : 2;
        const wall = cased === 'Wood' ? X.rgb(110, 70, 40) : cased === 'Glass' ? X.rgb(90, 120, 140) : 0xff404040, floorC = cased === 'Wood' ? X.rgb(150, 100, 60) : cased === 'Glass' ? X.rgb(150, 180, 200) : 0xff606060;
        if (cased === 'Wood') { bg = X.rgb(46, 28, 18); peg = X.rgb(230, 190, 90); } else if (cased === 'Glass') { bg = X.rgb(14, 24, 34); peg = X.rgb(190, 225, 240); }
        const beads = [], floorY = n - 2, binTop = top + rows * sp + 6;
        let col = 0, draining = false, poured = 0;
        const sim = f => {
          if (f % 2 === 0) beads.push({ row: -1, k: 0, sub: 0, c: fill === 'Confetti' ? inks[g.alt.int(0, inks.length - 1)] : inks[(col++ >> 4) % inks.length] });
          for (const b of beads) {
            if (b.row < rows) { if (++b.sub >= SUBN) { b.sub = 0; b.row++; if (b.row > 0) b.k += (b.alt ? g.alt() : R()) < lean ? 0 : 1; } }
            else if (!b.done) { b.done = true; bins[b.k]++; stacks[b.k].push(fill === 'By column' && !b.alt ? inks[Math.abs(b.k - (rows >> 1)) % inks.length] : b.c); }
          }
          for (let k = beads.length - 1; k >= 0; k--) if (beads[k].done) { if (beads[k].alt) poured--; beads.splice(k, 1); }
          // a full board is not wiped: a gate in the floor opens and the columns run out from the bottom
          if (!draining && Math.max(...bins) > floorY - binTop - 2) draining = true;
          if (draining) { let left = 0; stacks.forEach((s, k) => { s.splice(0, 2); bins[k] = s.length; left += s.length; }); if (!left) draining = false; }
        };
        // the columns have been filling for a while when the piece opens
        const WARM = 160;
        for (let k = 0; k < WARM; k++) sim(k);
        return (t, dt, f) => {
          // each tap pours a handful of white beads; a burst of remembered taps is capped at a few handfuls in flight
          for (const tap of inp.taps()) if (poured < 48) for (let k = 0; k < 12; k++) { beads.push({ row: -1 - k, k: 0, sub: 0, c: WHITE, alt: true }); poured++; }
          sim(f + WARM);
          d.fill(bg);
          for (let r = 0; r < rows; r++) for (let k = 0; k <= r; k++) X.put(g, cx + (k - r / 2) * sp * 2, top + r * sp, peg);
          for (let k = 0; k <= rows; k++) {
            const x = Math.round(cx + (k - rows / 2) * sp * 2);
            X.rect(g, x - sp, binTop, 1, floorY - binTop, wall);
            stacks[k].forEach((c, j) => X.rect(g, x - sp + 1, floorY - 1 - j, sp * 2 - 1, 1, c));
          }
          X.rect(g, 0, floorY, n, 2, floorC);
          if (draining) for (let k = 0; k <= rows; k++) { const x = Math.round(cx + (k - rows / 2) * sp * 2); X.rect(g, x - sp + 2, floorY, sp * 2 - 3, 2, bg); }
          for (const b of beads) {
            const r = Math.max(0, b.row), x = cx + (b.k - r / 2) * sp * 2 + (b.sub ? ((b.alt ? g.alt() : R()) < 0.5 ? -1 : 1) : 0), y = top + r * sp - 2 + b.sub * 2;
            X.rect(g, x, y, 2, 2, b.c);
          }
        };
      }
    },
  });

  P.addPixel({
    name: 'Thermal', seed: 2, fam: 'Physics', sizes: [80, 100], fps: 10,
    interactive: 'Your pointer is a warm hand in front of the camera; touch the wall to leave a handprint.',
    recipe: 'A room seen through a heat camera: figures walk in and out, a cup steams on the table, a cat sleeps by the radiator, and the warmth they leave spreads and fades.',
    make(R, U, g) {
      const { n, d } = g, N = n * n, T = new Float32Array(N), T2 = new Float32Array(N), VG = X.VG;
      // the camera's false colour (ironbow, rainbow, white-hot or arctic), the pet and what heats the room
      const cam = VG.pick(g, 'Camera', 'Ironbow', ['Ironbow', 'Ironbow', 'Rainbow', 'White hot', 'Arctic']), pet = VG.pick(g, 'Pet', 'Cat', ['Cat', 'Cat', 'Dog', 'Two cats']), heater = VG.pick(g, 'Heater', 'Radiator', ['Radiator', 'Radiator', 'Fireplace']);
      const iron = X.rampPk(cam === 'Rainbow' ? [X.rgb(10, 0, 40), X.rgb(40, 0, 160), X.rgb(0, 120, 220), X.rgb(0, 200, 120), X.rgb(240, 230, 0), X.rgb(255, 90, 0), X.rgb(255, 255, 255)] : cam === 'White hot' ? [X.rgb(8, 8, 10), X.rgb(50, 50, 56), X.rgb(120, 120, 126), X.rgb(200, 200, 204), WHITE] : cam === 'Arctic' ? [X.rgb(4, 10, 40), X.rgb(20, 60, 140), X.rgb(60, 160, 220), X.rgb(200, 240, 255), X.rgb(255, 210, 120), X.rgb(255, 140, 40)] : [0xff200000, 0xff802040, 0xffa020c0, 0xff2050f0, 0xff20b0ff, 0xffa0f0ff, WHITE], 64);
      // o: the warmest skin, x: clothed body, l: legs, cooler still
      const mask = (x0, y0, spr, s, heat) => { for (let r = 0; r < spr.length; r++) for (let c = 0; c < spr[r].length; c++) { const ch = spr[r][c]; if (ch !== '.') { const h = heat * (ch === 'o' ? 1 : ch === 'l' ? 0.7 : 0.8); for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) { const x = Math.round(x0 + c * s + u), y = Math.round(y0 + r * s + v); if (x >= 0 && y >= 0 && x < n && y < n) T[y * n + x] = Math.max(T[y * n + x], h); } } } };
      // two strides, so the figures walk instead of gliding
      const person = [['.oo.', '.oo.', 'xxxx', 'xxxx', 'xxxx', '.xx.', '.ll.', '.l.l', '.l.l'], ['.oo.', '.oo.', 'xxxx', 'xxxx', 'xxxx', '.xx.', '.ll.', '.ll.', '.ll.']], cat = ['x..x...', 'xxxx...', 'xxxxxxx', '.xxxxxx', '.x...x.'], cup = ['xxx', 'xxxx', 'xxx'];
      const lens = VG.pick(g, 'Lens', 'Wide', ['Wide', 'Wide', 'Close']), s = Math.max(1, Math.round(n / 40)) + (lens === 'Close' ? 1 : 0), walkers = Array.from({ length: R.int(1, 3) }, () => ({ x: R.range(-20, n), v: R.range(0.2, 0.45) * R.sign() }));
      const radX = R.pick([4, n - 10]), catX = radX < n / 2 ? radX + 8 : radX - 8 * s - 4, tableX = R.range(0.3, 0.55) * n, inp = g.input;
      g.trait('People', walkers.length);
      const dog = ['......xo', 'x....xxx', 'xxxxxxx.', 'xxxxxxx.', 'l.l..l.l', 'l.l..l.l'], fireW = 12 * s / 2 | 0;
      // which room the camera looks into: a lounge with a cup on the table, a bedroom with a sleeper, or a kitchen with the hob on
      const room0 = VG.pick(g, 'Room', 'Lounge', ['Lounge', 'Lounge', 'Bedroom', 'Kitchen']);
      const sleeper = ['.....oo', 'xxxxxoo', 'xxxxxxx'], pot = ['x....x', 'xxxxxx', 'xxxxxx'];
      const petX = heater === 'Radiator' ? catX : radX < n / 2 ? 2 + fireW + 2 : n - 2 - fireW - 8 * s - 2;
      // the room itself, faintly: walls a touch warmer than the cold window glass, the floor warmer again,
      // and a lamp overhead; laid under everything else as the temperature nothing falls below
      const room = new Float32Array(N), winW = Math.round(n * 0.26), winX = radX < n / 2 ? Math.round(n * 0.62) : Math.round(n * 0.12), winY = Math.round(n * 0.14), winH = Math.round(n * 0.26), lampX = Math.round(n * g.alt.range(0.3, 0.7));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let v = 0.022 + 0.012 * y / n;
        if (y > n - 3) v = 0.07;
        if (x >= winX && x < winX + winW && y >= winY && y < winY + winH) v = x === winX || x === winX + winW - 1 || y === winY || y === winY + winH - 1 || x === winX + (winW >> 1) ? 0.05 : 0.0;
        const ly = y - 3, lx = x - lampX;
        if (ly >= 0 && ly < 2 * s && Math.abs(lx) <= s) v = 0.62; else if (y < 3 && lx === 0) v = 0.14;
        room[y * n + x] = v;
      }
      // handprints the viewer leaves on the wall, fading over half a minute
      const prints = [], palm = ['.l.l.', 'llll.', 'lxxxl', 'xxxx.', '.xx..'];
      return (t, dt, f) => {
        for (const tap of inp.taps()) { prints.push({ x: tap.x * n - 2.5 * s, y: tap.y * n - 2.5 * s, h: 0.9 }); if (prints.length > 10) prints.shift(); }
        for (let i = 0; i < N; i++) { const v = T[i] * 0.9; T[i] = v > room[i] ? v : room[i]; }
        for (let k = prints.length - 1; k >= 0; k--) { const p = prints[k]; p.h *= 0.994; if (p.h < 0.14) prints.splice(k, 1); else mask(p.x, p.y, palm, s, p.h); }
        if (inp.inside) X.disc({ n, d: T }, inp.x * n, inp.y * n, 3 * s, 0.95);
        if (heater === 'Radiator') for (let y = Math.round(n * 0.55); y < n * 0.85; y++) for (let x = radX; x < radX + 5; x++) T[y * n + x] = Math.max(T[y * n + x], (y & 2) ? 0.75 : 0.6);
        else {
          // a hearth: a warm surround and flames that lick and flicker inside it
          const fx0 = radX < n / 2 ? 2 : n - 2 - fireW, fy1 = n - 2, fy0 = Math.round(n * 0.62);
          for (let y = fy0; y < fy1; y++) for (let x = fx0; x < fx0 + fireW; x++) { const edge = x < fx0 + s || x >= fx0 + fireW - s || y < fy0 + s; T[y * n + x] = Math.max(T[y * n + x], edge ? 0.45 : 0.2); }
          for (let x = fx0 + s; x < fx0 + fireW - s; x++) { const h = (fy1 - fy0 - s) * (0.45 + 0.35 * Math.sin(t * 5 + x * 1.7) * Math.sin(t * 3.1 + x * 0.6)); for (let y = fy1 - 1; y > fy1 - h; y--) T[y * n + x] = Math.max(T[y * n + x], 0.98 - (fy1 - y) / (fy1 - fy0) * 0.35); }
        }
        if (pet === 'Dog') mask(petX - (radX < n / 2 ? 0 : s), n - 6 * s - 2, dog, s, 0.66);
        else { mask(petX, n - 6 * s - 2, cat, s, 0.62); if (pet === 'Two cats') mask(petX + (radX < n / 2 ? 9 * s : -9 * s), n - 6 * s - 2, cat, s, 0.6); }
        if (room0 === 'Bedroom') {
          // a bed with someone asleep in it, breathing slowly; the duvet keeps most of their warmth in
          const bx = tableX - 6 * s, by = Math.round(n * 0.7);
          X.rect({ n, d: T }, bx, by, 16 * s, 2 * s, 0.28); X.rect({ n, d: T }, bx, by - 3 * s, s, 5 * s, 0.25);
          mask(bx + 2 * s, by - 3 * s, sleeper, 2 * s / 2 | 0 || 1, 0.62 + 0.04 * Math.sin(t * 1.2));
          mask(bx + 2 * s, by - 3 * s, ['xxxxx'], 2 * s / 2 | 0 || 1, 0.4);
        } else {
          const kitchen = room0 === 'Kitchen';
          if (kitchen) { mask(tableX, n * 0.62 - 3 * s, pot, s, 0.75); X.rect({ n, d: T }, tableX - s, n * 0.62 - s, 8 * s, s, 0.98); X.rect({ n, d: T }, tableX + 9 * s, n * 0.62 - s, 3 * s, s, 0.9); }
          else mask(tableX, n * 0.62 - 3 * s, cup, s, 0.9);
          for (let k = 0; k < (kitchen ? 4 : 2); k++) { const y = Math.round(n * 0.62 - 3 * s - 2 - ((t * 6 + k * 7) % 14)); X.put({ n, d: T }, tableX + (kitchen ? 2 * s + (k & 1) * 2 * s : s) + Math.round(Math.sin(t * 2 + k + y * 0.4) * 1.5), y, 0.7); }
          X.rect({ n, d: T }, tableX - 6 * s, n * 0.62, 14 * s, s, 0.3);
          if (kitchen) X.rect({ n, d: T }, tableX - 6 * s, n * 0.62, 14 * s, n * 0.38, 0.12);
        }
        for (const w of walkers) { w.x += w.v; if (w.x > n + 10) w.x = -6 * s; if (w.x < -6 * s - 10) w.x = n + 4; const st = (Math.floor(w.x) >> 2) & 1; mask(w.x, n - 9 * s - 2 + st, person[st], s, 0.85); }
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; T2[i] = (T[i] * 4 + T[i - 1] + T[i + 1] + T[i - n] + T[i + n]) / 8; }
        for (let i = 0; i < N; i++) { const v = Math.max(T[i], T2[i]) * 0.92 + 0.06; d[i] = iron[Math.min(63, Math.floor(v * 64 + X.dith4(i % n, i / n | 0) * 2))]; }
        const cx = n >> 1, cy = n >> 1;
        for (let k = 3; k < 7; k++) { X.put(g, cx + k, cy, WHITE); X.put(g, cx - k, cy, WHITE); X.put(g, cx, cy + k, WHITE); X.put(g, cx, cy - k, WHITE); }
        X.text(g, (20 + T[cy * n + cx] * 18).toFixed(1).replace('.', '.'), 2, 2, WHITE);
      };
    },
  });

  P.addPixel({
    name: 'Erosion', seed: 1, fam: 'Physics', sizes: [80, 100], fps: 10,
    interactive: 'Hold the button to rain a storm where you point; a click is a cloudburst that cuts a gully.',
    recipe: 'Hills worn down by rain: thousands of drops run downhill, picking up soil where they speed up and dropping it where they slow, so valleys cut deeper and the fresh paths glint blue.',
    make(R, U, g) {
      const { n, d } = g, N = n * n, H = new Float32Array(N), H0 = new Float32Array(N), flow = new Float32Array(N), nz = U.noise(R), VG = X.VG, inks = VG.inksN(R, 5, 0, true), ramp = X.rampPk(inks, 48), inp = g.input;
      g.trait('Palette', inks.name); g.trait('Grid', n);
      // the shape of the land before the rain (a dome, a ridge, a basin or a mesa), its grain, and what runs in the streams
      const form = VG.pick(g, 'Land', 'Dome', ['Dome', 'Dome', 'Ridge', 'Basin', 'Terraces']), grain = VG.pick(g, 'Relief', 'Hills', ['Hills', 'Hills', 'Mountains', 'Downs']), F = grain === 'Mountains' ? 2 : grain === 'Downs' ? 0.75 : 1.2;
      const streams = VG.pick(g, 'Streams', 'Water', ['Water', 'Water', 'Water', 'Water', 'Silver', 'Lava']), wc1 = streams === 'Lava' ? X.rgb(255, 80, 20) : streams === 'Silver' ? X.rgb(200, 210, 225) : 0xffff9a30, wc2 = streams === 'Lava' ? X.rgb(255, 220, 90) : streams === 'Silver' ? WHITE : 0xffffc070;
      const ra = g.alt.range(0, Math.PI);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = x / n - 0.5, v = y / n - 0.5, r = Math.hypot(u, v), b = nz.fbm(x / n * F, y / n * F, 4, 4) + 0.5;
        H0[y * n + x] = form === 'Dome' ? b - r * 0.4 : form === 'Ridge' ? b * 0.8 + 0.2 - Math.abs(u * Math.cos(ra) + v * Math.sin(ra)) * 0.9 : form === 'Basin' ? b * 0.8 + r * 0.55 : (Math.floor((b - r * 0.4) * 7) / 7) * 0.85 + (b - r * 0.4) * 0.15;
      }
      H.set(H0);
      let age = 0, uplift = 0;
      const bursts = [];
      // one drop rolled downhill from (x, y): it digs where it speeds up and drops soil where it slows
      const roll = (x, y) => {
        let vx = 0, vy = 0, sed = 0, w = 1;
        for (let s = 0; s < 40; s++) {
          const xi = Math.min(n - 2, Math.max(0, Math.floor(x))), yi = Math.min(n - 2, Math.max(0, Math.floor(y))), i0 = yi * n + xi, h0 = H[i0];
          vx = vx * 0.3 - (H[i0 + 1] - h0); vy = vy * 0.3 - (H[i0 + n] - h0);
          const l = Math.hypot(vx, vy); if (l < 1e-6) break;
          const nx = x + vx / l, ny = y + vy / l;
          if (nx < 1 || ny < 1 || nx > n - 2 || ny > n - 2) break;
          const h1 = H[Math.min(n - 2, Math.max(0, Math.floor(ny))) * n + Math.min(n - 2, Math.max(0, Math.floor(nx)))], dh = h1 - h0, i = Math.floor(y) * n + Math.floor(x), cap = Math.max(-dh, 0.002) * l * w * 4;
          if (sed > cap || dh > 0) { const drop = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.3; sed -= drop; H[i] += drop; }
          else { const take = Math.min((cap - sed) * 0.3, -dh); sed += take; H[i] -= take; }
          flow[i] += w; x = nx; y = ny; w *= 0.97;
        }
      };
      // streams are already running when the piece opens
      for (let k = 0; k < 12; k++) { for (let j = 0; j < 400; j++) roll(R.range(1, n - 2), R.range(1, n - 2)); for (let i = 0; i < N; i++) flow[i] *= 0.8; }
      return (t, dt) => {
        // after a minute the land is lifted again: it rises back to its first shape over a few seconds
        // (the rain never stops), instead of being swapped in at once
        if ((age += dt) > 60) { age = 0; uplift = 30; }
        if (uplift > 0) { uplift--; for (let i = 0; i < N; i++) H[i] += (H0[i] - H[i]) * 0.12; }
        for (const tap of inp.taps()) { bursts.push({ x: tap.x * n, y: tap.y * n, left: 240 }); if (bursts.length > 6) bursts.shift(); }
        for (let k = 0; k < 400; k++) {
          let x = R.range(1, n - 2), y = R.range(1, n - 2);
          if (inp.down && k & 1) { x = Math.max(1, Math.min(n - 2, inp.x * n + g.alt.range(-6, 6))); y = Math.max(1, Math.min(n - 2, inp.y * n + g.alt.range(-6, 6))); }
          roll(x, y);
        }
        for (const b of bursts) for (let k = 0; k < 80 && b.left > 0; k++, b.left--) roll(Math.max(1, Math.min(n - 2, b.x + g.alt.range(-3, 3))), Math.max(1, Math.min(n - 2, b.y + g.alt.range(-3, 3))));
        while (bursts.length && bursts[0].left <= 0) bursts.shift();
        // loose soil slumps: no slope steeper than the talus, so the cuts stay clean instead of speckled
        for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
          const i = y * n + x;
          for (let j = i + 1, k = 0; k < 2; k++, j = i + n) { const dh = H[i] - H[j], ex = dh > 0.03 ? dh - 0.03 : dh < -0.03 ? dh + 0.03 : 0; if (ex) { H[i] -= ex * 0.25; H[j] += ex * 0.25; } }
        }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, sx = Math.min(x, n - 2), sy = Math.min(y, n - 2), si = sy * n + sx, sl = (H[si] - H[si + n + 1]) * n * 0.5, h = Math.max(0, Math.min(47, Math.floor((H[i] - 0.1) * 48)));
          let c = X.shade(ramp[h], Math.max(0.5, Math.min(1.35, 1 + sl)));
          // water glints where many drops have run lately: the streams, brightest along the valley floors
          const w = flow[i];
          if (w > 1.2) c = X.mixPk(c, w > 9 ? wc2 : wc1, Math.min(0.85, (w - 1.2) * 0.1));
          flow[i] = w * 0.8;
          d[i] = c;
        }
      };
    },
  });

  P.addPixel({
    name: 'Formicary', seed: 2, fam: 'Physics', sizes: [80, 100], fps: 12,
    interactive: 'Click to drop a pile of food.',
    listens: 'A clap startles the colony: every ant scatters, then finds its trail again.',
    recipe: 'Ants leave the nest at random, and the ones that find food carry it home, laying scent that others follow; trails form, strengthen and fade as each pile runs out.',
    make(R, U, g) {
      const { n, d } = g, N = n * n, toFood = new Float32Array(N), toHome = new Float32Array(N), food = new Uint8Array(N), VG = X.VG, inks = VG.inksN(R, 4, 0.4);
      const nest = [n / 2 + R.range(-0.15, 0.15) * n, n / 2 + R.range(-0.15, 0.15) * n];
      g.trait('Trails', inks.name); g.trait('Grid', n);
      // how big the colony is, how many piles of food are out, what the food is and what the ground is
      const colony = VG.pick(g, 'Colony', 'Busy', ['Busy', 'Busy', 'Swarm', 'Scouts']), nPiles = VG.pick(g, 'Piles', 3, [3, 3, 2, 5]);
      const foodK = VG.pick(g, 'Food', 'Leaves', ['Leaves', 'Leaves', 'Sugar', 'Berries', 'Seeds']), groundK = VG.pick(g, 'Ground', 'Earth', ['Earth', 'Earth', 'Sand', 'Moss', 'Slate']);
      const inp = g.input, piles = (px, py) => { const cx = px ?? R.range(0.12, 0.88) * n, cy = py ?? R.range(0.12, 0.88) * n; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y < 10) { const i = Math.round(cy + y) * n + Math.round(cx + x); if (i >= 0 && i < N) food[i] = 8; } };
      for (let k = 0; k < nPiles; k++) piles();
      const ants = Array.from({ length: Math.round(n * (colony === 'Swarm' ? 2.2 : colony === 'Scouts' ? 0.7 : 1.4)) }, () => ({ x: nest[0], y: nest[1], a: R.range(0, U.TAU), carry: false, panic: 0 }));
      const ground = groundK === 'Sand' ? X.rgb(150, 122, 82) : groundK === 'Moss' ? X.rgb(24, 46, 22) : groundK === 'Slate' ? X.rgb(40, 44, 52) : X.shade(inks[0], 0.12), trailF = inks[1], trailH = inks[2 % inks.length];
      const foodC = foodK === 'Sugar' ? X.rgb(240, 240, 232) : foodK === 'Berries' ? X.rgb(220, 40, 70) : foodK === 'Seeds' ? X.rgb(230, 180, 60) : 0xff40c060, antC = groundK === 'Sand' ? X.rgb(30, 18, 14) : 0xffd0e0f0;
      // a grain to the soil (fixed, so it sits still under the moving trails)
      const soil = new Uint32Array(N);
      for (let i = 0; i < N; i++) { const hsh = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) >>> 0, k = (hsh >>> 24) / 255; soil[i] = k < 0.12 ? X.shade(ground, groundK === 'Sand' ? 1.1 : 1.45) : k > 0.9 ? X.shade(ground, groundK === 'Sand' ? 0.88 : 0.7) : ground; }
      // a pile darkens as it is carried away, so each one visibly runs down
      const foodLv = Array.from({ length: 9 }, (_, k) => X.mixPk(X.shade(foodC, 0.45), foodC, k / 8));
      const sense = (f, x, y, a) => { const i = Math.round(y + Math.sin(a) * 3) * n + Math.round(x + Math.cos(a) * 3); return i >= 0 && i < N ? f[i] : -1; };
      const sim = () => {
        for (const ant of ants) {
          const field = ant.carry ? toHome : toFood, l = sense(field, ant.x, ant.y, ant.a - 0.5), c = sense(field, ant.x, ant.y, ant.a), r = sense(field, ant.x, ant.y, ant.a + 0.5);
          if (c >= l && c >= r) {} else if (l > r) ant.a -= 0.3; else ant.a += 0.3;
          ant.a += R.range(-0.25, 0.25);
          if (ant.carry) { const ha = Math.atan2(nest[1] - ant.y, nest[0] - ant.x); let da = ha - ant.a; while (da > Math.PI) da -= U.TAU; while (da < -Math.PI) da += U.TAU; ant.a += da * 0.05; }
          const sp = ant.panic > 0 ? (ant.panic--, 1.5) : 0.7;
          ant.x += Math.cos(ant.a) * sp; ant.y += Math.sin(ant.a) * sp;
          if (ant.x < 1 || ant.x > n - 2) { ant.a = Math.PI - ant.a; ant.x = Math.max(1, Math.min(n - 2, ant.x)); }
          if (ant.y < 1 || ant.y > n - 2) { ant.a = -ant.a; ant.y = Math.max(1, Math.min(n - 2, ant.y)); }
          const i = Math.round(ant.y) * n + Math.round(ant.x);
          if (ant.carry) { toFood[i] = Math.min(1, toFood[i] + 0.25); if (Math.hypot(ant.x - nest[0], ant.y - nest[1]) < 3) { ant.carry = false; ant.a += Math.PI; } }
          else { toHome[i] = Math.min(1, toHome[i] + 0.12); if (food[i]) { food[i]--; ant.carry = true; ant.a += Math.PI; } }
        }
        let left = 0; for (let i = 0; i < N; i++) { toFood[i] *= 0.985; toHome[i] *= 0.99; left += food[i]; }
        if (left < 200) piles();
      };
      // the colony has been out for a while when the piece opens
      for (let k = 0; k < 90; k++) sim();
      return (t, dt, f) => {
        // food dropped by taps is capped (a burst of remembered taps lays a few piles, not a carpet)
        for (const tap of inp.taps()) { let left = 0; for (let i = 0; i < N; i++) left += food[i]; if (left < 2400) piles(tap.x * n, tap.y * n); }
        if (inp.listening && inp.beats()) for (const ant of ants) { ant.a = g.alt.range(0, U.TAU); ant.panic = g.alt.int(5, 12); }
        sim();
        for (let i = 0; i < N; i++) d[i] = food[i] ? foodLv[food[i]] : X.mixPk(X.mixPk(soil[i], trailH, Math.min(1, toHome[i]) * 0.35), trailF, Math.min(1, toFood[i]) * 0.9);
        // the nest: a ring of thrown-up earth round a dark entrance
        X.disc(g, nest[0], nest[1], 4.2, X.mixPk(0xff1a2a40, 0xff4a6a8a, 0.5)); X.disc(g, nest[0], nest[1], 3, 0xff1a2a40); X.disc(g, nest[0], nest[1], 1.4, 0xff050a10);
        for (const ant of ants) X.put(g, ant.x, ant.y, ant.carry ? foodC : antC);
      };
    },
  });

  // the lab's helpers for Fireworks (import-daily-issue.mjs)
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

  // the lab's helpers for Fireworks (import-daily-issue.mjs)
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
    name: 'Fireworks', countTraits: ["Setting","Display","Rare Find"], seed: 2, fam: 'Physics', sizes: [80, 100, 200], fps: 12,
    interactive: 'Tap anywhere to launch a burst (or ground fountain along the skyline); hold and drag to wave a blazing sparkler.',
    listens: 'Every clap sends up a rocket; a loud room keeps the show going.',
    recipe: 'Rockets climb above skylines, harbours, hills and festival bays, bursting into peonies, weeping willows, double rings and palms whose light spills across rooftops and ripples in dark water.',
    make(R, U, g) {
      const { n, d } = g, N = n * n, sc = n / 100, pxSz = n >= 160 ? 2 : 1, inp = g.input;
      const T = (gg, k, v) => (gg.trait ? gg.trait(k, v) : v);
      const hx = s => {
        const v = parseInt(s.slice(1), 16);
        return (0xff000000 | ((v & 255) << 16) | (((v >> 8) & 255) << 8) | ((v >> 16) & 255)) >>> 0;
      };
      const hxRgb = s => { const v = parseInt(s.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
      const mixFast = (a, b, t) => {
        const it = 1 - t;
        return (0xff000000 | ((((a >> 16 & 255) * it + (b >> 16 & 255) * t + 0.5) | 0) << 16) | ((((a >> 8 & 255) * it + (b >> 8 & 255) * t + 0.5) | 0) << 8) | (((a & 255) * it + (b & 255) * t + 0.5) | 0)) >>> 0;
      };
      const addPx = (idx, r, gr, b) => {
        const c = d[idx];
        let rr = (c & 255) + r; if (rr > 255) rr = 255;
        let gg = ((c >> 8) & 255) + gr; if (gg > 255) gg = 255;
        let bb = ((c >> 16) & 255) + b; if (bb > 255) bb = 255;
        d[idx] = (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
      };
      const hash2 = (a, b) => {
        let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) ^ 0x27d4eb2d, 0x165667b1);
        h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d);
        return ((h ^ (h >>> 12)) >>> 0) / 4294967296;
      };
      // Build a small precomputed additive glow stencil for burst flashes & sparkler tips
      const makeStencil = rad => {
        const o = [], w = [];
        const r0 = Math.ceil(rad);
        for (let dy = -r0; dy <= r0; dy++) for (let dx = -r0; dx <= r0; dx++) {
          const q = 1 - Math.hypot(dx, dy) / rad;
          if (q > 0) { o.push(dx, dy); w.push(q * q); }
        }
        return { o: Int8Array.from(o), w: Float32Array.from(w) };
      };
      const drawHalo = (cx, cy, S, col, k, mask, allowVal) => {
        if (k <= 0.02) return;
        const ix = cx | 0, iy = cy | 0, o = S.o, w = S.w, len = w.length;
        const cr = col[0] * k, cg = col[1] * k, cb = col[2] * k;
        for (let j = 0; j < len; j++) {
          const x = ix + o[j * 2], y = iy + o[j * 2 + 1];
          if (x >= 0 && y >= 0 && x < n && y < n) {
            const idx = y * n + x;
            if (mask && mask[idx] !== allowVal) continue;
            const ww = w[j];
            addPx(idx, (cr * ww) | 0, (cg * ww) | 0, (cb * ww) | 0);
          }
        }
      };
      const drawBlockAdd = (x0, y0, sz, r, gr, b, mask, allowVal) => {
        const ix = x0 | 0, iy = y0 | 0;
        if (sz === 1) {
          if (ix >= 0 && iy >= 0 && ix < n && iy < n) {
            const idx = iy * n + ix;
            if (!mask || mask[idx] === allowVal) addPx(idx, r, gr, b);
          }
          return;
        }
        for (let dy = 0; dy < sz; dy++) {
          const y = iy + dy; if (y < 0 || y >= n) continue;
          const row = y * n;
          for (let dx = 0; dx < sz; dx++) {
            const x = ix + dx; if (x < 0 || x >= n) continue;
            const idx = row + x;
            if (!mask || mask[idx] === allowVal) addPx(idx, r, gr, b);
          }
        }
      };
      const drawBlockSet = (x0, y0, sz, col, mask, allowVal) => {
        const ix = x0 | 0, iy = y0 | 0;
        if (sz === 1) {
          if (ix >= 0 && iy >= 0 && ix < n && iy < n) {
            const idx = iy * n + ix;
            if (!mask || mask[idx] === allowVal) d[idx] = col;
          }
          return;
        }
        for (let dy = 0; dy < sz; dy++) {
          const y = iy + dy; if (y < 0 || y >= n) continue;
          const row = y * n;
          for (let dx = 0; dx < sz; dx++) {
            const x = ix + dx; if (x < 0 || x >= n) continue;
            const idx = row + x;
            if (!mask || mask[idx] === allowVal) d[idx] = col;
          }
        }
      };
      const drawRampBand = (buf, y0, y1, ramp) => {
        const m = ramp.length - 1, h = Math.max(1, y1 - y0);
        for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
          const z = Math.min(m - 0.001, ((y - y0) / h) * m), zi = z | 0, fr = z - zi, row = y * n;
          const c0 = ramp[zi], c1 = ramp[zi + 1];
          for (let x = 0; x < n; x++) buf[row + x] = X.dith4(x, y) < fr ? c1 : c0;
        }
      };
      // Reusable pyrotechnic core for Standard & Legendaries
      const makePyroEngine = (rngMain, paletteRgb, coreRgb, trailRgb, shapes, launchY, opts = {}) => {
        const rockets = [], sparks = [], flashes = [], fountains = [];
        const maxSparks = opts.maxSparks || 460;
        const grav = (opts.grav || 0.036) * sc;
        const burstShell = (rx, ry, col, col2, shape, rng, isUser) => {
          const count = shape === 'willow' ? 46 : shape === 'palm' ? 28 : shape === 'ring' ? 38 : shape === 'double' ? 54 : 52;
          const sp0 = (isUser ? rng.range(1.55, 2.05) : rng.range(1.35, 2.15)) * sc * (opts.speedMul || 1);
          const tilt = shape === 'ring' ? rng.range(-0.45, 0.45) : 0;
          const sq = shape === 'ring' ? rng.range(0.55, 1.0) : 1;
          const cT = Math.cos(tilt), sT = Math.sin(tilt);
          if (flashes.length < 10) flashes.push({ x: rx, y: ry, life: 1, r: (opts.flashR || 14) * sc, c: col, c2: col2, shape, maxR: sp0 * 14, user: !!isUser });
          for (let i = 0; i < count; i++) {
            if (sparks.length >= maxSparks) break;
            const a = (i / count) * U.TAU + rng.range(-0.04, 0.04);
            let vx, vy, drag, decay, c = col, kind = 0;
            if (shape === 'ring') {
              const ux = Math.cos(a) * sp0, uy = Math.sin(a) * sp0 * sq;
              vx = ux * cT - uy * sT; vy = ux * sT + uy * cT;
              drag = 0.945; decay = rng.range(0.032, 0.044);
              if (i % 5 === 0) c = coreRgb;
            } else if (shape === 'double') {
              const inner = (i & 1) === 0;
              const spd = inner ? sp0 * 0.56 : sp0;
              vx = Math.cos(a) * spd; vy = Math.sin(a) * spd;
              drag = inner ? 0.94 : 0.955; decay = inner ? 0.038 : 0.030;
              c = inner ? col2 : col;
            } else if (shape === 'willow') {
              const spd = sp0 * (0.45 + 0.55 * Math.sqrt(rng()));
              vx = Math.cos(a) * spd * 0.9; vy = Math.sin(a) * spd * 0.85 - 0.15 * sc;
              drag = 0.948; decay = rng.range(0.018, 0.026); kind = 1;
            } else if (shape === 'palm') {
              const arm = i % 9, step = (i / 9) | 0;
              const pa = (arm / 9) * U.TAU + rng.range(-0.08, 0.08);
              const spd = sp0 * (0.55 + step * 0.22);
              vx = Math.cos(pa) * spd; vy = Math.sin(pa) * spd - 0.25 * sc;
              drag = 0.95; decay = rng.range(0.025, 0.036); kind = 2;
              if (step === 0) c = coreRgb;
            } else if (shape === 'chrys') {
              const spd = sp0 * (0.62 + 0.38 * Math.sqrt(rng()));
              vx = Math.cos(a) * spd; vy = Math.sin(a) * spd;
              drag = 0.952; decay = rng.range(0.026, 0.038); kind = 3;
              if (i % 4 === 0) c = col2;
            } else {
              const spd = sp0 * (0.32 + 0.68 * Math.sqrt(rng()));
              vx = Math.cos(a) * spd; vy = Math.sin(a) * spd;
              drag = 0.95; decay = rng.range(0.028, 0.042);
              if (i % 6 === 0) c = coreRgb;
            }
            sparks.push({ x: rx, y: ry, px: rx, py: ry, px2: rx, py2: ry, px3: rx, py3: ry, vx, vy, life: 1, decay, drag, c, kind, seed: (i * 17 + (rx | 0)) & 255 });
          }
        };
        const launch = (tx, ty, col, col2, shape, user, fast) => {
          if (rockets.length >= 16) return;
          const sx = tx + (user ? 0 : (rngMain() - 0.5) * n * 0.08);
          const sy = launchY;
          const dist = Math.max(8 * sc, sy - ty);
          const frames = fast ? Math.max(4, Math.min(7, Math.round(dist / (7.5 * sc)))) : Math.max(10, Math.round(dist / (2.7 * sc)));
          const vx = (tx - sx) / frames;
          const vy = -(dist / frames) - 0.5 * grav * 0.35 * frames;
          rockets.push({ x: sx, y: sy, px: sx, py: sy, px2: sx, py2: sy, vx, vy, tx, ty, life: frames, c: col, c2: col2, shape, user: !!user });
        };
        const popAt = (tx, ty, col, col2, rng) => {
          if (flashes.length < 10) flashes.push({ x: tx, y: ty, life: 0.9, r: 9 * sc, c: col, c2: col2, shape: 'ring', maxR: 12 * sc, user: true });
          for (let i = 0; i < 16 && sparks.length < maxSparks; i++) {
            const a = (i / 16) * U.TAU + rng.range(-0.1, 0.1), spd = rng.range(0.8, 1.8) * sc;
            sparks.push({ x: tx, y: ty, px: tx, py: ty, px2: tx, py2: ty, px3: tx, py3: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 0.85, decay: 0.055, drag: 0.93, c: (i & 1) ? col : coreRgb, kind: 3, seed: i * 19 });
          }
        };
        const addFountain = (fx, fy, col, col2) => {
          if (fountains.length < 6) fountains.push({ x: fx, y: fy, life: 22, c: col, c2: col2 });
        };
        const addSparkler = (sx, sy, vxHint, vyHint, col, col2, rng) => {
          if (flashes.length < 10) flashes.push({ x: sx, y: sy, life: 0.65, r: 6.5 * sc, c: coreRgb, c2: col, shape: 'sparkler', maxR: 6 * sc, user: true });
          for (let i = 0; i < 9 && sparks.length < maxSparks; i++) {
            const a = rng() * U.TAU, spd = rng.range(0.6, 2.3) * sc;
            sparks.push({
              x: sx, y: sy, px: sx, py: sy, px2: sx, py2: sy, px3: sx, py3: sy,
              vx: Math.cos(a) * spd + vxHint * 0.25, vy: Math.sin(a) * spd + vyHint * 0.25 - 0.15 * sc,
              life: rng.range(0.55, 0.92), decay: rng.range(0.06, 0.095), drag: 0.91,
              c: i < 3 ? coreRgb : (i & 1) ? col : col2, kind: 3, seed: (i * 31 + (sx | 0)) & 255,
            });
          }
        };
        const step = (autoRate = 0.095) => {
          if (rngMain() < autoRate || (rockets.length === 0 && sparks.length < (opts.minSparks || 45))) {
            const tx = rngMain.range(0.16, 0.84) * n;
            const ty = rngMain.range(opts.minBurstY || 0.14, opts.maxBurstY || 0.46) * n;
            const ci = rngMain.int(0, paletteRgb.length - 1);
            const ci2 = (ci + 1 + rngMain.int(0, paletteRgb.length - 2)) % paletteRgb.length;
            const sh = shapes[rngMain.int(0, shapes.length - 1)];
            launch(tx, ty, paletteRgb[ci], paletteRgb[ci2], sh, false, false);
          }
          for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.px2 = r.px; r.py2 = r.py; r.px = r.x; r.py = r.y;
            r.x += r.vx; r.y += r.vy; r.vy += grav * 0.35; r.life--;
            if (r.life <= 0 || r.y <= r.ty) {
              burstShell(r.x, r.y, r.c, r.c2, r.shape, r.user ? g.alt : rngMain, r.user);
              rockets[i] = rockets[rockets.length - 1]; rockets.pop();
            }
          }
          for (let i = fountains.length - 1; i >= 0; i--) {
            const fn = fountains[i];
            fn.life--;
            for (let k = 0; k < 5 && sparks.length < maxSparks; k++) {
              const a = -Math.PI * 0.5 + g.alt.range(-0.38, 0.38);
              const spd = g.alt.range(1.6, 3.2) * sc;
              sparks.push({ x: fn.x, y: fn.y, px: fn.x, py: fn.y, px2: fn.x, py2: fn.y, px3: fn.x, py3: fn.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: g.alt.range(0.65, 1.0), decay: 0.042, drag: 0.95, c: k === 0 ? coreRgb : (k & 1) ? fn.c : fn.c2, kind: 1, seed: k * 23 + fn.life });
            }
            if (fn.life <= 0) { fountains[i] = fountains[fountains.length - 1]; fountains.pop(); }
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.px3 = s.px2; s.py3 = s.py2; s.px2 = s.px; s.py2 = s.py; s.px = s.x; s.py = s.y;
            s.vx *= s.drag;
            s.vy = s.vy * s.drag + grav * (s.kind === 1 ? 1.15 : 0.85);
            s.x += s.vx; s.y += s.vy;
            s.life -= s.decay;
            if (s.life <= 0 || s.y > n + 6 || s.x < -6 || s.x > n + 6) {
              sparks[i] = sparks[sparks.length - 1]; sparks.pop();
            }
          }
          for (let i = flashes.length - 1; i >= 0; i--) {
            flashes[i].life -= 0.16;
            if (flashes[i].life <= 0) { flashes[i] = flashes[flashes.length - 1]; flashes.pop(); }
          }
        };
        return { rockets, sparks, flashes, fountains, launch, burstShell, popAt, addFountain, addSparkler, step, trailRgb, coreRgb };
      };

      // =========================================================================
      // CANONICAL LEGENDARY ROLL (1/400 total = 1/1200 each, never on g.home)
      // =========================================================================
      const leg = legOf(g, 'Fireworks', ['Chrome Detonation', 'Orbital Swarm', 'Vector Skyburst']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // =========================================================================
      // LEGENDARY 0 · CHROME DETONATION (Metal: mirror-chrome & liquid-gold bursts over obsidian harbor)
      // =========================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const alK = LR.pick(['Liquid Gold', 'Mercury Chrome', 'Bismuth Forged']);
        const hbK = LR.pick(['Chrome Spire Bay', 'Smelter Cranes', 'Obsidian Citadel']);
        const sfK = LR.pick(['Obsidian Mirror', 'Damascus Ripple', 'Slag Swell']);
        const dtK = LR.pick(['Slag Cascade', 'Chrome Ring', 'Crucible Nova']);
        T(g, 'Alloy', alK);
        T(g, 'Harbor', hbK);
        T(g, 'Surface', sfK);
        T(g, 'Detonation', dtK);

        const AL = {
          'Liquid Gold': {
            sky: ['#060813', '#0b1022', '#131932', '#1e223d', '#31293c'].map(hx),
            water: ['#050711', '#090e1e', '#10162c', '#181e36'].map(hx),
            chrome: ['#101522', '#1c2538', '#33425c', '#62789a', '#b6cae6', '#f2f7ff'].map(hx),
            molten: ['#7c200b', '#cf4812', '#fa961c', '#ffd84c', '#fff6c8'].map(hx),
            moltRgb: hxRgb('#ffb42c'),
            burst: ['#ffd644', '#e8f4ff', '#ff8e1e', '#fff0a4'].map(hxRgb),
            core: hxRgb('#ffffff'),
            slag: hxRgb('#ff6c18'),
            sheen: hx('#ffda66'),
          },
          'Mercury Chrome': {
            sky: ['#050814', '#0a1126', '#101c3a', '#192a50', '#253964'].map(hx),
            water: ['#040712', '#080f22', '#0e1934', '#162546'].map(hx),
            chrome: ['#0e1422', '#1a243a', '#324466', '#6682ad', '#bfd6f5', '#f6faff'].map(hx),
            molten: ['#682a18', '#b85020', '#f08a38', '#ffd278', '#fff8e2'].map(hx),
            moltRgb: hxRgb('#dceeff'),
            burst: ['#eef7ff', '#9cd0ff', '#ffb85c', '#ffffff'].map(hxRgb),
            core: hxRgb('#ffffff'),
            slag: hxRgb('#e88438'),
            sheen: hx('#c8e4ff'),
          },
          'Bismuth Forged': {
            sky: ['#070614', '#100c26', '#1b143b', '#2b1c4e', '#3e2458'].map(hx),
            water: ['#060512', '#0d0a20', '#161134', '#221846'].map(hx),
            chrome: ['#121226', '#222140', '#3d3a68', '#746ea4', '#c2bee8', '#f5f2ff'].map(hx),
            molten: ['#7c1a48', '#d63670', '#ff8a34', '#ffe05c', '#fff6d0'].map(hx),
            moltRgb: hxRgb('#ffd44c'),
            burst: ['#ffd84c', '#66ecff', '#ff5ca8', '#f4f8ff'].map(hxRgb),
            core: hxRgb('#fffdf4'),
            slag: hxRgb('#ff5e36'),
            sheen: hx('#78f0ff'),
          },
        }[alK];

        const bg = new Uint32Array(N);
        const mask = new Uint8Array(N); // 0=obsidian sky, 1=obsidian mirror harbor, 2=forged chrome/titanium structures
        const rimY = new Int16Array(n).fill(-1);
        const seamPts = []; // live pulsing molten gold seam points [idx, phase]
        const vents = []; // slag ember emitter points [x, y]
        const waterY = Math.round(n * 0.69);
        const waterH = Math.max(1, n - waterY);

        // 1. Deep obsidian sky + crisp starlight glints
        drawRampBand(bg, 0, waterY, AL.sky);
        for (let k = 0; k < 20; k++) {
          const sx = LR.int(3, n - 4), sy = LR.int(2, Math.round(waterY * 0.56));
          bg[sy * n + sx] = mixFast(bg[sy * n + sx], AL.chrome[4], 0.58);
        }

        // 2. Dark obsidian harbor water with surface sub-trait finish
        drawRampBand(bg, waterY, n, AL.water);
        for (let y = waterY; y < n; y++) {
          const row = y * n, dy = y - waterY;
          mask.fill(1, row, row + n);
          if (sfK === 'Damascus Ripple') {
            for (let x = 0; x < n; x++) {
              const dam = Math.sin(x * 0.14 / sc + Math.sin(y * 0.28 / sc) * 2.4 + dy * 0.35 / sc);
              if (dam > 0.72) bg[row + x] = mixFast(bg[row + x], AL.chrome[3], 0.34);
              else if (dam < -0.78) bg[row + x] = mixFast(bg[row + x], AL.water[0], 0.55);
            }
          } else if (sfK === 'Slag Swell') {
            for (let x = 0; x < n; x++) {
              const sw = Math.sin(x * 0.09 / sc + y * 0.42 / sc) * Math.cos(x * 0.04 / sc - y * 0.18 / sc);
              if (sw > 0.68 && (dy % 2 === 0)) bg[row + x] = mixFast(bg[row + x], AL.molten[1], 0.48);
              else if (sw > 0.35 && (dy % 3 === 0)) bg[row + x] = mixFast(bg[row + x], AL.chrome[2], 0.35);
            }
          } else {
            // Obsidian Mirror: sleek horizontal glossy chrome-glass horizon bands
            if (dy === 0 || dy === 1) {
              for (let x = 0; x < n; x++) bg[row + x] = mixFast(bg[row + x], AL.chrome[3], dy === 0 ? 0.52 : 0.24);
            } else if ((dy % Math.max(3, Math.round(4 * sc))) === 0) {
              for (let x = 0; x < n; x++) if (((x + dy * 5) % 13) < 4) bg[row + x] = mixFast(bg[row + x], AL.chrome[2], 0.28);
            }
          }
        }

        // Helper: razor-sharp mirror-chrome shading (high contrast specular bands + vertical reflections!)
        const chromeCol = (x, y, bevel = 0) => {
          const band = Math.sin((x * 0.22 - y * 0.07) / sc + 0.5) * 0.75 + Math.cos(x * 0.09 / sc) * 0.35;
          const v = Math.max(0, Math.min(4.99, 1.55 + band + bevel));
          const i = v | 0, fr = v - i;
          return X.dith4(x, y) < fr ? AL.chrome[i + 1] : AL.chrome[i];
        };
        const putChrome = (x, y, bevel = 0) => {
          x |= 0; y |= 0;
          if (x < 0 || y < 0 || x >= n || y >= n) return;
          bg[y * n + x] = chromeCol(x, y, bevel);
          mask[y * n + x] = 2;
          if (rimY[x] < 0 || y < rimY[x]) rimY[x] = y;
        };
        const putMolten = (x, y, hot = true) => {
          x |= 0; y |= 0;
          if (x < 0 || y < 0 || x >= n || y >= n) return;
          const idx = y * n + x;
          bg[idx] = hot ? AL.molten[3] : AL.molten[2];
          mask[idx] = 2;
          if (seamPts.length < 520) seamPts.push([idx, (x * 7 + y * 11) & 31]);
        };

        // 3. Harbor metallic architecture (3 distinct silhouettes)
        const reflCols = []; // [x, topY, col] for crisp mirror reflections in obsidian harbor
        if (hbK === 'Chrome Spire Bay') {
          // Sleek mirror-polished chrome skyscrapers & tapered obsidian-titanium spires
          let x = Math.round(2 * sc);
          let idxB = 0;
          while (x < n - Math.round(5 * sc)) {
            const w = Math.max(6, Math.round(LR.range(7, 13) * sc));
            const h = Math.round(LR.range(10, 26) * sc);
            const x1 = Math.min(n - 2, x + w);
            const topY = waterY - h;
            const spire = LR() < 0.48;
            const mid = (x + x1) >> 1;
            for (let xx = x; xx <= x1; xx++) {
              const edgeL = xx === x, edgeR = xx === x1, specStripe = xx === x + Math.max(1, pxSz);
              const bevel = edgeL ? 2.6 : specStripe ? 1.8 : edgeR ? -1.1 : (xx > mid ? -0.55 : 0.35);
              for (let yy = topY; yy < waterY; yy++) {
                putChrome(xx, yy, yy === topY ? 2.8 : bevel);
              }
            }
            // Incandescent molten-gold horizontal architectural bands
            const bandStep = Math.max(4, Math.round(5 * sc));
            for (let yy = topY + Math.round(3 * sc); yy < waterY - Math.round(2 * sc); yy += bandStep) {
              if (((yy + idxB) & 1) === 0) {
                for (let xx = x + 1; xx < x1; xx += 2) putMolten(xx, yy, xx === x + 1);
              }
            }
            if (spire) {
              const sh = Math.round(LR.range(5, 10) * sc);
              for (let yy = topY - sh; yy < topY; yy++) putChrome(mid, yy, 3.2);
              putMolten(mid, topY - sh, true);
              vents.push([mid, topY - sh]);
            }
            reflCols.push([x, topY, AL.chrome[4]]);
            reflCols.push([mid, topY, AL.molten[2]]);
            idxB++;
            x = x1 + Math.max(1, Math.round(LR.range(1, 3) * sc));
          }
          // Polished titanium seawall quay with molten expansion seam
          for (let xx = 0; xx < n; xx++) {
            putChrome(xx, waterY - 1, 2.2);
            if ((xx % Math.max(8, Math.round(10 * sc))) < 3) putMolten(xx, waterY - 1, true);
          }
        } else if (hbK === 'Smelter Cranes') {
          // Heavy dark-titanium harbor gantry cranes, steel piers & dripping molten slag spouts
          const pierY = waterY - Math.round(3 * sc);
          for (let xx = 0; xx < n; xx++) {
            for (let yy = pierY; yy < waterY; yy++) putChrome(xx, yy, yy === pierY ? 2.4 : -0.3);
            if ((xx % Math.max(9, Math.round(11 * sc))) === 2) putMolten(xx, pierY + 1, true);
          }
          // Twin heavy harbor gantry cranes facing inward over the obsidian harbor
          for (const side of [0, 1]) {
            const gx = side === 0 ? Math.round(n * 0.22) : Math.round(n * 0.78);
            const dir = side === 0 ? 1 : -1;
            const towerH = Math.round((20 + side * 4) * sc);
            const topY = pierY - towerH;
            const legW = Math.max(2, Math.round(2.4 * sc));
            // Vertical A-frame legs with crisp chrome specular edge
            for (let yy = topY; yy < pierY; yy++) {
              const spread = Math.round(((yy - topY) / towerH) * 4 * sc);
              for (let dx = 0; dx < legW; dx++) {
                putChrome(gx - spread + dx, yy, dx === 0 ? 2.8 : -0.4);
                putChrome(gx + spread + dx, yy, dx === 0 ? 2.2 : -0.7);
              }
            }
            // Angled cantilevered chrome crane boom reaching toward harbor center
            const boomLen = Math.round(22 * sc);
            for (let s = 0; s <= boomLen; s++) {
              const bx = gx + dir * s;
              const by = topY + Math.round(3 * sc - s * 0.28);
              putChrome(bx, by, 3.0);
              putChrome(bx, by + 1, 0.4);
              if (s % Math.max(4, Math.round(5 * sc)) === 0) putMolten(bx, by + 1, false);
            }
            // Glowing slag-bucket beacon suspended from boom tip + molten drip line
            const tipX = gx + dir * boomLen, tipY = topY + Math.round(3 * sc - boomLen * 0.28);
            putMolten(tipX, tipY, true);
            for (let yy = tipY + 1; yy < tipY + Math.round(7 * sc); yy++) putChrome(tipX, yy, 2.0);
            putMolten(tipX, tipY + Math.round(7 * sc), true);
            vents.push([tipX, tipY + Math.round(7 * sc)]);
            reflCols.push([gx, topY, AL.chrome[4]]);
            reflCols.push([tipX, tipY, AL.molten[3]]);
          }
          // Low armoured foundry barge in harbor center
          const bx0 = Math.round(n * 0.40), bx1 = Math.round(n * 0.60);
          for (let xx = bx0; xx <= bx1; xx++) {
            for (let yy = waterY - Math.round(5 * sc); yy < waterY; yy++) putChrome(xx, yy, yy === waterY - Math.round(5 * sc) ? 2.5 : -0.4);
          }
          for (let xx = bx0 + Math.round(3 * sc); xx <= bx1 - Math.round(3 * sc); xx++) putMolten(xx, waterY - Math.round(3 * sc), true);
        } else {
          // Obsidian Citadel: faceted dark-chrome seawall bastions & twin mirror-chrome lighthouse towers
          for (let xx = 0; xx < n; xx++) {
            const rampH = Math.round((6 + 3 * Math.sin((xx / n) * Math.PI * 2 + 0.5)) * sc);
            const topY = waterY - rampH;
            for (let yy = topY; yy < waterY; yy++) {
              const facet = ((xx / Math.max(6, Math.round(8 * sc))) | 0) & 1 ? 0.9 : -0.7;
              putChrome(xx, yy, yy === topY ? 2.9 : facet);
            }
            if (xx % Math.max(6, Math.round(8 * sc)) === 0) {
              for (let yy = topY + 2; yy < waterY - 1; yy++) putMolten(xx, yy, yy === topY + 2);
            }
          }
          // Twin faceted mirror-chrome harbor lighthouses with molten-gold beacons
          for (const fx of [0.18, 0.82]) {
            const lx = Math.round(n * fx), lh = Math.round(24 * sc), lw = Math.max(4, Math.round(5 * sc));
            const topY = waterY - lh;
            for (let yy = topY; yy < waterY; yy++) {
              const half = Math.max(1, Math.round((lw * 0.5) * (0.55 + 0.45 * (yy - topY) / lh)));
              for (let xx = lx - half; xx <= lx + half; xx++) {
                putChrome(xx, yy, xx === lx - half ? 3.2 : xx === lx - half + 1 ? 1.8 : -0.7);
              }
            }
            putMolten(lx, topY - 1, true);
            putMolten(lx - 1, topY, false);
            putMolten(lx + 1, topY, false);
            vents.push([lx, topY - 1]);
            reflCols.push([lx, topY, AL.molten[3]]);
            reflCols.push([lx - 1, topY, AL.chrome[5]]);
          }
        }

        // 4. Crisp precomputed inverted reflections of chrome edges & molten seams on obsidian harbor
        for (const [rx, topY, col] of reflCols) {
          const depth = Math.min(waterH - 2, Math.round((waterY - topY) * 0.65));
          for (let dy = 1; dy < depth; dy++) {
            const y = waterY + dy;
            const wob = Math.round(Math.sin(dy * 0.9 + rx) * 0.9);
            const xx = rx + wob;
            if (xx >= 0 && xx < n && mask[y * n + xx] === 1) {
              const fade = (1 - dy / Math.max(1, depth)) * 0.42;
              bg[y * n + xx] = mixFast(bg[y * n + xx], col, fade);
            }
          }
        }

        // Rising incandescent slag sparks drifting off harbor vents
        const embers = Array.from({ length: 18 }, (_, k) => ({
          x: vents.length ? vents[k % vents.length][0] + LR.range(-5, 5) * sc : LR.range(0.15, 0.85) * n,
          y: LR.range(0.26, 0.66) * n,
          vy: -LR.range(0.18, 0.44) * sc,
          vx: LR.range(-0.16, 0.16) * sc,
          ph: LR.range(0, U.TAU),
        }));

        const haloBig = makeStencil(11 * sc), haloMed = makeStencil(6 * sc);
        const shList = dtK === 'Slag Cascade' ? ['willow', 'palm', 'chrys'] : dtK === 'Chrome Ring' ? ['ring', 'double', 'ring'] : ['chrys', 'double', 'palm'];
        const eng = makePyroEngine(LR, AL.burst, AL.core, AL.moltRgb, shList, waterY - 2, {
          minBurstY: 0.13, maxBurstY: 0.44, maxSparks: 450, speedMul: 1.08, grav: 0.042, minSparks: 72,
        });
        for (let k = 0; k < 32; k++) eng.step(0.11);
        eng.burstShell(n * LR.range(0.32, 0.68), n * LR.range(0.20, 0.35), AL.burst[0], AL.burst[1], shList[0], LR, false);
        for (let k = 0; k < 6; k++) eng.step(0.06);
        let lpx = null, lpy = null;

        return (t, dt, f) => {
          for (const tap of inp.taps()) {
            const tx = Math.max(4, Math.min(n - 5, tap.x * n));
            const ty = Math.max(4, Math.min(n - 5, tap.y * n));
            const ci = g.alt.int(0, AL.burst.length - 1), ci2 = (ci + 1) % AL.burst.length;
            if (ty >= waterY - 4 * sc) {
              eng.addFountain(tx, waterY - 2, AL.burst[ci], AL.burst[ci2]);
            } else {
              eng.launch(tx, ty, AL.burst[ci], AL.burst[ci2], shList[g.alt.int(0, shList.length - 1)], true, true);
              eng.popAt(tx, ty, AL.burst[ci], AL.burst[ci2], g.alt);
            }
          }
          if (inp.down && inp.inside) {
            const px = inp.x * n, py = inp.y * n;
            const vx = lpx !== null ? Math.max(-3.5, Math.min(3.5, px - lpx)) : 0;
            const vy = lpy !== null ? Math.max(-3.5, Math.min(3.5, py - lpy)) : 0;
            eng.addSparkler(px, py, vx, vy, AL.burst[0], AL.burst[1], g.alt);
            lpx = px; lpy = py;
          } else { lpx = null; lpy = null; }
          if (inp.listening && inp.beats()) {
            eng.launch(g.alt.range(0.18, 0.82) * n, g.alt.range(0.16, 0.42) * n, AL.burst[0], AL.burst[1], shList[0], true, false);
          }
          eng.step(0.105);
          d.set(bg);

          // 1. Live pulsing molten-gold seam shimmer
          for (let i = 0; i < seamPts.length; i++) {
            const sp = seamPts[i], ph = (f + sp[1]) & 15;
            if (ph < 4) d[sp[0]] = AL.molten[4];
            else if (ph > 11) d[sp[0]] = AL.molten[1];
          }

          // 2. Drifting incandescent slag embers rising over harbor
          for (let i = 0; i < embers.length; i++) {
            const e = embers[i];
            e.y += e.vy;
            e.x += e.vx + Math.sin(t * 2.0 + e.ph) * 0.13 * sc;
            if (e.y < 2 || e.x < 2 || e.x > n - 3) {
              const v = vents.length ? vents[i % vents.length] : [n * 0.5, waterY - 4];
              e.x = v[0] + Math.sin(t * 3 + i) * 4 * sc;
              e.y = v[1];
            }
            const ex = e.x | 0, ey = e.y | 0;
            if (ex >= 0 && ey >= 0 && ex < n && ey < n && mask[ey * n + ex] === 0) {
              const hot = ((f + i) & 3) === 0;
              addPx(ey * n + ex, hot ? 255 : 225, hot ? 210 : 120, hot ? 95 : 28);
            }
          }

          // 3. Razor-sharp mirror-chrome 4-point specular lens flares & blast halos
          for (const fl of eng.flashes) {
            drawHalo(fl.x, fl.y, fl.shape === 'sparkler' ? haloMed : haloBig, fl.c, fl.life * 0.30, mask, 0);
            if (fl.life > 0.38) {
              const spLen = Math.round((4 + fl.life * 9) * sc);
              const fx = fl.x | 0, fy = fl.y | 0;
              for (let k = -spLen; k <= spLen; k++) {
                const fall = 1 - Math.abs(k) / (spLen + 1);
                const br = (255 * fall * fl.life) | 0;
                const bgc = (244 * fall * fl.life) | 0;
                const bb = (218 * fall * fl.life) | 0;
                if (fx + k >= 0 && fx + k < n && fy >= 0 && fy < waterY && mask[fy * n + fx + k] === 0) addPx(fy * n + fx + k, br, bgc, bb);
                if (fy + k >= 0 && fy + k < waterY && fx >= 0 && fx < n && mask[(fy + k) * n + fx] === 0) addPx((fy + k) * n + fx, br, bgc, bb);
              }
            }
            // Liquid-metal column sheen reflected directly onto the obsidian harbor beneath each flash!
            if (fl.y < waterY) {
              const colW = Math.max(2, Math.round(5 * sc * fl.life));
              const cx = fl.x | 0;
              for (let y = waterY + 1; y < n; y += 2) {
                const spread = colW + (((y - waterY) * 0.25) | 0);
                const fade = (1 - (y - waterY) / waterH) * fl.life * 0.32;
                const wob = Math.round(Math.sin(y * 0.7 + f * 0.5) * 1.4);
                for (let dx = -spread; dx <= spread; dx += 2) {
                  const rx = cx + dx + wob;
                  if (rx >= 0 && rx < n && mask[y * n + rx] === 1) {
                    const wf = fade * (1 - Math.abs(dx) / (spread + 1));
                    addPx(y * n + rx, (fl.c[0] * wf) | 0, (fl.c[1] * wf) | 0, (fl.c[2] * wf) | 0);
                  }
                }
              }
            }
          }

          // 4. Mirror-chrome ascending rockets with liquid-gold slag tails
          for (const r of eng.rockets) {
            drawBlockAdd(r.x, r.y, pxSz, 255, 252, 240, mask, 0);
            drawBlockAdd(r.px, r.py, pxSz, 255, 195, 76, mask, 0);
            drawBlockAdd(r.px2, r.py2, 1, 210, 96, 26, mask, 0);
          }

          // 5. Mirror-chrome & liquid-gold sparks cooling into incandescent slag + obsidian mirror reflections
          const sl = AL.slag;
          for (const s of eng.sparks) {
            let r, gr, b;
            if (s.life > 0.78) {
              // Blinding mirror-chrome platinum flash
              r = 250; gr = 252; b = 255;
            } else if (s.life > 0.44) {
              // Intense liquid-gold / chrome / bismuth metallic body
              const u = (s.life - 0.44) / 0.34;
              r = Math.min(255, (s.c[0] * (0.85 + 0.22 * u)) | 0);
              gr = Math.min(255, (s.c[1] * (0.82 + 0.24 * u)) | 0);
              b = Math.min(255, (s.c[2] * (0.75 + 0.32 * u)) | 0);
            } else {
              // Cooling incandescent slag ember curve
              const k = Math.max(0.16, s.life * 2.2);
              r = Math.min(255, (sl[0] * k) | 0);
              gr = Math.min(255, (sl[1] * k * k) | 0);
              b = Math.min(255, (sl[2] * k * k) | 0);
            }
            drawBlockAdd(s.x, s.y, pxSz, r, gr, b, mask, 0);
            drawBlockAdd(s.px, s.py, pxSz, (r * 0.72) | 0, (gr * 0.62) | 0, (b * 0.48) | 0, mask, 0);
            drawBlockAdd(s.px2, s.py2, 1, (r * 0.46) | 0, (gr * 0.34) | 0, (b * 0.22) | 0, mask, 0);
            drawBlockAdd(s.px3, s.py3, 1, (r * 0.26) | 0, (gr * 0.16) | 0, (b * 0.10) | 0, mask, 0);

            // Crisp rippled mirror reflection on dark obsidian harbor water
            if (s.y < waterY && s.life > 0.20) {
              const ry = waterY + (((waterY - s.y) * 0.48) | 0);
              if (ry >= waterY && ry < n) {
                const rx = (s.x + (((ry + f) & 3) - 1.5) * 0.8) | 0;
                if (rx >= 0 && rx < n - 1) {
                  const ri = ry * n + rx;
                  const rk = ((ry - waterY) & 1) ? 0.38 : 0.64;
                  if (mask[ri] === 1) addPx(ri, (r * rk) | 0, (gr * rk) | 0, (b * rk) | 0);
                  if (mask[ri + 1] === 1) addPx(ri + 1, (r * rk * 0.55) | 0, (gr * rk * 0.55) | 0, (b * rk * 0.55) | 0);
                }
              }
            }
          }

          // 6. Blinding specular chrome rim-glint along harbor roofline from active detonations
          if (eng.flashes.length > 0) {
            for (let x = 0; x < n; x++) {
              const ry = rimY[x];
              if (ry < 0) continue;
              let lr = 0, lg = 0, lb = 0;
              for (let k = 0; k < eng.flashes.length; k++) {
                const fl = eng.flashes[k];
                const dx = x - fl.x, dy = ry - fl.y;
                const fall = (fl.life * 1100 * sc * sc) / (dx * dx + dy * dy + 100 * sc * sc);
                if (fall > 0.05) { lr += fl.c[0] * fall; lg += fl.c[1] * fall; lb += fl.c[2] * fall; }
              }
              if (lr + lg + lb > 14) {
                addPx(ry * n + x, Math.min(235, lr | 0), Math.min(230, lg | 0), Math.min(220, lb | 0));
                if (ry + 1 < n && mask[(ry + 1) * n + x] === 2) {
                  addPx((ry + 1) * n + x, Math.min(115, (lr * 0.45) | 0), Math.min(110, (lg * 0.45) | 0), Math.min(105, (lb * 0.45) | 0));
                }
              }
            }
          }
        };
      }

      // =========================================================================
      // LEGENDARY 1 · ORBITAL SWARM (Futuristic: synchronized plasma micro-drones forming holo-constellations over megacity)
      // =========================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const spK = LR.pick(['Aether Cyan', 'Helios Coral', 'Hyperion Violet']);
        const ctK = LR.pick(['Arcology Spires', 'Orbital Elevator', 'Bio-Dome Metro']);
        const fmK = LR.pick(['Star Mandala', 'Orbital Rings', 'Prism Delta']);
        const tmK = LR.pick(['Orbital Arc', 'Uplink Beams', 'Holo Scanlines']);
        T(g, 'Spectrum', spK);
        T(g, 'Megacity', ctK);
        T(g, 'Formation', fmK);
        T(g, 'Telemetry', tmK);

        const SP = {
          'Aether Cyan': {
            sky: ['#040916', '#08132a', '#0e2042', '#16315a', '#214470'].map(hx),
            cityFar: hx('#0b162c'), cityNear: hx('#070e1d'), cityRim: hx('#24507a'),
            winA: hx('#48f0ff'), winB: hx('#ffd458'), winC: hx('#78a6ff'),
            priRgb: hxRgb('#44f0ff'), secRgb: hxRgb('#ffd258'), terRgb: hxRgb('#9c7cff'),
            burst: ['#48f2ff', '#7cffd4', '#ffd258', '#9882ff'].map(hxRgb),
            core: hxRgb('#f2feff'),
          },
          'Helios Coral': {
            sky: ['#090718', '#130e2c', '#1f1642', '#2f2054', '#442c62'].map(hx),
            cityFar: hx('#161028'), cityNear: hx('#0d091a'), cityRim: hx('#6e3656'),
            winA: hx('#ff7648'), winB: hx('#4ce6ff'), winC: hx('#ffe068'),
            priRgb: hxRgb('#ff7248'), secRgb: hxRgb('#4ce8ff'), terRgb: hxRgb('#ffe26a'),
            burst: ['#ff744a', '#ffe268', '#4ce8ff', '#ff5492'].map(hxRgb),
            core: hxRgb('#fff8ec'),
          },
          'Hyperion Violet': {
            sky: ['#060718', '#0d0e2e', '#171748', '#232062', '#322b7a'].map(hx),
            cityFar: hx('#10112e'), cityNear: hx('#090a1e'), cityRim: hx('#4c3a8a'),
            winA: hx('#e062ff'), winB: hx('#58ecff'), winC: hx('#ff78b8'),
            priRgb: hxRgb('#de60ff'), secRgb: hxRgb('#56ecff'), terRgb: hxRgb('#ff76ba'),
            burst: ['#e262ff', '#58ecff', '#ff70b8', '#b8a8ff'].map(hxRgb),
            core: hxRgb('#fcf4ff'),
          },
        }[spK];

        const bg = new Uint32Array(N);
        const mask = new Uint8Array(N); // 0=open sky, 2=solid megacity architecture
        const rimY = new Int16Array(n).fill(-1);
        const cityY = Math.round(n * 0.76);
        const pads = []; // rooftop drone launch pads [x, y]
        const cityLights = []; // animated beacons/billboards [x, y, col, phase]

        // 1. Deep aerospace night sky + crisp high-altitude stars
        drawRampBand(bg, 0, n, SP.sky);
        for (let k = 0; k < 28; k++) {
          const sx = LR.int(2, n - 3), sy = LR.int(2, Math.round(cityY * 0.68));
          bg[sy * n + sx] = mixFast(bg[sy * n + sx], hx('#d8eaff'), 0.45);
        }

        // Optional sweeping planetary orbital ring across the upper sky (Orbital Arc telemetry)
        const orbSats = [];
        if (tmK === 'Orbital Arc') {
          const arcCol = mixFast(SP.sky[4], SP.winA, 0.48);
          const arcDim = mixFast(SP.sky[2], SP.winA, 0.22);
          const cxA = n * 0.5, cyA = n * 1.18, radA = n * 1.06;
          for (let x = 0; x < n; x++) {
            const dx = x - cxA;
            const inside = radA * radA - dx * dx;
            if (inside > 0) {
              const ay = Math.round(cyA - Math.sqrt(inside));
              if (ay > 1 && ay < cityY - 6) {
                bg[ay * n + x] = mixFast(bg[ay * n + x], arcCol, 0.65);
                if (ay + 1 < cityY) bg[(ay + 1) * n + x] = mixFast(bg[(ay + 1) * n + x], arcDim, 0.45);
                if (ay + Math.round(3 * sc) < cityY && (x % 3 !== 0)) {
                  bg[(ay + Math.round(3 * sc)) * n + x] = mixFast(bg[(ay + Math.round(3 * sc)) * n + x], arcDim, 0.35);
                }
              }
            }
          }
          for (let k = 0; k < 3; k++) orbSats.push({ u: LR.range(0.1, 0.9), sp: LR.range(0.004, 0.008) * (k & 1 ? 1 : -1) });
        }

        // Subtle volumetric HUD tick marks along edges for Holo Scanlines
        if (tmK === 'Holo Scanlines') {
          const hudC = mixFast(SP.sky[3], SP.winA, 0.42);
          const stp = Math.max(5, Math.round(7 * sc));
          for (let y = Math.round(6 * sc); y < cityY - Math.round(6 * sc); y += stp) {
            const len = ((y / stp) & 1) ? Math.round(2 * sc) : Math.round(4 * sc);
            for (let dx = 0; dx < len; dx++) {
              bg[y * n + 2 + dx] = hudC;
              bg[y * n + (n - 3 - dx)] = hudC;
            }
          }
        }

        const markCity = (x, y, col) => {
          x |= 0; y |= 0;
          if (x < 0 || y < 0 || x >= n || y >= n) return;
          bg[y * n + x] = col;
          mask[y * n + x] = 2;
          if (rimY[x] < 0 || y < rimY[x]) rimY[x] = y;
        };
        const addLineSky = (x0, y0, x1, y1, r, gr, b, respectMask = true) => {
          x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
          let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
          let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
          for (let guard = 0; guard < n * 3; guard++) {
            if (x0 >= 0 && y0 >= 0 && x0 < n && y0 < n) {
              const idx = y0 * n + x0;
              if (!respectMask || mask[idx] === 0) addPx(idx, r, gr, b);
            }
            if (x0 === x1 && y0 === y1) break;
            const e2 = err * 2;
            if (e2 >= dy) { err += dy; x0 += sx; }
            if (e2 <= dx) { err += dx; y0 += sy; }
          }
        };

        // 2. Dark Futuristic Megacity Skyline (3 distinct sci-fi skylines)
        const fillMegaTower = (x0, w, baseY, h, col, taper, stripCol) => {
          const ix0 = Math.max(0, Math.round(x0)), ix1 = Math.min(n - 1, Math.round(x0 + w));
          const topY = Math.max(Math.round(n * 0.42), Math.round(baseY - h));
          const mid = (ix0 + ix1) * 0.5;
          for (let y = topY; y < Math.min(n, baseY); y++) {
            const frac = (y - topY) / Math.max(1, baseY - topY);
            const inset = taper ? Math.round((1 - frac) * w * 0.24) : 0;
            const lx = Math.max(0, ix0 + inset), rx = Math.min(n - 1, ix1 - inset);
            for (let x = lx; x <= rx; x++) {
              const isEdge = x === lx || y === topY;
              markCity(x, y, isEdge ? mixFast(col, SP.cityRim, 0.55) : col);
            }
          }
          // Glowing sleek horizontal cyber-window strips & vertical energy spine
          const wyStep = Math.max(3, Math.round(3.5 * sc));
          for (let y = topY + Math.round(3 * sc); y < baseY - Math.round(2 * sc); y += wyStep) {
            if (hash2(ix0, y) < 0.52) {
              const frac = (y - topY) / Math.max(1, baseY - topY);
              const inset = taper ? Math.round((1 - frac) * w * 0.24) : 0;
              const lx = Math.max(0, ix0 + inset + 1), rx = Math.min(n - 1, ix1 - inset - 1);
              for (let x = lx; x <= rx; x++) {
                if ((x % 3) !== 0 && mask[y * n + x] === 2) bg[y * n + x] = stripCol;
              }
            }
          }
          // Rooftop drone launch pad
          const padX = Math.round(mid);
          if (pads.length < 7) pads.push([padX, topY - 1]);
          cityLights.push([padX, topY, stripCol, ix0 & 15]);
        };

        // Distant hazy megacity silhouette layer for all 3 sub-traits
        for (let x = 0; x < n;) {
          const w = LR.range(8, 16) * sc, h = LR.range(14, 28) * sc;
          fillMegaTower(x, w, n, h, SP.cityFar, LR() < 0.45, mixFast(SP.cityFar, SP.winC, 0.42));
          x += w + LR.range(0, 3) * sc;
        }
        pads.length = 0; // keep launch pads on foreground buildings

        let elevatorX = -1, maglevY = -1;
        if (ctK === 'Arcology Spires') {
          let x = Math.round(1 * sc), bi = 0;
          while (x < n - Math.round(4 * sc)) {
            const w = LR.range(9, 17) * sc, h = LR.range(15, 29) * sc;
            const col = (bi % 3 === 1) ? SP.winB : SP.winA;
            fillMegaTower(x, w, n, h, SP.cityNear, true, col);
            // Sleek rooftop holo-billboard panel on select towers
            if (bi % 2 === 0 && h > 18 * sc) {
              const bx = Math.round(x + w * 0.28), by = Math.round(n - h + 4 * sc);
              const bw = Math.max(3, Math.round(5 * sc)), bh = Math.max(2, Math.round(3 * sc));
              for (let yy = by; yy < by + bh && yy < n; yy++) {
                for (let xx = bx; xx < bx + bw && xx < n; xx++) {
                  bg[yy * n + xx] = (yy & 1) ? SP.winB : SP.winA;
                }
              }
            }
            x += w + LR.range(1, 3) * sc;
            bi++;
          }
        } else if (ctK === 'Orbital Elevator') {
          // Flanking dark megacity towers + massive central illuminated space-elevator tether rising to orbit!
          elevatorX = Math.round(n * (LR() < 0.5 ? 0.34 : 0.66));
          for (let x = 0; x < n;) {
            const w = LR.range(8, 14) * sc, h = LR.range(13, 24) * sc;
            if (Math.abs(x + w * 0.5 - elevatorX) > 7 * sc) {
              fillMegaTower(x, w, n, h, SP.cityNear, LR() < 0.5, (x & 8) ? SP.winB : SP.winA);
            }
            x += w + LR.range(1, 2.5) * sc;
          }
          // Heavy ringed orbital anchor base + glowing vertical tether column to y = 0
          const bw = Math.round(14 * sc), bh = Math.round(18 * sc);
          fillMegaTower(elevatorX - bw * 0.5, bw, n, bh, SP.cityNear, true, SP.winA);
          const tw = Math.max(1, Math.round(1.5 * sc));
          for (let y = 0; y < n - bh; y++) {
            for (let dx = -tw; dx <= tw; dx++) {
              const xx = elevatorX + dx;
              if (xx >= 0 && xx < n) {
                const isCenter = dx === 0;
                bg[y * n + xx] = isCenter ? mixFast(bg[y * n + xx], SP.winA, 0.55) : mixFast(bg[y * n + xx], SP.cityRim, 0.45);
                if (y % Math.max(5, Math.round(7 * sc)) === 0) bg[y * n + xx] = SP.winB;
              }
            }
          }
        } else {
          // Bio-Dome Metro: illuminated geodesic cryo-domes + sleek elevated maglev rail deck!
          maglevY = Math.round(n * 0.88);
          for (const [fx, rad] of [[0.22, 13], [0.52, 16], [0.80, 12]]) {
            const dx0 = Math.round(n * fx), rr = Math.round(rad * sc), baseY = maglevY;
            for (let y = baseY - rr; y < baseY; y++) {
              const dy = baseY - y;
              const half = Math.round(Math.sqrt(Math.max(0, rr * rr - dy * dy)));
              for (let x = dx0 - half; x <= dx0 + half; x++) {
                if (x < 0 || x >= n || y < 0 || y >= n) continue;
                const dist = Math.hypot(x - dx0, y - baseY);
                const onRim = dist > rr - Math.max(1.3, 1.4 * sc);
                const onRib = ((x - dx0) % Math.max(4, Math.round(4.5 * sc)) === 0) || (dy % Math.max(4, Math.round(4.5 * sc)) === 0);
                if (onRim) markCity(x, y, SP.winA);
                else if (onRib) markCity(x, y, mixFast(SP.cityNear, SP.winA, 0.44));
                else markCity(x, y, mixFast(SP.cityNear, SP.cityFar, 0.55));
              }
            }
            pads.push([dx0, baseY - rr - 1]);
            cityLights.push([dx0, baseY - rr, SP.winB, dx0 & 15]);
          }
          // Elevated monorail transit deck & lower dark city foundations
          for (let y = maglevY; y < n; y++) {
            for (let x = 0; x < n; x++) {
              markCity(x, y, y === maglevY ? SP.winA : y === maglevY + 1 ? SP.cityRim : SP.cityNear);
            }
          }
        }
        if (pads.length === 0) pads.push([n * 0.25, cityY], [n * 0.5, cityY], [n * 0.75, cityY]);

        // 3. Synchronized Holographic Micro-Drone Constellation Formations!
        // Build crisp constellation vertex blueprints (normalized [-1, 1] + holographic edge pairs)
        const buildFormation = (kind) => {
          const pts = [], edges = [];
          if (kind === 'Star Mandala') {
            // 6-point orbital mandala: outer hex-star + inner ring + center core
            pts.push([0, 0, 1]);
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * U.TAU - Math.PI * 0.5;
              pts.push([Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0]);
              pts.push([Math.cos(a) * 1.0, Math.sin(a) * 1.0, 1]);
              const a2 = a + Math.PI / 6;
              pts.push([Math.cos(a2) * 0.72, Math.sin(a2) * 0.72, 2]);
            }
            for (let i = 0; i < 6; i++) {
              const inner = 1 + i * 3, outer = 2 + i * 3, mid = 3 + i * 3;
              const nextInner = 1 + ((i + 1) % 6) * 3, nextOuter = 2 + ((i + 1) % 6) * 3;
              edges.push([0, inner], [inner, nextInner], [inner, outer], [outer, mid], [mid, nextOuter]);
            }
          } else if (kind === 'Orbital Rings') {
            // Twin tilted gyroscopic plasma rings + central pulsar core + polar beacons
            pts.push([0, 0, 1]);
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * U.TAU;
              pts.push([Math.cos(a) * 1.0, Math.sin(a) * 0.42, 0]);
            }
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * U.TAU;
              const x = Math.cos(a) * 0.88, y = Math.sin(a) * 0.38;
              // Rotate second ring by 62 degrees
              const c = 0.47, s = 0.88;
              pts.push([x * c - y * s, x * s + y * c, 2]);
            }
            for (let i = 0; i < 12; i++) {
              edges.push([1 + i, 1 + ((i + 1) % 12)]);
              edges.push([13 + i, 13 + ((i + 1) % 12)]);
            }
            edges.push([0, 1], [0, 7], [0, 13], [0, 19]);
          } else {
            // Prism Delta: layered futuristic star-diamond & chevron wing array
            const ring1 = [[0, -1, 1], [0.85, -0.15, 0], [0, 0.9, 1], [-0.85, -0.15, 0]];
            const ring2 = [[0, -0.52, 2], [0.46, -0.08, 2], [0, 0.45, 2], [-0.46, -0.08, 2]];
            const wings = [[-1.12, -0.45, 0], [1.12, -0.45, 0], [-0.72, 0.48, 2], [0.72, 0.48, 2], [0, 0, 1]];
            for (const p of [...ring1, ...ring2, ...wings]) pts.push(p);
            edges.push([0, 1], [1, 2], [2, 3], [3, 0]);
            edges.push([4, 5], [5, 6], [6, 7], [7, 4]);
            edges.push([0, 4], [1, 5], [2, 6], [3, 7], [12, 4], [12, 6]);
            edges.push([0, 8], [8, 3], [0, 9], [9, 1], [3, 10], [10, 2], [1, 11], [11, 2]);
          }
          return { pts, edges };
        };

        const formKinds = [fmK, fmK === 'Star Mandala' ? 'Orbital Rings' : fmK === 'Orbital Rings' ? 'Prism Delta' : 'Star Mandala'];
        const formations = [
          {
            cx: n * LR.range(0.28, 0.44), cy: n * LR.range(0.24, 0.36),
            rad: n * LR.range(0.14, 0.19), rot: LR.range(0, U.TAU), spin: LR.range(0.18, 0.34) * (LR() < 0.5 ? 1 : -1),
            bp: buildFormation(formKinds[0]), life: 0.55, padIdx: 0,
          },
          {
            cx: n * LR.range(0.58, 0.76), cy: n * LR.range(0.22, 0.38),
            rad: n * LR.range(0.12, 0.17), rot: LR.range(0, U.TAU), spin: LR.range(0.20, 0.36) * (LR() < 0.5 ? 1 : -1),
            bp: buildFormation(formKinds[1]), life: 0.85, padIdx: pads.length - 1,
          },
        ];

        const haloSmall = makeStencil(6 * sc);
        const eng = makePyroEngine(LR, SP.burst, SP.core, SP.priRgb, ['ring', 'double', 'chrys'], cityY - 2, {
          minBurstY: 0.14, maxBurstY: 0.46, maxSparks: 360, speedMul: 0.98, grav: 0.022, minSparks: 40,
        });
        for (let k = 0; k < 26; k++) eng.step(0.08);
        eng.burstShell(n * LR.range(0.38, 0.64), n * LR.range(0.18, 0.32), SP.burst[0], SP.burst[1], 'ring', LR, false);
        for (let k = 0; k < 5; k++) eng.step(0.05);
        let lpx = null, lpy = null;

        return (t, dt, f) => {
          for (const tap of inp.taps()) {
            const tx = Math.max(6, Math.min(n - 7, tap.x * n));
            const ty = Math.max(6, Math.min(n - 7, tap.y * n));
            const ci = g.alt.int(0, SP.burst.length - 1), ci2 = (ci + 1) % SP.burst.length;
            if (ty >= cityY - 4 * sc) {
              eng.addFountain(tx, cityY - 2, SP.burst[ci], SP.burst[ci2]);
            } else {
              // Tap dispatches an express holographic drone formation right to the tap point + burst!
              formations[0].cx = tx; formations[0].cy = Math.min(cityY - 12 * sc, ty);
              formations[0].life = 1.0;
              eng.launch(tx, ty, SP.burst[ci], SP.burst[ci2], 'ring', true, true);
              eng.popAt(tx, ty, SP.burst[ci], SP.burst[ci2], g.alt);
            }
          }
          if (inp.down && inp.inside) {
            const px = inp.x * n, py = inp.y * n;
            const vx = lpx !== null ? Math.max(-3.5, Math.min(3.5, px - lpx)) : 0;
            const vy = lpy !== null ? Math.max(-3.5, Math.min(3.5, py - lpy)) : 0;
            eng.addSparkler(px, py, vx, vy, SP.burst[0], SP.burst[2], g.alt);
            lpx = px; lpy = py;
          } else { lpx = null; lpy = null; }
          if (inp.listening && inp.beats()) {
            eng.launch(g.alt.range(0.20, 0.80) * n, g.alt.range(0.16, 0.42) * n, SP.burst[0], SP.burst[1], 'double', true, false);
          }

          eng.step(0.085);
          d.set(bg);

          // 1. Live telemetry layer: drifting orbital satellites / space-elevator pods / maglev trains
          if (orbSats.length) {
            const cxA = n * 0.5, cyA = n * 1.18, radA = n * 1.06;
            for (const sat of orbSats) {
              sat.u = (sat.u + sat.sp + 1) % 1;
              const sx = Math.round(sat.u * (n - 1));
              const dx = sx - cxA, inside = radA * radA - dx * dx;
              if (inside > 0) {
                const sy = Math.round(cyA - Math.sqrt(inside));
                if (sy > 1 && sy < cityY - 4) drawBlockAdd(sx, sy, pxSz, 220, 245, 255, mask, 0);
              }
            }
          }
          if (elevatorX >= 0) {
            const podY = Math.round(cityY - ((t * 14 * sc) % (cityY - 4)) - 2);
            const podY2 = Math.round(((t * 9 * sc + n * 0.4) % (cityY - 4)) + 2);
            drawBlockAdd(elevatorX, podY, pxSz, SP.priRgb[0], SP.priRgb[1], SP.priRgb[2], null, 0);
            drawBlockAdd(elevatorX, podY2, pxSz, SP.secRgb[0], SP.secRgb[1], SP.secRgb[2], null, 0);
          }
          if (maglevY >= 0) {
            const trX = Math.round((t * 28 * sc) % (n + 14)) - 7;
            for (let k = 0; k < Math.round(6 * sc); k++) {
              const xx = trX - k;
              if (xx >= 0 && xx < n) addPx((maglevY - 1) * n + xx, (SP.secRgb[0] * (1 - k / (7 * sc))) | 0, (SP.secRgb[1] * (1 - k / (7 * sc))) | 0, (SP.secRgb[2] * (1 - k / (7 * sc))) | 0);
            }
          }

          // 2. Synchronized Holographic Micro-Drone Constellations!
          for (let fi = 0; fi < formations.length; fi++) {
            const fm = formations[fi];
            fm.rot += fm.spin * dt;
            fm.life -= 0.011;
            if (fm.life <= 0) {
              // Disperse current drone swarm into a crisp plasma burst, then respawn at a new sky zone!
              eng.burstShell(fm.cx, fm.cy, SP.burst[fi % SP.burst.length], SP.burst[(fi + 1) % SP.burst.length], 'ring', LR, false);
              fm.cx = n * LR.range(fi === 0 ? 0.22 : 0.54, fi === 0 ? 0.46 : 0.78);
              fm.cy = n * LR.range(0.20, 0.39);
              fm.rad = n * LR.range(0.13, 0.19);
              fm.padIdx = LR.int(0, pads.length - 1);
              fm.life = 1.0;
            }
            const pad = pads[fm.padIdx % pads.length];
            // Morph scale: smoothly rises & expands into formation, breathes, then pulses before dispersing
            const assemble = fm.life > 0.84 ? (1 - fm.life) / 0.16 : 1.0;
            const pulse = 1 + Math.sin(t * 3.0 + fi * 2.1) * 0.05;
            const curR = fm.rad * (0.28 + 0.72 * assemble) * pulse;
            const cR = Math.cos(fm.rot), sR = Math.sin(fm.rot);

            // Uplink projector beams from rooftop launch pad to constellation
            if (tmK === 'Uplink Beams' || assemble < 0.95) {
              const pcol = fi === 0 ? SP.priRgb : SP.secRgb;
              addLineSky(pad[0], pad[1], fm.cx - curR * 0.45, fm.cy, (pcol[0] * 0.18) | 0, (pcol[1] * 0.18) | 0, (pcol[2] * 0.18) | 0, true);
              addLineSky(pad[0], pad[1], fm.cx + curR * 0.45, fm.cy, (pcol[0] * 0.18) | 0, (pcol[1] * 0.18) | 0, (pcol[2] * 0.18) | 0, true);
            }

            // Compute live micro-drone screen coordinates
            const pts = fm.bp.pts;
            const coords = new Float32Array(pts.length * 2);
            for (let i = 0; i < pts.length; i++) {
              const px0 = pts[i][0] * curR, py0 = pts[i][1] * curR;
              const rx = fm.cx + (px0 * cR - py0 * sR);
              const ry = fm.cy + (px0 * sR + py0 * cR);
              // During assembly, drones converge upward from the megacity pad
              coords[i * 2] = pad[0] + (rx - pad[0]) * assemble;
              coords[i * 2 + 1] = pad[1] + (ry - pad[1]) * assemble;
            }

            // Crisp holographic wireframe filaments connecting synchronized drones
            const edgeCol = fi === 0 ? SP.priRgb : SP.terRgb;
            const eBright = 0.28 + 0.14 * assemble;
            for (let ei = 0; ei < fm.bp.edges.length; ei++) {
              const a = fm.bp.edges[ei][0], b = fm.bp.edges[ei][1];
              addLineSky(coords[a * 2], coords[a * 2 + 1], coords[b * 2], coords[b * 2 + 1], (edgeCol[0] * eBright) | 0, (edgeCol[1] * eBright) | 0, (edgeCol[2] * eBright) | 0, true);
            }

            // Optional volumetric holo-scanline sweep across the constellation!
            if (tmK === 'Holo Scanlines') {
              const scanY = Math.round(fm.cy - curR + (((t * 16 * sc + fi * 13) % (curR * 2 + 1))));
              for (let x = Math.max(0, (fm.cx - curR) | 0); x <= Math.min(n - 1, (fm.cx + curR) | 0); x++) {
                if (scanY >= 0 && scanY < cityY && mask[scanY * n + x] === 0) {
                  addPx(scanY * n + x, (SP.priRgb[0] * 0.25) | 0, (SP.priRgb[1] * 0.25) | 0, (SP.priRgb[2] * 0.25) | 0);
                }
              }
            }

            // Blazing individual plasma micro-drone light nodes
            for (let i = 0; i < pts.length; i++) {
              const dx = coords[i * 2], dy = coords[i * 2 + 1], role = pts[i][2];
              const col = role === 1 ? SP.core : role === 2 ? SP.secRgb : (fi === 0 ? SP.priRgb : SP.terRgb);
              const blink = (((f + i * 3) & 7) === 0) ? 1.0 : 0.88;
              drawBlockAdd(dx, dy, pxSz, (col[0] * blink) | 0, (col[1] * blink) | 0, (col[2] * blink) | 0, mask, 0);
              // Subtle 1px plasma micro-halo around key drones
              if (role === 1) {
                drawBlockAdd(dx - pxSz, dy, 1, (col[0] * 0.35) | 0, (col[1] * 0.35) | 0, (col[2] * 0.35) | 0, mask, 0);
                drawBlockAdd(dx + pxSz, dy, 1, (col[0] * 0.35) | 0, (col[1] * 0.35) | 0, (col[2] * 0.35) | 0, mask, 0);
              }
            }
          }

          // 3. Interactive swarm attractor beacon & holographic uplink while holding/dragging
          if (inp.down && inp.inside) {
            const px = Math.round(inp.x * n), py = Math.round(inp.y * n);
            const p0 = pads[0], p1 = pads[pads.length - 1];
            addLineSky(p0[0], p0[1], px, py, (SP.priRgb[0] * 0.32) | 0, (SP.priRgb[1] * 0.32) | 0, (SP.priRgb[2] * 0.32) | 0, false);
            addLineSky(p1[0], p1[1], px, py, (SP.secRgb[0] * 0.32) | 0, (SP.secRgb[1] * 0.32) | 0, (SP.secRgb[2] * 0.32) | 0, false);
            for (let k = 0; k < 6; k++) {
              const a = t * 3.5 + (k / 6) * U.TAU;
              drawBlockAdd(px + Math.cos(a) * 5 * sc, py + Math.sin(a) * 5 * sc, pxSz, SP.core[0], SP.core[1], SP.core[2], null, 0);
            }
          }

          // 4. Coordinated plasma firework flashes, micro-drone pods & plasma spark cascades
          for (const fl of eng.flashes) {
            drawHalo(fl.x, fl.y, haloSmall, fl.c, fl.life * 0.32, mask, 0);
          }
          for (const r of eng.rockets) {
            drawBlockAdd(r.x, r.y, pxSz, 240, 252, 255, mask, 0);
            drawBlockAdd(r.px, r.py, pxSz, (SP.priRgb[0] * 0.72) | 0, (SP.priRgb[1] * 0.72) | 0, (SP.priRgb[2] * 0.72) | 0, mask, 0);
            drawBlockAdd(r.px2, r.py2, 1, (SP.priRgb[0] * 0.35) | 0, (SP.priRgb[1] * 0.35) | 0, (SP.priRgb[2] * 0.35) | 0, mask, 0);
          }
          for (const s of eng.sparks) {
            const k = Math.min(1, s.life * 1.85);
            const hot = s.life > 0.80;
            const r = hot ? Math.min(255, s.c[0] + 60) : (s.c[0] * k) | 0;
            const gr = hot ? Math.min(255, s.c[1] + 60) : (s.c[1] * k) | 0;
            const b = hot ? Math.min(255, s.c[2] + 60) : (s.c[2] * k) | 0;
            drawBlockAdd(s.x, s.y, pxSz, r, gr, b, mask, 0);
            drawBlockAdd(s.px, s.py, 1, (r * 0.62) | 0, (gr * 0.62) | 0, (b * 0.62) | 0, mask, 0);
            drawBlockAdd(s.px2, s.py2, 1, (r * 0.30) | 0, (gr * 0.30) | 0, (b * 0.30) | 0, mask, 0);
          }

          // 5. Pulsing megacity rooftop drone-pad beacons
          for (let i = 0; i < cityLights.length; i++) {
            const cl = cityLights[i];
            if (((f + cl[3]) & 15) < 10) drawBlockSet(cl[0], cl[1], pxSz, cl[2], null, 0);
          }

          // 6. Holographic skyline rim-glow cast down from active drone constellations & bursts
          for (let x = 0; x < n; x++) {
            const ry = rimY[x];
            if (ry < 0) continue;
            let lr = 0, lg = 0, lb = 0;
            for (let fi = 0; fi < formations.length; fi++) {
              const fm = formations[fi], dx = x - fm.cx, dy = ry - fm.cy;
              const fall = (420 * sc * sc) / (dx * dx + dy * dy + 160 * sc * sc);
              const col = fi === 0 ? SP.priRgb : SP.secRgb;
              if (fall > 0.05) { lr += col[0] * fall; lg += col[1] * fall; lb += col[2] * fall; }
            }
            for (let k = 0; k < eng.flashes.length; k++) {
              const fl = eng.flashes[k], dx = x - fl.x, dy = ry - fl.y;
              const fall = (fl.life * 680 * sc * sc) / (dx * dx + dy * dy + 130 * sc * sc);
              if (fall > 0.05) { lr += fl.c[0] * fall; lg += fl.c[1] * fall; lb += fl.c[2] * fall; }
            }
            if (lr + lg + lb > 14) addPx(ry * n + x, Math.min(180, lr | 0), Math.min(180, lg | 0), Math.min(180, lb | 0));
          }
        };
      }

      // =========================================================================
      // LEGENDARY 2 · VECTOR SKYBURST (Tron-like: pitch-dark cyber skyline, perspective grid & geometric vector fireworks)
      // =========================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const specK = LR.pick(['Cyan & Magenta', 'Hyper Violet', 'Solar Vector']);
        const horK = LR.pick(['Grid Towers', 'Vector Peaks', 'Orbital Arch']);
        const scanK = LR.pick(['Twin Sweeps', 'Horizon Grid', 'Fan Array']);
        const shK = LR.pick(['Vector Burst', 'Prism Halo', 'Laser Cascade']);
        T(g, 'Spectrum', specK);
        T(g, 'Horizon', horK);
        T(g, 'Scanner', scanK);
        T(g, 'Shells', shK);

        const SPEC = {
          'Cyan & Magenta': {
            sky: ['#040614', '#070b22', '#0b1234', '#111c4a', '#18285e'].map(hx),
            floor: ['#060a1e', '#0a1130', '#101a44'].map(hx),
            hull: hx('#05091a'),
            wire: hx('#1cecff'), wireDim: hx('#125c92'), wireHot: hx('#c4fdff'),
            sec: hx('#ff2ea6'), secRgb: hxRgb('#ff2ea6'), wireRgb: hxRgb('#1cecff'),
            burst: ['#1cecff', '#ff2ea6', '#6e9eff', '#ffe46c'].map(hxRgb),
            core: hxRgb('#ecfdff'),
          },
          'Hyper Violet': {
            sky: ['#060416', '#0c0826', '#140f3b', '#1e1654', '#2a1f6c'].map(hx),
            floor: ['#09061e', '#100b2e', '#181144'].map(hx),
            hull: hx('#08061a'),
            wire: hx('#d454ff'), wireDim: hx('#5d288f'), wireHot: hx('#f6c8ff'),
            sec: hx('#2ee4ff'), secRgb: hxRgb('#2ee4ff'), wireRgb: hxRgb('#d454ff'),
            burst: ['#da5eff', '#2ee4ff', '#ff4890', '#ffe078'].map(hxRgb),
            core: hxRgb('#faf0ff'),
          },
          'Solar Vector': {
            sky: ['#070514', '#0f0a22', '#191234', '#261a44', '#36224e'].map(hx),
            floor: ['#0a071a', '#130e28', '#1e1538'].map(hx),
            hull: hx('#090716'),
            wire: hx('#ff9c28'), wireDim: hx('#824418'), wireHot: hx('#ffeba4'),
            sec: hx('#2ce6ff'), secRgb: hxRgb('#2ce6ff'), wireRgb: hxRgb('#ff9c28'),
            burst: ['#ffa22c', '#ff4858', '#2ee6ff', '#fff0a6'].map(hxRgb),
            core: hxRgb('#fff8e4'),
          },
        }[specK];

        const bg = new Uint32Array(N);
        const mask = new Uint8Array(N); // 0=open sky, 1=laser grid floor, 2=wireframe silhouette interior/edge
        const rimY = new Int16Array(n).fill(-1);
        const horizY = Math.round(n * 0.74);
        const floorH = Math.max(1, n - horizY);
        const cx = n * 0.5;

        // 1. Pitch-dark indigo/obsidian void + crisp perspective Tron laser floor
        drawRampBand(bg, 0, horizY, SPEC.sky);
        drawRampBand(bg, horizY, n, SPEC.floor);
        for (let y = horizY; y < n; y++) mask.fill(1, y * n, y * n + n);

        // Crisp distant vector grid stars in upper void
        for (let k = 0; k < 22; k++) {
          const sx = LR.int(3, n - 4), sy = LR.int(3, Math.round(horizY * 0.62));
          bg[sy * n + sx] = mixFast(bg[sy * n + sx], SPEC.wireDim, 0.78);
        }

        const putBg = (x, y, col) => {
          x |= 0; y |= 0;
          if (x >= 0 && y >= 0 && x < n && y < n) bg[y * n + x] = col;
        };
        const lineBg = (x0, y0, x1, y1, col, setMaskVal) => {
          x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
          let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
          let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
          for (let guard = 0; guard < n * 4; guard++) {
            if (x0 >= 0 && y0 >= 0 && x0 < n && y0 < n) {
              bg[y0 * n + x0] = col;
              if (setMaskVal !== undefined) mask[y0 * n + x0] = setMaskVal;
            }
            if (x0 === x1 && y0 === y1) break;
            const e2 = err * 2;
            if (e2 >= dy) { err += dy; x0 += sx; }
            if (e2 <= dx) { err += dx; y0 += sy; }
          }
        };
        // Converging perspective floor rays (alternating cyan/magenta glow on outer spokes!)
        for (let k = -7; k <= 7; k++) {
          const bx = cx + k * n * 0.16;
          const col = k === 0 ? SPEC.wireHot : (Math.abs(k) === 3 ? mixFast(SPEC.wireDim, SPEC.sec, 0.65) : SPEC.wireDim);
          lineBg(cx + k * n * 0.032, horizY, bx, n - 1, col);
        }
        // Foreshortened horizontal floor scanlines
        for (let j = 1; j <= 7; j++) {
          const u = j / 7;
          const gy = horizY + Math.round(u * u * (floorH - 1));
          const col = j >= 5 ? SPEC.wire : mixFast(SPEC.wireDim, SPEC.wire, u * 0.78);
          for (let x = 0; x < n; x++) putBg(x, gy, col);
        }
        // Blazing neon horizon baseline
        for (let x = 0; x < n; x++) {
          putBg(x, horizY, SPEC.wireHot);
          if (horizY > 0) putBg(x, horizY - 1, SPEC.sec);
        }

        // 2. Hollow glowing vector wireframe silhouettes
        const nodes = [];
        const markHull = (x, y) => {
          x |= 0; y |= 0;
          if (x < 0 || y < 0 || x >= n || y >= horizY) return;
          bg[y * n + x] = SPEC.hull;
          mask[y * n + x] = 2;
          if (rimY[x] < 0 || y < rimY[x]) rimY[x] = y;
        };

        if (horK === 'Grid Towers') {
          const bldgs = [];
          let x = Math.round(2 * sc);
          while (x < n - Math.round(6 * sc)) {
            const w = Math.max(6, Math.round(LR.range(8, 15) * sc));
            const h = Math.round(LR.range(10, 26) * sc);
            const x1 = Math.min(n - 2, x + w);
            bldgs.push([x, x1, horizY - h, LR() < 0.44]);
            x = x1 + Math.max(2, Math.round(LR.range(1, 3.5) * sc));
          }
          for (let bi = 0; bi < bldgs.length; bi++) {
            const [x0, x1, topY, spire] = bldgs[bi];
            for (let xx = x0; xx <= x1; xx++) for (let yy = topY; yy < horizY; yy++) markHull(xx, yy);
            const col = (bi % 3 === 1) ? SPEC.sec : SPEC.wire;
            const dim = mixFast(SPEC.hull, col, 0.38);
            const stepY = Math.max(3, Math.round(4 * sc));
            for (let yy = topY + stepY; yy < horizY - 1; yy += stepY) lineBg(x0 + 1, yy, x1 - 1, yy, dim, 2);
            const midX = (x0 + x1) >> 1;
            lineBg(midX, topY + 1, midX, horizY - 1, dim, 2);
            lineBg(x0, topY, x1, topY, SPEC.wireHot, 2);
            lineBg(x0, topY, x0, horizY - 1, col, 2);
            lineBg(x1, topY, x1, horizY - 1, col, 2);
            nodes.push([x0, topY, bi * 3, bi % 3 === 1]);
            nodes.push([x1, topY, bi * 3 + 5, bi % 3 === 1]);
            if (spire) {
              const sh = Math.round(LR.range(5, 11) * sc);
              lineBg(midX, topY - sh, midX, topY, col, 2);
              nodes.push([midX, topY - sh, bi * 7, true]);
            }
          }
        } else if (horK === 'Vector Peaks') {
          const pts = [[0, horizY - Math.round(6 * sc)]];
          const segs = 7;
          for (let k = 1; k < segs; k++) {
            const px = Math.round((k / segs) * (n - 1) + LR.range(-3, 3) * sc);
            const py = horizY - Math.round((k % 2 === 1 ? LR.range(16, 28) : LR.range(7, 14)) * sc);
            pts.push([Math.max(2, Math.min(n - 3, px)), py]);
          }
          pts.push([n - 1, horizY - Math.round(5 * sc)]);
          for (let k = 0; k < pts.length - 1; k++) {
            const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
            const span = Math.max(1, x1 - x0);
            for (let xx = x0; xx <= x1; xx++) {
              const ry = Math.round(y0 + ((xx - x0) / span) * (y1 - y0));
              for (let yy = ry; yy < horizY; yy++) markHull(xx, yy);
            }
          }
          const subY = Math.round(horizY - 6 * sc);
          for (let k = 0; k < pts.length - 1; k++) {
            const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
            const mx = (x0 + x1) >> 1;
            lineBg(x0, y0, mx, horizY - 1, SPEC.wireDim, 2);
            lineBg(x1, y1, mx, horizY - 1, SPEC.wireDim, 2);
            if (k > 0) lineBg(x0, y0, x0, horizY - 1, mixFast(SPEC.wireDim, SPEC.sec, 0.5), 2);
            if (y0 < subY && y1 < subY) lineBg(x0, Math.round((y0 + horizY) * 0.52), x1, Math.round((y1 + horizY) * 0.52), SPEC.wireDim, 2);
            lineBg(x0, y0, x1, y1, k % 2 === 0 ? SPEC.wireHot : SPEC.sec, 2);
            if (k > 0) nodes.push([x0, y0, k * 5, k % 2 === 1]);
          }
        } else {
          const t1 = Math.round(n * 0.25), t2 = Math.round(n * 0.75);
          const deckY = horizY - Math.round(7 * sc);
          const pylonTop = horizY - Math.round(25 * sc);
          const pw = Math.max(3, Math.round(3.5 * sc));
          for (const tx of [t1, t2]) {
            for (let xx = tx - (pw >> 1); xx <= tx + (pw >> 1); xx++) for (let yy = pylonTop; yy < horizY; yy++) markHull(xx, yy);
            lineBg(tx - (pw >> 1), pylonTop, tx + (pw >> 1), pylonTop, SPEC.wireHot, 2);
            lineBg(tx - (pw >> 1), pylonTop, tx - (pw >> 1), horizY - 1, SPEC.wire, 2);
            lineBg(tx + (pw >> 1), pylonTop, tx + (pw >> 1), horizY - 1, SPEC.wire, 2);
            lineBg(tx - (pw >> 1), pylonTop + Math.round(6 * sc), tx + (pw >> 1), deckY, SPEC.wireDim, 2);
            lineBg(tx + (pw >> 1), pylonTop + Math.round(6 * sc), tx - (pw >> 1), deckY, SPEC.wireDim, 2);
            nodes.push([tx, pylonTop, tx & 15, true]);
          }
          let prevCY = deckY;
          for (let x = 0; x < n; x++) {
            const u1 = Math.abs(x - t1) / (n * 0.25), u2 = Math.abs(x - t2) / (n * 0.25);
            let cy;
            if (x < t1) cy = deckY - Math.round((deckY - pylonTop) * Math.max(0, 1 - u1 * 1.05));
            else if (x > t2) cy = deckY - Math.round((deckY - pylonTop) * Math.max(0, 1 - u2 * 1.05));
            else {
              const um = (x - cx) / ((t2 - t1) * 0.5);
              cy = deckY - Math.round((deckY - pylonTop) * (0.16 + 0.84 * um * um));
            }
            if (x > 0) lineBg(x - 1, prevCY, x, cy, SPEC.sec, 2);
            prevCY = cy;
            if (x % Math.max(4, Math.round(5 * sc)) === 0) lineBg(x, cy + 1, x, deckY - 1, SPEC.wireDim, 2);
          }
          for (let xx = 0; xx < n; xx++) for (let yy = deckY; yy <= deckY + Math.max(2, pxSz + 1); yy++) markHull(xx, yy);
          lineBg(0, deckY, n - 1, deckY, SPEC.wireHot, 2);
          lineBg(0, deckY + Math.max(2, pxSz + 1), n - 1, deckY + Math.max(2, pxSz + 1), SPEC.wire, 2);
        }

        const addLineSky = (x0, y0, x1, y1, r, gr, b, useMask) => {
          x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
          let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
          let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
          for (let guard = 0; guard < n * 3; guard++) {
            if (x0 >= 0 && y0 >= 0 && x0 < n && y0 < n) {
              const idx = y0 * n + x0;
              if (!useMask || mask[idx] === 0) addPx(idx, r, gr, b);
            }
            if (x0 === x1 && y0 === y1) break;
            const e2 = err * 2;
            if (e2 >= dy) { err += dy; x0 += sx; }
            if (e2 <= dx) { err += dx; y0 += sy; }
          }
        };
        const drawWirePoly = (pcx, pcy, rad, sides, rot, r, gr, b) => {
          if (rad < 2) return;
          let lx = pcx + Math.cos(rot) * rad, ly = pcy + Math.sin(rot) * rad;
          for (let i = 1; i <= sides; i++) {
            const a = rot + (i / sides) * U.TAU;
            const nx = pcx + Math.cos(a) * rad, ny = pcy + Math.sin(a) * rad;
            addLineSky(lx, ly, nx, ny, r, gr, b, true);
            lx = nx; ly = ny;
          }
        };

        const haloSmall = makeStencil(7 * sc);
        const shList = shK === 'Vector Burst' ? ['ring', 'double', 'chrys'] : shK === 'Prism Halo' ? ['ring', 'double', 'ring'] : ['willow', 'palm', 'chrys'];
        const polySides = shK === 'Prism Halo' ? 4 : shK === 'Vector Burst' ? 6 : 8;
        const eng = makePyroEngine(LR, SPEC.burst, SPEC.core, SPEC.wireRgb, shList, horizY - 1, {
          minBurstY: 0.14, maxBurstY: 0.44, maxSparks: 440, speedMul: 1.08, minSparks: 68,
        });
        for (let k = 0; k < 34; k++) eng.step(0.11);
        eng.burstShell(n * LR.range(0.32, 0.68), n * LR.range(0.22, 0.36), SPEC.burst[0], SPEC.burst[1], shList[0], LR, false);
        for (let k = 0; k < 6; k++) eng.step(0.06);
        let lpx = null, lpy = null;

        return (t, dt, f) => {
          for (const tap of inp.taps()) {
            const tx = Math.max(4, Math.min(n - 5, tap.x * n));
            const ty = Math.max(4, Math.min(n - 5, tap.y * n));
            const ci = g.alt.int(0, SPEC.burst.length - 1), ci2 = (ci + 1) % SPEC.burst.length;
            if (ty >= horizY - 4 * sc) {
              eng.addFountain(tx, horizY - 1, SPEC.burst[ci], SPEC.burst[ci2]);
            } else {
              eng.launch(tx, ty, SPEC.burst[ci], SPEC.burst[ci2], shList[g.alt.int(0, shList.length - 1)], true, true);
              eng.popAt(tx, ty, SPEC.burst[ci], SPEC.burst[ci2], g.alt);
            }
          }
          if (inp.down && inp.inside) {
            const px = inp.x * n, py = inp.y * n;
            const vx = lpx !== null ? Math.max(-3.5, Math.min(3.5, px - lpx)) : 0;
            const vy = lpy !== null ? Math.max(-3.5, Math.min(3.5, py - lpy)) : 0;
            eng.addSparkler(px, py, vx, vy, SPEC.burst[0], SPEC.burst[1], g.alt);
            lpx = px; lpy = py;
          } else { lpx = null; lpy = null; }
          if (inp.listening && inp.beats()) {
            eng.launch(g.alt.range(0.18, 0.82) * n, g.alt.range(0.16, 0.44) * n, SPEC.burst[0], SPEC.burst[1], shList[0], true, false);
          }
          eng.step(0.105);
          d.set(bg);

          // 1. Live hard-light data pulse racing forward across the Tron perspective grid
          const wr = SPEC.wireRgb, sr = SPEC.secRgb;
          const pulseU = (t * 0.55) % 1;
          const pulseY = horizY + Math.round(pulseU * pulseU * (floorH - 1));
          if (pulseY > horizY && pulseY < n) {
            const prow = pulseY * n;
            for (let x = 0; x < n; x++) addPx(prow + x, (sr[0] * 0.42) | 0, (sr[1] * 0.42) | 0, (sr[2] * 0.42) | 0);
          }

          // 2. Sweeping laser scan-beams across the pitch-dark cyber sky
          if (scanK === 'Twin Sweeps') {
            const a1 = -Math.PI * 0.5 + Math.sin(t * 0.85) * 0.55;
            const a2 = -Math.PI * 0.5 - Math.sin(t * 0.85 + 0.7) * 0.55;
            const len = n * 0.95;
            for (const [ex, ang, col] of [[n * 0.16, a1, wr], [n * 0.84, a2, sr]]) {
              const x1 = ex + Math.cos(ang) * len, y1 = horizY + Math.sin(ang) * len;
              addLineSky(ex - 1, horizY, x1 - 1, y1, (col[0] * 0.24) | 0, (col[1] * 0.24) | 0, (col[2] * 0.24) | 0, true);
              addLineSky(ex + 1, horizY, x1 + 1, y1, (col[0] * 0.24) | 0, (col[1] * 0.24) | 0, (col[2] * 0.24) | 0, true);
              addLineSky(ex, horizY, x1, y1, (col[0] * 0.82) | 0, (col[1] * 0.82) | 0, (col[2] * 0.82) | 0, true);
            }
          } else if (scanK === 'Horizon Grid') {
            const scanY = Math.round(((t * 14 * sc) % (horizY - 4)) + 2);
            for (let x = 0; x < n; x++) {
              const idx = scanY * n + x;
              if (mask[idx] === 0) addPx(idx, (wr[0] * 0.38) | 0, (wr[1] * 0.38) | 0, (wr[2] * 0.38) | 0);
            }
            for (let k = 1; k <= 3; k++) {
              const rad = k * n * 0.24, segs = 28;
              for (let i = 0; i < segs; i += 2) {
                const a = -Math.PI + (i / segs) * Math.PI;
                const gx = Math.round(cx + Math.cos(a) * rad), gy = Math.round(horizY + Math.sin(a) * rad * 0.72);
                if (gx >= 0 && gx < n && gy >= 0 && gy < horizY && mask[gy * n + gx] === 0) {
                  addPx(gy * n + gx, (wr[0] * 0.30) | 0, (wr[1] * 0.30) | 0, (wr[2] * 0.30) | 0);
                }
              }
            }
          } else {
            const sway = Math.sin(t * 0.75) * 0.16;
            for (let k = -2; k <= 2; k++) {
              const ang = -Math.PI * 0.5 + k * 0.28 + sway;
              const col = (k & 1) ? sr : wr;
              const x1 = cx + Math.cos(ang) * n * 0.92, y1 = horizY + Math.sin(ang) * n * 0.92;
              addLineSky(cx, horizY, x1, y1, (col[0] * 0.58) | 0, (col[1] * 0.58) | 0, (col[2] * 0.58) | 0, true);
              if (k === 0) addLineSky(cx, horizY, x1, y1, (col[0] * 0.35) | 0, (col[1] * 0.35) | 0, (col[2] * 0.35) | 0, true);
            }
          }

          // Interactive laser targeting lock & converging beams while dragging
          if (inp.down && inp.inside) {
            const px = Math.round(inp.x * n), py = Math.round(inp.y * n);
            addLineSky(n * 0.15, horizY, px, py, (wr[0] * 0.48) | 0, (wr[1] * 0.48) | 0, (wr[2] * 0.48) | 0, false);
            addLineSky(n * 0.85, horizY, px, py, (sr[0] * 0.48) | 0, (sr[1] * 0.48) | 0, (sr[2] * 0.48) | 0, false);
            drawWirePoly(px, py, 5.5 * sc, 4, t * 2, wr[0], wr[1], wr[2]);
          }

          // 3. Geometric wireframe polygon shockwaves + radial vector burst spokes on detonation!
          for (const fl of eng.flashes) {
            const rad = fl.maxR * (1.08 - fl.life * 0.72);
            const k = Math.min(1, fl.life * 1.15);
            drawWirePoly(fl.x, fl.y, rad * 0.65, polySides, fl.life * 1.1, (fl.c[0] * k * 0.82) | 0, (fl.c[1] * k * 0.82) | 0, (fl.c[2] * k * 0.82) | 0);
            if (fl.life > 0.34) {
              drawWirePoly(fl.x, fl.y, rad * 0.34, polySides, -fl.life * 1.4, (fl.c2[0] * k * 0.88) | 0, (fl.c2[1] * k * 0.88) | 0, (fl.c2[2] * k * 0.88) | 0);
              // Razor-sharp radial geometric vector spokes inside expanding polygon
              const spR = rad * 0.62;
              for (let i = 0; i < polySides; i++) {
                const a = fl.life * 1.1 + (i / polySides) * U.TAU;
                addLineSky(fl.x, fl.y, fl.x + Math.cos(a) * spR, fl.y + Math.sin(a) * spR, (fl.c[0] * k * 0.42) | 0, (fl.c[1] * k * 0.42) | 0, (fl.c[2] * k * 0.42) | 0, true);
              }
            }
            drawHalo(fl.x, fl.y, haloSmall, fl.c, fl.life * 0.34, mask, 0);
          }

          // 4. Hard-light laser rocket ascent vectors
          for (const r of eng.rockets) {
            addLineSky(r.px2, r.py2, r.x, r.y, 180, 240, 255, true);
            drawBlockAdd(r.x, r.y, pxSz, 255, 255, 255, mask, 0);
          }

          // 5. Razor-sharp laser-filament sparks + crisp mirrored reflections on grid floor
          for (const s of eng.sparks) {
            const k = Math.min(1, s.life * 1.9);
            const hot = s.life > 0.82;
            const r = hot ? Math.min(255, s.c[0] + 70) : (s.c[0] * k) | 0;
            const gr = hot ? Math.min(255, s.c[1] + 70) : (s.c[1] * k) | 0;
            const b = hot ? Math.min(255, s.c[2] + 70) : (s.c[2] * k) | 0;
            drawBlockAdd(s.x, s.y, pxSz, r, gr, b, mask, 0);
            drawBlockAdd(s.px, s.py, pxSz, (r * 0.72) | 0, (gr * 0.72) | 0, (b * 0.72) | 0, mask, 0);
            drawBlockAdd(s.px2, s.py2, 1, (r * 0.44) | 0, (gr * 0.44) | 0, (b * 0.44) | 0, mask, 0);
            drawBlockAdd(s.px3, s.py3, 1, (r * 0.24) | 0, (gr * 0.24) | 0, (b * 0.24) | 0, mask, 0);
            if (s.y < horizY && s.life > 0.22) {
              const ry = horizY + (((horizY - s.y) * 0.36) | 0);
              const rx = s.x | 0;
              if (ry > horizY && ry < n && rx >= 0 && rx < n && mask[ry * n + rx] === 1) {
                addPx(ry * n + rx, (r * 0.46) | 0, (gr * 0.46) | 0, (b * 0.46) | 0);
              }
            }
          }

          // 6. Pulsing neon vertex beacons on wireframe silhouettes
          for (let i = 0; i < nodes.length; i++) {
            const nd = nodes[i];
            if (((f + nd[2]) & 7) < 5) drawBlockSet(nd[0], nd[1], pxSz, nd[3] ? SPEC.sec : SPEC.wireHot, null, 0);
          }

          // 7. Neon rim pulse along wireframe silhouette crest from active bursts
          if (eng.flashes.length > 0) {
            for (let x = 0; x < n; x++) {
              const ry = rimY[x];
              if (ry < 0) continue;
              let lr = 0, lg = 0, lb = 0;
              for (let k = 0; k < eng.flashes.length; k++) {
                const fl = eng.flashes[k];
                const dx = x - fl.x, dy = ry - fl.y;
                const fall = (fl.life * 640 * sc * sc) / (dx * dx + dy * dy + 140 * sc * sc);
                if (fall > 0.05) { lr += fl.c[0] * fall; lg += fl.c[1] * fall; lb += fl.c[2] * fall; }
              }
              if (lr + lg + lb > 16) addPx(ry * n + x, Math.min(175, lr | 0), Math.min(175, lg | 0), Math.min(175, lb | 0));
            }
          }
        };
      }

      // =========================================================================
      // STANDARD EDITION · VARIED SKYLINES, WATERS, FESTIVALS & WEIGHTED TRAITS
      // =========================================================================
      const setting = g.home ? 'Harbour' : wpick(R, [['Harbour', 30], ['Rooftops', 24], ['Festival Bay', 20], ['Castle Hills', 14], ['Boardwalk', 12]]);
      const skyK = g.home ? 'Midnight' : wpick(R, [['Midnight', 34], ['Velvet Dusk', 24], ['Moonlit', 18], ['Harbour Fog', 14], ['Aurora', 10]]);
      const showK = g.home ? 'Grand Finale' : wpick(R, [['Grand Finale', 32], ['Gold Willow', 22], ['Sakura Rose', 18], ['Sapphire & Silver', 16], ['Imperial Jade', 12]]);
      const dispK = g.home ? 'Mixed' : wpick(R, [['Mixed', 34], ['Chrysanthemum', 22], ['Rings & Halos', 18], ['Weeping Willows', 16], ['Sky Lanterns', 10]]);
      T(g, 'Setting', setting);
      T(g, 'Sky', skyK);
      T(g, 'Show', showK);
      T(g, 'Display', dispK);
      const rf = rareOf(g, 'Fireworks', 'Heart Burst', 'Curious UFO');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Fireworks');
      const festK = g.home ? 'Classic Night' : wpick(E, [['Classic Night', 26], ['Spotlights', 22], ['Bunting Flags', 20], ['Ember Drift', 18], ['Crescent Moon', 14]]);
      const accentK = g.home ? 'Warm Gold' : wpick(E, [['Warm Gold', 28], ['Glitter Dust', 22], ['Crossette Stars', 20], ['Rose Halo', 16], ['Teal Rim', 14]]);
      T(g, 'Festival', festK);
      T(g, 'Accent', accentK);
      const fwExtra = {
        moonSide: E.bool(0.5) ? 0.16 : 0.84,
        embers: Array.from({ length: 14 }, (_, i) => ({ x: E.range(0.06, 0.94) * n, y: E.range(0.42, 0.82) * n, sp: E.range(0.08, 0.22) * sc, ph: i * 1.13 })),
      };
      const fwRare = rf.tier === 1 ? {
        hx: rf.R.range(0.28, 0.72) * n, hy: rf.R.range(0.18, 0.34) * n,
        phase: rf.R.int(0, 12),
      } : rf.tier === 2 ? {
        y0: rf.R.range(0.13, 0.25) * n, x0: rf.R.range(0.20, 0.75) * n, dir: rf.R.bool(0.5) ? 1 : -1, ph: rf.R.range(0, U.TAU),
      } : null;

      const SKIES = {
        Midnight: {
          sky: ['#070b1e', '#0c1230', '#121a42', '#1b2454', '#262d62', '#383868'].map(hx),
          water: ['#060b1c', '#0a122a', '#0f1a38', '#152246'].map(hx),
          sil: hx('#0d0f1e'), sil2: hx('#181d34'), rim: [26, 24, 38], win: hx('#ffc966'), win2: hx('#ffe4a4'),
        },
        'Velvet Dusk': {
          sky: ['#0e0c26', '#1e153e', '#381e54', '#5c2b62', '#8e3f60', '#c46a5a'].map(hx),
          water: ['#120e26', '#1e1634', '#2d1e42', '#42284a'].map(hx),
          sil: hx('#160f20'), sil2: hx('#281a34'), rim: [42, 24, 38], win: hx('#ffd478'), win2: hx('#fff0c0'),
        },
        Moonlit: {
          sky: ['#091224', '#101f3a', '#192e52', '#26416a', '#36557e', '#4c6c92'].map(hx),
          water: ['#081326', '#0e1e38', '#162b4a', '#20385a'].map(hx),
          sil: hx('#0e1526'), sil2: hx('#1c2a42'), rim: [28, 38, 56], win: hx('#ffd87a'), win2: hx('#ffefc4'),
        },
        'Harbour Fog': {
          sky: ['#081520', '#0f2230', '#183344', '#264658', '#385b6c', '#527482'].map(hx),
          water: ['#07141e', '#0c1e2c', '#132a3a', '#1d3848'].map(hx),
          sil: hx('#0c1720'), sil2: hx('#1a2d3a'), rim: [24, 38, 46], win: hx('#ffc462'), win2: hx('#ffe6a8'),
        },
        Aurora: {
          sky: ['#060e1e', '#0b172e', '#112340', '#193152', '#223e60', '#2e4d6c'].map(hx),
          water: ['#060e1d', '#0a162b', '#10213c', '#182d4c'].map(hx),
          sil: hx('#0b1120'), sil2: hx('#162338'), rim: [20, 34, 46], win: hx('#ffd470'), win2: hx('#ffefc0'),
        },
      }[skyK];

      const SHOWS = {
        'Grand Finale': ['#ffd862', '#ff5460', '#5cd8ff', '#ff9e54'].map(hxRgb),
        'Gold Willow': ['#ffd24c', '#ffea9a', '#f28a38', '#fff4d4'].map(hxRgb),
        'Sakura Rose': ['#ff78a8', '#ff5450', '#ffb88c', '#ffe4ee'].map(hxRgb),
        'Sapphire & Silver': ['#66dcff', '#5e92ff', '#d0ecff', '#b89eff'].map(hxRgb),
        'Imperial Jade': ['#3ecaa6', '#ffd65a', '#ff8646', '#baf0dc'].map(hxRgb),
      }[showK];
      const CORE_RGB = [255, 248, 232], TRAIL_RGB = [255, 220, 158];

      const hasWater = setting === 'Harbour' || setting === 'Festival Bay' || setting === 'Boardwalk';
      const waterY = Math.round(n * (setting === 'Festival Bay' ? 0.76 : setting === 'Boardwalk' ? 0.78 : 0.77));
      const horizonY = hasWater ? waterY : Math.round(n * 0.80);

      const bg = new Uint32Array(N);
      const fgMask = new Uint8Array(N); // 0=open sky, 1=water, 2=solid silhouette
      const roofEdge = new Int16Array(n).fill(-1);
      const bgG = { n, d: bg };

      // 1. Precompute static sky gradient
      drawRampBand(bg, 0, hasWater ? waterY : n, SKIES.sky);
      // 2. Aurora ribbons (muted teal + violet curtains, zero #1afe49)
      if (skyK === 'Aurora') {
        const aurTeal = hx('#2c9488'), aurVio = hx('#5e4890');
        const maxY = Math.round(horizonY * 0.78);
        for (let y = 0; y < maxY; y++) {
          const row = y * n, fade = Math.sin((y / maxY) * Math.PI);
          for (let x = 0; x < n; x++) {
            const w1 = Math.sin(x * 0.055 / sc + y * 0.028 / sc + 0.7) * Math.sin(x * 0.025 / sc - 0.5);
            const w2 = Math.sin(x * 0.042 / sc - y * 0.022 / sc + 2.1);
            if (w1 > 0.35) bg[row + x] = mixFast(bg[row + x], aurTeal, Math.min(0.45, (w1 - 0.35) * 0.65 * fade));
            else if (w2 > 0.55) bg[row + x] = mixFast(bg[row + x], aurVio, Math.min(0.32, (w2 - 0.55) * 0.55 * fade));
          }
        }
      }
      // 3. Moonlit disc + gentle cloud wisps
      if (skyK === 'Moonlit') {
        const mx = (g.home ? 0.80 : R.range(0.16, 0.84)) * n, my = n * R.range(0.14, 0.24), mr = Math.max(3, n * 0.044);
        const moonC = hx('#f2f0dc'), moonRim = hx('#c6d4e6');
        for (let y = Math.max(0, Math.floor(my - mr * 2.4)); y < Math.min(horizonY, Math.ceil(my + mr * 2.4)); y++) {
          for (let x = Math.max(0, Math.floor(mx - mr * 2.4)); x < Math.min(n, Math.ceil(mx + mr * 2.4)); x++) {
            const dist = Math.hypot(x + 0.5 - mx, y + 0.5 - my);
            if (dist <= mr) bg[y * n + x] = dist > mr - 1 ? moonRim : moonC;
            else if (dist < mr * 2.2) bg[y * n + x] = mixFast(bg[y * n + x], moonRim, (1 - (dist - mr) / (mr * 1.2)) * 0.24);
          }
        }
      }
      // 4. Low coastal mist for Harbour Fog
      if (skyK === 'Harbour Fog') {
        const mistC = hx('#6a8894'), mTop = Math.round(horizonY - 12 * sc);
        for (let y = Math.max(0, mTop); y < horizonY; y++) {
          const k = (y - mTop) / Math.max(1, horizonY - mTop) * 0.28, row = y * n;
          for (let x = 0; x < n; x++) if (X.dith4(x, y) < k) bg[row + x] = mixFast(bg[row + x], mistC, 0.45);
        }
      }
      // 5. Crisp twinkling stars (positions stored for subtle live twinkle)
      const stars = [];
      const starCount = skyK === 'Harbour Fog' ? 14 : skyK === 'Velvet Dusk' ? 22 : 34;
      for (let k = 0; k < starCount; k++) {
        const sx = R.int(2, n - 3), sy = R.int(2, Math.round(horizonY * 0.72));
        stars.push([sx, sy, R.int(0, 31), R() > 0.65]);
        bg[sy * n + sx] = mixFast(bg[sy * n + sx], hx('#dce6ff'), 0.42);
      }
      // 6. Water base (if harbour / festival bay / boardwalk)
      if (hasWater) {
        drawRampBand(bg, waterY, n, SKIES.water);
        for (let y = waterY; y < n; y++) fgMask.fill(1, y * n, y * n + n);
      }

      // 7. Setting-specific architecture, silhouettes, props & animated festival accents
      const animLights = []; // [x, y, col, phase, reflect]
      const markSolid = (x, y, col) => {
        x |= 0; y |= 0;
        if (x < 0 || y < 0 || x >= n || y >= n) return;
        bg[y * n + x] = col;
        fgMask[y * n + x] = 2;
        if (roofEdge[x] < 0 || y < roofEdge[x]) roofEdge[x] = y;
      };
      const fillBuilding = (x0, w, baseY, h, col, winC, winC2, gabled) => {
        const ix0 = Math.max(0, Math.round(x0)), ix1 = Math.min(n, Math.round(x0 + w));
        const topY = Math.round(baseY - h), mid = (ix0 + ix1) * 0.5;
        for (let x = ix0; x < ix1; x++) {
          const roofDip = gabled ? Math.round(Math.abs(x - mid) * 0.45) : 0;
          const yStart = Math.max(0, topY + roofDip);
          for (let y = yStart; y < Math.min(n, baseY); y++) markSolid(x, y, col);
        }
        // Lit architectural windows
        const wSpX = Math.max(3, Math.round(3.2 * sc)), wSpY = Math.max(3, Math.round(3.8 * sc));
        for (let y = topY + Math.round(3 * sc) + (gabled ? 2 : 0); y < baseY - Math.round(2 * sc); y += wSpY) {
          for (let x = ix0 + Math.max(1, pxSz); x < ix1 - Math.max(1, pxSz); x += wSpX) {
            const hsh = hash2(x * 3, y * 5);
            if (hsh < 0.34 && fgMask[y * n + x] === 2) {
              const wc = hsh < 0.14 ? winC2 : winC;
              bg[y * n + x] = wc;
              if (pxSz === 2 && x + 1 < ix1) bg[y * n + x + 1] = wc;
            }
          }
        }
      };

      if (setting === 'Harbour') {
        // Distant mid-tone skyline ridge behind waterfront
        for (let x = 0; x < n;) {
          const w = R.range(7, 14) * sc, h = R.range(7, 15) * sc;
          fillBuilding(x, w, waterY, h, SKIES.sil2, SKIES.win, SKIES.win2, false);
          x += w + R.range(0, 3) * sc;
        }
        // Foreground waterfront town houses + pitched roofs
        const lhSide = g.home ? 0.84 : (R() < 0.5 ? 0.14 : 0.84);
        const lhX = Math.round(n * lhSide);
        for (let x = 0; x < n;) {
          const w = R.range(6, 12) * sc, h = R.range(5, 11) * sc;
          if (Math.abs(x + w * 0.5 - lhX) > 6 * sc) {
            fillBuilding(x, w, waterY, h, SKIES.sil, SKIES.win, SKIES.win2, R() < 0.45);
          }
          x += w;
        }
        // Stone quay wall & warm quay lanterns
        for (let x = 0; x < n; x++) {
          markSolid(x, waterY - 1, SKIES.sil2);
          if (x % Math.max(9, Math.round(11 * sc)) === 4) animLights.push([x, waterY - 2, SKIES.win, x & 15, true]);
        }
        // Harbour lighthouse / clock tower silhouette with blinking beacon
        const lhW = Math.max(3, Math.round(4 * sc)), lhH = Math.round(18 * sc);
        fillBuilding(lhX - (lhW >> 1), lhW, waterY, lhH, SKIES.sil, SKIES.win, SKIES.win2, true);
        animLights.push([lhX, waterY - lhH - 1, hx('#fff2b4'), 0, true]);
      } else if (setting === 'Rooftops') {
        // Distant hazy skyline behind
        for (let x = 0; x < n;) {
          const w = R.range(8, 16) * sc, h = R.range(16, 28) * sc;
          fillBuilding(x, w, n, h, SKIES.sil2, SKIES.win, SKIES.win2, false);
          x += w + R.range(1, 4) * sc;
        }
        // Foreground stepped townhouses, chimneys & rooftop string lights
        const peaks = [];
        for (let x = 0; x < n;) {
          const w = R.range(10, 18) * sc, h = R.range(11, 20) * sc;
          const gabled = R() < 0.45;
          fillBuilding(x, w, n, h, SKIES.sil, SKIES.win, SKIES.win2, gabled);
          const topY = Math.round(n - h);
          peaks.push([Math.round(x + w * 0.5), topY]);
          // Occasional chimney or rooftop water tank
          if (R() < 0.4) {
            const cx = Math.round(x + w * 0.72), cw = Math.max(2, Math.round(2.5 * sc)), ch = Math.round(4 * sc);
            for (let yy = topY - ch; yy < topY; yy++) for (let xx = cx; xx < cx + cw; xx++) markSolid(xx, yy, SKIES.sil);
          }
          x += w;
        }
        // Warm string-light bunting catenaries draped between rooftops!
        const bulbCols = [hx('#ffd264'), hx('#ff7a62'), hx('#fff0b4')];
        for (let k = 0; k + 1 < peaks.length; k += 2) {
          const [x0, y0] = peaks[k], [x1, y1] = peaks[k + 1];
          const steps = Math.max(5, Math.round((x1 - x0) / (3.2 * sc)));
          for (let s = 1; s < steps; s++) {
            const u = s / steps;
            const bx = Math.round(x0 + (x1 - x0) * u);
            const by = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 3.5 * sc);
            animLights.push([bx, by, bulbCols[s % 3], s * 3, false]);
          }
        }
      } else if (setting === 'Festival Bay') {
        // Distant arch bridge spanning the harbour with warm deck lamps
        const deckY = waterY - Math.round(6 * sc);
        const t1 = Math.round(n * 0.28), t2 = Math.round(n * 0.72), tH = Math.round(14 * sc);
        for (let x = 0; x < n; x++) {
          markSolid(x, deckY, SKIES.sil2);
          markSolid(x, deckY + 1, SKIES.sil2);
          // Graceful cable curve between towers
          const u1 = Math.abs(x - t1) / (n * 0.28), u2 = Math.abs(x - t2) / (n * 0.28);
          const cab = x < t1 ? deckY - Math.round(tH * Math.max(0, 1 - u1 * 1.1)) : x > t2 ? deckY - Math.round(tH * Math.max(0, 1 - u2 * 1.1)) : deckY - Math.round(tH * (0.22 + 0.78 * Math.pow((x - (t1 + t2) * 0.5) / ((t2 - t1) * 0.5), 2)));
          markSolid(x, cab, SKIES.sil2);
          if (x % Math.max(5, Math.round(6 * sc)) === 0) animLights.push([x, deckY - 1, SKIES.win, x & 7, true]);
        }
        // Bridge towers
        for (const tx of [t1, t2]) {
          for (let y = deckY - tH; y < waterY; y++) for (let dx = -1; dx <= 1; dx++) markSolid(tx + dx, y, SKIES.sil);
        }
        // Foreground festival quay piers on both sides with red-gold paper lanterns
        const lCol1 = hx('#ff5c44'), lCol2 = hx('#ffd462');
        for (const [x0, x1] of [[0, Math.round(n * 0.26)], [Math.round(n * 0.74), n]]) {
          for (let x = x0; x < x1; x++) {
            for (let y = waterY - Math.round(3 * sc); y < waterY + Math.round(3 * sc); y++) markSolid(x, y, SKIES.sil);
            if ((x - x0) % Math.max(5, Math.round(6 * sc)) === 2) {
              const ly = waterY - Math.round(6 * sc);
              markSolid(x, ly + 1, SKIES.sil); markSolid(x, ly + 2, SKIES.sil);
              animLights.push([x, ly, ((x >> 2) & 1) ? lCol1 : lCol2, x & 15, true]);
            }
          }
        }
      } else if (setting === 'Castle Hills') {
        // Far misty hills + foreground rolling forest hills
        const ph = R.range(0, 6);
        for (let x = 0; x < n; x++) {
          const farH = Math.round((15 + 6 * Math.sin(x * 0.05 / sc + ph) + 3 * Math.sin(x * 0.13 / sc)) * sc);
          for (let y = n - farH; y < n; y++) markSolid(x, y, SKIES.sil2);
        }
        // Storybook hilltop citadel silhouette (original 3-turret keep) on hill crest
        const keepX = Math.round(n * (R() < 0.5 ? 0.24 : 0.74));
        const baseKeep = n - Math.round(18 * sc);
        for (const [dx, w, h] of [[-7, 4, 11], [-2, 6, 15], [5, 4, 10]]) {
          const tx = keepX + Math.round(dx * sc), tw = Math.max(3, Math.round(w * sc)), th = Math.round(h * sc);
          fillBuilding(tx, tw, baseKeep + 4 * sc, th, SKIES.sil, SKIES.win, SKIES.win2, true);
          // Pointed spire tip
          for (let sy = 0; sy < Math.round(4 * sc); sy++) markSolid(tx + (tw >> 1), baseKeep + 4 * sc - th - sy, SKIES.sil);
        }
        // Foreground forested hill slope + clustered hillside village lights
        for (let x = 0; x < n; x++) {
          const nearH = Math.round((9 + 4.5 * Math.sin(x * 0.065 / sc + ph + 1.8) + (hash2(x, 3) < 0.35 ? 2 : 0)) * sc);
          for (let y = n - nearH; y < n; y++) markSolid(x, y, SKIES.sil);
          if (hash2(x, 19) < 0.18) {
            const vy = n - Math.round(nearH * hash2(x, 23) * 0.72) - 1;
            if (vy < n - 1) animLights.push([x, vy, SKIES.win, x & 15, false]);
          }
        }
      } else {
        // Boardwalk: seaside pier stretching over dark surf + silhouetted observation wheel
        const pierRight = R() < 0.5;
        const p0 = pierRight ? Math.round(n * 0.24) : 0, p1 = pierRight ? n : Math.round(n * 0.76);
        const deckY = waterY - Math.round(5 * sc);
        // Observation wheel silhouette near pier end
        const wx = pierRight ? Math.round(n * 0.76) : Math.round(n * 0.24);
        const wr = Math.round(11 * sc), wy = deckY - wr - Math.round(2 * sc);
        for (let a = 0; a < 36; a++) {
          const ang = (a / 36) * U.TAU;
          const rx = Math.round(wx + Math.cos(ang) * wr), ry = Math.round(wy + Math.sin(ang) * wr);
          markSolid(rx, ry, SKIES.sil);
          if (a % 3 === 0) animLights.push([rx, ry, (a % 6 === 0) ? hx('#ff8a66') : SKIES.win, a, true]);
        }
        // Wheel A-frame supports
        X.line(bgG, wx, wy, wx - Math.round(6 * sc), deckY, SKIES.sil);
        X.line(bgG, wx, wy, wx + Math.round(6 * sc), deckY, SKIES.sil);
        // Pier deck, pilings & warm promenade lamps
        for (let x = p0; x < p1; x++) {
          markSolid(x, deckY, SKIES.sil);
          markSolid(x, deckY + 1, SKIES.sil2);
          if ((x - p0) % Math.max(7, Math.round(8 * sc)) === 0) {
            for (let y = deckY + 2; y < Math.min(n, waterY + Math.round(6 * sc)); y++) markSolid(x, y, SKIES.sil);
            animLights.push([x, deckY - Math.round(3 * sc), SKIES.win, x & 15, true]);
          }
        }
      }

      // Sky Lanterns (rare chase display trait!)
      const lanterns = dispK === 'Sky Lanterns' ? Array.from({ length: 9 }, (_, k) => ({
        x: R.range(0.08, 0.92) * n, y: R.range(0.18, 0.72) * n,
        sp: R.range(0.10, 0.20) * sc, ph: R.range(0, U.TAU),
      })) : [];

      const shMap = {
        Mixed: ['peony', 'double', 'ring', 'willow', 'palm', 'chrys'],
        Chrysanthemum: ['chrys', 'chrys', 'double', 'peony'],
        'Rings & Halos': ['ring', 'ring', 'double', 'ring'],
        'Weeping Willows': ['willow', 'willow', 'palm', 'willow'],
        'Sky Lanterns': ['peony', 'willow', 'double', 'ring'],
      }[dispK];

      const haloBig = makeStencil(12 * sc), haloSmall = makeStencil(6 * sc);
      const waveOff = new Int8Array(n);
      for (let y = 0; y < n; y++) waveOff[y] = Math.round(Math.sin(y * 1.15) * 1.8 * sc);

      const eng = makePyroEngine(R, SHOWS, CORE_RGB, TRAIL_RGB, shMap, horizonY - 1, {
        minBurstY: 0.14, maxBurstY: 0.48, maxSparks: 480,
      });

      // Pre-warm so frame 0 opens with a vivid bloom + rising rocket!
      for (let k = 0; k < 38; k++) eng.step(0.11);
      if (eng.sparks.length < 40) {
        eng.burstShell(n * 0.52, n * 0.30, SHOWS[0], SHOWS[1], shMap[0], R, false);
        for (let k = 0; k < 6; k++) eng.step(0.05);
      }

      let lpx = null, lpy = null;
      return (t, dt, f) => {
        // Immediate tap interactions: sky tap launches fast rocket + pop; skyline tap ignites fountain
        for (const tap of inp.taps()) {
          const tx = Math.max(3, Math.min(n - 4, tap.x * n));
          const ty = Math.max(3, Math.min(n - 4, tap.y * n));
          const ci = g.alt.int(0, SHOWS.length - 1), ci2 = (ci + 1) % SHOWS.length;
          if (ty >= horizonY - 4 * sc) {
            eng.addFountain(tx, horizonY - 1, SHOWS[ci], SHOWS[ci2]);
          } else {
            eng.launch(tx, ty, SHOWS[ci], SHOWS[ci2], shMap[g.alt.int(0, shMap.length - 1)], true, true);
            eng.popAt(tx, ty, SHOWS[ci], SHOWS[ci2], g.alt);
          }
        }
        // Hold / drag interaction: handheld sizzling sparkler wand!
        if (inp.down && inp.inside) {
          const px = inp.x * n, py = inp.y * n;
          const vx = lpx !== null ? Math.max(-3.5, Math.min(3.5, px - lpx)) : 0;
          const vy = lpy !== null ? Math.max(-3.5, Math.min(3.5, py - lpy)) : 0;
          eng.addSparkler(px, py, vx, vy, SHOWS[0], SHOWS[1], g.alt);
          lpx = px; lpy = py;
        } else { lpx = null; lpy = null; }
        // Audio reactivity preserved
        if (inp.listening) {
          const claps = Math.min(3, inp.beats());
          for (let k = 0; k < claps; k++) {
            const ci = g.alt.int(0, SHOWS.length - 1), ci2 = (ci + 1) % SHOWS.length;
            eng.launch(g.alt.range(0.16, 0.84) * n, g.alt.range(0.16, 0.46) * n, SHOWS[ci], SHOWS[ci2], shMap[g.alt.int(0, shMap.length - 1)], true, false);
          }
          if (eng.rockets.length < 10 && g.alt() < inp.level * 0.1) {
            const ci = g.alt.int(0, SHOWS.length - 1);
            eng.launch(g.alt.range(0.16, 0.84) * n, g.alt.range(0.18, 0.48) * n, SHOWS[ci], SHOWS[(ci + 1) % SHOWS.length], shMap[0], true, false);
          }
        }

        eng.step(0.095);
        d.set(bg);

        // Twinkling stars
        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          if (((f + st[2]) & 15) < 4) {
            const idx = st[1] * n + st[0];
            if (fgMask[idx] === 0) addPx(idx, st[3] ? 95 : 55, st[3] ? 105 : 65, st[3] ? 135 : 90);
          }
        }
        // Floating warm sky lanterns (chase trait)
        if (lanterns.length) {
          const lanGlow = hx('#ff9a3c'), lanCore = hx('#fff0b6');
          for (let i = 0; i < lanterns.length; i++) {
            const ln = lanterns[i];
            ln.y -= ln.sp;
            if (ln.y < -4) ln.y = horizonY - 3;
            const lx = (ln.x + Math.sin(t * 0.9 + ln.ph) * 2.2 * sc) | 0, ly = ln.y | 0;
            if (lx > 1 && lx < n - 2 && ly > 1 && ly < horizonY) {
              drawBlockSet(lx, ly, pxSz, lanCore, fgMask, 0);
              drawBlockAdd(lx - pxSz, ly, 1, 120, 62, 18, fgMask, 0);
              drawBlockAdd(lx + pxSz, ly, 1, 120, 62, 18, fgMask, 0);
              drawBlockAdd(lx, ly - pxSz, 1, 145, 72, 22, fgMask, 0);
              if (hasWater) {
                const ry = waterY + (((waterY - ly) * 0.45) | 0);
                if (ry < n && fgMask[ry * n + lx] === 1) d[ry * n + lx] = mixFast(d[ry * n + lx], lanGlow, 0.35);
              }
            }
          }
        }

        // Soft burst flash halos in sky (toned crisp so young bursts read as stars, not white blobs)
        const fogBoost = skyK === 'Harbour Fog' ? 0.44 : 0.24;
        for (const fl of eng.flashes) {
          drawHalo(fl.x, fl.y, fl.shape === 'sparkler' ? haloSmall : haloBig, fl.c, fl.life * fogBoost, fgMask, 0);
        }

        // Climbing rockets with bright golden head & ember tail
        for (const r of eng.rockets) {
          drawBlockAdd(r.x, r.y, pxSz, 255, 244, 210, fgMask, 0);
          drawBlockAdd(r.px, r.py, pxSz, 210, 162, 92, fgMask, 0);
          drawBlockAdd(r.px2, r.py2, 1, 130, 86, 44, fgMask, 0);
          if (hasWater && r.y < waterY) {
            const ry = waterY + (((waterY - r.y) * 0.5) | 0);
            const rx = (r.x + waveOff[(ry + f) % n]) | 0;
            if (ry >= waterY && ry < n && rx >= 0 && rx < n && fgMask[ry * n + rx] === 1) addPx(ry * n + rx, 95, 75, 42);
          }
        }

        // Active sparks + crisp 3-step glowing trails + broken water reflections
        for (const s of eng.sparks) {
          // Strobe shimmer on chrysanthemum / sparkler sparks in late life
          if (s.kind === 3 && s.life < 0.42 && (((f + s.seed) & 3) === 0)) continue;
          const k = Math.min(1.0, s.life * 1.85);
          const hot = s.life > 0.84;
          const r = hot ? Math.min(255, s.c[0] + 45) : (s.c[0] * k) | 0;
          const gr = hot ? Math.min(255, s.c[1] + 42) : (s.c[1] * k) | 0;
          const b = hot ? Math.min(255, s.c[2] + 38) : (s.c[2] * k) | 0;
          drawBlockAdd(s.x, s.y, pxSz, r, gr, b, fgMask, 0);
          drawBlockAdd(s.px, s.py, pxSz, (r * 0.65) | 0, (gr * 0.65) | 0, (b * 0.65) | 0, fgMask, 0);
          drawBlockAdd(s.px2, s.py2, pxSz, (r * 0.38) | 0, (gr * 0.38) | 0, (b * 0.38) | 0, fgMask, 0);
          drawBlockAdd(s.px3, s.py3, 1, (r * 0.20) | 0, (gr * 0.20) | 0, (b * 0.20) | 0, fgMask, 0);

          // Mirror burst sparks onto harbour / bay / boardwalk water
          if (hasWater && s.y < waterY && s.life > 0.2) {
            const ry = waterY + (((waterY - s.y) * 0.46) | 0);
            if (ry >= waterY && ry < n) {
              const rx = (s.x + waveOff[(ry + f) % n]) | 0;
              if (rx >= 0 && rx < n - 1) {
                const ri = ry * n + rx;
                const rk = ((ry - waterY) & 1) ? 0.30 : 0.52;
                if (fgMask[ri] === 1) addPx(ri, (r * rk) | 0, (gr * rk) | 0, (b * rk) | 0);
                if (fgMask[ri + 1] === 1) addPx(ri + 1, (r * rk * 0.6) | 0, (gr * rk * 0.6) | 0, (b * rk * 0.6) | 0);
              }
            }
          }
        }

        // Animated skyline/festival/pier/wheel lights + subtle water shimmer
        for (let i = 0; i < animLights.length; i++) {
          const al = animLights[i];
          const pulse = ((f + al[3]) & 15) < 12;
          const col = pulse ? al[2] : mixFast(al[2], SKIES.sil, 0.35);
          drawBlockSet(al[0], al[1], pxSz, col, null, 0);
          if (hasWater && al[4] && pulse) {
            for (let k = 1; k <= 3; k++) {
              const ry = waterY + k * Math.max(2, pxSz + 1);
              const rx = al[0] + (((f + k) & 1) ? 0 : 1);
              if (ry < n && rx >= 0 && rx < n && fgMask[ry * n + rx] === 1) {
                d[ry * n + rx] = mixFast(d[ry * n + rx], col, 0.48 - k * 0.12);
              }
            }
          }
        }

        // Dynamic roofline rim-lighting from active firework bursts (only n pixels!)
        if (eng.flashes.length > 0) {
          for (let x = 0; x < n; x++) {
            const ry = roofEdge[x];
            if (ry < 0) continue;
            let lr = 0, lg = 0, lb = 0;
            for (let k = 0; k < eng.flashes.length; k++) {
              const fl = eng.flashes[k];
              const dx = x - fl.x, dy = ry - fl.y;
              const dist2 = dx * dx + dy * dy + 120 * sc * sc;
              const fall = (fl.life * 950 * sc * sc) / dist2;
              if (fall > 0.04) { lr += fl.c[0] * fall; lg += fl.c[1] * fall; lb += fl.c[2] * fall; }
            }
            if (lr + lg + lb > 14) {
              addPx(ry * n + x, Math.min(180, lr | 0), Math.min(180, lg | 0), Math.min(180, lb | 0));
            }
          }
        }

        // Extra shown-only diversity traits: Accent & Festival
        if (accentK === 'Rose Halo' || accentK === 'Teal Rim') {
          const ar = accentK === 'Rose Halo' ? 48 : 14, ag = accentK === 'Rose Halo' ? 14 : 44, ab = accentK === 'Rose Halo' ? 28 : 54;
          for (let x = 0; x < n; x++) {
            const ry = roofEdge[x];
            if (ry >= 2 && ry < n) {
              addPx((ry - 1) * n + x, ar, ag, ab);
              addPx((ry - 2) * n + x, ar >> 1, ag >> 1, ab >> 1);
            }
          }
        } else if (accentK === 'Crossette Stars') {
          for (let k = 0; k < eng.flashes.length; k++) {
            const fl = eng.flashes[k];
            if (fl.life < 0.35) continue;
            const fx = fl.x | 0, fy = fl.y | 0, arm = Math.max(3, Math.round(5 * sc * fl.life));
            for (let j = -arm; j <= arm; j++) {
              const fade = 1 - Math.abs(j) / (arm + 1);
              drawBlockAdd(fx + j, fy, pxSz, (220 * fade) | 0, (205 * fade) | 0, (175 * fade) | 0, fgMask, 0);
              drawBlockAdd(fx, fy + j, pxSz, (220 * fade) | 0, (205 * fade) | 0, (175 * fade) | 0, fgMask, 0);
            }
          }
        } else if (accentK === 'Glitter Dust') {
          for (let i = 0; i < eng.sparks.length; i += 3) {
            const sp = eng.sparks[i];
            if (sp.life > 0.15 && sp.life < 0.55 && ((f + sp.seed) & 3) === 0) {
              drawBlockAdd(sp.px2, sp.py2, pxSz, 175, 165, 130, fgMask, 0);
            }
          }
        }

        if (festK === 'Spotlights') {
          const beams = [[n * 0.18, 0.28, 0.7], [n * 0.82, -0.26, 2.4]];
          for (let bi = 0; bi < beams.length; bi++) {
            const bx0 = beams[bi][0], ang = beams[bi][1] + Math.sin(t * 0.8 + beams[bi][2]) * 0.24;
            const dx = Math.sin(ang), dy = -Math.cos(ang);
            const steps = Math.round(horizonY * 0.92);
            for (let k = 3; k < steps; k += Math.max(1, pxSz)) {
              const px = (bx0 + dx * k) | 0, py = (horizonY - 2 + dy * k) | 0;
              const hw = Math.max(1, ((k * 0.06) | 0) + 1);
              const att = Math.max(0.18, 1 - k / steps);
              const br = (28 * att) | 0, bgc = (32 * att) | 0, bb = (44 * att) | 0;
              for (let ox = -hw; ox <= hw; ox++) {
                const xx = px + ox;
                if (xx >= 0 && xx < n && py >= 0 && py < horizonY && fgMask[py * n + xx] === 0) addPx(py * n + xx, br, bgc, bb);
              }
            }
          }
        } else if (festK === 'Bunting Flags') {
          const flCols = [hx('#ff6068'), hx('#ffd862'), hx('#68d8ff'), hx('#ff9a52')];
          const span = Math.round(n * 0.34);
          for (let side = 0; side < 2; side++) {
            for (let s = 2; s < span; s += Math.max(3, Math.round(4 * sc))) {
              const u = s / span;
              const bx = side === 0 ? s : n - 1 - s;
              const by = Math.round((2 + Math.sin(u * Math.PI * 0.85) * 8 + Math.sin(t * 2.5 + u * 5) * 0.8) * sc);
              const col = flCols[(s + side) & 3];
              drawBlockSet(bx, by, pxSz, col, null, 0);
              drawBlockSet(bx, by + pxSz, pxSz, col, null, 0);
            }
          }
        } else if (festK === 'Ember Drift') {
          for (let i = 0; i < fwExtra.embers.length; i++) {
            const em = fwExtra.embers[i];
            const ey = (em.y - ((t * 5 * em.sp + em.ph * 8) % (horizonY * 0.55))) | 0;
            const ex = (em.x + Math.sin(t * 1.4 + em.ph) * 2.5 * sc) | 0;
            if (ex >= 1 && ex < n - 1 && ey >= 2 && ey < horizonY) {
              const glow = ((f + i * 3) & 7) < 5 ? 1 : 0.45;
              drawBlockAdd(ex, ey, pxSz, (220 * glow) | 0, (148 * glow) | 0, (46 * glow) | 0, fgMask, 0);
            }
          }
        } else if (festK === 'Crescent Moon') {
          const mx = Math.round(n * (skyK === 'Moonlit' ? 0.18 : fwExtra.moonSide));
          const my = Math.round(n * 0.15), mr = Math.max(3, Math.round(4.4 * sc));
          const mCol = hx('#fff0b8'), mRim = hx('#d6b86e');
          for (let dy = -mr; dy <= mr; dy++) for (let dx = -mr; dx <= mr; dx++) {
            const d1 = Math.hypot(dx, dy), d2 = Math.hypot(dx - mr * 0.55, dy + mr * 0.18);
            if (d1 <= mr && d2 > mr * 0.82) {
              const px = mx + dx, py = my + dy;
              if (px >= 0 && px < n && py >= 0 && py < horizonY && fgMask[py * n + px] === 0) d[py * n + px] = d1 > mr - 1 ? mRim : mCol;
            }
          }
          // Accompanying twilight star
          const sx = mx + mr + Math.round(3 * sc), sy = my - Math.round(1.5 * sc);
          if (((f >> 1) & 3) !== 0) drawBlockSet(sx, sy, pxSz, hx('#fff8de'), fgMask, 0);
        }

        // Rare Find Tier 1: Heart Burst (glowing rose-gold heart firework blooming + pulsing in sky!)
        if (rf.tier === 1 && fwRare) {
          const cyc = ((f + fwRare.phase) % 28) / 28;
          const expand = cyc < 0.25 ? (0.45 + cyc * 2.2) : (1.0 + (cyc - 0.25) * 0.28);
          const fade = cyc < 0.72 ? 1.0 : Math.max(0.28, 1 - (cyc - 0.72) / 0.28 * 0.72);
          const rad = 8.5 * sc * expand;
          const cx = fwRare.hx, cy = fwRare.hy + cyc * 3.5 * sc;
          const pts = 26;
          for (let i = 0; i < pts; i++) {
            const a = (i / pts) * U.TAU;
            const hxP = 16 * Math.pow(Math.sin(a), 3) / 16;
            const hyP = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
            const px = cx + hxP * rad, py = cy + hyP * rad;
            const spark = ((i + f) & 3) === 0;
            const rr = ((spark ? 255 : 250) * fade) | 0;
            const gg = ((spark ? 235 : 96) * fade) | 0;
            const bb = ((spark ? 185 : 138) * fade) | 0;
            drawBlockAdd(px, py, pxSz, rr, gg, bb, fgMask, 0);
            drawBlockAdd(px - hxP * sc, py - hyP * sc, 1, rr >> 1, gg >> 1, bb >> 1, fgMask, 0);
            if (hasWater && py < waterY) {
              const ry = waterY + (((waterY - py) * 0.46) | 0);
              const rx = (px + waveOff[(ry + f) % n]) | 0;
              if (ry >= waterY && ry < n && rx >= 0 && rx < n && fgMask[ry * n + rx] === 1) addPx(ry * n + rx, rr >> 1, gg >> 1, bb >> 1);
            }
          }
          // Golden sparkle core at heart center
          drawBlockAdd(cx, cy, pxSz, (240 * fade) | 0, (195 * fade) | 0, (125 * fade) | 0, fgMask, 0);
        }

        // Rare Find Tier 2: Secret Curious UFO (retro saucer gliding across night sky watching the show!)
        if (rf.tier === 2 && fwRare) {
          const ux = ((fwRare.x0 + fwRare.dir * t * 4.2 * sc) % (n + 16 * sc) + (n + 16 * sc)) % (n + 16 * sc) - 8 * sc;
          const uy = fwRare.y0 + Math.sin(t * 2.4 + fwRare.ph) * 2.2 * sc;
          const ix = ux | 0, iy = uy | 0, ps = pxSz;
          const hullDk = hx('#425270'), hullMd = hx('#98aec8'), hullHi = hx('#e4f0ff');
          const domeC = hx('#ffd978'), domeHi = hx('#fff7d4');
          const rimCols = [hx('#ff6278'), hx('#ffd85c'), hx('#5ce6ff')];
          // Soft translucent cyan hover beam beneath saucer
          for (let k = 2; k <= 7; k++) {
            const bw = (k >> 1) + 1;
            for (let ox = -bw; ox <= bw; ox++) {
              const bx = ix + ox * ps, by = iy + k * ps;
              if (bx >= 0 && bx < n && by >= 0 && by < horizonY && fgMask[by * n + bx] === 0) {
                addPx(by * n + bx, 26, 62, 78);
              }
            }
          }
          // Glowing cockpit dome
          for (let ox = -2; ox <= 2; ox++) drawBlockSet(ix + ox * ps, iy - ps, ps, ox === -1 ? domeHi : domeC, fgMask, 0);
          for (let ox = -1; ox <= 1; ox++) drawBlockSet(ix + ox * ps, iy - 2 * ps, ps, domeHi, fgMask, 0);
          // Classic curved silver saucer rim + underbelly
          for (let ox = -4; ox <= 4; ox++) drawBlockSet(ix + ox * ps, iy, ps, Math.abs(ox) <= 2 ? hullHi : hullMd, fgMask, 0);
          for (let ox = -3; ox <= 3; ox++) drawBlockSet(ix + ox * ps, iy + ps, ps, hullDk, fgMask, 0);
          // Rotating coloured lights along saucer equator
          for (let li = -3; li <= 3; li += 2) {
            const lc = rimCols[(((li + 3) >> 1) + (f >> 1)) % 3];
            drawBlockSet(ix + li * ps, iy, ps, lc, fgMask, 0);
          }
        }
      };
    },
  });

  P.addPixel({
    name: 'Jelly', fam: 'Physics', sizes: [80, 100], fps: 12,
    interactive: 'Click to drop a jelly where you point.',
    listens: 'The jellies hop at every clap.',
    recipe: 'Soft bodies made of a ring of weights, springs and the pressure inside, dropped onto shelves: they squash, wobble, slide off and fall again.',
    make(R, U, g) {
      const { n } = g;
      // the original palette on the opening variation and at least half the rolls; a curated scheme otherwise
      if (g.home || g.alt() < 0.5) {
        const inks = X.VG.inksN(R, 4, 0.5), shelves = Array.from({ length: 3 }, (_, k) => ({ x: R.range(0, 0.6) * n, y: (0.35 + k * 0.2) * n, w: R.range(0.3, 0.45) * n, tilt: R.range(-0.18, 0.18) }));
        g.trait('Palette', inks.name);
        return jelly(inks, shelves, X.shade(inks[3 % inks.length], 0.1), [0xffd0d0d0, 0xff9a9a9a, 0xff5a5a5a]);
      }
      const sc = X.PIX.scheme(R), inks = sc.ramps.map(r => r[1]), shelves = Array.from({ length: R.int(2, 4) }, (_, k) => ({ x: R.range(0, 0.6) * n, y: (0.3 + k * 0.18) * n, w: R.range(0.3, 0.45) * n, tilt: R.range(-0.18, 0.18) }));
      const sr = sc.ramps[sc.ramps.length - 1];
      g.trait('Palette', sc.name);
      return jelly(inks, shelves, sc.ground[0], [sr[2], sr[1], sr[0]]);
      function jelly(inks, shelves, bg, shelfC) {
        const { d } = g, K = 16, inp = g.input, VG = X.VG;
        g.trait('Grid', n);
        // how many jellies, how big, and how the shelves are hung (as rolled, a staircase or a funnel)
        const count = VG.pick(g, 'Jellies', 3, [3, 3, 4, 5]), size = VG.pick(g, 'Size', 'Medium', ['Medium', 'Medium', 'Big', 'Small']), SZ = size === 'Big' ? 1.3 : size === 'Small' ? 0.7 : 1;
        const hang = VG.pick(g, 'Shelves', 'Staggered', ['Staggered', 'Staggered', 'Staircase', 'Funnel']);
        if (hang === 'Staircase') shelves.forEach((s, k) => { s.x = n * (0.05 + k * 0.55 / shelves.length); s.y = n * (0.3 + k * 0.6 / shelves.length); s.w = n * 0.32; s.tilt = 0.12; });
        else if (hang === 'Funnel') shelves.forEach((s, k) => { const left = k % 2 === 0; s.w = n * 0.38; s.x = left ? n * 0.02 : n * 0.6; s.y = n * (0.32 + Math.floor(k / 2) * 0.3); s.tilt = left ? 0.2 : -0.2; });
        g.trait('Shelves', hang === 'Staggered' ? shelves.length + ' shelves' : hang);
        const make = k => { const r = n * R.range(0.06, 0.1) * SZ, cx = R.range(0.2, 0.8) * n, cy = -r * 2 - k * n * 0.4; return { r, pts: Array.from({ length: K }, (_, i) => { const a = i / K * U.TAU; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, px: cx + Math.cos(a) * r, py: cy + Math.sin(a) * r }; }), c: inks[k % inks.length], cx: cx, cy: cy }; };
        const bodies = Array.from({ length: count }, (_, k) => make(k));
        const area = b => { let s = 0; for (let i = 0; i < K; i++) { const a = b.pts[i], c = b.pts[(i + 1) % K]; s += a.x * c.y - c.x * a.y; } return s / 2; };
        const centre = b => { let cx = 0, cy = 0; for (const p of b.pts) { cx += p.x / K; cy += p.y / K; } b.cx = cx; b.cy = cy; };
        // a click drops the oldest jelly back in where the viewer points
        const drop = (px, py) => { const b = bodies.shift(); b.pts.forEach((p, i) => { const a = i / K * U.TAU; p.x = p.px = px + Math.cos(a) * b.r; p.y = p.py = py + Math.sin(a) * b.r; }); bodies.push(b); };
        const sim = () => {
          for (const b of bodies) centre(b);
          for (const b of bodies) {
            for (const p of b.pts) { const vx = (p.x - p.px) * 0.99, vy = (p.y - p.py) * 0.99 + 0.08; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy; }
            for (let it = 0; it < 6; it++) {
              const seg = 2 * b.r * Math.sin(Math.PI / K), A0 = Math.PI * b.r * b.r, A = area(b), press = (A0 - Math.abs(A)) / A0 * 0.5;
              for (let i = 0; i < K; i++) {
                const a = b.pts[i], c = b.pts[(i + 1) % K], dx = c.x - a.x, dy = c.y - a.y, l = Math.hypot(dx, dy) || 1, k = (l - seg) / l * 0.5;
                a.x += dx * k; a.y += dy * k; c.x -= dx * k; c.y -= dy * k;
                a.x += dy / l * press * b.r * 0.1; a.y -= dx / l * press * b.r * 0.1;
              }
              // weak springs across the middle keep a jelly from folding inside out or twisting into a knot
              for (let i = 0; i < K / 2; i++) {
                const a = b.pts[i], c = b.pts[i + K / 2], dx = c.x - a.x, dy = c.y - a.y, l = Math.hypot(dx, dy) || 1, k = (l - 2 * b.r) / l * 0.03;
                a.x += dx * k; a.y += dy * k; c.x -= dx * k; c.y -= dy * k;
              }
              for (const p of b.pts) {
                if (p.x < 1) p.x = 1; if (p.x > n - 2) p.x = n - 2;
                for (const s of shelves) { const sy = s.y + (p.x - s.x) * s.tilt; if (p.x > s.x && p.x < s.x + s.w && p.y > sy - 1 && p.py <= sy + 1) { p.y = sy - 1; p.px += (p.x - p.px) * 0.3; } }
                // jellies are solid to each other: a point inside another body is pushed back to its skin
                for (const o of bodies) {
                  if (o === b) continue;
                  const dx = p.x - o.cx, dy = p.y - o.cy, rr = o.r * 0.92, q = dx * dx + dy * dy;
                  if (q < rr * rr && q > 1e-6) { const l = Math.sqrt(q), k = (rr - l) / l * 0.5; p.x += dx * k; p.y += dy * k; }
                }
              }
            }
            if (b.pts.every(p => p.y > n + 4)) Object.assign(b, make(0));
          }
        };
        // the first jelly has already landed when the piece opens
        for (let k = 0; k < 40; k++) sim();
        return () => {
          for (const tap of inp.taps()) drop(tap.x * n, tap.y * n);
          // a clap: every jelly springs up, its base pushed hardest, so it squashes and stretches as it leaves
          if (inp.listening && inp.beats()) for (const b of bodies) { centre(b); if (b.cy < n * 0.25) continue; for (const p of b.pts) p.py += (0.38 + (p.y > b.cy ? 0.22 : 0)) * n / 100; }
          sim();
          d.fill(bg);
          for (const s of shelves) { X.line(g, s.x, s.y, s.x + s.w, s.y + s.w * s.tilt, shelfC[1]); X.line(g, s.x, s.y - 1, s.x + s.w, s.y - 1 + s.w * s.tilt, shelfC[0]); X.line(g, s.x, s.y + 1, s.x + s.w, s.y + 1 + s.w * s.tilt, shelfC[2]); }
          for (const b of bodies) {
            const pts = b.pts.flatMap(p => [p.x, p.y]);
            let cx = 0, cy = 0; for (const p of b.pts) { cx += p.x / K; cy += p.y / K; }
            X.poly(g, pts, (x, y) => (Math.hypot(x - (cx - b.r * 0.35), y - (cy - b.r * 0.35)) < b.r * 0.22 ? X.mixPk(b.c, WHITE, 0.6) : y > cy + b.r * 0.3 ? X.shade(b.c, 0.7) : b.c));
            for (let i = 0; i < K; i++) X.line(g, b.pts[i].x, b.pts[i].y, b.pts[(i + 1) % K].x, b.pts[(i + 1) % K].y, X.shade(b.c, 0.4));
          }
        };
      }
    },
  });
})();

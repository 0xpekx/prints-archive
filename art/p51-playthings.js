// Daily issue: from collections-replacements/lab/public/js/p51-playthings.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Playthings: small desk toys and treasures, drawn big in chunky cells, each one moving and each one
// answering a tap or drag. Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Shelf Treasures' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const roll = (g, R, home, opts) => { const v = R.pick(opts); return g.home ? home : v; };
  const wroll = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const ramp = s => s.trim().split(/\s+/).map(hx);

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

  const LAMP = hx('#ffd9a0');
  // Rooms the toys stand in: wall, wall pattern, table top, table lip, table shade, ink.
  const ROOMS = {
    Plum: ramp('#2a2240 #241d37 #6e4532 #93603f #4a2d22 #110c18'),
    Navy: ramp('#1a2238 #161d31 #6a4a3a #8c6649 #45302a #0a0d16'),
    Teal: ramp('#173136 #13292e #866648 #a8865e #57422f #08130f'),
    Wine: ramp('#391d2a #301824 #4a3a48 #6a5566 #2c2230 #12080c'),
  };

  function makeTableBg(n, rm, ty, style, seed) {
    const bg = { n, d: new Uint32Array(n * n) };
    if (style === 'Window') {
      // Looking out a frost-edged window at a dusk/night sky; pale painted sill below ty
      const sky = ramp('#121a34 #1c284a #2c3a62 #4a4c78');
      const sill = ramp('#98a6ba #becae0 #6e7b92');
      for (let y = 0; y < ty; y++) {
        const v = y / Math.max(1, ty), b = Math.min(3, Math.floor(v * 4 + (X.dith4(y, seed) - 0.5) * 0.4));
        for (let x = 0; x < n; x++) bg.d[y * n + x] = sky[b];
      }
      // Subtle twinkling distant stars outside the window
      for (let k = 0; k < 14; k++) {
        const sx = Math.floor(K.hash(k, seed, 1) * (n - 4)) + 2, sy = Math.floor(K.hash(k, seed, 2) * (ty - 6)) + 2;
        bg.d[sy * n + sx] = k % 3 === 0 ? hx('#ffe9b8') : hx('#b8ccf0');
      }
      // Window mullions (frame bars)
      const frameC = hx('#242c44'), frameHi = hx('#424e70');
      rect(bg, 0, 0, 3, ty, frameC); rect(bg, n - 3, 0, 3, ty, frameC); rect(bg, 0, 0, n, 2, frameC);
      rect(bg, 3, 2, 1, ty - 2, frameHi); rect(bg, n - 4, 2, 1, ty - 2, frameHi);
      const barY = Math.round(ty * 0.46);
      rect(bg, 0, barY, n, 2, frameC); rect(bg, 3, barY - 1, n - 6, 1, frameHi);
      // Frost corners on the pane (clean diagonal frost tufts in corners)
      for (let y = 2; y < ty; y++) for (let x = 3; x < n - 3; x++) {
        const c1 = (x - 3) + (y - 2), c2 = (n - 4 - x) + (y - 2), c3 = (x - 3) + (ty - 1 - y), c4 = (n - 4 - x) + (ty - 1 - y);
        const cd = Math.min(c1, c2, c3, c4);
        if (cd < 5 && (cd < 2 || ((x + y) & 1))) bg.d[y * n + x] = mix(bg.d[y * n + x], hx('#d8e8ff'), 0.55);
      }
      // Pale sill
      for (let x = 0; x < n; x++) bg.d[ty * n + x] = sill[1];
      for (let y = ty + 1; y < n; y++) for (let x = 0; x < n; x++) {
        bg.d[y * n + x] = y > ty + (n - ty) * 0.65 ? sill[2] : sill[0];
      }
      return bg;
    }
    if (style === 'Shelf') {
      // Cozy wooden bookshelf behind the globe with rows of vertical book spines
      const backC = hx('#1a141c'), wood = ramp('#5e3a26 #7c4f34 #9e6b48 #3e2518');
      for (let y = 0; y < ty; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = backC;
      const shelfY = Math.round(ty * 0.48);
      const bookCols = [hx('#7c2c34'), hx('#2d4a66'), hx('#8c6632'), hx('#345a44'), hx('#5a385c'), hx('#9a4e30')];
      for (const [yBot, rowS] of [[shelfY - 2, 1], [ty, 2]]) {
        let bx = 1;
        while (bx < n - 2) {
          const bw = 3 + Math.floor(K.hash(bx, rowS, seed) * 3);
          const bh = Math.round(ty * (0.28 + K.hash(bx, rowS + 7, seed) * 0.16));
          if (K.hash(bx, rowS + 19, seed) > 0.15) {
            const col = bookCols[Math.floor(K.hash(bx, rowS + 3, seed) * bookCols.length)];
            const yTop = Math.max(0, yBot - bh);
            rect(bg, bx, yTop, Math.min(bw, n - 1 - bx), yBot - yTop, col);
            rect(bg, bx, yTop, 1, yBot - yTop, mix(col, LAMP, 0.2));
            if (bw >= 4) rect(bg, bx + bw - 1, yTop, 1, yBot - yTop, shade(col, 0.65));
            // Gold spine band
            if (yBot - yTop > 6) rect(bg, bx + 1, yTop + 3, Math.max(1, bw - 2), 1, hx('#cfa452'));
          }
          bx += bw + 1;
        }
      }
      rect(bg, 0, shelfY - 2, n, 2, wood[1]); rect(bg, 0, shelfY - 2, n, 1, wood[2]);
      K.glow(bg, n * 0.1, n * 0.08, n * 0.72, LAMP, 5, 0.16);
      for (let x = 0; x < n; x++) bg.d[ty * n + x] = mix(wood[2], LAMP, 0.22 * (1 - x / n));
      for (let y = ty + 1; y < n; y++) for (let x = 0; x < n; x++) {
        const grain = K.hash(x >> 3, y, 7) < 0.2;
        let c = y > ty + (n - ty) * 0.65 ? wood[3] : wood[0];
        bg.d[y * n + x] = grain ? shade(c, 0.86) : c;
      }
      return bg;
    }
    if (style === 'Mantel') {
      // Brick/stone fireplace mantel with warm ember light rising from bottom-left
      const brk = ramp('#3a2024 #4c2a2e #26141a'), stone = ramp('#62565c #82747a #42383e');
      for (let y = 0; y < ty; y++) {
        const row = (y / 4) | 0, off = (row & 1) * 4;
        for (let x = 0; x < n; x++) {
          const mortar = (y % 4 === 0) || ((x + off) % 8 === 0);
          bg.d[y * n + x] = mortar ? brk[2] : K.hash((x + off) >> 3, row, seed) < 0.45 ? brk[1] : brk[0];
        }
      }
      K.glow(bg, n * 0.12, ty * 0.92, n * 0.78, hx('#ff9448'), 5, 0.28);
      for (let x = 0; x < n; x++) bg.d[ty * n + x] = mix(stone[1], hx('#ffba72'), 0.3 * (1 - x / n));
      for (let y = ty + 1; y < n; y++) for (let x = 0; x < n; x++) {
        const c = y > ty + (n - ty) * 0.6 ? stone[2] : stone[0];
        bg.d[y * n + x] = K.hash(x, y, 13) < 0.14 ? shade(c, 0.9) : c;
      }
      return bg;
    }
    if (style === 'Attic') {
      // Slanted timber rafters and diagonal warm sunbeam
      const wall = ramp('#1b2a32 #152128 #243842'), plank = ramp('#7c5c3e #9c7a56 #523b28');
      for (let y = 0; y < ty; y++) for (let x = 0; x < n; x++) {
        const panel = x % 7 === 0;
        let c = panel ? wall[1] : wall[0];
        const beam = (x - y * 0.65);
        if (beam > 4 && beam < 20) c = mix(c, hx('#ffd89a'), 0.18);
        bg.d[y * n + x] = c;
      }
      // Diagonal roof beam top-right
      for (let y = 0; y < 14; y++) for (let x = n - 18 + y; x < n; x++) if (x >= 0) bg.d[y * n + x] = hx('#3a281e');
      for (let x = 0; x < n; x++) bg.d[ty * n + x] = mix(plank[1], LAMP, 0.28 * (1 - x / n));
      for (let y = ty + 1; y < n; y++) for (let x = 0; x < n; x++) {
        const c = y > ty + (n - ty) * 0.6 ? plank[2] : plank[0];
        bg.d[y * n + x] = (x % 12 === 0) ? shade(c, 0.8) : c;
      }
      return bg;
    }
    // Default 'Study': classic warm lamp-lit room with wallpaper and wood table
    const stripes = (seed & 1) === 1;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y < ty ? (stripes && x % 6 === 0 ? rm[1] : rm[0]) : rm[2];
    K.glow(bg, n * 0.08, n * 0.06, n * 0.75, LAMP, 5, 0.2);
    for (let x = 0; x < n; x++) bg.d[ty * n + x] = mix(rm[3], LAMP, 0.25 * (1 - x / n));
    for (let y = ty + 1; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, grain = K.hash(x >> 3, y, 7) < 0.18 && K.hash(x, y, 8) < 0.7;
      let c = mix(rm[2], LAMP, 0.12 * (1 - x / n));
      if (y > ty + (n - ty) * 0.6) c = mix(c, rm[4], 0.35);
      bg.d[i] = grain ? shade(c, 0.86) : c;
    }
    return bg;
  }

  // Blit a precomputed sprite layer (with 0 as transparent) shifted horizontally by ox
  function blitLayer(dst, n, src, ox) {
    for (let y = 0; y < n; y++) {
      const row = y * n;
      for (let x = 0; x < n; x++) {
        const c = src[row + x];
        if (!c) continue;
        const tx = x + ox;
        if (tx >= 0 && tx < n) dst[row + tx] = c;
      }
    }
  }

  // ---------------------------------------------------------------- Snow Globe
  const WATER = {
    Night: ramp('#120f36 #152046 #1a2c57 #1f3c66'),
    Dusk: ramp('#1c163e #2d1e52 #482962 #6c366c'),
    Teal: ramp('#0b212e #10303d #17404c #20535c'),
    Day: ramp('#24407a #2e5290 #3c68a8 #5486c0'),
    Aurora: ramp('#0a1426 #0e2a34 #134a46 #1e6a52'),
    Dawn: ramp('#281c44 #4e2a56 #864264 #c47266'),
  };
  const SNOW = ramp('#7d91b6 #a5b7d4 #d0deee #f2f7ff');
  const BASES = { Walnut: '#6b4027', Cherry: '#9a2f37', Pine: '#2d5c46', Cream: '#cfbd98', Navy: '#2b3a66' };
  const WIN = ramp('#e0a040 #ffcf5a #fff0b0');

  add({
    name: 'Snow Globe', countTraits: ["Plaque","Table Prop","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to shake the globe and burst snow; drag inside the glass to stir a swirling snow vortex.',
    recipe: 'A snow globe on a study table, frosty windowsill, bookshelf, brick mantel or attic beam: a cabin with chimney smoke, village, lighthouse, town square, turning windmill, snowman or chugging viaduct train under a glass dome on a turned plinth, wind-up music box, stepped pedestal or clawfoot stand. Tap to shake and burst snow; drag inside the glass to stir a swirling vortex. In homage to the Little Blizzard collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Snow Globe', ['Astral Orrery', 'Sunken Reef', 'Volcanic Terrarium']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters from R so R stream never shifts with leg
      const settingK = wroll(g, R, 'Study', [['Study', 32], ['Window', 22], ['Shelf', 20], ['Mantel', 16], ['Attic', 10]]);
      const roomK = roll(g, R, 'Plum', Object.keys(ROOMS)), rm = ROOMS[roomK];
      const sceneK = roll(g, R, 'Cabin', ['Cabin', 'Village', 'Lighthouse', 'Square', 'Windmill', 'Snowman', 'Viaduct']);
      let waterK = roll(g, R, 'Night', Object.keys(WATER));
      if (!g.home && sceneK === 'Cabin' && waterK === 'Night') waterK = R.pick(['Dusk', 'Teal', 'Day', 'Aurora', 'Dawn']);
      const flurryK = wroll(g, R, 'Snow', [['Snow', 48], ['Blizzard', 24], ['Gold Dust', 16], ['Starfall', 12]]);
      const baseStyleK = wroll(g, R, 'Turned Wood', [['Turned Wood', 40], ['Music Box', 24], ['Pedestal', 22], ['Clawfoot', 14]]);
      const baseColK = roll(g, R, 'Walnut', Object.keys(BASES));
      const woodK = g.home ? '#7a4a2c' : R.pick(['#7a4a2c', '#8a3430', '#55657a', '#6a5a3a']);
      const driftX = g.home ? 0.5 : R.pick([-1, 1]) * R.range(0.35, 0.65), driftH = g.home ? 3.6 : R.range(2.6, 4.2);
      const flip = g.home ? false : R.bool();
      const seedBg = R.int(1, 999);
      const hasMoon = !g.home && (waterK === 'Night' || waterK === 'Dusk' || flurryK === 'Starfall') && R.bool(0.55);

      const cx = Math.round(n / 2), cy = Math.round(n * 0.41), r = Math.round(n * 0.34), by = Math.round(r * 0.72), gy = Math.round(r * 0.34);
      const ty = Math.round(n * 0.76), bTop = cy + by, bBot = Math.round(n * 0.89);
      const inDome = (x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy; return dx * dx + dy * dy <= r * r && y < cy + by; };
      const dome = [];
      for (let y = cy - r; y < cy + by; y++) for (let x = cx - r; x <= cx + r; x++) if (inDome(x, y)) dome.push(x, y);
      const glass = [];
      for (let i = 0; i < dome.length; i += 2) {
        const x = dome[i], y = dome[i + 1], dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        if (rr > r - 1) glass.push(x, y, 1);
        else if (Math.abs(rr - r * 0.8) < 0.75 && a > -2.75 && a < -1.95) glass.push(x, y, 3);
        else if (Math.abs(rr - r * 0.8) < 1.6 && a > -2.6 && a < -2.2) glass.push(x, y, 2);
        else if (rr > r - 2.2 && a > 0.1 && a < 1.2) glass.push(x, y, 4);
      }
      const spot = [cx + Math.round(r * 0.42), cy - Math.round(r * 0.62)];

      // ===================== LEGENDARY BRANCHES FOR SNOW GLOBE =====================
      if (leg) {
        const LR = leg.R;
        const ink = hx('#0b0914');

        // ---------- LEGENDARY 0: Astral Orrery ----------
        if (leg.id === 0) {
          const bodyK = LR.pick(['Solar System', 'Ringed Giant', 'Binary Stars']);
          const nebK = LR.pick(['Indigo', 'Crimson', 'Deep Teal']);
          const plinthK = LR.pick(['Brass Astrolabe', 'Silver Armillary', 'Obsidian Orrery']);
          T(g, 'System', bodyK); T(g, 'Nebula', nebK); T(g, 'Plinth', plinthK); T(g, 'Flurry', 'Stardust');

          const NEB = {
            Indigo: ramp('#080a1c #121636 #1e2256 #362e7a'),
            Crimson: ramp('#140814 #281024 #461838 #6c264c'),
            'Deep Teal': ramp('#07121a #0d2230 #143648 #225464'),
          }[nebK];
          const PL = {
            'Brass Astrolabe': K.tones(hx('#b68a38')),
            'Silver Armillary': K.tones(hx('#8e9cb4')),
            'Obsidian Orrery': K.tones(hx('#383850')),
          }[plinthK];
          const ACC = plinthK === 'Silver Armillary' ? hx('#e2ecff') : hx('#ffd67a');

          // Observatory velvet star-chart backdrop
          const bg = { n, d: new Uint32Array(n * n) };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const c = y < ty ? NEB[0] : shade(NEB[1], 0.85);
            bg.d[y * n + x] = c;
          }
          // Subtle constellation grid lines on wall
          for (let x = 8; x < n; x += 12) for (let y = 2; y < ty; y += 2) bg.d[y * n + x] = mix(bg.d[y * n + x], NEB[2], 0.35);
          for (let y = 8; y < ty; y += 12) for (let x = 2; x < n; x += 2) bg.d[y * n + x] = mix(bg.d[y * n + x], NEB[2], 0.35);
          K.glow(bg, cx, cy, r * 1.45, NEB[3], 5, 0.28);
          for (let x = 0; x < n; x++) bg.d[ty * n + x] = mix(PL[2], ACC, 0.3);
          K.ell(bg, cx + 2, bBot - 0.5, r * 1.02, 2.4, (x, y) => mix(bg.d[y * n + x], ink, 0.65));

          // Precompute dome nebula sky + golden ecliptic rings
          const inner = { n, d: new Uint32Array(n * n) };
          const nebAng = LR.range(0, TAU);
          for (let i = 0; i < dome.length; i += 2) {
            const x = dome[i], y = dome[i + 1], dx = (x - cx) / r, dy = (y - cy) / r;
            const band = Math.sin((dx * Math.cos(nebAng) + dy * Math.sin(nebAng)) * 3.2 + Math.cos(dx * 2.5 - dy * 2.1));
            const idx = band > 0.55 ? 3 : band > 0.05 ? 2 : band > -0.45 ? 1 : 0;
            inner.d[y * n + x] = NEB[idx];
          }
          for (let k = 0; k < 28; k++) {
            const a = LR.range(0, TAU), rr = Math.sqrt(LR()) * (r - 2);
            const sx = Math.round(cx + Math.cos(a) * rr), sy = Math.round(cy + Math.sin(a) * rr);
            if (inDome(sx, sy)) inner.d[sy * n + sx] = k % 4 === 0 ? ACC : hx('#b8ccf0');
          }
          // Precompute clockwork astrolabe base sprite
          const baseL = K.layer(n);
          K.lathe(baseL, cx, bTop, bBot, v => r * (0.76 + 0.24 * Math.sin(Math.min(1, v * 1.5) * Math.PI / 2)) - (v > 0.8 ? 1 : 0), PL, -0.5);
          for (let x = cx - r; x <= cx + r; x++) {
            const i = bTop * n + x;
            if (baseL.d[i]) baseL.d[i] = (x & 1) ? ACC : PL[1];
          }
          // Astrolabe equatorial armillary band
          rect(baseL, cx - 8, bTop + 2, 16, 1, ACC);
          rect(baseL, cx - 3, bTop + 4, 6, 3, PL[0]);
          const baseOut = K.layer(n); K.commit(baseOut, baseL, ink);

          // Orbiting celestial bodies & stardust motes
          const planets = [
            { rad: 6.5, spd: 1.4, ph: LR.range(0, TAU), sz: 1.4, col: hx('#6cc2ff'), hi: hx('#d8f2ff') },
            { rad: 10.5, spd: -0.9, ph: LR.range(0, TAU), sz: 2.0, col: hx('#e8784a'), hi: hx('#ffd89c') },
            { rad: 13.8, spd: 0.55, ph: LR.range(0, TAU), sz: 1.5, col: hx('#b884f0'), hi: hx('#f0d8ff') },
          ];
          const dust = Array.from({ length: 56 }, (_, k) => ({
            a: LR.range(0, TAU), rr: LR.range(3.5, r - 2), va: LR.range(0.18, 0.55) * (k & 1 ? 1 : -1),
            vy: 0, vr: 0, tw: LR.range(0, TAU), bright: LR.bool(0.4),
          }));
          const tilt = LR.range(0.32, 0.52), tiltAng = LR.range(-0.45, 0.45);
          const ct = Math.cos(tiltAng), st = Math.sin(tiltAng);
          let pulse = 0, shakeT = 0, burst = 0, comet = null, clicks = 0;

          return (t, dt) => {
            const k = Math.min(3, dt * 12), inp = g.input;
            for (const tp of inp.taps()) {
              clicks++; pulse = 1.0; shakeT = 0.55; burst = 1.6;
              const ca = K.hash(clicks, 1, 7) * TAU;
              comet = { x: Math.cos(ca) * (r - 3), y: Math.sin(ca) * (r - 3), vx: -Math.cos(ca) * 18, vy: -Math.sin(ca) * 18, life: 1.1 };
            }
            const drag = inp.down && inp.inside;
            const mx = drag ? inp.x * n - cx : 0, my = drag ? inp.y * n - cy : 0;
            pulse = Math.max(0, pulse - dt * 1.4);
            shakeT = Math.max(0, shakeT - dt);
            burst *= Math.pow(0.85, k);
            const ox = shakeT > 0 ? Math.round(Math.sin(shakeT * 36) * 1.3 * shakeT) : 0;

            d.set(bg.d);
            for (let i = 0; i < dome.length; i += 2) {
              const x = dome[i] + ox;
              if (x >= 0 && x < n) d[dome[i + 1] * n + x] = inner.d[dome[i + 1] * n + dome[i]];
            }
            // Draw golden ecliptic orbit ellipses
            for (const pl of planets) {
              for (let s = 0; s < 36; s++) {
                const a = (s / 36) * TAU, ex = Math.cos(a) * pl.rad, ey = Math.sin(a) * pl.rad * tilt;
                const px = Math.round(cx + ox + ex * ct - ey * st), py = Math.round(cy + ex * st + ey * ct);
                if (inDome(px - ox, py) && px >= 0 && px < n) d[py * n + px] = mix(d[py * n + px], ACC, 0.34);
              }
            }
            // Central celestial body
            const cCol = bodyK === 'Ringed Giant' ? hx('#e8b262') : bodyK === 'Binary Stars' ? hx('#7ce4ff') : hx('#ffcf5a');
            K.glow(g, cx + ox, cy, 8 + pulse * 4, cCol, 3, 0.36 + pulse * 0.2);
            if (bodyK === 'Binary Stars') {
              const ba = t * 1.5;
              const x1 = cx + ox + Math.cos(ba) * 3.2, y1 = cy + Math.sin(ba) * 2.2;
              const x2 = cx + ox - Math.cos(ba) * 3.2, y2 = cy - Math.sin(ba) * 2.2;
              K.ell(g, x1, y1, 2.5, 2.5, (x, y, nx, ny) => nx * nx + ny * ny < 0.35 ? WHITE : hx('#6ae2ff'));
              K.ell(g, x2, y2, 2.2, 2.2, (x, y, nx, ny) => nx * nx + ny * ny < 0.35 ? hx('#fff0d8') : hx('#ff6e9c'));
            } else {
              K.ell(g, cx + ox, cy, bodyK === 'Ringed Giant' ? 4.4 : 4.0, bodyK === 'Ringed Giant' ? 4.4 : 4.0, (x, y, nx, ny) => {
                if (bodyK === 'Ringed Giant') return ny < -0.35 ? hx('#ffe2a8') : ny < 0.25 ? hx('#d89448') : hx('#884836');
                return nx * nx + ny * ny < 0.32 ? WHITE : nx + ny < 0.2 ? hx('#ffe488') : hx('#f29234');
              });
              if (bodyK === 'Ringed Giant') {
                for (let s = 0; s < 42; s++) {
                  const a = (s / 42) * TAU, rx = Math.cos(a) * 8.4, ry = Math.sin(a) * 2.4;
                  const px = Math.round(cx + ox + rx * ct - ry * st), py = Math.round(cy + rx * st + ry * ct);
                  if (px >= 0 && px < n && py >= 0 && py < n && (Math.sin(a) > 0 || Math.hypot(px - cx - ox, py - cy) > 4.2))
                    d[py * n + px] = s % 3 === 0 ? hx('#fff2cc') : ACC;
                }
              }
            }
            // Orbiting planets
            for (const pl of planets) {
              const a = pl.ph + t * pl.spd * (1 + burst * 0.8);
              const ex = Math.cos(a) * pl.rad, ey = Math.sin(a) * pl.rad * tilt;
              const px = cx + ox + ex * ct - ey * st, py = cy + ex * st + ey * ct;
              K.ell(g, px, py, pl.sz, pl.sz, (x, y, nx, ny) => nx + ny < -0.1 ? pl.hi : pl.col);
            }
            // Stardust motes (swirl toward drag point!)
            for (const f of dust) {
              f.a += (f.va + burst * 0.4) * dt;
              let fx = Math.cos(f.a) * f.rr, fy = Math.sin(f.a) * f.rr;
              if (drag) {
                const dx = mx - fx, dy = my - fy, dd = Math.hypot(dx, dy) + 1;
                if (dd < 14) { fx += dx * 0.25 - dy * 0.22; fy += dy * 0.25 + dx * 0.22; }
              }
              const px = Math.round(cx + ox + fx), py = Math.round(cy + fy);
              if (inDome(px - ox, py) && px >= 0 && px < n) {
                const tw = Math.sin(t * 4 + f.tw) > 0.35;
                d[py * n + px] = tw && f.bright ? WHITE : tw ? ACC : mix(d[py * n + px], ACC, 0.55);
              }
            }
            if (comet && comet.life > 0) {
              comet.x += comet.vx * dt; comet.y += comet.vy * dt; comet.life -= dt;
              for (let s = 0; s < 5; s++) {
                const px = Math.round(cx + ox + comet.x - comet.vx * dt * s * 0.6), py = Math.round(cy + comet.y - comet.vy * dt * s * 0.6);
                if (inDome(px - ox, py) && px >= 0 && px < n) d[py * n + px] = s === 0 ? WHITE : mix(d[py * n + px], ACC, 0.8 - s * 0.14);
              }
            }
            // Glass rim + precomputed astrolabe base + spinning mini gear on plinth
            for (let i = 0; i < glass.length; i += 3) {
              const x = glass[i] + ox, y = glass[i + 1], j = y * n + x, kind = glass[i + 2];
              if (x < 0 || x >= n) continue;
              d[j] = kind === 1 ? mix(d[j], ACC, 0.45) : kind === 3 ? hx('#e8f2ff') : kind === 2 ? mix(d[j], hx('#e8f2ff'), 0.3) : shade(d[j], 0.8);
            }
            blitLayer(d, n, baseOut.d, ox);
            // Animated brass gear wheel embedded in plinth
            const ga = t * 2.2 + burst * 2;
            const gx0 = cx + ox, gy0 = bTop + 5;
            for (let s = 0; s < 6; s++) {
              const a = ga + (s * TAU) / 6;
              put(g, Math.round(gx0 + Math.cos(a) * 2.2), Math.round(gy0 + Math.sin(a) * 1.4), ACC);
            }
            put(g, gx0, gy0, WHITE);
          };
        }

        // ---------- LEGENDARY 1: Sunken Reef ----------
        if (leg.id === 1) {
          const reefK = LR.pick(['Coral Arch', 'Sunken Hull', 'Kelp Grotto']);
          const glowK = LR.pick(['Cyan-Amber', 'Magenta-Gold', 'Pearl-Teal']);
          const baseK = LR.pick(['Verdigris Bronze', 'Riveted Iron', 'Coral Stone']);
          T(g, 'Reef', reefK); T(g, 'Glow', glowK); T(g, 'Base', baseK); T(g, 'Flurry', 'Bubbles');

          const GL = {
            'Cyan-Amber': [hx('#2ae6f2'), hx('#ff8c42'), hx('#c8ffff')],
            'Magenta-Gold': [hx('#f45ac8'), hx('#ffd052'), hx('#ffd8f6')],
            'Pearl-Teal': [hx('#78f0d8'), hx('#c8d8ff'), hx('#f4ffff')],
          }[glowK];
          const BT = {
            'Verdigris Bronze': K.tones(hx('#3c786e')),
            'Riveted Iron': K.tones(hx('#4a5464')),
            'Coral Stone': K.tones(hx('#8e6e68')),
          }[baseK];
          const SEA = ramp('#071a2c #0b2b44 #10405c #1a5c78');

          const bg = { n, d: new Uint32Array(n * n) };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const wave = Math.sin(x * 0.22 + y * 0.14) > 0.65 && y < ty;
            bg.d[y * n + x] = y < ty ? (wave ? hx('#123244') : hx('#0a1e2c')) : (y > ty + 5 ? hx('#141c24') : hx('#22303c'));
          }
          K.glow(bg, cx, cy, r * 1.4, GL[0], 5, 0.22);
          for (let x = 0; x < n; x++) bg.d[ty * n + x] = mix(hx('#385266'), GL[0], 0.25);
          K.ell(bg, cx + 3, bBot - 0.5, r * 1.05, 2.5, (x, y) => mix(bg.d[y * n + x], ink, 0.65));

          // Precompute underwater ocean dome & reef silhouettes
          const inner = { n, d: new Uint32Array(n * n) }, sandTop = x => cy + gy + 1 - Math.round(1.5 * Math.sin((x - cx) * 0.16));
          for (let i = 0; i < dome.length; i += 2) {
            const x = dome[i], y = dome[i + 1];
            const v = (y - (cy - r)) / (r + by), b = Math.min(3, Math.floor(v * 4 + (X.dith4(x, y) - 0.5) * 0.4));
            inner.d[y * n + x] = SEA[3 - b];
          }
          // Sand floor
          for (let x = cx - r; x <= cx + r; x++) {
            const st = sandTop(x);
            for (let y = st; y < cy + by; y++) if (inDome(x, y)) inner.d[y * n + x] = y === st ? hx('#c8b68c') : y === st + 1 ? hx('#9e8a64') : hx('#6e5e46');
          }
          const coralPts = [];
          if (reefK === 'Coral Arch') {
            for (let a = Math.PI; a <= TAU; a += 0.08) {
              const ax = Math.round(cx + Math.cos(a) * 9), ay = Math.round(cy + gy + 1 + Math.sin(a) * 8);
              for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) if (inDome(ax + xx, ay + yy)) inner.d[(ay + yy) * n + (ax + xx)] = yy < 0 ? hx('#4a5e6e') : hx('#2a3c4a');
            }
            for (const [bx, bh] of [[cx - 9, 7], [cx - 4, 5], [cx + 5, 6], [cx + 10, 8]]) {
              const yb = sandTop(bx);
              for (let k = 0; k < bh; k++) {
                put(inner, bx, yb - k, GL[1]);
                if (k > 2 && (k & 1)) { put(inner, bx - 1, yb - k, GL[1]); put(inner, bx + 1, yb - k - 1, GL[0]); }
              }
              coralPts.push([bx, yb - bh]);
            }
          } else if (reefK === 'Sunken Hull') {
            // Miniature tilted wooden shipwreck bow with glowing porthole
            for (let k = 0; k < 14; k++) {
              const sx = cx - 8 + k, yb = sandTop(sx), h = Math.max(2, Math.round(7 - Math.abs(k - 5) * 0.5));
              for (let j = 0; j < h; j++) if (inDome(sx, yb - j)) inner.d[(yb - j) * n + sx] = j === h - 1 ? hx('#7e5e44') : (j & 1) ? hx('#4c3428') : hx('#5e4232');
            }
            // Broken mast
            rect(inner, cx - 2, cy - 5, 2, 12, hx('#4e382a'));
            put(inner, cx - 4, sandTop(cx - 4) - 3, GL[0]); put(inner, cx + 1, sandTop(cx + 1) - 3, GL[1]);
            coralPts.push([cx - 4, sandTop(cx - 4) - 3], [cx + 1, sandTop(cx + 1) - 3]);
          } else {
            // Kelp Grotto + giant glowing pearl clam
            K.ell(inner, cx, sandTop(cx) - 1, 4.5, 2.2, (x, y, nx, ny) => ny < 0 ? hx('#7a6884') : hx('#483c54'));
            put(inner, cx, sandTop(cx) - 2, WHITE); put(inner, cx + 1, sandTop(cx) - 2, GL[2]);
            coralPts.push([cx, sandTop(cx) - 2], [cx - 8, sandTop(cx - 8) - 4], [cx + 8, sandTop(cx + 8) - 4]);
          }
          for (const [lx, ly] of coralPts) K.glow(inner, lx, ly, 5, GL[0], 3, 0.25);

          // Precompute riveted porthole bronze base
          const baseL = K.layer(n);
          K.lathe(baseL, cx, bTop, bBot, v => r * (0.82 + 0.18 * Math.sin(Math.min(1, v * 1.4) * Math.PI / 2)), BT, -0.5);
          for (let q = -10; q <= 10; q += 4) put(baseL, cx + q, bTop + 2, hx('#d4b468'));
          rect(baseL, cx - 4, bTop + 4, 8, 2, hx('#b68c44'));
          const baseOut = K.layer(n); K.commit(baseOut, baseL, ink);

          const bubbles = Array.from({ length: 42 }, () => ({
            x: LR.range(-r + 3, r - 3), y: LR.range(-r + 3, gy), vy: LR.range(3.2, 6.8), ph: LR.range(0, TAU), big: LR.bool(0.25),
          }));
          const fish = Array.from({ length: 4 }, (_, i) => ({
            x: LR.range(-8, 8), y: LR.range(-8, 3), vx: (i & 1 ? 1 : -1) * LR.range(3.5, 6), ph: LR.range(0, TAU), col: i % 2 ? GL[0] : GL[1],
          }));
          let flash = 0, shakeT = 0, taps = 0;

          return (t, dt) => {
            const inp = g.input;
            for (const tp of inp.taps()) {
              taps++; flash = 1; shakeT = 0.6;
              bubbles.forEach((b, idx) => { b.y = gy - K.hash(idx, taps, 3) * 6; b.x = (tp.x * n - cx) * 0.5 + (K.hash(idx, taps, 4) - 0.5) * 16; });
            }
            const drag = inp.down && inp.inside;
            const mx = drag ? inp.x * n - cx : 0, my = drag ? inp.y * n - cy : 0;
            flash = Math.max(0, flash - dt * 1.3);
            shakeT = Math.max(0, shakeT - dt);
            const ox = shakeT > 0 ? Math.round(Math.sin(shakeT * 30) * 1.2 * shakeT) : 0;

            d.set(bg.d);
            for (let i = 0; i < dome.length; i += 2) {
              const x = dome[i] + ox;
              if (x >= 0 && x < n) d[dome[i + 1] * n + x] = inner.d[dome[i + 1] * n + dome[i]];
            }
            // Swaying kelp ribbons
            for (const kx of [cx - 11, cx - 6, cx + 8, cx + 12]) {
              const yb = sandTop(kx), kh = reefK === 'Kelp Grotto' ? 11 : 7;
              for (let j = 1; j <= kh; j++) {
                const sx = Math.round(kx + ox + Math.sin(t * 2.2 + j * 0.45 + kx) * (j * 0.14));
                if (inDome(sx - ox, yb - j) && sx >= 0 && sx < n) d[(yb - j) * n + sx] = j === kh ? GL[0] : hx('#1e7868');
              }
            }
            // Bioluminescent coral pulse
            if (flash > 0.05) for (const [lx, ly] of coralPts) K.glow(g, lx + ox, ly, 5 + flash * 4, GL[2], 2, 0.35 * flash);
            // Darting glowing fish / jellies
            for (const f of fish) {
              if (drag) {
                f.vx += Math.sign(mx - f.x) * 8 * dt;
                f.y += (my - f.y) * 1.4 * dt;
              }
              f.x += f.vx * dt;
              if (f.x > r - 4) f.vx = -Math.abs(f.vx);
              if (f.x < -r + 4) f.vx = Math.abs(f.vx);
              f.vx = Math.max(-9, Math.min(9, f.vx));
              const fx = Math.round(cx + ox + f.x), fy = Math.round(cy + f.y + Math.sin(t * 3 + f.ph) * 1.2);
              const dir = f.vx >= 0 ? 1 : -1;
              if (inDome(fx - ox, fy) && fx >= 1 && fx < n - 1) {
                d[fy * n + fx] = WHITE;
                d[fy * n + fx - dir] = f.col;
                if (fy > 0) d[(fy - 1) * n + fx] = mix(d[(fy - 1) * n + fx], f.col, 0.65);
              }
            }
            // Rising pearlescent bubbles
            for (const b of bubbles) {
              b.y -= b.vy * (1 + flash) * dt;
              if (drag) {
                const dx = mx - b.x, dy = my - b.y;
                if (dx * dx + dy * dy < 120) { b.x -= dy * 0.06; b.y += dx * 0.04; }
              }
              if (b.y < -r + 2) { b.y = gy - 1; b.x = ((b.x + 11.7 + r) % (2 * r - 6)) - (r - 3); }
              const bx = Math.round(cx + ox + b.x + Math.sin(t * 2.8 + b.ph) * 0.9), by0 = Math.round(cy + b.y);
              if (inDome(bx - ox, by0) && bx >= 0 && bx < n) {
                d[by0 * n + bx] = b.big ? WHITE : GL[2];
                if (b.big && bx + 1 < n && inDome(bx + 1 - ox, by0)) d[by0 * n + bx + 1] = mix(d[by0 * n + bx + 1], GL[0], 0.6);
              }
            }
            for (let i = 0; i < glass.length; i += 3) {
              const x = glass[i] + ox, y = glass[i + 1], j = y * n + x, kind = glass[i + 2];
              if (x < 0 || x >= n) continue;
              d[j] = kind === 1 ? mix(d[j], GL[2], 0.45) : kind === 3 ? hx('#e6fcff') : kind === 2 ? mix(d[j], GL[2], 0.3) : shade(d[j], 0.8);
            }
            blitLayer(d, n, baseOut.d, ox);
          };
        }

        // ---------- LEGENDARY 2: Volcanic Terrarium ----------
        const peakK = LR.pick(['Twin Caldera', 'Basalt Spire', 'Crystal Geode']);
        const magmaK = LR.pick(['Solar Lava', 'Violet Plasma', 'Blue Sulfur']);
        const vBaseK = LR.pick(['Hammered Copper', 'Carved Basalt', 'Forged Iron']);
        T(g, 'Peak', peakK); T(g, 'Magma', magmaK); T(g, 'Base', vBaseK); T(g, 'Flurry', 'Embers');

        const MAG = {
          'Solar Lava': ramp('#5a140e #b82c12 #f46c1c #ffcf5a #fff6c8'),
          'Violet Plasma': ramp('#320c3a #7a1c82 #c844c8 #f898f2 #ffeaff'),
          'Blue Sulfur': ramp('#0a2048 #1850a8 #2e94f0 #86d8ff #e8fbff'),
        }[magmaK];
        const BT = {
          'Hammered Copper': K.tones(hx('#9e5232')),
          'Carved Basalt': K.tones(hx('#3e3844')),
          'Forged Iron': K.tones(hx('#4e4c56')),
        }[vBaseK];
        const ASH = ramp('#161018 #261b26 #3c2a36 #583c48');

        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y < ty ? ASH[0] : ASH[1];
        // The glowing volcano inside IS the light source illuminating the dark forge table!
        K.glow(bg, cx, cy + 2, r * 1.55, MAG[2], 5, 0.34);
        for (let x = 0; x < n; x++) bg.d[ty * n + x] = mix(ASH[2], MAG[2], 0.35 * (1 - Math.abs(x - cx) / n));
        K.ell(bg, cx, bBot - 0.5, r * 1.05, 2.5, (x, y) => mix(bg.d[y * n + x], ink, 0.65));

        const inner = { n, d: new Uint32Array(n * n) };
        for (let i = 0; i < dome.length; i += 2) {
          const x = dome[i], y = dome[i + 1], v = (y - (cy - r)) / (r + by);
          const b = Math.min(3, Math.floor(v * 4 + (X.dith4(x, y) - 0.5) * 0.4));
          inner.d[y * n + x] = ASH[b];
        }
        const ventX = cx + (peakK === 'Twin Caldera' ? -2 : 0), ventY = cy + (peakK === 'Basalt Spire' ? -4 : -1);
        K.glow(inner, ventX, ventY, 12, MAG[2], 4, 0.45);
        // Sculpt obsidian volcano ridge
        for (let x = cx - r; x <= cx + r; x++) {
          const dx = x - cx;
          let h;
          if (peakK === 'Twin Caldera') h = Math.max(0, 12 - Math.abs(dx + 3) * 1.1, 9 - Math.abs(dx - 6) * 1.15);
          else if (peakK === 'Basalt Spire') h = Math.max(0, 15 - Math.abs(dx) * 1.45);
          else h = Math.max(0, 10 - Math.abs(dx) * 0.72 + (Math.abs(dx) < 4 ? -3 : 0));
          const top = cy + gy + 2 - Math.round(h);
          for (let y = top; y < cy + by; y++) if (inDome(x, y)) {
            const vein = Math.abs((x - ventX) + Math.sin(y * 0.5) * 2) < 1.1 && y > ventY;
            inner.d[y * n + x] = vein ? MAG[2] : y === top ? mix(ASH[3], MAG[2], 0.35) : (x < ventX ? hx('#261e2a') : hx('#16101a'));
          }
        }
        if (peakK === 'Crystal Geode') {
          for (const [qx, qy] of [[cx - 5, cy + 4], [cx + 5, cy + 3], [cx, cy + 6], [cx - 2, cy + 2], [cx + 3, cy + 5]]) {
            put(inner, qx, qy, MAG[3]); put(inner, qx, qy - 1, MAG[4]);
          }
        }
        const baseL = K.layer(n);
        K.lathe(baseL, cx, bTop, bBot, v => r * (0.78 + 0.2 * Math.sin(Math.min(1, v * 1.4) * Math.PI / 2)), BT, -0.55);
        for (let x = 0; x < n; x++) { const i = bTop * n + x; if (baseL.d[i]) baseL.d[i] = x < cx ? MAG[2] : BT[0]; }
        // Glowing lava vent slits in the base
        for (const vx of [cx - 6, cx, cx + 6]) { rect(baseL, vx - 1, bTop + 4, 2, 2, MAG[2]); put(baseL, vx - 1, bTop + 4, MAG[3]); }
        const baseOut = K.layer(n); K.commit(baseOut, baseL, ink);

        const embers = Array.from({ length: 68 }, () => ({
          x: LR.range(-r + 3, r - 3), y: LR.range(-r + 4, gy), vx: LR.range(-2, 2), vy: LR.range(-8, -3), hot: LR.bool(0.55), ph: LR.range(0, TAU),
        }));
        let erupt = 0.6, shakeT = 0, taps = 0;

        return (t, dt) => {
          const inp = g.input;
          for (const tp of inp.taps()) {
            taps++; erupt = 1.6; shakeT = 0.7;
            embers.forEach((e, idx) => {
              e.x = ventX - cx + (K.hash(idx, taps, 1) - 0.5) * 4;
              e.y = ventY - cy;
              e.vx = (K.hash(idx, taps, 2) - 0.5) * 18;
              e.vy = -8 - K.hash(idx, taps, 3) * 16;
            });
          }
          const drag = inp.down && inp.inside;
          const mx = drag ? inp.x * n - cx : 0, my = drag ? inp.y * n - cy : 0;
          erupt = Math.max(0.25, erupt - dt * 0.9);
          shakeT = Math.max(0, shakeT - dt);
          const ox = shakeT > 0 ? Math.round(Math.sin(shakeT * 38) * 1.5 * shakeT) : 0;

          d.set(bg.d);
          for (let i = 0; i < dome.length; i += 2) {
            const x = dome[i] + ox;
            if (x >= 0 && x < n) d[dome[i + 1] * n + x] = inner.d[dome[i + 1] * n + dome[i]];
          }
          // Pulsing caldera glow
          const glowR = 5 + erupt * 4 + Math.sin(t * 5) * 1.2;
          K.glow(g, ventX + ox, ventY, glowR, MAG[3], 3, 0.45);
          put(g, ventX + ox, ventY, MAG[4]); put(g, ventX + ox - 1, ventY, MAG[3]); put(g, ventX + ox + 1, ventY, MAG[3]);

          for (const e of embers) {
            e.vy += 4.5 * dt; // light gravity after rising
            e.vx += Math.sin(t * 3 + e.ph) * 2.5 * dt;
            if (drag) {
              const dx = mx - e.x, dy = my - e.y;
              if (dx * dx + dy * dy < 160) { e.vx += (-dy * 0.25 + dx * 0.08); e.vy += (dx * 0.25 - 6 * dt); }
            }
            e.x += e.vx * dt; e.y += e.vy * dt;
            const rr = Math.hypot(e.x, e.y);
            if (rr > r - 2 || e.y > gy + 2) {
              e.x = ventX - cx + Math.sin(t * 7 + e.ph) * 2.5;
              e.y = ventY - cy;
              e.vx = Math.cos(t * 5 + e.ph) * 6;
              e.vy = -5 - Math.abs(Math.sin(e.ph)) * 9 * erupt;
            }
            const ex = Math.round(cx + ox + e.x), ey = Math.round(cy + e.y);
            if (inDome(ex - ox, ey) && ex >= 0 && ex < n) d[ey * n + ex] = e.hot && e.vy < 0 ? MAG[4] : e.hot ? MAG[3] : MAG[2];
          }
          for (let i = 0; i < glass.length; i += 3) {
            const x = glass[i] + ox, y = glass[i + 1], j = y * n + x, kind = glass[i + 2];
            if (x < 0 || x >= n) continue;
            d[j] = kind === 1 ? mix(d[j], MAG[3], 0.35) : kind === 3 ? hx('#ffe8d0') : kind === 2 ? mix(d[j], MAG[3], 0.28) : shade(d[j], 0.78);
          }
          blitLayer(d, n, baseOut.d, ox);
        };
      }

      // ===================== STANDARD SNOW GLOBE =====================
      T(g, 'Scene', sceneK); T(g, 'Setting', settingK); T(g, 'Flurry', flurryK); T(g, 'Base', baseStyleK);
      const rfSG = rareOf(g, 'Snow Globe', 'Wishing Star', 'Santa Sleigh');
      T(g, 'Rare Find', rfSG.label);
      const sgE = extraOf(g, 'Snow Globe');
      const propK = g.home ? 'None' : wpick(sgE, [['None', 24], ['Holly Sprig', 22], ['Tea Candle', 20], ['Pine Cone', 18], ['Wrapped Gift', 16]]);
      const plaqueK = g.home ? 'Brass Plate' : wpick(sgE, [['Brass Plate', 28], ['Ruby Gem', 20], ['Sapphire Gem', 20], ['Pearl Trim', 16], ['Silver Filigree', 16]]);
      T(g, 'Table Prop', propK);
      T(g, 'Plaque', plaqueK);
      const propSide = sgE.bool(0.5) ? -1 : 1;
      const sgStarDir = rfSG.tier === 1 ? (rfSG.R.bool(0.5) ? 1 : -1) : 1;
      const sgSleighDir = rfSG.tier === 2 ? (rfSG.R.bool(0.5) ? 1 : -1) : 1;
      const W = WATER[waterK];
      const BT = K.tones(hx(BASES[baseColK])); BT[4] = mix(BT[3], WHITE, 0.2);
      const ink = settingK === 'Window' ? hx('#0d1220') : settingK === 'Mantel' ? hx('#140a0e') : rm[5];
      const TRIM = K.tones(hx('#d4a84a'));
      const bg = makeTableBg(n, rm, ty, settingK, seedBg);
      K.ell(bg, cx + 5, bBot - 0.5, r * 1.05, 2.6, (x, y) => mix(bg.d[y * n + x], ink, 0.58));
      K.ell(bg, cx + r * 0.55, bBot - 0.5, 2.6, 1.2, (x, y) => mix(bg.d[y * n + x], LAMP, 0.45));

      // Precompute static base sprite (huge perf boost + 4 distinct silhouettes!)
      const baseL = K.layer(n);
      if (baseStyleK === 'Music Box') {
        // Wider rectangular wind-up wooden music box chest with brass trim
        const bw = Math.round(r * 1.84), bx0 = cx - (bw >> 1), bh = bBot - bTop;
        rect(baseL, bx0, bTop, bw, bh, BT[2]);
        rect(baseL, bx0, bTop, bw, 1, TRIM[3]);
        rect(baseL, bx0, bTop + 1, 3, bh - 1, BT[3]);
        rect(baseL, bx0 + bw - 3, bTop + 1, 3, bh - 1, BT[1]);
        rect(baseL, bx0, bBot - 1, bw, 1, BT[0]);
        rect(baseL, cx - 4, bTop + 3, 8, 3, TRIM[2]); rect(baseL, cx - 4, bTop + 3, 8, 1, TRIM[3]);
      } else if (baseStyleK === 'Pedestal') {
        // Taller stepped fluted ceramic/stone pedestal
        K.lathe(baseL, cx, bTop, bBot, v => r * (v < 0.22 ? 0.86 : v < 0.7 ? 0.68 : 0.96), BT, -0.6);
        for (let q = -6; q <= 6; q += 3) rect(baseL, cx + q, bTop + 2, 1, bBot - bTop - 4, BT[1]);
        for (let x = 0; x < n; x++) { const i = bTop * n + x; if (baseL.d[i]) baseL.d[i] = x < cx ? TRIM[3] : TRIM[2]; }
      } else if (baseStyleK === 'Clawfoot') {
        // Ornate brass-rimmed shallow bowl on 3 dark-iron/brass curved feet
        K.lathe(baseL, cx, bTop, bTop + 4, v => r * (0.86 - 0.12 * v), TRIM, -0.5);
        for (const fx of [cx - 10, cx, cx + 10]) {
          rect(baseL, fx - 1, bTop + 4, 3, bBot - bTop - 4, BT[1]);
          put(baseL, fx - 1, bBot - 1, TRIM[2]); put(baseL, fx + 1, bBot - 1, TRIM[2]);
        }
      } else {
        // Signature 'Turned Wood' plinth
        K.lathe(baseL, cx, bTop, bBot, v => r * (0.78 + 0.2 * Math.sin(Math.min(1, v * 1.4) * Math.PI / 2)) - (v > 0.85 ? 1 : 0), BT, -0.6);
        for (let x = 0; x < n; x++) { const i = bTop * n + x; if (baseL.d[i]) baseL.d[i] = x < cx - r * 0.3 ? TRIM[3] : x < cx + r * 0.4 ? TRIM[2] : TRIM[1]; }
        rect(baseL, cx - 3, bTop + 4, 6, 3, TRIM[2]); rect(baseL, cx - 3, bTop + 4, 6, 1, TRIM[3]); rect(baseL, cx + 2, bTop + 5, 1, 2, TRIM[1]);
      }
      const baseOut = K.layer(n); K.commit(baseOut, baseL, ink);

      // ----- Inner diorama scene
      const inner = { n, d: new Uint32Array(n * n) }, sc = { n, d: new Uint32Array(n * n) }, lights = [];
      let mill = null, smokeSrc = null, viaductY = 0;
      const gTop = x => cy + gy - Math.round(1.6 * Math.cos(Math.min(1, Math.abs(x - cx) / r) * Math.PI / 2));
      const X0 = x => flip ? 2 * cx - x : x;
      function pine(x, h) {
        x = X0(x); const yb = gTop(x);
        put(sc, x, yb, hx('#4a2e1e')); put(sc, x, yb - 1, hx('#4a2e1e'));
        const top = yb - h;
        for (let i = 0; i < h - 1; i++) {
          const y = top + i, hw = (i % 4) + (i >> 2) - (i >> 3);
          for (let q = -hw; q <= hw; q++) put(sc, x + q, y, (i % 4 === 0 || (i % 4 === 3 && q === -hw)) ? SNOW[2] : q < 0 ? hx('#2a6248') : hx('#1b4636'));
        }
        put(sc, x, top, SNOW[3]);
      }
      function house(x, w, h, wall, roof, door) {
        x = X0(x); const x0 = x - (w >> 1), yb = gTop(x), y0 = yb - h + 1;
        rect(sc, x0, y0, w, h, wall); for (let y = y0; y <= yb; y++) put(sc, x0 + w - 1, y, shade(wall, 0.72));
        const rows = (w >> 1) + 2;
        for (let k = 0; k < rows; k++) { const hw = Math.min(k, (w >> 1) + 1), y = y0 - rows + k; for (let q = -hw; q <= hw; q++) put(sc, x + q, y, k === rows - 1 ? roof : q < 0 || k < 2 ? SNOW[3] : SNOW[2]); }
        for (let y = y0 + 1; y < yb - 1; y += 3) for (let q = x0 + 1; q < x0 + w - 1; q += 3) if (!(door && q >= x - 1 && q <= x)) { rect(sc, q, y, 1, 2, WIN[1]); lights.push([q, y]); }
        if (door) rect(sc, x - 1, yb - 2, 2, 3, shade(wall, 0.45));
      }
      function cabin(x) {
        x = X0(x); const w = 11, h = 6, x0 = x - 5, yb = gTop(x), y0 = yb - h + 1, wood = K.tones(hx(woodK));
        for (let y = y0; y <= yb; y++) for (let q = 0; q < w; q++) put(sc, x0 + q, y, (y - y0) % 2 ? wood[1] : q < 2 ? wood[3] : wood[2]);
        rect(sc, x0 + 6, yb - 3, 2, 4, hx('#3a2016'));
        rect(sc, x0 + 2, y0 + 1, 2, 2, WIN[1]); put(sc, x0 + 2, y0 + 1, WIN[2]); lights.push([x0 + 2, y0 + 1], [x0 + 3, y0 + 2]);
        rect(sc, x0 + 9, y0 - 6, 2, 4, hx('#6a5a58'));
        smokeSrc = [x0 + 9, y0 - 7];
        for (let k = 0; k < 4; k++) { const y = y0 - 4 + k; for (let q = x0 - 1 + (3 - k); q <= x0 + w - (3 - k); q++) put(sc, q, y, k === 3 ? hx('#3a2a2a') : q < x0 + 3 || k === 0 ? SNOW[3] : SNOW[2]); }
      }
      function fence(xa, xb) {
        for (let x = Math.min(xa, xb); x <= Math.max(xa, xb); x++) {
          const fx = X0(x), yb = gTop(fx), post = (x - xa) % 3 === 0;
          if (post) { rect(sc, fx, yb - 3, 1, 4, hx('#6e4a32')); put(sc, fx, yb - 4, SNOW[3]); }
          else put(sc, fx, yb - 2, hx('#5a3a28'));
        }
      }
      const steps = [];
      const prints = (xa, xb) => { for (let x = Math.min(xa, xb); x <= Math.max(xa, xb); x += 2) steps.push(X0(x), ((x >> 1) & 1) + 1); };

      if (sceneK === 'Cabin') {
        pine(cx - 13, 11); cabin(cx - 4); pine(cx + 6, 14); pine(cx + 11, 10); fence(cx - 15, cx - 9); prints(cx - 8, cx - 1);
      } else if (sceneK === 'Windmill') {
        const mx = X0(cx - 3), yb = gTop(mx), mh = 11, stone = K.tones(hx(woodK === '#8a3430' ? '#b89a7a' : '#a8a6b4'));
        for (let k = 0; k < mh; k++) { const hw = 3 - Math.floor(k / 5), y = yb - k; for (let q = -hw; q <= hw; q++) put(sc, mx + q, y, q < 0 ? stone[3] : q < hw ? stone[2] : stone[1]); }
        for (let k = 0; k < 3; k++) for (let q = -2 + k; q <= 2 - k; q++) put(sc, mx + q, yb - mh - k, k === 2 || q < 0 ? SNOW[3] : SNOW[2]);
        rect(sc, mx - 1, yb - 2, 2, 3, hx('#3a2016')); rect(sc, mx, yb - 7, 1, 2, WIN[1]); lights.push([mx, yb - 7]);
        mill = [mx, yb - mh + 1];
        pine(cx + 8, 12); pine(cx + 13, 9); pine(cx - 13, 8); fence(cx + 1, cx + 5);
      } else if (sceneK === 'Snowman') {
        pine(cx - 9, 13); pine(cx + 10, 11); fence(cx + 2, cx + 14);
        const sx = X0(cx - 2), yb = gTop(sx), ball = (x0, y0, rad) => K.ell(sc, x0, y0, rad, rad, (x, y, nx, ny) => nx + ny < -0.5 ? SNOW[3] : nx + ny < 0.6 ? SNOW[2] : SNOW[1]);
        ball(sx + 0.5, yb - 2.5, 3.6); ball(sx + 0.5, yb - 7.5, 2.6);
        put(sc, sx - 1, yb - 8, hx('#1c1a24')); put(sc, sx + 1, yb - 8, hx('#1c1a24')); put(sc, sx + 2, yb - 7, hx('#e0782a'));
        rect(sc, sx - 2, yb - 5, 5, 1, hx('#b8303a')); put(sc, sx + 2, yb - 4, hx('#b8303a'));
        X.line(sc, sx - 3, yb - 4, sx - 6, yb - 7, (x, y) => put(sc, x, y, hx('#4a2e1e')));
        X.line(sc, sx + 4, yb - 4, sx + 6, yb - 6, (x, y) => put(sc, x, y, hx('#4a2e1e')));
        rect(sc, sx - 1, yb - 12, 3, 2, hx('#2a2430')); rect(sc, sx - 2, yb - 10, 5, 1, hx('#2a2430'));
        // Cozy lantern post beside snowman
        const lx = X0(cx + 4), lyb = gTop(lx);
        rect(sc, lx, lyb - 7, 1, 8, hx('#2a2a36')); put(sc, lx, lyb - 8, WIN[2]); lights.push([lx, lyb - 8]);
        prints(cx - 14, cx - 6);
      } else if (sceneK === 'Village') {
        pine(cx - 13, 9); house(cx - 8, 7, 7, hx('#d6bd92'), hx('#7a2e2a'), true);
        house(cx, 9, 9, hx('#b8705a'), hx('#3a2a3a'), true);
        house(cx + 8, 7, 6, hx('#9cb0c8'), hx('#3a3446'), false);
        pine(cx + 13, 8); fence(cx - 16, cx - 12); prints(cx - 8, cx + 4);
      } else if (sceneK === 'Square') {
        house(cx - 10, 7, 6, hx('#c9b18a'), hx('#5a2a2a'), true); house(cx + 10, 7, 7, hx('#9a8ab0'), hx('#2a2a40'), false);
        pine(cx, 16);
        for (const sx of [-5, 5]) { const x = X0(cx + sx), yb = gTop(x); rect(sc, x, yb - 6, 1, 7, hx('#2a2a34')); rect(sc, x - 1, yb - 8, 3, 2, hx('#2a2a34')); put(sc, x, yb - 7, WIN[2]); lights.push([x, yb - 7]); }
        prints(cx - 9, cx + 9);
      } else if (sceneK === 'Viaduct') {
        // Stone 3-arch viaduct bridge spanning the globe with pines below and a tiny chugging steam train above!
        pine(cx - 11, 10); pine(cx + 12, 9);
        const by0 = cy + gy - 5; viaductY = by0;
        const st = K.tones(hx('#8e8c9c'));
        for (let x = cx - r + 1; x <= cx + r - 1; x++) {
          if (!inDome(x, by0)) continue;
          const arch = Math.abs(((x - cx + 18) % 9) - 4);
          const archBot = by0 + (arch >= 3 ? 6 : 2 + Math.round(arch * 0.7));
          for (let y = by0; y <= Math.min(gTop(x), archBot); y++) if (inDome(x, y)) put(sc, x, y, y === by0 ? SNOW[3] : x % 9 === 0 ? st[3] : st[2]);
        }
      } else {
        // Lighthouse
        const rx = X0(cx - 2), ry = gTop(rx) + 1;
        K.ell(sc, rx, ry, 10, 3.4, (x, y, nx, ny) => ny < -0.55 ? SNOW[2] : nx < -0.3 ? hx('#62647a') : hx('#46485c'));
        const tb = ry - 2, th = 7;
        for (let k = 0; k < th; k++) { const y = tb - k, hw = k < 4 ? 2 : 1 + (k < th - 3 ? 1 : 0); for (let q = -hw; q <= hw; q++) put(sc, rx + q, y, (k >> 1) % 2 ? (q > 0 ? hx('#8a2a2a') : hx('#c03c36')) : (q > 0 ? hx('#b4aaa6') : hx('#ece4d8'))); }
        rect(sc, rx - 2, tb - th, 5, 1, hx('#2a2a34')); rect(sc, rx - 1, tb - th - 3, 3, 3, WIN[2]); put(sc, rx - 1, tb - th - 3, hx('#2a2a34')); put(sc, rx + 1, tb - th - 3, hx('#2a2a34'));
        rect(sc, rx - 1, tb - th - 4, 3, 1, hx('#8a2a2a')); put(sc, rx, tb - th - 5, hx('#8a2a2a'));
        lights.push([rx, tb - th - 2]); pine(cx + 11, 9);
      }
      // Front snow drift
      {
        const dc = cx + driftX * r, hw = r * 0.34;
        for (let x = Math.floor(dc - hw); x <= Math.ceil(dc + hw); x++) {
          const u = (x + 0.5 - dc) / hw; if (u * u >= 1) continue;
          const hgt = driftH * (1 - u * u) * (1 - 0.25 * u), top = gTop(x) + 2 - Math.round(hgt), lit = u < 0.15;
          for (let y = top; y <= gTop(x) + 2; y++) put(sc, x, y, y === top ? (lit ? SNOW[3] : SNOW[2]) : y === top + 1 && lit ? SNOW[2] : SNOW[1]);
        }
      }
      const lamp = sceneK === 'Lighthouse' ? lights[lights.length - 1] : null;
      for (let i = 0; i < dome.length; i += 2) {
        const x = dome[i], y = dome[i + 1];
        const v = (y - (cy - r)) / (r + by), b = Math.min(3, Math.floor(v * 4 + (X.dith4(x, y) - 0.5) * 0.5));
        inner.d[y * n + x] = W[b];
      }
      // Optional crescent moon or aurora ribbon in dome sky
      if (hasMoon) {
        const mx = X0(cx + 7), my = cy - 9;
        K.ell(inner, mx, my, 2.6, 2.6, () => hx('#fff2c4'));
        K.ell(inner, mx + 1.2, my - 0.4, 2.2, 2.2, () => W[0]);
      }
      if (waterK === 'Aurora') {
        for (let x = cx - r + 3; x <= cx + r - 3; x++) {
          const ay = Math.round(cy - 8 + Math.sin(x * 0.24) * 2.5);
          for (let j = 0; j < 4; j++) if (inDome(x, ay + j)) inner.d[(ay + j) * n + x] = mix(inner.d[(ay + j) * n + x], j < 2 ? hx('#4ad8a8') : hx('#8a68e0'), 0.4 - j * 0.08);
        }
      }
      for (const [lx, ly] of lights) K.glow(inner, lx + 0.5, ly + 0.5, lamp ? 7 : 4.5, WIN[0], 3, lamp ? 0.3 : 0.22);
      for (let x = cx - r; x <= cx + r; x++) {
        const top = gTop(x), sl = gTop(x - 1) - gTop(x + 1), facing = sl > 0 || (sl === 0 && x < cx + 3), away = sl < 0;
        for (let y = top; y < cy + by; y++) if (inDome(x, y)) {
          const dep = y - top, low = cy + by - 1 - y;
          inner.d[y * n + x] = dep === 0 ? (facing ? SNOW[3] : away ? SNOW[1] : SNOW[2]) : dep === 1 ? (facing ? SNOW[2] : SNOW[1]) : low < 2 || (low === 2 && ((x + y) & 1)) ? SNOW[0] : SNOW[1];
        }
      }
      for (let i = 0; i < steps.length; i += 2) { const x = steps[i], y = gTop(x) + steps[i + 1]; if (inDome(x, y)) inner.d[y * n + x] = hx('#5e6e96'); }
      for (let i = 0; i < n * n; i++) if (sc.d[i] && inner.d[i]) inner.d[i] = sc.d[i];

      const floor0 = new Float32Array(2 * r + 1);
      for (let q = -r; q <= r; q++) {
        const x = cx + q; let y = cy - r;
        while (y < cy + by && !(sc.d[y * n + x] && inDome(x, y)) && y < gTop(x)) y++;
        floor0[q + r] = Math.min(y, cy + Math.sqrt(Math.max(0, r * r - q * q)) - 1) - cy;
      }
      const floor = floor0.slice(), cap = new Float32Array(2 * r + 1), CAPMAX = flurryK === 'Blizzard' ? 3.2 : 2.5;
      const settle = q => {
        cap[q] = Math.min(CAPMAX, cap[q] + 0.42);
        if (q > 0) cap[q - 1] = Math.min(CAPMAX, cap[q - 1] + 0.14);
        if (q < 2 * r) cap[q + 1] = Math.min(CAPMAX, cap[q + 1] + 0.14);
        for (let j = Math.max(0, q - 1); j <= Math.min(2 * r, q + 1); j++) floor[j] = floor0[j] - Math.floor(cap[j]);
      };

      const N = flurryK === 'Blizzard' ? 120 : 90, flakes = [];
      for (let k = 0; k < N; k++) {
        const a = R.range(0, TAU), rr = Math.sqrt(R()) * (r - 2);
        flakes.push({
          x: Math.cos(a) * rr, y: Math.min(gy - 2, Math.sin(a) * rr), vx: 0, vy: 0,
          w: R.range(0.55, 1.45), ph: R.range(0, TAU), far: R.bool(0.3), land: false, gold: flurryK === 'Gold Dust' ? R.bool(0.55) : flurryK === 'Starfall' ? R.bool(0.45) : false,
        });
      }
      let landed = 0;
      for (let k = 0; k < N * 0.42; k++) {
        const f = flakes[k], q = Math.min(2 * r, Math.max(0, Math.round(R.range(-r * 0.85, r * 0.85)) + r));
        f.land = true; f.x = q - r; f.y = floor[q] - 1; settle(q); landed++;
      }
      let spin = flurryK === 'Blizzard' ? 0.55 : 0.25, shakeT = 0, shakes = 0, autoAt = 0, burstPt = null, burstLife = 0;
      function shake(px, py) {
        shakes++; shakeT = 0.9; spin = (shakes & 1 ? 1 : -1) * (0.55 + 0.45 * K.hash(shakes, 3, 9)); landed = 0; autoAt = 0;
        if (px !== undefined) { burstPt = [px - cx, py - cy]; burstLife = 0.65; }
        flakes.forEach((f, k) => {
          f.land = false;
          f.vx = (K.hash(k, shakes, 1) - 0.5) * 2.2;
          f.vy = -0.6 - K.hash(k, shakes, 2) * 1.4;
          if (burstPt) {
            const dx = f.x - burstPt[0], dy = f.y - burstPt[1], dd = Math.hypot(dx, dy) + 1;
            if (dd < 10) { f.vx += (dx / dd) * 1.5; f.vy += (dy / dd) * 1.5; }
          }
        });
      }

      return (t, dt) => {
        const k = Math.min(3, dt * 12), inp = g.input;
        for (const tp of inp.taps()) shake(tp.x * n, tp.y * n);
        const drag = inp.down && inp.inside;
        const mx = drag ? inp.x * n - cx : 0, my = drag ? inp.y * n - cy : 0;
        if (!autoAt && landed > N * 0.9) autoAt = t + 9;
        if (autoAt && t > autoAt) shake();
        if (shakeT > 0) { const kk = Math.pow(0.6, k); for (let q = 0; q <= 2 * r; q++) { cap[q] *= kk; floor[q] = floor0[q] - Math.floor(cap[q]); } }
        shakeT = Math.max(0, shakeT - dt);
        burstLife = Math.max(0, burstLife - dt);
        spin *= Math.pow(0.97, k);
        const ox = shakeT > 0 ? Math.round(Math.sin(shakeT * 34) * 1.6 * Math.min(1, shakeT * 2)) : 0;

        for (const f of flakes) {
          if (drag && f.land) {
            const dx = f.x - mx, dy = f.y - my;
            if (dx * dx + dy * dy < 85) { f.land = false; f.vy = -0.9; f.vx = -dy * 0.08; landed = Math.max(0, landed - 1); }
          }
          if (f.land) continue;
          if (drag) {
            const dx = mx - f.x, dy = my - f.y, dd = Math.hypot(dx, dy) + 1.5;
            if (dd < 15) { f.vx += (-dy / dd * 0.24 + dx / dd * 0.07) * k; f.vy += (dx / dd * 0.24 + dy / dd * 0.07) * k; }
          }
          f.vx += (-f.y * spin * 0.012 + Math.sin(t * 1.1 + f.ph) * 0.004) * k;
          f.vy += (f.x * spin * 0.012 + 0.0065 * f.w) * k;
          const dragF = Math.pow(0.94, k); f.vx *= dragF; f.vy *= dragF;
          f.x += f.vx * k; f.y += f.vy * k;
          const rr = Math.hypot(f.x, f.y), lim = r - 1.6;
          if (rr > lim) { f.x *= lim / rr; f.y *= lim / rr; const dot = (f.vx * f.x + f.vy * f.y) / (lim * lim); if (dot > 0) { f.vx -= dot * f.x; f.vy -= dot * f.y; } }
          const q = Math.max(-r, Math.min(r, Math.round(f.x))) + r;
          if (!drag && f.vy > 0 && shakeT === 0 && f.y >= floor[q] - 1) { f.land = true; f.x = q - r; f.y = floor[q] - 1; settle(q); landed++; }
        }

        d.set(bg.d);
        for (let i = 0; i < dome.length; i += 2) { const x = dome[i] + ox; if (x >= 0 && x < n) d[dome[i + 1] * n + x] = inner.d[dome[i + 1] * n + dome[i]]; }
        for (const [lx, ly] of lights) if (!lamp && K.hash(lx, ly, (t * 1.5) | 0) < 0.08) put(g, lx + ox, ly, WIN[0]);
        if (smokeSrc) {
          for (let s = 0; s < 3; s++) {
            const ph = (t * 0.7 + s * 0.33) % 1;
            const sx = Math.round(smokeSrc[0] + ox + Math.sin(ph * 4 + s) * 1.3 + ph * 2), sy = Math.round(smokeSrc[1] - ph * 6);
            if (inDome(sx - ox, sy) && sx >= 0 && sx < n) d[sy * n + sx] = mix(d[sy * n + sx], SNOW[2], 0.55 * (1 - ph));
          }
        }
        if (lamp) {
          const ph = t * 1.3, c = Math.cos(ph), lx = lamp[0] + ox, ly = lamp[1];
          if (Math.sin(ph) > 0.75) { K.glow(g, lx + 0.5, ly + 0.5, 5, WIN[2], 3, 0.5); put(g, lx, ly, WHITE); }
          const len = Math.abs(c) * r * 1.2, dir = Math.sign(c);
          for (let q = 2; q < len; q++) for (let w = -1; w <= 1; w++) {
            const x = lx + dir * q, y = ly + w + Math.round(q * 0.06 * w), dx = x + 0.5 - cx - ox, dy = y + 0.5 - cy;
            if (dx * dx + dy * dy < (r - 1) * (r - 1) && !sc.d[y * n + x - ox]) { const i = y * n + x; d[i] = mix(d[i], WIN[1], (w ? 0.18 : 0.32) * (1 - q / (len + 1))); }
          }
        }
        if (mill) {
          const [hx0, hy0] = mill, ma = t * (0.6 + Math.abs(spin) * 1.2);
          for (let s4 = 0; s4 < 4; s4++) {
            const a = ma + s4 * Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a);
            for (let q = 1; q <= 7; q++) for (const wv of q > 2 ? [0, 1] : [0]) {
              const x = Math.round(hx0 + ux * q - uy * wv) + ox, y = Math.round(hy0 + uy * q + ux * wv);
              if (inDome(x - ox, y)) put(g, x, y, wv ? hx('#c8bca8') : hx('#5a3a28'));
            }
          }
          put(g, hx0 + ox, hy0, hx('#2a2430'));
        }
        if (viaductY) {
          // Tiny steam train chugging across the viaduct with warm headlight & carriages
          const tx = cx - r + ((t * 5.5) % (2 * r + 14)) - 7;
          for (let car = 0; car < 3; car++) {
            const x0 = Math.round(tx - car * 5) + ox, cCol = car === 0 ? hx('#2c2836') : hx('#9e3236');
            for (let q = 0; q < 4; q++) {
              const px = x0 + q;
              if (inDome(px - ox, viaductY - 2) && px >= 0 && px < n) {
                d[(viaductY - 1) * n + px] = cCol;
                d[(viaductY - 2) * n + px] = q === 1 || q === 2 ? (car === 0 ? cCol : WIN[1]) : cCol;
              }
            }
          }
          // Puff of steam above engine
          const ex = Math.round(tx + 2) + ox;
          if (inDome(ex - ox, viaductY - 4) && ex >= 0 && ex < n) d[(viaductY - 4) * n + ex] = SNOW[3];
        }
        for (let q = 0; q <= 2 * r; q++) {
          const h = cap[q]; if (h < 0.35) continue;
          const x = cx - r + q + ox, y0 = cy + floor0[q] - 1, hh = Math.round(h);
          for (let j = 0; j < hh; j++) { const y = y0 - j; if (y >= 0 && x >= 0 && x < n && inDome(x - ox, y)) d[y * n + x] = j === hh - 1 && q > r + 4 ? SNOW[3] : j === hh - 1 ? WHITE : SNOW[2]; }
        }
        for (const f of flakes) {
          if (f.land) continue;
          const x = Math.round(cx + f.x) + ox, y = Math.round(cy + f.y);
          if (y >= cy + by || x < 0 || x >= n || y < 0) continue;
          const i = y * n + x;
          if (f.gold) {
            const tw = Math.sin(t * 5 + f.ph) > 0.2;
            d[i] = flurryK === 'Starfall' ? (tw ? hx('#a8ecff') : hx('#ffd67a')) : (tw ? hx('#fff2b4') : hx('#e8b244'));
          } else d[i] = f.far ? mix(d[i], SNOW[2], 0.6) : WHITE;
        }
        if (burstLife > 0 && burstPt) K.glow(g, cx + burstPt[0] + ox, cy + burstPt[1], 5 * burstLife, SNOW[3], 2, 0.3 * burstLife);
        for (let i = 0; i < glass.length; i += 3) {
          const x = glass[i] + ox, y = glass[i + 1], j = y * n + x, kind = glass[i + 2];
          if (x < 0 || x >= n) continue;
          d[j] = kind === 1 ? mix(d[j], SNOW[2], 0.4) : kind === 3 ? SNOW[3] : kind === 2 ? mix(d[j], SNOW[3], 0.3) : shade(d[j], 0.8);
        }
        put(g, spot[0] + ox, spot[1], SNOW[3]); put(g, spot[0] + ox + 1, spot[1], mix(d[spot[1] * n + spot[0] + ox + 1], SNOW[3], 0.5));
        blitLayer(d, n, baseOut.d, ox);
        // Music box wind-up brass key turning on the right side (crisp outlined butterfly key)
        if (baseStyleK === 'Music Box') {
          const kx = cx + Math.round(r * 0.92) + 1 + ox, ky = bTop + 4, wy = Math.max(1, Math.round(Math.abs(Math.sin(t * 2.5 + Math.abs(spin) * 3)) * 2.2));
          if (kx + 3 < n && kx >= 0) {
            rect(g, kx, ky - 1, 2, 3, ink);
            put(g, kx, ky, TRIM[2]); put(g, kx + 1, ky, TRIM[3]);
            rect(g, kx + 2, ky - wy - 1, 2, wy * 2 + 3, ink);
            rect(g, kx + 2, ky - wy, 1, wy * 2 + 1, TRIM[3]);
            put(g, kx + 2, ky + wy, TRIM[1]);
          }
        }

        // Extra trait 1: Base Plaque & Collar Accent
        if (plaqueK === 'Ruby Gem' || plaqueK === 'Sapphire Gem') {
          const gHi = plaqueK === 'Ruby Gem' ? hx('#ff9aa8') : hx('#9ad8ff');
          const gMd = plaqueK === 'Ruby Gem' ? hx('#d92644') : hx('#2a68d8');
          const gDk = plaqueK === 'Ruby Gem' ? hx('#741022') : hx('#122c74');
          const px0 = cx + ox, py0 = bTop + 5;
          rect(g, px0 - 2, py0 - 1, 5, 3, ink);
          rect(g, px0 - 1, py0 - 1, 3, 3, gMd);
          put(g, px0 - 1, py0 - 1, gHi);
          put(g, px0 + 1, py0 + 1, gDk);
          if (((t * 4) | 0) % 4 === 0) put(g, px0, py0 - 1, WHITE);
        } else if (plaqueK === 'Pearl Trim' || plaqueK === 'Silver Filigree') {
          const cHi = plaqueK === 'Pearl Trim' ? hx('#fff8ec') : hx('#eef4fc');
          const cMd = plaqueK === 'Pearl Trim' ? hx('#d4c8b4') : hx('#9cb0c8');
          for (let dx = -12; dx <= 12; dx += 3) {
            put(g, cx + dx + ox, bTop, (dx === 0 || ((dx + ((t * 4) | 0)) & 3) === 0) ? cHi : cMd);
          }
        }

        // Extra trait 2: Tabletop Prop beside base
        if (propK !== 'None') {
          const px = propSide < 0 ? Math.max(4, cx - r - 1) : Math.min(n - 5, cx + r + 1);
          const py = bBot - 1;
          if (propK === 'Holly Sprig') {
            const l1 = hx('#245a36'), l2 = hx('#3e8a4c'), ber = hx('#e02c3c'), bHi = hx('#ff9098');
            put(g, px - 2, py, l1); put(g, px - 1, py - 1, l2); put(g, px + 1, py - 1, l2); put(g, px + 2, py, l1);
            put(g, px - 1, py, ber); put(g, px + 1, py, ber); put(g, px, py - 1, bHi);
          } else if (propK === 'Tea Candle') {
            const cup = hx('#d4a84a'), wax = hx('#f8f0dc'), flk = ((t * 9) | 0) & 1;
            rect(g, px - 2, py - 1, 5, 2, cup);
            rect(g, px - 1, py - 2, 3, 1, wax);
            K.glow(g, px + 0.5, py - 4, 3.8, hx('#ffb844'), 2, 0.32);
            put(g, px, py - 3, hx('#fff6c8'));
            put(g, px + (flk ? 0 : 1), py - 4, hx('#ff8c28'));
          } else if (propK === 'Pine Cone') {
            const p1 = hx('#4e2e1c'), p2 = hx('#8a5634'), p3 = hx('#e8eef8');
            rect(g, px - 2, py - 2, 4, 3, p1);
            put(g, px - 1, py - 3, p2); put(g, px, py - 3, p3);
            put(g, px - 1, py - 1, p2); put(g, px + 1, py - 1, p2); put(g, px, py - 2, p3);
          } else if (propK === 'Wrapped Gift') {
            const box = hx('#c82c3c'), boxD = hx('#7c1824'), rib = hx('#ffd454');
            rect(g, px - 2, py - 3, 5, 4, box);
            rect(g, px + 2, py - 3, 1, 4, boxD);
            rect(g, px, py - 3, 1, 4, rib);
            rect(g, px - 2, py - 2, 5, 1, rib);
            put(g, px - 1, py - 4, rib); put(g, px + 1, py - 4, rib);
          }
        }

        // Rare Find overlays inside the Snow Globe dome (respecting shake ox & inDome!)
        if (rfSG.tier === 1) {
          // Rare · Wishing Star: radiant golden shooting star arcing cleanly across upper dome sky!
          const prog = (t * 0.42) % 1;
          const sx = Math.round(cx + sgStarDir * (-11 + prog * 22)) + ox;
          const sy = Math.round(cy - 12 + Math.sin(prog * Math.PI) * -2 + prog * 4);
          const gHi = hx('#fff8d4'), gMd = hx('#ffd452'), gDk = hx('#d98826');
          for (let q = 1; q <= 7; q++) {
            const tx0 = sx - sgStarDir * q, ty0 = sy - Math.round(q * 0.25);
            if (inDome(tx0 - ox, ty0)) put(g, tx0, ty0, q < 3 ? gHi : q < 5 ? gMd : gDk);
          }
          if (inDome(sx - ox, sy)) {
            put(g, sx, sy, WHITE);
            if (inDome(sx - 1 - ox, sy)) put(g, sx - 1, sy, gHi);
            if (inDome(sx + 1 - ox, sy)) put(g, sx + 1, sy, gHi);
            if (inDome(sx - ox, sy - 1)) put(g, sx, sy - 1, gHi);
            if (inDome(sx - ox, sy + 1)) put(g, sx, sy + 1, gHi);
          }
        } else if (rfSG.tier === 2) {
          // Secret · Santa Sleigh: tiny crimson sleigh + glowing-nose reindeer gliding across dome sky!
          const u = ((t * 0.24) % 1);
          const sx = Math.round(cx + sgSleighDir * (-13 + u * 26)) + ox;
          const sy = Math.round(cy - 10 + Math.sin(t * 2.2) * 1.6);
          const dir = sgSleighDir;
          const putD = (x, y, c) => { if (inDome(x - ox, y)) put(g, x, y, c); };
          const sRed = hx('#d82a38'), sGold = hx('#ffd854'), deer = hx('#9a643c'), nose = hx('#ff4a52');
          // Sleigh runners & crimson body
          putD(sx - dir * 3, sy + 1, sGold); putD(sx - dir * 2, sy + 1, sGold); putD(sx - dir * 1, sy + 1, sGold);
          putD(sx - dir * 3, sy, sRed); putD(sx - dir * 2, sy, sRed); putD(sx - dir * 1, sy, sRed);
          putD(sx - dir * 2, sy - 1, hx('#e8f0ff')); // tiny white trim/sack
          // Reins + leaping reindeer with glowing red nose!
          putD(sx, sy, sGold);
          const hop = ((t * 6) | 0) & 1;
          putD(sx + dir * 2, sy - hop, deer); putD(sx + dir * 3, sy - hop, deer);
          putD(sx + dir * 3, sy - 1 - hop, deer);
          putD(sx + dir * 4, sy - 1 - hop, nose);
          // Trailing golden stardust
          if (((t * 8) | 0) & 1) putD(sx - dir * 5, sy + 1, hx('#fff4b8'));
          putD(sx - dir * 6, sy, sGold);
        }
      };
    },
  });

  // ---------------------------------------------------------------- Kaleidoscope
  const SIN = new Float32Array(256);
  for (let i = 0; i < 256; i++) SIN[i] = Math.sin((i / 256) * TAU);
  const K256 = 256 / TAU;
  const packRgb = (r, g, b) => (0xff000000 | ((b > 255 ? 255 : b < 0 ? 0 : b | 0) << 16) | ((g > 255 ? 255 : g < 0 ? 0 : g | 0) << 8) | (r > 255 ? 255 : r < 0 ? 0 : r | 0)) >>> 0;

  const GLASS = {
    Jewel: ramp('#e03652 #f4ae3a #3c78e0'),
    'Sea Glass': ramp('#1eb2ba #3864d8 #b0ecd0'),
    Sunset: ramp('#f26048 #fad050 #9246ce'),
    Botanical: ramp('#249864 #d8c842 #e45c7c'),
    Opal: ramp('#c2e2ff #f492c2 #f8e498'),
  };
  const TUBES = { Brass: '#a8823a', 'Red Paper': '#a02e40', 'Blue Paper': '#2c4a8a', Wood: '#74482a', Slate: '#4e586c' };
  const LIGHTS = { Daylight: hx('#f2ecdc'), Candle: hx('#ffd49a'), Moonlight: hx('#cddcf6') };

  add({
    name: 'Kaleidoscope', countTraits: ["Frame","Bezel","Rare Find"], seed: 0, sizes: [40, 50], fps: 12,
    interactive: 'Tap to tumble the glass with a prism flash; drag around the eyepiece to twist the mirrors and tilt the beads.',
    recipe: 'Looking down a kaleidoscope: beads, faceted gems, filigree rings or ribbon swirls tumble inside six-, eight-, ten-, twelve-fold or chiral pinwheel mirrors, framed in a brass barrel, octagonal box, open teleidoscope, tabletop stand or star bezel. Tap to tumble with a prism flash; drag to twist the mirrors and steer the glass.',
    make(R, U, g) {
      const { n, d } = g, c = n / 2;
      const leg = legOf(g, 'Kaleidoscope', ['Hypergrid Prism', 'Celestial Mandala', 'Liquid Oil Wheel']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls drawn unconditionally so R stream never shifts
      const frameK = wroll(g, R, 'Brass Barrel', [['Brass Barrel', 34], ['Octagon Box', 22], ['Teleidoscope', 18], ['Victorian Stand', 16], ['Star Aperture', 10]]);
      const mirrorOpt = wroll(g, R, 'Six-fold', [['Six-fold', 34], ['Eight-fold', 26], ['Ten-fold', 18], ['Twelve-fold', 12], ['Pinwheel', 10]]);
      const styleK = wroll(g, R, 'Beads & Chips', [['Beads & Chips', 38], ['Faceted Gems', 24], ['Filigree', 20], ['Ribbon Swirl', 18]]);
      const glassK = wroll(g, R, 'Jewel', [['Jewel', 30], ['Sea Glass', 24], ['Sunset', 20], ['Botanical', 16], ['Opal', 10]]);
      const tubeK = roll(g, R, 'Brass', Object.keys(TUBES));
      const lightK = roll(g, R, 'Daylight', Object.keys(LIGHTS));
      const count = R.int(5, 7), off = g.home ? 0 : R.int(0, 2);

      // ===================== LEGENDARY BRANCHES FOR KALEIDOSCOPE =====================
      if (leg) {
        const LR = leg.R;

        // ---------- LEGENDARY 0: Hypergrid Prism ----------
        if (leg.id === 0) {
          const gridK = LR.pick(['Arc Cyan', 'Solar Amber', 'Synth Magenta']);
          const horK = LR.pick(['Wireframe Peaks', 'Citadel Spires', 'Prism Monoliths']);
          const coreK = LR.pick(['Hex Lattice', 'Octa Prism', 'Orbital Halo']);
          T(g, 'Grid', gridK); T(g, 'Horizon', horK); T(g, 'Core', coreK); T(g, 'Frame', 'Cyber Visor');

          const PAL = {
            'Arc Cyan': {
              vd: ramp('#050918 #09122b #102046 #1a3468'),
              ne: ramp('#0d4a74 #16a4dc #38f2ff #d4feff'),
              ac: ramp('#c44e14 #ff8c28 #ffd46a'),
            },
            'Solar Amber': {
              vd: ramp('#0f0716 #1c0d28 #30163e #4e2252'),
              ne: ramp('#7c3410 #d86e18 #ffb838 #fff4cc'),
              ac: ramp('#14789c #26e4ff #c8fcff'),
            },
            'Synth Magenta': {
              vd: ramp('#09061a #140c30 #24144e #3e1e72'),
              ne: ramp('#6c145a #cc2698 #ff4cc8 #ffdcf8'),
              ac: ramp('#1488a8 #2cecff #ccfaff'),
            },
          }[gridK];
          const CH = ramp('#070a18 #10182e #1e2c4e #364c78');
          const { vd, ne, ac } = PAL;
          const rv = Math.round(n * 0.405), hy = Math.round(c + n * 0.05), oLim = n * 0.485;
          const coreY = Math.round(hy - rv * 0.48), coreR = Math.round(rv * 0.34);

          // Precompute chamfered obsidian cyber-visor bezel, electric sky & razor-lit horizon silhouettes
          const bg = new Uint32Array(n * n);
          const flr = []; // [idx, z, u, zStep, uScale, fadeBand, x, y]
          const skyStars = [];
          for (let k = 0; k < 20; k++) {
            const sx = Math.round(c + (LR() - 0.5) * rv * 1.6);
            const sy = Math.round(c - rv + 2 + LR() * Math.max(4, hy - (c - rv) - 6));
            if (Math.hypot(sx + 0.5 - c, sy + 0.5 - c) < rv - 2) skyStars.push([sx, sy, LR.range(0, TAU)]);
          }
          // Helper: silhouette height above horizon for each x inside viewport
          const silH = new Int16Array(n), silBase = new Int16Array(n);
          for (let x = 0; x < n; x++) {
            const dx = (x + 0.5 - c) / rv;
            let h = 0, base = 0;
            if (horK === 'Wireframe Peaks') {
              const p1 = Math.max(0, 1 - Math.abs(dx + 0.56) * 2.5) * 0.36;
              const p2 = Math.max(0, 1 - Math.abs(dx - 0.56) * 2.4) * 0.39;
              const p3 = Math.max(0, 1 - Math.abs(dx + 0.16) * 3.6) * 0.20;
              const p4 = Math.max(0, 1 - Math.abs(dx - 0.18) * 3.2) * 0.23;
              h = Math.round(Math.max(p1, p2, p3, p4) * rv);
            } else if (horK === 'Citadel Spires') {
              const adx = Math.abs(dx);
              if (adx > 0.62 && adx < 0.84) h = Math.round(rv * 0.38);
              else if (adx > 0.42 && adx <= 0.62) h = Math.round(rv * 0.24);
              else if (adx > 0.24 && adx <= 0.36) h = Math.round(rv * 0.32);
              else if (adx <= 0.24) h = Math.round(rv * 0.10);
              else h = Math.round(rv * 0.14);
            } else {
              // Prism Monoliths: floating faceted diamond crystal obelisks hovering above the electric horizon!
              const ad1 = Math.abs(dx + 0.56), ad2 = Math.abs(dx - 0.56);
              const ad = Math.min(ad1, ad2);
              if (ad < 0.17) {
                const span = (1 - ad / 0.17) * 0.24;
                h = Math.round((0.28 + span) * rv);
                base = Math.round((0.28 - span * 0.72) * rv);
              }
            }
            silH[x] = h; silBase[x] = base;
          }

          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - c, dy = y + 0.5 - c, rr = Math.hypot(dx, dy), i = y * n + x;
            if (rr >= rv) {
              const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.7071);
              if (oct >= oLim) {
                const onBus = Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.75 && oct < oLim + 3.2;
                bg[i] = onBus ? ne[1] : vd[0];
                continue;
              }
              const lit = (-dx - dy) / (rr * 1.414 + 0.01);
              if (rr < rv + 1.1) {
                const card = Math.abs(dx) < 1.1 || Math.abs(dy) < 1.1;
                bg[i] = card ? ac[2] : lit > 0 ? ne[2] : ne[1];
                continue;
              }
              let col = lit > 0.38 ? CH[3] : lit > -0.22 ? CH[2] : CH[1];
              if (oct > oLim - 1.15) col = lit > 0.1 ? ne[2] : ne[0];
              else if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.72 && rr > rv + 2) col = ne[0];
              bg[i] = col; continue;
            }
            if (y < hy) {
              const distH = hy - y, skySpan = Math.max(1, hy - (c - rv));
              const v = 1 - Math.min(1, distH / skySpan);
              const sh = silH[x], sb = silBase[x];
              const inSil = sh > 0 && distH <= sh && distH >= sb;
              if (inSil) {
                // Inside razor-lit neon horizon silhouette!
                const topDist = sh - distH, botDist = distH - sb;
                const prevH = x > 0 ? silH[x - 1] : sh, nextH = x < n - 1 ? silH[x + 1] : sh;
                const prevB = x > 0 ? silBase[x - 1] : sb, nextB = x < n - 1 ? silBase[x + 1] : sb;
                const onEdge = topDist === 0 || (sb > 0 && botDist === 0) || (distH > prevH) || (distH > nextH) || (sb > 0 && (distH < prevB || distH < nextB));
                if (onEdge) bg[i] = topDist === 0 ? ne[3] : ne[2];
                else if (horK === 'Wireframe Peaks' && ((x + y * 2) % 6 === 0 || (x - y * 2 + 128) % 7 === 0)) bg[i] = ne[0];
                else if (horK === 'Citadel Spires' && distH % 3 === 1 && (x & 1) === 0 && distH < sh - 1) bg[i] = distH > sh - 4 ? ac[1] : ne[1];
                else if (horK === 'Prism Monoliths') {
                  const midX = dx < 0 ? c - rv * 0.56 : c + rv * 0.56;
                  bg[i] = x < midX ? ne[0] : vd[1];
                  if (Math.abs(x + 0.5 - midX) < 0.7) bg[i] = ac[2];
                } else bg[i] = vd[0];
              } else {
                // Energy tether laser beams under floating Prism Monoliths
                if (horK === 'Prism Monoliths' && sb > 0 && distH < sb && (Math.abs(dx + rv * 0.56) < 0.75 || Math.abs(dx - rv * 0.56) < 0.75)) {
                  bg[i] = (distH & 1) ? ac[2] : ne[2];
                } else {
                  const b = Math.min(3, Math.floor(v * 4 + (X.dith4(x, y) - 0.5) * 0.45));
                  let col = vd[b];
                  if (distH === 1) col = mix(col, ne[1], 0.45);
                  else if (distH === 2) col = mix(col, ne[1], 0.22);
                  bg[i] = col;
                }
              }
            } else if (y === hy) {
              // Razor-crisp 1px electric horizon core line
              bg[i] = Math.abs(dx) < rv * 0.34 ? WHITE : Math.abs(dx) < rv * 0.72 ? ne[3] : ne[2];
            } else {
              // Exact pixel-crisp 3D perspective floor LUT (no horizon mud or double-thick lines!)
              const dyF = (y - hy) + 0.55;
              const z = (n * 0.165) / dyF;
              const zNext = (n * 0.165) / (dyF + 1.0);
              const uScale = z * 0.22;
              const u = dx * uScale;
              const fade = dyF < 2.1 ? 3 : dyF < 5.2 ? 2 : dyF < 10.5 ? 1 : 0;
              bg[i] = dyF < 2.5 ? vd[2] : dyF < 6.5 ? vd[1] : vd[0];
              flr.push(i, z, u, z - zNext, uScale, fade, x, y);
            }
          }

          // Typed-array perspective floor table for blazing-fast frames
          const FC = flr.length / 8;
          const fIdx = new Int32Array(FC), fZ = new Float32Array(FC), fU = new Float32Array(FC);
          const fDz = new Float32Array(FC), fUs = new Float32Array(FC);
          const fFade = new Uint8Array(FC), fX = new Int16Array(FC), fY = new Int16Array(FC);
          for (let j = 0, p = 0; j < flr.length; j += 8, p++) {
            fIdx[p] = flr[j]; fZ[p] = flr[j + 1]; fU[p] = flr[j + 2]; fDz[p] = flr[j + 3];
            fUs[p] = flr[j + 4]; fFade[p] = flr[j + 5]; fX[p] = flr[j + 6]; fY[p] = flr[j + 7];
          }
          // Precompute corner power-via nodes for live bezel pulse
          const vias = [
            [Math.round(c - oLim * 0.72), Math.round(c - oLim * 0.72)],
            [Math.round(c + oLim * 0.72), Math.round(c - oLim * 0.72)],
            [Math.round(c - oLim * 0.72), Math.round(c + oLim * 0.72)],
            [Math.round(c + oLim * 0.72), Math.round(c + oLim * 0.72)],
          ];
          const symN = coreK === 'Hex Lattice' ? 6 : coreK === 'Octa Prism' ? 8 : 4;
          const drawClip = (x, y, col) => {
            if (x < 0 || x >= n || y < 0 || y >= n) return;
            const ddx = x + 0.5 - c, ddy = y + 0.5 - c;
            if (ddx * ddx + ddy * ddy < (rv - 0.5) * (rv - 0.5)) d[y * n + x] = col;
          };

          let scroll = LR.range(0, 8), spin = LR.range(0, TAU), pulse = 0, speedBoost = 0, panX = 0, lastA = null;
          return (t, dt) => {
            const inp = g.input;
            for (const tp of inp.taps()) { pulse = 1.0; speedBoost = 5.5; spin += tp.x < 0.5 ? -0.7 : 0.7; }
            if (inp.down && inp.inside) {
              panX += ((inp.x - 0.5) * 1.4 - panX) * Math.min(1, dt * 10);
              const curA = Math.atan2(inp.y - 0.5, inp.x - 0.5);
              if (lastA !== null) {
                let da = curA - lastA;
                if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
                spin += da * 1.6;
              }
              lastA = curA;
            } else { lastA = null; panX *= Math.pow(0.88, dt * 12); }

            pulse = Math.max(0, pulse - dt * 1.35);
            speedBoost *= Math.pow(0.86, dt * 12);
            scroll += (1.9 + speedBoost) * dt;
            spin += (0.55 + speedBoost * 0.25) * dt;
            d.set(bg);

            // Twinkling cyber-void stars
            for (const [sx, sy, ph] of skyStars) {
              if (Math.sin(t * 3.5 + ph) > 0.25) d[sy * n + sx] = ph > 3.1 ? ac[2] : ne[3];
            }

            // Razor-crisp 1px 3D perspective neon wireframe floor + lightcycle highway trails!
            const hasP = pulse > 0.04, pZ = 0.8 + (1 - pulse) * 7.5;
            const trailZ1 = (scroll * 1.5) % 6 + 0.9, trailZ2 = ((scroll * 1.5 + 3.0) % 6) + 0.9;
            const cRefX = c + panX * 3;
            for (let p = 0; p < FC; p++) {
              const z = fZ[p], dzP = fDz[p], u = fU[p] + panX * z * 0.5, zm = z + scroll;
              // Pixel-space exact 1px check for longitudinal rays (prevents horizon mud!)
              const fu = u - Math.floor(u), du = fu < 0.5 ? fu : 1 - fu;
              const uLim = Math.min(0.32, fUs[p] * 0.56);
              const onU = du < uLim && fFade[p] < 3;
              // Exact pixel-row integer crossing for receding transverse gridlines (avoid solid band when dzP >= 0.72!)
              const onZ = fFade[p] < 3 && dzP < 0.72 && (Math.floor(zm) !== Math.floor(zm - dzP));
              const idx = fIdx[p];

              if (hasP && Math.abs(z - pZ) < Math.max(0.28, dzP * 1.1)) {
                d[idx] = (onU || onZ) ? WHITE : ac[2];
                continue;
              }
              if (onU && onZ) {
                d[idx] = fFade[p] >= 2 ? WHITE : ne[3];
                continue;
              }
              if (onU || onZ) {
                const lane = Math.abs(u) < 0.72 && onU && (Math.abs(z - trailZ1) < 0.95 || Math.abs(z - trailZ2) < 0.95);
                if (lane) d[idx] = ac[2];
                else if (Math.abs(u) < 0.16 && onU) d[idx] = ac[1];
                else d[idx] = fFade[p] >= 2 ? ne[3] : fFade[p] >= 1 ? ne[2] : ne[1];
                continue;
              }
              // Clean electric reflection shimmer right below the prism & horizon
              const rx = Math.abs(fX[p] - cRefX), dyH = fY[p] - hy;
              if (dyH === 1) {
                d[idx] = rx < rv * 0.36 ? ne[1] : mix(d[idx], ne[0], 0.5);
              } else if (rx < coreR * 0.55 && dyH < 7 && (dyH & 1) === 0) {
                d[idx] = mix(d[idx], rx < 2.2 ? ac[1] : ne[1], 0.32);
              }
            }

            // Electric horizon pulse flare at vanishing point
            const vpx = Math.round(c - panX * 4);
            for (let dx = -4; dx <= 4; dx++) {
              const px = vpx + dx;
              if (px >= 0 && px < n && Math.hypot(px + 0.5 - c, hy + 0.5 - c) < rv) {
                d[hy * n + px] = Math.abs(dx) <= 1 ? WHITE : Math.abs(dx) <= 2 ? ac[2] : ne[3];
              }
            }

            // Kaleidoscopic rotating Hard-Light Wireframe Prism suspended above the electric horizon!
            const kx = Math.round(cRefX), ky = coreY, pRad = coreR * (1 + pulse * 0.12);
            K.glow(g, kx, ky, pRad * 1.15, ne[2], 3, 0.24 + pulse * 0.18);
            if (coreK === 'Orbital Halo') {
              // Triple segmented Tron light-disc rings + rotating laser crosshairs
              for (let ring = 0; ring < 2; ring++) {
                const rr = pRad * (ring === 0 ? 1.0 : 0.62), dir = ring === 0 ? 1 : -1;
                const col = ring === 0 ? ne[2] : ac[1];
                for (let s = 0; s < 32; s++) {
                  if ((s % 8) === 7) continue; // crisp segmented hard-light arcs
                  const a = spin * dir + (s / 32) * TAU;
                  drawClip(Math.round(kx + Math.cos(a) * rr), Math.round(ky + Math.sin(a) * rr), (s % 8) === 0 ? WHITE : col);
                }
              }
              for (let s = 0; s < 4; s++) {
                const a = -spin * 0.7 + (s * TAU) / 4;
                X.line(g, Math.round(kx + Math.cos(a) * 2.5), Math.round(ky + Math.sin(a) * 2.5),
                  Math.round(kx + Math.cos(a) * (pRad + 1.5)), Math.round(ky + Math.sin(a) * (pRad + 1.5)),
                  (x, y) => drawClip(x, y, s & 1 ? ne[3] : ac[2]));
              }
            } else {
              // Hex Lattice (6-fold) or Octa Prism (8-fold): crisp rotating kaleidoscope laser wireframe polygon + star spokes!
              const rOut = pRad, rIn = pRad * (coreK === 'Hex Lattice' ? 0.52 : 0.45);
              let prevOx = 0, prevOy = 0, firstOx = 0, firstOy = 0;
              for (let s = 0; s < symN; s++) {
                const a0 = spin + (s * TAU) / symN, a1 = a0 + Math.PI / symN;
                const ox = Math.round(kx + Math.cos(a0) * rOut), oy = Math.round(ky + Math.sin(a0) * rOut);
                const ix = Math.round(kx + Math.cos(a1) * rIn), iy = Math.round(ky + Math.sin(a1) * rIn);
                const nx = Math.round(kx + Math.cos(a0 + TAU / symN) * rOut), ny = Math.round(ky + Math.sin(a0 + TAU / symN) * rOut);
                // Outer crisp wireframe edge
                X.line(g, ox, oy, nx, ny, (x, y) => drawClip(x, y, ne[2]));
                // Star-facet laser vectors to inner ring & core
                X.line(g, ox, oy, ix, iy, (x, y) => drawClip(x, y, s & 1 ? ne[3] : ac[1]));
                X.line(g, ix, iy, nx, ny, (x, y) => drawClip(x, y, s & 1 ? ac[1] : ne[3]));
                if (coreK === 'Octa Prism' || (s & 1) === 0) {
                  X.line(g, kx, ky, ix, iy, (x, y) => drawClip(x, y, ne[1]));
                }
                drawClip(ox, oy, WHITE);
                drawClip(ix, iy, ac[2]);
                if (s === 0) { firstOx = ox; firstOy = oy; }
                prevOx = ox; prevOy = oy;
              }
              void firstOx; void firstOy; void prevOx; void prevOy;
            }
            // Razor-hot kaleidoscopic prism center core
            drawClip(kx, ky, WHITE);
            drawClip(kx - 1, ky, ne[3]); drawClip(kx + 1, ky, ne[3]);
            drawClip(kx, ky - 1, ac[2]); drawClip(kx, ky + 1, ac[2]);

            // Pulsing corner circuit-bus power vias on outer cyber-visor bezel
            const viaOn = ((t * 3) | 0) & 3;
            for (let k = 0; k < 4; k++) {
              const [vx, vy] = vias[k];
              if (vx >= 0 && vx < n && vy >= 0 && vy < n) d[vy * n + vx] = (k === viaOn || pulse > 0.3) ? WHITE : ac[1];
            }
          };
        }

        // ---------- LEGENDARY 1: Celestial Mandala ----------
        if (leg.id === 1) {
          const ordK = LR.pick(['Hexagram', 'Octagram', 'Sunburst']);
          const skyK = LR.pick(['Midnight Gold', 'Eclipse Crimson', 'Aurora Ink']);
          const bezK = LR.pick(['Engraved Brass', 'Burnished Silver', 'Star-Chart Ivory']);
          T(g, 'Order', ordK); T(g, 'Sky', skyK); T(g, 'Bezel', bezK); T(g, 'Frame', 'Astrolabe');

          const SYM = ordK === 'Hexagram' ? 6 : ordK === 'Octagram' ? 8 : 12;
          const SK = {
            'Midnight Gold': [hx('#080b1e'), hx('#121a3e'), hx('#f4c454'), hx('#fff2c8')],
            'Eclipse Crimson': [hx('#160812'), hx('#2e1222'), hx('#f09c56'), hx('#ffe8d0')],
            'Aurora Ink': [hx('#07141e'), hx('#102a3c'), hx('#80e8f4'), hx('#ecfcff')],
          }[skyK];
          const BZ = {
            'Engraved Brass': K.tones(hx('#a88238')),
            'Burnished Silver': K.tones(hx('#8e9cb4')),
            'Star-Chart Ivory': K.tones(hx('#cfc2a4')),
          }[bezK];
          const rv = Math.round(n * 0.4), rf = n * 0.49;

          const bg = new Uint32Array(n * n), view = [];
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - c, dy = y + 0.5 - c, rr = Math.hypot(dx, dy), i = y * n + x;
            const a = Math.atan2(dy, dx);
            if (rr >= rf) { bg[i] = SK[0]; continue; }
            if (rr >= rv) {
              const lit = (-dx - dy) / (rr * 1.414 + 0.01);
              let col = lit > 0.35 ? BZ[3] : lit > -0.25 ? BZ[2] : BZ[1];
              // Degree tick engravings every 15 degrees
              if (rr > rv + 1 && rr < rf - 1 && Math.abs(((a + Math.PI) / (TAU / 24)) % 1 - 0.5) < 0.09) col = BZ[0];
              if (rr < rv + 1.1 || rr > rf - 1.1) col = SK[0];
              bg[i] = col; continue;
            }
            const vn = rr / rv;
            bg[i] = vn < 0.65 ? SK[1] : SK[0];
            view.push(i, dx / rv, dy / rv, vn, a < 0 ? a + TAU : a);
          }
          const V = view.length / 5, vIdx = new Int32Array(V), vVn = new Float32Array(V), vAng = new Float32Array(V);
          for (let j = 0, p = 0; j < view.length; j += 5, p++) { vIdx[p] = view[j]; vVn[p] = view[j + 3]; vAng[p] = view[j + 4]; }
          const halfSym = SYM >> 1, skMix = mix(SK[1], SK[2], 0.65);
          // Precomputed twinkling background stars inside mandala
          const stars = Array.from({ length: 34 }, () => {
            const a = LR.range(0, TAU), rr = Math.sqrt(LR()) * (rv - 2);
            return [Math.round(c + Math.cos(a) * rr), Math.round(c + Math.sin(a) * rr), LR.range(0, TAU)];
          });
          let turn = 0, pulse = 0, lastA = null;

          return (t, dt) => {
            const inp = g.input;
            for (const tp of inp.taps()) pulse = 1.0;
            if (inp.down && inp.inside) {
              const curA = Math.atan2(inp.y - 0.5, inp.x - 0.5);
              if (lastA !== null) {
                let da = curA - lastA;
                if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
                turn += da;
              }
              lastA = curA;
            } else lastA = null;
            pulse = Math.max(0, pulse - dt * 1.2);
            turn += dt * 0.28;
            d.set(bg);

            // Twinkling stars
            for (const [sx, sy, ph] of stars) if (sx >= 0 && sx < n && sy >= 0 && sy < n)
              d[sy * n + sx] = Math.sin(t * 3 + ph) > 0.2 ? SK[3] : mix(SK[1], SK[2], 0.45);

            // Clean sacred geometry astrolabe: crisp concentric rings, radial compass rays & star polygon
            const ring1 = 0.28, ring2 = 0.56, ring3 = 0.84, waveR = 1 - pulse, hasP = pulse > 0.05;
            const k1 = SYM * K256, t1 = turn * k1;
            for (let p = 0; p < V; p++) {
              const vn = vVn[p], a0 = vAng[p];
              const sVal = SIN[((a0 * k1 - t1 + 64) | 0) & 255];
              const starR = 0.42 + 0.14 * sVal;
              const onRay = vn > 0.22 && vn < 0.84 && sVal > 0.92;
              if (hasP && Math.abs(vn - waveR) < 0.055) d[vIdx[p]] = SK[3];
              else if (Math.abs(vn - ring1) < 0.035 || Math.abs(vn - ring2) < 0.032 || Math.abs(vn - ring3) < 0.035) d[vIdx[p]] = SK[2];
              else if (Math.abs(vn - starR) < 0.048) d[vIdx[p]] = SK[2];
              else if (onRay) d[vIdx[p]] = skMix;
            }
            // Symmetric lunar crescents placed cleanly in the outer zodiac channel (0.70*rv) - fast direct stamps!
            const moonCnt = Math.min(8, SYM), radM = rv * 0.7;
            for (let s = 0; s < moonCnt; s++) {
              const a = turn + (s * TAU) / moonCnt;
              const mx = Math.round(c + Math.cos(a) * radM), my = Math.round(c + Math.sin(a) * radM);
              const ox = Math.cos(a + 0.7) > 0 ? 1 : -1, oy = Math.sin(a + 0.7) > 0 ? 1 : -1;
              if (mx >= 2 && mx < n - 2 && my >= 2 && my < n - 2) {
                for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) d[(my + dy) * n + (mx + dx)] = SK[3];
                d[my * n + mx + ox] = SK[0]; d[(my + oy) * n + mx] = SK[0]; d[(my + oy) * n + mx + ox] = SK[0];
              }
            }
            // Glowing sun core (fast direct stamp)
            const ci = c | 0;
            for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
              const d2 = dx * dx + dy * dy;
              if (d2 > 18) continue;
              const idx = (ci + dy) * n + (ci + dx);
              d[idx] = d2 <= 2 ? WHITE : d2 <= 5 ? SK[3] : mix(d[idx], SK[2], d2 <= 10 ? 0.55 : 0.25);
            }
          };
        }

        // ---------- LEGENDARY 2: Liquid Oil Wheel ----------
        const mixK = LR.pick(['Lava Lamp', 'Peacock Oil', 'Acid Berry']);
        const symK = LR.pick(['Quad Swirl', 'Six-fold Bloom', 'Vortex']);
        const lensK = LR.pick(['Chrome Projector', 'Bakelite Black', 'Copper Ring']);
        T(g, 'Mix', mixK); T(g, 'Symmetry', symK); T(g, 'Lens', lensK); T(g, 'Frame', 'Projector');

        const OIL = {
          'Lava Lamp': [[240, 52, 134], [250, 128, 36], [255, 224, 72], [44, 14, 58]],
          'Peacock Oil': [[24, 196, 206], [56, 98, 232], [248, 184, 56], [14, 18, 52]],
          'Acid Berry': [[248, 84, 124], [156, 72, 236], [54, 212, 198], [46, 12, 34]],
        }[mixK];
        const LT = {
          'Chrome Projector': K.tones(hx('#96a0b0')),
          'Bakelite Black': K.tones(hx('#383440')),
          'Copper Ring': K.tones(hx('#b26642')),
        }[lensK];
        const mSym = symK === 'Quad Swirl' ? 4 : symK === 'Six-fold Bloom' ? 6 : 3;
        const rv = Math.round(n * 0.41), rf = n * 0.5;
        const bg = new Uint32Array(n * n), cells = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - c, dy = y + 0.5 - c, rr = Math.hypot(dx, dy), i = y * n + x;
          if (rr >= rf) { bg[i] = hx('#0c0912'); continue; }
          if (rr >= rv) {
            const lit = (-dx - dy) / (rr * 1.414 + 0.01);
            let col = rr < rv + 1.2 ? hx('#08060c') : lit > 0.45 ? LT[3] : lit > -0.2 ? LT[2] : LT[1];
            if (Math.abs(dx) < 1.2 && rr > rv + 2 && rr < rf - 1.5) col = LT[0]; // alignment notch
            bg[i] = col; continue;
          }
          const a = Math.atan2(dy, dx);
          cells.push(i, rr / rv, a < 0 ? a + TAU : a);
        }
        const OC = cells.length / 3, oIdx = new Int32Array(OC), oVn = new Float32Array(OC), oAng = new Float32Array(OC);
        for (let j = 0, p = 0; j < cells.length; j += 3, p++) { oIdx[p] = cells[j]; oVn[p] = cells[j + 1]; oAng[p] = cells[j + 2]; }
        const ph0 = LR.range(0, TAU) * K256, ph1 = LR.range(0, TAU) * K256, ph2 = LR.range(0, TAU) * K256;
        const isVortex = symK === 'Vortex';
        let swirl = 0, splash = 0, lastA = null;

        return (t, dt) => {
          const inp = g.input;
          for (const tp of inp.taps()) { splash = 1.0; swirl += tp.x < 0.5 ? -0.9 : 0.9; }
          if (inp.down && inp.inside) {
            const curA = Math.atan2(inp.y - 0.5, inp.x - 0.5);
            if (lastA !== null) {
              let da = curA - lastA;
              if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
              swirl += da * 1.3;
            }
            lastA = curA;
          } else lastA = null;
          splash = Math.max(0, splash - dt * 1.4);
          const tt = t * 0.75 + swirl, ttK = tt * K256, spK = splash * 5 * K256;
          d.set(bg);
          const c0 = OIL[0], c1 = OIL[1], c2 = OIL[2], base = OIL[3];
          for (let p = 0; p < OC; p++) {
            const vn = oVn[p], a = oAng[p];
            const twist = isVortex ? vn * 3.4 * K256 : SIN[((vn * 4 * K256 - ttK) | 0) & 255] * 22.4;
            const faK = a * mSym * K256 + ttK + twist;
            const w1 = SIN[((faK + ph0) | 0) & 255] * 0.5 + SIN[((vn * 6.5 * K256 - ttK * 1.3 + ph1 + 64) | 0) & 255] * 0.5;
            const w2 = SIN[((faK - vn * 5 * K256 + ttK * 0.9 + ph2 + 64) | 0) & 255] * 0.5 + SIN[((vn * 8 * K256 + spK) | 0) & 255] * 0.4;
            let r0 = base[0], g0 = base[1], b0 = base[2];
            if (w1 > 0.15) {
              const e = w1 < 0.3 ? 1.25 : 1.0;
              r0 = c0[0] * e; g0 = c0[1] * e; b0 = c0[2] * e;
            } else if (w2 > 0.1) {
              const e = w2 < 0.25 ? 1.22 : 1.0;
              r0 = c1[0] * e; g0 = c1[1] * e; b0 = c1[2] * e;
            }
            if (w1 > 0.52 || w2 > 0.55) { r0 = (r0 + c2[0]) * 0.68; g0 = (g0 + c2[1]) * 0.68; b0 = (b0 + c2[2]) * 0.68; }
            const vig = vn > 0.85 ? 0.62 : vn > 0.65 ? 0.85 : 1.02;
            d[oIdx[p]] = packRgb(r0 * vig, g0 * vig, b0 * vig);
          }
        };
      }

      // ===================== STANDARD KALEIDOSCOPE =====================
      T(g, 'Mirrors', mirrorOpt); T(g, 'Style', styleK); T(g, 'Glass', glassK); T(g, 'Frame', frameK);
      const rfKal = rareOf(g, 'Kaleidoscope', 'Prism Flare', 'Hidden Butterfly');
      T(g, 'Rare Find', rfKal.label);
      const kalE = extraOf(g, 'Kaleidoscope');
      const bezelK = g.home ? 'Plain Rim' : wpick(kalE, [['Plain Rim', 24], ['Brass Rivets', 22], ['Gem Compass', 20], ['Filigree Ring', 18], ['Moon Phases', 16]]);
      const glintK = g.home ? 'Clear Glass' : wpick(kalE, [['Clear Glass', 28], ['Curved Reflection', 26], ['Starburst Core', 24], ['Dust Motes', 22]]);
      T(g, 'Bezel', bezelK);
      T(g, 'Lens Glint', glintK);
      const kalFlySide = rfKal.tier === 2 ? (rfKal.R.bool(0.5) ? 1 : -1) : 1;
      const GC = GLASS[glassK], TT = K.tones(hx(TUBES[tubeK])), LT = LIGHTS[lightK];
      const m = { 'Six-fold': 3, 'Eight-fold': 4, 'Ten-fold': 5, 'Twelve-fold': 6, Pinwheel: 5 }[mirrorOpt];
      const chiral = mirrorOpt === 'Pinwheel';
      const rv = Math.round(n * (frameK === 'Teleidoscope' ? 0.44 : frameK === 'Victorian Stand' ? 0.36 : 0.39));
      const rf = n * (frameK === 'Teleidoscope' ? 0.49 : 0.52);
      const phi = Math.PI / m, sn = Math.sin(phi), cs = Math.cos(phi), AMB = hx('#0d0a13'), INK = hx('#08060c');
      const lr = (LT & 255) / 255, lg = (LT >> 8 & 255) / 255, lb = (LT >> 16 & 255) / 255;
      const G0 = [18 + 38 * lr, 14 + 34 * lg, 26 + 44 * lb];

      // Shapes matched to styleK so styles look structurally distinct!
      const SH = styleK === 'Faceted Gems' ? [2, 2, 4, 4] : styleK === 'Filigree' ? [3, 5, 5, 0] : styleK === 'Ribbon Swirl' ? [3, 3, 1, 5] : [0, 0, 1, 2, 3];
      const fit = Math.sqrt(phi / (Math.PI / 3));
      const bits = Array.from({ length: count }, (_, k) => {
        const a = R.range(0.15, 0.85) * phi, rr = Math.sqrt(R.range(0.08, 0.86)), col = GC[(k + off) % GC.length];
        const cr = (col & 255) * lr, cg = (col >> 8 & 255) * lg, cb = (col >> 16 & 255) * lb;
        const rad = R.range(0.21, 0.35) * fit;
        return { x: Math.cos(a) * rr, y: Math.sin(a) * rr, vx: 0, vy: 0, rad, R2: rad * rad * 1.3, sh: R.pick(SH), rot: R.range(0, TAU), w: 0, cr, cg, cb, co: 1, si: 0 };
      });

      const cells = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - c, dy = y + 0.5 - c, rr = Math.hypot(dx, dy);
        if (rr >= rv) continue;
        const v = rr / rv, fb = v < 0.34 ? 1.05 : v < 0.6 ? 0.88 : v < 0.82 ? 0.7 : 0.48;
        let a = Math.atan2(dy, dx); if (a < 0) a += TAU;
        cells.push(y * n + x, dx / rv, dy / rv, a, fb);
      }

      // Structurally distinct tube / aperture frames!
      const bg = new Uint32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - c, dy = y + 0.5 - c, rr = Math.hypot(dx, dy), i = y * n + x;
        const lit = (-dx - dy) / (rr * 1.414 + 0.01);
        if (frameK === 'Victorian Stand') {
          const ty = Math.round(n * 0.78);
          let col = y < ty ? hx('#1b162a') : y === ty ? hx('#8a6042') : hx('#563826');
          // Brass trunnion cradle posts on left & right of barrel
          if (y >= c && y <= ty + 2 && (Math.abs(Math.abs(dx) - (rv + 2.5)) < 1.6)) col = dx < 0 ? TT[3] : TT[1];
          if (y >= ty - 1 && y <= ty + 3 && Math.abs(dx) < rv + 4) col = y === ty - 1 ? TT[3] : TT[1];
          if (rr < rv + 3.2) col = rr < rv + 1.2 ? INK : lit > 0.3 ? TT[3] : lit > -0.3 ? TT[2] : TT[1];
          bg[i] = col; continue;
        }
        if (frameK === 'Octagon Box') {
          const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.7071);
          const oLim = n * 0.46;
          if (oct >= oLim) { bg[i] = AMB; continue; }
          if (rr < rv + 1.4) { bg[i] = INK; continue; }
          let col = lit > 0.45 ? TT[3] : lit > -0.1 ? TT[2] : lit > -0.55 ? TT[1] : TT[0];
          if (oct > oLim - 1.5) col = shade(col, 0.58);
          else if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.8 && rr > rv + 2) col = hx('#d8b058'); // mitered brass inlay
          bg[i] = col; continue;
        }
        if (frameK === 'Star Aperture') {
          const ang = Math.atan2(dy, dx), lob = rf * (0.93 + 0.07 * Math.cos(ang * 8));
          if (rr >= lob) { bg[i] = AMB; continue; }
          if (rr < rv + 1.4) { bg[i] = INK; continue; }
          let col = lit > 0.4 ? TT[3] : lit > -0.2 ? TT[2] : TT[1];
          // Pearl studs on each lobe
          const la = ((ang + Math.PI) / (TAU / 8)) % 1;
          if (Math.abs(rr - (rv + 3.2)) < 1.1 && Math.abs(la - 0.5) < 0.14) col = hx('#f4e8c4');
          bg[i] = col; continue;
        }
        // Brass Barrel & Teleidoscope
        if (rr >= rf) { bg[i] = (x + y) % 4 === 0 && rr > rf + 2 ? hx('#120e1a') : AMB; continue; }
        if (rr < rv + 1.5) { bg[i] = INK; continue; }
        const v = (rr - rv) / (rf - rv);
        let col = lit > 0.55 && v < 0.3 ? TT[3] : lit > 0.1 ? TT[2] : lit > -0.5 ? TT[1] : TT[0];
        if (rr > rf - 1.2) col = shade(col, 0.6);
        if (tubeK.endsWith('Paper') && K.hash(x, y, 5) < 0.06) col = hx('#e8c860');
        if (tubeK === 'Wood' && K.hash(Math.round(Math.atan2(dy, dx) * 9), 0, 2) < 0.3 && ((x + y) & 1)) col = shade(col, 0.82);
        if (tubeK === 'Brass' && v > 0.45 && v < 0.6) col = shade(col, 0.78);
        bg[i] = col;
      }

      const KC = cells.length / 5, kIdx = new Int32Array(KC), kF = new Float32Array(KC * 4);
      for (let j = 0, p = 0; j < cells.length; j += 5, p++) {
        kIdx[p] = cells[j];
        kF[p * 4] = cells[j + 1]; kF[p * 4 + 1] = cells[j + 2]; kF[p * 4 + 2] = cells[j + 3]; kF[p * 4 + 3] = cells[j + 4];
      }
      const invPhi = 1 / phi, maxSec = 2 * m - 1;
      const mats = new Float64Array(m * 8);
      let turn = 0, spin = 0.14, kick = 0, lastA = null, flash = 0, taps = 0;
      return (t, dt) => {
        const k = Math.min(3, dt * 12), inp = g.input;
        for (const tp of inp.taps()) {
          taps++; flash = 0.9;
          kick += tp.x < 0.5 ? -1.8 : 1.8;
          bits.forEach((b, idx) => {
            b.vx += (K.hash(idx, taps, 1) - 0.5) * 0.09;
            b.vy += (K.hash(idx, taps, 2) - 0.5) * 0.09;
            b.w += (K.hash(idx, taps, 3) - 0.5) * 0.25;
          });
        }
        let tiltX = 0, tiltY = 0;
        if (inp.inside && inp.down) {
          const curA = Math.atan2(inp.y - 0.5, inp.x - 0.5);
          if (lastA !== null) {
            let da = curA - lastA;
            if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
            kick += da * 5.5;
          }
          lastA = curA;
          tiltX = (inp.x - 0.5) * 0.008; tiltY = (inp.y - 0.5) * 0.008;
        } else lastA = null;

        flash = Math.max(0, flash - dt * 1.8);
        const push = kick * 0.1 * k; kick -= push; spin += (0.14 - spin) * 0.05 * k;
        turn += spin * dt + push * 0.65;

        const gx = Math.sin(turn) * 0.0014 + tiltX, gy = Math.cos(turn) * 0.0014 + tiltY;
        const dragB = Math.pow(0.9, k);
        for (const b of bits) {
          b.vx -= b.x * 0.0005 * k; b.vy -= b.y * 0.0005 * k;
          b.vx = (b.vx + gx * k) * dragB; b.vy = (b.vy + gy * k) * dragB;
          b.x += b.vx * k; b.y += b.vy * k; b.rot += (b.w + (b.vx - b.vy) * 3) * k; b.w *= 0.9;
        }
        for (let p = 0; p < bits.length; p++) for (let q = p + 1; q < bits.length; q++) {
          const a = bits[p], b = bits[q], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 1e-6, ov = (a.rad + b.rad) * 0.84 - dd;
          if (ov > 0) { const ux = dx / dd * ov * 0.4, uy = dy / dd * ov * 0.4; a.x -= ux; a.y -= uy; b.x += ux; b.y += uy; a.w += 0.002; b.w -= 0.002; }
        }
        for (const b of bits) {
          const m0 = -b.rad * 0.25;
          if (b.y < m0) { b.y = m0; b.vy = Math.max(0, b.vy); }
          const dw = b.x * sn - b.y * cs;
          if (dw < m0) { b.x += (m0 - dw) * sn; b.y -= (m0 - dw) * cs; }
          const rr = Math.hypot(b.x, b.y);
          if (rr > 1 - b.rad * 0.5) { b.x *= (1 - b.rad * 0.5) / rr; b.y *= (1 - b.rad * 0.5) / rr; }
          if (!(b.x === b.x && b.y === b.y)) { b.x = 0.5; b.y = 0.1; b.vx = b.vy = 0; }
          const invR = 1 / b.rad;
          b.co = Math.cos(b.rot) * invR; b.si = Math.sin(b.rot) * invR;
        }

        d.set(bg);
        const B = bits.length, tw = ((turn % TAU) + TAU) % TAU;
        for (let s2 = 0; s2 < 2 * m; s2++) {
          const flipS = !chiral && (s2 & 1);
          const A = (flipS ? s2 + 1 : s2) * phi + tw, ca = Math.cos(A), sa = Math.sin(A), o = s2 * 4;
          if (flipS) { mats[o] = ca; mats[o + 1] = sa; mats[o + 2] = sa; mats[o + 3] = -ca; }
          else { mats[o] = ca; mats[o + 1] = sa; mats[o + 2] = -sa; mats[o + 3] = ca; }
        }
        const fBoost = 1 + flash * 0.45, gr0 = G0[0], gg0 = G0[1], gb0 = G0[2];
        for (let p = 0, f = 0; p < KC; p++, f += 4) {
          let a = kF[f + 2] - tw; if (a < 0) a += TAU;
          let sec = (a * invPhi) | 0; if (sec > maxSec) sec = maxSec;
          const o = sec << 2, vx = kF[f], vy = kF[f + 1];
          const px = mats[o] * vx + mats[o + 1] * vy, py = mats[o + 2] * vx + mats[o + 3] * vy;
          let r0 = gr0, g0 = gg0, b0 = gb0;
          for (let q = 0; q < B; q++) {
            const b = bits[q], dx = px - b.x, dy = py - b.y;
            if (dx * dx + dy * dy > b.R2) continue;
            const u = dx * b.co + dy * b.si, v = -dx * b.si + dy * b.co, sh = b.sh;
            let w = 0;
            if (sh === 0) {
              const e2 = u * u + v * v; if (e2 >= 1) continue;
              w = e2 > 0.58 ? 1.05 : (e2 < 0.25 && dx + dy < -b.rad * 0.35) ? 1.45 : 0.78;
            } else if (sh === 1) {
              const u2 = u * u, v2 = v * v, e = (u2 * u2 + v2 * v2) * 2.15; if (e >= 1) continue;
              w = e > 0.76 ? 1.05 : 0.78;
            } else if (sh === 2) {
              const e = Math.abs(u) * 0.9524 + Math.abs(v) * 1.6129; if (e >= 1) continue;
              w = e > 0.76 ? 1.05 : 0.78;
            } else if (sh === 3) {
              const au = Math.abs(u) - 0.62, ux = au > 0 ? au : 0, e2 = (ux * ux + v * v) * 5.6689; if (e2 >= 1) continue;
              w = e2 > 0.58 ? 1.05 : 0.78;
            } else if (sh === 4) {
              const e = Math.max(Math.abs(u), Math.abs(v) * 1.25); if (e >= 1) continue;
              w = e > 0.72 ? 1.35 : 0.78;
            } else {
              const d2 = u * u + v * v; if (d2 < 0.23 || d2 > 0.92) continue;
              w = d2 > 0.65 ? 1.08 : 0.85;
            }
            r0 += b.cr * w; g0 += b.cg * w; b0 += b.cb * w;
          }
          const fb = kF[f + 3] * fBoost;
          d[kIdx[p]] = packRgb(r0 * fb, g0 * fb, b0 * fb);
        }

        // Extra trait 1: Bezel ornamentation around eyepiece rim
        const bRad = rv + 2.4;
        if (bezelK === 'Brass Rivets') {
          const rHi = hx('#fff2b8'), rDk = hx('#7a561e');
          for (let q = 0; q < 8; q++) {
            const a = q * (TAU / 8);
            const rx = Math.round(c + Math.cos(a) * bRad), ry = Math.round(c + Math.sin(a) * bRad);
            put(g, rx, ry, rHi); put(g, rx + 1, ry + 1, rDk);
          }
        } else if (bezelK === 'Gem Compass') {
          const gCols = [hx('#f23c58'), hx('#54c4ff'), hx('#ffd84c'), hx('#c876ff')];
          for (let q = 0; q < 4; q++) {
            const a = q * (Math.PI * 0.5);
            const rx = Math.round(c + Math.cos(a) * bRad), ry = Math.round(c + Math.sin(a) * bRad);
            put(g, rx, ry, gCols[q]);
            put(g, rx - 1, ry, INK); put(g, rx + 1, ry, INK);
            if (((t * 4 + q) | 0) % 6 === 0) put(g, rx, ry - 1, WHITE);
          }
        } else if (bezelK === 'Filigree Ring') {
          const fGold = hx('#f2c85c'), fIv = hx('#fff4d8');
          for (let q = 0; q < 16; q++) {
            const a = q * (TAU / 16) + t * 0.15;
            put(g, Math.round(c + Math.cos(a) * (rv + 2.1)), Math.round(c + Math.sin(a) * (rv + 2.1)), (q & 1) ? fGold : fIv);
          }
        } else if (bezelK === 'Moon Phases') {
          const mCol = hx('#fff4cc');
          for (const ang of [-Math.PI * 0.72, -Math.PI * 0.5, -Math.PI * 0.28]) {
            const rx = Math.round(c + Math.cos(ang) * bRad), ry = Math.round(c + Math.sin(ang) * bRad);
            put(g, rx, ry, mCol); put(g, rx - 1, ry, mCol);
            if (ang === -Math.PI * 0.5) { put(g, rx, ry - 1, mCol); put(g, rx, ry + 1, mCol); }
          }
        }

        // Extra trait 2: Lens Glint optics
        if (glintK === 'Curved Reflection') {
          const gr = rv * 0.74;
          for (let q = 0; q < 7; q++) {
            const a = -2.45 + q * 0.14;
            const gx = Math.round(c + Math.cos(a) * gr), gy = Math.round(c + Math.sin(a) * gr);
            if (gx >= 0 && gx < n && gy >= 0 && gy < n) d[gy * n + gx] = mix(d[gy * n + gx], WHITE, q === 3 ? 0.65 : 0.35);
          }
        } else if (glintK === 'Starburst Core') {
          const arm = 2 + (((t * 4) | 0) & 1);
          const ic = Math.round(c);
          put(g, ic, ic, WHITE);
          for (let q = 1; q <= arm; q++) {
            const mixA = 0.75 - q * 0.18;
            if (ic + q < n) d[ic * n + ic + q] = mix(d[ic * n + ic + q], WHITE, mixA);
            if (ic - q >= 0) d[ic * n + ic - q] = mix(d[ic * n + ic - q], WHITE, mixA);
            if (ic + q < n) d[(ic + q) * n + ic] = mix(d[(ic + q) * n + ic], WHITE, mixA);
            if (ic - q >= 0) d[(ic - q) * n + ic] = mix(d[(ic - q) * n + ic], WHITE, mixA);
          }
        } else if (glintK === 'Dust Motes') {
          for (let q = 0; q < 5; q++) {
            const a = q * 1.3 + t * 0.45, rr = rv * (0.28 + (q % 3) * 0.22);
            const mx = Math.round(c + Math.cos(a) * rr), my = Math.round(c + Math.sin(a) * rr);
            if (mx >= 0 && mx < n && my >= 0 && my < n && Math.sin(t * 3 + q * 2) > 0) d[my * n + mx] = mix(d[my * n + mx], hx('#fff6d4'), 0.72);
          }
        }

        // Rare Find overlays on Kaleidoscope
        if (rfKal.tier === 1) {
          // Rare · Prism Flare: animated spectral rainbow-gold caustics & star glints dancing around the aperture rim!
          const pCols = [hx('#ff6c88'), hx('#ffd854'), hx('#6ee4ff'), hx('#c888ff')];
          for (let q = 0; q < 4; q++) {
            const a = t * 0.85 + q * (Math.PI * 0.5);
            const px = Math.round(c + Math.cos(a) * (rv + 1.2)), py = Math.round(c + Math.sin(a) * (rv + 1.2));
            const col = pCols[q];
            put(g, px, py, WHITE);
            put(g, px - 1, py, col); put(g, px + 1, py, col);
            put(g, px, py - 1, col); put(g, px, py + 1, col);
          }
        } else if (rfKal.tier === 2) {
          // Secret · Hidden Butterfly: jewel-winged butterfly perched on the upper kaleidoscope rim, fluttering gently!
          const ang = kalFlySide > 0 ? -0.68 : -Math.PI + 0.68;
          const bx = Math.round(c + Math.cos(ang) * (rv + 2.8));
          const by = Math.round(c + Math.sin(ang) * (rv + 2.8));
          const flap = ((t * 5.5) | 0) % 4;
          const wOut = flap < 2 ? 2 : 1;
          const wA = hx('#ff9a38'), wB = hx('#ffd858'), wC = hx('#4ec8ff');
          put(g, bx, by - 1, INK); put(g, bx, by, INK); put(g, bx, by + 1, INK);
          // Upper & lower jewel wings opening and closing gently
          put(g, bx - 1, by - 1, wA); put(g, bx + 1, by - 1, wA);
          put(g, bx - 1, by, wC); put(g, bx + 1, by, wC);
          if (wOut === 2) {
            put(g, bx - 2, by - 2, wB); put(g, bx + 2, by - 2, wB);
            put(g, bx - 2, by - 1, wA); put(g, bx + 2, by - 1, wA);
            put(g, bx - 2, by + 1, wC); put(g, bx + 2, by + 1, wC);
          }
          // Tiny antennae
          put(g, bx - 1, by - 2, wB); put(g, bx + 1, by - 2, wB);
        }
      };
    },
  });

  // ---------------------------------------------------------------- Record Player
  const VINYL = {
    'Classic Black': ramp('#0e0c13 #17141d #221e2a #3c3646 #6e6470 #ab9e9e #f6ece0'),
    Ruby: ramp('#2e0810 #4a101c #6a1a2a #9a3646 #c0606a #e8948a #fff0dc'),
    Cobalt: ramp('#081430 #10224c #1a3268 #345494 #6a84bc #a8b8dc #f4f0e6'),
    Amber: ramp('#2a1404 #4a2408 #6e3a10 #a06020 #c88a3c #f0c070 #fff2d0'),
  };
  const DECKS = { Walnut: '#7a4a2c', Cream: '#d8ccb0', Black: '#2a2830', Teal: '#2e6a6a', Orange: '#c0602a' };
  const LABELS = { Red: ['#c8323a', '#f0d8a0'], Gold: ['#d8a234', '#3a2a1a'], Blue: ['#3a64b8', '#f0e8d0'], Green: ['#3a8a54', '#f6ecc8'], Cream: ['#ece0c0', '#b8323a'] };
  const ROOMS2 = {
    Evening: ramp('#2a2034 #3a2a3a #5a3a2e #140e18'),
    'Night Lamp': ramp('#12182c #1c2238 #362e40 #080a12'),
    Afternoon: ramp('#5e4c5a #725a4c #947452 #1e1418'),
    Studio: ramp('#1a222c #283240 #424a56 #0c1016'),
  };

  add({
    name: 'Record Player', countTraits: ["Vinyl","Format","Setting","Rare Find"], seed: 0, sizes: [40, 50], fps: 12,
    interactive: 'Tap to lift/drop the needle or trigger a scratch pop; drag across the vinyl to scratch or cue the tonearm.',
    recipe: 'A spinning turntable seen at a slant: mid-century Hi-Fi plinth, open portable suitcase player, club DJ deck with strobe tower, sleek minimalist slab or retro speaker console, playing 12" LPs or 7" singles on black, coloured, splatter, split or bullseye vinyl. Tap to lift/drop the needle or scratch-pop; drag across the disc to scratch or cue.',
    make(R, U, g) {
      const { n, d } = g, s = n / 50;
      const leg = legOf(g, 'Record Player', ['Titanium Reference', 'Hologram Disc', 'Golden Master']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters from R first so R never shifts
      const modelK = wroll(g, R, 'Hi-Fi', [['Hi-Fi', 32], ['Suitcase', 22], ['DJ Deck', 20], ['Minimalist', 16], ['Console', 10]]);
      const deckK = roll(g, R, 'Walnut', Object.keys(DECKS));
      const vinK = wroll(g, R, 'Classic Black', [['Classic Black', 36], ['Ruby', 13], ['Cobalt', 13], ['Amber', 12], ['Splatter', 12], ['Split', 9], ['Bullseye', 5]]);
      const formatK = wroll(g, R, '12" LP', [['12" LP', 72], ['7" Single', 28]]);
      const labK = roll(g, R, 'Red', Object.keys(LABELS));
      const roomK = roll(g, R, 'Evening', Object.keys(ROOMS2));
      const gaps = [0.62 + R.range(0, 0.06), 0.74 + R.range(0, 0.06), 0.86 + R.range(0, 0.04)];
      const prog0 = g.home ? 0.3 : R.range(0.05, 0.7);
      const hoverInit = !g.home && R.bool(0.3);
      const waitInit = R.range(4, 7), rot0 = R.range(0, TAU), sheen = R.range(0, TAU);
      const splitCol = R.pick([hx('#d84852'), hx('#3c88c4'), hx('#e4b448'), hx('#e6dec8')]);

      const Q = 0.6;
      const METAL = ramp('#4a4a56 #7a7a88 #b4b6c4 #e6e8f2');

      // Helper: precompute platter pixels into typed arrays for zero-GC blazing-fast frames
      function buildPlatterCells(cx, cy, RR, PR) {
        const tmp = [];
        for (let y = Math.floor(cy - PR * Q - 1); y <= Math.ceil(cy + PR * Q + 1); y++) {
          if (y < 0 || y >= n) continue;
          for (let x = Math.floor(cx - PR - 1); x <= Math.ceil(cx + PR + 1); x++) {
            if (x < 0 || x >= n) continue;
            const u = (x + 0.5 - cx) / RR, v = (y + 0.5 - cy) / (RR * Q), rr = Math.hypot(u, v);
            if (rr > PR / RR) continue;
            tmp.push(y * n + x, rr, Math.atan2(v, u), v, Math.floor(rr * RR * 0.5));
          }
        }
        const C = tmp.length / 5;
        const idx = new Int32Array(C), ring = new Int16Array(C), rrA = new Float32Array(C), angA = new Float32Array(C), vA = new Float32Array(C);
        for (let j = 0, p = 0; j < tmp.length; j += 5, p++) {
          idx[p] = tmp[j]; rrA[p] = tmp[j + 1]; angA[p] = tmp[j + 2]; vA[p] = tmp[j + 3]; ring[p] = tmp[j + 4];
        }
        return { C, idx, rr: rrA, a: angA, v: vA, ring };
      }

      // ===================== LEGENDARY BRANCHES FOR RECORD PLAYER =====================
      if (leg) {
        const LR = leg.R;

        // ---------- LEGENDARY 0: Titanium Reference ----------
        if (leg.id === 0) {
          const alloyK = LR.pick(['Brushed Titanium', 'Dark Gunmetal', 'Damascus Steel']);
          const meterK = LR.pick(['Amber VU', 'Plasma Amber', 'Ice Blue VU']);
          const platK = LR.pick(['Lathed Grooves', 'Turbine Vents', 'Chrome Strobe']);
          T(g, 'Alloy', alloyK); T(g, 'Meter', meterK); T(g, 'Platter', platK); T(g, 'Speed', 'Direct Drive');

          const CHR = ramp('#1b2333 #3f4e68 #7e92b0 #c4d6ee #eef5ff #ffffff');
          const ALLOY = {
            'Brushed Titanium': {
              ch: ramp('#243044 #3e4e68 #627696 #90a6c4 #c4d6ec #eef5ff'),
              pl: ramp('#0c111c #1a2436 #2e3e58 #566c8e #9ab2d4 #e2eeff #ffffff'),
            },
            'Dark Gunmetal': {
              ch: ramp('#0c111c #172030 #27354c #405270 #6c82a4 #c6daf4'),
              pl: ramp('#141b28 #28344a #445674 #7288ac #b2c6e2 #eaf3ff #ffffff'),
            },
            'Damascus Steel': {
              ch: ramp('#141b2a #28364e #4a5e7e #7c92b4 #b8cce4 #eff6ff'),
              pl: ramp('#0e1420 #1e2a3e #3a4c6a #6a80a4 #aec4e0 #ecf4ff #ffffff'),
            },
          }[alloyK];
          const VU = {
            'Amber VU': ramp('#3a1806 #9a440c #e8861c #ffc240 #ffea8e #fff8de'),
            'Plasma Amber': ramp('#380c0a #a42610 #f2581c #ff9e36 #ffdc7c #fff5d8'),
            'Ice Blue VU': ramp('#081e3e #124a94 #248ef2 #6ed6ff #ccf4ff #f4fdff'),
          }[meterK];
          const { ch: CH, pl: PL } = ALLOY;
          const ink = hx('#080b14');

          const cx = Math.round(n * 0.40), cy = Math.round(n * 0.45), PR = n * 0.295, RR = PR * 0.88;
          const dx0 = Math.round(n * 0.05), dx1 = Math.round(n * 0.95);
          const top0 = Math.round(cy - PR * Q - 4 * s), top1 = Math.round(cy + PR * Q + 4.5 * s);
          const front = Math.max(5, Math.round(7.5 * s));
          const wallH = Math.round(n * 0.16);

          // Precompute sleek studio audiophile rack & CNC-machined billet titanium chassis
          const bg = { n, d: new Uint32Array(n * n) };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const bgC = y < wallH ? hx('#0b0f1b') : y === wallH ? hx('#26324a') : (y > top1 + front + 1 ? hx('#0d1220') : hx('#141c2c'));
            bg.d[y * n + x] = bgC;
          }
          // Cool upper-left steel spotlight across the studio backdrop
          K.glow(bg, n * 0.14, n * 0.06, n * 0.76, CHR[3], 5, 0.2);

          // Drop shadow under CNC deck & isolation feet
          K.ell(bg, (dx0 + dx1) * 0.5 + 1.5 * s, top1 + front + 1.5 * s, (dx1 - dx0) * 0.49, 2.4 * s, (x, y) => mix(bg.d[y * n + x], ink, 0.72));

          // Machined mirror-chrome isolation feet under the billet plinth
          const footY = top1 + front;
          for (const fx of [dx0 + Math.round(3 * s), dx1 - Math.round(7 * s)]) {
            const fw = Math.max(3, Math.round(4 * s)), fh = Math.max(2, Math.round(2.5 * s));
            rect(bg, fx - 1, footY, fw + 2, fh + 1, ink);
            rect(bg, fx, footY, fw, fh, CHR[1]);
            rect(bg, fx, footY, Math.max(1, fw >> 1), fh, CHR[3]);
            put(bg, fx, footY, CHR[5]);
          }

          // Chamfered CNC billet chassis body (top brushed surface + machined front fascia)
          const isDam = alloyK === 'Damascus Steel';
          for (let y = top0; y < top1 + front; y++) for (let x = dx0; x < dx1; x++) {
            const cTL = (x - dx0) + (y - top0), cTR = (dx1 - 1 - x) + (y - top0);
            const cBL = (x - dx0) + (top1 + front - 1 - y), cBR = (dx1 - 1 - x) + (top1 + front - 1 - y);
            if (cTL < 2 || cTR < 2 || cBL < 1 || cBR < 1) continue;
            const fr = y >= top1;
            let col;
            if (fr) {
              const glint = Math.abs(x - (dx0 + (dx1 - dx0) * 0.26)) < 3 * s;
              col = y === top1 ? (glint ? CHR[5] : CH[4]) : y === top1 + front - 1 ? CH[0] : (y === top1 + 2 && x < dx0 + Math.round((dx1 - dx0) * 0.52) ? CH[0] : (glint ? CH[3] : CH[1]));
            } else {
              const diag = (x - dx0) + (y - top0) * 1.4;
              const sheenBand = Math.abs(diag - (dx1 - dx0) * 0.30) < 3.5 * s || Math.abs(diag - (dx1 - dx0) * 0.90) < 2.5 * s;
              if (isDam) {
                const wave = Math.sin(x * 0.42 + Math.sin(y * 0.52) * 2.4) + Math.cos(y * 0.62 - x * 0.22);
                col = wave > 0.65 ? CH[4] : wave > -0.15 ? CH[2] : CH[1];
              } else {
                const brush = K.hash(x >> 2, y, 17) < 0.32;
                col = sheenBand ? CH[3] : brush ? CH[2] : CH[1];
              }
              if (y === top0 || x === dx0) col = (y === top0 && x < cx + PR * 0.65) ? CHR[5] : CH[4];
              else if (x === dx1 - 1) col = CH[0];
            }
            bg.d[y * n + x] = col;
          }
          // Crisp dark steel outline around chamfered chassis
          for (let x = dx0 + 1; x < dx1 - 1; x++) {
            if (top0 > 0) bg.d[(top0 - 1) * n + x] = ink;
            if (top1 + front < n) bg.d[(top1 + front) * n + x] = ink;
          }
          for (let y = top0 + 1; y < top1 + front - 1; y++) {
            if (dx0 > 0) bg.d[y * n + dx0 - 1] = ink;
            if (dx1 < n) bg.d[y * n + dx1] = ink;
          }
          // Machined chrome corner hex-bolts
          for (const [bx, by] of [[dx0 + 2, top0 + 2], [dx1 - 3, top0 + 2], [dx0 + 2, top1 - 2]]) {
            put(bg, bx, by, CHR[4]); put(bg, bx + 1, by, CH[0]);
          }

          // Front-left machined billet Start/Stop button & chrome rotary knob
          const btnX = dx0 + Math.round(3 * s), btnY = top1 + 2, btnW = Math.max(4, Math.round(5.5 * s)), btnH = Math.max(2, front - 4);
          rect(bg, btnX, btnY, btnW, btnH, CHR[3]); rect(bg, btnX, btnY, btnW, 1, CHR[5]);
          put(bg, btnX + 1, btnY + btnH - 1, VU[3]);
          const knX = btnX + btnW + Math.round(4.5 * s), knY = top1 + Math.round(front * 0.52);
          K.ell(bg, knX, knY, 2.0 * s, 1.7 * s, (x, y, nx, ny) => ny < -0.15 ? CHR[4] : nx < 0 ? CHR[2] : CHR[0]);

          // Right-bridge machined pitch fader rail
          const fdX = dx1 - Math.round(4 * s), fdY0 = Math.round(cy - 2 * s), fdH = Math.max(6, Math.round(10 * s));
          rect(bg, fdX, fdY0, 1, fdH, ink);
          rect(bg, fdX - 1, fdY0 + Math.round(fdH * 0.42), 3, 2, CHR[4]);
          put(bg, fdX, fdY0 + Math.round(fdH * 0.42), VU[3]);

          // Prominent recessed Glowing VU Meter Console cleanly framed inside front-right fascia!
          const vuW = Math.max(10, Math.round(14 * s)), vuH = Math.max(3, front - 3);
          const vuX = dx1 - vuW - Math.round(3 * s), vuY = top1 + 2;
          // Crisp warm light spill onto adjacent brushed fascia BEFORE drawing razor-sharp dark steel bezel
          K.glow(bg, vuX + vuW * 0.5, vuY + vuH * 0.5, vuW * 0.44, VU[3], 3, 0.18);
          rect(bg, vuX - 1, vuY - 1, vuW + 2, vuH + 2, ink);
          rect(bg, vuX - 1, vuY - 1, vuW + 2, 1, CHR[4]);

          // Crisp machined gunmetal & mirror-chrome platter skirt well (clean metallic rim!)
          K.ell(bg, cx, cy + 1.6 * s, PR + 0.9, PR * Q + 0.9, (x, y, nx, ny) => ny > 0.55 ? CHR[0] : nx < -0.2 ? CHR[3] : CHR[1]);

          const cells = buildPlatterCells(cx, cy, RR, PR);
          const L2 = K.layer(n);
          // Mirror-chrome gimbal tonearm pivot & arc geometry
          const PV = [PR * 1.18, -PR * 0.58], armL = PR * 1.24;
          const tip = th => [PV[0] + Math.cos(th) * armL, PV[1] + Math.sin(th) * armL];
          const scr = (tx, ty, h = 0) => [cx + tx, cy + ty * Q - h];
          let thOut = 0, thIn = 0;
          for (let th = Math.PI * 0.45; th < Math.PI * 1.4 && !thIn; th += 0.002) {
            const d0 = Math.hypot(...tip(th));
            if (!thOut && d0 < 0.91 * RR) thOut = th;
            if (d0 < 0.38 * RR) thIn = th;
          }
          if (!thOut) thOut = Math.PI * 0.78; if (!thIn) thIn = thOut + 0.4;

          const glints = Array.from({ length: 5 }, () => ({ a: LR.range(0, TAU), r: LR.range(0.42, 0.96), ph: LR.range(0, TAU) }));
          const isTurb = platK === 'Turbine Vents', isStrobe = platK === 'Chrome Strobe';
          let th = thOut + (thIn - thOut) * LR.range(0.15, 0.65), lift = 0, held = false;
          let rot = rot0, vel = 4.6, peak = 0.25, vuLvl = 0.45, spotOff = 0, lastX = null;

          return (t, dt) => {
            const k = Math.min(3, dt * 12), inp = g.input;
            for (const tp of inp.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              const dRec = Math.hypot((tx - cx) / PR, (ty - cy) / (PR * Q));
              if (dRec < 0.98) {
                vel = -7.8; peak = 1.0; vuLvl = 1.0;
              } else {
                held = !held; peak = 0.7;
              }
            }
            if (inp.down && inp.inside) {
              const tx = inp.x * n, ty = inp.y * n;
              if (tx > cx + PR * 0.72) {
                const ang = Math.atan2((ty - cy) / Q - PV[1], tx - cx - PV[0]);
                const norm = ang < 0 ? ang + TAU : ang;
                th = Math.max(Math.PI * 0.48, Math.min(thIn, norm));
                lift = 0.7;
              } else {
                if (lastX !== null) {
                  vel = (inp.x - lastX) * 62;
                  vuLvl = Math.min(1, vuLvl + Math.abs(inp.x - lastX) * 6);
                  peak = Math.max(peak, 0.55);
                }
                spotOff = (inp.x - 0.5) * 1.4;
              }
              lastX = inp.x;
            } else {
              lastX = null;
              vel += (4.6 - vel) * Math.min(1, dt * 5);
              spotOff *= Math.pow(0.9, k);
              lift = held ? Math.min(1, lift + 0.16 * k) : Math.max(0, lift - 0.16 * k);
              if (!held && lift === 0) {
                th += (thIn - thOut) / 65 * dt;
                if (th >= thIn) th = thOut;
              }
            }

            peak = Math.max(0, peak - dt * 1.5);
            const targetVu = 0.36 + 0.34 * Math.sin(t * 7.5) * Math.cos(t * 3.1) + 0.22 * Math.abs(Math.sin(t * 11.2)) + peak * 0.55;
            vuLvl += (Math.min(1, Math.max(0.08, targetVu)) - vuLvl) * Math.min(1, dt * 14);
            rot += vel * dt;
            d.set(bg.d);

            // Machined Gunmetal / Titanium / Damascus Platter with crisp diagonal anisotropic reflections!
            const ga = -2.42 + Math.sin(t * 0.45) * 0.28 + spotOff;
            const { C, idx: cIdx, rr: cRr, a: cA, v: cV, ring: cRing } = cells;
            const rotK = rot * K256;
            for (let p = 0; p < C; p++) {
              const rr = cRr[p], a = cA[p], v = cV[p];
              if (rr > 1) {
                // Machined CNC strobe rim with razor mirror-chrome teeth & subtle strobe pinpoint catch
                const teeth = SIN[((a * 30 * K256 - rotK) | 0) & 255];
                const strobeSpot = a > 2.05 && a < 2.45;
                let c = isStrobe
                  ? (teeth > -0.15 ? (v < 0 ? CHR[5] : CHR[4]) : CHR[1])
                  : (teeth > 0.1 ? (v < -0.1 ? CHR[4] : CHR[3]) : PL[0]);
                if (strobeSpot && teeth > 0.2) c = VU[4];
                d[cIdx[p]] = c; continue;
              }
              if (rr < 0.30) {
                // Heavy CNC Mirror-Chrome Center Stabilizer Weight / Record Clamp
                if (rr < 0.07) { d[cIdx[p]] = WHITE; continue; }
                if (rr > 0.26) { d[cIdx[p]] = VU[3]; continue; }
                const knurl = SIN[((a * 12 * K256 - rotK) | 0) & 255] > 0.2;
                const litC = v < -0.05;
                d[cIdx[p]] = rr < 0.16 ? (litC ? CHR[5] : CHR[3]) : (knurl ? (litC ? CHR[4] : CHR[2]) : CHR[0]);
                continue;
              }
              const laK = a * K256 - rotK;
              if (isTurb && rr > 0.46 && rr < 0.84) {
                // 6 machined radial turbine cutout slots revealing glowing under-platter backlight!
                const slot = SIN[((laK * 6) | 0) & 255];
                if (slot > 0.74) {
                  d[cIdx[p]] = slot > 0.88 ? VU[4] : VU[2];
                  continue;
                }
              }
              let c;
              if (isDam) {
                const dam = SIN[((laK * 4 + rr * 14 * K256) | 0) & 255] + SIN[((rr * 22 * K256 - laK * 2 + 64) | 0) & 255];
                c = dam > 0.65 ? PL[3] : dam > -0.25 ? PL[2] : PL[1];
              } else if (isStrobe) {
                c = rr > 0.88 ? CHR[3] : (cRing[p] & 1) ? PL[2] : PL[1];
                if (rr > 0.84 && rr <= 0.88 && SIN[((laK * 16) | 0) & 255] > 0.2) c = CHR[4];
              } else {
                const track = Math.abs(rr - 0.56) < 0.025 || Math.abs(rr - 0.78) < 0.025;
                c = track ? PL[0] : (cRing[p] & 1) ? PL[1] : PL[2];
              }
              // Razor-sharp twin anisotropic specular metal reflection sweeps!
              const off = Math.abs(((a - ga) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2);
              if (off < 0.28) {
                c = off < 0.055 ? PL[6] : off < 0.11 ? PL[5] : off < 0.19 ? PL[4] : PL[3];
              }
              d[cIdx[p]] = c;
            }

            // Subtle crisp metallic star-glints flashing across the spinning CNC platter
            for (const gl of glints) {
              const tw = Math.sin(t * 4.8 + gl.ph) + peak * 1.3;
              if (tw < 0.88) continue;
              const sa = gl.a + rot, gx = Math.round(cx + Math.cos(sa) * RR * gl.r), gy = Math.round(cy + Math.sin(sa) * RR * Q * gl.r);
              if (gx >= 1 && gx < n - 1 && gy >= 1 && gy < n - 1) d[gy * n + gx] = WHITE;
            }

            // Mirror-Chrome Precision Gimbal Tonearm (reusing L2 -> zero per-frame allocations!)
            L2.d.fill(0);
            const h = lift * 4.2 * s, [sx, sy] = tip(th), p0 = scr(PV[0], PV[1]), p1 = scr(sx, sy);
            const back = scr(PV[0] - Math.cos(th) * armL * 0.23, PV[1] - Math.sin(th) * armL * 0.23);
            if (h > 0.25) {
              const dk = (x, y, a) => { if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], ink, a); };
              X.line(g, p0[0] + 1, p0[1] + 1, p1[0] + 1, p1[1] + 1, (x, y) => { dk(x, y, 0.58 * lift); dk(x, y + 1, 0.32 * lift); });
            }
            K.ell(L2, p0[0], p0[1], 3.0 * s, 2.1 * s, (x, y, nx, ny) => ny < -0.2 ? CHR[4] : nx < 0 ? CHR[2] : CHR[1]);
            K.thick(L2, back[0], back[1] - h * 0.35, p0[0], p0[1] - 1, Math.max(2, Math.round(2.4 * s)), CHR[2]);
            X.line(L2, back[0], back[1] - h * 0.35 - 1, p0[0], p0[1] - 2, (x, y) => put(L2, x, y, CHR[5]));
            X.line(L2, p0[0], p0[1] - 1, p1[0], p1[1] - h, (x, y) => put(L2, x, y, CHR[5]));
            X.line(L2, p0[0], p0[1], p1[0], p1[1] - h + 1, (x, y) => { if (!L2.d[y * n + x]) put(L2, x, y, CHR[1]); });
            const hdX = Math.round(p1[0] + Math.cos(th) * 1.1 * s) - 2, hdY = Math.round(p1[1] - h) - 1;
            const hdW = Math.max(4, Math.round(4.4 * s)), hdH = Math.max(2, Math.round(2.5 * s));
            rect(L2, hdX, hdY, hdW, hdH, CHR[1]);
            rect(L2, hdX, hdY, hdW, 1, CHR[4]);
            put(L2, hdX + 1, hdY, WHITE);
            put(L2, hdX + hdW - 1, hdY + hdH - 1, VU[4]);
            K.ell(L2, p0[0], p0[1] - 1, 1.3 * s, 1, CHR[5]);
            put(L2, Math.round(p0[0]), Math.round(p0[1] - 1), held ? VU[2] : VU[4]);
            K.commit(g, L2, ink);

            // Live Backlit Glowing VU Meter Window with bouncing analog needle & peak glow!
            const glowBoost = peak > 0.15 ? 1 : 0;
            for (let y = vuY; y < vuY + vuH; y++) for (let x = vuX; x < vuX + vuW; x++) {
              const hot = x >= vuX + vuW - Math.max(2, Math.round(vuW * 0.24));
              const topRow = y === vuY;
              d[y * n + x] = topRow ? (hot ? VU[2] : VU[3]) : hot ? (vuLvl > 0.72 ? VU[5] : VU[2]) : (glowBoost ? VU[5] : VU[4]);
            }
            for (let tx = vuX + 2; tx < vuX + vuW - 1; tx += 3) put(g, tx, vuY, VU[0]);
            const pivX = vuX + (vuW >> 1), pivY = vuY + vuH - 1;
            const tipX = Math.round(vuX + 1 + vuLvl * (vuW - 3));
            X.line(g, pivX, pivY, tipX, vuY, (x, y) => put(g, x, y, ink));
            put(g, pivX, pivY, VU[0]);
            // Crisp machined strobe lamp turret pinpoint on front-left of platter
            const stX = Math.round(cx - PR * 0.94), stY = Math.round(cy + PR * Q * 0.78);
            put(g, stX - 1, stY, CHR[3]); put(g, stX - 1, stY + 1, CHR[1]);
            put(g, stX, stY, peak > 0.2 ? WHITE : VU[4]); put(g, stX, stY + 1, VU[2]);
          };
        }

        // ---------- LEGENDARY 1: Hologram Disc ----------
        if (leg.id === 1) {
          const specK = LR.pick(['Prism Cyan', 'Synth Rose', 'Solar Glass']);
          const deckM = LR.pick(['Obsidian Glass', 'Frosted Acrylic', 'Titanium Slate']);
          const projK = LR.pick(['Ring Wave', 'EQ Pillars', 'Orbital Arcs']);
          T(g, 'Spectrum', specK); T(g, 'Deck', deckM); T(g, 'Projection', projK); T(g, 'Speed', 'Optical');

          const SP = {
            'Prism Cyan': [hx('#2ce8f5'), hx('#a858ff'), hx('#ffcf5a'), hx('#e4ffff')],
            'Synth Rose': [hx('#ff48a4'), hx('#ff9c4a'), hx('#7458ff'), hx('#ffe8f8')],
            'Solar Glass': [hx('#ffba42'), hx('#4ce2ff'), hx('#f4749a'), hx('#fff6dc')],
          }[specK];
          const DK = {
            'Obsidian Glass': ramp('#101220 #1c2038 #2e3454 #525c86'),
            'Frosted Acrylic': ramp('#323c52 #52627e #7e94b4 #bad0ec'),
            'Titanium Slate': ramp('#222834 #3c4658 #627086 #96a8c0'),
          }[deckM];
          const ink = hx('#080a14');

          const cx = Math.round(n * 0.44), cy = Math.round(n * 0.56), RR = n * 0.31, PR = RR * 1.07;
          const bg = { n, d: new Uint32Array(n * n) };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const grid = (x % 8 === 0 || y % 8 === 0) && y < n * 0.25;
            bg.d[y * n + x] = y < n * 0.25 ? (grid ? hx('#121a30') : hx('#0a0e1c')) : hx('#101424');
          }
          K.glow(bg, cx, cy, RR * 1.8, SP[0], 5, 0.26);
          // Sleek beveled floating hexagonal/rounded futuristic deck
          const dx0 = Math.round(n * 0.08), dx1 = Math.round(n * 0.92), dy0 = Math.round(cy - PR * Q - 2 * s), dy1 = Math.round(cy + PR * Q + 4 * s);
          K.ell(bg, (dx0 + dx1) / 2, dy1 + 3 * s, (dx1 - dx0) * 0.46, 2.4 * s, (x, y) => mix(bg.d[y * n + x], SP[0], 0.32));
          for (let y = dy0; y <= dy1; y++) for (let x = dx0; x <= dx1; x++) {
            const cut = (x - dx0) + (y - dy0) < 3 || (dx1 - x) + (y - dy0) < 3 || (x - dx0) + (dy1 - y) < 3 || (dx1 - x) + (dy1 - y) < 3;
            if (cut) continue;
            const rim = y === dy0 || y === dy1 || x === dx0 || x === dx1;
            bg.d[y * n + x] = rim ? mix(DK[3], SP[0], 0.45) : (y > dy1 - 3 ? DK[0] : DK[1]);
          }
          const cells = buildPlatterCells(cx, cy, RR, PR), AL = K.layer(n);
          const dkSp1 = mix(DK[1], SP[1], 0.6);
          let rot = rot0, vel = 4.2, wave = 0, laserR = 0.65, lastX = null;

          return (t, dt) => {
            const inp = g.input;
            for (const tp of inp.taps()) { wave = 1.0; laserR = Math.max(0.42, Math.min(0.9, 0.45 + tp.x * 0.45)); vel = -6.5; }
            if (inp.down && inp.inside) {
              if (lastX !== null) vel = (inp.x - lastX) * 50;
              lastX = inp.x;
              laserR = Math.max(0.42, Math.min(0.92, Math.hypot((inp.x * n - cx) / RR, (inp.y * n - cy) / (RR * Q))));
            } else { lastX = null; vel += (4.2 - vel) * Math.min(1, dt * 4); }
            wave = Math.max(0, wave - dt * 1.4);
            rot += vel * dt;
            d.set(bg.d);

            // Translucent holographic spinning disc with prismatic interference rings
            const { C, idx: cIdx, rr: cRr, a: cA, ring: cRing } = cells;
            const wShift = (-t * 4 + wave * 6) * K256, rotK = rot * K256, wEdge = 1 - wave, hasW = wave > 0.05;
            for (let p = 0; p < C; p++) {
              const rr = cRr[p], a = cA[p];
              if (rr > 1) { d[cIdx[p]] = SIN[((a * 12 * K256 - rotK * 2) | 0) & 255] > 0 ? SP[0] : DK[2]; continue; }
              if (rr < 0.25) { d[cIdx[p]] = rr < 0.08 ? WHITE : SP[3]; continue; }
              const ph = SIN[((rr * 18 * K256 + wShift) | 0) & 255] + SIN[((a * 3 * K256 - rotK + 64) | 0) & 255];
              let c = ph > 0.7 ? SP[0] : ph > -0.2 ? dkSp1 : DK[0];
              if (hasW && Math.abs(rr - wEdge) < 0.07) c = SP[3];
              else if (Math.abs(rr - laserR) < 0.03) c = SP[2];
              else if (cRing[p] % 3 === 0) c = mix(c, SP[0], 0.32);
              d[cIdx[p]] = c;
            }
            // Hovering laser emitter arm on right projecting visible glowing beam onto groove
            const lx0 = Math.round(cx + RR * 1.15), ly0 = Math.round(cy - PR * Q * 0.82);
            const lx1 = Math.round(cx + RR * laserR * 0.82), ly1 = Math.round(cy + RR * laserR * Q * 0.35);
            AL.d.fill(0);
            K.ell(AL, lx0, ly0, 2.6 * s, 1.8 * s, () => DK[3]);
            put(AL, lx0, ly0, SP[0]);
            K.thick(AL, lx0, ly0, lx1, ly1 - 4, 2, DK[2]);
            X.line(AL, lx0, ly0 - 1, lx1, ly1 - 5, (x, y) => put(AL, x, y, DK[3]));
            rect(AL, lx1 - 1, ly1 - 5, 3, 2, SP[0]);
            K.commit(g, AL, ink);
            // Vertical laser beam hitting the disc + glowing contact spark!
            for (let k = 0; k <= 4; k++) put(g, lx1, ly1 - k, k === 0 ? WHITE : SP[2]);
            K.glow(g, lx1, ly1, 3.5 + wave * 2.5, SP[2], 2, 0.55);

            // Floating 3D Hologram Projection rising ABOVE the spinning platter!
            if (projK === 'EQ Pillars') {
              for (let b = 0; b < 8; b++) {
                const a = rot * 0.7 + (b * TAU) / 8, bx = Math.round(cx + Math.cos(a) * RR * 0.52), by = Math.round(cy + Math.sin(a) * RR * Q * 0.52);
                const h = Math.round(3 + (Math.sin(t * 6 + b * 1.3) * 0.5 + 0.5) * (6 + wave * 5));
                for (let q = 1; q <= h; q++) if (by - q >= 0 && bx >= 0 && bx < n) d[(by - q) * n + bx] = q === h ? WHITE : (b & 1 ? SP[0] : SP[1]);
              }
            } else if (projK === 'Orbital Arcs') {
              for (let k = 0; k < 2; k++) {
                const hy = cy - 5 - k * 5 - Math.sin(t * 3 + k) * 1.5, hR = RR * (0.62 - k * 0.18);
                for (let p = 0; p < 28; p++) {
                  const a = rot * (k ? -1 : 1) + (p / 28) * TAU;
                  const px = Math.round(cx + Math.cos(a) * hR), py = Math.round(hy + Math.sin(a) * hR * 0.38);
                  if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = p % 4 === 0 ? WHITE : SP[k];
                }
              }
            } else {
              // Ring Wave: rising glowing concentric hologram hoops
              for (let k = 0; k < 3; k++) {
                const ph = (t * 0.55 + k / 3) % 1, hy = cy - ph * 14, hR = RR * (0.28 + ph * 0.5);
                const col = k === 0 ? SP[0] : k === 1 ? SP[1] : SP[2];
                for (let p = 0; p < 24; p++) {
                  const a = (p / 24) * TAU, px = Math.round(cx + Math.cos(a) * hR), py = Math.round(hy + Math.sin(a) * hR * 0.35);
                  if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], col, 0.9 - ph * 0.55);
                }
              }
            }
          };
        }

        // ---------- LEGENDARY 2: Golden Master ----------
        const metK = LR.pick(['24k Gold', 'Platinum', 'Rose Gold']);
        const velK = LR.pick(['Royal Crimson', 'Midnight Navy', 'Deep Emerald']);
        const engK = LR.pick(['Sunburst', 'Laurel Rim', 'Mirror Cut']);
        T(g, 'Metal', metK); T(g, 'Velvet', velK); T(g, 'Engraving', engK); T(g, 'Speed', 'Master');

        const MET = {
          '24k Gold': ramp('#58380c #8e5e14 #c89226 #f2c64c #ffe688 #fff8d8'),
          Platinum: ramp('#323a4c #56647e #889ab8 #bccce4 #e4eefc #ffffff'),
          'Rose Gold': ramp('#542428 #8c4448 #c47272 #ea9e98 #ffd0c6 #fff2ec'),
        }[metK];
        const VEL = {
          'Royal Crimson': ramp('#220810 #3e101c #5e1a2c #120408'),
          'Midnight Navy': ramp('#0a1024 #142042 #223462 #060914'),
          'Deep Emerald': ramp('#0a1e1a #12362c #1e5242 #06100e'),
        }[velK];
        const JEWEL = metK === 'Platinum' ? hx('#3888ff') : metK === 'Rose Gold' ? hx('#ffb844') : hx('#e82c48');
        const ink = VEL[3];

        const cx = Math.round(n * 0.44), cy = Math.round(n * 0.52), RR = n * 0.32, PR = RR * 1.08;
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y < n * 0.16 ? VEL[0] : VEL[1];
        K.glow(bg, cx - 4, cy - 8, n * 0.72, MET[4], 5, 0.22);
        // Gilded velvet collector display plinth
        const dx0 = Math.round(n * 0.06), dx1 = Math.round(n * 0.94), dy0 = Math.round(cy - PR * Q - 3 * s), dy1 = Math.round(cy + PR * Q + 3.5 * s);
        K.ell(bg, (dx0 + dx1) / 2 + 2, dy1 + 3 * s, (dx1 - dx0) * 0.48, 2.5 * s, (x, y) => mix(bg.d[y * n + x], ink, 0.68));
        rect(bg, dx0, dy0, dx1 - dx0, dy1 - dy0, VEL[2]);
        rect(bg, dx0, dy1, dx1 - dx0, Math.round(3 * s), VEL[0]);
        // Double gilded molding border around velvet plinth
        rect(bg, dx0, dy0, dx1 - dx0, 1, MET[3]); rect(bg, dx0, dy1, dx1 - dx0, 1, MET[2]);
        rect(bg, dx0, dy0, 1, dy1 - dy0, MET[3]); rect(bg, dx1 - 1, dy0, 1, dy1 - dy0, MET[1]);
        K.ell(bg, cx, cy + 1.5 * s, PR + 0.6, PR * Q + 0.6, MET[1]);

        const cells = buildPlatterCells(cx, cy, RR, PR);
        // Precompute outlined jewelled gold tonearm sprite once in make() for ultra-fast frames!
        const armL = K.layer(n);
        const px0 = Math.round(cx + RR * 1.15), py0 = Math.round(cy - PR * Q * 0.72);
        const px1 = Math.round(cx + RR * 0.58), py1 = Math.round(cy + RR * Q * 0.42);
        K.ell(armL, px0, py0, 2.8 * s, 2 * s, (x, y, nx, ny) => ny < 0 ? MET[4] : MET[2]);
        put(armL, px0, py0, JEWEL);
        K.thick(armL, px0, py0, px1, py1, 2, MET[3]);
        X.line(armL, px0, py0 - 1, px1, py1 - 1, (x, y) => put(armL, x, y, MET[5]));
        rect(armL, px1 - 2, py1 - 2, 5, 3, MET[2]); rect(armL, px1 - 2, py1 - 2, 5, 1, MET[4]); put(armL, px1, py1 - 1, JEWEL);
        const armOut = K.layer(n); K.commit(armOut, armL, ink);
        const armPix = [];
        for (let i = 0; i < n * n; i++) if (armOut.d[i]) armPix.push(i, armOut.d[i]);
        const sparkles = Array.from({ length: 16 }, () => ({ a: LR.range(0, TAU), r: LR.range(0.38, 0.94), ph: LR.range(0, TAU) }));
        let rot = rot0, vel = 3.5, glint = 0, spotOff = 0, lastX = null;

        return (t, dt) => {
          const inp = g.input;
          for (const tp of inp.taps()) { glint = 1.0; vel = -5.5; }
          if (inp.down && inp.inside) {
            if (lastX !== null) vel = (inp.x - lastX) * 55;
            lastX = inp.x;
            spotOff = (inp.x - 0.5) * 1.4;
          } else { lastX = null; vel += (3.5 - vel) * Math.min(1, dt * 4); spotOff *= Math.pow(0.92, dt * 12); }
          glint = Math.max(0, glint - dt * 1.4);
          rot += vel * dt;
          d.set(bg.d);

          const ga = -2.1 + Math.sin(t * 0.5) * 0.35 + spotOff;
          const { C, idx: cIdx, rr: cRr, a: cA, ring: cRing } = cells;
          const isSun = engK === 'Sunburst', isLaur = engK === 'Laurel Rim', rotK = rot * K256;
          for (let p = 0; p < C; p++) {
            const rr = cRr[p], a = cA[p];
            if (rr > 1) { d[cIdx[p]] = SIN[((a * 36 * K256 - rotK) | 0) & 255] > 0 ? MET[4] : MET[2]; continue; }
            if (rr < 0.32) {
              d[cIdx[p]] = rr < 0.08 ? WHITE : rr < 0.16 ? JEWEL : rr > 0.28 ? MET[4] : VEL[1];
              continue;
            }
            const laK = a * K256 - rotK;
            let c = cRing[p] & 1 ? MET[1] : MET[2];
            if (isSun && SIN[((laK * 8) | 0) & 255] > 0.72) c = MET[3];
            if (isLaur && rr > 0.84 && SIN[((laK * 16) | 0) & 255] > 0.15) c = MET[4];
            const off = Math.abs(((a - ga) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2);
            if (off < 0.32) c = off < 0.06 ? MET[5] : off < 0.14 ? MET[4] : off < 0.24 ? MET[3] : MET[2];
            d[cIdx[p]] = c;
          }
          for (let j = 0; j < armPix.length; j += 2) d[armPix[j]] = armPix[j + 1];
          // Twinkling star-glints across the mirror-cut metal master!
          for (const sp of sparkles) {
            const tw = Math.sin(t * 4.5 + sp.ph) + glint * 1.2;
            if (tw < 0.72) continue;
            const sa = sp.a + rot, sx = Math.round(cx + Math.cos(sa) * RR * sp.r), sy = Math.round(cy + Math.sin(sa) * RR * Q * sp.r);
            if (sx >= 1 && sx < n - 1 && sy >= 1 && sy < n - 1) {
              d[sy * n + sx] = WHITE;
              if (tw > 1.05) { d[sy * n + sx - 1] = MET[4]; d[sy * n + sx + 1] = MET[4]; d[(sy - 1) * n + sx] = MET[4]; d[(sy + 1) * n + sx] = MET[4]; }
            }
          }
        };
      }

      // ===================== STANDARD RECORD PLAYER =====================
      T(g, 'Model', modelK); T(g, 'Vinyl', vinK); T(g, 'Format', formatK); T(g, 'Setting', roomK);
      const rfRP = rareOf(g, 'Record Player', 'Gold Record', 'Vinyl Cat');
      T(g, 'Rare Find', rfRP.label);
      const rpE = extraOf(g, 'Record Player');
      const vibeK = g.home ? 'Subtle Hum' : wpick(rpE, [['Subtle Hum', 24], ['Music Notes', 24], ['Equalizer', 20], ['Warm Dust', 16], ['Sound Waves', 16]]);
      const stickK = g.home ? 'None' : wpick(rpE, [['None', 26], ['Star Badge', 20], ['Lightning Bolt', 18], ['Heart Decal', 18], ['Checker Strip', 18]]);
      T(g, 'Sound', vibeK);
      T(g, 'Decal', stickK);
      const rpCatRight = rfRP.tier === 2 ? (rfRP.R.bool(0.5) ? true : false) : true;
      const DT = K.tones(hx(DECKS[deckK]));
      const LB = LABELS[labK].map(hx), LBT = K.tones(LB[0]), RM = ROOMS2[roomK], ink = RM[3];
      const is7 = formatK === '7" Single', speed = is7 ? 45 : 33;
      const V = VINYL[vinK] || VINYL['Classic Black'];
      const calm = vinK === 'Ruby' || vinK === 'Cobalt' || vinK === 'Amber';

      // Adjust layout geometry per turntable model for REAL structural diversity!
      const cx = Math.round(n * (modelK === 'Suitcase' ? 0.46 : modelK === 'Minimalist' ? 0.45 : 0.42));
      const cy = Math.round(n * (modelK === 'Suitcase' ? 0.61 : modelK === 'Console' ? 0.45 : 0.5));
      const PR = n * (modelK === 'Suitcase' ? 0.29 : 0.335);
      const RR = PR * (is7 ? 0.72 : 0.925);

      const bg = { n, d: new Uint32Array(n * n) };
      const wallH = Math.round(n * (modelK === 'Suitcase' ? 0.24 : 0.14));
      const top0 = Math.round(cy - PR * Q - 3 * s), top1 = Math.round(cy + PR * Q + (modelK === 'Console' ? 8 : 3) * s);
      const front = Math.round((modelK === 'Minimalist' ? 2 : 3.5) * s);
      const dx0 = Math.round(n * (modelK === 'Suitcase' ? 0.11 : 0.05)), dx1 = Math.round(n * (modelK === 'Suitcase' ? 0.89 : 0.95));

      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        bg.d[y * n + x] = y < wallH ? RM[0] : y === wallH ? mix(RM[2], LAMP, 0.3) : (K.hash(x >> 2, y, 3) < 0.12 ? shade(RM[2], 0.85) : RM[2]);
      }
      K.glow(bg, n * 0.08, n * 0.04, n * 0.82, LAMP, 5, 0.18);

      // Subtle desk prop for Afternoon / Night Lamp settings (leaning LP sleeve behind non-suitcase decks!)
      if (modelK !== 'Suitcase' && (roomK === 'Afternoon' || roomK === 'Night Lamp')) {
        const slx = Math.round(n * 0.07), sly = Math.round(n * 0.03), slw = Math.round(n * 0.28), slh = Math.max(4, top0 - sly);
        rect(bg, slx - 1, sly - 1, slw + 2, slh + 1, ink);
        rect(bg, slx, sly, slw, slh, LB[0]);
        rect(bg, slx, sly, 2, slh, LB[1]);
        rect(bg, slx + 4, sly + 2, slw - 7, Math.max(2, slh - 4), shade(LB[0], 0.72));
        put(bg, slx + 5, sly + 3, LB[1]); put(bg, slx + 6, sly + 3, LB[1]);
      }

      if (modelK === 'Suitcase') {
        // Open hinged suitcase lid behind the turntable!
        const lidTop = Math.round(n * 0.12);
        rect(bg, dx0, lidTop, dx1 - dx0, top0 - lidTop, DT[1]);
        rect(bg, dx0 + 2, lidTop + 2, dx1 - dx0 - 4, top0 - lidTop - 3, hx('#e6dbc4'));
        // Striped vintage lining inside the open lid
        for (let x = dx0 + 3; x < dx1 - 3; x += 4) rect(bg, x, lidTop + 2, 1, top0 - lidTop - 3, mix(DT[2], hx('#e6dbc4'), 0.55));
        for (let x = dx0 - 1; x <= dx1; x++) bg.d[(lidTop - 1) * n + x] = ink;
        for (let y = lidTop; y < top0; y++) { bg.d[y * n + dx0 - 1] = ink; bg.d[y * n + dx1] = ink; }
      }

      // Drop shadow under deck
      K.ell(bg, (dx0 + dx1) / 2 + 2.5 * s, top1 + front, (dx1 - dx0) / 2 + 1, 2.5 * s, (x, y) => mix(bg.d[y * n + x], ink, 0.6));

      if (modelK === 'Minimalist') {
        // Rounded pill-shaped sleek plinth with exposed belt-drive motor pulley top-left
        for (let y = top0; y < top1 + front; y++) for (let x = dx0; x < dx1; x++) {
          const rx = Math.max(0, Math.abs(x - (dx0 + dx1) / 2) - (dx1 - dx0) * 0.35);
          const ry = Math.abs(y - (top0 + top1) / 2) / ((top1 - top0) * 0.5);
          if (rx * rx / 36 + ry * ry > 1.15) continue;
          bg.d[y * n + x] = y >= top1 ? DT[1] : y === top0 ? DT[3] : DT[2];
        }
        K.ell(bg, dx0 + 5 * s, top0 + 4 * s, 2.2 * s, 1.5 * s, () => METAL[2]);
      } else {
        // Rectangular chassis for Hi-Fi, Suitcase, DJ Deck, Console
        const chT = modelK === 'DJ Deck' ? METAL : DT;
        for (let y = top0; y < top1 + front; y++) for (let x = dx0; x < dx1; x++) {
          const i = y * n + x, fr = y >= top1, lip = y === top0 || x === dx0;
          let c = fr ? (y === top1 ? chT[2] : chT[1]) : lip ? chT[3] : chT[2];
          if (!fr && !lip && modelK !== 'DJ Deck' && deckK === 'Walnut' && K.hash(x >> 3, y, 11) < 0.25 && K.hash(x, y, 12) < 0.8) c = shade(c, 0.9);
          if (!fr && x > dx1 - 2) c = chT[1];
          bg.d[i] = c;
        }
        for (let x = dx0; x < dx1; x++) bg.d[(top1 + front) * n + x] = ink;
        for (let y = top0; y <= top1 + front; y++) { bg.d[y * n + dx0 - 1] = ink; bg.d[y * n + dx1] = ink; }
        for (let x = dx0 - 1; x <= dx1; x++) bg.d[(top0 - 1) * n + x] = ink;
      }

      // Model-specific hardware controls!
      if (modelK === 'Suitcase') {
        // Metal corner clasps & central front carrying handle latch
        for (const [qx, qy] of [[dx0, top0], [dx1 - 2, top0], [dx0, top1 - 2], [dx1 - 2, top1 - 2]]) rect(bg, qx, qy, 2, 2, METAL[2]);
        rect(bg, Math.round((dx0 + dx1) / 2 - 4 * s), top1 + 1, Math.round(8 * s), 2, METAL[2]);
      } else if (modelK === 'DJ Deck') {
        // Chunky start/stop pad bottom-left + vertical pitch fader slider on right!
        rect(bg, Math.round(dx0 + 2 * s), Math.round(top1 - 4 * s), Math.round(5 * s), Math.round(3 * s), METAL[3]);
        const fx = Math.round(dx1 - 4 * s), fy0 = Math.round(top0 + 6 * s), fh = Math.round(12 * s);
        rect(bg, fx, fy0, 1, fh, ink);
        rect(bg, fx - 1, fy0 + Math.round(fh * 0.45), 3, 2, METAL[3]);
      } else if (modelK === 'Console') {
        // Retro woven brass-flecked cloth speaker grille strip across front + amber VU meter!
        const gy0 = Math.round(top1 - 5 * s), gw = dx1 - dx0 - 4;
        for (let y = gy0; y < top1 - 1; y++) for (let x = dx0 + 2; x < dx0 + 2 + gw; x++) {
          bg.d[y * n + x] = ((x + y) & 1) ? hx('#8a7452') : hx('#524232');
        }
        rect(bg, Math.round(dx1 - 11 * s), Math.round(top0 + 2 * s), Math.round(8 * s), Math.round(3 * s), hx('#ffcf68'));
      } else {
        const bx = Math.round(dx0 + 2 * s), byy = Math.round(top1 - 3 * s);
        rect(bg, bx, byy, Math.round(4 * s), Math.round(2 * s), METAL[1]); rect(bg, bx, byy, Math.round(4 * s), 1, METAL[2]);
        const kx = Math.round(dx1 - 5 * s), ky = Math.round(top1 - 3 * s);
        K.ell(bg, kx, ky, 2 * s, 1.4 * s, (x, y, nx, ny) => ny < 0 ? METAL[2] : METAL[1]);
      }
      // Platter metal base + felt mat (visible around 7" singles!)
      K.ell(bg, cx, cy + 1.5 * s, PR + 0.5, PR * Q + 0.5, METAL[0]);
      if (is7) K.ell(bg, cx, cy, PR - 1, (PR - 1) * Q, (x, y, nx, ny) => (Math.floor(Math.hypot(nx, ny) * 8) & 1) ? hx('#262430') : hx('#1c1a24'));

      const cells = buildPlatterCells(cx, cy, RR, is7 ? RR : PR);
      const cGap = new Uint8Array(cells.C);
      for (let p = 0; p < cells.C; p++) {
        const rr = cells.rr[p];
        if (Math.abs(rr - gaps[0]) < 0.018 || Math.abs(rr - gaps[1]) < 0.018 || Math.abs(rr - gaps[2]) < 0.018) cGap[p] = 1;
      }
      const L2 = K.layer(n), splitShade = shade(LB[0], 0.85);
      const PV = [PR * 1.12, -PR * 0.72], L = PR * 1.24;
      const tip = th => [PV[0] + Math.cos(th) * L, PV[1] + Math.sin(th) * L], dist = th => Math.hypot(...tip(th));
      let thOut = 0, thIn = 0;
      for (let th = Math.PI * 0.45; th < Math.PI * 1.4 && !thIn; th += 0.002) {
        if (!thOut && dist(th) < 0.92 * RR) thOut = th;
        if (dist(th) < 0.42 * RR) thIn = th;
      }
      if (!thOut) thOut = Math.PI * 0.78; if (!thIn) thIn = thOut + 0.42;
      const thRest = Math.PI * 0.47, rest = tip(thRest);
      const scr = (tx, ty, h = 0) => [cx + tx, cy + ty * Q - h];

      let th = hoverInit ? thOut : thOut + (thIn - thOut) * prog0, lift = hoverInit ? 1 : 0;
      let mode = hoverInit ? 'hover' : 'play', wait = hoverInit ? waitInit : 0, rot = rot0;
      const baseOm = (speed === 33 ? 33.3 : 45) / 60 * TAU;
      let om = baseOm, lastX = null, popLife = 0, pops = [];

      return (t, dt) => {
        const k = Math.min(3, dt * 12), inp = g.input;
        for (const tp of inp.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          const dRec = Math.hypot((tx - cx) / PR, (ty - cy) / (PR * Q));
          if (dRec < 0.95 && mode === 'play' && lift < 0.2) {
            // Tapping the spinning record does a playful DJ scratch-pop & releases musical ripples!
            om = -baseOm * 1.8; popLife = 0.9;
            const [stx, sty] = scr(...tip(th), 0);
            pops = [[stx, sty - 2, -2, -6], [stx + 1, sty - 3, 2, -7], [stx - 1, sty - 1, 0, -8]];
          } else {
            if (mode === 'play') mode = 'held';
            else if (mode === 'held' || mode === 'hover' || mode === 'rest') mode = 'play';
          }
        }
        if (inp.down && inp.inside) {
          const tx = inp.x * n, ty = inp.y * n;
          if (tx > cx + PR * 0.65) {
            // Dragging near the tonearm cues it smoothly across the grooves
            const ang = Math.atan2((ty - cy) / Q - PV[1], tx - cx - PV[0]);
            const norm = ang < 0 ? ang + TAU : ang;
            th = Math.max(thRest, Math.min(thIn, norm));
            lift = 0.65;
          } else if (lastX !== null) {
            // Dragging across the vinyl scratches it live!
            om = (inp.x - lastX) * 65;
            popLife = Math.max(popLife, 0.35);
          }
          lastX = inp.x;
        } else {
          lastX = null;
          om += (baseOm - om) * Math.min(1, dt * 6);
        }

        if (mode === 'play') { lift = Math.max(0, lift - 0.15 * k); if (lift === 0) { th += (thIn - thOut) / 70 * dt; if (th >= thIn) { th = thIn; mode = 'home'; } } }
        else if (mode === 'held') lift = Math.min(1, lift + 0.15 * k);
        else if (mode === 'home') { lift = Math.min(1, lift + 0.15 * k); if (lift === 1) { th += (thRest - th) * 0.08 * k; if (Math.abs(th - thRest) < 0.01) { th = thRest; mode = 'rest'; wait = 3; } } }
        else if (mode === 'rest') { wait -= dt; if (wait < 0) mode = 'cue'; }
        else if (mode === 'cue') { th += (thOut - th) * 0.08 * k; if (Math.abs(th - thOut) < 0.004) { th = thOut; mode = 'hover'; wait = 1.5; } }
        else if (mode === 'hover') { wait -= dt; if (wait < 0) mode = 'play'; }

        popLife = Math.max(0, popLife - dt * 1.4);
        rot += om * dt;
        d.set(bg.d);

        // Strobe rim & spinning record (typed arrays + LUT trig + zero per-frame allocations!)
        const ga = -2.2 + Math.sin(t * 0.35) * 0.3, labLim = is7 ? 0.44 : 0.38;
        const { C, idx: cIdx, rr: cRr, a: cA, v: cV, ring: cRing } = cells;
        const rotK = rot * K256, isSplit = vinK === 'Split', isSplat = vinK === 'Splatter', isBull = vinK === 'Bullseye';
        for (let p = 0; p < C; p++) {
          const rr = cRr[p], a = cA[p], v = cV[p], ring = cRing[p];
          if (rr > 1) {
            const seg = ((a - rot) / TAU * 48 % 1 + 1) % 1;
            d[cIdx[p]] = v < -0.2 ? (seg < 0.5 ? METAL[3] : METAL[2]) : seg < 0.5 ? METAL[2] : METAL[1];
            continue;
          }
          if (rr < labLim) {
            if (is7 && rr < 0.22) {
              const laK = a * K256 - rotK;
              const prong = Math.abs(SIN[((laK * 1.5) | 0) & 255]) < 0.38;
              d[cIdx[p]] = rr < 0.07 ? METAL[3] : (rr > 0.13 || prong) ? hx('#f2c038') : hx('#24202a');
              continue;
            }
            const la = a - rot, laK = (a * K256 - rotK) | 0;
            const lu = SIN[(laK + 64) & 255] * rr, lv = SIN[laK & 255] * rr;
            let c = rr > 0.32 ? LBT[1] : LB[0];
            if (rr > 0.17 && rr < 0.26 && Math.abs(((la % TAU) + Math.PI * 3) % TAU - Math.PI) > 2.0) c = LB[1];
            if (lu < -0.08 && Math.abs(lv) < 0.035) c = LB[1];
            if (rr < 0.36 && rr > 0.3 && v < -0.1) c = LBT[3];
            if (rr < 0.06) c = METAL[3];
            d[cIdx[p]] = c; continue;
          }
          const laK = a * K256 - rotK;
          let off = Math.abs(((a - ga) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2);
          if (isSplit) {
            let c = SIN[(laK | 0) & 255] >= 0 ? splitCol : splitShade;
            if (off < 0.18) c = mix(c, WHITE, off < 0.06 ? 0.55 : 0.25);
            d[cIdx[p]] = c; continue;
          }
          if (isSplat) {
            const ray = SIN[((laK * 9 + rr * 3 * K256) | 0) & 255] + SIN[((laK * 5 - rr * 7 * K256 + 64) | 0) & 255];
            let c = ray > 0.9 ? splitCol : ray < -1.1 ? LB[0] : (ring & 1 ? hx('#dcd6c8') : hx('#ece6d8'));
            if (off < 0.16) c = mix(c, WHITE, 0.35);
            d[cIdx[p]] = c; continue;
          }
          if (isBull) {
            const band = Math.floor(rr * 8) % 3;
            let c = band === 0 ? LB[0] : band === 1 ? hx('#f2e6c8') : splitCol;
            if (off < 0.16) c = mix(c, WHITE, 0.35);
            d[cIdx[p]] = c; continue;
          }
          const gap = cGap[p] === 1;
          let c = calm ? (rr > 0.95 || rr < 0.43 ? V[1] : V[2]) : gap ? V[0] : rr > 0.97 ? V[2] : ring & 1 ? V[1] : V[2];
          if (calm) { if (off < 0.2 && rr <= 0.95) c = off < 0.05 && rr > 0.55 ? V[5] : off < 0.11 ? V[4] : V[3]; d[cIdx[p]] = c; continue; }
          off += 0.05 * SIN[(((ring * 1.9 + rot * 0.5 + sheen) * K256) | 0) & 255] * (1.2 - rr);
          if (!gap && off < 0.3) c = off < 0.05 && rr > 0.55 ? V[6] : off < 0.12 ? V[5] : off < 0.2 ? V[4] : V[3];
          d[cIdx[p]] = c;
        }

        // Tonearm + shadow (reusing L2 buffer -> zero per-frame allocations!)
        L2.d.fill(0);
        const h = lift * 4.5 * s, [sx, sy] = tip(th), p0 = scr(PV[0], PV[1]), p1 = scr(sx, sy);
        const back = scr(PV[0] - Math.cos(th) * L * 0.22, PV[1] - Math.sin(th) * L * 0.22);
        if (h > 0.3) {
          const dk = (x, y, a) => { if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], ink, a); };
          X.line(g, p0[0] + 1, p0[1] + 1, p1[0] + 1, p1[1] + 1, (x, y) => { dk(x, y, 0.55 * lift); dk(x, y + 1, 0.35 * lift); });
        }
        const [rx2, ry2] = scr(rest[0], rest[1]);
        rect(g, Math.round(rx2), Math.round(ry2) - 1, 1, 3, METAL[1]); put(g, rx2, ry2 - 2, ink);
        K.ell(L2, p0[0], p0[1], 2.8 * s, 1.9 * s, (x, y, nx, ny) => ny < -0.2 ? METAL[2] : METAL[1]);
        K.thick(L2, back[0], back[1] - h * 0.4, p0[0], p0[1] - 1, Math.max(2, Math.round(2.2 * s)), METAL[1]);
        X.line(L2, p0[0], p0[1] - 1, p1[0], p1[1] - h, (x, y) => put(L2, x, y, METAL[2]));
        X.line(L2, p0[0], p0[1], p1[0], p1[1] - h + 1, (x, y) => { if (!L2.d[y * n + x]) put(L2, x, y, METAL[0]); });
        const hd = [p1[0] + Math.cos(th) * 1.2 * s, p1[1] - h];
        const hw2 = Math.round(4.6 * s), hh2 = Math.max(2, Math.round(2.8 * s)), hx0 = Math.round(hd[0]) - 2, hy0 = Math.round(hd[1]) - hh2 + 1;
        rect(L2, hx0, hy0, hw2, hh2, METAL[0]); rect(L2, hx0, hy0, hw2, 1, METAL[2]); put(L2, hx0 + 1, hy0, METAL[3]);
        put(L2, hx0 + hw2, hy0, METAL[2]); put(L2, hx0 + 1, hy0 + hh2, METAL[1]);
        K.ell(L2, p0[0], p0[1] - 1, 1.3 * s, 1, METAL[3]);
        K.commit(g, L2, ink);

        // Power LED / DJ Strobe light / Console VU needle bounce
        const lx = Math.round(dx0 + 8 * s), ly = Math.round(top1 - 2 * s);
        const ledCol = modelK === 'DJ Deck' ? hx('#3cd8ff') : hx('#ff6a4a');
        K.glow(g, lx + 0.5, ly + 0.5, 2.5 * s, ledCol, 2, 0.38); put(g, lx, ly, WHITE);
        if (modelK === 'Console') {
          const vux = Math.round(dx1 - 7 * s + Math.sin(t * 9 + popLife * 6) * 2.5 * s), vuy = Math.round(top0 + 4 * s);
          X.line(g, Math.round(dx1 - 7 * s), vuy, vux, vuy - 2, (x, y) => put(g, x, y, hx('#3a1c14')));
        }
        // Floating scratch-pop sparks / note puffs!
        if (popLife > 0.05) {
          for (const pp of pops) {
            const px = Math.round(pp[0] + pp[2] * (1 - popLife)), py = Math.round(pp[1] + pp[3] * (1 - popLife));
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = popLife > 0.45 ? WHITE : hx('#ffcf68');
          }
        }

        // Extra trait 1: Plinth Decal / Checker Strip
        if (stickK !== 'None') {
          const sx = Math.round(dx0 + 3 * s), sy = Math.round(top0 + 2 * s);
          if (stickK === 'Star Badge') {
            const gHi = hx('#fff4b8'), gMd = hx('#ffd042');
            put(g, sx + 1, sy, gHi); put(g, sx, sy + 1, gMd); put(g, sx + 1, sy + 1, gHi); put(g, sx + 2, sy + 1, gMd); put(g, sx + 1, sy + 2, gMd);
          } else if (stickK === 'Lightning Bolt') {
            const b1 = hx('#ffd84a'), b2 = hx('#e83844');
            put(g, sx + 1, sy, b1); put(g, sx, sy + 1, b1); put(g, sx + 1, sy + 1, b2); put(g, sx + 2, sy + 1, b1); put(g, sx + 1, sy + 2, b2);
          } else if (stickK === 'Heart Decal') {
            const h1 = hx('#ff6e82'), h2 = hx('#d42642');
            put(g, sx, sy, h1); put(g, sx + 2, sy, h1);
            put(g, sx, sy + 1, h2); put(g, sx + 1, sy + 1, h1); put(g, sx + 2, sy + 1, h2);
            put(g, sx + 1, sy + 2, h2);
          } else if (stickK === 'Checker Strip') {
            const fy = Math.min(n - 2, top1 + 1);
            for (let x = dx0 + 2; x < dx1 - 2; x += 2) {
              put(g, x, fy, ((x >> 1) & 1) ? hx('#f4ecd8') : ink);
              put(g, x + 1, fy, ((x >> 1) & 1) ? ink : hx('#f4ecd8'));
            }
          }
        }

        // Extra trait 2: Sound / Vibe visual overlay
        if (vibeK === 'Music Notes') {
          const nCols = [hx('#fff2b8'), hx('#ffcf68'), hx('#9ad8ff')];
          for (let q = 0; q < 2; q++) {
            const prog = (t * 0.45 + q * 0.5) % 1;
            const nx = Math.round(p1[0] - 2 + Math.sin(t * 2.5 + q * 3) * 2.2);
            const ny = Math.round(p1[1] - 3 - prog * 11 * s);
            const nc = nCols[q];
            if (ny >= 2 && ny < n - 1) {
              put(g, nx, ny, nc); put(g, nx + 1, ny, nc);
              put(g, nx + 1, ny - 1, nc); put(g, nx + 1, ny - 2, nc); put(g, nx + 2, ny - 2, nc);
            }
          }
        } else if (vibeK === 'Equalizer') {
          const ex0 = Math.round(dx0 + 2 * s), ey0 = Math.min(n - 2, top1 + front - 1);
          const eqCols = [hx('#52d4ff'), hx('#ffd454'), hx('#ff6048')];
          for (let b = 0; b < 5; b++) {
            const bh = 1 + (Math.abs(Math.round(Math.sin(t * 7.5 + b * 1.4 + popLife * 5) * 2.4)));
            for (let q = 0; q < bh; q++) put(g, ex0 + b * 2, ey0 - q, eqCols[Math.min(2, q)]);
          }
        } else if (vibeK === 'Warm Dust') {
          for (let q = 0; q < 6; q++) {
            const mx = Math.round(dx0 + ((q * 11 + t * 2.2) % Math.max(8, dx1 - dx0)));
            const my = Math.round(3 + ((q * 7 + t * 1.2) % Math.max(8, top0 + 8)));
            if (Math.sin(t * 2.6 + q * 1.7) > 0.1) put(g, mx, my, LAMP);
          }
        } else if (vibeK === 'Sound Waves') {
          const rW = 2 + ((t * 5.5) % 7);
          const wCol = rW < 5 ? hx('#fff0bc') : hx('#d8a852');
          for (let q = -2; q <= 2; q++) {
            const a = -0.8 + q * 0.25;
            put(g, Math.round(p1[0] + Math.cos(a) * rW), Math.round(p1[1] - 2 + Math.sin(a) * rW), wCol);
          }
        }

        // Rare Find overlays on Record Player
        if (rfRP.tier === 1) {
          // Rare · Gold Record: shimmering 24k gold bevel ring + moving specular sheen glints on the spinning disc!
          const gHi = hx('#fff8cc'), gMd = hx('#ffd44c'), gDk = hx('#b87a1c');
          for (let q = 0; q < 32; q++) {
            const a = (q / 32) * TAU;
            const gx = Math.round(cx + Math.cos(a) * (RR - 0.5));
            const gy = Math.round(cy + Math.sin(a) * (RR - 0.5) * Q);
            const shine = ((q + ((t * 8) | 0)) & 7) === 0;
            put(g, gx, gy, shine ? gHi : (Math.sin(a) < 0 ? gMd : gDk));
          }
          // Rotating golden twin glint sweeps across the vinyl surface
          for (const sideA of [-0.75, 2.38]) {
            const a = sideA + Math.sin(t * 1.4) * 0.18;
            for (let rr = 0.52; rr <= 0.88; rr += 0.12) {
              const gx = Math.round(cx + Math.cos(a) * RR * rr);
              const gy = Math.round(cy + Math.sin(a) * RR * rr * Q);
              put(g, gx, gy, rr > 0.7 ? gHi : gMd);
            }
          }
        } else if (rfRP.tier === 2) {
          // Secret · Vinyl Cat: adorable pixel cat peeking over the top edge of the turntable tapping its paw to the beat!
          const catX = Math.round(rpCatRight ? n * 0.78 : (modelK !== 'Suitcase' && (roomK === 'Afternoon' || roomK === 'Night Lamp') ? n * 0.56 : n * 0.22));
          const catY = Math.max(5, Math.min(wallH + 1, top0 - 1));
          const fur = hx('#24202e'), furHi = hx('#423a50'), white = hx('#f4eee4'), eye = hx('#ffd854'), earPk = hx('#e498a4');
          const blink = ((t * 1.3) % 4) > 3.7;
          const pawTap = ((t * 4.5) | 0) & 1;
          // Cat head silhouette peeking over edge
          rect(g, catX - 3, catY - 2, 7, 3, fur);
          rect(g, catX - 2, catY - 3, 5, 1, furHi);
          // Pointed ears with pink inner pixel
          put(g, catX - 3, catY - 4, fur); put(g, catX - 2, catY - 3, earPk);
          put(g, catX + 3, catY - 4, fur); put(g, catX + 2, catY - 3, earPk);
          // Blinking golden eyes + cute white muzzle
          if (!blink) { put(g, catX - 2, catY - 1, eye); put(g, catX + 2, catY - 1, eye); }
          put(g, catX, catY, white);
          // Tiny white tuxedo paws resting & tapping to the music!
          put(g, catX - 3, catY + 1, white);
          put(g, catX + 3, catY + 1 - pawTap, white);
        }
      };
    },
  });
})();

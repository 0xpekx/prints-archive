// Set 4 · Lamps: small lights in the dark, as chunky pixel art. Light is drawn
// the way pixel artists draw it: flat stepped halos, hard-edged pools and a
// few bright cells, never a blur. Most respond to the pointer.
(function () {
  'use strict';
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, BLACK = 0xff000000, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Lamps' }, def));
  const { rgb, mixPk: mix, shade, put, line, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx;

  // night skies: three bands top to bottom, plus the colour of things against them
  const SKIES = [
    ['#070b1e', '#121a3e', '#1f2a5c', '#04060f'], ['#0b0716', '#1e1036', '#3a1a52', '#06030c'], ['#04121a', '#0a2630', '#124050', '#020809'],
    ['#140a0a', '#2a1420', '#4a2030', '#080404'], ['#0a0a14', '#16162a', '#262a48', '#030308'],
  ].map(a => a.map(hx));
  function sky(g, S, y1, t, stars = 40, seed = 1) {
    K.bands(g, 0, y1, S.slice(0, 3));
    for (let k = 0; k < stars; k++) {
      const x = K.hash(k, 1, seed) * g.n, y = K.hash(k, 2, seed) * y1 * 0.85, tw = K.hash(k, (t * 3 | 0) + k, seed);
      // most stars are faint, a few bright, so the sky reads as depth rather than a scatter of grey squares
      if (tw > 0.12) put(g, x, y, tw > 0.85 ? WHITE : tw > 0.6 ? mix(S[2], WHITE, 0.45) : mix(S[2], WHITE, 0.2));
    }
  }
  // a flame sprite, 4 frames of flicker; c: [outer, mid, core]
  const FLAME = [
    ['..o..', '.ooo.', '.oyo.', 'oyyyo', 'oywyo', '.oyo.'],
    ['...o.', '..oo.', '.ooo.', 'oyyyo', 'oywyo', '.oyo.'],
    ['.o...', '.oo..', '.ooo.', 'oyyyo', 'oywyo', '.oyo.'],
    ['..o..', '..o..', '.ooo.', '.oyo.', 'oywyo', '.oyo.'],
  ].map(K.spr);
  const flameMap = (c) => ({ o: c[0], y: c[1], w: c[2] });
  const FIRE = { warm: ['#ff6a1a', '#ffc23a', '#fff4c0'], blue: ['#2a6aff', '#7ad0ff', '#e8fbff'], green: ['#2ab84a', '#a8f060', '#f0ffd0'], pink: ['#ff3a8a', '#ffa0d0', '#fff0f8'] };
  const fire = k => FIRE[k].map(hx);

  const ogLook = g => g.home || g.alt() < 0.5;
  // Traits: T names what a variation rolled; alt() rolls a new trait from g.alt (the opening variation keeps `home`)
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const alt = (g, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = g.alt() * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const CAP = w => w.charAt(0).toUpperCase() + w.slice(1);
  const SKY_NAMES = ['Midnight', 'Violet', 'Teal Night', 'Ember Night', 'Ink'];
  // helpers the original lamps used
  const B4 = X.bayer(4), dth = (x, y) => B4[(y & 3) * 4 + (x & 3)], disc = X.disc;
  const levels = (dark, lit, k = 6) => Array.from({ length: k }, (_, i) => mix(dark, lit, i / (k - 1)));
  const lvl = (v, k, x, y) => { const q = (v * (k - 1) + dth(x, y)) | 0; return q < 0 ? 0 : q > k - 1 ? k - 1 : q; };

  // Glowworm Cave: the original, exactly, with input hooks that never draw from R
  function glowOG(R, U, g) {
      const { n, d } = g, s = n / 100, nz = U.noise(R), water = Math.round(58 * s);
      // new traits: how high the cave roof is, and the boat
      const ceil = T(g, 'Ceiling', alt(g, 'Arched', [['Arched', 3], ['High Vault', 1], ['Low', 1]])), boatK = T(g, 'Boat', alt(g, 'Drifting Boat', [['Drifting Boat', 3], ['Lantern Boat', 1], ['No Boat', 0.8]])), cs0 = { Arched: 1, 'High Vault': 0.55, Low: 1.45 }[ceil];
      const roof = Array.from({ length: n }, (_, x) => (20 + 10 * nz.n2(x * 0.04 / s, 0) + 5 * Math.sin(x * 0.11 / s)) * s * cs0);
      const glow = R.pick([[90, 230, 220], [120, 250, 170], [110, 190, 255]]);
      const worms = [];
      for (let k = 0; k < Math.round(240 * s); k++) { const x = R() * n, y = roof[Math.floor(x)] - R.range(0, 10) * s * (R() < 0.6 ? 1 : 0) + R.range(-1, 2) * s; worms.push({ x, y, len: R.range(3, 26) * s * (R() < 0.3 ? 0.3 : 1), ph: R() * TAU, b: R.range(0.55, 1) }); }
      const bg = new Uint32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y < roof[x] ? (nz.n2(x * 0.2 / s, y * 0.2 / s) > 0.2 ? rgb(26, 30, 36) : rgb(16, 18, 24)) : y < water ? rgb(4, 6, 12) : rgb(2, 3, 6);
      let clap = -1;
      T(g, 'Look', 'Classic'); T(g, 'Glow', ['Teal', 'Mint', 'Blue'][[230, 250, 190].indexOf(glow[1])]); T(g, 'Worms', worms.length); T(g, 'Grid', n);
      const GC = rgb(...glow);
      return (t) => {
        if (g.input.taps().length) clap = t;
        // Listen: a clap or a shout in the cave and the glowworms go dark, as real ones do
        // (a listened clap counts at most every 8 s, so music does not keep the cave dark)
        if (g.input.listening && g.input.beats() && g.input.level > 0.15 && t - clap > 8) clap = t;
        d.set(bg);
        for (const w of worms) {
          // after a clap each worm stays dark for a while, then fades back in (no draws from R)
          const back = clap < 0 ? 1 : Math.max(0, Math.min(1, (t - clap - 1 - (w.ph / TAU) * 4) / 2));
          const b = w.b * (0.6 + 0.4 * Math.sin(t * 0.5 + w.ph)) * back, c = mix(BLACK, GC, Math.min(1, b * 1.15));
          if (b < 0.02) continue;
          // the threads first (beads brighter than the silk between), then the worm, with a small halo
          // round the bright ones so they still read on the fine grid at tile size
          for (let k = 1; k < w.len; k++) { const drop = k % 3 === 0; if (drop || k % 2) put(g, w.x, w.y + k, mix(BLACK, GC, b * (drop ? 0.78 : 0.3) * (1 - k / (w.len * 1.4)))); }
          if (b > 0.45) { const hc = mix(BLACK, GC, b * 0.42); put(g, w.x + 1, w.y, hc); put(g, w.x - 1, w.y, hc); put(g, w.x, w.y - 1, hc); }
          put(g, w.x, w.y, c);
        }
        const bx = ((t * 2.5 * s) % (n + 40 * s)) - 20 * s, by = water - 1;
        for (let y = water; y < n; y++) {
          const src = 2 * water - y - 1, wob = Math.round(Math.sin(y * 0.9 + t * 1.2) * (y - water) * 0.03);
          for (let x = 0; x < n; x++) { const sx = Math.min(n - 1, Math.max(0, x + wob)); const v = src >= 0 ? d[src * n + sx] : BLACK; d[y * n + x] = ((v >> 1 & 0x7f7f7f) + (v >> 2 & 0x3f3f3f) | 0xff000000) >>> 0; }
        }
        if (boatK !== 'No Boat') {
          X.poly(g, [bx - 10 * s, by - 2 * s, bx + 12 * s, by - 2 * s, bx + 9 * s, by + s, bx - 8 * s, by + s], BLACK);
          for (const [ox, h] of [[-4, 6], [1, 7], [6, 5.5]]) { rect(g, bx + ox * s - s, by - 2 * s - h * s, 2.5 * s, h * s, BLACK); disc(g, bx + ox * s, by - 2 * s - h * s - s, 1.4 * s, BLACK); }
          for (let x = Math.floor(bx - 10 * s); x < bx + 12 * s; x++) put(g, x, by + s + 1, mix(BLACK, rgb(...glow), 0.25));
          if (boatK === 'Lantern Boat') { const lx2 = bx + 10 * s, ly2 = by - 9 * s; line(g, bx + 8 * s, by - 2 * s, lx2, ly2, rgb(20, 16, 12)); K.glow(g, lx2, ly2 + 2 * s, 5 * s, hx('#ffb04a'), 3, 0.3); rect(g, lx2 - s, ly2 + s, 2 * s, 2 * s, hx('#ffd27a')); for (let k = 1; k < 5; k++) put(g, lx2, water + k * 2 * s, mix(BLACK, hx('#ffb04a'), 0.45 - k * 0.08)); }
        }
        if (boatK !== 'No Boat') for (let x = 0; x < n; x += 1) if (Math.abs(x - bx) < 14 * s && (x + Math.floor(t * 4)) % 3 === 0) put(g, x, water + 2 * s, rgb(30, 40, 50));
      };
  }
  // Glowworm Cave: the reworked look, an extra mode
  function glowNew(R, U, g) {
      const { n, d } = g, s = n / 40, col = hx(R.pick(['#5af0e0', '#7aff9a', '#a08aff', '#5ac8ff'])), rock = K.tones(hx(R.pick(['#2a2630', '#262a2a', '#30261e']))), water = R.bool(0.7), wl = Math.round(n * R.range(0.68, 0.8));
      const roof = Array.from({ length: n }, (_, x) => Math.round((0.12 + 0.08 * Math.sin(x * 0.2 + R.range(0, 6)) + 0.05 * K.hash(x >> 1, 3)) * n));
      const worms = Array.from({ length: R.int(70, 130) }, () => { const x = R.int(0, n - 1); return { x, y: roof[x], len: R.int(2, 12) * s, ph: R.range(0, TAU), dark: 0 }; });
      const tites = Array.from({ length: R.int(4, 9) }, () => ({ x: R.int(0, n - 1), h: R.int(2, 6) * s }));
      let heard = -99;
      T(g, 'Look', 'Chunky'); T(g, 'Glow', ['Teal', 'Mint', 'Violet', 'Blue'][['#5af0e0', '#7aff9a', '#a08aff', '#5ac8ff'].map(hx).indexOf(col)]); T(g, 'Worms', worms.length); T(g, 'River', water ? 'Yes' : 'No');
      return (t) => {
        if (g.input.taps().length) for (const w of worms) w.dark = 1 + K.hash(w.x, w.len, w.ph * 9) * 1.5;
        // a listened clap darkens them more lightly (they are back within about 15 s), at most every 8 s
        else if (g.input.listening && g.input.beats() && g.input.level > 0.15 && t - heard > 8) { heard = t; for (const w of worms) w.dark = Math.max(w.dark, 0.5 + K.hash(w.x, w.len, w.ph * 9) * 0.6); }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = y < roof[x] ? (K.hash(x >> 1, y >> 1, 2) < 0.3 ? rock[1] : rock[0]) : y >= wl && water ? hx('#020408') : hx('#03050a');
        for (let x = 0; x < n; x++) { put(g, x, roof[x], mix(rock[2], col, 0.25)); put(g, x, roof[x] - 1, rock[1]); }
        for (const st of tites) for (let k = 0; k < st.h; k++) { const w = Math.max(0, Math.round((1 - k / st.h) * 1.5)); rect(g, st.x - w, roof[st.x] + k, 2 * w + 1, 1, k === st.h - 1 ? mix(rock[2], col, 0.3) : rock[1]); }
        for (const w of worms) {
          w.dark = Math.max(0, w.dark - 0.006);
          const pulse = 0.55 + 0.45 * Math.sin(t * 0.6 + w.x * 0.15 + w.ph), on = w.dark <= 0 ? pulse : Math.max(0, pulse - w.dark * 2);
          if (on <= 0.05) continue;
          const c = mix(hx('#03050a'), col, on);
          for (let k = 0; k < w.len; k++) put(g, w.x, w.y + 1 + k, (k & 1) ? mix(hx('#03050a'), col, on * 0.75) : mix(hx('#03050a'), col, on * 0.25));
          put(g, w.x, w.y + 1 + w.len, c);
          if (on > 0.6) K.glow(g, w.x + 0.5, w.y + 1, 2.2 * s, col, 2, 0.25 * on);
        }
        if (water) for (let y = wl; y < n; y++) for (let x = 0; x < n; x++) { const my = 2 * wl - y - 1, i = y * n + x; if (my > 0) { const c = d[my * n + x + (((y + (t * 3 | 0)) & 3) === 0 ? 1 : 0)]; d[i] = c === hx('#03050a') || c === undefined ? hx('#020408') : shade(c, 0.55); } }
      };
  }

  // Moths: the original, exactly, with input hooks that never draw from R
  function mothOG(R, U, g) {
      const { n, d } = g, s = n / 100, fall = new Float32Array(n * n);
      let bx = n / 2, by = n * 0.4, Rm = R, lastX = -1, lastY = -1;
      const wood = R.pick([[110, 80, 60], [90, 100, 110], [120, 110, 90]]), wallL = levels(rgb(4, 4, 6), rgb(...wood), 7), plankL = levels(rgb(2, 2, 3), rgb(...wood.map(c => c * 0.75)), 7);
      let fallK = 0.03;
      const light = () => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - bx, dy = y - by; fall[y * n + x] = 1 / (1 + (dx * dx + dy * dy) / (n * n * fallK)); } };
      light();
      const moths = Array.from({ length: Math.round(22 * s + 6) }, () => ({ x: R() * n, y: R() * n, h: R() * TAU, side: R.sign(), ang: R.range(1.2, 1.45), away: 0, trail: [] }));
      T(g, 'Look', 'Classic'); T(g, 'Porch', ['Cedar', 'Slate', 'Oak'][[110, 90, 120].indexOf(wood[0])]); T(g, 'Grid', n);
      // new traits: the light, the wall it hangs on, and how many moths it has drawn
      const lampK = T(g, 'Light', alt(g, 'Bare Bulb', [['Bare Bulb', 3], ['Lantern', 1], ['Globe Lamp', 1]])), wallK = T(g, 'Wall', alt(g, 'Planks', [['Planks', 3], ['Brick', 1], ['Stone', 1]])), swarm = T(g, 'Moths', alt(g, 'Cloud', [['Cloud', 3], ['A Few', 1], ['Swarm', 1]]));
      if (swarm === 'A Few') moths.splice(Math.round(moths.length * 0.4));
      const night = T(g, 'Night', alt(g, 'Dark', [['Dark', 3], ['Moonlit', 1], ['Misty', 1]]));
      if (night === 'Moonlit') { wallL.splice(0, 7, ...levels(rgb(26, 32, 52), rgb(...wood), 7)); plankL.splice(0, 7, ...levels(rgb(14, 18, 32), rgb(...wood.map(c => c * 0.75)), 7)); }
      if (night === 'Misty') fallK = 0.075;
      // new traits: where the light hangs, and a moonlit window on the wall
      const spot = T(g, 'Hangs', alt(g, 'Centre', [['Centre', 1.5], ['High Corner', 1], ['Low', 1], ['By the Wall', 1]])), side = g.alt() < 0.5 ? -1 : 1, win = T(g, 'Window', alt(g, 'None', [['None', 2], ['Moonlit Window', 1]]));
      if (spot === 'High Corner') { bx = n / 2 + side * n * 0.28; by = n * 0.2; } else if (spot === 'Low') { by = n * 0.68; } else if (spot === 'By the Wall') { bx = n / 2 + side * n * 0.36; by = n * 0.46; }
      const wx0 = Math.round(spot === 'Centre' || spot === 'Low' ? n * 0.08 : n / 2 - side * n * 0.3 - n * 0.12), wy0 = Math.round(n * 0.12), ww = Math.round(n * 0.24), wh = Math.round(n * 0.32);
      if (!g.home) light();
      if (swarm === 'Swarm') { const A = g.alt; for (let k = 0, m0 = moths.length; k < m0; k++) moths.push({ x: A() * n, y: A() * n, h: A() * TAU, side: A() < 0.5 ? -1 : 1, ang: A.range(1.2, 1.45), away: 0, trail: [] }); }
      const b9 = Math.round(9 * s), b4 = Math.max(2, Math.round(4 * s)), b8 = Math.round(8 * s);
      const seam = (x, y) => wallK === 'Brick' ? y % b4 === 0 || (x + ((y / b4 | 0) & 1) * (b8 >> 1)) % b8 === 0 : wallK === 'Stone' ? K.hash((x / b8) | 0, (y / b4) | 0, 4) < 0.5 ? (x % b8 === 0 || y % b4 === 0) : (y % b4 === 0) : ((x / (9 * s)) | 0) % 2 === 0 && x % b9 === 0;
      return (t, dt) => {
        // the pointer carries the light; once it has moved, the moths take their chances from g.alt so R stays the original's
        if (g.input.inside) { bx += (g.input.x * n - bx) * 0.25; by += (g.input.y * n - by) * 0.25; Rm = g.alt; }
        // Listen: a clap scatters the moths away from the light (they drift back in)
        if (g.input.listening && g.input.beats() && g.input.level > 0.1) { Rm = g.alt; for (const m of moths) { m.away = Rm.range(0.5, 1.3); m.h = Math.atan2(by - m.y, bx - m.x) + Math.PI + Rm.range(-0.8, 0.8); } }
        if (Math.abs(bx - lastX) > 0.4 || Math.abs(by - lastY) > 0.4) { if (lastX >= 0) light(); lastX = bx; lastY = by; }
        const hum = 0.92 + 0.08 * Math.sin(t * 40);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; d[i] = seam(x, y) ? plankL[lvl(fall[i] * hum, 7, x, y)] : wallL[lvl(fall[i] * hum, 7, x, y)]; }
        if (win !== 'None') { rect(g, wx0 - s, wy0 - s, ww + 2 * s, wh + 2 * s, rgb(10, 10, 12)); for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) d[(wy0 + y) * n + wx0 + x] = (x + y) % 9 === 0 ? rgb(60, 80, 130) : y < wh * 0.5 ? rgb(34, 46, 84) : rgb(26, 36, 66); K.ell(g, wx0 + ww * 0.7, wy0 + wh * 0.28, 2.5 * s, 2.5 * s, rgb(230, 232, 210)); rect(g, wx0 + ww / 2 - s / 2, wy0, Math.max(1, s), wh, rgb(10, 10, 12)); rect(g, wx0, wy0 + wh / 2, ww, Math.max(1, s), rgb(10, 10, 12)); }
        if (lampK === 'Lantern') {
          line(g, bx, 0, bx, by - 6 * s, rgb(20, 20, 20)); rect(g, bx - 3 * s, by - 6 * s, 6 * s, 1.5 * s, rgb(30, 30, 34)); disc(g, bx, by, 2.6 * s, rgb(255, 236, 180)); disc(g, bx, by, 1.4 * s, WHITE);
          for (const ox of [-3, 3]) rect(g, bx + ox * s - (ox > 0 ? s : 0), by - 5 * s, Math.max(1, s), 9 * s, rgb(30, 30, 34)); rect(g, bx - 3 * s, by + 4 * s, 6 * s, 1.5 * s, rgb(30, 30, 34));
        } else if (lampK === 'Globe Lamp') {
          rect(g, 0, by - 0.5 * s, bx, Math.max(1, s), rgb(30, 30, 34)); rect(g, bx - s, by - 4 * s, 2 * s, 1.5 * s, rgb(90, 80, 60));
          disc(g, bx, by, 4 * s, rgb(240, 236, 220)); disc(g, bx, by, 3 * s, rgb(255, 250, 230)); disc(g, bx - s, by - s, 1.2 * s, WHITE);
        } else {
          line(g, bx, 0, bx, by - 4 * s, rgb(20, 20, 20)); rect(g, bx - 1.5 * s, by - 5 * s, 3 * s, 2 * s, rgb(90, 90, 90));
          disc(g, bx, by, 3 * s, rgb(255, 250, 220)); disc(g, bx, by, 1.6 * s, WHITE);
        }
        for (const m of moths) {
          const dx = bx - m.x, dy = by - m.y, dist = Math.hypot(dx, dy), toL = Math.atan2(dy, dx);
          if (m.away > 0) m.away -= dt;
          else {
            let want = toL + m.side * m.ang, dh = ((want - m.h + Math.PI * 3) % TAU) - Math.PI;
            m.h += dh * Math.min(1, dt * 6);
            if (dist < 4 * s) { m.away = Rm.range(0.4, 1.4); m.h = toL + Math.PI + Rm.range(-1, 1); m.side = Rm.sign(); m.ang = Rm.range(1.2, 1.45); }
          }
          m.h += Math.sin(t * 7 + m.ang * 10) * 0.08;
          m.x += Math.cos(m.h) * 14 * s * dt; m.y += Math.sin(m.h) * 14 * s * dt;
          if (m.x < -5 || m.y < -5 || m.x > n + 5 || m.y > n + 5) { m.h = toL; }
          m.trail.unshift([m.x, m.y]); if (m.trail.length > 10) m.trail.pop();
          const li = 1 / (1 + dist * dist / (n * n * 0.04));
          for (let k = 2; k < m.trail.length; k += 2) put(g, m.trail[k][0], m.trail[k][1], mix(d[0], rgb(200, 190, 160), li * 0.25));
          const c = mix(rgb(60, 54, 44), rgb(240, 226, 190), Math.min(1, li * 1.6)), open = Math.floor(t * 14 + m.ang * 20) % 2, k = Math.max(1, Math.round(s));
          put(g, m.x, m.y, c);
          if (open) { rect(g, m.x - k, m.y, k, k, c); rect(g, m.x + k, m.y, k, k, c); } else rect(g, m.x, m.y - k, k, k, shade(c, 0.8));
        }
      };
  }
  // Moths: the reworked look, an extra mode
  function mothNew(R, U, g) {
      const { n, d } = g, s = n / 40, S = R.pick(SKIES), seed = R.int(1, 99), lamp = R.pick(['porch', 'street', 'lantern']), warm = hx(R.pick(['#ffd27a', '#fff4e0', '#c8f0ff', '#ffb36b']));
      const wall = R.pick([hx('#1a1612'), hx('#121a1e'), null]);
      const moths = Array.from({ length: R.int(12, 30) }, () => ({ a: R.range(0, TAU), r: R.range(4, 18) * s, w: R.range(0.04, 0.12) * R.sign(), k: R.range(0.002, 0.006), c: hx(R.pick(['#c8b89a', '#e8e0d0', '#a89070', '#f0e8c0', '#d8c0e8'])), out: R.bool() }));
      let lx = n / 2, ly = n * 0.4;
      T(g, 'Look', 'Chunky'); T(g, 'Light', { porch: 'Porch Lamp', street: 'Street Lamp', lantern: 'Lantern' }[lamp]); T(g, 'Wall', wall ? 'Wall' : 'Open Sky'); T(g, 'Moths', moths.length);
      const spot = T(g, 'Hangs', alt(g, 'Centre', [['Centre', 1.5], ['High Corner', 1], ['Low', 1], ['By the Wall', 1]])), side = g.alt() < 0.5 ? -1 : 1;
      const hx0 = spot === 'High Corner' ? n / 2 + side * n * 0.28 : spot === 'By the Wall' ? n / 2 + side * n * 0.34 : n / 2, hy0 = spot === 'High Corner' ? n * 0.22 : spot === 'Low' ? n * 0.66 : spot === 'By the Wall' ? n * 0.46 : n * 0.4;
      lx = hx0; ly = hy0;
      return (t) => {
        if (g.input.inside) { lx += (g.input.x * n - lx) * 0.2; ly += (g.input.y * n - ly) * 0.2; }
        else { lx += (hx0 + Math.sin(t * 0.2) * n * 0.08 - lx) * 0.05; ly += (hy0 - ly) * 0.05; }
        if (g.input.listening && g.input.beats() && g.input.level > 0.1) for (const m of moths) { m.r = Math.min(20 * s, m.r + 7 * s); m.out = true; }
        if (wall) { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = ((y % 5 === 0) || ((x + ((y / 5 | 0) & 1) * 4) % 8 === 0)) ? shade(wall, 0.75) : wall; }
        else sky(g, S, n, t, 40, seed);
        K.glow(g, lx, ly, n * 0.45, warm, 6, 0.35);
        // the lamp
        if (lamp === 'porch') { rect(g, lx - 3 * s, ly - 6 * s, 6 * s, 2 * s, hx('#2a2a30')); rect(g, lx - s, ly - 4 * s, 2 * s, s, hx('#3a3a40')); }
        if (lamp === 'street') { rect(g, lx - 0.5, ly - 3 * s, 1, n, hx('#1a1a20')); rect(g, lx - 4 * s, ly - 4 * s, 8 * s, 2 * s, hx('#2a2a30')); }
        if (lamp === 'lantern') { rect(g, lx - 3 * s, ly - 3 * s, 6 * s, 7 * s, hx('#2a2a30')); rect(g, lx - 2 * s, ly - 2 * s, 4 * s, 5 * s, mix(warm, WHITE, 0.3)); }
        K.ell(g, lx, ly, 2 * s, 2.4 * s, (x, y, nx, ny) => nx < -0.2 && ny < -0.2 ? WHITE : mix(warm, WHITE, 0.5));
        for (const m of moths) {
          m.a += m.w; m.r += m.out ? m.k * 40 : -m.k * 40 * (m.r / (10 * s));
          if (m.r < 1.5 * s) m.out = true; if (m.r > 20 * s) m.out = false;
          const x = lx + Math.cos(m.a) * m.r, y = ly + Math.sin(m.a) * m.r * 0.8, flap = ((t * 18 + m.a * 3) | 0) & 1;
          put(g, x, y, m.c); put(g, x + 1, y, m.c);
          if (flap) { put(g, x - 1, y - 1, m.c); put(g, x + 2, y - 1, m.c); } else { put(g, x - 1, y, shade(m.c, 0.7)); put(g, x + 2, y, shade(m.c, 0.7)); }
        }
      };
  }

  // Stage Lights: the original, exactly, with input hooks that never draw from R
  function stageOG(R, U, g) {
      const { n, d } = g, s = n / 100, nz = U.noise(R), haze = new Float32Array(n * 2 * n), floorY = Math.round(78 * s);
      for (let y = 0; y < n; y++) for (let x = 0; x < 2 * n; x++) haze[y * 2 * n + x] = 0.55 + 0.45 * nz.fbm(x * 0.05 / s, y * 0.07 / s, 0, 3);
      const m = R.int(4, 6), h0 = R.range(0, 100), fixtures = Array.from({ length: m }, (_, k) => ({ x: (k + 0.5) / m * n, ph: R() * TAU, w: R.range(0.25, 0.5), amp: R.range(0.3, 0.6), half: R.range(0.07, 0.12), hue: h0 + k * R.range(8, 25) }));
      const acc = new Float32Array(n * n * 3), DARK0 = rgb(6, 6, 10), DARK1 = rgb(12, 12, 16);
      let strobe = 0, swing = 0, hueKick = 0, kick = 0;
      T(g, 'Look', 'Classic'); T(g, 'Lights', m); T(g, 'Grid', n);
      // new trait: who is on the stage
      const act = T(g, 'Act', alt(g, 'Singer', [['Singer', 3], ['Band', 1.2], ['Dancer', 1], ['Empty Stage', 0.6]]));
      return (t) => {
        if (g.input.taps().length) strobe = 4;
        // Listen: the beams swell with the music, swing faster when it is loud, and hit a short strobe on each beat
        // (no white flash from sound: a beat kicks the beams brighter instead, which is kinder to the eyes)
        const L = g.input.listening;
        if (L) { swing += g.input.level * 0.06; if (g.input.beats()) { kick = 1; hueKick += 9; } }
        kick *= 0.75;
        const gain = L ? 0.55 + g.input.level * 0.9 + kick * 0.7 : 1;
        acc.fill(0);
        const off = Math.floor(t * 2) % n;
        for (const f of fixtures) {
          // aimed at the pointer when there is one
          const th = g.input.inside ? Math.max(-1.2, Math.min(1.2, Math.atan2(g.input.x * n - f.x, Math.max(1, g.input.y * n - 6 * s)))) : Math.sin(t * f.w + f.ph + swing) * f.amp, dx0 = Math.sin(th), dy0 = Math.cos(th), tan = Math.tan(f.half);
          const col = U.hsb(f.hue + t * 2 + hueKick, 90, 100), cr = col[0] / 255 * gain, cg = col[1] / 255 * gain, cb = col[2] / 255 * gain;
          const ta = Math.tan(th - f.half), tb = Math.tan(th + f.half);
          for (let y = Math.ceil(6 * s); y < floorY; y++) {
            const vy = y - 6 * s, xa = Math.max(0, Math.floor(f.x + vy * ta) - 1), xb = Math.min(n - 1, Math.ceil(f.x + vy * tb) + 1);
            for (let x = xa; x <= xb; x++) {
              const vx = x - f.x, along = vx * dx0 + vy * dy0;
              if (along <= 0) continue;
              const perp = Math.abs(vx * dy0 - vy * dx0), w = along * tan;
              if (perp > w) continue;
              const k = (1 - perp / w) * 0.55 * haze[(y | 0) * 2 * n + x + off], i = ((y | 0) * n + x) * 3;
              acc[i] += cr * k; acc[i + 1] += cg * k; acc[i + 2] += cb * k;
            }
          }
          // a pool where the beam lands
          const ly = floorY + 3 * s, lx = f.x + (ly - 6 * s) * dx0 / dy0, pw = (ly - 6 * s) * tan * 1.2;
          for (let y = floorY; y < floorY + 8 * s && y < n; y++) for (let x = Math.floor(lx - pw); x <= lx + pw; x++) { if (x < 0 || x >= n) continue; const q = ((x - lx) / pw) ** 2 + ((y - ly) / (3 * s)) ** 2; if (q < 1) { const i = (y * n + x) * 3; acc[i] += cr * 0.7; acc[i + 1] += cg * 0.7; acc[i + 2] += cb * 0.7; } }
        }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, j = i * 3, b = dth(x, y) * 0.25 - 0.12, base = y < floorY ? 6 : 12;
          const r = acc[j], gg = acc[j + 1], bb = acc[j + 2];
          if (r === 0 && gg === 0 && bb === 0) { d[i] = y < floorY ? DARK0 : DARK1; continue; }
          const qr = Math.min(255, Math.max(0, Math.round((r + b) * 4) * 64)), qg = Math.min(255, Math.max(0, Math.round((gg + b) * 4) * 64)), qb = Math.min(255, Math.max(0, Math.round((bb + b) * 4) * 64));
          d[i] = rgb(base + qr, base + qg, base + 4 + qb);
        }
        rect(g, 0, 2 * s, n, 2 * s, rgb(70, 70, 76));
        for (const f of fixtures) { rect(g, f.x - 2 * s, 3 * s, 4 * s, 4 * s, rgb(30, 30, 34)); rect(g, f.x - s, 6 * s, 2 * s, s, rgb(255, 255, 255)); }
        // the singer and the mic stand (or the band, a dancer, or an empty stage)
        const sx = n / 2 + Math.sin(t * 0.8) * s, sy = floorY, SIL = rgb(4, 4, 6);
        const person = (px, ph, sc) => { X.poly(g, [px - 5 * s * sc, sy, px + 5 * s * sc, sy, px + 3 * s * sc, sy - 18 * s * sc, px - 3 * s * sc, sy - 18 * s * sc], SIL); disc(g, px, sy - 21 * s * sc, 3.2 * s * sc, SIL); };
        if (act !== 'Dancer') { if (act !== 'Empty Stage') person(sx, 0, 1); line(g, n / 2 + 6 * s, sy, n / 2 + 6 * s, sy - 20 * s, rgb(10, 10, 12)); line(g, n / 2 + 6 * s, sy - 20 * s, sx + 2 * s, sy - 20 * s, rgb(10, 10, 12)); }
        if (act === 'Band') {
          const gx = n * 0.24 + Math.sin(t * 1.1) * s; person(gx, 1, 0.9); K.thick(g, gx - 5 * s, sy - 9 * s, gx + 6 * s, sy - 13 * s, Math.max(2, Math.round(1.5 * s)), SIL); disc(g, gx - 3 * s, sy - 8 * s, 2.6 * s, SIL);
          const dx = n * 0.76; disc(g, dx, sy - 5 * s, 5 * s, SIL); rect(g, dx - 9 * s, sy - 10 * s, 5 * s, 1.2 * s, SIL); rect(g, dx + 4 * s, sy - 12 * s, 5 * s, 1.2 * s, SIL); person(dx, 2, 0.8);
        }
        if (act === 'Dancer') {
          const sw = Math.sin(t * 1.6), px = n / 2 + sw * 6 * s; person(px, 0, 0.95);
          K.thick(g, px, sy - 16 * s, px - 8 * s, sy - 24 * s + sw * 4 * s, Math.max(2, Math.round(1.4 * s)), SIL); K.thick(g, px, sy - 16 * s, px + 8 * s, sy - 22 * s - sw * 4 * s, Math.max(2, Math.round(1.4 * s)), SIL);
        }
        if (strobe > 0) { strobe--; if (strobe > 1) for (let i = 0; i < n * n; i++) d[i] = mix(d[i], WHITE, 0.7); }
      };
  }
  // Stage Lights: the reworked look, an extra mode
  function stageNew(R, U, g) {
      const { n, d } = g, s = n / 40, m = R.int(3, 6), PAL = R.pick([['#ff2a6a', '#2a8aff', '#ffd23a'], ['#ff00d0', '#00e0ff'], ['#ffffff'], ['#2aff6a', '#ff6a00', '#8a2aff'], ['#ff3a3a', '#ff9a2a']]).map(hx);
      const heads = Array.from({ length: m }, (_, k) => ({ x: n * (k + 0.5) / m, c: PAL[k % PAL.length], ph: R.range(0, TAU), w: R.range(0.06, 0.12) })), haze = hx('#0c0a14');
      const crowd = Array.from({ length: n }, (_, x) => Math.round((0.1 + 0.06 * K.hash(x >> 1, 5) + (K.hash(x >> 2, 9) > 0.8 ? 0.06 : 0)) * n));
      let strobe = 0, swing = 0, kick = 0;
      const smoke = T(g, 'Haze', alt(g, 'Clear', [['Clear', 3], ['Smoke', 1]]));
      T(g, 'Look', 'Chunky'); T(g, 'Gels', ['Pop', 'Neon', 'White', 'Acid', 'Fire'][['#ff2a6a', '#ff00d0', '#ffffff', '#2aff6a', '#ff3a3a'].map(hx).indexOf(PAL[0])]); T(g, 'Lights', m);
      return (t) => {
        if (g.input.taps().length) strobe = 4;
        const L = g.input.listening;
        if (L) { swing += g.input.level * 0.08; if (g.input.beats()) kick = 1; }
        kick *= 0.75;
        const widen = L ? 0.7 + g.input.level * 0.8 + kick * 0.6 : 1;
        strobe = Math.max(0, strobe - 1);
        for (let i = 0; i < n * n; i++) d[i] = haze;
        if (smoke === 'Smoke') for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (K.hash((x + (t * 2 | 0)) >> 2, y >> 2, 6) < 0.35) d[y * n + x] = hx('#1a1626');
        rect(g, 0, 0, n, 2 * s, hx('#2a2a30')); for (let x = 0; x < n; x += 2) put(g, x, s, hx('#4a4a54'));
        for (const h of heads) {
          const tx = g.input.inside ? g.input.x * n : n / 2 + Math.sin(t * 0.7 + h.ph + swing) * n * 0.45, ty = n, hw = h.w * widen;
          const ax = tx - h.x, ay = ty - 2 * s, len = Math.hypot(ax, ay), ux = ax / len, uy = ay / len;
          for (let y = Math.ceil(2 * s); y < n; y++) for (let x = 0; x < n; x++) {
            const px = x + 0.5 - h.x, py = y + 0.5 - 2 * s, along = px * ux + py * uy, across = Math.abs(px * uy - py * ux);
            if (along > 0 && across < 0.6 + along * hw) { const i = y * n + x; d[i] = mix(d[i], h.c, across < along * hw * 0.4 ? 0.45 : 0.25); }
          }
          rect(g, h.x - 1.5 * s, 2 * s, 3 * s, 2 * s, hx('#1a1a20')); put(g, h.x, 4 * s, mix(h.c, WHITE, 0.6));
        }
        for (let x = 0; x < n; x++) for (let y = n - crowd[x]; y < n; y++) d[y * n + x] = BLACK;
        for (let k = 0; k < n / 3; k++) { const x = K.hash(k, 1) * n, up = Math.sin(t * 4 + k) > 0.3; if (up) { const y = n - crowd[x | 0]; rect(g, x, y - 3 * s, 1, 3 * s, BLACK); } }
        if (strobe > 2) for (let i = 0; i < n * n; i++) d[i] = mix(d[i], WHITE, 0.7);
      };
  }

  add({
    name: 'Candles', seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Click a candle to blow it out or light it again.',
    listens: 'The flames dance with the noise in the room and duck low at every clap.',
    recipe: 'A cluster of candles of every height in a dark room, each flame a flickering sprite in a stepped halo that lights the wall behind. Wax drips and the candles slowly burn down. Click one to blow it out, and again to light it.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), ink = hx('#0a0608');
      const WAX = R.pick([['#f2ece0'], ['#c8102e', '#f2ece0'], ['#f2ece0', '#e8c890', '#d0a070'], ['#1d1d24', '#3a3a44'], ['#ff6f91', '#ffc75f', '#00c9a7', '#845ec2'], ['#2f6db5', '#f2ece0']]).map(hx);
      const wall = hx(R.pick(['#1c1418', '#14181c', '#201612', '#16121e'])), brick = R.bool(0.45), table = K.tones(hx(R.pick(['#5a3420', '#2a2a34', '#6a5a4a']))), flameK = R.pick(['warm', 'warm', 'warm', 'blue', 'green', 'pink']), F = fire(flameK);
      const holder = R.pick(['none', 'sticks', 'jars', 'plate']), edge = Math.round(n * 0.8);
      const cs = [], m = R.int(3, 7);
      for (let k = 0; k < m; k++) cs.push({ x: n * (0.12 + 0.76 * (k + 0.5) / m) + R.range(-1.5, 1.5) * s, w: R.int(2, 4) * s, h: R.range(0.14, 0.4) * n, c: K.tones(R.pick(WAX)), lit: true, ph: R.range(0, 10), smoke: 0, drips: Array.from({ length: R.int(0, 3) }, () => [R.range(-0.8, 0.8), R.range(1, 4)]) });
      cs.sort((a, b) => a.h - b.h);
      T(g, 'Wax', ['Ivory', 'Red and Ivory', 'Beeswax', 'Black', 'Candy', 'Blue and Ivory'][[1, 2, 3, 2, 4, 2].findIndex((l, i) => l === WAX.length && hx(['#f2ece0', '#c8102e', '#f2ece0', '#1d1d24', '#ff6f91', '#2f6db5'][i]) === WAX[0])]); T(g, 'Flame', CAP(flameK)); T(g, 'Holder', { none: 'None', sticks: 'Brass Sticks', jars: 'Jars', plate: 'Plate' }[holder]); T(g, 'Candles', cs.length); T(g, 'Wall', brick ? 'Brick' : 'Plaster');
      let fph = 0, gut = 0;
      return (t) => {
        for (const tp of g.input.taps()) for (const c of cs) if (Math.abs(tp.x * n - c.x) < c.w + s && tp.y * n < edge + 2 && tp.y * n > edge - c.h - 8 * s) { c.lit = !c.lit; if (!c.lit) c.smoke = 30; }
        // Listen: the flames dance faster in a loud room and gutter low on every clap or beat
        const L = g.input.listening;
        if (L) { fph += g.input.level * 2.5; if (g.input.beats()) gut = 1; }
        gut *= 0.82;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = y < edge ? (brick && ((y % 4 === 0) || ((x + ((y >> 2) & 1) * 3) % 6 === 0)) ? shade(wall, 0.7) : wall) : y === edge ? table[3] : table[2];
        // halos first, so the candles sit in front of their own light
        for (const c of cs) if (c.lit) { const top = edge - c.h; K.glow(g, c.x, top - 3 * s, 10 * s, F[1], 4, gut > 0.02 || L ? 0.32 * (1 - gut * 0.5) * (L ? 0.9 + g.input.level * 0.3 : 1) : 0.32); }
        for (const c of cs) {
          const top = Math.round(edge - c.h + (t * 0.05 % 5) * 0);
          const holderY = holder === 'sticks' ? 3 * s : 0;
          K.lathe(Lr, c.x, top - holderY, edge - holderY, () => c.w, c.c, -0.55);
          rect(Lr, c.x - c.w, top - holderY, c.w * 2, 1, c.c[4]);
          for (const [dx, len] of c.drips) rect(Lr, c.x + dx * c.w, top - holderY, 1, len * s, c.c[3]);
          if (holder === 'sticks') { rect(Lr, c.x - s, edge - holderY, 2 * s, holderY, hx('#c9a227')); K.ell(Lr, c.x, edge - 0.5, c.w + 2 * s, 1.2 * s, hx('#a8861a')); }
          if (holder === 'jars') for (let y = Math.round(edge - c.h * 0.6); y < edge; y++) for (let x = Math.round(c.x - c.w - 1.5 * s); x < c.x + c.w + 1.5 * s; x++) { const i = y * n + x; if (x >= 0 && x < n) Lr.d[i] = mix(Lr.d[i] || d[i], hx('#a8d8e8'), 0.35); }
          K.commit(g, Lr, ink);
          put(g, c.x, top - holderY - 1, ink);   // the wick
          if (c.lit) {
            const fr = gut > 0.35 ? FLAME[3] : FLAME[((t * 10 + fph + c.ph * 7) | 0) % 4], sc = Math.max(1, Math.round(s));
            K.blit(g, fr, c.x - 2 * sc, top - holderY - 1 - fr.h * sc, flameMap(F), false, sc);
          } else if (c.smoke > 0) {
            c.smoke -= 0.25;
            for (let k = 0; k < 6; k++) put(g, c.x + Math.sin(t * 2 + k) * (k * 0.3), top - holderY - 2 - k * 1.5 * s, mix(wall, WHITE, 0.25 * c.smoke / 30));
          }
        }
        if (holder === 'plate') { K.ell(g, n / 2, edge + 1.5 * s, n * 0.44, 2.2 * s, (x, y, nx, ny) => ny < 0 ? 0 : hx('#c9a227')); }
      };
    },
  });

  // the lab's helpers for Sky Lanterns (import-daily-issue.mjs)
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
  // the lab's helpers for Sky Lanterns (import-daily-issue.mjs)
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
    name: 'Sky Lanterns', countTraits: ["Sky","Lanterns","Rare Find"], seed: 3, sizes: [40, 50], fps: 12,
    interactive: 'Tap to release a glowing sky lantern with a warm ripple; hold and drag to sweep a breeze across the drifting lanterns.',
    recipe: 'Glowing paper lanterns lift off dark waters, arched bridges, lantern boats, pagodas, and hillside towns into rich night skies, mirrored in rippling water below. Tap to release a lantern and drag to bend the breeze.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40;
      const leg = legOf(g, 'Sky Lanterns', ['Zero-G Chamber', 'Signal Conduit', 'Starlight Sea']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Private fast helpers for Sky Lanterns (no #000000 neutral black, no #1afe49)
      const addPx = (buf, x, y, cr, cg, cb, a) => {
        x |= 0; y |= 0;
        if (x < 0 || y < 0 || x >= n || y >= n) return;
        const i = y * n + x, v = buf[i];
        const r = Math.min(255, (v & 255) + ((cr * a) >> 8));
        const gg = Math.min(255, ((v >> 8) & 255) + ((cg * a) >> 8));
        const b = Math.min(255, ((v >> 16) & 255) + ((cb * a) >> 8));
        buf[i] = (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
      };
      const addGlow = (buf, cx, cy, rad, col, aInner, aOuter) => {
        const cr = col & 255, cg = (col >> 8) & 255, cb = (col >> 16) & 255;
        const r2 = rad * rad, r1 = r2 * 0.38;
        const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(n - 1, Math.ceil(cx + rad));
        const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(n - 1, Math.ceil(cy + rad));
        for (let y = y0; y <= y1; y++) {
          const dy = y - cy, dy2 = dy * dy, row = y * n;
          for (let x = x0; x <= x1; x++) {
            const dx = x - cx, d2 = dx * dx + dy2;
            if (d2 > r2) continue;
            const a = d2 <= r1 ? aInner : aOuter;
            const i = row + x, v = buf[i];
            const rr = Math.min(255, (v & 255) + ((cr * a) >> 8));
            const gg = Math.min(255, ((v >> 8) & 255) + ((cg * a) >> 8));
            const bb = Math.min(255, ((v >> 16) & 255) + ((cb * a) >> 8));
            buf[i] = (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
          }
        }
      };
      const ditherBand = (buf, y0, y1, ramp) => {
        const m = ramp.length, h = Math.max(1, y1 - y0), bandH = h / m;
        for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
          const fy = (y - y0) / bandH, i0 = Math.min(m - 1, fy | 0), i1 = Math.min(m - 1, i0 + 1);
          const local = fy - i0, row = y * n, c0 = ramp[i0], c1 = ramp[i1];
          // Crisp flat bands with a clean narrow dither seam only near the band boundary
          if (i0 === i1 || local < 0.72) {
            buf.fill(c0, row, row + n);
          } else {
            const f = (local - 0.72) / 0.28;
            for (let x = 0; x < n; x++) buf[row + x] = f > dth(x, y) ? c1 : c0;
          }
        }
      };
      const setPx = (buf, x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < n && y < n) buf[y * n + x] = c; };
      const fillRect = (buf, x, y, w, h, c) => {
        const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
        const x1 = Math.min(n, Math.round(x + w)), y1 = Math.min(n, Math.round(y + h));
        for (let yy = y0; yy < y1; yy++) buf.fill(c, yy * n + x0, yy * n + Math.max(x0, x1));
      };
      const drawMoon = (buf, mx, my, mr, col, skyCol, crescent) => {
        addGlow(buf, mx, my, mr * 2.2, col, 44, 18);
        const r2 = mr * mr;
        for (let y = Math.max(0, Math.floor(my - mr)); y <= Math.min(n - 1, Math.ceil(my + mr)); y++) {
          for (let x = Math.max(0, Math.floor(mx - mr)); x <= Math.min(n - 1, Math.ceil(mx + mr)); x++) {
            const dx = x - mx, dy = y - my;
            if (dx * dx + dy * dy <= r2) {
              if (crescent) {
                const cdx = x - (mx + mr * 0.55), cdy = y - (my - mr * 0.25);
                if (cdx * cdx + cdy * cdy <= r2 * 0.88) continue;
              }
              buf[y * n + x] = col;
            }
          }
        }
      };

      // Lantern sprites (d=shaded top, m=mid paper, l=lit paper, b=core, f=flame, k=ink outline)
      const SPR_BIG = K.spr(['.ddd.', 'dmmmd', 'mlblm', 'mlblm', '.lbl.', '..f..']);
      const SPR_MID = K.spr(['.d.', 'mlm', 'lbl', '.f.']);
      const SPR_POD = K.spr(['..c..', '.dlb.', 'dlmld', '.dlb.', '..c..']);
      const SPR_TRON = K.spr(['..l..', '.lml.', 'lmwml', '.lml.', '..l..', '..f..']);
      const SPR_TRON_MID = K.spr(['.l.', 'lwl', '.l.', '.f.']);
      const SPR_ORB = K.spr(['.ddd.', 'dlbld', 'lbmbl', '.lbl.', '..f..']);
      const PERSON = K.spr(['.k.', 'kkk', '.k.', 'k.k']);

      // Shared breeze & tap state (purely deterministic, never draws from R)
      let prevPx = -1, prevPy = -1, windX = 0, windY = 0, tapSeq = 0;
      const bursts = []; // { x, y, age, maxAge, col, water }
      const sparks = []; // { x, y, vx, vy, age, col }

      const updateInput = (t, horizon, onTap) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          onTap(tx, ty, tapSeq);
        }
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n, py = g.input.y * n;
          if (prevPx >= 0) {
            const dx = Math.max(-4, Math.min(4, px - prevPx));
            const dy = Math.max(-4, Math.min(4, py - prevPy));
            windX = windX * 0.55 + (dx * 0.35 + (dx === 0 ? 0.22 : 0));
            windY = windY * 0.55 + (dy * 0.25 - 0.14);
          } else {
            windX = 0.22; windY = -0.14;
          }
          prevPx = px; prevPy = py;
          if (sparks.length < 28) {
            const h1 = K.hash(tapSeq + (t * 12 | 0), (px * 3 | 0), 71);
            sparks.push({ x: px + (h1 - 0.5) * 3, y: py + (K.hash((t * 12 | 0), (py * 3 | 0), 73) - 0.5) * 3, vx: windX * 0.9 + (h1 - 0.5) * 0.2, vy: windY * 0.6 - 0.18, age: 0, maxAge: 10 });
          }
        } else {
          prevPx = -1; prevPy = -1;
          windX *= 0.86; windY *= 0.86;
        }
      };

      // =========================================================================
      // LEGENDARY 0: ZERO-G CHAMBER (Futuristic Quantum Containment Lab)
      // =========================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const plasmaName = T(g, 'Plasma', wpick(LR, [['Arc Cyan', 40], ['Fusion Amber', 32], ['Ion Violet', 28]]));
        const chamberName = T(g, 'Chamber', wpick(LR, [['Vertical Shaft', 38], ['Cryo Dome', 34], ['Orbital Bay', 28]]));
        const fieldName = T(g, 'Field', wpick(LR, [['Gyro Rings', 38], ['Flux Beams', 34], ['Mag-Pulse', 28]]));

        const ZPAL = {
          'Arc Cyan': {
            wall: ['#3f526e', '#6f87a6', '#aebfd6', '#dce6f2', '#f2f7fc'].map(hx),
            shaft: ['#0c1526', '#14223b', '#1d3254', '#2a4570'].map(hx),
            floor: ['#0e182a', '#192a44', '#2a4060'].map(hx),
            plasma: ['#0c527a', '#1896d6', '#58e0ff', '#c4faff', '#f4ffff'].map(hx),
            accent: hx('#ff9e36'), trim: hx('#24344d'),
          },
          'Fusion Amber': {
            wall: ['#4a5368', '#7d889e', '#bcc5d4', '#e4e9f0', '#f6f8fb'].map(hx),
            shaft: ['#121422', '#1d2036', '#2a2e4a', '#3a3f60'].map(hx),
            floor: ['#141624', '#22263c', '#343a56'].map(hx),
            plasma: ['#8c360e', '#d86e1a', '#ffae34', '#ffe488', '#fffbe2'].map(hx),
            accent: hx('#44dcff'), trim: hx('#2a2f44'),
          },
          'Ion Violet': {
            wall: ['#444e6e', '#7683a6', '#b6c0dc', '#dfe5f4', '#f4f6fc'].map(hx),
            shaft: ['#111026', '#1c1a3c', '#292656', '#3a3674'].map(hx),
            floor: ['#121228', '#1f1e40', '#312f5e'].map(hx),
            plasma: ['#4a1678', '#8a32cc', '#d468ff', '#f4baff', '#fff2ff'].map(hx),
            accent: hx('#3ee4d0'), trim: hx('#282848'),
          },
        }[plasmaName];

        const horizon = Math.round(n * (chamberName === 'Orbital Bay' ? 0.70 : 0.67));
        const cx0 = n * 0.5;
        const bg = new Uint32Array(n * n);
        const side = LR() < 0.5 ? 1 : -1;

        // 1. Deep recessed quantum containment shaft backdrop
        ditherBand(bg, 0, horizon, ZPAL.shaft);

        // Subtle clean-room vertical telemetry ribs inside recessed shaft
        for (let x = 4; x < n - 4; x += 6) {
          for (let y = 2; y < horizon; y++) {
            if ((y & 3) !== 0) bg[y * n + x] = mix(bg[y * n + x], ZPAL.shaft[3], 0.25);
          }
        }
        // Horizontal glass viewport seam across the shaft
        const midSeam = Math.round(horizon * 0.48);
        for (let x = 2; x < n - 2; x++) {
          bg[midSeam * n + x] = mix(bg[midSeam * n + x], ZPAL.wall[1], 0.35);
        }

        // 2. Glossy containment floor deck + perspective clean-room floor panels
        ditherBand(bg, horizon, n, [ZPAL.floor[2], ZPAL.floor[1], ZPAL.floor[0]]);
        for (let y = horizon; y < n; y++) {
          const dy = y - horizon;
          // Sleek angled white/silver deck flank curbs
          const edgeW = Math.round((chamberName === 'Orbital Bay' ? 4 : 5) * s + dy * 0.28);
          for (let x = 0; x < edgeW && x < n; x++) {
            const c = x === edgeW - 1 ? ZPAL.wall[4] : x === edgeW - 2 ? ZPAL.wall[3] : ZPAL.wall[2];
            bg[y * n + x] = c;
            bg[y * n + (n - 1 - x)] = c;
          }
          // Floor panel seam ticks
          if (dy === 0) {
            for (let x = edgeW; x < n - edgeW; x++) bg[y * n + x] = ZPAL.wall[3];
          } else if (dy % Math.max(3, Math.round(3.5 * s)) === 0) {
            for (let x = edgeW; x < n - edgeW; x++) bg[y * n + x] = mix(bg[y * n + x], ZPAL.wall[1], 0.35);
          }
        }

        // 3. Sleek White/Slate Clean-Room Architecture by Chamber trait
        const emitters = []; // { x, y }
        if (chamberName === 'Vertical Shaft') {
          const pw = Math.max(5, Math.round(6 * s));
          // Left & right titanium-white clean-room containment pylons
          for (let y = 0; y < horizon; y++) {
            const seam = (y % Math.max(5, Math.round(6 * s))) === 0;
            for (let x = 0; x < pw; x++) {
              const col = seam ? ZPAL.wall[0] : x === pw - 1 ? ZPAL.wall[4] : x === pw - 2 ? ZPAL.wall[3] : x >= pw - 4 ? ZPAL.wall[2] : ZPAL.wall[1];
              bg[y * n + x] = col;
              bg[y * n + (n - 1 - x)] = col;
            }
            // Recessed inner glowing plasma strip along pylon edge
            if ((y % 4) < 2 && y > 4 && y < horizon - 3) {
              bg[y * n + pw] = ZPAL.plasma[1];
              bg[y * n + (n - 1 - pw)] = ZPAL.plasma[1];
            }
          }
          // Overhead gantry bulkhead cap + clamp emitters
          const topH = Math.max(3, Math.round(3.6 * s));
          fillRect(bg, 0, 0, n, topH, ZPAL.wall[3]);
          fillRect(bg, 0, topH, n, 1, ZPAL.wall[0]);
          fillRect(bg, Math.round(cx0 - 6 * s), 1, Math.round(12 * s), topH, ZPAL.wall[2]);
          fillRect(bg, Math.round(cx0 - 4 * s), topH, Math.round(8 * s), 1, ZPAL.plasma[2]);
          // Status accent LEDs on white pylons
          for (const ly of [Math.round(horizon * 0.25), Math.round(horizon * 0.65)]) {
            setPx(bg, pw - 3, ly, ZPAL.accent);
            setPx(bg, n - pw + 2, ly, ZPAL.accent);
          }
          // Central floor magnetic emitter ring pad
          const emW = Math.round(9 * s);
          fillRect(bg, cx0 - emW, horizon - 1, emW * 2, 2, ZPAL.wall[3]);
          fillRect(bg, cx0 - emW + 2, horizon - 1, emW * 2 - 4, 1, ZPAL.plasma[2]);
          emitters.push({ x: cx0, y: horizon - 1 });
        } else if (chamberName === 'Cryo Dome') {
          // Curved white geodesic clean-room dome framing the upper chamber
          const domeR = n * 0.56;
          for (let y = 0; y < horizon; y++) {
            for (let x = 0; x < n; x++) {
              const dx = x - cx0, dy = y - horizon * 0.72;
              const dist = Math.hypot(dx * 1.08, dy * 1.15);
              if (dist > domeR) {
                const rim = dist - domeR;
                const seam = ((x + y) % 9 === 0) || (y % 6 === 0);
                bg[y * n + x] = rim < 1.3 ? ZPAL.wall[4] : rim < 2.6 ? ZPAL.wall[3] : seam ? ZPAL.wall[0] : ZPAL.wall[2];
              } else if (Math.abs(dist - domeR + 1.2) < 0.7) {
                bg[y * n + x] = ZPAL.plasma[1];
              }
            }
          }
          // Geodesic dome structural ribs inside the viewport
          for (const ang of [-0.55, 0, 0.55]) {
            for (let r = 3; r < horizon; r++) {
              const rx = Math.round(cx0 + Math.sin(ang) * r * 0.75);
              const ry = r;
              if (rx > 2 && rx < n - 3 && ry < horizon) {
                bg[ry * n + rx] = mix(bg[ry * n + rx], ZPAL.wall[2], 0.35);
              }
            }
          }
          // Central circular raised magnetic pedestal on deck
          const pr = Math.round(7 * s);
          fillRect(bg, cx0 - pr, horizon - 2, pr * 2, 3, ZPAL.wall[2]);
          fillRect(bg, cx0 - pr + 1, horizon - 2, pr * 2 - 2, 1, ZPAL.wall[4]);
          fillRect(bg, cx0 - pr + 3, horizon - 1, pr * 2 - 6, 1, ZPAL.plasma[3]);
          setPx(bg, cx0 - pr + 1, horizon, ZPAL.accent);
          setPx(bg, cx0 + pr - 2, horizon, ZPAL.accent);
          emitters.push({ x: cx0, y: horizon - 2 });
        } else {
          // Orbital Bay: heavy white angled clean-room bulkhead struts + telemetry strip + twin emitter columns
          fillRect(bg, 0, 0, n, 3, ZPAL.wall[3]);
          fillRect(bg, 0, 3, n, 1, ZPAL.wall[0]);
          for (let y = 0; y < horizon; y++) {
            const strutW = Math.max(3, Math.round(8 * s - (y / horizon) * 4.5 * s));
            for (let x = 0; x < strutW; x++) {
              const col = x === strutW - 1 ? ZPAL.wall[4] : x === strutW - 2 ? ZPAL.wall[3] : (y % 5 === 0) ? ZPAL.wall[0] : ZPAL.wall[2];
              bg[y * n + x] = col;
              bg[y * n + (n - 1 - x)] = col;
            }
          }
          // Horizontal clean-room observation lab console rail at horizon
          fillRect(bg, 0, horizon - 2, n, 2, ZPAL.wall[2]);
          fillRect(bg, 0, horizon - 2, n, 1, ZPAL.wall[4]);
          // Twin magnetic launch pads left & right
          for (const ex of [Math.round(n * 0.30), Math.round(n * 0.70)]) {
            fillRect(bg, ex - 4, horizon - 2, 8, 2, ZPAL.wall[0]);
            fillRect(bg, ex - 3, horizon - 2, 6, 1, ZPAL.plasma[2]);
            setPx(bg, ex - 4, horizon - 1, ZPAL.accent);
            setPx(bg, ex + 3, horizon - 1, ZPAL.accent);
            emitters.push({ x: ex, y: horizon - 2 });
          }
        }

        // Floating plasma containment lantern-pods (cleanly stratified across the chamber)
        const pods = [];
        const spawnPod = (x, y, z, id) => pods.push({
          x, y, z, vx: (K.hash(id, 1, 701) - 0.5) * 0.10, ph: K.hash(id, 2, 701) * TAU,
        });
        const cnt = LR.int(6, 8);
        for (let k = 0; k < cnt; k++) {
          const z = 0.28 + (k / Math.max(1, cnt - 1)) * 0.66;
          const u = (k + 0.5) / cnt;
          let px;
          if (chamberName === 'Orbital Bay') {
            const colX = (k & 1) ? 0.30 : 0.70;
            px = (colX + (K.hash(k, 9, 703) - 0.5) * 0.16) * n;
          } else {
            px = (0.22 + u * 0.56 + (K.hash(k, 9, 703) - 0.5) * 0.08) * n;
          }
          const py = 5 + (1 - ((k * 0.37 + LR() * 0.25) % 0.85)) * (horizon - 10);
          spawnPod(Math.max(6, Math.min(n - 10, px)), py, z, k + 1);
        }

        let spawnId = 100, nextT = 1.5;
        const podMap = {
          c: ZPAL.wall[3], d: ZPAL.plasma[1], l: ZPAL.plasma[2],
          b: ZPAL.plasma[3], m: ZPAL.plasma[4],
        };

        // Draw crisp continuous 3D-shaded floating magnetic containment ring (back half then front half)
        const drawMagRing = (buf, rcx, rcy, rx, ry, tilt, phase, yClip, frontHalf) => {
          const steps = 72;
          const ct = Math.cos(tilt), st = Math.sin(tilt);
          for (let i = 0; i < steps; i++) {
            const a = (i / steps) * TAU;
            const isFront = Math.sin(a) >= 0;
            if (isFront !== frontHalf) continue;
            const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
            const px = Math.round(rcx + ex * ct - ey * st);
            const py = Math.round(rcy + ex * st + ey * ct);
            if (px < 2 || px >= n - 2 || py < 2 || py >= yClip) continue;
            const node = Math.sin(a * 2 - phase);
            const col = !isFront
              ? (node > 0.75 ? ZPAL.plasma[2] : ZPAL.plasma[0])
              : (node > 0.84 ? ZPAL.plasma[4] : node > 0.25 ? ZPAL.plasma[3] : ZPAL.plasma[2]);
            buf[py * n + px] = col;
          }
        };

        return (t) => {
          updateInput(t, horizon, (tx, ty, sid) => {
            const ly = Math.min(ty, horizon - 5);
            if (pods.length < 28) spawnPod(Math.max(6, Math.min(n - 10, tx - 2)), ly, 0.96, 500 + sid);
            bursts.push({ x: tx, y: ty, age: 0, maxAge: 11, col: ZPAL.plasma[3], water: ty >= horizon });
          });
          if (t > nextT) {
            spawnId++;
            const em = emitters[spawnId % emitters.length];
            const sx = em.x + (K.hash(spawnId, 3, 709) - 0.5) * n * 0.26;
            if (pods.length < 18) spawnPod(Math.max(6, Math.min(n - 10, sx)), horizon - 5, 0.94, spawnId);
            nextT = t + 1.85 + K.hash(spawnId, 4, 709) * 1.4;
          }
          d.set(bg);

          // Floor magnetic emitter ambient glow & upward containment guide ticks
          for (const em of emitters) {
            const pulse = 0.78 + 0.22 * Math.sin(t * 3.0 + em.x);
            addGlow(d, em.x, em.y, 5.5 * s, ZPAL.plasma[1], (76 * pulse) | 0, (28 * pulse) | 0);
            for (let y = 5; y < em.y; y += 3) {
              if (((y + (t * 6 | 0)) & 3) === 0) {
                addPx(d, em.x, y, ZPAL.plasma[2] & 255, (ZPAL.plasma[2] >> 8) & 255, (ZPAL.plasma[2] >> 16) & 255, 55);
              }
            }
          }

          // Back half of signature floating magnetic containment rings
          const ringCy = Math.round(horizon * 0.52);
          const tiltA = (fieldName === 'Gyro Rings' ? 0.26 : 0.14) * side + Math.sin(t * 0.85) * 0.10;
          const tiltB = -0.30 * side + Math.cos(t * 0.7) * 0.10;
          if (fieldName === 'Gyro Rings') {
            drawMagRing(d, cx0, ringCy, n * 0.30, n * 0.085, tiltA, t * 3.0, horizon, false);
            drawMagRing(d, cx0, ringCy, n * 0.21, n * 0.072, tiltB, -t * 2.5, horizon, false);
          } else if (fieldName === 'Flux Beams') {
            drawMagRing(d, cx0, ringCy, n * 0.27, n * 0.075, 0, t * 2.4, horizon, false);
            const colW = Math.round(n * 0.24);
            const scanY = 4 + (((t * 12) | 0) % Math.max(4, horizon - 6));
            for (let x = Math.round(cx0 - colW); x <= Math.round(cx0 + colW); x += 2) {
              addPx(d, x, scanY, ZPAL.plasma[3] & 255, (ZPAL.plasma[3] >> 8) & 255, (ZPAL.plasma[3] >> 16) & 255, 95);
            }
          } else {
            // Mag-Pulse: central anchor magnetic ring + smooth rising pulse rings
            drawMagRing(d, cx0, Math.round(horizon * 0.62), n * 0.26, n * 0.068, 0, t * 2.6, horizon, false);
            for (let k = 0; k < 2; k++) {
              const prog = ((t * 0.38 + k * 0.5) % 1);
              const py = Math.round(horizon - 3 - prog * (horizon - 8));
              const rx = (6.5 + prog * 7.5) * s, ry = (1.8 + prog * 1.4) * s;
              drawMagRing(d, cx0, py, rx, ry, 0, t * 2.2 + k * 3, horizon, false);
            }
          }

          // Active magnetic tractor-field reticle when dragging
          if (g.input.down && g.input.inside) {
            const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
            addGlow(d, px, py, 5 * s, ZPAL.plasma[2], 95, 38);
            for (let a = 0; a < 8; a++) {
              const ang = a * TAU / 8 + t * 4;
              setPx(d, px + Math.cos(ang) * 3.5, py + Math.sin(ang) * 3.5, (a & 1) ? ZPAL.plasma[4] : ZPAL.accent);
            }
          }

          // Rising plasma containment lantern-pods + equatorial rings + glossy floor reflections
          for (let k = pods.length - 1; k >= 0; k--) {
            const l = pods[k];
            l.y -= 0.12 * s * (0.45 + l.z) - windY * 0.22;
            l.x += l.vx + Math.sin(t * 0.9 + l.ph) * 0.04 + windX * (0.32 + l.z * 0.36);
            l.z -= 0.0020;
            if (l.y < 3 || l.z <= 0.08 || l.x < 4 || l.x > n - 8) { pods.splice(k, 1); continue; }
            const flick = ((t * 8 + l.ph * 5) | 0) & 1;
            const cx = l.x + 2, cy = l.y + 2;
            if (l.z > 0.56) {
              addGlow(d, cx, cy, 3.6, ZPAL.plasma[2], 74, 26);
              K.blit(g, SPR_POD, l.x, l.y, podMap);
              // Crisp floating mini magnetic ring tips flanking the plasma orb
              setPx(d, l.x - 1, l.y + 2, flick ? ZPAL.plasma[3] : ZPAL.plasma[2]);
              setPx(d, l.x + 5, l.y + 2, flick ? ZPAL.plasma[2] : ZPAL.plasma[3]);
            } else if (l.z > 0.30) {
              addGlow(d, l.x + 1, l.y + 1, 2.4, ZPAL.plasma[2], 58, 20);
              K.blit(g, SPR_MID, l.x, l.y, { d: ZPAL.wall[3], m: ZPAL.plasma[1], l: ZPAL.plasma[2], b: ZPAL.plasma[3], f: ZPAL.plasma[4] });
            } else {
              setPx(d, l.x, l.y, flick ? ZPAL.plasma[4] : ZPAL.plasma[2]);
            }
            // Glossy clean-room containment deck reflection (perspective-compressed so every pod reflects!)
            const ry = horizon + 2 + Math.round((horizon - cy) * 0.40);
            if (ry > horizon + 1 && ry < n - 1) {
              const rx = Math.round(cx);
              const edgeW = Math.round((chamberName === 'Orbital Bay' ? 4 : 5) * s + (ry - horizon) * 0.28);
              if (rx > edgeW + 1 && rx < n - edgeW - 1) {
                addGlow(d, rx, ry, l.z > 0.56 ? 2.4 : 1.4, ZPAL.plasma[1], 68, 24);
                setPx(d, rx, ry, ZPAL.plasma[3]);
                if (ry + 1 < n) setPx(d, rx, ry + 1, ZPAL.plasma[1]);
              }
            }
          }

          // Front half of signature floating magnetic containment rings (so pods pass INSIDE the rings!)
          if (fieldName === 'Gyro Rings') {
            drawMagRing(d, cx0, ringCy, n * 0.30, n * 0.085, tiltA, t * 3.0, horizon, true);
            drawMagRing(d, cx0, ringCy, n * 0.21, n * 0.072, tiltB, -t * 2.5, horizon, true);
          } else if (fieldName === 'Flux Beams') {
            drawMagRing(d, cx0, ringCy, n * 0.27, n * 0.075, 0, t * 2.4, horizon, true);
            for (let k = 0; k < 2; k++) {
              const cy = horizon - 3 - (((t * 7 + k * 12) | 0) % Math.max(6, horizon - 7));
              const w = Math.round(6 * s);
              for (let dx = -w; dx <= w; dx++) {
                const py = cy + Math.abs(dx >> 1);
                if (py > 4 && py < horizon - 1) setPx(d, cx0 + dx, py, Math.abs(dx) < 2 ? ZPAL.plasma[4] : ZPAL.plasma[2]);
              }
            }
          } else {
            drawMagRing(d, cx0, Math.round(horizon * 0.62), n * 0.26, n * 0.068, 0, t * 2.6, horizon, true);
            for (let k = 0; k < 2; k++) {
              const prog = ((t * 0.38 + k * 0.5) % 1);
              const py = Math.round(horizon - 3 - prog * (horizon - 8));
              const rx = (6.5 + prog * 7.5) * s, ry = (1.8 + prog * 1.4) * s;
              drawMagRing(d, cx0, py, rx, ry, 0, t * 2.2 + k * 3, horizon, true);
            }
          }

          // Central magnetic ring glow reflection on the glossy floor
          const rflY = horizon + Math.round((n - horizon) * 0.36);
          addGlow(d, cx0, rflY, 5.5 * s, ZPAL.plasma[1], 44, 16);

          // Tap magnetic shockwave rings & drag ion sparks
          for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i]; b.age++;
            if (b.age > b.maxAge) { bursts.splice(i, 1); continue; }
            const r = 1.6 + b.age * 0.72;
            for (let a = 0; a < 12; a++) {
              const ang = a * TAU / 12 + b.age * 0.12;
              setPx(d, b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * (b.water ? r * 0.45 : r), b.age < 5 ? ZPAL.plasma[4] : ZPAL.plasma[2]);
            }
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.age++; sp.x += sp.vx; sp.y += sp.vy;
            if (sp.age > sp.maxAge) { sparks.splice(i, 1); continue; }
            setPx(d, sp.x, sp.y, sp.age < 4 ? ZPAL.plasma[4] : ZPAL.accent);
          }
        };
      }

      // =========================================================================
      // LEGENDARY 1: SIGNAL CONDUIT (Tron-like Neon Circuit Conduit & Grid)
      // =========================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const busName = T(g, 'Bus', wpick(LR, [['Grid Cyan', 40], ['Solar Amber', 32], ['Laser Magenta', 28]]));
        const circuitName = T(g, 'Circuit', wpick(LR, [['Motherboard', 38], ['Twin Towers', 34], ['Core Matrix', 28]]));
        const trafficName = T(g, 'Traffic', wpick(LR, [['Data Packets', 38], ['Hard-Light Trails', 34], ['Pulse Cascade', 28]]));

        const TPAL = {
          'Grid Cyan': {
            void: ['#050814', '#080e20', '#0e1630', '#162244'].map(hx),
            trace: hx('#0b3554'), traceLit: hx('#1478a8'),
            neon: ['#0a4c74', '#12a4e8', '#50e8ff', '#ccfaff'].map(hx),
            accent: ['#9a440c', '#f0861c', '#ffd264'].map(hx),
            grid: hx('#0e527a'),
          },
          'Solar Amber': {
            void: ['#0a0612', '#120b1e', '#1c122e', '#281a40'].map(hx),
            trace: hx('#4a200c'), traceLit: hx('#9c4412'),
            neon: ['#7c280a', '#de6214', '#ffb030', '#fff0bc'].map(hx),
            accent: ['#0a5678', '#22b8e8', '#9cf0ff'].map(hx),
            grid: hx('#662c0e'),
          },
          'Laser Magenta': {
            void: ['#090514', '#120a22', '#1d1034', '#2b184a'].map(hx),
            trace: hx('#481038'), traceLit: hx('#941c64'),
            neon: ['#6c1046', '#d4247a', '#ff68bc', '#ffdcf0'].map(hx),
            accent: ['#0a5c78', '#26c4ea', '#a4f4ff'].map(hx),
            grid: hx('#581446'),
          },
        }[busName];

        const horizon = Math.round(n * 0.64);
        const cx0 = n * 0.5;
        const bg = new Uint32Array(n * n);
        const tracks = []; // list of point arrays [{x,y}, ...] for zipping data packets

        // 1. Pitch-dark matte silicon backdrop with subtle wafer micro-grid
        ditherBand(bg, 0, horizon, [TPAL.void[0], TPAL.void[1], TPAL.void[2]]);
        for (let y = 0; y < horizon; y++) {
          for (let x = 0; x < n; x++) {
            if ((x % 8 === 0 && y % 4 === 0) || (y % 8 === 0 && x % 4 === 0)) {
              bg[y * n + x] = TPAL.void[2];
            }
          }
        }

        // Helper to record & bake a crisp orthogonal/45-degree PCB trace with solder via pad
        const addTrace = (pts, lit, viaEnd) => {
          const path = [];
          const col = lit ? TPAL.traceLit : TPAL.trace;
          for (let i = 0; i < pts.length - 1; i++) {
            let x0 = Math.round(pts[i][0]), y0 = Math.round(pts[i][1]);
            const x1 = Math.round(pts[i + 1][0]), y1 = Math.round(pts[i + 1][1]);
            const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
            for (let k = 0; k <= steps; k++) {
              const px = Math.round(x0 + (x1 - x0) * (steps ? k / steps : 0));
              const py = Math.round(y0 + (y1 - y0) * (steps ? k / steps : 0));
              if (px >= 0 && px < n && py >= 0 && py < horizon) {
                bg[py * n + px] = col;
                path.push([px, py]);
              }
            }
          }
          if (viaEnd && path.length) {
            const [vx, vy] = path[path.length - 1];
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              if (Math.abs(dx) + Math.abs(dy) === 1) setPx(bg, vx + dx, vy + dy, TPAL.neon[1]);
            }
            setPx(bg, vx, vy, TPAL.void[0]);
          }
          if (path.length > 4) tracks.push(path);
        };

        // 2. Circuit PCB architecture by Circuit trait
        const vias = [];
        if (circuitName === 'Motherboard') {
          // Central IC processor die sitting on the horizon with radiating 45/90 PCB traces
          const dieW = Math.round(6 * s), dieH = Math.round(4 * s);
          fillRect(bg, cx0 - dieW, horizon - dieH, dieW * 2, dieH, TPAL.void[3]);
          for (let x = Math.round(cx0 - dieW); x < Math.round(cx0 + dieW); x++) {
            setPx(bg, x, horizon - dieH, TPAL.neon[2]);
            setPx(bg, x, horizon - 1, TPAL.neon[1]);
          }
          for (let y = horizon - dieH; y < horizon; y++) {
            setPx(bg, cx0 - dieW, y, TPAL.neon[2]);
            setPx(bg, cx0 + dieW - 1, y, TPAL.neon[2]);
          }
          // Radiating PCB bus traces upward & outward with crisp 45-degree doglegs
          const lanes = [-14, -9, -5, -2, 2, 5, 9, 14];
          for (let i = 0; i < lanes.length; i++) {
            const ox = lanes[i] * s;
            const startX = cx0 + ox * 0.35;
            const midY = Math.round(horizon - (6 + (i % 3) * 4) * s);
            const bendX = cx0 + ox * 1.15;
            const endY = Math.round((2 + K.hash(i, 3, 811) * 8) * s);
            addTrace([[startX, horizon - dieH], [startX, midY], [bendX, midY - Math.abs(bendX - startX) * 0.65], [bendX, endY]], (i & 1) === 0, true);
            vias.push([Math.round(bendX), endY]);
          }
          // Cross-bus horizontal feeder lines
          addTrace([[1, Math.round(horizon * 0.32)], [Math.round(n * 0.24), Math.round(horizon * 0.32)], [Math.round(n * 0.32), Math.round(horizon * 0.22)]], false, true);
          addTrace([[n - 2, Math.round(horizon * 0.36)], [Math.round(n * 0.76), Math.round(horizon * 0.36)], [Math.round(n * 0.68), Math.round(horizon * 0.26)]], false, true);
        } else if (circuitName === 'Twin Towers') {
          // Flanking Tron laser-monolith data towers with glowing memory-bar rungs
          const tw = Math.max(6, Math.round(7.5 * s));
          for (const sideS of [-1, 1]) {
            const x0 = sideS < 0 ? 1 : n - 1 - tw;
            const topY = Math.round(n * 0.12);
            fillRect(bg, x0, topY, tw, horizon - topY, TPAL.void[1]);
            // Crisp neon monolith edge outlines
            for (let y = topY; y < horizon; y++) {
              bg[y * n + x0] = TPAL.neon[1];
              bg[y * n + (x0 + tw - 1)] = TPAL.neon[2];
            }
            for (let x = x0; x < x0 + tw; x++) bg[topY * n + x] = TPAL.neon[2];
            // Horizontal memory-bank bars inside towers
            for (let y = topY + 3; y < horizon - 2; y += 4) {
              const barW = Math.max(2, tw - 3);
              for (let bx = x0 + 1; bx < x0 + 1 + barW; bx++) {
                bg[y * n + bx] = ((y >> 2) & 1) ? TPAL.traceLit : TPAL.neon[0];
              }
            }
            // Vertical high-speed conduit bus running up each tower
            addTrace([[x0 + (sideS < 0 ? tw - 2 : 1), horizon - 1], [x0 + (sideS < 0 ? tw - 2 : 1), topY + 1]], true, false);
            addTrace([[x0 + (sideS < 0 ? tw + 2 : -3), horizon - 1], [x0 + (sideS < 0 ? tw + 2 : -3), Math.round(horizon * 0.35)], [cx0 + sideS * 4, Math.round(horizon * 0.20)]], false, true);
            vias.push([Math.round(cx0 + sideS * 4), Math.round(horizon * 0.20)]);
          }
          // Central rising bus lines in the corridor
          addTrace([[cx0 - 3, horizon - 1], [cx0 - 3, 4]], false, true);
          addTrace([[cx0 + 3, horizon - 1], [cx0 + 3, 4]], false, true);
        } else {
          // Core Matrix: bold glowing Tron identity-disc / radial PCB hub suspended in sky
          const hubY = Math.round(horizon * 0.44);
          const hubR = Math.round(6.2 * s);
          // 8 radial PCB bus spokes with stepped elbows
          for (let a = 0; a < 8; a++) {
            const ang = a * (TAU / 8) + 0.39;
            const x1 = cx0 + Math.cos(ang) * (hubR + 1), y1 = hubY + Math.sin(ang) * (hubR + 1);
            const x2 = cx0 + Math.cos(ang) * (n * 0.38), y2 = hubY + Math.sin(ang) * (horizon * 0.44);
            const x3 = x2 + (Math.cos(ang) >= 0 ? 5 : -5);
            addTrace([[x1, y1], [x2, Math.min(horizon - 2, Math.max(2, y2))], [Math.max(1, Math.min(n - 2, x3)), Math.min(horizon - 2, Math.max(2, y2))]], (a & 1) === 0, true);
          }
          // Vertical power spine connecting horizon to Core Matrix hub + subtle corner silicon PCB bus lines
          addTrace([[cx0, horizon - 1], [cx0, hubY + hubR]], true, false);
          addTrace([[2, horizon - 1], [2, Math.round(horizon * 0.62)], [Math.round(n * 0.16), Math.round(horizon * 0.48)]], false, true);
          addTrace([[n - 3, horizon - 1], [n - 3, Math.round(horizon * 0.62)], [Math.round(n * 0.84), Math.round(horizon * 0.48)]], false, true);
          // Draw crisp concentric glowing rings of the Core Matrix hub
          for (let y = Math.max(1, hubY - hubR - 1); y <= Math.min(horizon - 1, hubY + hubR + 1); y++) {
            for (let x = Math.max(1, Math.floor(cx0 - hubR - 1)); x <= Math.min(n - 2, Math.ceil(cx0 + hubR + 1)); x++) {
              const dist = Math.hypot(x - cx0, y - hubY);
              if (Math.abs(dist - hubR) < 0.72) bg[y * n + x] = TPAL.neon[2];
              else if (Math.abs(dist - hubR * 0.52) < 0.65) bg[y * n + x] = TPAL.neon[1];
              else if (dist < hubR * 0.42) bg[y * n + x] = TPAL.void[0];
            }
          }
          vias.push([Math.round(cx0), hubY]);
        }

        // 3. Tron Vanishing-Point Perspective Laser Grid Floor below horizon
        ditherBand(bg, horizon, n, [TPAL.void[1], TPAL.void[0]]);
        // Blazing neon horizon bus bar
        for (let x = 0; x < n; x++) {
          bg[horizon * n + x] = TPAL.neon[2];
          if (horizon - 1 >= 0) bg[(horizon - 1) * n + x] = mix(bg[(horizon - 1) * n + x], TPAL.neon[1], 0.55);
        }
        // Perspective radial lines fanning from vanishing point above horizon
        const vpY = horizon - Math.round(7 * s);
        for (let k = -7; k <= 7; k++) {
          const bx = cx0 + k * (n * 0.14);
          for (let y = horizon + 1; y < n; y++) {
            const frac = (y - vpY) / Math.max(1, n - vpY);
            const gx = Math.round(cx0 + (bx - cx0) * frac);
            if (gx >= 0 && gx < n) bg[y * n + gx] = k === 0 ? TPAL.neon[1] : TPAL.grid;
          }
        }

        // Zipping data packets along precomputed PCB tracks
        const packets = [];
        const pktCount = trafficName === 'Data Packets' ? 14 : 8;
        for (let k = 0; k < pktCount; k++) {
          const ti = k % Math.max(1, tracks.length);
          packets.push({
            ti, pos: LR() * tracks[ti].length,
            spd: LR.range(0.55, 1.15), accent: (k % 3) === 0,
          });
        }

        // Ascending Tron hard-light diamond lanterns (stratified across width for crisp negative space)
        const lanterns = [];
        const spawn = (x, y, z, id) => lanterns.push({
          x, y, z, vx: (K.hash(id, 1, 821) - 0.5) * 0.08, ph: K.hash(id, 2, 821) * TAU,
          altCol: (id % 3) === 0,
        });
        const cnt = LR.int(6, 9);
        for (let k = 0; k < cnt; k++) {
          const z = 0.28 + (k / Math.max(1, cnt - 1)) * 0.68;
          const u = (k + 0.5) / cnt;
          const lx = (0.14 + u * 0.72 + (K.hash(k, 7, 823) - 0.5) * 0.08) * n;
          const ly = 4 + (1 - ((k * 0.41 + LR() * 0.25) % 0.86)) * (horizon - 9);
          spawn(Math.max(3, Math.min(n - 7, lx)), ly, z, k + 1);
        }

        let spawnId = 200, nextT = 1.5;
        const dragTrail = []; // live hard-light laser ribbon when user drags

        return (t) => {
          updateInput(t, horizon, (tx, ty, sid) => {
            const ly = Math.min(ty, horizon - 5);
            if (lanterns.length < 28) spawn(Math.max(3, Math.min(n - 7, tx - 2)), ly, 0.96, 600 + sid);
            bursts.push({ x: tx, y: ty, age: 0, maxAge: 10, col: TPAL.neon[3], water: ty >= horizon });
          });
          if (g.input.down && g.input.inside) {
            dragTrail.push({ x: g.input.x * n, y: g.input.y * n, age: 0 });
            if (dragTrail.length > 18) dragTrail.shift();
          }
          if (t > nextT) {
            spawnId++;
            if (lanterns.length < 18) spawn(6 + K.hash(spawnId, 5, 829) * (n - 14), horizon - 5, 0.94, spawnId);
            nextT = t + 1.8 + K.hash(spawnId, 6, 829) * 1.4;
          }
          d.set(bg);

          // Crisp spaced scrolling perspective horizontal scanlines on Tron grid floor
          const floorH = n - horizon;
          for (let k = 0; k < 4; k++) {
            const u = ((k / 4 + t * 0.20) % 1);
            const gy = horizon + 2 + Math.floor(Math.pow(u, 1.55) * (floorH - 3));
            if (gy > horizon + 1 && gy < n) {
              const col = u > 0.62 ? TPAL.neon[1] : TPAL.grid;
              for (let x = 0; x < n; x++) {
                const i = gy * n + x;
                d[i] = d[i] === TPAL.grid || d[i] === TPAL.neon[1] ? TPAL.neon[2] : col;
              }
            }
          }

          // Traffic signature: Pulse Cascade voltage sweep across silicon plane & horizon
          if (trafficName === 'Pulse Cascade') {
            const waveY = horizon - 1 - (((t * 10) | 0) % Math.max(4, horizon - 2));
            for (let x = 0; x < n; x++) {
              const i = waveY * n + x;
              if (d[i] === TPAL.trace || d[i] === TPAL.traceLit) d[i] = TPAL.neon[2];
            }
            // Horizon audio/signal equalizer pulses
            for (let x = 2; x < n - 2; x += 3) {
              const eqH = 1 + ((Math.sin(t * 4 + x * 0.6) * 0.5 + 0.5) * 2.5 | 0);
              for (let q = 1; q <= eqH; q++) setPx(d, x, horizon - q, q === eqH ? TPAL.accent[2] : TPAL.neon[1]);
            }
          }

          // Pulsing IC via nodes
          for (let i = 0; i < vias.length; i++) {
            const [vx, vy] = vias[i];
            if (Math.sin(t * 4.5 + i * 1.7) > 0.2) setPx(d, vx, vy, (i & 1) ? TPAL.accent[2] : TPAL.neon[3]);
          }

          // Zipping luminous data packets racing along PCB traces
          for (const pk of packets) {
            const tr = tracks[pk.ti];
            if (!tr || !tr.length) continue;
            pk.pos = (pk.pos + pk.spd) % tr.length;
            const head = pk.pos | 0;
            const cHead = pk.accent ? TPAL.accent[2] : TPAL.neon[3];
            const cTail = pk.accent ? TPAL.accent[1] : TPAL.neon[2];
            const cFade = pk.accent ? TPAL.accent[0] : TPAL.neon[1];
            const p0 = tr[head];
            setPx(d, p0[0], p0[1], cHead);
            if (head >= 1) setPx(d, tr[head - 1][0], tr[head - 1][1], cTail);
            if (head >= 2) setPx(d, tr[head - 2][0], tr[head - 2][1], cFade);
          }

          // Live hard-light laser conduit trail from pointer drag
          for (let i = dragTrail.length - 1; i >= 0; i--) {
            const pt = dragTrail[i]; pt.age++;
            if (pt.age > 14) { dragTrail.splice(i, 1); continue; }
            setPx(d, pt.x, pt.y, pt.age < 5 ? TPAL.neon[3] : pt.age < 10 ? TPAL.neon[2] : TPAL.neon[1]);
            if (i > 0) {
              const prev = dragTrail[i - 1];
              line(g, prev.x, prev.y, pt.x, pt.y, pt.age < 6 ? TPAL.neon[2] : TPAL.neon[1]);
            }
          }

          // Ascending Tron wireframe diamond lanterns + hard-light trails + floor reflections
          for (let k = lanterns.length - 1; k >= 0; k--) {
            const l = lanterns[k];
            l.y -= 0.13 * s * (0.45 + l.z) - windY * 0.22;
            l.x += l.vx + Math.sin(t * 0.8 + l.ph) * 0.04 + windX * (0.34 + l.z * 0.38);
            l.z -= 0.0022;
            if (l.y < 1 || l.z <= 0.06 || l.x < 1 || l.x > n - 6) { lanterns.splice(k, 1); continue; }
            const flick = ((t * 8 + l.ph * 5) | 0) & 1;
            const cx = l.x + 2, cy = l.y + 2;
            const edgeC = l.altCol ? TPAL.accent[0] : TPAL.neon[1];
            const midC = l.altCol ? TPAL.accent[1] : TPAL.neon[2];
            const coreC = l.altCol ? TPAL.accent[2] : TPAL.neon[3];
            const glowC = l.altCol ? TPAL.accent[1] : TPAL.neon[1];

            // Hard-light vertical laser vector trail
            const trailLen = trafficName === 'Hard-Light Trails' ? Math.round(9 * s) : Math.round(4 * s);
            for (let q = 4; q < trailLen; q++) {
              const ty = Math.round(cy + q);
              if (ty < horizon && ((q & 1) === 0 || trafficName === 'Hard-Light Trails')) {
                setPx(d, cx, ty, q < 6 ? midC : edgeC);
              }
            }

            if (l.z > 0.54) {
              addGlow(d, cx, cy, 3.8, glowC, 72, 24);
              K.blit(g, SPR_TRON, l.x, l.y, {
                l: edgeC, m: midC, w: coreC, f: flick ? coreC : midC,
              });
            } else if (l.z > 0.30) {
              addGlow(d, l.x + 1, l.y + 1, 2.3, glowC, 54, 20);
              K.blit(g, SPR_TRON_MID, l.x, l.y, { l: midC, w: coreC, f: edgeC });
            } else {
              setPx(d, l.x, l.y, flick ? coreC : midC);
            }

            // Crisp hard-light reflection onto dark silicon grid floor (perspective-compressed)
            const ry = horizon + 2 + Math.round((horizon - cy) * 0.44);
            if (ry > horizon + 1 && ry < n - 1) {
              const rx = Math.round(cx);
              addGlow(d, rx, ry, l.z > 0.54 ? 2.4 : 1.5, glowC, 66, 24);
              setPx(d, rx, ry, midC);
              if (ry + 2 < n) setPx(d, rx, ry + 2, edgeC);
            }
          }

          // Tap diamond hard-light ping shockwave & sparks
          for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i]; b.age++;
            if (b.age > b.maxAge) { bursts.splice(i, 1); continue; }
            const r = Math.round(1.5 + b.age * 0.85);
            const col = b.age < 5 ? TPAL.neon[3] : TPAL.accent[1];
            // Crisp Manhattan diamond Tron ping!
            for (let dx = -r; dx <= r; dx++) {
              const dy = r - Math.abs(dx);
              setPx(d, b.x + dx, b.y - dy, col);
              setPx(d, b.x + dx, b.y + dy, col);
            }
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.age++; sp.x += sp.vx; sp.y += sp.vy;
            if (sp.age > sp.maxAge) { sparks.splice(i, 1); continue; }
            setPx(d, sp.x, sp.y, sp.age < 4 ? TPAL.neon[3] : TPAL.accent[2]);
          }
        };
      }

      // =========================================================================
      // LEGENDARY 2: STARLIGHT SEA (Cosmic nebula mirror-sea & astral lanterns)
      // =========================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const nebName = T(g, 'Nebula', wpick(LR, [['Cosmic Violet', 38], ['Aurora Teal', 34], ['Solar Rose', 28]]));
        const horName = T(g, 'Horizon', wpick(LR, [['Crescent Boat', 38], ['Crystal Arch', 32], ['Mirror Sea', 30]]));
        const trlName = T(g, 'Trails', wpick(LR, [['Stardust', 38], ['Constellations', 34], ['Comet Shower', 28]]));

        const NPAL = {
          'Cosmic Violet': {
            void: ['#070616', '#0e0b26', '#18123c', '#261a52'].map(hx),
            neb: ['#28164e', '#462276', '#6c349a', '#9852bc'].map(hx),
            lan: ['#b84c14', '#f08424', '#ffc244', '#ffe896', '#fff9de'].map(hx),
            link: hx('#9e8ce8'), boat: hx('#ffe4a0'),
          },
          'Aurora Teal': {
            void: ['#050c18', '#091628', '#10243c', '#1a3450'].map(hx),
            neb: ['#0e3848', '#185c6a', '#2c868e', '#52b2b2'].map(hx),
            lan: ['#b0341c', '#ea662c', '#ffa248', '#ffd88a', '#fff4d4'].map(hx),
            link: hx('#78d8d4'), boat: hx('#ffda98'),
          },
          'Solar Rose': {
            void: ['#0d0614', '#1a0c24', '#2c1238', '#421a48'].map(hx),
            neb: ['#481632', '#742448', '#a23c60', '#cc6680'].map(hx),
            lan: ['#b85e14', '#eb9624', '#ffcc4c', '#ffea9c', '#fffbe4'].map(hx),
            link: hx('#f0a8c0'), boat: hx('#ffeca8'),
          },
        }[nebName];

        const horizon = Math.round(n * 0.56);
        const bg = new Uint32Array(n * n);
        const nz = U.noise(LR);
        const slope = LR() < 0.5 ? 0.52 : -0.52;
        const nebOff = LR.range(-0.12, 0.12) * n;

        // Paint cosmic sky + diagonal swirling nebula band
        for (let y = 0; y < horizon; y++) {
          for (let x = 0; x < n; x++) {
            const bandY = horizon * 0.48 + (x - n * 0.5) * slope + nebOff + Math.sin(x * 0.14) * 3.5;
            const dist = Math.abs(y - bandY) / (n * 0.24);
            const nv = nz.n2(x * 0.12, y * 0.14) * 0.45 + 0.5;
            const strength = Math.max(0, 1 - dist + (nv - 0.5) * 0.65);
            if (strength > 0.28) {
              const qi = Math.min(3, Math.floor((strength - 0.28) * 4.8 + dth(x, y) * 0.85));
              bg[y * n + x] = NPAL.neb[Math.max(0, qi)];
            } else {
              const si = Math.min(3, Math.floor((y / horizon) * 3 + dth(x, y) * 0.7));
              bg[y * n + x] = NPAL.void[Math.max(0, si)];
            }
          }
        }
        // Mirror cosmic sky cleanly into the Starlight Sea below
        for (let y = horizon; y < n; y++) {
          const my = Math.max(0, Math.min(horizon - 1, 2 * horizon - y - 1));
          for (let x = 0; x < n; x++) {
            const wob = ((y - horizon) & 3) === 0 ? 1 : 0;
            const sx = Math.min(n - 1, x + wob);
            bg[y * n + x] = mix(bg[my * n + sx], NPAL.void[0], 0.24);
          }
        }
        // Luminous glassy horizon line
        for (let x = 0; x < n; x++) {
          bg[horizon * n + x] = mix(NPAL.neb[2], NPAL.lan[3], horName === 'Mirror Sea' ? 0.55 : 0.28);
        }
        // Optional Crystal Arch rising from the mirror sea
        if (horName === 'Crystal Arch') {
          const ax = n * 0.5, ar = n * 0.28;
          for (let k = 0; k <= 16; k++) {
            const ang = Math.PI + (k / 16) * Math.PI;
            const sx = Math.round(ax + Math.cos(ang) * ar), sy = Math.round(horizon + Math.sin(ang) * ar * 0.72);
            const col = (k & 1) ? NPAL.neb[3] : NPAL.lan[3];
            setPx(bg, sx, sy, col); setPx(bg, sx, sy + 1, NPAL.neb[2]);
            // Mirror arch in the sea
            const my = 2 * horizon - sy;
            if (my < n) setPx(bg, sx, my, mix(col, NPAL.void[0], 0.35));
          }
        }

        const stars = Array.from({ length: 42 }, (_, k) => ({
          x: Math.floor(LR() * n), y: Math.floor(LR() * (horizon - 2)),
          ph: LR() * TAU, bright: k < 12,
        }));
        const lanterns = [];
        const spawn = (x, y, z, id) => lanterns.push({
          x, y, z, vx: (K.hash(id, 1, 611) - 0.5) * 0.13, ph: K.hash(id, 2, 611) * TAU,
        });
        const cnt = LR.int(10, 16);
        for (let k = 0; k < cnt; k++) {
          const z = LR.range(0.22, 0.96);
          spawn(LR.range(0.12, 0.88) * n, horizon - 2 - (1 - z) * (horizon * 0.86), z, k + 1);
        }
        const comets = trlName === 'Comet Shower' ? Array.from({ length: 3 }, (_, k) => ({
          x: LR() * n, y: LR() * (horizon * 0.5), vx: LR.range(0.6, 1.1) * (slope > 0 ? 1 : -1), vy: LR.range(0.3, 0.55), wait: k * 14,
        })) : [];

        let spawnId = 300, nextT = 1.3;
        const orbMap = (fl) => ({ d: NPAL.lan[0], l: NPAL.lan[2], b: NPAL.lan[3], m: NPAL.lan[4], f: fl ? NPAL.lan[4] : NPAL.lan[3] });

        return (t) => {
          updateInput(t, horizon, (tx, ty, sid) => {
            const ly = Math.min(ty, horizon - 3);
            if (lanterns.length < 38) spawn(Math.max(2, Math.min(n - 6, tx - 2)), ly, 0.96, 700 + sid);
            bursts.push({ x: tx, y: ty, age: 0, maxAge: 12, col: NPAL.lan[4], water: ty >= horizon });
          });
          if (t > nextT) {
            spawnId++;
            if (lanterns.length < 30) spawn(4 + K.hash(spawnId, 7, 623) * (n - 10), horizon - 3, 0.94, spawnId);
            nextT = t + 1.3 + K.hash(spawnId, 8, 623) * 1.3;
          }
          d.set(bg);

          // Twinkling stars + mirrored starlight in the sea
          for (const st of stars) {
            const tw = Math.sin(t * 2.4 + st.ph);
            if (tw > -0.2) {
              const sc = st.bright && tw > 0.5 ? NPAL.lan[4] : tw > 0.2 ? NPAL.neb[3] : NPAL.neb[2];
              d[st.y * n + st.x] = sc;
              const my = 2 * horizon - st.y;
              if (my > horizon && my < n) d[my * n + st.x] = mix(sc, NPAL.void[0], 0.42);
            }
          }

          // Optional Crescent Boat gliding across the starlight sea
          if (horName === 'Crescent Boat') {
            const bx = ((n * 0.25 + t * 1.1) % (n + 12)) - 6;
            const by = Math.round(horizon + 4 * s);
            for (let dx = -4; dx <= 4; dx++) {
              const curve = Math.round((dx * dx) * 0.14);
              setPx(d, bx + dx, by - curve, NPAL.boat);
              setPx(d, bx + dx, by - curve + 1, NPAL.lan[2]);
            }
            addGlow(d, bx, by - 1, 4.5, NPAL.lan[2], 70, 28);
            // Tiny starlight sail / figure
            setPx(d, bx, by - 2, NPAL.lan[4]); setPx(d, bx, by - 3, NPAL.lan[3]);
          }

          // Optional Comet Shower streaks
          for (const cm of comets) {
            if (cm.wait > 0) { cm.wait--; continue; }
            cm.x += cm.vx; cm.y += cm.vy;
            for (let q = 0; q < 5; q++) {
              setPx(d, cm.x - cm.vx * q * 0.7, cm.y - cm.vy * q * 0.7, q === 0 ? NPAL.lan[4] : q < 3 ? NPAL.neb[3] : NPAL.neb[2]);
            }
            if (cm.x < -4 || cm.x > n + 4 || cm.y > horizon - 2) {
              cm.x = (K.hash((t * 10 | 0), cm.vx * 99, 641)) * n;
              cm.y = 1 + K.hash((t * 10 | 0), cm.vy * 99, 643) * (horizon * 0.25);
              cm.wait = 10;
            }
          }

          // Update astral lanterns
          for (let k = lanterns.length - 1; k >= 0; k--) {
            const l = lanterns[k];
            l.y -= 0.13 * s * (0.45 + l.z) - windY * 0.24;
            l.x += l.vx + Math.sin(t * 0.8 + l.ph) * 0.06 + windX * (0.34 + l.z * 0.38);
            l.z -= 0.0022;
            if (l.y < -3 || l.z <= 0.05 || l.x < -4 || l.x > n + 4) { lanterns.splice(k, 1); continue; }
          }

          // Optional Constellation threads linking nearby lanterns
          if (trlName === 'Constellations') {
            for (let i = 0; i < lanterns.length; i++) {
              const a = lanterns[i];
              for (let j = i + 1; j < lanterns.length; j++) {
                const b = lanterns[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                if (dx * dx + dy * dy < (13 * s) * (13 * s)) {
                  line(g, a.x + 2, a.y + 2, b.x + 2, b.y + 2, (px, py, step) => {
                    if ((step & 1) === 0 && py < horizon) setPx(d, px, py, mix(d[py * n + px] || NPAL.void[0], NPAL.link, 0.55));
                  });
                }
              }
            }
          }

          // Draw astral crystal-orb lanterns + stardust trails + perfect cosmic mirror reflections
          for (const l of lanterns) {
            const flick = ((t * 7 + l.ph * 5) | 0) & 1;
            const cx = l.x + 2, cy = l.y + 2;
            if (trlName === 'Stardust') {
              for (let q = 1; q <= 4; q++) {
                const sx = cx + Math.sin(t * 2 + l.ph + q) * 0.7 - windX * q * 0.5;
                const sy = cy + q * 1.6;
                if (sy < horizon) setPx(d, sx, sy, q <= 2 ? NPAL.lan[3] : NPAL.neb[3]);
              }
            }
            if (l.z > 0.54) {
              addGlow(d, cx, cy, 4.6, NPAL.lan[2], 78, 30);
              K.blit(g, SPR_ORB, l.x, l.y, orbMap(flick));
            } else if (l.z > 0.28) {
              addGlow(d, l.x + 1, l.y + 1, 2.8, NPAL.lan[2], 62, 24);
              K.blit(g, SPR_MID, l.x, l.y, { d: NPAL.lan[1], m: NPAL.lan[2], l: NPAL.lan[3], b: NPAL.lan[4], f: NPAL.lan[4] });
            } else {
              setPx(d, l.x, l.y, flick ? NPAL.lan[4] : NPAL.lan[2]);
            }
            // Cosmic mirror reflection in sea
            const ry = Math.round(2 * horizon - cy);
            if (ry > horizon && ry < n) {
              const rx = Math.round(cx + Math.sin(t * 2.2 + ry * 0.6) * 0.6);
              addGlow(d, rx, ry, l.z > 0.54 ? 3.2 : 1.8, NPAL.lan[2], 58, 22);
              setPx(d, rx, ry, NPAL.lan[3]);
              if (ry + 2 < n) setPx(d, rx + (flick ? 1 : -1), ry + 2, NPAL.lan[1]);
            }
          }

          // Tap starlight rings & drag stardust wake (mirrored in sea!)
          for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i]; b.age++;
            if (b.age > b.maxAge) { bursts.splice(i, 1); continue; }
            const r = 1.4 + b.age * 0.65;
            for (let a = 0; a < 10; a++) {
              const ang = a * TAU / 10 + b.age * 0.15;
              setPx(d, b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * (b.water ? r * 0.45 : r), b.age < 5 ? NPAL.lan[4] : NPAL.neb[3]);
            }
          }
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i]; sp.age++; sp.x += sp.vx; sp.y += sp.vy;
            if (sp.age > sp.maxAge) { sparks.splice(i, 1); continue; }
            setPx(d, sp.x, sp.y, sp.age < 4 ? NPAL.lan[4] : NPAL.neb[3]);
            const my = Math.round(2 * horizon - sp.y);
            if (my > horizon && my < n) setPx(d, sp.x, my, NPAL.neb[2]);
          }
        };
      }

      // =========================================================================
      // STANDARD EDITION (Beloved warm glow over water as v0 home + rich variety)
      // =========================================================================
      let skyName = wpick(R, [['Midnight Indigo', 28], ['Dusk Rose', 24], ['Jade Harbor', 20], ['Crimson Festival', 16], ['Aurora Dusk', 12]]);
      let shoreName = wpick(R, [['Still Lake', 22], ['Lantern Boats', 22], ['Arched Bridge', 22], ['Harbor Pagoda', 18], ['Hillside Town', 16]]);
      let paperName = wpick(R, [['Warm Gold', 34], ['Vermilion', 24], ['Blossom Pink', 18], ['Ivory Silk', 14], ['Festival Mix', 10]]);
      let featName = wpick(R, [['Crescent Moon', 28], ['Full Moon', 22], ['Starry Night', 22], ['Firefly Mist', 16], ['Lantern Shower', 12]]);
      let relName = wpick(R, [['Festival', 40], ['Grand Ascent', 28], ['Quiet Drift', 20], ['Twin Columns', 12]]);

      if (g.home) {
        skyName = 'Midnight Indigo';
        shoreName = 'Still Lake';
        paperName = 'Warm Gold';
        featName = 'Crescent Moon';
        relName = 'Festival';
      }
      T(g, 'Sky', skyName);
      T(g, 'Shore', shoreName);
      T(g, 'Lanterns', paperName);
      T(g, 'Sky Feature', featName);
      T(g, 'Release', relName);
      const rf = rareOf(g, 'Sky Lanterns', 'Gilded Lantern', 'Paper Crane');
      T(g, 'Rare Find', rf.label);
      const rfLanX = rf.tier === 1 ? rf.R.range(0.32, 0.68) * n : 0;
      const rfCraneDir = rf.tier === 2 ? (rf.R.bool(0.5) ? 1 : -1) : 1;
      const rfCraneY = rf.tier === 2 ? rf.R.range(0.18, 0.42) : 0.25;
      const SL_GOLD_HI = hx('#fff8d4'), SL_GOLD = hx('#ffd452'), SL_GOLD_DK = hx('#b86814'), SL_CRIM = hx('#d93038'), SL_CRANE = hx('#f8f2e4'), SL_CRANE_SH = hx('#c6d2e4');

      const SKY_RAMP = {
        'Midnight Indigo': { sky: ['#070b22', '#101940', '#1d2b5e', '#2f3b6e'].map(hx), sil: hx('#080b1c'), far: hx('#121a38'), water: ['#060a1c', '#0b1430', '#142246'].map(hx), moon: hx('#f6eed0') },
        'Dusk Rose': { sky: ['#100b26', '#241740', '#47244d', '#783854'].map(hx), sil: hx('#120a1a'), far: hx('#241530'), water: ['#0e091e', '#1e1232', '#381e3e'].map(hx), moon: hx('#fae8d0') },
        'Jade Harbor': { sky: ['#05111b', '#0b2232', '#14374a', '#204f60'].map(hx), sil: hx('#050e15'), far: hx('#0b1f2a'), water: ['#040e17', '#081c28', '#102e3e'].map(hx), moon: hx('#ecf4dc') },
        'Crimson Festival': { sky: ['#130812', '#27101f', '#42192b', '#632836'].map(hx), sil: hx('#0e060b'), far: hx('#1f0d18'), water: ['#0f060e', '#1e0c18', '#341624'].map(hx), moon: hx('#fce8c8') },
        'Aurora Dusk': { sky: ['#060d20', '#0d1d38', '#183052', '#254468'].map(hx), sil: hx('#060c1a'), far: hx('#102038'), water: ['#050b1a', '#0a1830', '#142a48'].map(hx), moon: hx('#e8f6e8') },
      }[skyName];

      const LAN_RAMPS = {
        'Warm Gold': ['#9c3812', '#d96a1c', '#ffa832', '#ffd872', '#fff6d0'].map(hx),
        'Vermilion': ['#8f1e1a', '#cc3b22', '#fa6e32', '#ffb860', '#fff0be'].map(hx),
        'Blossom Pink': ['#8c244c', '#c84674', '#f87ca2', '#ffc0d2', '#fff0f6'].map(hx),
        'Ivory Silk': ['#785f3e', '#b59668', '#e2c898', '#f6e8c4', '#fffdf0'].map(hx),
      };
      const mixList = [LAN_RAMPS['Warm Gold'], LAN_RAMPS['Vermilion'], LAN_RAMPS['Blossom Pink']];
      const pickLan = (k) => paperName === 'Festival Mix' ? mixList[k % 3] : LAN_RAMPS[paperName];
      const mainLan = pickLan(0);

      const seed = R.int(1, 999);
      const side = R() < 0.5 ? 1 : -1;
      const wet = shoreName !== 'Hillside Town';
      const horizon = Math.round(n * ({
        'Still Lake': 0.62, 'Lantern Boats': 0.57, 'Arched Bridge': 0.64, 'Harbor Pagoda': 0.63, 'Hillside Town': 0.55,
      }[shoreName] + (g.home ? 0 : R.range(-0.02, 0.02))));

      // Precompute static sky + aurora + moon + shore silhouette + base water/town into `bg`
      const bg = new Uint32Array(n * n);
      ditherBand(bg, 0, horizon, SKY_RAMP.sky);

      // Subtle aurora curtains for Aurora Dusk (baked softly into upper sky, far from #1afe49)
      if (skyName === 'Aurora Dusk') {
        const ac1 = hx('#247c78'), ac2 = hx('#56b8a8'), ac3 = hx('#6856a8');
        for (let x = 0; x < n; x++) {
          const ay = Math.round(horizon * (0.28 + 0.12 * Math.sin(x * 0.15 + seed)));
          const ah = Math.round(5 * s + 3 * Math.sin(x * 0.23));
          for (let k = 0; k < ah; k++) {
            const yy = ay - k;
            if (yy >= 0 && yy < horizon) {
              const col = k < 2 ? ac2 : k < ah * 0.6 ? ac1 : ac3;
              if (dth(x, yy) < 0.65 - k / (ah * 1.4)) bg[yy * n + x] = mix(bg[yy * n + x], col, 0.45);
            }
          }
        }
      }

      // Moon (Crescent or Full)
      const hasMoon = featName === 'Crescent Moon' || featName === 'Full Moon';
      const moonX = Math.round(n * (g.home ? 0.78 : (side > 0 ? R.range(0.70, 0.84) : R.range(0.16, 0.30))));
      const moonY = Math.round(horizon * (g.home ? 0.24 : R.range(0.20, 0.32)));
      if (hasMoon) {
        drawMoon(bg, moonX, moonY, (featName === 'Full Moon' ? 3.2 : 2.6) * s, SKY_RAMP.moon, SKY_RAMP.sky[0], featName === 'Crescent Moon');
      }

      // Soft horizon mist band for Firefly Mist
      if (featName === 'Firefly Mist') {
        for (let y = Math.max(0, horizon - Math.round(5 * s)); y < horizon; y++) {
          const f = 1 - (horizon - y) / (5 * s);
          for (let x = 0; x < n; x++) if (f * 0.7 > dth(x, y)) bg[y * n + x] = mix(bg[y * n + x], SKY_RAMP.sky[3], 0.55);
        }
      }

      // Far & near horizon silhouettes
      for (let x = 0; x < n; x++) {
        const farH = Math.round((Math.sin(x * 0.09 + seed * 0.3) * 0.5 + 0.5) * 4.5 * s + 2 * s);
        const nearH = shoreName === 'Lantern Boats'
          ? Math.round((Math.sin(x * 0.13 + seed) * 0.5 + 0.5) * 2.5 * s + 1)
          : Math.round((Math.sin(x * 0.17 + seed * 0.7) * 0.5 + 0.5) * 3.2 * s + 1.2);
        for (let y = horizon - farH; y < horizon; y++) setPx(bg, x, y, SKY_RAMP.far);
        for (let y = horizon - nearH; y < horizon; y++) setPx(bg, x, y, SKY_RAMP.sil);
      }

      // Base water or hillside town foreground
      if (wet) {
        ditherBand(bg, horizon, n, [SKY_RAMP.water[2], SKY_RAMP.water[1], SKY_RAMP.water[0]]);
        for (let x = 0; x < n; x++) bg[horizon * n + x] = SKY_RAMP.sil;
      } else {
        // Hillside Town dry foreground: layered dark slope + gabled roofs + glowing warm windows
        const fA = mix(SKY_RAMP.sil, SKY_RAMP.far, 0.35), fB = mix(SKY_RAMP.sil, SKY_RAMP.far, 0.6);
        for (let y = horizon; y < n; y++) {
          for (let x = 0; x < n; x++) bg[y * n + x] = y === horizon ? SKY_RAMP.sil : ((y - horizon) % 4 === 0 && ((x + y) % 7) < 3) ? fB : fA;
        }
        // Gabled roofs & lit windows
        for (let x = -1, k = 0; x < n; k++) {
          const rw = Math.round((5 + 4 * K.hash(k, 21, seed)) * s);
          const ry = Math.round(horizon + (0.22 + 0.44 * K.hash(k, 22, seed)) * (n - horizon));
          const wallC = (k & 1) ? SKY_RAMP.sil : mix(SKY_RAMP.sil, SKY_RAMP.far, 0.45);
          fillRect(bg, x, ry, rw, n - ry, wallC);
          for (let r = 0; r < rw / 2; r++) fillRect(bg, x + r, ry - Math.round(r * 0.6) - 1, rw - 2 * r, 1, SKY_RAMP.sil);
          for (let wy = ry + 2; wy < n - 2; wy += 3) {
            for (let wx = x + 1; wx < x + rw - 1; wx += 2) {
              if (K.hash(wx, wy, seed) > 0.66) setPx(bg, wx, wy, mainLan[3]);
            }
          }
          x += rw + 1;
        }
        // Silhouetted townspeople releasing lanterns
        for (let k = 0; k < 3; k++) {
          const px = Math.round(n * (0.18 + k * 0.31 + (K.hash(k, 31, seed) - 0.5) * 0.1));
          const py = Math.round(horizon + (0.20 + 0.25 * K.hash(k, 32, seed)) * (n - horizon));
          addGlow(bg, px + 2, py - 5, 3.2 * s, mainLan[1], 75, 28);
          K.blit({ n, d: bg }, PERSON, px, py - 3, { k: SKY_RAMP.sil });
          fillRect(bg, px + 2, py - 6, 2, 2, mainLan[2]);
          setPx(bg, px + 2, py - 5, mainLan[4]);
        }
      }

      // Specific shoreline architecture baked into `bg`
      const shoreLights = []; // static warm points on shore/bridge/pagoda that reflect in water
      if (shoreName === 'Still Lake') {
        // Wooden jetty on left (home) or chosen side with 2 people releasing lanterns
        const jSide = g.home ? -1 : side;
        const jLen = Math.round(10 * s);
        const jx0 = jSide < 0 ? 0 : n - jLen, jy = horizon + Math.round(2 * s);
        fillRect(bg, jx0, jy, jLen, 2, SKY_RAMP.sil);
        for (let p = 2; p < jLen; p += 3) fillRect(bg, jx0 + p, jy + 2, 1, 2, SKY_RAMP.sil);
        const fx = jSide < 0 ? jLen - 4 : n - jLen + 1;
        K.blit({ n, d: bg }, PERSON, fx, jy - 4, { k: SKY_RAMP.sil });
        addGlow(bg, fx + 2, jy - 5, 3.2, mainLan[1], 68, 25);
        setPx(bg, fx + 2, jy - 5, mainLan[3]);
        shoreLights.push({ x: fx + 2, y: jy - 5, c: mainLan[2] });
        // 2 tiny floating water lotus lights near opposite shore
        for (let k = 0; k < 2; k++) {
          const lx = Math.round(n * (jSide < 0 ? 0.68 + k * 0.16 : 0.16 + k * 0.16));
          const ly = horizon + Math.round((4 + k * 3) * s);
          addGlow(bg, lx, ly, 2.5, mainLan[1], 60, 22);
          setPx(bg, lx, ly, mainLan[4]); setPx(bg, lx - 1, ly + 1, SKY_RAMP.sil); setPx(bg, lx + 1, ly + 1, SKY_RAMP.sil);
          shoreLights.push({ x: lx, y: ly, c: mainLan[2] });
        }
      } else if (shoreName === 'Arched Bridge') {
        const bx0 = Math.round(n * 0.10), bx1 = Math.round(n * 0.90);
        for (let x = bx0; x <= bx1; x++) {
          const u = (x - bx0) / Math.max(1, bx1 - bx0);
          const arch = Math.round(Math.sin(u * Math.PI) * 7.2 * s);
          const by = horizon - arch;
          fillRect(bg, x, by - 1, 1, 2, SKY_RAMP.sil);
          if (x % 3 === 0) setPx(bg, x, by - 2, SKY_RAMP.sil);
          // Reflected dark bridge arch in the water
          const my = horizon + arch;
          if (my < n) setPx(bg, x, my, mix(SKY_RAMP.water[0], SKY_RAMP.sil, 0.7));
        }
        // Bridge end posts with glowing lanterns + figures on crest
        for (const px of [bx0 + 2, bx1 - 2]) {
          fillRect(bg, px, horizon - 4, 1, 5, SKY_RAMP.sil);
          addGlow(bg, px, horizon - 5, 3, mainLan[1], 72, 26);
          setPx(bg, px, horizon - 5, mainLan[4]);
          shoreLights.push({ x: px, y: horizon - 5, c: mainLan[2] });
        }
        const cx = Math.round(n * 0.5), cy = horizon - Math.round(7.2 * s);
        K.blit({ n, d: bg }, PERSON, cx - 2, cy - 4, { k: SKY_RAMP.sil });
        K.blit({ n, d: bg }, PERSON, cx + 2, cy - 4, { k: SKY_RAMP.sil });
      } else if (shoreName === 'Harbor Pagoda') {
        const px = Math.round(n * (side > 0 ? 0.78 : 0.22));
        // Rocky promontory
        for (let dx = -9; dx <= 9; dx++) {
          const rh = Math.max(0, Math.round((1 - Math.abs(dx) / 9) * 4 * s));
          fillRect(bg, px + dx, horizon - rh, 1, rh + 1, SKY_RAMP.sil);
        }
        // 3-tier curved-eave lantern pavilion silhouette + warm lit shrine core
        const baseY = horizon - Math.round(3 * s);
        for (let tier = 0; tier < 3; tier++) {
          const tw = Math.round((6 - tier * 1.4) * s), ty = baseY - tier * Math.round(3.6 * s);
          fillRect(bg, px - tw, ty, tw * 2 + 1, 1, SKY_RAMP.sil);
          setPx(bg, px - tw - 1, ty - 1, SKY_RAMP.sil); setPx(bg, px + tw + 1, ty - 1, SKY_RAMP.sil);
          fillRect(bg, px - tw + 2, ty - Math.round(2.5 * s), Math.max(2, tw * 2 - 3), Math.round(2.5 * s), SKY_RAMP.sil);
          setPx(bg, px, ty - 1, mainLan[3]);
          addGlow(bg, px, ty - 1, 2.8, mainLan[1], 65, 22);
        }
        // Spire
        fillRect(bg, px, baseY - Math.round(13.5 * s), 1, Math.round(3 * s), SKY_RAMP.sil);
        shoreLights.push({ x: px, y: baseY - 2, c: mainLan[2] });
        // Mirrored pagoda shadow in bay
        for (let k = 1; k < Math.round(10 * s); k++) {
          const w = Math.max(1, Math.round((5 - k * 0.4) * s));
          if (horizon + k < n) fillRect(bg, px - w, horizon + k, w * 2, 1, mix(SKY_RAMP.water[0], SKY_RAMP.sil, 0.55));
        }
      }

      // Precomputed animated actors: stars, boats, fireflies, lanterns
      const starCount = featName === 'Starry Night' ? 56 : 34;
      const stars = Array.from({ length: starCount }, (_, k) => ({
        x: Math.floor(R() * n), y: Math.floor(R() * (horizon - 4)),
        ph: R() * TAU, bright: k < (featName === 'Starry Night' ? 14 : 7),
      }));

      const boats = shoreName === 'Lantern Boats' ? Array.from({ length: R.int(2, 3) }, (_, k) => ({
        x: R.range(0.15, 0.85) * n,
        y: Math.round(horizon + (3 + k * 4.2) * s),
        vx: (k & 1 ? -1 : 1) * R.range(0.05, 0.11) * s,
        len: Math.round((4.5 + k * 0.8) * s),
      })) : [];

      const fireflies = featName === 'Firefly Mist' ? Array.from({ length: 14 }, () => ({
        x: R() * n, y: horizon - R.range(1, 10) * s, ph: R() * TAU,
      })) : [];

      const lanterns = [];
      const spawnLantern = (x, y, z, id) => {
        const pal = pickLan(id);
        lanterns.push({
          x, y, z, pal,
          vx: (K.hash(id, 1, seed) - 0.5) * 0.14,
          ph: K.hash(id, 2, seed) * TAU,
        });
      };

      // Initial flock shaped by Release trait
      const initCount = relName === 'Grand Ascent' ? 22 : relName === 'Quiet Drift' ? 8 : relName === 'Twin Columns' ? 16 : 14;
      const extraShower = featName === 'Lantern Shower' ? 8 : 0;
      for (let k = 0; k < initCount + extraShower; k++) {
        const z = relName === 'Quiet Drift' ? R.range(0.42, 0.96) : R.range(0.12, 0.96);
        let lx;
        if (relName === 'Grand Ascent') {
          lx = (0.14 + (1 - z) * 0.68 + R.range(-0.12, 0.12)) * n;
        } else if (relName === 'Twin Columns') {
          const colX = (k & 1) ? 0.25 : 0.75;
          lx = (colX + (0.5 - colX) * (1 - z) * 0.35 + R.range(-0.1, 0.1)) * n;
        } else {
          lx = R.range(0.10, 0.90) * n;
        }
        const ly = horizon - 2 - (1 - z) * (horizon * 0.92);
        spawnLantern(Math.max(2, Math.min(n - 6, lx)), ly, z, k + 1);
      }

      let spawnId = 400, nextT = 1.1;
      const gapBase = relName === 'Grand Ascent' ? 0.75 : relName === 'Quiet Drift' ? 2.1 : 1.25;
      const starHi = mix(SKY_RAMP.sky[3], WHITE, 0.78), starLo = mix(SKY_RAMP.sky[2], WHITE, 0.35);

      return (t) => {
        updateInput(t, horizon, (tx, ty, sid) => {
          const ly = Math.min(ty, horizon - 3);
          if (lanterns.length < 44) spawnLantern(Math.max(1, Math.min(n - 6, tx - 2)), ly, 0.94, 800 + sid);
          bursts.push({ x: tx, y: ty, age: 0, maxAge: 11, col: mainLan[3], water: wet && ty >= horizon });
        });

        if (t > nextT) {
          spawnId++;
          if (lanterns.length < 36) {
            let sx;
            if (relName === 'Twin Columns') sx = ((spawnId & 1) ? 0.24 : 0.76) * n + (K.hash(spawnId, 5, seed) - 0.5) * 6 * s;
            else if (relName === 'Grand Ascent') sx = (0.14 + K.hash(spawnId, 5, seed) * 0.32) * n;
            else sx = (0.10 + K.hash(spawnId, 5, seed) * 0.80) * n;
            spawnLantern(sx, horizon - 3, 0.94, spawnId);
          }
          nextT = t + (0.9 + K.hash(spawnId, 6, seed) * 1.4) * gapBase;
        }

        d.set(bg);

        // Twinkling stars
        for (const st of stars) {
          const tw = Math.sin(t * 2.2 + st.ph);
          if (tw > -0.15) d[st.y * n + st.x] = st.bright && tw > 0.45 ? SKY_RAMP.moon : tw > 0.25 ? starHi : starLo;
        }

        // Occasional shooting star on Starry Night
        if (featName === 'Starry Night') {
          const cyc = (t * 2.5) % 14;
          if (cyc < 2.2) {
            const sx = n * 0.18 + cyc * 10 * s, sy = 3 + cyc * 3.8 * s;
            setPx(d, sx, sy, WHITE);
            setPx(d, sx - 1, sy - 0.4, starHi);
            setPx(d, sx - 2, sy - 0.8, starLo);
          }
        }

        // Water animated ripples + moon track + shore lantern reflections
        if (wet) {
          const ripCol = mix(SKY_RAMP.water[2], SKY_RAMP.sky[3], 0.45);
          const sh = (t * 2.6) | 0;
          for (let y = horizon + 2; y < n; y += 2) {
            const wx = ((K.hash(y, 1, seed) * n + sh * (y & 2 ? 1 : -1)) | 0) % n;
            const x0 = (wx + n) % n;
            d[y * n + x0] = ripCol;
            if (x0 + 1 < n) d[y * n + x0 + 1] = ripCol;
          }
          if (hasMoon) {
            for (let y = horizon + 2; y < n - 1; y += 2) {
              const sw = Math.round(Math.sin(t * 1.9 + y * 0.7) * 1.1);
              const mx0 = moonX + sw;
              const fade = 1 - (y - horizon) / Math.max(1, n - horizon);
              if (mx0 >= 0 && mx0 < n) d[y * n + mx0] = mix(SKY_RAMP.water[1], SKY_RAMP.moon, 0.35 + fade * 0.45);
              if (featName === 'Full Moon' && mx0 + 1 < n && fade > 0.35) d[y * n + mx0 + 1] = mix(SKY_RAMP.water[1], SKY_RAMP.moon, 0.3 + fade * 0.35);
            }
          }
          for (const sl of shoreLights) {
            const ry = horizon + Math.max(1, Math.min(n - horizon - 2, horizon - sl.y + 1));
            for (let q = 0; q < 3; q++) {
              const yy = ry + q * 2;
              if (yy > horizon && yy < n) setPx(d, sl.x + (((yy + (t * 3 | 0)) & 1) ? 0 : 1), yy, mix(sl.c, SKY_RAMP.water[0], q * 0.3));
            }
          }
        }

        // Drifting silhouetted lantern boats (Lantern Boats shore)
        for (const b of boats) {
          b.x += b.vx + windX * 0.08;
          if (b.x < -8) b.x = n + 6; if (b.x > n + 8) b.x = -6;
          const bx = Math.round(b.x), by = b.y, hl = b.len;
          fillRect(d, bx - hl, by, hl * 2 + 1, 2, SKY_RAMP.sil);
          setPx(d, bx - hl - 1, by - 1, SKY_RAMP.sil); setPx(d, bx + hl + 1, by - 1, SKY_RAMP.sil);
          // Warm gunwale rim highlight facing the bow lantern + passenger silhouette
          const dir = b.vx >= 0 ? 1 : -1;
          for (let q = 0; q <= hl; q++) setPx(d, bx + dir * q, by, mix(SKY_RAMP.sil, mainLan[1], 0.35 * q / Math.max(1, hl)));
          fillRect(d, bx - 1, by - 3, 2, 3, SKY_RAMP.sil);
          const lx = bx + dir * (hl + 1), ly = by - 2;
          addGlow(d, lx, ly, 3.6, mainLan[1], 82, 32);
          setPx(d, lx, ly, mainLan[4]); setPx(d, lx, ly + 1, mainLan[2]);
          // Boat lantern reflection in water below
          for (let q = 1; q <= 3; q++) {
            const yy = by + 1 + q * 2;
            if (yy < n) setPx(d, lx + (((yy + (t * 3 | 0)) & 1) ? 0 : -1), yy, mix(mainLan[2], SKY_RAMP.water[0], q * 0.24));
          }
        }

        // Hovering golden fireflies (Firefly Mist)
        for (const ff of fireflies) {
          const fx = ff.x + Math.sin(t * 1.1 + ff.ph) * 2.2 + windX * 1.5;
          const fy = ff.y + Math.cos(t * 1.4 + ff.ph * 1.3) * 1.4;
          const pulse = Math.sin(t * 3.2 + ff.ph * 2);
          if (pulse > 0.1) setPx(d, fx, fy, pulse > 0.65 ? mainLan[4] : mainLan[2]);
        }

        // Rising sky lanterns (sorted back-to-front by z? small array, simple 2-pass far then near!)
        for (let k = lanterns.length - 1; k >= 0; k--) {
          const l = lanterns[k];
          l.y -= 0.12 * s * (0.42 + l.z) - windY * 0.24;
          l.x += l.vx + Math.sin(t * 0.75 + l.ph) * 0.05 + windX * (0.28 + l.z * 0.42);
          l.z -= 0.0022;
          if (l.y < -5 || l.z <= 0.04 || l.x < -5 || l.x > n + 5) { lanterns.splice(k, 1); continue; }
        }

        for (let pass = 0; pass < 2; pass++) {
          for (const l of lanterns) {
            const isNear = l.z > 0.56;
            if ((pass === 0) === isNear) continue;
            const P0 = l.pal, flick = ((t * 7 + l.ph * 5) | 0) & 1;
            if (isNear) {
              const cx = l.x + 2, cy = l.y + 2.5;
              addGlow(d, cx, cy, 4.8 * (s > 1.1 ? 1.15 : 1), P0[1], 76, 30);
              K.blit(g, SPR_BIG, l.x, l.y, { d: P0[0], m: P0[1], l: P0[2], b: P0[3], f: flick ? P0[4] : P0[3] });
            } else if (l.z > 0.30) {
              addGlow(d, l.x + 1, l.y + 1.5, 2.7, P0[1], 56, 20);
              K.blit(g, SPR_MID, l.x, l.y, { d: P0[0], m: P0[1], l: P0[2], b: P0[3], f: flick ? P0[4] : P0[2] });
            } else if (l.z > 0.15) {
              setPx(d, l.x, l.y, P0[1]); setPx(d, l.x + 1, l.y, P0[2]);
              setPx(d, l.x, l.y + 1, P0[2]); setPx(d, l.x + 1, l.y + 1, flick ? P0[4] : P0[3]);
            } else {
              setPx(d, l.x, l.y, flick ? P0[3] : P0[2]);
            }

            // Warm broken reflection streak in the water
            if (wet) {
              const ry = Math.round(2 * horizon - (l.y + (isNear ? 3 : 1)));
              const rx = Math.round(l.x + (isNear ? 2 : 1));
              const len = isNear ? 4 : l.z > 0.30 ? 2 : 1;
              for (let q = 0; q < len; q++) {
                const yy = ry + q * 2 + (((t * 3) | 0) & 1);
                if (yy > horizon && yy < n) {
                  const sw = (((yy + (t * 3 | 0)) % 3) - 1);
                  const xx = rx + sw;
                  const rc = q === 0 ? P0[3] : q === 1 ? P0[2] : P0[1];
                  const col = mix(rc, SKY_RAMP.water[0], q / (len + 0.5) * 0.65);
                  setPx(d, xx, yy, col);
                  if (isNear && q < 2) setPx(d, xx + 1, yy, mix(P0[1], SKY_RAMP.water[0], 0.4));
                }
              }
            }
          }
        }

        // Tap glow/ripple bursts & drag breeze sparks
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i]; b.age++;
          if (b.age > b.maxAge) { bursts.splice(i, 1); continue; }
          const r = 1.4 + b.age * 0.55;
          for (let a = 0; a < 10; a++) {
            const ang = a * TAU / 10;
            const px = b.x + Math.cos(ang) * r, py = b.y + Math.sin(ang) * (b.water ? r * 0.42 : r);
            setPx(d, px, py, b.age < 5 ? mainLan[4] : mainLan[2]);
          }
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age++; sp.x += sp.vx; sp.y += sp.vy;
          if (sp.age > sp.maxAge) { sparks.splice(i, 1); continue; }
          setPx(d, sp.x, sp.y, sp.age < 4 ? mainLan[4] : mainLan[2]);
          if (sp.age < 7) setPx(d, sp.x - Math.sign(sp.vx || 1), sp.y, mainLan[1]);
        }

        // Rare Find overlays (Gilded Lantern / Paper Crane)
        if (rf.tier === 1) {
          // Rare · Gilded Lantern: grand royal gold-and-crimson ceremonial sky lantern rising serenely with tassel & wish sparks!
          const span = Math.max(10, horizon - 4);
          const ly = Math.round(horizon - 7 - ((t * 1.6 + 6) % span));
          const lx = Math.round(rfLanX + Math.sin(t * 0.9) * 2.5 * s + windX * 2.2);
          addGlow(d, lx, ly, 6.2 * s, SL_GOLD, 84, 34);
          // Ornate 7x7 domed gold lantern body with crimson filigree waist & glowing flame core
          for (let dy = -3; dy <= 3; dy++) {
            const hw = (dy === -3 || dy === 3) ? 1 : (dy === -2 || dy === 2) ? 2 : 3;
            for (let dx = -hw; dx <= hw; dx++) {
              let col = SL_GOLD;
              if (dy === -3 || dy === 3) col = SL_GOLD_DK;
              else if (dy === 0) col = Math.abs(dx) === hw ? SL_CRIM : SL_GOLD_HI;
              else if (Math.abs(dx) === hw) col = SL_GOLD_DK;
              else if (dy === 1 && Math.abs(dx) <= 1) col = ((t * 8) | 0) & 1 ? WHITE : SL_GOLD_HI;
              setPx(d, lx + dx, ly + dy, col);
            }
          }
          // Fluttering crimson silk tassel + rising wish sparks
          const tw = Math.round(Math.sin(t * 3.8) * 0.9);
          setPx(d, lx, ly + 4, SL_CRIM);
          setPx(d, lx + tw, ly + 5, SL_CRIM);
          setPx(d, lx + tw, ly + 6, SL_GOLD);
          for (let k = 0; k < 3; k++) {
            const sy = ly - 4 - ((t * 5 + k * 3.4) % 8);
            const sx = lx + Math.sin(t * 2.5 + k * 2.1) * 2.2;
            setPx(d, sx, sy, k === 0 ? SL_GOLD_HI : SL_GOLD);
          }
          if (wet) {
            const ry = Math.round(2 * horizon - ly);
            for (let q = 0; q < 4; q++) {
              const yy = ry + q * 2;
              if (yy > horizon && yy < n) setPx(d, lx + (((yy + (t * 3 | 0)) % 3) - 1), yy, mix(SL_GOLD, SKY_RAMP.water[0], q * 0.22));
            }
          }
        } else if (rf.tier === 2) {
          // Secret · Paper Crane: luminous origami crane gliding gracefully across the night sky with starlight trail!
          const cx = ((n * 0.5 + rfCraneDir * t * 3.6 * s) % (n + 14) + (n + 14)) % (n + 14) - 7;
          const cy = Math.round(horizon * rfCraneY + Math.sin(t * 1.9) * 1.8 * s);
          const ix = Math.round(cx), dir = rfCraneDir;
          const flap = Math.round(Math.sin(t * 5.2) * 1.6);
          // Trailing starlight dust behind crane
          for (let k = 1; k <= 4; k++) {
            if (((k + ((t * 6) | 0)) & 1) === 0) {
              setPx(d, ix - dir * (3 + k * 2), cy + Math.round(Math.sin(t * 3 + k) * 0.8), k === 1 ? SL_GOLD_HI : SL_GOLD);
            }
          }
          // Origami body + long neck & gold beak + pointed tail
          setPx(d, ix - dir * 3, cy - 1, SL_CRANE_SH);
          setPx(d, ix - dir * 2, cy, SL_CRANE);
          setPx(d, ix - dir * 1, cy, SL_CRANE);
          setPx(d, ix, cy, SL_CRANE);
          setPx(d, ix + dir * 1, cy, SL_CRANE);
          setPx(d, ix + dir * 2, cy - 1, SL_CRANE);
          setPx(d, ix + dir * 3, cy - 2, SL_CRANE);
          setPx(d, ix + dir * 4, cy - 2, SL_GOLD);
          // Gently flapping triangular origami wings
          setPx(d, ix - dir * 1, cy - 1 - Math.max(0, flap), SL_CRANE);
          setPx(d, ix, cy - 1 - flap, WHITE);
          setPx(d, ix, cy - 2 - flap, SL_CRANE);
          setPx(d, ix + dir * 1, cy - 1 - Math.max(0, flap - 1), SL_CRANE_SH);
          if (flap < 0) setPx(d, ix, cy + 1, SL_CRANE_SH);
          if (wet) {
            const ry = Math.round(2 * horizon - cy);
            if (ry > horizon && ry < n) setPx(d, ix, ry, mix(SL_CRANE, SKY_RAMP.water[0], 0.55));
          }
        }
      };
    },
  });

  add({
    name: 'Glowworm Cave', seed: 0, sizes: [100, 200], fps: 12,
    interactive: 'Click to clap: the glowworms go dark and slowly come back.',
    listens: 'Clap or shout and the glowworms go dark, then come back one by one.',
    recipe: 'The roof of a cave studded with glowworms, each lowering silk threads beaded with sticky droplets that catch their light. They twinkle slowly over a still underground river, and a boat drifts silently through their reflection. Clap (click) and they go dark, then come back one by one; some variations are drawn in chunkier cells.',
    make(R, U, g) {
      if (ogLook(g)) return glowOG(R, U, g);
      return K.chunky(g, 40, g2 => { g2.trait = g.trait; return glowNew(R, U, g2); });
    },
  });

  add({
    name: 'Lava Lamp', seed: 4, sizes: [40, 50], fps: 12,
    interactive: 'Click inside the glass to heat a blob there.',
    recipe: 'A lava lamp big in the frame: blobs of wax warm at the bottom, swell upward and stretch, cool at the top and sink, merging and splitting as a metaball field on the coarse grid. The lamp throws a stepped glow on the wall. Click inside to heat a blob.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, ink = hx('#08060a');
      const PAIRS = [['#2a0a3a', '#ff4a8a'], ['#0a1a3a', '#ffb02a'], ['#0a2a2a', '#7aff5a'], ['#3a0a0a', '#ffd23a'], ['#101030', '#5ac8ff'], ['#2a1a00', '#ff6a1a'], ['#1a0a2a', '#c0ff3a']].map(a => a.map(hx));
      const [liq, wax] = R.pick(PAIRS), metal = K.tones(hx(R.pick(['#c9ced6', '#c9a227', '#2a2a30', '#e04a3f']))), wall = hx(R.pick(['#120c14', '#0c1014', '#14100c']));
      T(g, 'Wax', ['Pink on Plum', 'Amber on Navy', 'Lime on Teal', 'Gold on Red', 'Sky on Indigo', 'Orange on Brown', 'Acid on Violet'][PAIRS.findIndex(p => p[1] === wax)]); T(g, 'Base', ['Chrome', 'Brass', 'Black', 'Red'][['#c9ced6', '#c9a227', '#2a2a30', '#e04a3f'].map(hx).indexOf(metal[2])]);
      // new traits: the shape of the lamp and where it stands
      const form = T(g, 'Lamp', alt(g, 'Rocket', [['Rocket', 2], ['Globe', 1], ['Slim', 1], ['Mini', 1]])), spot = T(g, 'Setting', alt(g, 'Dark Room', [['Dark Room', 2], ['Shelf', 1], ['Window', 1], ['Bedside', 1]])), place = T(g, 'Stands', alt(g, 'Centre', [['Centre', 1.5], ['Left', 1], ['Right', 1]]));
      const cx = n / 2 + (place === 'Left' ? -n * 0.2 : place === 'Right' ? n * 0.2 : 0), mini = form === 'Mini', top = Math.round(n * (form === 'Globe' ? 0.2 : form === 'Slim' ? 0.08 : mini ? 0.4 : 0.14)), bot = Math.round(n * (form === 'Globe' ? 0.68 : mini ? 0.76 : 0.7)), wTop = n * (form === 'Slim' ? 0.065 : form === 'Globe' ? 0.09 : mini ? 0.07 : 0.1), wBot = n * (form === 'Slim' ? 0.11 : form === 'Globe' ? 0.13 : mini ? 0.12 : 0.17);
      const wAt = v => form === 'Globe' ? n * 0.09 + n * 0.13 * Math.sin(Math.PI * Math.min(1, v * 1.02)) : wTop + (wBot - wTop) * v, other = place === 'Right' ? -1 : 1;
      const blobs = Array.from({ length: R.int(4, 7) }, () => ({ x: cx + R.range(-0.5, 0.5) * wBot, y: R.range(top + 4, bot - 4), r: R.range(1.6, 2.8) * s, vy: R.range(-0.2, 0.2), heat: R.range(0, 1) }));
      return (t) => {
        for (const tp of g.input.taps()) { const px = tp.x * n, py = tp.y * n; if (py > top && py < bot && blobs.length < 12) blobs.push({ x: px, y: py, r: 3 * s, vy: -0.3, heat: 1 }); }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = wall;
        if (spot === 'Window') { const wx0 = Math.round(other > 0 ? n * 0.62 : n * 0.08), wy0 = Math.round(n * 0.08), ww = Math.round(n * 0.3), wh = Math.round(n * 0.4); rect(g, wx0 - 1, wy0 - 1, ww + 2, wh + 2, shade(wall, 0.6)); rect(g, wx0, wy0, ww, wh, hx('#0e1430')); for (let k = 0; k < 6; k++) put(g, wx0 + K.hash(k, 1) * ww, wy0 + K.hash(k, 2) * wh * 0.6, hx('#cfd8ff')); K.ell(g, wx0 + ww * 0.68, wy0 + wh * 0.3, 2 * s, 2 * s, hx('#f2ecd0')); rect(g, wx0 + ww / 2, wy0, 1, wh, shade(wall, 0.6)); rect(g, wx0, wy0 + wh / 2, ww, 1, shade(wall, 0.6)); }
        K.glow(g, cx, (top + bot) / 2, n * 0.48, wax, 5, 0.35);
        if (spot === 'Shelf') { const sy = n - 2 * s; for (let k = 0; k < 5; k++) { const bx = Math.round((place === 'Left' ? n * 0.62 : n * 0.07) + k * 2.2 * s), bh = Math.round((5 + 3 * K.hash(k, 5)) * s); rect(g, bx, sy - bh, Math.round(2 * s), bh, mix(hx(['#7a2e2e', '#2e4a6a', '#5a4a2a', '#3a5a3a', '#6a3a5a'][k]), wax, 0.18)); } const px2 = place === 'Right' ? n * 0.3 : n * 0.84; K.ell(g, px2, sy - 2.5 * s, 2.4 * s, 2.4 * s, mix(hx('#3a6a3a'), wax, 0.2)); rect(g, px2 - 1.5 * s, sy - 2 * s, 3 * s, 2 * s, mix(hx('#a8582a'), wax, 0.2)); }
        if (spot === 'Bedside') { const tx0 = Math.round(cx - n * 0.3), tw = Math.round(n * 0.6), ty = Math.round(n * 0.86); rect(g, tx0, ty, tw, n - ty, mix(hx('#5a3a24'), wax, 0.12)); rect(g, tx0, ty, tw, Math.max(1, s), mix(hx('#8a5a36'), wax, 0.3)); const bkx = cx + other * n * 0.2; rect(g, bkx - 3 * s, ty - 2 * s, 6 * s, 2 * s, mix(hx('#2e4a6a'), wax, 0.2)); rect(g, bkx - 2.6 * s, ty - 3.4 * s, 5 * s, 1.4 * s, mix(hx('#7a2e2e'), wax, 0.2)); const ax = cx + other * n * 0.32; rect(g, ax - 2 * s, ty - 4 * s, 4 * s, 4 * s, hx('#d8d0c0')); put(g, ax, ty - 3 * s, hx('#1a1a1a')); put(g, ax + 0.6 * s, ty - 2 * s, hx('#1a1a1a')); }
        for (const b of blobs) {
          // heated at the bottom, cooled at the top
          if (b.y > bot - 6 * s) b.heat = Math.min(1, b.heat + 0.01); if (b.y < top + 6 * s) b.heat = Math.max(0, b.heat - 0.012);
          b.vy += (b.heat - 0.5) * -0.012; b.vy *= 0.97; b.y += b.vy * s;
          if (b.y < top + b.r) { b.y = top + b.r; b.vy = 0; } if (b.y > bot - b.r * 0.6) { b.y = bot - b.r * 0.6; b.vy = 0; }
          b.x += Math.sin(t * 0.3 + b.r) * 0.03;
        }
        if (blobs.length > 7 && R() < 0.003) blobs.shift();
        // the glass and its wax
        for (let y = top; y < bot; y++) {
          const v = (y - top) / (bot - top), w = wAt(v);
          for (let x = Math.round(cx - w); x < cx + w; x++) {
            let f = 0;
            for (const b of blobs) { const dx = x + 0.5 - b.x, dy = (y + 0.5 - b.y) * 0.8; f += b.r * b.r / (dx * dx + dy * dy + 0.01); }
            const nx = (x + 0.5 - cx) / w, i = y * n + x;
            let c = f > 1.6 ? (f > 3.5 && nx < 0 ? mix(wax, WHITE, 0.35) : wax) : f > 1.25 ? shade(wax, 0.7) : liq;
            if (nx < -0.62 && nx > -0.8) c = mix(c, WHITE, 0.4);
            d[i] = c;
          }
          put(g, cx - w - 1, y, ink); put(g, cx + w, y, ink);
        }
        // cap and base
        for (let y = Math.round(top - 5 * s); y < top; y++) { const w = wTop * (0.55 + 0.45 * (y - (top - 5 * s)) / (5 * s)); for (let x = Math.round(cx - w); x < cx + w; x++) d[y * n + x] = K.cel((x + 0.5 - cx) / w, 0, [-0.6, 0, 0.8], metal.slice(1)); }
        for (let y = bot; y < n - 2 * s; y++) { const v = (y - bot) / (n - 2 * s - bot), w = wBot * (1 - 0.35 * Math.sin(v * Math.PI)) + v * 4 * s; for (let x = Math.round(cx - w); x < cx + w; x++) d[y * n + x] = K.cel((x + 0.5 - cx) / w, 0, [-0.6, 0, 0.8], metal.slice(1)); }
        rect(g, 0, n - 2 * s, n, 2 * s, shade(wall, 1.6));
      };
    },
  });

  add({
    name: 'String Lights', seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Click to change the pattern the lights run in.',
    listens: 'Each bulb follows one band of the sound, bass at the left and treble at the right; beats flash them all.',
    recipe: 'Festoon lights strung in sagging loops across a night garden, a rooftop or a café front, each bulb a crisp little sprite in its own stepped halo. They chase, twinkle, breathe and run in waves. Click to change the pattern.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, S = R.pick(SKIES), seed = R.int(1, 99), scene = R.pick(['garden', 'roof', 'cafe']);
      const PAL = R.pick([['#ff4a4a', '#ffd23a', '#4ad04a', '#4a8aff', '#ff6af0'], ['#ffd27a'], ['#fff4e0'], ['#ff6f91', '#ffc75f', '#00c9a7', '#845ec2'], ['#ff8a2a', '#ffd06a']]).map(hx);
      const strands = [], m = R.int(2, 4);
      for (let k = 0; k < m; k++) { const y = n * (0.12 + 0.22 * k) + R.range(-2, 2) * s, sag = R.range(3, 7) * s, x0 = -2, x1 = n + 2, bulbs = []; for (let x = x0 + 2 * s; x < x1; x += R.pick([3, 4]) * s) { const u = (x - x0) / (x1 - x0); bulbs.push({ x, y: y + Math.sin(u * Math.PI * R.pick([1, 2])) * sag, c: PAL[bulbs.length % PAL.length] }); } strands.push({ y, sag, bulbs }); }
      let mode = R.int(0, 3), flash = 0;
      T(g, 'Scene', { garden: 'Garden', roof: 'Rooftop', cafe: 'Cafe' }[scene]); T(g, 'Bulbs', ['Rainbow', 'Warm', 'White', 'Candy', 'Amber'][[5, 1, 1, 4, 2].findIndex((l, i) => l === PAL.length && hx(['#ff4a4a', '#ffd27a', '#fff4e0', '#ff6f91', '#ff8a2a'][i]) === PAL[0])]); T(g, 'Strands', m); T(g, 'Pattern', ['Chase', 'Twinkle', 'Breathe', 'Wave'][mode]); T(g, 'Sky', SKY_NAMES[SKIES.indexOf(S)]);
      // the wire is a dim line against the sky (it was black on black); sockets a step lighter
      const wire = mix(S[2], hx('#8a7a66'), 0.4), sock = mix(S[2], hx('#b0a088'), 0.55);
      return (t) => {
        if (g.input.taps().length) mode = (mode + 1) % 4;
        // Listen: each bulb follows one band of the sound (low notes at the left, high at the right) and a beat flashes them all
        const L = g.input.listening;
        if (L) { if (g.input.beats()) flash = 1; flash *= 0.8; }
        sky(g, S, n, t, 30, seed);
        // the scene below
        const gy = Math.round(n * 0.8);
        for (let y = gy; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = scene === 'cafe' ? (((x >> 2) + (y >> 1)) & 1 ? hx('#3a2a22') : hx('#2a1e18')) : S[3];
        if (scene === 'garden') { for (let x = 0; x < n; x += 3 * s) rect(g, x, gy - 4 * s, 1.5 * s, 4 * s, hx('#1a1410')); K.ell(g, n * 0.85, gy - 8 * s, 7 * s, 9 * s, hx('#060a08')); }
        if (scene === 'roof') for (let x = 0; x < n; x++) { const h = Math.round(K.hash(x >> 2, 7, seed) * 12 * s); rect(g, x, gy - h, 1, h, S[3]); if (K.hash(x, 3, seed) > 0.9) put(g, x, gy - h + 2, hx('#ffd27a')); }
        if (scene === 'cafe') {
          rect(g, 0, n * 0.5, n, gy - n * 0.5, hx('#2a1a14'));
          // three lit windows with frames and glazing bars, warm toward the bottom
          for (let k = 0; k < 3; k++) { const wx = Math.round(n * (0.1 + k * 0.32)), wy = Math.round(n * 0.58), ww = Math.round(n * 0.2), wh = Math.round(gy - n * 0.6); rect(g, wx - 1, wy - 1, ww + 2, wh + 1, hx('#140c08')); for (let y = 0; y < wh; y++) rect(g, wx, wy + y, ww, 1, y < wh * 0.35 ? hx('#e89a52') : hx('#ffb86a')); rect(g, wx + (ww >> 1), wy, 1, wh, hx('#3a2418')); rect(g, wx, wy + Math.round(wh * 0.35), ww, 1, hx('#3a2418')); }
        }
        let idx = 0;
        for (const st of strands) {
          for (let k = 0; k + 1 < st.bulbs.length; k++) line(g, st.bulbs[k].x, st.bulbs[k].y - 2, st.bulbs[k + 1].x, st.bulbs[k + 1].y - 2, wire);
          line(g, -2, st.bulbs[0].y - 2, st.bulbs[0].x, st.bulbs[0].y - 2, wire);
          for (const b of st.bulbs) {
            idx++;
            let on = mode === 0 ? ((idx + (t * 4 | 0)) % 3 === 0 ? 1 : 0.35) : mode === 1 ? (K.hash(idx, t * 3 | 0, seed) > 0.3 ? 1 : 0.25) : mode === 2 ? 0.55 + 0.45 * Math.sin(t * 2) : 0.5 + 0.5 * Math.sin(t * 3 - b.x * 0.3);
            if (L) on = Math.min(1, Math.max(0.15, Math.pow(g.input.bands[Math.min(7, Math.max(0, Math.floor(b.x / n * 8)))], 0.7) * 1.1, flash));
            const c = mix(shade(b.c, 0.3), b.c, on);
            if (on > 0.55) K.glow(g, b.x + 1, b.y + 1.5, 3.2 * s, b.c, 3, 0.28 * on);
            // a little bulb: a socket on the wire, a two-cell-wide glass body and a rounded tip, lit at the top left
            const bx = Math.round(b.x), by = Math.round(b.y);
            put(g, bx, by - 1, sock);
            rect(g, bx, by, 2, 2, c); put(g, bx, by + 2, shade(c, 0.85));
            if (on > 0.75) put(g, bx, by, mix(c, WHITE, 0.7));
          }
        }
      };
    },
  });

  add({
    name: 'Campfire', seed: 1, sizes: [40, 50], fps: 15,
    interactive: 'Click to throw a log on the fire.',
    listens: 'The fire roars with the room, and every clap or beat throws up sparks.',
    recipe: 'A campfire in a ring of stones at night: the flames are a little fire simulation on the coarse grid, cooling through a stepped palette, over crossed logs, with sparks climbing, smoke drifting and the light falling off in rings on the ground. Click to add a log.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, S = R.pick(SKIES), seed = R.int(1, 99), scene = R.pick(['forest', 'beach', 'snow', 'desert']);
      const F = R.pick([['#200000', '#8a0a00', '#e8320a', '#ff8a1a', '#ffd23a', '#fff4c0'], ['#00102a', '#0a2a8a', '#2a6aff', '#5ac8ff', '#c8f0ff', '#ffffff'], ['#001a08', '#0a5a1a', '#2ab84a', '#a8f060', '#f0ffd0', '#ffffff'], ['#1a0020', '#5a0a6a', '#b02ad8', '#ff6af0', '#ffd0f8', '#ffffff']]).map(hx);
      const groundC = hx({ forest: '#141a10', beach: '#3a3020', snow: '#c8d4e8', desert: '#4a3420' }[scene]), cx = n / 2, base = Math.round(n * 0.78), fw = Math.round(n * R.range(0.34, 0.44)), fh = Math.round(n * 0.5);
      const heat = new Float32Array((fw + 2) * (fh + 2)), W = fw + 2;
      const sparks = [];
      let fuel = 1, roar = 0;
      T(g, 'Sky', SKY_NAMES[SKIES.indexOf(S)]); T(g, 'Setting', CAP(scene)); T(g, 'Flame', ['Wood Fire', 'Blue Fire', 'Green Fire', 'Pink Fire'][['#200000', '#00102a', '#001a08', '#1a0020'].map(hx).indexOf(F[0])]); T(g, 'Fire Size', fw > n * 0.4 ? 'Big' : fw > n * 0.37 ? 'Medium' : 'Small');
      // new traits: what is set up by the fire, and the weather
      const camp = T(g, 'Camp', alt(g, 'None', [['None', 3], ['Tent', 1], ['Kettle', 1], ['Bench', 1]])), sky2 = T(g, 'Weather', alt(g, 'Clear', [['Clear', 3], ['Snowfall', 0.8], ['Fireflies', 1]]));
      const side = seed & 1 ? 1 : -1;
      // the fire is already burning on the first frame: run its little simulation for a moment first
      for (let f = -40; f < 0; f++) {
        const t = f / 15;
        for (let x = 1; x <= fw; x++) { const u = (x - fw / 2) / (fw / 2); heat[fh * W + x] = Math.max(0, (1 - u * u * 1.3)) * (0.75 + 0.25 * K.hash(x, t * 15 | 0, seed)); }
        for (let y = 0; y < fh; y++) for (let x = 1; x <= fw; x++) { const i = y * W + x, src = (y + 1) * W + x + (K.hash(x, y + (t * 15 | 0), seed) < 0.33 ? -1 : K.hash(x, y + (t * 15 | 0), seed) > 0.66 ? 1 : 0); heat[i] = Math.max(0, (heat[src] + heat[(y + 1) * W + x]) * 0.5 - 0.035 * K.hash(x, y, t * 15 | 0) - 0.012); }
      }
      return (t) => {
        if (g.input.taps().length) fuel = Math.min(2.2, fuel + 0.6);
        fuel = Math.max(0.7, fuel - 0.0015);
        // Listen: the fire roars with the room (taller flames, more light) and every beat throws up a burst of sparks
        const L = g.input.listening;
        roar += ((L ? g.input.level : 0) - roar) * 0.3;
        if (L && g.input.beats()) for (let k = 0; k < 7 && sparks.length < 150; k++) { const A = g.alt; sparks.push({ x: cx + A.range(-0.35, 0.35) * fw, y: base - fh * 0.45, vx: A.range(-0.45, 0.45), vy: A.range(-1, -0.5) * s, life: A.range(14, 30) }); }
        const fl = fuel + roar * 0.9;
        // fire: seed the bottom row, then each cell takes the cooled average of those below
        for (let x = 1; x <= fw; x++) { const u = (x - fw / 2) / (fw / 2); heat[fh * W + x] = Math.max(0, (1 - u * u * 1.3)) * (0.75 + 0.25 * K.hash(x, t * 15 | 0, seed)) * fl; }
        for (let y = 0; y < fh; y++) for (let x = 1; x <= fw; x++) {
          const i = y * W + x, src = (y + 1) * W + x + (K.hash(x, y + (t * 15 | 0), seed) < 0.33 ? -1 : K.hash(x, y + (t * 15 | 0), seed) > 0.66 ? 1 : 0);
          heat[i] = Math.max(0, (heat[src] + heat[(y + 1) * W + x]) * 0.5 - 0.035 * K.hash(x, y, t * 15 | 0) - 0.012);
        }
        sky(g, S, Math.round(n * 0.62), t, 30, seed);
        for (let y = Math.round(n * 0.62); y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = groundC;
        if (scene === 'forest') for (let k = 0; k < 7; k++) { const tx = K.hash(k, 1, seed) * n, th = (0.25 + 0.15 * K.hash(k, 2, seed)) * n, base2 = n * 0.64; for (let y = 0; y < th; y++) { const w = (y / th) * 4 * s; rect(g, tx - w, base2 - th + y, w * 2 + 1, 1, hx('#05080a')); } }
        if (scene === 'beach') for (let y = Math.round(n * 0.62); y < n * 0.68; y++) for (let x = 0; x < n; x++) if (((x + y + (t * 2 | 0)) % 5) === 0) d[y * n + x] = hx('#3a5a8a');
        // the light on the ground: stepped rings
        for (let y = Math.round(n * 0.62); y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot((x + 0.5 - cx) / (n * 0.55), (y + 0.5 - base) / (n * 0.22)); if (r < 1) { const i = y * n + x; d[i] = mix(d[i], F[3], (r < 0.35 ? 0.45 : r < 0.65 ? 0.28 : 0.12) * Math.min(1.3, fl)); } }
        K.glow(g, cx, base - fh * 0.4, n * 0.42, F[3], 4, 0.22 * Math.min(1.4, fl));
        // stones and logs
        for (let k = 0; k < 9; k++) { const a = Math.PI * (k / 8), sx = cx + Math.cos(a) * fw * 0.7, sy = base + 1.5 * s - Math.sin(a) * 1.2 * s + (k % 2) * s; K.ell(g, sx, sy, 2.4 * s, 1.6 * s, (x, y, nx, ny) => ny < -0.3 ? hx('#8a8a90') : nx > 0.3 ? hx('#3a3a40') : hx('#5a5a62')); }
        K.thick(g, cx - fw * 0.45, base, cx + fw * 0.4, base - 3 * s, Math.round(2 * s), hx('#5a3418')); K.thick(g, cx + fw * 0.45, base, cx - fw * 0.4, base - 3 * s, Math.round(2 * s), hx('#7a4a24'));
        for (let k = 0; k < fuel * 2 - 1; k++) K.thick(g, cx - fw * 0.3, base - (4 + k * 2) * s, cx + fw * 0.3, base - (5 + k * 2) * s, Math.round(1.5 * s), hx('#6a3a1a'));
        // flames: a bigger fire grows taller but keeps its colours (it never blows out to a white block)
        const hk = 5.5 / Math.max(1, fl);
        for (let y = 0; y < fh; y++) for (let x = 1; x <= fw; x++) {
          const h = heat[y * W + x]; if (h < 0.12) continue;
          const px = Math.round(cx - fw / 2 + x - 1), py = base - fh + y - Math.round(s);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = F[Math.min(5, Math.floor(h * hk))];
        }
        // the camp round the fire, lit on the side that faces it
        const lit = c => mix(c, F[3], 0.35 * Math.min(1.3, fl));
        if (camp === 'Tent') { const tx = cx + side * n * 0.34, tb = base - 1, th = Math.round(n * 0.2), tw = Math.round(n * 0.16); for (let y = 0; y < th; y++) { const w = Math.round(tw * y / th); for (let x = -w; x <= w; x++) put(g, tx + x, tb - th + y, (x * side < 0) ? lit(hx('#3a5a7a')) : hx('#1e2e44')); } for (let y = Math.round(th * 0.45); y < th; y++) put(g, tx, tb - th + y, hx('#0a0e14')); }
        if (camp === 'Kettle') { const kx = cx, ky = base - fh * 0.55; line(g, kx - fw * 0.55, base, kx, ky - 4 * s, hx('#3a2a1a')); line(g, kx + fw * 0.55, base, kx, ky - 4 * s, hx('#3a2a1a')); line(g, kx, ky - 4 * s, kx, ky - s, hx('#2a2a2a')); K.ell(g, kx, ky + s, 2.4 * s, 1.8 * s, (x, y, nx) => nx < -0.3 ? hx('#8a8a92') : hx('#4a4a52')); if (((t * 3) | 0) % 2) put(g, kx + 2 * s, ky - 2 * s, mix(S[2], WHITE, 0.5)); }
        if (camp === 'Bench') { const bx = cx - side * n * 0.36, by = base + 2 * s; K.thick(g, bx - 6 * s, by, bx + 6 * s, by - s, Math.max(2, Math.round(2 * s)), lit(hx('#5a3a1e'))); rect(g, bx - 5 * s, by + s, s, 2 * s, hx('#2a1a0e')); rect(g, bx + 4 * s, by, s, 2 * s, hx('#2a1a0e')); }
        if (sky2 === 'Snowfall') for (let k = 0; k < 40; k++) put(g, (K.hash(k, 7, seed) * n + Math.sin(t + k) * 2) % n, (K.hash(k, 8, seed) * n + t * 2.4 * (0.6 + K.hash(k, 9))) % n, WHITE);
        if (sky2 === 'Fireflies') for (let k = 0; k < 14; k++) if (Math.sin(t * 1.4 + k * 2.3) > 0.3) put(g, K.hash(k, 7, seed) * n + Math.sin(t * 0.4 + k) * 3 * s, n * 0.5 + K.hash(k, 8, seed) * n * 0.35 + Math.cos(t * 0.3 + k) * 2 * s, hx('#d8ff7a'));
        // sparks and smoke
        if (R() < 0.35 * fuel) sparks.push({ x: cx + R.range(-0.3, 0.3) * fw, y: base - fh * 0.5, vx: R.range(-0.2, 0.2), vy: R.range(-0.6, -0.3) * s, life: R.range(15, 40) });
        for (let k = sparks.length - 1; k >= 0; k--) { const p = sparks[k]; p.x += p.vx + Math.sin(t * 3 + k) * 0.1; p.y += p.vy; p.life--; if (p.life <= 0 || p.y < 0) { sparks.splice(k, 1); continue; } put(g, p.x, p.y, p.life > 10 ? F[4] : F[2]); }
      };
    },
  });

  add({
    name: 'Moths', seed: 2, sizes: [80, 100], fps: 12,
    interactive: 'Move the pointer to carry the light; the moths follow it.',
    listens: 'Clap and the moths scatter from the light, then spiral back in.',
    recipe: 'A bare bulb on a porch at night and the moths it draws. Each moth keeps the light at a fixed angle as it flies, so it spirals in toward the bulb, glances off and is caught again, tracing faint loops in the glow. Move the pointer and you carry the light, and the moths follow; some variations are drawn in chunkier cells with other lamps.',
    make(R, U, g) {
      if (ogLook(g)) return mothOG(R, U, g);
      return K.chunky(g, 40, g2 => { g2.trait = g.trait; return mothNew(R, U, g2); });
    },
  });

  add({
    name: 'Stage Lights', seed: 3, sizes: [80, 100], fps: 12,
    interactive: 'Move the pointer and the lights follow it; click to strobe.',
    listens: 'The beams swell and swing with the music and flare on the beat.',
    recipe: 'Moving heads on a lighting truss sweep coloured beams through stage haze, crossing and adding where they meet and pooling on the floor around a lone singer at a microphone stand. Point and the heads track you; click for a strobe hit; some variations are drawn in chunkier cells with a crowd instead of the singer.',
    make(R, U, g) {
      if (ogLook(g)) return stageOG(R, U, g);
      return K.chunky(g, 40, g2 => { g2.trait = g.trait; return stageNew(R, U, g2); });
    },
  });

  add({
    name: 'Lamplighter', seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Click a lamp to light it or put it out.',
    recipe: 'A cobbled street at dusk between rows of houses. The lamplighter walks along with his pole, and the gas lamps bloom one by one into stepped pools of light; windows light up behind him, snow or rain may fall. Click a lamp to light it yourself.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 99), S = R.pick(SKIES), dusk = R.pick([['#ff8a5a', '#c85a6a', '#5a3a7a'], ['#3a5a9a', '#2a3a6a', '#1a2040'], ['#ffb07a', '#e07a6a', '#7a4a8a']]).map(hx), weather = R.pick(['clear', 'clear', 'snow', 'rain']);
      const HOUSE = R.pick([['#5a3a3a', '#6a4a40', '#3a2a2a'], ['#3a4a5a', '#4a5a6a', '#2a3440'], ['#6a5a40', '#7a6a4a', '#4a3a2a'], ['#8a3a2a', '#3a5a4a', '#5a4a6a']]).map(hx);
      const street = Math.round(n * 0.72), lampX = [], gap = R.pick([10, 12, 14]) * s;
      for (let x = gap * 0.6; x < n; x += gap) lampX.push(x);
      const lamps = lampX.map(x => ({ x, lit: false, bloom: 0 }));
      const houses = []; for (let x = 0; x < n;) { const w = R.int(6, 11) * s; houses.push({ x, w, h: R.range(0.22, 0.42) * n, c: R.pick(HOUSE), roof: R.pick(['flat', 'gable']) }); x += w; }
      let man = -4, warm = hx('#ffd27a');
      T(g, 'Dusk', ['Rose', 'Blue Hour', 'Amber'][['#ff8a5a', '#3a5a9a', '#ffb07a'].map(hx).indexOf(dusk[0])]); T(g, 'Houses', ['Brick', 'Slate', 'Sandstone', 'Painted'][['#5a3a3a', '#3a4a5a', '#6a5a40', '#8a3a2a'].map(hx).indexOf(HOUSE[0])]); T(g, 'Weather', CAP(weather)); T(g, 'Lamps', lamps.length);
      // new traits: the street (cobbles or a canal), the moon, and the skyline
      const way = T(g, 'Street', alt(g, 'Cobbles', [['Cobbles', 3], ['Canal', 1.2]])), moon = T(g, 'Moon', alt(g, 'None', [['None', 3], ['Full', 1], ['Crescent', 1]])), sky2 = T(g, 'Skyline', alt(g, 'Rooftops', [['Rooftops', 3], ['Spires', 1], ['Chimneys', 1]]));
      const mX = n * (0.2 + 0.6 * (seed % 10) / 10), mY = n * 0.14, spireX = Math.round(n * (0.3 + 0.4 * ((seed * 7) % 10) / 10));
      return (t) => {
        for (const tp of g.input.taps()) for (const l of lamps) if (Math.abs(tp.x * n - l.x) < 3 * s && tp.y * n < street) l.lit = !l.lit;
        man += 0.12 * s; if (man > n + 6) { man = -6; for (const l of lamps) l.lit = false; }
        for (const l of lamps) { if (!l.lit && Math.abs(man - l.x) < 0.5 && man > 0) l.lit = true; l.bloom += ((l.lit ? 1 : 0) - l.bloom) * 0.1; }
        const lit = lamps.filter(l => l.lit).length / lamps.length;
        K.bands(g, 0, street, dusk.map(c => mix(c, S[0], lit * 0.6)));
        if (moon !== 'None') { K.ell(g, mX, mY, 2.6 * s, 2.6 * s, hx('#f4eed0')); if (moon === 'Crescent') K.ell(g, mX + 1.3 * s, mY - 0.6 * s, 2.4 * s, 2.4 * s, mix(dusk[0], S[0], lit * 0.6)); }
        if (sky2 === 'Spires') { const c = shade(HOUSE[2], 0.8), top = street - 0.62 * n; for (let y = Math.round(top); y < street; y++) { const w = y < top + 9 * s ? Math.round((y - top) / (9 * s) * 2.5 * s) : Math.round(2.5 * s); rect(g, spireX - w, y, 2 * w + 1, 1, c); } put(g, spireX, Math.round(top + 12 * s), lit > 0.3 ? warm : shade(c, 0.6)); }
        for (const h of houses) {
          if (sky2 === 'Chimneys') { const cx2 = Math.round(h.x + h.w * 0.7); rect(g, cx2, street - h.h - 4 * s, 2 * s, 4 * s, shade(h.c, 0.75)); for (let k = 0; k < 3; k++) { const a = (t * 0.25 + k / 3 + h.x * 0.13) % 1; put(g, cx2 + s + Math.sin(a * 5 + h.x) * a * 2 * s, street - h.h - 5 * s - a * 8 * s, mix(dusk[1], WHITE, 0.3 * (1 - a))); } }
          rect(g, h.x, street - h.h, h.w, h.h, h.c); rect(g, h.x, street - h.h, 1, h.h, shade(h.c, 0.7));
          if (h.roof === 'gable') for (let k = 0; k < h.w / 2; k++) rect(g, h.x + k, street - h.h - k * 0.6 - 1, h.w - 2 * k, 1, shade(h.c, 0.6));
          for (let wy = street - h.h + 3 * s; wy < street - 5 * s; wy += 5 * s) for (let wx = h.x + 2 * s; wx < h.x + h.w - 2 * s; wx += 4 * s) {
            const on = K.hash(wx, wy, seed) < lit * 1.2 - 0.1;
            rect(g, wx, wy, 2 * s, 3 * s, on ? warm : shade(h.c, 0.45));
          }
        }
        // cobbles, or a towpath and the canal mirroring the street
        for (let y = street; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = ((x + (((y - street) >> 1) & 1) * 2) % 4 === 0 || (y - street) % 2 === 0) ? hx('#2a2a30') : hx('#4a4a54');
        rect(g, 0, street, n, s, hx('#6a6a74'));
        if (way === 'Canal') { const w0 = street + Math.round(3 * s); rect(g, 0, w0 - 1, n, 1, hx('#6a6a74')); for (let y = w0; y < n; y++) { const sy2 = 2 * w0 - y - Math.round(4 * s), wob = ((y + (t * 3 | 0)) % 3 === 0) ? 1 : 0; for (let x = 0; x < n; x++) { const src = sy2 >= 0 && sy2 < street ? d[sy2 * n + Math.min(n - 1, x + wob)] : dusk[2]; d[y * n + x] = mix(shade(src, 0.55), hx('#14243a'), 0.35); } } }
        for (const l of lamps) {
          if (l.bloom > 0.05) { for (let y = street; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot((x + 0.5 - l.x) / (7 * s), (y + 0.5 - street - 3 * s) / (3 * s)); if (r < 1) { const i = y * n + x; d[i] = mix(d[i], warm, (r < 0.5 ? 0.4 : 0.2) * l.bloom); } } K.glow(g, l.x, street - 13 * s, 7 * s, warm, 3, 0.4 * l.bloom); }
          rect(g, l.x - 0.5 * s, street - 12 * s, Math.max(1, s), 12 * s, hx('#14141a'));
          rect(g, l.x - 1.5 * s, street - 15 * s, 3 * s, 3 * s, hx('#14141a'));
          rect(g, l.x - s, street - 14.5 * s, 2 * s, 2 * s, l.bloom > 0.3 ? mix(warm, WHITE, 0.5) : hx('#9a9aa8'));
        }
        // the lamplighter: hat, coat, legs, pole
        const mx = Math.round(man), step = (t * 6 | 0) & 1, my = street - 1;
        const body = hx('#0a0a10');
        rect(g, mx - s, my - 7 * s, 2 * s, 4 * s, body); rect(g, mx - s, my - 9 * s, 2 * s, 2 * s, hx('#e0b090')); rect(g, mx - 1.5 * s, my - 10 * s, 3 * s, s, body); rect(g, mx - s, my - 12 * s, 2 * s, 2 * s, body);
        rect(g, mx - s + (step ? 0 : s), my - 3 * s, Math.max(1, s), 3 * s, body); rect(g, mx + (step ? 0 : -s), my - 3 * s, Math.max(1, s), 3 * s, body);
        line(g, mx + s, my - 6 * s, mx + 5 * s, my - 15 * s, hx('#5a3a1a')); put(g, mx + 5 * s, my - 15 * s, (t * 8 | 0) & 1 ? hx('#ffd27a') : hx('#ff8a2a'));
        if (weather === 'snow') for (let k = 0; k < 40; k++) put(g, (K.hash(k, 1, seed) * n + Math.sin(t + k) * 2) % n, (K.hash(k, 2, seed) * n + t * 3 * (0.5 + K.hash(k, 3))) % n, WHITE);
        if (weather === 'rain') for (let k = 0; k < 40; k++) { const x = (K.hash(k, 1, seed) * n + t * 6) % n, y = (K.hash(k, 2, seed) * n + t * 20) % n; put(g, x, y, hx('#8aa0c8')); put(g, x - 0.5, y - 1, hx('#5a6a8a')); }
      };
    },
  });

  add({
    name: 'Filament Bulbs', seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Click a bulb to switch it.',
    recipe: 'Clear bulbs hanging on cords at different heights, each with its own filament drawn in hot single cells: zigzag cages, coils, hairpins and loops in globes, pears and tubes. A slow wave of dimming runs along them. Click a bulb to switch it.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, ink = hx('#050404'), warm = R.pick([['#ff8a1a', '#ffd06a', '#fff4d0'], ['#ffb02a', '#ffe08a', '#ffffff'], ['#ff5a2a', '#ffa05a', '#ffe0c0']]).map(hx);
      const bgK = R.pick(['brick', 'wood', 'concrete', 'dark']), bgC = K.tones(hx({ brick: '#4a2620', wood: '#3a2618', concrete: '#3a3a40', dark: '#101014' }[bgK]));
      const SHAPES = { globe: v => Math.sin(Math.min(1, v * 1.05) * Math.PI) * 4.2 + (v < 0.1 ? 1.4 : 0), pear: v => v < 0.2 ? 1.6 : Math.sin((v - 0.2) / 0.8 * Math.PI) * 3.8 + 1.2 * (1 - v), tube: v => v < 0.12 ? 1.4 : 2.4, tear: v => v < 0.15 ? 1.4 : Math.pow(Math.sin((v - 0.1) / 0.9 * Math.PI * 0.85), 1.4) * 4 };
      const FIL = ['zig', 'coil', 'hair', 'cage', 'loop'];
      const m = R.int(2, 5), bulbs = Array.from({ length: m }, (_, k) => ({ x: n * (k + 0.5) / m, cord: R.range(0.1, 0.5) * n, h: R.range(9, 14) * s, shape: R.pick(Object.keys(SHAPES)), fil: R.pick(FIL), on: true, sc: s * R.range(0.9, 1.25) }));
      T(g, 'Glow', ['Amber', 'Gold', 'Ember'][['#ff8a1a', '#ffb02a', '#ff5a2a'].map(hx).indexOf(warm[0])]); T(g, 'Wall', CAP(bgK)); T(g, 'Bulbs', m); T(g, 'Filaments', [...new Set(bulbs.map(b => b.fil))].length > 1 ? 'Mixed' : { zig: 'Zigzag', coil: 'Coil', hair: 'Hairpin', cage: 'Cage', loop: 'Loop' }[bulbs[0].fil]);
      // new trait: how they hang
      const hang = T(g, 'Hang', alt(g, 'Staggered', [['Staggered', 3], ['In a Row', 1], ['Cluster', 1], ['Stairs', 1]]));
      if (hang === 'In a Row') for (const b of bulbs) b.cord = n * 0.3;
      if (hang === 'Stairs') bulbs.forEach((b, k) => { b.cord = n * (0.1 + 0.4 * k / Math.max(1, m - 1)); });
      if (hang === 'Cluster') bulbs.forEach((b, k) => { b.x = n / 2 + (b.x - n / 2) * 0.55; b.cord = n * (0.15 + 0.32 * ((k * 0.618) % 1)); });
      return (t) => {
        for (const tp of g.input.taps()) for (const b of bulbs) if (Math.abs(tp.x * n - b.x) < 5 * b.sc && tp.y * n > b.cord && tp.y * n < b.cord + b.h + 2 * s) b.on = !b.on;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = bgC[1];
          if (bgK === 'brick') c = (y % 4 === 3) || ((x + ((y >> 2) & 1) * 3) % 6 === 5) ? bgC[0] : bgC[1];
          else if (bgK === 'wood') c = x % 6 === 0 ? bgC[0] : K.hash(x, y >> 2, 3) < 0.1 ? bgC[2] : bgC[1];
          else if (bgK === 'concrete') c = K.hash(x, y, 4) < 0.08 ? bgC[2] : bgC[1];
          else c = bgC[0];
          d[y * n + x] = c;
        }
        for (const [k, b] of bulbs.entries()) {
          const lvl = b.on ? 0.55 + 0.45 * Math.sin(t * 0.8 - k * 0.7) : 0, top = b.cord, bot = top + b.h, prof = SHAPES[b.shape];
          if (lvl > 0.2) K.glow(g, b.x, top + b.h * 0.55, 8 * s * lvl, warm[1], 3, 0.32 * lvl);
          line(g, b.x, 0, b.x, top - 2 * s, ink); rect(g, b.x - s, top - 2 * s, 2 * s, 2 * s, hx('#8a7a5a'));
          // the glass: an outline with a tint and a glint
          for (let y = Math.round(top); y < bot; y++) {
            const v = (y - top) / b.h, r = prof(v) * b.sc / s * Math.max(1, s * 0.9);
            if (r < 0.6) continue;
            for (let x = Math.round(b.x - r); x < b.x + r; x++) { const i = y * n + x; if (x < 0 || x >= n) continue; const edgeC = x === Math.round(b.x - r) || x >= Math.round(b.x + r) - 1; d[i] = edgeC ? mix(hx('#d8c8a8'), warm[0], lvl * 0.4) : mix(d[i], mix(hx('#3a3020'), warm[0], lvl * 0.6), 0.45); }
            if (v > 0.2 && v < 0.6) put(g, b.x - r * 0.55, y, mix(WHITE, d[y * n + Math.round(b.x - r * 0.55)], 0.3));
          }
          // the filament, in hot single cells
          const fc = lvl > 0.2 ? (lvl > 0.75 ? warm[2] : warm[1]) : hx('#5a4a3a'), fy0 = top + b.h * 0.25, fy1 = top + b.h * 0.72, fx = b.x;
          line(g, fx - 1, top, fx - 1, fy0, hx('#8a7a5a')); line(g, fx + 1, top, fx + 1, fy0, hx('#8a7a5a'));
          if (b.fil === 'zig') for (let y = fy0; y < fy1; y++) put(g, fx + ((Math.round(y) & 1) ? 1 : -1), y, fc);
          else if (b.fil === 'coil') { for (let x = -2; x <= 2; x++) put(g, fx + x, fy1 - ((x + 3) & 1), fc); line(g, fx - 2, fy0, fx - 2, fy1, fc); }
          else if (b.fil === 'hair') { line(g, fx - 1, fy0, fx - 1, fy1, fc); line(g, fx + 1, fy0, fx + 1, fy1, fc); put(g, fx, fy1, fc); }
          else if (b.fil === 'cage') for (let k2 = -2; k2 <= 2; k2 += 2) line(g, fx + k2 * 0.6, fy0, fx + k2, fy1, fc);
          else K.ell(g, fx, (fy0 + fy1) / 2, 2, (fy1 - fy0) / 2, (x, y, nx, ny) => nx * nx + ny * ny > 0.45 ? fc : 0);
        }
      };
    },
  });
})();

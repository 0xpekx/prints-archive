// Daily issue: from collections-replacements/lab/public/js/p89-waterways.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Waterways: boats on quiet water, close up, as chunky pixel art: a gondola gliding down a narrow canal
// between pastel houses, a painted narrowboat chugging toward a lock, a little paddle steamer crossing a lake. Each is
// lit by one light (a summer sun, a golden or misty hour, lamps at dusk) and keeps moving: oars, wakes, smoke, wheels.
// Every scene is drawn with its boat heading right and mirrored whole when the boat heads left.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Waterways' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, line } = X, hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const sm = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
  const wrap = (v, m) => ((v % m) + m) % m;
  const ramp = a => a.map(hx);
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
  const mixAt = (g, x, y, c, a) => { if (a <= 0) return; if (a > 1) a = 1; x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = mix(g.d[i], c, a); } };
  const ring = (g, cx, cy, rx, ry, c, a) => {
    const steps = Math.max(8, Math.round((rx + ry) * 4));
    for (let k = 0; k < steps; k++) { const ang = k * TAU / steps; mixAt(g, cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, c, a); }
  };
  const GULL = [K.spr(['#...#', '.#.#.', '..#..']), K.spr(['.....', '##.##', '..#..'])];
  // a paint under the scene's light: [deep, shade, base, lit, bright], shadows toward the ambient, lights toward the key
  const lit5 = (c, key, amb) => [mix(c, amb, 0.62), mix(c, amb, 0.34), c, mix(c, key, 0.32), mix(c, key, 0.62)];
  // a local picture (w x h cells, 0 = empty) copied onto the frame at ox, oy with a 1-cell ink outline, rows below yMax cut
  const stamp = (g, L, w, h, ox, oy, ink, yMax = 1e9) => {
    const { n, d } = g, has = (q, r) => q >= 0 && r >= 0 && q < w && r < h && oy + r <= yMax && L[r * w + q] !== 0;
    if (ink) for (let r = -1; r <= h; r++) {
      const y = oy + r; if (y < 0 || y >= n || y > yMax) continue;
      for (let q = -1; q <= w; q++) { const x = ox + q; if (x < 0 || x >= n || has(q, r)) continue; if (has(q - 1, r) || has(q + 1, r) || has(q, r - 1) || has(q, r + 1)) d[y * n + x] = ink; }
    }
    for (let r = 0; r < h; r++) { const y = oy + r; if (y < 0 || y >= n || y > yMax) continue; for (let q = 0; q < w; q++) { const c = L[r * w + q], x = ox + q; if (c && x >= 0 && x < n) d[y * n + x] = c; } }
  };
  // that picture's reflection: the rows at or above the waterline wl, mirrored under it, tinted, fading, rippled
  const stampRefl = (g, L, w, h, ox, oy, wl, a0, t, tint, keep) => {
    const { n, d } = g;
    for (let r = 0; r < h; r++) {
      const y = oy + r; if (y > wl) continue;
      const yy = 2 * wl + 1 - y; if (yy < 0 || yy >= n) continue;
      const k = wl - y, a = a0 * Math.max(0, 1 - k / (h * 0.9)), sh = Math.round(Math.sin(yy * 1.9 + t * 2.1) * (0.3 + k * 0.1));
      for (let q = 0; q < w; q++) { const c = L[r * w + q]; if (!c) continue; const x = ox + q + sh; if (x < 0 || x >= n) continue; const i = yy * n + x; d[i] = keep && keep(c) ? mix(d[i], c, 0.75) : mix(d[i], mix(c, tint, 0.4), a); }
    }
  };
  // everything above the line wl reflected in the water below it, mixed into the water colour; each row slides a
  // little with the ripples (wob cells, more toward us), so the reflection breaks into clean horizontal streaks
  const mirror = (g, wl, a0, t, waterAt, wob, seed) => {
    const { n, d } = g;
    for (let y = wl; y < n; y++) {
      const sy = 2 * wl - 1 - y, v = (y - wl) / (n - wl), wc = waterAt(y), a = a0 * (1 - v * 0.3);
      const o = Math.round(Math.sin(y * 1.7 + t * 1.25 + seed) * wob * (0.35 + v) + (K.hash(y, Math.floor(t * 1.5), seed) < 0.18 ? 1 : 0));
      for (let x = 0; x < n; x++) d[y * n + x] = sy >= 0 ? mix(wc, d[sy * n + cl(x + o, 0, n - 1)], a) : wc;
    }
  };
  // dashes of light on every other row of water that slide by as the boat goes (spd cells a second, more toward us)
  const sheen = (g, wl, t, spd, a, col, seed) => {
    const { n, d } = g;
    for (let y = wl + 2; y < n; y += 2) {
      const v = (y - wl) / (n - wl), L = Math.round(3 + v * 5), sh = -t * spd * (0.4 + v * 1.6), k0 = Math.floor(-sh / L) - 1;
      for (let k = k0; k * L + sh < n; k++) if (K.hash(k, y, seed) < 0.06 + v * 0.07) { const xa = Math.round(k * L + sh); for (let x = Math.max(0, xa); x < Math.min(n, xa + L - 1); x++) d[y * n + x] = mix(d[y * n + x], col, a); }
    }
  };
  // a puff of smoke or steam: lit on its top, shaded under, mixed in by a
  const puff = (g, x, y, r, C2, a) => K.ell(g, x, y, r, r * 0.85, (px, py, nx, ny) => mix(g.d[py * g.n + px], ny < -0.05 && nx < 0.4 ? C2[1] : C2[0], a));
  // soft clouds with flat bases, three tones (shade, base, lit)
  const cloud = (g, cx, cy, w, C3, maxY) => {
    const part = (ox, oy, rx, ry) => K.ell(g, cx + ox, cy + oy, rx, ry, (x2, y2, nx, ny) => (y2 >= maxY || y2 > cy + w * 0.2 ? 0 : ny > 0.35 ? C3[0] : ny > -0.3 ? C3[1] : C3[2]));
    part(0, 0, w * 0.5, w * 0.3); part(-w * 0.45, w * 0.1, w * 0.36, w * 0.2); part(w * 0.45, w * 0.1, w * 0.32, w * 0.2);
  };
  // the whole frame mirrored left to right (for a boat heading left)
  const flipRows = g => { const { n, d } = g; for (let y = 0; y < n; y++) { const o = y * n; for (let a = 0, b = n - 1; a < b; a++, b--) { const v = d[o + a]; d[o + a] = d[o + b]; d[o + b] = v; } } };
  const SKIN = ['#c88a66', '#a86c4c', '#d8a07c', '#8a5a3e'];
  // a music note (for a song) and its cells
  const NOTE = K.spr(['..##', '..#.', '..#.', '###.', '##..']);

  // ---------------------------------------------------------------- Gondola
  const GO_TIME = {
    Day: { sky: ramp(['#4688d4', '#60a0e0', '#84bae6', '#b0d2ec']), key: hx('#fff0cc'), amb: hx('#2e3d6a'), water: ramp(['#3c8888', '#337c80', '#2c7078', '#26646e', '#205864']), lit: 0.24, shade: 0.36, refl: 0.52 },
    Golden: { sky: ramp(['#5c6cb4', '#907eb0', '#cc9898', '#f2be90']), key: hx('#ffc47c'), amb: hx('#382e5c'), water: ramp(['#58827e', '#4c7476', '#426870', '#385c68', '#305060']), lit: 0.36, shade: 0.44, refl: 0.56 },
    Evening: { sky: ramp(['#141840', '#1d2252', '#2b2d64', '#3d3872', '#52447c']), key: hx('#ffc26c'), amb: hx('#121738'), water: ramp(['#24304c', '#1e2a46', '#1a243e', '#162038', '#121b32']), lit: 0, shade: 0.56, refl: 0.58, lamp: ramp(['#d87c38', '#ffc062', '#ffe6a4', '#fff8e2']) },
    Moonlight: { sky: ramp(['#0c132a', '#131e3d', '#1c2b50', '#283b64']), key: hx('#d2e4f8'), amb: hx('#0d152c'), water: ramp(['#1c2e4a', '#172842', '#14223a', '#111e34', '#0e192d']), lit: 0.14, shade: 0.48, refl: 0.56, lamp: ramp(['#d87038', '#ffae54', '#ffe09c', '#fff4d8']) },
    'Misty Dawn': { sky: ramp(['#889ec0', '#aab4ca', '#cec4ca', '#ead0c4', '#f6e0cc']), key: hx('#ffe4bc'), amb: hx('#4e5878'), water: ramp(['#96aaae', '#829aa2', '#728c98', '#64808e', '#587484']), lit: 0.26, shade: 0.28, refl: 0.42, mist: hx('#e6dad0') },
  };
  const GO_HOUSES = {
    Pastel: ['#eaa890', '#f0d08c', '#ecc6bc', '#c4d6c0', '#f2e2c8', '#e29c7c'],
    Ochre: ['#e8b468', '#d8885a', '#f0d098', '#c87456', '#ecc48c', '#d8a070'],
    Rose: ['#eab0b0', '#f2c8a8', '#d898a2', '#f4dcd0', '#e8a088', '#d4b4c8'],
  };
  const GO_FLOWERS = { Geraniums: ['#e8383a', '#f2747c'], Petunias: ['#d0449c', '#9a52c8'], Daisies: ['#f6f2e4', '#f4c838'] };
  const GONDOLIER = K.spr([
    '..yyy..',
    '..rrr..',
    '.YYYYYY',
    '..hss..',
    '..hses.',
    '...ss..',
    '..WWWW.',
    '..SSSS.',
    '..WWWW.',
    '..SSSS.',
    '..WWW..',
    '..ppp..',
    '..ppp..',
    '..p.p..',
    '..k.kk.',
  ]);
  const RIDER_A = K.spr(['.HHH.', 'HHHHH', '.ssh.', '.esh.', '.ss..', 'cccc.', 'cccc.']);
  const RIDER_B = K.spr(['.hhh.', '.ssh.', '.esh.', '.ss..', 'CCCC.', 'CCCC.']);
  const GONDOLA_DOG = K.spr(['...bb', '..bbe', '.bbbn', 'bbbb.', 'bBBb.']);
  const SONG_NOTES = [67, 72, 76, 74, 72, 71, 72];

  // Shared gondola hull & gondolier builder for both Standard and Legendary renderers
  function buildGondolaHull(GW, GH, lr, q0, Lg, pal, company, seed, R) {
    const Hs = new Uint32Array(GW * GH), lp = (q, r, c) => { if (q >= 0 && r >= 0 && q < GW && r < GH) Hs[r * GW + q] = c; };
    const gunAt = u => lr - 2 - Math.round(4 * Math.max(0, (0.14 - u) / 0.14) ** 1.6) - Math.round(6 * Math.max(0, (u - 0.78) / 0.22) ** 1.8);
    const botAt = u => lr - Math.round(3 * Math.max(0, (0.14 - u) / 0.14) ** 1.1) - Math.round(5 * Math.max(0, (u - 0.78) / 0.22) ** 1.1);
    const { HB, gold, silver, red, wood, ink, lampOn, lampC, vesselStyle } = pal;
    for (let q = 0; q < Lg; q++) {
      const u = q / (Lg - 1), top = gunAt(u), bot = Math.max(top + 1, botAt(u));
      for (let y = top; y <= bot; y++) {
        lp(q0 + q, y, y === top ? HB[4] : y === top + 1 && u > 0.18 && u < 0.8 ? gold[3] : y === bot ? HB[0] : (y === top + 2 && K.hash(q >> 2, 3, seed) < 0.5) ? HB[2] : HB[1]);
      }
    }
    // Stern curl & sleeker bow comb (ferro)
    const sT = gunAt(0);
    lp(q0 - 1, sT - 1, HB[3]); lp(q0 - 1, sT - 2, HB[4]); lp(q0 - 2, sT - 2, HB[2]);
    if (vesselStyle === 'Solar Barque') {
      lp(q0 - 2, sT - 3, gold[3]); lp(q0 - 1, sT - 4, gold[4]);
    }
    const qb = q0 + Lg - 1, bT = gunAt(1);
    for (let y = bT - 4; y < bT; y++) { lp(qb, y, silver[2]); lp(qb + 1, y, silver[4]); }
    lp(qb, bT - 5, silver[4]); lp(qb + 1, bT - 5, silver[4]); lp(qb + 2, bT - 4, silver[3]);
    lp(qb - 1, bT - 1, silver[1]);
    lp(qb + 2, bT - 3, silver[4]); lp(qb + 2, bT - 1, silver[3]);
    if (vesselStyle === 'Solar Barque') { lp(qb + 1, bT - 6, gold[4]); lp(qb, bT - 6, gold[3]); }
    // Seat / company
    const qs = q0 + 13, gm = gunAt(0.5);
    if (company === 'Canopy') {
      // Classic arched felze cabin over midship
      for (let q = 0; q < 11; q++) {
        const arch = q === 0 || q === 10 ? 4 : q === 1 || q === 9 ? 6 : 7;
        for (let r = 1; r <= arch; r++) {
          const edge = r === arch || q === 0 || q === 10;
          lp(qs + q, gm - r, edge ? (r === arch ? HB[4] : HB[2]) : (r === arch - 1 ? gold[3] : HB[1]));
        }
      }
      // Small arched window inside canopy
      for (let r = 2; r <= 4; r++) for (let q = 4; q <= 6; q++) {
        lp(qs + q, gm - r, lampOn && lampC ? (r === 4 ? lampC[2] : lampC[1]) : (r === 4 ? red[3] : red[1]));
      }
      lp(qs + 5, gm - 7, gold[4]);
    } else {
      for (let r = 1; r <= 3; r++) { lp(qs, gm - r, red[r === 3 ? 3 : 2]); lp(qs + 1, gm - r, red[r === 3 ? 4 : 3]); }
      lp(qs, gm - 4, gold[3]); lp(qs + 1, gm - 4, gold[4]);
      if (company === 'Couple' || company === 'Solo' || company === 'Musician') {
        const coatA = pal.coatA, coatB = pal.coatB, skinA = pal.skinA, skinB = pal.skinB, hatA = pal.hatA, hairB = pal.hairB;
        K.blit({ n: GW, d: Hs }, RIDER_A, qs + 2, gm - 7, { H: hatA[3], h: hatA[1], s: skinA, e: ink, c: coatA[2] });
        if (company === 'Couple') K.blit({ n: GW, d: Hs }, RIDER_B, qs + 7, gm - 6, { h: hairB, s: skinB, e: ink, C: coatB[2] });
        if (company === 'Solo') {
          // Silk parasol angled over rider
          for (let y = gm - 11; y <= gm - 5; y++) lp(qs + 7, y, wood[2]);
          for (let q = 2; q <= 12; q++) {
            const dy = Math.abs(q - 7) > 3 ? 1 : 0;
            lp(qs + q, gm - 11 + dy, (q & 1) ? red[4] : gold[4]);
            if (Math.abs(q - 7) <= 3) lp(qs + q, gm - 12, red[3]);
          }
        }
        if (company === 'Musician') {
          // Mandolin held forward
          lp(qs + 7, gm - 4, wood[3]); lp(qs + 8, gm - 4, wood[4]); lp(qs + 7, gm - 3, wood[2]); lp(qs + 8, gm - 3, wood[3]);
          lp(qs + 9, gm - 5, wood[4]); lp(qs + 10, gm - 6, wood[3]);
        }
      } else if (company === 'Dog & Basket') {
        K.blit({ n: GW, d: Hs }, GONDOLA_DOG, qs + 3, gm - 5, { b: wood[3], B: pal.cream || silver[4], e: ink, n: ink });
        // Wicker basket of flowers ahead of dog
        for (let q = 8; q <= 10; q++) { lp(qs + q, gm - 1, wood[2]); lp(qs + q, gm - 2, wood[3]); }
        lp(qs + 8, gm - 3, red[4]); lp(qs + 9, gm - 3, gold[4]); lp(qs + 10, gm - 3, red[3]);
      } else {
        // Empty seat with floral cushion
        lp(qs + 3, gm - 1, red[3]); lp(qs + 4, gm - 1, red[4]); lp(qs + 5, gm - 1, red[3]);
        lp(qs + 4, gm - 2, gold[4]);
      }
    }
    // Oarlock (forcola)
    const qf = q0 + 7, fT = gunAt(qf / Lg - q0 / Lg);
    for (let y = fT - 3; y < fT; y++) lp(qf, y, wood[y === fT - 3 ? 3 : 2]);
    lp(qf + 1, fT - 3, wood[3]);
    if (lampOn) { const ql = q0 + 26, lT = gunAt(26 / (Lg - 1)); for (let y = lT - 4; y < lT; y++) lp(ql, y, gold[2]); }
    return { Hs, gunAt, qf, fT };
  }

  function makeGondolaLeg(leg, g) {
    const { n, d } = g, R = leg.R, seed = R.int(1, 999);
    const GW = 38, GH = 24, lr = 21, q0 = 2, Lg = 33;
    const flip = R.bool(0.5);
    const wl0 = R.int(19, 22), gwl = R.int(32, 35);
    const ox0 = Math.round(n * R.range(0.45, 0.56)) - Math.round(GW / 2), oy = gwl - lr;
    const qg = q0 + 2;
    const Wk = new Uint32Array(GW * GH), WL = { n: GW, d: Wk };
    const tapsQ = [];
    let songT = -99, lastT = 0, evId = 0, steerX = 0, oarPhase = 0;
    const petals = [];

    if (leg.id === 0) {
      // ---------------- Legendary 0: Neon Skycanal (Futuristic · Cyber-Metropolis Rooftop)
      const craftK = wpick(R, [['Maglev Skiff', 1], ['Holo Canopy', 1], ['Pulse Runner', 1]]);
      const skyK = wpick(R, [['Megatowers', 1], ['Skybridge', 1], ['Orbital Ring', 1]]);
      const distK = wpick(R, [['Cyber Magenta', 1], ['Solar Tokyo', 1], ['Orbital Cyan', 1], ['Hyper Violet', 1]]);
      T(g, 'Edition', 'Legendary · ' + leg.name);
      T(g, 'District', distK); T(g, 'Skyline', skyK); T(g, 'Craft', craftK);

      const CP = {
        'Cyber Magenta': {
          sky: ramp(['#040614', '#080c24', '#101438', '#1a1a4c', '#2a2060']),
          bldg: ramp(['#080b1a', '#10162c', '#18203e', '#263054', '#404e7a']),
          neonA: ramp(['#6e1448', '#b82274', '#f43ea0', '#ff8ad0', '#ffe4f6']),
          neonB: ramp(['#104e6e', '#1c8ab4', '#30d4f8', '#8cf0ff', '#e4fcff']),
          water: ramp(['#0a1026', '#080c20', '#060918', '#040612']),
        },
        'Solar Tokyo': {
          sky: ramp(['#060816', '#0c1026', '#161b3a', '#24254c', '#3a2e5a']),
          bldg: ramp(['#0a0c1c', '#14182e', '#1e2440', '#303858', '#4e587c']),
          neonA: ramp(['#783210', '#c45a18', '#ff9628', '#ffd068', '#fff4cc']),
          neonB: ramp(['#70182c', '#b82848', '#f84c6c', '#ff96a8', '#ffe6ec']),
          water: ramp(['#0c1224', '#090e1e', '#070a18', '#050812']),
        },
        'Orbital Cyan': {
          sky: ramp(['#040916', '#071228', '#0c1e3c', '#142d52', '#1e406a']),
          bldg: ramp(['#070e1e', '#0e1a32', '#172848', '#243c64', '#3e5e8c']),
          neonA: ramp(['#0e566e', '#1c96b8', '#30def8', '#90f4ff', '#e8feff']),
          neonB: ramp(['#742258', '#c03486', '#ff54b0', '#ff9cd4', '#ffe8f6']),
          water: ramp(['#08152a', '#061022', '#050c1a', '#040814']),
        },
        'Hyper Violet': {
          sky: ramp(['#070516', '#100a28', '#1b1140', '#2a1a5a', '#3e2474']),
          bldg: ramp(['#0a081c', '#141030', '#201a46', '#322864', '#50428c']),
          neonA: ramp(['#481c82', '#8234d4', '#bc5eff', '#e0a8ff', '#f8ecff']),
          neonB: ramp(['#883c10', '#d86e1c', '#ffaa34', '#ffdc7c', '#fff6d0']),
          water: ramp(['#100b28', '#0c0820', '#090618', '#060412']),
        },
      }[distK];

      const inkC = CP.sky[0];
      const bg = new Uint32Array(n * n), G0 = { n, d: bg };
      K.bands(G0, 0, wl0, CP.sky);
      // Low neon city glow rising from horizon
      for (let y = wl0 - 6; y < wl0; y++) {
        const a = (y - (wl0 - 7)) / 7 * 0.28;
        for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], CP.neonA[2], a);
      }
      if (skyK === 'Orbital Ring') {
        // Luminous curved orbital ring & twin sky-elevator beams piercing into space
        const elX = R.int(12, 27);
        for (let y = 0; y < wl0; y++) {
          bg[y * n + elX] = mix(bg[y * n + elX], CP.neonA[4], 0.65);
          if (elX + 1 < n) bg[y * n + elX + 1] = mix(bg[y * n + elX + 1], CP.neonA[2], 0.28);
        }
        for (let x = 0; x < n; x++) {
          const ry = Math.round(5 + Math.sin((x - 3) * 0.088) * 3.8);
          if (ry >= 0 && ry < wl0 - 2) {
            bg[ry * n + x] = mix(bg[ry * n + x], CP.neonB[4], 0.8);
            if (ry + 1 < wl0) bg[(ry + 1) * n + x] = mix(bg[(ry + 1) * n + x], CP.neonA[2], 0.4);
          }
        }
      }

      // Scrolling cyber-metropolis rooftop skyline strip (SW = n * 3)
      const SW = n * 3, strip = new Uint32Array(SW * wl0);
      const sp = (x, y, c) => { if (y >= 0 && y < wl0) strip[y * SW + wrap(x, SW)] = c; };
      const billboards = [], beacons = [];
      // Far atmospheric megastructure silhouettes
      for (let x = 0; x < SW;) {
        const w = R.int(5, 9), top = R.int(2, 8);
        for (let y = top; y < wl0; y++) for (let q = 0; q < w; q++) {
          sp(x + q, y, q === 0 ? CP.bldg[2] : CP.bldg[1]);
          if (q === 2 && y > top + 1 && (y % 3 === 0) && K.hash(x, y, seed) < 0.4) sp(x + q, y, CP.bldg[4]);
        }
        if (R.bool(0.55)) {
          const ax = x + (w >> 1);
          for (let y = Math.max(0, top - 3); y < top; y++) sp(ax, y, CP.bldg[3]);
          beacons.push([ax, Math.max(0, top - 3)]);
        }
        x += w + R.int(1, 3);
      }
      // Near towering neon-lit arcologies or sweeping arched skybridge
      if (skyK === 'Skybridge') {
        for (let b = 0; b < 3; b++) {
          const bx = b * 40;
          // Sleek stepped twin cyber-pylons
          for (const px of [bx + 2, bx + 31]) {
            for (let y = 2; y < wl0; y++) for (let q = 0; q < 5; q++) {
              const step = y < 5 && (q === 0 || q === 4);
              if (step) continue;
              sp(px + q, y, q === 0 ? CP.bldg[3] : q === 4 ? CP.bldg[0] : CP.bldg[1]);
              if (q === 2 && (y % 2 === 1) && y > 4) sp(px + q, y, (b & 1) ? CP.neonB[3] : CP.neonA[3]);
            }
            sp(px + 2, 1, CP.neonA[4]); beacons.push([px + 2, 1]);
          }
          // Sweeping arched high-altitude maglev skyway with glowing underside beam
          for (let q = 0; q < 40; q++) {
            const u = (q - 20) / 18;
            const by = Math.round(wl0 - 10 + u * u * 2.5);
            sp(bx + q, by, CP.bldg[4]);
            sp(bx + q, by + 1, CP.bldg[0]);
            sp(bx + q, by + 2, (q % 3 === 0) ? CP.neonB[4] : CP.neonA[3]);
          }
          billboards.push({ x: bx + 16, y: wl0 - 15, w: 7, h: 4, alt: (b & 1) === 1 });
        }
      } else {
        for (let x = 0; x < SW;) {
          const w = R.int(7, 12), top = skyK === 'Orbital Ring' ? R.int(8, 13) : R.int(3, 10);
          const neonSide = R.bool(0.75), useB = R.bool(0.48), NR = useB ? CP.neonB : CP.neonA;
          for (let y = top; y < wl0; y++) for (let q = 0; q < w; q++) {
            const spire = y < top + 2 && (q === 0 || q === w - 1);
            if (spire) continue;
            let c = q === 0 ? CP.bldg[3] : q === w - 1 ? CP.bldg[0] : CP.bldg[1];
            if (y === top) c = CP.bldg[4];
            else if (neonSide && q === 1 && y > top + 2 && y < wl0 - 1) c = NR[3];
            else if (q > 1 && q < w - 1 && (y - top) % 2 === 1 && (q & 1) === 0 && K.hash(x + q, y, seed) < 0.45) {
              c = K.hash(x + q, y + 7, seed) < 0.28 ? NR[4] : CP.bldg[4];
            }
            sp(x + q, y, c);
          }
          if (w >= 8 && R.bool(0.65)) billboards.push({ x: x + 2, y: top + 3, w: Math.min(5, w - 4), h: 4, alt: !useB });
          if (R.bool(0.55)) { sp(x + (w >> 1), Math.max(0, top - 2), NR[4]); beacons.push([x + (w >> 1), Math.max(0, top - 2)]); }
          x += w + R.int(2, 4);
        }
      }

      // Hover-traffic lanes zipping through the megacity canyon (crisp glowing streaks!)
      const traffic = Array.from({ length: 8 }, (_, i) => ({
        x: R.range(0, n), y: 3 + (i % 4) * 3 + R.int(0, 1),
        spd: (i & 1 ? 1 : -1) * R.range(7.0, 14.5),
        alt: (i & 1) === 1,
      }));

      // Sleek dark obsidian-titanium cyber-gondola with razor neon trim (high value contrast!)
      const HB = ramp(['#080c18', '#10182c', '#1c2642', '#32446a', '#7c98c8']);
      const pal = {
        HB, gold: CP.neonA, silver: CP.neonB,
        red: CP.neonA, wood: CP.bldg, ink: inkC, lampOn: true, lampC: CP.neonB,
        coatA: CP.neonA, coatB: CP.bldg, skinA: CP.neonB[3], skinB: CP.neonA[3], hatA: CP.bldg, hairB: CP.neonA[2],
      };
      const company = craftK === 'Holo Canopy' ? 'Canopy' : craftK === 'Pulse Runner' ? 'Empty' : 'Solo';
      const { Hs, gunAt, qf, fT } = buildGondolaHull(GW, GH, lr, q0, Lg, pal, company, seed, R);
      // Crisp neon repulsor nodes along lower hull + plasma bow prongs on Pulse Runner
      for (let q = 4; q < Lg - 4; q += 4) {
        const u = q / (Lg - 1), y = Math.min(lr, gunAt(u) + 2);
        Hs[y * GW + (q0 + q)] = CP.neonB[4];
      }
      if (craftK === 'Pulse Runner') {
        const qb = q0 + Lg - 1, bT = gunAt(1);
        Hs[(bT - 5) * GW + qb + 2] = CP.neonA[4]; Hs[(bT - 4) * GW + qb + 2] = CP.neonA[3];
        Hs[(bT - 3) * GW + qb + 3] = CP.neonB[4];
      }
      const gT = gunAt(2 / (Lg - 1));
      const GC = { y: CP.bldg[4], Y: CP.neonB[4], r: CP.neonA[3], h: CP.bldg[1], s: CP.bldg[3], e: CP.neonB[4], W: CP.bldg[2], S: CP.neonA[3], p: CP.bldg[1], k: inkC };
      const waterAt = y => CP.water[Math.min(3, Math.floor((y - wl0) / (n - wl0) * 4))];
      const rainSp = Array.from({ length: 16 }, (_, i) => ({ x: R.range(0, n), y: R.range(0, n), spd: R.range(16, 24), ph: i * 1.1 }));

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          songT = t; evId++;
          tapsQ.push({ x: tx, y: ty, t0: t }); if (tapsQ.length > 5) tapsQ.shift();
          for (let k = 0; k < 6; k++) petals.push({ x: tx, y: ty, vx: (K.hash(evId, k, 1) - 0.5) * 9, vy: -3.5 - K.hash(evId, k, 2) * 3.5, t0: t, c: k & 1 ? CP.neonA[4] : CP.neonB[4] });
          if (petals.length > 20) petals.splice(0, petals.length - 20);
        }
        if (g.sound && t - songT < 3) for (let k = 0; k < SONG_NOTES.length; k++) { const tk = songT + k * 0.34; if (lastT < tk && t >= tk) g.sound.note(SONG_NOTES[k] + 2, { dur: 0.28, vel: 0.26, wave: 'sawtooth', cutoff: 1800 }); }
        const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
        lastT = t;
        let dragBoost = 1;
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        if (dragging) { steerX += (cl((mx - n * 0.5) * 0.34, -5.5, 5.5) - steerX) * 0.25; dragBoost = mx >= n * 0.4 ? 2.0 : -0.6; }
        else steerX *= 0.9;
        oarPhase = wrap(oarPhase + dt * 0.29 * dragBoost, 1);

        d.set(bg);
        const sOff = Math.floor(t * (0.75 + (dragging ? 0.65 : 0)));
        for (let y = 0; y < wl0; y++) {
          const row = y * SW;
          for (let x = 0; x < n; x++) { const c = strip[row + wrap(x + sOff, SW)]; if (c) d[y * n + x] = c; }
        }
        // Crisp framed holographic neon signs with glowing glyph bars
        for (const bb of billboards) {
          const sx = wrap(bb.x - sOff, SW);
          if (sx < n + 4 || sx > SW - bb.w) {
            const x0 = sx > SW - bb.w ? sx - SW : sx;
            const NR = bb.alt ? CP.neonB : CP.neonA;
            const pulse = 0.78 + 0.22 * Math.sin(t * 4.5 + bb.x);
            for (let r = 0; r < bb.h; r++) for (let q = 0; q < bb.w; q++) {
              const bx = x0 + q, by = bb.y + r;
              if (bx >= 0 && bx < n && by >= 0 && by < wl0) {
                const frame = r === 0 || r === bb.h - 1 || q === 0 || q === bb.w - 1;
                const bar = !frame && ((r === 1 && q < bb.w - 1) || (r === 2 && q > 1));
                d[by * n + bx] = frame ? NR[2] : bar ? mix(CP.bldg[0], NR[4], pulse) : CP.bldg[0];
              }
            }
          }
        }
        const blink = Math.sin(t * 5.2) > 0.2;
        if (blink) for (const [bx, by] of beacons) {
          const sx = wrap(bx - sOff, SW);
          if (sx < n && by >= 0 && by < wl0) put(g, sx, by, CP.neonA[4]);
        }
        // Zipping tiny hover-traffic light trails across the skyline!
        for (const tr of traffic) {
          const hx0 = wrap(tr.x + t * tr.spd, n + 10) - 5;
          const dir = tr.spd > 0 ? 1 : -1;
          const NR = tr.alt ? CP.neonB : CP.neonA;
          if (tr.y < wl0 - 1) {
            put(g, Math.round(hx0), tr.y, NR[4]);
            for (let k = 1; k <= 5; k++) mixAt(g, hx0 - dir * k, tr.y, NR[3], 0.9 - k * 0.16);
          }
        }

        // Rain-slick wet rooftop canal mirror reflection + shimmering neon sheen
        mirror(g, wl0, 0.65, t, waterAt, 1.1, seed);
        sheen(g, wl0, t, 1.0 * Math.abs(dragBoost), 0.3, CP.neonB[3], seed);
        sheen(g, wl0 + 1, t, 0.75, 0.24, CP.neonA[3], seed + 17);

        const ox = Math.round(ox0 + steerX);
        // Glowing neon maglev thruster wake + under-hull repulsor sheen
        const wLen = dragging && dragBoost > 1 ? 26 : 19;
        for (let k = 1; k < wLen; k++) {
          const wx = ox + q0 - k; if (wx < 0) break;
          const fade = 1 - k / wLen, spW = k * 0.17;
          mixAt(g, wx, gwl + 1, CP.neonB[4], 0.92 * fade);
          mixAt(g, wx, gwl + 1 + spW, CP.neonA[3], 0.72 * fade);
          mixAt(g, wx, gwl - spW * 0.35, CP.neonB[3], 0.5 * fade);
        }
        for (let q = 3; q < Lg - 3; q++) mixAt(g, ox + q0 + q, gwl + 1, CP.neonB[3], 0.45);

        // Cyber-gondola & glowing energy oar
        Wk.set(Hs);
        const ph = oarPhase, push = ph < 0.62 ? sm(ph / 0.62) : 1 - sm((ph - 0.62) / 0.38), lean = push > 0.5 ? 1 : 0;
        K.blit(WL, GONDOLIER, qg - 2, gT - 15, (ch, q, r) => (r < 11 && lean && ch ? 0 : GC[String.fromCharCode(ch)]));
        if (lean) K.blit(WL, GONDOLIER, qg - 1, gT - 15, (ch, q, r) => (r < 11 ? GC[String.fromCharCode(ch)] : 0));
        const hX = qg + 3 + lean + Math.round(push * 2), hY = gT - 7;
        const bX = qf + 7 - Math.round(push * 4), bY = lr + (ph < 0.62 ? 1 : 0);
        line(WL, hX, hY, bX, bY, (x, y) => { if (y <= lr) put(WL, x, y, y > lr - 4 ? CP.neonB[4] : CP.neonB[3]); });
        line(WL, qg + 2 + lean, gT - 9, hX, hY, (x, y) => put(WL, x, y, CP.bldg[4]));
        stampRefl(g, Wk, GW, GH, ox, oy, gwl, 0.52, t, CP.water[1], c => c === CP.neonA[3] || c === CP.neonA[4] || c === CP.neonB[3] || c === CP.neonB[4]);
        stamp(g, Wk, GW, GH, ox, oy, inkC, gwl);

        // Radiant holographic bow lantern core
        const qlx = ox + q0 + 26, ly = oy + gunAt(26 / (Lg - 1)) - 6;
        K.glow(g, qlx + 0.5, ly + 0.5, 6, CP.neonB[2], 3, 0.5);
        put(g, qlx, ly, CP.neonB[4]); put(g, qlx + 1, ly, CP.neonB[3]); put(g, qlx, ly + 1, CP.neonA[3]);

        // Crisp slanted cyber-rain & wet splash rings
        for (const rn of rainSp) {
          const rx = wrap(rn.x - t * 6.5, n), ry = wrap(rn.y + t * rn.spd, n);
          mixAt(g, rx, ry, CP.neonB[4], 0.52);
          mixAt(g, rx + 1, ry - 1, CP.neonB[3], 0.25);
        }
        for (let k = 0; k < 3; k++) {
          const a = frac(t * 1.15 + k * 0.33);
          const sx = 3 + Math.floor(K.hash(k, Math.floor(t * 1.15 + k * 0.33), seed) * (n - 6));
          const sy = wl0 + 2 + Math.floor(K.hash(k + 5, Math.floor(t * 1.15), seed) * (n - wl0 - 4));
          ring(g, sx, sy, 0.7 + a * 2.5, 0.35 + a * 0.9, k & 1 ? CP.neonA[3] : CP.neonB[3], 0.65 * (1 - a));
        }

        // Tap neon shockwave ripples, rising holo-sparks, drag thruster reticle & notes
        for (const rp of tapsQ) {
          const a = (t - rp.t0) / 1.3; if (a < 0 || a > 1) continue;
          ring(g, rp.x, rp.y, 1.5 + a * 7.5, 1 + a * 3.5, CP.neonA[4], 0.92 * (1 - a));
          ring(g, rp.x, rp.y, 0.8 + a * 4.5, 0.6 + a * 2.1, CP.neonB[4], 0.75 * (1 - a));
        }
        for (const pt of petals) {
          const a = (t - pt.t0) / 1.8; if (a < 0 || a > 1) continue;
          put(g, Math.round(pt.x + pt.vx * a), Math.round(pt.y + pt.vy * a + a * a * 7), pt.c);
        }
        if (dragging) {
          K.glow(g, mx, my, 5, CP.neonA[2], 3, 0.5);
          ring(g, mx, my, 2.8, 1.5, CP.neonB[4], 0.88);
          put(g, Math.round(mx), Math.round(my), CP.neonA[4]);
        }
        if (t - songT < 3.4) for (let k = 0; k < 4; k++) {
          const a = (t - songT - k * 0.36) / 2.0; if (a < 0 || a > 1) continue;
          K.blit(g, NOTE, ox + qg + 4 + k * 2 + Math.sin(a * 6 + k) * 1.5, oy + gT - 17 - a * 11, { '#': k & 1 ? CP.neonA[4] : CP.neonB[4] });
        }
        if (flip) flipRows(g);
      };
    }

    if (leg.id === 1) {
      // ---------------- Legendary 1: Hardlight Skiff (Tron-like · Hard-Light Energy Construct)
      const specK = wpick(R, [['Cyan Magenta', 1], ['Volt Gold', 1], ['Ultraviolet', 1]]);
      const gridK = wpick(R, [['Horizon Mesh', 1], ['Circuit Canyon', 1], ['Prism Spires', 1]]);
      const conK = wpick(R, [['Solid Prism', 1], ['Circuit Wire', 1], ['Dual Beam', 1]]);
      T(g, 'Edition', 'Legendary · ' + leg.name);
      T(g, 'Spectrum', specK); T(g, 'Grid', gridK); T(g, 'Construct', conK);

      const TP = {
        'Cyan Magenta': {
          void: ramp(['#040614', '#070a20', '#0c102e', '#141840']),
          pri: ramp(['#0a4864', '#1492b8', '#22dcff', '#8cf4ff', '#ecfeff']),
          sec: ramp(['#601048', '#b02080', '#f63eb8', '#ff92dc', '#ffe8f8']),
        },
        'Volt Gold': {
          void: ramp(['#050712', '#090c1e', '#10142c', '#1a1e3e']),
          pri: ramp(['#74380c', '#c66c18', '#ffae24', '#ffe078', '#fff8d8']),
          sec: ramp(['#0c5268', '#1896b8', '#2ae0ff', '#92f6ff', '#ecfeff']),
        },
        Ultraviolet: {
          void: ramp(['#060416', '#0b0824', '#130e36', '#1e164c']),
          pri: ramp(['#42187a', '#7c32d0', '#b45cff', '#dda8ff', '#f8ecff']),
          sec: ramp(['#0c5658', '#189c98', '#2ef0dc', '#96fff2', '#e8fffc']),
        },
      }[specK];

      const void0 = TP.void[0];
      // Precompute obsidian-indigo void backdrop + horizon energy glow + perspective depth LUT
      const bg = new Uint32Array(n * n), G0 = { n, d: bg };
      K.bands(G0, 0, wl0, TP.void);
      for (let y = wl0 - 4; y < wl0; y++) {
        const a = (y - (wl0 - 5)) / 5 * 0.34;
        for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], TP.sec[2], a);
      }
      for (let x = 0; x < n; x++) bg[wl0 * n + x] = TP.pri[3];
      for (let y = 2; y < wl0 - 3; y += 4) for (let x = 2; x < n; x += 5) bg[y * n + x] = mix(bg[y * n + x], TP.pri[1], 0.35);

      const SW = n * 3, strip = new Uint32Array(SW * wl0);
      const sp = (x, y, c) => { if (y >= 0 && y < wl0) strip[y * SW + wrap(x, SW)] = c; };
      if (gridK === 'Prism Spires') {
        // Towering geometric wireframe pyramids & floating holo-diamonds
        for (let b = 0; b < 4; b++) {
          const cx = b * 30 + 14, h = 11 + (b & 1) * 4, hw = 8 + (b & 1) * 2;
          const PR = (b & 1) ? TP.sec : TP.pri;
          for (let r = 0; r < h; r++) {
            const y = wl0 - 1 - r, span = Math.round(hw * (1 - r / h));
            for (let q = -span; q <= span; q++) {
              const edge = Math.abs(q) === span || r === 0 || (r % 4 === 0);
              sp(cx + q, y, edge ? PR[3] : mix(void0, PR[0], 0.55));
            }
          }
          sp(cx, wl0 - 1 - h, PR[4]);
          const dx = cx + 14, dy = 5 + (b & 1) * 2;
          for (let r = -2; r <= 2; r++) {
            const w = 2 - Math.abs(r);
            sp(dx - w, dy + r, TP.sec[4]); sp(dx + w, dy + r, TP.sec[4]);
          }
        }
      } else if (gridK === 'Circuit Canyon') {
        // Tiered architectural Tron monoliths etched with crisp PCB circuit buses
        for (let x = 0; x < SW;) {
          const w = R.int(7, 13), top = R.int(3, 11);
          const PR = R.bool(0.5) ? TP.pri : TP.sec;
          for (let y = top; y < wl0; y++) for (let q = 0; q < w; q++) {
            const spire = y < top + 2 && (q === 0 || q === w - 1);
            if (spire) continue;
            const border = q === 0 || q === w - 1 || y === top;
            sp(x + q, y, border ? PR[2] : TP.void[1]);
          }
          const midY = top + 3 + ((wl0 - top - 4) >> 1);
          for (let y = top + 2; y <= midY; y++) sp(x + 2, y, PR[3]);
          for (let q = 2; q < w - 2; q++) sp(x + q, midY, PR[3]);
          for (let y = midY; y < wl0 - 1; y++) sp(x + w - 3, y, PR[2]);
          sp(x + 2, top + 2, PR[4]); sp(x + w - 3, midY, PR[4]);
          x += w + R.int(2, 4);
        }
      } else {
        // Horizon Mesh: jagged wireframe laser ridge + vertical laser monolith beams
        for (let x = 0; x < SW; x++) {
          const rh = Math.round(4 + 4.5 * Math.abs(Math.sin(x * 0.14 + seed)) + 2 * Math.sin(x * 0.37));
          const top = Math.max(3, wl0 - rh);
          sp(x, top, TP.sec[3]);
          for (let y = top + 1; y < wl0; y++) {
            if ((x % 6 === 0) || ((y - top) % 3 === 0)) sp(x, y, TP.sec[1]);
            else sp(x, y, TP.void[1]);
          }
        }
        for (let b = 0; b < 4; b++) {
          const bx = b * 30 + 9;
          for (let y = 1; y < wl0; y++) sp(bx, y, (y & 1) ? TP.pri[3] : TP.pri[2]);
          sp(bx, 1, TP.pri[4]);
        }
      }

      // Precomputed perspective grid LUT for y >= wl0
      const zRow = new Float32Array(n), uGrid = new Float32Array(n * n);
      for (let y = wl0; y < n; y++) {
        const v = (y - wl0 + 1.15) / (n - wl0);
        const z = 1.0 / v;
        zRow[y] = z;
        for (let x = 0; x < n; x++) uGrid[y * n + x] = (x - n * 0.5) * z * 0.17;
      }

      // Hard-light energy construct gondola hull (rich translucent cyan/magenta body!)
      const HB = conK === 'Circuit Wire'
        ? [TP.void[1], TP.void[2], TP.pri[0], TP.pri[2], TP.pri[4]]
        : [TP.pri[0], TP.pri[1], TP.pri[2], TP.pri[3], TP.pri[4]];
      const pal = {
        HB, gold: TP.sec, silver: TP.pri,
        red: TP.sec, wood: TP.pri, ink: void0, lampOn: true, lampC: TP.sec,
        coatA: TP.sec, coatB: TP.pri, skinA: TP.pri[4], skinB: TP.sec[4], hatA: TP.sec, hairB: TP.pri[3],
      };
      const company = R.pick(['Solo', 'Canopy', 'Empty']);
      const { Hs, gunAt, qf, fT } = buildGondolaHull(GW, GH, lr, q0, Lg, pal, company, seed, R);
      if (conK === 'Dual Beam') {
        for (let r = 0; r < GH; r++) for (let q = 0; q < (GW >> 1); q++) {
          const c = Hs[r * GW + q];
          if (c === TP.pri[1]) Hs[r * GW + q] = TP.sec[1];
          else if (c === TP.pri[2]) Hs[r * GW + q] = TP.sec[2];
          else if (c === TP.pri[3]) Hs[r * GW + q] = TP.sec[3];
        }
      }
      const gT = gunAt(2 / (Lg - 1));
      const GC = { y: TP.sec[3], Y: TP.sec[4], r: TP.pri[4], h: TP.void[2], s: TP.pri[3], e: TP.sec[4], W: TP.pri[2], S: TP.sec[3], p: TP.pri[1], k: TP.pri[3] };

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          songT = t; evId++;
          tapsQ.push({ x: tx, y: ty, t0: t }); if (tapsQ.length > 5) tapsQ.shift();
          for (let k = 0; k < 6; k++) petals.push({ x: tx, y: ty, vx: (K.hash(evId, k, 1) - 0.5) * 10, vy: -3.5 - K.hash(evId, k, 2) * 3.5, t0: t, c: k & 1 ? TP.pri[4] : TP.sec[4] });
          if (petals.length > 20) petals.splice(0, petals.length - 20);
        }
        if (g.sound && t - songT < 3) for (let k = 0; k < SONG_NOTES.length; k++) { const tk = songT + k * 0.32; if (lastT < tk && t >= tk) g.sound.note(SONG_NOTES[k] + 7, { dur: 0.24, vel: 0.25, wave: 'square', cutoff: 2200 }); }
        const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
        lastT = t;
        let dragBoost = 1;
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        if (dragging) { steerX += (cl((mx - n * 0.5) * 0.34, -5.5, 5.5) - steerX) * 0.25; dragBoost = mx >= n * 0.4 ? 2.1 : -0.6; }
        else steerX *= 0.9;
        oarPhase = wrap(oarPhase + dt * 0.29 * dragBoost, 1);

        d.set(bg);
        const sOff = Math.floor(t * (1.2 + (dragging ? 1.0 : 0)));
        for (let y = 0; y < wl0; y++) {
          const row = y * SW;
          for (let x = 0; x < n; x++) { const c = strip[row + wrap(x + sOff, SW)]; if (c) d[y * n + x] = c; }
        }
        // Data packets zipping along the horizon laser line
        for (let k = 0; k < 3; k++) {
          const px = wrap(Math.floor(t * (11 + k * 4) + k * 15), n);
          put(g, px, wl0 - 1, TP.sec[4]); put(g, px, wl0, TP.pri[4]);
        }

        // Animated 3D Tron perspective laser grid below wl0!
        const scrollU = t * (0.95 + (dragging ? 0.85 : 0));
        const scrollZ = t * (0.55 + (dragging ? 0.65 : 0));
        for (let y = wl0 + 1; y < n; y++) {
          const row = y * n, z = zRow[y], v = (y - wl0) / (n - wl0);
          const hLine = frac(z * 0.72 + scrollZ) < 0.13;
          const baseW = v < 0.35 ? TP.void[2] : v < 0.7 ? TP.void[1] : TP.void[0];
          const wLim = 0.055 + v * 0.03;
          for (let x = 0; x < n; x++) {
            const u = uGrid[row + x] + scrollU;
            const vLine = Math.abs(frac(u) - 0.5) > 0.5 - wLim;
            if (hLine && vLine) d[row + x] = TP.pri[4];
            else if (vLine) d[row + x] = mix(baseW, TP.pri[2], 0.55 + v * 0.38);
            else if (hLine) d[row + x] = mix(baseW, TP.sec[2], 0.42 + v * 0.35);
            else d[row + x] = baseW;
          }
        }

        const ox = Math.round(ox0 + steerX);
        // Iconic Tron solid-light ribbon wall trailing behind stern!
        const ribLen = dragging && dragBoost > 1 ? 26 : 19;
        for (let k = 1; k < ribLen; k++) {
          const rx = ox + q0 - k; if (rx < 0) break;
          const fade = 1 - k / ribLen;
          mixAt(g, rx, gwl - 2, TP.sec[4], 0.95 * fade);
          mixAt(g, rx, gwl - 1, TP.sec[2], 0.62 * fade);
          mixAt(g, rx, gwl, TP.pri[3], 0.78 * fade);
          mixAt(g, rx, gwl + 1, TP.pri[2], 0.45 * fade);
        }

        // Build animated hard-light gondolier + laser oar into Wk
        Wk.set(Hs);
        const ph = oarPhase, push = ph < 0.62 ? sm(ph / 0.62) : 1 - sm((ph - 0.62) / 0.38), lean = push > 0.5 ? 1 : 0;
        K.blit(WL, GONDOLIER, qg - 2, gT - 15, (ch, q, r) => (r < 11 && lean && ch ? 0 : GC[String.fromCharCode(ch)]));
        if (lean) K.blit(WL, GONDOLIER, qg - 1, gT - 15, (ch, q, r) => (r < 11 ? GC[String.fromCharCode(ch)] : 0));
        const hX = qg + 3 + lean + Math.round(push * 2), hY = gT - 7;
        const bX = qf + 7 - Math.round(push * 4), bY = lr + (ph < 0.62 ? 1 : 0);
        line(WL, hX, hY, bX, bY, (x, y) => { if (y <= lr) put(WL, x, y, TP.sec[4]); });
        line(WL, qg + 2 + lean, gT - 9, hX, hY, (x, y) => put(WL, x, y, TP.pri[4]));

        // Crisp hard-light reflection onto the dark perspective grid
        stampRefl(g, Wk, GW, GH, ox, oy, gwl, 0.44, t, TP.void[1], c => c === TP.pri[4] || c === TP.sec[4]);

        // Translucent solid-light construct pass: glowing colored glass interior + razor-sharp circuit top/side rims!
        const pulseX = Math.floor(t * 14) % GW;
        for (let r = 0; r < GH; r++) {
          const y = oy + r; if (y < 0 || y > gwl) continue;
          for (let q = 0; q < GW; q++) {
            const c = Wk[r * GW + q]; if (!c) continue;
            const x = ox + q; if (x < 0 || x >= n) continue;
            const topEdge = r === 0 || !Wk[(r - 1) * GW + q];
            const sideEdge = q === 0 || q === GW - 1 || !Wk[r * GW + q - 1] || !Wk[r * GW + q + 1];
            const botEdge = r === GH - 1 || !Wk[(r + 1) * GW + q];
            const idx = y * n + x;
            const isSec = (conK === 'Dual Beam' && q < (GW >> 1)) || c === TP.sec[2] || c === TP.sec[3] || c === TP.sec[4];
            if (topEdge) {
              d[idx] = isSec ? TP.sec[4] : TP.pri[4];
            } else if (sideEdge) {
              d[idx] = isSec ? TP.sec[3] : TP.pri[3];
            } else if (botEdge) {
              d[idx] = mix(d[idx], isSec ? TP.sec[2] : TP.pri[2], 0.88);
            } else {
              const circuitPulse = (conK === 'Circuit Wire' && (q === pulseX || (r === lr - 2 && ((q + pulseX) % 5 === 0))));
              if (circuitPulse) d[idx] = TP.sec[4];
              else {
                const bodyC = conK === 'Circuit Wire' ? TP.void[2] : (isSec ? TP.sec[2] : TP.pri[2]);
                d[idx] = mix(d[idx], bodyC, conK === 'Circuit Wire' ? 0.86 : 0.68);
              }
            }
          }
        }

        // Bow floating hard-light prism beacon
        const qlx = ox + q0 + 26, ly = oy + gunAt(26 / (Lg - 1)) - 6;
        K.glow(g, qlx + 0.5, ly + 0.5, 6, TP.sec[2], 3, 0.5);
        put(g, qlx, ly, TP.sec[4]); put(g, qlx + 1, ly, TP.pri[4]); put(g, qlx, ly + 1, TP.sec[3]);

        // Tap geometric diamond pulse wave & voxel sparks
        for (const rp of tapsQ) {
          const a = (t - rp.t0) / 1.2; if (a < 0 || a > 1) continue;
          const rad = Math.round(2 + a * 11), cW = TP.pri[4], al = 0.92 * (1 - a);
          for (let k = -rad; k <= rad; k++) {
            const dy = rad - Math.abs(k);
            mixAt(g, rp.x + k, rp.y - dy, cW, al);
            mixAt(g, rp.x + k, rp.y + dy, TP.sec[4], al);
          }
        }
        for (const pt of petals) {
          const a = (t - pt.t0) / 1.6; if (a < 0 || a > 1) continue;
          put(g, Math.round(pt.x + pt.vx * a), Math.round(pt.y + pt.vy * a + a * a * 6), pt.c);
        }
        if (dragging) {
          K.glow(g, mx, my, 5, TP.pri[2], 3, 0.52);
          line(g, Math.round(mx) - 3, Math.round(my), Math.round(mx) + 3, Math.round(my), TP.pri[4]);
          line(g, Math.round(mx), Math.round(my) - 3, Math.round(mx), Math.round(my) + 3, TP.sec[4]);
        }
        if (t - songT < 3.4) for (let k = 0; k < 4; k++) {
          const a = (t - songT - k * 0.36) / 2.0; if (a < 0 || a > 1) continue;
          K.blit(g, NOTE, ox + qg + 4 + k * 2 + Math.sin(a * 6 + k) * 1.5, oy + gT - 17 - a * 11, { '#': k & 1 ? TP.pri[4] : TP.sec[4] });
        }
        if (flip) flipRows(g);
      };
    }

    // ---------------- Legendary 2: Astral Canal (Cosmic Starlight River)
    const nebK = wpick(R, [['Aurora Violet', 1], ['Solar Gold', 1], ['Abyssal Teal', 1]]);
    const heavK = wpick(R, [['Ringed Planet', 1], ['Twin Moons', 1], ['Comet Shower', 1]]);
    const vesK = wpick(R, [['Star Filigree', 1], ['Crystal Skiff', 1], ['Solar Barque', 1]]);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'Nebula', nebK); T(g, 'Heavens', heavK); T(g, 'Vessel', vesK);

    const NP = {
      'Aurora Violet': { sky: ramp(['#080a1c', '#121232', '#22184c', '#3c2266', '#66347e']), neb: [hx('#b84ca0'), hx('#54a4dc')], water: ramp(['#1c1848', '#282262', '#342c78', '#141438']), star: hx('#fff4d6'), acc: ramp(['#966424', '#d49c3a', '#f6cc68', '#ffeaa0', '#fff8de']) },
      'Solar Gold': { sky: ramp(['#090d1e', '#141a34', '#262448', '#4a3250', '#7e4852']), neb: [hx('#e8844c'), hx('#f4c468')], water: ramp(['#241c3c', '#36264a', '#4a3054', '#16142c']), star: hx('#fff6dc'), acc: ramp(['#9a4822', '#dc7c34', '#f8b454', '#ffe090', '#fff6d8']) },
      'Abyssal Teal': { sky: ramp(['#060d1c', '#0c1a32', '#142a4a', '#1e4066', '#2c5a80']), neb: [hx('#3ea6c8'), hx('#8874d8')], water: ramp(['#0e2440', '#16365a', '#204a72', '#0a1830']), star: hx('#e8f8ff'), acc: ramp(['#2a7898', '#48b2d4', '#86dcf2', '#c8f2ff', '#f0fcff']) },
    }[nebK];

    const bg = new Uint32Array(n * n), G0 = { n, d: bg };
    K.bands(G0, 0, wl0, NP.sky);
    // Flowing diagonal nebula dust clouds
    for (let y = 0; y < wl0; y++) for (let x = 0; x < n; x++) {
      const n1 = Math.sin(x * 0.16 + y * 0.22 + seed) * Math.cos(x * 0.09 - y * 0.18 + seed * 0.5);
      if (n1 > 0.25) bg[y * n + x] = mix(bg[y * n + x], NP.neb[0], (n1 - 0.25) * 0.55);
      else if (n1 < -0.3) bg[y * n + x] = mix(bg[y * n + x], NP.neb[1], (-n1 - 0.3) * 0.45);
    }
    // Heavens centerpiece
    if (heavK === 'Ringed Planet') {
      const px = R.int(12, 28), py = R.int(7, 11);
      K.glow(G0, px, py, 9, NP.neb[0], 4, 0.3);
      K.ell(G0, px, py, 4.4, 4.4, (x, y, nx, ny) => (y < wl0 ? (ny < -0.15 ? NP.acc[3] : ny < 0.35 ? NP.acc[2] : NP.sky[3]) : 0));
      for (let q = -8; q <= 8; q++) {
        const rx = px + q, ry = Math.round(py + q * 0.28);
        if (ry < wl0 && (Math.abs(q) > 3 || q * 0.28 > 0)) { put(G0, rx, ry, NP.acc[4]); mixAt(G0, rx, ry + 1, NP.acc[2], 0.6); }
      }
    } else if (heavK === 'Twin Moons') {
      const m1x = R.int(8, 16), m2x = R.int(24, 33);
      K.glow(G0, m1x, 8, 7, NP.acc[2], 3, 0.35);
      K.ell(G0, m1x, 8, 3.2, 3.2, (x, y, nx) => (nx < 0.35 ? NP.acc[4] : NP.acc[2]));
      K.glow(G0, m2x, 11, 5, NP.neb[1], 3, 0.3);
      K.ell(G0, m2x, 11, 2.0, 2.0, () => NP.star);
      // Constellation arch bridge across sky
      const pts = [[4, wl0 - 2], [11, wl0 - 8], [20, wl0 - 11], [29, wl0 - 8], [36, wl0 - 2]];
      for (let i = 0; i < pts.length - 1; i++) line(G0, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (x, y) => mixAt(G0, x, y, NP.acc[3], 0.45));
      for (const [x, y] of pts) put(G0, x, y, NP.star);
    } else {
      // Comet Shower constellations
      for (let c = 0; c < 3; c++) {
        const cx = 8 + c * 11 + R.int(-2, 2), cy = 5 + c * 3;
        for (let k = 0; k < 6; k++) mixAt(G0, cx - k, cy - Math.round(k * 0.4), NP.acc[3], 0.85 - k * 0.13);
        put(G0, cx, cy, NP.star);
      }
    }
    const stars = Array.from({ length: 24 }, () => ({ x: R.int(0, n - 1), y: R.int(0, wl0 - 2), ph: R.range(0, TAU), hi: R.bool(0.35) }));
    const inkA = NP.sky[0];
    const HB = vesK === 'Crystal Skiff'
      ? ramp(['#1a3e60', '#2c688e', '#4ea0c4', '#92daf4', '#e4f8ff'])
      : [NP.sky[0], NP.sky[1], NP.sky[2], NP.acc[2], NP.acc[4]];
    const pal = {
      HB, gold: NP.acc, silver: ramp(['#7aa4c8', '#a8d0ec', '#d4ecff', '#eef8ff', '#fffce8']),
      red: ramp(['#5c2052', '#943478', '#cc549a', '#f28ec2', '#ffd2e8']),
      wood: NP.acc, ink: inkA, lampOn: true, lampC: NP.acc, vesselStyle: vesK,
      coatA: NP.acc, coatB: NP.sky, skinA: NP.star, skinB: NP.acc[3], hatA: NP.acc, hairB: NP.neb[0],
    };
    const company = R.pick(['Solo', 'Canopy', 'Empty']);
    const { Hs, gunAt, qf, fT } = buildGondolaHull(GW, GH, lr, q0, Lg, pal, company, seed, R);
    const gT = gunAt(2 / (Lg - 1));
    const GC = { y: NP.acc[3], Y: NP.acc[4], r: NP.neb[0], h: NP.sky[1], s: NP.star, e: inkA, W: NP.sky[2], S: NP.acc[3], p: NP.sky[1], k: inkA };
    const comets = [];

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
        songT = t; evId++;
        tapsQ.push({ x: tx, y: ty, t0: t }); if (tapsQ.length > 5) tapsQ.shift();
        comets.push({ x: Math.min(n - 2, tx + 10), y: Math.max(2, ty - 8), t0: t });
        if (comets.length > 4) comets.shift();
      }
      if (g.sound && t - songT < 3) for (let k = 0; k < SONG_NOTES.length; k++) { const tk = songT + k * 0.38; if (lastT < tk && t >= tk) g.sound.note(SONG_NOTES[k] + 5, { dur: 0.36, vel: 0.28, wave: 'sine' }); }
      const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
      lastT = t;
      let dragBoost = 1;
      const dragging = g.input.down && g.input.inside;
      const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
      if (dragging) { steerX += (cl((mx - n * 0.5) * 0.34, -5, 5) - steerX) * 0.25; dragBoost = mx >= n * 0.4 ? 2.0 : -0.6; }
      else steerX *= 0.9;
      oarPhase = wrap(oarPhase + dt * 0.27 * dragBoost, 1);

      d.set(bg);
      for (const st of stars) {
        const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + st.ph);
        if (tw > 0.35) mixAt(g, st.x, st.y, st.hi ? NP.star : NP.acc[3], tw);
      }
      // Liquid starlight river
      for (let y = wl0; y < n; y++) {
        const v = (y - wl0) / (n - wl0), wc = NP.water[Math.min(3, Math.floor(v * 4))];
        const sy = 2 * wl0 - 1 - y, sh = Math.round(Math.sin(y * 1.4 + t * 1.6) * (0.6 + v));
        for (let x = 0; x < n; x++) {
          let c = sy >= 0 ? mix(wc, bg[sy * n + cl(x + sh, 0, n - 1)], 0.52) : wc;
          const river = Math.sin((x + t * 4) * 0.24 + y * 0.35);
          if (river > 0.72) c = mix(c, NP.neb[1], 0.32);
          d[y * n + x] = c;
        }
        // Drifting stardust sparkles on water
        const k0 = Math.floor(t * 2.5);
        for (let q = 0; q < 2; q++) {
          const sx = wrap(Math.floor(K.hash(y, q, seed) * n - t * (1.8 + v * 3)), n);
          if (K.hash(sx, y + k0, seed) < 0.45) mixAt(g, sx, y, NP.star, 0.75);
        }
      }
      const ox = Math.round(ox0 + steerX);
      // Sparkling comet wake behind stern
      for (let k = 1; k < 24; k++) {
        const wx = ox + q0 - k; if (wx < 0) break;
        const sp = k * 0.18, fade = 1 - k / 24;
        mixAt(g, wx, gwl + 1 + sp, NP.acc[3], 0.8 * fade);
        mixAt(g, wx, gwl - sp * 0.4, NP.neb[1], 0.55 * fade);
        if (K.hash(k + Math.floor(t * 6), 5, seed) < 0.35) mixAt(g, wx, gwl + (k & 1), NP.star, 0.9 * fade);
      }
      Wk.set(Hs);
      const ph = oarPhase, push = ph < 0.62 ? sm(ph / 0.62) : 1 - sm((ph - 0.62) / 0.38), lean = push > 0.5 ? 1 : 0;
      K.blit(WL, GONDOLIER, qg - 2, gT - 15, (ch, q, r) => (r < 11 && lean && ch ? 0 : GC[String.fromCharCode(ch)]));
      if (lean) K.blit(WL, GONDOLIER, qg - 1, gT - 15, (ch, q, r) => (r < 11 ? GC[String.fromCharCode(ch)] : 0));
      const hX = qg + 3 + lean + Math.round(push * 2), hY = gT - 7;
      const bX = qf + 7 - Math.round(push * 4), bY = lr + (ph < 0.62 ? 1 : 0);
      line(WL, hX, hY, bX, bY, (x, y) => { if (y <= lr) put(WL, x, y, NP.acc[3]); });
      put(WL, bX, lr, NP.star);
      line(WL, qg + 2 + lean, gT - 9, hX, hY, (x, y) => put(WL, x, y, GC.S));
      stampRefl(g, Wk, GW, GH, ox, oy, gwl, 0.52, t, NP.water[1]);
      stamp(g, Wk, GW, GH, ox, oy, inkA, gwl);
      // Floating radiant star-orb lantern at the bow
      const qlx = ox + q0 + 26, ly = oy + gunAt(26 / (Lg - 1)) - 7 + Math.round(Math.sin(t * 3) * 0.8);
      K.glow(g, qlx + 0.5, ly + 0.5, 7, NP.acc[2], 3, 0.5);
      put(g, qlx, ly, NP.star); put(g, qlx + 1, ly, NP.acc[4]); put(g, qlx, ly + 1, NP.acc[3]);
      // Shooting comets & starburst ripples
      for (const cm of comets) {
        const a = (t - cm.t0) / 0.9; if (a < 0 || a > 1) continue;
        const cx = cm.x - a * 18, cy = cm.y + a * 8;
        for (let k = 0; k < 5; k++) mixAt(g, cx + k * 1.1, cy - k * 0.5, NP.star, (1 - a) * (1 - k * 0.18));
      }
      for (const rp of tapsQ) {
        const a = (t - rp.t0) / 1.3; if (a < 0 || a > 1) continue;
        ring(g, rp.x, rp.y, 1.5 + a * 7, 1 + a * 3.5, NP.acc[4], 0.9 * (1 - a));
      }
      if (dragging) {
        K.glow(g, mx, my, 5, NP.acc[3], 3, 0.55);
        put(g, Math.round(mx), Math.round(my), NP.star);
        ring(g, mx, my, 3, 1.8, NP.neb[1], 0.7);
      }
      if (t - songT < 3.6) for (let k = 0; k < 4; k++) {
        const a = (t - songT - k * 0.4) / 2.2; if (a < 0 || a > 1) continue;
        K.blit(g, NOTE, ox + qg + 4 + k * 2 + Math.sin(a * 6 + k) * 1.5, oy + gT - 17 - a * 11, { '#': NP.star });
      }
      if (flip) flipRows(g);
    };
  }

  add({
    name: 'Gondola', countTraits: ["Scene","Atmosphere","Livery","Rare Find"], seed: 1, sizes: [40], fps: 12,
    interactive: 'Tap to serenade, toss petals & ripple the canal; hold and drag to steer the oar & surge forward.',
    recipe: 'A gondola glides along canals, grand stone arches, garden walls, or open lagoon quays from sunlit day to golden hour, twilight, moonlight, and misty dawn. Passengers, musicians, velvet canopies, and boat dogs ride beneath petals, rain, fireflies, or carnival bunting. Tap to serenade and ripple the canal, or hold and drag to steer the oar.',
    make(R, U, g) {
      const leg = legOf(g, 'Gondola', ['Neon Skycanal', 'Hardlight Skiff', 'Astral Canal']);
      if (leg) return makeGondolaLeg(leg, g);

      const { n, d } = g, seed = R.int(1, 999);
      const timeK = g.home ? 'Day' : wpick(R, [['Day', 30], ['Golden', 24], ['Evening', 22], ['Moonlight', 14], ['Misty Dawn', 10]]), C = GO_TIME[timeK];
      const sceneK = g.home ? 'Canal Houses' : wpick(R, [['Canal Houses', 35], ['Grand Arch', 25], ['Lagoon Quay', 22], ['Garden Wall', 18]]);
      const compK = g.home ? 'Couple' : wpick(R, [['Couple', 30], ['Solo', 22], ['Musician', 20], ['Empty', 13], ['Canopy', 10], ['Dog & Basket', 5]]);
      const atmosK = g.home ? 'Clear' : wpick(R, [['Clear', 40], ['Petals', 22], ['Rain', 16], ['Fireflies', 14], ['Carnival', 8]]);
      const liveryK = g.home ? 'Blue' : wpick(R, [['Blue', 36], ['Crimson', 28], ['Emerald', 24], ['Gold Trim', 12]]);
      const houseK = g.home ? 'Pastel' : wpick(R, [['Pastel', 3], ['Ochre', 2], ['Rose', 2]]);
      const flowerK = g.home ? 'Geraniums' : wpick(R, [['Geraniums', 3], ['Petunias', 2], ['Daisies', 1.5]]);
      T(g, 'Edition', 'Standard');
      const rf = rareOf(g, 'Gondola', 'Golden Ferro', 'Canal Cat');
      T(g, 'Rare Find', rf.label);
      T(g, 'Time', timeK); T(g, 'Scene', sceneK); T(g, 'Company', compK); T(g, 'Atmosphere', atmosK); T(g, 'Livery', liveryK);

      const key = C.key, amb = C.amb, eve = timeK === 'Evening', moon = timeK === 'Moonlight', night = eve || moon, mist = timeK === 'Misty Dawn';
      const ink = mix(hx('#14121e'), amb, 0.35);
      const flip = !g.home && R.bool(0.5);
      const wl0 = g.home ? 22 : (sceneK === 'Lagoon Quay' ? R.int(18, 21) : sceneK === 'Grand Arch' ? R.int(22, 24) : R.int(19, 23));
      const gwl = g.home ? 34 : R.int(32, 35);
      const ev = c => (night ? mix(c, amb, eve ? 0.56 : 0.48) : mist ? mix(c, C.mist, 0.28) : c);

      // ---- Static sky backdrop
      const bg = new Uint32Array(n * n), G0 = { n, d: bg };
      K.bands(G0, 0, wl0, C.sky);
      if (night) {
        const mx = R.int(8, 32), my = R.int(3, 6);
        K.glow(G0, mx, my, moon ? 6 : 4, moon ? hx('#96b6e0') : C.sky[4], 2, moon ? 0.4 : 0.25);
        K.ell(G0, mx, my, moon ? 2.4 : 1.7, moon ? 2.4 : 1.7, (x, y, nx) => (nx < 0.35 || moon ? hx('#dce8f4') : 0));
        for (let k = 0; k < 10; k++) { const sx = R.int(1, n - 2), sy = R.int(1, Math.max(2, wl0 - 12)); mixAt(G0, sx, sy, hx('#dce6f8'), 0.6); }
      }
      const clouds = !night && (sceneK === 'Lagoon Quay' || sceneK === 'Garden Wall')
        ? Array.from({ length: 2 }, () => ({ x: R.range(0, 60), y: R.range(2, 7), w: R.range(6, 10) }))
        : [];
      const cloudC = timeK === 'Golden' ? ramp(['#8e769c', '#d8a69e', '#ffe0b4']) : mist ? ramp(['#c0bcc4', '#e4dad2', '#f8eee4']) : ramp(['#a8c4e4', '#e4eef8', '#fffaf0']);

      // ---- Scrolling backdrop strip (SW = n * 3) tailored to Scene!
      const SW = n * 3, strip = new Uint32Array(SW * wl0);
      const sp = (x, y, c) => { if (y >= 0 && y < wl0) strip[y * SW + wrap(x, SW)] = c; };
      const walls = GO_HOUSES[houseK].map(hx);
      const shY = x => Math.round(wl0 * 0.52 + 2 * Math.sin(x * TAU * 3 / SW + seed));
      const lightAt = (c, x, y) => (night ? mix(c, amb, C.shade) : mist ? mix(mix(c, key, 0.14), C.mist, 0.25) : y < shY(x) ? mix(c, key, C.lit) : mix(c, amb, C.shade));
      const roofT = lit5(hx('#b85a3c'), key, amb), stoneC = hx('#ece4d4'), shutC = hx(R.pick(['#3e7a5a', '#4a7090', '#2f6e62']));
      const FLW = GO_FLOWERS[flowerK].map(hx), leaf = hx('#4a8a3a'), boxC = hx('#9a5a3a'), doorC = mix(hx('#2a2230'), amb, 0.25);
      const glass = mix(hx('#2a3448'), amb, 0.25), glassHi = mix(hx('#7c9cba'), key, 0.25);
      const deckC = lit5(stoneC, key, amb), railC = mix(hx('#2c2a36'), amb, 0.2);
      const lamps = [], poles = [];
      const POLE = [['#e8e2d6', '#c43a32'], ['#e8e2d6', '#2e5c9a'], ['#f0c840', '#2e3e6a']];

      if (sceneK === 'Canal Houses') {
        for (let x = 0; x < SW;) {
          let w = R.int(8, 12); if (SW - x - w < 8) w = SW - x;
          const top = R.int(3, 9), wall = R.pick(walls);
          for (let y = top; y < wl0; y++) for (let q = 0; q < w; q++) {
            let c = lightAt(wall, x + q, y);
            if (K.hash((x + q) >> 1, y >> 1, seed) < 0.06) c = mix(c, lightAt(hx('#b89478'), x + q, y), 0.28);
            if (q === w - 1) c = mix(c, amb, 0.24);
            sp(x + q, y, c);
          }
          for (let q = 0; q < w; q++) { sp(x + q, top - 2, ev(roofT[3])); sp(x + q, top - 1, ev(roofT[1])); }
          if (R.bool(0.6)) {
            const cx = x + R.int(1, w - 4), cc = lightAt(mix(wall, hx('#c06a4a'), 0.5), cx, 0);
            for (let y = top - 5; y < top - 2; y++) { sp(cx, y, cc); sp(cx + 1, y, mix(cc, amb, 0.25)); }
            for (let q = -1; q <= 2; q++) sp(cx + q, top - 6, q < 1 ? cc : mix(cc, amb, 0.25));
          }
          const nw = w >= 10 ? 2 : 1, boxes = R.bool(0.75), shut = R.bool(0.7);
          for (let fy = top + 2; fy + 3 < wl0 - 5; fy += 6) for (let k = 0; k < nw; k++) {
            const wx = x + Math.round((k + 0.5) * w / nw) - 1, on = night && R.bool(0.22);
            for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) sp(wx + q, fy + r, on ? (r === 0 ? C.lamp[2] : C.lamp[1]) : r === 0 && q === 0 ? glassHi : glass);
            sp(wx, fy - 1, lightAt(stoneC, wx, fy - 1)); sp(wx + 1, fy - 1, lightAt(stoneC, wx, fy - 1));
            if (shut) for (let r = 0; r < 3; r++) { sp(wx - 1, fy + r, lightAt(shutC, wx, fy + r)); sp(wx + 2, fy + r, lightAt(shutC, wx, fy + r)); }
            if (boxes && R.bool(0.8)) {
              const by = fy + 3;
              for (let q = -1; q <= 2; q++) { sp(wx + q, by, ev(K.hash(wx + q, by, seed) < 0.6 ? FLW[(q + 2) & 1] : leaf)); sp(wx + q, by + 1, lightAt(boxC, wx, by + 1)); }
            }
          }
          const door = R.bool(0.6) ? x + R.int(1, w - 4) : -99;
          for (let q = 0; q < w; q++) {
            const inDoor = x + q >= door && x + q < door + 3;
            sp(x + q, wl0 - 1, lightAt(stoneC, x + q, wl0 - 1));
            if (!inDoor) sp(x + q, wl0 - 2, mix(lightAt(wall, x + q, wl0 - 2), hx('#4e5a40'), 0.35));
          }
          if (door > -99) for (let y = wl0 - 6; y < wl0 - 1; y++) for (let q = 0; q < 3; q++) if (!(y === wl0 - 6 && q !== 1)) sp(door + q, y, doorC);
          if (eve && R.bool(0.14)) { const lx = x + R.int(2, w - 3), ly = wl0 - 9; sp(lx, ly - 1, ink); sp(lx, ly, C.lamp[2]); lamps.push([lx, ly]); }
          if (R.bool(0.45)) { const px = x + R.int(1, w - 2), pc = R.pick(POLE).map(hx); poles.push([px, pc]); }
          x += w;
        }
        const bw = 12, bx0 = g.home ? 22 : R.int(4, 24), bridges = [bx0, bx0 + R.int(52, 70)];
        for (const bx of bridges) {
          const backTop = R.int(4, 7), bwall = R.pick(walls), back = mix(mix(bwall, C.sky[C.sky.length - 1], 0.25), amb, night ? 0.72 : 0.45);
          for (let y = 0; y < wl0; y++) for (let q = 0; q < bw; q++) sp(bx + q, y, y < backTop ? 0 : y === backTop ? mix(ev(roofT[1]), amb, 0.3) : y >= wl0 - 3 ? mix(C.water[4], amb, 0.35) : back);
          for (let q = 2; q < bw - 2; q += 4) for (let r = 0; r < 2; r++) sp(bx + q, backTop + 3 + r, night && q === 6 ? C.lamp[1] : mix(glass, amb, 0.3));
          const yd = wl0 - 7;
          for (let q = -1; q <= bw; q++) {
            const u = (q + 0.5) / bw, yu = q < 0 || q >= bw ? wl0 : yd + 2 + Math.round(4.2 * (2 * u - 1) ** 2);
            sp(bx + q, yd, ev(deckC[3])); sp(bx + q, yd + 1, ev(deckC[2]));
            for (let y = yd + 2; y < Math.min(yu, wl0); y++) sp(bx + q, y, ev(y === yu - 1 && q >= 0 && q < bw ? deckC[1] : deckC[2]));
            if (yu < wl0 - 3) sp(bx + q, yu, mix(back, amb, 0.3));
            sp(bx + q, yd - 2, railC); if (!(q & 1)) sp(bx + q, yd - 1, railC);
          }
          if (night) { const lx = bx + 1; for (let y = yd - 5; y < yd - 2; y++) sp(lx, y, railC); sp(lx, yd - 6, C.lamp[2]); lamps.push([lx, yd - 6]); }
        }
      } else if (sceneK === 'Grand Arch') {
        // Monumental stone arch bridges with distant skyline visible through the arch
        const stone = lit5(hx('#e4d8c4'), key, amb);
        for (let b = 0; b < 3; b++) {
          const bx = b * 40;
          // Far sunlit gable visible inside arch opening
          const farW = mix(R.pick(walls), C.sky[C.sky.length - 1], 0.35);
          for (let q = 10; q <= 30; q++) {
            const fh = 6 + ((q * 3) % 4);
            for (let y = wl0 - fh; y < wl0; y++) sp(bx + q, y, ev(mix(farW, amb, 0.25)));
          }
          // Sweeping stone arch span
          for (let q = 0; q < 40; q++) {
            const u = (q - 20) / 15;
            const deckY = Math.round(7 + Math.min(6, u * u * 3.8));
            const underY = Math.abs(u) < 0.88 ? Math.round(wl0 - 11 * Math.sqrt(Math.max(0, 1 - (u / 0.88) ** 2))) : wl0;
            for (let y = deckY; y < Math.min(underY, wl0); y++) {
              const trim = y === deckY || y === underY - 1;
              const block = ((q + (y >> 1) * 3) % 5 === 0) ? 1 : 0;
              sp(bx + q, y, ev(trim ? stone[4] : block ? stone[1] : stone[2]));
            }
            if (underY < wl0) sp(bx + q, underY, ev(stone[0]));
            // Balustrade along top
            sp(bx + q, deckY - 2, ev(stone[4]));
            if ((q & 1) === 0) sp(bx + q, deckY - 1, ev(stone[2]));
            // Hanging green ivy near keystones
            if (Math.abs(q - 20) <= 5 && K.hash(q, b, seed) < 0.65) {
              const ilen = 2 + (K.hash(q, b + 9, seed) * 3 | 0);
              for (let r = 0; r < ilen; r++) sp(bx + q, deckY + 1 + r, ev(r === 0 ? leaf : mix(leaf, amb, 0.3)));
            }
          }
          if (night) { sp(bx + 20, 4, C.lamp[2]); lamps.push([bx + 20, 4]); }
          poles.push([bx + 5, R.pick(POLE).map(hx)]);
        }
      } else if (sceneK === 'Lagoon Quay') {
        // Open waterfront quay with colonnaded palazzo, distant bell tower, wide sky
        const quay = lit5(hx('#dfd6c6'), key, amb);
        const palW = lit5(R.pick(walls), key, amb);
        for (let b = 0; b < 3; b++) {
          const bx = b * 40;
          // Tall Italianate campanile tower in distance
          const tx = bx + 26;
          for (let y = 3; y < wl0 - 2; y++) for (let q = 0; q < 4; q++) sp(tx + q, y, ev(q === 0 ? roofT[3] : q === 3 ? roofT[1] : roofT[2]));
          sp(tx + 1, 1, ev(quay[3])); sp(tx + 2, 1, ev(quay[2])); sp(tx + 1, 2, ev(quay[3])); sp(tx + 2, 2, ev(quay[2]));
          sp(tx + 1, 5, night ? C.lamp[2] : glass); sp(tx + 2, 5, glass);
          // Colonnaded waterfront palace
          for (let q = 2; q < 23; q++) {
            for (let y = wl0 - 9; y < wl0 - 2; y++) sp(bx + q, y, ev(y === wl0 - 9 ? quay[4] : palW[2]));
            if (q % 3 !== 0) for (let y = wl0 - 5; y < wl0 - 2; y++) sp(bx + q, y, night && q === 7 ? C.lamp[1] : doorC);
            if (q % 4 === 1) { sp(bx + q, wl0 - 7, night && q === 5 ? C.lamp[2] : glassHi); sp(bx + q, wl0 - 6, glass); }
          }
          // Stone quay promenade
          for (let q = 0; q < 40; q++) {
            sp(bx + q, wl0 - 2, ev(quay[3])); sp(bx + q, wl0 - 1, ev(quay[1]));
          }
          if (night) { sp(bx + 12, wl0 - 5, C.lamp[2]); lamps.push([bx + 12, wl0 - 5]); }
          const pc = R.pick(POLE).map(hx);
          poles.push([bx + 4, pc], [bx + 34, pc]);
        }
      } else {
        // Garden Wall: weathered terracotta wall, tall dark cypress trees, cascading vines
        const brick = lit5(hx('#c87658'), key, amb);
        const cyp = lit5(hx('#244e38'), key, amb);
        const vineF = FLW;
        for (let x = 0; x < SW; x++) {
          const wallTop = wl0 - 8;
          // Tall cypresses behind wall
          const cSlot = x % 14;
          if (cSlot >= 3 && cSlot <= 6) {
            const ch = 7 + ((x / 14 | 0) % 3) * 2;
            const cTop = Math.max(2, wallTop - ch);
            for (let y = cTop; y < wallTop; y++) {
              const narrow = y < cTop + 2 && (cSlot === 3 || cSlot === 6);
              if (!narrow) sp(x, y, ev(cSlot === 3 ? cyp[3] : cSlot === 6 ? cyp[0] : cyp[2]));
            }
          }
          // Wall body + coping
          sp(x, wallTop, ev(deckC[3]));
          for (let y = wallTop + 1; y < wl0 - 1; y++) {
            const m = ((x + (y & 1) * 2) % 4 === 0) ? 1 : 0;
            sp(x, y, ev(m ? brick[1] : brick[2]));
          }
          sp(x, wl0 - 1, ev(deckC[2]));
          // Recessed water-gate arch every 28 px
          const gx = x % 28;
          if (gx >= 18 && gx <= 23) {
            const gy0 = (gx === 18 || gx === 23) ? wallTop + 3 : wallTop + 2;
            for (let y = gy0; y < wl0; y++) sp(x, y, (gx & 1) ? doorC : railC);
          }
          // Spilling bougainvillea / vine cascades over coping
          if ((x % 14) >= 8 && (x % 14) <= 12) {
            const vlen = 2 + (K.hash(x, 7, seed) * 4 | 0);
            for (let r = -1; r < vlen; r++) sp(x, wallTop + r, ev(K.hash(x, r, seed) < 0.55 ? vineF[(x + r) & 1] : leaf));
          }
          if (x % 28 === 16) poles.push([x, R.pick(POLE).map(hx)]);
          if (night && x % 28 === 17) { sp(x, wallTop - 2, C.lamp[2]); lamps.push([x, wallTop - 2]); }
        }
      }

      for (const [px, pc] of poles) for (let y = wl0 - 8; y < wl0; y++) sp(px, y, y === wl0 - 8 ? ev(hx('#e0b040')) : ev(mix(pc[((y - wl0) >> 1) & 1], amb, y > wl0 - 3 ? 0.3 : 0)));
      const W5 = C.water, waterAt = y => W5[Math.min(4, Math.floor((y - wl0) / (n - wl0) * 5))];

      // ---- Gondola hull & crew
      const GW = 38, GH = 24, lr = 21, q0 = 2, Lg = 33;
      const HB = [hx('#14121e'), hx('#1e1c2c'), hx('#2e2c40'), mix(hx('#505478'), key, 0.2), mix(hx('#8e94b8'), key, 0.35)].map(c => (night ? mix(c, key, 0.08) : c));
      const gold = lit5(hx(liveryK === 'Gold Trim' ? '#f0be48' : '#d8a440'), key, amb);
      const silver = lit5(hx('#c8d0dc'), key, amb);
      const red = lit5(hx(liveryK === 'Emerald' ? '#2c7664' : '#b8283a'), key, amb);
      const wood = lit5(hx('#a0703e'), key, amb);
      const pal = {
        HB, gold, silver, red, wood, ink, lampOn: night, lampC: C.lamp, cream: hx('#f4ead8'),
        coatA: lit5(hx(R.pick(['#e86a4a', '#4a8ad0', '#f0c040', '#5aa070'])), key, amb),
        coatB: lit5(hx(R.pick(['#3a4a7a', '#7a3a4a', '#2e5e4a'])), key, amb),
        skinA: hx(R.pick(SKIN)), skinB: hx(R.pick(SKIN)),
        hatA: lit5(hx(R.pick(['#e88a6a', '#e8c870', '#7ab0d8'])), key, amb),
        hairB: mix(hx(R.pick(['#3a2a22', '#6a4430', '#2a2430', '#a86c3a'])), amb, 0.15),
      };
      const { Hs, gunAt, qf, fT } = buildGondolaHull(GW, GH, lr, q0, Lg, pal, compK, seed, R);
      const qg = q0 + 2, gT = gunAt(2 / (Lg - 1));
      const stripe = { Blue: hx('#2e5ea8'), Crimson: hx('#c0303a'), Emerald: hx('#247664'), 'Gold Trim': hx('#d89c2e') }[liveryK];
      const GC = {
        y: mix(hx('#e4c070'), key, 0.15), Y: mix(hx('#f0d488'), key, 0.3), r: stripe,
        h: mix(hx('#3a2a24'), amb, 0.1), s: hx('#c48460'), e: ink,
        W: night ? mix(hx('#ece8de'), key, 0.12) : mix(hx('#f8f4ec'), key, 0.15),
        S: night ? mix(stripe, key, 0.12) : stripe, p: mix(hx('#22243a'), amb, 0.1), k: hx('#1a1620'),
      };
      const Wk = new Uint32Array(GW * GH), WL = { n: GW, d: Wk };
      const OW = lit5(hx('#c89a5c'), key, amb);
      const ox0 = Math.round(n * (g.home ? 0.5 : R.range(0.44, 0.56))) - Math.round(GW / 2), oy = gwl - lr;
      const noteC = night ? C.lamp[2] : mix(stripe, ink, 0.2);
      const buntC = ['#e44840', '#f4c642', '#3c8cd4', '#ec78a8'].map(hx);
      const gulls = sceneK === 'Lagoon Quay' ? Array.from({ length: 2 }, (_, i) => ({ x: R.range(4, 34), y: R.range(3, 10), spd: R.range(1.4, 2.4), ph: i * 2.1 })) : [];
      const ambParts = atmosK === 'Petals' || atmosK === 'Fireflies' || atmosK === 'Carnival'
        ? Array.from({ length: 10 }, (_, i) => ({ x: R.range(0, n), y: R.range(0, n - 3), spd: R.range(1.2, 3.2), ph: i * 1.3, c: atmosK === 'Fireflies' ? hx('#ffd66e') : atmosK === 'Carnival' ? buntC[i & 3] : (i & 1 ? hx('#f6a4b8') : hx('#fcf2e8')) }))
        : [];

      // Interaction state (never reads R!)
      let songT = -99, lastT = 0, evId = 0, steerX = 0, oarPhase = 0;
      const ripples = [], tossed = [];
      const rfGold = ramp(['#9e6818', '#dca22c', '#ffd658', '#fff4b8']);
      const rfSilk = ramp(['#961e30', '#dc3448', '#ff6e78']);
      const rfCat = ramp(['#9c5024', '#d87a38', '#f2a858', '#f8efe0']);
      const rfFish = ramp(['#c85c1c', '#f49830', '#ffe278']);

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          songT = t; evId++;
          ripples.push({ x: tx, y: Math.max(wl0 + 2, ty), t0: t });
          if (ripples.length > 6) ripples.shift();
          for (let k = 0; k < 5; k++) {
            tossed.push({
              x: tx, y: ty,
              vx: (K.hash(evId, k, 11) - 0.5) * 7,
              vy: -3.2 - K.hash(evId, k, 19) * 3,
              t0: t, c: k & 1 ? hx('#f24c58') : hx('#ffd678'),
            });
          }
          if (tossed.length > 20) tossed.splice(0, tossed.length - 20);
        }
        if (g.sound && t - songT < 3) for (let k = 0; k < SONG_NOTES.length; k++) { const tk = songT + k * 0.38; if (lastT < tk && t >= tk) g.sound.note(SONG_NOTES[k], { dur: 0.36, vel: 0.32, wave: 'triangle' }); }
        const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
        lastT = t;
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        let dragBoost = 1;
        if (dragging) {
          steerX += (cl((mx - n * 0.5) * 0.34, -5.5, 5.5) - steerX) * 0.25;
          dragBoost = mx >= n * 0.42 ? 1.9 : -0.65;
        } else {
          steerX *= 0.9;
        }
        oarPhase = wrap(oarPhase + dt * 0.27 * dragBoost, 1);

        d.set(bg);
        for (const c of clouds) { const span = n + 3 * c.w, cx = wrap(c.x + t * 0.25, span) - 1.5 * c.w; cloud(g, cx, c.y, c.w, cloudC, wl0 - 5); }
        const sOff = Math.floor(t * (0.45 + (dragging ? 0.35 : 0)));
        for (let y = 0; y < wl0; y++) { const row = y * SW; for (let x = 0; x < n; x++) { const c = strip[row + wrap(x + sOff, SW)]; if (c) d[y * n + x] = c; } }
        if (night) for (const [lx, ly] of lamps) { const x = wrap(lx - sOff, SW); if (x < n + 4 || x > SW - 4) { const sx = x > SW - 4 ? x - SW : x; K.glow(g, sx + 0.5, ly + 0.5, 4, C.lamp[1], 2, 0.26); put(g, sx, ly, C.lamp[2]); } }
        for (const gl of gulls) { const gx = wrap(gl.x + t * gl.spd, n + 6) - 3; K.blit(g, GULL[Math.floor(t * 3.5 + gl.ph) & 1], gx, gl.y + Math.sin(t * 2 + gl.ph), { '#': hx('#f4f2ec') }); }
        if (atmosK === 'Carnival') {
          for (let x = 0; x < n; x++) {
            const by = 2 + Math.round(Math.sin(x * Math.PI / n) * 3.5);
            mixAt(g, x, by, ink, 0.5);
            if (x % 4 === 1) { const bc = buntC[(x >> 2) & 3]; put(g, x, by + 1, bc); put(g, x + 1, by + 1, bc); put(g, x, by + 2, bc); }
          }
        }
        // Canal reflection & poles
        mirror(g, wl0, C.refl, t, waterAt, 1, seed);
        for (const [px, pc] of poles) { const x = wrap(px - sOff, SW); if (x < n) for (let y = wl0; y < wl0 + 3; y++) put(g, x, y, ev(mix(pc[((y - wl0) >> 1) & 1], amb, 0.4))); }
        sheen(g, wl0, t, 0.45, night ? 0.14 : 0.22, key, seed);

        const ox = Math.round(ox0 + steerX), sternX = ox + q0, qlx = ox + q0 + 26;
        // Wake behind stern (amplified when surging)
        const wakeLen = dragging && dragBoost > 1 ? 26 : 18;
        for (let k = 1; k < wakeLen; k++) {
          const x = sternX - k; if (x < 0) break;
          const spread = Math.min(4.2, k * 0.22), fade = 1 - k / wakeLen;
          for (let y = Math.round(gwl - spread * 0.5); y <= Math.round(gwl + 1 + spread); y++) {
            if (y <= wl0 || y >= n) continue;
            const i = y * n + x, sx = cl(x + ((y + Math.floor(t * 4)) & 1 ? 2 : -2), 0, n - 1);
            d[i] = mix(d[i], d[y * n + sx], 0.58 * fade);
          }
          for (const [yy, a] of [[gwl + 1 + spread, 0.58], [gwl - spread * 0.5, 0.36]]) {
            const y = Math.round(yy); if (y > wl0 && y < n && K.hash(k + Math.floor(t * 3), y, seed) < 0.78) d[y * n + x] = mix(d[y * n + x], mix(hx('#eef4f4'), key, 0.2), a * fade * (night ? 0.55 : 1));
          }
        }
        // Interactive tap water ripples & drag trail on water
        for (const rp of ripples) {
          const a = (t - rp.t0) / 1.4; if (a < 0 || a > 1) continue;
          ring(g, rp.x, rp.y, 1.4 + a * 6.5, 0.8 + a * 2.5, mix(hx('#f4f8fa'), key, 0.3), 0.85 * (1 - a));
        }
        if (dragging) {
          ring(g, mx, Math.max(wl0 + 2, my), 2.5, 1.2, key, 0.78);
          mixAt(g, mx, my, key, 0.9);
        }
        // Gondolier & oar
        Wk.set(Hs);
        const ph = oarPhase, push = ph < 0.62 ? sm(ph / 0.62) : 1 - sm((ph - 0.62) / 0.38), lean = push > 0.5 ? 1 : 0;
        K.blit(WL, GONDOLIER, qg - 2, gT - 15, (ch, q, r) => (r < 11 && lean && ch ? 0 : GC[String.fromCharCode(ch)]));
        if (lean) K.blit(WL, GONDOLIER, qg - 1, gT - 15, (ch, q, r) => (r < 11 ? GC[String.fromCharCode(ch)] : 0));
        const hX = qg + 3 + lean + Math.round(push * 2), hY = gT - 7;
        const bX = qf + 7 - Math.round(push * 4), bY = lr + (ph < 0.62 ? 1 : 0);
        line(WL, hX, hY, bX, bY, (x, y) => { if (y <= lr) put(WL, x, y, y < fT ? OW[3] : OW[2]); });
        line(WL, hX, hY, hX - 2, hY - 3, (x, y) => put(WL, x, y, OW[3]));
        put(WL, bX, lr, OW[1]); put(WL, bX - 1, lr, OW[1]);
        line(WL, qg + 2 + lean, gT - 9, hX, hY, (x, y) => put(WL, x, y, GC.W));
        put(WL, hX, hY, GC.s); put(WL, hX + 1, hY + 1, GC.s);
        stampRefl(g, Wk, GW, GH, ox, oy, gwl, night ? 0.42 : 0.55, t, W5[2]);
        stamp(g, Wk, GW, GH, ox, oy, ink, gwl);
        if (atmosK === 'Carnival') { put(g, ox + q0 + Lg, oy + gunAt(1) - 6, buntC[0]); put(g, ox + q0 + Lg + 1, oy + gunAt(1) - 6, buntC[1]); }
        // Oar blade rings
        const rx = ox + bX, rr = ph < 0.62 ? 1 + ph * 4 : 0;
        if (rr) for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) mixAt(g, rx + sd * (rr + k), gwl + 1, hx('#e8f2f2'), 0.6 - ph * 0.55);
        // Bow lantern at night (clean focal glow!)
        if (night) {
          const lT = gunAt(26 / (Lg - 1)), ly = oy + lT - 6;
          K.glow(g, qlx + 0.5, ly + 1, 7, C.lamp[1], 4, 0.42);
          put(g, qlx, ly - 1, ink); put(g, qlx + 1, ly - 1, ink); put(g, qlx, ly, C.lamp[3]); put(g, qlx + 1, ly, C.lamp[2]); put(g, qlx, ly + 1, C.lamp[2]); put(g, qlx + 1, ly + 1, C.lamp[1]); put(g, qlx, ly + 2, gold[1]); put(g, qlx + 1, ly + 2, gold[1]);
          for (let y = gwl + 1; y < n; y++) if (K.hash(y, Math.floor(t * 3), seed) < 0.72) { const w = 1 + ((y - gwl) >> 2), xs = qlx + Math.round(Math.sin(y + t * 2)); for (let x = xs - w + 1; x < xs + w; x++) mixAt(g, x, y, C.lamp[1], 0.58 - (y - gwl) * 0.06); }
        }
        // Ambient atmosphere: Rain / Petals / Fireflies / Carnival confetti
        if (atmosK === 'Rain') {
          const rCol = mix(hx('#c8dcf0'), key, 0.2);
          for (let k = 0; k < 14; k++) {
            const x = wrap(K.hash(k, 1, seed) * n - t * 6, n), y = wrap(K.hash(k, 2, seed) * n + t * 18, n);
            mixAt(g, x, y, rCol, 0.65); mixAt(g, x - 1, y + 1, rCol, 0.35);
          }
          for (let k = 0; k < 3; k++) {
            const a = frac(t * 1.1 + k * 0.33);
            const sx = 4 + Math.floor(K.hash(k, Math.floor(t * 1.1 + k * 0.33), seed) * (n - 8));
            const sy = wl0 + 2 + Math.floor(K.hash(k + 9, Math.floor(t * 1.1), seed) * (n - wl0 - 4));
            ring(g, sx, sy, 0.8 + a * 2.4, 0.4 + a * 0.9, rCol, 0.6 * (1 - a));
          }
        } else if (ambParts.length) {
          for (const p of ambParts) {
            if (atmosK === 'Fireflies') {
              let fx = wrap(p.x + Math.sin(t * 0.9 + p.ph) * 4, n), fy = cl(p.y + Math.cos(t * 1.2 + p.ph) * 2.5, 4, n - 3);
              if (dragging) { fx += (mx - fx) * 0.18; fy += (my - fy) * 0.18; }
              const gl = 0.45 + 0.55 * Math.sin(t * 3.5 + p.ph);
              mixAt(g, fx, fy, p.c, gl); mixAt(g, fx + 1, fy, p.c, gl * 0.35);
            } else {
              const px = wrap(p.x - t * p.spd + Math.sin(t * 2 + p.ph) * 1.5, n), py = wrap(p.y + t * (p.spd * 1.4), n);
              mixAt(g, px, py, p.c, 0.85);
            }
          }
        }
        // Tossed rose petals & song notes
        for (const pt of tossed) {
          const a = (t - pt.t0) / 2.2; if (a < 0 || a > 1) continue;
          const px = pt.x + pt.vx * a + Math.sin(a * 7) * 1.2, py = pt.y + pt.vy * a + a * a * 9;
          put(g, Math.round(px), Math.round(py), pt.c);
        }
        if (t - songT < 3.6) for (let k = 0; k < 4; k++) {
          const a = (t - songT - k * 0.4) / 2.2; if (a < 0 || a > 1) continue;
          const nx = ox + qg + 4 + k * 2 + Math.sin(a * 6 + k) * 1.5, ny = oy + gT - 17 - a * 11;
          K.blit(g, NOTE, nx, ny, { '#': mix(noteC, d[cl(Math.round(ny), 0, n - 1) * n + cl(Math.round(nx), 0, n - 1)], a * a) });
        }
        if (rf.tier === 1) {
          // Rare · Golden Ferro: gilded prow ornament, fluttering crimson tassel & gleaming glint
          const px = ox + q0 + Lg - 1, py = oy + gunAt(1);
          for (let r = -5; r <= 0; r++) {
            put(g, px, py + r, rfGold[r < -3 ? 3 : 2]);
            put(g, px + 1, py + r, rfGold[r < -2 ? 2 : 1]);
          }
          put(g, px + 2, py - 4, rfGold[3]); put(g, px + 2, py - 3, rfGold[2]); put(g, px + 2, py - 1, rfGold[2]);
          const sway = Math.sin(t * 4.5) > 0 ? 1 : 0;
          put(g, px - 1, py - 2, rfSilk[2]); put(g, px - 1 - sway, py - 1, rfSilk[1]); put(g, px - 2 - sway, py, rfSilk[0]);
          const gl = Math.floor(t * 5) % 6;
          if (gl < 2) {
            const gx = px + 1, gy = py - 5 + gl * 2;
            put(g, gx, gy, rfGold[3]); mixAt(g, gx - 1, gy, rfGold[3], 0.7); mixAt(g, gx + 1, gy, rfGold[3], 0.7); mixAt(g, gx, gy - 1, rfGold[3], 0.7);
          }
        } else if (rf.tier === 2) {
          // Secret · Canal Cat: perched ginger cat on the bow watching a leaping golden fish
          const cx = ox + q0 + Lg - 6, cy = oy + gunAt(0.84) - 1;
          put(g, cx, cy - 4, rfCat[2]); put(g, cx + 2, cy - 4, rfCat[2]);
          put(g, cx, cy - 3, rfCat[1]); put(g, cx + 1, cy - 3, rfCat[2]); put(g, cx + 2, cy - 3, rfCat[1]);
          const blink = frac(t * 0.4) > 0.92;
          put(g, cx + 2, cy - 3, blink ? rfCat[1] : rfGold[3]);
          put(g, cx - 1, cy - 2, rfCat[1]); put(g, cx, cy - 2, rfCat[2]); put(g, cx + 1, cy - 2, rfCat[3]);
          put(g, cx - 1, cy - 1, rfCat[0]); put(g, cx, cy - 1, rfCat[1]); put(g, cx + 1, cy - 1, rfCat[3]);
          const tw = Math.sin(t * 4.2) > 0 ? -1 : 0;
          put(g, cx - 2, cy - 2 + tw, rfCat[2]); put(g, cx - 3, cy - 3 + tw, rfCat[1]);
          const fp = frac(t * 0.55);
          if (fp < 0.72) {
            const u = fp / 0.72, fx = Math.round(ox + q0 + Lg + 1 + u * 5), fy = Math.round(gwl - Math.sin(u * Math.PI) * 5.5);
            put(g, fx, fy, rfFish[2]); put(g, fx - 1, fy, rfFish[1]); put(g, fx + 1, fy + (u > 0.5 ? 1 : -1), rfFish[0]);
            if (u < 0.18 || u > 0.82) ring(g, fx, gwl, 1.5, 0.6, rfGold[3], 0.75);
          }
        }
        if (flip) flipRows(g);
      };
    },
  });

  // ---------------------------------------------------------------- Canal Boat
  const CB_TIME = {
    Afternoon: { sky: ramp(['#4a8ed6', '#5e9ede', '#78b0e4', '#94c2ea', '#b2d4ee']), cloud: ramp(['#a8bede', '#e2ecf6', '#ffffff']), key: hx('#fff0c8'), amb: hx('#30426c'), far: hx('#7ea8a8'),
      grass: ramp(['#2e5a34', '#3e7040', '#558a48', '#72a456', '#94bc66']), path: ramp(['#7a6a50', '#a89474', '#c8b48c']), water: ramp(['#5e8e84', '#4e8480', '#447676', '#3a6a6c', '#325e62']), refl: 0.55 },
    Misty: { sky: ramp(['#98a6c0', '#acb6c8', '#c4c6cc', '#d8d2cc', '#e8dac8']), cloud: null, key: hx('#ffe2b4'), amb: hx('#56627e'), far: hx('#b6bcc4'),
      grass: ramp(['#46604e', '#56725c', '#6c866a', '#849a7a', '#a0ae8e']), path: ramp(['#847e74', '#a49c8e', '#c0b8a8']), water: ramp(['#b4b8bc', '#9aa4aa', '#8a969e', '#7c8a94', '#70808a']), refl: 0.42, mist: hx('#dedcd6') },
    Evening: { sky: ramp(['#383a78', '#564284', '#865286', '#bc687e', '#e6906e', '#f6b878']), cloud: ramp(['#5a3a74', '#c0687a', '#ffb07a']), key: hx('#ffac64'), amb: hx('#2c2654'), far: hx('#6a4e7c'),
      grass: ramp(['#262a44', '#323a4c', '#424c50', '#5a6052', '#7a7458']), path: ramp(['#544858', '#766264', '#9a7c6c']), water: ramp(['#b87e7c', '#6e5480', '#5a4874', '#4a3e68', '#3e365e']), refl: 0.6, lamp: ramp(['#e0843e', '#ffc266', '#ffe6a8', '#fff8e4']) },
  };
  const CB_BOATS = { Green: ['#2e6a48', '#c43a30', '#f0c444'], Red: ['#a8282e', '#2e5e40', '#f0c444'], Blue: ['#2a4c8c', '#c43a30', '#f2e0aa'], Plum: ['#6a2e5c', '#2e6a5a', '#f0c444'] };
  const CB_FLOWERS = { Geraniums: ['#e83a3a', '#f47a7a'], Marigolds: ['#f49a28', '#f6c838'], Daisies: ['#f6f2e4', '#f4c838'] };
  // the steerer at the tiller, facing right: H hat, s skin, e eye, c coat, C its shade, p trousers
  const STEERER = K.spr(['..HHH.', '.HHHHH', '..sse.', '..sss.', '.cccc.', 'Ccccc.', 'Ccccc.', '.cccc.', '.pppp.', '.pp.pp']);
  // the boat dog standing on the cabin roof, facing the bow, wagging (two frames): b coat, B patches, e eye, n nose, t tail
  const ROOF_DOG = [
    K.spr(['......bb.', 't.....bbe', '.t...bbbn', '.bbbbbbb.', '.bBBBBbb.', '.b.b.b.b.']),
    K.spr(['t.....bb.', '.t....bbe', '..t..bbbn', '.bbbbbbb.', '.bBBBBbb.', '.b.b.b.b.']),
  ];
  // a duck, side on, facing right: G head, e eye, Y bill, w neck ring, C chest, B back, b belly shade, t tail
  const DUCK = K.spr(['....GG..', '....GeYY', 'tBBBwC..', '.BBBBCC.', '..bbbb..']);
  const DUCK_HEN = { G: '#8a6a48', Y: '#d8963a', w: '#9a7a58', C: '#9a7650', B: '#a8865e', b: '#76603e', t: '#5a4630' };
  // a duckling paddling behind her: h fluffy head and back, e eye, Y bill, b its shade
  const DUCKLING = K.spr(['..heY', 'hhhh.', '.bb..']);


  // ---------------------------------------------------------------- Paddle Steamer
  const PS_TIME = {
    Day: { sky: ramp(['#3c84d4', '#5096dc', '#6aa8e2', '#88bcea', '#a8d0f0']), cloud: ramp(['#a6bedf', '#e0ebf6', '#fffaf4']), key: hx('#fff2d0'), amb: hx('#2a3c6c'), haze: hx('#9cc0dc'),
      hills: ramp(['#2e5a48', '#3e6e52', '#548460', '#6e9a6a', '#8cb07a']), water: ramp(['#9ccae6', '#5a9ccc', '#468ac0', '#3a7ab2', '#326ca4', '#2c6098']), refl: 0.42 },
    Morning: { sky: ramp(['#6c8cc4', '#8aa2cc', '#aab8d0', '#cccad0', '#e8d6c8', '#f4dec4']), cloud: ramp(['#a8a8c4', '#e8d8d4', '#fff4e8']), key: hx('#ffe0b0'), amb: hx('#46507c'), haze: hx('#c4c6d4'),
      hills: ramp(['#4a5a78', '#586a84', '#6a7c8e', '#80909a', '#9aa6a4']), water: ramp(['#e6dcd0', '#a8b4c8', '#96a6be', '#8698b4', '#788aa8', '#6c7e9e']), refl: 0.45 },
    Sunset: { sky: ramp(['#34367a', '#523e86', '#7e4c88', '#b45e80', '#e07e72', '#f6a86e', '#fcc87c']), cloud: ramp(['#5a3872', '#c0607a', '#ffb478']), key: hx('#ffa860'), amb: hx('#28204e'), haze: hx('#9a5c88'),
      hills: ramp(['#221e46', '#2c2650', '#3a2e5a', '#4c3a64', '#62486c']), water: ramp(['#f0a874', '#8a5a88', '#6a4a7e', '#563e74', '#48366a', '#3c3060']), refl: 0.5, sun: ramp(['#ff9c58', '#ffd27a', '#fff2c8']) },
    Twilight: { sky: ramp(['#0c1230', '#141c44', '#20285a', '#32366e', '#4c4680']), cloud: ramp(['#1a2248', '#343868', '#585284']), key: hx('#ffc46e'), amb: hx('#101634'), haze: hx('#363c68'),
      hills: ramp(['#121632', '#1a2040', '#242c50', '#303860', '#3e4672']), water: ramp(['#2a345c', '#202a50', '#1a2446', '#151e3c', '#111834', '#0e142c']), refl: 0.54, lamp: ramp(['#d87e34', '#ffc060', '#ffe49c', '#fff6dc']) },
    Storm: { sky: ramp(['#202a3e', '#2c3a50', '#3e4e66', '#58687e', '#7a8a9c']), cloud: ramp(['#1e2638', '#38465a', '#68788c']), key: hx('#ffe2a8'), amb: hx('#1e263c'), haze: hx('#586a7e'),
      hills: ramp(['#1c2a34', '#263842', '#344850', '#445860', '#586c72']), water: ramp(['#5c7284', '#3c566c', '#30485e', '#263c52', '#1e3246', '#18283a']), refl: 0.36, lamp: ramp(['#d88238', '#ffc464', '#ffe8a8', '#fff8e0']) },
  };
  const PS_LIVERY = {
    Classic: ['#26242e', '#f2eee2', '#d8402e', '#26242e', '#d8402e'],
    Navy: ['#24386a', '#f2eadc', '#f0c038', '#26242e', '#f0c038'],
    Emerald: ['#265642', '#f2eee2', '#e8d8b0', '#222832', '#d8a440'],
    Maroon: ['#6a2232', '#f2eadc', '#e8dcc4', '#5a1e2e', '#d8a440'],
  };
  const PASSENGER = [K.spr(['.HH.', 'HHHH', 'sese', '.ss.', 'cccc', 'cccc']), K.spr(['.HH.', 'HssH', 'Hese', '.ss.', 'cccc', 'cccc']), K.spr(['HHHH', '.HH.', 'sess', '.ss.', 'cccc', 'cccc'])];

  // Builds the steamer sprite into Ss (40x28) for any of the 5 distinct vessel types
  function buildSteamerSprite(type, SWd, SH, sr, P5) {
    const Ss = new Uint32Array(SWd * SH), pp = (q, r, c) => { if (q >= 0 && r >= 0 && q < SWd && r < SH) Ss[r * SWd + q] = c; };
    const { HU, SA, FU, TP, TR, BT, glass, glassHi, brass, awn, deckSh, litWin, lampC } = P5;
    const winC = litWin && lampC ? lampC[1] : glass, winHi = litWin && lampC ? lampC[2] : glassHi;
    let funnels = [{ q: 20, top: sr - 21 }], wcx = 15.5, wcy = sr - 1, WR = 5.0, sternWheel = false;
    let pasQs = [7, 12], railA = 5, railB = 33, bowMast = 35, sternStaff = 3, awningA = 5, awningB = 16;

    if (type === 'Sternwheeler') {
      sternWheel = true; wcx = 6.5; wcy = sr - 2; WR = 4.6;
      funnels = [{ q: 26, top: sr - 22 }];
      // Long flat-bottomed riverboat hull
      for (let k = 0; k < 4; k++) { const y = sr - 3 + k, a = [10, 10, 11, 12][k], b = [37, 36, 35, 34][k]; for (let q = a; q <= b; q++) pp(q, y, k === 0 ? SA[4] : k === 3 ? BT[2] : k === 1 ? HU[3] : HU[2]); }
      // Two-story white riverboat saloon
      for (let q = 11; q <= 32; q++) for (let y = sr - 7; y <= sr - 4; y++) pp(q, y, y === sr - 7 ? SA[4] : q === 32 ? SA[1] : SA[3]);
      for (let q = 13; q <= 30; q += 3) { pp(q, sr - 6, winHi); pp(q + 1, sr - 6, winC); pp(q, sr - 5, winC); pp(q + 1, sr - 5, winC); }
      for (let q = 13; q <= 29; q++) for (let y = sr - 12; y <= sr - 8; y++) pp(q, y, y === sr - 12 ? TR[3] : y === sr - 8 ? SA[2] : SA[3]);
      for (let q = 15; q <= 27; q += 3) { pp(q, sr - 11, winHi); pp(q + 1, sr - 11, winC); pp(q, sr - 10, winC); }
      // High glass pilothouse on top
      for (let q = 17; q <= 23; q++) for (let y = sr - 17; y <= sr - 13; y++) pp(q, y, y === sr - 17 ? TR[2] : y === sr - 16 ? (q === 23 ? winHi : winC) : SA[3]);
      // Tall forward funnel + brass whistle
      const fq = 26, fTop = sr - 22;
      for (let y = fTop; y < sr - 12; y++) for (let q = 0; q < 3; q++) pp(fq + q, y, y < fTop + 2 ? TP[2] : y === fTop + 3 ? TR[3] : q === 0 ? FU[3] : q === 2 ? FU[1] : FU[2]);
      pp(fq + 3, fTop + 4, brass[3]); pp(fq + 3, fTop + 5, brass[2]);
      pasQs = [14, 29]; railA = 11; railB = 34; bowMast = 36; sternStaff = 11; awningA = -1; awningB = -1;
    } else {
      // Side-wheeler hulls (Lake Classic / Twin Funnel / Showboat / Mail Packet)
      for (let k = 0; k < 4; k++) { const y = sr - 3 + k, a = [3, 3, 4, 6][k], b = [36, 35, 34, 32][k]; for (let q = a; q <= b; q++) pp(q, y, k === 0 ? SA[4] : k === 3 ? BT[2] : k === 1 ? HU[3] : HU[2]); }
      // Lower saloon
      for (let q = 7; q <= 30; q++) for (let y = sr - 7; y <= sr - 4; y++) pp(q, y, y === sr - 7 ? SA[4] : q === 30 ? SA[1] : y === sr - 4 ? SA[2] : SA[3]);
      for (let q = 9; q <= 27; q += 3) { pp(q, sr - 6, winHi); pp(q + 1, sr - 6, winC); pp(q, sr - 5, winC); pp(q + 1, sr - 5, winC); }
      if (type === 'Twin Funnel') {
        funnels = [{ q: 16, top: sr - 21 }, { q: 22, top: sr - 20 }];
        for (const f of funnels) for (let y = f.top; y < sr - 7; y++) for (let q = 0; q < 3; q++) pp(f.q + q, y, y < f.top + 2 ? TP[q === 0 ? 3 : 2] : y === f.top + 3 ? TR[3] : q === 0 ? FU[3] : q === 2 ? FU[1] : FU[2]);
        pp(25, sr - 16, brass[3]); pp(25, sr - 15, brass[2]);
        for (let q = 26; q <= 30; q++) for (let y = sr - 12; y <= sr - 8; y++) pp(q, y, y === sr - 12 ? TR[2] : y === sr - 11 ? (q === 30 ? winHi : winC) : SA[3]);
        awningA = 5; awningB = 14; pasQs = [7, 11];
      } else if (type === 'Showboat') {
        funnels = [{ q: 17, top: sr - 22 }, { q: 23, top: sr - 22 }];
        for (let q = 6; q <= 29; q++) for (let y = sr - 13; y <= sr - 8; y++) pp(q, y, y === sr - 13 ? brass[4] : y === sr - 12 ? TR[3] : SA[3]);
        for (let q = 8; q <= 26; q += 4) { pp(q, sr - 11, winHi); pp(q + 1, sr - 11, winC); pp(q, sr - 10, winC); pp(q + 1, sr - 10, winC); }
        for (const f of funnels) {
          for (let y = f.top; y < sr - 13; y++) for (let q = 0; q < 3; q++) pp(f.q + q, y, y === f.top ? brass[4] : y === f.top + 2 ? TR[3] : q === 0 ? FU[3] : q === 2 ? FU[1] : FU[2]);
          pp(f.q - 1, f.top, brass[3]); pp(f.q + 3, f.top, brass[3]);
        }
        pp(26, sr - 18, brass[4]);
        awningA = -1; awningB = -1; pasQs = [7, 11];
      } else if (type === 'Mail Packet') {
        funnels = [{ q: 19, top: sr - 20 }];
        for (let y = sr - 20; y < sr - 7; y++) for (let q = 0; q < 3; q++) pp(19 + q, y, y < sr - 18 ? TP[2] : y === sr - 16 ? brass[4] : q === 0 ? FU[3] : FU[2]);
        pp(22, sr - 15, brass[3]);
        // Bowsprit extending from prow + forward cargo boom
        for (let q = 0; q < 4; q++) pp(36 + q, sr - 4 - (q >> 1), brass[2]);
        for (let q = 24; q <= 28; q++) for (let y = sr - 11; y <= sr - 8; y++) pp(q, y, y === sr - 11 ? HU[3] : y === sr - 10 ? winHi : SA[3]);
        awningA = -1; awningB = -1; pasQs = [9, 13];
      } else {
        // Lake Classic
        const fq = 20, fTop = sr - 21;
        for (let y = fTop; y < sr - 7; y++) for (let q = 0; q < 3; q++) pp(fq + q, y, y < fTop + 2 ? TP[q === 0 ? 3 : 2] : y === fTop + 3 ? TR[3] : q === 0 ? FU[3] : q === 2 ? FU[1] : FU[2]);
        pp(fq + 3, fTop + 4, brass[3]); pp(fq + 3, fTop + 5, brass[2]);
        for (let q = 25; q <= 29; q++) for (let y = sr - 12; y <= sr - 8; y++) pp(q, y, y === sr - 12 ? TR[2] : y === sr - 11 ? (q === 29 ? winHi : winC) : q === 29 ? SA[2] : SA[3]);
      }
      if (awningA > 0) {
        for (let q = awningA; q <= awningB; q++) { pp(q, sr - 15, (q >> 1) & 1 ? SA[4] : awn[3]); pp(q, sr - 14, (q >> 1) & 1 ? SA[2] : awn[2]); }
        for (let q = awningA + 1; q <= awningB - 1; q++) for (let y = sr - 13; y < sr - 7; y++) pp(q, y, deckSh);
      }
    }
    return { Ss, funnels, wcx, wcy, WR, sternWheel, pasQs, railA, railB, bowMast, sternStaff, awningA, awningB };
  }

  function makeSteamerLeg(leg, g) {
    const { n, d } = g, R = leg.R, seed = R.int(1, 999);
    const hor = R.int(22, 25), swl = R.int(33, 35);
    const SWd = 40, SH = 28, sr = 25;
    const flip = R.bool(0.5);
    let whT = -99, lastT = 0, evId = 0, throttle = 1, wheelAng = 0, boatShift = 0;
    const splashes = [], rings = [];

    if (leg.id === 0) {
      // ---------------- Legendary 0: Damascus Ironclad (Metal · Forged Damascus Steel)
      const alloyK = wpick(R, [['Cold Damascus', 1], ['Molten Fold', 1], ['Bismuth Chrome', 1]]);
      const grainK = wpick(R, [['Wave Twist', 1], ['Feather Forge', 1], ['Raindrop Steel', 1]]);
      const armorK = wpick(R, [['Twin Stack', 1], ['Sternclad', 1], ['Dreadnought', 1]]);
      T(g, 'Edition', 'Legendary · ' + leg.name);
      T(g, 'Alloy', alloyK); T(g, 'Grain', grainK); T(g, 'Armor', armorK);

      const DP = {
        'Cold Damascus': {
          sky: ramp(['#070a14', '#0e1424', '#182238', '#26344e', '#3a4c6c']),
          steel: ramp(['#121826', '#263246', '#4c5e78', '#8ca2be', '#dce8f8', '#f6fbff']),
          acc: ramp(['#1c5680', '#3494c8', '#70d2ff', '#c8f0ff']),
          water: ramp(['#1c283c', '#141e30', '#0e1626', '#0a101c', '#070b14']),
        },
        'Molten Fold': {
          sky: ramp(['#0a0812', '#161120', '#241a2e', '#38263a', '#523442']),
          steel: ramp(['#14131c', '#262634', '#484a5e', '#848ca2', '#cdd6e6', '#f2f6ff']),
          acc: ramp(['#a82810', '#e85c18', '#ff9e2c', '#ffea90']),
          water: ramp(['#221c2a', '#191522', '#12101a', '#0c0b14', '#080810']),
        },
        'Bismuth Chrome': {
          sky: ramp(['#070818', '#10122a', '#1b1d40', '#292a58', '#3c3a74']),
          steel: ramp(['#121528', '#282e4a', '#4e587c', '#909ec4', '#dce6ff', '#f8fcff']),
          acc: ramp(['#24a8d8', '#68ecff', '#c274ff', '#ffe074']),
          water: ramp(['#1b203c', '#131730', '#0d1024', '#090b1a', '#060814']),
        },
      }[alloyK];

      const inkC = DP.sky[0];
      // Damascus wave field helper (precomputed in make!)
      const damVal = (x, y) => {
        if (grainK === 'Wave Twist') return Math.sin(y * 0.9 + Math.sin(x * 0.34 + seed) * 2.5 + x * 0.17);
        if (grainK === 'Feather Forge') return Math.sin(Math.abs(x - 20) * 0.72 - y * 0.58 + Math.sin(y * 0.42 + seed) * 1.7);
        const rx = ((x + seed) % 12) - 6, ry = ((y + seed) % 10) - 5;
        return Math.sin(Math.hypot(rx, ry) * 1.6 + Math.sin(x * 0.25 + y * 0.2) * 1.1);
      };

      const bg = new Uint32Array(n * n), G0 = { n, d: bg };
      K.bands(G0, 0, hor, DP.sky);
      // Forged metallic sky sheen & dark iron mountain crags on the horizon
      for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
        const dv = damVal(x * 0.65, y * 0.65);
        if (dv > 0.52) bg[y * n + x] = mix(bg[y * n + x], DP.steel[3], (dv - 0.52) * 0.28);
      }
      // Dramatic forged-moon / specular forge break behind crags
      const litX = R.int(10, 30), litY = R.int(5, 9);
      K.glow(G0, litX, litY, 9, alloyK === 'Molten Fold' ? DP.acc[1] : DP.steel[4], 4, 0.32);
      K.ell(G0, litX, litY, 2.4, 2.4, (x, y, nx) => (nx < 0.3 ? DP.steel[5] : DP.acc[2]));
      // Distant dark-slate iron peaks along horizon (low contrast so the razor-silver ironclad pops!)
      for (let x = 0; x < n; x++) {
        const ph = Math.round(3 + 4.2 * Math.abs(Math.sin(x * 0.16 + seed)) + 1.6 * Math.sin(x * 0.42));
        const top = Math.max(5, hor - ph);
        for (let y = top; y < hor; y++) {
          const ridge = y === top;
          const dv = damVal(x, y);
          bg[y * n + x] = ridge ? DP.steel[2] : dv > 0.4 ? DP.steel[1] : DP.sky[1];
        }
      }

      const shipType = armorK === 'Sternclad' ? 'Sternwheeler' : armorK === 'Dreadnought' ? 'Showboat' : 'Twin Funnel';
      const P5 = {
        HU: [DP.steel[0], DP.steel[1], DP.steel[2], DP.steel[4], DP.steel[5]],
        SA: [DP.steel[1], DP.steel[2], DP.steel[3], DP.steel[4], DP.steel[5]],
        FU: [DP.steel[0], DP.steel[1], DP.steel[2], DP.steel[4], DP.steel[5]],
        TP: [DP.steel[0], DP.steel[1], DP.steel[2], DP.steel[3], DP.steel[4]],
        TR: [DP.acc[0], DP.acc[1], DP.acc[2], DP.acc[3], DP.steel[5]],
        BT: [DP.steel[0], DP.steel[1], DP.steel[2], DP.steel[3], DP.steel[4]],
        glass: DP.sky[0], glassHi: DP.acc[3], brass: [DP.steel[2], DP.steel[3], DP.steel[4], DP.steel[5], DP.steel[5]],
        awn: [DP.steel[1], DP.steel[2], DP.steel[3], DP.steel[4], DP.steel[5]],
        deckSh: DP.steel[0], litWin: true, lampC: [DP.acc[0], DP.acc[1], DP.acc[2], DP.acc[3]],
      };
      const st = buildSteamerSprite(shipType, SWd, SH, sr, P5);
      // Etch authentic folded Damascus steel strata + razor specular bevels directly onto the ironclad sprite!
      const isSteelMask = new Uint8Array(SWd * SH);
      for (let r = 0; r < SH; r++) for (let q = 0; q < SWd; q++) {
        const idx = r * SWd + q, c = st.Ss[idx];
        if (!c) continue;
        // Preserve glowing furnace/forge windows & accent trim
        if (c === DP.acc[1] || c === DP.acc[2] || c === DP.acc[3]) continue;
        isSteelMask[idx] = 1;
        const topEdge = r === 0 || !st.Ss[(r - 1) * SWd + q];
        const bowEdge = q === SWd - 1 || !st.Ss[r * SWd + q + 1];
        const dv = damVal(q, r);
        if (topEdge || (bowEdge && r > sr - 8)) {
          st.Ss[idx] = DP.steel[5];
        } else if (dv > 0.56) {
          st.Ss[idx] = alloyK === 'Bismuth Chrome' ? mix(DP.steel[4], DP.acc[(q + r) & 3], 0.42) : DP.steel[4];
        } else if (dv > 0.12) {
          st.Ss[idx] = DP.steel[3];
        } else if (dv > -0.38) {
          st.Ss[idx] = DP.steel[2];
        } else {
          st.Ss[idx] = alloyK === 'Molten Fold' && dv < -0.82 && r > sr - 9 ? DP.acc[2] : DP.steel[1];
        }
      }

      const ox0 = R.int(-1, 2);
      const waterAt = y => DP.water[Math.min(4, Math.floor((y - hor) / (n - hor) * 5))];

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          whT = t; evId++;
          rings.push({ x: tx, y: ty, t0: t }); if (rings.length > 5) rings.shift();
          for (let k = 0; k < 7; k++) splashes.push({ x: tx, y: ty, vx: (K.hash(evId, k, 3) - 0.5) * 10, vy: -3.5 - K.hash(evId, k, 5) * 4, t0: t });
          if (splashes.length > 22) splashes.splice(0, splashes.length - 22);
        }
        if (g.sound && lastT < whT + 0.01 && t >= whT) { g.sound.note(52, { dur: 1.1, vel: 0.24, wave: 'sawtooth', cutoff: 1400 }); g.sound.note(59, { dur: 1.1, vel: 0.2, wave: 'triangle', cutoff: 1800 }); }
        const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
        lastT = t;
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        const targetTh = dragging ? (mx >= n * 0.45 ? 2.3 : -1.1) : 1.0;
        throttle += (targetTh - throttle) * 0.2;
        boatShift += ((dragging ? (mx >= n * 0.45 ? 2.5 : -2.5) : 0) - boatShift) * 0.2;
        wheelAng += dt * 1.9 * throttle;

        d.set(bg);
        // Dark liquid-mercury sea with crisp cold-silver specular sheen
        mirror(g, hor, 0.56, t, waterAt, 1.1, seed);
        sheen(g, hor, t, 1.0 * Math.abs(throttle), 0.34, DP.steel[5], seed);
        sheen(g, hor + 1, t, 0.7, 0.22, DP.acc[2], seed + 9);

        const X0 = Math.round(ox0 + boatShift), Y0 = swl - sr + (Math.sin(t * 2.1) > 0.78 ? -1 : 0);
        stampRefl(g, st.Ss, SWd, SH, X0, Y0, swl, 0.48, t, DP.water[1], c => c === DP.steel[5] || c === DP.acc[3]);
        // Liquid-silver wake behind ironclad
        const dirS = throttle >= 0 ? 1 : -1;
        for (let k = 0; k < 24; k++) {
          const x = X0 + Math.round(st.wcx) - dirS * (4 + k); if (x < 0 || x >= n) break;
          const fade = 1 - k / 24;
          if (K.hash(x + Math.floor(t * 8), 1, seed) < 0.8) mixAt(g, x, swl + 1, DP.steel[5], 0.85 * fade);
          if (K.hash(x + Math.floor(t * 7), 2, seed) < 0.6) mixAt(g, x, swl + 2, DP.acc[2], 0.55 * fade);
        }
        stamp(g, st.Ss, SWd, SH, X0, Y0, inkC, swl);

        // Sweeping mirror-chrome specular glint across the forged Damascus steel plates!
        const glintU = wrap(t * 15, SWd + SH + 16) - 8;
        for (let r = 0; r < SH; r++) {
          const y = Y0 + r; if (y < 0 || y > swl) continue;
          for (let q = 0; q < SWd; q++) {
            const idx = r * SWd + q;
            if (!isSteelMask[idx]) continue;
            const dist = Math.abs((q - r * 0.65) - glintU);
            if (dist < 2.2) {
              const x = X0 + q;
              if (x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], DP.steel[5], (1 - dist / 2.2) * 0.78);
            }
          }
        }

        // Razor-sharp polished chrome steel paddle wheel inside recessed dark forged paddle box
        const cx = X0 + st.wcx, cy = Y0 + st.wcy;
        K.ell(g, cx, cy, st.WR + 1.1, st.WR + 1.1, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          if (r > 0.88) return inkC;
          if (r > 0.72) return ny < 0 ? DP.steel[5] : DP.steel[3];
          if (r < 0.28) return DP.acc[3];
          return DP.steel[0];
        });
        for (let k = 0; k < 8; k++) {
          const a = wheelAng + k * TAU / 8, ca = Math.cos(a), sa = Math.sin(a);
          const spC = sa < -0.2 ? DP.steel[5] : DP.steel[3];
          line(g, Math.round(cx), Math.round(cy), Math.round(cx + ca * (st.WR - 0.5)), Math.round(cy + sa * (st.WR - 0.5)), spC);
          put(g, Math.round(cx + ca * st.WR), Math.round(cy + sa * st.WR), sa < 0 ? DP.steel[5] : DP.acc[2]);
        }
        put(g, Math.round(cx), Math.round(cy), DP.steel[5]);

        // Dark metallic forge smoke + hot incandescent embers from funnels
        for (const f of st.funnels) for (let k = 0; k < 5; k++) {
          const a = frac(t * 0.28 * Math.max(0.7, Math.abs(throttle)) + k / 5);
          const px = X0 + f.q + 1 - a * 14 + Math.sin(a * 5 + k), py = Y0 + f.top - 1 - a * 7;
          puff(g, px, py, 1.0 + a * 2.1, [DP.steel[1], DP.steel[3]], 0.82 * (1 - a * a));
          if (a < 0.55 && ((k + Math.floor(t * 9)) & 1)) put(g, Math.round(px), Math.round(py), alloyK === 'Molten Fold' || throttle > 1.4 ? DP.acc[3] : DP.steel[5]);
        }
        // Whistle shockwave & forge sparks
        if (t - whT < 1.6) {
          const a = (t - whT) / 1.6, f0 = st.funnels[0];
          ring(g, X0 + f0.q + 3, Y0 + f0.top + 1, 1.5 + a * 9, 1.5 + a * 9, DP.steel[5], 0.9 * (1 - a));
          ring(g, X0 + f0.q + 3, Y0 + f0.top + 1, 1 + a * 5, 1 + a * 5, DP.acc[3], 0.8 * (1 - a));
        }
        for (const rp of rings) {
          const a = (t - rp.t0) / 1.2; if (a < 0 || a > 1) continue;
          ring(g, rp.x, rp.y, 1.4 + a * 6.5, 0.9 + a * 3, DP.steel[5], 0.9 * (1 - a));
        }
        for (const spk of splashes) {
          const a = (t - spk.t0) / 1.0; if (a < 0 || a > 1) continue;
          put(g, Math.round(spk.x + spk.vx * a), Math.round(spk.y + spk.vy * a + a * a * 8), a < 0.45 ? DP.steel[5] : DP.acc[2]);
        }
        if (dragging) {
          K.glow(g, mx, my, 5, DP.acc[2], 3, 0.48);
          put(g, Math.round(mx), Math.round(my), DP.steel[5]);
          ring(g, mx, my, 2.6, 1.4, DP.steel[4], 0.85);
        }
        if (flip) flipRows(g);
      };
    }

    if (leg.id === 1) {
      // ---------------- Legendary 1: Meteor Cruiser (Astral/Space · Meteor Storm Cosmos)
      const metTilt = R.range(0.46, 0.62), nebOff = R.range(0, TAU), starBias = R.range(0.25, 0.45);
      const cosK = wpick(R, [['Solar Flare', 1], ['Supernova Blue', 1], ['Crimson Eclipse', 1], ['Astral Jade', 1]]);
      const phenK = wpick(R, [['Meteor Barrage', 1], ['Twin Comets', 1], ['Eclipse Corona', 1]]);
      const vesK = wpick(R, [['Star Cruiser', 1], ['Nebula Liner', 1], ['Comet Sternwheeler', 1]]);
      T(g, 'Edition', 'Legendary · ' + leg.name);
      T(g, 'Cosmos', cosK); T(g, 'Phenomenon', phenK); T(g, 'Vessel', vesK);

      const MP = {
        'Solar Flare': {
          sky: ramp(['#050614', '#0b0c26', '#161238', '#26184c', '#3c1e5a']),
          neb: [hx('#b83878'), hx('#5444b8')],
          fire: ramp(['#a8241c', '#e65420', '#ff9c32', '#ffe078', '#fff8dc']),
          hull: ramp(['#0e1028', '#1c2046', '#343c70', '#7484bc', '#d8e6ff']),
          water: ramp(['#1a123a', '#130d2c', '#0d0920', '#080618', '#050512']),
        },
        'Supernova Blue': {
          sky: ramp(['#040714', '#081026', '#101d3c', '#1a2e56', '#284272']),
          neb: [hx('#6c44cc'), hx('#2494c8')],
          fire: ramp(['#1c5298', '#2c96e4', '#58dcff', '#b8f4ff', '#f4fcff']),
          hull: ramp(['#0a1226', '#162444', '#2a4270', '#648ec4', '#d8f0ff']),
          water: ramp(['#102042', '#0b1834', '#081228', '#060c1e', '#040814']),
        },
        'Crimson Eclipse': {
          sky: ramp(['#080412', '#140822', '#240e34', '#381642', '#52204c']),
          neb: [hx('#cc3054'), hx('#6c2888')],
          fire: ramp(['#961428', '#dc303c', '#ff7834', '#ffd068', '#fff6cc']),
          hull: ramp(['#160c20', '#281838', '#462c5c', '#88649e', '#eed8ff']),
          water: ramp(['#240e2e', '#1a0a24', '#12071a', '#0c0514', '#08040e']),
        },
        'Astral Jade': {
          sky: ramp(['#040a14', '#081524', '#0f2238', '#18344e', '#244a68']),
          neb: [hx('#249890'), hx('#6846c4')],
          fire: ramp(['#146864', '#20b2a2', '#56f0d8', '#b8fff0', '#f0fffc']),
          hull: ramp(['#081420', '#12263a', '#244460', '#588aa8', '#d2f0ff']),
          water: ramp(['#0d2438', '#091a2c', '#071322', '#050d18', '#040812']),
        },
      }[cosK];

      const inkC = MP.sky[0];
      const bg = new Uint32Array(n * n), G0 = { n, d: bg };
      K.bands(G0, 0, hor, MP.sky);
      // Swirling velvet nebula dust bands across the cosmos
      for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
        const w1 = Math.sin(x * 0.16 + y * 0.24 + nebOff) * Math.cos(x * 0.08 - y * 0.18 + nebOff * 0.7);
        if (w1 > 0.22) bg[y * n + x] = mix(bg[y * n + x], MP.neb[0], (w1 - 0.22) * 0.62);
        else if (w1 < -0.26) bg[y * n + x] = mix(bg[y * n + x], MP.neb[1], (-w1 - 0.26) * 0.52);
      }
      // Phenomenon centerpiece baked into backdrop
      if (phenK === 'Eclipse Corona') {
        const ex = R.int(12, 28), ey = R.int(7, 11);
        K.glow(G0, ex, ey, 11, MP.fire[1], 4, 0.56);
        ring(G0, ex, ey, 4.7, 4.7, MP.fire[3], 0.96);
        ring(G0, ex, ey, 5.6, 5.6, MP.fire[2], 0.62);
        K.ell(G0, ex, ey, 3.8, 3.8, () => MP.sky[0]);
      } else if (phenK === 'Twin Comets') {
        for (const [cx, cy, len] of [[R.int(7, 15), 5, 13], [R.int(22, 31), 10, 11]]) {
          K.glow(G0, cx, cy, 5, MP.fire[2], 3, 0.52);
          for (let k = 0; k < len; k++) {
            const tx = cx + k, ty = cy - Math.round(k * 0.35 + k * k * 0.018);
            mixAt(G0, tx, ty, k < 3 ? MP.fire[4] : k < 7 ? MP.fire[2] : MP.neb[0], 0.95 - k / len * 0.78);
            if (k > 0 && k < len - 2) mixAt(G0, tx, ty + 1, MP.fire[1], 0.58 * (1 - k / len));
          }
          put(G0, cx, cy, MP.fire[4]);
        }
      } else {
        // Luminous diagonal stardust river across sky for Meteor Barrage
        for (let x = 0; x < n; x++) {
          const cy = Math.round(hor - 4 - x * 0.34 + Math.sin(x * 0.22 + seed) * 2);
          for (let dy = -3; dy <= 3; dy++) {
            const yy = cy + dy;
            if (yy >= 0 && yy < hor) bg[yy * n + x] = mix(bg[yy * n + x], MP.fire[2], (1 - Math.abs(dy) / 3.5) * 0.26);
          }
        }
      }

      const stars = Array.from({ length: 28 }, () => ({ x: R.int(0, n - 1), y: R.int(0, hor - 2), ph: R.range(0, TAU), hi: R.bool(starBias) }));
      const nMet = phenK === 'Meteor Barrage' ? 8 : 5;
      // Evenly staggered fiery meteor waves guaranteed visible across the entire sky at every frame!
      const meteors = Array.from({ length: nMet }, (_, i) => ({
        x0: 8 + ((i * 9 + R.int(0, 6)) % (n + 6)),
        y0: R.range(-2, 7),
        spd: R.range(12, 20), len: R.int(6, 10),
        ph: (i + R.range(0, 0.45)) / nMet,
      }));
      const burstMets = [];

      const shipType = vesK === 'Comet Sternwheeler' ? 'Sternwheeler' : vesK === 'Nebula Liner' ? 'Showboat' : 'Twin Funnel';
      const P5 = {
        HU: MP.hull, SA: [MP.hull[1], MP.hull[2], MP.hull[2], MP.hull[3], MP.hull[4]], FU: MP.hull,
        TP: [MP.hull[0], MP.hull[1], MP.fire[2], MP.fire[3], MP.fire[4]],
        TR: [MP.fire[0], MP.fire[1], MP.fire[2], MP.fire[3], MP.fire[4]],
        BT: MP.hull, glass: MP.sky[0], glassHi: MP.fire[4], brass: MP.fire,
        awn: MP.fire, deckSh: MP.hull[0], litWin: true, lampC: [MP.fire[1], MP.fire[2], MP.fire[3], MP.fire[4]],
      };
      const st = buildSteamerSprite(shipType, SWd, SH, sr, P5);
      // Crisp starlight top-edge specular rim + cosmic star-flecks along hull flank!
      for (let r = 0; r < SH; r++) for (let q = 0; q < SWd; q++) {
        const idx = r * SWd + q;
        if (st.Ss[idx] && (r === 0 || !st.Ss[(r - 1) * SWd + q])) st.Ss[idx] = MP.fire[4];
        else if (st.Ss[idx] === MP.hull[2] && r > sr - 4 && K.hash(q, r, seed) < 0.16) st.Ss[idx] = MP.fire[3];
      }
      const ox0 = R.int(-1, 2);
      const waterAt = y => MP.water[Math.min(4, Math.floor((y - hor) / (n - hor) * 5))];

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          whT = t; evId++;
          rings.push({ x: tx, y: ty, t0: t }); if (rings.length > 5) rings.shift();
          for (let k = 0; k < 3; k++) burstMets.push({ x: Math.min(n + 4, tx + 10 + k * 4), y: Math.max(1, ty - 7 + k * 2), t0: t });
          if (burstMets.length > 9) burstMets.splice(0, burstMets.length - 9);
        }
        if (g.sound && lastT < whT + 0.01 && t >= whT) { g.sound.note(60, { dur: 1.2, vel: 0.22, wave: 'sine' }); g.sound.note(67, { dur: 1.2, vel: 0.18, wave: 'triangle' }); }
        const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
        lastT = t;
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        throttle += ((dragging ? (mx >= n * 0.45 ? 2.4 : -1.1) : 1.0) - throttle) * 0.2;
        boatShift += ((dragging ? (mx >= n * 0.45 ? 2.5 : -2.5) : 0) - boatShift) * 0.2;
        wheelAng += dt * 1.9 * throttle;

        d.set(bg);
        // Twinkling deep-space stars
        for (const s of stars) {
          const tw = 0.45 + 0.55 * Math.sin(t * 2.9 + s.ph);
          if (tw > 0.35) mixAt(g, s.x, s.y, s.hi ? MP.fire[4] : MP.hull[4], tw);
        }
        // Continuous, blazing fiery streaking meteor storm across the velvet cosmos!
        for (const m of meteors) {
          const u = frac((t * m.spd * 0.048) + m.ph);
          const hx0 = m.x0 - u * 24, hy0 = m.y0 + u * 24 * metTilt;
          if (hy0 < hor + 1 && hx0 > -m.len && hx0 < n + m.len) {
            for (let k = m.len * 2; k >= 1; k--) {
              const s = k * 0.55, px = hx0 + s, py = hy0 - s * metTilt;
              if (py >= 0 && py < hor) {
                const fracK = k / (m.len * 2);
                const col = fracK < 0.28 ? MP.fire[3] : fracK < 0.58 ? MP.fire[2] : MP.fire[1];
                mixAt(g, px, py, col, (1 - fracK * 0.85) * 0.96);
              }
            }
            if (hx0 >= 0 && hx0 < n && hy0 >= 0 && hy0 < hor) {
              K.glow(g, hx0, hy0, 2.6, MP.fire[2], 2, 0.52);
              put(g, Math.round(hx0), Math.round(hy0), MP.fire[4]);
            }
          }
        }
        for (const bm of burstMets) {
          const a = (t - bm.t0) / 0.85; if (a < 0 || a > 1) continue;
          const bx = bm.x - a * 24, by = bm.y + a * 12;
          for (let k = 0; k < 12; k++) mixAt(g, bx + k * 0.6, by - k * 0.32, k < 3 ? MP.fire[4] : MP.fire[2], (1 - a) * (1 - k / 13));
        }

        // Cosmic mirror sea reflecting the meteor storm + shimmering stardust
        mirror(g, hor, 0.58, t, waterAt, 1.0, seed);
        sheen(g, hor, t, 0.95 * Math.abs(throttle), 0.28, MP.fire[3], seed);
        for (let y = hor + 1; y < n; y += 2) {
          const sx = wrap(Math.floor(K.hash(y, 3, seed) * n - t * 2.5), n);
          if (K.hash(sx, y + Math.floor(t * 3), seed) < 0.55) put(g, sx, y, MP.fire[4]);
        }

        const X0 = Math.round(ox0 + boatShift), Y0 = swl - sr + (Math.sin(t * 1.8) > 0.78 ? -1 : 0);
        stampRefl(g, st.Ss, SWd, SH, X0, Y0, swl, 0.48, t, MP.water[1], c => c === MP.fire[3] || c === MP.fire[4]);
        // Blazing comet-tail stardust wake behind the cruiser!
        const dirS = throttle >= 0 ? 1 : -1;
        const wLen = dragging && throttle > 1.3 ? 28 : 22;
        for (let k = 1; k < wLen; k++) {
          const x = X0 + Math.round(st.wcx) - dirS * (3 + k); if (x < 0 || x >= n) break;
          const fade = 1 - k / wLen;
          mixAt(g, x, swl + 1, k < 6 ? MP.fire[4] : MP.fire[2], 0.92 * fade);
          mixAt(g, x, swl + 2 + (k > 10 ? 1 : 0), MP.fire[1], 0.65 * fade);
          if (K.hash(k + Math.floor(t * 8), 4, seed) < 0.45) mixAt(g, x, swl + (k & 1), MP.fire[4], 0.9 * fade);
        }
        stamp(g, st.Ss, SWd, SH, X0, Y0, inkC, swl);

        // Blazing plasma-rimmed cosmic paddle wheel!
        const cx = X0 + st.wcx, cy = Y0 + st.wcy;
        K.glow(g, cx, cy, st.WR + 2, MP.fire[1], 3, 0.38);
        K.ell(g, cx, cy, st.WR, st.WR, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.76 ? MP.fire[3] : r < 0.32 ? MP.fire[4] : MP.sky[0];
        });
        for (let k = 0; k < 6; k++) {
          const a = wheelAng + k * TAU / 6, ca = Math.cos(a), sa = Math.sin(a);
          line(g, Math.round(cx), Math.round(cy), Math.round(cx + ca * (st.WR - 0.4)), Math.round(cy + sa * (st.WR - 0.4)), MP.fire[2]);
          put(g, Math.round(cx + ca * st.WR), Math.round(cy + sa * st.WR), MP.fire[4]);
        }
        put(g, Math.round(cx), Math.round(cy), MP.fire[4]);

        // Shimmering nebula & ember stardust plumes streaming from stacks
        for (const f of st.funnels) for (let k = 0; k < 5; k++) {
          const a = frac(t * 0.28 * Math.max(0.7, Math.abs(throttle)) + k / 5);
          const px = X0 + f.q + 1 - a * 15 + Math.sin(a * 5 + k), py = Y0 + f.top - 1 - a * 7;
          puff(g, px, py, 1.0 + a * 2.1, [MP.neb[0], MP.fire[2]], 0.78 * (1 - a * a));
          if (a < 0.65 && ((k + Math.floor(t * 8)) & 1)) put(g, Math.round(px), Math.round(py), MP.fire[4]);
        }
        // Whistle starburst pulse & tap cosmic shockwaves
        if (t - whT < 1.6) {
          const a = (t - whT) / 1.6, f0 = st.funnels[0];
          ring(g, X0 + f0.q + 2, Y0 + f0.top, 2 + a * 11, 2 + a * 11, MP.fire[4], 0.9 * (1 - a));
        }
        for (const rp of rings) {
          const a = (t - rp.t0) / 1.2; if (a < 0 || a > 1) continue;
          ring(g, rp.x, rp.y, 1.5 + a * 7.5, 1 + a * 4, MP.fire[4], 0.92 * (1 - a));
          ring(g, rp.x, rp.y, 0.8 + a * 4.2, 0.6 + a * 2.2, MP.fire[2], 0.75 * (1 - a));
        }
        if (dragging) {
          K.glow(g, mx, my, 6, MP.fire[2], 3, 0.55);
          put(g, Math.round(mx), Math.round(my), MP.fire[4]);
          ring(g, mx, my, 3, 1.8, MP.fire[3], 0.8);
        }
        if (flip) flipRows(g);
      };
    }

    // ---------------- Legendary 2: Phantom Mist (Spectral Bioluminescent Ghost Steamer)
    const auraK = wpick(R, [['Glacier Cyan', 1], ['Amethyst Wisp', 1], ['Moon Gold', 1]]);
    const skyK = wpick(R, [['Halo Moon', 1], ['Aurora Veil', 1], ['Starfall', 1]]);
    const hauntK = wpick(R, [['Lantern Wisps', 1], ['Skeletal Ribs', 1], ['Mirror Fog', 1]]);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'Aura', auraK); T(g, 'Sky', skyK); T(g, 'Haunting', hauntK);

    const PH = {
      'Glacier Cyan': { sky: ramp(['#070c1a', '#0c152a', '#13213e', '#1c3054']), glow: ramp(['#1e4c68', '#3484a6', '#68c8e2', '#b8f0ff', '#eefcff']), water: ramp(['#0d1e34', '#0a172a', '#081222', '#060e1a']), wisp: hx('#98ecff'), aur: [hx('#3c98c8'), hx('#7464c8')] },
      'Amethyst Wisp': { sky: ramp(['#0c081a', '#160f2e', '#241846', '#362460']), glow: ramp(['#46246e', '#7a42a8', '#b876e2', '#e4b8ff', '#faf0ff']), water: ramp(['#1a1234', '#140e2a', '#100a22', '#0c081a']), wisp: hx('#f4b4e8'), aur: [hx('#a454d8'), hx('#5494dc')] },
      'Moon Gold': { sky: ramp(['#081018', '#0e1b26', '#162936', '#223a48']), glow: ramp(['#5c4a26', '#9a7e3e', '#d6b868', '#f6e29c', '#fff8dc']), water: ramp(['#10222c', '#0c1a24', '#0a151e', '#081018']), wisp: hx('#ffe898'), aur: [hx('#c8a854'), hx('#4e98b0')] },
    }[auraK];
    const bg = new Uint32Array(n * n), G0 = { n, d: bg };
    K.bands(G0, 0, hor, PH.sky);
    const stars = Array.from({ length: 18 }, () => ({ x: R.int(1, n - 2), y: R.int(1, hor - 4), ph: R.range(0, TAU) }));
    if (skyK === 'Halo Moon') {
      const mx = R.int(10, 30), my = R.int(6, 10);
      K.glow(G0, mx, my, 9, PH.glow[1], 4, 0.35);
      ring(G0, mx, my, 6.2, 6.2, PH.glow[2], 0.4);
      K.ell(G0, mx, my, 3.0, 3.0, (x, y, nx) => (nx < 0.4 ? PH.glow[4] : PH.glow[3]));
    }
    const P5 = {
      HU: PH.glow, SA: [PH.glow[1], PH.glow[2], PH.glow[2], PH.glow[3], PH.glow[4]], FU: PH.glow,
      TP: [PH.glow[0], PH.glow[1], PH.glow[2], PH.glow[3], PH.glow[4]], TR: PH.glow, BT: PH.glow,
      glass: PH.sky[0], glassHi: PH.glow[4], brass: PH.glow, awn: PH.glow, deckSh: PH.sky[1], litWin: true, lampC: PH.glow,
    };
    const st = buildSteamerSprite(R.pick(['Lake Classic', 'Twin Funnel', 'Sternwheeler']), SWd, SH, sr, P5);
    const ox0 = R.int(-1, 2);
    const waterAt = y => PH.water[Math.min(3, Math.floor((y - hor) / (n - hor) * 4))];

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
        whT = t; evId++;
        rings.push({ x: tx, y: ty, t0: t }); if (rings.length > 6) rings.shift();
      }
      if (g.sound && lastT < whT + 0.01 && t >= whT) { g.sound.note(55, { dur: 1.4, vel: 0.2, wave: 'sine' }); g.sound.note(62, { dur: 1.4, vel: 0.16, wave: 'sine' }); }
      const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
      lastT = t;
      const dragging = g.input.down && g.input.inside;
      const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
      throttle += ((dragging ? (mx >= n * 0.45 ? 2.1 : -1.0) : 1.0) - throttle) * 0.2;
      boatShift += ((dragging ? (mx >= n * 0.45 ? 2.5 : -2.5) : 0) - boatShift) * 0.2;
      wheelAng += dt * 1.5 * throttle;

      d.set(bg);
      for (const s of stars) { const tw = 0.4 + 0.6 * Math.sin(t * 2.5 + s.ph); mixAt(g, s.x, s.y, PH.glow[4], tw * 0.85); }
      if (skyK === 'Aurora Veil') {
        for (let x = 0; x < n; x++) {
          const wv = Math.sin(x * 0.18 + t * 0.7) * 0.5 + 0.5;
          const top = Math.round(2 + Math.sin(x * 0.25 - t * 0.5) * 3), bot = Math.round(hor - 4 - wv * 4);
          for (let y = Math.max(0, top); y < bot; y++) {
            const fade = Math.sin(((y - top) / Math.max(1, bot - top)) * Math.PI);
            mixAt(g, x, y, (x & 4) ? PH.aur[0] : PH.aur[1], fade * 0.35 * wv);
          }
        }
      } else if (skyK === 'Starfall') {
        const a = frac(t * 0.45);
        const sx = 34 - a * 22, sy = 3 + a * 11;
        for (let k = 0; k < 5; k++) mixAt(g, sx + k, sy - k * 0.5, PH.glow[4], (1 - a) * (1 - k * 0.2));
      }
      // Bioluminescent dark lake + mirror reflection
      mirror(g, hor, 0.52, t, waterAt, 1.1, seed);
      sheen(g, hor, t, 0.75 * Math.abs(throttle), 0.26, PH.glow[2], seed);
      const X0 = Math.round(ox0 + boatShift), Y0 = swl - sr + Math.round(Math.sin(t * 1.4) * 0.8);
      // Translucent spectral hull & doubled ghost reflection
      stampRefl(g, st.Ss, SWd, SH, X0, Y0, swl, hauntK === 'Mirror Fog' ? 0.68 : 0.48, t, PH.glow[1]);
      for (let r = 0; r < SH; r++) {
        const y = Y0 + r; if (y < 0 || y > swl) continue;
        for (let q = 0; q < SWd; q++) {
          const c = st.Ss[r * SWd + q]; if (!c) continue;
          const x = X0 + q; if (x < 0 || x >= n) continue;
          const isEdge = q === 0 || q === SWd - 1 || r === 0 || !st.Ss[r * SWd + q - 1] || !st.Ss[r * SWd + q + 1] || !st.Ss[(r - 1) * SWd + q];
          const rib = hauntK === 'Skeletal Ribs' && (q % 3 === 0) && r > sr - 7;
          const alpha = isEdge ? 0.92 : rib ? 0.88 : 0.56 + 0.1 * Math.sin(t * 2.5 + q * 0.3);
          d[y * n + x] = mix(d[y * n + x], isEdge || rib ? PH.glow[4] : c, alpha);
        }
      }
      // Spectral paddle wheel
      const cx = X0 + st.wcx, cy = Y0 + st.wcy;
      ring(g, cx, cy, st.WR, st.WR, PH.glow[4], 0.9);
      for (let k = 0; k < 6; k++) {
        const a = wheelAng + k * TAU / 6;
        line(g, Math.round(cx), Math.round(cy), Math.round(cx + Math.cos(a) * st.WR), Math.round(cy + Math.sin(a) * st.WR), (x, y) => mixAt(g, x, y, PH.glow[3], 0.8));
      }
      put(g, Math.round(cx), Math.round(cy), PH.glow[4]);
      // Bioluminescent wake
      for (let k = 1; k < 24; k++) {
        const x = X0 + (st.sternWheel ? 5 : 10) - k; if (x < 0) break;
        mixAt(g, x, swl + 1, PH.glow[3], 0.85 * (1 - k / 24));
        mixAt(g, x, swl + 2 + (k > 10 ? 1 : 0), PH.glow[2], 0.55 * (1 - k / 24));
      }
      // Ghostly luminous mist from funnels
      for (const f of st.funnels) for (let k = 0; k < 5; k++) {
        const a = frac(t * 0.22 + k / 5);
        puff(g, X0 + f.q + 1 - a * 15, Y0 + f.top - 1 - a * 7, 1.1 + a * 2.2, [PH.glow[1], PH.glow[3]], 0.72 * (1 - a * a));
      }
      if (hauntK === 'Mirror Fog') {
        for (let x = 0; x < n; x++) {
          const mf = 0.25 + 0.2 * Math.sin(x * 0.25 + t * 1.4);
          mixAt(g, x, swl, PH.glow[3], mf); mixAt(g, x, swl - 1, PH.glow[2], mf * 0.6);
        }
      }
      // Orbiting lantern wisps (attracted toward cursor when dragging!)
      const nW = hauntK === 'Lantern Wisps' ? 5 : 2;
      for (let k = 0; k < nW; k++) {
        let wx = X0 + 18 + Math.cos(t * 1.5 + k * 1.3) * 12, wy = Y0 + sr - 12 + Math.sin(t * 2.1 + k * 1.7) * 5;
        if (dragging) { wx += (mx - wx) * 0.45; wy += (my - wy) * 0.45; }
        K.glow(g, wx, wy, 3, PH.glow[2], 2, 0.35);
        put(g, Math.round(wx), Math.round(wy), PH.wisp);
      }
      // Foghorn spectral pulse & tap rings
      if (t - whT < 1.8) {
        const a = (t - whT) / 1.8, f0 = st.funnels[0];
        ring(g, X0 + f0.q + 2, Y0 + f0.top, 2 + a * 12, 2 + a * 12, PH.glow[4], 0.85 * (1 - a));
      }
      for (const rp of rings) {
        const a = (t - rp.t0) / 1.3; if (a < 0 || a > 1) continue;
        ring(g, rp.x, rp.y, 1.5 + a * 7.5, 1 + a * 4, PH.wisp, 0.9 * (1 - a));
      }
      if (dragging) { K.glow(g, mx, my, 5, PH.glow[3], 3, 0.5); put(g, Math.round(mx), Math.round(my), PH.glow[4]); }
      if (flip) flipRows(g);
    };
  }

  add({
    name: 'Paddle Steamer', countTraits: ["Steamer","Weather","Livery","Rare Find"], seed: 1, sizes: [40], fps: 12,
    interactive: 'Tap to blast the steam whistle, puff smoke rings & splash; hold and drag forward or aft to throttle full ahead or reverse.',
    recipe: 'Classic lake steamers, twin-stack excursion boats, sternwheelers, gilded showboats, and mail packets cross sunlit hills, alpine peaks, red bluffs, and harbour piers from day to twilight and storm. Tap to blow the steam whistle and splash the wake, or hold and drag to throttle full ahead or reverse.',
    make(R, U, g) {
      const leg = legOf(g, 'Paddle Steamer', ['Damascus Ironclad', 'Meteor Cruiser', 'Phantom Mist']);
      if (leg) return makeSteamerLeg(leg, g);

      const { n, d } = g, seed = R.int(1, 999);
      const timeK = g.home ? 'Day' : wpick(R, [['Day', 30], ['Morning', 22], ['Sunset', 20], ['Twilight', 16], ['Storm', 12]]), C = PS_TIME[timeK];
      const typeK = g.home ? 'Lake Classic' : wpick(R, [['Lake Classic', 34], ['Twin Funnel', 24], ['Sternwheeler', 22], ['Showboat', 12], ['Mail Packet', 8]]);
      const watK = g.home ? 'Green Hills' : wpick(R, [['Green Hills', 32], ['Alpine Peaks', 24], ['Red Cliffs', 20], ['Harbour Pier', 16], ['Autumn Woods', 8]]);
      const weaK = g.home ? 'Fair' : wpick(R, [['Fair', 42], ['Breezy', 22], ['Rain', 16], ['Mist', 12], ['Fireworks', 8]]);
      const livK = g.home ? 'Classic' : wpick(R, [['Classic', 34], ['Navy', 26], ['Emerald', 22], ['Maroon', 18]]);
      T(g, 'Edition', 'Standard');
      const rf = rareOf(g, 'Paddle Steamer', 'Brass Calliope', 'Racing Dolphins');
      T(g, 'Rare Find', rf.label);
      T(g, 'Time', timeK); T(g, 'Steamer', typeK); T(g, 'Waters', watK); T(g, 'Weather', weaK); T(g, 'Livery', livK);

      const key = C.key, amb = C.amb, sun = timeK === 'Sunset', twi = timeK === 'Twilight', stm = timeK === 'Storm', litWin = twi || stm;
      const ink = mix(hx('#141422'), amb, 0.32);
      const flip = !g.home && R.bool(0.5);
      const hor = g.home ? 25 : R.int(23, 26), swl = g.home ? 34 : R.int(33, 35);

      // ---- Sky & Shore strips
      const bg = new Uint32Array(n * n), G0 = { n, d: bg };
      K.bands(G0, 0, hor, C.sky);
      let sunX = -99;
      if (sun) {
        sunX = R.int(8, 32);
        K.glow(G0, sunX, hor - 4, 10, C.sun[0], 4, 0.45);
        K.ell(G0, sunX, hor - 4, 2.8, 2.8, (x, y, nx, ny) => (ny < -0.2 && nx < 0.2 ? C.sun[2] : C.sun[1]));
      } else if (twi) {
        const mx = R.int(7, 32);
        K.glow(G0, mx, 5, 5, C.sky[4], 3, 0.35);
        K.ell(G0, mx, 5, 2.0, 2.0, (x, y, nx) => (nx < 0.35 ? hx('#eef4fc') : 0));
        for (let k = 0; k < 12; k++) mixAt(G0, R.int(1, n - 2), R.int(1, hor - 10), hx('#e6ecfc'), 0.65);
      } else if (stm) {
        // Dramatic silver-gold sunlit break through dark storm clouds
        const bx = R.int(10, 30);
        K.glow(G0, bx, 6, 8, hx('#d8ccac'), 3, 0.35);
      }
      const clouds = Array.from({ length: stm ? 4 : R.int(2, 3) }, () => ({ x: R.range(0, 70), y: R.range(2, hor * 0.4), w: R.range(6, 11) }));
      const SW = n * 3, far = new Uint32Array(SW * hor), near = new Uint32Array(SW * hor);
      const HL = C.hills, backC = mix(C.haze, C.sky[C.sky.length - 1], 0.3);
      const fk = TAU * R.int(2, 4) / SW, fp = R.range(0, TAU), nk = TAU * R.int(4, 6) / SW, np = R.range(0, TAU);
      const cliffC = lit5(hx('#b86848'), key, amb), woodAut = [hx('#c86a2e'), hx('#d89a38'), hx('#a83c2e')];
      let lhXs = [];

      if (watK === 'Red Cliffs') {
        for (let x = 0; x < SW; x++) {
          const plateau = 6 + Math.round(2.5 * Math.sin(x * fk + fp));
          const ch = (x % 32) > 25 ? Math.max(2, plateau - 4) : plateau;
          for (let y = hor - ch; y < hor; y++) {
            const band = (y - (hor - ch)) % 3;
            near[y * SW + x] = y === hor - ch ? HL[3] : band === 0 ? cliffC[3] : band === 1 ? cliffC[2] : cliffC[1];
          }
          if (ch >= 6 && K.hash(x, 4, seed) < 0.12) near[(hor - ch - 1) * SW + x] = HL[1];
        }
      } else if (watK === 'Harbour Pier') {
        const pierC = lit5(hx('#6a523e'), key, amb), lhW = lit5(hx('#f0ece4'), key, amb), lhR = lit5(hx('#c83830'), key, amb);
        for (let x = 0; x < SW; x++) {
          const fh = Math.round(3 + 1.5 * Math.sin(x * fk + fp));
          for (let y = hor - fh; y < hor; y++) far[y * SW + x] = backC;
          // Wooden pier deck & pilings
          near[(hor - 2) * SW + x] = pierC[3];
          if (x % 4 === 0) near[(hor - 1) * SW + x] = pierC[1];
        }
        // Two harbour lighthouses along the scrolling strip
        for (let i = 0; i < 2; i++) {
          const lx = 18 + i * 58; lhXs.push(lx);
          for (let y = hor - 10; y < hor - 1; y++) for (let q = 0; q < 3; q++) near[y * SW + wrap(lx + q, SW)] = ((y >> 1) & 1) ? lhR[q === 0 ? 3 : 2] : lhW[q === 0 ? 3 : 2];
          near[(hor - 11) * SW + wrap(lx + 1, SW)] = hx('#fff0a8');
          near[(hor - 12) * SW + wrap(lx + 1, SW)] = lhR[2];
        }
      } else {
        const peakH = watK === 'Alpine Peaks' ? 12 : 7;
        for (let x = 0; x < SW; x++) {
          const fh = Math.round(peakH * (0.55 + 0.45 * Math.sin(x * fk + fp)) + 1.5 * Math.sin(x * fk * 3.3 + fp) + (watK === 'Alpine Peaks' ? 2.4 * Math.abs(Math.sin(x * 0.21 + fp)) : 0));
          for (let y = hor - Math.max(2, fh); y < hor; y++) far[y * SW + x] = watK === 'Alpine Peaks' && y < hor - fh + 2 && fh > 8 ? mix(hx('#f2f4f8'), C.sky[C.sky.length - 1], 0.25) : backC;
          const nh = Math.round(3 + 2.5 * (0.5 + 0.5 * Math.sin(x * nk + np)));
          for (let y = hor - nh; y < hor; y++) {
            const ridge = y === hor - nh, lit = Math.cos(x * nk + np) > 0;
            near[y * SW + x] = ridge ? (lit ? HL[4] : HL[3]) : y > hor - 2 ? HL[1] : lit ? HL[3] : HL[2];
            if (watK === 'Autumn Woods' && !ridge && K.hash(x >> 1, y >> 1, seed) < 0.52) near[y * SW + x] = mix(HL[2], woodAut[Math.floor(K.hash(x, y, seed) * 3)], 0.62);
          }
        }
        // Lakeside village with church spire
        for (let v = 0; v < 2; v++) {
          let x = Math.round((v + R.range(0.15, 0.5)) * SW / 2), base = hor - 2;
          const nH = R.int(4, 6), church = R.int(1, nH - 2);
          for (let h = 0; h < nH; h++) {
            const w = R.int(2, 3), hh = R.int(2, 3), wall = mix(hx(R.pick(['#f2eee4', '#f0e0c0', '#e8d4c8'])), C.haze, 0.3), roof = mix(hx(R.pick(['#b8503a', '#8a4a3a', '#5a5a6a'])), C.haze, 0.25);
            for (let y = base - hh + 1; y <= base; y++) for (let q = 0; q < w; q++) near[y * SW + (x + q) % SW] = twi && y === base && q === 0 ? C.lamp[2] : wall;
            for (let q = -1; q <= w; q++) near[(base - hh) * SW + wrap(x + q, SW)] = roof;
            if (h === church) { const cx = x + w + 1; for (let y = base - 5; y <= base; y++) { near[y * SW + cx % SW] = wall; near[y * SW + (cx + 1) % SW] = mix(wall, amb, 0.15); } near[(base - 6) * SW + cx % SW] = roof; near[(base - 7) * SW + cx % SW] = roof; x += 3; }
            x += w + (R.bool(0.4) ? 1 : 0);
          }
        }
      }

      // ---- Steamer sprite & palette
      const [hullHex, salHex, funHex, topHex, trimHex] = PS_LIVERY[livK];
      const HU = lit5(hx(hullHex), key, amb);
      const salBase = litWin ? mix(hx(salHex), amb, twi ? 0.56 : 0.44) : hx(salHex);
      const SA = lit5(salBase, key, amb), FU = lit5(hx(funHex), key, amb), TP = lit5(hx(topHex), key, amb), TR = lit5(hx(trimHex), key, amb);
      const BT = lit5(hx('#8a2a2e'), key, amb), glass = mix(hx('#2c3a54'), amb, 0.22), glassHi = mix(hx('#9ac0dc'), key, 0.3), brass = lit5(hx('#d8a640'), key, amb);
      const awn = lit5(hx(R.pick(['#c83a32', '#2e6aa8', '#2e7a58'])), key, amb);
      const deckSh = mix(SA[0], amb, 0.45);
      const SWd = 40, SH = 28, sr = 25;
      const st = buildSteamerSprite(typeK, SWd, SH, sr, { HU, SA, FU, TP, TR, BT, glass, glassHi, brass, awn, deckSh, litWin, lampC: C.lamp });
      const pas = st.pasQs.map(q => ({
        q, sp: PASSENGER[R.int(0, 2)], ph: R.range(0, 1), every: R.range(4, 7),
        C: { H: mix(hx(R.pick(['#3a2a24', '#d8c070', '#c83a4a', '#6a4430', '#2a3a6a', '#e8a0a0'])), key, 0.1), s: hx(R.pick(SKIN)), e: ink, c: lit5(hx(R.pick(['#e8a030', '#3a7ab0', '#c8382e', '#4a8a5a', '#8a4a9a'])), key, amb)[2] },
      }));
      const rail = SA[4], pole = mix(TP[1], amb, 0.2);
      const flagsC = ['#e0483a', '#f0c038', '#3a8ad0', '#4aa05a'].map(c => lit5(hx(c), key, amb)[3]);
      const W6 = C.water, waterAt = y => W6[Math.min(5, Math.floor((y - hor) / (n - hor) * 6))];
      const smokeC = [mix(hx('#585668'), amb, 0.3), mix(hx('#b8b4b8'), key, 0.25)], steamC = [mix(hx('#d8dce8'), amb, 0.2), mix(hx('#fffcf4'), key, 0.2)], foam = mix(hx('#f2f8fa'), key, 0.15);
      const wheelC = lit5(hx(livK === 'Navy' ? '#d8a434' : '#d0402e'), key, amb), boardC = lit5(hx('#c8a070'), key, amb), boxIn = mix(HU[0], amb, 0.35);
      const ox0 = g.home ? 1 : R.int(-1, 2);
      const gulls = (weaK === 'Fair' || weaK === 'Breezy') ? Array.from({ length: weaK === 'Breezy' ? 3 : 1 }, (_, i) => ({ x: R.range(4, 34), y: R.range(3, 10), spd: R.range(1.6, 2.8), ph: i * 2.1 })) : [];
      const fwCols = [hx('#ffd85c'), hx('#ff6c62'), hx('#74d4ff'), hx('#f494e8')];

      // Interaction state (never draws from R!)
      let whT = -99, lastT = 0, evId = 0, throttle = 1, wheelAng = 0, boatShift = 0;
      const splashes = [], smokeRings = [];
      const rfBrass = ramp(['#8e5c16', '#cf9624', '#ffd04e', '#fff6bc']);
      const rfDol = ramp(['#264a6c', '#4a7ea6', '#88bcd8', '#e8f6fc']);

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          whT = t; evId++;
          splashes.push({ x: tx, y: ty, t0: t, isWater: ty >= hor - 2 });
          if (splashes.length > 6) splashes.shift();
          const f0 = st.funnels[0];
          smokeRings.push({ x: ox0 + boatShift + f0.q + 1.5, y: swl - sr + f0.top - 1, t0: t });
          if (smokeRings.length > 5) smokeRings.shift();
        }
        if (g.sound && lastT < whT + 0.01 && t >= whT) { g.sound.note(62, { dur: 1.2, vel: 0.22, wave: 'sawtooth', cutoff: 1400 }); g.sound.note(69, { dur: 1.2, vel: 0.18, wave: 'sawtooth', cutoff: 1400 }); }
        const dt = Math.max(0.01, Math.min(0.2, t - lastT || 1 / 12));
        lastT = t;
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        const targetTh = dragging ? (mx >= n * 0.45 ? 2.2 : -1.0) : (weaK === 'Breezy' ? 1.25 : 1.0);
        throttle += (targetTh - throttle) * 0.22;
        boatShift += ((dragging ? (mx >= n * 0.45 ? 2.5 : -2.5) : 0) - boatShift) * 0.22;
        wheelAng += dt * 1.7 * throttle;
        const whistle = t - whT < 2.2;

        d.set(bg);
        const cloudSpd = weaK === 'Breezy' || stm ? 0.5 : 0.18;
        for (const c of clouds) { const span = n + 3 * c.w, cx = wrap(c.x - t * cloudSpd, span) - 1.5 * c.w; cloud(g, cx, c.y, c.w, C.cloud, hor - 3); }
        const fo = Math.floor(t * 0.15), no = Math.floor(t * 0.42);
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) { const c = near[y * SW + wrap(x + no, SW)] || far[y * SW + wrap(x + fo, SW)]; if (c) d[y * n + x] = c; }
        // Lighthouse sweeping beam on Harbour Pier
        if (watK === 'Harbour Pier') for (const lx of lhXs) {
          const sx = wrap(lx - no, SW) + 1;
          if (sx < n) {
            const bm = Math.sin(t * 1.8) > 0 ? 1 : -1;
            for (let k = 1; k <= 7; k++) mixAt(g, sx + bm * k, hor - 11 - (k >> 2), hx('#fff4b8'), (litWin ? 0.55 : 0.25) * (1 - k / 8));
          }
        }
        // Celebratory harbour fireworks (chase weather!)
        if (weaK === 'Fireworks') for (let b = 0; b < 2; b++) {
          const a = frac(t * 0.42 + b * 0.5);
          const fcx = 8 + Math.floor(K.hash(b, Math.floor(t * 0.42 + b * 0.5), seed) * 24);
          const fcy = 5 + Math.floor(K.hash(b + 5, Math.floor(t * 0.42 + b * 0.5), seed) * 7);
          const fc = fwCols[(b + Math.floor(t * 0.42)) & 3];
          if (a < 0.7) for (let k = 0; k < 8; k++) {
            const ang = k * TAU / 8;
            mixAt(g, fcx + Math.cos(ang) * a * 7, fcy + Math.sin(ang) * a * 7 + a * a * 2, fc, 1 - a);
          }
        }
        for (const gl of gulls) {
          const gx = wrap(gl.x - t * gl.spd, n + 6) - 3;
          K.blit(g, GULL[Math.floor(t * 3.5 + gl.ph) & 1], gx, gl.y + Math.sin(t * 2.2 + gl.ph), { '#': hx('#f8f6f0') });
        }
        mirror(g, hor, C.refl, t, waterAt, stm ? 1.4 : 1, seed);
        sheen(g, hor, t, 0.9 * Math.abs(throttle), sun ? 0.16 : 0.24, key, seed);
        if (sun) for (let y = hor + 1; y < n; y++) { const k = Math.floor(t * 2.5); if (K.hash(y, k, 7) < 0.2) continue; const v = (y - hor) / (n - hor), hw = (0.6 + v * 4) * (0.5 + 0.5 * K.hash(y, k, 11)) + 0.5, cx = sunX + (K.hash(y, k, 13) - 0.5) * hw * 0.6; for (let x = Math.max(0, Math.ceil(cx - hw)); x <= Math.min(n - 1, Math.floor(cx + hw)); x++) d[y * n + x] = mix(d[y * n + x], C.sun[1], 0.75 - v * 0.4); }

        // Steamer reflection, wake, then crisp steamer hull
        const bob = Math.sin(t * (stm ? 2.4 : 1.3)) > 0.7 ? -1 : 0;
        const X0 = Math.round(ox0 + boatShift), Y0 = swl - sr + bob;
        stampRefl(g, st.Ss, SWd, SH, X0, Y0, swl, 0.44, t, W6[3], litWin ? (c => c === C.lamp[1] || c === C.lamp[2]) : null);
        // Churned foam wake (reverses direction when reversing throttle!)
        const dirS = throttle >= 0 ? 1 : -1;
        for (let k = 0; k < 24; k++) {
          const x = X0 + Math.round(st.wcx) - dirS * (4 + k); if (x < 0 || x >= n) break;
          for (let r = 0; r < 2; r++) { const y = swl + 1 + r + (k > 9 ? 1 : 0); if (y < n && K.hash(x + Math.floor(t * 8), r, seed) < 0.8 - k * 0.028) d[y * n + x] = mix(d[y * n + x], foam, 0.8 - k * 0.028); }
        }
        stamp(g, st.Ss, SWd, SH, X0, Y0, ink, swl);

        // Clean passengers (well-spaced, waving enthusiastically for the whistle!)
        const deckTop = typeK === 'Showboat' ? Y0 + sr - 17 : Y0 + sr - 13;
        for (const p of pas) {
          const q = X0 + p.q;
          K.blit(g, p.sp, q, deckTop, p.C);
          if (whistle || frac(t / p.every + p.ph) < 0.3) {
            const sw = Math.floor(t * 6 + p.ph * 7) & 1;
            put(g, q + 4, deckTop + 3, p.C.c); put(g, q + 4 + sw, deckTop + 1, p.C.s); put(g, q + 4 + sw, deckTop + 2, p.C.s);
          }
        }
        // Clean thin rail, awning posts, stern flag & bow mast
        for (let q = st.railA; q <= st.railB; q++) { put(g, X0 + q, Y0 + sr - 9, rail); if ((q & 1) === 0) put(g, X0 + q, Y0 + sr - 8, rail); }
        if (st.awningA > 0) for (let y = sr - 13; y < sr - 9; y++) { put(g, X0 + st.awningA, Y0 + y, rail); put(g, X0 + st.awningB, Y0 + y, rail); }
        for (let y = sr - 13; y < sr - 3; y++) put(g, X0 + st.sternStaff, Y0 + y, pole);
        for (let y = sr - 17; y < sr - 3; y++) put(g, X0 + st.bowMast, Y0 + y, pole);
        for (let q = 1; q <= 3; q++) for (let r = 0; r < 2; r++) put(g, X0 + st.sternStaff - q, Y0 + sr - 13 + r + (Math.sin(t * 5 - q) > 0.3 && q > 1 ? 1 : 0), r ? flagsC[1] : flagsC[0]);
        if (litWin) {
          K.glow(g, X0 + st.bowMast, Y0 + sr - 17, 5, C.lamp[1], 3, 0.4);
          put(g, X0 + st.bowMast, Y0 + sr - 17, C.lamp[3]);
        }

        // Cleaner 6-spoke paddle wheel with crisp recessed dark paddle box & guard arc
        const wcx = st.wcx, wcy = st.wcy, WR = st.WR;
        for (let y = Math.floor(wcy - WR - 2); y <= sr; y++) for (let x = Math.floor(wcx - WR - 2); x <= Math.ceil(wcx + WR + 2); x++) {
          const dx = x + 0.5 - wcx, dy = y + 0.5 - wcy, r = Math.hypot(dx, dy);
          if (r <= WR + 0.5) put(g, X0 + x, Y0 + y, r > WR - 0.5 ? wheelC[dy < 0 ? 3 : 2] : boxIn);
          else if (!st.sternWheel && dy < 0.4 && r <= WR + 1.5) put(g, X0 + x, Y0 + y, TR[3]);
          else if (!st.sternWheel && dy < 0.4 && r <= WR + 2.2) put(g, X0 + x, Y0 + y, ink);
        }
        for (let k = 0; k < 6; k++) {
          const a = wheelAng + k * TAU / 6, ca = Math.cos(a), sa = Math.sin(a);
          line(g, X0 + Math.round(wcx - 0.5 + ca), Y0 + Math.round(wcy - 0.5 + sa), X0 + Math.round(wcx - 0.5 + ca * (WR - 0.7)), Y0 + Math.round(wcy - 0.5 + sa * (WR - 0.7)), wheelC[2]);
          const bx = X0 + Math.round(wcx - 0.5 + ca * (WR - 0.9)), by = Y0 + Math.round(wcy - 0.5 + sa * (WR - 0.9));
          put(g, bx, by, boardC[sa < 0 ? 4 : 2]);
        }
        put(g, X0 + Math.round(wcx - 0.5), Y0 + Math.round(wcy - 0.5), brass[4]);
        put(g, X0 + Math.round(wcx + 0.5), Y0 + Math.round(wcy - 0.5), brass[3]);
        // Dynamic churn & wheel spray (scaled by throttle!)
        const spScale = Math.min(1.6, Math.abs(throttle));
        for (let q = -6; q <= 6; q++) for (let r = 0; r < 2; r++) if (K.hash(q, Math.floor(t * 7) + r * 5, seed) < 0.7 - r * 0.28) mixAt(g, X0 + Math.round(wcx) + q, swl + r, foam, 0.88 - r * 0.25);
        for (let k = 0; k < 3; k++) {
          const a = frac(t * 1.15 * spScale + k / 3);
          const sx = Math.round(X0 + wcx - dirS * (WR + 1 + a * 4.5 * spScale)), sy = Math.round(swl - 1 - Math.sin(a * Math.PI) * 3.8 * spScale);
          if (a < 0.9) { put(g, sx, sy, foam); mixAt(g, sx - dirS, sy + 1, foam, 0.6); }
        }
        // Clean bunting from front funnel to bow mast
        const fFront = st.funnels[st.funnels.length - 1];
        const bx0 = fFront.q + 1, by0 = fFront.top, bx1 = st.bowMast, by1 = sr - 16, blen = Math.max(1, Math.abs(bx1 - bx0));
        for (let k = 0; k <= blen; k++) {
          const u = k / blen, x = X0 + bx0 + Math.round((bx1 - bx0) * u), y = Y0 + by0 + Math.round((by1 - by0) * u + Math.sin(u * Math.PI) * 2.0);
          mixAt(g, x, y, ink, 0.55);
          if (k % 3 === 1) { const c = flagsC[(k / 3 | 0) & 3]; put(g, x, y + 1, c); put(g, x + (Math.sin(t * 4 + k) > 0 ? 1 : 0), y + 2, c); }
        }
        // Rolling funnel smoke (all funnels!) + boosted steam/cinders under full steam
        for (const f of st.funnels) for (let k = 0; k < 5; k++) {
          const a = frac(t * 0.24 * Math.max(0.7, Math.abs(throttle)) + k / 5);
          const windX = weaK === 'Breezy' ? 19 : 14;
          const px = X0 + f.q + 1.5 - a * windX + Math.sin(a * 4 + k), py = Y0 + f.top - 1 - a * 6.5, r = 1.1 + a * 2.2;
          puff(g, px, py, r, smokeC, 0.88 * (1 - a * a));
          if (throttle > 1.5 && a < 0.35 && ((k + Math.floor(t * 9)) & 1)) put(g, Math.round(px), Math.round(py), hx('#ffb64c'));
        }
        // Whistle steam jet + expanding tap smoke rings
        if (whistle) for (let k = 0; k < 4; k++) {
          const a = frac((t - whT) * 1.2 + k / 4);
          puff(g, X0 + fFront.q + 4 + a * 2, Y0 + fFront.top + 3 - a * 8, 0.8 + a * 1.8, steamC, 0.95 - (t - whT) * 0.35);
        }
        for (const srng of smokeRings) {
          const a = (t - srng.t0) / 1.8; if (a < 0 || a > 1) continue;
          ring(g, srng.x - a * 10, srng.y - a * 7, 1.2 + a * 2.6, 1.0 + a * 2.0, steamC[1], 0.9 * (1 - a));
        }
        // Tap splash rings / sparks + drag water feedback
        for (const spk of splashes) {
          const a = (t - spk.t0) / 1.2; if (a < 0 || a > 1) continue;
          if (spk.isWater) {
            ring(g, spk.x, spk.y, 1.2 + a * 6.5, 0.7 + a * 2.4, foam, 0.9 * (1 - a));
            if (a < 0.4) { put(g, Math.round(spk.x), Math.round(spk.y - a * 8), foam); put(g, Math.round(spk.x + 1), Math.round(spk.y - a * 6), foam); }
          } else {
            ring(g, spk.x, spk.y, 1.2 + a * 5, 1.2 + a * 5, steamC[1], 0.85 * (1 - a));
          }
        }
        if (dragging) {
          ring(g, mx, Math.max(hor + 1, my), 2.4, 1.2, foam, 0.82);
          mixAt(g, mx, my, key, 0.9);
        }
        // Weather overlay: Rain / Mist
        if (weaK === 'Rain') {
          const rc = mix(hx('#cce0f4'), key, 0.2);
          for (let k = 0; k < 14; k++) {
            const rx = wrap(K.hash(k, 1, seed) * n - t * 6, n), ry = wrap(K.hash(k, 2, seed) * n + t * 18, n);
            mixAt(g, rx, ry, rc, 0.6); mixAt(g, rx - 1, ry + 1, rc, 0.32);
          }
        } else if (weaK === 'Mist') {
          const mc = mix(C.haze, hx('#f4eee8'), 0.5);
          for (let y = hor - 2; y <= hor + 3; y += 2) for (let x = 0; x < n; x++) {
            if (Math.sin(x * 0.24 - t * 0.7 + y) > 0.05) mixAt(g, x, y, mc, 0.38);
          }
        }
        if (rf.tier === 1) {
          // Rare · Brass Calliope: gleaming golden steam-organ pipes on upper deck with drifting notes
          const cx = X0 + Math.round((st.railA + st.railB) * 0.5) - 2;
          const cy = (typeK === 'Showboat' ? Y0 + sr - 14 : Y0 + sr - 10);
          for (let p = 0; p < 5; p++) {
            const ph = 3 + (p === 2 ? 3 : p === 1 || p === 3 ? 2 : 1);
            for (let r = 0; r < ph; r++) put(g, cx + p, cy - r, r === ph - 1 ? rfBrass[3] : (p & 1) ? rfBrass[2] : rfBrass[1]);
          }
          for (let p = 0; p < 5; p++) put(g, cx + p, cy, rfBrass[0]);
          const a = frac(t * 0.7), a2 = frac(t * 0.7 + 0.5);
          put(g, Math.round(cx + 2 - a * 5), Math.round(cy - 6 - a * 5), steamC[1]);
          K.blit(g, NOTE, Math.round(cx + 1 - a2 * 7), Math.round(cy - 8 - a2 * 6), { '#': rfBrass[3] });
        } else if (rf.tier === 2) {
          // Secret · Racing Dolphins: pair of leaping dolphins arcing beside the bow wave
          for (let dI = 0; dI < 2; dI++) {
            const dp = frac(t * 0.52 + dI * 0.44);
            if (dp < 0.74) {
              const u = dp / 0.74;
              const dx = Math.round(X0 + st.bowMast - 5 + dI * 4 + u * 9);
              const dy = Math.round(swl + 1 - Math.sin(u * Math.PI) * (5.2 - dI * 0.9));
              const pitch = u < 0.4 ? -1 : u > 0.65 ? 1 : 0;
              put(g, dx - 1, dy - pitch, rfDol[0]); put(g, dx, dy, rfDol[1]); put(g, dx + 1, dy + pitch, rfDol[2]);
              put(g, dx, dy - 1, rfDol[1]);
              put(g, dx + 2, dy + pitch, rfDol[3]);
              put(g, dx, dy + 1, rfDol[3]);
              if (u < 0.16 || u > 0.84) {
                ring(g, dx, swl + 1, 1.8, 0.7, foam, 0.85);
                put(g, dx - 1, swl - 1, foam);
              }
            }
          }
        }
        if (flip) flipRows(g);
      };
    },
  });
})();

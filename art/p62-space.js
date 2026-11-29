// Daily issue: from collections-replacements/lab/public/js/p62-space.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Space: cosy little scenes out among the stars, as chunky pixel art (Daily issue lab). Each piece has one
// light (the sun off to the side, a planet's daylight, a doorway's lamp) and the dark around it is planned in steps so
// nothing sinks into noise.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Space' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect, line } = X;
  const TAU = Math.PI * 2, hx = K.hx;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pal = a => a.map(hx);
  // the opening variation keeps its best look; R is drawn either way so later draws line up
  const choose = (R, g, home, opts) => { const v = R.pick(opts); return g.home ? home : v; };
  const ease = k => k * k * (3 - 2 * k);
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
  // K.glow's stepped halo without a square root per cell: the same rings, toward col, strongest in the middle
  function glow(g, cx, cy, r, col, steps = 4, a = 0.6, add = false) {
    const { n, d } = g, cr = col & 255, cg = col >> 8 & 255, cb = col >> 16 & 255, r2s = [], ks = [];
    for (let q = 1; q <= steps; q++) { const t = (q - 1) / steps; r2s.push((r * (1 - t)) * (r * (1 - t))); ks.push(q / steps * a); }
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(n - 1, Math.ceil(cy + r)); y++) {
      const dy = y + 0.5 - cy;
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
        const dx = x + 0.5 - cx, e = dx * dx + dy * dy;
        if (e >= r2s[0]) continue;
        let q = 0; while (q + 1 < steps && e < r2s[q + 1]) q++;
        const k = ks[q], i = y * n + x, v = d[i], vr = v & 255, vg = v >> 8 & 255, vb = v >> 16 & 255;
        d[i] = add ? (255 << 24 | Math.min(255, vb + cb * k) << 16 | Math.min(255, vg + cg * k) << 8 | Math.min(255, vr + cr * k)) >>> 0
          : (255 << 24 | (vb + (cb - vb) * k) << 16 | (vg + (cg - vg) * k) << 8 | (vr + (cr - vr) * k)) >>> 0;
      }
    }
  }

  // ---------------------------------------------------------------- a turning world (shared)
  // A lon/lat map of land, ice and cloud made once from 3D noise on the sphere (so it wraps cleanly); drawn per frame
  // as an orthographic ball lit by one sun, with a twilight band, city lights on the night side and an air rim.
  function makeWorld(R, W, H, opt) {
    const nz = U.noise(R), land = new Uint8Array(W * H), cloud = new Uint8Array(W * H), sea = opt.sea, cl = opt.cloud;
    const ox = R.range(0, 50), oy = R.range(0, 50), cx = R.range(0, 50);
    for (let j = 0; j < H; j++) {
      const lat = (0.5 - (j + 0.5) / H) * Math.PI, cy = Math.cos(lat), sy = Math.sin(lat);
      for (let i = 0; i < W; i++) {
        const lon = (i + 0.5) / W * TAU, x = cy * Math.cos(lon), z = cy * Math.sin(lon), k = j * W + i;
        const v = nz.fbm(x * 1.1 + ox, sy * 1.1 + oy, z * 1.1, 2) + 0.12 * Math.abs(sy);
        land[k] = Math.abs(sy) > opt.ice ? 3 : v > sea + 0.16 ? 2 : v > sea ? 1 : v > sea - 0.06 ? 4 : 0;
        const c = nz.fbm(x * 1.5 + cx, sy * 3.4, z * 1.5 + 9, 2) + 0.08 * Math.cos(sy * 7);
        cloud[k] = c > cl + 0.12 ? 2 : c > cl ? 1 : 0;
      }
    }
    return { W, H, land, cloud };
  }
  // C: { sea: [deep, mid], shore, land: [low, high], ice, cloud: [shade, lit], night, nightLand, city, dusk, air }
  function drawWorld(g, w, C, cx, cy, r, rot, crot, L, clip, cityK = 1) {
    const { n, d } = g, { W, H, land, cloud } = w, r2 = r * r, rim = Math.max(1.2, r * 0.07);
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, ww = r2 - dy * dy;
      if (ww <= 0) continue;
      const half = Math.sqrt(ww), x0 = Math.max(0, Math.floor(cx - half)), x1 = Math.min(n - 1, Math.ceil(cx + half));
      const ny = dy / r, lat = Math.asin(clamp(-ny, -1, 1)), j = clamp(Math.floor((0.5 - lat / Math.PI) * H), 0, H - 1);
      for (let x = x0; x <= x1; x++) {
        if (clip && !clip(x, y)) continue;
        const nx = (x + 0.5 - cx) / r, e2 = nx * nx + ny * ny;
        if (e2 > 1) continue;
        const nzz = Math.sqrt(1 - e2), lonA = Math.atan2(nx, nzz);
        const li = (((lonA + rot) / TAU * W) % W + W) % W | 0, ci = (((lonA + crot) / TAU * W) % W + W) % W | 0;
        const k = j * W + li, kind = land[k], cv = cloud[j * W + ci];
        const l = nx * L[0] + ny * L[1] + nzz * L[2];
        let c;
        if (l > -0.04) {
          // the day side: surface, then cloud over it; light in hard steps
          let base = kind === 0 ? C.sea[1] : kind === 4 ? C.shore : kind === 1 ? C.land[0] : kind === 2 ? C.land[1] : C.ice;
          if (kind === 0 && ((li >> 1) + j) % 7 === 0) base = C.sea[0];
          if (cv) base = cv === 2 ? C.cloud[1] : mix(base, C.cloud[0], 0.65);
          c = l > 0.42 ? base : l > 0.14 ? mix(base, C.night, 0.32) : mix(mix(base, C.night, 0.45), C.dusk, 0.55);
        } else {
          // the night side: a deep blue ball, the clouds just visible, towns lit on the land
          c = cv === 2 ? C.nightCloud : kind === 1 || kind === 2 ? C.nightLand : C.night;
          if (kind === 2 && !cv && cityK > 0 && K.hash(li, j, 77) < 0.14 * cityK && l < -0.1) c = C.city;
        }
        // the air: a thin bright rim on the lit limb, a dusk-coloured one where the terminator meets it
        if (e2 > (1 - rim / r) * (1 - rim / r) && l > -0.12) c = l > 0.14 ? mix(c, C.air, 0.7) : mix(c, C.dusk, 0.75);
        d[y * n + x] = c;
      }
    }
  }
  // stars keyed to their place: small dim ones, a few brighter crosses; they twinkle slowly
  function starfield(seed, count, x0, y0, w, h) {
    return Array.from({ length: count }, (_, k) => ({ x: x0 + K.hash(k, 1, seed) * w | 0, y: y0 + K.hash(k, 2, seed) * h | 0, b: K.hash(k, 3, seed), ph: K.hash(k, 4, seed) * TAU }));
  }
  function drawStars(g, stars, t, dim, mid, bright, mask) {
    for (const s of stars) {
      if (mask && !mask(s.x, s.y)) continue;
      const tw = Math.sin(t * 1.3 + s.ph) > 0.6;
      if (s.b > 0.9) { put(g, s.x, s.y, bright); const a = tw ? mid : dim; put(g, s.x - 1, s.y, a); put(g, s.x + 1, s.y, a); put(g, s.x, s.y - 1, a); put(g, s.x, s.y + 1, a); }
      else if (s.b > 0.55) put(g, s.x, s.y, tw ? bright : mid);
      else put(g, s.x, s.y, tw ? mid : dim);
    }
  }

  // ---------------------------------------------------------------- Moon Lander
  const FOILS = {
    Gold: ['#3a200e', '#7a4a16', '#c08a28', '#eebc4a', '#fff0b4'],
    Silver: ['#2c3040', '#5e6478', '#9aa0b2', '#d4d8e4', '#fbfcff'],
    Copper: ['#3a1810', '#7c3620', '#bc6234', '#ec9a5e', '#ffdcb8'],
    Cobalt: ['#162448', '#2c4a82', '#4c78b8', '#82aee4', '#d8ecff'],
  };
  const MOON_TERRAINS = {
    Highlands: { ridge: 6.5, craters: 6, tint: '#9a968c', hMin: 0.56, hMax: 0.64 },
    Mare: { ridge: 2.0, craters: 4, tint: '#7a7e8a', hMin: 0.62, hMax: 0.70 },
    Canyon: { ridge: 7.5, craters: 5, tint: '#9c8c7e', hMin: 0.52, hMax: 0.60 },
    'Polar Rim': { ridge: 8.2, craters: 7, tint: '#8ca0b8', hMin: 0.54, hMax: 0.62 },
  };
  // the lander as a character grid (symmetric about column 12 apart from the antenna); lit side on the left
  const LANDER_SPR = (() => {
    const W = 25, H = 20, rows = Array.from({ length: H }, () => new Array(W).fill('.')), set = (x, y, c) => { rows[y][x] = c; };
    set(17, 0, 'a'); set(18, 0, 'a'); set(19, 0, 'a'); set(17, 1, 'n'); set(16, 2, 'n');
    for (let y = 2; y <= 7; y++) for (let x = y === 2 ? 10 : y === 3 ? 9 : 8; x <= (y === 2 ? 14 : y === 3 ? 15 : 16); x++) set(x, y, x <= 9 ? (x === 9 && y === 3 ? 'W' : 'w') : x <= 14 ? 'c' : 'k');
    set(10, 3, 'v'); set(11, 3, 'v'); set(10, 4, 'v'); set(11, 4, 'V');
    for (let y = 5; y <= 7; y++) for (let x = 11; x <= 13; x++) set(x, y, 'p');
    for (let x = 7; x <= 17; x++) set(x, 8, x === 17 ? 'n' : 'm');
    for (let y = 9; y <= 14; y++) for (let x = y === 9 ? 5 : 4; x <= (y === 9 ? 19 : 20); x++) set(x, y, y === 14 ? 'D' : x <= 7 ? (x === 6 && y < 12 ? 'H' : 'h') : x <= 16 ? 'G' : x <= 19 ? 'g' : 'D');
    [[3, 11], [3, 12], [2, 13], [2, 14], [1, 15], [1, 16], [0, 17], [0, 18]].forEach(([x, y]) => { set(x, y, 'm'); set(24 - x, y, 'n'); });
    [[4, 15], [3, 16]].forEach(([x, y]) => { set(x, y, 'm'); set(24 - x, y, 'n'); });
    for (let x = 9; x <= 15; x++) set(x, 15, x <= 10 ? 'E' : 'e');
    for (let x = 8; x <= 16; x++) set(x, 16, x <= 10 ? 'E' : 'e');
    for (let y = 15; y <= 18; y++) { set(11, y, 'm'); set(13, y, 'm'); set(12, y, y & 1 ? 'r' : rows[y][12] === '.' ? '.' : 'e'); }
    for (const x of [0, 1, 2, 10, 11, 12, 13, 14, 22, 23, 24]) set(x, 19, 'o');
    return K.spr(rows.map(r => r.join('')));
  })();
  // Crisp 5x7 explorer sprite: helmet visor, gold glint, life-support pack, articulated boots
  const SUIT = K.spr(['.sss.', 'sVVgs', 'bssss', 'bssss', '.sss.', '.s.s.', '.m.m.']);
  const SUIT_HOP = K.spr(['.sss.', 'sVVgs', 'bssss', 'bssss', 's.s.s', 'm...m', '.....']);
  // Compact parked lunar rover (9x5)
  const ROVER_SPR = K.spr(['..a....l.', '..m.bb.m.', '.GGGGGGG.', 'w.mmmmm.w', '.w.....w.']);

  add({
    name: 'Moon Lander', countTraits: ["Orbit","Surface Gear","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Hold and drag to fire hover thrusters and steer the lander; tap the ground to drop a beacon and send the explorer hopping there; tap the sky to streak a meteor.',
    recipe: 'A four-legged foil lander descends onto cratered moon terrain beneath Earth or a ringed giant, blowing dust sideways as it settles. The hatch opens and a suited explorer hops out across the surface. Hold and drag to fire manual thrusters and steer the craft; tap the ground for beacons and hops, or tap the sky for meteors. In homage to the Far Rover collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, s = n / 50, seed = R.int(1, 9999);
      const leg = legOf(g, 'Moon Lander', ['Voltaic Copper', 'Blood Eclipse', 'Helios Spire']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls drawn unconditionally so R is never shifted by leg
      const foilPick = wpick(R, [['Gold', 32], ['Silver', 24], ['Copper', 22], ['Cobalt', 22]]);
      const terrainPick = wpick(R, [['Highlands', 30], ['Mare', 26], ['Canyon', 22], ['Polar Rim', 22]]);
      const skyPick = wpick(R, [['Earthrise', 32], ['Low Earth', 24], ['Ringed World', 22], ['Star Cluster', 22]]);
      const sitePick = wpick(R, [['Touchdown', 30], ['Relay Dish', 26], ['Rover', 24], ['Meteor Shower', 20]]);
      const foilName = g.home ? 'Gold' : foilPick;
      const terrainName = g.home ? 'Highlands' : terrainPick;
      const skyName = g.home ? 'Earthrise' : skyPick;
      const siteName = g.home ? 'Touchdown' : sitePick;
      const phase = choose(R, g, 'Gibbous', ['Crescent', 'Half', 'Gibbous', 'Full']);
      const sunSide = g.home ? (R(), -1) : R.sign();

      // Legendary-specific sub-traits from leg.R
      const rf = !leg ? rareOf(g, 'Moon Lander', 'Gold Beacon', 'Astro Cat') : { tier: 0, label: 'None', R: null };
      const E = extraOf(g, 'Moon Lander');
      const gearK = !leg ? (g.home ? 'Clear' : wpick(E, [['Clear', 20], ['Planted Flag', 24], ['Solar Array', 20], ['Core Drill', 18], ['Seismograph', 18]])) : 'Clear';
      const orbK = !leg ? (g.home ? 'Quiet' : wpick(E, [['Quiet', 22], ['Orbiting Satellite', 22], ['Comet Arc', 20], ['Deep Probe', 18], ['Star Nebula', 18]])) : 'Quiet';
      const gearSide = E.bool() ? 1 : -1;
      const rfCatX = rf.tier === 2 ? Math.round(rf.R.range(8, 42)) : 12;
      const rfCatPh = rf.tier === 2 ? rf.R.range(0, TAU) : 0;
      let lAlloy = '', lPlasma = '', lConduit = '', lCorona = '', lEclipse = '', lLight = '', lAtmos = '', lSails = '', lDeck = '';
      if (!leg) {
        T(g, 'Lander', foilName); T(g, 'Terrain', terrainName); T(g, 'Sky', skyName); T(g, 'Site', siteName);
        T(g, 'Surface Gear', gearK); T(g, 'Orbit', orbK); T(g, 'Rare Find', rf.label);
      } else if (leg.id === 0) {
        lAlloy = wpick(leg.R, [['Burnished Copper', 36], ['Rose Bronze', 32], ['Patina Forge', 32]]);
        lPlasma = wpick(leg.R, [['Arc Cyan', 36], ['Ion Teal', 32], ['Hyper Cobalt', 32]]);
        lConduit = wpick(leg.R, [['Orbital Coil', 35], ['Tesla Spires', 33], ['Plasma Rift', 32]]);
        T(g, 'Alloy', lAlloy); T(g, 'Plasma', lPlasma); T(g, 'Conduit', lConduit);
      } else if (leg.id === 1) {
        lCorona = wpick(leg.R, [['Crimson', 34], ['Solar Amber', 33], ['Rose Umbra', 33]]);
        lEclipse = wpick(leg.R, [['Totality', 34], ['Diamond Ring', 33], ['Twin Wings', 33]]);
        lLight = wpick(leg.R, [['Searchlight', 34], ['Beacon Flares', 33], ['Red Mist', 33]]);
        T(g, 'Corona', lCorona); T(g, 'Eclipse', lEclipse); T(g, 'Light', lLight);
      } else {
        lAtmos = wpick(leg.R, [['Azure Noon', 35], ['Golden Dawn', 33], ['Aurora Dusk', 32]]);
        lSails = wpick(leg.R, [['Wing Sails', 35], ['Orbital Halo', 33], ['Sun Gliders', 32]]);
        lDeck = wpick(leg.R, [['Sky-Spire Deck', 35], ['Glass Atrium', 33], ['Cloud Viaduct', 32]]);
        T(g, 'Atmosphere', lAtmos); T(g, 'Sails', lSails); T(g, 'Deck', lDeck);
      }

      const isVC = leg && leg.id === 0, isEC = leg && leg.id === 1, isHS = leg && leg.id === 2;
      const GD = MOON_TERRAINS[terrainName], flip = sunSide > 0;

      // Layout parameters (drawn cleanly from R)
      const H = Math.round(n * (g.home ? 0.6 : R.range(GD.hMin, GD.hMax)));
      const lxPick = R.pick([0.30, 0.38, 0.62, 0.70]) + R.range(-0.02, 0.02);
      const lxHome = Math.round(n * (g.home ? 0.5 : isEC ? 0.5 + (sunSide * -0.14) : isVC || isHS ? 0.5 + (sunSide * -0.10) : lxPick));
      const start = g.home ? (R(), 'landing') : R.pick(['landing', 'out', 'high', 'out']);
      const groundY = Math.round(n * (terrainName === 'Mare' ? 0.88 : 0.86));
      const ePh = { Crescent: -0.55, Half: 0.05, Gibbous: 0.55, Full: 0.9 }[phase];
      const L = [sunSide * Math.sqrt(1 - ePh * ePh), -0.12, ePh];
      const erBase = (g.home ? 7 : R.range(5.2, 8.2)) * s;
      const eSide = g.home ? (R(), sunSide) : (lxHome < n * 0.45 ? 1 : lxHome > n * 0.55 ? -1 : R.sign());
      const lowEarth = !leg && skyName === 'Low Earth';
      const ringed = !leg && skyName === 'Ringed World';
      const er = isEC ? 9.5 * s : isVC ? (lConduit === 'Orbital Coil' ? 8.8 * s : 4.6 * s) : isHS ? 3.9 * s : lowEarth ? 11.5 * s : ringed ? 5.2 * s : erBase;
      const exRaw = isEC ? n * (0.5 + (lEclipse === 'Totality' ? -sunSide * 0.24 : sunSide * 0.22))
        : isVC ? (lConduit === 'Tesla Spires' ? n * (0.5 - sunSide * 0.14) : n * (0.5 + sunSide * 0.24))
        : isHS ? n * (0.5 + sunSide * 0.26)
        : lowEarth ? n * (0.5 + eSide * 0.26)
        : n * 0.5 + eSide * n * (g.home ? 0.3 : R.range(0.22, 0.31));
      const ex = ringed ? clamp(exRaw, er * 2.15, n - er * 2.15) : exRaw;
      const ey = isEC ? 11.5 * s : isVC ? (lConduit === 'Orbital Coil' ? 11.5 * s : 8.0 * s) : isHS ? 7.8 * s : lowEarth ? H - er * 0.32 : (g.home ? 11 : R.range(8.5, 13)) * s;
      const world = makeWorld(R, 64, 32, { sea: R.range(0.02, 0.08), cloud: R.range(0.06, 0.14), ice: 0.86 });
      const ph1 = R.range(0, 9), ph2 = R.range(0, 9);

      // ---- Palettes per mode (strict light line, no #000, no #1afe49)
      let SKY, INK, DUST, FO, CAB, MET, FL, WARM, STAR, EC, ACCENT, PL, HS;
      if (isVC) {
        const VC_ALLOYS = {
          'Burnished Copper': {
            sky: ['#0a0816', '#150f26', '#241730'],
            fo: ['#3c160c', '#7c2e16', '#c65824', '#f49444', '#ffe2a6'],
            dust: ['#14090e', '#241012', '#3a1814', '#562418', '#7c361e', '#a85228', '#e49048'],
            cab: ['#1c121a', '#42282c', '#7c4c44', '#c8886c', '#ffe8cc'],
          },
          'Rose Bronze': {
            sky: ['#0d0818', '#1a102a', '#2c1836'],
            fo: ['#3a121c', '#7a2638', '#c24c60', '#f08c8a', '#ffe2c8'],
            dust: ['#160a12', '#26101a', '#3c1824', '#582434', '#7e3848', '#a85462', '#e4928e'],
            cab: ['#1e121e', '#462838', '#824c5c', '#ca8892', '#ffe6da'],
          },
          'Patina Forge': {
            sky: ['#07101a', '#0e1e2e', '#173042'],
            fo: ['#1a383c', '#66301a', '#b85626', '#ee8e42', '#ffdea0'],
            dust: ['#0c1820', '#142a32', '#1e3e46', '#4a2c1c', '#743c22', '#a4562a', '#e4924a'],
            cab: ['#12222c', '#2a4a52', '#6e5246', '#be8a6e', '#ffe6ca'],
          },
        }[lAlloy];
        const VC_PLASMA = {
          'Arc Cyan': ['#0c426a', '#1888be', '#3ed4fc', '#b4f8ff', '#f2ffff'],
          'Ion Teal': ['#0b4658', '#1492a8', '#3ae4e6', '#b0fcf8', '#f0fffe'],
          'Hyper Cobalt': ['#123070', '#266ce0', '#5ebeff', '#c4ecff', '#f4fbff'],
        }[lPlasma];
        PL = pal(VC_PLASMA);
        SKY = pal(VC_ALLOYS.sky); INK = hx('#090712'); ACCENT = PL[2];
        DUST = pal(VC_ALLOYS.dust);
        FO = pal(VC_ALLOYS.fo);
        CAB = pal(VC_ALLOYS.cab);
        MET = [hx('#241820'), hx('#5c3834'), PL[2]];
        FL = [FO[3], PL[2], PL[4]]; WARM = PL[3];
        STAR = [PL[0], PL[2], PL[4]];
        EC = null; HS = null;
      } else if (isEC) {
        const COR = {
          Crimson: { sky: ['#14050c', '#220914', '#34101c'], ring: ['#8a1e18', '#dc4628', '#ff9a52', '#ffe8b4'], dust: '#6a383a' },
          'Solar Amber': { sky: ['#140a08', '#22120e', '#361c14'], ring: ['#8c4014', '#e48426', '#ffc658', '#fff0c4'], dust: '#724c38' },
          'Rose Umbra': { sky: ['#140614', '#240b24', '#381434'], ring: ['#8a204c', '#d8487c', '#ff94b4', '#ffe4ee'], dust: '#683a52' },
        }[lCorona];
        SKY = pal(COR.sky); INK = hx('#0c0408');
        const rt = hx(COR.dust), ringP = pal(COR.ring); ACCENT = ringP[2];
        DUST = [hx('#180a10'), hx('#28121a'), mix(hx('#3c1e26'), rt, 0.25), mix(hx('#542a32'), rt, 0.35), mix(hx('#743c40'), rt, 0.4), mix(hx('#a45a4e'), ringP[1], 0.35), ringP[2]];
        FO = [hx('#2a1014'), hx('#68261e'), ringP[1], ringP[2], ringP[3]];
        CAB = [hx('#28141c'), hx('#542c38'), hx('#8c5660'), hx('#c89290'), hx('#fce0d2')];
        MET = [hx('#26121a'), hx('#583038'), hx('#9c686a')];
        FL = [ringP[1], ringP[2], ringP[3]]; WARM = hx('#ffe29c');
        STAR = [hx('#542638'), hx('#a85e70'), hx('#ffd4c8')];
        EC = { ring: ringP, core: hx('#10050c') }; PL = null; HS = null;
      } else if (isHS) {
        const HS_ATMOS = {
          'Azure Noon': {
            sky: ['#0f3268', '#1e5e9c', '#469cd0', '#90d8ee', '#dcf8fc'],
            cer: ['#445e7c', '#7c98b4', '#b6cee0', '#e4f2fa', '#fcfeff'],
            teal: ['#0b4a5c', '#168c9e', '#36dad6', '#9cfaf4', '#ecfffe'],
            gold: ['#704814', '#bc8224', '#f2c44c', '#fff0a8'],
            cloud: ['#a4cce0', '#dcf2fa', '#f8fdff'],
            sun: ['#ffda78', '#fff4c8', '#ffffff'],
            flora: ['#14564e', '#248c7a', '#4cc2a6'],
            ink: '#162842',
          },
          'Golden Dawn': {
            sky: ['#1b2454', '#4a467e', '#b06470', '#ee9e6c', '#ffe8b4'],
            cer: ['#4e5472', '#8a8ca4', '#c8c8d4', '#eeeef2', '#fffcf6'],
            teal: ['#0d4a58', '#188e9c', '#38d8d0', '#9ef8ee', '#eefffc'],
            gold: ['#7c4814', '#c87e22', '#f8be4c', '#fff0a8'],
            cloud: ['#c89896', '#f2cbb0', '#fff4dc'],
            sun: ['#ffba58', '#ffe8a4', '#fffcf0'],
            flora: ['#18544c', '#2a8672', '#56bc9e'],
            ink: '#1a2038',
          },
          'Aurora Dusk': {
            sky: ['#0a1638', '#153060', '#245882', '#388ca0', '#70d2d4'],
            cer: ['#2a4264', '#56789c', '#92b4ce', '#cce2f0', '#f2faff'],
            teal: ['#0c4e60', '#1896ac', '#40e8e4', '#a8fcf8', '#f0fffe'],
            gold: ['#785016', '#c68e28', '#f8d058', '#fff4b4'],
            cloud: ['#386684', '#70a8be', '#bce4ec'],
            sun: ['#9ef8f0', '#dcfef8', '#ffffff'],
            flora: ['#104848', '#1e7c72', '#42b8a4'],
            ink: '#0d1a34',
          },
        }[lAtmos];
        const cer = pal(HS_ATMOS.cer), teal = pal(HS_ATMOS.teal), gold = pal(HS_ATMOS.gold);
        SKY = pal(HS_ATMOS.sky); INK = hx(HS_ATMOS.ink); ACCENT = teal[2];
        DUST = [cer[0], cer[1], cer[2], cer[3], cer[4], teal[2], teal[3]];
        FO = cer;
        CAB = teal;
        MET = [gold[0], gold[1], gold[2]];
        FL = [teal[1], teal[2], teal[4]]; WARM = teal[3];
        STAR = [SKY[2], teal[3], hx('#ffffff')];
        EC = null; PL = null;
        HS = { cer, teal, gold, cloud: pal(HS_ATMOS.cloud), sun: pal(HS_ATMOS.sun), flora: pal(HS_ATMOS.flora) };
      } else {
        SKY = skyName === 'Star Cluster' ? pal(['#06071c', '#0b0c2a', '#14123a']) : pal(['#05061a', '#080a24', '#0e0d2e']);
        INK = hx('#04040f'); ACCENT = hx('#ffbe58');
        const tint = hx(GD.tint);
        DUST = terrainName === 'Polar Rim'
          ? [hx('#0e142a'), hx('#1c2644'), hx('#2e3c5e'), hx('#4a5c7e'), hx('#7084a4'), hx('#a2b6d0'), hx('#d8e4f2')]
          : [hx('#13142a'), hx('#22243c'), mix(hx('#363850'), tint, 0.14), mix(hx('#4c4e62'), tint, 0.25), mix(hx('#68687a'), tint, 0.34), mix(hx('#929084'), tint, 0.24), hx('#b8b4a4')];
        FO = pal(FOILS[foilName]);
        CAB = pal(['#262840', '#5e6280', '#aeb2c4', '#e2e3ea', '#fbf8ee']);
        MET = pal(['#2a2c3c', '#545868', '#8a8e9e']);
        FL = pal(['#ff7a30', '#ffbe58', '#fff2c0']); WARM = hx('#ffc874');
        STAR = pal(['#2a2e58', '#6a70a8', '#dfe2ff']);
        EC = ringed
          ? { sea: pal(['#885a34', '#b8824c']), shore: hx('#cfa068'), land: pal(['#a66e3c', '#d8ae74']), ice: hx('#f2dec0'), cloud: pal(['#caa47c', '#f4e4cc']), night: hx('#1c1428'), nightLand: hx('#241a32'), nightCloud: hx('#2a2038'), city: hx('#b8824c'), dusk: hx('#cc6a42'), air: hx('#f2c894') }
          : { sea: pal(['#1a4aa0', '#2a68c4']), shore: hx('#3a86cc'), land: pal(['#4a8a4a', '#b0a064']), ice: hx('#e4ecf6'), cloud: pal(['#a8bcd8', '#f2f6fc']), night: hx('#141c44'), nightLand: hx('#18204a'), nightCloud: hx('#1c2652'), city: hx('#e0b860'), dusk: hx('#c8785a'), air: hx('#a8d4ff') };
        PL = null; HS = null;
      }

      // Deterministic jagged plasma bolt helper (used by Voltaic Copper)
      function drawArc(tgt, x0, y0, x1, y1, tick, id, midCol, coreCol, amp = 2.2) {
        const segs = 5;
        let px = Math.round(x0), py = Math.round(y0);
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (let k = 1; k <= segs; k++) {
          const f = k / segs;
          const jit = k < segs ? (K.hash(tick, id * 17 + k, seed) - 0.5) * 2 * amp : 0;
          const qx = Math.round(x0 + dx * f + nx * jit);
          const qy = Math.round(y0 + dy * f + ny * jit);
          line(tgt, px, py + 1, qx, qy + 1, midCol);
          line(tgt, px, py, qx, qy, coreCol);
          px = qx; py = qy;
        }
      }

      // ---- Static background layer
      const bg = K.layer(n);
      let vcNodes = [], hsSails = [], hsHaloPts = [];
      if (isHS) {
        // Solarpunk smooth 5-step sunlit sky gradient with clean Bayer transitions
        const bSteps = SKY;
        for (let y = 0; y < H; y++) {
          const p = clamp(y / Math.max(1, H - 1), 0, 1) * (bSteps.length - 1);
          const bi = Math.min(bSteps.length - 2, Math.floor(p)), bf = p - bi;
          for (let x = 0; x < n; x++) {
            bg.d[y * n + x] = bSteps[bf > 0.35 && (bf - 0.35) / 0.65 > X.dith4(x, y) ? bi + 1 : bi];
          }
        }
        // Radiant sun-disc + crisp solar glow in upper sky
        glow(bg, ex, ey, er * 3.1, HS.sun[0], 4, 0.38, true);
        K.ell(bg, ex, ey, er, er, (x, y, nx, ny) => {
          const r2 = nx * nx + ny * ny;
          return r2 < 0.36 ? HS.sun[2] : r2 < 0.72 ? HS.sun[1] : HS.sun[0];
        });
        // Orbital Halo arch in upper sky (if Sails === 'Orbital Halo')
        if (lSails === 'Orbital Halo') {
          const hcx = n * 0.5, hcy = H + 9 * s, hrx = 30 * s, hry = 27 * s;
          for (let a = 0; a < 96; a++) {
            const ang = Math.PI + (a / 95) * Math.PI;
            const px = Math.round(hcx + Math.cos(ang) * hrx), py = Math.round(hcy + Math.sin(ang) * hry);
            if (px >= 0 && px < n && py >= 1 && py < H - 1) {
              put(bg, px, py - 1, HS.cer[4]);
              put(bg, px, py, HS.teal[2]);
              if (a % 14 === 0) { put(bg, px, py - 2, HS.gold[2]); put(bg, px, py, HS.teal[4]); }
              hsHaloPts.push([px, py]);
            }
          }
        } else if (lSails === 'Wing Sails') {
          hsSails = [
            { x: n * (sunSide > 0 ? 0.22 : 0.78), y: 8.5 * s, sz: 4.2, ph: 0.4, spd: 1.2 },
            { x: n * (sunSide > 0 ? 0.44 : 0.56), y: 12.5 * s, sz: 3.0, ph: 2.3, spd: 1.5 },
            { x: n * (sunSide > 0 ? 0.82 : 0.18), y: 16.5 * s, sz: 3.4, ph: 4.1, spd: 1.1 },
          ];
        } else {
          hsSails = [
            { x: n * 0.24, y: 10.5 * s, sz: 4.0, ph: 0.2, spd: 4.5, dir: 1 },
            { x: n * 0.72, y: 16.0 * s, sz: 3.2, ph: 2.7, spd: 3.4, dir: -1 },
          ];
        }
        // Sunlit cumulus cloud banks along the horizon
        for (let k = 0; k < 7; k++) {
          const cx0 = (k * 8.2 + (K.hash(k, 21, seed) - 0.5) * 3) * s;
          const cy0 = H - (1.8 + K.hash(k, 22, seed) * 3.8) * s;
          const rw = (5.5 + K.hash(k, 23, seed) * 4.5) * s, rh = (2.2 + K.hash(k, 24, seed) * 1.8) * s;
          K.ell(bg, cx0, cy0, rw, rh, (x, y, nx, ny) => y < H ? (ny < -0.25 ? HS.cloud[2] : ny < 0.3 ? HS.cloud[1] : HS.cloud[0]) : 0);
        }
      } else {
        K.bands(bg, 0, H, SKY);
        if (!leg && skyName === 'Star Cluster') {
          // Luminous diagonal nebula band across sky
          for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
            const dN = Math.abs((y - H * 0.42) * 0.85 + (x - n * 0.5) * 0.52 * sunSide + Math.sin(x * 0.16 + seed) * 2.5);
            if (dN < 4.5 * s) bg.d[y * n + x] = mix(bg.d[y * n + x], hx('#3a3278'), 0.45);
            else if (dN < 8 * s && X.dith4(x, y) > (dN - 4.5 * s) / (3.5 * s)) bg.d[y * n + x] = mix(bg.d[y * n + x], hx('#2a2860'), 0.35);
          }
        }
      }

      // Voltaic Copper sky centerpiece (Orbital Coil / Tesla Spires / Plasma Rift)
      if (isVC) {
        if (lConduit === 'Plasma Rift') {
          // Blazing diagonal electric-cyan plasma storm rift tearing across the forge sky
          for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
            const wave = Math.sin(x * 0.18 + seed) * 2.2 + Math.cos(y * 0.25 + seed) * 1.1;
            const dR = Math.abs((y - H * 0.36) * 0.88 - (x - n * 0.5) * 0.46 * sunSide + wave);
            if (dR < 1.2 * s) bg.d[y * n + x] = PL[4];
            else if (dR < 2.6 * s) bg.d[y * n + x] = PL[2];
            else if (dR < 5.2 * s) bg.d[y * n + x] = mix(bg.d[y * n + x], PL[1], 0.58);
            else if (dR < 9.5 * s && X.dith4(x, y) > (dR - 5.2 * s) / (4.3 * s)) bg.d[y * n + x] = mix(bg.d[y * n + x], PL[0], 0.55);
          }
          // Glowing copper-ringed plasma orb floating on the rift axis
          glow(bg, ex, ey, er + 4.5 * s, PL[1], 3, 0.55, true);
          K.ell(bg, ex, ey, er * 0.85, er * 0.85, (x, y, nx, ny) => {
            const e2 = nx * nx + ny * ny, l = nx * -sunSide * 0.7 - ny * 0.5;
            if (e2 > 0.72) return l > 0 ? FO[4] : PL[2];
            return Math.abs(ny) < 0.22 ? PL[3] : l > 0.2 ? FO[3] : l > -0.2 ? FO[2] : FO[0];
          });
          vcNodes.push([Math.round(ex), Math.round(ey)], [Math.round(n * (sunSide > 0 ? 0.18 : 0.82)), Math.round(H * 0.42)]);
        } else if (lConduit === 'Orbital Coil') {
          // Monumental hammered-copper orbital induction sphere with glowing plasma equator & tilted containment ring
          glow(bg, ex, ey, er + 7 * s, PL[0], 4, 0.65);
          glow(bg, ex, ey, er + 3.2 * s, PL[1], 3, 0.5, true);
          // Back half of tilted plasma ring
          const tilt = -0.34 * sunSide, ct = Math.cos(tilt), st = Math.sin(tilt);
          for (let y = Math.max(0, Math.floor(ey - er * 1.4)); y <= Math.min(H - 1, Math.ceil(ey + er * 1.4)); y++) {
            for (let x = Math.max(0, Math.floor(ex - er * 1.8)); x <= Math.min(n - 1, Math.ceil(ex + er * 1.8)); x++) {
              const dx = (x + 0.5 - ex) / er, dy = (y + 0.5 - ey) / er;
              const rx = dx * ct - dy * st, ry = (dx * st + dy * ct) * 3.0;
              const rr = Math.hypot(rx, ry);
              if (rr >= 1.24 && rr <= 1.56 && ry <= 0 && dx * dx + dy * dy > 0.96) {
                bg.d[y * n + x] = rr < 1.38 ? PL[2] : FO[3];
              }
            }
          }
          // Hammered copper sphere body with blazing cyan equator trench
          K.ell(bg, ex, ey, er, er, (x, y, nx, ny) => {
            const e2 = nx * nx + ny * ny, nzz = Math.sqrt(Math.max(0, 1 - e2));
            const l = nx * -sunSide * 0.72 - ny * 0.34 + nzz * 0.6;
            if (Math.abs(ny + nx * 0.18 * sunSide) < 0.13) return l > 0.1 ? PL[4] : PL[2];
            if (e2 > 0.82) return l > 0.15 ? FO[4] : PL[2];
            const dimple = ((x * 3 + y * 5) & 7) === 0 ? 0.18 : 0;
            const lv = l + dimple;
            return lv > 0.66 ? FO[4] : lv > 0.34 ? FO[3] : lv > 0.04 ? FO[2] : lv > -0.25 ? FO[1] : FO[0];
          });
          // Front half of tilted plasma ring
          for (let y = Math.max(0, Math.floor(ey - er * 1.4)); y <= Math.min(H - 1, Math.ceil(ey + er * 1.4)); y++) {
            for (let x = Math.max(0, Math.floor(ex - er * 1.8)); x <= Math.min(n - 1, Math.ceil(ex + er * 1.8)); x++) {
              const dx = (x + 0.5 - ex) / er, dy = (y + 0.5 - ey) / er;
              const rx = dx * ct - dy * st, ry = (dx * st + dy * ct) * 3.0;
              const rr = Math.hypot(rx, ry);
              if (rr >= 1.24 && rr <= 1.56 && ry > 0) {
                bg.d[y * n + x] = rr < 1.38 ? PL[3] : FO[4];
              }
            }
          }
          vcNodes.push([Math.round(ex - er * 0.8), Math.round(ey + er * 0.4)], [Math.round(ex + er * 0.8), Math.round(ey - er * 0.4)]);
        } else {
          // Tesla Spires: forged copper moonlet high overhead; giant spires drawn right after ridges
          glow(bg, ex, ey, er + 4 * s, PL[0], 3, 0.55);
          K.ell(bg, ex, ey, er, er, (x, y, nx, ny) => {
            const e2 = nx * nx + ny * ny, l = nx * -sunSide * 0.72 - ny * 0.35 + Math.sqrt(Math.max(0, 1 - e2)) * 0.58;
            if (e2 > 0.80) return l > 0.15 ? FO[4] : PL[2];
            return l > 0.55 ? FO[4] : l > 0.2 ? FO[3] : l > -0.15 ? FO[2] : FO[0];
          });
        }
      }

      // Blood Eclipse corona rays & backlit giant Earth halo baked into bg
      if (isEC) {
        const ringP = EC.ring;
        glow(bg, ex, ey, er + 10 * s, ringP[0], 4, 0.65);
        glow(bg, ex, ey, er + 5 * s, ringP[1], 3, 0.55, true);
        if (lEclipse === 'Twin Wings') {
          for (let q = -18; q <= 18; q++) {
            const xx = Math.round(ex + q * s), aw = Math.max(0, (1 - Math.abs(q) / 18) * 3.5 * s);
            for (let dy = -Math.round(aw); dy <= Math.round(aw); dy++) {
              const yy = Math.round(ey + dy - q * 0.14 * sunSide);
              if (Math.hypot(xx - ex, yy - ey) > er + 0.4) put(bg, xx, yy, Math.abs(dy) < aw * 0.45 ? mix(bg.d[clamp(yy, 0, n - 1) * n + clamp(xx, 0, n - 1)], ringP[2], 0.45) : mix(bg.d[clamp(yy, 0, n - 1) * n + clamp(xx, 0, n - 1)], ringP[1], 0.25));
            }
          }
        }
      }

      // ---- Horizon ridge (multi-layered silhouettes + canyon cliff / polar spires)
      const ridge = new Float32Array(n), ridgeFar = new Float32Array(n);
      const cliffSide = lxHome < n * 0.5 ? 1 : -1;
      for (let x = 0; x < n; x++) {
        let r1 = H - GD.ridge * s * (0.5 + 0.3 * Math.sin(x * 0.09 / s + ph1) + 0.22 * Math.sin(x * 0.24 / s + ph2) + 0.1 * Math.sin(x * 0.55 / s));
        if (terrainName === 'Polar Rim') r1 = H - GD.ridge * s * (0.3 + 0.7 * Math.abs(Math.sin(x * 0.13 / s + ph1)) * (0.6 + 0.4 * Math.cos(x * 0.31 / s + ph2)));
        if (terrainName === 'Canyon') {
          const edge = (x - n * (0.5 + cliffSide * 0.16)) * cliffSide;
          r1 = edge > 0 ? H - (6.5 + Math.min(4.5, edge * 0.35)) * s : H - 1.8 * s * (0.6 + 0.4 * Math.sin(x * 0.18 + ph1));
        }
        ridge[x] = isHS ? H - 2 * s : r1;
        ridgeFar[x] = r1 - (2.4 + 1.6 * Math.sin(x * 0.14 / s + ph2 + 2)) * s;
      }

      // Precompute Earth / Planet pixel table for fast per-frame rotation (Standard only)
      const ePixIdx = [], ePixJ = [], ePixLon = [], ePixL = [], ePixRim = [], ePixSea = [];
      const ringBack = [], ringFront = [];
      if (!leg) {
        const W = world.W, Hw = world.H, r2 = er * er, rim = Math.max(1.2, er * 0.08);
        const y0 = Math.max(0, Math.floor(ey - er)), y1 = Math.min(n - 1, Math.ceil(ey + er));
        for (let y = y0; y <= y1; y++) {
          const dy = y + 0.5 - ey, ww = r2 - dy * dy;
          if (ww <= 0) continue;
          const half = Math.sqrt(ww), x0 = Math.max(0, Math.floor(ex - half)), x1 = Math.min(n - 1, Math.ceil(ex + half));
          const ny = dy / er, lat = Math.asin(clamp(-ny, -1, 1)), j = clamp(Math.floor((0.5 - lat / Math.PI) * Hw), 0, Hw - 1);
          for (let x = x0; x <= x1; x++) {
            if (lowEarth && y >= Math.round(ridge[x])) continue;
            const nx = (x + 0.5 - ex) / er, e2 = nx * nx + ny * ny;
            if (e2 > 1) continue;
            const nzz = Math.sqrt(1 - e2), lonA = Math.atan2(nx, nzz);
            const l = nx * L[0] + ny * L[1] + nzz * L[2];
            ePixIdx.push(y * n + x); ePixJ.push(j); ePixLon.push(lonA); ePixL.push(l);
            ePixRim.push(e2 > (1 - rim / er) * (1 - rim / er) ? 1 : 0);
            ePixSea.push(0);
          }
        }
        if (ringed) {
          const tilt = -0.32 * sunSide, ct = Math.cos(tilt), st = Math.sin(tilt);
          for (let y = Math.max(0, Math.floor(ey - er * 1.4)); y <= Math.min(n - 1, Math.ceil(ey + er * 1.4)); y++) {
            for (let x = Math.max(0, Math.floor(ex - er * 2.2)); x <= Math.min(n - 1, Math.ceil(ex + er * 2.2)); x++) {
              const dx = (x + 0.5 - ex) / er, dy = (y + 0.5 - ey) / er;
              const rx = dx * ct - dy * st, ry = (dx * st + dy * ct) * 3.1;
              const rr = Math.hypot(rx, ry);
              if (rr < 1.25 || rr > 2.05 || (rr > 1.68 && rr < 1.78)) continue;
              const inDisc = dx * dx + dy * dy <= 1.02;
              const col = rr < 1.52 ? hx('#e6c496') : rr < 1.7 ? hx('#c89c6a') : hx('#a88258');
              const lit = (dx * sunSide > -0.35 || ry > 0) ? col : hx('#48384a');
              if (ry > 0) ringFront.push([y * n + x, lit]);
              else if (!inDisc) ringBack.push([y * n + x, lit]);
            }
          }
        }
      }
      const eLen = ePixIdx.length;
      const EP_IDX = new Int32Array(ePixIdx), EP_J = new Uint8Array(ePixJ), EP_LON = new Float32Array(ePixLon), EP_L = new Float32Array(ePixL), EP_RIM = new Uint8Array(ePixRim);

      // Draw static sky glow / Blood Eclipse disc into bg
      if (isEC) {
        const ringP = EC.ring;
        K.ell(bg, ex, ey, er + 1.2, er + 1.2, (x, y, nx, ny) => {
          const e = Math.hypot(nx, ny);
          if (e < 0.80) return EC.core;
          if (e < 0.91) return ringP[2];
          return ringP[1];
        });
        if (lEclipse === 'Diamond Ring') {
          const fx = ex + sunSide * er * 0.76, fy = ey - er * 0.56;
          glow(bg, fx, fy, 4.5 * s, ringP[2], 3, 0.85, true);
          for (let q = -5; q <= 5; q++) {
            put(bg, fx + q, fy, Math.abs(q) < 2 ? ringP[3] : ringP[2]);
            put(bg, fx, fy + q, Math.abs(q) < 2 ? ringP[3] : ringP[2]);
          }
          put(bg, fx, fy, WHITE);
        }
      } else if (!leg) {
        glow(bg, ex, ey, er + 3.5 * s, ringed ? hx('#5c3c28') : hx('#2a4a8c'), 3, 0.35);
      }

      // ---- Horizon structures & ground plain
      if (isHS) {
        // Gleaming white ceramic-alloy solarpunk sky-spires rising from the clouds!
        const spires = [
          { x: Math.round(n * 0.11), h: 17, w: 3.5 },
          { x: Math.round(n * 0.24), h: 12, w: 2.8 },
          { x: Math.round(n * 0.76), h: 14, w: 3.0 },
          { x: Math.round(n * 0.89), h: 19, w: 3.8 },
        ];
        if (lDeck === 'Sky-Spire Deck') spires.push({ x: Math.round(n * (sunSide > 0 ? 0.37 : 0.63)), h: 9, w: 2.4 });
        for (const sp of spires) {
          const topY = Math.max(3, H - Math.round(sp.h * s));
          for (let y = topY; y < H; y++) {
            const f = (y - topY) / Math.max(1, H - topY);
            const hw = Math.max(0, Math.round(sp.w * s * Math.pow(f, 0.72)));
            for (let dx = -hw; dx <= hw; dx++) {
              const px = sp.x + dx;
              if (px < 0 || px >= n) continue;
              const isLit = dx * sunSide < 0;
              const col = dx === 0 && y > topY + 2 && ((y - topY) & 1) === 0 ? HS.teal[2]
                : Math.abs(dx) === hw ? (isLit ? HS.cer[4] : HS.cer[1])
                : isLit ? HS.cer[3] : HS.cer[2];
              put(bg, px, y, col);
            }
          }
          // Glowing spire needle tip + gold collar
          put(bg, sp.x, topY - 1, HS.teal[3]);
          put(bg, sp.x, topY - 2, HS.cer[4]);
          put(bg, sp.x, topY + 2, HS.gold[2]);
          if (sp.h >= 14) {
            // Curved cantilevered ceramic sky-balcony
            rect(bg, sp.x - 3, topY + 6, 7, 1, HS.cer[4]);
            rect(bg, sp.x - 2, topY + 7, 5, 1, HS.teal[2]);
          }
        }
        // Subtle sunlit horizon bridge linking flank spires
        const brY = H - Math.round(5 * s);
        for (let x = Math.round(n * 0.11); x <= Math.round(n * 0.24); x++) { put(bg, x, brY, HS.cer[3]); put(bg, x, brY + 1, HS.teal[1]); }
        for (let x = Math.round(n * 0.76); x <= Math.round(n * 0.89); x++) { put(bg, x, brY - 1, HS.cer[3]); put(bg, x, brY, HS.teal[1]); }

        // Foreground futuristic ceramic-alloy landing deck (varies boldly by lDeck!)
        if (lDeck === 'Cloud Viaduct') {
          // Luminous sunlit cloud floor below + sweeping white ceramic-alloy viaduct bridge arches!
          for (let y = H; y < n; y++) {
            for (let x = 0; x < n; x++) {
              const cl = Math.sin(x * 0.2 + y * 0.15) > 0.2 ? HS.cloud[2] : y < H + 8 ? HS.cloud[1] : HS.cloud[0];
              bg.d[y * n + x] = cl;
            }
          }
          // Viaduct deck slab + gleaming ceramic arches & glowing teal under-ribs
          for (let y = H; y <= groundY + 2; y++) {
            for (let x = 0; x < n; x++) {
              const isEdge = y === H || y === groundY + 2;
              const isRail = y === H + 1 || y === groundY + 1;
              bg.d[y * n + x] = isEdge ? HS.cer[4] : isRail ? HS.teal[2] : ((x % 8 === 0) ? HS.cer[2] : HS.cer[3]);
            }
          }
          // Sculpted white ceramic viaduct piers & curved arches below deck
          for (let y = groundY + 3; y < n; y++) {
            for (let x = 0; x < n; x++) {
              const span = ((x + 6) % 16) - 8;
              const archY = groundY + 3 + Math.round((1 - (span * span) / 64) * 5.2);
              if (y <= archY) {
                bg.d[y * n + x] = y === archY ? HS.teal[2] : Math.abs(span) > 5 ? HS.cer[1] : HS.cer[2];
              }
            }
          }
          // Solar-gold maglev rail markers along top of viaduct
          for (let x = 3; x < n - 3; x += 6) { put(bg, x, H, HS.gold[2]); put(bg, x + 1, H, HS.gold[3]); }
        } else {
          // Sky-Spire Deck & Glass Atrium: gleaming curved white ceramic-alloy platform with clean radial seams
          for (let y = H; y < n; y++) {
            const p = (y - H) / Math.max(1, n - H - 1);
            const depth = 1 + p * 0.9;
            for (let x = 0; x < n; x++) {
              const rx = (x - n * 0.5) / depth;
              let col = y === H ? HS.cer[4] : y === H + 1 ? HS.teal[2] : p < 0.35 ? HS.cer[3] : p < 0.72 ? HS.cer[2] : HS.cer[1];
              // Sleek perspective-angled architectural panel lines (no Venetian-blind stripes!)
              if (y > H + 1 && Math.abs((rx + 40) % 10 - 5) < 0.42) col = mix(col, HS.cer[0], 0.55);
              if (y === H + 2 && Math.abs(x - lxHome) < 16) col = HS.cer[4];
              bg.d[y * n + x] = col;
            }
          }
          if (lDeck === 'Sky-Spire Deck') {
            // Terraced solarpunk emerald-teal garden strips flanking the landing pad + glowing teal rim
            for (const [gx0, gw] of [[1, 11], [n - 12, 11]]) {
              rect(bg, gx0, H + 2, gw, 3, HS.flora[1]);
              for (let x = gx0; x < gx0 + gw; x++) {
                put(bg, x, H + 2, (x & 1) ? HS.flora[2] : HS.flora[1]);
                put(bg, x, H + 4, HS.flora[0]);
                put(bg, x, H + 5, HS.cer[4]);
              }
            }
            // Recessed teal energy glass light strip across front edge
            rect(bg, 4, n - 3, n - 8, 1, HS.teal[2]);
            rect(bg, 8, n - 3, n - 16, 1, HS.teal[3]);
          } else {
            // Glass Atrium: sweeping curved teal energy-glass dome ribs framing left & right
            for (const side of [-1, 1]) {
              const ax0 = side < 0 ? 0 : n - 1;
              for (let q = 0; q <= 13; q++) {
                const f = q / 13;
                const ax = Math.round(ax0 - side * f * 11 * s);
                const ay = Math.round(H + 1 - Math.sin(f * Math.PI * 0.5) * 11 * s);
                put(bg, ax, ay, HS.cer[4]);
                put(bg, ax, ay + 1, HS.teal[2]);
                put(bg, ax - side, ay + 1, HS.teal[3]);
                if (q % 4 === 2) {
                  for (let yy = ay + 2; yy <= H + 1; yy++) put(bg, ax, yy, (yy & 1) ? HS.teal[1] : HS.teal[2]);
                }
              }
            }
            // Sleek curved teal energy-glass atrium perimeter channel framing the ceramic deck
            rect(bg, 2, n - 2, n - 4, 1, HS.teal[2]);
            rect(bg, 8, n - 2, n - 16, 1, HS.teal[3]);
          }
        }
        // Glowing inlaid solar-gold & teal touchdown pad ellipse directly under lander
        K.ell(bg, lxHome, groundY + 0.5, 11.5 * s, 2.6 * s, (x, y, nx, ny) => {
          const e = Math.hypot(nx, ny);
          if (y < H) return 0;
          if (e > 0.84) return HS.gold[2];
          if (e > 0.66) return HS.teal[2];
          if (e > 0.48) return HS.cer[4];
          return HS.teal[1];
        });
        glow(bg, lxHome, groundY + 0.5, 7 * s, HS.teal[2], 2, 0.3, true);
      } else {
        // Draw far mountain range + foreground ridge into bg (Standard, Blood Eclipse, Voltaic Copper)
        for (let x = 0; x < n; x++) {
          const topF = Math.round(ridgeFar[x]), top = Math.round(ridge[x]);
          if (terrainName !== 'Mare' || isVC) {
            for (let y = Math.max(0, topF); y < Math.min(H, top); y++) {
              bg.d[y * n + x] = isVC ? (y === topF ? PL[1] : DUST[0]) : (y === topF ? DUST[3] : DUST[1]);
            }
          }
          const facing = (ridge[Math.max(0, x - 1)] - ridge[Math.min(n - 1, x + 1)]) * -sunSide;
          for (let y = Math.max(0, top); y < H; y++) {
            if (isVC) {
              const dimple = ((x * 5 + y * 3) & 11) === 0;
              bg.d[y * n + x] = y === top ? (facing > 0.05 ? FO[4] : PL[2])
                : facing > 0.12 ? (dimple ? FO[4] : FO[3])
                : facing > -0.1 ? (dimple ? FO[3] : DUST[4])
                : (dimple ? PL[1] : DUST[2]);
            } else {
              bg.d[y * n + x] = y === top ? (facing > 0.04 ? DUST[6] : DUST[4]) : facing > 0.14 ? DUST[4] : facing > -0.14 ? DUST[3] : DUST[2];
            }
          }
        }

        // Voltaic Copper: Tesla Spires rising dramatically from left & right ridges!
        if (isVC && lConduit === 'Tesla Spires') {
          const spDefs = [
            { x: Math.round(7 * s), topY: Math.round(H - 17 * s) },
            { x: Math.round(n - 8 * s), topY: Math.round(H - 19 * s) },
          ];
          for (const sp of spDefs) {
            const baseY = Math.min(H + 2, Math.round(ridge[clamp(sp.x, 0, n - 1)]) + 4);
            for (let y = sp.topY + 2; y <= baseY; y++) {
              const hw = y > baseY - 3 ? 2 : 1;
              for (let dx = -hw; dx <= hw; dx++) {
                put(bg, sp.x + dx, y, dx === -sunSide ? FO[4] : dx === 0 ? FO[2] : PL[1]);
              }
              // Horizontal copper toroidal insulator rings
              if ((y - sp.topY) % 4 === 0 && y < baseY - 1) {
                put(bg, sp.x - 2, y, FO[3]); put(bg, sp.x + 2, y, PL[2]);
              }
            }
            glow(bg, sp.x, sp.topY, 4.5 * s, PL[1], 3, 0.7, true);
            K.ell(bg, sp.x, sp.topY, 2.0 * s, 2.0 * s, (x, y, nx, ny) => nx * nx + ny * ny < 0.45 ? PL[4] : PL[2]);
            vcNodes.push([sp.x, sp.topY]);
          }
        }

        // Ground plain + geological strata/drifts (or sculpted hammered metallic copper surface for isVC)
        for (let y = H; y < n; y++) {
          for (let x = 0; x < n; x++) {
            if (isVC) {
              const sheen = Math.sin(x * 0.24 - y * 0.32 + ph1) + 0.5 * Math.cos(x * 0.52 + y * 0.28 + ph2);
              const depth = (y - H) / Math.max(1, n - H - 1);
              bg.d[y * n + x] = sheen > 1.05 ? DUST[5]
                : sheen > 0.35 ? DUST[4]
                : sheen < -0.85 ? DUST[1]
                : depth < 0.22 ? DUST[3] : DUST[2];
            } else {
              bg.d[y * n + x] = y < H + 3 * s ? DUST[4] : DUST[3];
            }
          }
        }
        if (isVC) {
          // Subtle hammered metallic copper horizon glints & inlaid plasma touchdown ring
          for (let k = 0; k < 10; k++) {
            const y = Math.round(H + 2 + K.hash(k, 8, seed) * (n - H - 4)), x = K.hash(k, 9, seed) * n, w = (2 + (k % 3)) * s;
            rect(bg, x, y, w, 1, k % 3 === 0 ? PL[1] : DUST[5]);
          }
          K.ell(bg, lxHome, groundY + 0.5, 11 * s, 2.3 * s, (x, y, nx, ny) => {
            const e = Math.hypot(nx, ny);
            if (y < H) return 0;
            return e > 0.82 ? FO[3] : e > 0.64 ? PL[2] : DUST[1];
          });
        } else {
          for (let k = 0; k < 16; k++) {
            const y = Math.round(H + 3 + K.hash(k, 8, seed) * (n - H - 3)), p = (y - H) / (n - H), x = K.hash(k, 9, seed) * n, w = (2 + p * 6) * s;
            rect(bg, x, y, w, 1, k & 1 ? DUST[4] : DUST[2]);
          }
        }

        // Craters (keep landing spot clear)
        const craters = [];
        for (let k = 0; k < GD.craters; k++) {
          const p = R.range(0.08, 1), y = H + 3 + p * (n - H - 4), rx = (1.6 + p * R.range(2, 5.8)) * s, x = R.range(-0.05, 1.05) * n;
          if (Math.abs(x - lxHome) < 13 * s && Math.abs(y - groundY) < 5 * s) continue;
          if (craters.some(c => Math.abs(c.x - x) < c.rx + rx + 1 && Math.abs(c.y - y) < 3 * s)) continue;
          craters.push({ x, y, rx, ry: rx * 0.36 });
        }
        craters.sort((a, b) => a.y - b.y);
        for (const c of craters) {
          if (isVC) {
            // Forged metallic copper crater bowls with electric-cyan plasma rim reflections!
            K.ell(bg, c.x, c.y + 0.4, c.rx + 1.1, c.ry + 1.1, (x, y, nx, ny) => nx * sunSide < -0.15 ? FO[4] : PL[2]);
            K.ell(bg, c.x, c.y, c.rx, c.ry, (x, y, nx, ny) => {
              const e2 = nx * nx + ny * ny;
              return e2 < 0.25 ? PL[1] : nx * sunSide > 0.35 ? FO[3] : DUST[0];
            });
          } else {
            K.ell(bg, c.x, c.y + 0.4, c.rx + 1, c.ry + 1, (x, y, nx, ny) => ny > 0 ? DUST[4] : nx * sunSide > -0.2 ? DUST[5] : DUST[4]);
            K.ell(bg, c.x, c.y, c.rx, c.ry, (x, y, nx, ny) => nx * sunSide > 0.5 ? DUST[4] : nx * sunSide > -0.15 - ny * 0.3 ? DUST[2] : DUST[1]);
          }
        }
        for (let k = 0; k < 7; k++) {
          const x = Math.round(R.range(0, n)), y = Math.round(H + 2 + R.range(0, 1) * (n - H - 3)), w = R.pick([2, 2, 3]);
          if (Math.abs(x - lxHome) < 10 * s && Math.abs(y - groundY) < 4 * s) continue;
          rect(bg, x, y, w, 1, isVC ? FO[4] : DUST[5]);
          rect(bg, x - sunSide, y + 1, w, 1, isVC ? PL[1] : DUST[1]);
        }

        // Voltaic Copper: foreground copper capacitor pylons for Orbital Coil / Plasma Rift
        if (isVC && lConduit !== 'Tesla Spires') {
          const pyXs = [Math.round(5 * s), Math.round(n - 6 * s)];
          const pyY = Math.round(H + (groundY - H) * 0.5);
          for (const px0 of pyXs) {
            rect(bg, px0 - 1, pyY - 6, 3, 7, FO[1]);
            rect(bg, px0 - 1, pyY - 6, 1, 7, FO[3]);
            rect(bg, px0 + 1, pyY - 6, 1, 7, PL[1]);
            rect(bg, px0 - 2, pyY - 3, 5, 1, FO[4]);
            put(bg, px0, pyY - 7, PL[3]); put(bg, px0, pyY - 8, PL[4]);
            glow(bg, px0, pyY - 7.5, 3.2 * s, PL[1], 2, 0.55, true);
            vcNodes.push([px0, pyY - 7]);
          }
        }
      }

      // ---- Site props (Relay Dish / Parked Rover) baked cleanly onto the opposite side from lander
      const propSide = lxHome < n * 0.5 ? 1 : -1;
      const propX = clamp(Math.round(lxHome + propSide * 18 * s), 5, n - 10);
      const propY = Math.round(H + (groundY - H) * 0.58);
      const hasDish = !leg && siteName === 'Relay Dish';
      const hasRover = !leg && siteName === 'Rover';
      if (hasDish) {
        rect(bg, propX - 1, propY - 1, 3, 2, MET[1]);
        rect(bg, propX, propY - 6, 1, 6, MET[2]);
        rect(bg, propX - 4, propY - 4, 3, 2, hx('#2a5ca8')); rect(bg, propX + 2, propY - 4, 3, 2, hx('#2a5ca8'));
        put(bg, propX - 1, propY - 7, CAB[3]); put(bg, propX, propY - 7, CAB[4]); put(bg, propX + 1, propY - 6, CAB[2]);
        rect(bg, propX - 1 - sunSide, propY + 1, 4, 1, DUST[1]);
      } else if (hasRover) {
        const rMap = { a: CAB[4], l: WARM, m: MET[2], b: CAB[3], G: FO[3], w: DUST[0] };
        const tmp = K.layer(n);
        K.blit(tmp, ROVER_SPR, propX - 4, propY - 4, rMap, propSide < 0);
        K.commit(bg, tmp, INK);
        for (let q = 1; q <= 5; q++) put(bg, propX - propSide * (4 + q * 2), propY + 1, DUST[2]);
      }
      if (isEC && lLight === 'Red Mist') glow(bg, n * 0.5, H + 2, 16 * s, EC.ring[0], 3, 0.35);

      const stars = starfield(seed, skyName === 'Star Cluster' ? 68 : 46, 0, 0, n, H - 3);
      const SPW = LANDER_SPR.w, SPH = LANDER_SPR.h, Lr = K.layer(n);
      const foilMap = {
        D: FO[0], g: FO[1], G: FO[2], h: FO[3], H: FO[4],
        k: isHS ? HS.cer[1] : CAB[1], c: isHS ? HS.cer[2] : CAB[2], w: isHS ? HS.cer[3] : CAB[3], W: isHS ? HS.cer[4] : CAB[4],
        v: isVC ? PL[1] : isHS ? HS.teal[0] : hx('#101430'),
        V: isVC ? PL[4] : isHS ? HS.teal[3] : hx('#7aa8e8'),
        m: MET[2], n: MET[1],
        a: isVC ? PL[3] : isHS ? HS.gold[2] : CAB[3],
        o: isVC ? FO[3] : isHS ? HS.gold[2] : MET[2],
        e: isVC ? FO[0] : isHS ? HS.teal[0] : MET[0],
        E: isVC ? PL[2] : isHS ? HS.teal[2] : MET[1],
        r: isVC ? PL[3] : isHS ? HS.teal[3] : MET[2],
        p: isVC ? PL[1] : isHS ? HS.teal[2] : CAB[2],
      };
      const SUITMAP = {
        s: isHS ? HS.cer[4] : isVC ? FO[4] : CAB[4],
        V: isVC ? PL[3] : isHS ? HS.teal[2] : hx('#1c2448'),
        g: isVC ? PL[4] : isHS ? HS.gold[2] : FO[3],
        b: isHS ? HS.gold[1] : CAB[2],
        m: MET[1],
      };
      const crease = Array.from({ length: 9 }, (_, k) => [5 + (K.hash(k, 1, seed) * 14 | 0), 10 + (K.hash(k, 2, seed) * 4 | 0)]);

      // Particles: dust puffs, meteors, dropped beacons
      const MAXD = 64, dx_ = new Float32Array(MAXD), dy_ = new Float32Array(MAXD), dvx = new Float32Array(MAXD), dvy = new Float32Array(MAXD), dage = new Float32Array(MAXD), dlife = new Float32Array(MAXD), dr = new Float32Array(MAXD);
      let dh = 0, rnd = 0, tapSeq = 0;
      const h01 = () => K.hash(rnd++, 5, seed);
      const dust = (x, y, vx, vy, r, life) => { const i = dh; dh = (dh + 1) % MAXD; dx_[i] = x; dy_[i] = y; dvx[i] = vx; dvy[i] = vy; dr[i] = r; dage[i] = 0; dlife[i] = life; };
      const prints = [], beacons = [], meteors = [];
      let nextMeteor = (!leg && siteName === 'Meteor Shower') ? 0.6 : 4.5;

      // Mission state machine + interactive steering
      let st = 'descend', since = start === 'high' ? 0.4 : 1.9, lastT = 0, cyc = 0;
      let lx = lxHome, alt = 0, hatch = 0, flame = 0, rcsDir = 0, testPuff = 0;
      let fx = 0, fy = 0, fState = 'in', hopT = 0, hopFrom = 0, hopTo = 0, target = 0, roamLeft = 0, pauseT = 0;
      const A0 = 36 * s, DESC = 6.5;
      if (start === 'out') {
        const dir = lxHome < n / 2 ? 1 : -1;
        st = 'parked'; since = 3; hatch = 1; fState = 'ground';
        fx = clamp(lxHome + dir * R.range(13, 17) * s, 3, n - 4); fy = groundY + 1;
        roamLeft = 10; target = fx; pauseT = 1.5;
        for (let x = lxHome + dir * 4; Math.abs(x - fx) > 2; x += dir * 3.5) prints.push([Math.round(x), groundY + 2]);
      }

      return (t) => {
        const dt = Math.min(0.2, Math.max(0.001, t - lastT)); lastT = t;
        since += dt; rcsDir = 0;
        if (testPuff > 0) testPuff = Math.max(0, testPuff - dt * 2.2);

        // ---- Tactile, immediate tap & drag interactions (zero R draws!)
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          if (ty >= H - 2) {
            // Ground tap: plant a blinking beacon + kick dust + command explorer / redirect landing
            beacons.push({ x: clamp(tx, 3, n - 4), y: clamp(ty, H + 1, n - 3), age: 0 });
            if (beacons.length > 5) beacons.shift();
            for (let q = 0; q < 5; q++) {
              const ang = K.hash(tapSeq, q + 10, seed) * Math.PI;
              dust(tx, clamp(ty, H + 1, groundY + 1), Math.cos(ang) * 9 * s, -Math.sin(ang) * 4 * s, 1.1 * s, 0.9);
            }
            if (fState === 'ground' || fState === 'hop') {
              target = clamp(tx, 3, n - 4); roamLeft = Math.max(roamLeft, 8); pauseT = 0;
              if (fState === 'ground') { fState = 'hop'; hopT = 0; hopFrom = fx; hopTo = fx + clamp(target - fx, -5.5 * s, 5.5 * s); }
            } else if (st === 'parked' && fState === 'in') {
              hatch = 1; fState = 'ladder'; hopT = 0.7;
            } else if (st === 'descend' || st === 'settle') {
              lx += clamp(tx - lx, -6 * s, 6 * s);
            }
          } else {
            // Sky tap: streak a crisp meteor from tap point + quick thruster flare
            const dir = tx < n * 0.5 ? 1 : -1;
            meteors.push({ x: tx, y: ty, vx: dir * 26 * s, vy: (8 + K.hash(tapSeq, 2, seed) * 7) * s, age: 0 });
            testPuff = 1;
            for (let q = 0; q < 4; q++) dust(lx + (q - 1.5) * 2.5, groundY, (q - 1.5) * 8 * s, -2.5 * s, 1.3 * s, 0.9);
          }
        }

        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          // Hold & drag: fire manual hover thrusters and steer the lander directly toward the pointer!
          const tx = clamp(g.input.x * n, 11 * s, n - 11 * s);
          const wantAlt = clamp(groundY - clamp(g.input.y * n + 8 * s, 12 * s, groundY), 2 * s, H * 0.85);
          if (st === 'gap') { st = 'descend'; since = 1; }
          if (fState !== 'in' && fState !== 'back') { fState = 'in'; hatch = 0; }
          const dx = tx - lx;
          rcsDir = Math.abs(dx) > 1.2 ? Math.sign(dx) : 0;
          lx = clamp(lx + clamp(dx, -22 * s * dt, 22 * s * dt), 11 * s, n - 11 * s);
          alt += (wantAlt - alt) * Math.min(1, dt * 7);
          flame = 1; st = 'hover'; since = 0;
        } else if (st === 'hover') {
          // Gently settle from manual hover
          alt = Math.max(0, alt - 16 * s * dt);
          flame = alt > 0.5 ? 0.85 : 0.3;
          if (alt <= 0.1) { alt = 0; st = 'settle'; since = 0.6; }
        } else if (st === 'descend') {
          const k = clamp(since / DESC, 0, 1); alt = A0 * (1 - k) * (1 - k);
          lx = lxHome + Math.round((1 - k) * (1 - k) * 6 * s * (K.hash(cyc, 3, seed) - 0.5));
          flame = 1;
          if (k >= 1) { st = 'settle'; since = 0; alt = 0; }
        } else if (st === 'settle') { flame = Math.max(0, 1 - since * 3); if (since > 1.8) { st = 'parked'; since = 0; } }
        else if (st === 'parked') {
          flame = testPuff;
          if (fState === 'in' && since > 1.2) { hatch = Math.min(1, hatch + dt * 2); if (hatch >= 1 && since > 2.0) { fState = 'ladder'; hopT = 0; } }
          if (fState === 'back') { hatch = Math.max(0, hatch - dt * 2); if (hatch <= 0) { st = 'ignite'; since = 0; } }
        } else if (st === 'ignite') { flame = Math.min(1, since * 2); if (since > 1) { st = 'ascend'; since = 0; } }
        else if (st === 'ascend') { alt = 1.5 * since * since * s * 3; flame = 1; if (alt > H + 30 * s) { st = 'gap'; since = 0; } }
        else if (st === 'gap') { flame = 0; if (since > 1.5) { st = 'descend'; since = 0; cyc++; fState = 'in'; hatch = 0; } }

        const bx = Math.round(lx), by = groundY - alt;
        const lad = bx, topY = groundY - 11;

        // Explorer state
        if (fState === 'ladder') {
          hopT += dt; const k = clamp(hopT / 2.4, 0, 1);
          fx = lad; fy = k < 0.25 ? topY : topY + (groundY + 1 - topY) * (k - 0.25) / 0.75;
          if (k >= 1) { fState = 'ground'; fy = groundY + 1; roamLeft = 9 + K.hash(cyc, 4, seed) * 5; target = clamp(lad + (K.hash(cyc, 5, seed) < 0.5 ? -1 : 1) * (9 + K.hash(cyc, 6, seed) * 8) * s, 3, n - 4); pauseT = 0; }
        } else if (fState === 'ground' || fState === 'hop') {
          roamLeft -= dt;
          if (fState === 'ground') {
            pauseT -= dt;
            const goal = roamLeft <= 0 ? lad : target;
            if (Math.abs(goal - fx) > 0.6 && pauseT <= 0) { fState = 'hop'; hopT = 0; hopFrom = fx; hopTo = fx + clamp(goal - fx, -4 * s, 4 * s); }
            else if (roamLeft <= 0 && Math.abs(lad - fx) <= 0.6) { fState = 'up'; hopT = 0; }
            else if (pauseT <= 0 && Math.abs(goal - fx) <= 0.6) { pauseT = 1.3; target = clamp(lad + (K.hash(cyc, (t * 3) | 0, seed) - 0.5) * 30 * s, 3, n - 4); }
          } else {
            hopT += dt; const k = clamp(hopT / 0.72, 0, 1);
            fx = hopFrom + (hopTo - hopFrom) * k; fy = groundY + 1 - Math.sin(k * Math.PI) * 3.6 * s;
            if (k >= 1) { fState = 'ground'; fy = groundY + 1; pauseT = 0.22; if (Math.abs(fx - lad) > 2.5) { prints.push([Math.round(fx), groundY + 2]); if (prints.length > 26) prints.shift(); } }
          }
        } else if (fState === 'up') {
          hopT += dt; const k = clamp(hopT / 2.0, 0, 1);
          fx = lad; fy = groundY + 1 - (groundY + 1 - topY) * k;
          if (k >= 1) { fState = 'back'; since = 0; }
        }

        // Ambient meteors for Meteor Shower site or Blood Eclipse flares
        if (t >= nextMeteor && (!leg && siteName === 'Meteor Shower' || (isEC && lLight === 'Beacon Flares'))) {
          const mk = (t * 3) | 0, dir = K.hash(mk, 41, seed) < 0.5 ? 1 : -1;
          meteors.push({ x: (0.15 + K.hash(mk, 42, seed) * 0.7) * n, y: (2 + K.hash(mk, 43, seed) * 11) * s, vx: dir * 24 * s, vy: 8 * s, age: 0 });
          nextMeteor = t + ((!leg && siteName === 'Meteor Shower') ? 1.4 + K.hash(mk, 44, seed) * 1.6 : 2.6 + K.hash(mk, 44, seed) * 2.5);
        }

        // Engine dust plume
        if (flame > 0 && alt < 14 * s && st !== 'gap') {
          const k = 1 - alt / (14 * s);
          for (let q = 0; q < 2; q++) {
            const dir = h01() < 0.5 ? -1 : 1;
            dust(bx + dir * h01() * 3 * s, groundY - h01() * 1.2, dir * (8 + h01() * 18) * s * (0.4 + k), -h01() * 2.8 * s, (1 + h01() * 0.9) * s, 0.9 + h01() * 1.1);
          }
        }
        for (let i = 0; i < MAXD; i++) {
          if (dlife[i] <= 0) continue;
          dage[i] += dt; if (dage[i] > dlife[i]) { dlife[i] = 0; continue; }
          dvx[i] *= 0.91; dvy[i] = dvy[i] * 0.9 + 0.6 * s * dt * 6;
          dx_[i] += dvx[i] * dt; dy_[i] = Math.min(groundY + 1, dy_[i] + dvy[i] * dt); dr[i] += dt * 1.3 * s;
        }

        // ---- Render frame from precomputed background
        d.set(bg.d);
        if (!isHS) {
          drawStars(g, stars, t, STAR[0], STAR[1], STAR[2], (x, y) => y < ridge[x] - 1 && (isVC && lConduit === 'Plasma Rift' ? true : Math.hypot(x - ex, y - ey) > er + 1.5));
        } else if (lAtmos === 'Aurora Dusk') {
          for (let k = 0; k < 16; k++) {
            const st0 = stars[k];
            if (st0.y < H * 0.42 && Math.hypot(st0.x - ex, st0.y - ey) > er + 2) {
              put(g, st0.x, st0.y, Math.sin(t * 2 + st0.ph) > 0.35 ? STAR[2] : STAR[1]);
            }
          }
        }

        // Helios Spire animated floating solar sails / orbital halo energy packets
        if (isHS) {
          if (lSails === 'Orbital Halo' && hsHaloPts.length > 4) {
            const hLen = hsHaloPts.length;
            for (let p = 0; p < 3; p++) {
              const idx = Math.floor(((t * 14 + p * (hLen / 3)) % hLen + hLen) % hLen);
              const [hx0, hy0] = hsHaloPts[idx];
              put(g, hx0, hy0, HS.teal[4]);
              put(g, hx0, hy0 - 1, HS.gold[3]);
              const prev = hsHaloPts[(idx - 2 + hLen) % hLen];
              put(g, prev[0], prev[1], HS.teal[3]);
            }
          } else if (lSails === 'Wing Sails') {
            for (const sl of hsSails) {
              const sx = Math.round(sl.x), sy = Math.round(sl.y + Math.sin(t * sl.spd + sl.ph) * 1.1);
              const sw = Math.round(sl.sz * s), sh = Math.max(2, Math.round(sl.sz * 0.55 * s));
              // Diamond/chevron floating solar sail: white ceramic spine + gold/teal solar wings
              for (let dy = -sh; dy <= sh; dy++) {
                const span = Math.max(0, Math.round((1 - Math.abs(dy) / (sh + 0.5)) * sw));
                for (let dx = -span; dx <= span; dx++) {
                  const col = dx === 0 ? HS.cer[4]
                    : dy === 0 ? HS.teal[3]
                    : dx * sunSide < 0 ? (Math.abs(dx) === span ? HS.gold[3] : HS.gold[2])
                    : (Math.abs(dx) === span ? HS.teal[3] : HS.teal[2]);
                  put(g, sx + dx, sy + dy, col);
                }
              }
              // Ceramic mast tip & subtle teal anti-grav lift node
              put(g, sx, sy - sh - 1, HS.cer[4]);
              put(g, sx, sy + sh + 1, ((t * 3 + sl.ph) | 0) & 1 ? HS.teal[4] : HS.teal[2]);
            }
          } else {
            // Sun Gliders: sleek floating aero-sail trimarans gliding across the sky
            for (const sl of hsSails) {
              const rawX = sl.x + t * sl.spd * sl.dir;
              const sx = Math.round(((rawX % (n + 10)) + (n + 10)) % (n + 10) - 5);
              const sy = Math.round(sl.y + Math.sin(t * 1.6 + sl.ph) * 1.2);
              const dir = sl.dir;
              // Crisp teal light contrail
              for (let q = 3; q <= 6; q++) put(g, sx - dir * q, sy, q < 5 ? HS.teal[3] : HS.teal[2]);
              // White ceramic fuselage & golden-teal swept solar sails
              put(g, sx + dir * 2, sy, HS.cer[4]);
              put(g, sx + dir, sy, HS.cer[4]);
              put(g, sx, sy, HS.teal[3]);
              put(g, sx - dir, sy, HS.cer[3]);
              put(g, sx - dir * 2, sy, HS.teal[2]);
              put(g, sx, sy - 1, HS.gold[2]); put(g, sx - dir, sy - 1, HS.gold[3]); put(g, sx - dir, sy - 2, HS.cer[4]);
              put(g, sx, sy + 1, HS.teal[2]); put(g, sx - dir, sy + 1, HS.gold[2]);
            }
          }
        }

        // Voltaic Copper: live sky-level crackling electric-cyan plasma arcs!
        const vcTick = (t * 6) | 0;
        if (isVC && vcNodes.length >= 2) {
          const [n0, n1] = vcNodes;
          if (lConduit === 'Tesla Spires') {
            drawArc(g, n0[0], n0[1], n1[0], n1[1], vcTick, 1, PL[1], PL[3], 3.2);
            glow(g, n0[0], n0[1], 3.2 * s, PL[2], 2, 0.5, true);
            glow(g, n1[0], n1[1], 3.2 * s, PL[2], 2, 0.5, true);
          } else if (lConduit === 'Orbital Coil') {
            drawArc(g, n0[0], n0[1], n1[0], n1[1], vcTick, 2, PL[1], PL[4], 1.8);
            if (vcNodes.length >= 4 && (vcTick % 3 !== 0)) {
              const pA = vcNodes[2], pB = vcNodes[3];
              const tgtX = st !== 'gap' ? bx : pB[0], tgtY = st !== 'gap' ? Math.round(by - 8) : pB[1];
              const src = (vcTick & 1) ? pA : pB;
              drawArc(g, src[0], src[1], tgtX, tgtY, vcTick, 3, PL[1], PL[3], 2.1);
            }
          } else {
            // Plasma Rift: crackling rift core + downward arc fork to copper ridge
            drawArc(g, n0[0], n0[1], n1[0], n1[1], vcTick, 4, PL[1], PL[4], 2.5);
            if (vcNodes.length >= 4) {
              const pSrc = (vcTick & 1) ? vcNodes[2] : vcNodes[3];
              drawArc(g, n1[0], n1[1], pSrc[0], pSrc[1], vcTick, 5, PL[1], PL[3], 2.2);
            }
          }
        }

        // Rotating precomputed Earth / Ringed World (fast table lookup, zero trig per pixel)
        if (eLen > 0 && EC) {
          for (const [idx, col] of ringBack) d[idx] = col;
          const W = world.W, land = world.land, cloud = world.cloud;
          const rot = t * 0.05 + seed, crot = t * 0.065 + seed, invTauW = W / TAU;
          for (let p = 0; p < eLen; p++) {
            const j = EP_J[p], lonA = EP_LON[p], l = EP_L[p];
            const li = (((lonA + rot) * invTauW) % W + W) % W | 0;
            const ci = (((lonA + crot) * invTauW) % W + W) % W | 0;
            const kind = land[j * W + li], cv = cloud[j * W + ci];
            let c;
            if (l > -0.04) {
              let base = kind === 0 ? EC.sea[1] : kind === 4 ? EC.shore : kind === 1 ? EC.land[0] : kind === 2 ? EC.land[1] : EC.ice;
              if (kind === 0 && ((li >> 1) + j) % 7 === 0) base = EC.sea[0];
              if (cv) base = cv === 2 ? EC.cloud[1] : mix(base, EC.cloud[0], 0.65);
              c = l > 0.42 ? base : l > 0.14 ? mix(base, EC.night, 0.32) : mix(mix(base, EC.night, 0.45), EC.dusk, 0.55);
            } else {
              c = cv === 2 ? EC.nightCloud : kind === 1 || kind === 2 ? EC.nightLand : EC.night;
              if (!ringed && kind === 2 && !cv && l < -0.1 && K.hash(li, j, 77) < 0.14) c = EC.city;
            }
            if (EP_RIM[p]) c = l > 0.14 ? mix(c, EC.air, 0.7) : l > -0.12 ? mix(c, EC.dusk, 0.75) : c;
            d[EP_IDX[p]] = c;
          }
          for (const [idx, col] of ringFront) d[idx] = col;
        }

        // Meteors & plasma bolts / solar comets
        for (let i = meteors.length - 1; i >= 0; i--) {
          const mt = meteors[i]; mt.age += dt; mt.x += mt.vx * dt; mt.y += mt.vy * dt;
          if (mt.age > 0.75) { meteors.splice(i, 1); continue; }
          const sp = Math.hypot(mt.vx, mt.vy) || 1, ux = mt.vx / sp, uy = mt.vy / sp;
          const fade = mt.age > 0.45 ? 1 - (mt.age - 0.45) / 0.3 : 1, len = Math.round(9 * s * fade);
          for (let q = len; q >= 0; q--) {
            const mx = Math.round(mt.x - ux * q), my = Math.round(mt.y - uy * q);
            if (mx >= 0 && mx < n && my >= 0 && my < ridge[mx]) {
              put(g, mx, my, q === 0 ? WHITE : isHS ? (q < 3 ? HS.gold[3] : HS.teal[2]) : isVC ? (q < 3 ? PL[4] : PL[2]) : q < 3 ? FL[2] : FL[1]);
            }
          }
        }

        // Blinking Relay Dish LED / Rover headlamp
        if (hasDish) {
          const blink = ((t * 2) | 0) & 1;
          put(g, propX, propY - 8, blink ? FL[2] : FL[0]);
          if (blink) glow(g, propX + 0.5, propY - 7.5, 2.5 * s, FL[1], 2, 0.4, true);
        } else if (hasRover) {
          put(g, propX + propSide * 3, propY - 4, WARM);
        }

        // Explorer footprints + planted beacons
        for (const [px, py] of prints) {
          const pc = isVC ? PL[2] : isHS ? HS.teal[2] : DUST[2];
          put(g, px, py, pc); put(g, px + 1, py, pc);
        }
        for (let i = beacons.length - 1; i >= 0; i--) {
          const bc = beacons[i]; bc.age += dt;
          if (bc.age > 12) { beacons.splice(i, 1); continue; }
          const bx0 = Math.round(bc.x), by0 = Math.round(bc.y);
          put(g, bx0, by0, isHS ? HS.cer[4] : MET[2]);
          put(g, bx0, by0 - 1, isVC ? FO[3] : isHS ? HS.gold[2] : MET[2]);
          put(g, bx0, by0 - 2, ((t * 4) | 0) & 1 ? FL[2] : ACCENT);
          if (isVC && (((t * 6 + i) | 0) & 1)) put(g, bx0 + (((t * 9) | 0) & 1 ? 1 : -1), by0 - 3, PL[3]);
          if (bc.age < 0.7) {
            const rr = bc.age * 11 * s;
            for (let a = 0; a < 12; a++) {
              const ang = a / 12 * TAU;
              put(g, Math.round(bx0 + Math.cos(ang) * rr), Math.round(by0 + Math.sin(ang) * rr * 0.45), ACCENT);
            }
          }
        }

        // Lander ground shadow + Helios Spire pulsing holo-ring / Voltaic Copper plasma pool
        if (st !== 'gap' && alt < 40 * s) {
          const sw = (11 - Math.min(6, alt / 4)) * s, sx = bx - sunSide * (3 + alt * 0.25) * s;
          K.ell(g, sx, groundY + 1, sw, 1.6 * s, (x, y) => (y >= H ? mix(g.d[y * n + x], DUST[0], isHS ? 0.32 : 0.55) : 0));
          if (isHS && (flame > 0.1 || alt > 1)) {
            const pr = (7.5 + Math.sin(t * 5) * 1.4) * s;
            K.ell(g, bx, groundY + 0.6, pr, pr * 0.24, (x, y, nx, ny) => {
              const e = Math.hypot(nx, ny);
              return y >= H && e > 0.78 ? HS.teal[3] : 0;
            });
          }
        }
        if (flame > 0) glow(g, bx, Math.min(groundY, by - 2), (7 + 5 * flame) * s, isVC ? PL[2] : isHS ? HS.teal[2] : FL[1], 3, (isVC || isHS ? 0.42 : 0.34) * flame * clamp(1.4 - alt / (20 * s), 0.2, 1), isVC || isHS);

        // Blood Eclipse sweeping searchlight cone from lander cabin
        if (isEC && lLight === 'Searchlight' && st !== 'gap') {
          const sweep = Math.sin(t * 0.9) * 0.55 - sunSide * 0.45;
          const sx0 = bx + (flip ? -2 : 2), sy0 = Math.round(by - SPH + 6);
          for (let q = 2; q < 20 * s; q++) {
            const cx = sx0 + sweep * q, cy = sy0 + q * 0.72, hw = 0.8 + q * 0.18;
            if (cy >= n - 1) break;
            for (let xx = Math.round(cx - hw); xx <= Math.round(cx + hw); xx++) {
              if (xx < 0 || xx >= n) continue;
              const idx = Math.round(cy) * n + xx;
              d[idx] = mix(d[idx], WARM, 0.38 * (1 - q / (22 * s)));
            }
          }
        }

        // Dust puffs (Voltaic Copper: incandescent copper sparks + plasma clouds; Helios Spire: teal energy mist & sunlit cloud wisps)
        const warmDust = mix(DUST[5], FL[1], 0.35);
        for (let i = 0; i < MAXD; i++) {
          if (dlife[i] <= 0) continue;
          const f = dage[i] / dlife[i], r = dr[i] * (1 - f * 0.4), rx = r * 1.5, ry = r * 0.8, cx = dx_[i], cy = dy_[i];
          if (r < 0.5) continue;
          const near = Math.abs(cx - bx) < 6 * s && flame > 0.3, thin = f > 0.65 ? (f - 0.65) / 0.35 : 0;
          if (isVC) {
            put(g, Math.round(cx), Math.round(cy), near ? PL[4] : f < 0.45 ? FO[4] : PL[2]);
            if (r > 0.9) put(g, Math.round(cx - Math.sign(dvx[i])), Math.round(cy + 0.5), f < 0.5 ? FO[3] : PL[1]);
            continue;
          }
          for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(n - 1, Math.ceil(cy + ry)); y++) {
            const ny = (y + 0.5 - cy) / ry; if (ny * ny > 1) continue;
            const hw = rx * Math.sqrt(1 - ny * ny);
            for (let x = Math.max(0, Math.round(cx - hw)); x < Math.min(n, Math.round(cx + hw)); x++) {
              if (thin && X.dith4(x, y) < thin) continue;
              const nx = (x + 0.5 - cx) / rx;
              if (isHS) d[y * n + x] = near && ny > -0.1 ? HS.teal[3] : ny < -0.2 ? HS.cer[4] : ny > 0.35 ? HS.teal[2] : HS.cloud[1];
              else d[y * n + x] = near && ny > 0 ? warmDust : ny < -0.25 && nx * sunSide < 0.3 ? DUST[6] : ny > 0.4 ? DUST[4] : DUST[5];
            }
          }
        }

        // Lander body + foil creases / hammered copper glints / ceramic teal core + hatch + engine flame + RCS side jets
        if (st !== 'gap') {
          const top = Math.round(by - SPH + 1);
          K.blit(Lr, LANDER_SPR, bx - 12, top, foilMap, flip);
          if (isHS) {
            // Sleek vertical glowing teal energy-glass core bar & solar-gold collar trim on Helios Spire lander
            for (let xx = bx - 6; xx <= bx + 6; xx++) {
              if (xx >= 0 && xx < n && top + 9 >= 0 && top + 9 < n && Lr.d[(top + 9) * n + xx]) Lr.d[(top + 9) * n + xx] = HS.gold[2];
            }
            for (let yy = top + 10; yy <= top + 13; yy++) {
              if (yy >= 0 && yy < n) {
                if (bx >= 0 && bx < n) Lr.d[yy * n + bx] = HS.teal[3];
                if (bx - 1 >= 0 && bx + 1 < n) {
                  Lr.d[yy * n + bx - 1] = HS.teal[2];
                  Lr.d[yy * n + bx + 1] = HS.teal[2];
                }
              }
            }
          } else {
            for (const [cx, cy] of crease) {
              const xx = bx - 12 + (flip ? SPW - 2 - cx : cx), yy = top + cy, i = yy * n + xx;
              if (xx > 0 && xx < n - 1 && yy >= 0 && yy < n && Lr.d[i] && Lr.d[i + 1]) {
                const lit = cx < 7;
                if (isVC) {
                  // Razor-sharp hammered copper dimples + electric-cyan arc reflections strictly on far rim
                  Lr.d[i] = cx >= 16 ? PL[2] : lit ? FO[4] : FO[3];
                  Lr.d[i + 1] = cx >= 16 ? PL[3] : lit ? FO[3] : FO[2];
                } else {
                  Lr.d[i] = flip ? (lit ? FO[3] : FO[2]) : lit ? FO[4] : FO[3];
                  Lr.d[i + 1] = flip ? (lit ? FO[4] : FO[3]) : lit ? FO[3] : FO[2];
                }
              }
            }
          }
          if (hatch > 0) {
            const hy0 = top + 5, open = Math.round(hatch * 3);
            for (let yy = hy0; yy < hy0 + 3; yy++) for (let q = -1; q <= 1; q++) {
              const xx = bx + q;
              if (xx >= 0 && xx < n && yy >= 0 && yy < n && yy - hy0 < open) Lr.d[yy * n + xx] = q === 0 ? WARM : mix(WARM, CAB[1], 0.45);
            }
          }
          K.commit(g, Lr, INK);
          // Voltaic Copper: live crackling electric-cyan plasma arcs jumping onto the hammered copper hull!
          if (isVC) {
            const legSide = (vcTick & 1) ? 1 : -1;
            const lxEnd = bx + legSide * 10, lyEnd = Math.min(n - 2, top + 18);
            const gX = clamp(bx + legSide * 14, 2, n - 3), gY = Math.min(n - 2, groundY + 1);
            drawArc(g, lxEnd, lyEnd, gX, gY, vcTick, 7, PL[1], PL[4], 1.8);
            glow(g, lxEnd, lyEnd, 2.5 * s, PL[2], 2, 0.5, true);
            if (lConduit === 'Tesla Spires' && vcNodes.length >= 2) {
              const nearSp = Math.abs(bx - vcNodes[0][0]) < Math.abs(bx - vcNodes[1][0]) ? vcNodes[0] : vcNodes[1];
              drawArc(g, nearSp[0], nearSp[1], bx + (flip ? -4 : 4), Math.max(2, top + 1), vcTick, 8, PL[1], PL[3], 2.2);
            }
          }
          if (hatch > 0) glow(g, bx + 0.5, top + 6.5, 4 * s, WARM, 2, 0.3 * hatch, isVC || isHS);
          // Side RCS puffs when steering horizontally via drag
          if (rcsDir !== 0) {
            const rx0 = bx - rcsDir * 6, ry0 = top + 5;
            for (let q = 1; q <= 4; q++) put(g, rx0 - rcsDir * q, ry0 + ((q & 1) ? 0 : -1), q < 3 ? FL[2] : FL[1]);
          }
          if (flame > 0) {
            const fx0 = bx + 0.5, fy0 = top + 17, len = (2.5 + 3.5 * flame + K.hash((t * 12) | 0, 7, seed) * 1.5) * s, spread = clamp(1 - (groundY - fy0) / (5 * s), 0, 1);
            for (let q = 0; q < len; q++) {
              const yy = fy0 + q, w = Math.max(0, 1.6 * s * (1 - q / len) + (yy >= groundY - 1 ? spread * 5 * s : 0));
              for (let x = Math.round(fx0 - w); x <= Math.round(fx0 + w); x++) {
                if (yy < groundY + 1) put(g, x, yy, Math.abs(x - fx0) < w * 0.4 && q < len * 0.6 ? FL[2] : Math.abs(x - fx0) < w * 0.75 ? FL[1] : FL[0]);
              }
            }
          }
        }

        // Crisp 5x7 Explorer sprite + shadow
        if (fState !== 'in' && fState !== 'back' && st === 'parked') {
          const spr = fState === 'hop' ? SUIT_HOP : SUIT, ox = Math.round(fx) - 2, oy = Math.round(fy) - 7, fl = fState === 'hop' ? hopTo < hopFrom : sunSide > 0;
          K.blit(Lr, spr, ox, oy, SUITMAP, fl);
          for (let r = 0; r < 7; r++) {
            const xx = sunSide < 0 ? ox + 4 : ox, i = (oy + r) * n + xx;
            if (xx >= 0 && xx < n && oy + r >= 0 && oy + r < n && Lr.d[i] === (isHS ? HS.cer[4] : isVC ? FO[4] : CAB[4])) {
              Lr.d[i] = isHS ? HS.cer[2] : isVC ? FO[2] : CAB[2];
            }
          }
          if (fState === 'hop' || fState === 'ground') K.ell(g, fx - 0.5 - sunSide * 2, groundY + 1.5, 2.4, 0.7, (x, y) => mix(g.d[y * n + x], DUST[0], isHS ? 0.35 : 0.5));
          K.commit(g, Lr, INK);
          if (isEC && lLight === 'Searchlight') glow(g, fx + (fl ? -2 : 2), oy + 2, 3 * s, WARM, 2, 0.45, true);
        }
        // Extra shown-only Orbit & Surface Gear (Standard only)
        if (!leg) {
          if (orbK === 'Orbiting Satellite') {
            const sx = Math.round(((t * 3.8 + 12) % (n + 14)) - 7), sy = Math.round(5 + Math.sin(t * 0.7) * 2);
            if (sx >= 2 && sx < n - 2) {
              rect(g, sx - 2, sy, 2, 1, hx('#4682c8')); rect(g, sx + 1, sy, 2, 1, hx('#4682c8'));
              put(g, sx, sy, hx('#e8ecf6'));
              if (((t * 4) | 0) & 1) put(g, sx, sy + 1, hx('#ff6868'));
            }
          } else if (orbK === 'Comet Arc') {
            const cx0 = sunSide > 0 ? 11 : n - 12, cy0 = 7;
            put(g, cx0, cy0, WHITE);
            for (let q = 1; q <= 7; q++) {
              const tx = cx0 + (sunSide > 0 ? q : -q), ty = cy0 - Math.round(q * 0.35);
              if (tx >= 0 && tx < n && ty >= 0) d[ty * n + tx] = mix(d[ty * n + tx], q < 3 ? hx('#b8eaff') : hx('#6098d8'), 1 - q / 8);
            }
          } else if (orbK === 'Deep Probe') {
            const px = Math.round(((n - t * 2.6) % (n + 10) + (n + 10)) % (n + 10) - 5), py = 8;
            if (px >= 2 && px < n - 2) {
              put(g, px, py, hx('#f4c848')); put(g, px - 1, py - 1, hx('#dce4f4')); put(g, px + 1, py + 1, hx('#9aa4be'));
            }
          } else if (orbK === 'Star Nebula') {
            const nx0 = sunSide > 0 ? 10 : n - 11, ny0 = 10;
            for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
              const r = Math.hypot(dx / 5, dy / 3), xx = nx0 + dx, yy = ny0 + dy;
              if (r < 1 && xx >= 0 && xx < n && yy >= 0 && yy < H - 2 && ((xx + yy) & 1) === 0) {
                d[yy * n + xx] = mix(d[yy * n + xx], r < 0.5 ? hx('#9e6ce0') : hx('#4e7ec8'), (1 - r) * 0.45);
              }
            }
          }
          if (gearK !== 'Clear') {
            const gx = lxHome > n * 0.5 ? Math.max(5, lxHome - 18) : Math.min(n - 6, lxHome + 18), gy = groundY;
            if (gearK === 'Planted Flag') {
              rect(g, gx, gy - 8, 1, 8, hx('#dce4f0'));
              rect(g, gx + 1, gy - 8, 5, 3, hx('#e0443c'));
              rect(g, gx + 1, gy - 8, 2, 2, hx('#3a68c0'));
              put(g, gx + 3, gy - 7, WHITE); put(g, gx + 4, gy - 7, WHITE);
            } else if (gearK === 'Solar Array') {
              rect(g, gx, gy - 4, 1, 4, hx('#9aa4b8'));
              rect(g, gx - 3, gy - 6, 7, 3, hx('#28529a'));
              rect(g, gx - 2, gy - 5, 5, 1, hx('#6aa4e8'));
              put(g, gx, gy - 6, hx('#dce8f8'));
            } else if (gearK === 'Core Drill') {
              rect(g, gx - 2, gy - 5, 1, 5, hx('#c89c36')); rect(g, gx + 2, gy - 5, 1, 5, hx('#c89c36'));
              rect(g, gx - 2, gy - 6, 5, 1, hx('#e8c458'));
              rect(g, gx, gy - 5, 1, 5, ((t * 8) | 0) & 1 ? WHITE : hx('#9aa4b8'));
            } else if (gearK === 'Seismograph') {
              rect(g, gx - 2, gy - 3, 5, 3, hx('#d8a63c')); rect(g, gx - 1, gy - 2, 3, 1, hx('#28344c'));
              put(g, gx, gy - 4, hx('#dce4f0')); put(g, gx, gy - 5, ((t * 3) | 0) & 1 ? hx('#ff6858') : hx('#ffd268'));
            }
          }
          // Rare Find Tier 1: Gold Telemetry Beacon pylon pulsing on the ridge + golden shimmer
          if (rf.tier === 1) {
            const px = clamp(lxHome > n * 0.5 ? 7 : n - 8, 4, n - 5), py = groundY - 1;
            const g0 = hx('#9a6412'), g1 = hx('#e8b230'), g2 = hx('#fff292');
            rect(g, px - 2, py, 5, 1, g0); rect(g, px - 1, py - 5, 3, 5, g1); rect(g, px, py - 8, 1, 3, g2);
            const pulse = ((t * 4) | 0) % 3;
            put(g, px, py - 9, pulse === 0 ? WHITE : g2);
            if (pulse < 2) {
              put(g, px - 2, py - 9, g2); put(g, px + 2, py - 9, g2);
              put(g, px, py - 11, g1);
            }
            if (st !== 'gap') {
              const bx0 = Math.round(bx), by0 = Math.round(by - SPH + 3);
              if (by0 >= 1 && bx0 >= 2 && bx0 < n - 2 && pulse === 0) put(g, bx0, by0, WHITE);
            }
          }
          // Rare Find Tier 2: Secret Astro Cat in a glass space helmet hopping in low moon gravity!
          if (rf.tier === 2) {
            const cx0 = clamp(Math.abs(rfCatX - lxHome) < 12 ? (lxHome > 25 ? 8 : n - 9) : rfCatX, 6, n - 7);
            const hop = Math.round(Math.abs(Math.sin(t * 2.2 + rfCatPh)) * 4);
            const cy0 = groundY - hop;
            const suit = hx('#eef2fa'), sh = hx('#9ca8c2'), helm = hx('#a8e4ff'), catC = hx('#e68e3a');
            // Shadow on lunar dust
            rect(g, cx0 - 2, groundY + 1, 5, 1, DUST[0]);
            // Tiny white spacesuit body & boots
            rect(g, cx0 - 1, cy0 - 2, 3, 2, suit); put(g, cx0 - 1, cy0, sh); put(g, cx0 + 1, cy0, sh);
            // Round glass space helmet with cute ginger cat head & ears inside!
            rect(g, cx0 - 2, cy0 - 6, 5, 4, helm); rect(g, cx0 - 1, cy0 - 5, 3, 2, catC);
            put(g, cx0 - 1, cy0 - 6, catC); put(g, cx0 + 1, cy0 - 6, catC); // cat ears inside dome
            put(g, cx0 - 1, cy0 - 4, INK); put(g, cx0 + 1, cy0 - 4, INK); // eyes
            put(g, cx0 - 2, cy0 - 6, WHITE); // helmet glass glint
            // Waving paw!
            put(g, cx0 + 2, cy0 - 3 - (((t * 4) | 0) & 1), suit);
          }
          void gearSide;
        }
      };
    },
  });
  // ---------------------------------------------------------------- Space Station Window
  // The planet seen near its rim. Its map is laid out round the view axis (angle round the disc, and height toward the
  // viewer), so the near-rim band the window shows is drawn undistorted; the whole lit ball turns slowly about that axis,
  // which slides the land along the horizon and sweeps the day line across the window.
  const PLANETS = {
    Blue: { sea: ['#173a80', '#2458a8'], shore: '#3478c0', land: ['#3e7e46', '#86a052'], cloud: ['#8ea4c4', '#dfe6f2'], night: '#0b1230', nightLand: '#10183a', nightCloud: '#162048', city: '#ffc860', dusk: '#e8784c', air: '#9ccaff' },
    Teal: { sea: ['#0c4e60', '#167886'], shore: '#2ea09c', land: ['#4e8e56', '#c4b884'], cloud: ['#94b8bc', '#eef8f6'], night: '#08182a', nightLand: '#0c2032', nightCloud: '#13283a', city: '#ffd27a', dusk: '#e88a5c', air: '#a4f0ea' },
    Ochre: { sea: ['#24425e', '#33607e'], shore: '#6e8478', land: ['#ac6236', '#d89a5c'], cloud: ['#c4a48c', '#f6eadc'], night: '#180f1e', nightLand: '#1e1424', nightCloud: '#241a2c', city: '#ffcc70', dusk: '#f08a4a', air: '#ffcfa0' },
    Ice: { sea: ['#2c4a7c', '#3e64a0'], shore: '#7896c4', land: ['#b4c4dc', '#e6eef8'], cloud: ['#98a8c4', '#d6e0ee'], night: '#0c1230', nightLand: '#121a3c', nightCloud: '#161e44', city: '#ffc870', dusk: '#e88a64', air: '#b4dcff' },
  };
  const WALLS = {
    Slate: ['#0b0e1e', '#121830', '#1b2340', '#273152', '#374465', '#4e5c7c', '#6c7a98'],
    Teal: ['#081418', '#0e2026', '#152e36', '#1f4048', '#2c545c', '#3e6c72', '#58888c'],
    Plum: ['#120c1c', '#1c142a', '#28203a', '#36304c', '#48425e', '#5e5a76', '#7c7894'],
  };
  const CUP = K.spr(['rRRRRRRr...', 'cCCCCCCc...', 'cCCCCCCcHH.', 'cCCCCCCc..H', 'cCCCCCCc..H', 'cCCCCCCcHH.', 'cCCCCCCc...', '.cccccc....']);
  const PENCIL = K.spr(['eYYYYYYYYwt', 'eyyyyyyyywt']);
  // ---------------------------------------------------------------- Observatory Dome
  const OBS_SKIES = {
    'Clear Night': { sky: ['#04071a', '#070c26', '#0b1232', '#121840', '#1a1e4c', '#242658'], far: '#1a2448', far2: '#141c3a' },
    'Milky Way': { sky: ['#05061a', '#080b26', '#0d1032', '#13163e', '#1a1e4a', '#232856'], far: '#1c2046', far2: '#151838' },
    Afterglow: { sky: ['#070a22', '#0d1232', '#171d44', '#2c2852', '#4c385a', '#7c4c58'], far: '#30284c', far2: '#221c3c' },
    'Comet Night': { sky: ['#04081c', '#08102c', '#0e183c', '#16224a', '#202e58', '#2c3a66'], far: '#1c284c', far2: '#141e3c' },
  };
  const OBS_SEASONS = {
    Summer: ['#060a14', '#0b1420', '#11202c', '#1a2e38', '#2c4448'],
    Autumn: ['#120a10', '#201218', '#341e22', '#502e2c', '#76463a'],
    Winter: ['#141a30', '#222c48', '#344262', '#526488', '#8296ba'],
    'Highland Mist': ['#081018', '#101d28', '#1a2d3a', '#28404e', '#405c6a'],
  };
  const OBS_DOMES = {
    White: ['#272a4e', '#434a72', '#6e7698', '#a2aac4', '#d8dce8'],
    Copper: ['#12262e', '#1e424c', '#30646e', '#508e94', '#86c2c2'],
    'Twin Domes': ['#262a48', '#424a6e', '#6c7696', '#a0aac2', '#d6dce8'],
    'Stone Tower': ['#24263a', '#42445c', '#6a6c82', '#9a9cae', '#d0d0dc'],
  };
  add({
    name: 'Observatory Dome', countTraits: ["Heavens","Hillside","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Hold and drag across the sky to slew the dome and aim its starlight beam; tap the sky to launch a shooting star and spark a constellation; tap the dome to pulse the doorway lamp.',
    recipe: 'An observatory dome perched on a hilltop under a starlit sky, with a warm lamp glowing in its doorway and a winding mountain path below. The dome rotates, slides open its shutter, and aims its telescope across the heavens. Hold and drag to steer the telescope and shine a guide beam; tap the sky for shooting stars and constellations.',
    make(R, U, g) {
      const { n, d } = g, s = n / 50, seed = R.int(1, 9999);
      const leg = legOf(g, 'Observatory Dome', ['Brass Orrery', 'Aurora Ice', 'Starlight Ink']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls drawn unconditionally so R is never shifted by leg
      const skyPick = wpick(R, [['Clear Night', 28], ['Milky Way', 26], ['Afterglow', 24], ['Comet Night', 22]]);
      const seasonPick = wpick(R, [['Summer', 28], ['Autumn', 26], ['Winter', 24], ['Highland Mist', 22]]);
      const domePick = wpick(R, [['White', 28], ['Copper', 26], ['Twin Domes', 24], ['Stone Tower', 22]]);
      const moonPick = wpick(R, [['Crescent', 36], ['Full', 28], ['Half', 22], ['New', 14]]);
      const skyName = g.home ? 'Clear Night' : skyPick;
      const seasonName = g.home ? 'Summer' : seasonPick;
      const domeName = g.home ? 'White' : domePick;
      const moonName = g.home ? 'Crescent' : moonPick;

      // Legendary sub-traits from leg.R
      const rf = !leg ? rareOf(g, 'Observatory Dome', 'Brass Telescope', 'Passing UFO') : { tier: 0, label: 'None', R: null };
      const E = extraOf(g, 'Observatory Dome');
      const hillK = !leg ? (g.home ? 'Open Ridge' : wpick(E, [['Open Ridge', 22], ['Campfire', 22], ['Radio Dish', 20], ['Path Lanterns', 20], ['Stone Cairn', 16]])) : 'Open Ridge';
      const heavK = !leg ? (g.home ? 'Steady' : wpick(E, [['Steady', 22], ['Ringed Planet', 22], ['Constellation', 20], ['Satellite Pass', 18], ['Meteor Trail', 18]])) : 'Steady';
      const hillSide = E.bool() ? 1 : -1;
      const rfUfo = rf.tier === 2 ? { dir: rf.R.bool() ? 1 : -1, y0: rf.R.range(5, 13), ph: rf.R.range(0, TAU) } : null;
      let lMetal = '', lOrrery = '', lBeam = '', lAurora = '', lGlacier = '', lSnow = '', lPaper = '', lAtlas = '', lAccent = '';
      if (!leg) {
        T(g, 'Sky', skyName); T(g, 'Season', seasonName); T(g, 'Dome', domeName); T(g, 'Moon', moonName);
        T(g, 'Hillside', hillK); T(g, 'Heavens', heavK); T(g, 'Rare Find', rf.label);
      } else if (leg.id === 0) {
        lMetal = wpick(leg.R, [['Gilded Brass', 34], ['Verdigris', 33], ['Rose Bronze', 33]]);
        lOrrery = wpick(leg.R, [['Planetary Rings', 34], ['Astrolabe', 33], ['Comet Gear', 33]]);
        lBeam = wpick(leg.R, [['Amber Ray', 34], ['Cyan Optic', 33], ['Ruby Prism', 33]]);
        T(g, 'Metal', lMetal); T(g, 'Orrery', lOrrery); T(g, 'Beam', lBeam);
      } else if (leg.id === 1) {
        lAurora = wpick(leg.R, [['Teal Curtain', 34], ['Violet Veil', 33], ['Solar Rose', 33]]);
        lGlacier = wpick(leg.R, [['Ice Spires', 34], ['Mirror Lake', 33], ['Frosted Pines', 33]]);
        lSnow = wpick(leg.R, [['Flurries', 34], ['Blizzard', 33], ['Diamond Dust', 33]]);
        T(g, 'Aurora', lAurora); T(g, 'Glacier', lGlacier); T(g, 'Snow', lSnow);
      } else {
        lPaper = wpick(leg.R, [['Washi Cream', 34], ['Moon Silver', 33], ['Dusk Silk', 33]]);
        lAtlas = wpick(leg.R, [['Constellations', 34], ['Mist Scrolls', 33], ['Seal Ring', 33]]);
        lAccent = wpick(leg.R, [['Vermilion', 34], ['Gold Leaf', 33], ['Indigo', 33]]);
        T(g, 'Paper', lPaper); T(g, 'Atlas', lAtlas); T(g, 'Accent', lAccent);
      }

      const isBR = leg && leg.id === 0, isAU = leg && leg.id === 1, isIN = leg && leg.id === 2;
      const moonSide = g.home ? (R(), -1) : R.sign();
      const cx = Math.round(n * (g.home ? 0.5 : isBR ? 0.5 + moonSide * 0.08 : R.pick([0.36, 0.5, 0.64]) + R.range(-0.03, 0.03)));
      const yB = Math.round((g.home ? 37 : domeName === 'Stone Tower' && !leg ? 39 : R.range(34.5, 38.5)) * s);
      const Rd = (g.home ? 11 : R.range(9.5, 11.8)) * s;
      const drumH = Math.round(((!leg && domeName === 'Stone Tower') ? 10 : isBR ? 8 : 7) * s);
      const dTop = yB - drumH, Rdrum = Rd + 1;
      const doorOff = g.home ? (R(), 0) : Math.round(R.range(-0.42, 0.42) * Rd), doorX = cx + doorOff;
      const pathDir = cx < n * 0.45 ? 1 : cx > n * 0.55 ? -1 : (g.home ? (R(), 1) : R.sign()), pathBend = R.range(4, 9) * s;
      const extra = g.home ? (R(), 'trees') : ((!leg && domeName === 'Twin Domes') ? 'dome' : R.pick(['none', 'dome', 'trees', 'trees', 'dome']));
      const horizon = Math.round(yB + (g.home ? 3 : R.range(1, 4.5)) * s);
      const mwA = R.range(-0.5, 0.5), mwC = R.range(0.32, 0.58) * n;
      const moonX = n * (0.5 + moonSide * R.range(0.28, 0.36)), moonY = R.range(7, 12) * s, moonR = (moonName === 'Full' ? 4.0 : 3.2) * s;
      const ph = R.range(0, 9), hw = Rdrum + (g.home ? 9 : R.range(5, 11)) * s, slope = R.range(0.35, 0.58);
      const tubeL = (g.home ? 17 : R.range(15, 18)) * s, tubeW = 1.6 * s;

      // ---- Palettes per mode (strict light line, no #000, no #1afe49)
      let SKY, GR, DM, LAMP, PATH, INK, ROOM, BEAM, far, far2, AU_C = null, IN_ACC = 0;
      if (isBR) {
        const METALS = {
          'Gilded Brass': ['#301c0c', '#6a4218', '#aa7428', '#e0ae48', '#ffebb0'],
          Verdigris: ['#102624', '#1e4c46', '#388276', '#6eb8a8', '#c8f0e2'],
          'Rose Bronze': ['#321614', '#6e3228', '#b05a46', '#e29274', '#ffdac4'],
        };
        const BEAMS = { 'Amber Ray': hx('#ffd26c'), 'Cyan Optic': hx('#82e4f0'), 'Ruby Prism': hx('#ff7c98') };
        SKY = pal(['#100a1c', '#181028', '#221736', '#2e2044', '#3c2a54', '#4e3664']);
        GR = pal(['#120c14', '#22161e', '#36242a', '#523836', '#7c5848']);
        DM = pal(METALS[lMetal]);
        LAMP = pal(['#6e3418', '#ba6624', '#f4a83c', '#ffdc86', '#fff6d8']);
        PATH = pal(['#241820', '#3a2830', '#584044']);
        INK = hx('#0c0712'); ROOM = hx('#1c1022'); BEAM = BEAMS[lBeam];
        far = hx('#322246'); far2 = hx('#241836');
      } else if (isAU) {
        const AURS = {
          'Teal Curtain': ['#125c64', '#24989c', '#58d4cc', '#b8f4ec'],
          'Violet Veil': ['#381e70', '#6c42b4', '#a878e8', '#e6ccff'],
          'Solar Rose': ['#681c44', '#b03c6c', '#e8789c', '#ffc8d8'],
        };
        AU_C = pal(AURS[lAurora]);
        SKY = pal(['#040818', '#071026', '#0c1836', '#122246', '#1a2e56', '#243c68']);
        GR = pal(['#141e36', '#223254', '#364c74', '#5c78a4', '#9cb8dc']);
        DM = pal(['#1e2e4c', '#365078', '#5c7ea8', '#96bae0', '#dceeff']);
        LAMP = pal(['#74361c', '#c0682a', '#f6a844', '#ffd884', '#fff4d4']);
        PATH = pal(['#1c2842', '#304264', '#50668c']);
        INK = hx('#060c1c'); ROOM = hx('#161428'); BEAM = AU_C[2];
        far = hx('#1c2e50'); far2 = hx('#14223e');
      } else if (isIN) {
        const PAPS = {
          'Washi Cream': { sky: ['#dfd5be', '#e4dbc6', '#e9e0ce', '#eee6d6', '#f2ebdc', '#f6f0e2'], gr: ['#222636', '#383e52', '#5a6074', '#8a8e9c', '#c6c4be'], ink: '#181b28', far: '#a8a6a4', far2: '#868892' },
          'Moon Silver': { sky: ['#c4cede', '#cdd6e4', '#d6deea', '#dfe6f0', '#e8edf5', '#f0f4fa'], gr: ['#1a2234', '#2e3a52', '#4c5a74', '#7a8aa4', '#b4c0d2'], ink: '#141a2a', far: '#9aa6ba', far2: '#78869e' },
          'Dusk Silk': { sky: ['#d8beae', '#dfc7b8', '#e6d0c2', '#ecd9cc', '#f2e2d6', '#f7ebe2'], gr: ['#281c24', '#44303a', '#684c56', '#987c82', '#ccb4b4'], ink: '#1c121a', far: '#b29496', far2: '#8e7278' },
        }[lPaper];
        const ACCS = { Vermilion: ['#7a2018', '#b83424', '#e05038', '#f68868', '#ffd8b8'], 'Gold Leaf': ['#644012', '#a06c1c', '#d89c2c', '#f4c858', '#fff0b0'], Indigo: ['#14244a', '#243e78', '#3c62ac', '#7098d8', '#c6dcfa'] };
        SKY = pal(PAPS.sky); GR = pal(PAPS.gr);
        DM = pal(['#2a2e40', '#4e5468', '#848898', '#c0c0c4', '#f2eee4']);
        LAMP = pal(ACCS[lAccent]); IN_ACC = LAMP[2];
        PATH = pal(['#3c4052', '#64687a', '#9c9ca6']);
        INK = hx(PAPS.ink); ROOM = hx('#242636'); BEAM = LAMP[2];
        far = hx(PAPS.far); far2 = hx(PAPS.far2);
      } else {
        const SK = OBS_SKIES[skyName];
        SKY = pal(SK.sky); GR = pal(OBS_SEASONS[seasonName]); DM = pal(OBS_DOMES[domeName]);
        LAMP = pal(['#6a3a22', '#b0662e', '#f0a848', '#ffd88a', '#fff4d6']);
        PATH = pal(['#1a1c2c', '#2a2c3c', '#3c3c4a']);
        INK = hx('#04060f'); ROOM = hx('#141226'); BEAM = hx('#9cc8ff');
        far = hx(SK.far); far2 = hx(SK.far2);
      }

      // ---- Static background layer
      const bg = K.layer(n);
      for (let y = 0; y < n; y++) {
        const v = clamp(y / horizon, 0, 1) * (SKY.length - 1);
        const b = Math.floor(v), f = v - b;
        for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = isIN ? SKY[Math.min(SKY.length - 1, Math.round(v))]
            : SKY[Math.min(SKY.length - 1, f > 0.6 && (f - 0.6) / 0.4 > X.dith4(x, y) ? b + 1 : b)];
        }
      }

      const inMW = (x, y) => Math.abs((y - mwC) * Math.cos(mwA) - (x - n / 2) * Math.sin(mwA) - Math.sin(x * 0.15 + seed) * 2 * s);
      if (!leg && skyName === 'Milky Way') {
        for (let y = 0; y < horizon; y++) for (let x = 0; x < n; x++) {
          const e = inMW(x, y), i = y * n + x;
          if (e < 3.5 * s) bg.d[i] = mix(bg.d[i], SKY[4], 0.55);
          else if (e < 6.8 * s && X.dith4(x, y) > (e - 3.5 * s) / (3.3 * s)) bg.d[i] = mix(bg.d[i], SKY[4], 0.32);
        }
      }

      // Brass Orrery engraved celestial astrolabe rings baked into bg
      if (isBR) {
        const gC = mix(SKY[4], hx('#e0ae48'), 0.35), gF = mix(SKY[3], hx('#aa7428'), 0.25);
        for (const rr of [Rd * 1.45, Rd * 2.15]) {
          for (let a = 0; a < 96; a++) {
            const ang = a / 96 * TAU, px = Math.round(cx + Math.cos(ang) * rr), py = Math.round(dTop - 2 + Math.sin(ang) * rr * 0.85);
            if (py < horizon && (lOrrery !== 'Astrolabe' || (a & 1) === 0)) put(bg, px, py, (a % 6 === 0) ? gC : gF);
          }
        }
        if (lOrrery === 'Astrolabe') {
          for (let q = 0; q < 8; q++) {
            const ang = q / 8 * Math.PI - Math.PI;
            line(bg, cx, dTop, Math.round(cx + Math.cos(ang) * 32 * s), Math.round(dTop + Math.sin(ang) * 26 * s), gF);
          }
        }
      }

      // Starlight Ink celestial atlas motifs baked into bg
      const inkConst = [];
      if (isIN) {
        if (lAtlas === 'Seal Ring') {
          const sr = Rd + 4.5 * s;
          for (let a = 0; a < 72; a++) {
            const ang = a / 72 * TAU;
            put(bg, Math.round(cx + Math.cos(ang) * sr), Math.round(dTop - 3 + Math.sin(ang) * sr), IN_ACC);
          }
        } else if (lAtlas === 'Constellations') {
          const pts = [[7, 7], [13, 5], [18, 10], [11, 13], [32, 6], [39, 9], [44, 5], [37, 15]];
          for (const [px, py] of pts) inkConst.push([Math.round(px * s), Math.round(py * s)]);
          const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [5, 7]];
          const lc = mix(SKY[1], INK, 0.35);
          for (const [a, b] of edges) line(bg, inkConst[a][0], inkConst[a][1], inkConst[b][0], inkConst[b][1], lc);
          for (const [px, py] of inkConst) { put(bg, px, py, INK); put(bg, px + 1, py, IN_ACC); }
        } else {
          // Curling mist scrolls across mid-sky
          for (const [mx, my, mw] of [[10 * s, 14 * s, 8 * s], [39 * s, 11 * s, 7 * s]]) {
            for (let x = Math.round(mx - mw); x <= Math.round(mx + mw); x++) {
              const t = (x - mx) / mw, hh = Math.round((1 - t * t) * 2 * s);
              for (let yy = my - hh; yy <= my; yy++) put(bg, x, yy, yy === my - hh ? INK : SKY[5]);
              put(bg, x, my + 1, INK);
            }
          }
        }
      }

      // Comet in standard Comet Night
      if (!leg && skyName === 'Comet Night') {
        const cmX = n * (0.5 - moonSide * 0.24), cmY = 9 * s, dir = moonSide;
        glow(bg, cmX, cmY, 4.5 * s, hx('#70b4f0'), 3, 0.45, true);
        for (let q = 0; q < 14 * s; q++) {
          const tx = cmX + dir * q * 0.9, ty = cmY - q * 0.32, w = 0.6 + q * 0.14;
          for (let dy = -Math.round(w); dy <= Math.round(w); dy++) {
            const yy = Math.round(ty + dy), xx = Math.round(tx);
            if (xx >= 0 && xx < n && yy >= 0 && yy < horizon) {
              bg.d[yy * n + xx] = mix(bg.d[yy * n + xx], q < 5 ? hx('#d4ecff') : hx('#6298dc'), 0.55 * (1 - q / (15 * s)));
            }
          }
        }
        put(bg, cmX, cmY, WHITE); put(bg, cmX + 1, cmY, hx('#e6f6ff')); put(bg, cmX, cmY + 1, hx('#e6f6ff'));
      }

      // Stars list
      const stars = [];
      for (let k = 0; k < 72; k++) {
        const x = K.hash(k, 1, seed) * n | 0, y = K.hash(k, 2, seed) * (horizon - 4) | 0;
        if (!leg && skyName !== 'Milky Way' && moonName !== 'New' && k > 44) break;
        if (!leg && skyName === 'Milky Way' && k > 40 && inMW(x, y) > 5 * s) continue;
        stars.push({ x, y, b: K.hash(k, 3, seed), ph: K.hash(k, 4, seed) * TAU });
      }

      // Moon (standard, or red/gold chop-seal moon in Starlight Ink, or brass moon in Orrery)
      if (!isAU && (leg || moonName !== 'New')) {
        if (isIN) {
          K.ell(bg, moonX, moonY, 3.0 * s, 3.0 * s, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? LAMP[1] : LAMP[2]);
        } else {
          glow(bg, moonX, moonY, moonR + 5 * s, isBR ? hx('#583848') : hx('#2c3866'), 3, moonName === 'Full' ? 0.65 : 0.45);
          const off = moonName === 'Half' ? 0 : 0.55;
          K.ell(bg, moonX, moonY, moonR, moonR, (x, y, nx, ny) => {
            const lit = moonName === 'Full' ? true : moonName === 'Half' ? nx * moonSide < 0.05 : Math.hypot(nx + moonSide * off * 1.4, ny + 0.1) > 0.95;
            if (!lit) return 0;
            if (moonName === 'Full' && K.hash(x, y, seed) < 0.22 && nx * nx + ny * ny < 0.65) return hx('#c4c0ac');
            return nx * moonSide < -0.55 || ny < -0.55 ? hx('#fff6dc') : hx('#e8e0c4');
          });
        }
      }

      // Far mountain range (glacier ice spires in Aurora Ice, ink-wash peaks in Starlight Ink, rolling hills in standard)
      for (let x = 0; x < n; x++) {
        let top;
        if (isAU && lGlacier === 'Ice Spires') {
          top = Math.round(horizon - (2.5 + 6.5 * Math.abs(Math.sin(x * 0.16 / s + ph))) * s);
        } else {
          top = Math.round(horizon - (1.8 + 1.8 * Math.sin(x * 0.12 / s + ph) + Math.sin(x * 0.31 / s + ph * 2)) * s);
        }
        for (let y = Math.max(0, top); y < n; y++) {
          bg.d[y * n + x] = isIN ? (y === top ? INK : y > horizon + 1 ? far2 : far)
            : isAU && lGlacier === 'Ice Spires' && y < top + 2 ? GR[4]
            : y > horizon + 2 * s ? far2 : far;
        }
      }
      if (!isIN && !isAU) {
        for (let k = 0; k < 6; k++) {
          const x = R.range(0.05, 0.95) * n, y = horizon + R.range(1, 4) * s;
          if (Math.abs(x - cx) > Rdrum + 3) rect(bg, x, y, K.hash(k, 9, seed) < 0.5 ? 2 : 1, 1, mix(LAMP[2], far2, 0.35));
        }
      }

      // Near hill
      const hill = new Float32Array(n);
      for (let x = 0; x < n; x++) {
        const e = Math.max(0, Math.abs(x + 0.5 - cx) - hw);
        hill[x] = yB + e * slope + e * e * 0.012 / s + Math.sin(x * 0.4 + ph) * 0.4;
      }
      for (let x = 0; x < n; x++) {
        const top = Math.round(hill[x]), lit = (hill[Math.min(n - 1, x + 1)] - hill[Math.max(0, x - 1)]) * moonSide > 0.15;
        for (let y = Math.max(0, top); y < n; y++) {
          const p = (y - top) / (n - top + 1);
          if (isIN) bg.d[y * n + x] = y === top ? INK : p < 0.28 ? GR[3] : p < 0.62 ? GR[2] : GR[1];
          else bg.d[y * n + x] = y === top ? (lit ? GR[4] : GR[3]) : p < 0.25 ? GR[2] : p < 0.6 ? GR[1] : GR[0];
        }
      }

      // Trees / Frosted Pines / Mirror Lake / Second Dome
      const tree = (tx, th) => {
        const base = Math.round(hill[clamp(Math.round(tx), 0, n - 1)]) + 1;
        for (let q = 0; q < th; q++) {
          const w = Math.round((q + 1) * 0.42 * (q % 3 === 2 ? 0.8 : 1)), y = base - th + q;
          for (let x = -w; x <= w; x++) {
            const snowCap = (seasonName === 'Winter' && !leg) || (isAU && lGlacier === 'Frosted Pines');
            put(bg, tx + x, y, snowCap && q % 3 === 0 ? GR[4] : x * moonSide < -w + 1 && w > 0 ? GR[2] : GR[0]);
          }
        }
        put(bg, tx, base, GR[0]);
      };
      const showTrees = (isAU && lGlacier === 'Frosted Pines') || (!isAU && (extra === 'trees' || g.home));
      if (showTrees) {
        const cnt = (isAU && lGlacier === 'Frosted Pines') ? 5 : (g.home ? 3 : R.int(2, 5));
        for (let k = 0; k < cnt; k++) {
          const side = k % 2 ? 1 : -1, tx = cx + side * (hw + R.range(0.5, 8.5) * s);
          if (tx > 1 && tx < n - 2) tree(tx, Math.round(R.range(5, 9) * s));
        }
      }
      let dome2 = null;
      if (extra === 'dome' || (isBR && lOrrery === 'Comet Gear')) {
        const side = cx < n / 2 ? 1 : -1, x2 = cx + side * (Rdrum + R.range(5.5, 8.5) * s), r2 = Rd * 0.46;
        if (x2 > r2 + 1 && x2 < n - r2 - 1) dome2 = { x: x2, r: r2, y: Math.round(hill[clamp(Math.round(x2), 0, n - 1)]) - Math.round(3 * s) };
      }
      if (dome2) {
        rect(bg, dome2.x - dome2.r - 1, dome2.y, 2 * dome2.r + 2, Math.round(3 * s) + 2, DM[1]);
        K.ell(bg, dome2.x, dome2.y, dome2.r, dome2.r, (x, y, nx, ny) => ny > 0 ? 0 : nx * moonSide < -0.35 ? DM[3] : nx * moonSide < 0.3 ? DM[2] : DM[1]);
        rect(bg, dome2.x - dome2.r - 1, dome2.y, 2 * dome2.r + 2, 1, DM[3]);
        // Walkway bridge linking Twin Domes
        const bx0 = Math.min(cx, dome2.x), bx1 = Math.max(cx, dome2.x);
        rect(bg, bx0, yB - 3, bx1 - bx0, 3, DM[1]);
        put(bg, Math.round((bx0 + bx1) / 2), yB - 2, LAMP[3]);
      }

      // Winding path down the hill (or Mirror Lake in Aurora Ice)
      const lakeY = Math.round(yB + 5 * s);
      if (isAU && lGlacier === 'Mirror Lake') {
        K.ell(bg, n * 0.5, lakeY + 3 * s, 18 * s, 4.5 * s, (x, y, nx, ny) => ny < -0.7 ? GR[4] : mix(SKY[2], AU_C[1], 0.38));
      } else {
        for (let y = yB; y < n; y++) {
          const p = (y - yB) / (n - yB), xc = doorX + pathDir * Math.sin(p * Math.PI * 0.9) * pathBend + pathDir * p * p * 6 * s, w = 1 + p * 3 * s;
          for (let x = Math.round(xc - w); x <= Math.round(xc + w); x++) {
            if (x < 0 || x >= n) continue;
            const dl = Math.hypot(x - doorX, (y - yB) * 1.6), edge = Math.abs(x - xc) > w - 1;
            put(bg, x, y, dl < 4 * s ? LAMP[edge ? 1 : 2] : dl < 8 * s ? (edge ? PATH[2] : mix(PATH[2], LAMP[2], 0.45)) : dl < 13 * s ? (edge ? PATH[1] : mix(PATH[2], LAMP[1], 0.3)) : edge ? PATH[0] : PATH[1]);
          }
        }
      }

      // ---- Precompute Dome pixel table (fast per-frame shading, zero Math.sqrt/atan2 inside frame loop!)
      const dIdxA = [], dNxA = [], dNyA = [], dNzA = [], dLonA = [], dRadA = [], dLitA = [];
      const mL = [moonSide * 0.75, -0.45, 0.5];
      for (let y = Math.floor(dTop - Rd); y < dTop; y++) {
        for (let x = Math.floor(cx - Rd); x <= Math.ceil(cx + Rd); x++) {
          if (y < 0 || x < 0 || x >= n) continue;
          const nx = (x + 0.5 - cx) / Rd, ny = (y + 0.5 - dTop) / Rd, e2 = nx * nx + ny * ny;
          if (e2 > 1) continue;
          const nz = Math.sqrt(1 - e2);
          dIdxA.push(y * n + x); dNxA.push(nx); dNyA.push(ny); dNzA.push(nz);
          dLonA.push(Math.atan2(nx, nz));
          dRadA.push(Math.sqrt(1 - ny * ny) * Rd);
          dLitA.push(nx * mL[0] + ny * mL[1] + nz * mL[2]);
        }
      }
      const dLen = dIdxA.length;
      const D_IDX = new Int32Array(dIdxA), D_NX = new Float32Array(dNxA), D_NY = new Float32Array(dNyA), D_NZ = new Float32Array(dNzA);
      const D_LON = new Float32Array(dLonA), D_RAD = new Float32Array(dRadA), D_LIT = new Float32Array(dLitA);
      const domeCircle = new Uint8Array(n * n);
      for (let p = 0; p < dLen; p++) domeCircle[D_IDX[p]] = 1;

      // Ambient particles (snowflakes, summer fireflies, highland mist wisps)
      const motes = Array.from({ length: 22 }, (_, k) => ({
        x: K.hash(k, 51, seed) * n, y: K.hash(k, 52, seed) * n,
        ph: K.hash(k, 53, seed) * TAU, sp: 0.6 + K.hash(k, 54, seed) * 0.9,
      }));

      // Moving observatory & interaction state
      const slitW = 1.9 * s / Rd, ribs = 10;
      const az = k => (K.hash(k, 30, seed) < 0.5 ? -1 : 1) * (0.45 + K.hash(k, 31, seed) * 0.55);
      const altOf = k => 0.4 + K.hash(k, 32, seed) * 0.45;
      const CYC = 26, OFF = 5;
      const shoot = [], bursts = [];
      let lastT = 0, nextShoot = 2.2, sk = 0, tapSeq = 0;
      let manualBlend = 0, aimPhi = 0.6, aimAlt = 0.65, lampBoost = 0, beamBoost = 0, lampOn = 1;
      const Lb = K.layer(n), TL = K.layer(n), slitMask = new Uint8Array(n * n), slitClear = [];

      function autoState(t) {
        const u = t + OFF, k = Math.floor(u / CYC), p = u - k * CYC;
        const a0 = az(k - 1), a1 = az(k), turn = ease(clamp(p / 3.5, 0, 1));
        const phi = a0 + (a1 - a0) * turn;
        const open = clamp((p - 3.8) / 1.6, 0, 1) * clamp((CYC - 1.2 - p) / 1.6, 0, 1);
        const tilt = ease(clamp((p - 5.6) / 2, 0, 1) * clamp((CYC - 3 - p) / 2, 0, 1));
        const alt = 0.18 + (altOf(k) - 0.18) * tilt + Math.sin(t * 0.25) * 0.04 * tilt;
        return { phi, open, tilt, alt };
      }

      return (t) => {
        const dt = Math.min(0.2, Math.max(0.001, t - lastT)); lastT = t;
        const A = autoState(t);
        if (lampBoost > 0) lampBoost = Math.max(0, lampBoost - dt * 1.4);
        if (beamBoost > 0) beamBoost = Math.max(0, beamBoost - dt * 1.2);

        // ---- Interactions: drag aims telescope + beam; sky tap launches shooting star + constellation; dome tap pulses lamp
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          if (ty < yB - 1) {
            shoot.push({ x: tx, y: ty, vx: (tx < n * 0.5 ? 1 : -1) * 23 * s, vy: 8.5 * s, age: 0 });
            bursts.push({ x: tx, y: ty, age: 0, s: tapSeq });
            if (bursts.length > 4) bursts.shift();
            aimPhi = clamp((tx - cx) / (n * 0.42), -1.05, 1.05);
            aimAlt = clamp((dTop - ty) / (n * 0.65), 0.22, 1.15);
            manualBlend = 1; beamBoost = 1;
          } else {
            lampOn = lampOn ? 0 : 1;
            lampBoost = 1;
            shoot.push({ x: (0.2 + K.hash(tapSeq, 7, seed) * 0.6) * n, y: 6 * s, vx: (tapSeq & 1 ? 1 : -1) * 22 * s, vy: 8 * s, age: 0 });
          }
        }

        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const tx = g.input.x * n, ty = Math.min(dTop - 4, g.input.y * n);
          aimPhi = clamp((tx - cx) / (n * 0.42), -1.08, 1.08);
          aimAlt = clamp((dTop - ty) / (n * 0.65), 0.22, 1.2);
          manualBlend = 1; beamBoost = 1;
        } else if (manualBlend > 0) {
          manualBlend = Math.max(0, manualBlend - dt * 0.22);
        }

        const S = {
          phi: A.phi + (aimPhi - A.phi) * manualBlend,
          open: Math.max(A.open, manualBlend > 0.05 ? 1 : 0),
          tilt: Math.max(A.tilt, manualBlend > 0.05 ? 1 : 0),
          alt: A.alt + (aimAlt - A.alt) * manualBlend,
        };

        if (t >= nextShoot) {
          const h = K.hash(sk, 41, seed);
          shoot.push({ x: (0.1 + h * 0.8) * n, y: (2 + K.hash(sk, 42, seed) * 12) * s, vx: (h < 0.5 ? 1 : -1) * (18 + K.hash(sk, 43, seed) * 10) * s, vy: (6 + K.hash(sk, 44, seed) * 6) * s, age: 0 });
          sk++; nextShoot = t + 4 + K.hash(sk, 45, seed) * 6;
        }

        // ---- Draw background
        d.set(bg.d);

        // Aurora Ice live shimmering curtains (fast column loop, ~700 ops)
        if (isAU) {
          for (let x = 0; x < n; x++) {
            const w1 = Math.sin(x * 0.14 + t * 0.75 + seed) * 3.5 + Math.sin(x * 0.27 - t * 0.45) * 2;
            const y0 = Math.max(1, Math.round(5 * s + w1));
            const hA = Math.round((8 + 4 * Math.sin(x * 0.19 - t * 0.6)) * s);
            const y1 = Math.min(horizon - 2, y0 + hA);
            const colI = Math.sin(x * 0.35 + t * 1.1) > 0.25 ? 2 : 1;
            for (let y = y0; y < y1; y++) {
              const p = (y - y0) / (hA || 1);
              const c = p > 0.72 ? AU_C[colI + 1] : p > 0.35 ? AU_C[colI] : AU_C[0];
              d[y * n + x] = mix(d[y * n + x], c, p > 0.72 ? 0.72 : 0.48);
            }
          }
          if (lGlacier === 'Mirror Lake') {
            // Shimmering aurora & doorway reflection on frozen lake
            for (let x = Math.round(n * 0.2); x < Math.round(n * 0.8); x += 2) {
              const rx = x + Math.round(Math.sin(t * 1.8 + x) * 1);
              put(g, rx, lakeY + 2 + ((x >> 1) & 1), AU_C[2]);
            }
            put(g, doorX, lakeY + 2, LAMP[3]); put(g, doorX + 1, lakeY + 3, LAMP[2]);
          }
        }

        // Stars (delicate star-chart glyphs in Starlight Ink, twinkling starfield otherwise; clear of moon disc)
        const hasMoon = !isAU && (leg || moonName !== 'New');
        if (isIN) {
          for (let k = 0; k < 14; k++) {
            const st0 = stars[k];
            if (st0.y < horizon - 5 && (!hasMoon || Math.hypot(st0.x - moonX, st0.y - moonY) > moonR + 2)) {
              const hot = Math.sin(t * 1.5 + st0.ph) > 0.4;
              put(g, st0.x, st0.y, hot ? IN_ACC : mix(SKY[2], INK, 0.55));
              if (k < 4) { const arm = mix(SKY[2], IN_ACC, 0.4); put(g, st0.x - 1, st0.y, arm); put(g, st0.x + 1, st0.y, arm); put(g, st0.x, st0.y - 1, arm); put(g, st0.x, st0.y + 1, arm); }
            }
          }
        } else {
          drawStars(g, stars, t, SKY[4], mix(SKY[5], WHITE, 0.38), isBR ? hx('#ffe8b4') : hx('#e8ecff'), (x, y) => y < horizon - 3 && (!hasMoon || Math.hypot(x - moonX, y - moonY) > moonR + 2));
        }

        // Brass Orrery orbiting miniature planets along the celestial rings
        if (isBR) {
          const r1 = Rd * 1.45, r2 = Rd * 2.15;
          const a1 = t * 0.45 + seed, a2 = -t * 0.3 + seed + 2.2;
          const p1x = Math.round(cx + Math.cos(a1) * r1), p1y = Math.round(dTop - 2 + Math.sin(a1) * r1 * 0.85);
          const p2x = Math.round(cx + Math.cos(a2) * r2), p2y = Math.round(dTop - 2 + Math.sin(a2) * r2 * 0.85);
          if (p1y < horizon) { glow(g, p1x, p1y, 3.2, LAMP[2], 2, 0.35, true); K.ell(g, p1x, p1y, 2.2, 2.2, (x, y, nx) => nx < 0 ? LAMP[4] : LAMP[2]); }
          if (p2y < horizon) { glow(g, p2x, p2y, 2.8, BEAM, 2, 0.3, true); K.ell(g, p2x, p2y, 1.8, 1.8, (x, y, nx) => nx < 0 ? BEAM : DM[3]); }
        }

        // Shooting stars & tap constellation bursts
        for (let i = shoot.length - 1; i >= 0; i--) {
          const st = shoot[i]; st.age += dt; st.x += st.vx * dt; st.y += st.vy * dt;
          if (st.age > 0.9) { shoot.splice(i, 1); continue; }
          const sp = Math.hypot(st.vx, st.vy) || 1, ux = st.vx / sp, uy = st.vy / sp;
          const fade = st.age > 0.6 ? 1 - (st.age - 0.6) / 0.3 : 1, len = Math.round(11 * s * fade);
          for (let q = len; q >= 0; q--) {
            const x = Math.round(st.x - ux * q), y = Math.round(st.y - uy * q);
            if (y >= 0 && y < horizon - 1) {
              put(g, x, y, isIN ? (q < 3 ? IN_ACC : INK) : q === 0 ? WHITE : q < 3 ? hx('#dfe6ff') : q < 6 ? hx('#9aa8e0') : mix(g.d[clamp(y, 0, n - 1) * n + clamp(x, 0, n - 1)], hx('#6a78c0'), 0.6));
            }
          }
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i]; b.age += dt;
          if (b.age > 1.4) { bursts.splice(i, 1); continue; }
          const r = 2 + b.age * 4.5 * s;
          const col = isIN ? IN_ACC : BEAM;
          for (let q = 0; q < 4; q++) {
            const a = q * 1.57 + K.hash(b.s, q, seed) * 0.6;
            const px = Math.round(b.x + Math.cos(a) * r), py = Math.round(b.y + Math.sin(a) * r);
            if (py > 0 && py < horizon - 2) { put(g, px, py, WHITE); line(g, Math.round(b.x), Math.round(b.y), px, py, mix(SKY[2], col, 0.55)); }
          }
        }

        // ---- Drum (stone windows if Stone Tower, brass gear teeth if Brass Orrery, smooth drum otherwise)
        const isStone = !leg && domeName === 'Stone Tower';
        for (let y = dTop; y < yB; y++) {
          for (let x = Math.round(cx - Rdrum); x < Math.round(cx + Rdrum); x++) {
            const nx = (x + 0.5 - cx) / Rdrum, l = nx * mL[0] + Math.sqrt(Math.max(0, 1 - nx * nx)) * mL[2];
            let c = y === dTop ? DM[l > 0.55 ? 4 : 3] : l > 0.7 ? DM[3] : l > 0.25 ? DM[2] : DM[1];
            if (isStone && ((y - dTop) % 3 === 0 || ((x + (y & 2)) % 4 === 0 && y > dTop + 1))) c = DM[Math.max(0, DM.indexOf(c) - 1)];
            if (isBR && y === dTop + 1 && ((x + Math.round(S.phi * 8)) & 1) === 0) c = LAMP[3]; // rotating brass gear ring
            put(Lb, x, y, c);
          }
        }
        if (isStone) {
          for (const wx of [cx - Math.round(Rdrum * 0.55), cx + Math.round(Rdrum * 0.55)]) {
            if (Math.abs(wx - doorX) > 3) { put(Lb, wx, dTop + 3, LAMP[3]); put(Lb, wx, dTop + 4, LAMP[2]); }
          }
        }
        // Lit doorway
        const doorH = Math.round(5 * s);
        for (let y = yB - doorH; y < yB; y++) {
          for (let x = doorX - 1; x <= doorX + 1; x++) {
            put(Lb, x, y, !lampOn ? ROOM : y === yB - doorH ? LAMP[3] : x === doorX ? LAMP[4] : LAMP[3]);
          }
        }

        // ---- Dome via precomputed pixel table
        const sphi = Math.sin(S.phi), cphi = Math.cos(S.phi), half = slitW * S.open;
        slitClear.length = 0;
        for (let p = 0; p < dLen; p++) {
          const idx = D_IDX[p], nx = D_NX[p], ny = D_NY[p], nz = D_NZ[p];
          const lat = nx * cphi - nz * sphi, fwd = nx * sphi + nz * cphi;
          if (Math.abs(lat) < half && (fwd > -0.12 || -ny > 0.98)) {
            slitMask[idx] = 1; slitClear.push(idx);
            // Crisp dark interior chamber with subtle warm floor bounce at bottom of slit
            Lb.d[idx] = -ny < 0.16 && lampOn ? LAMP[1] : ROOM;
            continue;
          }
          const l = D_LIT[p];
          let lv = l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.08 ? 2 : 1;
          if (S.open > 0 && lat > half && lat < half + slitW * 1.2 * S.open && fwd > -0.12) lv = Math.max(1, lv - 1);
          else if (Math.abs(lat) < slitW * 1.25 && Math.abs(lat) >= half && fwd > -0.12) lv = Math.max(1, lv - 1);
          else {
            const lon = D_LON[p] - S.phi, rib = Math.abs(Math.sin(lon * ribs / 2)) * D_RAD[p];
            if (rib < 0.55 * s && -ny < 0.9) lv = Math.max(0, lv - 1);
          }
          if (-ny < 0.08) lv = l > 0.45 ? 3 : 2;
          let c = DM[lv];
          if (isAU && lv >= 3) c = mix(c, AU_C[2], 0.25); // aurora reflection on ice dome
          Lb.d[idx] = c;
        }
        K.commit(g, Lb, INK);

        // ---- Telescope + Optical Guide Beam (on Brass Orrery or when user drags/taps!)
        if (S.open > 0.05) {
          const px = cx, py = dTop - Rd * 0.25, dx = sphi * Math.cos(S.alt), dy = -Math.sin(S.alt), dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
          const len = tubeL * (0.62 + 0.38 * S.tilt);
          const shows = (x, y) => { if (x < 0 || y < 0 || x >= n || y >= n) return false; return domeCircle[y * n + x] ? slitMask[y * n + x] === 1 : y < dTop; };

          // Glowing optical starlight beam from lens tip when dragging, boosted, or Brass Orrery
          const showBeam = isBR ? 0.55 : beamBoost * 0.85;
          if (showBeam > 0.05) {
            const tipX = px + ux * len, tipY = py + uy * len;
            for (let q = 1; q < 26 * s; q++) {
              const bx = tipX + ux * q, by = tipY + uy * q;
              if (bx < 0 || bx >= n || by < 0 || by >= horizon) break;
              const bw = 0.5 + q * 0.12;
              for (let w = -bw; w <= bw; w += 0.8) {
                const xx = Math.round(bx - uy * w), yy = Math.round(by + ux * w);
                if (xx >= 0 && xx < n && yy >= 0 && yy < horizon) {
                  const idx = yy * n + xx;
                  d[idx] = mix(d[idx], BEAM, showBeam * (1 - q / (28 * s)) * (1 - Math.abs(w) / (bw + 0.6)));
                }
              }
            }
          }

          let bx0 = n, by0 = n, bx1 = 0, by1 = 0;
          for (let q = 0; q <= len * 2; q++) {
            const ax = px + ux * q / 2, ay = py + uy * q / 2, end = q > len * 2 - 4, wq = end ? tubeW + 0.6 : tubeW;
            for (let w = -wq; w <= wq; w += 0.5) {
              const x = Math.round(ax - uy * w), y = Math.round(ay + ux * w);
              if (!shows(x, y)) continue;
              const band = Math.abs(q - len * 0.9) < 1.2, side = w * (ux > 0 ? -1 : 1) * -moonSide, lit = side < -0.5;
              TL.d[y * n + x] = end ? (Math.abs(w) < wq - 1 && q > len * 2 - 1.5 ? hx('#141828') : DM[lit ? 3 : 2]) : band ? (isBR ? LAMP[3] : DM[1]) : lit ? DM[4] : side > 0.9 ? DM[2] : DM[3];
              bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y);
            }
          }
          for (let y = Math.max(0, by0 - 1); y <= Math.min(n - 1, by1 + 1); y++) {
            for (let x = Math.max(0, bx0 - 1); x <= Math.min(n - 1, bx1 + 1); x++) {
              const i = y * n + x; if (TL.d[i] || !shows(x, y)) continue;
              if ((x > 0 && TL.d[i - 1]) || (x < n - 1 && TL.d[i + 1]) || (y > 0 && TL.d[i - n]) || (y < n - 1 && TL.d[i + n])) d[i] = INK;
            }
          }
          for (let y = Math.max(0, by0); y <= Math.min(n - 1, by1); y++) {
            for (let x = Math.max(0, bx0); x <= Math.min(n - 1, bx1); x++) {
              const i = y * n + x; if (TL.d[i]) { d[i] = TL.d[i]; TL.d[i] = 0; }
            }
          }
        }
        for (let k = 0; k < slitClear.length; k++) slitMask[slitClear[k]] = 0;

        // ---- Atmospheric particles (Winter / Aurora snow, Summer fireflies, Highland Mist)
        if (isAU || (!leg && seasonName === 'Winter')) {
          const drift = (isAU && lSnow === 'Blizzard') ? 9 : (isAU && lSnow === 'Diamond Dust') ? 1.5 : 3.5;
          const fall = (isAU && lSnow === 'Diamond Dust') ? 2.5 : 6.5;
          for (const m of motes) {
            const mx = ((m.x + t * drift * m.sp + Math.sin(t + m.ph) * 2) % n + n) % n | 0;
            const my = ((m.y + t * fall * m.sp) % n + n) % n | 0;
            put(g, mx, my, (isAU && lSnow === 'Diamond Dust' && Math.sin(t * 4 + m.ph) > 0.3) ? WHITE : GR[4]);
          }
        } else if (!leg && seasonName === 'Summer') {
          for (let k = 0; k < 8; k++) {
            const m = motes[k];
            const mx = Math.round(m.x + Math.sin(t * 0.9 + m.ph) * 3), my = Math.round(yB + 1 + (m.y % Math.max(4, n - yB - 2)));
            if (Math.sin(t * 2.4 + m.ph) > 0.1) put(g, mx, my, LAMP[3]);
          }
        } else if (!leg && seasonName === 'Highland Mist') {
          for (let k = 0; k < 6; k++) {
            const mw = 8 + (k & 3) * 3, my = yB + 2 + k * 2, mx = ((k * 11 + t * (1.8 + (k & 1))) % (n + mw) + n + mw) % (n + mw) - mw;
            for (let xx = Math.max(0, Math.round(mx)); xx < Math.min(n, Math.round(mx + mw)); xx++) {
              if (my < n && ((xx + my) & 1) === 0) d[my * n + xx] = mix(d[my * n + xx], GR[4], 0.42);
            }
          }
        }

        // ---- Warm doorway lamplight & interactive lamp pulse
        if (lampOn || lampBoost > 0.1) {
          const boost = 1 + lampBoost * 0.85;
          if (!isIN) {
            glow(g, doorX + 0.5, yB + 1, (7 * boost) * s, LAMP[2], 4, Math.min(0.65, 0.3 * boost), true);
            if (S.open > 0.2) glow(g, cx + sphi * Rd * 0.5, dTop - Rd * 0.45, 5 * s, LAMP[1], 3, 0.14 * S.open, true);
          } else {
            glow(g, doorX + 0.5, yB + 1, (4.5 * boost) * s, IN_ACC, 2, 0.24 * boost, false);
          }
        }
        // Extra shown-only Heavens & Hillside + Rare Find (Standard only)
        if (!leg) {
          if (heavK === 'Ringed Planet') {
            const px = moonSide < 0 ? Math.round(n * 0.82) : Math.round(n * 0.18), py = 9;
            K.ell(g, px, py, 2.5, 2.5, (x, y, nx, ny) => nx - ny < -0.2 ? hx('#f6d8a2') : hx('#b47c52'));
            for (let q = -4; q <= 4; q++) put(g, px + q, py + Math.round(q * 0.35), q & 1 ? hx('#ffe8b4') : hx('#d8a870'));
          } else if (heavK === 'Constellation') {
            const bx = moonSide < 0 ? 31 : 6, by = 5;
            const pts = [[bx, by], [bx + 5, by + 2], [bx + 9, by - 1], [bx + 13, by + 3], [bx + 7, by + 6]];
            const lc = mix(SKY[2], hx('#9ec8ff'), 0.45);
            for (let k = 0; k < pts.length - 1; k++) line(g, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], lc);
            for (let k = 0; k < pts.length; k++) put(g, pts[k][0], pts[k][1], ((t * 3 + k) | 0) % 3 === 0 ? WHITE : hx('#c8e4ff'));
          } else if (heavK === 'Satellite Pass') {
            const sx = Math.round(((t * 4.5 + 8) % (n + 10)) - 5), sy = 6;
            if (sx >= 1 && sx < n - 1) { put(g, sx, sy, WHITE); put(g, sx - 1, sy, hx('#9cc8ff')); put(g, sx + 1, sy, ((t * 6) | 0) & 1 ? hx('#ff6868') : hx('#9cc8ff')); }
          } else if (heavK === 'Meteor Trail') {
            const u = (t * 0.4) % 2.0;
            if (u < 0.7) {
              const p = u / 0.7, mx = Math.round(6 + p * 34), my = Math.round(4 + p * 12);
              for (let q = 0; q < 5; q++) if (mx - q >= 0 && my - Math.round(q * 0.35) >= 0) put(g, mx - q, my - Math.round(q * 0.35), q === 0 ? WHITE : hx('#ffdf92'));
            }
          }
          if (hillK === 'Campfire') {
            const fx = cx > n * 0.5 ? 9 : n - 10, fy = Math.min(n - 4, yB + 5);
            rect(g, fx - 2, fy + 1, 5, 1, hx('#52321e'));
            const fl = ((t * 8) | 0) & 1;
            put(g, fx, fy - 1 - fl, hx('#fff4a8')); put(g, fx - 1, fy, hx('#f48c2c')); put(g, fx + 1, fy, hx('#e05624')); put(g, fx, fy, hx('#ffcf54'));
          } else if (hillK === 'Radio Dish') {
            const rx = cx > n * 0.5 ? 8 : n - 9, ry = Math.min(n - 3, yB + 4);
            rect(g, rx, ry - 4, 1, 4, DM[2]);
            line(g, rx - 3, ry - 6, rx + 2, ry - 4, DM[4]); put(g, rx, ry - 7, ((t * 3) | 0) & 1 ? hx('#ff6868') : DM[3]);
          } else if (hillK === 'Path Lanterns') {
            for (let k = 0; k < 3; k++) {
              const lx = clamp(doorX + pathDir * (4 + k * 5), 3, n - 4), ly = Math.min(n - 2, yB + 2 + k * 3);
              put(g, lx, ly, INK); put(g, lx, ly - 1, ((t * 4 + k) | 0) % 4 === 0 ? WHITE : LAMP[3]);
            }
          } else if (hillK === 'Stone Cairn') {
            const sx = cx > n * 0.5 ? 8 : n - 9, sy = Math.min(n - 3, yB + 5);
            rect(g, sx - 2, sy, 5, 2, GR[2]); rect(g, sx - 1, sy - 2, 3, 2, GR[3]); put(g, sx, sy - 3, GR[4]);
          }
          // Rare Find Tier 1: Brass Telescope trim — golden dome crown finial, gilded door arch & star flare!
          if (rf.tier === 1) {
            const g0 = hx('#9a6412'), g1 = hx('#e8b230'), g2 = hx('#fff292');
            const topY = Math.max(2, Math.round(dTop - Rd));
            put(g, cx, topY - 1, g1); put(g, cx, topY - 2, g2);
            if (((t * 4) | 0) % 2 === 0) { put(g, cx - 1, topY - 2, g2); put(g, cx + 1, topY - 2, g2); put(g, cx, topY - 3, WHITE); }
            rect(g, doorX - 2, yB - 4, 5, 1, g1); put(g, doorX, yB - 5, g2);
            // Golden horizontal dome equatorial band
            for (let q = -Math.round(Rd) + 2; q <= Math.round(Rd) - 2; q += 2) put(g, cx + q, dTop, q % 4 === 0 ? g2 : g0);
          }
          // Rare Find Tier 2: Secret Passing UFO gliding silently across the observatory night sky!
          if (rfUfo) {
            const span = n + 18, f = rfUfo.dir;
            const ux = Math.round((((t * 5.2 * f + rfUfo.ph * 8) % span) + span) % span) - 9;
            const uy = Math.round(rfUfo.y0 + Math.sin(t * 2.4 + rfUfo.ph) * 1.6);
            const u0 = hx('#687492'), u1 = hx('#c6d0e4'), uGlass = hx('#8ef4ff'), uLit = hx('#ffe270');
            if (ux >= -4 && ux < n + 4) {
              // Subtle pulsing cyan beam beneath saucer
              if (Math.sin(t * 3.5 + rfUfo.ph) > 0.1) {
                for (let q = 1; q <= 5; q++) {
                  const yy = uy + 1 + q;
                  if (yy < horizon) for (let dx = -(q >> 1); dx <= (q >> 1); dx++) {
                    const xx = ux + dx;
                    if (xx >= 0 && xx < n) d[yy * n + xx] = mix(d[yy * n + xx], uGlass, (1 - q / 6) * 0.32);
                  }
                }
              }
              // Classic domed saucer hull + chasing rim lights
              rect(g, ux - 1, uy - 2, 3, 2, uGlass); put(g, ux - 1, uy - 2, WHITE);
              rect(g, ux - 3, uy, 7, 1, u1); rect(g, ux - 2, uy + 1, 5, 1, u0);
              const ci = ((t * 8) | 0) % 3;
              put(g, ux - 2, uy, ci === 0 ? WHITE : uLit);
              put(g, ux, uy, ci === 1 ? WHITE : uGlass);
              put(g, ux + 2, uy, ci === 2 ? WHITE : uLit);
            }
          }
          void hillSide;
        }
      };
    },
  });
})();

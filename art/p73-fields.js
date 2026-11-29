// Daily issue: from collections-replacements/lab/public/js/p73-fields.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Fields: farm work in the open, close up, as chunky pixel art. Rice planted in terraces of sky-filled
// water, grapes picked on a sunny slope, apples off a big tree. Each is lit by one sun at one time of day, and the
// work keeps going: a farmer planting, a picker filling a basket, an apple dropping now and then.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Picking Time' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, line } = X, hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = a => a.map(c => typeof c === 'string' ? hx(c) : c);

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

  // a material ramp put under a light: shadows mixed toward the ambient, lit steps toward the key
  const under = (r, L) => r.map((c, i) => { const k = r.length > 1 ? i / (r.length - 1) : 0.5; return mix(mix(c, L.amb, L.sh * (1 - k * 0.6)), L.key, L.lt * k * k); });
  const addPk = (a, b, k) => (255 << 24 | Math.min(255, ((a >> 16 & 255) + (b >> 16 & 255) * k) | 0) << 16 | Math.min(255, ((a >> 8 & 255) + (b >> 8 & 255) * k) | 0) << 8 | Math.min(255, ((a & 255) + (b & 255) * k) | 0)) >>> 0;
  const smooth = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const lp = (Ly, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < Ly.n && y < Ly.n) Ly.d[y * Ly.n + x] = c; };
  const lrect = (Ly, x, y, w, h, c) => { for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) lp(Ly, x + xx, y + yy, c); };
  const pset = (d, n, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = c; };
  const padd = (d, n, x, y, c, k) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = addPk(d[y * n + x], c, k); };

  // shared materials
  const SKIN = { Tan: ramp(['#4a2c22', '#7a4a32', '#a26a48', '#c08a62']), Brown: ramp(['#2e1c18', '#523224', '#744832', '#946244']), Light: ramp(['#5a3a30', '#946250', '#bc8a6c', '#d8a888']) };
  const STRAW = ramp(['#5a3e22', '#8a6432', '#b88e48', '#dcb868', '#f4dc98']);
  const WICKER = ramp(['#3e2618', '#62401e', '#8a5e2a', '#b4843e', '#d4aa5e']);
  const WOOD = ramp(['#2e1e1a', '#4a3024', '#6c4a32', '#906644', '#b4885a']);
  const SHIRTS = {
    Indigo: ramp(['#16223e', '#263864', '#3e5088', '#6a74a8']),
    Red: ramp(['#401820', '#6c2628', '#983a32', '#c25a44']),
    Teal: ramp(['#143434', '#1e5050', '#2c6e68', '#468e82']),
    Ochre: ramp(['#4a3216', '#74501e', '#a07628', '#c89a3a']),
  };
  const PANTS = ramp(['#1c1c28', '#2a2a3a', '#3c3c50', '#545468']);

  // ---------------------------------------------------------------- Rice Terraces
  const RICE_LIGHT = {
    Morning: {
      sky: ramp(['#7890c4', '#94a8d2', '#b4bedc', '#d8d0dc', '#f4dac8']), cloud: ramp(['#bcc2da', '#e8e2e8', '#fff6ee']),
      amb: hx('#56648e'), key: hx('#fff0d8'), sh: 0.25, lt: 0.18, mist: hx('#f2eeee'), mistK: 1, deep: hx('#34486a'),
    },
    Noon: {
      sky: ramp(['#3a7ccc', '#5492da', '#74aae4', '#9cc4ec', '#c6def2']), cloud: ramp(['#a8bede', '#e2ecf6', '#f8fcff']),
      amb: hx('#3a4a7a'), key: hx('#fff6dc'), sh: 0.12, lt: 0.14, mist: hx('#eef4f6'), mistK: 0.45, deep: hx('#24405e'),
    },
    Golden: {
      sky: ramp(['#4c4c8e', '#7a5c96', '#b46c8e', '#e48e6e', '#fac47a']), cloud: ramp(['#7a5a8a', '#de8e80', '#fed49a']),
      amb: hx('#3a2c5e'), key: hx('#ffbc6a'), sh: 0.38, lt: 0.38, mist: hx('#f8d6b4'), mistK: 0.75, deep: hx('#33284e'),
    },
    Monsoon: {
      sky: ramp(['#36485e', '#4c6076', '#667b90', '#869aa8', '#a6b8c2']), cloud: ramp(['#526478', '#788ca0', '#a4b6c4']),
      amb: hx('#304054'), key: hx('#d4e6f0'), sh: 0.36, lt: 0.1, mist: hx('#c4d4dc'), mistK: 0.9, deep: hx('#1e3246'),
    },
    Moonlit: {
      sky: ramp(['#0c122a', '#141e42', '#1e2e5c', '#2c4276', '#405a90']), cloud: ramp(['#223058', '#3c507e', '#687ea8']),
      amb: hx('#162044'), key: hx('#b8d0f8'), sh: 0.52, lt: 0.24, mist: hx('#6a82b0'), mistK: 0.55, deep: hx('#0c1632'),
    },
  };
  const PADDY = ramp(['#1c3424', '#2a5230', '#3e7234', '#5c943c', '#88b850']);
  const HARVEST_PADDY = ramp(['#443214', '#6c4e1c', '#987226', '#c69e38', '#ecc860']);
  const EARTH = ramp(['#2a2420', '#3e3428', '#56482e', '#6e5e3a']);
  const SPROUT = ramp(['#2a5226', '#3e7a2e', '#62a43a', '#98cc56']);
  const GOLDEN_EAR = ramp(['#6c4e18', '#9c7422', '#cca234', '#f2d468']);
  const FOREST = ramp(['#1e3a2e', '#2c5236', '#406c3e', '#5a8a48']);

  add({
    name: 'Rice Terraces', countTraits: ["Bank","Sky","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap water to splash rings & plant sprouts (or tap sky for egrets); drag across terraces to sweep wind and wakes.',
    recipe: 'Stepped hillside rice terraces mirroring morning, noon, golden, monsoon or moonlit skies. A straw-hatted farmer wades along the nearest step pushing seedlings into the mud while egrets, ducks, water buffalo or a stilt hut animate the upper pools. Tap to splash & plant, or drag a breeze across the water. In homage to the Paddy Steps collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Rice Terraces', ['Tungsten Terraces', 'Starlight Mirror', 'Nano-Hex Cascade']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters from R in fixed order so R never shifts
      const lightK = g.home ? 'Morning' : wpick(R, [['Morning', 2.2], ['Golden', 2.4], ['Noon', 2.0], ['Monsoon', 1.7], ['Moonlit', 1.4]]);
      const seasonK = g.home ? 'Planting' : wpick(R, [['Planting', 2.4], ['Harvest', 2.2], ['Sprouting', 2.0], ['Flooded', 1.6]]);
      const shapeK = g.home ? 'Sweeping' : wpick(R, [['Sweeping', 3], ['Bowl', 2], ['Cascade', 1.8]]);
      const compK = g.home ? 'Egrets' : wpick(R, [['Egrets', 3.5], ['Buffalo', 2.2], ['Ducks', 2.2], ['Stilt Hut', 1.6]]);
      const shirtK = g.home ? 'Indigo' : R.pick(Object.keys(SHIRTS));
      const skinK = g.home ? 'Tan' : R.pick(['Tan', 'Brown', 'Light']);
      const m = shapeK === 'Cascade' ? 5 : g.home ? 4 : R.int(3, 4);
      const sunSide = g.home ? -1 : R.sign();
      const skyH = g.home ? 9 : R.int(7, 11);
      const amp = g.home ? 4.8 : R.range(2.6, 5.8);
      const fr = g.home ? 1 : R.range(0.8, 1.45);
      const ph = g.home ? 0.15 : R.range(-0.6, 0.6) + (R() < 0.3 ? Math.PI : 0);
      const tilt = shapeK === 'Cascade' ? (R.sign() * R.range(7, 11)) : shapeK === 'Bowl' ? 0 : (g.home ? -4 : R.range(-7, 7));
      const Y0 = skyH + (g.home ? 4 : R.int(3, 5)), rr = R.range(1.2, 1.38), YN = g.home ? 31 : R.int(29, 33);
      const rp = R.range(0, TAU);
      const nc = g.home ? 3 : R.int(2, 4);
      const clouds = [];
      for (let k = 0; k < nc; k++) clouds.push({ x: R.range(0, n + 24), y: R.range(1, Math.max(2, skyH - 2)), w: R.range(4, 9), h: R.range(1.2, 2.2) });
      const dir = g.home ? -1 : R.sign();
      const x0 = g.home ? 30 : R.int(14, 36);
      const planted = [];
      for (let j = 0; j < m; j++) planted.push(seasonK === 'Sprouting' || seasonK === 'Harvest' ? true : seasonK === 'Flooded' ? false : g.home ? j % 2 === 1 : R() < 0.55);
      const compX = g.home ? 16 : R.int(10, n - 12);
      const compStep = Math.max(0, Math.min(m - 2, g.home ? 1 : R.int(0, Math.max(0, m - 2))));
      const nbRaw = g.home ? 3 : R.int(2, 3);
      const bankSeeds = [];
      for (let k = 0; k < nbRaw; k++) bankSeeds.push({ j: k % Math.max(1, m - 1), xs: R.range(0, n), x: R.range(0, n * 2), dy: R.range(0, 2), w: R.range(9, 15), h: R.range(1.5, 2.5), v: R.range(0.5, 1.1) * (R() < 0.7 ? 1 : -1), p: R.range(0, TAU) });

      // Build shared terrace geometry (S[j][x], wh[j], ridgeTop, kind, tj, dd, sp)
      const wts = []; let tot = 0;
      for (let j = 0; j < m; j++) { wts.push(Math.pow(rr, j)); if (j < m - 1) tot += wts[j]; }
      const S = [], wh = [];
      let acc = 0;
      for (let j = 0; j < m; j++) {
        const baseY = j === m - 1 ? YN : Y0 + acc / tot * (YN - Y0), s = 0.35 + 0.65 * j / Math.max(1, m - 1), row = new Int16Array(n);
        wh.push(1 + Math.round(2 * j / Math.max(1, m - 1)));
        for (let x = 0; x < n; x++) {
          const u = x / n - 0.5;
          let curve;
          if (shapeK === 'Bowl') curve = -amp * 1.15 * Math.cos(u * Math.PI * 1.15) + 1.5;
          else if (shapeK === 'Cascade') curve = tilt * u + amp * 0.45 * Math.sin(u * Math.PI * 1.6 + ph);
          else curve = amp * Math.sin(fr * Math.PI * x / n + ph + 0.22 * j) + tilt * u;
          let y = Math.round(baseY + s * curve);
          if (j > 0) y = Math.max(y, S[j - 1][x] + wh[j - 1] + 3);
          row[x] = y;
        }
        S.push(row); acc += wts[j];
      }
      const ridgeTop = new Int16Array(n);
      for (let x = 0; x < n; x++) ridgeTop[x] = Math.round(skyH + 1.6 * Math.sin(x * 0.11 + rp) - 1.4 * Math.abs(Math.sin(x * 0.45 + rp * 2)));

      const kind = new Uint8Array(n * n), tj = new Uint8Array(n * n), dd = new Int16Array(n * n), sp = new Int16Array(n * n);
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) {
        const i = y * n + x;
        if (y < ridgeTop[x]) { kind[i] = 0; continue; }
        if (y < S[0][x]) { kind[i] = 1; dd[i] = y - ridgeTop[x]; continue; }
        let j = m - 1; while (j > 0 && y < S[j][x]) j--;
        const r = y - S[j][x];
        tj[i] = j;
        if (r === 0) kind[i] = 2;
        else if (r <= wh[j]) { kind[i] = 3; dd[i] = r - 1; }
        else { kind[i] = 4; dd[i] = r - wh[j] - 1; sp[i] = (j < m - 1 ? S[j + 1][x] : n + 4) - S[j][x] - wh[j] - 1; }
      }

      const fj = m - 1, speed = 0.42, period = 2.3, loop = n + 22;
      const fxAt = t => { const c = t / period, k = Math.floor(c), p = c - k, stp = k + smooth(p / 0.35); let x = x0 - dir * stp * speed * period; return (((x + 11) % loop) + loop) % loop - 11; };
      const Ly = K.layer(n);
      const taps = [], userSprouts = [], wakePts = [], birds = [];
      let tapSeq = 0;

      // Helper to draw the straw-hatted farmer into Ly
      const drawFarmer = (fx, fy, bend, hat, shirt, skin, pants, sproutR, lanternCol) => {
        const lit = -sunSide;
        const hipY = fy - 3, topY = Math.round(hipY - 4 + bend * 2), lean = Math.round(dir * bend * 3);
        for (const lx of [fx - 1, fx + 1]) { lp(Ly, lx, fy - 1, skin[1]); lp(Ly, lx, fy - 2, pants[1]); lp(Ly, lx, fy - 3, lx - fx === lit ? pants[2] : pants[1]); }
        for (let y = topY; y <= hipY; y++) {
          const k = (hipY - y) / Math.max(1, hipY - topY), cx = fx + Math.round(lean * k);
          for (let x = cx - 2; x <= cx + 2; x++) lp(Ly, x, y, (x - cx) * lit > 0 ? shirt[3] : (x - cx) * lit < -1 ? shirt[1] : shirt[2]);
        }
        const hx0 = fx + lean, headY = topY - 2;
        lrect(Ly, hx0 - 1 + (dir < 0 ? 0 : 1), headY, 2, 2, skin[2]); lp(Ly, hx0 + (dir < 0 ? 1 : -1), headY + 1, skin[1]);
        const sx = hx0 + dir, sy = topY + 1, hy = Math.round(sy + 1 + bend * (fy - sy - 1)), hxa = Math.round(sx + dir * (1 + bend * 2));
        line(g, sx, sy, hxa, hy, (x, y) => lp(Ly, x, y, y > sy + 1 ? skin[2] : shirt[2]));
        const bx = fx - dir * (bend > 0.5 ? 0 : 1) + dir * 2, by = hipY - 1;
        lrect(Ly, bx, by - 1, 2, 2, sproutR[2]); lp(Ly, bx + (dir < 0 ? 0 : 1), by - 2, sproutR[3]);
        const hcx = hx0 + (dir < 0 ? 0 : 1), brimY = headY;
        for (let r = 0; r < 4; r++) {
          const y = brimY - 3 + r, hw = [0, 2, 4, 5][r];
          for (let x = hcx - hw; x <= hcx + hw; x++) {
            const side = (x - hcx) * lit;
            lp(Ly, x, y, r === 3 ? (side > 1 ? hat[2] : hat[1]) : side > 0 || r === 0 ? hat[4] : side === 0 ? hat[3] : hat[2]);
          }
        }
        lp(Ly, hcx - 6, brimY, hat[1]); lp(Ly, hcx + 6, brimY, hat[1]);
        if (lanternCol) {
          const lx = fx - dir * 4, ly = topY - 2;
          line(g, fx - dir, topY + 1, lx, ly - 1, (x, y) => lp(Ly, x, y, hat[2]));
          lp(Ly, lx, ly, lanternCol[0]); lp(Ly, lx, ly + 1, lanternCol[1]);
          return { lx, ly: ly + 1 };
        }
        return null;
      };

      const processInput = (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n, ix = cl(Math.round(tx), 0, n - 1), iy = cl(Math.round(ty), 0, n - 1);
          tapSeq++;
          if (kind[iy * n + ix] === 4) {
            taps.push({ x: tx, y: ty, t0: t, big: 1 });
            if (userSprouts.length >= 16) userSprouts.shift();
            userSprouts.push({ x: ix, y: iy, t0: t });
          } else {
            taps.push({ x: tx, y: ty, t0: t, big: 0.7 });
            const sd = (tapSeq & 1) ? 1 : -1;
            birds.push({ x: tx, y: Math.min(ty, skyH + 6), vx: sd * (6 + K.hash(tapSeq, 3) * 4), vy: -1.5 - K.hash(tapSeq, 7) * 1.5, t0: t });
            birds.push({ x: tx - sd * 3, y: Math.min(ty + 2, skyH + 8), vx: sd * (5.5 + K.hash(tapSeq, 9) * 3.5), vy: -1.1, t0: t });
          }
        }
        if (g.input.down && g.input.inside) {
          const dx = g.input.x * n, dy = g.input.y * n;
          wakePts.push({ x: dx, y: dy, t0: t });
          if (wakePts.length > 14) wakePts.shift();
        }
        while (taps.length && t - taps[0].t0 > 3) taps.shift();
        while (wakePts.length && t - wakePts[0].t0 > 1.4) wakePts.shift();
        while (birds.length && t - birds[0].t0 > 6) birds.shift();
      };

      // ======================= LEGENDARY 0: TUNGSTEN TERRACES =======================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const alloyK = LR.pick(['Blued Gunmetal', 'Carbon Titanium', 'Tungsten Forge']);
        const armorK = LR.pick(['Bolted Plates', 'Vent Louvers', 'Reactor Ribs']);
        const skyK = LR.pick(['Searchlights', 'Foundry Sparks', 'Orbital Beacon']);
        T(g, 'Alloy', alloyK); T(g, 'Armor', armorK); T(g, 'Sky', skyK);
        const APALS = {
          'Blued Gunmetal': {
            sky: ramp(['#070b14', '#0e1626', '#18243a', '#263652']),
            steel: ramp(['#0c121e', '#1b2638', '#32445e', '#5c7290', '#a6bcd6']),
            tung: ramp(['#8e4810', '#d47c1c', '#ffb840', '#ffe48a', '#fff9dc']),
            seam: hx('#ff6e24'), pool: ramp(['#0a101c', '#142034', '#223450', '#3a5274']),
            ink: hx('#060912'),
          },
          'Carbon Titanium': {
            sky: ramp(['#080a16', '#12162a', '#1e2440', '#2e3658']),
            steel: ramp(['#0e101c', '#202436', '#3a4058', '#68708e', '#b6c0dc']),
            tung: ramp(['#226e8c', '#38a8cc', '#6ee4ff', '#c2f6ff', '#f2fdff']),
            seam: hx('#3ee6ff'), pool: ramp(['#0a0e1c', '#161e34', '#263250', '#445478']),
            ink: hx('#070812'),
          },
          'Tungsten Forge': {
            sky: ramp(['#100a12', '#20141e', '#36202c', '#52303c']),
            steel: ramp(['#141016', '#28222a', '#443c44', '#72666e', '#beb2b6']),
            tung: ramp(['#9c3810', '#de6218', '#ff9e2c', '#ffd670', '#fff6cc']),
            seam: hx('#ff4c1e'), pool: ramp(['#120c14', '#241822', '#3c2632', '#623c44']),
            ink: hx('#0b070e'),
          },
        };
        const A0 = APALS[alloyK];
        const base = new Uint32Array(n * n);
        const beamX0 = sunSide < 0 ? 6 : n - 7;
        const beamX1 = sunSide < 0 ? n - 12 : 12;
        const gantryX = sunSide < 0 ? n - 11 : 10;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, k = kind[i];
          if (k === 0) {
            const u = cl(y / Math.max(1, skyH), 0, 1);
            let col = A0.sky[cl(Math.floor(u * A0.sky.length), 0, A0.sky.length - 1)];
            // Horizon tungsten furnace band right above ridge
            if (y >= ridgeTop[x] - 2) col = mix(col, A0.tung[1], 0.32);
            base[i] = col;
          } else if (k === 1) {
            const r = dd[i];
            // Chamfered steel ridge bulkhead
            base[i] = r === 0 ? A0.tung[2] : r === 1 ? A0.steel[3] : (x % 6 === 0) ? A0.steel[0] : A0.steel[1];
          } else if (k === 2) {
            // Chamfered heavy gunmetal lip with bright tungsten rim highlight!
            const slabSeam = (x % 9 === 0);
            base[i] = slabSeam ? A0.steel[0] : ((x % 9 === 1 || x % 9 === 8) ? A0.tung[3] : A0.tung[2]);
          } else if (k === 3) {
            const r = dd[i], j = tj[i];
            // Heavy bolted armored retaining walls
            const seam = (x + j * 3) % 9 === 0;
            const rivet = ((x + j * 3) % 9 === 2 || (x + j * 3) % 9 === 7) && r === 0;
            if (seam) base[i] = A0.steel[0];
            else if (armorK === 'Vent Louvers' && r > 0 && ((x + j * 2) % 4 === 1)) base[i] = A0.seam;
            else if (armorK === 'Reactor Ribs' && ((x + j * 3) % 9 === 4)) base[i] = r === 0 ? A0.tung[3] : A0.seam;
            else if (rivet) base[i] = A0.steel[4];
            else base[i] = r === 0 ? A0.steel[3] : A0.steel[1];
          } else {
            const j = tj[i], r = dd[i], s = Math.max(1, sp[i]), u = cl(r / s, 0, 1);
            // Dark reflective gunmetal-coolant basin with brushed armor seam plates
            let col = A0.pool[cl(Math.floor((0.15 + u * 0.78) * A0.pool.length), 0, A0.pool.length - 1)];
            const panelX = (x + j * 4) % 10;
            if (panelX === 0) col = A0.steel[0];
            else if (panelX === 1) col = mix(col, A0.steel[4], 0.35);
            else if (r === 0) col = mix(col, A0.steel[0], 0.55); // under-lip shadow
            else if (r === s - 1) col = mix(col, A0.tung[2], 0.38); // rim bounce light
            // Specular metallic reflection band aligned with key light
            const specX = Math.round(n * (sunSide < 0 ? 0.32 : 0.68) + Math.sin(j * 1.4) * 5);
            const ds = Math.abs(x - specX);
            if (ds < 5 && panelX !== 0) col = mix(col, A0.tung[2], (1 - ds / 5) * (0.48 - u * 0.14));
            if (armorK === 'Reactor Ribs' && panelX === 5 && r > 0 && r < s - 1) col = mix(col, A0.seam, 0.35);
            base[i] = col;
          }
        }
        // Distant heavy steel orbital gantry / beacon tower on the ridge
        if (skyK === 'Orbital Beacon') {
          const gy0 = ridgeTop[gantryX];
          for (let y = Math.max(1, gy0 - 7); y <= gy0; y++) {
            pset(base, n, gantryX, y, A0.steel[2]);
            if (y > gy0 - 5) pset(base, n, gantryX + 1, y, A0.steel[3]);
            if (y === gy0 - 4) { pset(base, n, gantryX - 2, y, A0.steel[3]); pset(base, n, gantryX - 1, y, A0.steel[2]); pset(base, n, gantryX + 2, y, A0.steel[3]); }
          }
        }
        // Chamfered corner steel frame brackets (subtle armored viewport corners)
        for (const [cx, cy, dx, dy] of [[0, 0, 1, 1], [n - 1, 0, -1, 1], [0, n - 1, 1, -1], [n - 1, n - 1, -1, -1]]) {
          for (let q = 0; q < 5; q++) { base[cy * n + cx + dx * q] = A0.steel[3]; base[(cy + dy * q) * n + cx] = A0.steel[3]; }
          base[(cy + dy) * n + cx + dx] = A0.tung[3];
        }
        const sparks = [];
        for (let k = 0; k < 16; k++) sparks.push({ x: LR.range(2, n - 3), y: LR.range(1, n - 4), vx: (sunSide < 0 ? 1 : -1) * LR.range(2.2, 5.5), vy: LR.range(-3.2, -1.2), p: LR.range(0, TAU) });
        const hatM = [A0.steel[0], A0.steel[2], A0.steel[3], A0.tung[2], A0.tung[4]];
        const shirtM = [A0.steel[0], A0.steel[1], A0.steel[2], A0.steel[4]];
        const skinM = [A0.steel[0], A0.tung[1], A0.tung[3], A0.tung[4]];
        const pantsM = [A0.steel[0], A0.steel[1], A0.steel[2], A0.steel[3]];
        const pylonR = [A0.steel[1], A0.tung[1], A0.tung[2], A0.tung[4]];

        return (t) => {
          processInput(t);
          d.set(base);
          // Sky FX: sweeping tungsten searchlights, foundry sparks, or orbital beacon pulse
          if (skyK === 'Searchlights') {
            const ang0 = Math.sin(t * 0.85) * 0.55;
            const ang1 = Math.cos(t * 0.65 + 1.2) * 0.5;
            for (let y = 0; y < skyH + 2; y++) {
              const bx0 = beamX0 + (skyH - y) * (sunSide < 0 ? 0.55 + ang0 : -0.55 + ang0);
              const bx1 = beamX1 + (skyH - y) * (sunSide < 0 ? -0.45 + ang1 : 0.45 + ang1);
              for (let x = 0; x < n; x++) {
                if (kind[y * n + x] !== 0) continue;
                const d0 = Math.abs(x - bx0), d1 = Math.abs(x - bx1);
                if (d0 < 3.4) padd(d, n, x, y, A0.tung[2], (1 - d0 / 3.4) * 0.48);
                if (d1 < 2.6) padd(d, n, x, y, A0.steel[4], (1 - d1 / 2.6) * 0.35);
              }
            }
            // Mirror sweeping searchlight sheen in the coolant basins
            const rx = Math.round(cl(beamX0 + skyH * (sunSide < 0 ? 0.55 + ang0 : -0.55 + ang0), 2, n - 3));
            for (let j = 0; j < m; j++) {
              const ry = S[j][rx] + wh[j] + 2;
              if (ry < n - 1 && kind[ry * n + rx] === 4) {
                padd(d, n, rx, ry, A0.tung[3], 0.55); padd(d, n, rx - 1, ry, A0.tung[2], 0.35); padd(d, n, rx + 1, ry, A0.tung[2], 0.35);
              }
            }
          } else if (skyK === 'Orbital Beacon') {
            const gy0 = ridgeTop[gantryX], pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
            padd(d, n, gantryX, Math.max(1, gy0 - 7), A0.tung[4], 0.5 + pulse * 0.5);
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              const dist = Math.hypot(ox, oy);
              if (dist <= 2.4) padd(d, n, gantryX + ox, Math.max(1, gy0 - 7) + oy, A0.seam, (1 - dist / 2.5) * 0.55 * pulse);
            }
            // Vertical laser glint reflected in basins below beacon
            for (let y = S[0][gantryX] + 1; y < n - 1; y++) {
              if (kind[y * n + gantryX] === 4 && ((y + Math.floor(t * 4)) & 1)) padd(d, n, gantryX, y, A0.seam, 0.38 * pulse);
            }
          }
          // Razor-sharp sliding tungsten glint across chamfered terrace lips
          const glintX = Math.floor((t * 18) % n);
          for (let j = 0; j < m; j++) {
            const gx = (glintX + j * 9) % n, gy = S[j][gx];
            if (gy > 0 && gy < n - 1) {
              pset(d, n, gx, gy, A0.tung[4]);
              if (gx + 1 < n) pset(d, n, gx + 1, gy, A0.tung[3]);
              if (gx > 0) pset(d, n, gx - 1, gy, A0.tung[3]);
            }
          }
          // Pulsing armor vent/reactor seams on retaining walls
          if (armorK !== 'Bolted Plates') {
            const glowK = 0.3 + 0.4 * Math.sin(t * 3.8);
            for (let j = 0; j < m; j++) {
              for (let x = 2; x < n - 2; x += 6) {
                const vy = S[j][x] + 1;
                if (vy < n - 1 && kind[vy * n + x] === 3) padd(d, n, x, vy, A0.tung[3], glowK);
              }
            }
          }
          // Interactive tungsten shockwave rings, wakes, and planted beacon-pylons
          for (const rg of taps) {
            const a = t - rg.t0, rad = 1.4 + a * 5.2, life = 1 - a / 3; if (life <= 0) continue;
            for (let y = Math.floor(rg.y - rad * 0.5 - 1); y <= rg.y + rad * 0.5 + 1; y++)
              for (let x = Math.floor(rg.x - rad - 1); x <= rg.x + rad + 1; x++) {
                if (x <= 0 || y <= 0 || x >= n - 1 || y >= n - 1 || kind[y * n + x] !== 4) continue;
                const q = Math.hypot((x + 0.5 - rg.x) / rad, (y + 0.5 - rg.y) / (rad * 0.45));
                if (Math.abs(q - 1) < 0.22) padd(d, n, x, y, A0.tung[3], 0.85 * life);
              }
          }
          for (const wk of wakePts) {
            const life = 1 - (t - wk.t0) / 1.4;
            if (life > 0) {
              padd(d, n, wk.x, wk.y, A0.tung[4], 0.85 * life);
              padd(d, n, wk.x - 1, wk.y, A0.seam, 0.55 * life);
              padd(d, n, wk.x + 1, wk.y, A0.tung[2], 0.55 * life);
            }
          }
          for (const us of userSprouts) {
            if (us.y > 2 && us.y < n - 1) {
              pset(d, n, us.x, us.y, A0.steel[3]); pset(d, n, us.x, us.y - 1, A0.tung[2]); pset(d, n, us.x, us.y - 2, A0.tung[4]);
            }
          }
          // Armored mecha-farmer with blazing tungsten visor & shoulder rim-light
          const c = t / period, phC = c - Math.floor(c), bend = phC < 0.45 ? 0 : phC < 0.55 ? (phC - 0.45) / 0.1 : phC < 0.88 ? 1 : 1 - (phC - 0.88) / 0.12;
          const fx = Math.round(fxAt(t)), fxc = cl(fx, 0, n - 1), fy = Math.min(n - 3, S[fj][fxc] + wh[fj] + 9);
          Ly.d.fill(0);
          const lPos = drawFarmer(fx, fy, bend, hatM, shirtM, skinM, pantsM, pylonR, [A0.seam, A0.tung[4]]);
          // Metallic reflection of mecha-farmer in coolant basin
          for (let y = 0; y < fy; y++) for (let x = 0; x < n; x++) {
            const c0 = Ly.d[y * n + x]; if (!c0) continue;
            const ry = 2 * fy - y - 1; if (ry >= n) continue;
            const rx = x + Math.round(Math.sin(ry * 1.5 + t * 3.2) * 0.5);
            if (rx >= 0 && rx < n && kind[ry * n + rx] === 4) d[ry * n + rx] = mix(d[ry * n + rx], c0, 0.36);
          }
          K.commit(g, Ly, A0.ink);
          if (lPos) {
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              const dist = Math.hypot(ox, oy); if (dist <= 2.4) padd(d, n, lPos.lx + ox, lPos.ly + oy, A0.tung[2], (1 - dist / 2.6) * 0.52);
            }
          }
          // Foundry welding sparks & recon micro-drones
          const nSp = skyK === 'Foundry Sparks' ? sparks.length : 6;
          for (let k = 0; k < nSp; k++) {
            const spk = sparks[k];
            const sx = (((spk.x + t * spk.vx) % (n - 2)) + (n - 2)) % (n - 2) + 1;
            const sy = (((spk.y + t * spk.vy) % (n - 2)) + (n - 2)) % (n - 2) + 1;
            const br = 0.55 + 0.45 * Math.sin(t * 7 + spk.p);
            padd(d, n, sx, sy, k & 1 ? A0.tung[4] : A0.seam, br);
          }
          for (const b of birds) {
            const a = t - b.t0, bx = b.x + b.vx * a, by = b.y + b.vy * a;
            pset(d, n, bx, by, A0.steel[4]); pset(d, n, bx + (b.vx > 0 ? 1 : -1), by, A0.tung[4]);
            padd(d, n, bx - (b.vx > 0 ? 1 : -1), by, A0.seam, 0.8);
          }
        };
      }

      // ======================= LEGENDARY 1: STARLIGHT MIRROR =======================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const nebK = LR.pick(['Aurora Violet', 'Solar Amber', 'Ice Comet']);
        const skyK = LR.pick(['Aurora Ribbon', 'Ringed Moon', 'Meteor Shower']);
        const lantK = LR.pick(['Floating', 'Bund Lamps', 'Spirit Wisps']);
        T(g, 'Nebula', nebK); T(g, 'Cosmos', skyK); T(g, 'Lights', lantK);
        const NEBS = {
          'Aurora Violet': { sky: ramp(['#070a1c', '#0e1432', '#1a204c', '#2c2c68', '#463c82']), glowA: hx('#46e0d8'), glowB: hx('#c864e8'), lip: hx('#4c5c94'), wall: ramp(['#0c1228', '#162040', '#24345c']), lant: ramp(['#ff9e42', '#ffd278', '#fff4cc']) },
          'Solar Amber': { sky: ramp(['#0c081a', '#1a1030', '#301a44', '#502854', '#783c5c']), glowA: hx('#ff9c54'), glowB: hx('#f05e98'), lip: hx('#7c5a74'), wall: ramp(['#140c22', '#261838', '#3e2850']), lant: ramp(['#ff8444', '#ffc668', '#fff0c4']) },
          'Ice Comet': { sky: ramp(['#060e1e', '#0c1c36', '#143054', '#204a74', '#346c98']), glowA: hx('#66ecff'), glowB: hx('#82a8ff'), lip: hx('#5888b0'), wall: ramp(['#0a182c', '#122844', '#204064']), lant: ramp(['#78e4ff', '#c2f4ff', '#f4fcff']) },
        };
        const N0 = NEBS[nebK];
        const ink = hx('#080b18');
        const base = new Uint32Array(n * n), ysi = new Int16Array(n * n);
        const stars = [];
        for (let k = 0; k < 28; k++) stars.push({ x: LR.int(1, n - 2), y: LR.int(0, Math.max(2, skyH - 1)), b: LR.range(0.5, 1), p: LR.range(0, TAU) });
        const moonX = LR.int(10, n - 11), moonY = Math.max(3, skyH - 4);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, k = kind[i];
          ysi[i] = -1;
          if (k === 0) {
            base[i] = N0.sky[cl(Math.floor(y / Math.max(1, skyH) * N0.sky.length), 0, N0.sky.length - 1)];
            ysi[i] = y;
          } else if (k === 1) {
            base[i] = dd[i] === 0 ? N0.lip : N0.wall[0];
          } else if (k === 2) {
            base[i] = K.hash(x, y, 5) < 0.35 ? N0.lip : N0.wall[2];
          } else if (k === 3) {
            base[i] = N0.wall[dd[i] === 0 ? 1 : 0];
          } else {
            const r = dd[i], kk = cl(r / 16, 0, 1);
            const ys = Math.round((1 - kk * 0.7) * Math.max(1, skyH - 1));
            ysi[i] = cl(ys, 0, skyH);
            base[i] = mix(N0.sky[cl(Math.floor(ys / Math.max(1, skyH) * N0.sky.length), 0, N0.sky.length - 1)], N0.wall[0], 0.18 + 0.15 * kk);
          }
        }
        // Precompute sky-row aurora/star/moon lookup buffer per frame (skyH+1 by n)
        const skyBuf = new Uint32Array((skyH + 2) * n);
        const lanterns = [];
        for (let k = 0; k < 9; k++) lanterns.push({ x: LR.range(3, n - 4), y: LR.range(skyH + 2, n - 6), v: LR.range(1.2, 2.5), p: LR.range(0, TAU), j: k % m });
        const meteors = [];
        for (let k = 0; k < 4; k++) meteors.push({ x0: LR.range(8, n - 4), y0: LR.range(0, 3), tOff: k * 2.1, p: LR.range(0, TAU) });

        const shirtR = ramp(['#141c38', '#22325c', '#364e84', '#5876b0']);
        const hatR = ramp(['#323c62', '#526290', '#7e90be', '#b0c2e6', '#e0ecff']);
        const skinR = ramp(['#241c2c', '#483446', '#6c5064', '#947488']);
        const sproutR = ramp(['#1a4252', '#2c6c7c', '#4ca6b4', '#8ce0e8']);

        return (t) => {
          processInput(t);
          // Render dynamic sky strip (skyH + 1 rows) once, then mirror into EVERY terrace pool!
          for (let y = 0; y <= skyH; y++) {
            const sc = N0.sky[cl(Math.floor(y / Math.max(1, skyH) * N0.sky.length), 0, N0.sky.length - 1)];
            for (let x = 0; x < n; x++) {
              let col = sc;
              if (skyK === 'Aurora Ribbon') {
                const ay = skyH * 0.45 + Math.sin(x * 0.14 + t * 0.7) * 2.2 + Math.cos(x * 0.07 - t * 0.4) * 1.1;
                const dA = Math.abs(y - ay);
                if (dA < 2.6) {
                  const gK = (1 - dA / 2.6) * (0.55 + 0.35 * Math.sin(x * 0.25 - t * 1.4));
                  col = addPk(col, ((x + Math.floor(t * 3)) % 12 < 6) ? N0.glowA : N0.glowB, gK * 0.75);
                }
              } else if (skyK === 'Ringed Moon') {
                const dist = Math.hypot(x - moonX, y - moonY);
                if (dist < 2.6) col = mix(N0.lant[2], N0.glowA, 0.25);
                else if (dist < 4.5) col = addPk(col, N0.glowA, (1 - dist / 4.5) * 0.55);
                const rx = (x - moonX) * 0.42, ry = (y - moonY) + (x - moonX) * 0.25;
                if (Math.abs(ry) < 0.75 && Math.abs(rx) > 1.0 && Math.abs(rx) < 2.6) col = mix(col, N0.lant[1], 0.75);
              }
              skyBuf[y * n + x] = col;
            }
          }
          for (const st of stars) {
            const tw = 0.45 + 0.55 * Math.sin(t * 3.1 + st.p);
            if (st.y <= skyH) skyBuf[st.y * n + st.x] = addPk(skyBuf[st.y * n + st.x], N0.lant[2], tw * st.b);
          }
          if (skyK === 'Meteor Shower' || birds.length) {
            for (const mt of meteors) {
              const s = ((t + mt.tOff) % 4.5);
              if (s < 0.9) {
                const mx = mt.x0 - s * 16, my = mt.y0 + s * 6;
                for (let q = 0; q < 5; q++) {
                  const px = Math.round(mx + q * 1.4), py = Math.round(my - q * 0.5);
                  if (px >= 0 && px < n && py >= 0 && py <= skyH) skyBuf[py * n + px] = addPk(skyBuf[py * n + px], N0.glowA, 0.9 - q * 0.17);
                }
              }
            }
          }
          // Composite frame from base + mirrored skyBuf (subtle water ripple attenuation)
          for (let i = 0; i < n * n; i++) {
            const yi = ysi[i];
            if (yi >= 0) {
              const sc = skyBuf[yi * n + (i % n)];
              const y = (i / n) | 0;
              d[i] = kind[i] === 0 ? sc : mix(sc, N0.wall[0], (y & 1) ? 0.3 : 0.16);
            } else d[i] = base[i];
          }
          // Glowing lanterns / bund lamps / spirit wisps + reflections
          for (const ln of lanterns) {
            let lx, ly;
            if (lantK === 'Floating') {
              lx = Math.round(ln.x + Math.sin(t * 0.9 + ln.p) * 2);
              ly = Math.round((((ln.y - t * ln.v) % (n - 6)) + (n - 6)) % (n - 6) + 2);
            } else if (lantK === 'Bund Lamps') {
              lx = Math.round(ln.x); ly = S[ln.j][cl(lx, 0, n - 1)] - 1;
            } else {
              lx = Math.round(ln.x + Math.sin(t * 1.8 + ln.p) * 4);
              ly = Math.round(S[ln.j][cl(lx, 0, n - 1)] + wh[ln.j] + 2 + Math.cos(t * 2.1 + ln.p) * 1.5);
            }
            const col = lantK === 'Spirit Wisps' ? N0.glowA : N0.lant[1];
            padd(d, n, lx, ly, N0.lant[2], 0.95);
            for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) padd(d, n, lx + ox, ly + oy, col, 0.45);
            // Water reflection below bund lamps / floating lanterns
            const ry = ly + 3;
            if (ry < n && lx >= 0 && lx < n && kind[ry * n + lx] === 4) padd(d, n, lx, ry, col, 0.55);
          }
          // Interactive stardust ripples, wakes & glowing sprouts
          for (const rg of taps) {
            const a = t - rg.t0, rad = 1.2 + a * 4.5, life = 1 - a / 3; if (life <= 0) continue;
            for (let y = Math.floor(rg.y - rad * 0.5 - 1); y <= rg.y + rad * 0.5 + 1; y++)
              for (let x = Math.floor(rg.x - rad - 1); x <= rg.x + rad + 1; x++) {
                if (x < 0 || y < 0 || x >= n || y >= n || kind[y * n + x] !== 4) continue;
                const q = Math.hypot((x + 0.5 - rg.x) / rad, (y + 0.5 - rg.y) / (rad * 0.45));
                if (Math.abs(q - 1) < 0.22) padd(d, n, x, y, N0.glowA, 0.65 * life);
              }
          }
          for (const wk of wakePts) {
            const life = 1 - (t - wk.t0) / 1.4;
            if (life > 0) { padd(d, n, wk.x, wk.y, N0.glowB, 0.7 * life); padd(d, n, wk.x + 1, wk.y, N0.glowA, 0.45 * life); }
          }
          for (const us of userSprouts) {
            padd(d, n, us.x, us.y, N0.glowA, 0.6); padd(d, n, us.x, us.y - 1, N0.lant[2], 0.85);
          }
          // Farmer wading with glowing bamboo pole lantern
          const c = t / period, phC = c - Math.floor(c), bend = phC < 0.45 ? 0 : phC < 0.55 ? (phC - 0.45) / 0.1 : phC < 0.88 ? 1 : 1 - (phC - 0.88) / 0.12;
          const fx = Math.round(fxAt(t)), fxc = cl(fx, 0, n - 1), fy = Math.min(n - 3, S[fj][fxc] + wh[fj] + 9);
          Ly.d.fill(0);
          const lPos = drawFarmer(fx, fy, bend, hatR, shirtR, skinR, N0.wall, sproutR, [N0.lant[1], N0.lant[2]]);
          // Mirror farmer in starlit water
          for (let y = 0; y < fy; y++) for (let x = 0; x < n; x++) {
            const c0 = Ly.d[y * n + x]; if (!c0) continue;
            const ry = 2 * fy - y - 1; if (ry >= n) continue;
            const rx = x + Math.round(Math.sin(ry * 1.7 + t * 3) * 0.6);
            if (rx >= 0 && rx < n && kind[ry * n + rx] === 4) d[ry * n + rx] = mix(d[ry * n + rx], c0, 0.45);
          }
          K.commit(g, Ly, ink);
          if (lPos) {
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              const dist = Math.hypot(ox, oy); if (dist <= 2.4) padd(d, n, lPos.lx + ox, lPos.ly + oy, N0.lant[0], (1 - dist / 2.6) * 0.55);
            }
          }
        };
      }

      // ======================= LEGENDARY 2: NANO-HEX CASCADE =======================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const latK = LR.pick(['Hyper Cyan', 'Bio Plasma', 'Solar Matrix']);
        const pulseK = LR.pick(['Wave Cascade', 'Cell Assembly', 'Radial Surge']);
        const skyK = LR.pick(['Orbital Ring', 'Hex Monoliths', 'Data Aurora']);
        T(g, 'Lattice', latK); T(g, 'Pulse', pulseK); T(g, 'Skyline', skyK);
        const LPALS = {
          'Hyper Cyan': {
            sky: ramp(['#06091a', '#0c1432', '#16244e', '#243a70']),
            cell: ramp(['#081022', '#101d38', '#1a2e52', '#264270']),
            seam: ramp(['#146688', '#22b8e0', '#58f2ff', '#d4ffff']),
            accent: hx('#d464ff'), wall: ramp(['#0a1228', '#142448', '#223c70']), ink: hx('#050814'),
          },
          'Bio Plasma': {
            sky: ramp(['#050d18', '#0a1c2e', '#123048', '#1e4a64']),
            cell: ramp(['#07141c', '#0e2430', '#183846', '#245060']),
            seam: ramp(['#126e68', '#20b89e', '#4cf4cc', '#d4fff4']),
            accent: hx('#ffbc42'), wall: ramp(['#081820', '#122c38', '#1e4858']), ink: hx('#040c12'),
          },
          'Solar Matrix': {
            sky: ramp(['#0b081a', '#181234', '#2a1e52', '#422e72']),
            cell: ramp(['#100c20', '#1e1638', '#302454', '#463674']),
            seam: ramp(['#965412', '#d88c1e', '#ffc844', '#fff6b8']),
            accent: hx('#4ce8ff'), wall: ramp(['#120e24', '#221a40', '#382c64']), ink: hx('#080612'),
          },
        };
        const H0 = LPALS[latK];
        // Precompute exact geometric Voronoi hexagonal lattice across 50x50 grid once in make()!
        const base = new Uint32Array(n * n);
        const hexEdge = new Uint8Array(n * n), hexId = new Uint8Array(n * n), hexDist = new Float32Array(n * n);
        const hsx = 6.4, hsy = 5.5;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, k = kind[i];
          const gy = Math.round(y / hsy), gx = Math.round((x - (gy & 1) * hsx * 0.5) / hsx);
          let d1 = 1e9, d2 = 1e9, cid = 0;
          for (let ry = gy - 1; ry <= gy + 1; ry++) for (let rx = gx - 1; rx <= gx + 1; rx++) {
            const cx = rx * hsx + (ry & 1) * hsx * 0.5, cy = ry * hsy;
            const dd0 = Math.hypot(x - cx, y - cy);
            if (dd0 < d1) { d2 = d1; d1 = dd0; cid = ((ry * 13 + rx * 29) & 63); }
            else if (dd0 < d2) d2 = dd0;
          }
          const isEdge = (d2 - d1) < 1.08 ? 1 : 0;
          hexEdge[i] = isEdge; hexId[i] = cid; hexDist[i] = Math.hypot(x - n * 0.5, y - n * 0.55);
          if (k === 0) {
            const u = cl(y / Math.max(1, skyH), 0, 1);
            let col = H0.sky[cl(Math.floor(u * H0.sky.length), 0, H0.sky.length - 1)];
            if (isEdge && K.hash(cid, 3, 19) < 0.35) col = mix(col, H0.seam[1], 0.28);
            base[i] = col;
          } else if (k === 1) {
            base[i] = dd[i] === 0 ? H0.seam[2] : H0.wall[dd[i] === 1 ? 1 : 0];
          } else if (k === 2) {
            // Glowing nano-conduit rail along every terrace lip
            base[i] = (x % 6 === 0) ? H0.seam[3] : H0.seam[2];
          } else if (k === 3) {
            const r = dd[i];
            base[i] = (x % 5 === 0) ? H0.seam[1] : H0.wall[r === 0 ? 2 : 0];
          } else {
            // Hex-lattice terrace basin: dark ceramic hex-cells + luminous energy seams!
            const shade = (cid % 3) + (tj[i] === m - 1 ? 1 : 0);
            base[i] = isEdge ? H0.seam[0] : H0.cell[cl(shade, 0, H0.cell.length - 1)];
          }
        }
        // Sky feature: Orbital Ring or floating Hex Monoliths
        if (skyK === 'Orbital Ring') {
          const rx0 = n * (sunSide < 0 ? 0.65 : 0.35), ry0 = skyH + 14;
          for (let y = 0; y < skyH + 2; y++) for (let x = 0; x < n; x++) {
            if (kind[y * n + x] !== 0) continue;
            const q = Math.hypot((x - rx0) * 0.52, y - ry0);
            if (Math.abs(q - 16.5) < 0.85) base[y * n + x] = H0.seam[3];
            else if (Math.abs(q - 18.2) < 0.65) base[y * n + x] = H0.accent;
          }
        } else if (skyK === 'Hex Monoliths') {
          for (const [mx, mh] of [[9, 7], [24, 9], [39, 6]]) {
            const baseM = Math.max(4, ridgeTop[mx] - 1);
            for (let y = Math.max(1, baseM - mh); y < baseM; y++) {
              pset(base, n, mx, y, H0.wall[2]); pset(base, n, mx + 1, y, H0.wall[1]);
              if (y === Math.max(1, baseM - mh)) pset(base, n, mx, y, H0.seam[3]);
              else if (y % 2 === 0) pset(base, n, mx, y, H0.seam[1]);
            }
          }
        }
        // Precompute floating self-assembling nano-hex cells for Cell Assembly mode
        const assemblers = [];
        for (let k = 0; k < 6; k++) assemblers.push({ x: LR.int(6, n - 7), j: k % m, p: LR.range(0, TAU), spd: LR.range(0.6, 1.1) });
        const hxIdxA = [], hxYA = [], hxIdA = [], hxDistA = [], hxColA = [];
        for (let i = 0; i < n * n; i++) {
          if (kind[i] === 4 && hexEdge[i]) {
            hxIdxA.push(i); hxYA.push((i / n) | 0); hxIdA.push(hexId[i]); hxDistA.push(hexDist[i]);
            hxColA.push((hexId[i] % 5 === 0) ? H0.accent : H0.seam[2]);
          }
        }
        const hxIdx = new Uint16Array(hxIdxA), hxY = new Int16Array(hxYA), hxId = new Uint8Array(hxIdA), hxDist = new Float32Array(hxDistA), hxCol = new Uint32Array(hxColA);
        const hatH = [H0.wall[0], H0.wall[2], H0.seam[1], H0.seam[2], H0.seam[3]];
        const shirtH = [H0.wall[0], H0.wall[1], H0.seam[0], H0.seam[2]];
        const skinH = [H0.wall[0], H0.seam[1], H0.seam[2], H0.seam[3]];
        const nodeR = [H0.seam[0], H0.seam[1], H0.seam[2], H0.seam[3]];

        return (t) => {
          processInput(t);
          d.set(base);
          // Data Aurora vertical energy streams in sky
          if (skyK === 'Data Aurora') {
            for (let k = 0; k < 7; k++) {
              const ax = Math.floor(((k * 7 + 3) % (n - 2)) + 1);
              const ph = (t * 8 + k * 2.3) % (skyH + 3);
              for (let y = 0; y < skyH; y++) {
                if (kind[y * n + ax] !== 0) continue;
                const dP = Math.abs(y - ph);
                if (dP < 2.5) padd(d, n, ax, y, (k & 1) ? H0.seam[2] : H0.accent, (1 - dP / 2.5) * 0.75);
              }
            }
          }
          // Live glowing hex-lattice energy pulse across terrace pools!
          const wavePos = (t * 14) % (n + 14) - 7;
          const radPos = (t * 15) % 36;
          if (pulseK === 'Wave Cascade') {
            for (let k = 0; k < hxIdx.length; k++) {
              const dw = Math.abs(hxY[k] - wavePos);
              if (dw < 6.5) {
                const gl = (1 - dw / 6.5) * 0.95;
                if (gl > 0.05) { const i = hxIdx[k]; d[i] = addPk(d[i], hxCol[k], gl); }
              }
            }
          } else if (pulseK === 'Radial Surge') {
            for (let k = 0; k < hxIdx.length; k++) {
              const dr = Math.abs(hxDist[k] - radPos);
              if (dr < 4.5) {
                const gl = (1 - dr / 4.5) * 0.95;
                if (gl > 0.05) { const i = hxIdx[k]; d[i] = addPk(d[i], hxCol[k], gl); }
              }
            }
          } else {
            const t34 = t * 3.4;
            for (let k = 0; k < hxIdx.length; k++) {
              const s = Math.sin(t34 + hxId[k] * 0.9);
              if (s > 0.35) {
                const gl = (s - 0.35) * 1.35;
                if (gl > 0.05) { const i = hxIdx[k]; d[i] = addPk(d[i], hxCol[k], gl); }
              }
            }
          }
          // Self-assembling hovering nano-hex tiles locking down into terraces
          if (pulseK === 'Cell Assembly') {
            for (const a of assemblers) {
              const cyc = (t * a.spd + a.p) % 2.4;
              const lift = cyc < 1.2 ? Math.sin(Math.PI * cyc / 1.2) * 5 : 0;
              const ty = Math.min(n - 3, S[a.j][a.x] + wh[a.j] + 3);
              const hy = Math.round(ty - lift);
              if (lift > 0.4) {
                padd(d, n, a.x, ty, H0.seam[2], 0.5);
                pset(d, n, a.x, hy, H0.seam[3]); pset(d, n, a.x - 1, hy, H0.seam[2]); pset(d, n, a.x + 1, hy, H0.seam[2]);
                pset(d, n, a.x, hy - 1, H0.accent);
              } else {
                padd(d, n, a.x, ty, H0.seam[3], 0.85);
              }
            }
          }
          // Traveling conduit pulse nodes along terrace lips
          const px0 = Math.floor((t * 16) % n);
          for (let j = 0; j < m; j++) {
            const lx = (px0 + j * 13) % n, ly = S[j][lx];
            if (ly > 0 && ly < n - 1) { padd(d, n, lx, ly, H0.seam[3], 0.95); padd(d, n, (lx + 1) % n, ly, H0.accent, 0.7); }
          }
          // Interactive hexagonal shockwaves, plasma drag trail & planted nano-nodes
          for (const rg of taps) {
            const a = t - rg.t0, rad = 1.2 + a * 5.6, life = 1 - a / 3; if (life <= 0) continue;
            for (let y = Math.floor(rg.y - rad * 0.7 - 1); y <= rg.y + rad * 0.7 + 1; y++)
              for (let x = Math.floor(rg.x - rad - 1); x <= rg.x + rad + 1; x++) {
                if (x <= 0 || y <= 0 || x >= n - 1 || y >= n - 1 || kind[y * n + x] !== 4) continue;
                const q = Math.hypot((x + 0.5 - rg.x) / rad, (y + 0.5 - rg.y) / (rad * 0.55));
                if (Math.abs(q - 1) < 0.25) padd(d, n, x, y, hexEdge[y * n + x] ? H0.seam[3] : H0.accent, 0.9 * life);
              }
          }
          for (const wk of wakePts) {
            const life = 1 - (t - wk.t0) / 1.4;
            if (life > 0) {
              padd(d, n, wk.x, wk.y, H0.seam[3], 0.95 * life);
              for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) padd(d, n, wk.x + ox, wk.y + oy, H0.accent, 0.45 * life);
            }
          }
          for (const us of userSprouts) {
            if (us.y > 2 && us.y < n - 1) { pset(d, n, us.x, us.y, H0.seam[1]); pset(d, n, us.x, us.y - 1, H0.seam[3]); pset(d, n, us.x, us.y - 2, H0.accent); }
          }
          // Sleek futuristic exo-droid planter
          const c = t / period, phC = c - Math.floor(c), bend = phC < 0.45 ? 0 : phC < 0.55 ? (phC - 0.45) / 0.1 : phC < 0.88 ? 1 : 1 - (phC - 0.88) / 0.12;
          const fx = Math.round(fxAt(t)), fxc = cl(fx, 0, n - 1), fy = Math.min(n - 3, S[fj][fxc] + wh[fj] + 9);
          Ly.d.fill(0);
          const lPos = drawFarmer(fx, fy, bend, hatH, shirtH, skinH, H0.wall, nodeR, [H0.accent, H0.seam[3]]);
          K.commit(g, Ly, H0.ink);
          if (lPos) {
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              const dist = Math.hypot(ox, oy); if (dist <= 2.3) padd(d, n, lPos.lx + ox, lPos.ly + oy, H0.seam[2], (1 - dist / 2.5) * 0.55);
            }
          }
          for (const b of birds) {
            const a = t - b.t0, bx = b.x + b.vx * a, by = b.y + b.vy * a;
            pset(d, n, bx, by, H0.seam[3]); pset(d, n, bx - (b.vx > 0 ? 1 : -1), by, H0.accent);
          }
        };
      }

      // ======================= STANDARD RICE TERRACES =======================
      const rf = rareOf(g, 'Rice Terraces', 'Golden Koi', 'Crane Pair');
      const E = extraOf(g, 'Rice Terraces');
      const skyDetK = g.home ? 'Clear' : wpick(E, [['Clear', 22], ['Sunbeams', 22], ['Migrating Geese', 20], ['Paper Kites', 18], ['Rainbow Arc', 18]]);
      const edgeDetK = g.home ? 'Bamboo Grove' : wpick(E, [['Bamboo Grove', 22], ['Stone Lantern', 20], ['Lotus Pads', 22], ['Scarecrow', 18], ['Water Wheel', 18]]);
      T(g, 'Light', lightK); T(g, 'Season', seasonK); T(g, 'Terrace', shapeK); T(g, 'Company', compK);
      T(g, 'Sky', skyDetK); T(g, 'Bank', edgeDetK); T(g, 'Rare Find', rf.label);
      const L = RICE_LIGHT[lightK];
      const sky = L.sky;
      const grass = under(seasonK === 'Harvest' ? HARVEST_PADDY : PADDY, L);
      const earth = under(EARTH, L);
      const sprout = under(seasonK === 'Harvest' ? GOLDEN_EAR : SPROUT, L);
      const hat = under(STRAW, L);
      const shirt = under(SHIRTS[shirtK], L);
      const skin = under(SKIN[skinK], L);
      const pants = under(PANTS, L);
      const ink = mix(L.amb, hx('#0e0c16'), 0.62), deep = L.deep;
      const ridge = under(FOREST, L).map(c => mix(c, sky[3], 0.42));
      const wood = under(WOOD, L);

      const cloudAt = (x, y, t) => {
        for (const c of clouds) {
          const cx = ((c.x + t * 0.35) % (n + 24) + n + 24) % (n + 24) - 12, nx = (x + 0.5 - cx) / c.w, ny = (y + 0.5 - c.y) / c.h;
          const q = nx * nx + ny * ny; if (q < 1) return y + 0.5 > c.y + c.h * 0.3 ? 0 : q < 0.45 && nx * sunSide > -0.2 ? 2 : 1;
        }
        return -1;
      };
      const skyCol = y => sky[cl(Math.floor(y / skyH * sky.length), 0, sky.length - 1)];
      const wallCol = (x, j, r) => r === 0 ? grass[2] : K.hash(x, r, j) < 0.3 ? grass[1] : earth[r === wh[j] - 1 ? 1 : 2];
      const tall = (seasonK === 'Sprouting' || seasonK === 'Harvest') ? 1 : 0;

      const banks = [];
      const nb = Math.round(L.mistK * nbRaw);
      for (let k = 0; k < nb; k++) {
        const bs = bankSeeds[k];
        banks.push({ x: bs.x, y: (k === 0 ? ridgeTop[bs.xs | 0] + 1 : S[bs.j][bs.xs | 0] + bs.dy), w: bs.w, h: bs.h, v: bs.v, p: bs.p, k: L.mistK });
      }

      const base = new Uint32Array(n * n), ysi = new Int16Array(n * n), wf = new Float32Array(n * n), seeds = [], glints = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x, k = kind[i];
        ysi[i] = -1;
        if (k === 0) { base[i] = skyCol(y); ysi[i] = 2 * y; }
        else if (k === 1) { const r = dd[i]; base[i] = r === 0 ? ridge[3] : r === 1 ? ridge[2] : K.hash(x >> 1, y, 7) < 0.25 ? ridge[2] : ridge[1]; }
        else if (k === 2) base[i] = K.hash(x, y, 3) < 0.25 ? grass[4] : grass[3];
        else if (k === 3) base[i] = wallCol(x, tj[i], dd[i]);
        else {
          const j = tj[i], r = dd[i], s = sp[i];
          if (r === 0) { base[i] = mix(mix(earth[2], skyCol(skyH - 1), 0.35), deep, 0.25); continue; }
          const kk = cl((r - 1) / 16, 0, 1), ys = (1 - kk * 0.6) * (skyH - 0.5);
          wf[i] = 0.16 + 0.2 * kk; ysi[i] = Math.round(ys * 2); base[i] = mix(skyCol(ys), deep, wf[i]);
          if (r > 2 && r % 7 === 3 && K.hash(x, y, 61) < 0.35) glints.push({ y, x: K.hash(x, y, 62) * n, len: 3 + (K.hash(x, y, 63) > 0.5 ? 1 : 0), v: (0.4 + K.hash(x, y, 64) * 0.5) * (K.hash(x, y, 65) > 0.5 ? 1 : -1), p: K.hash(x, y, 66) * TAU });
          const near = j >= m - 2, spc = near ? 3 : 2, row = r - 2;
          if (y > 0 && row >= 0 && !(row % spc) && r <= s - 2 && !((x + j * 2 + (row / spc & 1) * (near ? 2 : 1)) % (near ? 4 : 2))) seeds.push({ i, x, y, j, r, near });
        }
      }
      // Moonlit crescent moon & stars baked into sky + moonlit lantern
      const moonX = sunSide < 0 ? 11 : n - 12, moonY = Math.max(2, Math.min(skyH - 3, 4));
      if (lightK === 'Moonlit') {
        for (let k = 0; k < 16; k++) {
          const sx = Math.floor(K.hash(k, 1, 99) * (n - 2)) + 1, sy = Math.floor(K.hash(k, 2, 99) * Math.max(1, skyH - 1));
          if (kind[sy * n + sx] === 0) base[sy * n + sx] = hx('#d4e4ff');
        }
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          const dist = Math.hypot(ox, oy);
          if (dist <= 2.3 && Math.hypot(ox - 1.1, oy + 0.4) > 1.7) {
            const mx = moonX + ox, my = moonY + oy;
            if (mx >= 0 && mx < n && my >= 0 && my < skyH && kind[my * n + mx] === 0) base[my * n + mx] = hx('#eef4ff');
          }
        }
      }
      // Precompute Stilt Hut directly into base if Company === 'Stilt Hut'
      const hutX = compX, hutY = S[compStep][cl(hutX, 0, n - 1)];
      if (compK === 'Stilt Hut') {
        for (const sx of [hutX - 3, hutX + 3]) for (let y = hutY - 3; y <= hutY + 2; y++) pset(base, n, sx, y, wood[1]);
        pset(base, n, hutX - 2, hutY, wood[0]); pset(base, n, hutX + 2, hutY, wood[0]);
        for (let y = hutY - 5; y <= hutY - 2; y++) for (let x = hutX - 3; x <= hutX + 3; x++) pset(base, n, x, y, y === hutY - 2 ? wood[1] : y === hutY - 5 ? wood[0] : (x === hutX && y === hutY - 4 ? (lightK === 'Moonlit' || lightK === 'Golden' ? hx('#ffd274') : wood[0]) : wood[3]));
        for (let r = 0; r < 3; r++) for (let x = hutX - 5 + r; x <= hutX + 5 - r; x++) pset(base, n, x, hutY - 6 - r, r === 0 ? hat[2] : hat[3 + (r === 2 ? 1 : 0)]);
      }

      const cm = new Int8Array((2 * skyH + 2) * n);
      const ysiIdxA = [], ysiCmA = [];
      for (let i = 0; i < n * n; i++) {
        if (ysi[i] >= 0) { ysiIdxA.push(i); ysiCmA.push(ysi[i] * n + (i % n)); }
      }
      const ysiIdx = new Uint16Array(ysiIdxA), ysiCm = new Uint16Array(ysiCmA);
      const egretCol = mix(hx('#f6f8fc'), L.key, 0.2);
      const buffCol = under(ramp(['#20242e', '#323846', '#4a5264']), L);
      const duckCol = under(ramp(['#4e321a', '#8c5a2c', '#d8a64c']), L);

      return (t) => {
        processInput(t);
        cm.fill(-1);
        const cmH = 2 * skyH + 2;
        for (let ci = clouds.length - 1; ci >= 0; ci--) {
          const cld = clouds[ci];
          const cx = ((cld.x + t * 0.35) % (n + 24) + n + 24) % (n + 24) - 12;
          const invW = 1 / cld.w, invH = 1 / cld.h, yLo = cld.y + cld.h * 0.3;
          const yi0 = Math.max(0, Math.floor((cld.y - cld.h - 0.5) * 2)), yi1 = Math.min(cmH - 1, Math.ceil((cld.y + cld.h - 0.5) * 2));
          const x0 = Math.max(0, Math.floor(cx - cld.w - 0.5)), x1 = Math.min(n - 1, Math.ceil(cx + cld.w - 0.5));
          for (let yi = yi0; yi <= yi1; yi++) {
            const y = yi * 0.5, ny = (y + 0.5 - cld.y) * invH, ny2 = ny * ny;
            if (ny2 >= 1) continue;
            const row = yi * n, isBot = y + 0.5 > yLo;
            for (let x = x0; x <= x1; x++) {
              const nx = (x + 0.5 - cx) * invW, q = nx * nx + ny2;
              if (q < 1) cm[row + x] = isBot ? 0 : q < 0.45 && nx * sunSide > -0.2 ? 2 : 1;
            }
          }
        }
        const c = t / period, phC = c - Math.floor(c), bend = phC < 0.45 ? 0 : phC < 0.55 ? (phC - 0.45) / 0.1 : phC < 0.88 ? 1 : 1 - (phC - 0.88) / 0.12;
        const fx = Math.round(fxAt(t)), fxc = cl(fx, 0, n - 1);
        const ftop = S[fj][fxc] + wh[fj] + 1, fy = Math.min(n - 3, ftop + 8), fdd = fy - ftop;
        const handX = fx + dir * 5, plantedTo = fx + dir * 4;
        const dragOn = g.input.down && g.input.inside, dragX = g.input.x * n, dragY = g.input.y * n;

        d.set(base);
        for (let k = 0; k < ysiIdx.length; k++) {
          const cc = cm[ysiCm[k]];
          if (cc >= 0) {
            const i = ysiIdx[k];
            d[i] = kind[i] === 0 ? L.cloud[cc] : mix(L.cloud[cc < 1 ? 1 : cc], deep, wf[i]);
          }
        }
        // Glints (or moon reflection shimmer)
        for (const gl of glints) {
          if (Math.sin(t * 0.6 + gl.p) < 0.2) continue;
          const x0 = Math.round(((gl.x + t * gl.v) % (n + 8) + n + 8) % (n + 8)) - 4;
          for (let q = 0; q < gl.len; q++) { const x = x0 + q, i = gl.y * n + x; if (x >= 0 && x < n && kind[i] === 4) d[i] = mix(d[i], L.key, 0.26); }
        }
        // Seedlings (bend extra near drag cursor!)
        for (const sd of seeds) {
          const { i, x, y, j, r, near } = sd;
          let on = planted[j];
          if (j === fj && r >= fdd - 7 && r <= fdd + 1) on = dir < 0 ? x <= plantedTo : x >= plantedTo;
          if (!on) continue;
          let sway = Math.sin(t * 1.3 + x * 0.4 + y * 0.7) > 0.7 ? 1 : 0;
          if (dragOn && Math.hypot(x - dragX, y - dragY) < 9) sway = x < dragX ? -1 : 1;
          if (y + 1 < n && kind[i + n] === 4) d[i + n] = mix(d[i + n], sprout[0], 0.5);
          d[i] = sprout[1];
          if (near) {
            d[(y - 1) * n + x] = sprout[2];
            const y1 = y - 2, x1 = cl(x + (tall ? sunSide : 0) + sway, 0, n - 1);
            if (y1 >= 0) d[y1 * n + x1] = sprout[3];
          } else {
            const yy = y - 1 - tall, xx = cl(x + (tall ? sway : 0), 0, n - 1);
            if (tall) d[(y - 1) * n + x] = sprout[2];
            if (yy >= 0) d[yy * n + xx] = sprout[3];
          }
        }
        // User-planted sprouts from water taps
        for (const us of userSprouts) {
          if (us.y > 2 && us.y < n - 1) {
            d[us.y * n + us.x] = sprout[1]; d[(us.y - 1) * n + us.x] = sprout[2];
            d[(us.y - 2) * n + cl(us.x + (Math.sin(t * 2 + us.x) > 0.3 ? 1 : 0), 0, n - 1)] = sprout[3];
          }
        }
        // Ripples from taps, drag wakes, rain splashes (Monsoon), and farmer's hand
        const rings = taps.map(tp => ({ x: tp.x, y: tp.y, a: t - tp.t0 }));
        if (phC > 0.6 && phC < 0.98) rings.push({ x: handX, y: fy + 1, a: (phC - 0.6) * period * 0.9 });
        for (const wk of wakePts) rings.push({ x: wk.x, y: wk.y, a: (t - wk.t0) * 1.4 });
        if (lightK === 'Monsoon') {
          for (let k = 0; k < 4; k++) {
            const cy = (t * 1.8 + k * 0.7) % 1.4, rx = Math.floor(K.hash(k, Math.floor((t * 1.8 + k * 0.7) / 1.4), 71) * (n - 4)) + 2;
            const ry = Math.floor(K.hash(k, Math.floor((t * 1.8 + k * 0.7) / 1.4), 72) * (n - skyH - 4)) + skyH + 2;
            if (kind[ry * n + rx] === 4) rings.push({ x: rx, y: ry, a: cy });
          }
        }
        for (const rg of rings) {
          const rad = 1 + rg.a * 4, life = 1 - rg.a / 2.8; if (life <= 0) continue;
          for (let y = Math.floor(rg.y - rad * 0.5 - 1); y <= rg.y + rad * 0.5 + 1; y++)
            for (let x = Math.floor(rg.x - rad - 1); x <= rg.x + rad + 1; x++) {
              if (x < 0 || y < 0 || x >= n || y >= n || kind[y * n + x] !== 4) continue;
              const q = Math.hypot((x + 0.5 - rg.x) / rad, (y + 0.5 - rg.y) / (rad * 0.45));
              if (Math.abs(q - 1) < 0.2) d[y * n + x] = mix(d[y * n + x], L.key, 0.34 * life);
            }
        }
        // Mist banks (part gently around drag cursor!)
        for (const b of banks) {
          const W = n + 2 * b.w, cx = ((b.x + t * b.v) % W + W) % W - b.w;
          for (let y = Math.floor(b.y - b.h - 1); y <= b.y + b.h + 1; y++)
            for (let x = Math.floor(cx - b.w - 2); x <= cx + b.w + 2; x++) {
              if (x < 0 || y < 0 || x >= n || y >= n) continue;
              if (dragOn && Math.hypot(x - dragX, y - dragY) < 7) continue;
              const nx = (x + 0.5 - cx) / b.w, ny = (y + 0.5 - b.y) / b.h;
              const v = 1 - nx * nx - ny * ny * (ny < 0 ? 1.6 : 1) + 0.22 * Math.sin(x * 0.7 + b.p + t * 0.4) * Math.sin(y * 1.3 + b.p);
              const i = y * n + x;
              if (v > 0.45) d[i] = mix(d[i], L.mist, 0.58 * b.k); else if (v > 0) d[i] = mix(d[i], L.mist, 0.3 * b.k);
            }
        }
        // Company life: Egrets, Water Buffalo, or Pond Ducks
        if (compK === 'Egrets') {
          const ey = S[compStep][cl(compX, 0, n - 1)] + wh[compStep] + 3;
          if (ey < n - 2) {
            // Standing white egret dipping its beak occasionally
            const dip = Math.sin(t * 1.4) > 0.72 ? 1 : 0;
            pset(d, n, compX, ey, ink); pset(d, n, compX, ey - 1, egretCol); pset(d, n, compX + 1, ey - 1, egretCol);
            pset(d, n, compX + 1, ey - 2 + dip, egretCol); pset(d, n, compX + 2, ey - 2 + dip, hx('#e6a23c'));
          }
          // Second gliding egret across the upper sky/terraces
          const ex = (((compX + t * 3.8) % (n + 14)) + (n + 14)) % (n + 14) - 7;
          const fy2 = Math.max(2, Math.round(skyH - 2 + Math.sin(t * 1.7) * 1.6)), fl = Math.sin(t * 6.5) > 0 ? -1 : 1;
          pset(d, n, ex, fy2, egretCol); pset(d, n, ex + 1, fy2, egretCol); pset(d, n, ex - 1, fy2 + fl, egretCol);
        } else if (compK === 'Buffalo') {
          const by = S[compStep][cl(compX, 0, n - 1)] + wh[compStep] + 3;
          if (by < n - 2) {
            for (let q = -2; q <= 2; q++) { pset(d, n, compX + q, by - 1, buffCol[1]); pset(d, n, compX + q, by - 2, q === 0 ? buffCol[2] : buffCol[1]); }
            pset(d, n, compX + 3, by - 2, buffCol[2]); pset(d, n, compX + 3, by - 3, buffCol[0]); pset(d, n, compX + 2, by - 3, hx('#c8c2b4')); // horn
            pset(d, n, compX - 2, by, mix(d[by * n + cl(compX - 2, 0, n - 1)], L.key, 0.25));
            pset(d, n, compX + 3, by, mix(d[by * n + cl(compX + 3, 0, n - 1)], L.key, 0.25));
          }
        } else if (compK === 'Ducks') {
          for (let k = 0; k < 3; k++) {
            const dx = (((compX + k * 4 + t * 2.2) % (n + 8)) + (n + 8)) % (n + 8) - 4;
            const dxi = cl(Math.round(dx), 0, n - 1), dy = S[compStep][dxi] + wh[compStep] + 3;
            if (dy < n - 1 && dx >= 1 && dx < n - 2) {
              pset(d, n, dx, dy, duckCol[1]); pset(d, n, dx + 1, dy, duckCol[2]); pset(d, n, dx + 1, dy - 1, k === 0 ? hx('#2c6a4a') : duckCol[2]);
              pset(d, n, dx - 1, dy, mix(d[dy * n + Math.max(0, Math.round(dx) - 1)], L.key, 0.3));
            }
          }
        }
        // Startled egrets from sky taps
        for (const b of birds) {
          const a = t - b.t0, bx = b.x + b.vx * a, by = b.y + b.vy * a, fl = Math.sin(t * 9 + b.t0) > 0 ? -1 : 1;
          pset(d, n, bx, by, egretCol); pset(d, n, bx + (b.vx > 0 ? 1 : -1), by, egretCol); pset(d, n, bx, by + fl, egretCol);
        }

        // Farmer built into pre-allocated Ly, mirrored in water, committed with ink outline
        Ly.d.fill(0);
        const lPos = drawFarmer(fx, fy, bend, hat, shirt, skin, pants, sprout, lightK === 'Moonlit' ? [hx('#ffaa44'), hx('#ffe294')] : null);
        const mfY0 = Math.max(0, fy - 18), mfX0 = Math.max(0, fx - 10), mfX1 = Math.min(n - 1, fx + 10);
        for (let y = mfY0; y < fy; y++) {
          const ry = 2 * fy - y - 1; if (ry >= n) continue;
          const wobX = Math.round(Math.sin(ry * 1.7 + t * 3) * 0.6), row = y * n, rrow = ry * n;
          for (let x = mfX0; x <= mfX1; x++) {
            const c0 = Ly.d[row + x]; if (!c0) continue;
            const rx = x + wobX;
            if (rx >= 0 && rx < n && kind[rrow + rx] === 4) d[rrow + rx] = mix(c0, deep, 0.55);
          }
        }
        for (const ox of [-3, -2, 2, 3]) { const x = fx + ox; if (x >= 0 && x < n && kind[fy * n + x] === 4) d[fy * n + x] = mix(d[fy * n + x], L.key, 0.25); }
        K.commit(g, Ly, ink);
        if (lPos) {
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            const dist = Math.hypot(ox, oy); if (dist <= 2.3) padd(d, n, lPos.lx + ox, lPos.ly + oy, hx('#ffaa44'), (1 - dist / 2.5) * 0.5);
          }
        }
        // Monsoon diagonal rain streaks
        if (lightK === 'Monsoon') {
          for (let k = 0; k < 22; k++) {
            const rx = Math.floor(((K.hash(k, 1, 88) * n + t * 9) % n + n) % n);
            const ry = Math.floor(((K.hash(k, 2, 88) * n + t * 24) % n + n) % n);
            pset(d, n, rx, ry, mix(d[ry * n + rx], hx('#d8e8f4'), 0.45));
            if (ry + 1 < n && rx > 0) pset(d, n, rx - 1, ry + 1, mix(d[(ry + 1) * n + rx - 1], hx('#d8e8f4'), 0.3));
          }
        }

        // Extra diversity: Sky detail (Clear / Sunbeams / Migrating Geese / Paper Kites / Rainbow Arc)
        if (skyDetK === 'Sunbeams') {
          for (let q = 0; q < 3; q++) {
            const bx0 = (sunSide > 0 ? n - 6 - q * 7 : 5 + q * 7);
            for (let y = 0; y < Math.min(n, skyH + 8); y++) {
              const bx = Math.round(bx0 - sunSide * y * 0.45);
              if (bx >= 0 && bx < n && kind[y * n + bx] === 0) padd(d, n, bx, y, L.key, 0.22);
            }
          }
        } else if (skyDetK === 'Migrating Geese') {
          const gx = (((t * 3.2) % (n + 16)) + (n + 16)) % (n + 16) - 8;
          const gy = Math.max(2, Math.min(skyH - 3, 4));
          const wf = Math.sin(t * 7) > 0 ? -1 : 1;
          for (let k = 0; k < 4; k++) {
            const ox = Math.round(gx - k * 2.5), oy = gy + (k & 1 ? -1 : 1) * (k > 0 ? 1 : 0);
            if (ox >= 1 && ox < n - 1 && oy >= 1 && oy < skyH + 3) {
              pset(d, n, ox, oy, ink); pset(d, n, ox - 1, oy + wf, ink);
            }
          }
        } else if (skyDetK === 'Paper Kites') {
          const kx = cl(sunSide > 0 ? 10 : n - 11, 5, n - 6);
          const ky = Math.max(3, Math.min(skyH - 2, 5)) + Math.round(Math.sin(t * 2.2) * 1.2);
          pset(d, n, kx, ky - 1, hx('#e84840')); pset(d, n, kx - 1, ky, hx('#f4c848')); pset(d, n, kx, ky, hx('#fff4d8')); pset(d, n, kx + 1, ky, hx('#e84840')); pset(d, n, kx, ky + 1, hx('#4682c8'));
          for (let q = 1; q <= 4; q++) pset(d, n, kx - q, ky + 1 + q + Math.round(Math.sin(t * 4 + q) * 0.6), q & 1 ? hx('#f4c848') : hx('#e84840'));
        } else if (skyDetK === 'Rainbow Arc') {
          const rcx = n * 0.5, rcy = skyH + 6;
          for (let x = 2; x < n - 2; x++) {
            const dx = (x - rcx) / 22; if (Math.abs(dx) > 1) continue;
            const ry = Math.round(rcy - Math.sqrt(1 - dx * dx) * (skyH + 2));
            if (ry >= 0 && ry < skyH && kind[ry * n + x] === 0) {
              d[ry * n + x] = mix(d[ry * n + x], hx('#f27872'), 0.42);
              if (ry + 1 < skyH && kind[(ry + 1) * n + x] === 0) d[(ry + 1) * n + x] = mix(d[(ry + 1) * n + x], hx('#f6d86e'), 0.42);
              if (ry + 2 < skyH && kind[(ry + 2) * n + x] === 0) d[(ry + 2) * n + x] = mix(d[(ry + 2) * n + x], hx('#70c2f0'), 0.42);
            }
          }
        }

        // Extra diversity: Bank detail (Bamboo Grove / Stone Lantern / Lotus Pads / Scarecrow / Water Wheel)
        {
          const bxSide = compX > n * 0.5 ? 5 : n - 6;
          const bStep = Math.min(m - 1, 2);
          const by = S[bStep][cl(bxSide, 0, n - 1)];
          if (edgeDetK === 'Bamboo Grove') {
            for (let k = -1; k <= 1; k++) {
              const sx = cl(bxSide + k * 2, 1, n - 2), sh = 7 + (k === 0 ? 2 : 0);
              const sw = Math.round(Math.sin(t * 1.5 + k) * 0.5);
              for (let q = 0; q < sh; q++) pset(d, n, sx + (q > 4 ? sw : 0), by - q, (q % 3 === 0) ? hx('#8ec868') : hx('#2e6c38'));
              pset(d, n, sx + sw + 1, by - sh, hx('#5ca048')); pset(d, n, sx + sw - 1, by - sh + 2, hx('#4c8e3e'));
            }
          } else if (edgeDetK === 'Stone Lantern') {
            pset(d, n, bxSide, by, hx('#68666e')); pset(d, n, bxSide, by - 1, hx('#8a8890'));
            pset(d, n, bxSide - 1, by - 2, hx('#7c7a82')); pset(d, n, bxSide, by - 2, hx('#ffcf62')); pset(d, n, bxSide + 1, by - 2, hx('#7c7a82'));
            for (let q = -2; q <= 2; q++) pset(d, n, bxSide + q, by - 3, hx('#9e9ca4'));
            pset(d, n, bxSide, by - 4, hx('#b6b4bc'));
            if (Math.sin(t * 4) > -0.3) padd(d, n, bxSide, by - 2, hx('#ffe284'), 0.4);
          } else if (edgeDetK === 'Lotus Pads') {
            const ly = cl(by + wh[bStep] + 3, skyH + 4, n - 3);
            for (let k = 0; k < 3; k++) {
              const lx = cl(bxSide + (k - 1) * 4, 2, n - 3), bob = Math.sin(t * 2 + k) > 0.5 ? 1 : 0;
              pset(d, n, lx - 1, ly + bob, hx('#2a6c3a')); pset(d, n, lx, ly + bob, hx('#448e48')); pset(d, n, lx + 1, ly + bob, hx('#2a6c3a'));
              if (k === 1) { pset(d, n, lx, ly - 1 + bob, hx('#ff9ec0')); pset(d, n, lx, ly + bob, hx('#ffe670')); }
            }
          } else if (edgeDetK === 'Scarecrow') {
            for (let q = 0; q < 6; q++) pset(d, n, bxSide, by - q, wood[1]);
            for (let q = -2; q <= 2; q++) pset(d, n, bxSide + q, by - 4, hx('#c2483a'));
            pset(d, n, bxSide, by - 5, hat[4]); pset(d, n, bxSide - 1, by - 6, hat[3]); pset(d, n, bxSide, by - 6, hat[4]); pset(d, n, bxSide + 1, by - 6, hat[3]);
          } else if (edgeDetK === 'Water Wheel') {
            const wy = cl(by + 1, skyH + 4, n - 4), phW = t * 1.6;
            for (let q = 0; q < 4; q++) {
              const a = phW + q * Math.PI * 0.5;
              pset(d, n, Math.round(bxSide + Math.cos(a) * 2.5), Math.round(wy + Math.sin(a) * 2.5), wood[3]);
              pset(d, n, Math.round(bxSide + Math.cos(a) * 1.3), Math.round(wy + Math.sin(a) * 1.3), wood[2]);
            }
            pset(d, n, bxSide, wy, wood[4]);
          }
        }

        // Rare Find (Standard prints only): Tier 1 Golden Koi / Tier 2 Crane Pair
        if (rf.tier === 1) {
          // Luminous red-and-gold Koi fish gliding through a mirror water terrace with gentle white-gold ripples!
          const kj = Math.max(0, Math.min(m - 1, fj > 1 ? fj - 1 : m - 1));
          const kx = Math.round(8 + ((Math.sin(t * 0.55) * 0.5 + 0.5) * (n - 16)));
          const kdir = Math.cos(t * 0.55) >= 0 ? 1 : -1;
          const ky = cl(S[kj][cl(kx, 0, n - 1)] + wh[kj] + 3, skyH + 3, n - 3);
          const wag = Math.sin(t * 7) > 0 ? -1 : 1;
          pset(d, n, kx + kdir * 2, ky, hx('#ff6e24')); // head
          pset(d, n, kx + kdir, ky, hx('#ffd648')); pset(d, n, kx + kdir, ky - 1, hx('#fff4b0')); // gold body
          pset(d, n, kx, ky, hx('#e83c24')); pset(d, n, kx - kdir, ky, hx('#ffd648'));
          pset(d, n, kx - kdir * 2, ky + wag, hx('#fff4c8')); // flicking tail fin
          // Subtle wake shimmer behind koi
          pset(d, n, kx - kdir * 3, ky, mix(d[ky * n + cl(kx - kdir * 3, 0, n - 1)], WHITE, 0.55));
          if (Math.sin(t * 3.5) > 0.2) pset(d, n, kx + kdir * 2, ky - 1, hx('#fff8d8'));
        } else if (rf.tier === 2) {
          // Graceful red-crowned Crane Pair gliding in tandem across the terrace sky!
          const cx0 = (((t * 4.5 + 10) % (n + 18)) + (n + 18)) % (n + 18) - 9;
          const cy0 = Math.max(3, Math.min(skyH - 1, 5));
          const wf1 = Math.sin(t * 6.5) > 0 ? -1 : 1;
          const wf2 = Math.sin(t * 6.5 + 1.4) > 0 ? -1 : 1;
          for (let q = 0; q < 2; q++) {
            const x = Math.round(cx0 - q * 7), y = Math.round(cy0 + q * 3 + Math.sin(t * 2 + q) * 1.2);
            const wf = q === 0 ? wf1 : wf2;
            if (x < 2 || x >= n - 3 || y < 2 || y >= n - 2) continue;
            pset(d, n, x, y, hx('#f8fafc')); pset(d, n, x + 1, y, hx('#f8fafc')); pset(d, n, x + 2, y, hx('#e63834')); // red crown
            pset(d, n, x + 3, y, hx('#e8b240')); // beak
            pset(d, n, x - 1, y, hx('#1c1e28')); pset(d, n, x - 2, y, hx('#1c1e28')); // black tail/legs
            pset(d, n, x, y + wf, hx('#ffffff')); pset(d, n, x - 1, y + wf * 2, hx('#1c1e28')); // wingtip
            if (Math.sin(t * 4 + q * 2) > 0.3) padd(d, n, x - 2, y + 1, hx('#ffe8a0'), 0.45);
          }
        }
      };
    },
  });

  // ---------------------------------------------------------------- shared: picker & basket
  function picker(Ly, o) {
    const { x, face, lit, shirt, pants, skin, hat } = o, y = o.y - (o.step === 1 ? 1 : 0);
    const S = v => (v * lit > 0 ? 3 : v * lit < 0 ? 1 : 2);
    const legs = o.step === 2 ? [x - 2, x + 2] : [x - 1, x + 1];
    for (const lx of legs) { for (let r = 2; r <= 4; r++) lp(Ly, lx, y - r, pants[lx > x === lit > 0 ? 2 : 1]); lp(Ly, lx, y - 1, pants[0]); }
    if (o.step !== 2) for (let r = 2; r <= 4; r++) lp(Ly, x, y - r, pants[1]);
    for (let r = 5; r <= 9; r++) for (let q = -2; q <= 2; q++) lp(Ly, x + q, y - r, shirt[r === 9 && Math.abs(q) === 2 ? 1 : S(q)]);
    for (let r = 10; r <= 12; r++) for (let q = -1; q <= 1; q++) lp(Ly, x + q, y - r, skin[q === face ? 2 : q * lit > 0 ? 3 : 2]);
    lp(Ly, x - face, y - 11, o.hair); lp(Ly, x - face, y - 12, o.hair); lp(Ly, x + face, y - 11, o.eye); lp(Ly, x + face * 2, y - 11, skin[1]);
    if (o.scarf) {
      for (let q = -1; q <= 1; q++) { lp(Ly, x + q, y - 13, hat[q * lit > 0 ? 3 : 2]); lp(Ly, x + q, y - 12, q === face ? skin[2] : hat[q * lit > 0 ? 3 : 2]); }
      lp(Ly, x - face * 2, y - 12, hat[1]); lp(Ly, x - face * 2, y - 11, hat[1]);
    } else {
      for (let q = -3; q <= 3; q++) lp(Ly, x + q, y - 13, hat[q * lit > 0 ? 3 : 2]);
      for (let q = -1; q <= 1; q++) { lp(Ly, x + q, y - 14, o.band); lp(Ly, x + q, y - 15, hat[q * lit > 0 ? 4 : 3]); }
    }
    const sx = x + face * 2, sy = y - 8, tx = o.reach ? o.reach.x : x + face * 2, ty = o.reach ? o.reach.y : y - 5;
    if (o.reach) line(Ly, sx + face, sy, tx, ty, (px, py) => lp(Ly, px, py, Math.abs(px - tx) + Math.abs(py - ty) <= 1 ? skin[2] : shirt[2]));
    else { lp(Ly, sx + face, sy, shirt[2]); lp(Ly, sx + face, sy + 1, shirt[2]); lp(Ly, sx + face, sy + 2, skin[2]); }
  }
  function basket(Ly, x, y, w, fill, wick, fruit, round) {
    for (let r = 0; r < 4; r++) for (let q = r === 3 ? 1 : 0; q < (r === 3 ? w - 1 : w); q++) lp(Ly, x + q, y + r, r === 0 ? wick[4] : (q + r) % 3 === 0 ? wick[1] : wick[2 + (q < w / 2 ? 1 : 0)]);
    const h = Math.round(fill * 3);
    for (let r = 1; r <= h; r++) {
      const inset = r === 3 ? 2 : r === 2 ? 1 : 0;
      for (let q = 1 + inset; q < w - 1 - inset; q++) lp(Ly, x + q, y - r, round ? ((q + r) % 2 ? fruit[3] : fruit[2]) : ((q + r * 2) % 3 === 0 ? fruit[3] : q % 2 ? fruit[2] : fruit[1]));
    }
  }

  // ---------------------------------------------------------------- Vineyard Harvest
  const VINE_LIGHT = {
    Noon: {
      sky: ramp(['#4282d0', '#5c98dc', '#7cb0e6', '#a2c8ee', '#cadff2']), cloud: ramp(['#a8bede', '#e2ecf6', '#f8fcff']),
      amb: hx('#3a4a7a'), key: hx('#fff4d8'), sh: 0.12, lt: 0.16, haze: hx('#b8d0e4'),
    },
    Morning: {
      sky: ramp(['#6e92c8', '#8aa8d4', '#a8bede', '#cad2de', '#ecdccc']), cloud: ramp(['#b4bcd4', '#e6e2e6', '#fff4ea']),
      amb: hx('#56648e'), key: hx('#fff0d8'), sh: 0.22, lt: 0.18, haze: hx('#ccd4e0'),
    },
    Golden: {
      sky: ramp(['#5a6aa8', '#7e7eae', '#b48ea4', '#e4aa8a', '#f8cc8e']), cloud: ramp(['#8a7a9e', '#e6a690', '#ffdca4']),
      amb: hx('#3e3466'), key: hx('#ffc47a'), sh: 0.3, lt: 0.36, haze: hx('#d8b0a0'),
    },
    Twilight: {
      sky: ramp(['#161a3c', '#26285a', '#443870', '#744c78', '#b06e7c']), cloud: ramp(['#342c58', '#684c74', '#b87c86']),
      amb: hx('#1e1c46'), key: hx('#ffbe78'), sh: 0.45, lt: 0.28, haze: hx('#5c4674'),
    },
    Autumn: {
      sky: ramp(['#4c7cb6', '#6c98ca', '#94b6dc', '#c2d2e4', '#eadec8']), cloud: ramp(['#b8c2d6', '#e6e4e8', '#fff8ee']),
      amb: hx('#464266'), key: hx('#ffd898'), sh: 0.2, lt: 0.26, haze: hx('#d6ccb8'),
    },
  };
  const LEAF = ramp(['#16281c', '#223f24', '#33592c', '#4c7834', '#749c42']);
  const AUTUMN_LEAF = ramp(['#3e1a12', '#6e2e16', '#a44e1e', '#d6822c', '#f2ba54']);
  const SOIL = ramp(['#3a2a22', '#5a4030', '#7a5a3e', '#9a7a52', '#b89a6a']);
  const HILL = ramp(['#4a4a26', '#62632e', '#7e7e3a', '#a09a52']);
  const STONE = ramp(['#4a4038', '#6e604e', '#948268', '#b8a684', '#d8c8a4']);
  const ROOF = ramp(['#4a1e18', '#7a3222', '#a44c2e', '#c66c42', '#e08c5a']);
  const CYPRESS = ramp(['#12221c', '#1c3224', '#28462c', '#3a5c34']);
  const GRAPES = {
    Purple: ramp(['#1c1030', '#341c48', '#542c68', '#7a4a8a', '#a47cb2']),
    Green: ramp(['#28320e', '#46581a', '#6e8428', '#9cb440', '#cadc76']),
    Ruby: ramp(['#280c18', '#4a1426', '#741e36', '#a03848', '#c86a6c']),
    Frost: ramp(['#1a243e', '#2c4268', '#4a6a98', '#789cc8', '#b4d2f0']),
  };
  const SHUTTERS = { Blue: hx('#3e6a9a'), Green: hx('#4e7a4a'), Red: hx('#9a3e30') };

  add({
    name: 'Vineyard Harvest', countTraits: ["Light","Estate","Detail","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a grape bunch to snip & bounce berries (or sky for a gust); drag across the vines to sweep wind and leaves.',
    recipe: 'Rows of sunlit or twilight vines heavy with purple, green, ruby or frost grapes below a hillside farmhouse, windmill, bell tower or stone aqueduct. A picker snips bunches into a basket and tips them into the cart; tap bunches to pop loose berries or drag to sweep a harvest gust.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Vineyard Harvest', ['Optic-Core Vines', 'Quicksilver Vines', 'Nebula Harvest']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Fixed R consumption order for all variations
      const lightK = g.home ? 'Noon' : wpick(R, [['Noon', 2.4], ['Morning', 2], ['Golden', 2.8], ['Autumn', 1.8], ['Twilight', 1.2]]);
      const grapeK = g.home ? 'Purple' : wpick(R, [['Purple', 3], ['Green', 2], ['Ruby', 1.8], ['Frost', 0.9]]);
      const estateK = g.home ? 'Farmhouse' : wpick(R, [['Farmhouse', 3], ['Windmill', 2.2], ['Bell Tower', 1.8], ['Aqueduct', 1.5]]);
      const detailK = g.home ? 'Swallows' : wpick(R, [['Swallows', 3], ['Farm Dog', 2.2], ['Bunting', 2.2], ['Breeze', 1.8]]);
      const shirtK = g.home ? 'Red' : R.pick(Object.keys(SHIRTS));
      const hatK = g.home ? 'Sun hat' : R.pick(['Sun hat', 'Scarf']);
      const cartSide = g.home ? 1 : R.sign(), houseSide = g.home ? -1 : R.sign(), sunSide = g.home ? 1 : R.sign();
      const skinK = g.home ? 'Tan' : R.pick(['Tan', 'Brown', 'Light']);
      const scarfBase = R.pick([SHIRTS.Ochre, SHIRTS.Teal, SHIRTS.Indigo]);
      const shutK = g.home ? 'Blue' : R.pick(Object.keys(SHUTTERS));
      const bandHex = R.pick(['#b83a32', '#2e5a9a', '#2e6a4a']);
      const hp = R.range(0, TAU), skyEnd = g.home ? 13 : R.int(11, 14);
      const hxC = houseSide < 0 ? (g.home ? 14 : R.int(10, 17)) : (g.home ? 36 : R.int(33, 40));
      const hW = g.home ? 15 : R.int(12, 16), hH = g.home ? 7 : R.int(6, 8);
      const cypN = g.home ? 2 : R.int(1, 2);
      const slope = g.home ? 0.06 : R.range(-0.1, 0.1);
      const cartPad = g.home ? 3 : R.int(1, 4);
      const nc = g.home ? 2 : R.int(1, 3);
      const clouds = []; for (let k = 0; k < nc; k++) clouds.push({ x: R.range(0, n + 20), y: R.range(1.5, Math.max(3, skyEnd - 5)), w: R.range(5, 9), h: R.range(1.4, 2.4) });

      const hillY = new Int16Array(n);
      for (let x = 0; x < n; x++) hillY[x] = Math.round(skyEnd - houseSide * (x - n / 2) * 0.06 + Math.sin(x * 0.09 + hp) * 1.2);
      const hX0 = hxC - (hW >> 1), hBase = hillY[cl(hxC, 0, n - 1)] + 1, hTop = hBase - hH, roofH = Math.round(hW / 3.4);
      const cypX = [hX0 - 3 * (houseSide < 0 ? -1 : 1) + (houseSide < 0 ? hW + 4 : -2), hX0 + (houseSide < 0 ? hW + 7 : -6)].slice(0, cypN);

      const rows = [
        { top: skyEnd, bot: skyEnd + 2, bw: 0, foot: skyEnd + 3, k: 0.4 },
        { top: skyEnd + 4, bot: skyEnd + 7, bw: 3, foot: skyEnd + 10, k: 0.7 },
        { top: 23, bot: 31, bw: 6, foot: 42, k: 1 },
      ];
      const off = (r, x) => Math.round(slope * r.k * (x - n / 2));
      for (const [ri, r] of rows.entries()) {
        r.lump = new Int8Array(n);
        for (let x = 0; x < n; x++) r.lump[x] = Math.round(1.1 * Math.sin(x * 0.55 + ri * 2 + hp) + (K.hash(x >> 1, ri, 5) < 0.3 ? -1 : 0));
        r.ri = ri; r.clumps = [];
        if (!r.bw) continue;
        const big = r.bw === 6, sx = big ? 4 : 3, sy = big ? 3 : 2;
        for (let y = r.top + 1, row = 0; y <= r.bot; y += sy, row++)
          for (let x = -2 + (row & 1) * (sx >> 1); x < n + 2; x += sx)
            r.clumps.push({ x: x + R.range(-0.8, 0.8), y: y + R.range(-0.5, 0.5), rx: (big ? 2.6 : 1.8) * R.range(0.85, 1.15), ry: (big ? 1.9 : 1.3) * R.range(0.85, 1.15), top: row === 0, p: R.range(0, TAU) });
      }
      const bunches = [];
      for (const r of rows) if (r.bw) {
        const spc = r.bw === 6 ? 7 : 5, start = R.range(1, spc);
        for (let x = start; x < n - 1; x += spc + R.range(-1, 1))
          bunches.push({ row: r, x: Math.round(x), w: r.bw + (R() < 0.4 ? -1 : 0), h: r.bw === 6 ? R.int(8, 9) : r.bw + 1, p: R.range(0, TAU), front: r.bw === 6, spot: -1 });
      }
      const front = bunches.filter(b => b.front);
      const cartW = 13, cartX = cartSide > 0 ? n - cartW - cartPad : cartPad, cartBot = 46, groundY = 47;
      const work = front.filter(b => (cartSide > 0 ? b.x < cartX - 4 : b.x > cartX + cartW + 3));
      const stops = [];
      for (const b of work) { b.spot = stops.length; stops.push([b]); }
      const ns = stops.length;
      const order = []; for (let k = 0; k < ns; k++) order.push(k);
      for (let k = ns - 1; k > 0; k--) { const j = R.int(0, k); [order[k], order[j]] = [order[j], order[k]]; }
      const stopOf = c => (ns ? order[((c % ns) + ns) % ns] : -1);
      const A = 3.6, B = A + 2.8, C = B + 1.4, D = C + 2.8, t0 = g.home ? 1.2 : R.range(0, D);

      // Pre-allocated layers for fast frames (< 0.4 ms)
      const Lb = K.layer(n), Lc = K.layer(n), Lp = K.layer(n);
      const gustT = [], poppedBerries = [], flyLeaves = [];
      let vTapSeq = 0;

      const handleVineInput = (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          vTapSeq++;
          gustT.push({ t0: t, x: tx, y: ty });
          // Check if near any hanging bunch -> pop plump bouncing berries!
          let best = null, bd = 1e9;
          for (const b of bunches) {
            const by = b.row.bot + off(b.row, b.x) + b.h * 0.4;
            const dist = Math.hypot(b.x - tx, by - ty);
            if (dist < bd) { bd = dist; best = b; }
          }
          if (best && bd < 11) {
            const by0 = best.row.bot + off(best.row, best.x) + 2;
            for (let k = 0; k < 5; k++) {
              poppedBerries.push({ x: best.x + (k - 2) * 1.1, y: by0 + (k & 1), vx: (K.hash(vTapSeq, k, 11) - 0.5) * 14 + (cartSide > 0 ? 3 : -3), vy: -8 - K.hash(vTapSeq, k, 12) * 8, t0: t });
            }
          }
          // Always flutter a few vine leaves on tap
          for (let k = 0; k < 4; k++) flyLeaves.push({ x: tx + (K.hash(vTapSeq, k, 21) - 0.5) * 8, y: ty + (K.hash(vTapSeq, k, 22) - 0.5) * 6, vx: (K.hash(vTapSeq, k, 23) - 0.3) * 10, vy: 2 + K.hash(vTapSeq, k, 24) * 3, t0: t, p: k * 1.7 });
        }
        if (g.input.down && g.input.inside) {
          vTapSeq++;
          if ((vTapSeq & 1) === 0) flyLeaves.push({ x: g.input.x * n, y: g.input.y * n, vx: (g.input.x - 0.5) * 18 + 4, vy: 2 + K.hash(vTapSeq, 3, 29) * 3, t0: t, p: vTapSeq });
        }
        while (gustT.length && t - gustT[0].t0 > 3.5) gustT.shift();
        while (poppedBerries.length > 24) poppedBerries.shift();
        while (flyLeaves.length > 20) flyLeaves.shift();
        let gust = 0;
        for (const gt of gustT) gust += Math.exp(-(t - gt.t0) * 1.2) * Math.min(1, (t - gt.t0) * 6);
        if (g.input.down && g.input.inside) gust += 1.6;
        return 0.6 + 0.4 * Math.sin(t * 0.37) + gust * 2.1;
      };

      const drawCartAndPicker = (t, wind, woodR, wickR, grapeR, leafR, shirtR, pantsR, skinR, hatR, bandC, inkC, lanternMode) => {
        const tt = t + t0, cyc = Math.floor(tt / D), tc = tt - cyc * D, cur = stopOf(cyc), prev = stopOf(cyc - 1);
        const stop = cur >= 0 ? stops[cur] : null;
        const pickAt = [1.2];
        Lb.d.fill(0); Lc.d.fill(0); Lp.d.fill(0);
        const dragBias = (g.input.down && g.input.inside) ? (g.input.x - 0.5) * 3.2 : 0;
        for (const b of bunches) {
          if (b.front && b.spot >= 0) {
            if (b.spot === prev && tc < D) continue;
            if (b.spot === cur && stop && tc > pickAt[0] + 0.4) continue;
          }
          const o = off(b.row, b.x), top = b.row.bot + o - (b.front ? 2 : 1);
          const sw = Math.sin(t * (1.6 + 0.3 * Math.sin(b.p)) + b.p) * (b.front ? 1.3 : 0.8) * wind + dragBias * (b.front ? 1 : 0.5);
          drawBunch(b.front ? Lb : null, d, n, b.x, top, b.w, b.h, sw, grapeR, leafR, b.front);
        }
        // Cart
        const cb = cartBot;
        for (let r = 0; r < 5; r++) for (let q = 0; q < cartW; q++) lp(Lc, cartX + q, cb - 6 + r, r === 0 ? woodR[4] : r === 4 ? woodR[1] : (q === 0 || q === cartW - 1 || q === 6) ? woodR[2] : r === 2 ? woodR[2] : woodR[3]);
        const heapBump = (tc > B + 0.5 && tc < C + 0.6) || (gustT.length && t - gustT[gustT.length - 1].t0 < 0.35) ? 1 : 0;
        for (let q = 1; q < cartW - 1; q++) {
          const hh = Math.round(2.6 * Math.sin(Math.PI * q / (cartW - 1))) + (heapBump && Math.abs(q - (cartSide > 0 ? 3 : cartW - 4)) < 2 ? 1 : 0);
          for (let r = 1; r <= hh; r++) lp(Lc, cartX + q, cb - 6 - r, (q * 2 + r * 3) % 4 === 0 ? grapeR[3] : r === hh ? grapeR[4] : (q + r) % 2 ? grapeR[2] : grapeR[1]);
        }
        const ux = cartX + (cartW >> 1), uy = cb - 1;
        for (let y = uy - 3; y <= uy + 3; y++) for (let x = ux - 3; x <= ux + 3; x++) {
          const q = Math.hypot(x - ux, y - uy); if (q > 3.3 || y >= n) continue;
          lp(Lc, x, y, q > 2.4 ? woodR[2] : q < 0.8 ? woodR[3] : (x === ux || y === uy) ? woodR[2] : 0);
        }
        const sx0 = cartSide > 0 ? cartX - 1 : cartX + cartW, sdir = cartSide > 0 ? -1 : 1;
        for (let q = 0; q < 4; q++) lp(Lc, sx0 + sdir * q, cb - 2 + (q >> 1), woodR[2]);

        // Picker
        let px, face = 1, step = 0, reach = null, fill = 0, bx = 0, by = 0, carry = false, tip = 0;
        const cartEdge = cartSide > 0 ? cartX - 2 : cartX + cartW + 1;
        const at = stop ? stop.reduce((a, b) => a + b.x, 0) / stop.length : (cartSide > 0 ? 12 : n - 12);
        const spotX = cl(Math.round(at + (cartSide > 0 ? -4 : 4)), 4, n - 5);
        const nextStop = stopOf(cyc + 1) >= 0 ? stops[stopOf(cyc + 1)] : stop;
        const nextX = nextStop ? cl(Math.round(nextStop[0].x + (cartSide > 0 ? -4 : 4)), 4, n - 5) : spotX;
        if (tc < A) {
          px = spotX; face = cartSide; fill = tc > pickAt[0] + 1.2 ? 0.67 : 0;
          for (const [k, b] of (stop || []).entries()) {
            const s = tc - pickAt[k] + 0.6;
            if (s > 0 && s < 1.9) {
              face = b.x > px ? 1 : -1;
              const top = b.row.bot + off(b.row, b.x);
              const hold = { x: b.x, y: top + 1 }, down = { x: px + face * 4, y: groundY - 6 };
              const u = s < 1 ? 0 : smooth((s - 1) / 0.6);
              reach = { x: Math.round(hold.x + (down.x - hold.x) * u), y: Math.round(hold.y + (down.y - hold.y) * u) };
              if (s > 1) drawBunch(Lb, d, n, reach.x, reach.y, 4, 5, 0, grapeR, leafR, true);
            }
          }
          bx = px + face * 3 - (face < 0 ? 5 : 0); by = groundY - 4;
        } else if (tc < B) {
          const u = smooth((tc - A) / (B - A)); px = Math.round(spotX + (cartEdge - spotX) * u); face = cartSide; step = u > 0.97 ? 0 : 1 + (Math.floor(tc * 5) & 1); fill = 1; carry = true;
        } else if (tc < C) {
          px = cartEdge; face = cartSide; fill = 1 - smooth((tc - B - 0.3) / 0.8); carry = true; tip = 1;
        } else {
          const u = smooth((tc - C) / (D - C)); px = Math.round(cartEdge + (nextX - cartEdge) * u); face = -cartSide; step = u > 0.97 ? 0 : 1 + (Math.floor(tc * 5) & 1); carry = true;
        }
        if (carry) {
          bx = px + face * (tip ? 3 : 2) - (face < 0 ? 5 : 0); by = groundY - (tip ? 12 : 8);
          reach = { x: bx + (face > 0 ? 0 : 5), y: by + 1 };
        }
        picker(Lp, { x: px, y: groundY, face, lit: sunSide, step, shirt: shirtR, pants: pantsR, skin: skinR, hat: hatR, scarf: hatK === 'Scarf', band: bandC, hair: mix(skinR[0], hx('#1a1210'), 0.5), eye: inkC, reach });
        basket(Lp, bx, by, 6, fill, wickR, grapeR, false);
        if (tip && tc > B + 0.3 && tc < C) for (let k = 0; k < 3; k++) {
          const s = ((tc - B - 0.3) * 2.4 + k / 3) % 1, gx = bx + (face > 0 ? 6 : -1) + face * Math.round(s * 2), gy = Math.round(by + s * 6);
          lrect(Lp, gx, gy, 2, 2, grapeR[2 + (k & 1)]);
        }
        // Popped interactive bouncing berries
        for (const pb of poppedBerries) {
          const s = t - pb.t0; if (s < 0 || s > 2.2) continue;
          let bxP = pb.x + pb.vx * s, byP = pb.y + pb.vy * s + 22 * s * s;
          if (byP > groundY - 2) { const over = byP - (groundY - 2); byP = groundY - 2 - Math.abs(Math.sin(over * 0.45)) * Math.max(0, 4 - s * 2); }
          lp(Lp, bxP, byP, grapeR[3]); lp(Lp, bxP + 1, byP, grapeR[4]);
        }
        K.commit(g, Lb, inkC);
        K.commit(g, Lc, inkC);
        K.commit(g, Lp, inkC);
        // Swirling interactive leaves
        for (const fl of flyLeaves) {
          const s = t - fl.t0; if (s < 0 || s > 2.5) continue;
          const lx = fl.x + fl.vx * s + Math.sin(s * 5 + fl.p) * 2, ly = fl.y + fl.vy * s + Math.cos(s * 4 + fl.p);
          pset(d, n, lx, ly, leafR[3]); pset(d, n, lx + 1, ly, leafR[4]);
        }
        if (lanternMode) {
          // Soft lantern glow from basket & front bunches
          for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
            const dist = Math.hypot(ox, oy); if (dist <= 3.2) padd(d, n, bx + 3 + ox, by + oy, lanternMode, (1 - dist / 3.4) * 0.42);
          }
        }
      };

      // ======================= LEGENDARY 0: OPTIC-CORE VINES =======================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const specK = LR.pick(['Cyber Cyan', 'Synth Magenta', 'Overdrive Gold']);
        const gridK = LR.pick(['Horizon Grid', 'Circuit Matrix', 'Pulse Rings']);
        const estK = LR.pick(['Laser Citadel', 'Signal Spire', 'Data Arches']);
        T(g, 'Spectrum', specK); T(g, 'Grid', gridK); T(g, 'Estate', estK);
        const TPALS = {
          'Cyber Cyan': {
            void: ramp(['#040714', '#080e24', '#0e193a', '#162856']),
            neon: ramp(['#0e4e72', '#1896c8', '#34e4ff', '#c4fbff']),
            node: ramp(['#6e2c08', '#c85e14', '#ffaa28', '#ffe478', '#fffad4']),
            obs: ramp(['#080c1c', '#101830', '#1a284a', '#2a4270', '#4872a4']),
            pulse: hx('#ffaa28'), ink: hx('#040610'),
          },
          'Synth Magenta': {
            void: ramp(['#080516', '#120a2a', '#201044', '#321862']),
            neon: ramp(['#6a1258', '#b8248e', '#ff44c4', '#ffc8f0']),
            node: ramp(['#0c526e', '#1a9ec4', '#40ecff', '#a8f8ff', '#ebffff']),
            obs: ramp(['#0c081c', '#181034', '#2a1c52', '#442e7a', '#6c4ea8']),
            pulse: hx('#40ecff'), ink: hx('#060410'),
          },
          'Overdrive Gold': {
            void: ramp(['#050816', '#0c122a', '#162044', '#223262']),
            neon: ramp(['#78460c', '#c67e18', '#ffbe34', '#fff2a4']),
            node: ramp(['#103e78', '#2274cc', '#4cb8ff', '#a6e2ff', '#eaf8ff']),
            obs: ramp(['#090e1e', '#141e38', '#223258', '#365082', '#587cb0']),
            pulse: hx('#4cb8ff'), ink: hx('#040712'),
          },
        };
        const T0 = TPALS[specK];
        const bg = new Uint32Array(n * n);
        const cxVan = n * 0.5;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < hillY[x]) {
            const u = cl(y / Math.max(1, skyEnd), 0, 1);
            let col = T0.void[cl(Math.floor(u * T0.void.length), 0, T0.void.length - 1)];
            if (gridK === 'Pulse Rings') {
              const dist = Math.hypot(x - hxC, y - (skyEnd - 1));
              if (Math.abs(dist % 6 - 3) < 0.55) col = mix(col, T0.neon[1], 0.55);
            } else if (y === hillY[x] - 1) {
              col = T0.neon[2];
            }
            bg[i] = col;
          } else {
            let col = y >= 40 ? T0.void[1] : T0.void[0];
            if (y === hillY[x]) col = T0.neon[3]; // razor-sharp glowing laser horizon!
            else if (gridK === 'Horizon Grid') {
              if (y >= 40) {
                const depth = y - 39;
                const ray = Math.abs(((x - cxVan) * 7 / (depth + 4)) % 1);
                if (y === 40 || y === 43 || y === 47 || ray < 0.14 || ray > 0.86) col = mix(col, T0.neon[2], y === 40 ? 0.85 : 0.45);
              } else if ((y - hillY[x]) % 4 === 0) {
                col = mix(col, T0.neon[0], 0.55);
              }
            } else if (gridK === 'Circuit Matrix') {
              const bus = ((x % 7 === 0 && (y % 9 < 5)) || (y % 6 === 0 && (x % 7 < 4)));
              if (bus) col = mix(col, T0.neon[1], 0.48);
              if (x % 7 === 0 && y % 6 === 0) col = T0.neon[2];
            } else {
              if (y === 40 || y === 45) col = mix(col, T0.neon[1], 0.55);
              else if (x % 8 === 0 && y >= 40) col = mix(col, T0.neon[0], 0.5);
            }
            bg[i] = col;
          }
        }
        // Dark obsidian Tron estate silhouette with glowing neon wireframe contours
        if (estK === 'Laser Citadel') {
          for (let y = hTop; y < hBase; y++) for (let x = hX0; x < hX0 + hW; x++) {
            const edge = x === hX0 || x === hX0 + hW - 1 || y === hTop;
            pset(bg, n, x, y, edge ? T0.neon[2] : T0.obs[1]);
          }
          for (let r = 0; r < roofH; r++) {
            const y = hTop - roofH + r, inset = roofH - 1 - r;
            for (let x = hX0 - 1 + inset; x <= hX0 + hW - inset; x++) {
              const edge = r === 0 || x === hX0 - 1 + inset || x === hX0 + hW - inset;
              pset(bg, n, x, y, edge ? T0.neon[3] : T0.obs[0]);
            }
          }
          for (const wx of [hX0 + 3, hX0 + hW - 5]) for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) pset(bg, n, wx + q, hTop + 2 + r, T0.pulse);
        } else if (estK === 'Signal Spire') {
          const st = Math.max(2, hBase - 12);
          for (let y = st; y < hBase; y++) {
            const hw = y < st + 4 ? 1 : 2;
            for (let q = -hw; q <= hw; q++) pset(bg, n, hxC + q, y, Math.abs(q) === hw ? T0.neon[2] : T0.obs[1]);
          }
          pset(bg, n, hxC, st - 1, T0.pulse); pset(bg, n, hxC, st, T0.neon[3]);
          for (let q = -4; q <= 4; q++) if (Math.abs(q) > 1) pset(bg, n, hxC + q, st + 3, T0.neon[1]);
        } else {
          const ay0 = Math.max(2, skyEnd - 5);
          for (let x = 2; x < n - 2; x++) {
            const arch = x % 8, baseY = hillY[x];
            pset(bg, n, x, ay0, T0.neon[3]); pset(bg, n, x, ay0 + 1, T0.obs[2]);
            for (let y = ay0 + 2; y < baseY; y++) if (arch === 0 || arch === 1) pset(bg, n, x, y, arch === 0 ? T0.neon[2] : T0.obs[1]);
          }
        }
        // Obsidian vine rows stitched with bright fiber-optic strands & trellis posts
        for (const r of rows) {
          const tsp = r.bw === 6 ? 6 : 4;
          for (let x = 1 + r.ri; x < n; x += tsp) for (let y = r.bot + off(r, x); y < r.foot + off(r, x) && y < n; y++) {
            if (y >= 0) pset(bg, n, x, y, T0.obs[2]);
          }
          for (let x = 0; x < n; x++) {
            const o = off(r, x), top = r.top + o, bot = r.bot + o;
            for (let y = Math.max(0, top); y <= bot && y < n; y++) {
              const isFiber = y === top || y === bot || (r.bw === 6 && y === ((top + bot) >> 1));
              const isStitch = ((x + r.ri * 3) % 5 === 0);
              bg[y * n + x] = isFiber ? (isStitch ? T0.neon[3] : T0.neon[1]) : T0.obs[(x + y) % 3 === 0 ? 0 : 1];
            }
          }
        }
        const leafT = [T0.obs[0], T0.obs[1], T0.neon[0], T0.neon[2], T0.neon[3]];
        const woodT = [T0.obs[0], T0.obs[2], T0.neon[0], T0.neon[2], T0.neon[3]];
        const shirtT = [T0.obs[0], T0.obs[2], T0.neon[1], T0.neon[3]];
        const skinT = [T0.obs[1], T0.obs[3], T0.neon[2], T0.neon[3]];
        const hatT = [T0.obs[0], T0.obs[2], T0.neon[1], T0.neon[2], T0.neon[3]];

        return (t) => {
          const wind = handleVineInput(t);
          d.set(bg);
          // Animated glowing fiber-optic data packets racing along every vine row!
          for (let ri = 0; ri < rows.length; ri++) {
            const r = rows[ri], dirP = (ri & 1) ? -1 : 1;
            for (let k = 0; k < 3; k++) {
              const px = (((k * 17 + t * dirP * (13 + ri * 4)) % n) + n) % n;
              const ix = Math.floor(px), py = r.top + off(r, cl(ix, 0, n - 1));
              padd(d, n, ix, py, T0.neon[3], 0.95);
              padd(d, n, ix - dirP, py, T0.pulse, 0.75);
              padd(d, n, ix - dirP * 2, py, T0.neon[2], 0.4);
              if (r.bw === 6) {
                const py2 = r.bot + off(r, cl(ix, 0, n - 1));
                padd(d, n, (n - 1 - ix), py2, T0.pulse, 0.9);
                padd(d, n, (n - 1 - ix) + dirP, py2, T0.neon[2], 0.55);
              }
            }
          }
          // Signal Spire vertical pulse beacon
          if (estK === 'Signal Spire') {
            const ry = Math.floor(Math.max(1, hBase - 13) - ((t * 10) % 10));
            if (ry >= 0) { padd(d, n, hxC, ry, T0.pulse, 0.9); padd(d, n, hxC - 1, ry + 1, T0.neon[2], 0.45); padd(d, n, hxC + 1, ry + 1, T0.neon[2], 0.45); }
          }
          // Radiant fiber-optic bloom behind every front grape node cluster
          const br = 0.72 + 0.28 * Math.sin(t * 4.5);
          for (const b of front) {
            const bx = b.x, by = b.row.bot + off(b.row, b.x) + 3;
            for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
              const dist = Math.hypot(ox, oy);
              if (dist <= 3.3) padd(d, n, bx + ox, by + oy, T0.pulse, (1 - dist / 3.5) * 0.42 * br);
            }
          }
          drawCartAndPicker(t, wind, woodT, woodT, T0.node, leafT, shirtT, T0.obs, skinT, hatT, T0.pulse, T0.ink, T0.neon[2]);
          // Interactive gust shockwave sparks along fiber strands
          for (const gt of gustT) {
            const a = t - gt.t0; if (a > 1.2) continue;
            const rad = 2 + a * 14, life = 1 - a / 1.2;
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * TAU + a * 2;
              padd(d, n, gt.x + Math.cos(ang) * rad, gt.y + Math.sin(ang) * rad * 0.55, T0.neon[3], 0.9 * life);
            }
          }
        };
      }

      // ======================= LEGENDARY 1: QUICKSILVER VINES =======================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const chrK = LR.pick(['Vapor Chrome', 'Solar Mercury', 'Cobalt Alloy']);
        const surfK = LR.pick(['Liquid Ripples', 'Mirror Facets', 'Molten Veins']);
        const skyK = LR.pick(['Chrome Sun', 'Twin Moons', 'Laser Horizon']);
        T(g, 'Chrome', chrK); T(g, 'Surface', surfK); T(g, 'Skyline', skyK);
        const QPALS = {
          'Vapor Chrome': {
            sky: ramp(['#0b0e28', '#221c56', '#72288e', '#ff4cb4', '#4ef2ff']),
            chrome: ramp(['#0c1222', '#202e48', '#4e6488', '#9cb4d4', '#f2faff']),
            neonA: hx('#4ef2ff'), neonB: hx('#ff52bc'),
            grape: ramp(['#1a1834', '#464a74', '#8ea4cc', '#e2f4ff', '#ffffff']),
            ink: hx('#070a16'),
          },
          'Solar Mercury': {
            sky: ramp(['#100a20', '#321640', '#8c2644', '#ff5e48', '#ffda62']),
            chrome: ramp(['#100e1c', '#262438', '#585a74', '#a8b0c8', '#fffdf4']),
            neonA: hx('#ffce48'), neonB: hx('#ff4e58'),
            grape: ramp(['#241628', '#5c4658', '#a89cb0', '#f0ecf8', '#ffffff']),
            ink: hx('#090712'),
          },
          'Cobalt Alloy': {
            sky: ramp(['#060a1e', '#101e4a', '#244896', '#5698ff', '#d4f2ff']),
            chrome: ramp(['#090f22', '#1a2848', '#425e8c', '#90b4e0', '#eef8ff']),
            neonA: hx('#58b4ff'), neonB: hx('#b464ff'),
            grape: ramp(['#121e3e', '#324e84', '#78a2dc', '#d4ecff', '#ffffff']),
            ink: hx('#050814'),
          },
        };
        const Q0 = QPALS[chrK];
        const bg = new Uint32Array(n * n), mirrorMask = new Uint8Array(n * n);
        const sunX = houseSide < 0 ? n - 12 : 12, sunY = Math.max(4, skyEnd - 4);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < hillY[x]) {
            const u = cl(y / Math.max(1, skyEnd), 0, 1);
            let col = Q0.sky[cl(Math.floor(u * Q0.sky.length), 0, Q0.sky.length - 1)];
            if (skyK === 'Chrome Sun') {
              const dist = Math.hypot(x - sunX, y - sunY);
              if (dist < 4.8) {
                const slice = y > sunY && ((y - sunY) & 1) === 1;
                col = slice ? Q0.sky[1] : (y < sunY ? Q0.chrome[4] : Q0.neonA);
              } else if (dist < 8.5) col = addPk(col, Q0.neonB, (1 - dist / 8.5) * 0.45);
            } else if (skyK === 'Twin Moons') {
              const d1 = Math.hypot(x - sunX, y - sunY), d2 = Math.hypot(x - (sunX - 7), y - (sunY - 2));
              if (d1 < 3.4) col = (x - sunX) * sunSide > 0 ? Q0.chrome[4] : Q0.chrome[2];
              else if (d2 < 2.2) col = (x - (sunX - 7)) * sunSide > 0 ? Q0.neonA : Q0.chrome[1];
            } else {
              if (Math.abs(y - (hillY[x] - 1)) <= 1) col = addPk(col, Q0.neonA, 0.7);
            }
            bg[i] = col;
          } else {
            // Liquid chrome hillside & ground mirroring sky bands!
            const r = y - hillY[x];
            if (r === 0) bg[i] = Q0.chrome[4];
            else {
              const band = surfK === 'Mirror Facets'
                ? cl(Math.floor(((x * 0.3 + y * 0.7) % 10) / 2), 0, 4)
                : cl(Math.floor((r / 12) % 4), 0, 3);
              let col = y >= 40 ? Q0.chrome[1 + ((y - 40) % 3 === 0 ? 1 : 0)] : Q0.chrome[band > 2 ? 2 : 1];
              if (surfK === 'Molten Veins' && Math.abs(((x * 3 + y * 2) % 19) - 9) === 0) col = mix(col, Q0.neonB, 0.75);
              bg[i] = col;
              mirrorMask[i] = y >= 40 ? 2 : 1;
            }
          }
        }
        // Sculpted mirror-chrome estate on the ridge with crisp dark silhouette outline & neon horizon glint
        for (let y = hTop - 1; y <= hBase; y++) for (let x = hX0 - 1; x <= hX0 + hW; x++) {
          if (y < 0 || y >= n || x < 0 || x >= n) continue;
          const border = x === hX0 - 1 || x === hX0 + hW || y === hTop - 1;
          if (border) { bg[y * n + x] = Q0.ink; mirrorMask[y * n + x] = 0; continue; }
          const litSide = (x - hX0) * sunSide > (hW * 0.25) * sunSide;
          bg[y * n + x] = (x === hX0 || x === hX0 + hW - 1) ? Q0.chrome[3] : litSide ? Q0.chrome[2] : Q0.chrome[0];
          mirrorMask[y * n + x] = 0;
        }
        for (let r = 0; r < roofH; r++) {
          const y = hTop - roofH + r, inset = roofH - 1 - r;
          for (let x = hX0 - 1 + inset; x <= hX0 + hW - inset; x++) {
            const isRim = r === 0 || x === hX0 - 1 + inset || x === hX0 + hW - inset;
            pset(bg, n, x, y, r === 0 ? Q0.chrome[4] : isRim ? Q0.ink : r === roofH - 1 ? Q0.neonB : Q0.chrome[1]);
            if (y >= 0 && y < n && x >= 0 && x < n) mirrorMask[y * n + x] = 0;
          }
        }
        for (const wx of [hX0 + 3, hX0 + hW - 5]) for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) pset(bg, n, wx + q, hTop + 2 + r, Q0.neonA);
        // Sculpted chrome-foliage vine rows with razor-bright top specular bevels & liquid mirror band
        for (const r of rows) {
          const tsp = r.bw === 6 ? 6 : 4;
          for (let x = 1 + r.ri; x < n; x += tsp) for (let y = r.bot + off(r, x); y < r.foot + off(r, x) && y < n; y++) {
            if (y >= 0) { pset(bg, n, x, y, Q0.chrome[2]); mirrorMask[y * n + x] = 0; }
          }
          for (let x = 0; x < n; x++) {
            const o = off(r, x), top = r.top + o, bot = r.bot + o, mid = (top + bot) >> 1;
            for (let y = Math.max(0, top); y <= bot && y < n; y++) {
              let col;
              if (y === top) col = Q0.chrome[4];
              else if (y === top + 1) col = mix(Q0.chrome[3], Q0.neonA, 0.35);
              else if (r.bw === 6 && y === mid) col = mix(Q0.chrome[2], Q0.neonA, 0.25);
              else if (y === bot) col = mix(Q0.chrome[1], Q0.neonB, 0.4);
              else col = Q0.chrome[(x + y) % 4 === 0 ? 2 : 0];
              bg[y * n + x] = col;
              mirrorMask[y * n + x] = 0;
            }
          }
        }
        const leafQ = [Q0.chrome[0], Q0.chrome[1], Q0.chrome[2], Q0.chrome[3], Q0.chrome[4]];
        const shirtQ = [Q0.chrome[0], Q0.chrome[2], Q0.chrome[3], Q0.chrome[4]];
        const skinQ = [Q0.chrome[1], Q0.chrome[2], Q0.chrome[3], Q0.chrome[4]];

        return (t) => {
          const wind = handleVineInput(t);
          d.set(bg);
          // Animated liquid-quicksilver neon reflection bands rippling across steel ground & hill!
          const sweepX = (t * 14) % (n + 16) - 8;
          for (let y = skyEnd; y < n; y++) {
            const wave = Math.sin(y * 0.85 - t * 3.4) * 0.5 + 0.5;
            for (let x = 0; x < n; x++) {
              const mm = mirrorMask[y * n + x];
              if (!mm) continue;
              const rip = Math.sin(x * 0.24 + y * 0.7 - t * 3.2);
              if (mm === 2) {
                // Ground quicksilver mirror reflects neon sky bands + chrome sun pillar!
                const sunPillar = Math.abs(x - sunX + rip * 2.2) < 5.5;
                if (sunPillar && ((y + Math.floor(t * 4)) & 1)) {
                  d[y * n + x] = mix(d[y * n + x], Q0.chrome[4], 0.65);
                } else if (rip > 0.42) {
                  d[y * n + x] = mix(d[y * n + x], (y & 1) ? Q0.neonA : Q0.neonB, 0.52);
                } else if (wave > 0.78) {
                  d[y * n + x] = mix(d[y * n + x], Q0.chrome[3], 0.42);
                }
              } else if (surfK === 'Mirror Facets') {
                const df = Math.abs((x + y * 0.5) - sweepX);
                if (df < 3.5) padd(d, n, x, y, Q0.neonA, (1 - df / 3.5) * 0.55);
              } else if (rip > 0.68) {
                d[y * n + x] = mix(d[y * n + x], Q0.neonA, 0.4);
              }
            }
          }
          // Sliding chrome specular gleam along vine top rims
          const glX = Math.floor((t * 18) % n);
          for (const r of rows) {
            const gx = (glX + r.ri * 11) % n, gy = r.top + off(r, gx);
            if (gy >= 0 && gy < n) { pset(d, n, gx, gy, WHITE); if (gx + 1 < n) pset(d, n, gx + 1, gy, Q0.neonA); }
          }
          drawCartAndPicker(t, wind, Q0.chrome, Q0.chrome, Q0.grape, leafQ, shirtQ, Q0.chrome, skinQ, Q0.chrome, Q0.neonB, Q0.ink, null);
          // Razor-sharp white-hot chrome glints on front mercury grape bunches
          for (const b of front) {
            const gy = b.row.bot + off(b.row, b.x) + 2;
            if (Math.sin(t * 4.5 + b.p) > 0.55) { padd(d, n, b.x - 1, gy, WHITE, 0.9); padd(d, n, b.x, gy + 1, Q0.neonA, 0.65); }
          }
        };
      }

      // ======================= LEGENDARY 2: NEBULA HARVEST =======================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const nebK = LR.pick(['Carina Violet', 'Orion Crimson', 'Helix Cyan']);
        const planK = LR.pick(['Ringed Giant', 'Binary Worlds', 'Eclipse Corona']);
        const cosK = LR.pick(['Comet Trail', 'Star Clusters', 'Meteor Rain']);
        T(g, 'Nebula', nebK); T(g, 'Planet', planK); T(g, 'Cosmos', cosK);
        const NPALS = {
          'Carina Violet': {
            void: hx('#060516'), nebA: hx('#b83ee8'), nebB: hx('#3ed4ff'),
            planet: ramp(['#241648', '#522c84', '#9856ba', '#e6a8e8', '#fff0ff']),
            ring: ramp(['#6e4296', '#b882e0', '#ffd884']),
            rock: ramp(['#0a081e', '#161234', '#262052', '#42387c', '#7464b4']),
            grape: ramp(['#2c1052', '#64249e', '#aa4ce8', '#e69cff', '#fff4ff']),
            rim: hx('#e0a8ff'), star: hx('#f4f0ff'),
          },
          'Orion Crimson': {
            void: hx('#080614'), nebA: hx('#ea3e6e'), nebB: hx('#ff9e3c'),
            planet: ramp(['#341224', '#722638', '#be4e4a', '#f49a68', '#ffe4b4']),
            ring: ramp(['#883c34', '#da7c48', '#ffe088']),
            rock: ramp(['#100a1a', '#22142e', '#382246', '#5c3866', '#945e8e']),
            grape: ramp(['#420e28', '#8c1e44', '#de4262', '#ff928e', '#ffe8dc']),
            rim: hx('#ffc47c'), star: hx('#fff2dc'),
          },
          'Helix Cyan': {
            void: hx('#040a18'), nebA: hx('#24a8f0'), nebB: hx('#44ecc8'),
            planet: ramp(['#10264c', '#1e4e84', '#3c88be', '#84ccf0', '#e4faff']),
            ring: ramp(['#2c6e8e', '#58c4d8', '#c8f8ff']),
            rock: ramp(['#081022', '#12203c', '#20385e', '#385c8c', '#6896c8']),
            grape: ramp(['#0e3058', '#1e649c', '#3eaee0', '#96e8ff', '#ebffff']),
            rim: hx('#9ef4ff'), star: hx('#ecfbff'),
          },
        };
        const N0 = NPALS[nebK];
        const bg = new Uint32Array(n * n);
        const px0 = houseSide < 0 ? n - 12 : 12, py0 = Math.max(5, skyEnd - 5), pR = planK === 'Ringed Giant' ? 4.6 : 3.9;
        // Precompute deep swirling nebula clouds + ringed exoplanet!
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < hillY[x]) {
            const w1 = Math.sin(x * 0.14 + y * 0.22 + Math.sin(y * 0.18) * 1.6);
            const w2 = Math.cos(x * 0.11 - y * 0.19 + Math.cos(x * 0.15) * 1.5);
            const clA = smooth((w1 * 0.5 + 0.5) * (0.4 + 0.6 * (y / Math.max(1, skyEnd))));
            const clB = smooth((w2 * 0.5 + 0.5));
            let col = mix(N0.void, N0.nebA, clA * 0.52);
            col = mix(col, N0.nebB, clB * clA * 0.42);
            // Back half of planetary ring (behind planet)
            const dx = x - px0, dy = y - py0;
            const rx = dx * 0.88 + dy * 0.47, ry = -dx * 0.47 + dy * 0.88;
            const ringD = Math.hypot(rx / (pR * 2.15), ry / (pR * 0.55));
            const onRing = ringD > 0.72 && ringD < 1.12;
            const pDist = Math.hypot(dx, dy);
            if (onRing && ry < 0 && pDist > pR) col = mix(col, N0.ring[ringD > 0.92 ? 2 : 1], 0.82);
            // Eclipse Corona flare behind planet
            if (planK === 'Eclipse Corona' && pDist >= pR && pDist < pR + 4.5) {
              col = addPk(col, N0.ring[2], (1 - (pDist - pR) / 4.5) * 0.72);
            }
            // Planet body with banded gas-giant shading & shadow terminator
            if (pDist <= pR) {
              if (planK === 'Eclipse Corona' && pDist < pR - 0.7) col = N0.void;
              else {
                const lit = (dx * sunSide - dy * 0.5) / pR;
                const band = Math.sin(ry * 1.4) * 0.22;
                const lv = cl(Math.floor(((lit + 1) * 0.5 + band) * N0.planet.length), 0, N0.planet.length - 1);
                col = N0.planet[lv];
              }
            }
            // Front half of planetary ring (crossing in front of planet!)
            if (onRing && ry >= 0) col = mix(col, N0.ring[ringD > 0.92 ? 2 : 1], 0.92);
            // Binary companion moon
            if (planK === 'Binary Worlds') {
              const md = Math.hypot(x - (px0 - 8 * (px0 > n / 2 ? 1 : -1)), y - Math.max(2, py0 - 3));
              if (md < 1.8) col = N0.star;
              else if (md < 3.4) col = addPk(col, N0.nebB, (1 - md / 3.4) * 0.5);
            }
            bg[i] = col;
          } else {
            const r = y - hillY[x];
            if (r === 0) bg[i] = N0.rim; // bright starlight rim-glow along alien ridge!
            else if (y >= 40) bg[i] = N0.rock[K.hash(x, y, 27) < 0.14 ? 2 : y === 40 ? 2 : 1];
            else bg[i] = N0.rock[r < 3 ? 2 : 0];
          }
        }
        // Starlight-rimmed observatory estate on the ridge
        for (let y = hTop; y < hBase; y++) for (let x = hX0; x < hX0 + hW; x++) pset(bg, n, x, y, (x === hX0 || x === hX0 + hW - 1) ? N0.rock[3] : N0.rock[1]);
        for (let r = 0; r < roofH; r++) {
          const y = hTop - roofH + r, inset = roofH - 1 - r;
          for (let x = hX0 - 1 + inset; x <= hX0 + hW - inset; x++) pset(bg, n, x, y, r === 0 ? N0.rim : N0.rock[2]);
        }
        for (const wx of [hX0 + 3, hX0 + hW - 5]) for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) pset(bg, n, wx + q, hTop + 2 + r, N0.ring[2]);
        // Cosmic vine rows with glowing starlight foliage rims
        for (const r of rows) {
          const tsp = r.bw === 6 ? 6 : 4;
          for (let x = 1 + r.ri; x < n; x += tsp) for (let y = r.bot + off(r, x); y < r.foot + off(r, x) && y < n; y++) if (y >= 0) pset(bg, n, x, y, N0.rock[2]);
          for (let x = 0; x < n; x++) {
            const o = off(r, x), top = r.top + o, bot = r.bot + o;
            for (let y = Math.max(0, top); y <= bot && y < n; y++) {
              bg[y * n + x] = y === top ? N0.rim : y === top + 1 ? N0.rock[3] : N0.rock[(x + y) % 3 === 0 ? 0 : 1];
            }
          }
        }
        const stars = [];
        const nSt = cosK === 'Star Clusters' ? 38 : 22;
        for (let k = 0; k < nSt; k++) {
          const sx = LR.int(1, n - 2), sy = LR.int(0, Math.max(2, skyEnd - 1));
          const inEstate = sx >= hX0 - 1 && sx <= hX0 + hW && sy >= hTop - roofH && sy <= hBase;
          if (!inEstate && sy < hillY[sx] && Math.hypot(sx - px0, sy - py0) > pR + 1.2) stars.push({ x: sx, y: sy, p: LR.range(0, TAU), col: (k % 3 === 0) ? N0.nebB : (k % 3 === 1) ? N0.ring[2] : N0.star });
        }
        const stardust = [];
        for (let k = 0; k < 14; k++) stardust.push({ x: LR.range(2, n - 3), y: LR.range(skyEnd, n - 4), p: LR.range(0, TAU), vx: LR.range(-1.6, 1.6), vy: LR.range(-0.9, 0.9) });
        const leafN = [N0.rock[0], N0.rock[1], N0.rock[2], N0.rock[4], N0.rim];
        const shirtN = [N0.rock[0], N0.planet[1], N0.planet[2], N0.planet[4]];
        const skinN = [N0.rock[1], N0.rock[3], N0.planet[3], N0.star];
        const hatN = [N0.rock[0], N0.rock[2], N0.rock[3], N0.rim, N0.star];

        return (t) => {
          const wind = handleVineInput(t);
          d.set(bg);
          // Twinkling cosmic starfield
          for (const st of stars) {
            const tw = 0.45 + 0.55 * Math.sin(t * 3.4 + st.p);
            padd(d, n, st.x, st.y, st.col, tw);
          }
          // Sweeping comet or meteor rain across nebula sky
          if (cosK === 'Comet Trail') {
            const cx = (((t * 7.5) % (n + 18)) - 9), cy = 2 + cx * 0.16;
            for (let q = 0; q < 8; q++) {
              const tx = Math.round(cx - q * 1.2), ty = Math.round(cy - q * 0.22);
              if (tx >= 0 && tx < n && ty >= 0 && ty < hillY[tx]) padd(d, n, tx, ty, q === 0 ? WHITE : N0.nebB, 0.95 - q * 0.11);
            }
          } else if (cosK === 'Meteor Rain' || gustT.length) {
            for (let m0 = 0; m0 < 2; m0++) {
              const s = (t + m0 * 1.7) % 3.4;
              if (s < 0.75) {
                const mx = n - 4 - s * 24 - m0 * 10, my = 1 + s * 8;
                for (let q = 0; q < 5; q++) {
                  const tx = Math.round(mx + q * 1.3), ty = Math.round(my - q * 0.45);
                  if (tx >= 0 && tx < n && ty >= 0 && ty < hillY[tx]) padd(d, n, tx, ty, N0.star, 0.9 - q * 0.17);
                }
              }
            }
          }
          // Starlight halo behind glowing astral grape clusters
          for (const b of front) {
            const bx = b.x, by = b.row.bot + off(b.row, b.x) + 3;
            for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
              const dist = Math.hypot(ox, oy); if (dist <= 3.4) padd(d, n, bx + ox, by + oy, N0.nebA, (1 - dist / 3.6) * 0.44);
            }
          }
          drawCartAndPicker(t, wind, N0.rock, N0.rock, N0.grape, leafN, shirtN, N0.rock, skinN, hatN, N0.ring[2], N0.void, N0.nebB);
          // Drifting cosmic stardust motes
          for (const sd of stardust) {
            const sx = ((sd.x + Math.sin(t * 1.1 + sd.p) * 3 + t * sd.vx) % n + n) % n;
            const sy = cl(sd.y + Math.cos(t * 1.4 + sd.p) * 2, skyEnd, n - 3);
            const br = 0.4 + 0.6 * Math.sin(t * 4.2 + sd.p);
            if (br > 0.4) padd(d, n, sx, sy, (sd.p > 3 ? N0.nebB : N0.ring[2]), br * 0.85);
          }
        };
      }

      // ======================= STANDARD VINEYARD HARVEST =======================
      const rf = rareOf(g, 'Vineyard Harvest', 'Vintage Cask', 'Vineyard Fox');
      const E = extraOf(g, 'Vineyard Harvest');
      const borderK = g.home ? 'Wildflowers' : wpick(E, [['Wildflowers', 22], ['Lavender Row', 22], ['Sunflowers', 20], ['Rose Bushes', 18], ['Stone Wall', 18]]);
      const vSkyK = g.home ? 'Clear' : wpick(E, [['Clear', 22], ['Hot Air Balloon', 22], ['Distant Flock', 20], ['Sun Rays', 18], ['Crescent Moon', 18]]);
      T(g, 'Light', lightK); T(g, 'Grapes', grapeK); T(g, 'Estate', estateK); T(g, 'Detail', detailK);
      T(g, 'Border', borderK); T(g, 'Sky', vSkyK); T(g, 'Rare Find', rf.label);
      const L = VINE_LIGHT[lightK];
      const sky = L.sky, leaf = under(lightK === 'Autumn' ? AUTUMN_LEAF : LEAF, L), soil = under(SOIL, L);
      const hill = under(lightK === 'Autumn' ? AUTUMN_LEAF : HILL, L).map(c => mix(c, L.haze, 0.25));
      const stone = under(STONE, L), roof = under(ROOF, L), cyp = under(CYPRESS, L).map(c => mix(c, L.haze, 0.15));
      const grape = under(GRAPES[grapeK], L), wood = under(WOOD, L), wick = under(WICKER, L);
      const shirt = under(SHIRTS[shirtK], L), pants = under(PANTS, L), skin = under(SKIN[skinK], L);
      const hatR = hatK === 'Scarf' ? under(scarfBase, L) : under(STRAW, L);
      const ink = mix(L.amb, hx('#0e0c16'), 0.62), shut = mix(SHUTTERS[shutK], L.amb, 0.15);
      const band = under(ramp([bandHex]), L)[0];
      const litWin = lightK === 'Twilight' ? hx('#ffd678') : mix(L.amb, hx('#141020'), 0.5);

      const bg = new Uint32Array(n * n), skyMask = new Uint8Array(n * n);
      const paint = (dst, t, wind, live) => {
        if (!live) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) dst[y * n + x] = sky[cl(Math.floor(y / skyEnd * sky.length), 0, sky.length - 1)];
        if (live) for (const c of clouds) {
          const cx = ((c.x + t * 0.3) % (n + 20)) - 10;
          for (let y = Math.floor(c.y - c.h); y <= c.y + c.h; y++) for (let x = Math.floor(cx - c.w); x <= cx + c.w; x++) {
            if (x < 0 || y < 0 || x >= n || y >= n) continue;
            const nx = (x + 0.5 - cx) / c.w, ny = (y + 0.5 - c.y) / c.h; if (nx * nx + ny * ny > 1 || !skyMask[y * n + x]) continue;
            dst[y * n + x] = L.cloud[ny > 0.35 ? 0 : nx * sunSide > 0 && ny < 0 ? 2 : 1];
          }
        }
        if (!live) {
          if (lightK === 'Twilight') {
            for (let k = 0; k < 14; k++) {
              const sx = Math.floor(K.hash(k, 1, 51) * (n - 2)) + 1, sy = Math.floor(K.hash(k, 2, 51) * Math.max(1, skyEnd - 3));
              if (sy < hillY[sx]) dst[sy * n + sx] = hx('#d8e2ff');
            }
          }
          for (let x = 0; x < n; x++) for (let y = hillY[x]; y < n; y++) {
            const r = y - hillY[x];
            dst[y * n + x] = y >= 40 ? (y === 40 ? soil[2] : K.hash(x, y, 9) < 0.12 ? soil[1] : y > 44 ? soil[3] : soil[2]) : r === 0 ? hill[3] : r < 3 ? hill[2] : hill[1];
          }
          // Estate silhouette variations: Farmhouse, Windmill, Bell Tower, or Aqueduct!
          if (estateK === 'Farmhouse') {
            for (const cx of cypX) {
              const by = hillY[cl(cx, 0, n - 1)] + 1, ht = 11;
              for (let r = 0; r < ht; r++) { const hw = r < 2 ? 0 : r < 5 ? 1 : r < ht - 1 ? 1.5 : 1; for (let q = -Math.ceil(hw); q <= Math.floor(hw); q++) { const x = cx + q, y = by - ht + r; if (x >= 0 && x < n && y >= 0) dst[y * n + x] = cyp[q * sunSide > 0 ? 3 : q === 0 ? 2 : 1]; } }
            }
            for (let y = hTop; y < hBase; y++) for (let x = hX0; x < hX0 + hW; x++) {
              if (x < 0 || x >= n || y < 0) continue;
              const course = (y - hTop) % 2, brick = Math.floor((x + course * 2) / 3), light = (x - hX0) * sunSide > (hW / 2) * sunSide - (sunSide > 0 ? 0 : hW);
              let c = K.hash(brick, y, 3) < 0.25 ? stone[2] : stone[3]; if (sunSide > 0 ? x > hX0 + hW - 3 : x < hX0 + 2) c = stone[light ? 3 : 1];
              if ((x + course * 2) % 3 === 0 && K.hash(brick, y, 4) < 0.5) c = stone[2];
              dst[y * n + x] = c;
            }
            const win = [hX0 + 2, hX0 + hW - 5], wy = hTop + 2;
            for (const wx of win) for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) pset(dst, n, wx + q, wy + r, q === 1 ? litWin : shut);
            for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) pset(dst, n, (hX0 + (hW >> 1)) + q, hBase - 4 + r, wood[q ? 1 : 2]);
            for (let r = 0; r < roofH; r++) {
              const y = hTop - roofH + r, inset = roofH - 1 - r;
              for (let x = hX0 - 1 + inset; x <= hX0 + hW - inset; x++) pset(dst, n, x, y, r === 0 ? roof[4] : r === roofH - 1 ? roof[1] : (x + r) % 2 ? roof[3] : roof[2]);
            }
            const chx = hX0 + (houseSide < 0 ? hW - 4 : 3);
            for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) pset(dst, n, chx + q, hTop - roofH - 2 + r, stone[q === (sunSide > 0 ? 1 : 0) ? 3 : 2]);
          } else if (estateK === 'Windmill') {
            // Cylindrical stone windmill tower on ridge (animated wooden sails drawn live!)
            const wt = hBase - 10;
            for (let y = wt; y < hBase; y++) {
              const u = (y - wt) / 10, hw = Math.round(2.4 + u * 1.4);
              for (let q = -hw; q <= hw; q++) pset(dst, n, hxC + q, y, q * sunSide > 0 ? stone[4] : q * sunSide < -1 ? stone[1] : stone[3]);
            }
            for (let r = 0; r < 3; r++) for (let q = -(2 - r); q <= 2 - r; q++) pset(dst, n, hxC + q, wt - 1 - r, roof[r === 2 ? 4 : 2]);
            pset(dst, n, hxC, hBase - 2, wood[1]); pset(dst, n, hxC, hBase - 3, wood[2]);
            pset(dst, n, hxC, wt + 3, litWin);
          } else if (estateK === 'Bell Tower') {
            // Slender village campanile + two small flanking roofs
            const bt = hBase - 11;
            for (let y = bt; y < hBase; y++) for (let q = -2; q <= 2; q++) pset(dst, n, hxC + q, y, q * sunSide > 0 ? stone[4] : q * sunSide < 0 ? stone[2] : stone[3]);
            for (let q = -1; q <= 1; q++) { pset(dst, n, hxC + q, bt + 2, litWin); pset(dst, n, hxC + q, bt + 3, litWin); }
            for (let r = 0; r < 3; r++) for (let q = -(2 - r); q <= 2 - r; q++) pset(dst, n, hxC + q, bt - 1 - r, roof[3]);
            // Flanking village cottages
            for (const ox of [-6, 5]) {
              for (let y = hBase - 4; y < hBase; y++) for (let q = 0; q < 4; q++) pset(dst, n, hxC + ox + q, y, stone[2 + (q & 1)]);
              for (let q = -1; q < 5; q++) pset(dst, n, hxC + ox + q, hBase - 5, roof[2]);
              pset(dst, n, hxC + ox + 1, hBase - 2, litWin);
            }
          } else {
            // Stone Aqueduct spanning the ridge with repeated arches!
            const ay0 = skyEnd - 5;
            for (let x = 2; x < n - 2; x++) {
              const baseY = hillY[x] + 1, arch = (x % 8);
              pset(dst, n, x, ay0, stone[4]); pset(dst, n, x, ay0 + 1, stone[3]);
              for (let y = ay0 + 2; y < baseY; y++) {
                const pier = arch < 2 || (y === ay0 + 2 && (arch === 2 || arch === 7));
                if (pier) pset(dst, n, x, y, arch === 0 ? stone[3] : stone[2]);
              }
            }
          }
        }
        // Vine rows
        for (const r of rows) {
          const haze = r.bw === 0 ? 0.25 : r.bw === 3 ? 0.08 : 0;
          if (!live) {
            for (let x = 0; x < n; x++) {
              const o = off(r, x);
              for (let y = r.bot + o + 1; y <= r.foot + o && y < n; y++) if (y >= 0 && y < 40) {
                const rr = y - r.bot - o;
                dst[y * n + x] = y === r.foot + o ? soil[3] : r.bw === 6 && rr <= 2 ? mix(soil[0], leaf[0], 0.4) : r.bw === 6 && rr <= 5 ? soil[1] : soil[2];
              }
            }
            const tsp = r.bw === 6 ? 6 : 4;
            for (let x = 1 + r.ri; x < n; x += tsp) {
              const o = off(r, x), post = Math.floor(x / tsp) % 3 === 0, kink = K.hash(x, r.ri, 21) < 0.5 ? 1 : -1;
              for (let y = r.bot + o; y < r.foot + o && y < n; y++) if (y >= 0) {
                const xx = r.bw === 6 && !post && y < r.bot + o + 4 ? x + (y - r.bot - o > 1 ? kink : 0) : x;
                if (xx < 0 || xx >= n) continue;
                dst[y * n + xx] = post ? wood[3] : wood[1];
                if (r.bw === 6 && !post && xx + 1 < n) dst[y * n + xx + 1] = wood[sunSide > 0 ? 3 : 0];
              }
            }
            for (let x = 0; x < n; x++) {
              const o = off(r, x), top = r.top + o + (r.bw ? 1 : r.lump[x]), bot = r.bot + o;
              for (let y = Math.max(0, top); y <= bot && y < n; y++) {
                const c = r.bw ? leaf[1] : y === top ? leaf[3] : y === bot ? leaf[1] : (x + y) % 3 === 0 ? leaf[1] : leaf[2];
                dst[y * n + x] = mix(c, L.haze, haze);
              }
            }
          }
          for (const c of r.clumps) {
            if (live && !c.top) continue;
            const sw = c.top && live ? Math.round(Math.sin(t * 1.3 + c.p) * 0.5 * wind) : 0;
            if (live && !sw) continue;
            const cx = c.x + sw, cy = c.y + off(r, Math.round(c.x));
            for (let y = Math.floor(cy - c.ry); y <= cy + c.ry; y++) for (let x = Math.floor(cx - c.rx); x <= cx + c.rx; x++) {
              if (x < 0 || y < 0 || x >= n || y >= n || y > r.bot + off(r, x)) continue;
              const nx = (x + 0.5 - cx) / c.rx, ny = (y + 0.5 - cy) / c.ry; if (nx * nx + ny * ny > 1 || (live && ny > 0)) continue;
              const k = -ny * 0.8 + nx * sunSide * 0.5;
              dst[y * n + x] = mix(k > 0.55 ? (c.top && ny < -0.4 ? leaf[4] : leaf[3]) : k > -0.35 ? leaf[2] : leaf[1], L.haze, haze);
            }
          }
        }
      };
      paint(bg, 0, 0, false);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) skyMask[y * n + x] = y < hillY[x] && bg[y * n + x] === sky[cl(Math.floor(y / skyEnd * sky.length), 0, sky.length - 1)] ? 1 : 0;
      const flags = [hx('#d84a3c'), hx('#ecc44c'), hx('#467cc2'), hx('#f4ece0')];
      const dogX = cartSide > 0 ? cartX - 5 : cartX + cartW + 3;

      return (t) => {
        const wind = handleVineInput(t);
        d.set(bg);
        paint(d, t, wind, true);
        // Rotating windmill sails if Estate === 'Windmill'
        if (estateK === 'Windmill') {
          const hubX = hxC, hubY = hBase - 9, ang0 = t * (0.9 + wind * 0.45);
          for (let b = 0; b < 4; b++) {
            const ang = ang0 + b * Math.PI * 0.5, ex = Math.round(hubX + Math.cos(ang) * 6), ey = Math.round(hubY + Math.sin(ang) * 6);
            line(g, hubX, hubY, ex, ey, (x, y) => pset(d, n, x, y, wood[4]));
          }
          pset(d, n, hubX, hubY, wood[1]);
        }
        // Detail animations: Swallows, Harvest Bunting, or Farm Dog
        if (detailK === 'Swallows') {
          for (let k = 0; k < 3; k++) {
            const sx = (((k * 17 + t * (5.5 + k)) % (n + 10)) + (n + 10)) % (n + 10) - 5;
            const sy = Math.max(1, Math.round(3 + k * 2 + Math.sin(t * 2.5 + k * 2) * 1.4));
            const fl = Math.sin(t * 8 + k * 2) > 0 ? -1 : 1;
            pset(d, n, sx, sy, ink); pset(d, n, sx - 1, sy + fl, ink); pset(d, n, sx + 1, sy + fl, ink);
          }
        } else if (detailK === 'Bunting') {
          for (let x = 2; x < n - 2; x++) {
            const seg = x % 12, sag = Math.round(Math.sin(Math.PI * seg / 12) * 2 + Math.sin(t * 2 + x * 0.2) * 0.4 * wind);
            const by = rows[2].top - 2 + off(rows[2], x) + sag;
            pset(d, n, x, by, wood[1]);
            if (seg % 3 === 1) { pset(d, n, x, by + 1, flags[(x / 3 | 0) % 4]); pset(d, n, x, by + 2, flags[(x / 3 | 0) % 4]); }
          }
        } else if (detailK === 'Farm Dog') {
          const dy = groundY - 2, wag = Math.sin(t * 9) > 0 ? -1 : 0;
          const dc = under(ramp(['#4e301c', '#82502c', '#b47a46']), L);
          for (let q = -1; q <= 1; q++) { pset(d, n, dogX + q, dy, dc[1]); pset(d, n, dogX + q, dy - 1, dc[2]); }
          pset(d, n, dogX - 1, dy + 1, dc[0]); pset(d, n, dogX + 1, dy + 1, dc[0]);
          pset(d, n, dogX + (cartSide > 0 ? -2 : 2), dy - 2, dc[2]); // head
          pset(d, n, dogX + (cartSide > 0 ? 2 : -2), dy - 1 + wag, dc[1]); // wagging tail
        }
        drawCartAndPicker(t, wind, wood, wick, grape, leaf, shirt, pants, skin, hatR, band, ink, lightK === 'Twilight' ? hx('#ffbc5a') : null);
        if (lightK === 'Twilight') {
          for (let k = 0; k < 8; k++) {
            const fx = ((k * 7 + Math.sin(t * 1.1 + k) * 4) % n + n) % n, fy = cl(20 + (k * 5) % 22 + Math.cos(t * 1.4 + k) * 2, 14, n - 4);
            if (Math.sin(t * 4 + k * 2) > 0.2) padd(d, n, fx, fy, hx('#ffe278'), 0.85);
          }
        }

        // Extra diversity: Vineyard Sky accent
        if (vSkyK === 'Hot Air Balloon') {
          const bx = cl(Math.round((houseSide < 0 ? 39 : 11) + Math.sin(t * 0.45) * 3), 5, n - 6);
          const by = Math.max(4, Math.min(skyEnd - 6, 6)) + Math.round(Math.cos(t * 0.9) * 1.1);
          pset(d, n, bx, by - 2, hx('#e6463c')); pset(d, n, bx - 1, by - 1, hx('#f4cc48')); pset(d, n, bx, by - 1, hx('#e6463c')); pset(d, n, bx + 1, by - 1, hx('#f4cc48'));
          pset(d, n, bx - 1, by, hx('#e6463c')); pset(d, n, bx, by, hx('#fff0c8')); pset(d, n, bx + 1, by, hx('#e6463c'));
          pset(d, n, bx, by + 1, hx('#d47838')); pset(d, n, bx, by + 2, wood[2]);
        } else if (vSkyK === 'Distant Flock') {
          const fx0 = (((t * 3.8 + 6) % (n + 12)) + (n + 12)) % (n + 12) - 6;
          const wf = Math.sin(t * 8) > 0 ? -1 : 1;
          for (let k = 0; k < 3; k++) {
            const sx = Math.round(fx0 - k * 3), sy = 3 + k;
            if (sx >= 1 && sx < n - 1 && sy < skyEnd) { pset(d, n, sx, sy, ink); pset(d, n, sx - 1, sy + wf, ink); }
          }
        } else if (vSkyK === 'Sun Rays') {
          for (let q = 0; q < 3; q++) {
            const rx0 = sunSide > 0 ? n - 4 - q * 6 : 3 + q * 6;
            for (let y = 0; y < skyEnd; y++) {
              const rx = Math.round(rx0 - sunSide * y * 0.5);
              if (rx >= 0 && rx < n && skyMask[y * n + rx]) padd(d, n, rx, y, L.key, 0.2);
            }
          }
        } else if (vSkyK === 'Crescent Moon') {
          const mx = houseSide < 0 ? n - 8 : 8, my = 4;
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && (ox - 1) * (ox - 1) + (oy + 0.4) * (oy + 0.4) > 3.2) {
              const px = mx + ox, py = my + oy;
              if (px >= 0 && px < n && py >= 0 && py < skyEnd && skyMask[py * n + px]) pset(d, n, px, py, hx('#fff4d4'));
            }
          }
        }

        // Extra diversity: Foreground Border
        {
          const yB = n - 2;
          if (borderK === 'Wildflowers') {
            for (let x = 2; x < n - 2; x += 6) {
              pset(d, n, x, yB, leaf[2]); pset(d, n, x, yB - 1, (x & 4) ? hx('#fff078') : hx('#f498b4'));
            }
          } else if (borderK === 'Lavender Row') {
            for (let x = 1; x < n - 1; x += 3) {
              const sw = Math.sin(t * 2 + x) > 0.5 ? 1 : 0;
              pset(d, n, x, yB, leaf[2]); pset(d, n, x + sw, yB - 1, hx('#8a62c8')); pset(d, n, x + sw, yB - 2, hx('#b892ec'));
            }
          } else if (borderK === 'Sunflowers') {
            for (let x = 3; x < n - 3; x += 11) {
              pset(d, n, x, yB, leaf[2]); pset(d, n, x, yB - 1, leaf[3]);
              pset(d, n, x, yB - 2, hx('#4e2a14')); pset(d, n, x - 1, yB - 2, hx('#f8cc32')); pset(d, n, x + 1, yB - 2, hx('#f8cc32')); pset(d, n, x, yB - 3, hx('#ffe260'));
            }
          } else if (borderK === 'Rose Bushes') {
            for (let x = 3; x < n - 3; x += 9) {
              pset(d, n, x - 1, yB, leaf[1]); pset(d, n, x, yB, leaf[2]); pset(d, n, x + 1, yB, leaf[1]);
              pset(d, n, x, yB - 1, hx('#e23a4c')); pset(d, n, x + 1, yB - 1, hx('#ff828e'));
            }
          } else if (borderK === 'Stone Wall') {
            for (let x = 0; x < n; x++) {
              pset(d, n, x, n - 1, (x % 4 === 0) ? stone[1] : stone[2]);
              pset(d, n, x, n - 2, ((x + 2) % 4 === 0) ? stone[2] : stone[3]);
            }
          }
        }

        // Rare Find (Standard prints only): Tier 1 Vintage Cask / Tier 2 Vineyard Fox
        if (rf.tier === 1) {
          // Gleaming banded oak wine cask & crimson wax-sealed bottle beside the path!
          const cx0 = cl(cartSide > 0 ? 6 : n - 7, 5, n - 6), cy0 = n - 6;
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            if (Math.abs(ox) === 2 && Math.abs(oy) === 2) continue;
            const hoop = oy === -1 || oy === 1;
            pset(d, n, cx0 + ox, cy0 + oy, hoop ? hx('#c8a24a') : ox < 0 ? wood[3] : wood[2]);
          }
          pset(d, n, cx0 + 2, cy0, hx('#f4d878')); // brass spigot
          // Wine bottle with crimson wax seal & glint on top of cask
          pset(d, n, cx0, cy0 - 3, hx('#224628')); pset(d, n, cx0 + 1, cy0 - 3, hx('#366c3e'));
          pset(d, n, cx0, cy0 - 4, hx('#224628')); pset(d, n, cx0, cy0 - 5, hx('#d8323c'));
          if (Math.sin(t * 3.5) > 0.2) pset(d, n, cx0 + 1, cy0 - 4, hx('#fff4cc'));
        } else if (rf.tier === 2) {
          // Russet-orange Vineyard Fox trotting along the foreground path with fluffy white-tipped tail!
          const fx0 = cl(Math.round(n * 0.5 + Math.sin(t * 0.72) * 16), 6, n - 7);
          const fdir = Math.cos(t * 0.72) >= 0 ? 1 : -1;
          const step = (Math.floor(t * 6) & 1);
          const fy0 = n - 4 - step;
          const r1 = hx('#a83a18'), r2 = hx('#e06424'), r3 = hx('#f89848'), wh = hx('#f8f2e4');
          // Fluffy tail
          pset(d, n, fx0 - fdir * 3, fy0 - 1, r2); pset(d, n, fx0 - fdir * 4, fy0 - 1, wh);
          // Body & legs
          pset(d, n, fx0 - fdir * 2, fy0, r2); pset(d, n, fx0 - fdir, fy0, r3); pset(d, n, fx0, fy0, r2); pset(d, n, fx0 + fdir, fy0, r3);
          pset(d, n, fx0 - fdir + step, fy0 + 1, ink); pset(d, n, fx0 + fdir - step, fy0 + 1, ink);
          // Head, perked ears & snout
          pset(d, n, fx0 + fdir, fy0 - 1, r3); pset(d, n, fx0 + fdir * 2, fy0 - 1, r2); pset(d, n, fx0 + fdir * 3, fy0 - 1, ink);
          pset(d, n, fx0 + fdir, fy0 - 2, r1); pset(d, n, fx0 + fdir * 2, fy0 - 2, r1);
          pset(d, n, fx0 + fdir * 2, fy0, wh); // white cheek
        }
      };
    },
  });

  // ---------------------------------------------------------------- Apple Orchard
  const ORCH_LIGHT = {
    Afternoon: {
      sky: ramp(['#4a88d0', '#62a0dc', '#84b8e6', '#a8cdee', '#cfe2f2']), cloud: ramp(['#a8bede', '#e2ecf6', '#f8fcff']),
      amb: hx('#3a4a7a'), key: hx('#fff2d0'), sh: 0.12, lt: 0.18, haze: hx('#b4cce0'),
    },
    Morning: {
      sky: ramp(['#7090c6', '#8eaad4', '#aec0de', '#cfd6e0', '#eee2d2']), cloud: ramp(['#b4bcd4', '#e6e2e6', '#fff4ea']),
      amb: hx('#56648e'), key: hx('#fff0d8'), sh: 0.22, lt: 0.16, haze: hx('#ccd4e0'),
    },
    Golden: {
      sky: ramp(['#5a6aa8', '#7e7eae', '#b48ea4', '#e4aa8a', '#f8cc8e']), cloud: ramp(['#8a7a9e', '#e6a690', '#ffdca4']),
      amb: hx('#3e3466'), key: hx('#ffc47a'), sh: 0.3, lt: 0.36, haze: hx('#d8b0a0'),
    },
    Autumn: {
      sky: ramp(['#4c7cb6', '#6c98ca', '#94b6dc', '#c2d2e4', '#eadec8']), cloud: ramp(['#b8c2d6', '#e6e4e8', '#fff8ee']),
      amb: hx('#444068'), key: hx('#ffda96'), sh: 0.2, lt: 0.26, haze: hx('#d8cbb6'),
    },
    Blossom: {
      sky: ramp(['#5a98dc', '#7cb2e8', '#a2caf0', '#c8dff6', '#ecf0f8']), cloud: ramp(['#c2d0e6', '#ebf0f8', '#fff8fa']),
      amb: hx('#4c5c88'), key: hx('#fff2ea'), sh: 0.14, lt: 0.2, haze: hx('#d4dce8'),
    },
  };
  const APPLES = {
    Red: ramp(['#4a121a', '#8a2024', '#c4302e', '#ec5a44', '#ffb08a']),
    Golden: ramp(['#4a3a10', '#86681a', '#c8a028', '#ecd04a', '#fcf2a4']),
    Blush: ramp(['#4a1a14', '#8a3a1e', '#c8682a', '#eaa440', '#fce08a']),
    Green: ramp(['#264216', '#426e20', '#6ca430', '#9ece4e', '#dcf496']),
  };
  const ORCH_LEAF = ramp(['#132a1c', '#1e4024', '#2e5a2a', '#447a32', '#6a9e3e']);
  const ORCH_AUTUMN = ramp(['#461812', '#7a2c16', '#b44c1c', '#df7e2a', '#f6ba4c']);
  const BARK = ramp(['#24181a', '#3a2622', '#56392c', '#74523a', '#94704e']);
  const MEADOW = ramp(['#24401e', '#355c24', '#4c7a2c', '#6a9a36', '#94bc4c']);

  add({
    name: 'Apple Orchard', countTraits: ["Branch","Meadow","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the canopy to shake loose bouncing apples & leaves (or tap grass to kick windfalls); drag to rustle wind through the tree.',
    recipe: 'A big apple tree in afternoon, morning, golden, autumn or blossom light, hung with red, golden, blush or green apples and a wooden ladder leaning in. A picker drops apples into the basket while a hedgehog, songbird, cider crate or split fence animates the orchard. Tap to shake branches or drag a breeze. In homage to the Windfalls collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Apple Orchard', ['Crystal Frost', 'Holo-Deck Orchard', 'Vector-Lock Orchard']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Fixed R draws so R never shifts
      const seasonK = g.home ? 'Afternoon' : wpick(R, [['Afternoon', 2.4], ['Golden', 2.4], ['Morning', 2.1], ['Blossom', 1.6], ['Autumn', 1.8]]);
      const appleK = g.home ? 'Red' : wpick(R, [['Red', 2.6], ['Golden', 2.0], ['Blush', 2.0], ['Green', 1.8]]);
      const treeK = g.home ? 'Wide Dome' : wpick(R, [['Wide Dome', 3], ['Tall Crown', 2], ['Twin Boughs', 2], ['Hilltop', 1.6]]);
      const propK = g.home ? 'Classic' : wpick(R, [['Classic', 2.5], ['Cider Crate', 2.2], ['Hedgehog', 2.2], ['Songbird', 2], ['Split Fence', 1.8]]);
      const shirtK = g.home ? 'Indigo' : R.pick(Object.keys(SHIRTS));
      const skinK = g.home ? 'Tan' : R.pick(['Tan', 'Brown', 'Light']);
      const sunSide = g.home ? -1 : R.sign(), ladSide = g.home ? 1 : R.sign();
      const nAp = g.home ? 16 : R.int(12, 18);
      const bandHex = R.pick(['#b83a32', '#2e5a9a', '#2e6a4a']);
      const tx = g.home ? 21 : R.int(17, 33), gy = 44, horizon = g.home ? 33 : R.int(30, 35);
      const crx = treeK === 'Tall Crown' ? R.range(17, 21) : (g.home ? 25 : R.range(21, 26));
      const cry = treeK === 'Tall Crown' ? R.range(16, 18) : (g.home ? 15 : R.range(13, 16));
      const ccy = treeK === 'Tall Crown' ? 14 : (g.home ? 16 : R.range(14, 18));
      const ccx = tx + (g.home ? 2 : R.range(-4, 4));
      const lx0 = cl(tx + ladSide * (g.home ? 9 : R.int(8, 11)), 3, n - 7), ltop = g.home ? 13 : R.int(12, 16), lean = -ladSide * 3, lw = 4;
      const footY = g.home ? 31 : R.int(30, 32);
      const t0Mult = g.home ? 3.4 : R.range(0, 6);
      const nl = g.home ? 2 : R.int(1, 3);
      const lying = [];
      for (let k = 0; k < nl; k++) {
        let lx = R.int(4, n - 6), ly = R.int(gy + 1, n - 4);
        if (lying.some(l => Math.abs(l.x - lx) < 6)) lx = (lx + 11) % (n - 10) + 4;
        lying.push({ x: lx, y: ly });
      }
      const nc = g.home ? 2 : R.int(1, 3);
      const clouds = []; for (let k = 0; k < nc; k++) clouds.push({ x: R.range(0, n + 20), y: R.range(2, 10), w: R.range(5, 9), h: R.range(1.4, 2.2) });

      const inDome = (x, y, s) => {
        if (treeK === 'Twin Boughs') {
          const a = ((x + 0.5 - (ccx - 8)) / (crx * 0.62 * s)) ** 2 + ((y + 0.5 - (ccy + 1)) / (cry * 0.85 * s)) ** 2;
          const b = ((x + 0.5 - (ccx + 8)) / (crx * 0.62 * s)) ** 2 + ((y + 0.5 - (ccy - 1)) / (cry * 0.85 * s)) ** 2;
          return a < 1 || b < 1;
        }
        const nx = (x + 0.5 - ccx) / (crx * s), ny = (y + 0.5 - ccy) / (cry * s);
        return nx * nx + ny * ny < 1;
      };
      const clumps = [];
      for (let y = ccy - cry, row = 0; y < ccy + cry; y += 3.4, row++)
        for (let x = ccx - crx + (row & 1) * 2.5; x < ccx + crx; x += 5) {
          const cx = x + R.range(-1, 1), cy = y + R.range(-0.8, 0.8);
          if (!inDome(cx, cy, 0.95)) continue;
          clumps.push({ x: cx, y: cy, rx: R.range(3, 4), ry: R.range(2.3, 3) });
        }
      const apples = [];
      for (let tries = 0; apples.length < nAp && tries < 400; tries++) {
        const x = Math.round(ccx + R.range(-0.85, 0.85) * crx), y = Math.round(ccy + Math.sqrt(R()) * cry * 0.85 - cry * 0.55);
        if (!inDome(x, y, 0.82) || x < 2 || x > n - 4 || y < 3) continue;
        if (apples.some(a => Math.abs(a.x - x) < 4 && Math.abs(a.y - y) < 4)) continue;
        apples.push({ x, y, stem: R() < 0.6 });
      }
      const railX = (y, side) => Math.round(lx0 + side * lw + lean * (gy + 1 - y) / (gy + 1 - ltop));
      const pxAt = Math.round((railX(footY, 0) + railX(footY, 1)) / 2) + (ladSide > 0 ? 1 : 0);
      const reachable = apples.filter(a => Math.abs(a.x - pxAt) < 10 && a.y > footY - 22 && a.y < footY - 7).slice(0, 6);
      const loose = apples.filter(a => !reachable.includes(a));
      const P0 = 5.6, t0 = t0Mult * P0, nr = reachable.length;
      const bX = cl(lx0 + ladSide * (lw + 4) - (ladSide < 0 ? 6 : 0), 1, n - 8), bY = gy - 1, bW = 7, cap = 9;
      const fallEvery = 9.5, windOf = k => K.hash(k, 77, nAp);

      const farTrees = [];
      for (let x = R.range(-2, 3); x < n + 4; x += R.range(5, 8)) farTrees.push({ x, r: R.range(2, 3), h: horizon, near: 0 });
      for (let x = R.range(-3, 3); x < n + 4; x += R.range(8, 11)) farTrees.push({ x, r: R.range(3, 3.8), h: horizon + 5, near: 1 });

      const Ly = K.layer(n), La = K.layer(n);
      const extra = [], puffs = [], kicks = [];
      let oTapSeq = 0;

      function gone(a, t) {
        const tt = t + t0, c = Math.floor(tt / P0);
        if (nr) for (let k = c - 2; k <= c; k++) { if (k < 0) continue; if (reachable[k % nr] === a && tt - k * P0 > 1.6 && tt - k * P0 < 1.6 + 2 * P0) return true; }
        const kNow = Math.floor((t + 3) / fallEvery);
        for (let k = Math.max(0, kNow - 3); k <= kNow; k++) { const s = t - (k * fallEvery - 3 + windOf(k) * 4); if (s >= 0 && s < 28 && loose[Math.floor(K.hash(k, 3, nAp) * loose.length)] === a) return true; }
        for (const e of extra) if (e.a === a && t >= e.t0 && t - e.t0 < 30) return true;
        return false;
      }
      const fallPos = (a, s, ly, dir, roll) => {
        const fall = Math.sqrt(2 * Math.max(1, ly - a.y) / 70);
        if (s < fall) return { x: a.x, y: a.y + 35 * s * s, spin: 0 };
        const u = s - fall, hop = u < 0.35 ? 2.4 * Math.sin(Math.PI * u / 0.35) : 0, dist = roll * (1 - Math.exp(-u * 1.4));
        return { x: a.x + dir * dist, y: ly - hop, spin: dist / 1.3 };
      };
      const buildTrunk = (barkR) => {
        const trunk = new Uint32Array(n * n);
        const limb = (x0, y0, x1, y1, w0, w1) => {
          const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
          for (let s = 0; s <= steps; s++) {
            const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, w = w0 + (w1 - w0) * u;
            for (let q = -w / 2; q < w / 2; q += 0.5) {
              const px = Math.round(x + q), py = Math.round(y);
              if (px >= 0 && px < n && py >= 0 && py < n) { const k = (q / w + 0.5) * sunSide; trunk[py * n + px] = k > 0.25 ? barkR[3] : k > -0.1 ? barkR[2] : barkR[1]; }
            }
          }
        };
        limb(tx, gy + 1, tx, 31, 6, 4.5);
        limb(tx - 0.5, gy + 1, tx - 0.5, gy - 1, 9, 6);
        limb(tx, 32, tx - 9, 18, 3.5, 2);
        limb(tx, 32, tx + 10, 19, 3.5, 2);
        limb(tx, 31, tx + 1, 12, 3, 2);
        for (let y = 30; y <= gy + 1; y++) for (let x = tx - 4; x <= tx + 4; x++) {
          const i = y * n + x; if (x >= 0 && x < n && trunk[i] && K.hash(x, y >> 2, 13) < 0.3 && trunk[i] !== barkR[3]) trunk[i] = barkR[0];
        }
        return trunk;
      };
      const makeDrawApple = (apR, barkC) => (Lr, x, y, spin = 0, stem = false) => {
        x = Math.round(x); y = Math.round(y);
        const hl = [[1 - sunSide, 0], [1 - sunSide, 1], [1, 1], [1, 0]][((Math.floor(spin) % 4) + 4) % 4];
        for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
          const corner = (r === 0 || r === 2) && (q === 0 || q === 2);
          lp(Lr, x + q, y + r, q === hl[0] && r === hl[1] ? apR[4] : corner ? (r === 2 ? apR[1] : apR[2]) : r === 2 ? apR[2] : apR[3]);
        }
        if (stem) lp(Lr, x + 1, y - 1, barkC);
      };
      const handleOrchInput = (t) => {
        for (const tp of g.input.taps()) {
          const x = tp.x * n, y = tp.y * n;
          oTapSeq++;
          if (y >= gy - 3) {
            kicks.push({ x, y, t0: t });
          } else {
            let best = null, bd = 1e9;
            for (const a of loose) { const dd2 = Math.hypot(a.x - x, a.y - y); if (dd2 < bd && !gone(a, t)) { bd = dd2; best = a; } }
            extra.push({ t0: t, a: bd < 18 ? best : null, x, y });
          }
          for (let k = 0; k < 5; k++) puffs.push({ x: x + (K.hash(oTapSeq, k, 31) - 0.5) * 6, y: y + (K.hash(oTapSeq, k, 32) - 0.5) * 4, vx: (K.hash(oTapSeq, k, 33) - 0.5) * 10, vy: 2 + K.hash(oTapSeq, k, 34) * 5, t0: t, p: k });
        }
        if (g.input.down && g.input.inside) {
          oTapSeq++;
          if ((oTapSeq & 1) === 0) puffs.push({ x: g.input.x * n, y: g.input.y * n, vx: (g.input.x - 0.5) * 14 + 3, vy: 2.5 + K.hash(oTapSeq, 7, 35) * 3, t0: t, p: oTapSeq });
        }
        while (extra.length > 12) extra.shift();
        while (puffs.length > 26) puffs.shift();
        while (kicks.length > 6) kicks.shift();
      };

      const renderOrchForeground = (t, canopy, apR, leafR, barkR, woodR, wickR, shirtR, pantsR, skinR, hatR, bandC, inkC, drawApple, particleCol, snowMode) => {
        const tt = t + t0;
        const shakes = extra.filter(e => t - e.t0 < 1);
        const dragOn = g.input.down && g.input.inside, dragX = g.input.x * n, dragY = g.input.y * n;
        for (let y = 0; y < n; y++) {
          const sway = Math.round(Math.sin(t * 0.8 + y * 0.12) * 0.7 * Math.max(0, 1 - (y - (ccy - cry)) / (cry * 1.4)));
          for (let x = 0; x < n; x++) {
            let dx = sway;
            for (const e of shakes) if (Math.abs(x - e.x) < 8 && Math.abs(y - e.y) < 6) dx += Math.round(Math.sin((t - e.t0) * 30) * (1 - (t - e.t0)));
            if (dragOn && Math.abs(x - dragX) < 7 && Math.abs(y - dragY) < 6) dx += Math.round(Math.sin(t * 22 + y) * 1.2);
            const sx = x - dx; if (sx < 0 || sx >= n) continue;
            const c = canopy[y * n + sx]; if (c) d[y * n + x] = c;
          }
        }
        La.d.fill(0);
        for (const a of apples) if (!gone(a, t)) {
          let dx = Math.round(Math.sin(t * 0.8 + a.y * 0.12) * 0.7 * Math.max(0, 1 - (a.y - (ccy - cry)) / (cry * 1.4)));
          for (const e of shakes) if (Math.abs(a.x - e.x) < 8 && Math.abs(a.y - e.y) < 6) dx += Math.round(Math.sin((t - e.t0) * 30) * (1 - (t - e.t0)));
          drawApple(La, a.x - 1 + dx, a.y - 1, 0, a.stem);
        }
        K.commit(g, La, mix(leafR[0], inkC, 0.5));
        La.d.fill(0);
        for (const l of lying) {
          let hop = 0;
          for (const kk of kicks) { const s = t - kk.t0; if (s >= 0 && s < 0.7 && Math.abs(l.x - kk.x) < 14) hop = Math.max(hop, Math.sin(Math.PI * s / 0.7) * 4); }
          drawApple(La, l.x, l.y - hop, hop * 1.5, false);
        }
        const kNow = Math.floor((t + 3) / fallEvery);
        for (let k = Math.max(0, kNow - 5); k <= kNow; k++) {
          const s = t - (k * fallEvery - 3 + windOf(k) * 4); if (s < 0 || s > 25 || !loose.length) continue;
          const a = loose[Math.floor(K.hash(k, 3, nAp) * loose.length)], dir = a.x < tx ? -1 : 1;
          const p = fallPos(a, s, gy + 1 + Math.floor(K.hash(k, 5) * 3), dir, 8 + K.hash(k, 6) * 10);
          drawApple(La, p.x - 1, p.y - 2, p.spin);
        }
        for (const e of extra) if (e.a) { const s = t - e.t0; if (s < 25) { const p = fallPos(e.a, s, gy + 2, e.a.x < tx ? -1 : 1, 10); drawApple(La, p.x - 1, p.y - 2, p.spin); } }
        // Ladder
        for (let y = ltop; y <= gy + 1; y++) for (const side of [0, 1]) { const x = railX(y, side); if (x >= 0 && x < n) d[y * n + x] = woodR[side ? 2 : 3]; }
        for (let y = ltop + 2; y <= gy; y += 3) for (let x = railX(y, 0) + 1; x < railX(y, 1); x++) if (x >= 0 && x < n) d[y * n + x] = woodR[4];
        // Picker
        const c = Math.floor(tt / P0), tc = tt - c * P0, target = nr ? reachable[((c % nr) + nr) % nr] : null;
        let reach = null, held = null;
        const sh = { x: pxAt - ladSide * 2, y: footY - 8 };
        if (target) {
          const hold = { x: pxAt + ladSide * 3, y: footY - 6 };
          if (tc < 1.6) { const u = smooth(tc / 1.3); reach = { x: Math.round(sh.x + (target.x - sh.x) * u), y: Math.round(sh.y + (target.y - sh.y) * u) }; if (tc > 1.3) held = reach; }
          else if (tc < 2.6) { const u = smooth((tc - 1.6) / 0.8); reach = { x: Math.round(target.x + (hold.x - target.x) * u), y: Math.round(target.y + (hold.y - target.y) * u) }; held = reach; }
          else if (tc < 3.1) { reach = hold; held = hold; }
        }
        Ly.d.fill(0);
        picker(Ly, { x: pxAt, y: footY + 1, face: -ladSide, lit: sunSide, step: 0, shirt: shirtR, pants: pantsR, skin: skinR, hat: hatR, scarf: false, band: bandC, hair: mix(skinR[0], hx('#1a1210'), 0.5), eye: inkC, reach });
        K.commit(g, Ly, inkC);
        const landed = Math.floor((tt - 3.1 - 0.9) / P0) + 1, fill = cl(landed / cap, 0, 1);
        basket(La, bX, bY - 3, bW, fill, wickR, apR, true);
        if (held) drawApple(La, held.x - 1, held.y - 1, 0);
        if (target && tc >= 3.1) {
          const s = tc - 3.1, from = { x: pxAt + ladSide * 3, y: footY - 6 }, toX = bX + bW / 2, toY = bY - 4 - Math.round(fill * 3);
          const fall = Math.sqrt(2 * Math.max(1, toY - from.y) / 70);
          if (s < fall) { const u = s / fall; drawApple(La, from.x + (toX - from.x) * u - 1, from.y + 35 * s * s - 1, 0); }
          else if (landed >= cap) { const p = fallPos({ x: toX, y: toY }, s - fall + 0.01, gy + 2, ladSide, 12); drawApple(La, p.x - 1, p.y - 2, p.spin); }
        }
        K.commit(g, La, inkC);
        // Interactive leaf/petal/snow puffs
        for (const pf of puffs) {
          const s = t - pf.t0; if (s < 0 || s > 2.2) continue;
          const px = pf.x + pf.vx * s + Math.sin(s * 5 + pf.p) * 1.8, py = pf.y + pf.vy * s;
          if (py < n - 1) { pset(d, n, px, py, particleCol); if (snowMode) pset(d, n, px + 1, py, WHITE); }
        }
      };

      // ======================= LEGENDARY 0: CRYSTAL FROST =======================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const frostK = LR.pick(['Glacier Cyan', 'Aurora Borealis', 'Rose Frost']);
        const fruitK = LR.pick(['Ruby Ice', 'Gold Crystal', 'Sapphire Gem']);
        const weathK = LR.pick(['Flurries', 'Blizzard Gust', 'Starlight']);
        T(g, 'Frost', frostK); T(g, 'Fruit', fruitK); T(g, 'Winter', weathK);
        const FPALS = {
          'Glacier Cyan': { sky: ramp(['#0b1838', '#142c5c', '#224884', '#3870b0', '#64a2d8']), ice: ramp(['#1a3e64', '#2e6a98', '#58a6d4', '#9cd8f4', '#e4f8ff']), snow: ramp(['#426490', '#6a92bc', '#9ec2e2', '#cfe8fa', '#f2faff']), glow: hx('#58e8ff') },
          'Aurora Borealis': { sky: ramp(['#081428', '#102844', '#184462', '#26687e', '#4498a4']), ice: ramp(['#1c445c', '#32728e', '#5caecc', '#a2dff0', '#e8fcff']), snow: ramp(['#3a647c', '#6294aa', '#96c4d6', '#c8e8f2', '#f0fcff']), glow: hx('#74f0d0') },
          'Rose Frost': { sky: ramp(['#1c1234', '#342054', '#583276', '#8a5092', '#c47ca8']), ice: ramp(['#363464', '#585896', '#8a8cc8', '#c2c8ee', '#f0f4ff']), snow: ramp(['#5a5684', '#8684b0', '#b6b8da', '#dce0f4', '#f8f8ff']), glow: hx('#f4a2d8') },
        };
        const FRUITS = {
          'Ruby Ice': ramp(['#520e28', '#981a44', '#dc3462', '#ff7094', '#ffd0e0']),
          'Gold Crystal': ramp(['#66420e', '#aa741c', '#e6b034', '#ffe070', '#fff8c8']),
          'Sapphire Gem': ramp(['#12246a', '#2244a8', '#3c74e4', '#7cb4ff', '#d8ecff']),
        };
        const F0 = FPALS[frostK], apF = FRUITS[fruitK];
        const barkF = ramp(['#1c2a44', '#304668', '#4c6890', '#7898be', '#b0cce8']);
        const inkF = hx('#0c142a');
        const bg = new Uint32Array(n * n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let col = y < horizon ? F0.sky[cl(Math.floor(y / horizon * F0.sky.length), 0, F0.sky.length - 1)] : y < gy ? F0.snow[y === horizon ? 3 : 2] : F0.snow[K.hash(x, y, 5) < 0.16 ? 2 : y === gy ? 4 : 3];
          if (frostK === 'Aurora Borealis' && y < horizon - 4) {
            const ay = 7 + Math.sin(x * 0.16) * 2.5;
            if (Math.abs(y - ay) < 3.2) col = addPk(col, F0.glow, (1 - Math.abs(y - ay) / 3.2) * 0.55);
          }
          bg[y * n + x] = col;
        }
        // Stars
        for (let k = 0; k < 20; k++) { const sx = LR.int(1, n - 2), sy = LR.int(1, horizon - 3); bg[sy * n + sx] = hx('#eef8ff'); }
        // Frosted far orchard silhouettes
        for (const f of farTrees) for (let y = Math.floor(f.h - f.r * 1.6); y <= f.h + 1; y++) for (let x = Math.floor(f.x - f.r); x <= f.x + f.r; x++) {
          if (x < 0 || x >= n || y < 0) continue;
          const nx = (x + 0.5 - f.x) / f.r, ny = (y + 0.5 - (f.h - f.r * 0.7)) / f.r;
          if (nx * nx + ny * ny <= 1) bg[y * n + x] = ny < -0.2 ? F0.snow[3] : F0.ice[1];
        }
        const trunkF = buildTrunk(barkF);
        for (let i = 0; i < n * n; i++) if (trunkF[i]) bg[i] = trunkF[i];
        // Crystalline faceted ice canopy + hanging icicles
        const canopy = new Uint32Array(n * n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inDome(x, y, 0.84)) canopy[y * n + x] = F0.ice[0];
        for (const c of clumps) for (let y = Math.floor(c.y - c.ry); y <= c.y + c.ry; y++) for (let x = Math.floor(c.x - c.rx); x <= c.x + c.rx; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const nx = (x + 0.5 - c.x) / c.rx, ny = (y + 0.5 - c.y) / c.ry; if (nx * nx + ny * ny > 1) continue;
          // Faceted diamond crystal shading
          const facet = ((Math.floor(x / 3) + Math.floor(y / 3)) & 1) ? 0.35 : -0.15;
          const k = -ny * 0.75 + nx * sunSide * 0.55 + facet;
          canopy[y * n + x] = k > 0.72 ? F0.ice[4] : k > 0.2 ? F0.ice[3] : k > -0.35 ? F0.ice[2] : F0.ice[1];
        }
        // Icicles along lower edge of canopy
        for (let x = 4; x < n - 4; x += 3) {
          let bot = -1; for (let y = ccy; y < n - 4; y++) if (canopy[y * n + x]) bot = y;
          if (bot > 0 && K.hash(x, bot, 91) < 0.75) {
            const len = 2 + (x % 3);
            for (let r = 1; r <= len; r++) if (bot + r < n) canopy[(bot + r) * n + x] = r === len ? F0.ice[4] : F0.ice[3];
          }
        }
        const flakes = [];
        const nFl = weathK === 'Blizzard Gust' ? 36 : weathK === 'Flurries' ? 22 : 14;
        for (let k = 0; k < nFl; k++) flakes.push({ x: LR.range(0, n), y: LR.range(0, n), vx: weathK === 'Blizzard Gust' ? LR.range(-12, -7) : LR.range(-1.5, 1.5), vy: weathK === 'Starlight' ? 0 : LR.range(3.5, 7), p: LR.range(0, TAU) });
        const drawAppleF = makeDrawApple(apF, barkF[1]);
        const shirtF = ramp(['#1a2848', '#2a4270', '#4468a2', '#749cd4']);
        const skinF = ramp(['#3a2c38', '#685060', '#967888', '#c4a6b4']);

        return (t) => {
          handleOrchInput(t);
          d.set(bg);
          renderOrchForeground(t, canopy, apF, F0.ice, barkF, barkF, barkF, shirtF, F0.ice, skinF, F0.snow, apF[2], inkF, drawAppleF, F0.ice[4], true);
          for (const f of flakes) {
            if (weathK === 'Starlight') {
              if (Math.sin(t * 4 + f.p) > 0.45) padd(d, n, f.x, f.y, F0.ice[4], 0.85);
            } else {
              const fx = (((f.x + t * f.vx + Math.sin(t * 2 + f.p) * 1.4) % n) + n) % n;
              const fy = (((f.y + t * f.vy) % n) + n) % n;
              pset(d, n, fx, fy, F0.snow[4]);
            }
          }
        };
      }

      // ======================= LEGENDARY 1: HOLO-DECK ORCHARD =======================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const projK = LR.pick(['Cyan & Gold', 'Solar Amber', 'Plasma Violet']);
        const emitK = LR.pick(['Ring Plinth', 'Tri-Projector', 'Anti-Grav Pad']);
        const sigK = LR.pick(['Scan Sweep', 'Glitch Pulse', 'Data Rings']);
        T(g, 'Projection', projK); T(g, 'Emitter', emitK); T(g, 'Signal', sigK);
        const HPALS = {
          'Cyan & Gold': {
            room: ramp(['#050a18', '#0a1428', '#122240']), deck: ramp(['#0c1424', '#1c2c44', '#385272', '#6a8cb2']),
            holo: ramp(['#0a344c', '#146890', '#26b8e0', '#6ef0ff', '#d4ffff']),
            ap: ramp(['#7c480a', '#c87e18', '#ffbe34', '#ffe888', '#fffce0']),
            beam: hx('#2ee8ff'), accent: hx('#ffca40'), ink: hx('#050a16'),
          },
          'Solar Amber': {
            room: ramp(['#0c0818', '#18102c', '#281c44']), deck: ramp(['#141020', '#28203a', '#4c3e64', '#82709e']),
            holo: ramp(['#5c2c0a', '#a45616', '#e89628', '#ffd262', '#fff6c4']),
            ap: ramp(['#0c4e6c', '#1a92c4', '#46e2ff', '#a8f6ff', '#ebffff']),
            beam: hx('#ffb838'), accent: hx('#46e2ff'), ink: hx('#080512'),
          },
          'Plasma Violet': {
            room: ramp(['#08071a', '#121032', '#201c50']), deck: ramp(['#101026', '#222248', '#424278', '#7474b2']),
            holo: ramp(['#381664', '#6c2cb4', '#ae58f4', '#dfa8ff', '#f8ebff']),
            ap: ramp(['#0e5668', '#1ca4c0', '#4cf2ff', '#b2fcff', '#efffff']),
            beam: hx('#ba68ff'), accent: hx('#4cf2ff'), ink: hx('#060514'),
          },
        };
        const H0 = HPALS[projK];
        const bg = new Uint32Array(n * n);
        const emitX = tx;
        // Sleek dark holo-chamber backdrop with subtle grid + emitter deck plinth at gy
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let col;
          if (y < gy - 1) {
            col = H0.room[y < 14 ? 0 : y < 28 ? 1 : 2];
            if ((x % 10 === 0 || y % 8 === 0) && y > 2 && y < gy - 2) col = mix(col, H0.holo[0], 0.35);
            // Soft volumetric upward projection light cone from emitter base!
            const coneW = 6 + (gy - y) * 0.52;
            const dC = Math.abs(x - emitX);
            if (dC < coneW) {
              const k = (1 - dC / coneW) * (0.28 + 0.25 * (y / gy));
              col = addPk(col, H0.beam, (y & 1) ? k * 0.65 : k);
            }
          } else {
            // Brushed dark metallic emitter chamber floor
            col = y === gy - 1 ? H0.deck[2] : H0.deck[y === gy ? 1 : 0];
            if (y > gy && Math.abs(x - emitX) % 6 === 0) col = H0.deck[1];
          }
          bg[y * n + x] = col;
        }
        // Emitter hardware base beneath the tree
        if (emitK === 'Ring Plinth') {
          for (let q = -13; q <= 13; q++) {
            const x = emitX + q; if (x < 0 || x >= n) continue;
            const edge = Math.abs(q) > 10;
            pset(bg, n, x, gy, edge ? H0.deck[3] : H0.holo[3]);
            pset(bg, n, x, gy + 1, Math.abs(q) < 12 ? H0.deck[2] : H0.deck[1]);
            pset(bg, n, x, gy + 2, H0.deck[1]);
            if (Math.abs(q) < 9) pset(bg, n, x, gy - 1, H0.accent);
          }
        } else if (emitK === 'Tri-Projector') {
          for (const px of [cl(emitX - 12, 3, n - 4), emitX, cl(emitX + 12, 3, n - 4)]) {
            for (let q = -2; q <= 2; q++) { pset(bg, n, px + q, gy + 1, H0.deck[2]); pset(bg, n, px + q, gy, Math.abs(q) <= 1 ? H0.holo[4] : H0.deck[3]); }
            pset(bg, n, px, gy - 1, H0.accent);
          }
        } else {
          // Anti-Grav Pad: recessed glowing reactor ring + floating holo bars
          for (let q = -11; q <= 11; q++) {
            const x = emitX + q; if (x < 0 || x >= n) continue;
            pset(bg, n, x, gy + 2, H0.deck[2]);
            pset(bg, n, x, gy + 1, (Math.abs(q) & 1) ? H0.holo[3] : H0.beam);
            if (Math.abs(q) <= 8) pset(bg, n, x, gy - 1, H0.holo[4]);
          }
        }
        // Holographic translucent trunk with horizontal scanlines & Fresnel rim
        const trunkRaw = buildTrunk(H0.holo);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x; if (!trunkRaw[i]) continue;
          const edge = (x === 0 || !trunkRaw[i - 1] || x === n - 1 || !trunkRaw[i + 1]);
          bg[i] = edge ? H0.holo[3] : ((y & 1) ? H0.holo[1] : H0.holo[2]);
        }
        // Volumetric Fresnel-rimmed translucent hologram canopy with crisp scanlines!
        const maskH = new Uint8Array(n * n);
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (inDome(x, y, 0.84)) maskH[y * n + x] = 1;
        for (const c of clumps) for (let y = Math.floor(c.y - c.ry); y <= c.y + c.ry; y++) for (let x = Math.floor(c.x - c.rx); x <= c.x + c.rx; x++) {
          if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1) continue;
          const nx = (x + 0.5 - c.x) / c.rx, ny = (y + 0.5 - c.y) / c.ry;
          if (nx * nx + ny * ny <= 1) maskH[y * n + x] = 1;
        }
        const canopy = new Uint32Array(n * n);
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
          if (!maskH[y * n + x]) continue;
          const rim = !maskH[y * n + x + 1] || !maskH[y * n + x - 1] || !maskH[(y + 1) * n + x] || !maskH[(y - 1) * n + x];
          if (rim) canopy[y * n + x] = (y & 1) ? H0.holo[3] : H0.holo[4];
          else {
            const k = (x - ccx) / crx * sunSide * 0.4 - (y - ccy) / cry * 0.5;
            canopy[y * n + x] = (y & 1) ? H0.holo[0] : (k > 0.25 ? H0.holo[2] : H0.holo[1]);
          }
        }
        const motes = [];
        for (let k = 0; k < 14; k++) motes.push({ x: emitX + LR.range(-14, 14), y: LR.range(6, gy - 2), v: LR.range(3.5, 7.5), p: LR.range(0, TAU) });
        const drawAppleH = makeDrawApple(H0.ap, H0.holo[3]);
        const shirtH = [H0.holo[0], H0.holo[1], H0.holo[2], H0.holo[4]];
        const skinH = [H0.holo[0], H0.holo[2], H0.holo[3], H0.holo[4]];

        return (t) => {
          handleOrchInput(t);
          d.set(bg);
          // Emitter projection pulse rays & Data Rings
          if (sigK === 'Data Rings') {
            for (let k = 0; k < 3; k++) {
              const ry = Math.round(gy - 2 - ((t * 9 + k * 12) % (gy - 4)));
              const rw = Math.round(7 + (gy - ry) * 0.28);
              for (let q = -rw; q <= rw; q++) if (Math.abs(q) > rw - 2 || ((q + Math.floor(t * 6)) & 3) === 0) padd(d, n, emitX + q, ry, H0.accent, 0.55);
            }
          }
          renderOrchForeground(t, canopy, H0.ap, H0.holo, H0.holo, H0.holo, H0.holo, shirtH, H0.holo, skinH, H0.holo, H0.accent, H0.ink, drawAppleH, H0.accent, false);
          // Volumetric Scan Sweep or Glitch Pulse across holographic tree!
          if (sigK === 'Scan Sweep') {
            const sy = Math.floor((t * 14) % (gy - 2)) + 1;
            for (let x = 2; x < n - 2; x++) {
              if (maskH[sy * n + x] || Math.abs(x - emitX) < 10) padd(d, n, x, sy, H0.holo[4], 0.85);
              if (sy > 1 && maskH[(sy - 1) * n + x]) padd(d, n, x, sy - 1, H0.accent, 0.42);
            }
          } else if (sigK === 'Glitch Pulse') {
            const gCyc = (t * 2.4) % 1;
            if (gCyc < 0.22) {
              const gy1 = 6 + Math.floor(K.hash(Math.floor(t * 2.4), 1, 93) * 26);
              const shift = (K.hash(Math.floor(t * 2.4), 2, 93) > 0.5 ? 2 : -2);
              for (let y = gy1; y < Math.min(gy - 2, gy1 + 2); y++) {
                const row = d.slice(y * n, (y + 1) * n);
                for (let x = 2; x < n - 2; x++) {
                  const sx = (x - shift + n) % n;
                  if (maskH[y * n + sx] || maskH[y * n + x]) d[y * n + x] = addPk(row[sx], H0.beam, 0.35);
                }
              }
            }
          }
          // Rising holographic data-bit motes from emitter pad
          for (const m0 of motes) {
            const my = gy - 2 - (((gy - m0.y + t * m0.v) % (gy - 4)) + (gy - 4)) % (gy - 4);
            const mx = Math.round(m0.x + Math.sin(t * 2.2 + m0.p) * 1.4);
            padd(d, n, mx, my, (m0.p > 3 ? H0.accent : H0.holo[4]), 0.78);
          }
          // Interactive emitter surge ring on ground kick or canopy drag
          for (const kk of kicks) {
            const s = t - kk.t0; if (s > 0.9) continue;
            const rad = 2 + s * 16;
            for (let x = Math.max(0, Math.floor(kk.x - rad)); x <= Math.min(n - 1, kk.x + rad); x++) {
              if (Math.abs(Math.abs(x - kk.x) - rad) < 1.4) padd(d, n, x, gy - 1, H0.accent, (1 - s / 0.9));
            }
          }
        };
      }

      // ======================= LEGENDARY 2: VECTOR-LOCK ORCHARD =======================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const hudK = LR.pick(['Cobalt & Gold', 'Cyan & Crimson', 'Gold & Electric']);
        const sweepK = LR.pick(['Vertical Radar', 'Horizontal Lidar', 'Radial Ping']);
        const overK = LR.pick(['Corner Reticles', 'Perspective Grid', 'Orbit Nodes']);
        T(g, 'HUD', hudK); T(g, 'Sweep', sweepK); T(g, 'Overlay', overK);
        const VPALS = {
          'Cobalt & Gold': {
            void: ramp(['#040816', '#081128', '#0e1d40']),
            wire: ramp(['#0c2a54', '#1864b4', '#30b8ff', '#a8ecff']),
            gold: ramp(['#6e3e08', '#bc7414', '#ffbe2c', '#ffea80', '#fffcd4']),
            fill: hx('#09162e'), ink: hx('#030612'),
          },
          'Cyan & Crimson': {
            void: ramp(['#050716', '#0a0f2a', '#121a42']),
            wire: ramp(['#0c3e58', '#1888b0', '#2eeeff', '#bafcff']),
            gold: ramp(['#681020', '#b82238', '#ff485c', '#ff9898', '#ffe4e0']),
            fill: hx('#091226'), ink: hx('#040610'),
          },
          'Gold & Electric': {
            void: ramp(['#070814', '#101228', '#1a1e3e']),
            wire: ramp(['#5c3a0a', '#a86e14', '#ffbe30', '#fff2a4']),
            gold: ramp(['#103e78', '#2278d0', '#48c8ff', '#a6e8ff', '#ecfbff']),
            fill: hx('#141428'), ink: hx('#050610'),
          },
        };
        const V0 = VPALS[hudK];
        const bg = new Uint32Array(n * n);
        // Pitch-dark tactical HUD void + perspective vector floor grid
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let col = y < horizon ? V0.void[0] : y < gy ? V0.void[1] : V0.void[2];
          if (y === horizon) col = V0.wire[1];
          else if (y === gy) col = V0.wire[2];
          else if (y > horizon) {
            const depth = y - horizon + 2;
            const ray = Math.abs(((x - n * 0.5) * 6 / depth) % 1);
            if (overK === 'Perspective Grid') {
              if (y === horizon + 4 || y === horizon + 9 || y === gy + 3 || ray < 0.1 || ray > 0.9) col = mix(col, V0.wire[2], y >= gy ? 0.55 : 0.32);
            } else if ((x % 8 === 0 && y % 6 === 0)) {
              col = V0.wire[1];
            }
          }
          bg[y * n + x] = col;
        }
        // Tactical HUD frame brackets & edge calibration ticks
        for (const [cx, cy, dx, dy] of [[1, 1, 1, 1], [n - 2, 1, -1, 1], [1, n - 2, 1, -1], [n - 2, n - 2, -1, -1]]) {
          for (let q = 0; q < 5; q++) { bg[cy * n + cx + dx * q] = V0.gold[2]; bg[(cy + dy * q) * n + cx] = V0.gold[2]; }
        }
        if (overK === 'Corner Reticles') {
          for (let y = 8; y < n - 8; y += 4) { bg[y * n + 1] = V0.wire[2]; bg[y * n + n - 2] = V0.wire[2]; if (y % 8 === 0) { bg[y * n + 2] = V0.gold[2]; bg[y * n + n - 3] = V0.gold[2]; } }
        }
        // Wireframe vector trunk (dark fill + glowing outer contour & horizontal ribs)
        const trunkRaw = buildTrunk(V0.wire);
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
          const i = y * n + x; if (!trunkRaw[i]) continue;
          const edge = !trunkRaw[i - 1] || !trunkRaw[i + 1] || !trunkRaw[i - n] || !trunkRaw[i + n];
          bg[i] = edge ? V0.wire[2] : (y % 4 === 0 ? V0.wire[1] : V0.fill);
        }
        // Crisp glowing wireframe vector canopy: outer silhouette + faceted clump contour lines!
        const maskV = new Uint8Array(n * n), clumpId = new Uint8Array(n * n);
        for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) if (inDome(x, y, 0.82)) maskV[y * n + x] = 1;
        for (let ci = 0; ci < clumps.length; ci++) {
          const c = clumps[ci];
          for (let y = Math.floor(c.y - c.ry); y <= c.y + c.ry; y++) for (let x = Math.floor(c.x - c.rx); x <= c.x + c.rx; x++) {
            if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2) continue;
            const nx = (x + 0.5 - c.x) / c.rx, ny = (y + 0.5 - c.y) / c.ry;
            if (nx * nx + ny * ny <= 1) { maskV[y * n + x] = 1; clumpId[y * n + x] = (ci % 7) + 1; }
          }
        }
        const canopy = new Uint32Array(n * n), wireMask = new Uint8Array(n * n);
        for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) {
          const i = y * n + x; if (!maskV[i]) continue;
          const outer = !maskV[i - 1] || !maskV[i + 1] || !maskV[i - n] || !maskV[i + n];
          const innerSeam = (clumpId[i] !== clumpId[i + 1] || clumpId[i] !== clumpId[i + n]) && ((x + y) % 2 === 0);
          const diagMesh = ((x + y) % 7 === 0 || (x - y + 60) % 7 === 0);
          if (outer) { canopy[i] = V0.wire[3]; wireMask[i] = 2; }
          else if (innerSeam) { canopy[i] = V0.wire[2]; wireMask[i] = 1; }
          else if (diagMesh) { canopy[i] = V0.wire[0]; wireMask[i] = 1; }
          else canopy[i] = V0.fill;
        }
        const drawAppleV = makeDrawApple(V0.gold, V0.wire[3]);
        const wireRamp5 = [V0.fill, V0.wire[0], V0.wire[1], V0.wire[2], V0.wire[3]];
        const shirtV = [V0.fill, V0.wire[1], V0.wire[2], V0.wire[3]];
        const skinV = [V0.wire[0], V0.wire[2], V0.gold[2], V0.gold[4]];

        return (t) => {
          handleOrchInput(t);
          d.set(bg);
          renderOrchForeground(t, canopy, V0.gold, wireRamp5, wireRamp5, wireRamp5, wireRamp5, shirtV, wireRamp5, skinV, wireRamp5, V0.gold[3], V0.ink, drawAppleV, V0.gold[3], false);
          // Live HUD scan sweep (Vertical Radar, Horizontal Lidar, or Radial Ping)
          const scanX = (t * 17) % (n + 6) - 3;
          const scanY = (t * 15) % (n + 6) - 3;
          const pingR = (t * 16) % 34;
          if (sweepK === 'Vertical Radar') {
            const ix = Math.round(scanX);
            if (ix >= 2 && ix < n - 2) {
              pset(d, n, ix, 1, V0.gold[3]); pset(d, n, ix, n - 2, V0.gold[3]);
              for (let y = 2; y < n - 2; y++) {
                padd(d, n, ix, y, V0.wire[2], 0.42);
                if (wireMask[y * n + ix]) padd(d, n, ix, y, V0.gold[4], 0.85);
              }
            }
          } else if (sweepK === 'Horizontal Lidar') {
            const iy = Math.round(scanY);
            if (iy >= 2 && iy < n - 2) {
              pset(d, n, 1, iy, V0.gold[3]); pset(d, n, n - 2, iy, V0.gold[3]);
              for (let x = 2; x < n - 2; x++) {
                padd(d, n, x, iy, V0.gold[2], 0.38);
                if (wireMask[iy * n + x]) padd(d, n, x, iy, V0.gold[4], 0.85);
              }
            }
          } else {
            for (let a0 = 0; a0 < 48; a0++) {
              const ang = (a0 / 48) * TAU;
              const rx = Math.round(ccx + Math.cos(ang) * pingR), ry = Math.round(ccy + Math.sin(ang) * pingR);
              if (rx > 1 && rx < n - 2 && ry > 1 && ry < n - 2) padd(d, n, rx, ry, wireMask[ry * n + rx] ? V0.gold[4] : V0.wire[3], 0.75);
            }
          }
          // Target-lock micro targeting ticks on active apples + Orbit Nodes telemetry
          for (let ai = 0; ai < apples.length; ai++) {
            const a = apples[ai]; if (gone(a, t)) continue;
            const locked = sweepK === 'Vertical Radar' ? Math.abs(a.x - scanX) < 5
              : sweepK === 'Horizontal Lidar' ? Math.abs(a.y - scanY) < 5
              : Math.abs(Math.hypot(a.x - ccx, a.y - ccy) - pingR) < 4.5;
            if (locked || (ai === Math.floor(t * 1.4) % apples.length)) {
              padd(d, n, a.x - 2, a.y - 2, V0.gold[4], 0.9); padd(d, n, a.x + 2, a.y - 2, V0.gold[4], 0.9);
              padd(d, n, a.x - 2, a.y + 2, V0.gold[4], 0.9); padd(d, n, a.x + 2, a.y + 2, V0.gold[4], 0.9);
              if (overK === 'Orbit Nodes') {
                line(g, a.x, a.y + 2, bX + 3, bY - 2, (lx, ly) => { if (((lx + ly) & 3) === 0) padd(d, n, lx, ly, V0.gold[2], 0.5); });
              }
            }
          }
          // Interactive HUD targeting crosshair box on tap or drag!
          for (const e of extra) {
            const s = t - e.t0; if (s > 1.2) continue;
            const rad = Math.round(2 + s * 4), life = 1 - s / 1.2;
            padd(d, n, e.x - rad, e.y, V0.gold[4], life); padd(d, n, e.x + rad, e.y, V0.gold[4], life);
            padd(d, n, e.x, e.y - rad, V0.gold[4], life); padd(d, n, e.x, e.y + rad, V0.gold[4], life);
          }
          if (g.input.down && g.input.inside) {
            const dx = Math.round(g.input.x * n), dy = Math.round(g.input.y * n);
            for (const [ox, oy] of [[-3, -3], [3, -3], [-3, 3], [3, 3], [-2, -3], [2, -3], [-2, 3], [2, 3]]) padd(d, n, dx + ox, dy + oy, V0.gold[4], 0.95);
          }
        };
      }

      // ======================= STANDARD APPLE ORCHARD =======================
      const rf = rareOf(g, 'Apple Orchard', 'Golden Apple', 'Orchard Owl');
      const E = extraOf(g, 'Apple Orchard');
      const meadowK = g.home ? 'Clover' : wpick(E, [['Clover', 22], ['Daisies', 22], ['Buttercups', 20], ['Fallen Leaves', 18], ['Toadstools', 18]]);
      const branchK = g.home ? 'Clear' : wpick(E, [['Clear', 22], ['Tire Swing', 22], ['Birdhouse', 20], ['Rope Lantern', 18], ['Red Ribbon', 18]]);
      T(g, 'Season', seasonK); T(g, 'Apples', appleK); T(g, 'Tree', treeK); T(g, 'Orchard', propK);
      T(g, 'Meadow', meadowK); T(g, 'Branch', branchK); T(g, 'Rare Find', rf.label);
      const L = ORCH_LIGHT[seasonK];
      const sky = L.sky, leaf = under(seasonK === 'Autumn' ? ORCH_AUTUMN : ORCH_LEAF, L), bark = under(BARK, L);
      const grass = under(MEADOW, L), ap = under(APPLES[appleK], L), wood = under(WOOD, L), wick = under(WICKER, L);
      const far = under(seasonK === 'Autumn' ? ORCH_AUTUMN : ORCH_LEAF, L).map(c => mix(c, L.haze, 0.5));
      const near = under(seasonK === 'Autumn' ? ORCH_AUTUMN : ORCH_LEAF, L).map(c => mix(c, L.haze, 0.25));
      const farG = grass.map(c => mix(c, L.haze, 0.35));
      const shirt = under(SHIRTS[shirtK], L), pants = under(PANTS, L), skin = under(SKIN[skinK], L), hat = under(STRAW, L);
      const ink = mix(L.amb, hx('#0e0c16'), 0.62), band = under(ramp([bandHex]), L)[0];
      const blossomCol = hx('#ffd0de');

      // Precompute canopy once
      const canopy = new Uint32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inDome(x, y, 0.82)) canopy[y * n + x] = leaf[0];
      for (const c of clumps) for (let y = Math.floor(c.y - c.ry); y <= c.y + c.ry; y++) for (let x = Math.floor(c.x - c.rx); x <= c.x + c.rx; x++) {
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const nx = (x + 0.5 - c.x) / c.rx, ny = (y + 0.5 - c.y) / c.ry; if (nx * nx + ny * ny > 1) continue;
        const k = -ny * 0.75 + nx * sunSide * 0.55 + (c.x - ccx) / crx * sunSide * 0.35 - (c.y - ccy) / cry * 0.35;
        let col = k > 0.75 ? leaf[4] : k > 0.2 ? leaf[3] : k > -0.45 ? leaf[2] : leaf[1];
        if (seasonK === 'Blossom' && K.hash(x, y, 43) < 0.14 && k > -0.1) col = blossomCol;
        canopy[y * n + x] = col;
      }
      const trunk = buildTrunk(bark);

      // Precompute static background (sky, far orchard trees, meadow, optional split fence, tree shade, trunk) -> huge speedup!
      const bg = new Uint32Array(n * n), skyMask = new Uint8Array(n * n);
      const hillSlope = treeK === 'Hilltop' ? (sunSide * 0.09) : 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const hy = Math.round(horizon + hillSlope * (x - n / 2));
        if (y < hy) { bg[y * n + x] = sky[cl(Math.floor(y / Math.max(1, hy) * sky.length), 0, sky.length - 1)]; skyMask[y * n + x] = 1; }
        else if (y < gy) bg[y * n + x] = y === hy ? farG[3] : farG[2];
        else bg[y * n + x] = K.hash(x, y, 5) < 0.15 ? grass[1] : y === gy ? grass[3] : grass[2];
      }
      for (const f of farTrees) {
        const fc = f.near ? near : far, fh = Math.round(f.h + hillSlope * (f.x - n / 2));
        for (let y = Math.floor(fh - f.r * 1.6); y <= fh + 1; y++) for (let x = Math.floor(f.x - f.r); x <= f.x + f.r; x++) {
          if (x < 0 || x >= n || y < 0 || y >= n) continue;
          const nx = (x + 0.5 - f.x) / f.r, ny = (y + 0.5 - (fh - f.r * 0.7)) / f.r;
          if (nx * nx + ny * ny > 1 && !(Math.abs(x + 0.5 - f.x) < 0.8 && y >= fh - 1)) continue;
          bg[y * n + x] = nx * nx + ny * ny > 1 ? fc[1] : nx * sunSide > 0.2 && ny < 0 ? fc[3] : ny > 0.4 ? fc[1] : fc[2];
          skyMask[y * n + x] = 0;
        }
      }
      // Split-rail wooden fence along meadow edge if propK === 'Split Fence' or treeK === 'Hilltop'
      if (propK === 'Split Fence' || treeK === 'Hilltop') {
        const fy0 = gy - 2;
        for (let x = 0; x < n; x++) {
          pset(bg, n, x, fy0 - 1, wood[3]); pset(bg, n, x, fy0 - 3, wood[4]);
          if (x % 8 === 2) for (let y = fy0 - 4; y <= gy; y++) pset(bg, n, x, y, wood[2]);
        }
      }
      // Cider Crate & stoneware jug beside trunk/basket if propK === 'Cider Crate'
      if (propK === 'Cider Crate') {
        const cx0 = cl(tx - ladSide * 9, 2, n - 10);
        for (let y = gy - 4; y <= gy; y++) for (let x = cx0; x < cx0 + 7; x++) pset(bg, n, x, y, (y === gy - 4 || y === gy || x === cx0 || x === cx0 + 6) ? wood[2] : (y & 1) ? wood[3] : wood[1]);
        // Stoneware cider jug perched on crate
        const jugC = under(ramp(['#5c3e26', '#946a42', '#c89e6c', '#ecd0a0']), L);
        for (let y = gy - 7; y <= gy - 5; y++) for (let x = cx0 + 2; x <= cx0 + 4; x++) pset(bg, n, x, y, x === cx0 + 2 ? jugC[3] : jugC[2]);
        pset(bg, n, cx0 + 3, gy - 8, jugC[1]);
      }
      // Grass tufts + tree shade + trunk baked into bg
      for (let x = 0; x < n; x++) if (K.hash(x, 3, 9) < 0.35) { const y = gy + 1 + Math.floor(K.hash(x, 4, 9) * (n - gy - 2)); bg[y * n + x] = grass[4]; if (y - 1 >= gy) bg[(y - 1) * n + x] = grass[3]; }
      for (let y = gy; y < Math.min(n, gy + 4); y++) for (let x = 0; x < n; x++) if (Math.abs(x + 0.5 - (tx - sunSide * 4)) < 14 - (y - gy) * 1.5) bg[y * n + x] = mix(bg[y * n + x], leaf[0], 0.35);
      for (let i = 0; i < n * n; i++) if (trunk[i]) bg[i] = trunk[i];

      const drawApple = makeDrawApple(ap, bark[1]);
      const driftCol = seasonK === 'Blossom' ? blossomCol : leaf[3];
      const drifts = [];
      if (seasonK === 'Autumn' || seasonK === 'Blossom') {
        for (let k = 0; k < 10; k++) drifts.push({ x: K.hash(k, 1, 77) * n, y: K.hash(k, 2, 77) * n, vx: 1.5 + K.hash(k, 3, 77) * 2.5, vy: 2 + K.hash(k, 4, 77) * 2.5, p: k * 1.3 });
      }
      const hedgeCol = under(ramp(['#2a201a', '#523e30', '#846852', '#baa088']), L);
      const birdCol = under(ramp(['#1e4282', '#366ec2', '#64a2ee', '#f08642']), L);

      return (t) => {
        handleOrchInput(t);
        d.set(bg);
        for (const c of clouds) {
          const cx = ((c.x + t * 0.3) % (n + 20)) - 10;
          for (let y = Math.floor(c.y - c.h); y <= c.y + c.h; y++) for (let x = Math.floor(cx - c.w); x <= cx + c.w; x++) {
            if (x < 0 || y < 0 || x >= n || y >= n || !skyMask[y * n + x]) continue;
            const nx = (x + 0.5 - cx) / c.w, ny = (y + 0.5 - c.y) / c.h; if (nx * nx + ny * ny > 1) continue;
            d[y * n + x] = L.cloud[ny > 0.35 ? 0 : nx * sunSide > 0 && ny < 0 ? 2 : 1];
          }
        }
        renderOrchForeground(t, canopy, ap, leaf, bark, wood, wick, shirt, pants, skin, hat, band, ink, drawApple, driftCol, false);
        // Orchard companions: Hedgehog waddling on grass, or Songbird hopping/flitting!
        if (propK === 'Hedgehog') {
          const hx0 = Math.round(6 + ((t * 1.4) % (n - 12))), hy0 = gy + 2;
          pset(d, n, hx0 - 1, hy0, hedgeCol[0]); pset(d, n, hx0, hy0, hedgeCol[1]); pset(d, n, hx0 + 1, hy0, hedgeCol[2]); pset(d, n, hx0 + 2, hy0, hedgeCol[3]);
          pset(d, n, hx0 - 1, hy0 - 1, hedgeCol[1]); pset(d, n, hx0, hy0 - 1, hedgeCol[2]); pset(d, n, hx0 + 1, hy0 - 1, hedgeCol[1]);
          pset(d, n, hx0 + 2, hy0 - 1, ink); // little nose
        } else if (propK === 'Songbird') {
          const cycB = (t * 0.45) % 2, perched = cycB < 1.2;
          const bx = perched ? cl(tx - ladSide * 8, 4, n - 5) : Math.round((((t * 8) % (n + 8)) + (n + 8)) % (n + 8) - 4);
          const by = perched ? Math.max(4, ccy - Math.round(cry * 0.85)) : Math.round(8 + Math.sin(t * 5) * 2);
          pset(d, n, bx, by, birdCol[1]); pset(d, n, bx + 1, by, birdCol[3]); pset(d, n, bx, by - 1, birdCol[2]);
          if (!perched) pset(d, n, bx - 1, by + (Math.sin(t * 12) > 0 ? -1 : 1), birdCol[2]);
        }
        for (const dr of drifts) {
          const px = (((dr.x + t * dr.vx + Math.sin(t * 2 + dr.p) * 2) % n) + n) % n;
          const py = (((dr.y + t * dr.vy) % (gy + 3)) + (gy + 3)) % (gy + 3);
          pset(d, n, px, py, driftCol);
        }

        // Extra diversity: Meadow ground flora
        {
          const my = Math.min(n - 2, gy + 3);
          if (meadowK === 'Daisies') {
            for (let k = 0; k < 6; k++) { const dx = 4 + k * 8; pset(d, n, dx, my + (k & 1), hx('#fff8f0')); pset(d, n, dx + 1, my + (k & 1), hx('#f4cc38')); }
          } else if (meadowK === 'Buttercups') {
            for (let k = 0; k < 7; k++) { const dx = 3 + k * 7; pset(d, n, dx, my + (k & 1), hx('#ffd832')); pset(d, n, dx, my + 1 + (k & 1), grass[1]); }
          } else if (meadowK === 'Fallen Leaves') {
            for (let k = 0; k < 8; k++) { const dx = 3 + k * 6; pset(d, n, dx, my + (k % 2), (k & 1) ? hx('#d85822') : hx('#eca834')); }
          } else if (meadowK === 'Toadstools') {
            for (let k = 0; k < 3; k++) {
              const dx = 6 + k * 17, dy = my + (k & 1);
              pset(d, n, dx, dy + 1, hx('#efe6d2')); pset(d, n, dx - 1, dy, hx('#d83232')); pset(d, n, dx, dy, hx('#fff4e8')); pset(d, n, dx + 1, dy, hx('#d83232'));
            }
          } else {
            for (let k = 0; k < 6; k++) { const dx = 5 + k * 8; pset(d, n, dx, my + (k & 1), hx('#4a9c46')); pset(d, n, dx + 1, my + (k & 1), hx('#6ec25a')); }
          }
        }

        // Extra diversity: Hanging Branch accent on open side of the apple tree
        if (branchK !== 'Clear') {
          const bx = cl(tx - ladSide * 10, 6, n - 7), bTop = cl(Math.round(ccy + cry * 0.45), 14, gy - 10);
          const sw = Math.round(Math.sin(t * 1.8) * 1.1);
          if (branchK === 'Tire Swing') {
            for (let y = bTop; y < bTop + 7; y++) pset(d, n, bx + Math.round(sw * ((y - bTop) / 7)), y, hx('#c8a878'));
            const ty = bTop + 7, tx0 = bx + sw;
            pset(d, n, tx0 - 1, ty, hx('#262834')); pset(d, n, tx0 + 1, ty, hx('#262834'));
            pset(d, n, tx0 - 1, ty + 1, hx('#3a3e4c')); pset(d, n, tx0 + 1, ty + 1, hx('#3a3e4c'));
            pset(d, n, tx0, ty + 2, hx('#262834')); pset(d, n, tx0, ty - 1, hx('#3a3e4c'));
          } else if (branchK === 'Birdhouse') {
            for (let y = bTop; y < bTop + 3; y++) pset(d, n, bx, y, wood[1]);
            for (let oy = 0; oy < 4; oy++) for (let ox = -2; ox <= 2; ox++) pset(d, n, bx + ox, bTop + 3 + oy, oy === 0 ? hx('#c84434') : (ox === 0 && oy === 2) ? ink : hx('#e8cfa0'));
          } else if (branchK === 'Rope Lantern') {
            for (let y = bTop; y < bTop + 4; y++) pset(d, n, bx + (y > bTop + 1 ? sw : 0), y, hx('#c8a878'));
            const ly = bTop + 4, lx = bx + sw;
            pset(d, n, lx, ly, hx('#3e2a1e')); pset(d, n, lx - 1, ly + 1, hx('#ffae38')); pset(d, n, lx, ly + 1, hx('#fff4b8')); pset(d, n, lx + 1, ly + 1, hx('#ffae38'));
            pset(d, n, lx, ly + 2, hx('#3e2a1e'));
            if (Math.sin(t * 5) > -0.3) padd(d, n, lx, ly + 1, hx('#ffd868'), 0.45);
          } else if (branchK === 'Red Ribbon') {
            pset(d, n, bx, bTop, hx('#e03438')); pset(d, n, bx - 1, bTop + 1, hx('#ff6e68')); pset(d, n, bx + 1, bTop + 1, hx('#e03438'));
            for (let q = 2; q <= 5; q++) pset(d, n, bx + Math.round(Math.sin(t * 3 + q * 0.7) * 1.2), bTop + q, q & 1 ? hx('#e03438') : hx('#ff7a70'));
          }
        }

        // Rare Find (Standard prints only): Tier 1 Golden Apple / Tier 2 Orchard Owl
        if (rf.tier === 1) {
          // Radiant enchanted Golden Apple gleaming in the canopy with starlight sparkles!
          const gx0 = cl(Math.round(ccx + sunSide * 5), 6, n - 7), gy0 = cl(Math.round(ccy - 1), 6, gy - 12);
          pset(d, n, gx0, gy0 - 2, bark[2]); pset(d, n, gx0 + 1, gy0 - 2, hx('#6ac44a'));
          for (let oy = -1; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            if (Math.abs(ox) === 2 && (oy === -1 || oy === 2)) continue;
            const c = (ox === -1 && oy === 0) ? hx('#fffce0') : (ox <= 0 && oy <= 0) ? hx('#ffe862') : (ox >= 1 || oy === 2) ? hx('#b87818') : hx('#f2ba2c');
            pset(d, n, gx0 + ox, gy0 + oy, c);
          }
          const sp = Math.sin(t * 4.2);
          if (sp > 0) {
            pset(d, n, gx0 - 3, gy0 - 1, hx('#fff8c8')); pset(d, n, gx0 + 3, gy0 + 1, hx('#ffe670'));
            if (sp > 0.55) { pset(d, n, gx0, gy0 - 3, WHITE); pset(d, n, gx0 + 2, gy0 - 2, hx('#fff8c8')); }
          }
        } else if (rf.tier === 2) {
          // Cozy Orchard Owl perched on the bough, blinking golden eyes & gently ruffling its feathers!
          const ox0 = cl(tx + ladSide * 6, 6, n - 7), oy0 = cl(Math.round(ccy + cry * 0.35), 10, gy - 10);
          const blink = Math.sin(t * 1.7) > -0.82;
          const tilt = Math.sin(t * 0.9) > 0.7 ? 1 : 0;
          // Owl body & speckled breast
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            if (Math.abs(ox) === 2 && oy === -2) continue;
            const belly = oy >= 0 && Math.abs(ox) <= 1;
            pset(d, n, ox0 + ox, oy0 + oy, belly ? ((ox + oy) & 1 ? hx('#f2e4cc') : hx('#c4a47e')) : (ox === -2 || ox === 2) ? hx('#5c3e2a') : hx('#8a6040'));
          }
          // Ear tufts
          pset(d, n, ox0 - 2, oy0 - 3 + tilt, hx('#5c3e2a')); pset(d, n, ox0 + 2, oy0 - 3, hx('#5c3e2a'));
          // Big bright golden eyes + tiny beak + talons
          pset(d, n, ox0 - 1, oy0 - 1, blink ? hx('#ffe054') : hx('#6e4c34'));
          pset(d, n, ox0 + 1, oy0 - 1, blink ? hx('#ffe054') : hx('#6e4c34'));
          pset(d, n, ox0, oy0, hx('#e89e2e'));
          pset(d, n, ox0 - 1, oy0 + 3, hx('#d89a38')); pset(d, n, ox0 + 1, oy0 + 3, hx('#d89a38'));
        }
      };
    },
  });

  // a bunch of grapes hanging from (cx, top): berries in rows tapering to a point, swinging from the stem.
  function drawBunch(Lb, d, n, cx, top, w, h, sw, grape, leaf, big) {
    const put = (x, y, c) => { if (Lb) lp(Lb, x, y, c); else if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = c; };
    put(cx, top - 1, leaf[2]);
    for (let r = 0; r < h; r++) {
      const v = r / (h - 1), hw = (w / 2) * (r === 0 ? 0.85 : 1 - Math.pow(v, 1.6) * 0.8), dx = Math.round(sw * v);
      const x0 = Math.round(cx - hw + dx), x1 = Math.round(cx + hw + dx) - 1;
      for (let x = x0; x <= Math.max(x0, x1); x++) {
        const q = x - x0, berry = big ? ((Math.floor((q + (r & 2 ? 1 : 0)) / 2) + Math.floor(r / 2)) & 1) : (q + r) & 1;
        const tl = big ? ((q + (r & 2 ? 1 : 0)) % 2 === 0 && r % 2 === 0) : false;
        put(x, top + r, tl ? grape[4] : berry ? grape[3] : grape[2]);
      }
    }
  }
})();

// Lap Prizes: from collections-replacements/lab/loot2/pieces/305.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// Lap Prizes: a slot-car set laid out at home, seen from a chair. The track is built from
// real pieces (straights, curves of three radii, crossovers, banked curves on wedge
// supports, a bridge on trestles, rarely a vertical loop) and drawn in true 3D: every
// surface point of the track, the pit row and the cars is projected through one camera
// into a depth buffer and lit by one light, with a shadow map for cast shadows. The cars
// are little height-field models on a rarity ladder; the fast ones really are fast.
// Your car is driven for real: too fast into a bend and the guide leaves the slot.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
// Keep Math local: repeated global lookups are expensive in the bare roll sandbox.
ProtoRolls.add(305, ((Math) => {
  // the Grade (new in Loot II, docs/LOOT2-07.md): the best car in the box by its colour tier, in the piece's words
  const GRADES = ['Club Racers', 'Fast Company', 'Prize Winners', 'Record Breakers'];
  const MARSH = 984 / 65536;   // a bandsman at the line (was hash[30:34] < 0x10000 x 0.015)
  // looks added in the Loot II variety pass, drawn last in natural (everything above them is drawn as it was): the track kit
  // (its plastic, kerbs and box) and the name on the set's box lid; dealt by the site ((card x 5 + 3) % 18, (card x 7 + 11) % 437:
  // neighbouring cards differ in both, and the two never cycle in step), else even picks
  const KITS = ['Grand Prix Grey', 'Midnight Black', 'Silver and Blue', 'Racing Orange', 'Wooden Track', 'Green Verge', 'Rally Gravel',
    'Neon Night', 'Snow Run', 'Toy Blue', 'Lime Twister', 'Tinplate Cream', 'Scarlet Sprint', 'Purple Comet', 'Sunshine Yellow',
    'Bubblegum Pink', 'Teal Lagoon', 'Carbon Chequer'];
  const LID_A = ['Thunder', 'Midnight', 'Silver', 'Turbo', 'Rocket', 'Comet', 'Lightning', 'Golden', 'Royal', 'Sunset', 'Highland', 'Riviera',
    'Alpine', 'Desert', 'Arctic', 'Twin Star', 'Super', 'Red Line', 'Victory', 'Crown', 'Starlight', 'Flying', 'Wildcat'];
  const LID_B = ['Grand Prix', 'Rally', 'Speedway', 'Raceway', 'Sprint', 'Derby', 'Circuit', 'Classic', 'Challenge', 'Cup', 'Trophy', 'Dash',
    'Road Race', 'Endurance', 'Duel', 'Hill Climb', 'Showdown', 'Racers', 'Speed Set'];
  // the scenery round the track (round 2 of the variety pass): five, coprime to the kit's 18 and the lid's 437, so the three never
  // cycle in step; dealt (card x 3 + 1) % 5, so any 4 neighbouring cards show 4 different ones
  const SCENS = ['Grassy Tunnel', 'Toy Trees', 'Rock Tunnel', 'Hay Bales', 'Tyre Walls'];
  const NLID = LID_A.length * LID_B.length;   // 23 x 19 = 437: coprime counts, so one step moves both words at once
  const lidOf = i => LID_A[i % LID_A.length] + ' ' + LID_B[i % LID_B.length];
  // natural(r, fix): the set as it always came out of its box, on the stream r: the room and the light, the cars, the
  // track (laid out piece by piece until it fits the floor with room for the spare cars), the record lap, the guest
  function natural(r, fix) {
    fix = fix || {};
    const G = 200, TAU = Math.PI * 2;
    const R = r;   // the roll's stream: every draw below is the art's old draw, in the old order
    const pickw = arr => { let t = 0; for (const e of arr) t += e[1]; let r = R() * t; for (const e of arr) { r -= e[1]; if (r < 0) return e; } return arr[0]; };
    const any = a => a[Math.floor(R() * a.length)];
    const H3 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];
    const cl = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
    const PK = q => (0xff000000 | cl(q[2]) << 16 | cl(q[1]) << 8 | cl(q[0])) >>> 0;
    const nrm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const sstep = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

    // ---- the camera: a chair-height view, mild perspective ----
    const CEL = 0.66, CD = 330, ce = Math.cos(CEL), se = Math.sin(CEL), CAMY = -15 + CD * ce, CAMZ = CD * se, FOC = 4000 / 9 * CD / 400, CYS = 98;
    const cY = (y, z) => -(y - CAMY) * se + (z - CAMZ) * ce, cZ = (y, z) => -(y - CAMY) * ce - (z - CAMZ) * se;
    const proj = (x, y, z) => { const Z = cZ(y, z); return [100 + FOC * x / Z, CYS - FOC * cY(y, z) / Z, Z]; };

    // ---- where the set is laid out, and the light ----
    const SURFS = [['Living-Room Rug', 5], ['Dining Table', 3], ['Playroom Mats', 3], ['Loft Board', 2]];
    const surf = pickw(SURFS)[0], platform = surf === 'Dining Table' || surf === 'Loft Board';
    let lightName = pickw([['Morning Sun', 3], ['Rainy Afternoon', 3], ['Lamp-Lit Evening', 3], ['Winter Noon', 2], ['After Dark', 0.42]])[0];
    if (surf === 'Loft Board' && (lightName === 'Morning Sun' || lightName === 'Winter Noon')) lightName = 'Lamp-Lit Evening';
    const LT = {
      'Morning Sun': { L: nrm(-0.42, -0.74, 0.62), amb: 0.34, dif: 1.22, tint: [1.08, 0.97, 0.84], cool: [56, 48, 100], beam: 1 },
      'Rainy Afternoon': { L: nrm(0.5, -0.42, 0.76), amb: 0.76, dif: 0.3, tint: [0.88, 0.96, 1.06], cool: [60, 80, 110] },
      'Lamp-Lit Evening': { L: nrm(0.3, -0.34, 0.89), amb: 0.5, dif: 0.66, tint: [1.12, 0.9, 0.66], cool: [56, 36, 74], lamp: 1 },
      'Winter Noon': { L: nrm(0.6, 0.16, 0.78), amb: 0.68, dif: 0.48, tint: [1.0, 1.0, 1.04], cool: [66, 80, 116] },
      'After Dark': { L: nrm(0.2, -0.3, 0.93), amb: 0.52, dif: 0.3, tint: [0.84, 0.9, 1.1], cool: [24, 30, 74], night: 1 },
    }[lightName];
    const [LX, LY, LZ] = LT.L, SHX = -LX / LZ, SHY = -LY / LZ;
    const HV = nrm(LX, LY - ce, LZ + se);   // half vector for speculars (toward the camera is (0, +ce, +se))
    const YW = platform ? -230 : -128, FLOORZ = platform ? -74 : 0;   // the room's wall, and its floor under a table
    const PLAT = platform ? { x0: surf === 'Loft Board' ? -112 : -126, x1: surf === 'Loft Board' ? 112 : 126, y0: -114 } : null;
    const BACK = platform ? PLAT.y0 + 6 : YW + 6;   // track pieces stay in front of this

    // ---- the cars in the box: every body its own model; the classes say how rare ----
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] }, TIERS = ['Common', 'Core', 'Chase', 'Legend'];
    // [model, weight, speed class (0 club car .. 3 record car)]
    const COMMON_M = [['Saloon', 3, 0], ['Stock Coupé', 3, 0], ['Mini', 3, 0], ['Pickup', 2, 0], ['Van', 2, 0], ['Bubble Coupé', 2, 0], ['Formula Car', 3, 1], ['GT', 3, 1], ['Rally Car', 3, 1], ['Hot Rod', 2, 1], ['Dragster', 2, 1]];
    const CLASS_M = [COMMON_M, [['Endurance Prototype', 2, 2], ['Six-Wheeler', 1, 2]], [['Streamliner', 1, 3]], [['Jet Car', 1, 3]]];
    const LIV = [
      [['Pillar-Box Red', '#c42a2a', '#f2ece0'], ['Racing Green', '#1e6a3c', '#f0d060'], ['Powder Blue', '#6ea8dc', '#f6f0e4'], ['Mustard', '#d8a020', '#2a2a30'], ['Tangerine', '#ec7426', '#f6f0e4'], ['Royal Blue', '#2848b2', '#f4c430'], ['Plum', '#7c2c6c', '#f2c4e0'], ['Mint Green', '#68c8a2', '#24363e'], ['Cream', '#ece0bc', '#b4262a']],
      [['Blue and Marigold', '#2c5aa8', '#f4a020'], ['Red over White', '#d02a30', '#f6f2ea'], ['Green and Gold', '#18603a', '#e8c040'], ['Black and Lime', '#26262c', '#a8e040'], ['Orange and Teal', '#f07828', '#1a7a84']],
      [['Midnight and Silver', '#1c2444', '#c8d2e0'], ['Pearl White', '#f2f0ec', '#3a64c8'], ['Copper Flake', '#b45e2a', '#2a1a12'], ['Candy Purple', '#8828b0', '#f4d040']],
      [['Chrome', '#c4ccd8', '#d02c2a'], ['Gold Leaf', '#e2b040', '#26262e']],
    ];
    const PROPER = [['Kestrel', 'Lark', 'Saffron', 'Night Heron', 'Old Faithful'], ['Quicksilver', 'Silver Swallow', 'Goldcrest', 'Whistling Arrow', 'Lady Lightning', 'The Comet']];
    const TIERWORD = TIERS;
    // the colour tier (docs/RETIER-07.md): sp.tn (the rarity class) still makes the Set, the order and the Rarest Car; the colour sp.ct follows
    // how rare the car is, from the piece's own odds (ln of each choice's odds next to the likeliest): its class, its body within the class,
    // a hot motor, a proper name and its paint pattern
    const lnO = Math.log, PATW = { Stripes: 3, Roundel: 3, Band: 2, 'Two-Tone': 2, Plain: 1, Stripe: 3 };
    const ctScore = sp => {
      const cl = CLASS_M[sp.tn], w = cl.find(m => m[0] === sp.model)[1], wMax = Math.max(...cl.map(m => m[1]));
      let s = lnO(0.89 / [0.89, 0.094, 0.0136, 0.0024][sp.tn]) + 0.5 * lnO(wMax / w) + 0.5 * lnO(3 / PATW[sp.pattern]);
      if (sp.hot) s += lnO(0.9 / 0.1);
      if (sp.tn === 1 && sp.proper) s += lnO(0.6 / 0.4);
      return s;
    };
    const C1 = 0.5, C2 = 2.5, C3 = 4.1;   // colour-tier cut-offs on ctScore (about 67% / 20% / 10% / 3% of the cars shown)
    const ctOf = sp => (s => s >= C3 ? 3 : s >= C2 ? 2 : s >= C1 ? 1 : 0)(ctScore(sp));
    // with a Grade handed in (fix.G, the cell's), the box's cars are drawn again, on and on, until the best of them is that tier:
    // nothing drawn before them (the room, the light) hangs on them, and what comes after (the track, the record) is drawn
    // fresh for whatever cars there are, so that's exactly natural kept to the cell
    let nCars = 0, usedNum = null, SPEC = null;
    for (let a = 0; a < 200000; a++) {
    nCars = (() => { const v = R(); return v < 0.16 ? 2 : v < 0.48 ? 3 : v < 0.78 ? 4 : v < 0.955 ? 5 : 6; })();
    usedNum = new Set();
    SPEC = [];
    for (let i = 0; i < nCars; i++) {
      const cr = R(), tn = cr < 0.0024 ? 3 : cr < 0.016 ? 2 : cr < 0.11 ? 1 : 0, mm = pickw(CLASS_M[tn]), model = mm[0], tier = mm[2];
      const lv = any(LIV[tier]);
      let num; do { num = 1 + Math.floor(R() * 99); } while (usedNum.has(num)); usedNum.add(num);
      const pattern = tier === 3 ? 'Stripe' : pickw([['Stripes', 3], ['Roundel', 3], ['Band', 2], ['Two-Tone', 2], ['Plain', 1]])[0];
      const hot = tier < 3 && R() < 0.1;
      const proper = tn >= 2 ? any(PROPER[1]) : tn === 1 && R() < 0.4 ? any(PROPER[0]) : null;
      const base = [[104, 118, 172, 1.0], [120, 138, 196, 1.12], [136, 160, 214, 1.22], [178, 236, 236, 1.32]][tier];
      const j = 0.97 + R() * 0.06;
      SPEC.push({ i, tier, tn, model, livery: lv[0], c1: H3(lv[1]), c2: H3(lv[2]), num, pattern, hot, proper,
        vmax: base[0] * j * (hot ? 1.12 : 1), acc: base[1] * j * (hot ? 1.15 : 1), grip: base[2] * j, mag: base[3],
        name: (proper ? '“' + proper + '” ' : lv[0] + ' ') + model + ' No. ' + num });
    }
    for (const sp of SPEC) sp.ct = ctOf(sp);
    if (!fix.G || GRADES[Math.max(...SPEC.map(sp => sp.ct))] === fix.G) break;
    }

    // ---- the track: real pieces, laid down by a turtle ----
    // ['S', len] straight, ['X', len] crossover, ['C', ang, r] curve (ang > 0 turns toward the turtle's side),
    // ['O', r, shift] a vertical loop that comes down shifted sideways
    const HWT = 11, LANE = 5.2, TH = 1.2, DS = 0.4;
    const pieceEnd = (p, x, y, h) => {
      if (p[0] === 'C') { const a = p[1], r = p[2], s = Math.sign(a); return [x + s * r * (Math.sin(h + a) - Math.sin(h)), y + s * r * (Math.cos(h) - Math.cos(h + a)), h + a]; }
      if (p[0] === 'O') return [x - Math.sin(h) * p[2], y + Math.cos(h) * p[2], h];
      return [x + p[1] * Math.cos(h), y + p[1] * Math.sin(h), h];
    };
    const plen = p => p[0] === 'C' ? Math.abs(p[1]) * p[2] : p[0] === 'O' ? TAU * p[1] : p[1];
    // solve two unknown straight lengths ('A', 'B') so the circuit closes
    const solve = (pieces, h0) => {
      let x = 0, y = 0, h = h0, dA = null, dB = null;
      for (const p of pieces) { if (p[1] === 'A') dA = [Math.cos(h), Math.sin(h)]; else if (p[1] === 'B') dB = [Math.cos(h), Math.sin(h)]; else [x, y, h] = pieceEnd(p, x, y, h); }
      const det = dA[0] * dB[1] - dA[1] * dB[0]; if (Math.abs(det) < 0.4) return null;
      const A = (-x * dB[1] + y * dB[0]) / det, B = (-dA[0] * y + dA[1] * x) / det;
      if (A < 6 || B < 6) return null;
      return pieces.map(p => p[1] === 'A' ? [p[0], A] : p[1] === 'B' ? [p[0], B] : p);
    };
    const D2R = Math.PI / 180;
    const genGP = (total, withLoop, nMut) => {
      let T;
      if (total === 360 || nMut !== undefined) {
        T = Array.from({ length: total / 90 }, () => [90, any([24, 30, 36])]);
        const nm = nMut !== undefined ? nMut : 1 + Math.floor(R() * 3);
        for (let m = 0; m < nm; m++) {
          const i = Math.floor(R() * T.length), k = R();
          if (k < 0.28 && T[i][0] === 90) T.splice(i, 1, [180, any([22, 26])], [-90, any([26, 30])]);
          else if (k < 0.5) T.splice(i, 0, ...(R() < 0.5 ? [[45, 30], [-45, 30]] : [[-45, 30], [45, 30]]));
          else if (k < 0.72 && i < T.length - 1 && T[i][0] === 90 && T[i + 1][0] === 90) T.splice(i, 2, [180, any([30, 34, 38])]);
          else if (k < 0.86 && T[i][0] === 90) T.splice(i, 1, [45, 34], [45, 34]);
          else T.splice(i, 0, [-90, 26], [90, 26]);
        }
      } else if (total === 0) {
        const r1 = any([24, 28]), r2 = any([24, 28]);
        T = R() < 0.5 ? [[90, r1], [90, r1], [90, r1], [-90, r2], [-90, r2], [-90, r2]] : [[90, r1], [135, r1], [45, r1], [-90, r2], [-135, r2], [-45, r2]];
      } else T = Array.from({ length: 8 }, () => [90, any([22, 26, 30])]);
      const n = T.length, SL = T.map(() => R() < 0.2 ? 0 : 8 + Math.floor(R() * 46));
      const hd = []; { let h = 0; for (let i = 0; i < n; i++) { hd.push(h); h += T[i][0]; } }
      const pairs = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.abs(Math.sin((hd[a] - hd[b]) * D2R)) > 0.6) pairs.push([a, b]);
      for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = pairs[i]; pairs[i] = pairs[j]; pairs[j] = t; }
      for (const [a, b] of pairs.slice(0, 6)) {
        const pcs = [], h0 = 0;
        let loopAt = -1;
        if (withLoop) { const cand = []; for (let i = 0; i < n; i++) if (i !== a && i !== b && hd[i] % 180 === 0) cand.push(i); if (!cand.length) continue; loopAt = any(cand); }
        for (let i = 0; i < n; i++) {
          if (i === a) pcs.push(['S', 'A']); else if (i === b) pcs.push(['S', 'B']);
          else if (i === loopAt) { pcs.push(['S', 40], ['O', 18, (R() < 0.5 ? 1 : -1) * 28], ['S', 22]); }
          else if (SL[i] > 0) pcs.push(['S', SL[i]]);
          pcs.push(['C', T[i][0] * D2R, T[i][1]]);
        }
        const out = solve(pcs, h0);
        if (out) return out;
      }
      return null;
    };
    // the Grand Tour: a comb of long fingers and banked hairpins hanging from the back straight, a loop
    // on the front straight, all inside one big rectangle
    const genGT = (wide, attempt0) => {
      const hp = wide ? 4 : 2, r = any([26, 30]), r2 = wide ? 18 : any([18, 20]), depth = (wide ? 50 : 64) + Math.floor(R() * (wide ? 34 : 44)), loop = attempt0 < 40;
      const Rs = (loop ? 28 : 0) - 2 * r + 2 * r2 + depth + 44 + Math.floor(R() * 10);
      const pcs = [['S', 'A']];
      if (loop) pcs.push(['S', 24], ['O', 18, 28, 1], ['S', 20]);
      pcs.push(['C', -Math.PI / 2, r], ['S', Rs], ['C', -Math.PI / 2, r], ['S', (wide ? 8 : 16) + Math.floor(R() * 20)], ['C', -Math.PI / 2, r2]);
      for (let i = 0; i < hp; i++) pcs.push(['S', depth], ['C', (i % 2 ? -1 : 1) * Math.PI, r2]);
      pcs.push(['S', 'B'], ['C', -Math.PI / 2, r]);
      return solve(pcs, 0) ? pcs : null;   // solved again at the scale it is laid at
    };
    // sample a closed list of pieces every DS units
    const sample = (pieces, h0) => {
      const counts = new Int32Array(pieces.length);
      let count = 0;
      for (let i = 0; i < pieces.length; i++) { counts[i] = Math.max(1, Math.round(plen(pieces[i]) / DS)); count += counts[i]; }
      const P = { x: new Float64Array(count), y: new Float64Array(count), z: new Float64Array(count), h: new Float64Array(count),
        k: new Float64Array(count), pi: new Int32Array(count), lp: new Float64Array(count), jt: new Uint8Array(count) };
      let x = 0, y = 0, h = h0, at = 0;
      pieces.forEach((p, pi) => {
        const len = plen(p), n = counts[pi], sh = Math.sin(h), ch = Math.cos(h);
        for (let i = 0; i < n; i++) {
          const f = i / n; let px, py, pz = 0, ph = h, k = 0, lp = -1, jt = 0;
          if (p[0] === 'C') { const a = p[1] * f, s = Math.sign(p[1]), r = p[2]; px = x + s * r * (Math.sin(h + a) - sh); py = y + s * r * (ch - Math.cos(h + a)); ph = h + a; k = s / r; jt = i === 0 || Math.floor(Math.abs(a) / (22.5 * D2R) + 1e-6) !== Math.floor(Math.abs(p[1] * (i - 1) / n) / (22.5 * D2R) + 1e-6) ? 1 : 0; }
          else if (p[0] === 'O') { const q = TAU * f, r = p[1], sq = Math.sin(q); px = x + ch * r * sq - sh * p[2] * sstep(f * 1.1 - 0.05); py = y + sh * r * sq + ch * p[2] * sstep(f * 1.1 - 0.05); pz = r * (1 - Math.cos(q)); lp = q; }
          else { px = x + ch * len * f; py = y + sh * len * f; jt = i === 0 || Math.floor(i * len / n / 30) !== Math.floor((i - 1) * len / n / 30) ? 1 : 0; }
          P.x[at] = px; P.y[at] = py; P.z[at] = pz; P.h[at] = ph; P.k[at] = k; P.pi[at] = pi; P.lp[at] = lp; P.jt[at++] = jt;
        }
        [x, y, h] = pieceEnd(p, x, y, h);
      });
      P.n = P.x.length; P.pieces = pieces; return P;
    };
    // plan crossings (loops left out), as pairs of sample indices
    const crossings = (P, want) => {
      const out = [], n = P.n, step = 5;
      for (let i = 0; i < n; i += step) {
        const i2 = (i + step) % n; if (P.lp[i] >= 0 || P.lp[i2] >= 0) continue;
        const ax = P.x[i], ay = P.y[i], bx = P.x[i2], by = P.y[i2];
        // Leave a small margin at endpoints before the original floating-point intersection test.
        const x0 = Math.min(ax, bx) - 1e-7, x1 = Math.max(ax, bx) + 1e-7, y0 = Math.min(ay, by) - 1e-7, y1 = Math.max(ay, by) + 1e-7;
        for (let j = i + 40; j < n; j += step) {
          if (n - j + i < 40) break;
          const j2 = (j + step) % n; if (P.lp[j] >= 0 || P.lp[j2] >= 0) continue;
          const cx = P.x[j], cy = P.y[j], dx = P.x[j2], dy = P.y[j2];
          // Disjoint bounding boxes cannot intersect; retain the original arithmetic for survivors.
          if ((cx < x0 && dx < x0) || (cx > x1 && dx > x1) || (cy < y0 && dy < y0) || (cy > y1 && dy > y1)) continue;
          const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(d) < 1e-9) continue;
          const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
          if (u >= 0 && u < 1 && v >= 0 && v < 1) {
            const angle = Math.abs(d) / (Math.hypot(bx - ax, by - ay) * Math.hypot(dx - cx, dy - cy));
            if (out.length === want || angle < 0.55 || Math.min(Math.abs(i - j), n - Math.abs(i - j)) * DS < 120) return null;
            out.push([i, j, angle]);
          }
        }
      }
      return out;
    };

    // ---- the floor plan: where the track lies, and room for the pit row ----
    const OX = -150, OY = -150, OW = 300, OH = 262;
    const OCC = new Uint8Array(OW * OH);
    const occMark = (x, y) => { const i = Math.floor(x) - OX, j = Math.floor(y) - OY; if (i >= 0 && j >= 0 && i < OW && j < OH) OCC[j * OW + i] = 1; };
    const SAT = new Int32Array((OW + 1) * (OH + 1));
    const satBuild = () => { for (let j = 0; j < OH; j++) for (let i = 0; i < OW; i++) SAT[(j + 1) * (OW + 1) + i + 1] = OCC[j * OW + i] + SAT[j * (OW + 1) + i + 1] + SAT[(j + 1) * (OW + 1) + i] - SAT[j * (OW + 1) + i]; };
    const freeRect = (x0, y0, w, h) => { const i0 = Math.floor(x0) - OX, j0 = Math.floor(y0) - OY, i1 = i0 + Math.ceil(w), j1 = j0 + Math.ceil(h); if (i0 < 0 || j0 < 0 || i1 > OW || j1 > OH) return false; return SAT[j1 * (OW + 1) + i1] - SAT[j0 * (OW + 1) + i1] - SAT[j1 * (OW + 1) + i0] + SAT[j0 * (OW + 1) + i0] === 0; };
    const onScreen = (x, y, z) => { const q = proj(x, y, z); return q[0] >= 2 && q[0] <= 198 && q[1] >= 2 && q[1] <= 197; };
    const markTrack = Pp => {
      OCC.fill(0);
      for (let k = 0; k < Pp.n; k += 2) {
        const x = Pp.x[k], y = Pp.y[k], sh = Math.sin(Pp.h[k]), ch = Math.cos(Pp.h[k]);
        for (let w = -HWT - 3; w <= HWT + 3; w++) {
          const i = Math.floor(x - sh * w) - OX, j = Math.floor(y + ch * w) - OY;
          if (i >= 0 && j >= 0 && i < OW && j < OH) OCC[j * OW + i] = 1;
        }
      }
    };
    const BAYW = 22, BAYD = 15, PITW = 2 * BAYW + 4, TOWW = 12, PITD = 2 * BAYD + 6;
    const NEED = Math.min(4, nCars - 2);
    // the spare cars wait in a pit row (four bays and a lap tower) on clear floor, often in the infield;
    // without room for one, on the floor by the track
    const planPit = Pp => {
      markTrack(Pp); satBuild();
      const towerLeft = R() < 0.5, xPref = (R() - 0.5) * 90;
      let PIT = null, best = -1e9;
      for (let y0 = 92 - PITD; y0 > BACK; y0 -= 2) {
        if (y0 * 1.2 <= best) break; // Every later row has an even smaller maximum score.
        for (let x0 = -130; x0 < 130 - PITW - TOWW; x0 += 2) {
        const sc = y0 * 1.2 - Math.abs(x0 + (PITW + TOWW) / 2 - xPref) * 0.35;
        if (sc <= best) continue;
        if (!freeRect(x0 - 2, y0 - 2, PITW + TOWW + 4, PITD + 4)) continue;
        if (!onScreen(x0, y0 + PITD, 0) || !onScreen(x0 + PITW + TOWW, y0 + PITD, 0) || !onScreen(x0, y0, 27) || !onScreen(x0 + PITW + TOWW, y0, 27)) continue;
        if (sc > best) { best = sc; PIT = { x0: towerLeft ? x0 + TOWW : x0, y0, tx: towerLeft ? x0 : x0 + PITW }; }
      }
      }
      const bays = [];
      if (PIT) for (let b = 0; b < 4; b++) bays.push({ x: PIT.x0 + 2 + (b % 2) * BAYW + BAYW / 2, y: PIT.y0 + 4 + (b >> 1) * BAYD + BAYD / 2, z: 1.2, yaw: towerLeft ? 0 : Math.PI });
      else for (let t = 0; t < 500 && bays.length < 4; t++) { const x = -104 + R() * 208, y = BACK + 10 + R() * 180; if (freeRect(x - 11, y - 11, 22, 22) && onScreen(x - 11, y + 10, 0) && onScreen(x + 11, y + 10, 0) && onScreen(x - 11, y - 10, 6) && onScreen(x + 11, y - 10, 6) && bays.every(b => Math.hypot(b.x - x, b.y - y) > 22)) bays.push({ x, y, z: 0, yaw: R() * TAU, loose: true }); }
      // tighter spots, lined up with the room, between the straights
      if (!PIT) for (let t = 0; t < 600 && bays.length < NEED; t++) { const x = -104 + R() * 208, y = BACK + 8 + R() * 184; if (freeRect(x - 10, y - 6, 20, 12) && onScreen(x - 10, y + 7, 0) && onScreen(x + 10, y + 7, 0) && onScreen(x - 10, y - 7, 6) && onScreen(x + 10, y - 7, 6) && bays.every(b => Math.abs(b.x - x) > 21 || Math.abs(b.y - y) > 13)) bays.push({ x, y, z: 0, yaw: R() < 0.5 ? 0 : Math.PI, loose: true }); }
      if (!PIT && bays.length < NEED) return null;
      return { PIT, bays, towerLeft };
    };

    // ---- choose a layout, then blow it up until it fills the floor ----
    // Grand Tour (super rare): the longest course in the box, a double spiral with a bridge, banked
    // curves and a loop-the-loop, packed into the whole floor
    let FAM = pickw([['Banked Oval', 16], ['Figure of Eight', 22], ['Grand Prix Circuit', 32], ['Over-and-Under', 20], ['Loop Speedway', 10], ['Grand Tour', 2.6]])[0];
    let TR = null, special = '', xoPiece = -1, startK = 0;
    const cands = [];
    const H0S = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    const scaleP = (pieces, s) => pieces.map(p => p[3] || typeof p[1] === 'string' ? p : p[0] === 'C' ? ['C', p[1], p[2] * s] : p[0] === 'O' ? ['O', p[1] * s, p[2] * s] : [p[0], p[1] * s]);
    // lay pieces out at scale s: sample, find the crossing, lift the bridge, bank the big curves, check for overlaps
    const layOut = (pieces, h0, want, fam, s, bumpPick, bankIt, turn = 0) => {
      let pcs = scaleP(pieces, s);
      if (pcs.some(p => typeof p[1] === 'string')) { pcs = solve(pcs, 0); if (!pcs) return null; }
      const P = sample(pcs, h0), n = P.n;
      const cr = fam === 'Grand Tour' ? [] : crossings(P, want);   // the comb never crosses itself
      if (!cr) return null;
      const m = cr.length;
      if (m !== want) return null;
      for (const c2 of cr) { if (c2[2] < 0.55) return null;   // crossings at a shallow angle don't bridge well
        if (Math.min(Math.abs(c2[0] - c2[1]), n - Math.abs(c2[0] - c2[1])) * DS < 120) return null; }
      // banking: 180-degree curves of radius 30 or more
      const bk = new Set();
      if (bankIt) pcs.forEach((p, pi) => { if (p[0] === 'C' && Math.abs(p[1]) > 3 && (p[2] >= 30 || fam === 'Grand Tour')) bk.add(pi); });
      const BKS = new Float64Array(n);
      { const raw = new Float64Array(n); for (let k = 0; k < n; k++) if (bk.has(P.pi[k])) raw[k] = -Math.sign(P.k[k]) * 0.42; const W = 30; let acc = 0; for (let k = -W; k <= W; k++) acc += raw[(k + n) % n]; for (let k = 0; k < n; k++) { BKS[k] = acc / (2 * W + 1); acc += raw[(k + W + 1) % n] - raw[(k - W + n) % n]; } }
      // which pass of each crossing goes over on a bridge: try the choices until nothing collides
      const nearLoop = b2 => { for (let k = -Math.round(80 / DS); k <= Math.round(80 / DS); k += 4) if (P.lp[(b2 + k + n) % n] >= 0) return true; return false; };
      // Linked sample indices avoid per-cell arrays and a large list of close pairs.
      // Test height first and stop as soon as a bridge choice collides.
      const cell = new Map(), key = (a, b) => (a + 200) * 1000 + b + 200, nc = Math.ceil(n / 5);
      const cellX = new Int32Array(nc), cellY = new Int32Array(nc), next = new Int32Array(nc);
      for (let i = 0, t = 0; i < n; i += 5, t++) {
        const cx = Math.floor(P.x[i] / 25), cy = Math.floor(P.y[i] / 25), k = key(cx, cy), head = cell.get(k);
        cellX[t] = cx; cellY[t] = cy; next[t] = head === undefined ? -1 : head; cell.set(k, t);
      }
      const collides = Zt => {
        for (let i = 0, t = 0; i < n; i += 5, t++) {
          for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
            const head = cell.get(key(cellX[t] + ox, cellY[t] + oy));
            for (let u = head === undefined ? -1 : head; u >= 0; u = next[u]) {
              const j = u * 5;
              if (j <= i || Math.min(j - i, n - j + i) < 75 || Math.abs(Zt[i] - Zt[j]) > 10) continue;
              if (Math.hypot(P.x[i] - P.x[j], P.y[i] - P.y[j]) < 2 * HWT + 3) return true;
            }
          }
        }
        return false;
      };
      let Z = null, bumps = [];
      for (let mask = 0; mask < (m ? 1 << m : 1) && !Z; mask++) {
        const mk = bumpPick ? mask : ((1 << m) - 1) ^ mask;
        bumps = cr.map((c2, idx) => (mk >> idx) & 1 ? c2[1] : c2[0]);
        if (fam === 'Figure of Eight') bumps = [Math.round((plen(pcs[0]) + plen(pcs[1]) + plen(pcs[2]) / 2) / DS) % n];
        if (bumps.some(nearLoop)) continue;
        const Zt = new Float64Array(n);
        for (let k = 0; k < n; k++) { let lift = 0; for (const b2 of bumps) { const dd = Math.min(Math.abs(k - b2), n - Math.abs(k - b2)) * DS; lift = Math.max(lift, sstep((52 - dd) / 42)); } Zt[k] = P.z[k] + TH + 14 * lift + HWT * Math.abs(Math.sin(BKS[k])); }
        if (!collides(Zt)) Z = Zt;
      }
      if (!Z) return null;
      const bump = bumps.length ? bumps[0] : null;
      // turn the layout so the (first) bridge runs across the view, where its side, rails and trestles show
      if (bump !== null) {
        let br = 0, bs = 9; for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const v = Math.abs(Math.sin(P.h[bump] + r)); if (v < bs - 1e-6) { bs = v; br = r; } }
        if (br) { const cr2 = Math.cos(br), sr2 = Math.sin(br); for (let k = 0; k < n; k++) { const x = P.x[k], y = P.y[k]; P.x[k] = x * cr2 - y * sr2; P.y[k] = x * sr2 + y * cr2; P.h[k] += br; } }
      }
      if (turn) { const c3 = Math.cos(turn), s3 = Math.sin(turn); for (let k = 0; k < n; k++) { const x = P.x[k], y = P.y[k]; P.x[k] = x * c3 - y * s3; P.y[k] = x * s3 + y * c3; P.h[k] += turn; } }
      return { P, Z, BKS, fam, pieces: pcs, bump, bumps, bk, cross: cr.flatMap(c2 => [c2[0], c2[1]]), s };
    };
    // Reuse temporary edge storage within this call; returned track state owns all its buffers.
    const placeFrames = new WeakMap();
    let placeEdges = new Float64Array(0);
    // where a layout (its positions scaled by s) fits on the floor and in the frame: [dx, first dy, last dy]
    const placeAt = (L, s, kst = 6) => {
      const P = L.P, n = P.n; let x0 = 1e9, x1 = -1e9, y0 = 1e9;
      for (let k = 0; k < n; k += 3) { x0 = Math.min(x0, P.x[k] * s); x1 = Math.max(x1, P.x[k] * s); y0 = Math.min(y0, P.y[k] * s); }
      const dx = -(x0 + x1) / 2;
      let frame = placeFrames.get(P);
      if (!frame) {
        frame = new Float64Array(Math.ceil(n / 6) * 2);
        for (let k = 0, j = 0; k < n; k += 6, j += 2) { frame[j] = Math.sin(P.h[k]); frame[j + 1] = Math.cos(P.h[k]); }
        placeFrames.set(P, frame);
      }
      const size = Math.ceil(n / kst) * 8;
      if (placeEdges.length < size) placeEdges = new Float64Array(size);
      const E = placeEdges;
      for (let k = 0, i = 0; k < n; k += kst) for (const w of [-HWT - 2, HWT + 2]) {
        E[i++] = P.x[k] * s + dx - frame[k / 3] * w;
        E[i++] = P.y[k] * s;
        E[i++] = frame[k / 3 + 1] * w;
        E[i++] = L.Z[k] + (s - 1) * P.z[k];
      }
      const fits = (dy, i) => {
        const y = E[i + 1] + dy + E[i + 2];
        if (y < BACK) return false;
        const q = proj(E[i], y, E[i + 3]);
        return !(q[0] < 3 || q[0] > 197 || q[1] > 196 || q[1] < 4);
      };
      // Failed placements often fail at the same edge again on the next scan row.
      let failed = 0;
      const ok = dy => {
        if (!fits(dy, failed)) return false;
        for (let i = 0; i < size; i += 4) if (i !== failed && !fits(dy, i)) { failed = i; return false; }
        return true;
      };
      const d0 = BACK + HWT + 3 - y0; let lo = null, hi = null;
      for (let dy = d0; dy < d0 + 170; dy += 2) { if (ok(dy)) { if (lo === null) lo = dy; hi = dy; } else if (lo !== null) break; }
      return lo === null ? null : [dx, lo, hi];
    };
    for (let attempt = 0; attempt < 90 && cands.length < (FAM === 'Grand Tour' ? 1 : 3) && !(attempt >= 40 && cands.length); attempt++) {
      let pieces = null, h0 = any(H0S), want = 0, fam = FAM;
      if (attempt >= 60) fam = FAM === 'Grand Tour' ? 'Over-and-Under' : 'Banked Oval';
      if (fam === 'Banked Oval') { const r = any([30, 34, 38]), L = 30 + Math.floor(R() * 60); pieces = [['S', L / 2], ['C', Math.PI, r], ['S', L], ['C', Math.PI, r], ['S', L / 2]]; h0 = R() < 0.75 ? (R() < 0.5 ? 0 : Math.PI) : (R() < 0.5 ? Math.PI / 2 : -Math.PI / 2); }
      else if (fam === 'Figure of Eight') { const al = any([45, 40, 34]) * D2R, r = any([22, 24, 26]), a = r / Math.tan(al), sg = R() < 0.5 ? 1 : -1; pieces = [['S', a], ['C', -sg * (TAU - 2 * al), r], ['S', 2 * a], ['C', sg * (TAU - 2 * al), r], ['S', a]]; h0 = sg * al + (R() < 0.6 ? 0 : Math.PI / 2) + (R() < 0.5 ? 0 : Math.PI); want = 1; }
      else if (fam === 'Over-and-Under') { pieces = genGP(R() < 0.55 ? 0 : 720, false); want = 1; }
      else if (fam === 'Grand Tour') { pieces = genGT(attempt < 3, attempt); want = 0; }
      else pieces = genGP(360, fam === 'Loop Speedway');
      if (!pieces) continue;
      const hs = fam === 'Figure of Eight' || fam === 'Banked Oval' ? h0 : fam === 'Loop Speedway' ? any([0, Math.PI]) : any(H0S);
      const bumpPick = R() < 0.5, bankIt = fam === 'Banked Oval' || fam === 'Grand Tour' || (fam === 'Grand Prix Circuit' && R() < 0.45);
      const L1 = layOut(pieces, hs, want, fam, 1, bumpPick, bankIt);
      if (!L1) continue;
      // the biggest scale that still fits the frame, for each way round the layout can lie; the one that
      // fills most of the frame wins (a bridge prefers to run across the view)
      const sMin = fam === 'Grand Tour' ? 0.86 : 1;
      const turned = th => { if (!th) return L1; const c3 = Math.cos(th), s3 = Math.sin(th), Pp = L1.P, Q = { x: [], y: [], h: [], z: Pp.z, n: Pp.n }; for (let k = 0; k < Pp.n; k++) { Q.x.push(Pp.x[k] * c3 - Pp.y[k] * s3); Q.y.push(Pp.x[k] * s3 + Pp.y[k] * c3); Q.h.push(Pp.h[k] + th); } return { P: Q, Z: L1.Z }; };
      let best = null;
      for (const th of fam === 'Grand Tour' ? [0, Math.PI / 2] : [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const Lt = turned(th);
        let pl = placeAt(Lt, sMin, 12);
        if (!pl) continue;
        let sLo = sMin, sHi = 2.4;
        const hiPl = placeAt(Lt, sHi, 12);
        if (hiPl) { sLo = sHi; pl = hiPl; } else for (let it = 0; it < (fam === 'Grand Tour' ? 4 : 6); it++) { const m2 = (sLo + sHi) / 2, midPl = placeAt(Lt, m2, 12); if (midPl) { sLo = m2; pl = midPl; } else sHi = m2; }
        let q0 = 1e9, q1 = -1e9, r0 = 1e9, r1 = -1e9;
        for (let k = 0; k < Lt.P.n; k += 8) { const q = proj(Lt.P.x[k] * sLo + pl[0], Lt.P.y[k] * sLo + pl[1], Lt.Z[k]); q0 = Math.min(q0, q[0]); q1 = Math.max(q1, q[0]); r0 = Math.min(r0, q[1]); r1 = Math.max(r1, q[1]); }
        const fill = (q1 - q0) * (r1 - r0) * (L1.bump !== null && Math.abs(Math.sin(th)) > 0.5 ? 0.85 : 1);
        if (!best || fill > best.fill) best = { th, sLo, fill };
      }
      if (!best) continue;
      const sLo = best.sLo;
      // lay it out for real at that scale (stepping down until there is room for the spare cars)
      let got = null;
      for (let s = sLo, tries = 0; tries < (fam === 'Grand Tour' ? 2 : 6) && !got; tries++, s = Math.max(sMin, s - 0.09)) {
        const L = layOut(pieces, hs, want, fam, s, bumpPick, bankIt, best.th);
        if (L) {
          const pl = placeAt(L, 1);
          if (pl) {
            const dy = Math.round((pl[1] + pl[2]) / 2 + (R() - 0.5) * (pl[2] - pl[1]) * 0.5);
            for (let k = 0; k < L.P.n; k++) { L.P.x[k] += pl[0]; L.P.y[k] += dy; }
            const plan = NEED > 0 ? planPit(L.P) : { PIT: null, bays: [], towerLeft: false };
            if (plan) { L.plan = plan; got = L; }
          }
        }
        if (s <= sMin) break;
      }
      if (!got) continue;
      // how much of the frame it covers
      let q0 = 1e9, q1 = -1e9, r0 = 1e9, r1 = -1e9;
      for (let k = 0; k < got.P.n; k += 8) { const q = proj(got.P.x[k], got.P.y[k], got.Z[k]); q0 = Math.min(q0, q[0]); q1 = Math.max(q1, q[0]); r0 = Math.min(r0, q[1]); r1 = Math.max(r1, q[1]); }
      got.area = (q1 - q0 + 20) * (r1 - r0 + 20) * (0.85 + 0.3 * R());
      cands.push(got);
    }
    for (const cd of cands) if (!TR || cd.area > TR.area) TR = cd;
    if (!TR) throw new Error('no track');
    FAM = TR.fam;
    const P = TR.P, NS = P.n, CZ = TR.Z, BKS = TR.BKS;
    // the start line on the longest straight; a crossover on the next longest
    {
      // the start line on the longest straight that is clear of the bridge and the loop
      const strs = TR.pieces.map((p, pi) => [pi, p[0] === 'S' ? p[1] : 0]).filter(e => e[1] > 0).sort((a2, b2) => b2[1] - a2[1]);
      const clear = k => { for (let j = -130; j <= 130; j += 5) { const kk = (k + j + NS) % NS; if (P.lp[kk] >= 0) return false; for (const cx of TR.cross) if (Math.abs(kk - cx) < 5) return false; } return true; };
      let best = strs[0][0], bl = strs[0][1];
      startK = -1;
      for (const [pi, L] of strs) { let k0 = 0; while (P.pi[k0] !== pi) k0++; for (const f of [0.35, 0.6, 0.15, 0.85]) { const k = (k0 + Math.round(L * f / DS)) % NS; if (clear(k)) { startK = k; best = pi; bl = L; break; } } if (startK >= 0) break; }
      if (startK < 0) { let k0 = 0; while (P.pi[k0] !== best) k0++; startK = (k0 + Math.round(bl * 0.35 / DS)) % NS; }
      let second = -1, sl = 0; for (const [pi, L] of strs) if (pi !== best && L > sl) { second = pi; sl = L; }
      if (TR.bump === null && second >= 0 && sl >= 30 && FAM !== 'Figure of Eight') xoPiece = second;
      if (TR.bump !== null) special = 'Bridge';
      if (TR.bk.size) special = special ? special + ' and Banking' : 'Banked Curves';
      if (FAM === 'Grand Tour') special = 'Banked Hairpins';
      if (P.lp.some(v => v >= 0)) special = TR.bump !== null && TR.bk.size ? 'Bridge, Banking and Loop' : TR.bump !== null ? 'Bridge and Loop' : FAM === 'Grand Tour' ? 'Banked Hairpins and Loop' : TR.bk.size ? 'Banking and Loop' : 'Loop-the-Loop';
      if (!special) { const hp = TR.pieces.some(p => p[0] === 'C' && Math.abs(p[1]) > 3 && p[2] < 28), ch = TR.pieces.some(p => p[0] === 'C' && Math.abs(Math.abs(p[1]) - Math.PI / 4) < 0.01); special = hp ? 'Hairpin' : ch ? 'Chicane' : xoPiece >= 0 ? 'Crossover' : 'Sweepers'; }
    }
    // frames: tangent, side (banked) and up at every sample
    const TX = new Float64Array(NS), TY = new Float64Array(NS), TZ = new Float64Array(NS), NX = new Float64Array(NS), NY = new Float64Array(NS), NZ = new Float64Array(NS), UX = new Float64Array(NS), UY = new Float64Array(NS), UZ = new Float64Array(NS), SA = new Float64Array(NS + 1);
    for (let k = 0; k < NS; k++) {
      const a = (k + NS - 2) % NS, b = (k + 2) % NS;
      let [tx, ty, tz] = nrm(P.x[b] - P.x[a], P.y[b] - P.y[a], CZ[b] - CZ[a]);
      let sx = -Math.sin(P.h[k]), sy = Math.cos(P.h[k]), sz = 0;
      let [ux, uy, uz] = [ty * sz - tz * sy, tz * sx - tx * sz, tx * sy - ty * sx];
      { const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; }
      if (P.lp[k] < 0 && uz < 0) { ux = -ux; uy = -uy; uz = -uz; }
      [sx, sy, sz] = nrm(uy * tz - uz * ty, uz * tx - ux * tz, ux * ty - uy * tx);
      // the side vector should point to the turtle's side
      if (sx * -Math.sin(P.h[k]) + sy * Math.cos(P.h[k]) < 0) { sx = -sx; sy = -sy; sz = -sz; ux = -ux; uy = -uy; uz = -uz; }
      const b2 = BKS[k], cb = Math.cos(b2), sb = Math.sin(b2);
      TX[k] = tx; TY[k] = ty; TZ[k] = tz;
      NX[k] = sx * cb + ux * sb; NY[k] = sy * cb + uy * sb; NZ[k] = sz * cb + uz * sb;
      UX[k] = ux * cb - sx * sb; UY[k] = uy * cb - sy * sb; UZ[k] = uz * cb - sz * sb;
      if (k) SA[k] = SA[k - 1] + Math.hypot(P.x[k] - P.x[k - 1], P.y[k] - P.y[k - 1], CZ[k] - CZ[k - 1]);
    }
    SA[NS] = SA[NS - 1] + Math.hypot(P.x[0] - P.x[NS - 1], P.y[0] - P.y[NS - 1], CZ[0] - CZ[NS - 1]);
    // the crossover swaps the lanes; a lane path is two laps long, so it closes
    let xo0 = -1, xo1 = -1;
    if (xoPiece >= 0) { for (let k = 0; k < NS; k++) if (P.pi[k] === xoPiece) { if (xo0 < 0) xo0 = k; xo1 = k; } const m = (xo0 + xo1) >> 1; xo0 = m - 40; xo1 = m + 40; }
    const laneMul = (k, half) => { let m = 1; if (xo0 >= 0) { if (k >= xo1) m = -1; else if (k > xo0) m = 1 - 2 * (k - xo0) / (xo1 - xo0); } return half && xo0 >= 0 ? -m : m; };
    const LN = [0, 1].map(ln => {
      const n2 = NS * 2, X = new Float64Array(n2), Y = new Float64Array(n2), Zl = new Float64Array(n2), SL = new Float64Array(n2 + 1), K = new Float32Array(n2), BS = new Float32Array(n2);
      for (let i = 0; i < n2; i++) { const k = i % NS, off = (ln ? LANE : -LANE) * laneMul(k, i >= NS); X[i] = P.x[k] + NX[k] * off; Y[i] = P.y[k] + NY[k] * off; Zl[i] = CZ[k] + NZ[k] * off; BS[i] = Math.abs(Math.sin(BKS[k])); if (i) SL[i] = SL[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1], Zl[i] - Zl[i - 1]); }
      SL[n2] = SL[n2 - 1] + Math.hypot(X[0] - X[n2 - 1], Y[0] - Y[n2 - 1], Zl[0] - Zl[n2 - 1]);
      const raw = new Float32Array(n2);
      for (let i = 0; i < n2; i++) { const k = i % NS; let nearLoop = false; for (let j = -12; j <= 12; j += 3) if (P.lp[(k + j + NS) % NS] >= 0) nearLoop = true; if (nearLoop) continue; const a = (i + n2 - 4) % n2, b = (i + 4) % n2; const h1 = Math.atan2(Y[i] - Y[a], X[i] - X[a]), h2 = Math.atan2(Y[b] - Y[i], X[b] - X[i]); let d = h2 - h1; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; raw[i] = Math.abs(d) / (Math.hypot(X[i] - X[a], Y[i] - Y[a]) / 2 + Math.hypot(X[b] - X[i], Y[b] - Y[i]) / 2 + 1e-3); }
      for (let i = 0; i < n2; i++) { let m = 0; for (let j = -6; j <= 6; j++) m = Math.max(m, raw[(i + j + n2) % n2]); K[i] = m; }
      return { X, Y, Z: Zl, SL, K, BS, n: n2, L: SL[n2] };
    });

    // what the set is laid on: the rug, or the cloth on a dining table (the room's palettes stay with the art)
    let surfName = surf, rug = null, cloth = null;
    if (surf === 'Living-Room Rug') { rug = pickw([['Medallion Rug', 3], ['Rag Rug', 3], ['Braided Rug', 2], ['Shag Rug', 2]])[0]; surfName = rug; }
    if (surf === 'Dining Table') { cloth = R() < 0.45; surfName = cloth ? 'Linen Tablecloth' : 'Oak Dining Table'; }
    // ---- the track record: the fastest car in the box, driven well (the slot part of the race; a lap that leaves the slot is void) ----
    const GRAV = 150;
    // The record simulation needs only sample indices, not interpolated positions.
    const laneIndex = (ln, s) => { const Lr = LN[ln], f = ((s % Lr.L) + Lr.L) % Lr.L; let lo = 0, hi = Lr.n - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (Lr.SL[m] <= f) lo = m; else hi = m - 1; } return lo; };
    const gripAt = (ln, i, sp) => sp.grip * (1 + 2.4 * LN[ln].BS[i]);
    const startS = ln => LN[ln].SL[startK] - 10;
    function makeRacer(spi, ln, s) { return { dist: 0, sp: SPEC[spi], ln, s, v: 0, mode: 'slot', laps: 0, lapT: -1, last: 0, best: 1e9, k: 0, nerve: 0.93, P: [0, 0, 0], B: null, vel: [0, 0, 0], om: [0, 0, 0], t: 0, from: null, hop: -9, tag: -9 }; }
    const aheadIndices = new Int32Array(31);
    const ahead = (q, ln, s, sp, nerve, index) => {
      let target = sp.vmax;
      const Lr = LN[ln];
      let previous = ((s % Lr.L) + Lr.L) % Lr.L;
      for (let d = 0; d <= 90; d += 3) {
        const f = (((s + d) % Lr.L) + Lr.L) % Lr.L;
        if (f < previous) index = 0;
        while (index + 1 < Lr.n && Lr.SL[index + 1] <= f) index++;
        previous = f;
        const i = index, kap = Lr.K[i];
        aheadIndices[d / 3] = i;
        const vs = kap > 1e-4 ? nerve * Math.sqrt(gripAt(ln, i, sp) / kap) : 1e9;
        target = Math.min(target, Math.sqrt(vs * vs + 2 * 230 * Math.max(0, d - 4)));
      }
      for (let d = 0; d <= 48; d += 3) { const i = aheadIndices[d / 3]; if (P.lp[i % NS] >= 0) return Math.max(target, Math.min(sp.vmax, 95)); if (Lr.K[i] > 0.01) break; }
      return target;
    };
    function stepRacer(q, h, drive) {
      const sp = q.sp;
      if (q.mode === 'slot') {
        const Lr = LN[q.ln], i0 = laneIndex(q.ln, q.s), k0 = i0 % NS;
        let target;
        if (drive) target = drive.throttle * sp.vmax;
        else target = ahead(q, q.ln, q.s, sp, q.nerve, i0);
        const slope = TZ[k0] * (P.lp[k0] >= 0 ? 1 : 1);
        if (q.v < target) q.v = Math.min(target, q.v + sp.acc * h); else q.v = Math.max(target, q.v - 260 * h);
        q.v -= GRAV * slope * h * (P.lp[k0] >= 0 ? 0.55 : 1); if (q.v < 0) q.v = 0;
        const kap = Lr.K[i0], lim = gripAt(q.ln, i0, sp), load = q.v * q.v * kap;
        // past the limit your car slides first (it scrubs speed, the tyres smoke); much past it, it flies off
        if (load > lim) { if (drive && load < lim * 1.22) { q.v *= Math.max(0, 1 - 3.2 * h); if (!q.slideStart) q.slideStart = simT; q.slideT = simT; } else { q.slideStart = 0; q.mode = 'air'; return 'off'; } }
        if (P.lp[k0] >= 0 && UZ[k0] < -0.2 && q.v * q.v / 14 < GRAV * -UZ[k0] * 0.6 / sp.mag) { q.mode = 'air'; return 'off'; }
        if (P.lp[k0] >= 0 && q.v < 8 && Math.abs(UZ[k0]) < 0.9) { q.mode = 'air'; return 'off'; }
        const sb = q.s;
        q.s += q.v * h; q.dist += q.v * h;
        q.k = laneIndex(q.ln, q.s) % NS;
        // over the start line
        for (const mk of [Lr.SL[startK], Lr.SL[NS + startK]]) { let m2 = mk - (((sb % Lr.L) + Lr.L) % Lr.L); if (m2 <= 0) m2 += Lr.L; if (m2 <= q.s - sb) return 'line'; }
        return null;
      }
      return null;
    }
    // the track record: the fastest car in the box, driven well
    const recordCar = SPEC.reduce((a, b) => b.vmax > a.vmax ? b : a);
    let record = 0, recBest = 1e9;
    {
      for (const nv of [0.96, 0.9, 0.82, 0.7]) { if (recBest < 1e8) break; const q = makeRacer(recordCar.i, 0, startS(0)); q.nerve = nv; let laps = 0, t0 = -1;
      for (let n = 0; n < 60 * 40 && laps < (FAM === 'Grand Tour' ? 2 : 3); n++) { const r = stepRacer(q, 1 / 60, null); if (q.mode !== 'slot') { recBest = 1e9; break; } if (r === 'line') { if (t0 >= 0) { recBest = Math.min(recBest, n / 60 - t0); laps++; } t0 = n / 60; } } }
      record = recBest < 1e8 ? Math.ceil(recBest * 100) / 100 : 9.99;
    }
    // rarely the record lap still runs: a pale ghost of the fastest car (was hash[-6:] mod 1000 < 72: 1,208,016 in 16,777,216)
    const GHOST = R() < 1208016 / 16777216;
    // the guest from Tin Regiment (At the Line, its own pick: fix['At the Line'])
    const MARSHAL = fix['At the Line'] ? fix['At the Line'] !== 'Nobody' : R() < MARSH;
    // the variety pass's looks, last of all: the kit and the lid's name (dealt with different steps, coprime to their counts)
    const dl = fix.deal && fix.deal.card != null ? fix.deal.card : -1;
    const kitI = dl >= 0 ? (dl * 5 + 3) % KITS.length : Math.floor(R() * KITS.length);
    const lidI = dl >= 0 ? (dl * 7 + 11) % NLID : Math.floor(R() * NLID);
    const KIT = KITS[kitI], LID = lidOf(lidI);

    // ---- the scenery (round 2 of the variety pass, the look Scenery): a tunnel hill over a bend at the back, toy trees on clear
    // floor, or hay bales or tyre walls round the outside of the bends; placed from the track's own samples on clear floor (the
    // track, the pit row and the waiting cars kept clear), the dealt one where it fits, else the next one round that does ----
    // Caves/tunnels (Grassy Tunnel=0, Rock Tunnel=2) kept rare (~12% combined); trees, hay bales & tyre walls ~88%
    const SCEN_DEAL = [1, 3, 4, 1, 3, 4, 0, 1, 3, 4, 1, 3, 4, 2, 1, 4];
    const SCEN_W = [6, 30, 6, 29, 29];
    const pickScen = () => { let x = R() * 100; for (let i = 0; i < SCEN_W.length; i++) { x -= SCEN_W[i]; if (x < 0) return i; } return 1; };
    const scenI = dl >= 0 ? SCEN_DEAL[dl % SCEN_DEAL.length] : pickScen(), salt = Math.floor(R() * 9973);
    markTrack(P);
    for (const b of TR.plan.bays) for (let y = -12; y < 12; y++) for (let x = -10; x < 10; x++) occMark(b.x + x, b.y + y);
    if (TR.plan.PIT) { const pt = TR.plan.PIT; for (let y = -2; y < PITD + 2; y++) for (let x = -2; x < PITW + TOWW + 2; x++) occMark(Math.min(pt.x0, pt.tx) + x, pt.y0 + y); }
    const visP = (x, y, z) => { const q = proj(x, y, z); return q[0] >= 3 && q[0] <= 197 && q[1] >= 4 && q[1] <= 196; };
    const occAt = (x, y) => { const i = Math.floor(x) - OX, j = Math.floor(y) - OY; return i < 0 || j < 0 || i >= OW || j >= OH || OCC[j * OW + i] === 1; };
    const onBoard = (x, y) => !platform || (x > PLAT.x0 + 3 && x < PLAT.x1 - 3 && y > PLAT.y0 + 3);
    const hsh = (a2, b2) => ((((a2 + salt) * 73856093) ^ ((b2 - salt) * 19349663)) >>> 0) % 10007 / 10007;
    const nearK = (k, c2, d) => Math.min(Math.abs(k - c2), NS - Math.abs(k - c2)) * DS < d;
    const nearTerm = (x, y) => Math.hypot(x - P.x[startK], y - P.y[startK]) < 30;   // the controllers lie by the start line
    let TUN = null; const PROPS = [];
    const placeScen = SCEN => { TUN = null; PROPS.length = 0;
    if (SCEN === 'Grassy Tunnel' || SCEN === 'Rock Tunnel') {
      const rock = SCEN === 'Rock Tunnel', Hm = rock ? 20 : 18, Wm = HWT + 6, LEN = Math.round((rock ? 58 : 66) / DS);
      let best = -1e9;
      for (let k0 = 0; k0 < NS; k0 += 6) {
        let ok = true, ysum = 0, curv = 0, cnt = 0;
        for (let j = -14; j <= LEN + 14 && ok; j += 3) {
          const k = (k0 + j) % NS;
          if (CZ[k] - HWT * Math.abs(Math.sin(BKS[k])) > 1.8 || P.lp[k] >= 0 || nearK(k, startK, 34) || TR.cross.some(c2 => nearK(k, c2, 36))) ok = false;
        }
        for (let j = 0; j <= LEN && ok; j += 3) {
          const k = (k0 + j) % NS, sx = -Math.sin(P.h[k]), sy = Math.cos(P.h[k]);
          for (const sd of [-1, 1]) if (occAt(P.x[k] + sx * (Wm + 1) * sd, P.y[k] + sy * (Wm + 1) * sd) || !onBoard(P.x[k] + sx * Wm * sd, P.y[k] + sy * Wm * sd)) ok = false;
          if (!visP(P.x[k], P.y[k], Hm + 1.5)) ok = false;
          ysum += P.y[k]; curv += Math.abs(P.k[k]); cnt++;
        }
        if (!ok) continue;
        const sc = -ysum / cnt + Math.min(curv, 2.4) * 30;   // toward the back of the room, over a bend
        if (sc > best) { best = sc; TUN = { k0, k1: k0 + LEN, Hm, Wm, rock }; }
      }
    } else if (SCEN === 'Toy Trees') {
      const cand = [];
      for (let gy = BACK + 8; gy < 110; gy += 5) for (let gx = -134; gx <= 134; gx += 5) {
        const x = gx + (hsh(gx, gy) - 0.5) * 4, y = gy + (hsh(gy, gx) - 0.5) * 4, r = 4 + hsh(gx + 7, gy) * 2.6, h = 4.5 + hsh(gx, gy + 7) * 3.5;
        if (!onBoard(x, y) || nearTerm(x, y)) continue;
        let free = true;
        for (let a2 = -r - 1.5; a2 <= r + 1.5 && free; a2 += 1.5) for (let b2 = -r - 1.5; b2 <= r + 1.5; b2 += 1.5) if (occAt(x + a2, y + b2)) { free = false; break; }
        if (!free || !visP(x, y, h + 2.4 * r) || !visP(x - r, y + r, 0) || !visP(x + r, y + r, 0) || proj(x, y, 0)[1] > 150) continue;
        cand.push({ x, y, r, h, o: hsh(gx + 3, gy + 5), pine: hsh(gx + 5, gy + 3) < 0.4, c: Math.floor(hsh(gx + 11, gy + 13) * 5) });
      }
      cand.sort((p1, p2) => p1.o - p2.o);
      for (const t of cand) { if (PROPS.length >= 9) break; if (PROPS.every(p2 => Math.hypot(p2.x - t.x, p2.y - t.y) > p2.r + t.r + 4)) PROPS.push(t); }
    } else {
      const tyre = SCEN === 'Tyre Walls';
      let last = -1e9;
      for (let k = 0; k < NS; k += 2) {
        if (CZ[k] - HWT * Math.abs(Math.sin(BKS[k])) > 1.8 || P.lp[k] >= 0 || Math.abs(P.k[k]) < 0.01 || SA[k] - last < (tyre ? 8 : 8.6) || nearK(k, startK, 26)) continue;
        const a2 = (k + NS - 6) % NS, b2 = (k + 6) % NS; let dh = P.h[b2] - P.h[a2]; while (dh > Math.PI) dh -= TAU; while (dh < -Math.PI) dh += TAU;
        const sd = dh > 0 ? -1 : 1, off = HWT + 4.9 + Math.abs(Math.sin(BKS[k])) * 3, sx = -Math.sin(P.h[k]) * sd, sy = Math.cos(P.h[k]) * sd;
        const x = P.x[k] + sx * off, y = P.y[k] + sy * off, tx = Math.cos(P.h[k]), ty = Math.sin(P.h[k]);
        if (!onBoard(x, y) || nearTerm(x, y)) continue;
        let free = true;
        for (const [u, v] of [[-3.4, -1.9], [3.4, -1.9], [-3.4, 1.9], [3.4, 1.9], [0, 0]]) if (occAt(x + tx * u + sx * v, y + ty * u + sy * v)) free = false;
        if (!free || !visP(x, y, 4) || !visP(x, y, 0)) continue;
        PROPS.push({ x, y, tx, ty, k }); last = SA[k];
      }
    }
    return TUN ? true : PROPS.length >= (SCEN === 'Toy Trees' ? 3 : 4); };
    // (on a dealt card the next ones round are tried first that the two neighbouring cards weren't dealt, so a fall-back doesn't repeat them)
    const nb = dl >= 0 ? [dl - 1, dl + 1].filter(c2 => c2 >= 0).map(c2 => SCEN_DEAL[c2 % SCEN_DEAL.length]) : [], scOrder = [scenI];
    // Try non-tunnel sceneries (1, 3, 4) before falling back to tunnels (0, 2) so caves stay rare
    const fallbacks = [1, 3, 4, 0, 2];
    for (const pass of [0, 1]) for (const q of fallbacks) { if (!scOrder.includes(q) && (pass || !nb.includes(q))) scOrder.push(q); }
    let SCEN = SCENS[scenI];
    for (const q of scOrder) { SCEN = SCENS[q]; if (placeScen(SCEN)) break; }
    const rp = SPEC.reduce((s, sp) => s + [1, 3, 6, 10][sp.tn] + (sp.tier === 1 ? 0.6 : 0) + (sp.hot ? 0.5 : 0), 0), topT = Math.max(...SPEC.map(sp => sp.tn));
    const rarest = SPEC.filter(sp => sp.tn === topT).sort((a, b) => b.vmax - a.vmax)[0];
    const rows = [
      ['Grade', GRADES[Math.max(...SPEC.map(sp => sp.ct))]],
      ['Set', (topT === 3 && nCars >= 5 ? 'Champion\'s Box' : topT >= 2 || rp >= 7.6 ? 'Collector\'s Set' : rp >= 4.6 ? 'Club Set' : 'Starter Set') + (nCars === 6 ? ' (Full Box, 6 of 6)' : ' (' + nCars + ' of 6)')],
      ['Cars in the Box', SPEC.slice().sort((a, b) => b.tn - a.tn || b.vmax - a.vmax).map(sp => sp.name + (sp.hot ? ' (Hot Motor)' : '')).join(', ')],
      ['Rarest Car', rarest.name],
      ['On the Lid', LID],
      ['Track', FAM + ', ' + special.toLowerCase() + ', ' + (SA[NS] * 0.0068).toFixed(1) + ' m'],
      ['Track Kit', KIT],
      ['Scenery', SCEN],
      ['Laid On', surfName + ', ' + lightName],
      ['Track Record', record.toFixed(2) + ' s, No. ' + recordCar.num + (GHOST ? ', and its ghost' : '')],
      ['At the Line', MARSHAL ? 'Guest: a Bandsman from Tin Regiment with the Flag' : 'Nobody'],
    ];
    const tg = new Map();
    SPEC.forEach(sp => tg.set('__tier|Cars in the Box|' + sp.name + (sp.hot ? ' (Hot Motor)' : ''), TIERS[sp.ct]));
    tg.set('__tier|Rarest Car|' + rarest.name, TIERS[rarest.ct]);
    for (const [k, v] of tg) rows.push([k, v]);
    return { rows, surf, platform, lightName, nCars, SPEC, OX, OY, OW, OH, OCC, occMark, markTrack, BAYW, BAYD, PITW, TOWW, PITD, FAM, TR, special, startK, P, NS, CZ, BKS,
      TX, TY, TZ, NX, NY, NZ, UX, UY, UZ, SA, xo0, laneMul, LN, rug, cloth, surfName, recordCar, record, GHOST, MARSHAL, deal: fix.deal || null,
      KIT, kitI, LID, lidI, SCEN, scenI, TUN, PROPS, salt, rarest, grade: GRADES[Math.max(...SPEC.map(sp => sp.ct))] };
  }
  // the Grade counts (the best car's colour tier): its own joint table (tools/roll-measure.cjs --fn cars, 1,000,000 calls: the
  // Grade hangs only on the cars, which natural draws first after the room, so cars() runs just that much of natural)
  const JOINT = {"Fast Company":354386,"Club Racers":335225,"Prize Winners":221543,"Record Breakers":88846};
  function cars(r) {
    const G = 200, TAU = Math.PI * 2, R = r;
    const pickw = arr => { let t = 0; for (const e of arr) t += e[1]; let r = R() * t; for (const e of arr) { r -= e[1]; if (r < 0) return e; } return arr[0]; };
    const any = a => a[Math.floor(R() * a.length)];
    const H3 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const SURFS = [['Living-Room Rug', 5], ['Dining Table', 3], ['Playroom Mats', 3], ['Loft Board', 2]];
    const surf = pickw(SURFS)[0], platform = surf === 'Dining Table' || surf === 'Loft Board';
    let lightName = pickw([['Morning Sun', 3], ['Rainy Afternoon', 3], ['Lamp-Lit Evening', 3], ['Winter Noon', 2], ['After Dark', 0.42]])[0];
    if (surf === 'Loft Board' && (lightName === 'Morning Sun' || lightName === 'Winter Noon')) lightName = 'Lamp-Lit Evening';
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] }, TIERS = ['Common', 'Core', 'Chase', 'Legend'];
    // [model, weight, speed class (0 club car .. 3 record car)]
    const COMMON_M = [['Saloon', 3, 0], ['Stock Coupé', 3, 0], ['Mini', 3, 0], ['Pickup', 2, 0], ['Van', 2, 0], ['Bubble Coupé', 2, 0], ['Formula Car', 3, 1], ['GT', 3, 1], ['Rally Car', 3, 1], ['Hot Rod', 2, 1], ['Dragster', 2, 1]];
    const CLASS_M = [COMMON_M, [['Endurance Prototype', 2, 2], ['Six-Wheeler', 1, 2]], [['Streamliner', 1, 3]], [['Jet Car', 1, 3]]];
    const LIV = [
      [['Pillar-Box Red', '#c42a2a', '#f2ece0'], ['Racing Green', '#1e6a3c', '#f0d060'], ['Powder Blue', '#6ea8dc', '#f6f0e4'], ['Mustard', '#d8a020', '#2a2a30'], ['Tangerine', '#ec7426', '#f6f0e4'], ['Royal Blue', '#2848b2', '#f4c430'], ['Plum', '#7c2c6c', '#f2c4e0'], ['Mint Green', '#68c8a2', '#24363e'], ['Cream', '#ece0bc', '#b4262a']],
      [['Blue and Marigold', '#2c5aa8', '#f4a020'], ['Red over White', '#d02a30', '#f6f2ea'], ['Green and Gold', '#18603a', '#e8c040'], ['Black and Lime', '#26262c', '#a8e040'], ['Orange and Teal', '#f07828', '#1a7a84']],
      [['Midnight and Silver', '#1c2444', '#c8d2e0'], ['Pearl White', '#f2f0ec', '#3a64c8'], ['Copper Flake', '#b45e2a', '#2a1a12'], ['Candy Purple', '#8828b0', '#f4d040']],
      [['Chrome', '#c4ccd8', '#d02c2a'], ['Gold Leaf', '#e2b040', '#26262e']],
    ];
    const PROPER = [['Kestrel', 'Lark', 'Saffron', 'Night Heron', 'Old Faithful'], ['Quicksilver', 'Silver Swallow', 'Goldcrest', 'Whistling Arrow', 'Lady Lightning', 'The Comet']];
    const TIERWORD = TIERS;
    // the colour tier (docs/RETIER-07.md): sp.tn (the rarity class) still makes the Set, the order and the Rarest Car; the colour sp.ct follows
    // how rare the car is, from the piece's own odds (ln of each choice's odds next to the likeliest): its class, its body within the class,
    // a hot motor, a proper name and its paint pattern
    const lnO = Math.log, PATW = { Stripes: 3, Roundel: 3, Band: 2, 'Two-Tone': 2, Plain: 1, Stripe: 3 };
    const ctScore = sp => {
      const cl = CLASS_M[sp.tn], w = cl.find(m => m[0] === sp.model)[1], wMax = Math.max(...cl.map(m => m[1]));
      let s = lnO(0.89 / [0.89, 0.094, 0.0136, 0.0024][sp.tn]) + 0.5 * lnO(wMax / w) + 0.5 * lnO(3 / PATW[sp.pattern]);
      if (sp.hot) s += lnO(0.9 / 0.1);
      if (sp.tn === 1 && sp.proper) s += lnO(0.6 / 0.4);
      return s;
    };
    const C1 = 0.5, C2 = 2.5, C3 = 4.1;   // colour-tier cut-offs on ctScore (about 67% / 20% / 10% / 3% of the cars shown)
    const ctOf = sp => (s => s >= C3 ? 3 : s >= C2 ? 2 : s >= C1 ? 1 : 0)(ctScore(sp));
    const nCars = (() => { const v = R(); return v < 0.16 ? 2 : v < 0.48 ? 3 : v < 0.78 ? 4 : v < 0.955 ? 5 : 6; })();
    const usedNum = new Set();
    const SPEC = [];
    for (let i = 0; i < nCars; i++) {
      const cr = R(), tn = cr < 0.0024 ? 3 : cr < 0.016 ? 2 : cr < 0.11 ? 1 : 0, mm = pickw(CLASS_M[tn]), model = mm[0], tier = mm[2];
      const lv = any(LIV[tier]);
      let num; do { num = 1 + Math.floor(R() * 99); } while (usedNum.has(num)); usedNum.add(num);
      const pattern = tier === 3 ? 'Stripe' : pickw([['Stripes', 3], ['Roundel', 3], ['Band', 2], ['Two-Tone', 2], ['Plain', 1]])[0];
      const hot = tier < 3 && R() < 0.1;
      const proper = tn >= 2 ? any(PROPER[1]) : tn === 1 && R() < 0.4 ? any(PROPER[0]) : null;
      const base = [[104, 118, 172, 1.0], [120, 138, 196, 1.12], [136, 160, 214, 1.22], [178, 236, 236, 1.32]][tier];
      const j = 0.97 + R() * 0.06;
      SPEC.push({ i, tier, tn, model, livery: lv[0], c1: H3(lv[1]), c2: H3(lv[2]), num, pattern, hot, proper,
        vmax: base[0] * j * (hot ? 1.12 : 1), acc: base[1] * j * (hot ? 1.15 : 1), grip: base[2] * j, mag: base[3],
        name: (proper ? '“' + proper + '” ' : lv[0] + ' ') + model + ' No. ' + num });
    }
    for (const sp of SPEC) sp.ct = ctOf(sp);
    const rp = SPEC.reduce((s, sp) => s + [1, 3, 6, 10][sp.tn] + (sp.tier === 1 ? 0.6 : 0) + (sp.hot ? 0.5 : 0), 0), topT = Math.max(...SPEC.map(sp => sp.tn));
    const rarest = SPEC.filter(sp => sp.tn === topT).sort((a, b) => b.vmax - a.vmax)[0];
    return [['Grade', GRADES[Math.max(...SPEC.map(sp => sp.ct))]], ['Set', (topT === 3 && nCars >= 5 ? 'Champion\'s Box' : topT >= 2 || rp >= 7.6 ? 'Collector\'s Set' : rp >= 4.6 ? 'Club Set' : 'Starter Set') + (nCars === 6 ? ' (Full Box, 6 of 6)' : ' (' + nCars + ' of 6)')]];
  }
  const fixOf = ([g]) => ({ G: g });
  const LINE = { 'Nobody': 1 - MARSH, 'Guest: a Bandsman from Tin Regiment with the Flag': MARSH };
  // Set (a look): the cars decide it, so its values are counts (tools/roll-measure.cjs --fn cars, 1,000,000 calls)
  const SETV = {"Club Set (4 of 6)":234058,"Starter Set (3 of 6)":179547,"Starter Set (2 of 6)":140394,"Club Set (3 of 6)":121173,"Club Set (5 of 6)":92406,"Collector's Set (5 of 6)":81050,"Collector's Set (4 of 6)":51694,"Collector's Set (Full Box, 6 of 6)":38390,"Collector's Set (3 of 6)":19066,"Starter Set (4 of 6)":14682,"Club Set (2 of 6)":13986,"Club Set (Full Box, 6 of 6)":5971,"Collector's Set (2 of 6)":4975,"Champion's Box (5 of 6)":1982,"Champion's Box (Full Box, 6 of 6)":626};
  const LAID = (() => {
    const o = {}, S0 = [['Living-Room Rug', 5], ['Dining Table', 3], ['Playroom Mats', 3], ['Loft Board', 2]], L0 = [['Morning Sun', 3], ['Rainy Afternoon', 3], ['Lamp-Lit Evening', 3], ['Winter Noon', 2], ['After Dark', 0.42]];
    const RG = [['Medallion Rug', 3], ['Rag Rug', 3], ['Braided Rug', 2], ['Shag Rug', 2]], sw = 13, lw = 11.42;
    for (const [s, w] of S0) for (const [l, w2] of L0) {
      const lt = s === 'Loft Board' && (l === 'Morning Sun' || l === 'Winter Noon') ? 'Lamp-Lit Evening' : l;
      const names = s === 'Living-Room Rug' ? RG.map(([n, w3]) => [n, w3 / 10]) : s === 'Dining Table' ? [['Linen Tablecloth', 0.45], ['Oak Dining Table', 0.55]] : [[s, 1]];
      for (const [n, w3] of names) o[n + ', ' + lt] = (o[n + ', ' + lt] || 0) + w / sw * w2 / lw * w3;
    }
    return o; })();
  const traits = {
    'Grade': { joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'Set': { look: true, values: SETV },
    'Cars in the Box': { list: true },
    'Rarest Car': { list: true },
    'On the Lid': { look: true, values: (() => { const o = {}; for (let i = 0; i < NLID; i++) o[lidOf(i)] = 1; return o; })() },
    'Track': { list: true },
    'Track Kit': { values: Object.fromEntries(KITS.map(k => [k, 1])) },
    // (Scenery: the deal's pick where it fits, else the next one round: measured over 12,000 lab rolls, scratch/l2-V35/forms305.cjs)
    'Scenery': { look: true, values: {'Grassy Tunnel':658,'Toy Trees':3308,'Rock Tunnel':575,'Hay Bales':2642,'Tyre Walls':2817} },
    'Laid On': { look: true, values: LAID },
    'Track Record': { list: true },
    'At the Line': { values: LINE },
  };
  // deal (the site's, at mint: { card, of }) rides in fix, so __pick keeps it; the lab deals nothing
  return { traits, natural, cars, fixOf, keys: ['Grade'], roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, direct: { 'At the Line': LINE }, joint: JOINT, keys: ['Grade'], fixOf: cell => Object.assign(fixOf(cell), deal && deal.card != null ? { deal: { card: deal.card, of: deal.of } } : {}) }) };
})(Math));
// ==== end roll ====
Proto.add({
  num: 305,
  name: 'Lap Prizes', countTraits: ["Grade", "Track Kit", "At the Line"],
  fam: 'Races',
  grid: 200,
  recipe: 'A slot-car set laid out at home and the cars that came in its box. The track is the hero, built from real pieces and different on every token: a banked oval, a figure of eight over a bridge, a grand-prix circuit of hairpins, chicanes and sweepers, an over-and-under, rarely a loop-the-loop; in one of eighteen track kits (grey, black, orange or blue plastic, wooden track, gravel rally, neon night, snow, tinplate and more); laid on a living-room rug, a dining table, playroom mats or a loft board in a room of its own (wallpapers, boards, parquet, lino or carpet), in morning sun, a rainy afternoon, winter noon or lamplight. The rarest car in the box stands big in the near corner on a display stand lettered with the name of the set and its Grade. Two to six cars (six is rare) out of eighteen bodies, each its own 3D model: saloons, stock coupés, minis, pickups, vans, bubble coupés, formula cars, GTs, rally cars with their lamps, hot rods and dragsters; now and then an endurance prototype or a six-wheeler, rarely a streamliner, and very rarely a chrome or gold jet car that is far faster than the rest. A car\'s tag is written in its tier\'s colour (white, blue, gold or pink) and the rare ones glint. Two race; the rest wait in the pit bays. Rarely a bandsman from Tin Regiment stands at the line with the chequered flag, waving it at every lap.',
  interactive: 'Hold anywhere to race: the lights count down, then hold to speed up and let go before the bends, or your car (the one with the pennant) flies off. Win five laps for a cup; after each win your rival brings a faster car. Beat the track record (or its ghost) for a gold cup. Tap a car in the pits to swap it in, a car that flew off to put it back, the car on its stand to rev it.',
  music: true,
  seed: 75,
  make(c) {
    const G = 200, S = c.size, ctx = c.ctx, TAU = Math.PI * 2;
    function legOf(c, tag, names) {
      if (c.home) return null;
      const h = String(c.hash || '0x0').replace(/^0x/, '').padEnd(64, '0');
      let s = 0x6c656731;
      for (let i = 0; i < tag.length; i++) s = Math.imul(s ^ tag.charCodeAt(i), 0x9e3779b1) >>> 0;
      for (let i = 0; i < 64; i += 8) s = Math.imul(s ^ parseInt(h.slice(i, i + 8), 16), 0x85ebca6b) >>> 0;
      s ^= s >>> 16; s = Math.imul(s, 0x85ebca6b) >>> 0; s ^= s >>> 13; s = Math.imul(s, 0xc2b2ae35) >>> 0;
      const u = ((s ^ (s >>> 16)) >>> 0) / 4294967296;
      if (u >= 1 / 400) return null;
      const id = Math.min(2, Math.floor(u * 1200));
      // Independent sfc32 PRNG seeded from s for legendary internal traits
      let a = s, b = Math.imul(s ^ 0x9e3779b9, 0x85ebca6b) >>> 0, cc = Math.imul(b ^ 0x7f4a7c15, 0xc2b2ae35) >>> 0, d = (s ^ 0x6c656732) >>> 0;
      const next = () => { a |= 0; b |= 0; cc |= 0; d |= 0; const t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = cc + (cc << 3) | 0; cc = cc << 21 | cc >>> 11; cc = cc + t | 0; return (t >>> 0) / 4294967296; };
      for (let i = 0; i < 20; i++) next();
      const R = () => next();
      R.pick = arr => arr[Math.floor(next() * arr.length)];
      R.int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
      R.range = (lo, hi) => lo + (hi - lo) * next();
      R.bool = (p = 0.5) => next() < p;
      return { id, name: names[id], R };
    }
    const leg = legOf(c, 'Lap Prizes', ['Night Grand Prix', 'Titanium Cup Vault', 'Thermal Telemetry']);
    // ---- a 32-bit LCG stream mixed with a hash fold ----
    let st = 0x811c9dc5; for (let i = 2; i < 66; i++) { st ^= c.hash.charCodeAt(i); st = Math.imul(st, 0x01000193); }
    const R = () => { st = (Math.imul(st, 1664525) + 1013904223) >>> 0; let x = st ^ (st >>> 16); x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
    const pickw = arr => { let t = 0; for (const e of arr) t += e[1]; let r = R() * t; for (const e of arr) { r -= e[1]; if (r < 0) return e; } return arr[0]; };
    const any = a => a[Math.floor(R() * a.length)];
    const H3 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];
    const cl = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
    const PK = q => (0xff000000 | cl(q[2]) << 16 | cl(q[1]) << 8 | cl(q[0])) >>> 0;
    const nrm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const sstep = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

    // ---- the camera: a chair-height view, mild perspective ----
    // (the variety pass, round 2: half the sets are seen from the other side of the room, the whole picture mirrored left for right;
    // the set itself, and so every trait, is exactly as laid out; MS is -1 for a mirrored print, from the hash)
    const MS = (parseInt(c.hash.slice(50, 52), 16) & 1) ? -1 : 1;
    const CEL = 0.66, CD = 330, ce = Math.cos(CEL), se = Math.sin(CEL), CAMY = -15 + CD * ce, CAMZ = CD * se, FOC = 4000 / 9 * CD / 400, CYS = 98;
    const cY = (y, z) => -(y - CAMY) * se + (z - CAMZ) * ce, cZ = (y, z) => -(y - CAMY) * ce - (z - CAMZ) * se;
    const proj = (x, y, z) => { const Z = cZ(y, z); return [100 + MS * FOC * x / Z, CYS - FOC * cY(y, z) / Z, Z]; };

    // ---- everything a trait names comes from the roll (the block above): the room, the light, the cars, the track, the record ----
    const RS = ProtoRolls.state(c, 305);
    const { surf, platform, lightName, nCars, SPEC, OX, OY, OW, OH, OCC, occMark, markTrack, BAYW, BAYD, PITW, TOWW, PITD, FAM, TR, special, startK, P, NS, CZ, BKS,
      TX, TY, TZ, NX, NY, NZ, UX, UY, UZ, SA, xo0, laneMul, LN } = RS;
    const LT = {
      'Morning Sun': { L: nrm(-0.42, -0.74, 0.62), amb: 0.42, dif: 1.12, tint: [1.04, 1.0, 0.93], cool: [56, 48, 100], beam: 1 },
      'Rainy Afternoon': { L: nrm(0.5, -0.42, 0.76), amb: 0.76, dif: 0.3, tint: [0.92, 0.97, 1.04], cool: [60, 80, 110] },
      'Lamp-Lit Evening': { L: nrm(0.3, -0.34, 0.89), amb: 0.56, dif: 0.62, tint: [1.06, 0.97, 0.84], cool: [56, 44, 74], lamp: 1 },
      'Winter Noon': { L: nrm(0.6, 0.16, 0.78), amb: 0.68, dif: 0.48, tint: [1.0, 1.0, 1.04], cool: [66, 80, 116] },
      'After Dark': { L: nrm(0.2, -0.3, 0.93), amb: 0.52, dif: 0.3, tint: [0.84, 0.9, 1.1], cool: [24, 30, 74], night: 1 },
    }[lightName];
    const [LX, LY, LZ] = LT.L, SHX = -LX / LZ, SHY = -LY / LZ;
    const HV = nrm(LX, LY - ce, LZ + se);   // half vector for speculars (toward the camera is (0, +ce, +se))
    const YW = platform ? -230 : -128, FLOORZ = platform ? -74 : 0;   // the room's wall, and its floor under a table
    const PLAT = platform ? { x0: surf === 'Loft Board' ? -112 : -126, x1: surf === 'Loft Board' ? 112 : 126, y0: -114 } : null;
    const BACK = platform ? PLAT.y0 + 6 : YW + 6;   // track pieces stay in front of this

    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] }, TIERS = ['Common', 'Core', 'Chase', 'Legend'];
    const TIERWORD = TIERS;
    const HWT = 11, LANE = 5.2, TH = 1.2, DS = 0.4;
    // ---- the pit row, planned with the layout ----
    const { PIT, bays } = TR.plan;
    markTrack(P);
    if (bays.length) for (const b of bays) { for (let y = -12; y < 12; y++) for (let x = -10; x < 10; x++) occMark(b.x + x, b.y + y); }
    if (PIT) for (let y = -2; y < PITD + 2; y++) for (let x = -2; x < PITW + TOWW + 2; x++) occMark(Math.min(PIT.x0, PIT.tx) + x, PIT.y0 + y);
    // the hand controllers lie in free floor near the front, their cables running to a terminal piece
    const termSide = (() => { const k = startK; for (const s of [1, -1]) { const x = P.x[k] + NX[k] * s * 16, y = P.y[k] + NY[k] * s * 16; let free = true; for (let a = -4; a <= 4 && free; a++) for (let b = -4; b <= 4; b++) { const i = Math.floor(x + a) - OX, j = Math.floor(y + b) - OY; if (i < 0 || j < 0 || i >= OW || j >= OH) continue; let near = false; for (let kk = 0; kk < NS; kk += 4) { const dk = Math.min(Math.abs(kk - k), NS - Math.abs(kk - k)); if (dk < 60) continue; if (Math.hypot(P.x[kk] - x - a, P.y[kk] - y - b) < HWT + 2) { near = true; break; } } if (near) { free = false; break; } } if (free && CZ[k] < 3) return s; } return 0; })();
    const TERM = termSide ? { k: startK, s: termSide, x: P.x[startK] + NX[startK] * termSide * (HWT + 3), y: P.y[startK] + NY[startK] * termSide * (HWT + 3) } : null;
    // the scenery, placed by the roll (RS.SCEN, RS.TUN, RS.PROPS): a tunnel hill, toy trees, hay bales or tyre walls
    const SCEN = RS.SCEN, TUN = RS.TUN, PROPS = RS.PROPS, salt = RS.salt;
    const hsh = (a2, b2) => ((((a2 + salt) * 73856093) ^ ((b2 - salt) * 19349663)) >>> 0) % 10007 / 10007;
    // ---- palettes of the room ----
    const WOODS = [['Honey Oak', '#b47c48'], ['Walnut', '#6e482c'], ['Pale Pine', '#c4a070']];
    // the room around the set (art only, the variety pass): wallpaper, floor, rug, mat, cloth and baize colours, on a stream of
    // their own so the old art picks below stay as they were
    let st3 = 0x6b43a9b5; for (let i = 2; i < 66; i++) { st3 = Math.imul(st3 ^ c.hash.charCodeAt(i), 0x2c9277b5) >>> 0; st3 ^= st3 >>> 15; }
    const R3 = () => { st3 = (Math.imul(st3, 1664525) + 1013904223) >>> 0; let x = st3 ^ (st3 >>> 13); x = Math.imul(x, 0x5bd1e995); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
    const any3 = a => a[Math.floor(R3() * a.length)];
    const WOODS2 = [['Honey Oak', '#b47c48'], ['Walnut', '#6e482c'], ['Pale Pine', '#c4a070'], ['Cherry', '#a4502c'], ['Grey Ash', '#9a9488'], ['Teak', '#8a5a2e']];
    // wallpapers: [colour, second colour, accent], and a pattern: 0 stripes, 1 dado rail, 2 dots, 3 trellis, 4 wide stripes, 5 boarded dado, 6 sprigs, 7 checks
    const PAPER = any3([['#c8b896', '#b8a682', '#8a6a4a'], ['#9cb4a4', '#8aa292', '#f0ece0'], ['#d4a890', '#c4967e', '#7a3a2a'], ['#a8b4c8', '#96a2b8', '#f4f0e8'],
      ['#e6d28a', '#d6c078', '#6a8a5a'], ['#a8d8c0', '#94c8ae', '#e86a5a'], ['#d8a8b0', '#c8949e', '#f4ece4'], ['#3e4e70', '#344462', '#e0c070'],
      ['#3e5a46', '#344e3c', '#e8d8a8'], ['#b8a8d0', '#a896c0', '#f8f0f8'], ['#9ccaca', '#8ababa', '#3a5a6a'], ['#c8a040', '#b89034', '#3a2a1a']]).map(H3);
    const PAPK = Math.floor(R3() * 8);
    // the floor where the boards showed: boards in six woods, basket-weave parquet, chequered lino or a fitted carpet
    const FLOORK = Math.floor(R3() * 4), WOOD2 = any3(WOODS2);
    const LINO = any3([['#e8e2d4', '#2a2a30'], ['#e8dcc0', '#a8322a'], ['#e4e0d0', '#3a6a4a'], ['#f0e8d8', '#3a5a9a'], ['#e6d6b0', '#6a4a8a']]).map(H3);
    const CARPET = H3(any3(['#7a2a34', '#5a6a3a', '#2a3458', '#b8a888', '#9a4a2a', '#4a5a6a']));
    const RUGS = [['Medallion Rug', 3], ['Rag Rug', 3], ['Braided Rug', 2], ['Shag Rug', 2]];
    let surfName = surf, wood = (any(WOODS), WOOD2), rug = null, mats = null, cloth = null;
    any([0, 0, 0]);   // (the old rug palette's pick)
    const FIELD = any3([['#8c2428', '#d8a85a', '#1e2846', '#ead8b0'], ['#244070', '#e0b060', '#7a1e22', '#e8dcc0'], ['#2e5a3c', '#e0c070', '#5a2a1a', '#ece0c0'],
      ['#5a2a6a', '#e0b060', '#1e3a3a', '#ecdcc0'], ['#1e5a6a', '#f0c070', '#8a2a1a', '#f0e4c8'], ['#9a5a1a', '#f0d090', '#2a3a5a', '#f4e8cc'],
      ['#3a3a3e', '#d0a050', '#8a1e22', '#e8dcc0'], ['#6a1e3a', '#e8b880', '#2a4a3a', '#f0e0c8']]).map(H3);
    const RAGSETS = [['#c4503c', '#e6be78', '#5a8296', '#f0e6d2', '#7a5a8c', '#3c6a4a'], ['#d06a7a', '#f0d8a8', '#4a7aa8', '#f4ece0', '#e0a040', '#6a8a5a'],
      ['#3a6aa8', '#f0d070', '#e86a4a', '#f4ecdc', '#5aa08a', '#2a3a5a'], ['#8a4aa0', '#f4c0d0', '#4ab0c0', '#f8f0e8', '#e8a040', '#3a5a3a'],
      ['#a8402a', '#e8d0a0', '#2a5a4a', '#f0e8d8', '#c87a30', '#5a3a6a'], ['#4a8a4a', '#f0e090', '#c84a3a', '#f4f0e0', '#3a6a9a', '#8a5a3a']].map(a => a.map(H3));
    const RAGS = [any3(RAGSETS), any3(RAGSETS)], SHAG = H3(any3(['#ead8b0', '#e8b8c4', '#b8d0e8', '#c4d4b0', '#e0c070', '#6a6a72', '#f0f0ec']));
    const CLOTH = any3([[236, 230, 214], [232, 222, 200], [206, 218, 230], [208, 222, 200], [234, 212, 208], [236, 226, 180]]);
    const OAK = H3(any3(['#b8864e', '#9a6a3c', '#7a5230'])), BAIZE = any3([[74, 118, 62], [62, 102, 84], [96, 120, 60], [56, 96, 60], [58, 84, 110]]);
    if (surf === 'Living-Room Rug') { rug = RS.rug; surfName = rug; }
    if (surf === 'Playroom Mats') { any([0, 0, 0]); mats = any3([['#e65a50', '#f8c850', '#5aaadc', '#78c882'], ['#f08cb0', '#8cd0e8', '#f8e078', '#b49ce0'], ['#e8743a', '#3aa8a0', '#f4d24a', '#e8e0d0'],
      ['#4ab0e0', '#f86a8a', '#ffd84a', '#6ad0a0'], ['#9a6ae0', '#4ac8c0', '#f8a040', '#f0f0e8'], ['#e84a4a', '#4a7ae8', '#f8d84a', '#4ac85a'],
      ['#f4b8c8', '#b8e0f0', '#f8f0b0', '#c8e8b8'], ['#2a8a7a', '#f4a83a', '#e85a3a', '#f4e8d0']]).map(H3); }
    if (surf === 'Dining Table') { cloth = RS.cloth; surfName = cloth ? 'Linen Tablecloth' : 'Oak Dining Table'; }
    const WALLS = [['#c8b896', '#b8a682'], ['#9cb4a4', '#8aa292'], ['#d4a890', '#c4967e'], ['#a8b4c8', '#96a2b8']];
    any(WALLS); const wallC = PAPER, skirt = H3(R() < 0.6 ? '#ece6da' : wood[1]);
    const rugR = { x0: -100 + R() * 14, x1: 100 - R() * 14, y0: BACK - 2 - R() * 4, y1: 70 + R() * 18 };
    const matS = 36, matOff = [R() * 36, R() * 36];
    const ROADS = [['#545660', '#d84030'], ['#3a3c44', '#e8b830'], ['#62646c', '#3c78d0']];
    any(ROADS); R(); R();   // (the old road, rail and pier picks: kept as draws so the room's later picks stay as they were)
    // the track kit (a look from the roll, RS.KIT): its road, kerbs, edges, plastic sides, slot rails, supports and box colours.
    // [road, kerb, kerb 2, edge, band, side, rail, pier, slot, texture, lid face, lid deep, lid ink]; null = from the road
    const KITDEF = {
      'Grand Prix Grey': ['#545660', '#d84030', '#f0eee6', null, null, null, '#c6804e', '#e2ded2', null, 0, '#d83a2a', '#7a1a14', '#fff4d8'],
      'Midnight Black': ['#2c2e36', '#e8b830', '#f0ece0', null, null, null, '#b8bcc4', '#3c3e46', null, 1, '#22243a', '#0c0c14', '#f4c430'],
      'Silver and Blue': ['#6a6c76', '#3c78d0', '#f0f2f6', null, null, null, '#b8bcc4', '#e2e6ec', null, 0, '#2a5ab8', '#14306a', '#f0f4ff'],
      'Racing Orange': ['#e8762c', '#fbf2e2', '#fbf2e2', '#fff0d8', '#c85a1a', '#a84410', '#3c3c42', '#3462c8', '#5a1e08', 1, '#f07a20', '#8a3a08', '#14141a'],
      'Wooden Track': ['#c69a62', '#8a5a32', '#b4824c', '#e0bc88', '#a87a48', '#8a6038', '#60402a', '#c8a06c', '#3c2412', 2, '#ead6aa', '#8a5a30', '#5a3418'],
      'Green Verge': ['#44464e', '#2e9a3e', '#f2f0e8', '#5aa848', '#34363c', '#2a4a2a', '#c6804e', '#ece8dc', null, 0, '#2e8a3e', '#14421c', '#f4f0d8'],
      'Rally Gravel': ['#a0805a', '#ead27c', '#caa452', '#8a9a48', '#86684a', '#6a5034', '#463220', '#96704a', '#32220f', 3, '#c8a050', '#5a3a1a', '#2a1a0c'],
      'Neon Night': ['#26283e', '#ff44b4', '#44e8ff', '#3c4062', '#1c1e30', '#16182a', '#9696c8', '#2c3050', '#08080e', 1, '#1c1632', '#0a0814', '#ff5ac8'],
      'Snow Run': ['#d6dce4', '#3a6ad0', '#ffffff', '#ffffff', '#b4bcc8', '#8e9aac', '#6e7888', '#eef2f6', '#3a465a', 0, '#e8f0fa', '#5a7aa8', '#2a4a8a'],
      'Toy Blue': ['#3468c8', '#f8d040', '#f8d040', '#f8d040', '#2850a0', '#1c3a80', '#e6e8f0', '#f8d040', '#0e1840', 1, '#2e62c8', '#14306a', '#f8d040'],
      'Lime Twister': ['#78c23c', '#7a3ac8', '#f4f0f8', '#b4e878', '#5aa02a', '#3a7a1a', '#2c2c34', '#7a3ac8', '#18320a', 1, '#78c23c', '#2e5a10', '#3a1a6a'],
      'Tinplate Cream': ['#d8c69c', '#b42a2a', '#e8dcc0', '#b42a2a', '#c0ae84', '#8a7450', '#96784a', '#b42828', '#46321e', 4, '#ebdfbf', '#a02424', '#1e1e24'],
      'Scarlet Sprint': ['#c8302c', '#f6f2ea', '#1e1e24', '#f6f2ea', '#a0201c', '#6a1410', '#d6d8e0', '#f6f2ea', '#320606', 1, '#c8302c', '#5a0e0c', '#f6f2ea'],
      'Purple Comet': ['#6a3caa', '#f6c430', '#f6f0f8', '#b48ae8', '#52288a', '#36186a', '#e6c878', '#f6c430', '#180a2c', 1, '#6a3caa', '#2a1050', '#f6c430'],
      'Sunshine Yellow': ['#f2c62e', '#2a2a32', '#f8f4e4', '#fff0a0', '#d0a018', '#a07a10', '#3a3a42', '#e8402e', '#5a4206', 1, '#f6cc30', '#8a6a08', '#1e1e26'],
      'Bubblegum Pink': ['#f08ab8', '#ffffff', '#7a4ad0', '#ffd0e4', '#d86a9c', '#b04a7a', '#f4f0f8', '#7ad0f0', '#5a1838', 1, '#f490c0', '#a03a70', '#4a0e2c'],
      'Teal Lagoon': ['#1e9a9a', '#f4f0e0', '#f46a3a', '#8ae0d8', '#16787a', '#0e5456', '#e6d6a0', '#f46a3a', '#063434', 1, '#22a0a0', '#0a4a4c', '#fff6dc'],
      'Carbon Chequer': ['#202024', '#f4f2ec', '#141418', '#f4f2ec', '#2c2c32', '#101012', '#d0d4dc', '#e8e6e0', '#000000', 1, '#f4f2ec', '#141418', '#141418'],
    }[RS.KIT] || ['#545660', '#d84030', '#f0eee6', null, null, null, '#c6804e', '#e2ded2', null, 0, '#d83a2a', '#7a1a14', '#fff4d8'];
    const ROAD = H3(KITDEF[0]), KERB = H3(FAM === 'Grand Tour' ? '#f0c030' : KITDEF[1]), KERB2 = H3(KITDEF[2]);   // the Grand Tour keeps its gold kerbs
    const kd = (v, f, add) => v ? H3(v) : [ROAD[0] * f + (add || 0), ROAD[1] * f + (add || 0), ROAD[2] * f + (add || 0)];
    const EDGE = kd(KITDEF[3], 1.5, 40), BAND = kd(KITDEF[4], 0.75), SIDE = kd(KITDEF[5], 0.62), RAIL = H3(KITDEF[6]), PIER = H3(KITDEF[7]);
    const SLOT = KITDEF[8] ? H3(KITDEF[8]) : [18, 18, 22], TEX = KITDEF[9], GLOSS = TEX === 1 ? 1 : 0, LIDC = [KITDEF[10], KITDEF[11], KITDEF[12]];
    const JOINT = [ROAD[0] * 0.78, ROAD[1] * 0.78, ROAD[2] * 0.78];
    // the road's own surface: plain, glossy plastic (1), wood grain (2), gravel (3) or printed tin with a dashed centre line (4)
    const roadAt = (s, w) => {
      if (TEX === 2) { const g = Math.sin(s * 0.55 + Math.sin(w * 0.9 + s * 0.05) * 2.4); return g > 0.82 ? [ROAD[0] * 0.84, ROAD[1] * 0.82, ROAD[2] * 0.8] : g < -0.9 ? [ROAD[0] * 1.07, ROAD[1] * 1.06, ROAD[2] * 1.04] : ROAD; }
      if (TEX === 3) { const hh = ((Math.floor(s * 1.7) * 73856093) ^ (Math.floor(w * 1.7 + 40) * 19349663)) >>> 0, v = hh % 11; return v === 0 ? [ROAD[0] * 0.72, ROAD[1] * 0.7, ROAD[2] * 0.68] : v === 1 ? [ROAD[0] * 1.18, ROAD[1] * 1.16, ROAD[2] * 1.12] : ROAD; }
      if (TEX === 4 && Math.abs(w) < 0.5 && Math.floor(s / 4) % 2) return [246, 240, 224];
      return ROAD;
    };
    const LANEC = [[220, 60, 50], [60, 120, 220]];
    // light at a world point: lamp pool, window beam
    const poolX = (R() - 0.5) * 80, poolY = -40 + R() * 60;
    const win = (() => { if (!LT.beam) return null; const bx = -30 + R() * 60, by = -60 + R() * 50, t = (YW - by) / LY; return { x: bx + LX * t, z: LZ * t, w: 30, h: 30 }; })();
    const beamAt = (x, y, z) => { if (!win) return 1; const t = (YW - y) / LY, wx = x + LX * t - win.x, wz = z + LZ * t - win.z; if (Math.abs(wx) > win.w || Math.abs(wz) > win.h) return 0.22; if (Math.abs(wx) < 1.6 || Math.abs(wz) < 1.6) return 0.22; return 1; };
    const poolAt = (x, y) => { if (!LT.pool) return 1;   // (the lamp's pool is laid smoothly over the finished picture now)
 const d = Math.hypot(x - poolX, (y - poolY) * 1.2); return 1.16 - 0.56 * Math.min(1, Math.max(0, (d - 30) / 150)); };

    // what is overhead: decks above each floor cell, for the dark under a bridge
    const OVH = new Float32Array(OW * OH).fill(-99);
    for (let k = 0; k < NS; k++) { if (P.lp[k] >= 0 || Math.abs(BKS[k]) > 0.02 || CZ[k] < 4.4) continue; for (let w = -HWT; w <= HWT; w += 0.7) { const i = Math.floor(P.x[k] + NX[k] * w) - OX, j = Math.floor(P.y[k] + NY[k] * w) - OY; if (i >= 0 && j >= 0 && i < OW && j < OH && OVH[j * OW + i] < CZ[k] - TH) OVH[j * OW + i] = CZ[k] - TH; } }
    const under = (x, y, z) => { const i = Math.floor(x) - OX, j = Math.floor(y) - OY; return i >= 0 && j >= 0 && i < OW && j < OH && OVH[j * OW + i] > z + 2.5; };
    // ---- shadow map: the highest caster over each cell, seen along the light ----
    const SMX = -150, SMY = -150, SMW = 300, SMH = 270, SM = new Float32Array(SMW * SMH).fill(-99);
    const smPut = (x, y, z) => { const i = Math.floor(x + SHX * z) - SMX, j = Math.floor(y + SHY * z) - SMY; if (i >= 0 && j >= 0 && i < SMW && j < SMH && SM[j * SMW + i] < z) SM[j * SMW + i] = z; };
    const shadowed = (x, y, z) => { const i = Math.floor(x + SHX * z) - SMX, j = Math.floor(y + SHY * z) - SMY; return i >= 0 && j >= 0 && i < SMW && j < SMH && SM[j * SMW + i] > z + 1.4; };
    const lum = (x, y, z, nx, ny, nz) => { const d = nx * LX + ny * LY + nz * LZ; const dir = d > 0 ? d * beamAt(x, y, z) * (shadowed(x, y, z) ? 0 : 1) : 0; return (LT.amb * (under(x, y, z) ? 0.68 : 1) + LT.dif * dir) * poolAt(x, y); };
    const shadeQ = (base, l) => { const q = Math.round(l * 12) / 12, k = Math.max(0, 0.9 - q) * 0.28; return [base[0] * q * LT.tint[0] * (1 - k) + LT.cool[0] * k, base[1] * q * LT.tint[1] * (1 - k) + LT.cool[1] * k, base[2] * q * LT.tint[2] * (1 - k) + LT.cool[2] * k]; };

    // ---- the static geometry, as surface points: (x, y, z, normal, colour, gloss) ----
    const emitBox = (E, x0, y0, z0, x1, y1, z1, colF, step = 0.4) => {
      for (let x = x0; x <= x1 + 1e-6; x += step) for (let y = y0; y <= y1 + 1e-6; y += step) E(x, y, z1, 0, 0, 1, colF(x, y, z1, 0));
      for (let x = x0; x <= x1 + 1e-6; x += step) for (let z = z0; z < z1; z += step) { E(x, y1, z, 0, 1, 0, colF(x, y1, z, 1)); E(x, y0, z, 0, -1, 0, colF(x, y0, z, 3)); }
      for (let y = y0; y <= y1 + 1e-6; y += step) for (let z = z0; z < z1; z += step) { E(x0, y, z, -1, 0, 0, colF(x0, y, z, 2)); E(x1, y, z, 1, 0, 0, colF(x1, y, z, 2)); }
    };
    const gantry = Math.abs(TY[startK]) > 0.92;
    const emitOBox = (E, ox, oy, tx, ty, a0, a1, b0, b1, z0, z1, colF) => {
      const nx = -ty, ny = tx, st2 = 0.4, pt = (p, q) => [ox + tx * p + nx * q, oy + ty * p + ny * q];
      for (let p = a0; p <= a1 + 1e-6; p += st2) for (let q = b0; q <= b1 + 1e-6; q += st2) { const [x, y] = pt(p, q); E(x, y, z1, 0, 0, 1, colF(p, q, z1, 0)); }
      for (let z = z0; z < z1; z += st2) {
        for (let p = a0; p <= a1 + 1e-6; p += st2) { let [x, y] = pt(p, b0); E(x, y, z, -nx, -ny, 0, colF(p, b0, z, 1)); [x, y] = pt(p, b1); E(x, y, z, nx, ny, 0, colF(p, b1, z, 2)); }
        for (let q = b0; q <= b1 + 1e-6; q += st2) { let [x, y] = pt(a0, q); E(x, y, z, -tx, -ty, 0, colF(a0, q, z, 3)); [x, y] = pt(a1, q); E(x, y, z, tx, ty, 0, colF(a1, q, z, 4)); }
      }
    };
    const WHITE = [240, 238, 230], BLACK = [22, 22, 26];
    const emitStatic = (E, coarse) => {
      // the track pieces
      const sStart = SA[startK];
      for (let k = 0; k < NS; k++) {
        const x = P.x[k], y = P.y[k], z = CZ[k], s = SA[k], curved = Math.abs(P.k[k]) > 0.001, loop = P.lp[k] >= 0;
        const m0 = laneMul(k, 0), m1 = laneMul(k, 1), sl = [LANE * m0, -LANE * m0, LANE * m1, -LANE * m1];
        const ds = s - sStart, onStart = Math.abs(ds) < 2.4;
        if (coarse && k % 2 && z < 3 && !loop) continue;   // the shadow pass needs only every other slice of flat track
        if (!coarse || k % 2 === 0) for (let w = -HWT; w <= HWT + 1e-6; w += coarse ? 0.8 : 0.6) {
          const aw = Math.abs(w); let col;
          if (aw > HWT - 1.3) col = curved ? (Math.floor(s / 3.2) % 2 ? KERB : KERB2) : EDGE;
          else if (aw > HWT - 2.6) col = BAND;
          else {
            col = roadAt(s, w); let dmin = 9; for (const o of sl) dmin = Math.min(dmin, Math.abs(w - o));
            if (dmin < 1.5) col = RAIL;
            else if (P.jt[k] && !loop) col = JOINT;
            if (onStart && dmin >= 1.5) col = (Math.floor((w + 20) / 1.6) + Math.floor((ds + 20) / 1.6)) % 2 ? WHITE : BLACK;
            if (Math.abs(ds - 4) < 0.6 && dmin >= 1.5 && Math.abs(w) < HWT - 2.6) col = [ROAD[0] * 1.25, ROAD[1] * 1.25, ROAD[2] * 1.25];
          }
          E(x + NX[k] * w, y + NY[k] * w, z + NZ[k] * w, UX[k], UY[k], UZ[k], col, GLOSS);
          if (loop) E(x + NX[k] * w - UX[k] * TH, y + NY[k] * w - UY[k] * TH, z + NZ[k] * w - UZ[k] * TH, -UX[k], -UY[k], -UZ[k], aw > HWT - 1.6 ? (Math.floor(s / 3.2) % 2 ? KERB : KERB2) : [ROAD[0] * 1.25 + 34, ROAD[1] * 1.25 + 34, ROAD[2] * 1.25 + 36], 0);
        }
        // the plastic sides, and below them the floor, a wedge or the loop's open air
        for (const sd of [-1, 1]) {
          const ex = x + NX[k] * HWT * sd, ey = y + NY[k] * HWT * sd, ez = z + NZ[k] * HWT * sd, onx = NX[k] * sd, ony = NY[k] * sd, onz = NZ[k] * sd;
          const bottom = loop ? ez - TH : (ez - TH < 2.5 || TR.bk.has(P.pi[k]) || Math.abs(BKS[k]) > 0.02) ? 0 : ez - TH;
          const fx = onx / (Math.hypot(onx, ony) || 1), fy = ony / (Math.hypot(onx, ony) || 1);
          const sideC = SIDE;
          for (let zz = ez - 0.2; zz > bottom - 0.01; zz -= 0.4) E(ex - (ez - zz) * UX[k] * (loop ? 1 : 0), ey - (ez - zz) * UY[k] * (loop ? 1 : 0), zz, loop ? onx : fx, loop ? ony : fy, loop ? onz : 0, zz < ez - TH - 0.1 ? (Math.abs(BKS[k]) > 0.02 ? [PIER[0] * 0.8, PIER[1] * 0.8, PIER[2] * 0.8] : sideC) : sideC, 0);
        }
        // a bridge: a dark underside, guard rails along the deck, an A-frame trestle every 14 units
        const zb = z - HWT * Math.abs(Math.sin(BKS[k]));
        if (!loop && zb > 3.2 && Math.abs(BKS[k]) < 0.02) {
          for (let w = -HWT; w <= HWT; w += 0.8) E(x + NX[k] * w, y + NY[k] * w, z - TH, 0, 0, -1, [ROAD[0] * 0.5, ROAD[1] * 0.5, ROAD[2] * 0.5], 0);
          const rc = Math.floor(s / 2.4) % 2 ? KERB : KERB2;
          for (const sd of [-1, 1]) { const rx = x + NX[k] * (HWT + 0.3) * sd, ry = y + NY[k] * (HWT + 0.3) * sd; for (let zz = z - TH; zz < z + 2.4; zz += 0.4) E(rx, ry, zz, NX[k] * sd, NY[k] * sd, 0, zz < z ? [ROAD[0] * 0.6, ROAD[1] * 0.6, ROAD[2] * 0.6] : rc, 0); E(rx, ry, z + 2.4, 0, 0, 1, rc, 0); }
          if (TR.bump !== null && TR.bumps.some(b2 => Math.min(Math.abs(k - b2), NS - Math.abs(k - b2)) * DS < 70 && ((k - b2) % 35 + 35) % 35 === 0)) {
            const [tx, ty] = nrm(TX[k], TY[k], 0), top = z - TH, pc = () => PIER;
            for (const sd of [-1, 1]) emitOBox(E, x, y, tx, ty, -0.8, 0.8, sd > 0 ? HWT - 3 : -HWT + 1, sd > 0 ? HWT - 1 : -HWT + 3, 0, top - 1.2, pc);
            emitOBox(E, x, y, tx, ty, -0.6, 0.6, -HWT + 1, HWT - 1, top * 0.5 - 0.6, top * 0.5 + 0.6, pc);
            emitOBox(E, x, y, tx, ty, -1.0, 1.0, -HWT + 0.4, HWT - 0.4, top - 1.2, top, pc);
          }
        }
        // the loop's two feet
        if (loop && (Math.abs(P.lp[k] - Math.PI / 2) < 0.02 || Math.abs(P.lp[k] - 3 * Math.PI / 2) < 0.02)) {
          for (const sd of [-1, 1]) for (let zz = 0; zz < z - 1; zz += 0.4) for (let a = -0.8; a <= 0.8; a += 0.4) E(x + NX[k] * (HWT + 1.2) * sd + TX[k] * a, y + NY[k] * (HWT + 1.2) * sd + TY[k] * a, zz, NX[k] * sd, NY[k] * sd, 0, PIER, 0);
        }
      }
      // the start gantry over the line, where it faces the chair
      if (gantry) {
        const k = startK, [tx, ty] = nrm(TX[k], TY[k], 0), x = P.x[k], y = P.y[k], z = CZ[k], gc = [232, 228, 218];
        for (const sd of [-1, 1]) emitOBox(E, x, y, tx, ty, -0.8, 0.8, sd > 0 ? HWT + 0.8 : -HWT - 2.4, sd > 0 ? HWT + 2.4 : -HWT - 0.8, 0, z + 19, () => gc);
        emitOBox(E, x, y, tx, ty, -0.6, 0.6, -HWT - 2.4, HWT + 2.4, z + 13, z + 19, (a2, b, zz, f) => f >= 3 && zz < z + 18.2 && zz > z + 13.6 ? ((Math.floor((b + 30) / 1.6) + Math.floor((zz - z) / 1.6)) % 2 ? WHITE : BLACK) : gc);
      }
      // the terminal piece, the controllers and their cables
      if (TERM) {
        const k = TERM.k, s = TERM.s, [tx, ty] = nrm(TX[k], TY[k], 0), nx = -ty * s, ny = tx * s;
        emitOBox(E, P.x[k], P.y[k], tx, ty, -4, 4, s > 0 ? HWT : -HWT - 5, s > 0 ? HWT + 5 : -HWT, 0, 3.2, (a2, b, zz, f) => f === 0 && Math.abs(a2) < 2.8 && Math.abs(Math.abs(b) - HWT - 2.5) < 1.2 ? (a2 < 0 ? LANEC[0] : LANEC[1]) : f === 0 ? [44, 44, 50] : [30, 30, 36]);
      }
      // the pit row: an apron with four bays, a low wall behind, and the lap tower
      if (PIT) {
        const { x0, y0, tx } = PIT, ap = [150, 152, 158], bl = [236, 232, 220];
        emitBox(E, x0, y0, 0, x0 + PITW, y0 + PITD, 1.2, (x, y, z, f) => {
          if (f) return [ap[0] * 0.7, ap[1] * 0.7, ap[2] * 0.7];
          const bx = (x - x0 - 2) / BAYW, by = (y - y0 - 4) / BAYD; if (x > x0 + 1.5 && x < x0 + PITW - 1.5 && y > y0 + 3.5 && y < y0 + 4.5 + 2 * BAYD && (Math.abs(bx - Math.round(bx)) * BAYW < 0.6 || Math.abs(by - Math.round(by)) * BAYD < 0.6)) return bl;
          if (y > y0 + PITD - 1.4) return [250, 214, 60];
          return ap;
        });
        emitBox(E, x0, y0, 1.2, x0 + PITW, y0 + 3, 5.4, (x, y, z, f) => f === 0 ? [214, 210, 200] : z > 4.4 ? [214, 210, 200] : (Math.floor((x - x0) / 4) % 2 ? [200, 60, 54] : [236, 232, 222]));
        emitBox(E, tx, y0 + PITD - 13, 0, tx + TOWW, y0 + PITD - 3, 25, (x, y, z, f) => {
          if (f === 1 && z > 6 && z < 23.5 && x > tx + 1.6 && x < tx + TOWW - 1.6) return [24, 26, 34];
          if (f === 0) return [70, 74, 86];
          return z < 2 ? [120, 124, 134] : [228, 224, 214];
        });
      }

      // the scenery
      if (TUN) {
        const { k0, k1, Hm, Wm, rock } = TUN, GRN = rock ? [[132, 126, 118], [104, 98, 92], [156, 150, 140]] : [[84, 148, 62], [64, 122, 50], [112, 170, 78]];
        const FACE = rock ? [112, 106, 100] : [176, 96, 66];
        for (let kk = k0; kk <= k1; kk += coarse ? 2 : 1) {
          const k = kk % NS, x = P.x[k], y = P.y[k], sx = -Math.sin(P.h[k]), sy = Math.cos(P.h[k]);
          for (let a2 = 0.015; a2 < Math.PI; a2 += coarse ? 0.05 : 0.02) {
            const ca = Math.cos(a2), sa = Math.sin(a2), bm = rock ? 1 + 0.09 * Math.sin(kk * 0.09 + a2 * 6) * Math.sin(kk * 0.037 - a2 * 3.4) : 1 + 0.03 * Math.sin(kk * 0.05 + a2 * 3);
            const w = Wm * ca * bm, z = Hm * sa * bm, nn = nrm(sx * ca / Wm, sy * ca / Wm, sa / Hm);
            const t = hsh(Math.floor(kk / 3) + 7, Math.floor(a2 * 15));
            let col = t < 0.34 ? GRN[1] : t > 0.8 ? GRN[2] : GRN[0];
            if (rock && z > Hm * 0.8 + 1.2 * Math.sin(kk * 0.21)) col = t < 0.3 ? [214, 220, 230] : [240, 242, 246];   // a snowy cap
            else if (!rock && t > 0.965) col = (Math.floor(kk / 3) % 2) ? [248, 224, 96] : [244, 244, 236];      // flowers in the grass
            E(x + sx * w, y + sy * w, z, nn[0], nn[1], nn[2], col, 0);
          }
        }
        // the portals: a dark arch over the road, a brick or stone ring round it
        for (const [kk, dir] of [[k0, -1], [k1, 1]]) {
          const k = kk % NS, x = P.x[k], y = P.y[k], sx = -Math.sin(P.h[k]), sy = Math.cos(P.h[k]), tx = Math.cos(P.h[k]) * dir, ty = Math.sin(P.h[k]) * dir, ao2 = HWT + 1;
          for (let w = -Wm; w <= Wm; w += coarse ? 0.8 : 0.4) {
            const zt = Hm * Math.sqrt(Math.max(0, 1 - (w / Wm) ** 2)), aw = Math.abs(w), arch = aw < ao2 ? 6.5 + 3 * Math.sqrt(1 - (aw / ao2) ** 2) : -1;
            for (let z = 0; z < zt; z += coarse ? 0.8 : 0.4) {
              const ring = aw < ao2 + 1.8 && z < arch + 1.8 && z >= arch;
              const col = z < arch ? [14, 12, 16] : ring || (aw >= ao2 && aw < ao2 + 1.8 && z < arch + 1.8) ? ((Math.floor(z / 1.2) + Math.floor(w / 2)) % 2 ? FACE : [FACE[0] * 0.82, FACE[1] * 0.82, FACE[2] * 0.82]) : GRN[1];
              E(x + sx * w + tx * 0.2, y + sy * w + ty * 0.2, z, tx, ty, 0, col, 0);
            }
          }
        }
      }
      if (SCEN === 'Toy Trees') for (const t of PROPS) {
        const { x, y, r, h, pine } = t, CR = [[70, 156, 66], [48, 124, 58], [214, 146, 44], [118, 176, 60], [196, 70, 52]][t.c], st2 = coarse ? 0.8 : 0.4;
        for (let z = 0; z < h + 1; z += st2) for (let a2 = 0; a2 < TAU; a2 += 0.5) E(x + Math.cos(a2) * 1.1, y + Math.sin(a2) * 1.1, z, Math.cos(a2), Math.sin(a2), 0, [120, 80, 46], 0);
        if (pine) {
          const PC = [[44, 112, 64], [36, 96, 58], [58, 132, 70], [40, 104, 80], [52, 120, 52]][t.c], top = h + 2.6 * r;
          for (let z = h - 1; z < top; z += st2 * 0.8) { const rr = r * (top - z) / (top - h + 1); for (let a2 = 0; a2 < TAU; a2 += st2 / Math.max(0.6, rr)) { const nn = nrm(Math.cos(a2), Math.sin(a2), r / (top - h + 1)); E(x + Math.cos(a2) * rr, y + Math.sin(a2) * rr, z, nn[0], nn[1], nn[2], Math.floor((top - z) / 2.2) % 2 ? PC : [PC[0] * 0.8, PC[1] * 0.8, PC[2] * 0.8], 0); } }
          for (let rr = 0; rr < r; rr += st2) for (let a2 = 0; a2 < TAU; a2 += st2 / Math.max(0.6, rr)) E(x + Math.cos(a2) * rr, y + Math.sin(a2) * rr, h - 1, 0, 0, -1, PC, 0);
        } else {
          const cz = h + r * 0.85;
          for (let ph = 0; ph <= Math.PI; ph += st2 / r) { const sp = Math.sin(ph); for (let a2 = 0; a2 < TAU; a2 += st2 / Math.max(0.5, r * sp)) {
            const nx = Math.cos(a2) * sp, ny = Math.sin(a2) * sp, nz = Math.cos(ph), sp2 = hsh(Math.floor(a2 * 4) + 3, Math.floor(ph * 5));
            E(x + nx * r, y + ny * r, cz + nz * r, nx, ny, nz, sp2 > 0.86 ? [CR[0] * 1.15 + 20, CR[1] * 1.15 + 20, CR[2] * 1.1 + 10] : CR, 0);
          } }
        }
      }
      if (SCEN === 'Hay Bales') for (const b of PROPS) emitOBox(E, b.x, b.y, b.tx, b.ty, -3.2, 3.2, -1.7, 1.7, 0, 3.4, (p, q, z, f) => {
        if (Math.abs(Math.abs(p) - 1.6) < 0.35) return [150, 96, 44];   // the twine
        const g = hsh(Math.floor(p * 2.5) + b.k, Math.floor((q + z) * 2.5));
        return g < 0.3 ? [196, 160, 70] : g > 0.85 ? [236, 206, 120] : [220, 184, 92];
      });
      if (SCEN === 'Tyre Walls') for (const b of PROPS) for (let i = -1; i <= 1; i++) {
        const cx = b.x + b.tx * i * 3.6, cy = b.y + b.ty * i * 3.6, paint = ((b.k >> 1) + i) % 2 ? [236, 234, 228] : [208, 48, 44];
        for (let lay = 0; lay < 2; lay++) {
          const z0 = lay * 1.4, col = lay === 1 ? paint : [34, 34, 38];
          for (let z = z0; z < z0 + 1.3; z += coarse ? 0.6 : 0.3) for (let a2 = 0; a2 < TAU; a2 += 0.22) E(cx + Math.cos(a2) * 1.75, cy + Math.sin(a2) * 1.75, z, Math.cos(a2), Math.sin(a2), 0, col, 0);
          for (let rr = 0.8; rr <= 1.75; rr += 0.3) for (let a2 = 0; a2 < TAU; a2 += 0.3 / rr) E(cx + Math.cos(a2) * rr, cy + Math.sin(a2) * rr, z0 + 1.3, 0, 0, 1, lay === 1 ? col : [52, 52, 58], 0);
          for (let rr = 0; rr < 0.8; rr += 0.3) for (let a2 = 0; a2 < TAU; a2 += 0.4) E(cx + Math.cos(a2) * rr, cy + Math.sin(a2) * rr, z0 + 0.2, 0, 0, 1, [18, 18, 22], 0);
        }
      }
    };

    // ---- render the room: shadow map, floor and walls, then every surface point ----
    emitStatic((x, y, z) => smPut(x, y, z), true);
    const SC = new Uint32Array(G * G), SZ = new Float32Array(G * G), SW = new Float32Array(G * G);
    const ao = (x, y) => { let n = 0; const i0 = Math.floor(x) - OX, j0 = Math.floor(y) - OY; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const ii = i0 + i, jj = j0 + j; if (ii >= 0 && jj >= 0 && ii < OW && jj < OH && OCC[jj * OW + ii]) n++; } return n; };
    // the track's footprint (without margins) for contact shadows
    OCC.fill(0);
    for (let k = 0; k < NS; k += 2) if (CZ[k] < 3 && P.lp[k] < 0) for (let w = -HWT; w <= HWT; w += 1) occMark(P.x[k] - Math.sin(P.h[k]) * w, P.y[k] + Math.cos(P.h[k]) * w);
    if (PIT) for (let y = 0; y < PITD; y++) for (let x = 0; x < PITW + TOWW; x++) occMark(Math.min(PIT.x0, PIT.tx) + x, PIT.y0 + y);
    const boardCol = (x, y, base) => {
      const pw = 13, plank = Math.floor((x + 400) / pw), fx = (x + 400) - plank * pw, hsh = ((plank * 2654435761) >>> 0) % 1000 / 1000, seg = Math.floor((y + 400 + hsh * 90) / 92);
      const tone = 0.86 + ((((plank * 31 + seg * 17) * 2654435761) >>> 0) % 7) * 0.035;
      let q = [base[0] * tone, base[1] * tone, base[2] * tone];
      if (fx < 0.9) q = [base[0] * 0.55, base[1] * 0.55, base[2] * 0.55];
      else if (Math.abs(((y + 400 + hsh * 90) % 92)) < 0.8) q = [base[0] * 0.6, base[1] * 0.6, base[2] * 0.6];
      else if (Math.abs(Math.sin((fx + Math.sin(y * 0.05 + plank) * 2.2) * 1.3)) > 0.985) q = [q[0] * 0.88, q[1] * 0.88, q[2] * 0.88];
      return q;
    };
    // the floor where the boards were: boards, basket-weave parquet, chequered lino or carpet (dim: the floor far below a table)
    const floorCol = (x, y, base) => {
      if (FLOORK === 1) {
        const i = Math.floor((x + 400) / 12), j = Math.floor((y + 400) / 12), fx = (x + 400) - i * 12, fy = (y + 400) - j * 12, along = (i + j) % 2, f = along ? fy : fx, pl = Math.floor(f / 4);
        const tone = 0.88 + ((((i * 7 + j * 13 + pl * 5) * 2654435761) >>> 0) % 5) * 0.035;
        if (fx < 0.7 || fy < 0.7 || f - pl * 4 < 0.6) return [base[0] * 0.6, base[1] * 0.6, base[2] * 0.6];
        return [base[0] * tone, base[1] * tone, base[2] * tone];
      }
      if (FLOORK === 2) { const i = Math.floor((x + 400) / 15), j = Math.floor((y + 400) / 15), q = LINO[(i + j) % 2], f = base === WB ? 1 : 0.85; return [q[0] * f, q[1] * f, q[2] * f]; }
      if (FLOORK === 3) { const h = ((Math.floor(x * 1.4) * 73856093) ^ (Math.floor(y * 1.4) * 19349663)) >>> 0, v = h % 7, f = (base === WB ? 1 : 0.85) * (v === 0 ? 0.86 : v === 1 ? 1.1 : 1); return [CARPET[0] * f, CARPET[1] * f, CARPET[2] * f]; }
      return boardCol(x, y, base);
    };
    const WB = H3(wood[1]);
    const rugCol = (x, y) => {
      const { x0, x1, y0, y1 } = rugR;
      if (rug === 'Braided Rug') { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = Math.hypot((x - cx) / ((x1 - x0) / 2), (y - cy) / ((y1 - y0) / 2)); if (d > 1) return null; const ring = Math.floor(d * 15), C = RAGS[1]; const q = [C[0], C[1], C[4], C[5], C[3]][ring % 5]; const tw = Math.sin(Math.atan2(y - cy, x - cx) * 70 + ring * 1.7) > 0.6 ? 0.9 : 1; return [q[0] * tw, q[1] * tw, q[2] * tw]; }
      if (x < x0 || x > x1 || y < y0 || y > y1) {
        if (rug !== 'Shag Rug' && x >= x0 && x <= x1 && ((y < y0 && y > y0 - 4) || (y > y1 && y < y1 + 4)) && Math.floor(x * 1.25) % 2 === 0) return [236, 226, 204];
        return null;
      }
      const e = Math.min(x - x0, x1 - x, y - y0, y1 - y);
      if (rug === 'Medallion Rug') {
        if (e < 1.5) return FIELD[3]; if (e < 9) return e > 3.5 && e < 7 ? (Math.floor((x + y) / 3) % 3 === 0 ? FIELD[1] : FIELD[2]) : FIELD[2];
        if (e < 11) return FIELD[3];
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = Math.abs(x - cx) / ((x1 - x0) / 2) + Math.abs(y - cy) / ((y1 - y0) / 2);
        if (d < 0.36) return d < 0.14 ? FIELD[3] : d < 0.22 ? FIELD[2] : FIELD[1];
        if (Math.abs(d - 0.55) < 0.03) return FIELD[1];
        const cnr = Math.min(Math.hypot(x - x0 - 11, y - y0 - 11), Math.hypot(x - x1 + 11, y - y0 - 11), Math.hypot(x - x0 - 11, y - y1 + 11), Math.hypot(x - x1 + 11, y - y1 + 11));
        if (cnr < 14) return cnr < 10 ? FIELD[2] : FIELD[1];
        return FIELD[0];
      }
      if (rug === 'Rag Rug') { const C = RAGS[0], b = Math.floor((y - y0) / 7); const q = C[(b * 7 + 3) % C.length]; return Math.floor(x * 0.9 + b * 3) % 9 === 0 ? [q[0] * 0.86, q[1] * 0.86, q[2] * 0.86] : q; }
      const sh = SHAG; return e < 2 ? [sh[0] * 0.8, sh[1] * 0.8, sh[2] * 0.8] : [sh[0] * 0.92, sh[1] * 0.9, sh[2] * 0.86];
    };
    const topCol = (x, y) => {
      if (surf === 'Living-Room Rug') return rugCol(x, y) || floorCol(x, y, WB);
      if (surf === 'Playroom Mats') { const i = Math.floor((x + 400 + matOff[0]) / matS), j = Math.floor((y + 400 + matOff[1]) / matS), fx = (x + 400 + matOff[0]) - i * matS, fy = (y + 400 + matOff[1]) - j * matS; const q = mats[((i * 3 + j * 5) % 4 + 4) % 4]; if (fx < 0.8 || fy < 0.8) return [q[0] * 0.72, q[1] * 0.72, q[2] * 0.72]; if (fx < 1.6 || fy < 1.6) return [q[0] * 0.88, q[1] * 0.88, q[2] * 0.88]; return q; }
      if (surf === 'Dining Table') {
        if (cloth) { const q = CLOTH; const fold = Math.abs(x - 4) < 0.7 || Math.abs(y + 30) < 0.7; const hem = x < PLAT.x0 + 4 || x > PLAT.x1 - 4 || y < PLAT.y0 + 4; return hem ? [q[0] * 0.9, q[1] * 0.88, q[2] * 0.84] : fold ? [q[0] * 0.92, q[1] * 0.92, q[2] * 0.92] : q; }
        const b = OAK; const pl = Math.floor((y + 400) / 22), fy = (y + 400) - pl * 22; if (fy < 0.8) return [b[0] * 0.6, b[1] * 0.6, b[2] * 0.6]; const g = Math.sin(x * 0.07 + Math.sin(x * 0.013 + pl) * 6 + fy * 0.6); return g > 0.9 ? [b[0] * 0.86, b[1] * 0.86, b[2] * 0.86] : [b[0] * (0.95 + (pl % 3) * 0.04), b[1] * (0.95 + (pl % 3) * 0.04), b[2] * (0.95 + (pl % 3) * 0.04)];
      }
      const b = BAIZE; const e = Math.min(x - PLAT.x0, PLAT.x1 - x, y - PLAT.y0); if (e < 3) return [96, 80, 58];
      const tuft = Math.sin(x * 0.21 + Math.sin(y * 0.13) * 2) * Math.sin(y * 0.19 + Math.cos(x * 0.11) * 2); return tuft > 0.55 ? [b[0] * 0.86, b[1] * 0.9, b[2] * 0.8] : tuft < -0.6 ? [b[0] * 1.08, b[1] * 1.08, b[2] * 1.02] : b;
    };
    const wallCol = (x, z) => {
      if (z < 7) return z > 6.2 ? [skirt[0] * 1.08, skirt[1] * 1.08, skirt[2] * 1.08] : skirt;
      if (surf === 'Playroom Mats' && PAPK % 2) return z > 26 && z < 31 ? mats[1] : wallC[0];
      const X = x + 400, A = wallC[2];
      if (PAPK === 1) return Math.abs(z - 21) < 1.2 ? skirt : z < 21 ? wallC[1] : wallC[0];
      if (PAPK === 2) { const r = Math.floor(z / 8), cx = (X + (r % 2) * 5) % 10; return cx < 2 && z % 8 < 2 ? A : wallC[0]; }
      if (PAPK === 3) { const u = X % 12, v = z % 12; return Math.abs(Math.abs(u - 6) + Math.abs(v - 6) - 6) < 0.9 ? wallC[1] : wallC[0]; }
      if (PAPK === 4) { const u = X % 18; return u < 1 ? A : u < 9 ? wallC[0] : wallC[1]; }
      if (PAPK === 5) return z < 22 ? (X % 5 < 0.8 ? [wallC[1][0] * 0.8, wallC[1][1] * 0.8, wallC[1][2] * 0.8] : z > 20.6 ? skirt : wallC[1]) : wallC[0];
      if (PAPK === 6) { const r = Math.floor(z / 9), u = (X + (r % 2) * 6) % 12, v = z % 9; return (Math.abs(u - 6) < 0.8 && Math.abs(v - 4.5) < 2) || (Math.abs(v - 4.5) < 0.8 && Math.abs(u - 6) < 2) ? A : wallC[0]; }
      if (PAPK === 7) return (Math.floor(X / 8) + Math.floor(z / 8)) % 2 ? wallC[0] : wallC[1];
      return Math.floor(X / 7) % 2 ? wallC[0] : wallC[1];
    };
    // a window in the back wall on the light's side (not with the lamp), cropped by the top of the picture
    const WXM = 96 * cZ(YW, 0) / FOC, WIN2 = LT.lamp ? null : { x: (LX < 0 ? -1 : 1) * WXM * (platform ? 0.3 : 0.55), w: platform ? 40 : 30, z0: platform ? FLOORZ + 22 : 13 };
    const SKY2 = { 'Morning Sun': [[255, 238, 196], [214, 232, 250]], 'Rainy Afternoon': [[176, 188, 204], [146, 160, 180]], 'Winter Noon': [[236, 242, 250], [200, 216, 236]], 'After Dark': [[34, 44, 92], [18, 24, 56]] }[lightName];
    const winCol = (x, z) => {
      if (!WIN2 || Math.abs(x - WIN2.x) > WIN2.w || z < WIN2.z0) return null;
      const fx = Math.abs(x - WIN2.x), fz = z - WIN2.z0;
      if (fx > WIN2.w - 2.2 || fz < 2.2 || fx < 1.1) return [236, 230, 218];
      if (fz < 3.4) return [200, 192, 178];
      let q = mix(SKY2[1], SKY2[0], Math.min(1, fz / 40)); if (lightName !== 'After Dark') q = mix(q, [255, 255, 250], 0.25);
      if (lightName === 'Rainy Afternoon' && ((Math.floor(x * 1.7) * 7 + Math.floor(z * 0.6) * 13) % 23) === 0) q = [120, 134, 156];
      if (lightName === 'Winter Noon' && fz < 9) q = [250, 252, 255];
      if (lightName === 'After Dark' && Math.hypot(x - WIN2.x - WIN2.w * 0.4, z - WIN2.z0 - 22) < 4) q = [244, 240, 214];
      return q;
    };
    for (let py = 0; py < G; py++) for (let px = 0; px < G; px++) {
      const a = MS * (px + 0.5 - 100) / FOC, b = -(py + 0.5 - CYS) / FOC;
      const dx = a, dy = -ce - b * se, dz = -se + b * ce;
      let t = (0 - CAMZ) / dz, x = a * t, y = CAMY + dy * t, z = 0, col, nx = 0, ny = 0, nz = 1, depth = t;
      const onTop = !platform ? y >= YW : (y >= PLAT.y0 && x >= PLAT.x0 && x <= PLAT.x1);
      if (onTop) col = topCol(x, y);
      else if (!platform) { t = (YW - CAMY) / dy; x = a * t; z = CAMZ + dz * t; y = YW; const wc = winCol(x, z); col = wc || wallCol(x, z); nx = 0; ny = 1; nz = 0; depth = t; if (wc) { const i = py * G + px; SC[i] = PK(wc); SZ[i] = depth; SW[i] = z; continue; } }
      else {
        // past the table's edge: its side faces, then the room far below
        let hit = false;
        for (const ex of [PLAT.x0, PLAT.x1]) { const t2 = ex / a; if (a === 0 || t2 <= 0) continue; const y2 = CAMY + dy * t2, z2 = CAMZ + dz * t2; if (y2 >= PLAT.y0 && z2 <= 0 && z2 > -6) { x = ex; y = y2; z = z2; t = t2; col = surf === 'Loft Board' ? [86, 70, 50] : [110, 74, 44]; nx = ex < 0 ? -1 : 1; nz = 0; hit = true; break; } }
        if (!hit) { const t2 = (PLAT.y0 - CAMY) / dy, z2 = CAMZ + dz * t2; if (z2 <= 0 && z2 > -6 && Math.abs(a * t2) < 130) { t = t2; x = a * t2; y = PLAT.y0; z = z2; col = [70, 48, 30]; ny = -1; nz = 0; hit = true; } }
        if (!hit) {
          t = (FLOORZ - CAMZ) / dz; x = a * t; y = CAMY + dy * t; z = FLOORZ;
          if (y < YW) { t = (YW - CAMY) / dy; x = a * t; z = CAMZ + dz * t; y = YW; const wc = winCol(x, z); if (wc) { const i = py * G + px; SC[i] = PK(wc); SZ[i] = t; SW[i] = z; continue; } col = wallCol(x, z - FLOORZ); nx = 0; ny = 1; nz = 0; }
          else col = floorCol(x, y, FLOORK ? [90, 64, 44] : [90, 64, 44]);
          col = [col[0] * 0.7, col[1] * 0.68, col[2] * 0.7];
        }
        depth = t;
      }
      let l = lum(x, y, z, nx, ny, nz);
      if (onTop) { const n = ao(x, y); if (n) l *= 1 - Math.min(0.3, n * 0.035); }
      if (ny === 1) l += 0.3; if (!platform && ny === 1 && z < 1.6) l *= 0.8;
      if (onTop && !platform && surf === 'Living-Room Rug' && rugCol(x, y) && !rugCol(x, y + 1.4) && rug !== 'Braided Rug') l *= 0.8;
      const i = py * G + px; SC[i] = PK(shadeQ(col, l)); SZ[i] = depth; SW[i] = z;
    }
    // every surface point, through the depth buffer
    emitStatic((x, y, z, nx, ny, nz, col, gloss) => {
      const Z = cZ(y, z); const sx = 100 + MS * FOC * x / Z, sy = CYS - FOC * cY(y, z) / Z; const ix = sx | 0, iy = sy | 0;
      if (sx < 0 || sy < 0 || ix >= G || iy >= G) return;
      const i = iy * G + ix; if (Z >= SZ[i] - 0.05) return;
      let l = lum(x, y, z, nx, ny, nz); if (gloss) { const h = nx * HV[0] + ny * HV[1] + nz * HV[2]; if (h > 0.97) l += 0.35; }
      SC[i] = PK(shadeQ(col, l)); SZ[i] = Z; SW[i] = z;
    });
    // the lamp: a standard lamp by the wall (a table lamp at the back of a table), its shade lit from inside
    const LAMP = (() => {
      if (!LT.lamp) return null;
      const y = platform ? PLAT.y0 + 7 : BACK - 1, xm = 92 * cZ(y, 0) / FOC, side = LX > 0 ? 1 : -1;
      let L2 = { x: side * Math.min(platform ? PLAT.x1 - 12 : 1e9, xm * 0.78), y, z0: 0, h: platform ? 30 : 58, r: platform ? 7 : 10 };
      while (L2.h > 16 && proj(L2.x, L2.y, L2.h)[1] < 3) L2.h -= 2;
      return L2;
    })();
    if (LAMP) {
      const put3 = (x, y, z, col) => { const Z = cZ(y, z), ix = (100 + MS * FOC * x / Z) | 0, iy = (CYS - FOC * cY(y, z) / Z) | 0; if (ix < 0 || iy < 0 || ix >= G || iy >= G) return; const i = iy * G + ix; if (Z >= SZ[i] - 0.05) return; SC[i] = PK(col); SZ[i] = Z; SW[i] = z; };
      const { x: lx, y: ly, z0, h, r } = LAMP;
      for (let a2 = 0; a2 < TAU; a2 += 0.2) for (let rr = 0; rr < r * 0.7; rr += 0.4) put3(lx + Math.cos(a2) * rr, ly + Math.sin(a2) * rr, z0 + 0.6, rr > r * 0.55 ? [70, 52, 36] : [46, 34, 26]);
      for (let z = z0; z < z0 + h - 8; z += 0.3) for (let a2 = 0; a2 < TAU; a2 += 0.5) put3(lx + Math.cos(a2) * 0.7, ly + Math.sin(a2) * 0.7, z, Math.cos(a2) > 0.3 ? [150, 110, 60] : [60, 42, 28]);
      // the shade glows: it keeps its own colour through the light pass (pleats, a hot hem, the bulb's top)
      const lit = new Map(), put3e = (x, y, z, col) => { const Z = cZ(y, z), ix = (100 + MS * FOC * x / Z) | 0, iy = (CYS - FOC * cY(y, z) / Z) | 0; put3(x, y, z, col); if (ix >= 0 && iy >= 0 && ix < G && iy < G && SC[iy * G + ix] === PK(col)) lit.set(iy * G + ix, 1); };
      for (let z = z0 + h - 10; z < z0 + h; z += 0.3) { const rr = r - (z - z0 - h + 10) * 0.28; for (let a2 = 0; a2 < TAU; a2 += 0.08) { const f = Math.cos(a2 - 0.6), pleat = Math.floor((a2 / TAU) * 22) % 2, hem = z < z0 + h - 9; put3e(lx + Math.cos(a2) * rr, ly + Math.sin(a2) * rr, z, hem ? [255, 246, 206] : f > 0 ? (pleat ? [255, 222, 150] : [252, 204, 128]) : (pleat ? [240, 170, 92] : [222, 148, 76])); } }
      for (let rr = 0; rr < r - 2.6; rr += 0.4) for (let a2 = 0; a2 < TAU; a2 += 0.2) put3e(lx + Math.cos(a2) * rr, ly + Math.sin(a2) * rr, z0 + h - 10, [255, 250, 220]);
      for (let rr = 0; rr < r - 2.8; rr += 0.4) for (let a2 = 0; a2 < TAU; a2 += 0.15) put3e(lx + Math.cos(a2) * rr, ly + Math.sin(a2) * rr, z0 + h - 0.4, rr > r - 4.4 ? [236, 168, 96] : [255, 236, 186]);
      LAMP.px = [...lit.keys()].map(i => [i, SC[i]]);
    }
    // the slots: unbroken one-pixel lines down the middle of the rails
    for (let ln = 0; ln < 2; ln++) for (let half = 0; half < (xo0 >= 0 ? 2 : 1); half++) {
      let pp = null;
      for (let k = 0; k <= NS; k++) {
        const kk = k % NS, off = (ln ? LANE : -LANE) * laneMul(kk, half), x = P.x[kk] + NX[kk] * off + UX[kk] * 0.05, y = P.y[kk] + NY[kk] * off + UY[kk] * 0.05, z = CZ[kk] + NZ[kk] * off + UZ[kk] * 0.05;
        const q = proj(x, y, z);
        if (pp) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - pp[0]), Math.abs(q[1] - pp[1])) * 2));
          for (let j = 0; j <= n; j++) { const u = j / n, sx = pp[0] + (q[0] - pp[0]) * u, sy = pp[1] + (q[1] - pp[1]) * u, Z = pp[2] + (q[2] - pp[2]) * u, ix = sx | 0, iy = sy | 0; if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue; const i = iy * G + ix; if (SZ[i] < Z - 0.9) continue; SC[i] = PK(shadeQ(SLOT, LT.amb)); SZ[i] = Math.min(SZ[i], Z); }
        }
        pp = q;
      }
    }
    // a dark seam where the track's edge meets the floor, for a crisp silhouette
    {
      const keep = SC.slice();
      for (let iy = 1; iy < G - 1; iy++) for (let ix = 1; ix < G - 1; ix++) { const i = iy * G + ix; if (SW[i] > 0.3) continue; const j = i - G; if (SW[j] > 1.5 && SZ[j] < SZ[i] - 3) { const v = keep[i]; SC[i] = (0xff000000 | ((v >> 16 & 255) * 0.55) << 16 | ((v >> 8 & 255) * 0.55) << 8 | (v & 255) * 0.55) >>> 0; } }
    }

    // ---- the cars: height-field models, turned into surface points once ----
    const MAT = { BODY: 0, STRIPE: 1, GLASS: 2, TYRE: 3, CHROME: 4, WHITE: 5, HELMET: 6, TRIM: 7, HEAD: 8, TAIL: 9, CHASSIS: 10, JET: 11, HUB: 12 };
    function buildCar(sp, ST = 0.33) {   // ST: the sampling step (finer for the big hero car)
      const md = sp.model, pat = sp.pattern;
      let L, W, wheels, shape;
      const rr = (u, v, a, b, r) => { const du = Math.abs(u) - (a - r), dv = Math.abs(v) - (b - r); if (du > r || dv > r) return false; if (du > 0 && dv > 0) return du * du + dv * dv < r * r; return true; };
      const deco = (u, v, top) => {
        const av = Math.abs(v);
        if (pat === 'Stripes' && av > 0.45 && av < 1.35) return MAT.STRIPE;
        if (pat === 'Stripe' && av < (md === 'Jet Car' ? 0.3 : 0.55)) return MAT.STRIPE;
        if (pat === 'Roundel' && top && Math.hypot(u + 0.6, v) < 1.5) return Math.hypot(u + 0.6, v) < 1.1 ? MAT.WHITE : MAT.TRIM;
        if (pat === 'Two-Tone' && top === 2) return MAT.STRIPE;
        return MAT.BODY;
      };
      if (md === 'Saloon' || md === 'Stock Coupé') {
        const cp = md === 'Stock Coupé';
        L = cp ? 16.6 : 16; W = 7.8;
        wheels = [[5.2, 1.65, 1.5], [-5.2, 1.65, 1.5]].map(([u, r, w]) => [u, W / 2 - 0.7, r, w]);
        shape = (u, v) => {
          if (!rr(u, v, L / 2, W / 2, 1.7)) return null;
          const av = Math.abs(v); let hi = cp ? 3.0 : 3.3; const lo = 1.15;
          if (av > W / 2 - 0.7) hi -= (av - W / 2 + 0.7) * 0.7;
          if (u > L / 2 - 2) hi -= (u - L / 2 + 2) * 0.3;
          if (u < -L / 2 + 1.2) hi -= (-L / 2 + 1.2 - u) * 0.4;
          const c0 = cp ? -7 : -4.6, c1 = cp ? 2 : 2.6, top = cp ? 5.0 : 5.6;
          if (u > c0 && u < c1 && av < W / 2 - 0.6) {
            let r = top; const fr = c1 - 1.4, bk = cp ? -2.4 : -3.4;
            if (u > fr) r = top - (u - fr) / 1.4 * (top - hi); if (u < bk) r = top - (bk - u) / (bk - c0) * (top - hi);
            if (av > W / 2 - 1.3) r -= (av - W / 2 + 1.3) * 1.3;
            if (r > hi) return [lo, r, u > fr || u < bk ? MAT.GLASS : deco(u, v, 2), [hi + 0.25, r - 0.35]];
          }
          if (cp && u < -L / 2 + 0.9 && av < W / 2 - 0.8) return [lo, hi + 0.7, MAT.STRIPE];
          return [lo, hi, deco(u, v, 1)];
        };
      } else if (md === 'Formula Car') {
        L = 17; W = 8.6;
        wheels = [[5.0, 3.35, 1.65, 1.5], [-5.3, 3.35, 2.0, 1.9]];
        shape = (u, v) => {
          const av = Math.abs(v);
          if (u > 7.0 && u < 8.5 && av < 4.2) return [0.5, 1.05, MAT.STRIPE];
          if (u < -7.2 && u > -8.5 && av < 3.7) return [3.3, 4.4, av > 3.3 ? MAT.TRIM : MAT.STRIPE];
          if (u < -6.4 && u > -7.6 && av < 0.4) return [1.4, 3.4, MAT.TRIM];
          if (Math.hypot(u + 0.9, v * 1.1) < 1.05) return [1.0, 2.6 + 1.0 * Math.sqrt(Math.max(0, 1 - ((u + 0.9) ** 2 + (v * 1.1) ** 2) / 1.1)), MAT.HELMET];
          if (u > -1.9 && u < 0.6 && av < 1.0) return [1.0, 1.8, MAT.TRIM];
          if (u > 2 && u <= 7.4) { const hw = 0.6 + 1.0 * (7.4 - u) / 5.4; if (av < hw) return [1.0, 2.0 + 0.6 * (7.4 - u) / 5.4, deco(u, v, 1)]; }
          if (u > -6.4 && u <= -1.9 && av < 1.15) return [1.0, 3.7 - Math.max(0, -2.6 - u) * 0.3, deco(u, v, 1)];
          if (u > -5.6 && u <= 2 && av < 1.75) return [1.0, 2.75, deco(u, v, 1)];
          if (u > -4.7 && u < 0.6 && av < 2.8) return [1.0, 2.3 - Math.max(0, u - 0) * 0.8, MAT.BODY];
          return null;
        };
      } else if (md === 'GT') {
        L = 16.6; W = 8.2;
        wheels = [[5.0, W / 2 - 0.8, 1.6, 1.5], [-5.0, W / 2 - 0.8, 1.7, 1.7]];
        shape = (u, v) => {
          if (!rr(u, v, L / 2, W / 2, 2.4)) return null;
          const av = Math.abs(v); let hi = 1.0 + 2.0 * Math.sqrt(Math.max(0, 1 - Math.pow(av / (W / 2), 6)));
          if (u > 4.5) hi -= (u - 4.5) * 0.32; if (u < -6) hi += (-6 - u) * 0.3;
          for (const au of [5.0, -5.0]) { const d = Math.hypot(u - au, av - 2.9); if (d < 2.2) hi += 0.5 * (1 - d / 2.2); }
          const e = 1 - ((u + 1.2) / 3.7) ** 2 - (v / 2.8) ** 2;
          if (e > 0) { const r = 2.7 + 2.2 * Math.sqrt(e); if (r > hi) return [0.9, r, av < 1.5 && u > -3.4 && u < 0.6 ? deco(u, v, 2) : MAT.GLASS, [hi, r]]; }
          return [0.9, hi, deco(u, v, 1)];
        };
      } else if (md === 'Endurance Prototype') {
        L = 17.6; W = 8.4;
        wheels = [[5.4, W / 2 - 0.9, 1.6, 1.4], [-5.6, W / 2 - 0.9, 1.75, 1.6]];
        shape = (u, v) => {
          const av = Math.abs(v);
          if (u < -7.8 && u > -8.8 && av < 4.1) return [3.4, 4.2, MAT.STRIPE];
          if (!rr(u, v, L / 2, W / 2, 1.8)) return null;
          let hi = 1.0 + 1.1 * (1 - av / (W / 2)); if (u > 4) hi -= (u - 4) * 0.12;
          for (const au of [5.4, -5.6]) { const d = Math.hypot(u - au, av - 3.0); if (d < 2.5) hi = Math.max(hi, 1.2 + 1.9 * Math.sqrt(1 - (d / 2.5) ** 2)); }
          if (av < 0.35 && u < -2.4 && u > -8.6) hi = Math.max(hi, 2.4 + (-2.4 - u) * 0.3);
          const e = 1 - ((u + 0.4) / 3.2) ** 2 - (v / 2.1) ** 2;
          if (e > 0) { const r = 2.0 + 2.3 * Math.sqrt(e); if (r > hi) return [1.0, r, MAT.GLASS, [hi, r]]; }
          return [1.0, hi, av < 0.35 && u < -2.4 ? MAT.STRIPE : deco(u, v, 1)];
        };
      } else if (md === 'Mini' || md === 'Rally Car' || md === 'Van' || md === 'Pickup') {
        const mini = md === 'Mini', van = md === 'Van', pick = md === 'Pickup', rally = md === 'Rally Car';
        L = mini ? 12.4 : van ? 16.2 : pick ? 16.8 : 16.2; W = mini ? 7.2 : 7.8;
        wheels = (mini ? [[3.9, 1.3, 1.2], [-3.9, 1.3, 1.2]] : [[5.2, 1.65, 1.5], [-5.2, 1.65, 1.5]]).map(([u, r, w]) => [u, W / 2 - 0.7, r, w]);
        shape = (u, v) => {
          if (!rr(u, v, L / 2, W / 2, mini ? 1.6 : 1.4)) return null;
          const av = Math.abs(v), lo = 1.1;
          if (rally && u > 4.6 && u < 6.4 && av < 2.8 && av > 0.6) { const d = Math.min(Math.abs(av - 1.2), Math.abs(av - 2.2)); if (d < 0.5) return [lo, 3.7, MAT.HEAD]; }
          if (van) {
            let r = 5.6; if (u > L / 2 - 2.6) r = 5.6 - (u - L / 2 + 2.6) * 1.15; if (av > W / 2 - 0.6) r -= (av - W / 2 + 0.6) * 0.8;
            if (u > L / 2 - 3.2 && u < L / 2 - 1.4 && r > 3.4) return [lo, r, MAT.GLASS, [3.4, r]];
            return [lo, Math.max(2.6, r), u < -L / 2 + 0.8 ? MAT.TRIM : deco(u, v, r > 4.6 ? 2 : 1)];
          }
          let hi = mini ? 2.9 : 3.2; if (av > W / 2 - 0.7) hi -= (av - W / 2 + 0.7) * 0.7; if (u > L / 2 - 2) hi -= (u - L / 2 + 2) * 0.3;
          if (pick && u < -0.4) { if (av < W / 2 - 0.8 && u > -L / 2 + 0.8) return [lo, 2.2, MAT.TRIM]; return [lo, hi + 0.2, deco(u, v, 1)]; }
          const c0 = mini ? -4.8 : pick ? -0.4 : -4.6, c1 = mini ? 3.0 : pick ? 3.8 : 2.6, top = mini ? 5.1 : pick ? 5.4 : 5.6;
          if (u > c0 && u < c1 && av < W / 2 - 0.6) {
            let r = top; const fr = c1 - 1.3, bk = c0 + 1.2;
            if (u > fr) r = top - (u - fr) / 1.3 * (top - hi); if (u < bk) r = top - (bk - u) / Math.max(0.6, bk - c0) * (top - hi) * (pick ? 0.4 : 1);
            if (av > W / 2 - 1.3) r -= (av - W / 2 + 1.3) * 1.3;
            if (rally && u > -1.2 && u < 1.2 && av < 1.4) r += 0.5;
            if (r > hi) return [lo, r, u > fr || u < bk ? MAT.GLASS : mini && r > top - 0.4 ? MAT.WHITE : deco(u, v, 2), [hi + 0.25, r - 0.35]];
          }
          if (rally && av < 0.6) return [lo, hi, MAT.STRIPE];
          return [lo, hi, deco(u, v, 1)];
        };
      } else if (md === 'Bubble Coupé') {
        L = 14.4; W = 7.6;
        wheels = [[4.4, W / 2 - 0.6, 1.3, 1.2], [-4.4, W / 2 - 0.6, 1.3, 1.2]];
        shape = (u, v) => {
          const e = 1 - (u / 7.2) ** 2 - (v / 3.8) ** 2; if (e <= 0) return null;
          const hi = 1.1 + 4.0 * Math.sqrt(e), av = Math.abs(v);
          if (u > 0.6 && u < 4.8 && av < 2.8 && hi > 3.4) return [1.0, hi, MAT.GLASS, [3.4, hi]];
          return [1.0, hi, hi > 4.4 ? deco(u, v, 2) : deco(u, v, 1)];
        };
      } else if (md === 'Hot Rod') {
        L = 16.4; W = 7.8;
        wheels = [[5.6, 3.0, 1.3, 1.1], [-5.0, 3.1, 2.1, 1.9]];
        shape = (u, v) => {
          const av = Math.abs(v);
          if (u > 1.6 && u < 7.6 && av < 1.9) { if (u > 2 && u < 5 && av < 1.6 && Math.floor(u * 1.4) % 2 === 0) return [1.0, 3.6, MAT.CHROME]; return [1.0, 2.6 + (u < 5 ? 0.4 : 0), u > 6.8 ? MAT.CHROME : deco(u, v, 1)]; }
          if (u > -7.6 && u <= 1.6 && av < 2.9) {
            const e = 1 - ((u + 2.6) / 2.6) ** 2 - (v / 2.4) ** 2; if (e > 0) { const r = 3.4 + 1.6 * Math.sqrt(e); return [1.0, r, u > -1.2 ? MAT.GLASS : deco(u, v, 2), [3.4, r]]; }
            return [1.0, 3.4 - Math.max(0, -6 - u) * 0.5, deco(u, v, 1)];
          }
          if (u > -8.2 && u < -7.4 && av < 1.6) return [1.4, 2.0, MAT.CHROME];
          return null;
        };
      } else if (md === 'Dragster') {
        L = 19.6; W = 7.6;
        wheels = [[8.4, 1.6, 0.9, 0.6], [-5.8, 2.9, 2.3, 2.0]];
        shape = (u, v) => {
          const av = Math.abs(v);
          if (u < -8.4 && u > -9.6 && av < 3.2) return [4.0, 4.8, MAT.STRIPE];
          if (u < -8.0 && u > -8.8 && av < 0.3) return [1.4, 4.2, MAT.TRIM];
          if (Math.hypot(u + 3.4, v * 1.1) < 1.0) return [1.0, 2.6 + Math.sqrt(Math.max(0, 1 - ((u + 3.4) ** 2 + (v * 1.1) ** 2))), MAT.HELMET];
          if (u > -7 && u < -4.6 && av < 1.6) return [1.0, 2.8, MAT.CHROME];
          if (u > -8 && u < 9.6 && av < 0.7 + Math.max(0, 1 - Math.abs(u + 2) / 7) * 0.6) return [1.0, 1.8 + Math.max(0, (-u + 2) * 0.05), deco(u, v, 1)];
          return null;
        };
      } else if (md === 'Six-Wheeler') {
        L = 17.6; W = 8.6;
        wheels = [[6.6, 2.7, 1.15, 1.1], [3.9, 2.7, 1.15, 1.1], [-5.3, 3.35, 2.0, 1.9]];
        shape = (u, v) => {
          const av = Math.abs(v);
          if (u > 7.6 && u < 8.8 && av < 3.6) return [0.5, 1.05, MAT.STRIPE];
          if (u < -7.2 && u > -8.5 && av < 3.7) return [3.3, 4.4, av > 3.3 ? MAT.TRIM : MAT.STRIPE];
          if (Math.hypot(u + 0.9, v * 1.1) < 1.05) return [1.0, 2.6 + 1.0 * Math.sqrt(Math.max(0, 1 - ((u + 0.9) ** 2 + (v * 1.1) ** 2) / 1.1)), MAT.HELMET];
          if (u > -1.9 && u < 0.6 && av < 1.0) return [1.0, 1.8, MAT.TRIM];
          if (u > 1.5 && u <= 8.0 && av < 1.3) return [1.0, 1.9 + 0.5 * (8 - u) / 6.5, deco(u, v, 1)];
          if (u > -6.4 && u <= -1.9 && av < 1.15) return [1.0, 3.7 - Math.max(0, -2.6 - u) * 0.3, deco(u, v, 1)];
          if (u > -5.6 && u <= 1.5 && av < 1.75) return [1.0, 2.75, deco(u, v, 1)];
          if (u > -4.7 && u < 0.6 && av < 2.8) return [1.0, 2.3 - Math.max(0, u) * 0.8, MAT.BODY];
          return null;
        };
      } else if (md === 'Streamliner') {
        L = 18; W = 7.4;
        wheels = [[5.2, 2.6, 1.3, 1.0], [-5.2, 2.6, 1.3, 1.0]];
        shape = (u, v) => {
          const av = Math.abs(v), q = (u - 2) / (u > 2 ? 7 : 11), hw = 3.7 * Math.sqrt(Math.max(0, 1 - q * q));
          if (Math.abs(av - 1.7) < 0.3 && u < -4.4 && u > -8.9) return [1.0, 3.0 + (-4.4 - u) * 0.52, MAT.STRIPE];
          if (av >= hw) return null;
          let hi = 1.0 + 3.0 * Math.sqrt(1 - (av / hw) ** 2) * Math.sqrt(Math.max(0, 1 - q * q));
          const e = 1 - ((u - 2.8) / 2.4) ** 2 - (v / 1.4) ** 2;
          if (e > 0) { const r = hi + 1.3 * Math.sqrt(e); return [1.0, r, MAT.GLASS, [hi - 0.4, r]]; }
          return [1.0, hi, deco(u, v, 1)];
        };
      } else {
        L = 18.6; W = 8.2;
        wheels = [[5.6, 1.9, 1.2, 1.0], [-5.8, 3.0, 1.35, 1.1]];
        shape = (u, v) => {
          const av = Math.abs(v);
          if (av < 0.32 && u < -4 && u > -9.0) return [1.6, 2.6 + (-4 - u) * 0.6, MAT.STRIPE];
          if (u < -8.6 && u > -9.3 && av < 1.1) return [1.2, 2.6, MAT.JET];
          if (u > -8.6 && u < -1) { const hw = 1.6 + 2.5 * (-1 - u) / 7.6; if (av < hw && av > 1.3) return [1.3, 1.75, av > hw - 0.7 ? MAT.STRIPE : MAT.BODY]; }
          const hw = 1.55 * Math.min(1, (9.3 - u) / 5.5); if (u > -8.6 && av < hw) {
            const hi = 1.1 + 1.6 * Math.sqrt(1 - (av / hw) ** 2);
            const e = 1 - ((u - 2.6) / 1.8) ** 2 - (v / 1.1) ** 2;
            if (e > 0) { const r = hi + 1.1 * Math.sqrt(e); return [1.1, r, MAT.GLASS, [hi - 0.3, r]]; }
            return [1.1, hi, deco(u, v, 1)];
          }
          return null;
        };
      }
      const STEP = ST, FS = ST / 0.33, nu = Math.ceil(L / STEP) + 1, nv = Math.ceil(W / STEP) + 1;
      const HI = new Float32Array(nu * nv).fill(-1), LO = new Float32Array(nu * nv), MT = new Uint8Array(nu * nv), GB0 = new Float32Array(nu * nv).fill(99), GB1 = new Float32Array(nu * nv);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = -L / 2 + i * STEP, v = -W / 2 + j * STEP, s = shape(u, v); if (!s) continue; const q = i * nv + j; LO[q] = s[0]; HI[q] = s[1]; MT[q] = s[2]; if (s[3]) { GB0[q] = s[3][0]; GB1[q] = s[3][1]; } }
      const pts = [], mats = [], bot = [], bmat = [];
      const sideMat = (u, v, z, q) => {
        const av = Math.abs(v), m = MT[q];
        if (m === MAT.JET || m === MAT.HELMET || m === MAT.TRIM) return m;
        if (z > GB0[q] && z < GB1[q]) return MAT.GLASS;
        if (u > L / 2 - 0.9 && z > 1.6 && z < 2.7 && av > W / 2 - 2.6 && av < W / 2 - 0.5 && md !== 'Formula Car') return MAT.HEAD;
        if (u < -L / 2 + 0.9 && z > 1.6 && z < 2.5 && av > W / 2 - 2.4 && md !== 'Formula Car') return MAT.TAIL;
        if (z < LO[q] + 0.45) return MAT.TRIM;
        if (pat === 'Band' && z > 1.9 && z < 2.6) return MAT.STRIPE;
        if (pat === 'Roundel' && Math.hypot(u, z - 2.2) < 1.3 && av > W / 2 - 1.2) return Math.hypot(u, z - 2.2) < 0.9 ? MAT.WHITE : MAT.TRIM;
        return m === MAT.STRIPE || m === MAT.WHITE ? (pat === 'Two-Tone' ? MAT.BODY : m === MAT.WHITE ? MAT.BODY : m) : m === MAT.GLASS ? MAT.BODY : m;
      };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const q = i * nv + j, h = HI[q]; if (h < 0) continue;
        const u = -L / 2 + i * STEP, v = -W / 2 + j * STEP;
        const hu = (i > 0 && HI[q - nv] >= 0 ? HI[q - nv] : h), hd = (i < nu - 1 && HI[q + nv] >= 0 ? HI[q + nv] : h), hl = (j > 0 && HI[q - 1] >= 0 ? HI[q - 1] : h), hr = (j < nv - 1 && HI[q + 1] >= 0 ? HI[q + 1] : h);
        const n = nrm(-(hd - hu) / (2 * STEP), -(hr - hl) / (2 * STEP), 1);
        pts.push(u, v, h, n[0], n[1], n[2]); mats.push(MT[q]);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ii = i + di, jj = j + dj, nq = ii * nv + jj, has = ii >= 0 && jj >= 0 && ii < nu && jj < nv && HI[nq] >= 0;
          const from = has ? Math.max(LO[q], HI[nq]) : LO[q]; if (from >= h - 0.05) continue;
          for (let z = h - 0.2; z > from - 0.01; z -= STEP) { const uu = u + di * STEP * 0.5, vv = v + dj * STEP * 0.5; pts.push(uu, vv, z, di, dj, 0.25); mats.push(sideMat(uu, vv, z, q)); }
        }
        bot.push(u, v, LO[q], 0, 0, -1); bmat.push(MAT.CHASSIS);
      }
      for (const [wu, wv, r, w] of wheels) for (const sd of [-1, 1]) {
        for (let a = 0; a < TAU; a += 0.33 * FS / r) { const ca = Math.cos(a), sa = Math.sin(a); for (let x = -w / 2; x <= w / 2 + 1e-6; x += 0.33 * FS) { pts.push(wu + r * ca, sd * wv + x, r + r * sa, ca, 0, sa); mats.push(MAT.TYRE); } }
        for (let rr2 = 0; rr2 < r; rr2 += 0.3 * FS) for (let a = 0; a < TAU; a += 0.3 * FS / Math.max(0.3 * FS, rr2)) { pts.push(wu + rr2 * Math.cos(a), sd * (wv + w / 2), r + rr2 * Math.sin(a), 0, sd, 0); mats.push(rr2 < r * 0.55 ? MAT.HUB : MAT.TYRE); }
      }
      // ramps: five lit steps and a highlight for every material
      const ramp = (q, glossy) => { const out = []; for (let k = 0; k < 5; k++) { const f = [0.42, 0.62, 0.82, 1.0, 1.16][k]; let r = [q[0] * f, q[1] * f, q[2] * f]; if (k === 0) r = mix(r, LT.cool, 0.25); if (k === 4) r = mix(r, [255, 250, 236], 0.18); out.push(PK(r)); } out.push(PK(mix(q, [255, 255, 250], glossy ? 0.75 : 0.3))); return out; };
      const body = sp.c1, sec = sp.c2;
      const RMP = [ramp(body, 1), ramp(sec, 1), ramp([70, 96, 130], 1), ramp([40, 40, 44], 0), ramp([200, 204, 214], 1), ramp([240, 236, 226], 1), ramp(sp.tier === 3 ? [240, 220, 120] : [236, 236, 240], 1), ramp([36, 36, 42], 0), null, null, ramp([46, 46, 52], 0), null, ramp([190, 192, 200], 1)];
      const outline = PK(mix(mix(body, [0, 0, 0], 0.7), [30, 20, 60], 0.3));
      return { L, W, pts: Float32Array.from(pts), mats: Uint8Array.from(mats), bot: Float32Array.from(bot), bmat: Uint8Array.from(bmat), RMP, outline, H: 5 };
    }
    for (const sp of SPEC) sp.mdl = buildCar(sp);

    // ---- the race ----
    const GRAV = 150;
    // who drives where: your car (lane 0) and a rival (lane 1); the rest wait in the bays
    const lanes = [0, 1];
    let parked = SPEC.slice(2).map(sp => sp.i);
    const laneAt = (ln, s) => { const Lr = LN[ln], f = ((s % Lr.L) + Lr.L) % Lr.L; let lo = 0, hi = Lr.n - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (Lr.SL[m] <= f) lo = m; else hi = m - 1; } const i2 = (lo + 1) % Lr.n, seg = (Lr.SL[lo + 1] - Lr.SL[lo]) || 1, u = (f - Lr.SL[lo]) / seg; return { i: lo, u, x: Lr.X[lo] + (Lr.X[i2] - Lr.X[lo]) * u, y: Lr.Y[lo] + (Lr.Y[i2] - Lr.Y[lo]) * u, z: Lr.Z[lo] + (Lr.Z[i2] - Lr.Z[lo]) * u, k: lo % NS }; };
    const frameAt = k => ({ T: [TX[k], TY[k], TZ[k]], N: [NX[k], NY[k], NZ[k]], U: [UX[k], UY[k], UZ[k]] });
    const gripAt = (ln, i, sp) => sp.grip * (1 + 2.4 * LN[ln].BS[i]);
    const startS = ln => LN[ln].SL[startK] - 10;
    function makeRacer(spi, ln, s) { return { dist: 0, sp: SPEC[spi], ln, s, v: 0, mode: 'slot', laps: 0, lapT: -1, last: 0, best: 1e9, k: 0, nerve: 0.93, P: [0, 0, 0], B: null, vel: [0, 0, 0], om: [0, 0, 0], t: 0, from: null, hop: -9, tag: -9 }; }
    const racers = [makeRacer(SPEC[0].i, 0, startS(0) + 3), makeRacer(SPEC[1].i, 1, startS(1))];
    let raceN = 0, simT = 0;
    const ahead = (q, ln, s, sp, nerve) => {
      let target = sp.vmax;
      const Lr = LN[ln];
      for (let d = 0; d <= 90; d += 3) {
        const p = laneAt(ln, s + d), kap = Lr.K[p.i];
        const vs = kap > 1e-4 ? nerve * Math.sqrt(gripAt(ln, p.i, sp) / kap) : 1e9;
        target = Math.min(target, Math.sqrt(vs * vs + 2 * 230 * Math.max(0, d - 4)));
      }
      for (let d = 0; d <= 48; d += 3) { const p = laneAt(ln, s + d); if (P.lp[p.k] >= 0) return Math.max(target, Math.min(sp.vmax, 95)); if (Lr.K[p.i] > 0.01) break; }
      return target;
    };
    const lapNerve = (q, lap) => { const h = Math.sin((lap + 1) * 12.9898 + q.sp.i * 78.233 + raceN * 3.71) * 43758.5453; const f = h - Math.floor(h); return f < 0.07 ? 1.07 : 0.9 + f * 0.07; };
    function deslot(q) {
      const p = laneAt(q.ln, q.s), F = frameAt(p.k), side = Math.sign(P.k[p.k]) || 1;
      q.mode = 'air'; q.t = 0; q.P = [p.x, p.y, p.z];
      q.B = [F.T.slice(), F.N.slice(), F.U.slice()];
      const out = -side * 0.35;
      q.vel = [F.T[0] * q.v + F.N[0] * q.v * out, F.T[1] * q.v + F.N[1] * q.v * out, F.T[2] * q.v + 18 + q.v * 0.25];
      const spin = (q.sp.i % 2 ? 1 : -1) * (6 + q.v * 0.06);
      q.om = [F.T[0] * q.v * 0.05 * (q.sp.i % 3 ? 1 : -1), F.T[1] * q.v * 0.05, spin];
      q.sOff = q.s; q.v = 0;
    }
    const rot = (v, ax, ang) => { const [kx, ky, kz] = ax, c2 = Math.cos(ang), s2 = Math.sin(ang), d = (kx * v[0] + ky * v[1] + kz * v[2]) * (1 - c2); return [v[0] * c2 + (ky * v[2] - kz * v[1]) * s2 + kx * d, v[1] * c2 + (kz * v[0] - kx * v[2]) * s2 + ky * d, v[2] * c2 + (kx * v[1] - ky * v[0]) * s2 + kz * d]; };
    const ortho = B => { const T = nrm(...B[0]); let U = B[2]; const d = U[0] * T[0] + U[1] * T[1] + U[2] * T[2]; U = nrm(U[0] - T[0] * d, U[1] - T[1] * d, U[2] - T[2] * d); const N = [U[1] * T[2] - U[2] * T[1], U[2] * T[0] - U[0] * T[2], U[0] * T[1] - U[1] * T[0]]; return [T, N, U]; };
    const groundZ = (x, y) => platform && (x < PLAT.x0 || x > PLAT.x1 || y < PLAT.y0) ? FLOORZ : 0;
    function stepRacer(q, h, drive) {
      const sp = q.sp;
      if (q.mode === 'slot') {
        const Lr = LN[q.ln], p0 = laneAt(q.ln, q.s);
        let target;
        if (drive) target = drive.throttle * sp.vmax;
        else target = ahead(q, q.ln, q.s, sp, q.nerve);
        const slope = TZ[p0.k] * (P.lp[p0.k] >= 0 ? 1 : 1);
        if (q.v < target) q.v = Math.min(target, q.v + sp.acc * h); else q.v = Math.max(target, q.v - 260 * h);
        q.v -= GRAV * slope * h * (P.lp[p0.k] >= 0 ? 0.55 : 1); if (q.v < 0) q.v = 0;
        const kap = Lr.K[p0.i], lim = gripAt(q.ln, p0.i, sp), load = q.v * q.v * kap;
        // past the limit your car slides first (it scrubs speed, the tyres smoke); much past it, it flies off
        if (load > lim) { if (drive && load < lim * 1.22) { q.v *= Math.max(0, 1 - 3.2 * h); if (!q.slideStart) q.slideStart = simT; q.slideT = simT; } else { q.slideStart = 0; deslot(q); return 'off'; } }
        if (P.lp[p0.k] >= 0 && UZ[p0.k] < -0.2 && q.v * q.v / 14 < GRAV * -UZ[p0.k] * 0.6 / sp.mag) { deslot(q); return 'off'; }
        if (P.lp[p0.k] >= 0 && q.v < 8 && Math.abs(UZ[p0.k]) < 0.9) { deslot(q); return 'off'; }
        const sb = q.s;
        q.s += q.v * h; q.dist += q.v * h;
        q.k = laneAt(q.ln, q.s).k;
        // over the start line
        for (const mk of [Lr.SL[startK], Lr.SL[NS + startK]]) { let m2 = mk - (((sb % Lr.L) + Lr.L) % Lr.L); if (m2 <= 0) m2 += Lr.L; if (m2 <= q.s - sb) return 'line'; }
        return null;
      }
      if (q.mode === 'air') {
        q.t += h;
        q.vel[2] -= GRAV * 1.3 * h;
        for (let a = 0; a < 3; a++) q.P[a] += q.vel[a] * h;
        const om = Math.hypot(...q.om); if (om > 1e-3) { const ax = [q.om[0] / om, q.om[1] / om, q.om[2] / om]; q.B = ortho(q.B.map(v => rot(v, ax, om * h))); }
        const gz = groundZ(q.P[0], q.P[1]);
        if (q.P[2] < gz) {
          q.P[2] = gz;
          if (q.vel[2] < -30) { q.vel[2] *= -0.32; q.bounce = (q.bounce || 0) + 1; } else q.vel[2] = 0;
          q.vel[0] *= 0.55; q.vel[1] *= 0.55; q.om = q.om.map(v => v * 0.5);
          // settle onto its wheels or its roof
          if (Math.hypot(q.vel[0], q.vel[1]) < 12) { const U = q.B[2], up = U[2] >= 0 ? 1 : -1; const tgt = [0, 0, up]; q.B = ortho([q.B[0], q.B[1], [U[0] + (tgt[0] - U[0]) * 0.3, U[1] + (tgt[1] - U[1]) * 0.3, U[2] + (tgt[2] - U[2]) * 0.3]]); q.B[0][2] *= 0.7; q.B = ortho(q.B); }
        }
        // the skirting, the room's sides, the front
        if (q.P[1] < BACK - 2 && q.P[2] < 30) { q.P[1] = BACK - 2; q.vel[1] = Math.abs(q.vel[1]) * 0.4; }
        { const xm = 90 * cZ(q.P[1], q.P[2]) / FOC; if (Math.abs(q.P[0]) > xm) { q.P[0] = Math.sign(q.P[0]) * xm; q.vel[0] *= -0.4; } }
        if (proj(q.P[0], q.P[1], q.P[2])[1] > 192 && q.vel[1] > 0) q.vel[1] *= -0.4;
        if (q.P[1] > 110) { q.P[1] = 110; q.vel[1] = -Math.abs(q.vel[1]) * 0.4; }
        const still = q.P[2] <= gz + 0.01 && Math.hypot(...q.vel) < 6;
        if ((still && q.t > 0.9) || q.t > 2.4 || q.P[2] < FLOORZ + 0.1 && platform && q.t > 1.2) liftBack(q);
        return null;
      }
      if (q.mode === 'lift') {
        q.t += h / q.dur;
        if (q.t >= 1) { q.mode = q.toBay !== undefined ? 'parked' : 'slot'; q.t = 0; if (q.mode === 'slot') { q.v = 0; q.k = laneAt(q.ln, q.s).k; } return 'landed'; }
      }
      return null;
    }
    function liftBack(q) {
      q.mode = 'lift'; q.t = 0; q.dur = 0.75; q.from = { P: q.P.slice(), B: q.B.map(v => v.slice()) }; q.toBay = undefined;
      q.s = (q.sOff !== undefined ? q.sOff : q.s) - 14; q.nerve = 0.9;
    }
    const poseOf = q => {
      if (q.mode === 'slot') { const p = laneAt(q.ln, q.s), F0 = frameAt(p.k); let F = F0; if (q.slideT && simT - q.slideT < 0.12) { const an = 0.28 * Math.sin(simT * 38) * (Math.sign(P.k[p.k]) || 1); F = { T: rot(F0.T, F0.U, an), N: rot(F0.N, F0.U, an), U: F0.U }; } const hop = Math.max(0, 1 - (simT - q.hop) / 0.4); return { P: [p.x + F.U[0] * hop * 5 * Math.sin(hop * Math.PI), p.y + F.U[1] * hop * 5 * Math.sin(hop * Math.PI), p.z + F.U[2] * hop * 5 * Math.sin(hop * Math.PI)], B: [F.T, F.N, F.U] }; }
      if (q.mode === 'air' || q.mode === 'rest') return { P: q.P, B: q.B };
      if (q.mode === 'lift') {
        let to;
        if (q.toBay !== undefined) { const b = bays[q.toBay]; to = bayPose(b); }
        else { const p = laneAt(q.ln, q.s), F = frameAt(p.k); to = { P: [p.x, p.y, p.z], B: [F.T, F.N, F.U] }; }
        const u = sstep(q.t), a = Math.sin(q.t * Math.PI) * 26;
        const Pp = [0, 1, 2].map(k => q.from.P[k] + (to.P[k] - q.from.P[k]) * u + (k === 2 ? a : 0));
        const B = ortho([0, 1, 2].map(r => [0, 1, 2].map(k => q.from.B[r][k] + (to.B[r][k] - q.from.B[r][k]) * u)).map(v => (Math.hypot(...v) < 0.2 ? [0, 0, 1] : v)));
        return { P: Pp, B };
      }
      return null;
    };
    const bayPose = b => ({ P: [b.x, b.y, b.z], B: [[Math.cos(b.yaw), Math.sin(b.yaw), 0], [-Math.sin(b.yaw), Math.cos(b.yaw), 0], [0, 0, 1]] });
    // the track record and the guests: from the roll
    const { recordCar, record, GHOST, MARSHAL } = RS;

    // ---- traits ----
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);
    let legCfg = null;
    if (leg) {
      const LR = leg.R;
      if (leg.id === 0) {
        legCfg = {
          flood: LR.pick(['Sodium Gold', 'Arc Cyan', 'Monaco Rose']),
          sky: LR.pick(['Stadium Mist', 'Midnight Rain', 'Starlight Paddock']),
          markers: LR.pick(['Neon Kerbs', 'Paddock Lamps', 'Light Trails']),
        };
        c.trait('Floodlights', legCfg.flood);
        c.trait('Night Sky', legCfg.sky);
        c.trait('Track Markers', legCfg.markers);
      } else if (leg.id === 1) {
        legCfg = {
          finish: LR.pick(['Brushed Titanium', 'Mirror Chrome', 'Gilded Titanium']),
          stage: LR.pick(['Spotlight Rig', 'Podium Pedestal', 'Turntable Ring']),
          sheen: LR.pick(['Gold Sparks', 'Razor Sheen', 'Forge Flurry']),
        };
        c.trait('Alloy Finish', legCfg.finish);
        c.trait('Vault Stage', legCfg.stage);
        c.trait('Sheen & Sparks', legCfg.sheen);
      } else {
        legCfg = {
          map: LR.pick(['Ironbow', 'Arctic FLIR', 'Plasma Forge']),
          hud: LR.pick(['Target Lock', 'Isotherm Grid', 'Wind Tunnel']),
          feed: LR.pick(['Clean FLIR', 'Scan Sweep', 'Hot Exhaust']),
        };
        c.trait('Thermal Map', legCfg.map);
        c.trait('HUD Mode', legCfg.hud);
        c.trait('Sensor Feed', legCfg.feed);
      }
    }

    // ---- the light over the finished picture ----
    const PM = new Uint16Array(G * G * 3), PA = new Uint8Array(G * G * 3);
    {
      const PL = { 'Morning Sun': { A: 0.74, sh: [92, 88, 140], key: [255, 236, 204], g: 0.1 }, 'Rainy Afternoon': { A: 0.76, sh: [70, 84, 116], key: [200, 214, 236], g: 0.05 }, 'Lamp-Lit Evening': { A: 0.6, sh: [60, 48, 84], key: [255, 212, 160], g: 0.16 }, 'Winter Noon': { A: 0.8, sh: [96, 110, 150], key: [236, 244, 255], g: 0.08 }, 'After Dark': { A: 0.46, sh: [22, 28, 64], key: [150, 176, 255], g: 0.06 } }[lightName];
      const ss = (e0, e1, v) => { const q = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return q * q * (3 - 2 * q); };
      let cx0 = 100, cy0 = 60, rx = 120, ry = 90;
      if (LAMP) { const q = proj(LAMP.x * 0.55, LAMP.y + 70, 0); cx0 = q[0]; cy0 = q[1]; rx = 95; ry = 70; }
      else if (WIN2) { const q = proj(WIN2.x * 0.7, YW + 80, 0); cx0 = q[0]; cy0 = q[1] - 10; rx = 150; ry = 120; }
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const dx = (x - cx0) / rx, dy = (y - cy0) / ry, k = (LT.night ? 0.38 : 1) / (1 + (dx * dx + dy * dy) * 2.2);
        const rr = Math.hypot(x - 100, y - 104) / 136, vg = 1 - 0.3 * ss(0.5, 1.1, rr);
        const L = Math.max(0, Math.min(1, (PL.A + (1 - PL.A) * k) * vg)), i3 = (y * G + x) * 3;
        for (let c2 = 0; c2 < 3; c2++) { PM[i3 + c2] = Math.round((PL.sh[c2] + (255 - PL.sh[c2]) * L) + 1); PA[i3 + c2] = Math.round(PL.key[c2] * k * k * PL.g); }
      }
      // a soft halo round the lit shade
      if (LAMP) { const q = proj(LAMP.x, LAMP.y, LAMP.z0 + LAMP.h - 5); for (let y = Math.max(0, (q[1] - 22) | 0); y < Math.min(G, q[1] + 22); y++) for (let x = Math.max(0, (q[0] - 22) | 0); x < Math.min(G, q[0] + 22); x++) { const d2 = ((x - q[0]) ** 2 + (y - q[1]) ** 2) / 90, e = Math.exp(-d2), i3 = (y * G + x) * 3; for (let c2 = 0; c2 < 3; c2++) PA[i3 + c2] = Math.min(255, PA[i3 + c2] + Math.round(PL.key[c2] * 0.42 * e)); } }
    }
    const SC_LIT = new Uint32Array(G * G);
    for (let i = 0, i3 = 0; i < G * G; i++, i3 += 3) {
      const v = SC[i]; let r = ((v & 255) * PM[i3] >> 8) + PA[i3], g2 = (((v >> 8) & 255) * PM[i3 + 1] >> 8) + PA[i3 + 1], b2 = (((v >> 16) & 255) * PM[i3 + 2] >> 8) + PA[i3 + 2];
      SC_LIT[i] = (0xff000000 | ((b2 > 255 ? 255 : b2) << 16) | ((g2 > 255 ? 255 : g2) << 8) | (r > 255 ? 255 : r)) >>> 0;
    }
    const postLight = () => {
      for (let i = 0, i3 = 0; i < G * G; i++, i3 += 3) {
        const v = FB[i];
        if (v === SC[i]) { if (!LEG) FB[i] = SC_LIT[i]; continue; }
        let r = ((v & 255) * PM[i3] >> 8) + PA[i3], g2 = (((v >> 8) & 255) * PM[i3 + 1] >> 8) + PA[i3 + 1], b2 = (((v >> 16) & 255) * PM[i3 + 2] >> 8) + PA[i3 + 2];
        FB[i] = (0xff000000 | ((b2 > 255 ? 255 : b2) << 16) | ((g2 > 255 ? 255 : g2) << 8) | (r > 255 ? 255 : r)) >>> 0;
      }
    };
    // a second stream from the hash for things added later, so the layouts stay as they were
    let st2 = 0x2545f491; for (let i = 65; i >= 2; i--) { st2 ^= c.hash.charCodeAt(i); st2 = Math.imul(st2, 0x01000193) >>> 0; }
    const R2 = () => { st2 = (Math.imul(st2, 1103515245) + 12345) >>> 0; let x = st2 ^ (st2 >>> 15); x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; return (x >>> 0) / 4294967296; };
    // ---- the hero: the box's rarest car (the Rarest Car) close in front of you and drawn big on a low display stand, the set's
    // name (On the Lid, from the roll) and the Grade lettered on the stand's front ----
    const nearCv = document.createElement('canvas'); nearCv.width = nearCv.height = G;
    const heroCv = document.createElement('canvas'); heroCv.width = heroCv.height = G;
    const HERO = (() => {
      const sp = RS.rarest, hm = buildCar(sp, 0.1), tinyF = c.type.face('tiny'), microF = c.type.face('micro'), g = nearCv.getContext('2d');
      const HE = 0.5, hse = Math.sin(HE), hce = Math.cos(HE), LXh = LX * MS, SHXh = SHX * MS, HVh = nrm(LXh, LY - hce, LZ + hse);   // a showroom view, a little lower than the chair's
      const th0 = 0.3, cth0 = Math.cos(th0), sth0 = Math.sin(th0);
      const D = hm.L / 2 * sth0 + hm.W / 2 * cth0 + 1.4;   // the stand's half depth: the car's footprint and a margin
      // the name on one line, or (round 3, a narrower stand that fits beside a big track) broken over two
      const LW = RS.LID.split(' '); let L2 = null;
      for (let i = 1; i < LW.length; i++) { const l = [LW.slice(0, i).join(' '), LW.slice(i).join(' ')]; if (!L2 || Math.max(...l.map(t => tinyF.width(t))) < Math.max(...L2.map(t => tinyF.width(t)))) L2 = l; }
      const dims = (KH, two) => { const FH = two ? 21 : 15, PW = Math.max(Math.ceil((hm.L * cth0 + hm.W * sth0) * KH) + 8, (two ? Math.max(...two.map(t => tinyF.width(t))) : tinyF.width(RS.LID)) + 8, microF.width(RS.grade) + 16);
        const topH = Math.round(2 * D * hse * KH), carUp = Math.ceil(6 * hce * KH) + Math.round(D * hse * KH); return { KH, PW, topH, carUp, FH, two, ZH: carUp + topH / 2 + FH + 4 }; };
      // round 2: the stand keeps clear of the track (it sat on it on 5 of 16): every spot along the bottom, raised up to 150 px (onto clear floor further back), at three
      // sizes; the one over the least raised geometry (track, pit row, scenery; the wall, and the floor below a table, count too) wins, then the lowest, the biggest, nearest a corner
      const SAT2 = new Int32Array((G + 1) * (G + 1));
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) SAT2[(y + 1) * (G + 1) + x + 1] = (SW[y * G + x] > 0.6 || SW[y * G + x] < -1 ? 1 : 0) + SAT2[y * (G + 1) + x + 1] + SAT2[(y + 1) * (G + 1) + x] - SAT2[y * (G + 1) + x];
      const rectN = (x0, y0, x1, y1) => { x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(G, x1 | 0); y1 = Math.min(G, y1 | 0); return x1 <= x0 || y1 <= y0 ? 0 : SAT2[y1 * (G + 1) + x1] - SAT2[y0 * (G + 1) + x1] - SAT2[y1 * (G + 1) + x0] + SAT2[y0 * (G + 1) + x0]; };
      // round 3: the track itself, flat pieces too (the height test above misses track lying on the floor), as projected on
      // screen with its kerbs and a pixel's margin: the stand must not hide any of the circuit, so every covered track pixel costs a lot
      const TM = new Uint8Array(G * G), SAT3 = new Int32Array((G + 1) * (G + 1)), TW = HWT + 4;
      for (let k = 0; k < NS; k++) { const sh = Math.sin(P.h[k]), ch = Math.cos(P.h[k]), z = CZ[k];
        for (let w = -TW; w <= TW; w += 1.2) { const q = proj(P.x[k] - sh * w, P.y[k] + ch * w, z), ix = q[0] | 0, iy = q[1] | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = ix + dx, yy = iy + dy; if (xx >= 0 && yy >= 0 && xx < G && yy < G) TM[yy * G + xx] = 1; } } }
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) SAT3[(y + 1) * (G + 1) + x + 1] = TM[y * G + x] + SAT3[y * (G + 1) + x + 1] + SAT3[(y + 1) * (G + 1) + x] - SAT3[y * (G + 1) + x];
      const rectT = (x0, y0, x1, y1) => { x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(G, x1 | 0); y1 = Math.min(G, y1 | 0); return x1 <= x0 || y1 <= y0 ? 0 : SAT3[y1 * (G + 1) + x1] - SAT3[y0 * (G + 1) + x1] - SAT3[y1 * (G + 1) + x0] + SAT3[y0 * (G + 1) + x0]; };
      const BQ = bays.map(b => proj(b.x, b.y, b.z)), TQ = TERM ? proj(TERM.x, TERM.y, 0) : null;
      const HY = proj(0, platform ? PLAT.y0 : YW, 0)[1];   // the screen line where the floor (or the table top) meets the back
      // round 4: when the track fills the floor, the stand may stand back at the foot of the wall (its base on the floor, the car
      // against the wallpaper), never over the lamp; the wall behind it is free, only the floor in front of the wall counts above
      const LQ = LAMP ? [proj(LAMP.x, LAMP.y, 0), proj(LAMP.x, LAMP.y, LAMP.h)] : null;
      let spot = null;
      for (const [KH, two] of [[3.2, null], [2.8, null], [2.4, null], [2.0, null], [1.6, null], [2.8, L2], [2.4, L2], [2.0, L2]]) { if (two === undefined) continue; const dm = dims(KH, two);
        for (let rise = 0; rise <= 160; rise += 2) for (let sx = 2; sx <= G - 2 - dm.PW; sx += 2) {
          const fy1 = G - 3 - rise, zx0 = sx - 2, zx1 = sx + dm.PW + 2, zy0 = fy1 - dm.ZH, zy1 = fy1 + 2;
          if (zy0 < 1 || fy1 < HY + 3) continue;   // the stand's base on the floor (or the table), all of it in the frame
          const nn = rectN(zx0, Math.max(zy0, HY + 1), zx1, zy1), nf = rectN(zx0 + 3, zy1, zx1 - 3, zy1 + 12); let n = Math.max(0, nn - 8) * 6 + nn * 0.5 + nf * 3;   // nf: track just in front, whose cars' pennants rise over the lettering
          n += rectT(zx0, zy0 + 4, zx1, zy1) * 40 + rectT(zx0 - 2, zy0, zx1 + 2, zy1 + 2) * 4;
          for (const q of BQ) if (q[1] > zy0 - 8 && q[1] < zy1 + 6 && q[0] > zx0 - 10 && q[0] < zx1 + 10) n += 900;
          if (LQ && zx1 > LQ[0][0] - 14 && zx0 < LQ[0][0] + 14 && zy0 < LQ[0][1] + 2 && zy1 > LQ[1][1] - 10) n += 2000;
          if (TQ && TQ[1] > zy0 && TQ[1] < zy1 + 4 && TQ[0] > zx0 - 4 && TQ[0] < zx1 + 4) n += 200;
          const sc = n + rise * 1.0 + (3.2 - KH) * 50 + (two ? 40 : 0) + Math.min(sx - 2, G - 2 - dm.PW - sx) * 0.08;
          if (!spot || sc < spot.sc) spot = { sc, dm, sx, fy1 };
        }
      }
      const { KH, PW, topH, carUp, FH, two } = spot.dm;
      const side = spot.sx + PW / 2 < G / 2 ? -1 : 1;
      const th = side < 0 ? th0 : Math.PI - th0, cth = Math.cos(th), sth = Math.sin(th);   // nose toward the middle of the room
      const sx0 = spot.sx, fy1 = spot.fy1, fy0 = fy1 - FH, ty0 = fy0 - topH, cxS = sx0 + PW / 2, oy = (ty0 + fy0) / 2;
      const bright = { 'Morning Sun': 1.04, 'Rainy Afternoon': 0.94, 'Lamp-Lit Evening': 0.92, 'Winter Noon': 1.0, 'After Dark': 0.74 }[lightName];
      const lit = (hex, f) => { const q = H3(hex); return '#' + q.map((v, i) => Math.max(0, Math.min(255, Math.round(v * f * bright * LT.tint[i])))).map(v => v.toString(16).padStart(2, '0')).join(''); };
      const Rf = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      const soft = (cx, cy, rx, ry, al) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = (i / rx) ** 2 + (j / ry) ** 2; if (d > 1) continue; g.fillStyle = 'rgba(10,6,20,' + (al * (1 - d)).toFixed(3) + ')'; g.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1); } };
      soft(cxS + SHXh * 3, fy1 - 1, Math.round(PW / 2) + 5, 5, 0.55);
      Rf(sx0 - 1, ty0 - 1, PW + 2, fy1 - ty0 + 2, lit(LIDC[1], 0.45));   // its dark edge
      Rf(sx0, ty0, PW, topH, lit(LIDC[0], 1.12));                          // the top, lit
      Rf(sx0, ty0, PW, 1, lit(LIDC[0], 1.3));
      Rf(sx0, fy0, PW, FH, lit(LIDC[0], 0.86));                            // the front
      Rf(sx0, fy0, PW, 1, lit(LIDC[0], 1.35)); Rf(sx0, fy1 - 1, PW, 1, lit(LIDC[1], 0.7));
      for (let i = 0; i < PW; i += 2) { g.fillStyle = lit(i % 4 ? '#f4f2ec' : '#141418', 1); g.fillRect(sx0 + i, fy0 + 1, 2, 1); }   // a chequered trim
      const ink = lit(LIDC[2], 1.04);
      g.fillStyle = ink; if (two) two.forEach((t, i) => tinyF.draw(g, t, Math.round(cxS), fy0 + 8 + i * 6, { align: 'center' })); else tinyF.draw(g, RS.LID, Math.round(cxS), fy0 + 8, { align: 'center' });
      const gi = Math.max(0, ['Club Racers', 'Fast Company', 'Prize Winners', 'Record Breakers'].indexOf(RS.grade)), gw = microF.width(RS.grade), gx = Math.round(cxS - (gw + 6) / 2);
      const gy = fy0 + FH - 15; Rf(gx - 1, gy + 9, 5, 5, lit(LIDC[1], 0.5)); Rf(gx, gy + 10, 3, 3, TIER[TIERS[gi]][0]);
      g.fillStyle = ink; microF.draw(g, RS.grade, gx + 6, gy + 14);
      // the car, through its own depth buffer, its shadow on the stand, then a dark outline
      const pts = hm.pts, mats = hm.mats, n = pts.length / 6;
      soft(cxS + SHXh * 2, oy + 1, Math.round(PW / 2) - 3, Math.max(3, Math.round(topH / 2) - 2), 0.42);
      const hg = heroCv.getContext('2d'), himg = hg.createImageData(G, G), HB = new Uint32Array(himg.data.buffer), HZ = new Float32Array(G * G).fill(1e9);
      let carL = G, carR = 0, carTop = G, carBot = 0;
      for (let j = 0, k = 0; j < n; j++, k += 6) {
        const u = pts[k], v = pts[k + 1], h = pts[k + 2], x = u * cth - v * sth, y = u * sth + v * cth;
        const ix = (cxS + KH * x) | 0, iy = (oy + KH * (y * hse - h * hce)) | 0, dz = -(y * hce + h * hse);
        if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
        const i = iy * G + ix; if (dz >= HZ[i]) continue;
        const mt = mats[j]; let col;
        if (mt === MAT.HEAD) col = lightName === 'Lamp-Lit Evening' || LT.night ? 0xffc8f8ff : 0xffb0e0f0;
        else if (mt === MAT.TAIL) col = 0xff3020d8;
        else if (mt === MAT.JET) col = 0xff60e0ff;
        else {
          const nu = pts[k + 3], nv = pts[k + 4], nh = pts[k + 5], nx = nu * cth - nv * sth, ny = nu * sth + nv * cth, nl = Math.hypot(nx, ny, nh) || 1;
          const d = (nx * LXh + ny * LY + nh * LZ) / nl, l = (LT.amb + LT.dif * Math.max(0, d)) * 1.08 * (LT.night ? 1.25 : 1);
          let idx = l < 0.5 ? 0 : l < 0.7 ? 1 : l < 0.92 ? 2 : l < 1.12 ? 3 : 4;
          if (mt !== MAT.TYRE && mt !== MAT.TRIM && mt !== MAT.CHASSIS && (nx * HVh[0] + ny * HVh[1] + nh * HVh[2]) / nl > (mt === MAT.GLASS || sp.tier === 3 ? 0.9 : 0.955)) idx = 5;
          col = hm.RMP[mt][idx];
        }
        HB[i] = col; HZ[i] = dz;
        if (ix < carL) carL = ix; if (ix > carR) carR = ix; if (iy < carTop) carTop = iy; if (iy > carBot) carBot = iy;
      }
      for (let iy = Math.max(1, carTop - 1); iy <= Math.min(G - 2, carBot + 1); iy++) for (let ix = Math.max(1, carL - 1); ix <= Math.min(G - 2, carR + 1); ix++) {
        const i = iy * G + ix; if (HZ[i] < 1e9) continue;
        if (HZ[i - 1] < 1e8 || HZ[i + 1] < 1e8 || HZ[i - G] < 1e8 || HZ[i + G] < 1e8) { HB[i] = hm.outline; HZ[i] = 1e8 + 1; }
      }
      hg.putImageData(himg, 0, 0);
      return { sp, side, car: [carL, carTop, carR, carBot], box: [sx0 - 2, Math.min(carTop, ty0) - 2, sx0 + PW + 2, fy1 + 1], hop: -9 };
    })();

    // ---- Legendary transformative renderer (Night Grand Prix / Titanium Cup Vault / Thermal Telemetry) ----
    const LEG = leg ? (() => {
      const LR = leg.R;
      const BY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      const safePK = (r, g, b) => {
        r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
        g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
        b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
        if (r === 26 && g === 254 && b === 73) g = 252;
        return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      };
      const addPx = (buf, i, ar, ag, ab) => {
        const v = buf[i];
        buf[i] = safePK((v & 255) + ar, ((v >> 8) & 255) + ag, ((v >> 16) & 255) + ab);
      };
      const blendPx = (buf, i, tr, tg, tb, f) => {
        const v = buf[i], r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        buf[i] = safePK(r + (tr - r) * f, g + (tg - g) * f, b + (tb - b) * f);
      };
      const makeRamp = (hexes) => {
        const cs = hexes.map(H3), lut = new Uint32Array(256), rA = new Uint8Array(256), gA = new Uint8Array(256), bA = new Uint8Array(256), segs = cs.length - 1;
        for (let i = 0; i < 256; i++) {
          const u = (i / 255) * segs, k = Math.min(segs - 1, Math.floor(u)), f = u - k, c0 = cs[k], c1 = cs[k + 1];
          let r = Math.round(c0[0] + (c1[0] - c0[0]) * f), g = Math.round(c0[1] + (c1[1] - c0[1]) * f), b = Math.round(c0[2] + (c1[2] - c0[2]) * f);
          if (r === 26 && g === 254 && b === 73) g = 252;
          rA[i] = r; gA[i] = g; bA[i] = b; lut[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
        }
        return { lut, r: rA, g: gA, b: bA };
      };
      const qStep = (v, x, y, steps) => {
        const s = (v < 0 ? 0 : v > 255 ? 255 : v) / 255 * steps, i0 = Math.floor(s);
        const q = Math.min(steps, i0 + ((s - i0) > (BY4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0));
        return Math.min(255, Math.round(q / steps * 255));
      };
      // Build LC (post-lit static background) once + LAMP_PX mask so postLight skips static pixels when LEG!
      const LAMP_PX = new Uint8Array(G * G);
      if (LAMP) for (const p of LAMP.px) LAMP_PX[p[0]] = 1;
      const floorAt = (px, py) => { const a = MS * (px + 0.5 - 100) / FOC, b = -(py + 0.5 - CYS) / FOC, dy = -ce - b * se, dz = -se + b * ce; if (dz > -1e-4) return null; const t = -CAMZ / dz, y = CAMY + dy * t; return y < YW ? null : [a * t, y]; };
      const LC = new Uint32Array(G * G);
      for (let i = 0, i3 = 0; i < G * G; i++, i3 += 3) {
        const v = SC[i];
        const r = ((v & 255) * PM[i3] >> 8) + PA[i3];
        const g2 = (((v >> 8) & 255) * PM[i3 + 1] >> 8) + PA[i3 + 1];
        const b2 = (((v >> 16) & 255) * PM[i3 + 2] >> 8) + PA[i3 + 2];
        LC[i] = (0xff000000 | ((b2 > 255 ? 255 : b2) << 16) | ((g2 > 255 ? 255 : g2) << 8) | (r > 255 ? 255 : r)) >>> 0;
      }
      // Track pixel mask (1=road, 2=kerb/edge, 3=slot rail) & depth-edge mask
      const TRK = new Uint8Array(G * G), EDGE = new Uint8Array(G * G);
      for (let k = 0; k < NS; k++) {
        const x = P.x[k], y = P.y[k], z = CZ[k];
        for (let w = -HWT - 1; w <= HWT + 1; w += 1.0) {
          const q = proj(x + NX[k] * w, y + NY[k] * w, z + NZ[k] * w), ix = q[0] | 0, iy = q[1] | 0;
          if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
          const i = iy * G + ix;
          if (Math.abs(q[2] - SZ[i]) > 14) continue;
          const aw = Math.abs(w);
          const tag = aw > HWT - 1.6 ? 2 : (Math.abs(aw - LANE) < 1.3 ? 3 : 1);
          if (tag > TRK[i]) TRK[i] = tag;
        }
      }
      for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) {
        const i = y * G + x, dz = Math.max(Math.abs(SZ[i] - SZ[i - 1]), Math.abs(SZ[i] - SZ[i + 1]), Math.abs(SZ[i] - SZ[i - G]), Math.abs(SZ[i] - SZ[i + G]));
        const dw = Math.max(Math.abs(SW[i] - SW[i - 1]), Math.abs(SW[i] - SW[i - G]));
        if (dz > 7 || dw > 2.2) EDGE[i] = 1;
      }
      const heroTop = (HERO.box[1] + HERO.box[3]) * 0.5 < G * 0.5;
      const heroRight = (HERO.box[0] + HERO.box[2]) * 0.5 > G * 0.5;
      let hDx = 0, hDy = 0;
      if (leg.id === 1 && legCfg.stage === 'Podium Pedestal') {
        if (HERO.box[0] < 7) hDx = 7 - HERO.box[0];
        else if (HERO.box[2] > G - 7) hDx = (G - 7) - HERO.box[2];
        if (HERO.box[1] < 7) hDy = 7 - HERO.box[1];
        else if (HERO.box[3] > G - 7) hDy = (G - 7) - HERO.box[3];
      } else if (leg.id === 1) {
        if (HERO.box[0] < 5) hDx = 5 - HERO.box[0];
        else if (HERO.box[2] > G - 5) hDx = (G - 5) - HERO.box[2];
        if (HERO.box[1] < 5) hDy = 5 - HERO.box[1];
        else if (HERO.box[3] > G - 5) hDy = (G - 5) - HERO.box[3];
      } else if (leg.id === 2 && heroRight && HERO.box[2] > G - 10) {
        hDx = (G - 10) - HERO.box[2];
      }
      const LEG_BG = new Uint32Array(G * G);
      const HEAT_BG = leg.id === 2 ? new Uint8Array(G * G) : null;
      const pings = [];
      const tinyF = c.type.face('tiny'), microF = c.type.face('micro'), bytF = c.type.face('bytesized');
      const paintLegStand = (edgeCol, topCol, topHi, frontCol, trimA, trimB, inkCol, badgeCol) => {
        const g2 = nearCv.getContext('2d');
        g2.clearRect(0, 0, G, G);
        const { sx0, ty0, fy0, fy1, PW, topH, FH, two, cxS } = HERO;
        const Rf = (x, y, w, h, col) => { g2.fillStyle = col; g2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
        Rf(sx0 - 1, ty0 - 1, PW + 2, fy1 - ty0 + 2, edgeCol);
        Rf(sx0, ty0, PW, topH, topCol);
        Rf(sx0, ty0, PW, 1, topHi);
        Rf(sx0, fy0, PW, FH, frontCol);
        Rf(sx0, fy0, PW, 1, topHi);
        Rf(sx0, fy1 - 1, PW, 1, edgeCol);
        for (let i = 0; i < PW; i += 2) { g2.fillStyle = i % 4 ? trimA : trimB; g2.fillRect(sx0 + i, fy0 + 1, 2, 1); }
        g2.fillStyle = inkCol;
        if (two) two.forEach((t2, i) => tinyF.draw(g2, t2, Math.round(cxS), fy0 + 8 + i * 6, { align: 'center' }));
        else tinyF.draw(g2, RS.LID, Math.round(cxS), fy0 + 8, { align: 'center' });
        const gw = microF.width(RS.grade), gx = Math.round(cxS - (gw + 6) / 2), gy = fy0 + FH - 15;
        Rf(gx - 1, gy + 9, 5, 5, edgeCol); Rf(gx, gy + 10, 3, 3, badgeCol);
        g2.fillStyle = inkCol; microF.draw(g2, RS.grade, gx + 6, gy + 14);
      };

      // ---- 0: NIGHT GRAND PRIX ----
      if (leg.id === 0) {
        const theme = {
          'Sodium Gold': {
            amb: makeRamp(['#0a0d22', '#161e42', '#263464', '#3d528c', '#5c76b2']),
            acc: [255, 206, 98], accHex: '#ffd068', accHi: '#fff4c4', accDim: '#9e5d1c',
            tail: [255, 58, 76], tailHex: '#ff3c50', head: [255, 240, 198],
          },
          'Arc Cyan': {
            amb: makeRamp(['#0c0a24', '#181844', '#282c66', '#3d448c', '#5c66b2']),
            acc: [92, 224, 255], accHex: '#66e2ff', accHi: '#d4f8ff', accDim: '#1c6c94',
            tail: [255, 68, 138], tailHex: '#ff488c', head: [216, 248, 255],
          },
          'Monaco Rose': {
            amb: makeRamp(['#0e0a20', '#1e163e', '#32245e', '#4c3882', '#6e56a8']),
            acc: [250, 120, 174], accHex: '#fa7cb0', accHi: '#ffd8e4', accDim: '#9c2c6c',
            tail: [255, 188, 68], tailHex: '#ffbe48', head: [255, 232, 220],
          },
        }[legCfg.flood];
        // Pick 6–8 3D floodlight stanchion spots along track bends/straights
        const lamps = [];
        const nLamps = 7;
        for (let m = 0; m < nLamps; m++) {
          const k = Math.floor((m + 0.5) * NS / nLamps) % NS;
          const sd = (m % 2 === 0 ? 1 : -1);
          const wx = P.x[k] + NX[k] * sd * (HWT + 3.2), wy = P.y[k] + NY[k] * sd * (HWT + 3.2), wz = CZ[k];
          const bq = proj(wx, wy, wz), tq = proj(wx, wy, wz + 16);
          if (bq[0] > 8 && bq[0] < G - 8 && bq[1] > 16 && bq[1] < G - 8) lamps.push({ bx: bq[0], by: bq[1], tx: tq[0], ty: tq[1], z: bq[2], k, ph: LR() * TAU });
        }
        // Kerb beacon points along the track perimeter
        const beacons = [];
        for (let k = 0; k < NS; k += Math.max(8, Math.floor(NS / 52))) {
          for (const sd of [-1, 1]) {
            const q = proj(P.x[k] + NX[k] * sd * (HWT - 0.6), P.y[k] + NY[k] * sd * (HWT - 0.6), CZ[k] + 0.3);
            if (q[0] >= 2 && q[0] < G - 2 && q[1] >= 2 && q[1] < G - 2) beacons.push({ x: q[0] | 0, y: q[1] | 0, z: q[2], k, sd });
          }
        }
        // Starlight / rain / flash spots
        const stars = [];
        for (let i = 0; i < 38; i++) stars.push({ x: LR.int(3, G - 4), y: LR.int(2, 46), ph: LR() * TAU, sp: 1.5 + LR() * 3.5, big: LR() < 0.28 });
        const flashes = [];
        for (let i = 0; i < 16; i++) {
          const k = LR.int(0, NS - 1), sd = LR.bool() ? 1 : -1, dist = HWT + 8 + LR() * 20;
          const q = proj(P.x[k] + NX[k] * sd * dist, P.y[k] + NY[k] * sd * dist, 3 + LR() * 8);
          if (q[0] > 6 && q[0] < G - 6 && q[1] > 6 && q[1] < G - 6) flashes.push({ x: q[0] | 0, y: q[1] | 0, t0: LR() * 4, period: 1.6 + LR() * 2.6 });
        }
        const rainSeeds = [];
        for (let i = 0; i < 55; i++) rainSeeds.push({ x: LR() * G, y: LR() * G, sp: 100 + LR() * 70, len: LR.int(4, 8) });
        const motes = [];
        for (let i = 0; i < 24; i++) motes.push({ x: LR() * G, y: LR() * G, vx: (LR() - 0.5) * 8, vy: -4 - LR() * 8, ph: LR() * TAU });

        // Precompute static midnight background LEG_BG
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x, v = LC[i], r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
          const Y0 = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
          const trk = TRK[i];
          let r, g, b;
          if (trk === 2) {
            // Kerbs glow crisply under floodlights
            const qi = qStep(Math.min(255, Y0 * 0.8 + 45), x, y, 12);
            r = (theme.amb.r[qi] * 0.5 + theme.acc[0] * 0.45 + r0 * 0.25);
            g = (theme.amb.g[qi] * 0.5 + theme.acc[1] * 0.45 + g0 * 0.25);
            b = (theme.amb.b[qi] * 0.5 + theme.acc[2] * 0.45 + b0 * 0.25);
          } else if (trk === 3) {
            // Electrified slot rail catches stadium glint
            r = theme.amb.r[165] * 0.65 + theme.acc[0] * 0.35;
            g = theme.amb.g[165] * 0.65 + theme.acc[1] * 0.35;
            b = theme.amb.b[165] * 0.65 + theme.acc[2] * 0.35;
          } else if (trk === 1) {
            // Dark wet midnight tarmac
            const qi = qStep(Math.min(255, Y0 * 0.55 + 16), x, y, 14);
            r = theme.amb.r[qi] * 0.85 + r0 * 0.14;
            g = theme.amb.g[qi] * 0.85 + g0 * 0.14;
            b = theme.amb.b[qi] * 0.85 + b0 * 0.14;
          } else {
            // Deep midnight room rest space (dark, tinted blue-violet, subtle surface hint)
            const wallDim = SW[i] > 1.5 ? 0.52 : 0.44;
            const qi = qStep(Math.min(255, Y0 * wallDim + 6), x, y, 14);
            r = theme.amb.r[qi] * 0.88 + r0 * 0.08;
            g = theme.amb.g[qi] * 0.88 + g0 * 0.08;
            b = theme.amb.b[qi] * 0.88 + b0 * 0.10;
          }
          // Bake subtle floodlight pools around each trackside stanchion
          let pool = 0;
          for (let li = 0; li < lamps.length; li++) {
            const L = lamps[li], dx = (x - L.bx) / 26, dy = (y - L.by) / 18, d2 = dx * dx + dy * dy;
            if (d2 < 1) pool = Math.max(pool, (1 - d2) * (1 - d2));
          }
          if (pool > 0.02) {
            const ps = qStep(pool * 255, x, y, 6) / 255 * (trk ? 0.52 : 0.28);
            r += theme.acc[0] * ps; g += theme.acc[1] * ps; b += theme.acc[2] * ps;
          }
          if (EDGE[i] && trk) { r += theme.acc[0] * 0.14; g += theme.acc[1] * 0.14; b += theme.acc[2] * 0.14; }
          LEG_BG[i] = safePK(r, g, b);
        }
        // Style nearCv (crisp midnight illuminated paddock stand) & heroCv (stadium-lit hero car)
        {
          paintLegStand(theme.accHex, '#182246', theme.accHi, '#101634', theme.accHi, '#121836', theme.accHi, theme.tailHex);
          const hg = heroCv.getContext('2d'), him = hg.getImageData(0, 0, G, G), hd = him.data;
          for (let i = 0; i < hd.length; i += 4) {
            if (!hd[i + 3]) continue;
            const r0 = hd[i], g0 = hd[i + 1], b0 = hd[i + 2], Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
            const sp = Y > 175 ? 0.25 : 0;
            hd[i] = Math.min(255, Math.round(r0 * 0.92 + theme.acc[0] * sp + 8));
            hd[i + 1] = Math.min(255, Math.round(g0 * 0.92 + theme.acc[1] * sp + 10));
            hd[i + 2] = Math.min(255, Math.round(b0 * 0.95 + theme.acc[2] * sp + 22));
          }
          hg.putImageData(him, 0, 0);
        }
        return {
          hDx, hDy, pings,
          penCol: [theme.accHex, theme.accHi],
          towerCol: [theme.accHex, theme.accHi, theme.tailHex],
          transformFB(t, shown) {
            // Fast per-frame midnight transform: static pixels copy LEG_BG, moving pixels get stadium-lit night car grading
            for (let i = 0; i < G * G; i++) {
              const v = FB[i];
              if (v === SC[i] && (!LAMP || !LAMP_PX[i])) { FB[i] = LEG_BG[i]; continue; }
              if (v === LC[i]) { FB[i] = LEG_BG[i]; continue; }
              const r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
              if (FID[i] > 0 && FID[i] < 255) {
                // Vivid stadium-lit racing cars pop against midnight asphalt
                const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8, sp = Y > 180 ? 0.3 : 0.06;
                FB[i] = safePK(r0 * 0.96 + theme.acc[0] * sp + 6, g0 * 0.96 + theme.acc[1] * sp + 8, b0 * 1.0 + theme.acc[2] * sp + 18);
              } else if (FID[i] === 255) {
                FB[i] = safePK(10, 12, 30);
              } else if (v === SC[i] && LAMP) {
                // Room lamp shade re-tinted to stadium floodlight glow with pleats preserved
                const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8, f = (Y / 255) * 0.9;
                FB[i] = safePK(theme.acc[0] * f + 24, theme.acc[1] * f + 24, theme.acc[2] * f + 32);
              } else {
                // Car cast shadows / sparks
                const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
                if (Y > 195 && v !== SC[i]) FB[i] = safePK(r0 * 0.7 + theme.acc[0] * 0.5, g0 * 0.7 + theme.acc[1] * 0.5, b0 * 0.7 + theme.acc[2] * 0.5);
                else { const lv = LEG_BG[i]; FB[i] = safePK((lv & 255) * 0.55, ((lv >> 8) & 255) * 0.55, ((lv >> 16) & 255) * 0.62); }
              }
            }
            // Volumetric 3D headlight cones & glowing tail-light ribbons for both racing cars
            const trailLen = legCfg.markers === 'Light Trails' ? 44 : 24;
            const boost = (human.active && c.input.down) ? 1.35 : 1.0;
            const msFoc = MS * FOC, hR = theme.head[0], hG = theme.head[1], hB = theme.head[2];
            const tailScale = legCfg.markers === 'Light Trails' ? 0.92 : 0.68;
            for (const s of shown) {
              if (!s.q || s.q.mode !== 'slot') continue;
              const { P: Pp, B } = s.pose, [T, N] = B;
              const headReach = 44 * (s.ri === 0 ? boost : 1), invHR = 1 / headReach;
              const p0 = Pp[0], p1 = Pp[1], p2 = Pp[2] + 0.4;
              const t0 = T[0], t1 = T[1], t2 = T[2], n0 = N[0], n1 = N[1], n2 = N[2];
              for (let d = 5; d < headReach; d += 1.4) {
                const spread = d * 0.27, invSp = 1 / (spread + 0.6), dFade = (1 - d * invHR) * 0.58;
                const bx = p0 + t0 * d, by = p1 + t1 * d - CAMY, bz = p2 + t2 * d - CAMZ;
                for (let w = -spread; w <= spread; w += 1.0) {
                  const dy = by + n1 * w, dz = bz + n2 * w;
                  const invZ = 1 / (-dy * ce - dz * se);
                  const ix = (100 + msFoc * (bx + n0 * w) * invZ) | 0;
                  const iy = (CYS - FOC * (-dy * se + dz * ce) * invZ) | 0;
                  if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
                  const idx = iy * G + ix; if (FID[idx]) continue;
                  const f = dFade * (1 - (w < 0 ? -w : w) * invSp);
                  addPx(FB, idx, hR * f, hG * f, hB * f);
                }
              }
              // Tail-light dual ribbons along actual 3D lane behind the car
              const tailC = s.ri === 0 ? theme.tail : theme.acc;
              const tr = tailC[0], tg = tailC[1], tb = tailC[2], invTL = 1 / trailLen;
              for (let d = 5; d < trailLen; d += 1.1) {
                const p = laneAt(s.q.ln, s.q.s - d), FN = frameAt(p.k).N;
                const fade = Math.pow(1 - d * invTL, 1.4) * tailScale;
                const fr = tr * fade, fg = tg * fade, fb = tb * fade;
                const p1y = p.y - CAMY, p1z = p.z + 1.2 - CAMZ, fn0 = FN[0], fn1 = FN[1], fn2 = FN[2];
                for (let si = 0; si < 2; si++) {
                  const sd = si ? 2.2 : -2.2;
                  const dy = p1y + fn1 * sd, dz = p1z + fn2 * sd;
                  const Z = -dy * ce - dz * se, invZ = 1 / Z;
                  const ix = (100 + msFoc * (p.x + fn0 * sd) * invZ) | 0;
                  const iy = (CYS - FOC * (-dy * se + dz * ce) * invZ) | 0;
                  if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
                  const idx = iy * G + ix; if (FID[idx] || Z > FZ[idx] + 4) continue;
                  addPx(FB, idx, fr, fg, fb);
                }
              }
            }
            // Stadium Mist diagonal overhead floodlight shafts (tight beam spans only!)
            if (legCfg.sky === 'Stadium Mist') {
              const sw1 = Math.sin(t * 0.6) * 0.08, sw2 = Math.cos(t * 0.5) * 0.08;
              const s1 = 0.58 + sw1, s2 = 0.58 + sw2;
              const ar = theme.acc[0] * 0.18, ag = theme.acc[1] * 0.18, ab = theme.acc[2] * 0.18;
              for (let y = 0; y < 145; y++) {
                const bw = 14 + y * 0.18, invBw = 1 / bw, yFade = 1 - y / 155, row = y * G, bRow = (y & 3) * 4;
                const c1 = 10 + y * s1, c2 = G - 10 - y * s2;
                const x1a = Math.max(0, Math.floor(c1 - bw)), x1b = Math.min(G - 1, Math.ceil(c1 + bw));
                const x2a = Math.max(0, Math.floor(c2 - bw)), x2b = Math.min(G - 1, Math.ceil(c2 + bw));
                if (x1b < x2a || x2b < x1a) {
                  for (let x = x1a; x <= x1b; x++) {
                    const d1 = Math.abs(x - c1) * invBw;
                    if (d1 >= 1) continue;
                    const m = (1 - d1) * yFade;
                    if (m > 0.08 && ((BY4[bRow + (x & 3)] + 0.5) * (1 / 16)) < m * 0.7) addPx(FB, row + x, ar, ag, ab);
                  }
                  for (let x = x2a; x <= x2b; x++) {
                    const d2 = Math.abs(x - c2) * invBw;
                    if (d2 >= 1) continue;
                    const m = (1 - d2) * yFade;
                    if (m > 0.08 && ((BY4[bRow + (x & 3)] + 0.5) * (1 / 16)) < m * 0.7) addPx(FB, row + x, ar, ag, ab);
                  }
                } else {
                  const xa = x1a < x2a ? x1a : x2a, xb = x1b > x2b ? x1b : x2b;
                  for (let x = xa; x <= xb; x++) {
                    const d1 = Math.abs(x - c1) * invBw, d2 = Math.abs(x - c2) * invBw;
                    if (d1 >= 1 && d2 >= 1) continue;
                    const m1 = d1 < 1 ? (1 - d1) * yFade : 0, m2 = d2 < 1 ? (1 - d2) * yFade : 0;
                    const m = m1 > m2 ? m1 : m2;
                    if (m > 0.08 && ((BY4[bRow + (x & 3)] + 0.5) * (1 / 16)) < m * 0.7) addPx(FB, row + x, ar, ag, ab);
                  }
                }
              }
            }
            // Midnight Rain wet-tarmac specular glints
            if (legCfg.sky === 'Midnight Rain') {
              const ph = Math.floor(t * 14);
              for (let k = 0; k < beacons.length; k++) {
                const b = beacons[k];
                if (((k * 17 + ph) % 11) === 0) addPx(FB, b.y * G + b.x, theme.acc[0] * 0.5, theme.acc[1] * 0.5, theme.acc[2] * 0.5);
              }
            }
          },
          overlay2D(t) {
            // Starlight Paddock stars & string lanterns
            if (legCfg.sky === 'Starlight Paddock') {
              for (const st of stars) {
                if (SW[st.y * G + st.x] < 0.8 && TRK[st.y * G + st.x]) continue;
                const tw = 0.5 + 0.5 * Math.sin(t * st.sp + st.ph);
                if (tw < 0.35) continue;
                a.fillStyle = tw > 0.8 ? theme.accHi : theme.accHex;
                a.fillRect(st.x, st.y, 1, 1);
                if (st.big && tw > 0.82) { a.fillStyle = theme.accDim; a.fillRect(st.x - 1, st.y, 1, 1); a.fillRect(st.x + 1, st.y, 1, 1); a.fillRect(st.x, st.y - 1, 1, 1); a.fillRect(st.x, st.y + 1, 1, 1); }
              }
              // Warm miniature paddock string lights along top edge
              const ly = heroTop ? G - 5 : 4;
              for (let x = 14; x < G - 14; x += 14) {
                const sag = Math.round(Math.sin((x / G) * Math.PI) * 2) * (heroTop ? -1 : 1);
                a.fillStyle = (Math.floor(x / 14 + t * 2) % 2) ? theme.accHi : theme.accHex;
                a.fillRect(x, ly + sag, 2, 2);
              }
            }
            // Midnight Rain crisp pixel rain streaks
            if (legCfg.sky === 'Midnight Rain') {
              a.fillStyle = theme.accHi;
              for (const rn of rainSeeds) {
                const ry = ((rn.y + t * rn.sp) % (G + 12)) - 6;
                const rx = ((rn.x - t * rn.sp * 0.28) % G + G) % G;
                for (let j = 0; j < rn.len; j++) a.fillRect(Math.round(rx - j * 0.28), Math.round(ry + j), 1, 1);
              }
            }
            // Stadium Mist floating lit motes
            if (legCfg.sky === 'Stadium Mist') {
              for (const m of motes) {
                const mx = ((m.x + t * m.vx) % G + G) % G, my = ((m.y + t * m.vy) % G + G) % G;
                a.fillStyle = Math.sin(t * 3 + m.ph) > 0 ? theme.accHi : theme.accHex;
                a.fillRect(mx | 0, my | 0, 1, 1);
              }
            }
            // Track Markers: Neon Kerbs / Paddock Lamps / Light Trails start bar
            if (legCfg.markers === 'Neon Kerbs') {
              const chase = Math.floor(t * 10);
              for (let idx = 0; idx < beacons.length; idx++) {
                const b = beacons[idx];
                const lit = ((idx + chase) % 4) === 0;
                a.fillStyle = lit ? theme.accHi : theme.accHex;
                a.fillRect(b.x, b.y, lit ? 2 : 1, 1);
              }
            } else if (legCfg.markers === 'Paddock Lamps') {
              for (const L of lamps) {
                // Crisp 3D pole + lantern head
                a.fillStyle = '#38466e';
                const steps = Math.max(4, Math.ceil(Math.hypot(L.tx - L.bx, L.ty - L.by)));
                for (let s = 0; s <= steps; s++) a.fillRect(Math.round(L.bx + (L.tx - L.bx) * s / steps), Math.round(L.by + (L.ty - L.by) * s / steps), 1, 1);
                const lx = Math.round(L.tx), ly = Math.round(L.ty);
                a.fillStyle = theme.accDim; a.fillRect(lx - 2, ly - 1, 5, 3); a.fillRect(lx - 1, ly - 2, 3, 5);
                a.fillStyle = theme.accHex; a.fillRect(lx - 1, ly - 1, 3, 3);
                a.fillStyle = theme.accHi; a.fillRect(lx, ly, 1, 1);
              }
            } else {
              // Light Trails: illuminated start/finish LED gantry pulse
              const k = startK;
              for (let w = -HWT; w <= HWT; w += 2.2) {
                const q = proj(P.x[k] + NX[k] * w, P.y[k] + NY[k] * w, CZ[k] + 0.5);
                a.fillStyle = (Math.floor(t * 6 + w) % 2) ? theme.accHi : theme.tailHex;
                a.fillRect(q[0] | 0, q[1] | 0, 2, 1);
              }
            }
            // Spectator camera flashes around the dark perimeter
            for (const fl of flashes) {
              const cy = ((t + fl.t0) % fl.period);
              if (cy < 0.14) {
                const r = cy < 0.06 ? 3 : 2;
                a.fillStyle = theme.accHex; a.fillRect(fl.x - r, fl.y, r * 2 + 1, 1); a.fillRect(fl.x, fl.y - r, 1, r * 2 + 1);
                a.fillStyle = '#fff8ec'; a.fillRect(fl.x - 1, fl.y - 1, 3, 3);
              }
            }
            // Interactive tap camera flashes
            for (let i = pings.length - 1; i >= 0; i--) {
              const pg = pings[i], age = t - pg.t;
              if (age > 0.65) { pings.splice(i, 1); continue; }
              const rad = Math.round(2 + age * 22);
              a.fillStyle = age < 0.2 ? theme.accHi : theme.accHex;
              for (let k = 0; k < 16; k++) { const ang = k * TAU / 16; a.fillRect(Math.round(pg.x + Math.cos(ang) * rad), Math.round(pg.y + Math.sin(ang) * rad), 1, 1); }
            }
            // Sleek midnight corner brackets & tiny NIGHT GP tag in clear top corner
            a.fillStyle = theme.accHex;
            a.fillRect(2, 2, 5, 1); a.fillRect(2, 2, 1, 5);
            a.fillRect(G - 7, 2, 5, 1); a.fillRect(G - 3, 2, 1, 5);
            a.fillRect(2, G - 3, 5, 1); a.fillRect(2, G - 7, 1, 5);
            a.fillRect(G - 7, G - 3, 5, 1); a.fillRect(G - 3, G - 7, 1, 5);
            const tagY = heroTop ? 9 : 9;
            const tagX = heroTop && !heroRight ? G - 42 : 6;
            a.fillStyle = '#0c1026'; a.fillRect(tagX - 2, tagY - 5, 38, 7);
            a.fillStyle = theme.accHex; bytF.draw(a, 'NIGHT GP', tagX, tagY);
          },
        };
      }

      // ---- 1: TITANIUM CUP VAULT ----
      if (leg.id === 1) {
        const isChrome = legCfg.finish === 'Mirror Chrome';
        const isGilded = legCfg.finish === 'Gilded Titanium';
        const alloy = isChrome ? {
          metal: makeRamp(['#080c18', '#141e36', '#28385c', '#546b96', '#98b0d4', '#d6e4f8', '#f8fbff']),
          gold: makeRamp(['#3a2510', '#86581c', '#d09430', '#f8ca54', '#ffe990', '#fffbe0']),
          darkHex: '#0a0f1f', midHex: '#2c3d62', hiHex: '#e6f0ff', edgeHex: '#f6faff',
          goldHex: '#f8ca54', goldHi: '#fff8d4', goldDim: '#8e5e1c',
          spRGB: [255, 224, 122], hiRGB: [232, 244, 255],
          outPK: safePK(10, 14, 30),
        } : isGilded ? {
          metal: makeRamp(['#0e0e1c', '#1e2034', '#363954', '#5c607e', '#8f94b0', '#c6cbe0', '#eff2fa']),
          gold: makeRamp(['#341c0a', '#7c4412', '#c87e1c', '#f4b434', '#ffdc6c', '#fff6c8']),
          darkHex: '#101020', midHex: '#3c3e58', hiHex: '#ffe278', edgeHex: '#ffec9c',
          goldHex: '#f4b434', goldHi: '#fff6c8', goldDim: '#9a5a18',
          spRGB: [255, 206, 86], hiRGB: [255, 232, 146],
          outPK: safePK(14, 13, 28),
        } : {
          metal: makeRamp(['#0c101c', '#1c2438', '#334058', '#566782', '#8697b2', '#bcc9dc', '#edf3fc']),
          gold: makeRamp(['#38210c', '#7a4a16', '#bf7c24', '#edb23e', '#ffdd74', '#fff6cc']),
          darkHex: '#0d1222', midHex: '#384662', hiHex: '#dce8f8', edgeHex: '#eef5ff',
          goldHex: '#f0b842', goldHi: '#fff4c4', goldDim: '#8a581c',
          spRGB: [255, 214, 102], hiRGB: [224, 238, 255],
          outPK: safePK(12, 16, 30),
        };

        // Precompute metallic chrome horizon reflection curve (256-entry LUT)
        const chromeCurve = new Uint8Array(256);
        for (let i = 0; i < 256; i++) {
          const u = i / 255;
          let v;
          if (isChrome) {
            // Mirror Chrome: deep indigo reflection trough + blinding liquid-mercury horizon peak
            if (u < 0.28) v = 0.05 + u * 0.55;
            else if (u < 0.44) v = 0.20 + (u - 0.28) * 1.4;
            else if (u < 0.56) v = 0.42 - (u - 0.44) * 1.3; // sharp dark horizon trough
            else if (u < 0.78) v = 0.27 + (u - 0.56) * 3.15; // razor specular blast
            else v = 0.96 - Math.abs(u - 0.88) * 0.65 + (u > 0.92 ? (u - 0.92) * 1.2 : 0);
          } else {
            // Brushed Titanium & Gilded Titanium: machined high-contrast satin-metal S-curve + bright upper bevel peak
            const s = u * u * (3 - 2 * u);
            const dip = Math.exp(-((u - 0.46) * (u - 0.46)) / 0.014) * 0.14;
            const peak = Math.exp(-((u - 0.76) * (u - 0.76)) / 0.018) * 0.22;
            v = s * 0.92 - dip + peak + 0.06;
          }
          chromeCurve[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
        }

        // Compute 3D world floor center & span of the circuit so Turntable Ring / Podium Pedestal align to the actual track
        let txMin = 1e9, txMax = -1e9, tyMin = 1e9, tyMax = -1e9;
        for (let k = 0; k < NS; k += 4) {
          if (P.x[k] < txMin) txMin = P.x[k]; if (P.x[k] > txMax) txMax = P.x[k];
          if (P.y[k] < tyMin) tyMin = P.y[k]; if (P.y[k] > tyMax) tyMax = P.y[k];
        }
        const trackCx = (txMin + txMax) * 0.5, trackCy = (tyMin + tyMax) * 0.5;
        const turnR = Math.max(54, Math.min(108, Math.max(txMax - txMin, tyMax - tyMin) * 0.56 + 14));
        const turnRIn = turnR * 0.58;

        // Deterministic horizontal brushed-titanium micro-grain (-1..1)
        const brushGrain = (x, y) => {
          const sx = x >> 2;
          const h1 = ((((sx * 374761393) ^ (y * 668265263)) >>> 0) % 251) / 251;
          const h2 = ((((y * 1274126177) ^ ((x >> 4) * 19349663)) >>> 0) % 199) / 199;
          return (h1 * 0.55 + h2 * 0.45) * 2 - 1;
        };

        // Precompute static machined Titanium Trophy Vault scene into LEG_BG
        const TURN_RING = new Uint8Array(G * G);
        const turnRimPts = [];
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x, v = LC[i], r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
          const Y0 = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
          const trk = TRK[i], bg = brushGrain(x, y);
          // Studio diagonal reflection softbox wave across machined surfaces
          const diag = Math.sin((x * 0.045 + y * 0.032) * 1.6);
          const sheenBand = Math.exp(-Math.pow(((x * 0.68 + y * 0.42) - 118) / 28, 2));
          let pk;
          if (trk === 3) {
            // Electrified gold / mirror-platinum machined slot rails
            const gi = qStep(Math.min(255, 165 + (Y0 >> 2) + bg * 12 + sheenBand * 48), x, y, 12);
            pk = isChrome ? alloy.metal.lut[Math.min(255, gi + 35)] : alloy.gold.lut[gi];
          } else if (trk === 2) {
            // Precision chamfered metallic & gold kerbs (preserves alternating kerb stripes from Y0)
            const hiBand = Y0 > 136;
            if (isGilded) {
              const qi = qStep(hiBand ? 185 + (Y0 - 136) * 0.5 + sheenBand * 30 : 48 + (Y0 >> 2) + bg * 8, x, y, 12);
              pk = hiBand ? alloy.gold.lut[qi] : alloy.metal.lut[qi];
            } else if (isChrome) {
              const qi = qStep(hiBand ? 215 + (Y0 - 136) * 0.3 + sheenBand * 24 : 32 + (Y0 >> 2), x, y, 12);
              pk = hiBand ? alloy.metal.lut[qi] : alloy.metal.lut[qi];
              if (EDGE[i] && hiBand) pk = alloy.gold.lut[215];
            } else {
              const qi = qStep(hiBand ? 198 + (Y0 - 136) * 0.4 + sheenBand * 25 : 74 + (Y0 >> 2), x, y, 12);
              pk = hiBand ? alloy.gold.lut[qi] : alloy.metal.lut[qi];
            }
          } else if (trk === 1) {
            // Brushed titanium / liquid mirror-chrome track deck
            let mVal = chromeCurve[Math.min(255, Math.max(0, Math.round(Y0 * (isChrome ? 1.18 : 0.98) + (isChrome ? 36 : 18))))];
            if (isChrome) {
              mVal = Math.min(255, Math.max(36, mVal + diag * 34 + sheenBand * 58 + bg * 8));
            } else if (isGilded) {
              mVal = Math.min(242, Math.max(28, mVal * 0.8 + 24 + diag * 18 + sheenBand * 38 + bg * 13));
            } else {
              mVal = Math.min(250, Math.max(34, mVal * 0.9 + 24 + diag * 20 + sheenBand * 42 + bg * 14));
            }
            if (EDGE[i]) {
              pk = isGilded ? alloy.gold.lut[qStep(210 + sheenBand * 38, x, y, 10)] : alloy.metal.lut[qStep(Math.min(255, mVal + 74), x, y, 12)];
            } else {
              pk = alloy.metal.lut[qStep(mVal, x, y, 16)];
            }
          } else {
            // Vault Architecture: Floor / Turntable / Pit / Scenery / Wall
            const fa = floorAt(x, y);
            const isFloor = fa && Math.abs(SW[i]) < 0.55;
            const isWall = !fa;
            if (isFloor) {
              const wx = fa[0], wy = fa[1];
              const dx = wx - trackCx, dy = wy - trackCy, rad = Math.hypot(dx, dy);
              // Base dark brushed anodized titanium vault slab (low-mid value rest space)
              let fv = (isChrome ? 20 : isGilded ? 22 : 30) + ((Y0 * 32) >> 8) + bg * (isChrome ? 4 : 9);
              // Subtle 3D machined floor slab grid seams
              const gx = Math.abs((((wx + 400) % 36) + 36) % 36 - 18);
              const gy = Math.abs((((wy + 400) % 36) + 36) % 36 - 18);
              const onSlab = gx > 17.1 || gy > 17.1;
              if (onSlab) fv = Math.max(8, fv - 12);
              // Spotlight pool centered over circuit
              const pool = Math.exp(-(rad * rad) / (turnR * turnR * 1.45));
              fv += pool * (isChrome ? 44 : 38);
              let useGold = false, goldV = 0;

              if (legCfg.stage === 'Turntable Ring') {
                // Concentric 3D machined trophy turntable disk + gold inlay rings + degree ticks
                const ang = Math.atan2(dy, dx);
                const dOut = Math.abs(rad - turnR);
                const dIn = Math.abs(rad - turnRIn);
                if (rad < turnR) {
                  // Circular lathe-turned anisotropic radial sheen on the turntable platen!
                  const lathe = Math.sin(ang * 2 - 0.7) * 0.5 + 0.5;
                  const groove = Math.sin(rad * 1.15) > 0.7 ? 8 : 0;
                  fv += 14 + lathe * (isChrome ? 38 : 26) + groove;
                }
                if (dOut < 2.6) {
                  TURN_RING[i] = 1;
                  if (dOut < 1.1) { useGold = true; goldV = 185 + Math.sin(ang * 2 + 0.4) * 55; }
                  else fv = isChrome ? 188 : 165;
                } else if (dIn < 1.8) {
                  if (dIn < 0.85 && isGilded) { useGold = true; goldV = 175 + Math.sin(ang * 2) * 45; }
                  else fv = isChrome ? 148 : 132;
                } else if (rad > turnR + 3 && rad < turnR + 8.5) {
                  // Engraved machined degree ticks every 15 degrees around the turntable collar
                  const deg = ((ang * 180 / Math.PI) % 15 + 15) % 15;
                  if (deg < 1.4 || deg > 13.6) {
                    if (isGilded) { useGold = true; goldV = 165; } else fv = 138;
                  }
                }
              } else if (legCfg.stage === 'Spotlight Rig') {
                // Dual gallery spotlight pools raking cleanly across the titanium floor
                const p1 = Math.exp(-((wx + 34) * (wx + 34) + (wy + 16) * (wy + 16)) / 3600);
                const p2 = Math.exp(-((wx - 40) * (wx - 40) + (wy - 12) * (wy - 12)) / 3200);
                fv += p1 * 54 + p2 * 44;
                if (p1 > 0.62 && isGilded) { useGold = true; goldV = 105 + p1 * 65; }
              } else {
                // Podium Pedestal: stepped rectangular beveled showcase dais under the circuit
                const rx = Math.abs(dx) / (turnR * 1.12), ry = Math.abs(dy) / (turnR * 0.86);
                const md = Math.max(rx, ry);
                if (md < 0.96) fv += 18 + sheenBand * 24;
                if (Math.abs(md - 0.96) < 0.032) { useGold = true; goldV = 185 + sheenBand * 45; }
                else if (Math.abs(md - 0.88) < 0.022) fv = isChrome ? 175 : 150;
              }
              pk = useGold ? alloy.gold.lut[qStep(goldV, x, y, 12)] : alloy.metal.lut[qStep(fv, x, y, 14)];
            } else if (isWall) {
              // Anodized brushed titanium architectural vault back wall with vertical seam panels & gallery scallops
              let wv = (isChrome ? 18 : 26) + ((Y0 * 24) >> 8) + bg * 7;
              const seam = (x % 32) === 0;
              const scallop = Math.exp(-Math.pow((((x + 16) % 48) - 24) / 14, 2)) * Math.max(0, 1 - y / 52);
              wv += scallop * (isChrome ? 62 : 48);
              if (seam) wv = Math.max(6, wv - 16);
              if (EDGE[i]) {
                pk = isGilded ? alloy.gold.lut[180] : alloy.metal.lut[Math.min(255, wv + 85)];
              } else {
                pk = alloy.metal.lut[qStep(wv, x, y, 12)];
              }
            } else {
              // 3D Pit Row, Lap Tower, Gantry, Tunnels, Scenery -> sculpted milled metal
              let sv = chromeCurve[Math.min(255, Math.max(0, Y0))] * (isChrome ? 0.78 : 0.72) + bg * 8 + sheenBand * 24;
              if (SW[i] < -1) sv *= 0.42; // deep vault recess beneath table
              if (EDGE[i]) {
                pk = isGilded ? alloy.gold.lut[qStep(195 + sheenBand * 40, x, y, 10)] : alloy.metal.lut[qStep(Math.min(255, sv + 90), x, y, 12)];
              } else {
                pk = alloy.metal.lut[qStep(sv, x, y, 14)];
              }
            }
          }
          LEG_BG[i] = pk;
        }

        // Precompute 3D turntable outer ring points for rotating highlight glint
        if (legCfg.stage === 'Turntable Ring') {
          for (let k = 0; k < 48; k++) {
            const ang = (k / 48) * TAU;
            const q = proj(trackCx + Math.cos(ang) * turnR, trackCy + Math.sin(ang) * turnR, 0.2);
            if (q[0] >= 3 && q[0] < G - 3 && q[1] >= 3 && q[1] < G - 3) turnRimPts.push({ x: q[0] | 0, y: q[1] | 0, ang });
          }
        }

        // Precompute crisp metallic glint anchor points on track curves & bridges
        const glintPts = [];
        for (let k = 0; k < NS; k += Math.max(12, Math.floor(NS / 22))) {
          const sd = (k % 2 === 0 ? 1 : -1);
          const q = proj(P.x[k] + NX[k] * sd * (HWT - 0.8), P.y[k] + NY[k] * sd * (HWT - 0.8), CZ[k] + 0.6);
          if (q[0] > 8 && q[0] < G - 8 && q[1] > 8 && q[1] < G - 8) {
            glintPts.push({ x: q[0] | 0, y: q[1] | 0, ph: LR() * 4.5, period: 1.5 + LR() * 2.2, gold: isGilded || LR.bool(0.45) });
          }
        }
        // Subtle floating vault dust motes for Spotlight Rig
        const dustMotes = [];
        for (let i = 0; i < 20; i++) dustMotes.push({ x: LR() * G, y: LR() * 140, vx: (LR() - 0.5) * 5, vy: 3 + LR() * 5, ph: LR() * TAU });

        // Style nearCv as a sculpted Brushed-Titanium & Gold Trophy Podium + heroCv as a Mirror-Chrome / Forged-Gold Trophy Car!
        {
          const g2 = nearCv.getContext('2d');
          g2.clearRect(0, 0, G, G);
          const { sx0, ty0, fy0, fy1, PW, topH, FH, two, cxS } = HERO;
          const Rf = (x, y, w, h, col) => { g2.fillStyle = col; g2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
          // Grounded obsidian-indigo podium shadow
          Rf(sx0 - 2, fy1, PW + 5, 2, alloy.darkHex);
          // Stepped bevelled outer titanium plinth
          Rf(sx0 - 2, ty0 - 1, PW + 4, fy1 - ty0 + 2, alloy.darkHex);
          Rf(sx0 - 1, ty0 - 1, PW + 2, fy1 - ty0 + 1, isGilded ? alloy.goldDim : alloy.midHex);
          // Brushed titanium / mirror-chrome / forged-gold top podium deck with diagonal studio sheen stripe
          for (let py = 0; py < topH; py++) {
            for (let px = 0; px < PW; px++) {
              const u = (px * 0.72 + py * 1.2) / (PW + topH);
              const band = Math.exp(-Math.pow((u - 0.38) / 0.16, 2));
              const b2 = Math.exp(-Math.pow((u - 0.78) / 0.10, 2));
              const gr = (((px >> 2) * 37 + py * 17) & 7) * 3 - 10;
              const val = Math.min(255, Math.max(40, Math.round((isChrome ? 118 : 132) + band * 108 + b2 * 64 + gr)));
              const rmp = isGilded ? alloy.gold : alloy.metal;
              const qi = qStep(val, sx0 + px, ty0 + py, 10);
              g2.fillStyle = 'rgb(' + rmp.r[qi] + ',' + rmp.g[qi] + ',' + rmp.b[qi] + ')';
              g2.fillRect(sx0 + px, ty0 + py, 1, 1);
            }
          }
          // Razor top & front chamfer highlights
          Rf(sx0, ty0, PW, 1, isGilded ? alloy.goldHi : alloy.edgeHex);
          Rf(sx0, fy0, PW, FH, alloy.darkHex);
          // Recessed brushed-metal front plaque
          for (let py = 2; py < FH - 1; py++) {
            const grad = Math.round(30 + (1 - py / FH) * 36);
            g2.fillStyle = 'rgb(' + alloy.metal.r[grad] + ',' + alloy.metal.g[grad] + ',' + alloy.metal.b[grad] + ')';
            g2.fillRect(sx0 + 1, fy0 + py, PW - 2, 1);
          }
          Rf(sx0, fy0, PW, 1, isGilded ? alloy.goldHi : alloy.goldHex);
          Rf(sx0, fy1 - 1, PW, 1, isGilded ? alloy.goldDim : alloy.midHex);
          // Precision championship gold & obsidian chequered inlay trim
          for (let i = 0; i < PW; i += 2) {
            g2.fillStyle = i % 4 ? alloy.goldHex : alloy.darkHex;
            g2.fillRect(sx0 + i, fy0 + 1, 2, 1);
          }
          // 4 tiny machined metallic corner bolts on the plaque
          g2.fillStyle = alloy.goldHi;
          g2.fillRect(sx0 + 1, fy0 + 3, 1, 1); g2.fillRect(sx0 + PW - 2, fy0 + 3, 1, 1);
          g2.fillRect(sx0 + 1, fy1 - 3, 1, 1); g2.fillRect(sx0 + PW - 2, fy1 - 3, 1, 1);
          // Engraved metallic lettering
          g2.fillStyle = isGilded ? alloy.goldHi : alloy.edgeHex;
          if (two) two.forEach((t2, idx) => tinyF.draw(g2, t2, Math.round(cxS), fy0 + 8 + idx * 6, { align: 'center' }));
          else tinyF.draw(g2, RS.LID, Math.round(cxS), fy0 + 8, { align: 'center' });
          const gw = microF.width(RS.grade), gx = Math.round(cxS - (gw + 6) / 2), gy = fy0 + FH - 15;
          Rf(gx - 1, gy + 9, 5, 5, alloy.darkHex); Rf(gx, gy + 10, 3, 3, alloy.goldHex); Rf(gx, gy + 10, 1, 1, alloy.goldHi);
          g2.fillStyle = alloy.goldHex; microF.draw(g2, RS.grade, gx + 6, gy + 14);

          // Sculpted Mirror-Chrome / Forged-Gold Hero Car shader
          const hg = heroCv.getContext('2d'), him = hg.getImageData(0, 0, G, G), hd = him.data;
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const o = (y * G + x) * 4; if (!hd[o + 3]) continue;
            const r0 = hd[o], g0 = hd[o + 1], b0 = hd[o + 2];
            const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
            if (Y < 32) {
              // Deep obsidian-indigo metallic outline (never neutral black)
              hd[o] = alloy.outPK & 255; hd[o + 1] = (alloy.outPK >> 8) & 255; hd[o + 2] = (alloy.outPK >> 16) & 255;
              continue;
            }
            const env = Math.sin((x - HERO.cxS) * 0.22 + (y - HERO.ty0) * 0.34);
            const mv = Math.min(255, Math.max(16, chromeCurve[Y] + env * (isChrome ? 46 : 30)));
            const qi = qStep(mv, x, y, 14);
            const sat = Math.max(r0, g0, b0) - Math.min(r0, g0, b0);
            if (isGilded && (Y > 110 || sat > 50)) {
              // Forged championship-gold body with bright platinum highlights
              const pk = mv > 234 ? alloy.metal.lut[248] : alloy.gold.lut[qi];
              hd[o] = pk & 255; hd[o + 1] = (pk >> 8) & 255; hd[o + 2] = (pk >> 16) & 255;
            } else if (isChrome) {
              // Pure liquid-mercury mirror chrome with warm gold rim-glint on bright peaks
              const pk = (sat > 85 && Y > 140) ? alloy.gold.lut[Math.min(255, qi + 20)] : alloy.metal.lut[qi];
              hd[o] = pk & 255; hd[o + 1] = (pk >> 8) & 255; hd[o + 2] = (pk >> 16) & 255;
            } else {
              // Brushed aerospace titanium with subtle 20% anodized livery reflection & gold specular accents
              let r = alloy.metal.r[qi], g = alloy.metal.g[qi], b = alloy.metal.b[qi];
              if (sat > 40) { r = r * 0.78 + r0 * 0.22; g = g * 0.78 + g0 * 0.22; b = b * 0.78 + b0 * 0.22; }
              if (mv > 228) { r = Math.min(255, r + 28); g = Math.min(255, g + 22); b = Math.min(255, b + 8); }
              const pk = safePK(r, g, b);
              hd[o] = pk & 255; hd[o + 1] = (pk >> 8) & 255; hd[o + 2] = (pk >> 16) & 255;
            }
          }
          hg.putImageData(him, 0, 0);
        }

        return {
          hDx, hDy, pings,
          penCol: [alloy.goldHex, alloy.goldHi],
          towerCol: [alloy.goldHex, alloy.edgeHex, alloy.goldHi],
          transformFB(t, shown) {
            const boost = (human.active && c.input.down) ? 1.5 : 1.0;
            // Sweeping razor diagonal specular sheen band(s) across machined metal
            const sw1 = ((t * 62 * boost) % 340) - 60;
            const sw2 = legCfg.sheen === 'Razor Sheen' ? (((t * 62 * boost + 170) % 340) - 60) : -999;
            const bandW = legCfg.sheen === 'Razor Sheen' ? 16 : 11, invBandW = 1 / bandW;
            const turnSweep = (t * 0.9) % TAU;
            const inv072 = 1 / 0.72, N2 = G * G, t22 = t * 2.2;
            for (let i = 0; i < N2; i++) {
              const v = FB[i];
              if (v === SC[i] && (!LAMP || !LAMP_PX[i])) { FB[i] = LEG_BG[i]; continue; }
              if (v === LC[i]) { FB[i] = LEG_BG[i]; continue; }
              const fid = FID[i];
              if (fid === 255) {
                FB[i] = alloy.outPK;
              } else if (fid > 0 && fid < 255) {
                const y = (i / G) | 0, x = i - y * G;
                const r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
                const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
                const env = Math.sin(x * 0.28 + y * 0.36 + t22) * (isChrome ? 38 : 24);
                const mv = Math.min(255, Math.max(18, chromeCurve[Y] + env + 14));
                const qi = qStep(mv, x, y, 12);
                if (isGilded && (fid === 1 || (fid >= 10 && (fid & 1)))) {
                  FB[i] = mv > 236 ? alloy.metal.lut[250] : alloy.gold.lut[qi];
                } else if (isChrome) {
                  const sat = Math.max(r0, g0, b0) - Math.min(r0, g0, b0);
                  FB[i] = (mv > 224 || (sat > 72 && Y > 125)) ? alloy.gold.lut[Math.min(255, qi + 26)] : alloy.metal.lut[qi];
                } else {
                  const sat = Math.max(r0, g0, b0) - Math.min(r0, g0, b0);
                  let r = alloy.metal.r[qi], g = alloy.metal.g[qi], b = alloy.metal.b[qi];
                  if (sat > 38) { r = r * 0.74 + r0 * 0.26; g = g * 0.74 + g0 * 0.26; b = b * 0.74 + b0 * 0.26; }
                  if (mv > 224) { r += 26; g += 20; b += 6; }
                  FB[i] = safePK(r, g, b);
                }
              } else if (v === SC[i] && LAMP) {
                const y = (i / G) | 0, x = i - y * G;
                const r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
                const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
                FB[i] = alloy.gold.lut[qStep(140 + (Y >> 1), x, y, 10)];
              } else {
                const r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
                const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
                if (Y > 185 && v !== SC[i]) {
                  FB[i] = alloy.gold.lut[245];
                } else {
                  const lv = LEG_BG[i];
                  FB[i] = safePK((lv & 255) * 0.56, ((lv >> 8) & 255) * 0.58, ((lv >> 16) & 255) * 0.68);
                }
              }
            }
            // Apply sweeping diagonal specular sheen strictly inside the narrow band(s) on static track pixels!
            for (let bi = 0; bi < 2; bi++) {
              const sw = bi === 0 ? sw1 : sw2;
              if (sw <= -500) continue;
              for (let y = 0; y < G; y++) {
                const y044 = y * 0.44;
                const xa = Math.max(0, Math.floor((sw - bandW - y044) * inv072)), xb = Math.min(G - 1, Math.ceil((sw + bandW - y044) * inv072));
                if (xa > xb) continue;
                const row = y * G, byRow = (y & 3) * 4;
                for (let x = xa; x <= xb; x++) {
                  const i = row + x, trk = TRK[i];
                  if (!trk || FB[i] !== LEG_BG[i]) continue;
                  const dMin = Math.abs(x * 0.72 + y044 - sw);
                  if (dMin < bandW) {
                    const f = 1 - dMin * invBandW;
                    if (((BY4[byRow + (x & 3)] + 0.5) * (1 / 16)) < f * 0.95) {
                      const add = f * (trk === 3 ? 0.65 : isChrome ? 0.58 : 0.44);
                      const hr = (trk === 3 || isGilded) ? alloy.spRGB : alloy.hiRGB;
                      const pk = FB[i];
                      FB[i] = safePK((pk & 255) + hr[0] * add, ((pk >> 8) & 255) + hr[1] * add, ((pk >> 16) & 255) + hr[2] * add);
                    }
                  }
                }
              }
            }

            // Kinetic 3D championship-gold sparks & gleaming rail sheen behind BOTH racing cars (zero proj allocations!)
            const nSparks = legCfg.sheen === 'Forge Flurry' ? 16 : legCfg.sheen === 'Gold Sparks' ? 12 : 8;
            const trailDist = legCfg.sheen === 'Forge Flurry' ? 32 : 24, invTD = 1 / trailDist, msFoc = MS * FOC;
            const spR = alloy.spRGB[0], spG = alloy.spRGB[1], spB = alloy.spRGB[2];
            for (const s of shown) {
              if (!s.q || s.q.mode !== 'slot') continue;
              const spdF = Math.min(1.4, (s.q.v / Math.max(1, s.q.sp.vmax)) * (s.ri === 0 ? boost : 1));
              for (let d = 4; d < trailDist; d += 1.2) {
                const p = laneAt(s.q.ln, s.q.s - d);
                const dy = p.y - CAMY, dz = p.z + 0.35 - CAMZ, Z = -dy * ce - dz * se, invZ = 1 / Z;
                const ix = (100 + msFoc * p.x * invZ) | 0, iy = (CYS - FOC * (-dy * se + dz * ce) * invZ) | 0;
                if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
                const idx = iy * G + ix; if (FID[idx] || Z > FZ[idx] + 4) continue;
                const u = (1 - d * invTD) * 0.85 * spdF;
                addPx(FB, idx, spR * u, spG * u, spB * u);
              }
              for (let k = 0; k < nSparks; k++) {
                const ph = (t * (2.6 + (k % 3) * 0.7) * spdF + k * 0.317 + s.ri * 0.53) % 1;
                const backD = 4 + ph * (26 + (k % 4) * 5) * spdF;
                const p = laneAt(s.q.ln, s.q.s - backD), FN = frameAt(p.k).N;
                const lat = (((k * 37) % 11) - 5) * (0.48 + ph * 1.2);
                const arcZ = 0.8 + ph * (1 - ph) * (8.2 + (k % 3) * 4.0);
                const dy = p.y + FN[1] * lat - CAMY, dz = p.z + FN[2] * lat + arcZ - CAMZ, Z = -dy * ce - dz * se, invZ = 1 / Z;
                const ix = (100 + msFoc * (p.x + FN[0] * lat) * invZ) | 0, iy = (CYS - FOC * (-dy * se + dz * ce) * invZ) | 0;
                if (ix < 1 || iy < 1 || ix >= G - 1 || iy >= G - 1) continue;
                const idx = iy * G + ix; if (Z > FZ[idx] + 6) continue;
                const gIdx = ph < 0.3 ? 254 : ph < 0.65 ? 218 : 164;
                FB[idx] = alloy.gold.lut[gIdx];
                if (ph < 0.45) {
                  FB[idx + 1] = alloy.gold.lut[Math.max(120, gIdx - 48)];
                  if (ph < 0.22) addPx(FB, idx - G, spR * 0.5, spG * 0.5, spB * 0.5);
                }
              }
            }
            void turnSweep;
          },
          overlay2D(t, shown) {
            const drawStar = (cx, cy, r, coreCol, armCol) => {
              a.fillStyle = armCol;
              a.fillRect(cx - r, cy, r * 2 + 1, 1);
              a.fillRect(cx, cy - r, 1, r * 2 + 1);
              if (r >= 3) {
                a.fillRect(cx - 1, cy - 1, 3, 3);
              }
              a.fillStyle = coreCol;
              a.fillRect(cx, cy, 1, 1);
              if (r >= 2) { a.fillRect(cx - 1, cy, 3, 1); a.fillRect(cx, cy - 1, 1, 3); }
            };

            // Stage-specific vault framing & animated gallery lighting
            if (legCfg.stage === 'Turntable Ring') {
              // Animated rotating highlight pulse along the 3D turntable outer bevel ring
              const activeAng = (t * 1.15) % TAU;
              for (const pt of turnRimPts) {
                let da = Math.abs(pt.ang - activeAng); if (da > Math.PI) da = TAU - da;
                let da2 = Math.abs(pt.ang - ((activeAng + Math.PI) % TAU)); if (da2 > Math.PI) da2 = TAU - da2;
                const dm = Math.min(da, da2);
                if (dm < 0.36) {
                  a.fillStyle = dm < 0.14 ? alloy.goldHi : alloy.goldHex;
                  a.fillRect(pt.x, pt.y, dm < 0.14 ? 2 : 1, 1);
                }
              }
              // Sleek chamfered titanium & gold corner vault plates
              for (const [cx, cy, dx, dy] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [2, G - 3, 1, -1], [G - 3, G - 3, -1, -1]]) {
                a.fillStyle = alloy.hiHex;
                a.fillRect(dx > 0 ? cx : cx - 7, cy, 8, 1);
                a.fillRect(cx, dy > 0 ? cy : cy - 7, 1, 8);
                a.fillStyle = alloy.goldHex;
                a.fillRect(cx + dx * 2, cy + dy * 2, 2, 2);
                a.fillStyle = alloy.goldHi;
                a.fillRect(cx + dx * 2, cy + dy * 2, 1, 1);
              }
            } else if (legCfg.stage === 'Spotlight Rig') {
              // Gallery overhead truss brackets & twin animated spotlight lens flares
              for (const sideX of [0, G - 18]) {
                a.fillStyle = alloy.darkHex; a.fillRect(sideX, 0, 18, 7);
                a.fillStyle = alloy.midHex; a.fillRect(sideX + 1, 1, 16, 4);
                a.fillStyle = alloy.hiHex; a.fillRect(sideX + 1, 1, 16, 1);
                const lx = sideX === 0 ? 11 : G - 12;
                const pulse = 0.5 + 0.5 * Math.sin(t * 3.1 + (sideX ? 1.8 : 0));
                drawStar(lx, 5, pulse > 0.55 ? 3 : 2, '#ffffff', alloy.goldHex);
              }
              // Floating golden/silver dust motes catching gallery spotlight cones
              for (const m of dustMotes) {
                const mx = ((m.x + t * m.vx) % G + G) % G, my = ((m.y + t * m.vy) % 145 + 145) % 145;
                const tw = Math.sin(t * 3.6 + m.ph);
                if (tw > 0.15) {
                  a.fillStyle = tw > 0.7 ? alloy.goldHi : alloy.hiHex;
                  a.fillRect(mx | 0, my | 0, 1, 1);
                }
              }
              // Crisp bottom titanium corner ticks
              a.fillStyle = alloy.goldHex;
              a.fillRect(2, G - 3, 6, 1); a.fillRect(2, G - 8, 1, 6);
              a.fillRect(G - 8, G - 3, 6, 1); a.fillRect(G - 3, G - 8, 1, 6);
            } else {
              // Podium Pedestal: stepped machined titanium & championship-gold vault bezel with hex rivets
              a.fillStyle = alloy.darkHex;
              a.fillRect(0, 0, G, 5); a.fillRect(0, G - 5, G, 5); a.fillRect(0, 0, 5, G); a.fillRect(G - 5, 0, 5, G);
              a.fillStyle = alloy.midHex;
              a.fillRect(1, 1, G - 2, 3); a.fillRect(1, G - 4, G - 2, 3); a.fillRect(1, 1, 3, G - 2); a.fillRect(G - 4, 1, 3, G - 2);
              a.fillStyle = alloy.hiHex;
              a.fillRect(1, 1, G - 2, 1); a.fillRect(1, 1, 1, G - 2);
              a.fillStyle = alloy.goldHex;
              a.fillRect(4, 4, G - 8, 1); a.fillRect(4, G - 5, G - 8, 1); a.fillRect(4, 4, 1, G - 8); a.fillRect(G - 5, 4, 1, G - 8);
              // 4 corner hex-bolt rivets
              for (const [rx, ry] of [[2, 2], [G - 4, 2], [2, G - 4], [G - 4, G - 4]]) {
                a.fillStyle = alloy.darkHex; a.fillRect(rx - 1, ry - 1, 4, 4);
                a.fillStyle = alloy.goldHex; a.fillRect(rx, ry, 2, 2);
                a.fillStyle = alloy.goldHi; a.fillRect(rx, ry, 1, 1);
              }
            }

            // Razor 4-point metallic star glints sparkling along track apexes & chrome edges
            const glintRate = legCfg.sheen === 'Razor Sheen' ? 0.42 : 0.3;
            for (const g of glintPts) {
              const cy = (t + g.ph) % g.period;
              if (cy < glintRate) {
                const peak = cy > glintRate * 0.22 && cy < glintRate * 0.76;
                drawStar(g.x, g.y, peak ? 3 : 2, '#ffffff', g.gold ? alloy.goldHex : alloy.hiHex);
              }
            }
            // Razor chrome glints on BOTH moving racing cars
            for (const s of shown) {
              if (!s.q || s.q.mode !== 'slot') continue;
              const ph = (t * 2.2 + s.ri * 0.48) % 1;
              if (ph < 0.36) {
                const sx = Math.round(s.sc[0]), sy = Math.round(s.sc[1] - 2);
                drawStar(sx, sy, ph > 0.08 && ph < 0.26 ? 3 : 2, '#ffffff', alloy.goldHex);
              }
            }
            // Hero Trophy Car razor chrome glint + rising championship-gold podium sparkles
            {
              const hx = Math.round((HERO.car[0] + HERO.car[2]) * 0.5) + hDx;
              const hy = Math.round((HERO.car[1] + HERO.car[3]) * 0.5) + hDy;
              const hPh = (t * 0.95 + 0.15) % 1;
              if (hPh < 0.62) {
                const ox = Math.round((hPh / 0.62 - 0.5) * Math.max(6, (HERO.car[2] - HERO.car[0]) * 0.55));
                drawStar(hx + ox, hy - 1, hPh > 0.16 && hPh < 0.46 ? 3 : 2, '#ffffff', alloy.goldHex);
              }
              const nPodiumSp = legCfg.sheen === 'Forge Flurry' ? 9 : 6;
              const bx0 = HERO.sx0 + hDx, bx1 = HERO.sx0 + HERO.PW + hDx, by0 = HERO.fy0 + hDy;
              for (let k = 0; k < nPodiumSp; k++) {
                const sp = (t * (0.75 + (k % 3) * 0.22) + k * 0.27) % 1;
                const px = Math.round(bx0 + ((k * 37 + 11) % Math.max(8, bx1 - bx0)));
                const py = Math.round(by0 - sp * 18);
                if (py > 4 && py < G - 4) {
                  a.fillStyle = sp < 0.4 ? alloy.goldHi : alloy.goldHex;
                  a.fillRect(px, py, 1, 1);
                }
              }
            }

            // Sleek engraved vault badge safely tucked in a clear corner opposite the Hero Podium
            {
              const tagTxt = 'CUP VAULT';
              const tagW = bytF.width(tagTxt) + 6;
              const tagX = heroTop && !heroRight ? G - tagW - 7 : 7;
              const tagY = legCfg.stage === 'Podium Pedestal' ? 11 : 9;
              a.fillStyle = alloy.darkHex; a.fillRect(tagX - 2, tagY - 5, tagW, 7);
              a.fillStyle = alloy.goldHex; a.fillRect(tagX - 2, tagY - 5, tagW, 1); a.fillRect(tagX - 2, tagY + 1, tagW, 1);
              a.fillStyle = alloy.goldHi; bytF.draw(a, tagTxt, tagX + 1, tagY);
            }

            // Interactive tap effect: razor metallic diamond burst + flying gold sparks
            for (let i = pings.length - 1; i >= 0; i--) {
              const pg = pings[i], age = t - pg.t;
              if (age > 0.55) { pings.splice(i, 1); continue; }
              const rad = Math.round(3 + age * 28);
              if (age < 0.16) drawStar(Math.round(pg.x), Math.round(pg.y), 4, '#ffffff', alloy.goldHex);
              for (let k = 0; k < 12; k++) {
                const ang = k * TAU / 12 + age * 1.4;
                a.fillStyle = (k & 1) ? alloy.goldHi : alloy.hiHex;
                a.fillRect(Math.round(pg.x + Math.cos(ang) * rad), Math.round(pg.y + Math.sin(ang) * rad), 1, 1);
              }
            }
          },
        };
      }

      // ---- 2: THERMAL TELEMETRY ----
      const tMap = {
        'Ironbow': {
          ramp: makeRamp(['#0a0826', '#281058', '#5e1678', '#a4245e', '#df5426', '#f49c2a', '#fce068', '#fff6c8']),
          hud: '#fff0b0', hudDim: '#d87848', grid: '#5e2c82',
        },
        'Arctic FLIR': {
          ramp: makeRamp(['#071226', '#0e2d52', '#185478', '#2c849e', '#62b6c2', '#d8a664', '#f8cc78', '#fff6d0']),
          hud: '#d8f8ff', hudDim: '#4eb8cc', grid: '#1e6888',
        },
        'Plasma Forge': {
          ramp: makeRamp(['#140620', '#420c48', '#841856', '#c82e46', '#f07428', '#fcc444', '#ffe888', '#fffbe0']),
          hud: '#fff2b8', hudDim: '#e85848', grid: '#78225a',
        },
      }[legCfg.map];
      // Build static thermal heat field HEAT_BG (0..255) from 3D geometry (floor=cool, track=mid-warm, cars=blazing hot!)
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x, v = LC[i], r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
        const Y0 = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
        const trk = TRK[i];
        let h;
        if (trk === 3) h = 112 + (Y0 >> 3);        // electrified metal slot rail
        else if (trk === 2) h = 92 + (Y0 >> 2);    // warm track edge/kerb
        else if (trk === 1) h = 68 + (Y0 >> 2);    // friction-warmed tarmac (leaves headroom so cars blaze white-hot!)
        else if (SW[i] > 0.5) h = 44 + (Y0 >> 2);  // pit structures / tunnel / scenery
        else h = 12 + ((Y0 * 44) >> 8);            // cool ambient room floor / walls
        if (EDGE[i] && trk) h = Math.min(255, h + 16);
        if (EDGE[i] && !trk) h = Math.min(255, h + 8);
        HEAT_BG[i] = h > 255 ? 255 : h < 0 ? 0 : h | 0;
        const qi = qStep(HEAT_BG[i], x, y, 20);
        LEG_BG[i] = tMap.ramp.lut[qi];
      }
      // Bake crisp isotherm contour lines into LEG_BG if HUD Mode === 'Isotherm Grid'
      if (legCfg.hud === 'Isotherm Grid') {
        const BANDS = [38, 76, 114];
        for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) {
          const i = y * G + x, h0 = HEAT_BG[i], hL = HEAT_BG[i - 1], hU = HEAT_BG[i - G];
          for (const th of BANDS) {
            if ((h0 >= th && (hL < th || hU < th)) || (h0 < th && (hL >= th || hU >= th))) {
              const qi = Math.min(255, th + 40);
              LEG_BG[i] = tMap.ramp.lut[qi];
              break;
            }
          }
        }
      }
      // Style nearCv (crisp FLIR diagnostic panel) & heroCv (blazing thermal specimen!)
      {
        const bgTop = 'rgb(' + tMap.ramp.r[44] + ',' + tMap.ramp.g[44] + ',' + tMap.ramp.b[44] + ')';
        const bgFr = 'rgb(' + tMap.ramp.r[22] + ',' + tMap.ramp.g[22] + ',' + tMap.ramp.b[22] + ')';
        paintLegStand(tMap.hudDim, bgTop, tMap.hud, bgFr, tMap.hud, bgFr, tMap.hud, tMap.hudDim);
        const hg = heroCv.getContext('2d'), him = hg.getImageData(0, 0, G, G), hd = him.data;
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const o = (y * G + x) * 4; if (!hd[o + 3]) continue;
          const Y = (hd[o] * 77 + hd[o + 1] * 150 + hd[o + 2] * 29) >> 8;
          const qi = qStep(150 + ((Y * 105) >> 8), x, y, 16);
          hd[o] = tMap.ramp.r[qi]; hd[o + 1] = tMap.ramp.g[qi]; hd[o + 2] = tMap.ramp.b[qi];
        }
        hg.putImageData(him, 0, 0);
      }
      const streams = [];
      for (let i = 0; i < 9; i++) streams.push({ y: 18 + i * 20, off: LR() * G, sp: 28 + LR() * 22 });

      const flirBarCv = (() => {
        const cv = document.createElement('canvas'); cv.width = 4; cv.height = 54;
        const g = cv.getContext('2d');
        for (let j = 0; j < 54; j++) {
          const idx = Math.min(255, Math.round((1 - j / 53) * 255));
          g.fillStyle = 'rgb(' + tMap.ramp.r[idx] + ',' + tMap.ramp.g[idx] + ',' + tMap.ramp.b[idx] + ')';
          g.fillRect(0, j, 4, 1);
        }
        return cv;
      })();
      return {
        hDx, hDy, pings,
        penCol: [tMap.hudDim, tMap.hud],
        towerCol: [tMap.hud, tMap.hud, tMap.hudDim],
        transformFB(t, shown) {
          const v0 = racers[0] ? Math.min(1, racers[0].v / Math.max(1, racers[0].sp.vmax)) : 0.7;
          const v1 = racers[1] ? Math.min(1, racers[1].v / Math.max(1, racers[1].sp.vmax)) : 0.7;
          const boost = (human.active && c.input.down) ? 24 : 0;
          const isSweep = legCfg.feed === 'Scan Sweep';
          const scanY = isSweep ? ((t * 54) % G) : -99;
          const lut = tMap.ramp.lut, N2 = G * G;
          for (let i = 0; i < N2; i++) {
            const v = FB[i];
            if (v === SC[i] && (!LAMP || !LAMP_PX[i])) { FB[i] = LEG_BG[i]; continue; }
            if (v === LC[i]) { FB[i] = LEG_BG[i]; continue; }
            const fid = FID[i], y = (i / G) | 0, x = i - y * G;
            let h;
            if (fid === 1 || fid === 2) {
              const r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
              const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
              const spd = fid === 1 ? v0 : v1;
              h = 170 + Math.round(spd * 26) + ((Y * 62) >> 8) + (fid === 1 ? boost : 0);
            } else if (fid >= 10 && fid < 255) {
              const r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
              const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
              h = 126 + ((Y * 72) >> 8);
            } else if (fid === 255) {
              h = 252;
            } else {
              const r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255;
              const Y = (r0 * 77 + g0 * 150 + b0 * 29) >> 8;
              h = Y > 170 ? 240 : Math.max(8, HEAT_BG[i] - 18);
            }
            FB[i] = lut[qStep(h > 255 ? 255 : h, x, y, 20)];
          }
          if (isSweep) {
            const sy0 = Math.ceil(scanY);
            for (let k = 0; k < 12; k++) {
              const y = (sy0 + k) % G;
              const scanDist = ((y - scanY + G) % G);
              const scanAdd = scanDist < 12 ? Math.round((12 - scanDist) * 2.2) : 0;
              if (!scanAdd) continue;
              const row = y * G;
              for (let x = 0; x < G; x++) {
                const i = row + x;
                if (FID[i]) continue;
                const h = HEAT_BG[i] + scanAdd;
                FB[i] = lut[qStep(h > 255 ? 255 : h, x, y, 20)];
              }
            }
          }
          // 3D thermal tyre & exhaust heat wake trailing behind BOTH racing cars (zero proj allocations!)
          const wakeLen = legCfg.feed === 'Hot Exhaust' ? 46 : 28, invWL = 1 / wakeLen, msFoc = MS * FOC;
          for (const s of shown) {
            if (!s.q || s.q.mode !== 'slot') continue;
            const hotBoost = (s.ri === 0 && human.active && c.input.down) ? 35 : 0;
            for (let d = 4; d < wakeLen; d += 1.0) {
              const p = laneAt(s.q.ln, s.q.s - d), FN = frameAt(p.k).N;
              const u = 1 - d * invWL, heatAdd = Math.round((u * u * 135) + hotBoost * u);
              const px0 = p.x, py0 = p.y - CAMY, pz0 = p.z + 0.3 - CAMZ, fn0 = FN[0], fn1 = FN[1], fn2 = FN[2];
              for (let w = -2.4; w <= 2.4; w += 1.2) {
                const dy = py0 + fn1 * w, dz = pz0 + fn2 * w, Z = -dy * ce - dz * se, invZ = 1 / Z;
                const ix = (100 + msFoc * (px0 + fn0 * w) * invZ) | 0, iy = (CYS - FOC * (-dy * se + dz * ce) * invZ) | 0;
                if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
                const idx = iy * G + ix; if (FID[idx] || Z > FZ[idx] + 4) continue;
                const h = HEAT_BG[idx] + heatAdd;
                FB[idx] = lut[qStep(h > 255 ? 255 : h, ix, iy, 18)];
              }
            }
          }
          // Crisp 1px scan sweep leading line
          if (isSweep) {
            const sy = scanY | 0;
            for (let x = 0; x < G; x++) if ((x & 3) !== 3) blendPx(FB, sy * G + x, 255, 246, 210, 0.55);
          }
        },
        overlay2D(t, shown) {
          // Isotherm Grid dotted tactical coordinate crosshairs
          if (legCfg.hud === 'Isotherm Grid') {
            a.fillStyle = tMap.grid;
            for (let y = 20; y < G; y += 20) for (let x = 20; x < G; x += 20) {
              a.fillRect(x - 1, y, 3, 1); a.fillRect(x, y - 1, 1, 3);
            }
          }
          // Wind Tunnel animated aerodynamic thermal streamlines
          if (legCfg.hud === 'Wind Tunnel') {
            const me = shown.find(s => s.q && s.ri === 0);
            const my = me ? me.sc[1] : 100;
            for (const st of streams) {
              const near = Math.abs(st.y - my) < 18;
              a.fillStyle = near ? tMap.hud : tMap.hudDim;
              const startX = Math.floor((t * st.sp + st.off) % G);
              for (let seg = 0; seg < 4; seg++) {
                const x0 = (startX + seg * 50) % G;
                const len = near ? 16 : 11;
                for (let dx = 0; dx < len; dx += 2) {
                  const px = (x0 + dx) % G;
                  const dy = near ? Math.round(Math.sin((px * 0.08) + t * 5) * 2) : 0;
                  a.fillRect(px, st.y + dy, 1, 1);
                }
              }
            }
          }
          // Hot Exhaust rising pixel heat embers above racing cars
          if (legCfg.feed === 'Hot Exhaust') {
            for (const s of shown) {
              if (!s.q || s.q.mode !== 'slot') continue;
              const sx = Math.round(s.sc[0]), sy = Math.round(s.sc[1]);
              for (let e = 0; e < 4; e++) {
                const ph = (t * 2.4 + e * 0.25 + s.ri * 0.5) % 1;
                const ex = sx + Math.round(Math.sin(ph * TAU + e * 2) * 4);
                const ey = sy - 3 - Math.round(ph * 14);
                a.fillStyle = ph < 0.45 ? tMap.hud : tMap.hudDim;
                a.fillRect(ex, ey, 1, 1);
              }
            }
          }
          // Target Lock live tracking reticle on player car (racers[0])
          if (legCfg.hud === 'Target Lock') {
            const me = shown.find(s => s.q && s.ri === 0);
            if (me) {
              const tx = Math.round(me.sc[0]), ty = Math.round(me.sc[1] - 2), r = 10;
              a.fillStyle = tMap.hud;
              // 4 corner brackets
              a.fillRect(tx - r, ty - r, 4, 1); a.fillRect(tx - r, ty - r, 1, 4);
              a.fillRect(tx + r - 3, ty - r, 4, 1); a.fillRect(tx + r, ty - r, 1, 4);
              a.fillRect(tx - r, ty + r, 4, 1); a.fillRect(tx - r, ty + r - 3, 1, 4);
              a.fillRect(tx + r - 3, ty + r, 4, 1); a.fillRect(tx + r, ty + r - 3, 1, 4);
              // Live engine temperature callout
              const tempC = Math.round(92 + (me.q.v / Math.max(1, me.q.sp.vmax)) * 68 + ((human.active && c.input.down) ? 24 : 0));
              const lx = tx + r + 3 > G - 26 ? tx - r - 22 : tx + r + 3;
              const ly = Math.max(10, Math.min(G - 8, ty - 2));
              a.fillStyle = '#0c0a22'; a.fillRect(lx - 1, ly - 5, 20, 7);
              a.fillStyle = tMap.hud; bytF.draw(a, tempC + 'C', lx, ly);
            }
          }
          // Vertical FLIR Thermal Calibration Bar on right edge (positioned safely clear of hero stand)
          const barX = G - 6, barH = 54;
          const barY = heroRight ? (heroTop ? G - barH - 12 : 12) : Math.round((G - barH) / 2);
          a.fillStyle = '#0a0820'; a.fillRect(barX - 1, barY - 1, 6, barH + 2);
          a.drawImage(flirBarCv, barX, barY);
          a.fillStyle = tMap.hud;
          bytF.draw(a, 'HI', barX - 3, barY - 3);
          bytF.draw(a, 'LO', barX - 3, barY + barH + 6);
          // Corner telemetry brackets & live status readout opposite Hero Stand
          a.fillStyle = tMap.hudDim;
          a.fillRect(2, 2, 5, 1); a.fillRect(2, 2, 1, 5);
          a.fillRect(G - 7, 2, 5, 1); a.fillRect(G - 3, 2, 1, 5);
          a.fillRect(2, G - 3, 5, 1); a.fillRect(2, G - 7, 1, 5);
          a.fillRect(G - 7, G - 3, 5, 1); a.fillRect(G - 3, G - 7, 1, 5);
          const hudY = heroTop ? G - 5 : 9;
          const vNow = racers[0] ? Math.round(racers[0].v) : 0;
          const hdr = 'FLIR / V' + String(vNow).padStart(3, '0');
          a.fillStyle = '#0c0a22'; a.fillRect(4, hudY - 5, 48, 7);
          a.fillStyle = tMap.hud; bytF.draw(a, hdr, 6, hudY);
          // Interactive thermal radar tap pings
          for (let i = pings.length - 1; i >= 0; i--) {
            const pg = pings[i], age = t - pg.t;
            if (age > 0.7) { pings.splice(i, 1); continue; }
            const rad = Math.round(3 + age * 28);
            a.fillStyle = age < 0.25 ? tMap.hud : tMap.hudDim;
            for (let k = 0; k < 20; k++) { const ang = k * TAU / 20; a.fillRect(Math.round(pg.x + Math.cos(ang) * rad), Math.round(pg.y + Math.sin(ang) * rad), 1, 1); }
          }
        },
      };
    })() : null;

    // ---- drawing ----
    const art = document.createElement('canvas'); art.width = art.height = G;
    const a = art.getContext('2d');
    const img = a.createImageData(G, G), FB = new Uint32Array(img.data.buffer), FZ = new Float32Array(G * G), FID = new Uint8Array(G * G), FST = new Uint32Array(G * G);
    let stamp = 1;
    const tiny = c.type.face('tiny'), byt = c.type.face('bytesized'), micro = c.type.face('micro');
    const darken = (v, f) => (0xff000000 | ((v >> 16 & 255) * f) << 16 | ((v >> 8 & 255) * f) << 8 | (v & 255) * f) >>> 0;
    const boxes = [];
    function drawCar(sp, pose, id, t, glow, ghostMode) {
      const m = sp.mdl, [T, N, U] = pose.B, [px, py, pz] = pose.P;
      // its shadow, along the light onto whatever is below
      const gz = Math.abs(U[2]) > 0.9 && pz - groundZ(px, py) < 3 ? pz : groundZ(px, py);
      const above = Math.max(0, pz - gz) + 2.2;
      const sxo = SHX * above, syo = SHY * above, th = Math.hypot(T[0], T[1]) > 0.2 ? Math.atan2(T[1], T[0]) : Math.atan2(N[0], -N[1]);
      const ct = Math.cos(th), sn = Math.sin(th);
      stamp++;
      if (!ghostMode) for (let u = -m.L / 2 + 0.6; u <= m.L / 2 - 0.6; u += 0.5) for (let v = -m.W / 2 + 0.5; v <= m.W / 2 - 0.5; v += 0.5) {
        const x = px + sxo + ct * u - sn * v, y = py + syo + sn * u + ct * v, z = gz === pz ? pz + T[2] * u + N[2] * v : gz;
        const Z = cZ(y, z), ix = (100 + MS * FOC * x / Z) | 0, iy = (CYS - FOC * cY(y, z) / Z) | 0;
        if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
        const i = iy * G + ix; if (FST[i] === stamp || Math.abs(SW[i] - z) > 2.6 || FID[i]) continue;
        FST[i] = stamp; FB[i] = darken(FB[i], 0.6);
      }
      // the body
      const Xp = px, Yp = cY(py, pz), Zp = cZ(py, pz);
      const cxT = T[0], cyT = -T[1] * se + T[2] * ce, czT = -T[1] * ce - T[2] * se, cxN = N[0], cyN = -N[1] * se + N[2] * ce, czN = -N[1] * ce - N[2] * se, cxU = U[0], cyU = -U[1] * se + U[2] * ce, czU = -U[1] * ce - U[2] * se;
      const lf = poolAt(px, py) * (0.85 + 0.15 * beamAt(px, py, pz));
      let x0 = G, x1 = -1, y0 = G, y1 = -1;
      const msFoc = MS * FOC, t0 = T[0], t1 = T[1], t2 = T[2], n0 = N[0], n1 = N[1], n2 = N[2], u0 = U[0], u1 = U[1], u2 = U[2];
      const hv0 = HV[0], hv1 = HV[1], hv2 = HV[2], ambL = LT.amb, difL = LT.dif, rmpAll = m.RMP;
      const isEve = glow || lightName === 'Lamp-Lit Evening', isTier3 = sp.tier === 3, jetT = t * 20;
      const run = (pts, mats) => {
        const len = pts.length;
        for (let k = 0, j = 0; k < len; k += 6, j++) {
          const u = pts[k], v = pts[k + 1], hh = pts[k + 2];
          const Z = Zp + u * czT + v * czN + hh * czU, invZ = 1 / Z;
          const ix = (100 + msFoc * (Xp + u * cxT + v * cxN + hh * cxU) * invZ) | 0;
          const iy = (CYS - FOC * (Yp + u * cyT + v * cyN + hh * cyU) * invZ) | 0;
          if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
          const i = iy * G + ix; if (Z >= FZ[i]) continue;
          const mt = mats[j]; let col;
          if (mt === MAT.HEAD) col = isEve ? 0xffc8f8ff : 0xffb0e0f0;
          else if (mt === MAT.TAIL) col = 0xff3020d8;
          else if (mt === MAT.JET) col = (Math.floor(jetT + u) & 1) ? 0xff40c8ff : 0xff80f0ff;
          else {
            const nu2 = pts[k + 3], nv2 = pts[k + 4], nh2 = pts[k + 5];
            const nx = t0 * nu2 + n0 * nv2 + u0 * nh2, ny = t1 * nu2 + n1 * nv2 + u1 * nh2, nz = t2 * nu2 + n2 * nv2 + u2 * nh2;
            const d = nx * LX + ny * LY + nz * LZ, l = (ambL + difL * (d > 0 ? d : 0)) * lf;
            const rmp = rmpAll[mt]; let idx = l < 0.5 ? 0 : l < 0.7 ? 1 : l < 0.92 ? 2 : l < 1.12 ? 3 : 4;
            if (mt !== MAT.TYRE && mt !== MAT.TRIM && mt !== MAT.CHASSIS && (nx * hv0 + ny * hv1 + nz * hv2) > (mt === MAT.GLASS || isTier3 ? 0.9 : 0.955)) idx = 5;
            col = rmp[idx];
          }
          if (ghostMode) { const v0 = FB[i], l2 = (((col & 255) + ((col >> 8) & 255) + ((col >> 16) & 255)) * (1 / 3)) * 0.5 + 120; FB[i] = (0xff000000 | (Math.min(255, ((v0 >> 16) & 255) * 0.45 + l2 * 0.75) << 16) | (Math.min(255, ((v0 >> 8) & 255) * 0.45 + l2 * 0.68) << 8) | Math.min(255, (v0 & 255) * 0.45 + l2 * 0.6)) >>> 0; continue; }
          FB[i] = col; FZ[i] = Z; FID[i] = id;
          if (ix < x0) x0 = ix; if (ix > x1) x1 = ix; if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
        }
      };
      run(m.pts, m.mats);
      if (U[2] < 0.5) run(m.bot, m.bmat);
      if (!ghostMode) boxes.push([x0, y0, x1, y1, id, m.outline, sp]);
      const c0 = [(100 + MS * FOC * Xp / Zp), CYS - FOC * Yp / Zp];
      return c0;
    }
    const outlines = () => {
      for (const [x0, y0, x1, y1, id, oc] of boxes) for (let iy = Math.max(0, y0 - 1); iy <= Math.min(G - 1, y1 + 1); iy++) for (let ix = Math.max(0, x0 - 1); ix <= Math.min(G - 1, x1 + 1); ix++) {
        const i = iy * G + ix; if (FID[i] === id || FID[i] === 255) continue;
        let near = false;
        if (ix > 0 && FID[i - 1] === id && FZ[i - 1] < FZ[i]) near = true; else if (ix < G - 1 && FID[i + 1] === id && FZ[i + 1] < FZ[i]) near = true; else if (iy > 0 && FID[i - G] === id && FZ[i - G] < FZ[i]) near = true; else if (iy < G - 1 && FID[i + G] === id && FZ[i + G] < FZ[i]) near = true;
        if (near) { FB[i] = oc; FID[i] = 255; }
      }
    };

    // ---- play state ----
    const snd = c.sound, flyers = [];
    const human = { throttle: 0, active: false, lastIn: -99 };
    let lapFlashT = -9, pressOnTarget = false, wasDown = false, banner = null, tag = null, cups = [], flagT = -9, confetti = [], sparks = [], liveRace = false, recBeat = false;
    const RACE_LAPS = FAM === 'Grand Tour' ? 3 : 5;
    const ghost = GHOST ? makeRacer(recordCar.i, 0, startS(0) - 8) : null;
    if (ghost) ghost.nerve = 0.95;
    // the race: free running until you hold, then the lights, five laps, the result
    const race = { st: 'free', t0: -9, wins: 0, upgrade: -1 }, pops = [];
    const jersey = c.type.face('jersey');
    // run the opening a few seconds in so the tiles open mid-race
    for (let n = 0; n < 60 * 3; n++) { simT += 1 / 60; for (const q of racers) stepRacer(q, 1 / 60, null); }
    for (const q of racers) { q.laps = 0; q.lapT = -1; }
    const scrPos = (x, y, z) => proj(x, y, z);
    function drawText(face, str, x, y, col, shadow) { if (shadow) { a.fillStyle = shadow; face.draw(a, str, x + 1, y + 1, { align: 'center' }); } a.fillStyle = col; face.draw(a, str, x, y, { align: 'center' }); }
    const tagFor = sp => [sp.name, TIERWORD[sp.ct] + (sp.hot ? ' · hot motor' : '')];
    // Cache static parked pit-bay cars (never move unless swapped in/out; saves ~70% of drawCar work!)
    let _parkedKey = '', _parkedPx = null, _parkedBoxes = null, _parkedShown = null;
    function getParkedCache(t) {
      let key = '';
      for (let b = 0; b < parked.length; b++) key += parked[b] + ',';
      if (key === _parkedKey && _parkedPx) return;
      _parkedKey = key;
      const pIdx = [], pCol = [], pZ = [], pFid = [], pSh = [], pBoxes = [], pShown = [];
      FB.set(SC); FZ.set(SZ); FID.fill(0); boxes.length = 0;
      parked.forEach((spi, b) => {
        if (spi < 0 || !bays[b]) return;
        const sp = SPEC[spi];
        if (sp.body === 'jet') return; // jet flame animates
        const pose = bayPose(bays[b]);
        const sc = drawCar(sp, pose, 10 + b, t, false);
        pShown.push({ sp, sc, bay: b });
      });
      for (let i = 0; i < G * G; i++) {
        if (FID[i]) { pIdx.push(i); pCol.push(FB[i]); pZ.push(FZ[i]); pFid.push(FID[i]); }
        else if (FB[i] !== SC[i]) pSh.push(i);
      }
      for (const bx of boxes) pBoxes.push(bx);
      _parkedPx = { i: Int32Array.from(pIdx), c: Uint32Array.from(pCol), z: Float32Array.from(pZ), f: Uint8Array.from(pFid), sh: Int32Array.from(pSh) };
      _parkedBoxes = pBoxes; _parkedShown = pShown;
    }
    function draw(t) {
      getParkedCache(t);
      FB.set(SC); FZ.set(SZ); FID.fill(0); boxes.length = 0;
      const shown = [];
      racers.forEach((q, ri) => { const pose = poseOf(q); if (!pose) return; const sc = drawCar(q.sp, pose, ri + 1, t, false); shown.push({ q, sc, pose, ri }); });
      if (ghost && ghost.mode === 'slot') drawCar(ghost.sp, poseOf(ghost), 40, t, false, true);
      // Replay cached static parked cars in ~0.005ms (respecting Z-buffer against racers!)
      {
        const pk = _parkedPx, sh = pk.sh, pi = pk.i, pc = pk.c, pz = pk.z, pf = pk.f;
        for (let k = 0; k < sh.length; k++) { const idx = sh[k]; if (!FID[idx]) FB[idx] = darken(FB[idx], 0.6); }
        for (let k = 0; k < pi.length; k++) { const idx = pi[k]; if (pz[k] < FZ[idx]) { FB[idx] = pc[k]; FZ[idx] = pz[k]; FID[idx] = pf[k]; } }
        for (const bx of _parkedBoxes) boxes.push(bx);
        for (const ps of _parkedShown) shown.push(ps);
      }
      parked.forEach((spi, b) => { if (spi < 0 || !bays[b]) return; const sp = SPEC[spi]; if (sp.body !== 'jet') return; const pose = bayPose(bays[b]); const sc = drawCar(sp, pose, 10 + b, t, false); shown.push({ sp, sc, bay: b }); });
      for (const f of flyers) {
        const to = bayPose(bays[f.b]), u = sstep(f.t), ar = Math.sin(f.t * Math.PI) * 26;
        const Pp = [0, 1, 2].map(k => f.from.P[k] + (to.P[k] - f.from.P[k]) * u + (k === 2 ? ar : 0));
        const B = ortho([0, 1, 2].map(r => [0, 1, 2].map(k => f.from.B[r][k] + (to.B[r][k] - f.from.B[r][k]) * u)));
        drawCar(f.sp, { P: Pp, B }, 30, t, false);
      }
      outlines();
      // sparks and flames behind fast cars, confetti
      for (const p of sparks) { const q = proj(p.x, p.y, p.z); const ix = q[0] | 0, iy = q[1] | 0; if (ix >= 0 && iy >= 1 && ix < G - 1 && iy < G && q[2] < FZ[iy * G + ix] + 0.5) { FB[iy * G + ix] = p.c; if (p.smoke && p.life > 0.15) { FB[iy * G + ix + 1] = p.c; if (p.life > 0.3) FB[(iy - 1) * G + ix] = p.c; } } }
      const lampKeep = LAMP ? LAMP.px.filter(p => FB[p[0]] === p[1]) : null;
      postLight();
      if (lampKeep) for (const p of lampKeep) FB[p[0]] = p[1];
      if (LT.night && !LEG) for (const s of shown) if (s.q && s.q.mode === 'slot') {
        const { P: Pp, B } = s.pose, [T, N] = B;
        for (let d = 6; d < 40; d += 1.5) for (let w = -d * 0.28; w <= d * 0.28; w += 1) {
          const q = proj(Pp[0] + T[0] * d + N[0] * w, Pp[1] + T[1] * d + N[1] * w, Pp[2] + T[2] * d + N[2] * w + 0.3), ix = q[0] | 0, iy = q[1] | 0;
          if (ix < 0 || iy < 0 || ix >= G || iy >= G) continue;
          const i = iy * G + ix; if (FID[i]) continue; const f = (1 - d / 40) * (1 - Math.abs(w) / (d * 0.3 + 0.5)), v = FB[i];
          FB[i] = (0xff000000 | (Math.min(255, ((v >> 16) & 255) + 70 * f) << 16) | (Math.min(255, ((v >> 8) & 255) + 96 * f) << 8) | Math.min(255, (v & 255) + 110 * f)) >>> 0;
        }
      }
      if (LEG) LEG.transformFB(t, shown);
      img.data && a.putImageData(img, 0, 0);
      a.drawImage(nearCv, LEG ? LEG.hDx : 0, LEG ? LEG.hDy : 0);
      { const hp = Math.max(0, 1 - (t - HERO.hop) / 0.5), lift = Math.round(Math.sin(hp * Math.PI) * 7 * hp); a.drawImage(heroCv, LEG ? LEG.hDx : 0, (LEG ? LEG.hDy : 0) - lift); }
      for (const p of confetti) { a.fillStyle = p.col; a.fillRect(Math.round(p.x), Math.round(p.y), Math.sin(p.ph + t * 12) > 0 ? 2 : 1, 1); }
      // a glint that runs over a super-rare car's chrome or gold
      for (const bx of boxes) { const spx = bx[6]; if (!spx || spx.ct < 2 || bx[2] < bx[0]) continue; const tt = t * 1.4 + spx.i * 0.37, ph = tt % 1; if (ph > 0.3) continue; const k = Math.floor(tt), x = bx[0] + 2 + (k * 7919) % Math.max(1, bx[2] - bx[0] - 3), y = bx[1] + 1 + (k * 104729) % Math.max(1, bx[3] - bx[1] - 3), r = ph > 0.08 && ph < 0.22 ? 2 : 1; a.fillStyle = '#fffbe8'; a.fillRect(x, y - r, 1, 2 * r + 1); a.fillRect(x - r, y, 2 * r + 1, 1); }
      // your pennant
      for (const s of shown) if (s.q && s.ri === 0) {
        const { P: Pp, B } = s.pose, m = s.q.sp.mdl, bx = Pp[0] - B[0][0] * (m.L / 2 - 2.5), by = Pp[1] - B[0][1] * (m.L / 2 - 2.5), bz = Pp[2] - B[0][2] * (m.L / 2 - 2.5) + 4;
        const pp = proj(bx + B[2][0] * 1, by + B[2][1], bz), fx = Math.round(pp[0]), fy = Math.round(pp[1]);
        // a proper racing pennant on a tall whip aerial, big enough to follow your car round the track at tile size:
        // a dark edge so it reads on any floor, a lit top, and it streams and flutters with your speed
        const wv = Math.floor(t * (8 + Math.min(10, s.q.v / 12))) % 3, PH = 10, FL = [[0, 5], [0, 5], [1, 4], [1, 3], [2, 2], [2, 1]];
        a.fillStyle = '#1a1418'; a.fillRect(fx - 1, fy - PH - 1, 3, PH + 2);
        for (let i = 0; i < FL.length - (wv === 2 ? 1 : 0); i++) { const [o, h] = FL[i], dy = wv === 1 && i > 2 ? 1 : 0; a.fillRect(fx + 1 + i, fy - PH - 1 + o + dy, 2, h + 2); }
        a.fillStyle = '#f4f0e8'; a.fillRect(fx, fy - PH, 1, PH + 1);
        for (let i = 0; i < FL.length - (wv === 2 ? 1 : 0); i++) { const [o, h] = FL[i], dy = wv === 1 && i > 2 ? 1 : 0; a.fillStyle = LEG ? LEG.penCol[0] : '#ff3a5a'; a.fillRect(fx + 1 + i, fy - PH + o + dy, 1, h); a.fillStyle = LEG ? LEG.penCol[1] : '#ff9aaa'; a.fillRect(fx + 1 + i, fy - PH + o + dy, 1, 1); }
        a.fillStyle = '#ffffff'; a.fillRect(fx, fy - PH - 1, 1, 1);
      }
      // the lap tower's display
      if (PIT) {
        const cx = PIT.tx + TOWW / 2, f0 = proj(cx, PIT.y0 + PITD - 3, 23), f1 = proj(cx, PIT.y0 + PITD - 3, 10);
        const me = racers[0], lap = Math.min(RACE_LAPS, me.laps + 1);
        const flash = t - (me.lapFlash || -9) < 1.2 && Math.floor(t * 6) % 2;
        a.fillStyle = flash ? '#ffe070' : (LEG ? LEG.towerCol[0] : '#7cf0a0'); byt.draw(a, 'LAP', Math.round(f0[0]), Math.round(f0[1]) + 4, { align: 'center' });
        a.fillStyle = flash ? '#ffe070' : (LEG ? LEG.towerCol[1] : '#f0f4f0'); byt.draw(a, lap + '/' + RACE_LAPS, Math.round(f0[0]), Math.round(f0[1]) + 9, { align: 'center' });
        if (me.best < 1e8) { a.fillStyle = LEG ? LEG.towerCol[2] : '#f0b040'; byt.draw(a, me.best.toFixed(1), Math.round(f1[0]), Math.round(f1[1]) + 1, { align: 'center' }); }
        // cups won, on the pit wall
        cups.forEach((cu, j) => { const p = proj(PIT.x0 + 4 + j * 6, PIT.y0 + 1.5, 5.4), x = Math.round(p[0]), y = Math.round(p[1]); const g2 = cu.gold ? ['#fff4a8', '#e8b830', '#8a5a10'] : ['#ffffff', '#b8c0cc', '#5a6270']; a.fillStyle = g2[2]; a.fillRect(x - 2, y - 5, 5, 4); a.fillRect(x - 1, y - 1, 3, 1); a.fillRect(x - 2, y, 5, 1); a.fillStyle = g2[1]; a.fillRect(x - 1, y - 5, 3, 3); a.fillStyle = g2[0]; a.fillRect(x - 1, y - 5, 1, 2); });
      }
      // the bandsman from Tin Regiment at the line: red coat, bearskin, the chequered flag up and waving hard for a win
      if (MARSHAL) {
        const k = startK, p = proj(P.x[k] + NX[k] * (HWT + 7), P.y[k] + NY[k] * (HWT + 7), CZ[k]), x = Math.round(p[0]), y = Math.round(p[1]), hard = t - flagT < 2.4 || t - lapFlashT < 0.6;
        const Rr = (xx, yy, w, h, col) => { a.fillStyle = col; a.fillRect(x + xx, y + yy, w, h); };
        Rr(-4, -1, 9, 2, '#2a5a2a'); Rr(-4, -1, 9, 1, '#4a8a3a'); Rr(-3, 1, 9, 1, 'rgba(0,0,0,0.3)');
        Rr(-2, -7, 2, 6, '#1e2a4a'); Rr(1, -7, 2, 6, '#141e38'); Rr(-2, -2, 2, 1, '#14121a'); Rr(1, -2, 2, 1, '#14121a');
        Rr(-3, -13, 7, 7, '#b8262a'); Rr(-3, -13, 1, 7, '#e05a4a'); Rr(3, -13, 1, 7, '#7a1418'); Rr(0, -12, 1, 5, '#f2d24a'); Rr(-3, -13, 7, 1, '#f2e6c8');
        Rr(-1, -16, 3, 3, '#f0c8a0'); Rr(-2, -21, 5, 5, '#14121a'); Rr(-2, -21, 1, 5, '#3a3848'); Rr(2, -18, 1, 2, '#c8302a');
        const wv = hard ? Math.sin(t * 16) : Math.sin(t * 3) * 0.5, px2 = 5, py2 = -22 + Math.round(wv);
        Rr(4, -12, 1, 2, '#f0c8a0'); for (let yy = py2; yy < -11; yy++) Rr(px2, yy, 1, 1, '#c8b896');
        for (let fy = 0; fy < 4; fy++) for (let fx = 0; fx < 6; fx++) Rr(px2 + 1 + fx, py2 + fy + Math.round(Math.sin(fx * 0.9 - t * (hard ? 14 : 4)) * 0.8), 1, 1, (fx + fy) % 2 ? '#141418' : '#f4f2ec');
      }
      // the chequered flag at the line when a race is won
      if (t - flagT < 2.4) {
        const k = startK, p = proj(P.x[k] + NX[k] * (HWT + 1.6), P.y[k] + NY[k] * (HWT + 1.6), CZ[k] + 22), x = Math.round(p[0]), y = Math.round(p[1]);
        a.fillStyle = '#d8d4c8'; a.fillRect(x, y - 2, 1, 9);
        for (let fy = 0; fy < 4; fy++) for (let fx = 0; fx < 6; fx++) { const wv = Math.round(Math.sin(fx * 0.9 - t * 14) * 0.8); a.fillStyle = (fx + fy) % 2 ? '#141418' : '#f4f2ec'; a.fillRect(x + 1 + fx, y - 2 + fy + wv, 1, 1); }
      }
      if (LEG) LEG.overlay2D(t, shown);
      // the start lights and the GO, then lap and place while you race
      const outl = (face, str, x, y, col, al) => { a.fillStyle = '#141018'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) face.draw(a, str, x + dx, y + dy, { align: al || 'left' }); a.fillStyle = col; face.draw(a, str, x, y, { align: al || 'left' }); };
      if (race.st === 'count' || (race.st === 'race' && t - race.t0 < 0.7)) {
        const ct = t - race.t0, n2 = Math.floor(ct / 0.8);
        for (let i = 0; i < 3; i++) { const cx = 84 + i * 16, cy = 30, on = race.st === 'race' ? 2 : n2 >= i ? 1 : 0; a.fillStyle = '#141018'; a.fillRect(cx - 6, cy - 6, 13, 13); for (let j = -4; j <= 4; j++) for (let k2 = -4; k2 <= 4; k2++) if (j * j + k2 * k2 <= 18) { a.fillStyle = on === 2 ? (j + k2 < -3 ? '#c8ffc0' : '#3ad04a') : on ? (j + k2 < -3 ? '#ffc0b0' : '#e8302a') : '#3a2a2a'; a.fillRect(cx + k2, cy + j, 1, 1); } }
        if (race.st === 'race') outl(jersey, 'GO!', 100, 56, '#7cf088', 'center');
        else outl(jersey, '' + (3 - Math.min(2, n2)), 100, 56, '#fff4d0', 'center');
      }
      if ((race.st === 'race' || race.st === 'done') && human.active) {
        const me = racers[0], op = racers[1], lap = Math.min(RACE_LAPS, me.laps + 1), first = me.dist >= op.dist;
        outl(tiny, 'LAP ' + lap + '/' + RACE_LAPS, 4, 9, '#f4f0e4');
        outl(tiny, first ? 'P1' : 'P2', 4, 18, first ? '#ffd040' : '#ff9a8a');
        if (race.wins) outl(micro, 'WINS ' + race.wins, 4, 26, '#c8e0ff');
      } else if (race.st === 'free' && c.input.inside && !c.input.down && Math.floor(t * 1.5) % 2) outl(tiny, 'Hold to race', 100, 12, '#fff4d0', 'center');
      for (const pp of pops) if (t - pp.t < 1.1) outl(tiny, pp.text, Math.round(pp.x), Math.round(pp.y - (t - pp.t) * 10), '#a8ffb0', 'center');
      // the name tag
      const lbl = banner && t < banner.until ? banner : tag;
      if (lbl) {
        const w = Math.max(tiny.width(lbl.text), lbl.sub ? micro.width(lbl.sub) + 8 : 0) + 6, hh2 = lbl.sub ? 17 : 10;
        const x = Math.max(1, Math.min(G - w - 1, Math.round(lbl.x - w / 2))), y = Math.max(1, Math.min(G - hh2 - 1, Math.round(lbl.y - hh2)));
        const tcl = lbl.tier !== undefined ? TIER[TIERS[lbl.tier]][0] : null;
        a.fillStyle = tcl || '#141418'; a.fillRect(x - 1, y - 1, w + 2, hh2 + 2); a.fillStyle = tcl ? '#1e1a24' : lbl.gold ? '#fff0b0' : '#f6f2e8'; a.fillRect(x, y, w, hh2);
        a.fillStyle = tcl || '#24242c'; tiny.draw(a, lbl.text, x + 3, y + 7);
        if (lbl.sub) { a.fillStyle = tcl ? '#a8a2b0' : '#6a6070'; micro.draw(a, lbl.sub, x + 3, y + 14); }
        if (lbl.tier === 3) { a.fillStyle = '#ffffff'; for (const [gx, gy] of [[x - 2, y - 2], [x + w + 1, y - 2], [x - 2, y + hh2 + 1], [x + w + 1, y + hh2 + 1]]) a.fillRect(gx, gy, 1, 1); }
      }
      ctx.imageSmoothingEnabled = false;
      // the art fills the whole canvas at any size (a whole-number zoom left a black frame round a 200-px picture at 320)
      ctx.drawImage(art, 0, 0, S, S);
      return shown;
    }
    const toArt = (u, v) => [u * G, v * G];
    const inHero = (x, y) => { const hx = x - (LEG ? LEG.hDx : 0), hy = y - (LEG ? LEG.hDy : 0); return hx >= HERO.box[0] && hx <= HERO.box[2] && hy >= HERO.box[1] && hy <= HERO.box[3]; };
    const heroTag = () => { const sp = HERO.sp; return { text: sp.name, sub: TIERWORD[sp.ct] + ' · rarest in the box', tier: sp.ct, x: (HERO.car[0] + HERO.car[2]) / 2 + (LEG ? LEG.hDx : 0), y: HERO.car[1] - 2 + (LEG ? LEG.hDy : 0) }; };
    let lastShown = draw(0);
    const hitCar = (x, y) => { let best2 = null, bd = 13; for (const s of lastShown) { const d = Math.hypot(s.sc[0] - x, s.sc[1] - y - 2); if (d < bd) { bd = d; best2 = s; } } return best2; };
    function swapIn(b) {
      const q = racers[0], spi = parked[b], pose = poseOf(q) || { P: [0, 0, 0], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
      // your car goes to the bay; the bay's car is lifted onto your lane
      const old = q.sp.i;
      const p = laneAt(0, q.mode === 'slot' ? q.s : (q.sOff !== undefined ? q.sOff - 14 : q.s)), F = frameAt(p.k);
      racers[0] = makeRacer(spi, 0, q.mode === 'slot' ? q.s : (q.sOff !== undefined ? q.sOff - 14 : q.s));
      const nq = racers[0]; nq.mode = 'lift'; nq.t = 0; nq.dur = 0.8; nq.from = bayPose(bays[b]); nq.toBay = undefined; nq.laps = q.laps; nq.lapT = q.lapT; nq.best = 1e9;
      flyers.push({ sp: SPEC[old], from: { P: pose.P.slice(), B: pose.B.map(v => v.slice()) }, b, t: 0 });
      parked[b] = -1; void F;
    }
    function startCountdown(t) {
      race.st = 'count'; race.t0 = t; human.active = true; human.lastIn = t; liveRace = true;
      // the first race is against the slowest car in the box; each win brings the next faster one
      if (!race.started) { race.started = true; let bb = -1, bv = racers[1].sp.vmax; parked.forEach((spi, b) => { if (spi >= 0 && SPEC[spi].vmax < bv) { bv = SPEC[spi].vmax; bb = b; } }); if (bb >= 0) race.upgrade = bb; }
      if (race.upgrade >= 0 && parked[race.upgrade] >= 0) { const b = race.upgrade, ns = parked[b]; parked[b] = racers[1].sp.i; racers[1] = makeRacer(ns, 1, startS(1)); banner = { text: 'Your rival brings ' + SPEC[ns].name, sub: TIERWORD[SPEC[ns].ct], tier: SPEC[ns].ct, x: 100, y: 72, until: t + 2.4 }; }
      race.upgrade = -1;
      for (let ri = 0; ri < 2; ri++) { const old = racers[ri], nq = makeRacer(old.sp.i, ri, startS(ri) + (ri ? 0 : 2)); nq.best = old.best; racers[ri] = nq; }
      if (ghost) { ghost.s = startS(0) - 6; ghost.v = 0; ghost.mode = 'slot'; ghost.dist = 0; }
      [0, 0.8, 1.6].forEach(at => snd.note(69, { dur: 0.14, vel: 0.1, wave: 'square', cutoff: 1800, at })); snd.note(81, { dur: 0.4, vel: 0.12, wave: 'square', cutoff: 2400, at: 2.4 });
    }
    return (t, dt) => {
      const h = Math.min(0.05, Math.max(0.001, dt || 0.016));
      const inp = c.input; tag = null;
      let px = -1, py = -1;
      if (inp.inside) { [px, py] = toArt(inp.x, inp.y); const s = hitCar(px, py); if (s && !((race.st === 'race' || race.st === 'count') && s.q)) { const sp = s.q ? s.q.sp : s.sp; const [n1, n2] = tagFor(sp); tag = { text: n1, sub: n2 + (s.bay !== undefined ? ' · tap to race it' : ''), tier: sp.ct, x: s.sc[0], y: s.sc[1] - 9 }; } }
      if (inp.inside && inHero(px, py)) tag = heroTag();
      if (inp.down && !wasDown) { const s = hitCar(px, py); pressOnTarget = inHero(px, py) || !!s && (s.bay !== undefined || (s.q && s.q.mode === 'air')); }
      wasDown = inp.down;
      for (const tp of inp.taps()) {
        const [x, y] = toArt(tp.x, tp.y); human.lastIn = t;
        if (LEG) { LEG.pings.push({ x, y, t }); if (LEG.pings.length > 8) LEG.pings.shift(); }
        // the hero car: it hops on its wheels with a rev and a puff of dust, and says what it is
        if (inHero(x, y)) {
          HERO.hop = t; const sp = HERO.sp, [l0, , r0, b0] = HERO.car;
          [43, 50, 55].forEach((m, j) => snd.note(m + sp.tier * 2, { dur: 0.09, vel: 0.1, wave: 'sawtooth', cutoff: 900 + j * 500, at: j * 0.05 })); snd.hit('click', 0.3);
          for (let j = 0; j < 12; j++) confetti.push({ x: l0 + (r0 - l0) * (j % 6) / 5, y: b0 - 1, vx: (j % 6 - 2.5) * 9, vy: -14 - (j % 3) * 6, col: j % 2 ? '#e8e0d0' : '#c8c0b4', life: 0.55, ph: j });
          banner = Object.assign(heroTag(), { until: t + 2.2 });
          continue;
        }
        const s = hitCar(x, y);
        if (s && s.bay !== undefined && racers[0].mode !== 'lift' && !flyers.length) { swapIn(s.bay); snd.hit('click', 0.4); [67, 71, 74, 79].forEach((m, j) => snd.note(m + s.sp.tier * 2, { dur: 0.1, vel: 0.12, wave: 'triangle', at: j * 0.06 })); banner = { text: s.sp.name, sub: TIERWORD[s.sp.ct] + ' · on the track', tier: s.sp.ct, x: s.sc[0], y: s.sc[1] - 9, until: t + 2.2 }; continue; }
        if (s && s.q) {
          const q = s.q;
          if (q.mode === 'air') { liftBack(q); snd.note(62, { dur: 0.08, vel: 0.12, wave: 'square', cutoff: 900 }); continue; }
        }
        // anywhere else: a blip of throttle
        if (race.st === 'free' || (race.st === 'done' && t - race.t0 > 1.2)) { startCountdown(t); continue; }
        human.blip = t; human.active = true; liveRace = true; snd.note(48, { dur: 0.08, vel: 0.07, wave: 'sawtooth', cutoff: 700 });
      }
      if (inp.down && !pressOnTarget && (race.st === 'free' || (race.st === 'done' && t - race.t0 > 1.2))) startCountdown(t);
      if (inp.down && !pressOnTarget) { human.active = true; liveRace = true; human.lastIn = t; human.throttle = Math.min(1, human.throttle + h * 3.2); }
      else human.throttle = t - (human.blip || -9) < 0.25 ? Math.max(human.throttle, 0.7) : Math.max(0, human.throttle - h * 5);
      if (human.active && t - human.lastIn > 5 && !inp.down) { human.active = false; if (race.st !== 'free') race.st = 'free'; }
      if (race.st === 'count' && t - race.t0 >= 2.4) { race.st = 'race'; race.t0 = t; }
      if (race.st === 'done' && t - race.t0 > 6) race.st = 'free';
      // simulate in fixed steps
      let n = 0;
      while (n < 4) {
        const step = Math.min(1 / 60, h - n / 60); if (step <= 1e-4) break; n++;
        simT += step;
        if (race.st === 'count') continue;
        if (ghost) stepRacer(ghost, step, null);
        racers.forEach((q, ri) => {
          const drive = ri === 0 && human.active ? human : null;
          const wasOn = q.mode === 'slot';
          const r = stepRacer(q, step, drive);
          if (r === 'off' && wasOn && ri === 0 && human.active) { snd.hit('noise', 0.25, { cutoff: 900, dur: 0.25 }); snd.note(38, { dur: 0.2, vel: 0.12, wave: 'sawtooth', cutoff: 500 }); }
          if (r === 'landed' && human.active && ri === 0) snd.hit('click', 0.2);
          if (ri === 0 && q.slideStart && q.mode === 'slot' && simT - q.slideT > 0.25) { if (q.slideT - q.slideStart > 0.12 && human.active) { const pp = proj(...poseOf(q).P); pops.push({ text: 'Saved it!', x: pp[0], y: pp[1] - 8, t }); if (pops.length > 3) pops.shift(); snd.note(76, { dur: 0.08, vel: 0.08, wave: 'triangle' }); snd.note(83, { dur: 0.12, vel: 0.08, wave: 'triangle', at: 0.07 }); } q.slideStart = 0; }
          if (r === 'line') {
            if (q.lapT >= 0) {
              const lt = simT - q.lapT; q.last = lt; q.laps++; lapFlashT = t;
              if (lt < q.best) q.best = lt;
              if (ri === 0) { q.lapFlash = t; if (human.active) { snd.note(84, { dur: 0.06, vel: 0.1, wave: 'triangle' }); } }
              if (ri === 0 && human.active && lt < record && !recBeat) { recBeat = true; cups.push({ gold: true }); if (cups.length > 7) cups.shift(); banner = { text: 'Track record! ' + lt.toFixed(2) + ' s', sub: 'Gold cup on the pit wall', tier: 3, x: 100, y: 40, until: t + 3, gold: true }; [76, 81, 84, 88, 93].forEach((m, j) => snd.note(m, { dur: 0.16, vel: 0.15, wave: 'square', cutoff: 2600, at: j * 0.08 })); for (let j = 0; j < 60; j++) confetti.push({ x: 100, y: 40, vx: Math.cos(j * 2.4) * (20 + j % 7 * 6), vy: Math.sin(j * 2.4) * (20 + j % 5 * 6) - 30, col: ['#f4c430', '#fff4a8', '#e8402a', '#3a7ad0', '#f8f4e8'][j % 5], life: 2.4, ph: j }); }
              q.nerve = lapNerve(q, q.laps); if (ri === 1 && q.nerve < 1) q.nerve = Math.min(0.995, q.nerve + 0.012 * race.wins);
              if (q.laps >= RACE_LAPS) {
                // a race is won
                flagT = t; raceN++;
                const mine = ri === 0;
                const other = racers[1 - ri], margin = q.dist - other.dist;
                if (race.st === 'race') { race.st = 'done'; race.t0 = t; }
                if (mine && human.active) {
                  race.wins++;
                  { let bb = -1, bv = 1e9; parked.forEach((spi, b) => { if (spi >= 0 && SPEC[spi].vmax > racers[1].sp.vmax && SPEC[spi].vmax < bv) { bv = SPEC[spi].vmax; bb = b; } }); race.upgrade = bb; }
                }
                if (mine && human.active) { cups.push({ gold: false }); if (cups.length > 7) cups.shift(); banner = { text: margin < 24 ? 'Photo finish! You win' : 'You win! ' + RACE_LAPS + ' laps', sub: race.upgrade >= 0 ? 'Next time your rival brings a faster car' : 'A cup for the pit wall', tier: 2, x: 100, y: 40, until: t + 2.8 }; [67, 72, 76, 79, 84].forEach((m, j) => snd.note(m, { dur: 0.18, vel: 0.15, wave: 'square', cutoff: 2400, at: j * 0.09 })); const p = scrPos(...poseOf(q).P); for (let j = 0; j < 40; j++) confetti.push({ x: p[0], y: p[1] - 6, vx: Math.cos(-Math.PI / 2 + ((j * 0.618) % 1 - 0.5) * 2.4) * (30 + j % 7 * 5), vy: Math.sin(-Math.PI / 2 + ((j * 0.618) % 1 - 0.5) * 2.4) * (30 + j % 7 * 5), col: ['#e8402a', '#f4c430', '#3a7ad0', '#f8f4e8', '#4aa84a'][j % 5], life: 2, ph: j }); }
                else if (human.active) { banner = { text: margin < 30 ? 'So close! No. ' + q.sp.num + ' by a nose' : 'No. ' + q.sp.num + ' takes it', sub: 'Hold for the next race', tier: q.sp.ct, x: 100, y: 40, until: t + 2.6 }; snd.note(55, { dur: 0.25, vel: 0.1, wave: 'triangle' }); if (margin < 30) snd.note(52, { dur: 0.35, vel: 0.1, wave: 'triangle', at: 0.2 }); }
                for (const o of racers) { o.laps = 0; o.lapT = -1; }
              }
            }
            q.lapT = simT;
          }
        });
      }
      // swaps in flight: your old car back to its bay
      for (let i = flyers.length - 1; i >= 0; i--) { const f = flyers[i]; f.t += h / 0.8; if (f.t >= 1) { parked[f.b] = f.sp.i; flyers.splice(i, 1); } }
      // sparks from a hot motor or a super-rare car at speed, and a jet's flame
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.life -= h; p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; p.vz -= (p.smoke ? -6 : 80) * h; if (p.life <= 0 || p.z < 0) sparks.splice(i, 1); }
      racers.forEach(q => {
        if (q.mode !== 'slot' || sparks.length > 60) return;
        const fast = q.sp.tier === 3 || q.sp.hot;
        if (!fast || q.v < 70) return;
        const pose = poseOf(q), [T] = pose.B, m = q.sp.mdl, bx = pose.P[0] - T[0] * m.L / 2, by = pose.P[1] - T[1] * m.L / 2, bz = pose.P[2] + 0.5;
        const ph = Math.floor(t * 30 + q.sp.i * 7);
        if (ph % 2 === 0) sparks.push({ x: bx, y: by, z: bz, vx: -T[0] * 30 + ((ph * 37) % 11 - 5) * 3, vy: -T[1] * 30 + ((ph * 53) % 11 - 5) * 3, vz: 14 + (ph % 5) * 4, life: 0.25, c: (ph % 3 ? 0xff50d0ff : 0xffc0f8ff) >>> 0 });
      });
      // your tyres at the limit: smoke from the rear wheels and a squeal, so you can feel how hard to push
      { const q = racers[0];
        if (human.active && q.mode === 'slot' && sparks.length < 80) {
          const p = laneAt(0, q.s), slip = q.v * q.v * LN[0].K[p.i] / gripAt(0, p.i, q.sp);
          if (slip > 0.72) {
            const pose = poseOf(q), [T, N] = pose.B, m = q.sp.mdl, ph = Math.floor(t * 40);
            for (const sd of [-1, 1]) if ((ph + sd) % 2 === 0) sparks.push({ x: pose.P[0] - T[0] * m.L * 0.32 + N[0] * sd * 3, y: pose.P[1] - T[1] * m.L * 0.32 + N[1] * sd * 3, z: pose.P[2] + 1, vx: -T[0] * 8 + ((ph * 37) % 7 - 3) * 2, vy: -T[1] * 8 + ((ph * 53) % 7 - 3) * 2, vz: 10, life: 0.45, smoke: 1, c: (slip > 0.9 ? 0xffe8e8ec : 0xffb8b4b0) >>> 0 });
            if (Math.floor(t * 8) !== Math.floor((t - h) * 8)) snd.note(86 + Math.round(slip * 6), { dur: 0.06, vel: 0.025 + 0.03 * Math.min(1, slip - 0.72), wave: 'triangle', cutoff: 3200 });
          }
        }
      }
      for (let i = confetti.length - 1; i >= 0; i--) { const p = confetti[i]; p.vy += 60 * h; p.vx *= 1 - 1.5 * h; p.vy *= 1 - 1.5 * h; p.x += (p.vx + Math.sin(t * 5 + p.ph) * 5) * h; p.y += p.vy * h; p.life -= h; if (p.life <= 0) confetti.splice(i, 1); }
      // the engine's note while you drive
      if (human.active && inp.down && racers[0].mode === 'slot' && Math.floor(t * 10) !== Math.floor((t - h) * 10)) snd.note(30 + Math.round(racers[0].v / 6), { dur: 0.12, vel: 0.04, wave: 'sawtooth', cutoff: 600 + racers[0].v * 6 });
      lastShown = draw(t);
    };
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));

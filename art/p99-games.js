// Daily issue: from collections-replacements/lab/public/js/p99-games.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Games: friendly games drawn close and big in chunky cells: a ping pong rally, a bowling
// lane seen from behind the bowler, and a mini golf hole with bespoke obstacles. Each piece has rich
// standard variety, immediate tap & drag play, and 3 transformative Legendary editions.
// Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Rally and Roll' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal;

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

  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const wpickU = (g, u, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = u * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const wpickH = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const dstep = (Rm, v, x, y) => Rm[clamp(Math.floor(clamp(v, 0, 1) * (Rm.length - 1) + X.dith4(x, y)), 0, Rm.length - 1)];

  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(n - 1, Math.ceil(x1)); y1 = Math.min(n - 1, Math.ceil(y1));
    if (x1 < x0 || y1 < y0) return;
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x;
      if (s[i]) continue;
      if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (s[i]) { d[i] = s[i]; s[i] = 0; } }
  }
  function packOverlay(src) {
    const idx = [], col = [];
    for (let i = 0; i < src.length; i++) if (src[i]) { idx.push(i); col.push(src[i]); }
    return { idx: new Int32Array(idx), col: new Uint32Array(col) };
  }
  function blitOverlay(d, ov) {
    const idx = ov.idx, col = ov.col;
    for (let i = 0; i < idx.length; i++) d[idx[i]] = col[i];
  }
  function addGlow(g, cx, cy, r, c, strength) {
    const { n, d } = g;
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const rr = r * r;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d2 = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2;
      if (d2 >= rr) continue;
      const k = (1 - Math.sqrt(d2) / r) * strength;
      const i = y * n + x;
      d[i] = mix(d[i], c, k);
    }
  }

  const SKIN = [pal('#4a2a22 #7a4a38 #a8705a #c8947a #e2b89c'), pal('#3a2018 #62382a #8a5a42 #ac7c5e #c8a082'), pal('#24140e #42261a #64402c #845a40 #a27a5c')];
  const HAIR = [pal('#1a0e0a #2e1a12 #4a2c1c #6a4430 #8a6048'), pal('#0e0c14 #1a1824 #282636 #3c3a4c #545264'), pal('#3a1a0a #6e3416 #a0542a #c87a48 #e0a070'), pal('#4a3814 #7a6026 #a8884a #ccae72 #e6d09c')];

  // ============================================================================
  // 1. PING PONG
  // ============================================================================
  const PP_SHIRT = {
    Coral: pal('#3a1418 #6e2a2a #a8483c #d0705a #eaa088'),
    Teal: pal('#0c2628 #144446 #226a66 #48968a #88c0b0'),
    Mustard: pal('#36260a #664a14 #9c7628 #c8a04a #e6c886'),
    Navy: pal('#10162c #1c284c #2c3e70 #4c6296 #8098c0'),
    Lilac: pal('#261c36 #44345e #6a5690 #9282b6 #c0b2d8'),
    Moss: pal('#18220e #2c3e18 #46602a #6a8644 #9cb070'),
  };
  const PP_TABLE = {
    Green: pal('#0a1f1a #10342a #184c38 #22684a #34845c'),
    Blue: pal('#0b1630 #12264e #1a3a6e #26528e #386eaa'),
    Charcoal: pal('#12141c #1d202c #2a2f3e #3b4254 #525b70'),
    Terracotta: pal('#2e120e #4e2018 #743224 #9a4a36 #be684e'),
  };
  const PP_RUB = pal('#2e0a10 #5e141c #962228 #c4413a #e07a62');
  const PP_WOOD = pal('#3a200e #5e3a1a #8a5c2e #b4844a #d4ac74');
  const PP_SHORTS = pal('#10121e #1a1e30 #282e46 #3a425e #505a78');
  const PP_IRON = pal('#0c0e16 #161822 #242632 #363846 #4e5060');

  add({
    name: 'Ping Pong', countTraits: ["Table","Match","Detail","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to unleash an instant power smash with sparks; hold and drag to curve the ball with spin and sway the lamp.',
    recipe: 'Two players rally across a ping pong table in a garage, sunlit park, wood-paneled rec room, dusk rooftop, or gym hall, with varied tables, rallies, and details like a ball-tracking cat or flip scoreboard. Tap for an instant power smash; hold and drag to curve the ball with spin.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Ping Pong', ['Neon Arcade', 'Moonlit Dojo', 'Zero-G Orbital']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always consumed identically regardless of leg)
      const seed = R.int(1, 99999);
      const venueK = wpickU(g, mixU(seed, 17), 'Garage', [['Garage', 24], ['Park', 22], ['Rec Room', 20], ['Rooftop', 20], ['Gym Hall', 14]]);
      const lightOpts = venueK === 'Garage' || venueK === 'Rec Room'
        ? [['Lamp', 65], ['Warm Glow', 35]]
        : venueK === 'Rooftop'
          ? [['Golden Hour', 48], ['Twilight', 52]]
          : venueK === 'Gym Hall'
            ? [['Sunbeams', 65], ['Evening', 35]]
            : [['Sunny', 52], ['Golden Hour', 32], ['Twilight', 16]];
      const lightK = wpickU(g, mixU(seed, 29), 'Lamp', lightOpts);
      const tabK = wpickU(g, mixU(seed, 43), 'Green', [['Green', 38], ['Blue', 32], ['Charcoal', 18], ['Terracotta', 12]]);
      const matchK = wpickH(g, R, 'Steady', [['Steady', 44], ['Brisk', 28], ['Lob War', 18], ['Pro Spin', 10]]);
      const detailK = wpickH(g, R, 'Classic', [['Classic', 46], ['Scoreboard', 22], ['Spectator Cat', 17], ['Pennants', 10], ['Gold Ball', 5]]);
      const shirtNames = Object.keys(PP_SHIRT);
      let s1 = g.home ? 'Coral' : R.pick(shirtNames), s2 = g.home ? 'Teal' : R.pick(shirtNames);
      if (s2 === s1) s2 = shirtNames[(shirtNames.indexOf(s1) + 3) % shirtNames.length];
      const skins = g.home ? [0, 1] : [R.int(0, 2), R.int(0, 2)];
      const hairs = g.home ? [0, 2] : [R.int(0, 3), R.int(0, 3)];
      const longs = g.home ? [false, true] : [R.bool(0.4), R.bool(0.4)];
      const talls = g.home ? [0, 0] : [R.int(-1, 1), R.int(-1, 1)];
      const mir = g.home ? 1 : R.sign();
      const yFBase = g.home ? 28 : R.int(26, 30);
      const depBase = g.home ? 8 : R.int(7, 9);
      const skBase = (g.home ? 5.5 : R.range(3.5, 7)) * mir;
      const lampOff = g.home ? 0 : R.int(-3, 3);
      const lampYBase = g.home ? 6 : R.int(5, 8);
      const phBase = g.home ? 0.42 : R.range(0.15, 1.65);

      // Legendary rolls (independent leg.R)
      let lPal = '', lBg = '', lFx = '', rf = { tier: 0, label: 'None', R: null };
      if (leg) {
        if (leg.id === 0) { // Neon Arcade
          lPal = wpick(leg.R, [['Cyber Cyan', 40], ['Sunset Synth', 35], ['Solar Pulse', 25]]);
          lBg = wpick(leg.R, [['Horizon Sun', 40], ['Laser Bars', 35], ['Star Tunnel', 25]]);
          lFx = wpick(leg.R, [['Comet Tail', 40], ['Holo Echo', 35], ['Score Surge', 25]]);
          T(g, 'Palette', lPal); T(g, 'Stage', lBg); T(g, 'Effect', lFx);
        } else if (leg.id === 1) { // Moonlit Dojo
          lBg = wpick(leg.R, [['Shoji Moon', 40], ['Pine Garden', 35], ['Pagoda Mist', 25]]);
          lFx = wpick(leg.R, [['Sakura', 40], ['Autumn Maple', 35], ['Snowfall', 25]]);
          lPal = wpick(leg.R, [['Vermilion', 40], ['Obsidian Gold', 35], ['Jade Bamboo', 25]]);
          T(g, 'Backdrop', lBg); T(g, 'Season', lFx); T(g, 'Lacquer', lPal);
        } else { // Zero-G Orbital
          lBg = wpick(leg.R, [['Blue Earth', 40], ['Ringed Giant', 35], ['Crimson Mars', 25]]);
          lPal = wpick(leg.R, [['Apollo Ivory', 40], ['Coral Crew', 35], ['Cobalt Ops', 25]]);
          lFx = wpick(leg.R, [['Aurora Ribbon', 40], ['Solar Flare', 35], ['Meteor Shower', 25]]);
          T(g, 'Orbit', lBg); T(g, 'Suits', lPal); T(g, 'Sky', lFx);
        }
      } else {
        rf = rareOf(g, 'Ping Pong', 'Champion Trophy', 'Umpire Parrot');
        T(g, 'Venue', venueK);
        T(g, 'Light', lightK);
        T(g, 'Table', tabK);
        T(g, 'Match', matchK);
        T(g, 'Detail', detailK);
        T(g, 'Rare Find', rf.label);
      }

      // ---- Geometry ----
      const legYShift = leg ? (leg.id === 2 ? -1 : 0) : 0;
      const yF = clamp(yFBase + legYShift, 25, 30), dep = depBase, yN = yF + dep;
      const sk = leg && leg.id === 1 ? (leg.R() < 0.5 ? 4.5 : -4.5) : skBase;
      const W0 = 15, W1 = 23, HS = 20, LEGH = 12;
      const hw = v => W0 + (W1 - W0) * v;
      const sx = (u, v) => 25 + u * hw(v) + sk * (v - 0.5);
      const sy = v => yF + dep * v;
      const floorY = yF + LEGH - 2;
      const lampX = 25 + lampOff, lampY = lampYBase;
      const sunL = mir;

      // ---- Resolve Palette / Lighting ----
      let keyCol = hx('#ffd08a'), ambCol = hx('#1a1c30'), lineCol = hx('#e8e2d2');
      let TB = PP_TABLE[tabK], rubPal = PP_RUB;
      let ballPal = detailK === 'Gold Ball' && !leg
        ? pal('#8e5a10 #c88c22 #f2c448 #fff2a4')
        : pal('#a89878 #d8ccb0 #f4eedc #fffdf4');
      let netGlow = 0, isIndoor = venueK === 'Garage' || venueK === 'Rec Room' || venueK === 'Gym Hall';
      let hasLamp = !leg && (venueK === 'Garage' || venueK === 'Rec Room');

      if (!leg) {
        if (venueK === 'Garage') {
          keyCol = lightK === 'Warm Glow' ? hx('#ffb868') : hx('#ffd08a');
          ambCol = hx('#1a1c30'); lineCol = hx('#ebe5d6');
        } else if (venueK === 'Rec Room') {
          keyCol = hx('#ffc678'); ambCol = hx('#241620'); lineCol = hx('#f2e8d4');
        } else if (venueK === 'Gym Hall') {
          keyCol = lightK === 'Evening' ? hx('#ffcf84') : hx('#fff0c4');
          ambCol = lightK === 'Evening' ? hx('#1c2238') : hx('#384a64');
          lineCol = hx('#f6f0e2');
        } else if (lightK === 'Sunny') {
          keyCol = hx('#fff0c8'); ambCol = hx('#385678'); lineCol = hx('#f6f2e8');
        } else if (lightK === 'Golden Hour') {
          keyCol = hx('#ffc070'); ambCol = hx('#48385c'); lineCol = hx('#faeacc');
        } else { // Twilight
          keyCol = hx('#ffb86c'); ambCol = hx('#161b3a'); lineCol = hx('#e8e4f0');
        }
      } else if (leg.id === 0) {
        // Neon Arcade
        if (lPal === 'Cyber Cyan') {
          keyCol = hx('#68f0ff'); ambCol = hx('#0c0824'); lineCol = hx('#8ef8ff');
          TB = pal('#0a102a #102048 #183668 #22548e #448ec4');
          rubPal = pal('#380a30 #70145e #b02488 #e44ab0 #ff94d8');
          ballPal = pal('#885210 #d08c20 #f8ca46 #fff6b0');
          netGlow = hx('#ff58c8');
        } else if (lPal === 'Sunset Synth') {
          keyCol = hx('#ff88c8'); ambCol = hx('#160824'); lineCol = hx('#ffbeea');
          TB = pal('#1e0a26 #361242 #541c62 #7c2a88 #aa46b0');
          rubPal = pal('#42200a #844412 #c87020 #f4a438 #ffda82');
          ballPal = pal('#186878 #38a8c0 #74e2f8 #d4fbff');
          netGlow = hx('#ffb848');
        } else {
          keyCol = hx('#ffd058'); ambCol = hx('#140c22'); lineCol = hx('#ffe898');
          TB = pal('#22140c #3c2212 #5e381a #885426 #b87c38');
          rubPal = pal('#221048 #462080 #7236b8 #a260e8 #d2a4ff');
          ballPal = pal('#80241c #cc4438 #ff745c #ffc4b0');
          netGlow = hx('#70d8ff');
        }
      } else if (leg.id === 1) {
        // Moonlit Dojo (Ukiyo-e Woodblock)
        keyCol = hx('#f8e4b0'); ambCol = hx('#141c30'); lineCol = hx('#f4d88c');
        if (lPal === 'Vermilion') {
          TB = pal('#2c0c0e #4e1618 #782220 #a4342c #cc5442');
          rubPal = pal('#241c14 #4a3a26 #7c623c #b08c54 #dcc084');
        } else if (lPal === 'Obsidian Gold') {
          TB = pal('#0c101c #141c2e #1e2a42 #2c3c58 #425674');
          rubPal = pal('#4a2c0c #845418 #be8428 #e6b44c #f8dc8c');
        } else {
          TB = pal('#12241c #1c3a2c #2a5440 #3e7458 #5c9674');
          rubPal = pal('#3a1612 #6e2a20 #a64632 #d46c4c #ee9e7e');
        }
        ballPal = pal('#8a7e64 #c8bea0 #eee6cc #fffcf0');
      } else {
        // Zero-G Orbital
        keyCol = lBg === 'Crimson Mars' ? hx('#ffb884') : lBg === 'Ringed Giant' ? hx('#ffe09c') : hx('#c8ecff');
        ambCol = hx('#080d1e'); lineCol = hx('#a6e4ff');
        TB = pal('#101c2e #182e4a #244468 #34608c #5288b8');
        rubPal = lPal === 'Coral Crew'
          ? pal('#103848 #1c627a #2c96b4 #58c8e2 #a6ecfa')
          : pal('#44180c #843218 #c45424 #ee8242 #ffc088');
        ballPal = pal('#226888 #48a8d0 #88e0ff #e0f8ff');
        netGlow = hx('#68d8ff');
      }
      const ink = mix(ambCol, hx('#05060e'), 0.58);

      // ---- Build Static Background (`back`) ----
      const back = new Uint32Array(n * n), bg = { n, d: back };
      if (!leg) {
        if (venueK === 'Garage') {
          const W = lightK === 'Warm Glow'
            ? pal('#141220 #1e1a2c #2c243a #3c3048 #503e54 #684f5c #846260')
            : pal('#121320 #1a1c2c #24273a #30344a #3e425a #534f5c #6e6060');
          const F = pal('#110f16 #1b1820 #27222a #362e34 #4a3e3e #605048');
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = (x + 0.5 - lampX) / 26, dyw = (y - 8) / 30;
            if (y < floorY) {
              const lit = clamp(1.06 - Math.hypot(dx, dyw * 0.9) * 1.24, 0, 1);
              const st = Math.min(W.length - 1, Math.floor(lit * lit * (W.length - 0.15)));
              const mortar = y % 5 === 4 || ((x + (((y / 5) | 0) & 1) * 5) % 10 === 0);
              back[y * n + x] = W[Math.max(0, st - (mortar ? 1 : 0))];
            } else {
              const fy = (y - floorY) / (n - floorY);
              const lit = clamp(1 - Math.hypot((x + 0.5 - lampX) / 26, (fy - 0.3) * 1.1) * 1.3, 0, 1);
              back[y * n + x] = F[Math.min(F.length - 1, Math.floor(lit * (F.length - 0.15)))];
            }
          }
          rect(bg, 0, floorY - 1, n, 1, mix(W[0], ink, 0.35));
          // Window + Pegboard
          const wx = clamp(lampX - mir * 15 - 4, 2, n - 12), wy = g.home ? 9 : R.int(8, 12);
          const DSK = pal('#0e1430 #182254 #2a3474 #4a4a88 #7a5a8a');
          for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) back[(wy + y) * n + wx + x] = DSK[Math.min(4, (y * 5 / 9) | 0)];
          rect(bg, wx - 1, wy - 1, 11, 1, W[5]); rect(bg, wx - 1, wy + 9, 11, 1, W[5]);
          rect(bg, wx - 1, wy, 1, 9, W[4]); rect(bg, wx + 9, wy, 1, 9, W[4]);
          rect(bg, wx + 4, wy, 1, 9, W[3]); rect(bg, wx, wy + 4, 9, 1, W[3]);
          put(bg, wx + 2, wy + 1, hx('#e8e0c8'));
          const px0 = clamp(lampX + mir * 15 - 5, 2, n - 13), py0 = g.home ? 10 : R.int(9, 13);
          const PB = pal('#2a1a12 #3e2818 #563a22 #6e4e30'), TL = pal('#1a1c24 #30343e #4c525e #6c7480');
          for (let y = 0; y < 12; y++) for (let x = 0; x < 11; x++) back[(py0 + y) * n + px0 + x] = (x % 3 === 1 && y % 3 === 1) ? PB[0] : PB[x + y < 6 ? 3 : 2];
          rect(bg, px0 + 2, py0 + 2, 1, 7, PB[0]); rect(bg, px0 + 1, py0 + 2, 3, 2, TL[2]);
          rect(bg, px0 + 6, py0 + 3, 1, 6, TL[1]); rect(bg, px0 + 5, py0 + 2, 3, 1, TL[3]); rect(bg, px0 + 5, py0 + 9, 3, 1, TL[3]);
          K.ell(bg, px0 + 9, py0 + 5, 1.5, 2.5, TL[2]); K.ell(bg, px0 + 9, py0 + 5, 0.7, 1.4, PB[1]);
        } else if (venueK === 'Rec Room') {
          const WD = pal('#221210 #341c14 #4a2a1c #643a24 #824e30 #a26840');
          const CH1 = pal('#1c1820 #2c2632 #3e3846'), CH2 = pal('#3a2e26 #58483a #78644e');
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (y < floorY) {
              const lit = clamp(1.08 - Math.hypot((x + 0.5 - lampX) / 25, (y - 9) / 28) * 1.15, 0, 1);
              const plank = x % 4 === 0 ? -1 : 0;
              const wainscot = y > floorY - 8 ? -1 : 0;
              back[y * n + x] = WD[clamp(Math.floor(lit * 5.2) + plank + wainscot, 0, 5)];
            } else {
              const tx = Math.floor((x - 25) / 5), ty = Math.floor((y - floorY) / 3);
              const lit = clamp(1 - Math.abs(x - lampX) / 30, 0, 1);
              const P2 = ((tx + ty) & 1) ? CH1 : CH2;
              back[y * n + x] = P2[Math.min(2, Math.floor(lit * 2.6))];
            }
          }
          rect(bg, 0, floorY - 8, n, 1, WD[4]); rect(bg, 0, floorY - 1, n, 1, WD[0]);
          // Framed poster & trophy shelf
          const sx0 = clamp(lampX - mir * 14 - 5, 3, n - 14);
          rect(bg, sx0, 12, 11, 2, WD[5]); rect(bg, sx0 + 2, 8, 3, 4, hx('#d8a642')); rect(bg, sx0 + 3, 7, 1, 1, hx('#fae084'));
          rect(bg, sx0 + 7, 9, 2, 3, hx('#c84e42'));
          const fx0 = clamp(lampX + mir * 13 - 4, 3, n - 12);
          rect(bg, fx0, 9, 9, 10, WD[5]); rect(bg, fx0 + 1, 10, 7, 8, hx('#2a4862'));
          X.poly(bg, [fx0 + 1, 16, fx0 + 4, 12, fx0 + 8, 16], hx('#c8764c'));
          put(bg, fx0 + 6, 12, hx('#f4d878'));
        } else if (venueK === 'Gym Hall') {
          const eve = lightK === 'Evening';
          const WL = eve ? pal('#181c2e #242a40 #323a54 #444e6c') : pal('#38465a #4e5e74 #66788e #8294a8');
          const FL = eve ? pal('#321e14 #4a2e1c #664226 #845a34 #a27446') : pal('#4e3018 #6c4622 #8c6030 #b07e40 #d29e58');
          const WN = eve ? pal('#141c3e #223060 #364882') : pal('#9cc8e8 #c4e2f6 #eaf6ff');
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (y < floorY) {
              const band = y > floorY - 7 ? 0 : 1 + Math.min(2, Math.floor((1 - y / floorY) * 2.5));
              back[y * n + x] = WL[band];
            } else {
              const fy = (y - floorY) / (n - floorY);
              const plank = ((y % 2 === 0) ? 0 : 1) + ((x + y * 7) % 9 === 0 ? -1 : 0);
              const beam = !eve && Math.abs((x - 16) - (y - floorY) * 0.6) < 7 ? 1 : 0;
              back[y * n + x] = FL[clamp(2 + Math.floor(fy * 1.4) + plank * 0 + beam - ((y % 3 === 0) ? 1 : 0), 0, 4)];
            }
          }
          // High arched clerestory windows
          for (const wx of [6, 21, 36]) {
            rect(bg, wx, 4, 8, 10, WN[1]); rect(bg, wx + 1, 3, 6, 1, WN[2]);
            rect(bg, wx + 4, 3, 1, 11, WL[1]); rect(bg, wx, 8, 8, 1, WL[1]);
          }
          rect(bg, 0, floorY - 1, n, 1, WL[0]);
          // Court line on floor
          X.line(bg, 0, floorY + 6, n - 1, floorY + 6, mix(FL[4], hx('#f4e8d4'), 0.45));
        } else if (venueK === 'Rooftop') {
          const tw = lightK === 'Twilight';
          const SK = tw ? pal('#0c102a #161d46 #262b62 #423c7a #6a4c7e') : pal('#4e4a7c #7c5c88 #b07082 #d88e78 #f0b27e');
          const BLD = tw ? pal('#0a0c1e #12162e #1c203e') : pal('#1e182c #2e243e #44344e');
          const FL = tw ? pal('#181a28 #242636 #323446') : pal('#2e2836 #423a4a #5a4e5e');
          const horizon = yF - 1;
          K.bands(bg, 0, horizon, SK);
          // City skyline silhouettes + lit windows
          for (let bx = 0; bx < n;) {
            const bw = 5 + Math.floor(K.hash(bx, seed, 71) * 6);
            const bh = 7 + Math.floor(K.hash(bx, seed, 72) * 14);
            const bc = BLD[Math.floor(K.hash(bx, seed, 73) * 3)];
            rect(bg, bx, horizon - bh, bw, bh, bc);
            for (let wy = horizon - bh + 2; wy < horizon - 2; wy += 3) for (let wx = bx + 1; wx < bx + bw - 1; wx += 2) {
              if (K.hash(wx, wy, seed) < (tw ? 0.45 : 0.28)) put(bg, wx, wy, tw ? hx('#ffd47e') : hx('#ffe29c'));
            }
            bx += bw - 1;
          }
          // Rooftop safety railing & concrete floor
          for (let y = horizon; y < n; y++) for (let x = 0; x < n; x++) {
            const tile = (y % 5 === 0 || x % 8 === 0) ? 0 : 1;
            back[y * n + x] = FL[clamp(tile + (y > floorY ? 1 : 0), 0, 2)];
          }
          rect(bg, 0, horizon - 3, n, 1, BLD[2]);
          for (let x = 2; x < n; x += 6) rect(bg, x, horizon - 3, 1, 4, BLD[1]);
          // Warm string lights across top
          for (let k = 0; k < 7; k++) {
            const lx = 3 + k * 7.2, ly = 3 + Math.round(Math.sin(k / 6 * Math.PI) * 3);
            if (k < 6) X.line(bg, lx, ly, 3 + (k + 1) * 7.2, 3 + Math.round(Math.sin((k + 1) / 6 * Math.PI) * 3), BLD[2]);
            addGlow(bg, lx, ly + 1, 3.2, hx('#ffc468'), 0.4);
            put(bg, lx, ly + 1, hx('#fff0c8'));
          }
        } else {
          // Park
          const SK = lightK === 'Sunny' ? pal('#568bc4 #70a2d2 #8ab6dc #a6c8e2 #c2d8e4')
            : lightK === 'Golden Hour' ? pal('#64588c #886a94 #ae7c8e #ce9284 #e2ac88')
              : pal('#101634 #1c2450 #2e326a #4a4280 #765484');
          const Tr = lightK === 'Sunny' ? pal('#102018 #1a3424 #264a30 #36623c #4c7c48 #6a9656')
            : lightK === 'Golden Hour' ? pal('#1a1420 #2a1e2a #3c2c30 #543e36 #72563e #927048')
              : pal('#0a101e #121c2c #1a283c #24384c #324a5c #44606e');
          const G = lightK === 'Sunny' ? pal('#1e3418 #2a4820 #3a5e2a #4e7636 #668e44')
            : lightK === 'Golden Hour' ? pal('#221e1a #34301e #4a4426 #665c30 #86763c')
              : pal('#0c141c #142028 #1c2c34 #263a42 #344c52');
          const P2 = lightK === 'Twilight' ? pal('#1a1c28 #262836 #343646 #444656') : pal('#3a3a40 #54525a #6e6a70 #8a8480 #a69e92');
          const horizon = yF - 1;
          K.bands(bg, 0, horizon, SK);
          K.bands(bg, horizon, n, G.slice(1));
          // Fluffy clouds or twilight stars
          if (lightK === 'Twilight') {
            for (let s = 0; s < 16; s++) put(bg, Math.floor(K.hash(s, seed, 81) * n), Math.floor(K.hash(s, seed, 82) * (horizon - 8)), hx('#f2ecda'));
          } else {
            const clCol = lightK === 'Sunny' ? hx('#eef4f8') : hx('#f6d2b0');
            for (let c = 0; c < 3; c++) {
              const cx = 7 + c * 16 + Math.floor(K.hash(c, seed, 83) * 6), cy = 5 + Math.floor(K.hash(c, seed, 84) * 5);
              K.ell(bg, cx, cy, 5, 2.2, clCol); K.ell(bg, cx + 3, cy - 1, 3.5, 2, clCol);
            }
          }
          // Seeded tree line
          for (let k = 0, x = -3 + Math.floor(K.hash(1, seed, 85) * 6); x < n + 5 && k < 8; k++) {
            const cy = horizon - 5 - Math.floor(K.hash(k, seed, 86) * 7), r = 5 + K.hash(k, seed, 87) * 3;
            rect(bg, x - 1, cy, 2, horizon - cy, Tr[0]);
            K.ell(bg, x, cy, r, r * 0.9, (xx, yy, nx, ny) => {
              const l = -nx * sunL * 0.6 - ny * 0.6 + 0.2 + (K.hash(xx >> 1, yy >> 1, 7) - 0.5) * 0.35;
              return dstep(Tr, 0.24 + l * 0.45, xx, yy);
            });
            x += 7 + Math.floor(K.hash(k, seed, 88) * 5);
          }
          for (let x = 0; x < n; x++) back[horizon * n + x] = G[1];
          X.poly(bg, [sx(-1.45, -0.6), sy(-0.6) + LEGH - 3, sx(1.45, -0.6), sy(-0.6) + LEGH - 3, sx(1.6, 1.9), n + 2, sx(-1.6, 1.9), n + 2],
            (x, y) => P2[(y % 4 === 0 || (x + (((y >> 2) & 1) * 4)) % 8 === 0) ? 1 : 2]);
        }
        // Standard Pennants detail
        if (detailK === 'Pennants') {
          const pCols = [hx('#d45448'), hx('#e4b444'), hx('#469890'), hx('#6878c4')];
          for (let k = 0; k < 8; k++) {
            const x = 3 + k * 6, y = 2 + Math.round(Math.sin(k / 7 * Math.PI) * 3);
            X.poly(bg, [x, y, x + 4, y, x + 2, y + 4], pCols[k % 4]);
          }
        }
        // Table floor shadow + far legs
        const shX = isIndoor ? 0 : -sunL * 3;
        X.poly(bg, [sx(-0.95, 0.1) + shX, floorY + 1, sx(0.95, 0.1) + shX, floorY + 1, sx(0.95, 1) + shX, sy(1) + LEGH, sx(-0.95, 1) + shX, sy(1) + LEGH],
          (x, y) => mix(back[y * n + x], ambCol, 0.52));
        for (const u of [-0.82, 0.82]) { const x = Math.round(sx(u, 0.08)); rect(bg, x, sy(0.08), 2, LEGH - 1, PP_IRON[1]); }
      } else if (leg.id === 0) {
        // ---- LEGENDARY 0: NEON ARCADE ----
        const SK = lPal === 'Cyber Cyan' ? pal('#050618 #090c26 #101438 #1a1c4c')
          : lPal === 'Sunset Synth' ? pal('#0d0618 #1a0b2c #2c1242 #481a54')
            : pal('#0c0816 #181028 #281a3c #3e2850');
        const gridCol = lPal === 'Cyber Cyan' ? hx('#285496') : lPal === 'Sunset Synth' ? hx('#962c7c') : hx('#8c5e24');
        const horizon = yF - 3;
        K.bands(bg, 0, horizon, SK);
        // Back wall stage variant
        if (lBg === 'Horizon Sun') {
          const sunPal = lPal === 'Cyber Cyan' ? pal('#4838a8 #9a44b8 #e8649e #ffbe6c')
            : lPal === 'Sunset Synth' ? pal('#9a2266 #d84858 #f88a48 #ffe070')
              : pal('#6e36a8 #c45458 #f49a44 #fff088');
          K.ell(bg, 25, horizon - 2, 11, 10, (x, y) => {
            if (y > horizon - 8 && (y % 2 === 0)) return SK[2];
            const f = clamp((horizon - y) / 13, 0, 1);
            return sunPal[Math.min(3, Math.floor(f * 3.8))];
          });
        } else if (lBg === 'Laser Bars') {
          const bCol = lPal === 'Cyber Cyan' ? hx('#44d8f8') : lPal === 'Sunset Synth' ? hx('#ff64b8') : hx('#ffc848');
          for (let bx = 3; bx < n - 3; bx += 4) {
            const h = 4 + Math.floor(K.hash(bx, Math.floor(leg.R() * 999) + bx, 9) * 14);
            for (let y = horizon - h; y < horizon; y += 2) rect(bg, bx, y, 2, 1, mix(bCol, SK[3], (horizon - y) / 20));
          }
        } else {
          // Star Tunnel
          for (let s = 0; s < 26; s++) {
            const x = Math.floor(leg.R() * n), y = Math.floor(leg.R() * (horizon - 2));
            put(bg, x, y, s % 3 === 0 ? keyCol : hx('#d8e2ff'));
          }
          for (const r of [7, 14, 21]) {
            rect(bg, 25 - r, Math.max(1, horizon - r), r * 2, 1, gridCol);
            rect(bg, 25 - r, Math.max(1, horizon - r), 1, Math.min(r, horizon), gridCol);
            rect(bg, 25 + r, Math.max(1, horizon - r), 1, Math.min(r, horizon), gridCol);
          }
        }
        // Perspective neon floor grid
        for (let y = horizon; y < n; y++) for (let x = 0; x < n; x++) back[y * n + x] = SK[0];
        rect(bg, 0, horizon, n, 1, mix(gridCol, keyCol, 0.5));
        for (let row = 1; row <= 6; row++) {
          const gy = horizon + Math.round(row * row * 0.72);
          if (gy < n) rect(bg, 0, gy, n, 1, mix(gridCol, SK[0], 0.3));
        }
        for (let k = -5; k <= 5; k++) X.line(bg, 25 + k * 4, horizon, 25 + k * 15, n - 1, mix(gridCol, SK[0], 0.35));
        // Subtle CRT scanlines on sky
        for (let y = 0; y < horizon; y += 2) for (let x = 0; x < n; x++) back[y * n + x] = mix(back[y * n + x], ambCol, 0.22);
        // Glowing hover-pedestal shadow
        for (const u of [-0.78, 0.78]) { const x = Math.round(sx(u, 0.15)); rect(bg, x, sy(0.15), 2, LEGH - 2, mix(gridCol, keyCol, 0.4)); }
      } else if (leg.id === 1) {
        // ---- LEGENDARY 1: MOONLIT DOJO (Woodblock Print) ----
        const SKY = lBg === 'Shoji Moon' ? pal('#182038 #243050 #364468 #4e5c7e')
          : lBg === 'Pine Garden' ? pal('#0e182c #162642 #22385c #345076')
            : pal('#1a1c34 #2a2c4a #403e62 #5c5478');
        const WASHI = pal('#b8a888 #cfc0a2 #e2d6bc #f0e8d4');
        const TATAMI = pal('#383424 #524c34 #6e6646 #8a8058');
        const horizon = yF + 2;
        K.bands(bg, 0, horizon, SKY);
        // Giant luminous woodblock moon
        const moonX = lBg === 'Shoji Moon' ? 25 : (sk > 0 ? 14 : 36), moonY = 12;
        addGlow(bg, moonX, moonY, 13, hx('#e8d8a8'), 0.24);
        K.ell(bg, moonX, moonY, 8.5, 8.5, (x, y) => WASHI[y < moonY - 2 ? 3 : 2]);
        if (lBg === 'Shoji Moon') {
          // Wood lattice shoji frames left and right
          const FR = pal('#1e1410 #34221a #4e3426');
          for (const sx0 of [0, 39]) {
            rect(bg, sx0, 0, 11, horizon, WASHI[1]);
            for (let y = 0; y < horizon; y += 5) rect(bg, sx0, y, 11, 1, FR[1]);
            for (let x = sx0; x < sx0 + 11; x += 5) rect(bg, x, 0, 1, horizon, FR[1]);
          }
          rect(bg, 11, 0, 1, horizon, FR[0]); rect(bg, 38, 0, 1, horizon, FR[0]);
        } else if (lBg === 'Pine Garden') {
          // Graceful twisted sumi-ink pine bough framed to the side of the moon + warm stone lantern
          const PN = pal('#0a1218 #142228 #223840');
          const pSide = sk > 0 ? 1 : -1;
          const bx0 = pSide > 0 ? 49 : 0;
          K.thick(bg, bx0, 6, bx0 - pSide * 13, 9, 2, PN[0]); K.thick(bg, bx0 - pSide * 13, 9, bx0 - pSide * 20, 7, 1, PN[0]);
          for (const [dx, py, rx] of [[5, 5, 5], [12, 8, 4.5], [19, 6, 4]]) K.ell(bg, bx0 - pSide * dx, py, rx, 2.1, PN[1]);
          const lx = pSide > 0 ? 41 : 8;
          rect(bg, lx - 1, horizon - 10, 3, 10, PN[2]); rect(bg, lx - 3, horizon - 11, 7, 2, PN[1]);
          addGlow(bg, lx, horizon - 8, 4, hx('#f8d278'), 0.4);
          rect(bg, lx - 1, horizon - 9, 3, 2, hx('#f8d278'));
        } else {
          // Pagoda Mist
          const PG = pal('#101424 #1a2038 #283050');
          const px = sk > 0 ? 37 : 12;
          for (let tier = 0; tier < 3; tier++) {
            const ty = horizon - 6 - tier * 5, tw = 11 - tier * 2;
            rect(bg, px - tw / 2 + 2, ty, tw - 4, 4, PG[1]);
            X.poly(bg, [px - tw / 2 - 1, ty + 1, px + tw / 2 + 1, ty + 1, px + tw / 2 - 2, ty - 2, px - tw / 2 + 2, ty - 2], PG[0]);
          }
          // Drifting paper mist bands
          for (let y = horizon - 6; y < horizon; y++) for (let x = 0; x < n; x++) {
            if (((x + y * 3) & 3) !== 0) back[y * n + x] = mix(back[y * n + x], WASHI[2], 0.35);
          }
        }
        // Tatami / engawa wood floor
        for (let y = horizon; y < n; y++) for (let x = 0; x < n; x++) {
          const seam = y === horizon || y === floorY + 2 || (x % 12 === 0);
          back[y * n + x] = seam ? TATAMI[0] : TATAMI[(x + y) & 1 ? 2 : 1];
        }
        for (const u of [-0.8, 0.8]) { const x = Math.round(sx(u, 0.08)); rect(bg, x, sy(0.08), 2, LEGH - 1, hx('#1c1412')); }
      } else {
        // ---- LEGENDARY 2: ZERO-G ORBITAL ----
        const SP = pal('#050816 #090e22 #0e1530');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) back[y * n + x] = SP[Math.min(2, Math.floor(y / 20))];
        // Starfield
        for (let s = 0; s < 36; s++) {
          const x = Math.floor(leg.R() * n), y = Math.floor(leg.R() * (n - 10));
          put(bg, x, y, s % 5 === 0 ? hx('#ffdca0') : s % 3 === 0 ? hx('#a8d8ff') : hx('#eef4ff'));
        }
        // Grand curved planet limb / globe framed clearly in the cupola window!
        const plCx = 25 + (leg.R() < 0.5 ? -5 : 5), plCy = lBg === 'Blue Earth' ? 40 : 15;
        const plR = lBg === 'Blue Earth' ? 23 : 9.5;
        const PL = lBg === 'Blue Earth' ? pal('#103066 #1c549e #2e80cc #6ebae8 #e2f2fc')
          : lBg === 'Ringed Giant' ? pal('#4e2e18 #7c4e28 #b07a42 #d8aa6a #f4d89c')
            : pal('#3e1610 #6c281a #9e4228 #cc6842 #ea986c');
        const atmo = lBg === 'Blue Earth' ? hx('#62c4ff') : lBg === 'Ringed Giant' ? hx('#ffd688') : hx('#ff8a5c');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x + 0.5 - plCx, y + 0.5 - plCy);
          if (dist < plR) {
            const band = Math.sin(y * 0.45 + x * 0.12) * 0.5 + 0.5;
            const rim = clamp((dist - (plR - 3.5)) / 3.5, 0, 1);
            const shade = clamp(0.65 - (x - plCx) / (plR * 1.8), 0.15, 1);
            const st = clamp(Math.floor((band * 0.45 + rim * 0.45) * shade * 4.8), 0, 4);
            back[y * n + x] = PL[st];
          } else if (dist < plR + 2.8) {
            back[y * n + x] = mix(back[y * n + x], atmo, (1 - (dist - plR) / 2.8) * 0.65);
          }
        }
        if (lBg === 'Ringed Giant') {
          for (let a = -1; a <= 1; a += 0.025) {
            const rx = plCx + a * 18, ry = plCy + a * 4.5 + Math.sqrt(Math.max(0, 1 - a * a)) * 2.4;
            put(bg, rx, ry, hx('#f4d89c')); put(bg, rx, ry + 1, hx('#c89a5c'));
          }
        }
        // Cupola steel viewport struts (framing the top corners & deck rim)
        const HULL = pal('#141a28 #222c40 #36445e #546684');
        X.poly(bg, [0, 0, 12, 0, 0, 12], HULL[1]); X.poly(bg, [n, 0, n - 12, 0, n, 12], HULL[1]);
        X.line(bg, 12, 0, 0, 12, HULL[3]); X.line(bg, n - 12, 0, n, 12, HULL[3]);
        rect(bg, 0, n - 6, n, 6, HULL[0]); rect(bg, 0, n - 6, n, 1, HULL[3]);
        for (let x = 4; x < n; x += 10) rect(bg, x, n - 4, 4, 2, HULL[2]);
        // Anti-grav thruster rings under the table (no legs!)
        for (const u of [-0.72, 0.72]) {
          const tx = sx(u, 0.5), ty = sy(0.5) + 5;
          addGlow(bg, tx, ty + 2, 4.5, hx('#58c8ff'), 0.55);
          rect(bg, tx - 3, ty, 6, 1, hx('#9ce8ff'));
        }
      }

      // ---- Static Front (table top, apron, near legs, net) ----
      const front = new Uint32Array(n * n), fr = { n, d: front };
      const litAt = (x, v) => hasLamp ? clamp(1.05 - Math.abs(x + 0.5 - lampX) / 22 - v * 0.15, 0, 1)
        : leg && leg.id === 0 ? clamp(0.95 - Math.abs(x + 0.5 - 25) / 26, 0, 1)
          : clamp(0.62 + (x - 25) / 58 * sunL - v * 0.1, 0, 1);
      for (let y = yF; y <= yN; y++) {
        const v = (y - yF) / dep, x0 = Math.round(sx(-1, v)), x1 = Math.round(sx(1, v));
        for (let x = x0; x < x1; x++) {
          let c = TB[Math.min(4, 1 + Math.floor(litAt(x, v) * 3.6))];
          if (leg && leg.id === 0 && (x % 5 === 0 || y % 3 === 0)) c = mix(c, keyCol, 0.16);
          if (leg && leg.id === 1 && lPal === 'Obsidian Gold' && ((x + y * 2) % 17 === 0)) c = mix(c, hx('#e6b44c'), 0.45);
          front[y * n + x] = c;
        }
      }
      // Apron & near legs (or anti-grav pods for Zero-G)
      for (let x = Math.round(sx(-1, 1)); x < Math.round(sx(1, 1)); x++) {
        put(fr, x, yN + 1, TB[1]); put(fr, x, yN + 2, TB[0]);
      }
      if (leg && leg.id === 2) {
        for (const u of [-0.78, 0.78]) {
          const x = Math.round(sx(u, 1));
          rect(fr, x - 2, yN + 3, 5, 2, hx('#36445e'));
          rect(fr, x - 1, yN + 5, 3, 1, hx('#7ee0ff'));
        }
      } else {
        const legC = leg && leg.id === 0 ? keyCol : leg && leg.id === 1 ? hx('#2a1c16') : PP_IRON[2];
        for (const u of [-0.86, 0.86]) {
          const x = Math.round(sx(u, 1));
          rect(fr, x, yN + 3, 2, LEGH - 3, legC);
          put(fr, x, yN + 3, leg && leg.id === 0 ? lineCol : PP_IRON[3]);
        }
      }
      // Table lines
      const LN = lineCol, LNs = mix(lineCol, TB[2], 0.42);
      X.line(fr, sx(-1, 0), yF, sx(1, 0) - 1, yF, LNs);
      X.line(fr, sx(-1, 1), yN, sx(1, 1) - 1, yN, LN);
      X.line(fr, sx(-1, 0), yF, sx(-1, 1), yN, LN); X.line(fr, sx(1, 0) - 1, yF, sx(1, 1) - 1, yN, LN);
      X.line(fr, sx(-1, 0.5), sy(0.5), sx(1, 0.5) - 1, sy(0.5), (x, y) => { if (front[y * n + x]) put(fr, x, y, LNs); });
      // Net
      const NH = 3, netMesh = leg && leg.id === 0 ? netGlow : leg && leg.id === 2 ? hx('#58c8ff') : (isIndoor ? hx('#1c1e2a') : hx('#38424c'));
      for (let k = 0; k <= 40; k++) {
        const v = -0.12 + k / 40 * 1.24, x = Math.round(sx(0, v)), yb = Math.round(sy(v));
        for (let y = yb - NH; y < yb; y++) {
          if (v < 0 || v > 1) continue;
          if (y === yb - NH) put(fr, x, y, netGlow ? keyCol : LN);
          else if (((x + y) & 1) === 0) put(fr, x, y, netMesh);
        }
      }
      for (const v of [-0.12, 1.12]) {
        const x = Math.round(sx(0, v)), yb = Math.round(sy(v));
        rect(fr, x, yb - NH - 1, 1, NH + 2, netGlow ? keyCol : PP_IRON[3]);
      }
      const frontOv = packOverlay(front);

      // ---- Rally Physics + Interactive Spin & Smash State ----
      const D = matchK === 'Brisk' ? 0.82 : matchK === 'Lob War' ? 1.18 : matchK === 'Pro Spin' ? 0.92 : 1.02;
      const ph = phBase * D;
      const smash = new Set();
      let scoreL = 0, scoreR = 0, tapSeq = 0;
      let spinForce = 0, spinTargetX = 25, spinTargetY = 20, lampSwing = 0, lampVel = 0;
      const bursts = []; // { x, y, t0, col }

      const hEnd = k => (smash.has(k + 1) ? 0.36 : matchK === 'Lob War' ? 0.28 + 0.14 * K.hash(k, seed, 4) : 0.18 + 0.1 * K.hash(k, seed, 4));
      const vEnd = k => 0.24 + 0.52 * K.hash(k, seed, 1);
      function ballAt(t, extraSpin) {
        const k = Math.max(0, Math.floor(t / D)), p = t / D - k, s = k % 2 === 0 ? -1 : 1, sm = smash.has(k);
        const u0 = s * 1.08, u1 = -s * 1.08, ub = -s * (sm ? 0.4 : 0.38 + 0.3 * K.hash(k, seed, 2));
        const h0 = k === 0 ? 0.22 : hEnd(k - 1), h1 = hEnd(k), v0 = k === 0 ? 0.5 : vEnd(k - 1), v1 = vEnd(k);
        const fa = sm ? 0.25 : 0.54;
        const lobBoost = matchK === 'Lob War' ? 0.22 : (leg && leg.id === 2 ? 0.18 : 0);
        const a = (sm ? 0.05 : 0.13 + 0.1 * K.hash(k, seed, 3) + lobBoost) + extraSpin * 0.24;
        const b = (sm ? 0.52 : 0.2 + 0.12 * K.hash(k, seed, 5) + lobBoost) + extraSpin * 0.16;
        let u, h;
        if (p < fa) { const q = p / fa; u = lerp(u0, ub, q); h = Math.max(0.02, h0 * (1 - q) + 4 * a * q * (1 - q)); }
        else { const q = (p - fa) / (1 - fa); u = lerp(ub, u1, q); h = Math.max(0.02, h1 * q + 4 * b * q * (1 - q)); }
        return { u, v: lerp(v0, v1, p), h, k, p, fa, sm };
      }
      const toScr = b => [sx(b.u, b.v), sy(b.v) - b.h * HS];

      // ---- Players ----
      const players = [-1, 1].map((side, i) => {
        let sh = PP_SHIRT[i ? s2 : s1], sk2 = SKIN[skins[i]], hr = HAIR[hairs[i]];
        if (leg && leg.id === 0) {
          sh = i === 0 ? pal('#181440 #2a2468 #463ca0 #7468d4 #b0a8f8') : pal('#381034 #681c5c #a02c88 #d654b6 #ff98e4');
        } else if (leg && leg.id === 1) {
          sh = i === 0 ? pal('#162034 #243658 #365080 #5272a8 #7c9cc8') : pal('#381418 #642224 #963632 #c45648 #e68670');
        } else if (leg && leg.id === 2) {
          sh = lPal === 'Apollo Ivory' ? pal('#5a6070 #8890a2 #bac2d0 #dce2ec #f4f6fa')
            : lPal === 'Coral Crew' ? pal('#4c1c10 #86341c #c25428 #ea8048 #ffb480')
              : pal('#142442 #223c6c #345c9c #5684c4 #8cb6e8');
        }
        return { side, dir: -side, shirt: sh, skin: sk2, hair: hr, long: longs[i], tall: talls[i] };
      });
      const L = K.layer(n);

      function drawLamp(sway) {
        const lx = Math.round(lampX + sway * 5), ly = lampY;
        const SH = venueK === 'Rec Room' ? pal('#321410 #582218 #863824 #b45638') : pal('#0c1a16 #163028 #22483a #346450');
        X.line(g, lampX, 0, lx, ly - 3, PP_IRON[2]);
        X.poly(g, [lx - 2, ly - 3, lx + 2, ly - 3, lx + 6, ly + 1, lx - 6, ly + 1], (x, y) => x < lx - 1 ? SH[1] : x > lx + 2 ? SH[0] : SH[2]);
        rect(g, lx - 2, ly - 3, 4, 1, SH[3]);
        rect(g, lx - 5, ly + 1, 10, 1, hx('#d8a868')); rect(g, lx - 3, ly + 1, 6, 1, hx('#f4d494'));
        if (Math.abs(sway) > 0.05) addGlow(g, lx, ly + 4, 9, keyCol, 0.16);
      }

      function body(pl, t) {
        const dir = pl.dir;
        const bob = leg && leg.id === 2
          ? Math.round(Math.sin(t * 2.1 + pl.side * 1.4) * 1.6) - 2
          : Math.round(Math.sin(t * TAU * 1.4 + pl.side) * 0.6);
        const vb = 0.5, x = Math.round(sx(pl.side * 1.2, vb)), fy = Math.round(sy(vb)) + LEGH + bob;
        const lean = 2 * dir, top = fy - 24 - pl.tall, Lx = isIndoor ? dir : sunL, Sk = pl.skin, Sh = pl.shirt;
        pl.sh = [x + dir + lean, top + 2]; pl.x = x; pl.fy = fy;

        if (leg && leg.id === 2) {
          // Astronaut legs & boots + jetpack
          rect(L, x - 4 * dir - (dir > 0 ? 2 : 0), top + 2, 3, 8, hx('#4e586c'));
          K.thick(L, x - dir, fy - 10, x - 2 * dir, fy - 3, 3, Sh[1]);
          K.thick(L, x + dir, fy - 10, x + 3 * dir, fy - 4, 3, Sh[2]);
          rect(L, x - 3 * dir - 1, fy - 2, 4, 2, hx('#3a4254')); rect(L, x + 2 * dir - 1, fy - 3, 4, 2, hx('#525c72'));
          X.poly(L, [x - 3 + lean, top, x + 4 + lean, top, x + 4, fy - 10, x - 3, fy - 10], (xx) => Sh[(xx - x) * Lx > 0 ? 3 : 2]);
          // Visored helmet
          const hcx = x + 0.5 + lean + 0.4 * dir, hcy = top - 3.4;
          const visor = lPal === 'Coral Crew' ? hx('#6ee4ff') : hx('#f4bc42');
          K.ell(L, hcx, hcy, 3.8, 3.8, (xx, yy, nx, ny) => (nx * dir > 0.05 && Math.abs(ny) < 0.65) ? (ny < -0.15 ? hx('#fff4c4') : visor) : Sh[ny < -0.3 ? 4 : 2]);
          commitBox(g, L, ink, x - 9, top - 9, x + 10, fy + 2);
          return;
        }
        // Legs & shoes
        const legCol = leg && leg.id === 1 ? Sh[1] : Sk[1], legCol2 = leg && leg.id === 1 ? Sh[2] : Sk[2];
        K.thick(L, x - dir, fy - 10, x - 2 * dir, fy - 5, 2, legCol); K.thick(L, x - 2 * dir, fy - 5, x - 2 * dir, fy - 2, 2, legCol);
        K.thick(L, x + dir, fy - 10, x + 3 * dir, fy - 6, 2, legCol2); K.thick(L, x + 3 * dir, fy - 6, x + 3 * dir, fy - 2, 2, legCol2);
        rect(L, x - 2 * dir - (dir < 0 ? 2 : 0), fy - 1, 3, 1, hx('#dcd8d0')); rect(L, x + 3 * dir - (dir < 0 ? 1 : 0), fy - 1, 3, 1, hx('#eeeae2'));
        // Shorts / hakama + shirt / haori
        X.poly(L, [x - 3, fy - 13, x + 4, fy - 13, x + 4 + (dir > 0 ? 1 : 0), fy - 7, x - 3 - (dir < 0 ? 1 : 0), fy - 7], leg && leg.id === 1 ? hx('#1c1e2e') : PP_SHORTS[2]);
        X.poly(L, [x - 3 + lean, top, x + 4 + lean, top, x + 4, fy - 12, x - 3, fy - 12], (xx, yy) => {
          const nx = (xx + 0.5 - (x + 0.5 + lean * (fy - 12 - yy) / (fy - 12 - top))) / 3.5;
          return Sh[nx * Lx > 0.25 ? 3 : nx * Lx > -0.45 ? 2 : 1];
        });
        if (leg && leg.id === 1) rect(L, x - 3, fy - 13, 7, 2, hx('#e0b858')); // obi sash
        K.thick(L, x + lean - dir, top + 3, x + 2 * dir, top + 7, 2, Sh[1]);
        K.thick(L, x + 2 * dir, top + 7, x + 4 * dir, top + 6, 2, Sk[1]);
        // Head
        const hcx = x + 0.5 + lean + 0.5 * dir, hcy = top - 3.4;
        rect(L, Math.round(hcx - 1), top - 1, 2, 2, Sk[1]);
        K.ell(L, hcx, hcy, 3.5, 3.7, (xx, yy, nx, ny) => {
          if (ny < -0.3 || (nx * dir < -0.25 && ny < (pl.long ? 0.95 : 0.35))) return pl.hair[ny < -0.6 && nx * Lx > -0.2 ? 3 : 2];
          return K.cel(nx, ny, [Lx * 0.6, -0.5, 0.62], [Sk[1], Sk[2], Sk[3], Sk[3]]);
        });
        if (pl.long) rect(L, Math.round(hcx - 3 * dir - (dir > 0 ? 1 : 0)), Math.round(hcy + 1), 2, 3, pl.hair[1]);
        if (leg && leg.id === 0) {
          // Neon visor!
          rect(L, Math.round(hcx - 1 + dir), Math.round(hcy - 1), 4, 2, keyCol);
        } else if (leg && leg.id === 1) {
          // Headband with fluttering tail
          rect(L, Math.round(hcx - 3), Math.round(hcy - 2), 6, 1, hx('#ece4d4'));
          put(L, Math.round(hcx - 4 * dir), Math.round(hcy - 1 + Math.sin(t * 6) * 0.6), hx('#ece4d4'));
        } else {
          put(L, Math.round(hcx + 1.6 * dir - 0.5), Math.round(hcy), Sk[0]);
        }
        commitBox(g, L, leg && leg.id === 0 ? mix(keyCol, ink, 0.55) : ink, x - 9, top - 9, x + 10, fy + 1);
      }

      function paddlePos(pl, t, sp) {
        const dir = pl.dir, S = pl.sh, me = pl.side < 0 ? 0 : 1;
        const kNow = Math.floor(t / D), kLast = kNow % 2 === me ? kNow : kNow - 1, kNext = kLast + 2;
        const ready = [S[0] + 5 * dir, S[1] + 6], tl = t - kLast * D, tn = kNext * D - t, smN = smash.has(kNext), smL = smash.has(kLast);
        const backP = smN ? [S[0] - 5 * dir, S[1] - 6] : [S[0] - 2 * dir, S[1] + 9];
        let p = ready;
        if (tn < 0.9 * D) {
          const contact = toScr(ballAt(kNext * D + 1e-4, sp));
          if (tn > 0.32 * D) { const q = ease((0.9 * D - tn) / (0.58 * D)); p = [lerp(ready[0], backP[0], q), lerp(ready[1], backP[1], q)]; }
          else { const q = (0.32 * D - tn) / (0.32 * D); p = [lerp(backP[0], contact[0], q * q), lerp(backP[1], contact[1], q * q)]; }
        } else if (kLast >= 0 && tl < 0.75 * D) {
          const contact = toScr(ballAt(kLast * D + 1e-4, sp)), fol = smL ? [S[0] + 6 * dir, S[1] + 9] : [S[0] + 8 * dir, S[1] - 1];
          if (tl < 0.2 * D) { const q = ease(tl / (0.2 * D)); p = [lerp(contact[0], fol[0], q), lerp(contact[1], fol[1], q)]; }
          else { const q = ease((tl - 0.2 * D) / (0.55 * D)); p = [lerp(fol[0], ready[0], q), lerp(fol[1], ready[1], q)]; }
        }
        return p;
      }
      function arm(pl, t, sp) {
        const dir = pl.dir, S = pl.sh, p = paddlePos(pl, t, sp);
        let hx0 = p[0] - 2.6 * dir, hy0 = p[1] + 1.6;
        const dd = Math.hypot(hx0 - S[0], hy0 - S[1]);
        if (dd > 10) { hx0 = S[0] + (hx0 - S[0]) * 10 / dd; hy0 = S[1] + (hy0 - S[1]) * 10 / dd; }
        const ex = lerp(S[0], hx0, 0.45) - dir * 0.5, ey = lerp(S[1], hy0, 0.45) + 1.2;
        K.thick(L, S[0], S[1], ex, ey, 2, pl.shirt[2]);
        K.thick(L, ex, ey, hx0, hy0, 2, leg && leg.id === 2 ? pl.shirt[3] : pl.skin[2]);
        K.thick(L, hx0, hy0, lerp(hx0, p[0], 0.6), lerp(hy0, p[1], 0.6), 1, PP_WOOD[3]);
        K.ell(L, p[0] + 0.5, p[1] + 0.5, 2.3, 2.6, (x, y, nx, ny) => (nx * -dir + ny > 0.7 ? rubPal[1] : nx * -dir + ny < -0.6 ? rubPal[4] : rubPal[3]));
        commitBox(g, L, leg && leg.id === 0 ? mix(rubPal[4], ink, 0.4) : ink, Math.min(S[0], p[0]) - 5, Math.min(S[1], p[1]) - 5, Math.max(S[0], p[0]) + 5, Math.max(S[1], p[1]) + 5);
        // Holo Echo afterimage in Neon Arcade
        if (leg && leg.id === 0 && lFx === 'Holo Echo') {
          const prev = paddlePos(pl, t - 0.14, sp);
          addGlow(g, prev[0], prev[1], 3, rubPal[4], 0.35);
        }
      }

      // Spectator Cat or Scoreboard detail
      function drawDetails(t, ballX) {
        if (!leg && detailK === 'Scoreboard') {
          const sx0 = 20, sy0 = yN + 5;
          rect(g, sx0, sy0, 11, 7, PP_IRON[1]); rect(g, sx0 + 1, sy0 + 1, 4, 5, hx('#2a3650')); rect(g, sx0 + 6, sy0 + 1, 4, 5, hx('#5a2626'));
          put(g, sx0 + 2, sy0 + 2 + (scoreL % 3), hx('#f4eedc')); put(g, sx0 + 7, sy0 + 2 + (scoreR % 3), hx('#f4eedc'));
          rect(g, sx0 + 5, sy0, 1, 7, PP_IRON[3]);
        }
        if (!leg && detailK === 'Spectator Cat') {
          const cx = 25, cy = n - 4, look = clamp(Math.round((ballX - cx) / 10), -1, 1);
          const jump = bursts.length ? Math.round(Math.max(0, 1 - (t - bursts[bursts.length - 1].t0) * 3) * 3) : 0;
          const catC = hx('#8c5228'), catL = hx('#c88248'), catW = hx('#ecdcc4');
          K.ell(g, cx, cy - jump, 3.2, 2.3, catC);
          rect(g, cx - 1, cy - 1 - jump, 3, 2, catW);
          K.ell(g, cx + look * 0.5, cy - 3 - jump, 2.4, 2.1, catL);
          put(g, cx - 2 + look * 0.5, cy - 5 - jump, catC); put(g, cx + 2 + look * 0.5, cy - 5 - jump, catC);
          put(g, cx - 1 + look, cy - 3 - jump, hx('#16141e')); put(g, cx + 1 + look, cy - 3 - jump, hx('#16141e'));
          const tw = Math.round(Math.sin(t * 5) * 1.4);
          put(g, cx + 3, cy - 1 - jump, catL); put(g, cx + 4, cy - 2 - jump + tw, catW);
        }
        // Ambient legendary animated particles (petals/snow/aurora/meteors/score)
        if (leg && leg.id === 0 && lFx === 'Score Surge') {
          const pulse = 0.5 + 0.5 * Math.sin(t * 6);
          rect(g, 19, 2, 12, 4, mix(ambCol, keyCol, 0.25));
          rect(g, 20, 3, Math.min(10, 2 + ((scoreL + scoreR + Math.floor(t)) % 9)), 2, mix(keyCol, hx('#fff4c8'), pulse * 0.5));
        } else if (leg && leg.id === 1) {
          const pCol = lFx === 'Sakura' ? hx('#f6b4c8') : lFx === 'Autumn Maple' ? hx('#e06834') : hx('#f2f6ff');
          for (let k = 0; k < 10; k++) {
            const px = ((K.hash(k, 11, 3) * n + t * (lFx === 'Snowfall' ? 3.5 : 7)) % n + n) % n;
            const py = ((K.hash(k, 22, 3) * n + t * (lFx === 'Snowfall' ? 6 : 4.5) + Math.sin(t * 3 + k) * 1.5) % n + n) % n;
            put(g, px, py, pCol);
          }
        } else if (leg && leg.id === 2) {
          if (lFx === 'Aurora Ribbon') {
            for (let x = 8; x < n - 8; x++) {
              const ay = Math.round(6 + Math.sin(x * 0.16 + t * 1.5) * 2.2 + Math.cos(x * 0.08 - t) * 1.2);
              const ac = mix(hx('#48c8e8'), hx('#a864e8'), x / n);
              for (let dy = -2; dy <= 1; dy++) {
                const yy = ay + dy;
                if (yy >= 1 && yy < 16) d[yy * n + x] = mix(d[yy * n + x], ac, dy === 0 ? 0.65 : dy === -1 ? 0.42 : 0.22);
              }
            }
          } else if (lFx === 'Meteor Shower') {
            for (let m = 0; m < 2; m++) {
              const mp = (t * 0.55 + m * 0.5) % 1;
              if (mp < 0.35) {
                const mx = 10 + m * 22 + mp * 45, my = 3 + m * 4 + mp * 18;
                X.line(g, mx, my, mx - 4, my - 1.5, hx('#ffe6a8')); put(g, mx, my, hx('#fffef2'));
              }
            }
          } else {
            // Solar Flare rim
            const fX = 12 + Math.sin(t * 0.8) * 3;
            addGlow(g, fX, 6, 7, hx('#ffd688'), 0.3);
            put(g, fX, 6, hx('#fff8dc'));
          }
        }
      }

      function drawBall(t, sp) {
        const b = ballAt(t, sp), [x, y] = toScr(b), on = Math.abs(b.u) < 1;
        // Shadow
        const shy = on ? sy(b.v) : sy(b.v) + LEGH, shw = b.h < 0.15 ? 3 : 2;
        const shc = on ? TB[0] : mix(ambCol, ink, 0.4);
        if (!(leg && leg.id === 2 && !on)) rect(g, Math.round(x - shw / 2), Math.round(shy), shw, 1, shc);
        // Trail
        const fast = b.sm || matchK === 'Pro Spin' || Math.abs(sp) > 0.25 || (leg && leg.id === 0 && lFx === 'Comet Tail');
        const trN = leg && leg.id === 0 && lFx === 'Comet Tail' ? 6 : fast ? 4 : 2;
        for (let j = trN; j >= 1; j--) {
          const [px, py] = toScr(ballAt(t - j * D * (fast ? 0.04 : 0.065), sp));
          const tc = leg && leg.id === 0 ? mix(keyCol, ballPal[2], 0.4) : leg && leg.id === 1 ? hx('#2a2838') : ballPal[2];
          put(g, Math.round(px - 0.5), Math.round(py - 0.5), mix(tc, d[clamp(Math.round(py), 0, n - 1) * n + clamp(Math.round(px), 0, n - 1)] || tc, j / (trN + 1.5)));
        }
        if (leg && (leg.id === 0 || leg.id === 2)) addGlow(g, x, y, 4.2, keyCol, 0.35);
        const bx = Math.round(x - 1.5), by = Math.round(y - 1.5);
        for (let yy = 0; yy < 3; yy++) for (let xx = 0; xx < 3; xx++) {
          const corner = (xx !== 1 && yy !== 1);
          const c = xx + yy <= 1 ? ballPal[3] : xx + yy >= 3 ? ballPal[1] : ballPal[2];
          if (corner) { const gx2 = bx + xx, gy2 = by + yy; if (gx2 >= 0 && gx2 < n && gy2 >= 0 && gy2 < n) d[gy2 * n + gx2] = mix(d[gy2 * n + gx2], c, 0.55); }
          else put(g, bx + xx, by + yy, c);
        }
        // Bounce burst
        if (b.sm && b.p >= b.fa && b.p < b.fa + 0.14) {
          const bxs = sx(-((b.k % 2 === 0) ? -1 : 1) * 0.4, b.v), bys = sy(b.v);
          for (const [dx, dy] of [[-2, -1], [2, -1], [-1, -2], [1, -2]]) {
            put(g, bxs + dx * 1.2, bys + dy, keyCol); put(g, bxs + dx * 2, bys + dy * 1.6, ballPal[3]);
          }
        }
        return [x, y];
      }

      return (t0, dt) => {
        const t = t0 + ph;
        // Handle taps: IMMEDIATE smash on current shot + next shot + visual burst at tap AND ball!
        for (const tp of g.input.taps()) {
          tapSeq++;
          const kNow = Math.floor(t / D);
          smash.add(kNow); smash.add(kNow + 1);
          if (tp.x < 0.5) scoreL++; else scoreR++;
          const tx = tp.x * n, ty = tp.y * n;
          bursts.push({ x: tx, y: ty, t0: t, col: keyCol });
          const [bx, by] = toScr(ballAt(t, spinForce));
          bursts.push({ x: bx, y: by, t0: t, col: ballPal[3] });
          lampVel += (tp.x - 0.5) * 3.5;
        }
        // Handle hold/drag: live spin curve + aim vortex + lamp sway!
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          spinTargetX = g.input.x * n; spinTargetY = g.input.y * n;
          const desired = clamp((24 - spinTargetY) / 18, -0.7, 1.1);
          spinForce = lerp(spinForce, desired, 0.32);
          lampVel += clamp((spinTargetX - lampX) * 0.04, -0.5, 0.5);
        } else {
          spinForce *= 0.88;
        }
        lampVel = (lampVel - lampSwing * 5 * (dt || 0.08)) * 0.9;
        lampSwing = clamp(lampSwing + lampVel * (dt || 0.08), -1, 1);

        d.set(back);
        if (hasLamp) drawLamp(lampSwing);
        for (const pl of players) body(pl, t);
        blitOverlay(d, frontOv);
        for (const pl of players) arm(pl, t, spinForce);
        const [ballX, ballY] = drawBall(t, spinForce);
        drawDetails(t, ballX);

        // ---- Rare Find visual art (Ping Pong)
        if (!leg && rf.tier === 1) {
          // Rare · Champion Trophy: gleaming 24k gold cup on foreground stool + golden shimmer behind ball
          const tx0 = mir > 0 ? 5 : 41, ty0 = 44;
          rect(L, tx0 - 1, ty0 + 2, 7, 3, hx('#3a2414')); rect(L, tx0, ty0 + 1, 5, 1, hx('#c89228'));
          rect(L, tx0 + 2, ty0 - 1, 1, 2, hx('#e6b83c'));
          rect(L, tx0, ty0 - 5, 5, 4, hx('#f4ca44')); rect(L, tx0 + 1, ty0 - 5, 2, 3, hx('#fff4a8'));
          put(L, tx0 - 1, ty0 - 4, hx('#d8a428')); put(L, tx0 + 5, ty0 - 4, hx('#d8a428'));
          commitBox(g, L, ink, tx0 - 3, ty0 - 7, tx0 + 7, ty0 + 6);
          addGlow(g, tx0 + 2, ty0 - 3, 5.5, hx('#ffd854'), 0.28 + 0.12 * Math.sin(t * 4.5));
          if (((t * 5) | 0) % 2 === 0) put(g, tx0 + 1, ty0 - 6, hx('#fffce0'));
          put(g, Math.round(ballX - mir * 2), Math.round(ballY), hx('#ffe270'));
        } else if (!leg && rf.tier === 2) {
          // Secret · Umpire Parrot: scarlet & gold macaw perched on the foreground net post, head tracking ballX!
          const px0 = Math.round(sx(0, 1.05)), py0 = Math.round(sy(1.05)) - NH - 3;
          const look = ballX < px0 ? -1 : 1, flap = bursts.length > 0 ? 1 : 0;
          // Tail feathers hanging down
          X.line(L, px0, py0 + 2, px0 - look * 2, py0 + 6, hx('#2a74c8'));
          put(L, px0 - look, py0 + 5, hx('#f4c83c'));
          // Body & wing
          K.ell(L, px0, py0, 2.5, 2.8, (x, y, nx, ny) => (ny > 0.2 ? hx('#e6b832') : hx('#d82c34')));
          rect(L, px0 - look * (1 + flap), py0 - 1 - flap, 2, 2, hx('#2c88d8'));
          // Head, white cheek & hooked beak
          K.ell(L, px0 + look, py0 - 3, 2.1, 2.0, hx('#e6383c'));
          put(L, px0 + look * 2, py0 - 3, hx('#fff4dc'));
          put(L, px0 + look * 3, py0 - 2, hx('#f4c438'));
          put(L, px0 + look * 2, py0 - 4, ink);
          commitBox(g, L, ink, px0 - 5, py0 - 6, px0 + 5, py0 + 7);
        }

        // Draw drag spin vortex ring & curving arc indicator
        if (dragging) {
          addGlow(g, spinTargetX, spinTargetY, 4.5, keyCol, 0.4);
          for (let a = 0; a < 6; a++) {
            const ang = t * 7 + a * TAU / 6;
            put(g, spinTargetX + Math.cos(ang) * 3.2, spinTargetY + Math.sin(ang) * 3.2, keyCol);
          }
          put(g, lerp(ballX, spinTargetX, 0.5), lerp(ballY, spinTargetY, 0.5), ballPal[3]);
        }
        // Draw active tap spark bursts
        for (let i = bursts.length - 1; i >= 0; i--) {
          const bs = bursts[i], age = t - bs.t0;
          if (age > 0.55) { bursts.splice(i, 1); continue; }
          const r = 1.5 + age * 14, fade = 1 - age / 0.55;
          for (let a = 0; a < 8; a++) {
            const ang = a * TAU / 8 + age * 2;
            const px = bs.x + Math.cos(ang) * r, py = bs.y + Math.sin(ang) * r;
            put(g, px, py, mix(bs.col, ballPal[3], fade * 0.5));
          }
        }
      };
    },
  });

  // ============================================================================
  // 2. BOWLING
  // ============================================================================
  const BW_BALL = {
    Cobalt: pal('#0a1430 #142a64 #2448a0 #4a78cc #9cc0ec'),
    Ruby: pal('#2a060e #5a0e1c #921c2a #c8403e #ec8a78'),
    Violet: pal('#1a0a30 #34165e #562a94 #8456c0 #bc9ce4'),
    Emerald: pal('#04201a #0c4232 #186a4c #34966a #82c8a0'),
    Amber: pal('#2e1404 #62300a #a05a12 #d08a2a #f2c070'),
    Rose: pal('#2e0c22 #5e1a44 #962e6a #c85a92 #eca0c4'),
    Gold: pal('#3a2406 #764e10 #b88424 #e4b848 #fff0a0'),
  };
  const BW_SHIRT = {
    Teal: [pal('#0a1c20 #12363a #1e5458 #347a78 #5aa09a'), pal('#2a2416 #4a4028 #807048 #b0a070 #d8cc9c')],
    Cherry: [pal('#1e080c #3a1018 #5e1a24 #883034 #b0544e'), pal('#24242a #4a4a52 #7a7a82 #b0b0b4 #dcdcd8')],
    Mustard: [pal('#241a06 #42320c #6a5216 #967628 #c09e48'), pal('#0e1426 #1a2644 #2a3c66 #44608c #7090b8')],
    Lilac: [pal('#1a1426 #2e2444 #4a3a66 #6e5a8e #9a88b6'), pal('#1e1018 #3a1e2c #62344a #8e5068 #ba7a92')],
  };
  const BW_LOOK = {
    'Retro Maple': {
      key: hx('#f4f0e4'), amb: hx('#161020'), pit: hx('#0a0810'),
      lane: pal('#24140e #3a2216 #563420 #764a2c #98663c #b8844e #d2a466'),
      gutter: pal('#0e0c14 #181620 #24222e #343240'),
      cap: pal('#201a24 #3a3040 #5a4a5a'),
      mask: pal('#180a10 #28121c #3a1c28 #502834'),
      deco: pal('#7a441e #b8742c #e8aa50'),
      glow: 0,
    },
    'Cosmic Glow': {
      key: hx('#e8eeff'), amb: hx('#0c0820'), pit: hx('#060410'),
      lane: pal('#100a1c #1a1028 #261834 #342244 #463058 #5a4070 #72548a'),
      gutter: pal('#080614 #100c24 #1c183c #2e2858'),
      cap: pal('#0e3a4a #1a6a7a #4ac0c8'),
      mask: pal('#08061a #100c2a #18123a #22184a'),
      deco: pal('#4a2284 #d04498 #58dce4'),
      glow: 1,
    },
    'Vintage Lodge': {
      key: hx('#fae2b0'), amb: hx('#101614'), pit: hx('#080c0a'),
      lane: pal('#1c100a #2e1c10 #462b18 #623e22 #805630 #a07040 #be8e56'),
      gutter: pal('#0c1210 #14201c #20302a #2e443c'),
      cap: pal('#2c2414 #4e3e20 #7c6434'),
      mask: pal('#0c1a14 #142a20 #1e3e30 #2c5442'),
      deco: pal('#78521c #b88834 #e6bc64'),
      glow: 0,
    },
    'Sunny Pier': {
      key: hx('#fff6dc'), amb: hx('#243850'), pit: hx('#121a28'),
      lane: pal('#483422 #644a32 #846444 #a48258 #c2a070 #dcc08c #f0d8a8'),
      gutter: pal('#1e2a38 #2c3e52 #3e546c #566e88'),
      cap: pal('#284c6c #3e6e94 #6298bc'),
      mask: pal('#1a385c #264e7c #36689c #4c84b8'),
      deco: pal('#c8503c #e89642 #f8e094'),
      glow: 0,
    },
    'Royal Parquet': {
      key: hx('#ffe8b4'), amb: hx('#180a16'), pit: hx('#0c060c'),
      lane: pal('#281214 #401e1c #5e3026 #804832 #a46440 #c68652 #e2aa6c'),
      gutter: pal('#140810 #220e1a #341626 #4a2236'),
      cap: pal('#4e3210 #84581c #c89438'),
      mask: pal('#220814 #380e20 #52182e #702640'),
      deco: pal('#9c6a1e #d8a238 #fae088'),
      glow: 0,
    },
  };
  const BW_PIN = pal('#30304e #5e6084 #9ea2bc #d2d2d8 #ecebe6 #fbf8ee');
  const BW_STRIPE = pal('#5a0e14 #a02028 #d04038');
  const pinW = s => s < 0.32 ? 0.62 + 0.38 * Math.sin(s / 0.32 * Math.PI / 2) : s < 0.66 ? 1 - (s - 0.32) / 0.34 * 0.6 : s < 0.86 ? 0.4 + Math.sin((s - 0.66) / 0.2 * Math.PI / 2) * 0.2 : 0.6 - (s - 0.86) / 0.14 * 0.45;
  const BW_PINS = [[0, 0], [-0.29, 1], [0.29, 1], [-0.58, 2], [0, 2], [0.58, 2], [-0.87, 3], [-0.29, 3], [0.29, 3], [0.87, 3]];
  const BW_LEAVES = [[9], [6], [6, 9], [3], [5, 9], [8], [2, 5, 9], [7]];

  add({
    name: 'Bowling', countTraits: ["Alley","Style","Rack","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to launch an instant power throw or turbo-hook the ball; hold and drag across the lane to aim and bend the curve live.',
    recipe: 'Behind the bowler at the foul line looking down a polished lane—from classic maple and cosmic neon to vintage lodge, coastal pier, or royal parquet. Tap for an instant power throw or mid-lane turbo boost; hold and drag to steer the ball into the pocket.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Bowling', ['Magma Forge', 'Glacier Ice', 'Earthrise Alley']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (fixed stream)
      const seed = R.int(1, 99999);
      const alleyK = wpickU(g, mixU(seed, 19), 'Retro Maple', [['Retro Maple', 26], ['Cosmic Glow', 22], ['Vintage Lodge', 20], ['Sunny Pier', 18], ['Royal Parquet', 14]]);
      const ballK = wpickU(g, mixU(seed, 29), 'Cobalt', [['Cobalt', 22], ['Ruby', 20], ['Emerald', 16], ['Amber', 14], ['Violet', 12], ['Rose', 9], ['Gold', 7]]);
      const shirtK = wpickU(g, mixU(seed, 37), 'Teal', [['Teal', 28], ['Cherry', 28], ['Mustard', 22], ['Lilac', 22]]);
      const styleK = wpickH(g, R, 'Power Hook', [['Power Hook', 44], ['Straight Shot', 24], ['Cranker', 20], ['Trick Spin', 12]]);
      const rackK = wpickH(g, R, 'Full Rack', [['Full Rack', 54], ['Gold Headpin', 18], ['7-10 Split', 13], ['Party Pins', 10], ['Spare Pick', 5]]);
      const handK = g.home ? 'Right' : (R() < 0.72 ? 'Right' : 'Left');
      const laneNo = g.home ? 7 : R.int(1, 24);
      const skinI = g.home ? 0 : R.int(0, 2), hairI = g.home ? 1 : R.int(0, 3);
      const longHair = g.home ? false : R.bool(0.4);
      const hatK = g.home ? 0 : (R() < 0.25 ? 1 : R() < 0.2 ? 2 : 0); // 0 none, 1 cap, 2 headband
      const yhBase = g.home ? 7 : R.int(6, 9);
      const camBase = g.home ? 0.3 : R.range(0.18, 0.38);
      const phBase = g.home ? 0 : R.range(-0.5, 0.9);

      // Legendary rolls
      let lCol = '', lArch = '', lFx = '', rf = { tier: 0, label: 'None', R: null };
      if (leg) {
        if (leg.id === 0) { // Magma Forge
          lCol = wpick(leg.R, [['Solar Magma', 34], ['Crimson Caldera', 33], ['Blue Sulfur', 33]]);
          lArch = wpick(leg.R, [['Runic Gate', 34], ['Basalt Spires', 33], ['Forge Furnace', 33]]);
          lFx = wpick(leg.R, [['Ash Drift', 34], ['Lava Sparks', 33], ['Meteor Trail', 33]]);
          T(g, 'Magma', lCol); T(g, 'Cavern', lArch); T(g, 'Embers', lFx);
        } else if (leg.id === 1) { // Glacier Ice
          lCol = wpick(leg.R, [['Boreal Teal', 34], ['Polar Rose', 33], ['Astral Violet', 33]]);
          lArch = wpick(leg.R, [['Clear Glacier', 34], ['Snow Drift', 33], ['Prism Frost', 33]]);
          lFx = wpick(leg.R, [['Crimson Parka', 34], ['Amber Parka', 33], ['Cobalt Parka', 33]]);
          T(g, 'Aurora', lCol); T(g, 'Ice', lArch); T(g, 'Gear', lFx);
        } else { // Earthrise Alley
          lCol = wpick(leg.R, [['Blue Earth', 40], ['Blood Eclipse', 35], ['Aurora Crescent', 25]]);
          lArch = wpick(leg.R, [['Basalt Mare', 36], ['Tycho Silver', 34], ['Helium Rim', 30]]);
          lFx = wpick(leg.R, [['Apollo White', 36], ['Mission Orange', 34], ['Obsidian EVA', 30]]);
          T(g, 'Earthrise', lCol); T(g, 'Regolith', lArch); T(g, 'Suit', lFx);
        }
      } else {
        rf = rareOf(g, 'Bowling', 'Golden Headpin', 'Lucky Duck');
        T(g, 'Alley', alleyK); T(g, 'Ball', ballK); T(g, 'Style', styleK); T(g, 'Rack', rackK); T(g, 'Lane', laneNo);
        T(g, 'Rare Find', rf.label);
      }

      const mir = handK === 'Right' ? 1 : -1;
      let Lk = BW_LOOK[alleyK], BL = BW_BALL[ballK], [SH, SH2] = BW_SHIRT[shirtK];
      let pinPal = BW_PIN, stripePal = BW_STRIPE, lavaCol = 0, aurCol1 = 0, aurCol2 = 0;

      if (leg && leg.id === 0) {
        // Magma Forge
        const blueS = lCol === 'Blue Sulfur', crim = lCol === 'Crimson Caldera';
        lavaCol = blueS ? hx('#4cd8ff') : crim ? hx('#ff4a28') : hx('#ff9428');
        Lk = {
          key: blueS ? hx('#b8f4ff') : hx('#ffd688'), amb: hx('#120a14'), pit: hx('#0c060c'),
          lane: pal('#14101a #1e1824 #2a2230 #382e3e #483c4e #5c4c5e #725e6e'),
          gutter: blueS ? pal('#103868 #1c6ec0 #38a8f0 #98e6ff')
            : crim ? pal('#4e0c0c #941c14 #dc4220 #ff944c')
              : pal('#5c1c08 #a83c10 #ea741c #ffd25c'),
          cap: pal('#241c24 #3a2e38 #56444c'),
          mask: pal('#120c14 #1e141e #2c1e2a #3e2a38'),
          deco: blueS ? pal('#1c5490 #3ca4e8 #9cecff') : pal('#8a2810 #e4661c #ffd468'),
          glow: 1,
        };
        BL = blueS ? pal('#0c284a #1c5ea8 #42a6f0 #8ee0ff #e2faff') : pal('#3a0c08 #862210 #d85a1c #fca238 #fff2a8');
        pinPal = pal('#1a1620 #2e2836 #483e4e #6a5c6c #947e88 #c8a89c');
        stripePal = blueS ? pal('#1e6ca8 #48b8f0 #a4ecff') : pal('#9a2e10 #e86c1c #ffd258');
        SH = pal('#18121a #281e2c #3c2e40 #544256 #725a6c'); SH2 = Lk.deco;
      } else if (leg && leg.id === 1) {
        // Glacier Ice
        aurCol1 = lCol === 'Boreal Teal' ? hx('#3cd4d8') : lCol === 'Polar Rose' ? hx('#f068a8') : hx('#8c74f0');
        aurCol2 = lCol === 'Boreal Teal' ? hx('#7878e8') : lCol === 'Polar Rose' ? hx('#f8c468') : hx('#52c4f4');
        Lk = {
          key: hx('#eef8ff'), amb: hx('#0a142a'), pit: hx('#060c1c'),
          lane: lArch === 'Snow Drift'
            ? pal('#284468 #3a5e88 #527ea8 #709ec4 #94bedc #bcdaf0 #e0f0fc')
            : lArch === 'Prism Frost'
              ? pal('#18244a #283a6c #3e548e #5c76b2 #829cd4 #aec6ec #d8e8fc')
              : pal('#102646 #1a3c68 #28568c #3c74ae #5896cc #82bce4 #b8dff6'),
          gutter: pal('#0a1830 #142c50 #244674 #3c689c'),
          cap: pal('#305882 #5888b2 #92c0e0'),
          mask: pal('#081024 #0e1a36 #16264c #223866'),
          deco: pal('#3874a8 #6ec4ec #d2f2ff'),
          glow: 1,
        };
        BL = pal('#14345c #265c96 #4690cc #82c8f4 #dff6ff');
        pinPal = pal('#284e78 #4678a8 #74aed6 #aad8f2 #d4eefc #f4fbff');
        stripePal = pal('#2a6ea4 #58b0e4 #a8e4ff');
        SH = lFx === 'Crimson Parka' ? pal('#3a0e16 #6a1a24 #a02c34 #ce5050 #ec8c84')
          : lFx === 'Amber Parka' ? pal('#3e2208 #724412 #aa6c20 #d6983c #f2c874')
            : pal('#102044 #1c3a74 #2c5ca6 #4e84cc #88b6e8');
        SH2 = pal('#8a8c98 #b6b8c4 #dce0e8 #f2f4f8 #ffffff'); // fur trim
      } else if (leg && leg.id === 2) {
        // Earthrise Alley (Astral/Space: stark high-contrast moonlight over cratered regolith, Earthrise above)
        const ecl = lCol === 'Blood Eclipse', aur = lCol === 'Aurora Crescent';
        const tych = lArch === 'Tycho Silver', hel = lArch === 'Helium Rim';
        Lk = {
          key: ecl ? hx('#ffdcc4') : aur ? hx('#e6fffa') : hx('#eef6ff'),
          amb: ecl ? hx('#100918') : hx('#070b1a'),
          pit: hx('#050814'),
          lane: tych
            ? pal('#121828 #232e46 #394866 #56688a #7c8fb0 #a8bad6 #dce8f8')
            : hel
              ? pal('#16131c #28222e #413744 #61535c #897676 #b6a092 #e8d8bc')
              : pal('#0d111e #192032 #29334a #3f4c66 #5d6d88 #8697b0 #c2d0e2'),
          gutter: ecl ? pal('#280b14 #621c22 #c4462c #ffa45e')
            : hel ? pal('#261a0a #5a4014 #b28426 #ffe070')
              : aur ? pal('#082228 #124c56 #28a6a0 #7cf8e2')
                : pal('#0a1c38 #164276 #2e8cd0 #86e6ff'),
          cap: hel ? pal('#201b24 #5e5054 #e2d2b4') : pal('#161d2e #4a5a78 #ccdcf0'),
          mask: pal('#040612 #070b1e #0c122e #131c42'),
          deco: ecl ? pal('#8a241c #e85c2e #ffc874')
            : aur ? pal('#186872 #42dcc4 #ffe478')
              : pal('#1a4e8e #46a8f4 #aef0ff'),
          glow: 1,
        };
        BL = lFx === 'Mission Orange' ? pal('#34120c #762c16 #c4541e #f49438 #ffe894')
          : lFx === 'Obsidian EVA' ? pal('#0a0e1e #18223c #2e4068 #5884bc #b8e6ff')
            : pal('#181f30 #384460 #6c7ea0 #b4c6e0 #f4f8ff');
        pinPal = pal('#12182a #283450 #546688 #94a8c6 #d6e4f4 #f8fcff');
        stripePal = Lk.deco;
        SH = lFx === 'Mission Orange' ? pal('#38120c #6c2414 #ac3e1c #de682e #ffa65c')
          : lFx === 'Obsidian EVA' ? pal('#0e1222 #1c243c #303e5e #50668c #84a2c8')
            : pal('#242c40 #4a5670 #8292b0 #c4d2e4 #f4f8ff');
        SH2 = lFx === 'Mission Orange' ? pal('#163854 #2a6a96 #4eb4e0 #9ce8ff #e4faff')
          : lFx === 'Obsidian EVA' ? pal('#162c44 #28567e #4894c8 #84d0f6 #d6f4ff')
            : pal('#583a10 #9e6c1c #dda434 #f8d464 #fff4b0');
      }

      const ink = mix(Lk.amb, hx('#05040c'), 0.52);
      const skin = SKIN[skinI], hair = HAIR[hairI];
      const z0 = 0.5, A = 24, B = 15, yh = yhBase, camC = -camBase * mir;
      const DZ = 0.2, Z_END = 1.0 + 3 * DZ + 0.2;
      const scr = (x, z, h = 0) => { const D = z + z0; return [25 + (x - camC) * B / D, yh + A / D - h * B / D]; };
      const sc = z => B / (z + z0);

      // ---- Static Background (`back`) ----
      const back = new Uint32Array(n * n), bg = { n, d: back };
      const yEnd = yh + A / (Z_END + z0), yMask = Math.round(yEnd - 1.25 * sc(Z_END));
      const lunarStars = [];
      let earthCx = 25, earthCy = 12, earthR = 8.5;
      if (leg && leg.id === 2) {
        // Precompute Lunar Crater Horizon terrain, starfield, Earthrise & cratered regolith!
        const horiz = new Float32Array(n);
        const sunDir = mir;
        for (let x = 0; x < n; x++) {
          const edge = Math.abs(x - 25) / 25;
          const ridge = Math.sin(x * 0.19 + 0.7) * 1.6 + Math.cos(x * 0.43 - 0.5) * 1.1 + edge * edge * 3.8;
          horiz[x] = yEnd - 1.2 - Math.max(0, ridge);
        }
        // Deep lunar void sky
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          back[y * n + x] = Lk.mask[y < 7 ? 0 : y < 14 ? 1 : 2];
        }
        // Starfield (precomputed, with 5 twinkling stars saved for animation)
        for (let s = 0; s < 40; s++) {
          const sx2 = Math.floor(leg.R() * n), sy2 = Math.floor(leg.R() * Math.max(1, yEnd - 2));
          const sc2 = s % 7 === 0 ? hx('#ffe0a4') : s % 3 === 0 ? hx('#9ec8ff') : hx('#edf4ff');
          if (sy2 < horiz[sx2]) {
            put(bg, sx2, sy2, s % 4 === 0 ? mix(sc2, Lk.mask[1], 0.45) : sc2);
            if (lunarStars.length < 6 && sy2 < yEnd - 5) lunarStars.push([sx2, sy2, sc2]);
          }
        }
        // Iconic Earthrise looming behind the lunar horizon!
        earthCx = 25 + (mir > 0 ? 5.5 : -5.5);
        earthCy = Math.round(yEnd) - 6.4;
        earthR = 8.8;
        const ER_SEA = pal('#0c2864 #184ca0 #2a7cd4 #68b8f0 #dff4ff');
        const ER_ECL = pal('#240814 #5c141c #a82a20 #ea5e2c #ffb860');
        const atmoC = lCol === 'Blood Eclipse' ? hx('#ff582a') : lCol === 'Aurora Crescent' ? hx('#46ecc8') : hx('#4cc2ff');
        for (let y = 0; y <= Math.ceil(yEnd + 2) && y < n; y++) for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - earthCx, dy = y + 0.5 - earthCy;
          const dist = Math.hypot(dx, dy);
          if (dist < earthR) {
            const nx = dx / earthR, ny = dy / earthR;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            if (lCol === 'Blood Eclipse') {
              // Dark eclipsed Earth ringed by blazing crimson-copper corona & solar limb flare
              const rim = clamp((dist - (earthR - 2.3)) / 2.3, 0, 1);
              const flare = clamp(-nx * sunDir * 0.65 - ny * 0.65, 0, 1);
              const st = clamp(Math.floor((rim * rim * 3.8 + flare * rim * 1.4)), 0, 4);
              back[y * n + x] = rim < 0.25 ? hx('#0d0614') : ER_ECL[st];
            } else {
              const sunLit = -nx * sunDir * 0.72 - ny * 0.48 + nz * 0.45;
              const cloud = Math.sin(nx * 4.5 + ny * 3.1 + 0.8) + Math.cos(ny * 6.2 - nx * 2.4) * 0.7;
              const land = Math.sin(nx * 3.2 - ny * 2.6 - 0.5) * Math.cos(ny * 3.4 + nx * 1.5);
              if (sunLit < 0.08) {
                // Dark night hemisphere (+ glowing aurora ribbon for Aurora Crescent!)
                let c = hx('#081026');
                if (lCol === 'Aurora Crescent' && Math.abs(ny + 0.35 + Math.sin(nx * 4) * 0.14) < 0.14) {
                  c = mix(hx('#48f4cc'), hx('#ffe478'), (nx + 1) * 0.5);
                } else if (dist > earthR - 1.3) c = mix(c, atmoC, 0.35);
                back[y * n + x] = c;
              } else {
                let c;
                if (cloud > 0.78) c = ER_SEA[sunLit > 0.52 ? 4 : 3];
                else if (land > 0.35 && lCol === 'Blue Earth') c = sunLit > 0.5 ? hx('#4ca888') : hx('#22685a');
                else c = ER_SEA[clamp(Math.floor(sunLit * 3.6), 0, 3)];
                if (dist > earthR - 1.2) c = mix(c, atmoC, 0.48);
                back[y * n + x] = c;
              }
            }
          } else if (dist < earthR + 3.0) {
            const k = (1 - (dist - earthR) / 3.0);
            const boost = lCol === 'Blood Eclipse' ? 0.82 : 0.55;
            back[y * n + x] = mix(back[y * n + x], atmoC, k * k * boost);
          }
        }
        if (lCol === 'Blood Eclipse') {
          // Diamond-ring solar flare glint on upper limb
          const fx = earthCx - sunDir * earthR * 0.68, fy = earthCy - earthR * 0.68;
          addGlow(bg, fx, fy, 4.5, hx('#ffaa50'), 0.72);
          put(bg, fx, fy, hx('#fff8e4'));
        }
        // Jagged moonlit cratered horizon ridge occulting bottom of Earthrise
        for (let x = 0; x < n; x++) {
          const h0 = Math.round(horiz[x]), hNext = Math.round(horiz[clamp(x + sunDir, 0, n - 1)]);
          const slopeLit = h0 <= hNext;
          for (let y = h0; y <= Math.ceil(yEnd) && y < n; y++) {
            const dy = y - h0;
            back[y * n + x] = dy === 0 ? (slopeLit ? Lk.lane[6] : Lk.lane[3]) : dy === 1 ? (slopeLit ? Lk.lane[3] : Lk.lane[1]) : Lk.lane[0];
          }
        }
        // Lunar surface: stark high-contrast moonlit lane + cratered side regolith plains
        const craters = [];
        for (let c = 0; c < 14; c++) {
          const side = (c & 1) ? 1 : -1;
          const cxw = side * (1.45 + leg.R() * 1.65);
          const czw = 0.08 + leg.R() * 1.45;
          const cr = 0.16 + leg.R() * 0.24;
          craters.push([cxw, czw, cr]);
        }
        for (let y = Math.floor(yEnd) + 1; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          const D = A / (y + 0.5 - yh), z = D - z0, xl = (x + 0.5 - 25) * D / B + camC;
          const ax = Math.abs(xl);
          const lit = clamp(0.24 + (z - 0.08) * 0.52, 0, 1);
          if (ax <= 1.0) {
            // Moonlit lunar-base lane with stark sidelight & ejecta rays
            const seam = Math.abs(((xl + 1) / 0.4) % 1 - 0.5) > 0.5 - 0.5 * D / B / 0.4;
            const deck = z > 0.93;
            const sideLight = -xl * sunDir * 0.24;
            let v = lit * 0.72 + sideLight + (deck ? 0.14 : 0) - (seam && !deck ? 0.12 : 0);
            if (lArch === 'Tycho Silver') {
              const ray = Math.sin(xl * 9.5 + z * 4.5);
              if (ray > 0.74) v += 0.2;
            } else if (lArch === 'Helium Rim') {
              if (Math.abs(xl) > 0.86) v += 0.18;
            }
            if (!deck && K.hash(Math.floor(xl * 6), Math.floor(z * 11), 37) < 0.07) v -= 0.22;
            back[i] = Lk.lane[clamp(Math.floor(v * (Lk.lane.length - 0.01)), 0, Lk.lane.length - 1)];
          } else if (ax <= 1.18) {
            // Glowing telemetry gutter rail trench
            const dash = ((Math.floor(z * 16) & 1) === 0) ? 1 : 0;
            const edge = ax < 1.05 || ax > 1.13;
            back[i] = Lk.gutter[edge ? (dash ? 3 : 2) : 0];
          } else {
            // Stark cratered lunar regolith outside the lane!
            let v = clamp(0.28 + (z - 0.1) * 0.30 - xl * sunDir * 0.045 + (K.hash(x >> 1, y >> 1, 13) - 0.5) * 0.14, 0.10, 0.85);
            for (let c = 0; c < craters.length; c++) {
              const [cxw, czw, cr] = craters[c];
              const dx = (xl - cxw) / cr, dz = (z - czw) / (cr * 0.82);
              const r2 = dx * dx + dz * dz;
              if (r2 < 1.38) {
                if (r2 < 0.76) v = dx * sunDir < 0.15 ? 0.04 : 0.28; // deep shadow bowl
                else v = dx * sunDir > -0.05 ? 0.96 : 0.16; // razor-sharp moonlit crater lip!
                break;
              }
            }
            back[i] = Lk.lane[clamp(Math.floor(v * (Lk.lane.length - 0.01)), 0, Lk.lane.length - 1)];
          }
        }
      } else {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < yMask) {
            if (leg && leg.id === 1) {
              // Arctic sky instead of solid masking panel
              back[i] = Lk.mask[Math.min(3, Math.floor(y / Math.max(1, yMask) * 3.5))];
            } else {
              back[i] = Lk.mask[y < 2 ? 1 : y > yMask - 3 ? 2 : (K.hash(x >> 3, 0, 5) < 0.5 ? 0 : 1)];
            }
            continue;
          }
          if (y <= yEnd) { back[i] = Lk.pit; continue; }
          const D = A / (y + 0.5 - yh), z = D - z0, xl = (x + 0.5 - 25) * D / B + camC;
          let lx = xl, nb = 0;
          if (Math.abs(lx) > 1.32) { nb = 1; lx = xl - Math.sign(xl) * 2.64; }
          const ax = Math.abs(lx);
          const lit = clamp(0.26 + (z - 0.1) * 0.54, 0, 1) * (nb ? 0.6 : 1);
          if (ax <= 1) {
            const seam = Math.abs(((lx + 1) / 0.4) % 1 - 0.5) > 0.5 - 0.5 * D / B / 0.4, deck = z > 0.93;
            let v = lit * 0.85 + (deck ? 0.1 : 0) - (seam && !deck ? 0.09 : 0);
            if (!nb && Math.abs(lx) < 0.25) v += 0.05;
            if (!leg && alleyK === 'Royal Parquet' && !deck) {
              const chev = ((Math.floor(z * 14) + Math.floor(Math.abs(lx) * 5)) & 1) ? 0.06 : -0.05;
              v += chev;
            }
            if (leg && leg.id === 1 && lArch === 'Clear Glacier') {
              const cr = Math.sin(lx * 7 + z * 9);
              if (Math.abs(cr) < 0.08) v += 0.18;
            }
            back[i] = Lk.lane[clamp(Math.floor(v * (Lk.lane.length - 0.01)), 0, Lk.lane.length - 1)];
          } else if (ax <= 1.2) {
            if (leg && leg.id === 0) {
              // Molten glowing lava gutters!
              const pulse = Math.sin(z * 14 + x * 0.4) * 0.5 + 0.5;
              back[i] = Lk.gutter[clamp(1 + Math.floor(pulse * 2.8), 0, 3)];
            } else {
              back[i] = Lk.gutter[Math.min(3, Math.floor(lit * 2.5 + (ax < 1.04 ? 1 : 0)))];
            }
          } else {
            back[i] = Lk.cap[Lk.glow ? 1 : Math.min(2, Math.floor(lit * 2.2))];
          }
        }
      }

      // Header / Masking unit details
      if (!leg) {
        rect(bg, 0, yMask - 1, n, 1, mix(Lk.mask[3], Lk.key, 0.38));
        const ym = Math.round((yMask - 1) / 2);
        for (let k = -3; k <= 3; k++) {
          const [cx] = scr(k * 2.64, Z_END);
          for (let j = -3; j <= 3; j++) {
            const sx2 = Math.round(cx + j * 6.5);
            const c = Lk.deco[Lk.glow ? 1 + ((j + k) & 1) : ((j + k) & 1 ? 1 : 0)];
            if (alleyK === 'Cosmic Glow') {
              X.line(bg, sx2 - 1, ym + 1, sx2, ym - 1, c); X.line(bg, sx2, ym - 1, sx2 + 1, ym + 1, c);
            } else if (alleyK === 'Vintage Lodge') {
              K.ell(bg, sx2, ym, 1.5, 1.5, c);
            } else {
              rect(bg, sx2 - 1, ym, 3, 1, c); rect(bg, sx2, ym - 1, 1, 3, c);
            }
          }
        }
        const s2 = String(laneNo), tw = s2.length * 6 - 1, x0 = Math.round(scr(0, Z_END)[0] - tw / 2);
        rect(bg, x0 - 2, 0, tw + 4, yMask - 1, Lk.mask[3]); rect(bg, x0 - 1, 0, tw + 2, yMask - 2, Lk.mask[0]);
        X.text(bg, s2, x0, Math.max(0, yMask - 9), Lk.deco[2]);
      } else if (leg.id === 0) {
        // Magma Forge volcanic header
        rect(bg, 0, yMask - 1, n, 1, Lk.deco[1]);
        if (lArch === 'Basalt Spires') {
          for (let x = 2; x < n; x += 5) {
            const h = 2 + Math.floor(K.hash(x, 7, 3) * 4);
            X.poly(bg, [x - 2, yMask - 1, x + 2, yMask - 1, x, yMask + h], Lk.mask[2]);
          }
        } else if (lArch === 'Forge Furnace') {
          for (let x = 4; x < n - 4; x += 3) rect(bg, x, 2, 1, yMask - 3, Lk.deco[1]);
        } else {
          // Runic Gate
          for (let x = 6; x < n - 6; x += 8) {
            rect(bg, x, 3, 4, 1, Lk.deco[2]); rect(bg, x + 1, 4, 2, 4, Lk.deco[1]); put(bg, x + 2, 6, Lk.deco[2]);
          }
        }
      } else if (leg.id === 1) {
        // Glacier ice arch & peaks
        for (let s = 0; s < 14; s++) put(bg, Math.floor(leg.R() * n), Math.floor(leg.R() * (yMask - 2)), hx('#eef8ff'));
        // Jagged ice arch shoulders
        X.poly(bg, [0, 0, 12, 0, 6, yMask + 2, 0, yMask + 3], Lk.cap[0]);
        X.poly(bg, [n, 0, n - 12, 0, n - 6, yMask + 2, n, yMask + 3], Lk.cap[0]);
        rect(bg, 0, yMask - 1, n, 1, Lk.deco[1]);
      } else {
        // Earthrise Alley: flanking lunar beacon pylons along the gutter horizon
        for (const side of [-1.18, 1.18]) {
          const [px, py] = scr(side, 1.05);
          rect(bg, Math.round(px), Math.round(py) - 3, 1, 3, Lk.cap[1]);
          put(bg, Math.round(px), Math.round(py) - 4, Lk.deco[2]);
          addGlow(bg, px, py - 4, 2.6, Lk.deco[1], 0.5);
        }
      }

      // Arrows, dots & foul line
      for (let a = -3; a <= 3; a++) {
        const [ax, ay] = scr(a * 0.27, 0.34), [dx, dy] = scr(a * 0.27, 0.06);
        const arrowC = leg && leg.id === 0 ? Lk.deco[1] : leg && leg.id === 2 ? Lk.deco[2] : Lk.lane[1];
        put(bg, ax, ay - 1, arrowC); rect(bg, ax - 1, ay, 3, 1, arrowC);
        if (a & 1) put(bg, dx, dy, arrowC);
      }
      const [, fy0] = scr(0, 0.01);
      if (leg && leg.id === 2) {
        const [flx] = scr(-1.05, 0.01), [frx] = scr(1.05, 0.01);
        rect(bg, Math.round(flx), Math.round(fy0), Math.round(frx - flx), 1, Lk.deco[1]);
      } else {
        rect(bg, 0, Math.round(fy0), n, 1, leg && leg.id === 0 ? Lk.deco[0] : Lk.gutter[1]);
      }

      const L = K.layer(n), pinInk = mix(pinPal[0], Lk.pit, 0.45);
      const PARTY_COLS = [pal('#7a1c1c #cc3c3c #f48474'), pal('#1c4c7a #3c84cc #7ec4f8'), pal('#6e5210 #c49828 #f4dc6c')];
      const GOLD_PIN = pal('#5e3c0c #9e6c1c #d8a238 #f6d46c #fff4b8 #fffce4');

      function drawPin(x, z, h, th, pinIdx, out) {
        const sc0 = sc(z), len = 0.86 * sc0, rB = 0.135 * sc0, [bx0, by0] = scr(x, z, h);
        const ax = Math.sin(th), ay = -Math.cos(th), steps = Math.max(4, Math.ceil(len * 2));
        const isGold = !leg && rackK === 'Gold Headpin' && pinIdx === 0;
        const pp = isGold ? GOLD_PIN : pinPal;
        const sp = !leg && rackK === 'Party Pins' ? PARTY_COLS[pinIdx % 3] : stripePal;
        for (let k = 0; k <= steps; k++) {
          const s = k / steps, cx = bx0 + ax * s * len, cy = by0 + ay * s * len, r = Math.max(0.5, rB * pinW(s));
          for (let q = -r; q <= r; q += 0.5) {
            const px = Math.floor(cx - ay * q), py = Math.floor(cy + ax * q);
            if (px < 0 || py < 0 || px >= n || py >= n) continue;
            const side = q / r;
            const c = s > 0.6 && s < 0.7 && len > 4 ? sp[side < -0.3 ? 1 : 2] : pp[side > 0.75 ? 2 : side > 0.3 ? 3 : side < -0.45 ? 5 : 4];
            L.d[py * n + px] = c;
          }
        }
        if (out) { const m = len + rB + 2; out.push([bx0 - m, by0 - m, bx0 + m, by0 + m]); }
      }

      // ---- Roll Simulation + Live Aim & Instant Throw Interaction ----
      const PER = 7.6, T_REL = 0.9, T_HIT = 2.95, T_SWEEP = 5.0, T_RACK = 5.8, T_READY = 6.6;
      let start = -phBase, idx = 0, tapSeq = 0;
      let aimBias = 0, turbo = 0, strikeFlash = 0;
      const sparks = []; // { x, y, vx, vy, t0, col }

      function makeRoll(k, forceAim, forceStrike) {
        const h = j => K.hash(k, seed, j);
        const strike = forceStrike || (g.home && k === 0) || h(1) < 0.52;
        const leave = strike ? [] : BW_LEAVES[Math.floor(h(2) * BW_LEAVES.length)];
        const x0 = mir * (0.06 + 0.1 * h(3));
        const xp = forceAim !== null ? clamp(forceAim, -0.75, 0.75) : mir * (strike ? 0.08 + 0.05 * h(4) : 0.02 + 0.3 * h(4));
        const bulgeMult = styleK === 'Straight Shot' ? 0.12 : styleK === 'Cranker' ? 1.55 : styleK === 'Trick Spin' ? 1.35 : 1.0;
        const bulge = mir * (0.24 + 0.18 * h(5)) * bulgeMult;
        const activeMask = !leg && rackK === '7-10 Split' ? [6, 9]
          : !leg && rackK === 'Spare Pick' ? [0, 3, 5]
            : null;
        const pins = BW_PINS.map(([px, row], i) => {
          const x = px * mir, z = 1 + row * DZ;
          const present = !activeMask || activeMask.includes(i);
          const stand = !present || leave.includes(i);
          const dx = x - xp;
          const sg = Math.abs(dx) < 0.05 ? (h(10 + i) < 0.5 ? -1 : 1) : Math.sign(dx);
          return {
            i, x, z, present, stand,
            delay: 0.02 + Math.hypot(dx, (z - 1) * 3) * 0.15,
            vx: sg * (0.55 + Math.abs(dx) * 0.9 + h(20 + i) * 0.5),
            vz: 0.18 + h(30 + i) * 0.9, sg, hop: 0.14 + h(40 + i) * 0.28,
          };
        });
        return { strike, x0, xp, bulge, pins };
      }
      let cur = makeRoll(0, null, false);

      function ballXZ(rl, p, bias) {
        const hook = styleK === 'Trick Spin' ? Math.sin(TAU * p) * 0.25 : Math.sin(Math.PI * p) * (1 - p * 0.6);
        const x = lerp(rl.x0, rl.xp + bias, p * p) + rl.bulge * hook;
        return [clamp(x, -0.96, 0.96), 0.06 + 0.94 * p];
      }
      const sweepAt = tau => tau < T_SWEEP ? null : tau < T_SWEEP + 0.3 ? { y: (tau - T_SWEEP) / 0.3, z: 0.92 } : tau < T_RACK ? { y: 1, z: lerp(0.92, Z_END, (tau - T_SWEEP - 0.3) / (T_RACK - T_SWEEP - 0.3)) } : tau < T_READY + 0.1 ? { y: 1, z: 0.92 } : tau < T_READY + 0.4 ? { y: 1 - (tau - T_READY - 0.1) / 0.3, z: 0.92 } : null;

      function drawBall(cx, cy, r, rot, lit) {
        const holes = Math.cos(rot) > 0.2;
        if (leg && leg.id === 0) addGlow(g, cx, cy, r + 2.5, lavaCol, 0.4);
        if (leg && leg.id === 2) addGlow(g, cx, cy, r + 2.2, Lk.deco[1], 0.34);
        K.ell(g, cx, cy, r, r, (x, y, nx, ny) => {
          const sw = Math.sin(nx * 3.1 + ny * 2.3 + rot * 1.3) + Math.sin(ny * 4.2 - nx * 1.7 - rot) * 0.7;
          let c = K.cel(nx, ny, leg && leg.id === 2 ? [-0.65 * mir, -0.55, 0.52] : [-0.15 * mir, -0.75, 0.6], [BL[0], BL[1], BL[2], BL[3]]);
          if (sw > 1.05 && c !== BL[0]) c = c === BL[3] ? BL[4] : BL[Math.min(4, BL.indexOf(c) + 1)];
          if (nx * nx + ny * ny < 0.06 && ny < 0 && lit) c = BL[4];
          if (holes && r > 3 && !(leg && leg.id === 2)) {
            const hy = -Math.sin(rot) * 0.55 - 0.1;
            for (const [hx2, hy2] of [[-0.24, hy], [0.24, hy], [0, hy + 0.42]]) if (Math.hypot(nx - hx2, ny - hy2) < 0.16) c = BL[0];
          }
          if (leg && leg.id === 2) {
            // Stark moon-sphere craters + glowing orbital telemetry equatorial ring
            if (Math.abs(ny * 0.85 - nx * 0.35) < 0.13) c = Lk.deco[2];
            else if (Math.hypot(nx - 0.28 * mir, ny + 0.18) < 0.22) c = BL[0];
          }
          return c;
        });
        if (r > 2.4) put(g, Math.round(cx - 0.25 * r * mir - 0.5), Math.round(cy - 0.55 * r - 0.5), Lk.key);
      }

      // ---- Bowler ----
      const bx = 25 - 4 * mir, BY = 4;
      function bowlerPose(tau, rl) {
        const sh = [bx + 5 * mir, 37 + BY], off = [bx - 5 * mir, 37 + BY];
        let hand, offH, ball = null, slide = 0, lean = 0;
        if (tau < 0.22 || tau >= T_READY) { hand = [bx + 5 * mir, 43 + BY]; offH = [bx + 1 * mir, 44 + BY]; ball = { at: [bx + 6 * mir, 43 + BY], r: 3.6, front: false }; }
        else if (tau < 0.56) { const q = ease((tau - 0.22) / 0.34); hand = [lerp(bx + 5 * mir, bx + 10 * mir, q), lerp(43 + BY, 32 + BY, q)]; offH = [lerp(bx + 1 * mir, bx - 10 * mir, q), lerp(44 + BY, 40 + BY, q)]; ball = { at: hand, r: lerp(3.6, 5, q), front: q > 0.3 }; slide = q; }
        else if (tau < T_REL) {
          const q = (tau - 0.56) / (T_REL - 0.56), [rx, rz] = ballXZ(rl, 0, aimBias), rel = scr(rx, rz, 0.21);
          hand = [lerp(bx + 10 * mir, rel[0], q * q), lerp(32 + BY, rel[1], Math.sqrt(q))]; offH = [bx - 11 * mir, 40 + BY];
          ball = { at: hand, r: lerp(5, 0.21 * sc(0.06), q), front: true }; slide = 1; lean = q;
        } else if (tau < T_HIT + 0.3 || !rl.strike) {
          const q = ease((tau - T_REL) / 0.38), down = ease((tau - T_HIT - 0.4) / 0.55);
          hand = [lerp(bx + 10 * mir, bx + 8 * mir, q), lerp(44, 33, q)]; offH = [bx - 11 * mir, 40 + BY];
          if (tau > T_HIT + 0.4) { hand = [lerp(hand[0], bx + 7 * mir, down), lerp(hand[1], 49, down)]; offH = [lerp(offH[0], bx - 7 * mir, down), lerp(40 + BY, 49, down)]; }
          slide = 1; lean = 1 - down;
        } else {
          // Single-arm triumphant fist pump!
          const pump = Math.abs(Math.sin((tau - T_HIT) * TAU * 1.4)) * 2.4, q = ease((tau - T_HIT - 0.3) / 0.25), dn = ease((tau - T_SWEEP - 0.4) / 0.5);
          hand = [lerp(bx + 8 * mir, bx + 9 * mir, q), lerp(33, 28 - pump, q)];
          offH = [lerp(bx - 11 * mir, bx - 7 * mir, q), lerp(40 + BY, 43 + BY, q)];
          if (dn > 0) { hand = [lerp(hand[0], bx + 7 * mir, dn), lerp(hand[1], 49, dn)]; offH = [lerp(offH[0], bx - 7 * mir, dn), lerp(offH[1], 49, dn)]; }
          slide = 1; lean = 0;
        }
        return { sh, off, hand, offH, ball, dy: Math.round(-slide * 1.5 + lean), lean };
      }
      function drawArm(s, h, dy, up) {
        const ex = lerp(s[0], h[0], 0.5) + (h[0] - s[0] > 0 ? -1 : 1) * (up ? 0 : 1.2), ey = lerp(s[1] + dy, h[1], 0.5) + 1;
        K.thick(L, s[0], s[1] + dy, ex, ey, 3, SH[1]);
        K.thick(L, ex, ey, h[0], h[1], 3, leg ? SH[2] : skin[1]);
        K.ell(L, h[0] + 0.5, h[1] + 0.5, 1.6, 1.6, leg ? SH2[2] : skin[2]);
      }
      function drawBowler(po, t) {
        const dy = po.dy, rim = mix(Lk.key, skin[3], 0.4);
        rect(L, bx - 5, 48 + BY + dy, 11, 6, PP_SHORTS[1]);
        X.poly(L, [bx - 7, 36 + BY + dy, bx + 8, 36 + BY + dy, bx + 6, 49 + BY + dy, bx - 5, 49 + BY + dy], (x, y) => {
          const u = (x + 0.5 - bx) / 7.5, yoke = y < 39 + BY + dy, panel = u * mir > 0.35 && u * mir < 0.6;
          const P2 = yoke || panel ? SH2 : SH;
          return P2[y < 37 + BY + dy ? 3 : Math.abs(u) > 0.8 ? 1 : 2];
        });
        if (leg && leg.id === 2) {
          // Sculpted Apollo/Orbital EVA PLSS life-support backpack with blinking telemetry LED!
          rect(L, bx - 4, 37 + BY + dy, 9, 10, SH[1]);
          rect(L, bx - 3, 37 + BY + dy, 7, 9, SH[2]);
          rect(L, bx - 3, 37 + BY + dy, 3, 8, SH[4]); // stark lunar sunlit edge on pack
          rect(L, bx - 2, 39 + BY + dy, 5, 2, SH2[3]); // thermal foil band
          put(L, bx + 2, 43 + BY + dy, (Math.floor(t * 2.5) & 1) ? Lk.deco[2] : Lk.deco[0]);
        } else if (leg && leg.id === 1) {
          // Cozy knit scarf tail
          const wf = Math.round(Math.sin(t * 4) * 1.2);
          X.line(L, bx + 2, 37 + BY + dy, bx + 5 + wf, 44 + BY + dy, SH2[3]);
        }
        rect(L, bx - 1, 36 + BY + dy, 3, 1, SH2[1]);
        rect(L, bx - 1, 33 + BY + dy, 3, 3, leg ? SH[1] : skin[1]);
        const hy = 29.5 + BY + dy + po.lean;
        if (leg && leg.id === 2) {
          // Pressurized EVA space helmet with stark lunar rim light & visor side-glint
          K.ell(L, bx + 0.5, hy, 4.0, 4.0, (x, y, nx, ny) => {
            if (nx * mir > 0.35 && Math.abs(ny) < 0.55) return ny < 0 ? SH2[4] : SH2[2];
            const litH = -nx * mir * 0.65 - ny * 0.55;
            return litH > 0.35 ? SH[4] : litH > -0.1 ? SH[3] : litH > -0.45 ? SH[2] : SH[1];
          });
          rect(L, bx - 3, Math.round(hy + 3), 7, 1, SH2[2]); // neck collar ring
        } else if (leg && leg.id === 1) {
          // Fur-rimmed parka hood
          K.ell(L, bx + 0.5, hy, 4.2, 4.2, (x, y, nx, ny) => (nx * nx + ny * ny > 0.6 ? SH2[2] : SH[2]));
        } else if (leg && leg.id === 0) {
          // Hooded forge smith
          X.poly(L, [bx - 4, hy + 4, bx + 5, hy + 4, bx + 3, hy - 4, bx - 2, hy - 4], SH[2]);
          X.line(L, bx - 2, hy - 4, bx + 3, hy - 4, Lk.deco[2]);
        } else {
          K.ell(L, bx - 3.1, hy + 0.5, 1, 1.3, skin[1]); K.ell(L, bx + 4.1, hy + 0.5, 1, 1.3, skin[1]);
          K.ell(L, bx + 0.5, hy, 3.6, 4, (x, y, nx, ny) => (ny < -0.7 ? hair[3] : ny < -0.2 ? hair[2] : hair[1]));
          if (hatK === 1) { rect(L, bx - 3, Math.round(hy - 4), 7, 3, SH2[3]); rect(L, bx - 4, Math.round(hy - 2), 9, 1, SH2[2]); }
          else if (hatK === 2) rect(L, bx - 3, Math.round(hy - 2), 7, 1, SH2[4]);
          if (longHair) X.poly(L, [bx - 3, hy, bx + 4, hy, bx + 3, hy + 7, bx - 2, hy + 7], hair[1]);
        }
        drawArm(po.off, po.offH, dy, po.offH[1] < 34);
        drawArm(po.sh, po.hand, dy, po.hand[1] < 34);
        commitBox(g, L, ink, 0, 18, n - 1, n - 1);
        if (leg && leg.id === 2) {
          // Razor-sharp 1px comms whip antenna (drawn post-outline so it stays crisp and slender!)
          const ax = bx - 3 * mir, ay = Math.round(hy - 8);
          rect(g, ax, ay, 1, 6, SH[3]);
          put(g, ax, ay, Lk.deco[2]);
        }
        for (let x = bx - 12; x <= bx + 12; x++) for (let y = 18; y < n - 1; y++) {
          const i = y * n + x; if (x < 0 || x >= n) break;
          if (d[i] !== ink && d[i - n] === ink) {
            d[i] = y < 33 + BY + dy ? mix(d[i], rim, 0.45) : mix(d[i], Lk.key, 0.2);
            break;
          }
        }
      }

      return (t, dt) => {
        // Handle taps: IMMEDIATE throw or mid-lane turbo boost!
        for (const tp of g.input.taps()) {
          tapSeq++;
          const targetLaneX = clamp((tp.x - 0.5) * 2.1, -0.85, 0.85);
          const tauNow = t - start;
          if (tauNow < T_REL || tauNow >= T_HIT + 0.5) {
            // Immediately release a fresh charged roll right toward tap X!
            idx++;
            cur = makeRoll(idx, targetLaneX * 0.45, true);
            start = t - T_REL + 0.08;
            aimBias = targetLaneX * 0.25;
            turbo = 1.0;
          } else {
            // Ball is mid-lane: turbo boost & steer sharply!
            turbo = 1.0;
            aimBias = clamp(targetLaneX * 0.5, -0.55, 0.55);
          }
          // Immediate celebratory sparks right at tap!
          for (let s = 0; s < 8; s++) {
            const ang = s * TAU / 8 + tapSeq;
            sparks.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14 - 4, t0: t, col: Lk.deco[2] });
          }
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const targetX = clamp((g.input.x - 0.5) * 1.9, -0.75, 0.75);
          aimBias = lerp(aimBias, targetX * 0.45, 0.35);
        } else {
          aimBias *= 0.94;
        }
        turbo *= 0.9;

        while (t - start >= PER) { start += PER; idx++; cur = makeRoll(idx, null, false); }
        const tau = t - start, rl = cur;
        d.set(back);

        // Animated legendary backdrops (Aurora / Gears / Lava glow)
        if (leg && leg.id === 1) {
          for (let x = 1; x < n - 1; x++) {
            const ay = Math.round(3.5 + Math.sin(x * 0.14 + t * 1.4) * 1.8 + Math.cos(x * 0.08 - t * 0.9) * 1.1);
            const ac = mix(aurCol1, aurCol2, x / n);
            for (let dy = -2; dy <= 2; dy++) {
              const yy = ay + dy;
              if (yy >= 0 && yy < yMask - 1) d[yy * n + x] = mix(d[yy * n + x], ac, dy === 0 ? 0.72 : Math.abs(dy) === 1 ? 0.44 : 0.2);
            }
          }
        } else if (leg && leg.id === 2) {
          // Earthrise Alley: twinkling lunar starfield + shooting meteor + pulsing horizon beacons
          for (let s = 0; s < lunarStars.length; s++) {
            const [sx2, sy2, sc2] = lunarStars[s];
            const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + s * 2.1);
            put(g, sx2, sy2, tw > 0.6 ? hx('#ffffff') : mix(sc2, Lk.mask[0], 0.4));
          }
          const mp = (t * 0.36) % 1;
          if (mp < 0.24) {
            const mx = (mir > 0 ? 5 : 44) + mir * mp * 85, my = 2 + mp * 22;
            X.line(g, mx, my, mx - mir * 3.5, my - 1, Lk.deco[2]);
            put(g, mx, my, hx('#fffef6'));
          }
          if (lCol === 'Blood Eclipse') {
            const fx = earthCx - mir * earthR * 0.68, fy = earthCy - earthR * 0.68;
            const fl = 0.25 + 0.25 * Math.sin(t * 4.2);
            addGlow(g, fx, fy, 3.5, hx('#ffba66'), fl);
          }
        } else if (leg && leg.id === 0) {
          // Rising volcanic embers
          for (let e = 0; e < 8; e++) {
            const ex = (e % 2 === 0 ? 7 : n - 8) + Math.sin(t * 3 + e) * 4;
            const ey = n - ((t * 11 + e * 7) % (n - yMask));
            put(g, ex, ey, Lk.deco[2]);
          }
        }

        // Live drag aim guide on the lane!
        if (dragging) {
          for (let s = 1; s <= 7; s++) {
            const p = s / 8;
            const [ax, az] = ballXZ(rl, p, aimBias);
            const [gx2, gy2] = scr(ax, az, 0.02);
            put(g, gx2, gy2, Lk.deco[2]);
            if (s === 7) addGlow(g, gx2, gy2, 3.5, Lk.deco[2], 0.45);
          }
        }

        // Ball on lane
        let bp = null;
        if (tau >= T_REL && tau < T_HIT + 0.6) {
          const p = (tau - T_REL) / (T_HIT - T_REL);
          const pp = p < 1 ? 1 - Math.pow(1 - p, 1.15) : 1 + (p - 1) * 1.1;
          const [x, z] = p < 1 ? ballXZ(rl, pp, aimBias) : [rl.xp + aimBias + (p - 1) * rl.bulge * -0.6, 1 + (p - 1) * 1.2];
          bp = { x, z, rot: z * (26 + turbo * 14) };
          if (Math.abs(tau - T_HIT) < 0.12 && rl.strike) strikeFlash = 1;
        }
        strikeFlash *= 0.86;
        if (strikeFlash > 0.15) {
          addGlow(g, scr(0, 1.1)[0], yMask + 3, 12, Lk.deco[2], strikeFlash * 0.45);
        }

        // Pins & reflections
        const sw = sweepAt(tau), items = [];
        const rackDrop = tau >= T_RACK && tau < T_READY ? 1 - ease((tau - T_RACK) / (T_READY - T_RACK - 0.1)) : 0;
        const swept = tau >= T_SWEEP + 0.3 && tau < T_RACK;
        for (const q of rl.pins) {
          if (!q.present) continue;
          let x = q.x, z = q.z, h = 0, th = 0, show = true;
          const tt = tau - T_HIT - q.delay;
          if (tau >= T_RACK) { h = rackDrop * 1.6; }
          else if (!q.stand && tt > 0) {
            const k = 1 - Math.exp(-3 * tt);
            x += q.vx * k / 3 * 1.6; z += q.vz * k / 3;
            h = tt < 0.35 ? q.hop * Math.sin(Math.PI * tt / 0.35) : 0;
            th = q.sg * 1.45 * ease(tt / 0.3);
            if (Math.abs(x) > 1.08) x = Math.sign(x) * 1.1;
            if (z > Z_END - 0.05 || tau >= T_SWEEP + 0.3) show = false;
          } else if (swept && q.stand) show = false;
          if (sw && sw.z < z && sw.y >= 1 && !q.stand) show = false;
          if (show) items.push({ z, f: () => { const box = []; drawPin(x, z, h, th, q.i, box); commitBox(g, L, pinInk, ...box[0]); }, refl: h < 0.4 && Math.abs(th) < 0.5 ? [x, z] : null });
        }
        for (const it of items) if (it.refl) {
          const [rx, ry] = scr(it.refl[0], it.refl[1]);
          for (let k = 1; k <= 3; k++) { const i = (Math.round(ry) + k) * n + Math.round(rx - 0.5); if (i >= 0 && i < n * n) d[i] = mix(d[i], pinPal[3], 0.32 - k * 0.07); }
        }
        if (bp && bp.z < Z_END - 0.1) {
          const r = 0.21 * sc(bp.z), [cx, cy] = scr(bp.x, bp.z, 0.21);
          for (let k = 1; k <= Math.round(r); k++) { const i = (Math.round(cy + r) + k) * n + Math.round(cx - 0.5); if (i >= 0 && i < n * n) d[i] = mix(d[i], BL[3], 0.35 - k * 0.3 / r); }
          // Turbo / legendary wake trail behind ball
          if (turbo > 0.15 || (leg && leg.id === 0 && lFx === 'Meteor Trail') || (leg && leg.id === 2)) {
            const [tx2, ty2] = scr(bp.x, Math.max(0.05, bp.z - 0.14), 0.15);
            X.line(g, cx, cy, tx2, ty2, Lk.deco[2]);
            put(g, tx2 - 1, ty2, BL[4]); put(g, tx2 + 1, ty2, BL[4]);
          }
          items.push({ z: bp.z - 0.02, f: () => drawBall(cx, cy, r, bp.rot, true) });
        }
        items.sort((a, b) => b.z - a.z);
        for (const it of items) it.f();

        // Sweep bar
        if (sw) {
          const [lx, ly] = scr(-1.05, sw.z, 0.9 - sw.y * 0.75), [rx2] = scr(1.05, sw.z, 0), hgt = Math.max(2, Math.round(0.35 * sc(sw.z)));
          rect(g, lx, ly, rx2 - lx, hgt, Lk.gutter[2]); rect(g, lx, ly, rx2 - lx, 1, mix(Lk.gutter[3], Lk.key, 0.3));
          rect(g, lx, yMask - 1, 1, Math.max(0, ly - yMask + 1), Lk.gutter[1]); rect(g, rx2 - 1, yMask - 1, 1, Math.max(0, ly - yMask + 1), Lk.gutter[1]);
        }
        if (rackDrop > 0) for (let y = 0; y < yMask; y++) for (let x = 0; x < n; x++) d[y * n + x] = back[y * n + x];

        // Bowler + ball in hand
        const po = bowlerPose(tau, rl);
        if (po.ball && !po.ball.front) drawBall(po.ball.at[0], po.ball.at[1], po.ball.r, 2.5, false);
        drawBowler(po, t);
        if (po.ball && po.ball.front) drawBall(po.ball.at[0], po.ball.at[1], po.ball.r, 2.5, true);

        // ---- Rare Find visual art (Bowling)
        if (!leg && rf.tier === 1) {
          // Rare · Golden Headpin: gleaming 24k gold headpin glow & golden comet dust behind rolling ball
          const hp = rl.pins[0];
          if (hp && hp.present && (tau < T_HIT || hp.stand) && !swept) {
            const [hx0, hy0] = scr(hp.x, hp.z, rackDrop * 1.6);
            rect(g, Math.round(hx0) - 1, Math.round(hy0) - 5, 2, 5, hx('#f4c438'));
            put(g, Math.round(hx0), Math.round(hy0) - 6, hx('#fff4a8'));
            addGlow(g, hx0, hy0 - 3, 5, hx('#ffd64c'), 0.35 + 0.12 * Math.sin(t * 5));
          }
          if (bp && bp.z < Z_END - 0.1) {
            for (let k = 1; k <= 3; k++) {
              const [tx2, ty2] = scr(bp.x, Math.max(0.05, bp.z - k * 0.06), 0.14);
              put(g, Math.round(tx2 + Math.sin(t * 14 + k) * 1.2), Math.round(ty2), k === 1 ? hx('#fff6b8') : hx('#f2be38'));
            }
          }
        } else if (!leg && rf.tier === 2) {
          // Secret · Lucky Duck: cheerful golden rubber duck perched on the gutter rail cheering strikes!
          const dx0 = mir > 0 ? 7 : 42, cheer = strikeFlash > 0.15 ? Math.round(Math.abs(Math.sin(t * 14)) * 2.5) : 0;
          const dy0 = 33 - cheer + Math.round(Math.sin(t * 3.2) * 0.5);
          K.ell(L, dx0, dy0, 3.0, 2.0, (x, y, nx, ny) => (ny < -0.2 ? hx('#ffe858') : hx('#e8b422')));
          K.ell(L, dx0 + mir * 1.4, dy0 - 2.4, 2.0, 1.8, (x, y, nx, ny) => (ny < -0.3 ? hx('#fff288') : hx('#f4c830')));
          put(L, dx0 + mir * 3, dy0 - 2, hx('#ec6e24'));
          put(L, dx0 + mir * 2, dy0 - 3, ink);
          rect(L, dx0 - 1, dy0, 2, 1, hx('#d49818'));
          commitBox(g, L, ink, dx0 - 5, dy0 - 5, dx0 + 5, dy0 + 4);
          if (strikeFlash > 0.15) { put(g, dx0, dy0 - 6, hx('#fff6a8')); put(g, dx0 - 2, dy0 - 5, hx('#ffd448')); put(g, dx0 + 2, dy0 - 5, hx('#ffd448')); }
        }

        // Sparks from tap/turbo
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp2 = sparks[i], age = t - sp2.t0;
          if (age > 0.5) { sparks.splice(i, 1); continue; }
          put(g, sp2.x + sp2.vx * age, sp2.y + sp2.vy * age + 14 * age * age, sp2.col);
        }
      };
    },
  });

  // ============================================================================
  // 3. MINI GOLF
  // ============================================================================
  const MG_FELT = {
    Green: pal('#0c2418 #123622 #1a4a2c #246238 #327a44 #4a9452'),
    Teal: pal('#08221f #0e3430 #154842 #1e5e56 #2c766a #44907e'),
    Blue: pal('#0a1a2e #102844 #183a5c #224e76 #30648e #4880a8'),
    Sage: pal('#1c2818 #2a3c22 #3a522e #4e6c3c #66864e #84a466'),
  };
  const MG_RAIL = {
    Timber: pal('#24140c #3e2414 #5e3a20 #84562e #a87440 #c8985c'),
    Brick: pal('#241010 #3e1a16 #5e2a20 #82402c #a2583a #be7a54'),
    Stone: pal('#22222a #36363e #4e4e56 #6a6a70 #8a8888 #aaa69e'),
    Sandstone: pal('#382012 #58341c #7c4c28 #a46838 #c88a50 #e4b074'),
  };
  const MG_SHIRT = { Royal: pal('#0c1a40 #14306e #1e48a0 #3466c4 #6a94e0'), White: pal('#3a3e4a #6a707c #a4aab4 #ccd0d6 #e8eaea') };
  const MG_BALL = {
    White: pal('#8a8a80 #c8c4b6 #eeeade #fffef8'),
    Yellow: pal('#7a5a10 #c8a020 #f0d040 #fff6a0'),
    Coral: pal('#7a2626 #c44a42 #f07a68 #ffc0b2'),
    Sky: pal('#1e4e72 #3c86b8 #72c0ee #c8ecff'),
    Gold: pal('#6a440c #b47c1c #ecc042 #fff4a8'),
  };
  const MG_LIGHT = {
    Sunny: { key: hx('#fff2cc'), amb: hx('#24405a'), sky: pal('#568ec8 #72a4d4 #8eb8dc #acc8e2'), hedge: pal('#0e1e14 #162c1c #203c26 #2c4e30 #3c6238'), lit: 1, sun: 1 },
    Golden: { key: hx('#ffc274'), amb: hx('#3a2e50'), sky: pal('#646098 #94749c #c28890 #e2a886'), hedge: pal('#140e16 #201820 #2e2426 #40342e #564634'), lit: 0.85, sun: 1 },
    Lanterns: { key: hx('#ffc070'), amb: hx('#141a34'), sky: pal('#0c1030 #141a40 #1e2450 #2c2e5e'), hedge: pal('#060810 #0c1018 #121822 #1a222a #242e32'), lit: 0.45, sun: 0 },
    'Misty Dawn': { key: hx('#ffd8d2'), amb: hx('#343252'), sky: pal('#74709e #988ab0 #bca4bc #dec2c8'), hedge: pal('#1a1e28 #262c36 #343e48 #46525c #5c6a72'), lit: 0.72, sun: 1 },
  };

  add({
    name: 'Mini Golf', countTraits: ["Light","Course","Weather","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to putt immediately or boost the rolling ball with sparks; hold and drag to charge your putt power and stir the breeze.',
    recipe: 'One hole of crazy golf seen up close: a golfer putts through a turning windmill, ski ramp, loop-the-loop, mini castle, or beacon lighthouse across garden, coastal, boardwalk, or desert courses. Tap for an instant putt or kinetic boost; hold and drag to charge power and stir the breeze.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Mini Golf', ['Candy Kingdom', 'Moon Crater', 'Holodeck Links']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (fixed stream)
      const seed = R.int(1, 99999);
      const obK = wpickU(g, mixU(seed, 11), 'Windmill', [['Windmill', 26], ['Ramp', 20], ['Loop', 20], ['Castle', 18], ['Lighthouse', 16]]);
      const lightK = wpickU(g, mixU(seed, 23), 'Sunny', [['Sunny', 38], ['Golden', 26], ['Lanterns', 22], ['Misty Dawn', 14]]);
      const courseK = wpickU(g, mixU(seed, 37), 'Garden', [['Garden', 34], ['Coastal', 26], ['Boardwalk', 22], ['Desert', 18]]);
      const ballK = wpickH(g, R, 'White', [['White', 36], ['Yellow', 24], ['Coral', 20], ['Sky', 14], ['Gold', 6]]);
      const weatherK = wpickH(g, R, 'Clear', [['Clear', 50], ['Breeze', 20], ['Fireflies', 14], ['Sun Shower', 10], ['Rainbow', 6]]);
      const holeNo = g.home ? 7 : R.int(1, 18);
      const mir = g.home ? 1 : R.sign();
      const yNear = g.home ? 52 : R.int(51, 53);
      const teeY = g.home ? 0.3 : R.range(0.27, 0.34);
      const cupY = g.home ? 0.56 : R.range(0.5, 0.64);
      const brk = g.home ? 0.1 : R.range(-0.12, 0.14);
      const rimA = g.home ? 0.6 : R.range(0, TAU);
      const turns = g.home ? 1.1 : R.range(0.6, 1.5);
      const skinI = g.home ? 1 : R.int(0, 2);
      const shirtK = g.home ? 'Navy' : R.pick([['Navy', 'Moss', 'Royal', 'Teal'], ['Navy', 'Moss', 'Royal', 'White'], ['White', 'Teal', 'Mustard', 'Royal']][skinI]);
      const capPick = g.home ? '#5a0e12 #9a1e1e #cc3a2e #ec6a4a' : R.pick(['#5a0e12 #9a1e1e #cc3a2e #ec6a4a', '#3a2a08 #6a4e10 #a87c20 #d8aa48', '#0c2430 #14404e #226070 #3e8496']);
      const hairI = g.home ? 0 : R.int(0, 3);
      const phStart = g.home ? -0.4 : -R.range(0, 2.5);

      // Legendary rolls
      let lTheme = '', lOb = '', lAccent = '', rf = { tier: 0, label: 'None', R: null };
      if (leg) {
        if (leg.id === 0) { // Candy Kingdom
          lTheme = wpick(leg.R, [['Mint Cream', 40], ['Berry Glaze', 35], ['Butterscotch', 25]]);
          lOb = wpick(leg.R, [['Gingerbread Mill', 40], ['Peppermint Loop', 35], ['Wafer Jump', 25]]);
          lAccent = wpick(leg.R, [['Sugar Snow', 40], ['Sprinkles', 35], ['Sparkle Glaze', 25]]);
          T(g, 'Frosting', lTheme); T(g, 'Treat', lOb); T(g, 'Topping', lAccent);
        } else if (leg.id === 1) { // Moon Crater
          lTheme = wpick(leg.R, [['Earthrise', 42], ['Ringed Moon', 33], ['Eclipse Corona', 25]]);
          lOb = wpick(leg.R, [['Radar Dish', 40], ['Crater Ramp', 35], ['Halo Gate', 25]]);
          lAccent = wpick(leg.R, [['Amber Array', 40], ['Cyan Telemetry', 35], ['Coral Signal', 25]]);
          T(g, 'Sky', lTheme); T(g, 'Module', lOb); T(g, 'Beacon', lAccent);
        } else { // Holodeck Links
          lTheme = wpick(leg.R, [['Cyan Gold', 34], ['Amber Matrix', 33], ['Prism Teal', 33]]);
          lOb = wpick(leg.R, [['Holo-Mill', 34], ['Vector Ramp', 33], ['Photon Loop', 33]]);
          lAccent = wpick(leg.R, [['Beam Array', 34], ['Scan Sweep', 33], ['Orbit Rings', 33]]);
          T(g, 'Spectrum', lTheme); T(g, 'Projection', lOb); T(g, 'Emitter', lAccent);
        }
      } else {
        rf = rareOf(g, 'Mini Golf', 'Golden Flagstick', 'Course Gopher');
        T(g, 'Obstacle', obK); T(g, 'Light', lightK); T(g, 'Course', courseK); T(g, 'Ball', ballK); T(g, 'Weather', weatherK);
        T(g, 'Rare Find', rf.label);
      }

      // Resolve effective obstacle archetype & materials
      const effOb = !leg ? obK
        : leg.id === 0 ? (lOb === 'Gingerbread Mill' ? 'Windmill' : lOb === 'Peppermint Loop' ? 'Loop' : 'Ramp')
          : leg.id === 1 ? (lOb === 'Radar Dish' ? 'Windmill' : lOb === 'Halo Gate' ? 'Loop' : 'Ramp')
            : (lOb === 'Holo-Mill' ? 'Windmill' : lOb === 'Photon Loop' ? 'Loop' : 'Ramp');

      let Lt = MG_LIGHT[lightK];
      let FE = MG_FELT[courseK === 'Coastal' ? 'Teal' : courseK === 'Boardwalk' ? 'Blue' : courseK === 'Desert' ? 'Sage' : 'Green'];
      let RA = MG_RAIL[courseK === 'Coastal' ? 'Stone' : courseK === 'Boardwalk' ? 'Brick' : courseK === 'Desert' ? 'Sandstone' : 'Timber'];
      let BA = MG_BALL[ballK];
      let FL = pal('#5a0e12 #9a1e1e #cc3a2e #ec6a4a');
      let beaconCol = hx('#ffd26a');

      let holoHot = hx('#ffd252'), holoWire = hx('#48e0ff');
      const EMIT = pal('#0c1220 #1a2438 #2e3e58 #546a88 #8ea8c6 #d8ecff');
      if (leg && leg.id === 0) {
        // Candy Kingdom
        Lt = {
          key: hx('#fff0d8'), amb: hx('#4e2a4a'),
          sky: pal('#a06ca8 #c886b6 #eaacc8 #fbd4dc'),
          hedge: pal('#5a2648 #843a68 #b0588c #d882b0 #f4b2d2'),
          lit: 0.95, sun: 1,
        };
        FE = lTheme === 'Mint Cream' ? pal('#1c5850 #2a786c #3e9a8a #5ec0ae #8ce0ce #c2f4e8')
          : lTheme === 'Berry Glaze' ? pal('#4c1830 #762648 #a43c68 #cc5e8c #ea8cb2 #fabed6')
            : pal('#4c2e16 #744822 #a06834 #c88e4e #e6b674 #f8daa4');
        RA = pal('#7a1c28 #be3644 #f2747c #fae8e8 #ffffff #ffffff');
        BA = pal('#682058 #b83c94 #f272c4 #ffcef0');
        FL = pal('#5e2258 #9c388c #d860be #f89ce2');
      } else if (leg && leg.id === 1) {
        // Moon Crater
        beaconCol = lAccent === 'Cyan Telemetry' ? hx('#62dcff') : lAccent === 'Coral Signal' ? hx('#ff6c58') : hx('#ffc452');
        Lt = {
          key: hx('#eef6ff'), amb: hx('#080c1c'),
          sky: pal('#050816 #080d22 #0c1430 #121c40'),
          hedge: pal('#141826 #202638 #30384c #444e64 #5c6880'),
          lit: 0.8, sun: 1,
        };
        FE = pal('#1c202e #2a3042 #3c445a #545e76 #707c96 #929eb8');
        RA = pal('#222a3a #364258 #4e5e7a #7084a4 #9eb4d4 #d0e2f8');
        BA = pal('#8a8c98 #c4c8d4 #eceef6 #ffffff');
        FL = lAccent === 'Cyan Telemetry' ? pal('#124864 #207aa4 #42b8e2 #96e8ff')
          : lAccent === 'Coral Signal' ? pal('#5a1414 #9e2620 #de4a38 #ff947c')
            : pal('#5c380c #9e6618 #de9e30 #ffd872');
      } else if (leg && leg.id === 2) {
        // Holodeck Links (Futuristic: Volumetric Hologram Deck rising from a sleek metallic emitter base)
        const ambM = lTheme === 'Amber Matrix', prT = lTheme === 'Prism Teal';
        holoWire = ambM ? hx('#ffbe42') : prT ? hx('#3ef2d0') : hx('#42e4ff');
        holoHot = ambM ? hx('#58eeff') : prT ? hx('#ffdc58') : hx('#ffd24c');
        beaconCol = holoHot;
        Lt = {
          key: holoHot, amb: hx('#050814'),
          sky: pal('#040712 #070d1e #0b142c #111d3c'),
          hedge: pal('#081022 #0e1a34 #16264a #203664 #2e4a82'),
          lit: 0.9, sun: 1,
        };
        FE = ambM ? pal('#1c1208 #38240c #644014 #a0681e #e2a634 #ffe88c')
          : prT ? pal('#061c20 #0c383a #146060 #249890 #4adac4 #b2fff0')
            : pal('#061a2a #0c344e #145c7c #2292b8 #48d2f2 #b0f6ff');
        RA = ambM ? pal('#4a2c0c #8a5616 #cc8a22 #f6c246 #fff2a8 #ffffff')
          : prT ? pal('#0e4a4a #1c807c #34c2b2 #7ef2e2 #d6fff8 #ffffff')
            : pal('#0e3c5c #1c6e98 #34b2e2 #7ce8ff #d6faff #ffffff');
        BA = ambM ? pal('#124c68 #2292be #58e6ff #d8fcff') : pal('#5a320c #b2701c #f6c444 #fff6b4');
        FL = ambM ? pal('#104460 #1e82b0 #4cd8f8 #c0f8ff') : pal('#58300c #aa6a18 #f2be3c #fff2a4');
      }

      const ink = mix(Lt.amb, hx('#05060c'), 0.55);
      const isHolo = !!(leg && leg.id === 2);
      const holoInk = isHolo ? FE[4] : ink;
      const sunX = -mir, yNearEff = isHolo ? 42.5 : yNear, yDep = isHolo ? 28.5 : 34;
      const gx = (Xw, Yw) => 25 + mir * (Xw - 0.5) * (isHolo ? (48 - 14 * Yw) : (56 - 18 * Yw)), gy = Yw => yNearEff - Yw * yDep;
      const scr = (Xw, Yw, h = 0) => [gx(Xw, Yw), gy(Yw) - h];
      const cupX = 0.84, obY = 0.42;

      // ---- Static Background (`back`) ----
      const back = new Uint32Array(n * n), bg = { n, d: back };
      const yFar = gy(0.92);
      K.bands(bg, 0, Math.round(yFar - 5), Lt.sky);

      if (!leg) {
        if (weatherK === 'Rainbow') {
          const RB = [hx('#e8685c'), hx('#f4b458'), hx('#68b896'), hx('#689ce0')];
          for (let r = 0; r < 4; r++) {
            for (let a = 0; a <= Math.PI; a += 0.04) {
              const rx = 25 + Math.cos(a) * (20 - r), ry = yFar - 2 - Math.sin(a) * (15 - r);
              if (ry >= 0 && ry < yFar - 3) put(bg, rx, ry, mix(back[Math.floor(ry) * n + Math.floor(rx)], RB[r], 0.55));
            }
          }
        }
        if (courseK === 'Coastal') {
          // Distant sparkling ocean + warm-sail boats + picket fence
          const SEA = lightK === 'Lanterns' ? pal('#0a1630 #12244a #1c3664') : pal('#245a88 #3474a4 #4c92c0');
          K.bands(bg, Math.round(yFar - 8), Math.round(yFar), SEA);
          for (const sx2 of [8, 40]) { X.poly(bg, [sx2, yFar - 8, sx2, yFar - 12, sx2 + 3, yFar - 8], hx('#f4c88c')); }
          rect(bg, 0, Math.round(yFar - 3), n, 3, hx('#c8c2b6'));
          for (let x = 1; x < n; x += 3) rect(bg, x, Math.round(yFar - 5), 2, 2, hx('#e6e0d4'));
        } else if (courseK === 'Desert') {
          // Warm layered canyon mesas & tiny saguaro
          const MS = lightK === 'Lanterns' ? pal('#1c1428 #2c1e36') : pal('#8e4a38 #b86c4c');
          X.poly(bg, [0, yFar, 8, yFar - 11, 20, yFar - 11, 26, yFar], MS[1]);
          X.poly(bg, [28, yFar, 34, yFar - 9, 46, yFar - 9, n, yFar], MS[0]);
          const cx = mir > 0 ? 42 : 7;
          rect(bg, cx, yFar - 8, 2, 7, hx('#2a5430')); rect(bg, cx - 2, yFar - 6, 2, 1, hx('#2a5430')); rect(bg, cx - 2, yFar - 7, 1, 2, hx('#2a5430'));
        } else {
          // Hedge (Garden & Boardwalk)
          for (let y = Math.round(yFar - 9); y < n; y++) for (let x = 0; x < n; x++) {
            const top = yFar - 6 - 3 * Math.abs(Math.sin(x * 0.55 + seed)) - 2 * K.hash(x >> 2, 0, seed);
            if (y >= top) {
              let c = Lt.hedge[clamp(Math.floor(1 + (y - top) * 0.25 + (K.hash(x >> 1, y >> 1, 3) < 0.25 ? 1 : 0) + (y - top < 1.5 ? Lt.lit * 1.5 : 0)), 0, 4)];
              if (courseK === 'Garden' && K.hash(x, y, seed + 5) < 0.045) c = (x & 1) ? hx('#f48ca4') : hx('#fae078');
              back[y * n + x] = c;
            }
          }
          if (courseK === 'Boardwalk') {
            const BN = [hx('#e05448'), hx('#f4c448'), hx('#4ca8d0')];
            for (let k = 0; k < 8; k++) X.poly(bg, [k * 7, 2, k * 7 + 5, 2, k * 7 + 2, 6], BN[k % 3]);
          }
        }
      } else if (leg.id === 0) {
        // Candy Kingdom gumdrop hills & lollipop trees
        for (let y = Math.round(yFar - 9); y < n; y++) for (let x = 0; x < n; x++) {
          const top = yFar - 5 - 4 * Math.abs(Math.sin(x * 0.22 + 1));
          if (y >= top) back[y * n + x] = Lt.hedge[clamp(Math.floor(1 + (y - top) * 0.35), 0, 4)];
        }
        const lolCols = [hx('#f47098'), hx('#68d0c4'), hx('#f8c454')];
        for (let k = 0; k < 4; k++) {
          const lx = 6 + k * 12, ly = Math.round(yFar - 9 - (k % 2) * 3);
          rect(bg, lx, ly, 1, 7, hx('#f4ece4'));
          K.ell(bg, lx + 0.5, ly - 1, 3.2, 3.2, lolCols[k % 3]);
          put(bg, lx, ly - 2, hx('#fff8f4'));
        }
      } else if (leg.id === 1) {
        // Moon Crater starfield + Earthrise / Ringed Moon / Eclipse + crater ridges
        for (let s = 0; s < 28; s++) put(bg, Math.floor(leg.R() * n), Math.floor(leg.R() * (yFar - 4)), s % 4 === 0 ? hx('#ffdca0') : hx('#eef4ff'));
        const px = mir > 0 ? 13 : 37, py = 7;
        if (lTheme === 'Earthrise') {
          K.ell(bg, px, py, 5.2, 5.2, (x, y, nx, ny) => nx * mir > 0.35 ? hx('#0c1430') : (Math.sin(x * 0.7 + y * 0.5) > 0.3 ? hx('#dceef8') : hx('#3886cc')));
        } else if (lTheme === 'Ringed Moon') {
          K.ell(bg, px, py, 4.2, 4.2, (x, y, nx) => nx > 0.2 ? hx('#8c6238') : hx('#e6b874'));
          X.line(bg, px - 8, py + 2, px + 8, py - 2, hx('#f4dc9c'));
        } else {
          addGlow(bg, px, py, 8, hx('#ffc458'), 0.6);
          K.ell(bg, px, py, 4.4, 4.4, hx('#060814'));
        }
        for (let y = Math.round(yFar - 7); y < n; y++) for (let x = 0; x < n; x++) {
          const top = yFar - 4 - 3 * Math.sin(x * 0.19) - 2 * Math.cos(x * 0.43);
          if (y >= top) back[y * n + x] = y - top < 1.2 ? Lt.hedge[4] : Lt.hedge[clamp(Math.floor(1 + (y - top) * 0.25), 0, 3)];
        }
      } else {
        // Holodeck Links: Dark Futuristic Projection Chamber + Volumetric Rising Light Cone + Sleek Emitter Plinth!
        K.bands(bg, 0, n, Lt.sky);
        // Subtle recessed chamber wall ribs & telemetry pips
        for (const px of [3, 46]) {
          rect(bg, px, 2, 1, 41, Lt.hedge[1]);
          put(bg, px, 6, holoWire); put(bg, px, 14, holoHot);
        }
        // Soft volumetric upward projection cone fanning from emitter base (y=44) up into the chamber
        for (let y = 10; y < 44; y++) {
          const fy = (44 - y) / 34;
          const halfW = 19 + fy * 7;
          const x0 = Math.max(0, Math.floor(25 - halfW)), x1 = Math.min(n - 1, Math.ceil(25 + halfW));
          const coneK = (1 - fy * 0.72) * ((y & 1) ? 0.16 : 0.08);
          for (let x = x0; x <= x1; x++) {
            const edge = 1 - Math.abs(x + 0.5 - 25) / halfW;
            back[y * n + x] = mix(back[y * n + x], holoWire, clamp(edge * 1.4, 0, 1) * coneK);
          }
        }
        if (lAccent === 'Beam Array') {
          for (const bx2 of [10, 18, 25, 32, 40]) {
            for (let y = 15; y < 44; y++) {
              const str = (y > 37 ? 0.45 : 0.16) * ((y & 1) ? 1 : 0.45);
              back[y * n + bx2] = mix(back[y * n + bx2], bx2 === 25 ? holoHot : holoWire, str);
            }
          }
        } else if (lAccent === 'Scan Sweep') {
          // Flanking holographic elevation readout bars along the dark chamber walls
          for (let k = 0; k < 5; k++) {
            const ry = 5 + k * 3, rw = 2 + ((k * 3) % 4);
            rect(bg, 5, ry, rw, 1, k === 2 ? holoHot : FE[3]);
            rect(bg, n - 5 - rw, ry, rw, 1, k === 1 ? holoHot : FE[3]);
          }
        } else {
          // Orbit Rings + corner HUD reticle brackets
          for (const [rx, ry, col] of [[21, 3.2, FE[3]], [15, 2.2, holoHot]]) {
            for (let a = 0; a < TAU; a += 0.07) {
              put(bg, 25 + Math.cos(a) * rx, 41.5 + Math.sin(a) * ry, col);
            }
          }
          rect(bg, 2, 2, 4, 1, holoWire); rect(bg, 2, 2, 1, 4, holoWire);
          rect(bg, n - 6, 2, 4, 1, holoWire); rect(bg, n - 3, 2, 1, 4, holoWire);
        }
      }

      // Gravel / foreground strip (or Sleek Metallic Emitter Base for Holodeck Links!)
      if (isHolo) {
        // Sleek beveled gunmetal & titanium holographic emitter deck (y=43..48)
        X.poly(bg, [1, 48, 5, 43, 45, 43, 49, 48], (x, y) => {
          if (y === 43) return x > 14 && x < 36 ? EMIT[5] : EMIT[4]; // razor-sharp chrome bevel rim
          if (y === 44) return EMIT[2];
          if (y === 45 || y === 46) return (x > 7 && x < 43) ? EMIT[0] : EMIT[1]; // recessed lens channel
          return EMIT[1];
        });
        rect(bg, 5, 43, 40, 1, EMIT[4]);
        rect(bg, 16, 43, 18, 1, EMIT[5]); // specular center glint
        rect(bg, 2, 48, 46, 1, EMIT[2]);
        rect(bg, 0, 49, n, 1, Lt.sky[0]);
        // Glowing emitter projector apertures along the recessed channel
        for (const lx of [10, 18, 25, 32, 40]) {
          const lc = lx === 25 ? holoHot : holoWire;
          addGlow(bg, lx, 44.5, 3.6, lc, 0.5);
          rect(bg, lx - 1, 45, 3, 2, lc);
          put(bg, lx, 45, hx('#ffffff'));
        }
      } else {
        const GR = leg && leg.id === 0 ? pal('#5a323e #7e4a58 #a26874 #c88c96')
          : leg && leg.id === 1 ? pal('#141826 #202638 #2e364c #3e4862')
            : pal('#3a3430 #54493f #6e6252 #8a7c66');
        for (let y = Math.round(gy(-0.02)); y < n; y++) for (let x = 0; x < n; x++) back[y * n + x] = GR[(K.hash(x, y, 9) < 0.18 ? 1 : 2) - (Lt.lit < 0.6 ? 1 : 0)];
      }

      // Felt / surface
      const felt = (Xw, Yw) => Xw > -0.04 && Xw < 1.04 && Yw > 0.08 && Yw < 0.86;
      for (let y = 0; y < n; y++) {
        const Yw = (yNearEff - y - 0.5) / yDep;
        for (let x = 0; x < n; x++) {
          const Xw = 0.5 + mir * (x + 0.5 - 25) / (isHolo ? (48 - 14 * Yw) : (56 - 18 * Yw));
          if (!felt(Xw, Yw)) continue;
          if (isHolo) {
            // Translucent holographic wireframe deck with crisp scanlines & subtle coordinate grid!
            const gxCell = Math.abs(((Xw * 6) % 1 + 1) % 1 - 0.5) > 0.44;
            const gyCell = Math.abs(((Yw * 5) % 1 + 1) % 1 - 0.5) > 0.44;
            const scan = (y & 1) === 0;
            let c;
            if (gxCell && gyCell) c = holoHot; // bright glowing vertex node!
            else if (gxCell || gyCell) c = scan ? FE[3] : FE[2];
            else c = mix(back[y * n + x], scan ? FE[1] : FE[0], scan ? 0.58 : 0.45);
            back[y * n + x] = c;
          } else {
            let v = Lt.sun ? 0.5 + 0.2 * (sunX * mir < 0 ? 1 - Xw : Xw) + 0.2 * Yw : 0.25 + 0.5 * Yw;
            v *= Lt.lit < 0.6 ? 0.85 : 1;
            if (leg && leg.id === 1 && K.hash(x >> 1, y >> 1, 41) < 0.07) v -= 0.18; // lunar craters
            back[y * n + x] = FE[clamp(Math.floor(v * 5.99), 0, 5)];
          }
        }
      }
      // Angled volumetric hard-light projection beams rising from emitter plinth to floating hologram corners!
      if (isHolo) {
        const [lx0, ly0] = scr(-0.04, 0.08), [rx0, ry0] = scr(1.04, 0.08);
        X.line(bg, 10, 43, Math.round(lx0), Math.round(ly0), FE[3]);
        X.line(bg, 40, 43, Math.round(rx0), Math.round(ry0), FE[3]);
        X.line(bg, 25, 43, 25, Math.round(ly0) + 1, holoHot);
      }
      // Border rail
      const railPts = [];
      for (let k = 0; k <= 60; k++) { const q = k / 60; railPts.push([-0.04 + 1.08 * q, 0.08], [-0.04 + 1.08 * q, 0.86]); }
      for (let k = 0; k <= 30; k++) { const q = k / 30; railPts.push([-0.04, 0.08 + 0.78 * q], [1.04, 0.08 + 0.78 * q]); }
      for (const [Xw, Yw] of railPts) {
        const [x, y] = scr(Xw, Yw), near = Yw < 0.1, hgt = near ? 3 : 2;
        for (let k = 0; k < hgt; k++) {
          let c = RA[near ? (k === hgt - 1 ? 4 : 2) : (k === hgt - 1 ? 3 : 1)];
          if (leg && leg.id === 0) c = (((Math.floor(x) + k) % 4) < 2) ? RA[4] : RA[1]; // candy cane stripes!
          if (isHolo) c = k === hgt - 1 ? RA[4] : ((k === 0 && !near) ? FE[1] : FE[2]);
          put(bg, x, y - k, c);
        }
        if (near && !isHolo) put(bg, x, y + 1, RA[0]);
      }
      if (leg && leg.id === 0 && lAccent === 'Sprinkles') {
        const spC = [hx('#f86888'), hx('#f8d858'), hx('#68d8f0'), hx('#b084f4')];
        for (let x = 2; x < n - 2; x += 4) put(bg, x, Math.round(gy(0.08)) - 1, spC[x % 4]);
      } else if (leg && leg.id === 1) {
        // Pulsing rail beacon posts on Moon Crater
        for (const bx2 of [0.05, 0.5, 0.95]) {
          const [rx, ry] = scr(bx2, 0.86);
          put(bg, rx, ry - 2, beaconCol); addGlow(bg, rx, ry - 2, 2.5, beaconCol, 0.4);
        }
      } else if (isHolo) {
        // Blazing corner hard-light emitter nodes on all 4 corners of the floating deck!
        for (const [cxw, cyw] of [[-0.04, 0.08], [1.04, 0.08], [-0.04, 0.86], [1.04, 0.86]]) {
          const [rx, ry] = scr(cxw, cyw);
          addGlow(bg, rx, ry - 2, 2.8, holoHot, 0.5);
          put(bg, rx, ry - 2, holoHot); put(bg, rx, ry - 3, hx('#ffffff'));
        }
      }

      // Hole / Cup
      const [cux, cuy] = scr(cupX, cupY);
      K.ell(bg, cux, cuy, 3.4, 1.9, isHolo ? holoHot : leg && leg.id === 1 ? beaconCol : FE[4]);
      K.ell(bg, cux, cuy + 0.2, 2.8, 1.4, mix(ink, FE[0], 0.3));
      if (isHolo) addGlow(bg, cux, cuy, 4.5, holoHot, 0.42);

      // ---- Ball Path ----
      const BALLR = 2.3, path = [], L = K.layer(n);
      const pushSeg = (fn, k) => { for (let i = 0; i <= k; i++) path.push(fn(i / k)); };
      const obX = 0.5, LOOPX = 0.5, LOOPR = 5.5, x1 = 0.25;
      const isTunnel = effOb === 'Windmill' || effOb === 'Castle' || effOb === 'Lighthouse';
      const entry = isTunnel ? 0.4 : effOb === 'Ramp' ? 0.32 : 0.42;
      const lowG = leg && leg.id === 1;

      pushSeg(q => {
        const [x, y] = scr(lerp(x1, entry, q), lerp(teeY, obY, ease(q)));
        const hop = lowG ? Math.abs(Math.sin(q * Math.PI * 2)) * 3.2 : 0;
        return [x, y, hop, 0];
      }, 24);
      const wmW = 7;
      if (isTunnel) {
        pushSeg(q => { const [x, y] = scr(lerp(entry, 0.6, q), obY); return [x, y, 0, q > 0.06 && q < 0.94 ? 1 : 0]; }, 20);
      } else if (effOb === 'Ramp') {
        const jumpH = lowG ? 14 : 10;
        pushSeg(q => { const [x, y] = scr(lerp(0.32, 0.54, q), obY); return [x, y, q * 6, 0]; }, 18);
        pushSeg(q => { const [x, y] = scr(lerp(0.54, 0.66, q), obY); return [x, y, 6 * (1 - q) + jumpH * q * (1 - q), 0]; }, 16);
        pushSeg(q => { const [x, y] = scr(lerp(0.66, 0.7, q), obY); return [x, y, (lowG ? 3.5 : 2) * Math.sin(Math.PI * q), 0]; }, 6);
      } else {
        const [lx, ly] = scr(LOOPX, obY), rL = LOOPR;
        pushSeg(q => { const a = q * TAU; return [lx + mir * rL * Math.sin(a) + mir * q * 2, ly - rL * (1 - Math.cos(a)), 0, 0, 1]; }, 44);
        pushSeg(q => { const [x, y] = scr(lerp(LOOPX + 2 / 36, 0.6, q), obY); return [x, y, 0, 0]; }, 8);
      }
      const X0 = effOb === 'Ramp' ? 0.7 : 0.6;
      const rimP = [cux + Math.cos(rimA) * 3.3, cuy + Math.sin(rimA) * 1.8];
      pushSeg(q => {
        const Xw = lerp(X0, cupX - 0.05, q), Yw = lerp(obY, cupY, q) + brk * Math.sin(Math.PI * q);
        const [x, y] = scr(Xw, Yw), k = ease(clamp((q - 0.7) / 0.3, 0, 1));
        const hop = lowG ? Math.abs(Math.sin(q * Math.PI * 2)) * 2.5 * (1 - k) : 0;
        return [lerp(x, rimP[0], k), lerp(y, rimP[1], k), hop, 0];
      }, 30);
      pushSeg(q => { const a = rimA + mir * q * turns * TAU, r = 1 - q * q; return [cux + Math.cos(a) * 3.3 * r, cuy + Math.sin(a) * 1.8 * r, 0, 0, 2]; }, 36);

      const cum = [0];
      for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1] - (b[2] - a[2]))); }
      const LEN = cum[cum.length - 1];
      function along(sl) {
        sl = clamp(sl, 0, LEN);
        let i = 1; while (i < cum.length - 1 && cum[i] < sl) i++;
        const a = path[i - 1], b = path[i], f = (sl - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
        return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f), a[3] && b[3], b[4] || 0];
      }

      // ---- Obstacle Art ----
      const WM = leg && leg.id === 0 ? pal('#542e18 #804824 #b06836 #d48c52 #f2b880') // gingerbread!
        : leg && leg.id === 1 ? pal('#283044 #44526e #687c9e #98b0d0 #cde0f4') // lunar dish tower
          : isHolo ? FE.slice(0, 5) // volumetric holo tower
            : pal('#3a3230 #6a5e56 #9a8e80 #c4b8a4 #e0d6c2');
      const ROOF = leg && leg.id === 0 ? pal('#8a3052 #c4547c #ee86a8 #fbc2d4 #fff4f8') // frosted pink roof
        : leg && leg.id === 1 ? pal('#18243a #2a3e60 #44628e #6a90be #a6ccf0')
          : isHolo ? [FL[0], FL[1], FL[2], FL[3], hx('#ffffff')] : pal('#2a0c0c #521814 #7e2a20 #a6422c #c66040');
      const SAIL = leg && leg.id === 0 ? pal('#5a2c16 #9a5228 #d88a48 #fae0b4')
        : leg && leg.id === 1 ? pal('#1c3c58 #36729e #62b4dc #bceeff')
          : isHolo ? [FL[0], FL[1], FL[2], FL[3]]
            : pal('#2e1c10 #5a3a20 #8a6038 #c8b89a');
      const RP = leg && leg.id === 0 ? pal('#4a2016 #783824 #a85436 #d27852 #f4a880')
        : leg && leg.id === 1 ? pal('#242c40 #3c4a66 #5c7094 #889ec2 #bed2ee')
          : isHolo ? FE.slice(0, 5) : pal('#101c3a #1a2e5e #28468a #3c64b0 #6a90d0');
      const LP = leg && leg.id === 0 ? pal('#8a1c2a #cc3c48 #f4848c #ffffff #ffffff')
        : leg && leg.id === 1 ? pal('#1a4a6e #3288b8 #68d0f4 #b4ecff #e8faff')
          : isHolo ? [FE[1], FE[2], FE[4], FL[2], FL[3]] : pal('#3a2006 #7a4a0a #c08018 #e8b030 #f8dc7a');

      const [wmx, wmy] = scr(obX, obY + 0.02);
      const front = new Uint32Array(n * n), fr = { n, d: front };

      if (effOb === 'Windmill') {
        const bx = Math.round(wmx), by = Math.round(wmy) + 1, H = isHolo ? 16 : 19;
        X.poly(L, [bx - wmW, by, bx + wmW + 1, by, bx + wmW - 1, by - H, bx - wmW + 2, by - H], (x, y) => {
          const u = (x + 0.5 - bx) / wmW;
          if (isHolo) {
            // Translucent volumetric scanline holo-windmill tower!
            const scan = (y & 1) === 0;
            if (Math.abs(u) > 0.78) return FE[5];
            return scan ? FE[3] : FE[1];
          }
          let c = WM[u * sunX * mir > 0.55 ? 4 : u * sunX * mir < -0.6 ? 2 : 3];
          if (!Lt.sun) c = WM[u < -0.6 || u > 0.6 ? 1 : 2];
          if ((by - y) % 4 === 0 && Math.abs(u) < 0.9) c = mix(c, WM[1], 0.3);
          return c;
        });
        const dc = isHolo ? holoHot : Lt.sun && !(leg && leg.id === 0) ? WM[0] : mix(Lt.key, WM[2], 0.3);
        rect(L, bx - wmW + 1, by - 4, 2 * wmW - 1, 1, isHolo ? FE[4] : WM[1]);
        rect(L, bx - 1, by - 6, 3, 4, isHolo ? Lt.sky[0] : dc); rect(L, bx, by - 7, 1, 1, dc);
        if (isHolo) { rect(L, bx - 2, by - 6, 1, 5, holoHot); rect(L, bx + 2, by - 6, 1, 5, holoHot); }
        K.ell(L, bx + 0.5, by - (isHolo ? 11 : 13), 1.5, 1.5, leg && (leg.id === 1 || isHolo) ? beaconCol : dc);
        X.poly(L, [bx - wmW + 1, by - H, bx + wmW, by - H, bx + 0.5, by - H - (isHolo ? 6 : 8)], (x, y) => isHolo ? ((y & 1) ? ROOF[2] : ROOF[1]) : ROOF[(x + 0.5 - bx) * sunX * mir > 1 ? 4 : (x + 0.5 - bx) * sunX * mir < -1.5 ? 2 : 3]);
        rect(L, bx - wmW + 1, by - H, 2 * wmW, 1, leg && leg.id === 0 ? hx('#ffffff') : isHolo ? ROOF[3] : ROOF[1]);
        if (Lt.sun && !isHolo) X.poly(bg, [wmx - wmW * 0.8, wmy + 1, wmx + wmW, wmy + 1, wmx + wmW - sunX * mir * 7, wmy + 4, wmx - wmW * 0.8 - sunX * mir * 7, wmy + 4], (x, y) => mix(back[y * n + x], Lt.amb, 0.45));
        commitBox(fr, L, holoInk, 0, 0, n - 1, n - 1);
      } else if (effOb === 'Castle') {
        // Mini stone turret castle with battlements & arched drawbridge mouth
        const bx = Math.round(wmx), by = Math.round(wmy) + 1, ST = pal('#282834 #444454 #68687a #9292a4 #bcbcc8');
        rect(L, bx - 7, by - 15, 15, 15, ST[2]);
        for (let y = by - 15; y < by; y++) for (let x = bx - 7; x < bx + 8; x++) {
          const brick = ((y % 3 === 0) || ((x + (y & 1) * 2) % 4 === 0)) ? 1 : (x < bx ? 3 : 2);
          put(L, x, y, ST[brick]);
        }
        // Battlements + side turrets
        for (let k = -7; k <= 6; k += 3) rect(L, bx + k, by - 18, 2, 3, ST[3]);
        rect(L, bx - 8, by - 20, 4, 20, ST[3]); rect(L, bx + 5, by - 20, 4, 20, ST[1]);
        X.poly(L, [bx - 9, by - 20, bx - 4, by - 20, bx - 6, by - 25], FL[2]);
        X.poly(L, [bx + 4, by - 20, bx + 9, by - 20, bx + 7, by - 25], FL[1]);
        // Tunnel arch
        rect(L, bx - 2, by - 6, 5, 6, ST[0]); rect(L, bx - 1, by - 7, 3, 1, ST[0]);
        commitBox(fr, L, ink, 0, 0, n - 1, n - 1);
      } else if (effOb === 'Lighthouse') {
        // Red & white striped coastal mini-lighthouse with beacon lantern room
        const bx = Math.round(wmx), by = Math.round(wmy) + 1, H = 22;
        X.poly(L, [bx - 6, by, bx + 7, by, bx + 4, by - H, bx - 3, by - H], (x, y) => {
          const stripe = Math.floor((by - y) / 4) & 1;
          return stripe ? FL[(x - bx) * sunX * mir > 0 ? 3 : 2] : WM[(x - bx) * sunX * mir > 0 ? 4 : 3];
        });
        rect(L, bx - 2, by - 5, 5, 5, WM[0]);
        rect(L, bx - 4, by - H - 1, 9, 2, PP_IRON[3]); // gallery deck
        rect(L, bx - 2, by - H - 5, 5, 4, hx('#fff0a8')); // lantern glass
        X.poly(L, [bx - 4, by - H - 5, bx + 5, by - H - 5, bx + 0.5, by - H - 9], FL[2]);
        commitBox(fr, L, ink, 0, 0, n - 1, n - 1);
      } else if (effOb === 'Ramp') {
        const W2 = 0.1, a = scr(0.32, obY - W2), b = scr(0.54, obY - W2, 6), c = scr(0.54, obY + W2, 6), e = scr(0.32, obY + W2), b0 = scr(0.54, obY - W2), c0 = scr(0.54, obY + W2);
        // Little water/cocoa/plasma hazard under the jump gap!
        const [gx0, gy0] = scr(0.55, obY), hazC = leg && leg.id === 0 ? hx('#4e2414') : leg && leg.id === 1 ? hx('#121828') : isHolo ? FE[1] : hx('#24628c');
        K.ell(bg, gx0 + mir * 3, gy0, 4.5, 2.2, hazC);
        if (isHolo) { K.ell(bg, gx0 + mir * 3, gy0, 3.2, 1.3, holoHot); addGlow(bg, gx0 + mir * 3, gy0, 4.5, holoHot, 0.35); }
        X.poly(L, [...a, ...b, ...c, ...e], (x, y) => {
          const Yw = (yNearEff - y - 0.5) / yDep, f = (Yw - (obY - W2)) / (2 * W2);
          if (isHolo) {
            const chev = Math.abs(((x * 0.35 + Math.abs(f - 0.5) * 2.2) % 1 + 1) % 1 - 0.5) < 0.18;
            return chev ? holoHot : ((y & 1) ? FE[3] : FE[1]);
          }
          return Math.abs(f - 0.22) < 0.07 || Math.abs(f - 0.78) < 0.07 ? hx('#efeae0') : RP[f > 0.5 ? 3 : 4];
        });
        X.poly(L, [...a, ...b, ...b0], (x, y) => isHolo ? ((y & 1) ? FE[2] : FE[0]) : RP[1]);
        X.poly(L, [...b, ...c, ...c0, ...b0], isHolo ? FE[3] : RP[2]);
        commitBox(bg, L, holoInk, 0, 0, n - 1, n - 1);
      } else {
        const [lx, ly] = scr(LOOPX + 1 / 50, obY), rL = LOOPR + BALLR;
        rect(bg, lx - 5, ly - 3, 2, 4, isHolo ? EMIT[3] : LP[1]); rect(bg, lx + 4, ly - 3, 2, 4, isHolo ? EMIT[3] : LP[1]);
        if (isHolo) { put(bg, lx - 5, ly - 3, holoHot); put(bg, lx + 4, ly - 3, holoHot); }
        for (let a = 0; a < TAU; a += 0.04) {
          const x = lx + (rL + 1) * Math.sin(a), yy = ly - rL + (rL + 1) * Math.cos(a);
          const col = leg && leg.id === 0 ? (Math.floor(a * 4) & 1 ? LP[3] : LP[1])
            : isHolo ? (Math.floor(a * 6) & 1 ? holoHot : FE[5])
              : LP[Math.cos(a - 2.4 * sunX) > 0.3 ? 4 : 3];
          put(L, x, yy, col); put(L, lx + (rL + 2) * Math.sin(a), ly - rL + (rL + 2) * Math.cos(a), isHolo ? FE[3] : LP[2]);
        }
        commitBox(bg, L, isHolo ? FE[2] : ink, 0, 0, n - 1, n - 1);
        if (isHolo) addGlow(bg, lx, ly - rL, rL + 3, holoWire, 0.24);
      }
      const frontOv = packOverlay(front);

      function drawSails(t, boost) {
        const hx0 = wmx + 0.5, hy0 = wmy - (isHolo ? 13 : 16), a0 = t * (0.9 + boost * 2.5) * mir;
        if (leg && leg.id === 1) {
          // Lunar Radar Dish sweeping back and forth!
          const ang = Math.sin(t * (1.4 + boost * 3)) * 0.7;
          const dx = Math.sin(ang) * 7, dy = -Math.cos(ang) * 4;
          K.thick(g, hx0 - dx, hy0 - dy, hx0 + dx, hy0 + dy, 2, SAIL[3]);
          K.thick(g, hx0, hy0, hx0 + dy * 1.4, hy0 - dx * 0.8, 1, beaconCol);
          put(g, hx0 + dy * 1.4, hy0 - dx * 0.8, hx('#ffffff'));
          return;
        }
        if (isHolo) {
          // Hard-light translucent holographic energy blades!
          addGlow(g, hx0, hy0, 6.5, holoHot, 0.35);
          for (let k = 0; k < 4; k++) {
            const a = a0 + k * TAU / 4, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
            X.poly(g, [hx0 + ca * 3, hy0 + sa * 3, hx0 + ca * 11, hy0 + sa * 11, hx0 + ca * 11 + px * 2.8, hy0 + sa * 11 + py * 2.8, hx0 + ca * 3 + px * 2.8, hy0 + sa * 3 + py * 2.8], (x, y) => (y & 1) ? SAIL[2] : FE[3]);
            K.thick(g, hx0, hy0, hx0 + ca * 11.5, hy0 + sa * 11.5, 1, SAIL[3]);
          }
          K.ell(g, hx0, hy0, 1.8, 1.8, hx('#ffffff'));
          return;
        }
        for (let k = 0; k < 4; k++) {
          const a = a0 + k * TAU / 4, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
          X.poly(g, [hx0 + ca * 4, hy0 + sa * 4, hx0 + ca * 13, hy0 + sa * 13, hx0 + ca * 13 + px * 3.6, hy0 + sa * 13 + py * 3.6, hx0 + ca * 4 + px * 3.6, hy0 + sa * 4 + py * 3.6], SAIL[3]);
          K.thick(g, hx0 + px * 1.8, hy0 + py * 1.8, hx0 + ca * 12 + px * 1.8, hy0 + sa * 12 + py * 1.8, 1, SAIL[2]);
          K.thick(g, hx0, hy0, hx0 + ca * 13.5, hy0 + sa * 13.5, 1, SAIL[1]);
        }
        K.ell(g, hx0, hy0, 1.6, 1.6, SAIL[0]);
      }

      // ---- Flag ----
      const poleH = isHolo ? 17 : 20;
      function drawFlag(t, kick, wind) {
        const px = Math.round(cux), top = Math.round(cuy) - poleH;
        if (isHolo) {
          // Floating laser-beam pole & holographic scanline pennant
          for (let y = top; y < Math.round(cuy); y++) put(g, px, y, (y & 1) ? FE[5] : FE[3]);
          put(g, px, top - 1, hx('#ffffff'));
          const fw = 3 + 6 * String(holeNo).length, fh = 6, dir = mir;
          for (let i = 1; i <= fw; i++) {
            const wv = Math.round(Math.sin(t * (4 + kick * 6 + wind * 5) - i * 0.8) * (i / fw) * (1 + kick + wind));
            const hh = Math.round(fh - (i / fw) * 2);
            for (let j = 0; j < hh; j++) {
              const fy2 = top + 1 + j + wv + Math.round((fh - hh) / 2);
              put(g, px + dir * i, fy2, j === 0 || j === hh - 1 ? FL[3] : ((fy2 & 1) ? FL[2] : FL[0]));
            }
          }
          const s2 = String(holeNo);
          X.text(g, s2, px + (dir > 0 ? 2 : -1 - s2.length * 6 + 1), top + 1 + Math.round(Math.sin(t * 4 - 3) * 0.6), hx('#ffffff'));
          return;
        }
        rect(g, px, top, 1, poleH, leg && leg.id === 0 ? hx('#f45864') : hx('#d8d4c8'));
        put(g, px, top - 1, hx('#f0cc60'));
        rect(g, px + (mir > 0 ? -1 : 1), top + 1, 1, poleH - 1, hx('#8a8478'));
        const fw = 3 + 6 * String(holeNo).length, fh = 6, dir = mir;
        for (let i = 1; i <= fw; i++) {
          const wv = Math.round(Math.sin(t * (4 + kick * 6 + wind * 5) - i * 0.8) * (i / fw) * (1 + kick + wind));
          const hh = Math.round(fh - (i / fw) * 2);
          for (let j = 0; j < hh; j++) put(g, px + dir * i, top + 1 + j + wv + Math.round((fh - hh) / 2), FL[j === 0 ? 3 : j === hh - 1 ? 1 : 2]);
        }
        const s2 = String(holeNo);
        X.text(g, s2, px + (dir > 0 ? 2 : -1 - s2.length * 6 + 1), top + 1 + Math.round(Math.sin(t * 4 - 3) * 0.6), hx('#f4eee0'));
      }

      // ---- Golfer / Putter ----
      const [tx, ty] = scr(x1, teeY);
      const PSK = SKIN[skinI];
      const PSH = leg && leg.id === 1 ? pal('#788092 #a8b0c0 #d0d8e4 #e8eef6 #ffffff')
        : leg && leg.id === 0 ? pal('#b85878 #d87898 #f2a4be #fcd0de #fff0f4')
          : isHolo ? FE.slice(0, 5)
            : (MG_SHIRT[shirtK] || PP_SHIRT[shirtK]);
      const CAP = leg && leg.id === 0 ? pal('#c8c2b8 #e4dfd8 #f4f2ee #ffffff') : pal(capPick);
      const PHAIR = HAIR[hairI], TROU = leg && leg.id === 1 ? PSH : isHolo ? FE.slice(0, 4) : pal('#2a2620 #4a4234 #6e6450 #948a70');
      const cx0 = Math.round(tx - mir * 3), feetY = Math.round(gy(teeY + 0.1)), shY = feetY - (isHolo ? 14 : 15);
      const Lx = Lt.sun ? sunX * mir * 0.6 : 0;

      function drawPutter(swing) {
        const L2 = L, phi = swing * 0.44, sn = Math.sin(phi) * mir, cs = Math.cos(phi);
        const grip = [cx0 + 0.5 + sn * 8, shY + cs * 8], blade = [cx0 + 0.5 + sn * (ty - shY), ty];
        if (isHolo) {
          // Translucent glowing 3D holographic golfer avatar + hard-light putter!
          for (const s2 of [-1, 1]) {
            K.thick(L2, cx0 + s2 * 2, feetY - 8, cx0 + s2 * 3, feetY - 1, 2, FE[2]);
            rect(L2, cx0 + s2 * 3 - 1 + (s2 > 0 ? 0 : -1), feetY - 1, 3, 1, FE[4]);
          }
          X.poly(L2, [cx0 - 4, shY - 1, cx0 + 5, shY - 1, cx0 + 4, feetY - 8, cx0 - 3, feetY - 8], (x, y) => (y & 1) ? FE[3] : FE[1]);
          rect(L2, cx0 - 4, shY - 2, 9, 1, FE[5]);
          K.ell(L2, cx0 + 0.5, shY - 3.2, 3.2, 3.2, (x, y, nx, ny) => (Math.abs(ny) < 0.35 && Math.abs(nx) < 0.72) ? holoHot : ((y & 1) ? FE[4] : FE[2]));
          for (const s2 of [-1, 1]) {
            K.thick(L2, cx0 + 0.5 + s2 * 4, shY - 1, cx0 + 0.5 + s2 * 3.5, shY + 4, 2, FE[3]);
            K.thick(L2, cx0 + 0.5 + s2 * 3, shY + 4, grip[0] + s2 * 0.6, grip[1] - 1, 1, FE[4]);
          }
          K.ell(L2, grip[0], grip[1], 1.4, 1.4, holoHot);
          K.thick(L2, grip[0], grip[1] + 1, blade[0], blade[1] - 2, 1, holoHot);
          rect(L2, Math.round(blade[0] - 2), Math.round(blade[1] - 1), 5, 2, holoHot);
          rect(L2, Math.round(blade[0] - 2), Math.round(blade[1] - 2), 5, 1, hx('#ffffff'));
          commitBox(g, L2, holoInk, cx0 - 11, shY - 11, cx0 + 11, Math.min(n - 1, ty + 3));
          return;
        }
        for (const s2 of [-1, 1]) {
          K.thick(L2, cx0 + s2 * 2, feetY - 9, cx0 + s2 * 3, feetY - 1, 3, TROU[s2 * Lx > 0 ? 2 : 1]);
          rect(L2, cx0 + s2 * 3 - 1 + (s2 > 0 ? 0 : -1), feetY - 1, 4, 2, hx('#e4e0d6'));
        }
        X.poly(L2, [cx0 - 5, shY - 1, cx0 + 6, shY - 1, cx0 + 4, feetY - 9, cx0 - 3, feetY - 9],
          (x, y) => y < shY + 1 ? PSH[3] : PSH[(x + 0.5 - cx0 - 0.5) * Lx > 0.8 ? 3 : (x + 0.5 - cx0 - 0.5) * Lx < -1.5 ? 1 : 2]);
        rect(L2, cx0 - 4, shY - 2, 10, 1, PSH[3]);
        if (leg && leg.id === 1) {
          // Astronaut helmet
          K.ell(L2, cx0 + 0.5, shY - 3.2, 3.6, 3.6, (x, y, nx, ny) => (Math.abs(nx) < 0.65 && ny > -0.35 && ny < 0.45) ? (ny < 0 ? hx('#fff4c4') : beaconCol) : PSH[ny < -0.3 ? 4 : 2]);
        } else {
          K.ell(L2, cx0 + 0.5, shY - 2.6, 3.2, 3.0, (x, y, nx, ny) => K.cel(nx, ny, [Lx, -0.4, 0.7], [PSK[1], PSK[2], PSK[3], PSK[3]]));
          rect(L2, cx0 - 2, shY - 7, 6, 3, CAP[2]); rect(L2, cx0 - 1, shY - 8, 4, 1, CAP[3]); rect(L2, cx0 - 2, shY - 7, 6, 1, CAP[3]);
          if (leg && leg.id === 0) rect(L2, cx0 - 2, shY - 9, 6, 2, CAP[3]); // chef toque puff!
          rect(L2, cx0 - 3, shY - 4, 8, 1, CAP[1]);
          put(L2, cx0 - 3, shY - 3, PHAIR[2]); put(L2, cx0 + 4, shY - 3, PHAIR[2]);
          put(L2, cx0 - 1, shY - 2, PSK[0]); put(L2, cx0 + 2, shY - 2, PSK[0]);
          rect(L2, cx0 - 1, shY, 4, 1, mix(PSH[0], ink, 0.4)); put(L2, cx0 - 2, shY, PSH[4]); put(L2, cx0 + 3, shY, PSH[4]);
        }
        for (const s2 of [-1, 1]) {
          K.thick(L2, cx0 + 0.5 + s2 * 4.5, shY - 1, cx0 + 0.5 + s2 * 4, shY + 4, 2, PSH[s2 * Lx > 0 ? 3 : 1]);
          K.thick(L2, cx0 + 0.5 + s2 * 3.5, shY + 5, grip[0] + s2 * 0.8, grip[1] - 1, 1, leg && leg.id === 1 ? PSH[2] : PSK[2]);
        }
        K.ell(L2, grip[0], grip[1], 1.6, 1.6, leg && leg.id === 1 ? PSH[3] : PSK[2]);
        K.thick(L2, grip[0], grip[1] + 1, blade[0], blade[1] - 2, 1, hx('#b4bac4'));
        rect(L2, Math.round(blade[0] - 2), Math.round(blade[1] - 1), 5, 2, hx('#3a3e4a'));
        rect(L2, Math.round(blade[0] - 2), Math.round(blade[1] - 2), 5, 1, hx('#c4cad4'));
        commitBox(g, L2, ink, cx0 - 12, shY - 12, cx0 + 12, Math.min(n - 1, ty + 3));
      }

      // String lights (Lanterns)
      if (!leg && !Lt.sun) {
        const bulbs = [];
        for (let k = 0; k < 8; k++) bulbs.push([2 + k * 6.6, 4 + Math.round(Math.sin(k / 7 * Math.PI) * 4)]);
        for (let k = 0; k + 1 < bulbs.length; k++) X.line(bg, bulbs[k][0], bulbs[k][1] - 1, bulbs[k + 1][0], bulbs[k + 1][1] - 1, mix(Lt.hedge[2], Lt.sky[1], 0.5));
        for (const [x, y] of bulbs) { addGlow(bg, x + 0.5, y + 0.5, 3.8, Lt.key, 0.35); rect(bg, x, y, 2, 2, Lt.key); put(bg, x, y, hx('#fff0d0')); }
      }

      // ---- Putt Simulation + Immediate Tap/Drag Interaction ----
      const PER = 7.0, T_HIT = 0.78, T_ROLL = 3.5, T_BACK = 5.8;
      let start = phStart, boost = 0, windKick = 0, tapSeq = 0;
      const bursts = []; // { x, y, t0, col }

      function drawBall(x, y, h, sink) {
        if (isHolo) {
          addGlow(g, x, y - h - BALLR + 0.8 + sink, 4.2, holoHot, 0.48);
        } else if (h > 0.6) {
          K.ell(g, x, y + 0.8, 1.8, 0.9, mix(FE[0], ink, 0.35));
        }
        const cy = y - h - BALLR + 0.8 + sink;
        K.ell(g, x, cy, BALLR, BALLR, (xx, yy, nx, ny) => (ny > 0.35 + sink * 0.5 && sink > 0 ? 0 : K.cel(nx, ny, [sunX * 0.5 * mir, -0.6, 0.6], [BA[0], BA[1], BA[2], BA[3]])));
      }

      return (t, dt) => {
        // Handle taps: IMMEDIATE putt if ready, or instant kinetic boost + sparks & obstacle spin!
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tauNow = t - start;
          if (tauNow < 0.25 || tauNow >= T_HIT + T_ROLL) {
            start = t - 0.35; // immediately swing & strike!
          } else {
            // Mid-roll turbo boost!
            start -= 0.45;
          }
          boost = 1.0; windKick = 1.0;
          bursts.push({ x: tp.x * n, y: tp.y * n, t0: t, col: Lt.key });
          bursts.push({ x: cux, y: cuy - 4, t0: t, col: FL[3] });
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) windKick = Math.max(windKick, 0.75);
        boost *= 0.92; windKick *= 0.91;

        while (t - start >= PER) start += PER;
        const tau = t - start;
        d.set(back);

        // Ball position
        let bx, by, bh = 0, hidden = false, sink = 0;
        if (tau < T_HIT || tau >= T_BACK) { bx = tx; by = ty; }
        else {
          const p = clamp((tau - T_HIT) / T_ROLL, 0, 1), sl = LEN * p * (1.7 - 0.7 * p);
          [bx, by, bh, hidden] = along(sl);
          if (dragging && !hidden && p < 0.95) {
            // Subtle tactile wind nudge toward cursor Y!
            by += clamp((g.input.y * n - by) * 0.14, -2.5, 2.5);
          }
          if (p >= 1) { sink = clamp((tau - T_HIT - T_ROLL) / 0.25, 0, 1) * 3; if (sink >= 3) hidden = true; }
        }

        // Lighthouse sweeping beacon beam (behind/over course)
        if (!leg && effOb === 'Lighthouse') {
          const bx2 = wmx + 0.5, by2 = wmy - 23;
          const beamX = bx2 + Math.sin(t * (1.5 + boost * 3)) * 18;
          X.line(g, bx2, by2, beamX, by2 + 6, mix(Lt.key, hx('#fff8d4'), 0.5));
          addGlow(g, bx2, by2, 4, Lt.key, 0.45);
        }

        const dragCharge = dragging ? clamp((g.input.x - 0.2) * 0.9, -0.6, 0.8) : 0;
        const swing = tau < 0.45 ? -ease(tau / 0.45) - dragCharge * 0.4
          : tau < T_HIT ? lerp(-1, 0.55, ease((tau - 0.45) / (T_HIT - 0.45)))
            : tau < T_HIT + 0.5 ? 0.55
              : tau < T_BACK ? 0.55 * (1 - ease((tau - T_HIT - 0.5) / 0.6))
                : -dragCharge * 0.4;
        drawPutter(swing);

        if (isTunnel) {
          if (!hidden) drawBall(bx, by, bh, sink);
          blitOverlay(d, frontOv);
          if (effOb === 'Windmill') drawSails(t, boost);
          else if (effOb === 'Castle') {
            // Tiny fluttering castle pennant
            const py = Math.round(wmy) - 25, px = Math.round(wmx) - 6;
            rect(g, px, py - 3, 1, 4, hx('#d8d4c8'));
            put(g, px + 1, py - 3, FL[3]); put(g, px + 2, py - 3 + Math.round(Math.sin(t * 6) * 0.6), FL[2]);
          }
        } else {
          if (!hidden) drawBall(bx, by, bh, sink);
        }

        // Aim & power line while holding/dragging
        if (dragging) {
          const mx = g.input.x * n, my = g.input.y * n;
          for (let s = 1; s <= 5; s++) {
            const q = s / 6;
            put(g, lerp(bx, mx, q), lerp(by - 1, my, q), s % 2 ? Lt.key : BA[3]);
          }
          addGlow(g, mx, my, 3.5, Lt.key, 0.42);
        }

        const dropped = tau >= T_HIT + T_ROLL + 0.25 && tau < T_BACK;
        drawFlag(t, dropped ? clamp(1 - (tau - T_HIT - T_ROLL - 0.25) / 1.2, 0, 1) : 0, windKick);
        if (dropped && tau < T_HIT + T_ROLL + 0.6) {
          for (const [dx, dy] of [[-3, -1], [3, -1], [-2, -3], [2, -3]]) put(g, cux + dx, cuy + dy - 1, Lt.key);
        }

        // ---- Rare Find visual art (Mini Golf)
        if (!leg && rf.tier === 1) {
          // Rare · Golden Flagstick: gleaming 24k gold flagstick + shimmering royal pennant & gold putt dust!
          const fx = Math.round(cux), fy = Math.round(cuy);
          rect(g, fx, fy - 14, 1, 14, hx('#f4c842'));
          put(g, fx, fy - 15, hx('#fff8c4'));
          const wv = Math.round(Math.sin(t * 5.2) * 0.8);
          rect(g, fx + 1, fy - 14, 5, 3, hx('#e6ae24'));
          rect(g, fx + 2, fy - 14 + wv, 3, 2, hx('#ffe670'));
          put(g, fx + 6, fy - 13 + wv, hx('#fff8c8'));
          addGlow(g, fx + 2, fy - 13, 5.5, hx('#ffd64a'), 0.3 + 0.1 * Math.sin(t * 4));
          if (!hidden && tau >= T_HIT && tau < T_HIT + T_ROLL) {
            put(g, Math.round(bx - mir * 2), Math.round(by - bh), hx('#ffe268'));
            put(g, Math.round(bx - mir * 3.5), Math.round(by - bh - 1), hx('#fff8c4'));
          }
        } else if (!leg && rf.tier === 2) {
          // Secret · Course Gopher: cheeky brown gopher peeking out of a turf burrow, waving on hole-in-one!
          const gx0 = clamp(mir > 0 ? 41 : 8, 5, n - 6), gy0 = 43;
          const peek = dropped ? 2 : Math.round(1 + Math.sin(t * 2.2) * 0.8);
          // Dirt burrow mound
          K.ell(g, gx0, gy0 + 1, 4.5, 1.8, hx('#4e321e'));
          K.ell(g, gx0, gy0 + 1, 3.0, 1.1, hx('#22140c'));
          // Gopher head & paws peeking up
          K.ell(L, gx0, gy0 - peek, 2.6, 2.6, (x, y, nx, ny) => (ny > 0.3 ? hx('#c89c6e') : hx('#8c5e38')));
          put(L, gx0 - 2, gy0 - peek - 2, hx('#7a4e2c')); put(L, gx0 + 2, gy0 - peek - 2, hx('#7a4e2c'));
          put(L, gx0 - 1, gy0 - peek - 1, ink); put(L, gx0 + 1, gy0 - peek - 1, ink);
          put(L, gx0, gy0 - peek, hx('#2a1814')); put(L, gx0, gy0 - peek + 1, hx('#fff8ea'));
          if (dropped) {
            const wv = (Math.floor(t * 10) & 1) ? -1 : 0;
            put(L, gx0 - 3, gy0 - peek - 1 + wv, hx('#b08256')); put(L, gx0 + 3, gy0 - peek - 1 - wv, hx('#b08256'));
          }
          commitBox(g, L, ink, gx0 - 5, gy0 - peek - 4, gx0 + 5, gy0 + 2);
        }

        // Weather & Legendary ambient atmosphere
        if (!leg && weatherK === 'Sun Shower') {
          const rc = hx('#c8e2f6');
          for (let k = 0; k < 10; k++) {
            const rx = ((K.hash(k, 17, 5) * n + t * 8) % n + n) % n;
            const ry = ((K.hash(k, 31, 5) * n + t * 22) % n + n) % n;
            put(g, rx, ry, rc); put(g, rx - 1, ry + 1, mix(rc, Lt.sky[1], 0.4));
          }
        } else if (!leg && (weatherK === 'Fireflies' || weatherK === 'Breeze')) {
          const pc = weatherK === 'Fireflies' ? hx('#ffe884') : hx('#f4f2e8');
          for (let k = 0; k < 7; k++) {
            const px = ((K.hash(k, 41, 5) * n + t * (weatherK === 'Breeze' ? 9 : 2.5)) % n + n) % n;
            const py = 8 + K.hash(k, 53, 5) * 30 + Math.sin(t * 3 + k) * 2.5;
            if (weatherK === 'Breeze' || Math.sin(t * 4 + k * 2) > 0) put(g, px, py, pc);
          }
        } else if (leg && leg.id === 0 && (lAccent === 'Sugar Snow' || lAccent === 'Sparkle Glaze')) {
          for (let k = 0; k < 9; k++) {
            const px = ((K.hash(k, 19, 8) * n + t * 3) % n + n) % n;
            const py = ((K.hash(k, 29, 8) * n + t * 5) % n + n) % n;
            put(g, px, py, hx('#fff6fa'));
          }
        } else if (leg && leg.id === 1 && !hidden && bh > 0.3 && bh < 1.2) {
          // Tiny lunar regolith dust puff on low-G bounce!
          put(g, bx - 2, by, hx('#a6b2c8')); put(g, bx + 2, by, hx('#a6b2c8'));
        } else if (isHolo) {
          // Volumetric Hologram Deck: rising scanline wave + emitter pulse + floating holo data motes!
          const scanY = Math.round(42 - ((t * 16) % 33));
          for (let x = 3; x < n - 3; x++) {
            const i = scanY * n + x;
            if (d[i] !== Lt.sky[0] && d[i] !== Lt.sky[1]) d[i] = mix(d[i], holoHot, 0.34);
          }
          // Subtle holographic plasma trail behind moving ball
          if (!hidden && tau >= T_HIT && tau < T_HIT + T_ROLL) {
            const pNow = clamp((tau - T_HIT) / T_ROLL, 0, 1);
            for (let j = 1; j <= 3; j++) {
              const pPrev = clamp(pNow - j * 0.035, 0, 1);
              const [tx2, ty2, th2] = along(LEN * pPrev * (1.7 - 0.7 * pPrev));
              put(g, tx2, ty2 - th2 - 1, j === 1 ? holoHot : FE[4]);
            }
          }
          // Floating upward volumetric projection motes + pulsing emitter core
          for (let k = 0; k < 7; k++) {
            const mx = 7 + ((k * 7 + Math.floor(Math.sin(t * 2 + k) * 2)) % 36);
            const my = 43 - ((t * 10 + k * 5.2) % 28);
            put(g, mx, my, (k & 1) ? holoHot : FE[5]);
          }
          const ep = 0.28 + 0.22 * Math.sin(t * 5) + boost * 0.45;
          addGlow(g, 25, 44.5, 4.5 + boost * 3, holoHot, clamp(ep, 0, 0.8));
          // Occasional crisp horizontal hologram flicker glitch line
          if (((Math.floor(t * 12) * 7) % 19) === 0) {
            const gy2 = 16 + ((Math.floor(t * 12) * 11) % 24);
            rect(g, 8, gy2, 34, 1, mix(holoWire, hx('#ffffff'), 0.35));
          }
        }

        // Tap sparks
        for (let i = bursts.length - 1; i >= 0; i--) {
          const bs = bursts[i], age = t - bs.t0;
          if (age > 0.5) { bursts.splice(i, 1); continue; }
          const r = 1.5 + age * 11;
          for (let a = 0; a < 6; a++) {
            const ang = a * TAU / 6 + age * 2;
            put(g, bs.x + Math.cos(ang) * r, bs.y + Math.sin(ang) * r, bs.col);
          }
        }
      };
    },
  });
})();

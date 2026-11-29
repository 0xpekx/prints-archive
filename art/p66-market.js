// Daily issue: from collections-replacements/lab/public/js/p66-market.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Market: stalls, stands and trucks in the street, close up, as chunky pixel art in the Set 4 way (flat stepped
// tones, 1-cell ink outlines, light that spills), each always gently moving and answering taps and drags.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Market Day' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line } = X;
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
  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const frac = v => v - Math.floor(v);
  // a material ramp lit by the scene: shadows lean to the ambient, lit steps to the key
  const litRamp = (r, key, amb, ka = 0.12, aa = 0.22) => r.map((c, i) => i < 2 ? mix(c, amb, aa * (2 - i) / 2 + 0.05) : i > 2 ? mix(c, key, ka) : c);
  // additive light tint (fast integer RGB add clamped at 255)
  function addPk(a, b, f) {
    const r = Math.min(255, (a & 255) + (((b & 255) * f) | 0));
    const gr = Math.min(255, ((a >> 8) & 255) + ((((b >> 8) & 255) * f) | 0));
    const bl = Math.min(255, ((a >> 16) & 255) + ((((b >> 16) & 255) * f) | 0));
    return (0xff000000 | (bl << 16) | (gr << 8) | r) >>> 0;
  }
  function addGlow(g, cx, cy, rad, col, alpha) {
    const { n, d } = g, r2 = rad * rad;
    const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(n - 1, Math.ceil(cx + rad));
    const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(n - 1, Math.ceil(cy + rad));
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dd = dx * dx + dy2;
        if (dd >= r2) continue;
        const w = (1 - Math.sqrt(dd) / rad);
        d[row + x] = addPk(d[row + x], col, w * w * alpha);
      }
    }
  }
  // K.commit over rows y0..y1 only (the layer must be empty outside them)
  function commitRows(g, L, ink, y0, y1) {
    const { n, d } = g, s = L.d; y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(n - 1, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = 0; x < n; x++) {
        const i = row + x;
        if (s[i]) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
      }
    }
    for (let i = y0 * n; i < (y1 + 1) * n; i++) if (s[i]) { d[i] = s[i]; s[i] = 0; }
  }
  // Striped awning valance with scalloped hem, responsive to wind & pointer ripple
  function awning(n, y1, sw, c0, c1, key, amb, inkC, style = 0) {
    const body = new Uint32Array(n * (y1 + 5)), hem = new Uint32Array(n), base = new Int8Array(n);
    for (let x = 0; x < n; x++) {
      const stripe = Math.floor((x + 1) / sw) & 1, c = stripe ? mix(c1, amb, 0.12) : c0;
      hem[x] = mix(c, inkC, 0.45);
      const u = ((x + 1) % sw) / sw;
      base[x] = y1 + 1 + (style === 1 ? Math.round(2 * Math.abs(u - 0.5)) : Math.round(1.6 * Math.sin(u * Math.PI)));
      for (let y = 0; y < y1 + 5; y++) {
        let col = y < 2 ? mix(c, amb, 0.3) : y === 2 ? mix(c, inkC, 0.3) : y > y1 - 2 ? mix(c, key, 0.14) : c;
        if (style === 2 && (x % sw === 0)) col = mix(col, inkC, 0.55); // leaded glass came
        body[y * n + x] = col;
      }
    }
    return (g, t, gust = 0, mx = -99, md = 0) => {
      const { d } = g;
      for (let x = 0; x < n; x++) {
        const dm = md ? Math.max(0, 1 - Math.abs(x - mx) / 10) * 1.8 : 0;
        const sc = clamp(base[x] + Math.round(Math.sin(t * 2.2 + x * 0.25) * (0.65 + gust + dm)), 2, y1 + 4);
        for (let y = 0; y < sc; y++) d[y * n + x] = body[y * n + x];
        d[sc * n + x] = hem[x];
      }
    };
  }

  // =========================================================================================================
  // 1. FLOWER STALL
  // =========================================================================================================
  const BLOOMS = {
    Tulip: { Red: pal('#4a0c1c #9a1a2c #dc363a #ff7a62 #ffc4a4'), Pink: pal('#561a40 #a63a6c #e46a98 #ffa6c2 #ffe2ea'), Yellow: pal('#6a4a10 #bc8c1e #f0c836 #ffe684 #fff8d6'), Orange: pal('#64260e #bc4e1a #ee7e2e #ffae64 #ffe0be'), Purple: pal('#2a1a4a #583a88 #8862be #b698de #eadcff') },
    Rose: { Red: pal('#360a1a #721428 #bc283a #e85456 #ff9c8c'), Pink: pal('#4a1a4a #a8467e #ec84a8 #ffbcc0 #fff2e8'), Peach: pal('#5e2e22 #b4624a #ec9a78 #ffc6a4 #fff0e0'), Cream: pal('#5c4e3a #a8987a #e2d6b6 #f8f0d8 #fffff4') },
    Sunflower: { Gold: pal('#6e3e08 #c08214 #f0bc26 #ffde66 #fff4bc') },
    Daisy: { White: pal('#56506a #a29eb2 #e0dce2 #faf6ee #ffffff') },
  };
  const DISC = pal('#24120a #46260e #6a3e16 #8e5a22');
  const LEAF = pal('#14301e #22502a #367632 #5a9a40 #8ec05a');
  const PAILS = {
    Zinc: pal('#262c36 #4a5662 #74848e #a2b2bc #dae4e8'),
    Enamel: pal('#4e4638 #948a72 #d4cab0 #f0e8d2 #fffcf0'),
    Copper: pal('#3a1812 #72301c #b05632 #de8a56 #ffd0a4'),
    Terracotta: pal('#421a16 #7a3222 #b65436 #de7c54 #f8b48a'),
  };
  const AWNINGS = {
    Red: [hx('#cc3a44'), hx('#f6ece0')],
    Green: [hx('#2e8a5a'), hx('#f4eedc')],
    Blue: [hx('#3a6cb8'), hx('#f2eee4')],
    Yellow: [hx('#e8a830'), hx('#fff4e0')],
    Terracotta: [hx('#c25634'), hx('#f8e8d4')],
  };
  const FHOURS = {
    Morning: { key: hx('#fff0c4'), amb: hx('#3a5c86'), side: -1, wall: pal('#18222c #222e3a #2c3a46 #3a4a54'), lit: 0.32, dark: false },
    'High Noon': { key: hx('#fff8e8'), amb: hx('#34609c'), side: 1, wall: pal('#222a34 #323c48 #44505c #5a6872'), lit: 0.36, dark: false },
    'Golden Hour': { key: hx('#ff9a52'), amb: hx('#463876'), side: 1, wall: pal('#1e162e #2e2040 #422c4e #5a3c58'), lit: 0.52, dark: false },
    'Rainy Dusk': { key: hx('#ffd078'), amb: hx('#243252'), side: -1, wall: pal('#101828 #182438 #223248 #2e425a'), lit: 0.22, dark: true, rain: true },
    'Night Market': { key: hx('#ffbe58'), amb: hx('#161a3c'), side: 1, wall: pal('#0c1024 #141a34 #1e2646 #2a3458'), lit: 0.16, dark: true, bulbs: true },
  };
  const SKIN = [pal('#5a2e22 #9a5a40 #d08c68 #f0b490'), pal('#3a1c14 #6a3a26 #9a6040 #c08860'), pal('#6a3a2c #b47458 #eab090 #ffd4b4')];
  const KRAFT = pal('#5a3a1e #9a6e40 #c89a64 #e8c492 #fae4bc');
  const PETAL = [K.spr(['##.', '.##']), K.spr(['.#.', '###']), K.spr(['.##', '##.']), K.spr(['###', '.#.'])];

  add({
    name: 'Flower Stall', countTraits: ["Buckets","Layout","Special","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a flower bunch to shake loose petals, tap the seller to wrap a bouquet, or hold and drag to sweep a swirling breeze across the stall.',
    recipe: 'A close-up street flower stall with buckets of tulips, sunflowers, roses and daisies under a striped awning, varying from sunlit mornings to lantern-lit night markets and garden carts. Tap blooms for a petal burst, tap the seller to wrap a bouquet, or hold and drag to steer the wind.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Flower Stall', ['Quasar Flora', 'Holo Florist', 'Bioluminescent']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters from R in fixed order (never shifts R)
      const lightK = choose(g, R, 'Morning', [['Morning', 26], ['High Noon', 22], ['Golden Hour', 22], ['Rainy Dusk', 18], ['Night Market', 12]]);
      const awK = choose(g, R, 'Red', [['Red', 30], ['Green', 25], ['Blue', 20], ['Yellow', 15], ['Terracotta', 10]]);
      const pailK = choose(g, R, 'Zinc', [['Zinc', 34], ['Enamel', 24], ['Copper', 22], ['Terracotta', 20]]);
      const layoutK = choose(g, R, 'Two-Tier', [['Two-Tier', 40], ['Stepped', 28], ['Corner Stall', 20], ['Garden Cart', 12]]);
      const specK = choose(g, R, 'Fresh Cut', [['Fresh Cut', 48], ['Hanging Basket', 20], ['Bumblebee', 15], ['Shop Cat', 11], ['Monarchs', 6]]);
      const ss = g.home ? 1 : R.sign();
      const seed = R.int(1, 999);
      const wallStyle = g.home ? 0 : R.int(0, 2); // 0 boards, 1 brick, 2 shop window

      // Legendary-specific rolls from leg.R
      let legTheme = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) { // Quasar Flora (Astral/Space: Quasar Accretion Halo)
          const qK = wpick(LR, [['Violet Gold', 42], ['Solar Crimson', 32], ['Pulsar Cyan', 26]]);
          const horK = wpick(LR, [['Accretion Ring', 42], ['Twin Jets', 32], ['Nebula Vortex', 26]]);
          const relK = wpick(LR, [['Gravity Lens', 40], ['Comet Dust', 32], ['Ringed Orbit', 28]]);
          T(g, 'Quasar', qK); T(g, 'Horizon', horK); T(g, 'Relic', relK); T(g, 'Layout', layoutK);
          const QP = {
            'Violet Gold': {
              bg: pal('#050516 #0b0a26 #161240 #2a1d62 #4c2c8e'),
              core: hx('#fff6c8'), halo1: hx('#ffbe44'), halo2: hx('#b864ff'), halo3: hx('#6628c8'),
              aw: [hx('#181038'), hx('#341c68')], rim: hx('#ffd464'),
              bPals: [
                pal('#34105c #6c24a8 #b24ef2 #e49cff #fff4ff'),
                pal('#5c2c06 #b45e10 #f4a428 #ffe070 #fffbe0'),
                pal('#182464 #324eb4 #5c8cf2 #a4ccff #eef8ff'),
                pal('#521242 #9e2474 #e64ca4 #ff9ad0 #ffe8f6'),
              ],
            },
            'Solar Crimson': {
              bg: pal('#090412 #160922 #2a1036 #4a1a4c #782a5a'),
              core: hx('#fff8d4'), halo1: hx('#ff8c38'), halo2: hx('#ff3c6a'), halo3: hx('#a41848'),
              aw: [hx('#260c22'), hx('#4c1634')], rim: hx('#ffae48'),
              bPals: [
                pal('#5a0c1e #b21c38 #f24256 #ff948c #fff0e4'),
                pal('#642806 #c05810 #fa9a24 #ffdc64 #fffbe0'),
                pal('#3a1252 #78269a #c052e2 #ea9eff #fff0ff'),
                pal('#58182e #a63450 #ea6476 #ffacb0 #fff0f0'),
              ],
            },
            'Pulsar Cyan': {
              bg: pal('#040818 #08122c #102048 #1c366e #2e569c'),
              core: hx('#f0ffff'), halo1: hx('#5ceeff'), halo2: hx('#9c70ff'), halo3: hx('#3a36b8'),
              aw: [hx('#0c1c3c'), hx('#1e3468')], rim: hx('#78f2ff'),
              bPals: [
                pal('#0c2e50 #1c629c #38b0ea #8ce8ff #f0ffff'),
                pal('#28145e #562cb2 #945cf4 #cf9eff #f8ecff'),
                pal('#58340c #aa6c18 #eeb434 #ffe480 #fffbe0'),
                pal('#0e3c48 #1e7884 #3cc2c4 #8cf2ec #e4ffff'),
              ],
            },
          }[qK];
          legTheme = { kind: 'quasar', qK, horK, relK, QP };
        } else if (leg.id === 1) { // Holo Florist (Futuristic: Volumetric Hologram Deck)
          const prjK = wpick(LR, [['Cyan Gold', 42], ['Amber Rose', 30], ['Emerald Ice', 28]]);
          const emK = wpick(LR, [['Orbital Bay', 40], ['Data Grid', 35], ['Laser Array', 25]]);
          const scK = wpick(LR, [['Scanlines', 40], ['Wireframe', 35], ['Glitch Pulse', 25]]);
          T(g, 'Projection', prjK); T(g, 'Emitter', emK); T(g, 'Scan', scK); T(g, 'Layout', layoutK);
          const HP = {
            'Cyan Gold': {
              bg: pal('#050c18 #0a172a #102540 #19385c #26527e'),
              hi: hx('#5ceeff'), acc: hx('#ffd052'), hot: hx('#ecffff'),
              aw: [hx('#0c2238'), hx('#183a5a')],
              bPals: [
                pal('#0c3450 #186e9c #32bce8 #86ecff #f0ffff'),
                pal('#4e3008 #986414 #e2a42a #ffde6e #fffbe0'),
                pal('#122c5a #265ca8 #4c9ef4 #9cd8ff #f0faff'),
                pal('#0c3e44 #187a7c #36c4be #88f4ea #e8ffff'),
              ],
            },
            'Amber Rose': {
              bg: pal('#0c0818 #18102c #281a44 #3e2862 #583a84'),
              hi: hx('#ffaa48'), acc: hx('#ff5ca8'), hot: hx('#fff6e4'),
              aw: [hx('#281236'), hx('#442054')],
              bPals: [
                pal('#522408 #a24e12 #ee8a28 #ffce68 #fff8d8'),
                pal('#4e1036 #9a2466 #e64ca0 #ff9cd4 #ffecf6'),
                pal('#341654 #6c2ea2 #b058ea #df9eff #f8ecff'),
                pal('#561822 #a83440 #ee686a #ffb2ac #fff2f0'),
              ],
            },
            'Emerald Ice': {
              bg: pal('#051018 #091d28 #10303e #1a4858 #286678'),
              hi: hx('#58f2c8'), acc: hx('#78c8ff'), hot: hx('#eafffa'),
              aw: [hx('#0b2632'), hx('#16404e')],
              bPals: [
                pal('#0c3c34 #187862 #32c29a #86f4d0 #e8fff6'),
                pal('#0c2c4e #1a5a96 #389ce2 #8ad8ff #ecfbff'),
                pal('#383e10 #76841c #bed238 #ecfa84 #fcffe0'),
                pal('#14384a #28708c #4cb6d4 #9ce8f8 #ecfcff'),
              ],
            },
          }[prjK];
          legTheme = { kind: 'holo', prjK, emK, scK, HP };
        } else { // Bioluminescent
          const glwK = wpick(LR, [['Abyssal Cyan', 40], ['Coral Reef', 35], ['Starlight Violet', 25]]);
          const vesK = wpick(LR, [['Crystal Jars', 40], ['Obsidian', 35], ['Glow Vines', 25]]);
          const spK = wpick(LR, [['Fireflies', 40], ['Jelly Spores', 35], ['Starfall', 25]]);
          T(g, 'Glow', glwK); T(g, 'Vessels', vesK); T(g, 'Spores', spK); T(g, 'Layout', layoutK);
          const BP = {
            'Abyssal Cyan': { bg: pal('#070b1a #0b1228 #101c3a #182a52'), glow: hx('#48e2f8'), glow2: hx('#b878ff'), aw: [hx('#184866'), hx('#282252')], bPals: [pal('#0e324a #1a6486 #32a8cc #74e8ff #dcffff'), pal('#26124e #4c2490 #8448d6 #c488ff #f2dcff'), pal('#0e3e38 #1a7668 #34b8a0 #7eead4 #d8fff6'), pal('#4a1438 #8e2868 #d44ca0 #ff94d4 #ffe0f4')] },
            'Coral Reef': { bg: pal('#0c081a #160e2a #24163e #362254'), glow: hx('#ff6ea0'), glow2: hx('#ffd460'), aw: [hx('#561c42'), hx('#281844')], bPals: [pal('#54102c #9e2050 #e84478 #ff8cb0 #ffe0ea'), pal('#5c340a #aa6214 #f0a228 #ffda6c #fff8cc'), pal('#143456 #246296 #42a0d8 #88d8ff #e0f8ff'), pal('#4e1c14 #963822 #de6438 #ffa874 #ffe6cc')] },
            'Starlight Violet': { bg: pal('#08081c #100e30 #1c1848 #2a2462'), glow: hx('#c484ff'), glow2: hx('#66d8ff'), aw: [hx('#341c64'), hx('#1a285a')], bPals: [pal('#2c1252 #58289c #9452e6 #cf96ff #f6e4ff'), pal('#102a58 #22549c #448ee2 #88ccff #e2f6ff'), pal('#4a1844 #8c3080 #d058bc #ff9ce8 #ffe4f8'), pal('#523a12 #9a7022 #deb042 #ffde84 #fff8d4')] },
          }[glwK];
          legTheme = { kind: 'bio', glwK, vesK, spK, BP };
        }
      } else {
        T(g, 'Light', lightK); T(g, 'Awning', awK); T(g, 'Buckets', pailK); T(g, 'Layout', layoutK); T(g, 'Special', specK);
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Flower Stall', 'Golden Rose', 'Stall Cat');
      if (!leg) T(g, 'Rare Find', rf.label);

      const H = FHOURS[lightK];
      const key = legTheme ? (legTheme.kind === 'quasar' ? legTheme.QP.core : legTheme.kind === 'holo' ? legTheme.HP.hi : legTheme.BP.glow) : H.key;
      const amb = legTheme ? (legTheme.kind === 'quasar' ? legTheme.QP.bg[1] : legTheme.kind === 'holo' ? legTheme.HP.bg[1] : legTheme.BP.bg[1]) : H.amb;
      const side = H.side;
      const ink = legTheme ? (legTheme.kind === 'quasar' ? hx('#060516') : legTheme.kind === 'holo' ? hx('#05101e') : hx('#070b18')) : hx('#1c1220');
      const lightV = [side * 0.62, -0.62, 0.48];
      const hemY = layoutK === 'Garden Cart' ? 7 : 8;
      const AW = legTheme ? (legTheme.kind === 'quasar' ? legTheme.QP.aw : legTheme.kind === 'holo' ? legTheme.HP.aw : legTheme.BP.aw) : AWNINGS[awK];
      const drawAwning = awning(n, hemY, 5, AW[0], AW[1], key, amb, ink, layoutK === 'Garden Cart' ? 1 : 0);
      const qcx = layoutK === 'Corner Stall' ? 25 : (ss > 0 ? 22 : 28), qcy = 15;

      // ---- Precompute static backdrop ----
      const bg = { n, d: new Uint32Array(n * n) };
      if (legTheme && legTheme.kind === 'quasar') {
        const QP = legTheme.QP, QB = QP.bg;
        // Deep cosmic indigo/violet void with subtle nebula depth
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = Math.hypot((x - qcx) * 0.85, (y - qcy) * 1.15);
          const neb = Math.sin(x * 0.16 + y * 0.12 + seed) * Math.cos(x * 0.09 - y * 0.14);
          let idx = dd < 14 ? 3 : dd < 22 ? 2 : dd < 32 ? 1 : 0;
          if (neb > 0.42 && idx < 4) idx = Math.min(3, idx + 1);
          bg.d[y * n + x] = QB[idx];
        }
        // Starfield + crisp 4-point cross stars
        for (let k = 0; k < 44; k++) {
          const sx0 = Math.floor(K.hash(k, 1, seed) * n), sy0 = Math.floor(K.hash(k, 2, seed) * (n - hemY - 6)) + hemY;
          const starC = k % 5 === 0 ? QP.core : k % 3 === 0 ? QP.halo1 : QP.halo2;
          put(bg, sx0, sy0, k < 12 ? starC : mix(starC, QB[1], 0.45));
          if (k < 5 && sy0 > hemY + 2 && sy0 < 33) {
            put(bg, sx0 - 1, sy0, mix(starC, QB[2], 0.5)); put(bg, sx0 + 1, sy0, mix(starC, QB[2], 0.5));
            put(bg, sx0, sy0 - 1, mix(starC, QB[2], 0.5)); put(bg, sx0, sy0 + 1, mix(starC, QB[2], 0.5));
          }
        }
        // Horizon variants: Twin Jets, Nebula Vortex, or Accretion Ring
        if (legTheme.horK === 'Twin Jets') {
          for (let s = -22; s <= 22; s++) {
            const jx0 = qcx + s * 0.55, jy0 = qcy + s * 0.88;
            const w = 1.2 + Math.abs(s) * 0.14;
            for (let q = -Math.ceil(w); q <= Math.ceil(w); q++) {
              const px = Math.round(jx0 + q), py = Math.round(jy0 - q * 0.4);
              if (px < 0 || px >= n || py < hemY || py >= n) continue;
              const f = 1 - Math.abs(q) / (w + 0.5);
              bg.d[py * n + px] = addPk(bg.d[py * n + px], Math.abs(q) < 1 ? QP.core : QP.halo2, f * 0.65);
            }
          }
        } else if (legTheme.horK === 'Nebula Vortex') {
          for (let y = hemY; y < 38; y++) for (let x = 0; x < n; x++) {
            const dx = x - qcx, dy = y - qcy, rr = Math.hypot(dx, dy);
            if (rr < 4 || rr > 24) continue;
            const arm = Math.sin(Math.atan2(dy, dx) * 2 + rr * 0.42 + seed);
            if (arm > 0.35) bg.d[y * n + x] = addPk(bg.d[y * n + x], arm > 0.72 ? QP.halo1 : QP.halo2, (1 - rr / 26) * 0.48);
          }
        }
        // Gravity-bent Einstein halo arch + tilted radiant Quasar Accretion Disk!
        addGlow(bg, qcx, qcy, 18, QP.halo3, 0.55);
        addGlow(bg, qcx, qcy, 11, QP.halo1, 0.52);
        const tiltA = ss > 0 ? -0.26 : 0.26, csA = Math.cos(tiltA), snA = Math.sin(tiltA);
        // Back warped Einstein light-ring arch above & below singularity
        for (let y = hemY; y < 36; y++) for (let x = 0; x < n; x++) {
          const dx = x - qcx, dy = y - qcy, rr = Math.hypot(dx, dy);
          if (rr > 5.2 && rr < 9.6) {
            const ringW = 1 - Math.abs(rr - 7.1) / 2.5;
            if (ringW > 0) bg.d[y * n + x] = addPk(bg.d[y * n + x], rr < 6.7 ? QP.core : rr < 8.1 ? QP.halo1 : QP.halo2, ringW * 0.78);
          }
        }
        // Pitch-deep dark Event Horizon singularity core
        K.ell(bg, qcx, qcy, 4.6, 4.4, (x, y, nx, ny) => {
          const rr = Math.hypot(nx, ny);
          return rr > 0.82 ? QP.core : rr > 0.68 ? QP.halo1 : hx('#040310');
        });
        // Foreground tilted blazing Accretion Disk sweeping across the black hole!
        for (let y = hemY; y < 36; y++) for (let x = 0; x < n; x++) {
          const dx = x - qcx, dy = y - qcy;
          const rx = dx * csA - dy * snA, ry = dx * snA + dy * csA;
          const el = Math.hypot(rx / 17.5, ry / 4.2);
          if (el > 0.28 && el < 1.05 && (ry >= -1.2 || Math.hypot(dx, dy) > 4.6)) {
            const band = 1 - Math.abs(el - 0.62) / 0.45;
            const col = el < 0.5 ? QP.core : el < 0.75 ? QP.halo1 : QP.halo2;
            bg.d[y * n + x] = mix(bg.d[y * n + x], col, clamp(band * 0.95, 0.15, 0.96));
          }
        }
        if (legTheme.relK === 'Ringed Orbit') {
          const ox = ss > 0 ? 6 : n - 7, oy = hemY + 5;
          K.ell(bg, ox, oy, 2.8, 2.8, (x, y, nx, ny) => ny < -0.2 ? QP.core : QP.halo2);
          for (let q = -5; q <= 5; q++) put(bg, ox + q, oy + Math.round(q * 0.35), QP.halo1);
        }
      } else if (legTheme && legTheme.kind === 'holo') {
        const HP = legTheme.HP, HB = HP.bg;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = y / n;
          let c = HB[clamp(Math.floor(v * 3.2), 0, 3)];
          if ((y & 1) === 0) c = mix(c, HB[0], 0.18);
          bg.d[y * n + x] = c;
        }
        // Emitter hardware backdrop variants
        if (legTheme.emK === 'Orbital Bay') {
          // Curved orbital station viewport window behind hologram
          for (let y = hemY + 2; y < 31; y++) for (let x = 3; x < n - 3; x++) {
            const fr = y === hemY + 2 || y === 30 || x === 3 || x === n - 4 || x === 25;
            if (fr) bg.d[y * n + x] = HB[4];
            else {
              const star = K.hash(x, y, seed + 9) < 0.035;
              const limb = Math.hypot(x - 25, y - 46) < 21 && Math.hypot(x - 25, y - 46) > 19.2;
              bg.d[y * n + x] = limb ? HP.hi : star ? HP.hot : HB[0];
            }
          }
        } else if (legTheme.emK === 'Data Grid') {
          for (let y = hemY; y < 35; y++) for (let x = 0; x < n; x++) {
            if (x % 6 === 0 || y % 6 === 0) bg.d[y * n + x] = mix(bg.d[y * n + x], HP.hi, (x % 12 === 0 || y % 12 === 0) ? 0.32 : 0.14);
          }
          // Glowing corner reticle brackets
          for (let q = 0; q < 5; q++) {
            put(bg, 3 + q, hemY + 3, HP.acc); put(bg, 3, hemY + 3 + q, HP.acc);
            put(bg, n - 4 - q, hemY + 3, HP.acc); put(bg, n - 4, hemY + 3 + q, HP.acc);
          }
        } else {
          // Laser Array overhead emitter trusses + converging projection beams
          for (const lx of [10, 25, 40]) {
            line(bg, lx, hemY, 25, 36, mix(HB[3], HP.hi, 0.32));
            put(bg, lx, hemY + 1, HP.acc); put(bg, lx, hemY + 2, HP.hot);
          }
        }
        // Upward volumetric holo-projection cone fanning from emitter deck
        for (let y = hemY + 1; y < 44; y++) {
          const spread = 12 + (44 - y) * 0.42;
          const x0 = Math.max(1, Math.floor(25 - spread)), x1 = Math.min(n - 2, Math.ceil(25 + spread));
          const fade = (y - hemY) / (44 - hemY);
          for (let x = x0; x <= x1; x++) {
            const edge = 1 - Math.abs(x - 25) / spread;
            const scan = (y & 1) ? 1.15 : 0.65;
            bg.d[y * n + x] = addPk(bg.d[y * n + x], (x & 3) === 0 ? HP.acc : HP.hi, edge * fade * 0.28 * scan);
          }
        }
      } else if (legTheme && legTheme.kind === 'bio') {
        const BB = legTheme.BP.bg;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const d0 = Math.hypot(x - 25, y - 30) / 36;
          const idx = clamp(Math.floor((1 - d0) * 3.2), 0, 3);
          let c = BB[idx];
          if (K.hash(x >> 1, y >> 1, seed) < 0.08) c = BB[Math.max(0, idx - 1)];
          bg.d[y * n + x] = c;
        }
        // Hanging glowing cavern vines in back
        for (let x = 3; x < n - 3; x += 7) {
          const len = 10 + Math.floor(K.hash(x, 2, seed) * 14);
          for (let y = hemY; y < hemY + len; y++) {
            const vx = x + Math.round(Math.sin(y * 0.4 + x) * 1);
            put(bg, vx, y, mix(BB[3], legTheme.BP.glow, y === hemY + len - 1 ? 0.8 : 0.25));
          }
        }
      } else {
        // Standard architectural backdrops: boards, brick, or shopfront window
        const W = H.wall;
        const shadeY = x => 23 + Math.round(1.6 * Math.sin(((x + 4) % 5) / 5 * Math.PI)) + (side > 0 ? x >> 4 : (n - x) >> 4);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const lit = !H.dark && y > shadeY(x);
          let c;
          if (wallStyle === 1) { // warm brick wall
            const brY = y >> 2, brX = (x + (brY & 1) * 4) % 8;
            const mortar = y % 4 === 0 || brX === 0;
            c = mortar ? W[0] : mix(W[2], hx('#7a423a'), 0.28 + K.hash((x >> 3), brY, seed) * 0.16);
          } else if (wallStyle === 2 && y > 11 && y < 30 && x > 6 && x < n - 6 && Math.abs(x - (ss > 0 ? 18 : 32)) < 11) {
            // cozy shopfront windowpane behind flowers
            const rx = x - (ss > 0 ? 7 : 21), ry = y - 12;
            const fr = rx === 0 || rx === 21 || ry === 0 || ry === 17 || rx === 10 || ry === 8;
            c = fr ? W[0] : H.dark ? mix(W[1], hx('#ffbe62'), 0.55 - ry * 0.015) : mix(W[2], hx('#9ec2d8'), (rx + ry) % 9 < 2 ? 0.42 : 0.16);
          } else { // painted boards
            const seam = x % 6 === 0;
            c = seam ? W[0] : (x % 6 === 1 ? W[3] : W[2]);
            if (K.hash((x / 6) | 0, y >> 3, seed) < 0.2 && !seam) c = W[1];
          }
          if (lit) c = mix(c, key, H.lit);
          bg.d[y * n + x] = c;
        }
        // Hanging market bulbs under the awning in Dusk / Night Market
        if (H.dark) {
          for (let x = 5; x < n - 4; x += 8) addGlow(bg, x, hemY + 3, 12, key, 0.36);
        }
      }

      // ---- Seller & layout geometry ----
      const corner = layoutK === 'Corner Stall';
      const cart = layoutK === 'Garden Cart';
      const sx = corner ? 25 : (ss > 0 ? n - 9 : 8);
      const skin = g.home ? SKIN[0] : R.pick(SKIN);
      const shirt = g.home ? pal('#24365a #3a5a8a #5a84b4') : R.pick([pal('#24365a #3a5a8a #5a84b4'), pal('#4a2430 #7a3a48 #a85a64'), pal('#2e3a24 #4e6034 #74884a'), pal('#4a3a2a #7a6040 #a8875a')]);
      const apron = g.home ? pal('#1e4a3a #2e6a50 #4a8e6a') : R.pick([pal('#1e4a3a #2e6a50 #4a8e6a'), pal('#5a3e22 #8a6034 #b4864a'), pal('#4a4a52 #74747c #a0a0a6')]);
      const hair = g.home ? pal('#2a1a14 #4a2e1e #6a4428') : R.pick([pal('#2a1a14 #4a2e1e #6a4428'), pal('#5a3a1a #946024 #c88c3a'), pal('#2c2c34 #565662 #8a8a96'), pal('#14100e #2a2220 #443836')]);
      const hat = R.bool(0.5) ? R.pick([hx('#d8c8a0'), hx('#c84a4a'), hx('#3a5a8a')]) : 0;
      const counterY = cart ? 35 : 37;

      // ---- Buckets & flowers ----
      const kinds = Object.keys(BLOOMS);
      const homeKinds = [['Sunflower', 'Gold'], ['Daisy', 'White'], ['Tulip', 'Red'], ['Rose', 'Pink'], ['Tulip', 'Yellow']];
      const pails = [], used = new Set();
      const mk = (cx, bot, w, h, row, i) => {
        let kind, col;
        if (g.home) [kind, col] = homeKinds[pails.length % homeKinds.length];
        else for (let tries = 0; tries < 8; tries++) {
          kind = row && R.bool(0.45) ? 'Sunflower' : R.pick(kinds);
          col = R.pick(Object.keys(BLOOMS[kind]));
          if (!used.has(kind + col) && !(kind === 'Sunflower' && !row) && !((kind === 'Sunflower' || kind === 'Daisy') && used.has(kind))) break;
          kind = 'Tulip'; col = Object.keys(BLOOMS.Tulip).find(c => !used.has('Tulip' + c)) || 'Orange';
        }
        used.add(kind + col); used.add(kind);
        const r = kind === 'Sunflower' ? 3.7 : kind === 'Daisy' ? 2.5 : kind === 'Rose' ? 2.9 : 2.5;
        const top = bot - h, heads = [];
        const cnt = kind === 'Sunflower' ? (w > 9 ? 3 : 2) : kind === 'Tulip' ? Math.round(w * 0.36) + 1 : kind === 'Rose' ? Math.round(w * 0.3) + 1 : Math.round(w * 0.42) + 1;
        const lift = kind === 'Sunflower' ? 9 : kind === 'Tulip' ? 7 : 4.6, dome = kind === 'Sunflower' ? 4 : 3;
        for (let k = 0; k < cnt; k++) {
          const u = cnt === 1 ? 0 : (k / (cnt - 1)) * 2 - 1, j = (K.hash(k, i, seed) - 0.5);
          const hx0 = cx + u * (w * (kind === 'Sunflower' ? 0.42 : kind === 'Tulip' ? 0.56 : 0.5)) + j * 1.2;
          const hy0 = top - lift - (1 - u * u) * dome + (k & 1) * (kind === 'Tulip' ? 3.4 : 2) + j * (kind === 'Tulip' ? 0.6 : 1.4);
          heads.push({ x: hx0, y: hy0, ph: K.hash(i, k, seed + 3) * TAU });
        }
        if (kind === 'Rose' || kind === 'Daisy') {
          const m = Math.max(1, Math.round(w * (kind === 'Rose' ? 0.18 : 0.24)));
          for (let k = 0; k < m; k++) {
            const u = (k + 0.5) / m * 2 - 1;
            heads.push({ x: cx + u * w * 0.3, y: top - 1.5, ph: K.hash(k, i, seed + 5) * TAU });
          }
        }
        heads.sort((a, b) => a.y - b.y);
        let C;
        if (legTheme && legTheme.kind === 'quasar') C = legTheme.QP.bPals[pails.length % legTheme.QP.bPals.length];
        else if (legTheme && legTheme.kind === 'holo') C = legTheme.HP.bPals[pails.length % legTheme.HP.bPals.length];
        else if (legTheme && legTheme.kind === 'bio') C = legTheme.BP.bPals[pails.length % legTheme.BP.bPals.length];
        else C = litRamp(BLOOMS[kind][col], key, amb, H.dark ? 0.16 : 0.1, row ? 0.28 : 0.18);
        const tag = (!legTheme && R.bool(g.home ? 1 : 0.6) && !row) ? { x: Math.round(cx + R.range(-2, 2)), c: R.pick([hx('#fff6e4'), hx('#fff6e4'), hx('#f8e070')]), m: R.int(0, 7) } : null;
        pails.push({ cx, bot, w, h, top, row, kind, col, C, r, heads, tag, hiY: heads[0].y - r * 2.2, sway: R.range(0.7, 1.2), shakeT: -9 });
      };

      if (corner) {
        // Seller centered, flanking bouquets on left and right
        mk(10, 33, 9, 6, 1, 10);
        mk(40, 33, 9, 6, 1, 11);
        mk(8, 45, 11, 8, 0, 0);
        mk(25, 46, 10, 7, 0, 1);
        mk(42, 45, 11, 8, 0, 2);
      } else if (layoutK === 'Stepped') {
        // 3 diagonal tiers rising away from seller
        const x0 = ss > 0 ? 1 : 15, span = n - 16;
        mk(ss > 0 ? x0 + 6 : x0 + span - 6, 29, 10, 6, 1, 10);
        mk(ss > 0 ? x0 + 17 : x0 + span - 17, 34, 10, 6, 1, 11);
        mk(x0 + 6, 45, 10, 8, 0, 0);
        mk(x0 + 17, 45, 10, 8, 0, 1);
        mk(x0 + 28, 45, 10, 8, 0, 2);
      } else if (cart) {
        // Flower cart box resting on spoked wheel
        const x0 = ss > 0 ? 2 : 16, span = n - 18;
        mk(x0 + span * 0.28, 31, 9, 5, 1, 10);
        mk(x0 + span * 0.75, 31, 9, 5, 1, 11);
        mk(x0 + span * 0.22, 40, 10, 7, 0, 0);
        mk(x0 + span * 0.56, 40, 10, 7, 0, 1);
        mk(x0 + span * 0.88, 40, 9, 7, 0, 2);
      } else {
        // Classic Two-Tier
        const front = g.home ? 3 : R.bool(0.58) ? 3 : 2;
        const back = front === 3 ? 2 : (g.home ? 2 : R.int(1, 2));
        const x0 = ss > 0 ? 1 : 15, span = n - 16;
        for (let k = 0; k < back; k++) mk(x0 + span * (back === 1 ? 0.5 : (k + 0.75) / (back + 0.5)), 33, 9, 6, 1, 10 + k);
        for (let k = 0; k < front; k++) mk(x0 + span * (k + 0.5) / front + (g.home ? 0 : R.range(-1, 1)), 45, front === 3 ? 10 : 13, front === 3 ? 8 : 9, 0, k);
      }

      const PL = legTheme
        ? (legTheme.kind === 'quasar' ? pal('#0b0920 #1e1848 #3e327a #8c78c8 #fff2c4')
          : legTheme.kind === 'holo' ? pal('#071d30 #124264 #2484b4 #6ce2ff #ecffff')
            : legTheme.vesK === 'Crystal Jars' ? pal('#102640 #1e4c72 #3888b4 #7cd2f2 #dcf8ff')
              : legTheme.vesK === 'Obsidian' ? pal('#0a0c1c #161a32 #262e50 #485482 #8ca0d4')
                : pal('#142c24 #224c3c #387c60 #68be96 #b6f0d2'))
        : litRamp(PAILS[pailK], key, amb, 0.12, 0.2);
      const LF = legTheme
        ? (legTheme.kind === 'quasar' ? pal('#160d34 #2e1c62 #5c3aa6 #a874ec #ffe4a4')
          : legTheme.kind === 'holo' ? pal('#062834 #0e566a #1ea0ba #68ecff #e8ffff')
            : pal('#0a242c #144852 #247c86 #4ec4c8 #a4f4f2'))
        : litRamp(LEAF, key, amb, 0.08, 0.2);
      const CR = legTheme
        ? (legTheme.kind === 'quasar' ? pal('#0a081c #161238 #28205c #5a489e #ffd872')
          : legTheme.kind === 'holo' ? pal('#0a1220 #162438 #283e58 #4a6c8e #78ecff')
            : pal('#0c1026 #161e3e #24325c #385086 #6888c4'))
        : litRamp(pal('#2e1a10 #5a3820 #86603a #b08654 #d6ae78'), key, amb);

      // ---- Pre-bake bloom head sprites ----
      const bloom = (L, p, x, y, open) => {
        const C = p.C, r = p.r;
        const glowLeg = legTheme && (legTheme.kind === 'bio' || legTheme.kind === 'quasar' || legTheme.kind === 'holo');
        const isHolo = legTheme && legTheme.kind === 'holo';
        if (p.kind === 'Sunflower') {
          K.ell(L, x, y, r * 2.05, r * 1.95, (cx, cy, nx, ny) => {
            const a = Math.atan2(ny, nx), rr = Math.hypot(nx, ny), tip = 0.82 + 0.18 * Math.cos(a * 7 + open * 2);
            if (rr > tip) return 0;
            if (isHolo) return (cy & 1) === 0 ? (rr < 0.36 ? C[4] : mix(C[2], C[3], 0.45)) : (rr < 0.42 ? C[4] : rr < 0.78 ? C[3] : C[4]);
            if (glowLeg) return rr < 0.34 ? C[4] : rr < 0.52 ? C[1] : rr < 0.78 ? C[3] : C[4];
            return rr < 0.5 ? K.cel(nx, ny, lightV, [DISC[0], DISC[1], DISC[2], DISC[3]]) : K.cel(nx, ny, lightV, [C[1], C[2], C[3], C[4]]);
          });
          put(L, x - 1, y - 1, glowLeg ? hx('#ffffff') : DISC[3]);
        } else if (p.kind === 'Daisy') {
          K.ell(L, x, y, r * 1.45, r * 1.4, (cx, cy, nx, ny) => {
            const a = Math.atan2(ny, nx), rr = Math.hypot(nx, ny);
            if (rr > 0.45 + 0.55 * Math.abs(Math.cos(a * 4 + open * 0.3))) return 0;
            if (isHolo) return rr < 0.38 ? C[4] : (cy & 1) ? C[3] : mix(C[2], C[3], 0.45);
            return rr < 0.36 ? (glowLeg ? C[4] : (nx * side - ny > 0 ? hx('#ffe060') : hx('#d89a1c'))) : K.cel(nx, ny, lightV, [C[1], C[2], C[3], C[4]]);
          });
        } else if (p.kind === 'Tulip') {
          K.ell(L, x, y, r, r * 1.35, (cx, cy, nx, ny) => {
            if (ny < -0.45 && ((cx - Math.round(x - r)) % 2 === 1)) return 0;
            if (isHolo) return Math.abs(nx) > 0.68 ? C[4] : (cy & 1) ? C[3] : mix(C[2], C[3], 0.45);
            const v = K.cel(nx, ny * 0.6, lightV, [C[0], C[1], C[2], C[3]]);
            return Math.abs(nx) < 0.25 && ny > -0.5 && ny < 0.5 ? (v === C[3] ? C[2] : v === C[2] ? C[1] : v) : v;
          });
          put(L, x + side, y - r * 0.4, C[4]);
        } else {
          // Crisp rose cup with bold lit highlight crescent
          K.ell(L, x, y, r, r * 0.95, (cx, cy, nx, ny) => {
            const rr = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
            if (isHolo) return rr < 0.32 ? C[4] : (cy & 1) ? C[3] : C[2];
            if (rr < 0.32) return glowLeg ? C[4] : C[0];
            if (rr < 0.68) return Math.cos(a - (side > 0 ? 0.2 : Math.PI - 0.2)) > -0.15 ? C[4] : C[1];
            return K.cel(nx, ny, lightV, [C[0], C[1], C[2], C[3]]);
          });
          put(L, x + side * 0.8, y - 1.2, C[4]);
        }
      };
      const tmp = K.layer(24);
      for (const p of pails) for (const h of p.heads) {
        bloom(tmp, p, 12.5, 12.5, h.ph); h.spr = [];
        for (let i = 0; i < 576; i++) if (tmp.d[i]) { h.spr.push((i % 24) - 12, ((i / 24) | 0) - 12, tmp.d[i]); tmp.d[i] = 0; }
      }

      // Pre-bake static counter, step, and cart wheel into bg
      const cx0 = corner ? 16 : (ss > 0 ? n - 15 : 0), cx1 = corner ? 34 : (ss > 0 ? n : 15);
      for (let y = counterY; y < n; y++) for (let x = cx0; x < cx1; x++) {
        bg.d[y * n + x] = y === counterY ? CR[4] : y === counterY + 1 ? CR[3] : y === counterY + 2 ? CR[0] : (x % 7 === 0 ? CR[1] : CR[2]);
      }
      if (!cart) {
        for (let x = 0; x < n; x++) { if (x >= cx0 && x < cx1) continue; bg.d[33 * n + x] = CR[3]; bg.d[34 * n + x] = CR[1]; }
        for (let y = 45; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y === 45 ? CR[4] : y === 46 ? CR[3] : y === 47 ? CR[0] : ((x + 2) % 9 === 0 ? CR[1] : CR[2]);
      } else {
        // Wooden flower cart body + spoked wheel
        const bx0 = ss > 0 ? 1 : 15, bx1 = ss > 0 ? n - 15 : n - 1;
        for (let y = 39; y < 45; y++) for (let x = bx0; x < bx1; x++) bg.d[y * n + x] = y === 39 ? CR[4] : y === 40 ? CR[3] : y === 44 ? CR[0] : (x % 6 === 0 ? CR[1] : CR[2]);
        for (let y = 45; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = mix(amb, ink, 0.45);
        const wx = ss > 0 ? 12 : n - 13, wy = 44;
        const wL = K.layer(n);
        for (let a = 0; a < 8; a++) {
          const ang = a * Math.PI / 4;
          line(wL, wx, wy, Math.round(wx + Math.cos(ang) * 4.5), Math.round(wy + Math.sin(ang) * 4.5), CR[3]);
        }
        K.ell(wL, wx, wy, 5.2, 5.2, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r > 0.68 ? (ny < 0 ? CR[4] : CR[2]) : r < 0.28 ? CR[4] : 0; });
        commitRows(bg, wL, ink, wy - 6, n - 1);
      }

      // Pre-bake legendary glow halos & emitter pads onto bg for free runtime brilliance
      if (legTheme && legTheme.kind === 'bio') {
        for (const p of pails) addGlow(bg, p.cx, p.top - 5, 11, p.C[3], 0.34);
      } else if (legTheme && legTheme.kind === 'quasar') {
        for (const p of pails) {
          addGlow(bg, p.cx, p.top - 4, 10, p.C[3], 0.32);
          addGlow(bg, p.cx, p.bot, 6, legTheme.QP.halo1, 0.42);
        }
        for (let x = 0; x < n; x++) put(bg, x, cart ? 39 : 45, legTheme.QP.rim);
      } else if (legTheme && legTheme.kind === 'holo') {
        const HP = legTheme.HP;
        for (const p of pails) {
          addGlow(bg, p.cx, p.bot, 8, HP.hi, 0.55);
          addGlow(bg, p.cx, p.top - 5, 10, p.C[3], 0.28);
          for (let q = -4; q <= 4; q++) put(bg, Math.round(p.cx) + q, Math.min(n - 1, p.bot), Math.abs(q) < 2 ? HP.hot : HP.hi);
        }
        for (let x = 0; x < n; x++) {
          put(bg, x, cart ? 39 : 45, (x & 3) === 0 ? HP.acc : HP.hi);
          if (x >= cx0 && x < cx1) put(bg, x, counterY, HP.hi);
        }
      }

      const SLOT = 0.55, LIFE = 8;
      const wind = ss > 0 ? -1 : 1;
      let gustT = -99, wrapT = -99, pulseT = -99, pulseX = 25, pulseY = 25, tapCount = 0;
      const extra = [];
      const L = K.layer(n), seller = K.layer(n);
      const catCol = g.home ? hx('#e08a3c') : R.pick([hx('#e08a3c'), hx('#323442'), hx('#dfd8cc')]);

      return (t, dt) => {
        dt = dt || 1 / 12;
        const holding = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;

        for (const tp of g.input.taps()) {
          tapCount++;
          const tx = tp.x * n, ty = tp.y * n;
          gustT = t; pulseT = t; pulseX = tx; pulseY = ty;
          // Did user tap near the seller? Trigger immediate bouquet wrap!
          if (Math.abs(tx - sx) < 9 && ty > 10 && ty < counterY + 2) wrapT = t;
          // Find closest bucket and shake it + burst its exact petals!
          let best = pails[0], bestD = 999;
          for (const p of pails) {
            const dd = Math.hypot(tx - p.cx, ty - (p.top - 4));
            if (dd < bestD) { bestD = dd; best = p; }
          }
          best.shakeT = t;
          for (let k = 0; k < 10; k++) {
            const p = (k < 6 ? best : pails[(k + tapCount) % pails.length]);
            const h = p.heads[(k + tapCount) % p.heads.length];
            const ang = (K.hash(k, tapCount, seed) - 0.5) * 2.4;
            extra.push({ x: bestD < 14 ? tx + (K.hash(k, 1, tapCount) - 0.5) * 4 : h.x, y: bestD < 14 ? ty + (K.hash(k, 2, tapCount) - 0.5) * 4 : h.y, t0: t + k * 0.03, vx: wind * (4 + 4 * K.hash(k, 3, tapCount)) + Math.sin(ang) * 4, vy: -3.5 - K.hash(k, 4, tapCount) * 3, c: p.C, s: K.hash(k, tapCount, seed + 7) });
          }
          if (extra.length > 48) extra.splice(0, extra.length - 48);
        }

        // Hold & drag: spawn swirling breeze petals near pointer deterministically
        if (holding) {
          const tick = Math.floor(t * 12);
          const p = pails[tick % pails.length];
          if (K.hash(tick, Math.round(mx), seed) < 0.75) {
            extra.push({ x: mx + (K.hash(tick, 1, seed) - 0.5) * 5, y: my + (K.hash(tick, 2, seed) - 0.5) * 5, t0: t, vx: (mx > 25 ? -1 : 1) * 5 + Math.cos(t * 5) * 3, vy: -2.2 + Math.sin(t * 4) * 1.5, c: p.C, s: K.hash(tick, 3, seed) });
            if (extra.length > 48) extra.shift();
          }
        }

        const gust = Math.max(0, 1 - (t - gustT) / 3.2) * Math.min(1, (t - gustT) * 5);
        const breeze = 0.55 + 0.45 * Math.sin(t * 0.37 + seed) + gust * 2.2 + (holding ? 1.4 : 0);
        d.set(bg.d);

        // Legendary animated backdrop effects
        if (legTheme && legTheme.kind === 'quasar') {
          const QP = legTheme.QP;
          const tiltA = ss > 0 ? -0.26 : 0.26, csA = Math.cos(tiltA), snA = Math.sin(tiltA);
          // Pulsing stellar photon halo + fast orbiting accretion plasma sparks
          const pul = 0.22 + 0.14 * Math.sin(t * 4.2);
          addGlow(g, qcx, qcy, 8, QP.core, pul);
          for (let k = 0; k < 12; k++) {
            const ang = t * (2.2 + (k % 3) * 0.55) + k * (TAU / 12);
            const rRad = 8 + (k % 3) * 4.2;
            const ex = Math.cos(ang) * rRad, ey = Math.sin(ang) * (rRad * 0.24);
            const px = Math.round(qcx + ex * csA + ey * snA), py = Math.round(qcy - ex * snA + ey * csA);
            if (px >= 0 && px < n && py >= hemY && py < 38) {
              put(g, px, py, (k % 3 === 0) ? QP.core : (k & 1) ? QP.halo1 : QP.halo2);
            }
          }
          if (legTheme.relK === 'Comet Dust') {
            const cm = Math.floor(t * 0.8), cp = frac(t * 0.8);
            if (cp < 0.55) {
              const cx0 = Math.round(n - 3 - cp * 44), cy0 = Math.round(hemY + 2 + (K.hash(cm, 3, seed) * 10) + cp * 10);
              line(g, cx0, cy0, cx0 + 4, cy0 - 2, QP.halo1); put(g, cx0, cy0, QP.core);
            }
          }
          if (holding) addGlow(g, mx, my, 9, QP.halo1, 0.45);
          if (t - pulseT < 1.6) {
            const pr = 3 + (t - pulseT) * 12;
            const fade = 1 - (t - pulseT) / 1.6;
            addGlow(g, pulseX, pulseY, 6, QP.core, fade * 0.5);
            for (let a = 0; a < 20; a++) {
              const ang = a * TAU / 20 + t * 2;
              const rx = Math.round(pulseX + Math.cos(ang) * pr), ry = Math.round(pulseY + Math.sin(ang) * pr * 0.65);
              if (rx >= 0 && rx < n && ry >= hemY && ry < n) d[ry * n + rx] = addPk(d[ry * n + rx], (a & 1) ? QP.halo1 : QP.halo2, fade * 0.85);
            }
          }
        } else if (legTheme && legTheme.kind === 'holo') {
          const HP = legTheme.HP;
          // Rolling volumetric scan-bar sweeping upward through the holo-deck
          const scanY = Math.round(n - 2 - ((t * 15) % (n - hemY)));
          for (let dy = -1; dy <= 1; dy++) {
            const yy = scanY + dy;
            if (yy < hemY || yy >= n) continue;
            const f = dy === 0 ? 0.36 : 0.14;
            for (let x = 2; x < n - 2; x++) d[yy * n + x] = addPk(d[yy * n + x], dy === 0 ? HP.hot : HP.hi, f);
          }
          // Subtle telemetry wireframe ticks or periodic glitch line
          if (legTheme.scK === 'Wireframe') {
            for (let k = 0; k < 4; k++) {
              const ty = hemY + 4 + k * 7;
              put(g, 2, ty, HP.acc); put(g, n - 3, ty, HP.acc);
            }
          } else if (legTheme.scK === 'Glitch Pulse' && Math.sin(t * 7.5) > 0.65) {
            const gy = hemY + 4 + (Math.floor(t * 17) % 24);
            for (let x = 4; x < n - 4; x += 2) put(g, x, gy, (x & 2) ? HP.acc : HP.hot);
          }
          if (holding) {
            line(g, 25, counterY, Math.round(mx), Math.round(my), mix(HP.hi, HP.hot, 0.5));
            addGlow(g, mx, my, 7, HP.hi, 0.48);
          }
          if (t - pulseT < 1.4) {
            const pr = 2 + (t - pulseT) * 11;
            const fade = 1 - (t - pulseT) / 1.4;
            for (let a = 0; a < 16; a++) {
              const ang = a * TAU / 16;
              const rx = Math.round(pulseX + Math.cos(ang) * pr), ry = Math.round(pulseY + Math.sin(ang) * pr);
              if (rx >= 0 && rx < n && ry >= hemY && ry < n) d[ry * n + rx] = addPk(d[ry * n + rx], HP.acc, fade * 0.8);
            }
          }
        }

        // ---- Seller (wraps bouquet periodically or immediately when tapped) ----
        const wrapAge = t - wrapT;
        const cyc = (wrapAge >= 0 && wrapAge < 8.5) ? (2 + wrapAge) : ((t + seed * 0.37) % 13);
        const lean = cyc > 2 && cyc < 10 ? 1 : 0;
        const sy = 15 + Math.round(Math.sin(t * 1.1) * 0.4) + lean;
        const sShirt = legTheme && legTheme.kind === 'quasar' ? pal('#120c32 #26185e #5034a4')
          : legTheme && legTheme.kind === 'holo' ? pal('#0b2a44 #185884 #4ac8f4')
            : legTheme && legTheme.kind === 'bio' ? pal('#0e1c36 #1a345c #2e588e') : shirt;
        const sApron = legTheme && legTheme.kind === 'quasar' ? pal('#1c1244 #3a247c #f0b848')
          : legTheme && legTheme.kind === 'holo' ? pal('#14344e #266c96 #ffd664')
            : legTheme && legTheme.kind === 'bio' ? pal('#182a42 #2a4c6e #487ea6') : apron;
        const sSkin = legTheme && legTheme.kind === 'quasar' ? pal('#2a2052 #52408c #8e78c8 #e4d8ff')
          : legTheme && legTheme.kind === 'holo' ? pal('#124466 #247ea8 #64d8ff #ecffff')
            : legTheme && legTheme.kind === 'bio' ? pal('#283456 #465a86 #6e88b8 #9ec0e8') : skin;
        for (let y = sy + 7; y < counterY; y++) {
          const w = y < sy + 9 ? 5 + (y - sy - 7) : 7;
          for (let x = -w; x < w; x++) {
            const u = (x + 0.5) / w, apr = Math.abs(u) < 0.55 && y > sy + 8;
            const T3 = apr ? sApron : sShirt, li = u * side > 0.35 ? 2 : u * side < -0.6 ? 0 : 1;
            const c = (legTheme && legTheme.kind === 'holo' && (y & 1) === 0) ? mix(T3[li], legTheme.HP.bg[1], 0.35) : T3[li];
            put(seller, sx + x, y, c);
          }
        }
        for (let y = sy + 9; y < counterY; y++) put(seller, sx - 1, y, sApron[0]);
        K.ell(seller, sx, sy + 3, 3.4, 3.7, (x, y, nx, ny) => ny < -0.35 + (Math.abs(nx) > 0.75 ? 0.6 : 0) ? (legTheme && legTheme.kind === 'holo' ? legTheme.HP.hi : hair[nx * side > 0 ? 2 : 1]) : K.cel(nx, ny, lightV, [sSkin[0], sSkin[1], sSkin[2], sSkin[3]]));
        put(seller, sx, sy + 7, sSkin[1]); put(seller, sx - 1, sy + 7, sSkin[1]);
        const ey = sy + 3 + lean;
        if (legTheme && (legTheme.kind === 'quasar' || legTheme.kind === 'holo')) {
          const vc = legTheme.kind === 'quasar' ? legTheme.QP.core : legTheme.HP.acc;
          for (let q = -2; q <= 2; q++) put(seller, sx + q, ey, vc);
        } else {
          put(seller, sx - 2, ey, ink); put(seller, sx + 1, ey, ink);
        }
        if (!legTheme) { put(seller, sx - 2, ey + 2, mix(sSkin[2], hx('#e05a5a'), 0.3)); put(seller, sx + 2, ey + 2, mix(sSkin[2], hx('#e05a5a'), 0.3)); }
        if (hat) {
          const hc = legTheme && legTheme.kind === 'quasar' ? legTheme.QP.halo2 : legTheme && legTheme.kind === 'holo' ? legTheme.HP.hi : mix(hat, amb, 0.15);
          for (let x = -4; x <= 3; x++) put(seller, sx + x, sy - 1, hc);
          for (let x = -3; x <= 3; x++) put(seller, sx + x, sy - 2, mix(hc, key, 0.25));
          for (let x = -2; x <= 2; x++) put(seller, sx + x, sy - 3, hc);
        }
        const WR = legTheme && legTheme.kind === 'quasar' ? pal('#1c1244 #36227a #6a44ba #d898ff #fff4cc')
          : legTheme && legTheme.kind === 'holo' ? pal('#0b2a44 #185884 #32a8dc #86ecff #f0ffff') : KRAFT;
        const bx = corner ? sx : (sx - ss * 2), armY = counterY - 4;
        let hands = [[sx - 6, armY], [sx + 5, armY]];
        if (cyc > 2 && cyc < 10.5) {
          const up = ease((cyc - 2) / 1.2), roll = ease((cyc - 5.2) / 1.8), away = ease((cyc - 9.2) / 1.3);
          const top = Math.round(counterY - 10 * up + 7 * away), hgt = 10, wT = 5, wB = Math.round(5 - 4 * roll);
          const nb = clamp(Math.floor((cyc - 3.3) / 0.45), 0, 4);
          for (let k = 0; k < nb; k++) {
            const p = pails[k % pails.length], fx = bx - 3 + k * 2, fy = top - 1 - (k & 1) * 2;
            for (let q = 1; q < 3; q++) put(seller, fx, fy + q, LF[2]);
            K.ell(seller, fx, fy, 1.6, 1.5, (x, y, nx, ny) => K.cel(nx, ny, lightV, [p.C[1], p.C[2], p.C[3], p.C[4]]));
          }
          for (let y = top; y < top + hgt; y++) {
            const v = (y - top) / (hgt - 1), ww = Math.max(1, Math.round(roll ? wT + (wB - wT) * v : wT));
            for (let x = -ww; x < ww; x++) {
              const u = (x + 0.5) / ww, fold = roll > 0.3 && Math.abs(u + 0.3 * ss) < 0.12;
              put(seller, bx + x, y, y === top ? WR[4] : fold ? WR[1] : u * side > 0.2 ? WR[3] : WR[2]);
            }
            if (y === top + 4) hands = [[bx - ww - 1, y], [bx + ww, y]];
          }
        }
        for (const [hxp, hyp] of hands) { put(seller, hxp, hyp, sSkin[2]); put(seller, hxp + 1, hyp, sSkin[2]); put(seller, hxp, hyp + 1, sSkin[1]); put(seller, hxp + 1, hyp + 1, sSkin[1]); }
        commitRows(g, seller, ink, sy - 4, counterY + 2);

        // Sleepy Shop Cat on the counter (chase special)
        if (!legTheme && specK === 'Shop Cat') {
          const catX = corner ? 19 : (ss > 0 ? n - 6 : 5), catY = counterY - 2;
          const tailWag = Math.round(Math.sin(t * (gust > 0.2 ? 9 : 2.2)) * 1.2);
          for (let x = -3; x <= 3; x++) for (let y = -1; y <= 1; y++) put(L, catX + x, catY + y, y === -1 ? mix(catCol, key, 0.2) : catCol);
          put(L, catX - 2, catY - 2, catCol); put(L, catX, catY - 2, catCol); // ears
          put(L, catX - 1, catY, ink); // sleeping eye
          put(L, catX + 4, catY, catCol); put(L, catX + 4 + tailWag, catY - 1, mix(catCol, key, 0.18));
          commitRows(g, L, ink, catY - 3, catY + 2);
        }

        // ---- Bunches and buckets ----
        for (const p of pails) {
          const shk = Math.max(0, 1 - (t - p.shakeT) / 1.4);
          const dragPull = holding ? clamp((mx - p.cx) / 16, -1, 1) * Math.max(0, 1 - Math.hypot(mx - p.cx, my - p.top) / 22) * 2.4 : 0;
          const sw = p.sway * breeze + shk * 3.2;
          K.ell(L, p.cx, p.top - 2.5, p.w * 0.55, 3.6, (x, y, nx, ny) => ny > 0.7 ? 0 : K.hash(x, y, seed) < 0.3 ? LF[2] : ny < -0.3 && nx * side > -0.2 ? LF[2] : LF[1]);
          for (let k = 0; k < p.heads.length; k += 2) {
            const h = p.heads[k], ox = Math.round(Math.sin(t * 1.7 + h.ph) * sw * 0.8 + dragPull);
            line(L, Math.round(p.cx + (h.x - p.cx) * 0.4), p.top, Math.round(h.x + ox), Math.round(h.y + 2), LF[k & 2 ? 1 : 2]);
          }
          for (let k = -2; k <= 2; k++) {
            const lx = Math.round(p.cx + k * p.w * 0.22), sway = Math.round(Math.sin(t * 1.9 + k + p.cx) * 0.6 * breeze + dragPull * 0.4);
            put(L, lx + sway, p.top - 1, LF[2]); put(L, lx + sway + (k < 0 ? -1 : 1), p.top - 2, LF[3]); put(L, lx, p.top, LF[1]);
          }
          for (const h of p.heads) {
            const ox = Math.sin(t * 1.7 + h.ph) * sw * 0.8 + Math.sin(t * 14 + h.ph) * shk * 1.4 + Math.sin(t * 3.1 + h.ph * 2) * gust * 0.8 * wind + dragPull;
            const oy = Math.abs(Math.sin(t * 11 + h.ph)) * -shk * 1.2;
            const bx0 = Math.round(h.x + ox), by0 = Math.round(h.y + oy), sp = h.spr;
            for (let k = 0; k < sp.length; k += 3) put(L, bx0 + sp[k], by0 + sp[k + 1], sp[k + 2]);
          }
          commitRows(g, L, ink, p.hiY - 2, p.top + 1);
          // Bucket body
          for (let y = p.top; y < p.bot; y++) {
            const v = (y - p.top) / p.h, hw = p.w / 2 - v * 1.2;
            const x0b = Math.round(p.cx - hw), x1b = Math.round(p.cx + hw);
            for (let x = x0b; x < x1b; x++) {
              const u = (x + 0.5 - p.cx) / hw, li = u * side > 0.45 ? 3 : u * side > -0.1 ? 2 : u * side > -0.7 ? 1 : 0;
              let c = PL[li];
              if (y === p.top) c = PL[u * side > -0.3 ? 4 : 3];
              else if (y === p.top + 1) c = PL[0];
              else if (legTheme && legTheme.kind === 'holo') c = (y & 1) ? PL[3] : PL[1];
              else if (legTheme && legTheme.kind === 'quasar' && y === p.bot - 2) c = legTheme.QP.halo1;
              else if (pailK !== 'Enamel' && (y - p.top) % 3 === 0) c = PL[Math.max(0, li - 1)];
              else if (!legTheme && pailK === 'Enamel' && y === p.bot - 2) c = mix(hx('#2e5a9a'), amb, 0.1);
              if (u * side > 0.5 && u * side < 0.72 && y > p.top + 1) c = PL[4];
              put(L, x, y, c);
            }
          }
          if (legTheme && legTheme.kind === 'holo') {
            for (let x = Math.round(p.cx - p.w / 2 + 1); x < Math.round(p.cx + p.w / 2 - 1); x++) put(L, x, p.bot - 1, legTheme.HP.acc);
          }
          if (p.tag) {
            const tx = p.tag.x - 2, ty = p.top + 3, sw2 = Math.round(Math.sin(t * 1.3 + p.cx) * 0.4 * breeze);
            for (let q = 0; q < 5; q++) for (let r = 0; r < 4; r++) put(L, tx + q + sw2, ty + r, r === 3 ? mix(p.tag.c, amb, 0.25) : p.tag.c);
            for (let q = 1; q < 4 - (p.tag.m & 1); q++) put(L, tx + q + sw2, ty + 1, hx('#7a2a3a'));
          }
          if (!legTheme && pailK === 'Enamel') for (let x = Math.round(p.cx - p.w / 2); x < Math.round(p.cx + p.w / 2); x++) put(L, x, p.top, hx('#3a6ab0'));
          commitRows(g, L, ink, p.top, p.bot);
        }

        // Hanging flower basket (special)
        if (!legTheme && specK === 'Hanging Basket') {
          const hbx = ss > 0 ? 7 : n - 8, hby = hemY + 5, swb = Math.round(Math.sin(t * 1.8) * (0.6 + gust));
          line(g, hbx, hemY, hbx + swb, hby, CR[1]);
          for (let q = -3; q <= 3; q++) { put(g, hbx + swb + q, hby, LF[2]); put(g, hbx + swb + q, hby + 1, CR[2]); }
          put(g, hbx + swb - 2, hby - 1, pails[0].C[3]); put(g, hbx + swb, hby - 1, pails[1 % pails.length].C[4]); put(g, hbx + swb + 2, hby - 1, pails[2 % pails.length].C[3]);
          put(g, hbx + swb - 3, hby + 2, LF[3]); put(g, hbx + swb + 3, hby + 2, LF[2]);
        }

        // Bumblebee or Monarch chase critters
        if (!legTheme && specK === 'Bumblebee') {
          const bx = 22 + Math.sin(t * 1.1 + seed) * 14, by = 21 + Math.cos(t * 1.9 + seed) * 5;
          const X0 = Math.round(bx), Y0 = Math.round(by), wup = (Math.floor(t * 12) & 1);
          put(g, X0, Y0, hx('#f8d030')); put(g, X0 - 1, Y0, hx('#221610')); put(g, X0 + 1, Y0, hx('#221610'));
          put(g, X0, Y0 - 1 - wup, hx('#eef8ff'));
        } else if (!legTheme && specK === 'Monarchs') {
          for (let m = 0; m < 2; m++) {
            const bx = 24 + Math.sin(t * (0.9 + m * 0.4) + m * 2.5 + seed) * 16, by = 18 + Math.cos(t * (1.3 + m * 0.3) + m) * 6;
            const X0 = Math.round(bx), Y0 = Math.round(by), fl = (Math.floor(t * 10 + m * 3) & 1);
            put(g, X0, Y0, ink);
            put(g, X0 - 1, Y0 - fl, hx('#f48a24')); put(g, X0 + 1, Y0 - fl, hx('#ffb848'));
            if (!fl) { put(g, X0 - 2, Y0, hx('#3a1a08')); put(g, X0 + 2, Y0, hx('#3a1a08')); }
          }
        }

        // Rainy Dusk streaks / Night Market bulbs
        if (!legTheme && H.rain) {
          const rCol = mix(hx('#9cb8dc'), key, 0.25);
          for (let k = 0; k < 14; k++) {
            const rx = Math.floor(frac(K.hash(k, 1, seed) - t * 0.4) * n);
            const ry = Math.floor(frac(K.hash(k, 2, seed) + t * 1.6) * (n - hemY)) + hemY;
            put(g, rx, ry, rCol); put(g, rx - 1, ry + 1, rCol);
          }
        }

        // Bioluminescent spores & interactive pulse glow
        if (legTheme && legTheme.kind === 'bio') {
          const spN = legTheme.spK === 'Starfall' ? 14 : 10;
          for (let k = 0; k < spN; k++) {
            const ph = frac(t * (0.14 + K.hash(k, 1, seed) * 0.12) + K.hash(k, 2, seed));
            const sx2 = legTheme.spK === 'Starfall' ? Math.round(frac(K.hash(k, 3, seed) - ph * 0.5) * n) : Math.round(K.hash(k, 3, seed) * (n - 4) + 2 + Math.sin(t * 2 + k) * 2.2);
            const sy2 = legTheme.spK === 'Starfall' ? Math.round(hemY + ph * (n - hemY)) : Math.round(n - 6 - ph * (n - hemY - 6));
            const col = (k & 1) ? legTheme.BP.glow : legTheme.BP.glow2;
            put(g, sx2, sy2, col);
            if (Math.sin(t * 4 + k * 2) > 0.2) addGlow(g, sx2, sy2, 2.5, col, 0.35);
          }
          if (holding) addGlow(g, mx, my, 8, legTheme.BP.glow, 0.45);
          if (t - pulseT < 1.5) addGlow(g, pulseX, pulseY, 3 + (t - pulseT) * 9, legTheme.BP.glow2, (1 - (t - pulseT) / 1.5) * 0.45);
        }

        // Drifting petals + tapped burst petals
        const slot = Math.floor(t / SLOT);
        const drawPetal = (x, y, c, k, s) => K.blit(g, PETAL[k & 3], x, y, ch => ch === 35 ? c : 0, s > 0.5);
        for (let s = slot - Math.ceil(LIFE / SLOT); s <= slot; s++) {
          if (s < 0) continue;
          const a = t - s * SLOT; if (a < 0) continue;
          const pi = Math.floor(K.hash(s, 1, seed) * pails.length), p = pails[pi], h = p.heads[Math.floor(K.hash(s, 2, seed) * p.heads.length)];
          if (K.hash(s, 3, seed) < 0.35) continue;
          const x = h.x + wind * (a * (2.2 + 2.6 * K.hash(s, 4, seed)) * (0.8 + breeze * 0.4)) + Math.sin(a * 2.3 + s) * 1.4;
          const y = h.y + a * (2 + 1.4 * K.hash(s, 5, seed)) - 2.4 * Math.sin(Math.min(a, 1.2) * 2.6);
          if (y > n || x < -3 || x > n + 3) continue;
          drawPetal(x, y, p.C[(Math.floor(a * 3 + s) & 1) ? 3 : 2], Math.floor(a * 3 + s), K.hash(s, 6, seed));
        }
        for (let k = extra.length - 1; k >= 0; k--) {
          const e = extra[k], a = t - e.t0;
          if (a > 5.5) { extra.splice(k, 1); continue; }
          if (a < 0) continue;
          const x = e.x + e.vx * a + Math.sin(a * 4 + e.s * 6) * 1.5;
          const y = e.y + e.vy * a + a * a * 2.6;
          if (y < n && x > -3 && x < n + 3) drawPetal(x, y, e.c[(Math.floor(a * 5) & 1) ? 4 : 3], Math.floor(a * 4 + e.s * 4), e.s);
        }

        drawAwning(g, t, gust * 0.8, mx, holding ? 1 : 0);
        // Legendary canopy trims: Bioluminescent dew, Quasar starlight edge, Holo hard-light emitter bar
        if (legTheme && legTheme.kind === 'bio') {
          for (let x = 4; x < n - 3; x += 6) {
            const c = (x % 12 === 4) ? legTheme.BP.glow : legTheme.BP.glow2;
            put(g, x, hemY + 2, c);
            if (Math.sin(t * 3 + x) > 0.3) put(g, x, hemY + 3, hx('#f4ffff'));
          }
        } else if (legTheme && legTheme.kind === 'quasar') {
          const QP = legTheme.QP;
          for (let x = 0; x < n; x++) {
            const glow = (x % 5 === 2);
            put(g, x, hemY + 1, glow ? QP.core : QP.halo2);
            if (glow && Math.sin(t * 3.5 + x) > -0.2) put(g, x, hemY + 2, QP.halo1);
          }
        } else if (legTheme && legTheme.kind === 'holo') {
          const HP = legTheme.HP;
          for (let x = 0; x < n; x++) {
            put(g, x, 0, HP.bg[3]); put(g, x, 1, HP.bg[4]);
            put(g, x, 2, (x % 6 < 2) ? HP.acc : HP.hi);
            put(g, x, hemY + 1, (x & 1) ? HP.hi : HP.hot);
          }
        }
        // Hanging warm bulbs under awning in Dark modes
        if (!legTheme && H.dark) {
          for (let x = 5; x < n - 4; x += 8) {
            const on = Math.sin(t * 2 + x) > -0.7;
            put(g, x, hemY + 2, on ? hx('#fff4c8') : hx('#c89040'));
            put(g, x, hemY + 1, ink);
          }
        }
        // Sub-legendary Rare Find overlays for Flower Stall
        if (!legTheme && rf.tier === 1 && pails.length) {
          // Rare · Golden Rose glowing proudly atop the centerpiece bouquet
          const cp = pails[pails.length >> 1], h0 = cp.heads[0] || { x: cp.x, y: 24 };
          const gx = Math.round(h0.x), gy = Math.round(h0.y - 1);
          const g0 = hx('#b87814'), g1 = hx('#f2be2e'), g2 = hx('#fff28e'), wh = hx('#ffffff');
          put(g, gx, gy + 2, hx('#3a7a34')); put(g, gx - 1, gy + 2, hx('#5aa048'));
          put(g, gx - 1, gy, g1); put(g, gx + 1, gy, g1); put(g, gx, gy - 1, g2); put(g, gx, gy + 1, g0);
          put(g, gx - 1, gy - 1, g2); put(g, gx + 1, gy - 1, g1); put(g, gx, gy, wh);
          const sp = Math.floor(t * 6) % 3;
          const sx0 = gx + (sp === 0 ? -3 : sp === 1 ? 3 : 0), sy0 = gy + (sp === 0 ? -2 : sp === 1 ? -1 : -3);
          put(g, sx0, sy0, wh); put(g, sx0, sy0 - 1, g2);
        } else if (!legTheme && rf.tier === 2) {
          // Secret · Stall Cat curled cozy on the foreground stall corner, blinking & swishing its tail
          const cx0 = ss > 0 ? 7 : n - 8, cy0 = n - 5;
          const c0 = hx('#b85e24'), c1 = hx('#e48838'), c2 = hx('#f8bc6c'), cW = hx('#fff4e4');
          const blink = Math.sin(t * 2.1) > 0.9;
          const wag = Math.round(Math.sin(t * 4.2) * 1.4);
          // Curled body & striped ginger tail
          for (let dx = -3; dx <= 3; dx++) { put(g, cx0 + dx, cy0 + 1, (dx & 1) ? c0 : c1); put(g, cx0 + dx, cy0, (dx & 1) ? c1 : c2); }
          put(g, cx0 - ss * 4, cy0 + wag, c1); put(g, cx0 - ss * 5, cy0 - 1 + wag, c2);
          // Cat head + pointed ears + glowing blink eyes
          rect(g, cx0 - 1, cy0 - 3, 4, 3, c1); put(g, cx0, cy0 - 3, c2);
          put(g, cx0 - 1, cy0 - 4, c0); put(g, cx0 + 2, cy0 - 4, c0);
          put(g, cx0, cy0 - 2, blink ? ink : hx('#74d458')); put(g, cx0 + 2, cy0 - 2, blink ? ink : hx('#74d458'));
          put(g, cx0 + 1, cy0 - 1, cW);
        }
      };
    },
  });

  // =========================================================================================================
  // 2. LEMONADE STAND
  // =========================================================================================================
  const ADES = {
    Yellow: pal('#8a5e0c #c8961c #eec23a #ffe476 #fff8cc'),
    Pink: pal('#8a2a44 #c85674 #f08ea0 #ffbcc4 #fff0f0'),
    'Blood Orange': pal('#6a1414 #b22c1c #e85828 #ff964c #ffe2a8'),
    'Mint Lime': pal('#1e5230 #388848 #62bc68 #9ee28e #e4f8d4'),
    'Blueberry Fizz': pal('#241a5e #44349e #6e5ed2 #a89af4 #e4e0ff'),
  };
  const LEMON = pal('#7a5a0a #c49a16 #eec82c #fde66a #fffbd0');
  const STANDS = {
    White: pal('#5a5a6a #9a9aa6 #d6d4d4 #f0ece4 #fffcf4'),
    Blue: pal('#1c2e5a #2e4a86 #4a70b4 #78a0d8 #b8d4f4'),
    Pink: pal('#5a2a44 #9a4a6a #d27a94 #f0a8b8 #ffdce0'),
    Wood: pal('#3a2010 #6a4024 #9a6a3e #c4925a #e8bc84'),
  };
  const CLOTHS = { Red: hx('#d23a3a'), Blue: hx('#3a6ac8'), Green: hx('#3a9a5a') };
  const LHOURS = {
    'High Noon': { key: hx('#fff6dc'), amb: hx('#3a78c0'), sky: pal('#3a7ccc #4a8ed6 #62a4e0 #84bce8'), side: -1 },
    Afternoon: { key: hx('#ffd894'), amb: hx('#4a6aa8'), sky: pal('#3a70b4 #528ac4 #74a6cc #a6c2cc'), side: 1 },
    Sunset: { key: hx('#ffb474'), amb: hx('#483c78'), sky: pal('#2a2a64 #5a4484 #a86484 #eb9a72'), side: 1 },
  };
  const BUGS = {
    Butterfly: [pal('#3a1a08 #c85a12 #f48a24 #ffc070'), pal('#14204a #2a58b0 #4a90e8 #a8d4ff'), pal('#52183a #a83474 #e86ca8 #ffc4dc')],
    Bumblebee: [pal('#1c1410 #3a2c16 #f4c828 #fff090')],
    Wasp: [pal('#1a1208 #3a2a10 #f0c020 #ffe680')],
    Sparrow: [pal('#3a2418 #6e4830 #a47856 #dcc2a4')],
    Hummingbird: [pal('#103840 #1e6e72 #38b2aa #a6f2e4')],
  };
  const FLY = [
    K.spr(['kk...kk', 'kwwbwwk', '.wWbWw.', '..wbw..', '.hh.hh.', '..h.h..']),
    K.spr(['.k...k.', '.kwbwk.', '..WbW..', '..wbw..', '..h.h..', '..h.h..']),
    K.spr(['.......', '..k.k..', '..wbw..', '..WbW..', '..hbh..', '.......']),
  ];

  add({
    name: 'Lemonade Stand', countTraits: ["Drink","Visitor","Time","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the pitcher to pour a fresh splash with fizzy bubbles, tap anywhere to call the visitor, or hold and drag to guide the visitor and splash sparkles.',
    recipe: 'A close-up summer lemonade stand with a glass pitcher of citrus slices and floating ice pouring into a cup, set against gardens, boardwalk beaches, town streets or twilight porches. Tap the jug to pour on demand, tap anywhere to beckon the visitor, or hold and drag to guide it.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Lemonade Stand', ['Lightcycle Citrus', 'Pop Art Halftone', 'Zero-G Synthbar']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const setK = choose(g, R, 'Garden', [['Garden', 30], ['Beach', 24], ['Street', 20], ['Park', 16], ['Twilight Porch', 10]]);
      const adeK = choose(g, R, 'Yellow', [['Yellow', 40], ['Pink', 24], ['Blood Orange', 15], ['Mint Lime', 13], ['Blueberry Fizz', 8]]);
      const bugK = choose(g, R, 'Butterfly', [['Butterfly', 34], ['Bumblebee', 24], ['Wasp', 14], ['Sparrow', 16], ['Hummingbird', 12]]);
      const standStyle = choose(g, R, 'Classic Sign', [['Classic Sign', 36], ['Striped Awning', 26], ['Chalkboard', 22], ['Bunting Crate', 16]]);
      const standK = choose(g, R, 'White', [['White', 32], ['Blue', 24], ['Pink', 22], ['Wood', 22]]);
      const hourK = setK === 'Twilight Porch' ? 'Sunset' : choose(g, R, 'High Noon', [['High Noon', 46], ['Afternoon', 34], ['Sunset', 20]]);
      const clothK = choose(g, R, 'Red', [['Red', 38], ['Blue', 26], ['Green', 20], ['None', 16]]);
      const seed = R.int(1, 999);
      const ss = g.home ? 1 : R.sign();

      let legTheme = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) { // Lightcycle Citrus (Tron-like: Lightcycle Grid)
          const grdK = wpick(LR, [['Cyan Amber', 44], ['Magenta Ice', 30], ['Solar Volt', 26]]);
          const arnK = wpick(LR, [['Lightcycle Track', 40], ['Data Monolith', 35], ['Recognizers', 25]]);
          const ribK = wpick(LR, [['Dual Trails', 40], ['Pulse Wave', 35], ['Circuit Arcs', 25]]);
          T(g, 'Grid', grdK); T(g, 'Arena', arnK); T(g, 'Ribbon', ribK); T(g, 'Drink', adeK);
          const TP = {
            'Cyan Amber': {
              void0: hx('#040614'), void1: hx('#080e28'), grid: hx('#102652'),
              n1: hx('#36f0ff'), n2: hx('#ff9e24'), hot: hx('#ecffff'),
              liq: pal('#0c2848 #18588c #2eb6ee #8cf4ff #f0ffff'),
            },
            'Magenta Ice': {
              void0: hx('#080416'), void1: hx('#120a2c'), grid: hx('#261654'),
              n1: hx('#ff48c4'), n2: hx('#48e4ff'), hot: hx('#fff0fc'),
              liq: pal('#3c0c42 #7e1c78 #d842be #ff98e8 #fff0fc'),
            },
            'Solar Volt': {
              void0: hx('#060714'), void1: hx('#101128'), grid: hx('#262248'),
              n1: hx('#ffc428'), n2: hx('#42c8ff'), hot: hx('#fffbe0'),
              liq: pal('#4c2606 #9a5410 #ec9822 #ffda64 #fffbe0'),
            },
          }[grdK];
          legTheme = { kind: 'tron', grdK, arnK, ribK, TP };
        } else if (leg.id === 1) { // Pop Art Halftone
          const prK = wpick(LR, [['Sunburst', 40], ['Cherry Pop', 35], ['Tangerine', 25]]);
          const bkK = wpick(LR, [['Radial Rays', 40], ['Ben-Day Dots', 35], ['Checker Pop', 25]]);
          const fxK = wpick(LR, [['Pop Stars', 40], ['Splash Bursts', 35], ['Comic Fizz', 25]]);
          T(g, 'Print', prK); T(g, 'Backdrop', bkK); T(g, 'Pop FX', fxK); T(g, 'Drink', adeK);
          const PP = {
            Sunburst: { bg1: hx('#30b4e8'), bg2: hx('#ffe038'), ink: hx('#141432'), acc: hx('#ec3472'), liq: pal('#b26808 #e89e14 #ffca28 #ffe866 #fffad4') },
            'Cherry Pop': { bg1: hx('#e83854'), bg2: hx('#fff2cc'), ink: hx('#181028'), acc: hx('#2668d4'), liq: pal('#8a1a3e #d83668 #ff6490 #ffa8c0 #fff0f4') },
            Tangerine: { bg1: hx('#22989e'), bg2: hx('#ff9432'), ink: hx('#16162c'), acc: hx('#ffde3a'), liq: pal('#9c380a #de6818 #ff9a32 #ffc868 #fff4cc') },
          }[prK];
          legTheme = { kind: 'pop', prK, bkK, fxK, PP };
        } else { // Zero-G Synthbar (Futuristic: Zero-G Synth Bar)
          const plK = wpick(LR, [['Solar Citrus', 40], ['Hyper Berry', 35], ['Ion Lime', 25]]);
          const prmK = wpick(LR, [['Ring Station', 40], ['Planet Rise', 35], ['Docking Bay', 25]]);
          const grvK = wpick(LR, [['Floating Orbs', 40], ['Mag-Lev Pour', 35], ['Cryo Mist', 25]]);
          T(g, 'Plasma', plK); T(g, 'Promenade', prmK); T(g, 'Gravity', grvK); T(g, 'Visitor', 'Orbital Drone');
          const SP = {
            'Solar Citrus': {
              liq: pal('#5a2606 #b45410 #f89c24 #ffe268 #fffbe0'),
              glow: hx('#ffb838'), acc: hx('#48e2ff'),
              bg: pal('#050918 #0a142c #142444 #283e64'),
              metal: pal('#141c2e #283650 #4c6282 #8ca4c4 #e4f0ff'),
            },
            'Hyper Berry': {
              liq: pal('#3e0c48 #841e88 #da44cc #ff98f0 #fff0ff'),
              glow: hx('#ff58d4'), acc: hx('#66e8ff'),
              bg: pal('#08081c #121034 #221c52 #3c3078'),
              metal: pal('#181830 #303052 #585a82 #989cc2 #eaeaff'),
            },
            'Ion Lime': {
              liq: pal('#0c3e32 #188264 #36d49c #8cffd4 #ecfff6'),
              glow: hx('#4ef4b8'), acc: hx('#ffd452'),
              bg: pal('#05101a #0a1e2e #143448 #24526a'),
              metal: pal('#12202a #243c4c #486a7e #88b0c4 #e4f6ff'),
            },
          }[plK];
          legTheme = { kind: 'synth', plK, prmK, grvK, SP };
        }
      } else {
        T(g, 'Setting', setK); T(g, 'Drink', adeK); T(g, 'Stand', standStyle); T(g, 'Visitor', bugK); T(g, 'Time', hourK);
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Lemonade Stand', 'Golden Lemon', 'Tiny Tree Frog');
      if (!leg) T(g, 'Rare Find', rf.label);

      const H = LHOURS[hourK], key = legTheme ? (legTheme.kind === 'tron' ? legTheme.TP.n1 : legTheme.kind === 'pop' ? legTheme.PP.bg2 : legTheme.SP.glow) : H.key;
      const amb = legTheme ? (legTheme.kind === 'tron' ? legTheme.TP.void0 : legTheme.kind === 'pop' ? legTheme.PP.bg1 : legTheme.SP.bg[0]) : H.amb;
      const side = H.side;
      const ink = legTheme ? (legTheme.kind === 'tron' ? legTheme.TP.n1 : legTheme.kind === 'pop' ? legTheme.PP.ink : hx('#070c18')) : hx('#2a1a1c');
      const lightV = [side * 0.62, -0.6, 0.5];
      const ST = litRamp(STANDS[standK], key, amb);
      const LQ = legTheme ? (legTheme.kind === 'tron' ? legTheme.TP.liq : legTheme.kind === 'pop' ? legTheme.PP.liq : legTheme.SP.liq) : litRamp(ADES[adeK], key, amb, 0.08, 0.15);
      const LM = litRamp(LEMON, key, amb, 0.08, 0.2);
      const topY = 32;
      const SHD = mix(amb, ink, 0.45);
      const RIND = mix(LEMON[1], LEMON[0], 0.5);
      const RIND2 = adeK === 'Yellow' ? mix(LEMON[3], LEMON[2], 0.4) : RIND;

      // ---- Build static still background (sky + setting + stand + sign + bowl of lemons) ----
      const bg = K.layer(n), sky = H.sky;
      if (legTheme && legTheme.kind === 'tron') {
        const TP = legTheme.TP;
        const horY = 23;
        // Pitch-dark cyber void with subtle horizon neon glow
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const hd = Math.abs(y - horY);
          bg.d[y * n + x] = y < horY ? (hd < 4 ? mix(TP.void1, TP.n2, (4 - hd) * 0.12) : TP.void0) : TP.void0;
        }
        // Arena horizon architecture
        if (legTheme.arnK === 'Data Monolith') {
          for (const [mx0, mw, mh] of [[4, 7, 13], [15, 6, 10], [31, 8, 14], [42, 6, 11]]) {
            for (let y = horY - mh; y < horY; y++) for (let x = mx0; x < mx0 + mw; x++) {
              const ed = x === mx0 || x === mx0 + mw - 1 || y === horY - mh;
              put(bg, x, y, ed ? TP.n1 : TP.void1);
              if (!ed && (y % 3 === 0) && (x === mx0 + 2 || x === mx0 + mw - 3)) put(bg, x, y, TP.n2);
            }
          }
        } else if (legTheme.arnK === 'Recognizers') {
          for (const [rx, ry, rw] of [[12, 16, 5], [37, 15, 6]]) {
            for (let q = -rw; q <= rw; q++) { put(bg, rx + q, ry - 3, TP.n2); put(bg, rx + q, ry - 2, TP.void1); }
            for (let r = -2; r <= 3; r++) { put(bg, rx - rw, ry + r, TP.n2); put(bg, rx + rw, ry + r, TP.n2); }
            put(bg, rx, ry - 2, TP.hot);
          }
        } else {
          // Lightcycle Track: distant angled cyber peaks + neon ribbon rail along horizon
          for (let x = 0; x < n; x++) {
            const pk = Math.round(Math.abs(Math.sin(x * 0.19 + seed) * 5) + 2);
            for (let y = horY - pk; y < horY; y++) put(bg, x, y, y === horY - pk ? mix(TP.n2, TP.void1, 0.3) : TP.void1);
          }
        }
        // Blazing horizon line + 3D perspective Tron grid floor (y = horY..topY)
        for (let x = 0; x < n; x++) put(bg, x, horY, TP.n2);
        for (let y = horY + 1; y < topY; y++) {
          const depth = (y - horY) / (topY - horY);
          const hLine = y === horY + 1 || y === horY + 3 || y === horY + 6 || y === horY + 10;
          for (let x = 0; x < n; x++) {
            const ray = ((x - 25) / (0.18 + depth * 1.15));
            const onV = Math.abs(ray - Math.round(ray / 4) * 4) < (0.28 + depth * 0.25);
            if (hLine || onV) bg.d[y * n + x] = mix(TP.grid, TP.n1, 0.45 + depth * 0.45);
          }
        }
        // Obsidian glass stand counter with blazing neon edge rails & circuit traces
        for (let y = topY; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y === topY ? TP.hot : y === topY + 1 ? TP.n1 : y === topY + 2 ? TP.n2 : TP.void0;
          if (y > topY + 2) {
            const ray = ((x - 25) / (1.2 + (y - topY) * 0.12));
            const onV = Math.abs(ray - Math.round(ray / 5) * 5) < 0.28;
            const onH = y === topY + 6 || y === topY + 11 || y === n - 2;
            if (onV || onH) c = mix(TP.grid, TP.n1, 0.65);
            if ((x === 4 || x === n - 5) && y > topY + 3 && y < n - 3) c = TP.n2;
          }
          bg.d[y * n + x] = c;
        }
        // Floating hard-light neon arcade header frame & vector glyphs
        for (let x = 4; x < n - 4; x++) { put(bg, x, 2, TP.n1); put(bg, x, 9, TP.n1); }
        for (let y = 2; y <= 9; y++) { put(bg, 4, y, TP.n2); put(bg, n - 5, y, TP.n2); }
        for (let k = 0; k < 8; k++) {
          const gx = 8 + k * 4, m = K.hash(k, 7, seed);
          for (let r = 0; r < 4; r++) put(bg, gx, 4 + r, (k & 1) ? TP.n2 : TP.hot);
          put(bg, gx + 1, m < 0.5 ? 4 : 7, TP.n1); put(bg, gx + 2, 5, TP.n1); put(bg, gx + 2, 6, TP.n1);
        }
        addGlow(bg, 25, 6, 18, TP.n1, 0.22);
        addGlow(bg, 25, horY, 22, TP.n2, 0.24);
      } else if (legTheme && legTheme.kind === 'pop') {
        const PP = legTheme.PP;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (legTheme.bkK === 'Radial Rays') {
            const ang = Math.atan2(y - 26, x - 25);
            const seg = Math.floor(((ang + Math.PI) / TAU) * 14);
            c = (seg & 1) ? PP.bg2 : PP.bg1;
            if ((seg & 1) && ((x & 1) && (y & 1)) && Math.hypot(x - 25, y - 26) > 16) c = mix(PP.bg2, PP.acc, 0.35);
          } else if (legTheme.bkK === 'Ben-Day Dots') {
            const dot = (x % 3 === 0) && ((y + (x % 6 === 0 ? 0 : 1)) % 3 === 0);
            c = y < 22 ? (dot ? PP.acc : PP.bg1) : (dot ? PP.bg1 : PP.bg2);
          } else {
            const ch = (((x + y) >> 3) + ((x - y + 64) >> 3)) & 1;
            c = ch ? PP.bg1 : PP.bg2;
          }
          bg.d[y * n + x] = c;
        }
        // Bold comic stand & banner
        for (let y = topY; y < n; y++) for (let x = 2; x < n - 2; x++) {
          const bd = y === topY || y === topY + 2 || x === 2 || x === n - 3;
          const dot = ((x % 3 === 0) && (y % 3 === 0));
          bg.d[y * n + x] = bd ? PP.ink : y < topY + 3 ? PP.bg2 : dot ? mix(PP.acc, PP.ink, 0.3) : PP.acc;
        }
        // Comic header banner
        for (let y = 1; y < 10; y++) for (let x = 4; x < n - 4; x++) {
          const bd = y === 1 || y === 9 || x === 4 || x === n - 5;
          bg.d[y * n + x] = bd ? PP.ink : PP.bg2;
        }
        K.ell(bg, 12, 5, 4.5, 2.8, (x, y, nx, ny) => nx * nx + ny * ny > 0.7 ? PP.ink : PP.acc);
        for (let k = 0; k < 6; k++) {
          const x = 19 + k * 4, m = K.hash(k, 4, seed);
          for (let r = 0; r < 5; r++) put(bg, x, 3 + r, PP.ink);
          if (m < 0.34) { put(bg, x + 1, 3, PP.ink); put(bg, x + 2, 4, PP.ink); put(bg, x + 1, 5, PP.ink); put(bg, x + 2, 7, PP.ink); }
          else if (m < 0.67) { put(bg, x + 1, 3, PP.ink); put(bg, x + 2, 3, PP.ink); put(bg, x + 2, 4, PP.ink); put(bg, x + 2, 5, PP.ink); put(bg, x + 1, 7, PP.ink); put(bg, x + 2, 7, PP.ink); }
          else { put(bg, x + 1, 5, PP.ink); put(bg, x + 2, 3, PP.ink); put(bg, x + 2, 4, PP.ink); put(bg, x + 2, 5, PP.ink); put(bg, x + 2, 6, PP.ink); put(bg, x + 2, 7, PP.ink); }
        }
      } else if (legTheme && legTheme.kind === 'synth') {
        const SP = legTheme.SP, SM = SP.metal;
        // Orbital promenade deep space viewport + titanium bulkhead
        for (let y = 0; y < topY; y++) for (let x = 0; x < n; x++) {
          const v = y / topY;
          bg.d[y * n + x] = SP.bg[clamp(Math.floor(v * 2.5), 0, 2)];
        }
        // Crisp viewport stars
        for (let k = 0; k < 32; k++) {
          const sx0 = Math.floor(K.hash(k, 1, seed) * n), sy0 = Math.floor(K.hash(k, 2, seed) * (topY - 10)) + 9;
          put(bg, sx0, sy0, k % 4 === 0 ? SP.acc : hx('#eef6ff'));
        }
        // Orbital promenade vista variants
        if (legTheme.prmK === 'Planet Rise') {
          const px = 25 + ss * 9, py = 30;
          K.ell(bg, px, py, 14, 14, (x, y, nx, ny) => {
            const rr = Math.hypot(nx, ny);
            if (rr > 0.9) return SP.acc;
            const lit = nx * -ss * 0.6 - ny * 0.7;
            return lit > 0.35 ? mix(SP.bg[3], SP.acc, 0.55) : lit > -0.1 ? SP.bg[2] : SP.bg[0];
          });
          addGlow(bg, px - ss * 5, 19, 12, SP.acc, 0.32);
        } else if (legTheme.prmK === 'Ring Station') {
          // Sweeping orbital ring curving across viewport with tiny lit promenade windows
          for (let x = 2; x < n - 2; x++) {
            const ry = Math.round(25 - Math.sin((x / n) * Math.PI) * 9);
            put(bg, x, ry - 1, SM[3]); put(bg, x, ry, (x % 3 === 0) ? SP.glow : SM[1]); put(bg, x, ry + 1, SM[2]);
          }
          addGlow(bg, 25, 17, 14, SP.acc, 0.24);
        } else {
          // Docking Bay: sleek angled orbital promenade deck, distant lit shuttle & glowing station horizon
          for (let x = 0; x < n; x++) {
            const ry = Math.round(24 - Math.sin((x / n) * Math.PI) * 3);
            put(bg, x, ry, mix(SP.bg[3], SP.acc, 0.45));
            for (let y = ry + 1; y < topY; y++) put(bg, x, y, y === ry + 2 && (x % 5 === 0) ? SP.glow : SP.bg[1]);
          }
          // Sleek orbiting shuttle silhouette on open side
          const shx = 25 + ss * 12, shy = 15;
          for (let q = -4; q <= 4; q++) put(bg, shx + q, shy, SM[4]);
          for (let q = -2; q <= 2; q++) put(bg, shx + q, shy - 1, SP.acc);
          put(bg, shx - ss * 5, shy, SP.glow);
          addGlow(bg, shx - ss * 5, shy, 5, SP.glow, 0.45);
          for (let y = 9; y < topY; y++) {
            put(bg, 4, y, SM[2]); put(bg, 5, y, SM[1]); put(bg, n - 5, y, SM[2]); put(bg, n - 6, y, SM[1]);
            if (y % 4 === 0) { put(bg, 6, y, SP.acc); put(bg, n - 7, y, SP.acc); }
          }
        }
        // Overhead sleek futuristic titanium Synthbar fascia (y = 0..8)
        for (let y = 0; y < 9; y++) for (let x = 0; x < n; x++) {
          let c = y === 0 ? SM[1] : y === 1 ? SM[3] : y === 7 ? SP.acc : y === 8 ? SM[0] : SM[2];
          if (y >= 2 && y <= 6 && x >= 5 && x <= n - 6) c = (y === 2 || y === 6 || x === 5 || x === n - 6) ? SM[4] : SP.bg[0];
          bg.d[y * n + x] = c;
        }
        // Glowing futuristic citrus-atom emblem + neon waveform marquee inside fascia
        K.ell(bg, 11, 4, 2.5, 1.8, (x, y, nx, ny) => Math.hypot(nx, ny) < 0.45 ? hx('#ffffff') : SP.glow);
        for (let x = 16; x < n - 8; x++) {
          const wy = 4 + Math.round(Math.sin(x * 0.75 + seed) * 1.1);
          put(bg, x, wy, (x % 3 === 0) ? hx('#ffffff') : (x & 1) ? SP.acc : SP.glow);
        }
        addGlow(bg, 25, 5, 16, SP.glow, 0.28);
        // Brushed aerospace titanium synth-bar counter with glowing recessed plasma strip
        for (let y = topY; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y === topY ? SM[4] : y === topY + 1 ? SM[3] : y === topY + 2 ? SP.glow : y === topY + 3 ? SP.acc : y === topY + 4 ? SM[0] : (x % 10 === 0 ? SM[0] : SM[1]);
          if (y > topY + 6 && y < n - 3 && (x === 10 || x === n - 11)) c = SM[3];
          bg.d[y * n + x] = c;
        }
        addGlow(bg, 25 - ss * 4, topY, 16, SP.glow, 0.35);
      } else {
        // Standard settings: Garden, Beach, Street, Park, Twilight Porch
        K.bands(bg, 0, 22, sky);
        K.glow(bg, side < 0 ? 4 : n - 5, 2, 16, key, 3, 0.28);
        const backY = setK === 'Park' ? 18 : setK === 'Beach' ? 16 : 13;
        if (setK === 'Garden') {
          const HG = litRamp(pal('#16341e #22502a #347234 #4e9040 #78b058'), key, amb);
          for (let x = 0; x < n; x++) {
            const top = backY + Math.round(1.4 * Math.sin(x * 0.55 + seed) + 0.8 * Math.sin(x * 1.3));
            for (let y = top; y < topY + 2; y++) {
              const hsh = K.hash(x >> 1, y >> 1, seed), lit = y < top + 2;
              put(bg, x, y, lit ? HG[side * (x - 25) > 0 ? 4 : 3] : hsh < 0.25 ? HG[1] : hsh > 0.85 ? HG[3] : HG[2]);
            }
            put(bg, x, top - 1, HG[0]);
          }
          const FN = litRamp(pal('#6a6a78 #a8a8b4 #dcdcdc #f4f2ea #fffff8'), key, amb);
          for (let x = 1; x < n; x += 4) for (let y = 22; y < topY + 2; y++) { put(bg, x, y, y === 22 ? FN[1] : FN[3]); put(bg, x + 1, y, FN[2]); }
          for (let x = 0; x < n; x++) { put(bg, x, 25, FN[2]); put(bg, x, 26, FN[1]); }
          for (let x = 1; x < n; x += 4) put(bg, x, 21, FN[2]);
        } else if (setK === 'Beach') {
          // Ocean horizon + white foam + golden sand + distant beach umbrella
          const OC = litRamp(pal('#144a78 #1e6ca0 #3294c4 #68c0dc #b8eef6'), key, amb);
          const SD = litRamp(pal('#8c6a3a #bc9658 #e0be7c #f4dca0 #fff2cc'), key, amb);
          for (let y = backY; y < 25; y++) for (let x = 0; x < n; x++) {
            const wave = ((x + y * 3) % 11 === 0) && y > backY + 2;
            put(bg, x, y, y === 24 ? OC[4] : wave ? OC[3] : OC[clamp(Math.floor((y - backY) / 3), 0, 2)]);
          }
          for (let y = 25; y < topY + 2; y++) for (let x = 0; x < n; x++) put(bg, x, y, (x + y * 2) % 7 === 0 ? SD[3] : SD[2]);
          // Distant striped beach umbrella
          const ux = ss > 0 ? 11 : 39;
          line(bg, ux, 18, ux, 28, SD[0]);
          K.ell(bg, ux, 19, 6, 3.5, (x, y, nx, ny) => ny > 0.2 ? 0 : (Math.floor((x - ux + 6) / 3) & 1) ? hx('#e84a52') : hx('#fff4e4'));
        } else if (setK === 'Street') {
          const HS = litRamp(R.pick([pal('#3a5a6a #5a8496 #84aebc #b0d0d8 #e0f0f0'), pal('#6a5a3a #a8905a #d8c08a #f0dcae #fff4dc'), pal('#6a3a3a #a85a58 #d8867c #f0b0a0 #ffe0d4')]), key, amb);
          const wx = g.home ? 10 : R.int(8, 30);
          for (let y = backY - 3; y < topY + 2; y++) for (let x = 0; x < n; x++) put(bg, x, y, (y - backY) % 3 === 2 ? HS[1] : (y - backY) % 3 === 0 ? HS[3] : HS[2]);
          for (let x = 0; x < n; x++) put(bg, x, backY - 4, HS[0]);
          for (let y = backY + 1; y < backY + 13; y++) for (let x = wx; x < wx + 12; x++) {
            const fr = x === wx || x === wx + 11 || y === backY + 1 || x === wx + 6;
            put(bg, x, y, fr ? HS[4] : mix(hx('#2a3a5a'), sky[3], (x - wx + (y - backY)) % 7 < 2 ? 0.45 : 0.1));
          }
        } else if (setK === 'Twilight Porch') {
          // Deep dusk porch rail & warm window behind + glowing warm string bulbs
          const PR = pal('#1e1832 #2e2448 #423462 #5c4a80');
          for (let y = 14; y < topY + 2; y++) for (let x = 0; x < n; x++) put(bg, x, y, (y % 4 === 0) ? PR[0] : PR[1]);
          for (let x = 6; x < n - 6; x += 9) addGlow(bg, x, 11, 8, hx('#ffd270'), 0.4);
          for (let x = 6; x < n - 6; x += 9) put(bg, x, 11, hx('#fff6d0'));
        } else {
          const TR = litRamp(pal('#1a3a26 #285a32 #3c7a3a #5a9a44'), key, amb, 0.1, 0.35), GR = litRamp(pal('#2a5a2a #3e7a34 #5a9a40 #7cb452'), key, amb);
          for (let y = backY; y < topY + 2; y++) for (let x = 0; x < n; x++) put(bg, x, y, y < backY + 2 ? GR[1] : ((x + y * 2) >> 3) & 1 ? GR[2] : GR[3]);
          for (let x = -4; x < n + 6; x += R.int(7, 11)) { const r = R.range(4, 6.5); K.ell(bg, x, backY - 1, r, r * 0.95, (xx, yy, nx, ny) => ny > 0.6 ? 0 : K.cel(nx, ny, lightV, [TR[0], TR[1], TR[2], TR[3]])); }
        }
        // Pavement
        const PV = litRamp(pal('#4a4a56 #6e6c74 #8e8a88 #a8a29a #c4bcae'), key, amb);
        for (let y = 44; y < n; y++) for (let x = 0; x < n; x++) {
          const joint = (x + (y > 47 ? 6 : 0)) % 12 === 0 || y === 47;
          let c = joint ? PV[1] : PV[3];
          if (y < 47 && (side < 0 ? x > 6 : x < n - 6)) c = joint ? PV[0] : PV[1];
          put(bg, x, y, c);
        }
        for (let y = 20; y < 44; y++) for (let x = 0; x < n; x++) if (!bg.d[y * n + x]) bg.d[y * n + x] = (x + 4) % 12 === 0 ? PV[0] : PV[2];
        // Posts & front stand
        for (const px of [5, n - 7]) for (let y = 2; y < topY; y++) { put(bg, px, y, ST[side < 0 ? 3 : 1]); put(bg, px + 1, y, ST[side < 0 ? 1 : 3]); }
        for (let y = topY + 1; y < 45; y++) for (let x = 3; x < n - 3; x++) put(bg, x, y, (x - 3) % 7 === 6 ? ST[0] : x - 3 < 1 || x > n - 5 || y === 44 ? ST[1] : ST[2]);
        for (let x = 1; x < n - 1; x++) { put(bg, x, topY, ST[4]); put(bg, x, topY + 1, ST[3]); put(bg, x, topY + 2, ST[0]); }
        if (clothK !== 'None') {
          const CC = CLOTHS[clothK];
          for (let x = 2; x < n - 2; x++) {
            const hem = topY + 7 + (((x + 1) % 4) < 2 ? 1 : 0);
            for (let y = topY + 1; y < hem; y++) {
              const a = (x >> 1) & 1, b = ((y - topY) >> 1) & 1;
              let c = a && b ? CC : a || b ? mix(CC, hx('#f4e8dc'), 0.55) : hx('#f4e8dc');
              put(bg, x, y, mix(c, amb, (y === topY + 1 ? 0.25 : 0) + 0.14));
            }
          }
        }
        // Top header varies structurally by standStyle!
        if (standStyle === 'Striped Awning') {
          const awC = clothK === 'None' ? hx('#e85a4a') : CLOTHS[clothK];
          for (let x = 2; x < n - 2; x++) {
            const str = ((x >> 2) & 1) ? awC : hx('#fff4e4');
            const hem = 9 + Math.round(1.5 * Math.sin(((x % 4) / 4) * Math.PI));
            for (let y = 0; y < hem; y++) put(bg, x, y, y < 2 ? mix(str, amb, 0.2) : str);
            put(bg, x, hem, mix(str, ink, 0.45));
          }
        } else if (standStyle === 'Bunting Crate') {
          // Colorful triangular bunting flags across top wire
          line(bg, 4, 3, n - 5, 3, ink);
          const fCols = [hx('#e84c52'), hx('#f4c834'), hx('#3c88d8'), hx('#4aa868')];
          for (let k = 0; k < 6; k++) {
            const fx = 7 + k * 6, fc = fCols[k % 4];
            for (let r = 0; r < 5; r++) for (let q = -2 + (r >> 1); q <= 2 - (r >> 1); q++) put(bg, fx + q, 4 + r, fc);
          }
        } else {
          // Classic painted board or dark Chalkboard sign
          const isChalk = standStyle === 'Chalkboard';
          const SB = isChalk ? pal('#182422 #243632 #2e4440 #46605a #9a7448') : litRamp(pal('#4a3a2a #7e705c #bcae94 #dcd0b4 #ece2c8'), key, amb);
          for (let y = 0; y < 10; y++) for (let x = 3; x < n - 3; x++) {
            const fr = y === 0 || y === 9 || x === 3 || x === n - 4;
            put(bg, x, y, fr ? (isChalk ? SB[4] : y === 0 ? SB[4] : SB[1]) : SB[isChalk ? 1 : 3]);
          }
          const ls = g.home ? -1 : R.sign(), lx = ls < 0 ? 11 : n - 12;
          const paint = isChalk ? hx('#f4f2e8') : R.pick([hx('#d2343a'), hx('#2e5aa8'), hx('#2e8a4a')]);
          K.ell(bg, lx, 4.8, 5.0, 3.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? LEMON[1] : K.cel(nx, ny, [-0.5, -0.7, 0.5], [LEMON[2], LEMON[2], LEMON[3], LEMON[4]]));
          put(bg, lx - 5, 5, LEMON[1]); put(bg, lx + 5, 4, LEMON[1]);
          for (let q = 0; q < 4; q++) { put(bg, lx + 1 + q, q >> 1, hx('#3e8a3a')); put(bg, lx + 2 + q, 1 + (q >> 1), hx('#2e6a2e')); }
          const gx0 = ls < 0 ? 19 : 7;
          for (let k = 0; k < 6; k++) {
            const x = gx0 + k * 4, y = 2 + (K.hash(k, 1, seed) < 0.3 ? 1 : 0), m = K.hash(k, 2, seed);
            for (let r = 0; r < 5; r++) put(bg, x, y + r, paint);
            if (m < 0.33) { put(bg, x + 1, y, paint); put(bg, x + 2, y + 1, paint); put(bg, x + 1, y + 2, paint); put(bg, x + 2, y + 4, paint); }
            else if (m < 0.66) { put(bg, x + 1, y + 2, paint); put(bg, x + 2, y + 2, paint); put(bg, x + 2, y + 3, paint); put(bg, x + 2, y + 4, paint); }
            else { put(bg, x + 1, y + 4, paint); put(bg, x + 2, y + 4, paint); put(bg, x + 2, y + 3, paint); put(bg, x + 1, y, paint); }
          }
        }
      }

      // ---- Bowl of lemons on far side (or plasma dispenser tower in Zero-G Synthbar / energy cells in Lightcycle Citrus) ----
      const fg = K.layer(n), bowl = K.layer(n), bowlX = 25 - ss * 18;
      if (legTheme && legTheme.kind === 'synth') {
        const SP = legTheme.SP, SM = SP.metal;
        // Sleek pressurized plasma-citrus cryo-dispenser core tower
        for (let x = -4; x <= 4; x++) { put(bowl, bowlX + x, topY - 1, SM[3]); put(bowl, bowlX + x, topY - 2, SM[1]); }
        for (let y = topY - 13; y < topY - 2; y++) {
          put(bowl, bowlX - 3, y, SM[3]); put(bowl, bowlX + 3, y, SM[1]);
          for (let q = -2; q <= 2; q++) {
            const core = Math.abs(q) < 2 && y > topY - 11 && y < topY - 4;
            put(bowl, bowlX + q, y, core ? (Math.abs(q) === 0 ? SP.liq[4] : SP.glow) : SP.bg[1]);
          }
        }
        for (let x = -3; x <= 3; x++) { put(bowl, bowlX + x, topY - 13, SM[4]); put(bowl, bowlX + x, topY - 14, SP.acc); }
        addGlow(bg, bowlX, topY - 8, 9, SP.glow, 0.45);
      } else if (legTheme && legTheme.kind === 'tron') {
        const TP = legTheme.TP;
        // Angular glowing neon cradle holding hard-light citrus energy orbs
        for (const [ox, oy] of [[-2.5, -4], [2.2, -4], [0, -7]]) {
          K.ell(fg, bowlX + ox, topY + oy, 2.5, 2.3, (x, y, nx, ny) => {
            const rr = Math.hypot(nx, ny);
            return rr > 0.72 ? TP.n2 : rr < 0.38 ? TP.hot : TP.void1;
          });
        }
        for (let y = topY - 3; y < topY; y++) {
          const w = 6 - (y - (topY - 3));
          for (let x = -w; x < w; x++) put(bowl, bowlX + x, y, (y === topY - 3 || Math.abs(x) >= w - 1) ? TP.n1 : TP.void1);
        }
      } else {
        const BW = legTheme && legTheme.kind === 'pop' ? pal('#181838 #2848a8 #3c84e8 #88c4ff #ffffff')
          : litRamp(R.pick([pal('#1e3a6a #2e5aa0 #5a8ad0 #a8c8f0 #e8f4ff'), pal('#5a2a1a #9a4a2a #c87048 #e8a070 #ffd8b0'), pal('#3a4a3a #6a8a6a #9ab89a #c8e0c4 #f0fff0')]), key, amb);
        const lemons = [[-3.2, -3], [1.6, -3.4], [-0.8, -6], [3.6, -6.2]].slice(0, g.home ? 4 : R.int(3, 4));
        for (const [ox, oy] of lemons) {
          const cx = bowlX + ox, cy = topY + oy;
          K.ell(fg, cx, cy, 2.8, 2.1, (x, y, nx, ny) => K.cel(nx, ny, lightV, [LM[1], LM[2], LM[3], LM[4]]));
        }
        for (let y = topY - 3; y < topY; y++) {
          const w = 6 - (y - (topY - 3));
          for (let x = -w; x < w; x++) { const u = (x + 0.5) / w; put(bowl, bowlX + x, y, y === topY - 3 ? BW[4] : u * side > 0.3 ? BW[3] : u * side < -0.5 ? BW[1] : BW[2]); }
        }
      }
      const still = K.layer(n); still.d.set(bg.d);
      K.commit(still, fg, ink); K.commit(still, bowl, ink);

      // ---- Fast glass jug geometry & precomputed colors ----
      const JW = 6, JH = 19, jx = 25 - ss * 4, pvx = jx + ss * JW, pvy = topY;
      const wLUT = new Float32Array(24);
      for (let Y = 0; Y < 24; Y++) { const v = clamp(Y / JH, 0, 1); wLUT[Y] = v < 0.08 ? JW + 0.8 : JW + 0.9 * Math.sin(Math.PI * Math.min(1, v * 1.05)); }
      const GH = legTheme && legTheme.kind === 'tron' ? legTheme.TP.hot : legTheme && legTheme.kind === 'synth' ? hx('#f2fcff') : hx('#f4fcff');
      const GM = legTheme && legTheme.kind === 'tron' ? legTheme.TP.n1 : legTheme && legTheme.kind === 'synth' ? legTheme.SP.metal[3] : mix(hx('#a8ccda'), amb, 0.15);
      const GL = legTheme && legTheme.kind === 'tron' ? legTheme.TP.n2 : legTheme && legTheme.kind === 'pop' ? legTheme.PP.ink : legTheme && legTheme.kind === 'synth' ? legTheme.SP.metal[1] : mix(hx('#4e7890'), amb, 0.2);
      const GIN = legTheme && legTheme.kind === 'synth' ? hx('#264c72') : hx('#d6eef6');
      const HD_CX = -ss * (JW + 1.4), HD_CY = JH * 0.42;
      const clsFast = (X, Y) => {
        if (Y < 0 || Y > JH) return 0;
        const w = wLUT[Y | 0], ax = X < 0 ? -X : X;
        if (ax <= w) return Y > JH - 1.6 ? 4 : (ax > w - 1.1 || Y < 1) ? 1 : 2;
        if (Y < 3 && X * ss > 0 && X * ss < w + 2.6 - Y) return 5;
        if (X * ss < 0 && -X * ss > w - 0.6) {
          const dx = X - HD_CX, dy = Y - HD_CY, d2 = dx * dx + dy * dy;
          if (d2 > 4.84 && d2 < 18.49) return 3;
        }
        return 0;
      };
      let VOL = 0;
      for (let Y = 0; Y < JH; Y++) for (let X = -JW - 2; X <= JW + 2; X++) if (clsFast(X + 0.5, Y + 0.5) === 2 && Y > JH * 0.2) VOL++;
      const bxA = pvx - ss * (2 * JW + 7), bxB = pvx + ss * 15;
      const box = { x0: Math.max(0, Math.min(bxA, bxB)), x1: Math.min(n - 1, Math.max(bxA, bxB)), y0: Math.max(0, topY - JH - 3), y1: topY };
      const cellT = new Uint8Array(n * n), cellX = new Float32Array(n * n), cellY = new Float32Array(n * n), rows = new Int32Array(n);
      const R2 = (JH + JW + 4) * (JH + JW + 4);
      const ICE_W = hx('#ffffff'), ICE_E = mix(GM, LQ[3], 0.35), ICE_M = mix(hx('#f0faff'), LQ[4], 0.25);
      const SLICE_IN = hx('#fff4b8'), SLICE_CTR = hx('#fffdf0');

      const cupX = pvx + ss * 12, CUP_H = 8;
      const sleeve = R.pick([hx('#e85a5a'), hx('#4a8ae0'), hx('#f0c040'), hx('#5ab07a')]);
      const handC = R.pick([pal('#9a5a40 #d08c68 #f0b490'), pal('#6a3a26 #9a6040 #c08860'), pal('#b47458 #eab090 #ffd4b4')]);
      const BUG = legTheme && legTheme.kind === 'synth' ? pal('#18243a #4c6486 #48e2ff #ffffff')
        : legTheme && legTheme.kind === 'tron' ? pal('#081028 #1c3866 #36f0ff #ffffff')
          : R.pick(BUGS[bugK]);
      const land = [{ x: jx + ss * 2, y: 13 }, { x: bowlX, y: topY - 15 }, { x: cupX, y: topY - CUP_H - 2 }];
      const P0 = R.range(0, TAU), PER = 15;

      let callT = -99, callX = 25, callY = 18, pourTapT = -99, tapSeq = 0;
      const sparks = [], trail = [];
      const handL = K.layer(n), bugL = K.layer(n);

      return (t, dt) => {
        const holding = g.input.down && g.input.inside;
        const mx = clamp(g.input.x * n, 3, n - 4), my = clamp(g.input.y * n, 3, n - 4);
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = clamp(tp.x * n, 4, n - 5), ty = clamp(tp.y * n, 4, n - 5);
          callT = t; callX = tx; callY = ty;
          // Tap near pitcher or cup triggers immediate pour splash!
          if (Math.abs(tx - jx) < 12 && ty > 10 && ty < topY + 4) pourTapT = t;
          for (let k = 0; k < 8; k++) {
            const ang = (k / 8) * TAU + K.hash(k, tapSeq, seed);
            const spd = 4 + K.hash(k, 2, tapSeq) * 5;
            sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3, t0: t, c: (k & 1) ? LQ[4] : LQ[3] });
          }
          if (sparks.length > 36) sparks.splice(0, sparks.length - 36);
        }
        if (holding) {
          callT = t; callX = mx; callY = my;
          const tk = Math.floor(t * 12);
          if (K.hash(tk, Math.round(mx), seed) < 0.65) {
            sparks.push({ x: mx, y: my, vx: (K.hash(tk, 1, seed) - 0.5) * 4, vy: -3.5, t0: t, c: LQ[4] });
            if (sparks.length > 36) sparks.shift();
          }
        }

        d.set(still.d);

        // Pour cycle: automatic 11s cycle OR immediate pour when jug tapped
        const pourAge = t - pourTapT;
        const cyc = (pourAge >= 0 && pourAge < 5.5) ? (2.5 + pourAge * 1.1) : (((t + 2.5 + seed * 0.3) % 11 + 11) % 11);
        const tilt = 0.6 * ease((cyc - 2.6) / 1) * (1 - ease((cyc - 6.4) / 1));
        const fill = ease((cyc - 3.7) / 2.6);
        const slideIn = (pourAge >= 0 && pourAge < 5.5) ? 0 : (1 - ease(cyc / 1.4));
        const slideOut = (pourAge >= 0 && pourAge < 5.5) ? 0 : ease((cyc - 8.4) / 1.4);
        const cupOff = ss * n * 0.55 * (slideIn + slideOut), cx = Math.round(cupX + cupOff);

        // Lightcycle Citrus animated horizon ribbons & grid pulse / Zero-G Synthbar orbital FX
        const tronMode = legTheme && legTheme.kind === 'tron';
        const synthMode = legTheme && legTheme.kind === 'synth';
        if (tronMode) {
          const TP = legTheme.TP;
          // Streaking distant lightcycle ribbons racing along the cyber horizon
          const lx1 = Math.floor(frac(t * 0.42 + seed * 0.1) * (n + 14)) - 7;
          const lx2 = Math.floor((1 - frac(t * 0.34 + 0.5)) * (n + 14)) - 7;
          for (let q = 0; q < 8; q++) {
            put(g, lx1 - q, 22, q === 0 ? TP.hot : TP.n1);
            put(g, lx2 + q, 24, q === 0 ? TP.hot : TP.n2);
          }
          // Scrolling neon pulse bar across perspective floor
          const py = 24 + Math.floor(frac(t * 0.85) * 8);
          for (let x = 0; x < n; x++) d[py * n + x] = addPk(d[py * n + x], TP.n1, 0.32);
          if (legTheme.ribK === 'Circuit Arcs') {
            for (let k = 0; k < 3; k++) {
              const cx2 = 8 + k * 17, cy2 = topY + 6 + (k & 1) * 4;
              if (Math.sin(t * 5 + k * 2) > 0.1) { put(g, cx2, cy2, TP.hot); addGlow(g, cx2, cy2, 3, TP.n2, 0.45); }
            }
          }
        } else if (synthMode) {
          const SP = legTheme.SP;
          // Pulsing plasma core on dispenser tower + mag-lev emitter rings under carafe & cup
          const pul = 0.28 + 0.16 * Math.sin(t * 4.5);
          addGlow(g, bowlX, topY - 8, 8, SP.glow, pul);
          for (let q = -5; q <= 5; q++) put(g, jx + q, topY, Math.abs(q) < 2 ? hx('#ffffff') : SP.acc);
          for (let q = -3; q <= 3; q++) put(g, cx + q, topY, Math.abs(q) < 2 ? hx('#ffffff') : SP.glow);
          if (legTheme.grvK === 'Mag-Lev Pour') {
            // Twin glowing vertical magnetic containment rails flanking the carafe & cup!
            for (let y = topY - 17; y < topY; y++) {
              if ((y + Math.floor(t * 10)) % 3 !== 0) {
                d[y * n + clamp(jx - 7, 1, n - 2)] = addPk(d[y * n + clamp(jx - 7, 1, n - 2)], SP.acc, 0.55);
                d[y * n + clamp(jx + 7, 1, n - 2)] = addPk(d[y * n + clamp(jx + 7, 1, n - 2)], SP.acc, 0.55);
              }
            }
          }
          if (legTheme.grvK === 'Floating Orbs') {
            // Chunky glowing zero-G levitating plasma-citrus spheres orbiting the bar!
            for (let k = 0; k < 6; k++) {
              const ph = frac(t * (0.26 + k * 0.05) + K.hash(k, 8, seed));
              const ox = Math.round(jx + Math.sin(t * 2.1 + k * 1.9) * 14), oy = Math.round(topY - 5 - ph * 17);
              put(g, ox, oy, hx('#ffffff')); put(g, ox + 1, oy, SP.glow); put(g, ox, oy + 1, SP.acc); put(g, ox + 1, oy + 1, SP.glow);
            }
          }
          if (legTheme.grvK === 'Cryo Mist') {
            for (let k = 0; k < 7; k++) {
              const mx2 = Math.round(bowlX + Math.sin(t * 1.8 + k * 1.3) * 5), my2 = Math.round(topY - 2 - frac(t * 0.4 + k * 0.17) * 8);
              if (mx2 >= 0 && mx2 < n && my2 >= 10 && my2 < topY) d[my2 * n + mx2] = addPk(d[my2 * n + mx2], SP.acc, 0.42);
            }
          }
        }

        // ---- Jug evaluation (tight fast loop) ----
        const cs = Math.cos(tilt * ss), sn = Math.sin(tilt * ss);
        rows.fill(0);
        for (let y = box.y0; y <= box.y1; y++) {
          const dy = y + 0.5 - pvy, dy2 = dy * dy, row = y * n;
          for (let x = box.x0; x <= box.x1; x++) {
            const dx = x + 0.5 - pvx, i = row + x;
            if (dx * dx + dy2 > R2) { cellT[i] = 0; continue; }
            const X = ss * JW + dx * cs + dy * sn, Y = JH - dx * sn + dy * cs;
            const k = clsFast(X, Y);
            cellT[i] = k; cellX[i] = X; cellY[i] = Y;
            if (k === 2) rows[y]++;
          }
        }
        let acc = 0, level = n;
        const vol = VOL * (1 - 0.12 * fill * (1 - ease((cyc - 7) / 3)));
        for (let y = box.y1; y >= box.y0; y--) { acc += rows[y]; if (acc >= vol) { level = y; break; } }

        // Counter shadow under jug
        if (!tronMode && !synthMode) {
          for (let q = -JW; q <= JW; q++) { const x = Math.round(jx + q - side * 2); if (x >= 0 && x < n) d[topY * n + x] = mix(d[topY * n + x], SHD, 0.35); }
        }

        let tipX = -1, tipY = -1;
        for (let y = box.y0; y <= box.y1; y++) {
          const row = y * n;
          for (let x = box.x0; x <= box.x1; x++) {
            const i = row + x, k = cellT[i];
            if (!k) continue;
            const X = cellX[i], Y = cellY[i], w = wLUT[clamp(Y | 0, 0, 23)], u = X / w, us = u * side;
            let col;
            if (k === 2) {
              if (y >= level) {
                if (tronMode) {
                  // Glowing plasma-grid citrus with neon vector slice rings
                  const ox1 = X + 2, oy1 = Y - 9, r1 = ox1 * ox1 + oy1 * oy1;
                  const ox2 = X - 2, oy2 = Y - 14, r2 = ox2 * ox2 + oy2 * oy2;
                  if (y === level) col = legTheme.TP.hot;
                  else if ((r1 > 4.2 && r1 < 7.8) || (r2 > 4.2 && r2 < 7.8)) col = legTheme.TP.n2;
                  else if (r1 < 1.1 || r2 < 1.1) col = legTheme.TP.hot;
                  else col = (y & 1) ? LQ[3] : LQ[2];
                } else {
                  col = y === level ? LQ[4] : us > 0.68 ? LQ[3] : us < -0.55 ? LQ[1] : LQ[2];
                  if (synthMode && (y % 3 === 0)) col = mix(col, LQ[4], 0.25);
                  if (y > level) {
                    // Two crisp citrus wheel slices with segments
                    const ox1 = X + 2, oy1 = Y - 9, r1 = ox1 * ox1 + oy1 * oy1;
                    const ox2 = X - 2, oy2 = Y - 14, r2 = ox2 * ox2 + oy2 * oy2;
                    if (r1 < 7.8) col = r1 > 5.0 ? (synthMode ? legTheme.SP.acc : (oy1 > 1.2 ? RIND2 : LM[3])) : (r1 < 0.9 || Math.abs(ox1) < 0.45 || Math.abs(oy1) < 0.45) ? SLICE_CTR : (synthMode ? LQ[4] : SLICE_IN);
                    else if (r2 < 7.8) col = r2 > 5.0 ? (synthMode ? legTheme.SP.acc : (oy2 > 1.2 ? RIND2 : LM[3])) : (r2 < 0.9 || Math.abs(ox2) < 0.45 || Math.abs(oy2) < 0.45) ? SLICE_CTR : (synthMode ? LQ[4] : SLICE_IN);
                  }
                }
              } else {
                col = tronMode ? mix(d[i], legTheme.TP.void1, 0.55) : mix(d[i], GIN, 0.45);
              }
              if (!tronMode && y < level && us > 0.45 && us < 0.68 && Y > 1.5) col = mix(col, ICE_W, 0.55);
            } else if (k === 3) {
              const dx = X - HD_CX, dy = Y - HD_CY, d2 = dx * dx + dy * dy;
              col = d2 > 10.9 ? GL : (us > 0 && d2 < 8.4 ? GH : GM);
            } else if (k === 4) col = synthMode ? legTheme.SP.metal[3] : Y > JH - 0.6 ? GL : us > 0 ? GH : GM;
            else if (k === 5) col = Y < 1.2 ? GH : GM;
            else col = (synthMode && Y < 2.2) ? legTheme.SP.acc : Y < 1 ? GH : us > 0 ? GM : GL;
            d[i] = col;
            if (k === 5 && Y < 1.5) { if (tipX < 0 || (x - tipX) * ss > 0) { tipX = x; tipY = y; } }
          }
        }

        // Floating ice cubes + fizzy rising bubbles inside jug
        const ice = [];
        {
          const yr = level + 1;
          let a = -1, b = -1;
          if (yr <= box.y1) for (let x = box.x0; x <= box.x1; x++) if (cellT[yr * n + x] === 2) { if (a < 0) a = x; b = x; }
          if (a >= 0 && b - a > 6) for (const f of [0.42, 0.78]) {
            const ix = Math.round(a + (b - a) * f - 1 + Math.sin(t * 0.9 + f * 9) * 0.6);
            const iy = level + (Math.sin(t * 1.1 + f * 5) > 0.6 ? 1 : 0);
            ice.push([ix, iy]);
            for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
              const ii = (iy + r) * n + ix + q; if (cellT[ii] !== 2) continue;
              d[ii] = tronMode ? (q === 0 || r === 0 || q === 2 || r === 2 ? legTheme.TP.hot : legTheme.TP.void1) : (q + r === 0 ? ICE_W : q === 2 || r === 2 ? ICE_E : ICE_M);
            }
          }
          // Fizzy bubbles rising when poured or Blueberry Fizz
          const fizzN = (adeK === 'Blueberry Fizz' || pourAge < 3 || synthMode) ? 6 : 3;
          for (let k = 0; k < fizzN; k++) {
            const ph = frac(t * (0.9 + k * 0.15) + K.hash(k, 4, seed));
            const by = Math.round(box.y1 - 2 - ph * Math.max(2, box.y1 - level - 2));
            const bx2 = Math.round(jx + Math.sin(k * 2.1 + t * 3) * 3.5);
            if (by > level && cellT[by * n + bx2] === 2) d[by * n + bx2] = ICE_W;
          }
        }

        // Pour ribbon stream
        const cupTop = topY - CUP_H;
        if (tilt > 0.45 && tipX >= 0 && Math.abs(cx - cupX) < 2) {
          const sxp = tipX + ss;
          const endY = topY - 1 - Math.round(fill * (CUP_H - 2));
          for (let y = tipY + 1; y < endY; y++) {
            const hi = ((y - Math.floor(t * 18)) % 3 + 3) % 3 === 0;
            put(g, sxp, y, tronMode ? (hi ? legTheme.TP.hot : legTheme.TP.n1) : (hi ? LQ[4] : LQ[3]));
            put(g, sxp - ss, y, tronMode ? legTheme.TP.n2 : LQ[2]);
          }
        }

        // ---- Cup & striped straw ----
        const strawC = tronMode ? legTheme.TP.n2 : synthMode ? legTheme.SP.acc : legTheme && legTheme.kind === 'pop' ? legTheme.PP.acc : (clothK === 'None' ? hx('#e04a5a') : CLOTHS[clothK]);
        for (let y = cupTop - 4; y < topY - 2; y++) {
          const sxp = cx - ss + Math.round((y - cupTop) * -0.25 * ss);
          put(g, sxp, y, ((y >> 1) & 1) ? strawC : hx('#fff4ec'));
        }
        if (!tronMode && !synthMode) for (let q = -3; q <= 3; q++) { const x = cx + q - side * 2; if (x >= 0 && x < n) d[topY * n + x] = mix(d[topY * n + x], SHD, 0.35); }
        const fy = topY - 1 - fill * (CUP_H - 1.5);
        for (let y = cupTop; y < topY; y++) {
          const v = (y - cupTop) / CUP_H, w = 3.6 - v * 1.1;
          const x0c = Math.round(cx - w), x1c = Math.round(cx + w);
          for (let x = x0c; x < x1c; x++) {
            if (x < 0 || x >= n) continue;
            const i = y * n + x, edge = x === x0c || x === x1c - 1 || y === topY - 1;
            const us = ((x + 0.5 - cx) / w) * side;
            let col = y > fy ? (Math.round(y) === Math.ceil(fy) ? LQ[4] : us > 0.3 ? LQ[3] : LQ[2]) : (tronMode ? mix(d[i], legTheme.TP.void1, 0.5) : mix(d[i], GIN, 0.4));
            if (edge) col = y === topY - 1 ? GL : (tronMode ? legTheme.TP.n1 : mix(col, us > 0 ? GM : GL, 0.8));
            else if (!tronMode && us > 0.35 && us < 0.65 && y > cupTop + 1 && y < topY - 1) col = mix(col, ICE_W, 0.55);
            if (y === cupTop) col = edge ? GL : GH;
            d[i] = col;
          }
        }

        // ---- Customer hand taking the cup ----
        const handOn = (pourAge < 0 || pourAge >= 5.5) && (cyc < 1.9 || cyc > 7.8);
        if (handOn) {
          const reach = cyc < 1.9 ? (1 - ease((cyc - 1.3) / 0.6)) : ease((cyc - 7.8) / 0.6);
          const hxp = Math.round(cx + ss * (3 + (1 - reach) * 22)), hyp = topY - 5;
          const hCol = tronMode ? [legTheme.TP.void1, legTheme.TP.n1, legTheme.TP.hot] : synthMode ? [legTheme.SP.metal[1], legTheme.SP.metal[3], legTheme.SP.metal[4]] : handC;
          const slv = tronMode ? legTheme.TP.void1 : synthMode ? legTheme.SP.metal[2] : sleeve;
          for (let x = hxp + ss * 2; x >= 0 && x < n; x += ss) {
            const arm = Math.abs(x - hxp) < 6;
            for (let y = hyp; y < hyp + (arm ? 2 : 3); y++) put(handL, x, y + (arm ? 1 : 0), arm ? (y === hyp ? hCol[2] : hCol[1]) : (y === hyp ? mix(slv, key, 0.25) : slv));
          }
          for (let q = -1; q < 2; q++) for (let r = 0; r < 4; r++) put(handL, hxp + ss * q, hyp + r, r === 0 ? hCol[2] : q === -1 ? hCol[0] : hCol[1]);
          put(handL, hxp - ss * 2, hyp + 1, hCol[1]); put(handL, hxp - ss * 2, hyp + 2, hCol[1]); put(handL, hxp - ss, hyp - 1, hCol[2]);
          commitRows(g, handL, ink, hyp - 2, hyp + 4);
        }

        // ---- Visitor: Butterfly, Bumblebee, Wasp, Sparrow, Hummingbird, Tron Light-Drone, or Orbital Micro-Drone ----
        const ph = ((t + seed) % PER + PER) % PER, li = Math.floor((t + seed) / PER) % land.length, L0 = land[(li + land.length) % land.length];
        let bx = 25 + 16 * Math.sin(t * 0.43 + P0) + 4 * Math.sin(t * 1.3), by = 16 + 7 * Math.sin(t * 0.71 + P0 * 2) + 2 * Math.cos(t * 1.9);
        if (bugK === 'Wasp' || bugK === 'Hummingbird') { bx += 2 * Math.sin(t * 5.3); by += 1.5 * Math.cos(t * 4.1); }
        const wl = ease((ph - 8) / 1.5) * (1 - ease((ph - 12.5) / 1.2));
        bx += (L0.x - bx) * wl; by += (L0.y - by) * wl;
        const wc = holding ? 0.92 : ease((t - callT) / 0.8) * (1 - ease((t - callT - 3.8) / 1.4));
        if (wc > 0) { bx += (callX - bx) * wc; by += (callY - by) * wc; }
        const still2 = Math.max(wl, wc), X0 = Math.round(bx), Y0 = Math.round(by);
        const dir = (wc > 0.2 ? (callX >= bx ? 1 : -1) : (Math.cos(t * 0.43 + P0) > 0 ? 1 : -1));

        if (tronMode) {
          // Tron Light-Drone leaving a glowing hard-light ribbon trail!
          const TP = legTheme.TP;
          trail.push([X0, Y0]);
          if (trail.length > 10) trail.shift();
          for (let k = 1; k < trail.length; k++) {
            line(g, trail[k - 1][0], trail[k - 1][1], trail[k][0], trail[k][1], k > 6 ? TP.hot : k > 3 ? TP.n1 : TP.n2);
          }
          addGlow(g, X0, Y0, 5, TP.n1, 0.55);
          put(g, X0, Y0, TP.hot); put(g, X0 - 1, Y0, TP.n1); put(g, X0 + 1, Y0, TP.n1); put(g, X0, Y0 - 1, TP.n2); put(g, X0, Y0 + 1, TP.n2);
        } else if (synthMode) {
          // Gleaming chrome-and-neon Orbital Service Micro-Drone with twin thruster glow
          const SP = legTheme.SP, SM = SP.metal;
          addGlow(g, X0, Y0, 6, SP.acc, 0.42);
          for (let q = -2; q <= 2; q++) put(bugL, X0 + q, Y0, Math.abs(q) === 2 ? SP.acc : SM[4]);
          put(bugL, X0 - 1, Y0 - 1, SM[3]); put(bugL, X0, Y0 - 1, hx('#ffffff')); put(bugL, X0 + 1, Y0 - 1, SM[2]);
          put(bugL, X0, Y0 + 1, SP.glow);
          commitRows(g, bugL, ink, Y0 - 2, Y0 + 2);
          if (Math.sin(t * 14) > -0.3) put(g, X0, Y0 + 2, SP.liq[4]);
        } else if (bugK === 'Butterfly') {
          const fr = still2 > 0.8 && !holding ? (Math.sin(t * 1.3) > 0.92 ? 1 : 0) : [0, 0, 1, 2, 1][Math.floor(t * 12) % 5];
          K.blit(g, FLY[fr], X0 - 3, Y0 - 3, { k: BUG[0], b: mix(BUG[0], ink, 0.5), w: BUG[2], W: BUG[3], h: BUG[1] });
          put(g, X0 - 1, Y0 - 4, BUG[0]); put(g, X0 + 1, Y0 - 4, BUG[0]);
        } else if (bugK === 'Sparrow') {
          const fl = still2 < 0.7 && (Math.floor(t * 10) & 1);
          for (let q = -2; q <= 2; q++) for (let r = 0; r <= 2; r++) put(bugL, X0 + q * dir, Y0 + r, r === 0 ? BUG[2] : r === 2 ? BUG[3] : BUG[1]);
          put(bugL, X0 + 2 * dir, Y0 - 1, BUG[2]); put(bugL, X0 + 3 * dir, Y0, hx('#f4a824')); // beak
          put(bugL, X0 - 3 * dir, Y0 - 1, BUG[0]); // tail
          if (fl) { put(bugL, X0, Y0 - 2, BUG[1]); put(bugL, X0 - dir, Y0 - 2, BUG[2]); }
          commitRows(g, bugL, ink, Y0 - 3, Y0 + 3);
        } else if (bugK === 'Hummingbird') {
          const wup = (Math.floor(t * 18) & 1);
          for (let q = -2; q <= 1; q++) put(bugL, X0 + q * dir, Y0, BUG[2]), put(bugL, X0 + q * dir, Y0 + 1, BUG[1]);
          put(bugL, X0 + 2 * dir, Y0, BUG[3]); put(bugL, X0 + 3 * dir, Y0, ink); put(bugL, X0 + 4 * dir, Y0, ink); // long needle beak
          put(bugL, X0 - 3 * dir, Y0 + 1, BUG[0]);
          put(bugL, X0 - dir, Y0 - 1 - wup, hx('#d8f8ff')); put(bugL, X0, Y0 - 2 + wup, hx('#9ce8f0'));
          commitRows(g, bugL, ink, Y0 - 3, Y0 + 2);
        } else {
          // Bumblebee or Wasp
          const body = [[2, 0, BUG[1]], [2, 1, BUG[1]], [1, 0, BUG[0]], [1, 1, BUG[1]], [0, 0, BUG[3]], [0, 1, BUG[2]], [-1, 0, BUG[0]], [-1, 1, BUG[0]], [-2, 0, BUG[3]], [-2, 1, BUG[2]], [-3, 0, BUG[0]]];
          for (const [q, r, c] of body) put(bugL, X0 + q * dir, Y0 + r, c);
          const up = (Math.floor(t * 14) & 1) && still2 < 0.8;
          for (const [q, r] of up ? [[1, -1], [0, -1], [0, -2], [-1, -2]] : [[0, -1], [-1, -1], [-2, -1]]) put(bugL, X0 + q * dir, Y0 + r, hx('#eef6ff'));
          commitRows(g, bugL, ink, Y0 - 3, Y0 + 3);
        }

        // Legendary overlays: Lightcycle Citrus neon shockwave / Pop Art stars
        if (tronMode && (holding || t - callT < 2.2)) {
          const TP = legTheme.TP, cx2 = Math.round(callX), cy2 = Math.round(callY);
          const rr = Math.round(2 + Math.min(8, (t - callT) * 8));
          for (let q = -rr; q <= rr; q++) {
            const ry = rr - Math.abs(q);
            put(g, cx2 + q, cy2 - ry, TP.n2); put(g, cx2 + q, cy2 + ry, TP.n1);
          }
          addGlow(g, cx2, cy2, 6, TP.n1, 0.45);
        }
        if (legTheme && legTheme.kind === 'pop') {
          for (let k = 0; k < 3; k++) {
            const sx2 = Math.round(8 + k * 17 + Math.sin(t * 2 + k) * 2), sy2 = Math.round(14 + (k & 1) * 6);
            if (Math.sin(t * 4 + k * 2) > 0) {
              put(g, sx2, sy2, legTheme.PP.bg2); put(g, sx2 - 1, sy2, legTheme.PP.acc); put(g, sx2 + 1, sy2, legTheme.PP.acc); put(g, sx2, sy2 - 1, legTheme.PP.acc); put(g, sx2, sy2 + 1, legTheme.PP.acc);
            }
          }
        }

        // Interactive splash & fizz droplets
        for (let k = sparks.length - 1; k >= 0; k--) {
          const sp = sparks[k], a = t - sp.t0;
          if (a > 1.2) { sparks.splice(k, 1); continue; }
          const sx2 = Math.round(sp.x + sp.vx * a), sy2 = Math.round(sp.y + sp.vy * a + a * a * 9);
          put(g, sx2, sy2, sp.c);
        }
        // Sparkle wink on ice
        const sp = Math.floor(t / 1.7), spp = t / 1.7 - sp;
        if (spp < 0.4 && tilt < 0.1 && ice.length) {
          const [wx, wy] = ice[Math.floor(K.hash(sp, 1, seed) * ice.length)];
          put(g, wx, wy, ICE_W);
          if (spp > 0.1 && spp < 0.3) { put(g, wx - 1, wy, hx('#fffbe0')); put(g, wx, wy - 1, hx('#fffbe0')); }
        }
        // Sub-legendary Rare Find overlays for Lemonade Stand
        if (!legTheme && rf.tier === 1) {
          // Rare · Golden Lemon gleaming on the counter with sunlit star-glints
          const gx = ss > 0 ? 7 : n - 8, gy = topY - 2;
          const g0 = hx('#b87c10'), g1 = hx('#f4c428'), g2 = hx('#fff494'), wh = hx('#ffffff');
          put(g, gx - 2, gy, g1); put(g, gx + 2, gy, g0);
          rect(g, gx - 1, gy - 1, 3, 3, g1); put(g, gx - 1, gy - 1, g2); put(g, gx, gy - 1, wh); put(g, gx + 1, gy + 1, g0);
          put(g, gx, gy - 2, hx('#428a38')); put(g, gx + 1, gy - 2, hx('#68b44c')); // tiny leaf
          const fsp = Math.floor(t * 6) % 2;
          const sx0 = gx + (fsp ? -3 : 3), sy0 = gy - 2;
          put(g, sx0, sy0, wh); put(g, sx0, sy0 - 1, g2); put(g, sx0 + (fsp ? -1 : 1), sy0, g2);
        } else if (!legTheme && rf.tier === 2) {
          // Secret · Tiny Tree Frog perched on the counter edge, puffing its throat & hopping gently!
          const fx = ss > 0 ? 7 : n - 8, hop = Math.sin(t * 3.1) > 0.72 ? -2 : 0, fy = topY - 1 + hop;
          const f0 = hx('#245e2e'), f1 = hx('#429a42'), f2 = hx('#86cc5e'), fBelly = hx('#f2e48c');
          rect(g, fx - 2, fy - 1, 5, 2, f1); put(g, fx - 2, fy, f0); put(g, fx + 2, fy, f0);
          put(g, fx - 1, fy - 1, f2); put(g, fx + 1, fy - 1, f2);
          // Bulging golden frog eyes & puffing throat sac
          put(g, fx - 1, fy - 2, hx('#ffd848')); put(g, fx + 1, fy - 2, hx('#ffd848'));
          if (Math.sin(t * 2.3) < 0.85) { put(g, fx - 1, fy - 2, hx('#ffd848')); put(g, fx + 1, fy - 2, hx('#ffd848')); }
          if (Math.sin(t * 4.5) > 0.1) { put(g, fx, fy, fBelly); put(g, fx, fy + 1, fBelly); }
          put(g, fx - 2, fy + 1, f0); put(g, fx + 2, fy + 1, f0);
        }
      };
    },
  });

  // =========================================================================================================
  // 3. FOOD TRUCK
  // =========================================================================================================
  const TRUCKS = {
    Teal: pal('#0e2a32 #1a4a54 #2a6e74 #4a9690 #86c4b4'),
    Red: pal('#3a0e16 #6a1a24 #9e2a30 #c84a44 #ec8a74'),
    Silver: pal('#2c3040 #52586c #868ea2 #bcc4d4 #edf0f8'),
    Yellow: pal('#4a3008 #86580e #c48a1e #e8b43c #fade80'),
    Mint: pal('#183a34 #2a5e52 #48887a #74b0a0 #b4dcc8'),
    Coral: pal('#481622 #822836 #be4852 #e67c7c #f8bcb0'),
  };
  const DUSKS = {
    Sunset: { sky: pal('#1c1e48 #2c2a5c #4a3a72 #7a4a7c #b85e74 #e8865e #ffb066'), amb: hx('#3a3468'), city: hx('#262044') },
    'Blue Hour': { sky: pal('#0e1232 #141a42 #1c2654 #283466 #3a4878 #586694 #8a8eb0'), amb: hx('#28305c'), city: hx('#161b38') },
    'Rainy Night': { sky: pal('#0a0e22 #101630 #162040 #202c52 #2c3c66 #3e527c #5a6e94'), amb: hx('#1e284c'), city: hx('#10162c'), rain: true },
    'Starry Night': { sky: pal('#080a1e #0e1230 #161c46 #20285e #2e3674 #42488c #605ea0'), amb: hx('#1e204c'), city: hx('#121432'), stars: true },
    'Rose Dawn': { sky: pal('#221c44 #3e2c60 #6e447c #a66292 #d688a0 #f4b4a8 #ffe0c4'), amb: hx('#443468'), city: hx('#2c224a') },
  };
  const FOODS = {
    Burgers: pal('#2a120a #5a2a14 #8a4422 #b8683a #e0a070'),
    Tacos: pal('#5a380c #a46e18 #e0a42e #f8d264 #fff4b8'),
    Ramen: pal('#4a201a #8a3428 #c6543c #f4e8d0 #ffffff'),
    Pancakes: pal('#5a3410 #a8702c #d8a04a #f4cc78 #fff0c0'),
    Pizza: pal('#5a2610 #a84220 #df7a32 #f8c456 #fff2b8'),
  };
  const KIT = pal('#4a2414 #8a4a20 #c47a30 #eaa648 #ffd27a #fff4d4');

  add({
    name: 'Food Truck', countTraits: ["Cuisine","Roof","Queue","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the grill to toss food high with sizzling sparks, tap the roof lights to flash them, or hold and drag to waft steam and stoke the flames.',
    recipe: 'A close-up street food truck with its side hatch propped open on a glowing kitchen, serving burgers, tacos, ramen, pancakes or pizza under sunset, rainy or starry skies. Tap the grill to toss food high, tap the lights to pulse them, or hold and drag to bend the steam.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Food Truck', ['Cyber Noodle', 'Molten Foundry', 'Cosmic Diner']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const truckK = choose(g, R, 'Teal', [['Teal', 26], ['Red', 22], ['Silver', 18], ['Yellow', 14], ['Mint', 12], ['Coral', 8]]);
      const foodK = choose(g, R, 'Burgers', [['Burgers', 32], ['Tacos', 22], ['Ramen', 20], ['Pancakes', 16], ['Pizza', 10]]);
      const skyK = choose(g, R, 'Sunset', [['Sunset', 30], ['Blue Hour', 22], ['Rainy Night', 20], ['Starry Night', 18], ['Rose Dawn', 10]]);
      const roofK = choose(g, R, 'String Lights', [['String Lights', 40], ['Paper Lanterns', 25], ['Neon Sign', 20], ['Roof Awning', 15]]);
      const qChoice = choose(g, R, 'Three', [['Three', 38], ['Two', 30], ['One', 18], ['With Dog', 14]]);
      const qn = qChoice === 'One' ? 1 : qChoice === 'Two' ? 2 : qChoice === 'With Dog' ? 2 : 3;
      const hasDog = qChoice === 'With Dog';
      const cs = g.home ? -1 : R.sign();
      const seed = R.int(1, 999);

      let legTheme = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) { // Cyber Noodle
          const neonK = wpick(LR, [['Cyan Magenta', 45], ['Amber Blue', 30], ['Crimson Violet', 25]]);
          const drvK = wpick(LR, [['Hover Pod', 45], ['Mag-Rail', 30], ['Stealth', 25]]);
          const wthK = wpick(LR, [['Neon Rain', 45], ['Holo Fog', 30], ['Sky Traffic', 25]]);
          T(g, 'Neon', neonK); T(g, 'Chassis', drvK); T(g, 'Atmosphere', wthK); T(g, 'Grill', foodK);
          const NP = {
            'Cyan Magenta': { n1: hx('#38e8ff'), n2: hx('#ff48a8'), sky: pal('#070918 #0c1028 #141a3e #202658 #32286a #4c2e78 #743484'), hull: pal('#0c1020 #182038 #283454 #445882 #7e98c4') },
            'Amber Blue': { n1: hx('#ffb838'), n2: hx('#3ca8ff'), sky: pal('#080b1c #0e1430 #162248 #223462 #324a7c #486496 #6884b4'), hull: pal('#101422 #20283c #36425c #56688a #8aa0c2') },
            'Crimson Violet': { n1: hx('#ff4868'), n2: hx('#c468ff'), sky: pal('#0c081a #160e2e #241646 #382060 #522a78 #74368c #9e4898'), hull: pal('#140e22 #261a3a #3e2a58 #604480 #9476b4') },
          }[neonK];
          legTheme = { kind: 'cyber', neonK, drvK, wthK, NP };
        } else if (leg.id === 1) { // Molten Foundry (Metal: Molten Foundry Metal)
          const alK = wpick(LR, [['Gunmetal Forge', 42], ['Damascus Steel', 32], ['Blued Titanium', 26]]);
          const crK = wpick(LR, [['Molten Magma', 44], ['White-Hot Plasma', 30], ['Cobalt Furnace', 26]]);
          const fnK = wpick(LR, [['Crucible Sparks', 40], ['Smelter Stacks', 35], ['Chain Hoists', 25]]);
          T(g, 'Alloy', alK); T(g, 'Core', crK); T(g, 'Foundry', fnK); T(g, 'Grill', foodK);
          const AP = {
            'Gunmetal Forge': pal('#0e111a #202636 #3c465c #7c8ca8 #dce8f8'),
            'Damascus Steel': pal('#12131e #282c3e #4c546e #94a0bc #eef4ff'),
            'Blued Titanium': pal('#0d1224 #1e2a4c #385080 #7c98cc #e6f0ff'),
          }[alK];
          const CP = {
            'Molten Magma': {
              sky: pal('#0b0712 #180c1c #2e1222 #521a22 #882c1c #cc581e #ff9a38'),
              seam: hx('#ff5818'), glow: hx('#ffa828'), hot: hx('#fff8d0'),
              kit: pal('#3a100c #7e2412 #c84c18 #f68c24 #ffd458 #fffbe0'),
            },
            'White-Hot Plasma': {
              sky: pal('#0d0814 #1a1024 #321830 #5c2834 #964c2e #da8c3a #ffd870'),
              seam: hx('#ff8c24'), glow: hx('#ffd848'), hot: hx('#ffffff'),
              kit: pal('#441a0a #8c3c12 #d6761c #ffba38 #ffea88 #ffffff'),
            },
            'Cobalt Furnace': {
              sky: pal('#070b18 #0e162e #16264c #203c72 #2e5c9e #4a90cc #8cd8ff'),
              seam: hx('#28a8ff'), glow: hx('#66e4ff'), hot: hx('#f4ffff'),
              kit: pal('#102042 #1e427c #3278bc #64beec #b8f2ff #f8ffff'),
            },
          }[crK];
          legTheme = { kind: 'foundry', alK, crK, fnK, AP, CP };
        } else { // Cosmic Diner
          const nebK = wpick(LR, [['Amethyst Gold', 40], ['Aurora Cyan', 35], ['Supernova', 25]]);
          const hulK = wpick(LR, [['Chrome Retro', 40], ['Solar Gold', 35], ['Starlight Teal', 25]]);
          const grvK = wpick(LR, [['Zero-G Float', 40], ['Ringed Planet', 35], ['Meteors', 25]]);
          T(g, 'Nebula', nebK); T(g, 'Cruiser', hulK); T(g, 'Phenomenon', grvK); T(g, 'Special', foodK);
          const CP = {
            'Amethyst Gold': { sky: pal('#09081c #141034 #261852 #462472 #7a3a8a #c46888 #f4b878'), glow: hx('#ffca74'), moon: pal('#221e3a #3a345c #5a5284 #8880b2') },
            'Aurora Cyan': { sky: pal('#060c1e #0c1836 #142c54 #1e4876 #2e709c #52a4c2 #9ce2ea'), glow: hx('#78f0ff'), moon: pal('#16243a #263e5c #3e6084 #6e92b4') },
            Supernova: { sky: pal('#120816 #260e24 #461834 #762842 #b2484a #e87e54 #ffd07c'), glow: hx('#ffae60'), moon: pal('#2c1824 #4a2a3a #744456 #a67282') },
          }[nebK];
          const CH = {
            'Chrome Retro': pal('#282e46 #525c7c #8c98b8 #c8d2e8 #f4f8ff'),
            'Solar Gold': pal('#4a2c0c #8e5816 #d4962c #f8ce66 #fff6c4'),
            'Starlight Teal': pal('#10303c #1e5a68 #3894a0 #74d0d4 #ccf8f4'),
          }[hulK];
          legTheme = { kind: 'cosmic', nebK, hulK, grvK, CP, CH };
        }
      } else {
        T(g, 'Truck', truckK); T(g, 'Cuisine', foodK); T(g, 'Sky', skyK); T(g, 'Roof', roofK); T(g, 'Queue', qChoice);
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Food Truck', 'Neon Star Sign', 'Rooftop Cat');
      if (!leg) T(g, 'Rare Find', rf.label);

      const D = DUSKS[skyK];
      const amb = legTheme ? (legTheme.kind === 'cyber' ? hx('#1c1842') : legTheme.kind === 'foundry' ? hx('#1a1426') : hx('#221a46')) : D.amb;
      const key = legTheme ? (legTheme.kind === 'cyber' ? legTheme.NP.n1 : legTheme.kind === 'foundry' ? legTheme.CP.glow : legTheme.CP.glow) : hx('#ffc070');
      const ink = legTheme ? (legTheme.kind === 'foundry' ? hx('#090812') : hx('#0c0a18')) : hx('#120c1c');
      const TB = legTheme
        ? (legTheme.kind === 'cyber' ? legTheme.NP.hull : legTheme.kind === 'foundry' ? legTheme.AP : legTheme.CH)
        : TRUCKS[truckK].map((c, i) => mix(c, amb, 0.36 - i * 0.04));
      const F = FOODS[foodK];
      const retro = truckK === 'Silver' || (legTheme && (legTheme.kind === 'cosmic' || legTheme.kind === 'foundry'));

      const roofY = g.home ? 9 : R.int(8, 11), wx0 = g.home ? 14 : R.int(13, 15), wx1 = g.home ? 41 : R.int(39, 42);
      const wy0 = roofY + 7, ledgeY = wy0 + 17, flapY = roofY + 4;
      const groundY = 45, cabX = 12;
      const bg = K.layer(n);

      // ---- Precompute static sky, backdrop, pavement, truck body, hatch, ledge ----
      const skyPal = legTheme ? (legTheme.kind === 'cyber' ? legTheme.NP.sky : legTheme.kind === 'foundry' ? legTheme.CP.sky : legTheme.CP.sky) : D.sky;
      K.bands(bg, 0, 34, skyPal);

      if (legTheme && legTheme.kind === 'cosmic') {
        // Swirling nebula haze + twinkling starfield + optional ringed planet + cratered moon floor
        for (let y = 0; y < groundY; y++) for (let x = 0; x < n; x++) {
          const band = Math.sin(x * 0.14 + y * 0.18 + seed) + Math.cos(x * 0.09 - y * 0.12);
          if (band > 0.75) bg.d[y * n + x] = mix(bg.d[y * n + x], legTheme.CP.glow, 0.22);
          else if (y >= 34) bg.d[y * n + x] = legTheme.CP.sky[2];
        }
        for (let k = 0; k < 28; k++) {
          const sx = Math.floor(K.hash(k, 1, seed) * n), sy = Math.floor(K.hash(k, 2, seed) * 26);
          put(bg, sx, sy, k % 3 === 0 ? hx('#fff8dc') : hx('#b8d4ff'));
        }
        if (legTheme.grvK === 'Ringed Planet') {
          K.ell(bg, 8, 9, 5.5, 5.5, (x, y, nx, ny) => ny < -0.2 ? legTheme.CP.sky[5] : legTheme.CP.sky[3]);
          for (let q = -9; q <= 9; q++) put(bg, 8 + q, 9 + Math.round(q * 0.28), legTheme.CP.glow);
        }
        // Cratered moon ground
        const MN = legTheme.CP.moon;
        for (let y = groundY; y < n; y++) for (let x = 0; x < n; x++) {
          const cr = (x + y * 2) % 11 === 0;
          let c = y === groundY ? MN[3] : cr ? MN[0] : MN[1];
          const w = 1 - Math.pow((x - (wx0 + wx1) / 2) / 18, 2);
          if (w > 0) c = mix(c, key, w * 0.35);
          put(bg, x, y, c);
        }
      } else if (legTheme && legTheme.kind === 'foundry') {
        // Industrial volcanic foundry hall: smelter chimneys, chain hoists, or crucible arches + grated iron deck!
        const FP = legTheme.CP, AP = legTheme.AP;
        for (let y = 34; y < groundY; y++) for (let x = 0; x < n; x++) put(bg, x, y, FP.sky[3]);
        if (legTheme.fnK === 'Smelter Stacks') {
          for (const [sx0, sw, sh] of [[2, 5, 22], [11, 4, 16], [43, 5, 24]]) {
            for (let y = groundY - sh; y < groundY; y++) for (let x = sx0; x < sx0 + sw; x++) {
              put(bg, x, y, x === sx0 ? AP[2] : AP[0]);
            }
            for (let x = sx0; x < sx0 + sw; x++) put(bg, x, groundY - sh, FP.glow);
            addGlow(bg, sx0 + sw * 0.5, groundY - sh, 8, FP.seam, 0.42);
          }
        } else if (legTheme.fnK === 'Chain Hoists') {
          for (const chx of [5, 10, 44]) {
            for (let y = 0; y < 22; y++) put(bg, chx, y, (y & 1) ? AP[3] : AP[1]);
          }
          // Glowing molten crucible cauldron suspended on left hoist
          for (let y = 10; y < 16; y++) for (let x = 2; x < 9; x++) {
            put(bg, x, y, y === 10 ? FP.hot : y === 11 ? FP.glow : (x === 2 || x === 8) ? AP[3] : AP[0]);
          }
          addGlow(bg, 5, 11, 9, FP.seam, 0.48);
        } else {
          // Crucible Sparks: heavy silhouetted foundry steel girders & molten furnace glow
          for (let x = 0; x < n; x++) {
            const gY = 4 + Math.abs(((x % 12) - 6));
            put(bg, x, gY, AP[1]); put(bg, x, gY + 1, AP[0]);
          }
          addGlow(bg, 8, 22, 14, FP.seam, 0.36);
          addGlow(bg, 45, 22, 12, FP.seam, 0.32);
        }
        // Heavy grated iron foundry floor glowing orange/cobalt beneath the furnace truck
        for (let y = groundY; y < n; y++) for (let x = 0; x < n; x++) {
          const grate = (x % 3 === 0) && ((y & 1) === 0);
          const v = (x + 0.5 - (wx0 + wx1) / 2) / 20, w = Math.max(0, 1 - v * v);
          let c = y === groundY ? AP[3] : grate ? mix(AP[0], FP.seam, w * 0.72) : AP[1];
          if (w > 0) c = mix(c, FP.glow, w * (y === groundY ? 0.55 : 0.35));
          put(bg, x, y, c);
        }
      } else {
        // City skyline behind cab & over roof
        const cityC = legTheme && legTheme.kind === 'cyber' ? hx('#0d1228') : D.city;
        for (let x = 0; x < n; x++) {
          const bh = 8 + Math.floor(K.hash(x >> 2, 3, seed) * 11) + (((x >> 2) & 1) ? 0 : 4);
          for (let y = 34 - bh; y < groundY; y++) put(bg, x, y, cityC);
          if (K.hash(x >> 2, 5, seed) < 0.35) put(bg, x, 34 - bh - 1, cityC);
        }
        // Lit city windows
        const winC = legTheme && legTheme.kind === 'cyber' ? legTheme.NP.n2 : mix(cityC, key, 0.65);
        for (let k = 0; k < 18; k++) {
          const x = R.int(0, n - 1), y = R.int(18, 31);
          if (K.hash(x, y, seed) < 0.72) put(bg, x, y, (legTheme && legTheme.kind === 'cyber' && (k & 1)) ? legTheme.NP.n1 : winC);
        }
        if (!legTheme && D.stars) {
          for (let k = 0; k < 14; k++) put(bg, Math.floor(K.hash(k, 8, seed) * n), Math.floor(K.hash(k, 9, seed) * 14), hx('#f4f2ff'));
        }
        // Pavement with warm hatch pool (and glossy reflections in Rainy / Cyber)
        for (let y = groundY; y < n; y++) for (let x = 0; x < n; x++) {
          const v = (x + 0.5 - (wx0 + wx1) / 2) / ((wx1 - wx0) * 0.75), w = 1 - v * v;
          let c = y === groundY ? mix(amb, hx('#5a5070'), 0.55) : (x + (y & 1) * 4) % 9 === 0 ? mix(amb, hx('#140c20'), 0.45) : mix(amb, hx('#443c5e'), 0.3);
          if (w > 0) c = mix(c, key, (w > 0.5 ? 0.36 : 0.2) * (y > groundY ? 1 : 0.65));
          if (legTheme && legTheme.kind === 'cyber') {
            if (x % 5 === 0) c = mix(c, legTheme.NP.n2, 0.24);
            if (w > 0.2) c = mix(c, legTheme.NP.n1, 0.25);
          } else if (!legTheme && D.rain && w > 0.1 && (x & 1)) {
            c = mix(c, key, 0.22);
          }
          put(bg, x, y, c);
        }
      }

      // ---- Truck hull (with Molten Foundry armor plates & incandescent magma seams!) ----
      const hoverOff = (legTheme && legTheme.kind === 'cyber') ? -2 : 0;
      const bodyBot = groundY - 2 + hoverOff;
      const isFoundry = legTheme && legTheme.kind === 'foundry';
      // Truck box + cab
      for (let y = roofY; y < bodyBot; y++) for (let x = cabX; x < n; x++) {
        if (y === roofY && x < cabX + (retro ? 4 : 2) || y === roofY + 1 && x < cabX + (retro ? 2 : 1)) continue;
        let c = y === roofY ? TB[3] : y === roofY + 1 ? TB[4] : y > bodyBot - 3 ? TB[0] : TB[2];
        if (isFoundry) {
          // Razor-sharp brushed gunmetal / Damascus / Blued Titanium specular plates!
          const plateSeam = (y % 6 === 0) || ((x - cabX) % 9 === 0);
          if (legTheme.alK === 'Damascus Steel') {
            const wav = Math.sin(x * 0.45 + Math.sin(y * 0.6) * 2.2);
            c = wav > 0.45 ? TB[3] : wav < -0.45 ? TB[1] : TB[2];
          } else if (legTheme.alK === 'Blued Titanium') {
            const sheen = ((x + y * 2) % 13);
            c = y === roofY ? TB[3] : y === roofY + 1 ? TB[4] : sheen === 0 ? TB[4] : sheen === 1 ? TB[3] : y > bodyBot - 3 ? TB[0] : TB[2];
          } else {
            c = y === roofY + 1 ? TB[4] : (y % 6 === 1) ? TB[3] : y > bodyBot - 3 ? TB[0] : TB[2];
          }
          if (plateSeam) c = TB[0];
          if ((x - cabX) % 9 === 1 && y % 6 === 2) c = TB[4]; // crisp specular rivet glint
        } else if (retro && y % 5 === 0) c = TB[3]; // riveted silver seams
        if (x === cabX) c = TB[1];
        put(bg, x, y, c);
      }
      // Stripe low on box (or blazing molten magma armor fissure in Molten Foundry!)
      if (isFoundry) {
        const FP = legTheme.CP;
        for (let x = cabX + 1; x < n; x++) {
          const jg = Math.round(Math.sin(x * 0.45 + seed) * 1.4);
          const sy = bodyBot - 6 + jg;
          put(bg, x, sy - 1, FP.seam);
          put(bg, x, sy, (x % 3 === 0) ? FP.hot : FP.glow);
          put(bg, x, sy + 1, FP.seam);
        }
        // Diagonal incandescent magma cracks splitting upper left armor corner & lower right flank
        for (let k = 0; k < 7; k++) {
          put(bg, cabX + 1 + k, roofY + 3 + Math.round(k * 0.6), (k & 1) ? FP.hot : FP.glow);
          put(bg, cabX + 1 + k, roofY + 4 + Math.round(k * 0.6), FP.seam);
          put(bg, wx1 + 2 + (k >> 1), bodyBot - 11 + k, (k & 1) ? FP.hot : FP.seam);
        }
        addGlow(bg, 26, bodyBot - 5, 12, FP.seam, 0.35);
      } else {
        const stripe = legTheme && legTheme.kind === 'cyber' ? legTheme.NP.n2 : legTheme && legTheme.kind === 'cosmic' ? legTheme.CP.glow : R.pick([hx('#f0e6d0'), hx('#ffcc4a'), hx('#e85a4a')]);
        for (let x = cabX + 1; x < n; x++) {
          put(bg, x, bodyBot - 6, mix(stripe, amb, 0.25));
          put(bg, x, bodyBot - 5, mix(stripe, amb, 0.38));
        }
      }
      // Cab front
      for (let y = roofY + 9; y < bodyBot; y++) for (let x = 0; x < cabX; x++) {
        const slope = roofY + 9 + Math.max(0, 4 - x) * 2;
        if (y < slope) continue;
        let c = y > bodyBot - 3 ? TB[0] : y === slope ? TB[4] : x === cabX - 1 ? TB[1] : TB[2];
        if (isFoundry && (y === bodyBot - 6 || (x === 6 && y > roofY + 18))) c = (x & 1) ? legTheme.CP.hot : legTheme.CP.seam;
        put(bg, x, y, c);
      }
      for (let y = roofY + 11; y < roofY + 17; y++) for (let x = 3; x < cabX - 2; x++) {
        if (y < roofY + 11 + Math.max(0, 5 - x)) continue;
        put(bg, x, y, isFoundry ? mix(legTheme.CP.glow, TB[0], (x + y) % 4 === 0 ? 0.2 : 0.62) : mix(skyPal[4 + ((x + y) % 5 === 0 ? 1 : 0)], amb, 0.4));
      }
      // Headlight glint on cab front
      put(bg, 1, bodyBot - 5, hx('#fff4c4')); put(bg, 2, bodyBot - 5, key);
      // Cosmic bubble dome on roof!
      if (legTheme && legTheme.kind === 'cosmic') {
        K.ell(bg, 27, roofY, 9, 4.8, (x, y, nx, ny) => ny > 0 ? 0 : Math.hypot(nx, ny) > 0.8 ? TB[4] : mix(skyPal[4], hx('#d8f4ff'), 0.45));
      }

      // Roof vent pipe (twin roaring foundry exhaust stacks in Molten Foundry!)
      const ventX = g.home ? n - 9 : R.int(n - 12, n - 6);
      if (isFoundry) {
        for (const fx of [cabX + 2, ventX]) {
          for (let y = roofY - 5; y < roofY; y++) { put(bg, fx, y, TB[4]); put(bg, fx + 1, y, TB[1]); }
          put(bg, fx, roofY - 6, legTheme.CP.hot); put(bg, fx + 1, roofY - 6, legTheme.CP.glow);
          addGlow(bg, fx, roofY - 6, 5, legTheme.CP.seam, 0.48);
        }
      } else {
        for (let y = roofY - 4; y < roofY; y++) { put(bg, ventX, y, mix(hx('#8a8aa0'), amb, 0.3)); put(bg, ventX + 1, y, mix(hx('#5a5a72'), amb, 0.3)); }
        for (let q = -1; q < 3; q++) put(bg, ventX + q, roofY - 5, mix(hx('#9a9ab0'), amb, 0.25));
      }

      // ---- Kitchen interior hatch ----
      const lampX = Math.round((wx0 + wx1) / 2 + (g.home ? 0 : R.int(-2, 2)));
      const K_INT = legTheme && legTheme.kind === 'cyber' ? pal('#181432 #2c2056 #463280 #7856b8 #b8f4ff #f4ffff') : isFoundry ? legTheme.CP.kit : KIT;
      for (let y = wy0; y < ledgeY; y++) for (let x = wx0; x < wx1; x++) {
        const tile = y > wy0 + 5 && ((x - wx0) % 5 === 0 || (y - wy0) % 4 === 0);
        put(bg, x, y, tile ? mix(K_INT[2], K_INT[3], 0.4) : K_INT[3]);
      }
      K.glow(bg, lampX, wy0 + 3, 13, K_INT[5], 4, 0.55);
      // Steel splashback behind grill
      for (let y = ledgeY - 7; y < ledgeY - 2; y++) for (let x = wx0 + 1; x < wx1 - 1; x++) {
        put(bg, x, y, y === ledgeY - 7 ? mix(hx('#c8c0cc'), K_INT[4], 0.35) : (x - wx0) % 7 === 0 ? mix(hx('#5a5468'), K_INT[1], 0.3) : mix(hx('#8a8498'), K_INT[2], 0.35));
      }
      for (let y = wy0; y < ledgeY; y++) { put(bg, wx0, y, K_INT[0]); put(bg, wx1 - 1, y, K_INT[0]); }
      const shY = wy0 + 5;
      for (let x = wx0 + 1; x < wx1 - 1; x++) { put(bg, x, shY, K_INT[0]); put(bg, x, shY - 1, K_INT[1]); }
      for (let x = wx0 + 2; x < wx1 - 3; x += R.int(2, 4)) {
        const c = R.pick([hx('#c84a3a'), hx('#e8c050'), hx('#5a9a5a'), hx('#e8e0d0')]);
        const h = R.int(2, 3);
        for (let r = 0; r < h; r++) { put(bg, x, shY - 2 - r, mix(c, K_INT[3], 0.25)); put(bg, x + 1, shY - 2 - r, mix(c, K_INT[1], 0.3)); }
      }
      for (let y = wy0; y < wy0 + 2; y++) for (let x = wx0 + 1; x < wx1 - 1; x++) {
        put(bg, x, y, y === wy0 + 1 ? (Math.abs(x - lampX) < 6 ? K_INT[5] : mix(hx('#9a9aa8'), K_INT[3], 0.4)) : mix(hx('#6a6a7a'), K_INT[2], 0.3));
      }

      // ---- Propped hatch flap or striped roof awning ----
      for (let y = flapY; y < wy0; y++) for (let x = wx0 - 2; x < wx1 + 2; x++) {
        const v = (y - flapY) / (wy0 - flapY);
        const col = (!legTheme && roofK === 'Roof Awning') ? (((x >> 1) & 1) ? hx('#d83a44') : hx('#f6ece0')) : TB[2];
        put(bg, x, y, y === flapY ? (isFoundry ? TB[4] : TB[3]) : isFoundry && (x % 5 === 0) ? legTheme.CP.glow : mix(col, K_INT[3], 0.15 + v * 0.5));
      }
      for (const sxp of [wx0 - 1, wx1]) for (let y = flapY + 1; y < wy0 + 2; y++) put(bg, sxp + (y > wy0 - 2 ? (sxp < wx0 ? 1 : -1) : 0), y, mix(hx('#b0b0c0'), K_INT[3], 0.3));

      // Menu board & ledge
      const mx0 = wx1 + 2, mx1 = n - 1, my0 = wy0 - 1, my1 = ledgeY - 1;
      for (let y = my0; y < my1; y++) for (let x = mx0; x < mx1; x++) {
        const fr = x === mx0 || x === mx1 - 1 || y === my0 || y === my1 - 1;
        put(bg, x, y, fr ? (isFoundry ? TB[4] : hx('#6a4a32')) : mix(hx('#1e2a26'), K_INT[2], 0.06));
      }
      for (let r = 0; r < Math.floor((my1 - my0 - 3) / 3); r++) {
        const y = my0 + 2 + r * 3, len = R.int(2, Math.max(2, mx1 - mx0 - 4)), cc = r === 0 ? hx('#f0c050') : hx('#d8dcd0');
        for (let x = mx0 + 2; x < mx0 + 2 + len; x++) if (K.hash(x, y, seed) > 0.2) put(bg, x, y, mix(cc, hx('#1e2a26'), 0.15));
      }
      for (let x = wx0 - 2; x < wx1 + 2; x++) { put(bg, x, ledgeY, isFoundry ? TB[4] : mix(K_INT[4], hx('#d8d0d8'), 0.35)); put(bg, x, ledgeY + 1, isFoundry ? legTheme.CP.seam : mix(hx('#9a96a8'), K_INT[3], 0.3)); put(bg, x, ledgeY + 2, mix(TB[0], ink, 0.3)); }
      for (const [bx, bc] of [[wx0 - 2, hx('#d8302a')], [wx0, hx('#f0c020')]]) for (let r = 1; r < 6; r++) {
        put(bg, bx, ledgeY - r, r === 5 ? mix(bc, ink, 0.3) : mix(bc, K_INT[4], 0.2));
        if (r < 4) put(bg, bx + 1, ledgeY - r, mix(bc, ink, 0.25));
      }

      // Wheels (Cyber/Cosmic hover thrusters, or armored foundry wheels with glowing molten brake-hubs!)
      const wheels = [[5, groundY - 2], [g.home ? 32 : R.int(28, 36), groundY - 2]];
      if (legTheme && (legTheme.kind === 'cyber' || legTheme.kind === 'cosmic')) {
        const thCol = legTheme.kind === 'cyber' ? legTheme.NP.n1 : legTheme.CP.glow;
        for (const [cx, cy] of wheels) {
          for (let q = -4; q <= 4; q++) { put(bg, cx + q, cy - 2, TB[1]); put(bg, cx + q, cy - 1, thCol); }
          addGlow(bg, cx, cy + 1, 7, thCol, 0.55);
        }
      } else {
        for (const [cx, cy] of wheels) {
          for (let y = cy - 6; y < cy; y++) for (let x = cx - 6; x <= cx + 6; x++) if (Math.hypot(x - cx, y + 0.5 - cy) < 6.1) put(bg, x, y, mix(TB[0], ink, 0.5));
          K.ell(bg, cx + 0.5, cy, 4.5, 4.5, (x, y, nx, ny) => {
            const rr = Math.hypot(nx, ny);
            if (isFoundry) return rr < 0.32 ? legTheme.CP.hot : rr < 0.52 ? legTheme.CP.seam : rr < 0.7 ? TB[3] : TB[0];
            return rr < 0.45 ? (ny < -0.1 ? hx('#a8a4b8') : hx('#6a667e')) : rr < 0.55 ? hx('#3a3648') : hx('#1a1624');
          });
          if (isFoundry) addGlow(bg, cx, cy, 5, legTheme.CP.seam, 0.45);
        }
      }

      // ---- Rooftop lights / Neon sign / Foundry Furnace Marquee ----
      const bulbs = [];
      if (legTheme && legTheme.kind === 'cyber') {
        // Towering holographic rooftop neon sign
        const sx0 = 15, sx1 = 37;
        for (let y = 1; y < roofY - 1; y++) for (let x = sx0; x < sx1; x++) {
          const bd = y === 1 || y === roofY - 2 || x === sx0 || x === sx1 - 1;
          put(bg, x, y, bd ? legTheme.NP.n2 : hx('#12142c'));
        }
        for (let k = 0; k < 5; k++) {
          const gx = sx0 + 3 + k * 4;
          bulbs.push({ x: gx, y: 4, c: (k & 1) ? legTheme.NP.n2 : legTheme.NP.n1, ph: k * 1.1 });
        }
        addGlow(bg, 26, 4, 15, legTheme.NP.n2, 0.35);
      } else if (isFoundry) {
        // Forged iron furnace marquee sign with incandescent magma core vents
        const FP = legTheme.CP, sx0 = 16, sx1 = 39;
        for (let y = roofY - 4; y < roofY; y++) for (let x = sx0; x < sx1; x++) {
          const top = y === roofY - 4, bd = top || y === roofY - 1 || x === sx0 || x === sx1 - 1;
          put(bg, x, y, top ? TB[3] : bd ? TB[2] : TB[0]);
        }
        for (let k = 0; k < 5; k++) {
          const gx = sx0 + 3 + k * 4;
          bulbs.push({ x: gx, y: roofY - 3, c: (k & 1) ? FP.glow : FP.seam, ph: k * 1.2 });
        }
        addGlow(bg, 27, roofY - 3, 14, FP.seam, 0.45);
      } else if (!legTheme && roofK === 'Neon Sign') {
        const nCol = R.pick([hx('#ff5a7a'), hx('#48d8ff'), hx('#ffbe42')]);
        for (let x = 16; x < 38; x++) { put(bg, x, roofY - 4, nCol); put(bg, x, roofY - 1, nCol); }
        for (let x = 18; x < 36; x += 4) bulbs.push({ x, y: roofY - 3, c: nCol, ph: x * 0.5 });
        addGlow(bg, 27, roofY - 3, 12, nCol, 0.36);
      } else {
        const strings = [[[-1, 2], [wx0 - 2, flapY]], [[wx1 + 1, flapY], [n, g.home ? 3 : R.int(1, 6)]]];
        const warm = g.home || R.bool(0.6);
        const BC = (legTheme && legTheme.kind === 'cosmic') ? [legTheme.CP.glow, hx('#88e8ff'), hx('#ff94d4')]
          : warm ? [hx('#ffd27a'), hx('#ffe6a8'), hx('#ffc060')] : [hx('#ff7a6a'), hx('#ffd060'), hx('#7ad0ff'), hx('#a0e4a0'), hx('#ffb0e0')];
        for (const [[ax, ay], [bx2, by2]] of strings) {
          const len = bx2 - ax, sag = 3 + len * 0.08;
          for (let x = ax; x <= bx2; x++) { const v = (x - ax) / len, y = Math.round(ay + (by2 - ay) * v + sag * 4 * v * (1 - v)); put(bg, x, y, mix(hx('#1c1630'), amb, 0.2)); }
          for (let x = ax + 2; x < bx2 - 1; x += 4) { const v = (x - ax) / len, y = Math.round(ay + (by2 - ay) * v + sag * 4 * v * (1 - v)); bulbs.push({ x, y: y + 1, c: BC[bulbs.length % BC.length], ph: K.hash(x, y, seed) * TAU, lantern: roofK === 'Paper Lanterns' }); }
        }
        for (const b of bulbs) K.glow(bg, b.x + 0.5, b.y + 1, 3.2, b.c, 2, 0.35);
      }

      // ---- Queue people (and optional waiting dog) ----
      const qx = [g.home ? 21 : R.int(17, 23), g.home ? 30 : R.int(27, 32), g.home ? 40 : R.int(37, 43)];
      const people = [];
      for (let k = 0; k < qn; k++) {
        const h = g.home ? [1, 0, 2][k] : R.int(0, 2);
        const coat = R.pick([hx('#7a2a34'), hx('#2a4a8a'), hx('#3a6a4a'), hx('#8a6a2a'), hx('#5a3a7a')]);
        const hr = R.pick([pal('#140c10 #24161a #3a2622'), pal('#2a160c #4a2a16 #6e4424'), pal('#3a2a14 #6a5228 #9a7a40'), pal('#1a1a22 #2e2e38 #4a4a56')]);
        people.push({ hair: hr.map(c => mix(c, amb, 0.2)), beanie: R.pick([hx('#d84a4a'), hx('#e8b040'), hx('#4a8ad8')]), coat: [mix(coat, ink, 0.7), mix(coat, amb, 0.45), mix(coat, amb, 0.15)], x: qx[k] + (qn === 1 ? 4 : 0), y: ledgeY + 4 + h, hat: g.home ? [1, 0, 2][k] : R.int(0, 3), ph: R.range(0, TAU), wide: R.range(5.4, 6.4), hopT: -9 });
      }
      people.sort((a, b) => a.y - b.y);

      // ---- Cook & Grill items ----
      const grY = ledgeY - 2;
      const cook = {
        x: lampX + (g.home ? 0 : R.int(-1, 1)),
        skin: R.pick([pal('#5a3020 #8a5236 #b47a52 #d49a6c'), pal('#7a4630 #b07052 #d4946c #eab088'), pal('#3a1e12 #643620 #8a5232 #a86c44')]),
        hair: R.pick([hx('#2a1a14'), hx('#4a2e1a'), hx('#6a5a4a'), hx('#1a1418')]),
        cap: R.pick([hx('#d8302a'), hx('#2a3a6a'), hx('#2a2a3a')]),
        hat: g.home || R.bool(0.5),
        apron: g.home ? hx('#b8303a') : R.pick([hx('#b8303a'), hx('#2a4a8a'), hx('#2e6a4a'), hx('#6a4a2a')]),
      };
      const items = [-1, 1].map(sg => ({ x: clamp(cook.x + sg * 9, wx0 + 5, wx1 - 6), sg, flipT: -9, high: 0 }));
      const steam = [], sparks = [];
      let nextFlip = 1.4, fk = 0, bulbWaveT = -9, tapSeq = 0;

      const triggerFlip = (t, whichIdx, boost = 0) => {
        const it = items[whichIdx];
        it.flipT = t; it.high = boost;
        for (let q = 0; q < (boost ? 6 : 4); q++) steam.push({ x: it.x + q * 2 - 4, y: grY - 3, t0: t + q * 0.08, s: K.hash(fk + tapSeq, q, seed) });
        if (boost) {
          for (let q = 0; q < 12; q++) {
            const ang = -Math.PI * 0.1 - K.hash(q, tapSeq, seed) * Math.PI * 0.8;
            const spd = 6 + K.hash(q, 5, tapSeq) * 6;
            sparks.push({ x: it.x, y: grY - 2, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd * 1.2, t0: t, c: (q & 1) ? hx('#fff8cc') : key });
          }
          if (sparks.length > 42) sparks.splice(0, sparks.length - 42);
        }
      };

      const fg = K.layer(n), mirror = new Uint32Array(n * n);
      return (t, dt) => {
        const holding = g.input.down && g.input.inside;
        const rawMx = g.input.x * n, mx = cs > 0 ? (n - 1 - rawMx) : rawMx, my = g.input.y * n;

        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = cs > 0 ? (1 - tp.x) * n : tp.x * n, ty = tp.y * n;
          if (ty < wy0) {
            bulbWaveT = t;
          } else if (ty > ledgeY + 2) {
            for (const pp of people) if (Math.abs(tx - pp.x) < 10) pp.hopT = t;
            triggerFlip(t, tx < cook.x ? 0 : 1, 1);
          } else {
            triggerFlip(t, tx < cook.x ? 0 : 1, 1);
          }
        }
        if (t > nextFlip) { triggerFlip(t, fk & 1, 0); fk++; nextFlip = t + 2.2 + K.hash(fk, 1, seed) * 2.4; }
        if (holding) {
          const tk = Math.floor(t * 12);
          if (K.hash(tk, Math.round(mx), seed) < 0.65) {
            sparks.push({ x: mx, y: my, vx: (K.hash(tk, 1, seed) - 0.5) * 3, vy: -5, t0: t, c: key });
            if (sparks.length > 32) sparks.shift();
          }
        }

        d.set(bg.d);

        // Cosmic meteor shower / Cyber drone traffic / Rainy night streaks
        if (legTheme && legTheme.kind === 'cosmic' && legTheme.grvK === 'Meteors') {
          const ms = Math.floor(t * 0.9), mp = frac(t * 0.9);
          if (mp < 0.45) {
            const x0 = Math.round(K.hash(ms, 1, seed) * 38 + 8 - mp * 32), y0 = Math.round(2 + K.hash(ms, 2, seed) * 8 + mp * 12);
            line(g, x0, y0, x0 + 4, y0 - 2, legTheme.CP.glow); put(g, x0, y0, hx('#ffffff'));
          }
        } else if (legTheme && legTheme.kind === 'cyber' && legTheme.wthK === 'Sky Traffic') {
          for (let k = 0; k < 3; k++) {
            const dx = Math.round(frac(t * (0.25 + k * 0.12) + k * 0.3) * n), dy = 3 + k * 3;
            put(g, dx, dy, (k & 1) ? legTheme.NP.n1 : legTheme.NP.n2);
          }
        }

        // ---- Cook behind the griddle ----
        const busy = items.reduce((b, it) => (t - it.flipT < 1 && (!b || it.flipT > b.flipT) ? it : b), null);
        const bob = Math.round(Math.sin(t * 1.4) * 0.4), cx = cook.x, hy = wy0 + 3 + bob, SK = cook.skin;
        const J = mix(hx('#f4ece0'), K_INT[3], 0.3), J2 = mix(hx('#c8b8a8'), K_INT[1], 0.4);
        const AP = mix(cook.apron, K_INT[2], 0.15), AP2 = mix(cook.apron, K_INT[0], 0.45);
        for (let y = hy + 8; y < grY; y++) for (let x = -4; x <= 4; x++) {
          if (y === hy + 8 && Math.abs(x) === 4) continue;
          const bib = Math.abs(x) <= 2 && y > hy + 8, strap = y === hy + 8 && Math.abs(x) === 2;
          put(fg, cx + x, y, bib ? (y === hy + 9 ? AP : x === -2 ? AP2 : mix(AP, AP2, 0.3)) : strap ? AP : y === hy + 8 && x === 0 ? SK[1] : x < -2 ? J2 : J);
        }
        for (let y = hy + 3; y <= hy + 7; y++) for (let x = -2; x <= 2; x++) {
          if (y === hy + 7 && Math.abs(x) === 2) continue;
          put(fg, cx + x, y, y === hy + 3 ? (Math.abs(x) === 2 ? cook.hair : SK[2]) : x === -2 || y === hy + 7 ? SK[1] : SK[2]);
        }
        put(fg, cx - 3, hy + 5, SK[1]); put(fg, cx + 3, hy + 5, SK[1]);
        put(fg, cx - 1, hy + 5, SK[0]); put(fg, cx + 1, hy + 5, SK[0]); put(fg, cx, hy + 6, SK[3]);
        // Cook headgear: Cyber visor, Molten Foundry welder's steel mask, Cosmic helmet, or Toque/Cap
        if (legTheme && legTheme.kind === 'cyber') {
          for (let x = -2; x <= 2; x++) put(fg, cx + x, hy + 5, legTheme.NP.n1);
        } else if (isFoundry) {
          for (let y = hy + 2; y <= hy + 7; y++) for (let x = -3; x <= 3; x++) {
            put(fg, cx + x, y, y === hy + 5 && Math.abs(x) < 3 ? legTheme.CP.hot : (x === -3 || y === hy + 2) ? TB[4] : TB[1]);
          }
        } else if (legTheme && legTheme.kind === 'cosmic') {
          for (let x = -3; x <= 3; x++) put(fg, cx + x, hy + 1, hx('#d8f4ff'));
          put(fg, cx - 3, hy + 3, hx('#9ce2ff')); put(fg, cx + 3, hy + 3, hx('#9ce2ff'));
        } else if (cook.hat) {
          const HAT = mix(hx('#f8f0e4'), K_INT[4], 0.25), HAT2 = mix(hx('#d8ccbc'), K_INT[2], 0.35), HAT3 = mix(hx('#b8a898'), K_INT[1], 0.35);
          for (let x = -2; x <= 2; x++) put(fg, cx + x, hy - 1, x === -2 ? HAT2 : HAT);
          for (let y = hy; y < hy + 2; y++) for (let x = -3; x <= 3; x++) put(fg, cx + x, y, x < -1 ? HAT2 : HAT);
          for (let x = -2; x <= 2; x++) put(fg, cx + x, hy + 2, HAT3);
        } else {
          for (let x = -2; x <= 2; x++) { put(fg, cx + x, hy + 2, x < 0 ? mix(cook.cap, ink, 0.2) : cook.cap); if (Math.abs(x) < 2) put(fg, cx + x, hy + 1, mix(cook.cap, K_INT[4], 0.25)); }
          for (let x = 3; x <= 4; x++) put(fg, cx + x, hy + 3, mix(cook.cap, ink, 0.3));
        }

        const hands = [];
        for (const it of items) {
          const sg = it.sg, lift = busy === it ? Math.round((3 + it.high * 2) * Math.sin(Math.min(1, (t - it.flipT) / 0.5) * Math.PI)) : 0;
          const hx2 = cx + sg * 6, hy2 = grY - 2 - lift, ex = cx + sg * 5, ey = hy + 10;
          line(fg, cx + sg * 4, hy + 9, ex, ey, sg < 0 ? J2 : J); line(fg, cx + sg * 4, hy + 10, ex, ey + 1, J2);
          line(fg, ex, ey + 1, hx2, hy2, SK[1]); put(fg, hx2, hy2, SK[2]);
          hands.push([hx2, hy2, sg]);
        }
        commitRows(g, fg, mix(ink, K_INT[0], 0.3), hy - 2, grY);

        // Griddle plate
        for (let x = wx0 + 1; x < wx1 - 1; x++) { d[grY * n + x] = mix(hx('#3a3040'), K_INT[3], holding ? 0.55 : 0.25); d[(grY + 1) * n + x] = hx('#2a2030'); }

        // ---- Chunkier, distinct Cuisine items (4 rows tall!) ----
        const zeroG = legTheme && legTheme.kind === 'cosmic' && legTheme.grvK === 'Zero-G Float';
        for (const it of items) {
          const a = t - it.flipT, dur = it.high ? 1.15 : 0.9, p = clamp(a / dur, 0, 1);
          const up = a < dur ? Math.round((7 + it.high * 4) * 4 * p * (1 - p)) : (zeroG ? Math.round(2 + Math.sin(t * 2 + it.sg) * 1.5) : 0);
          const edgeOn = a < dur && (p > 0.22 && p < 0.38 || p > 0.62 && p < 0.78);
          const y = grY - 1 - up, ix = it.x;
          if (up === 0) for (let q = -5; q <= 5; q++) if (K.hash(q, Math.floor(t * 8), it.sg + 3) < (holding ? 0.85 : 0.6)) put(g, ix + q, grY, mix(K_INT[3], K_INT[4], 0.6));
          if (edgeOn) {
            for (let r = -5; r <= 0; r++) { put(g, ix, y + r, F[3]); put(g, ix + 1, y + r, F[1]); }
          } else if (foodK === 'Ramen') {
            // Chunky bowl with noodles & red rim
            for (let r = 0; r < 4; r++) for (let q = -4 + (r === 0 ? 1 : 0); q <= 4 - (r === 0 ? 1 : 0); q++) {
              put(g, ix + q, y - r, r === 3 ? (Math.abs(q) < 3 ? hx('#f4d878') : F[4]) : r === 2 ? F[2] : F[1]);
            }
            put(g, ix, y - 3, hx('#e84a42')); // naruto/egg pop
          } else if (foodK === 'Tacos') {
            // Folded golden taco shell with bright filling
            for (let r = 0; r < 4; r++) for (let q = -4; q <= 4; q++) {
              if (r === 3 && Math.abs(q) > 2) continue;
              put(g, ix + q, y - r, r === 3 ? ((q & 1) ? hx('#e04434') : hx('#52a84c')) : r === 2 ? F[3] : r === 1 ? F[2] : F[1]);
            }
          } else if (foodK === 'Pizza') {
            // Crisp crust + cheese + red pepperoni dots
            for (let r = 0; r < 3; r++) for (let q = -5; q <= 5; q++) {
              if (r === 2 && Math.abs(q) === 5) continue;
              const pep = r === 2 && (q === -2 || q === 1 || q === 3);
              put(g, ix + q, y - r, pep ? hx('#d8322a') : r === 2 ? F[3] : r === 1 ? F[2] : F[1]);
            }
          } else if (foodK === 'Pancakes') {
            // Tall golden stack + melting butter pat
            for (let r = 0; r < 4; r++) for (let q = -4; q <= 4; q++) {
              put(g, ix + q, y - r, (r & 1) ? F[3] : F[2]);
            }
            put(g, ix, y - 4, hx('#fff494')); put(g, ix + 1, y - 4, hx('#ffe264'));
          } else {
            // Stacked burger with bun & melty cheese
            for (let r = 0; r < 4; r++) for (let q = -4; q <= 4; q++) {
              if (r === 3 && Math.abs(q) === 4) continue;
              const c = r === 3 ? hx('#e29e52') : r === 2 ? hx('#ffc840') : r === 1 ? F[1] : hx('#c88240');
              put(g, ix + q, y - r, c);
            }
          }
          if (up === 0) for (let j = 0; j < 3; j++) {
            const ph = frac(t * 1.3 + j * 0.37 + it.sg * 0.21), sx = ix - 3 + j * 3 + (Math.sin(t * 3 + j * 2) > 0 ? 1 : 0), sy = y - 4 - Math.floor(ph * 4);
            const c = mix(K_INT[4], hx('#fff8ec'), 0.6);
            if (sy > wy0 + 1) put(g, sx, sy, mix(d[sy * n + sx], c, 0.7 * (1 - ph)));
          }
        }

        // Spatulas
        for (const [hx2, hy2, sg] of hands) {
          put(g, hx2, hy2, SK[2]); put(g, hx2, hy2 + 1, SK[1]);
          if (sg > 0 || (busy && busy.sg === sg)) { put(g, hx2 + sg, hy2 + 1, hx('#d8d8e4')); put(g, hx2 + sg * 2, hy2 + 1, hx('#d8d8e4')); put(g, hx2 + sg * 3, hy2 + 1, hx('#9a9aaa')); }
        }

        // Molten Foundry pulsing magma armor seams & roaring forge heat!
        if (isFoundry) {
          const FP = legTheme.CP;
          const breath = 0.25 + 0.25 * Math.sin(t * 4.8);
          for (let x = cabX + 2; x < n - 1; x += 2) {
            const jg = Math.round(Math.sin(x * 0.45 + seed) * 1.4);
            const sy = bodyBot - 6 + jg;
            if (Math.sin(t * 6 + x * 0.4) > 0.2) put(g, x, sy, FP.hot);
          }
          addGlow(g, (wx0 + wx1) * 0.5, ledgeY - 2, 10, FP.seam, breath);
        }

        // Steam curls (drawn gently toward pointer when dragging!)
        const windDx = holding ? clamp((mx - 27) * 0.12, -2.5, 2.5) : 0.8;
        const base = Math.floor(t / 1.1);
        for (let s = base - 4; s <= base; s++) {
          if (s < 0) continue;
          const a = t - s * 1.1, it = items[Math.floor(K.hash(s, 1, seed) * 2)];
          const sx = it.x + Math.sin(a * 1.6 + s) * 1.4 + a * windDx, sy = grY - 5 - a * 4.2, r = 0.8 + a * 0.28;
          if (sy < -3 || a > 5) continue;
          const cl = sy > wy0 ? mix(hx('#fff0d8'), K_INT[4], 0.3) : mix(hx('#d8ccd8'), amb, 0.35);
          K.ell(g, sx, sy, r, r * 0.85, (x, y, nx, ny) => nx * nx + ny * ny > 0.75 ? 0 : mix(d[y * n + x], cl, sy > wy0 ? 0.22 : 0.55));
        }
        for (let k = steam.length - 1; k >= 0; k--) {
          const st = steam[k], a = t - st.t0; if (a > 2.6) { steam.splice(k, 1); continue; } if (a < 0) continue;
          K.ell(g, st.x + Math.sin(a * 2 + st.s * 6) * 1.2 + a * windDx, st.y - a * 5, 1 + a * 0.4, 0.9 + a * 0.35, (x, y) => mix(d[y * n + x], hx('#fff4e4'), 0.35));
        }
        for (let s = Math.floor(t / 1.1) - 5; s <= Math.floor(t / 1.1); s++) {
          if (s < 0) continue;
          const a = t - s * 1.1, sx = ventX + 0.5 + a * (1.5 + windDx * 0.5), sy = roofY - 6 - a * 1.7, r = 0.85 + a * 0.28;
          if (sy < -3) continue;
          K.ell(g, sx, sy, r, r * 0.8, (x, y, nx, ny) => isFoundry ? (ny < 0 ? legTheme.CP.glow : legTheme.CP.seam) : (ny < -0.2 ? mix(hx('#8a80a0'), skyPal[4], 0.25) : mix(hx('#5a5070'), amb, 0.3)));
        }

        // Bulbs / Lanterns (flash wave on tap!)
        const wave = t - bulbWaveT;
        for (let bi = 0; bi < bulbs.length; bi++) {
          const b = bulbs[bi];
          const flash = wave >= 0 && wave < 1.8 && Math.abs(wave * 10 - bi * 1.5) < 2.5;
          const on = flash || Math.sin(t * 1.5 + b.ph) > -0.7;
          if (b.lantern) {
            const c = on ? b.c : mix(b.c, amb, 0.35);
            put(g, b.x, b.y, c); put(g, b.x - 1, b.y + 1, c); put(g, b.x, b.y + 1, hx('#fff4cc')); put(g, b.x + 1, b.y + 1, c); put(g, b.x, b.y + 2, c);
          } else {
            put(g, b.x, b.y, flash ? hx('#ffffff') : on ? b.c : mix(b.c, amb, 0.4));
            put(g, b.x, b.y + 1, on ? mix(b.c, hx('#ffffff'), 0.45) : mix(b.c, amb, 0.3));
          }
        }

        // Rain / Foundry Rising Forge Sparks overlays
        if ((!legTheme && D.rain) || (legTheme && legTheme.kind === 'cyber' && legTheme.wthK === 'Neon Rain')) {
          const rc = legTheme ? legTheme.NP.n1 : hx('#88aad4');
          for (let k = 0; k < 16; k++) {
            const rx = Math.floor(frac(K.hash(k, 1, seed) - t * 0.35) * n);
            const ry = Math.floor(frac(K.hash(k, 2, seed) + t * 1.9) * n);
            put(g, rx, ry, rc); put(g, rx - 1, ry + 1, rc);
          }
        } else if (isFoundry) {
          const FP = legTheme.CP;
          const spCount = legTheme.fnK === 'Crucible Sparks' ? 22 : 14;
          for (let k = 0; k < spCount; k++) {
            const ph = frac(t * (0.32 + K.hash(k, 3, seed) * 0.28) + K.hash(k, 2, seed));
            const rx = Math.round(frac(K.hash(k, 1, seed) + Math.sin(t * 2.2 + k) * 0.04 + ph * 0.14) * n);
            const ry = Math.round(n - 2 - ph * (n - 2));
            put(g, rx, ry, (k % 3 === 0) ? FP.hot : (k & 1) ? FP.glow : FP.seam);
          }
        }

        // ---- Queue people (bright warm rim-light so silhouettes never look muddy!) ----
        for (const pp of people) {
          const hop = (t - pp.hopT >= 0 && t - pp.hopT < 0.6) ? -Math.round(Math.sin(((t - pp.hopT) / 0.6) * Math.PI) * 2.5) : 0;
          const sway = Math.round(Math.sin(t * 0.6 + pp.ph) * 0.6), x0 = pp.x + sway, y0 = pp.y + hop;
          for (let y = y0 + 5; y < n; y++) {
            const w = y === y0 + 5 ? pp.wide - 2.4 : y === y0 + 6 ? pp.wide - 0.8 : pp.wide;
            for (let x = Math.round(x0 - w); x < Math.round(x0 + w); x++) {
              const u = (x + 0.5 - x0) / w, top = y < y0 + 7;
              put(fg, x, y, top && Math.abs(u) < 0.9 ? mix(pp.coat[2], key, y === y0 + 5 ? 0.78 : 0.42) : u > 0.5 ? pp.coat[0] : pp.coat[1]);
            }
          }
          if (legTheme && legTheme.kind === 'cosmic') {
            // Astronaut helmet in Cosmic Diner!
            K.ell(fg, x0, y0 + 2.5, 3.1, 3.1, (x, y, nx, ny) => ny < -0.3 ? hx('#f0f4ff') : ny < 0.25 && Math.abs(nx) < 0.7 ? hx('#58c8f0') : hx('#98a2be'));
          } else if (isFoundry) {
            // Riveted steel foundry helmet with blazing molten rim-light!
            K.ell(fg, x0, y0 + 2.5, 3.0, 2.9, (x, y, nx, ny) => ny < -0.35 ? legTheme.CP.glow : ny < 0.1 ? TB[4] : TB[1]);
            for (let q = -3; q <= 3; q++) put(fg, x0 + q, y0 + 3, TB[3]);
          } else {
            const HR = pp.hair;
            K.ell(fg, x0, y0 + 2.6, 2.7, 3, (x, y, nx, ny) => ny < -0.45 ? mix(HR[2], key, 0.78) : Math.abs(nx) > 0.7 ? mix(HR[1], key, 0.52) : nx > 0.45 ? HR[0] : HR[1]);
            if (legTheme && legTheme.kind === 'cyber') {
              for (let q = -2; q <= 2; q++) put(fg, x0 + q, y0 + 2, legTheme.NP.n2); // glowing neon visor wrap
            } else if (pp.hat === 1) {
              for (let x = -3; x <= 2; x++) { put(fg, x0 + x, y0 + 1, mix(pp.beanie, amb, 0.35)); put(fg, x0 + x, y0, x > -3 && x < 2 ? mix(pp.beanie, key, 0.35) : 0); }
            }
          }
          commitRows(g, fg, ink, y0 - 2, n - 1);
        }

        // Eager dog waiting beside the queue!
        if (!legTheme && hasDog) {
          const dx = 39, dy = groundY - 2, wag = Math.round(Math.sin(t * 10) * 1.2);
          const dg = pal('#6e4422 #a86c36 #dba05c');
          for (let q = -2; q <= 2; q++) for (let r = 0; r <= 3; r++) put(fg, dx + q, dy + r, r === 0 ? mix(dg[2], key, 0.45) : dg[1]);
          put(fg, dx - 1, dy - 1, dg[2]); put(fg, dx + 1, dy - 1, dg[2]); // ears perked up
          put(fg, dx + 3, dy + 2 + wag, dg[2]); // wagging tail
          commitRows(g, fg, ink, dy - 2, groundY + 2);
        }

        // Interactive sizzle sparks & stardust
        for (let k = sparks.length - 1; k >= 0; k--) {
          const sp = sparks[k], a = t - sp.t0;
          if (a > 1.1) { sparks.splice(k, 1); continue; }
          put(g, Math.round(sp.x + sp.vx * a), Math.round(sp.y + sp.vy * a + a * a * 8), sp.c);
        }
        // Sub-legendary Rare Find overlays for Food Truck
        if (!legTheme && rf.tier === 1) {
          // Rare · Neon Star Sign glowing on the food truck roof with warm pulsing halo
          const sx0 = Math.round((wx0 + wx1) * 0.5), sy0 = Math.max(4, roofY - 5);
          const pulse = Math.sin(t * 5) > -0.2;
          const nA = pulse ? hx('#ff6488') : hx('#c8385c'), nB = pulse ? hx('#ffe872') : hx('#d8a62e');
          addGlow(g, sx0, sy0, 6, hx('#ff7894'), pulse ? 0.36 : 0.18);
          put(g, sx0 - 1, roofY - 1, hx('#484c5c')); put(g, sx0 + 1, roofY - 1, hx('#484c5c'));
          put(g, sx0, sy0 - 2, nB); put(g, sx0, sy0 + 2, nB); put(g, sx0 - 2, sy0, nA); put(g, sx0 + 2, sy0, nA);
          put(g, sx0 - 1, sy0 - 1, nA); put(g, sx0 + 1, sy0 - 1, nA); put(g, sx0 - 1, sy0 + 1, nA); put(g, sx0 + 1, sy0 + 1, nA);
          put(g, sx0, sy0, hx('#ffffff'));
        } else if (!legTheme && rf.tier === 2) {
          // Secret · Rooftop Cat (sleek tuxedo cat perched on the truck roof swishing its tail!)
          const cx0 = Math.max(6, wx0 + 4), cy0 = Math.max(5, roofY - 2);
          const wag = Math.round(Math.sin(t * 4.5) * 1.4);
          const blink = Math.sin(t * 2.2) > 0.9;
          const cBlk = hx('#1c1a26'), cHi = hx('#3a384c'), cWht = hx('#f4f2ee');
          // Seated body + white chest bib + curling tail
          rect(g, cx0 - 2, cy0 - 1, 5, 3, cBlk); put(g, cx0 - 1, cy0, cHi);
          put(g, cx0 + 1, cy0, cWht); put(g, cx0 + 1, cy0 + 1, cWht);
          put(g, cx0 - 3, cy0 + 1, cBlk); put(g, cx0 - 4, cy0 + wag, cBlk); put(g, cx0 - 4, cy0 - 1 + wag, cWht);
          // Cat head + ears + glowing golden eyes
          rect(g, cx0 - 1, cy0 - 4, 4, 3, cBlk);
          put(g, cx0 - 1, cy0 - 5, cBlk); put(g, cx0 + 2, cy0 - 5, cBlk);
          put(g, cx0, cy0 - 3, blink ? cHi : hx('#ffd648')); put(g, cx0 + 2, cy0 - 3, blink ? cHi : hx('#ffd648'));
        }

        if (cs > 0) { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) mirror[y * n + x] = d[y * n + n - 1 - x]; d.set(mirror); }
      };
    },
  });
})();

// Daily issue: from collections-replacements/lab/public/js/p84-summer-days.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Summer Days: long hot days seen close as chunky pixel art. A hammock asleep in the dappled shade, an
// ice lolly melting against a hot sky, a sprinkler throwing water over the lawn. Each scene starts from one clear
// light line, with rich structural variety across hashes, tactile tap-and-drag play, and 3 transformative legendaries.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Summer Days' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, line } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pal = a => a.map(hx);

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
  const chooseW = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  // fast 50/50 packed-ABGR mix (avoids per-pixel float math in hot loops)
  const mix50 = (a, b) => ((((a & 0x00fefefe) + (b & 0x00fefefe)) >>> 1) | 0xff000000) >>> 0;
  // additive light tint
  const addL = (c, l, a) => X.rgb(
    Math.min(255, (c & 255) + ((l & 255) * a | 0)),
    Math.min(255, ((c >>> 8) & 255) + (((l >>> 8) & 255) * a | 0)),
    Math.min(255, ((c >>> 16) & 255) + (((l >>> 16) & 255) * a | 0))
  );
  // safe pixel put
  const put = (d, n, x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = c; };
  // sprite from rows with a 1-cell 'o' outline added around it
  function sprO(rows) {
    const h = rows.length + 2, w = Math.max(...rows.map(r => r.length)) + 2;
    const gr = Array.from({ length: h }, () => new Array(w).fill('.'));
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.' && r[x] !== ' ') gr[y + 1][x + 1] = r[x]; });
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && gr[y][x] !== '.' && gr[y][x] !== 'o';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (gr[y][x] === '.' && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) gr[y][x] = 'o';
    return K.spr(gr.map(r => r.join('')));
  }
  // vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp, x0 = 0, x1 = L.n) {
    const { n, d } = L, k = ramp.length - 1, span = Math.max(1, y1 - y0);
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / span * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      const hi = f > 0.7 ? (f - 0.7) / 0.3 : 0;
      for (let x = Math.max(0, x0); x < Math.min(n, x1); x++) {
        d[y * n + x] = ramp[clamp(hi > 0 && hi > X.dith4(x, y) ? b + 1 : b, 0, k)];
      }
    }
  }

  // ================================================================ 1. HAMMOCK
  const HM_HOURS = {
    Afternoon: {
      sky: ['#9ac8dc', '#bee0e8', '#e0eed8'], hedge: ['#285032', '#3a6a38', '#56883e', '#7ea646'], far: ['#6e9a3e', '#88ae48', '#a6c456'],
      leaf: ['#0e1c1a', '#16302a', '#204630', '#306036', '#4e7c3c'], grass: ['#14302a', '#1e4232', '#2a5636', '#5e8c3a', '#92b648', '#c6d86a'],
      sand: ['#5a4638', '#8a6e4e', '#b49464', '#d8b878', '#f0d898', '#fff0be'], sea: ['#165882', '#227aa0', '#3aa2be', '#7ad0d8'],
      mtn: ['#3e5c78', '#5c7e98', '#86a4b8'], bark: ['#1c1820', '#2c2428', '#46342e', '#6c5038', '#9e7848'],
      key: '#fff0b0', kA: 0.08, amb: '#14304a', aA: 0.12, night: false,
    },
    Morning: {
      sky: ['#a8d6f0', '#cceaf6', '#eef8f4'], hedge: ['#284e38', '#386a42', '#528a4a', '#7aa858'], far: ['#78a652', '#9ac062', '#c2dc80'],
      leaf: ['#0c1a1e', '#142c30', '#1c4236', '#2a5a3c', '#487644'], grass: ['#12302e', '#1a4236', '#26583e', '#588e48', '#8cb85c', '#c6e088'],
      sand: ['#5a4c42', '#8c7862', '#b8a282', '#dcc69e', '#f4e4bc', '#fff6dc'], sea: ['#186290', '#2886b0', '#48b0cc', '#90dce4'],
      mtn: ['#4a6c8e', '#6e90ae', '#9cb8ce'], bark: ['#1a1822', '#2a242c', '#403430', '#64503c', '#94784e'],
      key: '#f2fff2', kA: 0.10, amb: '#18365c', aA: 0.15, night: false,
    },
    'Golden Hour': {
      sky: ['#d8825a', '#efa86e', '#f8d294'], hedge: ['#2e4228', '#445a2a', '#647630', '#92943a'], far: ['#8a9238', '#aaac42', '#d0be56'],
      leaf: ['#181822', '#242a28', '#303e2a', '#44582e', '#687636'], grass: ['#1c2a28', '#283c2e', '#385030', '#768436', '#b29c3e', '#e8be5a'],
      sand: ['#523230', '#864e3c', '#bc7248', '#e49c5c', '#f8c67c', '#ffe6a6'], sea: ['#263a64', '#46587c', '#827488', '#e0a27a'],
      mtn: ['#4a3a5c', '#745268', '#a87670'], bark: ['#1e1420', '#322026', '#4e302a', '#7c4c32', '#b47640'],
      key: '#ffc05c', kA: 0.14, amb: '#2c264e', aA: 0.16, night: false,
    },
    Dusk: {
      sky: ['#262452', '#4c386e', '#925478'], hedge: ['#161c2e', '#202a3c', '#2e3c4a', '#445258'], far: ['#263242', '#344452', '#485864'],
      leaf: ['#0d1020', '#141a2e', '#1c263a', '#283648', '#3c4c5a'], grass: ['#101828', '#182436', '#223244', '#384c56', '#566c68', '#849478'],
      sand: ['#221c30', '#382c42', '#524054', '#745a68', '#9e7c7e', '#cca498'], sea: ['#121836', '#1c264c', '#2c3a64', '#565a82'],
      mtn: ['#1e1e3e', '#322e56', '#54426c'], bark: ['#141020', '#20182a', '#322434', '#4c3642', '#6e5054'],
      key: '#ffd27a', kA: 0.18, amb: '#161434', aA: 0.22, night: true,
    },
    Moonlit: {
      sky: ['#090f24', '#121c3a', '#1e2e54'], hedge: ['#0c1828', '#142436', '#1e3246', '#2c4658'], far: ['#162638', '#203448', '#2e465c'],
      leaf: ['#080e1c', '#0e182a', '#162438', '#20344a', '#324a62'], grass: ['#0a1424', '#101e32', '#182c42', '#28445c', '#406078', '#688aa0'],
      sand: ['#141a2c', '#20283e', '#303c56', '#465672', '#647896', '#90a6c0'], sea: ['#081228', '#101e3c', '#1a3056', '#36567e'],
      mtn: ['#101830', '#1c2a48', '#2e4266'], bark: ['#0c0e1c', '#161a2a', '#242a3c', '#363e52', '#505c72'],
      key: '#c8e4ff', kA: 0.16, amb: '#0a122a', aA: 0.24, night: true,
    },
  };
  const HM_CLOTH = {
    red: ['#4e1a2c', '#962a36', '#e05442', '#ff9a6a'], orange: ['#5e2a1e', '#ae561e', '#f08e2e', '#ffc868'],
    yellow: ['#62501e', '#a8861e', '#f0c838', '#fff096'], green: ['#16382e', '#266a48', '#56ae58', '#a8e07c'],
    teal: ['#123a48', '#1c6e7a', '#38b0aa', '#98e6d2'], blue: ['#1a2858', '#2a4c9a', '#4a88da', '#98caff'],
    navy: ['#121834', '#1e2a56', '#34467e', '#5c74ac'], cream: ['#4e4c52', '#a49c90', '#eee2c6', '#fffbea'],
    pink: ['#521a40', '#a03672', '#e468a2', '#ffb2d0'], plum: ['#32163c', '#622870', '#9a48a8', '#d68ae0'],
  };
  const HM_WEAVES = {
    Rainbow: ['red', 'orange', 'yellow', 'green', 'blue', 'cream'],
    Sailor: ['navy', 'cream', 'red', 'cream'],
    Sunset: ['pink', 'orange', 'yellow', 'cream'],
    Mint: ['teal', 'cream', 'green', 'cream'],
    Macrame: ['cream', 'cream', 'cream'],
    Patchwork: ['plum', 'orange', 'teal', 'yellow', 'red'],
  };
  const HM_SKIN = [['#3e1e1c', '#8a4e3a', '#c07c58', '#e8ae84'], ['#2e1814', '#6a3a26', '#9a5e3c', '#c88a5c'], ['#4a2620', '#a06048', '#d8946c', '#f4c49c']];
  const HM_HAIR = [['#1e1418', '#3a2620', '#5c3a26'], ['#4a1e12', '#8a3c1c', '#c0642c'], ['#5a4422', '#9a7a3a', '#d4b060'], ['#140e14', '#241c24', '#3a2e38']];
  const HM_SHIRT = [['#46464e', '#a09ca0', '#e8e4dc', '#fffcf4'], ['#283c5a', '#5a7eaa', '#9cc0e4', '#d8eeff'], ['#5a2026', '#b04a4a', '#e8806c', '#ffb89a'], ['#4e4430', '#a49470', '#e8dcb8', '#fff6e0']];
  const HM_SHORTS = [['#1e2436', '#344060', '#56688e', '#8ca0c4'], ['#3a2a1e', '#6e5236', '#a8865a', '#dcc08c'], ['#3a1a2a', '#7a3456', '#b85a84', '#ec9cbc']];
  const HM_CATS = {
    Ginger: ['#4a1e0e', '#a6501e', '#e88e3a', '#ffd088'],
    Tabby: ['#262430', '#5a5666', '#9a94a2', '#dad6dc'],
    Cream: ['#4e3c2e', '#a89070', '#ecd8b0', '#fff4dc'],
  };
  const HM_DOGS = ['#4a2814', '#8e5226', '#cc8644', '#f4c480'];
  const HM_DRINKS = {
    Lemonade: ['#7a5c14', '#cca02a', '#f4d250', '#fff4a8'],
    'Pink Lemonade': ['#7a2a46', '#cc5e78', '#f49aa8', '#ffd8de'],
    'Iced Tea': ['#3e1e0e', '#844618', '#c07a32', '#ecb470'],
  };
  const HM_BOOKS = [['#4a1420', '#9a2a34', '#d4483e'], ['#142a4a', '#24508e', '#3c7ccc'], ['#1a3a24', '#2c6a3a', '#4e9a4c'], ['#4a3410', '#a07020', '#dca43a']];
  const ZZ = sprO(['####', '..#.', '.#..', '####']);
  const GL_SPR = K.spr([
    '....s..', '...s...', 'grrsrLL', 'gIiddgL', 'gIdddg.', 'gdddDg.', 'gIddDg.', 'gdddDg.', '.gggg..',
  ]);
  const HAT_RAMP = ['#5a421e', '#a8823c', '#dfb864', '#fae29c'];

  // Precompute fleck stamp offsets once so per-frame stamping is super fast
  function bakeFleckStamp(parts, flat) {
    const map = new Map();
    for (const [ox, oy, r0] of parts) {
      const rx = r0, ry = Math.max(1, r0 * flat);
      for (let dy = Math.floor(oy - ry * 1.3); dy <= Math.ceil(oy + ry * 1.3); dy++) {
        for (let dx = Math.floor(ox - rx * 1.3); dx <= Math.ceil(ox + rx * 1.3); dx++) {
          const qx = (dx + 0.5 - ox) / rx, qy = (dy + 0.5 - oy) / ry, q = qx * qx + qy * qy;
          if (q > 1.55) continue;
          const lvl = q <= 1 ? 2 : 1, key = (dy + 32) * 64 + (dx + 32);
          if ((map.get(key) || 0) < lvl) map.set(key, lvl);
        }
      }
    }
    const out = new Int8Array(map.size * 3);
    let p = 0;
    for (const [key, lvl] of map) {
      out[p++] = (key % 64) - 32;
      out[p++] = ((key / 64) | 0) - 32;
      out[p++] = lvl;
    }
    return out;
  }

  add({
    name: 'Hammock', countTraits: ["Sleeper","Weave","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to swing the hammock, shake loose leaves, or clink the glass; drag to rock it and steer the breeze.',
    recipe: 'A woven hammock slung between trees across a garden, palm beach, pine camp or orchard, rocking gently through afternoon, morning, golden hour, dusk or moonlit fireflies, with a reader, straw-hat napper, cat, dog or twin kittens asleep inside. Tap to push and scatter petals; drag to rock.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Hammock', ['Starlight Nebula', 'Tungsten Sling', 'Hexweave Cradle']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---- LEGENDARY EDITIONS FOR HAMMOCK ----
      if (leg) {
        const LR = leg.R;
        const flip = LR.bool(0.5), dir = flip ? -1 : 1;
        const xL = LR.int(7, 9), xR = n - LR.int(8, 10), W = xR - xL;
        const ay = LR.int(13, 15), ey = ay + 3, sag = LR.range(10, 11.8), thick = LR.range(5.2, 6.4), depth = LR.range(7, 8.5);
        const yT = new Float32Array(n), yB = new Float32Array(n), yF = new Float32Array(n);
        const at = p => Math.round(flip ? xR - p * W : xL + p * W);
        const top = x => Math.round(yT[clamp(x, xL, xR)]), mid = x => Math.round((yT[clamp(x, xL, xR)] + yF[clamp(x, xL, xR)]) / 2);
        let swAngle = 0, swVel = 0, tapCnt = 0;
        const motes = [];

        if (leg.id === 0) {
          // ---- LEGENDARY 0: STARLIGHT NEBULA ----
          const nebK = LR.pick(['Indigo Rose', 'Teal Aurora', 'Amethyst Gold']);
          const ancK = LR.pick(['Twin Moons', 'Crystal Spires', 'Starlit Pines']);
          const drmK = LR.pick(['Astral Reader', 'Cosmic Cat', 'Lantern Sleeper']);
          T(g, 'Nebula', nebK); T(g, 'Anchors', ancK); T(g, 'Dreamer', drmK);

          const NP = {
            'Indigo Rose': { sky: ['#06081a', '#0f1234', '#20184e', '#46226a', '#8c3a82'], glow: ['#6e3290', '#c85aa8', '#ff9cd4', '#fff0fa'], sling: ['#2c3c8a', '#5a7ae0', '#9ec6ff', '#f2faff'], anc: ['#3c4a7a', '#7c94c8', '#cce2ff', '#ffffff'], sea: ['#0c1230', '#182454', '#2e4484', '#5878ba'] },
            'Teal Aurora': { sky: ['#050c18', '#0a1c30', '#10344c', '#1a566a', '#2c828c'], glow: ['#186878', '#34b4b0', '#88f0dc', '#ecfffc'], sling: ['#1a4a6e', '#3a8ab4', '#7cd4f0', '#e8fcff'], anc: ['#2c4a64', '#5c94ae', '#a4dce8', '#f0ffff'], sea: ['#081828', '#102e48', '#1c5070', '#3882a0'] },
            'Amethyst Gold': { sky: ['#0c081c', '#1a1034', '#2e1a54', '#502872', '#823c7a'], glow: ['#944838', '#e08a3c', '#ffd068', '#fff6cc'], sling: ['#522878', '#8e48b8', '#d48ef0', '#fae4ff'], anc: ['#5c4220', '#b48234', '#f4c85c', '#fff4bc'], sea: ['#140e2c', '#241a4a', '#3e2c72', '#6c4c9e'] },
          }[nebK];
          const SKY = pal(NP.sky), GLW = pal(NP.glow), SLG = pal(NP.sling), ANC = pal(NP.anc), SEA = pal(NP.sea), INK = hx('#0c0a20');

          const bg = new Uint32Array(n * n), BL = { n, d: bg };
          grad(BL, 0, 36, SKY);
          // Nebula clouds
          for (let k = 0; k < 7; k++) {
            const cx = LR.range(4, n - 4), cy = LR.range(5, 29), rx = LR.range(8, 16), ry = LR.range(4, 9);
            for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(35, Math.ceil(cy + ry)); y++) {
              for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(n - 1, Math.ceil(cx + rx)); x++) {
                const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
                if (q < 1 && K.hash(x >> 1, y >> 1, k + 3) < 0.72) {
                  const i = y * n + x;
                  bg[i] = q < 0.45 ? mix50(bg[i], GLW[2]) : mix50(bg[i], GLW[0]);
                }
              }
            }
          }
          // Starlit cloud sea along bottom
          for (let y = 35; y < n; y++) {
            for (let x = 0; x < n; x++) {
              const w = Math.sin(x * 0.25 + y * 0.4) * 1.4;
              const band = clamp(((y - 35 + w) / 4) | 0, 0, 3);
              bg[y * n + x] = SEA[3 - band];
            }
          }
          // Anchors (left & right)
          const drawAnchor = (sx) => {
            const ax = sx < 0 ? 3 : n - 4;
            if (ancK === 'Twin Moons') {
              const cy = ay + 1;
              for (let y = cy - 9; y <= cy + 9; y++) for (let x = ax - 6; x <= ax + 6; x++) {
                if (x < 0 || x >= n || y < 0 || y >= n) continue;
                const d1 = Math.hypot(x - ax, y - cy), d2 = Math.hypot(x - (ax - sx * 3.4), y - cy);
                if (d1 <= 6.2 && d2 >= 5.2) bg[y * n + x] = d1 < 4.5 ? ANC[3] : d1 < 5.6 ? ANC[2] : ANC[1];
              }
              for (let y = cy + 6; y < n; y++) put(bg, n, ax, y, ANC[0]);
            } else if (ancK === 'Crystal Spires') {
              for (let y = 2; y < n; y++) {
                const hw = y < 14 ? Math.max(1, (y * 0.35) | 0) : Math.max(2, 4 + (((y - 14) / 14) | 0));
                for (let dx = -hw; dx <= hw; dx++) {
                  const x = ax + dx; if (x < 0 || x >= n) continue;
                  bg[y * n + x] = dx === -hw || dx === hw ? ANC[0] : (dx * sx > 0 ? ANC[3] : ANC[1]);
                }
              }
            } else {
              for (let y = 4; y < n; y++) {
                const w = y < 16 ? ((y - 2) >> 1) : 2;
                for (let dx = -w; dx <= w; dx++) {
                  const x = ax + dx; if (x < 0 || x >= n) continue;
                  bg[y * n + x] = y < 16 ? ((y + dx) & 1 ? ANC[2] : ANC[1]) : (dx === 0 ? ANC[2] : ANC[0]);
                }
              }
            }
          };
          drawAnchor(-1); drawAnchor(1);
          const stars = [];
          for (let k = 0; k < 28; k++) stars.push([LR.int(1, n - 2), LR.int(1, 33), LR.range(0, TAU), LR.bool(0.28)]);
          const shoot = [];

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              tapCnt++;
              swVel += (tp.x < 0.5 ? 2.4 : -2.4);
              shoot.push({ x: tp.x * n, y: Math.min(28, tp.y * n), vx: (tp.x < 0.5 ? 26 : -26), vy: 9, t0: t });
              for (let k = 0; k < 6; k++) {
                const a = (k / 6) * TAU + K.hash(tapCnt, k, 9);
                motes.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 14, vy: Math.sin(a) * 12 - 5, t0: t });
              }
            }
            if (g.input.down && g.input.inside) {
              const target = (g.input.x - 0.5) * 2.2;
              swVel += (target - swAngle) * 12 * dt;
              if ((Math.floor(t * 18) & 1) === 0) motes.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(t * 10 | 0, 1, 2) - 0.5) * 8, vy: -8, t0: t });
            }
            swVel += (-swAngle * 5.2 + Math.sin(t * 1.2) * 1.4) * dt;
            swVel *= Math.exp(-1.9 * dt);
            swAngle = clamp(swAngle + swVel * dt, -1.5, 1.5);
            const sw = swAngle;

            d.set(bg);
            // Twinkling stars
            for (const [sx, sy, ph, big] of stars) {
              const v = Math.sin(t * 2.6 + ph);
              if (v > -0.2) put(d, n, sx, sy, v > 0.7 ? ANC[3] : GLW[2]);
              if (big && v > 0.65) { put(d, n, sx - 1, sy, GLW[1]); put(d, n, sx + 1, sy, GLW[1]); put(d, n, sx, sy - 1, GLW[1]); put(d, n, sx, sy + 1, GLW[1]); }
            }
            // Shooting star (ambient + tapped)
            const autoPh = (t * 0.45) % 4;
            if (autoPh < 0.7) {
              const sx = Math.round(6 + autoPh * 52), sy = Math.round(4 + autoPh * 16);
              line(g, sx, sy, sx - 5, sy - 2, (x, y) => put(d, n, x, y, GLW[2]));
              put(d, n, sx, sy, ANC[3]);
            }
            // Starlight hammock geometry
            const lift = -Math.abs(sw) * 0.9, u0 = 0.5 + sw * 0.06, dp = depth * (1 + sw * 0.25);
            for (let x = xL; x <= xR; x++) {
              const u = (x - xL) / W, uw = u < u0 ? 0.5 * u / u0 : 0.5 + 0.5 * (u - u0) / (1 - u0), s = Math.sin(Math.PI * uw);
              yT[x] = ey + sag * s + lift; yB[x] = yT[x] + 1 + thick * Math.pow(s, 0.35); yF[x] = yT[x] - dp * Math.pow(s, 0.6);
            }
            // Ropes
            line(g, 5, ay, xL, Math.round(yT[xL]), (x, y) => put(d, n, x, y, ANC[2]));
            line(g, n - 6, ay, xR, Math.round(yT[xR]), (x, y) => put(d, n, x, y, ANC[2]));
            // Inside sling
            for (let x = xL; x <= xR; x++) {
              const f0 = Math.round(yF[x]), t0y = Math.round(yT[x]);
              for (let y = f0; y < t0y; y++) put(d, n, x, y, y === f0 ? SLG[2] : SLG[0]);
            }
            // Dreamer silhouette glowing inside (with crisp dark cosmic outline)
            const br = Math.sin(t * 1.5) > 0.2 ? 1 : 0;
            if (drmK === 'Cosmic Cat') {
              const cx = at(0.5), cy = mid(cx) - 1;
              for (let y = cy - 4; y <= cy + 2; y++) for (let x = cx - 7; x <= cx + 7; x++) {
                const q = ((x - cx) / 5.8) ** 2 + ((y - cy) / 2.9) ** 2;
                if (q <= 1.25 && y < top(x)) put(d, n, x, y, q > 0.85 ? INK : y < cy - 1 ? GLW[3] : GLW[2]);
              }
              const hx0 = cx + dir * 4;
              for (let dy = -3; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 7) put(d, n, hx0 + dx, cy - 1 + dy, dx * dx + dy * dy > 4 ? INK : GLW[3]);
              put(d, n, hx0 - 2, cy - 4, GLW[3]); put(d, n, hx0 - 2, cy - 5, GLW[2]);
              put(d, n, hx0 + 2, cy - 4, GLW[3]); put(d, n, hx0 + 2, cy - 5, GLW[2]);
              put(d, n, hx0 + dir, cy - 1, INK);
              for (let q = 0; q < 5; q++) put(d, n, cx - dir * 5, top(cx - dir * 5) + q, q === 4 ? ANC[3] : GLW[2]);
            } else {
              // Astral Reader or Lantern Sleeper
              for (let x = Math.min(at(0.18), at(0.84)); x <= Math.max(at(0.18), at(0.84)); x++) {
                const p = flip ? (xR - x) / W : (x - xL) / W, m = mid(x);
                const h = p < 0.5 ? 1.8 + 1.5 * Math.sin(Math.PI * clamp((p - 0.16) / 0.34, 0, 1)) + br * 0.6 : 1 + 2.2 * Math.exp(-(((p - 0.68) / 0.08) ** 2));
                for (let y = Math.round(m - h); y < top(x); y++) put(d, n, x, y, y === Math.round(m - h) ? GLW[3] : GLW[2]);
              }
              const hxp = at(0.12), hy = mid(hxp) - 2;
              for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 6) put(d, n, hxp + dx, hy + dy, ANC[3]);
              put(d, n, hxp + dir, hy, INK);
              if (drmK === 'Lantern Sleeper') {
                const lx = at(0.5), ly = top(lx) + 7;
                line(g, lx, top(lx) + 4, lx, ly - 2, (x, y) => put(d, n, x, y, ANC[2]));
                for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) put(d, n, lx + dx, ly + dy, Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? GLW[3] : GLW[1]);
              }
            }
            // Shimmering starlight near wall + hanging star tassels
            for (let x = xL; x <= xR; x++) {
              const y0 = Math.round(yT[x]), y1 = Math.round(yB[x]);
              const stripe = ((x + Math.floor(t * 2)) % 5 === 0);
              for (let y = y0; y <= y1; y++) {
                const c = y === y0 ? ANC[3] : y === y1 ? SLG[0] : stripe ? GLW[2] : ((x + y) & 1 ? SLG[2] : SLG[1]);
                put(d, n, x, y, c);
              }
              if (x > xL + 2 && x < xR - 2 && x % 4 === 0) {
                put(d, n, x, y1 + 1, SLG[2]);
                put(d, n, x, y1 + 2, ((x + (t * 4 | 0)) & 1) ? ANC[3] : GLW[2]);
              }
            }
            // Orbiting mini planet & shooting stars & motes
            const px = Math.round(25 + Math.cos(t * 0.9) * 14), py = Math.round(8 + Math.sin(t * 0.9) * 3);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(d, n, px + dx, py + dy, dx === 0 && dy === 0 ? GLW[3] : GLW[1]);
            put(d, n, px - 2, py, ANC[2]); put(d, n, px + 2, py, ANC[2]);
            for (let i = shoot.length - 1; i >= 0; i--) {
              const s = shoot[i], a = t - s.t0; if (a > 0.7) { shoot.splice(i, 1); continue; }
              const sx = Math.round(s.x + s.vx * a), sy = Math.round(s.y + s.vy * a);
              line(g, sx, sy, Math.round(sx - s.vx * 0.16), Math.round(sy - s.vy * 0.16), (x, y) => put(d, n, x, y, GLW[2]));
              put(d, n, sx, sy, ANC[3]);
            }
            for (let i = motes.length - 1; i >= 0; i--) {
              const m = motes[i], a = t - m.t0; if (a > 0.9) { motes.splice(i, 1); continue; }
              put(d, n, Math.round(m.x + m.vx * a), Math.round(m.y + m.vy * a), a < 0.4 ? ANC[3] : GLW[2]);
            }
          };
        }

        if (leg.id === 1) {
          // ---- LEGENDARY 1: TUNGSTEN SLING (Metal · Heavy Gunmetal Mecha-Steel) ----
          const alK = LR.pick(['Tungsten Steel', 'Obsidian Chrome', 'Magma Forged']);
          const bayK = LR.pick(['Armory Bulkhead', 'Reactor Gantry', 'Orbital Hangar']);
          const plK = LR.pick(['Mecha Hound', 'Armored Pilot', 'Drone Core']);
          T(g, 'Alloy', alK); T(g, 'Bay', bayK); T(g, 'Pilot', plK);

          const MP = {
            'Tungsten Steel': {
              steel: ['#0b101a', '#162032', '#283852', '#4c6282', '#8ea6c2', '#dceaf8'],
              rim: ['#7c3810', '#e68224', '#ffd468', '#fff8e0'],
              seam: '#070a12',
              haz: '#e89624',
            },
            'Obsidian Chrome': {
              steel: ['#0a0d18', '#151c30', '#2a3858', '#566f9a', '#a8c2e4', '#f0f7ff'],
              rim: ['#125a8c', '#2cb8ec', '#9cf0ff', '#f0ffff'],
              seam: '#060810',
              haz: '#3cc8f4',
            },
            'Magma Forged': {
              steel: ['#120c12', '#221822', '#3c2c38', '#665060', '#9e8896', '#e2d6de'],
              rim: ['#8c1c12', '#e85218', '#ffc43c', '#fff6c8'],
              seam: '#0a060a',
              haz: '#ff5e1a',
            },
          }[alK];
          const ST = pal(MP.steel), RM = pal(MP.rim), SEAM = hx(MP.seam), HAZ = hx(MP.haz);

          // Precompute heavy bolted gunmetal mecha-bay backdrop
          const bg = new Uint32Array(n * n);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x;
            if (y >= 36) {
              // Perspective riveted steel deck floor
              const gy = y - 36;
              const pSeam = (Math.abs((x - 25) * 28) % Math.max(12, 16 + gy * 2) < 2) || gy === 0 || gy === 5 || gy === 11;
              const grate = gy >= 2 && gy <= 9 && x >= 13 && x <= 36 && ((x + gy) & 1) === 0;
              bg[i] = gy === 0 ? ST[4] : pSeam ? SEAM : grate ? ST[0] : (gy < 5 ? ST[2] : ST[1]);
              continue;
            }
            bg[i] = y < 12 ? ST[0] : ST[1];
          }
          // Floor recessed tungsten light vents spilling glow onto deck
          for (let x = 15; x <= 34; x++) {
            if ((x & 3) !== 0) { put(bg, n, x, 40, RM[1]); put(bg, n, x, 41, RM[2]); }
            for (let y = 37; y <= 44; y++) {
              const dy = Math.abs(y - 40.5);
              if (dy > 0.6 && dy < 3.5 && x >= 12 && x <= 37) bg[y * n + x] = addL(bg[y * n + x], RM[1], (3.5 - dy) * 0.14);
            }
          }

          // Bay architectural variant (between left/right pylons: x = 7..42, y = 1..35)
          const reactorPx = [];
          const drawChamferSlab = (x0, y0, x1, y1, fillIdx) => {
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
              const dl = x - x0, dr = x1 - x, dt0 = y - y0, db = y1 - y;
              if (dl + dt0 < 2 || dr + dt0 < 2 || dl + db < 2 || dr + db < 2) { put(bg, n, x, y, SEAM); continue; }
              let c = ST[fillIdx];
              if (dt0 === 0 || dl === 0 || (dl + dt0 === 2)) c = ST[Math.min(5, fillIdx + 2)];
              else if (db === 0 || dr === 0 || (dr + db === 2)) c = ST[0];
              else if ((dl === 1 && dt0 === 1) || (dr === 1 && dt0 === 1) || (dl === 1 && db === 1) || (dr === 1 && db === 1)) c = ST[3];
              put(bg, n, x, y, c);
            }
            // Corner hex bolts with specular dot
            for (const [bx, by] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) {
              put(bg, n, bx, by, ST[4]); put(bg, n, bx + 1, by + 1, SEAM);
            }
          };

          if (bayK === 'Armory Bulkhead') {
            drawChamferSlab(8, 2, 24, 17, 2);
            drawChamferSlab(26, 2, 41, 17, 2);
            drawChamferSlab(8, 19, 24, 34, 1);
            drawChamferSlab(26, 19, 41, 34, 1);
            // Glowing vertical blast-door seam down center
            for (let y = 2; y <= 34; y++) {
              put(bg, n, 25, y, (y % 5 === 0) ? RM[2] : RM[0]);
              reactorPx.push([y * n + 25, y]);
            }
            // Overhead tungsten floodlight cone highlight across upper bulkhead
            for (let y = 2; y < 32; y++) {
              const hw = 4 + (y * 0.48 | 0);
              for (let x = 25 - hw; x <= 25 + hw; x++) {
                if (x >= 8 && x <= 41) bg[y * n + x] = addL(bg[y * n + x], RM[1], (1 - Math.abs(x - 25) / (hw + 1)) * 0.2);
              }
            }
          } else if (bayK === 'Reactor Gantry') {
            // Industrial dark bay + steel diagonal truss girders
            for (let y = 2; y < 35; y++) for (let x = 8; x <= 41; x++) {
              const truss = (Math.abs((x - 8) - (y - 2)) < 2) || (Math.abs((41 - x) - (y - 2)) < 2) || y === 12 || y === 13;
              if (truss) bg[y * n + x] = y === 12 ? ST[3] : ST[2];
            }
            // Central cylindrical glowing plasma reactor core
            for (let y = 2; y <= 34; y++) {
              for (let dx = -4; dx <= 4; dx++) {
                const x = 25 + dx, ad = Math.abs(dx);
                if (ad === 4) put(bg, n, x, y, ST[3]);
                else if (ad === 3) put(bg, n, x, y, SEAM);
                else {
                  put(bg, n, x, y, ad === 0 ? RM[3] : ad === 1 ? RM[2] : RM[1]);
                  if ((y % 4) !== 0) reactorPx.push([y * n + x, y + ad]);
                }
              }
              if (y % 6 === 0) for (let dx = -4; dx <= 4; dx++) put(bg, n, 25 + dx, y, dx === -4 ? ST[4] : ST[2]);
            }
          } else {
            // Orbital Hangar: chamfered armored viewport window looking out to space & orbital ring
            drawChamferSlab(8, 2, 41, 34, 2);
            for (let y = 5; y <= 27; y++) for (let x = 11; x <= 38; x++) {
              const dl = x - 11, dr = 38 - x, dt0 = y - 5, db = 27 - y;
              if (dl + dt0 < 3 || dr + dt0 < 3 || dl + db < 3 || dr + db < 3) {
                put(bg, n, x, y, (dl + dt0 === 2 || dr + dt0 === 2) ? ST[4] : ST[0]);
                continue;
              }
              bg[y * n + x] = ST[0];
              if (K.hash(x, y, 61) < 0.035) bg[y * n + x] = ST[5];
            }
            // Gleaming metallic orbital ring arc & planet limb outside viewport
            for (let x = 12; x <= 37; x++) {
              const ry = Math.round(15 + Math.sin((x - 11) * 0.14) * 5.2);
              if (ry >= 6 && ry <= 26) { put(bg, n, x, ry, RM[2]); put(bg, n, x, ry + 1, ST[4]); }
              const py = Math.round(25 - Math.sqrt(Math.max(0, 260 - (x - 25) * (x - 25))) * 0.42);
              for (let y = Math.max(20, py); y <= 26; y++) {
                if (y > 5 && (x - 11) + (27 - y) >= 3 && (38 - x) + (27 - y) >= 3) {
                  bg[y * n + x] = y === py ? RM[3] : y === py + 1 ? ST[4] : ST[2];
                }
              }
            }
            // Viewport glass rim glare
            for (let x = 14; x <= 35; x++) put(bg, n, x, 5, ST[5]);
          }

          // Left & right heavy armored hydraulic anchor pylons with bright tungsten inner rim light
          const drawPylon = (side) => {
            const x0 = side < 0 ? 0 : n - 7, x1 = side < 0 ? 6 : n - 1;
            const inner = side < 0 ? x1 : x0;
            for (let y = 0; y < n; y++) {
              for (let x = x0; x <= x1; x++) {
                const distIn = Math.abs(x - inner);
                let c = distIn === 0 ? RM[2] : distIn === 1 ? ST[4] : distIn === 2 ? ST[3] : distIn === 5 ? ST[1] : ST[2];
                if (distIn === 0 && (y >= ay - 4 && y <= ay + 14)) c = RM[3]; // blistering tungsten rim light
                if (y % 11 === 0 && distIn > 0) c = SEAM;
                if (y % 11 === 1 && distIn > 1 && distIn < 5) c = ST[4];
                // Hazard chevron plate near anchor mount
                if (y >= ay - 3 && y <= ay + 3 && distIn >= 2 && distIn <= 4) c = ((x + y) & 2) ? HAZ : ST[0];
                // Vertical glowing power conduit slit
                if (distIn === 3 && y >= 22 && y <= 34) {
                  c = (y & 1) ? RM[2] : RM[1];
                  reactorPx.push([y * n + x, y]);
                }
                bg[y * n + x] = c;
              }
              // Bolts
              if (y % 11 === 5) {
                const bx = side < 0 ? 2 : n - 3;
                put(bg, n, bx, y, ST[5]); put(bg, n, bx, y + 1, SEAM);
              }
            }
            // Heavy chamfered anchor winch bracket at ay
            for (let dy = -2; dy <= 2; dy++) {
              const wx = side < 0 ? x1 + 1 : x0 - 1;
              put(bg, n, wx, ay + dy, Math.abs(dy) === 2 ? SEAM : dy === -1 ? RM[3] : ST[4]);
            }
          };
          drawPylon(-1); drawPylon(1);
          // Overhead gantry bar with twin tungsten floodlight lamps
          for (let x = 7; x <= n - 8; x++) { bg[x] = ST[3]; bg[n + x] = ST[1]; }
          for (const lx of [16, 25, 34]) {
            put(bg, n, lx - 1, 1, RM[2]); put(bg, n, lx, 1, RM[3]); put(bg, n, lx + 1, 1, RM[2]);
            put(bg, n, lx, 2, RM[2]);
          }

          const sparks = [];
          let flashT = -9;

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              tapCnt++; flashT = t;
              swVel += (tp.x < 0.5 ? 2.7 : -2.7);
              const sx0 = clamp(tp.x * n, 6, n - 7), sy0 = clamp(tp.y * n, 6, 36);
              for (let k = 0; k < 10; k++) {
                const a = (k / 10) * TAU + K.hash(tapCnt, k, 13);
                sparks.push({ x: sx0, y: sy0, vx: Math.cos(a) * (12 + (k & 3) * 5), vy: Math.sin(a) * 10 - 14, t0: t });
              }
            }
            if (g.input.down && g.input.inside) {
              swVel += ((g.input.x - 0.5) * 2.2 - swAngle) * 12 * dt;
              if ((Math.floor(t * 18) & 1) === 0 && sparks.length < 22) {
                sparks.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(t * 20 | 0, 1, 9) - 0.5) * 16, vy: -10, t0: t });
              }
            }
            swVel += (-swAngle * 5.2 + Math.sin(t * 1.15) * 1.2) * dt;
            swVel *= Math.exp(-1.9 * dt);
            swAngle = clamp(swAngle + swVel * dt, -1.45, 1.45);
            const sw = swAngle;
            const surge = t - flashT < 0.45;

            d.set(bg);
            // Animated reactor/conduit pulse
            const pPhase = (t * 8) | 0;
            for (let k = 0; k < reactorPx.length; k++) {
              const [idx, ph] = reactorPx[k];
              if (surge || ((ph - pPhase) & 7) === 0) d[idx] = RM[3];
              else if (((ph - pPhase) & 7) === 1) d[idx] = RM[2];
            }

            // Heavy mecha sling catenary
            const lift = -Math.abs(sw) * 0.9, u0 = 0.5 + sw * 0.055, dp = depth * (1 + sw * 0.25);
            for (let x = xL; x <= xR; x++) {
              const u = (x - xL) / W, uw = u < u0 ? 0.5 * u / u0 : 0.5 + 0.5 * (u - u0) / (1 - u0), s = Math.sin(Math.PI * uw);
              yT[x] = ey + sag * s + lift; yB[x] = yT[x] + 1.5 + thick * Math.pow(s, 0.35); yF[x] = yT[x] - dp * Math.pow(s, 0.6);
            }

            // Heavy articulated steel chains / hydraulic cables
            const drawChain = (x0, y0, x1, y1) => {
              let step = 0;
              line(g, x0, y0, x1, y1, (x, y) => {
                put(d, n, x, y, (step & 1) ? ST[5] : ST[2]);
                put(d, n, x, y + 1, SEAM);
                step++;
              });
            };
            drawChain(7, ay, xL, Math.round(yT[xL]));
            drawChain(n - 8, ay, xR, Math.round(yT[xR]));

            // Inner cradle armored backing
            for (let x = xL; x <= xR; x++) {
              const f0 = Math.round(yF[x]), t0y = Math.round(yT[x]);
              for (let y = f0; y < t0y; y++) put(d, n, x, y, y === f0 ? (surge ? RM[3] : ST[4]) : y === f0 + 1 ? ST[2] : ST[1]);
            }

            // Pilot / Subject inside the mecha sling
            if (plK === 'Mecha Hound') {
              const cx = at(0.5), cy = mid(cx) - 1;
              for (let y = cy - 3; y <= cy + 2; y++) for (let x = cx - 7; x <= cx + 7; x++) {
                const q = ((x - cx) / 6.2) ** 2 + ((y - cy) / 2.8) ** 2;
                if (q <= 1.15 && y < top(x)) {
                  const rim = y === cy - 3 || q > 0.78;
                  put(d, n, x, y, q > 0.9 ? SEAM : rim ? ST[4] : ((x - cx) % 4 === 0 ? ST[1] : ST[3]));
                }
              }
              const hx0 = cx + dir * 4;
              for (let dy = -3; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) {
                if (Math.abs(dx) + Math.abs(dy) <= 3) put(d, n, hx0 + dx, cy - 1 + dy, dy === -3 ? RM[2] : ST[3]);
              }
              // Angular cyber-ears & glowing tungsten visor slit
              put(d, n, hx0 - 2, cy - 4, ST[4]); put(d, n, hx0 - 2, cy - 5, RM[2]);
              put(d, n, hx0 + 2, cy - 4, ST[4]); put(d, n, hx0 + 2, cy - 5, RM[2]);
              put(d, n, hx0 + dir, cy - 1, RM[3]); put(d, n, hx0 + dir * 2, cy - 1, RM[2]);
              // Segmented steel tail with glowing tip
              for (let q = 0; q < 5; q++) put(d, n, cx - dir * 5, top(cx - dir * 5) + q, q === 4 ? RM[3] : (q & 1 ? ST[4] : ST[2]));
            } else if (plK === 'Armored Pilot') {
              for (let x = Math.min(at(0.18), at(0.84)); x <= Math.max(at(0.18), at(0.84)); x++) {
                const p = flip ? (xR - x) / W : (x - xL) / W, m = mid(x);
                const h = p < 0.5 ? 2.4 + Math.sin(Math.PI * clamp((p - 0.16) / 0.34, 0, 1)) : 1.2 + 2.0 * Math.exp(-(((p - 0.68) / 0.08) ** 2));
                const y0 = Math.round(m - h);
                put(d, n, x, y0 - 1, SEAM);
                for (let y = y0; y < top(x); y++) {
                  const plate = ((x & 3) === 0);
                  put(d, n, x, y, y === y0 ? RM[3] : plate ? ST[1] : ST[4]);
                }
              }
              // Glowing chest reactor node
              const chx = at(0.35), chy = mid(chx) - 1;
              put(d, n, chx, chy, RM[3]); put(d, n, chx + dir, chy, RM[2]);
              // Faceted pilot helmet with dark contour & blazing specular visor
              const hxp = at(0.13), hy = mid(hxp) - 2;
              for (let dy = -3; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
                const q = dx * dx + dy * dy;
                if (q <= 9) put(d, n, hxp + dx, hy + dy, q > 5 ? SEAM : dy === -2 ? ST[5] : ST[4]);
              }
              put(d, n, hxp + dir, hy, RM[3]); put(d, n, hxp + dir, hy - 1, RM[3]); put(d, n, hxp + dir * 2, hy, RM[2]);
            } else {
              // Hovering Titanium Drone Core
              const cx = at(0.5), hover = Math.round(Math.sin(t * 2.4) * 1.1);
              const cy = mid(cx) - 2 + hover;
              for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
                const q = (dx / 4) ** 2 + (dy / 3) ** 2;
                if (q <= 1) {
                  put(d, n, cx + dx, cy + dy, q > 0.72 ? SEAM : dy < -1 ? ST[5] : dy === 0 ? ST[2] : ST[3]);
                }
              }
              // Dual blazing optical sensor core + stabilizer wings
              put(d, n, cx - 1, cy, RM[3]); put(d, n, cx, cy, RM[3]); put(d, n, cx + 1, cy, RM[2]);
              put(d, n, cx - 5, cy, ST[4]); put(d, n, cx + 5, cy, ST[4]);
              put(d, n, cx - 6, cy - 1, RM[2]); put(d, n, cx + 6, cy - 1, RM[2]);
              // Micro thruster glow underneath
              if ((Math.floor(t * 12) & 1) === 0) put(d, n, cx, cy + 4, RM[2]);
            }

            // Heavy chamfered armored gunmetal sling front slabs with sweeping specular & bright tungsten rim light!
            const sheenX = xL + ((t * 14) % (W + 14)) - 7;
            for (let x = xL; x <= xR; x++) {
              const y0 = Math.round(yT[x]), y1 = Math.round(yB[x]);
              const segPos = (x - xL) % 6;
              const isSeam = segPos === 0 || x === xR;
              const isChamfer = segPos === 1 || segPos === 5;
              const sheen = Math.abs(x - sheenX) < 2.2;
              for (let y = y0; y <= y1; y++) {
                let c;
                if (y === y0) c = (isSeam || surge) ? RM[3] : (sheen ? ST[5] : RM[2]); // blazing tungsten top rim
                else if (y === y1) c = SEAM;
                else if (isSeam) c = (y === y0 + 2) ? RM[2] : SEAM; // bolted armor seam with molten/tungsten micro-glow
                else if (y === y0 + 1) c = sheen ? ST[5] : ST[4]; // upper chamfer bevel highlight
                else if (y === y1 - 1) c = ST[1]; // lower chamfer shadow
                else if (isChamfer) c = segPos === 1 ? ST[4] : ST[2];
                else c = sheen ? ST[4] : ST[3];
                put(d, n, x, y, c);
              }
              // Armored shock-absorber fins hanging along bottom rib
              if (x > xL + 2 && x < xR - 2 && segPos === 3) {
                put(d, n, x, y1 + 1, ST[3]);
                put(d, n, x, y1 + 2, surge ? RM[3] : RM[2]);
              }
            }

            // Live drag targeting arc-beam
            if (g.input.down && g.input.inside) {
              const tx = Math.round(g.input.x * n), ty = Math.round(g.input.y * n);
              const ancX = tx < 25 ? 7 : n - 8;
              line(g, ancX, ay, tx, ty, (x, y) => put(d, n, x, y, ((x + y + pPhase) & 1) ? RM[3] : RM[1]));
              put(d, n, tx - 1, ty, RM[3]); put(d, n, tx + 1, ty, RM[3]); put(d, n, tx, ty - 1, RM[3]); put(d, n, tx, ty + 1, RM[3]);
            }

            // Bouncing hot tungsten welding sparks
            for (let i = sparks.length - 1; i >= 0; i--) {
              const sp = sparks[i], a = t - sp.t0; if (a > 0.85) { sparks.splice(i, 1); continue; }
              const sx = Math.round(sp.x + sp.vx * a);
              let sy = sp.y + sp.vy * a + 48 * a * a;
              if (sy > 42) sy = 42 - Math.abs(sy - 42) * 0.45;
              put(d, n, sx, Math.round(sy), a < 0.35 ? RM[3] : a < 0.6 ? RM[2] : RM[1]);
            }
          };
        }

        // ---- LEGENDARY 2: HEXWEAVE CRADLE (Futuristic · Nano-Hex Lattice) ----
        const spK = LR.pick(['Plasma Cyan', 'Solarpunk Gold', 'Quantum Violet']);
        const chK = LR.pick(['Holo-Dome', 'Maglev Deck', 'Orbital Bay']);
        const ocK = LR.pick(['Holo-Cat', 'Stasis Sleeper', 'Floating Core']);
        T(g, 'Spectrum', spK); T(g, 'Chamber', chK); T(g, 'Occupant', ocK);

        const HP = {
          'Plasma Cyan': {
            void: ['#050a18', '#0a162e', '#12284e'],
            hex: ['#0e527a', '#1eb4e4', '#8cf4ff', '#eeffff'],
            acc: ['#b82868', '#ff549e', '#ffc2de'],
            pyl: ['#142038', '#2c446e', '#628ac0'],
          },
          'Solarpunk Gold': {
            void: ['#061216', '#0c2228', '#14383e'],
            hex: ['#166e56', '#38d094', '#f8dc60', '#fffce0'],
            acc: ['#b86214', '#ffa82c', '#ffe498'],
            pyl: ['#142c2a', '#2c5850', '#6ca492'],
          },
          'Quantum Violet': {
            void: ['#090618', '#150e32', '#261856'],
            hex: ['#5c22b4', '#b458ff', '#eeb4ff', '#fff2ff'],
            acc: ['#147ca8', '#3ce0ff', '#d4faff'],
            pyl: ['#1e163a', '#3c2e6c', '#7c6ab4'],
          },
        }[spK];
        const VD = pal(HP.void), HX = pal(HP.hex), AC = pal(HP.acc), PY = pal(HP.pyl);

        // Precompute futuristic chamber + nano-hex lattice seam lookup table (zero per-frame trig)
        const bg = new Uint32Array(n * n), BL = { n, d: bg };
        grad(BL, 0, 38, VD);
        // Reflective holo-deck floor
        for (let y = 38; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, fy = y - 38;
          const lineF = fy === 0 || fy === 4 || fy === 9;
          bg[i] = fy === 0 ? HX[1] : lineF ? VD[2] : VD[fy > 6 ? 0 : 1];
        }

        // Precompute exact 6x8 pixel-perfect honeycomb nano-hex lattice alcove (never wallpaper edge-to-edge)
        const HEX6 = ['#.....', '.#...#', '..#.#.', '...#..', '...#..', '..#.#.', '.#...#', '#.....'];
        const HEX4 = ['#...', '.#.#', '..#.', '..#.', '.#.#', '#...'];
        const seamPx = [];
        for (let y = 1; y < 37; y++) for (let x = 6; x < n - 6; x++) {
          const dx = (x - 24.5) / 18, dy = (y - 19) / 16;
          const rad = Math.hypot(dx, dy);
          let inAlcove = false;
          if (chK === 'Holo-Dome') {
            inAlcove = rad < 0.98 && (rad > 0.45 || y < 14);
          } else if (chK === 'Maglev Deck') {
            inAlcove = (Math.abs(dx) > 0.36 && y > 3 && y < 35) || (y > 25 && rad < 0.98);
          } else {
            inAlcove = rad > 0.56 && rad < 1.06;
          }
          // Compute true hex cell coords for clean cell-by-cell organic silhouette dropout
          const hy = Math.floor(y / 4), hx0 = Math.floor((x + (hy & 1) * 3) / 6);
          const cellKeep = K.hash(hx0, hy, 91) > (rad > 0.85 ? 0.45 : 0.08);
          if (inAlcove && cellKeep) {
            const i = y * n + x;
            const isSeam = HEX6[y % 8][x % 6] === '#';
            const id = hy * 13 + hx0;
            if (isSeam) {
              bg[i] = HX[0];
              seamPx.push([i, x, y, id]);
            } else {
              bg[i] = (id & 1) ? VD[1] : VD[2];
            }
          }
        }

        // Chamber-specific architectural accents
        if (chK === 'Holo-Dome') {
          put(bg, n, 24, 2, HX[3]); put(bg, n, 25, 2, HX[3]); put(bg, n, 24, 3, HX[2]); put(bg, n, 25, 3, HX[2]);
        } else if (chK === 'Maglev Deck') {
          // Twin glowing horizontal maglev rails + emitter ring on floor
          for (let x = 6; x < n - 6; x++) {
            put(bg, n, x, 11, HX[0]); put(bg, n, x, 35, HX[1]);
          }
          for (let dx = -10; dx <= 10; dx++) {
            const ry = Math.round(42 + Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.25);
            put(bg, n, 25 + dx, ry, HX[2]);
            put(bg, n, 25 + dx, 84 - ry, HX[1]);
          }
        } else {
          // Orbital Bay: starry space + luminous curved exoplanet arc + orbiting hex satellite
          for (let k = 0; k < 14; k++) {
            const sx = LR.int(12, 37), sy = LR.int(6, 20);
            if (Math.hypot((sx - 24.5) / 14, (sy - 17) / 11) < 0.85) put(bg, n, sx, sy, HX[2]);
          }
          for (let x = 13; x <= 36; x++) {
            const py = Math.round(25 - Math.sqrt(Math.max(0, 210 - (x - 24.5) * (x - 24.5))) * 0.45);
            if (py >= 14 && py <= 26) {
              put(bg, n, x, py, HX[3]);
              put(bg, n, x, py + 1, AC[1]);
            }
          }
        }

        // Left & right floating anti-grav maglev pylons
        const drawMagPylon = (side) => {
          const x0 = side < 0 ? 1 : n - 6, x1 = side < 0 ? 5 : n - 2;
          const inner = side < 0 ? x1 : x0;
          // Deck emitter pad
          for (let x = x0; x <= x1; x++) { put(bg, n, x, 41, PY[1]); put(bg, n, x, 40, HX[2]); }
          // Floating segmented tower (levitating above pad)
          for (let y = 5; y <= 36; y++) {
            if (y === 19 || y === 29) continue; // anti-grav hover gaps!
            for (let x = x0; x <= x1; x++) {
              const di = Math.abs(x - inner);
              bg[y * n + x] = di === 0 ? HX[2] : di === 1 ? PY[2] : di === 4 ? PY[0] : PY[1];
            }
          }
          // Glowing anchor node at ay
          for (let dy = -1; dy <= 1; dy++) { put(bg, n, inner, ay + dy, HX[3]); put(bg, n, inner - side, ay + dy, AC[1]); }
        };
        drawMagPylon(-1); drawMagPylon(1);

        // Self-assembling floating hex shards orbiting beneath the cradle
        const shards = [];
        for (let k = 0; k < 7; k++) shards.push({ u: 0.14 + k * 0.12, ph: k * 1.1, drop: 3 + (k % 3) * 2 });
        let pulseWave = null;
        let focusX = 25, focusY = 20;

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapCnt++;
            swVel += (tp.x < 0.5 ? 2.5 : -2.5);
            pulseWave = { x: tp.x * n, y: tp.y * n, t0: t };
            for (let k = 0; k < 8; k++) {
              const a = (k / 8) * TAU + K.hash(tapCnt, k, 17);
              motes.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 14, vy: Math.sin(a) * 12, t0: t });
            }
          }
          if (g.input.down && g.input.inside) {
            focusX = g.input.x * n; focusY = g.input.y * n;
            swVel += ((g.input.x - 0.5) * 2.2 - swAngle) * 11 * dt;
          } else {
            focusX = 25 + Math.sin(t * 0.9) * 15; focusY = 19 + Math.cos(t * 0.7) * 5;
          }
          swVel += (-swAngle * 5.0 + Math.sin(t * 1.2) * 1.3) * dt;
          swVel *= Math.exp(-1.9 * dt);
          swAngle = clamp(swAngle + swVel * dt, -1.45, 1.45);
          const sw = swAngle;

          d.set(bg);

          // Fast animated energy pulse wave across precomputed nano-hex lattice seams
          const wavePos = (t * 18) % 64 - 8;
          const pwAge = pulseWave ? t - pulseWave.t0 : 9;
          const pwRad = pwAge * 36;
          for (let k = 0; k < seamPx.length; k++) {
            const [idx, sx, sy, id] = seamPx[k];
            const dw = Math.abs((sx + sy * 0.5) - wavePos);
            let lit = dw < 3.5 ? 2 : dw < 7.5 ? 1 : 0;
            if (pwAge < 1.1) {
              const pr = Math.abs(Math.hypot(sx - pulseWave.x, sy - pulseWave.y) - pwRad);
              if (pr < 3.2) lit = 3;
            }
            if (g.input.down && g.input.inside && Math.abs(sx - focusX) < 6 && Math.abs(sy - focusY) < 6) lit = 3;
            if (lit === 3) d[idx] = AC[2];
            else if (lit === 2) d[idx] = HX[3];
            else if (lit === 1) d[idx] = HX[2];
            else if (((id + (t * 2 | 0)) % 9) === 0) d[idx] = HX[1];
          }

          // Anti-grav hover-gap pulses on pylons
          const hovCol = ((t * 6 | 0) & 1) ? HX[3] : HX[2];
          for (let x = 2; x <= 4; x++) { put(d, n, x, 19, hovCol); put(d, n, x, 29, hovCol); put(d, n, n - 1 - x, 19, hovCol); put(d, n, n - 1 - x, 29, hovCol); }

          // Nano-hex hammock catenary
          const lift = -Math.abs(sw) * 0.9, u0 = 0.5 + sw * 0.055, dp = depth * (1 + sw * 0.25);
          for (let x = xL; x <= xR; x++) {
            const u = (x - xL) / W, uw = u < u0 ? 0.5 * u / u0 : 0.5 + 0.5 * (u - u0) / (1 - u0), s = Math.sin(Math.PI * uw);
            yT[x] = ey + sag * s + lift; yB[x] = yT[x] + 1.5 + thick * Math.pow(s, 0.35); yF[x] = yT[x] - dp * Math.pow(s, 0.6);
          }

          // Hard-light tether beams from maglev pylons
          let tStep = 0;
          const pTick = (t * 14) | 0;
          line(g, 5, ay, xL, Math.round(yT[xL]), (x, y) => { put(d, n, x, y, ((tStep++ + pTick) & 3) === 0 ? HX[3] : HX[2]); });
          line(g, n - 6, ay, xR, Math.round(yT[xR]), (x, y) => { put(d, n, x, y, ((tStep++ + pTick) & 3) === 0 ? HX[3] : HX[2]); });

          // Inner translucent dark-glass lattice wall
          for (let x = xL; x <= xR; x++) {
            const f0 = Math.round(yF[x]), t0y = Math.round(yT[x]);
            for (let y = f0; y < t0y; y++) put(d, n, x, y, y === f0 ? HX[2] : (((x + y) & 3) === 0 ? HX[0] : VD[1]));
          }

          // Futuristic Occupant
          if (ocK === 'Holo-Cat') {
            const cx = at(0.5), cy = mid(cx) - 1;
            for (let y = cy - 3; y <= cy + 2; y++) for (let x = cx - 6; x <= cx + 6; x++) {
              const q = ((x - cx) / 5.8) ** 2 + ((y - cy) / 2.8) ** 2;
              if (q <= 1.15 && y < top(x)) {
                put(d, n, x, y, q > 0.72 ? HX[3] : ((x + y) & 1) ? HX[1] : VD[2]);
              }
            }
            const hx0 = cx + dir * 4;
            for (let dy = -3; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy <= 5) put(d, n, hx0 + dx, cy - 1 + dy, dx * dx + dy * dy >= 4 ? HX[3] : HX[1]);
            }
            put(d, n, hx0 - 2, cy - 4, HX[3]); put(d, n, hx0 + 2, cy - 4, HX[3]);
            put(d, n, hx0 + dir, cy - 1, AC[2]); // glowing neon eye
            for (let q = 0; q < 5; q++) put(d, n, cx - dir * 5, top(cx - dir * 5) + q, q === 4 ? AC[2] : HX[2]);
          } else if (ocK === 'Stasis Sleeper') {
            for (let x = Math.min(at(0.18), at(0.84)); x <= Math.max(at(0.18), at(0.84)); x++) {
              const p = flip ? (xR - x) / W : (x - xL) / W, m = mid(x);
              const h = p < 0.5 ? 2.2 + Math.sin(Math.PI * clamp((p - 0.16) / 0.34, 0, 1)) : 1.1 + 1.8 * Math.exp(-(((p - 0.68) / 0.08) ** 2));
              const y0 = Math.round(m - h);
              for (let y = y0; y < top(x); y++) put(d, n, x, y, y === y0 ? HX[3] : (p < 0.5 ? HX[1] : VD[2]));
            }
            const hxp = at(0.13), hy = mid(hxp) - 2;
            for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) put(d, n, hxp + dx, hy + dy, dy < 0 ? HX[3] : HX[2]);
            put(d, n, hxp + dir, hy, AC[2]);
            // Shimmering stasis canopy arc overhead
            for (let x = xL + 4; x <= xR - 4; x += 2) {
              const u = (x - xL) / W, cyA = Math.round(yF[x] - 2 - Math.sin(Math.PI * u) * 3);
              put(d, n, x, cyA, ((x + pTick) & 3) === 0 ? HX[3] : HX[1]);
            }
          } else {
            // Levitating Quantum Octahedral Core inside rotating hex ring
            const cx = at(0.5), cy = mid(cx) - 3 + Math.round(Math.sin(t * 2.5) * 1.1);
            for (let k = 0; k < 12; k++) {
              const ang = t * 1.8 + (k / 12) * TAU;
              put(d, n, Math.round(cx + Math.cos(ang) * 6), Math.round(cy + Math.sin(ang) * 2.4), (k & 1) ? HX[2] : AC[1]);
            }
            for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
              const m = Math.abs(dx) + Math.abs(dy);
              if (m <= 3) put(d, n, cx + dx, cy + dy, m === 0 ? HX[3] : m === 1 ? AC[2] : m === 2 ? HX[2] : HX[1]);
            }
          }

          // Nano-Hex Lattice woven front sling wall using exact 4x6 honeycomb mesh + travelling pulse
          const slingWave = xL + ((t * 16) % (W + 10)) - 5;
          for (let x = xL; x <= xR; x++) {
            const y0 = Math.round(yT[x]), y1 = Math.round(yB[x]);
            const lx = x - xL;
            const waveDist = Math.abs(x - slingWave);
            const waveHot = waveDist < 2.2 || (pwAge < 0.8 && Math.abs(Math.hypot(x - pulseWave.x, y0 - pulseWave.y) - pwRad) < 3.2);
            const waveWarm = waveDist < 5.0;
            for (let y = y0; y <= y1; y++) {
              const ly = y - y0;
              const isHex = HEX4[ly % 6][lx % 4] === '#';
              if (y === y0) {
                put(d, n, x, y, waveHot ? AC[2] : HX[3]);
              } else if (y === y1) {
                put(d, n, x, y, waveHot ? HX[3] : HX[1]);
              } else if (isHex) {
                put(d, n, x, y, waveHot ? AC[2] : waveWarm ? HX[3] : HX[2]);
              } else {
                put(d, n, x, y, waveHot ? HX[0] : VD[0]);
              }
            }
          }

          // Floating self-assembling detached hex cells oscillating beneath the sling + floor glow reflection
          for (const sh of shards) {
            const sx = at(sh.u);
            const bob = Math.sin(t * 2.6 + sh.ph) * 1.4;
            const sy = Math.round(yB[clamp(sx, xL, xR)] + sh.drop + bob);
            put(d, n, sx, sy, HX[3]); put(d, n, sx - 1, sy, HX[1]); put(d, n, sx + 1, sy, HX[1]); put(d, n, sx, sy + 1, AC[1]);
            // Reflection shimmer on holo-deck floor
            const ry = clamp(42 + ((sh.drop) >> 1), 39, n - 2);
            put(d, n, sx, ry, HX[1]);
          }

          // Live drag hard-light tractor tether
          if (g.input.down && g.input.inside) {
            const tx = Math.round(g.input.x * n), ty = Math.round(g.input.y * n);
            const mx = at(0.5), my = top(mx);
            line(g, tx, ty, mx, my, (x, y) => put(d, n, x, y, ((x + y + pTick) & 1) ? AC[2] : HX[2]));
            put(d, n, tx - 2, ty, HX[3]); put(d, n, tx + 2, ty, HX[3]); put(d, n, tx, ty - 2, HX[3]); put(d, n, tx, ty + 2, HX[3]);
          }

          // Tap burst self-assembling hex particles
          for (let i = motes.length - 1; i >= 0; i--) {
            const m = motes[i], a = t - m.t0; if (a > 0.85) { motes.splice(i, 1); continue; }
            const mx = Math.round(m.x + m.vx * a), my = Math.round(m.y + m.vy * a);
            put(d, n, mx, my, a < 0.4 ? HX[3] : AC[1]);
            if (a < 0.45) put(d, n, mx + 1, my, HX[2]);
          }
        };
      }

      // ---- STANDARD HAMMOCK (Rich variety across Place, Hour, Sleeper, Weave) ----
      const placeK = chooseW(R, g, 'Garden', [['Garden', 26], ['Palm Beach', 28], ['Pine Camp', 24], ['Orchard', 22]]);
      const hourK = chooseW(R, g, 'Afternoon', [['Afternoon', 22], ['Morning', 20], ['Golden Hour', 26], ['Dusk', 18], ['Moonlit', 14]]);
      const whoRaw = chooseW(R, g, 'Reader', [['Reader', 32], ['Sunhat Nap', 24], ['Cat', 24], ['Sleepy Dog', 12], ['Twin Kittens', 8]]);
      const weaveK = chooseW(R, g, 'Rainbow', [['Rainbow', 22], ['Sailor', 20], ['Sunset', 18], ['Mint', 16], ['Macrame', 14], ['Patchwork', 10]]);
      const catK = R.pick(Object.keys(HM_CATS));
      const drinkK = R.pick(Object.keys(HM_DRINKS));
      const sleeperTrait = whoRaw === 'Cat' ? catK + ' Cat' : whoRaw;
      const rf = rareOf(g, 'Hammock', 'Wind Chime', 'Hummingbird');
      const E = extraOf(g, 'Hammock');
      const garEx = g.home ? 'Bunting' : E.pick(['Bunting', 'Paper Lanterns', 'Flower Vine', 'Sun Catcher', 'None']);
      const propEx = g.home ? 'Flip-Flops' : E.pick(['Flip-Flops', 'Sun Hat', 'Picnic Basket', 'Ukulele', 'Radio']);
      T(g, 'Place', placeK); T(g, 'Hour', hourK); T(g, 'Sleeper', sleeperTrait); T(g, 'Weave', weaveK);
      T(g, 'Garland', garEx); T(g, 'Ground Prop', propEx); T(g, 'Rare Find', rf.label);

      const H = HM_HOURS[hourK], key = hx(H.key), amb = hx(H.amb);
      const Lt = c => mix(hx(c), key, H.kA), Sh = c => mix(hx(c), amb, H.aA);
      const mat = r => ({ s: r.map(Sh), l: r.map(Lt) });
      const SKY = H.sky.map(Lt), HEDGE = H.hedge.map(Lt), FAR = H.far.map(Lt), LEAF = H.leaf.map(Sh);
      const SEA = H.sea.map(Lt), MTN = H.mtn.map(Lt);
      const GND = mat(placeK === 'Palm Beach' ? H.sand : H.grass);
      const BARK = mat(H.bark), ROPE = mat(['#3e342e', '#7e6e58', '#c0ac86', '#f0e0b8']);
      const cloth = HM_WEAVES[weaveK].map(k => mat(HM_CLOTH[k]));
      const SKIN = mat(R.pick(HM_SKIN)), HAIR = mat(R.pick(HM_HAIR));
      const SHIRT = mat(g.home ? HM_SHIRT[0] : R.pick(HM_SHIRT)), SHORTS = mat(R.pick(HM_SHORTS));
      const CAT = mat(HM_CATS[catK]), CAT2 = mat(HM_CATS[catK === 'Ginger' ? 'Cream' : 'Ginger']);
      const DOG = mat(HM_DOGS), DRINK = mat(HM_DRINKS[drinkK]);
      const BOOK = mat(g.home ? HM_BOOKS[0] : R.pick(HM_BOOKS)), PAGE = mat(['#7c766c', '#c4baa4', '#f4ecd6', '#fffcf2']);
      const HAT = mat(HAT_RAMP), CUSH = mat(HM_CLOTH[R.pick(['cream', 'yellow', 'pink', 'teal', 'blue'])]);
      const GLASS = mat(['#4e6670', '#8eaab0', '#cce2e4', '#f4fcfc']), LEMON = mat(HM_DRINKS.Lemonade), STRAW = mat(['#5a1a24', '#b83a3a', '#f0ece0', '#fffcf4']);
      const FRUIT = pal(R.pick([['#c82828', '#f45848'], ['#d8761c', '#f8b840'], ['#e4789c', '#ffc8d8']]));
      const LANTERN = pal(['#a64818', '#f09e30', '#ffe484', '#fffbe0']);

      // Seeded structural layout
      const flip = g.home ? false : R.bool(0.5), dir = flip ? -1 : 1;
      const lw = g.home ? 5 : R.int(4, 6), rw = g.home ? 5 : R.int(4, 6);
      const lx0 = g.home ? -1 : R.int(-2, 0), rx1 = n - (g.home ? -1 : R.int(-2, 0));
      const lIn = lx0 + lw, rIn = rx1 - rw;
      const gy = g.home ? 27 : R.int(25, 29);
      const ayL = g.home ? 14 : R.int(12, 16), ayR = g.home ? 14 : clamp(ayL + R.int(-2, 2), 12, 16);
      const eyL = ayL + 3, eyR = ayR + 3;
      const xL = lIn + 3, xR = rIn - 3, W = xR - xL;
      const sag = g.home ? 11 : R.range(9.5, 12.2), thick = g.home ? 6 : R.range(5, 6.5), depth = g.home ? 8 : R.range(6.8, 8.6);
      const baseY = g.home ? 44 : R.int(42, 45);
      const glassX = g.home ? 37 : R.pick([lIn + 2, rIn - 10, 20, 29]), glassY = g.home ? 48 : R.int(46, 48);

      // Bake static scene in shade (base) and sun-fleck (baseL)
      const base = new Uint32Array(n * n), baseL = new Uint32Array(n * n), L = { n, d: base };
      const wv = R.range(0, TAU);
      grad(L, 0, gy, SKY);
      if (H.night) {
        // Moon & stars in Dusk/Moonlit
        const mx = flip ? 16 : 33, my = 9;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9 && (dx - 2) * (dx - 2) + (dy + 1) * (dy + 1) >= 6) put(base, n, mx + dx, my + dy, LANTERN[3]);
        }
        for (let k = 0; k < 14; k++) put(base, n, R.int(6, n - 7), R.int(1, gy - 8), SKY[2]);
      }

      if (placeK === 'Palm Beach') {
        const seaTop = gy - 8;
        for (let y = seaTop; y < gy; y++) for (let x = 0; x < n; x++) {
          base[y * n + x] = y === seaTop ? SEA[2] : y === gy - 1 ? hx('#f0f4ee') : SEA[y < seaTop + 3 ? 1 : 0];
        }
        for (let i = 0; i < gy * n; i++) baseL[i] = base[i];
        // Warm sandy beach below
        for (let y = gy; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, gr = K.hash(x, y, 17) < 0.14 ? 0 : 1;
          base[i] = GND.s[gr]; baseL[i] = GND.l[gr + 3];
          if (y === gy && ((x + 1) & 1)) { base[i] = GND.l[3]; baseL[i] = GND.l[4]; }
        }
      } else if (placeK === 'Pine Camp') {
        // Misty mountain peaks + lake strip
        for (let x = 0; x < n; x++) {
          const pk1 = gy - 14 + Math.round(Math.abs(((x + 9) % 24) - 12) * 0.75);
          const pk2 = gy - 10 + Math.round(Math.abs(((x + 2) % 18) - 9) * 0.55);
          for (let y = pk1; y < gy - 3; y++) base[y * n + x] = y < pk2 ? MTN[2] : MTN[0];
          for (let y = gy - 3; y < gy; y++) base[y * n + x] = SEA[y === gy - 3 ? 2 : 1];
        }
        for (let i = 0; i < gy * n; i++) baseL[i] = base[i];
        for (let y = gy; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, tuft = K.hash(x, (y + (x & 1)) >> 1, 3) < 0.18;
          base[i] = GND.s[tuft ? 0 : 1]; baseL[i] = GND.l[tuft ? 2 : 3];
        }
      } else {
        // Garden or Orchard: sunny hedge / fence + far lawn
        const hedgeTop = gy - 13 + (g.home ? 0 : R.int(-1, 1));
        for (let x = 0; x < n; x++) {
          const topH = hedgeTop + Math.round(Math.sin(x * 0.45 + wv) * 1.2 + Math.sin(x * 0.17 + wv * 2) * 1.4);
          for (let y = topH; y < gy; y++) {
            const i = y * n + x;
            if (y >= gy - 4) { base[i] = FAR[y < gy - 2 ? 2 : 1]; continue; }
            const blob = K.hash(x >> 1, y >> 1, 7);
            base[i] = y === topH ? HEDGE[3] : y === topH + 1 ? HEDGE[blob < 0.5 ? 3 : 2] : blob < 0.25 ? HEDGE[1] : y > gy - 6 ? HEDGE[0] : HEDGE[2];
          }
        }
        if (placeK === 'Orchard') {
          // Sunny wooden picket fence along the back meadow
          for (let x = 0; x < n; x++) if (x % 3 !== 2) {
            for (let y = gy - 6; y < gy - 2; y++) base[y * n + x] = hx(H.night ? '#6e7688' : '#e6dec8');
          }
        }
        for (let i = 0; i < gy * n; i++) baseL[i] = base[i];
        for (let y = gy; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, tuft = K.hash(x, (y + (x & 1)) >> 1, 3) < 0.16;
          base[i] = GND.s[tuft ? 0 : 1]; baseL[i] = GND.l[tuft ? 3 : 4];
          if (y === gy && (x & 1)) { base[i] = FAR[0]; baseL[i] = FAR[0]; }
        }
      }

      // Trunks (Palm curves subtly with rings; Pine is straight dark bark; Garden/Orchard oak has root flare & bough)
      const drawTrunk = (x0, w, sx) => {
        for (let y = 0; y <= baseY; y++) {
          const bend = placeK === 'Palm Beach' ? Math.round(Math.sin(y * 0.08) * 1.6) * sx : 0;
          const flare = placeK === 'Palm Beach' ? Math.max(0, (y - (baseY - 2))) : Math.max(0, y - (baseY - 3));
          const a = x0 + bend - flare, b = x0 + bend + w + flare;
          for (let x = a; x < b; x++) {
            if (x < 0 || x >= n) continue;
            const i = y * n + x, f = (x - a) / Math.max(1, b - a - 1);
            let k = f < 0.25 ? 3 : f > 0.7 ? 1 : 2;
            if (placeK === 'Palm Beach' && y % 4 === 0) k = Math.max(0, k - 1);
            else if (K.hash(x, y >> 2, 11) < 0.22 && k > 1) k--;
            if (x === a || x === b - 1) k = Math.max(0, k - 2);
            base[i] = BARK.s[k]; baseL[i] = BARK.l[Math.min(4, k + 2)];
          }
        }
        if (placeK !== 'Palm Beach') {
          const bx = sx > 0 ? x0 + w : x0 - 1;
          for (let q = 0; q < 10; q++) for (let t2 = 0; t2 < 2; t2++) {
            const x = bx + sx * q, y = 10 - Math.round(q * 0.7) + t2;
            if (x < 0 || x >= n || y < 0) continue;
            const i = y * n + x; base[i] = BARK.s[t2 ? 1 : 3]; baseL[i] = BARK.l[t2 ? 2 : 4];
          }
        }
      };
      drawTrunk(lx0, lw, 1); drawTrunk(rIn, rw, -1);

      // Canopy (Palms: arching fronds; Pine: jagged boughs; Garden/Orchard: leafy clumps + fruit in Orchard)
      const LC = K.layer(n);
      if (placeK === 'Palm Beach') {
        for (const [ox, sd] of [[lIn - 1, 1], [rIn, -1]]) {
          for (let f = 0; f < 5; f++) {
            const ang = (f - 2) * 0.32 + (sd < 0 ? Math.PI : 0);
            for (let s = 0; s < 17; s++) {
              const px = Math.round(ox + Math.cos(ang) * s), py = Math.round(2 + Math.sin(ang) * s * 0.45 + s * s * 0.025);
              if (px >= 0 && px < n && py >= 0 && py < 15) {
                LC.d[py * n + px] = LEAF[4];
                if (py + 1 < 15) LC.d[(py + 1) * n + px] = LEAF[2];
                if (py + 2 < 15 && (s & 1)) LC.d[(py + 2) * n + px] = LEAF[0];
              }
            }
          }
        }
        K.commit(L, LC, null);
      } else if (placeK === 'Pine Camp') {
        for (let k = 0; k < 14; k++) {
          const cx = R.range(-2, n + 2), cy = R.range(-2, 6), w = R.int(5, 9);
          for (let dy = 0; dy < 5; dy++) for (let dx = -w + dy; dx <= w - dy; dx++) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            if (x >= 0 && x < n && y >= 0 && y < 13) LC.d[y * n + x] = LEAF[dy === 0 ? 4 : dy > 3 ? 0 : ((x + y) & 1 ? 2 : 1)];
          }
        }
        K.commit(L, LC, null);
      } else {
        const clumps = [];
        for (let k = 0; k < 14; k++) clumps.push([R.range(-4, n + 4), R.range(-4, 5), R.range(4.5, 7.8)]);
        for (let k = 0; k < 5; k++) clumps.push([R.range(2, n - 2), R.range(6, 9), R.range(2.5, 4)]);
        clumps.sort((a, b) => a[1] - b[1]);
        for (const [cx, cy, r] of clumps) {
          K.ell(LC, cx, cy, r, r * 0.62, (x, y, nx, ny) => {
            const tex = K.hash(x >> 1, y >> 1, 21);
            if (ny > 0.55) return LEAF[0];
            if (ny < -0.35 && nx < 0.3) return LEAF[tex < 0.3 ? 3 : 4];
            return LEAF[tex < 0.35 ? 1 : tex < 0.8 ? 2 : 3];
          });
          K.commit(L, LC, null);
        }
        if (placeK === 'Orchard') {
          for (let k = 0; k < 7; k++) {
            const fx = R.int(4, n - 5), fy = R.int(2, 9);
            if (base[fy * n + fx] !== SKY[0]) { put(base, n, fx, fy, FRUIT[1]); put(base, n, fx + 1, fy, FRUIT[0]); put(base, n, fx, fy + 1, FRUIT[0]); }
          }
        }
      }
      for (let i = 0; i < 13 * n; i++) baseL[i] = base[i];

      // Precomputed sun fleck stamps (fast per-frame)
      const flecks = [];
      const addFleck = (x0, y0, r, flat) => {
        const parts = [];
        for (let q = 0; q < 3; q++) parts.push([R.range(-0.7, 0.7) * r, R.range(-0.35, 0.35) * r * flat, r * R.range(0.55, 0.85)]);
        flecks.push({ x0, y0, p: R.range(0, TAU), stamp: bakeFleckStamp(parts, flat) });
      };
      if (!H.night) {
        const nf = g.home ? 12 : R.int(10, 14);
        for (let k = 0; k < nf; k++) { const y0 = R.range(gy - 10, n + 1); addFleck(R.range(-1, n + 1), y0, R.range(2.2, 3.8), y0 > gy ? 0.55 : 0.85); }
        addFleck((xL + xR) / 2 - dir * 5, ((eyL + eyR) / 2) + sag - 3, 4.8, 0.75);
        addFleck(glassX + 3, glassY - 4, 3.5, 0.7);
      }

      // Fireflies / butterflies / gulls / petals
      const critters = [];
      const nCrit = H.night ? 7 : 3;
      for (let k = 0; k < nCrit; k++) critters.push({ x: R.range(6, n - 6), y: R.range(12, n - 8), ph: R.range(0, TAU), sp: R.range(0.8, 1.8) });

      // Dynamic buffers
      const lt = new Uint32Array(n * n), who_ = new Uint8Array(n * n);
      const INK = mat(['#181422', '#282032', '#3a2e42']);
      const yT = new Float32Array(n), yB = new Float32Array(n), yF = new Float32Array(n);
      const ringL = [xL - 2, eyL - 1], ringR = [xR + 2, eyR - 1];
      const at = p => Math.round(flip ? xR - p * W : xL + p * W);
      const stripeW = weaveK === 'Patchwork' ? 4 : 3, stripeOff = R.int(0, 2);
      const clothAt = (x, y = 0) => weaveK === 'Patchwork'
        ? cloth[Math.abs(((x - xL + (y >> 1)) / stripeW | 0) + stripeOff) % cloth.length]
        : cloth[Math.floor((x - xL + stripeOff) / stripeW) % cloth.length];
      const top = x => Math.round(yT[clamp(x, xL, xR)]), mid = x => Math.round((yT[clamp(x, xL, xR)] + yF[clamp(x, xL, xR)]) / 2);

      let rec = false, swAngle = 0, swVel = 0, breathe = 0, clinkT = -9, perkT = -9, tapCnt = 0, windBias = 0;
      const leaves = [];
      const pk = (x, y, M, k, up = 2) => {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= n || y >= n) return;
        const i = y * n + x;
        d[i] = M.s[k];
        lt[i] = M.l[Math.min(M.l.length - 1, k + up)];
        if (rec) who_[i] = 1;
      };

      function sling(sw) {
        const lift = -Math.abs(sw) * 0.9, u0 = 0.5 + sw * 0.055, dp = depth * (1 + sw * 0.28);
        for (let x = xL; x <= xR; x++) {
          const u = (x - xL) / W, uw = u < u0 ? 0.5 * u / u0 : 0.5 + 0.5 * (u - u0) / (1 - u0), s = Math.sin(Math.PI * uw);
          const ey = eyL + (eyR - eyL) * u;
          yT[x] = ey + sag * s + lift; yB[x] = yT[x] + 1 + thick * Math.pow(s, 0.35); yF[x] = yT[x] - dp * Math.pow(s, 0.6);
        }
        for (const [x0, x1, ay] of [[lIn - 2, lIn, ayL], [rIn, rIn + 2, ayR]]) {
          for (let x = x0; x < x1; x++) { pk(x, ay - 1, ROPE, 2, 1); pk(x, ay, ROPE, 1, 2); }
        }
        line(g, lIn, ayL, ringL[0], ringL[1], (x, y) => pk(x, y, ROPE, 1));
        line(g, rIn - 1, ayR, ringR[0], ringR[1], (x, y) => pk(x, y, ROPE, 1));
        for (let k = 0; k < 3; k++) {
          line(g, ringL[0], ringL[1], xL + 1, Math.round(yF[xL + 1] + k * 1.5), (x, y) => pk(x, y, ROPE, 2));
          line(g, ringR[0], ringR[1], xR - 1, Math.round(yF[xR - 1] + k * 1.5), (x, y) => pk(x, y, ROPE, 2));
        }
        for (const [rx, ry] of [ringL, ringR]) { pk(rx, ry, BARK, 0, 1); pk(rx, ry + 1, BARK, 0, 1); }
        for (let x = xL; x <= xR; x++) {
          const f0 = Math.round(yF[x]), t0y = Math.round(yT[x]);
          for (let y = f0; y < t0y; y++) pk(x, y, clothAt(x, y), y === f0 ? 1 : 0);
        }
      }
      function nearWall() {
        for (let x = xL; x <= xR; x++) {
          const y0 = Math.round(yT[x]), y1 = Math.round(yB[x]);
          for (let y = y0; y <= y1; y++) {
            if (weaveK === 'Macrame' && y > y0 && y < y1 && ((x + y) & 1) === 0) { pk(x, y, ROPE, 0, 1); continue; }
            pk(x, y, clothAt(x, y), y === y0 ? 2 : y === y1 ? 0 : 1, y === y1 ? 1 : 2);
          }
          if (x > xL + 3 && x < xR - 3 && (x & 1) === 0) {
            pk(x, y1 + 1, ROPE, 1);
            if (weaveK === 'Macrame' || ((x >> 1) & 1)) pk(x, y1 + 2, ROPE, 0, 2);
            if (weaveK === 'Macrame' && ((x >> 1) & 1)) pk(x, y1 + 3, ROPE, 1, 2);
          }
        }
      }
      function cushion() {
        const cx = at(0.08), cy = mid(cx) - 1;
        for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 4; x <= cx + 4; x++) {
          const nx = (x - cx) / 4.2, ny = (y - cy) / 2.5;
          if (nx * nx + ny * ny > 1 || y >= top(x)) continue;
          pk(x, y, CUSH, ny < -0.3 ? 2 : 1);
        }
      }
      function drawReader(t, sunhat) {
        cushion();
        const b = breathe, perk = t - perkT < 0.8 ? 1 : 0;
        for (let x = Math.min(at(0.17), at(0.86)); x <= Math.max(at(0.17), at(0.86)); x++) {
          const p = flip ? (xR - x) / W : (x - xL) / W, m = mid(x);
          let h, M = SHIRT;
          if (p < 0.5) h = 1.4 + 1.6 * Math.sin(Math.PI * clamp((p - 0.15) / 0.36, 0, 1)) + (p > 0.2 && p < 0.44 ? b : 0);
          else { h = 1 + 2.4 * Math.exp(-(((p - 0.68) / 0.08) ** 2)); M = p < 0.6 ? SHORTS : SKIN; }
          const y0 = Math.round(m - h);
          for (let y = y0; y < top(x); y++) pk(x, y, M, y === y0 ? 2 : y > m + 1 ? 0 : 1);
        }
        const fx = at(0.9), wig = (Math.sin(t * 0.9) > 0.9 || perk) ? 1 : 0;
        for (const [dx, hh] of [[0, 3], [-dir, 2 + wig]]) for (let y = 0; y < hh; y++) pk(fx + dx, mid(fx) - y, SKIN, y === hh - 1 ? 2 : 1);
        const hxp = at(0.11), hy = mid(hxp) - 2;
        if (sunhat) {
          // Wide woven straw sunhat pulled over face + dangling lazy arm over near side
          for (let dx = -5; dx <= 5; dx++) { pk(hxp + dx, Math.round(hy), HAT, Math.abs(dx) > 3 ? 1 : 2, 1); pk(hxp + dx, Math.round(hy + 1), HAT, 1, 1); }
          for (let dy = -3; dy <= -1; dy++) for (let dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 4) pk(hxp + dx, Math.round(hy + dy), dy === -1 ? BOOK : HAT, dy === -3 ? 3 : 2, 1);
          }
          const ax = at(0.38), ay0 = top(ax);
          for (let q = 0; q < 5; q++) { pk(ax, ay0 + q, SKIN, 2, 1); pk(ax + dir, ay0 + q, SKIN, 1, 1); }
        } else {
          for (let y = Math.floor(hy - 4); y <= Math.ceil(hy + 3); y++) for (let x = hxp - 3; x <= hxp + 3; x++) {
            const nx = (x - hxp) / 3.0, ny = (y - hy) / 2.9;
            if (nx * nx + ny * ny > 1) continue;
            if (ny < -0.25 || nx * dir < -0.55) pk(x, y, HAIR, ny < -0.6 ? 2 : 1, 1);
            else pk(x, y, SKIN, ny > 0.6 || nx * dir > 0.7 ? 1 : 2, 1);
          }
          const e = Math.round(hy + 0.5);
          pk(hxp - 1, e, HAIR, 0, 0); pk(hxp + 1, e, HAIR, 0, 0);
          // Open tented book on chest (contrasting cover)
          const bxp = at(0.32), by = mid(bxp) - 2 - b;
          for (let r = 0; r < 5; r++) for (let q = -(r + 1); q < r + 1; q++) {
            const x = bxp + q, y = by - 4 + r;
            if (r === 4 && q > -r - 1 && q < r) pk(x, y, PAGE, 2, 1);
            else pk(x, y, BOOK, q < 0 ? 2 : 1, 1);
          }
        }
      }
      function drawCat(t, cx, M, scale) {
        const cy = mid(cx) - 1, ry = (2.8 + breathe * 0.4) * scale, rx = 6.2 * scale, perk = t - perkT < 0.9 ? 1 : 0;
        const tx = cx - dir * Math.round(5 * scale), flick = (Math.sin(t * 1.9) > 0.55 || perk) ? dir : 0;
        for (let y = 0; y < 6; y++) { pk(tx + (y >= 4 ? flick : 0), top(tx) - 1 + y, M, y === 5 ? 0 : 1, 2); pk(tx + 1 + (y >= 4 ? flick : 0), top(tx) - 1 + y, M, 0, 1); }
        for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + 2); y++) for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          if (nx * nx + ny * ny > 1 || y >= top(x)) continue;
          const stripe = catK === 'Tabby' && ((x + 40) % 3 === 0) && ny > -0.5;
          pk(x, y, M, ny < -0.45 ? 3 : stripe ? 0 : 2, ny < -0.45 ? 1 : 2);
        }
        const hxp = cx + dir * Math.round(4.6 * scale), hy = cy - 1;
        for (let y = Math.floor(hy - 3); y <= Math.ceil(hy + 2); y++) for (let x = hxp - 3; x <= hxp + 3; x++) {
          const nx = (x - hxp) / (2.9 * scale), ny = (y - hy) / (2.5 * scale);
          if (nx * nx + ny * ny > 1 || y >= top(x)) continue;
          pk(x, y, M, ny < -0.35 ? 3 : 2, 1);
        }
        // Crisp tall triangular ears
        for (const ex of [hxp - 2, hxp + 1]) {
          const ey0 = Math.round(hy - 2.6 - perk * 0.5);
          pk(ex, ey0, M, 3, 1); pk(ex + 1, ey0, M, 2, 1);
          pk(ex + (ex < hxp ? 0 : 1), ey0 - 1, M, 2, 1);
          pk(ex + (ex < hxp ? 0 : 1), ey0 - 2, M, 1, 1);
        }
        pk(hxp + dir, Math.round(hy + 0.3), M, 0, 0);
        pk(hxp + dir * 2, Math.round(hy + 0.3), M, 0, 0);
      }
      function drawDog(t) {
        cushion();
        const cx = at(0.48), cy = mid(cx) - 1, perk = t - perkT < 0.9 ? 1 : 0;
        for (let y = cy - 3; y <= cy + 2; y++) for (let x = cx - 7; x <= cx + 7; x++) {
          if (((x - cx) / 7) ** 2 + ((y - cy) / 3.0) ** 2 <= 1 && y < top(x)) pk(x, y, DOG, y < cy - 1 ? 3 : 2, 1);
        }
        // Wagging tail at back
        const tx = cx - dir * 7, wag = Math.round(Math.sin(t * (perk ? 12 : 3.2)) * 1.4);
        for (let q = 0; q < 4; q++) pk(tx - dir * q, cy - 1 - q + wag, DOG, 2, 1);
        // Head + floppy ear + dark snout
        const hx0 = cx + dir * 6, hy0 = cy - 2;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9) pk(hx0 + dx, hy0 + dy, DOG, dy < 0 ? 3 : 2, 1);
        for (let q = 0; q < 4; q++) { pk(hx0 - dir * 2, hy0 - 1 + q, DOG, 0, 1); pk(hx0 - dir, hy0 + q, DOG, 1, 1); }
        pk(hx0 + dir * 3, hy0, INK, 0, 0); pk(hx0 + dir * 3, hy0 + 1, INK, 0, 0);
        pk(hx0 + dir, hy0 - 1, INK, 0, 0);
      }
      function drawProp(t) {
        const bob = (t - clinkT < 0.5) ? Math.round(Math.sin((t - clinkT) * 28) * 1.2) : 0;
        if (placeK === 'Pine Camp' || H.night) {
          // Warm vintage camp lantern with bail handle, dome cap, glass core & soft ground glow
          const lx = glassX + 1, ly = glassY - 7 + bob;
          for (let dx = -3; dx <= 7; dx++) {
            const xx = lx + dx, yy = glassY;
            if (xx >= 0 && xx < n && yy < n) d[yy * n + xx] = mix50(d[yy * n + xx], LANTERN[1]);
          }
          put(d, n, lx + 1, ly, BARK.s[2]); put(d, n, lx + 2, ly - 1, BARK.s[3]); put(d, n, lx + 3, ly, BARK.s[2]);
          for (let dx = 0; dx < 5; dx++) { put(d, n, lx + dx, ly + 1, BARK.s[1]); put(d, n, lx + dx, ly + 6, BARK.s[1]); }
          for (let dy = 2; dy <= 5; dy++) {
            put(d, n, lx, ly + dy, BARK.s[0]); put(d, n, lx + 4, ly + dy, BARK.s[0]);
            for (let dx = 1; dx <= 3; dx++) {
              const c = (dx === 2 && (dy === 3 || dy === 4)) ? LANTERN[3] : LANTERN[dy === 2 ? 1 : 2];
              put(d, n, lx + dx, ly + dy, c); put(lt, n, lx + dx, ly + dy, c);
            }
          }
          return;
        }
        // Lemonade / coconut glass
        for (let q = 0; q < 6; q++) pk(glassX + 6 + (q % 3), glassY + (q > 2 ? 1 : 0), DRINK, 1, 2);
        for (let r = 0; r < GL_SPR.h; r++) for (let q = 0; q < GL_SPR.w; q++) {
          const ch = String.fromCharCode(GL_SPR.c[r * GL_SPR.w + q]), x = glassX + q, y = glassY - GL_SPR.h + 1 + r + bob;
          if (ch === 'g' || ch === 'r') pk(x, y, GLASS, ch === 'r' || q === 0 ? 2 : 1, 1);
          else if (ch === 'd') pk(x, y, DRINK, 1);
          else if (ch === 'D' || ch === 'I') pk(x, y, DRINK, 2, 1);
          else if (ch === 'i') pk(x, y, GLASS, 2, 1);
          else if (ch === 'L') pk(x, y, LEMON, r === 2 ? 2 : 1, 1);
          else if (ch === 's') pk(x, y, STRAW, (r + q) & 1 ? 1 : 2, 1);
        }
      }
      function grassBook() {
        const bx = glassX > n / 2 ? glassX - 9 : glassX + 12, by = glassY;
        for (let r = 0; r < 3; r++) for (let q = -(r + 1); q < r + 1; q++) pk(bx + q, by - 2 + r, BOOK, q < 0 ? 2 : 1, 1);
        for (let q = -2; q < 2; q++) pk(bx + q, by, PAGE, 2, 1);
      }

      const outMinX = Math.max(1, xL - 2), outMaxX = Math.min(n - 2, xR + 2);
      const outMinY = Math.max(1, Math.min(eyL, eyR) - 6), outMaxY = Math.min(n - 2, Math.max(eyL, eyR) + Math.ceil(sag) + 8);

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = tp.x * n, ty = tp.y * n;
          swVel += (tp.x < 0.5 ? 2.5 : -2.5);
          perkT = t;
          if (Math.hypot(tx - (glassX + 3), ty - (glassY - 4)) < 10) clinkT = t;
          for (let k = 0; k < 6; k++) {
            const h1 = K.hash(tapCnt, k, 19), h2 = K.hash(tapCnt, k, 23);
            leaves.push({ x: clamp(tx + (h1 - 0.5) * 14, 3, n - 4), y: clamp(ty - 4 + (h2 - 0.5) * 6, 2, 34), vx: (h1 - 0.5) * 12, vy: 5 + h2 * 6, c: placeK === 'Orchard' ? FRUIT[k & 1] : (H.night ? LANTERN[2] : LEAF[3 + (k & 1)]), t0: t });
          }
        }
        if (g.input.down && g.input.inside) {
          const target = (g.input.x - 0.5) * 2.3;
          swVel += (target - swAngle) * 13 * dt;
          windBias += ((g.input.x - 0.5) * 6 - windBias) * Math.min(1, 8 * dt);
          if ((Math.floor(t * 14) & 1) === 0 && leaves.length < 18) {
            leaves.push({ x: g.input.x * n, y: g.input.y * n, vx: windBias * 2, vy: 4, c: H.night ? LANTERN[3] : SKY[2], t0: t });
          }
        } else {
          windBias *= Math.exp(-3 * dt);
        }
        swVel += (-swAngle * 5.2 + Math.sin(t * 1.25) * 1.6) * dt;
        swVel *= Math.exp(-1.8 * dt);
        swAngle = clamp(swAngle + swVel * dt, -1.5, 1.5);
        const sw = swAngle;
        breathe = Math.sin(t * 1.5) > 0.2 ? 1 : 0;

        d.set(base); lt.set(baseL);
        // Hammock shadow on ground
        const shY = baseY + 1, sx = Math.round(sw * 1.5);
        for (let x = xL + 2; x <= xR - 2; x++) {
          const hh = 1 + Math.round(2 * Math.sin(Math.PI * (x - xL) / W)), xx = x + sx;
          if (xx < 0 || xx >= n) continue;
          for (let y = shY; y < Math.min(n, shY + hh); y++) { const i = y * n + xx; d[i] = GND.s[0]; lt[i] = GND.s[1]; }
        }
        sling(sw);
        who_.fill(0); rec = true;
        if (whoRaw === 'Reader') drawReader(t, false);
        else if (whoRaw === 'Sunhat Nap') drawReader(t, true);
        else if (whoRaw === 'Cat') { cushion(); drawCat(t, at(0.5), CAT, 1); }
        else if (whoRaw === 'Twin Kittens') { cushion(); drawCat(t, at(0.36), CAT, 0.72); drawCat(t, at(0.66), CAT2, 0.72); }
        else drawDog(t);
        rec = false;
        // Tight bounding-box outline round sleeper (fast!)
        for (let y = outMinY; y <= outMaxY; y++) {
          const row = y * n;
          for (let x = outMinX; x <= outMaxX; x++) {
            const i = row + x;
            if (who_[i] || !(who_[i - 1] || who_[i + 1] || who_[i - n] || who_[i + n])) continue;
            d[i] = INK.s[0]; lt[i] = INK.l[1];
          }
        }
        nearWall();
        drawProp(t);
        if (whoRaw === 'Cat' || whoRaw === 'Twin Kittens') grassBook();

        // Fast precomputed sun fleck stamping (or warm string lights in Dusk/Moonlit)
        if (!H.night) {
          for (const f of flecks) {
            const fx = Math.round(f.x0 + 1.3 * Math.sin(t * 0.55 + f.p) + windBias * 0.6);
            const fy = Math.round(f.y0 + 0.6 * Math.sin(t * 0.8 + f.p * 3));
            const st = f.stamp;
            for (let j = 0; j < st.length; j += 3) {
              const x = fx + st[j], y = fy + st[j + 1];
              if (x < 0 || x >= n || y < 0 || y >= n) continue;
              const i = y * n + x;
              if (lt[i] !== d[i]) d[i] = st[j + 2] === 2 ? lt[i] : mix50(d[i], lt[i]);
            }
          }
        } else {
          // Warm fairy string lights slung between the trees
          for (let x = lIn; x < rIn; x++) {
            const u = (x - lIn) / Math.max(1, rIn - lIn);
            const y = Math.round(10 + Math.sin(Math.PI * u) * 3.5);
            put(d, n, x, y, BARK.s[0]);
            if ((x - lIn) % 5 === 2) {
              put(d, n, x, y + 1, LANTERN[3]);
              put(d, n, x - 1, y + 1, mix50(d[(y + 1) * n + x - 1], LANTERN[1]));
              put(d, n, x + 1, y + 1, mix50(d[(y + 1) * n + x + 1], LANTERN[1]));
              put(d, n, x, y + 2, mix50(d[(y + 2) * n + x], LANTERN[1]));
            }
          }
        }

        // Ambient critters (fireflies at night, tiny butterflies/motes by day)
        for (const c of critters) {
          const cx = Math.round(c.x + Math.sin(t * c.sp + c.ph) * 4 + windBias * 0.4);
          const cy = Math.round(c.y + Math.cos(t * c.sp * 1.3 + c.ph) * 2.5);
          if (H.night) {
            if (Math.sin(t * 3.2 + c.ph) > -0.1) { put(d, n, cx, cy, LANTERN[3]); put(d, n, cx + 1, cy, mix50(d[clamp(cy, 0, n - 1) * n + clamp(cx + 1, 0, n - 1)], LANTERN[2])); }
          } else {
            const wing = (Math.floor(t * 7 + c.ph) & 1);
            put(d, n, cx, cy, LANTERN[2]); put(d, n, cx + 1, cy - wing, PAGE.l[3]);
          }
        }
        // Tapped/dragged falling leaves & petals
        for (let i = leaves.length - 1; i >= 0; i--) {
          const lf = leaves[i], a = t - lf.t0; if (a > 1.3) { leaves.splice(i, 1); continue; }
          const lx = Math.round(lf.x + lf.vx * a + Math.sin(a * 7 + i) * 1.4), ly = Math.round(lf.y + lf.vy * a);
          put(d, n, lx, ly, lf.c); put(d, n, lx + 1, ly, lf.c);
        }
        // Drifting Z's
        const hp = (whoRaw === 'Cat' || whoRaw === 'Twin Kittens') ? at(0.5) + dir * 4 : whoRaw === 'Sleepy Dog' ? at(0.55) + dir * 4 : at(0.11);
        const hyz = mid(hp) - 7;
        for (let k = 0; k < 2; k++) {
          const a = ((t + k * 1.6) % 3.2) / 3.2;
          if (a > 0.85) continue;
          const zx = Math.round(hp + dir * (1 + a * 5) + Math.sin(a * 6 + k) * 0.8), zy = Math.round(hyz - a * 8);
          K.blit(g, ZZ, zx - 1, zy, { '#': PAGE.l[2], o: LEAF[1] });
        }
        // Extra diversity traits (Garland & Ground Prop)
        if (garEx !== 'None') {
          const flC = [hx('#f05c68'), hx('#f8cc48'), hx('#54b4d4'), hx('#f498b8')];
          const gxA = lIn + 1, gxB = rIn - 1;
          for (let x = gxA; x <= gxB; x++) {
            const u = (x - gxA) / Math.max(1, gxB - gxA);
            const yy = Math.round(5 + Math.sin(u * Math.PI) * 3.5);
            if (garEx === 'Bunting') {
              put(d, n, x, yy, hx('#4a3c30'));
              if ((x - gxA) % 5 === 2) {
                const fc = flC[((x - gxA) / 5 | 0) & 3];
                put(d, n, x - 1, yy + 1, fc); put(d, n, x, yy + 1, fc); put(d, n, x + 1, yy + 1, fc);
                put(d, n, x, yy + 2, fc);
              }
            } else if (garEx === 'Paper Lanterns') {
              put(d, n, x, yy, hx('#46382c'));
              if ((x - gxA) % 7 === 3) {
                const lc = flC[((x - gxA) / 7 | 0) & 3];
                put(d, n, x - 1, yy + 1, lc); put(d, n, x, yy + 1, hx('#fff4c4')); put(d, n, x + 1, yy + 1, lc);
                put(d, n, x - 1, yy + 2, lc); put(d, n, x, yy + 2, lc); put(d, n, x + 1, yy + 2, lc);
              }
            } else if (garEx === 'Flower Vine') {
              put(d, n, x, yy, hx('#3a7a38'));
              if ((x - gxA) % 4 === 1) put(d, n, x, yy + 1, ((x & 2) ? hx('#ffd860') : hx('#ff98b4')));
            } else if (garEx === 'Sun Catcher') {
              if (x === ((gxA + gxB) >> 1)) {
                const scY = yy + 2, sw = Math.sin(t * 2.4) > 0.3 ? 1 : 0;
                put(d, n, x, yy, hx('#d8b860')); put(d, n, x, yy + 1, hx('#d8b860'));
                put(d, n, x + sw, scY, hx('#fff8c4')); put(d, n, x - 1 + sw, scY + 1, hx('#84e2f8')); put(d, n, x + 1 + sw, scY + 1, hx('#ff98b8'));
                put(d, n, x + sw, scY + 2, hx('#ffe268'));
              }
            }
          }
        }
        const px1 = glassX > n / 2 ? lIn + 5 : rIn - 7, py1 = baseY + 1;
        if (propEx === 'Flip-Flops') {
          const fc = hx('#48b4d8'), st = hx('#ff7478');
          for (const [ox1, oy1] of [[0, 0], [4, 1]]) {
            put(d, n, px1 + ox1, py1 + oy1, fc); put(d, n, px1 + ox1 + 1, py1 + oy1, fc); put(d, n, px1 + ox1 + 2, py1 + oy1, fc);
            put(d, n, px1 + ox1 + 1, py1 + oy1 - 1, st); put(d, n, px1 + ox1, py1 + oy1 + 1, fc); put(d, n, px1 + ox1 + 1, py1 + oy1 + 1, fc);
          }
        } else if (propEx === 'Sun Hat') {
          for (let dx1 = -3; dx1 <= 3; dx1++) put(d, n, px1 + dx1, py1 + 1, hx('#e6c478'));
          for (let dx1 = -2; dx1 <= 2; dx1++) put(d, n, px1 + dx1, py1, hx('#d85058'));
          for (let dx1 = -1; dx1 <= 1; dx1++) put(d, n, px1 + dx1, py1 - 1, hx('#f4dc98'));
        } else if (propEx === 'Picnic Basket') {
          for (let dy1 = -2; dy1 <= 1; dy1++) for (let dx1 = -3; dx1 <= 3; dx1++) put(d, n, px1 + dx1, py1 + dy1, ((dx1 + dy1) & 1) ? hx('#b87c3c') : hx('#8a5624'));
          for (let dx1 = -2; dx1 <= 2; dx1++) put(d, n, px1 + dx1, py1 - 2, (dx1 & 1) ? hx('#e84a54') : hx('#fff4e4'));
          put(d, n, px1 - 2, py1 - 3, hx('#6a401a')); put(d, n, px1 + 2, py1 - 3, hx('#6a401a')); put(d, n, px1 - 1, py1 - 4, hx('#8a5624')); put(d, n, px1, py1 - 4, hx('#8a5624')); put(d, n, px1 + 1, py1 - 4, hx('#8a5624'));
        } else if (propEx === 'Ukulele') {
          for (let dx1 = -2; dx1 <= 1; dx1++) { put(d, n, px1 + dx1, py1, hx('#c87634')); put(d, n, px1 + dx1, py1 + 1, hx('#985020')); }
          put(d, n, px1 - 1, py1, hx('#3a2014'));
          put(d, n, px1 + 2, py1 - 1, hx('#8a5024')); put(d, n, px1 + 3, py1 - 2, hx('#b8763c')); put(d, n, px1 + 4, py1 - 3, hx('#4a2a18'));
        } else if (propEx === 'Radio') {
          for (let dy1 = -2; dy1 <= 1; dy1++) for (let dx1 = -2; dx1 <= 3; dx1++) put(d, n, px1 + dx1, py1 + dy1, hx('#3e8a92'));
          put(d, n, px1 - 1, py1 - 1, hx('#f4e8c8')); put(d, n, px1, py1 - 1, hx('#f4e8c8')); put(d, n, px1 + 2, py1 - 1, hx('#223238')); put(d, n, px1 + 2, py1, hx('#223238'));
          put(d, n, px1 + 2, py1 - 3, hx('#d8dee4')); put(d, n, px1 + 3, py1 - 4, hx('#d8dee4'));
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Wind Chime: bamboo & brass chime tubes hanging from the upper tree bough, swaying with bright glints!
          const wx1 = flip ? rIn - 4 : lIn + 4, wy1 = 6;
          const sw = Math.round(Math.sin(t * 2.5) * 1.1);
          const bH = hx('#fff2a4'), bM = hx('#e4b038'), bD = hx('#8c5e18');
          for (let dx1 = -2; dx1 <= 2; dx1++) put(d, n, wx1 + dx1, wy1, bD);
          put(d, n, wx1, wy1 - 1, bM);
          for (let k = -2; k <= 2; k++) {
            const len = 4 + (2 - Math.abs(k));
            for (let q = 1; q <= len; q++) {
              const cx1 = wx1 + k + (q > 3 ? sw : 0);
              put(d, n, cx1, wy1 + q, q === 1 ? bH : (k & 1) ? bM : bH);
            }
          }
          if ((Math.floor(t * 4) % 3) === 0) put(d, n, wx1 + sw, wy1 + 4, 0xffffffff);
        } else if (rf.tier === 2) {
          // Secret · Hummingbird: iridescent emerald-and-ruby hummingbird hovering with rapid wings near the hammock!
          const hx1 = clamp(Math.round(n * 0.5 + Math.sin(t * 1.8) * 9), 7, n - 8);
          const hy1 = clamp(Math.round(13 + Math.sin(t * 3.6) * 2.5), 6, gy - 2);
          const hd = Math.cos(t * 1.8) >= 0 ? 1 : -1;
          const wg = (Math.floor(t * 16) & 1);
          const emH = hx('#56d89e'), emM = hx('#24946c'), emD = hx('#145848'), rb = hx('#f23c64'), wC = hx('#d8f4ff');
          // rapid fluttering wings
          put(d, n, hx1 - hd, hy1 - 1 - wg, wC); put(d, n, hx1 - hd * 2, hy1 - 2 - wg, 0xffffffff);
          put(d, n, hx1, hy1 - 2 + wg, wC);
          // sleek body + ruby throat + needle beak + tail
          put(d, n, hx1 - hd * 2, hy1 + 1, emD); put(d, n, hx1 - hd, hy1, emM); put(d, n, hx1, hy1, emH);
          put(d, n, hx1 + hd, hy1 - 1, emH); put(d, n, hx1 + hd, hy1, rb); // ruby gorget!
          put(d, n, hx1 + hd * 2, hy1 - 1, hx('#1c1824')); put(d, n, hx1 + hd * 3, hy1 - 1, hx('#1c1824')); // long beak
          if ((Math.floor(t * 6) % 3) === 0) put(d, n, hx1 + hd * 4, hy1 - 1, hx('#fff4a8')); // nectar sparkle
        }
      };
    },
  });

  // ================================================================ 2. ICE LOLLY
  const IL_FLAV = {
    Strawberry: ['#5a1028', '#a8203c', '#e43c50', '#fa7e78', '#ffc8b8'],
    Orange: ['#6a2a10', '#c0501a', '#f28428', '#ffb85c', '#ffe6b0'],
    Lemon: ['#6a5010', '#c09a1c', '#f4d23c', '#fff08c', '#fffcde'],
    Lime: ['#1a4a1c', '#3a8a24', '#72c23c', '#b4e66c', '#eeffcc'],
    Grape: ['#3a1450', '#6a2a90', '#a44ed0', '#ce8eea', '#f4d8ff'],
    Cream: ['#6a5a4c', '#b8a48a', '#eee2c6', '#fff6e6', '#fffefa'],
    Cherry: ['#480a1e', '#8c1632', '#c82848', '#f05e6c', '#ffb6ae'],
    Mango: ['#6a3a10', '#d07a1c', '#f8aa34', '#ffd26e', '#fff4c6'],
    Blueberry: ['#1a245c', '#2e4aa6', '#4c7ce0', '#8cb6f8', '#d6eaff'],
    Watermelon: ['#5a1226', '#b8263e', '#f04a58', '#ff8688', '#ffd0cc'],
  };
  const IL_CHOC = ['#28120c', '#4e2616', '#7a4024', '#aa663c', '#d89a6e'];
  const IL_PAIRS = [['Orange', 'Cream'], ['Strawberry', 'Lemon'], ['Lime', 'Lemon'], ['Cherry', 'Cream'], ['Grape', 'Lime'], ['Mango', 'Strawberry'], ['Blueberry', 'Cream'], ['Lemon', 'Orange']];
  const IL_SKIN = [['#4a2218', '#9a5a40', '#cc8a62', '#ecb48c'], ['#2e1810', '#6a3a24', '#9c623e', '#c88c60'], ['#4c2a20', '#a8684c', '#dc9c74', '#f6c8a0']];
  const IL_SLEEVE = [['#1c2a50', '#2c4c94', '#4a7ad0'], ['#4a1a24', '#962c3c', '#d44c50'], ['#1a3a2a', '#2c6a44', '#4a9a5a'], ['#4c4038', '#a09080', '#e0d4c0']];
  const IL_LIGHTS = {
    Midday: { sky: ['#2052a6', '#2a66bc', '#3a7ccc', '#4c92d8', '#62a6e0', '#7ebae6', '#9ccdec'], sun: ['#fff09a', '#ffd870'], pave: ['#7a7270', '#a49a90', '#c8bcaa', '#ddd2bc'], haze: '#9ccdec', sunY: 3 },
    'Golden Hour': { sky: ['#4a346e', '#7e4874', '#ba646a', '#e4885c', '#f6b26a', '#fcd488', '#ffe8aa'], sun: ['#fff4b8', '#ffba5c'], pave: ['#5a464e', '#866664', '#b48c7c', '#d8b49c'], haze: '#fcd488', sunY: 16 },
    Cloudburst: { sky: ['#1e5e9e', '#2a78b8', '#3c92cc', '#58ace0', '#7cc4ec', '#a6daf4', '#ccecf8'], sun: ['#fff6bc', '#ffe082'], pave: ['#6e747e', '#989ea6', '#bec2c6', '#d8dce0'], haze: '#b8e2f4', sunY: 4 },
    'Boardwalk Dusk': { sky: ['#181842', '#2a2460', '#48347c', '#74468a', '#aa5c86', '#dc827c', '#f4b48c'], sun: ['#ffe49c', '#ff9e6c'], pave: ['#342c44', '#524662', '#746684', '#988aa6'], haze: '#c87e84', sunY: 22 },
    Heatwave: { sky: ['#c45824', '#dc7428', '#ee9234', '#f8b246', '#fcd066', '#fee48c', '#fff2b8'], sun: ['#fffce0', '#ffda66'], pave: ['#7c5c48', '#ae8664', '#d6b084', '#edd0a4'], haze: '#fde28c', sunY: 8 },
  };
  const FIST_SPR = K.spr([
    '..ooooooo.....',
    '.ollllllloooo.',
    '.ollllllllnllo',
    'oolssssddddooo',
    'olslllllllllo.',
    'olssssssssssdo',
    'olsdddddddddoo',
    'olsllllllllo..',
    'olsssssssssdo.',
    'olsddddddddoo.',
    'olslllllllo...',
    'olssssssssdo..',
    'olsddddddoo...',
    'olsssssso.....',
  ]);

  add({
    name: 'Ice Lolly', countTraits: ["Flavour","Setting","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the lolly to take a bite right there (or unwrap a fresh one); drag to tilt the lolly and fling drips.',
    recipe: 'A big ice lolly held up against a summer sky — classic bar, rocket pop, twin stick, twist or watermelon wedge — melting fast as drips splash onto the pavement below and bites reveal the wooden stick. Midday, golden hour, cloudburst, dusk or heatwave over street, seafront, park or poolside. Tap to bite; drag to tilt.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Ice Lolly', ['Crystal Prism', 'Molten Magma', 'Pop Art Halftone']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---- LEGENDARY EDITIONS FOR ICE LOLLY ----
      if (leg) {
        const LR = leg.R;
        const handSide = LR.sign();
        const lw = 18, lh = 26, lcx = LR.int(22, 28), x0 = lcx - 9, y0 = 5, pv = 44;
        const sx0 = 7, sw = 4, stickTop = 8;

        if (leg.id === 0) {
          // ---- LEGENDARY 0: CRYSTAL PRISM ----
          const prK = LR.pick(['Glacier Cyan', 'Amethyst Quartz', 'Solar Citrine']);
          const auK = LR.pick(['Violet Curtain', 'Teal Ribbon', 'Rose Shimmer']);
          const ctK = LR.pick(['Diamond Spire', 'Twin Crystal', 'Emerald Cut']);
          T(g, 'Prism', prK); T(g, 'Aurora', auK); T(g, 'Cut', ctK);

          const CR = {
            'Glacier Cyan': pal(['#10345c', '#1c689c', '#3eaad8', '#8ce8ff', '#e8ffff']),
            'Amethyst Quartz': pal(['#2c1054', '#5e249c', '#9c52e0', '#d698ff', '#f8e6ff']),
            'Solar Citrine': pal(['#5c280c', '#a85a16', '#ea9e2c', '#ffd868', '#fff8cc']),
          }[prK];
          const AU = {
            'Violet Curtain': pal(['#080a20', '#12163a', '#26245e', '#5a3a94', '#a864d8']),
            'Teal Ribbon': pal(['#060e1c', '#0c2036', '#163e58', '#247888', '#68d4cc']),
            'Rose Shimmer': pal(['#10081c', '#221236', '#441e58', '#8a3478', '#e474a4']),
          }[auK];
          const RAIN = pal(['#ff6874', '#ffd058', '#60e094', '#58c8ff', '#c27cff']);
          const GLV = pal(['#181c2e', '#323c58', '#5c6c90', '#9eb2d4']), STK = pal(['#3c4e68', '#7894b4', '#bad6ee', '#f0faff']);

          const bg = new Uint32Array(n * n), BL = { n, d: bg };
          grad(BL, 0, pv, AU.slice(0, 3));
          // Asymmetric glacier mountain peaks on horizon + icy floor
          const pk1 = LR.int(8, 16), pk2 = LR.int(32, 42);
          for (let x = 0; x < n; x++) {
            const h = Math.max(3, Math.round(11 - Math.abs(x - pk1) * 0.65), Math.round(9 - Math.abs(x - pk2) * 0.6));
            for (let y = pv - h; y < pv; y++) {
              const litSide = (x < pk1 || (x > 25 && x < pk2));
              bg[y * n + x] = y === pv - h ? AU[4] : litSide ? AU[2] : AU[1];
            }
          }
          for (let y = pv; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === pv ? CR[3] : (y < pv + 3 ? AU[2] : AU[1]);
          for (let k = 0; k < 20; k++) put(bg, n, LR.int(1, n - 2), LR.int(1, pv - 10), AU[4]);

          const inCr = (x, y) => {
            if (x < 0 || y < 0 || x >= lw || y >= lh) return false;
            if (ctK === 'Diamond Spire') {
              const half = y < 10 ? 2 + y * 0.72 : (y > lh - 4 ? 9 - (y - (lh - 4)) * 1.1 : 8.8);
              return Math.abs(x - 8.5) <= half;
            }
            if (ctK === 'Twin Crystal') {
              if (y < 7) return (Math.abs(x - 4.5) <= 1.2 + y * 0.5) || (Math.abs(x - 12.5) <= 1.2 + y * 0.5);
              return x >= 1 && x <= lw - 2;
            }
            const bevel = y < 4 ? 4 - y : (y > lh - 4 ? y - (lh - 4) : 0);
            return x >= 1 + bevel && x <= lw - 2 - bevel;
          };
          let shards = [], dragX = 0, dragY = 0, beamAng = 0.5, flashT = -9;

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              flashT = t;
              for (let k = 0; k < 7; k++) {
                const a = (k / 7) * TAU;
                shards.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 18, vy: Math.sin(a) * 14 - 8, c: RAIN[k % 5], t0: t });
              }
            }
            if (g.input.down && g.input.inside) {
              dragX += ((g.input.x - 0.5) * 8 - dragX) * Math.min(1, 10 * dt);
              dragY += ((g.input.y - 0.45) * 6 - dragY) * Math.min(1, 10 * dt);
              beamAng = (g.input.x - 0.5) * 1.4;
            } else {
              dragX *= Math.exp(-5 * dt); dragY *= Math.exp(-5 * dt);
              beamAng = Math.sin(t * 0.9) * 0.4;
            }
            const ox = Math.round(x0 + dragX), oy = Math.round(y0 + dragY + Math.sin(t * 1.1) * 0.8);
            d.set(bg);
            // Shimmering aurora curtains
            for (let x = 0; x < n; x++) {
              const aTop = Math.round(3 + Math.sin(x * 0.16 + t * 1.2) * 3), aBot = aTop + 14;
              const col = Math.sin(x * 0.25 - t * 1.5) > 0.25 ? AU[4] : AU[3];
              for (let y = aTop; y < aBot; y++) if (y >= 0 && y < pv - 5 && ((x + y) & 1)) d[y * n + x] = mix50(d[y * n + x], col);
            }
            // Refracted rainbow spectrum rays fanning out from crystal
            const cx = ox + 9, cy = oy + 12;
            for (let r = 0; r < 5; r++) {
              const ang = -0.35 + r * 0.16 + beamAng * 0.4;
              line(g, cx, cy, Math.round(cx + Math.cos(ang) * 32), Math.round(cy + Math.sin(ang) * 26), (x, y) => {
                if (x >= 0 && x < n && y >= 0 && y < pv) d[y * n + x] = mix50(d[y * n + x], RAIN[r]);
              });
            }
            // Silver crystal stick
            for (let y = lh; y < lh + 6; y++) for (let x = sx0; x < sx0 + sw; x++) put(d, n, ox + x, oy + y, x === sx0 ? STK[3] : x === sx0 + 3 ? STK[0] : STK[2]);
            // Faceted crystal body
            const flash = t - flashT < 0.35 ? 1 : 0;
            for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
              if (!inCr(x, y)) continue;
              const ridge = Math.abs(x - 8.5) < 1.2 || Math.abs(y - 10) < 1 || ((x + y) % 9 === 0);
              const facet = ((x < 9 ? 1 : 0) + (((y + (x < 9 ? x : -x)) / 7) | 0)) & 3;
              let k = clamp(facet + (x < 8 ? 1 : 0) + flash, 1, 4);
              if (ridge) k = 4;
              if (!inCr(x - 1, y) || !inCr(x, y - 1)) k = 4;
              if (!inCr(x + 1, y) || !inCr(x, y + 1)) k = 1;
              put(d, n, ox + x, oy + y, CR[k]);
            }
            // Crystal outline
            for (let y = -1; y <= lh; y++) for (let x = -1; x <= lw; x++) {
              if (inCr(x, y)) continue;
              if (inCr(x - 1, y) || inCr(x + 1, y) || inCr(x, y - 1) || inCr(x, y + 1)) put(d, n, ox + x, oy + y, CR[0]);
            }
            // Gauntleted hand holding crystal stick
            const hxp = ox + sx0 + 2 - 6, hyp = oy + lh + 2;
            K.blit(g, FIST_SPR, hxp, hyp, { o: GLV[0], l: GLV[3], s: GLV[2], d: GLV[1], n: CR[4] }, handSide > 0);
            // Refracted ice drips & sparkles
            for (let k = 0; k < 3; k++) {
              const ph = ((t * 0.7 + k * 0.33) % 1);
              const dx = ox + 4 + k * 5, dy = Math.round(oy + lh + ph * (pv - oy - lh));
              put(d, n, dx, dy, RAIN[(k + (t * 4 | 0)) % 5]); put(d, n, dx, dy - 1, CR[4]);
            }
            for (let i = shards.length - 1; i >= 0; i--) {
              const s = shards[i], a = t - s.t0; if (a > 0.75) { shards.splice(i, 1); continue; }
              const sx = Math.round(s.x + s.vx * a), sy = Math.round(s.y + s.vy * a + 28 * a * a);
              put(d, n, sx, sy, s.c); put(d, n, sx + 1, sy, CR[4]);
            }
          };
        }

        if (leg.id === 1) {
          // ---- LEGENDARY 1: MOLTEN MAGMA ----
          const coK = LR.pick(['Solar Magma', 'Blue Plasma', 'Crimson Forge']);
          const crK = LR.pick(['Cracked Basalt', 'Obsidian Shards', 'Slag Drip']);
          const caK = LR.pick(['Volcano Ridge', 'Basalt Pillars', 'Ash Horizon']);
          T(g, 'Core', coK); T(g, 'Crust', crK); T(g, 'Caldera', caK);

          const MG = {
            'Solar Magma': pal(['#420e0c', '#982214', '#e45618', '#ffad30', '#fff4a4']),
            'Blue Plasma': pal(['#0e1844', '#1a3ea0', '#3886e8', '#88d8ff', '#eaffff']),
            'Crimson Forge': pal(['#3c0818', '#86142e', '#d62c48', '#ff7878', '#ffe2cc']),
          }[coK];
          const BAS = pal(['#141018', '#26202a', '#3e3642', '#5c5260']);
          const SKY = pal(['#18101c', '#2e1824', '#52242a', '#86382c', '#bc5a34']);
          const bg = new Uint32Array(n * n), BL = { n, d: bg };
          grad(BL, 0, pv, SKY);
          if (caK === 'Volcano Ridge') {
            for (let x = 0; x < n; x++) {
              const h = 3 + Math.round(Math.max(0, 11 - Math.abs(x - 10) * 0.7) + Math.max(0, 9 - Math.abs(x - 41) * 0.7));
              for (let y = pv - h; y < pv; y++) bg[y * n + x] = y === pv - h ? MG[2] : BAS[1];
            }
          } else if (caK === 'Basalt Pillars') {
            for (let x = 0; x < n; x += 5) {
              const h = 5 + Math.floor(K.hash(x, 1, 61) * 9);
              for (let y = pv - h; y < pv; y++) for (let dx = 0; dx < 4; dx++) if (x + dx < n) bg[y * n + x + dx] = dx === 0 ? BAS[2] : BAS[1];
            }
          } else {
            for (let x = 0; x < n; x++) {
              const h = 4 + Math.round(Math.sin(x * 0.2) * 2);
              for (let y = pv - h; y < pv; y++) bg[y * n + x] = BAS[1];
            }
          }
          // Cracked obsidian ground with glowing lava seams
          for (let y = pv; y < n; y++) for (let x = 0; x < n; x++) {
            const seam = ((x + y * 2) % 11 === 0) || (y === pv + 3 && x % 4 < 2);
            bg[y * n + x] = seam ? MG[3] : BAS[y === pv ? 2 : 0];
          }
          // Distinct volcanic lolly shape & crust mask + crisp obsidian rim
          const mgShape = LR.pick(['Classic', 'Obsidian Spire', 'Twin Magma']);
          const inMg = (x, y) => {
            if (x < 0 || y < 0 || x >= lw || y >= lh) return false;
            if (mgShape === 'Obsidian Spire') return Math.abs(x - 8.5) <= (y < 9 ? 1.8 + y * 0.72 : 8.5);
            if (mgShape === 'Twin Magma') return !(y < 4 && (x === 8 || x === 9)) && !(y < 3 && (x === 0 || x === lw - 1));
            return !(y < 5 && Math.hypot(x - 8.5, y - 5) > 8.6);
          };
          const crust = new Uint8Array(lw * lh);
          for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
            const isCrack = crK === 'Cracked Basalt'
              ? (Math.abs((x - y * 0.65) % 6) < 1.3 || Math.abs((x + y * 0.5 - 12) % 9) < 1.2)
              : crK === 'Obsidian Shards'
              ? (y < 10 + Math.round(Math.sin(x * 0.6) * 2.5) || Math.abs(x - 8.5) < 1.5)
              : (y > 9 + Math.sin(x * 0.55) * 3.5);
            crust[y * lw + x] = isCrack ? 0 : 1;
          }
          const sparks = [];
          let dragX = 0, dragY = 0, heatT = -9;

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              heatT = t;
              for (let k = 0; k < 8; k++) {
                const a = (k / 8) * TAU;
                sparks.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 16, vy: Math.sin(a) * 14 - 10, t0: t });
              }
            }
            if (g.input.down && g.input.inside) {
              dragX += ((g.input.x - 0.5) * 8 - dragX) * Math.min(1, 10 * dt);
              dragY += ((g.input.y - 0.45) * 5 - dragY) * Math.min(1, 10 * dt);
              if ((Math.floor(t * 16) & 1) === 0) sparks.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(t * 20 | 0, 2, 1) - 0.5) * 12, vy: -12, t0: t });
            } else {
              dragX *= Math.exp(-5 * dt); dragY *= Math.exp(-5 * dt);
            }
            const ox = Math.round(x0 + dragX), oy = Math.round(y0 + dragY + Math.sin(t * 1.4) * 0.7);
            d.set(bg);
            // Rising volcanic embers
            for (let k = 0; k < 12; k++) {
              const ex = Math.round((k * 4.3 + Math.sin(t * 1.5 + k) * 3) % n);
              const ey = Math.round(pv - 1 - ((t * (7 + (k % 4) * 2) + k * 7) % (pv - 2)));
              put(d, n, ex, ey, k & 1 ? MG[4] : MG[3]);
            }
            // Iron forge stick
            for (let y = lh; y < lh + 6; y++) for (let x = sx0; x < sx0 + sw; x++) put(d, n, ox + x, oy + y, x === sx0 ? BAS[3] : BAS[1]);
            // Molten magma lolly body with crisp basalt outline & glowing core veins
            const pulse = Math.sin(t * 3.5) * 0.5 + 0.5 + (t - heatT < 0.5 ? 0.8 : 0);
            for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
              if (!inMg(x, y)) continue;
              const isCrust = crust[y * lw + x] && y < lh - 2;
              let c;
              if (isCrust) c = (!inMg(x - 1, y) || !inMg(x, y - 1)) ? BAS[3] : ((x < 5) ? BAS[2] : BAS[1]);
              else {
                const hot = (Math.abs(x - 8.5) < 4 && y > 4 && y < lh - 4) ? 1 : 0;
                c = MG[clamp(2 + hot + Math.floor(pulse + (((x + y + (t * 4 | 0)) & 3) === 0 ? 1 : 0)), 2, 4)];
              }
              put(d, n, ox + x, oy + y, c);
            }
            for (let y = -1; y <= lh; y++) for (let x = -1; x <= lw; x++) {
              if (inMg(x, y)) continue;
              if (inMg(x - 1, y) || inMg(x + 1, y) || inMg(x, y - 1) || inMg(x, y + 1)) put(d, n, ox + x, oy + y, BAS[0]);
            }
            // Glowing magma drips falling to hiss on obsidian
            for (let k = 0; k < 4; k++) {
              const ph = ((t * 0.65 + k * 0.27) % 1);
              const dx = ox + 3 + k * 4, dy = Math.round(oy + lh + ph * (pv - oy - lh + 1));
              put(d, n, dx, dy, MG[4]); put(d, n, dx + 1, dy, MG[3]); put(d, n, dx, dy - 1, MG[2]);
              if (ph > 0.88) { put(d, n, dx - 2, pv - 1, MG[4]); put(d, n, dx + 2, pv - 1, MG[3]); }
            }
            // Armored gauntlet hand
            K.blit(g, FIST_SPR, ox + sx0 + 2 - 6, oy + lh + 2, { o: BAS[0], l: BAS[3], s: BAS[2], d: BAS[1], n: MG[3] }, handSide > 0);
            for (let i = sparks.length - 1; i >= 0; i--) {
              const s = sparks[i], a = t - s.t0; if (a > 0.8) { sparks.splice(i, 1); continue; }
              put(d, n, Math.round(s.x + s.vx * a), Math.round(s.y + s.vy * a + 22 * a * a), a < 0.35 ? MG[4] : MG[2]);
            }
          };
        }

        // ---- LEGENDARY 2: POP ART HALFTONE ----
        const inK = LR.pick(['Cyan & Magenta', 'Vermilion & Cobalt', 'Mustard & Teal']);
        const buK = LR.pick(['Sunburst Rays', 'Halftone Wave', 'Checker Frame']);
        const cuK = LR.pick(['Rocket Pop', 'Twin Bar', 'Classic Pop']);
        T(g, 'Ink', inK); T(g, 'Burst', buK); T(g, 'Cut', cuK);

        const PP = {
          'Cyan & Magenta': { paper: '#f8f0dc', ink: '#161428', a: '#e62878', b: '#18b4dc', c: '#ffd438', a2: '#ff88b8', b2: '#88e6ff' },
          'Vermilion & Cobalt': { paper: '#faf2de', ink: '#14182a', a: '#e84028', b: '#2458c8', c: '#ffd034', a2: '#ff9070', b2: '#7ca8ff' },
          'Mustard & Teal': { paper: '#f6ecd4', ink: '#181822', a: '#e8a41c', b: '#16968a', c: '#e84858', a2: '#ffe078', b2: '#72d8cc' },
        }[inK];
        const PAP = hx(PP.paper), INK = hx(PP.ink), CA = hx(PP.a), CB = hx(PP.b), CC = hx(PP.c), CA2 = hx(PP.a2), CB2 = hx(PP.b2);

        const bg = new Uint32Array(n * n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let col = PAP;
          if (buK === 'Sunburst Rays') {
            const ang = Math.atan2(y - 18, x - lcx);
            const ray = Math.floor((ang + Math.PI) / (Math.PI / 8)) & 1;
            col = ray ? (((x + y) & 1) ? CC : PAP) : (((x & 1) === 0 && (y & 1) === 0) ? CB2 : PAP);
          } else if (buK === 'Halftone Wave') {
            const w = Math.sin(x * 0.22 + y * 0.14);
            col = w > 0.35 ? (((x & 1) && (y & 1)) ? CB : PAP) : w < -0.35 ? (((x + y) & 1) ? CA2 : PAP) : PAP;
          } else {
            const border = x < 5 || x >= n - 5 || y < 5 || y >= n - 5;
            col = border ? ((((x >> 2) + (y >> 2)) & 1) ? CB : CC) : (((x & 3) === 0 && (y & 3) === 0) ? CA2 : PAP);
          }
          if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2) col = INK;
          bg[y * n + x] = col;
        }
        const inPop = (x, y) => {
          if (x < 0 || y < 0 || x >= lw || y >= lh) return false;
          if (cuK === 'Rocket Pop') return Math.abs(x - 8.5) <= (y < 9 ? 1.5 + y * 0.72 : 8.2);
          if (cuK === 'Twin Bar') return x >= 1 && x <= lw - 2 && !(y < 3 && (x === 8 || x === 9));
          return !(y < 5 && Math.hypot(x - 8.5, y - 5) > 8.6);
        };
        let burstT = -9, burstX = lcx, burstY = 12, biteOn = 0, regOff = 2;

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            burstT = t; burstX = Math.round(tp.x * n); burstY = Math.round(tp.y * n);
            biteOn = (biteOn + 1) % 3;
          }
          if (g.input.down && g.input.inside) regOff = Math.round((g.input.x - 0.5) * 6);
          else regOff = 2;
          const ox = x0 + Math.round(Math.sin(t * 2.2) * 0.8), oy = y0 + Math.round(Math.cos(t * 1.8) * 0.6);
          d.set(bg);
          // Offset registration shadow (classic screenprint!)
          for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
            if (inPop(x, y)) put(d, n, ox + x + regOff, oy + y + 2, INK);
          }
          // Stick(s)
          const stks = cuK === 'Twin Bar' ? [4, 11] : [7];
          for (const sx of stks) for (let y = lh; y < lh + 7; y++) for (let dx = 0; dx < 3; dx++) put(d, n, ox + sx + dx, oy + y, dx === 0 ? CC : INK);
          // Graphic cel-shaded lolly with halftone shadow & bold comic outline
          for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
            if (!inPop(x, y)) continue;
            if (biteOn > 0 && Math.hypot(x - 13, y - 4) < 3.6 + biteOn * 1.4) continue;
            const c = y < 9 ? CA : y < 18 ? CB : CC;
            const hi = (x === 3 || x === 4) && y > 3 && y < lh - 4;
            const sh = x > lw - 5 && ((x + y) & 1);
            put(d, n, ox + x, oy + y, hi ? PAP : sh ? INK : c);
          }
          for (let y = -1; y <= lh; y++) for (let x = -1; x <= lw; x++) {
            const s = inPop(x, y) && !(biteOn > 0 && Math.hypot(x - 13, y - 4) < 3.6 + biteOn * 1.4);
            if (s) continue;
            const nb = (inPop(x - 1, y) || inPop(x + 1, y) || inPop(x, y - 1) || inPop(x, y + 1));
            if (nb) put(d, n, ox + x, oy + y, INK);
          }
          // Graphic drips
          for (let k = 0; k < 3; k++) {
            const ph = (t * 0.8 + k * 0.34) % 1;
            const dx = ox + 3 + k * 6, dy = Math.round(oy + lh + ph * 14);
            put(d, n, dx, dy, CA); put(d, n, dx + 1, dy, INK); put(d, n, dx, dy + 1, INK);
          }
          // Clean comic cel-shaded pop art fist
          K.blit(g, FIST_SPR, ox + 3, oy + lh + 2, { o: INK, l: PAP, s: PAP, d: CC, n: CA2 }, handSide > 0);
          // Comic starburst on tap
          if (t - burstT < 0.6) {
            const r = 4 + (t - burstT) * 14;
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * TAU;
              line(g, burstX, burstY, Math.round(burstX + Math.cos(ang) * r), Math.round(burstY + Math.sin(ang) * r), (x, y) => put(d, n, x, y, k & 1 ? CC : CA));
            }
            for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) put(d, n, burstX + dx, burstY + dy, PAP);
          }
        };
      }

      // ---- STANDARD ICE LOLLY (Rich variety across Shape, Flavour, Style, Light, Setting) ----
      const shape = chooseW(R, g, 'Classic Bar', [['Classic Bar', 28], ['Rocket', 24], ['Twin Stick', 20], ['Spiral Twist', 16], ['Watermelon Wedge', 12]]);
      const lightK = chooseW(R, g, 'Midday', [['Midday', 22], ['Golden Hour', 26], ['Cloudburst', 20], ['Boardwalk Dusk', 18], ['Heatwave', 14]]);
      const setting = chooseW(R, g, 'Street', [['Street', 26], ['Seafront', 26], ['Park', 24], ['Poolside', 24]]);
      const style = chooseW(R, g, 'Two-Tone', [['Two-Tone', 28], ['Striped', 22], ['Choc Dip', 20], ['Swirl', 16], ['Fruity Slices', 14]]);
      const pair = g.home ? IL_PAIRS[0] : R.pick(IL_PAIRS);
      const third = R.pick(Object.keys(IL_FLAV).filter(k => !pair.includes(k) && k !== 'Watermelon'));
      const flavName = shape === 'Watermelon Wedge' ? 'Watermelon' : style === 'Choc Dip' ? 'Choc ' + pair[0] : pair[0] + ' & ' + pair[1];
      const rf = rareOf(g, 'Ice Lolly', 'Sugar Frost', 'Golden Bee');
      const E = extraOf(g, 'Ice Lolly');
      const wrapEx = g.home ? 'Drip Guard' : E.pick(['Drip Guard', 'Paper Napkin', 'Stick Stamp', 'Ribbon Bow', 'Plain Stick']);
      const skyEx = g.home ? 'Gulls' : E.pick(['Gulls', 'Kite', 'Sun Rays', 'Clouds', 'Balloons']);
      T(g, 'Flavour', flavName); T(g, 'Shape', shape); T(g, 'Light', lightK); T(g, 'Setting', setting);
      T(g, 'Wrapper', wrapEx); T(g, 'Sky Detail', skyEx); T(g, 'Rare Find', rf.label);

      const A = pal(IL_FLAV[shape === 'Watermelon Wedge' ? 'Watermelon' : pair[0]]);
      const B = pal(IL_FLAV[shape === 'Watermelon Wedge' ? 'Lime' : pair[1]]);
      const C = pal(IL_FLAV[third]), CH = pal(IL_CHOC);
      const WOOD = pal(['#5a3a22', '#a07a4c', '#d4b07c', '#f2dcae']), SKIN = pal(g.home ? IL_SKIN[0] : R.pick(IL_SKIN)), SLV = pal(R.pick(IL_SLEEVE));

      const lw = shape === 'Twin Stick' ? 20 : shape === 'Watermelon Wedge' ? 20 : (g.home ? 18 : R.int(16, 20));
      const lh = g.home ? 26 : R.int(24, 27), rad = g.home ? 6 : R.pick([5, 6, 8]);
      const lcx = g.home ? 24 : R.int(21, 28), x0 = lcx - (lw >> 1), y0 = g.home ? 5 : R.int(4, 6);
      const handSide = g.home ? -1 : R.sign(), pv = g.home ? 44 : R.int(43, 45);
      const sw = 4, sx0 = (lw >> 1) - 2, stickTop = Math.round(lh * 0.3);
      const twinSticks = shape === 'Twin Stick';
      const sL = 5, sR = lw - 8;

      const inShape = (x, y) => {
        if (x < 0 || y < 0 || x >= lw || y >= lh) return false;
        if (shape === 'Rocket') {
          const half = y < 9 ? 1.6 + y * 0.72 : (y > lh - 3 ? lw * 0.48 : lw * 0.44 + Math.sin(y * 0.35) * 0.6);
          return Math.abs(x + 0.5 - lw * 0.5) <= half;
        }
        if (shape === 'Twin Stick') {
          const r = 4;
          if (y < r) {
            const left = Math.hypot(x + 0.5 - 5, y + 0.5 - r) <= r + 0.3;
            const right = Math.hypot(x + 0.5 - (lw - 5), y + 0.5 - r) <= r + 0.3;
            return left || right;
          }
          return true;
        }
        if (shape === 'Spiral Twist') {
          const half = (y < 4 ? 4 + y * 1.1 : lw * 0.43) + Math.sin(y * 0.75) * 1.6;
          return Math.abs(x + 0.5 - lw * 0.5) <= half;
        }
        if (shape === 'Watermelon Wedge') {
          const half = 1.4 + (y / (lh - 1)) * (lw * 0.48);
          return Math.abs(x + 0.5 - lw * 0.5) <= half;
        }
        const r = y < rad ? rad : 2, cy = y < rad ? rad : lh - 2;
        if (y >= rad && y < lh - 2) return true;
        const cx = x < r ? r : x >= lw - r ? lw - 1 - r : x;
        return Math.hypot(x + 0.5 - (cx + 0.5), y + 0.5 - (cy + 0.5)) <= r + 0.35;
      };

      const flav = new Array(lw * lh), sprinkle = new Uint32Array(lw * lh);
      const SPR = pal(['#f8f4ec', '#f66e92', '#58d0f0', '#ffe048']);
      const SEED_COL = hx('#241820'), RIND_W = pal(['#b0b898', '#dce4c4', '#f4f8e4', '#ffffff', '#ffffff']);
      const dipAt = x => Math.round(lh * 0.36 + (K.hash(x, 1, 77) < 0.3 ? 2 : 0) + Math.sin(x * 0.9) * 0.8);
      for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
        let F = A;
        if (shape === 'Watermelon Wedge') {
          F = y >= lh - 3 ? B : y === lh - 4 ? RIND_W : A;
          if (y > 4 && y < lh - 6 && ((x + (y >> 1)) % 5 === 0) && (y % 4 === 0)) sprinkle[y * lw + x] = SEED_COL;
        } else if (style === 'Two-Tone') {
          F = y < lh * 0.5 + Math.sin(x * 0.7) * 0.6 ? A : B;
        } else if (style === 'Striped') {
          F = y < lh * 0.34 ? A : y < lh * 0.67 ? B : C;
        } else if (style === 'Swirl') {
          F = Math.floor((x + y * 0.7) / 4) & 1 ? A : B;
        } else if (style === 'Fruity Slices') {
          F = y < lh * 0.55 ? A : B;
          const s1 = Math.hypot(x - 6, y - 9), s2 = Math.hypot(x - 12, y - 17);
          if (s1 < 2.8 || s2 < 2.6) sprinkle[y * lw + x] = (s1 < 1.2 || s2 < 1.2) ? C[4] : C[2];
        } else if (style === 'Choc Dip') {
          F = y < dipAt(x) ? CH : A;
          if (F === CH && y > 1 && x > 1 && x < lw - 2 && K.hash(x >> 1, y, 31) < 0.17 && (x & 1)) {
            sprinkle[y * lw + x] = sprinkle[y * lw + x - 1] = SPR[Math.floor(K.hash(x, y, 32) * 4)];
          }
        }
        flav[y * lw + x] = F;
      }

      // Bites system (auto + direct tap-at-point!)
      const CYC = 40, AUTO = [7, 14, 21, 28], init = g.home ? 1 : R.int(0, 2), seed = R.int(1, 9999);
      let cycle = -1, customBites = [], biteKey = '', eaten = new Uint8Array(lw * lh), rim = new Uint8Array(lw * lh), bites = [];
      const solid = (x, y) => inShape(x, y) && !eaten[y * lw + x];
      const stickAt = (x, y) => {
        if (twinSticks) return ((x >= sL && x < sL + 3) || (x >= sR && x < sR + 3)) && y >= stickTop;
        return x >= sx0 && x < sx0 + sw && y >= stickTop && !(y === stickTop && (x === sx0 || x === sx0 + sw - 1));
      };
      function topAt(x) { for (let y = 0; y < lh; y++) if (inShape(x, y) && !eaten[y * lw + x]) return y; return lh; }
      function carveBite(bx, by, r) {
        bites.push([bx, by, r]);
        for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
          const dx = x + 0.5 - (bx + 0.5), dy = y + 0.5 - by, a = Math.atan2(dy, dx);
          if (Math.hypot(dx, dy) < r + 0.55 * Math.cos(a * 9)) eaten[y * lw + x] = 1;
        }
      }
      function rebuild(autoCount) {
        eaten.fill(0); bites = [];
        for (let k = 0; k < autoCount; k++) {
          const h = K.hash(cycle, k, seed), side = k % 3 === 0 ? 0.82 : k % 3 === 1 ? 0.18 : 0.5;
          const bx = Math.round((side + (h - 0.5) * 0.2) * (lw - 1)), r = 4.1 + K.hash(k, cycle, seed + 1) * 0.8;
          const by = topAt(bx) + 2;
          if (by > lh - 6) break;
          carveBite(bx, by, r);
        }
        for (const [bx, by, r] of customBites) carveBite(bx, by, r);
        for (let pass = 0; pass < 2; pass++) for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
          if (!solid(x, y) || solid(x, y - 1) || solid(x - 1, y)) continue;
          if (!solid(x + 1, y)) eaten[y * lw + x] = 1;
          else if (!solid(x + 2, y) && !solid(x + 1, y - 1)) eaten[y * lw + x] = eaten[y * lw + x + 1] = 1;
        }
        rim.fill(0);
        for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
          const i = y * lw + x;
          if (eaten[i] || !inShape(x, y)) continue;
          if ((y > 0 && eaten[i - lw]) || (x > 0 && eaten[i - 1]) || (x < lw - 1 && eaten[i + 1])) rim[i] = 1;
          else if (y > 1 && eaten[i - 2 * lw]) rim[i] = 2;
        }
      }

      // Drips
      const fist0 = sx0 - 4, fist1 = sx0 + sw + 4, drips = [], spots = [];
      for (let x = 2; x < lw - 2; x++) if (x < fist0 + 1 || x > fist1 - 1) spots.push(x);
      const nd = Math.min(spots.length, g.home ? 4 : R.int(3, 5)), speed = R.bool(0.35) ? 1.1 : 0.75;
      for (let k = 0; k < nd; k++) {
        const x = spots.splice(R.int(0, spots.length - 1), 1)[0];
        drips.push({ x, P: R.range(2.2, 3.6) * speed, ph: R.range(0, 4), land: R.range(1, 5.2) });
      }
      const G = 90;

      // Backdrop baked in make()
      const LT = IL_LIGHTS[lightK];
      const bg = new Uint32Array(n * n), BL = { n, d: bg };
      const SKY = pal(LT.sky), SUN = pal(LT.sun), PAVE = pal(LT.pave), HAZE_C = hx(LT.haze);
      grad(BL, 0, pv, SKY);
      const sunX = handSide < 0 ? n - 5 : 5, sunY = LT.sunY;
      for (let y = Math.max(0, sunY - 11); y < Math.min(pv, sunY + 12); y++) for (let x = 0; x < n; x++) {
        const r = Math.hypot(x + 0.5 - sunX, y + 0.5 - sunY), i = y * n + x;
        if (r < 4.2) bg[i] = SUN[0];
        else if (r < 6.6) bg[i] = mix(bg[i], SUN[1], 0.5);
        else if (r < 10.5) bg[i] = mix(bg[i], SUN[1], 0.22);
      }
      if (lightK === 'Cloudburst') {
        const CLD = pal(['#c4dce8', '#e4f0f6', '#ffffff']);
        for (let k = 0; k < 4; k++) {
          const cx = R.range(3, n - 4), cy = R.range(8, 22), rx = R.range(6, 10);
          K.ell(BL, cx, cy, rx, rx * 0.45, (x, y, nx, ny) => CLD[ny < -0.2 ? 2 : ny > 0.4 ? 0 : 1]);
        }
      }
      const haze = c => mix(c, HAZE_C, 0.3);
      if (setting === 'Street') {
        const WALL = pal(['#e8c8a0', '#f0dcb4', '#d8b4b8', '#c8d4c0', '#f4e0c0']), ROOF = pal(['#7a3a2c', '#a4503a', '#c86a48']), WIN = hx(lightK === 'Boardwalk Dusk' ? '#ffd878' : '#2a3a5c');
        let x = -R.int(0, 6);
        while (x < n) {
          const w = R.int(9, 13), hgt = R.int(6, 9), wall = WALL[R.int(0, WALL.length - 1)], ry = pv - hgt, roofH = R.int(2, 3);
          for (let yy = ry; yy < pv; yy++) for (let xx = x; xx < x + w; xx++) {
            if (xx < 0 || xx >= n) continue;
            let c = yy < ry + roofH ? ROOF[yy === ry ? 2 : 1] : xx === x + w - 1 ? mix(wall, hx('#5a5a8a'), 0.28) : wall;
            if (yy >= ry + roofH + 1 && yy < pv - 1 && ((xx - x) % 4 === 1 || (xx - x) % 4 === 2) && (yy - ry - roofH) % 3 !== 0 && xx < x + w - 2) c = WIN;
            bg[yy * n + xx] = haze(c);
          }
          const cx = x + R.int(2, w - 3);
          for (let yy = ry - 2; yy < ry; yy++) for (let xx = cx; xx < cx + 2; xx++) if (xx >= 0 && xx < n) bg[yy * n + xx] = haze(ROOF[0]);
          x += w;
        }
      } else if (setting === 'Seafront') {
        const SEA = pal(['#1a5c9a', '#2276b0', '#3492c4', '#5cb4d4']), RAIL = pal(['#e8eef0', '#9aaabc']);
        const hz = pv - 9;
        for (let y = hz; y < pv; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === hz ? SEA[3] : SEA[y < hz + 3 ? 2 : y < hz + 6 ? 1 : 0];
        // Tiny distant sailboat on sea horizon
        const bx = handSide < 0 ? 7 : n - 11;
        for (let q = 0; q < 4; q++) { put(bg, n, bx + q, hz - 1 - q, hx('#fff8ec')); put(bg, n, bx + 3, hz - 1 - q, hx('#fff8ec')); }
        for (let x = 0; x < n; x++) { bg[(pv - 4) * n + x] = RAIL[0]; bg[(pv - 3) * n + x] = RAIL[1]; if (x % 6 === 0) for (let y = pv - 4; y < pv; y++) bg[y * n + x] = y === pv - 4 ? RAIL[0] : RAIL[1]; }
      } else if (setting === 'Poolside') {
        const POOL = pal(['#1c82b0', '#34a8d0', '#6ad2ee', '#b8f0fa']), UMB = pal(['#e04850', '#fff4e4']);
        const hz = pv - 7;
        for (let y = hz; y < pv; y++) for (let x = 0; x < n; x++) bg[y * n + x] = POOL[y === hz ? 3 : ((x + y * 2) % 7 === 0 ? 2 : 1)];
        const ux = handSide < 0 ? 8 : n - 10;
        for (let dx = -6; dx <= 6; dx++) {
          const dy = Math.floor(Math.abs(dx) * 0.45);
          for (let q = 0; q < 2; q++) put(bg, n, ux + dx, hz - 6 + dy + q, ((dx + 6) % 4 < 2) ? UMB[0] : UMB[1]);
        }
        for (let y = hz - 4; y < hz + 1; y++) put(bg, n, ux, y, hx('#e0dcd4'));
      } else {
        const TREE = pal(['#2a5a3a', '#3a7444', '#58924c', '#7aae58']);
        for (let k = 0; k < 6; k++) {
          const cx = R.range(-2, n + 2), cy = pv - R.range(7, 11), r = R.range(4, 7);
          K.ell(BL, cx, cy, r, r * 0.8, (x, y, nx, ny) => haze(TREE[ny < -0.3 && nx < 0.4 ? 3 : ny > 0.4 ? 0 : (K.hash(x >> 1, y >> 1, 4) < 0.4 ? 1 : 2)]));
        }
        for (let y = pv - 4; y < pv; y++) for (let x = 0; x < n; x++) bg[y * n + x] = haze(TREE[y === pv - 4 ? 2 : 1]);
      }
      if (lightK === 'Boardwalk Dusk') {
        // String of warm twilight pier lights
        for (let x = 2; x < n; x += 6) put(bg, n, x, pv - 9 + ((x / 6 | 0) & 1), hx('#ffe488'));
      }
      for (let y = pv; y < n; y++) for (let x = 0; x < n; x++) {
        const row = Math.floor((y - pv) / 4), off = (row & 1) * 5, seam = (y - pv) % 4 === 3 || (x + off) % 10 === 9;
        bg[y * n + x] = y === pv ? PAVE[1] : seam ? PAVE[1] : K.hash((x + off) / 10 | 0, row, 9) < 0.4 ? PAVE[2] : PAVE[3];
      }

      const NAIL = mix(SKIN[3], hx('#ffe0d8'), 0.55), BAND = pal(R.pick([['#e04858', '#ff989c'], ['#2a88c8', '#8ad2ff'], ['#e8a824', '#ffe888']]));
      const hasBand = !g.home && R.bool(0.45);
      function drawHand(ox, oy) {
        const hxp = ox + sx0 + 2 - 6, hyp = oy + lh + 2, fl = handSide > 0;
        K.blit(g, FIST_SPR, hxp, hyp, { o: SKIN[0], l: SKIN[3], s: SKIN[2], d: SKIN[1], n: NAIL }, fl);
        for (let y = hyp + FIST_SPR.h; y < n; y++) {
          const lean = Math.round((y - hyp - FIST_SPR.h + 1) * 0.4) * handSide;
          const a = (fl ? hxp + FIST_SPR.w - 8 : hxp) + lean, b = a + 7;
          for (let x = a; x <= b; x++) {
            const edge = x === a || x === b, lit = fl ? x === b - 1 : x === a + 1;
            let c;
            if (hasBand && y === hyp + FIST_SPR.h) c = edge ? SKIN[0] : (lit ? BAND[1] : BAND[0]);
            else if (y > n - 4) c = edge ? SLV[0] : lit ? SLV[2] : SLV[1];
            else c = edge ? SKIN[0] : lit ? SKIN[3] : (fl ? x < a + 3 : x > b - 3) ? SKIN[1] : SKIN[2];
            put(d, n, x, y, c);
          }
        }
      }

      let chips = [], flingDrops = [], freshT = -9, dragX = 0, dragY = 0, tapCnt = 0;

      return (t, dt) => {
        const cyc = Math.floor(t / CYC), tc = t - cyc * CYC;
        if (cyc !== cycle) { cycle = cyc; customBites = []; }

        for (const tp of g.input.taps()) {
          tapCnt++;
          const lx = Math.round(tp.x * n - (x0 + dragX)), ly = Math.round(tp.y * n - (y0 + dragY));
          if (lx >= -3 && lx <= lw + 2 && ly >= -3 && ly <= lh + 2) {
            if (customBites.length >= 6) {
              // Unwrap a brand-new fresh lolly!
              customBites = []; freshT = t;
              for (let k = 0; k < 6; k++) chips.push({ x: lw * 0.5, y: 6, vx: (k - 2.5) * 9, vy: -14 - (k & 1) * 5, t0: t, F: A });
            } else {
              const bx = clamp(lx, 1, lw - 2), by = clamp(ly, topAt(bx) + 1, lh - 4);
              customBites.push([bx, by, 4.3]);
              const F = flav[clamp(by, 0, lh - 1) * lw + bx];
              for (let k = 0; k < 5; k++) chips.push({ x: bx, y: by - 1, vx: (k - 2) * 8 + (K.hash(tapCnt, k, 5) - 0.5) * 6, vy: -14 - k * 3, t0: t, F });
            }
          } else {
            // Tapped sky/pavement: fling splash droplets + shimmer
            for (let k = 0; k < 5; k++) flingDrops.push({ x: tp.x * n, y: tp.y * n, vx: (k - 2) * 8, vy: -12 - k * 2, t0: t, F: A });
          }
        }
        if (g.input.down && g.input.inside) {
          const tx = clamp((g.input.x - 0.5) * 10, -6, 6), ty = clamp((g.input.y - 0.45) * 7, -4, 4);
          dragX += (tx - dragX) * Math.min(1, 10 * dt);
          dragY += (ty - dragY) * Math.min(1, 10 * dt);
          if ((Math.floor(t * 14) & 1) === 0 && flingDrops.length < 16) {
            flingDrops.push({ x: x0 + dragX + lw * 0.5, y: y0 + dragY + lh, vx: dragX * 3 + (K.hash(t * 15 | 0, 1, 7) - 0.5) * 6, vy: 4, t0: t, F: A });
          }
        } else {
          dragX *= Math.exp(-5 * dt); dragY *= Math.exp(-5 * dt);
        }

        let autoCount = init;
        for (const a of AUTO) if (tc >= a) autoCount++;
        const key = cycle + ':' + autoCount + ':' + customBites.length;
        if (key !== biteKey) {
          const before = bites.length;
          biteKey = key; rebuild(autoCount);
          if (bites.length > before && t > 0.2) {
            const [bx, by] = bites[bites.length - 1];
            const F = flav[clamp(by, 0, lh - 1) * lw + clamp(bx, 0, lw - 1)];
            for (let k = 0; k < 3; k++) chips.push({ x: bx, y: by - 2, vx: (k - 1) * 9, vy: -14 - k * 4, t0: t, F });
          }
        }
        const popIn = (t - freshT < 0.6) ? Math.round((0.6 - (t - freshT)) * 16) : (tc < 1.2 ? Math.round((1.2 - tc) * 12) : 0);
        const ox = Math.round(x0 + dragX), oy = Math.round(y0 + dragY + Math.sin(t * 0.8) * 0.9) + popIn;
        d.set(bg);

        // Pavement splashes
        for (const dr of drips) {
          const e1 = Math.floor((t + dr.ph) / dr.P);
          for (let e = e1; e > e1 - 7 && e >= 0; e--) {
            const tr = e * dr.P - dr.ph + dr.P * 0.72, x = ox + dr.x, yl = pv + Math.round(dr.land + K.hash(e, dr.x, 3) * 1.5);
            const fall = Math.sqrt(2 * Math.max(1, yl - (y0 + lh + 6)) / G), tl = tr + fall, age = t - tl;
            if (age < 0) continue;
            const dry = clamp(age / 26, 0, 1), F = flav[(lh - 1) * lw + dr.x] === CH ? A : flav[(lh - 1) * lw + dr.x];
            const w = age < 0.15 ? 1 : 2 + (K.hash(e, 2, dr.x) < 0.5 ? 1 : 0), sx = Math.round(K.hash(e, 7, dr.x) * 2 - 1);
            for (let q = -w; q <= w; q++) for (let r = 0; r < 2; r++) {
              if (r === 1 && Math.abs(q) === w) continue;
              const xx = x + q + sx, yy = yl - r; if (xx < 0 || xx >= n || yy >= n) continue;
              const i = yy * n + xx; d[i] = mix(r === 1 && q === -1 && dry < 0.5 ? F[4] : F[r ? 2 : 1], bg[i], 0.15 + dry * 0.7);
            }
            if (age < 0.25) for (const s of [-1, 1]) put(d, n, x + sx + s * (w + 1), yl - 2, F[3]);
          }
        }

        // Stick(s) below lolly
        if (twinSticks) {
          for (const s0 of [sL, sR]) for (let y = lh; y < lh + 6; y++) for (let dx = 0; dx < 3; dx++) put(d, n, ox + s0 + dx, oy + y, dx === 0 ? WOOD[3] : dx === 2 ? WOOD[1] : WOOD[2]);
        } else {
          for (let y = lh; y < lh + 6; y++) for (let x = sx0; x < sx0 + sw; x++) put(d, n, ox + x, oy + y, x === sx0 ? WOOD[3] : x === sx0 + sw - 1 ? WOOD[1] : WOOD[2]);
        }

        // Lolly cells
        const gl = Math.floor(t * 3) % (lh + 8);
        for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
          const X0 = ox + x, Y0 = oy + y; if (X0 < 0 || X0 >= n || Y0 < 0 || Y0 >= n) continue;
          const i = y * lw + x;
          if (!inShape(x, y)) continue;
          if (eaten[i]) {
            if (stickAt(x, y)) d[Y0 * n + X0] = (twinSticks ? (x === sL || x === sR) : x === sx0) ? WOOD[3] : WOOD[2];
            continue;
          }
          const F = flav[i];
          let k = 2;
          if (!solid(x - 1, y) || !solid(x, y - 1)) k = 3;
          if (!solid(x + 1, y)) k = 1;
          else if (!solid(x + 2, y) || !solid(x, y + 1)) k = Math.min(k, 1);
          if (twinSticks && (x === (lw >> 1) - 1 || x === (lw >> 1)) && y > 3 && y < lh - 3) k = Math.min(k, 1);
          if (k === 2 && (x === 3 || x === 4) && y > 2 && y < lh * 0.78 && F !== CH && (y + x) % 9 !== 0) k = 3;
          if (k === 3 && x === 3 && y > 4 && y < lh * 0.5) k = 4;
          let c = F[k];
          if (rim[i] === 1) c = mix50(F[4], hx('#fffef8')); else if (rim[i] === 2) c = F[3];
          if (sprinkle[i] && !rim[i]) c = sprinkle[i];
          if (F !== CH && x >= 3 && x <= 4 && Math.abs(y - gl) < 1 && !rim[i]) c = F[4];
          d[Y0 * n + X0] = c;
        }
        // Coloured outline round lolly
        for (let y = -1; y <= lh; y++) for (let x = -1; x <= lw; x++) {
          if (solid(x, y) || (stickAt(x, y) && y < lh)) continue;
          const nb = solid(x - 1, y) ? [x - 1, y] : solid(x + 1, y) ? [x + 1, y] : solid(x, y - 1) ? [x, y - 1] : solid(x, y + 1) ? [x, y + 1] : null;
          if (!nb) continue;
          if (y >= lh && stickAt(x, lh - 1)) continue;
          const X0 = ox + x, Y0 = oy + y; if (X0 < 0 || X0 >= n || Y0 < 0 || Y0 >= n) continue;
          d[Y0 * n + X0] = mix(flav[nb[1] * lw + nb[0]][0], SKY[0], 0.22);
        }
        // Drips
        for (const dr of drips) {
          const a = ((t + dr.ph) % dr.P) / dr.P, F = flav[(lh - 1) * lw + dr.x] === CH ? A : flav[(lh - 1) * lw + dr.x];
          const x = ox + dr.x, yb = oy + lh;
          const len = a < 0.72 ? Math.round(a / 0.72 * 4) : Math.max(0, Math.round(4 - (a - 0.72) * 40));
          put(d, n, x - 1, yb, F[1]); put(d, n, x, yb, F[3]); put(d, n, x + 1, yb, F[2]); put(d, n, x + 2, yb, F[1]);
          for (let q = 1; q < len; q++) { put(d, n, x, yb + q, F[3]); put(d, n, x + 1, yb + q, F[1]); }
          if (len >= 2) { put(d, n, x, yb + len, F[4]); put(d, n, x + 1, yb + len, F[2]); put(d, n, x, yb + len + 1, F[1]); put(d, n, x + 1, yb + len + 1, F[0]); }
          const e1 = Math.floor((t + dr.ph) / dr.P);
          for (const e of [e1, e1 - 1]) {
            const tr = e * dr.P - dr.ph + dr.P * 0.72, age = t - tr;
            if (age < 0) continue;
            const yl = pv + Math.round(dr.land + K.hash(e, dr.x, 3) * 1.5), y = oy + lh + 6 + 0.5 * G * age * age;
            if (y > yl - 1) continue;
            const yy = Math.round(y);
            put(d, n, x, yy - 2, F[2]); put(d, n, x, yy - 1, F[4]); put(d, n, x + 1, yy - 1, F[2]); put(d, n, x, yy, F[2]); put(d, n, x + 1, yy, F[1]);
          }
        }
        drawHand(ox, oy);
        // Flying ice chips & dragged droplets
        for (let i = chips.length - 1; i >= 0; i--) {
          const c = chips[i], a = t - c.t0; if (a > 0.75) { chips.splice(i, 1); continue; }
          const xx = Math.round(ox + c.x + c.vx * a), yy = Math.round(oy + c.y + c.vy * a + 42 * a * a);
          put(d, n, xx, yy, c.F[4]); put(d, n, xx + 1, yy, c.F[2]); put(d, n, xx, yy + 1, c.F[2]);
        }
        for (let i = flingDrops.length - 1; i >= 0; i--) {
          const f = flingDrops[i], a = t - f.t0; if (a > 0.7) { flingDrops.splice(i, 1); continue; }
          const xx = Math.round(f.x + f.vx * a), yy = Math.round(f.y + f.vy * a + 55 * a * a);
          if (yy >= pv) { put(d, n, xx - 1, pv, f.F[2]); put(d, n, xx, pv, f.F[4]); put(d, n, xx + 1, pv, f.F[2]); continue; }
          put(d, n, xx, yy, f.F[4]); put(d, n, xx + 1, yy, f.F[2]);
        }
        // Extra diversity traits (Wrapper & Sky Detail)
        const stX = ox + (lw >> 1), stY = oy + lh + 2;
        if (wrapEx === 'Drip Guard') {
          for (let dx1 = -4; dx1 <= 4; dx1++) {
            put(d, n, stX + dx1, stY, Math.abs(dx1) === 4 ? hx('#e6d8cc') : 0xffffffff);
            if (Math.abs(dx1) <= 3) put(d, n, stX + dx1, stY + 1, hx('#d4c8be'));
          }
        } else if (wrapEx === 'Paper Napkin') {
          for (let dy1 = 0; dy1 < 5; dy1++) for (let dx1 = -3; dx1 <= 3; dx1++) {
            if (Math.abs(dx1) <= 3 - (dy1 >> 1)) put(d, n, stX + dx1, stY + dy1, (dy1 === 0 || dx1 === -3) ? 0xffffffff : hx('#f2ece2'));
          }
        } else if (wrapEx === 'Stick Stamp') {
          put(d, n, stX - 1, stY + 1, hx('#7c3820')); put(d, n, stX, stY + 1, hx('#c85a34')); put(d, n, stX + 1, stY + 1, hx('#7c3820'));
          put(d, n, stX, stY + 2, hx('#7c3820'));
        } else if (wrapEx === 'Ribbon Bow') {
          const rC = hx('#ee4e6c'), rH = hx('#ffa8ba');
          put(d, n, stX - 3, stY, rH); put(d, n, stX - 2, stY, rC); put(d, n, stX - 2, stY + 1, rC);
          put(d, n, stX + 2, stY, rC); put(d, n, stX + 3, stY, rH); put(d, n, stX + 2, stY + 1, rC);
          put(d, n, stX, stY, rH); put(d, n, stX - 1, stY + 2, rC); put(d, n, stX + 1, stY + 2, rC);
        }
        const skX = lcx > 24 ? 8 : n - 9;
        if (skyEx === 'Gulls') {
          for (const [gx1, gy1, ph] of [[skX, 8, 0], [skX + 5, 13, 1.8]]) {
            const fl = (Math.floor(t * 4 + ph) & 1);
            const xx = clamp(Math.round(gx1 + Math.sin(t * 0.7 + ph) * 2), 3, n - 4);
            put(d, n, xx, gy1, 0xffffffff);
            put(d, n, xx - 1, gy1 - fl, 0xffffffff); put(d, n, xx + 1, gy1 - fl, 0xffffffff);
            put(d, n, xx - 2, gy1 - 1 + fl, hx('#dce6f0')); put(d, n, xx + 2, gy1 - 1 + fl, hx('#dce6f0'));
          }
        } else if (skyEx === 'Kite') {
          const kx1 = clamp(Math.round(skX + Math.sin(t * 1.4) * 2), 4, n - 5), ky1 = 10 + (Math.sin(t * 2.1) > 0.3 ? 1 : 0);
          put(d, n, kx1, ky1 - 2, hx('#f44a58')); put(d, n, kx1 - 1, ky1 - 1, hx('#ffd848')); put(d, n, kx1, ky1 - 1, 0xffffffff); put(d, n, kx1 + 1, ky1 - 1, hx('#48b4e8'));
          put(d, n, kx1, ky1, hx('#f44a58')); put(d, n, kx1, ky1 + 1, hx('#ffd848'));
          for (let q = 2; q <= 6; q++) put(d, n, kx1 + Math.round(Math.sin(t * 3 + q) * 1.2), ky1 + q, (q & 1) ? hx('#ffe8a0') : hx('#f47890'));
        } else if (skyEx === 'Sun Rays') {
          for (let k = 0; k < 3; k++) {
            const rx1 = skX - 3 + k * 4;
            for (let q = 0; q < 14; q++) {
              const px1 = rx1 + (q >> 1), py1 = 2 + q;
              if (px1 >= 0 && px1 < n && py1 < pv - 4) d[py1 * n + px1] = mix(d[py1 * n + px1], hx('#fff6c8'), 0.24);
            }
          }
        } else if (skyEx === 'Clouds') {
          const cx1 = clamp(Math.round((skX + t * 1.1) % (n - 8)) + 4, 4, n - 5);
          for (let dx1 = -3; dx1 <= 3; dx1++) put(d, n, cx1 + dx1, 10, 0xffffffff);
          for (let dx1 = -2; dx1 <= 2; dx1++) put(d, n, cx1 + dx1, 9, 0xffffffff);
          put(d, n, cx1, 8, 0xffffffff);
        } else if (skyEx === 'Balloons') {
          for (const [bx1, by1, bc] of [[skX - 1, 11, hx('#f45870')], [skX + 3, 14, hx('#4cb4ec')]]) {
            const bob = Math.sin(t * 1.8 + bx1) > 0.3 ? -1 : 0;
            put(d, n, bx1, by1 - 1 + bob, 0xffffffff); put(d, n, bx1 + 1, by1 - 1 + bob, bc);
            put(d, n, bx1, by1 + bob, bc); put(d, n, bx1 + 1, by1 + bob, bc);
            put(d, n, bx1, by1 + 1 + bob, hx('#d8d4cc')); put(d, n, bx1, by1 + 2 + bob, hx('#d8d4cc'));
          }
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Sugar Frost: shimmering crystalline ice-sugar sparkles twinkling across the lolly & drifting cold mist!
          for (let k = 0; k < 5; k++) {
            const ph = (t * 2.2 + k * 0.21) % 1;
            const fx1 = ox + 2 + ((k * 4 + 3) % Math.max(4, lw - 4));
            const fy1 = oy + 2 + ((k * 5 + 2) % Math.max(4, lh - 4));
            const on = ((Math.floor(t * 4) + k) % 3) === 0;
            put(d, n, fx1, fy1, on ? 0xffffffff : hx('#d8f8ff'));
            if (on) {
              put(d, n, fx1 - 1, fy1, hx('#a8ecff')); put(d, n, fx1 + 1, fy1, hx('#a8ecff'));
              put(d, n, fx1, fy1 - 1, hx('#a8ecff')); put(d, n, fx1, fy1 + 1, hx('#a8ecff'));
            }
            // gentle drifting chill crystal outside edge
            const mx1 = clamp(Math.round(ox - 3 + (k & 1 ? lw + 6 : 0) + Math.sin(t * 2 + k) * 1.5), 1, n - 2);
            const my1 = clamp(Math.round(oy + 4 + ph * lh), 2, pv - 2);
            put(d, n, mx1, my1, hx('#e8fcff'));
          }
        } else if (rf.tier === 2) {
          // Secret · Golden Bee: plump buzzing golden bumblebee hovering eagerly beside the dripping ice lolly!
          const bx1 = clamp(Math.round(ox + (lcx > 24 ? -5 : lw + 5) + Math.sin(t * 2.8) * 2.5), 4, n - 5);
          const by1 = clamp(Math.round(oy + lh * 0.52 + Math.cos(t * 3.6) * 4.5), 5, pv - 6);
          const wg = (Math.floor(t * 14) & 1);
          const bY = hx('#ffd838'), bH = hx('#fff8b0'), bD = hx('#241812'), wC = hx('#eaf8ff');
          // rapid buzzing wings
          put(d, n, bx1 - 1, by1 - 1 - wg, 0xffffffff); put(d, n, bx1 + 1, by1 - 2 + wg, wC);
          // plump striped bee body
          put(d, n, bx1 - 2, by1, bD); put(d, n, bx1 - 1, by1, bY); put(d, n, bx1, by1, bD); put(d, n, bx1 + 1, by1, bY); put(d, n, bx1 + 2, by1, bD);
          put(d, n, bx1 - 1, by1 + 1, bH); put(d, n, bx1, by1 + 1, bD); put(d, n, bx1 + 1, by1 + 1, bY);
          // dotted buzz trail
          put(d, n, bx1 - (lcx > 24 ? 4 : -4), by1 + 1, bH);
        }
      };
    },
  });

  // ================================================================ 3. GARDEN SPRINKLER
  // Slightly larger, bolder kid sprite so they read great next to the sprinkler
  const GS_KID = [
    sprO(['K..HHHH..K', 'K.HHHHHH.K', 'K.HFFFFH.K', '.KFeFFeFK.', '..FFmmFF..', '...SSSS...', '..SSSSSS..', '..sSSSSs..', '...K..K...', '..K....K..', '.K......K.']),
    sprO(['...HHHH...', '..HHHHHH..', '..HFFFFH..', '..FeFFeF..', '.KFFmmFFK.', '.K.SSSS.K.', '..SSSSSS..', '..sSSSSs..', '...K..K...', '...K..K...', '..KK..KK..']),
  ];
  const GS_DOG = [
    sprO(['..........ee.', 't........hhhe', '.t......hkhhn', '..bbbbbbhhh..', '..bbbbbbbbb..', '..BbbbbbbbB..', '..l.l...l.l..', '.l...l.l...l.']),
    sprO(['..........ee.', '.........hhhe', 'tt......hkhhn', '..bbbbbbhhh..', '..bbbbbbbbb..', '..BbbbbbbbB..', '...ll...ll...', '...ll...ll...']),
  ];
  const GS_DUCK = sprO(['..yy..', '.ykyb.', 'yyyy..', 'yyyyy.', '.yyy..']);
  const GS_FLAM = sprO(['..pp..', '.pkpb.', '..p...', '..p...', '.pppp.', 'pppppp', '.pppp.', '..l...', '..ll..', '..l...']);
  const GS_SUITS = [['#a01e3a', '#e84e5e'], ['#1e4ca0', '#4288e6'], ['#d0801a', '#f8b434'], ['#167a6a', '#2cb89e'], ['#7a2c9a', '#b65cd4']];
  const GS_DOGS = { Golden: ['#8a5a22', '#c88c3c', '#e8b866', '#5a3418'], Spotty: ['#7a7278', '#d8d0c8', '#f4efe6', '#2a2228'], Brown: ['#4a2618', '#7a4428', '#a46a40', '#24120c'] };
  const GS_HOSES = { Green: ['#164a26', '#2a7a36', '#56b04a'], Yellow: ['#7a5a10', '#c89a1a', '#f4d040'], Orange: ['#7a3010', '#c85a1a', '#f48a34'] };
  const GS_LIGHTS = {
    'High Noon': { sky: ['#5aaee8', '#80c4ee', '#a8daf2'], light: ['#4c9a42', '#78b844', '#a4d24e'], dark: ['#2e7238', '#4e9438', '#74b03e'], wet: ['#388646', '#4c9e4e', '#5cb060'], wetd: ['#246a48', '#388442', '#56a04c'], water: ['#3a86c4', '#78c0ec', '#bfe8fa', '#ffffff'], ink: '#1a2a22' },
    'Golden Evening': { sky: ['#c87058', '#eb9e68', '#f8d290'], light: ['#6a8e34', '#9aa83c', '#c8be4e'], dark: ['#466c2e', '#6c8832', '#949e3a'], wet: ['#4a7a42', '#6e9444', '#92aa50'], wetd: ['#345c3c', '#4e743a', '#728e42'], water: ['#6476a8', '#b8a8c4', '#ffe0b4', '#fff8e0'], ink: '#241c2c' },
    'Morning Dew': { sky: ['#88c4ee', '#b2dcf6', '#e0f2f8'], light: ['#469652', '#70b65a', '#9ed470'], dark: ['#2a6e46', '#488e4c', '#6cae5a'], wet: ['#34865c', '#4ca068', '#68bc7e'], wetd: ['#20664e', '#368056', '#529c68'], water: ['#3a8ac4', '#7cc8ec', '#c8f2fc', '#f8ffff'], ink: '#16282a' },
    'Summer Shower': { sky: ['#40587c', '#5e789c', '#88a0be'], light: ['#367c44', '#52984a', '#76b458'], dark: ['#225c3c', '#387640', '#54924a'], wet: ['#266c50', '#38845c', '#4e9e70'], wetd: ['#1a5244', '#286a4c', '#3e845c'], water: ['#3876b0', '#70b4e4', '#bce4fa', '#eefaff'], ink: '#14202c' },
  };
  const GS_GARDENS = {
    Fence: ['#4a3020', '#7a5232', '#a6764a', '#c8986a'],
    Hedge: ['#14321e', '#1e4a26', '#2c6230', '#427a38'],
    'Brick Wall': ['#5a2a24', '#8a4232', '#b05e44', '#cc8060'],
    Patio: ['#483428', '#78563c', '#a87c54', '#d8b482'],
  };

  add({
    name: 'Garden Sprinkler', countTraits: ["Sky","Yard Prop","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to boost pressure, make splashers leap, and burst a rainbow; drag to aim a super-soaker arc.',
    recipe: 'A garden sprinkler on a striped summer lawn — whirly arms, oscillating fan, daisy crown or frog fountain — throwing arcing jets of water with a shimmering rainbow as a kid, dog, ducklings or lawn flamingo splash in the mist. High noon, golden evening, morning dew or summer shower. Tap to surge; drag to aim the jet.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Garden Sprinkler', ['Firework Fountain', 'Optic Cascade', 'Bioluminescent Pond']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---- LEGENDARY EDITIONS FOR GARDEN SPRINKLER ----
      if (leg) {
        const LR = leg.R;
        const cx = LR.int(22, 28), cy = LR.int(33, 36), back = LR.int(12, 14), hy = cy - 7;
        const spin = LR.sign() * LR.range(0.65, 0.9), ph0 = LR.range(-0.4, 0.4) - 3 * spin;

        if (leg.id === 0) {
          // ---- LEGENDARY 0: FIREWORK FOUNTAIN ----
          const spK = LR.pick(['Gold & Crimson', 'Cyan & Violet', 'Emerald & Amber']);
          const lnK = LR.pick(['Paper String', 'Floating Sky', 'Moonlit Arch']);
          const shK = LR.pick(['Catherine Wheel', 'Roman Fan', 'Starburst Crown']);
          T(g, 'Sparks', spK); T(g, 'Lanterns', lnK); T(g, 'Show', shK);

          const SP = {
            'Gold & Crimson': pal(['#7a1820', '#d83830', '#ff9830', '#ffe478', '#fffce8']),
            'Cyan & Violet': pal(['#32186a', '#7c38c8', '#48b8f0', '#a4f0ff', '#f4ffff']),
            'Emerald & Amber': pal(['#14503c', '#289868', '#e8a22c', '#ffe278', '#fffce6']),
          }[spK];
          const SKY = pal(['#080a1c', '#101430', '#1a2048']), LAWN = pal(['#0c181e', '#142628', '#1e3634']), INK = hx('#0a0c18');
          const bg = new Uint32Array(n * n), BL = { n, d: bg };
          grad(BL, 0, back, SKY);
          for (let k = 0; k < 16; k++) put(bg, n, LR.int(1, n - 2), LR.int(1, back - 2), SP[3]);
          for (let y = back; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = LAWN[((y >> 2) & 1) ? 0 : 1];
          // Lantern backdrop
          if (lnK === 'Paper String') {
            for (let x = 0; x < n; x++) {
              const y = back - 3 + Math.round(Math.sin(x * 0.25) * 1.4);
              put(bg, n, x, y, INK);
              if (x % 8 === 4) { for (let dy = 0; dy < 3; dy++) for (let dx = -1; dx <= 1; dx++) put(bg, n, x + dx, y + dy, dx === 0 && dy === 1 ? SP[4] : SP[2]); }
            }
          } else if (lnK === 'Floating Sky') {
            for (let k = 0; k < 5; k++) {
              const lx = 6 + k * 9, ly = 2 + (k % 3) * 3;
              for (let dy = 0; dy < 3; dy++) for (let dx = -1; dx <= 1; dx++) put(bg, n, lx + dx, ly + dy, dy === 2 && dx === 0 ? SP[4] : SP[2]);
            }
          } else {
            for (let x = 0; x < n; x++) {
              const ay = Math.round(back - 8 + ((x - 25) * (x - 25)) * 0.015);
              if (ay >= 0 && ay < back) { put(bg, n, x, ay, SP[1]); put(bg, n, x, ay + 1, SP[0]); }
            }
          }
          const bursts = [];
          const DT = 1 / 24, LIFE = 1.6, G = 38;
          let boostT = -9, tapCnt = 0;

          return (t) => {
            for (const tp of g.input.taps()) {
              tapCnt++; boostT = t;
              bursts.push({ x: tp.x * n, y: tp.y * n, t0: t });
            }
            const bst = t - boostT < 2.2 ? 1.38 : 1.0;
            d.set(bg);
            // Warm glowing light pool under fountain
            for (let y = cy - 4; y <= cy + 6; y++) for (let x = cx - 12; x <= cx + 12; x++) {
              const q = ((x - cx) / 12) ** 2 + ((y - cy - 1) / 5) ** 2;
              if (q < 1 && x >= 0 && x < n && y >= back && y < n) d[y * n + x] = mix50(d[y * n + x], q < 0.45 ? SP[2] : SP[0]);
            }
            // Iron & brass firework base
            for (let dx = -6; dx <= 6; dx++) { put(d, n, cx + dx, cy, SP[1]); put(d, n, cx + dx, cy + 1, INK); }
            for (let y = hy; y <= cy; y++) { put(d, n, cx, y, SP[1]); put(d, n, cx + 1, y, SP[3]); }
            // Big soaring pyrotechnic spark arcs + twinkling star bursts
            const k1 = Math.floor(t / DT);
            const jets = shK === 'Catherine Wheel' ? 2 : shK === 'Roman Fan' ? 5 : 4;
            for (let j = 0; j < jets; j++) {
              for (let k = k1; k > k1 - 34; k--) {
                const te = k * DT, a = t - te; if (a < 0 || a > LIFE) continue;
                let vx, vy;
                if (shK === 'Catherine Wheel') {
                  const th = te * spin * 1.6 + ph0 + j * Math.PI;
                  const side = Math.cos(th) >= 0 ? 1 : -1;
                  vx = (side * 12 + Math.cos(th) * 8) * bst; vy = (-28 - Math.abs(Math.sin(th)) * 5) * bst;
                } else if (shK === 'Roman Fan') {
                  const fan = (j - 2) * 0.42 + Math.sin(te * 2) * 0.25;
                  vx = Math.sin(fan) * 24 * bst; vy = -Math.cos(fan) * 30 * bst;
                } else {
                  const th = te * spin + (j * TAU / 4);
                  vx = Math.cos(th) * 19 * bst; vy = (-28 + (j & 1) * 5) * bst;
                }
                const px = Math.round(cx + vx * a), py = Math.round(hy + vy * a + 0.5 * G * a * a);
                const c = a < 0.28 ? SP[4] : a < 0.65 ? SP[3] : a < 1.05 ? SP[2] : SP[1];
                put(d, n, px, py, c);
                if (a < 0.55) put(d, n, px + 1, py, SP[3]);
                if (a > 0.72 && ((k % 4) === 0)) {
                  put(d, n, px - 1, py, SP[3]); put(d, n, px + 1, py, SP[3]);
                  put(d, n, px, py - 1, SP[4]); put(d, n, px, py + 1, SP[2]);
                }
              }
            }
            // Aimed sparkler stream when dragging
            if (g.input.down && g.input.inside) {
              const tx = g.input.x * n, ty = g.input.y * n;
              for (let s = 0; s <= 14; s++) {
                const f = s / 14, px = Math.round(cx + (tx - cx) * f), py = Math.round(hy + (ty - hy) * f - Math.sin(Math.PI * f) * 7);
                put(d, n, px, py, s > 10 ? SP[4] : SP[3]); put(d, n, px + 1, py, SP[2]);
              }
              for (let r = 0; r < 6; r++) {
                const ang = (r / 6) * TAU + t * 5;
                put(d, n, Math.round(tx + Math.cos(ang) * 3), Math.round(ty + Math.sin(ang) * 3), SP[4]);
              }
            }
            // Silhouetted rim-lit kid cheering
            const hop = t - boostT < 0.8 ? 3 : ((Math.floor(t * 4) & 1) ? 1 : 0);
            K.blit(g, GS_KID[hop > 1 ? 0 : 1], 2, n - 12 - hop, { H: INK, F: INK, e: SP[3], m: SP[2], S: SP[0], s: SP[1], K: INK, o: SP[2] });
            // Tap firework bursts
            for (let i = bursts.length - 1; i >= 0; i--) {
              const b = bursts[i], a = t - b.t0; if (a > 0.85) { bursts.splice(i, 1); continue; }
              const rad = 2 + a * 16;
              for (let r = 0; r < 10; r++) {
                const ang = (r / 10) * TAU;
                put(d, n, Math.round(b.x + Math.cos(ang) * rad), Math.round(b.y + Math.sin(ang) * rad + a * 4), a < 0.4 ? SP[4] : SP[2]);
              }
            }
          };
        }

        if (leg.id === 1) {
          // ---- LEGENDARY 1: OPTIC CASCADE (Tron-like · Optic Fiber Core) ----
          const grK = LR.pick(['Tron Cyan', 'Solar Amber', 'Hyper Magenta']);
          const crK = LR.pick(['Pulse Spire', 'Prism Array', 'Gyro Torus']);
          const hzK = LR.pick(['Data Spires', 'Optic Arch', 'Circuit Wall']);
          T(g, 'Grid', grK); T(g, 'Core', crK); T(g, 'Horizon', hzK);

          const TP = {
            'Tron Cyan': {
              void: ['#040714', '#080e22', '#0f1a38'],
              obs: ['#070b16', '#10182c', '#1a2848'],
              grid: ['#122242', '#1d3664'],
              fib: ['#106e9e', '#24d0fa', '#98f6ff', '#f4ffff'],
              acc: ['#c85614', '#ff982c', '#ffea98'],
            },
            'Solar Amber': {
              void: ['#080614', '#110d24', '#1c153a'],
              obs: ['#0b0918', '#15122a', '#241e44'],
              grid: ['#1c183c', '#2c255c'],
              fib: ['#a84210', '#f88820', '#ffd858', '#fffce0'],
              acc: ['#1282b4', '#40e8ff', '#d8ffff'],
            },
            'Hyper Magenta': {
              void: ['#080516', '#130b2c', '#22144a'],
              obs: ['#0b071a', '#171032', '#261b4e'],
              grid: ['#1f1446', '#33206c'],
              fib: ['#981866', '#f440a8', '#ffa2e4', '#fff2fa'],
              acc: ['#147cb8', '#3ce0ff', '#dcffff'],
            },
          }[grK];
          const VD = pal(TP.void), OBS = pal(TP.obs), GRD = pal(TP.grid), FIB = pal(TP.fib), ACC = pal(TP.acc);

          // Precompute pitch-dark Tron arena, subtle cool perspective laser grid & obsidian horizon
          const bg = new Uint32Array(n * n), BL = { n, d: bg };
          grad(BL, 0, back, VD);
          // Subtle high-altitude data-star specks
          for (let k = 0; k < 12; k++) put(bg, n, LR.int(1, n - 2), LR.int(1, back - 2), GRD[1]);
          // Deep obsidian perspective grid floor (cool recessed grid so glowing fiber arcs pop!)
          for (let y = back; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = OBS[0];
          // Perspective radial grid lines from vanishing point (25, back - 5)
          for (let k = -4; k <= 4; k++) {
            const bx = 25 + k * 14;
            line(g, 25 + k * 2, back + 1, bx, n - 1, (x, y) => {
              if (y > back && y < n && x >= 0 && x < n) bg[y * n + x] = (k === 0 || Math.abs(k) === 2) ? GRD[1] : GRD[0];
            });
          }
          const hLines = [back, back + 3, back + 7, back + 12, back + 19, back + 28];
          for (let hi = 0; hi < hLines.length; hi++) {
            const gy = hLines[hi];
            if (gy >= n) continue;
            const c = hi === 0 ? FIB[0] : hi === 1 ? GRD[1] : GRD[0];
            for (let x = 0; x < n; x++) bg[gy * n + x] = c;
          }

          // Horizon dark obsidian monoliths with restrained fiber trim (never competing with center arcs)
          const hzNodes = [];
          if (hzK === 'Data Spires') {
            const spList = [[3, 8, 5], [12, 10, 4], [34, 10, 5], [43, 8, 4]];
            for (const [sx, sh, sw] of spList) {
              const y0 = Math.max(1, back - sh);
              for (let y = y0; y < back; y++) for (let dx = 0; dx < sw; dx++) {
                const x = sx + dx;
                const edge = dx === 0 || dx === sw - 1 || y === y0;
                put(bg, n, x, y, edge ? GRD[1] : (dx === (sw >> 1) && (y & 1) ? FIB[0] : OBS[1]));
              }
              hzNodes.push([sx + (sw >> 1), y0]);
            }
          } else if (hzK === 'Optic Arch') {
            for (let x = 3; x < n - 3; x++) {
              const dx = (x - 24.5) / 21;
              const ay = Math.round(back - 10 * (1 - dx * dx));
              if (ay >= 1 && ay < back) {
                put(bg, n, x, ay, FIB[0]); put(bg, n, x, ay + 1, GRD[1]);
                if (x % 8 === 0) hzNodes.push([x, ay]);
              }
            }
            for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
              const r = Math.hypot(dx, dy);
              if (r <= 3.3 && r >= 2.1) put(bg, n, 25 + dx, back - 5 + dy, FIB[1]);
            }
            hzNodes.push([25, back - 5]);
          } else {
            for (let y = back - 7; y < back; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === back - 7 ? GRD[1] : OBS[1];
            for (let k = 0; k < 5; k++) {
              const bx = 4 + k * 10;
              line(g, bx, back - 2, bx + 4, back - 2, (x, y) => put(bg, n, x, y, GRD[1]));
              line(g, bx + 4, back - 2, bx + 6, back - 5, (x, y) => put(bg, n, x, y, FIB[0]));
              hzNodes.push([bx + 6, back - 5]);
            }
          }

          // Snaking dark obsidian optic power conduit feeding into emitter core
          const cablePts = [];
          const cSide = LR.sign();
          for (let k = 0; k <= 26; k++) {
            const f = k / 26;
            const x = Math.round(cx + cSide * (6 + f * 24));
            const y = Math.round(cy + 2 + f * 8 + Math.sin(f * 6.5) * 1.8);
            if (x >= 0 && x < n && y > back && y < n - 1) {
              put(bg, n, x, y - 1, OBS[2]);
              put(bg, n, x, y, FIB[0]);
              put(bg, n, x, y + 1, OBS[0]);
              cablePts.push([x, y]);
            }
          }
          // Solid dark obsidian floor pad + glowing outer ring under emitter core
          for (let dy = -3; dy <= 4; dy++) for (let dx = -10; dx <= 10; dx++) {
            const q = (dx / 10) ** 2 + (dy / 3.6) ** 2;
            if (q <= 1) put(bg, n, cx + dx, cy + 2 + dy, q > 0.72 ? FIB[1] : q > 0.45 ? OBS[1] : OBS[0]);
          }

          let surgeT = -9, tapCnt = 0;
          const shocks = [];

          return (t) => {
            for (const tp of g.input.taps()) {
              tapCnt++; surgeT = t;
              shocks.push({ x: tp.x * n, y: tp.y * n, t0: t });
            }
            const bst = t - surgeT < 1.8 ? 1.32 : 1.0;
            const hot = t - surgeT < 1.0;
            const pTick = (t * 16) | 0;
            d.set(bg);

            // Blinking horizon light nodes
            for (let k = 0; k < hzNodes.length; k++) {
              const [nx, ny] = hzNodes[k];
              const pulse = ((pTick >> 2) + k) % 3 === 0;
              put(d, n, nx, ny, pulse ? ACC[2] : FIB[2]);
            }

            // Photon packets zipping along the obsidian supply cable into the core
            for (let p = 0; p < 3; p++) {
              const idx = cablePts.length - 1 - (((pTick + p * 9) % Math.max(1, cablePts.length)));
              const pt = cablePts[idx];
              if (pt) {
                put(d, n, pt[0], pt[1], hot ? ACC[2] : FIB[3]);
                if (idx > 0) put(d, n, cablePts[idx - 1][0], cablePts[idx - 1][1], FIB[2]);
              }
            }

            // Bold Dark Obsidian sprinkler core stitched with razor-bright glowing fiber seams
            if (crK === 'Pulse Spire') {
              for (let y = hy; y <= cy + 2; y++) {
                const hw = y > cy - 2 ? 5 : y > hy + 2 ? 3 : 2;
                for (let dx = -hw; dx <= hw; dx++) {
                  const ad = Math.abs(dx);
                  put(d, n, cx + dx, y, ad === hw ? FIB[2] : dx === 0 ? FIB[3] : OBS[1]);
                }
              }
              // Hovering luminous emitter ring
              const rot = t * 2.4 * bst;
              for (let k = 0; k < 14; k++) {
                const a = rot + (k / 14) * TAU;
                put(d, n, Math.round(cx + Math.cos(a) * 7), Math.round(hy - 1 + Math.sin(a) * 2.2), (k % 7 === 0) ? ACC[2] : FIB[3]);
              }
            } else if (crK === 'Prism Array') {
              for (let dy = -3; dy <= 3; dy++) {
                const hw = 8 - Math.abs(dy);
                for (let dx = -hw; dx <= hw; dx++) {
                  const edge = Math.abs(dx) === hw || dy === -3 || dy === 3;
                  put(d, n, cx + dx, cy - 1 + dy, edge ? FIB[2] : OBS[1]);
                }
              }
              for (let j = -2; j <= 2; j++) {
                put(d, n, cx + j * 3, cy - 4, hot ? ACC[2] : FIB[3]);
                put(d, n, cx + j * 3, cy - 3, FIB[3]);
              }
            } else {
              for (let dx = -6; dx <= 6; dx++) { put(d, n, cx + dx, cy + 2, Math.abs(dx) === 6 ? FIB[3] : OBS[1]); put(d, n, cx + dx, cy + 1, FIB[1]); }
              put(d, n, cx, cy, FIB[3]); put(d, n, cx, cy - 1, ACC[2]); put(d, n, cx, cy - 2, FIB[3]);
              const rot = t * 2.8 * bst;
              for (let k = 0; k < 16; k++) {
                const a = rot + (k / 16) * TAU;
                const gx = Math.round(cx + Math.cos(a) * 8), gy = Math.round(hy + 1 + Math.sin(a) * 2.8);
                put(d, n, gx, gy, (k % 8 === 0) ? ACC[2] : FIB[3]);
              }
            }

            // Continuous Blazing Optic Fiber Arcs (line-connected, zero gaps!) + pulsing white-hot/accent photon orbs
            const numArcs = crK === 'Prism Array' ? 5 : crK === 'Gyro Torus' ? 4 : 2;
            const ey0 = crK === 'Prism Array' ? cy - 4 : hy - 1;
            for (let j = 0; j < numArcs; j++) {
              let ex, ey, apex;
              if (crK === 'Prism Array') {
                const sweep = Math.sin(t * 1.6 * bst) * 4.5;
                ex = cx + (j - 2) * 9.5 * bst + sweep;
                ey = cy + 3 + (2 - Math.abs(j - 2)) * 2;
                apex = (18 + (2 - Math.abs(j - 2)) * 3) * bst;
              } else if (crK === 'Gyro Torus') {
                const th = t * 1.45 * bst + j * (TAU / 4);
                ex = cx + Math.cos(th) * 20 * bst;
                ey = cy + 2 + Math.sin(th) * 6.5;
                apex = (17 + (j & 1) * 3) * bst;
              } else {
                const th = t * spin * 1.5 * bst + ph0 + j * Math.PI;
                const side = Math.cos(th) >= 0 ? 1 : -1;
                ex = cx + (side * 16 + Math.cos(th) * 5) * bst;
                ey = cy + 2 + Math.sin(th) * 6;
                apex = 20 * bst;
              }
              const sx0 = crK === 'Prism Array' ? cx + (j - 2) * 3 : cx;
              let prevX = Math.round(sx0), prevY = Math.round(ey0);
              const steps = 18;
              for (let s = 1; s <= steps; s++) {
                const f = s / steps;
                const px = Math.round(sx0 + (ex - sx0) * f);
                const py = Math.round(ey0 + (ey - ey0) * f - Math.sin(Math.PI * f) * apex);
                const col = s < 10 ? FIB[2] : FIB[1];
                line(g, prevX, prevY, px, py, (x, y) => {
                  put(d, n, x, y, col);
                  if (s < 8) put(d, n, x, y + 1, FIB[0]);
                });
                // Blazing travelling photon node orbs along the fiber strand
                if (((s - (pTick >> 1) + j * 3) & 5) === 0) {
                  const nCol = (hot || (s & 1) === 0) ? ACC[2] : FIB[3];
                  put(d, n, px, py, FIB[3]);
                  put(d, n, px - 1, py, nCol); put(d, n, px + 1, py, nCol);
                  put(d, n, px, py - 1, nCol);
                }
                prevX = px; prevY = py;
              }
              // Glowing neon impact node/ring on the Tron floor
              const ix = Math.round(ex), iy = Math.round(ey);
              if (iy > back && iy < n) {
                put(d, n, ix, iy, FIB[3]);
                put(d, n, ix - 2, iy, ACC[1]); put(d, n, ix + 2, iy, ACC[1]);
                put(d, n, ix - 1, iy, FIB[2]); put(d, n, ix + 1, iy, FIB[2]);
                put(d, n, ix, iy - 1, FIB[2]); put(d, n, ix, iy + 1, FIB[1]);
              }
            }

            // Sleek Obsidian Tron Light-Runner silhouette with neon circuit suit trim
            const hop = t - surgeT < 0.75 ? 4 : ((Math.floor(t * 4) & 1) ? 1 : 0);
            const rx = cSide > 0 ? 2 : n - 12;
            K.blit(g, GS_KID[hop > 1 ? 0 : 1], rx, n - 12 - hop, {
              H: OBS[1], F: OBS[0], e: ACC[2], m: FIB[2], S: OBS[1], s: FIB[2], K: OBS[0], o: FIB[2],
            });

            // Live drag hard-light optic laser conduit + spinning target reticle
            if (g.input.down && g.input.inside) {
              const tx = Math.round(g.input.x * n), ty = Math.round(g.input.y * n);
              for (let s = 0; s <= 18; s++) {
                const f = s / 18;
                const px = Math.round(cx + (tx - cx) * f), py = Math.round(ey0 + (ty - ey0) * f - Math.sin(Math.PI * f) * 6);
                put(d, n, px, py, ((s - pTick) & 3) === 0 ? ACC[2] : FIB[3]);
                put(d, n, px, py + 1, FIB[1]);
              }
              for (let q = -3; q <= 3; q++) {
                if (q !== 0) { put(d, n, tx + q, ty, ACC[1]); put(d, n, tx, ty + q, ACC[1]); }
              }
              put(d, n, tx, ty, FIB[3]);
            }

            // Tap diamond neon shockwave pulses
            for (let i = shocks.length - 1; i >= 0; i--) {
              const sh = shocks[i], a = t - sh.t0; if (a > 0.75) { shocks.splice(i, 1); continue; }
              const rad = Math.round(2 + a * 18);
              const col = a < 0.35 ? ACC[2] : FIB[2];
              for (let q = -rad; q <= rad; q++) {
                const r2 = rad - Math.abs(q);
                put(d, n, Math.round(sh.x + q), Math.round(sh.y - r2 * 0.65), col);
                put(d, n, Math.round(sh.x + q), Math.round(sh.y + r2 * 0.65), col);
              }
            }
          };
        }

        // ---- LEGENDARY 2: BIOLUMINESCENT POND ----
        const glK = LR.pick(['Abyssal Cyan', 'Moonlit Violet', 'Coral Nectar']);
        const bnK = LR.pick(['Cattail Reeds', 'Bamboo Bridge', 'Mossy Lanterns']);
        const lfK = LR.pick(['Leaping Koi', 'Pond Frogs', 'Water Sprites']);
        T(g, 'Glow', glK); T(g, 'Bank', bnK); T(g, 'Life', lfK);

        const GL = {
          'Abyssal Cyan': pal(['#0e3e58', '#1a88a8', '#4ee4f2', '#c8ffff']),
          'Moonlit Violet': pal(['#2c1858', '#6e34b8', '#c474ff', '#f4dcff']),
          'Coral Nectar': pal(['#5c1c32', '#be3860', '#ff7ca0', '#ffe0ea']),
        }[glK];
        const WAT = pal(['#060d1c', '#0b182e', '#122644', '#1d3a60']), PAD = pal(['#0c2624', '#16443a', '#266a54']);
        const bg = new Uint32Array(n * n), BL = { n, d: bg };
        grad(BL, 0, back, pal(['#050816', '#0a1228', '#12203e']));
        for (let y = back; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = WAT[clamp(((y - back) / 10) | 0, 0, 2)];
        // Pond bank silhouette
        if (bnK === 'Cattail Reeds') {
          for (let x = 2; x < n - 2; x += 5) {
            const h = 6 + (x % 4);
            for (let y = back - h; y < back + 1; y++) put(bg, n, x, y, PAD[1]);
            put(bg, n, x, back - h, GL[1]); put(bg, n, x, back - h + 1, GL[2]);
          }
        } else if (bnK === 'Bamboo Bridge') {
          for (let x = 0; x < n; x++) {
            const by = back - 3 - Math.round(Math.sin(Math.PI * x / n) * 4);
            put(bg, n, x, by, GL[1]); put(bg, n, x, by + 1, WAT[3]);
            if (x % 7 === 0) for (let y = by; y <= back + 1; y++) put(bg, n, x, y, WAT[3]);
          }
        } else {
          for (const lx of [10, 25, 40]) {
            for (let dy = -4; dy <= 0; dy++) for (let dx = -2; dx <= 2; dx++) put(bg, n, lx + dx, back + dy, (dy === -2 && Math.abs(dx) <= 1) ? GL[3] : PAD[1]);
          }
        }
        // Floating lily pads on pond
        const pads = [[8, 38, 5], [40, 36, 5], [14, 24, 4], [37, 25, 4], [25, 44, 4]];
        for (const [px, py, r] of pads) {
          for (let dy = -2; dy <= 2; dy++) for (let dx = -r; dx <= r; dx++) {
            if (((dx / r) ** 2 + (dy / 2.2) ** 2) <= 1 && !(dx > 1 && dy === 0)) put(bg, n, px + dx, py + dy, dy < 0 ? PAD[2] : PAD[1]);
          }
        }
        const ripples = [];
        let surgeT = -9;

        return (t) => {
          for (const tp of g.input.taps()) {
            surgeT = t;
            ripples.push({ x: tp.x * n, y: Math.max(back + 2, tp.y * n), t0: t });
          }
          const bst = t - surgeT < 2 ? 1.35 : 1.0;
          d.set(bg);
          // Ambient glowing pond ripples around fountain
          for (let r = 0; r < 2; r++) {
            const ph = ((t * 0.6 + r * 0.5) % 1), rx = 5 + ph * 17, ry = 2 + ph * 6;
            const col = ph < 0.5 ? GL[2] : GL[1];
            for (let k = 0; k < 20; k++) {
              const a = (k / 20) * TAU;
              put(d, n, Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), col);
            }
          }
          // Glowing crystal lotus fountain at center (multi-petal bloom)
          for (let dx = -7; dx <= 7; dx++) put(d, n, cx + dx, cy, Math.abs(dx) > 5 ? PAD[1] : PAD[2]);
          for (let dx = -5; dx <= 5; dx++) put(d, n, cx + dx, cy - 1, Math.abs(dx) >= 4 ? GL[1] : GL[2]);
          for (let dx = -4; dx <= 4; dx++) put(d, n, cx + dx, cy - 2, Math.abs(dx) <= 1 ? GL[3] : GL[2]);
          for (let dx = -2; dx <= 2; dx++) put(d, n, cx + dx, cy - 3, dx === 0 ? hx('#ffffff') : GL[3]);
          put(d, n, cx, cy - 4, hx('#ffffff'));
          // Luminous bioluminescent liquid-light arcs (4 rotating ribbons with splash rings)
          for (let j = 0; j < 4; j++) {
            const th = t * 1.1 + j * (TAU / 4);
            const ex = cx + Math.cos(th) * 18 * bst, ey = cy + Math.sin(th) * 6.5;
            for (let s = 1; s <= 20; s++) {
              const f = s / 20;
              const px = Math.round(cx + (ex - cx) * f), py = Math.round(cy - 3 + (ey - (cy - 3)) * f - Math.sin(Math.PI * f) * (14 * bst));
              put(d, n, px, py, s < 7 ? GL[3] : s < 14 ? GL[2] : GL[1]);
              if (s < 14) put(d, n, px + 1, py, s < 6 ? GL[2] : GL[1]);
            }
            put(d, n, Math.round(ex), Math.round(ey), GL[3]);
            put(d, n, Math.round(ex) - 1, Math.round(ey), GL[2]);
            put(d, n, Math.round(ex) + 1, Math.round(ey), GL[2]);
          }
          // Glowing pond life leaping
          if (lfK === 'Leaping Koi') {
            for (let k = 0; k < 2; k++) {
              const p = ((t * 0.55 + k * 0.5) % 1);
              const kx = Math.round((k === 0 ? 10 : 38) + (p - 0.5) * 8), ky = Math.round(37 - Math.sin(Math.PI * p) * 9);
              put(d, n, kx, ky, GL[3]); put(d, n, kx + 1, ky, GL[2]); put(d, n, kx - 1, ky + 1, GL[1]);
            }
          } else if (lfK === 'Pond Frogs') {
            for (const [fx, fy] of [[8, 36], [40, 34]]) {
              const hop = Math.sin(t * 3 + fx) > 0.7 ? 2 : 0;
              put(d, n, fx, fy - hop, GL[2]); put(d, n, fx + 1, fy - hop, GL[2]); put(d, n, fx, fy - 1 - hop, GL[3]);
            }
          } else {
            for (let k = 0; k < 5; k++) {
              const sx = Math.round(cx + Math.cos(t * 1.4 + k * 1.3) * 14), sy = Math.round(24 + Math.sin(t * 2.1 + k) * 7);
              put(d, n, sx, sy, GL[3]); put(d, n, sx + 1, sy, GL[1]);
            }
          }
          // Drag glowing water-light trail
          if (g.input.down && g.input.inside) {
            const tx = g.input.x * n, ty = g.input.y * n;
            for (let s = 0; s <= 14; s++) {
              const f = s / 14, px = Math.round(cx + (tx - cx) * f), py = Math.round(cy - 3 + (ty - (cy - 3)) * f - Math.sin(Math.PI * f) * 7);
              put(d, n, px, py, GL[3]); put(d, n, px, py + 1, GL[2]);
            }
          }
          for (let i = ripples.length - 1; i >= 0; i--) {
            const r = ripples[i], a = t - r.t0; if (a > 0.9) { ripples.splice(i, 1); continue; }
            const rx = 2 + a * 16, ry = 1 + a * 6;
            for (let k = 0; k < 16; k++) { const ang = (k / 16) * TAU; put(d, n, Math.round(r.x + Math.cos(ang) * rx), Math.round(r.y + Math.sin(ang) * ry), a < 0.4 ? GL[3] : GL[2]); }
          }
        };
      }

      // ---- STANDARD GARDEN SPRINKLER (Rich variety across Type, Light, Garden, Splasher) ----
      const spType = chooseW(R, g, 'Whirly Arms', [['Whirly Arms', 28], ['Oscillator', 26], ['Daisy Spray', 24], ['Frog Fountain', 22]]);
      const lightK = chooseW(R, g, 'High Noon', [['High Noon', 24], ['Golden Evening', 28], ['Morning Dew', 24], ['Summer Shower', 24]]);
      const gardenK = chooseW(R, g, 'Fence', [['Fence', 26], ['Hedge', 24], ['Brick Wall', 25], ['Patio', 25]]);
      const runner = chooseW(R, g, 'Kid', [['Kid', 26], ['Dog', 22], ['Kid & Dog', 22], ['Ducklings', 18], ['Flamingo & Dog', 12]]);
      const hoseK = g.home ? 'Green' : R.pick(Object.keys(GS_HOSES));
      const dogK = g.home ? 'Golden' : R.pick(Object.keys(GS_DOGS));
      const splasherTrait = runner === 'Dog' ? dogK + ' Dog' : runner === 'Kid & Dog' ? 'Kid & Dog' : runner;
      const rf = rareOf(g, 'Garden Sprinkler', 'Double Rainbow', 'Soap Bubbles');
      const E = extraOf(g, 'Garden Sprinkler');
      const yardEx = g.home ? 'Beach Ball' : E.pick(['Beach Ball', 'Watering Can', 'Pinwheel', 'Garden Gnome', 'Bucket']);
      const skyEx = g.home ? 'Clear' : E.pick(['Clear', 'Puffy Clouds', 'Sunburst', 'Paper Plane', 'Swallows']);
      T(g, 'Type', spType); T(g, 'Light', lightK); T(g, 'Garden', gardenK); T(g, 'Splasher', splasherTrait);
      T(g, 'Yard Prop', yardEx); T(g, 'Sky', skyEx); T(g, 'Rare Find', rf.label);

      const LT = GS_LIGHTS[lightK];
      const suit = pal(g.home ? GS_SUITS[0] : R.pick(GS_SUITS)), DOG = pal(GS_DOGS[dogK]), HOSE = pal(GS_HOSES[hoseK]);
      const skin = pal(R.pick([['#c07a54', '#8a4e34'], ['#9a5e3c', '#6a3a24'], ['#dca07a', '#a86a4a']]));
      const hair = hx(R.pick(['#3a2418', '#1e1418', '#8a4a1e', '#b88a40']));
      const ink = hx(LT.ink);

      const cx = g.home ? 25 : R.int(21, 29), cy = g.home ? 35 : R.int(33, 36);
      const back = g.home ? 13 : R.int(11, 14);
      const spin = (g.home ? 1 : R.sign()) * R.range(0.55, 0.75), throwK = R.range(0.92, 1.08);
      const hoseSide = g.home ? 1 : R.sign();
      const phR = R.range(-0.5, 0.5), ph0 = (g.home ? 0.25 : phR) - 3 * spin;

      // Bake static garden & striped lawn
      const base = new Uint32Array(n * n), BL = { n, d: base };
      const SKY = pal(LT.sky), GA = pal(GS_GARDENS[gardenK]);
      grad(BL, 0, back - 4, SKY);
      for (let y = 0; y < back; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (gardenK === 'Fence') {
          const topH = back - 12 + ((x % 8 === 0) ? -1 : 0);
          if (y < topH) continue;
          const plank = x % 4, post = x % 16 === 0 || x % 16 === 15;
          base[i] = post ? GA[0] : y === topH ? GA[3] : plank === 3 ? GA[1] : plank === 0 ? GA[3] : GA[2];
          if (!post && (y === topH + 3 || y === back - 4)) base[i] = GA[1];
        } else if (gardenK === 'Hedge') {
          const topH = back - 12 + Math.round(Math.sin(x * 0.5) * 0.8 + Math.sin(x * 0.21 + 1) * 1.2);
          if (y < topH) continue;
          const tex = K.hash(x >> 1, y >> 1, 12);
          base[i] = y === topH ? GA[3] : y < topH + 2 ? GA[tex < 0.5 ? 3 : 2] : tex < 0.3 ? GA[0] : tex < 0.75 ? GA[1] : GA[2];
        } else if (gardenK === 'Brick Wall') {
          const topH = back - 11;
          if (y < topH) continue;
          const row = y - topH, off = (row >> 1) & 1 ? 3 : 0;
          base[i] = row < 2 ? hx('#d8cfc0') : row === 2 ? hx('#8a7a6c') : (row % 2 === 1) || (x + off) % 6 === 5 ? mix(GA[0], hx('#c8b8a0'), 0.45) : K.hash((x + off) / 6 | 0, row >> 1, 5) < 0.3 ? GA[1] : GA[2];
        } else {
          // Patio with colorful striped garden awning + wooden deck rail
          const awY = back - 9;
          if (y < awY) continue;
          if (y < awY + 4) {
            const st = ((x >> 2) & 1);
            base[i] = st ? hx('#d84a4e') : hx('#f6f0e0');
            if (y === awY + 3 && (x & 3) === 0) base[i] = GA[0];
          } else {
            base[i] = y === awY + 4 ? GA[3] : (x % 5 === 0 ? GA[1] : GA[2]);
          }
        }
      }
      // Flower border along the foot of the garden
      const FLW = pal(R.pick([['#f06a8a', '#ffd0dc'], ['#f8f0e0', '#ffd848'], ['#e85a3a', '#ffb050'], ['#b06ae0', '#f0d0ff']]));
      const LEAF = pal(['#1e4a26', '#2e6a2e', '#4a8a34']);
      if (gardenK !== 'Patio') {
        for (let x = 0; x < n; x++) for (let y = back - 3; y < back + 1; y++) base[y * n + x] = LEAF[K.hash(x >> 1, y, 13) < 0.5 ? 0 : 1];
        for (let x = R.int(0, 4); x < n; x += R.int(5, 8)) {
          for (const [dx, dy, c] of [[0, -1, 0], [1, -1, 0], [-1, 0, 0], [0, 0, 1], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0]]) {
            const xx = x + dx, yy = back - 3 + dy; if (xx >= 0 && xx < n) base[yy * n + xx] = FLW[c];
          }
        }
      }
      // Striped mown lawn + wet zone
      const LIGHT = pal(LT.light), DARK = pal(LT.dark), WET = pal(LT.wet), WETD = pal(LT.wetd);
      const stripeAt = new Int8Array(n);
      for (let y = back + 1, w = 2, k = 0; y < n; k++) { for (let q = 0; q < w && y < n; q++, y++) stripeAt[y] = k & 1; w = Math.min(9, w + 1); }
      const wetR = new Float32Array(n * n);
      for (let y = back + 1; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x, S = stripeAt[y] ? DARK : LIGHT, tuft = K.hash(x, (y + (x & 1)) >> 1, 3) < 0.14;
        base[i] = S[tuft ? 0 : 1];
        const qx = (x + 0.5 - cx) / 25, qy = (y + 0.5 - cy - 1) / 10.5, q = qx * qx + qy * qy + (K.hash(x >> 1, y >> 1, 44) - 0.5) * 0.25;
        wetR[i] = q;
        if (q < 1) base[i] = (stripeAt[y] ? WETD : WET)[tuft ? 0 : 1];
      }
      for (let y = cy - 2; y <= cy + 5; y++) for (let x = cx - 12; x <= cx + 10; x++) {
        const qx = (x + 0.5 - (cx - 1)) / 10, qy = (y + 0.5 - (cy + 1.6)) / 3.2;
        if (qx * qx + qy * qy < 1 && x >= 0 && x < n && y > back && y < n) base[y * n + x] = mix(base[y * n + x], ink, 0.32);
      }
      const glints = [];
      for (let y = back + 2; y < n - 1; y++) for (let x = 1; x < n - 2; x++) if (wetR[y * n + x] < 0.9 && K.hash(x, y, 41) < 0.03) glints.push([x, y, K.hash(x, y, 42) * TAU, K.hash(x, y, 43) < 0.25]);
      const GLINT = pal(['#c8f0e0', '#f4fff8']);

      const METAL = pal(['#4e5c6a', '#7e8e9a', '#b6c4ca', '#e6ecee']), BRASS = pal(['#6a4214', '#b07a24', '#e8b440', '#fff0a8']);
      const DAISY = pal(['#e84c58', '#ff9098', '#ffd844', '#fff8e8']), FROG = pal(['#1e5a2c', '#3c8e3c', '#74c248', '#d4f288']);
      const SL = K.layer(n), arm = 11, hy = cy - 7, KP = 0.4, LIFT = 2;

      // Garden hose snaking to edge
      for (let k = 0; k <= 40; k++) {
        const f = k / 40, x = Math.round(cx + hoseSide * (7 + f * 30)), y = Math.round(cy + 1 + f * 9 + Math.sin(f * 7) * 2);
        for (const [dy, c] of [[0, 2], [1, 1], [2, 0]]) if (x >= 0 && x < n && y + dy < n && y + dy > back) base[(y + dy) * n + x] = HOSE[c];
      }

      // Water simulation
      const DT = 1 / 24, LIFE = 2.0, G = 40, H0 = cy - hy + LIFT + 2, BREAK = 0.8, WATER = pal(LT.water);
      const taps = [], pops = [];
      const boost = te => { let b = 1; for (const tt of taps) if (te >= tt) b += 0.42 * Math.exp(-(te - tt) * 0.85); return Math.min(1.65, b); };
      const drop = (k, side, t) => {
        const te = k * DT, a = t - te; if (a < 0 || a > LIFE) return null;
        const bst = boost(te), j = K.hash(k, side, 7);
        if (spType === 'Oscillator') {
          const sweep = Math.sin(te * 1.45) * 0.65;
          const fan = (side - 2) * 0.28;
          const vx = (Math.sin(fan) * 14 + Math.sin(sweep) * 6) * throwK * bst;
          const vz = (22 + (2 - Math.abs(side - 2)) * 2 + j) * Math.min(bst, 1.3);
          const py = Math.sin(sweep) * 10 * a;
          const h = (cy - hy + 3) + vz * a - 0.5 * G * a * a;
          return [cx + 0.5 + (side - 2) * 2 + vx * a, cy + py * KP - h, h];
        }
        if (spType === 'Daisy Spray') {
          const ang = (side / 5) * TAU + Math.sin(te * 3.8) * 0.35;
          const vh = (10 + j * 1.5) * throwK * bst, vz = (21 + j * 1.5) * Math.min(bst, 1.3);
          const px = Math.cos(ang) * (2 + vh * a), py = Math.sin(ang) * (2 + vh * a);
          const h = (cy - hy + 3) + vz * a - 0.5 * G * a * a;
          return [cx + 0.5 + px, cy + py * KP - h, h];
        }
        if (spType === 'Frog Fountain') {
          const fan = (side - 1) * 0.72 + Math.sin(te * 2.2 + side) * 0.18;
          const vx = Math.sin(fan) * 20 * throwK * bst, vz = (side === 1 ? 28 : 23) * Math.min(bst, 1.3);
          const h = (cy - hy + 3) + vz * a - 0.5 * G * a * a;
          return [cx + 0.5 + vx * a, cy - h, h];
        }
        const th = te * spin + ph0 + side * Math.PI;
        const ang = th + 0.85 * Math.sign(spin), vh = (9.5 + j * 1.2) * throwK * bst, vz = (20 + j * 1.2) * Math.min(bst, 1.3);
        const px = Math.cos(th) * arm + Math.cos(ang) * vh * a, py = Math.sin(th) * arm + Math.sin(ang) * vh * a, h = H0 + vz * a - 0.5 * G * a * a;
        return [cx + 0.5 + px, cy + py * KP - h, h];
      };

      // Rainbow arc cells
      const BOW = pal(['#ff5a4a', '#ffd040', '#58d86a', '#5a8cff']);
      const bowCells = [];
      const bcx = cx, bcy = cy - 1, bR = 17;
      for (let y = Math.max(back + 1, bcy - bR - 4); y < bcy; y++) for (let x = Math.max(0, bcx - bR - 4); x < Math.min(n, bcx + bR + 4); x++) {
        const dx = x + 0.5 - bcx, dy = (y + 0.5 - bcy) / 0.8, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const band = Math.floor(bR - r + 2);
        if (band < 0 || band > 3 || a > -Math.PI * 0.45 || a < -Math.PI * 0.94) continue;
        bowCells.push([y * n + x, band, a]);
      }

      // Splasher figures
      const kidMap = { H: hair, F: skin[0], e: ink, m: hx('#8a2a2a'), S: suit[0], s: suit[1], K: skin[0], o: ink };
      const dogMap = { b: DOG[1], B: DOG[0], h: DOG[1], e: DOG[3], n: DOG[3], k: ink, t: DOG[1], l: DOG[0], o: ink };
      const duckMap = { y: hx('#f8d638'), b: hx('#e87824'), k: ink, o: ink };
      const flamMap = { p: hx('#f46c98'), b: hx('#241820'), k: ink, l: hx('#c84c70'), o: ink };
      const figs = [];
      const addFig = (S, map, side, isDog, xOff = 0, yOff = 0) => {
        const w = S[0].w, h = S[0].h, x = clamp((side < 0 ? R.int(0, 2) : n - w - R.int(0, 2)) + xOff, 0, n - w), y = clamp(n - h - R.int(0, 2) + yOff, back + 2, n - h);
        const phi = Math.atan2((y + h - 1 - cy) / KP, x + w / 2 - cx);
        figs.push({ S, map, x, y, w, h, phi, flip: isDog ? side > 0 : false, ph: R.range(0, TAU) });
      };
      if (runner === 'Kid') addFig(GS_KID, kidMap, -hoseSide, false);
      else if (runner === 'Dog') addFig(GS_DOG, dogMap, -hoseSide, true);
      else if (runner === 'Kid & Dog') { addFig(GS_KID, kidMap, -hoseSide, false); addFig(GS_DOG, dogMap, hoseSide, true); }
      else if (runner === 'Ducklings') {
        addFig([GS_DUCK, GS_DUCK], duckMap, -hoseSide, true, 0, -2);
        addFig([GS_DUCK, GS_DUCK], duckMap, -hoseSide, true, hoseSide < 0 ? -7 : 7, 1);
        addFig([GS_DUCK, GS_DUCK], duckMap, hoseSide, true, 0, -1);
      } else {
        addFig([GS_FLAM, GS_FLAM], flamMap, hoseSide, false, 0, -4);
        addFig(GS_DOG, dogMap, -hoseSide, true);
      }

      const jet = [];
      const sides = spType === 'Oscillator' ? [0, 1, 2, 3, 4] : spType === 'Daisy Spray' ? [0, 1, 2, 3, 4] : spType === 'Frog Fountain' ? [0, 1, 2] : [0, 1];
      let jumpT = -9;

      return (t) => {
        for (const tp of g.input.taps()) {
          taps.push(t); jumpT = t;
          pops.push({ x: tp.x * n, y: tp.y * n, t0: t });
        }
        d.set(base);
        // Wet grass glints
        for (const [x, y, ph, big] of glints) {
          const v = Math.sin(t * 2.3 + ph);
          if (v < 0.55) continue;
          const i = y * n + x;
          d[i] = GLINT[v > 0.85 ? 1 : 0]; d[i + 1] = GLINT[0];
          if (big && v > 0.85) { d[i - n] = GLINT[0]; d[i + n] = GLINT[0]; d[i - 1] = GLINT[0]; d[i + 1] = GLINT[0]; }
        }
        // Rainbow shimmer
        const bowA = lightK === 'Summer Shower' ? 0.62 : 0.46;
        for (const [i, band, a] of bowCells) d[i] = mix(d[i], BOW[band], bowA + 0.16 * Math.sin(t * 1.7 + a * 4));

        // Draw sprinkler body onto SL layer
        if (spType === 'Oscillator') {
          // Yellow/brass sled + rocking curved nozzle bar
          for (let dx = -9; dx <= 9; dx++) { SL.d[(cy + 1) * n + cx + dx] = METAL[1]; SL.d[(cy + 2) * n + cx + dx] = METAL[0]; }
          for (let dx = -7; dx <= 7; dx++) { SL.d[(cy - 2) * n + cx + dx] = BRASS[2]; SL.d[(cy - 1) * n + cx + dx] = BRASS[1]; }
          const tilt = Math.round(Math.sin(t * 1.45) * 1.6);
          for (let dx = -6; dx <= 6; dx++) {
            const py = cy - 5 + Math.round((dx * dx) / 28) + tilt;
            SL.d[py * n + cx + dx] = METAL[3]; SL.d[(py + 1) * n + cx + dx] = METAL[1];
          }
        } else if (spType === 'Daisy Spray') {
          // Cheerful flower-head sprinkler on stem
          K.ell(SL, cx + 0.5, cy + 0.4, 6, 2.2, () => METAL[2]);
          for (let y = hy + 1; y <= cy; y++) { SL.d[y * n + cx] = FROG[1]; SL.d[y * n + cx + 1] = FROG[2]; }
          const wig = Math.round(Math.sin(t * 4.5) * 0.9);
          for (const [dx, dy] of [[0, -3], [3, -1], [2, 2], [-2, 2], [-3, -1]]) {
            K.ell(SL, cx + wig + dx, hy + dy, 2.2, 2.0, () => DAISY[3]);
          }
          K.ell(SL, cx + wig, hy, 2.2, 2.2, (x, y, nx, ny) => ny < 0 ? DAISY[2] : DAISY[0]);
        } else if (spType === 'Frog Fountain') {
          // Chunky ceramic garden frog spouting water
          K.ell(SL, cx + 0.5, cy - 1, 7.2, 4.4, (x, y, nx, ny) => ny < -0.3 ? FROG[2] : ny > 0.4 ? FROG[0] : FROG[1]);
          K.ell(SL, cx + 0.5, cy + 0.8, 4.5, 2.0, () => FROG[3]);
          for (const ex of [cx - 3, cx + 3]) {
            K.ell(SL, ex, cy - 5, 2, 2, () => FROG[2]);
            SL.d[(cy - 5) * n + ex] = DAISY[3]; SL.d[(cy - 5) * n + ex + 1] = ink;
          }
        } else {
          // Classic Whirly Arms
          K.ell(SL, cx + 0.5, cy + 0.9, 8.6, 2.8, (x, y, nx) => nx < -0.6 ? METAL[0] : METAL[1]);
          K.ell(SL, cx + 0.5, cy - 0.2, 8.6, 2.6, (x, y, nx, ny) => ny < -0.4 && nx > -0.2 ? METAL[3] : nx < -0.7 ? METAL[1] : METAL[2]);
          K.ell(SL, cx + 0.5, cy - 0.6, 3.4, 1.4, (x, y, nx) => nx > 0 ? METAL[3] : METAL[2]);
          for (let y = hy + 1; y <= cy - 1; y++) { SL.d[y * n + cx] = METAL[1]; SL.d[y * n + cx + 1] = METAL[3]; }
          SL.d[(cy - 3) * n + cx] = BRASS[1]; SL.d[(cy - 3) * n + cx + 1] = BRASS[2];
          const th = t * spin + ph0, tips = [];
          for (const side of [0, 1]) { const a = th + side * Math.PI; tips.push([cx + 0.5 + Math.cos(a) * arm, hy - LIFT + Math.sin(a) * arm * KP, Math.sin(a)]); }
          tips.sort((p, q) => p[2] - q[2]);
          const armTo = (tx, ty) => {
            const left = tx < cx + 0.5;
            line(SL, left ? cx : cx + 1, hy, Math.round(tx), Math.round(ty), (x, y) => { if (x >= 0 && x < n && y >= 0 && y + 1 < n) { SL.d[y * n + x] = METAL[3]; SL.d[(y + 1) * n + x] = METAL[1]; } });
            const x0 = Math.round(tx) - (left ? 1 : 0), y0 = Math.round(ty);
            for (const [dx, dy, c] of [[0, -2, BRASS[2]], [1, -2, BRASS[3]], [0, -1, BRASS[1]], [1, -1, BRASS[2]], [0, 0, BRASS[0]], [1, 0, BRASS[1]]]) { const x = x0 + dx, y = y0 + dy; if (x >= 0 && x < n && y >= 0 && y < n) SL.d[y * n + x] = c; }
          };
          armTo(tips[0][0], tips[0][1]);
          for (const [dx, dy, c] of [[0, -3, BRASS[2]], [1, -3, BRASS[3]], [-1, -2, BRASS[1]], [0, -2, BRASS[2]], [1, -2, BRASS[3]], [2, -2, BRASS[2]], [-1, -1, BRASS[1]], [0, -1, BRASS[2]], [1, -1, BRASS[2]], [2, -1, BRASS[1]], [-1, 0, BRASS[0]], [0, 0, BRASS[1]], [1, 0, BRASS[1]], [2, 0, BRASS[0]]]) SL.d[(hy + dy) * n + cx + dx] = c;
          armTo(tips[1][0], tips[1][1]);
        }
        K.commit(g, SL, ink);

        // Water arcs & landing splashes
        const k1 = Math.floor(t / DT);
        const stepSkip = sides.length > 2 ? 4 : 3;
        for (const side of sides) {
          jet.length = 0;
          for (let k = k1; k > k1 - LIFE / DT; k--) {
            const p = drop(k, side, t); if (!p) continue;
            const a = t - k * DT, x = Math.round(p[0]), y = Math.round(p[1]);
            if (p[2] < 0) {
              if (((k % stepSkip) + stepSkip) % stepSkip) continue;
              const q0 = drop(k, side, t - 0.14);
              if (q0 && q0[2] >= 0) { const yy = Math.round(p[1] + p[2]); put(d, n, x - 1, yy - 1, WATER[2]); put(d, n, x + 1, yy - 1, WATER[2]); put(d, n, x, yy, WATER[1]); put(d, n, x + 1, yy, WATER[1]); }
              continue;
            }
            if (a < BREAK) { jet.push(p[0], p[1], a); continue; }
            if (((k % stepSkip) + stepSkip) % stepSkip) continue;
            put(d, n, x, y, WATER[2]); put(d, n, x + 1, y, WATER[3]); put(d, n, x, y + 1, WATER[1]);
          }
          for (let i = 3; i < jet.length; i += 3) line(g, jet[i - 3], jet[i - 2], jet[i], jet[i + 1], (x, y) => { put(d, n, x, y, WATER[1]); put(d, n, x, y + 1, WATER[0]); });
          for (let i = 3; i < jet.length; i += 3) line(g, jet[i - 3], jet[i - 2], jet[i], jet[i + 1], (x, y) => put(d, n, x + 1, y, jet[i + 2] < 0.45 ? WATER[3] : WATER[2]));
        }

        // Hold & drag: super-soaker aimed arc straight to pointer!
        if (g.input.down && g.input.inside) {
          const tx = g.input.x * n, ty = g.input.y * n;
          for (let s = 1; s <= 16; s++) {
            const f = s / 16, px = Math.round(cx + (tx - cx) * f), py = Math.round(hy + (ty - hy) * f - Math.sin(Math.PI * f) * 8);
            put(d, n, px, py, WATER[3]); put(d, n, px + 1, py, WATER[2]); put(d, n, px, py + 1, WATER[1]);
          }
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * TAU + t * 6;
            put(d, n, Math.round(tx + Math.cos(ang) * 3), Math.round(ty + Math.sin(ang) * 2), k & 1 ? WATER[3] : BOW[k % 4]);
          }
        }
        // Summer shower slanted rain streaks
        if (lightK === 'Summer Shower') {
          for (let k = 0; k < 14; k++) {
            const rx = Math.round((k * 7 + t * 14) % n), ry = Math.round((k * 11 + t * 38) % (n - 4));
            put(d, n, rx, ry, WATER[2]); put(d, n, rx - 1, ry + 1, WATER[1]);
          }
        }
        // Splashers hopping enthusiastically
        const tapJump = t - jumpT < 0.85;
        for (const f of figs) {
          let c = -1;
          for (const side of [0, 1]) c = Math.max(c, Math.cos(spin * (t - 1.0) + ph0 + 0.85 * Math.sign(spin) + side * Math.PI - f.phi));
          const excited = tapJump || c > 0.65 || (g.input.down && g.input.inside);
          const hop = tapJump ? Math.round(3.5 * Math.sin(((t - jumpT) / 0.85) * Math.PI)) : c > 0.65 ? Math.round(3 * Math.sin((c - 0.65) / 0.35 * Math.PI / 2)) : (Math.floor(t * 3 + f.ph) & 1);
          const yy = f.y + f.h - 1;
          for (let q = 2; q < f.w - 2; q++) { const xx = f.x + q; if (xx >= 0 && xx < n && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], ink, 0.35); }
          K.blit(g, f.S[excited ? 0 : 1], f.x, f.y - hop - 1, f.map, f.flip);
        }
        // Tap splash & mini rainbow burst
        for (let i = pops.length - 1; i >= 0; i--) {
          const p = pops[i], a = t - p.t0; if (a > 0.7) { pops.splice(i, 1); continue; }
          const rad = 2 + a * 12;
          for (let k = 0; k < 8; k++) {
            const ang = (k / 8) * TAU;
            put(d, n, Math.round(p.x + Math.cos(ang) * rad), Math.round(p.y + Math.sin(ang) * rad * 0.7), k & 1 ? WATER[3] : BOW[k % 4]);
          }
        }
        // Extra diversity traits (Yard Prop & Sky)
        const yx = hoseSide > 0 ? 7 : n - 8, yy = clamp(back + 5, back + 3, cy - 8);
        if (yardEx === 'Beach Ball') {
          const bR = hx('#e8404a'), bY = hx('#ffd844'), bB = hx('#3c8ce0');
          for (let dy1 = -2; dy1 <= 2; dy1++) for (let dx1 = -2; dx1 <= 2; dx1++) {
            if (dx1 * dx1 + dy1 * dy1 > 5) continue;
            put(d, n, yx + dx1, yy + dy1, dx1 < 0 ? bR : dx1 === 0 ? 0xffffffff : dy1 < 0 ? bY : bB);
          }
        } else if (yardEx === 'Watering Can') {
          const wM = hx('#2e8a78'), wH = hx('#5ec4aa'), wD = hx('#1a564c');
          for (let dy1 = -2; dy1 <= 1; dy1++) for (let dx1 = -2; dx1 <= 1; dx1++) put(d, n, yx + dx1, yy + dy1, dx1 === -2 ? wH : dy1 === 1 ? wD : wM);
          put(d, n, yx + 2, yy - 1, wM); put(d, n, yx + 3, yy - 2, wH); put(d, n, yx - 3, yy - 1, wD); put(d, n, yx - 3, yy, wD);
        } else if (yardEx === 'Pinwheel') {
          for (let q = 0; q < 5; q++) put(d, n, yx, yy + q - 1, hx('#a88454'));
          const st = Math.floor(t * 7) & 1;
          put(d, n, yx, yy - 2, 0xffffffff);
          put(d, n, yx - 1 - st, yy - 2, hx('#f05264')); put(d, n, yx + 1 + st, yy - 2, hx('#48a4ec'));
          put(d, n, yx, yy - 3 - st, hx('#ffd844')); put(d, n, yx, yy - 1 + st, hx('#b664e4'));
        } else if (yardEx === 'Garden Gnome') {
          put(d, n, yx, yy - 4, hx('#d8323c')); put(d, n, yx - 1, yy - 3, hx('#d8323c')); put(d, n, yx, yy - 3, hx('#f4585c')); put(d, n, yx + 1, yy - 3, hx('#d8323c'));
          put(d, n, yx - 1, yy - 2, hx('#f4c8a4')); put(d, n, yx, yy - 2, hx('#f4c8a4')); put(d, n, yx + 1, yy - 2, hx('#f4c8a4'));
          put(d, n, yx - 1, yy - 1, 0xffffffff); put(d, n, yx, yy - 1, 0xffffffff); put(d, n, yx + 1, yy - 1, 0xffffffff);
          put(d, n, yx - 1, yy, hx('#2c62a8')); put(d, n, yx, yy, 0xffffffff); put(d, n, yx + 1, yy, hx('#2c62a8'));
          put(d, n, yx - 1, yy + 1, hx('#241c1c')); put(d, n, yx + 1, yy + 1, hx('#241c1c'));
        } else if (yardEx === 'Bucket') {
          const bk = hx('#e86c34'), bkH = hx('#ffa858'), bkD = hx('#9a3c18');
          for (let dy1 = -2; dy1 <= 1; dy1++) for (let dx1 = -2; dx1 <= 2; dx1++) if (Math.abs(dx1) <= (dy1 < 0 ? 2 : 1)) put(d, n, yx + dx1, yy + dy1, dx1 === -2 ? bkH : dy1 === 1 ? bkD : bk);
          put(d, n, yx - 1, yy - 3, hx('#d8dee4')); put(d, n, yx, yy - 3, hx('#d8dee4')); put(d, n, yx + 1, yy - 3, hx('#d8dee4'));
        }
        if (skyEx === 'Puffy Clouds') {
          const cx1 = clamp(Math.round((t * 1.4 + 12) % (n - 8)) + 4, 4, n - 5);
          for (let dx1 = -3; dx1 <= 3; dx1++) put(d, n, cx1 + dx1, 2, 0xffffffff);
          for (let dx1 = -1; dx1 <= 2; dx1++) put(d, n, cx1 + dx1, 1, 0xffffffff);
        } else if (skyEx === 'Sunburst') {
          const sx1 = hoseSide > 0 ? 6 : n - 7;
          put(d, n, sx1, 1, 0xffffffff); put(d, n, sx1 - 1, 1, hx('#fff094')); put(d, n, sx1 + 1, 1, hx('#fff094'));
          put(d, n, sx1, 2, hx('#fff094')); put(d, n, sx1 - 2, 2, hx('#ffd860')); put(d, n, sx1 + 2, 2, hx('#ffd860'));
        } else if (skyEx === 'Paper Plane') {
          const px1 = Math.round((t * 7) % (n + 6)) - 3, py1 = 2 + (Math.sin(t * 2.5) > 0.3 ? 1 : 0);
          put(d, n, px1, py1, 0xffffffff); put(d, n, px1 - 1, py1, 0xffffffff); put(d, n, px1 - 2, py1, hx('#dce6f0'));
          put(d, n, px1 - 2, py1 - 1, 0xffffffff); put(d, n, px1 - 1, py1 + 1, hx('#b8cce0'));
        } else if (skyEx === 'Swallows') {
          for (const [ox1, ph] of [[10, 0], [32, 2.2]]) {
            const sx1 = Math.round(((ox1 + t * 5) % (n + 4)) - 2), sy1 = 2 + (Math.floor(t * 5 + ph) & 1);
            put(d, n, sx1, sy1, ink); put(d, n, sx1 - 1, sy1 - 1, ink); put(d, n, sx1 + 1, sy1 - 1, ink);
          }
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Double Rainbow: vivid full upper prism arch spanning across the garden spray with twinkling sun prisms!
          const rcx = cx, rcy = cy - 3, rR = 23;
          const rCols = [hx('#ff5448'), hx('#ffae38'), hx('#ffe248'), hx('#50c8d8'), hx('#8c74f0')];
          for (let a = 0; a < 42; a++) {
            const th = -Math.PI * 0.94 + (a / 41) * Math.PI * 0.88;
            const cs = Math.cos(th), sn = Math.sin(th);
            for (let b = 0; b < 5; b++) {
              const rx1 = Math.round(rcx + cs * (rR - b)), ry1 = Math.round(rcy + sn * (rR - b) * 0.85);
              if (rx1 >= 0 && rx1 < n && ry1 >= 0 && ry1 < n) {
                const sh = 0.36 + 0.14 * Math.sin(t * 2.4 + a * 0.3);
                d[ry1 * n + rx1] = mix(d[ry1 * n + rx1], rCols[b], sh);
              }
            }
          }
          // bright prism sparkle riding the arch
          const spA = -Math.PI * 0.82 + ((t * 0.28) % 1) * Math.PI * 0.64;
          const sx1 = Math.round(rcx + Math.cos(spA) * (rR - 2)), sy1 = Math.round(rcy + Math.sin(spA) * (rR - 2) * 0.85);
          put(d, n, sx1, sy1, 0xffffffff); put(d, n, sx1 - 1, sy1, hx('#fff4b4')); put(d, n, sx1 + 1, sy1, hx('#fff4b4'));
        } else if (rf.tier === 2) {
          // Secret · Soap Bubbles: iridescent pastel floating soap bubbles drifting across the garden spray!
          for (let k = 0; k < 5; k++) {
            const p = (t * 0.24 + k * 0.2) % 1;
            const bx1 = clamp(Math.round(((k * 11 + t * (4 + (k & 1) * 2)) % (n - 6)) + 3), 3, n - 4);
            const by1 = clamp(Math.round(cy - 2 - p * (cy - 6) + Math.sin(t * 2.8 + k * 1.7) * 2.5), 3, n - 4);
            const big = (k & 1) === 0;
            const bRim = (k % 3 === 0) ? hx('#84e8ff') : (k % 3 === 1) ? hx('#ff9ce4') : hx('#ffe884');
            const bRim2 = (k % 3 === 0) ? hx('#ff9ce4') : (k % 3 === 1) ? hx('#84e8ff') : hx('#a4ecff');
            if (big) {
              // 5x5 shimmering hollow bubble with white specular highlight
              for (const [dx1, dy1, col] of [[-1, -2, bRim], [0, -2, bRim], [1, -2, bRim2], [-2, -1, bRim], [2, -1, bRim2], [-2, 0, bRim], [2, 0, bRim2], [-2, 1, bRim2], [2, 1, bRim], [-1, 2, bRim2], [0, 2, bRim], [1, 2, bRim]]) {
                const xx = bx1 + dx1, yy = by1 + dy1;
                if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], col, 0.72);
              }
              put(d, n, bx1 - 1, by1 - 1, 0xffffffff);
            } else {
              // 3x3 iridescent mini bubble
              for (const [dx1, dy1] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
                const xx = bx1 + dx1, yy = by1 + dy1;
                if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], bRim, 0.75);
              }
              put(d, n, bx1 - 1, by1 - 1, 0xffffffff);
            }
          }
        }
      };
    },
  });
})();

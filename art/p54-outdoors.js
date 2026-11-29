// Daily issue: from collections-replacements/lab/public/js/p54-outdoors.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Outdoors: small everyday scenes outside, as chunky pixel art. Each one
// is lit by one light (a streetlamp in the rain, a bright summer sun, a sunset
// orchard) and keeps moving gently: rain, wind, bees. Tap or drag to play.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Outdoors' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect, line, disc } = X, hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);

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
  const ramp = a => a.map(hx);
  const addPk = (a, b, k) => {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const r = Math.min(255, ar + ((b & 255) * k) | 0);
    const gg = Math.min(255, ag + (((b >> 8) & 255) * k) | 0);
    const bl = Math.min(255, ab + (((b >> 16) & 255) * k) | 0);
    return (255 << 24 | bl << 16 | gg << 8 | r) >>> 0;
  };

  // ================================================================ Paper Boats
  // Folded paper boat sprites: cell codes 1 sail lit, 2 sail shade, 3 hull lit,
  // 4 hull shade, 5 lit rim/horn, 6 detail/funnel, 9 ink outline.
  const boatSpr = (W, Hh, Sh, light, kind = 'classic') => {
    const ht = (W - 1) / 2, hr = Hh > 3 ? 2 : 1;
    const sw = Math.max(2, Math.min(ht - 3, Math.round(Sh * 0.72)));
    const w = W + 4, h = Sh + Hh + 2, cx = ht + 2, c = new Uint8Array(w * h);
    const set = (q, r, v) => { if (q >= 0 && q < w && r >= 0 && r < h) c[r * w + q] = v; };
    const lit = dx => dx * light <= 0;
    if (kind === 'twin') {
      // Twin-sail folded schooner: taller main sail + smaller front jib
      const mOff = -Math.max(1, Math.round(ht * 0.25)), jOff = Math.max(2, Math.round(ht * 0.36));
      for (let k = 0; k < Sh; k++) {
        const half = Math.max(0, Math.round((k + 1) / Sh * (sw * 0.62)));
        for (let dx = -half; dx <= half; dx++) set(cx + mOff + dx, 1 + k, lit(dx) ? 1 : 2);
      }
      const jh = Math.max(3, Math.round(Sh * 0.74));
      for (let k = 0; k < jh; k++) {
        const half = Math.max(0, Math.round((k + 1) / jh * (sw * 0.45)));
        for (let dx = -half; dx <= half; dx++) set(cx + jOff + dx, 1 + (Sh - jh) + k, lit(dx) ? 1 : 2);
      }
    } else if (kind === 'steamer') {
      // Origami paper steamer: broad folded deckhouse + square paper funnel
      const cw = Math.max(3, Math.round(ht * 0.62)), ch = Math.max(2, Math.round(Sh * 0.55));
      const fw = Math.max(1, Math.round(cw * 0.42)), fh = Math.max(2, Sh - ch);
      for (let k = 0; k < fh; k++) for (let dx = -fw; dx <= fw; dx++) set(cx + dx, 1 + k, k === 0 ? 6 : lit(dx) ? 1 : 2);
      for (let k = 0; k < ch; k++) {
        const hw = Math.round(cw * (0.72 + 0.28 * (k / Math.max(1, ch - 1))));
        for (let dx = -hw; dx <= hw; dx++) set(cx + dx, 1 + fh + k, k === 0 ? 5 : lit(dx) ? 1 : 2);
      }
    } else {
      // Classic single folded triangle sail
      for (let k = 0; k < Sh; k++) {
        const half = Math.round((k + 1) / Sh * sw);
        for (let dx = -half; dx <= half; dx++) set(cx + dx, 1 + k, lit(dx) ? 1 : 2);
      }
    }
    // Hull + folded pointed horns
    for (let r = 0; r < Hh; r++) {
      const half = ht - r;
      for (let dx = -half; dx <= half; dx++) set(cx + dx, Sh + 1 + r, r === 0 ? (lit(dx) ? 5 : 3) : lit(dx) ? 3 : 4);
    }
    for (let j = 1; j <= hr; j++) for (let a = ht - 2 + (j - 1); a <= ht + (j - 1); a++) for (const sg of [-1, 1]) set(cx + sg * a, Sh + 1 - j, lit(sg) ? 5 : 4);
    // 1-cell outline
    const o = c.slice();
    for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      if (o[r * w + q]) continue;
      if ((q > 0 && o[r * w + q - 1]) || (q < w - 1 && o[r * w + q + 1]) || (r > 0 && o[(r - 1) * w + q]) || (r < h - 1 && o[(r + 1) * w + q])) c[r * w + q] = 9;
    }
    return { w, h, c, cx };
  };

  const PAPERS = {
    Newsprint: { c: ramp(['#787468', '#b0aa98', '#dad4c2', '#f4f0e2']), p: hx('#66635a'), pat: 'print' },
    Red: { c: ramp(['#6a1c1c', '#a8302a', '#d8483a', '#f27a5e']), p: hx('#f6d8c0'), pat: 'none' },
    Yellow: { c: ramp(['#80561a', '#c8902a', '#f0c23a', '#fce482']), p: hx('#c8402a'), pat: 'none' },
    Blue: { c: ramp(['#1c2c64', '#2c4c9c', '#3f78d0', '#7aaef0']), p: hx('#f2ece0'), pat: 'none' },
    Green: { c: ramp(['#1c4a34', '#2c7a4c', '#46a868', '#86d08e']), p: hx('#f2ece0'), pat: 'none' },
    Pink: { c: ramp(['#6a2448', '#b04a7a', '#e07aa8', '#f8b4d0']), p: hx('#fff6fa'), pat: 'none' },
    Chart: { c: ramp(['#6c563a', '#a48a64', '#d8c29c', '#f2e4c4']), p: hx('#8a4030'), pat: 'map' },
    Gold: { c: ramp(['#6c4814', '#b48024', '#e8b642', '#fff0a4']), p: hx('#fff8dc'), pat: 'foil' },
  };
  const PATTERNS = ['dots', 'checks', 'waves', 'cranes'];

  const BOATS_LIGHT = {
    Dusk: {
      water: ramp(['#9aa2dc', '#7c86cc', '#6270bc', '#4e5ca6']), cloud: ramp(['#5a64aa', '#b4b8e6']),
      stone: ramp(['#262844', '#383a5e', '#50527a', '#6e6e94', '#9290b4']),
      grass: ramp(['#1e3a40', '#2a5246', '#3e6c4c', '#5c8a56']),
      wood: ramp(['#2c2236', '#4a364c', '#6c5064', '#927284']), tar: ramp(['#22243c', '#2e3050']),
      lamp: ramp(['#e8904a', '#ffc266', '#ffe6a8', '#fff8e4']), ring: hx('#d2d6f4'), rain: hx('#c8cef2'), ink: hx('#161a38'), mode: 'lamp',
    },
    'Golden Hour': {
      water: ramp(['#f2b886', '#d88c82', '#9e6888', '#685080']), cloud: ramp(['#b46878', '#f8cca0']),
      stone: ramp(['#382436', '#563848', '#7c545c', '#a87874', '#d8a68e']),
      grass: ramp(['#2c3828', '#46542c', '#6c7432', '#9ca046']),
      wood: ramp(['#3c241e', '#683c2a', '#9c5e3a', '#cc8856']), tar: ramp(['#342638', '#483448']),
      lamp: ramp(['#f07c3a', '#ffb84e', '#ffe492', '#fff8dc']), ring: hx('#fce0b8'), rain: hx('#f6d4a4'), ink: hx('#241626'), mode: 'sun',
    },
    Day: {
      water: ramp(['#c6d2e2', '#aebcd2', '#98a8c2', '#8494b2']), cloud: ramp(['#7e8ca8', '#e2e8f2']),
      gap: ramp(['#7eb4e8', '#c4e2fa', '#f8fcff']),
      stone: ramp(['#2e323e', '#444a58', '#5c6272', '#787e8e', '#9aa0ae']),
      grass: ramp(['#244e2e', '#346a34', '#4c863c', '#6ca04a']),
      wood: ramp(['#423026', '#664c3a', '#8c6c52', '#b49272']), tar: ramp(['#30343e', '#3c404c']),
      ring: hx('#f2f6fc'), rain: hx('#e6ecf6'), ink: hx('#1c2030'), mode: 'gap',
    },
    Autumn: {
      water: ramp(['#88a4b0', '#668496', '#4a687c', '#365066']), cloud: ramp(['#526c80', '#c8beaa']),
      gap: ramp(['#d89a56', '#f2c87c', '#fff0c8']),
      stone: ramp(['#302a2e', '#4a4244', '#6a5e5c', '#8e7e74', '#b4a292']),
      grass: ramp(['#384624', '#56642a', '#7c8230', '#a89e40']),
      wood: ramp(['#3a2418', '#5e3c24', '#865836', '#b07a4e']), tar: ramp(['#2e2c32', '#3e3a42']),
      lamp: ramp(['#e48034', '#f6b248', '#ffe088', '#fff4cc']), ring: hx('#e4e8e6'), rain: hx('#dce2e4'), ink: hx('#1c1c24'), mode: 'autumn',
    },
    Night: {
      water: ramp(['#425092', '#34427c', '#28346a', '#1e2856']), cloud: ramp(['#1e2658', '#526098']),
      stone: ramp(['#141628', '#20223a', '#30324e', '#46486a', '#62628a']),
      grass: ramp(['#10242a', '#183430', '#264a38', '#38623e']),
      wood: ramp(['#1c1628', '#2c223c', '#423452', '#5c4c6c']), tar: ramp(['#121426', '#1c1e34']),
      lamp: ramp(['#ff9438', '#ffc266', '#ffe2a8', '#fff6dc']), ring: hx('#8a98d4'), rain: hx('#8a96cc'), ink: hx('#0c0e22'), mode: 'lamp',
    },
  };

  // Legendary renderer for Paper Boats (Rainspire Drift / Starlight Lanterns / Photon Wake)
  function makeBoatsLeg(leg, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, seed = LR.int(1, 9999);
    const cache = new Map();
    const spr = (W, Hh, Sh, light, kind) => {
      const key = W * 1e5 + Hh * 1e3 + Sh * 10 + (light > 0 ? 1 : 0) + (kind === 'twin' ? 2 : kind === 'steamer' ? 4 : 0);
      if (!cache.has(key)) cache.set(key, boatSpr(W, Hh, Sh, light, kind));
      return cache.get(key);
    };

    if (leg.id === 0) {
      // ---- Legendary 1: Rainspire Drift (Futuristic: Cyber-Metropolis Rooftop) ----
      const distK = wpick(LR, [['Kyoto Spire', 1], ['Solaris Arc', 1], ['Cobalt Vault', 1]]);
      const skyK = wpick(LR, [['Twin Spires', 1], ['Holo-Billboard', 1], ['Orbital Spire', 1]]);
      const trfK = wpick(LR, [['Hover Lanes', 1], ['Monsoon Neon', 1], ['Drone Patrol', 1]]);
      T(g, 'District', distK); T(g, 'Skyline', skyK); T(g, 'Traffic', trfK);

      const DISTS = {
        'Kyoto Spire': {
          sky: ramp(['#06081a', '#0c102c', '#161b42', '#242254']),
          bldg: ramp(['#0c1026', '#161c3a', '#242c54']),
          pool: ramp(['#080c20', '#0c122c', '#12183a']),
          nA: ramp(['#96185c', '#ff3c9a', '#ff9cd0', '#fff0f8']),
          nB: ramp(['#106e90', '#38e8ff', '#a8f8ff', '#eefeff']),
          hull: ramp(['#242c4c', '#5e7098', '#bcd0ec', '#f2f8ff']),
          ink: hx('#070a1c'),
        },
        'Solaris Arc': {
          sky: ramp(['#080a18', '#121428', '#201e38', '#302440']),
          bldg: ramp(['#101222', '#1c1e34', '#2c2c4a']),
          pool: ramp(['#090b18', '#101224', '#181a30']),
          nA: ramp(['#9a4212', '#ff8c2c', '#ffd078', '#fff6dc']),
          nB: ramp(['#107676', '#34ecd8', '#a4fff2', '#ecfffe']),
          hull: ramp(['#28283e', '#686c88', '#c6ccde', '#f6f8ff']),
          ink: hx('#090a16'),
        },
        'Cobalt Vault': {
          sky: ramp(['#050a1c', '#0b1634', '#142450', '#1e3268']),
          bldg: ramp(['#0a1228', '#122042', '#1e3260']),
          pool: ramp(['#060c20', '#0a1432', '#101e46']),
          nA: ramp(['#1858b0', '#44a2ff', '#a6dcff', '#eef8ff']),
          nB: ramp(['#6c22a8', '#c460ff', '#eab6ff', '#fbf0ff']),
          hull: ramp(['#1c2848', '#526c9a', '#b0cce8', '#eff8ff']),
          ink: hx('#060a1a'),
        },
      };
      const C = DISTS[distK], hor = Math.round(n * 0.48);
      const bg = new Uint32Array(n * n), refl = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);
      // Soft atmospheric horizon glow behind megastructures
      K.glow(g0, n * 0.5, hor - 2 * s, 16 * s, C.nA[0], 3, 0.35);

      const drawTower = (tx, tw, th, rimCol, winCol) => {
        const top = Math.max(1, hor - th), x0 = Math.max(0, Math.round(tx)), w = Math.min(n - x0, Math.round(tw));
        if (w <= 0) return;
        rect(g0, x0, top, w, hor - top, C.bldg[1]);
        rect(g0, x0, top, 1, hor - top, C.bldg[2]);
        rect(g0, x0 + w - 1, top, 1, hor - top, C.bldg[0]);
        rect(g0, x0, top, w, 1, rimCol);
        if (w >= 4) {
          // Vertical neon accent edge strip
          const sx = (x0 < n / 2) ? x0 + w - 2 : x0 + 1;
          rect(g0, sx, top + 1, 1, Math.max(1, hor - top - 2), rimCol);
        }
        // Lit micro-windows
        for (let y = top + 2; y < hor - 2; y += 2) {
          for (let x = x0 + 1; x < x0 + w - 1; x += 2) {
            if (K.hash(x, y, seed + 7) < 0.38) put(g0, x, y, K.hash(x, y, seed + 9) < 0.25 ? rimCol : winCol);
          }
        }
      };

      // Distant background skyline silhouette layer
      for (let x = 0; x < n;) {
        const tw = Math.round(LR.range(4, 7) * s), th = Math.round(LR.range(6, 13) * s);
        rect(g0, x, hor - th, tw, th, C.bldg[0]);
        if (LR.bool(0.5)) rect(g0, x, hor - th, tw, 1, mix(C.bldg[2], C.nB[1], 0.35));
        x += tw + Math.round(LR.range(0, 2) * s);
      }

      let holoRect = null;
      const searchOrigins = [];
      if (skyK === 'Twin Spires') {
        drawTower(1, 10 * s, 17 * s, C.nB[1], C.nA[2]);
        drawTower(Math.round(9 * s), 6 * s, 12 * s, C.nA[1], C.nB[2]);
        drawTower(n - Math.round(11 * s), 10 * s, 18 * s, C.nA[1], C.nB[2]);
        drawTower(n - Math.round(16 * s), 6 * s, 13 * s, C.nB[1], C.nA[2]);
        // Rooftop spire needles + glowing sky-bridge spanning the center gap
        rect(g0, Math.round(5 * s), 1, 1, Math.max(1, hor - Math.round(17 * s)), C.nB[2]);
        rect(g0, n - Math.round(6 * s), 1, 1, Math.max(1, hor - Math.round(18 * s)), C.nA[2]);
        const brY = Math.round(n * 0.25);
        rect(g0, Math.round(11 * s), brY, n - Math.round(22 * s), 2, C.bldg[2]);
        rect(g0, Math.round(11 * s), brY + 1, n - Math.round(22 * s), 1, C.nB[1]);
        searchOrigins.push([Math.round(5 * s), Math.max(2, hor - Math.round(17 * s))], [n - Math.round(6 * s), Math.max(2, hor - Math.round(18 * s))]);
      } else if (skyK === 'Holo-Billboard') {
        drawTower(0, 8 * s, 14 * s, C.nB[1], C.nA[2]);
        drawTower(Math.round(7 * s), 8 * s, 11 * s, C.nA[1], C.nB[2]);
        drawTower(Math.round(17 * s), 11 * s, 17 * s, C.nA[1], C.nB[2]);
        drawTower(Math.round(29 * s), 11 * s, 15 * s, C.nB[1], C.nA[2]);
        const hx0 = Math.round(18 * s), hy0 = Math.round(hor - 15 * s), hw = Math.round(9 * s), hh = Math.round(7 * s);
        holoRect = { x: hx0, y: hy0, w: hw, h: hh };
        rect(g0, hx0 - 1, hy0 - 1, hw + 2, hh + 2, C.ink);
        rect(g0, hx0, hy0, hw, hh, C.nA[0]);
        rect(g0, hx0, hy0, hw, 1, C.nA[2]); rect(g0, hx0, hy0 + hh - 1, hw, 1, C.nB[1]);
        searchOrigins.push([Math.round(4 * s), hor - Math.round(14 * s)], [Math.round(34 * s), hor - Math.round(15 * s)]);
      } else {
        // Orbital Spire: monumental central arcology spire + orbital halo ring
        const cx = Math.round(n * 0.5), cr = Math.round(9 * s), cy = Math.round(n * 0.22);
        for (let q = 0; q < 40; q++) {
          const an = q / 40 * TAU, rx = Math.round(cx + Math.cos(an) * cr), ry = Math.round(cy + Math.sin(an) * cr * 0.48);
          if (rx >= 0 && rx < n && ry >= 0 && ry < hor) bg[ry * n + rx] = mix(bg[ry * n + rx], C.nB[2], 0.72);
        }
        drawTower(1, 8 * s, 11 * s, C.nB[1], C.nA[2]);
        drawTower(n - Math.round(9 * s), 8 * s, 12 * s, C.nA[1], C.nB[2]);
        drawTower(cx - Math.round(5 * s), 10 * s, 15 * s, C.nA[1], C.nB[2]);
        drawTower(cx - Math.round(2.5 * s), 5 * s, 18 * s, C.nB[2], C.nA[3]);
        rect(g0, cx, 1, 1, Math.max(1, hor - Math.round(18 * s)), C.nB[3]);
        searchOrigins.push([Math.round(5 * s), hor - Math.round(11 * s)], [n - Math.round(5 * s), hor - Math.round(12 * s)]);
      }

      // Rooftop parapet rail separating skyline from wet sky-deck pool
      rect(g0, 0, hor - 1, n, 2, C.bldg[2]);
      for (let x = 0; x < n; x++) {
        bg[hor * n + x] = (x % 5 === 0) ? C.nB[2] : (x % 5 === 2) ? C.nA[1] : C.bldg[1];
      }

      // Precompute rain-slicked rooftop pool reflection of the neon skyline
      for (let y = hor + 1; y < n; y++) {
        const f = (y - hor) / Math.max(1, n - hor);
        const srcY = cl(Math.round(hor - 2 - (y - hor) * 0.85), 0, hor - 1);
        const pCol = C.pool[f < 0.35 ? 2 : f < 0.7 ? 1 : 0];
        for (let x = 0; x < n; x++) {
          const sc = bg[srcY * n + x];
          refl[y * n + x] = mix(pCol, sc, 0.58 - f * 0.22);
        }
      }

      const traffic = Array.from({ length: trfK === 'Hover Lanes' ? 9 : 5 }, (_, i) => ({
        x: LR.range(0, n), y: Math.round(n * (0.11 + (i % 3) * 0.11) + LR.range(-1, 1)),
        sp: LR.range(11, 21) * s * (i & 1 ? 1 : -1), col: i & 1 ? C.nA[2] : C.nB[2],
      }));
      const bPos = [[0.25, 0.62, 0], [0.74, 0.72, 0], [0.46, 0.88, 1]];
      const boats = bPos.map(([ax, ay, big], i) => ({
        x: n * ax, y: n * ay, vx: (0.32 + i * 0.1) * s * (i & 1 ? -1 : 1),
        ph: LR.range(0, TAU), kind: i === 1 ? 'twin' : i === 0 ? 'steamer' : 'classic', big: !!big,
        neon: i & 1 ? C.nB : C.nA,
      }));
      const wakes = [], sparks = []; let sCnt = 0;

      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          const tx = cl(tp.x * n, 6, n - 7), ty = cl(tp.y * n, hor + 5, n - 4);
          if (boats.length >= 5) boats.shift();
          boats.push({ x: tx, y: ty, vx: (K.hash(sCnt++, 1, seed) < 0.5 ? -1 : 1) * 0.5 * s, ph: sCnt * 1.4, kind: K.hash(sCnt, 2, seed) < 0.5 ? 'classic' : 'twin', big: ty > n * 0.8, neon: (sCnt & 1) ? C.nB : C.nA });
          wakes.push({ x: tx, y: ty, t0: t, big: 1, col: (sCnt & 1) ? C.nB[2] : C.nA[2] });
          for (let q = 0; q < 7; q++) sparks.push({ x: tx, y: ty, vx: (K.hash(sCnt + q, 3, seed) - 0.5) * 18, vy: -9 - K.hash(sCnt + q, 4, seed) * 10, col: q & 1 ? C.nB[3] : C.nA[2], t0: t });
        }
        if (inp.down && inp.inside) {
          const px = inp.x * n, py = cl(inp.y * n, hor + 2, n - 2);
          wakes.push({ x: px, y: py, t0: t, big: 0, col: C.nB[2] });
          if (wakes.length > 16) wakes.shift();
          for (const b of boats) {
            const dx = b.x - px, dy = (b.y - py) * 1.5, dd = Math.hypot(dx, dy);
            if (dd < 15 * s && dd > 1) b.x = cl(b.x + (dx / dd) * 11 * dt, 6 * s, n - 6 * s);
          }
        }

        d.set(bg);
        // Animated Holo-Billboard scanlines & geometric diamond glyph
        if (holoRect) {
          const { x: hx0, y: hy0, w: hw, h: hh } = holoRect;
          const scan = ((t * 7) | 0) % hh;
          for (let r = 0; r < hh; r++) {
            const col = r === scan ? C.nB[3] : (r & 1) ? C.nA[1] : C.nA[0];
            rect(g, hx0, hy0 + r, hw, 1, col);
          }
          const cx = hx0 + (hw >> 1), cy = hy0 + (hh >> 1);
          put(g, cx, cy, C.nB[3]); put(g, cx - 1, cy, C.nB[2]); put(g, cx + 1, cy, C.nB[2]);
          put(g, cx, cy - 1, C.nB[2]); put(g, cx, cy + 1, C.nB[2]);
        }

        // Drone Patrol volumetric sweeping searchlights
        if (trfK === 'Drone Patrol') {
          searchOrigins.forEach(([ox, oy], idx) => {
            const ang = -Math.PI * 0.5 + Math.sin(t * (0.9 + idx * 0.35) + idx * 2) * 0.65;
            const bc = idx ? C.nA[2] : C.nB[2];
            for (let step = 1; step < 16 * s; step++) {
              const bx = Math.round(ox + Math.cos(ang) * step), by = Math.round(oy + Math.sin(ang) * step);
              if (bx < 0 || bx >= n || by < 0 || by >= hor - 1) break;
              const hw = step > 8 * s ? 1 : 0;
              for (let dx = -hw; dx <= hw; dx++) if (bx + dx >= 0 && bx + dx < n) d[by * n + bx + dx] = addPk(d[by * n + bx + dx], bc, 0.22 * (1 - step / (18 * s)));
            }
            if (((t * 4 + idx) | 0) & 1) put(g, ox, oy, WHITE);
          });
        }

        // Zipping tiny hover-traffic light trails in the sky
        for (const tr of traffic) {
          const tx = ((tr.x + t * tr.sp) % n + n) % n, dir = tr.sp >= 0 ? 1 : -1;
          for (let j = 0; j < 7; j++) {
            const xx = Math.round(tx - j * dir);
            if (xx >= 0 && xx < n && tr.y >= 1 && tr.y < hor - 2) {
              d[tr.y * n + xx] = j === 0 ? WHITE : addPk(d[tr.y * n + xx], tr.col, 0.85 - j * 0.11);
            }
          }
        }

        // Wet rooftop pool with rippled neon reflections
        const t5 = (t * 5) | 0, t3 = (t * 3) | 0;
        for (let y = hor + 1; y < n; y++) {
          const wob = ((y * 5 + t5) % 7 === 0) ? 1 : ((y * 3 + t3) % 9 === 0) ? -1 : 0;
          for (let x = 0; x < n; x++) {
            const sx = cl(x + wob, 0, n - 1);
            d[y * n + x] = refl[y * n + sx];
          }
        }

        // Raindrop neon rings + interactive wake rings on rooftop pool
        const rRate = trfK === 'Monsoon Neon' ? 10 : 4.5, rLife = 0.95;
        const i0 = Math.floor((t - rLife) * rRate), i1 = Math.floor(t * rRate);
        for (let i = i0; i <= i1; i++) {
          const t0 = (i + K.hash(i, 3, seed)) / rRate, a = (t - t0) / rLife;
          if (a < 0 || a > 1) continue;
          const rx = Math.floor(K.hash(i, 1, seed) * n), ry = Math.floor(hor + 2 + K.hash(i, 2, seed) * (n - hor - 3));
          const rad = 0.6 + a * 4.2 * s, rc = (i & 1) ? C.nB[2] : C.nA[2];
          for (let q = 0; q < 10; q++) {
            const an = q / 10 * TAU, xx = Math.round(rx + Math.cos(an) * rad), yy = Math.round(ry + Math.sin(an) * rad * 0.36);
            if (xx >= 0 && xx < n && yy > hor && yy < n) d[yy * n + xx] = addPk(d[yy * n + xx], rc, (1 - a) * 0.55);
          }
        }
        for (let i = wakes.length - 1; i >= 0; i--) {
          const w = wakes[i], a = (t - w.t0) / (w.big ? 1.15 : 0.6);
          if (a >= 1) { wakes.splice(i, 1); continue; }
          const rad = (1 + a * (w.big ? 9.5 : 5)) * s;
          for (let q = 0; q < 14; q++) {
            const an = q / 14 * TAU, xx = Math.round(w.x + Math.cos(an) * rad), yy = Math.round(w.y + Math.sin(an) * rad * 0.38);
            if (xx >= 0 && xx < n && yy > hor && yy < n) d[yy * n + xx] = addPk(d[yy * n + xx], w.col, (1 - a) * 0.72);
          }
        }

        // Cyber-skiff folded boats + glowing neon underglow & reflections
        boats.sort((a, b) => a.y - b.y);
        for (const b of boats) {
          b.x += b.vx * dt;
          if (b.x < 6 * s || b.x > n - 6 * s) b.vx = -b.vx;
          const f = cl((b.y - hor) / Math.max(1, n - hor), 0, 1);
          const W = 2 * Math.round((5.2 + 2.8 * f) * s) + 1, Hh = Math.round((2.4 + 1.1 * f) * s), Sh = Math.round((5 + 2.4 * f) * s);
          const sp = spr(W, Hh, Sh, 1, b.kind), bx = Math.round(b.x), by = Math.round(b.y + Math.sin(t * 2.4 + b.ph) * 0.6);
          const x0 = bx - sp.cx, N = b.neon;
          // Neon under-hull water glow
          const hr = Math.round(W * 0.72), vr = Math.round(W * 0.3), ihr2 = 1 / (hr * hr), ivr2 = 1 / (vr * vr);
          for (let dy = -vr; dy <= vr; dy++) {
            const yy = by + 1 + dy; if (yy <= hor || yy >= n) continue;
            const dy2 = dy * dy * ivr2;
            for (let dx = -hr; dx <= hr; dx++) {
              const xx = bx + dx; if (xx < 0 || xx >= n) continue;
              const r2 = dx * dx * ihr2 + dy2;
              if (r2 < 1) { const k = 1 - r2; d[yy * n + xx] = addPk(d[yy * n + xx], N[1], k * k * 0.45); }
            }
          }
          // Rippled neon reflection
          for (let r = 0; r < sp.h - 1; r++) for (let q = 0; q < sp.w; q++) {
            const ch = sp.c[r * sp.w + q]; if (!ch || ch === 9) continue;
            const yy = by + (sp.h - 1 - r), xx = x0 + q + (((yy + t5) & 3) === 0 ? 1 : 0);
            if (xx >= 0 && xx < n && yy > hor && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], ch === 5 ? N[2] : N[0], 0.55 - (sp.h - 1 - r) / sp.h * 0.35);
          }
          // Sleek ceramic-alloy & neon-trimmed skiff body
          for (let r = 0; r < sp.h; r++) for (let q = 0; q < sp.w; q++) {
            const ch = sp.c[r * sp.w + q]; if (!ch) continue;
            const keelGlow = (r === sp.h - 2) && (ch === 3 || ch === 4);
            const col = ch === 9 ? C.ink : keelGlow ? N[2] : ch === 5 ? N[3] : ch === 1 ? C.hull[3] : ch === 3 ? C.hull[2] : ch === 2 ? C.hull[1] : C.hull[0];
            put(g, x0 + q, by - (sp.h - 1 - r), col);
          }
        }

        // Slanted cyber-rain catching neon skyline glow
        const rCnt = Math.round((trfK === 'Monsoon Neon' ? 26 : 12) * s);
        for (let k = 0; k < rCnt; k++) {
          const sp2 = (1.3 + K.hash(k, 4, seed) * 0.6) * n;
          const rx = Math.floor(((K.hash(k, 5, seed) * n + t * sp2 * 0.22) % n + n) % n);
          const ry = Math.floor((K.hash(k, 6, seed) * n + t * sp2) % n);
          const rc = (k % 3 === 0) ? C.nA[2] : C.nB[2];
          for (let q = 0; q < 2; q++) {
            const yy = ry - q; if (yy >= 0 && yy < n) d[yy * n + rx] = addPk(d[yy * n + rx], rc, 0.42 - q * 0.18);
          }
        }
        // Tap sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i], a = t - p.t0;
          if (a > 0.55) { sparks.splice(i, 1); continue; }
          put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a + 22 * a * a), a < 0.2 ? WHITE : p.col);
        }
      };
    }

    if (leg.id === 1) {
      // ---- Legendary 2: Starlight Lanterns ----
      const skyK = wpick(LR, [['Milky Way', 1], ['Aurora Veil', 1], ['Meteor Shower', 1]]);
      const glowK = wpick(LR, [['Candle Gold', 1], ['Lotus Rose', 1], ['Moonfire Cyan', 1]]);
      const bankK = wpick(LR, [['Open River', 1], ['Arch Bridge', 1], ['Reed Marsh', 1]]);
      T(g, 'Sky', skyK); T(g, 'Glow', glowK); T(g, 'Bank', bankK);
      const GLOWS = {
        'Candle Gold': { core: ramp(['#b85418', '#f29830', '#ffd868', '#fff8d8']), neb: ramp(['#241c4a', '#443272', '#6e4e8e']), ink: hx('#100e26') },
        'Lotus Rose': { core: ramp(['#9e2458', '#e4568e', '#ffa4c8', '#fff0f8']), neb: ramp(['#241848', '#4a266a', '#7c4086']), ink: hx('#120c26') },
        'Moonfire Cyan': { core: ramp(['#1c6e8e', '#3ebce0', '#96f0ff', '#eefcff']), neb: ramp(['#12244a', '#1e426e', '#36748c']), ink: hx('#081024') },
      };
      const G = GLOWS[glowK], wBand = ramp(['#070a1e', '#0c1230', '#121a44', '#1a2458']);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, waterMask = new Uint8Array(n * n).fill(1);
      K.bands(g0, 0, n, wBand);
      // Precompute Milky Way band or static starry reflection
      if (skyK === 'Milky Way') {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dist = Math.abs((x - n * 0.25) * 0.65 + (y - n * 0.5) * 0.76 - n * 0.12) / (n * 0.28);
          if (dist < 1) {
            const k = dist < 0.35 ? 2 : dist < 0.7 ? 1 : 0;
            if (K.hash(x, y, seed + 11) < (1 - dist) * 0.85) bg[y * n + x] = mix(bg[y * n + x], G.neb[k], 0.55);
          }
        }
      }
      // Arch Bridge or Reed Marsh dark silhouette frame along top
      const bankH = Math.round(n * 0.22);
      if (bankK === 'Arch Bridge') {
        for (let x = 0; x < n; x++) {
          const nx = (x - n * 0.5) / (n * 0.42);
          const arch = Math.round(bankH + Math.max(0, 1 - nx * nx) * 7 * s);
          for (let y = 0; y < bankH + 5 * s; y++) {
            if (y < bankH - 2 * s || (Math.abs(nx) > 0.7 && y < bankH + 5 * s) || (y < bankH + 1 && Math.abs(nx) <= 0.7 && y < arch - 5 * s)) {
              bg[y * n + x] = G.ink; waterMask[y * n + x] = 0;
            }
          }
        }
        // Bridge deck handrail
        rect(g0, 0, Math.round(bankH - 4 * s), n, 1, mix(G.ink, G.core[1], 0.35));
        for (let x = 2; x < n; x += Math.round(6 * s)) rect(g0, x, Math.round(bankH - 4 * s), 1, Math.round(3 * s), G.ink);
      } else if (bankK === 'Reed Marsh') {
        for (let k = 0; k < 18; k++) {
          const rx = Math.round(LR.range(0, n));
          if (rx > n * 0.22 && rx < n * 0.78 && LR.bool(0.75)) continue;
          const rh = Math.round(LR.range(7, 16) * s);
          for (let j = 0; j < rh; j++) {
            const bx = rx + Math.round(Math.sin(j * 0.25 + k) * 1.4);
            if (bx >= 0 && bx < n && j < n) { bg[j * n + bx] = G.ink; waterMask[j * n + bx] = 0; }
          }
        }
      }
      const stars = Array.from({ length: Math.round(28 * s) }, () => ({ x: LR.int(1, n - 2), y: LR.int(2, n - 2), ph: LR.range(0, TAU), br: LR.bool(0.3) }));
      const bPos = [[0.24, 0.36], [0.74, 0.50], [0.38, 0.80]];
      const boats = bPos.map(([ax, ay], i) => ({
        x: n * ax, y: n * ay, vx: (0.25 + i * 0.08) * s * (i & 1 ? -1 : 1),
        ph: LR.range(0, TAU), kind: i === 1 ? 'twin' : 'classic',
      }));
      const sparks = Array.from({ length: 14 }, (_, i) => ({ x: LR.range(0, n), y: LR.range(0, n), sp: LR.range(2, 4.5) * s, ph: LR.range(0, TAU) }));
      const wakes = []; let tCnt = 0;
      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          const tx = cl(tp.x * n, 6, n - 7), ty = cl(tp.y * n, n * 0.28, n - 5);
          if (boats.length >= 5) boats.shift();
          boats.push({ x: tx, y: ty, vx: (K.hash(tCnt++, 1, seed) - 0.5) * 1.2 * s, ph: K.hash(tCnt, 2, seed) * TAU, kind: K.hash(tCnt, 3, seed) < 0.5 ? 'classic' : 'twin' });
          wakes.push({ x: tx, y: ty, t0: t, big: 1 });
        }
        if (inp.down && inp.inside) {
          const px = inp.x * n, py = inp.y * n;
          wakes.push({ x: px, y: py, t0: t, big: 0 });
          if (wakes.length > 16) wakes.shift();
          for (const b of boats) {
            const dx = px - b.x, dy = py - b.y, dd = Math.hypot(dx, dy);
            if (dd > 3 && dd < 18 * s) { b.x = cl(b.x + dx / dd * 4 * dt, 6, n - 7); b.y = cl(b.y + dy / dd * 2.5 * dt, n * 0.32, n - 5); }
          }
        }
        d.set(bg);
        // Aurora ribbons reflected in the river
        if (skyK === 'Aurora Veil') {
          for (let y = 3; y < n - 2; y += 2) {
            const band = Math.round(n * 0.5 + Math.sin(y * 0.14 + t * 0.9) * 8 * s + Math.cos(y * 0.08 - t * 0.5) * 4 * s);
            for (let dx = -5; dx <= 5; dx++) {
              const x = band + dx;
              if (x >= 0 && x < n && waterMask[y * n + x]) d[y * n + x] = addPk(d[y * n + x], G.core[1], (1 - Math.abs(dx) / 6) * 0.28);
            }
          }
        }
        // Twinkling stars reflected on water
        for (const st of stars) {
          if (!waterMask[st.y * n + st.x]) continue;
          const tw = 0.5 + 0.5 * Math.sin(t * 3.2 + st.ph);
          if (tw > 0.35) {
            const sx = cl(st.x + (tw > 0.85 ? 1 : 0), 0, n - 1);
            d[st.y * n + sx] = st.br && tw > 0.7 ? G.core[3] : mix(d[st.y * n + sx], G.core[2], tw * 0.7);
          }
        }
        // Meteor shower streaks
        if (skyK === 'Meteor Shower') {
          const cyc = (t * 0.65) % 2.2;
          if (cyc < 0.7) {
            const mId = Math.floor(t * 0.65 / 2.2), mx0 = K.hash(mId, 1, seed) * n * 0.7, my0 = n * 0.22 + K.hash(mId, 2, seed) * n * 0.35;
            for (let j = 0; j < 6; j++) {
              const xx = Math.round(mx0 + (cyc * 26 - j * 1.4) * s), yy = Math.round(my0 + (cyc * 14 - j * 0.75) * s);
              if (xx >= 0 && xx < n && yy >= 0 && yy < n && waterMask[yy * n + xx]) d[yy * n + xx] = j === 0 ? G.core[3] : mix(d[yy * n + xx], G.core[2], 0.8 - j * 0.12);
            }
          }
        }
        // Expanding starlight wakes
        for (let i = wakes.length - 1; i >= 0; i--) {
          const w = wakes[i], a = (t - w.t0) / (w.big ? 1.4 : 0.7);
          if (a >= 1) { wakes.splice(i, 1); continue; }
          const rad = (1 + a * (w.big ? 10 : 5)) * s, m = 12;
          for (let q = 0; q < m; q++) {
            const an = q / m * TAU, x = Math.round(w.x + Math.cos(an) * rad), y = Math.round(w.y + Math.sin(an) * rad * 0.42);
            if (x >= 0 && x < n && y >= 0 && y < n && waterMask[y * n + x]) d[y * n + x] = addPk(d[y * n + x], G.core[2], (1 - a) * 0.55);
          }
        }
        // Glowing lantern paper boats + luminous halos + reflections
        boats.sort((a, b) => a.y - b.y);
        for (const b of boats) {
          b.x += b.vx * dt;
          if (b.x < 6 * s || b.x > n - 6 * s) b.vx = -b.vx;
          const f = cl((b.y - n * 0.28) / (n * 0.68), 0, 1);
          const W = 2 * Math.round((5.5 + 3.2 * f) * s) + 1, Hh = Math.round((2.6 + 1.2 * f) * s), Sh = Math.round((5.5 + 2.5 * f) * s);
          const sp = spr(W, Hh, Sh, 1, b.kind), bx = Math.round(b.x), by = Math.round(b.y + Math.sin(t * 2 + b.ph) * 0.7);
          const x0 = bx - sp.cx;
          // Additive warm/rose/cyan water halo around the lantern boat (fast squared distance)
          const hr = Math.round(W * 0.85), vr = Math.round(W * 0.42), ihr2 = 1 / (hr * hr), ivr2 = 1 / (vr * vr);
          const pulse = 0.85 + 0.15 * Math.sin(t * 4.5 + b.ph);
          for (let dy = -vr; dy <= vr; dy++) {
            const yy = by + dy; if (yy < 0 || yy >= n) continue;
            const dy2 = dy * dy * ivr2;
            for (let dx = -hr; dx <= hr; dx++) {
              const xx = bx + dx; if (xx < 0 || xx >= n || !waterMask[yy * n + xx]) continue;
              const r2 = dx * dx * ihr2 + dy2;
              if (r2 < 1) { const k = 1 - r2; d[yy * n + xx] = addPk(d[yy * n + xx], G.core[1], k * k * 0.55 * pulse); }
            }
          }
          // Glowing reflection below waterline
          for (let r = 0; r < sp.h - 1; r++) for (let q = 0; q < sp.w; q++) {
            const ch = sp.c[r * sp.w + q]; if (!ch || ch === 9) continue;
            const xx = x0 + q + (((by + r + (t * 4 | 0)) & 3) === 0 ? 1 : 0), yy = by + (sp.h - 1 - r);
            if (xx >= 0 && xx < n && yy >= 0 && yy < n && waterMask[yy * n + xx]) {
              const fade = (0.65 - (sp.h - 1 - r) / sp.h * 0.45) * pulse;
              d[yy * n + xx] = mix(d[yy * n + xx], ch === 1 || ch === 5 ? G.core[2] : G.core[0], fade);
            }
          }
          // Lantern boat body (bright glowing heart, darker paper ribs)
          for (let r = 0; r < sp.h; r++) for (let q = 0; q < sp.w; q++) {
            const ch = sp.c[r * sp.w + q]; if (!ch) continue;
            const col = ch === 9 ? G.ink : (ch === 1 || ch === 5) ? G.core[3] : ch === 3 ? G.core[2] : ch === 2 ? G.core[1] : G.core[0];
            put(g, x0 + q, by - (sp.h - 1 - r), col);
          }
        }
        // Rising glowing lantern sparks
        for (const spk of sparks) {
          const sy = ((spk.y - t * spk.sp) % n + n) % n;
          const sx = Math.round(spk.x + Math.sin(t * 2 + spk.ph) * 1.5);
          if (sx >= 0 && sx < n && sy >= 0 && sy < n) d[(sy | 0) * n + sx] = addPk(d[(sy | 0) * n + sx], G.core[3], 0.7);
        }
      };
    }

    // ---- Legendary 3: Photon Wake (Tron-like: Photon Rail Vector) ----
    const polK = wpick(LR, [['Solar vs Ice', 1], ['Dual Arc', 1], ['Pulse Overdrive', 1]]);
    const arnK = wpick(LR, [['Grid Horizon', 1], ['Tunnel Rail', 1], ['Circuit Bay', 1]]);
    const bmK = wpick(LR, [['Rail Volley', 1], ['Hard-Light Trails', 1], ['Prism Surge', 1]]);
    T(g, 'Polarity', polK); T(g, 'Arena', arnK); T(g, 'Beam', bmK);

    const POLS = {
      'Solar vs Ice': {
        void: ramp(['#040714', '#080e24', '#0e183a']),
        grid: hx('#105a7e'), gridHi: hx('#2ae0ff'),
        pri: ramp(['#a83c0c', '#ff7b1c', '#ffc658', '#fff4d4']),
        sec: ramp(['#0e6c96', '#24dcff', '#9af8ff', '#eefeff']),
        core: hx('#0b1024'),
      },
      'Dual Arc': {
        void: ramp(['#060614', '#0d0c22', '#171434']),
        grid: hx('#4e2212'), gridHi: hx('#ff8c2e'),
        pri: ramp(['#0e729c', '#2ae4ff', '#a8fbff', '#f0ffff']),
        sec: ramp(['#a83e0c', '#ff7e20', '#ffca60', '#fff4d8']),
        core: hx('#0b0c20'),
      },
      'Pulse Overdrive': {
        void: ramp(['#050618', '#0b0c2c', '#141648']),
        grid: hx('#28347c'), gridHi: hx('#6e82ff'),
        pri: ramp(['#b0420e', '#ff8020', '#ffce64', '#fff6da']),
        sec: ramp(['#1076a2', '#2ee8ff', '#a8fcff', '#f0ffff']),
        core: hx('#0a0c24'),
      },
    };
    const V = POLS[polK], hor = Math.round(n * 0.34), vpX = n * 0.5;
    const bg = new Uint32Array(n * n), g0 = { n, d: bg };
    K.bands(g0, 0, hor, V.void);
    for (let y = hor; y < n; y++) {
      const f = (y - hor) / Math.max(1, n - hor);
      const col = f < 0.3 ? V.void[2] : f < 0.7 ? V.void[1] : V.void[0];
      rect(g0, 0, y, n, 1, col);
    }

    const depthRows = [];
    if (arnK === 'Circuit Bay') {
      // Top-down / isometric Tron circuit-trace sea
      const step = Math.round(6 * s);
      for (let i = 3; i < n - 2; i += step) {
        for (let x = 2; x < n - 2; x++) bg[i * n + x] = mix(bg[i * n + x], V.grid, 0.75);
        for (let y = 2; y < n - 2; y++) bg[y * n + i] = mix(bg[y * n + i], V.grid, 0.75);
      }
      // Corner glowing circuit bus nodes & 45-deg traces
      const pts = [[3, 3, 1, 1], [n - 4, 3, -1, 1], [3, n - 4, 1, -1], [n - 4, n - 4, -1, -1]];
      for (const [cx, cy, sx, sy] of pts) {
        line(g0, cx, cy, cx + sx * Math.round(6 * s), cy + sy * Math.round(6 * s), V.gridHi);
        rect(g0, cx - 1, cy - 1, 3, 3, V.pri[1]);
        put(g0, cx, cy, WHITE);
      }
    } else {
      // Perspective receding Tron grid floor
      for (let k = -6; k <= 6; k++) {
        line(g0, Math.round(vpX + k * 2.2 * s), hor, Math.round(vpX + k * 11 * s), n - 1, V.grid);
      }
      for (let j = 0; j < 7; j++) {
        const yy = Math.round(hor + Math.pow(j / 6, 1.55) * (n - 1 - hor));
        depthRows.push(yy);
        rect(g0, 0, yy, n, 1, j < 2 ? V.gridHi : V.grid);
      }
      // Blazing laser horizon line + glow
      for (let dy = -2; dy <= 2; dy++) {
        const yy = hor + dy; if (yy >= 0 && yy < n) for (let x = 0; x < n; x++) bg[yy * n + x] = addPk(bg[yy * n + x], dy === 0 ? V.sec[2] : V.pri[1], dy === 0 ? 0.85 : 0.25);
      }
      if (arnK === 'Grid Horizon') {
        // Sharp vector mountain range along laser horizon
        const peaks = [[0.14, 0.17], [0.34, 0.21], [0.54, 0.14], [0.74, 0.2], [0.9, 0.18]];
        let px0 = 0, py0 = hor;
        for (const [ax, ay] of peaks) {
          const px1 = Math.round(n * ax), py1 = Math.round(n * ay);
          line(g0, px0, py0, px1, py1, V.sec[1]);
          const px2 = Math.min(n - 1, px1 + Math.round(n * 0.1));
          line(g0, px1, py1, px2, hor, V.pri[1]);
          px0 = px2; py0 = hor;
        }
      } else {
        // Tunnel Rail: overhead perspective cyber-arch ribs
        for (let k = 0; k < 3; k++) {
          const ry = Math.round(hor - (3 + k * 4.2) * s), rx = Math.round((8 + k * 5.5) * s);
          for (let q = 0; q <= 20; q++) {
            const an = Math.PI + (q / 20) * Math.PI;
            const ax = Math.round(vpX + Math.cos(an) * rx), ay = Math.round(hor + Math.sin(an) * (hor - ry));
            if (ax >= 0 && ax < n && ay >= 0 && ay < hor) bg[ay * n + ax] = k === 1 ? V.pri[1] : V.sec[1];
          }
        }
      }
    }

    const boats = [
      { x: n * 0.24, y: n * 0.54, vx: 0.42 * s, ph: LR.range(0, TAU), big: 0, kind: 'twin', pri: false, trail: [] },
      { x: n * 0.74, y: n * 0.66, vx: -0.46 * s, ph: LR.range(0, TAU), big: 0, kind: 'classic', pri: true, trail: [] },
      { x: n * 0.44, y: n * 0.86, vx: 0.36 * s, ph: LR.range(0, TAU), big: 1, kind: 'classic', pri: true, trail: [] },
    ];
    const bursts = [], lasers = []; let bCnt = 0;
    return (t, dt) => {
      const inp = g.input;
      for (const tp of inp.taps()) {
        const tx = cl(tp.x * n, 6, n - 7), ty = cl(tp.y * n, hor + 5, n - 5);
        if (boats.length >= 5) boats.shift();
        boats.push({ x: tx, y: ty, vx: (K.hash(bCnt++, 1, seed) < 0.5 ? -1 : 1) * 0.55 * s, ph: bCnt * 1.5, big: ty > n * 0.78, kind: K.hash(bCnt, 2, seed) < 0.5 ? 'classic' : 'twin', pri: !!(bCnt & 1), trail: [] });
        lasers.push({ x: tx, y: ty, t0: t });
        for (let q = 0; q < 10; q++) {
          const an = q / 10 * TAU + K.hash(bCnt + q, 3, seed) * 0.4, spd = (10 + K.hash(bCnt + q, 4, seed) * 14) * s;
          bursts.push({ x: tx, y: ty, vx: Math.cos(an) * spd, vy: Math.sin(an) * spd, col: q & 1 ? V.pri[2] : V.sec[2], t0: t });
        }
      }
      d.set(bg);

      // Animated Prism Surge pulse sweeping down perspective rows
      if (bmK === 'Prism Surge' && depthRows.length) {
        const idx = ((t * 5) | 0) % depthRows.length, ry = depthRows[idx];
        for (let x = 0; x < n; x++) d[ry * n + x] = addPk(d[ry * n + x], (idx & 1) ? V.pri[2] : V.sec[2], 0.85);
      }

      // Autonomous razor-thin electric-orange & ice-cyan photon rail laser volleys + digital spark bursts
      if (bmK === 'Rail Volley' || bmK === 'Prism Surge') {
        for (let k = 0; k < 2; k++) {
          const cyc = (t * (0.95 + k * 0.35) + k * 0.55) % 1.25;
          if (cyc < 0.85) {
            const ly = Math.round(hor + (0.16 + k * 0.42 + 0.1 * Math.sin(Math.floor(t) + k)) * (n - hor - 4));
            const head = Math.round(((k ? 1 - cyc / 0.85 : cyc / 0.85)) * (n - 4) + 2);
            const col = k ? V.sec : V.pri;
            for (let dx = -10; dx <= 10; dx++) {
              const xx = head + dx;
              if (xx >= 0 && xx < n && ly >= 1 && ly < n - 1) {
                const f = 1 - Math.abs(dx) / 11;
                d[ly * n + xx] = Math.abs(dx) <= 1 ? WHITE : addPk(d[ly * n + xx], col[2], f * 0.95);
                d[(ly - 1) * n + xx] = addPk(d[(ly - 1) * n + xx], col[1], f * 0.38);
                d[(ly + 1) * n + xx] = addPk(d[(ly + 1) * n + xx], col[1], f * 0.38);
              }
            }
            // Digital spark cluster popping off the photon rail head
            for (let spk = 0; spk < 4; spk++) {
              const sx = head + Math.round((K.hash(spk, (t * 8) | 0, seed + k) - 0.5) * 6);
              const sy = ly + Math.round((K.hash(spk + 7, (t * 8) | 0, seed + k) - 0.5) * 6);
              if (sx >= 0 && sx < n && sy >= 0 && sy < n) d[sy * n + sx] = spk === 0 ? WHITE : (k ? V.pri[2] : V.sec[2]);
            }
          }
        }
      }

      // Live pointer photon-rail beam when holding & dragging
      if (inp.down && inp.inside) {
        const px = Math.round(inp.x * n), py = Math.round(inp.y * n);
        for (let x = 0; x < n; x++) if (py >= 0 && py < n) d[py * n + x] = addPk(d[py * n + x], V.sec[1], 0.45);
        for (let y = 0; y < n; y++) if (px >= 0 && px < n) d[y * n + px] = addPk(d[y * n + px], V.pri[1], 0.45);
        put(g, px, py, WHITE);
        for (const b of boats) {
          const dx = px - b.x;
          if (Math.abs(dx) < 18 * s) b.vx = Math.sign(dx || 1) * 1.1 * s;
        }
        if (((t * 12) | 0) % 2 === 0) bursts.push({ x: px, y: py, vx: (K.hash(bCnt++, 5, seed) - 0.5) * 16, vy: (K.hash(bCnt, 6, seed) - 0.5) * 16, col: (bCnt & 1) ? V.pri[2] : V.sec[2], t0: t });
      }

      // Tap photon cross-laser beams
      for (let i = lasers.length - 1; i >= 0; i--) {
        const lz = lasers[i], a = (t - lz.t0) / 0.45;
        if (a >= 1) { lasers.splice(i, 1); continue; }
        const k = 1 - a, ly = Math.round(lz.y), lx = Math.round(lz.x);
        for (let x = 0; x < n; x++) if (ly >= 0 && ly < n) d[ly * n + x] = addPk(d[ly * n + x], V.pri[2], k * 0.85);
        for (let y = 0; y < n; y++) if (lx >= 0 && lx < n) d[y * n + lx] = addPk(d[y * n + lx], V.sec[2], k * 0.85);
      }

      boats.sort((a, b) => a.y - b.y);
      for (const b of boats) {
        const margin = (b.big ? 10 : 7) * s;
        b.x += b.vx * dt;
        if (b.x < margin || b.x > n - margin) b.vx = -b.vx;
        b.x = cl(b.x, margin, n - margin);
        const W = 2 * Math.round((b.big ? 8 : 5.2) * s) + 1, Hh = Math.round((b.big ? 3.8 : 2.5) * s), Sh = Math.round((b.big ? 7.6 : 5) * s);
        const sp = spr(W, Hh, Sh, 1, b.kind), bx = Math.round(b.x), by = Math.round(b.y + Math.sin(t * 2 + b.ph) * 0.5);
        const x0 = bx - sp.cx, C1 = b.pri ? V.pri : V.sec, C2 = b.pri ? V.sec : V.pri;
        const dir = b.vx >= 0 ? 1 : -1;

        // Hard-light ribbon wake behind every boat (longer in Hard-Light Trails!)
        const tLen = Math.round((bmK === 'Hard-Light Trails' ? 14 : 7) * s);
        for (let j = 1; j <= tLen; j++) {
          const tx = bx - dir * (Math.round(W * 0.45) + j);
          if (tx < 0 || tx >= n) break;
          const fade = 1 - j / (tLen + 1);
          if (by >= 1 && by < n - 1) {
            d[by * n + tx] = addPk(d[by * n + tx], C1[2], fade * 0.9);
            d[(by - 1) * n + tx] = addPk(d[(by - 1) * n + tx], C1[1], fade * 0.55);
            d[(by + 1) * n + tx] = addPk(d[(by + 1) * n + tx], C1[0], fade * 0.4);
          }
        }

        // Mirrored digital wireframe reflection below waterline
        for (let r = 0; r < sp.h - 1; r++) for (let q = 0; q < sp.w; q++) {
          const ch = sp.c[r * sp.w + q]; if (ch !== 9 && ch !== 5) continue;
          const xx = x0 + q, yy = by + (sp.h - 1 - r);
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = addPk(d[yy * n + xx], C1[1], 0.42 - (sp.h - 1 - r) / sp.h * 0.25);
        }

        // Razor-sharp Tron wireframe boat with dark obsidian core & glowing laser seams
        for (let r = 0; r < sp.h; r++) for (let q = 0; q < sp.w; q++) {
          const ch = sp.c[r * sp.w + q]; if (!ch) continue;
          const px = x0 + q, py = by - (sp.h - 1 - r);
          if (px < 0 || px >= n || py < 0 || py >= n) continue;
          const seam = (q === sp.cx) || (r === sp.h - Hh - 1);
          if (ch === 9) {
            d[py * n + px] = (r < 3 || q === sp.cx) ? C1[3] : C1[2];
          } else if (ch === 5) {
            d[py * n + px] = WHITE;
          } else if (seam) {
            d[py * n + px] = C2[2];
          } else {
            d[py * n + px] = (ch === 1 || ch === 3) ? mix(V.core, C1[0], 0.45) : V.core;
          }
        }
      }

      // Digital spark bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i], a = t - p.t0;
        if (a > 0.55) { bursts.splice(i, 1); continue; }
        const sx = Math.round(p.x + p.vx * a), sy = Math.round(p.y + p.vy * a);
        if (sx >= 0 && sx < n && sy >= 0 && sy < n) d[sy * n + sx] = a < 0.16 ? WHITE : p.col;
      }
    };
  }

  add({
    name: 'Paper Boats', countTraits: ["Light","Fleet","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap the puddle to drop a new boat with a splash; hold and drag to push a wake and steer the boats.',
    recipe: 'Folded paper boats — classic sails, twin-sail schooners, steamers or flotillas — afloat in a rain puddle by a kerb, cobbles, park grass, winding stream or wooden boardwalk. Tap to drop another boat; drag to push a wake and herd them.',
    make(R, U, g) {
      const leg = legOf(g, 'Paper Boats', ['Rainspire Drift', 'Starlight Lanterns', 'Photon Wake']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeBoatsLeg(leg, g);
      const rf = rareOf(g, 'Paper Boats', 'Gold Leaf Pennant', 'Pond Duckling');
      T(g, 'Rare Find', rf.label);
      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const rfGold = ramp(['#9a6612', '#e4ac2c', '#ffe474', '#fff8d4']);
      const rfDuck = rf.tier === 2 ? { x: n * rf.R.range(0.28, 0.72), y: Math.round(n * rf.R.range(0.54, 0.74)), vx: (rf.R.bool() ? 1 : -1) * 2.4 * s, ph: rf.R.range(0, TAU) } : null;
      const lightK = g.home ? 'Dusk' : wpick(R, [['Dusk', 2], ['Golden Hour', 2], ['Day', 2], ['Autumn', 1.8], ['Night', 1.5]]);
      const edgeK = g.home ? 'Kerb' : wpick(R, [['Kerb', 2], ['Cobbles', 2], ['Grass', 2], ['Stream', 2], ['Boardwalk', 1.6]]);
      const paperK = g.home ? 'Coloured' : wpick(R, [['Newsprint', 1.6], ['Coloured', 2.4], ['Patterned', 1.8], ['Foil & Map', 1.2], ['Mixed', 2]]);
      const fleetK = g.home ? 'Classic' : wpick(R, [['Classic', 1.8], ['Twin-Sail', 2.2], ['Steamer', 2], ['Flotilla', 2.2]]);
      const weatherK = g.home ? 'Light Rain' : wpick(R, [
        ['Light Rain', 2.8], ['Heavy Rain', 2], ['After-Rain', 1.6], ['Petals', 1.2],
        ['Fireflies', (lightK === 'Dusk' || lightK === 'Night' || lightK === 'Autumn') ? 1.4 : 0.3],
      ]);
      T(g, 'Light', lightK); T(g, 'Setting', edgeK); T(g, 'Paper', paperK); T(g, 'Fleet', fleetK); T(g, 'Weather', weatherK);

      const C = BOATS_LIGHT[lightK], S = C.stone;
      const neonNight = !g.home && lightK === 'Night' && R.bool(0.4);
      const lampOn = C.mode === 'lamp';
      const heavy = weatherK === 'Heavy Rain';
      const raining = weatherK === 'Light Rain' || heavy;
      const COLS = ['Red', 'Yellow', 'Blue', 'Green', 'Pink'];
      const pk = (a, rf) => a[Math.floor(rf() * a.length) % a.length];
      const paper = (rf = R) => {
        const k = paperK === 'Mixed' ? pk(['Newsprint', 'Coloured', 'Patterned', 'Foil & Map'], rf) : paperK;
        if (k === 'Newsprint') return { ...PAPERS.Newsprint };
        if (k === 'Foil & Map') return rf() < 0.55 ? { ...PAPERS.Chart } : { ...PAPERS.Gold };
        const p = PAPERS[pk(COLS, rf)];
        return k === 'Patterned' ? { c: p.c, p: p.p, pat: pk(PATTERNS, rf) } : { ...p };
      };

      const ph1 = R.range(0, TAU), ph2 = R.range(0, TAU);
      const streamSlope = R.bool() ? 1 : -1;
      const E = new Int16Array(n), kf = Math.round(3 * s), E0 = Math.round(n * 0.27);
      for (let x = 0; x < n; x++) {
        if (edgeK === 'Kerb' || edgeK === 'Boardwalk') E[x] = E0;
        else if (edgeK === 'Stream') E[x] = Math.round(n * 0.22 + (x / n - 0.5) * streamSlope * n * 0.22 + Math.sin(x * 0.28 + ph1) * 1.8 * s);
        else E[x] = Math.round(n * 0.25 + (1.4 * Math.sin(x * 0.45 + ph1) + 0.9 * Math.sin(x * 0.17 + ph2)) * s);
      }
      let wTop = n; for (let x = 0; x < n; x++) wTop = Math.min(wTop, E[x]);
      const water = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (y < E[x]) continue;
        if (edgeK === 'Stream') {
          // Winding stream: near bank rises in opposite corner
          const nearB = Math.round(n * 0.92 + (x / n - 0.5) * streamSlope * n * 0.2 + Math.sin(x * 0.25 + ph2) * 1.5 * s);
          if (y < nearB) water[y * n + x] = 1;
        } else {
          const nx = (x + 0.5 - n * 0.5) / (n * 0.72), ny = (y + 0.5 - n * 0.48) / (n * 0.62);
          const rr = 1 + 0.05 * Math.sin(Math.atan2(ny, nx) * 5 + ph1);
          if (nx * nx + ny * ny < rr * rr) water[y * n + x] = 1;
        }
      }

      // Ground background
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, kTop = E0 - kf - 2;
      const cobRows = []; for (let y = 0, j = 0; y < n; j++) { const h = Math.round((3 + 0.5 * j) * s); cobRows.push({ y, h, sw: Math.round(h * 1.8) + 1, off: K.hash(j, 9, seed) * 20 }); y += h; }
      const ground = (x, y) => {
        if (edgeK === 'Kerb') {
          if (y < kTop) { const row = y < Math.round(kTop * 0.4) ? 0 : 1, sx = (x + row * 5 + 2) % Math.round(9 * s); return y === Math.round(kTop * 0.4) || sx === 0 ? S[0] : K.hash((x + row * 5 + 2) / Math.round(9 * s) | 0, row, seed) < 0.4 ? S[1] : S[2]; }
          if (y < kTop + 2) return y === kTop ? S[4] : S[3];
          if (y < E0) return (x % Math.round(10 * s)) === 3 ? S[0] : y === E0 - 1 ? S[1] : S[2];
          return K.hash(x, y, seed) < 0.1 ? S[1] : K.hash(x >> 1, y >> 1, seed + 3) < 0.5 ? C.tar[0] : C.tar[1];
        }
        if (edgeK === 'Boardwalk') {
          if (y < E0) {
            const pw = Math.max(4, Math.round(5 * s)), u = x % pw, col = (x / pw) | 0;
            if (u === 0 || y === E0 - 1) return C.wood[0];
            if (y === E0 - 2) return C.wood[1];
            if (u === 1) return C.wood[3];
            return K.hash(col, y >> 2, seed) < 0.3 ? C.wood[1] : C.wood[2];
          }
          return K.hash(x >> 1, y >> 1, seed) < 0.5 ? C.wood[0] : C.wood[1];
        }
        if (edgeK === 'Cobbles') {
          let rw = cobRows[0]; for (const c of cobRows) { if (c.y > y) break; rw = c; }
          const v = y - rw.y, xx = x + rw.off, u = xx % rw.sw;
          if (u === 0 || v === rw.h - 1 || (v === 0 && (u === 1 || u === rw.sw - 1))) return S[0];
          if (v === 0 || u === 1) return S[3];
          if (v === rw.h - 2 || u === rw.sw - 1) return S[1];
          return K.hash(xx / rw.sw | 0, rw.y, seed) < 0.35 ? mix(S[2], S[1], 0.5) : S[2];
        }
        const G = C.grass;
        if (edgeK === 'Stream' && Math.abs(y - E[x]) < 2.2 * s) return K.hash(x, y, seed) < 0.4 ? S[2] : S[1];
        if (K.hash(x, (y + (x & 1)) / 3 | 0, seed) < 0.3 && y % 3 !== 0) return G[3];
        return K.hash(x, y, seed + 1) < 0.2 ? G[1] : G[2];
      };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = ground(x, y);

      // Extra setting details
      if (edgeK === 'Grass' || edgeK === 'Stream') {
        for (let x = 0; x < n; x++) if (K.hash(x, 5, seed) < 0.42) {
          const L = 1 + (K.hash(x, 6, seed) < 0.4 ? 1 : 0);
          for (let j = 0; j < L; j++) { const yy = E[x] + j; if (yy >= 0 && yy < n) { const i = yy * n + x; bg[i] = j ? C.grass[1] : C.grass[3]; water[i] = 0; } }
        }
        for (let k = 0; k < 3; k++) {
          const x = R.int(2, n - 3), y = R.int(1, Math.max(2, E[x] - 3));
          put(g0, x, y, hx('#f4f2ec')); put(g0, x + 1, y, hx('#dcdce6')); put(g0, x, y - 1, hx('#e8e8f0')); put(g0, x + 1, y - 1, hx('#f2c230'));
        }
      } else if (edgeK === 'Cobbles') {
        // Iron storm-drain grate near one corner
        const gx = R.bool() ? Math.round(n * 0.14) : Math.round(n * 0.72), gy = Math.max(2, E[gx] - Math.round(4 * s));
        rect(g0, gx, gy, Math.round(6 * s), Math.round(3 * s), S[0]);
        for (let xx = gx + 1; xx < gx + Math.round(6 * s) - 1; xx += 2) rect(g0, xx, gy + 1, 1, Math.round(3 * s) - 2, C.ink);
      } else if (edgeK === 'Boardwalk') {
        // Mooring bollard post on boardwalk
        const bx = Math.round(n * (R.bool() ? 0.18 : 0.8));
        rect(g0, bx - 1, E0 - Math.round(5 * s), Math.round(3.5 * s), Math.round(4 * s), C.ink);
        rect(g0, bx, E0 - Math.round(4 * s), Math.round(2 * s), Math.round(3 * s), C.wood[3]);
      }

      // Scattered autumn leaves on bank if Autumn
      const leafCols = [hx('#d85a2a'), hx('#e89e2c'), hx('#b43424')];
      if (lightK === 'Autumn') {
        for (let k = 0; k < 7; k++) {
          const lx2 = R.int(1, n - 3), ly2 = R.int(1, Math.max(2, E[lx2] - 2));
          put(g0, lx2, ly2, R.pick(leafCols)); put(g0, lx2 + 1, ly2, shade(leafCols[0], 0.8));
        }
      }

      // Streetlamp / Sun / Neon reflection anchor
      const lampLeft = g.home ? false : R.bool();
      const lx = Math.round(n * (g.home ? 0.84 : lampLeft ? R.range(0.12, 0.22) : R.range(0.78, 0.88)));
      const pw = Math.max(2, Math.round(1.5 * s));
      const footY = (edgeK === 'Kerb' ? kTop : E[lx]) - Math.round(2 * s);
      if (lampOn) {
        const spillCol = neonNight ? hx('#f05898') : C.lamp[0];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x; if (water[i]) continue;
          const r = Math.hypot((x + 0.5 - lx) / (10 * s), (y + 0.5 - footY) / (6 * s));
          if (r < 1) bg[i] = mix(bg[i], spillCol, Math.ceil((1 - r) * 3) / 3 * (lightK === 'Night' ? 0.44 : 0.3));
        }
        rect(g0, lx, 0, pw, Math.max(2, footY + 1), C.ink);
        put(g0, lampLeft ? lx + pw - 1 : lx, Math.max(0, footY - 3), mix(C.ink, spillCol, 0.55));
        rect(g0, lx - 1, Math.max(0, footY - 1), pw + 2, 2, C.ink);
      }

      // Wet darker rim around water
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const i = y * n + x;
        if (!water[i] && (water[i - 1] || water[i + 1] || water[i - n] || water[i + n])) bg[i] = shade(bg[i], 0.72);
      }

      // Water reflection buffer
      const refl = new Uint32Array(n * n), gR = { n, d: refl }, gapM = new Uint8Array(n * n);
      K.bands(gR, wTop, n, C.water);
      const mb = edgeK === 'Kerb' ? kf + 1 : Math.round(2 * s);
      for (let x = 0; x < n; x++) for (let k = 0; k < mb; k++) {
        const y = E[x] + k, sy = E[x] - 1 - k;
        if (y < n && sy >= 0 && water[y * n + x]) refl[y * n + x] = mix(shade(bg[sy * n + x], 0.8), refl[y * n + x], 0.3);
      }
      let fx = lx, fy = wTop + Math.round(n * 0.25);
      if (lampOn) {
        const headY = wTop + Math.round(n * 0.3), top = wTop + mb, hw = Math.round(3 * s);
        const l1 = neonNight ? hx('#f2589c') : C.lamp[1], l2 = neonNight ? hx('#ff94c8') : C.lamp[2], l3 = neonNight ? hx('#ffe8f4') : C.lamp[3];
        K.glow(gR, lx + pw / 2, headY + 1, 13 * s, l1, 4, lightK === 'Night' ? 0.58 : 0.5);
        for (let y = headY + 3; y < n; y++) if (K.hash(y, 1, seed) < 0.72) {
          const ww = pw + (K.hash(y, 2, seed) < 0.5 ? 2 : 0), x0 = lx + (pw >> 1) - (ww >> 1) + (K.hash(y, 3, seed) < 0.3 ? 1 : 0);
          for (let x = x0; x < x0 + ww; x++) if (x >= 0 && x < n) refl[y * n + x] = mix(refl[y * n + x], l1, 0.75 - (y - headY) / n * 0.6);
        }
        if (neonNight) {
          // Second cool cyan shop-sign reflection shimmer across the puddle
          const nx2 = n - lx;
          K.glow(gR, nx2, headY + 4 * s, 9 * s, hx('#48d0f0'), 3, 0.42);
          for (let y = headY + 2 * s; y < n - 3; y += 2) {
            const ww = Math.round(3 * s + (K.hash(y, 9, seed) * 2));
            for (let x = nx2 - (ww >> 1); x < nx2 + (ww >> 1); x++) if (x >= 0 && x < n) refl[y * n + x] = mix(refl[y * n + x], hx('#7ae4ff'), 0.45);
          }
        }
        rect(gR, lx, top, pw, Math.max(0, headY - top - 1), mix(C.ink, C.water[2], 0.25));
        const lc = lx + (pw >> 1), gh = Math.round(3 * s);
        rect(gR, lc - 1, headY - 1, 3, 1, C.ink);
        for (let r = 0; r < gh; r++) {
          const hw2 = 1 + Math.round(r / gh * (hw - 1));
          rect(gR, lc - hw2 - 1, headY + r, 2 * hw2 + 3, 1, C.ink);
          rect(gR, lc - hw2, headY + r, 2 * hw2 + 1, 1, l2);
          rect(gR, lc - hw2 + 1, headY + r, 2 * hw2 - 1, 1, l3);
        }
        rect(gR, lc - hw - 2, headY + gh, 2 * hw + 5, 1, C.ink); rect(gR, lc - hw - 1, headY + gh + 1, 2 * hw + 3, 1, C.ink);
        fy = headY;
      } else if (C.mode === 'sun') {
        // Golden hour low sun reflection + shimmering warm path down water
        fx = Math.round(n * R.range(0.24, 0.76)); fy = wTop + Math.round(n * 0.22);
        K.glow(gR, fx, fy, 13 * s, C.lamp[1], 4, 0.55);
        K.ell(gR, fx, fy, 4.5 * s, 2.5 * s, (x, y) => { if (!water[y * n + x]) return 0; gapM[y * n + x] = 1; return C.lamp[3]; });
        for (let y = fy + 2; y < n; y++) if (K.hash(y, 5, seed) < 0.75) {
          const ww = Math.round((4.5 - (y - fy) / n * 2.5) * s + (K.hash(y, 6, seed) * 2));
          for (let x = fx - ww; x <= fx + ww; x++) if (x >= 0 && x < n) refl[y * n + x] = mix(refl[y * n + x], C.lamp[2], 0.65 - (y - fy) / n * 0.45);
        }
      } else {
        // Bright sky gap (Day or Autumn warm canopy break)
        fx = Math.round(n * R.range(0.28, 0.72)); fy = wTop + Math.round(n * 0.2);
        [[11, 4.5, 0], [7.5, 3, 1], [4, 1.6, 2]].forEach(([rx, ry, k]) => K.ell(gR, fx, fy, rx * s, ry * s, (x, y) => { if (!water[y * n + x]) return 0; gapM[y * n + x] = 1; return C.gap[k]; }));
      }

      // Drifting cloud mask
      const CW = 2 * n, cf = new Uint8Array(CW * n);
      for (let k = 0; k < 6; k++) {
        const cx = R.range(0, CW), cy = R.range(wTop + 3 * s, n), rx = R.range(5, 10) * s, ry = R.range(1.4, 2.4) * s;
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (nx * nx + ny * ny < 1 && y >= 0 && y < n) cf[y * CW + ((x % CW) + CW) % CW] = ny > 0.3 ? 1 : 2;
        }
      }

      // Boats setup
      const yMin = wTop + Math.round(7 * s), yMax = n - Math.round(3 * s), cache = new Map();
      const dims = (y, mini) => {
        const f = cl((y - yMin) / Math.max(1, yMax - yMin), 0, 1);
        const sc = mini ? 0.65 : 1;
        return { W: 2 * Math.round((6 + 3 * f) * s * sc) + 1, Hh: Math.max(2, Math.round((3 + f) * s * sc)), Sh: Math.max(3, Math.round((6 + 2.2 * f) * s * sc)) };
      };
      const sprite = (y, light, kind, mini) => {
        const D = dims(y, mini);
        const ki = kind === 'twin' ? 1 : kind === 'steamer' ? 2 : 0;
        const key = D.W * 1e5 + D.Hh * 1e3 + D.Sh * 16 + ki * 2 + (light > 0 ? 1 : 0);
        if (!cache.has(key)) cache.set(key, boatSpr(D.W, D.Hh, D.Sh, light, kind));
        return cache.get(key);
      };
      const onWater = (x, y, W) => {
        const h = W / 2;
        for (const xx of [x - h, x, x + h]) {
          const X0 = Math.round(xx);
          if (X0 < 0 || X0 >= n || y < 0 || y >= n || !water[y * n + X0] || !water[Math.min(n - 1, y + 1) * n + X0]) return false;
        }
        return true;
      };
      const clash = (x, y, W, mini, skip) => {
        const D0 = dims(y, mini), bh = D0.Sh + D0.Hh + 2;
        if (lampOn && Math.abs(x - fx) < W / 2 + 4 * s && fy > y - bh - 3 * s && fy < y + bh) return true;
        for (const b of boats) if (b !== skip && Math.abs(b.x - x) < (dims(b.y, b.mini).W + W) / 2 + 1) {
          const D = dims(Math.max(b.y, y), b.mini && mini);
          if (Math.abs(b.y - y) < D.Sh + D.Hh + 2.5 * s) return true;
        }
        return false;
      };
      // Fast 2-step spot search (keeps tap frames well under 0.4ms!)
      const spot = (x, y, mini = false) => {
        y = Math.round(cl(y, yMin, yMax)); x = Math.round(cl(x, 4, n - 5));
        const W0 = dims(y, mini).W;
        if (onWater(x, y, W0) && !clash(x, y, W0, mini)) return { x, y };
        let best = null, bd = 1e9;
        for (let yy = yMin; yy <= yMax; yy += 2) {
          const W = dims(yy, mini).W;
          for (let xx = 2; xx < n - 2; xx += 2) {
            const dd = Math.abs(xx - x) + 1.5 * Math.abs(yy - y);
            if (dd < bd && onWater(xx, yy, W) && !clash(xx, yy, W, mini)) { bd = dd; best = { x: xx, y: yy }; }
          }
        }
        return best;
      };

      const boats = [], maxB = n >= 50 ? 5 : 4;
      let nT = 0; const th = () => K.hash(nT++, 77, seed);
      const boatKindFor = (rf, idx) => fleetK === 'Twin-Sail' ? 'twin' : fleetK === 'Steamer' ? 'steamer' : fleetK === 'Flotilla' ? (idx === 0 ? 'classic' : 'classic') : 'classic';
      const launch = (x, y, p, born, from, rf = R, kind = 'classic', mini = false) => {
        const q = spot(x, y, mini); if (!q) return null;
        const driftDir = edgeK === 'Stream' ? streamSlope : (rf() < 0.5 ? -1 : 1);
        const b = { x: q.x, y: q.y, vx: (0.18 + rf() * 0.28) * s * driftDir, ph: rf() * TAU, paper: p, born, from: from ? Math.min(10 * s, q.y) : 0, kind, mini, pushX: 0 };
        boats.push(b); return b;
      };

      if (g.home) {
        [['Red', 0.38, 1], ['Newsprint', 0.18, 0], ['Yellow', 0.52, 0]].forEach(([k, ax, ay]) => launch(n * ax, yMin + (yMax - yMin) * ay, { ...PAPERS[k] }, -9, false, R, 'classic', false));
      } else if (fleetK === 'Flotilla') {
        const mir = R.bool();
        launch(n * (mir ? 0.62 : 0.38), yMin + (yMax - yMin) * 0.92, paper(), -9, false, R, 'classic', false);
        [[0.2, 0.12], [0.55, 0.22], [0.8, 0.52]].forEach(([ax, ay]) => launch(n * (mir ? 1 - ax : ax), yMin + (yMax - yMin) * ay, paper(), -9, false, R, 'classic', true));
      } else {
        const mir = R.bool(), lay = R.bool(0.5) ? [[0.26, 0.08], [0.64, 0.96]] : [[0.2, 0.02], [0.74, 0.32], [0.44, 0.96]];
        lay.forEach(([ax, ay], idx) => launch(n * (mir ? 1 - ax : ax) + R.range(-2, 2) * s, yMin + (yMax - yMin) * ay, paper(), -9, false, R, boatKindFor(R, idx), false));
      }

      // Floating leaves (Autumn) or petals (Petals) or fireflies (Fireflies)
      const floaters = [];
      if (lightK === 'Autumn' || weatherK === 'Petals') {
        const cnt = weatherK === 'Petals' ? 9 : 5;
        for (let k = 0; k < cnt; k++) floaters.push({ x: R.range(2, n - 2), y: R.range(wTop + 2, n - 2), sp: R.range(0.5, 1.3) * s, ph: R.range(0, TAU), col: weatherK === 'Petals' ? R.pick([hx('#f8b8d0'), hx('#fde0ec')]) : R.pick(leafCols) });
      }
      const fireflies = weatherK === 'Fireflies' ? Array.from({ length: 7 }, () => ({ x: R.range(3, n - 3), y: R.range(2, n - 4), ph: R.range(0, TAU), sp: R.range(1.2, 2.2) })) : [];

      const rate = heavy ? 12 : raining ? 5 : 1.5, life = 1.1, extra = [], drops = [], ink = C.ink;
      const rings = [];
      const ring = r => {
        const rad = 0.6 + r.a * r.R * s, k = 1 - r.a, m = Math.max(8, Math.round(rad * 6));
        for (let q = 0; q < m; q++) {
          const an = q / m * TAU, x = Math.round(r.x + Math.cos(an) * rad), y = Math.round(r.y + Math.sin(an) * rad * 0.4);
          if (x >= 0 && x < n && y >= 0 && y < n && water[y * n + x]) { const i = y * n + x; d[i] = mix(d[i], C.ring, (Math.sin(an) < 0 ? 0.95 : 0.6) * k); }
        }
      };

      let wakeTick = 0;
      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (boats.length >= maxB) boats.splice(boats.indexOf(boats.reduce((a, b) => (b.born < a.born ? b : a))), 1);
          const nk = fleetK === 'Flotilla' ? 'classic' : boatKindFor(th, 0);
          let b = launch(tx, ty, paper(th), t, true, th, nk, false);
          if (!b && boats.length) { boats.splice(boats.indexOf(boats.reduce((a, c) => (c.born < a.born ? c : a))), 1); b = launch(tx, ty, paper(th), t, true, th, nk, false); }
          const sx = b ? b.x : cl(tx, 2, n - 3), sy = b ? b.y + 1 : cl(ty, wTop + 2, n - 3);
          extra.push({ x: sx, y: sy, t0: t + (b ? 0.32 : 0), R: 11 });
          for (let q = 0; q < 6; q++) drops.push({ x: sx, y: sy, vx: (th() - 0.5) * 14, vy: -8 - th() * 8, t0: t });
        }
        // Hold & drag: stir shimmering wake + herd nearby boats!
        if (inp.down && inp.inside) {
          const px = inp.x * n, py = inp.y * n;
          if ((wakeTick++ & 1) === 0 && py >= wTop) {
            extra.push({ x: px, y: py, t0: t, R: 6.5 });
            if (extra.length > 14) extra.shift();
          }
          for (const b of boats) {
            const dx = b.x - px, dy = (b.y - py) * 1.4, dd = Math.hypot(dx, dy);
            if (dd < 14 * s) {
              const str = (1 - dd / (14 * s)) * 12 * s;
              b.pushX += (dx >= 0 ? 1 : -1) * str * dt;
            }
          }
        }

        d.set(bg);
        const coff = t * (edgeK === 'Stream' ? 1.5 : 0.6) * s, t4 = (t * 4) | 0, t3 = (t * 3) | 0;
        for (let y = wTop; y < n; y++) {
          const wob = ((y * 7 + t4) % 9 === 0) ? 1 : ((y * 3 + t3) % 11 === 0) ? -1 : 0;
          for (let x = 0; x < n; x++) {
            const i = y * n + x; if (!water[i]) continue;
            let sx = x + wob; if (sx < 0 || sx >= n || !water[y * n + sx]) sx = x;
            let c = refl[y * n + sx];
            const cv = cf[y * CW + (((x + coff) | 0) % CW)];
            if (cv && !gapM[i]) c = mix(c, C.cloud[cv - 1], lightK === 'Day' ? 0.5 : 0.35);
            d[i] = c;
          }
        }

        // Raindrop rings + boat rings + tap/drag wake rings
        rings.length = 0;
        const i0 = Math.floor((t - life) * rate), i1 = Math.floor(t * rate);
        for (let i = i0; i <= i1; i++) {
          const t0 = (i + K.hash(i, 3, seed)) / rate, a = (t - t0) / life; if (a < 0 || a > 1) continue;
          const x = Math.floor(K.hash(i, 1, seed) * n), y = Math.floor(wTop + K.hash(i, 2, seed) * (n - wTop));
          if (water[y * n + x]) rings.push({ x, y, a, R: 4.5, big: 0 }); else if (a < 0.1 && raining) put(g, x, y, C.rain);
        }
        for (const b of boats) { const P2 = 2.4, a = ((t + b.ph) % P2) / 1.6; if (a < 1 && t - b.born > 0.4) rings.push({ x: b.x, y: b.y + 1, a, R: dims(b.y, b.mini).W * 0.45, big: 0, own: 1 }); }
        for (const e of extra) { const a = (t - e.t0) / (life * 1.4); if (a >= 0 && a < 1) rings.push({ x: e.x, y: e.y, a, R: e.R || 10, big: 1 }); }
        while (extra.length && t - extra[0].t0 > life * 1.4) extra.shift();
        for (const r of rings) { ring(r); if (r.a < 0.1 && !r.own) put(g, r.x, r.y - 1, C.ring); }

        // Floating leaves or blossom petals on water
        for (const fl of floaters) {
          const fx2 = Math.round(((fl.x + t * fl.sp) % n + n) % n), fy2 = Math.round(fl.y + Math.sin(t * 1.5 + fl.ph) * 0.7);
          if (fy2 >= 0 && fy2 < n && water[fy2 * n + fx2]) {
            put(g, fx2, fy2, fl.col);
            if (lightK === 'Autumn') put(g, fx2 + 1, fy2, shade(fl.col, 0.75));
          }
        }

        // Boats
        boats.sort((a, b) => a.y - b.y);
        for (const b of boats) {
          const drop = cl((t - b.born) / 0.35, 0, 1), fyB = b.y - b.from * (1 - drop * drop);
          if (drop >= 1) {
            const nx = b.x + (b.vx + b.pushX) * dt, W = dims(b.y, b.mini).W;
            b.pushX *= 0.88;
            if (onWater(Math.round(nx), b.y, W) && !clash(Math.round(nx), b.y, W, b.mini, b)) b.x = nx;
            else { b.vx = -b.vx; b.pushX = 0; }
          }
          let kick = b.pushX * 0.08;
          for (const r of rings) { if (r.own) continue; const dd = Math.hypot(r.x - b.x, (r.y - b.y) * 2); if (dd < 9 * s) kick += (1 - r.a) * (1 - dd / (9 * s)) * Math.sin(r.a * 14) * (r.big ? 0.55 : 0.25); }
          const ang = 0.09 * Math.sin(t * 1.4 + b.ph) + cl(kick, -0.25, 0.25), bob = Math.round(Math.sin(t * 2.1 + b.ph) * 0.6);
          const light = lampOn ? (lx < b.x ? -1 : 1) : (fx < b.x ? -1 : 1);
          const spr = sprite(b.y, light, b.kind, b.mini), w = spr.w, h = spr.h;
          const tk = Math.abs(ang) < 0.06 ? 0 : Math.sign(ang), tilt = q => (q < w * 0.3 ? -tk : q >= w * 0.7 ? tk : 0);
          const x0 = Math.round(b.x) - spr.cx, wl = Math.round(fyB) + bob, P0 = b.paper, pc = P0.c;
          const col = (ch, q, r) => {
            if (ch === 9) return ink;
            if (ch === 6) return P0.p;
            let base = ch === 1 ? pc[3] : ch === 2 ? pc[1] : ch === 3 ? pc[2] : ch === 4 ? mix(pc[0], pc[1], 0.4) : pc[3];
            const on = P0.pat === 'print' ? (r & 1) && K.hash(q >> 1, r, seed + 5) < 0.7
              : P0.pat === 'dots' ? ((q + r * 2) % 4 === 0)
              : P0.pat === 'checks' ? (((q >> 1) + (r >> 1)) & 1)
              : P0.pat === 'waves' ? ((q + (r % 3 === 1 ? 1 : 0)) % 3 === 0 && r % 3 !== 2)
              : P0.pat === 'cranes' ? K.hash(q, r, 11) < 0.18
              : P0.pat === 'map' ? (q === (w >> 1) || r === (h >> 1) || ((q + r) % 5 === 0))
              : P0.pat === 'foil' ? ((q + r + ((t * 3) | 0)) % 6 === 0) : false;
            if (on) base = mix(base, P0.p, P0.pat === 'print' ? 0.45 : P0.pat === 'foil' ? 0.65 : 0.78);
            return base;
          };
          if (drop >= 1) for (let r = 0; r < h - 1; r++) for (let q = 0; q < w; q++) {
            const ch = spr.c[r * w + q]; if (!ch) continue;
            const yy = wl + (h - 1 - r) - tilt(q), xx = x0 + q + (((yy + t4) % 4 === 0) ? 1 : 0);
            if (xx < 0 || xx >= n || yy < 0 || yy >= n || !water[yy * n + xx]) continue;
            const i = yy * n + xx, fade = 0.75 - (h - 1 - r) / h * 0.35;
            d[i] = mix(d[i], ch === 9 ? ink : shade(col(ch, q, r), 0.7), fade);
          }
          for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) { const ch = spr.c[r * w + q]; if (ch) put(g, x0 + q, wl - (h - 1 - r) + tilt(q), col(ch, q, r)); }
          // Rare Find Tier 1: fluttering Gold Leaf Pennant on every sail + golden water glints
          if (rf.tier === 1) {
            const px0 = Math.round(b.x), py0 = wl - h + 1;
            const pdir = b.vx >= 0 ? -1 : 1;
            const fw = ((t * 6 + b.ph) | 0) & 1;
            put(g, px0, py0 - 1, rfGold[0]);
            put(g, px0 + pdir, py0 - 1, rfGold[2]);
            put(g, px0 + pdir * 2, py0 - 1 + fw, rfGold[3]);
            put(g, px0 + pdir * 3, py0 - 1 + (fw ? 0 : 1), rfGold[1]);
            if (drop >= 1 && (((t * 4 + b.ph * 2) | 0) & 1) === 0) {
              const gx = px0 - pdir * 3, gy = wl + 1;
              if (gx >= 0 && gx < n && gy >= 0 && gy < n && water[gy * n + gx]) put(g, gx, gy, rfGold[3]);
            }
          }
          // Tiny funnel puff for steamer boats
          if (b.kind === 'steamer' && drop >= 1) {
            const pf = (t * 2 + b.ph) % 1;
            const py = wl - h - Math.round(pf * 3 * s), px2 = Math.round(b.x + pf * 2 * s);
            if (py >= 0 && px2 >= 0 && px2 < n) d[py * n + px2] = mix(d[py * n + px2], C.ring, (1 - pf) * 0.65);
          }
        }

        // Rare Find Tier 2: Secret Pond Duckling paddling across the puddle
        if (rfDuck) {
          rfDuck.x += rfDuck.vx * dt;
          const dMin = Math.round(5 * s), dMax = n - Math.round(6 * s);
          if (rfDuck.x < dMin) { rfDuck.x = dMin; rfDuck.vx = Math.abs(rfDuck.vx); }
          if (rfDuck.x > dMax) { rfDuck.x = dMax; rfDuck.vx = -Math.abs(rfDuck.vx); }
          let dy = cl(rfDuck.y, wTop + Math.round(5 * s), n - Math.round(4 * s));
          const dx = Math.round(rfDuck.x), f = rfDuck.vx >= 0 ? 1 : -1;
          const bob = Math.sin(t * 3.2 + rfDuck.ph) > 0.3 ? -1 : 0;
          const dip = ((t * 0.7 + rfDuck.ph) % 5) < 0.6 ? 1 : 0;
          const yw = dy + bob;
          // Trailing V-ripple behind duckling
          const r1x = dx - f * 4, r2x = dx - f * 6;
          if (yw + 1 < n && r1x >= 0 && r1x < n && water[(yw + 1) * n + r1x]) d[(yw + 1) * n + r1x] = mix(d[(yw + 1) * n + r1x], C.ring, 0.75);
          if (yw + 1 < n && r2x >= 0 && r2x < n && water[(yw + 1) * n + r2x]) d[(yw + 1) * n + r2x] = mix(d[(yw + 1) * n + r2x], C.ring, 0.45);
          // Body + wing + head + orange bill + ink eye
          const dY = hx('#f8d63e'), dS = hx('#d69a18'), dH = hx('#fff092'), dB = hx('#ee6820');
          for (let q = -2; q <= 2; q++) put(g, dx + q, yw, q === -2 * f ? dS : dY);
          for (let q = -2; q <= 1; q++) put(g, dx + q * f, yw - 1, q === 0 ? dH : dY);
          put(g, dx - 3 * f, yw - 1, dY); // tail flick
          put(g, dx + 2 * f, yw - 2 + dip, dY); put(g, dx + 1 * f, yw - 2 + dip, dH);
          put(g, dx + 2 * f, yw - 3 + dip, dH); put(g, dx + 1 * f, yw - 3 + dip, dY);
          put(g, dx + 2 * f, yw - 2 + dip, ink); // bright dark eye
          put(g, dx + 3 * f, yw - 2 + dip, dB); put(g, dx + 4 * f, yw - 2 + dip, dB); // orange bill
          // Soft water reflection beneath duckling
          if (yw + 1 < n) for (let q = -2; q <= 2; q++) {
            const xx = dx + q;
            if (xx >= 0 && xx < n && water[(yw + 1) * n + xx]) d[(yw + 1) * n + xx] = mix(d[(yw + 1) * n + xx], dS, 0.45);
          }
        }

        // Splash droplets from taps
        for (let i = drops.length - 1; i >= 0; i--) {
          const p = drops[i], age = t - p.t0;
          if (age > 0.45) { drops.splice(i, 1); continue; }
          put(g, Math.round(p.x + p.vx * age), Math.round(p.y + p.vy * age + 28 * age * age), C.ring);
        }

        // Fireflies winking gently above puddle
        for (const ff of fireflies) {
          const glow = 0.5 + 0.5 * Math.sin(t * 3.5 + ff.ph);
          if (glow < 0.3) continue;
          const x = Math.round(ff.x + Math.sin(t * ff.sp + ff.ph) * 2.5 * s);
          const y = Math.round(ff.y + Math.cos(t * ff.sp * 0.8 + ff.ph) * 1.8 * s);
          if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = addPk(d[y * n + x], hx('#ffe878'), glow * 0.9);
        }

        // Falling rain streaks
        if (raining) {
          const streaks = Math.round((heavy ? 24 : 9) * s);
          for (let k = 0; k < streaks; k++) {
            const sp = (1.1 + K.hash(k, 4, seed) * 0.6) * n, x = Math.floor((K.hash(k, 5, seed) * n + t * sp * 0.15) % n), y = Math.floor((K.hash(k, 6, seed) * n + t * sp) % n);
            const near = lampOn && Math.abs(x - lx) < 6 * s, rc = near ? (neonNight ? hx('#ffa8d8') : C.lamp[2]) : C.rain;
            for (let q = 0; q < 2; q++) { const yy = y - q; if (yy >= 0) { const i = yy * n + x; d[i] = mix(d[i], rc, 0.5 - q * 0.2); } }
          }
        }
      };
    },
  });

  // ================================================================ Laundry Day
  const WASH = {
    Brights: { cols: ['#e0483a', '#f2c230', '#3a7ad0', '#f4f2ec', '#2e9c6a'], pat: '#f4f2ec' },
    Pastels: { cols: ['#f0a0b8', '#a0dcc4', '#f4dc84', '#a4c4ee', '#f4f2ec'], pat: '#f4f2ec' },
    Whites: { cols: ['#f4f2ec', '#f4f2ec', '#e4ecf6', '#f4ead4'], pat: '#4a78c0' },
    Nautical: { cols: ['#f4f2ec', '#2a4a8a', '#d8483a', '#f4f2ec'], pat: '#2a4a8a' },
    'Quilt & Plaid': { cols: ['#c84c34', '#e4a63a', '#3a5a8c', '#487a58', '#f0e4cc'], pat: '#f4e8d0' },
    Bunting: { cols: ['#e44c3c', '#f6c838', '#3e84d8', '#ec7aa4', '#f4f2ec'], pat: '#f4f2ec' },
  };
  const KINDS = {
    sheet: { w: [11, 14], h: [15, 18], m: () => true },
    towel: { w: [6, 7], h: [10, 12], m: () => true },
    shirt: { w: [8, 10], h: [9, 10], m: (q, r, w, h) => { const c = w / 2, b = Math.abs(q + 0.5 - c); if (r === 0 && b < 1) return false; return b < w * 0.3 || r < h * 0.45 - (b - w * 0.3) * 0.6; } },
    dress: { w: [8, 9], h: [12, 14], m: (q, r, w, h) => { const c = w / 2, b = Math.abs(q + 0.5 - c), f = r / Math.max(1, h - 1); if (r === 0 && b < 1) return false; const hw = f < 0.35 ? w * 0.25 : w * (0.25 + (f - 0.35) * 0.36); return b <= hw; } },
    trousers: { w: [8, 8], h: [12, 14], m: (q, r, w, h) => r < h * 0.34 || Math.abs(q + 0.5 - w / 2) > 1 + (r > h * 0.7 ? 0.5 : 0) },
    socks: { w: [5, 5], h: [5, 6], m: (q, r, w, h) => (q < 2 || (q > 2 && q < 5)) && (r < h - 1 || q === 1 || q === 4) || (r === h - 1 && q === 2) },
    pennant: { w: [6, 7], h: [7, 8], m: (q, r, w, h) => Math.abs(q + 0.5 - w / 2) <= (w * 0.5) * (1 - r / h) },
  };
  const LD_LIGHT = {
    'Summer Noon': {
      sky: ramp(['#3a84d4', '#58a0e4', '#80bcf0', '#acd6f6']), cloud: ramp(['#a8c4e4', '#d8e6f4', '#f8fbff']),
      hedge: ramp(['#164032', '#2a6230', '#4e8236']), lawn: ramp(['#3a8040', '#4e9a3c', '#7ab044']),
      sea: ramp(['#1e5c9c', '#2a78b6', '#4896cc']), sand: ramp(['#b08c6c', '#d2ae76', '#e8cc94']),
      hill: ramp(['#427848', '#5c9648', '#86b856']), wood: ramp(['#4a301e', '#7a5232', '#a8784a']), ink: hx('#1c2236'), tint: null,
    },
    'Golden Hour': {
      sky: ramp(['#525c9c', '#a86e8a', '#e89668', '#fcd088']), cloud: ramp(['#b47682', '#f2b88c', '#fff0cc']),
      hedge: ramp(['#263428', '#425228', '#6c7432']), lawn: ramp(['#4c6228', '#6c802e', '#9ca23e']),
      sea: ramp(['#34426e', '#5a5a82', '#c88874']), sand: ramp(['#966648', '#c88e5a', '#f0be7a']),
      hill: ramp(['#4c4c3a', '#7a6e40', '#b4944c']), wood: ramp(['#44261a', '#764428', '#b07240']), ink: hx('#241824'), tint: hx('#ffc878'),
    },
    'Morning Mist': {
      sky: ramp(['#6c98c8', '#96bce0', '#c2d8ec', '#e8dfd8']), cloud: ramp(['#b8c8dc', '#dde6f0', '#f8fafc']),
      hedge: ramp(['#345654', '#4c7466', '#70947c']), lawn: ramp(['#588464', '#729e6c', '#98ba82']),
      sea: ramp(['#4a7698', '#6a96b4', '#98bcd2']), sand: ramp(['#a89888', '#cabca8', '#e4dac8']),
      hill: ramp(['#648488', '#82a09a', '#a6beae']), wood: ramp(['#524034', '#7e6652', '#a88e76']), ink: hx('#242c3c'), tint: hx('#dce8f4'),
    },
    'Breezy Dusk': {
      sky: ramp(['#222c5e', '#444482', '#8a5886', '#dc8472']), cloud: ramp(['#4e4276', '#9a6884', '#e8a284']),
      hedge: ramp(['#14242c', '#20383a', '#32524a']), lawn: ramp(['#1e3a34', '#2c503c', '#426a48']),
      sea: ramp(['#1a2852', '#2c4070', '#645c84']), sand: ramp(['#5a4a56', '#826a6c', '#b08c7e']),
      hill: ramp(['#28304c', '#3c425e', '#5a5a74']), wood: ramp(['#2a1c24', '#4c3238', '#744e50']), ink: hx('#121428'), tint: hx('#b888c8'),
    },
  };

  // Legendary renderer for Laundry Day (Night Carnival / Voltaic Copper / Storm Squall)
  function makeLaundryLeg(leg, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, Lr = K.layer(n), seed = LR.int(1, 9999);
    const pL = Math.round(n * 0.06), pR = Math.round(n * 0.94);
    const mid = (pL + pR) / 2, half = (pR - pL) / 2;

    if (leg.id === 0) {
      // ---- Legendary 1: Night Carnival ----
      const lgtK = wpick(LR, [['Warm Edison', 1], ['Festival Multi', 1], ['Moon Pearl', 1]]);
      const bkdK = wpick(LR, [['Rooftops', 1], ['Harbor Pier', 1], ['Starry Garden', 1]]);
      const hngK = wpick(LR, [['Lantern & Linen', 1], ['Paper Lanterns', 1], ['Pennant Gala', 1]]);
      T(g, 'Lights', lgtK); T(g, 'Backdrop', bkdK); T(g, 'Hanging', hngK);

      const BULBS = {
        'Warm Edison': [hx('#ffbc4a'), hx('#ffe288'), hx('#ff9438')],
        'Festival Multi': [hx('#ff6278'), hx('#ffd44a'), hx('#54d8f0'), hx('#ffa24a')],
        'Moon Pearl': [hx('#b4e6ff'), hx('#eef8ff'), hx('#ffdca0')],
      };
      const bCols = BULBS[lgtK], ink = hx('#0c0e22');
      const sky = ramp(['#070a1e', '#0e1434', '#18204c', '#26285c']);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, hor = Math.round(n * 0.68);
      K.bands(g0, 0, hor, sky);
      // Crescent moon
      const mx = Math.round(n * LR.range(0.18, 0.82)), my = Math.round(n * 0.14);
      for (let y = my - 4; y <= my + 4; y++) for (let x = mx - 4; x <= mx + 4; x++) {
        if (Math.hypot(x - mx, y - my) < 3.4 * s && Math.hypot(x - (mx + 1.6 * s), y - (my - 0.8 * s)) > 2.8 * s) put(g0, x, y, hx('#fff4d0'));
      }
      // Backdrop
      if (bkdK === 'Rooftops') {
        for (let x = 0; x < n;) {
          const bw = Math.round(LR.range(5, 9) * s), bh = Math.round(LR.range(6, 13) * s), top = n - bh;
          rect(g0, x, top, bw, bh, hx('#141832'));
          rect(g0, x, top, bw, 1, hx('#242a4e'));
          for (let wy = top + 2; wy < n - 2; wy += 3) for (let wx = x + 1; wx < x + bw - 1; wx += 2) {
            if (LR.bool(0.45)) put(g0, wx, wy, LR.pick(bCols));
          }
          x += bw;
        }
      } else if (bkdK === 'Harbor Pier') {
        K.bands(g0, hor, n, ramp(['#0c1430', '#121e42', '#0a1026']));
        rect(g0, 0, hor, n, 1, hx('#2a3c6c'));
      } else {
        // Starry Garden: dark cypress silhouettes + dark lawn
        rect(g0, 0, hor, n, n - hor, hx('#101e26'));
        for (let k = 0; k < 5; k++) {
          const cx = Math.round(n * (0.1 + k * 0.2)), ch = Math.round(LR.range(8, 14) * s);
          for (let r = 0; r < ch; r++) {
            const hw = Math.max(1, Math.round(Math.sin(r / ch * Math.PI) * 2.5 * s));
            rect(g0, cx - hw, hor - ch + r, hw * 2, 1, hx('#0e1a24'));
          }
        }
      }
      // Posts
      const lineY = Math.round(n * 0.26);
      for (const px of [pL, pR]) { rect(g0, px - 1, lineY - 2, 3, n, ink); rect(g0, px, lineY - 1, 1, n, hx('#42344e')); }

      const stars = Array.from({ length: 18 }, () => ({ x: LR.int(2, n - 3), y: LR.int(1, hor - 4), ph: LR.range(0, TAU) }));
      const items = [];
      let x = pL + Math.round(3 * s);
      while (x < pR - 6 * s) {
        const isLantern = hngK === 'Paper Lanterns' || (hngK === 'Lantern & Linen' && items.length % 2 === 0);
        const kind = isLantern ? 'lantern' : hngK === 'Pennant Gala' ? 'pennant' : LR.pick(['shirt', 'sheet', 'dress']);
        const w = isLantern ? Math.round(LR.range(5, 7) * s) : kind === 'pennant' ? Math.round(6 * s) : Math.round(LR.range(7, 10) * s);
        const h = isLantern ? Math.round(LR.range(6, 9) * s) : kind === 'pennant' ? Math.round(8 * s) : Math.round(LR.range(9, 13) * s);
        if (x + w > pR - 2 * s) break;
        const col = LR.pick(bCols);
        items.push({ kind, x, w, h, col, T: K.tones(col), ph: LR.range(0, TAU), l: 0, lv: 0 });
        x += w + Math.round(LR.range(2, 4) * s);
      }
      const sparks = []; let spC = 0, blow = 0, lastX = -1;
      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          for (const it of items) { const dd = Math.abs(it.x + it.w / 2 - tx); if (dd < 12 * s) it.lv += (it.x + it.w / 2 >= tx ? 1 : -1) * 4.5; }
          for (let q = 0; q < 8; q++) sparks.push({ x: tx, y: ty, vx: (K.hash(spC + q, 1, seed) - 0.5) * 16, vy: -8 - K.hash(spC + q, 2, seed) * 10, col: bCols[q % bCols.length], t0: t });
          spC += 8;
        }
        if (inp.inside) {
          if (lastX >= 0) blow = blow * 0.8 + cl((inp.x - lastX) * n / Math.max(dt, 0.01) * 0.08, -2.5, 2.5) * 0.6;
          if (inp.down) { blow += (inp.x > 0.5 ? 0.5 : -0.5); sparks.push({ x: inp.x * n, y: inp.y * n, vx: blow * 6, vy: -4, col: bCols[(spC++) % bCols.length], t0: t }); }
          lastX = inp.x;
        } else { lastX = -1; blow *= 0.88; }
        d.set(bg);
        for (const st of stars) if (Math.sin(t * 3 + st.ph) > 0) put(g, st.x, st.y, hx('#dce8ff'));
        const sag = 3.5 * s, bounce = Math.sin(t * 2.6) * 0.7;
        const ly = xx => lineY + (sag + bounce) * (1 - ((xx - mid) / half) ** 2);
        // String wire + glowing bulbs + harbor reflections
        for (let xx = pL; xx <= pR; xx++) put(g, xx, Math.round(ly(xx)), hx('#2c3052'));
        for (let b = 0; b < 7; b++) {
          const bx = Math.round(pL + (b + 0.5) / 7 * (pR - pL)), by = Math.round(ly(bx)) + 1;
          const bc = bCols[b % bCols.length], pulse = 0.8 + 0.2 * Math.sin(t * 5 + b);
          for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
            const r = Math.hypot(dx, dy);
            if (r < 3.2 && bx + dx >= 0 && bx + dx < n && by + dy >= 0 && by + dy < n) d[(by + dy) * n + bx + dx] = addPk(d[(by + dy) * n + bx + dx], bc, (1 - r / 3.2) * 0.45 * pulse);
          }
          put(g, bx, by, WHITE);
          if (bkdK === 'Harbor Pier') {
            for (let y = hor + 2; y < n - 1; y += 2) {
              const rx = bx + (((y + (t * 4 | 0)) & 3) === 0 ? 1 : 0);
              if (rx >= 0 && rx < n) d[y * n + rx] = addPk(d[y * n + rx], bc, (1 - (y - hor) / (n - hor)) * 0.6);
            }
          }
        }
        // Hanging lanterns & glowing garments
        for (const it of items) {
          const ic = it.x + it.w / 2, near = inp.inside ? Math.exp(-Math.abs(ic - inp.x * n) / (0.25 * n)) : 0;
          const target = cl(0.35 * Math.sin(t * 0.9 + it.ph) + blow * near, -1, 1);
          it.lv += (target - it.l) * dt * 10; it.lv *= 0.86; it.l += it.lv * dt * 6;
          if (it.kind === 'lantern') {
            const lx = Math.round(ic + it.l * 3 * s), ly0 = Math.round(ly(ic)) + 2;
            const rx = it.w / 2, ry = it.h / 2, cy = ly0 + ry;
            // Warm glow halo
            for (let dy = -Math.ceil(ry + 3); dy <= Math.ceil(ry + 3); dy++) for (let dx = -Math.ceil(rx + 3); dx <= Math.ceil(rx + 3); dx++) {
              const xx = lx + dx, yy = Math.round(cy + dy);
              if (xx < 0 || xx >= n || yy < 0 || yy >= n) continue;
              const rr = Math.hypot(dx / (rx + 3), dy / (ry + 3));
              if (rr < 1) d[yy * n + xx] = addPk(d[yy * n + xx], it.col, (1 - rr) * 0.4);
            }
            for (let r = 0; r < it.h; r++) for (let q = 0; q < it.w; q++) {
              const nx = (q + 0.5 - rx) / rx, ny = (r + 0.5 - ry) / ry, q2 = nx * nx + ny * ny;
              if (q2 > 1) continue;
              const xx = Math.round(lx - rx + q), yy = ly0 + r;
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) {
                Lr.d[yy * n + xx] = (r === 0 || r === it.h - 1) ? ink : q2 < 0.3 ? WHITE : (r & 1) ? it.T[3] : it.T[2];
              }
            }
            K.commit(g, Lr, ink);
            // Tiny lantern tassel dangling underneath
            put(g, lx, ly0 + it.h + 1, it.col); put(g, lx, ly0 + it.h + 2, it.T[1]);
          } else {
            const Kd = KINDS[it.kind];
            for (let q = 0; q < it.w; q++) {
              const top = Math.round(ly(it.x + q)) + 1;
              for (let r = 0; r < it.h; r++) {
                if (!Kd.m(q, r, it.w, it.h)) continue;
                const f = r / Math.max(1, it.h - 1), xx = Math.round(it.x + q + it.l * f * 3.5 * s + Math.sin(t * 3 - r * 0.3 + it.ph) * f * 0.6), yy = top + r;
                if (xx >= 0 && xx < n && yy >= 0 && yy < n) {
                  const fold = Math.sin(q * 0.85 - t * 2.5 + it.ph);
                  Lr.d[yy * n + xx] = r < 2 ? it.T[4] : fold > 0.35 ? it.T[3] : fold > -0.35 ? it.T[2] : it.T[1];
                }
              }
            }
            K.commit(g, Lr, ink);
          }
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i], a = t - p.t0;
          if (a > 0.75) { sparks.splice(i, 1); continue; }
          put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a + 10 * a * a), a < 0.3 ? WHITE : p.col);
        }
      };
    }

    if (leg.id === 1) {
      // ---- Legendary 2: Voltaic Copper (Metal: Hammered Copper & Plasma) ----
      const finK = wpick(LR, [['Burnished Copper', 1], ['Molten Bronze', 1], ['Arc Patina', 1]]);
      const chmK = wpick(LR, [['Hammered Vault', 1], ['Coil Bay', 1], ['Forge Skyline', 1]]);
      const arcK = wpick(LR, [['Jacob Ladder', 1], ['Corona Drift', 1], ['Overcharge', 1]]);
      T(g, 'Finish', finK); T(g, 'Chamber', chmK); T(g, 'Arc', arcK);

      const FINS = {
        'Burnished Copper': {
          cu: ramp(['#2c110c', '#6a2816', '#b84f24', '#ee8e4a', '#ffd296', '#fff2da']),
          pl: ramp(['#0c6896', '#26dcff', '#a2fbff', '#f0ffff']),
          bg: ramp(['#120a0e', '#1e1116', '#2e1a1e', '#442626']),
          ink: hx('#10070a'),
        },
        'Molten Bronze': {
          cu: ramp(['#24100a', '#582812', '#9e4e1e', '#e08632', '#ffc86a', '#fff2c2']),
          pl: ramp(['#1078a8', '#3cecff', '#b4fcff', '#f4ffff']),
          bg: ramp(['#100a0c', '#1c1214', '#2c1c1a', '#422820']),
          ink: hx('#0e0708'),
        },
        'Arc Patina': {
          cu: ramp(['#122428', '#2a5054', '#9a4c28', '#e47e42', '#ffc280', '#fff0d6']),
          pl: ramp(['#1280bc', '#3cf0ff', '#b6feff', '#f4ffff']),
          bg: ramp(['#0a121a', '#121e28', '#1c2c38', '#2a3e48']),
          ink: hx('#080d14'),
        },
      };
      const M = FINS[finK], hor = Math.round(n * 0.72), lineY = Math.round(n * 0.25);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };

      if (chmK === 'Hammered Vault') {
        // Deep dark forged-bronze hammered vault plates so bright copper garments POP off the background!
        const pw = Math.round(10 * s), ph = Math.round(9 * s);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const seam = (x % pw === 0) || (y % ph === 0);
          const rivet = ((x % pw === 2 || x % pw === pw - 2) && (y % ph === 2 || y % ph === ph - 2));
          const dimp = K.hash(x >> 1, y >> 1, seed + 3);
          if (y >= hor) {
            bg[y * n + x] = y === hor ? M.cu[2] : (x % 6 === 0 && y === hor + 2) ? M.cu[3] : M.bg[0];
          } else if (seam) {
            bg[y * n + x] = M.ink;
          } else if (rivet) {
            bg[y * n + x] = M.cu[2];
          } else {
            bg[y * n + x] = dimp > 0.78 ? M.bg[3] : dimp < 0.28 ? M.bg[0] : M.bg[1];
          }
        }
      } else if (chmK === 'Coil Bay') {
        // Dark ribbed metallic chamber with glowing cyan plasma vents below
        K.bands(g0, 0, hor, M.bg);
        for (let x = 3; x < n - 3; x += Math.round(5 * s)) rect(g0, x, 0, 1, hor, M.bg[0]);
        K.bands(g0, hor, n, ramp(['#100a0e', '#1a1016', '#100a0e']));
        rect(g0, 0, hor, n, 1, M.cu[3]);
        // Glowing plasma vent grates on floor
        for (let vx = Math.round(n * 0.24); vx <= Math.round(n * 0.76); vx += Math.round(n * 0.26)) {
          rect(g0, vx - 3, hor + 3, 7, 3, M.ink);
          rect(g0, vx - 2, hor + 4, 5, 1, M.pl[1]);
        }
      } else {
        // Forge Skyline: dark hammered industrial gantry + dark polished copper floor catching cyan reflection
        K.bands(g0, 0, hor, M.bg);
        for (let x = 0; x < n; x += Math.round(8 * s)) {
          line(g0, x, 0, x + Math.round(6 * s), Math.round(n * 0.16), M.cu[1]);
          line(g0, x + Math.round(6 * s), 0, x, Math.round(n * 0.16), M.cu[0]);
        }
        rect(g0, 0, Math.round(n * 0.16), n, 2, M.cu[1]);
        rect(g0, 0, Math.round(n * 0.16), n, 1, M.cu[3]);
        for (let y = hor; y < n; y++) {
          const f = (y - hor) / Math.max(1, n - hor);
          rect(g0, 0, y, n, 1, f < 0.14 ? M.cu[2] : f < 0.5 ? M.cu[0] : M.bg[0]);
        }
      }

      // Copper Tesla-coil insulator pylons at pL and pR
      for (const px of [pL, pR]) {
        rect(g0, px - 1, lineY - 2, 3, n, M.ink);
        rect(g0, px, lineY - 1, 1, n, M.cu[3]);
        for (let ry = lineY + 3; ry < hor; ry += 4) {
          rect(g0, px - 2, ry, 5, 1, M.cu[4]);
          rect(g0, px - 1, ry + 1, 3, 1, M.cu[1]);
        }
        // Copper plasma dome finial atop each pylon
        K.ell(g0, px, lineY - 3, 2.4 * s, 2.2 * s, (x, y, nx, ny) => nx + ny < -0.2 ? M.cu[5] : M.cu[2]);
      }

      // Hanging hammered-copper garments (3-4 crisp recognizable silhouettes across the high-voltage line!)
      const items = [];
      let x = pL + Math.round(3 * s);
      const order = ['shirt', 'dress', 'towel', 'trousers', 'socks'];
      const offIdx = LR.int(0, 4);
      for (let k = 0; x < pR - 5 * s; k++) {
        const kind = order[(k + offIdx) % order.length], Kd = KINDS[kind];
        const w = Math.round(LR.int(Kd.w[0], Math.min(Kd.w[1], 9)) * s), h = Math.round(LR.int(Kd.h[0], Kd.h[1]) * s);
        if (x + w > pR - 2 * s) break;
        items.push({ kind, x, w, h, m: Kd.m, ph: LR.range(0, TAU), l: 0, lv: 0, zap: 0, alt: (k & 1) });
        x += w + Math.round(2 * s);
      }

      const sparks = []; let spC = 0, tapArcT = -5, tapX = n * 0.5, tapY = n * 0.4;
      const drawArc = (x1, y1, x2, y2, jitter, seedOff, bright = 1) => {
        const segs = 7;
        let px = x1, py = y1;
        for (let k = 1; k <= segs; k++) {
          const f = k / segs;
          const jx = k === segs ? 0 : (K.hash(k, seedOff, seed) - 0.5) * jitter;
          const jy = k === segs ? 0 : (K.hash(k + 13, seedOff, seed) - 0.5) * jitter;
          const nx = Math.round(x1 + (x2 - x1) * f + jx), ny = Math.round(y1 + (y2 - y1) * f + jy);
          line(g, px, py, nx, ny, (ax, ay) => {
            if (ax < 0 || ax >= n || ay < 0 || ay >= n) return;
            d[ay * n + ax] = bright > 0.7 ? WHITE : M.pl[2];
            if (ax > 0) d[ay * n + ax - 1] = addPk(d[ay * n + ax - 1], M.pl[1], 0.55 * bright);
            if (ax + 1 < n) d[ay * n + ax + 1] = addPk(d[ay * n + ax + 1], M.pl[1], 0.55 * bright);
            if (ay > 0) d[(ay - 1) * n + ax] = addPk(d[(ay - 1) * n + ax], M.pl[0], 0.45 * bright);
            if (ay + 1 < n) d[(ay + 1) * n + ax] = addPk(d[(ay + 1) * n + ax], M.pl[0], 0.45 * bright);
          });
          px = nx; py = ny;
        }
      };

      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          tapX = cl(tp.x * n, 3, n - 4); tapY = cl(tp.y * n, 3, n - 4); tapArcT = t;
          for (const it of items) {
            const ic = it.x + it.w / 2;
            if (Math.abs(ic - tapX) < 13 * s) { it.zap = 1; it.lv += (ic >= tapX ? 1 : -1) * 5.2; }
          }
          for (let q = 0; q < 10; q++) {
            const an = K.hash(spC + q, 1, seed) * TAU, spd = (8 + K.hash(spC + q, 2, seed) * 14) * s;
            sparks.push({ x: tapX, y: tapY, vx: Math.cos(an) * spd, vy: Math.sin(an) * spd - 5, col: (q % 3 === 0) ? M.cu[5] : M.pl[2], t0: t });
          }
          spC += 10;
        }

        d.set(bg);
        const sag = 3.2 * s, bounce = Math.sin(t * 3.8) * 0.7;
        const ly = xx => lineY + (sag + bounce) * (1 - ((xx - mid) / half) ** 2);
        const surgeX = pL + ((t * 0.85) % 1) * (pR - pL);
        const hold = inp.down && inp.inside, hx2 = inp.x * n, hy2 = inp.y * n;

        // Pylon terminal corona glow
        const cPulse = 0.75 + 0.25 * Math.sin(t * 8);
        for (const px of [pL, pR]) {
          for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
            const r = Math.hypot(dx, dy) / 4.5;
            if (r < 1 && px + dx >= 0 && px + dx < n && lineY - 3 + dy >= 0 && lineY - 3 + dy < n) {
              d[(lineY - 3 + dy) * n + px + dx] = addPk(d[(lineY - 3 + dy) * n + px + dx], M.pl[1], (1 - r) * 0.55 * cPulse);
            }
          }
        }

        // High-voltage copper wire
        for (let xx = pL; xx <= pR; xx++) {
          const yy = Math.round(ly(xx));
          const nearS = arcK === 'Overcharge' && Math.abs(xx - surgeX) < 4 * s;
          put(g, xx, yy, nearS ? M.pl[3] : M.cu[4]);
        }

        // Hammered copper garments illuminated by warm metallic specular & live cyan plasma reflections!
        for (const it of items) {
          it.zap = Math.max(0, it.zap - dt * 2.4);
          const ic = it.x + it.w / 2;
          const surgeHit = arcK === 'Overcharge' ? Math.max(0, 1 - Math.abs(ic - surgeX) / (9 * s)) : 0;
          const dragHit = hold ? Math.max(0, 1 - Math.abs(ic - hx2) / (13 * s)) : 0;
          const plasma = Math.min(1, it.zap + surgeHit * 0.85 + dragHit * 0.75 + (arcK === 'Corona Drift' ? 0.35 : 0.15));
          const windTarget = 0.35 * Math.sin(t * 1.4 + it.ph) + (hold ? (hx2 > ic ? -0.65 : 0.65) * dragHit : 0);
          it.lv += (windTarget - it.l) * dt * 10; it.lv *= 0.85; it.l += it.lv * dt * 6;

          for (let q = 0; q < it.w; q++) {
            const top = Math.round(ly(it.x + q)) + 1;
            const uq = q / Math.max(1, it.w - 1);
            for (let r = 0; r < it.h; r++) {
              if (!it.m(q, r, it.w, it.h)) continue;
              const f = r / Math.max(1, it.h - 1);
              const flut = Math.sin(t * 3.4 - r * 0.32 + it.ph) * f * 0.7 * s;
              const xx = Math.round(it.x + q + it.l * f * 3.8 * s + flut), yy = top + r;
              if (xx < 1 || xx >= n - 1 || yy < 1 || yy >= n - 1) continue;
              // Sculpted metallic curvature + hammered peen dimples + electric-cyan plasma rim sheen!
              const dimple = K.hash((q * 3 + r) >> 1, (r * 3 - q) >> 1, seed + it.x);
              const sheen = Math.cos((uq - 0.32 + Math.sin(t * 1.6 + it.ph) * 0.14) * Math.PI) * 0.65 + (1 - f) * 0.35;
              const plasmaEdge = (r <= 1) || (q === 0 && r < it.h * 0.75) || (q === it.w - 1 && r < it.h * 0.6);
              let col;
              if (plasmaEdge && (plasma > 0.28 || r === 0)) {
                col = (r === 0 && plasma > 0.55) ? M.pl[3] : (plasma > 0.45 ? M.pl[2] : M.pl[1]);
              } else if (sheen > 0.74) {
                col = (plasma > 0.62 && dimple > 0.6) ? M.pl[2] : (dimple > 0.55 ? M.cu[5] : M.cu[4]);
              } else if (sheen > 0.34) {
                col = dimple > 0.72 ? M.cu[4] : dimple < 0.22 ? M.cu[2] : M.cu[3];
              } else if (sheen > -0.05) {
                col = dimple > 0.75 ? M.cu[3] : M.cu[2];
              } else {
                col = dimple > 0.75 ? M.cu[2] : M.cu[1];
              }
              Lr.d[yy * n + xx] = col;
            }
          }
          K.commit(g, Lr, M.ink);
          // Electric-cyan plasma reflection glint on the forged floor directly beneath each copper garment!
          const fx0 = Math.round(ic), fy0 = hor + 2;
          if (fy0 < n - 1) {
            for (let dx = -3; dx <= 3; dx++) {
              const rx = fx0 + dx;
              if (rx > 1 && rx < n - 2) d[fy0 * n + rx] = addPk(d[fy0 * n + rx], M.pl[1], (1 - Math.abs(dx) / 4) * (0.28 + plasma * 0.35));
            }
          }
          // Glowing plasma-charged copper clips
          for (const qx of [0, it.w - 1]) {
            const px = it.x + qx, py = Math.round(ly(px));
            rect(g, px, py - 1, 1, 2, M.pl[2]);
          }
        }

        // Crackling electric-cyan plasma arcs
        const tick = (t * 9) | 0;
        if (arcK === 'Jacob Ladder') {
          if ((t * 1.4) % 1.2 < 0.75) {
            const rise = ((t * 1.4) % 1.2) * 5 * s;
            drawArc(pL, Math.round(lineY - 3 - rise * 0.4), pR, Math.round(lineY - 3 - rise * 0.4), 5.5 * s, tick, 0.95);
          }
        } else if (arcK === 'Corona Drift') {
          const iA = items[tick % items.length];
          if (iA) {
            const cx = Math.round(iA.x + iA.w * 0.5), cy = Math.round(ly(cx)) + 1;
            drawArc(pL, lineY - 3, cx, cy, 4 * s, tick, 0.75);
          }
          if (((t * 12) | 0) % 2 === 0) {
            sparks.push({ x: pL + K.hash(spC++, 3, seed) * (pR - pL), y: lineY + 2, vx: (K.hash(spC, 4, seed) - 0.5) * 8, vy: -4 - K.hash(spC, 5, seed) * 6, col: M.pl[2], t0: t });
          }
        } else {
          // Overcharge: blazing arc from surge point to nearest pylon
          const sx = Math.round(surgeX), sy = Math.round(ly(sx));
          drawArc(sx < mid ? pL : pR, lineY - 3, sx, sy, 4.5 * s, tick, 1);
          put(g, sx, sy, WHITE);
        }

        // Interactive tap lightning strike & live drag plasma tether
        if (t - tapArcT < 0.38) {
          const srcX = tapX < mid ? pL : pR;
          drawArc(srcX, lineY - 3, Math.round(tapX), Math.round(tapY), 5 * s, tick + 7, 1 - (t - tapArcT) / 0.38);
        }
        if (hold) {
          const srcX = hx2 < mid ? pL : pR;
          drawArc(srcX, lineY - 3, Math.round(hx2), Math.round(hy2), 4.5 * s, tick + 19, 0.95);
          if (((t * 12) | 0) % 2 === 0) sparks.push({ x: hx2, y: hy2, vx: (K.hash(spC++, 7, seed) - 0.5) * 14, vy: -6, col: M.pl[2], t0: t });
        }

        // Flying copper & ionized plasma sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i], a = t - p.t0;
          if (a > 0.65) { sparks.splice(i, 1); continue; }
          put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a + 16 * a * a), a < 0.18 ? WHITE : p.col);
        }
      };
    }

    // ---- Legendary 3: Storm Squall ----
    const tmpK = wpick(LR, [['Electric Indigo', 1], ['Amber Squall', 1], ['Sea Gale', 1]]);
    const setK = wpick(LR, [['Cliffside', 1], ['Rooftops', 1], ['Open Meadow', 1]]);
    const intK = wpick(LR, [['Squall', 1], ['Gale Force', 1], ['Storm Eye', 1]]);
    T(g, 'Tempest', tmpK); T(g, 'Setting', setK); T(g, 'Intensity', intK);

    const TEMPS = {
      'Electric Indigo': { sky: ramp(['#101428', '#1c2240', '#2e385c', '#48567c']), flash: hx('#d8eeff'), rain: hx('#9eb8e2'), gnd: ramp(['#101a22', '#1a2c34', '#28424a']), cloth: ['#eef4fc', '#5278b8', '#d44c44', '#e8c456'], ink: hx('#0a0e1e') },
      'Amber Squall': { sky: ramp(['#1c161c', '#342628', '#563c32', '#866044']), flash: hx('#fff0c0'), rain: hx('#d8c49c'), gnd: ramp(['#1c1814', '#2e261c', '#463a28']), cloth: ['#f4ead8', '#c85038', '#e6a638', '#4a647c'], ink: hx('#140e12') },
      'Sea Gale': { sky: ramp(['#0c1a26', '#162e40', '#26485e', '#426c80']), flash: hx('#dcf8ff'), rain: hx('#a8dce8'), gnd: ramp(['#0c2232', '#16384e', '#285870']), cloth: ['#f0f8fa', '#285284', '#d85040', '#f0ca4a'], ink: hx('#08121c') },
    };
    const ST = TEMPS[tmpK], hor = Math.round(n * 0.66), dir = LR.sign();
    const bg = new Uint32Array(n * n), g0 = { n, d: bg }, skyMask = new Uint8Array(n * n);
    K.bands(g0, 0, hor, ST.sky);
    for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) skyMask[y * n + x] = 1;
    if (intK === 'Storm Eye') {
      const ex = n * 0.5, ey = n * 0.24;
      K.glow(g0, ex, ey, 11 * s, ST.flash, 3, 0.35);
    }
    if (setK === 'Cliffside') {
      K.bands(g0, hor, n, ST.gnd);
      for (let x = 0; x < n * 0.35; x++) {
        const ch = Math.round(n * 0.52 + (x / (n * 0.35)) * n * 0.25);
        for (let y = ch; y < n; y++) { bg[y * n + x] = ST.ink; skyMask[y * n + x] = 0; }
      }
    } else if (setK === 'Rooftops') {
      for (let x = 0; x < n;) {
        const bw = Math.round(LR.range(5, 9) * s), bh = Math.round(LR.range(7, 14) * s);
        rect(g0, x, n - bh, bw, bh, ST.gnd[0]);
        for (let y = n - bh; y < n; y++) for (let x2 = x; x2 < Math.min(n, x + bw); x2++) skyMask[y * n + x2] = 0;
        if (LR.bool(0.4)) put(g0, x + 2, n - bh + 2, hx('#f4c862'));
        x += bw;
      }
    } else {
      K.bands(g0, hor, n, ST.gnd);
    }
    const lineY = Math.round(n * 0.28);
    for (const px of [pL, pR]) { rect(g0, px - 1, lineY - 2, 3, n, ST.ink); rect(g0, px, lineY - 1, 1, n, ST.gnd[2]); }
    const items = [];
    let x = pL + Math.round(3 * s);
    ['sheet', 'shirt', 'trousers', 'socks'].forEach((kind, k) => {
      const Kd = KINDS[kind], w = Math.round(Kd.w[0] * s), h = Math.round(Kd.h[0] * s);
      if (x + w <= pR - 2 * s) { items.push({ kind, x, w, h, m: Kd.m, T: K.tones(hx(ST.cloth[k % ST.cloth.length])), ph: LR.range(0, TAU), l: dir, lv: 0 }); x += w + Math.round(1.5 * s); }
    });
    const stray = Array.from({ length: 4 }, (_, i) => ({ x: LR.range(0, n), y: LR.range(4, hor), sp: LR.range(16, 26) * s, ph: LR.range(0, TAU), col: hx(ST.cloth[i % ST.cloth.length]) }));
    let boltT = -5, boltX = Math.round(n * 0.5);
    return (t, dt) => {
      const inp = g.input;
      for (const tp of inp.taps()) { boltT = t; boltX = Math.round(cl(tp.x * n, 5, n - 6)); for (const it of items) it.lv += dir * 6; }
      const autoBolt = ((t * 0.45) % 2.4) < 0.22;
      const flash = Math.max(autoBolt ? 1 - (((t * 0.45) % 2.4) / 0.22) : 0, Math.max(0, 1 - (t - boltT) / 0.35));
      const bx = (t - boltT) < 0.35 ? boltX : Math.round(n * (0.2 + 0.6 * K.hash(Math.floor(t * 0.45 / 2.4), 3, seed)));
      const windDir = (inp.down && inp.inside) ? (inp.x < 0.5 ? -1 : 1) : dir;
      const gForce = (intK === 'Gale Force' ? 1.25 : 1) * ((inp.down && inp.inside) ? 1.35 : 1);

      d.set(bg);
      // Lightning sky illumination + forked bolt
      if (flash > 0.05) {
        for (let i = 0; i < n * n; i++) if (skyMask[i]) d[i] = addPk(d[i], ST.flash, flash * 0.52);
        if (flash > 0.35) {
          let lx = bx, ly0 = 1;
          for (let y = 1; y < hor; y++) {
            if (y % 4 === 0) lx += K.hash(y, bx, seed) < 0.5 ? -1 : 1;
            put(g, lx, y, WHITE); put(g, lx + 1, y, ST.flash);
            if (y === Math.round(hor * 0.45)) line(g, lx, y, lx + (bx > n / 2 ? -6 : 6), y + 7, ST.flash);
          }
        }
      }
      // Line + wildly whipping garments
      const sag = 2 * s, bounce = Math.sin(t * 7) * 1.1;
      const ly = xx => lineY + (sag + bounce) * (1 - ((xx - mid) / half) ** 2);
      for (let xx = pL; xx <= pR; xx++) put(g, xx, Math.round(ly(xx)), ST.ink);
      for (const it of items) {
        const target = cl(windDir * 0.95 * gForce, -1.2, 1.2);
        it.lv += (target - it.l) * dt * 12; it.lv *= 0.84; it.l += it.lv * dt * 6;
        const aL = Math.min(1.2, Math.abs(it.l));
        for (let q = 0; q < it.w; q++) {
          const top = Math.round(ly(it.x + q)) + 1;
          for (let r = 0; r < it.h; r++) {
            if (!it.m(q, r, it.w, it.h)) continue;
            const f = r / Math.max(1, it.h - 1), flut = Math.sin(t * 11 - r * 0.55 + it.ph) * f * 1.4 * s;
            const xx = Math.round(it.x + q + it.l * f * 6.5 * s + flut), yy = Math.round(top + r * (1 - 0.32 * aL * f));
            if (xx >= 0 && xx < n && yy >= 0 && yy < n) {
              const v = Math.sin(q * 0.9 - t * 9 + r * 0.5 + it.ph);
              Lr.d[yy * n + xx] = flash > 0.4 && r < 3 ? WHITE : v > 0.35 ? it.T[3] : v > -0.35 ? it.T[2] : it.T[1];
            }
          }
        }
        K.commit(g, Lr, ST.ink);
      }
      // Flying stray socks / leaves whipping across the gale
      for (const st of stray) {
        const sx = Math.round(((st.x + t * st.sp * windDir) % n + n) % n);
        const sy = Math.round(st.y + Math.sin(t * 5 + st.ph) * 2.5 * s);
        put(g, sx, sy, st.col); put(g, sx + windDir, sy, ST.ink);
      }
      // Slashing diagonal storm rain
      const rCnt = Math.round(32 * s);
      for (let k = 0; k < rCnt; k++) {
        const sp = (1.5 + K.hash(k, 4, seed) * 0.7) * n;
        const rx = Math.floor(((K.hash(k, 5, seed) * n + t * sp * 0.75 * windDir) % n + n) % n);
        const ry = Math.floor((K.hash(k, 6, seed) * n + t * sp) % n);
        for (let q = 0; q < 3; q++) {
          const xx = rx - q * windDir, yy = ry - q;
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], flash > 0.3 ? WHITE : ST.rain, 0.65 - q * 0.18);
        }
      }
    };
  }

  add({
    name: 'Laundry Day', countTraits: ["Washing","Wind","Visitor","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Drag across the line to blow strong gusts; tap any garment to flick it upward with a splash of droplets.',
    recipe: 'A line of washing in the wind — sheets, shirts, dresses, towels, trousers, socks or bunting — pegged out in a garden, between balconies, above seaside dunes or on a hillside at noon, golden hour, morning mist or dusk. Drag to blow gusts; tap a garment to flick it.',
    make(R, U, g) {
      const leg = legOf(g, 'Laundry Day', ['Night Carnival', 'Voltaic Copper', 'Storm Squall']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeLaundryLeg(leg, g);
      const rf = rareOf(g, 'Laundry Day', 'Brass Clothespins', 'Perched Robin');
      T(g, 'Rare Find', rf.label);

      const { n, d } = g, s = n / 40, Lr = K.layer(n), seed = R.int(1, 999);
      const rfBrass = ramp(['#8c5a10', '#d89c24', '#ffe278', '#fff8d8']);
      const rfRobin = rf.tier === 2 ? { u: rf.R.range(0.28, 0.72), facing: rf.R.bool() ? 1 : -1, ph: rf.R.range(0, TAU) } : null;
      const place = g.home ? 'Garden' : wpick(R, [['Garden', 1.4], ['Balconies', 2.2], ['Seaside', 2.4], ['Hillside', 2.4]]);
      const lightK = g.home ? 'Summer Noon' : wpick(R, [['Summer Noon', 2.4], ['Golden Hour', 2], ['Morning Mist', 1.8], ['Breezy Dusk', 1.6]]);
      const washK = g.home ? 'Brights' : wpick(R, [['Brights', 2.2], ['Pastels', 1.8], ['Whites', 1.6], ['Nautical', 1.8], ['Quilt & Plaid', 1.5], ['Bunting', 1.2]]);
      const windK = g.home ? 'Breezy' : wpick(R, [['Light', 1.2], ['Breezy', 2], ['Blowy', 2]]);
      const visitorK = g.home ? 'Clear' : wpick(R, [['Clear', 3], ['Swallows', 1.8], ['Butterflies', 1.8], ['Bubbles', 1.5]]);
      const lineStyle = g.home ? 'single' : wpick(R, [['single', 3], ['slanted', 1.8], ['double', 1.4]]);
      T(g, 'Setting', place); T(g, 'Light', lightK); T(g, 'Washing', washK); T(g, 'Wind', windK); T(g, 'Visitor', visitorK);

      const C = LD_LIGHT[lightK], W = WASH[washK], wind0 = { Light: 0.22, Breezy: 0.48, Blowy: 0.82 }[windK];
      const dir = g.home ? 1 : R.sign();
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, skyMask = new Uint8Array(n * n);
      const hor = Math.round(n * (place === 'Seaside' ? 0.6 : place === 'Hillside' ? 0.56 : 0.66));
      K.bands(g0, 0, hor, C.sky);
      for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) skyMask[y * n + x] = 1;

      // Subtle sun glow on Golden Hour / Morning Mist
      if (lightK === 'Golden Hour' || lightK === 'Breezy Dusk') {
        K.glow(g0, n * (dir > 0 ? 0.2 : 0.8), hor - 3 * s, 11 * s, C.cloud[2], 3, 0.35);
      }

      let pL = Math.round(n * 0.06), pR = Math.round(n * 0.94);
      let lineYL = Math.round(n * 0.25), lineYR = lineStyle === 'slanted' ? Math.round(n * (R.bool() ? 0.16 : 0.34)) : lineYL;

      if (place === 'Garden') {
        const hg = C.hedge, gr = C.lawn;
        for (let x = 0; x < n; x++) {
          const top = hor - Math.round((4 + 1.5 * Math.sin(x * 0.7 + seed) + Math.sin(x * 0.31)) * s);
          for (let y = top; y < n; y++) {
            skyMask[y * n + x] = 0;
            bg[y * n + x] = y < hor + 2 * s ? (y === top ? hg[2] : K.hash(x, y, seed) < 0.25 ? hg[0] : hg[1]) : (((x + (y >> 1)) / (6 * s) | 0) & 1 ? gr[1] : gr[2]);
          }
        }
        for (let k = 0; k < 14 * s; k++) { const x = R.int(0, n - 1), y = R.int(hor + 3 * s, n - 1); put(g0, x, y, hx(R.pick(['#f4f2ec', '#f2c230', '#e86a8a']))); }
      } else if (place === 'Seaside') {
        const sea = C.sea, sand = C.sand, grass = C.hedge;
        for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) {
          skyMask[y * n + x] = 0;
          bg[y * n + x] = y < hor + 1 ? sea[2] : (K.hash(x >> 1, y, seed) < 0.06 ? sea[2] : sea[(y - hor) < 3 * s ? 1 : 0]);
        }
        // Tiny distant sailboat on the sea horizon
        const sbx = Math.round(n * R.range(0.25, 0.75));
        rect(g0, sbx - 1, hor - 1, 3, 1, C.ink); put(g0, sbx, hor - 2, C.cloud[2]); put(g0, sbx, hor - 3, C.cloud[2]); put(g0, sbx + 1, hor - 2, C.cloud[1]);
        const dune = x => Math.round(n * 0.8 + Math.sin(x * 0.12 + seed) * 2 * s);
        for (let x = 0; x < n; x++) for (let y = dune(x); y < n; y++) bg[y * n + x] = y === dune(x) ? sand[2] : K.hash(x, y, seed) < 0.15 ? sand[0] : sand[1];
        for (let k = 0; k < 7; k++) { const x = R.int(0, n - 1), y = dune(x) + R.int(1, 5) * s; for (const b of [-2, 0, 2]) { const hgt = Math.round((4.5 - Math.abs(b)) * s); for (let j = 0; j < hgt; j++) put(g0, x + Math.round(b * j / hgt), y - j, grass[b ? 0 : 1]); } }
      } else if (place === 'Hillside') {
        // Rolling layered sunlit hills + little cottage + stone garden wall
        const hl = C.hill, gr = C.lawn;
        for (let x = 0; x < n; x++) {
          const y1 = Math.round(hor - 2 * s + Math.sin(x * 0.09 + seed) * 3.5 * s);
          const y2 = Math.round(hor + 4 * s + Math.cos(x * 0.11 + seed * 2) * 2.5 * s);
          for (let y = y1; y < n; y++) {
            skyMask[y * n + x] = 0;
            bg[y * n + x] = y < y2 ? (y === y1 ? hl[2] : hl[1]) : (y === y2 ? gr[2] : gr[1]);
          }
        }
        // Small whitewashed cottage with terracotta roof on far hill
        const cx = Math.round(n * R.range(0.25, 0.72)), cy = Math.round(hor - 1 * s);
        rect(g0, cx - 3, cy - 3, 6, 4, hx('#ece4d4'));
        for (let r = 0; r < 3; r++) rect(g0, cx - 4 + r, cy - 4 - r, 8 - 2 * r, 1, hx('#c2563c'));
        put(g0, cx, cy - 1, lightK === 'Breezy Dusk' ? hx('#ffd26a') : C.ink);
        // Low stone wall at bottom foreground
        const wy = Math.round(n * 0.87), st = ramp(['#525666', '#747888', '#9aa0ae']);
        for (let y = wy; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y === wy ? st[2] : ((x + (y & 2)) % 5 === 0 || (y - wy) % 3 === 0) ? st[0] : st[1];
        }
      } else {
        // Balconies facing across a sunlit/dusk alley
        const far = lightK === 'Breezy Dusk' ? ramp(['#2c3258', '#424a74']) : lightK === 'Golden Hour' ? ramp(['#8e6a7c', '#b88a8e']) : ramp(['#7896c0', '#98b4d6']);
        const wl = ramp(R.pick([['#8a4a32', '#b4643e', '#c87c50'], ['#9a8462', '#c2aa82', '#dcc8a0'], ['#687c8a', '#8aa2b0', '#b2c4ce']]));
        for (let bx = -R.int(0, 4), j = 0; bx < n; j++) {
          const bw = Math.round(R.range(5, 9) * s), top = Math.round(n * R.range(0.36, 0.56)), c = far[j & 1], wc = lightK === 'Breezy Dusk' && R.bool(0.45) ? hx('#ffd272') : shade(c, 0.82);
          for (let y = top; y < n; y++) for (let x2 = Math.max(0, bx); x2 < Math.min(n, bx + bw); x2++) {
            skyMask[y * n + x2] = 0;
            bg[y * n + x2] = y === top ? mix(c, WHITE, 0.25) : ((x2 - bx) % 3 === 1 && (y - top) % 3 === 2 && x2 < bx + bw - 1) ? wc : c;
          }
          bx += bw;
        }
        rect(g0, 0, Math.round(n * 0.9), n, n, far[0]);
        const ww = Math.round(n * 0.08), by0 = Math.round(n * 0.27 + 5 * s), bo = Math.round(2.5 * s), rh = Math.round(5 * s);
        for (const side of [0, 1]) {
          const x0 = side ? n - ww : 0, bx0 = side ? n - ww - bo : 0, bw = ww + bo;
          rect(g0, x0, 0, ww, n, wl[1]); rect(g0, side ? x0 : x0 + ww - 1, 0, 1, n, wl[side ? 0 : 2]);
          for (let y = 0; y < n; y++) for (let x2 = x0; x2 < x0 + ww; x2++) skyMask[y * n + x2] = 0;
          for (const by of [by0 - Math.round(n * 0.42), by0, by0 + Math.round(n * 0.42)]) {
            const dx0 = x0 + Math.round(ww * 0.25), dw = Math.max(2, Math.round(ww * 0.55)), dh = Math.round(11 * s);
            rect(g0, dx0 - 1, by - dh - 1, dw + 2, dh + 1, wl[0]);
            rect(g0, dx0, by - dh, dw, dh, lightK === 'Breezy Dusk' && by === by0 ? hx('#f2ba58') : hx('#2a3a5a'));
            rect(g0, dx0, by - dh, 1, dh, hx('#5a7aa8')); rect(g0, dx0 + (dw >> 1), by - dh, 1, dh, wl[0]);
            rect(g0, bx0, by, bw, Math.round(1.5 * s), C.ink); rect(g0, bx0, by + Math.round(1.5 * s), bw, 1, shade(wl[0], 0.7));
            rect(g0, bx0, by - rh, bw, 1, C.ink);
            for (let x2 = bx0; x2 < bx0 + bw; x2 += 2) rect(g0, x2, by - rh, 1, rh, C.ink);
            if (by === by0 && side === (seed & 1)) { const px = side ? bx0 + 2 : bx0 + bw - 5; rect(g0, px, by - 3, 3, 3, hx('#b4643e')); put(g0, px, by - 4, hx('#3a7a2a')); put(g0, px + 1, by - 5, hx('#e0483a')); put(g0, px + 2, by - 4, hx('#e0483a')); }
          }
        }
        pL = ww + bo; pR = n - ww - bo - 1; lineYL = by0 - rh; lineYR = lineStyle === 'slanted' ? by0 - rh - Math.round(3 * s) : lineYL;
      }

      if (place !== 'Balconies') {
        const posts = [[pL, lineYL], [pR, lineYR]];
        for (const [px, ly0] of posts) {
          const pw = Math.max(2, Math.round(1.5 * s));
          rect(g0, px - 1, ly0 - 2 * s, pw + 2, n, C.ink); rect(g0, px, ly0 - 2 * s + 1, pw, n, C.wood[1]); rect(g0, px, ly0 - 2 * s + 1, 1, n, C.wood[2]);
          rect(g0, px - Math.round(2 * s), ly0 - 2 * s, pw + Math.round(4 * s), 2, C.ink); rect(g0, px - Math.round(2 * s) + 1, ly0 - 2 * s, pw + Math.round(4 * s) - 2, 1, C.wood[2]);
          for (let y = Math.max(0, Math.round(ly0 - 2 * s)); y < n; y++) for (let x2 = Math.max(0, px - Math.round(2 * s)); x2 < Math.min(n, px + pw + Math.round(2 * s)); x2++) skyMask[y * n + x2] = 0;
        }
      }

      // Secondary distant background line when lineStyle === 'double'
      const backLineY = Math.round(Math.max(lineYL, lineYR) + 15 * s);
      const backItems = [];
      if (lineStyle === 'double' && backLineY < n - 8 * s) {
        let bx = pL + Math.round(5 * s);
        while (bx < pR - 6 * s) {
          const bw = Math.round(R.range(4, 6) * s), bh = Math.round(R.range(5, 7) * s);
          const col = mix(hx(R.pick(W.cols)), C.sky[2], 0.35);
          backItems.push({ x: bx, w: bw, h: bh, col, ph: R.range(0, TAU) });
          bx += bw + Math.round(R.range(2, 4) * s);
        }
      }

      // Main washing line items
      const items = [], order = g.home ? ['shirt', 'sheet', 'socks'] : null;
      let x = pL + Math.round(3 * s), k = 0;
      while (true) {
        let kind = order ? order[k % order.length]
          : washK === 'Bunting' ? wpick(R, [['pennant', 4], ['shirt', 1.5], ['towel', 1]])
          : wpick(R, [['sheet', 1.8], ['towel', 1.8], ['shirt', 2.4], ['dress', 1.6], ['trousers', 1.4], ['socks', 1.4]]);
        let Kd = KINDS[kind];
        let w = Math.round(R.int(Kd.w[0], Kd.w[1]) * s), h = Math.round(R.int(Kd.h[0], Kd.h[1]) * s);
        if (x + w > pR - 2 * s) { if (kind === 'socks' || x + 5 * s > pR - 2 * s) break; kind = 'socks'; Kd = KINDS.socks; w = Math.round(5 * s); h = Math.round(R.int(5, 6) * s); }
        let col = hx(kind === 'sheet' && washK !== 'Pastels' && washK !== 'Quilt & Plaid' && R.bool(0.6) ? '#f4f2ec' : R.pick(W.cols));
        if (C.tint) col = mix(col, C.tint, 0.14);
        const pat = kind === 'socks' ? R.pick(['none', 'toe']) : kind === 'pennant' ? R.pick(['none', 'hstripes', 'dots'])
          : washK === 'Quilt & Plaid' ? wpick(R, [['checks', 3], ['hstripes', 1.5], ['vstripes', 1.5]])
          : wpick(R, [['none', kind === 'sheet' ? 2 : 3.5], ['hstripes', 1.2], ['vstripes', 1], ['checks', kind === 'sheet' || kind === 'towel' ? 1 : 0.3], ['dots', 1]]);
        let pc = hx(W.pat); if (pc === col) pc = hx(R.pick(W.cols.filter(c => hx(c) !== col).concat(['#2a4a8a'])));
        items.push({ kind, x, w, h, m: Kd.m, T: K.tones(col), pc: K.tones(pc), pat, ph: R.range(0, TAU), fq: R.range(2.5, 4), l: 0, lv: 0, pop: 0 });
        x += w + Math.round(R.range(1, 3) * s); k++;
      }

      const sag = 3 * s, mid = (pL + pR) / 2, half = (pR - pL) / 2;
      const clouds = Array.from({ length: R.int(3, 5) }, () => ({ x: R.range(0, n + 20 * s), y: R.range(0.06, 0.38) * hor, w: R.range(6, 11) * s, sp: R.range(0.8, 1.4) }));
      const visitors = visitorK === 'Swallows' ? Array.from({ length: 2 }, (_, i) => ({ x: R.range(0, n), y: n * (0.1 + i * 0.1), sp: R.range(7, 11) * s, ph: R.range(0, TAU) }))
        : visitorK === 'Butterflies' ? Array.from({ length: 2 }, () => ({ x: R.range(8, n - 8), y: R.range(hor - 4, n - 6), ph: R.range(0, TAU), col: hx(R.pick(['#ffd858', '#f698c4', '#98d8f8'])) })) : [];
      const bubbles = visitorK === 'Bubbles' ? Array.from({ length: 6 }, () => ({ x: R.range(4, n - 4), y: R.range(8, n - 6), sp: R.range(3, 6) * s, ph: R.range(0, TAU) })) : [];
      const splashes = [], gusts = [];
      let blow = 0, lastX = -1, lineKick = 0, tapCnt = 0;

      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          lineKick = 2.4;
          let hit = false;
          for (const it of items) {
            const ic = it.x + it.w / 2;
            if (Math.abs(ic - tx) < Math.max(it.w * 0.85, 7 * s)) {
              it.lv += (ic >= tx ? 1 : -1) * 5.2;
              it.pop = 1; hit = true;
            }
          }
          for (let q = 0; q < 7; q++) {
            const ang = K.hash(tapCnt + q, 1, seed) * TAU, spd = (5 + K.hash(tapCnt + q, 2, seed) * 9) * s;
            splashes.push({ x: tx, y: ty, vx: Math.cos(ang) * spd + dir * 4, vy: Math.sin(ang) * spd - 6, t0: t, bub: !hit });
          }
          tapCnt += 7;
        }
        if (inp.inside) {
          if (lastX >= 0) blow = blow * 0.82 + cl((inp.x - lastX) * n / Math.max(dt, 0.01) * 0.07, -2.5, 2.5) * 0.72;
          if (inp.down) {
            const gDir = lastX >= 0 && Math.abs(inp.x - lastX) > 0.005 ? Math.sign(inp.x - lastX) : dir;
            blow = cl(blow + gDir * 0.45, -2.2, 2.2);
            gusts.push({ x: inp.x * n, y: inp.y * n, dir: gDir, t0: t });
            if (gusts.length > 10) gusts.shift();
          }
          lastX = inp.x;
        } else { lastX = -1; blow *= 0.88; }
        lineKick *= 0.86;

        const gust = wind0 * (0.75 + 0.25 * Math.sin(t * 0.6) + 0.2 * Math.sin(t * 1.7 + 1) * Math.sin(t * 0.23));
        d.set(bg);

        // Clouds drawn strictly onto precomputed skyMask (fast!)
        for (const c of clouds) {
          const span = n + 2 * c.w + 4, cx = ((c.x + t * c.sp * (0.6 + wind0 * 2) * dir) % span + span) % span - c.w - 2, cy = c.y;
          const part = (ox, oy, rx, ry) => K.ell(g, cx + ox, cy + oy, rx, ry, (x2, y2, nx, ny) => !skyMask[y2 * n + x2] ? 0 : (ny > 0.35 ? C.cloud[0] : ny > -0.2 || nx > 0.5 ? C.cloud[1] : C.cloud[2]));
          part(0, 0, c.w * 0.55, c.w * 0.32); part(-c.w * 0.45, c.w * 0.12, c.w * 0.38, c.w * 0.22); part(c.w * 0.45, c.w * 0.1, c.w * 0.36, c.w * 0.24);
          const bx0 = Math.max(0, Math.round(cx - c.w * 0.75)), bx1 = Math.min(n, Math.round(cx + c.w * 0.75)), by = Math.round(cy + c.w * 0.22);
          if (by >= 0 && by < hor) for (let xx = bx0; xx < bx1; xx++) if (skyMask[by * n + xx]) d[by * n + xx] = C.cloud[0];
        }

        // Distant second line if lineStyle === 'double'
        if (backItems.length) {
          for (let xx = pL; xx <= pR; xx++) put(g, xx, Math.round(backLineY + 2 * s * (1 - ((xx - mid) / half) ** 2)), shade(C.ink, 0.85));
          for (const bi of backItems) {
            const top = Math.round(backLineY + 2 * s * (1 - ((bi.x - mid) / half) ** 2)) + 1;
            const lean = Math.round(gust * dir * 2 * s);
            for (let r = 0; r < bi.h; r++) for (let q = 0; q < bi.w; q++) {
              const xx = bi.x + q + Math.round(lean * r / bi.h), yy = top + r;
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = (r === 0 || q === 0 || q === bi.w - 1 || r === bi.h - 1) ? shade(bi.col, 0.72) : bi.col;
            }
          }
        }

        // Main line + bouncing wave
        const bounce = Math.sin(t * 3.1) * 0.6 * gust + Math.sin(t * 14) * lineKick;
        const ly = xx => {
          const u = (xx - pL) / Math.max(1, pR - pL);
          const base = lineYL + (lineYR - lineYL) * u;
          return base + (sag + bounce) * (1 - ((xx - mid) / half) ** 2);
        };
        for (let xx = pL; xx <= pR; xx++) put(g, xx, Math.round(ly(xx)), C.ink);

        // Main garments
        for (const it of items) {
          it.pop = Math.max(0, it.pop - dt * 2.8);
          const ic = it.x + it.w / 2;
          const near = inp.inside ? Math.exp(-Math.abs(ic - inp.x * n) / (0.28 * n)) : 0;
          const target = cl(gust * dir * (it.kind === 'sheet' ? 0.8 : 1) + blow * near, -1.1, 1.1);
          it.lv += (target - it.l) * dt * 9.5; it.lv *= 0.85; it.l += it.lv * dt * 6;
          const L = it.l, aL = Math.min(1.1, Math.abs(L) + it.pop * 0.5), sp = it.fq * (1 + aL * 0.75);
          for (let q = 0; q < it.w; q++) {
            const top = Math.round(ly(it.x + q)) + 1;
            for (let r = 0; r < it.h; r++) {
              if (!it.m(q, r, it.w, it.h)) continue;
              const f = r / Math.max(1, it.h - 1);
              const flut = Math.sin(t * sp - r * 0.32 + it.ph) * f * (0.4 + aL * 0.8) * s;
              const xx = Math.round(it.x + q + cl(L, -1.1, 1.1) * (f ** 1.3) * Math.min(it.h * 0.42, 4.8 * s) + flut);
              const yy = Math.round(top + r * (1 - (0.12 * aL + it.pop * 0.22) * f));
              if (xx < 0 || xx >= n || yy < 0 || yy >= n) continue;
              const v = Math.sin(q * 0.85 - t * sp * 0.9 + r * 0.35 * L + it.ph) * (0.35 + aL * 0.65) + (q < it.w * 0.25 ? 0.25 : 0) - f * 0.15;
              const on = it.pat === 'hstripes' ? (r % 4 === 2) : it.pat === 'vstripes' ? (q % 3 === 1) : it.pat === 'checks' ? (((q >> 1) + (r >> 1)) & 1) === 1 : it.pat === 'dots' ? (q % 3 === 1 && r % 3 === 1) : it.pat === 'toe' ? r >= it.h - 2 || r === 0 : false;
              const Tn = on ? it.pc : it.T;
              if (it.kind === 'trousers' && r < Math.round(1.5 * s)) { Lr.d[yy * n + xx] = (q === 1 || q === it.w - 2 || q === (it.w >> 1)) ? it.T[0] : it.T[1]; continue; }
              Lr.d[yy * n + xx] = v > 0.52 ? Tn[3] : v > -0.3 ? Tn[2] : Tn[1];
            }
          }
          K.commit(g, Lr, C.ink);
          for (const qx of it.kind === 'socks' ? [1, 4] : [0, it.w - 1]) {
            const px = it.x + qx, py = Math.round(ly(px));
            if (rf.tier === 1) {
              rect(g, px, py - 2, 1, 3 + (s > 1 ? 1 : 0), rfBrass[1]);
              put(g, px, py - 2, ((t * 5 + px) | 0) % 4 === 0 ? rfBrass[3] : rfBrass[2]);
            } else {
              rect(g, px, py - 1, 1, 2 + (s > 1 ? 1 : 0), hx(qx ? '#f2c230' : '#d84a3a'));
            }
          }
        }
        // Rare Find Tier 1: fluttering brass-bell & silk ribbon tied near the line post
        if (rf.tier === 1) {
          const rx = pL + Math.round(2 * s), ry = Math.round(ly(rx));
          const fw = Math.round(Math.sin(t * 5.2) * 1.1 * dir);
          put(g, rx, ry + 1, rfBrass[2]); put(g, rx, ry + 2, rfBrass[3]);
          put(g, rx + fw, ry + 3, hx('#e64a56')); put(g, rx + fw + dir, ry + 4, hx('#ff94a0'));
          put(g, rx + fw - dir, ry + 3, hx('#f8c43a'));
          if (((t * 4) | 0) % 3 === 0) put(g, rx + 1, ry - 1, rfBrass[3]);
        }
        // Rare Find Tier 2: Secret Perched Robin riding the swaying washing line + chirp notes
        if (rfRobin) {
          const rx = Math.round(pL + 4 * s + rfRobin.u * Math.max(4, pR - pL - 8 * s));
          const ry = Math.round(ly(rx));
          const turn = Math.sin(t * 0.9 + rfRobin.ph) > 0.45 ? -rfRobin.facing : rfRobin.facing;
          const hop = ((t * 1.5 + rfRobin.ph) % 4) < 0.25 ? -1 : 0;
          const tailW = Math.sin(t * 4.5 + rfRobin.ph) > 0.3 ? -1 : 0;
          const bBr = hx('#5c3824'), bDk = hx('#382014'), bRd = hx('#e84c2c'), bOr = hx('#ff8a48'), bBk = hx('#f2b632');
          // Feet on the line
          put(g, rx, ry + hop, C.ink); put(g, rx + turn, ry + hop, C.ink);
          // Plump robin body + red breast
          for (let dx = -1; dx <= 1; dx++) put(g, rx + dx, ry - 1 + hop, dx === turn ? bRd : bBr);
          for (let dx = -1; dx <= 1; dx++) put(g, rx + dx, ry - 2 + hop, dx === turn ? bOr : bDk);
          // Tail angled behind
          put(g, rx - 2 * turn, ry - 2 + hop + tailW, bDk);
          put(g, rx - 3 * turn, ry - 3 + hop + tailW, bBr);
          // Head, bright eye & beak
          put(g, rx + turn, ry - 3 + hop, bBr); put(g, rx, ry - 3 + hop, bBr);
          put(g, rx + turn, ry - 4 + hop, bDk);
          put(g, rx + turn, ry - 3 + hop, WHITE); // eye glint
          put(g, rx + 2 * turn, ry - 3 + hop, bBk);
          // Occasional tiny musical chirp note floating upward
          const cp = (t * 0.8 + rfRobin.ph) % 3.2;
          if (cp < 0.9) {
            const nx = rx + 3 * turn + Math.round(Math.sin(cp * 6)), ny = ry - 5 - Math.round(cp * 4);
            if (ny >= 1 && nx >= 1 && nx < n - 1) { put(g, nx, ny, hx('#fff4b8')); put(g, nx + 1, ny - 1, hx('#ffd260')); }
          }
        }

        // Visible drag wind-gust streaks
        for (let i = gusts.length - 1; i >= 0; i--) {
          const gs = gusts[i], a = (t - gs.t0) / 0.45;
          if (a >= 1) { gusts.splice(i, 1); continue; }
          const gx = Math.round(gs.x + gs.dir * a * 10 * s), gy = Math.round(gs.y + Math.sin(a * 6) * 1.2);
          for (let j = 0; j < 4; j++) {
            const xx = gx - j * gs.dir, yy = gy + (j === 3 ? -1 : 0);
            if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], WHITE, (1 - a) * (0.75 - j * 0.14));
          }
        }

        // Visitors (Swallows / Butterflies / Bubbles)
        if (visitorK === 'Swallows') {
          for (const sw of visitors) {
            const sx = Math.round(((sw.x + t * sw.sp * dir) % (n + 6) + n + 6) % (n + 6) - 3);
            const sy = Math.round(sw.y + Math.sin(t * 3 + sw.ph) * 2 * s);
            const fl = Math.sin(t * 9 + sw.ph) > 0 ? -1 : 1;
            put(g, sx, sy, C.ink); put(g, sx - 1, sy + fl, C.ink); put(g, sx + 1, sy + fl, C.ink);
          }
        } else if (visitorK === 'Butterflies') {
          for (const bf of visitors) {
            const bx = Math.round(bf.x + Math.sin(t * 1.4 + bf.ph) * 6 * s), by = Math.round(bf.y + Math.cos(t * 2.1 + bf.ph) * 3 * s);
            const fl = ((t * 10 + bf.ph) | 0) & 1;
            put(g, bx, by, C.ink); put(g, bx - 1, by - fl, bf.col); put(g, bx + 1, by - fl, bf.col);
          }
        } else if (visitorK === 'Bubbles') {
          for (const bb of bubbles) {
            const bx = Math.round(((bb.x + t * 2.5 * dir) % n + n) % n);
            const by = Math.round(((bb.y - t * bb.sp) % n + n) % n);
            if (by > 2 && by < n - 2) { put(g, bx, by, hx('#e6f6ff')); put(g, bx + 1, by, hx('#a8d8f8')); }
          }
        }

        // Tap splash droplets / bubbles
        for (let i = splashes.length - 1; i >= 0; i--) {
          const p = splashes[i], a = t - p.t0;
          if (a > 0.65) { splashes.splice(i, 1); continue; }
          const xx = Math.round(p.x + p.vx * a), yy = Math.round(p.y + (p.bub ? -8 * a : p.vy * a + 22 * a * a));
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) put(g, xx, yy, p.bub ? hx('#e8f8ff') : WHITE);
        }
      };
    },
  });

  // ================================================================ Beehive
  const HIVE_TIME = {
    Morning: { sky: ramp(['#5a9ad8', '#82b6e4', '#b0d0ec', '#f0dcc0']), far: ramp(['#5a8a74', '#6e9c80']), grass: ramp(['#3e7a34', '#4e8e3a', '#64a446', '#86bc5a']), sun: ramp(['#ffd890', '#fff4d8']), sunX: 0.16, sunY: 0.2 },
    Noon: { sky: ramp(['#3a86d6', '#56a0e4', '#7ab8ee', '#a6d0f4']), far: ramp(['#3e7a50', '#4e8a5a']), grass: ramp(['#3a7a2e', '#4a9034', '#5ea83e', '#7cc04e']), sun: ramp(['#fff0b0', '#ffffff']), sunX: 0.5, sunY: 0.08 },
    Evening: { sky: ramp(['#4a5a9a', '#9a6a8a', '#e08a6a', '#f6c47a']), far: ramp(['#4a4a5a', '#5e5664']), grass: ramp(['#3a5a2a', '#4e6a2e', '#6a7a32', '#9a9440']), sun: ramp(['#ffb05a', '#fff0c0']), sunX: 0.82, sunY: 0.42 },
    Autumn: { sky: ramp(['#5884b4', '#86a6c8', '#c6c6c4', '#f2cca0']), far: ramp(['#8e482c', '#c26c34']), grass: ramp(['#4e6426', '#687a2c', '#889036', '#b2a846']), sun: ramp(['#ffc86e', '#fff2c4']), sunX: 0.22, sunY: 0.24 },
  };
  const BEE = { body: hx('#f6bc2a'), band: hx('#2a1a10'), head: hx('#3a2614'), wing: hx('#f4fbff'), wing2: hx('#b8d4e8') };
  const PAINTS = ['#f2eee4', '#a8cce6', '#a8dcc0', '#f2d47a', '#eeb0b8', '#c4b0e0'];
  const HONEY = ramp(['#4a2c12', '#b8680e', '#e8941a', '#ffd25e', '#f6e2a0']), WAX = ramp(['#c89a48', '#e2bc6a', '#fbeec4']);

  // Legendary renderer for Beehive (Sky-Sail Spire / Optic Hive / Moonlit Biolume)
  function makeBeehiveLeg(leg, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, Lr = K.layer(n), seed = LR.int(1, 9999);

    if (leg.id === 0) {
      // ---- Legendary 1: Sky-Sail Spire (Futuristic: Solarpunk Sky-Spire) ----
      const atmK = wpick(LR, [['Zenith Azure', 1], ['Dawn Prism', 1], ['Cloudsea Gold', 1]]);
      const sprK = wpick(LR, [['Lotus Dome', 1], ['Helix Tower', 1], ['Orbital Arch', 1]]);
      const salK = wpick(LR, [['Twin Sails', 1], ['Sail Ring', 1], ['Sky Garden', 1]]);
      T(g, 'Atmos', atmK); T(g, 'Spire', sprK); T(g, 'Sails', salK);

      const ATMS = {
        'Zenith Azure': {
          sky: ramp(['#124a94', '#247ec4', '#56b4e8', '#aee6fc']),
          cer: ramp(['#526c92', '#8ca8c8', '#d2e6f6', '#f6fcff', '#ffffff']),
          eng: ramp(['#085a68', '#14bcc4', '#66faec', '#e8fffe']),
          gold: ramp(['#b86e18', '#f6b832', '#ffe886']),
          leaf: ramp(['#1a6e4c', '#32a86a', '#6ee096']),
          cloud: ramp(['#96c8e8', '#d6f0fc', '#f8fdff']),
          ink: hx('#122444'),
        },
        'Dawn Prism': {
          sky: ramp(['#263e82', '#5e66a4', '#c48696', '#fcdcb0']),
          cer: ramp(['#605e82', '#9e98b6', '#e0dce8', '#fbf8f6', '#ffffff']),
          eng: ramp(['#0c6476', '#20c8c8', '#78fff2', '#ecfffe']),
          gold: ramp(['#c2621c', '#ffa638', '#ffe48e']),
          leaf: ramp(['#1e6e58', '#38a87a', '#7ce0a8']),
          cloud: ramp(['#c89aa8', '#f4ccbe', '#fff4e8']),
          ink: hx('#1c1e3c'),
        },
        'Cloudsea Gold': {
          sky: ramp(['#165486', '#3488b6', '#7ac4dc', '#f4e6be']),
          cer: ramp(['#58708a', '#94acc2', '#d6e8f2', '#f8fcff', '#ffffff']),
          eng: ramp(['#0a685e', '#1cc6aa', '#74fce2', '#eafffc']),
          gold: ramp(['#b87216', '#f8c238', '#ffec92']),
          leaf: ramp(['#1e764a', '#3cb268', '#7ee694']),
          cloud: ramp(['#b8d0dc', '#eaf2ee', '#fffcf0']),
          ink: hx('#12263c'),
        },
      };
      const A = ATMS[atmK], hcx = Math.round(n * 0.5), deckY = Math.round(n * 0.8), coreY = Math.round(n * 0.5);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, n, A.sky);
      // Radiant high-altitude sun positioned cleanly off-center so it frames the sky-spire
      const sunX = Math.round(n * (LR.bool() ? LR.range(0.15, 0.27) : LR.range(0.73, 0.85))), sunY = Math.round(n * 0.16);
      K.glow(g0, sunX, sunY, 10 * s, A.gold[2], 3, 0.35);
      K.ell(g0, sunX, sunY, 2.5 * s, 2.5 * s, WHITE);
      for (let k = 0; k < 7; k++) {
        const cx = (k / 6) * n, cy = n - Math.round((2 + (k & 1) * 2.5) * s);
        K.ell(g0, cx, cy, 8 * s, 3.8 * s, (x, y, nx, ny) => ny < -0.25 ? A.cloud[2] : ny < 0.35 ? A.cloud[1] : A.cloud[0]);
      }

      // Floating cantilevered ceramic sky-deck pedestal + teal anti-grav thruster glow below
      K.glow(g0, hcx, deckY + 3 * s, 9 * s, A.eng[1], 3, 0.5);
      const dw = Math.round(22 * s);
      for (let r = 0; r < Math.round(4 * s); r++) {
        const hw = Math.round((dw / 2) * (1 - r * 0.16));
        rect(Lr, hcx - hw, deckY + r, hw * 2, 1, r === 0 ? A.cer[4] : r === 1 ? A.cer[2] : A.cer[0]);
      }
      // Lush cantilevered solarpunk moss rim on sky-deck
      for (let x = hcx - Math.round(dw * 0.45); x <= hcx + Math.round(dw * 0.45); x++) {
        if (K.hash(x, 4, seed) < 0.72) put(Lr, x, deckY - 1, K.hash(x, 5, seed) < 0.4 ? A.leaf[2] : A.leaf[1]);
      }
      // Glowing teal anti-grav under-ring
      rect(Lr, hcx - Math.round(4 * s), deckY + Math.round(3.5 * s), Math.round(8 * s), 1, A.eng[2]);
      K.commit(g0, Lr, A.ink);

      // Gleaming white ceramic-alloy Solarpunk Sky-Spire architecture
      const energyCells = [];
      if (sprK === 'Lotus Dome') {
        // Sweeping white ceramic dome petals enclosing a glowing teal hex-energy glass heart
        const rx = 8.5 * s, ry = 13 * s;
        for (let y = Math.round(deckY - ry); y < deckY; y++) {
          const v = (deckY - y) / ry, hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - v * v)));
          for (let x = hcx - hw; x <= hcx + hw; x++) {
            const dx = (x - hcx) / Math.max(1, hw);
            const inGlass = Math.abs(dx) < 0.56 && v > 0.12 && v < 0.78;
            if (inGlass) {
              const hex = ((x + (y >> 1)) % 3 === 0) || (y % 3 === 0);
              Lr.d[y * n + x] = hex ? A.eng[0] : A.eng[2];
              if (!hex) energyCells.push([x, y]);
            } else {
              Lr.d[y * n + x] = dx < -0.45 ? A.cer[4] : dx < 0.35 ? A.cer[2] : A.cer[1];
            }
          }
        }
        // Gleaming spire antenna finial + golden collector halo
        rect(Lr, hcx, Math.round(deckY - ry - 4 * s), 1, Math.round(4 * s), A.cer[4]);
        put(Lr, hcx, Math.round(deckY - ry - 5 * s), A.gold[2]);
        K.commit(g0, Lr, A.ink);
      } else if (sprK === 'Helix Tower') {
        // Vertical glowing teal energy column ringed by 4 sleek cantilevered white ceramic sky-discs
        const colW = Math.round(6 * s), colTop = Math.round(n * 0.22);
        for (let y = colTop; y < deckY; y++) for (let x = hcx - (colW >> 1); x <= hcx + (colW >> 1); x++) {
          const seam = (y % 3 === 0);
          Lr.d[y * n + x] = seam ? A.eng[0] : Math.abs(x - hcx) <= 1 ? A.eng[2] : A.eng[1];
          if (!seam) energyCells.push([x, y]);
        }
        for (let k = 0; k < 4; k++) {
          const ty = Math.round(deckY - (3.5 + k * 4.2) * s), tw = Math.round((15 - k * 2.2) * s);
          rect(Lr, hcx - (tw >> 1), ty, tw, 2, A.cer[3]);
          rect(Lr, hcx - (tw >> 1), ty, tw, 1, A.cer[4]);
          rect(Lr, hcx - (tw >> 1) + 1, ty + 2, tw - 2, 1, A.cer[0]);
          if (k < 3) { put(Lr, hcx - (tw >> 1) + 1, ty - 1, A.leaf[2]); put(Lr, hcx + (tw >> 1) - 2, ty - 1, A.leaf[1]); }
        }
        rect(Lr, hcx, colTop - Math.round(4 * s), 1, Math.round(4 * s), A.gold[2]);
        K.commit(g0, Lr, A.ink);
      } else {
        // Orbital Arch: twin soaring white ceramic-alloy arches suspending a levitating glowing teal hex-core
        for (let t0 = 0; t0 <= 40; t0++) {
          const u = t0 / 40, an = Math.PI + u * Math.PI;
          const ax = Math.round(hcx + Math.cos(an) * 9.5 * s), ay = Math.round(deckY + Math.sin(an) * 16.5 * s);
          rect(Lr, ax - 1, ay, 2, 2, u < 0.5 ? A.cer[4] : A.cer[2]);
        }
        // Suspended glowing teal hexagonal crystal hive
        for (let dy = -6; dy <= 6; dy++) for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) + Math.abs(dy) * 0.65 <= 5.5 * s) {
            const x = hcx + dx, y = coreY + dy;
            if (x >= 0 && x < n && y >= 0 && y < n) {
              const facet = ((dx + dy) & 3) === 0;
              Lr.d[y * n + x] = facet ? A.eng[3] : Math.abs(dx) < 2 ? A.eng[2] : A.eng[1];
              energyCells.push([x, y]);
            }
          }
        }
        K.commit(g0, Lr, A.ink);
      }

      const sails = salK === 'Twin Sails'
        ? [{ x: n * 0.16, y: n * 0.36, ph: 0, sg: -1 }, { x: n * 0.84, y: n * 0.34, ph: 2.1, sg: 1 }]
        : salK === 'Sky Garden'
        ? [{ x: n * 0.17, y: n * 0.56, ph: 0.5, sg: -1 }, { x: n * 0.83, y: n * 0.48, ph: 2.6, sg: 1 }]
        : [];
      const drones = Array.from({ length: 6 }, (_, i) => ({ ph: i * 1.1, rx: (9 + (i % 3) * 3.8) * s, ry: (4.5 + (i % 2) * 3.2) * s, sp: 1.5 + i * 0.22 }));
      const pulses = [], motes = Array.from({ length: 10 }, () => ({ x: LR.range(4, n - 4), y: LR.range(6, deckY), sp: LR.range(2.5, 5) * s, ph: LR.range(0, TAU) }));
      let boost = 0;

      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          boost = 1;
          pulses.push({ x: tp.x * n, y: tp.y * n, t0: t });
        }
        boost = Math.max(0, boost - dt * 1.4);
        d.set(bg);

        // Pulsing teal energy-glass luminosity inside spire
        const ePulse = 0.5 + 0.5 * Math.sin(t * 3.6) + boost * 0.7;
        for (let i = 0; i < energyCells.length; i++) {
          const [ex, ey] = energyCells[i];
          if (((ex + ey + ((t * 5) | 0)) % 7) === 0 || boost > 0.35) {
            d[ey * n + ex] = addPk(d[ey * n + ex], A.eng[3], Math.min(0.85, 0.28 * ePulse));
          }
        }

        // Floating solar sails / orbiting solar ring / anti-grav sky garden pods
        if (salK === 'Twin Sails') {
          for (const sl of sails) {
            const sx = Math.round(sl.x), sy = Math.round(sl.y + Math.sin(t * 2 + sl.ph) * 1.5 * s);
            // Energy tether pulse from sail to spire
            line(g, sx, sy, hcx, coreY, (lx, ly, idx) => {
              if (((idx - ((t * 10) | 0)) & 3) === 0 && lx >= 0 && lx < n && ly >= 0 && ly < n) d[ly * n + lx] = addPk(d[ly * n + lx], A.eng[2], 0.65);
            });
            // Faceted gold & teal solar sail diamond with white ceramic spar
            for (let r = -4; r <= 4; r++) {
              const hw = Math.max(0, Math.round((4.5 - Math.abs(r)) * 0.75 * s));
              for (let dx = -hw; dx <= hw; dx++) {
                const xx = sx + dx, yy = sy + r;
                if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = (dx === 0) ? A.cer[4] : (r < 0 ? A.gold[2] : A.eng[2]);
              }
            }
            put(g, sx, sy - 4, A.ink); put(g, sx, sy + 4, A.ink);
          }
        } else if (salK === 'Sail Ring') {
          for (let k = 0; k < 5; k++) {
            const an = t * (0.9 + boost * 1.2) + k * TAU / 5;
            const sx = Math.round(hcx + Math.cos(an) * 13 * s), sy = Math.round(coreY - 3 * s + Math.sin(an) * 4.5 * s);
            if (sx >= 1 && sx < n - 1 && sy >= 1 && sy < n - 1) {
              rect(g, sx - 1, sy, 3, 1, A.cer[4]);
              put(g, sx, sy - 1, Math.sin(an) > 0 ? A.gold[2] : A.eng[2]);
              put(g, sx, sy + 1, A.eng[1]);
            }
          }
        } else {
          // Floating Sky Garden pods
          for (const sl of sails) {
            const sx = Math.round(sl.x), sy = Math.round(sl.y + Math.sin(t * 1.8 + sl.ph) * 1.2 * s);
            rect(g, sx - 3, sy, 7, 2, A.cer[3]);
            rect(g, sx - 2, sy + 2, 5, 1, A.eng[2]);
            rect(g, sx - 3, sy - 1, 7, 1, A.leaf[2]);
            put(g, sx - 1, sy - 2, A.eng[3]); put(g, sx + 1, sy - 2, A.gold[2]);
          }
        }

        // Expanding teal solar resonance rings from taps
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i], a = (t - p.t0) / 0.8;
          if (a >= 1) { pulses.splice(i, 1); continue; }
          const rad = (1 + a * 12) * s;
          for (let q = 0; q < 18; q++) {
            const an = q / 18 * TAU, xx = Math.round(p.x + Math.cos(an) * rad), yy = Math.round(p.y + Math.sin(an) * rad);
            if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = addPk(d[yy * n + xx], A.eng[3], (1 - a) * 0.8);
          }
        }

        // Rising sunlit energy-pollen motes
        for (const mt of motes) {
          const my = Math.round(((mt.y - t * mt.sp) % deckY + deckY) % deckY);
          const mx = Math.round(mt.x + Math.sin(t * 2 + mt.ph) * 1.5);
          if (mx >= 0 && mx < n && my >= 1 && my < deckY) d[my * n + mx] = addPk(d[my * n + mx], A.gold[2], 0.75);
        }

        // Hold & drag: live teal-gold collector sunbeam gathering aero-drones
        const hold = inp.down && inp.inside, hx2 = inp.x * n, hy2 = inp.y * n;
        if (hold) {
          line(g, hcx, coreY, Math.round(hx2), Math.round(hy2), (x, y, idx) => {
            if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = addPk(d[y * n + x], (idx & 1) ? A.eng[3] : A.gold[2], 0.75);
          });
        }

        // Sleek white-gold-teal solar aero-bees
        drones.forEach((b, i) => {
          const a = t * b.sp * (1 + boost * 1.5) + b.ph;
          const bx = Math.round((hold ? hx2 : hcx) + Math.cos(a) * (hold ? 5 * s : b.rx));
          const by = Math.round((hold ? hy2 : coreY) + Math.sin(a * 2) * (hold ? 3.5 * s : b.ry));
          const f = -Math.sin(a) < 0 ? -1 : 1;
          put(g, bx + f, by, A.cer[4]); put(g, bx, by, A.gold[1]); put(g, bx - f, by, A.ink); put(g, bx - 2 * f, by, A.eng[2]);
          put(g, bx - f, by - 1, ((t * 18 + i) | 0) & 1 ? WHITE : A.eng[3]);
        });
      };
    }

    if (leg.id === 1) {
      // ---- Legendary 2: Optic Hive (Tron-like: Optic Fiber Core) ----
      const spcK = wpick(LR, [['Cyan Pulse', 1], ['Hyper Magenta', 1], ['Amber Bus', 1]]);
      const corK = wpick(LR, [['Hex Monolith', 1], ['Orbital Node', 1], ['Data Spire', 1]]);
      const flwK = wpick(LR, [['Circuit Floor', 1], ['Fiber Cascade', 1], ['Node Lattice', 1]]);
      T(g, 'Spectrum', spcK); T(g, 'Core', corK); T(g, 'Flow', flwK);

      const SPCS = {
        'Cyan Pulse': {
          void: ramp(['#050816', '#090e24', '#101838']),
          obs: ramp(['#0c1228', '#182242', '#283862']),
          fib: ramp(['#0c6896', '#24dcff', '#a2fbff', '#f0ffff']),
          acc: hx('#ff46a6'),
        },
        'Hyper Magenta': {
          void: ramp(['#090516', '#140a28', '#20103e']),
          obs: ramp(['#140c28', '#241642', '#382464']),
          fib: ramp(['#8c1660', '#ff3ca0', '#ffa6da', '#fff0f8']),
          acc: hx('#36f2ff'),
        },
        'Amber Bus': {
          void: ramp(['#080814', '#101224', '#181c36']),
          obs: ramp(['#121626', '#20263e', '#323c5c']),
          fib: ramp(['#9a480e', '#ff9824', '#ffe27c', '#fff8dc']),
          acc: hx('#3cf2ff'),
        },
      };
      const O = SPCS[spcK], hcx = Math.round(n * 0.5), cyMid = Math.round(n * 0.46), hor = Math.round(n * 0.72);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, n, O.void);

      // Precompute fiber-optic strand paths & light node coordinates for O(1) packet animation
      const paths = [], nodes = [];
      const addPath = (x0, y0, x1, y1, curve = 0) => {
        const pts = [], steps = Math.max(8, Math.round(Math.hypot(x1 - x0, y1 - y0)));
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const cx = Math.round(x0 + (x1 - x0) * u);
          const cy = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * curve);
          if (cx >= 0 && cx < n && cy >= 0 && cy < n) {
            pts.push([cx, cy]);
            bg[cy * n + cx] = mix(bg[cy * n + cx], O.fib[0], 0.85);
          }
        }
        if (pts.length > 2) paths.push(pts);
      };

      if (flwK === 'Circuit Floor') {
        for (let k = -3; k <= 3; k++) {
          const bx = Math.round(hcx + k * 6.5 * s);
          addPath(bx, n - 1, Math.round(hcx + k * 2 * s), hor + 1, 0);
          nodes.push([Math.round(cl(hcx + k * 2 * s, 2, n - 3)), hor + 1]);
        }
        rect(g0, 0, hor, n, 1, O.fib[0]);
      } else if (flwK === 'Fiber Cascade') {
        for (let k = 0; k < 6; k++) {
          const tx = Math.round(n * (0.08 + k * 0.168));
          addPath(tx, 1, hcx + Math.round((k - 2.5) * 2.2 * s), cyMid, (k & 1 ? 3 : -2) * s);
          nodes.push([tx, Math.round(n * (0.14 + (k % 3) * 0.08))]);
        }
      } else {
        // Node Lattice: hexagonal constellation of pulsing relay nodes linked to the hive core
        for (let k = 0; k < 6; k++) {
          const an = k / 6 * TAU + 0.3, nx = Math.round(hcx + Math.cos(an) * 14.5 * s), ny = Math.round(cyMid + Math.sin(an) * 13 * s);
          addPath(nx, ny, hcx, cyMid, 0);
          nodes.push([cl(nx, 2, n - 3), cl(ny, 2, n - 3)]);
        }
      }

      // Dark obsidian central hive monolith stitched with razor-thin glowing fiber-optic seams
      const seamPts = [];
      if (corK === 'Hex Monolith') {
        const rx = 8.5 * s, ry = 11.5 * s;
        // Anchor obsidian pedestal base + downward grounding fibers so monolith feels monumental
        rect(g0, hcx - Math.round(5 * s), cyMid + Math.round(ry), Math.round(10 * s), n - (cyMid + Math.round(ry)), O.obs[0]);
        addPath(hcx - Math.round(3 * s), cyMid + Math.round(ry), hcx - Math.round(8 * s), n - 1, 0);
        addPath(hcx + Math.round(3 * s), cyMid + Math.round(ry), hcx + Math.round(8 * s), n - 1, 0);
        addPath(hcx, cyMid + Math.round(ry), hcx, n - 1, 0);
        for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const ax = Math.abs(dx) / rx, ay = Math.abs(dy) / ry;
          if (ax <= 1 && ay <= 1 && ax * 0.82 + ay * 0.65 <= 1.08) {
            const x = hcx + dx, y = cyMid + dy;
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            const rim = (ax > 0.88 || ay > 0.89 || ax * 0.82 + ay * 0.65 > 0.96);
            const stitch = !rim && (Math.abs(dx) === 0 || (Math.abs(dy) === Math.round(4 * s)) || (Math.abs(dx - dy) % Math.round(7 * s) === 0 && Math.abs(dx) > 1));
            bg[y * n + x] = rim ? O.fib[2] : stitch ? O.fib[1] : (dx + dy < -2 ? O.obs[2] : dx < 0 ? O.obs[1] : O.obs[0]);
            if (stitch || rim) seamPts.push([x, y]);
          }
        }
      } else if (corK === 'Orbital Node') {
        const rad = 8.4 * s;
        for (let k = 0; k < 4; k++) {
          const cx = k & 1 ? n - 2 : 1, cy = k < 2 ? 2 : n - 3;
          addPath(cx, cy, hcx, cyMid, 0);
          nodes.push([cx, cy]);
        }
        K.ell(g0, hcx, cyMid, rad, rad, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          const rib = Math.abs(nx) < 0.08 || Math.abs(ny) < 0.08 || Math.abs(r - 0.58) < 0.08;
          if (r > 0.87 || rib) { seamPts.push([x, y]); return r > 0.87 ? O.fib[2] : O.fib[1]; }
          return nx + ny < -0.35 ? O.obs[2] : nx + ny < 0.2 ? O.obs[1] : O.obs[0];
        });
      } else {
        // Data Spire: 3 beveled dark-obsidian server-comb tiers stitched with optic buses
        for (let k = 0; k < 3; k++) {
          const tw = Math.round((18 - k * 3) * s), th = Math.round(5.2 * s), ty = Math.round(hor - (k + 1) * (th + 1));
          const x0 = hcx - (tw >> 1);
          rect(g0, x0, ty, tw, th, O.obs[0]);
          rect(g0, x0 + 1, ty + 1, tw >> 1, th - 2, O.obs[1]);
          rect(g0, x0, ty, tw, 1, O.fib[2]);
          rect(g0, x0, ty + th - 1, tw, 1, O.obs[0]);
          rect(g0, x0, ty, 1, th, O.fib[1]);
          rect(g0, x0 + tw - 1, ty, 1, th, O.fib[1]);
          for (let q = x0 + 3; q < x0 + tw - 2; q += 4) {
            put(g0, q, ty + 2, O.fib[2]); seamPts.push([q, ty + 2]);
          }
        }
      }
      // Always include central optic core node
      nodes.push([hcx, cyMid]);

      const drones = Array.from({ length: 6 }, (_, i) => ({ ph: i * 1.05, rx: (9.5 + (i % 3) * 3.5) * s, ry: (5.5 + (i % 2) * 3.2) * s, sp: 1.5 + i * 0.24 }));
      const bursts = []; let bCnt = 0, surge = 0;

      return (t, dt) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          surge = 1;
          const tx = tp.x * n, ty = tp.y * n;
          for (let q = 0; q < 10; q++) {
            const an = q / 10 * TAU, spd = (8 + K.hash(bCnt + q, 1, seed) * 12) * s;
            bursts.push({ x: tx, y: ty, vx: Math.cos(an) * spd, vy: Math.sin(an) * spd, col: (q & 1) ? O.acc : O.fib[2], t0: t });
          }
          bCnt += 10;
        }
        surge = Math.max(0, surge - dt * 1.6);
        d.set(bg);

        // Tight pulsing optic core halo (keeps dark obsidian facets razor-crisp!)
        const cPulse = 0.72 + 0.28 * Math.sin(t * 5.2) + surge * 0.6;
        const hr = Math.round(4.2 * s), ihr2 = 1 / (hr * hr);
        for (let dy = -hr; dy <= hr; dy++) {
          const yy = cyMid + dy; if (yy < 0 || yy >= n) continue;
          const dy2 = dy * dy;
          for (let dx = -hr; dx <= hr; dx++) {
            const xx = hcx + dx; if (xx < 0 || xx >= n) continue;
            const r2 = (dx * dx + dy2) * ihr2;
            if (r2 < 1) { const k = 1 - r2; d[yy * n + xx] = addPk(d[yy * n + xx], O.fib[1], k * k * 0.42 * cPulse); }
          }
        }
        put(g, hcx, cyMid, WHITE); put(g, hcx - 1, cyMid, O.fib[2]); put(g, hcx + 1, cyMid, O.fib[2]);
        put(g, hcx, cyMid - 1, O.acc); put(g, hcx, cyMid + 1, O.acc);

        // Shimmering optic seam packets pulsing across obsidian hive
        const tStep = (t * 14) | 0;
        for (let i = 0; i < seamPts.length; i += 3) {
          if (((i + tStep) % 9) === 0 || surge > 0.45) {
            const [sx, sy] = seamPts[i];
            d[sy * n + sx] = surge > 0.55 ? WHITE : O.fib[3];
          }
        }

        // High-speed light packets racing along every fiber-optic strand
        for (let p = 0; p < paths.length; p++) {
          const pts = paths[p], L = pts.length;
          for (let m = 0; m < 2; m++) {
            const idx = Math.floor(((t * (1.2 + surge * 1.4) + p * 0.23 + m * 0.5) % 1) * L);
            const [px, py] = pts[idx];
            d[py * n + px] = WHITE;
            if (idx > 0) { const [px2, py2] = pts[idx - 1]; d[py2 * n + px2] = (p & 1) ? O.acc : O.fib[2]; }
          }
        }

        // Pulsing light nodes
        for (let i = 0; i < nodes.length; i++) {
          const [nx, ny] = nodes[i], gl = 0.5 + 0.5 * Math.sin(t * 4.5 + i * 1.2);
          const col = (i & 1) ? O.acc : O.fib[2];
          if (nx >= 1 && nx < n - 1 && ny >= 1 && ny < n - 1) {
            d[ny * n + nx] = gl > 0.65 || surge > 0.3 ? WHITE : col;
            d[ny * n + nx - 1] = addPk(d[ny * n + nx - 1], col, gl * 0.65);
            d[ny * n + nx + 1] = addPk(d[ny * n + nx + 1], col, gl * 0.65);
            d[(ny - 1) * n + nx] = addPk(d[(ny - 1) * n + nx], col, gl * 0.65);
            d[(ny + 1) * n + nx] = addPk(d[(ny + 1) * n + nx], col, gl * 0.65);
          }
        }

        // Hold & drag: live fiber-optic laser link from hive core to cursor
        const hold = inp.down && inp.inside, hx2 = inp.x * n, hy2 = inp.y * n;
        if (hold) {
          line(g, hcx, cyMid, Math.round(hx2), Math.round(hy2), (x, y, idx) => {
            if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = ((idx - tStep) & 3) === 0 ? WHITE : addPk(d[y * n + x], O.fib[2], 0.8);
          });
        }

        // Glowing optic-swarm cyber-bees with neon pulse trails
        drones.forEach((b, i) => {
          const a = t * b.sp * (1 + surge * 1.5) + b.ph;
          const bx = Math.round((hold ? hx2 : hcx) + Math.cos(a) * (hold ? 5 * s : b.rx));
          const by = Math.round((hold ? hy2 : cyMid) + Math.sin(a * 2) * (hold ? 3.5 * s : b.ry));
          const f = -Math.sin(a) < 0 ? -1 : 1, bc = (i & 1) ? O.acc : O.fib[2];
          put(g, bx + f, by, WHITE); put(g, bx, by, bc); put(g, bx - f, by, O.obs[2]); put(g, bx - 2 * f, by, O.fib[1]);
          put(g, bx - f, by - 1, ((t * 20 + i) | 0) & 1 ? O.fib[3] : O.acc);
        });

        // Digital spark bursts
        for (let i = bursts.length - 1; i >= 0; i--) {
          const p = bursts[i], a = t - p.t0;
          if (a > 0.55) { bursts.splice(i, 1); continue; }
          put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a), a < 0.18 ? WHITE : p.col);
        }
      };
    }

    // ---- Legendary 3: Moonlit Biolume ----
    const glwK = wpick(LR, [['Starlight Cyan', 1], ['Orchid Violet', 1], ['Lunar Gold', 1]]);
    const skyK = wpick(LR, [['Crescent Moon', 1], ['Starfall', 1], ['Aurora Mist', 1]]);
    const hivK = wpick(LR, [['Crystal Skep', 1], ['Lantern Box', 1], ['Hollow Tree', 1]]);
    T(g, 'Glow', glwK); T(g, 'Sky', skyK); T(g, 'Hive', hivK);

    const BIOS = {
      'Starlight Cyan': { g: ramp(['#104c6c', '#269cc4', '#6ee8ff', '#e4fcff']), fl: hx('#98f0ff'), ink: hx('#080c20') },
      'Orchid Violet': { g: ramp(['#521a68', '#a03ec4', '#ea8eff', '#fce6ff']), fl: hx('#ffb4e6'), ink: hx('#0e0820') },
      'Lunar Gold': { g: ramp(['#6c4e14', '#c89828', '#ffe06e', '#fff8d4']), fl: hx('#98f0d8'), ink: hx('#0a0e1e') },
    };
    const B = BIOS[glwK], hor = Math.round(n * 0.58), hcx = Math.round(n * 0.48), standTop = Math.round(n * 0.82);
    const bg = new Uint32Array(n * n), g0 = { n, d: bg };
    K.bands(g0, 0, hor, ramp(['#06091e', '#0c1232', '#141c46', '#1e2658']));
    // Dark forest silhouettes + midnight lawn
    for (let x = 0; x < n; x++) {
      const th = Math.round(4 * s + Math.abs(Math.sin(x * 0.25 + seed)) * 5 * s);
      rect(g0, x, hor - th, 1, th, hx('#0c142c'));
    }
    K.bands(g0, hor, n, ramp(['#0a1426', '#0e1c30', '#122438']));
    if (skyK === 'Crescent Moon') {
      const mx = Math.round(n * 0.78), my = Math.round(n * 0.18);
      for (let y = my - 4; y <= my + 4; y++) for (let x = mx - 4; x <= mx + 4; x++) {
        if (Math.hypot(x - mx, y - my) < 3.6 * s && Math.hypot(x - (mx + 1.5 * s), y - (my - 0.8 * s)) > 2.9 * s) put(g0, x, y, B.g[3]);
      }
    }
    // Glowing ground pool under hive
    K.glow(g0, hcx, standTop, 13 * s, B.g[1], 3, 0.45);
    // Hive silhouette
    let doorX = hcx, doorY = standTop - 2;
    if (hivK === 'Crystal Skep') {
      const rx = 7.5 * s, ry = 11.5 * s;
      for (let y = Math.round(standTop - ry); y < standTop; y++) {
        const v = (standTop - y) / ry, hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - v * v)));
        for (let x = hcx - hw; x <= hcx + hw; x++) {
          const facet = ((x - hcx) + (y - standTop)) % 4 === 0;
          Lr.d[y * n + x] = facet ? B.g[3] : Math.abs(x - hcx) < hw * 0.45 ? B.g[2] : B.g[1];
        }
      }
      K.commit(g0, Lr, B.ink);
      rect(g0, hcx - 1, standTop - 3, 3, 3, B.g[3]);
    } else if (hivK === 'Lantern Box') {
      const w = Math.round(16 * s), bh = Math.round(4.5 * s);
      for (let k = 0; k < 3; k++) {
        const bw = w - k * 2, y0 = standTop - (k + 1) * bh;
        rect(Lr, hcx - (bw >> 1), y0, bw, bh, hx('#1c2648'));
        rect(Lr, hcx - (bw >> 1), y0, 1, bh, hx('#3a4c84'));
        rect(Lr, hcx - (bw >> 1) + 2, y0 + 2, bw - 4, 1, B.g[2]);
      }
      // Glowing moonlight-rimmed pitched roof
      for (let r = 0; r < Math.round(5 * s); r++) {
        const rx0 = hcx - Math.round(8 * s) + r, rw = Math.round(16 * s) - 2 * r;
        rect(Lr, rx0, standTop - 3 * bh - r - 1, rw, 1, r === 0 ? B.g[2] : hx('#24325c'));
        put(Lr, rx0, standTop - 3 * bh - r - 1, hx('#4e68a8'));
      }
      K.commit(g0, Lr, B.ink);
      rect(g0, hcx - 3, standTop - 2, 6, 2, B.g[3]);
    } else {
      // Hollow Tree with moonlight rim + blazing bioluminescent comb cavity
      const tx = Math.round(n * 0.36); doorX = tx + Math.round(3 * s); doorY = Math.round(n * 0.56);
      const tw = Math.round(11 * s), tx0 = tx - Math.round(5 * s);
      rect(Lr, tx0, Math.round(n * 0.16), tw, n - Math.round(n * 0.16), hx('#18203c'));
      rect(Lr, tx0 + tw - 1, Math.round(n * 0.18), 1, n - Math.round(n * 0.18), hx('#425a96'));
      K.ell(Lr, tx, Math.round(n * 0.14), 14 * s, 7 * s, (x, y, nx, ny) => ny < -0.55 ? hx('#30447a') : hx('#121e3a'));
      K.commit(g0, Lr, B.ink);
      K.ell(g0, doorX, doorY, 3.8 * s, 5 * s, (x, y, nx, ny) => Math.hypot(nx, ny) < 0.48 ? B.g[3] : B.g[2]);
    }

    const stars = Array.from({ length: 18 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, hor - 3), ph: LR.range(0, TAU) }));
    const flowers = Array.from({ length: 9 }, (_, i) => ({ x: Math.round(LR.range(3, n - 4)), y: Math.round(LR.range(hor + 4, n - 3)), ph: i * 0.9 }));
    const sprites = Array.from({ length: 6 }, (_, i) => ({ P: LR.range(5, 8), off: LR.range(0, 12), ph: i * 1.1 }));
    const trails = [];
    return (t) => {
      const inp = g.input;
      for (const tp of inp.taps()) {
        const tx = cl(tp.x * n, 2, n - 3), ty = cl(tp.y * n, hor + 2, n - 3);
        if (flowers.length < 16) flowers.push({ x: Math.round(tx), y: Math.round(ty), ph: t });
        trails.push({ x: tx, y: ty, t0: t, big: 1 });
      }
      if (inp.down && inp.inside) { trails.push({ x: inp.x * n, y: inp.y * n, t0: t, big: 0 }); if (trails.length > 18) trails.shift(); }
      d.set(bg);
      if (skyK === 'Aurora Mist') {
        for (let x = 0; x < n; x++) {
          const ay = Math.round(n * 0.22 + Math.sin(x * 0.14 + t * 0.8) * 3.5 * s);
          for (let dy = -2; dy <= 2; dy++) if (ay + dy >= 0 && ay + dy < hor) d[(ay + dy) * n + x] = addPk(d[(ay + dy) * n + x], B.g[1], (1 - Math.abs(dy) / 3) * 0.45);
        }
      } else if (skyK === 'Starfall') {
        const cyc = (t * 0.8) % 2;
        if (cyc < 0.65) {
          const sx = Math.round(n * 0.2 + cyc * 24 * s), sy = Math.round(n * 0.12 + cyc * 10 * s);
          for (let j = 0; j < 4; j++) put(g, sx - j, sy - (j >> 1), j === 0 ? B.g[3] : B.g[2]);
        }
      }
      for (const st of stars) if (Math.sin(t * 2.8 + st.ph) > 0) put(g, st.x, st.y, B.g[3]);
      // Glowing blossoms
      for (const fl of flowers) {
        const gl = 0.65 + 0.35 * Math.sin(t * 3 + fl.ph);
        put(g, fl.x, fl.y, B.g[3]);
        put(g, fl.x - 1, fl.y, B.fl); put(g, fl.x + 1, fl.y, B.fl);
        if (fl.y + 1 < n) put(g, fl.x, fl.y + 1, B.g[0]);
        if (fl.y > 0) d[(fl.y - 1) * n + fl.x] = addPk(d[(fl.y - 1) * n + fl.x], B.g[2], gl * 0.45);
      }
      // Interactive bioluminescent trails
      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i], a = (t - tr.t0) / (tr.big ? 1.1 : 0.6);
        if (a >= 1) { trails.splice(i, 1); continue; }
        const rx = Math.round(tr.x), ry = Math.round(tr.y);
        if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addPk(d[ry * n + rx], B.g[3], (1 - a) * 0.85);
      }
      // Radiant starlight bees weaving between hive and flowers (or pointer!)
      const hold = inp.down && inp.inside;
      sprites.forEach((sp, k) => {
        const u = ((t + sp.off) / sp.P) % 1;
        const tgt = hold ? { x: inp.x * n + Math.cos(t * 3 + k) * 4 * s, y: inp.y * n + Math.sin(t * 4 + k) * 3 * s } : flowers[k % flowers.length];
        const f = Math.sin(u * Math.PI), mx = (doorX + tgt.x) / 2, my = Math.min(doorY, tgt.y) - 8 * s;
        const bx = Math.round((1 - f) * doorX + f * tgt.x + Math.sin(t * 3 + sp.ph) * 2), by = Math.round((1 - f) * doorY + f * tgt.y - Math.sin(f * Math.PI) * 6 * s);
        if (bx >= 1 && bx < n - 1 && by >= 1 && by < n - 1) {
          d[by * n + bx] = B.g[3];
          d[by * n + bx - 1] = addPk(d[by * n + bx - 1], B.g[2], 0.7);
          d[by * n + bx + 1] = addPk(d[by * n + bx + 1], B.g[2], 0.7);
          put(g, bx, by - 1, ((t * 16 + k) | 0) & 1 ? WHITE : B.fl);
        }
      });
    };
  }

  add({
    name: 'Beehive', countTraits: ["Light","Activity","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap to bloom a flower and summon bees; hold and drag to guide the swarm with a golden pollen trail.',
    recipe: 'A beehive in a sunlit garden: stacked painted boxes, a coiled straw skep, an open honeycomb cutaway, or an orchard tree hollow, with lavender, poppies, daisies or sunflowers. Tap to bloom a flower and summon bees; drag to lead the swarm.',
    make(R, U, g) {
      const leg = legOf(g, 'Beehive', ['Sky-Sail Spire', 'Optic Hive', 'Moonlit Biolume']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeBeehiveLeg(leg, g);
      const rf = rareOf(g, 'Beehive', 'Golden Honeycomb', 'Curious Bear Cub');
      T(g, 'Rare Find', rf.label);

      const { n, d } = g, s = n / 40, Lr = K.layer(n), seed = R.int(1, 999), ink = hx('#24180e'), DARK = hx('#1a1008');
      const rfBearSide = rf.tier === 2 ? (rf.R.bool() ? 1 : -1) : 1;
      const kind = g.home ? 'Box Hive' : wpick(R, [['Box Hive', 2.4], ['Skep', 2], ['Cutaway', 2], ['Tree Hollow', 2]]);
      const flowerK = g.home ? 'Lavender' : wpick(R, [['Lavender', 1.8], ['Poppies', 1.8], ['Daisies', 1.8], ['Sunflowers', 1.8], ['Mixed', 1.8]]);
      const timeK = g.home ? 'Morning' : wpick(R, [['Morning', 2.2], ['Noon', 2], ['Evening', 2], ['Autumn', 1.8]]);
      const gardenK = g.home ? 'Meadow' : wpick(R, [['Meadow', 2.2], ['Picket Fence', 2], ['Orchard', 1.8], ['Stone Wall', 1.8]]);
      const actK = g.home ? 'Foraging' : wpick(R, [['Foraging', 2.8], ['Honey Drip', 1.8], ['Queen Flight', 1.4], ['Butterflies', 1.6], ['Smoker Puff', 1.2]]);
      T(g, 'Hive', kind); T(g, 'Flowers', flowerK); T(g, 'Light', timeK); T(g, 'Garden', gardenK); T(g, 'Activity', actK);

      const C = HIVE_TIME[timeK];
      const hor = Math.round(n * 0.56), feet = Math.round(n * 0.88), standTop = Math.round(n * 0.82);
      const treeLeft = R.bool();
      const hcx = kind === 'Tree Hollow' ? Math.round(n * (treeLeft ? 0.3 : 0.7)) : Math.round(n * (g.home ? 0.44 : R.range(0.38, 0.56)));
      const sunSide = C.sunX < 0.5 ? -1 : 1;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };

      K.bands(g0, 0, hor, C.sky);
      const sx = n * C.sunX, sy = n * C.sunY;
      K.glow(g0, sx, sy, 9 * s, C.sun[0], 3, 0.35); K.ell(g0, sx, sy, 2.6 * s, 2.6 * s, C.sun[1]);

      // Far treeline
      for (let cx = -R.range(0, 4) * s; cx < n + 4 * s; cx += R.range(4, 7) * s) {
        const r = R.range(3, 5.5) * s, cy = hor - R.range(1, 3) * s;
        K.ell(g0, cx, cy, r, r, (x, y, nx, ny) => y >= hor ? 0 : ny < -0.55 && nx * sunSide > -0.2 ? C.far[1] : C.far[0]);
      }
      rect(g0, 0, hor - Math.round(2 * s), n, Math.round(2 * s), C.far[0]);

      // Garden backdrop features (Picket Fence / Stone Wall / Orchard bough)
      if (gardenK === 'Picket Fence') {
        const fy = hor - Math.round(4 * s), fc = timeK === 'Evening' ? hx('#e6d2c0') : hx('#f2efe6'), fsh = shade(fc, 0.75);
        rect(g0, 0, fy + 2, n, 1, fsh); rect(g0, 0, fy + Math.round(4 * s), n, 1, fsh);
        for (let x = 1; x < n; x += 3) {
          rect(g0, x, fy + 1, 2, Math.round(5.5 * s), fc); put(g0, x, fy, fc); rect(g0, x + 1, fy + 1, 1, Math.round(5.5 * s), fsh);
        }
      } else if (gardenK === 'Stone Wall') {
        const wy = hor - Math.round(3 * s), st = ramp(['#56545e', '#7c7880', '#a6a2a8']);
        for (let y = wy; y < hor + Math.round(2 * s); y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y === wy ? st[2] : ((x + (y & 2)) % 5 === 0 || (y - wy) % 2 === 0) ? st[0] : st[1];
        }
      }

      // Lawn
      for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) {
        const v = (y - hor) / (n - hor), b = v < 0.15 ? 2 : 1;
        bg[y * n + x] = K.hash(x >> 1, y, seed + 1) < 0.1 ? C.grass[b - 1] : K.hash(x, y, seed + 2) < 0.06 ? C.grass[b + 1] : C.grass[b];
      }

      // Hive shadow
      const shw = 11 * s;
      for (let y = standTop - Math.round(s); y < feet + 2 * s; y++) for (let x = 0; x < n; x++) {
        const dx = (x + 0.5 - hcx + sunSide * shw * 0.6) / shw, dy = (y + 0.5 - feet) / (2.4 * s);
        if (dx * dx + dy * dy < 1) bg[y * n + x] = shade(bg[y * n + x], 0.72);
      }

      let ex = hcx, ey = standTop - 2, boardL = hcx - 6 * s, boardR = hcx + 6 * s, boardY = standTop - 1;
      const lit = sunSide < 0, sideCell = (q, w) => (lit ? q === 0 : q === w - 1), shadeCell = (q, w) => (lit ? q >= w - Math.round(2 * s) : q < Math.round(2 * s));
      const box = (x0, y0, w, h, col, slot) => {
        const Tn = K.tones(hx(col));
        for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
          const q = x - x0, r = y - y0;
          Lr.d[y * n + x] = r === 0 ? Tn[4] : r === h - 1 ? Tn[1] : sideCell(q, w) ? Tn[3] : shadeCell(q, w) ? Tn[1] : Tn[2];
        }
        if (slot) { const sw = Math.round(5 * s), sy0 = y0 + Math.round(h * 0.45); rect(Lr, Math.round(x0 + (w - sw) / 2), sy0, sw, 1, Tn[0]); rect(Lr, Math.round(x0 + (w - sw) / 2), sy0 + 1, sw, 1, Tn[3]); }
      };

      let comb = null;
      if (kind === 'Tree Hollow') {
        // Gnarled sunlit orchard tree trunk + leafy canopy + glowing honeycomb hollow!
        const bark = ramp(['#3a2416', '#5a3a22', '#7e5636', '#a87850']);
        const leaf = timeK === 'Autumn' ? ramp(['#8e321c', '#cc5e24', '#ee9832']) : ramp(['#24562a', '#3a7c32', '#64a842']);
        const tw = Math.round(12 * s), tx0 = hcx - (tw >> 1);
        for (let y = Math.round(n * 0.14); y < feet + 2; y++) {
          const flare = y > standTop ? Math.round((y - standTop) * 0.6) : 0;
          for (let x = tx0 - flare; x < tx0 + tw + flare; x++) {
            if (x < 0 || x >= n) continue;
            const q = x - tx0;
            const bn = q < 2 ? (lit ? 3 : 0) : q > tw - 3 ? (lit ? 0 : 3) : (K.hash(x >> 1, y >> 1, seed) < 0.3 ? 1 : 2);
            Lr.d[y * n + x] = bark[bn];
          }
        }
        // Organic clustered orchard canopy boughs with leafy highlights & shade
        const sg = treeLeft ? 1 : -1;
        const clumps = [[0, 0.11, 9, 5.5], [sg * 8, 0.14, 7.5, 4.8], [-sg * 6, 0.18, 6.5, 4.5], [sg * 3, 0.21, 7, 4.2]];
        for (const [ox, ay, rx, ry] of clumps) {
          K.ell(Lr, hcx + ox * s, Math.round(n * ay), rx * s, ry * s, (x, y, nx, ny) => {
            const h = K.hash(x >> 1, y >> 1, seed + 5);
            return ny < -0.35 || (ny < 0 && h < 0.3) ? leaf[2] : ny > 0.35 || h > 0.78 ? leaf[0] : leaf[1];
          });
        }
        K.commit(g0, Lr, ink);
        // Dark hollow opening with golden comb peeking inside
        ex = hcx + (treeLeft ? Math.round(2 * s) : -Math.round(2 * s)); ey = Math.round(n * 0.58);
        K.ell(g0, ex, ey, 3.6 * s, 5 * s, DARK);
        K.ell(g0, ex, ey - 1, 2.4 * s, 3 * s, (x, y) => ((x + y) & 1) ? HONEY[3] : HONEY[2]);
        rect(g0, ex - 2, ey + Math.round(3.5 * s), 5, 1, bark[2]);
        boardL = ex - 3 * s; boardR = ex + 3 * s; boardY = ey + Math.round(3 * s);
      } else {
        const stW = Math.round(18 * s);
        rect(Lr, hcx - stW / 2, standTop, stW, Math.max(1, Math.round(1.2 * s)), hx('#6a4a2e'));
        for (const lx of [hcx - stW / 2 + 1, hcx + stW / 2 - 2 * s]) rect(Lr, lx, standTop, Math.round(1.5 * s), feet - standTop, hx('#4a321e'));
        K.commit(g0, Lr, ink);
        if (kind === 'Skep') {
          const rx = 7.5 * s, ry = 11 * s, base = standTop, straw = K.tones(hx('#d8a650'));
          for (let y = Math.round(base - ry); y < base; y++) {
            const v = (base - y) / ry, half = rx * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, v - 0.25) / 0.75, 2))) * (v < 0.25 ? 1 - (0.25 - v) * 0.3 : 1);
            for (let x = Math.round(hcx - half); x < hcx + half; x++) {
              const nx = (x + 0.5 - hcx) / half * -sunSide, coil = Math.floor((base - y) / (2 * s)), seam = ((base - y) % Math.round(2 * s)) === 0;
              const tn = nx > 0.35 ? 3 : nx > -0.45 ? 2 : 1;
              Lr.d[y * n + x] = seam ? straw[Math.max(0, tn - 1)] : (K.hash(x >> 1, coil, seed) < 0.15 ? straw[Math.max(0, tn - 1)] : straw[tn]);
            }
          }
          ex = hcx; ey = base - 1;
          K.commit(g0, Lr, ink);
          rect(g0, ex - 1.5 * s, ey - 2 * s, 3 * s, 2 * s + 1, DARK); rect(g0, ex - s, ey - 2.5 * s, 2 * s, 1, DARK);
          boardL = hcx - 6 * s; boardR = hcx + 6 * s; boardY = standTop - 1;
        } else {
          const cut = kind === 'Cutaway', W0 = Math.round((cut ? 23 : 18) * s) | 1, paint = g.home ? ['#f2eee4', '#a8cce6', '#f2d47a'] : [R.pick(PAINTS), R.pick(PAINTS), R.pick(PAINTS)];
          const nb = cut ? 2 : g.home ? 3 : R.int(2, 3), bh = Math.round(4.5 * s), floorY = standTop - Math.round(2 * s);
          const bw = W0 + Math.round(8 * s), wood = K.tones(hx('#c8965a'));
          boardL = Math.round(hcx - bw / 2); boardR = boardL + bw - 1; boardY = floorY;
          rect(Lr, boardL, floorY, bw, 1, wood[3]); rect(Lr, boardL + 1, floorY + 1, bw - 2, standTop - floorY - 1, wood[2]);
          let y = floorY, w = W0;
          for (let k = 0; k < nb; k++) {
            const h = cut && k === 0 ? Math.round(13 * s) : bh, x0 = Math.round(hcx - w / 2);
            y -= h; box(x0, y, w, h, paint[k % 3], !(cut && k === 0));
            if (cut && k === 0) comb = { x0: x0 + Math.round(1.5 * s), y0: y + Math.round(1.5 * s), w: w - 2 * Math.round(1.5 * s), h: h - Math.round(1.5 * s) - Math.round(2 * s) };
            if (k === 0) { ex = hcx; ey = floorY - 1; }
            if (k < nb - 1) w -= 2;
          }
          const ov = Math.round(2 * s), roofT = K.tones(hx(g.home ? '#b8705a' : R.pick(['#8a9a94', '#b8705a', '#7a8aa8', '#a85a4a']))), x0 = Math.round(hcx - w / 2) - ov, rw = w + 2 * ov;
          if (g.home || nb < 3 || R.bool(0.7)) {
            const half = rw / 2, rh = Math.round(half * 0.62), gab = K.tones(hx(paint[0]));
            for (let r = 0; r <= rh; r++) {
              const hw = half * (1 - r / (rh + 1)), yy = y - 1 - r;
              for (let x = Math.round(hcx - hw); x < Math.round(hcx + hw); x++) {
                const e = Math.min(x + 0.5 - (hcx - hw), hcx + hw - x - 0.5), left = x + 0.5 < hcx;
                Lr.d[yy * n + x] = e < 2.2 * s || r === 0 ? (left === lit ? roofT[3] : roofT[1]) : gab[2];
              }
            }
            rect(Lr, hcx - 1, y - 1 - Math.round(rh * 0.45), 2, 1, DARK);
            rect(Lr, x0, y - 1, rw, 1, roofT[2]);
          } else {
            const rh = Math.round(2.5 * s);
            for (let r = 0; r < rh; r++) rect(Lr, x0, y - rh + r, rw, 1, r === 0 ? roofT[4] : r === rh - 1 ? roofT[1] : roofT[2]);
          }
          K.commit(g0, Lr, ink);
          const sh2 = s > 1.1 ? 2 : 1; rect(g0, Math.round(hcx - W0 / 2) + Math.round(3 * s), floorY - sh2, W0 - Math.round(6 * s), sh2, DARK);
        }
      }

      // Overhanging orchard blossom branch in top corner if Orchard
      if (gardenK === 'Orchard' && kind !== 'Tree Hollow') {
        const bx = C.sunX < 0.5 ? n - 1 : 0, sg = bx ? -1 : 1;
        const lf = timeK === 'Autumn' ? hx('#c85a24') : hx('#387430'), bl = timeK === 'Autumn' ? hx('#f2b642') : hx('#fce4ec');
        line(g0, bx, Math.round(n * 0.14), bx + sg * Math.round(13 * s), Math.round(n * 0.08), hx('#4a301e'));
        K.ell(g0, bx + sg * Math.round(9 * s), Math.round(n * 0.08), 7 * s, 4 * s, (x, y) => K.hash(x, y, seed + 9) < 0.25 ? bl : lf);
      }

      // Flowers
      const heads = [], kinds = flowerK === 'Mixed' ? ['Lavender', 'Poppies', 'Daisies', 'Sunflowers'] : [flowerK];
      const LAV = ramp(['#4a3e9a', '#8a6ad0', '#c49ae6']), POP = ramp(['#8a1e1a', '#d83a2a', '#f26a4a']), DAI = ramp(['#c8ccd8', '#f4f4f0']), SUNF = ramp(['#c88418', '#f6c22a', '#ffe678']), CEN = hx('#f2c230'), STEM = hx('#2e6a2a');
      const plants = [], clear = (kind === 'Cutaway' ? 13 : kind === 'Tree Hollow' ? 9 : 11) * s;
      for (let k = 0; k < Math.round(16 * s); k++) {
        const fx = R.range(1, n - 2), near = R.range(0, 1), fy = Math.round(hor + 3 * s + near * (n - hor - 3 * s));
        if (Math.abs(fx - hcx) < clear && fy < feet + 3 && fy > standTop - 16 * s) continue;
        plants.push({ x: Math.round(fx), y: fy, k: R.pick(kinds), h: Math.round((3 + near * 5) * s), big: near > 0.52, sway: R.range(0, TAU) });
      }
      plants.sort((a, b) => a.y - b.y);
      for (const p of plants) heads.push({ x: p.x, y: p.y - p.h - 1 });

      const bees = Array.from({ length: R.int(5, 7) }, () => ({ P: R.range(7, 11), off: R.range(0, 20), side: R.sign(), loop: R.bool(0.6) }));
      const walkers = Array.from({ length: g.home ? 5 : R.int(3, 5) }, () => ({ u: R.range(0, 1), sp: R.range(0.15, 0.4), ph: R.range(0, TAU) }));
      const bflies = actK === 'Butterflies' ? Array.from({ length: 2 }, () => ({ x: R.range(5, n - 5), y: R.range(hor - 4, n - 5), ph: R.range(0, TAU), col: hx(R.pick(['#ff94bc', '#88d4f8', '#ffe066'])) })) : [];
      const clouds = timeK === 'Noon' ? Array.from({ length: 2 }, (_, i) => ({ x: R.range(0, n), y: n * (0.1 + i * 0.1), w: R.range(5, 8) * s })) : [];
      const leaves = timeK === 'Autumn' ? Array.from({ length: 6 }, () => ({ x: R.range(0, n), y: R.range(0, n), sp: R.range(4, 7) * s, ph: R.range(0, TAU), col: hx(R.pick(['#d85828', '#f0a630', '#b43422'])) })) : [];
      const sent = [], pollen = [];
      let tapC = 0;

      const drawBee = (x, y, vx, flying, t, k, queen = false) => {
        x = Math.round(x); y = Math.round(y);
        const f = vx < 0 ? -1 : 1;
        put(g, x + f, y, BEE.head); put(g, x, y, queen ? hx('#ffe670') : BEE.body); put(g, x - f, y, BEE.band); put(g, x - 2 * f, y, BEE.body);
        if (queen) { put(g, x - 3 * f, y, BEE.band); put(g, x + f, y - 1, hx('#ffe670')); }
        if (flying) { const up = ((t * 20 + k * 3) | 0) & 1; put(g, x - f, y - 1, BEE.wing); if (up) put(g, x, y - 1, BEE.wing); else put(g, x - 2 * f, y - 1, BEE.wing2); }
        else put(g, x - f, y - 1, ((t * 2 + k) | 0) % 5 === 0 ? BEE.wing : BEE.wing2);
      };
      const legFn = (p0, p1, v, sd, loop, k) => {
        const mx = (p0.x + p1.x) / 2, my = Math.min(p0.y, p1.y) - Math.abs(p1.x - p0.x) * 0.3 - 5 * s, iv = 1 - v;
        const cx = mx + sd * 4 * s, cy = my;
        let x = iv * iv * p0.x + 2 * iv * v * cx + v * v * p1.x, y = iv * iv * p0.y + 2 * iv * v * cy + v * v * p1.y;
        let vx = 2 * iv * (cx - p0.x) + 2 * v * (p1.x - cx);
        if (loop) { const lv = (v - 0.3) / 0.4; if (lv > 0 && lv < 1) { const a = lv * TAU, r = 3.2 * s, dr = vx < 0 ? -1 : 1; x += Math.sin(a) * r * dr; y -= (1 - Math.cos(a)) * r; vx = Math.cos(a) * dr * 10 + vx * 0.2; } }
        return { x: x + Math.sin(v * 31 + k) * 0.5, y: y + Math.cos(v * 23 + k) * 0.5, vx };
      };
      const tripAt = (u, a, b, sd, loop, t, k) => {
        if (u < 0.32) return { ...legFn(a, b, u / 0.32, sd, loop, k), fly: true };
        if (u < 0.58) { const hop = Math.sin(t * 9 + k) > 0.8 ? -1 : 0; return { x: b.x + (k & 1 ? 1 : -1), y: b.y + hop, vx: (k & 1) ? 1 : -1, fly: hop < 0, rest: true }; }
        if (u < 0.9) return { ...legFn(b, a, (u - 0.58) / 0.32, -sd, loop, k), fly: true };
        return null;
      };
      const trip = (u, a, b, sd, loop, t, k) => {
        const p = tripAt(u, a, b, sd, loop, t, k); if (!p) return;
        if (p.fly && !p.rest) for (let j = 2; j <= 8; j += 2) { const q = tripAt(u - j * 0.006, a, b, sd, loop, t, k); if (q && !q.rest) { const xx = Math.round(q.x), yy = Math.round(q.y); if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], WHITE, 0.42 - j * 0.04); } }
        drawBee(p.x, p.y, p.vx, p.fly, t, k);
      };

      // Precomputed cutaway hex comb
      let hexes = null;
      if (comb) {
        const H = s > 1.1 ? { P: 6, Q: 4, top: -2, hw: [0, 2, 2, 2, 0] } : { P: 4, Q: 3, top: -1, hw: [0, 1, 1, 0] };
        hexes = new Int32Array(comb.w * comb.h).fill(-1);
        for (let y = 0; y < comb.h; y++) for (let x = 0; x < comb.w; x++) {
          const yy = y - H.top, j0 = Math.floor(yy / H.Q);
          for (let j = j0 - 1; j <= j0 + 1; j++) {
            const cy = j * H.Q - H.top, ox = (j & 1) ? H.P / 2 : 0, k = y - cy - H.top; if (k < 0 || k >= H.hw.length) continue;
            const i = Math.round((x - ox - (comb.w % H.P) / 2) / H.P), cx = i * H.P + ox + (comb.w % H.P) / 2, dx = x - cx, dy = y - cy;
            if (Math.abs(dx) > H.hw[k]) continue;
            hexes[y * comb.w + x] = ((j + 8) * 64 + i + 32) * 4 + (dy === (H.P > 4 ? -1 : 0) && dx <= 0 && dx >= -1 ? 1 : 0) + (dy > 0 && dx > 0 ? 2 : 0);
          }
        }
      }

      return (t) => {
        const inp = g.input;
        for (const tp of inp.taps()) {
          const tx = cl(tp.x * n, 2, n - 3), ty = cl(tp.y * n, 2, n - 3);
          const onHive = Math.hypot(tx - hcx, ty - (standTop - 8 * s)) < 10 * s;
          if (onHive) {
            // Tap hive -> excited bee burst + golden pollen puff!
            for (let q = 0; q < 3; q++) {
              const ax = cl(hcx + (K.hash(tapC + q, 1, seed) - 0.5) * n * 0.7, 3, n - 4);
              const ay = cl(hor + K.hash(tapC + q, 2, seed) * (n - hor - 4), 4, n - 4);
              sent.push({ t0: t, x: ax, y: ay, sd: q & 1 ? 1 : -1 });
            }
          } else {
            // Tap grass -> bloom a fresh flower right there + summon 2 eager bees!
            if (ty >= hor + 2 && plants.length < 28) {
              const fk = kinds[Math.floor(K.hash(tapC, 3, seed) * kinds.length) % kinds.length];
              const ph = Math.round(4 * s);
              const np = { x: Math.round(tx), y: Math.min(n - 2, Math.round(ty + ph)), k: fk, h: ph, big: true, sway: K.hash(tapC, 4, seed) * TAU };
              plants.push(np); heads.push({ x: np.x, y: np.y - np.h - 1 });
            }
            sent.push({ t0: t, x: tx, y: ty, sd: 1 });
            sent.push({ t0: t - 0.25, x: tx, y: ty, sd: -1 });
          }
          for (let q = 0; q < 10; q++) pollen.push({ x: tx + (K.hash(tapC + q, 5, seed) - 0.5) * 6, y: ty + (K.hash(tapC + q, 6, seed) - 0.5) * 6, vx: (K.hash(tapC + q, 7, seed) - 0.5) * 11, vy: -6 - K.hash(tapC + q, 8, seed) * 7, t0: t });
          tapC += 10;
          while (sent.length > 14) sent.shift();
        }
        // Hold & drag: leave sparkling golden pollen ribbon & guide a swirling escort of bees!
        const hold = inp.down && inp.inside, px = inp.x * n, py = inp.y * n;
        if (hold) {
          pollen.push({ x: px, y: py, vx: 0, vy: -2, t0: t });
          pollen.push({ x: px + Math.cos(t * 9) * 2, y: py + Math.sin(t * 9) * 2, vx: 0, vy: -1.5, t0: t });
          if (pollen.length > 30) pollen.splice(0, pollen.length - 30);
        }

        d.set(bg);
        // Fluffy noon clouds
        for (const cld of clouds) {
          const cx = ((cld.x + t * 1.4 * s) % (n + 14) + n + 14) % (n + 14) - 7;
          K.ell(g, cx, cld.y, cld.w * 0.6, cld.w * 0.28, (x2, y2) => y2 < hor - 4 ? WHITE : 0);
        }
        // Cutaway honeycomb animation
        if (comb) {
          const { x0, y0, w, h } = comb;
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const v = hexes[y * w + x], i = (y0 + y) * n + x0 + x;
            if (v < 0) { d[i] = WAX[2]; continue; }
            const id = v >> 2, ph = (t / 24 + K.hash(id, 1, seed)) % 1.3;
            d[i] = ph < 0.3 ? (v & 2 ? shade(HONEY[0], 0.75) : HONEY[0]) : ph < 1.05 ? ((v & 1) && ph > 0.5 ? HONEY[3] : v & 2 ? HONEY[1] : HONEY[2]) : (v & 1 ? WAX[1] : WAX[0]);
          }
          rect(g, x0, y0 - 1, w, 1, hx('#8a6a42'));
          for (let k = 0; k < (s > 1.1 ? 3 : 2); k++) { const u = (t * 0.03 + K.hash(k, 3, seed)) % 1, bx = x0 + 2 + ((K.hash(k, 4, seed) * w + Math.sin(t * 0.6 + k) * 3 + u * w) % (w - 4)), by = y0 + 2 + K.hash(k, 5, seed) * (h - 3); drawBee(bx, by, Math.cos(t * 0.6 + k), false, t, k); }
        }
        // Honey Drip chase activity
        if (actK === 'Honey Drip') {
          const df = (t * 0.45) % 1;
          const dx = ex + Math.round(2 * s), dy = Math.round(ey + 1 + df * 5 * s);
          put(g, dx, ey + 1, HONEY[3]);
          put(g, dx, dy, HONEY[3]); put(g, dx, Math.min(n - 1, dy + 1), HONEY[2]);
        }
        // Beekeeper Smoker Puff chase activity
        if (actK === 'Smoker Puff') {
          for (let k = 0; k < 4; k++) {
            const pf = (t * 0.35 + k * 0.25) % 1;
            const smX = Math.round(hcx + (k & 1 ? 8 : -8) * s + Math.sin(pf * 6 + k) * 2 * s);
            const smY = Math.round(standTop - 6 * s - pf * 16 * s);
            if (smY > 1) K.ell(g, smX, smY, (1.2 + pf * 2) * s, (1 + pf * 1.4) * s, (x2, y2) => mix(d[y2 * n + x2], hx('#eef4fc'), (1 - pf) * 0.5));
          }
        }
        // Flowers nodding in the breeze
        for (const p of plants) {
          const sw = Math.round(Math.sin(t * 1.3 + p.sway) * 0.6), top = p.y - p.h;
          for (let y = top + 1; y <= p.y; y++) put(g, p.x + (y < top + p.h / 2 ? sw : 0), y, STEM);
          const hx2 = p.x + sw;
          if (p.k === 'Lavender') { for (let j = 0; j < (p.big ? 4 : 3) * s; j++) { put(g, hx2, top - j + 1, LAV[(j & 1) + 1]); if (j % 2 === 0 && p.big) { put(g, hx2 - 1, top - j + 1, LAV[0]); put(g, hx2 + 1, top - j + 1, LAV[1]); } } }
          else if (p.k === 'Poppies') { if (p.big) { rect(g, hx2 - 1, top - 1, 3, 2, POP[1]); put(g, hx2 - 1, top - 1, POP[2]); put(g, hx2 + 1, top, POP[0]); put(g, hx2, top - 1, hx('#2a1a1a')); } else { put(g, hx2, top, POP[1]); put(g, hx2 + 1, top, POP[0]); } }
          else if (p.k === 'Sunflowers') {
            if (p.big) {
              rect(g, hx2 - 1, top - 1, 3, 3, SUNF[1]); put(g, hx2 - 1, top - 1, SUNF[2]); put(g, hx2 + 1, top + 1, SUNF[0]); put(g, hx2, top, hx('#422410'));
            } else { put(g, hx2 - 1, top, SUNF[1]); put(g, hx2 + 1, top, SUNF[1]); put(g, hx2, top - 1, SUNF[2]); put(g, hx2, top, hx('#422410')); }
          } else { if (p.big) { put(g, hx2 - 1, top, DAI[1]); put(g, hx2 + 1, top, DAI[0]); put(g, hx2, top - 1, DAI[1]); put(g, hx2, top + 1, DAI[0]); } put(g, hx2, top, CEN); }
        }
        // Landing board walkers
        const bl = boardL + 2, br = boardR - 2;
        walkers.forEach((wk, k) => {
          const u = (wk.u + t * wk.sp * 0.05 + 0.08 * Math.sin(t * 0.7 + wk.ph)) % 1, x = bl + (0.5 - 0.5 * Math.cos(u * TAU)) * (br - bl);
          drawBee(x, boardY, Math.sin(u * TAU) >= 0 ? 1 : -1, false, t, k + 30);
        });
        // Foragers + door guards + user-sent bees + drag-guided swarm
        const door = { x: ex, y: ey - 1 };
        bees.forEach((b, k) => {
          if (hold && k < 4) {
            const a = t * (3.2 + k * 0.5) + k * 1.6;
            drawBee(px + Math.cos(a) * (4 + k * 1.2) * s, py + Math.sin(a * 1.3) * (3 + k * 0.7) * s, -Math.sin(a), true, t, k);
            return;
          }
          const cyc = (t + b.off) / b.P, j = Math.floor(cyc), u = cyc - j, h = heads[Math.floor(K.hash(k, j, seed) * heads.length) % Math.max(1, heads.length)];
          if (h) trip(u, door, h, b.side, b.loop && K.hash(k, j, seed + 7) < 0.7, t, k);
        });
        // Queen Flight chase
        if (actK === 'Queen Flight') {
          const qa = t * 0.9, qx = n * 0.5 + Math.cos(qa) * n * 0.34, qy = n * 0.28 + Math.sin(qa * 2) * n * 0.1;
          for (let j = 1; j <= 4; j++) { const pa = qa - j * 0.12; put(g, Math.round(n * 0.5 + Math.cos(pa) * n * 0.34), Math.round(n * 0.28 + Math.sin(pa * 2) * n * 0.1), hx('#ffe878')); }
          drawBee(qx, qy, -Math.sin(qa), true, t, 77, true);
        }
        // Butterflies chase
        for (const bf of bflies) {
          const bx = Math.round(bf.x + Math.sin(t * 1.4 + bf.ph) * 6 * s), by = Math.round(bf.y + Math.cos(t * 2.2 + bf.ph) * 3 * s);
          const fl = ((t * 10 + bf.ph) | 0) & 1;
          put(g, bx, by, ink); put(g, bx - 1, by - fl, bf.col); put(g, bx + 1, by - fl, bf.col);
        }
        // Autumn falling leaves
        for (const lf of leaves) {
          const lx = Math.round(((lf.x + t * 2.5 + Math.sin(t * 2 + lf.ph) * 2) % n + n) % n);
          const ly = Math.round((lf.y + t * lf.sp) % n);
          put(g, lx, ly, lf.col);
        }
        for (let k = 0; k < 2; k++) { const a = t * (1.6 + k * 0.5) + k * 2.6; drawBee(ex + Math.cos(a) * (5 + 2 * k) * s, ey - (4 + 2 * k) * s + Math.sin(a * 2) * 1.5 * s, -Math.sin(a), true, t, k + 20); }
        for (let i = sent.length - 1; i >= 0; i--) {
          const e = sent[i], u = (t - e.t0) / 5.5;
          if (u >= 0.9) { sent.splice(i, 1); continue; }
          trip(u, door, e, e.sd || 1, true, t, 40 + i);
        }
        // Golden pollen sparkles
        for (let i = pollen.length - 1; i >= 0; i--) {
          const p = pollen[i], a = t - p.t0;
          if (a > 0.6) { pollen.splice(i, 1); continue; }
          put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a), a < 0.25 ? hx('#fff4b8') : hx('#f6c238'));
        }
        // Rare Find Tier 1: glistening Golden Honeycomb medallion & nectar drips on hive front
        if (rf.tier === 1) {
          const hx0 = Math.round(ex), hy0 = Math.round(ey - Math.round(4 * s));
          const gl = ((t * 5) | 0) % 4;
          // 5x4 hex-studded golden comb patch with bright wax rim
          for (let dy = -1; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) === 2 && (dy === -1 || dy === 2)) continue;
            const cell = ((dx + dy) & 1) === 0;
            put(g, hx0 + dx, hy0 + dy, cell ? HONEY[3] : HONEY[2]);
          }
          put(g, hx0 - 1 + (gl & 1), hy0 - 1 + ((gl >> 1) & 1), hx('#fff8d4'));
          // Slow dripping golden drop
          const df = (t * 0.65) % 1;
          put(g, hx0 + 1, Math.min(n - 2, hy0 + 3 + Math.round(df * 4 * s)), HONEY[3]);
          put(g, hx0 - 1, Math.min(n - 2, hy0 + 3 + Math.round(((df + 0.5) % 1) * 3 * s)), HONEY[4]);
        }
        // Rare Find Tier 2: Secret Curious Bear Cub peeking up from bottom corner!
        if (rf.tier === 2) {
          const bx = hcx > n * 0.5 ? Math.round(n * 0.16) : Math.round(n * 0.84);
          const peek = Math.round(Math.sin(t * 1.4) * 0.6);
          const by = n - 2 + peek;
          const b1 = hx('#5e3820'), b2 = hx('#865432'), b3 = hx('#b88254'), bSn = hx('#e4c094');
          const blink = ((t * 0.55) % 4) > 3.7;
          // Rounded head & shoulders
          rect(g, bx - 3, by - 5, 7, 6, b2);
          rect(g, bx - 4, by - 2, 9, 4, b1);
          rect(g, bx - 3, by - 2, 7, 3, b2);
          // Cute round ears
          rect(g, bx - 4, by - 6, 2, 2, b1); put(g, bx - 3, by - 6, b3);
          rect(g, bx + 3, by - 6, 2, 2, b1); put(g, bx + 3, by - 6, b3);
          // Pale snout & dark button nose
          rect(g, bx - 1, by - 3, 3, 2, bSn);
          put(g, bx, by - 3, ink);
          // Blinking eyes looking toward the hive
          const look = hcx > bx ? 1 : -1;
          put(g, bx - 2, by - 4, blink ? b1 : ink);
          put(g, bx + 2, by - 4, blink ? b1 : ink);
          if (!blink) { put(g, bx - 2 + (look > 0 ? 0 : 0), by - 5, b3); }
          // Curious little paw waving gently toward hive
          const pawX = bx + (hcx > bx ? 4 : -4), pawY = by - 3 + (((t * 3) | 0) & 1);
          rect(g, pawX, pawY, 2, 2, b1); put(g, pawX + (hcx > bx ? 1 : 0), pawY, b3);
          void rfBearSide;
        }
      };
    },
  });
})();

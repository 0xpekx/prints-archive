// Daily issue: from collections-replacements/lab/public/js/p85-autumn-days.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Autumn Days: small autumn moments seen close, each with one warm light in a cool autumn air:
// coals in a street roaster, a low sun behind lake mist, golden hour over the fields.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Autumn Days' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, line, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pal = a => a.map(hx);
  const step = (v, k) => Math.round(v * k) / k;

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
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  // Vertical gradient through a ramp, dithered only between neighbouring steps.
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1;
    const ya = Math.max(0, y0), yb = Math.min(n, y1), span = Math.max(1, y1 - y0);
    for (let y = ya; y < yb; y++) {
      const v = (y - y0 + 0.5) / span * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      for (let x = 0; x < n; x++) d[y * n + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  function over(g, L) { const { d } = g, s = L.d; for (let i = 0; i < s.length; i++) if (s[i]) d[i] = s[i]; }
  function rim(L, dx, dy, f) {
    const { n, d } = L, out = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x; if (!d[i]) continue;
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= n || yy >= n || !d[yy * n + xx]) out.push(i);
    }
    for (const i of out) d[i] = f(d[i], i);
  }
  function halo(n, cx, cy, r, steps = 4, sy = 1) {
    const idx = [], w = [];
    const y0 = Math.max(0, Math.floor(cy - r * sy)), y1 = Math.min(n - 1, Math.ceil(cy + r * sy));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = 1 - Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / sy) / r;
      if (v > 0) { idx.push(y * n + x); w.push(Math.ceil(v * steps) / steps); }
    }
    return { idx: Int32Array.from(idx), w: Float32Array.from(w) };
  }
  function shine(g, H, col, a) {
    if (a <= 0.01) return;
    const { d } = g, { idx, w } = H;
    for (let k = 0; k < idx.length; k++) d[idx[k]] = mix(d[idx[k]], col, w[k] * a);
  }
  // Fast squared-distance soft puff (no Math.hypot per pixel).
  function puff(g, cx, cy, r, col, a) {
    if (a <= 0.02 || r < 0.5) return;
    const { n, d } = g, r2 = r * r, core2 = r2 * 0.36;
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const a2 = a * 0.5;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const i = row + x;
        d[i] = mix(d[i], col, d2 < core2 ? a : a2);
      }
    }
  }
  // Fast elliptical ring outline (no Math.hypot per pixel).
  function ring(g, cx, cy, rx, ry, col, a) {
    if (a <= 0.02 || rx < 0.8 || ry < 0.5) return;
    const { n, d } = g;
    const irx2 = 1 / (rx * rx), iry2 = 1 / (ry * ry);
    const thick = Math.max(1.05 / Math.max(1, ry), 1.2 / Math.max(1, rx));
    const inn = Math.max(0, 1 - thick), inn2 = inn * inn;
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
    const aTop = a * 0.6;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy * iry2, row = y * n, aa = y + 0.5 < cy ? aTop : a;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, v2 = dx * dx * irx2 + dy2;
        if (v2 <= 1 && v2 > inn2) { const i = row + x; d[i] = mix(d[i], col, aa); }
      }
    }
  }
  function stampInk(g, s, x, y, map, ink) {
    const all = () => ink;
    K.blit(g, s, x - 1, y, all); K.blit(g, s, x + 1, y, all); K.blit(g, s, x, y - 1, all); K.blit(g, s, x, y + 1, all);
    K.blit(g, s, x, y, map);
  }
  // Fast row-scoped commit of a sparse layer with 1-cell outline (avoids scanning empty sky/ground).
  function commitRows(g, L, ink, y0, y1) {
    const { n, d } = g, s = L.d;
    const ya = Math.max(0, y0), yb = Math.min(n - 1, y1);
    for (let y = ya; y <= yb; y++) {
      const r = y * n;
      for (let x = 0; x < n; x++) {
        const i = r + x;
        if (s[i]) continue;
        if ((x > 0 && s[i - 1]) || (x + 1 < n && s[i + 1]) || (y > 0 && s[i - n]) || (y + 1 < n && s[i + n])) d[i] = ink;
      }
    }
    for (let y = ya; y <= yb; y++) {
      const r = y * n;
      for (let x = 0; x < n; x++) { const c = s[r + x]; if (c) d[r + x] = c; }
    }
  }

  // ================================================================ 1. CHESTNUT ROASTER
  const CR_HOURS = {
    Evening: { sky: pal(['#0c1028', '#121834', '#1a2042', '#242850', '#30305a', '#3e3862']), amb: hx('#161c3a'), lit: 0.5 },
    Dusk: { sky: pal(['#1a1a3c', '#24244e', '#33305e', '#463a68', '#62466e', '#844f6e']), amb: hx('#222450'), lit: 0.62 },
    Midnight: { sky: pal(['#06081a', '#0a0e24', '#0f142e', '#151a38', '#1b1f40']), amb: hx('#0c1026'), lit: 0.36 },
    'Amber Fog': { sky: pal(['#1a1826', '#262230', '#382e38', '#4e3c40', '#664c46', '#7e5c4c']), amb: hx('#28202c'), lit: 0.56 },
  };
  const CR_IRON = pal(['#110d16', '#1c1622', '#2a222e', '#3c303a', '#584640', '#7a5e4c']);
  const CR_COAL = pal(['#2a0a0c', '#5c160c', '#9e2c10', '#d9541a', '#ff8e2e', '#ffc860', '#fff0c4']);
  const CR_NUT = pal(['#200e0e', '#44190f', '#6c2e16', '#924822', '#c07a46']);
  const CR_FLESH = pal(['#a87634', '#dcb260', '#f8e0a0']);
  const CR_PAPER = {
    Newsprint: pal(['#34303a', '#5c5658', '#8a8278', '#b8ae98', '#ddd2b8']),
    Kraft: pal(['#2e1e1c', '#5a3a26', '#8a5e38', '#b88a52', '#dcb478']),
    Striped: pal(['#3a2026', '#8a2c26', '#c8b49a', '#e8d8bc', '#b8402e']),
    'Red Check': pal(['#38161a', '#8c2824', '#c84232', '#e8d6b8', '#f4ead4']),
  };
  const CR_FRONTS = [['#2a1c2a', '#3a2632', '#4c3038'], ['#1e2230', '#283040', '#343c4c'], ['#22261e', '#2e3428', '#3c4232'], ['#2c2224', '#3a2e2e', '#4a3a38']];
  const CR_GLASS = pal(['#7a4420', '#c07a34', '#e8a850']);
  const CR_LAMP = pal(['#c8843a', '#ffc870', '#ffe4a8']);
  const NUT_SHUT = K.spr(['..a..', '.ahb.', 'aabbc', 'bbbcc', '.ddd.']);
  const NUT_OPEN = K.spr(['..a..', '.fFb.', 'afFbc', 'bbbcc', '.ddd.']);
  const NUT_SMALL = K.spr(['afb', 'bFc']);

  // Helper: draw pointed paper cone (narrower & crisper diagonal horn silhouette)
  function drawCone(L, cx, top, h, w, paperK, PP, ls) {
    for (let r = 0; r < h; r++) {
      const half = Math.max(0.25, w * (1 - r / (h - 0.2)));
      const tilt = Math.round((r / h) * 1.1 * ls);
      const x0 = Math.round(cx + tilt - half), x1 = Math.round(cx + tilt + half - 0.05);
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - (cx + tilt)) / (w + 0.4);
        const fold = Math.abs((x - cx) * 0.85 + r * 0.5 - 2.1) < 0.48;
        let col;
        if (paperK === 'Striped') col = (((x - cx + r + 20) >> 1) & 1) ? PP[4] : (nx * ls > 0.15 ? PP[3] : PP[2]);
        else if (paperK === 'Red Check') col = ((((x - cx + 20) >> 1) + ((r + 20) >> 1)) & 1) ? PP[2] : PP[3];
        else col = nx * ls > 0.3 ? PP[4] : nx * ls > -0.3 ? PP[3] : PP[2];
        if (fold && paperK !== 'Striped' && paperK !== 'Red Check') col = PP[1];
        if (r === 0) col = PP[4];
        put(L, x, top + r, col);
      }
    }
  }

  // ---- Chestnut Roaster: Legendary renderers (3 transformative worlds)
  function makeCRLegendary(leg, g) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const cx = 24 + LR.int(-2, 2), yT = 28, yB = 45, hw = 11, x0 = cx - hw, x1 = cx + hw;
    const pcx = cx + 0.5, pcy = yT - 0.5, prx = hw + 3, pry = 3.6;

    if (leg.id === 0) {
      // ---- Legendary 1: Chrome Crucible (Metal — Quicksilver Mirror: liquid chrome ripples reflecting bright neon sky bands on dark steel)
      const bandK = LR.pick(['Synth Cyan', 'Hyper Magenta', 'Solar Amber']);
      const vesK = LR.pick(['Liquid Drum', 'Mirror Cauldron']);
      const horK = LR.pick(['Neon Skyway', 'Eclipse Arch']);
      T(g, 'Sky Band', bandK); T(g, 'Vessel', vesK); T(g, 'Horizon', horK);
      const STEEL = pal(['#070a14', '#101628', '#1e2a44', '#384c70', '#708cb4', '#bfd4f0', '#f6fbff']);
      const BM = {
        'Synth Cyan': { hi: hx('#82f6ff'), mid: hx('#20b8f0'), low: hx('#10487c'), acc: hx('#e048d8'), core: pal(['#2c0e3a', '#7c1e82', '#dc46b8', '#ff9268', '#ffe090', '#fffce0']) },
        'Hyper Magenta': { hi: hx('#ff98dc'), mid: hx('#ec3498'), low: hx('#5e124a'), acc: hx('#4ceaff'), core: pal(['#0e1e40', '#1a569e', '#2cb8ec', '#7ef2ff', '#d6fcff', '#f8ffff']) },
        'Solar Amber': { hi: hx('#ffe87c'), mid: hx('#ff8c1e'), low: hx('#662410'), acc: hx('#ff3868'), core: pal(['#380c14', '#921e22', '#e84e1c', '#ffa02c', '#ffe270', '#fffce4']) },
      }[bandK];
      const ink = hx('#060812');
      const bg = K.layer(n), G = 32;
      grad(bg, 0, G, pal(['#060914', '#090e1e', '#0e162c', '#141e38']));
      // Bright horizontal neon sky bands reflected in dark steel (keep y=22..31 deep dark steel so chrome chestnuts silhouette cleanly!)
      const bands = [[3, 2, BM.acc, 0.75], [10, 3, BM.mid, 0.95], [17, 2, BM.hi, 0.85]];
      for (const [by, bh, bcol, ba] of bands) {
        for (let y = by - 2; y <= by + bh + 1; y++) {
          if (y < 0 || y >= G - 6) continue;
          const midY = by + (bh - 1) * 0.5, dist = Math.abs(y - midY);
          const w = dist < 0.55 ? 0.92 : dist < bh * 0.55 ? 0.62 * ba : 0.2 * ba;
          const col = dist < 0.55 ? STEEL[6] : bcol;
          for (let x = 0; x < n; x++) bg.d[y * n + x] = mix(bg.d[y * n + x], col, w);
        }
      }
      // Architectural dark steel horizon backdrop
      if (horK === 'Neon Skyway') {
        for (const px of [4, 41]) {
          rect(bg, px, 0, 5, G, STEEL[1]);
          rect(bg, px + 1, 0, 1, G, STEEL[4]);
          rect(bg, px + 2, 0, 1, G, BM.mid);
          for (let y = 4; y < G; y += 6) put(bg, px + 1, y, STEEL[6]);
        }
        rect(bg, 0, G - 2, n, 2, STEEL[2]);
        for (let x = 0; x < n; x += 3) put(bg, x, G - 1, BM.mid);
      } else {
        // Giant monolithic brushed-steel Eclipse Arch reflecting the neon bands
        for (let y = 1; y < G; y++) for (let x = 0; x < n; x++) {
          const r = Math.hypot(x + 0.5 - 25, y + 0.5 - 24);
          if (r > 15.5 && r < 20.0) {
            const inner = r < 16.5, outer = r > 19.0;
            bg.d[y * n + x] = inner ? STEEL[6] : outer ? BM.mid : (Math.abs(r - 17.8) < 0.7 ? STEEL[4] : STEEL[1]);
          }
        }
      }
      // Dark steel base floor (animated with horizontal liquid chrome ripples per frame)
      grad(bg, G, n, pal(['#0a1020', '#0c1326', '#080c18', '#060914']));
      // Build mirror-chrome vessel mask + curved normal LUT (precomputed!)
      const RL = K.layer(n);
      const vesIdx = [], vesNx = [], vesNy = [];
      if (vesK === 'Liquid Drum') {
        for (let y = yT; y < yB + 1; y++) {
          const v = (y - yT) / (yB - yT);
          const hwy = hw + 1.2 - 1.2 * Math.pow(v * 2 - 1, 2);
          for (let x = Math.floor(cx - hwy); x <= Math.ceil(cx + hwy); x++) {
            const nx = (x + 0.5 - cx) / hwy;
            if (Math.abs(nx) > 1) continue;
            vesIdx.push(y * n + x); vesNx.push(nx); vesNy.push(v);
            put(RL, x, y, STEEL[2]);
          }
        }
        // Sculpted mirror-steel pedestal legs + side chrome cone rack
        for (const fx of [x0 + 2, cx - 1, x1 - 3]) {
          rect(RL, fx, yB, 3, 4, STEEL[1]); rect(RL, fx + 1, yB, 1, 4, STEEL[5]);
        }
        rect(RL, x1 + 1, yT + 7, 12, 2, STEEL[3]); rect(RL, x1 + 1, yT + 7, 12, 1, STEEL[6]);
        for (const cupX of [x1 + 5, x1 + 10]) if (cupX < n - 3) {
          for (let r = 0; r < 9; r++) {
            const half = Math.max(0.4, 2.3 * (1 - r / 9));
            for (let x = Math.round(cupX - half); x <= Math.round(cupX + half); x++) {
              put(RL, x, yT + 1 + r, x < cupX ? STEEL[5] : x === cupX ? BM.hi : STEEL[2]);
            }
          }
          put(RL, cupX, yT, BM.core[4]);
        }
      } else {
        // Mirror Cauldron: sculpted liquid-chrome sphere with angular chrome fins & floating orbs
        for (let y = yT - 1; y <= yB; y++) {
          for (let x = cx - 13; x <= cx + 13; x++) {
            const nx = (x + 0.5 - cx) / 12.6, ny = (y + 0.5 - (yT + 7.5)) / 9.2;
            if (nx * nx + ny * ny > 1) continue;
            vesIdx.push(y * n + x); vesNx.push(nx); vesNy.push((ny + 1) * 0.5);
            put(RL, x, y, STEEL[2]);
          }
        }
        // Angular chrome stabilizer fins
        X.poly(RL, [cx - 12, yT + 5, cx - 17, yT + 12, cx - 10, yT + 13], STEEL[3]);
        line(RL, cx - 12, yT + 5, cx - 17, yT + 12, STEEL[6]);
        X.poly(RL, [cx + 12, yT + 5, cx + 17, yT + 12, cx + 10, yT + 13], STEEL[2]);
        line(RL, cx + 12, yT + 5, cx + 17, yT + 12, BM.hi);
        rect(RL, cx - 5, yB, 11, 3, STEEL[1]); rect(RL, cx - 4, yB, 9, 1, STEEL[5]);
      }
      // Mirror-polished chrome roasting pan on top
      K.ell(RL, pcx, pcy, prx, pry, (x, y, ex, ey) => ey < -0.45 ? STEEL[6] : ex < -0.2 ? STEEL[5] : ex < 0.4 ? STEEL[3] : STEEL[2]);
      K.ell(RL, pcx, pcy - 0.3, prx - 1.4, pry - 1.2, STEEL[0]);
      // Molten firebox opening with crisp 1px dark steel bezel!
      const hx0 = cx - 6, hy0 = 35, hwid = 13, hht = 7;
      const coalI = [], coalV = [], bezelI = [];
      for (let y = hy0 - 1; y <= hy0 + hht; y++) for (let x = hx0 - 1; x <= hx0 + hwid; x++) {
        const inside = y >= hy0 && y < hy0 + hht && x >= hx0 && x < hx0 + hwid;
        const nx = (x + 0.5 - cx) / 6.5, ny = (y - hy0) / hht;
        if (inside && !(ny < 0.3 && nx * nx + (1 - ny / 0.3) * (1 - ny / 0.3) * 0.45 > 1.15)) {
          coalI.push(y * n + x);
          coalV.push(1.8 + ny * 2.1 + (1 - Math.abs(nx)) * 1.6);
          put(RL, x, y, BM.core[2]);
        } else if (y >= hy0 - 1 && y <= hy0 + hht && x >= hx0 - 1 && x <= hx0 + hwid && Math.abs(nx) <= 1.15) {
          bezelI.push(y * n + x);
        }
      }
      const shape = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) shape[i] = RL.d[i] ? 1 : 0;
      const vesIdxA = Int32Array.from(vesIdx), vesNxA = Float32Array.from(vesNx), vesNyA = Float32Array.from(vesNy);
      const bezelIA = Int32Array.from(bezelI);
      K.edge(bg, shape, ink); over(bg, RL);
      const base = Uint32Array.from(bg.d);
      const GLOW = halo(n, cx + 0.5, 47, 15, 4, 0.25);
      const nuts = [];
      for (let k = 0; k < 5; k++) nuts.push({ x: Math.round(pcx - 9.5 + k * 4.2), y: yT - 3 - (k & 1) * 2, ph: LR() });
      const nutMap = { a: STEEL[4], h: STEEL[6], b: STEEL[2], c: STEEL[1], d: STEEL[5], f: BM.core[4], F: BM.core[5] };
      let tapT = -99, tapX = cx, tapY = 40, burstN = 0;
      return (t) => {
        for (const tp of g.input.taps()) { tapT = t; tapX = tp.x * n; tapY = tp.y * n; burstN++; }
        const drag = g.input.down && g.input.inside;
        const st = Math.max(0, 1 - (t - tapT) / 1.5) + (drag ? 0.6 : 0);
        const sweep = drag ? (g.input.x - 0.5) * 1.8 : Math.sin(t * 1.1) * 0.45;
        d.set(base);
        // Smooth horizontal liquid-chrome floor ripples reflecting the bright neon sky bands
        for (let y = G; y < n; y++) {
          const ry = y - G, row = y * n;
          const isRibbonA = ry === 2 || ry === 3 || ry === 11 || ry === 12;
          const isRibbonB = ry === 6 || ry === 7 || ry === 15;
          if (!isRibbonA && !isRibbonB) continue;
          for (let x = 0; x < n; x++) {
            const i = row + x;
            if (shape[i]) continue;
            if (Math.abs(x - cx) < hw + 1 && ry > 9) continue; // crisp dark reflection shadow under vessel
            const rip = Math.sin(x * 0.2 + ry * 0.9 - t * 2.8 + sweep * 2);
            if (isRibbonA && rip > 0.15) d[i] = rip > 0.72 ? STEEL[6] : BM.mid;
            else if (isRibbonB && rip > 0.25) d[i] = rip > 0.78 ? STEEL[5] : BM.acc;
          }
        }
        // Clean mirror-chrome reflection across the curved steel vessel (horizontal neon sky-band + vertical razor specular!)
        for (let k = 0; k < vesIdxA.length; k++) {
          const i = vesIdxA[k], nx = vesNxA[k], ny = vesNyA[k];
          const specDist = Math.abs(nx - (-0.42 + sweep * 0.55));
          const waveY = ny + Math.sin(nx * 4.2 - t * 2.2) * 0.04;
          let col;
          if (specDist < 0.11) col = STEEL[6];
          else if (specDist < 0.22) col = STEEL[5];
          else if (Math.abs(waveY - 0.18) < 0.06) col = Math.abs(nx) < 0.65 ? BM.hi : BM.mid;
          else if (Math.abs(waveY - 0.78) < 0.055) col = BM.acc;
          else if (Math.abs(nx) > 0.84) col = STEEL[4];
          else if (nx < 0) col = STEEL[3];
          else col = STEEL[1];
          d[i] = col;
        }
        // Crisp dark steel bezel + molten specular core inside crucible mouth
        for (let k = 0; k < bezelIA.length; k++) d[bezelIA[k]] = ink;
        for (let k = 0; k < coalI.length; k++) {
          const i = coalI[k], fl = Math.sin(t * 3.6 + (i % 11) * 0.9) * 0.8 + st * 1.5;
          d[i] = BM.core[clamp(Math.round(coalV[k] + fl), 0, 5)];
        }
        shine(g, GLOW, BM.mid, step(0.32 + st * 0.24, 10));
        // Floating orbiting quicksilver spheres for Mirror Cauldron
        if (vesK === 'Mirror Cauldron') {
          for (let m = 0; m < 2; m++) {
            const ang = t * 1.8 + m * Math.PI;
            const ox = Math.round(cx + Math.cos(ang) * 18), oy = Math.round(yT - 5 + Math.sin(ang) * 3);
            K.ell(g, ox, oy, 2.1, 2.1, (x, y, ex, ey) => ex < -0.1 && ey < -0.1 ? STEEL[6] : ex > 0.3 ? BM.mid : STEEL[3]);
          }
        }
        // Mirror-chrome chestnuts popping open with incandescent hearts!
        for (let k = 0; k < nuts.length; k++) {
          const nt = nuts[k], u = (t / 6 + nt.ph) % 1;
          const hop = (st > 0.2 && ((k + burstN) & 1)) ? -Math.round(Math.sin(clamp((t - tapT) * 5, 0, Math.PI)) * 3.5) : (u > 0.6 && u < 0.67 ? -2 : 0);
          stampInk(g, u > 0.6 || st > 0.3 ? NUT_OPEN : NUT_SHUT, nt.x, nt.y + hop, nutMap, ink);
        }
        // Rising liquid-mercury droplets & razor neon sparks
        const windX = drag ? clamp((g.input.x * n - cx) * 0.14, -2.5, 2.5) : 0.4;
        for (let k = 0; k < 10; k++) {
          const u = (t * 0.34 + k * 0.1) % 1;
          const sx = Math.round(pcx + Math.sin(u * 7 + k * 2.1) * (3 + u * 6) + windX * u * 6);
          const sy = Math.round(yT - 5 - u * 23);
          put(g, sx, sy, u < 0.35 ? STEEL[6] : (k & 1) ? BM.hi : BM.acc);
        }
        // Tap shockwave ripple on liquid-chrome floor + chrome spark fountain
        const ageTap = t - tapT;
        if (ageTap >= 0 && ageTap < 1.3) {
          const rr = 2 + ageTap * 16;
          ring(g, tapX, clamp(tapY, G + 1, n - 3), rr, Math.max(1.2, rr * 0.28), STEEL[6], 0.9 * (1 - ageTap / 1.3));
          for (let k = 0; k < 8; k++) {
            const a = ageTap - k * 0.03; if (a < 0 || a > 1.0) continue;
            put(g, Math.round(tapX + Math.sin(k * 2.7 + burstN) * a * 12), Math.round(tapY - a * 18), (k & 1) ? STEEL[6] : BM.core[5]);
          }
        }
      };
    }

    if (leg.id === 1) {
      // ---- Legendary 2: Holo-Ember Deck (Futuristic — Volumetric Hologram Deck: translucent cyan/gold 3D hologram rising from sleek emitter base with scanlines)
      const matK = LR.pick(['Cyan & Gold', 'Amber & Ice', 'Plasma Violet']);
      const emK = LR.pick(['Hex Pedestal', 'Levitation Ring']);
      const hudK = LR.pick(['Scan Grid', 'Orbital Dome']);
      T(g, 'Holo Matrix', matK); T(g, 'Emitter', emK); T(g, 'Chamber', hudK);
      const TITAN = pal(['#080d1a', '#121c32', '#223252', '#3c5480', '#7a9ac4', '#d4e6fa']);
      const HM = {
        'Cyan & Gold': { h: pal(['#0a2c44', '#146894', '#28b8ec', '#74eeff', '#dcfcff']), c: pal(['#54280c', '#b45a14', '#f8a024', '#ffdc64', '#fff8d0']) },
        'Amber & Ice': { h: pal(['#44260c', '#925414', '#e49624', '#ffd662', '#fff8ce']), c: pal(['#0c3056', '#1a6eb8', '#3cc0ff', '#92f2ff', '#e8fcff']) },
        'Plasma Violet': { h: pal(['#241046', '#5a249c', '#a24ef0', '#d89cff', '#f6e8ff']), c: pal(['#581c18', '#b84028', '#fa8a34', '#ffd46a', '#fff8ce']) },
      }[matK];
      const ink = hx('#050814');
      const bg = K.layer(n), G = 37;
      grad(bg, 0, G, pal(['#040714', '#070d20', '#0c1530', '#121e40']));
      // Futuristic chamber backdrop
      if (hudK === 'Scan Grid') {
        // Subtle dark lab bulkhead + perspective holographic deck grid + corner telemetry bars
        for (let y = G; y < n; y++) {
          const z = (y - G) / (n - G);
          for (let x = 0; x < n; x++) {
            const gx = (x - 25) / (0.35 + z * 0.9);
            const grid = (Math.abs(((gx % 6) + 6) % 6) < 0.55) || (y === G || y === G + 3 || y === G + 7 || y === G + 11);
            bg.d[y * n + x] = grid ? mix(TITAN[1], HM.h[1], 0.45) : TITAN[0];
          }
        }
        // HUD corner framing brackets & status bars
        for (const [bx, by, dx, dy] of [[2, 2, 1, 1], [n - 3, 2, -1, 1], [2, G - 2, 1, -1], [n - 3, G - 2, -1, -1]]) {
          line(bg, bx, by, bx + dx * 4, by, HM.h[2]); line(bg, bx, by, bx, by + dy * 4, HM.h[2]);
        }
        for (let k = 0; k < 5; k++) rect(bg, 3, 9 + k * 3, 3 + (k % 3), 1, k === 1 ? HM.c[3] : HM.h[1]);
        for (let k = 0; k < 4; k++) rect(bg, n - 7, 10 + k * 3, 4 - (k & 1), 1, k === 2 ? HM.c[3] : HM.h[1]);
      } else {
        // Curved geodesic holo-chamber ribs + dark titanium floor
        for (const r of [16, 24]) {
          for (let a = 0; a < 48; a++) {
            const ang = Math.PI + a / 47 * Math.PI;
            put(bg, Math.round(25 + Math.cos(ang) * r), Math.round(G + Math.sin(ang) * r * 1.15), TITAN[2]);
          }
        }
        for (const lx of [10, 25, 40]) line(bg, lx, 2, 25 + (lx - 25) * 1.3, G, TITAN[1]);
        grad(bg, G, n, pal(['#080e1c', '#0e162a', '#141e36']));
        rect(bg, 0, G, n, 1, TITAN[3]);
      }
      // Sleek titanium emitter deck at bottom (Hex Pedestal or twin Levitation Rings!)
      const EL = K.layer(n);
      if (emK === 'Hex Pedestal') {
        X.poly(EL, [cx - 15, 48, cx - 12, 41, cx + 12, 41, cx + 15, 48], TITAN[2]);
        X.poly(EL, [cx - 12, 41, cx + 12, 41, cx + 10, 44, cx - 10, 44], TITAN[3]);
        rect(EL, cx - 12, 41, 25, 1, TITAN[5]);
        // side holographic emitter pylons
        for (const sx of [cx - 14, cx + 12]) {
          rect(EL, sx, 38, 3, 7, TITAN[3]); rect(EL, sx + 1, 38, 1, 7, TITAN[5]);
          put(EL, sx + 1, 37, HM.h[4]);
        }
        // central emitter lens aperture
        rect(EL, cx - 8, 42, 17, 2, HM.h[3]); rect(EL, cx - 5, 42, 11, 1, HM.h[4]);
        // deck power conduits
        line(EL, 0, 46, cx - 14, 46, HM.h[2]); line(EL, cx + 14, 46, n - 1, 46, HM.h[2]);
      } else {
        // Twin magnetic anti-grav projector rings (bottom & top!)
        K.ell(EL, cx + 0.5, 44, 15, 3.8, (x, y, ex, ey) => { const r = Math.hypot(ex, ey); return r < 0.62 ? 0 : (ey < -0.2 ? TITAN[5] : TITAN[2]); });
        ring(EL, cx + 0.5, 43.2, 11.5, 2.4, HM.h[3], 1);
        K.ell(EL, cx + 0.5, 6, 11, 2.5, (x, y, ex, ey) => { const r = Math.hypot(ex, ey); return r < 0.6 ? 0 : (ey > 0.2 ? TITAN[4] : TITAN[2]); });
        ring(EL, cx + 0.5, 6.6, 8.2, 1.6, HM.h[3], 1);
      }
      const emShape = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) emShape[i] = EL.d[i] ? 1 : 0;
      K.edge(bg, emShape, ink); over(bg, EL);
      const base = Uint32Array.from(bg.d);
      const EM_HALO = halo(n, cx + 0.5, 42, 15, 4, 0.45);
      // Precompute volumetric hologram Chestnut Roaster geometry mask (floats at y = 21..37)
      const hyTop = 22, hyBot = 36, hhw = 10;
      const holoNuts = [];
      for (let k = 0; k < 6; k++) holoNuts.push({ x: Math.round(cx - 8 + k * 3.2), y: hyTop - 3 - (k & 1) * 2, ph: LR() });
      const nutMap = { a: HM.c[3], h: HM.c[4], b: HM.c[2], c: HM.h[2], d: HM.h[4], f: HM.c[3], F: HM.c[4] };
      let tapT = -99, tapX = cx, tapY = 28;
      return (t) => {
        for (const tp of g.input.taps()) { tapT = t; tapX = tp.x * n; tapY = tp.y * n; }
        const drag = g.input.down && g.input.inside;
        const st = Math.max(0, 1 - (t - tapT) / 1.4) + (drag ? 0.55 : 0);
        const tilt = drag ? clamp((g.input.x * n - cx) * 0.22, -4, 4) : Math.sin(t * 1.1) * 0.8;
        const bob = Math.round(Math.sin(t * 2.2) * 1.0);
        const scanY = Math.floor((t * 18) % 34) + 8;
        const glitch = (Math.sin(t * 19) > 0.92 || (st > 0.4 && Math.sin(t * 27) > 0.2)) ? 1 : 0;
        d.set(base);
        // Translucent volumetric projection cone rising from emitter lens (sleek scanline interior + crisp 1px beam edges!)
        const coneTop = emK === 'Levitation Ring' ? 8 : 11, coneBot = 41;
        for (let y = coneTop; y <= coneBot; y++) {
          const u = (coneBot - y) / (coneBot - coneTop);
          const halfW = 7 + u * 10.5;
          const rowCx = cx + 0.5 + tilt * u;
          const scanA = ((y + Math.floor(t * 12)) & 1) ? 0.18 : 0.07;
          const boost = Math.abs(y - scanY) <= 1 ? 0.18 : 0;
          const xA = Math.max(1, Math.round(rowCx - halfW)), xB = Math.min(n - 2, Math.round(rowCx + halfW));
          const row = y * n;
          for (let x = xA; x <= xB; x++) {
            const isRim = x === xA || x === xB;
            const a = isRim ? 0.42 : (scanA + boost) * (1 - Math.abs(x - rowCx) / (halfW + 1) * 0.35);
            d[row + x] = mix(d[row + x], isRim ? HM.h[3] : HM.h[1], Math.min(0.55, a));
          }
        }
        shine(g, EM_HALO, HM.h[2], step(0.36 + st * 0.25, 10));
        // Holographic 3D Chestnut Roaster drum (translucent scanlines + crisp glowing wireframe!)
        const hcx = Math.round(cx + tilt * 0.45 + glitch);
        const y0 = hyTop + bob, y1 = hyBot + bob;
        for (let y = y0; y <= y1; y++) {
          const v = (y - y0) / (y1 - y0);
          const hwy = hhw + 1.2 - 1.4 * Math.pow(v * 2 - 1, 2);
          const xL = Math.round(hcx - hwy), xR = Math.round(hcx + hwy);
          const isScan = ((y + Math.floor(t * 10)) & 1) === 0;
          const isBand = Math.abs(y - scanY) <= 1;
          for (let x = xL; x <= xR; x++) {
            if (x < 1 || x >= n - 1 || y < 1 || y >= n - 1) continue;
            const edge = x === xL || x === xR || y === y0 || y === y1;
            const rib = y === y0 + 3 || y === y1 - 2 || x === hcx - 5 || x === hcx + 5;
            const i = y * n + x;
            if (edge || isBand) d[i] = HM.h[4];
            else if (rib) d[i] = HM.h[3];
            else if (isScan) d[i] = mix(d[i], HM.h[2], 0.58);
            else d[i] = mix(d[i], HM.h[0], 0.38);
          }
        }
        // Glowing golden volumetric ember core inside the holo-roaster!
        rect(g, hcx - 6, y0 + 4, 13, 8, ink);
        for (let y = y0 + 5; y <= y1 - 3; y++) for (let x = hcx - 5; x <= hcx + 5; x++) {
          const v = 2 + Math.sin(x * 0.9 + t * 5 + y) * 1.1 + st * 1.2 + ((y === scanY) ? 1.5 : 0);
          d[y * n + x] = HM.c[clamp(Math.round(v), 1, 4)];
        }
        // Holographic roasting pan rim & lower orbital ring (frames the roaster without obscuring embers!)
        ring(g, hcx + 0.5, y0 - 0.5, hhw + 3.2, 3.2, HM.h[4], 0.95);
        ring(g, hcx + 0.5, y1 + 1.5, hhw + 4.8, 2.0, HM.c[3], 0.8);
        // Floating holographic cone projection to the right of the deck
        const fcx = Math.min(n - 6, hcx + 15), fcy = y0 + 3;
        line(g, fcx - 3, fcy, fcx + 3, fcy, HM.h[4]);
        line(g, fcx - 3, fcy, fcx, fcy + 8, HM.h[3]); line(g, fcx + 3, fcy, fcx, fcy + 8, HM.h[3]);
        put(g, fcx, fcy - 1, HM.c[4]); put(g, fcx - 1, fcy - 1, HM.c[3]); put(g, fcx + 1, fcy - 1, HM.c[3]);
        // Holographic glowing chestnuts popping on the pan!
        for (let k = 0; k < holoNuts.length; k++) {
          const nt = holoNuts[k], u = (t / 5.5 + nt.ph) % 1;
          const hop = (st > 0.25 && ((k + Math.floor(t * 5)) & 1)) ? -3 : (u > 0.62 && u < 0.7 ? -2 : 0);
          K.blit(g, u > 0.62 || st > 0.35 ? NUT_OPEN : NUT_SHUT, nt.x + Math.round(tilt * 0.45), nt.y + bob + hop, nutMap);
        }
        // Rising golden holo-data sparks & steam voxels
        for (let k = 0; k < 10; k++) {
          const u = (t * 0.38 + k * 0.1) % 1;
          const sx = Math.round(hcx + Math.sin(u * 7 + k * 2.3) * (3 + u * 6));
          const sy = Math.round(y0 - 4 - u * 16);
          if (sy > 2) put(g, sx, sy, (k & 1) ? HM.c[4] : HM.h[4]);
        }
        // Emitter base pulsing indicator LEDs
        const pulseLed = Math.sin(t * 6) > 0 ? HM.c[4] : HM.h[4];
        put(g, cx - 10, 42, pulseLed); put(g, cx + 10, 42, pulseLed);
        // Tap volumetric scan pulse + golden data spark burst
        const ageTap = t - tapT;
        if (ageTap >= 0 && ageTap < 1.2) {
          const rr = 2 + ageTap * 16;
          ring(g, tapX, tapY, rr, rr * 0.55, HM.c[4], 0.9 * (1 - ageTap / 1.2));
          for (let k = 0; k < 8; k++) {
            const ang = k * 0.785 + ageTap * 2;
            put(g, Math.round(tapX + Math.cos(ang) * ageTap * 14), Math.round(tapY + Math.sin(ang) * ageTap * 10), (k & 1) ? HM.c[4] : HM.h[4]);
          }
        }
      };
    }

    // ---- Legendary 3: Starlight Brazier (Celestial chalice/orrery roasting comet-nuts under a live aurora sky!)
    const aurK = LR.pick(['Violet Rose', 'Teal Dawn', 'Solar Gold']);
    const brzK = LR.pick(['Chalice', 'Orrery']);
    const skyK = LR.pick(['Crescent Moon', 'Comet Shower']);
    T(g, 'Aurora', aurK); T(g, 'Brazier', brzK); T(g, 'Sky', skyK);
    const AU = {
      'Violet Rose': pal(['#1a1038', '#421e68', '#86389c', '#d864b4', '#ffaa98', '#fff0d4']),
      'Teal Dawn': pal(['#0c1830', '#163858', '#226c8a', '#3cb0bc', '#90e4dc', '#eefcf8']),
      'Solar Gold': pal(['#181028', '#3e1a36', '#7c2e38', '#c85c30', '#f6a844', '#fff0b8']),
    }[aurK];
    const SILV = pal(['#121428', '#282c48', '#4c5478', '#8490b8', '#c4d0ec', '#f2f6ff']);
    const ink = hx('#08091a');
    const bg = K.layer(n), G = 42;
    grad(bg, 0, G, pal(['#060718', '#0a0c24', '#101434', '#181c44']));
    // stars
    const stars = [];
    for (let k = 0; k < 34; k++) stars.push({ x: LR.int(1, n - 2), y: LR.int(1, G - 4), ph: LR() * TAU, br: LR() < 0.25 });
    for (const s of stars) put(bg, s.x, s.y, s.br ? SILV[4] : SILV[2]);
    // Crescent Moon if chosen
    const moonX = LR.int(9, 16), moonY = LR.int(7, 12);
    if (skyK === 'Crescent Moon') {
      shine(bg, halo(n, moonX, moonY, 10, 4), AU[4], 0.35);
      K.ell(bg, moonX, moonY, 4.5, 4.5, (x, y, ex, ey) => {
        const d2 = (x - (moonX + 2)) ** 2 + (y - (moonY - 1)) ** 2;
        return d2 < 14 ? 0 : (ex * ex + ey * ey < 0.5 ? AU[5] : AU[4]);
      });
    }
    // obsidian observatory stone parapet at bottom
    for (let y = G; y < n; y++) for (let x = 0; x < n; x++) {
      bg.d[y * n + x] = y === G ? SILV[3] : (y === G + 1 ? SILV[1] : ((x % 10 === 0) ? ink : SILV[0]));
    }
    // Sculpted silver Chalice or ringed Orrery brazier
    const RL = K.layer(n);
    if (brzK === 'Chalice') {
      // wide crescent-horned silver bowl on fluted pedestal
      K.ell(RL, cx + 0.5, 31, 13, 6.5, (x, y, ex, ey) => ey < -0.25 ? 0 : (ex < -0.3 ? SILV[4] : ex < 0.4 ? SILV[3] : SILV[2]));
      // crescent horns flanking bowl
      line(RL, cx - 12, 29, cx - 14, 24, SILV[4]); line(RL, cx + 13, 29, cx + 15, 24, SILV[3]);
      rect(RL, cx - 2, 37, 5, 7, SILV[2]); rect(RL, cx - 1, 37, 2, 7, SILV[4]);
      rect(RL, cx - 7, 43, 15, 3, SILV[3]); rect(RL, cx - 7, 43, 15, 1, SILV[5]);
    } else {
      // ringed planetary orrery brazier
      K.ell(RL, cx + 0.5, 32, 10.5, 6, (x, y, ex, ey) => ey < -0.3 ? 0 : (ex < 0 ? SILV[4] : SILV[2]));
      ring(RL, cx + 0.5, 31, 15, 4.5, SILV[4], 1);
      rect(RL, cx - 1, 38, 3, 6, SILV[3]);
      rect(RL, cx - 6, 44, 13, 2, SILV[4]);
    }
    const shape = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) shape[i] = RL.d[i] ? 1 : 0;
    K.edge(bg, shape, ink); over(bg, RL);
    const base = Uint32Array.from(bg.d);
    const GLOW = halo(n, cx + 0.5, 29, 14, 4, 0.7);
    const nuts = [];
    for (let k = 0; k < 6; k++) nuts.push({ x: Math.round(cx - 8 + k * 3.1), y: 25 - (k & 1) * 2, ph: LR() });
    const nutMap = { a: AU[3], h: AU[5], b: AU[2], c: SILV[2], d: AU[4], f: AU[4], F: AU[5] };
    let tapT = -99, tapX = cx, tapY = 26;
    return (t) => {
      for (const tp of g.input.taps()) { tapT = t; tapX = tp.x * n; tapY = tp.y * n; }
      const drag = g.input.down && g.input.inside;
      const st = Math.max(0, 1 - (t - tapT) / 1.6) + (drag ? 0.55 : 0);
      d.set(base);
      // Shimmering dual-layer aurora curtains in upper sky (fast column-based loop!)
      for (let x = 0; x < n; x++) {
        const wave = Math.sin(x * 0.15 + t * 0.85) * 3.8 + Math.sin(x * 0.29 - t * 0.5) * 2;
        const ay0 = Math.max(1, Math.round(5 + wave)), ay1 = Math.min(25, ay0 + 11);
        const colI = Math.sin(x * 0.22 + t * 1.1) > 0 ? 3 : 2;
        for (let y = ay0; y < ay1; y++) {
          if (shape[y * n + x]) continue;
          const a = (1 - Math.abs((y - ay0) / 10 - 0.45) * 2) * 0.5;
          if (a > 0.08) d[y * n + x] = mix(d[y * n + x], AU[colI + (y < ay0 + 4 ? 1 : 0)], a);
        }
      }
      // Twinkling stars
      for (let k = 0; k < stars.length; k += 2) {
        const s = stars[k];
        if (Math.sin(t * 3 + s.ph) > 0.4) put(g, s.x, s.y, AU[5]);
      }
      // Comet shower streaks
      if (skyK === 'Comet Shower') {
        for (let k = 0; k < 2; k++) {
          const u = ((t * 0.45 + k * 0.5) % 1);
          if (u < 0.45) {
            const q = u / 0.45, sx = 4 + k * 22 + q * 22, sy = 3 + k * 4 + q * 11;
            line(g, sx, sy, sx - 5, sy - 2.5, AU[4]); put(g, sx, sy, AU[5]);
          }
        }
      }
      // Glowing star-coal core inside brazier (brighter luminous bed under the star-nuts!)
      shine(g, GLOW, AU[3], step(0.38 + st * 0.22, 10));
      for (let x = cx - 9; x <= cx + 9; x++) for (let y = 26; y <= 31; y++) {
        if ((x - cx) * (x - cx) / 86 + (y - 28.5) * (y - 28.5) / 8 > 1) continue;
        const v = 3.6 + Math.sin(x * 0.9 + t * 4.5 + y) * 0.9 + st;
        d[y * n + x] = AU[clamp(Math.round(v), 3, 5)];
      }
      // Orbiting mini-moons on Orrery
      if (brzK === 'Orrery') {
        for (let m = 0; m < 2; m++) {
          const a = t * (1.2 + m * 0.6) + m * 3.1;
          const mx = Math.round(cx + 0.5 + Math.cos(a) * 15), my = Math.round(31 + Math.sin(a) * 4.5);
          rect(g, mx - 1, my - 1, 2, 2, AU[5]);
        }
      }
      // Roasting star-nuts popping with stardust!
      for (let k = 0; k < nuts.length; k++) {
        const nt = nuts[k], u = (t / 6 + nt.ph) % 1;
        const hop = (st > 0.2 && ((k + Math.floor(t * 4)) & 1)) ? -3 : (u > 0.6 && u < 0.68 ? -2 : 0);
        stampInk(g, u > 0.6 || st > 0.3 ? NUT_OPEN : NUT_SHUT, nt.x, nt.y + hop, nutMap, ink);
      }
      // Rising stardust sparks + interactive constellation burst on tap/drag
      for (let k = 0; k < 10; k++) {
        const u = (t * 0.35 + k * 0.1) % 1;
        const sx = Math.round(cx + Math.sin(u * 8 + k * 1.9) * (3 + u * 8));
        const sy = Math.round(25 - u * 22);
        put(g, sx, sy, u < 0.4 ? AU[5] : AU[4]);
      }
      if (drag) {
        const dx = Math.round(g.input.x * n), dy = Math.round(g.input.y * n);
        put(g, dx, dy, AU[5]); put(g, dx - 1, dy, AU[4]); put(g, dx + 1, dy, AU[4]); put(g, dx, dy - 1, AU[4]); put(g, dx, dy + 1, AU[4]);
      }
      if (st > 0.05) {
        for (let k = 0; k < 10; k++) {
          const age = (t - tapT) - k * 0.03;
          if (age < 0 || age > 1.2) continue;
          const ang = k * 0.628;
          put(g, Math.round(tapX + Math.cos(ang) * age * 14), Math.round(tapY + Math.sin(ang) * age * 12), AU[5]);
        }
      }
    };
  }

  add({
    name: 'Chestnut Roaster', countTraits: ["Roaster","Cones","Weather","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap coals to stoke sparks, tap pan to pop chestnuts, or drag to fan the flames and aim the wind.',
    recipe: 'A street vendor\'s chestnut roaster on a chilly evening: a drum, cart, tripod brazier, or miniature locomotive of glowing coals under a pan of chestnuts that hop and split open, with a mittened scoop filling pointed paper cones along varied autumn streets. Tap coals to stoke sparks, tap pan to pop chestnuts, or drag to fan the flames. In homage to the Chestnut Corner collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Chestnut Roaster', ['Chrome Crucible', 'Holo-Ember Deck', 'Starlight Brazier']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeCRLegendary(leg, g);

      const { n, d } = g, seed = R.int(1, 999);
      const hourK = wchoose(R, g, 'Evening', [['Evening', 45], ['Dusk', 30], ['Midnight', 15], ['Amber Fog', 10]]);
      const rigK = wchoose(R, g, 'Drum', [['Drum', 40], ['Cart', 30], ['Brazier', 20], ['Locomotive', 10]]);
      const paperK = wchoose(R, g, 'Newsprint', [['Newsprint', 40], ['Kraft', 30], ['Striped', 20], ['Red Check', 10]]);
      const wxK = wchoose(R, g, 'Clear', [['Clear', 45], ['Snow', 25], ['Drizzle', 20], ['Breeze', 10]]);
      const streetK = wchoose(R, g, 'Shopfront', [['Shopfront', 45], ['Bridge', 25], ['Archway', 20], ['Market', 10]]);
      const cs = g.home ? 1 : R.sign();
      const cx = g.home ? 22 : 24 - cs * R.int(1, 4), G = g.home ? 31 : R.int(29, 33);
      const nutsN = g.home ? 8 : R.int(6, 9), conesN = g.home ? 2 : R.int(1, 2);
      const lampX = cs > 0 ? (g.home ? 6 : R.int(4, 9)) : (g.home ? 44 : R.int(41, 46));
      const rf = rareOf(g, 'Chestnut Roaster', 'Copper Kettle', 'Alley Cat');
      T(g, 'Hour', hourK); T(g, 'Roaster', rigK); T(g, 'Cones', paperK); T(g, 'Weather', wxK); T(g, 'Street', streetK); T(g, 'Rare Find', rf.label);

      const TM = CR_HOURS[hourK], amb = TM.amb, ls = Math.sign(lampX - cx);
      const under = (c, k = 0.5) => mix(c, amb, (1 - TM.lit) * k);
      const IRON = CR_IRON.map(c => under(c, 0.4)), ink = mix(hx('#0a0610'), amb, 0.3);
      const hw = 11, yT = 28, yB = 45, x0 = cx - hw, x1 = cx + hw;

      // ---- Background street (4 genuinely distinct architectural settings!)
      const bg = K.layer(n);
      grad(bg, 0, G, TM.sky);
      if (hourK === 'Midnight') {
        for (let k = 0; k < 16; k++) put(bg, Math.floor(K.hash(k, 1, seed) * n), Math.floor(K.hash(k, 2, seed) * 14), mix(hx('#d8e0f8'), amb, 0.2));
      }

      if (streetK === 'Shopfront') {
        const fr = K.layer(n);
        for (let x = -R.int(0, 6); x < n;) {
          const w = R.int(10, 15), roof = R.int(4, 11), F = pal(R.pick(CR_FRONTS)).map(c => mix(c, amb, 0.45)), gable = R() < 0.35;
          rect(fr, x, roof, w, G - roof, F[1]);
          if (gable) X.poly(fr, [x, roof + 0.5, x + w, roof + 0.5, x + w / 2 + 0.5, roof - Math.min(5, w / 2 - 1)], F[0]);
          else { rect(fr, x, roof, w, 1, F[2]); const cxh = x + R.int(2, w - 4); rect(fr, cxh, roof - 3, 3, 3, F[0]); rect(fr, cxh, roof - 3, 3, 1, F[2]); }
          rect(fr, x + w - 1, roof, 1, G - roof, F[0]);
          for (let wy = roof + 3; wy < G - 12; wy += 6) for (let wx = x + 2; wx + 3 <= x + w - 2; wx += 5) {
            const lit = K.hash(wx, wy, seed) < 0.3, c = lit ? CR_GLASS.map(c => mix(c, amb, 0.4)) : [F[0], mix(F[0], amb, 0.4), mix(F[2], TM.sky[3] || F[2], 0.4)];
            rect(fr, wx, wy, 3, 4, c[1]); rect(fr, wx, wy, 3, 1, c[2]); put(fr, wx + 1, wy + 2, c[0]); rect(fr, wx - 1, wy + 4, 5, 1, F[2]);
          }
          const sw = Math.min(w - 5, 7), sx = x + 1, shopLit = K.hash(x, 7, seed) < 0.7;
          const SG = shopLit ? CR_GLASS.map(c => mix(c, amb, 0.4)) : [F[0], F[0], mix(F[2], amb, 0.3)];
          rect(fr, sx, G - 8, sw, 7, SG[1]); rect(fr, sx, G - 2, sw, 1, SG[0]); rect(fr, sx, G - 8, sw, 1, SG[2]);
          rect(fr, sx + sw + 1, G - 8, 2, 8, F[0]); rect(fr, sx - 1, G - 1, sw + 2, 1, F[0]);
          if (K.hash(x, 9, seed) < 0.5) {
            const aw = mix(hx(R.pick(['#5a2a30', '#2c4038', '#3a2c4a'])), amb, 0.35);
            for (let ax = sx - 1; ax < sx + sw + 1; ax++) rect(fr, ax, G - 10, 1, 2, (ax & 1) ? aw : mix(aw, hx('#c8b49a'), 0.35));
          }
          x += w;
        }
        over(bg, fr);
      } else if (streetK === 'Bridge') {
        // Distant riverbank town skyline + dark reflective river + stone bridge balustrade
        const rivY = G - 12;
        for (let x = 0; x < n; x += 6) {
          const bh = 4 + Math.floor(K.hash(x, 4, seed) * 6);
          rect(bg, x, rivY - bh, 6, bh, mix(hx('#1e2036'), amb, 0.35));
          if (K.hash(x, 5, seed) < 0.6) {
            const wx = x + 2, wy = rivY - Math.max(2, bh - 2);
            put(bg, wx, wy, CR_GLASS[2]);
            for (let ry = rivY + 1; ry < G - 5; ry += 2) put(bg, wx, ry, mix(CR_GLASS[1], amb, 0.5));
          }
        }
        for (let y = rivY; y < G - 5; y++) for (let x = 0; x < n; x++) {
          if (bg.d[y * n + x] === TM.sky[Math.min(TM.sky.length - 1, Math.floor(y / 6))] || y === rivY) {
            bg.d[y * n + x] = mix(hx('#101830'), amb, 0.4);
          }
        }
        // stone bridge parapet & balusters
        const ST = pal(['#242230', '#383444', '#504a5a']).map(c => under(c, 0.4));
        rect(bg, 0, G - 6, n, 2, ST[2]); rect(bg, 0, G - 4, n, 4, ST[0]);
        for (let x = 2; x < n; x += 5) { rect(bg, x, G - 4, 2, 4, ST[1]); put(bg, x, G - 4, ST[2]); }
      } else if (streetK === 'Archway') {
        // Warm stone arcade framing a recessed lantern-lit evening alley
        const ST = pal(['#261c24', '#3c2a30', '#583e42', '#785852']).map(c => under(c, 0.45));
        rect(bg, 0, 0, n, G, ST[1]);
        for (let y = 0; y < G; y += 3) for (let x = ((y / 3) & 1) * 4; x < n; x += 8) rect(bg, x, y, 7, 2, ST[2]);
        // central vaulted arch cutout revealing deep night sky & distant glowing door
        const ax = 25, ar = 15;
        for (let y = 4; y < G; y++) for (let x = ax - ar; x <= ax + ar; x++) {
          if (y < 18 && Math.hypot(x - ax, y - 18) > ar) continue;
          bg.d[y * n + x] = TM.sky[clamp(Math.floor(y / 6), 0, TM.sky.length - 1)];
        }
        // arch stone voussoirs
        for (let a = 0; a <= 18; a++) {
          const ang = Math.PI + a / 18 * Math.PI;
          rect(bg, Math.round(ax + Math.cos(ang) * ar) - 1, Math.round(18 + Math.sin(ang) * ar) - 1, 2, 2, ST[3]);
        }
        // hanging wrought-iron arch lantern
        rect(bg, ax, 3, 1, 4, IRON[1]);
        shine(bg, halo(n, ax + 0.5, 9, 10, 4), CR_LAMP[1], 0.42);
        rect(bg, ax - 1, 7, 3, 4, CR_LAMP[1]); put(bg, ax, 8, CR_LAMP[2]);
      } else {
        // Market: canvas stall canopies + festoon warm fairy light string across the sky!
        const ST1 = mix(hx('#5e262c'), amb, 0.35), ST2 = mix(hx('#c8b08e'), amb, 0.35);
        for (const sx of [0, 32]) {
          rect(bg, sx, G - 15, 18, 15, mix(hx('#241c24'), amb, 0.4));
          for (let ax = sx; ax < sx + 18; ax++) rect(bg, ax, G - 17, 1, 4, ((ax >> 1) & 1) ? ST1 : ST2);
          rect(bg, sx + 3, G - 11, 10, 6, mix(CR_GLASS[1], amb, 0.35));
        }
        // sagging festoon string with warm glowing bulbs
        for (let x = 0; x < n; x++) {
          const sy = Math.round(6 + Math.sin(x / n * Math.PI) * 5);
          put(bg, x, sy, IRON[2]);
          if (x % 7 === 3) {
            shine(bg, halo(n, x + 0.5, sy + 1.5, 5, 3), CR_LAMP[1], 0.4);
            put(bg, x, sy + 1, CR_LAMP[2]); put(bg, x, sy + 2, CR_LAMP[1]);
          }
        }
      }

      // Flagstone pavement
      const FLAG = pal(['#161622', '#1e1e2a', '#282632', '#34303a']).map(c => under(c, 0.3));
      for (let y = G; y < n; y++) {
        const z = (y - G) / (n - G), rowH = 2 + z * 6, ry = (y - G) / rowH, joint = ry % 1 < 1 / rowH;
        for (let x = 0; x < n; x++) {
          const vx = (x - n / 2) / (0.6 + z * 0.8) + (Math.floor(ry) & 1) * 4;
          let c = joint || Math.abs(vx % 8) < 0.9 / (0.6 + z * 0.8) ? FLAG[0] : K.hash(Math.floor(vx / 8), Math.floor(ry), seed) < 0.5 ? FLAG[1] : FLAG[2];
          if (y === G) c = FLAG[3];
          bg.d[y * n + x] = c;
        }
      }
      // Street lamp post (for Shopfront & Bridge; Archway has arch lantern; Market has festoons)
      if (streetK === 'Shopfront' || streetK === 'Bridge') {
        const lampTop = R.int(5, 9);
        shine(bg, halo(n, lampX + 0.5, lampTop + 3.5, 11, 4), CR_LAMP[1], 0.38);
        shine(bg, halo(n, lampX + 0.5, G + 1, 9, 3, 0.3), CR_LAMP[0], 0.4);
        const wet = wxK === 'Drizzle' ? 1 : 0.6;
        for (let y = G + 1; y < n; y++) for (let dx = -1; dx <= 1; dx++) {
          const lx2 = lampX + dx;
          if (lx2 >= 0 && lx2 < n) bg.d[y * n + lx2] = mix(bg.d[y * n + lx2], CR_LAMP[1], step((1 - (y - G) / (n - G)) * (dx ? 0.3 : 0.6) * wet, 4));
        }
        const post = mix(IRON[1], amb, 0.2);
        rect(bg, lampX, lampTop + 6, 1, G - lampTop - 6, post); rect(bg, lampX - 1, G - 3, 3, 3, post); rect(bg, lampX - 1, lampTop + 6, 3, 1, post);
        rect(bg, lampX - 2, lampTop, 5, 1, post); put(bg, lampX, lampTop - 1, post);
        rect(bg, lampX - 1, lampTop + 1, 3, 5, CR_LAMP[1]); rect(bg, lampX - 1, lampTop + 1, 3, 1, CR_LAMP[0]); rect(bg, lampX, lampTop + 2, 1, 3, CR_LAMP[2]);
        rect(bg, lampX - 2, lampTop + 5, 5, 1, mix(post, CR_LAMP[0], 0.4));
      }

      // ---- Roaster rig (4 genuinely distinct physical silhouettes!)
      const RL = K.layer(n), lx = -ls;
      let hx0 = cx - 7, hy0 = 34, hwid = 15, hht = 8;
      if (rigK === 'Drum' || rigK === 'Cart') {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const nx0 = (x + 0.5 - cx) / (hw + 0.5), bot = yB + Math.round(1.8 * Math.sqrt(Math.max(0, 1 - nx0 * nx0)));
          for (let y = yT; y < bot; y++) {
            const v = (y - yT) / (yB - yT) * 2 - 1, hwy = hw + 1.4 - 1.6 * v * v, nx = (x + 0.5 - cx) / hwy;
            if (Math.abs(nx) > 1) continue;
            const l = -nx * lx * 0.8 + 0.35;
            let k = Math.abs(nx) > 0.86 ? 1 : l > 0.75 ? 4 : l > 0.3 ? 3 : l > -0.2 ? 2 : 1;
            if (y === yT + 3 || y === bot - 3) k = Math.min(5, k + 1);
            if (y === yT + 4 || y === bot - 2) k = Math.max(0, k - 1);
            RL.d[y * n + x] = IRON[k];
          }
        }
        if (rigK === 'Drum') {
          for (const lxp of [x0 + 2, cx, x1 - 2]) { rect(RL, lxp, yB, 2, 49 - yB, lxp === cx ? IRON[0] : IRON[1]); rect(RL, lxp - 1, 48, 4, 1, IRON[1]); }
        } else {
          const WOOD = pal(['#2a1a18', '#4a2e22', '#6e4630', '#946640']).map(c => under(c, 0.4));
          rect(RL, x0 - 3, yB + 1, 2 * hw + 7, 2, WOOD[2]); rect(RL, x0 - 3, yB + 1, 2 * hw + 7, 1, WOOD[3]);
          for (const wx of [x0 - 1, x1 + 1]) {
            K.ell(RL, wx + 0.5, 46.5, 3.6, 3.6, (x, y, ex, ey) => { const r = Math.hypot(ex, ey); return r > 0.68 ? (ey < -0.3 ? WOOD[3] : WOOD[1]) : r < 0.3 ? IRON[3] : (Math.abs(ex) < 0.18 || Math.abs(ey) < 0.18) ? WOOD[2] : 0; });
          }
          const px = cx - cs * 6;
          rect(RL, px, yT - 14, 2, 12, IRON[2]); rect(RL, px - 1, yT - 15, 4, 1, IRON[3]); rect(RL, px - ls, yT - 14, 1, 12, IRON[3]);
        }
      } else if (rigK === 'Brazier') {
        // Flared wrought-iron fire basket on tall curved tripod legs!
        hx0 = cx - 8; hy0 = 32; hwid = 17; hht = 9;
        for (let y = yT; y <= 41; y++) {
          const v = (y - yT) / 13, hwy = hw + 2 - v * 4.5;
          for (let x = Math.round(cx - hwy); x <= Math.round(cx + hwy); x++) {
            const nx = (x + 0.5 - cx) / hwy;
            put(RL, x, y, Math.abs(nx) > 0.8 ? IRON[1] : (y === yT + 2 || y === 41) ? IRON[4] : IRON[2]);
          }
        }
        // angled wrought-iron tripod legs + cross-ring
        line(RL, cx - 6, 41, cx - 10, 48, IRON[2]); line(RL, cx - 5, 41, cx - 9, 48, IRON[3]);
        line(RL, cx + 6, 41, cx + 10, 48, IRON[1]); line(RL, cx + 5, 41, cx + 9, 48, IRON[2]);
        rect(RL, cx - 1, 41, 2, 8, IRON[1]); rect(RL, cx - 8, 45, 17, 1, IRON[3]);
      } else {
        // Locomotive (rare 10% chase!): miniature vintage steam-train street roaster with brass dome & smokestack!
        const BRASS = pal(['#4a3214', '#865c22', '#c8983c', '#f0ca68']).map(c => under(c, 0.3));
        rect(RL, x0 - 2, yT + 1, hw * 2 + 5, 14, IRON[2]);
        rect(RL, x0 - 2, yT + 1, hw * 2 + 5, 2, IRON[4]);
        rect(RL, x0 - 2, yT + 13, hw * 2 + 5, 2, IRON[1]);
        // brass bands & little dome on side
        rect(RL, cx - 6, yT + 1, 1, 14, BRASS[2]); rect(RL, cx + 6, yT + 1, 1, 14, BRASS[2]);
        const sx = cx - cs * 9;
        rect(RL, sx - 1, yT - 13, 3, 14, IRON[2]); rect(RL, sx - 2, yT - 14, 5, 2, BRASS[2]); rect(RL, sx, yT - 13, 1, 13, IRON[4]);
        // miniature iron train wheels
        for (const wx of [x0 + 1, cx, x1 - 1]) {
          K.ell(RL, wx + 0.5, 45.5, 3.2, 3.2, (x, y, ex, ey) => { const r = Math.hypot(ex, ey); return r > 0.65 ? IRON[3] : r < 0.35 ? BRASS[2] : IRON[1]; });
        }
        rect(RL, x0 - 2, 45, hw * 2 + 5, 1, BRASS[1]);
      }

      const inHatch = (x, y) => x >= hx0 && x < hx0 + hwid && y >= hy0 && y < hy0 + hht && !((x === hx0 || x === hx0 + hwid - 1) && (y === hy0 || y === hy0 + hht - 1));
      for (let y = hy0 - 5; y < hy0 + hht + 5; y++) for (let x = hx0 - 5; x < hx0 + hwid + 5; x++) {
        const i = y * n + x; if (x < 0 || x >= n || y < 0 || y >= n || !RL.d[i]) continue;
        const dd = Math.max(0, Math.max(hx0 - x, x - (hx0 + hwid - 1), 0) + Math.max(hy0 - y, y - (hy0 + hht - 1), 0));
        if (dd > 0 && dd < 5) RL.d[i] = mix(RL.d[i], CR_COAL[4], step((1 - dd / 5) * 0.42, 4));
      }
      for (let x = hx0; x < hx0 + hwid; x++) { put(RL, x, hy0 - 1, mix(IRON[3], CR_COAL[4], 0.35)); put(RL, x, hy0 + hht, mix(IRON[4], CR_COAL[5], 0.5)); }
      const coalI = [], coalB = [], coalV = [], lumps = [];
      for (let k = 0; k < 9; k++) lumps.push({ x: hx0 + 1.5 + (k % 5) * 3 + (k > 4 ? 1.5 : 0) + R.range(-0.4, 0.4), y: hy0 + (k > 4 ? 3 : 5.2) + R.range(-0.3, 0.3), r: R.range(1.4, 2), ph: R() * TAU });
      for (let y = hy0; y < hy0 + hht; y++) for (let x = hx0; x < hx0 + hwid; x++) {
        if (!inHatch(x, y)) continue;
        if (rigK === 'Brazier' && ((x - hx0) % 4 === 0)) { put(RL, x, y, IRON[1]); continue; }
        let best = -1, bv = 9;
        lumps.forEach((L, k) => { const v = Math.hypot(x + 0.5 - L.x, (y + 0.5 - L.y) * 1.2) / L.r; if (v < bv) { bv = v; best = k; } });
        const deep = (y - hy0) / hht, mid = 1 - Math.abs(x + 0.5 - cx) / 7.5;
        coalI.push(y * n + x); coalB.push(bv < 1 ? best : -1);
        coalV.push(bv < 1 ? 2.2 + deep * 1.6 + mid * 1.6 - bv * 0.9 + (y + 0.5 < lumps[best].y ? 0.6 : 0) : 0.3 + deep * 1.4);
      }

      // Pan & handle
      const pcx = cx + 0.5, pcy = yT - 0.5, prx = hw + 3, pry = 3.6, panIn = K.layer(n);
      K.ell(RL, pcx, pcy, prx, pry, (x, y, ex, ey) => ey < -0.55 ? IRON[3] : IRON[2]);
      K.ell(panIn, pcx, pcy - 0.4, prx - 1.2, pry - 1.1, (x, y) => ((x + 2 * y) % 4 === 0 && y % 2 === 0) ? mix(CR_COAL[1], IRON[0], 0.3) : IRON[0]);
      over(RL, panIn);
      const hdx = cs > 0 ? Math.round(pcx - prx) - 7 : Math.round(pcx + prx);
      rect(RL, hdx, yT - 1, 7, 1, IRON[3]); rect(RL, cs > 0 ? hdx : hdx + 3, yT - 1, 4, 2, mix(hx('#5a3420'), amb, 0.3)); rect(RL, cs > 0 ? hdx : hdx + 3, yT - 1, 4, 1, mix(hx('#8a5432'), amb, 0.3));
      const lip = [];
      for (let x = Math.round(pcx - prx); x < Math.round(pcx + prx); x++) {
        const nx = (x + 0.5 - pcx) / prx, y = Math.round(pcy + pry * Math.sqrt(Math.max(0, 1 - nx * nx)) - 0.6);
        lip.push([y * n + x, mix(IRON[4], CR_COAL[4], 0.15)], [(y - 1) * n + x, IRON[3]]);
      }

      // Pointed paper cones on rail
      const railX0 = cs > 0 ? x1 + 1 : x0 - 13, railY = yT + 3, cones = [];
      for (let k = 0; k < conesN; k++) cones.push({ x: cs > 0 ? x1 + 4 + k * 7 : x0 - 4 - k * 7, top: railY - 1 });
      const PP = CR_PAPER[paperK].map(c => under(c, 0.7)), coneL = K.layer(n);
      for (const c of cones) drawCone(coneL, c.x, c.top, 13, 2.7, paperK, PP, ls);
      rect(coneL, railX0, railY + 2, 13, 1, IRON[3]); rect(coneL, railX0, railY + 3, 13, 1, IRON[1]);
      K.commit(RL, coneL, ink);
      const shape = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) shape[i] = RL.d[i] ? 1 : 0;
      K.edge(bg, shape, ink); over(bg, RL);
      for (let x = x0 - 3; x <= x1 + 3; x++) for (let y = 48; y < n; y++) { const i = y * n + x; if (x >= 0 && x < n && !RL.d[i]) bg.d[i] = mix(bg.d[i], ink, 0.45); }
      const base = Uint32Array.from(bg.d);

      // Well-spaced chestnuts for crisp thumbnail clarity
      const nuts = [], spots = [];
      for (let k = 0; k < 5; k++) spots.push([pcx - 10 + k * 4.8 - 2, yT - 3]);
      for (let k = 0; k < 4; k++) spots.push([pcx - 7.5 + k * 4.8 - 2, yT - 6]);
      for (let k = 0; k < nutsN; k++) {
        const s = spots[k];
        nuts.push({ x: Math.round(s[0]), y: s[1], ph: R(), per: R.range(5.5, 9), popT0: -99 });
      }
      nuts.sort((a, b) => a.y - b.y);
      const nutMap = { a: CR_NUT[3], h: CR_NUT[4], b: CR_NUT[2], c: CR_NUT[1], d: mix(CR_NUT[4], CR_FLESH[0], 0.5), f: CR_FLESH[1], F: CR_FLESH[2] };
      const nutInk = mix(CR_NUT[0], IRON[0], 0.4);

      const cone0 = cones[0], SCOOP = 8, pA = [pcx + cs * 2, yT - 6], pB = [pcx + cs * 3, yT - 3], pC = [cone0.x - cs * 2, cone0.top - 4];
      const pOff = [pcx + cs * 30, yT - 16];
      const lerp2 = (a, b, k) => { k = k * k * (3 - 2 * k); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
      function scoopAt(p) {
        if (p >= 1) return null;
        if (p < 0.2) return { at: lerp2(pOff, pA, p / 0.2), full: false };
        if (p < 0.34) return { at: lerp2(pA, pB, (p - 0.2) / 0.14), full: false };
        if (p < 0.44) return { at: [pB[0] + Math.round(Math.sin((p - 0.34) * 60)), pB[1]], full: true };
        if (p < 0.68) return { at: lerp2(pB, pC, (p - 0.44) / 0.24), full: true };
        if (p < 0.82) return { at: pC, full: false, tip: (p - 0.68) / 0.14 };
        return { at: lerp2(pC, pOff, (p - 0.82) / 0.18), full: false };
      }

      const STEAM = mix(hx('#a8a4b8'), amb, 0.25), STEAMW = mix(STEAM, CR_COAL[5], 0.35);
      const GLOW = halo(n, cx + 0.5, 49, 16, 4, 0.25);
      const MITT = pal(R.pick([['#5a1c22', '#8a2c2c', '#c0504a'], ['#1c3a44', '#2c5a6a', '#4a8a94'], ['#4a3a1c', '#7a6230', '#b08c48']])).map(c => under(c, 0.3));
      const COAT = pal(['#1e1418', '#4a3428', '#6a4c36', '#a87a52']).map(c => under(c, 0.3));
      const flakes = [];
      const nf = wxK === 'Snow' ? 22 : wxK === 'Drizzle' ? 26 : wxK === 'Breeze' ? 10 : 0;
      const LEAF_COLS = pal(['#b84824', '#d8882c', '#c85e2a', '#e0a838']).map(c => under(c, 0.25));
      for (let k = 0; k < nf; k++) flakes.push({ x: R() * n, ph: R(), sp: R.range(0.5, 1), far: R() < 0.5, lc: LEAF_COLS[k % LEAF_COLS.length] });
      const SNOW = mix(hx('#dce4f0'), amb, 0.15), RAIN = mix(hx('#b2c4de'), amb, 0.22);

      let tapCoalT = -99, tapPanT = -99, tapX = cx, tapY = 36, sparkSeq = 0;
      const bursts = []; // interactive sparks from taps/drags (never uses R!)

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          tapX = tx; tapY = ty; sparkSeq++;
          if (ty > yT + 1) {
            tapCoalT = t;
            for (let k = 0; k < 10; k++) {
              const h1 = K.hash(sparkSeq, k, 11), h2 = K.hash(sparkSeq, k, 17);
              bursts.push({ x: clamp(tx, hx0, hx0 + hwid), y: clamp(ty, hy0, hy0 + hht), vx: (h1 - 0.5) * 18, vy: -14 - h2 * 16, t0: t });
            }
          } else {
            tapPanT = t;
            for (const nt of nuts) if (Math.abs(nt.x + 2 - tx) < 12) nt.popT0 = t + K.hash(nt.x, sparkSeq, 23) * 0.12;
            for (let k = 0; k < 6; k++) {
              const h1 = K.hash(sparkSeq, k, 31);
              bursts.push({ x: tx + (h1 - 0.5) * 6, y: Math.min(yT - 2, ty), vx: (h1 - 0.5) * 14, vy: -12 - (k % 3) * 5, t0: t });
            }
          }
        }
        const drag = g.input.down && g.input.inside;
        const dx = drag ? g.input.x * n : cx, dy = drag ? g.input.y * n : yT;
        if (drag && bursts.length < 28) {
          sparkSeq++;
          bursts.push({ x: cx + (K.hash(sparkSeq, 2, 7) - 0.5) * 12, y: hy0 + 2, vx: clamp((cx - dx) * 0.6, -12, 12) + (K.hash(sparkSeq, 5, 7) - 0.5) * 8, vy: -15 - K.hash(sparkSeq, 8, 7) * 10, t0: t });
        }
        const stCoal = Math.max(0, 1 - (t - tapCoalT) / 1.6) + (drag ? 0.65 : 0);
        const stPan = Math.max(0, 1 - (t - tapPanT) / 1.5);
        const boost = stCoal * 1.5;

        d.set(base);
        // Coal bed
        const lf = lumps.map(L => 0.55 * Math.sin(t * 1.9 + L.ph) + 0.4 * Math.sin(t * 3.3 + L.ph * 2.3) + 0.25 * Math.sin(t * 0.7 + L.ph));
        const all = 0.5 + 0.5 * Math.sin(t * 0.9 + seed);
        for (let k = 0; k < coalI.length; k++) {
          const b = coalB[k], v = coalV[k] + (b >= 0 ? lf[b] : all * 0.4) + boost;
          d[coalI[k]] = CR_COAL[clamp(Math.round(v), 0, 6)];
        }
        const fl = 0.85 + 0.1 * Math.sin(t * 2.3) + 0.05 * Math.sin(t * 5.1) + stCoal * 0.35;
        shine(g, GLOW, CR_COAL[4], step(Math.min(0.65, 0.34 * fl), 12));

        // Chestnuts
        for (const nt of nuts) {
          const u = (t / nt.per + nt.ph) % 1, popT = 0.6;
          const pk = t - nt.popT0, pActive = pk >= 0 && pk < 0.45;
          let open = u > popT || pActive || (stCoal > 0.25 && t - tapCoalT > 0.12 * ((nt.x * 7) % 5)), hop = 0;
          if (u > popT && u < popT + 0.045) hop = -Math.round(Math.sin((u - popT) / 0.045 * Math.PI) * 2.5);
          if (pActive) hop = -Math.round(Math.sin(pk / 0.45 * Math.PI) * 5);
          else if (stCoal > 0.2) { const k = (t - tapCoalT) - 0.12 * ((nt.x * 7) % 5); if (k > 0 && k < 0.32) hop = -Math.round(Math.sin(k / 0.32 * Math.PI) * 3); }
          stampInk(g, open ? NUT_OPEN : NUT_SHUT, nt.x, nt.y + hop, nutMap, nutInk);
          if ((open && u > popT && u < popT + 0.1) || (pActive && pk < 0.25)) puff(g, nt.x + 2.5, nt.y - 2 + hop, 1.5, STEAMW, 0.5);
        }
        for (const [i, c] of lip) d[i] = c;

        // Scoop & mittened vendor arm (visits briskly, or darts in right after a pan tap!)
        const scP = stPan > 0.05 ? clamp((t - tapPanT) / 1.5, 0, 0.99) : ((t % SCOOP) / SCOOP) * 1.45;
        const sc = scoopAt(scP);
        if (sc) {
          const [sx, sy] = [Math.round(sc.at[0]), Math.round(sc.at[1])], hx1 = sx + 1.5 + cs * 5, hy1 = sy - 4, ex = cs > 0 ? n + 6 : -7, ey = hy1 - 9;
          line(g, sx + 1.5, sy, hx1, hy1, IRON[4]);
          K.thick(g, hx1 + cs * 3, hy1 - 1, ex, ey, 7, ink); K.thick(g, hx1 + cs * 3, hy1 - 1, ex, ey, 5, COAT[1]);
          line(g, hx1 + cs * 3, hy1 - 3, ex, ey - 2, COAT[2]); line(g, hx1 + cs * 3, hy1 + 1, ex, ey + 2, COAT[3]);
          rect(g, hx1 + cs * 3 - 1, hy1 - 3, 2, 5, COAT[3]);
          K.ell(g, hx1 + 0.5, hy1 + 0.5, 3.2, 2.8, (x, y, ex2, ey2) => ey2 < -0.35 ? MITT[2] : ex2 * ls > 0.2 ? MITT[1] : MITT[0]);
          const tip = sc.tip || 0;
          if (tip > 0) {
            rect(g, sx - 1, sy - 1, 2, 3, IRON[3]); rect(g, sx + 1, sy, 3, 2, IRON[4]);
            for (let k = 0; k < 3; k++) { const fy = sy + 1 + ((tip * 3 + k / 3) % 1) * 4; K.blit(g, NUT_SMALL, sx - 2 + (k % 2), fy, nutMap); }
          } else {
            rect(g, sx - 1, sy, 6, 1, IRON[4]); rect(g, sx, sy + 1, 4, 1, IRON[3]); put(g, sx - 1, sy - 1, IRON[4]); put(g, sx + 4, sy - 1, IRON[4]);
            if (sc.full) { K.blit(g, NUT_SMALL, sx, sy - 2, nutMap); K.blit(g, NUT_SMALL, sx + 2, sy - 2, nutMap); }
          }
        }
        // Heaped nuts in cones
        for (const c of cones) { stampInk(g, NUT_SMALL, c.x - 3, c.top - 2, nutMap, nutInk); stampInk(g, NUT_SMALL, c.x + 1, c.top - 2, nutMap, nutInk); stampInk(g, NUT_SMALL, c.x - 1, c.top - 3, nutMap, nutInk); }

        // Steam curling up (bends interactively away from drag pointer!)
        const wind = drag ? clamp((pcx - dx) * 0.08, -1.6, 1.6) : -ls * 0.5;
        for (let k = 0; k < 8; k++) {
          const u = (t / 5.5 + k / 8 + K.hash(k, 3, seed) * 0.1) % 1, bx = pcx + (K.hash(k, 1, seed) - 0.5) * prx * 1.2;
          const x = bx + Math.sin(u * 5 + k * 1.7 + t * 0.3) * (1 + 2.8 * u) + wind * u * 14, y = yT - 4 - u * 29;
          puff(g, x, y, 1.5 + u * 3.1, u < 0.25 ? STEAMW : STEAM, step(0.6 * (1 - u), 6));
        }
        if (rigK === 'Cart' || rigK === 'Locomotive') {
          const stackX = rigK === 'Cart' ? cx - cs * 6 + 1 : cx - cs * 9;
          for (let k = 0; k < 4; k++) { const u = (t / 3.6 + k / 4) % 1; puff(g, stackX + Math.sin(u * 4 + k) * 2 * u + wind * u * 11, yT - 15 - u * 15, 1 + u * 2.4, STEAM, step(0.45 * (1 - u), 6)); }
        }
        // Ambient sparks + interactive bursts
        for (let k = 0; k < 3; k++) {
          const per = 3.5 + k * 1.1, age = (t + k * 1.4) % per;
          if (age > 1.2) continue;
          const sx = Math.round(cx - 5 + K.hash(k, 9, Math.floor((t + k * 1.4) / per)) * 11 + Math.sin(age * 6 + k) * 1.5), sy = Math.round(hy0 - 2 - age * 21);
          if (sy < hy0 - 1) put(g, sx, sy, age < 0.5 ? CR_COAL[6] : CR_COAL[5]);
        }
        for (let k = bursts.length - 1; k >= 0; k--) {
          const B = bursts[k], age = t - B.t0;
          if (age > 1.25 || age < 0) { bursts.splice(k, 1); continue; }
          const sx = Math.round(B.x + B.vx * age + wind * age * 6), sy = Math.round(B.y + B.vy * age + age * age * 9);
          const col = age < 0.35 ? CR_COAL[6] : age < 0.75 ? CR_COAL[5] : CR_COAL[4];
          put(g, sx, sy, col);
          if (age < 0.6 && sy + 1 < n) put(g, sx, sy + 1, mix(col, CR_COAL[3], 0.5));
        }
        if (drag) {
          // subtle warm bellows-gust indicator shimmer near pointer
          put(g, Math.round(dx), Math.round(dy), CR_COAL[5]);
          put(g, Math.round(dx + wind * 2), Math.round(dy - 1), CR_COAL[4]);
        }
        // Weather
        for (const f of flakes) {
          const u = (t * 0.08 * f.sp * (wxK === 'Drizzle' ? 6 : wxK === 'Breeze' ? 2.4 : 1) + f.ph) % 1;
          const x = Math.round((f.x + Math.sin(t * 0.9 + f.ph * TAU) * (wxK === 'Drizzle' ? 0 : 2) + u * (wxK === 'Breeze' ? 24 : wxK === 'Drizzle' ? -ls * 6 : 0) + n * 4) % n);
          const y = Math.round(u * (n + 4)) - 2;
          if (wxK === 'Snow') { const c = f.far ? mix(SNOW, amb, 0.35) : SNOW; put(g, x, y, c); put(g, x + 1, y, mix(c, amb, 0.3)); }
          else if (wxK === 'Drizzle') { const c = f.far ? mix(RAIN, amb, 0.4) : RAIN; put(g, x, y, c); put(g, x, y + 1, c); put(g, x - ls, y + 2, mix(c, amb, 0.4)); }
          else { put(g, x, y, f.lc); put(g, x + 1, y + (Math.sin(t * 5 + f.ph * 8) > 0 ? 1 : 0), mix(f.lc, CR_COAL[4], 0.3)); }
        }
        void tapX; void tapY;
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Copper Kettle: gleaming copper cider kettle warming at the roaster rim with curling fragrant steam!
          const kx1 = clamp(cs > 0 ? x0 - 2 : x1 + 2, 4, n - 5), ky1 = yT - 1;
          const cpD = hx('#682c16'), cpM = hx('#c86430'), cpH = hx('#f8b26a'), cpG = hx('#fff2b4');
          // kettle belly, handle arch, spout & gleaming highlight
          rect(g, kx1 - 2, ky1 - 2, 5, 3, cpM);
          rect(g, kx1 - 1, ky1 - 3, 3, 1, cpH);
          put(g, kx1 - 2, ky1 - 1, cpD); put(g, kx1 + 2, ky1, cpD);
          put(g, kx1 - 1, ky1 - 2, cpG); // firelight glint
          put(g, kx1, ky1 - 4, cpD); put(g, kx1 - 1, ky1 - 4, cpM); put(g, kx1 + 1, ky1 - 4, cpM);
          put(g, kx1 + cs * 3, ky1 - 2, cpH); put(g, kx1 + cs * 3, ky1 - 3, cpM);
          // gentle steam wisps curling from spout
          for (let k = 0; k < 3; k++) {
            const p = (t * 0.65 + k * 0.33) % 1;
            const sx1 = Math.round(kx1 + cs * 3 + Math.sin(t * 2.5 + k * 2) * 1.1);
            const sy1 = Math.round(ky1 - 4 - p * 8);
            if (sx1 >= 0 && sx1 < n && sy1 >= 0 && sy1 < n) d[sy1 * n + sx1] = mix(d[sy1 * n + sx1], hx('#f4ece4'), 0.65 * (1 - p));
          }
        } else if (rf.tier === 2) {
          // Secret · Alley Cat: cosy tuxedo cat in a tiny crimson scarf warming itself beside the glowing coals!
          const dirC = cs > 0 ? 1 : -1;
          const ax1 = clamp(cs > 0 ? 6 : n - 7, 5, n - 6), ay1 = yB;
          const fur = hx('#1c1e28'), furH = hx('#363a4c'), bib = hx('#f4f0e8'), scf = hx('#d83a34'), eyeC = hx('#ffcf4a');
          const curl = Math.sin(t * 2.6) > 0.3 ? -1 : 0;
          // curling tail
          put(g, ax1 - dirC * 3, ay1, fur); put(g, ax1 - dirC * 4, ay1 - 1 + curl, fur); put(g, ax1 - dirC * 4, ay1 - 2 + curl, bib);
          // seated body & white tuxedo chest/paws
          rect(g, ax1 - 2, ay1 - 3, 5, 4, fur);
          put(g, ax1 - dirC, ay1 - 2, furH);
          rect(g, ax1 + (dirC > 0 ? 0 : -1), ay1 - 2, 2, 3, bib);
          // crimson knitted scarf with fluttering end
          rect(g, ax1 - 2, ay1 - 4, 5, 1, scf);
          put(g, ax1 - dirC * 3, ay1 - 3, scf);
          // round head, pointed ears & blinking amber eyes facing the coals
          rect(g, ax1 - 2, ay1 - 7, 5, 3, fur);
          put(g, ax1 - 2, ay1 - 8, fur); put(g, ax1 + 2, ay1 - 8, fur);
          const blink = (Math.floor(t * 1.5) % 5 === 0) && ((t * 1.5) % 1 < 0.2);
          put(g, ax1, ay1 - 6, blink ? furH : eyeC);
          put(g, ax1 + dirC * 2, ay1 - 6, blink ? furH : eyeC);
        }
      };
    },
  });

  // ================================================================ 2. ROWING BOAT
  const RB_HOURS = {
    Dawn: { sky: pal(['#4c5880', '#626e98', '#8486a6', '#a898ae', '#cbaaa8', '#e6c09e']), sun: pal(['#f0be72', '#ffdc96', '#fff4d4']), mist: hx('#d8cdd0'), amb: hx('#525c7c'), water: pal(['#28304e', '#364062', '#4a5276', '#626686', '#848098']) },
    Sunrise: { sky: pal(['#545e90', '#727aa6', '#9c8aa8', '#c898a0', '#e6aa8c', '#f4c486']), sun: pal(['#ffae58', '#ffd27a', '#fff0c4']), mist: hx('#ecc8b8'), amb: hx('#58587e'), water: pal(['#2a2c4c', '#3c3a5e', '#544a6c', '#725e76', '#96787e']) },
    'Golden Mist': { sky: pal(['#58627a', '#747a8e', '#98949a', '#bca894', '#d8ba88', '#ecd098']), sun: pal(['#e8b862', '#f8d888', '#fff2c4']), mist: hx('#e2d6be'), amb: hx('#5e5e72'), water: pal(['#2c3448', '#3e465a', '#565c6c', '#76747a', '#9c9288']) },
    'Blue Dusk': { sky: pal(['#1a2444', '#283660', '#3c4c7a', '#586290', '#7c749e', '#a4849e']), sun: pal(['#e89468', '#f8b882', '#ffe0b4']), mist: hx('#888ca8'), amb: hx('#242c4c'), water: pal(['#10162c', '#18223e', '#243254', '#38466a', '#545c7e']) },
    Moonrise: { sky: pal(['#0a1026', '#101836', '#182448', '#22325c', '#304470', '#425884']), sun: pal(['#b4c8e4', '#dce8f8', '#f6faff']), mist: hx('#6e82a4'), amb: hx('#121a34'), water: pal(['#080c1c', '#0e162e', '#162242', '#223258', '#344870']) },
  };
  const RB_TREES = {
    Gold: [['#5a4632', '#8e6c2e', '#c49a38', '#e4c25a', '#f6e090'], ['#4e3a2c', '#86602c', '#b8862e', '#dcae4c', '#f0d07a']],
    Copper: [['#5a3026', '#94482a', '#c66a30', '#e48e48', '#f4b26a'], ['#583a28', '#8c5a2a', '#bc8034', '#dca452', '#f0c87c']],
    Mixed: [['#5a4632', '#8e6c2e', '#c49a38', '#e4c25a', '#f6e090'], ['#58282a', '#923a2c', '#c25434', '#e07a4a', '#f2a46c'], ['#2c3a30', '#3e5038', '#587042', '#7a8c50', '#a4ac6c']],
  };
  const RB_HULLS = {
    'Green Skiff': ['#16241f', '#22382e', '#34503e', '#4e6c52', '#7e9a76'],
    'Wood Clinker': ['#2a1a14', '#4a2c1c', '#6e4428', '#966236', '#c48c52'],
    'Blue Dory': ['#161c2c', '#202c44', '#2e4060', '#46607e', '#7890aa'],
    'Red Dinghy': ['#2a1418', '#46201e', '#6a2e26', '#8e4432', '#c07454'],
    'Lantern Boat': ['#1e161a', '#362220', '#583428', '#824e34', '#b87c4a'],
  };
  const RB_OAR = pal(['#4a3424', '#7a5636', '#b0844e', '#d8b07a']);
  const RB_SKIN = pal(['#5a3630', '#8a5644', '#b27a5c']);
  const FISH = K.spr(['.aab.', 'aaabc', '.bb..']);
  const LEAF = K.spr(['.aa', 'aab', 'b..']);
  const LEAF2 = K.spr(['aa..', 'aabb', '..b.']);

  // ---- Rowing Boat: Legendary renderers (3 transformative worlds)
  function makeRBLegendary(leg, g) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const dir = LR.sign(), bx = 25 + LR.int(-3, 3), yw = 37;

    if (leg.id === 0) {
      // ---- Legendary 1: Vector Scull (Tron-like — Holo-Vector HUD: electric blue & gold glowing wireframe outlines with targeting ticks & live scan sweep)
      const gridK = LR.pick(['Tron Cyan & Gold', 'Solar Orange & Ice', 'Pulse Magenta & Cyan']);
      const telK = LR.pick(['Lock-On Reticle', 'Sonar Sweep']);
      const skyK = LR.pick(['Vector Peaks', 'Data Spire City']);
      T(g, 'Vector Grid', gridK); T(g, 'Telemetry', telK); T(g, 'Skyline', skyK);
      const TR = {
        'Tron Cyan & Gold': { vd: pal(['#040714', '#060c20', '#0a1432']), pri: pal(['#0c305e', '#166ec0', '#30c4ff', '#9cf2ff', '#eafcff']), sec: pal(['#5e300c', '#c87214', '#ffb82e', '#ffe680', '#fffce0']) },
        'Solar Orange & Ice': { vd: pal(['#080614', '#120c20', '#1c122e']), pri: pal(['#58220c', '#c44e14', '#ff8c24', '#ffd068', '#fff8d4']), sec: pal(['#0e3468', '#1c78d8', '#4cd2ff', '#a8f4ff', '#ecfcff']) },
        'Pulse Magenta & Cyan': { vd: pal(['#080514', '#120a24', '#1c1036']), pri: pal(['#561048', '#b8248e', '#ff54c4', '#ffa4e4', '#ffe8f8']), sec: pal(['#0c3858', '#1888bc', '#3ee4ff', '#a4f8ff', '#ecfeff']) },
      }[gridK];
      const H = 21, bg = K.layer(n);
      grad(bg, 0, H, TR.vd);
      // Sparse vector starfield ticks
      for (let k = 0; k < 22; k++) put(bg, LR.int(2, n - 3), LR.int(2, H - 5), k < 6 ? TR.sec[2] : TR.pri[1]);
      // Segmented retro-vector sun/orb
      const sunX = dir > 0 ? LR.int(11, 17) : LR.int(33, 39), sunY = 12;
      for (let y = sunY - 6; y <= sunY + 5; y++) {
        if (y >= H || (y > sunY && (y & 1))) continue;
        for (let x = sunX - 6; x <= sunX + 6; x++) {
          const r2 = (x - sunX) * (x - sunX) + (y - sunY) * (y - sunY);
          if (r2 <= 30) bg.d[y * n + x] = r2 > 22 ? TR.sec[3] : (y < sunY ? TR.sec[4] : TR.sec[2]);
        }
      }
      // Wireframe Tron horizon skyline (Vector Peaks OR Data Spire City!)
      if (skyK === 'Vector Peaks') {
        const peaks = [[4, 10, 8], [15, 13, 10], [29, 12, 9], [42, 11, 11]];
        for (const [px, pw, ph] of peaks) {
          X.poly(bg, [px - pw, H, px, H - ph, px + pw, H], TR.vd[1]);
          line(bg, px - pw, H, px, H - ph, TR.pri[2]);
          line(bg, px, H - ph, px + pw, H, TR.pri[3]);
          line(bg, px, H - ph, px, H, TR.pri[1]);
        }
      } else {
        for (let x = 2; x < n - 3; x += 6) {
          const th = 4 + Math.floor(K.hash(x, 4, seed) * 10);
          rect(bg, x, H - th, 5, th, TR.vd[1]);
          rect(bg, x, H - th, 5, 1, TR.pri[3]);
          rect(bg, x, H - th, 1, th, TR.pri[2]);
          rect(bg, x + 4, H - th, 1, th, TR.pri[1]);
          for (let wy = H - th + 2; wy < H - 1; wy += 3) put(bg, x + 2, wy, (wy & 1) ? TR.sec[3] : TR.pri[2]);
        }
      }
      // Pitch-dark perspective water void + converging radial perspective grid rays
      grad(bg, H, n, pal(['#050a1c', '#040816', '#030612']));
      for (let k = -7; k <= 7; k++) {
        line(bg, 25 + k * 2.6, H, 25 + k * 14, n - 1, TR.pri[0]);
      }
      // Blazing neon horizon datum line
      rect(bg, 0, H, n, 1, TR.pri[3]);
      // Crisp HUD corner frame brackets & telemetry scale ticks
      for (const [bx2, by2, dx2, dy2] of [[1, 1, 1, 1], [n - 2, 1, -1, 1], [1, n - 2, 1, -1], [n - 2, n - 2, -1, -1]]) {
        line(bg, bx2, by2, bx2 + dx2 * 5, by2, TR.sec[2]);
        line(bg, bx2, by2, bx2, by2 + dy2 * 5, TR.sec[2]);
      }
      for (let ty = 8; ty <= 18; ty += 3) { put(bg, 2, ty, TR.pri[2]); put(bg, n - 3, ty, TR.pri[2]); }
      const base = Uint32Array.from(bg.d);

      // Precompute wireframe hull silhouette coordinates
      const Lh = 30, xs = bx - Lh / 2;
      const hullTop = new Int16Array(Lh + 1), hullBot = new Int16Array(Lh + 1), hullX = new Int16Array(Lh + 1);
      for (let q = 0; q <= Lh; q++) {
        const u = q / Lh;
        hullX[q] = Math.round(dir > 0 ? xs + q : xs + Lh - q);
        hullTop[q] = Math.round(yw - 4 - Math.pow(2 * u - 1, 2) * 3.4);
        hullBot[q] = yw + 1 - (u > 0.8 ? Math.round(((u - 0.8) / 0.2) * 4) : 0);
      }
      const hits = []; let tapT = -99;
      return (t) => {
        for (const tp of g.input.taps()) { tapT = t; hits.push({ x: tp.x * n, y: clamp(tp.y * n, H + 2, n - 3), t0: t, fish: true }); }
        const drag = g.input.down && g.input.inside;
        if (drag && hits.length < 24) hits.push({ x: g.input.x * n, y: clamp(g.input.y * n, H + 2, n - 2), t0: t, fish: false });
        d.set(base);
        // Scrolling perspective horizontal grid lines on the Tron water plane!
        for (let k = 0; k < 7; k++) {
          const u = ((k / 7 + t * 0.22) % 1);
          const gy = Math.round(H + 1 + u * u * (n - H - 2));
          const col = u > 0.65 ? TR.pri[2] : TR.pri[1];
          for (let x = 1; x < n - 1; x++) d[gy * n + x] = mix(d[gy * n + x], col, 0.72);
        }
        // Telemetry overlay: Sweeping Sonar Radar arc OR Lock-On Reticle!
        if (telK === 'Sonar Sweep') {
          const sa = -Math.PI * 0.88 + ((t * 0.9) % 1) * Math.PI * 0.76;
          line(g, 25, H, 25 + Math.cos(sa) * 20, H + Math.sin(sa) * 18, TR.sec[2]);
          ring(g, 25, H, 12, 5, TR.pri[1], 0.65);
        } else {
          // Animated side speed-gauge bar
          const lvl = 3 + Math.round((Math.sin(t * 2.5) * 0.5 + 0.5) * 5);
          for (let k = 0; k < lvl; k++) rect(g, 2, n - 8 - k * 2, 2, 1, k > 4 ? TR.sec[3] : TR.pri[2]);
        }
        // Glowing hard-light oar wake rings astern!
        const PER = 2.6, si = Math.floor(t / PER);
        for (let k = 0; k < 3; k++) {
          const a = t - (si - k) * PER;
          if (a < 0 || a > 4.2) continue;
          const rx = bx + dir * 7 - dir * a * 2.8, ry = yw + 3, rr = 2 + a * 3.0;
          ring(g, rx, ry, rr, Math.max(1.0, rr * 0.3), a < 1.3 ? TR.sec[3] : TR.sec[2], step(Math.min(0.95, 1.05 * (1 - a / 4.2)), 5));
        }
        // Hard-light waterline speed ribbon under & behind hull
        for (let x = Math.max(2, bx - 18); x < Math.min(n - 2, bx + 18); x++) {
          const tail = (x - bx) * dir < 0;
          d[(yw + 2) * n + x] = mix(d[(yw + 2) * n + x], tail ? TR.sec[3] : TR.pri[3], tail ? 0.72 : 0.45);
        }
        // Wireframe Vector Scull hull (dark void interior + blazing electric wireframe contour + ribs!)
        const bob = Math.round(Math.sin(t * 2.4) * 0.8);
        for (let q = 0; q <= Lh; q++) {
          const x = hullX[q], y0 = hullTop[q] + bob, y1 = hullBot[q] + bob;
          for (let y = y0; y <= y1; y++) {
            const isEdge = y === y0 || y === y1 || q === 0 || q === Lh;
            const isRib = (q % 5 === 0) || y === y0 + 2;
            put(g, x, y, isEdge ? TR.pri[4] : isRib ? TR.pri[2] : TR.vd[0]);
          }
        }
        // Glowing gold wireframe rower + hard-light sculling oar (bold readable silhouette!)
        const p = (t % PER) / PER, lean = Math.sin(p * TAU) * 1.6;
        const rx = bx, ry = yw - 4 + bob;
        const shX = rx - dir * lean, shY = ry - 6;
        K.thick(g, rx, ry, shX, shY, 6, TR.vd[0]);
        K.thick(g, rx, ry, shX, shY, 3, TR.sec[2]);
        line(g, rx + dir, ry, shX + dir, shY, TR.sec[4]);
        K.ell(g, shX, shY - 2.6, 3.0, 3.0, TR.vd[0]);
        ring(g, shX, shY - 2.6, 2.5, 2.5, TR.sec[4], 1);
        put(g, Math.round(shX + dir), Math.round(shY - 2.6), TR.pri[4]); // Tron visor glint!
        const ox1 = rx + dir * 2, oy1 = ry - 2, ox2 = ox1 - dir * (11 + lean * 2.2), oy2 = yw + 4 + bob;
        line(g, shX, shY + 1, ox1, oy1, TR.sec[3]);
        line(g, ox1, oy1, ox2, oy2, TR.pri[4]);
        rect(g, Math.round(ox2) - 2, Math.round(oy2), 4, 2, TR.sec[4]);
        // Dynamic Lock-On targeting brackets around boat
        if (telK === 'Lock-On Reticle') {
          const lx0 = bx - 17, lx1 = bx + 17, ly0 = yw - 15 + bob, ly1 = yw + 4 + bob;
          for (const [cx2, cy2, dx2, dy2] of [[lx0, ly0, 1, 1], [lx1, ly0, -1, 1], [lx0, ly1, 1, -1], [lx1, ly1, -1, -1]]) {
            line(g, cx2, cy2, cx2 + dx2 * 3, cy2, TR.sec[3]); line(g, cx2, cy2, cx2, cy2 + dy2 * 2, TR.sec[3]);
          }
        }
        // Live horizontal HUD scan sweep passing across the frame!
        const scanX = Math.floor((t * 17) % (n + 10)) - 5;
        if (scanX >= 1 && scanX < n - 1) {
          for (let y = 1; y < n - 1; y++) {
            d[y * n + scanX] = mix(d[y * n + scanX], TR.pri[4], 0.24);
          }
        }
        // Interactive targeting lock rings & wireframe laser fish on tap/drag!
        for (let k = hits.length - 1; k >= 0; k--) {
          const F = hits[k], a = t - F.t0; if (a > 2.0) { hits.splice(k, 1); continue; }
          const rr = 1.6 + a * (F.fish ? 3.8 : 2.0);
          ring(g, F.x, F.y, rr, Math.max(0.9, rr * 0.34), TR.sec[3], 0.9 * (1 - a / 2.0));
          if (F.fish && a < 0.72) {
            const q = a / 0.72;
            K.blit(g, FISH, F.x - 2 + q * 5, F.y - 2 - Math.sin(q * Math.PI) * 7, { a: TR.sec[4], b: TR.pri[3], c: TR.pri[2] }, dir < 0);
          }
        }
        if (drag) {
          const gx = Math.round(g.input.x * n), gy = Math.round(g.input.y * n);
          line(g, gx - 3, gy, gx + 3, gy, TR.sec[4]); line(g, gx, gy - 3, gx, gy + 3, TR.sec[4]);
        }
        void tapT;
      };
    }

    if (leg.id === 1) {
      // ---- Legendary 2: Bioluminescent Bay (Midnight starry cove with electric sea-fire ripples & glowing jellies!)
      const glowK = LR.pick(['Cerulean Sea-Fire', 'Amethyst Tide', 'Coral Aurora']);
      const skyK = LR.pick(['Milky Way', 'Shooting Stars']);
      const lifeK = LR.pick(['Glowing Jellies', 'Manta Shadow']);
      T(g, 'Sea-Fire', glowK); T(g, 'Night Sky', skyK); T(g, 'Sea Life', lifeK);
      const GL = {
        'Cerulean Sea-Fire': pal(['#0c2848', '#14588a', '#24a8dc', '#7ae8ff', '#e4fcff']),
        'Amethyst Tide': pal(['#201040', '#542288', '#a044e0', '#df8eff', '#fae8ff']),
        'Coral Aurora': pal(['#30101c', '#7a2232', '#d64844', '#ff9874', '#fff0d4']),
      }[glowK];
      const H = 17, ink = hx('#050816');
      const bg = K.layer(n);
      grad(bg, 0, H, pal(['#040614', '#080c22', '#0d1432', '#141e44']));
      // Milky Way or crisp starfield
      for (let k = 0; k < 40; k++) {
        const sx = LR.int(1, n - 2), sy = LR.int(1, H - 3);
        put(bg, sx, sy, k < 10 ? GL[3] : hx('#7888b4'));
      }
      if (skyK === 'Milky Way') {
        for (let k = 0; k < 28; k++) {
          const u = k / 28, sx = Math.round(4 + u * 42 + (LR() - 0.5) * 6), sy = Math.round(13 - u * 10 + (LR() - 0.5) * 3);
          if (sy >= 0 && sy < H - 2) bg.d[sy * n + clamp(sx, 0, n - 1)] = mix(bg.d[sy * n + clamp(sx, 0, n - 1)], GL[2], 0.48);
        }
      }
      // dark silhouetted rocky cove & pines
      for (let x = 0; x < n; x++) {
        const ch = Math.round(H - 2 - (Math.abs(x - 25) > 10 ? (Math.abs(x - 25) - 10) * 0.35 : 0) - Math.sin(x * 0.35 + seed) * 1.2);
        for (let y = ch; y < H; y++) bg.d[y * n + x] = hx('#080c1c');
      }
      // dark velvety ocean water
      grad(bg, H, n, pal(['#0a122a', '#080e22', '#060a1a', '#040814']));
      // subtle glowing shore waterline glint
      for (let x = 0; x < n; x++) bg.d[H * n + x] = mix(bg.d[H * n + x], GL[1], 0.65);
      const base = Uint32Array.from(bg.d);

      // Dark sleek boat silhouette with glowing rim along waterline
      const BL = K.layer(n), Lh = 32, xs = bx - Lh / 2;
      for (let q = 0; q <= Lh; q++) {
        const u = q / Lh, x = Math.round(dir > 0 ? xs + q : xs + Lh - q);
        const y0 = Math.round(yw - 4 - Math.pow(2 * u - 1, 2) * 3), y1 = yw + 1;
        for (let y = y0; y <= y1; y++) put(BL, x, y, y === y0 ? GL[2] : (y === y1 ? GL[3] : hx('#12182c')));
      }
      const ox = Math.round(bx - dir), oy = yw - 5;
      const trails = []; // glowing interactive trails & fish
      const jellies = [];
      for (let k = 0; k < 4; k++) jellies.push({ x: 8 + k * 11 + LR.range(-2, 2), y: H + 5 + (k & 1) * 14, ph: LR() * TAU });

      return (t) => {
        for (const tp of g.input.taps()) {
          trails.push({ x: tp.x * n, y: clamp(tp.y * n, H + 2, n - 3), t0: t, fish: true });
        }
        const drag = g.input.down && g.input.inside;
        if (drag && trails.length < 32) {
          trails.push({ x: g.input.x * n, y: clamp(g.input.y * n, H + 2, n - 2), t0: t, fish: false });
        }
        d.set(base);
        // Shooting stars
        if (skyK === 'Shooting Stars') {
          const u = (t * 0.4) % 1;
          if (u < 0.35) { const q = u / 0.35, sx = 8 + q * 28, sy = 3 + q * 9; line(g, sx, sy, sx - 5, sy - 1.6, GL[3]); put(g, sx, sy, GL[4]); }
        }
        // Subtle shimmering sea-fire sparkles along the surface
        for (let k = 0; k < 18; k++) {
          const sx = Math.floor(K.hash(k, Math.floor(t * 2.5), seed) * n);
          const sy = H + 2 + Math.floor(K.hash(k, 7, seed) * (n - H - 4));
          put(g, sx, sy, (k & 3) === 0 ? GL[3] : GL[1]);
        }
        // Underwater glowing jellies or gliding manta shadow!
        if (lifeK === 'Glowing Jellies') {
          for (const J of jellies) {
            const jx = ((J.x + t * 0.7 * -dir) % (n - 6) + n - 6) % (n - 6) + 3;
            const jy = J.y + Math.sin(t * 2 + J.ph) * 1.4;
            const pulse = 0.65 + 0.35 * Math.sin(t * 3 + J.ph);
            puff(g, jx, jy, 2.4, GL[2], 0.4 * pulse);
            put(g, Math.round(jx), Math.round(jy - 1), GL[4]);
            put(g, Math.round(jx - 1), Math.round(jy + 1), GL[2]); put(g, Math.round(jx + 1), Math.round(jy + 1), GL[2]);
          }
        } else {
          // Graceful gliding glowing manta silhouette under the water
          const mx = ((t * 4.5 * dir + 10) % (n + 16) + n + 16) % (n + 16) - 8, my = H + 11 + Math.sin(t * 1.4) * 3;
          puff(g, mx, my, 5.5, GL[1], 0.55);
          X.poly(g, [mx - 5, my, mx, my - 3, mx + 5, my, mx, my + 2], GL[2]);
          line(g, mx, my, mx - dir * 8, my + Math.sin(t * 5) * 1.5, GL[3]);
        }
        // Glowing oar-stroke bioluminescent rings (bold luminous wakes!)
        const PER = 2.8, si = Math.floor(t / PER);
        for (let k = 0; k < 4; k++) {
          const a = t - (si - k) * PER;
          if (a < 0 || a > 5.0) continue;
          const rx = ox + dir * 10 - dir * a * 2.4, ry = yw + 3, rr = 2.4 + a * 3.1;
          ring(g, rx, ry, rr, Math.max(1.1, rr * 0.34), a < 1.6 ? GL[4] : GL[3], step(Math.min(1, 1.1 * (1 - a / 5)), 5));
        }
        // Glowing waterline reflection under hull
        for (let x = Math.max(0, bx - 15); x < Math.min(n, bx + 16); x++) {
          d[(yw + 2) * n + x] = mix(d[(yw + 2) * n + x], GL[3], 0.65 + 0.25 * Math.sin(x * 0.5 + t * 5));
          if (yw + 3 < n) d[(yw + 3) * n + x] = mix(d[(yw + 3) * n + x], GL[2], 0.35);
        }
        // Boat, rower silhouette with glowing rim, glowing oar blade
        over(g, BL);
        const p = (t % PER) / PER, th = 0.8 - 1.3 * Math.sin(p * Math.PI);
        const shX = ox + dir * (2 - Math.sin(p * Math.PI) * 1.8), shY = oy - 6;
        K.thick(g, ox + dir * 2, oy, shX, shY, 5, hx('#121a30'));
        line(g, ox + dir * 3, oy, shX + dir * 2, shY, GL[3]);
        K.ell(g, shX, shY - 2.6, 2.7, 2.7, (x, y, ex, ey) => ey < -0.25 ? GL[3] : hx('#18223c'));
        const bxp = ox + dir * 13 * Math.sin(th), byp = yw + 2 + 3 * Math.cos(th);
        line(g, shX, shY + 1, bxp, byp, GL[3]);
        rect(g, Math.round(bxp) - 2, Math.round(byp), 4, 2, GL[4]);
        puff(g, bxp, byp, 3.6, GL[3], 0.52);
        // Interactive glowing trails & leaping crystal fish
        for (let k = trails.length - 1; k >= 0; k--) {
          const tr = trails[k], a = t - tr.t0;
          if (a > 2.4) { trails.splice(k, 1); continue; }
          const rr = 1.4 + a * (tr.fish ? 3.2 : 1.6);
          ring(g, tr.x, tr.y, rr, Math.max(0.8, rr * 0.35), a < 0.7 ? GL[4] : GL[3], 0.85 * (1 - a / 2.4));
          if (tr.fish && a < 0.75) {
            const q = a / 0.75;
            K.blit(g, FISH, tr.x - 2 + q * 5, tr.y - 2 - Math.sin(q * Math.PI) * 7, { a: GL[4], b: GL[3], c: GL[2] }, dir < 0);
          }
        }
        void ink;
      };
    }

    // ---- Legendary 3: Mercury Skiff (Metal — Liquid Mercury Chrome: mirror-polished liquid silver reflections, razor white speculars, dark obsidian)
    const finK = LR.pick(['Pure Mercury', 'Titanium Ice', 'Rose Quicksilver']);
    const celK = LR.pick(['Chrome Eclipse', 'Twin Moons']);
    const hullK = LR.pick(['Razor Shell', 'Sculpted Gondola']);
    T(g, 'Finish', finK); T(g, 'Celestial', celK); T(g, 'Hull Form', hullK);
    const MC = {
      'Pure Mercury': { sky: pal(['#050710', '#090d1c', '#10172c', '#1a2440']), obs: hx('#060812'), chr: pal(['#141c2e', '#2c3a56', '#5c7094', '#9cb2d4', '#dce8fa', '#ffffff']), rim: hx('#c8dcfa') },
      'Titanium Ice': { sky: pal(['#040912', '#081222', '#0e1d36', '#162c4e']), obs: hx('#050a14'), chr: pal(['#102032', '#22405e', '#4c789e', '#8ec0e0', '#d4f0fc', '#f8feff']), rim: hx('#8ee8ff') },
      'Rose Quicksilver': { sky: pal(['#0a0612', '#140c20', '#201430', '#322044']), obs: hx('#090510'), chr: pal(['#1e1628', '#40304c', '#7a6282', '#baa2bc', '#eedce8', '#fff8fc']), rim: hx('#ffc8dc') },
    }[finK];
    const H = 21, bg = K.layer(n);
    grad(bg, 0, H, MC.sky);
    // Razor-crisp metallic star glints in obsidian sky
    for (let k = 0; k < 26; k++) put(bg, LR.int(1, n - 2), LR.int(1, H - 4), k < 6 ? MC.chr[5] : MC.chr[2]);
    // Celestial chrome light source
    const celX = dir > 0 ? LR.int(14, 21) : LR.int(29, 36), celY = 10;
    if (celK === 'Chrome Eclipse') {
      shine(bg, halo(n, celX, celY, 13, 5), MC.chr[3], 0.45);
      K.ell(bg, celX, celY, 5.8, 5.8, (x, y, ex, ey) => { const r = Math.hypot(ex, ey); return r > 0.8 ? MC.chr[5] : r > 0.68 ? MC.rim : MC.obs; });
      // Razor horizontal eclipse flare lines
      line(bg, celX - 11, celY, celX + 11, celY, MC.chr[4]);
      line(bg, celX - 6, celY, celX + 6, celY, MC.chr[5]);
    } else {
      shine(bg, halo(n, celX, celY, 11, 4), MC.chr[3], 0.42);
      K.ell(bg, celX, celY, 4.6, 4.6, (x, y, ex, ey) => (ex * 0.6 - ey * 0.7) > 0.35 ? MC.chr[5] : (ex < -0.2 ? MC.chr[1] : MC.chr[3]));
      const m2x = celX + dir * 9, m2y = celY - 3;
      K.ell(bg, m2x, m2y, 2.3, 2.3, (x, y, ex, ey) => ex > 0.1 || ey < -0.2 ? MC.chr[5] : MC.chr[2]);
    }
    // Jagged dark obsidian cliffs with 1px razor-chrome lit edge facing the celestial light
    for (let x = 0; x < n; x++) {
      const distC = Math.abs(x - 25);
      const ridge = Math.round(H - 1 - (distC > 9 ? (distC - 9) * 0.42 : 0) - Math.abs(Math.sin(x * 0.27 + seed)) * 3.2);
      for (let y = Math.max(2, ridge); y < H; y++) {
        bg.d[y * n + x] = y === ridge ? (Math.abs(x - celX) < 16 ? MC.chr[4] : MC.chr[2]) : MC.obs;
      }
    }
    // Mirror-polished obsidian horizon base
    grad(bg, H, n, pal([finK === 'Rose Quicksilver' ? '#0c0714' : '#060914', '#0a1020', '#060812']));
    for (let x = 0; x < n; x++) bg.d[H * n + x] = Math.abs(x - celX) < 12 ? MC.chr[5] : MC.chr[2];
    const base = Uint32Array.from(bg.d);

    // Sculpted liquid-chrome boat hull coordinates (precomputed!)
    const Lh = hullK === 'Razor Shell' ? 36 : 30, xs = bx - Lh / 2;
    const hX = new Int16Array(Lh + 1), hY0 = new Int16Array(Lh + 1), hY1 = new Int16Array(Lh + 1);
    for (let q = 0; q <= Lh; q++) {
      const u = q / Lh;
      hX[q] = Math.round(dir > 0 ? xs + q : xs + Lh - q);
      const bowLift = hullK === 'Sculpted Gondola' ? Math.pow(2 * u - 1, 2) * 5.8 : Math.pow(2 * u - 1, 2) * 2.2;
      hY0[q] = Math.round(yw - 3.5 - bowLift);
      hY1[q] = yw + 1 - (u > 0.85 ? Math.round(((u - 0.85) / 0.15) * 4) : 0);
    }
    const drops = []; let tapT = -99;
    return (t) => {
      for (const tp of g.input.taps()) { tapT = t; drops.push({ x: tp.x * n, y: clamp(tp.y * n, H + 2, n - 3), t0: t, splash: true }); }
      const drag = g.input.down && g.input.inside;
      const specShift = drag ? (g.input.x * n - celX) * 0.55 : Math.sin(t * 0.8) * 2.5;
      if (drag && drops.length < 22) drops.push({ x: g.input.x * n, y: clamp(g.input.y * n, H + 2, n - 2), t0: t, splash: false });
      d.set(base);
      // Liquid Mercury chrome surface: horizontal mirror-silver ripples & blazing reflection pillar on dark obsidian!
      const colX = celX + specShift;
      for (let y = H + 1; y < n; y++) {
        const k = (y - H) / (n - H), row = y * n;
        const spread = 4.5 + k * 13;
        const rowWave = Math.sin(y * 0.92 - t * 2.8) + Math.sin(y * 0.41 + t * 1.6) * 0.45;
        const driftX = Math.sin(y * 0.65 + t * 2.1) * 2.2;
        for (let x = 0; x < n; x++) {
          const dx = Math.abs(x - (colX + driftX));
          const inPillar = dx < spread;
          const rip = rowWave + Math.sin(x * 0.16 - t * 1.9 + y * 0.12) * 0.38;
          if (inPillar && rip > 0.62) d[row + x] = dx < spread * 0.48 ? MC.chr[5] : MC.chr[4];
          else if (inPillar && rip > 0.08) d[row + x] = MC.chr[3];
          else if (rip > 0.92) d[row + x] = MC.chr[3];
          else if (rip > 0.48) d[row + x] = MC.chr[1];
          else d[row + x] = MC.obs;
        }
      }
      // Liquid mercury oar ripples (obsidian trough + razor-white crest!)
      const PER = 2.8, si = Math.floor(t / PER);
      for (let k = 0; k < 3; k++) {
        const a = t - (si - k) * PER;
        if (a < 0 || a > 4.4) continue;
        const rx = bx + dir * 7 - dir * a * 2.4, ry = yw + 3, rr = 2 + a * 3.0;
        ring(g, rx, ry + 0.6, rr, Math.max(1.0, rr * 0.32), MC.obs, 0.85 * (1 - a / 4.4));
        ring(g, rx, ry, rr, Math.max(1.0, rr * 0.32), a < 1.5 ? MC.chr[5] : MC.chr[4], step(Math.min(1, 1.1 * (1 - a / 4.4)), 5));
      }
      // Mirror-polished liquid chrome hull + dark obsidian keel reflection (true specular reflection!)
      const bob = Math.round(Math.sin(t * 2.0) * 0.8);
      const glintX = bx + Math.sin(t * 1.6) * 10 + (drag ? clamp((g.input.x * n - bx) * 0.4, -8, 8) : 0);
      for (let q = 0; q <= Lh; q++) {
        const x = hX[q], y0 = hY0[q] + bob, y1 = hY1[q] + bob;
        const nearGlint = Math.abs(x - glintX) < 5.0;
        const span = Math.max(1, y1 - y0);
        for (let y = y0; y <= y1; y++) {
          const f = (y - y0) / span;
          let c;
          if (y === y0) c = nearGlint ? MC.chr[5] : MC.chr[4];
          else if (y === y1) c = MC.obs;
          else if (f < 0.38) c = nearGlint ? MC.chr[5] : MC.chr[3];
          else if (f < 0.68) c = nearGlint ? MC.chr[3] : MC.chr[0];
          else c = nearGlint ? MC.chr[4] : MC.chr[2];
          put(g, x, y, c);
        }
        // Dark obsidian under-hull reflection with razor silver waterline lip
        if (y1 + 1 < n) put(g, x, y1 + 1, nearGlint ? MC.chr[5] : MC.chr[3]);
        if (y1 + 2 < n) put(g, x, y1 + 2, MC.obs);
      }
      // Sculpted chrome prow ornament on Gondola
      if (hullK === 'Sculpted Gondola') {
        const prowX = hX[Lh], prowY = hY0[Lh] + bob;
        line(g, prowX, prowY, prowX + dir * 2, prowY - 4, MC.chr[5]);
        put(g, prowX + dir * 1, prowY - 3, MC.chr[4]);
      }
      // Liquid-chrome rower silhouette with crisp obsidian halo & razor-white specular rim!
      const p = (t % PER) / PER, th = 0.8 - 1.3 * Math.sin(p * Math.PI);
      const rx = bx, ry = yw - 4 + bob;
      const shX = rx + dir * (1.2 - Math.sin(p * Math.PI) * 1.8), shY = ry - 6;
      K.thick(g, rx, ry, shX, shY, 6, MC.obs);
      K.thick(g, rx, ry, shX, shY, 4, MC.chr[1]);
      line(g, rx + dir, ry, shX + dir, shY, MC.chr[5]);
      K.ell(g, shX, shY - 2.6, 3.2, 3.2, MC.obs);
      K.ell(g, shX, shY - 2.6, 2.3, 2.3, (x, y, ex, ey) => (ey < -0.2 || ex * dir > 0.3) ? MC.chr[5] : MC.chr[1]);
      const bxp = rx + dir * 13 * Math.sin(th), byp = yw + 2 + 3 * Math.cos(th) + bob;
      line(g, shX, shY + 1, bxp, byp, MC.chr[4]);
      rect(g, Math.round(bxp) - 2, Math.round(byp), 4, 2, MC.chr[5]);
      // Interactive liquid-mercury drops & gleaming silver ripples
      for (let k = drops.length - 1; k >= 0; k--) {
        const D = drops[k], a = t - D.t0; if (a > 2.2) { drops.splice(k, 1); continue; }
        const rr = 1.5 + a * (D.splash ? 3.8 : 2.0);
        ring(g, D.x, D.y + 0.5, rr, Math.max(0.9, rr * 0.32), MC.obs, 0.75 * (1 - a / 2.2));
        ring(g, D.x, D.y, rr, Math.max(0.9, rr * 0.32), MC.chr[5], 0.92 * (1 - a / 2.2));
        if (D.splash && a < 0.7) {
          for (let s = -2; s <= 2; s++) {
            const sx = Math.round(D.x + s * a * 6), sy = Math.round(D.y - Math.sin(a / 0.7 * Math.PI) * (5 + Math.abs(s) * 1.5));
            put(g, sx, sy, MC.chr[5]);
          }
        }
      }
      void tapT;
    };
  }

  add({
    name: 'Rowing Boat', countTraits: ["Shore","Crew","Water","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap water to leap a fish, tap the boat for a strong stroke, or drag across the lake to trail ripples.',
    recipe: 'A wooden rowing boat on a still autumn lake across dawn, sunrise, dusk, or moonrise: varied shorelines with pines, birches, a boathouse, mountain cove, or weeping willows; solo rower, couple, fisher, or bow dog pulling rhythmic oar strokes whose rings drift astern. Tap water to leap a fish, tap the boat for a stroke, or drag to trail ripples. In homage to the Glass Lake collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Rowing Boat', ['Vector Scull', 'Bioluminescent Bay', 'Mercury Skiff']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeRBLegendary(leg, g);

      const { n, d } = g, seed = R.int(1, 999);
      const hourK = wchoose(R, g, 'Dawn', [['Dawn', 35], ['Sunrise', 25], ['Golden Mist', 20], ['Blue Dusk', 12], ['Moonrise', 8]]);
      const shoreK = wchoose(R, g, 'Autumn Pines', [['Autumn Pines', 35], ['Birch Grove', 25], ['Boathouse', 20], ['Mountain Cove', 12], ['Weeping Willows', 8]]);
      const hullK = wchoose(R, g, 'Green Skiff', [['Green Skiff', 35], ['Wood Clinker', 25], ['Blue Dory', 20], ['Red Dinghy', 15], ['Lantern Boat', 5]]);
      const crewK = wchoose(R, g, 'Solo Rower', [['Solo Rower', 50], ['Rower & Dog', 25], ['Couple', 15], ['Fisher', 10]]);
      const watK = wchoose(R, g, 'Still Mist', [['Still Mist', 45], ['Floating Leaves', 30], ['Flock Overhead', 15], ['Lily Pads', 10]]);
      const treeK = R.pick(Object.keys(RB_TREES));
      const dir = g.home ? 1 : R.sign(), H = g.home ? 22 : R.int(18, 24), yw = g.home ? 38 : R.int(36, 40);
      // Real framing variety across standard prints (not always dead-center!)
      const bx = g.home ? 25 : R.pick([19, 25, 31]);
      const sunX = g.home ? 22 : R.int(10, 40);
      const rf = rareOf(g, 'Rowing Boat', 'Paper Lanterns', 'Kingfisher');
      T(g, 'Hour', hourK); T(g, 'Shore', shoreK); T(g, 'Boat', hullK); T(g, 'Crew', crewK); T(g, 'Water', watK); T(g, 'Rare Find', rf.label);

      const TM = RB_HOURS[hourK], amb = TM.amb, ink = mix(hx('#141428'), amb, 0.35);
      const hasLantern = hullK === 'Lantern Boat' || hourK === 'Moonrise';

      // ---- Far shore (5 genuinely varied landscape compositions, no uniform lollipop hedge!)
      const top = K.layer(n);
      grad(top, 0, H, TM.sky);
      if (hourK === 'Moonrise' || hourK === 'Blue Dusk') {
        for (let k = 0; k < 18; k++) put(top, Math.floor(K.hash(k, 1, seed) * n), Math.floor(K.hash(k, 2, seed) * (H - 5)), mix(TM.sun[1], amb, 0.3));
      }
      const sunY = H - (g.home ? 12 : R.int(8, 14));
      shine(top, halo(n, sunX + 0.5, sunY + 0.5, 16, 5), TM.sun[0], 0.45);
      K.ell(top, sunX + 0.5, sunY + 0.5, 3.6, 3.6, (x, y, ex, ey) => ex * ex + ey * ey < 0.45 ? TM.sun[2] : TM.sun[1]);

      const fams = RB_TREES[treeK].map(pal);
      if (shoreK === 'Mountain Cove') {
        // Distant layered mountain ridges behind rocky pine islets
        for (const [layer, col, amp, off] of [[0, mix(TM.sky[2], amb, 0.4), 9, 0.11], [1, mix(TM.sky[1], amb, 0.55), 5.5, 0.19]]) {
          for (let x = 0; x < n; x++) {
            const mh = Math.round(H - 2 - amp * (0.45 + 0.55 * Math.abs(Math.sin(x * off + seed + layer * 2))));
            for (let y = Math.max(0, mh); y < H; y++) top.d[y * n + x] = col;
          }
        }
      }
      // Varied clustered treeline (gaps, varied heights, conical pines + broad crowns)
      const L = K.layer(n);
      for (let x = -2; x < n + 2;) {
        if (shoreK === 'Boathouse' && x > (bx < 25 ? 28 : 4) && x < (bx < 25 ? 45 : 21)) { x += 4; continue; }
        const gap = K.hash(Math.round(x), 12, seed) < 0.18;
        if (gap) { x += 5; continue; }
        const fam = R.pick(fams), sx = Math.sign(sunX - x) || 1;
        const pine = (shoreK === 'Autumn Pines' || shoreK === 'Mountain Cove') && K.hash(Math.round(x), 3, seed) < 0.55;
        if (pine) {
          const ph = R.int(7, 13), py = H - ph;
          const pc = mix(hx('#243634'), amb, 0.35), pcL = mix(fam[3], pc, 0.5);
          X.poly(L, [x - 3, H - 1, x, py, x + 3, H - 1], pc);
          line(L, x, py, x + sx * 2, H - 2, pcL);
          x += R.range(3.5, 6);
        } else if (shoreK === 'Birch Grove') {
          const bh = R.int(8, 13), r = R.range(2.6, 3.8);
          rect(L, Math.round(x), H - bh, 1, bh, mix(hx('#e8e2d4'), amb, 0.2));
          put(L, Math.round(x), H - Math.floor(bh * 0.5), ink);
          K.ell(L, x, H - bh + 1, r, r * 1.1, (xx, yy, ex, ey) => (-ey * 0.7 + ex * sx * 0.5) > 0.2 ? fam[4] : fam[2]);
          x += R.range(4.2, 7.2);
        } else {
          const r = R.range(2.6, 4.4), cy = H - R.range(3.5, 8.5), ry = r * R.range(0.95, 1.35);
          rect(L, Math.round(x), Math.round(cy), 1, Math.max(0, H - Math.round(cy)), mix(fam[0], amb, 0.3));
          K.ell(L, x, cy, r, ry, (xx, yy, ex, ey) => { const l = -ey * 0.75 + ex * sx * 0.55; return l > 0.55 ? fam[4] : l > 0.1 ? fam[3] : l > -0.35 ? fam[2] : fam[1]; });
          x += r * R.range(1.4, 2.3);
        }
      }
      for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (L.d[i]) L.d[i] = mix(L.d[i], mix(TM.mist, TM.sky[4], 0.3), 0.28);
      }
      rect(L, 0, H, n, n - H, 0); over(top, L);

      if (shoreK === 'Boathouse') {
        // Timber boathouse on dock pilings with warm glowing window!
        const bhx = bx < 25 ? 32 : 7, bhy = H - 8;
        const BW = pal(['#2c2020', '#4e362c', '#74523e']).map(c => mix(c, amb, 0.25));
        rect(top, bhx, bhy + 2, 11, 6, BW[1]); rect(top, bhx, bhy + 2, 2, 6, BW[2]);
        X.poly(top, [bhx - 2, bhy + 2, bhx + 12, bhy + 2, bhx + 5, bhy - 3], BW[0]);
        line(top, bhx - 1, bhy + 2, bhx + 5, bhy - 3, BW[2]);
        rect(top, bhx + 4, bhy + 4, 3, 3, hx('#ffcf70'));
        shine(top, halo(n, bhx + 5.5, bhy + 5.5, 6, 3), hx('#ffae48'), 0.35);
        // dock pilings
        rect(top, bhx - 4, H - 2, 17, 1, BW[2]);
        for (const px of [bhx - 3, bhx + 1, bhx + 11]) rect(top, px, H - 2, 1, 2, BW[0]);
      }

      for (let x = 0; x < n; x++) top.d[(H - 1) * n + x] = mix(mix(fams[0][0], amb, 0.4), TM.mist, 0.15);
      for (let x = 0; x < n; x++) for (let y = H - 3; y < H - 1; y++) top.d[y * n + x] = mix(top.d[y * n + x], TM.mist, y === H - 2 ? 0.28 : 0.14);

      // ---- Lake with reflected shore
      const water = K.layer(n);
      for (let y = H; y < n; y++) {
        const k = (y - H) / (n - H), my = 2 * H - 1 - y, wr = TM.water[clamp(Math.round(4 - k * 4.5), 0, 4)];
        for (let x = 0; x < n; x++) {
          const src = my >= 0 ? top.d[my * n + x] : TM.sky[0];
          water.d[y * n + x] = mix(src, wr, clamp(0.35 + k * 0.9, 0, 0.82));
        }
      }
      for (let x = 0; x < n; x++) water.d[H * n + x] = mix(TM.mist, TM.water[3], 0.45);

      // ---- Boat hull & water reflection
      const BL = K.layer(n), Lh = 32, xs = bx - Lh / 2;
      const HU = pal(RB_HULLS[hullK]).map(c => mix(c, amb, 0.18)), rimC = mix(TM.sun[1], HU[4], 0.35);
      const sheer = u => yw - 4 - (u > 0.5 ? 3.8 * (2 * u - 1) ** 2 : 1.6 * (2 * u - 1) ** 2);
      const keel = u => yw + 1 - (u > 0.8 ? ((u - 0.8) / 0.2) ** 1.5 * 6 : 0);
      for (let q = 0; q <= Lh; q++) {
        const u = q / Lh, x = Math.round(dir > 0 ? xs + q : xs + Lh - q), y0 = Math.round(sheer(u)), y1 = Math.round(keel(u));
        for (let y = y0; y <= y1; y++) {
          const f = (y - y0) / Math.max(1, y1 - y0);
          let c = y === y0 ? rimC : y === y0 + 1 ? HU[3] : Math.abs(f - 0.55) < 0.12 ? HU[1] : f > 0.55 ? HU[2] : HU[3];
          if (q === 0 || (u > 0.84 && y === y1)) c = HU[1];
          put(BL, x, y, c);
        }
      }
      // bow lantern post if Lantern Boat or Moonrise
      const bowX = Math.round(dir > 0 ? xs + Lh - 2 : xs + 2), bowY = Math.round(sheer(0.94));
      if (hasLantern) {
        rect(BL, bowX, bowY - 4, 1, 4, HU[1]);
        rect(BL, bowX - 1, bowY - 6, 3, 3, hx('#ffc458')); put(BL, bowX, bowY - 5, hx('#fff4c8'));
      }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const c = BL.d[y * n + x]; if (!c || y > yw) continue;
        const ry = 2 * yw - y + 1; if (ry < n && ry > yw) water.d[ry * n + x] = mix(mix(c, HU[0], 0.4), TM.water[1], 0.35);
      }
      const ox = Math.round(bx - dir * 1), oy = Math.round(sheer(0.47)) - 1;
      const LAN_HALO = hasLantern ? halo(n, bowX + 0.5, bowY - 5, 11, 4) : null;
      const LAN_WAT = hasLantern ? halo(n, bowX + 0.5, yw + 5, 9, 3, 0.45) : null;

      // Foreground overhanging willow boughs or side reeds for framing variety
      const FG = K.layer(n);
      if (shoreK === 'Weeping Willows') {
        const side = bx < 25 ? 1 : -1, anchorX = side > 0 ? n - 1 : 0;
        const wc1 = mix(fams[0][1], amb, 0.2), wc2 = mix(fams[0][3], amb, 0.15);
        for (let k = 0; k < 6; k++) {
          const sx = anchorX - side * (2 + k * 2.5), len = 10 + (k % 3) * 4;
          for (let y = 0; y < len; y++) { put(FG, Math.round(sx + Math.sin(y * 0.4 + k) * 0.8), y, (y & 1) ? wc2 : wc1); }
        }
      } else if (shoreK === 'Birch Grove') {
        const side = bx < 25 ? n - 5 : 4;
        for (let k = 0; k < 4; k++) {
          const rx = side + k * 1.4 - 2, rh = 6 + (k % 2) * 3;
          line(FG, rx, n - 1, rx - (bx < 25 ? 1 : -1), n - rh, mix(hx('#2a3220'), amb, 0.25));
          rect(FG, rx - (bx < 25 ? 1 : -1), n - rh, 1, 2, hx('#5a3824'));
        }
      }

      // ---- Rower, companions & oars
      const PER = 3.2, DRV = 0.42, Lo = 15, Li = 5, thC = 0.85, thF = -0.55;
      const coat = pal(R.pick([['#2a2e44', '#3e4a6a', '#5a6a8c', '#8a98b4'], ['#3a2a1e', '#6a4c2e', '#8e6a3e', '#c09a5e'], ['#26301e', '#44543a', '#62744c', '#90a06a']])).map(c => mix(c, amb, 0.1));
      const hat = pal(R.pick([['#6a1e22', '#a8302c', '#d8584a'], ['#a86a18', '#d89a2c', '#f0c45a'], ['#244a58', '#3a7286', '#62a0ae']]));
      const coat2 = pal(R.pick([['#5e2428', '#983a34', '#d0624c'], ['#243a4e', '#3a5c7a', '#628cb0']]));
      const dogC = pal(['#4a2c1c', '#84522e', '#ba824c', '#e4bc88']);
      const ease = k => k * k * (3 - 2 * k);
      function stroke(t2) {
        const p = ((t2 % PER) + PER) % PER / PER;
        if (p < DRV) return { th: thC + (thF - thC) * ease(p / DRV), lift: 0, lean: -1 + 2 * ease(p / DRV), p };
        const q = (p - DRV) / (1 - DRV);
        return { th: thF + (thC - thF) * ease(q), lift: Math.sin(Math.PI * Math.min(1, q * 1.4)) * 2.2 + (q < 0.9 ? 0.6 : 0), lean: 1 - 2 * ease(q), p };
      }
      const blade = (th, lift, far) => far ? [ox + dir * Lo * 0.8 * Math.sin(th), yw - 1 - Lo * Math.cos(th) * 0.05 - lift] : [ox + dir * Lo * Math.sin(th), yw + 0.5 + Lo * Math.cos(th) * 0.3 - lift];
      function oar(th, lift, far) {
        const [bxp, byp] = blade(th, lift, far), hxp = ox - dir * Li * Math.sin(th), hyp = oy - 1 - Li * Math.cos(th) * 0.12;
        line(g, hxp, hyp, bxp, byp, far ? mix(RB_OAR[1], amb, 0.3) : RB_OAR[2]);
        if (!far) line(g, hxp, hyp + 1, (hxp + bxp) / 2, (hyp + byp) / 2 + 1, RB_OAR[1]);
        const ang = Math.atan2(byp - hyp, bxp - hxp), cxb = Math.round(bxp - Math.cos(ang) * 1.5), cyb = Math.round(byp - Math.sin(ang) * 1.5);
        if (far) { rect(g, cxb - 1, cyb, 3, 1, mix(RB_OAR[1], amb, 0.3)); return [hxp, hyp]; }
        const BW = lift > 0.3 ? 1 : 2;
        rect(g, cxb - 2, cyb - (BW > 1 ? 1 : 0), 5, BW, RB_OAR[3]); rect(g, cxb - 2, cyb + (BW > 1 ? 1 : 0), 5, 1, RB_OAR[1]);
        if (lift < 0.3) rect(g, cxb - 2, cyb + 1, 5, 1, mix(TM.water[3], TM.mist, 0.3));
        return [hxp, hyp];
      }

      // Leaves, lily pads, flock of birds, fast precomputed mist puffs (replaces slow per-pixel sin bands!)
      const leaves = [], nLeaves = watK === 'Floating Leaves' ? 11 : 4;
      for (let k = 0; k < nLeaves; k++) leaves.push({ x: R() * n, y: R.range(H + 3, n - 2), c: mix(R.pick(fams)[R.int(2, 4)], amb, 0.25), sp: R.range(0.6, 1.3), f: R() < 0.5 });
      const pads = [];
      if (watK === 'Lily Pads') for (let k = 0; k < 6; k++) pads.push({ x: R.range(4, n - 5), y: R.range(H + 5, n - 3), bl: k < 3 });
      const mistPuffs = [];
      for (let k = 0; k < 10; k++) mistPuffs.push({ x: k * 6.2 + R.range(-2, 2), y: H + (k % 3 === 0 ? -2 : k % 3 === 1 ? 2 : 5), r: R.range(3.5, 6.2), sp: (k & 1) ? 0.7 : -0.5, a: watK === 'Still Mist' ? 0.28 : 0.16 });
      const glitC = TM.sun[1], ringC = mix(TM.sun[2], TM.mist, 0.3);
      const fish = [], birds = [], dragRipples = [];
      let lastAuto = -1, strokeBoostT = -99, tapSeq = 0;
      const baseTop = new Uint32Array(H * n);
      for (let i = 0; i < H * n; i++) baseTop[i] = top.d[i];

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n; tapSeq++;
          if (ty <= H + 1) {
            for (let k = 0; k < 3; k++) birds.push({ x: tx + (k - 1) * 4, y: ty + (k & 1) * 2, t0: t, vx: (k & 1 ? 1 : 0.85) * dir * 7 });
          } else if (Math.abs(tx - bx) < 13 && Math.abs(ty - (yw - 4)) < 9) {
            strokeBoostT = t;
            fish.push({ x: ox + dir * 10, y: yw + 2, t0: t, splashOnly: true });
          } else {
            fish.push({ x: tx, y: ty, t0: t, splashOnly: false });
          }
        }
        const drag = g.input.down && g.input.inside;
        if (drag && g.input.y * n > H + 1 && dragRipples.length < 18) {
          dragRipples.push({ x: g.input.x * n, y: g.input.y * n, t0: t });
        }

        // Sky & shimmering water with glitter path
        d.set(baseTop);
        const rowH = H * n;
        for (let i = 0; i < n; i++) d[rowH + i] = water.d[rowH + i];
        for (let y = H + 1; y < n; y++) {
          const k = (y - H) / (n - H), sh = Math.round(Math.sin(y * 0.9 + t * 1.3) * (0.3 + k * 0.6));
          const row = y * n;
          for (let x = 0; x < n; x++) d[row + x] = water.d[row + clamp(x + sh, 0, n - 1)];
          const gl = K.hash(y, Math.floor(t * 1.6 + y * 0.37), seed);
          if (gl < 0.68) {
            const w = Math.round((1 - k * 0.6) * (gl * 4 + 1)), gx = sunX + Math.round(Math.sin(y * 1.7 + t) * (1 + k * 2));
            const xa = Math.max(0, gx - w), xb = Math.min(n - 1, gx + w);
            for (let x = xa; x <= xb; x++) d[row + x] = mix(d[row + x], glitC, Math.abs(x - gx) < w * 0.5 ? 0.68 - k * 0.3 : 0.38 - k * 0.2);
          }
        }
        // Fast soft drifting mist puffs along the shore
        for (const M of mistPuffs) {
          const mx = ((M.x + t * M.sp) % (n + 12) + n + 12) % (n + 12) - 6;
          puff(g, mx, M.y, M.r, TM.mist, M.a);
        }
        // Flock of autumn geese overhead
        if (watK === 'Flock Overhead') {
          const fx = ((t * 3.8 * dir + 10) % (n + 20) + n + 20) % (n + 20) - 10;
          for (let k = 0; k < 5; k++) {
            const gx = Math.round(fx - dir * k * 3.2), gy = Math.round(5 + Math.abs(k - 2) * 1.8 + Math.sin(t * 6 + k) * 0.7);
            const wf = Math.sin(t * 7 + k) > 0 ? -1 : 0;
            put(g, gx, gy, ink); put(g, gx - 1, gy + wf, ink); put(g, gx + 1, gy + wf, ink);
          }
        }
        for (let k = birds.length - 1; k >= 0; k--) {
          const B = birds[k], a = t - B.t0; if (a > 4) { birds.splice(k, 1); continue; }
          const gx = Math.round(B.x + B.vx * a), gy = Math.round(B.y - a * 2 + Math.sin(a * 9 + k) * 1.2);
          put(g, gx, gy, ink); put(g, gx - 1, gy - 1, ink); put(g, gx + 1, gy - 1, ink);
        }
        // Lily pads & floating leaves
        for (const P2 of pads) {
          const px = ((P2.x - dir * t * 0.25) % (n + 4) + n + 4) % (n + 4) - 2;
          K.ell(g, px, P2.y, 2.6, 1.3, mix(hx('#385a3c'), amb, 0.25));
          if (P2.bl) put(g, Math.round(px), Math.round(P2.y - 1), hx('#f4d2d6'));
        }
        for (const L2 of leaves) {
          const lx2 = ((L2.x - dir * t * L2.sp * 0.8) % (n + 6) + n + 6) % (n + 6) - 3;
          K.blit(g, L2.f ? LEAF : LEAF2, lx2, L2.y, { a: L2.c, b: mix(L2.c, ink, 0.35) });
        }
        // Oar rings
        const boostK = Math.max(0, 1 - (t - strokeBoostT) / 1.4);
        const effT = t + boostK * 0.75;
        const si = Math.floor(effT / PER);
        for (let k = 0; k < 3; k++) {
          const s0 = (si - k) * PER; if (s0 < -PER) continue;
          for (const [at, th] of [[s0, thC], [s0 + PER * DRV, thF]]) {
            const a = effT - at; if (a < 0 || a > 4.2) continue;
            const [rx, ry] = blade(th, 0, false), dx = -dir * a * 2.2, rr = 1.6 + a * 2.5;
            ring(g, rx + dx, ry + 0.5, rr, Math.max(1, rr * 0.3), ringC, step(Math.min(0.85, 1.05 * (1 - a / 4.2)), 5));
          }
        }
        // Interactive drag ripples
        for (let k = dragRipples.length - 1; k >= 0; k--) {
          const R2 = dragRipples[k], a = t - R2.t0; if (a > 1.8) { dragRipples.splice(k, 1); continue; }
          const rr = 1.2 + a * 3.4;
          ring(g, R2.x, R2.y, rr, Math.max(0.8, rr * 0.3), ringC, 0.65 * (1 - a / 1.8));
        }
        // Jumping fish (tapped or occasional auto)
        const auto = Math.floor(t / 11);
        if (auto !== lastAuto) { lastAuto = auto; if (auto > 0) fish.push({ x: n * (0.15 + 0.7 * K.hash(auto, 5, seed)), y: H + 4 + K.hash(auto, 6, seed) * 6, t0: auto * 11, splashOnly: false }); }
        for (let k = fish.length - 1; k >= 0; k--) {
          const F = fish[k], a = t - F.t0; if (a > 3.2) { fish.splice(k, 1); continue; } if (a < 0) continue;
          const sc = clamp((F.y - H) / (n - H), 0.35, 1);
          ring(g, F.x, F.y, 1.5 + a * 2.4 * sc, Math.max(1, (1.5 + a * 2.4 * sc) * 0.3), ringC, step(0.6 * (1 - a / 3.2), 5));
          if (!F.splashOnly && a < 0.72) {
            const q = a / 0.72;
            K.blit(g, FISH, F.x - 2 + q * 5 - 2.5, F.y - 2 - Math.sin(q * Math.PI) * 6.5 * sc, { a: hx('#d4dce8'), b: hx('#8892a4'), c: hx('#586274') }, dir < 0);
          }
        }
        // Far oar, boat hull, lantern glow, crew, near oar
        const S = stroke(effT);
        oar(S.th, S.lift, true);
        over(g, BL);
        if (hasLantern) {
          const lfl = 0.85 + 0.15 * Math.sin(t * 4.2);
          shine(g, LAN_HALO, hx('#ffb848'), 0.36 * lfl);
          shine(g, LAN_WAT, hx('#ffb848'), 0.28 * lfl);
        }
        // Crew companions (Dog at bow, Couple passenger at stern, or Fisher rod!)
        if (crewK === 'Rower & Dog') {
          const dx2 = bx + dir * 10, dy2 = yw - 6, wag = Math.round(Math.sin(t * (boostK > 0 ? 16 : 7)) * 1.2);
          K.ell(g, dx2, dy2, 2.7, 2.8, ink);
          K.ell(g, dx2 + dir * 1, dy2 - 4, 2.7, 2.5, ink);
          rect(g, dx2 - 1, dy2 - 2, 3, 4, dogC[2]);
          K.ell(g, dx2 + dir * 1, dy2 - 4, 2.0, 1.8, (x, y, ex, ey) => ey < -0.3 ? dogC[1] : dogC[3]);
          put(g, dx2 + dir * 2, dy2 - 4, ink);
          put(g, dx2, dy2 - 6, dogC[1]);
          line(g, dx2 - dir * 2, dy2, dx2 - dir * 3, dy2 - 2 + wag, dogC[2]);
        } else if (crewK === 'Couple') {
          const px2 = bx - dir * 9, py2 = yw - 6;
          K.thick(g, px2, py2 + 1, px2, py2 - 4, 5, ink);
          K.thick(g, px2, py2 + 1, px2, py2 - 4, 3, coat2[1]);
          line(g, px2 - dir, py2 - 3, px2 - dir * 3, py2 - 2, hat[2]); // fluttering scarf
          K.ell(g, px2, py2 - 6.5, 2.4, 2.4, ink);
          K.ell(g, px2, py2 - 6.5, 1.8, 1.8, (x, y, ex, ey) => ey < -0.2 ? hat[1] : RB_SKIN[2]);
        } else if (crewK === 'Fisher') {
          const rx0 = bx - dir * 10, ry0 = yw - 5, rx1 = rx0 - dir * 8, ry1 = ry0 - 6;
          line(g, rx0, ry0, rx1, ry1, RB_OAR[2]);
          line(g, rx1, ry1, rx1 - dir * 2, yw + 3, mix(TM.mist, ringC, 0.5));
          const bobY = Math.round(yw + 3 + Math.sin(t * 4) * 0.7);
          put(g, Math.round(rx1 - dir * 2), bobY, hx('#e04434')); put(g, Math.round(rx1 - dir * 2), bobY - 1, hx('#f4efe8'));
        }

        // Rower torso, head, hat & near oar
        const hipX = ox + dir * 2.5, hipY = oy - 0.5, shX = hipX - dir * (0.6 + 1.8 * -S.lean) - dir * 0.6, shY = hipY - 7;
        const lit = Math.sign(sunX - hipX) || 1;
        K.thick(g, hipX, hipY, shX, shY + 1, 6, ink); K.thick(g, hipX, hipY, shX, shY + 1, 4, coat[1]);
        line(g, hipX + lit * 1.5, hipY, shX + lit * 1.5, shY + 1, coat[2]); line(g, hipX + lit * 2, hipY, shX + lit * 2, shY + 1, coat[3]);
        const hdX = shX - dir * 0.6 * -S.lean, hdY = shY - 2.9;
        K.ell(g, hdX + 0.5, hdY + 0.5, 3.4, 3.4, ink);
        K.ell(g, hdX + 0.5, hdY + 0.5, 2.5, 2.6, (x, y, ex, ey) => ey < -0.05 ? (ey < -0.6 ? hat[2] : hat[1]) : ex * -dir > 0.2 ? RB_SKIN[2] : RB_SKIN[1]);
        rect(g, Math.round(hdX) - 1, Math.round(hdY - 3 - (boostK > 0.3 ? 1 : 0)), 2, 1, hat[2]);
        const nhx = ox - dir * Li * Math.sin(S.th), nhy = oy - 1 - Li * Math.cos(S.th) * 0.12;
        K.thick(g, shX, shY + 1.5, nhx, nhy, 3, ink); K.thick(g, shX, shY + 1.5, nhx, nhy, 2, coat[3]);
        oar(S.th, S.lift, false);
        put(g, nhx, nhy, RB_SKIN[2]); put(g, nhx - dir, nhy, RB_SKIN[1]);
        if (S.p < 0.09 || boostK > 0.5) { const [sx, sy] = blade(thC, 0, false); puff(g, sx, sy - 1, 2.2, TM.mist, 0.6); }
        // Foreground willow / reeds overlay
        if (shoreK === 'Weeping Willows' || shoreK === 'Birch Grove') over(g, FG);
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Paper Lanterns: warm floating amber river lanterns drifting gently on the misty lake with shimmering reflections!
          const lPos = [[7, H + 5], [n - 8, H + 7], [clamp(bx - dir * 15, 5, n - 6), Math.min(n - 5, yw + 5)]];
          for (let k = 0; k < lPos.length; k++) {
            const lx1 = clamp(Math.round(lPos[k][0] + Math.sin(t * 0.5 + k * 2.1) * 2), 3, n - 4);
            const ly1 = clamp(lPos[k][1] + (Math.sin(t * 1.9 + k) > 0.4 ? 1 : 0), H + 3, n - 4);
            const flk = (Math.floor(t * 5 + k) & 1);
            // wooden base + warm glowing paper lantern cube
            rect(g, lx1 - 1, ly1, 3, 1, hx('#6a3c20'));
            rect(g, lx1 - 1, ly1 - 2, 3, 2, hx('#f4a03c'));
            put(g, lx1, ly1 - 2, flk ? 0xffffffff : hx('#fff2b0'));
            put(g, lx1, ly1 - 1, hx('#ffe27c'));
            // warm shimmering reflection column below
            for (let q = 1; q <= 3; q++) {
              const ry1 = ly1 + q, rx1 = lx1 + (q === 2 ? (flk ? 1 : -1) : 0);
              if (rx1 >= 0 && rx1 < n && ry1 < n) d[ry1 * n + rx1] = mix(d[ry1 * n + rx1], hx('#ffbe52'), 0.55 - q * 0.14);
            }
          }
        } else if (rf.tier === 2) {
          // Secret · Kingfisher: vivid electric-cobalt & tangerine kingfisher hovering & darting over the autumn lake!
          const kx1 = clamp(Math.round(n * 0.5 + Math.sin(t * 1.35) * 14), 5, n - 6);
          const ky1 = clamp(Math.round(H - 2 + Math.sin(t * 2.7) * 4), 4, Math.max(6, yw - 11));
          const kd = Math.cos(t * 1.35) >= 0 ? 1 : -1;
          const wg = (Math.floor(t * 12) & 1);
          const kBl = hx('#1898e0'), kHi = hx('#68e4ff'), kDk = hx('#0e4a8a'), kOr = hx('#f27a24');
          // rapid flashing cobalt-cyan wings
          put(g, kx1 - kd, ky1 - 1 - wg, kHi); put(g, kx1 - kd * 2, ky1 - 2 - wg, kBl);
          put(g, kx1, ky1 - 2 + wg, kHi);
          // cobalt back, tangerine breast, sharp dark beak & eye
          put(g, kx1 - kd * 2, ky1 + 1, kDk); put(g, kx1 - kd, ky1, kBl); put(g, kx1, ky1, kHi);
          put(g, kx1, ky1 + 1, kOr); put(g, kx1 + kd, ky1 + 1, kOr);
          put(g, kx1 + kd, ky1, kBl); put(g, kx1 + kd, ky1 - 1, kHi);
          put(g, kx1 + kd * 2, ky1, ink); put(g, kx1 + kd * 3, ky1, ink);
          if ((Math.floor(t * 5) % 3) === 0) put(g, kx1 - kd * 3, ky1, kHi);
        }
        void tapSeq;
      };
    },
  });

  // ================================================================ 3. HAYRIDE
  const HR_HOURS = {
    Golden: { sky: pal(['#6a8cb8', '#86a0c2', '#a8b2c0', '#d2bea2', '#eec68a', '#f8d898']), sun: pal(['#ffc870', '#ffe0a0', '#fff6dc']), amb: hx('#4c4a7a'), key: hx('#ffcf78'), lit: 0.75 },
    Sunset: { sky: pal(['#5a6aa0', '#7a78a8', '#a684a0', '#d29484', '#eca870', '#f8c47a']), sun: pal(['#ff9a50', '#ffc070', '#fff0c8']), amb: hx('#4a3e70'), key: hx('#ffae60'), lit: 0.65 },
    'Crisp Noon': { sky: pal(['#6a9ac8', '#82acd0', '#9cbcd4', '#b8cad2', '#d4d6c8', '#e6dcb8']), sun: pal(['#ffe0a0', '#fff0c8', '#fffbea']), amb: hx('#566a8e'), key: hx('#ffe6a8'), lit: 0.85 },
    'Harvest Moon': { sky: pal(['#10142e', '#1a2046', '#282c5a', '#3c3a6c', '#584a78', '#7c5e7c']), sun: pal(['#f09c44', '#ffc86a', '#fff0b8']), amb: hx('#1c1e42'), key: hx('#ffbe5e'), lit: 0.48 },
  };
  const HR_HAY = pal(['#6e5630', '#937636', '#c4a24a', '#e6c870', '#fae8a8']);
  const HR_PULL = {
    'Bay Horse': { body: ['#2a1610', '#4e2a1a', '#7a4426', '#a86636', '#d09050'], mane: ['#1a1014', '#2e1e1e'] },
    'Grey Horse': { body: ['#3e3e4e', '#6a6a78', '#9a98a0', '#c8c4c0', '#ece6da'], mane: ['#4a4652', '#7a7680'] },
    'Vintage Tractor': { body: ['#3a1416', '#6e2420', '#a43a2c', '#d0603e', '#f09466'], mane: ['#1c1a22', '#3a3640'] },
    'Twin Ponies': { body: ['#341c12', '#643822', '#945832', '#be7e46', '#e0a868'], mane: ['#221414', '#442c24'] },
  };
  const HR_WAGON = { Red: ['#3a1816', '#6a2822', '#963a2c', '#c25a3e'], Green: ['#1a2a22', '#2c4434', '#426048', '#62845e'], Wood: ['#2e1e16', '#523422', '#7a5232', '#a6784a'] };
  const HR_COATS = [['#2a2a44', '#3e4466', '#5a648a'], ['#5a2a22', '#8a3a2c', '#b85a40'], ['#3a4426', '#5a6a36', '#808e4a'], ['#5a4626', '#8a6e36', '#b89648'], ['#2a3e44', '#3a5c64', '#5a8088']];
  const HR_SKINS = [['#6a4030', '#9a6448', '#c08a64'], ['#4a2c22', '#704632', '#94603e'], ['#7a5040', '#b07a5c', '#d4a07c']];
  const HR_HAIR = ['#2a1a16', '#5a3a22', '#8a6a3a', '#3a2a2a'];

  // ---- Hayride: Legendary renderers (3 transformative worlds)
  function makeHRLegendary(leg, g) {
    const { n, d } = g, LR = leg.R, seed = LR.int(1, 999);
    const H = 22, wx0 = 2, WL = 22, bedY = 35, wx1 = wx0 + WL, hbx = wx1 + 8, hby = 30;

    if (leg.id === 0) {
      // ---- Legendary 1: Lantern Parade (Midnight festival harvest float with carved glowing jack-o-lanterns & fireflies!)
      const lanK = LR.pick(['Amber & Gold', 'Crimson Festival', 'Moonlit Violet']);
      const skyK = LR.pick(['Supermoon', 'Firefly Night']);
      const fltK = LR.pick(['Jack-o-Bales', 'Canopy Arch']);
      T(g, 'Lanterns', lanK); T(g, 'Night Sky', skyK); T(g, 'Float', fltK);
      const LP = {
        'Amber & Gold': { sky: pal(['#070718', '#0e0e2a', '#181840', '#262256']), glow: pal(['#5e1e10', '#b84618', '#f68c28', '#ffd268', '#fff6c8']), wag: pal(['#201218', '#442026', '#723632', '#a85a44']) },
        'Crimson Festival': { sky: pal(['#0a0616', '#160c26', '#261438', '#3c1e4a']), glow: pal(['#580e18', '#b0242c', '#ec5242', '#ffa672', '#fff0c8']), wag: pal(['#1a1420', '#34263a', '#583e54', '#866272']) },
        'Moonlit Violet': { sky: pal(['#06081a', '#0e1230', '#18204c', '#263068']), glow: pal(['#3e1e5a', '#7c42a8', '#c678e4', '#f2b8ff', '#fff4e8']), wag: pal(['#161628', '#2c2c48', '#48486e', '#706e9a']) },
      }[lanK];
      const ink = hx('#080716');
      const bg = K.layer(n);
      grad(bg, 0, H + 2, LP.sky);
      for (let k = 0; k < 24; k++) put(bg, LR.int(1, n - 2), LR.int(1, H - 3), k < 6 ? LP.glow[4] : hx('#6e7aa8'));
      if (skyK === 'Supermoon') {
        const mx = LR.int(8, 16), my = 10;
        shine(bg, halo(n, mx, my, 15, 5), LP.glow[2], 0.42);
        K.ell(bg, mx, my, 6.2, 6.2, (x, y, ex, ey) => ex * ex + ey * ey < 0.45 ? LP.glow[4] : LP.glow[3]);
      }
      // silhouetted rolling autumn hills & dark lane
      for (let x = 0; x < n; x++) {
        const th = Math.round(H - 1 - Math.sin(x * 0.14 + seed) * 2.2);
        for (let y = th; y < 38; y++) bg.d[y * n + x] = y < H + 3 ? hx('#121228') : hx('#16162e');
        for (let y = 38; y < n; y++) bg.d[y * n + x] = y >= 46 ? hx('#101424') : hx('#1e1c30');
      }
      const base = Uint32Array.from(bg.d);
      const POOL = halo(n, wx0 + 13, 44, 18, 4, 0.35);
      const CANOPY_GLOW = halo(n, wx0 + 11, bedY - 11, 15, 4, 0.8);
      const flies = [];
      for (let k = 0; k < (skyK === 'Firefly Night' ? 18 : 9); k++) flies.push({ x: LR() * n, y: LR.range(8, 42), ph: LR() * TAU, sp: LR.range(0.8, 1.8) });
      const bursts = [];
      let speedAcc = 0, tapT = -99;
      return (t) => {
        for (const tp of g.input.taps()) {
          tapT = t;
          for (let k = 0; k < 8; k++) bursts.push({ x: tp.x * n, y: tp.y * n, vx: (K.hash(k, Math.floor(t * 10), 3) - 0.5) * 16, vy: -8 - (k % 4) * 4, t0: t });
        }
        const drag = g.input.down && g.input.inside;
        const speed = drag ? 1.5 + clamp(g.input.x, 0, 1) * 4.5 : 2.8;
        speedAcc = t * speed;
        d.set(base);
        // scrolling fence posts & glowing roadside lanterns
        for (let k = -1; k < 5; k++) {
          const fx = Math.round(((k * 16 - speedAcc * 0.9) % 64 + 64) % 64 - 8);
          rect(g, fx, 34, 1, 5, hx('#282840'));
          if (k & 1) { put(g, fx, 33, LP.glow[3]); }
        }
        const fl = 0.88 + 0.12 * Math.sin(t * 5.1) + Math.max(0, 1 - (t - tapT) / 1.2) * 0.25;
        shine(g, POOL, LP.glow[2], step(0.45 * fl, 8));
        shine(g, CANOPY_GLOW, LP.glow[2], step(0.32 * fl, 8));
        // wagon wheels
        const spin = speedAcc / 4.5;
        for (const cx of [wx0 + 5, wx1 - 5]) {
          K.ell(g, cx + 0.5, 41.5, 5.2, 5.2, ink);
          K.ell(g, cx + 0.5, 41.5, 4.2, 4.2, (x, y, ex, ey) => { const r = Math.hypot(ex, ey); if (r > 0.72) return LP.wag[3]; if (r < 0.3) return LP.glow[3]; const a = Math.atan2(ey, ex) - spin; return (((a / TAU * 8) % 1 + 1) % 1) < 0.22 ? LP.wag[2] : 0; });
        }
        // dark festooned wagon bed
        rect(g, wx0, bedY, WL, 3, LP.wag[2]); rect(g, wx0, bedY, WL, 1, LP.glow[2]);
        // hay bales lit warmly from inside
        for (let k = 0; k < 3; k++) { rect(g, wx0 + 1 + k * 7, bedY - 5, 6, 5, LP.wag[3]); rect(g, wx0 + 1 + k * 7, bedY - 5, 6, 1, LP.glow[3]); }
        // Float cargo: Glowing carved Jack-o-lanterns OR illuminated festival Canopy Arch!
        if (fltK === 'Jack-o-Bales') {
          for (const [px, py, pr] of [[wx0 + 5, bedY - 8, 3.2], [wx0 + 12, bedY - 9, 3.6], [wx0 + 18, bedY - 8, 3.0]]) {
            K.ell(g, px, py, pr + 0.8, pr + 0.5, ink);
            K.ell(g, px, py, pr, pr * 0.85, (x, y, ex, ey) => ey < -0.3 ? LP.glow[3] : LP.glow[2]);
            // glowing carved eyes & grin!
            put(g, Math.round(px - 1), Math.round(py - 1), LP.glow[4]); put(g, Math.round(px + 1), Math.round(py - 1), LP.glow[4]);
            rect(g, Math.round(px - 1), Math.round(py + 1), 3, 1, LP.glow[4]);
          }
        } else {
          // tall wooden festival canopy arch with swaying glowing paper lanterns!
          rect(g, wx0 + 1, bedY - 17, 1, 17, LP.wag[3]); rect(g, wx1 - 2, bedY - 17, 1, 17, LP.wag[3]);
          for (let x = wx0 + 1; x <= wx1 - 2; x++) {
            const ay = Math.round(bedY - 17 - Math.sin((x - wx0) / WL * Math.PI) * 3);
            put(g, x, ay, LP.wag[3]);
          }
          for (let k = 0; k < 4; k++) {
            const lx = wx0 + 4 + k * 5, ly = bedY - 14 + Math.round(Math.sin(t * 3 + k) * 0.8);
            K.ell(g, lx, ly, 2.0, 2.4, (x, y, ex, ey) => ex * ex + ey * ey < 0.35 ? LP.glow[4] : LP.glow[3]);
          }
        }
        // Moonlit & lantern-lit festival horse with luminous blanket & bridle lantern!
        const walk = speedAcc * 0.38;
        const hCoat = mix(hx('#2e284c'), LP.glow[1], 0.28), hLit = mix(LP.wag[3], LP.glow[2], 0.45);
        for (const [lx, ph] of [[hbx - 4, 0], [hbx - 2, 0.5], [hbx + 3, 0.5], [hbx + 5, 0]]) {
          const sw = Math.sin((walk + ph) * TAU) * 2.4;
          K.thick(g, lx, 33, lx + sw, 44, 2, hCoat);
          line(g, lx, 33, lx + sw, 44, hLit);
        }
        K.ell(g, hbx, hby, 7.2, 4.5, ink); K.ell(g, hbx, hby, 6.4, 3.8, (x, y, ex, ey) => ex < 0.1 || ey < -0.3 ? hLit : hCoat);
        // decorative glowing festival saddle blanket
        rect(g, hbx - 3, hby - 3, 6, 4, LP.glow[2]); rect(g, hbx - 2, hby - 2, 4, 2, LP.glow[3]);
        K.thick(g, hbx + 4, hby - 1, hbx + 8, hby - 8, 6, ink); K.thick(g, hbx + 4, hby - 1, hbx + 8, hby - 8, 4, hCoat);
        line(g, hbx + 3, hby - 2, hbx + 7, hby - 8, LP.glow[3]);
        K.thick(g, hbx + 8, hby - 8, hbx + 11.5, hby - 5, 4, ink); K.thick(g, hbx + 8, hby - 8, hbx + 11.5, hby - 5, 2, hLit);
        line(g, wx1, bedY + 1, hbx + 4, hby + 1, LP.glow[2]);
        // hanging bridle lantern at horse chest
        put(g, hbx + 7, hby + 1, LP.glow[4]); puff(g, hbx + 7, hby + 1, 3.6, LP.glow[3], 0.52);
        // drifting fireflies & interactive lantern sparks
        for (const F of flies) {
          const fx = ((F.x - t * F.sp * 1.4) % n + n) % n, fy = F.y + Math.sin(t * 2.2 + F.ph) * 2;
          if (Math.sin(t * 4.5 + F.ph) > -0.2) put(g, Math.round(fx), Math.round(fy), LP.glow[4]);
        }
        for (let k = bursts.length - 1; k >= 0; k--) {
          const B = bursts[k], a = t - B.t0; if (a > 1.3) { bursts.splice(k, 1); continue; }
          put(g, Math.round(B.x + B.vx * a), Math.round(B.y + B.vy * a), a < 0.5 ? LP.glow[4] : LP.glow[3]);
        }
      };
    }

    if (leg.id === 1) {
      // ---- Legendary 2: Supernova Caravan (Astral/Space — Supernova Filament Cloud: expanding luminous plasma wisps in magenta-gold & teal)
      const nebK = LR.pick(['Magenta & Gold', 'Teal & Solar', 'Crimson & Astral']);
      const cosK = LR.pick(['Pulsar Core', 'Ringed Exoplanet']);
      const stdK = LR.pick(['Starlight Steed', 'Comet Engine']);
      T(g, 'Nebula', nebK); T(g, 'Cosmic Center', cosK); T(g, 'Puller', stdK);
      const SN = {
        'Magenta & Gold': { spc: pal(['#050616', '#0b0a24', '#161038']), filA: pal(['#4c1248', '#a82680', '#f45cb8', '#ffb4e6']), filB: pal(['#0e3a54', '#1e8aa8', '#4ee4ea', '#b6fcfc']), gold: pal(['#6e3410', '#d47c1c', '#ffc844', '#fff6c4']), ink: hx('#060514') },
        'Teal & Solar': { spc: pal(['#040916', '#081228', '#101e3e']), filA: pal(['#0c4054', '#1c96b4', '#50e8f4', '#befcff']), filB: pal(['#44185c', '#8e36a8', '#dc6ee8', '#f6c0ff']), gold: pal(['#743010', '#de7818', '#ffc238', '#fff4bc']), ink: hx('#050816') },
        'Crimson & Astral': { spc: pal(['#0a0514', '#160a22', '#261034']), filA: pal(['#5c1028', '#ba2448', '#f85c6c', '#ffb4b0']), filB: pal(['#143068', '#2a72cc', '#60c4ff', '#c4ecff']), gold: pal(['#7c3e10', '#e49022', '#ffd454', '#fff8cc']), ink: hx('#080412') },
      }[nebK];
      const bg = K.layer(n);
      grad(bg, 0, 38, SN.spc);
      // Precompute sweeping supernova plasma filament clouds across cosmic sky!
      for (let y = 0; y < 37; y++) for (let x = 0; x < n; x++) {
        const w1 = Math.sin(x * 0.14 + y * 0.18 + seed) + Math.cos(x * 0.08 - y * 0.22);
        const w2 = Math.sin(x * 0.17 - y * 0.15 + seed * 2) - Math.sin(y * 0.25 + 1.1);
        const d1 = Math.abs(w1 - 0.55), d2 = Math.abs(w2 + 0.4);
        if (d1 < 0.28) bg.d[y * n + x] = mix(bg.d[y * n + x], d1 < 0.09 ? SN.filA[3] : d1 < 0.18 ? SN.filA[2] : SN.filA[1], d1 < 0.12 ? 0.78 : 0.45);
        if (d2 < 0.26) bg.d[y * n + x] = mix(bg.d[y * n + x], d2 < 0.08 ? SN.filB[3] : d2 < 0.17 ? SN.filB[2] : SN.filB[1], d2 < 0.12 ? 0.72 : 0.42);
      }
      // Crisp deep-space stars
      const stars = [];
      for (let k = 0; k < 38; k++) {
        const sx = LR.int(1, n - 2), sy = LR.int(1, 33);
        stars.push({ x: sx, y: sy, ph: LR() * TAU });
        put(bg, sx, sy, k < 7 ? SN.gold[3] : k < 16 ? SN.filB[2] : hx('#7888b8'));
      }
      // Cosmic centerpiece (Pulsar Core OR Ringed Exoplanet!)
      const cxP = 12, cyP = 11;
      if (cosK === 'Pulsar Core') {
        shine(bg, halo(n, cxP, cyP, 15, 5), SN.filA[2], 0.5);
        shine(bg, halo(n, cxP, cyP, 8, 4), SN.gold[2], 0.65);
        ring(bg, cxP, cyP, 12, 8.5, SN.filB[2], 0.75);
        ring(bg, cxP, cyP, 8, 5.5, SN.filA[3], 0.85);
        line(bg, cxP - 9, cyP, cxP + 9, cyP, SN.gold[3]);
        line(bg, cxP, cyP - 7, cxP, cyP + 7, SN.gold[3]);
        K.ell(bg, cxP, cyP, 2.8, 2.8, SN.gold[3]);
      } else {
        shine(bg, halo(n, cxP, cyP, 13, 4), SN.filA[2], 0.42);
        // Back arc of tilted planetary ring
        for (let a = -18; a <= 18; a++) {
          const ang = a / 18 * Math.PI;
          const rx = Math.round(cxP + Math.cos(ang) * 11.5 - Math.sin(ang) * 2.5);
          const ry = Math.round(cyP + Math.sin(ang) * 3.2 - Math.cos(ang) * 2.2);
          if (Math.sin(ang) < 0) put(bg, rx, ry, SN.filB[2]);
        }
        K.ell(bg, cxP, cyP, 6.4, 6.4, (x, y, ex, ey) => {
          const lit = -ex * 0.6 - ey * 0.65;
          return lit > 0.55 ? SN.gold[3] : lit > 0.1 ? SN.filA[2] : lit > -0.35 ? SN.filA[0] : SN.spc[0];
        });
        // Front arc of tilted planetary ring
        for (let a = -18; a <= 18; a++) {
          const ang = a / 18 * Math.PI;
          const rx = Math.round(cxP + Math.cos(ang) * 11.5 - Math.sin(ang) * 2.5);
          const ry = Math.round(cyP + Math.sin(ang) * 3.2 - Math.cos(ang) * 2.2);
          if (Math.sin(ang) >= 0) put(bg, rx, ry, SN.filB[3]);
        }
      }
      // Dark cosmic ridge + luminous stardust bridge road (y = 38..49)
      for (let x = 0; x < n; x++) {
        const rh = Math.round(35 - Math.sin(x * 0.16 + seed) * 2.5 - Math.cos(x * 0.35) * 1.2);
        for (let y = rh; y < 38; y++) bg.d[y * n + x] = y === rh ? SN.filB[1] : SN.spc[1];
      }
      grad(bg, 38, n, pal(['#161238', '#100c2c', '#09081e', '#050616']));
      rect(bg, 0, 38, n, 1, SN.filB[2]);
      const base = Uint32Array.from(bg.d);
      const POOL = halo(n, wx0 + 13, 43, 18, 4, 0.35);
      const wisps = [];
      for (let k = 0; k < 14; k++) wisps.push({ x: LR() * n, y: LR.range(5, 36), ph: LR() * TAU, sp: LR.range(2.2, 5.2), teal: k & 1 });
      const bursts = []; let tapT = -99;
      return (t) => {
        for (const tp of g.input.taps()) {
          tapT = t;
          bursts.push({ x: tp.x * n, y: tp.y * n, t0: t });
        }
        const drag = g.input.down && g.input.inside;
        const spd = drag ? 1.8 + clamp(g.input.x, 0, 1) * 5.2 : 3.2;
        const dist = t * spd;
        d.set(base);
        // Twinkling cosmic stars + drifting supernova plasma wisps
        for (let k = 0; k < stars.length; k += 2) {
          const s = stars[k];
          if (Math.sin(t * 3.5 + s.ph) > 0.55) put(g, s.x, s.y, SN.gold[3]);
        }
        for (const W of wisps) {
          const wx = ((W.x - t * W.sp * (spd / 3)) % n + n) % n;
          const wy = W.y + Math.sin(t * 2 + W.ph) * 1.8;
          const col = W.teal ? SN.filB[3] : SN.filA[3];
          put(g, Math.round(wx), Math.round(wy), col);
          put(g, Math.round(wx + 1), Math.round(wy), mix(col, SN.spc[1], 0.45));
        }
        // Flowing stardust light-bridge streaks under caravan
        for (let k = 0; k < 9; k++) {
          const sx = Math.round(((k * 11 - dist * 2.2) % (n + 10) + n + 10) % (n + 10) - 5);
          const sy = 40 + (k % 3) * 3;
          line(g, sx, sy, sx + 4, sy, (k & 1) ? SN.filA[2] : SN.filB[2]);
        }
        shine(g, POOL, SN.filA[2], 0.34 + 0.08 * Math.sin(t * 4));
        // Astral spinning plasma-spoked wheels
        const spin = dist / 4.2;
        for (const cx2 of [wx0 + 5, wx1 - 5]) {
          K.ell(g, cx2 + 0.5, 41.5, 5.1, 5.1, SN.ink);
          K.ell(g, cx2 + 0.5, 41.5, 4.2, 4.2, (x, y, ex, ey) => {
            const r = Math.hypot(ex, ey);
            if (r > 0.74) return SN.filB[3];
            if (r < 0.28) return SN.gold[3];
            const a = Math.atan2(ey, ex) - spin;
            return (((a / TAU * 6) % 1 + 1) % 1) < 0.22 ? SN.filA[3] : 0;
          });
        }
        // Dark cosmic chassis + luminous golden star-bales!
        rect(g, wx0, bedY, WL, 3, SN.spc[2]); rect(g, wx0, bedY, WL, 1, SN.filB[3]); rect(g, wx0, bedY + 2, WL, 1, SN.filA[2]);
        for (let k = 0; k < 3; k++) {
          const bx2 = wx0 + 1 + k * 7;
          rect(g, bx2, bedY - 5, 6, 5, SN.gold[1]); rect(g, bx2, bedY - 5, 6, 1, SN.gold[3]); rect(g, bx2, bedY - 4, 2, 4, SN.gold[2]);
        }
        rect(g, wx0 + 4, bedY - 10, 13, 5, SN.gold[2]); rect(g, wx0 + 4, bedY - 10, 13, 1, SN.gold[3]);
        // Starlight riders with crisp cosmic outlines, cloaks, glowing scarves & waving arms!
        for (const [k, rx] of [[0, wx0 + 6], [1, wx0 + 13]]) {
          rect(g, rx - 1, bedY - 15, 6, 5, SN.ink);
          rect(g, rx, bedY - 14, 4, 4, SN.filA[1]); rect(g, rx, bedY - 14, 4, 1, SN.filB[3]);
          line(g, rx - 1, bedY - 13, rx - 4, bedY - 12 + Math.round(Math.sin(t * 7 + k) * 0.9), k ? SN.filA[3] : SN.filB[3]);
          K.ell(g, rx + 2, bedY - 16.5, 2.7, 2.7, SN.ink);
          K.ell(g, rx + 2, bedY - 16.5, 1.9, 1.9, (x, y, ex, ey) => ey < -0.2 ? SN.filA[3] : SN.gold[3]);
          const wv = Math.sin(t * 7 + k * 2.2) * 1.4;
          line(g, rx, bedY - 13, rx - 3 + wv, bedY - 17, SN.filB[3]);
          put(g, Math.round(rx - 3 + wv), bedY - 17, SN.gold[3]);
        }
        // Puller: Starlight Steed OR Comet Engine!
        if (stdK === 'Starlight Steed') {
          const walk = dist * 0.42;
          for (const [lx, ph] of [[hbx - 4, 0], [hbx - 2, 0.5], [hbx + 3, 0.5], [hbx + 5, 0]]) {
            const sw = Math.sin((walk + ph) * TAU) * 2.6;
            K.thick(g, lx, 33, lx + sw, 44, 3, SN.ink);
            line(g, lx, 33, lx + sw, 44, SN.filB[3]);
            put(g, Math.round(lx + sw), 44, SN.gold[3]); // starlight hoof spark!
          }
          K.ell(g, hbx, hby, 7.4, 4.6, SN.ink);
          K.ell(g, hbx, hby, 6.5, 3.8, (x, y, ex, ey) => ey < -0.35 ? SN.filA[3] : (ey > 0.45 ? SN.filB[2] : SN.filA[1]));
          // glowing constellation star-ribs on steed flank
          line(g, hbx - 3, hby, hbx + 3, hby - 1, SN.filB[1]);
          put(g, hbx - 3, hby, SN.gold[3]); put(g, hbx, hby - 1, SN.gold[3]); put(g, hbx + 3, hby - 1, SN.filB[3]);
          K.thick(g, hbx + 4, hby - 1, hbx + 8, hby - 8, 6, SN.ink);
          K.thick(g, hbx + 4, hby - 1, hbx + 8, hby - 8, 4, SN.filA[1]);
          line(g, hbx + 3, hby - 2, hbx + 7, hby - 9, SN.filA[3]);
          K.thick(g, hbx + 8, hby - 8, hbx + 11.5, hby - 5, 4, SN.ink);
          K.thick(g, hbx + 8, hby - 8, hbx + 11.5, hby - 5, 2, SN.filB[3]);
          put(g, hbx + 9, hby - 7, SN.gold[3]);
          // flowing blazing plasma tail & mane!
          const tw = Math.sin(t * 5) * 1.8;
          line(g, hbx - 6, hby - 1, hbx - 10, hby + 3 + tw, SN.filA[3]);
          line(g, hbx - 6, hby, hbx - 11, hby + 1 + tw * 0.5, SN.gold[3]);
          line(g, wx1, bedY + 1, hbx + 4, hby + 1, SN.filB[3]);
        } else {
          // Comet Engine: glowing cosmic plasma tractor with fusion core & stardust smoke rings!
          rect(g, hbx - 4, hby - 6, 16, 10, SN.ink);
          rect(g, hbx - 3, hby - 5, 14, 8, SN.filA[0]);
          rect(g, hbx - 3, hby - 5, 14, 1, SN.filB[3]); rect(g, hbx - 3, hby + 2, 14, 1, SN.filA[2]);
          rect(g, hbx, hby - 3, 7, 4, SN.filA[2]); rect(g, hbx + 2, hby - 2, 3, 2, SN.gold[3]);
          rect(g, hbx + 6, hby - 12, 2, 7, SN.filB[2]); put(g, hbx + 6, hby - 12, SN.filB[3]);
          rect(g, hbx + 10, hby - 4, 2, 3, SN.gold[3]);
          for (const [cx2, cy2, r] of [[hbx - 3, 39, 5.4], [hbx + 8, 41.5, 3.0]]) {
            K.ell(g, cx2, cy2, r + 0.9, r + 0.9, SN.ink);
            ring(g, cx2, cy2, r, r, SN.filB[3], 1);
            for (let s = 0; s < 4; s++) {
              const a = spin + s * 0.785;
              line(g, cx2 - Math.cos(a) * (r - 1.2), cy2 - Math.sin(a) * (r - 1.2), cx2 + Math.cos(a) * (r - 1.2), cy2 + Math.sin(a) * (r - 1.2), SN.filA[2]);
            }
            put(g, cx2, cy2, SN.gold[3]);
          }
          line(g, wx1, bedY + 1, hbx - 3, 39, SN.filA[3]);
          for (let k = 0; k < 3; k++) {
            const u = (t * 0.65 + k / 3) % 1;
            ring(g, hbx + 7 - u * 11, hby - 13 - u * 9, 1.2 + u * 2.4, 1 + u * 1.8, (k & 1) ? SN.filA[3] : SN.gold[3], 0.9 * (1 - u));
          }
        }
        // Interactive drag comet tail & supernova shock bursts on tap!
        if (drag) {
          const px = g.input.x * n, py = g.input.y * n;
          puff(g, px, py, 3.2, SN.gold[3], 0.65);
          line(g, px, py, px - 6, py + 1, SN.filA[3]);
        }
        for (let k = bursts.length - 1; k >= 0; k--) {
          const B = bursts[k], a = t - B.t0; if (a > 1.3) { bursts.splice(k, 1); continue; }
          ring(g, B.x, B.y, 2 + a * 14, 2 + a * 11, SN.filA[3], 0.9 * (1 - a / 1.3));
          ring(g, B.x, B.y, 1 + a * 9, 1 + a * 7, SN.gold[3], 0.85 * (1 - a / 1.3));
          for (let s = 0; s < 6; s++) {
            const ang = s * 1.047 + a * 2;
            put(g, Math.round(B.x + Math.cos(ang) * a * 14), Math.round(B.y + Math.sin(ang) * a * 12), (s & 1) ? SN.gold[3] : SN.filB[3]);
          }
        }
        void tapT;
      };
    }

    // ---- Legendary 3: Orbital Harvest (Futuristic — Orbital Space Station Bay: pressurized titanium & glass viewport overlooking curved planet & stars)
    const plnK = LR.pick(['Azure Earth', 'Amber Mars', 'Emerald Ringworld']);
    const hlrK = LR.pick(['Mecha Draft-Bot', 'Maglev Tug']);
    const bayK = LR.pick(['Titanium Cyan', 'Gold Command']);
    T(g, 'Planet View', plnK); T(g, 'Hauler', hlrK); T(g, 'Bay Lighting', bayK);
    const BAY = {
      'Titanium Cyan': { hull: pal(['#0b1120', '#18243c', '#2c4062', '#4e6a94', '#8aa8d0', '#d6e6fa']), acc: pal(['#104c68', '#22b4e8', '#78f0ff', '#e0fcff']), warn: hx('#ffb834') },
      'Gold Command': { hull: pal(['#10121e', '#202438', '#383e58', '#5e6686', '#9aa2be', '#dee2f2']), acc: pal(['#6a3c10', '#e08e20', '#ffd258', '#fff6c4']), warn: hx('#48e0ff') },
    }[bayK];
    const PLN = {
      'Azure Earth': { body: pal(['#0a1c42', '#143c7c', '#2672bc', '#66b8ec']), cloud: hx('#dceeff'), atm: hx('#6ce4ff') },
      'Amber Mars': { body: pal(['#2c1012', '#64241a', '#a84426', '#de7840']), cloud: hx('#f8c288'), atm: hx('#ffa858') },
      'Emerald Ringworld': { body: pal(['#082428', '#124e52', '#228a84', '#50ccbc']), cloud: hx('#a8f4e8'), atm: hx('#7cf8dc') },
    }[plnK];
    const AGRI = pal(['#6a3c10', '#b8701c', '#f0b438', '#ffe47c', '#fff8d4']);
    const ink = hx('#060914');
    const bg = K.layer(n);
    // Deep space viewport interior (y = 4..31)
    grad(bg, 0, 32, pal(['#040714', '#060a1c', '#091026']));
    for (let k = 0; k < 34; k++) put(bg, LR.int(3, n - 4), LR.int(4, 24), k < 7 ? BAY.acc[3] : hx('#788ab4'));
    // Curved illuminated Planet overlooking the orbital viewport!
    const pCx = 30, pCy = 52, pR = 35;
    for (let y = 4; y < 32; y++) for (let x = 2; x < n - 2; x++) {
      const dist = Math.hypot(x - pCx, y - pCy);
      if (dist < pR + 3.2 && dist >= pR) {
        const a = (1 - (dist - pR) / 3.2) * 0.78;
        bg.d[y * n + x] = mix(bg.d[y * n + x], PLN.atm, a);
      } else if (dist < pR) {
        const rim = (pR - dist) / 7;
        const band = Math.sin(x * 0.16 + y * 0.24 + seed) + Math.cos(x * 0.29 - y * 0.14);
        let c = rim < 0.24 ? PLN.atm : rim < 0.65 ? PLN.body[3] : rim < 1.3 ? PLN.body[2] : PLN.body[1];
        if (band > 0.85 && rim > 0.2) c = mix(c, PLN.cloud, 0.72);
        bg.d[y * n + x] = c;
      }
    }
    // Tilted planetary ring arc for Emerald Ringworld
    if (plnK === 'Emerald Ringworld') {
      for (let x = 3; x < n - 3; x++) {
        const ry = Math.round(16 + Math.sin((x - 10) * 0.08) * 5 - (x - 25) * 0.22);
        if (ry > 4 && ry < 28) {
          bg.d[ry * n + x] = mix(bg.d[ry * n + x], PLN.atm, 0.82);
          if (ry + 1 < 28) bg.d[(ry + 1) * n + x] = mix(bg.d[(ry + 1) * n + x], PLN.cloud, 0.45);
        }
      }
    }
    // Subtle specular glass glint diagonal on pressurized viewport
    for (let y = 5; y < 29; y++) {
      const gx = 9 + Math.round((y - 5) * 0.4);
      if (gx < n - 4) bg.d[y * n + gx] = mix(bg.d[y * n + gx], BAY.hull[5], 0.18);
    }
    // Pressurized beveled titanium station viewport bulkheads & struts!
    rect(bg, 0, 0, n, 4, BAY.hull[2]); rect(bg, 0, 3, n, 1, BAY.hull[4]); rect(bg, 0, 0, n, 1, BAY.hull[1]);
    // Angled corner bulkhead gussets + vertical window mullions
    X.poly(bg, [0, 4, 8, 4, 0, 12], BAY.hull[2]); line(bg, 8, 4, 0, 12, BAY.hull[4]);
    X.poly(bg, [n - 1, 4, n - 9, 4, n - 1, 12], BAY.hull[2]); line(bg, n - 9, 4, n - 1, 12, BAY.hull[4]);
    rect(bg, 0, 4, 2, 28, BAY.hull[2]); rect(bg, n - 2, 4, 2, 28, BAY.hull[2]);
    for (const mx of [17, 34]) { rect(bg, mx, 4, 2, 28, BAY.hull[1]); rect(bg, mx, 4, 1, 28, BAY.hull[3]); }
    // Lower pressurized bulkhead wall + metallic maglev docking bay floor (y = 32..49)
    rect(bg, 0, 32, n, 6, BAY.hull[1]); rect(bg, 0, 32, n, 1, BAY.hull[4]); rect(bg, 0, 33, n, 1, BAY.hull[2]);
    for (let x = 2; x < n; x += 8) rect(bg, x, 34, 4, 2, BAY.hull[2]);
    grad(bg, 38, n, pal(['#1a2438', '#141c2e', '#0e1424', '#0a0f1c']));
    rect(bg, 0, 38, n, 1, BAY.hull[4]);
    // Recessed glowing maglev track strip along deck floor
    rect(bg, 0, 43, n, 2, BAY.acc[0]); rect(bg, 0, 43, n, 1, BAY.acc[2]);
    const base = Uint32Array.from(bg.d);
    const THRUST_GLOW = halo(n, wx0 + 13, 43, 17, 4, 0.32);
    const sparks = []; let tapT = -99;
    return (t) => {
      for (const tp of g.input.taps()) {
        tapT = t;
        for (let k = 0; k < 8; k++) sparks.push({ x: tp.x * n, y: tp.y * n, vx: (K.hash(k, Math.floor(t * 10), 9) - 0.5) * 16, vy: -8 - (k % 4) * 3, t0: t });
      }
      const drag = g.input.down && g.input.inside;
      const spd = drag ? 1.8 + clamp(g.input.x, 0, 1) * 5.2 : 3.0;
      const dist = t * spd;
      const boost = Math.max(0, 1 - (t - tapT) / 1.2);
      d.set(base);
      // Drifting blinking orbital satellite outside viewport
      const satX = Math.round(((t * 3.2 + 8) % (n - 8)) + 4), satY = 9;
      rect(g, satX - 2, satY, 5, 1, BAY.hull[4]); put(g, satX, satY, Math.sin(t * 7) > 0 ? BAY.warn : BAY.acc[3]);
      // Scrolling overhead bay beacon lights + scrolling floor maglev chevrons
      for (let k = 0; k < 5; k++) {
        const bx2 = Math.round(((k * 12 - dist * 1.4) % (n + 12) + n + 12) % (n + 12) - 4);
        rect(g, bx2, 1, 3, 1, boost > 0.2 ? BAY.warn : BAY.acc[2]);
        rect(g, bx2, 46, 3, 1, (k & 1) ? BAY.warn : BAY.acc[1]);
      }
      shine(g, THRUST_GLOW, BAY.acc[1], step(0.32 + boost * 0.28, 10));
      // Futuristic Hovering Armored Harvest Flatbed + anti-grav repulsor pods!
      const bob = Math.round(Math.sin(t * 4.5) * 0.6);
      for (const cx2 of [wx0 + 5, wx1 - 5]) {
        rect(g, cx2 - 3, 39 + bob, 7, 3, BAY.hull[2]); rect(g, cx2 - 3, 39 + bob, 7, 1, BAY.hull[4]);
        rect(g, cx2 - 2, 42 + bob, 5, 1, BAY.acc[3]); // plasma repulsor pad!
        puff(g, cx2, 43, 2.5, BAY.acc[2], 0.45);
      }
      rect(g, wx0, bedY + bob, WL, 4, BAY.hull[3]); rect(g, wx0, bedY + bob, WL, 1, BAY.hull[5]);
      rect(g, wx0, bedY + 3 + bob, WL, 1, BAY.hull[1]);
      for (let x = wx0 + 2; x < wx1 - 1; x += 4) put(g, x, bedY + 1 + bob, BAY.acc[2]);
      // Glowing golden hydroponic harvest cubes inside crisp titanium containment frames!
      for (let k = 0; k < 3; k++) {
        const bx2 = wx0 + 1 + k * 7;
        rect(g, bx2 - 1, bedY - 6 + bob, 8, 7, ink);
        rect(g, bx2, bedY - 5 + bob, 6, 5, AGRI[2]); rect(g, bx2, bedY - 5 + bob, 6, 1, AGRI[4]);
        rect(g, bx2 + 1, bedY - 3 + bob, 4, 1, AGRI[1]);
        rect(g, bx2, bedY - 5 + bob, 1, 5, BAY.hull[4]); rect(g, bx2 + 5, bedY - 5 + bob, 1, 5, BAY.hull[2]);
      }
      rect(g, wx0 + 3, bedY - 11 + bob, 15, 7, ink);
      rect(g, wx0 + 4, bedY - 10 + bob, 13, 5, AGRI[3]); rect(g, wx0 + 4, bedY - 10 + bob, 13, 1, AGRI[4]);
      rect(g, wx0 + 5, bedY - 8 + bob, 11, 1, AGRI[1]);
      rect(g, wx0 + 4, bedY - 10 + bob, 1, 5, BAY.hull[4]); rect(g, wx0 + 16, bedY - 10 + bob, 1, 5, BAY.hull[2]);
      // Helmeted orbital crew waving excitedly from atop the hydroponic harvest (with crisp dark outlines!)
      for (const [k, rx] of [[0, wx0 + 6], [1, wx0 + 13]]) {
        rect(g, rx - 1, bedY - 15 + bob, 6, 5, ink);
        rect(g, rx, bedY - 14 + bob, 4, 4, BAY.hull[4]); rect(g, rx + 1, bedY - 13 + bob, 2, 2, BAY.acc[2]);
        K.ell(g, rx + 2, bedY - 16.5 + bob, 2.9, 2.8, ink);
        K.ell(g, rx + 2, bedY - 16.5 + bob, 2.1, 2.0, BAY.hull[5]);
        rect(g, rx + 1, bedY - 17 + bob, 3, 2, BAY.warn); // reflective visor!
        const wv = Math.sin(t * (boost > 0.2 ? 12 : 6.5) + k * 2.1) * 1.4;
        line(g, rx - 1, bedY - 13 + bob, rx - 3 + wv, bedY - 17 + bob, ink);
        line(g, rx, bedY - 13 + bob, rx - 3 + wv, bedY - 17 + bob, BAY.hull[5]);
        put(g, Math.round(rx - 3 + wv), bedY - 17 + bob, BAY.acc[3]);
      }
      // Hauler: Articulated Mecha Draft-Bot OR Hovering Maglev Tug!
      if (hlrK === 'Mecha Draft-Bot') {
        const walk = dist * 0.42;
        for (const [lx, ph] of [[hbx - 4, 0], [hbx - 2, 0.5], [hbx + 3, 0.5], [hbx + 5, 0]]) {
          const sw = Math.sin((walk + ph) * TAU) * 2.4;
          K.thick(g, lx, 33, lx + sw, 43, 3, ink);
          line(g, lx, 33, lx + sw, 43, BAY.hull[4]);
          put(g, Math.round(lx + sw * 0.5), 38, BAY.acc[3]); // illuminated hydraulic knee joint!
          rect(g, Math.round(lx + sw) - 1, 43, 2, 1, BAY.hull[5]);
        }
        rect(g, hbx - 7, hby - 4, 15, 8, ink);
        rect(g, hbx - 6, hby - 3, 13, 6, BAY.hull[3]); rect(g, hbx - 6, hby - 3, 13, 1, BAY.hull[5]);
        rect(g, hbx - 3, hby - 1, 6, 2, BAY.acc[2]); // glowing power core strip
        K.thick(g, hbx + 4, hby - 1, hbx + 8, hby - 8, 6, ink);
        K.thick(g, hbx + 4, hby - 1, hbx + 8, hby - 8, 4, BAY.hull[3]);
        line(g, hbx + 4, hby - 2, hbx + 8, hby - 8, BAY.hull[5]);
        rect(g, hbx + 6, hby - 11, 7, 6, ink);
        rect(g, hbx + 7, hby - 10, 5, 4, BAY.hull[4]);
        rect(g, hbx + 10, hby - 9, 2, 2, BAY.acc[3]); // glowing mecha visor eye!
        line(g, wx1, bedY + 1 + bob, hbx - 5, hby, BAY.acc[2]);
      } else {
        // Hovering Maglev Tug tractor-pod with pressurized glass cockpit, pilot & plasma repulsors!
        const glassC = hx('#185884'), glassHi = hx('#84eeff');
        rect(g, hbx - 6, hby - 4 + bob, 18, 10, ink);
        rect(g, hbx - 5, hby - 3 + bob, 16, 8, BAY.hull[3]); rect(g, hbx - 5, hby - 3 + bob, 16, 1, BAY.hull[5]);
        rect(g, hbx - 5, hby + 3 + bob, 16, 2, BAY.hull[1]);
        rect(g, hbx - 3, hby + bob, 8, 2, BAY.hull[2]); rect(g, hbx - 2, hby + bob, 6, 1, BAY.acc[2]);
        // pressurized glass cockpit canopy with crisp titanium frame & pilot silhouette
        X.poly(g, [hbx - 4, hby - 3 + bob, hbx + 1, hby - 9 + bob, hbx + 8, hby - 9 + bob, hbx + 11, hby - 3 + bob], ink);
        X.poly(g, [hbx - 3, hby - 3 + bob, hbx + 2, hby - 8 + bob, hbx + 7, hby - 8 + bob, hbx + 10, hby - 3 + bob], glassC);
        line(g, hbx + 2, hby - 8 + bob, hbx + 7, hby - 8 + bob, BAY.hull[5]);
        line(g, hbx + 6, hby - 7 + bob, hbx + 9, hby - 4 + bob, glassHi); // crisp glass specular glint!
        rect(g, hbx + 2, hby - 6 + bob, 2, 3, BAY.hull[5]); put(g, hbx + 3, hby - 6 + bob, BAY.warn); // seated pilot!
        rect(g, hbx + 10, hby - 1 + bob, 2, 2, BAY.warn); // nose floodlight
        // anti-grav plasma thruster pads
        for (const px2 of [hbx - 3, hbx + 6]) {
          rect(g, px2 - 1, hby + 5 + bob, 7, 4, ink);
          rect(g, px2, hby + 6 + bob, 5, 2, BAY.hull[2]);
          rect(g, px2 + 1, hby + 8 + bob, 3, 1, BAY.acc[3]);
          puff(g, px2 + 2, 42, 2.8, BAY.acc[2], 0.55);
        }
        line(g, wx1, bedY + 1 + bob, hbx - 5, hby + 1 + bob, BAY.acc[2]);
      }
      // Interactive drag holographic scanner cone & overdrive tap sparks!
      if (drag) {
        const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
        ring(g, px, py, 3.2, 3.2, BAY.acc[3], 0.9);
        line(g, px - 4, py, px + 4, py, BAY.warn);
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const S = sparks[k], a = t - S.t0; if (a > 1.2) { sparks.splice(k, 1); continue; }
        put(g, Math.round(S.x + S.vx * a), Math.round(S.y + S.vy * a + a * a * 10), (k & 1) ? BAY.acc[3] : BAY.warn);
      }
    };
  }

  add({
    name: 'Hayride', countTraits: ["Hour","Cargo","Weather","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the wagon to cheer and toss hay, tap the puller to trot or chug, or drag to control speed and swirl leaves.',
    recipe: 'A hay wagon trundling down an autumn country lane at golden hour, sunset, crisp noon, or harvest moon: pulled by a horse, twin ponies, or chunky vintage tractor; carrying hay, pumpkins, apple crates, or a glowing lantern rig past rolling hills, a red barn, orchard, or windmill. Tap to cheer or trot, drag to steer speed and leaves.',
    make(R, U, g) {
      const leg = legOf(g, 'Hayride', ['Lantern Parade', 'Supernova Caravan', 'Orbital Harvest']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeHRLegendary(leg, g);

      const { n, d } = g, seed = R.int(1, 999);
      const hourK = wchoose(R, g, 'Golden', [['Golden', 40], ['Sunset', 25], ['Crisp Noon', 20], ['Harvest Moon', 15]]);
      const pullK = wchoose(R, g, 'Bay Horse', [['Bay Horse', 35], ['Grey Horse', 25], ['Vintage Tractor', 25], ['Twin Ponies', 15]]);
      const cargoK = wchoose(R, g, 'Hay Bales', [['Hay Bales', 45], ['Pumpkin Load', 25], ['Apple Crates', 15], ['Lantern Rig', 15]]);
      const landK = wchoose(R, g, 'Rolling Hills', [['Rolling Hills', 40], ['Red Barn', 25], ['Apple Orchard', 20], ['Windmill Rise', 15]]);
      const wxK = wchoose(R, g, 'Clear', [['Clear', 45], ['Drifting Leaves', 30], ['Crows', 15], ['Harvest Mist', 10]]);
      const wagK = g.home ? 'Red' : R.pick(Object.keys(HR_WAGON));
      const fieldK = g.home ? 'Stubble' : R.pick(['Stubble', 'Pasture', 'Ploughed']);
      const ridersN = g.home ? 2 : R.int(1, 2), flip = g.home ? false : R() < 0.45;
      const H = g.home ? 22 : R.int(19, 24), wx0 = g.home ? 1 : R.int(0, 2), topBales = g.home ? 2 : R.int(1, 2);
      const rf = rareOf(g, 'Hayride', 'Harvest Wreath', 'Barn Owl');
      T(g, 'Hour', hourK); T(g, 'Puller', pullK); T(g, 'Cargo', cargoK); T(g, 'Landscape', landK); T(g, 'Weather', wxK); T(g, 'Rare Find', rf.label);

      const TM = HR_HOURS[hourK], amb = TM.amb, key = TM.key;
      const under = (c, k = 0.5) => mix(c, amb, (1 - TM.lit) * k);
      const ramp = a => pal(a).map((c, k) => under(c, 1 - k * 0.2));
      const ink = mix(hx('#1a1220'), amb, 0.3), baseV = 2.6;
      const HAY = HR_HAY.map((c, k) => under(c, 0.8 - k * 0.15)), WG = ramp(HR_WAGON[wagK]);
      const hasLanterns = cargoK === 'Lantern Rig' || hourK === 'Harvest Moon';

      // ---- Precompute sky + low sun/moon
      const sky = K.layer(n);
      grad(sky, 0, H + 2, TM.sky);
      if (hourK === 'Harvest Moon') {
        for (let k = 0; k < 16; k++) put(sky, Math.floor(K.hash(k, 1, seed) * n), Math.floor(K.hash(k, 2, seed) * (H - 5)), mix(TM.sun[2], amb, 0.3));
      }
      const sunX = hourK === 'Harvest Moon' ? 11 : 6, sunY = H - (hourK === 'Harvest Moon' ? 9 : 5);
      const sunR = hourK === 'Harvest Moon' ? 5.2 : 3.4;
      shine(sky, halo(n, sunX + 0.5, sunY, hourK === 'Harvest Moon' ? 18 : 20, 5), TM.sun[0], 0.42);
      K.ell(sky, sunX + 0.5, sunY, sunR, sunR, (x, y, ex, ey) => ex * ex + ey * ey < 0.4 ? TM.sun[2] : TM.sun[1]);

      const FAR = [mix(hx('#7a8a8a'), TM.sky[3], 0.5), mix(hx('#8a8a76'), TM.sky[4], 0.45)];
      const FIELD = {
        Stubble: ramp(['#5a4630', '#8e7240', '#bc9c56', '#dcc07a']),
        Pasture: ramp(['#3a4a2c', '#56683a', '#748448', '#98a05e']),
        Ploughed: ramp(['#3e2a24', '#5e4030', '#7e5a40', '#a07a56']),
      }[fieldK];
      const HEDGE = ramp(['#26301e', '#3a4628', '#585e30', '#8a7a3a']), TREE = ramp(['#5a2e1e', '#94482a', '#c86e34', '#eaa050']);
      const LANE = ramp(['#4a3426', '#6c4e36', '#8e6c4a', '#b4906a']), GRASS = ramp(['#2e3a22', '#465630', '#66763e', '#90984e']);
      const PUMP = ramp(['#6a2a1c', '#a8401e', '#e2701e', '#f8a038', '#ffd078']);
      const APPLE = pal(['#6a1618', '#b42422', '#e44838']);
      const BARN = ramp(['#4a1816', '#842820', '#b83c2c', '#e0ccb8']);
      const laneT = 38, laneB = 46;

      // Precompute fast hill height LUT (256 entries, avoids per-pixel Math.sin every frame!)
      const farLUT = new Int16Array(256), hedgeLUT = new Int16Array(256);
      for (let i = 0; i < 256; i++) {
        farLUT[i] = Math.round(H - 2 - 1.6 * Math.sin(i * 0.09 + seed) - 1.2 * Math.sin(i * 0.23 + seed * 2));
        hedgeLUT[i] = H + 1 - Math.round(1.3 + Math.sin(i * 0.5) * 0.8 + (K.hash(i >> 2, 3, seed) > 0.6 ? 1 : 0));
      }
      const farTopCol = mix(FAR[1], key, 0.2);

      // ---- Precompute wagon + bales + varied cargo (Pumpkin Load / Apple Crates / Lantern Rig!)
      const WL = 23, bedY = 35, wagon = K.layer(n), wx1 = wx0 + WL;
      rect(wagon, wx0, bedY, WL, 3, WG[2]); rect(wagon, wx0, bedY, WL, 1, WG[3]); rect(wagon, wx0, bedY + 2, WL, 1, WG[1]);
      for (let x = wx0 + 4; x < wx1; x += 5) rect(wagon, x, bedY, 1, 3, WG[1]);
      rect(wagon, wx0 - 1, bedY - 3, 2, 6, WG[2]); rect(wagon, wx0 - 1, bedY - 3, 2, 1, WG[3]);
      rect(wagon, wx1 - 1, bedY - 3, 2, 6, WG[2]); rect(wagon, wx1 - 1, bedY - 3, 2, 1, WG[3]);
      rect(wagon, wx0 + 3, bedY + 3, WL - 6, 1, WG[0]);

      const bales = [];
      for (let k = 0; k < 3; k++) bales.push({ x: wx0 + 1 + k * 7, y: bedY - 5, w: 6, h: 5 });
      for (let k = 0; k < topBales; k++) bales.push({ x: wx0 + 3 + k * 7, y: bedY - 10, w: 7, h: 5 });
      const baleL = K.layer(n);
      for (const b of bales) {
        for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) {
          const top = y === b.y, lft = x === b.x, k = top ? 4 : lft ? 3 : (y - b.y) % 2 ? 2 : 3;
          let c = HAY[k];
          if ((x === b.x + 2 || x === b.x + b.w - 3) && !top) c = HAY[1];
          if (K.hash(x, y, seed) < 0.12 && !top) c = HAY[k - 1];
          put(baleL, x, y, c);
        }
        put(baleL, b.x - 1, b.y + 1, HAY[3]); put(baleL, b.x + b.w, b.y + 3, HAY[2]);
      }
      if (cargoK === 'Pumpkin Load') {
        for (const [px, py, pr] of [[wx0 + 2, bedY - 7, 2.3], [wx0 + 17, bedY - 7, 2.5], [wx0 + 10, bedY - 12, 2.2]]) {
          K.ell(baleL, px, py, pr * 1.2, pr, (x, y, ex, ey) => (-ex * 0.5 - ey * 0.6) > 0.3 ? PUMP[4] : PUMP[2]);
          put(baleL, Math.round(px), Math.round(py - pr), HEDGE[2]);
        }
      } else if (cargoK === 'Apple Crates') {
        const crX = wx0 + 15, crY = bedY - 6;
        rect(baleL, crX, crY, 6, 5, WG[1]); rect(baleL, crX + 1, crY + 1, 4, 3, WG[3]);
        for (let ax = crX + 1; ax <= crX + 4; ax += 2) { put(baleL, ax, crY - 1, APPLE[2]); put(baleL, ax + 1, crY, APPLE[1]); }
        put(baleL, wx0 + 2, bedY - 6, APPLE[2]); put(baleL, wx0 + 4, bedY - 6, APPLE[1]);
      } else if (hasLanterns) {
        rect(baleL, wx0, bedY - 16, 1, 16, WG[2]); rect(baleL, wx1 - 1, bedY - 16, 1, 16, WG[2]);
        line(baleL, wx0, bedY - 16, wx1 - 1, bedY - 16, WG[3]);
      }
      K.commit(wagon, baleL, mix(HAY[0], ink, 0.5));
      const wheels = [[wx0 + 5, 41.5], [wx1 - 5, 41.5]], WR = 4.6;
      const LAN_HALO = hasLanterns ? halo(n, wx0 + 11, bedY - 12, 14, 4, 0.7) : null;

      // ---- Precompute puller (Horse, Twin Ponies, or beefed-up Vintage Tractor!)
      const PB = ramp(HR_PULL[pullK].body), PM = pal(HR_PULL[pullK].mane).map(c => under(c, 0.4));
      const horse = pullK !== 'Vintage Tractor', twin = pullK === 'Twin Ponies';
      const pull = K.layer(n), hbx = wx1 + 8, hby = 30;
      const legs = [];
      if (horse) {
        const drawHorseBody = (cxH, cyH, scale, cRamp) => {
          const solid = cRamp[2];
          K.ell(pull, cxH, cyH, 6.8 * scale, 4.1 * scale, solid);
          K.ell(pull, cxH - 4.3 * scale, cyH - 0.5, 3.6 * scale, 3.8 * scale, solid);
          K.ell(pull, cxH + 4.8 * scale, cyH + 0.2, 3.4 * scale, 3.6 * scale, solid);
          K.thick(pull, cxH + 4.8 * scale, cyH - 1, cxH + 8.2 * scale, cyH - 7.8 * scale, Math.round(5 * scale), solid);
          K.thick(pull, cxH + 8.6 * scale, cyH - 8.6 * scale, cxH + 12 * scale, cyH - 5 * scale, 3, solid);
          K.ell(pull, cxH + 9 * scale, cyH - 8.6 * scale, 2.2 * scale, 2 * scale, solid);
          put(pull, Math.round(cxH + 8 * scale), Math.round(cyH - 11 * scale), solid);
          put(pull, Math.round(cxH + 10 * scale), Math.round(cyH - 11 * scale), solid);
        };
        if (twin) {
          // Far pony slightly ahead & shaded darker for depth!
          drawHorseBody(hbx + 3, hby - 1, 0.88, [PB[0], PB[0], PB[1], PB[2], PB[3]]);
          for (const [lx, ph] of [[hbx - 1, 0.25], [hbx + 6, 0.75]]) legs.push({ x: lx, ph, far: 1 });
        }
        drawHorseBody(hbx, hby, twin ? 0.92 : 1, PB);
        rim(pull, 0, 1, () => PB[1]); rim(pull, 1, 0, c => c === PB[2] ? PB[1] : c);
        rim(pull, 0, -1, () => PB[3]); rim(pull, -1, 0, () => PB[3]);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (pull.d[i] === PB[3] && y < hby - 2 && x < hbx + 3) pull.d[i] = PB[4]; }
        for (let k = 0; k <= 6; k++) { const x = hbx + 3.6 + k * 0.6, y = hby - 3 - k * 1.2; put(pull, x, y, PM[0]); put(pull, x - 1, y + 1, PM[1]); }
        put(pull, hbx + 10, hby - 9, ink); rect(pull, hbx + 12, hby - 6, 2, 2, PB[1]); put(pull, hbx + 13, hby - 6, PB[0]);
        K.thick(pull, hbx + 4, hby - 5, hbx + 7.5, hby - 1, 2, hx('#3a2418'));
        line(pull, hbx + 4, hby - 5, hbx + 7, hby - 2, mix(hx('#8a6a3a'), key, 0.3));
        rect(pull, hbx - 3, hby - 1, 9, 1, hx('#3a2418'));
        for (const [lx, ph, far] of [[hbx - 4.5, 0, 0], [hbx - 3, 0.5, 1], [hbx + 3.5, 0.5, 0], [hbx + 5, 0, 1]]) legs.push({ x: lx, ph, far });
        line(pull, wx1, bedY + 1, hbx + 4, hby + 1, WG[1]); line(pull, wx1, bedY, hbx + 4, hby, WG[3]);
      } else {
        // Beefed-up chunky vintage farm tractor with canopy bar, radiator grille & bright headlight!
        rect(pull, hbx - 3, hby - 5, 15, 8, PB[2]);
        rect(pull, hbx - 3, hby - 5, 15, 1, PB[4]); rect(pull, hbx - 3, hby - 4, 15, 1, PB[3]);
        for (let x = hbx + 1; x < hbx + 11; x += 2) rect(pull, x, hby - 2, 1, 4, PB[1]);
        rect(pull, hbx + 11, hby - 4, 2, 7, PB[1]); // front radiator
        rect(pull, hbx + 12, hby - 5, 2, 2, hx('#ffe89a')); // brass headlight!
        rect(pull, hbx - 7, hby - 2, 5, 6, PB[1]); // fender
        rect(pull, hbx + 7, hby - 13, 2, 8, PM[1]); rect(pull, hbx + 6, hby - 14, 4, 1, PM[0]); // tall smokestack
        rect(pull, hbx - 7, hby - 5, 5, 1, PM[1]); rect(pull, hbx - 6, hby - 9, 1, 4, PM[0]); // seat
        line(pull, hbx + 2, hby - 5, hbx, hby - 9, PM[0]); rect(pull, hbx - 1, hby - 10, 3, 1, PM[1]); // steering wheel
        rect(pull, wx1, bedY + 1, hbx - 6 - wx1, 2, PM[0]);
      }

      // ---- Riders (fixed outward-angled waving arms so they never read as bunny ears!) & driver
      const people = [];
      const mkP = (x, seat, face, wave) => ({
        x, seat, face, wave,
        coat: pal(R.pick(HR_COATS)).map(c => under(c, 0.5)),
        skin: pal(R.pick(HR_SKINS)),
        hair: hx(R.pick(HR_HAIR)),
        scarf: hx(R.pick(['#c83c2c', '#e4a438', '#3c7894', '#d86442'])),
        hat: R() < 0.55 ? pal(R.pick([['#5a2a22', '#a8402c'], ['#2a3a5a', '#4a6a9a'], ['#6a5a2a', '#b0904a']])) : null,
        ph: R() * TAU,
      });
      const seats = topBales === 2 ? [[wx0 + 4, bedY - 10], [wx0 + 12, bedY - 10]] : [[wx0 + 4, bedY - 10], [wx0 + 13, bedY - 5]];
      for (let k = 0; k < ridersN; k++) people.push(mkP(seats[k][0], seats[k][1], -1, true));
      if (horse) people.push(mkP(wx1 - 4, bedY - 5, 1, false));
      else people.push(mkP(hbx - 7, hby - 5, 1, false));

      function person(L, P2, t, waveAll) {
        const { x, seat } = P2, wv = P2.wave || waveAll;
        rect(L, x - 1, seat - 1, 4, 2, mix(P2.coat[0], ink, 0.3));
        rect(L, x + 2 * P2.face + (P2.face > 0 ? 1 : -1), seat, 2, 3, mix(P2.coat[0], ink, 0.3));
        rect(L, x - 1, seat - 6, 5, 5, P2.coat[1]); rect(L, x - 1, seat - 6, 1, 5, P2.coat[2]); rect(L, x - 1, seat - 6, 5, 1, P2.coat[2]);
        // crisp fluttering scarf tail behind neck
        rect(L, x - 2, seat - 6, 4, 1, P2.scarf); put(L, x - 3, seat - 5 + (Math.sin(t * 7 + P2.ph) > 0 ? 0 : 1), P2.scarf);
        K.ell(L, x + 1.5, seat - 8.5, 2.1, 2.3, (xx, yy, ex, ey) => ey < -0.45 ? P2.hair : ex < -0.2 ? P2.skin[2] : P2.skin[1]);
        if (P2.hat) { rect(L, x - 1, seat - 11, 5, 1, P2.hat[1]); rect(L, x, seat - 12, 3, 1, P2.hat[0]); }
        else rect(L, x + (P2.face > 0 ? -1 : 2), seat - 9, 2, 2, P2.hair);
        const sx = P2.face > 0 ? x + 3 : x - 1;
        if (wv) {
          // angled outward wave clearly separated from head!
          const a = Math.sin(t * (waveAll ? 12 : 6.5) + P2.ph);
          const hxp = sx + P2.face * 3 + a * 1.1, hyp = seat - 9.5 + a * 1.1;
          line(L, sx, seat - 5, hxp, hyp, P2.coat[2]);
          rect(L, Math.round(hxp) - 1, Math.round(hyp) - 1, 2, 2, P2.skin[2]);
        } else {
          line(L, sx, seat - 4, sx + P2.face * 3, seat - 3, P2.coat[1]); put(L, sx + P2.face * 3, seat - 3, P2.skin[2]);
        }
      }

      // Reusable scratch layers (allocated ONCE in make(), zero allocations per frame!)
      const HL = K.layer(n), PL = K.layer(n);
      const wisps = [], leaves = [];
      for (let k = 0; k < 6; k++) wisps.push({ ph: R(), y0: bedY - 11 + R.int(0, 6), per: R.range(1.6, 2.6), up: R.range(-2, 3) });
      const LC = pal(['#c84420', '#e48828', '#f0b83c', '#a83424']).map(c => under(c, 0.25));
      for (let k = 0; k < (wxK === 'Drifting Leaves' ? 12 : 4); k++) leaves.push({ x: R() * n, y: R.range(4, 34), ph: R() * TAU, sp: R.range(3.5, 6), c: LC[k % LC.length] });
      const tossed = []; // interactive tossed hay/pumpkins/leaves from taps
      let tapWaveT = -99, tapTrotT = -99, tapSeq = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          const rx = flip ? (1 - tp.x) * n : tp.x * n, ry = tp.y * n;
          tapSeq++;
          if (rx >= wx1 - 1) {
            tapTrotT = t;
            for (let k = 0; k < 5; k++) tossed.push({ x: horse ? hbx + 8 : hbx + 7, y: horse ? hby - 6 : hby - 14, vx: -5 - k * 2, vy: -9 - (k % 3) * 3, t0: t, kind: horse ? 0 : 2 });
          } else {
            tapWaveT = t;
            for (let k = 0; k < 8; k++) tossed.push({ x: clamp(rx, wx0 + 2, wx1 - 2), y: Math.min(bedY - 6, ry), vx: (K.hash(tapSeq, k, 5) - 0.6) * 14, vy: -10 - K.hash(tapSeq, k, 9) * 10, t0: t, kind: k === 0 ? 1 : 0 });
          }
        }
        const drag = g.input.down && g.input.inside;
        const dragX = drag ? (flip ? 1 - g.input.x : g.input.x) : 0.5;
        const trotBoost = Math.max(0, 1 - (t - tapTrotT) / 1.6);
        const speedMul = (drag ? 0.45 + dragX * 1.7 : 1) + trotBoost * 0.9;
        const dist = t * baseV * speedMul;
        const waveAll = t - tapWaveT < 2.2;

        d.set(sky.d);
        const oFar = Math.floor(dist * 0.06), oMid = dist * 0.25, oField = dist * 0.5;
        // Fast LUT-driven hills, hedge & field rows
        for (let x = 0; x < n; x++) {
          const top = farLUT[(x + oFar) & 255];
          for (let y = top; y < H + 1; y++) d[y * n + x] = y === top ? farTopCol : FAR[(y - top) > 2 ? 0 : 1];
          const hTop = hedgeLUT[(x + Math.floor(oMid)) & 255];
          for (let y = hTop; y < H + 3; y++) d[y * n + x] = y === hTop ? HEDGE[3] : y === hTop + 1 ? HEDGE[2] : HEDGE[1];
        }
        for (let y = H + 3; y < laneT; y++) {
          const z = (y - H) / (laneT - H), zRow = y * n, sh = z > 0.5 ? 1 : 0, z6 = z > 0.6 ? 1 : 0;
          const fOff = oField * (0.5 + z);
          const baseIdx = clamp(1 + ((y >> sh) & 1) + z6, 0, 3);
          const baseCol = FIELD[baseIdx];
          for (let x = 0; x < n; x++) {
            let c = baseCol;
            if (fieldK === 'Stubble' && (y & 1) && (((x + fOff) | 0) & 3) === 0) c = FIELD[3];
            else if (fieldK === 'Pasture') c = FIELD[2 + z6 - ((((x + (fOff | 0)) + y * 5) % 13 === 0) ? 1 : 0)];
            d[zRow + x] = c;
          }
        }
        // Landscape landmarks sliding past in midground (Red Barn, Apple Orchard, Windmill Rise, or Hedge Trees!)
        for (let k = -1; k < 3; k++) {
          const stride = landK === 'Apple Orchard' ? 16 : 34;
          const slot = Math.floor(oMid / stride) + k, tx = Math.round(slot * stride + 8 + K.hash(slot, 7, seed) * 10 - oMid);
          if (landK === 'Red Barn' && (slot & 1) === 0) {
            // Classic timber red barn + cylindrical silo!
            rect(g, tx - 5, H - 7, 11, 9, BARN[1]); rect(g, tx - 5, H - 7, 2, 9, BARN[2]);
            X.poly(g, [tx - 6, H - 7, tx + 6, H - 7, tx, H - 12], BARN[0]);
            line(g, tx - 6, H - 7, tx, H - 12, BARN[3]);
            rect(g, tx - 2, H - 3, 4, 5, BARN[0]); line(g, tx - 2, H - 3, tx + 1, H + 1, BARN[3]);
            rect(g, tx + 7, H - 11, 4, 13, BARN[3]); rect(g, tx + 9, H - 11, 2, 13, mix(BARN[3], amb, 0.35));
            K.ell(g, tx + 8.5, H - 11, 2.2, 1.8, BARN[0]);
          } else if (landK === 'Windmill Rise' && (slot & 1) === 0) {
            X.poly(g, [tx - 3, H + 2, tx + 3, H + 2, tx + 1, H - 9, tx - 1, H - 9], BARN[3]);
            const wa = t * 1.2;
            for (let b = 0; b < 4; b++) { const a = wa + b * 1.57; line(g, tx, H - 8, tx + Math.cos(a) * 6, H - 8 + Math.sin(a) * 6, BARN[0]); }
          } else if (landK === 'Apple Orchard' || K.hash(slot, 8, seed) >= 0.35) {
            rect(g, tx, H - 3, 1, 5, HEDGE[0]);
            K.ell(g, tx + 0.5, H - 5, 4, 3.6, (x, y, ex, ey) => { const l = -ey * 0.6 - ex * 0.6; return l > 0.5 ? TREE[3] : l > 0 ? TREE[2] : l > -0.5 ? TREE[1] : TREE[0]; });
            if (landK === 'Apple Orchard') { put(g, tx - 1, H - 5, APPLE[2]); put(g, tx + 2, H - 4, APPLE[2]); }
          }
        }
        // Harvest Mist low golden haze hugging fields
        if (wxK === 'Harvest Mist') {
          for (let k = 0; k < 5; k++) puff(g, ((k * 13 - oMid) % (n + 14) + n + 14) % (n + 14) - 7, laneT - 3, 5, TM.sun[1], 0.22);
        }
        // Crows circling in the autumn sky
        if (wxK === 'Crows') {
          for (let k = 0; k < 4; k++) {
            const cx2 = Math.round(((k * 13 + t * 4.2) % (n + 10)) - 5), cy2 = Math.round(5 + (k & 1) * 4 + Math.sin(t * 3 + k) * 1.5);
            const fl = Math.sin(t * 7 + k * 2) > 0 ? -1 : 0;
            put(g, cx2, cy2, ink); put(g, cx2 - 1, cy2 + fl, ink); put(g, cx2 + 1, cy2 + fl, ink);
          }
        }
        // Fast country lane
        const di = Math.floor(dist);
        for (let y = laneT; y < n; y++) {
          const row = y * n, isTop = y === laneT, isBot = y >= laneB, isCrown = y === 41 || y === 42, isRut = y === 39 || y === 44;
          for (let x = 0; x < n; x++) {
            const wx = x + di;
            let c;
            if (isTop) c = GRASS[2];
            else if (isBot) c = y === laneB ? GRASS[3] : GRASS[((wx + (y & 1)) % 3 === 0) ? 1 : 2];
            else if (isCrown) c = GRASS[1 + ((wx % 4) === 0 ? 1 : 0)];
            else c = isRut ? LANE[1] : LANE[2];
            if (!isTop && !isBot && !isCrown && (((wx >> 1) * 7 + y * 13) % 19 === 0)) c = LANE[3];
            d[row + x] = c;
          }
        }
        // Long wagon shadow
        for (let y = 43; y < laneB; y++) for (let x = wx0 + 3; x < Math.min(n, wx1 + 14); x++) d[y * n + x] = mix(d[y * n + x], amb, 0.45);

        // Horse legs (reusing pre-allocated HL & PL!)
        const walk = dist / 2.7;
        HL.d.fill(0, 15 * n, 48 * n);
        PL.d.fill(0, 8 * n, 38 * n);
        const legAt = (L) => { const a = (walk + L.ph) * TAU, sw = Math.sin(a) * 2.3, lift = Math.max(0, Math.cos(a)) * 1.6; return [L.x + sw, 44.5 - lift, lift]; };
        const drawLeg = (L, cols) => { const [fx, fy, lift] = legAt(L); const kx = (L.x + fx) / 2 + lift * 0.6, ky = 39 - lift * 0.4; K.thick(HL, L.x, 33, kx, ky, 2, cols[0]); line(HL, kx, ky, fx, fy - 1, cols[0]); line(HL, kx + 1, ky, fx + 1, fy - 1, cols[1]); rect(HL, Math.round(fx), Math.round(fy), 2, 1, PM[0]); };
        if (horse) for (const L of legs) if (L.far) drawLeg(L, [PB[0], PB[1]]);

        // Turning spoked wagon wheels (fast zero-atan2 rendering!)
        const bob = K.hash(Math.floor(dist / 3.3), 1, seed) < 0.3 ? -1 : 0;
        const spin = dist / WR;
        for (const [cx, cy] of wheels) {
          ring(g, cx + 0.5, cy + 0.5, WR + 0.8, WR + 0.8, ink, 1);
          ring(g, cx + 0.5, cy + 0.5, WR, WR, WG[1], 1);
          ring(g, cx + 0.5, cy, WR - 0.5, WR - 0.5, WG[3], 0.7);
          for (let s = 0; s < 4; s++) {
            const a = spin + s * 0.785, dxw = Math.cos(a) * (WR - 0.8), dyw = Math.sin(a) * (WR - 0.8);
            line(g, cx + 0.5 - dxw, cy + 0.5 - dyw, cx + 0.5 + dxw, cy + 0.5 + dyw, WG[2]);
          }
          rect(g, Math.round(cx) - 1, Math.round(cy) - 1, 3, 3, ink);
          put(g, Math.round(cx), Math.round(cy), WG[3]);
        }
        // Blit wagon (only active rows 18..40!)
        for (let y = 18; y < 40; y++) { const sy = y - bob; if (sy < 0 || sy >= n) continue; const r = y * n, sr = sy * n; for (let x = 0; x < 28; x++) { const c = wagon.d[sr + x]; if (c) d[r + x] = c; } }
        // Glowing swaying lanterns if Lantern Rig or Harvest Moon
        if (hasLanterns) {
          shine(g, LAN_HALO, hx('#ffbe52'), 0.28 + 0.06 * Math.sin(t * 4));
          for (let k = 0; k < 3; k++) {
            const lx = wx0 + 4 + k * 7, ly = bedY - 14 + bob + Math.round(Math.sin(t * 3 + k) * 0.6);
            rect(g, lx - 1, ly, 3, 3, hx('#ffaa38')); put(g, lx, ly + 1, hx('#fff4c4'));
          }
        }
        // Riders & driver into PL
        for (const P2 of people) person(PL, Object.assign({}, P2, { seat: P2.seat + (P2.face > 0 && !horse ? 0 : bob) }), t, waveAll);
        // Puller body + near legs
        const pbob = horse ? Math.round(Math.sin(walk * TAU * 2) * 0.5) - (trotBoost > 0.4 ? 1 : 0) : bob;
        const dstBuf = horse ? HL.d : d;
        for (let y = 15; y < 40; y++) { const sy = y - pbob; if (sy < 0 || sy >= n) continue; const r = y * n, sr = sy * n; for (let x = wx1 - 1; x < n; x++) { const c = pull.d[sr + x]; if (c) dstBuf[r + x] = c; } }
        if (horse) {
          for (const L of legs) if (!L.far) drawLeg(L, [PB[2], PB[3]]);
          commitRows(g, HL, ink, 15, 47);
          const sw = Math.sin(t * (1.7 + trotBoost * 4)) * 1.2;
          line(g, hbx - 6.5, hby - 2, hbx - 8 + sw, hby + 5, PM[0]); line(g, hbx - 7.5, hby - 1, hbx - 9 + sw, hby + 4, PM[1]);
          const dr = people[people.length - 1];
          line(g, dr.x + 6, dr.seat - 3 + bob, hbx + 12, hby - 7 + pbob, mix(hx('#2a1a14'), amb, 0.2));
        } else {
          for (const [cx, cy, r] of [[hbx - 4, 38.5, 6.2], [hbx + 8, 41.5, 3.4]]) {
            K.ell(g, cx + 0.5, cy + 0.5, r + 1, r + 1, ink);
            K.ell(g, cx + 0.5, cy + 0.5, r, r, (x, y, ex, ey) => { const rr = Math.hypot(ex, ey); if (rr > 0.7) { const a = Math.atan2(ey, ex) - dist / r, f = ((a / TAU * 12) % 1 + 1) % 1; return f < 0.5 ? PM[0] : PM[1]; } return rr < 0.35 ? PB[3] : PB[1]; });
          }
          if (trotBoost > 0.2 || hourK === 'Harvest Moon') {
            shine(g, halo(n, hbx + 14, hby - 4, 7, 3), hx('#ffdf88'), 0.4);
          }
          for (let k = 0; k < 4; k++) { const u = (t * (0.45 + trotBoost * 0.5) + k / 4) % 1; puff(g, hbx + 8 - u * 10, hby - 15 - u * 9, 1 + u * 2.6, mix(hx('#a4a0b0'), amb, 0.2), step(0.55 * (1 - u), 5)); }
        }
        commitRows(g, PL, ink, 8, 37);

        // Blowing hay wisps + drifting autumn leaves
        for (const W of wisps) {
          const a = ((t / W.per * (0.7 + speedMul * 0.3) + W.ph) % 1), x = wx0 + 12 - a * 20, y = W.y0 - W.up * a + a * a * 6 + Math.sin(a * 9 + W.ph * 6) * 1.2;
          if (x < -2) continue;
          const c = a < 0.6 ? HAY[4] : HAY[3];
          put(g, x, y, c); put(g, x + 1, y + (a > 0.5 ? 1 : 0), c);
        }
        if (wxK === 'Drifting Leaves' || drag) {
          for (const L2 of leaves) {
            const lx = ((L2.x - t * L2.sp * speedMul) % (n + 6) + n + 6) % (n + 6) - 3;
            const ly = L2.y + Math.sin(t * 2.5 + L2.ph) * 2.5 + (drag ? (g.input.y - 0.5) * 6 : 0);
            put(g, Math.round(lx), Math.round(ly), L2.c); put(g, Math.round(lx) + 1, Math.round(ly), mix(L2.c, HAY[4], 0.3));
          }
        }
        // Interactive tossed hay/pumpkins/puffs from taps!
        for (let k = tossed.length - 1; k >= 0; k--) {
          const T2 = tossed[k], a = t - T2.t0; if (a > 1.3) { tossed.splice(k, 1); continue; }
          const tx = Math.round(T2.x + T2.vx * a), ty = Math.round(T2.y + T2.vy * a + a * a * 18);
          if (T2.kind === 1) { K.ell(g, tx, ty, 2, 1.8, PUMP[3]); put(g, tx, ty - 2, HEDGE[2]); }
          else if (T2.kind === 2) { puff(g, tx, ty, 1.5 + a * 2, hx('#d8d4e0'), 0.6 * (1 - a / 1.3)); }
          else { put(g, tx, ty, HAY[4]); put(g, tx + 1, ty, HAY[3]); }
        }
        // Foreground verge: pumpkins & grass tufts
        const oV = dist * 1.35;
        for (let k = -1; k < 6; k++) {
          const slot = Math.floor(oV / 11) + k, px = slot * 11 + Math.floor(K.hash(slot, 4, seed) * 6) - oV;
          const kind = K.hash(slot, 5, seed);
          if (kind < 0.55) {
            const r = 2.4 + K.hash(slot, 6, seed) * 1.6, py = n - 1.5 - r * 0.7;
            K.ell(g, px + 0.5, py, r * 1.3 + 1, r + 1, ink);
            K.ell(g, px + 0.5, py, r * 1.3, r, (x, y, ex, ey) => { const rib = Math.abs(((ex * 1.6 + 5.25) % 1) - 0.5) < 0.12; const l = -ex * 0.6 - ey * 0.6; return rib ? PUMP[1] : l > 0.55 ? PUMP[4] : l > 0.1 ? PUMP[3] : l > -0.4 ? PUMP[2] : PUMP[1]; });
            rect(g, px, py - r - 1, 1, 2, HEDGE[2]);
          } else if (kind < 0.85) {
            for (let q = 0; q < 4; q++) line(g, px + q, n, px + q - 1 + (q & 1) * 2, n - 4 - (q % 3), GRASS[3 - (q & 1)]);
          }
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Harvest Wreath: woven maple-leaf & golden-wheat autumn wreath hung on the hay wagon side with fluttering ribbons!
          const rx1 = wx0 + 11, ry1 = bedY + 1 + bob;
          const wOr = hx('#e46422'), wGl = hx('#f8c43c'), wRd = hx('#c82828'), wBr = hx('#6a3a1c');
          // circular woven wreath ring (5x5 hollow)
          for (const [dx1, dy1, c] of [[-1, -2, wGl], [0, -2, wOr], [1, -2, wGl], [-2, -1, wRd], [2, -1, wOr], [-2, 0, wOr], [2, 0, wRd], [-2, 1, wGl], [2, 1, wGl], [-1, 2, wRd], [0, 2, wBr], [1, 2, wOr]]) {
            put(g, rx1 + dx1, ry1 + dy1, c);
          }
          // twin crimson ribbons fluttering behind in the breeze
          const sw = (Math.floor(t * 7) & 1);
          put(g, rx1, ry1 + 2, wRd); put(g, rx1 - 1, ry1 + 3, wRd); put(g, rx1 - 2 - sw, ry1 + 4, wRd);
          put(g, rx1 + 1, ry1 + 3, wOr); put(g, rx1 + 1 - sw, ry1 + 4, wRd);
        } else if (rf.tier === 2) {
          // Secret · Barn Owl: luminous cream-and-gold barn owl gliding silently across the autumn sky above the hayride!
          const ox1 = Math.round(((t * 6.5) % (n + 14)) - 7);
          const oy1 = clamp(Math.round(Math.min(H - 6, 8) + Math.sin(t * 2.2) * 2.2), 4, Math.max(6, H - 5));
          const phase = Math.floor(t * 5) % 3;
          const oW = hx('#fff6e4'), oG = hx('#e4b86a'), oD = hx('#9a6e38');
          // pale gliding body + heart-shaped white face
          rect(g, ox1 - 2, oy1, 5, 2, oW);
          put(g, ox1 + 2, oy1, 0xffffffff); put(g, ox1 + 3, oy1 + 1, oD); // beak
          put(g, ox1 - 3, oy1 + 1, oG); // tail feathers
          // sweeping rhythmic wingbeats
          if (phase === 0) {
            for (let q = 1; q <= 4; q++) { put(g, ox1 - q, oy1 - q, q > 2 ? oG : oW); put(g, ox1 + 1 - (q >> 1), oy1 - q, oW); }
          } else if (phase === 1) {
            for (let q = -4; q <= 2; q++) put(g, ox1 + q, oy1 - 1, Math.abs(q) > 2 ? oG : oW);
          } else {
            for (let q = 1; q <= 3; q++) { put(g, ox1 - q, oy1 + q, q > 1 ? oG : oW); put(g, ox1, oy1 + q, oW); }
          }
        }
        if (flip) for (let y = 0; y < n; y++) { const r = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a; } }
      };
    },
  });
})();

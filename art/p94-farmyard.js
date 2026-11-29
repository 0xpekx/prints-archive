// Daily issue: from collections-replacements/lab/public/js/p94-farmyard.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Farmyard: farm animals close up, as chunky pixel art. Hens round their house, pigs in the mud, a sheepdog
// bringing a flock across the hillside. One clear light line per scene, rich seasonal/structural variety, tactile touch
// & drag interactions, and three transformative 1/400 Legendary editions per piece.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Farmyard' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, poly } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const imul = Math.imul, hash = (x, y, s = 0) => {
    let h = imul(x | 0, 374761393) + imul(y | 0, 668265263) + imul(s | 0, 1274126177) | 0;
    h = imul(h ^ h >>> 13, 1103515245);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };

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
  const wpickH = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  // a material ramp put under a light: shadows mixed toward the ambient, lit steps toward the key
  const under = (r, L) => r.map((c, i) => {
    const k = r.length > 1 ? i / (r.length - 1) : 0.5;
    return mix(mix(c, L.amb, L.sh * (1 - k * 0.7)), L.key, L.lt * k * k);
  });

  // commit a scratch layer inside a box, with a 1-cell ink outline round what was drawn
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

  // a filled ellipse turned by th; fn(x, y, u, v) -> colour or 0, u/v in its own frame (-1..1)
  function rell(L, cx, cy, rx, ry, th, fn) {
    const { n, d } = L, c = Math.cos(th), s = Math.sin(th), r0 = Math.max(rx, ry) + 1, f = typeof fn === 'function';
    const x0 = Math.max(0, Math.floor(cx - r0)), x1 = Math.min(n - 1, Math.ceil(cx + r0)), y0 = Math.max(0, Math.floor(cy - r0)), y1 = Math.min(n - 1, Math.ceil(cy + r0));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry;
      if (u * u + v * v > 1) continue;
      const col = f ? fn(x, y, u, v) : fn;
      if (col) d[y * n + x] = col;
    }
  }
  function stroke(L, x0, y0, x1, y1, w, c) {
    X.line(L, Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), (x, y) => { put(L, x, y, c); if (w > 1) put(L, x + 1, y, c); });
  }
  const P0 = (L, x, y, c) => put(L, Math.round(x), Math.round(y), c);
  const mixPut = (g, x, y, col, a) => {
    const xx = Math.round(x), yy = Math.round(y);
    if (xx < 0 || yy < 0 || xx >= g.n || yy >= g.n) return;
    const i = yy * g.n + xx;
    g.d[i] = mix(g.d[i], col, a);
  };
  function drawRing(g, cx, cy, rx, ry, col, steps, dash) {
    for (let a = 0; a < steps; a++) {
      if (dash && (a & 1)) continue;
      const q = a / steps * TAU;
      P0(g, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, col);
    }
  }

  // the sky in bands with flat-bottomed clouds drifting over it: tone codes 1..3 on a strip CW wide
  function cloudStrip(R, n, CW, y0, y1, count, sunSide) {
    const cf = new Uint8Array(CW * n);
    for (let k = 0; k < count; k++) {
      const cx = (k + R.range(0.1, 0.9)) / count * CW, cy = R.range(y0, y1), w = R.range(0.12, 0.2) * n, lumps = R.int(3, 4);
      for (let j = 0; j < lumps; j++) {
        const lx = cx + (j / (lumps - 1) - 0.5) * w * 1.3, lr = w * (0.28 + 0.22 * Math.sin(j / (lumps - 1) * Math.PI)) * R.range(0.85, 1.15), ly = cy - lr * 0.35;
        for (let y = Math.floor(ly - lr); y <= Math.ceil(cy); y++) for (let x = Math.floor(lx - lr); x <= Math.ceil(lx + lr); x++) {
          const nx = (x + 0.5 - lx) / lr, ny = (y + 0.5 - ly) / (lr * 0.8); if (nx * nx + ny * ny > 1 || y < 0 || y >= n || y > cy) continue;
          const i = y * CW + ((x % CW) + CW) % CW, tone = y > cy - 1 ? 1 : (nx * sunSide > 0.1 && ny < 0.2) || ny < -0.55 ? 3 : 2;
          if (tone > cf[i] || (cf[i] === 3 && tone === 1)) cf[i] = tone;
        }
      }
    }
    return cf;
  }

  const LIGHTS = {
    Sunny: { sky: '#3e78c4 #5290d2 #6ca6dc #8cbce4 #b2d2ea', cloud: '#a8b8d2 #e2e8ee #fffcf2', key: '#fff2d0', amb: '#3c4a80', sh: 0.12, lt: 0.14, haze: '#b4cadc', far: '#6a9450 #7ea45a' },
    Morning: { sky: '#6890c8 #80a2d2 #9cb6da #bacadc #dcdcd4', cloud: '#a4acc4 #e0e2e8 #fff8ee', key: '#ffeccc', amb: '#56649a', sh: 0.18, lt: 0.16, haze: '#c4ccd4', far: '#7c9a68 #8eaa72' },
    Golden: { sky: '#4a74b8 #6688c2 #8e9cc0 #bcaeae #e6c09a', cloud: '#9a8cac #e6c4b0 #fff0d4', key: '#ffd48a', amb: '#4a4680', sh: 0.22, lt: 0.32, haze: '#d4b8a4', far: '#7e8e50 #92a05a' },
    Evening: { sky: '#3a3c80 #5a4a8a #88568a #bc6a80 #e88c6c #f6b46c', cloud: '#5e4a7e #c87888 #fcbc80', key: '#ffb46a', amb: '#3a2e66', sh: 0.34, lt: 0.36, haze: '#a87890', far: '#5a5a5a #6a664e' },
    Frost: { sky: '#486a9e #6a8ab6 #94aecb #c2d2e0 #e6e4dc', cloud: '#9eaec2 #d8e0ea #f8fafc', key: '#fff4e2', amb: '#405684', sh: 0.16, lt: 0.18, haze: '#cfdbe6', far: '#7e90a4 #9cb0c2' },
    Rain: { sky: '#34445e #485b76 #5f748e #7c8fa6 #9daec0', cloud: '#4a5a70 #6c7c90 #92a2b2', key: '#d6e2ec', amb: '#2c3a54', sh: 0.24, lt: 0.10, haze: '#8496a8', far: '#4e6850 #627c60' },
  };
  const light = k => { const C = LIGHTS[k]; return { sky: ramp(C.sky), cloud: ramp(C.cloud), key: hx(C.key), amb: hx(C.amb), sh: C.sh, lt: C.lt, haze: hx(C.haze), far: ramp(C.far) }; };
  const GRASS = '#20381c #2e5024 #426e2c #5e8e36 #82ae46';
  const GRASS_AUTUMN = '#342c1a #544422 #7c602a #a87e34 #cca44c';
  const GRASS_FROST = '#4c606e #6d8492 #96aebc #c2d4de #e8f0f4';
  const EARTH = '#4e3826 #6c5036 #8c6e4a #ad9068 #c6ae86 #dccaa4';

  // ---------------------------------------------------------------- Hen House
  function bird(L, o) {
    const C = o.C, dir = o.dir, cock = o.cock, rx = cock ? 4.4 : 4, ry = cock ? 3.2 : 3, legL = cock ? 3 : 2;
    const a = (o.pitch || 0) - (o.peck || 0) * 0.32, ca = Math.cos(a), sa = Math.sin(a);
    const bx0 = o.x - dir * 0.6, by0 = o.y - legL - ry + 0.6;
    const Wx = (px, py) => bx0 + dir * (px * ca + py * sa), Wy = (px, py) => by0 - px * sa + py * ca;
    const LV = o.LV;
    const bodyShade = (x, y) => {
      const nx = (x + 0.5 - bx0) / rx, ny = (y + 0.5 - by0) / ry;
      if (o.holo) {
        if (Math.abs(nx) < 0.25 && Math.abs(ny) < 0.35) return C.comb[2];
        return ((y + Math.round(bx0)) & 1) ? C.body[1] : C.body[0];
      }
      const l = nx * LV - ny * 0.8 + 0.15;
      let k = l > 0.75 ? 3 : l > 0.0 ? 2 : l > -0.65 ? 1 : 0;
      if (C.speck && k > 0 && hash(x - Math.round(bx0), y - Math.round(by0), 9) < 0.22) k = k > 1 ? 3 : 2;
      if (o.rim && ny < -0.55) k = 3;
      if (o.visor && Math.abs(ny + 0.1) < 0.22 && nx * dir > -0.45 && nx * dir < 0.55) return C.comb[1];
      return C.body[k];
    };
    const legs = (near) => {
      const sx = near ? 0.5 : -1.2, ph = o.step >= 0 ? Math.sin(o.step * TAU + (near ? 0 : Math.PI)) : 0;
      const hx0 = Wx(sx, ry - 0.6), hy0 = Wy(sx, ry - 0.6);
      let fx = o.x + dir * (sx + ph * 1.2), fy = o.y - (o.step >= 0 && ph > 0.3 ? 1 : 0);
      if (near && o.kick > 0) { fx = o.x - dir * (1 + 2.5 * o.kick); fy = o.y - o.kick; }
      if (o.pitch) { fy = Wy(sx, ry + legL); fx = Wx(sx, ry + legL) + dir * ph; }
      stroke(L, hx0, hy0, fx, fy, 1, near ? C.leg[1] : C.leg[0]);
      P0(L, fx + dir, fy, near ? C.leg[1] : C.leg[0]);
    };
    legs(false);
    if (cock) {
      for (let k = 0; k < 3; k++) for (let j = 0; j <= 10; j++) {
        const u = j / 10, px = -rx * 0.5 - u * (4.2 + k * 0.9), py = -ry * 0.4 - Math.sin(u * Math.PI * 0.9) * (5.2 - k * 1.2) + u * u * (3 + k);
        const c = k === 0 && j > 2 && j < 7 ? C.tail[2] : C.tail[k === 2 ? 0 : 1];
        P0(L, Wx(px, py), Wy(px, py), c); P0(L, Wx(px, py + 1), Wy(px, py + 1), C.tail[0]);
      }
    } else {
      const p = [[-rx * 0.3, -ry * 0.6], [-rx - 1.4, -ry - 2], [-rx - 0.6, -ry - 0.8], [-rx * 0.9, ry * 0.3]].map(([u, v]) => [Wx(u, v), Wy(u, v)]);
      poly(L, p, C.tail ? C.tail[1] : C.body[1]);
      P0(L, p[1][0] + dir * 0.6, p[1][1] + 0.6, C.tail ? C.tail[2] : C.body[2]);
    }
    rell(L, bx0, by0, rx, ry, -a * dir, bodyShade);
    rell(L, Wx(-0.6, 0.1), Wy(-0.6, 0.1), rx * 0.62, ry * 0.52, (-0.18 - a) * dir, (x, y, u, v) => (o.holo ? (Math.abs(v) > 0.58 || Math.abs(u) > 0.68 ? C.wing[2] : C.wing[0]) : v < -0.45 ? C.wing[2] : v > 0.55 || (u * dir < -0.7) ? C.wing[0] : C.wing[1]));
    const pk = o.peck || 0, cr = o.crow || 0;
    const hxu = Wx(rx * 0.82 - cr * 0.6, -ry - 1.4 - cr * 0.8), hyu = Wy(rx * 0.82 - cr * 0.6, -ry - 1.4 - cr * 0.8);
    const hxp = o.x + dir * (rx + 1.2), hyp = o.y - 1.6;
    const hX = lerp(hxu, hxp, pk), hY = lerp(hyu, hyp, pk), hr = cock ? 1.9 : 1.7;
    const nkx = Wx(rx * 0.55, -ry * 0.45), nky = Wy(rx * 0.55, -ry * 0.45);
    for (let j = 0; j <= 4; j++) { const u = j / 4; K.ell(L, lerp(nkx, hX, u), lerp(nky, hY, u), 1.7, 1.7, u > 0.4 ? C.neck[1] : C.neck[0]); }
    K.ell(L, hX, hY, hr, hr, (x, y, nx, ny) => (ny < -0.2 && nx * LV > -0.4 ? C.neck[2] : C.neck[1]));
    const cx0 = Math.round(hX - 0.5), cy0 = Math.round(hY - hr - 0.2);
    if (cock) { for (let k = -1; k <= 1; k++) put(L, cx0 + k, cy0, C.comb[1]); put(L, cx0 - 1, cy0 - 1, C.comb[1]); put(L, cx0 + 1, cy0 - 1, C.comb[1]); put(L, cx0 + dir, cy0, C.comb[2]); }
    else { put(L, cx0, cy0, C.comb[1]); put(L, cx0 + dir, cy0, C.comb[1]); }
    const bkx = Math.round(hX + dir * (hr + 0.3) - 0.5), bky = Math.round(hY - 0.5);
    put(L, bkx, bky, C.beak); if (cock) put(L, bkx + dir, bky + (cr > 0.5 ? -1 : 0), C.beak);
    if (cr > 0.5) put(L, bkx + dir, bky + 1, C.beak);
    put(L, bkx, bky + 1 + (cr > 0.5 ? 1 : 0), C.comb[0]); if (cock) put(L, bkx - dir, bky + 2, C.comb[0]);
    put(L, Math.round(hX + dir * 0.6 - 0.5), Math.round(hY - 0.7), C.eye);
    if (o.visor) put(L, Math.round(hX + dir * 1.4 - 0.5), Math.round(hY - 0.7), C.comb[2]);
    legs(true);
  }

  function chick(L, x, y, dir, hop, colBody, colLit, colBeak, colEye) {
    const cx = Math.round(x), cy = Math.round(y - 1 - hop);
    put(L, cx, cy, colBody); put(L, cx - dir, cy, colBody); put(L, cx, cy - 1, colLit); put(L, cx + dir, cy - 1, colLit);
    put(L, cx + dir * 2, cy - 1, colBeak); put(L, cx + dir, cy - 1, colEye);
    put(L, cx, Math.round(y), colBeak);
  }

  const HEN_COATS = {
    Russet: { body: '#4e2214 #7e3a1c #ac5a28 #d48a48', wing: '#5a2816 #7a3a1e #b8743a', tail: '#2a1a1a #3e2220 #6a3a26', neck: '#8a4420 #b4642c #d89048' },
    White: { body: '#8e8c9e #c4c2c6 #e8e4da #fffaee', wing: '#9a98a6 #cccac8 #f2eee4', tail: '#9a98a6 #cfccc8 #f4f0e6', neck: '#c4c2c6 #e8e4da #fffaee' },
    Black: { body: '#16161e #24242e #383a4a #5a6478', wing: '#121218 #22242c #3c5450', tail: '#101016 #1c1e26 #2e5046', neck: '#1c1c24 #2a2c38 #4a5062' },
    Buff: { body: '#6e4a1e #a6742e #d2a048 #eec67a', wing: '#7e5624 #a8762e #dcb062', tail: '#5e3e1a #8a5e26 #c08c40', neck: '#a6742e #d2a048 #eec67a' },
    Speckled: { body: '#3c3c4a #646474 #a2a0a6 #e2dfd8', wing: '#3e3e4c #5e5e6e #b4b2b4', tail: '#2e2e3a #48485a #8a8a96', neck: '#7e7e8c #b8b6ba #e6e2da', speck: 1 },
    Golden: { body: '#7c4e14 #b87a22 #e4aa3c #fce088', wing: '#8a5818 #c48628 #f0c05a', tail: '#5e3810 #945e1e #d49a38', neck: '#b87a22 #e6b042 #fff0a8' },
  };
  const COCK = { body: '#1e1416 #3a1e1a #6a2e1e #a4482a', wing: '#4a1e14 #8a3a1c #c6702e', tail: '#0e1416 #1a2a2a #3a7464', neck: '#a4501e #d8862e #f4b450' };
  const PAINT = {
    Red: '#3e1a1c #6a2626 #94362e #b8503c #d87a58',
    Green: '#1a2e26 #284836 #3a6648 #56865a #7ea676',
    Blue: '#20283e #303f62 #46608a #6684a8 #94aec8',
    Cream: '#625a52 #8e8474 #bcae94 #dccdae #f2e6c8',
    Timber: '#33221a #563824 #7c5434 #a07448 #c29a68',
  };
  const ROOFS = { Felt: '#1a1c24 #2a2e3a #3e4454 #5a6274', Tin: '#3a4048 #5e6670 #8c96a0 #bcc6cc', Shingle: '#2a1c1a #44302a #64483a #8a6a52', Thatch: '#6a4e26 #98743a #c69e56 #e8c67e' };

  add({
    name: 'Hen House', countTraits: ["Coop","Season","Flock","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap yard to toss grain, tap coop to pop a fresh egg and make the cockerel crow, or drag to lead the hens with a grain trail.',
    recipe: 'A chunky wooden hen house (Gable, Barn, A-Frame, or Cottage) across four seasons with busy hens, a strutting cockerel, nest-box eggs, and yard props. Tap the yard to scatter grain, tap the coop to pop a fresh egg and wake the cockerel, or drag to lay a feed trail. 1/400 Legendary editions transform the scene into Quantum Hatchery, Moonlit Lantern, or Vector Roost. In homage to the Henhouse collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Hen House', ['Quantum Hatchery', 'Moonlit Lantern', 'Vector Roost']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always rolled from R, untouched by leg)
      const coopK = wpickH(R, g, 'Gable', [['Gable', 32], ['Barn', 26], ['A-Frame', 22], ['Cottage', 20]]);
      const seasonK = wpickH(R, g, 'Summer', [['Summer', 28], ['Autumn', 28], ['Spring', 24], ['Frost', 20]]);
      const flockK = wpickH(R, g, 'Mixed', [['Mixed', 30], ['Russet', 22], ['Speckled', 20], ['White', 16], ['Golden', 12]]);
      const yardK = wpickH(R, g, 'Sunflowers', [['Sunflowers', 28], ['Hay Bale', 24], ['Apple Bough', 26], ['Baby Chicks', 22]]);
      const paintK = wpickH(R, g, 'Red', [['Red', 24], ['Green', 22], ['Blue', 20], ['Cream', 18], ['Timber', 16]]);
      const roofK = coopK === 'Cottage' ? 'Thatch' : wpickH(R, g, 'Felt', [['Felt', 36], ['Tin', 32], ['Shingle', 32]]);
      const seed = R.int(1, 9999);

      // Legendary setup from leg.R
      let coreK = '', bayK = '', arrayK = '', moonK = '', lanternK = '', vecK = '', gridK = '', sweepK = '', legCoop = coopK, legRight = false;
      let rf = { tier: 0, label: 'None', R: null };
      let skyVisK = 'Clear', propVisK = 'Plain';
      if (leg) {
        const LR = leg.R;
        legCoop = wpick(LR, [['Gable', 45], ['Barn', 30], ['Cottage', 25]]);
        legRight = LR.bool();
        if (leg.id === 0) {
          coreK = wpick(LR, [['Ion Cyan', 40], ['Singularity Violet', 35], ['Fusion Gold', 25]]);
          bayK = wpick(LR, [['Cleanroom White', 40], ['Obsidian Vault', 35], ['Titanium Slate', 25]]);
          arrayK = wpick(LR, [['Mag-Rings', 35], ['Tesla Pylons', 35], ['Orbital Viewport', 30]]);
          T(g, 'Core', coreK); T(g, 'Bay', bayK); T(g, 'Array', arrayK);
        } else if (leg.id === 1) {
          moonK = wpick(LR, [['Harvest', 35], ['Crescent', 35], ['Aurora', 30]]);
          lanternK = wpick(LR, [['Amber', 40], ['Rose', 30], ['Jade', 30]]);
          T(g, 'Moon', moonK); T(g, 'Lantern', lanternK); T(g, 'Coop', legCoop);
        } else {
          vecK = wpick(LR, [['Cyan & Gold', 40], ['Solar Amber & Ice', 35], ['Pulse Magenta & Cyan', 25]]);
          gridK = wpick(LR, [['Perspective Deck', 40], ['Hex Matrix', 30], ['Radar Polar', 30]]);
          sweepK = wpick(LR, [['Horizontal Scan', 35], ['Vertical Telemetry', 35], ['Target Lock', 30]]);
          T(g, 'Vector', vecK); T(g, 'Grid', gridK); T(g, 'Sweep', sweepK);
        }
      } else {
        rf = rareOf(g, 'Hen House', 'Golden Egg', 'Barn Cat');
        const E = extraOf(g, 'Hen House');
        skyVisK = g.home ? 'Clear' : wpick(E, [['Clear', 24], ['Swallows', 22], ['Weathervane', 20], ['Rainbow', 18], ['Kite', 16]]);
        propVisK = g.home ? 'Plain' : wpick(E, [['Plain', 24], ['Milk Churn', 22], ['Red Bucket', 20], ['Feed Sack', 18], ['Watering Can', 16]]);
        T(g, 'Rare Find', rf.label);
        T(g, 'Coop', coopK); T(g, 'Season', seasonK); T(g, 'Flock', flockK); T(g, 'Yard', yardK);
        T(g, 'Sky', skyVisK); T(g, 'Prop', propVisK);
      }

      const activeCoop = leg ? legCoop : coopK;
      const rightSide = leg ? legRight : (activeCoop === 'A-Frame');
      const lightK = seasonK === 'Autumn' ? 'Golden' : seasonK === 'Spring' ? 'Morning' : seasonK === 'Frost' ? 'Frost' : 'Sunny';
      const L = light(lightK);
      const sun = rightSide ? 1 : -1;

      // ---- Palettes (Standard vs 3 Legendaries)
      let ink, grass, earth, wall, roof, trim, wood, straw, coatOf, cockC, eggCol, grainCol, sparkleCol, lanternGlow, moonCol, coreGlow, bayBg, vecPri, vecAcc, vecBg;
      const legSeed = leg ? leg.R.int(1, 9999) : seed;

      if (!leg) {
        ink = hx('#1c1620');
        grass = under(ramp(seasonK === 'Autumn' ? GRASS_AUTUMN : seasonK === 'Frost' ? GRASS_FROST : GRASS), L);
        earth = under(ramp(seasonK === 'Frost' ? '#6c727c #8c949e #aeb6be #cdd4da #e6eaee #f4f6f8' : EARTH), L);
        wall = under(ramp(PAINT[paintK]), L);
        roof = under(ramp(ROOFS[roofK]), L);
        trim = under(ramp('#6e685e #a69e8c #d8d0bc #f6f0e0'), L);
        wood = under(ramp('#2e2018 #4a3424 #6c5034 #8e6e48 #b0905e'), L);
        straw = under(ramp('#7a5822 #a8802e #d2aa48 #f0d080'), L);
        const coat = k => { const c = HEN_COATS[k]; return { body: ramp(c.body), wing: ramp(c.wing), tail: ramp(c.tail), neck: ramp(c.neck), speck: c.speck, comb: ramp('#6e1418 #c42a26 #ec5a40'), beak: hx('#e6b440'), leg: ramp('#b07a2a #e0a838'), eye: hx('#1a1214') }; };
        const order = flockK === 'Mixed' ? R.shuffle(['Russet', 'White', 'Buff', 'Speckled', 'Black']) : [];
        coatOf = i => coat(flockK === 'Mixed' ? (g.home ? ['Russet', 'White', 'Buff', 'Speckled'][i % 4] : order[i % 5]) : flockK);
        cockC = flockK === 'Golden' ? Object.assign(coat('Golden'), { tail: ramp('#3e2412 #7a481a #d49a38') }) : Object.assign(coat('Russet'), { body: ramp(COCK.body), wing: ramp(COCK.wing), tail: ramp(COCK.tail), neck: ramp(COCK.neck) });
        eggCol = flockK === 'Golden' ? ramp('#9a641c #daa038 #fce088') : R.pick([ramp('#c8b8a0 #f0e6d4 #fffaf0'), ramp('#9a6a44 #c89466 #e8bc8c')]);
        grainCol = [straw[2], straw[3]];
        sparkleCol = WHITE;
      } else if (leg.id === 0) {
        // Quantum Hatchery: Futuristic Quantum Containment Lab (sleek clean-room tech + floating mag-rings + glowing plasma core)
        const isObs = bayK === 'Obsidian Vault', isTit = bayK === 'Titanium Slate';
        coreGlow = coreK === 'Singularity Violet' ? ramp('#261052 #6624ba #b45cff #e8b8ff #fbf2ff')
          : coreK === 'Fusion Gold' ? ramp('#4c1c08 #b04a10 #f89e24 #ffe478 #fffce8')
          : ramp('#082848 #126eb4 #38ccfa #b8f6ff #f2feff');
        ink = hx(isObs ? '#070b18' : '#10182b');
        bayBg = isObs ? ramp('#0a1022 #111a34 #19264a #233564')
          : isTit ? ramp('#162034 #22304a #324464 #465d84')
          : ramp('#18243a #283a58 #3e5478 #5c769e');
        wall = isObs ? ramp('#1c263e #304060 #4e648c #849ec4 #c6dcf2')
          : isTit ? ramp('#36445c #5a6d8a #8aa0bc #bdd0e4 #ebf4fc')
          : ramp('#627490 #96a8c0 #cad8e6 #e8f0f8 #f8fcff');
        roof = isObs ? ramp('#12182a #202c46 #34466a #5872a0')
          : ramp('#24324a #3c4e6e #60789c #9ab4d2');
        trim = [coreGlow[0], coreGlow[1], coreGlow[2], coreGlow[3]];
        wood = ramp('#1e283e #344460 #546a8c #849ec0 #b8cfe6');
        earth = isObs ? ramp('#0e1426 #151e34 #1e2a46 #2a3a5c #384e78 #4c6898')
          : isTit ? ramp('#222e42 #30405a #425676 #5a7294 #7c96b8 #a8c0dc')
          : ramp('#6e809a #8ea0b8 #b4c4d6 #d2dee8 #e6eef4 #f4f8fc');
        grass = earth;
        straw = [coreGlow[0], coreGlow[1], coreGlow[2], coreGlow[3]];
        const qCoat = alt => ({
          body: alt ? ramp('#1c2842 #364a70 #6a84ae #b4cce6') : ramp('#6e809a #a4b6cc #dce6f2 #f8fcff'),
          wing: alt ? ramp('#121a2e #243658 #4c6c9c') : ramp('#384a68 #647c9e #a8c0dc'),
          tail: [coreGlow[0], coreGlow[1], coreGlow[2]],
          neck: alt ? ramp('#304468 #6884b0 #c4dcf4') : ramp('#9eb2c8 #dce6f2 #f8fcff'),
          comb: [coreGlow[1], coreGlow[2], coreGlow[3]],
          beak: coreGlow[3],
          leg: ramp('#364662 #7892b4'),
          eye: coreGlow[4],
        });
        coatOf = i => qCoat(i % 2 === 1);
        cockC = { body: ramp('#182238 #2e4064 #5874a2 #a8c6e8'), wing: [coreGlow[0], coreGlow[1], coreGlow[2]], tail: [coreGlow[1], coreGlow[2], coreGlow[3]], neck: ramp('#8ea4c0 #d0e0f0 #f8fcff'), comb: [coreGlow[1], coreGlow[2], coreGlow[4]], beak: coreGlow[3], leg: ramp('#4a6082 #96b2d4'), eye: coreGlow[4] };
        eggCol = [coreGlow[1], coreGlow[2], coreGlow[4]];
        grainCol = [coreGlow[2], coreGlow[4]];
        sparkleCol = coreGlow[4];
      } else if (leg.id === 1) {
        // Moonlit Lantern: deep indigo night + warm glowing lantern pools
        ink = hx('#0b0f26');
        lanternGlow = lanternK === 'Rose' ? ramp('#4c1a2a #9e3844 #e86c5a #ffc2a0') : lanternK === 'Jade' ? ramp('#103844 #226c76 #4cb8b4 #b8f4ea') : ramp('#4c2810 #9c581c #ea9e38 #ffe89a');
        moonCol = moonK === 'Harvest' ? ramp('#8a4e26 #d48842 #fcc46e #fff0c0') : ramp('#6478a8 #a4b8dc #dce8fa #f8fbff');
        grass = ramp('#0c142e #142044 #20305e #32487c #4e689c');
        earth = ramp('#101630 #182242 #243258 #344470 #485c8c #6278a8');
        wall = ramp('#161834 #26264c #3c3868 #584c82 #7e689c');
        roof = ramp('#0e142c #1c2648 #30406e #5c74a4');
        trim = ramp('#36446e #586c9a #8aa0ca #c4d6f0');
        wood = ramp('#121428 #20223e #343456 #4e4a72 #706892');
        straw = lanternGlow;
        const mCoat = idx => ({
          body: idx === 1 ? ramp('#3a4874 #6274a4 #9eb0d8 #e4ecfa') : ramp('#222444 #423c62 #78607e #d8a878'),
          wing: ramp('#181c38 #303458 #646a92'),
          tail: ramp('#121630 #242a4e #4a5884'),
          neck: idx === 1 ? ramp('#586c9c #92a6d2 #dce6f8') : ramp('#483c5e #8a6a72 #eab87c'),
          comb: ramp('#5e1830 #b83444 #f47266'), beak: lanternGlow[2], leg: ramp('#6e4c36 #c88e4e'), eye: lanternGlow[3],
        });
        coatOf = i => mCoat(i % 2);
        cockC = { body: ramp('#1c1834 #3c2648 #783e54 #d87e5a'), wing: ramp('#241a3a #542e48 #b86c48'), tail: ramp('#101834 #1e385e #4c86a8'), neck: ramp('#683a38 #b86c44 #f6bc6a'), comb: ramp('#6c1a2e #d43c44 #ff8268'), beak: lanternGlow[3], leg: ramp('#865632 #d89a50'), eye: lanternGlow[3] };
        eggCol = [lanternGlow[1], lanternGlow[2], lanternGlow[3]];
        grainCol = [lanternGlow[2], lanternGlow[3]];
        sparkleCol = lanternGlow[3];
      } else {
        // Vector Roost: Tron-like Holo-Vector HUD (pitch-dark indigo void + luminous electric wireframe + live scan sweep)
        vecBg = vecK === 'Solar Amber & Ice' ? ramp('#070918 #0c1026 #141a3a #1f2854')
          : vecK === 'Pulse Magenta & Cyan' ? ramp('#0a061a #140c2e #221448 #341e66')
          : ramp('#05091a #08102c #0e1a44 #162862');
        vecPri = vecK === 'Solar Amber & Ice' ? ramp('#5c280a #c46818 #ffba38 #fff2a8')
          : vecK === 'Pulse Magenta & Cyan' ? ramp('#541040 #bc2488 #ff58c8 #ffd4f4')
          : ramp('#0a3856 #1684bc #34dcff #ccf8ff');
        vecAcc = vecK === 'Solar Amber & Ice' ? ramp('#105482 #28b8ee #b8f6ff')
          : vecK === 'Pulse Magenta & Cyan' ? ramp('#106a96 #3ce6ff #d4fcff')
          : ramp('#7a440a #e8a420 #ffe874');
        ink = vecPri[2]; // razor-sharp glowing neon wireframe outline!
        wall = [vecBg[0], vecBg[1], vecPri[0], vecPri[1], vecPri[2]];
        roof = [vecBg[0], vecPri[0], vecPri[1], vecPri[2]];
        trim = [vecPri[0], vecPri[1], vecPri[2], vecPri[3]];
        wood = [vecBg[1], vecPri[0], vecPri[1], vecPri[2], vecPri[3]];
        earth = [vecBg[0], vecBg[1], vecBg[2], vecPri[0], vecPri[1], vecPri[2]];
        grass = earth;
        straw = [vecAcc[0], vecAcc[1], vecAcc[2], WHITE];
        const vCoat = alt => ({
          body: alt ? [vecBg[0], vecBg[2], vecAcc[0], vecAcc[1]] : [vecBg[0], vecBg[2], vecPri[0], vecPri[1]],
          wing: alt ? [vecBg[1], vecAcc[0], vecAcc[1]] : [vecBg[1], vecPri[0], vecPri[2]],
          tail: alt ? [vecAcc[0], vecAcc[1], vecAcc[2]] : [vecPri[0], vecPri[1], vecPri[2]],
          neck: [vecBg[1], vecPri[0], vecPri[2]],
          comb: [vecAcc[0], vecAcc[1], vecAcc[2]],
          beak: vecAcc[2],
          leg: [vecPri[1], vecPri[2]],
          eye: vecAcc[2],
        });
        coatOf = i => vCoat(i % 2 === 1);
        cockC = { body: [vecBg[0], vecBg[2], vecPri[0], vecPri[2]], wing: [vecBg[1], vecAcc[0], vecAcc[2]], tail: [vecAcc[0], vecAcc[1], vecAcc[2]], neck: [vecBg[1], vecPri[1], vecPri[3]], comb: [vecAcc[0], vecAcc[1], vecAcc[2]], beak: vecAcc[2], leg: [vecAcc[1], vecAcc[2]], eye: WHITE };
        eggCol = [vecAcc[0], vecAcc[1], vecAcc[2]];
        grainCol = [vecAcc[1], vecAcc[2]];
        sparkleCol = vecPri[3];
      }

      // ---- Geometry (left or right placement)
      const H0 = rightSide ? 24 : 8, HW = 16, H1 = H0 + HW;
      const WT = g.home ? 12 : (leg ? leg.R.int(11, 13) : R.int(11, 13)), WB = WT + 12, GY = WB + 5;
      const hor = 22, yard0 = 27;
      const apex = activeCoop === 'A-Frame' ? WT - 9 : activeCoop === 'Barn' ? WT - 7 : WT - Math.round(HW / 2 * 0.62);

      // ---- Precompute static background
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const skyOnly = new Uint32Array(n * n), land = new Uint8Array(n * n);
      const stars = [];

      if (!leg) {
        K.bands(g0, 0, hor, L.sky);
        const sunX = rightSide ? n * 0.82 : n * 0.18, sunY = n * 0.12;
        K.glow(g0, sunX, sunY, 12, mix(L.key, WHITE, 0.4), 4, 0.35);
        skyOnly.set(bg);
        const far = L.far.map(c => mix(c, L.haze, 0.4));
        for (let x = 0; x < n; x++) {
          const hy = Math.round(hor - 2 - 1.6 * Math.sin(x * 0.09 + seed) - Math.sin(x * 0.23 + seed * 0.7));
          for (let y = hy; y < yard0; y++) bg[y * n + x] = y === hy ? far[1] : y < hor + 1 ? far[0] : y === hor + 1 ? mix(grass[3], L.haze, 0.3) : mix(grass[2], L.haze, 0.2);
        }
        const treeCol = seasonK === 'Autumn' ? ramp('#6e2c18 #a84820 #d87828 #f0a83c') : seasonK === 'Spring' ? ramp('#7c4662 #bc7290 #e6a4b8 #fce0e8') : seasonK === 'Frost' ? ramp('#5a6e82 #8aa0b4 #c2d4e2 #eef4f8') : null;
        for (let k = 0; k < 5; k++) {
          const tx = (k + 0.5) / 5 * n + R.range(-4, 4), ty = hor - R.range(3, 6), r = R.range(2.6, 4);
          K.ell(g0, tx, ty, r, r * 0.9, (x, y, nx, ny) => {
            if (treeCol) return mix(nx * sun + ny > 0.3 ? treeCol[0] : nx * sun < -0.25 && ny < 0.2 ? treeCol[3] : treeCol[1 + ((x + y) & 1)], L.haze, 0.28);
            return mix(nx * sun + ny > 0.2 ? L.far[0] : nx * sun < -0.3 && ny < 0.2 ? grass[3] : L.far[1], L.haze, 0.38);
          });
          rect(g0, Math.round(tx), Math.round(ty + r * 0.6), 1, 3, mix(wood[1], L.haze, 0.4));
        }
        for (let y = yard0; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = y - yard0, edge = Math.min(x, n - 1 - x);
          const g1 = dd < 2 + 2 * hash(x >> 1, 3, seed) || (edge < 3 - dd * 0.12 && hash(x, y >> 1, seed) < 0.7);
          let c;
          if (g1) {
            c = grass[dd === 0 ? 4 : hash(x, y, seed) < 0.3 ? 2 : 3];
            if (seasonK === 'Spring' && hash(x, y, seed + 17) < 0.07) c = hx('#f4d448');
          } else {
            const h = hash((x + (y >> 1) * 3) >> 2, y >> 1, seed + 1), hh = hash(x, y, seed + 2);
            c = earth[h < 0.3 ? 3 : 4];
            if (hh < 0.025) c = earth[5]; else if (hh < 0.04) c = earth[2];
            if (hh > 0.99) c = straw[2];
          }
          bg[y * n + x] = c;
        }
        // fence across back
        for (let x = 0; x < n; x++) {
          bg[(yard0 - 4) * n + x] = seasonK === 'Frost' ? earth[5] : wood[3];
          bg[(yard0 - 3) * n + x] = wood[1];
          bg[(yard0 - 1) * n + x] = wood[2];
        }
        for (let x = 2; x < n; x += 8) for (let y = yard0 - 6; y < yard0 + 1; y++) {
          bg[y * n + x] = wood[2]; bg[y * n + x + 1] = wood[1];
          bg[(yard0 - 6) * n + x] = seasonK === 'Frost' ? earth[5] : wood[4];
        }
        // Yard props on the open side opposite the coop
        const px0 = rightSide ? 6 : 38;
        if (yardK === 'Sunflowers') {
          for (const sx of [px0 - 2, px0 + 3, px0 + 7]) {
            const sy = yard0 - 9 - (sx & 1) * 2;
            for (let y = sy + 2; y <= yard0; y++) put(g0, sx, y, grass[2]);
            put(g0, sx - 1, sy + 5, grass[3]); put(g0, sx + 1, sy + 6, grass[3]);
            K.ell(g0, sx, sy, 2.2, 2.2, hx('#f4c638'));
            put(g0, sx, sy, hx('#4a2816'));
          }
        } else if (yardK === 'Hay Bale') {
          const bx = rightSide ? 2 : 39, by = yard0 - 5;
          for (let y = by; y < by + 6; y++) for (let x = bx; x < bx + 9; x++) {
            put(g0, x, y, y === by ? straw[3] : (x + y) % 3 === 0 ? straw[1] : straw[2]);
          }
          for (let y = by; y < by + 6; y++) { put(g0, bx + 2, y, wood[1]); put(g0, bx + 6, y, wood[1]); }
          put(g0, bx - 1, by + 5, straw[0]);
        } else if (yardK === 'Apple Bough') {
          const bx = rightSide ? 0 : n - 1, sd = rightSide ? 1 : -1;
          for (let k = 0; k < 14; k++) put(g0, bx + sd * k, 3 + Math.floor(k * 0.25), wood[1]);
          for (let k = 2; k < 13; k += 3) K.ell(g0, bx + sd * k, 3 + k * 0.25, 3.6, 2.8, (x, y, nx, ny) => ny < -0.2 ? grass[4] : grass[2]);
          for (const [ax, ay] of [[4, 5], [9, 6], [12, 4]]) put(g0, bx + sd * ax, ay, hx('#d83228'));
        }
      } else if (leg.id === 0) {
        // Quantum Hatchery background: sleek futuristic containment clean-room bay + floating plasma aura
        K.bands(g0, 0, yard0, bayBg);
        if (arrayK === 'Orbital Viewport') {
          // Wide reinforced space viewport looking out at deep cosmos & glowing exoplanet limb
          for (let y = 2; y < hor - 1; y++) for (let x = 2; x < n - 2; x++) {
            const c = y < 8 ? hx('#060a1c') : y < 14 ? hx('#0b1330') : hx('#122048');
            bg[y * n + x] = c;
          }
          // Glowing curved planetary horizon limb
          for (let x = 2; x < n - 2; x++) {
            const py = Math.round(hor - 2 + Math.pow((x - n * 0.5) / 17, 2) * 3.5);
            if (py < hor - 1) {
              put(g0, x, py, coreGlow[2]);
              if (py - 1 >= 2) mixPut(g0, x, py - 1, coreGlow[1], 0.55);
              for (let y = py + 1; y < hor - 1; y++) bg[y * n + x] = mix(hx('#0d1634'), coreGlow[0], 0.55);
            }
          }
          for (let k = 0; k < 20; k++) stars.push([leg.R.int(3, n - 4), leg.R.int(3, hor - 4), leg.R.range(0, TAU)]);
          // Viewport steel bezel frame
          for (let x = 2; x < n - 2; x++) { put(g0, x, 2, wall[2]); put(g0, x, hor - 1, wall[3]); }
          for (let y = 2; y < hor; y++) { put(g0, 2, y, wall[2]); put(g0, n - 3, y, wall[2]); }
        } else {
          // Cleanroom lab bulkhead panels with precision seam lines & glowing recessed light strips
          for (let x = 8; x < n - 4; x += 10) for (let y = 1; y < yard0; y++) {
            bg[y * n + x] = bayBg[0];
            if (x + 1 < n) bg[y * n + x + 1] = bayBg[3];
          }
          for (let x = 2; x < n - 2; x++) { put(g0, x, 4, bayBg[3]); put(g0, x, hor - 2, bayBg[0]); put(g0, x, hor - 1, coreGlow[1]); }
          if (arrayK === 'Tesla Pylons') {
            // Twin cleanroom containment pylons flanking the open chamber
            const pxA = rightSide ? 6 : 42, pxB = rightSide ? 15 : 33;
            for (const px of [pxA, pxB]) {
              for (let y = 6; y < yard0; y++) {
                put(g0, px - 1, y, wall[1]); put(g0, px, y, wall[3]); put(g0, px + 1, y, wall[2]);
              }
              for (let r = 0; r < 3; r++) { put(g0, px - 1, 7 + r * 3, coreGlow[2]); put(g0, px, 7 + r * 3, coreGlow[3]); put(g0, px + 1, 7 + r * 3, coreGlow[2]); }
              K.ell(g0, px, 5, 1.8, 1.5, coreGlow[3]);
              put(g0, px, 5, coreGlow[4]);
            }
          }
        }
        skyOnly.set(bg);
        // Clean-room mag-deck floor with glowing energy conduit strips
        for (let x = 0; x < n; x++) { bg[(yard0 - 1) * n + x] = wall[3]; bg[yard0 * n + x] = coreGlow[2]; }
        for (let y = yard0 + 1; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = y - yard0;
          const seamH = (dd === 6 || dd === 13 || dd === 19);
          const seamV = ((x + 4) % 12 === 0);
          bg[y * n + x] = seamH ? earth[0] : seamV ? earth[1] : earth[cl(2 + (dd >> 3), 2, 4)];
          if (dd === 7 && (x % 4 < 2)) bg[y * n + x] = mix(bg[y * n + x], coreGlow[2], 0.45);
        }
        // Subtle glowing deck energy conduits leading from the containment pod
        const cxDeck = rightSide ? 32 : 16;
        for (let y = yard0 + 1; y < n; y++) {
          mixPut(g0, cxDeck - 5, y, coreGlow[2], 0.35);
          mixPut(g0, cxDeck + 5, y, coreGlow[2], 0.35);
        }
      } else if (leg.id === 1) {
        // Moonlit Lantern background: starry midnight sky + moon/aurora + dark moonlit hills & lantern light pool
        K.bands(g0, 0, hor + 2, ramp('#070b22 #0e163a #182454 #26366e'));
        for (let k = 0; k < 24; k++) stars.push([leg.R.int(1, n - 2), leg.R.int(1, hor - 3), leg.R.range(0, TAU)]);
        const mx = rightSide ? 11 : 39, my = 8;
        if (moonK === 'Harvest') {
          K.glow(g0, mx, my, 12, moonCol[1], 4, 0.35);
          K.ell(g0, mx, my, 4.4, 4.4, (x, y, nx, ny) => moonCol[ny < -0.2 ? 3 : nx * nx + ny * ny < 0.6 && hash(x, y, 3) < 0.25 ? 1 : 2]);
        } else if (moonK === 'Crescent') {
          K.glow(g0, mx, my, 10, moonCol[2], 3, 0.28);
          K.ell(g0, mx, my, 3.6, 3.6, (x, y) => { const dx = x - (mx + 1.8), dy = y - (my - 0.6); return dx * dx + dy * dy < 9.5 ? 0 : moonCol[3]; });
        }
        skyOnly.set(bg);
        for (let x = 0; x < n; x++) {
          const hy = Math.round(hor - 2 - 1.8 * Math.sin(x * 0.09 + legSeed));
          for (let y = hy; y < yard0; y++) bg[y * n + x] = y === hy ? grass[3] : y < hor + 1 ? grass[0] : grass[1];
        }
        for (let y = yard0; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = y - yard0;
          bg[y * n + x] = dd < 2 ? grass[dd === 0 ? 2 : 1] : earth[hash(x >> 2, y >> 1, legSeed) < 0.35 ? 1 : 2];
        }
        // fence silhouettes
        for (let x = 0; x < n; x++) { bg[(yard0 - 4) * n + x] = wood[2]; bg[(yard0 - 3) * n + x] = wood[0]; bg[(yard0 - 1) * n + x] = wood[1]; }
        for (let x = 2; x < n; x += 9) for (let y = yard0 - 6; y < yard0 + 1; y++) { bg[y * n + x] = wood[1]; bg[y * n + x + 1] = wood[0]; }
      } else {
        // Vector Roost background: pitch-dark obsidian-indigo void + Tron perspective/hex/radar grid + HUD brackets!
        K.bands(g0, 0, yard0, vecBg);
        // Subtle glowing digital sky altitude grid ticks
        for (let y = 5; y < yard0 - 2; y += 6) for (let x = 2; x < n - 2; x += 4) mixPut(g0, x, y, vecPri[0], 0.55);
        skyOnly.set(bg);
        // Glowing neon horizon line
        for (let x = 0; x < n; x++) {
          bg[(yard0 - 1) * n + x] = vecPri[1];
          bg[yard0 * n + x] = vecPri[2];
        }
        // Tron floor geometry based on gridK
        for (let y = yard0 + 1; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = vecBg[0];
        if (gridK === 'Perspective Deck') {
          // Horizontal depth rows with increasing perspective spacing
          for (const dy of [2, 5, 9, 14, 20]) if (yard0 + dy < n) for (let x = 0; x < n; x++) bg[(yard0 + dy) * n + x] = dy >= 14 ? vecPri[1] : vecPri[0];
          // Converging perspective rays from vanishing point above horizon
          const vx = n * 0.5, vy = yard0 - 7;
          for (let k = -4; k <= 4; k++) {
            const bx = vx + k * 9.5;
            X.line(g0, Math.round(vx + k * 2.2), yard0, Math.round(bx), n - 1, (px, py) => {
              if (px >= 0 && px < n && py > yard0 && py < n) bg[py * n + px] = py > yard0 + 12 ? vecPri[1] : vecPri[0];
            });
          }
        } else if (gridK === 'Hex Matrix') {
          for (let y = yard0 + 1; y < n; y++) for (let x = 0; x < n; x++) {
            const dy = y - yard0;
            const d1 = (x + dy) % 7 === 0, d2 = (x - dy + 70) % 7 === 0;
            if (d1 || d2) bg[y * n + x] = (d1 && d2) ? vecPri[2] : vecPri[0];
          }
        } else {
          // Radar Polar rings + cardinal crosshairs
          const rcx = n * 0.5, rcy = yard0 + 11;
          for (const rr of [6, 12, 18, 24]) drawRing(g0, rcx, rcy, rr, rr * 0.45, rr === 12 ? vecPri[1] : vecPri[0], 48, false);
          for (let x = 3; x < n - 3; x += 2) put(g0, x, rcy, vecPri[0]);
          for (let y = yard0 + 1; y < n - 1; y += 2) put(g0, Math.round(rcx), y, vecPri[0]);
        }
        // Crisp HUD corner targeting brackets & micro-ruler ticks
        for (let k = 0; k < 5; k++) {
          put(g0, 1 + k, 1, vecAcc[1]); put(g0, 1, 1 + k, vecAcc[1]);
          put(g0, n - 2 - k, 1, vecAcc[1]); put(g0, n - 2, 1 + k, vecAcc[1]);
          put(g0, 1 + k, n - 2, vecAcc[1]); put(g0, 1, n - 2 - k, vecAcc[1]);
          put(g0, n - 2 - k, n - 2, vecAcc[1]); put(g0, n - 2, n - 2 - k, vecAcc[1]);
        }
        for (let x = 9; x < n - 9; x += 4) put(g0, x, 1, (x & 4) ? vecPri[1] : vecPri[0]);
      }

      // house shadow on ground (glowing energy pool in Quantum Hatchery & Vector Roost!)
      for (let y = GY - 3; y <= GY + 1; y++) for (let x = H0 - 4; x <= H1 + 5; x++) {
        const nx = (x + 0.5 - (H0 + H1) / 2) / (HW / 2 + 5), ny = (y + 0.5 - GY + 1) / 2.6;
        if (nx * nx + ny * ny < 1 && x >= 0 && x < n && y >= 0 && y < n) {
          if (leg && leg.id === 0) bg[y * n + x] = mix(bg[y * n + x], coreGlow[2], 0.35 * (1 - nx * nx - ny * ny));
          else if (leg && leg.id === 2) bg[y * n + x] = mix(bg[y * n + x], vecPri[1], 0.38 * (1 - nx * nx - ny * ny));
          else bg[y * n + x] = mix(bg[y * n + x], ink, 0.38);
        }
      }

      // ---- Build the coop into layer Lh (supporting Gable, Barn, A-Frame, Cottage + Quantum Lab & Holo-Vector!)
      const Lh = K.layer(n), hd = Lh.d, front = new Uint8Array(n * n);
      const cxH = (H0 + H1) / 2;
      const sideDir = rightSide ? -1 : 1; // side wall goes behind toward center-ish or back
      // legs
      const legXs = activeCoop === 'A-Frame' ? [H0 + 1, H1 - 2] : [H0 + 1, H1 - 2, rightSide ? H0 - 4 : H1 + 3];
      for (const lx of legXs) for (let y = WB; y <= GY; y++) {
        if (lx >= 0 && lx + 1 < n) {
          hd[y * n + lx] = (leg && leg.id === 0 && y === GY) ? coreGlow[3] : wood[1];
          hd[y * n + lx + 1] = (leg && leg.id === 0 && y === GY) ? coreGlow[2] : wood[2];
        }
      }
      // 3D depth side wall (except A-frame which is sloped)
      const SD = 4;
      if (activeCoop !== 'A-Frame') {
        for (let k = 0; k < SD; k++) {
          const x = rightSide ? H0 - 1 - k : H1 + k;
          if (x < 0 || x >= n) continue;
          const lift = Math.round((k + 1) * 0.5);
          for (let y = WT - lift; y <= WB - lift; y++) if (y >= 0 && y < n) {
            if (leg && leg.id === 2) hd[y * n + x] = (k === SD - 1 || y === WT - lift || y === WB - lift) ? vecPri[2] : vecBg[1];
            else hd[y * n + x] = k % 3 === 2 ? wall[0] : wall[1];
          }
        }
      }
      // front wall shape depending on Coop trait!
      for (let y = apex; y <= WB; y++) for (let x = H0; x < H1; x++) {
        const dx = Math.abs(x + 0.5 - cxH);
        let yRoof;
        if (activeCoop === 'A-Frame') yRoof = apex + dx * 2.1;
        else if (activeCoop === 'Barn') yRoof = dx < HW * 0.26 ? apex + dx * 0.45 : apex + HW * 0.26 * 0.45 + (dx - HW * 0.26) * 1.45;
        else if (activeCoop === 'Cottage') yRoof = apex + (dx * dx) / (HW * 0.65);
        else yRoof = apex + dx * 0.62;
        if (y < yRoof) continue;
        if (leg && leg.id === 2) {
          // Holo-Vector HUD wireframe shell with internal diagonal truss ribs
          const edge = (x === H0 || x === H1 - 1 || y === WB || y === WT);
          const truss = ((x - H0) === (y - WT) || (H1 - 1 - x) === (y - WT)) && y >= WT;
          hd[y * n + x] = edge ? vecPri[2] : truss ? vecPri[0] : ((y & 1) ? vecBg[1] : vecBg[0]);
        } else if (leg && leg.id === 0) {
          // Sleek clean-room aerospace panels (horizontal titanium seams, bright specular side edge!)
          let k = (y === WT + 4 || y === WB - 1) ? 1 : (y < WT + 2 ? 4 : 3);
          if (x === H0 + 1 || x === H1 - 2) k = 4;
          if (x === H0 || x === H1 - 1) k = 2;
          hd[y * n + x] = wall[k];
        } else {
          let k = (x - H0) % 3 === 2 ? 2 : 3;
          if (y < WT + 2 && y >= WT && activeCoop !== 'A-Frame') k = Math.max(1, k - 1);
          if ((x === H0 && sun < 0) || (x === H1 - 1 && sun > 0)) k = 4;
          if (y === WB) k = 1;
          hd[y * n + x] = wall[k];
        }
        front[y * n + x] = 1;
      }
      // roof slope & barge boards
      const roofColTop = (!leg && seasonK === 'Frost') ? earth[5] : roof[3];
      const roofColMid = (!leg && seasonK === 'Frost') ? earth[4] : roof[2];
      for (let x = H0 - 2; x <= H1 + 1; x++) {
        const dx = Math.abs(x + 0.5 - cxH);
        let y;
        if (activeCoop === 'A-Frame') y = Math.round(apex + dx * 2.1);
        else if (activeCoop === 'Barn') y = Math.round(dx < HW * 0.26 ? apex + dx * 0.45 : apex + HW * 0.26 * 0.45 + (dx - HW * 0.26) * 1.45);
        else if (activeCoop === 'Cottage') y = Math.round(apex + (dx * dx) / (HW * 0.65));
        else y = Math.round(apex + dx * 0.62);
        if (y > WB + 1) continue;
        const litSide = (x < cxH) !== rightSide;
        if (leg && leg.id === 2) {
          put(Lh, x, y, vecPri[2]);
          if (y - 1 >= apex) put(Lh, x, y - 1, litSide ? vecPri[1] : vecPri[0]);
        } else {
          put(Lh, x, y, litSide ? trim[3] : trim[2]);
          put(Lh, x, y + 1, litSide ? trim[2] : trim[1]);
          for (let j = 1; j <= 2; j++) put(Lh, x, y - j, j === 2 ? roofColTop : roofColMid);
        }
      }
      // roof back depth
      if (activeCoop !== 'A-Frame') {
        for (let k = 1; k <= SD; k++) {
          const x = rightSide ? H0 - 1 - k : H1 + k;
          for (let j = 0; j < 4; j++) put(Lh, x, WT - Math.round(k * 0.5) - 2 + j, (leg && leg.id === 2) ? (j === 0 ? vecPri[2] : vecBg[1]) : (j === 0 ? roofColTop : roof[1]));
        }
      }
      // sill & gable vent (or cottage chimney / quantum plasma emitter spire / vector HUD antenna!)
      for (let x = H0 - 1; x <= H1; x++) { put(Lh, x, WB, wood[2]); put(Lh, x, WB + 1, wood[1]); }
      if (leg && leg.id === 0) {
        // Quantum Plasma Core Dome & Emitter Spire on roof apex!
        K.ell(Lh, cxH, apex + 3, 2.4, 2.0, (px, py, nx, ny) => nx * nx + ny * ny < 0.35 ? coreGlow[4] : coreGlow[2]);
        for (let y = apex - 6; y <= apex - 1; y++) put(Lh, Math.round(cxH), y, y === apex - 6 ? coreGlow[4] : wall[3]);
      } else if (leg && leg.id === 2) {
        // Holo-Vector telemetry node & spire
        rect(Lh, Math.round(cxH) - 2, apex + 3, 4, 2, vecAcc[1]);
        put(Lh, Math.round(cxH), apex + 3, vecAcc[2]);
        for (let y = apex - 5; y <= apex - 1; y++) put(Lh, Math.round(cxH), y, y === apex - 5 ? vecAcc[2] : vecPri[2]);
      } else {
        rect(Lh, Math.round(cxH) - 2, apex + 4, 4, 1, wall[0]);
        if (activeCoop === 'Cottage') {
          rect(Lh, Math.round(cxH) + 3, apex - 2, 3, 5, trim[1]);
          put(Lh, Math.round(cxH) + 3, apex - 2, trim[3]);
        }
      }
      // pop door (on the inner/open-yard side of the house!)
      const DX = rightSide ? H0 + 2 : H1 - 6, DY = WB - 6, DW = 4;
      for (let y = DY; y < WB; y++) for (let x = DX; x < DX + DW; x++) {
        if (leg && leg.id === 0) hd[y * n + x] = (x === DX + 1 || x === DX + 2) && y > DY && y < WB - 1 ? coreGlow[4] : coreGlow[2];
        else if (leg && leg.id === 1) hd[y * n + x] = lanternGlow[y < DY + 2 ? 2 : 3];
        else if (leg && leg.id === 2) hd[y * n + x] = (y === DY || y === WB - 1 || x === DX || x === DX + DW - 1) ? vecAcc[2] : ((y & 1) ? vecAcc[0] : vecBg[0]);
        else hd[y * n + x] = y === DY ? mix(L.amb, ink, 0.6) : mix(ink, L.amb, 0.2);
        front[y * n + x] = 0;
      }
      for (let x = DX - 1; x <= DX + DW; x++) { put(Lh, x, DY - 1, trim[2]); put(Lh, x, DY - 3, wood[3]); put(Lh, x, DY - 2, wood[2]); }
      for (let y = DY; y < WB; y++) { put(Lh, DX - 1, y, trim[2]); put(Lh, DX + DW, y, trim[1]); }
      // nest box on the outer side of the house
      const NX0 = rightSide ? H1 : H0 - 7, NX1 = rightSide ? H1 + 7 : H0, NY0 = WT + 4, NY1 = WB - 1;
      for (let y = NY0; y <= NY1; y++) for (let x = NX0; x <= NX1; x++) if (x >= 0 && x < n) {
        hd[y * n + x] = (leg && leg.id === 2) ? ((x === NX0 || x === NX1 || y === NY1) ? vecPri[2] : vecBg[1]) : (x - NX0) % 3 === 1 ? wall[2] : wall[3];
      }
      for (let x = NX0 - 1; x <= NX1 + 1; x++) {
        const slope = rightSide ? (NX1 + 1 - x) : (x - NX0 + 1);
        const y = NY0 - 1 - Math.round(slope * 0.35);
        for (let j = 0; j < 2; j++) put(Lh, x, y + j, (leg && leg.id === 2) ? vecPri[2 - j] : (j ? roof[1] : roofColTop));
        for (let yy = y + 2; yy < NY0; yy++) put(Lh, x, yy, (leg && leg.id === 2) ? vecBg[1] : wall[1]);
      }
      for (let x = NX0; x <= NX1; x++) put(Lh, x, NY1 + 1, wood[1]);
      const WX = rightSide ? NX0 + 1 : NX0 + 1, WY = NY0 + 2, WWd = 6, WHt = 5;
      for (let y = WY; y < WY + WHt; y++) for (let x = WX; x < WX + WWd; x++) {
        if (x >= 0 && x < n) {
          if (leg && leg.id === 0) hd[y * n + x] = y < WY + 2 ? coreGlow[0] : coreGlow[1];
          else if (leg && leg.id === 1) hd[y * n + x] = lanternGlow[y < WY + 2 ? 2 : 1];
          else if (leg && leg.id === 2) hd[y * n + x] = ((x + y) & 1) ? vecBg[1] : vecBg[0];
          else hd[y * n + x] = y < WY + 2 ? mix(ink, L.amb, 0.25) : straw[(x + y) % 3 === 0 ? 0 : 1];
        }
      }
      for (let x = WX - 1; x <= WX + WWd; x++) { put(Lh, x, WY - 1, (leg && leg.id === 2) ? vecAcc[1] : trim[2]); put(Lh, x, WY + WHt, (leg && leg.id === 2) ? vecAcc[2] : trim[3]); }
      for (let y = WY; y < WY + WHt; y++) { put(Lh, WX - 1, y, (leg && leg.id === 2) ? vecAcc[2] : trim[3]); put(Lh, WX + WWd, y, (leg && leg.id === 2) ? vecAcc[1] : trim[2]); }
      K.commit(g0, Lh, ink);

      // ramp descending from pop door toward the open yard
      const RX0 = DX + 1.5, RY0 = WB, RX1 = rightSide ? DX - 7 : DX + 8, RY1 = GY + 1;
      const rampAt = u => [lerp(RX0, RX1, u), lerp(RY0, RY1, u)];
      const Lr = K.layer(n);
      for (let j = 0; j <= 40; j++) {
        const [x, y] = rampAt(j / 40);
        for (let w = -1; w <= 2; w++) put(Lr, Math.round(x + w), Math.round(y), (leg && leg.id === 2) ? (w === -1 || w === 2 ? vecPri[1] : vecBg[0]) : (w === -1 ? wood[2] : wood[3]));
        put(Lr, Math.round(x - 1), Math.round(y) + 1, (leg && leg.id === 2) ? vecPri[0] : wood[1]);
      }
      for (let j = 1; j < 7; j++) {
        const [x, y] = rampAt(j / 7);
        for (let w = -1; w <= 1; w++) put(Lr, Math.round(x + w), Math.round(y) - 1, (leg && leg.id === 0) ? coreGlow[3] : (leg && leg.id === 2) ? vecAcc[1] : wood[4]);
        put(Lr, Math.round(x) + 2, Math.round(y) - 1, wood[1]);
      }
      K.commit(g0, Lr, (leg && leg.id === 2) ? vecPri[1] : ink);

      // Quantum Hatchery plasma light pool baked onto cleanroom floor!
      if (leg && leg.id === 0) {
        for (let y = yard0; y < n; y++) for (let x = 0; x < n; x++) {
          const d1 = Math.hypot((x - (DX + 2)) * 0.75, (y - (GY + 2)) * 1.4);
          const g1 = cl(1 - d1 / 14, 0, 1);
          if (g1 > 0.1) bg[y * n + x] = mix(bg[y * n + x], g1 > 0.55 ? coreGlow[3] : coreGlow[2], g1 * 0.45);
        }
      }

      // Moonlit Lantern hanging post & warm ground light pool baked softly into yard!
      const lanternX = rightSide ? 11 : 39, lanternY = yard0 - 10;
      if (leg && leg.id === 1) {
        for (let y = lanternY - 2; y <= yard0 + 3; y++) put(g0, lanternX + (rightSide ? -3 : 3), y, wood[3]);
        for (let x = Math.min(lanternX, lanternX + (rightSide ? -3 : 3)); x <= Math.max(lanternX, lanternX + (rightSide ? -3 : 3)); x++) put(g0, x, lanternY - 2, wood[4]);
        // Warm glow pools on the night dirt beneath the coop door & hanging lantern
        for (let y = yard0; y < n; y++) for (let x = 0; x < n; x++) {
          const d1 = Math.hypot((x - (DX + 2)) * 0.7, (y - (GY + 2)) * 1.4);
          const d2 = Math.hypot((x - lanternX) * 0.7, (y - (yard0 + 6)) * 1.3);
          const g1 = cl(1 - d1 / 14, 0, 1), g2 = cl(1 - d2 / 15, 0, 1);
          const gl = Math.max(g1, g2);
          if (gl > 0.08) bg[y * n + x] = mix(bg[y * n + x], gl > 0.55 ? lanternGlow[2] : lanternGlow[1], gl * 0.55);
        }
      }

      for (let i = 0; i < n * n; i++) land[i] = bg[i] !== skyOnly[i] || i >= yard0 * n ? 1 : 0;
      const rampAngle = Math.atan2(RY1 - RY0, Math.abs(RX1 - RX0));

      // ---- Birds layout (well separated!)
      const LV = sun * -0.55;
      const swap = g.home ? false : (leg ? leg.R.bool() : R.bool());
      const foot = [RX1, RY1];
      const patches = rightSide
        ? [{ cx: swap ? 10 : 40, cy: 48, wx: 1.8 }, { cx: 7, cy: GY + 1, wx: 0.8 }]
        : [{ cx: swap ? 39 : 9, cy: 48, wx: 1.8 }, { cx: 43, cy: GY + 1, wx: 0.8 }];
      const hens = [];
      for (let i = 0; i < 2; i++) {
        const p = patches[i];
        hens.push({ id: i, C: coatOf(i), cx: p.cx, cy: p.cy, wx: p.wx, D: R.range(3.2, 5.2), off: R.range(0, 20) });
      }
      const cock = { C: cockC, cx: rightSide ? (swap ? 35 : 14) : (swap ? 14 : 36), y: 49, per: R.range(10, 14), off: R.range(0, 15) };
      const climber = { C: coatOf(2), per: R.range(15, 19), off: R.range(0, 8) };
      if (g.home) climber.off = climber.per * 0.65 - 3;
      const egg = { per: R.range(9, 12), off: R.range(0, 9), col: eggCol };

      const Ppt = (h, k) => [h.cx + (hash(k, h.id, seed) - 0.5) * 2 * h.wx, h.cy + (hash(k, h.id + 9, seed) - 0.5)];
      const sched = (h, t) => {
        const tt = t + h.off, k = Math.floor(tt / h.D), u = tt / h.D - k, a = Ppt(h, k - 1), b = Ppt(h, k), w = ease(u / 0.35);
        const dx = b[0] - a[0], act = hash(k, h.id, seed + 5);
        return { x: lerp(a[0], b[0], w), y: lerp(a[1], b[1], w), dir: Math.abs(dx) < 0.3 ? (hash(k, 3, h.id) < 0.5 ? -1 : 1) : Math.sign(dx), walking: u < 0.35 && Math.abs(dx) > 0.3, act, u };
      };

      const taps = [];
      const dragGrains = [];
      let coopRattleT = -99, eggPopCount = 0, tapSeq = 0;
      const rush = (h, t, dragTarget) => {
        if (dragTarget) {
          const tx = cl(dragTarget.x, Math.max(4, h.cx - 8), Math.min(n - 5, h.cx + 8));
          const dx = tx - h.cx;
          return { x: lerp(h.cx, tx, 0.7), y: h.cy, dir: Math.sign(dragTarget.x - h.cx) || 1, walking: Math.abs(dx) > 1.5, fast: 1, act: 0.1 };
        }
        let tp = null; for (const q of taps) if (t >= q.t && t < q.t + 6.5 && !q.coop) tp = q;
        if (!tp) return null;
        const s0 = sched(h, tp.t), tx = cl(tp.x, Math.max(4, h.cx - 7), Math.min(n - 5, h.cx + 7)), e = t - tp.t, u = ease(e / 0.65);
        const dir = Math.sign(tp.x - tx) || (tp.x > h.cx ? 1 : -1);
        if (e < 5.5) return { x: lerp(s0.x, tx, u), y: s0.y, dir, walking: e < 0.65, fast: 1, act: 0.1 };
        const s1 = sched(h, t), v = ease(e - 5.5);
        return { x: lerp(tx, s1.x, v), y: s1.y, dir: v < 0.5 ? dir : s1.dir, walking: v < 1, act: 0.5 };
      };

      const LB = K.layer(n), cloudsW = 2 * n, cf = cloudStrip(R, n, cloudsW, 4, hor - 8, g.home ? 3 : R.int(2, 4), -sun);
      const birdBox = (o) => { bird(LB, o); commitBox(g, LB, ink, o.x - 12, o.y - 14, o.x + 12, o.y + 2); };
      const shadowUnder = (x, y, w) => {
        for (let q = -w; q <= w; q++) {
          const xx = Math.round(x + q), yy = Math.round(y) + 1;
          if (xx >= 0 && xx < n && yy < n && Math.abs(q) < w) {
            if (leg && leg.id === 2) d[yy * n + xx] = mix(d[yy * n + xx], vecPri[1], 0.45);
            else if (leg && leg.id === 0) d[yy * n + xx] = mix(d[yy * n + xx], coreGlow[1], 0.35);
            else d[yy * n + xx] = mix(d[yy * n + xx], ink, 0.35);
          }
        }
      };

      return (t) => {
        // Handle taps & continuous drag
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = cl(tp.x * n, 3, n - 4), ty = cl(tp.y * n, 3, n - 3);
          const hitCoop = tx >= Math.min(H0, NX0) - 2 && tx <= Math.max(H1, NX1) + 2 && ty >= apex - 2 && ty <= WB + 2;
          if (hitCoop) { coopRattleT = t; eggPopCount++; }
          taps.push({ t, x: tx, y: cl(ty, 33, 48), coop: hitCoop, seq: tapSeq });
          if (taps.length > 5) taps.shift();
        }
        let dragTarget = null;
        if (g.input.down && g.input.inside) {
          const dx = cl(g.input.x * n, 4, n - 5), dy = cl(g.input.y * n, 32, 48);
          dragTarget = { x: dx, y: dy };
          dragGrains.push({ t, x: dx + (hash(Math.round(t * 20), 1, 7) - 0.5) * 4, y: dy + (hash(Math.round(t * 20), 2, 7) - 0.5) * 2 });
          if (dragGrains.length > 26) dragGrains.shift();
        }

        // Background + sky animation
        if (!leg) {
          const off = t * 0.5;
          for (let y = 0; y < yard0; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x, v = y < hor ? cf[y * cloudsW + (((x + off) | 0) % cloudsW)] : 0;
            d[i] = v && !land[i] ? L.cloud[v - 1] : bg[i];
          }
          for (let i = 0; i < n * n; i++) if (land[i]) d[i] = bg[i];
        } else if (leg.id === 0) {
          // Quantum Hatchery: levitating magnetic containment rings, plasma core pulse & lab array FX!
          d.set(bg);
          const surge = t - coopRattleT >= 0 && t - coopRattleT < 2.2;
          if (arrayK === 'Orbital Viewport') {
            for (const [sx, sy, ph] of stars) if (!land[sy * n + sx]) d[sy * n + sx] = Math.sin(t * 2.8 + ph) > 0.3 ? coreGlow[4] : coreGlow[2];
            const satX = Math.round(3 + ((t * 3.5) % (n - 6))), satY = 5;
            if (!land[satY * n + satX]) { put(g, satX, satY, WHITE); put(g, satX - 1, satY, coreGlow[2]); }
          }
          // Floating magnetic energy rings orbiting the containment spire
          const rcx = cxH, rcy = apex - 2;
          const bob = Math.sin(t * 2.4) * 1.1;
          const spin = t * (surge ? 5.5 : 2.1);
          drawRing(g, rcx, rcy + bob, 9.5, 2.8, coreGlow[2], 32, false);
          drawRing(g, rcx, rcy - 3 - bob * 0.6, 6.2, 1.8, coreGlow[3], 24, true);
          for (let k = 0; k < 2; k++) {
            const a = spin + k * Math.PI;
            const nx = rcx + Math.cos(a) * 9.5, ny = rcy + bob + Math.sin(a) * 2.8;
            P0(g, nx, ny, coreGlow[4]); P0(g, nx + 1, ny, coreGlow[3]);
          }
          if (arrayK === 'Mag-Rings') {
            // Second large floating containment ring hovering in the open chamber opposite the coop!
            const mcx = rightSide ? 11 : 39, mcy = 13 + Math.sin(t * 1.8) * 1.4;
            K.glow(g, mcx, mcy, 6, coreGlow[1], 3, 0.35);
            drawRing(g, mcx, mcy, 7.5, 2.6, coreGlow[2], 28, false);
            drawRing(g, mcx, mcy, 3.5, 3.5, coreGlow[3], 20, true);
            P0(g, mcx, mcy, coreGlow[4]);
            P0(g, mcx + Math.cos(spin * 1.3) * 7.5, mcy + Math.sin(spin * 1.3) * 2.6, WHITE);
          } else if (arrayK === 'Tesla Pylons') {
            const pxA = rightSide ? 6 : 42, pxB = rightSide ? 15 : 33;
            const tgtX = Math.round(cxH), tgtY = apex - 6;
            if (surge || Math.sin(t * 5.2) > 0.15) {
              const srcX = Math.sin(t * 7) > 0 ? pxA : pxB;
              for (let s = 0; s <= 12; s++) {
                const u = s / 12;
                const ax = lerp(srcX, tgtX, u), ay = lerp(5, tgtY, u) + Math.sin(u * 12 + t * 24) * 1.4;
                P0(g, ax, ay, (s & 1) ? coreGlow[4] : coreGlow[2]);
              }
            }
          }
          // Pulsing plasma core flare on roof spire & door
          const pulse = Math.sin(t * (surge ? 16 : 4.5)) > 0;
          P0(g, cxH, apex - 6, pulse ? WHITE : coreGlow[3]);
          if (surge) {
            for (let y = 0; y < apex - 6; y++) put(g, Math.round(cxH), y, (y & 1) ? coreGlow[4] : coreGlow[2]);
          }
        } else if (leg.id === 1) {
          d.set(bg);
          // twinkling stars & aurora ribbons
          for (const [sx, sy, ph] of stars) if (!land[sy * n + sx]) d[sy * n + sx] = Math.sin(t * 2.5 + ph) > 0.35 ? moonCol[3] : moonCol[1];
          if (moonK === 'Aurora') {
            const aCol1 = hx('#3ca8a8'), aCol2 = hx('#8654b8');
            for (let x = 1; x < n - 1; x++) {
              const ry = Math.round(5 + Math.sin(x * 0.16 + t * 0.9) * 2.2);
              for (let q = 0; q < 4; q++) {
                const yy = ry + q;
                if (yy >= 0 && yy < hor - 2 && !land[yy * n + x]) d[yy * n + x] = mix(d[yy * n + x], q < 2 ? aCol1 : aCol2, 0.38 - q * 0.08);
              }
            }
          }
          // swaying hanging lantern
          const sway = Math.round(Math.sin(t * 1.8 + (t - coopRattleT < 2 ? Math.sin((t - coopRattleT) * 14) * 2 : 0)));
          const lx = lanternX + sway, ly = lanternY;
          put(g, lx, ly - 1, wood[3]);
          put(g, lx, ly, lanternGlow[3]); put(g, lx - 1, ly, lanternGlow[2]); put(g, lx + 1, ly, lanternGlow[2]);
          put(g, lx, ly + 1, lanternGlow[2]);
          mixPut(g, lx - 2, ly, lanternGlow[1], 0.45); mixPut(g, lx + 2, ly, lanternGlow[1], 0.45);
          mixPut(g, lx, ly + 2, lanternGlow[1], 0.45);
        } else {
          // Vector Roost: Tron Holo-Vector HUD live scan sweep, pulsing telemetry & vector targeting!
          d.set(bg);
          const scanBoost = t - coopRattleT >= 0 && t - coopRattleT < 2.2;
          // Pulsing horizon & spire telemetry beacon
          const beacon = Math.sin(t * 6) > 0;
          P0(g, cxH, apex - 5, beacon ? WHITE : vecAcc[2]);
          if (beacon) { put(g, Math.round(cxH) - 1, apex - 5, vecAcc[1]); put(g, Math.round(cxH) + 1, apex - 5, vecAcc[1]); }
          // Upper open-sky holographic vector telemetry readouts
          const hudX = rightSide ? 4 : 33;
          for (let b = 0; b < 4; b++) {
            const bw = 3 + Math.round((Math.sin(t * 3.2 + b * 1.7) * 0.5 + 0.5) * 7);
            for (let q = 0; q < bw; q++) put(g, hudX + q, 4 + b * 2, q === bw - 1 ? vecAcc[2] : vecPri[1]);
          }
          // Live HUD scan sweep (Horizontal Scan / Vertical Telemetry / Target Lock)
          if (sweepK === 'Horizontal Scan') {
            const sy = Math.floor((t * (scanBoost ? 28 : 13)) % n);
            for (let x = 2; x < n - 2; x++) {
              mixPut(g, x, sy, vecAcc[2], 0.6);
              if (sy > 2) mixPut(g, x, sy - 1, vecPri[2], 0.32);
              if (sy > 3) mixPut(g, x, sy - 2, vecPri[1], 0.16);
            }
          } else if (sweepK === 'Vertical Telemetry') {
            const sx = Math.floor((t * (scanBoost ? 30 : 14)) % n);
            for (let y = 2; y < n - 2; y++) {
              mixPut(g, sx, y, vecAcc[2], 0.55);
              if (sx > 2) mixPut(g, sx - 1, y, vecPri[2], 0.28);
            }
          } else {
            // Target Lock pulsing HUD ring & reticle on coop core
            const r = 7 + Math.sin(t * 4) * 1.2;
            drawRing(g, cxH, WT + 4, r, r * 0.75, vecAcc[1], 24, true);
          }
          if (scanBoost) {
            drawRing(g, cxH, WT + 4, 10, 8, vecAcc[2], 28, false);
          }
        }

        // Coop rattle subtle feather puff when tapped
        if (t - coopRattleT >= 0 && t - coopRattleT < 1.2) {
          const e = t - coopRattleT;
          for (let k = 0; k < 5; k++) {
            const fx = Math.round(cxH + (hash(k, 1, eggPopCount) - 0.5) * 14 + Math.sin(e * 8 + k) * 2);
            const fy = Math.round(WT - 2 - e * 6 + k);
            put(g, fx, fy, sparkleCol);
          }
        }

        // Nest box window: sitting hen or eggs (tapping coop forces immediate sparkling egg!)
        {
          const tt = t + egg.off, k = Math.floor(tt / egg.per), u = tt / egg.per - k;
          const forceEgg = t - coopRattleT >= 0 && t - coopRattleT < 4.5;
          const ne = 1 + ((k + eggPopCount) % 3);
          if (u < 0.55 && !forceEgg) {
            const C = coatOf(0);
            for (let x = WX; x < WX + WWd; x++) for (let y = WY + 2; y < WY + WHt; y++) if (x >= 0 && x < n) d[y * n + x] = C.body[y === WY + 2 ? 2 : 1];
            const bob = Math.sin(t * 2) > 0.7 ? 1 : 0;
            put(g, WX + WWd - 2, WY + 1 - bob, C.neck[1]); put(g, WX + WWd - 1, WY + 1 - bob, C.neck[2]);
            put(g, WX + WWd - 2, WY + 2 - bob, C.neck[1]); put(g, WX + WWd - 1, WY + 2 - bob, C.neck[1]);
            put(g, WX + WWd - 2, WY - bob, C.comb[1]); put(g, WX + WWd - 1, WY + 1 - bob, C.eye);
            for (let x = WX; x < WX + 3; x++) put(g, x, WY + 1, C.tail ? C.tail[1] : C.body[1]);
          } else {
            for (let e = 0; e < ne; e++) {
              const ex = WX + 1 + e * 2 - (ne === 3 ? 1 : 0) + (ne === 1 ? 1 : 0), ey = WY + 2;
              put(g, ex, ey, egg.col[2]); put(g, ex + 1, ey, egg.col[1]); put(g, ex, ey + 1, egg.col[1]); put(g, ex + 1, ey + 1, egg.col[0]);
            }
            if (u < 0.72 || forceEgg) {
              const gx = WX + WWd - 1, gy = WY;
              put(g, gx, gy, sparkleCol); put(g, gx - 1, gy, egg.col[2]); put(g, gx + 1, gy, egg.col[2]); put(g, gx, gy - 1, egg.col[2]);
            }
          }
        }

        // Grain on the ground (from taps + drag trail)
        for (const q of taps) {
          const e = t - q.t; if (e < 0 || e > 7) continue;
          if (e < 0.7) drawRing(g, q.x, q.y, 2 + e * 8, 1 + e * 3, sparkleCol, 18, true);
          for (let k = 0; k < 14; k++) {
            if (e > 1.8 + k * 0.3) continue;
            const a = hash(k, 1, q.seq) * TAU, r = 1 + hash(k, 2, q.seq) * 5.5 * ease(e / 0.25);
            const x = Math.round(q.x + Math.cos(a) * r), y = Math.round(q.y + Math.sin(a) * r * 0.45 - Math.max(0, 0.28 - e) * 14);
            put(g, x, y, k % 3 ? grainCol[1] : grainCol[0]);
          }
        }
        for (const dg of dragGrains) {
          if (t - dg.t > 2.5) continue;
          P0(g, dg.x, dg.y, grainCol[1]);
        }
        if (dragTarget) {
          const glowC = leg && leg.id === 1 ? lanternGlow[3] : sparkleCol;
          P0(g, dragTarget.x, dragTarget.y - 1, glowC);
          drawRing(g, dragTarget.x, dragTarget.y, 3.2, 1.8, grainCol[1], 12, true);
        }

        // Birds in the yard
        const list = [];
        for (const h of hens) {
          const s = rush(h, t, dragTarget) || sched(h, t);
          const o = { id: h.id, C: h.C, x: s.x, y: s.y, dir: s.dir, LV, step: s.walking ? (t * (s.fast ? 10 : 5) + h.id) % 1 : -1, peck: 0, kick: 0, rim: leg && leg.id === 1, visor: leg && leg.id === 0, holo: leg && leg.id === 2 };
          if (!s.walking) {
            if (s.act < 0.55) { const p = (t * (s.fast || s.act < 0.15 ? 3.2 : 1.6) + h.id * 0.37) % 1; o.peck = p < 0.35 ? 1 : p < 0.5 ? 0.5 : 0; }
            else if (s.act < 0.85) { const p = (t * 2.2 + h.id * 0.3) % 1; o.kick = p < 0.25 ? 1 : 0; o.dust = p < 0.4; }
          }
          list.push(o);
        }
        {
          const tt = t + cock.off, u = (tt % cock.per) / cock.per;
          const x = cock.cx + (u < 0.28 ? lerp(-3, 3, ease(u / 0.28)) : u < 0.5 ? 3 : u < 0.78 ? lerp(3, -3, ease((u - 0.5) / 0.28)) : -3);
          const walking = u < 0.28 || (u >= 0.5 && u < 0.78);
          const tapCrow = t - coopRattleT >= 0 && t - coopRattleT < 1.8;
          const cr = tapCrow || (u > 0.33 && u < 0.45) ? 1 : 0;
          const pk = !cr && u >= 0.82 ? (((tt * 1.4) % 1) < 0.35 ? 1 : 0) : 0;
          list.push({ C: cock.C, cock: 1, x, y: cock.y, dir: u < 0.5 ? 1 : -1, LV, step: walking && !tapCrow ? (tt * 2.4) % 1 : -1, crow: cr, peck: pk, kick: 0, rim: leg && leg.id === 1, visor: leg && leg.id === 0, holo: leg && leg.id === 2 });
        }
        list.sort((a, b) => a.y - b.y);

        // Climber on the ramp
        {
          const u = ((t + climber.off) % climber.per) / climber.per;
          const upDir = rightSide ? 1 : -1;
          let o = null, clip = false;
          if (u < 0.22) { const p = (t * 1.5) % 1; o = { x: foot[0], y: foot[1], dir: upDir, step: -1, peck: p < 0.35 ? 1 : 0 }; }
          else if (u < 0.5) { const [x, y] = rampAt(1 - (u - 0.22) / 0.28); o = { x, y, dir: upDir, step: (t * 4) % 1, pitch: -rampAngle * 0.6 }; }
          else if (u < 0.56) { const w = (u - 0.5) / 0.06; o = { x: RX0 + upDir * w * 5, y: RY0, dir: upDir, step: (t * 4) % 1 }; clip = true; }
          else if (u < 0.74) o = null;
          else if (u < 0.8) { const w = (u - 0.74) / 0.06; o = { x: RX0 + upDir * (5 - w * 5), y: RY0, dir: -upDir, step: (t * 4) % 1 }; clip = true; }
          else if (u < 0.96) { const [x, y] = rampAt((u - 0.8) / 0.16); o = { x, y, dir: -upDir, step: (t * 4) % 1, pitch: rampAngle * 0.6 }; }
          else o = { x: foot[0], y: foot[1], dir: -upDir, step: -1 };
          if (o) {
            Object.assign(o, { C: climber.C, LV, peck: o.peck || 0, kick: 0, rim: leg && leg.id === 1, visor: leg && leg.id === 0, holo: leg && leg.id === 2 });
            if (!o.pitch) shadowUnder(o.x - o.dir * 0.5, o.y, 4);
            bird(LB, o);
            if (clip) for (let i = 0; i < n * n; i++) if (LB.d[i] && (front[i] || (rightSide ? (i % n) >= DX + DW : (i % n) < DX))) LB.d[i] = 0;
            commitBox(g, LB, ink, o.x - 12, o.y - 14, o.x + 12, o.y + 2);
          }
        }

        for (const o of list) {
          shadowUnder(o.x - o.dir * 0.5, o.y, o.cock ? 5 : 4);
          if (o.dust) for (let k = 0; k < 3; k++) put(g, Math.round(o.x - o.dir * (4 + k)), Math.round(o.y - (k === 1 ? 1 : 0)), (leg && leg.id === 2) ? vecAcc[1] : (leg && leg.id === 0) ? coreGlow[2] : earth[2]);
          birdBox(o);
          // Vector Roost live Target Lock bracket around the strutting cockerel!
          if (leg && leg.id === 2 && o.cock && sweepK === 'Target Lock') {
            const tx = Math.round(o.x), ty = Math.round(o.y - 5);
            put(g, tx - 6, ty - 5, vecAcc[2]); put(g, tx - 5, ty - 5, vecAcc[2]); put(g, tx - 6, ty - 4, vecAcc[2]);
            put(g, tx + 6, ty - 5, vecAcc[2]); put(g, tx + 5, ty - 5, vecAcc[2]); put(g, tx + 6, ty - 4, vecAcc[2]);
            put(g, tx - 6, ty + 4, vecAcc[2]); put(g, tx - 5, ty + 4, vecAcc[2]); put(g, tx - 6, ty + 3, vecAcc[2]);
            put(g, tx + 6, ty + 4, vecAcc[2]); put(g, tx + 5, ty + 4, vecAcc[2]); put(g, tx + 6, ty + 3, vecAcc[2]);
          }
          // Crow sound wave arcs!
          if (o.crow && Math.sin(t * 14) > -0.3) {
            const wx = Math.round(o.x + o.dir * 8), wy = Math.round(o.y - 10);
            put(g, wx, wy - 1, sparkleCol); put(g, wx + o.dir, wy, sparkleCol); put(g, wx, wy + 1, sparkleCol);
            if (Math.sin(t * 14) > 0.35) { put(g, wx + o.dir * 2, wy - 2, grainCol[1]); put(g, wx + o.dir * 3, wy, grainCol[1]); put(g, wx + o.dir * 2, wy + 2, grainCol[1]); }
          }
        }

        // Baby Chicks chase trait (standard)
        if (!leg && yardK === 'Baby Chicks') {
          const m = list[0];
          for (let k = 0; k < 2; k++) {
            const cx = cl(m.x + (k === 0 ? -7 : 7) + Math.sin(t * 3 + k * 2) * 2.2, 3, n - 4);
            const hop = Math.sin(t * 9 + k * 3) > 0.5 ? 1 : 0;
            chick(LB, cx, m.y - 1 + k, Math.cos(t * 3 + k * 2) >= 0 ? 1 : -1, hop, hx('#e8b834'), hx('#fce478'), hx('#d87828'), ink);
            commitBox(g, LB, ink, cx - 4, m.y - 6, cx + 4, m.y + 2);
          }
        }

        // Extra Sky & Prop + Rare Find overlays on standard Hen House
        if (!leg) {
          if (skyVisK === 'Swallows') {
            for (let k = 0; k < 2; k++) {
              const sx = Math.round(((t * (6 + k * 2) + k * 22) % (n + 8)) - 4), sy = Math.round(4 + k * 3 + Math.sin(t * 3.5 + k * 2) * 1.4), wf = Math.floor(t * 9 + k) & 1;
              put(g, sx, sy, hx('#1c2640')); put(g, sx - 1, sy - wf, hx('#2c3e68')); put(g, sx + 1, sy - wf, hx('#2c3e68')); put(g, sx - 2, sy + 1, hx('#1c2640'));
            }
          } else if (skyVisK === 'Weathervane') {
            const vx = rightSide ? 35 : 15, vy = 5;
            X.line(g, vx, vy, vx, vy + 4, hx('#2c2830'));
            X.line(g, vx - 3, vy + 1, vx + 3, vy + 1, hx('#dca42c'));
            put(g, vx, vy - 1, hx('#ffd854')); put(g, vx + 1, vy, hx('#e83c34'));
          } else if (skyVisK === 'Rainbow') {
            for (let x = 2; x < n - 2; x++) {
              const u = (x - n * 0.5) / 21;
              if (u * u < 1) {
                const ry = Math.round(14 - Math.sqrt(1 - u * u) * 11);
                if (ry >= 0 && ry < 15) d[ry * n + x] = mix(d[ry * n + x], 0xff6064ec, 0.38);
                if (ry + 1 >= 0 && ry + 1 < 15) d[(ry + 1) * n + x] = mix(d[(ry + 1) * n + x], 0xff54ccf4, 0.38);
                if (ry + 2 >= 0 && ry + 2 < 15) d[(ry + 2) * n + x] = mix(d[(ry + 2) * n + x], 0xffecb462, 0.38);
              }
            }
          } else if (skyVisK === 'Kite') {
            const kx = Math.round((rightSide ? 10 : 40) + Math.sin(t * 2.1) * 2.5), ky = Math.round(5 + Math.cos(t * 2.7) * 1.5);
            X.line(g, kx, ky + 2, kx + (rightSide ? -4 : 4), 17, mix(ink, WHITE, 0.4));
            put(g, kx, ky - 2, hx('#ec4848')); rect(g, kx - 1, ky - 1, 3, 2, hx('#f8d248')); put(g, kx, ky + 1, hx('#4894dc'));
          }
          const px0 = rightSide ? 6 : n - 8, py0 = n - 6;
          if (propVisK === 'Milk Churn') {
            rect(g, px0 - 2, py0 - 4, 5, 6, ink); rect(g, px0 - 1, py0 - 3, 3, 4, hx('#b6c2ce')); put(g, px0 - 1, py0 - 3, WHITE); rect(g, px0 - 1, py0 - 4, 3, 1, hx('#7e8c9c'));
          } else if (propVisK === 'Red Bucket') {
            rect(g, px0 - 2, py0 - 2, 5, 4, ink); rect(g, px0 - 1, py0 - 1, 3, 2, hx('#d63834')); put(g, px0, py0 - 1, hx('#ff7a6a')); X.line(g, px0 - 1, py0 - 2, px0 + 1, py0 - 3, hx('#c8ccd4'));
          } else if (propVisK === 'Feed Sack') {
            rect(g, px0 - 2, py0 - 3, 5, 5, ink); rect(g, px0 - 1, py0 - 2, 3, 3, hx('#d4b47c')); put(g, px0, py0 - 3, hx('#9c7442')); put(g, px0, py0 - 1, hx('#b83c34'));
          } else if (propVisK === 'Watering Can') {
            rect(g, px0 - 2, py0 - 2, 5, 4, ink); rect(g, px0 - 1, py0 - 1, 3, 2, hx('#3a8478')); X.line(g, px0 + 2, py0, px0 + 4, py0 - 2, hx('#5cb0a0'));
          }
          if (rf.tier === 1) {
            // Rare · Golden Egg gleaming inside a cozy straw nest in the foreground yard
            const ex = rightSide ? 11 : n - 12, ey = n - 5;
            rect(g, ex - 3, ey, 7, 2, 0xff409cc8); put(g, ex - 2, ey + 1, 0xff246e98); put(g, ex + 2, ey + 1, 0xff64c4e8);
            rect(g, ex - 2, ey - 4, 5, 5, ink);
            rect(g, ex - 1, ey - 4, 3, 4, 0xff24a0dc);
            rect(g, ex - 1, ey - 3, 2, 2, 0xff64e6ff);
            put(g, ex - 1, ey - 3, WHITE);
            if ((Math.floor(t * 5) % 4) === 0) { put(g, ex, ey - 5, WHITE); put(g, ex + 2, ey - 3, 0xffb4f4ff); }
          } else if (rf.tier === 2) {
            // Secret · Barn Cat peeking over the yard corner, blinking & flicking its tail
            const cx0 = rightSide ? 43 : 6, cy0 = n - 6;
            rect(g, cx0 - 3, cy0 - 3, 7, 6, ink);
            rect(g, cx0 - 2, cy0 - 2, 5, 4, hx('#dc7c34'));
            put(g, cx0 - 2, cy0 - 4, hx('#dc7c34')); put(g, cx0 + 2, cy0 - 4, hx('#dc7c34')); // ears
            put(g, cx0 - 1, cy0, hx('#f6efe2')); put(g, cx0, cy0, hx('#f6efe2')); put(g, cx0 + 1, cy0, hx('#f6efe2')); // muzzle/bib
            const blink = (t * 0.45 % 1) > 0.9;
            put(g, cx0 - 1, cy0 - 1, blink ? hx('#9c4c1c') : hx('#ffd648')); put(g, cx0 + 1, cy0 - 1, blink ? hx('#9c4c1c') : hx('#ffd648'));
            const tw = Math.sin(t * 4.5) > 0 ? 1 : 0;
            put(g, cx0 + (rightSide ? -4 : 4), cy0 + tw, hx('#f2a452')); put(g, cx0 + (rightSide ? -5 : 5), cy0 - 1 + tw, hx('#f6efe2'));
          }
        }

        // Live atmospheric particles: Autumn leaves / Spring petals / Frost snow / Quantum plasma motes / Moonlit fireflies
        if (!leg && (seasonK === 'Autumn' || seasonK === 'Spring' || seasonK === 'Frost')) {
          const pc = seasonK === 'Autumn' ? [hx('#d86428'), hx('#f0a838')] : seasonK === 'Spring' ? [hx('#f4b4c6'), hx('#fce4ec')] : [hx('#e8f2fa'), WHITE];
          const cnt = seasonK === 'Frost' ? 14 : 7;
          for (let k = 0; k < cnt; k++) {
            const px = (hash(k, 1, seed) * n + t * (seasonK === 'Frost' ? 2.5 : 4.5) + Math.sin(t * 2 + k) * 2) % n;
            const py = (hash(k, 2, seed) * n + t * (seasonK === 'Frost' ? 6 : 4)) % n;
            P0(g, px, py, pc[k & 1]);
          }
        } else if (leg && leg.id === 0) {
          // Rising plasma ionization particles in the containment chamber
          for (let k = 0; k < 8; k++) {
            const px = (hash(k, 1, legSeed) * n + Math.sin(t * 1.4 + k) * 2 + n) % n;
            const py = n - 2 - ((hash(k, 2, legSeed) * n + t * 5) % (n - 4));
            P0(g, px, py, (k & 1) ? coreGlow[4] : coreGlow[2]);
          }
        } else if (leg && leg.id === 1) {
          // Drifting glowing fireflies
          for (let k = 0; k < 9; k++) {
            const fx = (hash(k, 1, legSeed) * n + Math.sin(t * 0.9 + k * 1.7) * 5 + n) % n;
            const fy = 14 + hash(k, 2, legSeed) * 32 + Math.cos(t * 1.3 + k) * 2.5;
            const glow = Math.sin(t * 4 + k * 2) > -0.2;
            P0(g, fx, fy, glow ? lanternGlow[3] : lanternGlow[1]);
            if (glow) mixPut(g, fx + 1, fy, lanternGlow[2], 0.45);
          }
        }
      };
    },
  });

  // ---------------------------------------------------------------- Muddy Pigs
  const PIG_COATS = {
    Pink: { body: '#6a3440 #a05a64 #cc8482 #eaa89c #fac8b6', snout: '#b06a6e #e09a94 #f6c0b2' },
    Ginger: { body: '#4e2416 #823e20 #b0602e #d48646 #eaae70', snout: '#9a5a4a #cc8a74 #eab49a' },
    Spotted: { body: '#6e4046 #a6686c #d29490 #ecb6a8 #fad2c2', snout: '#b06a6e #e09a94 #f6c0b2', spot: '#2e2228 #463438' },
    Belted: { body: '#1c1824 #2e2838 #463e52 #645a70 #887c92', snout: '#a6686e #d89694 #f4bcb4', belt: '#b4a8a4 #e4dcd6 #faf6ee' },
  };
  const MUD = '#201510 #342216 #4c331e #6a4a2a #8c6840 #b48e60';

  function pig(L, o) {
    const { x, y, rx, ry, dir, C } = o, sun = o.sun, legL = Math.max(2, Math.round(ry * 0.55));
    const bx = Math.round(x), by = Math.round(y);
    const coat = (px, py, nx, ny, k) => {
      const qx = (px - bx) * dir, qy = py - by;
      let c = C.body[k];
      if (C.spot && hash((qx + 40) >> 2, (qy + 40) / 3 | 0, o.id) < 0.28 && hash(qx, qy, 3) < 0.9) c = C.spot[k > 2 ? 1 : 0];
      if (C.belt && Math.abs(qx - rx * 0.25) < rx * 0.26) c = C.belt[k > 3 ? 2 : k > 1 ? 1 : 0];
      if (o.magma) {
        // Brushed gunmetal/titanium armor plates split by glowing incandescent magma seams!
        const seam1 = Math.abs(qx - 1) <= 0.5 && qy > -ry * 0.7 && qy < ry * 0.7;
        const seam2 = Math.abs(Math.round(qx * 0.7 + qy * 1.1)) === 3 && Math.abs(nx) < 0.78;
        if (seam1 || seam2) return k > 2 ? o.magma[3] : o.magma[2];
        if (ny < -0.58 && Math.abs(nx) < 0.7) return C.body[4]; // razor-sharp metallic top specular strip
        if (ny > 0.58) return o.magma[1]; // molten under-glow bounce from crucible below
      }
      if (o.mud > 0) {
        const ml = 1 - o.mud * 1.1 + Math.sin(qx * 0.5 + o.id) * 0.07;
        if (ny > ml) c = ny - ml < 0.16 ? o.M[4] : k > 3 ? o.M[3] : o.M[2];
        else if (hash((qx + 40) >> 1, (qy + 40) >> 1, o.id + 7) < o.mud * 0.12) c = o.M[k > 2 ? 3 : 2];
      }
      return c;
    };
    const shade = (px, py, nx, ny) => { const l = nx * sun * 0.55 - ny * 0.75 + 0.15; return l > 0.8 ? 4 : l > 0.35 ? 3 : l > -0.2 ? 2 : l > -0.7 ? 1 : 0; };
    const leg = (lx, ly, ang, len, far) => {
      const ex = lx + Math.sin(ang) * len, ey = ly + Math.cos(ang) * len;
      if (o.pose === 'back') { const sy = ey < ly ? -1 : 1; put(L, Math.round(ex), Math.round(ey) + sy, o.hoof); put(L, Math.round(ex) + 1, Math.round(ey) + sy, o.hoof); }
      X.line(L, Math.round(lx), Math.round(ly), Math.round(ex), Math.round(ey), (qx, qy) => { const k = far ? 1 : 2; put(L, qx, qy, coat(qx, qy, 0, 0.2, k)); put(L, qx + 1, qy, coat(qx + 1, qy, 0, 0.2, k - 1)); });
      put(L, Math.round(ex), Math.round(ey), o.hoof); put(L, Math.round(ex) + 1, Math.round(ey), o.hoof);
    };
    const back = o.pose === 'back', roll = o.roll || 0, kick = o.kick || 0;
    const hr = ry * 0.82, hrx = ry * 0.86;
    let hX, hY;
    if (back) {
      const ang = lerp(Math.PI, dir * 0.95, roll), ay = y + lerp(-ry * 0.45, ry * 0.3, roll), vc = lerp(-0.5, 0.5, roll);
      const feet = [[0.5, 0.35, 0.4, 1], [-0.5, -0.35, 1.3, 1], [0.32, 0.15, 2.1, 0], [-0.66, -0.2, 0.2, 0]];
      const legOut = (fx, sp, ph, far) => leg(x + dir * rx * fx, ay, ang - dir * sp * (1 - roll) + Math.sin(o.t * 6 + ph * 3) * 0.3 * kick, ry * 0.5 + 3.2, far);
      for (const f of feet) if (f[3]) legOut(...f);
      rell(L, x, y, rx, ry * 0.82, 0, (px, py, u, v) => { const k = shade(px, py, u, v); if (Math.abs(v - vc) < 0.32 && !C.belt) return C.body[Math.min(4, k + 1)]; return coat(px, py, u, v, k); });
      for (const f of feet) if (!f[3]) legOut(...f);
      hX = x + dir * (rx * 0.95); hY = y + ry * 0.15;
      rell(L, hX, hY, hrx, hr, 0, (px, py, u, v) => coat(px, py, u, v, shade(px, py, u, v)));
      poly(L, [[hX - dir * 1, hY + hr * 0.5], [hX + dir * 2, hY + hr * 0.6], [hX - dir * 0.5, hY + hr + 2.5]], C.body[1]);
      rell(L, hX + dir * hrx * 0.95, hY - 1, 1.3, 1.8, 0, C.snout[1]);
      put(L, Math.round(hX + dir * (hrx * 0.95 + 0.6) - 0.5), Math.round(hY - 1.5), o.nost);
      put(L, Math.round(hX + dir * hrx * 0.2 - 0.5), Math.round(hY), o.eye); put(L, Math.round(hX + dir * hrx * 0.2 - 0.5) + dir, Math.round(hY), o.eye);
    } else {
      const hd = o.head || 0;
      leg(x + dir * rx * 0.4, y + ry * 0.55, 0, legL + ry * 0.4, 1); leg(x - dir * rx * 0.62, y + ry * 0.55, 0, legL + ry * 0.4, 1);
      const tx = x - dir * (rx - 0.3), ty = y - ry * 0.45, wig = Math.sin(o.t * 9) > 0.6 ? 1 : 0;
      for (const [a, b] of [[0, 0], [-1, -1], [-2, -1 - wig], [-2, 0 - wig], [-1, 0]]) put(L, Math.round(tx + dir * a), Math.round(ty + b), C.body[3]);
      rell(L, x, y, rx, ry, 0, (px, py, u, v) => coat(px, py, u, v, shade(px, py, u, v)));
      // Optional fluttering angel wings for Cloud Wallow legendary!
      if (o.wings && rx > 6) {
        const fl = Math.sin(o.t * 9 + o.id * 2) * 1.3;
        const wx = x - dir * (rx * 0.05), wy = y - ry * 0.72;
        poly(L, [[wx, wy + 0.5], [wx - dir * 5.8, wy - 4.2 + fl], [wx - dir * 4.5, wy - 0.8 + fl * 0.5], [wx - dir * 2.2, wy + 1.0]], o.wings[2]);
        X.line(L, Math.round(wx), Math.round(wy + 0.5), Math.round(wx - dir * 4.5), Math.round(wy - 0.8 + fl * 0.5), o.wings[1]);
        P0(L, wx - dir * 5, wy - 3.4 + fl, WHITE);
      }
      leg(x + dir * rx * 0.55, y + ry * 0.6, 0, legL + ry * 0.35, 0); leg(x - dir * rx * 0.45, y + ry * 0.6, 0, legL + ry * 0.35, 0);
      hX = x + dir * (rx * 0.92); hY = y - ry * 0.1 + hd * ry * 0.55;
      rell(L, hX, hY, hrx, hr, dir * hd * 0.5, (px, py, u, v) => coat(px, py, u, v, shade(px, py, u, v)));
      const sw = o.wig ? (Math.sin(o.t * 14) > 0 ? 1 : 0) : 0, sX = hX + dir * (hrx + 0.2 - hd * 0.6), sY = hY + hr * 0.25 + hd * 1.6 - sw;
      rell(L, sX, sY, 1.5, Math.max(1.7, hr * 0.5), 0, (px, py, u) => (u * dir > 0.2 ? C.snout[2] : C.snout[1]));
      put(L, Math.round(sX + dir * 0.6 - 0.5), Math.round(sY - 0.5), o.nost); put(L, Math.round(sX + dir * 0.6 - 0.5), Math.round(sY + 0.6), o.nost);
      const ef = o.ear || 0;
      poly(L, [[hX - dir * 1.6, hY - hr * 0.75], [hX + dir * 1.4, hY - hr * 0.95], [hX + dir * (3.2 + ef), hY - hr * 0.1 + hd * 1.2 - ef * 2]], C.body[2]);
      X.line(L, Math.round(hX + dir * 1.4), Math.round(hY - hr * 0.95), Math.round(hX + dir * (3.2 + ef)), Math.round(hY - hr * 0.1 + hd * 1.2 - ef * 2), C.body[3]);
      const ex = Math.round(hX + dir * hrx * 0.25 - 0.5), ey = Math.round(hY - hr * 0.05);
      put(L, ex, ey, o.shut ? C.body[0] : o.eye); if (o.shut) put(L, ex - dir, ey, C.body[0]);
      // Optional spa towel or yuzu topper on head for Hot Spring legendary!
      if (o.towel) {
        rect(L, Math.round(hX - 2), Math.round(hY - hr - 1.5), 4, 2, o.towel[1]);
        put(L, Math.round(hX - 1), Math.round(hY - hr - 1.5), o.towel[2]);
      } else if (o.yuzu) {
        K.ell(L, hX, hY - hr - 1, 1.6, 1.4, o.yuzu[0]);
        put(L, Math.round(hX), Math.round(hY - hr - 2.3), o.yuzu[1]);
      }
    }
  }

  add({
    name: 'Muddy Pigs', countTraits: ["Sty Prop","Wallow","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to trigger a mud splash and make the standing pig flop in; drag through the mud to stir ripples and lure the piglets.',
    recipe: 'Chunky close-up pigs in a glossy mud wallow across varied farm settings and weather: one snuffling by the fence, one blissfully wallowing, one rolling legs-up, and bouncy piglets splashing. Tap anywhere for a mud splash and flop, or drag to stir wet ripples. 1/400 Legendary editions transform the sty into Hot Spring, Cloud Wallow, or Crucible Wallow.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Muddy Pigs', ['Hot Spring', 'Cloud Wallow', 'Crucible Wallow']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const breedK = wpickH(R, g, 'Pink', [['Pink', 26], ['Spotted', 26], ['Ginger', 26], ['Belted', 22]]);
      const settingK = wpickH(R, g, 'Fence', [['Fence', 26], ['Red Barn', 26], ['Orchard', 26], ['Stone Sty', 22]]);
      const weatherK = wpickH(R, g, 'Golden', [['Golden', 26], ['Sunny', 24], ['Rain', 28], ['Dusk', 22]]);
      const extraK = wpickH(R, g, 'Piglet', [['Piglet', 26], ['Twin Piglets', 24], ['Muddy Duck', 26], ['Rubber Boots', 24]]);
      const seed = R.int(1, 9999);

      let bathK = '', hSeasonK = '', topperK = '', skyK = '', wingsK = '', haloK = '', alloyK = '', magmaK = '', foundryK = '';
      let rf = { tier: 0, label: 'None', R: null };
      let styPropK = 'None', walDetK = 'Calm Mud';
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          bathK = wpick(LR, [['Mineral', 40], ['Milky', 30], ['Sulfur', 30]]);
          hSeasonK = wpick(LR, [['Snow', 35], ['Blossom', 35], ['Autumn', 30]]);
          topperK = wpick(LR, [['Towel', 35], ['Yuzu', 35], ['Bamboo', 30]]);
          T(g, 'Bath', bathK); T(g, 'Season', hSeasonK); T(g, 'Topper', topperK);
        } else if (leg.id === 1) {
          skyK = wpick(LR, [['Daybreak', 35], ['Cotton Candy', 35], ['Starlight', 30]]);
          wingsK = wpick(LR, [['Feathered', 35], ['Golden', 35], ['Iridescent', 30]]);
          haloK = wpick(LR, [['Rainbow', 35], ['Sunbeams', 35], ['Comet', 30]]);
          T(g, 'Sky', skyK); T(g, 'Wings', wingsK); T(g, 'Halo', haloK);
        } else {
          alloyK = wpick(LR, [['Gunmetal Steel', 40], ['Blackened Titanium', 30], ['Scorched Bronze', 30]]);
          magmaK = wpick(LR, [['Solar Forge', 40], ['Crimson Slag', 35], ['Arc Plasma', 25]]);
          foundryK = wpick(LR, [['Pouring Ladle', 35], ['Smelter Grate', 35], ['Chain Hoist', 30]]);
          T(g, 'Alloy', alloyK); T(g, 'Magma', magmaK); T(g, 'Foundry', foundryK);
        }
      } else {
        rf = rareOf(g, 'Muddy Pigs', 'Golden Truffle', 'Curious Frog');
        const E = extraOf(g, 'Muddy Pigs');
        styPropK = g.home ? 'None' : wpick(E, [['None', 24], ['Wood Trough', 22], ['Straw Bale', 20], ['Pumpkin', 18], ['Watering Can', 16]]);
        walDetK = g.home ? 'Calm Mud' : wpick(E, [['Calm Mud', 24], ['Mud Bubbles', 22], ['Dragonfly', 20], ['Apple Float', 18], ['Reed Tuft', 16]]);
        T(g, 'Rare Find', rf.label);
        T(g, 'Breed', breedK); T(g, 'Setting', settingK); T(g, 'Weather', weatherK); T(g, 'Extra', extraK);
        T(g, 'Sty Prop', styPropK); T(g, 'Wallow', walDetK);
      }

      const legSeed = leg ? leg.R.int(1, 9999) : seed;
      const lightK = weatherK === 'Dusk' ? 'Evening' : weatherK;
      const L = light(lightK);
      const sun = 1;
      const piglets = !leg && extraK === 'Twin Piglets' ? 2 : 1;

      // ---- Palettes
      let ink, M, grass, wood, wet, C, CP, eye, nost, hoof, wingCol = null, towelCol = null, yuzuCol = null, steamCol = WHITE, magmaCol = null, steelWall;
      const coatOf = (k, LL) => {
        const c = PIG_COATS[k];
        return { body: under(ramp(c.body), LL), snout: under(ramp(c.snout), LL), spot: c.spot && under(ramp(c.spot), LL), belt: c.belt && under(ramp(c.belt), LL) };
      };

      if (!leg) {
        ink = hx('#241218');
        M = under(ramp(MUD), L);
        grass = under(ramp(GRASS), L);
        wood = under(ramp('#2e2018 #4a3424 #6c5034 #8e6e48 #b0905e'), L);
        wet = [mix(M[1], L.sky[1], 0.3), mix(M[2], L.sky[3], 0.42), mix(M[3], L.sky[4], 0.55)];
        C = coatOf(breedK, L);
        CP = coatOf(breedK === 'Belted' && R.bool(0.5) ? 'Pink' : breedK, L);
        eye = hx('#1e1016'); nost = hx('#4a1e26'); hoof = hx('#3a2622');
      } else if (leg.id === 0) {
        // Hot Spring
        ink = hx('#181a26');
        M = bathK === 'Milky' ? ramp('#4c6878 #6a8a9c #96b6c6 #c8e0e8 #e6f4f8 #f8fcfe')
          : bathK === 'Sulfur' ? ramp('#3e3218 #625022 #927a34 #c2aa4c #e4d278 #faf0b2')
          : ramp('#10323c #184e5a #287480 #4ea4aa #8cd4d2 #cef2ee');
        wet = [M[2], M[4], M[5]];
        grass = ramp(hSeasonK === 'Snow' ? '#4a5a68 #7a8e9c #b4c6d2 #dce8f0 #f4f8fc' : hSeasonK === 'Autumn' ? '#582018 #963420 #ce542c #ea8042 #f6b064' : '#304438 #58745e #92a88e #e8a4b4 #fce0e8');
        wood = ramp('#283424 #425634 #68844c #94b26c #c0d894'); // bamboo
        const hL = light(hSeasonK === 'Snow' ? 'Frost' : 'Morning');
        C = coatOf('Pink', hL); CP = C;
        eye = hx('#241420'); nost = hx('#6a2834'); hoof = hx('#4a2e2c');
        towelCol = topperK === 'Towel' ? ramp('#b8c4d0 #e6eef4 #ffffff') : null;
        yuzuCol = topperK === 'Yuzu' ? [hx('#f2b82e'), hx('#4c8434')] : null;
        steamCol = hx('#eef6fa');
      } else if (leg.id === 1) {
        // Cloud Wallow
        ink = hx(skyK === 'Starlight' ? '#1c2454' : '#4a3664');
        M = skyK === 'Cotton Candy' ? ramp('#866294 #b288b2 #dbb4cc #f2d8e4 #fdf0f6 #ffffff')
          : skyK === 'Starlight' ? ramp('#384a7c #5c74aa #8ca4d4 #c4d6f2 #e8f0fc #ffffff')
          : ramp('#6e82b0 #98acd4 #c6d4ee #e6eef8 #f6f8fc #ffffff');
        wet = [M[2], M[4], M[5]];
        grass = M;
        wood = ramp('#986c22 #cc9832 #f2c858 #ffe894 #fff8d4'); // golden sky-balustrade
        const cL = light(skyK === 'Starlight' ? 'Frost' : 'Golden');
        C = coatOf('Pink', cL); CP = C;
        eye = hx('#261838'); nost = hx('#86344c'); hoof = hx('#b88440');
        wingCol = wingsK === 'Golden' ? ramp('#b47c1e #eab842 #fff098') : wingsK === 'Iridescent' ? ramp('#7482d4 #a8d4f4 #f4e4ff') : ramp('#a8b4d0 #dfe6f4 #ffffff');
      } else {
        // Crucible Wallow: Molten Foundry Metal (brushed gunmetal armor plates split by glowing incandescent magma seams & sparks!)
        ink = hx('#0c0b14');
        magmaCol = magmaK === 'Crimson Slag' ? ramp('#3a0814 #8e142a #e2323e #ff7c52 #ffe4b4')
          : magmaK === 'Arc Plasma' ? ramp('#0a1c44 #184ea2 #309ef0 #80e2ff #eefcff')
          : ramp('#421206 #9a2a0a #ec6416 #ffba38 #fff6b4');
        steelWall = alloyK === 'Scorched Bronze' ? ramp('#16100e #2c1e18 #4a3428 #7a5840 #bc8c62')
          : alloyK === 'Blackened Titanium' ? ramp('#0f0d1a #1e1a30 #342e4e #5a527c #a69cd0')
          : ramp('#101420 #1e2638 #344058 #5c6e8c #a8bed8');
        M = [steelWall[0], steelWall[1], magmaCol[1], magmaCol[2], magmaCol[3], magmaCol[4]];
        wet = [magmaCol[2], magmaCol[3], magmaCol[4]];
        grass = steelWall;
        wood = steelWall;
        const pBody = alloyK === 'Scorched Bronze' ? ramp('#241610 #523220 #885a36 #cc9258 #ffe4b0')
          : alloyK === 'Blackened Titanium' ? ramp('#161424 #2c2842 #4e486e #8a80b0 #dce0ff')
          : ramp('#182030 #2e3c54 #526684 #8ea4c2 #e2f0ff');
        const pSnout = [magmaCol[1], magmaCol[2], magmaCol[3]];
        C = { body: pBody, snout: pSnout }; CP = C;
        eye = magmaCol[4]; nost = magmaCol[0]; hoof = steelWall[0];
      }

      const hor = g.home ? 7 : (leg ? leg.R.int(6, 9) : R.int(6, 9)), FT = hor + 1, FB = hor + 11, MUD0 = FB + 2;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const skyOnly = new Uint32Array(n * n);

      // ---- Build background
      if (!leg) {
        K.bands(g0, 0, hor + 2, L.sky);
        K.glow(g0, n * 0.85, hor * 0.35, 14, mix(L.key, WHITE, 0.3), 4, 0.45);
        skyOnly.set(bg);
        const far = L.far.map(c => mix(c, L.haze, 0.35));
        for (let x = 0; x < n; x++) {
          const hy = Math.round(hor - 1 - 1.2 * Math.sin(x * 0.11 + seed));
          for (let y = hy; y < MUD0; y++) bg[y * n + x] = y === hy ? far[1] : y < hor + 2 ? far[0] : grass[y - hor < 4 ? 3 : 2];
        }
        if (settingK === 'Red Barn') {
          const bw = R.int(24, 30), bt = 1;
          const red = under(ramp(PAINT.Red), L);
          for (let y = bt; y < FB; y++) for (let x = 0; x < bw; x++) bg[y * n + x] = y === bt ? red[0] : x === bw - 1 ? red[0] : x % 4 === 3 ? red[1] : red[x > bw - 5 ? 3 : 2];
          for (let y = bt + 4; y < FB; y++) for (let x = 6; x < 15; x++) bg[y * n + x] = y === bt + 4 || x === 6 || x === 14 ? hx('#e0d4c0') : mix(ink, L.amb, 0.25);
        } else if (settingK === 'Orchard') {
          for (let k = 0; k < 4; k++) {
            const tx = (k + 0.3 + R.range(0, 0.4)) / 4 * n, ty = hor - 2, r = R.range(4, 6);
            rect(g0, Math.round(tx), ty, 2, FT - ty + 2, mix(wood[1], L.haze, 0.3));
            K.ell(g0, tx + 1, ty - r * 0.5, r, r * 0.8, (x, y, nx, ny) => hash(x, y, seed) < 0.09 ? hx('#d83c2c') : mix(nx * sun - ny > 0.5 ? grass[3] : nx * sun - ny > -0.3 ? grass[2] : grass[1], L.haze, 0.3));
          }
        } else if (settingK === 'Stone Sty') {
          const st = under(ramp('#3c3c42 #5e5c58 #827c72 #a8a092 #ccc4b4'), L);
          for (let y = 3; y < FB + 1; y++) for (let x = 0; x < 26; x++) bg[y * n + x] = (x + (y >> 1) * 3) % 5 === 0 || y % 3 === 0 ? st[0] : st[1 + ((x + y) % 3)];
          for (let y = 9; y < FB + 1; y++) for (let x = 7; x < 17; x++) if ((x - 11.5) * (x - 11.5) / 25 + Math.max(0, 12 - y) * Math.max(0, 12 - y) / 12 < 1) bg[y * n + x] = ink;
        } else {
          const tx = R.range(4, 12), r = 8;
          rect(g0, Math.round(tx), hor - 3, 2, 8, wood[1]);
          for (let k = 0; k < 4; k++) K.ell(g0, tx + R.range(-6, 6), hor - 6 - R.range(0, 5), r * R.range(0.6, 0.9), r * 0.6, (x, y, nx, ny) => mix(nx * sun - ny > 0.5 ? grass[3] : nx * sun - ny > -0.3 ? grass[2] : grass[1], L.haze, 0.25));
        }
        // Timber fence
        for (let x = 0; x < n; x++) for (const ry of [FT + 1, FT + 6]) { bg[ry * n + x] = wood[3]; bg[(ry + 1) * n + x] = wood[2]; bg[(ry + 2) * n + x] = wood[1]; }
        const p0 = R.int(2, 8);
        for (let x = p0; x < n; x += 13) for (let y = FT - 1; y < FB + 1; y++) { bg[y * n + x] = wood[1]; bg[y * n + x + 1] = wood[2]; bg[y * n + x + 2] = wood[3]; if (y === FT - 1) { bg[y * n + x] = wood[3]; bg[y * n + x + 1] = wood[4]; } }
      } else if (leg.id === 0) {
        // Hot Spring background: misty mountain twilight + bamboo fence + basalt rocks
        K.bands(g0, 0, MUD0, ramp(hSeasonK === 'Snow' ? '#24344e #3a4e6c #5c728e #8ea2b8' : '#26243c #423858 #6c5474 #a88092'));
        skyOnly.set(bg);
        // distant misty mountain & pines
        for (let x = 0; x < n; x++) {
          const hy = Math.round(hor + 1 - 3 * Math.sin(x * 0.08 + legSeed) - Math.sin(x * 0.22));
          for (let y = Math.max(0, hy); y < MUD0; y++) bg[y * n + x] = y < hor + 4 ? hx('#263244') : hx('#1a2432');
        }
        // Bamboo screen fence along back
        for (let x = 0; x < n; x += 3) for (let y = FT; y < MUD0; y++) {
          bg[y * n + x] = y % 5 === 0 ? wood[0] : wood[2];
          if (x + 1 < n) bg[y * n + x + 1] = wood[1];
        }
        for (let x = 0; x < n; x++) { bg[(FT + 2) * n + x] = wood[0]; bg[(FT + 7) * n + x] = wood[0]; }
        // Dark volcanic basalt rocks ringing the hot spring edge!
        const rock = ramp('#1c202a #2e3440 #48505e #6c7684');
        for (let k = 0; k < 7; k++) {
          const rx = k * 8 + leg.R.range(-1, 2), ry = MUD0 - 1 + (k & 1);
          K.ell(g0, rx, ry, 5.2, 3.2, (x, y, nx, ny) => {
            if (hSeasonK === 'Snow' && ny < -0.35) return grass[4];
            return ny < -0.4 ? rock[3] : ny > 0.35 ? rock[0] : rock[1 + ((x + y) & 1)];
          });
        }
        if (topperK === 'Bamboo') {
          // Bamboo water spout at upper left!
          for (let k = 0; k < 10; k++) { put(g0, k, FT + 2 + Math.floor(k * 0.3), wood[3]); put(g0, k, FT + 3 + Math.floor(k * 0.3), wood[1]); }
        }
      } else if (leg.id === 1) {
        // Cloud Wallow background: dreamy sky + rainbow/sunbeams/stars + golden sky-rail
        const skyRamp = skyK === 'Cotton Candy' ? ramp('#3c2a68 #6c468c #aa6898 #e49aa6 #fad0bc')
          : skyK === 'Starlight' ? ramp('#080d28 #121c46 #1e2e66 #324888 #546ea8')
          : ramp('#2c68b8 #4c8cd4 #7eb4e8 #b8d8f4 #f6e4c4');
        K.bands(g0, 0, MUD0 + 4, skyRamp);
        if (haloK === 'Rainbow') {
          const rb = ramp('#e85654 #f2a442 #f6e266 #5cc4b4 #588ae8 #9a68d4');
          for (let x = 0; x < n; x++) for (let y = 0; y < MUD0 + 2; y++) {
            const r = Math.hypot(x - n * 0.5, (y - MUD0 - 2) * 1.15);
            const idx = Math.floor((r - 17) * 0.85);
            if (idx >= 0 && idx < rb.length) bg[y * n + x] = mix(bg[y * n + x], rb[idx], 0.55);
          }
        } else if (haloK === 'Sunbeams') {
          for (let y = 0; y < MUD0 + 2; y++) for (let x = 0; x < n; x++) {
            if (((x + y) % 9) < 3) bg[y * n + x] = mix(bg[y * n + x], hx('#fff2be'), 0.25);
          }
        }
        skyOnly.set(bg);
        // Golden sky-balustrade rail
        for (let x = 0; x < n; x++) { bg[(FT + 4) * n + x] = wood[3]; bg[(FT + 5) * n + x] = wood[1]; }
        for (let x = 4; x < n; x += 10) for (let y = FT + 3; y < MUD0 + 1; y++) { bg[y * n + x] = wood[2]; bg[y * n + x + 1] = wood[3]; }
      } else {
        // Crucible Wallow background: forged dark gunmetal foundry wall + molten horizon glow + industrial gantry/ladle/grate!
        K.bands(g0, 0, MUD0, [steelWall[0], steelWall[1], mix(steelWall[1], magmaCol[0], 0.5), mix(steelWall[2], magmaCol[1], 0.55)]);
        // Riveted brushed steel armor bulkhead plates
        for (let x = 0; x < n; x += 12) for (let y = 0; y < MUD0; y++) {
          put(g0, x, y, steelWall[0]);
          if (x + 1 < n) put(g0, x + 1, y, steelWall[3]);
          if (y % 5 === 2 && x + 2 < n) put(g0, x + 2, y, steelWall[4]);
        }
        if (foundryK === 'Pouring Ladle') {
          // Heavy riveted cast-iron crucible cauldron tilted left at top-right pouring molten metal!
          poly(g0, [[34, 1], [45, 2], [43, 9], [35, 8]], steelWall[1]);
          poly(g0, [[35, 2], [44, 2], [42, 8], [36, 7]], steelWall[2]);
          rect(g0, 34, 1, 11, 1, steelWall[4]);
          rect(g0, 33, 3, 4, 2, magmaCol[3]);
          put(g0, 34, 3, magmaCol[4]);
          put(g0, 42, 5, steelWall[4]); put(g0, 38, 5, steelWall[4]);
        } else if (foundryK === 'Smelter Grate') {
          // Glowing furnace blast-grates embedded in the foundry wall!
          for (const gx of [6, 22, 37]) {
            rect(g0, gx, 2, 9, 8, magmaCol[1]);
            rect(g0, gx + 1, 3, 7, 6, magmaCol[2]);
            rect(g0, gx + 2, 5, 5, 3, magmaCol[3]);
            for (let bx = gx; bx < gx + 9; bx += 2) for (let by = 2; by < 10; by++) put(g0, bx, by, steelWall[0]);
            for (let bx = gx; bx < gx + 9; bx++) put(g0, bx, 2, steelWall[4]);
          }
        } else {
          // Overhead steel crane I-beam & chain hoist
          rect(g0, 0, 1, n, 2, steelWall[3]); rect(g0, 0, 3, n, 1, steelWall[0]);
          for (let y = 3; y < 10; y++) put(g0, 24 + (y & 1), y, y & 1 ? steelWall[4] : steelWall[2]);
        }
        skyOnly.set(bg);
        // Heavy riveted steel foundry barrier rail with molten under-reflection!
        for (let x = 0; x < n; x++) {
          bg[(FT + 2) * n + x] = steelWall[4]; bg[(FT + 3) * n + x] = steelWall[2]; bg[(FT + 4) * n + x] = mix(steelWall[1], magmaCol[2], 0.4);
          bg[(FT + 7) * n + x] = steelWall[3]; bg[(FT + 8) * n + x] = mix(steelWall[0], magmaCol[2], 0.5);
        }
        for (let x = 5; x < n; x += 14) for (let y = FT; y < MUD0; y++) {
          bg[y * n + x] = steelWall[0]; bg[y * n + x + 1] = steelWall[3]; bg[y * n + x + 2] = steelWall[1];
          if (y === FT + 2 || y === FT + 7) put(g0, x + 1, y, steelWall[4]);
        }
      }

      // ---- Foreground surface (mud / hot spring water / fluffy cloudbank / graphic woodcut waves)
      const MB = new Int16Array(n);
      for (let x = 0; x < n; x++) MB[x] = Math.round(MUD0 + 1.5 * Math.sin(x * 0.3 + legSeed) + hash(x >> 2, 1, legSeed) * 2);
      const rlx = g.home ? 12 : R.range(10, 14);
      const puddles = g.home
        ? [[16, 46.5, 14, 3.6], [38, 47.5, 10, 2.6], [rlx, MUD0 + 7, 11, 2.4]]
        : [[R.range(12, 20), R.range(45, 47), R.range(11, 15), R.range(3, 4)], [R.range(32, 42), R.range(46, 48), R.range(7, 10), 2.6], [rlx, MUD0 + 7, R.range(9, 12), 2.4]];
      const pud = new Uint8Array(n * n);
      for (const [px, py, prx, pry] of puddles) for (let y = Math.floor(py - pry); y <= py + pry; y++) for (let x = Math.floor(px - prx); x <= px + prx; x++) {
        const u = (x + 0.5 - px) / prx, v = (y + 0.5 - py) / pry;
        if (u * u + v * v < 1 && x >= 0 && y >= 0 && x < n && y < n) pud[y * n + x] = v < -0.5 ? 1 : 2;
      }

      if (!leg) {
        for (let x = 0; x < n; x++) for (let y = MB[x] - 1; y < n; y++) {
          const i = y * n + x;
          if (y < MB[x]) { bg[i] = grass[4]; continue; }
          bg[i] = y - MB[x] < 2 ? M[1] : hash(x >> 3, (y + (x >> 3)) >> 2, seed) < 0.35 ? M[3] : M[2];
        }
        for (let k = 0; k < 34; k++) {
          const cy = R.range(MUD0 + 2, n), sz = 0.6 + (cy - MUD0) / (n - MUD0), cx = R.range(0, n), rx = R.range(1.6, 3.4) * sz + 0.6, ry = Math.max(1, rx * 0.4);
          K.ell(g0, cx, cy, rx, ry, (x, y, nx, ny) => (y < MB[x] + 1 ? 0 : ny < -0.4 ? M[4] : ny > 0.45 ? M[1] : M[3]));
        }
        for (let i = 0; i < n * n; i++) if (pud[i]) bg[i] = pud[i] === 1 ? M[1] : pud[i + n] === 0 ? M[3] : (pud[i - n] !== 2 ? wet[2] : wet[1]);
        for (let x = 0; x < n; x++) if (hash(x, 5, seed) < 0.45) { bg[(MB[x] - 2) * n + x] = grass[4]; bg[(MB[x] - 1) * n + x] = grass[3]; if (hash(x, 6, seed) < 0.4) bg[MB[x] * n + x] = grass[2]; }
        if (settingK === 'Orchard') {
          for (const [ax, ay] of [[5, MUD0 + 1], [23, MUD0 + 2], [44, MUD0 + 1]]) { put(g0, ax, ay, hx('#d83c2c')); put(g0, ax + 1, ay, hx('#f06848')); }
        }
        if (extraK === 'Rubber Boots') {
          // Bright yellow wellies stuck in the mud at right back corner!
          const bx = 43, by = MUD0 + 2;
          rect(g0, bx, by - 5, 2, 5, hx('#e6b628')); rect(g0, bx, by - 5, 1, 5, hx('#fae068')); put(g0, bx - 1, by - 1, hx('#e6b628'));
          rect(g0, bx + 3, by - 4, 2, 4, hx('#d49e20')); rect(g0, bx + 3, by - 4, 1, 4, hx('#f4d24e')); put(g0, bx + 5, by - 1, hx('#d49e20'));
        }
      } else if (leg.id === 0) {
        // Hot spring mineral water pool
        for (let y = MUD0; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = (y - MUD0) / (n - MUD0);
          bg[y * n + x] = M[dd < 0.12 ? 1 : dd < 0.45 ? 2 : dd < 0.8 ? 3 : 2];
          if ((y % 4 === 0) && hash(x >> 2, y, legSeed) < 0.3) bg[y * n + x] = M[4];
        }
      } else if (leg.id === 1) {
        // Fluffy billowy cloudbank floor
        for (let y = MUD0 - 2; y < n; y++) for (let x = 0; x < n; x++) {
          if (y >= MUD0 + 2) bg[y * n + x] = M[y > n - 8 ? 1 : y > n - 16 ? 2 : 3];
        }
        for (let k = 0; k < 22; k++) {
          const cx = (k / 22) * n + leg.R.range(-2, 2), cy = MUD0 + (k % 3) * 8 + leg.R.range(-1, 3), rx = leg.R.range(5, 8), ry = leg.R.range(3.2, 4.8);
          K.ell(g0, cx, cy, rx, ry, (x, y, nx, ny) => ny < -0.35 ? M[5] : ny < 0.2 ? M[4] : ny < 0.65 ? M[2] : M[1]);
        }
      } else {
        // Molten Crucible Bath: wide dark forged-iron slag plates split by sharp incandescent magma cracks!
        for (let y = MUD0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = Math.abs(Math.sin(x * 0.14 + Math.cos(y * 0.22 + legSeed) * 1.6));
          const v2 = Math.abs(Math.sin(y * 0.24 - Math.sin(x * 0.16 + legSeed * 0.5) * 1.4));
          const seam = Math.min(v, v2);
          if (pud[y * n + x] === 2) {
            // Molten wallow pools glow hot around the edges and bright beneath the pigs!
            bg[y * n + x] = seam < 0.22 ? magmaCol[4] : seam < 0.45 ? magmaCol[3] : seam < 0.72 ? magmaCol[2] : magmaCol[1];
          } else {
            bg[y * n + x] = seam < 0.08 ? magmaCol[4]
              : seam < 0.17 ? magmaCol[3]
              : seam < 0.26 ? magmaCol[2]
              : seam < 0.34 ? magmaCol[1]
              : (y === MUD0 ? steelWall[3] : steelWall[hash(x >> 2, y >> 1, legSeed) < 0.3 ? 1 : 0]);
          }
        }
      }

      const land = new Uint8Array(n * n);
      for (let i = 0; i < n * n; i++) land[i] = bg[i] !== skyOnly[i] ? 1 : 0;
      const CW = 2 * n, cf = cloudStrip(R, n, CW, 2, hor - 2, g.home ? 2 : R.int(1, 3), sun);

      // ---- Pigs
      const big = g.home ? 1 : R.range(0.93, 1.04);
      const wal = { x: g.home ? 34 : R.range(32, 36), y: g.home ? 31 : R.range(30, 33), rx: 9.4 * big, ry: 6 * big, dir: 1, id: 1, period: R.range(6, 9) };
      const rol = { x: puddles[0][0] - 1, y: puddles[0][1] - 3.2, rx: 9.6 * big, ry: 5.8 * big, dir: 1, id: 2, period: R.range(10, 13) };
      const snf = { x: rlx, y: MUD0 + 3, rx: 7.8 * big, ry: 5.2 * big, dir: 1, id: 3, period: R.range(16, 22), off: R.range(0, 10) };
      const pls = [];
      for (let k = 0; k < piglets; k++) pls.push({ id: 4 + k, rx: 4.6, ry: 3.2, x0: puddles[1][0], y: puddles[1][1] - 3.5 - k * 2, w: R.range(4, 6), per: R.range(5, 8), off: R.range(0, 5) });

      const LP = K.layer(n), cut = new Uint8Array(n * n);
      const draw = (o, surf) => {
        pig(LP, Object.assign({ sun, M, eye, nost, hoof, t: o.t, wings: wingCol, magma: magmaCol }, o));
        const x0 = Math.max(0, Math.floor(o.x - o.rx - 12)), x1 = Math.min(n - 1, Math.ceil(o.x + o.rx + 12));
        const y0 = Math.max(0, Math.floor(o.y - o.ry - 12)), y1 = Math.min(n - 1, Math.ceil(o.y + o.ry + 10));
        for (let x = x0; x <= x1; x++) {
          const sy = Math.round(surf + Math.sin(x * 0.8 + o.t * 2 + o.id) * 0.6);
          for (let y = Math.max(y0, sy); y <= y1; y++) { const i = y * n + x; if (LP.d[i]) { LP.d[i] = 0; cut[i] = 1; } }
        }
        commitBox(g, LP, ink, x0, y0, x1, y1);
        for (let y = y1; y >= y0; y--) for (let x = x0; x <= x1; x++) {
          const i = y * n + x;
          if (cut[i]) {
            if (!cut[i - n]) {
              d[i] = (x + Math.floor(o.t * 3)) % 4 ? M[4] : wet[2];
              if (i + n < n * n) d[i + n] = (leg && leg.id === 2) ? magmaCol[2] : M[1];
            }
            cut[i] = 0;
          }
        }
      };

      const splash = (t, t0, x, y, cnt, pw, key) => {
        const e = t - t0; if (e < 0 || e > 1.4) return;
        if (e < 1) {
          const r = 1.5 + e * 7.5 * pw;
          drawRing(g, x, y + 1, r, r * 0.34, wet[2], 36, true);
        }
        for (let k = 0; k < cnt; k++) {
          const vx = (hash(k, 1, key) - 0.5) * 15 * pw, vy = -(6.5 + hash(k, 2, key) * 9.5) * pw;
          const px = x + vx * e, py = y + vy * e + 22 * e * e;
          if (py > y + 2) continue;
          const X0 = Math.round(px), Y0 = Math.round(py);
          put(g, X0, Y0, wet[2]); put(g, X0 + 1, Y0, M[4]); put(g, X0, Y0 + 1, M[3]); put(g, X0 + 1, Y0 + 1, M[1]);
        }
      };

      const taps = [], wake = [];
      let tapSeq = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          taps.push({ t, x: cl(tp.x * n, 3, n - 4), y: cl(tp.y * n, MUD0, n - 3), seq: tapSeq });
          if (taps.length > 5) taps.shift();
        }
        let dragPt = null;
        if (g.input.down && g.input.inside) {
          dragPt = { x: cl(g.input.x * n, 3, n - 4), y: cl(g.input.y * n, MUD0, n - 3) };
          wake.push({ t, x: dragPt.x, y: dragPt.y, seq: Math.round(t * 24) });
          if (wake.length > 16) wake.shift();
        }

        // Background + sky animation
        if (!leg) {
          const off = t * 0.4;
          for (let i = 0; i < n * n; i++) {
            if (land[i]) { d[i] = bg[i]; continue; }
            const y = (i / n) | 0, x = i - y * n, v = cf[y * CW + (((x + off) | 0) % CW)];
            d[i] = v ? L.cloud[v - 1] : bg[i];
          }
          // Puddle shimmer
          for (const [px, py, prx] of puddles) for (let k = 0; k < 3; k++) {
            const y = Math.round(py - 1 + k), w = 3 + k;
            const x = Math.round(px - prx * 0.6 + ((t * (0.6 + k * 0.3) + k * 3 + hash(k, 1, seed) * 9) % (prx * 1.2)));
            for (let q = 0; q < w; q++) { const i = y * n + x + q; if (x + q >= 0 && x + q < n && pud[i] === 2) d[i] = k === 0 ? mix(L.key, wet[2], 0.4) : wet[2]; }
          }
        } else {
          d.set(bg);
          if (leg.id === 0) {
            // Hot spring water shimmer & bamboo trickle
            for (let k = 0; k < 6; k++) {
              const rx = Math.round((k * 9 + t * 2.2) % (n - 4)), ry = MUD0 + 3 + (k * 4) % 20;
              put(g, rx, ry, M[5]); put(g, rx + 1, ry, M[4]);
            }
            if (topperK === 'Bamboo') {
              for (let y = FT + 5; y < MUD0 + 5; y++) put(g, 9 + ((y + Math.floor(t * 10)) & 1), y, M[5]);
              drawRing(g, 10, MUD0 + 5, 2 + (t * 4) % 3, 1.2, M[5], 16, true);
            }
            if (topperK === 'Yuzu') {
              for (const [yx, yy] of [[8, 43], [27, 46], [44, 38]]) {
                const bob = Math.sin(t * 2.5 + yx) * 0.6;
                P0(g, yx, yy + bob, yuzuCol[0]); P0(g, yx + 1, yy + bob, yuzuCol[0]); P0(g, yx, yy - 1 + bob, yuzuCol[1]);
              }
            }
          } else if (leg.id === 1) {
            if (skyK === 'Starlight') {
              for (let k = 0; k < 16; k++) {
                const sx = Math.floor(hash(k, 1, legSeed) * n), sy = Math.floor(hash(k, 2, legSeed) * (MUD0 - 2));
                if (!land[sy * n + sx]) d[sy * n + sx] = Math.sin(t * 3 + k) > 0.2 ? WHITE : hx('#9ab4e8');
              }
            }
            if (haloK === 'Comet') {
              const cx = ((t * 9) % (n + 16)) - 8, cy = 4 + Math.sin(t * 0.5) * 2;
              for (let k = 0; k < 6; k++) P0(g, cx - k * 1.4, cy + k * 0.3, k === 0 ? WHITE : hx('#ffe28a'));
            }
          } else if (leg.id === 2) {
            // Crucible Wallow live foundry animation: pouring molten stream / smelter pulse / hanging glowing ingot!
            if (foundryK === 'Pouring Ladle') {
              for (let y = 5; y <= MUD0 + 3; y++) {
                const wob = Math.round(Math.sin(y * 0.6 - t * 14) * 0.5);
                put(g, 32 + wob, y, (y + Math.floor(t * 12)) % 3 === 0 ? magmaCol[4] : magmaCol[3]);
                put(g, 33 + wob, y, magmaCol[2]);
              }
              drawRing(g, 32.5, MUD0 + 3, 2 + (t * 5) % 3.5, 1.2, magmaCol[4], 16, true);
            } else if (foundryK === 'Smelter Grate') {
              if (Math.sin(t * 5) > 0) for (const gx of [7, 23, 38]) { put(g, gx + 2, 6, magmaCol[4]); put(g, gx + 4, 6, magmaCol[4]); }
            } else {
              const sw = Math.round(Math.sin(t * 2.2) * 1.5);
              rect(g, 22 + sw, 9, 5, 4, magmaCol[2]);
              rect(g, 23 + sw, 10, 3, 2, magmaCol[4]);
            }
            // Shimmering incandescent magma surges along the crucible floor
            for (let k = 0; k < 7; k++) {
              const sx = Math.round((k * 8 + t * 3.2) % (n - 3)), sy = MUD0 + 3 + (k * 4) % 21;
              put(g, sx, sy, magmaCol[4]); put(g, sx + 1, sy, magmaCol[3]);
            }
          }
        }

        // Drag wakes
        for (const w of wake) {
          const e = t - w.t; if (e < 0 || e > 1.1) continue;
          drawRing(g, w.x, w.y, 1.5 + e * 5.5, 0.8 + e * 2.2, wet[2], 18, true);
        }

        const lastTap = taps.length ? taps[taps.length - 1] : null;
        const fe = lastTap ? t - lastTap.t : 99;
        const flop = fe < 0 ? 0 : fe < 0.4 ? ease(fe / 0.4) : fe < 5.5 ? 1 : fe < 6.5 ? 1 - ease(fe - 5.5) : 0;
        const mudAmt = leg && leg.id !== 2 ? 0 : (leg && leg.id === 2 ? 0.2 : 0.45);

        // 1. Snuffler at the back
        {
          const u = ((t + snf.off) % snf.period) / snf.period, walk = u < 0.2 || (u > 0.5 && u < 0.7), dx = Math.sin(u * TAU) * 5;
          const head = walk ? 0.2 : Math.sin(t * 3 + 1) > -0.2 ? 1 : 0.6;
          const sx = snf.x + dx, dir = Math.cos(u * TAU) >= 0 ? snf.dir : -snf.dir, sy = snf.y + flop * 4;
          draw({ x: sx, y: sy, rx: snf.rx, ry: snf.ry, dir, C, pose: 'stand', head: head * (1 - flop), wig: !walk, t, id: snf.id, mud: mudAmt * 0.8 + flop * mudAmt, shut: flop > 0.5 || (leg && leg.id === 0), ear: walk ? 0 : Math.sin(t * 2) > 0.8 ? 1 : 0 }, snf.y + snf.ry + 3 - flop * 4 - 1);
          if (!walk && !flop) { const k = Math.floor(t / 1.3); splash(t, k * 1.3 + 0.2, sx + dir * (snf.rx + 3), snf.y + snf.ry + 2, 3, 0.4, k * 7 + 1); }
          if (lastTap) splash(t, lastTap.t + 0.35, sx, snf.y + snf.ry + 2, 12, 1.25, lastTap.seq * 13);
        }
        // 2. Wallower (wears towel or yuzu in Hot Spring!)
        {
          const u = (t % wal.period) / wal.period, lift = u > 0.6 && u < 0.75 ? 0 : 0.45;
          const alerted = dragPt && Math.hypot(dragPt.x - wal.x, dragPt.y - wal.y) < 15;
          draw({ x: wal.x, y: wal.y, rx: wal.rx, ry: wal.ry, dir: wal.dir, C, pose: 'stand', head: alerted ? 0.1 : lift, t, id: wal.id, mud: mudAmt * 1.2, shut: !alerted && (lift > 0.3 || (leg && leg.id === 0)), ear: alerted || Math.sin(t * 1.7) > 0.85 ? 1 : 0, towel: towelCol, yuzu: yuzuCol }, wal.y + wal.ry * 0.35);
        }
        // 3. Roller on its back kicking (kicks faster after tap!)
        {
          const kickBoost = fe < 2.2 ? 2.2 : 1;
          const u = (t % rol.period) / rol.period, roll = u < 0.4 ? 1 : u < 0.5 ? 1 - ease((u - 0.4) / 0.1) : u < 0.62 ? 0 : u < 0.72 ? ease((u - 0.62) / 0.1) : 1;
          const rock = Math.round(Math.sin(t * 2.2 * kickBoost) * 0.8);
          draw({ x: rol.x + rock, y: rol.y - (1 - roll), rx: rol.rx, ry: rol.ry, dir: rol.dir, C, pose: 'back', roll, kick: kickBoost, t, id: rol.id, mud: mudAmt }, rol.y + rol.ry * 0.7);
          const k = Math.floor(t / rol.period);
          splash(t, k * rol.period + rol.period * 0.45, rol.x, rol.y + rol.ry * 0.5, 7, 0.7, k * 5 + 2);
          splash(t, k * rol.period + rol.period * 0.68, rol.x, rol.y + rol.ry * 0.5, 5, 0.6, k * 5 + 3);
        }
        // 4. Piglets (lured toward drag!)
        for (const p of pls) {
          const tt = t + p.off, hopT = 0.42, k = Math.floor(tt / hopT), u = tt / hopT - k;
          const cyc = (tt % p.per) / p.per;
          let xx = p.x0 + (cyc < 0.5 ? cyc * 2 : 2 - cyc * 2) * p.w * 2 - p.w;
          let dir = cyc < 0.5 ? 1 : -1;
          if (dragPt) {
            const tx = cl(dragPt.x, 8, n - 8);
            dir = Math.sign(tx - xx) || dir;
            xx = lerp(xx, tx, 0.45);
          }
          const hopping = dragPt || (k % 5) < 3, hy = hopping ? -Math.sin(u * Math.PI) * 2.8 : 0;
          draw({ x: xx, y: p.y + hy, rx: p.rx, ry: p.ry, dir, C: CP, pose: 'stand', head: hopping ? 0 : 0.6, t, id: p.id, mud: mudAmt }, p.y + p.ry + 1.4);
          if (hopping) splash(t, (k + 1) * hopT - p.off, xx, p.y + p.ry + 1, 3, 0.45, k * 3 + p.id);
        }

        // Standard Extra props: Muddy Duck or Butterfly
        if (!leg && extraK === 'Muddy Duck') {
          const dx = 41 + Math.sin(t * 1.1) * 3.5, dy = 45 + Math.sin(t * 3) * 0.4, dd = Math.cos(t * 1.1) >= 0 ? 1 : -1;
          K.ell(LP, dx, dy, 2.8, 1.5, hx('#f4efe4')); K.ell(LP, dx + dd * 2.2, dy - 1.6, 1.3, 1.3, hx('#fffaf2'));
          put(LP, Math.round(dx + dd * 3.5), Math.round(dy - 1.5), hx('#ea9028')); put(LP, Math.round(dx + dd * 2.4), Math.round(dy - 2), ink);
          commitBox(g, LP, ink, dx - 5, dy - 5, dx + 5, dy + 3);
        } else if (!leg && extraK === 'Rubber Boots') {
          const bx = wal.x + 8 + Math.sin(t * 2.4) * 5, by = wal.y - 8 + Math.cos(t * 3.8) * 2.5;
          const flap = Math.sin(t * 16) > 0 ? 1 : 0;
          P0(g, bx, by, hx('#f8d84a')); P0(g, bx - 1, by - flap, hx('#ff9438')); P0(g, bx + 1, by - flap, hx('#ff9438'));
        }

        // Immediate tap splashes right at every tap point!
        for (const q of taps) splash(t, q.t, q.x, q.y, 14, 1.15, q.seq * 17 + 3);

        // Live atmosphere: Rain / Dusk fireflies / Hot Spring steam & petals / Cloud Wallow sparkles
        if (!leg && weatherK === 'Rain') {
          const rc = mix(L.sky[4], WHITE, 0.4);
          for (let k = 0; k < 18; k++) {
            const rx = (hash(k, 1, seed) * n + t * 5) % n, ry = (hash(k, 2, seed) * n + t * 24) % n;
            P0(g, rx, ry, rc); P0(g, rx - 1, ry + 1, rc);
          }
          const rk = Math.floor(t * 4);
          drawRing(g, 8 + (rk * 13) % 34, MUD0 + 6 + (rk * 7) % 18, 1 + (t * 4 - rk) * 3, 0.5 + (t * 4 - rk) * 1.2, wet[2], 12, true);
        } else if (!leg && weatherK === 'Dusk') {
          for (let k = 0; k < 6; k++) {
            const fx = (hash(k, 1, seed) * n + Math.sin(t + k) * 3) % n, fy = FT + hash(k, 2, seed) * 10 + Math.cos(t * 1.4 + k);
            if (Math.sin(t * 4 + k) > 0) P0(g, fx, fy, hx('#ffe688'));
          }
        } else if (leg && leg.id === 0) {
          // Rising steam wisps + snow/petals/leaves
          for (let k = 0; k < 9; k++) {
            const sy = n - 3 - ((t * 6.5 + k * 5.2) % 32);
            const sx = 5 + k * 5 + Math.sin(sy * 0.35 + t * 2 + k) * 1.8;
            mixPut(g, sx, sy, steamCol, 0.7); mixPut(g, sx + 1, sy, steamCol, 0.45);
            mixPut(g, sx, sy - 1, steamCol, 0.5); mixPut(g, sx - 1, sy - 2, steamCol, 0.3);
          }
          const fc = hSeasonK === 'Snow' ? WHITE : hSeasonK === 'Autumn' ? hx('#e6582c') : hx('#fbc2d4');
          for (let k = 0; k < 9; k++) {
            const px = (hash(k, 1, legSeed) * n + t * 3 + Math.sin(t * 2 + k) * 2) % n;
            const py = (hash(k, 2, legSeed) * n + t * 5.5) % n;
            P0(g, px, py, fc);
          }
        } else if (leg && leg.id === 1) {
          for (let k = 0; k < 8; k++) {
            const sx = (hash(k, 1, legSeed) * n + t * 3) % n, sy = MUD0 + hash(k, 2, legSeed) * 22;
            if (Math.sin(t * 5 + k * 2) > 0.3) P0(g, sx, sy, wingCol[2]);
          }
        } else if (leg && leg.id === 2) {
          // Rising white-hot foundry sparks drifting upward from the molten crucible!
          const sc = fe < 1.6 ? 18 : 11;
          for (let k = 0; k < sc; k++) {
            const sx = (hash(k, 1, legSeed) * n + Math.sin(t * 2.6 + k * 1.9) * 3.5 + n) % n;
            const sy = n - 2 - ((hash(k, 2, legSeed) * n + t * (fe < 1.6 ? 14 : 8.5)) % (n - 2));
            P0(g, sx, sy, k % 3 === 0 ? magmaCol[4] : magmaCol[3]);
          }
        }
        // Extra Sty Prop & Wallow Detail + Rare Find overlays on standard Muddy Pigs
        if (!leg) {
          if (styPropK === 'Wood Trough') {
            rect(g, 3, MUD0 - 3, 9, 4, ink); rect(g, 4, MUD0 - 2, 7, 2, hx('#8c5e34')); rect(g, 4, MUD0 - 2, 7, 1, hx('#b6844c'));
          } else if (styPropK === 'Straw Bale') {
            rect(g, 3, MUD0 - 4, 8, 5, ink); rect(g, 4, MUD0 - 3, 6, 3, hx('#d8b048')); put(g, 6, MUD0 - 2, hx('#9c7022')); put(g, 8, MUD0 - 2, hx('#9c7022'));
          } else if (styPropK === 'Pumpkin') {
            K.ell(g, 6, MUD0 - 2, 3.2, 2.5, ink); K.ell(g, 6, MUD0 - 2, 2.4, 1.8, (x, y, nx, ny) => ny < 0 ? hx('#f48c2c') : hx('#c8541c')); put(g, 6, MUD0 - 4, hx('#427c34'));
          } else if (styPropK === 'Watering Can') {
            rect(g, 4, MUD0 - 4, 5, 4, ink); rect(g, 5, MUD0 - 3, 3, 2, hx('#448ca8')); X.line(g, 8, MUD0 - 2, 10, MUD0 - 4, hx('#74bcd4'));
          }
          if (walDetK === 'Mud Bubbles') {
            for (let b = 0; b < 3; b++) {
              const bp = (t * 0.7 + b * 0.33) % 1, bx = 12 + b * 13, by = MUD0 + 12 + (b & 1) * 4;
              if (bp < 0.75) { rect(g, bx - 1, by - 1, 3, 2, M[3]); put(g, bx, by - 1, M[4]); }
              else { put(g, bx - 2, by, M[4]); put(g, bx + 2, by, M[4]); }
            }
          } else if (walDetK === 'Dragonfly') {
            const dx = Math.round(25 + Math.sin(t * 1.9) * 14), dy = Math.round(MUD0 - 3 + Math.cos(t * 2.8) * 3.5), wf = Math.floor(t * 12) & 1;
            X.line(g, dx - 2, dy, dx + 2, dy, hx('#2894cc')); put(g, dx + 2, dy, hx('#6ce4f8'));
            put(g, dx, dy - 1 - wf, hx('#d4f4ff')); put(g, dx - 1, dy + 1 + wf, hx('#d4f4ff'));
          } else if (walDetK === 'Apple Float') {
            const ax = Math.round(41 + Math.sin(t * 1.3) * 1.5), ay = Math.round(MUD0 + 14 + Math.cos(t * 2.1) * 0.7);
            K.ell(g, ax, ay, 2.4, 2.1, ink); K.ell(g, ax, ay, 1.7, 1.4, (x, y, nx, ny) => ny < 0 ? hx('#ec443c') : hx('#a62024')); put(g, ax, ay - 2, hx('#4a8c38'));
          } else if (walDetK === 'Reed Tuft') {
            for (let k = 0; k < 3; k++) {
              const rx = 43 + k * 2, sway = Math.round(Math.sin(t * 2.2 + k) * 0.8);
              X.line(g, rx, MUD0 + 3, rx + sway, MUD0 - 5 + k, hx('#3a6e38'));
              put(g, rx + sway, MUD0 - 5 + k, hx('#6a3c24'));
            }
          }
          if (rf.tier === 1) {
            // Rare · Golden Truffle gleaming on the foreground mud bank with rising aroma sparks
            const tx = n - 7, ty = n - 5;
            K.ell(g, tx, ty, 3.6, 2.8, ink);
            K.ell(g, tx, ty, 2.7, 2.0, (x, y, nx, ny) => ((x + y) & 1) ? hx('#e6a828') : hx('#ffd654'));
            put(g, tx - 1, ty - 1, WHITE);
            const sa = (t * 0.7) % 1;
            put(g, Math.round(tx + Math.sin(t * 4)), Math.round(ty - 3 - sa * 8), hx('#fff4a8'));
          } else if (rf.tier === 2) {
            // Secret · Curious Frog perched by the mud bank hopping playfully
            const hp = (t * 0.55) % 1, hop = hp < 0.35 ? Math.sin(hp / 0.35 * Math.PI) * 5 : 0;
            const fx = Math.round(7 + (hp < 0.35 ? hp * 8 : 0)), fy = Math.round(n - 5 - hop);
            rect(g, fx - 3, fy - 2, 7, 4, ink);
            rect(g, fx - 2, fy - 1, 5, 2, hx('#4ca848'));
            put(g, fx - 1, fy - 2, hx('#76d464')); put(g, fx + 1, fy - 2, hx('#76d464'));
            put(g, fx - 1, fy - 2, hx('#fff088')); put(g, fx + 1, fy - 2, hx('#fff088')); // big frog eyes
            put(g, fx, fy + 1, hx('#bce888')); // throat
          }
        }
      };
    },
  });

  // ---------------------------------------------------------------- Sheepdog
  function sheepS(L, o) {
    const { x, y, dir, C } = o, rx = 4.2, ry = 3, legL = 2, bx = x, by = y - legL - ry + 0.5, LV = o.LV;
    if (o.hover) {
      // Sleek aerodynamic anti-grav composite hover-shell with crisp air-gap above its glowing ion ring!
      const ion = o.hover;
      // Glowing compact under-hull ion thruster nozzle (leaves clean floating air-gap above deck ring!)
      put(L, Math.round(bx - 1), Math.round(by + ry - 0.3), ion[2]);
      put(L, Math.round(bx), Math.round(by + ry - 0.3), ion[3]);
      put(L, Math.round(bx + 1), Math.round(by + ry - 0.3), ion[2]);
      // Aerodynamic teardrop composite fuselage
      rell(L, bx, by, rx + 0.5, ry - 0.3, 0, (px, py, u, v) => {
        if (v < -0.52 && Math.abs(u) < 0.72) return C.wool[3]; // razor-sharp specular canopy ridge
        if (Math.abs(v - 0.12) < 0.22) return ion[2]; // glowing lateral ion trim band
        if (v > 0.55) return C.wool[0];
        return u * LV - v * 0.6 > 0.15 ? C.wool[2] : C.wool[1];
      });
      // Rear aerodynamic stabilizer fin
      put(L, Math.round(bx - dir * (rx + 0.5)), Math.round(by - 1.5), C.wool[2]);
      put(L, Math.round(bx - dir * (rx + 1.2)), Math.round(by - 2.0), ion[2]);
      // Sleek visor pod head
      const gz = o.graze || 0, hX = bx + dir * (rx + 0.2), hY = by - ry * 0.45 + gz * 1.4;
      rell(L, hX, hY, 1.9, 1.3, dir * (0.2 + gz * 0.5), (px, py, u, v) => (v < -0.25 ? C.wool[3] : C.face[1]));
      put(L, Math.round(hX + dir * 0.4 - 0.5), Math.round(hY - 0.4), C.eye);
      put(L, Math.round(hX + dir * 1.3 - 0.5), Math.round(hY - 0.4), ion[3]);
      return;
    }
    const tr = o.step >= 0 ? Math.sin(o.step * TAU) : 0;
    const legAt = (fx, ph, far) => {
      const lx = Math.round(bx + dir * fx), sw = Math.round(tr * (ph ? 1 : -1));
      for (let j = 0; j <= legL; j++) put(L, lx + (j === legL ? sw * dir : 0), Math.round(by + ry - 0.5) + j, far ? C.leg[0] : C.leg[1]);
    };
    legAt(rx * 0.5 - 1, 1, 1); legAt(-rx * 0.55 - 1, 0, 1);
    const shade = (px, py) => {
      const nx = (px + 0.5 - bx) / rx, ny = (py + 0.5 - by) / ry, l = nx * LV - ny * 0.8 + 0.25;
      let k = l > 0.85 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0;
      if (o.spotted && hash((px - Math.round(bx) + 10) >> 1, (py - Math.round(by) + 10) >> 1, o.id + 4) < 0.24) return C.face[1];
      if (k > 0 && hash(px - Math.round(bx), py - Math.round(by), o.id) < 0.14) k--;
      return C.wool[k];
    };
    put(L, Math.round(bx - dir * (rx + 0.4)), Math.round(by - 0.5), C.wool[1]);
    rell(L, bx, by, rx, ry, 0, shade);
    for (let k = 0; k < 7; k++) {
      const f = Math.PI * (1.05 + k / 6 * 0.9), px = bx + Math.cos(f) * rx * 0.85, py = by + Math.sin(f) * ry * 0.8;
      K.ell(L, px, py, 1.3, 1.2, (qx, qy) => shade(qx, qy));
    }
    legAt(rx * 0.5, 0, 0); legAt(-rx * 0.55, 1, 0);
    const gz = o.graze || 0, hX = bx + dir * (rx + 0.3 + gz * 0.2), hY = by - ry * 0.55 + gz * (ry + 1.2);
    rell(L, hX, hY, 1.9, 1.35, dir * (0.25 + gz * 0.9), (px, py, u, v) => (u * dir > 0.3 || v < -0.3 ? C.face[2] : C.face[1]));
    put(L, Math.round(hX - dir * 1.4 - 0.5), Math.round(hY - 1.2 + gz * 0.6), C.face[0]);
    put(L, Math.round(hX - dir * 2.2 - 0.5), Math.round(hY - 0.8 + gz * 0.6), C.face[0]);
    if (o.horns) { put(L, Math.round(hX - dir * 0.8), Math.round(hY - 2), C.wool[2]); put(L, Math.round(hX - dir * 1.6), Math.round(hY - 1.5), C.wool[1]); }
    put(L, Math.round(hX + dir * 0.2 - 0.5), Math.round(hY - 0.6 + gz * 0.4), C.eye);
  }

  function dogS(L, o) {
    const { x, y, dir, C } = o, D = C.dark, Wt = C.white, run = o.pose === 'run';
    const Wx = u => x + dir * u;
    const e = Math.sin((o.ph || 0) * TAU), ext = (e + 1) / 2, cr = o.creep || 0;
    const by = run ? y - 4.4 + Math.abs(e) * 0.4 : y - 2.9, bc = Wx(-0.4);
    const leg = (u0, y0, u1, y1, c) => stroke(L, Wx(u0), y0, Wx(u1), y1, 1, c);
    const foot = (u, yy, c) => { P0(L, Wx(u), yy, c); P0(L, Wx(u) + dir, yy, c); };
    const legC = C.tan ? C.tan[0] : Wt[0], legN = C.tan ? C.tan[1] : Wt[1];
    if (o.hover) {
      // Aerodynamic anti-grav hover-hound skids & glowing ion propulsion pods!
      const ion = o.hover;
      stroke(L, Wx(-4.6), by + 2.2, Wx(-7.2), by + 3.2, 1, Wt[1]);
      stroke(L, Wx(3.8), by + 2.2, Wx(6.8), by + 3.0, 1, Wt[2]);
      for (let q = -1; q <= 1; q++) {
        P0(L, Wx(-6.2 + q), by + 3.4, q === 0 ? ion[3] : ion[2]);
        P0(L, Wx(5.6 + q), by + 3.2, q === 0 ? ion[3] : ion[2]);
      }
    } else if (run) {
      leg(3.6, by + 1, lerp(1.6, 7.2, ext), y - (1 - ext) * 1.2, legC); foot(lerp(1.6, 7.2, ext), y - (1 - ext) * 1.2, legC);
      leg(-4, by + 1, lerp(-1.6, -8.6, 1 - ext), y - ext, D[0]); foot(lerp(-1.6, -8.6, 1 - ext) - 1, y - ext, legC);
    } else {
      leg(4.2, y - 1.6, 8.2 + cr * 0.6, y, legC); foot(8.2 + cr * 0.6, y, legC);
      P0(L, Wx(-7.2), y, legC);
    }
    const wag = o.wag || 0;
    const tl = run ? [[-6.2, by - 0.8], [-8.6, by - 0.4], [-10.6, by + 0.3 + wag * 0.6]] : [[-6.4, by - 0.4], [-8.4, by + 0.8], [-10.2, y - 0.6 + wag]];
    for (let j = 0; j <= 8; j++) {
      const u = j / 8, a = u < 0.5 ? tl[0] : tl[1], b = u < 0.5 ? tl[1] : tl[2], v = u < 0.5 ? u * 2 : u * 2 - 1;
      const px = lerp(a[0], b[0], v), py = lerp(a[1], b[1], v), r = lerp(1.2, 0.7, u);
      K.ell(L, Wx(px), py, r, r, o.hover && u > 0.62 ? o.hover[3] : u > 0.72 ? Wt[2] : C.merle && hash(j, 1, 7) < 0.4 ? D[2] : D[u < 0.3 ? 1 : 0]);
    }
    rell(L, bc, by, 6.2, run ? 2.2 : 2.4, 0, (px, py, u, v) => {
      const f = u * dir;
      if (o.hover && Math.abs(v) < 0.24 && f > -0.65 && f < 0.55) return o.hover[2]; // sleek lateral ion trim stripe
      if (f > 0.62 && v > -0.35) return Wt[v > 0.4 ? 0 : 1];
      if (C.tan && v > 0.5 && f > -0.2) return C.tan[0];
      const k = v < -0.5 ? 2 : v > 0.55 ? 0 : 1;
      return C.merle && hash(px, py, 5) < 0.32 ? D[Math.min(2, k + 1)] : D[k];
    });
    if (!run && !o.hover) K.ell(L, Wx(-4.4), y - 2.4, 2.3, 2.1, (px, py, nx, ny) => (ny < -0.45 ? D[2] : C.merle && hash(px, py, 6) < 0.3 ? D[2] : D[1]));
    K.ell(L, Wx(5.2), by - 0.6, 1.2, 2.5, (px, py, nx, ny) => (o.hover && Math.abs(ny) < 0.3 ? o.hover[3] : ny < -0.3 ? Wt[2] : Wt[1]));
    if (!o.hover) {
      if (run) {
        leg(4.2, by + 1.2, lerp(2.4, 8.4, 1 - ext), y - ext * 1.1, legN); foot(lerp(2.4, 8.4, 1 - ext), y - ext * 1.1, Wt[2]);
        leg(-4.4, by + 0.8, lerp(-2.2, -9.4, ext), y - (1 - ext), D[1]); foot(lerp(-2.2, -9.4, ext) - 1, y - (1 - ext), Wt[1]);
      } else {
        leg(4.6, y - 1.4, 9 + cr, y, legN); foot(9 + cr, y, Wt[2]); P0(L, Wx(8 + cr), y - 1, legN);
        stroke(L, Wx(-4.4), y - 1, Wx(-7.6), y, 1, D[1]); foot(-8, y, Wt[1]);
      }
    }
    const hX = Wx(run ? 7.8 : 8), hY = run ? by - 0.9 : y - 4.2;
    rell(L, hX, hY, 2.4, 1.9, 0, (px, py, u, v) => {
      const f = u * dir;
      if (f > 0.5 && v < 0.2 && v > -0.85) return Wt[2];
      if (C.tan && v > 0.3 && f < 0.2) return C.tan[1];
      return v < -0.45 ? D[2] : D[1];
    });
    rell(L, hX + dir * 2.4, hY + 0.6, 1.8, 1.1, 0, (px, py, u, v) => (v < -0.2 ? Wt[2] : Wt[1]));
    P0(L, hX + dir * 3.9, hY + 0.2, D[0]); P0(L, hX + dir * 3.9, hY + 0.9, D[0]);
    const ef = run ? 1.6 : o.ear ? 1 : 0;
    poly(L, [[hX - dir * 2.6, hY - 0.8], [hX - dir * 0.8, hY - 1.4], [hX - dir * (2.4 + ef * 0.8), hY - 4.6 + ef * 0.6]], D[0]);
    poly(L, [[hX - dir * 1.4, hY - 1.0], [hX + dir * 0.8, hY - 1.6], [hX - dir * (0.4 + ef), hY - 5.2 + ef]], D[1]);
    P0(L, hX - dir * (0.4 + ef), hY - 4.6 + ef, o.hover ? o.hover[3] : D[2]); P0(L, hX - dir * (0.1 + ef * 0.5), hY - 2.6 + ef * 0.5, C.tan ? C.tan[1] : Wt[0]);
    P0(L, hX + dir * 0.9, hY - 0.6, C.eye);
    if (o.hover) P0(L, hX + dir * 1.9, hY - 0.6, o.hover[3]);
  }

  const WOOL = { White: '#8c8a92 #c6c0b8 #e8e2d4 #fffaee', Cream: '#8a7e70 #c0b29a #e2d6bc #f8eed8', Black: '#161620 #282838 #424256 #686880' };
  const FACES = { White: ['#9a8a80 #c4b2a4 #e2d4c6', '#2a2024 #9a8a80'], Black: ['#1c1618 #2e2628 #4a3e3e', '#c8b8a8 #2e2628'], Brown: ['#3e2a20 #6a4a36 #8e6a4e', '#2a2024 #6a4a36'] };
  const DOGS = {
    Border: { dark: '#12121a #22222e #3e4258', white: '#a8a8b4 #dcdad4 #f8f6ee', eye: '#e0a040' },
    'Red Collie': { dark: '#3a1c12 #5e2e1a #864a2c', white: '#b0a8a0 #e0dad0 #faf4ea', eye: '#e0a040' },
    Tricolour: { dark: '#12121a #22222e #3e4258', white: '#a8a8b4 #dcdad4 #f8f6ee', tan: '#8a5426 #b8783a', eye: '#e0a040' },
    'Blue Merle': { dark: '#2c3038 #50586a #8a94a6', white: '#a8a8b4 #dcdad4 #f8f6ee', merle: 1, eye: '#72c8f4' },
  };

  add({
    name: 'Sheepdog', countTraits: ["Collar","Hillside","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to whistle the dog to sprint and crouch there, or drag across the grass to actively flank and herd the sheep.',
    recipe: 'A working sheepdog creeping low across varied hillside pastures (Stone Wall, Highland, Meadow, Misty Moor) to flank three lively sheep. Tap to whistle the dog to dash over, or drag to steer the dog and herd the flock live. 1/400 Legendary editions transform the trial into Starlight Flock, Ember Hound, or Maglev Flock.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Sheepdog', ['Starlight Flock', 'Ember Hound', 'Maglev Flock']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const dogK = wpickH(R, g, 'Border', [['Border', 32], ['Red Collie', 24], ['Tricolour', 24], ['Blue Merle', 20]]);
      const flockK = wpickH(R, g, 'White-faced', [['White-faced', 26], ['Black-faced', 26], ['Spotted', 26], ['Black Sheep', 22]]);
      const pastureK = wpickH(R, g, 'Stone Wall', [['Stone Wall', 28], ['Highland', 26], ['Meadow', 24], ['Misty Moor', 22]]);
      const timeK = wpickH(R, g, 'Sunny', [['Sunny', 28], ['Golden', 26], ['Morning', 24], ['Evening', 22]]);
      const seed = R.int(1, 9999);

      let cosmosK = '', glowK = '', gateK = '', flameK = '', fleeceK = '', eSkyK = '', chassisK = '', thrusterK = '', deckK = '';
      let rf = { tier: 0, label: 'None', R: null };
      let hillVisK = 'Open Moor', colVisK = 'None';
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          cosmosK = wpick(LR, [['Nebula', 35], ['Aurora', 35], ['Eclipse', 30]]);
          glowK = wpick(LR, [['Silver', 40], ['Gold', 30], ['Rose', 30]]);
          gateK = wpick(LR, [['Moon Arch', 35], ['Standing Stones', 35], ['Star Bridge', 30]]);
          T(g, 'Cosmos', cosmosK); T(g, 'Glow', glowK); T(g, 'Gate', gateK);
        } else if (leg.id === 1) {
          flameK = wpick(LR, [['Amber', 40], ['Crimson', 35], ['Blue Fire', 25]]);
          fleeceK = wpick(LR, [['Golden', 35], ['Smoke', 35], ['Ivory', 30]]);
          eSkyK = wpick(LR, [['Ember Storm', 35], ['Blood Moon', 35], ['Volcano Peak', 30]]);
          T(g, 'Flame', flameK); T(g, 'Fleece', fleeceK); T(g, 'Sky', eSkyK);
        } else {
          chassisK = wpick(LR, [['Aero Pearl', 40], ['Stealth Carbon', 35], ['Apex Titanium', 25]]);
          thrusterK = wpick(LR, [['Ion Blue', 40], ['Plasma Cyan', 35], ['Hyper Violet', 25]]);
          deckK = wpick(LR, [['Orbital Deck', 35], ['Skyline Pad', 35], ['Maglev Canyon', 30]]);
          T(g, 'Chassis', chassisK); T(g, 'Thruster', thrusterK); T(g, 'Deck', deckK);
        }
      } else {
        rf = rareOf(g, 'Sheepdog', 'Golden Fleece', 'Red Fox');
        const E = extraOf(g, 'Sheepdog');
        hillVisK = g.home ? 'Open Moor' : wpick(E, [['Open Moor', 24], ['Croft Cottage', 22], ['Windmill', 20], ['Standing Stone', 18], ['Pine Copse', 16]]);
        colVisK = g.home ? 'None' : wpick(E, [['None', 24], ['Red Bandana', 22], ['Blue Bandana', 20], ['Gold Bell', 18], ['Plaid Scarf', 16]]);
        T(g, 'Rare Find', rf.label);
        T(g, 'Dog', dogK); T(g, 'Flock', flockK); T(g, 'Pasture', pastureK); T(g, 'Time', timeK);
        T(g, 'Hillside', hillVisK); T(g, 'Collar', colVisK);
      }

      const legSeed = leg ? leg.R.int(1, 9999) : seed;
      const L = light(timeK);
      const sun = -1, LV = 0.55;
      const hor = g.home ? 7 : (leg ? leg.R.int(6, 9) : R.int(5, 8)), WT = 17, WB = 23;
      const GX0 = g.home ? 30 : (leg ? leg.R.int(12, 30) : R.int(8, 32)), GX1 = GX0 + 9, GM = (GX0 + GX1) / 2;

      // ---- Palettes
      let ink, grass, stone, wood, SC, SCBlack, DC, accentCol, trailCol, stars = [], ionCol = null, deckBg;

      if (!leg) {
        ink = hx('#18201a');
        grass = under(ramp(pastureK === 'Highland' ? '#262e22 #3c462e #56623a #76804a #9aa262' : GRASS), L);
        stone = under(ramp('#34363a #545450 #767264 #989080 #bcb2a0'), L);
        wood = under(ramp('#2e2018 #4a3424 #6c5034 #8e6e48 #b0905e'), L);
        const fc = FACES[flockK === 'Black-faced' ? 'Black' : flockK === 'Spotted' ? 'Brown' : 'White'];
        SC = { wool: under(ramp(WOOL[g.home ? 'White' : R.pick(['White', 'White', 'Cream'])]), L), face: under(ramp(fc[0]), L), leg: under(ramp(fc[1]), L), eye: hx('#140c10') };
        SCBlack = { wool: under(ramp(WOOL.Black), L), face: under(ramp(FACES.Black[0]), L), leg: under(ramp(FACES.Black[1]), L), eye: hx('#f0d884') };
        const dg = DOGS[dogK];
        DC = { dark: under(ramp(dg.dark), L), white: under(ramp(dg.white), L), tan: dg.tan && under(ramp(dg.tan), L), merle: dg.merle, eye: hx(dg.eye) };
        accentCol = hx('#fff4cc'); trailCol = grass[4];
      } else if (leg.id === 0) {
        // Starlight Flock
        ink = hx('#080b20');
        const gl = glowK === 'Gold' ? ramp('#6c4e20 #c49844 #f4d074 #fff4c8') : glowK === 'Rose' ? ramp('#6c2e48 #b85c7e #f09cb8 #ffe0ec') : ramp('#4868a0 #86b0e4 #c4e0fc #f4faff');
        grass = ramp('#090e26 #10183a #192452 #263670 #3c5092');
        stone = ramp('#121834 #222c52 #3a4878 #6274a8 #9eb2dc');
        wood = gl;
        SC = { wool: gl, face: ramp('#1e2852 #3c4e86 #7288be'), leg: ramp('#24305c #5a72aa'), eye: gl[3] };
        DC = { dark: ramp('#0c1230 #1a2654 #324482'), white: ramp(glowK === 'Gold' ? '#a47e34 #e8c05c #fff4c0' : glowK === 'Rose' ? '#9e4c6e #e48caa #ffdce8' : '#6c96cc #b4d8f8 #f4faff'), eye: gl[3] };
        accentCol = gl[3]; trailCol = gl[2];
      } else if (leg.id === 1) {
        // Ember Hound
        ink = hx('#140a12');
        const fl = flameK === 'Blue Fire' ? ramp('#1a3874 #2c74c8 #66c4f8 #d4f4ff') : flameK === 'Crimson' ? ramp('#5e1420 #b82636 #f25c54 #ffc098') : ramp('#6e2412 #c8521c #f89834 #ffe688');
        grass = ramp('#140e18 #241824 #3a242e #563238 #7a4440');
        stone = ramp('#120c14 #221822 #382834 #543e48 #7a585c');
        wood = ramp('#1a1016 #301c22 #4c2c30 #72403c #9e5a48');
        const flc = fleeceK === 'Golden' ? ramp('#5c3812 #a86820 #e8a83c #ffe688') : fleeceK === 'Smoke' ? ramp('#1e1a24 #3a3442 #685c68 #f49a52') : ramp('#5a4648 #9a7e78 #dcc0b0 #fff0d8');
        SC = { wool: flc, face: ramp('#1e1418 #3a282c #684644'), leg: ramp('#1e1418 #4a3030'), eye: fl[3] };
        DC = { dark: ramp('#140e16 #261a24 #462e36'), white: [fl[1], fl[2], fl[3]], eye: fl[3] };
        accentCol = fl[3]; trailCol = fl[2];
      } else {
        // Maglev Flock: Futuristic Anti-Grav Hover Tech (aerodynamic composite shells + glowing blue ion thruster rings!)
        ink = hx('#090e20');
        ionCol = thrusterK === 'Plasma Cyan' ? ramp('#0a3852 #1488b4 #38e4ff #d8fcff')
          : thrusterK === 'Hyper Violet' ? ramp('#261058 #6c28cc #b866ff #f2d4ff')
          : ramp('#0c286a #1e66dc #52b4ff #d2f4ff');
        deckBg = deckK === 'Skyline Pad' ? ramp('#0b1228 #142042 #223462 #365088')
          : deckK === 'Maglev Canyon' ? ramp('#101628 #1c2640 #2e3c5e #485b82')
          : ramp('#060b1e #0b1534 #132450 #203874');
        grass = deckK === 'Maglev Canyon' ? ramp('#141c30 #1e2a44 #2a3a5c #3c527a #5874a4')
          : ramp('#0e162a #16223c #203052 #30446e #4c6696');
        stone = chassisK === 'Stealth Carbon' ? ramp('#101626 #1c263e #2c3c5c #4a6088 #829ec4')
          : ramp('#36445c #5a6c88 #8ea2be #c6d6e8 #f2f8ff');
        wood = ionCol;
        const shShell = chassisK === 'Stealth Carbon' ? ramp('#141e34 #263658 #46608c #92b6e2')
          : chassisK === 'Apex Titanium' ? ramp('#2c3c56 #566e92 #96b0d0 #e6f2fc')
          : ramp('#465a7a #849cb8 #c8daec #f6fbff');
        const dgDark = chassisK === 'Aero Pearl' ? ramp('#22304c #445a80 #86a0c4')
          : chassisK === 'Apex Titanium' ? ramp('#1c283e #384e72 #6c88b0')
          : ramp('#0e1426 #1c2844 #364a72');
        const dgLight = chassisK === 'Stealth Carbon' ? ramp('#3c527a #7896c0 #cce2f8') : ramp('#7c94b4 #c2d6ea #f8fcff');
        SC = { wool: shShell, face: ramp('#10182e #223254 #44608c'), leg: [ionCol[1], ionCol[2]], eye: ionCol[3] };
        DC = { dark: dgDark, white: dgLight, eye: ionCol[3] };
        accentCol = ionCol[3]; trailCol = ionCol[2];
      }

      // ---- Precompute static background
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const skyOnly = new Uint32Array(n * n);

      if (!leg) {
        K.bands(g0, 0, hor + 4, L.sky);
        if (timeK === 'Evening') put(g0, 38, 3, hx('#fff4d0'));
        skyOnly.set(bg);
        const far = L.far.map(c => mix(c, L.haze, 0.45)), mid = grass.map(c => mix(c, L.haze, 0.25));
        for (let x = 0; x < n; x++) {
          const peak = pastureK === 'Highland' ? -3.5 * Math.sin((x / n) * Math.PI) : 0;
          const h1 = Math.round(hor + peak + 1.5 * Math.sin(x * 0.07 + seed) + Math.sin(x * 0.17 + seed * 0.3));
          const h2 = Math.round(hor + 4 + 1.2 * Math.sin(x * 0.1 + seed * 2) + x * 0.04);
          for (let y = Math.max(0, h1); y < WB; y++) {
            let c = y < h2 ? (y === h1 ? far[1] : far[0]) : y === h2 ? mid[4] : mid[y - h2 < 3 ? 3 : 2];
            if (pastureK === 'Highland' && y >= h2 && hash(x >> 1, y, seed + 11) < 0.22) c = mix(hx('#6a3e74'), L.haze, 0.25);
            if (y > h1 && y < h2 && (y - h1 + Math.floor(x * 0.15 + seed)) % 5 === 0) c = mix(far[0], stone[1], 0.35);
            if (y >= WT) c = mid[y - WT < 2 ? 2 : 3];
            bg[y * n + x] = c;
          }
        }
        if (pastureK === 'Meadow') {
          // Distant red-roofed farmhouse on the far ridge
          const fx = GX0 > 22 ? 8 : 36, fy = hor + 2;
          rect(g0, fx, fy, 6, 4, hx('#e6dfd2')); rect(g0, fx - 1, fy - 2, 8, 2, hx('#a83c32'));
          put(g0, fx + 2, fy + 1, hx('#44546e')); put(g0, fx + 4, fy - 3, hx('#7c6e66'));
        } else {
          const tx = R.range(4, 44), ty = hor + 1;
          rect(g0, Math.round(tx), Math.round(ty), 1, 3, mix(wood[0], L.haze, 0.4));
          K.ell(g0, tx + 0.5, ty - 1, 3, 2.4, (x, y, nx, ny) => mix(nx * sun - ny > 0.3 ? grass[2] : grass[1], L.haze, 0.35));
        }
        // Hillside grass + worn path + heather/wildflowers
        for (let y = WB; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = y - WB, h = hash(x >> 1, y, seed);
          let c = dd < 2 ? grass[1] : h < 0.12 ? grass[2] : h > 0.9 ? grass[4] : grass[3];
          if (((x + (y >> 1) * 3) >> 2) % 5 === 0 && h < 0.5 && dd > 3) c = grass[2];
          const pc = GM - (y - WB) * 0.5, pw = 2.5 + dd * 0.15;
          if (Math.abs(x + 0.5 - pc) < pw && dd > 0) c = Math.abs(x + 0.5 - pc) > pw - 1 ? grass[2] : hash(x, y, 3) < 0.5 ? mix(grass[3], hx('#a89468'), 0.45) : mix(grass[3], hx('#a89468'), 0.3);
          if (pastureK === 'Meadow' && hash(x, y, seed + 19) < 0.014 && dd > 2) c = mix(hash(x, y, 2) < 0.6 ? hx('#f2d44a') : hx('#f6f0e0'), L.key, 0.25);
          if (pastureK === 'Highland' && hash(x, y, seed + 23) < 0.045 && dd > 2) c = mix(hx('#864c8e'), L.amb, L.sh);
          bg[y * n + x] = c;
        }
      } else if (leg.id === 0) {
        // Starlight Flock background (fill sky down through WB so gate opening is lit night sky, never black!)
        K.bands(g0, 0, WB, ramp('#050718 #0a0f2c #141c46 #202a60'));
        if (cosmosK === 'Nebula') {
          for (let y = 0; y < WB; y++) for (let x = 0; x < n; x++) {
            const band = Math.exp(-Math.pow((y - (2 + x * 0.22)) / 3.8, 2));
            if (band > 0.2) bg[y * n + x] = mix(bg[y * n + x], x % 3 === 0 ? hx('#9648a8') : hx('#5264c4'), band * 0.55);
          }
        } else if (cosmosK === 'Eclipse') {
          const ex = GM, ey = 7;
          K.glow(g0, ex, ey, 9, accentCol, 4, 0.5);
          K.ell(g0, ex, ey, 3.8, 3.8, accentCol);
          K.ell(g0, ex, ey, 3.0, 3.0, hx('#070a1c'));
        }
        for (let k = 0; k < 28; k++) stars.push([leg.R.int(1, n - 2), leg.R.int(1, WT - 2), leg.R.range(0, TAU)]);
        skyOnly.set(bg);
        for (let y = WB; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = y - WB;
          let c = grass[dd < 3 ? 0 : dd < 12 ? 1 : 2];
          if (hash(x, y, legSeed) < 0.022) c = trailCol;
          bg[y * n + x] = c;
        }
      } else if (leg.id === 1) {
        // Ember Hound background (fill sky down through WB so gate opening shows fiery horizon glow!)
        const skyE = flameK === 'Blue Fire' ? ramp('#0a1026 #142246 #224478 #4886c4 #9cd8f8') : ramp('#120a18 #281222 #5c1e28 #a83c26 #ec8234');
        K.bands(g0, 0, WB, skyE);
        if (eSkyK === 'Blood Moon') {
          K.glow(g0, 12, 7, 10, accentCol, 3, 0.45);
          K.ell(g0, 12, 7, 4.2, 4.2, trailCol);
        } else if (eSkyK === 'Volcano Peak') {
          poly(g0, [[2, WT], [14, 4], [18, 4], [30, WT]], hx('#1c1018'));
          rect(g0, 14, 4, 4, 2, accentCol);
        }
        skyOnly.set(bg);
        for (let y = WB; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = y - WB, h = hash(x >> 1, y, legSeed);
          bg[y * n + x] = grass[dd < 2 ? 0 : h < 0.25 ? 1 : h > 0.85 ? 3 : 2];
        }
      } else {
        // Maglev Flock background: futuristic orbital twilight sky + Orbital Deck / Skyline Pad / Maglev Canyon!
        K.bands(g0, 0, WB, deckBg);
        for (let k = 0; k < 10; k++) stars.push([leg.R.int(1, n - 2), leg.R.int(1, WT - 7), leg.R.range(0, TAU)]);
        if (deckK === 'Orbital Deck') {
          // Huge glowing planetary ring arc sweeping across upper sky!
          drawRing(g0, n * 0.65, WT + 4, 28, 12, ionCol[1], 72, false);
          drawRing(g0, n * 0.65, WT + 4, 26, 11, ionCol[2], 64, true);
          K.ell(g0, 11, 6, 3.6, 3.6, (px, py, nx, ny) => nx < -0.15 ? ionCol[3] : nx < 0.35 ? ionCol[1] : deckBg[1]);
        } else if (deckK === 'Skyline Pad') {
          // Sleek dark-indigo futuristic mega-city spires with clean rim-glow & crisp spire beacons!
          for (let x = 0; x < n; x++) { mixPut(g0, x, WT - 1, ionCol[1], 0.45); mixPut(g0, x, WT - 2, ionCol[1], 0.25); }
          for (const [sx, sw, sh] of [[2, 5, 10], [9, 4, 7], [16, 6, 12], [27, 5, 8], [36, 7, 13], [44, 5, 9]]) {
            rect(g0, sx, WT - sh, sw, sh, deckBg[0]);
            for (let y = WT - sh; y < WT; y++) put(g0, sx, y, mix(deckBg[1], ionCol[1], 0.35));
            put(g0, sx + (sw >> 1), WT - sh - 1, ionCol[3]);
            put(g0, sx + 2, WT - sh + 2, ionCol[2]);
          }
        } else {
          // Maglev Canyon: terraced aerospace canyon mesas & illuminated hover beacons
          for (let x = 0; x < n; x++) {
            const mh = Math.round(WT - 3 - Math.abs(Math.sin(x * 0.11 + legSeed)) * 7);
            for (let y = mh; y < WT; y++) bg[y * n + x] = y === mh ? ionCol[1] : deckBg[1];
          }
          for (const bx of [8, 41]) { rect(g0, bx, 6, 2, 5, stone[3]); put(g0, bx, 5, ionCol[3]); }
        }
        skyOnly.set(bg);
        // Segmented anti-grav maglev flight deck with glowing magnetic guide rails & lane chevrons!
        for (let y = WB; y < n; y++) for (let x = 0; x < n; x++) {
          const dd = y - WB;
          const rail = (dd === 4 || dd === 14 || dd === 22);
          const seam = ((x + 5) % 10 === 0);
          let c = rail ? ionCol[1] : seam ? grass[0] : grass[dd < 5 ? 1 : dd < 15 ? 2 : 3];
          if (rail && ((x + dd) % 4 < 2)) c = ionCol[2];
          bg[y * n + x] = c;
        }
        // Illuminated maglev landing guide corridor leading through the force-gate
        for (let y = WB + 2; y < n; y += 4) {
          const cx = Math.round(GM - (y - WB) * 0.42);
          put(g0, cx, y, ionCol[2]); put(g0, cx - 1, y + 1, ionCol[1]); put(g0, cx + 1, y + 1, ionCol[1]);
        }
      }

      // ---- Dry-stone wall & gate (adapted for Standard, Starlight, Ember, Maglev Flock!)
      const wallL = K.layer(n);
      if (leg && leg.id === 2) {
        // Futuristic sleek aerodynamic perimeter bulkhead wall & pulsing ion force-field gate!
        for (let x = 0; x < n; x++) {
          if (x >= GX0 && x <= GX1) continue;
          for (let y = WT; y <= WB; y++) {
            wallL.d[y * n + x] = y === WT ? stone[4] : y === WT + 1 ? stone[3] : y === WT + 3 ? ionCol[2] : y === WB ? stone[0] : stone[2];
          }
          if (x % 8 === 0) for (let y = WT + 1; y < WB; y++) wallL.d[y * n + x] = stone[1];
        }
        // Sleek chamfered force-gate emitter pylons flanking GX0..GX1
        for (const px of [GX0 - 2, GX1]) {
          for (let y = WT - 4; y <= WB; y++) for (let q = 0; q < 3; q++) {
            if (px + q >= 0 && px + q < n) wallL.d[y * n + px + q] = y === WT - 4 ? ionCol[3] : q === 0 ? stone[4] : q === 2 ? stone[1] : stone[3];
          }
          put(wallL, px + 1, WT - 2, ionCol[2]);
          put(wallL, px + 1, WT + 1, ionCol[2]);
        }
        K.commit(g0, wallL, ink);
      } else {
        for (let c = 0; c < 2; c++) {
          let x = -R.int(0, 3); const y0 = WT + c * 3;
          while (x < n) {
            const w = R.int(3, 6), b = R.int(1, 3) - c;
            for (let q = 0; q <= w; q++) for (let r = 0; r < 3; r++) {
              const xx = x + q, yy = y0 + r; if (xx < 0 || xx >= n) continue;
              let col = q === w || r === 2 ? stone[0] : r === 0 || q === 0 ? stone[cl(b + 2, 1, 4)] : stone[cl(b + 1, 1, 4)];
              if (!leg && q < w && r < 2 && hash(xx, yy, seed + 3) < 0.05) col = grass[2];
              wallL.d[yy * n + xx] = col;
            }
            x += w + 1;
          }
        }
        for (let x = -1; x < n;) {
          const w = R.int(1, 2), h = R.int(2, 3);
          for (let q = 0; q <= w; q++) for (let r = 0; r < h; r++) {
            const xx = x + q, yy = WT - h + r;
            if (xx >= 0 && xx < n) wallL.d[yy * n + xx] = q === w ? stone[0] : r === 0 ? stone[4] : q === 0 ? stone[3] : stone[2];
          }
          x += w + 1;
        }
        for (let x = GX0; x <= GX1; x++) for (let y = WT - 4; y <= WB; y++) wallL.d[y * n + x] = 0;
        for (const px of [GX0 - 2, GX1]) for (let y = WT - 5; y <= WB; y++) for (let q = 0; q < 3; q++) {
          if (px + q >= 0 && px + q < n) wallL.d[y * n + px + q] = y === WT - 5 ? stone[4] : q === 2 ? stone[0] : (y - WT) % 3 === 2 ? stone[1] : q === 0 ? stone[3] : stone[2];
        }
        if (leg && leg.id === 0) {
          // Starlight celestial gate: Moon Arch / Standing Stones / Star Bridge
          if (gateK === 'Moon Arch') {
            for (let a = 0; a <= 18; a++) {
              const th = Math.PI + (a / 18) * Math.PI;
              P0(wallL, GM + Math.cos(th) * 5.2, WT - 4 + Math.sin(th) * 4.5, wood[2]);
            }
          } else if (gateK === 'Standing Stones') {
            rect(wallL, GX0 - 2, WT - 9, 3, 5, stone[3]); rect(wallL, GX1, WT - 10, 3, 6, stone[3]);
          } else {
            for (let x = GX0; x <= GX1; x += 2) put(wallL, x, WT - 3, wood[3]);
          }
        } else {
          for (let b = 0; b < 4; b++) { const y = WT - 2 + b * 2; for (let x = GX0 + 1; x < GX1; x++) wallL.d[y * n + x] = b === 0 ? wood[4] : wood[3]; }
          for (const x of [GX0 + 1, GX1 - 1]) for (let y = WT - 2; y < WB; y++) wallL.d[y * n + x] = wood[2];
          for (let x = GX0 + 1; x < GX1; x++) { const y = Math.round(WB - 1 - (x - GX0 - 1) / (GX1 - GX0 - 2) * (WB - WT + 1)); wallL.d[y * n + x] = wood[2]; }
        }
        K.commit(g0, wallL, ink);
        for (let x = 0; x < n; x++) for (let k = 1; k <= 2; k++) { const i = (WB + k) * n + x; bg[i] = mix(bg[i], ink, 0.3 / k); }
      }

      const land = new Uint8Array(n * n);
      for (let i = 0; i < n * n; i++) land[i] = bg[i] !== skyOnly[i] ? 1 : 0;
      const CW = 2 * n, cf = cloudStrip(R, n, CW, 2, hor - 1, g.home ? 3 : R.int(2, 4), -sun);

      // ---- Sheep & Dog choreography + live interactive herding
      const sheep = [0, 1, 2].map(i => ({ id: i, x: 8.5 + i * 16.5 + (g.home ? 0 : R.range(-0.4, 0.4)), y: g.home ? [32, 30, 33][i] : R.range(29.5, 33), D: R.range(2.4, 3.8), off: R.range(0, 9) }));
      const PER = R.range(17, 22), ph0 = g.home ? PER * 0.18 - 3 : R.range(0, 30), DY = 48, XL = 12, XR = 38, CREEP = 8;
      const creepAt = w => { const st = w * 6, k = Math.floor(st), f = st - k; return (k + ease(cl((f - 0.6) / 0.4, 0, 1))) / 6 * CREEP; };
      const plan = t => {
        const u = (((t + ph0) % PER) + PER) % PER / PER;
        if (u < 0.42) { const w = u / 0.42, st = w * 6 % 1; return { x: XL + creepAt(w), dir: 1, pose: 'crouch', creep: st > 0.6 ? Math.sin((st - 0.6) / 0.4 * Math.PI) : 0 }; }
        if (u < 0.5) { const w = (u - 0.42) / 0.08; return { x: lerp(XL + CREEP, XR, ease(w)), dir: 1, pose: 'run' }; }
        if (u < 0.92) { const w = (u - 0.5) / 0.42, st = w * 6 % 1; return { x: XR - creepAt(w), dir: -1, pose: 'crouch', creep: st > 0.6 ? Math.sin((st - 0.6) / 0.4 * Math.PI) : 0 }; }
        const w = (u - 0.92) / 0.08; return { x: lerp(XR - CREEP, XL, ease(w)), dir: -1, pose: 'run' };
      };

      const taps = [], trail = [];
      let dragX = -1, dragPrevX = -1, dogLiveX = -1, tapSeq = 0;

      const dogAt = (t, liveDrag) => {
        if (liveDrag >= 0) {
          const tx = cl(liveDrag, 8, n - 9);
          const prev = dogLiveX < 0 ? plan(t).x : dogLiveX;
          const dx = tx - prev;
          const moving = Math.abs(dx) > 0.8;
          return { x: lerp(prev, tx, 0.35), dir: Math.abs(dx) > 0.3 ? Math.sign(dx) : (tx < n / 2 ? 1 : -1), pose: moving ? 'run' : 'crouch', creep: 0 };
        }
        let s = plan(t);
        const tp = taps.length ? taps[taps.length - 1] : null;
        if (tp && t >= tp.t && t - tp.t < 5.5) {
          const e = t - tp.t, tx = cl(tp.x, 8, n - 9), dir = tx < n / 2 ? 1 : -1, s0 = plan(tp.t);
          if (e < 0.6) s = { x: lerp(s0.x, tx, ease(e / 0.6)), dir: Math.sign(tx - s0.x) || dir, pose: Math.abs(tx - s0.x) < 1.2 ? 'crouch' : 'run' };
          else if (e < 4.7) s = { x: tx, dir, pose: 'crouch', creep: 0 };
          else { const s1 = plan(t), v = ease((e - 4.7) / 0.8); s = { x: lerp(tx, s1.x, v), dir: v < 1 ? Math.sign(s1.x - tx) || s1.dir : s1.dir, pose: v < 1 && Math.abs(s1.x - tx) > 1 ? 'run' : s1.pose, creep: 0 }; }
        }
        return s;
      };

      const faceAt = (i, t, liveDrag) => {
        if (liveDrag >= 0) return sheep[i].x >= liveDrag ? 1 : -1;
        const now = dogAt(t - 0.35, -1).dir, rank = now < 0 ? i : 2 - i;
        return dogAt(t - 0.35 - rank * 0.32, -1).dir;
      };

      const LS = K.layer(n);

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          taps.push({ t, x: cl(tp.x * n, 5, n - 6), y: cl(tp.y * n, 6, n - 3), seq: tapSeq });
          if (taps.length > 4) taps.shift();
        }
        if (g.input.down && g.input.inside) {
          dragPrevX = dragX;
          dragX = cl(g.input.x * n, 6, n - 7);
        } else {
          dragX = -1;
        }

        // Background + sky animation
        if (!leg) {
          const off = t * 0.45;
          for (let i = 0; i < n * n; i++) {
            if (land[i]) { d[i] = bg[i]; continue; }
            const y = (i / n) | 0, x = i - y * n, v = cf[y * CW + (((x + off) | 0) % CW)];
            d[i] = v ? L.cloud[v - 1] : bg[i];
          }
          // Misty Moor drifting valley mist ribbons
          if (pastureK === 'Misty Moor') {
            const mc = mix(L.haze, WHITE, 0.45);
            for (let k = 0; k < 3; k++) {
              const mx = ((t * (1.8 + k * 0.5) + k * 19) % (n + 16)) - 8, my = WB + 2 + k * 4;
              for (let q = 0; q < 14; q++) mixPut(g, mx + q, my, mc, 0.3);
            }
          }
        } else {
          d.set(bg);
          if (leg.id === 0) {
            for (const [sx, sy, ph] of stars) if (!land[sy * n + sx]) d[sy * n + sx] = Math.sin(t * 2.5 + ph) > 0.25 ? accentCol : stone[3];
            if (cosmosK === 'Aurora') {
              for (let x = 1; x < n - 1; x++) {
                const ry = Math.round(4 + Math.sin(x * 0.17 + t * 0.9) * 2);
                for (let q = 0; q < 4; q++) if (ry + q < WT - 1 && !land[(ry + q) * n + x]) d[(ry + q) * n + x] = mix(d[(ry + q) * n + x], q < 2 ? hx('#44c2c8') : hx('#8c5cd4'), 0.42 - q * 0.08);
              }
            }
          } else if (leg.id === 1) {
            // Drifting glowing volcanic embers rising across the moor
            const cnt = eSkyK === 'Ember Storm' ? 18 : 10;
            for (let k = 0; k < cnt; k++) {
              const ex = (hash(k, 1, legSeed) * n + t * 3.5 + Math.sin(t * 2.4 + k) * 2) % n;
              const ey = (n - ((hash(k, 2, legSeed) * n + t * 8) % n));
              P0(g, ex, ey, k % 3 === 0 ? accentCol : trailCol);
            }
          } else {
            // Maglev Flock live FX: twinkling stars, pulsing ion force-gate beams & travelling maglev rail pulses!
            for (const [sx, sy, ph] of stars) if (!land[sy * n + sx]) d[sy * n + sx] = Math.sin(t * 2.8 + ph) > 0.35 ? ionCol[3] : ionCol[1];
            // Pulsing horizontal energy force-field beams across the gate
            for (let b = 0; b < 3; b++) {
              const by = WT - 2 + b * 2;
              for (let x = GX0 + 1; x < GX1; x++) {
                put(g, x, by, ((x + Math.floor(t * 14) + b) % 3 === 0) ? ionCol[3] : ionCol[2]);
              }
            }
            // Travelling high-speed light pulses zipping along the maglev deck rails
            for (const dy of [4, 14, 22]) if (WB + dy < n) {
              const px = Math.floor((t * 18 + dy * 3) % n);
              put(g, px, WB + dy, ionCol[3]);
              put(g, (px + n - 1) % n, WB + dy, ionCol[2]);
            }
          }
        }

        const dg = dogAt(t, dragX);
        dogLiveX = dg.x;
        if (dg.pose === 'run' || (leg && Math.sin(t * 6) > 0.3)) {
          trail.push({ t, x: dg.x - dg.dir * 8, y: DY - (leg && leg.id === 2 ? 4 : 1) });
          if (trail.length > 14) trail.shift();
        }

        // Running dust / stardust / ember / ion-thruster exhaust trail behind dog
        for (const tr of trail) {
          const e = t - tr.t; if (e < 0 || e > 1.2) continue;
          const ty = tr.y - e * (leg && leg.id === 1 ? 4 : leg && leg.id === 2 ? 0.5 : 1.5);
          P0(g, tr.x, ty, e < 0.35 ? accentCol : trailCol);
          if (leg && leg.id === 2 && e < 0.5) mixPut(g, tr.x, ty + 1, ionCol[1], 0.5);
        }

        // Assemble animals
        const list = [];
        const recentTap = taps.length ? taps[taps.length - 1] : null;
        const startled = (recentTap && t - recentTap.t >= 0 && t - recentTap.t < 0.6) || dragX >= 0;

        for (const s of sheep) {
          const f = faceAt(s.id, t, dragX);
          let drift = (faceAt(s.id, t - 0.5, dragX) + faceAt(s.id, t - 1.0, dragX) + f) * 0.55;
          if (dragX >= 0) drift = cl((s.x - dragX) * 0.14, -4, 4);
          const moving = dragX >= 0 || faceAt(s.id, t - 1.4, -1) !== f;
          const near = dg.pose === 'crouch' && Math.abs(dg.x - s.x) < 12;
          const k = Math.floor((t + s.off) / s.D), gz = !moving && !near && hash(k, s.id, seed) < 0.55 ? 1 : 0;
          const hoverBob = leg && leg.id === 2 ? -2.2 - Math.sin(t * 3.4 + s.id * 2.1) * 0.9 - (startled ? 1.0 : 0) : 0;
          const hop = startled && Math.sin(t * 14 + s.id * 2) > 0.4 ? -1.4 : 0;
          const isBlack = !leg && flockK === 'Black Sheep' && s.id === 1;
          list.push({ kind: 's', x: cl(s.x + drift, 6, n - 7), y: s.y + hop + hoverBob, gy: s.y, dir: f, graze: gz, step: moving ? (t * 3.5 + s.id * 0.3) % 1 : -1, id: s.id, black: isBlack });
        }
        const dogHover = leg && leg.id === 2 ? -2.0 - Math.sin(t * 4.2) * 0.7 : 0;
        list.push({ kind: 'd', x: dg.x, y: DY + dogHover, gy: DY, dir: dg.dir, pose: dg.pose, ph: (t * 3.8) % 1, creep: dg.creep || 0, ear: Math.sin(t * 1.3 + 1) > 0.85, wag: Math.sin(t * 2.4) });
        list.sort((a, b) => a.gy - b.gy);

        for (const o of list) {
          if (leg && leg.id === 2) {
            // Glowing anti-grav blue ion thruster ring + soft projected light pool on the maglev deck underneath!
            const rx = o.kind === 'd' ? 7.8 : 4.5, ry = o.kind === 'd' ? 1.6 : 1.3;
            const gx = o.x - (o.kind === 'd' ? o.dir * 0.5 : 0), gy = Math.min(n - 2, o.gy + 1);
            for (let q = -Math.ceil(rx); q <= Math.ceil(rx); q++) {
              const xx = Math.round(gx + q);
              if (xx >= 0 && xx < n) mixPut(g, xx, gy, ionCol[2], 0.5 * (1 - Math.abs(q) / (rx + 1)));
            }
            drawRing(g, gx, gy, rx, ry, (Math.sin(t * 10 + (o.id || 0)) > 0) ? ionCol[3] : ionCol[2], 24, false);
            P0(g, gx, gy, ionCol[3]);
          } else {
            const w = o.kind === 'd' ? 9 : 5, cx = o.x - (o.kind === 'd' ? o.dir : 0);
            for (let q = -w; q <= w; q++) {
              const xx = Math.round(cx + q), yy = Math.round(o.y) + 1;
              if (xx >= 0 && xx < n && yy < n && Math.abs(q) < w) d[yy * n + xx] = mix(d[yy * n + xx], ink, 0.35);
            }
          }
          if (o.kind === 's') {
            sheepS(LS, {
              x: o.x, y: o.y, dir: o.dir, C: o.black ? SCBlack : SC, LV: LV * -sun, step: o.step, graze: o.graze, id: o.id,
              horns: !leg && flockK === 'Black-faced', spotted: !leg && flockK === 'Spotted', hover: leg && leg.id === 2 ? ionCol : null,
            });
            // Starlight Flock twinkling star-node on each cloud sheep!
            if (leg && leg.id === 0 && Math.sin(t * 4 + o.id * 2) > 0.1) P0(LS, o.x, o.y - 5, accentCol);
          } else {
            dogS(LS, { x: o.x, y: o.y, dir: o.dir, C: DC, pose: o.pose, ph: o.ph, creep: o.creep, ear: o.ear, wag: o.wag, hover: leg && leg.id === 2 ? ionCol : null });
          }
          commitBox(g, LS, ink, o.x - 16, o.y - 16, o.x + 16, o.y + 4);
        }

        // Tap whistle rings / Maglev ion waypoint pulse!
        for (const q of taps) {
          const e = t - q.t; if (e < 0 || e > 1.2) continue;
          drawRing(g, q.x, q.y, 1.5 + e * 8, 1.5 + e * 8, accentCol, 24, true);
          if (leg && leg.id === 2) {
            drawRing(g, q.x, q.y, 1 + e * 5, 0.6 + e * 2.5, ionCol[2], 18, false);
            P0(g, q.x, q.y, WHITE);
          }
        }
        if (dragX >= 0) {
          const ty = cl(g.input.y * n, WB + 2, n - 4);
          drawRing(g, dragX, ty, 3, 1.8, accentCol, 14, true);
          P0(g, dragX, ty, WHITE);
        }
        // Extra Hillside & Collar + Rare Find overlays on standard Sheepdog
        if (!leg) {
          const lx0 = GX0 > 22 ? 9 : 39;
          if (hillVisK === 'Croft Cottage') {
            rect(g, lx0 - 4, WT - 6, 8, 5, hx('#ece4d4')); rect(g, lx0 - 5, WT - 7, 10, 2, hx('#7c3a32'));
            put(g, lx0 - 2, WT - 4, timeK === 'Evening' ? hx('#ffe278') : hx('#3a4a60')); put(g, lx0 + 1, WT - 4, timeK === 'Evening' ? hx('#ffe278') : hx('#3a4a60'));
            put(g, lx0 + 2, WT - 9 - ((Math.floor(t * 3) & 1)), hx('#dce4ec'));
          } else if (hillVisK === 'Windmill') {
            rect(g, lx0 - 2, WT - 7, 4, 6, hx('#ded6c6')); put(g, lx0, WT - 8, hx('#7c3a32'));
            const ang = t * 1.4;
            for (let j = 0; j < 4; j++) X.line(g, lx0, WT - 6, Math.round(lx0 + Math.cos(ang + j * 1.57) * 4), Math.round(WT - 6 + Math.sin(ang + j * 1.57) * 4), hx('#f4ece0'));
          } else if (hillVisK === 'Standing Stone') {
            rect(g, lx0 - 2, WT - 8, 4, 7, stone[2]); rect(g, lx0 - 1, WT - 9, 2, 1, stone[3]); rect(g, lx0 + 3, WT - 5, 2, 4, stone[1]);
          } else if (hillVisK === 'Pine Copse') {
            for (let k = -1; k <= 1; k++) {
              const tx = lx0 + k * 4, th = k === 0 ? 7 : 5;
              for (let r = 0; r < th; r++) rect(g, tx - (r >> 1), WT - 1 - th + r, (r >> 1) * 2 + 1, 1, r < 2 ? hx('#467848') : hx('#22442c'));
            }
          }
          if (colVisK !== 'None') {
            const nx0 = Math.round(dg.x + dg.dir * 5.2), ny0 = Math.round(DY - 3.2);
            if (colVisK === 'Red Bandana') { rect(g, nx0 - 1, ny0, 3, 2, hx('#d83438')); put(g, nx0, ny0 + 2, hx('#ff6e68')); }
            else if (colVisK === 'Blue Bandana') { rect(g, nx0 - 1, ny0, 3, 2, hx('#3072c8')); put(g, nx0, ny0 + 2, hx('#78b4f4')); }
            else if (colVisK === 'Gold Bell') { rect(g, nx0 - 1, ny0, 2, 1, hx('#9c322a')); put(g, nx0, ny0 + 1, hx('#ffd448')); }
            else if (colVisK === 'Plaid Scarf') { put(g, nx0 - 1, ny0, hx('#d83438')); put(g, nx0, ny0, hx('#f4d248')); put(g, nx0 + 1, ny0, hx('#2c6a4a')); }
          }
          if (rf.tier === 1) {
            // Rare · Golden Fleece: prize lead sheep shines with spun-gold wool aura & sparkles
            const lead = list.find(o => o.kind === 's');
            if (lead) {
              const gx = Math.round(lead.x), gy = Math.round(lead.y - 4.5);
              K.ell(g, gx, gy, 4.0, 2.7, (x, y, nx, ny) => ny < -0.2 ? hx('#fff098') : ((x + y) & 1) ? hx('#ffd040') : hx('#dca020'));
              if ((Math.floor(t * 5) % 3) === 0) { put(g, gx - 2, gy - 3, WHITE); put(g, gx + 2, gy - 2, hx('#fff4b4')); }
            }
          } else if (rf.tier === 2) {
            // Secret · Red Fox peeking slyly over the stone wall with white-tipped tail
            const fx = GX0 > 22 ? 12 : 36, fy = WT - 2 + (Math.sin(t * 2.2) > 0.65 ? -1 : 0);
            rect(g, fx - 3, fy - 2, 7, 4, ink);
            rect(g, fx - 2, fy - 1, 5, 2, hx('#d85a24'));
            put(g, fx - 2, fy - 3, hx('#c44618')); put(g, fx + 2, fy - 3, hx('#c44618')); // pointed ears
            put(g, fx - 1, fy, hx('#f6f0e4')); put(g, fx, fy, hx('#f6f0e4')); put(g, fx + 1, fy, hx('#f6f0e4')); // white cheeks
            put(g, fx - 1, fy - 1, hx('#ffe268')); put(g, fx + 1, fy - 1, hx('#ffe268')); // sharp eyes
            put(g, fx, fy + 1, ink); // nose
            const tw = Math.sin(t * 4.2) > 0 ? 1 : 0;
            put(g, fx + 4, fy - 1 + tw, hx('#d85a24')); put(g, fx + 5, fy - 2 + tw, WHITE); // white-tipped brush tail
          }
        }
      };
    },
  });
})();

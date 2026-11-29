// Daily issue: from collections-replacements/lab/public/js/p90-wheels.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Wheels: things that roll through the countryside, close up and side on, as chunky pixel art. A little old
// tractor ploughing, a bicycle down a lane, a rounded convertible on a cliff road. The camera rides along, so the wheels
// turn and the world slides past behind them; each is lit by one light line, rich in sibling variety and tactile touch.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Open Road' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line, poly } = X, hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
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
  const choose = (R, g, home, opts) => (g.home ? home : wpick(R, opts));
  const under = (r, L) => r.map((c, i) => { const k = r.length > 1 ? i / (r.length - 1) : 0.5; return mix(mix(c, L.amb, L.sh * (1 - k * 0.6)), L.key, L.lt * k * k); });
  const mirror = g => { const { n, d } = g; for (let y = 0; y < n; y++) { let a = y * n, b = a + n - 1; while (a < b) { const v = d[a]; d[a] = d[b]; d[b] = v; a++; b--; } } };

  // Pre-bake a static layer with optional 1-cell ink outline into a fast blit list.
  function bakeSprite(n, fn, ink) {
    const L = K.layer(n);
    fn(L);
    const s = L.d, xs = [], ys = [], cs = [];
    if (ink) {
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (s[i]) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) {
          xs.push(x); ys.push(y); cs.push(ink);
        }
      }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const c = s[y * n + x];
      if (c) { xs.push(x); ys.push(y); cs.push(c); }
    }
    return { x: Int16Array.from(xs), y: Int16Array.from(ys), c: Uint32Array.from(cs), len: xs.length };
  }
  function drawSprite(g, sp, ox, oy) {
    const { n, d } = g, { x, y, c, len } = sp;
    ox |= 0; oy |= 0;
    for (let k = 0; k < len; k++) {
      const px = x[k] + ox, py = y[k] + oy;
      if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = c[k];
    }
  }

  // Sky buffer: banded ramp, stepped sun/moon glow, optional stars.
  function skyBuf(n, hor, L, sx, sy, sr, starsR) {
    const sky = new Uint32Array(n * n), gs = { n, d: sky };
    K.bands(gs, 0, hor + 1, L.sky);
    if (starsR) {
      for (let k = 0; k < 28; k++) {
        const x = starsR.int(1, n - 2), y = starsR.int(1, Math.max(2, hor - 3));
        sky[y * n + x] = k < 8 ? (L.starHi || hx('#fff4d8')) : (L.starLo || hx('#9aa8d8'));
      }
    }
    if (L.sun) {
      if (L.glow) K.glow(gs, sx, sy, L.glowR || 14, L.glow, 4, L.glowA || 0.5);
      K.ell(gs, sx, sy, sr, sr, L.sun[0]);
      if (L.sun[1]) K.ell(gs, sx - 0.4, sy - 0.4, sr * 0.62, sr * 0.62, L.sun[1]);
    }
    return sky;
  }

  // Clouds: soft lumps with flat bases, tone codes 1 shade, 2 base, 3 lit on a strip CW wide.
  function cloudStrip(R, n, CW, y0, y1, count, sunSide) {
    const cf = new Uint8Array(CW * n);
    if (count <= 0) return cf;
    for (let k = 0; k < count; k++) {
      const cx = (k + R.range(0.1, 0.9)) / count * CW, cy = R.range(y0, y1), w = R.range(0.1, 0.18) * n, lumps = R.int(3, 4);
      for (let j = 0; j < lumps; j++) {
        const lx = cx + (j / (lumps - 1) - 0.5) * w * 1.3, lr = w * (0.26 + 0.2 * Math.sin(j / (lumps - 1) * Math.PI)), ly = cy - lr * 0.3;
        for (let y = Math.floor(ly - lr); y <= Math.ceil(cy); y++) for (let x = Math.floor(lx - lr); x <= Math.ceil(lx + lr); x++) {
          const nx = (x + 0.5 - lx) / lr, ny = (y + 0.5 - ly) / (lr * 0.8); if (nx * nx + ny * ny > 1 || y < 0 || y >= n || y > cy) continue;
          const i = y * CW + ((x % CW) + CW) % CW, tone = y >= cy - 1 ? 1 : (nx * sunSide > 0.1 && ny < 0.2) || ny < -0.55 ? 3 : 2;
          if (tone > cf[i] || tone === 1) cf[i] = tone;
        }
      }
    }
    return cf;
  }

  // Box-limited commit with 1-cell ink outline.
  function cbox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(n - 1, x1 | 0); y1 = Math.min(n - 1, y1 | 0);
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x;
      if (s[i]) continue;
      if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (s[i]) { d[i] = s[i]; s[i] = 0; } }
  }

  // Precomputed wheel cell table supporting lugs, spokes, holes, cog teeth, mesh tyres, neon rims, stained glass & blueprint wireframe.
  function wheelCells(n, cx, cy, r, o) {
    const out = [], ext = (o.lugs || o.cog) ? 1.2 : 0;
    for (let y = Math.max(0, Math.floor(cy - r - 2)); y <= Math.min(n - 1, Math.ceil(cy + r + 2)); y++) {
      for (let x = Math.max(0, Math.floor(cx - r - 2)); x <= Math.min(n - 1, Math.ceil(cx + r + 2)); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, dd = Math.hypot(dx, dy);
        if (dd > r + ext) continue;
        out.push(y * n + x, dd, Math.atan2(dy, dx), (dx * o.lx + dy * o.ly) / (dd || 1));
      }
    }
    return { c: Float64Array.from(out), r, o, cx, cy };
  }
  function wheel(Lay, W, rot) {
    const d = Lay.d, { c, r, o } = W, ty = o.tyre, rm = o.rim, rr = r - o.tw, hr = (rr + o.hubR) / 2, hw = Math.max(1, (rr - o.hubR) * 0.28);
    for (let k = 0; k < c.length; k += 4) {
      const dd = c[k + 1], a = c[k + 2], l = c[k + 3];
      let col = 0;
      if (o.wire) {
        if (Math.abs(dd - r) < 0.7 || Math.abs(dd - rr) < 0.65 || Math.abs(dd - o.hubR) < 0.7) col = rm[3];
        else if (dd < rr && dd > o.hubR) {
          const u = frac((a - rot) * (o.spokes || 8) / TAU) * TAU / (o.spokes || 8) * dd;
          if (u < 0.75) col = rm[2];
        }
        if (col) d[c[k]] = col;
        continue;
      }
      if (o.rose) {
        const segs = o.rose, sec = Math.floor(frac((a - rot) * segs / TAU) * segs);
        const edge = frac((a - rot) * segs / TAU);
        if (dd > rr) col = dd > r - 0.8 ? ty[0] : ty[1];
        else if (dd < o.hubR) col = dd < 0.9 ? rm[4] : ty[0];
        else if (edge < 0.16 || Math.abs(dd - rr) < 0.8 || Math.abs(dd - hr) < 0.6) col = ty[0];
        else col = o.glass[(sec + (dd > hr ? 1 : 0)) % o.glass.length];
        d[c[k]] = col;
        continue;
      }
      if (dd > r) {
        const nT = o.cog || o.lugs;
        if (nT && frac((a - rot) * nT / TAU) < (o.cog ? 0.5 : 0.45)) col = l > 0.3 ? ty[3] : ty[2];
        else continue;
      } else if (dd > rr) {
        const depth = r - dd;
        if (o.mesh) {
          const rib = frac((a - rot) * 14 / TAU) < 0.4;
          col = depth < 0.9 ? (rib ? ty[3] : ty[1]) : rib ? ty[2] : ty[0];
        } else if (o.neon) {
          col = depth < 0.9 ? ty[1] : depth > o.tw - 0.8 ? o.neon : ty[0];
        } else {
          col = depth < 1 ? ((o.lugs || o.cog) && frac((a - rot) * (o.cog || o.lugs) / TAU) < 0.45 ? (l > 0.35 ? ty[3] : ty[2]) : ty[1])
            : depth > o.tw - 1 ? ty[0] : l > 0.5 && depth < 2.2 ? ty[3] : ty[2];
        }
      } else if (dd < o.hubR) {
        col = dd < 0.8 ? rm[0] : dd < o.hubR - 1 ? (l > 0.2 ? rm[4] : rm[3]) : rm[1];
      } else if (o.spokes) {
        const u = frac((a - rot) * o.spokes / TAU) * TAU / o.spokes * dd;
        col = dd > rr - 1 ? (l > 0.3 ? rm[3] : rm[2]) : u < 0.75 ? (l > 0 ? rm[3] : rm[2]) : o.web;
        if (!col) continue;
      } else {
        col = dd > rr - 1 ? rm[1] : l > 0.45 ? rm[3] : l < -0.45 ? rm[1] : rm[2];
        if (o.holes && Math.abs(dd - hr) < hw && Math.abs(frac((a - rot) * o.holes / TAU) - 0.5) < 0.17) col = rm[0];
      }
      d[c[k]] = col;
    }
  }

  // Gulls & birds, side on, facing right.
  const GULL = {
    up: K.spr(['...d.......', '...gg......', '....gg.....', '....ggg.ww.', '.wwwwwgwwey', '..wwwwwww..', '...........', '...........', '...........']),
    mid: K.spr(['...........', '.d.........', '..ggg......', '....ggg.ww.', '.wwwwwgwwey', '..wwwwwww..', '...........', '...........', '...........']),
    down: K.spr(['...........', '...........', '...........', '........ww.', '.wwwwwwwwey', '..wwwgggw..', '....ggg....', '...gg......', '..d........']),
    stand: K.spr(['.....ww..', '.....wwey', '.dggwww..', 'dggwwww..', '..wwww...', '...l.l...', '...l.l...']),
    peck: K.spr(['.........', '.........', '.dgg.....', 'dggwwww..', '..wwwwwwe', '...l.l..y', '...l.l...']),
  };
  const gullFrame = (t, ph, rate) => {
    if (Math.sin(t * 0.7 + ph * 3) > 0.35) return GULL.mid;
    const k = Math.floor(t * rate + ph * 4) & 3;
    return k === 0 ? GULL.up : k === 2 ? GULL.down : GULL.mid;
  };

  // Shared material ramps (no neutral #000, no #1afe49).
  const RIMS = { Cream: ramp(['#4a3e2c', '#8a7650', '#c8b282', '#ecdcae', '#fff4d6']), Grey: ramp(['#2a2c34', '#4a4e58', '#767c86', '#a6acb4', '#d4d8dc']) };
  const TYRE = ramp(['#14121c', '#221f2c', '#363240', '#544e5e']);
  const METAL = ramp(['#1c1a28', '#2e2c3e', '#48485c', '#6c6e84', '#a2a6b8']);
  const SKIN = ramp(['#5a3428', '#8a5440', '#b47a5c', '#d8a27e']);
  const HAIR = [ramp(['#1e141a', '#3a2422', '#5a3a2e']), ramp(['#3a2414', '#6a4024', '#9a6438']), ramp(['#5a3a14', '#a87a30', '#d8b058']), ramp(['#3a1a12', '#7a3418', '#b05a28'])];
  const LANE = ramp(['#363648', '#505064', '#6a6a7e', '#88889c']);
  const CHROME = ramp(['#2a2e40', '#545c70', '#929eb2', '#ccd6e4', '#f4f8fc']);

  // ================================================================ 1. TRACTOR
  const TR_LIGHT = {
    'Golden Hour': {
      sky: ramp(['#4864a4', '#6880b6', '#949ebe', '#c4aaa6', '#e8be90', '#f8d8a0']), cloud: ramp(['#a48aa0', '#eec8a8', '#fff0d4']), sun: ramp(['#ffe6a8', '#fffae6']), glow: hx('#ffe2a8'), glowR: 16, glowA: 0.55,
      amb: hx('#3a3a6c'), key: hx('#ffcc80'), sh: 0.22, lt: 0.32, ink: hx('#1e1426'), haze: hx('#e2b890'), lamp: 0, clouds: 3,
    },
    'Misty Dawn': {
      sky: ramp(['#7884ac', '#969ab8', '#b6b2c4', '#d2c2c6', '#e6d0c8', '#f2dcd0']), cloud: ramp(['#9a98b4', '#d8ccd0', '#f4e8e4']), sun: ramp(['#ffe6d2', '#fffaf2']), glow: hx('#fff0e2'), glowR: 12, glowA: 0.5,
      amb: hx('#545a88'), key: hx('#ffe2cc'), sh: 0.32, lt: 0.2, ink: hx('#262238'), haze: hx('#d6ccd2'), mist: ramp(['#c8c2d0', '#ded6dc', '#efe8ea']), lamp: hx('#fff0b8'), clouds: 1,
    },
    Morning: {
      sky: ramp(['#3876c6', '#508ed8', '#70a8e4', '#94c2ee', '#bcdaf4']), cloud: ramp(['#a4bcdc', '#dce8f4', '#f8fcff']), sun: ramp(['#fff2c0', '#fffcec']), glow: hx('#fff6d8'), glowR: 11, glowA: 0.4,
      amb: hx('#38487a'), key: hx('#fff4d8'), sh: 0.12, lt: 0.12, ink: hx('#1c1c2e'), haze: hx('#a6c6e8'), lamp: 0, clouds: 4,
    },
    'Rain Shower': {
      sky: ramp(['#2e3a54', '#44526e', '#5e6c86', '#7a889e', '#98a4b6']), cloud: ramp(['#3e4860', '#647088', '#8c98ae']), sun: null, glow: 0,
      amb: hx('#28324c'), key: hx('#c8d8ee'), sh: 0.36, lt: 0.16, ink: hx('#161a28'), haze: hx('#78869e'), lamp: hx('#ffe498'), clouds: 5, rain: 1,
    },
    Twilight: {
      sky: ramp(['#101638', '#1c2454', '#2e3470', '#504284', '#865288', '#c46e78']), cloud: ramp(['#282854', '#56447a', '#9c6888']), sun: ramp(['#ffd898', '#fff4d4']), glow: hx('#f4a672'), glowR: 13, glowA: 0.45,
      amb: hx('#1a1c44'), key: hx('#ffbe78'), sh: 0.48, lt: 0.34, ink: hx('#121024'), haze: hx('#58487a'), lamp: hx('#ffe8a0'), clouds: 2, night: 1,
    },
  };
  const TR_BODY = {
    Red: { body: ramp(['#3c141a', '#6e1c22', '#a62a28', '#d4462e', '#f47a50']), rim: 'Cream' },
    Blue: { body: ramp(['#141c3c', '#1e3266', '#2c4e98', '#4a74c0', '#84aae2']), rim: 'Cream' },
    Orange: { body: ramp(['#40180c', '#7a3412', '#b85a1a', '#e28628', '#f8b65c']), rim: 'Grey' },
    Green: { body: ramp(['#142a1e', '#1e4a2c', '#2c6e3a', '#46924e', '#7cba6e']), rim: 'Cream' },
    Teal: { body: ramp(['#122c34', '#1c4c56', '#2a747e', '#469ea4', '#7ec8c8']), rim: 'Cream' },
  };
  const SOIL = ramp(['#2a1a18', '#45291e', '#64402c', '#865a3e', '#a87a56']);
  const TR_FIELD = {
    Stubble: { soil: SOIL, crop: ramp(['#6a5022', '#977630', '#c4a046', '#e2c470', '#f4e2a0']), accent: hx('#f4e2a0') },
    Meadow: { soil: SOIL, crop: ramp(['#1e3a24', '#2c5a2c', '#447a34', '#64983e', '#8cb456']), accent: hx('#f4e060') },
    Lavender: { soil: ramp(['#2c1c28', '#482e3c', '#664454', '#866070', '#a67e8e']), crop: ramp(['#3a2458', '#5c3c86', '#845cb4', '#ae86dc', '#d4b4f4']), accent: hx('#e4c8ff') },
    Pumpkins: { soil: ramp(['#2a1814', '#46261a', '#683c26', '#8c5636', '#b0744e']), crop: ramp(['#2c3a1e', '#445828', '#627834', '#849844', '#a8b85a']), accent: hx('#f07c24'), pumpkin: 1 },
  };
  const HEDGE = ramp(['#1c3424', '#2a4a30', '#3e6238', '#5a7c48']);
  const JACKETS = { Navy: ramp(['#161c34', '#24304e', '#36486e', '#566a90']), Moss: ramp(['#1c2818', '#2e4226', '#465e34', '#66804a']), Brown: ramp(['#2a1c16', '#463022', '#644632', '#866448']), Yellow: ramp(['#5a4210', '#9a7218', '#d4a428', '#f4cc4e']) };
  const CAPS = { Tweed: ramp(['#2e261e', '#4e4232', '#72624a', '#988668']), Green: ramp(['#18261c', '#26402c', '#3a5c3e', '#587c54']), Blue: ramp(['#141c2e', '#22304a', '#34486a', '#52688c']) };
  const SMOKE = ramp(['#3a3642', '#5c5866', '#8a8694', '#bab6c2', '#e4e0e8']);

  add({
    name: 'Tractor', countTraits: ["Skyline","Trim","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to rev the throttle, pop clods, or toss crumbs to the gulls; hold and drag to surge forward and draw the flock.',
    recipe: 'A chunky old tractor close up, working the land in golden hour, misty dawn, clear morning, rain shower, or twilight with headlamp lit. Standard editions vary across open plough, glass cab, front hay loader, and vintage steam stack over stubble, meadow, lavender, or pumpkin rows. Tap to rev and scatter clods; drag to boost and guide the gulls. In homage to the Furrow Ride collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 999);
      // Roll standard parameters first so R is never shifted by legOf.
      const colK = choose(R, g, 'Red', [['Red', 30], ['Blue', 24], ['Orange', 20], ['Green', 18], ['Teal', 8]]);
      const rigK = choose(R, g, 'Plough', [['Plough', 42], ['Cab', 26], ['Hay Loader', 20], ['Steam', 12]]);
      const timeK = choose(R, g, 'Golden Hour', [['Golden Hour', 30], ['Misty Dawn', 24], ['Morning', 22], ['Rain Shower', 14], ['Twilight', 10]]);
      const fieldK = choose(R, g, 'Stubble', [['Stubble', 38], ['Meadow', 26], ['Lavender', 20], ['Pumpkins', 16]]);
      const farK = choose(R, g, 'Farm', [['Farm', 28], ['Windmill', 24], ['Church', 18], ['Hills', 30]]);
      const nG = g.home ? 4 : R.int(2, 5), flip = g.home ? false : R.bool(0.45);
      const jacK = timeK === 'Rain Shower' ? 'Yellow' : choose(R, g, 'Navy', [['Navy', 3], ['Moss', 3], ['Brown', 2]]);
      const capK = choose(R, g, 'Tweed', [['Tweed', 3], ['Green', 1], ['Blue', 1]]);
      const hasDog = g.home ? false : R.bool(0.18);
      const horBase = g.home ? 25 : R.int(22, 28);
      const oxBase = g.home ? 2 : R.int(1, 3);
      const sunSide = g.home ? 1 : R.sign();
      const sunXStd = n * (g.home ? 0.84 : 0.5 + sunSide * R.range(0.24, 0.4));
      const sunYStd = timeK === 'Morning' ? R.range(4, 8) : timeK === 'Misty Dawn' ? horBase - R.range(4, 7) : (g.home ? 9 : R.range(7, 12));

      const leg = legOf(g, 'Tractor', ['Lunar Rover', 'Helio Harvester', 'Circuit Plough']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---------------- LEGENDARY 0: LUNAR ROVER ----------------
      if (leg && leg.id === 0) {
        const lR = leg.R;
        const planetK = wpick(lR, [['Ringed Giant', 38], ['Blue Marble', 34], ['Twin Moons', 28]]);
        const regK = wpick(lR, [['Silver Dust', 36], ['Rust Mars', 34], ['Obsidian Crater', 30]]);
        const trimK = wpick(lR, [['Gold Foil', 38], ['Signal Orange', 32], ['Cobalt Hull', 30]]);
        T(g, 'Planet', planetK); T(g, 'Regolith', regK); T(g, 'Trim', trimK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.4);
        const ink = hx('#0b0d1e'), hor = lR.int(23, 27), GY = 45, ox = 2;
        const skyR = regK === 'Rust Mars' ? ramp(['#100a1a', '#1c1228', '#2a1a34', '#3c243e']) : ramp(['#070a18', '#0c1026', '#121836', '#1a2248']);
        const regR = regK === 'Silver Dust' ? ramp(['#242838', '#42485c', '#687086', '#949cb2', '#c4cce0'])
          : regK === 'Rust Mars' ? ramp(['#2e1616', '#56261e', '#843e2a', '#b6603e', '#df8c5c'])
          : ramp(['#161828', '#282c44', '#404868', '#626e94', '#92a0c8']);
        const hullR = trimK === 'Gold Foil' ? ramp(['#463010', '#845e18', '#c49628', '#ecd050', '#fff0a4'])
          : trimK === 'Signal Orange' ? ramp(['#421610', '#822c18', '#c44c22', '#ee7c3a', '#ffc076'])
          : ramp(['#142048', '#243e7c', '#3c66b4', '#6a9ae0', '#b4d6ff']);
        const plasma = trimK === 'Gold Foil' ? ramp(['#2e66b8', '#64b0f4', '#d4f4ff'])
          : trimK === 'Signal Orange' ? ramp(['#963480', '#e064a8', '#ffd4ec'])
          : ramp(['#c47a1c', '#f4be48', '#fff4b8']);
        const meshTyre = ramp(['#1a1e2e', '#32384c', '#586078', '#8c96b0']);
        const suit = ramp(['#525870', '#8e96ae', '#cad2e4', '#f4f8ff']);

        // Precompute static starfield + giant planet + far crater rim.
        const sky = new Uint32Array(n * n), gs = { n, d: sky };
        K.bands(gs, 0, hor + 1, skyR);
        for (let k = 0; k < 44; k++) {
          const sx = lR.int(0, n - 1), sy = lR.int(0, hor - 2);
          sky[sy * n + sx] = k < 10 ? hx('#fff4d6') : k < 24 ? hx('#b8ccf0') : hx('#6c7aa8');
        }
        const px0 = lR.range(36, 43), py0 = lR.range(6, 10);
        if (planetK === 'Ringed Giant') {
          const pr = ramp(['#2c2448', '#5e4c80', '#9c7eb4', '#d8b4d6', '#fae0dc']);
          K.ell(gs, px0, py0, 6.2, 6.2, (x, y, nx, ny) => {
            const band = Math.floor((ny + 1) * 3.5);
            const lit = nx * 0.5 - ny * 0.7;
            return lit < -0.55 ? pr[0] : pr[cl((band & 1 ? 2 : 3) + (lit > 0.35 ? 1 : 0), 1, 4)];
          });
          for (let a = -Math.PI; a < Math.PI; a += 0.05) {
            const rx = px0 + Math.cos(a) * 11, ry = py0 + Math.sin(a) * 2.6 + Math.cos(a) * 1.9;
            if (Math.sin(a) < 0 && Math.hypot(rx - px0, ry - py0) < 6.4) continue;
            put(gs, rx, ry, Math.abs(Math.sin(a)) > 0.4 ? hx('#f4d8a8') : hx('#c09874'));
          }
        } else if (planetK === 'Blue Marble') {
          K.glow(gs, px0, py0, 10, hx('#4a94e0'), 3, 0.35);
          K.ell(gs, px0, py0, 5.8, 5.8, (x, y, nx, ny) => {
            if (nx * 0.65 - ny * 0.5 < -0.45) return hx('#101c3a');
            const land = K.hash(Math.floor(x * 0.6), Math.floor(y * 0.6), lSeed);
            if (land > 0.72) return hx('#f4f8ff');
            if (land > 0.48) return hx('#48947a');
            return nx > 0 ? hx('#4ca0e8') : hx('#245ca8');
          });
        } else {
          K.ell(gs, px0 - 3, py0 + 1, 4.8, 4.8, (x, y, nx, ny) => nx - ny > -0.3 ? hx('#e8d2a8') : hx('#4a3c34'));
          K.ell(gs, px0 + 5, py0 - 2, 2.8, 2.8, (x, y, nx, ny) => nx - ny > -0.2 ? hx('#a4c8f0') : hx('#2a3a5c'));
        }

        // Far lunar crater mountain strip (FW wide).
        const FW = 120, far = new Uint32Array(FW * 14);
        for (let x = 0; x < FW; x++) {
          const h = Math.round(3 + 3.2 * Math.sin(x / FW * TAU * 2 + lSeed) + 1.8 * Math.cos(x / FW * TAU * 5));
          for (let y = 0; y < h; y++) far[(13 - y) * FW + x] = y === h - 1 ? regR[2] : y === h - 2 ? regR[1] : regR[0];
        }
        // Precompute regolith ground strip (GW wide) with craters and tracks.
        const GW = 100, gnd = new Uint32Array(GW * (n - hor));
        for (let y = 0; y < n - hor; y++) {
          const gy = y + hor;
          for (let x = 0; x < GW; x++) {
            const h = K.hash(x >> 1, gy, lSeed + 4);
            let c = gy < hor + 5 ? regR[1] : gy < GY - 2 ? regR[2] : regR[3];
            if (h < 0.14) c = regR[Math.max(0, (gy < hor + 5 ? 0 : 1))];
            else if (h > 0.88) c = regR[Math.min(4, (gy < GY - 2 ? 3 : 4))];
            gnd[y * GW + x] = c;
          }
        }
        for (let k = 0; k < 6; k++) {
          const cx = lR.int(6, GW - 7), cy = lR.int(4, GY - hor - 5), rx = lR.range(3.5, 6), ry = rx * 0.42;
          for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
            for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
              if (y < 0 || y >= n - hor) continue;
              const nx = (x - cx) / rx, ny = (y - cy) / ry, dd = nx * nx + ny * ny;
              const wx = ((x % GW) + GW) % GW;
              if (dd < 0.72) gnd[y * GW + wx] = ny < -0.1 ? regR[0] : regR[1];
              else if (dd < 1.05) gnd[y * GW + wx] = ny > 0.1 ? regR[4] : regR[3];
            }
          }
        }

        // Pre-bake lunar tractor rover chassis + astronaut with ink outline.
        const cx1 = 20 + ox, cy1 = GY - 10, r1 = 10, cx2 = 39 + ox, cy2 = GY - 5, r2 = 5;
        const W1 = wheelCells(n, cx1, cy1, r1, { tyre: meshTyre, rim: hullR, tw: 3, lugs: 14, holes: 6, hubR: 2.6, mesh: 1, lx: 0.6, ly: -0.8 });
        const W2 = wheelCells(n, cx2, cy2, r2, { tyre: meshTyre, rim: hullR, tw: 2, lugs: 0, holes: 4, hubR: 1.6, mesh: 1, lx: 0.6, ly: -0.8 });
        const chassis = bakeSprite(n, L => {
          // Rear laser soil harvester (lunar plough!)
          line(L, 12 + ox, 28, 7 + ox, 32, suit[1]);
          K.thick(L, 13 + ox, 37, 6 + ox, 38, 2, suit[1]);
          rect(L, 4 + ox, 31, 3, 10, hullR[2]); rect(L, 5 + ox, 31, 1, 10, hullR[4]);
          poly(L, [2 + ox, GY - 4, 7 + ox, GY - 4, 8 + ox, GY, 1 + ox, GY], suit[2]);
          rect(L, 3 + ox, GY - 3, 2, 2, plasma[2]);
          // Chassis & foil-wrapped tractor bonnet
          rect(L, 25 + ox, 31, 16, 6, suit[1]); rect(L, 26 + ox, 32, 14, 2, suit[2]);
          for (let y = 24; y <= 30; y++) for (let x = 24 + ox; x <= 43 + ox; x++) {
            const r = y - 24; if (r === 0 && x === 43 + ox) continue;
            L.d[y * n + x] = r === 0 ? hullR[4] : r === 1 ? hullR[3] : r === 6 ? hullR[1] : hullR[2];
          }
          for (let k = 0; k < 3; k++) rect(L, 34 + ox, 26 + k * 2, 6, 1, hullR[1]);
          rect(L, 44 + ox, 25, 2, 8, suit[1]); rect(L, 42 + ox, 33, 5, 3, suit[2]);
          // Ion exhaust stack & comms mast
          rect(L, 35 + ox, 14, 2, 10, suit[2]); rect(L, 34 + ox, 13, 4, 1, plasma[1]);
          rect(L, 29 + ox, 19, 1, 5, suit[2]); rect(L, 27 + ox, 17, 5, 2, hullR[3]);
          // Mudguard
          for (let y = cy1 - r1 - 5; y <= cy1; y++) for (let x = cx1 - r1 - 5; x <= cx1 + r1 + 5; x++) {
            const dx = x + 0.5 - cx1, dy = y + 0.5 - cy1, dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (dd < r1 + 1.6 || dd > r1 + 4 || a > -0.5 || a < -Math.PI + 0.75) continue;
            L.d[y * n + x] = dd > r1 + 3.2 ? hullR[4] : dd < r1 + 2.2 ? hullR[1] : hullR[2];
          }
          // Astronaut farmer in bubble helmet
          const fx = 18 + ox;
          rect(L, fx - 3, 14, 6, 8, suit[2]); rect(L, fx - 3, 14, 2, 8, suit[1]); rect(L, fx + 1, 14, 2, 7, suit[3]);
          rect(L, fx - 4, 15, 2, 5, hullR[2]); // life-support backpack
          K.ell(L, fx + 0.5, 10, 3.6, 3.6, (x, y, nx, ny) => nx > -0.1 && Math.abs(ny) < 0.65 ? (nx > 0.35 && ny < 0 ? hullR[4] : hullR[2]) : (ny < -0.2 ? suit[3] : suit[2]));
          K.thick(L, fx + 1, 16, fx + 5, 18, 2, suit[2]);
          line(L, 24 + ox, 23, 23 + ox, 18, suit[1]); line(L, 21 + ox, 18, 26 + ox, 16, suit[3]);
          rect(L, 40 + ox, 22, 3, 2, plasma[2]);
        }, ink);

        const drones = [];
        for (let k = 0; k < 3; k++) drones.push({ bx: lR.range(4, 14), by: lR.range(6, hor - 6), p: lR.range(0, TAU), w: lR.range(0.7, 1.3) });
        const taps = [], Lw = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const rev = taps.reduce((a, o) => a + Math.exp(-(t - o.t) * 1.6), 0);
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (3.0 + boost * 3.5 + rev * 1.6) * ddt;
          const bob = Math.sin(dist * 0.5) > 0.7 ? -1 : 0;

          d.set(sky);
          // Twinkling highlight on a few stars
          for (let k = 0; k < 6; k++) {
            const sx = Math.floor(K.hash(k, 1, lSeed) * n), sy = Math.floor(K.hash(k, 2, lSeed) * (hor - 3));
            if (((Math.floor(t * 4) + k) & 3) === 0) put(g, sx, sy, WHITE);
          }
          // Far lunar rim
          const fo = Math.floor(dist * 0.16);
          for (let y = hor - 13; y <= hor; y++) if (y >= 0) for (let x = 0; x < n; x++) {
            const c = far[(y - hor + 13) * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
          }
          // Regolith terrain scrolling
          for (let y = hor; y < n; y++) {
            const sp = y < GY - 1 ? 0.35 + 0.65 * (y - hor) / (GY - hor) : 1.15;
            const sh = Math.floor(dist * sp), ry = y - hor;
            for (let x = 0; x < n; x++) d[y * n + x] = gnd[ry * GW + ((x + sh) % GW)];
          }
          // Glowing plasma furrow behind the harvester
          for (let x = 0; x < 6 + ox; x++) { put(g, x, GY - 1, plasma[1]); if ((x + Math.floor(dist)) & 1) put(g, x, GY, plasma[0]); }
          // Sweeping rover headlamp beam (aimed at pointer when dragging!)
          const lx0 = 43 + ox, ly0 = 23 + bob;
          const aimY = hold ? cl(my, 12, 46) : 34;
          for (let s = 1; s < 16; s++) {
            const bx = lx0 + s, by = ly0 + (aimY - ly0) * (s / 16), hw = 0.8 + s * 0.28;
            for (let y = Math.floor(by - hw); y <= Math.ceil(by + hw); y++) {
              if (bx >= 0 && bx < n && y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], plasma[2], 0.35 * (1 - s / 18));
            }
          }
          // Shadow
          K.ell(g, 29 + ox, GY + 1, 18, 2, (x, y) => mix(d[y * n + x], ink, 0.55));
          // Wheels + chassis
          wheel(Lw, W1, dist / r1); wheel(Lw, W2, dist / r2);
          cbox(g, Lw, ink, cx1 - r1 - 2, cy1 - r1 - 2, cx2 + r2 + 2, GY + 2);
          drawSprite(g, chassis, 0, bob);
          // Ion plasma rings puffing from exhaust
          for (let k = Math.max(0, Math.floor((t - 2.2) / 0.65)); k * 0.65 <= t; k++) {
            const a = t - k * 0.65; if (a < 0 || a > 2.2) continue;
            const px = 36 + ox - a * (4 + boost * 3), py = 12 - a * 3.5 + bob, rr = 1.2 + a * 1.4;
            for (let ang = 0; ang < TAU; ang += 0.45) put(g, px + Math.cos(ang) * rr, py + Math.sin(ang) * rr * 0.6, a < 0.7 ? plasma[2] : plasma[1]);
          }
          // Low-gravity floating pebbles kicked up
          for (let k = 0; k < 5; k++) {
            const a = frac(t * 0.7 + k * 0.21);
            const px = 4 + ox - a * 10, py = GY - 2 - Math.sin(a * Math.PI) * (5 + (k & 1) * 3);
            put(g, px, py, k & 1 ? plasma[2] : regR[4]);
          }
          // Orbiting probe drones (flock toward pointer when dragging!)
          for (let k = 0; k < drones.length; k++) {
            const dr = drones[k];
            const gx = (hold ? mx * 0.45 + dr.bx * 0.55 : dr.bx) + Math.sin(t * dr.w + dr.p) * 3.5;
            const gy = (hold ? my * 0.45 + dr.by * 0.55 : dr.by) + Math.cos(t * dr.w * 1.4 + dr.p) * 2.2 - rev * 2;
            rect(g, gx - 1, gy - 1, 3, 3, ink); put(g, gx, gy, plasma[2]); put(g, gx - 1, gy, hullR[3]); put(g, gx + 1, gy, hullR[3]);
          }
          // Tap plasma bursts
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 1.0) continue;
            const rr = 1.5 + a * 9;
            for (let j = 0; j < 8; j++) {
              const ang = j * TAU / 8 + a * 2;
              put(g, tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, a < 0.4 ? WHITE : plasma[2]);
            }
          }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- LEGENDARY 1: HELIO HARVESTER ----------------
      if (leg && leg.id === 1) {
        const lR = leg.R;
        const skyK = wpick(lR, [['Zenith Cyan', 38], ['Solstice Gold', 32], ['Aurora Dusk', 30]]);
        const enK = wpick(lR, [['Teal Plasma', 40], ['Mint Photon', 32], ['Solar Amber', 28]]);
        const horK = wpick(lR, [['Sky Spires', 38], ['Floating Sails', 32], ['Orbital Rings', 30]]);
        T(g, 'Sky', skyK); T(g, 'Energy', enK); T(g, 'Horizon', horK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.4), hor = 25, GY = 45, ox = 2;
        const ink = skyK === 'Aurora Dusk' ? hx('#0c1228') : hx('#1a243c');
        const skyR = skyK === 'Zenith Cyan' ? ramp(['#1a4c8a', '#2c74b8', '#50a2dc', '#88d0ec', '#caf2f6'])
          : skyK === 'Solstice Gold' ? ramp(['#262458', '#563674', '#9e5078', '#e48668', '#fcd496'])
          : ramp(['#0a1026', '#141e44', '#1c3460', '#265678', '#3e8490']);
        const ceramR = skyK === 'Solstice Gold' ? ramp(['#524864', '#8e849e', '#cac2d2', '#eee8ee', '#fffcf8'])
          : ramp(['#344462', '#6a80a4', '#a8bcd6', '#dcecf6', '#f8fdff']);
        const alloyR = ramp(['#1c263e', '#344668', '#5c7498', '#96b0cc', '#d6e8f8']);
        const glassR = enK === 'Teal Plasma' ? ramp(['#0c5666', '#1498a6', '#28dcd8', '#82f8f0', '#e6fffd'])
          : enK === 'Mint Photon' ? ramp(['#0e524c', '#1a9480', '#38d8b2', '#8cf6d6', '#e6fff6'])
          : ramp(['#7a3410', '#c46c18', '#f4a828', '#ffe068', '#fff8cc']);
        const cropR = skyK === 'Solstice Gold' ? ramp(['#3a5228', '#628636', '#98b84c', '#dce26e'])
          : ramp(['#144a42', '#1e7664', '#34a886', '#70dab0']);
        const cloudC = skyK === 'Solstice Gold' ? [hx('#c88ca0'), hx('#f4c8b4'), hx('#fff4e4')]
          : skyK === 'Aurora Dusk' ? [hx('#20385e'), hx('#3c688a'), hx('#74a8c0')]
          : [hx('#88b8dc'), hx('#c8e4f6'), hx('#f4fcff')];

        // Precompute Solarpunk Sky-Spire sky + orbital ring / aurora + glowing sun
        const sky = new Uint32Array(n * n), gs = { n, d: sky };
        K.bands(gs, 0, hor + 1, skyR);
        const sunX = lR.range(36, 43), sunY = lR.range(5, 9);
        if (skyK === 'Aurora Dusk') {
          for (let k = 0; k < 28; k++) put(gs, lR.int(0, n - 1), lR.int(0, hor - 4), k < 8 ? WHITE : glassR[3]);
          for (let x = 0; x < n; x++) {
            const ay = Math.round(6 + 2.5 * Math.sin(x * 0.16 + lSeed));
            for (let k = 0; k < 5; k++) if (ay + k < hor) sky[(ay + k) * n + x] = mix(sky[(ay + k) * n + x], glassR[2], 0.32 - k * 0.05);
          }
        }
        K.glow(gs, sunX, sunY, 13, skyK === 'Aurora Dusk' ? glassR[2] : hx('#fff0c4'), 4, 0.48);
        K.ell(gs, sunX, sunY, 3.4, 3.4, skyK === 'Aurora Dusk' ? glassR[3] : hx('#fff8d8'));
        K.ell(gs, sunX - 0.3, sunY - 0.3, 2.0, 2.0, WHITE);
        if (horK === 'Orbital Rings') {
          for (let x = 0; x < n; x++) {
            const u = (x - 25) / 28, ry = Math.round(16 - (1 - u * u) * 9);
            if (ry >= 2 && ry < hor - 2) {
              sky[ry * n + x] = ceramR[4];
              if (ry + 1 < hor - 1) sky[(ry + 1) * n + x] = glassR[2];
            }
          }
        }
        // Soft cloud-sea cushion along horizon
        for (let k = 0; k < 9; k++) {
          const cx = k * 6 + 2, cy = hor - 1 - (k & 1);
          K.ell(gs, cx, cy, 5.5, 2.6, (x, y, nx, ny) => ny < -0.2 ? cloudC[2] : ny < 0.4 ? cloudC[1] : cloudC[0]);
        }

        // Far solarpunk sky-spires / floating solar sails / collector pylons strip
        const FW = 120, far = new Uint32Array(FW * 18);
        if (horK === 'Sky Spires') {
          for (let k = 0; k < 4; k++) {
            const sx = (k * 30 + 10 + (lSeed % 11)) % FW, h = 10 + (k & 1) * 5;
            for (let y = 0; y < h; y++) {
              const w = Math.max(1, Math.round(3.5 * (1 - y / (h + 2))));
              for (let dx = -w; dx <= w; dx++) {
                const px = (sx + dx + FW) % FW;
                far[(17 - y) * FW + px] = dx === 0 && (y % 3 === 1) ? glassR[3] : dx < 0 ? ceramR[4] : dx === w ? ceramR[1] : ceramR[3];
              }
            }
            far[(17 - h) * FW + sx] = glassR[4];
          }
          // Sweeping sky-bridge arch between spires
          for (let x = 0; x < FW; x++) {
            const ay = 13 + Math.round(Math.sin(x / FW * TAU * 4) * 2);
            if (ay >= 0 && ay < 18) far[ay * FW + x] = ceramR[3];
          }
        } else if (horK === 'Floating Sails') {
          for (let k = 0; k < 5; k++) {
            const sx = (k * 24 + 8 + (lSeed % 9)) % FW, sy = 4 + (k % 3) * 3;
            for (let dx = -4; dx <= 4; dx++) {
              const dy = Math.abs(dx) >> 1;
              far[(sy + dy) * FW + ((sx + dx + FW) % FW)] = dx < 0 ? ceramR[4] : ceramR[3];
              far[(sy + dy + 1) * FW + ((sx + dx + FW) % FW)] = glassR[2];
            }
            far[(sy + 3) * FW + sx] = alloyR[2];
          }
        } else {
          for (let k = 0; k < 5; k++) {
            const sx = (k * 24 + 6) % FW, h = 8 + (k & 1) * 4;
            for (let y = 0; y < h; y++) {
              far[(17 - y) * FW + sx] = ceramR[4];
              far[(17 - y) * FW + ((sx + 1) % FW)] = ceramR[2];
            }
            far[(17 - h) * FW + sx] = glassR[3];
          }
        }

        // Precompute scrolling white ceramic-alloy & aeroponic sky-terrace deck
        const GW = 100, deck = new Uint32Array(GW * (n - hor));
        for (let y = 0; y < n - hor; y++) {
          const gy = y + hor;
          for (let x = 0; x < GW; x++) {
            let c;
            if (gy === hor) c = ceramR[4];
            else if (gy === hor + 1) c = glassR[2];
            else if (gy < GY - 2) {
              const band = (gy - hor) % 4;
              c = band === 0 ? ceramR[3] : band === 1 ? cropR[3] : ((x >> 1) & 1) ? cropR[2] : cropR[1];
            } else if (gy === GY - 2 || gy === GY - 1) c = (x % 8 < 5) ? ceramR[3] : glassR[2];
            else if (gy === GY) c = ceramR[4];
            else if (gy === GY + 1) c = glassR[1];
            else c = (x % 6 === 0) ? alloyR[2] : ceramR[2];
            deck[y * GW + x] = c;
          }
        }

        // Sleek white ceramic-alloy wheels with glowing energy inner ring!
        const cx1 = 20 + ox, cy1 = GY - 10, r1 = 10, cx2 = 39 + ox, cy2 = GY - 5, r2 = 5;
        const W1 = wheelCells(n, cx1, cy1, r1, { tyre: [alloyR[0], alloyR[1], ceramR[3], ceramR[4]], rim: ceramR, tw: 3.0, spokes: 6, web: alloyR[0], neon: glassR[2], hubR: 2.7, lx: 0.6, ly: -0.75 });
        const W2 = wheelCells(n, cx2, cy2, r2, { tyre: [alloyR[0], alloyR[1], ceramR[3], ceramR[4]], rim: ceramR, tw: 2.0, spokes: 4, web: alloyR[0], neon: glassR[2], hubR: 1.6, lx: 0.6, ly: -0.75 });

        // Pre-bake Solarpunk Helio Harvester chassis + curved ceramic bonnet + glowing teal glass dome + solar sails
        const chassis = bakeSprite(n, L => {
          // Rear photonic energy-plough emitter arm
          K.thick(L, 12 + ox, 30, 5 + ox, 34, 2, alloyR[2]);
          rect(L, 4 + ox, 31, 3, 8, ceramR[3]); rect(L, 5 + ox, 31, 1, 8, ceramR[4]);
          poly(L, [2 + ox, GY - 5, 7 + ox, GY - 5, 8 + ox, GY, 1 + ox, GY], glassR[2]);
          rect(L, 3 + ox, GY - 4, 3, 2, glassR[4]);
          // Lower titanium power-core & glowing teal energy cell
          rect(L, 25 + ox, 31, 16, 6, alloyR[1]);
          rect(L, 27 + ox, 33, 12, 2, glassR[2]); rect(L, 28 + ox, 33, 10, 1, glassR[4]);
          // Sleek aerodynamic white ceramic-alloy curved bonnet
          for (let y = 24; y <= 31; y++) for (let x = 24 + ox; x <= 44 + ox; x++) {
            const r = y - 24;
            if (r === 0 && x > 41 + ox) continue;
            if (r === 1 && x === 44 + ox) continue;
            L.d[y * n + x] = r === 0 ? ceramR[4] : r === 1 ? ceramR[3] : r === 4 ? glassR[2] : r >= 6 ? ceramR[1] : ceramR[2];
          }
          rect(L, 43 + ox, 27, 2, 4, glassR[3]); put(L, 44 + ox, 27, WHITE); // glowing nose prism lamp
          // Photonic vent spire (replaces exhaust stack)
          rect(L, 35 + ox, 15, 2, 9, ceramR[3]); rect(L, 36 + ox, 15, 1, 9, ceramR[4]);
          rect(L, 34 + ox, 14, 4, 2, glassR[3]); put(L, 35 + ox, 14, WHITE);
          // Swept white-ceramic mudguard arch with glowing energy trim
          for (let y = cy1 - r1 - 5; y <= cy1; y++) for (let x = cx1 - r1 - 5; x <= cx1 + r1 + 5; x++) {
            const dx = x + 0.5 - cx1, dy = y + 0.5 - cy1, dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (dd < r1 + 1.5 || dd > r1 + 4.1 || a > -0.45 || a < -Math.PI + 0.7) continue;
            L.d[y * n + x] = dd > r1 + 3.2 ? ceramR[4] : dd < r1 + 2.2 ? glassR[2] : ceramR[2];
          }
          // Glowing teal energy-glass teardrop canopy dome + solarpunk pilot inside!
          for (let y = 8; y <= 23; y++) for (let x = 12 + ox; x <= 26 + ox; x++) {
            const nx = (x - (19 + ox)) / 7, ny = (y - 22) / 14, dd = nx * nx + ny * ny;
            if (dd > 1) continue;
            L.d[y * n + x] = dd > 0.78 ? ceramR[4] : (nx < -0.3 && ny < -0.35 ? WHITE : ny < -0.2 ? glassR[3] : glassR[1]);
          }
          // Pilot silhouette inside glass canopy
          rect(L, 17 + ox, 15, 4, 7, alloyR[1]); rect(L, 18 + ox, 11, 3, 4, ceramR[3]); put(L, 20 + ox, 12, glassR[4]);
          // Sleek swept white-ceramic & teal solar-sail fin behind dome
          poly(L, [12 + ox, 15, 4 + ox, 9, 7 + ox, 8, 13 + ox, 13], ceramR[4]);
          line(L, 5 + ox, 9, 12 + ox, 14, glassR[3]);
          line(L, 4 + ox, 9, 7 + ox, 8, WHITE);
        }, ink);

        const drones = [];
        for (let k = 0; k < 3; k++) drones.push({ bx: lR.range(3, 10), by: lR.range(3, 11), p: lR.range(0, TAU), w: lR.range(0.8, 1.4) });
        const taps = [], Lw = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const rev = taps.reduce((a, o) => a + Math.exp(-(t - o.t) * 1.5), 0);
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (3.4 + boost * 4.4 + rev * 2.0) * ddt;
          const bob = Math.sin(dist * 0.55) > 0.72 ? -1 : 0;

          d.set(sky);
          // Far solarpunk sky-spires / floating solar sails scrolling smoothly
          const fo = Math.floor(dist * 0.14);
          for (let y = hor - 17; y <= hor; y++) if (y >= 0) for (let x = 0; x < n; x++) {
            const c = far[(y - hor + 17) * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
          }
          // Scrolling aeroponic terrace deck
          for (let y = hor; y < n; y++) {
            const sp = y < GY - 1 ? 0.35 + 0.65 * (y - hor) / (GY - hor) : 1.15;
            const sh = Math.floor(dist * sp), ry = y - hor;
            for (let x = 0; x < n; x++) d[y * n + x] = deck[ry * GW + ((x + sh) % GW)];
          }
          // Luminous energy furrow etched behind the photonic plough
          for (let x = 0; x < 7 + ox; x++) {
            put(g, x, GY - 1, glassR[3]);
            if (((x + Math.floor(dist * 2)) & 1) === 0) put(g, x, GY, glassR[4]);
          }
          // Radiant solar-glass scanning beam ahead of nose
          const lx0 = 44 + ox, ly0 = 28 + bob;
          for (let s = 1; s < 14; s++) {
            const bx = lx0 + s, by = ly0 + s * 0.32, hw = 0.7 + s * 0.25;
            for (let y = Math.floor(by - hw); y <= Math.ceil(by + hw); y++) {
              if (bx < n && y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], glassR[3], 0.36 * (1 - s / 15));
            }
          }
          // Subtle glowing levitation shadow under wheels
          K.ell(g, 29 + ox, GY + 1, 18, 2, (x, y) => mix(d[y * n + x], glassR[1], 0.45));
          // Wheels & chassis
          wheel(Lw, W1, dist / r1); wheel(Lw, W2, dist / r2);
          cbox(g, Lw, ink, cx1 - r1 - 2, cy1 - r1 - 2, cx2 + r2 + 2, GY + 2);
          drawSprite(g, chassis, 0, bob);
          // Rising photonic energy rings from spire vent
          for (let k = Math.max(0, Math.floor((t - 2.0) / 0.6)); k * 0.6 <= t; k++) {
            const a = t - k * 0.6; if (a < 0 || a > 2.0) continue;
            const px = 36 + ox - a * (4.5 + boost * 3.5), py = 13 - a * 3.2 + bob, rr = 1.2 + a * 1.3;
            for (let ang = 0; ang < TAU; ang += 0.5) put(g, px + Math.cos(ang) * rr, py + Math.sin(ang) * rr * 0.55, a < 0.7 ? WHITE : glassR[3]);
          }
          // Floating solar-sail drone birds gliding behind (drawn to pointer on hold!)
          for (let k = 0; k < drones.length; k++) {
            const dr = drones[k];
            const gx = (hold ? mx * 0.48 + dr.bx * 0.52 : dr.bx) + Math.sin(t * dr.w + dr.p) * 3.5;
            const gy = (hold ? my * 0.48 + dr.by * 0.52 : dr.by) + Math.cos(t * dr.w * 1.4 + dr.p) * 2.0 - rev * 2;
            line(g, gx - 2, gy, gx + 2, gy, ceramR[4]);
            put(g, gx, gy - 1, ceramR[4]); put(g, gx, gy + 1, glassR[3]); put(g, gx + 1, gy, glassR[4]);
          }
          // Overdrive solar speed streaks on hold
          if (hold) {
            for (let k = 0; k < 4; k++) {
              const wy = 6 + k * 9, wx = ((Math.floor(n - t * 38 - k * 11) % n) + n) % n;
              line(g, wx, wy, Math.max(0, wx - 6), wy, glassR[3]);
            }
            K.glow(g, mx, my, 4, glassR[2], 2, 0.5); put(g, mx, my, WHITE);
          }
          // Tap solar-glass shockwave rings
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 1.0) continue;
            const rr = 1.5 + a * 9.5;
            for (let j = 0; j < 10; j++) {
              const ang = j * TAU / 10 + a * 2.2;
              put(g, tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, a < 0.35 ? WHITE : glassR[3]);
            }
          }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- LEGENDARY 2: CIRCUIT PLOUGH ----------------
      if (leg && leg.id === 2) {
        const lR = leg.R;
        const sigK = wpick(lR, [['Cyan Overclock', 38], ['Amber Bus', 32], ['Magenta Pulse', 30]]);
        const brdK = wpick(lR, [['Mainframe Towers', 38], ['Trace Matrix', 32], ['Core Reactor', 30]]);
        const pktK = wpick(lR, [['Bit Streams', 38], ['Laser Grid', 32], ['Logic Swarms', 30]]);
        T(g, 'Signal', sigK); T(g, 'Board', brdK); T(g, 'Packets', pktK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.4), hor = 25, GY = 45, ox = 2;
        const pal = sigK === 'Cyan Overclock'
          ? { v: ramp(['#060916', '#0a1024', '#121c3a', '#1c2c56']), n: ramp(['#0c4668', '#168ec4', '#2ce4ff', '#9af8ff', '#ecffff']), acc: hx('#ff7838') }
          : sigK === 'Amber Bus'
          ? { v: ramp(['#0c0816', '#160e24', '#241838', '#34224c']), n: ramp(['#6e2e0c', '#c85e14', '#ffa426', '#ffd872', '#fff8d4']), acc: hx('#30e4ff') }
          : { v: ramp(['#0a0818', '#140e2a', '#221644', '#34225e']), n: ramp(['#681258', '#ba2494', '#ff42cc', '#ffa2e8', '#ffe8fa']), acc: hx('#3ce8ff') };
        const ink = pal.v[0];

        // Precompute matte dark silicon PCB sky with chamfered traces & solder vias
        const sky = new Uint32Array(n * n), gs = { n, d: sky };
        K.bands(gs, 0, hor + 1, pal.v);
        const traces = [];
        for (let k = 0; k < 5; k++) {
          const y0 = 3 + k * 4, turn = 10 + ((k * 13 + lSeed) % 26), y1 = Math.max(1, y0 - 2);
          line(gs, 0, y0, turn, y0, pal.n[0]);
          line(gs, turn, y0, turn + 2, y1, pal.n[0]);
          line(gs, turn + 2, y1, n - 1, y1, pal.n[0]);
          put(gs, turn, y0, pal.n[1]); put(gs, turn + 2, y1, pal.n[2]);
          traces.push({ y0, turn, y1, spd: 18 + (k % 3) * 9, ph: lR.range(0, 1) });
        }
        if (brdK === 'Core Reactor') {
          const rx = 38, ry = 10;
          K.glow(gs, rx, ry, 12, pal.n[1], 3, 0.45);
          rect(gs, rx - 4, ry - 4, 9, 9, pal.v[2]);
          line(gs, rx - 4, ry - 4, rx + 4, ry - 4, pal.n[2]); line(gs, rx - 4, ry + 4, rx + 4, ry + 4, pal.n[2]);
          line(gs, rx - 4, ry - 4, rx - 4, ry + 4, pal.n[2]); line(gs, rx + 4, ry - 4, rx + 4, ry + 4, pal.n[2]);
          rect(gs, rx - 2, ry - 2, 5, 5, pal.n[2]); rect(gs, rx - 1, ry - 1, 3, 3, pal.n[4]);
          for (let j = -3; j <= 3; j += 2) {
            line(gs, rx - 7, ry + j, rx - 5, ry + j, pal.n[1]); line(gs, rx + 5, ry + j, rx + 7, ry + j, pal.n[1]);
          }
        } else if (brdK === 'Trace Matrix') {
          for (let x = 4; x < n; x += 9) {
            line(gs, x, 0, x, hor - 2, pal.n[0]);
            rect(gs, x - 1, (x + lSeed) % 16 + 2, 3, 3, pal.n[1]); put(gs, x, (x + lSeed) % 16 + 3, pal.n[3]);
          }
        }

        // Precompute microchip tower horizon strip (FW = 120)
        const FW = 120, far = new Uint32Array(FW * 14);
        if (brdK === 'Mainframe Towers') {
          for (let k = 0; k < 6; k++) {
            const bx = (k * 20 + 4) % FW, bw = 8 + (k & 1) * 4, bh = 5 + ((k + lSeed) % 3) * 3;
            for (let y = 0; y < bh; y++) for (let dx = 0; dx < bw; dx++) {
              const px = (bx + dx) % FW;
              far[(13 - y) * FW + px] = (y === bh - 1 || dx === 0 || dx === bw - 1) ? pal.n[1] : (y % 2 === 1 && dx > 1 && dx < bw - 2 && (dx & 1)) ? pal.n[0] : pal.v[1];
            }
            far[(13 - bh) * FW + ((bx + 2) % FW)] = pal.acc;
          }
        } else {
          for (let x = 0; x < FW; x++) {
            const h = (x % 14 < 6) ? 4 : 2;
            for (let y = 0; y < h; y++) far[(13 - y) * FW + x] = y === h - 1 ? pal.n[1] : pal.v[1];
          }
        }

        const cx1 = 20 + ox, cy1 = GY - 10, r1 = 10, cx2 = 39 + ox, cy2 = GY - 5, r2 = 5;
        const W1 = wheelCells(n, cx1, cy1, r1, { tyre: [pal.v[0], pal.v[1], pal.v[2], pal.n[2]], rim: pal.n, tw: 2.8, spokes: 6, web: pal.v[0], neon: pal.n[2], hubR: 2.8, lx: 0.6, ly: -0.7 });
        const W2 = wheelCells(n, cx2, cy2, r2, { tyre: [pal.v[0], pal.v[1], pal.v[2], pal.n[2]], rim: pal.n, tw: 1.8, spokes: 4, web: pal.v[0], neon: pal.n[2], hubR: 1.6, lx: 0.6, ly: -0.7 });

        // Pre-bake dark matte-silicon stealth tractor traced with razor-bright luminous PCB conduits
        const chassis = bakeSprite(n, L => {
          // Rear hard-light laser plough etching circuit traces
          line(L, 12 + ox, 28, 6 + ox, 32, pal.n[2]); K.thick(L, 12 + ox, 37, 6 + ox, 38, 2, pal.v[2]);
          rect(L, 4 + ox, 30, 3, 10, pal.v[2]); line(L, 5 + ox, 30, 5 + ox, 39, pal.n[2]);
          poly(L, [2 + ox, GY - 4, 7 + ox, GY - 4, 8 + ox, GY, 1 + ox, GY], pal.n[2]);
          rect(L, 3 + ox, GY - 3, 3, 2, pal.n[4]);
          // Matte silicon lower chassis & glowing bus core
          rect(L, 25 + ox, 31, 16, 6, pal.v[1]);
          line(L, 26 + ox, 34, 40 + ox, 34, pal.n[2]); put(L, 29 + ox, 34, pal.n[4]); put(L, 36 + ox, 34, pal.n[4]);
          // Angular Tron stealth bonnet with neon wireframe contour & PCB ribs
          for (let y = 24; y <= 30; y++) for (let x = 24 + ox; x <= 43 + ox; x++) {
            if (y === 24 && x === 43 + ox) continue;
            L.d[y * n + x] = y === 24 ? pal.n[3] : (y === 30 || x === 43 + ox) ? pal.n[2] : pal.v[2];
          }
          for (let k = 0; k < 3; k++) { rect(L, 33 + ox, 26 + k * 2, 7, 1, pal.n[1]); put(L, 33 + ox + k * 2, 26 + k * 2, pal.n[3]); }
          rect(L, 44 + ox, 25, 2, 8, pal.v[1]); rect(L, 44 + ox, 26, 2, 2, pal.n[4]); // blazing laser nose emitter
          // Glowing capacitor exhaust stack
          rect(L, 35 + ox, 13, 2, 11, pal.v[2]); line(L, 36 + ox, 13, 36 + ox, 23, pal.n[2]);
          rect(L, 34 + ox, 12, 4, 2, pal.n[3]); put(L, 35 + ox, 12, pal.n[4]);
          // Mudguard with razor-bright neon top rim
          for (let y = cy1 - r1 - 5; y <= cy1; y++) for (let x = cx1 - r1 - 5; x <= cx1 + r1 + 5; x++) {
            const dx = x + 0.5 - cx1, dy = y + 0.5 - cy1, dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (dd < r1 + 1.5 || dd > r1 + 4 || a > -0.5 || a < -Math.PI + 0.75) continue;
            L.d[y * n + x] = dd > r1 + 3.1 ? pal.n[3] : dd < r1 + 2.2 ? pal.n[1] : pal.v[2];
          }
          // Cyber-operator with Tron light-suit & blazing neon visor
          const fx = 18 + ox;
          rect(L, fx - 3, 13, 6, 9, pal.v[2]); line(L, fx - 3, 13, fx + 2, 13, pal.n[2]); line(L, fx, 14, fx, 21, pal.n[2]);
          rect(L, fx - 1, 8, 4, 5, pal.v[2]); line(L, fx - 1, 8, fx + 2, 8, pal.n[3]);
          rect(L, fx + 1, 9, 3, 2, pal.n[4]); put(L, fx + 2, 9, WHITE); // visor
          K.thick(L, fx + 1, 15, fx + 5, 17, 2, pal.v[2]); line(L, fx + 1, 15, fx + 5, 17, pal.n[2]);
          line(L, 24 + ox, 23, 23 + ox, 18, pal.n[2]); line(L, 21 + ox, 18, 26 + ox, 16, pal.n[3]);
          put(L, 29 + ox, 22, pal.acc); // status LED
        }, ink);

        const taps = [], Lw = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const rev = taps.reduce((a, o) => a + Math.exp(-(t - o.t) * 1.5), 0);
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (3.8 + boost * 5.0 + rev * 2.2) * ddt;
          const bob = Math.sin(dist * 0.7) > 0.78 ? 1 : 0;

          d.set(sky);
          // Zipping luminous data packets racing along sky PCB traces!
          for (let k = 0; k < traces.length; k++) {
            const tr = traces[k], px = Math.floor(((t * tr.spd * (1 + boost) + tr.ph * n) % n + n) % n);
            const py = px < tr.turn ? tr.y0 : px > tr.turn + 2 ? tr.y1 : tr.y0 - Math.round((px - tr.turn) * (tr.y0 - tr.y1) / 2);
            put(g, px, py, WHITE);
            if (px > 0) put(g, px - 1, py, pal.n[3]);
            if (px > 1) put(g, px - 2, py, pal.n[2]);
          }
          // Horizon microchip towers
          const fo = Math.floor(dist * 0.14);
          for (let y = hor - 13; y <= hor; y++) if (y >= 0) for (let x = 0; x < n; x++) {
            const c = far[(y - hor + 13) * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
          }
          // Perspective neon PCB ground deck
          for (let y = hor + 1; y < n; y++) {
            const z = (y - hor) / (n - hor), rowLine = ((y - hor) % (y < hor + 7 ? 3 : 4)) === 0;
            const colStep = 5 + z * 9, sh = dist * (0.4 + z * 1.8);
            for (let x = 0; x < n; x++) {
              const wx = x + sh, vLine = Math.floor(wx % colStep) === 0;
              let c = pal.v[0];
              if (y === GY) c = pal.n[2];
              else if (rowLine && vLine) c = pal.n[3];
              else if (rowLine || vLine) c = y > GY ? pal.n[1] : pal.n[0];
              d[y * n + x] = c;
            }
          }
          // Zipping data packets on ground bus lines
          for (let k = 0; k < 4; k++) {
            const gy = hor + 4 + k * 4, px = ((Math.floor(n - t * (20 + k * 6) - k * 11) % n) + n) % n;
            rect(g, px, gy, 2, 1, k === 0 ? pal.acc : pal.n[4]);
          }
          // Blazing newly-etched laser furrow behind the Circuit Plough
          for (let x = 0; x < 7 + ox; x++) {
            put(g, x, GY - 1, pal.n[3]);
            put(g, x, GY, ((x + Math.floor(dist * 2)) & 1) ? WHITE : pal.n[2]);
          }
          // Optional sweeping telemetry laser scan-bar
          if (pktK === 'Laser Grid') {
            const sx = Math.floor((t * 16) % n);
            for (let y = 0; y < n; y++) d[y * n + sx] = mix(d[y * n + sx], pal.n[2], 0.35);
          }
          // Headlight laser beam & neon underglow pool
          for (let s = 1; s < 14; s++) {
            const bx = 44 + ox + s; if (bx >= n) break;
            for (let y = 25 - (s >> 2); y <= 29 + (s >> 1); y++) if (y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], pal.n[3], 0.42 * (1 - s / 15));
          }
          K.ell(g, 29 + ox, GY + 1, 19, 2, (x, y) => mix(d[y * n + x], pal.n[2], 0.5));
          // Wheels & chassis
          wheel(Lw, W1, dist / r1); wheel(Lw, W2, dist / r2);
          cbox(g, Lw, ink, cx1 - r1 - 2, cy1 - r1 - 2, cx2 + r2 + 2, GY + 2);
          drawSprite(g, chassis, 0, bob);
          // Ascending square glowing data-bit exhaust packets
          for (let k = Math.max(0, Math.floor((t - 2.0) / 0.45)); k * 0.45 <= t; k++) {
            const a = t - k * 0.45; if (a < 0 || a > 2.0) continue;
            const px = 36 + ox - a * (5 + boost * 4), py = 11 - a * 3.8 + bob;
            rect(g, px, py, 2, 2, a < 0.6 ? pal.n[4] : a < 1.2 ? pal.n[2] : pal.n[1]);
          }
          // Logic-swarm bit drones trailing behind (flock to pointer on hold!)
          const nDr = pktK === 'Logic Swarms' ? 4 : 2;
          for (let k = 0; k < nDr; k++) {
            const bx = (hold ? mx * 0.48 + (5 + k * 4) * 0.52 : 5 + k * 4) + Math.sin(t * 2.2 + k * 1.9) * 3;
            const by = (hold ? my * 0.48 + (8 + k * 3) * 0.52 : 8 + k * 3) + Math.cos(t * 2.6 + k) * 2 - rev * 2;
            rect(g, bx - 1, by - 1, 3, 3, pal.n[1]); put(g, bx, by, k === 0 ? pal.acc : WHITE);
          }
          // Hold overclock streams & cursor node
          if (hold) {
            for (let k = 0; k < 4; k++) {
              const wy = 7 + k * 10, wx = ((Math.floor(n - t * 44 - k * 13) % n) + n) % n;
              line(g, wx, wy, Math.max(0, wx - 7), wy, pal.n[3]);
            }
            rect(g, mx - 1, my - 1, 3, 3, pal.n[3]); put(g, mx, my, WHITE);
          }
          // Tap expanding neon square circuit shockwaves!
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 1.0) continue;
            const rr = Math.round(2 + a * 9), c = a < 0.35 ? WHITE : pal.n[3];
            line(g, tp.x - rr, tp.y - rr, tp.x + rr, tp.y - rr, c);
            line(g, tp.x - rr, tp.y + rr, tp.x + rr, tp.y + rr, c);
            line(g, tp.x - rr, tp.y - rr, tp.x - rr, tp.y + rr, c);
            line(g, tp.x + rr, tp.y - rr, tp.x + rr, tp.y + rr, c);
          }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- STANDARD TRACTOR ----------------
      const rf = rareOf(g, 'Tractor', 'Golden Rooster', 'Barn Owl');
      const E = extraOf(g, 'Tractor');
      const skyVisK = g.home ? 'Open Sky' : wpick(E, [['Open Sky', 30], ['Biplane', 20], ['Balloon', 20], ['Rainbow', 16], ['Kite', 14]]);
      const trimVisK = g.home ? 'Plain' : wpick(E, [['Plain', 28], ['Racing Stripe', 22], ['Brass Grille', 20], ['Pennant Flag', 16], ['Mud Splatter', 14]]);
      T(g, 'Rare Find', rf.label);
      T(g, 'Tractor', colK); T(g, 'Rig', rigK); T(g, 'Light', timeK); T(g, 'Field', fieldK);
      T(g, 'Skyline', skyVisK); T(g, 'Trim', trimVisK);
      const L = TR_LIGHT[timeK], FLDDEF = TR_FIELD[fieldK];
      const B = under(TR_BODY[colK].body, L), RM = under(RIMS[TR_BODY[colK].rim], L), TY = under(TYRE, L), M = under(METAL, L);
      const SO = under(FLDDEF.soil, L), FLD = under(FLDDEF.crop, L), HG = under(HEDGE, L), SK = under(SKIN, L), J = under(JACKETS[jacK], L), CP = under(CAPS[capK], L);
      const SM = under(SMOKE, L), ink = L.ink, GW = mix(WHITE, L.key, 0.22), GG = under(ramp(['#4e5466', '#7c8496', '#aab0bc']), L);
      const gullMap = { w: GW, g: GG[1], d: GG[0], y: hx('#f0b040'), e: ink, l: hx('#d08a3a') };
      const HAY = under(ramp(['#6a4a1a', '#a47a2c', '#d8ae46', '#f2d274', '#fcf0b4']), L);
      const GLASS = under(ramp(['#527a9e', '#86b4d4', '#c4e4f4']), L);

      const GY = 45, hor = horBase, ox = oxBase;
      const sunX = sunXStd, sunY = sunYStd, sunR = timeK === 'Golden Hour' ? 3.6 : 3;
      const sky = skyBuf(n, hor, L, sunX, sunY, sunR, L.night ? R : null);
      const CW = 2 * n, cf = cloudStrip(R, n, CW, 3, hor - 7, L.clouds, sunSide);
      const cx1 = 20 + ox, cy1 = GY - 10, r1 = 10, cx2 = 39 + ox, cy2 = GY - 5, r2 = 5;
      const lv = (() => { const dx = sunX - 28, dy = sunY - 28, m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; })();
      const V = 3.2;

      // Far land along horizon (Farm, Windmill, Church, Hills)
      const FW = 120, far = new Uint32Array(FW * 13);
      const farCol = mix(HG[1], L.haze, timeK === 'Misty Dawn' ? 0.6 : 0.44), farLit = mix(HG[2], L.haze, timeK === 'Misty Dawn' ? 0.52 : 0.34);
      let millX = -1;
      for (let x = 0; x < FW; x++) {
        let h = K.hash(x >> 2, 3, seed) < 0.45 ? 2 + Math.round(K.hash(x, 4, seed) * 2) : K.hash(x >> 3, 5, seed) < 0.35 ? 1 : 0;
        if (farK === 'Hills') h = Math.round(3 + 2.6 * Math.sin(x / FW * TAU * 2 + seed) + 1.4 * Math.sin(x / FW * TAU * 5));
        for (let y = 0; y < h; y++) far[(12 - y) * FW + x] = (K.hash(x, y, seed + 1) < 0.25 && y === h - 1) ? farLit : farCol;
      }
      if (farK === 'Farm' || farK === 'Church' || farK === 'Windmill') {
        const bx = 55 + R.int(-10, 10), wall = mix(hx('#c4b298'), L.haze, 0.42), roof = mix(hx('#7a3830'), L.haze, 0.42), dark = mix(HG[0], L.haze, 0.42);
        if (farK === 'Farm') {
          for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) far[(12 - y) * FW + bx + x] = y < 3 ? wall : roof;
          for (let y = 5; y < 7; y++) for (let x = 1 + (y - 5); x < 7 - (y - 5); x++) far[(12 - y) * FW + bx + x] = roof;
          for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) far[(12 - y) * FW + bx + 11 + x] = y < 7 - Math.abs(x - 4) * 0.65 ? (y < 2 ? dark : mix(hx('#963428'), L.haze, 0.4)) : 0;
          if (L.night) far[(12 - 2) * FW + bx + 2] = far[(12 - 2) * FW + bx + 5] = hx('#ffd87a');
        } else if (farK === 'Church') {
          for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) far[(12 - y) * FW + bx + x] = wall;
          for (let y = 8; y < 12; y++) far[(12 - y) * FW + bx + 1] = dark;
          for (let y = 0; y < 4; y++) for (let x = 3; x < 10; x++) far[(12 - y) * FW + bx + x] = y < 3 ? wall : roof;
        } else {
          millX = bx + 2;
          for (let y = 0; y < 8; y++) for (let x = 0; x < 5 - (y > 4 ? 1 : 0); x++) far[(12 - y) * FW + bx + x + (y > 4 ? 1 : 0)] = y === 7 ? roof : wall;
        }
      }

      // Precompute scrolling ploughed field strip (GRW wide) to avoid per-pixel K.hash every frame!
      const GRW = 100, rowOf = new Int8Array(n), rowTop = new Uint8Array(n);
      { let y = hor + 2, k = 0; while (y < GY - 1) { const h = 1 + Math.floor((y - hor) / (GY - hor) * 3.2); for (let j = 0; j < h && y + j < n; j++) { rowOf[y + j] = j === 0 ? 2 : j === h - 1 && h > 2 ? 0 : 1; rowTop[y + j] = k & 255; } y += h; k++; } }
      const fieldStrip = new Uint32Array(GRW * n);
      for (let y = hor + 2; y < GY - 1; y++) {
        const k = cl((y - hor) / (GY - hor), 0, 1), ro = rowOf[y];
        const sR = SO.map(c => mix(c, L.haze, 0.35 * (1 - k) * (1 - k)));
        for (let x = 0; x < GRW; x++) {
          const h = K.hash(x >> 1, rowTop[y], seed);
          let c = ro === 2 ? sR[3] : ro === 1 ? sR[2] : sR[1];
          if (h < 0.14) c = sR[ro === 2 ? 4 : 1]; else if (h > 0.88) c = sR[ro === 0 ? 0 : 2];
          if (fieldK === 'Lavender' && ro === 2 && (x % 3) !== 0) c = mix(FLD[2], L.haze, 0.3 * (1 - k));
          fieldStrip[y * GRW + x] = c;
        }
      }
      // Precompute near verge strip (GRW wide)
      const vergeSoil = new Uint32Array(GRW * 6), vergeCrop = new Uint32Array(GRW * 6);
      for (let y = 0; y < 6; y++) for (let x = 0; x < GRW; x++) {
        const hs = K.hash(x >> 1, y, seed + 5);
        vergeSoil[y * GRW + x] = hs < 0.15 ? SO[y === 0 ? 4 : 0] : (y === 0 ? SO[3] : y === 1 ? SO[2] : SO[1]);
        vergeCrop[y * GRW + x] = (y === 0 || y === 3) ? FLD[3] : ((x + y) & 1) ? FLD[2] : FLD[1];
      }

      // Pre-bake static tractor body + rig + farmer into a crisp outlined sprite!
      const stackX = 35 + ox, stackTop = rigK === 'Steam' ? 8 : 13, plX = 5 + ox;
      const bodySp = bakeSprite(n, Lb => {
        // Engine block
        for (let y = 31; y <= 37; y++) for (let x = 25 + ox; x <= 40 + ox; x++) Lb.d[y * n + x] = y === 31 ? M[3] : y === 37 ? M[1] : M[2];
        for (let k = 0; k < 4; k++) { rect(Lb, 28 + ox + k * 3, 32, 2, 2, M[3]); put(Lb, 28 + ox + k * 3, 32, M[4]); }
        rect(Lb, 26 + ox, 35, 14, 1, M[1]);
        // Bonnet
        for (let y = 24; y <= 30; y++) for (let x = 24 + ox; x <= 43 + ox; x++) {
          const r = y - 24; if (r === 0 && x === 43 + ox) continue;
          let c = r === 0 ? B[4] : r === 1 ? B[3] : r === 6 ? B[1] : B[2];
          if (x === 43 + ox && r > 0) c = lv[0] > 0 ? B[3] : B[1];
          Lb.d[y * n + x] = c;
        }
        for (let k = 0; k < 3; k++) rect(Lb, 35 + ox, 26 + Math.floor(k * 1.5), 5, 1, B[1]);
        rect(Lb, 24 + ox, 29, 13, 1, B[3]);
        // Grille & front weight
        for (let y = 25; y <= 33; y++) for (let x = 44 + ox; x <= 45 + ox; x++) Lb.d[y * n + x] = (y & 1) ? M[0] : M[2];
        rect(Lb, 42 + ox, 33, 5, 3, M[1]); rect(Lb, 42 + ox, 33, 5, 1, M[3]);
        // Scuttle & dash
        for (let y = 21; y <= 30; y++) for (let x = 21 + ox + Math.max(0, 23 - y); x <= 24 + ox; x++) Lb.d[y * n + x] = y === 21 ? B[3] : x === 24 + ox ? B[1] : B[2];
        // Exhaust stack (tall brass-banded funnel for Steam rig!)
        if (rigK === 'Steam') {
          rect(Lb, stackX, stackTop + 2, 2, 14, M[1]); rect(Lb, stackX + 1, stackTop + 2, 1, 14, M[3]);
          rect(Lb, stackX - 1, stackTop, 4, 2, HAY[3]); rect(Lb, stackX, stackTop + 6, 2, 1, HAY[3]);
          K.ell(Lb, 30 + ox, 22, 3, 2.4, (x, y, nx, ny) => ny < 0 ? HAY[4] : HAY[2]);
        } else {
          rect(Lb, stackX, stackTop + 1, 1, 11, M[2]); rect(Lb, stackX + 1, stackTop + 1, 1, 11, M[3]);
          rect(Lb, stackX - 1, stackTop, 4, 1, M[1]); rect(Lb, stackX - 1, 21, 4, 1, M[1]);
          rect(Lb, 29 + ox, 20, 3, 4, M[2]); rect(Lb, 31 + ox, 20, 1, 4, M[3]); rect(Lb, 28 + ox, 19, 5, 1, M[1]);
        }
        // Headlamp
        rect(Lb, 39 + ox, 22, 3, 2, M[1]); put(Lb, 41 + ox, 22, L.lamp || M[4]); put(Lb, 41 + ox, 23, L.lamp ? mix(L.lamp, B[3], 0.4) : M[3]);
        // Seat
        rect(Lb, 13 + ox, 16, 2, 6, M[1]); rect(Lb, 13 + ox, 16, 1, 6, M[0]);
        // Glass safety cab behind farmer
        if (rigK === 'Cab') {
          rect(Lb, 12 + ox, 6, 15, 16, GLASS[1]);
          for (let y = 7; y <= 20; y++) { put(Lb, 13 + ox + ((y - 7) >> 1), y, GLASS[2]); }
          rect(Lb, 11 + ox, 5, 17, 2, B[3]); rect(Lb, 12 + ox, 5, 15, 1, B[4]);
          rect(Lb, 12 + ox, 6, 2, 17, B[2]); rect(Lb, 25 + ox, 6, 2, 17, B[2]);
          rect(Lb, 22 + ox, 3, 2, 2, hx('#f4a028')); // roof amber beacon
        }
        // Farmer
        const fx = 18 + ox;
        for (let y = 13; y <= 21; y++) for (let x = fx - 3; x <= fx + 2; x++) {
          if (y === 13 && (x === fx - 3 || x === fx + 2)) continue;
          Lb.d[y * n + x] = x === fx + 2 ? J[3] : x === fx - 3 ? J[1] : J[2];
        }
        rect(Lb, fx - 1, 13, 3, 1, J[3]);
        for (let y = 8; y <= 12; y++) for (let x = fx - 1; x <= fx + 2; x++) Lb.d[y * n + x] = x === fx - 1 ? SK[1] : x === fx + 2 ? SK[3] : SK[2];
        put(Lb, fx + 3, 10, SK[2]); put(Lb, fx + 1, 9, ink); put(Lb, fx, 10, SK[1]); put(Lb, fx + 2, 11, SK[1]);
        rect(Lb, fx - 2, 6, 5, 1, CP[3]); rect(Lb, fx - 2, 7, 7, 1, CP[2]); rect(Lb, fx + 3, 7, 2, 1, CP[1]);
        K.thick(Lb, fx + 1, 15, fx + 4, 17, 2, J[1]); rect(Lb, fx + 5, 16, 2, 2, SK[2]);
        line(Lb, 24 + ox, 23, 23 + ox, 18, M[1]); line(Lb, 21 + ox, 18, 26 + ox, 16, M[0]); line(Lb, 21 + ox, 17, 25 + ox, 16, M[2]);
        // Mudguard
        for (let y = cy1 - r1 - 5; y <= cy1; y++) for (let x = cx1 - r1 - 5; x <= cx1 + r1 + 5; x++) {
          const dx = x + 0.5 - cx1, dy = y + 0.5 - cy1, dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
          if (dd < r1 + 1.5 || dd > r1 + 4 || a > -0.5 || a < -Math.PI + 0.75) continue;
          const l = -(dy / dd) * 0.8 + (dx / dd) * lv[0] * 0.4;
          Lb.d[y * n + x] = dd > r1 + 3.2 ? (l > 0.5 ? B[4] : B[3]) : dd < r1 + 2.2 ? B[1] : (l > 0.6 ? B[3] : B[2]);
        }
        rect(Lb, 28 + ox, 29, 6, 2, M[1]);
        // Front Hay Loader arm + rolled golden bale!
        if (rigK === 'Hay Loader') {
          K.thick(Lb, 31 + ox, 29, 44 + ox, 18, 2, M[2]); line(Lb, 31 + ox, 28, 44 + ox, 17, M[3]);
          K.ell(Lb, 44 + ox, 16, 4.3, 4.3, (x, y, nx, ny) => {
            const rr = Math.hypot(nx, ny);
            const swirl = Math.sin(rr * 8 + Math.atan2(ny, nx) * 2) > 0.2;
            return ny < -0.35 ? HAY[4] : swirl ? HAY[3] : ny > 0.4 ? HAY[1] : HAY[2];
          });
        }
        // Farm collie perched on rear mudguard if rolled
        if (hasDog && rigK !== 'Cab') {
          rect(Lb, 10 + ox, 20, 4, 4, hx('#2a2430')); rect(Lb, 13 + ox, 21, 2, 2, hx('#f4eee4')); put(Lb, 14 + ox, 20, ink);
        }
      }, ink);

      // Pre-bake rear plough unit
      const ploughSp = bakeSprite(n, Lp => {
        line(Lp, 12 + ox, 27, plX + 1, 31, M[1]); line(Lp, 12 + ox, 28, plX + 1, 32, M[0]);
        K.thick(Lp, 13 + ox, 38, plX + 1, 39, 2, M[1]);
        rect(Lp, plX, 30, 2, 11, M[2]); rect(Lp, plX + 1, 30, 1, 11, M[3]);
        K.thick(Lp, plX + 1, 33, plX - 7, 38, 2, B[1]); line(Lp, plX + 1, 32, plX - 7, 37, B[2]);
        for (const bx of [plX - 1, plX - 6]) {
          K.thick(Lp, bx + 1, 35, bx + 2, GY - 3, 2, M[1]);
          poly(Lp, [bx - 1, GY - 4, bx + 3, GY - 4, bx + 4, GY, bx - 2, GY], M[3]);
          line(Lp, bx, GY - 3, bx + 3, GY - 1, M[4]);
          K.ell(Lp, bx - 2, GY - 1.5, 2.4, 1.5, (x, y, nx, ny) => (ny < -0.3 ? SO[3] : SO[2]));
        }
      }, ink);

      const gulls = [];
      for (let k = 0; k < nG; k++) gulls.push({ fly: k < Math.max(1, nG - 1), bx: R.range(0, 8), by: R.range(2, hor - 8), ax: R.range(2, 4.5), ay: R.range(1, 2.5), w: R.range(0.55, 0.95), p: R.range(0, TAU), p2: R.range(0, TAU), rate: R.range(5, 7) });
      gulls.sort((a, b) => a.by - b.by);
      const Lw = K.layer(n), Lg = K.layer(n);
      const W1 = wheelCells(n, cx1, cy1, r1, { tyre: TY, rim: RM, tw: 3, lugs: 18, holes: 6, hubR: 2.6, lx: lv[0], ly: lv[1] });
      const W2 = wheelCells(n, cx2, cy2, r2, { tyre: TY, rim: RM, tw: 2, lugs: 0, holes: 4, hubR: 1.6, lx: lv[0], ly: lv[1] });
      const taps = [], crumbs = [];
      let boost = 0, dist = 0, lastT = 0;

      return (t, dt) => {
        const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
        const hold = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          taps.push({ t, x: tx, y: ty });
          crumbs.push({ t, x: tx, y: ty });
        }
        while (taps.length > 5) taps.shift();
        while (crumbs.length > 4) crumbs.shift();
        const rev = taps.reduce((a, o) => a + Math.exp(-(t - o.t) * 1.5), 0);
        boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
        dist += (V + boost * 3.8 + rev * 1.8) * ddt;
        const off = dist, bob = Math.sin(off * 0.55) + Math.sin(off * 1.3 + 1) > 1.35 ? 1 : 0;

        // Sky & clouds
        const co = (t * 0.6) | 0;
        for (let y = 0; y <= hor; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, v = cf[y * CW + ((x + co) % CW)];
          d[i] = v ? L.cloud[v - 1] : sky[i];
        }
        // Extra Skyline diversity visual (Rainbow / Balloon / Biplane / Kite)
        if (skyVisK === 'Rainbow') {
          for (let x = 2; x < n - 2; x++) {
            const u = (x - n * 0.48) / 21;
            if (u * u < 1) {
              const ry = Math.round(hor - 2 - Math.sqrt(1 - u * u) * 14);
              for (let cI = 0; cI < 4; cI++) {
                const yy = ry + cI;
                const rc = cI === 0 ? 0xff585cec : cI === 1 ? 0xff48b4f4 : cI === 2 ? 0xff78c868 : 0xffeca85c;
                if (yy >= 0 && yy < hor) d[yy * n + x] = mix(d[yy * n + x], rc, 0.42);
              }
            }
          }
        } else if (skyVisK === 'Balloon') {
          const bx = Math.round(8 + ((t * 1.1) % (n - 14))), by = Math.round(6 + Math.sin(t * 1.1) * 1.8);
          K.ell(g, bx, by, 3.2, 3.8, (x, y, nx, ny) => ((Math.round(x - bx) & 1) ? hx('#e84a42') : hx('#f6d458')));
          put(g, bx, by + 4, ink); rect(g, bx - 1, by + 5, 2, 2, hx('#7a4e2a'));
        } else if (skyVisK === 'Biplane') {
          const px = Math.round(((t * 6.5) % (n + 14)) - 7), py = Math.round(6 + Math.sin(t * 2.2) * 1.4);
          rect(g, px - 3, py, 6, 2, hx('#d63a34'));
          line(g, px - 2, py - 2, px + 2, py - 2, hx('#f4ece0'));
          put(g, px - 3, py - 1, hx('#d63a34')); put(g, px + 3, py + (Math.floor(t * 16) & 1), hx('#e8e4dc'));
        } else if (skyVisK === 'Kite') {
          const kx = Math.round(36 + Math.sin(t * 1.9) * 3), ky = Math.round(6 + Math.cos(t * 2.3) * 1.8);
          line(g, kx, ky + 2, kx - 5, hor - 1, mix(ink, L.haze, 0.5));
          put(g, kx, ky - 2, hx('#f04a42')); rect(g, kx - 1, ky - 1, 3, 2, hx('#f8d248')); put(g, kx, ky + 1, hx('#4a94dc'));
          put(g, kx - 1, ky + 3, hx('#f04a42')); put(g, kx - 3, ky + 4 + (Math.floor(t * 4) & 1), hx('#f8d248'));
        }
        // Far land & optional spinning windmill sails
        const fo = Math.floor(off * 0.12);
        for (let y = hor - 12; y <= hor; y++) if (y >= 0) for (let x = 0; x < n; x++) {
          const c = far[(y - hor + 12) * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
        }
        if (millX >= 0) {
          const sx = ((millX - fo) % FW + FW) % FW;
          if (sx < n + 5) {
            const ang = t * 1.2, sc = mix(hx('#e8dec8'), L.haze, 0.35);
            for (let j = 0; j < 4; j++) line(g, sx, hor - 6, sx + Math.cos(ang + j * Math.PI / 2) * 4.5, hor - 6 + Math.sin(ang + j * Math.PI / 2) * 4.5, sc);
          }
        }
        // Horizon field border + precomputed scrolling furrows
        const fEdge = mix(FLD[2], L.haze, 0.5);
        for (let x = 0; x < n; x++) d[(hor + 1) * n + x] = fEdge;
        for (let y = hor + 2; y < GY - 1; y++) {
          const k = (y - hor) / (GY - hor), sh = Math.floor(off * (0.25 + 0.75 * k));
          for (let x = 0; x < n; x++) d[y * n + x] = fieldStrip[y * GRW + ((x + sh) % GRW)];
        }
        // Tractor strip & verge
        const sh1 = Math.floor(off), sh2 = Math.floor(off * 1.25);
        for (let y = GY - 1; y < n; y++) {
          const near = y > GY + 1, ry = y - (GY - 1), sh = near ? sh2 : sh1;
          for (let x = 0; x < n; x++) {
            d[y * n + x] = (!near && x < plX - 1) ? vergeSoil[ry * GRW + ((x + sh) % GRW)] : vergeCrop[ry * GRW + ((x + sh) % GRW)];
          }
        }
        // Dawn mist
        if (L.mist) for (let x = 0; x < n; x++) {
          const top = hor - 2 + Math.round(1.2 * Math.sin((x + t * 1.1) * 0.22));
          for (let y = Math.max(0, top); y < GY; y++) {
            const i = y * n + x, k = y < top + 2 ? 0.45 : y < hor + 7 ? 0.55 : 0.22;
            d[i] = mix(d[i], L.mist[y < top + 2 ? 2 : 1], k);
          }
        }
        // Headlamp cone at dawn/rain/twilight or when revving
        if (L.lamp || rev > 0.3) {
          const beam = L.lamp || hx('#fff0b8'), lx0 = 42 + ox, ly0 = 23 + bob;
          for (let s = 1; s < 12; s++) {
            const bx = lx0 + s, by = ly0 + s * 0.45, hw = 0.6 + s * 0.24;
            for (let y = Math.floor(by - hw); y <= Math.ceil(by + hw); y++) {
              if (bx < n && y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], beam, (L.night ? 0.45 : 0.25) * (1 - s / 13));
            }
          }
        }
        // Shadow
        K.ell(g, 29 + ox - lv[0] * 3, GY + 1, 18, 2.2, (x, y) => mix(d[y * n + x], L.amb, 0.45));
        // Walking gull in furrow
        for (let k = 0; k < gulls.length; k++) {
          const G = gulls[k]; if (G.fly) continue;
          const u = frac((off * 0.8 + G.p * 5) / 22), gx = plX - 3 - u * 22;
          K.blit(Lg, Math.sin(t * 2 + G.p) > 0.3 ? GULL.peck : GULL.stand, gx, GY - 6, gullMap);
        }
        cbox(g, Lg, mix(ink, SO[1], 0.3), 0, GY - 8, plX + 2, GY + 2);
        // Plough + big rear wheel + pre-baked chassis + front wheel
        drawSprite(g, ploughSp, 0, bob);
        wheel(Lw, W1, off / r1);
        cbox(g, Lw, ink, cx1 - r1 - 2, cy1 - r1 - 2, cx1 + r1 + 2, GY + 2);
        drawSprite(g, bodySp, 0, bob);
        if (rigK === 'Cab' && ((Math.floor(t * 5) & 1) === 0)) put(g, 23 + ox, 3 + bob, hx('#fff4b8')); // flashing roof beacon
        // Extra Trim diversity visual on tractor body
        if (trimVisK === 'Racing Stripe') {
          rect(g, 25 + ox, 27 + bob, 18, 1, hx('#f8f2e4')); rect(g, 25 + ox, 28 + bob, 18, 1, hx('#f0c848'));
        } else if (trimVisK === 'Brass Grille') {
          for (let y = 25; y <= 33; y++) { put(g, 44 + ox, y + bob, (y & 1) ? hx('#8a6018') : hx('#f2c84c')); put(g, 45 + ox, y + bob, (y & 1) ? hx('#b88424') : hx('#fff0a8')); }
        } else if (trimVisK === 'Pennant Flag') {
          line(g, 11 + ox, 14 + bob, 11 + ox, 25 + bob, M[3]);
          const fl = Math.sin(t * 7) > 0 ? 1 : 0;
          rect(g, 6 + ox, 14 + bob + fl, 5, 2, hx('#e83c38')); put(g, 5 + ox, 15 + bob + fl, hx('#f4d248'));
        } else if (trimVisK === 'Mud Splatter') {
          for (let m = 0; m < 6; m++) put(g, 25 + ox + m * 3, 29 + bob + (m & 1), SO[m & 1 ? 1 : 2]);
          put(g, 12 + ox, 26 + bob, SO[1]); put(g, 15 + ox, 24 + bob, SO[2]);
        }
        // Rare Find overlays on Tractor
        if (rf.tier === 1) {
          // Rare · Golden Rooster hood mascot + gleaming sparkle + harvest ribbon
          const rx = 42 + ox, ry = 23 + bob;
          put(g, rx, ry - 3, hx('#e03830')); // comb
          put(g, rx, ry - 2, hx('#ffd44c')); put(g, rx + 1, ry - 2, hx('#fff2a8'));
          put(g, rx - 1, ry - 1, hx('#c88e1e')); put(g, rx, ry - 1, hx('#ffd44c')); put(g, rx + 1, ry - 1, hx('#e8ac28'));
          put(g, rx, ry, hx('#986814'));
          const sw = Math.sin(t * 7) > 0 ? 1 : 0;
          put(g, rx - 2, ry - 1 + sw, hx('#e83c38')); put(g, rx - 3, ry - 1 + sw, hx('#ffd44c'));
          if ((Math.floor(t * 5) % 4) === 0) { put(g, rx + 1, ry - 3, WHITE); put(g, rx + 2, ry - 2, hx('#fff4b8')); }
        } else if (rf.tier === 2) {
          // Secret · Barn Owl swooping gracefully alongside the tractor
          const oxW = Math.round(8 + 20 * (0.5 + 0.5 * Math.sin(t * 0.85))), oyW = Math.round(9 + Math.sin(t * 2.1) * 3.5);
          const wf = Math.floor(t * 6) & 1;
          rect(g, oxW - 1, oyW, 3, 2, hx('#f6f0e2'));
          put(g, oxW + 1, oyW, hx('#e4c89a')); put(g, oxW + 2, oyW, hx('#261e24')); // face disc & eye
          line(g, oxW - 4, oyW + (wf ? -2 : 1), oxW - 1, oyW, hx('#e6d2ae'));
          line(g, oxW + 1, oyW, oxW + 4, oyW + (wf ? -2 : 1), hx('#f6f0e2'));
          put(g, oxW - 4, oyW + (wf ? -2 : 1), hx('#b89468'));
        }
        wheel(Lw, W2, off / r2);
        cbox(g, Lw, ink, cx2 - r2 - 2, cy2 - r2 - 2, cx2 + r2 + 2, cy2 + r2 + 2);

        // Foreground crop / pumpkins / wildflowers scrolling fastest
        for (let x = 0; x < n; x++) {
          const wx = x + sh2, h = K.hash(wx, 11, seed);
          if (FLDDEF.pumpkin && (wx % 11) === 0) {
            rect(g, x, GY + 1, 3, 2, FLDDEF.accent); put(g, x + 1, GY, FLD[2]);
          } else if (h < 0.28) {
            put(g, x, GY + 1, FLD[h < 0.12 ? 4 : 3]); put(g, x, GY + 2, FLD[2]);
            if (h < 0.08) put(g, x, GY, FLDDEF.accent);
          }
        }
        // Clods & mud rooster-tail thrown behind plough and rear lugs
        const clodStep = hold ? 0.14 : 0.24;
        for (let k = Math.max(0, Math.floor((t - 0.7) / clodStep)); k * clodStep <= t; k++) {
          const a = t - k * clodStep, hh = K.hash(k, 3, seed); if (a > 0.7) continue;
          const x = plX - 3 - a * (5 + hh * 5 + boost * 4), y = GY - 3 - a * (9 + boost * 4) + a * a * 16;
          rect(g, x, y, 2, hh < 0.5 ? 1 : 2, hh < 0.5 ? SO[3] : SO[2]);
        }
        // Exhaust puffs (regular + tap turbo bursts + hold stream!)
        const pStep = hold ? 0.45 : rigK === 'Steam' ? 0.65 : 1.05;
        for (let k = Math.max(0, Math.floor((t - 2.6) / pStep)); k * pStep <= t; k++) {
          const t0 = k * pStep + K.hash(k, 1, seed) * 0.12, a = t - t0;
          if (a < 0 || a > 2.4) continue;
          const u = a / 2.4, r = (rigK === 'Steam' ? 1.8 : 1.3) + a * 0.9 - (u > 0.8 ? (u - 0.8) * 9 : 0);
          if (r < 0.6) continue;
          const px = stackX + 1 - a * (V + boost * 2.5 + 1.4), py = stackTop - 2 - a * 2.8 + bob;
          const lit = rigK === 'Steam' ? hx('#fff8ee') : mix(SM[3], L.key, 0.15), base = rigK === 'Steam' ? hx('#dcd8e0') : mix(SM[2], L.haze, u * 0.3);
          K.ell(Lg, px, py, r, r * 0.85, (x, y, nx, ny) => ny < 0 ? lit : base);
        }
        for (const tp of taps) {
          for (let j = 0; j < 2; j++) {
            const a = t - (tp.t + j * 0.32); if (a < 0 || a > 2.8) continue;
            const r = 2.0 + a * 1.2 - (a > 2.2 ? (a - 2.2) * 8 : 0); if (r < 0.6) continue;
            const px = stackX + 1 - a * (V + 2.2), py = stackTop - 2 - a * 3.4 + bob;
            K.ell(Lg, px, py, r, r * 0.85, (x, y, nx, ny) => ny < 0 ? SM[3] : SM[1]);
          }
        }
        cbox(g, Lg, mix(ink, L.sky[2], 0.45), 0, 0, n - 1, 24);
        // Flying gulls (swoop toward pointer on hold or toward tossed crumbs on tap!)
        const activeCrumb = crumbs.length && t - crumbs[crumbs.length - 1].t < 2.0 ? crumbs[crumbs.length - 1] : null;
        for (const G of gulls) {
          if (!G.fly) continue;
          let tx = G.bx + G.ax * Math.sin(G.w * t + G.p) + rev * 2;
          let ty = G.by + G.ay * Math.sin(1.7 * G.w * t + G.p2) - rev * 2.5;
          if (hold) { tx = tx * 0.5 + (mx - 6) * 0.5; ty = ty * 0.5 + cl(my - 4, 1, hor - 4) * 0.5; }
          else if (activeCrumb) { tx = tx * 0.65 + (activeCrumb.x - 5) * 0.35; ty = ty * 0.65 + cl(activeCrumb.y - 3, 1, hor - 3) * 0.35; }
          K.blit(Lg, (rev > 0.3 || hold) ? (Math.floor(t * 10) & 1 ? GULL.up : GULL.down) : gullFrame(t, G.p, G.rate), tx, ty, gullMap);
        }
        cbox(g, Lg, ink, 0, 0, n - 1, hor + 5);
        // Tap bursts right at (tp.x, tp.y): flying clods if ground, grain/spark burst if sky!
        for (const tp of taps) {
          const a = t - tp.t; if (a < 0 || a > 1.1) continue;
          const onGround = tp.y > hor + 2;
          for (let j = 0; j < 7; j++) {
            const ang = -Math.PI + j * 0.5 + 0.15, sp = 5 + (j % 3) * 3;
            const px = tp.x + Math.cos(ang) * sp * a - (onGround ? a * 4 : 0);
            const py = tp.y + Math.sin(ang) * sp * a + a * a * 12;
            rect(g, px, py, onGround ? 2 : 1, onGround ? 2 : 1, onGround ? (j & 1 ? SO[3] : FLDDEF.accent) : hx('#fff2a8'));
          }
        }
        // Rain streaks or twilight fireflies
        if (L.rain) {
          for (let k = 0; k < 24; k++) {
            const rx = (Math.floor(K.hash(k, 1, seed + 3) * n - t * 14) % n + n) % n;
            const ry = Math.floor(K.hash(k, 2, seed + 3) * n + t * 34) % n;
            line(g, rx, ry, rx - 1, Math.min(n - 1, ry + 3), hx('#b8cce6'));
          }
        } else if (L.night) {
          for (let k = 0; k < 9; k++) {
            const fx = (Math.floor(K.hash(k, 5, seed) * n - t * 3) % n + n) % n;
            const fy = hor + 2 + Math.floor(K.hash(k, 6, seed) * 16 + Math.sin(t * 3 + k) * 2);
            if (((Math.floor(t * 4) + k) & 1) === 0) put(g, fx, fy, hx('#ffe688'));
          }
        }
        if (flip) mirror(g);
      };
    },
  });

  // ================================================================ 2. BICYCLE RIDE
  const BK_LIGHT = {
    Morning: {
      sky: ramp(['#4684ce', '#609edc', '#82b6e6', '#a6cced', '#cce0f0']), cloud: ramp(['#a4bcdc', '#dce8f4', '#f8fcff']), sun: ramp(['#fff2c0', '#fffcec']), glow: hx('#fff6d8'), glowR: 11, glowA: 0.4,
      amb: hx('#3a4a7a'), key: hx('#fff4d8'), sh: 0.12, lt: 0.14, ink: hx('#1e1c2e'), haze: hx('#b4d0ea'), clouds: 3, sunY: [5, 9],
    },
    Golden: {
      sky: ramp(['#5678be', '#7696c8', '#a4b0c4', '#d8c0a0', '#f2d49c']), cloud: ramp(['#a890a4', '#f0cca8', '#fff2d8']), sun: ramp(['#ffe6a8', '#fffae6']), glow: hx('#ffe2a8'), glowR: 15, glowA: 0.55,
      amb: hx('#3e3c6a'), key: hx('#ffd090'), sh: 0.2, lt: 0.3, ink: hx('#221626'), haze: hx('#e0c4a0'), clouds: 3, sunY: [8, 13],
    },
    Evening: {
      sky: ramp(['#382e70', '#583a7e', '#884a80', '#c06278', '#ec8a6a', '#f8b878']), cloud: ramp(['#5a3c74', '#c06c80', '#fab070']), sun: ramp(['#ffd27a', '#fff2c0']), glow: hx('#ffb45a'), glowR: 16, glowA: 0.55,
      amb: hx('#2c2250'), key: hx('#ffa860'), sh: 0.42, lt: 0.38, ink: hx('#1a1028'), haze: hx('#a87292'), clouds: 2, sunY: [14, 17], lamp: hx('#ffe6a0'),
    },
    'Starry Dusk': {
      sky: ramp(['#0e1436', '#182252', '#26326c', '#404484', '#6c568c']), cloud: ramp(['#242a58', '#444678', '#746494']), sun: ramp(['#f6e8c8', '#fffaf0']), glow: hx('#c8d8f8'), glowR: 11, glowA: 0.35,
      amb: hx('#181c44'), key: hx('#e4dcff'), sh: 0.5, lt: 0.24, ink: hx('#101024'), haze: hx('#383e6e'), clouds: 1, sunY: [5, 9], lamp: hx('#ffe89a'), night: 1,
    },
  };
  const FRAMES = { Blue: ramp(['#1e3050', '#36588c', '#5a86c0', '#8ab4e0', '#c4ddf4']), Red: ramp(['#3a1014', '#701c22', '#a82c2e', '#d4483a', '#f08a6a']), Cream: ramp(['#5a4a3a', '#9a8668', '#d4c4a0', '#efe4c6', '#fffaea']), Yellow: ramp(['#4a3410', '#8a6418', '#d0a028', '#f0c848', '#fce894']), Mint: ramp(['#183836', '#2a665e', '#489886', '#7ac4aa', '#bce8d2']) };
  const SCARVES = { Red: ramp(['#5a0e18', '#a01c28', '#d8343a', '#f4705a']), Yellow: ramp(['#6a4a08', '#c08a10', '#f0c020', '#fce070']), Emerald: ramp(['#10382e', '#1c664a', '#309a68', '#68c892']), Striped: ramp(['#5a0e18', '#a01c28', '#d8343a', '#f4f0e8']) };
  const COATS = { Navy: ramp(['#161c34', '#24304e', '#36486e', '#566a90']), Mustard: ramp(['#4a3410', '#7a5a1c', '#a88228', '#cca84a']), Plum: ramp(['#2a1428', '#4a2440', '#6e3a5c', '#94607e']), Forest: ramp(['#1a2c20', '#2a4632', '#3e664a', '#5e8a66']) };
  const WICKER = ramp(['#4a2e18', '#7a5228', '#a8783c', '#cca060', '#e8c88a']);
  const quad = (p0, p1, p2, k) => { const u = 1 - k; return [u * u * p0[0] + 2 * u * k * p1[0] + k * k * p2[0], u * u * p0[1] + 2 * u * k * p1[1] + k * k * p2[1]]; };
  const knee = (h, f, a, b) => {
    const dx = f[0] - h[0], dy = f[1] - h[1], D = cl(Math.hypot(dx, dy), Math.abs(a - b) + 0.01, a + b - 0.01), base = Math.atan2(dy, dx), off = Math.acos(cl((a * a + D * D - b * b) / (2 * a * D), -1, 1));
    return [h[0] + a * Math.cos(base - off), h[1] + a * Math.sin(base - off)];
  };

  add({
    name: 'Bicycle Ride', countTraits: ["Bike","Companion","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to ring the brass bell and burst petals; hold and drag to sprint or lift a fluttering breeze trail.',
    recipe: 'A step-through bicycle with a wicker basket of flowers, bread, apples, books, or a curious kitten, ridden along a country lane, canal towpath, cherry blossom avenue, coastal boardwalk, or lantern-lit street from morning to starry dusk. Tap to ring the bell with musical notes; drag to sprint and trail drifting petals.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 999);
      // Roll standard parameters first (independent of legOf)
      const timeK = choose(R, g, 'Morning', [['Morning', 30], ['Golden', 28], ['Evening', 24], ['Starry Dusk', 18]]);
      const routeK = choose(R, g, 'Country Lane', [['Country Lane', 34], ['Canal Towpath', 24], ['Cherry Avenue', 20], ['Boardwalk', 12], ['Lantern Lane', 10]]);
      const bikeK = choose(R, g, 'Blue', [['Blue', 28], ['Red', 22], ['Cream', 20], ['Yellow', 16], ['Mint', 14]]);
      const baskK = choose(R, g, 'Flowers', [['Flowers', 32], ['Bread', 22], ['Apples', 20], ['Kitten', 14], ['Books', 12]]);
      let scarfK = choose(R, g, 'Red', [['Red', 3], ['Yellow', 2], ['Emerald', 2], ['Striped', 2]]);
      if (scarfK === 'Red' && bikeK === 'Red') scarfK = 'Yellow';
      if (scarfK === 'Yellow' && bikeK === 'Yellow') scarfK = 'Red';
      const coatK = choose(R, g, 'Navy', [['Navy', 3], ['Mustard', 2], ['Plum', 2], ['Forest', 2]]);
      const hatK = choose(R, g, 'Beret', [['Beret', 3], ['Straw Hat', 3], ['None', 2]]);
      const hairR = g.home ? HAIR[1] : R.pick(HAIR);
      const flip = g.home ? false : R.bool(0.45), ox = g.home ? 0 : R.int(-1, 1);
      const hasBalloon = g.home ? false : R.bool(0.18);
      const horStd = g.home ? 23 : R.int(21, 25), sunSide = g.home ? 1 : R.sign();

      const leg = legOf(g, 'Bicycle Ride', ['Moonlit Flight', 'Platinum Cadence', 'Exo-Dome Courier']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Shared bicycle geometry helper for leg rendering
      const GY = 46, BB = [21.5 + ox, 39.5], HIP = [18.5 + ox, 25.5], ST = [19.5 + ox, 27], HT0 = [32 + ox, 25], HT1 = [33.5 + ox, 30.5], FH = [36 + ox, 38], RH = [12 + ox, 38];

      // ---------------- LEGENDARY 0: MOONLIT FLIGHT ----------------
      if (leg && leg.id === 0) {
        const lR = leg.R;
        const moonK = wpick(lR, [['Harvest Gold', 38], ['Silver Full', 34], ['Blood Eclipse', 28]]);
        const skyK = wpick(lR, [['Aurora Ribbons', 36], ['Meteor Shower', 34], ['Cloud Sea', 30]]);
        const cargoK = wpick(lR, [['Star Jar', 38], ['Moon Owl', 32], ['Lanterns', 30]]);
        T(g, 'Moon', moonK); T(g, 'Sky', skyK); T(g, 'Cargo', cargoK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.4), ink = hx('#0b0c1c');
        const skyR = moonK === 'Blood Eclipse' ? ramp(['#100818', '#1e0e28', '#301434', '#461e3c'])
          : moonK === 'Harvest Gold' ? ramp(['#0a1026', '#141e42', '#222e5c', '#344270'])
          : ramp(['#080d22', '#10183a', '#1a2856', '#283c72']);
        const moonR = moonK === 'Harvest Gold' ? ramp(['#b87c2c', '#e6b24c', '#fae088', '#fff8d4'])
          : moonK === 'Silver Full' ? ramp(['#7c8eb4', '#b4c6e4', '#dce8fa', '#f8fcff'])
          : ramp(['#6e1824', '#b62e34', '#e86858', '#ffc498']);
        const glowC = moonK === 'Blood Eclipse' ? hx('#ff8a68') : moonK === 'Harvest Gold' ? hx('#ffd87a') : hx('#c8e4ff');
        const rimC = moonR[3], silC = hx('#14162a'), scarfC = moonK === 'Blood Eclipse' ? hx('#ffaa70') : hx('#f4d268');

        // Giant moon backdrop + stars (gentle soft mare shading so silhouette pops!)
        const sky = new Uint32Array(n * n), gs = { n, d: sky };
        K.bands(gs, 0, n, skyR);
        for (let k = 0; k < 40; k++) put(gs, lR.int(0, n - 1), lR.int(0, 38), k < 12 ? moonR[3] : hx('#7c8eb8'));
        const mx0 = 25, my0 = 21, mr = 16.5;
        K.glow(gs, mx0, my0, 23, glowC, 4, 0.34);
        K.ell(gs, mx0, my0, mr, mr, (x, y, nx, ny) => {
          const mare = Math.sin(nx * 3.1 + lSeed) * Math.cos(ny * 2.7 - lSeed) > 0.35;
          return nx * nx + ny * ny > 0.88 ? moonR[2] : mare ? moonR[2] : moonR[3];
        });
        // Silhouetted pine forest far below scrolling slowly
        const FW = 120, pines = new Uint8Array(FW);
        for (let x = 0; x < FW; x++) pines[x] = 3 + Math.round(3 * Math.abs(Math.sin(x * 0.45 + lSeed)) + (K.hash(x, 1, lSeed) < 0.3 ? 2 : 0));

        // Pre-bake flying silhouette bicycle + solid cloaked rider with bright moonlit rim!
        const lift = -5;
        const W1 = wheelCells(n, RH[0], RH[1] + lift, 7.5, { tyre: [silC, silC, rimC, rimC], rim: [silC, silC, glowC, rimC, WHITE], tw: 1.5, spokes: 8, web: 0, hubR: 1.5, lx: 0, ly: -1 });
        const W2 = wheelCells(n, FH[0], FH[1] + lift, 7.5, { tyre: [silC, silC, rimC, rimC], rim: [silC, silC, glowC, rimC, WHITE], tw: 1.5, spokes: 8, web: 0, hubR: 1.5, lx: 0, ly: -1 });
        const riderSp = bakeSprite(n, L => {
          const y0 = lift;
          // Bike frame
          for (let k = 0; k <= 14; k++) { const a = quad([33 + ox, 28 + y0], [25 + ox, 30 + y0], [BB[0], BB[1] + y0], k / 14); rect(L, a[0] - 1, a[1] - 1, 2, 2, silC); }
          K.thick(L, BB[0], BB[1] + y0, ST[0], ST[1] + y0, 2, silC);
          line(L, BB[0], BB[1] + y0, RH[0], RH[1] + y0, silC); line(L, ST[0], ST[1] + y0, RH[0], RH[1] + y0, silC);
          K.thick(L, HT0[0], HT0[1] + y0, HT1[0], HT1[1] + y0, 2, silC); line(L, HT1[0], HT1[1] + y0, FH[0], FH[1] + y0, silC);
          line(L, HT0[0], HT0[1] + y0, HT0[0] - 4, HT0[1] - 3 + y0, rimC);
          // Solid seated rider + billowing cape + pedalling legs silhouette
          for (let y = 13; y <= 26; y++) {
            const cx = HIP[0] + (25 - y) * 0.28, hw = y < 15 ? 2.5 : y > 22 ? 4.5 : 3.2;
            for (let x = Math.round(cx - hw - (y > 17 ? (y - 17) * 0.45 : 0)); x <= Math.round(cx + hw); x++) {
              L.d[(y + y0) * n + x] = silC;
            }
          }
          K.thick(L, HIP[0] + 1, HIP[1] + y0, BB[0] + 3, BB[1] - 4 + y0, 3, silC);
          K.thick(L, BB[0] + 3, BB[1] - 4 + y0, BB[0], BB[1] + y0, 2, silC);
          K.ell(L, HIP[0] + 4.5, 9.5 + y0, 3.1, 3.1, (x, y, nx, ny) => ny < -0.55 ? rimC : silC);
          K.thick(L, HIP[0] + 3, 15 + y0, HT0[0] - 4, HT0[1] - 3 + y0, 2.5, silC);
          // Basket + magical cargo
          const bx = HT0[0] + 2, by = HT0[1] - 3 + y0;
          rect(L, bx, by, 9, 8, silC); line(L, bx, by, bx + 8, by, rimC);
          if (cargoK === 'Star Jar') { rect(L, bx + 2, by - 4, 5, 4, glowC); put(L, bx + 4, by - 3, WHITE); }
          else if (cargoK === 'Moon Owl') { rect(L, bx + 2, by - 5, 5, 5, silC); put(L, bx + 3, by - 4, glowC); put(L, bx + 5, by - 4, glowC); }
          else { K.ell(L, bx + 4.5, by - 3, 3, 3, glowC); put(L, bx + 4, by - 3, WHITE); }
        }, glowC);

        const taps = [], Ls = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const ring = taps.length ? t - taps[taps.length - 1].t : 9;
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (4.5 + boost * 5 + (ring < 1 ? 3 : 0)) * ddt;
          const hover = Math.round(Math.sin(t * 2.2) * 1.6 + (hold ? (my - 25) * 0.12 : 0));

          d.set(sky);
          // Sky phenomenon
          if (skyK === 'Aurora Ribbons') {
            for (let x = 0; x < n; x++) {
              const ay = Math.round(6 + 2.5 * Math.sin(x * 0.16 + t * 1.4));
              for (let k = 0; k < 4; k++) if (ay + k < n) d[(ay + k) * n + x] = mix(d[(ay + k) * n + x], hx('#56c8e8'), 0.28 - k * 0.06);
            }
          } else if (skyK === 'Meteor Shower') {
            for (let k = 0; k < 3; k++) {
              const u = frac(t * 0.65 + k * 0.37);
              const sx = 46 - u * 44, sy = 3 + k * 5 + u * 12;
              line(g, sx, sy, sx + 4, sy - 1.5, glowC); put(g, sx, sy, WHITE);
            }
          } else {
            for (let x = 0; x < n; x++) {
              const cy = Math.round(40 + 1.5 * Math.sin((x + dist * 0.4) * 0.25));
              for (let y = cy; y < n; y++) d[y * n + x] = mix(d[y * n + x], moonR[1], 0.35);
            }
          }
          // Pine treetops gliding far below
          const fo = Math.floor(dist * 0.6);
          for (let x = 0; x < n; x++) {
            const h = pines[(x + fo) % FW];
            for (let y = n - h; y < n; y++) d[y * n + x] = ink;
          }
          // Stardust ribbon trailing behind wheels
          for (let k = 0; k < 14; k++) {
            const sx = RH[0] - 2 - k * 1.1, sy = RH[1] + lift + hover + Math.sin(k * 0.6 - t * 6) * 2.2;
            if (sx >= 0 && sy >= 0 && sy < n) put(g, sx, sy, k < 5 ? WHITE : glowC);
          }
          // Wheels + flying bike silhouette
          wheel(g, W1, dist / 7.5); wheel(g, W2, dist / 7.5);
          drawSprite(g, riderSp, 0, hover);
          // Billowing glowing scarf
          const nk = [HIP[0] + 3.5, 12.5 + lift + hover];
          for (let i = 0; i < 14; i++) {
            const sx = nk[0] - i * 1.15, sy = nk[1] + Math.sin(i * 0.6 - t * 9) * (1.2 + boost * 1.2);
            rect(Ls, sx, sy, 2, 2, i < 10 ? scarfC : glowC);
          }
          cbox(g, Ls, ink, 0, 0, n - 1, 34);
          // Tap starlight bursts + drag trail
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 1.1) continue;
            for (let j = 0; j < 8; j++) {
              const ang = j * TAU / 8 + a * 2, rr = 1.5 + a * 9;
              put(g, tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, a < 0.4 ? WHITE : glowC);
            }
          }
          if (hold) { K.glow(g, mx, my, 5, glowC, 2, 0.5); put(g, mx, my, WHITE); }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- LEGENDARY 1: PLATINUM CADENCE ----------------
      if (leg && leg.id === 1) {
        const lR = leg.R;
        const ledK = wpick(lR, [['Electric Cyan', 38], ['Laser Crimson', 32], ['Solar Volt', 30]]);
        const finK = wpick(lR, [['Mirror Platinum', 38], ['Gunmetal Titanium', 32], ['Rose-Steel Alloy', 30]]);
        const trkK = wpick(lR, [['Wind Tunnel', 38], ['Velodrome', 32], ['Skybridge', 30]]);
        T(g, 'LED', ledK); T(g, 'Finish', finK); T(g, 'Track', trkK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.4);
        const led = ledK === 'Electric Cyan' ? ramp(['#0e5678', '#1ea8dc', '#48f0ff', '#e4ffff'])
          : ledK === 'Laser Crimson' ? ramp(['#6e0c24', '#c81c44', '#ff345c', '#ffd6de'])
          : ramp(['#78460a', '#d08816', '#ffca2c', '#fff6c4']);
        const carb = finK === 'Mirror Platinum' ? ramp(['#0c101a', '#161c2c', '#242d42', '#38445e'])
          : finK === 'Gunmetal Titanium' ? ramp(['#090d16', '#121826', '#1f283c', '#323e56'])
          : ramp(['#120c18', '#201628', '#34243c', '#4c3852']);
        const plat = finK === 'Mirror Platinum' ? ramp(['#3c4860', '#70809c', '#b0c0d6', '#e0eaf8', '#ffffff'])
          : finK === 'Gunmetal Titanium' ? ramp(['#263044', '#4a5872', '#7e90aa', '#bccce0', '#f4f8ff'])
          : ramp(['#483644', '#826674', '#be9ea6', '#ecd6d6', '#fff8f6']);
        const ink = carb[0];

        // Precompute brushed architectural carbon & platinum studio backdrop
        const bg = new Uint32Array(n * n), gs = { n, d: bg };
        for (let y = 0; y < 41; y++) {
          const brush = K.hash(y, 1, lSeed) < 0.24 ? 1 : 0;
          const base = y < 12 ? carb[0] : y < 28 ? carb[1] : carb[2];
          for (let x = 0; x < n; x++) {
            const weave = ((x + y) & 3) === 0 && y > 26 ? carb[1] : base;
            bg[y * n + x] = brush && ((x & 3) !== 0) ? mix(weave, plat[0], 0.22) : weave;
          }
        }
        if (trkK === 'Wind Tunnel') {
          for (let k = 0; k < 4; k++) {
            const lx = 5 + k * 12;
            rect(gs, lx, 2, 7, 2, plat[3]); line(gs, lx + 1, 2, lx + 5, 2, plat[4]);
            K.glow(gs, lx + 3, 4, 6, plat[2], 2, 0.22);
          }
        } else if (trkK === 'Velodrome') {
          for (let y = 14; y <= 38; y += 6) line(gs, 0, y, n - 1, y - 4, plat[0]);
          line(gs, 0, 26, n - 1, 22, plat[1]);
          line(gs, 0, 34, n - 1, 30, led[0]);
        } else {
          for (let k = 0; k < 4; k++) {
            line(gs, 4 + k * 13, 0, 13 + k * 13, 39, plat[0]);
            if ((k & 1) === 0) line(gs, 5 + k * 13, 0, 14 + k * 13, 39, mix(plat[0], plat[1], 0.5));
          }
          for (let x = 2; x < n; x += 5) if (K.hash(x, 7, lSeed) < 0.65) put(gs, x, 35 - (x % 3), (x % 15 === 2) ? led[2] : plat[2]);
        }

        // Precompute scrolling brushed steel struts strip (FW = 100)
        const FW = 100, pillars = new Uint32Array(FW * 40);
        for (let k = 0; k < 4; k++) {
          const px = k * 25 + 6;
          for (let y = 0; y < 40; y++) {
            pillars[y * FW + px] = plat[1];
            pillars[y * FW + px + 1] = plat[3];
            pillars[y * FW + px + 2] = carb[0];
          }
          if (trkK === 'Velodrome') {
            for (let y = 10; y < 22; y++) pillars[y * FW + px + 1] = led[2];
          }
        }

        // Aero carbon deep-section wheels with razor-sharp LED inner rim + 4 machined platinum blades!
        const W1 = wheelCells(n, RH[0], RH[1], 8, { tyre: [carb[0], carb[1], plat[1], plat[3]], rim: plat, tw: 2.2, spokes: 4, web: carb[1], neon: led[2], hubR: 2.0, lx: 0.4, ly: -0.9 });
        const W2 = wheelCells(n, FH[0], FH[1], 8, { tyre: [carb[0], carb[1], plat[1], plat[3]], rim: plat, tw: 2.2, spokes: 4, web: carb[1], neon: led[2], hubR: 2.0, lx: 0.4, ly: -0.9 });

        // Pre-bake brushed platinum & carbon aero hyper-bike + aero-helmeted rider
        const bikeSp = bakeSprite(n, L => {
          // Sculpted brushed-platinum aero frame with top specular & razor LED inlay
          for (let k = 0; k <= 16; k++) {
            const a = quad([33 + ox, 27], [25 + ox, 29], BB, k / 16);
            rect(L, Math.round(a[0]) - 1, Math.round(a[1]) - 1, 2, 2, k < 6 ? plat[4] : plat[2]);
            if (k > 2 && k < 13) put(L, Math.round(a[0]), Math.round(a[1]), led[2]);
          }
          K.thick(L, BB[0], BB[1], ST[0], ST[1], 2, plat[2]); line(L, ST[0] + 1, ST[1], BB[0] + 1, BB[1] - 1, plat[4]);
          line(L, BB[0], BB[1], RH[0], RH[1], plat[1]); line(L, ST[0], ST[1] + 1, RH[0], RH[1], plat[3]);
          K.thick(L, HT0[0], HT0[1], HT1[0], HT1[1], 2, plat[3]); line(L, HT1[0], HT1[1], FH[0], FH[1], plat[2]);
          line(L, HT0[0], HT0[1], HT0[0] - 4, HT0[1] - 3, plat[4]);
          // Sleek brushed-platinum & carbon aero front fairing pod with glowing LED bar
          const bx = HT0[0] + 2, by = HT0[1] - 3;
          poly(L, [bx, by, bx + 8, by + 2, bx + 7, by + 7, bx, by + 7], plat[1]);
          line(L, bx, by, bx + 8, by + 2, plat[4]); line(L, bx, by + 1, bx + 7, by + 3, plat[3]);
          rect(L, bx + 1, by + 4, 6, 2, carb[1]);
          rect(L, bx + 5, by + 3, 3, 2, led[2]); put(L, bx + 7, by + 3, WHITE);
          // Matte carbon skinsuit rider with brushed-platinum shoulder plate & aero teardrop helmet
          for (let y = 13; y <= 26; y++) {
            const cx = HIP[0] + (25 - y) * 0.3, hw = y < 15 ? 2.4 : y > 22 ? 3.2 : 2.6;
            for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
              L.d[y * n + x] = y < 16 && x > cx ? plat[3] : ((x + y) & 1) ? carb[2] : carb[1];
            }
          }
          // Aero teardrop helmet in mirror platinum + razor LED visor slit
          K.ell(L, HIP[0] + 4.2, 9.2, 3.8, 2.8, (x, y, nx, ny) => ny < -0.35 ? plat[4] : ny < 0.2 ? plat[2] : plat[1]);
          rect(L, HIP[0] + 5, 9, 3, 1, led[2]); put(L, HIP[0] + 7, 9, WHITE);
          K.thick(L, HIP[0] + 3, 15, HT0[0] - 4, HT0[1] - 3, 2, carb[2]);
          line(L, HIP[0] + 3, 14, HT0[0] - 4, HT0[1] - 4, plat[3]);
        }, ink);

        const taps = [], Ls = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const sprint = taps.length ? Math.exp(-(t - taps[taps.length - 1].t) * 1.8) : 0;
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (5.2 + boost * 6.5 + sprint * 3.5) * ddt;

          d.set(bg);
          // Scrolling architectural brushed-platinum struts
          const po = Math.floor(dist * 0.45);
          for (let y = 0; y < 40; y++) for (let x = 0; x < n; x++) {
            const c = pillars[y * FW + ((x + po) % FW)]; if (c) d[y * n + x] = c;
          }
          // Sweeping overhead studio specular reflection band across the dark steel gallery
          const sweepX = hold ? mx : 25 + Math.sin(t * 0.9) * 20;
          for (let y = 0; y < 40; y++) {
            const cx = sweepX - (y - 18) * 0.35;
            for (let x = Math.max(0, Math.floor(cx - 4)); x <= Math.min(n - 1, Math.ceil(cx + 4)); x++) {
              d[y * n + x] = mix(d[y * n + x], plat[3], 0.16 * (1 - Math.abs(x - cx) / 5));
            }
          }
          // Machined carbon-weave track with razor platinum edge & LED mirror reflection!
          const ro = Math.floor(dist * 1.2);
          for (let y = 41; y < n; y++) for (let x = 0; x < n; x++) {
            const wx = x + ro;
            let c = y === 41 ? plat[3] : y === 43 && ((wx % 12) < 5) ? led[1] : ((wx + y) & 3) === 0 ? carb[2] : carb[1];
            d[y * n + x] = c;
          }
          // Crisp LED reflection pool & headlight laser cone
          K.ell(g, 24 + ox, 46.5, 16, 1.8, (x, y) => mix(d[y * n + x], led[2], 0.45));
          for (let s = 1; s < 12; s++) {
            const bx = HT0[0] + 9 + s; if (bx >= n) break;
            for (let y = HT0[1] - 1 - (s >> 2); y <= HT0[1] + 2 + (s >> 1); y++) if (y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], led[3], 0.38 * (1 - s / 13));
          }
          // Laminar wind-tunnel streamlines
          if (trkK === 'Wind Tunnel' || hold) {
            for (let row = 0; row < 4; row++) {
              const baseY = 7 + row * 8;
              for (let x = 0; x < n; x++) {
                const liftY = (x > 14 && x < 42) ? -Math.sin((x - 14) / 28 * Math.PI) * 2.5 : 0;
                if (((x + Math.floor(dist * 3) + row * 4) % 9) < 4) put(g, x, baseY + liftY, row === 1 ? led[2] : plat[2]);
              }
            }
          }
          // Spinning carbon-platinum aero wheels + bike
          wheel(g, W1, dist / 8); wheel(g, W2, dist / 8);
          drawSprite(g, bikeSp, 0, 0);
          // Animated two-bone carbon-platinum pedalling leg + razor-bright LED aero tail ribbon
          const ca = dist * 0.95, px = BB[0] + 3.2 * Math.cos(ca), py = BB[1] + 3.2 * Math.sin(ca);
          const kn = knee(HIP, [px, py - 1], 8.5, 9);
          K.thick(Ls, HIP[0], HIP[1], kn[0], kn[1], 3, carb[2]); line(Ls, HIP[0] + 1, HIP[1], kn[0] + 1, kn[1], plat[3]);
          K.thick(Ls, kn[0], kn[1], px, py, 2, plat[2]); put(Ls, px, py, led[3]);
          for (let i = 0; i < 14; i++) {
            const sx = HIP[0] + 1 - i * (1.1 + boost * 0.15), sy = 10.5 + Math.sin(i * 0.65 - t * (12 + boost * 7)) * (0.9 + boost * 0.9);
            put(Ls, sx, sy, i < 5 ? WHITE : i < 11 ? led[2] : led[1]);
            put(Ls, sx, sy + 1, led[0]);
          }
          cbox(g, Ls, ink, 0, 5, n - 1, n - 1);
          // Tap photonic LED rings & cursor flare on hold
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 1.0) continue;
            const rr = 2 + a * 10;
            for (let j = 0; j < 10; j++) {
              const ang = j * TAU / 10 + a * 2.5;
              put(g, tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, a < 0.35 ? WHITE : led[2]);
            }
          }
          if (hold) { K.glow(g, mx, my, 4, led[2], 2, 0.55); put(g, mx, my, WHITE); }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- LEGENDARY 2: EXO-DOME COURIER ----------------
      if (leg && leg.id === 2) {
        const lR = leg.R;
        const horK = wpick(lR, [['Crimson Dusk', 38], ['Violet Nebula', 32], ['Amber Eclipse', 30]]);
        const conK = wpick(lR, [['Plasma Cyan', 38], ['Ion Violet', 32], ['Solar Gold', 30]]);
        const colK = wpick(lR, [['Bio-Domes', 38], ['Orbital Elevator', 32], ['Twin Spires', 30]]);
        T(g, 'Horizon', horK); T(g, 'Conduit', conK); T(g, 'Colony', colK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.4), hor = 24, ink = hx('#0e0c1e');
        const skyR = horK === 'Crimson Dusk' ? ramp(['#160e2e', '#321848', '#682658', '#b04056', '#e87452', '#fcb46e'])
          : horK === 'Violet Nebula' ? ramp(['#0e1032', '#1e1c54', '#402c78', '#744094', '#b45ca0', '#f094a8'])
          : ramp(['#101228', '#222042', '#4c3450', '#8c5244', '#d0843c', '#fae07c']);
        const cond = conK === 'Plasma Cyan' ? ramp(['#125a7a', '#20a8d8', '#48f0ff', '#e4ffff'])
          : conK === 'Ion Violet' ? ramp(['#4a1878', '#8e32d4', '#d870ff', '#fae0ff'])
          : ramp(['#7a4210', '#d0841c', '#ffd042', '#fff8cc']);
        const hull = ramp(['#263048', '#546484', '#94a6c2', '#d4e2f2', '#f8fcff']);
        const moon1 = horK === 'Amber Eclipse' ? ramp(['#522430', '#a84846', '#ee9468', '#ffe4b4'])
          : ramp(['#3a3058', '#7c6aa0', '#c4b4dc', '#f6f0ff']);
        const moon2 = horK === 'Crimson Dusk' ? ramp(['#284668', '#5490b8', '#a8dcf4'])
          : ramp(['#6e3444', '#c46c64', '#f8c498']);

        // Precompute alien sunset sky + TWIN MOONS + distant alien mesas + deep canyon floor (no zero-black gap!)
        const sky = new Uint32Array(n * n), gs = { n, d: sky };
        K.bands(gs, 0, hor + 1, skyR);
        K.bands(gs, hor + 1, 41, [skyR[2], skyR[1], skyR[0]]);
        for (let k = 0; k < 26; k++) put(gs, lR.int(0, n - 1), lR.int(0, hor - 8), k < 8 ? WHITE : skyR[5]);
        // Twin Moons clearly framed in open alien sky!
        const m1x = lR.range(36, 42), m1y = lR.range(6, 9);
        K.glow(gs, m1x, m1y, 10, moon1[2], 3, 0.3);
        K.ell(gs, m1x, m1y, 5.2, 5.2, (x, y, nx, ny) => {
          const lit = nx * 0.55 - ny * 0.65;
          if (lit < -0.45) return skyR[1];
          return lit > 0.45 ? moon1[3] : lit > 0 ? moon1[2] : moon1[1];
        });
        for (let a = -Math.PI; a < Math.PI; a += 0.06) {
          const rx = m1x + Math.cos(a) * 8.4, ry = m1y + Math.sin(a) * 1.8 + Math.cos(a) * 1.3;
          if (Math.sin(a) < 0 && Math.hypot(rx - m1x, ry - m1y) < 5.3) continue;
          put(gs, rx, ry, Math.abs(Math.sin(a)) > 0.35 ? moon1[3] : moon1[2]);
        }
        const m2x = lR.range(7, 13), m2y = lR.range(5, 9);
        K.glow(gs, m2x, m2y, 6, moon2[2], 2, 0.25);
        K.ell(gs, m2x, m2y, 2.8, 2.8, (x, y, nx, ny) => (nx * 0.5 - ny * 0.6 < -0.3) ? skyR[1] : ny < 0 ? moon2[2] : moon2[1]);
        // Alien mesa silhouette
        for (let x = 0; x < n; x++) {
          const h = Math.round(3 + 3.2 * Math.sin(x * 0.14 + lSeed) + 1.5 * Math.cos(x * 0.32));
          for (let y = hor - h; y <= hor; y++) if (y >= 0) sky[y * n + x] = y === hor - h ? skyR[4] : skyR[2];
        }

        // Precompute scrolling Colony Domes / Orbital Elevator / Twin Spires strip (FW = 120)
        const FW = 120, far = new Uint32Array(FW * 18);
        if (colK === 'Bio-Domes') {
          for (let k = 0; k < 4; k++) {
            const cx = (k * 30 + 14) % FW, rr = 10 + (k & 1) * 3;
            for (let dx = -rr; dx <= rr; dx++) {
              const h = Math.round(Math.sqrt(Math.max(0, rr * rr - dx * dx)) * 0.95);
              for (let y = 0; y <= h; y++) {
                const px = (cx + dx + FW) % FW, py = 17 - y;
                if (py < 0) continue;
                const edge = y === h || Math.abs(dx) === rr || (Math.abs(dx) % 4 === 0 && y > 1);
                far[py * FW + px] = edge ? hull[3] : (y < 5 && (Math.abs(dx) < rr - 2)) ? cond[1] : mix(skyR[2], cond[2], 0.42);
              }
            }
            const topY = Math.max(0, 17 - Math.round(rr * 0.95) - 1);
            far[topY * FW + cx] = cond[3];
          }
        } else if (colK === 'Orbital Elevator') {
          for (let k = 0; k < 3; k++) {
            const cx = (k * 40 + 16) % FW;
            for (let y = 0; y < 18; y++) { far[y * FW + cx] = hull[3]; far[y * FW + ((cx + 1) % FW)] = cond[2]; }
            for (let dx = -5; dx <= 5; dx++) { far[15 * FW + ((cx + dx + FW) % FW)] = hull[2]; far[16 * FW + ((cx + dx + FW) % FW)] = hull[1]; }
            for (let dx = -3; dx <= 3; dx++) far[7 * FW + ((cx + dx + FW) % FW)] = cond[3];
          }
        } else {
          for (let k = 0; k < 4; k++) {
            const cx = (k * 30 + 10) % FW, h = 11 + (k & 1) * 4;
            for (let y = 0; y < h; y++) for (let dx = -2; dx <= 2; dx++) {
              far[(17 - y) * FW + ((cx + dx + FW) % FW)] = dx === 0 && (y & 1) ? cond[2] : dx < 0 ? hull[3] : hull[1];
            }
            for (let dx = 3; dx < 12; dx++) far[11 * FW + ((cx + dx) % FW)] = cond[1];
          }
        }

        // Sleek grav-cycle energy wheels (dark titanium outer ring + glowing plasma inner conduit!)
        const W1 = wheelCells(n, RH[0], RH[1], 8, { tyre: [hull[0], hull[1], hull[2], hull[3]], rim: [hull[0], cond[0], cond[1], cond[2], cond[3]], tw: 2.0, spokes: 6, web: 0, neon: cond[2], hubR: 2.0, lx: 0.5, ly: -0.7 });
        const W2 = wheelCells(n, FH[0], FH[1], 8, { tyre: [hull[0], hull[1], hull[2], hull[3]], rim: [hull[0], cond[0], cond[1], cond[2], cond[3]], tw: 2.0, spokes: 6, web: 0, neon: cond[2], hubR: 2.0, lx: 0.5, ly: -0.7 });

        // Pre-bake white-titanium exo-cycle + bubble-visor courier + glowing energy cargo pod
        const bikeSp = bakeSprite(n, L => {
          for (let k = 0; k <= 16; k++) {
            const a = quad([33 + ox, 28], [25 + ox, 30], BB, k / 16);
            rect(L, Math.round(a[0]) - 1, Math.round(a[1]) - 1, 2, 2, k < 7 ? hull[4] : hull[2]);
            if (k > 3 && k < 13) put(L, Math.round(a[0]), Math.round(a[1]), cond[2]);
          }
          K.thick(L, BB[0], BB[1], ST[0], ST[1], 2, hull[3]);
          line(L, BB[0], BB[1], RH[0], RH[1], hull[1]); line(L, ST[0], ST[1], RH[0], RH[1], hull[2]);
          K.thick(L, HT0[0], HT0[1], HT1[0], HT1[1], 2, hull[3]); line(L, HT1[0], HT1[1], FH[0], FH[1], hull[2]);
          line(L, HT0[0], HT0[1], HT0[0] - 4, HT0[1] - 3, hull[4]);
          // Glowing courier energy-pod on front fork
          const bx = HT0[0] + 2, by = HT0[1] - 3;
          rect(L, bx, by, 9, 7, hull[2]); line(L, bx, by, bx + 8, by, hull[4]);
          rect(L, bx + 2, by + 2, 5, 3, cond[2]); rect(L, bx + 3, by + 2, 3, 2, cond[3]);
          rect(L, bx + 3, by - 3, 3, 3, cond[3]); put(L, bx + 4, by - 2, WHITE);
          // Exo-courier in sleek colony suit & reflective bubble helmet
          for (let y = 13; y <= 26; y++) {
            const cx = HIP[0] + (25 - y) * 0.28, hw = y < 15 ? 2.4 : y > 22 ? 3.2 : 2.6;
            for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
              L.d[y * n + x] = x === Math.round(cx) ? cond[2] : x > cx ? hull[3] : hull[1];
            }
          }
          K.ell(L, HIP[0] + 4.5, 9.2, 3.4, 3.4, (x, y, nx, ny) => nx > -0.1 && Math.abs(ny) < 0.6 ? (nx > 0.35 && ny < 0 ? WHITE : skyR[5]) : (ny < -0.2 ? hull[4] : hull[2]));
          K.thick(L, HIP[0] + 3, 15, HT0[0] - 4, HT0[1] - 3, 2, hull[2]);
        }, ink);

        const taps = [], Ls = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const pulse = taps.length ? Math.exp(-(t - taps[taps.length - 1].t) * 1.6) : 0;
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (4.8 + boost * 5.8 + pulse * 3.0) * ddt;

          d.set(sky);
          // Scrolling Exo-Colony biodomes / orbital elevator / spires
          const fo = Math.floor(dist * 0.16);
          for (let y = hor - 2; y < 40; y++) {
            const fy = y - (hor - 2);
            if (fy < 0 || fy >= 18) continue;
            for (let x = 0; x < n; x++) {
              const c = far[fy * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
            }
          }
          // Glowing surface haze strip below domes
          for (let y = 36; y < 40; y++) for (let x = 0; x < n; x++) d[y * n + x] = mix(d[y * n + x], skyR[3], 0.35);
          // Elevated titanium skyway deck with pulsing glowing energy conduits!
          const ro = Math.floor(dist * 1.1), pkt = Math.floor(t * 24);
          for (let y = 40; y < n; y++) for (let x = 0; x < n; x++) {
            const wx = x + ro;
            let c = y === 40 ? hull[4] : y === 41 ? hull[2] : y === 42 ? (((x + pkt) % 14 < 4) ? cond[3] : cond[1])
              : y === 47 ? (((x - pkt + 999) % 12 < 3) ? cond[3] : cond[1])
              : y === 44 && ((wx % 10) < 4) ? hull[3] : hull[0];
            d[y * n + x] = c;
          }
          // Conduit underglow & courier headlight cone
          K.ell(g, 24 + ox, 46.5, 16, 1.8, (x, y) => mix(d[y * n + x], cond[2], 0.45));
          for (let s = 1; s < 12; s++) {
            const bx = HT0[0] + 10 + s; if (bx >= n) break;
            for (let y = HT0[1] - 1 - (s >> 2); y <= HT0[1] + 2 + (s >> 1); y++) if (y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], cond[3], 0.38 * (1 - s / 13));
          }
          // Spinning grav-wheels + exo-bike
          wheel(g, W1, dist / 8); wheel(g, W2, dist / 8);
          drawSprite(g, bikeSp, 0, 0);
          // Animated pedalling legs + glowing conduit scarf ribbon
          const ca = dist * 0.9, px = BB[0] + 3.2 * Math.cos(ca), py = BB[1] + 3.2 * Math.sin(ca);
          const kn = knee(HIP, [px, py - 1], 8.5, 9);
          K.thick(Ls, HIP[0], HIP[1], kn[0], kn[1], 3, hull[2]); K.thick(Ls, kn[0], kn[1], px, py, 2, hull[3]); put(Ls, px, py, cond[3]);
          for (let i = 0; i < 13; i++) {
            const sx = HIP[0] + 2 - i * (1.05 + boost * 0.15), sy = 12.5 + Math.sin(i * 0.7 - t * (10 + boost * 6)) * (1.2 + boost);
            rect(Ls, sx, sy, 2, 1, i < 6 ? cond[3] : cond[2]); put(Ls, sx, sy + 1, cond[1]);
          }
          cbox(g, Ls, ink, 0, 5, n - 1, n - 1);
          // Hovering courier recon-orb (swoops to pointer on hold/drag!)
          const ox0 = (hold ? mx * 0.55 + 8 * 0.45 : 8) + Math.sin(t * 2.1) * 2.5;
          const oy0 = (hold ? my * 0.55 + 14 * 0.45 : 14) + Math.cos(t * 2.7) * 2.0;
          K.glow(g, ox0, oy0, 4, cond[2], 2, 0.45);
          rect(g, ox0 - 1, oy0 - 1, 3, 3, hull[3]); put(g, ox0, oy0, WHITE);
          // Overdrive anti-grav streaks on hold
          if (hold) {
            for (let k = 0; k < 4; k++) {
              const wy = 8 + k * 9, wx = ((Math.floor(n - t * 40 - k * 11) % n) + n) % n;
              line(g, wx, wy, Math.max(0, wx - 6), wy, cond[3]);
            }
          }
          // Tap plasma conduit rings
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 1.1) continue;
            const rr = 2 + a * 9.5;
            for (let ang = 0; ang < TAU; ang += 0.38) put(g, tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, a < 0.35 ? WHITE : cond[3]);
          }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- STANDARD BICYCLE RIDE ----------------
      const rf = rareOf(g, 'Bicycle Ride', 'Golden Bell', 'Hot Air Balloon');
      const E = extraOf(g, 'Bicycle Ride');
      const compVisK = g.home ? 'None' : wpick(E, [['None', 26], ['Running Pup', 22], ['Bluebird', 20], ['Butterflies', 18], ['Paper Plane', 14]]);
      const accVisK = g.home ? 'Classic' : wpick(E, [['Classic', 26], ['Pinwheel', 22], ['Streamers', 20], ['Saddlebag', 18], ['Brass Lamp', 14]]);
      T(g, 'Rare Find', rf.label);
      T(g, 'Route', routeK); T(g, 'Basket', baskK); T(g, 'Time', timeK); T(g, 'Bike', bikeK);
      T(g, 'Companion', compVisK); T(g, 'Accessory', accVisK);
      const L = BK_LIGHT[timeK], ink = L.ink;
      const FR = under(FRAMES[bikeK], L), SC = under(SCARVES[scarfK], L), CO = under(COATS[coatK], L), HR = under(hairR, L), SK = under(SKIN, L);
      const WK = under(WICKER, L), LN = under(LANE, L), CH = under(CHROME, L), TY = under(TYRE, L);
      const TROUSERS = under(ramp(['#1a1a26', '#2a2a3c', '#3e3e56', '#585a76']), L);
      const LEATHER = under(ramp(['#2a1612', '#4e2a18', '#7a4424', '#a46a3a']), L);
      const BERET = under(ramp(['#1e1a2c', '#3a2e4a', '#56466c']), L);

      const hedgeBase = routeK === 'Cherry Avenue' ? ramp(['#3a2034', '#6c3654', '#b45a80', '#e492b0', '#fbd0de'])
        : routeK === 'Lantern Lane' ? ramp(['#242034', '#3c3450', '#5a4e6e', '#7c6c8e', '#a494b2'])
        : ramp(['#1a3020', '#284a28', '#3c6a32', '#5a8a3c', '#80aa50']);
      const HG = under(hedgeBase, L);
      const TREE = under(routeK === 'Cherry Avenue' ? ramp(['#5c2842', '#9e466c', '#d8789e', '#fab8ce']) : ramp(['#182c1c', '#2a4e2c', '#427236', '#669644']), L);
      const WATER = under(ramp(['#163c68', '#22588c', '#367cb0', '#62a4cc', '#9ecae0']), L);
      const PETAL = routeK === 'Cherry Avenue' ? [hx('#f8b4cc'), hx('#fff0f6')] : [hx('#f4e270'), hx('#f4f2ea')];

      const hor = horStd, V = 4.0;
      const sunX = n * (0.5 + sunSide * R.range(0.28, 0.4)), sunY = R.range(L.sunY[0], L.sunY[1]);
      const sky = skyBuf(n, hor, L, sunX, sunY, timeK === 'Evening' ? 4 : 3, L.night ? R : null);
      const CW = 2 * n, cf = cloudStrip(R, n, CW, 3, hor - 6, L.clouds, sunSide);
      const lv = (() => { const dx = sunX - 25, dy = sunY - 30, m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; })();

      // Far & mid strips customized per Route!
      const FW = 180, far = new Uint32Array(FW * n), haze = (c, k) => mix(c, L.haze, k);
      const HW = 140, mid = new Uint32Array(HW * n);
      if (routeK === 'Boardwalk') {
        // Sparkling ocean + distant sailboats + wooden boardwalk railing
        for (let y = hor + 1; y < 42; y++) {
          const c = WATER[cl(Math.floor((y - hor) / 4.5), 0, 4)];
          for (let x = 0; x < FW; x++) far[y * FW + x] = (K.hash(x >> 2, y, seed) < 0.14) ? mix(c, L.key, 0.4) : c;
        }
        for (let k = 0; k < 4; k++) {
          const sx = Math.floor((k + 0.3) / 4 * FW), sy = hor + 2;
          for (let h = 0; h < 6; h++) for (let w = 0; w <= h >> 1; w++) far[(sy - h) * FW + ((sx + w) % FW)] = hx('#f4f0e8');
          for (let w = -2; w <= 3; w++) far[(sy + 1) * FW + ((sx + w + FW) % FW)] = hx('#8c382c');
        }
        for (let x = 0; x < HW; x++) {
          mid[34 * HW + x] = WK[3]; mid[35 * HW + x] = WK[2];
          if (x % 12 < 2) for (let y = 34; y < 42; y++) mid[y * HW + x] = WK[x % 12 === 0 ? 3 : 1];
        }
      } else if (routeK === 'Canal Towpath') {
        // Far lush bank + shimmering canal water + reeds + drifting narrowboat!
        for (let x = 0; x < FW; x++) {
          const top = Math.round(hor - 2 + Math.sin(x / FW * TAU * 3) * 1.5);
          for (let y = top; y < 31; y++) far[y * FW + x] = haze(HG[y - top < 2 ? 3 : 2], 0.42);
          for (let y = 31; y < 42; y++) far[y * FW + x] = WATER[cl(Math.floor((y - 31) / 3), 0, 3)];
        }
        // Narrowboat on canal
        const bx = 55;
        for (let x = bx; x < bx + 26; x++) {
          far[31 * FW + x] = hx('#c83830'); far[32 * FW + x] = hx('#1e3a58');
          if (x > bx + 3 && x < bx + 22) { far[29 * FW + x] = hx('#f0d050'); far[30 * FW + x] = hx('#224838'); }
        }
        // Willows & reeds in mid layer
        for (let k = 0; k < 3; k++) {
          const tx = Math.floor((k + 0.4) / 3 * HW);
          for (let y = 14; y < 38; y++) mid[y * HW + tx] = LEATHER[1];
          for (let y = 8; y < 25; y++) for (let x = tx - 7; x <= tx + 7; x++) {
            const dx = (x - tx) / 7, dy = (y - 14) / 8;
            if (dx * dx + dy * dy < 1) mid[y * HW + ((x + HW) % HW)] = dy < 0 ? TREE[3] : TREE[1];
          }
        }
        for (let x = 0; x < HW; x++) {
          if (x % 3 === 0) { mid[39 * HW + x] = HG[2]; mid[40 * HW + x] = HG[1]; mid[41 * HW + x] = HG[1]; }
          mid[41 * HW + x] = LN[1];
        }
      } else if (routeK === 'Lantern Lane') {
        // Cosy gabled terraced cottages + warm glowing windows + overhead festoon string!
        for (let x = 0; x < FW; x++) {
          const hid = Math.floor(x / 18), lx = x % 18, hh = 11 + (hid * 5) % 5;
          const gable = Math.max(0, 4 - Math.abs(lx - 9) * 0.55);
          const top = Math.round(37 - hh - gable);
          const wall = haze([hx('#c89c82'), hx('#b8a898'), hx('#9ca8b8')][hid % 3], 0.32);
          for (let y = top; y < 42; y++) far[y * FW + x] = y < Math.round(37 - hh) ? haze(hx('#7a3e38'), 0.3) : wall;
          if (lx === 4 || lx === 5 || lx === 12 || lx === 13) {
            far[(37 - hh + 3) * FW + x] = hx('#ffe28a'); far[(37 - hh + 4) * FW + x] = hx('#ffbe58');
          }
        }
        for (let x = 0; x < HW; x++) {
          const sag = Math.round(8 + 4 * Math.abs(Math.sin(x / HW * TAU * 2.5)));
          mid[sag * HW + x] = ink;
          if (x % 14 === 7) {
            const lc = [hx('#ffd868'), hx('#f47864'), hx('#88d4f4')][(x / 14 | 0) % 3];
            mid[(sag + 1) * HW + x] = lc; mid[(sag + 2) * HW + x] = lc;
          }
          if (x % 35 === 0) for (let y = 7; y < 42; y++) mid[y * HW + x] = ink;
        }
      } else {
        // Country Lane & Cherry Avenue: rolling patchwork hills + village + hedgerow & trees!
        const s1 = R.range(0, TAU), s2 = R.range(0, TAU);
        const hillT = x => Math.round(hor - 2 - 1.5 * Math.sin(x / FW * TAU * 2 + s1) - Math.sin(x / FW * TAU * 5 + s2));
        const fCols = [hx('#6a9a44'), hx('#8cba52'), hx('#d8c458'), hx('#a8c460')];
        for (let x = 0; x < FW; x++) {
          const top = hillT(x);
          for (let y = top; y < 42; y++) {
            const dep = y - top, b = dep < 2 ? 0 : dep < 5 ? 1 : 2, pw = 16 + b * 10;
            const c = fCols[Math.floor(K.hash(Math.floor((x + b * 37) / pw), b, seed) * 4)];
            far[y * FW + x] = haze(c, 0.55 - b * 0.1);
          }
        }
        // Far village church spire
        const vx = R.int(30, 120), vt = hillT(vx);
        for (let y = vt - 7; y < vt + 2; y++) far[y * FW + vx] = haze(hx('#e4d8c0'), 0.35);
        for (let y = vt - 3; y < vt + 2; y++) for (let x = vx + 2; x < vx + 8; x++) far[y * FW + x] = y === vt - 3 ? haze(hx('#8e4438'), 0.4) : haze(hx('#e4d8c0'), 0.4);
        // Mid trees & calm hedgerow (so bicycle spokes pop cleanly!)
        const nTrees = routeK === 'Cherry Avenue' ? 4 : 2;
        for (let k = 0; k < nTrees; k++) {
          const tx = (k + 0.5) / nTrees * HW, ty = routeK === 'Cherry Avenue' ? 12 : 15, tr = routeK === 'Cherry Avenue' ? 8.5 : 7;
          for (let y = Math.floor(ty); y < 35; y++) mid[y * HW + ((Math.round(tx) + HW) % HW)] = LEATHER[1];
          for (let y = Math.floor(ty - tr); y <= Math.ceil(ty + tr * 0.75); y++) for (let x = Math.floor(tx - tr); x <= Math.ceil(tx + tr); x++) {
            const nx = (x - tx) / tr, ny = (y - ty) / (tr * 0.8); if (nx * nx + ny * ny > 1 || y < 0) continue;
            const l = nx * lv[0] * 0.7 - ny * 0.7;
            mid[y * HW + ((x + HW) % HW)] = l > 0.4 ? TREE[3] : l > -0.1 ? TREE[2] : TREE[1];
          }
        }
        for (let x = 0; x < HW; x++) {
          const top = Math.round(33 + Math.sin(x * TAU / HW * 4) * 1.2);
          for (let y = top; y < 42; y++) {
            const dep = y - top;
            let c = dep === 0 ? HG[3] : dep < 3 ? HG[2] : HG[1];
            if (dep > 1 && dep < 6 && K.hash(x >> 1, y >> 1, seed + 2) < 0.08) c = PETAL[0];
            mid[y * HW + x] = c;
          }
        }
      }

      // Precompute road strip (GW wide)
      const GW = 100, road = new Uint32Array(GW * (n - 42));
      for (let y = 0; y < n - 42; y++) for (let x = 0; x < GW; x++) {
        const gy = y + 42, h = K.hash(x >> 1, gy, seed + 6);
        if (gy === 42) road[y * GW + x] = routeK === 'Boardwalk' ? WK[1] : HG[1];
        else if (gy < 48) {
          if (routeK === 'Boardwalk') road[y * GW + x] = (x % 4 === 0) ? WK[1] : WK[gy === 43 ? 3 : 2];
          else if (routeK === 'Lantern Lane' || routeK === 'Cherry Avenue') road[y * GW + x] = ((x + (gy & 1) * 2) % 4 === 0) ? LN[1] : LN[2];
          else road[y * GW + x] = gy === 43 ? LN[1] : h < 0.1 ? LN[3] : h > 0.9 ? LN[1] : LN[2];
        } else road[y * GW + x] = h < 0.3 ? HG[3] : HG[2];
      }

      // Pre-bake bicycle frame + mudguards + handlebars + saddle!
      const frameSp = bakeSprite(n, Lf => {
        for (const [hx0, a0, a1] of [[12 + ox, -Math.PI + 0.25, -0.35], [36 + ox, -Math.PI + 0.55, 0.15]]) {
          for (let y = 26; y < 40; y++) for (let x = hx0 - 11; x <= hx0 + 11; x++) {
            const dx = x + 0.5 - hx0, dy = y + 0.5 - (GY - 8), dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (dd >= 9 && dd < 10.1 && a > a0 && a < a1 && x >= 0 && x < n) Lf.d[y * n + x] = dy < -7 ? FR[3] : FR[2];
          }
        }
        for (let k = 0; k <= 16; k++) { const a = quad([33 + ox, 28], [25 + ox, 30], BB, k / 16); rect(Lf, Math.round(a[0]) - 1, Math.round(a[1]) - 1, 2, 2, k < 8 ? FR[3] : FR[2]); }
        K.thick(Lf, BB[0], BB[1], ST[0], ST[1], 2, FR[2]); line(Lf, ST[0] + 1, ST[1], BB[0] + 1, BB[1] - 1, FR[3]);
        line(Lf, BB[0], BB[1], RH[0], RH[1], FR[1]); line(Lf, ST[0], ST[1] + 1, RH[0], RH[1], FR[2]);
        K.thick(Lf, HT0[0], HT0[1], HT1[0], HT1[1], 2, FR[2]); line(Lf, HT1[0], HT1[1], FH[0], FH[1], FR[2]);
        line(Lf, ST[0], ST[1], ST[0] - 1, ST[1] - 2, CH[2]);
        rect(Lf, ST[0] - 4, ST[1] - 3, 6, 1, LEATHER[2]); rect(Lf, ST[0] - 4, ST[1] - 2, 5, 1, LEATHER[1]);
        line(Lf, HT0[0], HT0[1], HT0[0] - 0.5, HT0[1] - 3, CH[2]); line(Lf, HT0[0] - 0.5, HT0[1] - 3, HT0[0] - 4, HT0[1] - 3, CH[3]); rect(Lf, HT0[0] - 5, HT0[1] - 3, 2, 1, LEATHER[0]);
        line(Lf, 6 + ox, 29, RH[0] + 2, 29, CH[2]); line(Lf, 7 + ox, 29, RH[0], RH[1], CH[1]);
        K.ell(Lf, BB[0], BB[1], 2.4, 2.4, (x, y, nx, ny) => (nx * nx + ny * ny < 0.25 ? CH[3] : CH[1]));
      }, ink);

      // Pre-bake rider torso + head + hat + arm (bobs with pedalling!)
      const riderSp = bakeSprite(n, Lk => {
        for (let y = 13; y <= 26; y++) {
          const cx = HIP[0] + (25 - y) * 0.3, hw = y < 15 ? 2 : y > 23 ? 3 : 2.5;
          for (let x = Math.round(cx - hw - (y > 22 ? 1 : 0)); x < Math.round(cx + hw); x++) {
            const l = (x + 0.5 - cx) / hw * lv[0];
            Lk.d[y * n + x] = l > 0.45 ? CO[3] : l < -0.4 ? CO[1] : CO[2];
          }
        }
        const SH = [HIP[0] + 3, 15], HD = [HIP[0] + 4.5, 9];
        for (let y = -3; y <= 2; y++) for (let x = -2; x <= 2; x++) {
          if ((y === -3 || y === 2) && Math.abs(x) === 2) continue;
          Lk.d[Math.round(HD[1] + y) * n + Math.round(HD[0] + x)] = x < 0 || y === -3 ? (x === -2 ? HR[0] : HR[1]) : x === 2 ? SK[3] : SK[2];
        }
        put(Lk, HD[0] + 3, HD[1], SK[2]); put(Lk, HD[0] + 1, HD[1] - 1, ink); put(Lk, HD[0] + 1, HD[1] + 1, mix(SK[2], hx('#e06a6a'), 0.45));
        rect(Lk, HD[0] - 1, HD[1] + 3, 2, 1, SK[1]);
        if (hatK === 'Beret') { rect(Lk, HD[0] - 4, HD[1] - 4, 7, 1, BERET[1]); rect(Lk, HD[0] - 3, HD[1] - 5, 5, 1, BERET[2]); put(Lk, HD[0] - 4, HD[1] - 3, BERET[0]); }
        else if (hatK === 'Straw Hat') { rect(Lk, HD[0] - 4, HD[1] - 3, 9, 1, WK[3]); rect(Lk, HD[0] - 2, HD[1] - 5, 5, 2, WK[3]); rect(Lk, HD[0] - 2, HD[1] - 4, 5, 1, SC[2]); }
        else { rect(Lk, HD[0] - 2, HD[1] - 4, 4, 1, HR[1]); rect(Lk, HD[0] - 3, HD[1] - 3, 2, 4, HR[1]); }
        const hand = [HT0[0] - 4.5, HT0[1] - 3.5], el = [SH[0] + 2.5, SH[1] + 4.5];
        K.thick(Lk, SH[0], SH[1], el[0], el[1], 2.5, CO[2]); K.thick(Lk, el[0], el[1], hand[0] - 1, hand[1], 2.2, CO[1]);
        rect(Lk, hand[0] - 1, hand[1] - 1, 2, 2, SK[2]);
      }, ink);

      // Pre-bake wicker basket + cargo!
      const bx0 = HT0[0] + 2, by0 = HT0[1] - 3;
      const basketSp = bakeSprite(n, Lk => {
        if (baskK === 'Flowers') {
          const fcs = [hx('#f4f0e6'), hx('#f0c030'), hx('#e85a6a'), hx('#c870d0'), hx('#f09040')];
          for (let k = 0; k < 5; k++) {
            const fx = bx0 + 1 + k * 1.8, fy = by0 - 3 - (k & 1) * 2;
            line(Lk, fx, by0, fx, fy, HG[2]); rect(Lk, fx - 1, fy - 1, 3, 2, fcs[k]); put(Lk, fx, fy - 1, hx('#f8d040'));
          }
        } else if (baskK === 'Bread') {
          K.thick(Lk, bx0 + 3, by0 + 1, bx0 + 8, by0 - 7, 3, WK[3]); line(Lk, bx0 + 4, by0, bx0 + 9, by0 - 7, WK[4]);
          K.ell(Lk, bx0 + 3, by0 - 0.5, 3, 2.3, (x, y, nx, ny) => (ny < 0 ? WK[4] : WK[3]));
        } else if (baskK === 'Apples') {
          for (let k = 0; k < 5; k++) {
            const ax = bx0 + 1.5 + (k % 3) * 2.6 + (k > 2 ? 1.3 : 0), ay = by0 + (k > 2 ? -2.4 : -0.6);
            K.ell(Lk, ax, ay, 1.6, 1.5, (x, y, nx, ny) => k === 2 ? hx('#8ac040') : (ny < 0 ? hx('#e84a38') : hx('#962020')));
          }
        } else if (baskK === 'Kitten') {
          rect(Lk, bx0 + 2, by0 - 4, 5, 5, hx('#e6a054')); rect(Lk, bx0 + 2, by0 - 5, 1, 1, hx('#e6a054')); rect(Lk, bx0 + 6, by0 - 5, 1, 1, hx('#e6a054'));
          put(Lk, bx0 + 3, by0 - 3, ink); put(Lk, bx0 + 5, by0 - 3, ink); put(Lk, bx0 + 4, by0 - 2, hx('#e88090'));
        } else {
          rect(Lk, bx0 + 1, by0 - 5, 3, 6, hx('#3a5c94')); rect(Lk, bx0 + 4, by0 - 6, 3, 7, hx('#a83434')); put(Lk, bx0 + 5, by0 - 4, hx('#f4d878'));
        }
        for (let y = by0; y <= by0 + 8; y++) for (let x = bx0 + (y > by0 + 6 ? 1 : 0); x <= bx0 + 9 - (y > by0 + 6 ? 1 : 0); x++) {
          const r = y - by0, st = r >> 1, seg = (x - bx0 + (st & 1) * 2) % 4;
          Lk.d[y * n + x] = r === 0 ? WK[4] : r === 8 ? WK[1] : seg === 0 ? WK[1] : (r & 1) ? WK[2] : WK[3];
        }
        if (L.lamp) rect(Lk, bx0 + 10, by0 + 4, 1, 2, L.lamp);
      }, ink);

      const RW = wheelCells(n, RH[0], RH[1], 8, { tyre: TY, rim: CH, tw: 2, spokes: 9, web: 0, hubR: 1.6, lx: lv[0], ly: lv[1] });
      const FWh = wheelCells(n, FH[0], FH[1], 8, { tyre: TY, rim: CH, tw: 2, spokes: 9, web: 0, hubR: 1.6, lx: lv[0], ly: lv[1] });
      const Lr = K.layer(n), Ls = K.layer(n), taps = [], trail = [];
      let boost = 0, dist = 0, lastT = 0;
      const farTr = TROUSERS.map(c => mix(c, L.amb, 0.35));

      return (t, dt) => {
        const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
        const hold = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        for (const tp of g.input.taps()) taps.push({ t, x: (flip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
        while (taps.length > 5) taps.shift();
        if (hold) { trail.push({ x: mx, y: my, t }); while (trail.length > 14) trail.shift(); }
        const ring = taps.length ? t - taps[taps.length - 1].t : 9;
        boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
        dist += (V + boost * 4.5 + (ring < 1.0 ? 2.2 : 0)) * ddt;
        const off = dist, ca = dist * 0.85 + 0.6, bob = Math.sin(ca * 2) > 0.55 ? 1 : 0;

        // Sky, far, mid, road
        const co = (t * 0.6) | 0;
        for (let y = 0; y <= hor + 2; y++) for (let x = 0; x < n; x++) { const i = y * n + x, v = cf[y * CW + ((x + co) % CW)]; d[i] = v ? L.cloud[v - 1] : sky[i]; }
        if (rf.tier === 2) {
          // Secret · Hot Air Balloon drifting serenely in the upper sky with burner flame
          const bx = Math.round(((14 + t * 1.4) % (n - 10)) + 5), by = Math.round(7 + Math.sin(t * 1.3) * 2.0);
          K.ell(g, bx, by, 4.2, 4.8, (x, y, nx, ny) => {
            const st = Math.round((nx + 1) * 2.5) & 3;
            return st === 0 ? hx('#e84644') : st === 1 ? hx('#ffd24c') : st === 2 ? hx('#4694dc') : hx('#f8f2e4');
          });
          if ((Math.floor(t * 5) % 3) === 0) put(g, bx, by + 5, hx('#ffae34'));
          line(g, bx - 1, by + 5, bx - 1, by + 6, ink); line(g, bx + 1, by + 5, bx + 1, by + 6, ink);
          rect(g, bx - 1, by + 6, 3, 2, hx('#8a5a2c'));
        }
        const fo = Math.floor(off * 0.14);
        for (let y = Math.max(0, hor - 10); y < 42; y++) for (let x = 0; x < n; x++) { const c = far[y * FW + (x + fo) % FW]; if (c) d[y * n + x] = c; }
        const ho = Math.floor(off * 0.55);
        for (let y = 0; y < 42; y++) for (let x = 0; x < n; x++) { const c = mid[y * HW + (x + ho) % HW]; if (c) d[y * n + x] = c; }
        const lo = Math.floor(off);
        for (let y = 42; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = road[(y - 42) * GW + (x + lo) % GW];

        // Dynamo headlamp beam at Evening / Starry Dusk
        if (L.lamp) {
          for (let s = 1; s < 13; s++) {
            const bx = bx0 + 10 + s, by = by0 + 5 + s * 0.35, hw = 0.7 + s * 0.28;
            for (let y = Math.floor(by - hw); y <= Math.ceil(by + hw); y++) {
              if (bx < n && y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], L.lamp, 0.38 * (1 - s / 14));
            }
          }
        }
        // Shadow
        K.ell(g, 24 + ox - lv[0] * 3, GY + 0.5, 15, 1.6, (x, y) => mix(d[y * n + x], L.amb, 0.4));

        // Pedals & two-bone legs
        const pn = [BB[0] + 3.2 * Math.cos(ca), BB[1] + 3.2 * Math.sin(ca)], pf = [BB[0] - 3.2 * Math.cos(ca), BB[1] - 3.2 * Math.sin(ca)];
        const hip = [HIP[0], HIP[1] + bob * 0.5];
        const drawLeg = (Lay, foot, cols) => {
          const f = [foot[0], foot[1] - 1.2], kn = knee(hip, f, 8.5, 9);
          K.thick(Lay, hip[0], hip[1], kn[0], kn[1], 3, cols[2]); K.thick(Lay, kn[0], kn[1], f[0], f[1], 2, cols[1]);
          rect(Lay, Math.round(f[0]) - 1, Math.round(f[1]), 4, 2, LEATHER[0]);
        };
        drawLeg(Lr, pf, farTr); line(Lr, BB[0], BB[1], pf[0], pf[1], CH[1]);
        cbox(g, Lr, ink, 10, 22, 34, n - 1);

        // Spinning spoked wheels + pre-baked frame + bell
        wheel(g, RW, off / 8); wheel(g, FWh, off / 8);
        drawSprite(g, frameSp, 0, 0);
        const bj = ring < 0.6 ? ((Math.floor(t * 24) & 1) ? 1 : -1) : 0;
        rect(g, HT0[0] - 2 + bj, HT0[1] - 5, 2, 2, CH[3]); put(g, HT0[0] - 2 + bj, HT0[1] - 5, CH[4]);
        line(g, BB[0] - 1, BB[1] - 2, RH[0] + 1, RH[1] - 1, CH[0]);

        // Near leg + pre-baked rider + basket
        drawLeg(Lr, pn, TROUSERS); line(Lr, BB[0], BB[1], pn[0], pn[1], CH[3]);
        cbox(g, Lr, ink, 10, 22, 34, n - 1);
        drawSprite(g, riderSp, 0, bob);
        drawSprite(g, basketSp, 0, 0);
        // Extra Accessory diversity visual on Bicycle
        if (accVisK === 'Pinwheel') {
          const px = bx0 + 8, py = by0 - 5, ph = Math.floor(t * 9) & 1;
          line(g, px, by0, px, py, CH[3]);
          put(g, px - 1, py - ph, hx('#ec4858')); put(g, px + 1, py + ph, hx('#4898ec'));
          put(g, px + ph, py - 1, hx('#f8d248')); put(g, px - ph, py + 1, hx('#58c474'));
          put(g, px, py, WHITE);
        } else if (accVisK === 'Streamers') {
          for (let k = 0; k < 3; k++) {
            const sx = HT0[0] - 5, sy = HT0[1] - 3 + k, sc = k === 0 ? hx('#f04c64') : k === 1 ? hx('#f8d048') : hx('#54a8ec');
            for (let j = 1; j <= 5; j++) put(g, sx - j, sy + Math.round(Math.sin(t * 10 + j + k) * 0.8), sc);
          }
        } else if (accVisK === 'Saddlebag') {
          rect(g, 5 + ox, 25, 5, 4, LEATHER[2]); rect(g, 5 + ox, 25, 5, 1, LEATHER[3]);
          put(g, 7 + ox, 27, hx('#f4ce54'));
        } else if (accVisK === 'Brass Lamp') {
          rect(g, bx0 + 9, by0 + 3, 2, 3, hx('#dca22c')); put(g, bx0 + 10, by0 + 4, hx('#fff4b8'));
          for (let s = 1; s < 6; s++) {
            const lx = bx0 + 11 + s, ly = by0 + 4 + (s >> 1);
            if (lx >= 0 && lx < n && ly >= 0 && ly < n) d[ly * n + lx] = mix(d[ly * n + lx], hx('#fff0a8'), 0.45 * (1 - s / 6));
          }
        }
        // Extra Companion diversity visual alongside Bicycle
        if (compVisK === 'Running Pup') {
          const px = Math.round(4 + ox + Math.sin(t * 1.4) * 2), py = GY - 3, leg = Math.floor(t * 12) & 1;
          rect(g, px, py - 2, 5, 3, hx('#c88644')); rect(g, px + 4, py - 4, 3, 3, hx('#d89c58'));
          put(g, px + 6, py - 3, ink); put(g, px + 3, py - 4, hx('#8a4e24')); // ear
          put(g, px - 1, py - 3 + leg, hx('#c88644')); // wag tail
          put(g, px + (leg ? 0 : 1), py + 1, hx('#8a4e24')); put(g, px + (leg ? 4 : 3), py + 1, hx('#8a4e24'));
        } else if (compVisK === 'Bluebird') {
          const bx = Math.round(35 + ox + Math.sin(t * 2.1) * 3), by = Math.round(11 + Math.cos(t * 3.0) * 2), wf = Math.floor(t * 8) & 1;
          rect(g, bx, by, 3, 2, hx('#3c8ae0')); put(g, bx + 3, by, hx('#f4b438'));
          put(g, bx + 1, by + (wf ? -1 : 1), hx('#88ccf8')); put(g, bx - 1, by, hx('#245a9e'));
        } else if (compVisK === 'Butterflies') {
          for (let k = 0; k < 3; k++) {
            const bxx = Math.round(6 + k * 14 + Math.sin(t * 2.4 + k * 2) * 3), byy = Math.round(18 + k * 3 + Math.cos(t * 3.1 + k) * 2.5);
            const wf = Math.floor(t * 10 + k) & 1, bcol = k === 0 ? hx('#f8c444') : k === 1 ? hx('#f47ea8') : hx('#74ccf4');
            put(g, bxx - 1, byy - wf, bcol); put(g, bxx + 1, byy - wf, bcol); put(g, bxx, byy, ink);
          }
        } else if (compVisK === 'Paper Plane') {
          const px = Math.round(((t * 8.5) % (n + 10)) - 5), py = Math.round(10 + Math.sin(t * 2.6) * 2.2);
          line(g, px - 3, py, px + 3, py, WHITE); line(g, px - 2, py + 1, px + 2, py, hx('#c8d4e8')); put(g, px - 2, py - 1, WHITE);
        }
        // Rare · Golden Bell + gilded wheel hubs & drifting musical chimes
        if (rf.tier === 1) {
          rect(g, HT0[0] - 2 + bj, HT0[1] - 5, 3, 2, hx('#f4c438'));
          put(g, HT0[0] - 1 + bj, HT0[1] - 6, hx('#fff4a8'));
          rect(g, RH[0] - 1, RH[1] - 1, 2, 2, hx('#f4c438'));
          rect(g, FH[0] - 1, FH[1] - 1, 2, 2, hx('#f4c438'));
          const ca2 = frac(t * 0.75);
          const nx = Math.round(HT0[0] - 3 - ca2 * 8), ny = Math.round(HT0[1] - 7 - ca2 * 7 + Math.sin(ca2 * 6));
          put(g, nx, ny, hx('#ffe468')); put(g, nx + 1, ny, hx('#ffe468')); line(g, nx + 1, ny, nx + 1, ny - 3, hx('#fff4b8'));
          if ((Math.floor(t * 5) % 4) === 0) put(g, HT0[0] - 1, HT0[1] - 7, WHITE);
        }

        // Optional floating balloon tied to rear rack
        if (hasBalloon) {
          const blx = 5 + ox - Math.sin(t * 2.5) * 1.5 - boost * 2, bly = 13 + Math.cos(t * 2.1) * 1.5;
          line(g, 7 + ox, 29, blx, bly + 3, CH[2]);
          K.ell(g, blx, bly, 3.2, 3.8, (x, y, nx, ny) => nx + ny < -0.5 ? hx('#ffd2cc') : hx('#e04448'));
        }

        // Rippling scarf
        const nk = [HIP[0] + 3.5, 12.5 + bob * 0.5];
        for (let i = 0; i < 12; i++) {
          const sx = nk[0] - i * (1.05 + boost * 0.15), sy = nk[1] + i * 0.1 + Math.sin(i * 0.75 - t * (10 + boost * 6)) * Math.min(1.8 + boost, i * 0.22);
          const c = scarfK === 'Striped' ? ((i >> 1) & 1 ? SC[3] : SC[2]) : SC[2];
          rect(Ls, sx, sy, 2, 2, c); put(Ls, sx, sy - 1, scarfK === 'Striped' ? c : SC[3]);
        }
        cbox(g, Ls, ink, 0, 5, 28, 24);

        // Ambient drifting cherry petals or starry fireflies
        if (routeK === 'Cherry Avenue' || L.night) {
          for (let k = 0; k < 10; k++) {
            const px = (Math.floor(K.hash(k, 1, seed) * n - t * (7 + boost * 6)) % n + n) % n;
            const py = (Math.floor(K.hash(k, 2, seed) * 38 + t * (routeK === 'Cherry Avenue' ? 4 : 1) + Math.sin(t * 2 + k) * 2)) % 44;
            put(g, px, py, L.night ? hx('#ffe888') : PETAL[k & 1]);
          }
        }
        // Bell rings + musical notes + petal bursts on tap!
        if (ring < 1.1) {
          const bxx = HT0[0] - 1, byy = HT0[1] - 6, r = 3 + ring * 7;
          for (let a = -2.6; a <= -0.4; a += 0.35) put(g, bxx + Math.cos(a) * r, byy + Math.sin(a) * r, WHITE);
          const ny = byy - ring * 9, nx = bxx - 2 - ring * 4;
          put(g, nx, ny, hx('#ffe668')); put(g, nx + 1, ny, hx('#ffe668')); line(g, nx + 1, ny, nx + 1, ny - 3, hx('#ffe668'));
        }
        for (const tp of taps) {
          const a = t - tp.t; if (a < 0 || a > 1.2) continue;
          for (let j = 0; j < 7; j++) {
            const ang = j * TAU / 7 + a * 2, rr = 1.5 + a * 8;
            put(g, tp.x + Math.cos(ang) * rr - a * 4, tp.y + Math.sin(ang) * rr, j & 1 ? PETAL[0] : hx('#ffe878'));
          }
        }
        // Hold/drag breeze & petal ribbon trail!
        for (const pt of trail) {
          const a = t - pt.t; if (a > 0.9) continue;
          put(g, pt.x - a * 9, pt.y + Math.sin(a * 8) * 1.5, a < 0.35 ? WHITE : PETAL[0]);
        }
        if (hold) {
          for (let k = 0; k < 4; k++) {
            const wy = 10 + k * 9, wx = ((Math.floor(n - t * 36 - k * 13) % n) + n) % n;
            line(g, wx, wy, Math.max(0, wx - 5), wy, mix(WHITE, L.sky[2], 0.3));
          }
        }
        // Foreground verge flowers
        const vo = Math.floor(off * 1.3);
        for (let x = 0; x < n; x++) {
          const h = K.hash(x + vo, 21, seed);
          if (h < 0.25) put(g, x, 47, HG[3]);
          if (K.hash((x + vo) >> 1, 22, seed) < 0.09 && ((x + vo) & 1) === 0) {
            rect(g, x, 46, 2, 2, PETAL[(x + vo) & 2 ? 1 : 0]);
          }
        }
        if (flip) mirror(g);
      };
    },
  });

  // ================================================================ 3. COAST ROAD
  const CR_LIGHT = {
    Morning: {
      sky: ramp(['#3c84d2', '#569ee0', '#7ab6e8', '#a2ccee', '#c8e0f2']), cloud: ramp(['#a4bcdc', '#dce8f4', '#f8fcff']), sun: ramp(['#fff2c0', '#fffcec']), glow: hx('#fff6d8'), glowR: 10, glowA: 0.4,
      amb: hx('#34487a'), key: hx('#fff4d8'), sh: 0.12, lt: 0.12, ink: hx('#1a1c2e'), haze: hx('#b0d0ec'), clouds: 3, sunY: [4, 8],
      sea: ramp(['#163a6c', '#1e4e88', '#2a66a2', '#4484ba', '#6ea4cc', '#9cc2de']), glint: hx('#f8fcff'), cliff: ramp(['#5a5a6c', '#8a8a94', '#b0aca8']), turf: ramp(['#3a6a34', '#5a8a40', '#84ac54']),
    },
    Afternoon: {
      sky: ramp(['#488ec8', '#62a4d4', '#86bcdc', '#acd2e2', '#d4e4e2']), cloud: ramp(['#b0bcd0', '#ecece8', '#fffcf0']), sun: ramp(['#fff0c0', '#fffcec']), glow: hx('#fff2d0'), glowR: 12, glowA: 0.45,
      amb: hx('#2e4a70'), key: hx('#ffeac0'), sh: 0.14, lt: 0.2, ink: hx('#182030'), haze: hx('#bcdce0'), clouds: 2, sunY: [6, 10],
      sea: ramp(['#0e4a5a', '#146478', '#1c8294', '#38a0aa', '#68bcbc', '#a2d4cc']), glint: hx('#fffbe8'), cliff: ramp(['#6a5a50', '#9a8a78', '#c8b8a0']), turf: ramp(['#4a7234', '#6e9440', '#9ab858']),
    },
    Sunset: {
      sky: ramp(['#383074', '#5a3c80', '#8c4c80', '#c26276', '#ee8a66', '#fab874']), cloud: ramp(['#5a3c74', '#c06c80', '#fab070']), sun: ramp(['#ffd27a', '#fff2c0']), glow: hx('#ffb45a'), glowR: 17, glowA: 0.6,
      amb: hx('#2c2250'), key: hx('#ffa860'), sh: 0.4, lt: 0.36, ink: hx('#180e26'), haze: hx('#b07890'), clouds: 2, sunY: [12, 15],
      sea: ramp(['#1e1a46', '#2e2658', '#46306a', '#6a3e76', '#9a5478', '#d07a70']), glint: hx('#ffe0a0'), cliff: ramp(['#2e2240', '#4a3450', '#6a4a5e']), turf: ramp(['#2a2a3a', '#3e3e44', '#5a5048']), lamp: hx('#ffe6a0'),
    },
    Moonlit: {
      sky: ramp(['#0a102c', '#121c44', '#1c2a5c', '#2a3c74', '#3c508a']), cloud: ramp(['#1c264a', '#303e68', '#52628e']), sun: ramp(['#e4ecfa', '#ffffff']), glow: hx('#9cc0f0'), glowR: 13, glowA: 0.38,
      amb: hx('#141c3c'), key: hx('#c8dcff'), sh: 0.5, lt: 0.25, ink: hx('#0d1022'), haze: hx('#2c3c68'), clouds: 2, sunY: [5, 9],
      sea: ramp(['#0c1632', '#122248', '#1a3260', '#26467a', '#3c6298', '#6288b8']), glint: hx('#dceeff'), cliff: ramp(['#161c34', '#262e4c', '#3c4868']), turf: ramp(['#142428', '#20383a', '#345250']), lamp: hx('#ffe698'), night: 1,
    },
  };
  const CARS = {
    Red: ramp(['#3a0e16', '#6e1820', '#a8262a', '#d6443a', '#f4826a']), Cream: ramp(['#5a4a3a', '#9a866a', '#d2c2a0', '#ece0c2', '#fffaea']),
    Mint: ramp(['#1a3a36', '#2e6a5c', '#4c9a84', '#7ec4a8', '#bce8d0']), Blue: ramp(['#14284a', '#22457a', '#3466aa', '#5a8ed0', '#9cc0ec']),
    Yellow: ramp(['#4a3410', '#8a6418', '#d0a028', '#f0c848', '#fce894']), Coral: ramp(['#481822', '#8a2e3c', '#cc5058', '#f07c78', '#fcb4a8']),
  };
  const SILKS = { White: ramp(['#7a7a8a', '#c4c4cc', '#f0eee8', '#ffffff']), Yellow: ramp(['#6a4a08', '#c08a10', '#f0c020', '#fce070']), Pink: ramp(['#6a1a3a', '#b83a6a', '#e86a94', '#f8a8c4']), Blue: ramp(['#14305a', '#2a5a9a', '#4a8ad0', '#8ab8ec']) };
  const DOGS = { Tan: ramp(['#4a2a14', '#8a5428', '#c08446', '#e0b07a']), Black: ramp(['#16141e', '#2a2632', '#44404e', '#6a6674']), White: ramp(['#7a7064', '#b8aea0', '#e8e0d4', '#fffaf0']) };
  const interp = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
  const CAR_TX = [5, 6, 8, 10, 13, 18, 19, 26, 27, 33, 38, 41, 43, 44, 45], CAR_TY = [40, 37, 34.5, 33, 32.5, 32.5, 34, 34, 32.5, 32.5, 33, 34.5, 36.5, 38, 40];
  const CAR_BX = [5, 7, 10, 41, 44, 45], CAR_BY = [41, 42, 42, 42, 41.5, 40.5];

  add({
    name: 'Coast Road', countTraits: ["Coast","Time","Passenger","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to toot the horn, wave, or leap a dolphin from the surf; hold and drag for overdrive speed and sea-spray sparks.',
    recipe: 'A rounded open-top car cruising a cliff-top road past a lighthouse headland, sea stacks, a harbour village, a palm cove, or stormy cliffs from morning to moonlit night. Sometimes a dog, co-pilot, or retro surfboard rides along. Tap to toot the horn or splash the sea; drag for overdrive.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 999);
      // Roll standard parameters first (never shifted by legOf)
      const timeK = choose(R, g, 'Morning', [['Morning', 28], ['Afternoon', 26], ['Sunset', 26], ['Moonlit', 20]]);
      const coastK = choose(R, g, 'Lighthouse', [['Lighthouse', 32], ['Sea Stacks', 24], ['Harbour', 20], ['Palm Cove', 14], ['Stormy Cliff', 10]]);
      const carK = choose(R, g, 'Red', [['Red', 22], ['Cream', 18], ['Mint', 18], ['Blue', 16], ['Yellow', 16], ['Coral', 10]]);
      let silkK = choose(R, g, 'Yellow', [['White', 2], ['Yellow', 2], ['Pink', 2], ['Blue', 2]]);
      if (silkK === 'Yellow' && carK === 'Yellow') silkK = 'Pink';
      if (silkK === 'Blue' && carK === 'Blue') silkK = 'White';
      const passK = choose(R, g, 'Solo', [['Solo', 34], ['Dog', 30], ['Co-Pilot', 20], ['Surfboard', 16]]);
      const dogCol = R.pick(['Tan', 'Black', 'White']);
      const nG = g.home ? 2 : R.int(1, 3), flip = g.home ? false : R.bool(0.45), hairR = g.home ? HAIR[0] : R.pick(HAIR);
      const horStd = g.home ? 17 : R.int(15, 19), sunSide = g.home ? -1 : R.sign();

      const leg = legOf(g, 'Coast Road', ['Synthwave Highway', 'Arc-Copper GT', 'Submarine Drive']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ---------------- LEGENDARY 0: SYNTHWAVE HIGHWAY ----------------
      if (leg && leg.id === 0) {
        const lR = leg.R;
        const palK = wpick(lR, [['Miami Magenta', 38], ['Solar Amber', 32], ['Cyber Cyan', 30]]);
        const horK = wpick(lR, [['Wireframe Peaks', 36], ['Neon Palms', 34], ['Grid Lighthouse', 30]]);
        const trlK = wpick(lR, [['Light Ribbons', 38], ['Star Sparks', 32], ['Turbo Flame', 30]]);
        T(g, 'Palette', palK); T(g, 'Horizon', horK); T(g, 'Trail', trlK);
        const lFlip = lR.bool(0.4), ink = hx('#0c081a'), hor = 22, GY = 45;
        const pal = palK === 'Miami Magenta'
          ? { sky: ramp(['#100826', '#220e44', '#481664', '#862274', '#c83c78']), sun: ramp(['#ffe878', '#ff9854', '#f44888']), neon: hx('#ff4cc8'), neon2: hx('#3ce0ff'), car: ramp(['#1a1030', '#341c5a', '#642c8e', '#ff64cc', '#ffd0f0']), grid: hx('#a8329e') }
          : palK === 'Solar Amber'
          ? { sky: ramp(['#120a20', '#2a1236', '#561c48', '#98324c', '#d85c40']), sun: ramp(['#fff4a0', '#ffc448', '#f06438']), neon: hx('#ffaa38'), neon2: hx('#ff4884'), car: ramp(['#22121e', '#482032', '#823440', '#f48448', '#ffe4a8']), grid: hx('#c8543c') }
          : { sky: ramp(['#081028', '#101e48', '#1a346e', '#265896', '#3886b8']), sun: ramp(['#e4fcff', '#74e4ff', '#4888f4']), neon: hx('#40e0ff'), neon2: hx('#ff5cc8'), car: ramp(['#101830', '#1e305a', '#345694', '#64c8f4', '#d8f8ff']), grid: hx('#2a7cc0') };

        // Static retro-synth sky + giant segmented sun!
        const sky = new Uint32Array(n * n), gs = { n, d: sky };
        K.bands(gs, 0, hor + 1, pal.sky);
        for (let k = 0; k < 24; k++) put(gs, lR.int(0, n - 1), lR.int(0, hor - 6), k < 8 ? WHITE : pal.neon2);
        const sx0 = 25, sy0 = hor - 2, sr = 11.5;
        for (let y = Math.max(0, Math.floor(sy0 - sr)); y <= hor; y++) {
          const slice = (y > sy0 - 2) && ((y % 2) === 0);
          if (slice) continue;
          const u = cl((y - (sy0 - sr)) / (sr * 1.4), 0, 1);
          const col = u < 0.35 ? pal.sun[0] : u < 0.7 ? pal.sun[1] : pal.sun[2];
          for (let x = Math.floor(sx0 - sr); x <= Math.ceil(sx0 + sr); x++) {
            if (Math.hypot(x - sx0, y - sy0) <= sr && x >= 0 && x < n) sky[y * n + x] = col;
          }
        }
        // Horizon wireframe peaks / palms / lighthouse strip
        const FW = 140, far = new Uint32Array(FW * 14);
        if (horK === 'Wireframe Peaks') {
          for (let x = 0; x < FW; x++) {
            const h = Math.round(3 + 6 * Math.abs(Math.sin(x / FW * TAU * 3)));
            for (let y = 0; y < h; y++) far[(13 - y) * FW + x] = (y === h - 1 || x % 6 === 0) ? pal.neon2 : ink;
          }
        } else if (horK === 'Neon Palms') {
          for (let k = 0; k < 4; k++) {
            const px = Math.floor((k * 34 + 6) % FW);
            for (let y = 0; y < 10; y++) far[(13 - y) * FW + ((px + (y >> 2)) % FW)] = ink;
            for (let a = -3; a <= 3; a++) {
              const dy = Math.abs(a) > 1 ? 1 : 0;
              far[(3 + dy) * FW + ((px + 2 + a + FW) % FW)] = pal.neon;
              far[(4 + dy) * FW + ((px + 2 + a + FW) % FW)] = ink;
            }
          }
        } else {
          for (let x = 0; x < FW; x++) {
            const h = x > 40 && x < 75 ? 4 : 1;
            for (let y = 0; y < h; y++) far[(13 - y) * FW + x] = y === h - 1 ? pal.neon2 : ink;
          }
          for (let y = 4; y < 12; y++) { far[(13 - y) * FW + 54] = pal.neon; far[(13 - y) * FW + 55] = WHITE; }
        }

        const W1 = wheelCells(n, 13, GY - 4.5, 4.5, { tyre: [ink, pal.car[1]], rim: pal.car, tw: 1.5, spokes: 6, web: ink, neon: pal.neon2, hubR: 1.3, lx: 0, ly: -1 });
        const W2 = wheelCells(n, 37, GY - 4.5, 4.5, { tyre: [ink, pal.car[1]], rim: pal.car, tw: 1.5, spokes: 6, web: ink, neon: pal.neon2, hubR: 1.3, lx: 0, ly: -1 });
        const carSp = bakeSprite(n, Lc => {
          for (let x = 5; x <= 45; x++) {
            const top = Math.round(interp(CAR_TX, CAR_TY, x + 0.5)), bot = Math.round(interp(CAR_BX, CAR_BY, x + 0.5));
            for (let y = top; y <= bot; y++) {
              if ([13, 37].some(wx => Math.hypot(x + 0.5 - wx, y + 0.5 - (GY - 4.5)) < 5.3)) continue;
              Lc.d[y * n + x] = y === top ? pal.neon2 : y === 36 ? pal.neon : y < 36 ? pal.car[2] : pal.car[1];
            }
          }
          rect(Lc, 42, 34, 3, 2, WHITE); put(Lc, 6, 36, pal.neon);
          // Visor-shades synth driver
          rect(Lc, 20, 26, 5, 7, pal.car[1]); rect(Lc, 20, 18, 5, 5, pal.car[2]);
          rect(Lc, 22, 20, 4, 2, pal.neon2); put(Lc, 24, 20, WHITE);
          for (let y = 25; y <= 32; y++) { const x = Math.round(27 + (y - 25) * 0.3); Lc.d[y * n + x] = pal.neon2; }
        }, ink);

        const taps = [], Lw = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const toot = taps.length ? t - taps[taps.length - 1].t : 9;
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (8.0 + boost * 8.0 + (toot < 0.8 ? 4 : 0)) * ddt;
          const bob = Math.sin(t * 5) > 0.7 ? 1 : 0;

          d.set(sky);
          // Perspective scrolling neon-grid sea!
          for (let y = hor + 1; y < 38; y++) {
            const z = (y - hor) / 16, rowLine = ((y - hor) % (y < hor + 6 ? 2 : 3)) === 0;
            const colStep = 4 + z * 8, sh = dist * (0.4 + z * 2.2);
            for (let x = 0; x < n; x++) {
              const vLine = Math.floor((x + sh) % colStep) === 0;
              d[y * n + x] = (rowLine || vLine) ? pal.grid : pal.sky[0];
            }
          }
          // Horizon silhouettes
          const fo = Math.floor(dist * 0.12);
          for (let y = hor - 13; y <= hor; y++) if (y >= 0) for (let x = 0; x < n; x++) {
            const c = far[(y - hor + 13) * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
          }
          // Dark glossy neon highway + dashed centre stripe
          const ro = Math.floor(dist);
          for (let y = 38; y < n; y++) for (let x = 0; x < n; x++) {
            let c = y === 38 ? pal.neon2 : y >= 46 ? pal.sky[0] : hx('#120c24');
            if (y === 41 && ((x + ro) % 10) < 5) c = pal.neon;
            d[y * n + x] = c;
          }
          // Glowing neon underglow pool + headlight laser cone
          K.ell(g, 25, 45, 20, 2, (x, y) => mix(d[y * n + x], pal.neon, 0.55));
          for (let s = 1; s < 10; s++) {
            const bx = 44 + s; if (bx >= n) break;
            for (let y = 33 - (s >> 1); y <= 38 + (s >> 1); y++) if (y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], WHITE, 0.4 * (1 - s / 11));
          }
          // Kinetic trails behind car
          if (trlK === 'Light Ribbons') {
            for (let x = 0; x < 6; x++) { put(g, x, 36 - bob, pal.neon); put(g, x, 37 - bob, pal.neon2); }
          } else if (trlK === 'Turbo Flame') {
            const fl = 3 + ((Math.floor(t * 18) & 1) ? 2 : 0) + Math.floor(boost * 3);
            line(g, 5, 39 - bob, Math.max(0, 5 - fl), 39 - bob, pal.sun[0]);
            line(g, 5, 38 - bob, Math.max(0, 5 - fl + 1), 38 - bob, pal.neon);
          } else {
            for (let k = 0; k < 6; k++) put(g, (5 - k * 1.2 + Math.sin(t * 9 + k)) | 0, 35 + ((k & 1) ? 2 : -1), k & 1 ? WHITE : pal.neon2);
          }
          wheel(Lw, W1, dist / 4.5); wheel(Lw, W2, dist / 4.5);
          cbox(g, Lw, ink, 6, 34, 44, 46);
          drawSprite(g, carSp, 0, -bob);
          // Neon scarf
          for (let i = 0; i < 12; i++) put(g, 22 - i * 1.1, 24 - bob + Math.sin(i * 0.6 - t * 14) * 1.3, i < 6 ? pal.neon : pal.neon2);
          // Tap synth shockwaves + hold drag laser spark
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 0.9) continue;
            const rr = 2 + a * 11;
            for (let ang = 0; ang < TAU; ang += 0.35) put(g, tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, a < 0.4 ? WHITE : pal.neon2);
          }
          if (hold) { K.glow(g, mx, my, 4, pal.neon, 2, 0.55); put(g, mx, my, WHITE); }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- LEGENDARY 1: ARC-COPPER GT ----------------
      if (leg && leg.id === 1) {
        const lR = leg.R;
        const copK = wpick(lR, [['Forged Copper', 40], ['Rose Bronze', 32], ['Molten Brass', 28]]);
        const plsK = wpick(lR, [['Electric Cyan', 40], ['Cobalt Arc', 32], ['Ice Teal', 28]]);
        const hdlK = wpick(lR, [['Tesla Spires', 38], ['Plasma Lighthouse', 32], ['Storm Cliffs', 30]]);
        T(g, 'Copper', copK); T(g, 'Plasma', plsK); T(g, 'Headland', hdlK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.4), ink = hx('#0c0814'), hor = 18, GY = 45;
        const cop = copK === 'Forged Copper' ? ramp(['#281010', '#642416', '#b04a22', '#ec8a44', '#ffe29e'])
          : copK === 'Rose Bronze' ? ramp(['#260e16', '#5e1e2a', '#a63a44', '#e47a70', '#ffd6be'])
          : ramp(['#26140c', '#603414', '#ac641c', '#e8a436', '#fff29c']);
        const arc = plsK === 'Electric Cyan' ? ramp(['#0e4878', '#1ca8e4', '#50f0ff', '#e8ffff'])
          : plsK === 'Cobalt Arc' ? ramp(['#163480', '#3274e8', '#78bcff', '#eaf4ff'])
          : ramp(['#0c5260', '#18a8a8', '#52f4dc', '#e8fff8']);
        const skyR = ramp(['#0c0a18', '#161024', '#26182e', '#3a2234', '#562e36']);

        // Precompute forged storm-metal sky with hammered copper sheen & plasma glow
        const sky = new Uint32Array(n * n), gs = { n, d: sky };
        K.bands(gs, 0, hor + 1, skyR);
        const gx0 = lR.range(30, 42);
        K.glow(gs, gx0, 7, 15, arc[1], 4, 0.36);
        for (let k = 0; k < 4; k++) {
          const cy = 4 + k * 3;
          for (let x = 0; x < n; x++) {
            if (Math.sin(x * 0.22 + k * 2 + lSeed) > 0.35) sky[cy * n + x] = mix(sky[cy * n + x], cop[2], 0.32);
          }
        }

        // Precompute hammered-copper coastal headland strip (FW = 140)
        const FW = 140, far = new Uint32Array(FW * 14);
        const coilXs = [];
        if (hdlK === 'Tesla Spires') {
          for (let x = 0; x < FW; x++) {
            const h = Math.round(2 + 4.5 * Math.max(0, Math.sin(x / FW * TAU * 3)));
            for (let y = 0; y < h; y++) far[(13 - y) * FW + x] = y === h - 1 ? cop[3] : ((x + y) & 2) ? cop[1] : cop[0];
          }
          for (let k = 0; k < 3; k++) {
            const cx = (k * 46 + 18) % FW;
            coilXs.push(cx);
            for (let y = 3; y < 12; y++) {
              far[(13 - y) * FW + cx] = cop[3];
              far[(13 - y) * FW + ((cx + 1) % FW)] = cop[2];
              if (y === 6 || y === 9) { far[(13 - y) * FW + ((cx - 1 + FW) % FW)] = arc[2]; far[(13 - y) * FW + ((cx + 2) % FW)] = arc[2]; }
            }
            far[1 * FW + cx] = arc[3]; far[1 * FW + ((cx + 1) % FW)] = WHITE;
          }
        } else if (hdlK === 'Plasma Lighthouse') {
          for (let x = 0; x < FW; x++) {
            const h = x > 30 && x < 72 ? 5 : 2;
            for (let y = 0; y < h; y++) far[(13 - y) * FW + x] = y === h - 1 ? cop[3] : cop[1];
          }
          const lx = 50;
          coilXs.push(lx);
          for (let y = 5; y < 13; y++) {
            far[(13 - y) * FW + lx] = (y & 1) ? cop[4] : cop[2];
            far[(13 - y) * FW + lx + 1] = cop[1];
          }
          far[1 * FW + lx] = WHITE; far[1 * FW + lx + 1] = arc[2];
        } else {
          for (let x = 0; x < FW; x++) {
            const h = Math.round(2 + 8 * Math.pow(Math.max(0, Math.sin(x / FW * TAU * 2.5 + lSeed)), 2));
            for (let y = 0; y < h; y++) far[(13 - y) * FW + x] = y === h - 1 ? cop[4] : y === h - 2 ? cop[3] : ((x * 3 + y) % 5 === 0) ? cop[2] : cop[0];
          }
          coilXs.push(24, 82);
        }

        // Precompute sleek liquid-copper & dark iron sea tile (SW = 80, height 19) with crisp horizontal metallic sheen
        const SW = 80, sea = new Uint32Array(SW * 19);
        for (let y = 0; y < 19; y++) {
          const base = y < 4 ? skyR[1] : y < 10 ? cop[0] : mix(cop[0], skyR[0], 0.5);
          for (let x = 0; x < SW; x++) {
            const streak = (y % 3 === 1) && ((x + y * 5) % 13 < 4);
            const glint = (y % 4 === 2) && ((x + y * 7) % 19 < 2);
            sea[y * SW + x] = glint ? cop[3] : streak ? cop[1] : base;
          }
        }

        // Machined hammered-copper turbine wheels with crackling plasma core ring!
        const W1 = wheelCells(n, 13, GY - 4.5, 4.5, { tyre: [ink, cop[0], cop[1], cop[3]], rim: cop, tw: 1.5, spokes: 6, web: ink, neon: arc[2], hubR: 1.4, lx: 0.5, ly: -0.7 });
        const W2 = wheelCells(n, 37, GY - 4.5, 4.5, { tyre: [ink, cop[0], cop[1], cop[3]], rim: cop, tw: 1.5, spokes: 6, web: ink, neon: arc[2], hubR: 1.4, lx: 0.5, ly: -0.7 });

        // Pre-bake sculpted Hammered Copper GT roadster with electric-cyan arc reflections!
        const carSp = bakeSprite(n, Lc => {
          for (let x = 5; x <= 45; x++) {
            const top = Math.round(interp(CAR_TX, CAR_TY, x + 0.5)), bot = Math.round(interp(CAR_BX, CAR_BY, x + 0.5));
            for (let y = top; y <= bot; y++) {
              if ([13, 37].some(wx => Math.hypot(x + 0.5 - wx, y + 0.5 - (GY - 4.5)) < 5.3)) continue;
              const hammer = ((x * 5 + y * 7) % 9) === 0;
              let c = y === top ? (x > 29 ? arc[3] : cop[4])
                : y === top + 1 ? (x > 33 ? arc[2] : cop[3])
                : y === 36 ? arc[2]
                : y === bot ? cop[0]
                : hammer ? cop[3] : y < 38 ? cop[2] : cop[1];
              Lc.d[y * n + x] = c;
            }
          }
          // Hammered copper bumpers & blazing plasma headlights
          rect(Lc, 43, 38, 3, 2, cop[4]); rect(Lc, 4, 38, 2, 2, cop[3]);
          rect(Lc, 42, 34, 3, 2, WHITE); put(Lc, 42, 35, arc[2]); put(Lc, 6, 36, arc[2]);
          // Driver in forged leather + glowing plasma-reflection goggles
          rect(Lc, 20, 26, 5, 7, cop[1]); line(Lc, 24, 26, 24, 32, cop[3]);
          rect(Lc, 20, 18, 5, 5, cop[2]); line(Lc, 20, 18, 24, 18, cop[4]);
          rect(Lc, 22, 20, 4, 2, arc[2]); put(Lc, 24, 20, WHITE);
          // Plasma-lit aero windscreen
          for (let y = 25; y <= 32; y++) {
            const x = Math.round(27 + (y - 25) * 0.3);
            Lc.d[y * n + x] = arc[3]; Lc.d[y * n + x + 1] = cop[3];
          }
        }, ink);

        // Helper for crisp 3-segment crackling electric-cyan lightning arc
        const drawArc = (g2, x0, y0, x1, y1, seedA, col1, col2) => {
          const m1x = x0 + (x1 - x0) * 0.35 + (K.hash(seedA, 1, lSeed) - 0.5) * 5;
          const m1y = y0 + (y1 - y0) * 0.35 + (K.hash(seedA, 2, lSeed) - 0.5) * 4;
          const m2x = x0 + (x1 - x0) * 0.7 + (K.hash(seedA, 3, lSeed) - 0.5) * 5;
          const m2y = y0 + (y1 - y0) * 0.7 + (K.hash(seedA, 4, lSeed) - 0.5) * 4;
          line(g2, x0, y0, m1x, m1y, col1); line(g2, m1x, m1y, m2x, m2y, col2); line(g2, m2x, m2y, x1, y1, col1);
        };

        const taps = [], Lw = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          const rev = taps.length ? Math.exp(-(t - taps[taps.length - 1].t) * 1.8) : 0;
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (7.2 + boost * 8.0 + rev * 4.0) * ddt;
          const bob = Math.sin(t * 4.6) > 0.72 ? 1 : 0;
          const tick = Math.floor(t * 10);

          d.set(sky);
          // Sleek liquid-copper sea + crisp shimmering electric-cyan arc reflections!
          for (let y = hor + 1; y < 37; y++) {
            const ry = y - hor - 1, sh = Math.floor(dist * (0.25 + ry * 0.08));
            for (let x = 0; x < n; x++) d[y * n + x] = sea[ry * SW + ((x + sh) % SW)];
            if ((ry & 1) === 0) {
              const rx = ((Math.floor(gx0 + Math.sin(t * 2.5 + ry) * 5)) % n + n) % n;
              if (rx >= 1 && rx < n - 2) { d[y * n + rx] = arc[2]; d[y * n + rx + 1] = (ry % 4 === 0) ? arc[3] : arc[1]; }
            }
          }
          // Coastal hammered-copper headland & live plasma arcs!
          const fo = Math.floor(dist * 0.12);
          for (let y = hor - 13; y <= hor; y++) if (y >= 0) for (let x = 0; x < n; x++) {
            const c = far[(y - hor + 13) * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
          }
          let arcDrawn = false;
          for (let k = 0; k < coilXs.length; k++) {
            const sx = ((coilXs[k] - fo) % FW + FW) % FW;
            if (sx > 2 && sx < n - 3) {
              if (hdlK === 'Plasma Lighthouse') {
                const ang = Math.sin(t * 1.6) * 0.35;
                for (let s = 2; s < 18; s++) {
                  const bx = sx + Math.cos(ang) * s, by = hor - 11 + Math.sin(ang) * s;
                  if (bx >= 0 && bx < n && by >= 0 && by < 36) d[(by | 0) * n + (bx | 0)] = mix(d[(by | 0) * n + (bx | 0)], arc[2], 0.48 * (1 - s / 19));
                }
                drawArc(g, sx, hor - 12, sx - 9, 2, tick + 7, arc[2], WHITE);
                arcDrawn = true;
              } else {
                drawArc(g, sx, hor - 11, sx + (k & 1 ? -9 : 9), 1, tick + k * 17, arc[2], WHITE);
                arcDrawn = true;
              }
            }
          }
          if (!arcDrawn) drawArc(g, gx0, 1, gx0 - 7, hor - 2, tick + 13, arc[2], WHITE);
          // Hammered-copper coastal seawall + dark forged highway + glowing plasma rail
          const ro = Math.floor(dist), bo = Math.floor(dist * 0.85);
          for (let y = 36; y < n; y++) for (let x = 0; x < n; x++) {
            const wx = x + ro;
            let c;
            if (y === 36) c = ((x + bo) % 8 === 0) ? cop[4] : cop[2];
            else if (y === 37) c = arc[2];
            else if (y === 41 && ((wx % 10) < 5)) c = arc[2];
            else if (y >= 46) c = ((wx + y) % 5 === 0) ? cop[2] : cop[1];
            else c = ((wx * 3 + y) % 11 === 0) ? cop[0] : hx('#120c18');
            d[y * n + x] = c;
          }
          // Electric-cyan plasma underglow reflection & intense plasma headlight cone
          K.ell(g, 25, 45.2, 19, 1.8, (x, y) => mix(d[y * n + x], arc[2], 0.52));
          for (let s = 1; s < 11; s++) {
            const bx = 44 + s; if (bx >= n) break;
            for (let y = 33 - (s >> 1); y <= 38 + (s >> 1); y++) if (y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], arc[3], 0.44 * (1 - s / 12));
          }
          // Wheels + Hammered Copper GT chassis
          wheel(Lw, W1, dist / 4.5); wheel(Lw, W2, dist / 4.5);
          cbox(g, Lw, ink, 6, 34, 44, 46);
          drawSprite(g, carSp, 0, -bob);
          // Crackling electric-cyan plasma arcs snapping off rear copper fender!
          drawArc(g, 6, 36 - bob, 1, 38 - bob + ((tick & 1) ? -2 : 2), tick + 3, arc[2], WHITE);
          if (rev > 0.2 || hold) drawArc(g, 5, 39 - bob, 0, 41 - bob, tick + 11, arc[3], arc[2]);
          // Crackling plasma-cyan scarf ribbon
          for (let i = 0; i < 12; i++) {
            const sx = 22 - i * 1.1, sy = 23 - bob + Math.sin(i * 0.65 - t * 14) * 1.3;
            put(g, sx, sy, i < 4 ? WHITE : arc[2]);
            if ((i & 1) === 0) put(g, sx, sy + 1, cop[3]);
          }
          // Hold/drag Voltaic Overdrive: live lightning arc jumping from car to pointer!
          if (hold) {
            drawArc(g, 28, 30 - bob, mx, my, tick + 29, arc[2], WHITE);
            K.glow(g, mx, my, 4, arc[2], 2, 0.55); put(g, mx, my, WHITE);
            for (let k = 0; k < 3; k++) {
              const wy = 9 + k * 10, wx = ((Math.floor(n - t * 44 - k * 13) % n) + n) % n;
              line(g, wx, wy, Math.max(0, wx - 6), wy, arc[2]);
            }
          }
          // Tap crackling plasma strike + electric shockwave ring!
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 0.95) continue;
            if (a < 0.35) drawArc(g, tp.x + 2, 0, tp.x, tp.y, tick + 51, arc[2], WHITE);
            const rr = 2 + a * 10;
            for (let ang = 0; ang < TAU; ang += 0.4) put(g, tp.x + Math.cos(ang) * rr, tp.y + Math.sin(ang) * rr, a < 0.35 ? WHITE : arc[2]);
          }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- LEGENDARY 2: SUBMARINE DRIVE ----------------
      if (leg && leg.id === 2) {
        const lR = leg.R;
        const depK = wpick(lR, [['Sunlit Reef', 38], ['Kelp Emerald', 32], ['Abyssal Biolume', 30]]);
        const reefK = wpick(lR, [['Coral Arch', 36], ['Sunken Ruin', 34], ['Volcanic Vents', 30]]);
        const wildK = wpick(lR, [['Manta Rays', 36], ['Jellyfish Glow', 34], ['Tropical Shoal', 30]]);
        T(g, 'Depth', depK); T(g, 'Reef', reefK); T(g, 'Wildlife', wildK);
        const lSeed = lR.int(1, 999), lFlip = lR.bool(0.45), ink = hx('#081424'), GY = 45;
        const hullPick = lR.pick([
          ramp(['#6e2c14', '#c46418', '#f2a830', '#fce078']), // yellow sub
          ramp(['#6a1820', '#b83234', '#ea6250', '#fcb490']), // coral sub
          ramp(['#463830', '#8c7a66', '#d2c2a6', '#faf2e0']), // ivory bathyscaphe
          ramp(['#3a2048', '#783c8a', '#b864c4', '#f2a8f4']), // orchid sub
        ]);
        const pal = depK === 'Sunlit Reef'
          ? { water: ramp(['#3aa2c4', '#247ea4', '#165a82', '#0e3c62', '#0a2644']), sand: ramp(['#70684e', '#a89a70', '#d8c896']), sub: hullPick, glow: hx('#98ecff'), coral: [hx('#f06478'), hx('#f4a848'), hx('#b06ce0')], kelp: hx('#1e6656') }
          : depK === 'Kelp Emerald'
          ? { water: ramp(['#267c7a', '#185e64', '#104450', '#0a2e3c', '#081e2c']), sand: ramp(['#425648', '#68826a', '#98b092']), sub: hullPick, glow: hx('#8ee8d8'), coral: [hx('#e88448'), hx('#f4c858'), hx('#68b896')], kelp: hx('#1a5844') }
          : { water: ramp(['#101840', '#0c1234', '#080e28', '#060a1e', '#050816']), sand: ramp(['#18203a', '#28365c', '#445888']), sub: hullPick, glow: hx('#58d4ff'), coral: [hx('#e84cb8'), hx('#4ce0ff'), hx('#ff9c48')], kelp: hx('#1e3866') };

        // Static deep water gradient + seabed backdrop
        const bg = new Uint32Array(n * n), gs = { n, d: bg };
        K.bands(gs, 0, 39, pal.water);
        // Reef / Sunken Ruin / Volcanic Vents strip (FW = 100, dense & shifted by lR so every print has unique framing!)
        const FW = 100, far = new Uint32Array(FW * 26), xOff = lR.int(0, FW - 1);
        // Rolling distant reef ridge
        for (let x = 0; x < FW; x++) {
          const rh = Math.round(4 + 3 * Math.sin((x + xOff) / FW * TAU * 2) + 2 * Math.cos((x + xOff) / FW * TAU * 5));
          for (let y = 25 - rh; y < 25; y++) far[y * FW + x] = mix(pal.water[4], pal.sand[0], 0.45);
        }
        if (reefK === 'Coral Arch') {
          for (let a = 0; a < 2; a++) {
            const cx = (18 + a * 50 + xOff) % FW;
            for (let dx = -16; dx <= 16; dx++) {
              const u = dx / 16, top = Math.round(4 + u * u * 15);
              for (let y = top; y < 25; y++) {
                if (Math.hypot(dx, y - 25) < 9) continue;
                far[y * FW + ((cx + dx + FW) % FW)] = pal.coral[(Math.abs(dx) >> 2) % 3];
              }
            }
          }
        } else if (reefK === 'Sunken Ruin') {
          for (let c = 0; c < 6; c++) {
            const cx = (8 + c * 16 + xOff) % FW, h = 9 + ((c + lSeed) % 3) * 4;
            for (let y = 25 - h; y < 25; y++) for (let dx = 0; dx < 4; dx++) far[y * FW + ((cx + dx) % FW)] = dx === 0 ? pal.sand[2] : pal.sand[1];
            for (let dx = -1; dx < 5; dx++) far[(25 - h) * FW + ((cx + dx + FW) % FW)] = pal.sand[2];
          }
        } else {
          for (let c = 0; c < 4; c++) {
            const cx = (12 + c * 24 + xOff) % FW, vh = 10 + ((c + lSeed) % 2) * 5;
            for (let y = 25 - vh; y < 25; y++) {
              const w = 2 + ((y - (25 - vh)) >> 1);
              for (let dx = -w; dx <= w; dx++) far[y * FW + ((cx + dx + FW) % FW)] = Math.abs(dx) < 2 && y < 28 - vh ? hx('#f47838') : pal.sand[0];
            }
          }
        }
        // Kelp & glowing coral tufts scattered across FW
        for (let k = 0; k < 8; k++) {
          const kx = lR.int(0, FW - 1), kh = lR.int(6, 15);
          for (let y = 25 - kh; y < 25; y++) {
            const sx = (kx + Math.round(Math.sin(y * 0.6 + k)) + FW) % FW;
            far[y * FW + sx] = k % 3 === 0 ? pal.coral[k % 3] : pal.kelp;
          }
        }
        const rayOff = lR.range(0, 12);

        const W1 = wheelCells(n, 13, GY - 4.5, 4.5, { tyre: [ink, pal.sand[0], pal.sub[1], pal.sub[2]], rim: [ink, pal.sub[0], pal.sub[1], pal.sub[2], pal.sub[3]], tw: 1.5, holes: 5, hubR: 1.3, lx: 0, ly: -1 });
        const W2 = wheelCells(n, 37, GY - 4.5, 4.5, { tyre: [ink, pal.sand[0], pal.sub[1], pal.sub[2]], rim: [ink, pal.sub[0], pal.sub[1], pal.sub[2], pal.sub[3]], tw: 1.5, holes: 5, hubR: 1.3, lx: 0, ly: -1 });
        // Pre-bake glass-bubble submarine convertible + diver inside!
        const subSp = bakeSprite(n, Lc => {
          // Brass periscope & snorkel
          rect(Lc, 14, 15, 2, 16, pal.sub[2]); rect(Lc, 14, 15, 4, 2, pal.sub[3]);
          // Translucent glass diving dome framing the driver!
          for (let y = 16; y <= 33; y++) for (let x = 14; x <= 32; x++) {
            const nx = (x - 23) / 9, ny = (y - 31) / 14, dd = nx * nx + ny * ny;
            if (dd > 1 || y > 33) continue;
            Lc.d[y * n + x] = dd > 0.78 ? pal.glow : (nx < -0.35 && ny < -0.35 ? WHITE : mix(pal.water[1], pal.glow, 0.35));
          }
          // Driver inside the dry dome
          rect(Lc, 20, 25, 5, 8, pal.sub[1]); rect(Lc, 21, 19, 4, 5, hx('#d8a07a')); rect(Lc, 22, 20, 3, 1, ink);
          // Submarine car hull
          for (let x = 5; x <= 45; x++) {
            const top = Math.round(interp(CAR_TX, CAR_TY, x + 0.5)), bot = Math.round(interp(CAR_BX, CAR_BY, x + 0.5));
            for (let y = top; y <= bot; y++) {
              if ([13, 37].some(wx => Math.hypot(x + 0.5 - wx, y + 0.5 - (GY - 4.5)) < 5.3)) continue;
              Lc.d[y * n + x] = y === top ? pal.sub[3] : y === 36 ? pal.glow : y < 38 ? pal.sub[2] : pal.sub[1];
            }
          }
          rect(Lc, 42, 34, 3, 2, WHITE);
        }, ink);

        const taps = [], Lw = K.layer(n);
        let boost = 0, dist = 0, lastT = 0;
        return (t, dt) => {
          const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
          const hold = g.input.down && g.input.inside;
          const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          for (const tp of g.input.taps()) taps.push({ t, x: (lFlip ? 1 - tp.x : tp.x) * n, y: tp.y * n });
          while (taps.length > 5) taps.shift();
          boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
          dist += (4.5 + boost * 5.0) * ddt;
          const bob = Math.round(Math.sin(t * 2.4) * 1.1);

          d.set(bg);
          // Shimmering surface caustic rays
          for (let k = 0; k < 4; k++) {
            const rx = ((k * 14 + rayOff + Math.sin(t + k) * 3) | 0) % n;
            for (let y = 0; y < 24; y++) {
              const x = rx + (y >> 2);
              if (x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], pal.glow, 0.24 * (1 - y / 24));
            }
          }
          // Reef landmarks + swaying kelp
          const fo = Math.floor(dist * 0.22);
          for (let y = 13; y < 38; y++) for (let x = 0; x < n; x++) {
            const c = far[(y - 13) * FW + ((x + fo) % FW)]; if (c) d[y * n + x] = c;
          }
          // Sandy seabed road
          const ro = Math.floor(dist);
          for (let y = 38; y < n; y++) for (let x = 0; x < n; x++) {
            const wx = x + ro;
            d[y * n + x] = y === 38 ? pal.sand[2] : ((wx + y) % 5 === 0) ? pal.sand[0] : pal.sand[1];
          }
          // Underwater headlight beam cutting through the depths!
          for (let s = 1; s < 13; s++) {
            const bx = 44 + s; if (bx >= n) break;
            for (let y = 32 - (s >> 1); y <= 37 + (s >> 1); y++) if (y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], hx('#fff2b8'), 0.42 * (1 - s / 14));
          }
          // Wildlife swimming above!
          for (let k = 0; k < 3; k++) {
            const wx = ((k * 18 - dist * 0.6 + 60) % 60 + 60) % 60 - 5;
            const wy = 6 + k * 4 + Math.sin(t * 2 + k * 2) * 2;
            if (wildK === 'Manta Rays') {
              line(g, wx - 3, wy, wx + 3, wy, pal.water[4]); line(g, wx - 1, wy - 1, wx + 2, wy - 1, pal.glow); line(g, wx - 5, wy, wx - 3, wy, pal.water[3]);
            } else if (wildK === 'Jellyfish Glow') {
              K.ell(g, wx, wy, 2.2, 1.5, pal.coral[k % 3]); line(g, wx - 1, wy + 2, wx - 1, wy + 4, pal.glow); line(g, wx + 1, wy + 2, wx + 1, wy + 4, pal.glow);
            } else {
              rect(g, wx, wy, 3, 2, pal.coral[k % 3]); put(g, wx + 3, wy, pal.glow);
            }
          }
          // Spinning brass rear propeller + wheels + bubble submarine car
          wheel(Lw, W1, dist / 4.5); wheel(Lw, W2, dist / 4.5);
          cbox(g, Lw, ink, 6, 34, 44, 46);
          drawSprite(g, subSp, 0, bob);
          const propH = (Math.floor(t * 16) & 1) ? 3 : 1;
          rect(g, 3, 38 + bob - propH, 2, propH * 2 + 1, pal.sub[3]);
          // Rising propeller & tap bubbles!
          for (let k = 0; k < 7; k++) {
            const u = frac(t * 0.9 + k * 0.17);
            const bx = 3 - u * 6 + Math.sin(t * 5 + k) * 1.2, by = 38 - u * 26;
            put(g, bx, by, u < 0.4 ? WHITE : pal.glow);
          }
          for (const tp of taps) {
            const a = t - tp.t; if (a < 0 || a > 1.3) continue;
            for (let j = 0; j < 6; j++) {
              const bx = tp.x + Math.sin(j * 2 + a * 6) * (2 + a * 4), by = tp.y - a * (10 + j * 2);
              put(g, bx, by, j & 1 ? WHITE : pal.glow);
            }
          }
          if (hold) { K.glow(g, mx, my, 4, pal.glow, 2, 0.5); put(g, mx, my, WHITE); }
          if (lFlip) mirror(g);
        };
      }

      // ---------------- STANDARD COAST ROAD ----------------
      const rf = rareOf(g, 'Coast Road', 'Hood Mascot', 'Orca Pod');
      const E = extraOf(g, 'Coast Road');
      const seaVisK = g.home ? 'Calm Sea' : wpick(E, [['Calm Sea', 28], ['Sailboats', 22], ['Tall Ship', 18], ['Whale Fluke', 16], ['Seaplane', 16]]);
      const detVisK = g.home ? 'Standard' : wpick(E, [['Standard', 26], ['Whitewalls', 22], ['Luggage Rack', 20], ['Race Number', 18], ['Checkered', 14]]);
      T(g, 'Rare Find', rf.label);
      T(g, 'Car', carK); T(g, 'Coast', coastK); T(g, 'Time', timeK); T(g, 'Passenger', passK);
      T(g, 'Sea Life', seaVisK); T(g, 'Detail', detVisK);
      const L = CR_LIGHT[timeK], ink = L.ink;
      const B = under(CARS[carK], L), SL = under(SILKS[silkK], L), CH = under(CHROME, L), TY = under(TYRE, L), SK = under(SKIN, L), HR = under(hairR, L);
      const LN = under(LANE, L), TU = L.turf, LE = under(ramp(['#3a1a12', '#6a3020', '#9a4a30', '#c47050']), L);
      const CAN = under(ramp(['#2a2420', '#4a4038', '#6e6252', '#94866e']), L);
      const DG = passK === 'Dog' ? under(DOGS[dogCol], L) : null;
      const TOP = under(ramp(['#1a2a44', '#2a3e60', '#40587e']), L), STR = under(ramp(['#7a7468', '#b8b0a0', '#e8e2d4', '#fbf8f0']), L);
      const hor = horStd, GY = 45, V = 6.0;
      const sunX = n * (0.5 + sunSide * R.range(0.18, 0.34)), sunY = timeK === 'Sunset' ? hor - R.range(3, 5) : R.range(L.sunY[0], L.sunY[1]);
      const sky = skyBuf(n, hor, L, sunX, sunY, timeK === 'Sunset' ? 4.5 : 3, L.night ? R : null);
      const CW = 2 * n, cf = cloudStrip(R, n, CW, 2, hor - 5, L.clouds, sunSide);
      const lv = (() => { const dx = sunX - 25, dy = sunY - 32, m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; })();

      // Precompute sea rows & wave pattern (SW wide) to avoid per-pixel K.hash every frame!
      const SW = 96, seaTile = new Uint32Array(SW * 22);
      for (let y = 0; y < 22; y++) {
        const k = cl(y / 18, 0, 1), base = L.sea[5 - Math.min(5, Math.floor(k * 6))];
        const lit = mix(base, L.sea[5], 0.5), dk = mix(base, L.sea[0], 0.35);
        for (let x = 0; x < SW; x++) {
          const h = K.hash(x >> 2, y, seed + 7);
          seaTile[y * SW + x] = h < 0.15 ? lit : h > 0.88 ? dk : base;
        }
      }

      // Far coast landmarks customized per Coast trait!
      const FW = 220, far = new Uint32Array(FW * n);
      let lhX = -1, lhY = hor;
      if (coastK === 'Sea Stacks') {
        for (let k = 0; k < 4; k++) {
          const sx = Math.floor((k + 0.25) / 4 * FW), sw = 10 + (k & 1) * 8, sh = 7 + (k % 3) * 3, base = hor + 6;
          for (let q = 0; q < sw; q++) {
            const u = q / sw, h = Math.round(sh * Math.sin(u * Math.PI));
            for (let y = base - h; y <= base; y++) {
              if (k === 1 && Math.hypot(q - sw * 0.5, y - base) < 4) continue; // sea arch!
              far[y * FW + ((sx + q) % FW)] = mix(y === base - h ? TU[2] : L.cliff[q & 1], L.haze, 0.38);
            }
            far[(base + 1) * FW + ((sx + q) % FW)] = mix(WHITE, L.haze, 0.25);
          }
        }
      } else if (coastK === 'Harbour') {
        const base = hor + 5, hCols = [hx('#e8c8a0'), hx('#e4a498'), hx('#a8c8dc'), hx('#f4e8c4')];
        for (let x = 20; x < 120; x++) {
          const rise = Math.sin((x - 20) / 100 * Math.PI), top = Math.round(base - 8 * rise);
          for (let y = top; y <= base; y++) far[y * FW + x] = mix(y < top + 2 ? TU[1] : L.cliff[1], L.haze, 0.42);
        }
        for (let k = 0; k < 9; k++) {
          const cx = 30 + k * 9, cy = base - 2 - (k % 3) * 2;
          for (let y = cy - 4; y < cy; y++) for (let x = cx; x < cx + 6; x++) far[y * FW + x] = mix(y === cy - 4 ? hx('#a84638') : hCols[k % 4], L.haze, 0.3);
          if (L.night) far[(cy - 2) * FW + cx + 2] = hx('#ffe284');
        }
      } else if (coastK === 'Palm Cove') {
        const base = hor + 5;
        for (let q = 0; q < 80; q++) {
          const x = 30 + q, rise = Math.sin(q / 80 * Math.PI), top = Math.round(base - 6 * rise);
          for (let y = top; y <= base; y++) far[y * FW + x] = mix(y < top + 2 ? TU[2] : hx('#c89c78'), L.haze, 0.35);
          far[(base + 1) * FW + x] = mix(WHITE, L.haze, 0.2);
        }
        for (let k = 0; k < 5; k++) {
          const px = 42 + k * 14, py = base - 5;
          for (let h = 0; h < 6; h++) far[(py - h) * FW + px + (h > 3 ? 1 : 0)] = mix(hx('#5a3e2a'), L.haze, 0.3);
          for (let a = -3; a <= 3; a++) {
            const dy = Math.abs(a) > 1 ? 1 : 0;
            far[(py - 6 + dy) * FW + px + 1 + a] = mix(TU[2], L.haze, 0.22);
            far[(py - 5 + dy) * FW + px + 1 + a] = mix(TU[1], L.haze, 0.25);
          }
        }
      } else {
        // Lighthouse & Stormy Cliff headlands
        const nH = g.home ? 2 : R.int(1, 3);
        for (let k = 0; k < nH; k++) {
          const hx0 = g.home && k === 0 ? 22 : (k + R.range(0.1, 0.35)) / nH * FW, hw = g.home && k === 0 ? 48 : R.range(42, 70), hh = R.range(5, 9), side = g.home && k === 0 ? 1 : R.sign(), base = hor + 5;
          for (let q = 0; q < hw; q++) {
            const u = q / hw, x = Math.floor(hx0 + q) % FW, rise = side > 0 ? u : 1 - u;
            const top = Math.round(base - hh * Math.min(1, rise * 3) * (0.85 + 0.15 * Math.sin(q * 0.4)));
            for (let y = top; y <= base; y++) {
              const dep = y - top; let c = dep < 2 ? TU[dep < 1 ? 2 : 1] : L.cliff[(q % 7 === 0) ? 0 : dep < 3 ? 2 : 1];
              far[y * FW + x] = mix(c, L.haze, 0.4);
            }
            far[(base + 1) * FW + x] = mix(WHITE, L.haze, 0.25);
            const ry = top + 1 + Math.round(rise > 0.33 ? 0 : (0.33 - rise) * 6);
            if (rise > 0.08 && ry <= base) far[ry * FW + x] = mix(hx('#d8d0c0'), L.haze, 0.35);
          }
          if (k === 0) {
            const lx = Math.floor(hx0 + (side > 0 ? hw * 0.12 + 4 : hw * 0.88 - 4)) % FW, ltop = base - Math.round(hh * 0.35) - 6;
            lhX = lx; lhY = ltop - 1;
            for (let y = ltop; y < ltop + 6; y++) for (let x = lx; x < lx + 2; x++) far[y * FW + x] = mix((y - ltop) % 3 === 1 ? hx('#c83a30') : hx('#f4f0e8'), L.haze, 0.28);
            far[(ltop - 1) * FW + lx] = far[(ltop - 1) * FW + lx + 1] = L.lamp || hx('#ffe698');
          }
        }
      }

      // Near cliff bank + white posts + gorse (NW wide)
      const NW = 90, bank = new Uint32Array(NW * n), gorse = under(ramp(['#6a5a10', '#c8a020', '#f0d040']), L), bankG = under(ramp(['#2a4a24', '#3e6a2e', '#5a8a3a', '#80aa50']), L);
      for (let x = 0; x < NW; x++) {
        const top = Math.round(34.5 + Math.sin(x * TAU / NW * 3) * 0.8);
        for (let y = top; y < 38; y++) bank[y * NW + x] = y === top ? bankG[3] : ((x + y) & 1 ? bankG[1] : bankG[2]);
      }
      for (let k = 0; k < 4; k++) {
        const gx = R.int(0, NW - 1), gw = R.range(3, 5);
        for (let y = 30; y < 38; y++) for (let x = Math.floor(gx - gw); x <= gx + gw; x++) {
          const nx = (x - gx) / gw, ny = (y - 36) / 4.5; if (nx * nx + ny * ny > 1) continue;
          bank[y * NW + ((x % NW) + NW) % NW] = K.hash(x >> 1, y >> 1, seed + 5) < 0.45 ? gorse[(x + y) & 1 ? 2 : 1] : bankG[ny < -0.3 ? 2 : 1];
        }
      }
      for (let x = 0; x < NW; x += 15) for (let y = 33; y < 38; y++) { bank[y * NW + x] = y === 33 ? CH[4] : CH[3]; bank[y * NW + x + 1] = y === 33 ? CH[3] : CH[1]; }

      // Precompute road strip (RW wide)
      const RW = 96, road = new Uint32Array(RW * (n - 38));
      for (let y = 0; y < n - 38; y++) for (let x = 0; x < RW; x++) {
        const gy = y + 38, h = K.hash(x >> 1, gy, seed + 6);
        if (gy < 46) {
          let c = gy === 38 ? LN[1] : h < 0.1 ? LN[3] : h > 0.92 ? LN[1] : LN[2];
          if (gy === 40 && (x % 12) < 6) c = CH[3];
          road[y * RW + x] = c;
        } else road[y * RW + x] = gy === 46 ? bankG[3] : h < 0.3 ? bankG[1] : bankG[2];
      }

      // Pre-bake car + windscreen + folded hood + driver + passenger!
      const carSp = bakeSprite(n, Lc => {
        for (let x = 5; x <= 45; x++) {
          const top = Math.round(interp(CAR_TX, CAR_TY, x + 0.5)), bot = Math.round(interp(CAR_BX, CAR_BY, x + 0.5));
          for (let y = top; y <= bot; y++) {
            const inArch = [13, 37].some(wx => Math.hypot(x + 0.5 - wx, y + 0.5 - (GY - 4.5)) < 5.6);
            if (inArch) { if (Math.hypot(x + 0.5 - (x < 25 ? 13 : 37), y + 0.5 - (GY - 4.5)) > 4.6 && y < GY - 4) Lc.d[y * n + x] = B[0]; continue; }
            const k = (y - top) / Math.max(1, bot - top);
            let c = y === top ? B[4] : k < 0.3 ? B[3] : k < 0.68 ? B[2] : B[1];
            if (y === bot) c = B[0];
            if (y === 36 && x > 7 && x < 42) c = CH[3];
            if ((x === 19 || x === 26) && y > 34 && y < 41) c = B[1];
            if (y === top + 1 && x > 34 && x < 42 && lv[0] > -0.2) c = B[4];
            Lc.d[y * n + x] = c;
          }
        }
        Lc.d[35 * n + 24] = CH[4]; Lc.d[35 * n + 23] = CH[3];
        rect(Lc, 44, 39, 2, 2, CH[3]); put(Lc, 45, 39, CH[4]); rect(Lc, 4, 39, 2, 2, CH[3]);
        rect(Lc, 41, 34, 2, 2, CH[2]); put(Lc, 42, 34, L.lamp ? hx('#fff4c8') : CH[4]); put(Lc, 42, 35, L.lamp ? hx('#ffd27a') : CH[3]);
        put(Lc, 6, 36, hx('#e03a2a'));
        for (let x = 10; x <= 17; x++) for (let y = 30; y <= 32; y++) { if (y === 30 && (x === 10 || x === 17)) continue; Lc.d[y * n + x] = y === 30 ? CAN[3] : (x & 1) ? CAN[1] : CAN[2]; }
        rect(Lc, 17, 27, 2, 6, LE[2]); rect(Lc, 17, 27, 1, 6, LE[1]);
        // Surfboard sticking out back!
        if (passK === 'Surfboard') {
          K.thick(Lc, 15, 31, 6, 20, 3, hx('#f4eee0')); line(Lc, 14, 30, 6, 20, hx('#e04c40'));
        } else if (passK === 'Co-Pilot') {
          rect(Lc, 12, 26, 4, 6, hx('#d4545c')); rect(Lc, 12, 20, 4, 5, SK[2]); rect(Lc, 10, 19, 8, 1, hx('#f0d894')); rect(Lc, 12, 18, 4, 1, hx('#f0d894'));
        }
        // Driver
        const dx0 = 20;
        for (let y = 25; y <= 33; y++) for (let x = dx0; x <= dx0 + 4; x++) {
          if (y === 25 && (x === dx0 || x === dx0 + 4)) continue;
          Lc.d[y * n + x] = (y & 1) ? (x === dx0 ? TOP[0] : TOP[1]) : (x === dx0 + 4 ? STR[3] : x === dx0 ? STR[1] : STR[2]);
        }
        const HD = [dx0 + 3, 20];
        for (let y = -3; y <= 2; y++) for (let x = -3; x <= 2; x++) {
          if ((y === -3 || y === 2) && (x === -3 || x === 2)) continue;
          Lc.d[(HD[1] + y) * n + HD[0] + x] = x < -1 || y === -3 ? HR[x === -3 ? 0 : 1] : SK[x === 2 ? 3 : 2];
        }
        rect(Lc, HD[0] - 3, HD[1] - 4, 5, 1, HR[1]); rect(Lc, HD[0] - 4, HD[1] - 2, 1, 5, HR[0]);
        put(Lc, HD[0] + 3, HD[1], SK[2]); rect(Lc, HD[0], HD[1] - 1, 3, 1, ink); put(Lc, HD[0] + 1, HD[1] - 1, mix(ink, WHITE, 0.5));
        rect(Lc, HD[0] - 1, HD[1] + 3, 2, 1, SK[1]);
        line(Lc, 26, 26, 28, 30, ink);
        for (let y = 25; y <= 32; y++) { const x = Math.round(27 + (y - 25) * 0.3); Lc.d[y * n + x] = mix(L.sky[3], CH[3], 0.4); Lc.d[y * n + x + 1] = CH[3]; }
        put(Lc, 28, 27, WHITE); rect(Lc, 27, 24, 2, 1, CH[3]);
      }, ink);

      const GW = mix(WHITE, L.key, 0.2), GG = under(ramp(['#4e5466', '#7c8496', '#aab0bc']), L), gullMapC = { w: GW, g: GG[1], d: GG[0], y: hx('#f0b040'), e: ink, l: hx('#d08a3a') };
      const gulls = [];
      for (let k = 0; k < nG; k++) gulls.push({ x: (k + R.range(0, 0.7)) / nG * 66, y: R.range(1, hor - 8), w: R.range(0.2, 0.4), p: R.range(0, TAU), rate: R.range(5, 7), dx: R.range(-0.8, 0.8) });
      const W1 = wheelCells(n, 13, GY - 4.5, 4.5, { tyre: TY, rim: CH, tw: 1.5, spokes: 7, web: CH[1], hubR: 1.3, lx: lv[0], ly: lv[1] });
      const W2 = wheelCells(n, 37, GY - 4.5, 4.5, { tyre: TY, rim: CH, tw: 1.5, spokes: 7, web: CH[1], hubR: 1.3, lx: lv[0], ly: lv[1] });
      const Lw = K.layer(n), Ls = K.layer(n), Lg = K.layer(n), taps = [], splashes = [], trail = [];
      let boost = 0, dist = 0, lastT = 0;

      return (t, dt) => {
        const ddt = lastT ? cl(t - lastT, 0, 0.2) : dt; lastT = t;
        const hold = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          taps.push({ t, x: tx, y: ty });
          if (ty < 36) splashes.push({ t, x: tx, y: cl(ty, hor + 3, 33) });
        }
        while (taps.length > 5) taps.shift();
        while (splashes.length > 4) splashes.shift();
        if (hold) { trail.push({ x: mx, y: my, t }); while (trail.length > 14) trail.shift(); }
        const toot = taps.length ? t - taps[taps.length - 1].t : 9;
        boost = cl(boost + (hold ? ddt * 3 : -ddt * 2), 0, 1);
        dist += (V + boost * 6.5 + (toot < 0.8 ? 3.0 : 0)) * ddt;
        const off = dist, bob = Math.sin(t * 2.1) + Math.sin(t * 3.7 + 1) > 1.2 ? 1 : 0;

        // Sky & clouds
        const co = (t * 0.4) | 0;
        for (let y = 0; y <= hor; y++) for (let x = 0; x < n; x++) { const i = y * n + x, v = cf[y * CW + ((x + co) % CW)]; d[i] = v ? L.cloud[v - 1] : sky[i]; }
        // Fast precomputed scrolling sea + shimmering sun-glint path
        const ts = Math.floor(t * 5);
        for (let y = hor + 1; y < 38; y++) {
          const ry = y - hor - 1, sh = Math.floor(t * (0.9 + ry * 0.24)), pw = 1.5 + ry * 0.55;
          for (let x = 0; x < n; x++) d[y * n + x] = seaTile[ry * SW + ((x + sh) % SW)];
          for (let x = Math.max(0, Math.floor(sunX - pw)); x <= Math.min(n - 1, Math.ceil(sunX + pw)); x += 2) {
            if (K.hash(x >> 1, y, ts) < 0.34) { d[y * n + x] = L.glint; if (x + 1 < n) d[y * n + x + 1] = L.glint; }
          }
        }
        // Far coast + sweeping lighthouse beam at Sunset/Moonlit/Stormy!
        const fo = Math.floor(off * 0.06);
        for (let y = Math.max(0, hor - 12); y < hor + 9; y++) for (let x = 0; x < n; x++) { const c = far[y * FW + (x + fo) % FW]; if (c) d[y * n + x] = c; }
        if (lhX >= 0 && (L.lamp || coastK === 'Stormy Cliff')) {
          const sx = ((lhX - fo) % FW + FW) % FW;
          if (sx < n) {
            const ang = Math.sin(t * 1.4) * 0.4;
            for (let s = 2; s < 16; s++) {
              const bx = sx + Math.cos(ang) * s * (sunSide < 0 ? 1 : -1), by = lhY + Math.sin(ang) * s;
              if (bx >= 0 && bx < n && by >= 0 && by < 36) d[(by | 0) * n + (bx | 0)] = mix(d[(by | 0) * n + (bx | 0)], hx('#fff2b4'), 0.45 * (1 - s / 17));
            }
          }
        }
        // Joyful leaping dolphin & surf splash when tapping the sea!
        // Extra Sea Life diversity visual on ocean / sky
        if (seaVisK === 'Sailboats') {
          for (let k = 0; k < 2; k++) {
            const sx = Math.round(((10 + k * 24 - t * (0.9 + k * 0.4)) % (n + 8) + n + 8) % (n + 8) - 4), sy = hor + 4 + k * 3;
            line(g, sx - 2, sy, sx + 2, sy, hx('#7a3228'));
            for (let h = 1; h <= 4; h++) for (let q = 0; q <= (4 - h) >> 1; q++) put(g, sx + q, sy - h, k ? hx('#fff4d8') : hx('#f46054'));
          }
        } else if (seaVisK === 'Tall Ship') {
          const sx = Math.round(((38 - t * 0.65) % (n + 14) + n + 14) % (n + 14) - 7), sy = hor + 5;
          rect(g, sx - 4, sy, 9, 2, hx('#4e2e1e'));
          for (const mx0 of [sx - 2, sx + 1]) {
            line(g, mx0, sy - 6, mx0, sy, hx('#3a2016'));
            rect(g, mx0 - 1, sy - 5, 3, 2, hx('#f4ecd8')); rect(g, mx0 - 1, sy - 2, 3, 2, hx('#e6dac0'));
          }
        } else if (seaVisK === 'Whale Fluke') {
          const wp = frac(t * 0.35), wx = 32, wy = hor + 7;
          if (wp < 0.68) {
            const u = Math.sin(wp / 0.68 * Math.PI), fh = Math.round(u * 4);
            line(g, wx, wy, wx, wy - fh, hx('#283c54'));
            if (fh >= 2) { put(g, wx - 2, wy - fh, hx('#3a5472')); put(g, wx - 1, wy - fh, hx('#283c54')); put(g, wx + 1, wy - fh, hx('#283c54')); put(g, wx + 2, wy - fh, hx('#3a5472')); }
            put(g, wx - 1, wy + 1, L.glint); put(g, wx + 1, wy + 1, L.glint);
          }
        } else if (seaVisK === 'Seaplane') {
          const px = Math.round(((t * 7.2) % (n + 14)) - 7), py = Math.round(5 + Math.sin(t * 1.9) * 1.4);
          rect(g, px - 3, py, 6, 2, hx('#f2c83e')); line(g, px - 1, py - 1, px + 2, py - 1, hx('#d83a34'));
          line(g, px - 2, py + 2, px + 2, py + 2, hx('#485266'));
        }
        // Secret · Orca Pod breaching cleanly from the sea
        if (rf.tier === 2) {
          for (let o = 0; o < 2; o++) {
            const op = frac(t * 0.45 + o * 0.42);
            if (op < 0.72) {
              const u = op / 0.72, ox0 = Math.round(12 + o * 16 + u * 10), oy0 = Math.round(hor + 9 - Math.sin(u * Math.PI) * 5.2);
              rect(g, ox0 - 2, oy0, 5, 2, hx('#141824'));
              put(g, ox0, oy0 - 2, hx('#141824')); put(g, ox0, oy0 - 1, hx('#141824')); // tall dorsal
              put(g, ox0 + 1, oy0, WHITE); put(g, ox0 - 1, oy0 + 1, WHITE); // iconic eye patch & belly
              if (u < 0.2 || u > 0.8) { put(g, ox0 - 2, hor + 9, L.glint); put(g, ox0 + 2, hor + 9, L.glint); }
            }
          }
        }
        for (const sp of splashes) {
          const a = t - sp.t; if (a < 0 || a > 1.2) continue;
          const u = a / 1.2, dx = sp.x + (u - 0.5) * 11, dy = sp.y - Math.sin(u * Math.PI) * 6;
          if (u < 0.85) { rect(g, dx - 1, dy, 3, 2, L.sea[1]); put(g, dx, dy - 1, L.sea[4]); }
          for (let j = 0; j < 4; j++) put(g, sp.x + (j - 1.5) * 2.5 * a * 2, sp.y - Math.sin(u * Math.PI) * 3, L.glint);
        }
        // Gulls
        for (const G of gulls) {
          const gx = ((G.x + t * G.dx + 66) % 66) - 8;
          let gy = G.y + Math.sin(t * G.w * 3 + G.p) * 1.5 - (toot < 1 ? toot * 2 : 0);
          if (gx > 6 && gx < 34) gy = Math.min(gy, 8);
          K.blit(Lg, toot < 0.8 ? (Math.floor(t * 10) & 1 ? GULL.up : GULL.down) : gullFrame(t, G.p, G.rate), gx, gy, gullMapC, G.dx < 0);
        }
        cbox(g, Lg, mix(ink, L.sky[2], 0.3), 0, 0, n - 1, 32);

        // Bank, road & near verge
        const bo = Math.floor(off * 0.85), ro = Math.floor(off);
        for (let y = 29; y < 38; y++) for (let x = 0; x < n; x++) { const c = bank[y * NW + (x + bo) % NW]; if (c) d[y * n + x] = c; }
        for (let y = 38; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = road[(y - 38) * RW + (x + ro) % RW];
        // Stormy cliff sea-spray plumes
        if (coastK === 'Stormy Cliff') {
          for (let k = 0; k < 3; k++) {
            const sx = ((k * 19 - bo) % n + n) % n, ph = frac(t * 0.9 + k * 0.33);
            if (ph < 0.6) for (let j = 0; j < 4; j++) put(g, sx + (j - 1.5) * 1.5, 34 - ph * 8 + (j & 1), L.glint);
          }
        }
        // Headlight glow at Sunset/Moonlit or when tooting!
        const flash = toot < 0.9 && (Math.floor(toot * 8) & 1) === 0;
        if (L.lamp || flash) {
          for (let s = 1; s < 10; s++) {
            const bx = 43 + s; if (bx >= n) break;
            for (let y = 33 - (s >> 1); y <= 37 + (s >> 1); y++) if (y >= 0 && y < n) d[y * n + bx] = mix(d[y * n + bx], hx('#fff0b4'), 0.4 * (1 - s / 11));
          }
        }
        K.ell(g, 25 - lv[0] * 3, GY + 0.3, 20, 1.6, (x, y) => mix(d[y * n + x], L.amb, 0.45));

        // Wheels + pre-baked car + animated waving arm & flapping dog ears!
        wheel(Lw, W1, off / 4.5); wheel(Lw, W2, off / 4.5);
        cbox(g, Lw, ink, 6, 34, 44, 46);
        drawSprite(g, carSp, 0, -bob);
        if (flash) { put(g, 42, 34 - bob, hx('#fff8d8')); put(g, 42, 35 - bob, hx('#ffd27a')); }
        // Extra Detail diversity visual on car
        if (detVisK === 'Whitewalls') {
          for (const wx of [13, 37]) {
            for (let a = 0; a < 12; a++) {
              const ang = a * TAU / 12;
              put(g, Math.round(wx + Math.cos(ang) * 3.1), Math.round(GY - 4.5 + Math.sin(ang) * 3.1), hx('#f4f0e8'));
            }
          }
        } else if (detVisK === 'Luggage Rack') {
          rect(g, 6, 30 - bob, 5, 3, hx('#9a5a2c')); rect(g, 6, 30 - bob, 5, 1, hx('#c8864c'));
          put(g, 7, 31 - bob, hx('#f4ce54')); put(g, 9, 31 - bob, hx('#f4ce54'));
        } else if (detVisK === 'Race Number') {
          K.ell(g, 23, 38 - bob, 2.5, 2.2, WHITE);
          put(g, 23, 37 - bob, ink); put(g, 23, 38 - bob, ink); put(g, 23, 39 - bob, ink);
        } else if (detVisK === 'Checkered') {
          for (let x = 9; x <= 40; x++) put(g, x, 37 - bob, (x & 1) ? WHITE : ink);
        }
        // Rare · Hood Mascot: winged gold radiator ornament gleaming on the nose
        if (rf.tier === 1) {
          const mx0 = 42, my0 = 33 - bob;
          put(g, mx0, my0, hx('#c88e1c')); put(g, mx0, my0 - 1, hx('#ffd448')); put(g, mx0 + 1, my0 - 1, hx('#fff4b4'));
          put(g, mx0 - 1, my0 - 2, hx('#fff4b4')); put(g, mx0 - 2, my0 - 2, hx('#ffd448'));
          if ((Math.floor(t * 5) % 4) === 0) { put(g, mx0 + 1, my0 - 2, WHITE); put(g, mx0 + 2, my0 - 1, hx('#fff4b8')); }
        }
        // Driver arm (waves on toot!)
        if (toot < 1.6) {
          K.thick(Ls, 24, 26 - bob, 26, 22 - bob, 2, TOP[1]); rect(Ls, 26 + (Math.floor(t * 7) & 1), 19 - bob, 2, 2, SK[2]);
        } else {
          K.thick(Ls, 24, 26 - bob, 26, 28 - bob, 2, TOP[1]); rect(Ls, 26, 27 - bob, 2, 2, SK[2]);
        }
        // Dog passenger (ears flap + happy bark on toot!)
        if (DG) {
          const dx = 11, dy = 24 - bob - (toot < 0.6 ? 1 : 0), ear = Math.floor(t * (8 + boost * 6)) & 1;
          for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) Ls.d[(dy + y) * n + dx + x] = y > 3 ? DG[1] : x === 3 ? DG[3] : DG[2];
          rect(Ls, dx + 4, dy + 2, 2, 2, DG[2]); put(Ls, dx + 5, dy + 2, ink); put(Ls, dx + 2, dy + 1, ink); put(Ls, dx + 4, dy + 4, hx('#e86a7a'));
          rect(Ls, dx - 2, dy + ear, 3, 2, DG[0]);
        }
        // Silk scarf whipping in the coastal breeze
        const nk = [22, 24 - bob];
        for (let i = 0; i < 13; i++) {
          const sx = nk[0] - i * (1.05 + boost * 0.15), sy = nk[1] - i * 0.04 + Math.sin(i * 0.55 - t * (11 + boost * 6)) * Math.min(1.4 + boost, i * 0.2);
          rect(Ls, sx, sy, 2, 2, SL[1]); put(Ls, sx, sy - 1, SL[2]);
        }
        cbox(g, Ls, ink, 0, 14, 30, 34);

        // Horn sound arcs + exhaust pop on tap!
        if (toot < 0.9) {
          const r = 2 + toot * 6.5;
          for (let a = -0.8; a <= 0.8; a += 0.22) put(g, 46 + Math.cos(a) * r * 0.6, 34 + Math.sin(a) * r, WHITE);
          const px = 4 - toot * 7, py = 40 - toot * 3;
          K.ell(g, px, py, 1.5, 1.2, hx('#e8e4dc'));
        }
        // Overdrive speed lines & drag sparkle trail!
        for (const pt of trail) {
          const a = t - pt.t; if (a > 0.8) continue;
          put(g, pt.x - a * 10, pt.y + Math.sin(a * 9) * 1.4, a < 0.35 ? WHITE : L.glint);
        }
        if (hold) {
          for (let k = 0; k < 4; k++) {
            const wy = 9 + k * 9, wx = ((Math.floor(n - t * 40 - k * 11) % n) + n) % n;
            line(g, wx, wy, Math.max(0, wx - 6), wy, L.glint);
          }
        }
        // Near verge flowers
        const vo = Math.floor(off * 1.2);
        for (let x = 0; x < n; x++) if (K.hash((x + vo) >> 1, 31, seed) < 0.12 && ((x + vo) & 1) === 0) {
          rect(g, x, 46, 2, 2, (x + vo) & 2 ? hx('#f08ab0') : hx('#f4f0e6')); line(g, x, 48, x, 49, bankG[1]);
        }
        if (flip) mirror(g);
      };
    },
  });
})();

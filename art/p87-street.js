// Daily issue: from collections-replacements/lab/public/js/p87-street.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Street: people at work on the pavement, seen close as chunky pixel art (Daily issue lab).
// A busker on a corner, a morning newsstand, and a pavement chalk artist — each with one clear light line,
// bespoke touch/drag play, rich standard variety, and three transformative 1/400 Legendary editions.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'On the Pavement' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const hx = K.hx, pal = K.pal, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = (a, b) => Math.sqrt(a * a + b * b);
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const frac = v => v - Math.floor(v);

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

  // Additive light tint
  const addL = (c, l, a) => X.rgb(
    Math.min(255, (c & 255) + (l & 255) * a),
    Math.min(255, ((c >> 8) & 255) + ((l >> 8) & 255) * a),
    Math.min(255, ((c >> 16) & 255) + ((l >> 16) & 255) * a),
  );

  // Fast outlined sprite commit over rows y0..y1
  function commitRows(g, L, ink, y0, y1) {
    const { n, d } = g, s = L.d;
    y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(n - 1, Math.ceil(y1) + 1);
    if (ink) for (let y = y0; y <= y1; y++) {
      const row = y * n;
      for (let x = 0; x < n; x++) {
        const i = row + x;
        if (s[i]) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
      }
    }
    for (let i = y0 * n, end = (y1 + 1) * n; i < end; i++) if (s[i]) { d[i] = s[i]; s[i] = 0; }
  }

  const limb = (L, x0, y0, x1, y1, c, w = 2) => K.thick(L, x0, y0, x1, y1, w, c);
  function flipX(g) {
    const { n, d } = g;
    for (let y = 0; y < n; y++) {
      const r = y * n;
      for (let x = 0; x < n >> 1; x++) { const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a; }
    }
  }

  // Crisp 3x5 pixel font (made-up words only)
  const F3 = {
    A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7],
    F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], K: [5, 5, 6, 5, 5],
    L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4],
    R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2],
    W: [5, 5, 7, 7, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7], 4: [5, 5, 7, 1, 1],
  };
  function text3(fn, str, x, y) {
    for (const ch of str) {
      const r = F3[ch];
      if (r) for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) if ((r[j] >> (2 - b)) & 1) fn(x + b, y + j);
      x += 4;
    }
    return x;
  }
  const tw3 = s => s.length * 4 - 1;

  // Shared people palettes and head helper
  const SKINS = [
    pal('#6a3a2c #9a5a40 #c4805a #e0a47a'),
    pal('#3e2219 #64402c #8a5c3a #ae7c50'),
    pal('#7a4a3a #a8705a #cc947a #e6b494'),
    pal('#52301e #7c4c30 #a46c46 #c48c60'),
  ];
  const HAIRS = [
    pal('#1c1210 #34221a #4e3426'),
    pal('#120e10 #241e22 #3a3236'),
    pal('#4a1e10 #7a3418 #a44e22'),
    pal('#3a3640 #6a6672 #9a96a0'),
    pal('#5a3c18 #8a6024 #b48a3a'),
  ];
  function head(L, cx, cy, o) {
    const { rx, ry, skin, hair, lv, ink } = o, f = o.look || 0;
    K.ell(L, cx, cy, rx, ry, (x, y, nx, ny) => {
      if (ny < -0.38 + (Math.abs(nx) > 0.72 ? 0.55 : 0) || nx * f < -0.62) return hair[nx * lv[0] > 0.1 ? 2 : 1];
      if (o.beard && ny > 0.3 && Math.abs(nx) < 0.85 && !(ny < 0.55 && Math.abs(nx - f * 0.3) < 0.25)) return hair[ny > 0.7 ? 0 : 1];
      return K.cel(nx, ny, lv, skin);
    });
    const ey = Math.round(cy + 0.2), e1 = Math.round(cx - 1.9 + f), e2 = Math.round(cx + 0.9 + f);
    const ec = o.eyes === 'shut' ? skin[0] : ink;
    put(L, e1, ey, ec); put(L, e2, ey, ec);
    if (o.eyes === 'shut') { put(L, e1 + 1, ey, skin[1]); put(L, e2 + 1, ey, skin[1]); }
    if (!o.beard) put(L, Math.round(cx - 0.5 + f), ey + 2, skin[0]);
    const h = o.hat; if (!h) return;
    const top = Math.round(cy - ry), x0 = Math.round(cx - rx), x1 = Math.round(cx + rx);
    if (h.kind === 'Beanie') {
      K.ell(L, cx, cy - ry * 0.3, rx + 0.4, ry * 0.78, (x, y, nx, ny) => ny < -0.05 ? h.c[nx * lv[0] > 0.2 ? 2 : 1] : 0);
      for (let x = x0; x < x1; x++) put(L, x, Math.round(cy - ry * 0.35), (x & 1) ? h.c[0] : h.c[1]);
      K.ell(L, cx, top - 0.4, 1.1, 1, h.c[2]);
    } else if (h.kind === 'Cap') {
      for (let x = x0; x < x1; x++) { put(L, x, top, h.c[1]); put(L, x, top + 1, x - cx < 0 === lv[0] < 0 ? h.c[2] : h.c[1]); }
      for (let x = x0 + 1; x < x1 - 1; x++) put(L, x, top - 1, h.c[1]);
      for (let q = 0; q < 3; q++) put(L, f >= 0 ? x1 + q - 1 : x0 - q, top + 2, h.c[0]);
      for (let x = x0; x < x1; x++) put(L, x, top + 2, h.c[0]);
    } else if (h.kind === 'Bowler') {
      K.ell(L, cx, top + 0.5, rx - 0.6, 2.6, (x, y, nx, ny) => ny < 0.4 ? h.c[nx * lv[0] > 0.3 ? 2 : 1] : 0);
      for (let x = x0 - 1; x <= x1; x++) put(L, x, top + 1, h.c[0]);
    } else if (h.kind === 'Kasa') {
      // Wide woven straw hat for Moonlit Woodblock
      for (let r = 0; r < 4; r++) {
        const hw = Math.round(rx + 1.5 + r * 1.4);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          put(L, x, top - 1 + r, r === 0 ? h.c[2] : (x + r) & 1 ? h.c[1] : h.c[r === 3 ? 0 : 2]);
        }
      }
    }
  }

  // Note bitmaps
  const NOTES = [
    [3, 5, [3, 2, 2, 6, 6]],
    [3, 5, [2, 2, 2, 6, 6]],
    [5, 5, [31, 17, 17, 27, 27]],
    [4, 5, [12, 10, 8, 24, 24]],
  ];
  function drawNote(g, nt, x, y, fc, out, ink) {
    if (out) {
      for (let r = -1; r <= nt[1]; r++) for (let q = -1; q <= nt[0]; q++) {
        const on = (rr, qq) => rr >= 0 && rr < nt[1] && qq >= 0 && qq < nt[0] && ((nt[2][rr] >> (nt[0] - 1 - qq)) & 1);
        if (!on(r, q) && (on(r - 1, q) || on(r + 1, q) || on(r, q - 1) || on(r, q + 1))) put(g, x + q, y + r, ink);
      }
    }
    for (let r = 0; r < nt[1]; r++) for (let q = 0; q < nt[0]; q++) if ((nt[2][r] >> (nt[0] - 1 - q)) & 1) put(g, x + q, y + r, fc);
  }

  // =========================================================================
  // 1. STREET MUSICIAN
  // =========================================================================
  const SM_ATMO = {
    'Clear Evening': { wall: '#0a0a1e #15132f #231b40 #33224e #46295e', pave: '#0a0c1c #13142a #1e1c38 #2c2646', amb: '#3a3a7a', sky: '#08091a #11132c #1c1d42 #2c2856' },
    'Rainy Night':   { wall: '#07060f #0d0c1c #15132a #1f1b38 #2c2648', pave: '#06070f #0c0e1c #14172a #1e2238', amb: '#262a5a', sky: '#05060e #0a0c1a #12152a #1c203c' },
    'Snowy Dusk':    { wall: '#140c1e #221632 #342046 #482e5c #604074', pave: '#100c1a #1c162a #2a223c #3c3452', amb: '#5a4a7a', sky: '#140c22 #241638 #3a2252 #58346c' },
    'Misty Dawn':    { wall: '#101424 #1c2238 #2c344e #3e4866 #546080', pave: '#0e121e #181e30 #242c42 #343e56', amb: '#4c5e88', sky: '#141c32 #26324e #464e6e #8a6a68' },
    'Firefly Summer':{ wall: '#090c1c #121730 #1e2444 #2c3258 #3e446e', pave: '#080b18 #101628 #1a223a #26304c', amb: '#32486e', sky: '#070a18 #0e142c #182244 #26345c' },
  };
  const SM_SHOPS = {
    'Corner Bakery': { room: '#3a1a0c #7a3a14 #c06a24 #eea044 #ffd88a', glow: '#ffa848', board: '#1a2a22 #2a4636 #3e6450', words: ['CRUMB', 'BRODA', 'OVENA'] },
    'Bookshop':      { room: '#30140c #6a2c16 #a8521e #e08c3c #ffcc7e', glow: '#ff9a44', board: '#2a1014 #4a1e24 #6e2e34', words: ['PAGES', 'LEAFE', 'INKWO'] },
    'Lamp Emporium': { room: '#2e1a0a #6c3c12 #b0681c #eaa63e #ffe4a4', glow: '#ffb85a', board: '#141c30 #22304e #34486e', words: ['GLOWE', 'LUMEN', 'WICKS'] },
    'Subway Arch':   { room: '#2a2210 #68501c #b88a30 #f0c25c #fff0b4', glow: '#ffc258', board: '#0e2830 #184450 #266474', words: ['METRO', 'NORTH', 'LINE4'] },
    'Canal Bridge':  { room: '#3a1e0c #7c4218 #c87a28 #f4b44c #ffe89e', glow: '#ffb44e', board: '#182230 #26364c #384e6a', words: ['CANAL', 'QUAY', 'PIER'] },
  };
  const SM_COATS = {
    Mustard: pal('#3a2410 #6a4614 #9a7020 #caa040'),
    Teal:    pal('#0c2428 #164046 #22606a #3a8890'),
    Brick:   pal('#2e1210 #52201a #7a3426 #a24e38'),
    Navy:    pal('#10142a #1c2448 #2c3a6a #46588e'),
    Moss:    pal('#18200e #2c3a18 #445a26 #64803a'),
    Plum:    pal('#24102a #401c4a #602c6c #844492'),
  };
  const SCARVES = [
    pal('#6a0e1c #b8243a #ec5a6a'),
    pal('#0e4a4a #1a8078 #3ac0a8'),
    pal('#6a4a0a #c08a14 #f4c44a'),
    pal('#3a1a5a #6a32a0 #9a64d4'),
  ];
  const CASE_LIN = {
    Guitar:    pal('#3a0a14 #6a1422 #8e2232'),
    Banjo:     pal('#0a2a2a #144a46 #206a60'),
    Accordion: pal('#2a0c3a #4a1a5e #6a2e80'),
    Saxophone: pal('#10183a #1e2e66 #324a94'),
    Cello:     pal('#3e1018 #741e2a #a23040'),
  };

  // --- Legendary 1: Street Musician · Jazz Neon ---
  function makeMusicianJazzNeon(leg, g) {
    const { n, d } = g, LR = leg.R;
    const neonK = T(g, 'Neon', wpick(LR, [['Magenta & Cyan', 4], ['Amber & Electric', 3], ['Coral & Violet', 3]]));
    const signK = T(g, 'Sign', wpick(LR, [['Jazz Horn', 4], ['Treble Clef', 3], ['Vinyl Disc', 3]]));
    const vizK  = T(g, 'Rhythm', wpick(LR, [['Pulse Bars', 5], ['Ripple Rings', 5]]));
    const seed = LR.int(1, 9999);
    const NEONS = {
      'Magenta & Cyan':   { a: pal('#3a0a2e #8c1a68 #e83aa8 #ff9ce0'), b: pal('#082a3e #12608a #24b0e6 #9ceeff'), bg: '#050712 #0b0e20 #141832 #1e2446' },
      'Amber & Electric': { a: pal('#421e08 #984610 #f48c20 #ffe08a'), b: pal('#0c1e4a #1c44a0 #3e7eff #a8ccff'), bg: '#060814 #0d1124 #161c38 #222a4e' },
      'Coral & Violet':   { a: pal('#42101a #9e263c #ff5468 #ffacb4'), b: pal('#240e44 #54229a #984eff #d8b4ff'), bg: '#070614 #100d24 #1a1538 #282050' },
    };
    const NP = NEONS[neonK], NA = NP.a, NB = NP.b, BG = pal(NP.bg), ink = hx('#060710');
    const PV = 37, BX = 34;
    // Static dark wet brick wall + wet asphalt + glowing neon sign fixture
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    for (let y = 0; y < PV; y++) {
      const row = (y / 3) | 0;
      for (let x = 0; x < n; x++) {
        const mortar = y % 3 === 2 || (x + (row & 1) * 3) % 6 === 0;
        bg[y * n + x] = mortar ? BG[0] : (K.hash(x / 6 | 0, row, seed) < 0.22 ? BG[2] : BG[1]);
      }
    }
    // Wet asphalt with curb
    for (let x = 0; x < n; x++) { bg[PV * n + x] = BG[3]; bg[(PV + 1) * n + x] = BG[0]; }
    for (let y = PV + 2; y < n; y++) for (let x = 0; x < n; x++) {
      bg[y * n + x] = ((y - PV) % 3 === 0 || (x + y * 2) % 13 === 0) ? BG[0] : BG[1];
    }
    // Neon mounting board on left wall (x=2..24, y=4..29)
    rect(B, 2, 4, 23, 25, BG[0]);
    for (let x = 2; x < 25; x++) { put(B, x, 4, NB[1]); put(B, x, 28, NB[1]); }
    for (let y = 4; y < 29; y++) { put(B, 2, y, NB[1]); put(B, 24, y, NB[1]); }
    // Precompute sign tube pixels
    const signPts = [];
    const addPt = (x, y, col) => { if (x >= 3 && x < 24 && y >= 5 && y < 28) signPts.push([x | 0, y | 0, col]); };
    if (signK === 'Jazz Horn') {
      // Glowing neon saxophone tube on sign
      for (let y = 8; y <= 21; y++) addPt(11, y, 0);
      addPt(12, 8, 0); addPt(13, 8, 0); addPt(14, 9, 0);
      addPt(12, 22, 0); addPt(13, 23, 0); addPt(14, 23, 0); addPt(15, 22, 0); addPt(16, 20, 0);
      for (let q = -2; q <= 2; q++) addPt(17 + q, 17 + Math.abs(q) * 0.5, 0);
      addPt(17, 19, 0); addPt(18, 18, 0);
      // Musical sparks around horn
      addPt(7, 11, 1); addPt(7, 12, 1); addPt(6, 13, 1);
      addPt(19, 10, 1); addPt(20, 10, 1); addPt(20, 11, 1);
    } else if (signK === 'Treble Clef') {
      // Glowing neon clef spiral
      for (let y = 7; y <= 25; y++) addPt(13, y, 0);
      for (let a = 0; a < 18; a++) {
        const th = a * 0.35;
        addPt(13 + Math.cos(th) * (3 + a * 0.14), 19 + Math.sin(th) * (2.5 + a * 0.1), 0);
      }
      for (let a = 0; a < 10; a++) {
        const th = -1.6 + a * 0.36;
        addPt(13 + Math.cos(th) * 3.2, 11 + Math.sin(th) * 3.2, 1);
      }
      addPt(11, 25, 0); addPt(12, 26, 0);
    } else {
      // Vinyl Disc with glowing grooves & spindle
      for (let y = 7; y <= 25; y++) for (let x = 4; x <= 22; x++) {
        const r = hyp(x - 13, y - 16);
        if (Math.abs(r - 8) < 0.7 || Math.abs(r - 5) < 0.6) addPt(x, y, 0);
        else if (Math.abs(r - 2.3) < 0.7) addPt(x, y, 1);
      }
    }
    // Ambient neon spill onto wall & wet pavement + pre-baked static neon sign halo (keeps frame() < 0.3ms!)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dd = hyp((x - 13) * 0.85, (y - 17) * 0.9);
      if (dd < 24) bg[y * n + x] = addL(bg[y * n + x], dd < 12 ? NA[1] : NB[0], (1 - dd / 24) * 0.32);
      if (y > PV + 1 && x >= 2 && x <= 25) {
        const k = y - PV;
        if ((k & 1) === 0) bg[y * n + x] = addL(bg[y * n + x], (x + k) % 5 < 3 ? NA[1] : NB[1], Math.max(0, 0.42 - k * 0.025));
      }
    }
    for (const [sx, sy, ci] of signPts) {
      const cHalo = ci ? NB[2] : NA[2];
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = sx + dx, ny = sy + dy;
        if (nx >= 0 && nx < n && ny >= 0 && ny < PV) bg[ny * n + nx] = addL(bg[ny * n + nx], cHalo, 0.28);
      }
    }
    // Neon-rimmed open case on wet pavement
    for (let y = 41; y <= 47; y++) for (let x = 5; x <= 21; x++) {
      const rim = x === 5 || x === 21 || y === 41 || y === 47;
      bg[y * n + x] = rim ? NB[2] : BG[0];
    }
    const L = K.layer(n);
    const pulses = [], trail = [];
    let tapCount = 0;
    const rainDrops = Array.from({ length: 26 }, (_, k) => ({ x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * n, sp: 24 + K.hash(k, 3, seed) * 14 }));

    return (t) => {
      for (const tp of g.input.taps()) {
        tapCount++;
        pulses.push({ x: clamp(tp.x * n, 2, n - 3), y: clamp(tp.y * n, 2, n - 3), t0: t, c: tapCount & 1 });
        if (pulses.length > 10) pulses.shift();
      }
      if (g.input.down && g.input.inside) {
        trail.push({ x: clamp(g.input.x * n, 1, n - 2), y: clamp(g.input.y * n, 1, n - 2), t0: t });
        if (trail.length > 18) trail.shift();
      }
      d.set(bg);

      // Animated audio visualizer on brick wall behind busker
      const beat = t * 2.1, bph = frac(beat);
      if (vizK === 'Pulse Bars') {
        for (let b = 0; b < 7; b++) {
          const bx = 27 + b * 3, h = Math.round(3 + (0.5 + 0.5 * Math.sin(t * 5.2 + b * 1.1)) * 10);
          for (let q = 0; q < h; q++) {
            const yy = 35 - q, col = q > 8 ? NA[3] : q > 4 ? NA[2] : NB[2];
            put(g, bx, yy, col); put(g, bx + 1, yy, mix(col, BG[0], 0.35));
          }
        }
      } else {
        for (let r = 0; r < 3; r++) {
          const rad = 4 + frac(t * 0.55 + r / 3) * 14, col = r & 1 ? NB[2] : NA[2];
          for (let a = 0; a < 20; a++) {
            const th = a * TAU / 20, px = Math.round(BX - 2 + Math.cos(th) * rad), py = Math.round(23 + Math.sin(th) * rad);
            if (px > 24 && px < n && py > 2 && py < PV) d[py * n + px] = addL(d[py * n + px], col, 0.55);
          }
        }
      }

      // Buzzing neon sign tubes (fast direct draw; halo already baked!)
      const buzz = (Math.sin(t * 23 + seed) > 0.94 && !pulses.length) ? 0 : 1;
      for (const [sx, sy, ci] of signPts) {
        const R2 = ci ? NB : NA;
        d[sy * n + sx] = buzz ? R2[3] : R2[1];
      }
      // Shimmering puddle streaks
      for (let y = PV + 2; y < n; y += 2) {
        const sh = Math.round(Math.sin(t * 4 + y * 0.8) * 1.4);
        for (let x = 5; x < 22; x += 2) {
          if (y >= 41 && y <= 47 && x >= 5 && x <= 21) continue;
          const px = clamp(x + sh, 2, 24);
          d[y * n + px] = addL(d[y * n + px], ((x + y) & 2) ? NA[2] : NB[2], 0.35);
        }
      }

      // Neon-lit coins inside case
      for (let k = 0; k < 6 + Math.min(8, tapCount); k++) {
        const cx = 7 + Math.floor(K.hash(k, 7, seed) * 12), cy = 43 + Math.floor(K.hash(k, 8, seed) * 3);
        put(g, cx, cy, (k & 1) ? NA[3] : NB[3]); put(g, cx + 1, cy, (k & 1) ? NA[2] : NB[2]);
      }

      // Neon-rimmed noir busker seated clearly on a lit crate playing glowing sax
      const nod = bph < 0.4 ? 1 : 0;
      rect(L, BX - 6, 33, 14, 11, BG[0]);
      for (let y = 33; y < 44; y++) { put(L, BX - 6, y, NA[2]); put(L, BX + 7, y, NB[1]); }
      for (let x = BX - 6; x <= BX + 7; x++) { put(L, x, 33, NB[3]); put(L, x, 37, BG[2]); put(L, x, 41, BG[2]); }
      // Seated knees & tapping shoe clearly silhouetted
      const tapF = bph < 0.3 ? 1 : 0;
      rect(L, BX - 7, 31, 6, 4, BG[1]); rect(L, BX + 1, 31, 6, 4, BG[1]);
      for (let x = BX - 7; x < BX - 1; x++) put(L, x, 31, NA[3]);
      for (let x = BX + 1; x < BX + 7; x++) put(L, x, 31, NB[2]);
      rect(L, BX - 6, 35, 4, 9, BG[1]); rect(L, BX + 2, 35, 4, 9 - tapF, BG[1]);
      for (let y = 35; y < 44; y++) { put(L, BX - 6, y, NA[2]); put(L, BX + 5, y, NB[1]); }
      rect(L, BX - 7, 44, 5, 2, BG[2]); rect(L, BX + 1, 44 - tapF, 5, 2, BG[2]);
      put(L, BX - 7, 44, NA[3]); put(L, BX + 1, 44 - tapF, NB[3]);
      // Coat silhouette with blazing neon rim lighting
      for (let y = 18; y < 33; y++) {
        const w = y < 20 ? 5 : 6;
        for (let x = BX - w; x < BX + w; x++) {
          put(L, x, y, x === BX - w ? NA[3] : x === BX - w + 1 ? NA[2] : x === BX + w - 1 ? NB[2] : BG[1]);
        }
      }
      // Fedora hat & noir head
      K.ell(L, BX - 0.5, 13 + nod, 3.6, 3.8, (x, y, nx, ny) => nx < -0.55 ? NA[2] : nx > 0.65 ? NB[1] : BG[2]);
      for (let x = BX - 6; x <= BX + 5; x++) put(L, x, 10 + nod, x < BX ? NA[3] : NB[2]);
      rect(L, BX - 4, 7 + nod, 8, 3, BG[1]);
      for (let x = BX - 4; x < BX + 4; x++) put(L, x, 7 + nod, x < BX ? NA[2] : NB[2]);
      // Glowing Neon Saxophone held in front!
      const sx0 = BX - 4, sy0 = 15 + nod;
      limb(L, sx0, sy0, sx0 - 1, sy0 + 12, NA[3], 2);
      limb(L, sx0 - 1, sy0 + 12, sx0 - 5, sy0 + 12, NA[2], 2);
      limb(L, sx0 - 5, sy0 + 12, sx0 - 7, sy0 + 7, NA[3], 2);
      K.ell(L, sx0 - 8, sy0 + 6, 2.3, 1.8, (x, y, nx, ny) => ny < 0 ? WHITE : NA[3]);
      // Arms holding sax
      limb(L, BX + 4, 21, sx0, sy0 + 6, BG[2], 2);
      limb(L, BX - 5, 21, sx0 - 2, sy0 + 10, NA[1], 2);
      commitRows(g, L, ink, 5, 47);

      // Rising neon notes curving toward held pointer
      const kNow = Math.floor(t / 0.85);
      for (let k = kNow - 5; k <= kNow; k++) {
        if (k < 0) continue;
        const age = t - k * 0.85; if (age < 0 || age > 3.6) continue;
        const nt = NOTES[(K.hash(k, 1, seed) * NOTES.length) | 0];
        let nx = 22 + Math.sin(age * 2.8 + k) * 3 - age * 1.4, ny = 20 - age * 5.2;
        if (g.input.down && g.input.inside) {
          const pull = clamp(age * 0.45, 0, 0.75);
          nx += (g.input.x * n - nx) * pull; ny += (g.input.y * n - ny) * pull;
        }
        drawNote(g, nt, Math.round(nx), Math.round(ny), (k & 1) ? NA[3] : NB[3], true, ink);
      }

      // Neon rain
      for (const r of rainDrops) {
        const y = ((r.y + t * r.sp) % (n + 4)) - 2, x = Math.round(((r.x + y * 0.22) % n + n) % n);
        const yy = Math.round(y);
        if (yy >= 0 && yy < n) d[yy * n + x] = addL(d[yy * n + x], x < 26 ? NA[2] : NB[2], 0.45);
        if (yy + 1 >= 0 && yy + 1 < n) d[(yy + 1) * n + x] = addL(d[(yy + 1) * n + x], NB[2], 0.3);
      }

      // Tap shockwave rings & drag neon ribbon
      for (const p of pulses) {
        const age = t - p.t0; if (age < 0 || age > 1.2) continue;
        const rad = 1 + age * 14, col = p.c ? NA[3] : NB[3];
        for (let a = 0; a < 20; a++) {
          const th = a * TAU / 20, px = Math.round(p.x + Math.cos(th) * rad), py = Math.round(p.y + Math.sin(th) * rad);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], col, 1 - age / 1.2);
        }
      }
      for (const tr of trail) {
        const age = t - tr.t0; if (age > 0.7) continue;
        const px = Math.round(tr.x), py = Math.round(tr.y);
        put(g, px, py, WHITE);
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = px + dx, ny = py + dy;
          if (nx >= 0 && nx < n && ny >= 0 && ny < n) d[ny * n + nx] = addL(d[ny * n + nx], NA[3], 0.65 * (1 - age / 0.7));
        }
      }
    };
  }

  // --- Legendary 2: Street Musician · Quantum Soloist (Futuristic · Quantum Containment Lab) ---
  function makeMusicianQuantum(leg, g) {
    const { n, d } = g, LR = leg.R;
    const coreK = T(g, 'Plasma Core', wpick(LR, [['Arc Cyan', 4], ['Nova Violet', 3], ['Fusion Gold', 3]]));
    const rigK  = T(g, 'Containment', wpick(LR, [['Gyro Rings', 4], ['Helix Pylons', 3], ['Torus Chamber', 3]]));
    const bayK  = T(g, 'Lab Bay', wpick(LR, [['Titanium White', 4], ['Obsidian Slate', 3], ['Cryo Silver', 3]]));
    const seed = LR.int(1, 9999);
    const CORES = {
      'Arc Cyan':    { p: pal('#082e4a #1478b8 #46d2ff #ccf8ff'), sec: hx('#74f0ff'), gl: hx('#28b4ff') },
      'Nova Violet': { p: pal('#240c4c #6828b8 #b868ff #f2dcff'), sec: hx('#e098ff'), gl: hx('#9848ff') },
      'Fusion Gold': { p: pal('#4a1e06 #b45410 #ffa828 #fff4be'), sec: hx('#ffda68'), gl: hx('#ff9420') },
    };
    const BAYS = {
      'Titanium White': { wall: pal('#141c2c #28364c #566880 #9eb0c6 #dce8f4'), dark: pal('#080d1a #10182c #1c2844'), floor: pal('#101828 #1e2c44 #344868 #6a84a8') },
      'Obsidian Slate': { wall: pal('#090c16 #141a2c #242f48 #3e4e72 #788eb4'), dark: pal('#060812 #0c1020 #161e34'), floor: pal('#080c18 #141c30 #243250 #4a6288') },
      'Cryo Silver':    { wall: pal('#0e1826 #1e3044 #44607c #82a4c0 #cde2f4'), dark: pal('#07101c #0f1c30 #1b2e4c'), floor: pal('#0c1624 #1a2a40 #2e4866 #6890b4') },
    };
    const CP = CORES[coreK], PL = CP.p, BY = BAYS[bayK], W = BY.wall, DK = BY.dark, FL = BY.floor;
    const ink = hx('#070b16');
    const PV = 38, CX = 15, CY = 19, BX = 35;

    // Precompute clean-room containment lab architecture + glowing floor induction deck
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    for (let y = 0; y < PV; y++) for (let x = 0; x < n; x++) {
      // Recessed dark observation chamber on left-center (x=3..27, y=4..35), sleek clean-room panels around
      const inBay = x >= 3 && x <= 27 && y >= 4 && y <= 35;
      if (inBay) {
        const grid = (x % 6 === 3 || y % 6 === 4) ? 1 : 0;
        bg[y * n + x] = grid ? DK[2] : (y < 14 ? DK[0] : DK[1]);
      } else {
        const seam = x === 2 || x === 28 || y === 3 || y === 36 || (x > 28 && (y % 8 === 0 || x === 39));
        bg[y * n + x] = seam ? W[1] : (x < 3 || y < 3) ? W[3] : (x > 28 ? W[x < 39 ? 3 : 2] : W[2]);
        if (x === 29 && y >= 4 && y <= 35) bg[y * n + x] = W[4];
      }
    }
    // Crisp chamber chamfer frame & top emitter emitter light strip
    for (let x = 3; x <= 27; x++) { bg[3 * n + x] = W[4]; bg[36 * n + x] = W[3]; }
    for (let y = 4; y <= 35; y++) { bg[y * n + 2] = W[4]; bg[y * n + 28] = W[1]; }
    for (let x = 9; x <= 21; x++) { bg[4 * n + x] = PL[2]; bg[5 * n + x] = PL[3]; }
    // Clean-room telemetry strip on upper-right panel
    rect(B, 31, 5, 15, 6, DK[0]);
    for (let x = 31; x < 46; x++) { bg[5 * n + x] = W[1]; bg[10 * n + x] = W[4]; }
    for (let x = 33; x <= 44; x += 2) {
      const hh = 1 + ((K.hash(x, 3, seed) * 3) | 0);
      for (let q = 0; q < hh; q++) put(B, x, 9 - q, q === hh - 1 ? PL[3] : PL[1]);
    }
    // Containment structure static anchors
    if (rigK === 'Helix Pylons') {
      for (const px of [6, 24]) {
        rect(B, px - 1, 6, 3, 29, W[2]);
        for (let y = 6; y < 35; y++) { bg[y * n + px - 1] = W[4]; bg[y * n + px + 1] = W[0]; }
        for (let y = 9; y < 33; y += 5) { bg[y * n + px] = PL[3]; bg[y * n + px - 1] = PL[2]; }
      }
    } else if (rigK === 'Torus Chamber') {
      for (let y = 5; y <= 34; y++) for (let x = 4; x <= 26; x++) {
        const rr = hyp(x - CX, y - CY);
        if (rr > 10.5 && rr < 13.5) bg[y * n + x] = rr < 11.6 ? W[4] : rr < 12.6 ? W[2] : W[1];
      }
      for (const [qx, qy] of [[CX, 7], [CX, 31], [4, CY], [26, CY]]) {
        rect(B, qx - 1, qy - 1, 3, 3, PL[2]); put(B, qx, qy, PL[3]);
      }
    } else {
      // Gyro Rings emitter pedestals top & bottom
      rect(B, CX - 4, 4, 9, 3, W[3]); rect(B, CX - 2, 7, 5, 1, PL[3]);
      rect(B, CX - 5, 33, 11, 3, W[3]); rect(B, CX - 3, 32, 7, 1, PL[2]);
    }
    // Clean-room mag-lev deck (y=38..49) + glowing floor collector pad (echoing open case)
    for (let x = 0; x < n; x++) { bg[37 * n + x] = W[4]; bg[PV * n + x] = FL[0]; }
    for (let y = PV + 1; y < n; y++) for (let x = 0; x < n; x++) {
      const k = y - PV, jt = k === 3 || k === 7 || (x + k * 2) % 12 === 0;
      bg[y * n + x] = jt ? FL[0] : (k < 4 ? FL[1] : FL[2]);
    }
    // Plasma light spill onto chamber walls & clean-room deck
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dd = hyp((x - CX) * 0.9, (y - CY) * 0.95);
      if (dd < 24) bg[y * n + x] = addL(bg[y * n + x], CP.gl, (1 - dd / 24) * 0.34);
      if (y >= PV && x >= 3 && x <= 27) {
        const k = y - PV;
        bg[y * n + x] = addL(bg[y * n + x], CP.gl, Math.max(0, 0.34 - k * 0.028) * (1 - Math.abs(x - CX) / 16));
      }
    }
    // Mag-lev tip-pod / quantum energy collector pad on lower-left deck (x=6..23, y=42..47)
    for (let y = 42; y <= 47; y++) for (let x = 6; x <= 23; x++) {
      const rim = x === 6 || x === 23 || y === 42 || y === 47;
      bg[y * n + x] = rim ? W[4] : (y === 43 || y === 46 ? PL[1] : DK[0]);
    }
    // Mag-lev hover pad under soloist (x=28..42, y=44..47)
    for (let x = 28; x <= 42; x++) { bg[45 * n + x] = W[3]; bg[46 * n + x] = PL[2]; bg[47 * n + x] = DK[0]; }

    const L = K.layer(n);
    const packets = [], rings = [];
    let tapN = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        tapN++;
        const tx = clamp(tp.x * n, 2, n - 3), ty = clamp(tp.y * n, 2, n - 3);
        packets.push({ x0: tx, y0: ty, t0: t });
        rings.push({ x: CX, y: CY, t0: t });
        if (packets.length > 10) packets.shift();
        if (rings.length > 6) rings.shift();
      }
      const held = g.input.down && g.input.inside;
      const hxIn = held ? clamp(g.input.x * n, 2, n - 3) : CX;
      const hyIn = held ? clamp(g.input.y * n, 2, n - 3) : CY;
      const surge = rings.some(r => t - r.t0 < 0.7) ? 1 : 0;
      const beat = t * (held ? 2.6 : 1.9);
      d.set(bg);

      // Animated plasma core + containment rings inside bay
      const px0 = CX + (held ? clamp((hxIn - CX) * 0.14, -2.5, 2.5) : 0);
      const py0 = CY + Math.sin(t * 2.5) * 1.1 + (held ? clamp((hyIn - CY) * 0.14, -2.5, 2.5) : 0);
      const coreR = 3.2 + Math.sin(beat * 2) * 0.45 + (surge ? 0.9 : 0);
      if (rigK === 'Helix Pylons') {
        // Twin intertwined plasma DNA helix beams between pylons
        for (let y = 7; y <= 34; y++) {
          const s1 = Math.sin(y * 0.35 - t * 4.5) * 5.2, s2 = -s1;
          const x1 = Math.round(px0 + s1), x2 = Math.round(px0 + s2);
          put(g, x1, y, PL[3]); put(g, x1 + 1, y, PL[2]);
          put(g, x2, y, PL[2]); put(g, x2 - 1, y, PL[1]);
          if (y % 4 === 0) K.thick(g, x1, y, x2, y, 1, PL[1]);
        }
      } else {
        // Rotating 3D-tilted magnetic containment rings around core (crisp continuous elliptical arcs!)
        const nRings = rigK === 'Torus Chamber' ? 3 : 2;
        for (let ri = 0; ri < nRings; ri++) {
          const tilt = (ri === 0 ? 0.45 : ri === 1 ? -0.52 : 0.04) + (held ? (hxIn - 25) * 0.012 : 0);
          const rad = (rigK === 'Torus Chamber' ? 8.8 : 10.4) - ri * 1.4;
          const spin = t * (ri & 1 ? -2.2 : 1.8) + ri * 1.4;
          const ct = Math.cos(tilt), st = Math.sin(tilt);
          for (let a = 0; a < 44; a++) {
            const th = a * TAU / 44 + spin;
            const lx = Math.cos(th) * rad, ly = Math.sin(th) * rad * 0.42;
            const rx = Math.round(px0 + lx * ct - ly * st), ry = Math.round(py0 + lx * st + ly * ct);
            if (rx >= 3 && rx <= 27 && ry >= 4 && ry <= 35) {
              const front = Math.sin(th) > 0;
              d[ry * n + rx] = front ? ((a % 11 === 0) ? WHITE : PL[3]) : PL[1];
            }
          }
        }
      }
      // Glowing plasma core sphere (hottest focal point!)
      K.ell(g, px0, py0, coreR + 1.8, coreR + 1.8, (x, y, nx, ny) => {
        const rr = hyp(nx, ny);
        return rr < 0.42 ? WHITE : rr < 0.72 ? PL[3] : PL[2];
      });

      // Levitating harmonic energy orbs inside collector pad (more added on taps)
      const orbN = 5 + Math.min(7, tapN);
      for (let k = 0; k < orbN; k++) {
        const ox = 8 + ((k * 5 + 1) % 14), oy = 44 + (k & 1) - Math.round(Math.abs(Math.sin(t * 3 + k)) * 1.2);
        put(g, ox, oy, (k & 1) ? WHITE : PL[3]); put(g, ox + 1, oy, PL[2]);
      }

      // Sleek Clean-Room Soloist floating slightly above mag-lev pad playing Hard-Light Laser Harp!
      const hov = Math.round(Math.sin(t * 2.4) * 1.1);
      const sy = 36 + hov, nod = Math.sin(beat * 2) > 0.4 ? 1 : 0;
      // Glowing mag-lev ring under boots
      for (let x = BX - 5; x <= BX + 5; x++) put(g, x, 43, (x & 1) ? PL[3] : PL[2]);
      // Armored clean-room legs
      rect(L, BX - 4, sy - 6, 3, 9, W[2]); rect(L, BX + 2, sy - 6, 3, 9, W[1]);
      for (let y = sy - 6; y < sy + 3; y++) { put(L, BX - 4, y, PL[2]); put(L, BX + 2, y, W[3]); }
      rect(L, BX - 5, sy + 2, 4, 2, W[4]); rect(L, BX + 1, sy + 2, 4, 2, W[3]);
      // Sleek white/slate acoustic exo-suit torso with glowing chest core
      for (let y = sy - 19; y < sy - 6; y++) {
        const hw = y < sy - 16 ? 5 : 4;
        for (let x = BX - hw; x <= BX + hw; x++) {
          put(L, x, y, x === BX - hw ? PL[3] : x === BX - hw + 1 ? W[4] : x === BX + hw ? W[1] : W[3]);
        }
      }
      put(L, BX - 1, sy - 14, PL[3]); put(L, BX, sy - 14, WHITE); put(L, BX - 1, sy - 13, PL[2]);
      // Smooth aerodynamic helmet + glowing plasma visor
      K.ell(L, BX, sy - 23 + nod, 3.6, 3.8, (x, y, nx, ny) => nx < -0.35 ? W[4] : nx < 0.35 ? W[3] : W[1]);
      rect(L, BX - 3, sy - 24 + nod, 5, 2, PL[3]); put(L, BX - 2, sy - 24 + nod, WHITE);
      // Hard-Light Laser Harp floating in front of soloist (angled plasma frame + vibrating laser strings)
      const hx0 = BX - 9, hy0 = sy - 19;
      K.thick(L, hx0, hy0, hx0 + 5, hy0 + 13, 1, W[4]);
      K.thick(L, hx0, hy0, hx0 + 7, hy0 + 2, 1, PL[3]);
      for (let s = 0; s < 4; s++) {
        const vib = Math.sin(t * 18 + s * 2) > 0.3 ? 1 : 0;
        K.thick(L, hx0 + 1 + s * 2, hy0 + 1, hx0 + 2 + s, hy0 + 11, 1, vib ? WHITE : PL[2]);
      }
      // Arms strumming laser harp
      const strum = Math.sin(beat * Math.PI) * 2.2;
      limb(L, BX - 4, sy - 16, hx0 + 2, hy0 + 7 + strum, W[4], 2);
      limb(L, BX + 4, sy - 16, hx0 + 5, hy0 + 9 - strum * 0.5, W[2], 2);
      commitRows(g, L, ink, 8, 46);

      // Harmonic quantum notes rising cleanly above the laser harp (never blocking the plasma core!)
      const kNow = Math.floor(t / 0.85);
      for (let k = kNow - 3; k <= kNow; k++) {
        if (k < 0) continue;
        const age = t - k * 0.85; if (age < 0 || age > 2.6) continue;
        const nt = NOTES[(K.hash(k, 4, seed) * NOTES.length) | 0];
        const a = age / 2.6;
        let nx = (BX - 10) - a * 5 + Math.sin(age * 3.5 + k) * 1.4;
        let ny = (sy - 20) - a * 12;
        if (held) { nx += (hxIn - nx) * clamp(a * 1.1, 0, 0.78); ny += (hyIn - ny) * clamp(a * 1.1, 0, 0.78); }
        drawNote(g, nt, Math.round(nx), Math.round(ny), (k & 1) ? PL[3] : WHITE, false, ink);
      }

      // Tap particle packets arcing into collector pad + core shockwave rings
      for (const pk of packets) {
        const a = (t - pk.t0) / 0.65; if (a < 0 || a > 1) continue;
        const x = Math.round(pk.x0 + (14 - pk.x0) * a), y = Math.round(pk.y0 + (44 - pk.y0) * a - Math.sin(a * Math.PI) * 7);
        put(g, x, y, WHITE); put(g, x - 1, y, PL[3]); put(g, x + 1, y, PL[2]);
      }
      for (const rg of rings) {
        const age = t - rg.t0; if (age < 0 || age > 0.9) continue;
        const rad = 3 + age * 18;
        for (let a = 0; a < 20; a++) {
          const th = a * TAU / 20, rx = Math.round(rg.x + Math.cos(th) * rad), ry = Math.round(rg.y + Math.sin(th) * rad);
          if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], PL[3], 1 - age / 0.9);
        }
      }
      // Held magnetic attractor reticle
      if (held) {
        const ix = Math.round(hxIn), iy = Math.round(hyIn);
        for (let a = 0; a < 12; a++) {
          const th = a * TAU / 12 + t * 4, rx = Math.round(ix + Math.cos(th) * 3.5), ry = Math.round(iy + Math.sin(th) * 3.5);
          put(g, rx, ry, a & 1 ? WHITE : PL[3]);
        }
        put(g, ix, iy, WHITE);
      }
    };
  }

  // --- Legendary 3: Street Musician · Molten Riff (Metal · Molten Foundry Metal) ---
  function makeMusicianMolten(leg, g) {
    const { n, d } = g, LR = leg.R;
    const magK = T(g, 'Magma', wpick(LR, [['Solar Slag', 4], ['White-Hot Forge', 3], ['Crimson Crucible', 3]]));
    const armK = T(g, 'Alloy', wpick(LR, [['Brushed Gunmetal', 4], ['Damascus Steel', 3], ['Tungsten Bronze', 3]]));
    const bkgK = T(g, 'Foundry', wpick(LR, [['Cracked Armor', 4], ['Pouring Crucible', 3], ['Smelter Arch', 3]]));
    const seed = LR.int(1, 9999);
    const MAGS2 = {
      'Solar Slag':       pal('#5c1206 #be360c #ff8018 #ffe064 #fff8d4'),
      'White-Hot Forge':  pal('#4e160c #bc4412 #ffa22c #fff2b0 #e8f8ff'),
      'Crimson Crucible': pal('#4c0814 #ae1628 #ff4236 #ffa854 #fff0c4'),
    };
    const ALLOYS = {
      'Brushed Gunmetal': pal('#0c0e16 #1d2230 #384156 #687690 #aab8ce'),
      'Damascus Steel':   pal('#0d1018 #1f2534 #3b445c #707e9a #b8c6de'),
      'Tungsten Bronze':  pal('#120d10 #2a2024 #4e3c3c #84685c #c4a490'),
    };
    const MG = MAGS2[magK], AL = ALLOYS[armK], ink = hx('#0b080e');
    const PV = 38, BX = 33;

    // Static brushed gunmetal foundry armor wall + molten magma seams + iron floor grating
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    const seamPts = [];
    for (let y = 0; y < PV; y++) for (let x = 0; x < n; x++) {
      // Brushed directional metal grain or Damascus steel ripple bands
      let lv = 1;
      if (armK === 'Damascus Steel') {
        const wv = Math.sin(x * 0.45 + Math.sin(y * 0.35 + seed) * 2.4);
        lv = wv > 0.55 ? 3 : wv > -0.15 ? 2 : 1;
      } else {
        const plate = (x % 16 === 0 || y % 12 === 0);
        const rim = (x % 16 === 1 || y % 12 === 1);
        const brush = K.hash(x >> 2, y, seed) < 0.22;
        lv = plate ? 0 : rim ? 3 : brush ? 2 : 1;
      }
      bg[y * n + x] = AL[lv];
    }
    // Rivets along armor plate intersections
    for (let y = 2; y < PV - 2; y += 12) for (let x = 2; x < n - 2; x += 16) {
      put(B, x, y, AL[4]); put(B, x + 1, y + 1, AL[0]);
    }

    // Heavy brushed gunmetal armor plates split by glowing incandescent magma seams across ALL foundry variants!
    const drawSeam = (path) => {
      for (let k = 0; k < path.length - 1; k++) {
        const [x0, y0] = path[k], [x1, y1] = path[k + 1], st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let q = 0; q <= st; q++) {
          const cx = Math.round(x0 + (x1 - x0) * q / st), cy = Math.round(y0 + (y1 - y0) * q / st);
          seamPts.push([cx, cy]);
          if (cx >= 0 && cx < n && cy >= 0 && cy < PV) {
            bg[cy * n + cx] = MG[3];
            if (cx + 1 < n) bg[cy * n + cx + 1] = MG[2];
            if (cx - 1 >= 0) bg[cy * n + cx - 1] = AL[4]; // razor specular metal lip!
          }
        }
      }
    };
    if (bkgK === 'Cracked Armor') {
      drawSeam([[4, 0], [9, 8], [6, 17], [14, 24], [11, 31], [17, 37]]);
      drawSeam([[22, 0], [18, 10], [23, 19], [18, 27], [22, 37]]);
      drawSeam([[14, 24], [21, 20], [29, 23], [37, 18], [47, 21]]);
    } else if (bkgK === 'Pouring Crucible') {
      // Heavy tilted iron foundry ladle pouring a blazing liquid-metal stream beside cracked armor plates
      drawSeam([[27, 0], [24, 11], [29, 22], [26, 37]]);
      for (let y = 2; y <= 13; y++) for (let x = 2; x <= 18; x++) {
        if (hyp((x - 10) / 8, (y - 7) / 5.5) < 1) {
          bg[y * n + x] = y < 5 ? MG[3] : (x < 6 ? AL[4] : x > 14 ? AL[0] : AL[2]);
        }
      }
      rect(B, 14, 9, 5, 3, MG[3]); rect(B, 6, 33, 18, 5, AL[0]);
      for (let x = 7; x <= 22; x++) { bg[34 * n + x] = MG[3]; bg[35 * n + x] = MG[2]; bg[33 * n + x] = AL[4]; }
      for (let y = 12; y <= 34; y++) seamPts.push([16, y]);
    } else {
      // Armored Smelter Blast-Doors: dark riveted gunmetal chevron plates split by glowing magma vent slits!
      rect(B, 3, 5, 22, 32, AL[1]);
      for (let y = 5; y < 37; y++) { bg[y * n + 3] = AL[4]; bg[y * n + 24] = AL[0]; bg[y * n + 13] = AL[0]; bg[y * n + 14] = AL[4]; }
      for (let x = 3; x <= 24; x++) { bg[5 * n + x] = AL[4]; bg[16 * n + x] = AL[4]; bg[27 * n + x] = AL[4]; }
      // Blazing diagonal magma furnace slits & central molten seam splitting the blast doors!
      for (let y = 7; y < 36; y++) {
        if (y === 16 || y === 27) continue;
        bg[y * n + 13] = MG[3]; bg[y * n + 14] = MG[2];
        seamPts.push([13, y]);
      }
      for (const vy of [10, 21, 31]) {
        for (let x = 5; x <= 22; x++) {
          if (x === 12 || x === 15) continue;
          bg[vy * n + x] = MG[3]; bg[(vy + 1) * n + x] = MG[1]; bg[(vy - 1) * n + x] = AL[4];
          seamPts.push([x, vy]);
        }
      }
      drawSeam([[25, 11], [33, 9], [41, 13], [48, 10]]);
    }

    // Steel grating floor with molten magma channel underneath (y=38..49)
    for (let x = 0; x < n; x++) { bg[37 * n + x] = AL[4]; bg[PV * n + x] = MG[2]; }
    for (let y = PV + 1; y < n; y++) for (let x = 0; x < n; x++) {
      const slot = (y === 40 || y === 45) && (x % 6 !== 0);
      const bar = x % 8 === 0;
      bg[y * n + x] = slot ? MG[2] : bar ? AL[3] : AL[1];
    }
    // Incandescent magma glow spill across brushed armor & grating
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dd = hyp((x - 15) * 0.85, (y - 24) * 0.9);
      if (dd < 26) bg[y * n + x] = addL(bg[y * n + x], MG[2], (1 - dd / 26) * 0.28);
      if (y >= PV) bg[y * n + x] = addL(bg[y * n + x], MG[1], 0.22);
    }
    // Open forged-iron tip coffer on lower-left grating (x=5..21, y=41..47)
    for (let y = 41; y <= 47; y++) for (let x = 5; x <= 21; x++) {
      const rim = x === 5 || x === 21 || y === 41 || y === 47;
      bg[y * n + x] = rim ? (y === 41 ? AL[4] : AL[3]) : AL[0];
    }

    const L = K.layer(n);
    const embers = Array.from({ length: 24 }, (_, k) => ({
      x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * n, sp: 10 + K.hash(k, 3, seed) * 14, ph: K.hash(k, 4, seed) * TAU,
    }));
    const sparks = [];
    let tapN = 0, surgeT = -9;

    return (t) => {
      for (const tp of g.input.taps()) {
        tapN++; surgeT = t;
        const sx = clamp(tp.x * n, 3, n - 4), sy = clamp(tp.y * n, 3, n - 4);
        for (let k = 0; k < 10; k++) {
          const a = K.hash(tapN * 13 + k, 2, seed) * TAU;
          sparks.push({ x: sx, y: sy, vx: Math.cos(a) * 18, vy: Math.sin(a) * 14 - 8, t0: t });
        }
        if (sparks.length > 44) sparks.splice(0, sparks.length - 44);
      }
      const held = g.input.down && g.input.inside;
      if (held) {
        const ix = clamp(g.input.x * n, 2, n - 3), iy = clamp(g.input.y * n, 2, n - 3);
        sparks.push({ x: ix, y: iy, vx: (Math.sin(t * 37) * 12), vy: -10 - Math.abs(Math.cos(t * 23)) * 8, t0: t });
        if (sparks.length > 44) sparks.shift();
      }
      const surge = Math.max(0, 1 - (t - surgeT) / 0.8);
      const beat = t * (held ? 3.0 : 2.1), bph = frac(beat);
      d.set(bg);

      // Pulsing molten magma seams / live pouring metal waterfall
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.2) + surge * 0.5;
      if (bkgK === 'Pouring Crucible') {
        for (let y = 11; y <= 34; y++) {
          const wob = Math.round(Math.sin(t * 9 - y * 0.45) * 0.6);
          const hot = ((y - Math.floor(t * 16)) % 5 === 0);
          put(g, 16 + wob, y, hot ? MG[4] : MG[3]);
          put(g, 15 + wob, y, MG[2]); put(g, 17 + wob, y, MG[3]);
        }
        // Splash at trough
        for (let q = -2; q <= 2; q++) put(g, 16 + q, 33 - ((Math.floor(t * 12) + q) & 1), MG[4]);
      } else {
        for (let k = 0; k < seamPts.length; k++) {
          const [sx, sy] = seamPts[k];
          if (sx < 0 || sx >= n || sy < 0 || sy >= PV) continue;
          const wave = Math.sin(t * 5 + sy * 0.35 + k * 0.2);
          d[sy * n + sx] = (wave > 0.55 || surge > 0.3) ? MG[4] : pulse > 0.5 ? MG[3] : MG[2];
        }
      }

      // Glowing molten gold/slag ingots inside iron tip coffer
      for (let k = 0; k < 5 + Math.min(8, tapN); k++) {
        const cx = 7 + ((k * 5) % 12), cy = 43 + (k % 3);
        put(g, cx, cy, MG[4]); put(g, cx + 1, cy, MG[3]); put(g, cx, cy + 1, MG[2]);
      }

      // Armored Molten-Metal Guitarist braced on an iron anvil-crate (BX=33)
      const nod = bph < 0.35 ? 1 : 0, stomp = bph < 0.25 ? 1 : 0;
      // Heavy forged anvil-crate
      rect(L, BX - 6, 33, 14, 11, AL[1]);
      for (let x = BX - 6; x <= BX + 7; x++) { put(L, x, 33, AL[4]); put(L, x, 37, MG[2]); put(L, x, 41, AL[0]); }
      for (let y = 33; y < 44; y++) { put(L, BX - 6, y, MG[3]); put(L, BX + 7, y, AL[0]); }
      // Armored greaves & stomping steel boot
      rect(L, BX - 7, 34, 4, 10, AL[2]); rect(L, BX + 2, 34, 4, 10 - stomp, AL[1]);
      for (let y = 34; y < 44; y++) { put(L, BX - 7, y, AL[4]); put(L, BX - 6, y, MG[2]); put(L, BX + 2, y, AL[3]); }
      rect(L, BX - 8, 44, 5, 2, AL[3]); rect(L, BX + 1, 44 - stomp, 5, 2, AL[3]);
      put(L, BX - 8, 44, MG[3]); put(L, BX + 1, 44 - stomp, AL[4]);
      // Gunmetal chest armor plates split by glowing magma seam
      for (let y = 18; y < 33; y++) {
        const hw = y < 21 ? 6 : 5;
        for (let x = BX - hw; x <= BX + hw; x++) {
          const seam = x === BX && y > 20 && y < 30;
          put(L, x, y, seam ? MG[4] : x === BX - hw ? MG[3] : x === BX - hw + 1 ? AL[4] : x === BX + hw ? AL[0] : AL[2]);
        }
      }
      // Angular metal shoulder pauldrons with razor specular rim
      rect(L, BX - 7, 18, 4, 4, AL[3]); for (let x = BX - 7; x < BX - 3; x++) put(L, x, 18, AL[4]); put(L, BX - 7, 20, MG[3]);
      rect(L, BX + 4, 18, 4, 4, AL[2]); for (let x = BX + 4; x < BX + 8; x++) put(L, x, 18, AL[3]);
      // Forged iron knight-visor helmet with blazing molten slit
      K.ell(L, BX - 0.5, 13 + nod, 3.8, 4.0, (x, y, nx, ny) => nx < -0.45 ? AL[4] : nx < 0.25 ? AL[3] : AL[1]);
      rect(L, BX - 4, 12 + nod, 6, 2, MG[3]); put(L, BX - 3, 12 + nod, MG[4]); put(L, BX - 2, 12 + nod, WHITE);
      // Horned crest / mohawk fin on helmet
      for (let x = BX - 1; x <= BX + 2; x++) put(L, x, 8 + nod, MG[3]);
      put(L, BX, 7 + nod, MG[4]);
      // Forged-Iron Molten V-Guitar angled boldly across chest!
      const gx = BX - 3, gy = 27;
      // Sharp flying-V metallic body with glowing magma bevels
      K.thick(L, gx - 5, gy + 5, gx + 2, gy - 1, 3, AL[2]);
      K.thick(L, gx - 1, gy + 7, gx + 2, gy - 1, 2, AL[3]);
      K.thick(L, gx - 5, gy + 5, gx + 2, gy - 1, 1, MG[3]);
      // Blazing steel fretboard neck reaching up-right
      K.thick(L, gx + 2, gy - 1, gx + 14, gy - 11, 2, AL[4]);
      K.thick(L, gx + 2, gy - 1, gx + 14, gy - 11, 1, MG[4]);
      // Arms shredding!
      const strum = Math.sin(beat * TAU) * 2;
      limb(L, BX - 6, 21, gx - 1, gy + 1 + strum, AL[3], 2);
      limb(L, BX + 5, 21, gx + 9, gy - 6, AL[2], 2);
      put(L, gx - 1, Math.round(gy + 1 + strum), MG[4]);
      commitRows(g, L, ink, 5, 47);

      // Blazing cinder musical notes rising cleanly above the molten guitar!
      const kNow = Math.floor(t / 0.85);
      for (let k = kNow - 3; k <= kNow; k++) {
        if (k < 0) continue;
        const age = t - k * 0.85; if (age < 0 || age > 2.6) continue;
        const nt = NOTES[(K.hash(k, 6, seed) * NOTES.length) | 0];
        const nx = Math.round(42 - age * 2.5 + Math.sin(age * 3 + k) * 2), ny = Math.round(14 - age * 4.5);
        drawNote(g, nt, nx, ny, age < 1.1 ? MG[4] : MG[3], true, ink);
      }

      // Rising foundry sparks & embers
      for (const e of embers) {
        const y = Math.round(((e.y - t * e.sp) % n + n) % n);
        const x = Math.round(((e.x + Math.sin(t * 3 + e.ph) * 2.5) % n + n) % n);
        put(g, x, y, (y < 22 || ((x + y) & 1)) ? MG[3] : MG[4]);
      }
      for (const s of sparks) {
        const age = t - s.t0; if (age < 0 || age > 0.75) continue;
        const sx = Math.round(s.x + s.vx * age), sy = Math.round(s.y + s.vy * age + 18 * age * age);
        put(g, sx, sy, age < 0.25 ? WHITE : age < 0.5 ? MG[4] : MG[3]);
      }
    };
  }

  add({
    name: 'Street Musician', countTraits: ["Instrument","Coat","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to toss a coin into the case and trigger a musical flourish; hold & drag to conduct the rising notes and tempo with a glowing baton.',
    recipe: 'A busker on a street corner, subway arch, or canal bridge playing guitar, accordion, banjo, saxophone, or cello by warm lamplight while a passer-by strolls past to tip and notes float into the night. Tap to toss coins; hold and drag to conduct the melody.',
    make(R, U, g) {
      const leg = legOf(g, 'Street Musician', ['Jazz Neon', 'Quantum Soloist', 'Molten Riff']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeMusicianJazzNeon(leg, g);
        if (leg.id === 1) return makeMusicianQuantum(leg, g);
        return makeMusicianMolten(leg, g);
      }

      const { n, d } = g;
      const instK = T(g, 'Instrument', choose(g, R, 'Guitar', [['Guitar', 38], ['Accordion', 26], ['Banjo', 20], ['Saxophone', 11], ['Cello', 5]]));
      const setK  = T(g, 'Setting', choose(g, R, 'Corner Bakery', [['Corner Bakery', 30], ['Bookshop', 25], ['Subway Arch', 20], ['Canal Bridge', 15], ['Lamp Emporium', 10]]));
      const atmK  = T(g, 'Atmosphere', choose(g, R, 'Clear Evening', [['Clear Evening', 35], ['Rainy Night', 25], ['Snowy Dusk', 18], ['Misty Dawn', 14], ['Firefly Summer', 8]]));
      const compK = T(g, 'Companion', choose(g, R, 'None', [['None', 45], ['Listening Cat', 24], ['Stray Dog', 16], ['Brass Lantern', 10], ['Street Pigeon', 5]]));
      const coatK = T(g, 'Coat', choose(g, R, 'Mustard', [['Mustard', 22], ['Teal', 20], ['Brick', 18], ['Navy', 15], ['Moss', 15], ['Plum', 10]]));
      const rf = rareOf(g, 'Street Musician', 'Golden Notes', 'Dancing Pigeon');
      T(g, 'Rare Find', rf.label);

      const flip = g.home ? (R(), false) : R.bool(0.5);
      const seed = R.int(1, 9999);
      const H = SM_ATMO[atmK], S = SM_SHOPS[setK];
      const WALL = pal(H.wall), PAVE = pal(H.pave), AMB = hx(H.amb), SKY = pal(H.sky);
      const ROOM = pal(S.room), GLOW = hx(S.glow), BOARD = pal(S.board);
      const word = g.home ? (R(), S.words[0]) : R.pick(S.words);
      const ink = hx('#0a0614'), COAT = SM_COATS[coatK];
      const skin = g.home ? (R(), SKINS[0]) : R.pick(SKINS);
      const hair = g.home ? (R(), HAIRS[0]) : R.pick(HAIRS);
      const scarf = g.home ? (R(), SCARVES[0]) : R.pick(SCARVES);
      const hatK = g.home ? (R(), 'Beanie') : R.pick(['Beanie', 'Cap', 'Bowler', 'Beanie']);
      const hatC = hatK === 'Beanie' ? scarf : hatK === 'Cap' ? pal('#2a2622 #4a443c #6a6256') : pal('#141216 #26222a #3e3842');
      const beard = g.home ? (R(), true) : R.bool(0.45);
      const lv = [-0.72, -0.35, 0.6];
      const pSkin = R.pick(SKINS), pHair = R.pick(HAIRS);
      const pCoat = R.pick([pal('#121624 #1e2438 #2e3652'), pal('#1e1014 #321a20 #4a2830'), pal('#121a16 #1e2c24 #2e4236'), pal('#241c14 #3a2e20 #544430')]);
      const pScarf = R.pick(SCARVES), pHat = R.bool(0.45);

      const W0 = 2, W1 = 21, WT = 8, WB = 33, MUL = 11, TR = 14, PV = 38;
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      const isRain = atmK === 'Rainy Night', isSnow = atmK === 'Snowy Dusk', isMist = atmK === 'Misty Dawn', isFirefly = atmK === 'Firefly Summer';
      const snowC = pal('#98a4be #ccd4e6 #f4f6fa');

      // ---- Background varies structurally by Setting! ----
      if (setK === 'Canal Bridge') {
        // Open night sky + distant lit canal skyline + shimmering water + stone bridge parapet + wrought-iron lamp
        for (let y = 0; y < 21; y++) {
          const band = clamp(Math.floor(y / 5), 0, 3);
          for (let x = 0; x < n; x++) bg[y * n + x] = SKY[band];
        }
        // Subtle stars in open sky
        for (let k = 0; k < 14; k++) {
          const sx = (K.hash(k, 1, seed) * n) | 0, sy = (K.hash(k, 2, seed) * 12) | 0;
          if (!isRain) bg[sy * n + sx] = mix(SKY[3], hx('#fff2d0'), 0.45);
        }
        // Distant gable skyline silhouettes across canal
        for (let x = 0; x < n; x++) {
          const blk = (x / 7) | 0, bh = 12 + ((K.hash(blk, 3, seed) * 6) | 0);
          for (let y = bh; y < 21; y++) bg[y * n + x] = WALL[0];
          if ((x % 7 === 2 || x % 7 === 4) && K.hash(blk, x, seed) < 0.55) {
            bg[(bh + 2) * n + x] = ROOM[3]; bg[(bh + 3) * n + x] = ROOM[2];
          }
        }
        // Canal water with soft reflections (y=21..29)
        for (let y = 21; y < 30; y++) for (let x = 0; x < n; x++) {
          const rip = ((x + y * 3) % 7 === 0) ? 1 : 0;
          bg[y * n + x] = rip ? SKY[2] : SKY[0];
          if (x >= 8 && x <= 14 && ((y + x) & 1)) bg[y * n + x] = addL(bg[y * n + x], GLOW, 0.25);
        }
        // Stone bridge parapet wall (y=29..37)
        for (let y = 29; y < PV; y++) for (let x = 0; x < n; x++) {
          const cap = y === 29 || y === 30;
          const joint = y === 34 || (x + (y > 33 ? 4 : 0)) % 8 === 0;
          bg[y * n + x] = cap ? WALL[3] : joint ? WALL[0] : WALL[2];
        }
        // Tall wrought-iron streetlamp at x=11, lantern at y=8..13
        for (let y = 13; y < PV; y++) { bg[y * n + 11] = WALL[0]; bg[y * n + 12] = WALL[2]; }
        rect(B, 9, 34, 5, 4, WALL[1]);
        rect(B, 8, 7, 7, 1, WALL[0]); rect(B, 9, 6, 5, 1, WALL[2]);
        for (let y = 8; y <= 12; y++) for (let x = 9; x <= 14; x++) {
          const edge = x === 9 || x === 14 || y === 12;
          bg[y * n + x] = edge ? WALL[1] : (x >= 11 && x <= 12 && y >= 9 && y <= 11) ? hx('#fff4d0') : ROOM[3];
        }
      } else if (setK === 'Subway Arch') {
        // Subway tiled tunnel wall + recessed arch + station nameplate + warm globe lamp
        const TILE = pal('#16202c #243444 #364e62 #527086');
        for (let y = 0; y < PV; y++) for (let x = 0; x < n; x++) {
          const jt = y % 3 === 0 || (x + ((y / 3 | 0) & 1) * 3) % 6 === 0;
          bg[y * n + x] = jt ? TILE[0] : (y < 6 ? BOARD[1] : y < 8 ? BOARD[2] : TILE[1]);
        }
        // Dark arched metro alcove on left (x=2..23, y=7..37)
        for (let y = 7; y < PV; y++) for (let x = 2; x <= 23; x++) {
          const inArch = y >= 15 || hyp((x - 12.5) / 10.5, (y - 15) / 8) < 1;
          if (!inArch) continue;
          const rim = (y < 15 && hyp((x - 12.5) / 10.5, (y - 15) / 8) > 0.86) || x === 2 || x === 23;
          if (rim) { bg[y * n + x] = TILE[3]; continue; }
          const dLamp = hyp((x - 12.5) * 0.85, (y - 12) * 0.9) / 22;
          bg[y * n + x] = dLamp < 0.35 ? ROOM[3] : dLamp < 0.65 ? ROOM[2] : dLamp < 0.95 ? ROOM[1] : ROOM[0];
        }
        // Station globe lamp inside arch
        K.ell(B, 12.5, 11.5, 2.2, 1.8, hx('#fff6d4'));
        // Horizontal tiled stripe & metal rail inside arch — darker crisp plate so station name pops!
        rect(B, 3, 20, 20, 7, BOARD[0]);
        for (let x = 3; x < 23; x++) { bg[20 * n + x] = BOARD[2]; bg[26 * n + x] = BOARD[2]; }
        for (let x = 24; x < n; x++) { bg[23 * n + x] = TILE[3]; bg[24 * n + x] = TILE[0]; }
      } else {
        // Classic Brick Shopfront (Corner Bakery / Bookshop / Lamp Emporium)
        for (let y = 0; y < PV; y++) {
          const row = (y / 3) | 0;
          for (let x = 0; x < n; x++) {
            const mortar = y % 3 === 2 || (x + (row & 1) * 3) % 6 === 0;
            bg[y * n + x] = mortar ? WALL[0] : (K.hash((x / 6 + (row & 1) * 0.5) | 0, row, seed) < 0.18 ? WALL[2] : WALL[1]);
          }
        }
        rect(B, 0, 0, W1 + 3, 7, BOARD[1]); rect(B, 0, 6, W1 + 3, 1, BOARD[0]); rect(B, 0, 0, W1 + 3, 1, BOARD[2]);
        const LX = (W0 + MUL) / 2 + 4, LY = WT + 2;
        for (let y = WT + 1; y < WB; y++) for (let x = W0; x <= W1; x++) {
          const v = hyp((x + 0.5 - LX) * 0.8, y + 0.5 - LY) / 22, k = clamp(Math.floor(v * 4), 0, 3);
          const dith = (v * 4 - k) > 0.75 && ((x + y) & 1);
          bg[y * n + x] = ROOM[clamp(3 - k - (dith ? 1 : 0), 1, 4)];
        }
        const shelves = [16, 24, 31];
        for (const sy of shelves) for (let x = W0; x <= W1; x++) { bg[sy * n + x] = ROOM[1]; bg[(sy - 1) * n + x] = mix(ROOM[1], ROOM[2], 0.5); bg[(sy + 1) * n + x] = ROOM[0]; }
        for (let s = 0; s < shelves.length; s++) {
          const sy = shelves[s] - 1;
          for (let x = W0 + 1, k = 0; x < W1 - 1; k++) {
            const h = K.hash(k, s, seed);
            if (setK === 'Corner Bakery') {
              const w = h < 0.5 ? 5 : 3, hh = h < 0.5 ? 3 : 2, BR = pal('#5a2a0e #94501c #c8822e #ecb460');
              K.ell(B, x + w / 2, sy - hh / 2 + 0.2, w / 2, hh / 2 + 0.3, (xx, yy, nx, ny) => ny < -0.3 ? BR[nx < 0.2 ? 3 : 2] : ny < 0.4 ? BR[nx < -0.2 ? 2 : 1] : BR[0]);
              if (w === 5) put(B, x + 2, sy - 2, BR[1]);
              x += w + 1;
            } else if (setK === 'Bookshop') {
              const w = 1 + (h < 0.3 ? 1 : 0), hh = 4 + ((h * 3) | 0) % 3;
              const C = [hx('#5a2a24'), hx('#2a4a5a'), hx('#6a5a2a'), hx('#3a5a34'), hx('#7a3a4a'), hx('#e4d8b4')][(K.hash(k, s + 9, seed) * 6) | 0];
              rect(B, x, sy - hh + 1, w, hh, mix(C, ROOM[3], 0.18)); put(B, x, sy - hh + 2, mix(C, ROOM[4], 0.4));
              x += w + (K.hash(k, s + 3, seed) < 0.12 ? 2 : 0);
            } else {
              const w = 5, cx = x + 2.5, SH = pal('#a8601a #eaa63e #ffe4a4 #fff6dc');
              if (s === 2 || K.hash(k, s, seed) < 0.5) {
                rect(B, x + 2, sy - 1, 1, 2, ROOM[0]);
                for (let r = 0; r < 3; r++) for (let q = -1 - r * 0.5; q < 1 + r * 0.5; q++) put(B, Math.round(cx + q), sy - 4 + r, SH[r === 2 ? 1 : 2 + (r === 0 ? 1 : 0)]);
              } else { rect(B, x + 1, sy - 3, 3, 4, mix(ROOM[1], ROOM[2], 0.4)); rect(B, x + 1, sy - 3, 3, 1, ROOM[3]); }
              x += w + 1;
            }
          }
        }
        for (let y = WT + 1; y < LY; y++) put(B, Math.round(LX), y, ROOM[0]);
        for (let q = -2; q < 2; q++) put(B, Math.round(LX) + q, LY, ROOM[1]);
        K.ell(B, Math.round(LX), LY + 1.2, 1.2, 1, hx('#fff4d0'));
        for (let y = WT; y <= WB; y++) { bg[y * n + W0 - 1] = WALL[3]; bg[y * n + W1 + 1] = WALL[3]; bg[y * n + W1 + 2] = WALL[2]; }
        for (let x = W0 - 1; x <= W1 + 1; x++) { bg[WT * n + x] = WALL[3]; bg[TR * n + x] = x < W0 || x > W1 ? WALL[3] : mix(WALL[3], ROOM[2], 0.3); }
        for (let y = WT; y < WB; y++) bg[y * n + MUL] = mix(WALL[3], ROOM[2], 0.3);
        for (let x = W0 - 2; x <= W1 + 2; x++) { bg[WB * n + x] = mix(WALL[4], GLOW, 0.35); bg[(WB + 1) * n + x] = WALL[2]; }
        for (let y = WT + 1; y < WB; y++) for (const s of [4, 14]) {
          const x = Math.round(W0 + s + (WB - y) * 0.55);
          if (x >= W0 && x <= W1 && x !== MUL && y !== TR && bg[y * n + x] !== ROOM[1]) bg[y * n + x] = addL(bg[y * n + x], hx('#2a2018'), 1);
        }
      }

      // Pavement & wall foot
      for (let x = 0; x < n; x++) { bg[(PV - 2) * n + x] = WALL[3]; bg[(PV - 1) * n + x] = WALL[2]; }
      for (let y = PV; y < n; y++) {
        const k = y - PV, r = k < 3 ? 0 : k < 7 ? 1 : 2, rowJt = k === 0 || k === 3 || k === 7;
        for (let x = 0; x < n; x++) {
          const joint = rowJt || ((x + r * 5) % (9 + r * 3) === 0);
          bg[y * n + x] = joint ? PAVE[0] : (k < 1 ? PAVE[1] : PAVE[2]);
        }
      }

      // Warm light spill onto wall & pavement
      const wcx = setK === 'Canal Bridge' ? 11.5 : (W0 + W1 + 1) / 2;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (setK !== 'Canal Bridge' && setK !== 'Subway Arch') {
          const inWin = x >= W0 - 1 && x <= W1 + 2 && y >= WT && y <= WB + 1;
          if (inWin || y < 7) continue;
        }
        let a = 0;
        if (y < PV) {
          const dd = setK === 'Canal Bridge' ? hyp(x - 11.5, y - 10) : hyp(Math.max(0, x - W1 - 2, W0 - 1 - x), Math.max(0, WT - y, y - WB - 1) * 1.4);
          a = setK === 'Canal Bridge' ? (dd < 16 ? (1 - dd / 16) * 0.28 : 0) : (dd < 3 ? 0.16 : dd < 7 ? 0.09 : dd < 13 ? 0.045 : 0);
        } else {
          const k = y - PV, e = Math.abs(x + 0.5 - wcx) - (W1 - W0) / 2 - k * 1.1;
          a = e < 0 ? (k < 3 ? 0.22 : k < 7 ? 0.14 : 0.08) : e < 3 ? 0.05 : 0;
        }
        if (a) bg[y * n + x] = addL(bg[y * n + x], GLOW, a * (isRain ? 0.8 : 1));
      }

      // Snow dusting on sills & ledges
      if (isSnow) {
        if (setK === 'Canal Bridge') for (let x = 0; x < n; x++) bg[29 * n + x] = snowC[(x & 1) ? 2 : 1];
        else if (setK !== 'Subway Arch') for (let x = W0 - 2; x <= W1 + 2; x++) bg[(WB - 1) * n + x] = snowC[2];
        for (let x = 0; x < n; x++) if (K.hash(x, 7, seed) < 0.65) bg[(PV - 1) * n + x] = snowC[1];
      }
      // Wet reflections in rain
      if (isRain) for (let y = PV; y < n; y++) {
        const k = y - PV, src = WB - 1 - Math.round(k * 1.7), a = 0.5 - k * 0.035;
        if (k % 3 === 2 || src < WT) continue;
        for (let x = W0; x <= W1; x++) { const i = y * n + x; bg[i] = mix(bg[i], shade(bg[src * n + x], 0.85), a); }
      }
      // Misty dawn soft haze near top
      if (isMist) for (let y = 0; y < PV; y++) {
        const h = (1 - y / PV) * 0.18;
        for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], SKY[3], h);
      }

      // Crate the busker sits on
      const BX = 33, CR = pal('#2a1810 #4a2e1a #6e4828 #96683a');
      for (let y = 33; y < 45; y++) for (let x = BX - 9; x <= BX + 8; x++) {
        const slat = (y - 33) % 4 === 3, edge = x === BX - 9 || x === BX + 8 || x === BX;
        bg[y * n + x] = y === 33 ? (isSnow && x > BX + 4 ? snowC[2] : CR[3]) : edge ? CR[0] : slat ? CR[0] : x < BX - 4 ? addL(CR[2], GLOW, 0.14) : CR[1];
      }
      for (let x = BX - 9; x <= BX + 9; x++) bg[45 * n + x] = mix(PAVE[0], ink, 0.5);

      // Open shaped instrument case on pavement with brass clasps & plush velvet
      const LIN = CASE_LIN[instK], SHELL = pal('#140e12 #2e2224 #4a3a36 #6e5a50');
      const caseMask = new Uint8Array(n * n), inner = [];
      const isBoxCase = instK === 'Accordion' || instK === 'Saxophone';
      const inCase = isBoxCase
        ? (x, y) => (x >= 3 && x <= 21 && y >= 41 && y <= 48 ? (x === 3 || x === 21 || y === 41 || y === 48 ? 1 : 2) : 0)
        : (x, y) => {
          const a = hyp((x + 0.5 - 8.5) / 5.8, (y + 0.5 - 45) / 3.8);
          const b = hyp((x + 0.5 - 16.5) / 4.2, (y + 0.5 - 45) / 3.0);
          const c = x >= 19 && x <= 25 && y >= 43 && y <= 46;
          if (!(a < 1 || b < 1 || c)) return 0;
          const a2 = hyp((x + 0.5 - 8.5) / 4.7, (y + 0.5 - 45) / 2.8);
          const b2 = hyp((x + 0.5 - 16.5) / 3.1, (y + 0.5 - 45) / 2.0);
          const c2 = x >= 19 && x <= 24 && y >= 44 && y <= 45;
          return a2 < 1 || b2 < 1 || c2 ? 2 : 1;
        };
      for (let y = 34; y < 42; y++) for (let x = 2; x < 27; x++) {
        const sy = 45 + (y - 41) * 1.6, v = inCase(x, Math.round(sy));
        if (v && y < 41) bg[y * n + x] = v === 2 ? (y < 38 ? LIN[0] : mix(LIN[1], ink, 0.3)) : (y === 34 || !inCase(x, Math.round(sy - 1.6))) ? SHELL[3] : SHELL[2];
      }
      for (let y = 40; y < n; y++) for (let x = 2; x < 26; x++) {
        const v = inCase(x, y); if (!v) continue;
        caseMask[y * n + x] = v;
        bg[y * n + x] = v === 1 ? (y < 43 ? SHELL[3] : SHELL[1]) : (y < 43 ? LIN[1] : LIN[2]);
        if (v === 2) inner.push([x, y]);
      }
      // Twin brass clasps on the front rim of the case
      put(B, 9, 48, hx('#e8b440')); put(B, 17, 48, hx('#e8b440'));
      for (let x = 3; x < 25; x++) { const i = Math.min(n - 1, 48) * n + x; if (!caseMask[i]) bg[i] = mix(bg[i], ink, 0.4); }

      // Optional Brass Lantern companion glow pre-baked into bg
      if (compK === 'Brass Lantern') {
        for (let y = 34; y < n; y++) for (let x = 38; x < n; x++) {
          const dd = hyp(x - 45, y - 43);
          if (dd < 9) bg[y * n + x] = addL(bg[y * n + x], hx('#ffb848'), (1 - dd / 9) * 0.38);
        }
      }

      const GOLD = pal('#5a3a10 #a87018 #e8b440 #fff0b0'), SILV = pal('#2a2e44 #6e7488 #b8bece #f4f6fa');
      const coinAt = k => {
        const p = inner[(K.hash(k, 11, seed) * inner.length) | 0] || [12, 45];
        return { x: clamp(p[0], 3, 23), y: clamp(p[1], 42, 47), c: K.hash(k, 12, seed) < 0.6 ? GOLD : SILV };
      };
      const base = Array.from({ length: g.home ? 6 : R.int(3, 8) }, (_, k) => coinAt(100 + k));
      const drawCoin = (cn, x, y, edge) => {
        if (edge) { put(g, x, y, cn.c[2]); put(g, x, y + 1, cn.c[1]); return; }
        put(g, x, y, cn.c[3]); put(g, x + 1, y, cn.c[2]); put(g, x, y + 1, cn.c[2]); put(g, x + 1, y + 1, cn.c[1]);
      };

      const PER = 16, OFF = 11.5;
      const NOTE = mix(ROOM[4], WHITE, 0.35), NOTEF = [NOTE, mix(NOTE, WALL[2], 0.4), mix(NOTE, WALL[2], 0.7)];
      const taps = [], batonTrail = [];
      let tapSeq = 0;
      const L = K.layer(n), PB = K.layer(n);
      const C = instK === 'Banjo' ? [29.5, 29.5] : [28.5, 30];
      const u = [0.86, -0.51], v = [0.51, 0.86];
      const at = (s, w = 0) => [C[0] + u[0] * s + v[0] * w, C[1] + u[1] * s + v[1] * w];
      const WOOD = instK === 'Banjo' ? pal('#2a1408 #5a3014 #8a5424 #b47a3a') : pal('#3a1a08 #7a3a12 #b0601e #e08e3a #ffc070');
      const HEAD = pal('#6a5a48 #b0a088 #e2d6bc #fff6e0');
      const ACC = pal('#3a0a12 #7a1424 #b02a36 #e0545a'), KEYS = pal('#8a8070 #d8ccb0 #fff4dc');
      const BRASS = pal('#4a2a08 #9a6014 #e4aa34 #fff0a4');
      const LEG_C = pal('#16203a #263a5e #3a5a86');
      const CAT_C = pal('#5a2c14 #9e5424 #d8843c #f4c88c');
      const DOG_C = pal('#3a2414 #6e4628 #a47044 #d8a878');

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          const x = (flip ? 1 - tp.x : tp.x) * n, y = tp.y * n;
          taps.push({ x0: clamp(x, 0, n - 1), y0: clamp(y, 0, n - 1), t0: t, end: coinAt(50 + tapSeq) });
          if (taps.length > 24) taps.shift();
        }
        const held = g.input.down && g.input.inside;
        const hxIn = held ? (flip ? 1 - g.input.x : g.input.x) * n : 0, hyIn = held ? g.input.y * n : 0;
        if (held) {
          batonTrail.push({ x: clamp(hxIn, 1, n - 2), y: clamp(hyIn, 1, n - 2), t0: t });
          if (batonTrail.length > 14) batonTrail.shift();
        }
        d.set(bg);

        // Coins in the case
        const ph = (t + OFF) % PER, cyc = Math.floor((t + OFF) / PER), done = clamp(cyc + (ph > 3.9 ? 1 : 0), 0, 8);
        for (const cn of base) drawCoin(cn, cn.x, cn.y);
        for (let k = 0; k < done; k++) { const cn = coinAt(k); drawCoin(cn, cn.x, cn.y); }
        for (const tc of taps) if (t - tc.t0 > 0.65) drawCoin(tc.end, tc.end.x, tc.end.y);
        {
          const k = Math.floor(t * 0.8), cn = base[k % base.length];
          if (cn && frac(t * 0.8) < 0.35) { put(g, cn.x, cn.y - 1, mix(cn.c[3], GLOW, 0.3)); put(g, cn.x - 1, cn.y, mix(cn.c[3], GLOW, 0.3)); put(g, cn.x, cn.y, WHITE); }
        }

        // Tempo responds to baton drag & recent coin flurry
        const recentTip = taps.some(tc => t - tc.t0 < 2.2);
        const tempoMul = held ? (1.2 + (hxIn / n) * 0.9) : recentTip ? 1.45 : 1;
        const beat = t * 1.75 * tempoMul, bph = frac(beat), nod = ((Math.floor(beat) & 1) === 0 && bph < 0.4) ? 1 : 0;

        // Busker legs & shoes
        for (const [lx, tap] of [[BX - 7, 0], [BX + 3, bph < 0.3 ? 1 : 0]]) {
          for (let y = 35; y < 44; y++) for (let x = lx; x < lx + 4; x++) put(L, x, y, x === lx ? mix(LEG_C[2], GLOW, 0.25) : x === lx + 3 ? LEG_C[0] : LEG_C[1]);
          rect(L, lx - 1, 44 - tap, 5, 2, hx('#2a1a14')); put(L, lx - 1, 44 - tap, hx('#6a4a2e')); put(L, lx, 44 - tap, hx('#4a3020'));
        }
        for (const kx of [BX - 7, BX + 2]) { rect(L, kx, 31, 6, 4, LEG_C[1]); rect(L, kx, 31, 6, 1, mix(LEG_C[2], GLOW, 0.15)); put(L, kx + 5, 33, LEG_C[0]); put(L, kx + 5, 34, LEG_C[0]); }

        // Coat & scarf
        for (let y = 18; y < 32; y++) {
          const w = y < 20 ? 5 + (y - 18) * 0.5 : 6;
          for (let x = Math.round(BX - w); x <= Math.round(BX + w - 1); x++) {
            const uu = (x + 0.5 - BX) / w;
            put(L, x, y, uu < -0.8 ? mix(COAT[3], GLOW, 0.35) : uu < -0.35 ? COAT[3] : uu < 0.35 ? COAT[2] : COAT[1]);
          }
        }
        for (let y = 21; y < 32; y++) put(L, BX, y, COAT[0]);
        for (let x = BX - 4; x <= BX + 3; x++) { put(L, x, 17, scarf[x < BX - 1 ? 2 : 1]); put(L, x, 18, scarf[x < BX - 1 ? 1 : 0]); }
        for (let y = 19; y < 25; y++) { put(L, BX + 2, y, scarf[1]); put(L, BX + 3, y, scarf[0]); }
        head(L, BX - 0.5, 12.5 + nod, { rx: 3.7, ry: 4.1, skin, hair, lv, ink, look: held ? clamp((hxIn - BX) / 25, -0.9, 0.6) : -0.3, eyes: recentTip ? 'open' : 'shut', beard, hat: { kind: hatK, c: hatC } });

        // Instrument + animated playing arms
        let src = [43, 18];
        if (instK === 'Accordion') {
          const pump = 0.5 + 0.5 * Math.sin(beat * 1.1), bw = Math.round(6 + pump * 5), wTot = 11 + bw, x0 = Math.round(BX - wTot / 2) - 1, y0 = 19, y1 = 34;
          limb(L, BX - 5, 20, x0 - 1, 26, mix(COAT[3], GLOW, 0.2)); limb(L, BX + 4, 20, x0 + wTot, 26, COAT[1]);
          for (let y = y0; y < y1; y++) for (let x = x0; x < x0 + 6; x++) {
            const kx = x - x0, ky = y - y0, inK = kx >= 2 && kx <= 4 && ky >= 1 && ky < y1 - y0 - 1;
            put(L, x, y, !inK ? (kx === 0 ? mix(ACC[3], GLOW, 0.3) : kx === 5 ? ACC[1] : ACC[2]) : ky % 2 === 0 && kx >= 3 ? hx('#1a1218') : KEYS[kx === 2 ? 2 : 1]);
          }
          for (let y = y0 + 1; y < y1 - 1; y++) for (let x = x0 + 6; x < x0 + 6 + bw; x++) {
            const f = (x - x0) & 1, zig = (y === y0 + 1 || y === y1 - 2);
            put(L, x, y, zig ? (f ? ACC[1] : ACC[3]) : f ? hx('#2a1a2a') : mix(hx('#f0e6d0'), GLOW, x < BX ? 0.18 : 0));
          }
          for (let y = y0; y < y1; y++) for (let x = x0 + 6 + bw; x < x0 + wTot; x++) put(L, x, y, x === x0 + wTot - 1 ? ACC[0] : y === y0 ? ACC[3] : ACC[1]);
          for (let y = y0 + 2; y < y1 - 2; y += 2) for (let q = 0; q < 2; q++) put(L, x0 + 7 + bw + q * 2 + ((y >> 1) & 1), y, KEYS[1]);
          const fing = (beat * 3 | 0) % 4;
          rect(L, x0 + 1, 22 + fing * 2, 2, 2, skin[2]); rect(L, x0 + wTot - 1, 26, 2, 2, skin[1]);
        } else if (instK === 'Saxophone') {
          const sx0 = BX - 3, sy0 = 15 + nod, sway = Math.sin(beat * 1.6) * 0.8;
          // Neck & curved golden body
          limb(L, sx0, sy0, sx0 - 2, sy0 + 3, BRASS[1], 1);
          limb(L, sx0 - 2, sy0 + 3, sx0 - 2 + sway, sy0 + 14, BRASS[2], 2);
          limb(L, sx0 - 2 + sway, sy0 + 14, sx0 - 6 + sway, sy0 + 15, BRASS[2], 2);
          limb(L, sx0 - 6 + sway, sy0 + 15, sx0 - 8 + sway, sy0 + 9, BRASS[3], 2);
          // Flared brass bell catching warm shop light
          K.ell(L, sx0 - 9 + sway, sy0 + 8, 2.6, 2.0, (x, y, nx, ny) => ny < -0.2 ? BRASS[3] : nx < 0 ? BRASS[2] : BRASS[0]);
          // Pearl keys & arms
          put(L, Math.round(sx0 - 2 + sway), sy0 + 6, WHITE); put(L, Math.round(sx0 - 2 + sway), sy0 + 9, WHITE);
          limb(L, BX + 4, 21, sx0, sy0 + 7, COAT[1], 2); rect(L, Math.round(sx0 - 1), sy0 + 6, 2, 2, skin[1]);
          limb(L, BX - 5, 21, sx0 - 3 + sway, sy0 + 11, mix(COAT[3], GLOW, 0.2), 2); rect(L, Math.round(sx0 - 3 + sway), sy0 + 10, 2, 2, skin[2]);
          src = [sx0 - 10, sy0 + 5];
        } else if (instK === 'Cello') {
          // Upright carved cello standing on silver endpin between the knees
          const cx = BX - 2, cy = 32;
          for (let y = 40; y <= 46; y++) put(L, cx, y, SILV[2]);
          K.ell(L, cx, cy + 3, 5.2, 4.6, (x, y, nx, ny) => Math.abs(nx) > 0.78 ? WOOD[0] : nx < -0.25 ? WOOD[4] : nx < 0.35 ? WOOD[3] : WOOD[2]);
          K.ell(L, cx, cy - 3.5, 4.1, 3.6, (x, y, nx, ny) => Math.abs(nx) > 0.78 ? WOOD[0] : nx < -0.25 ? WOOD[4] : nx < 0.35 ? WOOD[3] : WOOD[2]);
          // f-holes & bridge
          put(L, cx - 2, cy + 1, WOOD[0]); put(L, cx + 2, cy + 1, WOOD[0]);
          rect(L, cx - 1, cy + 3, 3, 1, HEAD[2]);
          // Tall neck & scroll above left shoulder
          rect(L, cx - 1, 12, 2, 16, WOOD[1]);
          for (let y = 14; y <= 35; y += 2) put(L, cx, y, HEAD[3]);
          K.ell(L, cx, 11, 1.5, 1.5, WOOD[3]);
          // Fretting hand on fingerboard + sawing bow across strings
          const fx = cx - 1, fy = 16 + ((Math.floor(beat / 2) & 1) ? 2 : 0);
          limb(L, BX + 4, 20, fx + 2, fy + 1, COAT[1], 2); rect(L, fx, fy, 2, 2, skin[1]);
          const bow = Math.sin(beat * Math.PI) * 5;
          limb(L, BX - 5, 20, cx - 6 + bow * 0.6, 28, mix(COAT[3], GLOW, 0.2), 2);
          K.thick(L, cx - 8 + bow, 29, cx + 6 + bow, 27, 1, HEAD[3]);
          rect(L, Math.round(cx - 7 + bow * 0.7), 27, 2, 2, skin[2]);
          src = [cx - 5, 15];
        } else {
          // Guitar or Banjo
          const lowR = instK === 'Banjo' ? 5.3 : 5.2, upR = 3.9;
          for (let y = Math.floor(C[1] - 9); y <= Math.ceil(C[1] + 7); y++) for (let x = Math.floor(C[0] - 7); x <= Math.ceil(C[0] + 9); x++) {
            const dx = x + 0.5 - C[0], dy = y + 0.5 - C[1], s = dx * u[0] + dy * u[1], w = dx * v[0] + dy * v[1];
            let c = 0;
            if (instK === 'Banjo') {
              const r = hyp(dx, dy);
              if (r < lowR) c = r > lowR - 1.1 ? (dx < 0 ? WOOD[3] : WOOD[1]) : HEAD[dx + dy < -3 ? 3 : dx + dy < 2 ? 2 : 1];
            } else {
              const a = hyp(s, w) < lowR, b = hyp(s - 5, w) < upR, waist = s > 1 && s < 5 && Math.abs(w) < 3.4;
              if (a || b || waist) {
                const rim = !(hyp(s, w) < lowR - 1 || hyp(s - 5, w) < upR - 1 || (s > 1 && s < 5 && Math.abs(w) < 2.4));
                c = rim ? (w < 0 ? WOOD[2] : WOOD[0]) : (w < -2 ? WOOD[4] : w < 1.5 ? WOOD[3] : WOOD[2]);
                if (hyp(s - 2.7, w) < 1.5) c = WOOD[0];
              }
            }
            if (c) put(L, x, y, c);
          }
          const nEnd = instK === 'Banjo' ? 21 : 19;
          for (let s = 6; s < nEnd; s += 0.5) {
            const [x, y] = at(s, 0); put(L, Math.round(x), Math.round(y), WOOD[1]);
            const [x2, y2] = at(s, 1); put(L, Math.round(x2), Math.round(y2), WOOD[0]);
          }
          for (let s = nEnd; s < nEnd + 3; s += 0.5) for (let w = -1; w <= 1.5; w += 0.5) {
            const [x, y] = at(s, w); put(L, Math.round(x), Math.round(y), WOOD[s < nEnd + 1 ? 1 : 2]);
          }
          { const [x, y] = at(nEnd + 1.5, -1.5); put(L, Math.round(x), Math.round(y), hx('#e8e0c8')); }
          { const [x, y] = at(-2.2, 0); rect(L, Math.round(x) - 1, Math.round(y), 3, 1, WOOD[0]); }
          for (let s = -1.5; s < 6; s += 0.7) {
            const [x, y] = at(s, 0.2);
            if (!(instK !== 'Banjo' && hyp(s - 2.7, 0.2) < 1.5)) put(L, Math.round(x), Math.round(y), mix(WOOD[4] || HEAD[3], WHITE, 0.4));
          }
          const chord = (Math.floor(beat / 4) & 1) ? 12 : 14.5, [fx, fy] = at(chord, -0.3);
          limb(L, BX + 5, 20, BX + 9, 26, COAT[1]); limb(L, BX + 9, 26, fx + 0.5, fy + 1, COAT[1]);
          rect(L, Math.round(fx), Math.round(fy) - 1, 2, 3, skin[1]);
          const sw = Math.sin(beat * Math.PI) * 1.8, [sx, sy] = at(0.6, sw - 0.4);
          limb(L, BX - 5, 20, 22.5, 25, mix(COAT[3], GLOW, 0.2)); limb(L, 22.5, 25, sx, sy, COAT[3]);
          rect(L, Math.round(sx), Math.round(sy), 2, 2, skin[2]); put(L, Math.round(sx) + 1, Math.round(sy) + 1, skin[1]);
        }

        // Companion (cat, dog, brass lantern, or pigeon on case lid)
        if (compK === 'Listening Cat') {
          const cx = 44, cy = 43, tailS = Math.round(Math.sin(beat * 2) * 1.5);
          K.ell(L, cx, cy, 2.4, 2.8, (x, y, nx, ny) => nx < -0.2 ? CAT_C[2] : CAT_C[1]);
          K.ell(L, cx - 0.5, cy - 3.3, 1.9, 1.8, (x, y, nx, ny) => nx < 0 ? CAT_C[3] : CAT_C[2]);
          put(L, cx - 2, cy - 5, CAT_C[2]); put(L, cx + 1, cy - 5, CAT_C[1]);
          put(L, cx - 1, cy - 3, hx('#ffe480'));
          K.thick(L, cx + 2, cy + 2, cx + 4, cy - 1 + tailS, 1, CAT_C[2]);
        } else if (compK === 'Stray Dog') {
          const dx = 44, dy = 44, wag = recentTip ? Math.round(Math.sin(t * 18) * 1.4) : Math.round(Math.sin(t * 3) * 0.7);
          K.ell(L, dx, dy, 3.6, 2.2, (x, y, nx, ny) => ny < 0 ? DOG_C[2] : DOG_C[1]);
          K.ell(L, dx - 3, dy - 1.5, 2, 1.8, (x, y, nx, ny) => nx < 0 ? DOG_C[3] : DOG_C[2]);
          put(L, dx - 2, dy - 3, DOG_C[0]); put(L, dx - 4, dy - 1, ink);
          put(L, dx + 3, dy - 1 + wag, DOG_C[2]); put(L, dx + 4, dy - 2 + wag, DOG_C[3]);
        } else if (compK === 'Brass Lantern') {
          const lx = 44, ly = 42, flick = Math.sin(t * 9) > 0 ? 1 : 0;
          rect(L, lx - 1, ly - 2, 4, 1, BRASS[1]); rect(L, lx - 1, ly + 3, 4, 2, BRASS[1]);
          rect(L, lx - 1, ly - 1, 4, 4, flick ? hx('#ffe490') : hx('#ffd068'));
          put(L, lx, ly, WHITE); put(L, lx + 1, ly + 1, WHITE);
          put(L, lx - 1, ly - 1, BRASS[2]); put(L, lx + 2, ly - 1, BRASS[0]);
        } else if (compK === 'Street Pigeon') {
          const px = 19, py = 34 - (recentTip ? Math.round(Math.abs(Math.sin(t * 14)) * 3) : 0);
          const bob = (Math.floor(beat * 2) & 1);
          K.ell(L, px, py, 2.2, 1.6, hx('#7a88a0'));
          K.ell(L, px + 1.5, py - 1.8 + bob, 1.2, 1.2, hx('#9aa8be'));
          put(L, px + 2, py - 2 + bob, hx('#4a9a7a')); put(L, px + 3, py - 2 + bob, hx('#e0a890'));
        }
        commitRows(g, L, ink, 6, 48);

        // Passer-by: walks IN from left, stops at x=6 to drop a coin, then walks ON past!
        if (ph < 9.5) {
          let px, moving, dir = 1, reach = 0;
          if (ph < 2.4) { px = -7 + 13 * ease(ph / 2.4); moving = true; }
          else if (ph < 5.6) { px = 6; moving = false; reach = ease((ph - 2.5) / 0.6) * (1 - ease((ph - 4.9) / 0.6)); }
          else { px = 6 + 52 * ease((ph - 5.6) / 3.9); moving = true; }
          if (px > -8 && px < n + 6) {
            const step = moving ? (Math.floor(t * 5.5) & 1) : 0, RIM = mix(GLOW, WHITE, 0.2), cx = Math.round(px);
            for (const [lx, off] of [[cx - 3, step ? -1 : 1], [cx + 1, step ? 1 : -1]]) {
              for (let y = 29; y < 39; y++) for (let x = lx; x < lx + 2; x++) put(PB, x, y, pCoat[0]);
              rect(PB, lx + (moving ? off : 0), 39, 3, 1, ink);
            }
            for (let y = 13; y < 31; y++) {
              const w = 3.5 + (y - 13) * 0.08;
              for (let x = Math.round(cx - w); x <= Math.round(cx + w - 1); x++) {
                put(PB, x, y, (x === Math.round(cx - w) || x === Math.round(cx + w - 1)) ? mix(pCoat[2], RIM, 0.35) : pCoat[1]);
              }
            }
            // Scarf accent on passer-by
            rect(PB, cx - 2, 13, 5, 2, pScarf[1]); put(PB, cx + 1, 15, pScarf[2]);
            const hxp = cx + 3 + reach * 4, hyp2 = 22 + reach * 6;
            limb(PB, cx + 2, 14, hxp, hyp2, pCoat[2]);
            rect(PB, Math.round(hxp), Math.round(hyp2), 2, 2, pSkin[1]);
            head(PB, cx - 0.5, 9.5, { rx: 2.9, ry: 3.3, skin: pSkin, hair: pHair, lv: [0.6, -0.4, 0.6], ink, look: 0.8, eyes: 'open', hat: pHat ? { kind: 'Bowler', c: pal('#0e0c10 #1c1820 #2e2834') } : null });
            commitRows(g, PB, ink, 4, 41);
            if (ph > 3.2 && ph < 3.9) {
              const cn = coinAt(cyc), a = (ph - 3.2) / 0.7;
              drawCoin(cn, Math.round(hxp + (cn.x - hxp) * a), Math.round(hyp2 + 2 + (cn.y - hyp2 - 2) * a * a), (t * 8 | 0) & 1);
            }
            if (ph > 3.9 && ph < 4.35) { const cn = coinAt(cyc); put(g, cn.x, cn.y - 1, WHITE); put(g, cn.x - 1, cn.y, mix(WHITE, GLOW, 0.4)); put(g, cn.x + 2, cn.y, mix(WHITE, GLOW, 0.4)); }
          }
        }

        // Tapped coins arcing into the case
        for (const tc of taps) {
          const a = (t - tc.t0) / 0.65; if (a < 0 || a > 1.45) continue;
          if (a <= 1) {
            const x = tc.x0 + (tc.end.x - tc.x0) * a, y = tc.y0 + (tc.end.y - tc.y0) * a - Math.sin(a * Math.PI) * 7;
            drawCoin(tc.end, Math.round(x), Math.round(y), (t * 8 | 0) & 1);
          } else {
            const x = tc.end.x, y = tc.end.y;
            put(g, x, y - 1, WHITE); put(g, x - 1, y, mix(WHITE, GLOW, 0.4)); put(g, x + 2, y, mix(WHITE, GLOW, 0.4)); put(g, x, y + 2, mix(WHITE, GLOW, 0.4));
          }
        }

        // Rising musical notes — bent magnetically toward the conductor baton when held!
        const flurryAt = tb => taps.some(tc => tb - tc.t0 > 0.65 && tb - tc.t0 < 2.4) || (((tb + OFF) % PER) > 3.9 && ((tb + OFF) % PER) < 5.6);
        const stepN = held ? 0.65 : 1.2;
        const kNow = Math.floor(t / stepN);
        for (let k = kNow - 5; k <= kNow; k++) {
          if (k < 0) continue;
          const age = t - k * stepN, life = 4.0; if (age < 0 || age > life) continue;
          const nt = NOTES[(K.hash(k, 1, seed) * NOTES.length) | 0], dx = (k & 1) ? 2.5 : -2.5;
          let nx = src[0] + dx + Math.sin(age * 2.2 + k) * 0.9 - nt[0] / 2, ny = src[1] - age * 4.5;
          if (held) {
            const pull = clamp(age * 0.42, 0, 0.78);
            nx += (hxIn - nx) * pull; ny += (hyIn - ny) * pull;
          }
          const fc = held ? mix(NOTE, hx('#ffe880'), 0.4) : NOTEF[age < life - 1.4 ? 0 : age < life - 0.6 ? 1 : 2];
          drawNote(g, nt, Math.round(nx), Math.round(ny), fc, held, ink);
        }
        const kq = Math.floor(t / 0.45);
        for (let k = kq - 5; k <= kq; k++) {
          const born = k * 0.45, age = t - born; if (k < 0 || age < 0 || age > 2.2 || !flurryAt(born)) continue;
          const nt = NOTES[(K.hash(k, 5, seed) * NOTES.length) | 0];
          const x = Math.round(8 + ((k * 5) % 3) * 5 + age * 1.5 - nt[0] / 2), y = Math.round(39 - age * 7 + age * age * 0.8);
          drawNote(g, nt, x, y, NOTEF[age < 1.5 ? 0 : 1], true, ink);
        }

        // Baton spark trail when holding/dragging
        for (const bt of batonTrail) {
          const age = t - bt.t0; if (age > 0.55) continue;
          const bx = Math.round(bt.x), by = Math.round(bt.y);
          put(g, bx, by, age < 0.2 ? WHITE : mix(GLOW, WHITE, 0.4));
          if (age < 0.18) { put(g, bx - 1, by, GLOW); put(g, bx + 1, by, GLOW); put(g, bx, by - 1, GLOW); put(g, bx, by + 1, GLOW); }
        }

        // Weather particles: Rain, Snow, or Fireflies
        if (isRain) {
          for (let k = 0; k < 28; k++) {
            const sp = 26 + K.hash(k, 4, seed) * 10, y = ((K.hash(k, 5, seed) * (n + 8) + t * sp) % (n + 8)) - 4;
            const x = Math.round(((K.hash(k, 6, seed) * n + y * 0.25) % n + n) % n);
            for (let q = 0; q < 2; q++) {
              const yy = Math.round(y) + q; if (yy < 0 || yy >= n) continue;
              const i = yy * n + x;
              d[i] = mix(d[i], X.lum(d[i]) > 0.35 ? mix(GLOW, WHITE, 0.5) : AMB, q ? 0.5 : 0.3);
            }
          }
        } else if (isSnow) {
          for (let k = 0; k < 24; k++) {
            const sp = 6 + K.hash(k, 4, seed) * 5, y = Math.round((K.hash(k, 5, seed) * n + t * sp) % n);
            const x = Math.round(((K.hash(k, 6, seed) * n + Math.sin(t * 1.4 + k) * 2.5) % n + n) % n);
            put(g, x, y, x < 24 ? mix(snowC[2], GLOW, 0.25) : snowC[1]);
          }
        } else if (isFirefly) {
          for (let k = 0; k < 10; k++) {
            const fx = Math.round(4 + K.hash(k, 4, seed) * (n - 8) + Math.sin(t * 1.1 + k * 2) * 3);
            const fy = Math.round(6 + K.hash(k, 5, seed) * 32 + Math.cos(t * 1.5 + k) * 2);
            const blink = 0.5 + 0.5 * Math.sin(t * 3.2 + k * 1.7);
            if (blink > 0.45 && fx >= 0 && fx < n && fy >= 0 && fy < n) {
              put(g, fx, fy, hx('#fff4a8'));
              if (fx + 1 < n) d[fy * n + fx + 1] = addL(d[fy * n + fx + 1], GLOW, 0.35);
            }
          }
        }

        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Golden Notes: gleaming 24K golden double-notes & warm star sparkles floating up from the music!
          const gHi = hx('#fff6b4'), gMid = hx('#ffd03c'), gDk = hx('#c88214');
          for (let k = 0; k < 3; k++) {
            const p = frac(t * 0.42 + k * 0.33);
            const nx1 = clamp(Math.round(src[0] - 4 + k * 5 + Math.sin(t * 2.5 + k * 2) * 2), 3, n - 5);
            const ny1 = clamp(Math.round(src[1] - 2 - p * 18), 3, n - 5);
            put(g, nx1, ny1, gMid); put(g, nx1 + 1, ny1, gHi);
            put(g, nx1 + 1, ny1 - 1, gMid); put(g, nx1 + 1, ny1 - 2, gHi);
            put(g, nx1 + 2, ny1 - 2, gMid); put(g, nx1 + 3, ny1 - 2, gDk);
            if (((Math.floor(t * 5) + k) % 3) === 0) {
              put(g, nx1 - 1, ny1 - 2, WHITE);
              put(g, nx1 - 2, ny1 - 2, gHi); put(g, nx1, ny1 - 2, gHi);
            }
          }
          // gleaming gold sovereign coin glinting in the open case
          put(g, 14, 43, gMid); put(g, 15, 43, WHITE); put(g, 14, 44, gDk); put(g, 15, 44, gMid);
        } else if (rf.tier === 2) {
          // Secret · Dancing Pigeon: plump city pigeon in a tiny crimson bow-tie bobbing & tapping its feet beside the case!
          const px1 = 4, py1 = 44;
          const bob = (Math.floor(t * 6) & 1), stepP = (Math.floor(t * 6) % 2);
          const pB = hx('#7a8496'), pL = hx('#b8c2d2'), pD = hx('#3e4454'), pN = hx('#56a89c'), tie = hx('#e83844');
          // tapping orange feet
          put(g, px1, py1 + 1 - stepP, hx('#e87c44')); put(g, px1 + 2, py1 + 1 - (1 - stepP), hx('#e87c44'));
          // plump body + folded wing + dark tail
          rect(g, px1 - 1, py1 - 2, 5, 3, pB);
          rect(g, px1, py1 - 1, 3, 1, pL);
          put(g, px1 - 2, py1 - 1, pD); put(g, px1 - 2, py1, pD);
          // iridescent neck + bobbing head + eye + beak
          rect(g, px1 + 2, py1 - 4 + bob, 2, 2, pN);
          rect(g, px1 + 2, py1 - 5 + bob, 3, 2, pL);
          put(g, px1 + 3, py1 - 5 + bob, ink);
          put(g, px1 + 5, py1 - 4 + bob, hx('#f0b070'));
          // tiny crimson bow-tie!
          put(g, px1 + 2, py1 - 2 + bob, tie); put(g, px1 + 3, py1 - 2 + bob, WHITE); put(g, px1 + 4, py1 - 2 + bob, tie);
        }

        if (flip) flipX(g);
        // Fascia / station word the right way round
        if (setK !== 'Canal Bridge') {
          const tw = tw3(word);
          const sx0 = Math.round((W0 + W1 + 1) / 2 - tw / 2), sx = flip ? n - sx0 - tw : sx0;
          const sy = setK === 'Subway Arch' ? 21 : 1;
          text3((x, y) => put(g, x, y, mix(ROOM[4], hx('#ffe8b0'), 0.4)), word, sx, sy);
        }
      };
    },
  });

  // =========================================================================
  // 2. NEWSSTAND
  // =========================================================================
  const NS_TIMES = {
    'Morning Sun':    { sky: '#8ab4dc #a4c8e2 #c4dce6 #e8eade', far: '#5a7090 #6c84a4 #829ab8', sun: '#ffe2a0', amb: '#3a5a92', pave: '#3e4656 #565e6e #707888 #a49a84', lit: 0.36, lamp: false },
    'Dawn Peach':     { sky: '#e6a08a #f0be9a #f6dab8 #ece4cc', far: '#6a5e82 #7e7298 #968ab0', sun: '#ffb474', amb: '#4a467e', pave: '#483e54 #60546c #7a6c84 #a48c8a', lit: 0.32, lamp: false },
    'Rainy Overcast': { sky: '#707b8e #848fa2 #9aa4b4 #aeb6c4', far: '#4a5364 #5a6476 #6c7688', sun: '#d8e0ec', amb: '#3c485e', pave: '#2c3240 #3c4454 #4c5668 #626d80', lit: 0.1,  lamp: true },
    'Evening Glow':   { sky: '#10142c #1c2246 #2e3262 #4c4276', far: '#1c203a #262c4c #363e64', sun: '#ffb050', amb: '#1e244c', pave: '#181a2c #242840 #343854 #4e4a66', lit: 0.12, lamp: true },
    'Golden Autumn':  { sky: '#d49068 #e6ac78 #f2c890 #f6dfb2', far: '#6c5258 #826466 #9a7c78', sun: '#ffca68', amb: '#543c54', pave: '#4c3e44 #685458 #846c6a #b49474', lit: 0.42, lamp: false },
  };
  const NS_PAINTS = {
    'Forest Green': '#0a1a1c #14322c #22503c #3a6e4e #5a9464',
    'Cobalt Blue':  '#0c1428 #18284a #263e6e #385890 #5a7cb2',
    'Bordeaux':     '#1c0a0e #381418 #5c2026 #823034 #a84a48',
    'Warm Cream':   '#2a2418 #54483a #847660 #b0a282 #d6caa6',
    'Saffron':      '#362008 #684010 #a4681c #d6942e #f4c058',
  };
  const PIG_UP   = K.spr(['......HH.', '.....HEHk', '.....NN..', '..BBBBNN.', 'TTWDWDBB.', '.TTBBBBB.', '....F.F..']);
  const PIG_PECK = K.spr(['.........', '.........', '..BBBB...', '.BWDWDBN.', 'TTBBBBBNH', '.TTBBBBHE', '....F.F.k']);
  const PIG_FLAP = K.spr(['.WW...HH.', '..WWWHEHk', '...WWNN..', '..BBBBNN.', 'TTBBBBBB.', '.TTBBBBB.', '.........']);
  const MAGS = ['#c83a3a', '#e8b030', '#3a8ac8', '#d86aa0', '#4aa86a', '#8a5ac8', '#e87a3a', '#2a2a3a'];

  // --- Legendary 1: Newsstand · Midnight Cyberpunk ---
  function makeNewsstandCyber(leg, g) {
    const { n, d } = g, LR = leg.R;
    const holoK = T(g, 'Holo', wpick(LR, [['Cyan & Amber', 4], ['Magenta & Gold', 3], ['Coral & Ice', 3]]));
    const roofK = T(g, 'Canopy', wpick(LR, [['Holo Billboard', 4], ['Antenna Array', 3], ['Neon Arch', 3]]));
    const visK  = T(g, 'Visitors', wpick(LR, [['Hover Drones', 4], ['Holo Pigeons', 3], ['Neon Strays', 3]]));
    const seed = LR.int(1, 9999);
    const HOLOS = {
      'Cyan & Amber':   { a: pal('#082a38 #126282 #24b4e6 #a4f0ff'), b: pal('#442008 #9a4a12 #f49624 #ffe494') },
      'Magenta & Gold': { a: pal('#3a0a2c #8c1a66 #e83ca8 #ffa0e2'), b: pal('#422c08 #9a6810 #f4b828 #fff0a0') },
      'Coral & Ice':    { a: pal('#421218 #9c2838 #ff5668 #ffb4bc'), b: pal('#0e2844 #245a9a #56a8f4 #cceaff') },
    };
    const HP = HOLOS[holoK], HA = HP.a, HB = HP.b;
    const DARK = pal('#060812 #0e1222 #181f36 #263050'), ink = hx('#05060e');
    const KX0 = 5, KX1 = 44, GROUND = 41, HX0 = 15, HX1 = 34, HY0 = 16, CTR = 29;

    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // Midnight skyline & wet street
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < n; x++) {
      bg[y * n + x] = y < 10 ? DARK[0] : DARK[1];
      if (y > 6 && (x % 7 === 2 || x % 7 === 4) && y % 4 === 1 && K.hash(x, y, seed) < 0.25) bg[y * n + x] = HA[1];
    }
    for (let y = GROUND; y < n; y++) for (let x = 0; x < n; x++) {
      bg[y * n + x] = (y === GROUND || (y - GROUND) % 3 === 0) ? DARK[0] : DARK[1];
    }
    // Armored neo-kiosk shell
    rect(B, KX0, 10, KX1 - KX0 + 1, GROUND - 10, DARK[2]);
    for (let y = 10; y < GROUND; y++) { bg[y * n + KX0] = HA[2]; bg[y * n + KX1] = HB[2]; }
    for (let x = KX0; x <= KX1; x++) { bg[10 * n + x] = HA[3]; bg[15 * n + x] = HB[2]; bg[(GROUND - 1) * n + x] = DARK[0]; }
    // Canopy architecture
    if (roofK === 'Holo Billboard') {
      rect(B, 7, 2, 36, 8, DARK[0]);
      for (let x = 7; x < 43; x++) { bg[2 * n + x] = HA[3]; bg[9 * n + x] = HA[2]; }
      for (let y = 2; y < 10; y++) { bg[y * n + 7] = HA[2]; bg[y * n + 42] = HA[2]; }
    } else if (roofK === 'Antenna Array') {
      rect(B, 8, 6, 34, 4, DARK[1]);
      for (const ax of [12, 20, 29, 37]) {
        for (let y = 1; y < 7; y++) put(B, ax, y, DARK[3]);
        put(B, ax, 1, ax & 1 ? HB[3] : HA[3]);
      }
      for (let x = 12; x <= 37; x++) put(B, x, 4, HA[1]);
    } else {
      for (let y = 2; y < 10; y++) for (let x = 7; x <= 42; x++) {
        const dA = hyp((x - 24.5) / 18, (y - 10) / 8);
        if (dA <= 1) bg[y * n + x] = dA > 0.84 ? HB[3] : dA > 0.68 ? HA[2] : DARK[0];
      }
    }
    // Dark recessed cyber hatch & neon counter
    rect(B, HX0, HY0, HX1 - HX0 + 1, CTR - HY0, DARK[0]);
    for (let x = HX0 - 1; x <= HX1 + 1; x++) { bg[CTR * n + x] = HA[3]; bg[(CTR + 1) * n + x] = HA[1]; }
    // Glowing lower holo-rack
    rect(B, HX0, CTR + 3, HX1 - HX0 + 1, GROUND - CTR - 4, DARK[0]);
    // Wet neon reflections on pavement
    for (let y = GROUND + 1; y < n; y++) for (let x = KX0; x <= KX1; x++) {
      if ((y + x) % 3 === 0) bg[y * n + x] = addL(bg[y * n + x], x < 25 ? HA[1] : HB[1], 0.36 - (y - GROUND) * 0.03);
    }

    const glitches = [];
    const rain = Array.from({ length: 24 }, (_, k) => ({ x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * n, sp: 28 + K.hash(k, 3, seed) * 12 }));
    const drones = Array.from({ length: 3 }, (_, k) => ({ x: 11 + k * 14, y: 45 - (k & 1) * 2, ph: k * 2.1 }));

    return (t) => {
      for (const tp of g.input.taps()) {
        glitches.push({ x: clamp(tp.x * n, 2, n - 3), y: clamp(tp.y * n, 2, n - 3), t0: t });
        if (glitches.length > 6) glitches.shift();
      }
      d.set(bg);

      // Animated scrolling ticker / canopy lights
      if (roofK === 'Holo Billboard') {
        const off = Math.floor(t * 10);
        for (let x = 9; x < 41; x++) {
          const on = ((x + off) % 7 < 4) && ((x + off) % 2 === 0);
          if (on) { put(g, x, 5, HB[3]); put(g, x, 6, HB[2]); }
          if ((x - off + 99) % 5 === 0) put(g, x, 4, HA[2]);
        }
      } else {
        const pulse = (Math.floor(t * 6) & 1);
        for (let x = 10; x <= 40; x += 4) put(g, x, 8, ((x >> 2) & 1) === pulse ? HA[3] : HB[3]);
      }

      // Cyber vendor with glowing visor inside hatch
      const VX = 25, bob = Math.round(Math.sin(t * 2.2) * 0.5);
      rect(g, VX - 5, 24, 11, 5, DARK[2]);
      for (let y = 24; y < 29; y++) { put(g, VX - 5, y, HA[2]); put(g, VX + 5, y, HB[2]); }
      K.ell(g, VX, 20 + bob, 3.2, 3.4, DARK[3]);
      rect(g, VX - 3, 19 + bob, 7, 2, HA[3]);
      put(g, VX - 1 + ((Math.floor(t * 4)) % 4), 19 + bob, WHITE);
      // Glowing synth-cup on counter
      rect(g, 17, 26, 3, 3, HB[2]); put(g, 18, 25, HB[3]);
      const sy = 24 - Math.floor(frac(t * 0.8) * 5);
      put(g, 18 + Math.round(Math.sin(t * 5)), sy, HB[3]);

      // Floating translucent Holo-Screens on both side panels
      const glAmt = glitches.some(gl => t - gl.t0 < 0.6) ? 1 : 0;
      for (const side of [0, 1]) for (let r = 0; r < 3; r++) {
        const mx = side ? HX1 + 3 : KX0 + 2, my = 17 + r * 7;
        const jit = glAmt ? (((Math.floor(t * 30) + r + side) % 3) - 1) : 0;
        const R2 = ((r + side) & 1) ? HB : HA;
        rect(g, mx + jit, my, 6, 5, R2[1]);
        for (let q = 0; q < 6; q++) put(g, mx + jit + q, my, R2[3]);
        for (let q = 1; q < 5; q++) if ((q + r + Math.floor(t * 3)) & 1) put(g, mx + jit + q, my + 2, R2[2]);
        for (let q = 1; q < 4; q++) put(g, mx + jit + q, my + 3, WHITE);
      }
      // Lower holo news-pads
      for (let q = 0; q < 3; q++) {
        const px = HX0 + 1 + q * 6, py = CTR + 4;
        const R2 = (q & 1) ? HA : HB;
        rect(g, px, py, 5, 5, R2[1]); rect(g, px, py, 5, 1, R2[3]);
        put(g, px + 1, py + 2, WHITE); put(g, px + 3, py + 3, R2[2]);
      }

      // Hover drones / holo pigeons / neon strays
      const scat = glitches.length ? Math.max(0, 1 - (t - glitches[glitches.length - 1].t0) / 1.2) : 0;
      for (let i = 0; i < drones.length; i++) {
        const dr = drones[i], bx = Math.round(dr.x + Math.sin(t * 1.4 + dr.ph) * 4);
        const by = Math.round(dr.y - scat * 8 + Math.sin(t * 4 + dr.ph) * 1.2);
        if (visK === 'Hover Drones') {
          rect(g, bx - 2, by - 1, 5, 2, DARK[3]);
          put(g, bx, by, HA[3]); put(g, bx - 2, by - 2, HB[3]); put(g, bx + 2, by - 2, HB[3]);
          put(g, bx, by + 2, HA[1]);
        } else if (visK === 'Holo Pigeons') {
          const s2 = scat > 0.2 ? PIG_FLAP : PIG_UP;
          K.blit(g, s2, bx - 4, by - 5, { H: HA[3], E: WHITE, k: HB[3], N: HB[2], B: HA[2], W: HA[3], D: HA[1], T: HA[1], F: HA[2] }, i & 1);
        } else {
          // Neon cyber-cat silhouette
          K.ell(g, bx, by, 2.5, 1.8, DARK[2]);
          put(g, bx - 2, by - 2, HA[3]); put(g, bx, by - 2, HA[3]); put(g, bx - 1, by - 1, HB[3]);
          put(g, bx + 3, by - 1 + Math.round(Math.sin(t * 5 + i)), HB[2]);
        }
      }

      // Neon rain
      for (const r of rain) {
        const y = Math.round((r.y + t * r.sp) % n), x = Math.round(((r.x + y * 0.2) % n + n) % n);
        if (y >= 0 && y < n) d[y * n + x] = addL(d[y * n + x], x < 25 ? HA[2] : HB[2], 0.45);
      }

      // Tap holo burst + drag laser scan beam
      for (const gl of glitches) {
        const age = t - gl.t0; if (age > 0.9) continue;
        const rad = 1 + age * 14;
        for (let a = 0; a < 16; a++) {
          const th = a * TAU / 16, px = Math.round(gl.x + Math.cos(th) * rad), py = Math.round(gl.y + Math.sin(th) * rad);
          if (px >= 0 && px < n && py >= 0 && py < n) put(g, px, py, a & 1 ? HA[3] : HB[3]);
        }
      }
      if (g.input.down && g.input.inside) {
        const ix = Math.round(g.input.x * n), iy = Math.round(g.input.y * n);
        for (let y = 0; y < n; y++) if (ix >= 0 && ix < n) d[y * n + ix] = addL(d[y * n + ix], HA[2], 0.4);
        for (let x = 0; x < n; x++) if (iy >= 0 && iy < n) d[iy * n + x] = addL(d[iy * n + x], HB[2], 0.35);
        put(g, ix, iy, WHITE);
      }
      // Fascia CYBER NEWS
      text3((x, y) => put(g, x, y, HA[3]), 'FEED', 17, 11);
    };
  }

  // --- Legendary 2: Newsstand · Singularity Press (Astral/Space · Black Hole Event Horizon) ---
  function makeNewsstandSingularity(leg, g) {
    const { n, d } = g, LR = leg.R;
    const accK = T(g, 'Accretion', wpick(LR, [['Solar Amber', 4], ['Quasar Rose', 3], ['Blue Giant', 3]]));
    const horK = T(g, 'Horizon', wpick(LR, [['Tilted Ring', 4], ['Relativistic Jet', 3], ['Binary Eclipse', 3]]));
    const orbK = T(g, 'Orbit', wpick(LR, [['Drifting Pages', 4], ['Comet Swarm', 3], ['Gravity Rings', 3]]));
    const seed = LR.int(1, 9999);
    const ACCS = {
      'Solar Amber': { disc: pal('#4a1406 #b84010 #ff9424 #ffe278 #fff9dc'), sky: pal('#050612 #0b0c22 #151436'), hull: pal('#0a0c18 #181c30 #2e3450 #545c82') },
      'Quasar Rose': { disc: pal('#480a1c #b82646 #ff6454 #ffd084 #fff6dc'), sky: pal('#070514 #120b26 #22143e'), hull: pal('#0d0a18 #1e1630 #362850 #624a80') },
      'Blue Giant':  { disc: pal('#0c2a58 #2670d4 #72d2ff #ffe698 #ffffff'), sky: pal('#040714 #091026 #121e40'), hull: pal('#090d1a #162038 #2a3c5e #506e9a') },
    };
    const AP = ACCS[accK], DC = AP.disc, SKY = AP.sky, HU = AP.hull;
    const VOID = hx('#05050d'), ink = hx('#060610');
    const BHX = 25, BHY = 14, BHR = 8.2, GROUND = 42;

    // Precompute deep cosmos + gravitationally warped Black Hole Event Horizon + orbital obsidian kiosk!
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dd = hyp(x - BHX, y - BHY);
      let c = dd < 19 ? SKY[2] : dd < 31 ? SKY[1] : SKY[0];
      // Deep field stars (warped slightly denser near Einstein ring)
      if (dd > BHR + 1.5 && K.hash(x, y, seed) < 0.022) c = (x + y) & 1 ? DC[3] : hx('#c8dcff');
      bg[y * n + x] = c;
    }

    // Relativistic polar plasma jets (if horizon variant)
    if (horK === 'Relativistic Jet') {
      for (let y = 0; y < n; y++) {
        const dy = Math.abs(y - BHY);
        if (dy < BHR - 1) continue;
        const hw = 1.2 + dy * 0.14;
        for (let x = Math.round(BHX - hw); x <= Math.round(BHX + hw); x++) {
          if (x < 0 || x >= n) continue;
          const u2 = Math.abs(x - BHX) / hw;
          bg[y * n + x] = addL(bg[y * n + x], u2 < 0.35 ? DC[4] : DC[2], (1 - u2) * 0.65);
        }
      }
    }

    // Warped Gravitational Lensing Halo (upper & lower bent accretion arches wrapping over the event horizon!)
    const tiltA = horK === 'Tilted Ring' ? -0.22 : horK === 'Binary Eclipse' ? 0.16 : 0;
    const cT = Math.cos(tiltA), sT = Math.sin(tiltA);
    for (let y = 0; y < 38; y++) for (let x = 0; x < n; x++) {
      const dx = x - BHX, dy = y - BHY;
      const rx = dx * cT - dy * sT, ry = dx * sT + dy * cT;
      const rr = hyp(rx, ry);
      // Lensed upper & lower warped crown arcs around the black hole sphere
      const archR = Math.abs(rr - (BHR + 2.4));
      if (archR < 3.4) {
        const str = (1 - archR / 3.4) * (ry < 0 ? 1.0 : 0.72);
        const col = archR < 0.9 ? DC[4] : archR < 1.9 ? DC[3] : DC[2];
        bg[y * n + x] = addL(bg[y * n + x], col, str * 0.85);
      }
      // Broad sweeping horizontal accretion disc extending behind the kiosk!
      const discY = Math.abs(ry) / (1 + Math.max(0, 14 - Math.abs(rx)) * 0.04);
      const inDisc = Math.abs(rx) < 25 && discY < 4.2 && (rr > BHR - 0.6 || ry > -0.5);
      if (inDisc) {
        const core = 1 - discY / 4.2;
        const doppler = clamp(0.85 - rx * 0.015, 0.55, 1.15); // relativistic beaming on left side!
        const band = core * doppler;
        const col = band > 0.78 ? DC[4] : band > 0.52 ? DC[3] : band > 0.28 ? DC[2] : DC[1];
        bg[y * n + x] = mix(bg[y * n + x], col, clamp(core * 1.1, 0, 0.96));
      }
      // Pitch-dark Event Horizon shadow sphere with razor white-hot photon ring!
      if (rr < BHR - 0.5) {
        // Keep front-crossing accretion belt bright across the equator!
        if (!(Math.abs(ry) < 1.6 && ry > -0.4)) bg[y * n + x] = VOID;
      } else if (Math.abs(rr - BHR) < 0.85) {
        bg[y * n + x] = DC[4];
      }
    }

    // Companion star siphoning tidal stream for Binary Eclipse
    if (horK === 'Binary Eclipse') {
      K.ell(B, 7, 6, 3.2, 3.2, (x, y, nx, ny) => hyp(nx, ny) < 0.5 ? WHITE : DC[3]);
      for (let q = 0; q < 18; q++) {
        const a = q / 17, sx = Math.round(9 + a * 12), sy = Math.round(7 + Math.sin(a * 2.2) * 3.5 + a * 4);
        put(B, sx, sy, a > 0.6 ? DC[4] : DC[3]); put(B, sx, sy + 1, DC[2]);
      }
    }

    // Floating obsidian orbital deck at bottom (y=42..49) catching blazing accretion spill
    for (let y = GROUND; y < n; y++) for (let x = 0; x < n; x++) {
      const k = y - GROUND, jt = k === 0 || k === 4 || (x + k * 2) % 9 === 0;
      let c = k === 0 ? DC[3] : jt ? HU[0] : HU[1];
      if (k > 0 && Math.abs(x - 25) < 18) c = addL(c, DC[2], (1 - Math.abs(x - 25) / 18) * 0.24);
      bg[y * n + x] = c;
    }

    // Sleek Obsidian-and-Gold Space-Time Newsstand Silhouette (framed cleanly below the giant Black Hole!)
    const KX0 = 8, KX1 = 41, HX0 = 17, HX1 = 32, HY0 = 26, CTR = 35;
    // Beveled dark armor canopy & kiosk body with crisp obsidian fascia bar for VOID lettering!
    rect(B, KX0, 19, KX1 - KX0 + 1, GROUND - 19, HU[1]);
    rect(B, KX0 + 1, 20, KX1 - KX0 - 1, 5, VOID);
    // Razor golden-amber accretion backlight rim along top & side edges!
    for (let x = KX0 - 1; x <= KX1 + 1; x++) { bg[18 * n + x] = DC[4]; bg[19 * n + x] = DC[3]; bg[25 * n + x] = DC[2]; }
    for (let y = 19; y < GROUND; y++) { bg[y * n + KX0] = DC[3]; bg[y * n + KX0 + 1] = HU[3]; bg[y * n + KX1] = DC[2]; }
    // Recessed starlight hatch & counter
    rect(B, HX0, HY0, HX1 - HX0 + 1, CTR - HY0, VOID);
    for (let x = HX0 - 1; x <= HX1 + 1; x++) { bg[CTR * n + x] = DC[3]; bg[(CTR + 1) * n + x] = HU[3]; }
    // Lower glowing star-chart news-racks
    rect(B, HX0, CTR + 2, HX1 - HX0 + 1, GROUND - CTR - 3, HU[0]);
    for (let q = 0; q < 3; q++) {
      const rx = HX0 + 1 + q * 5, ry = CTR + 3;
      rect(B, rx, ry, 4, 3, DC[2]); rect(B, rx, ry, 4, 1, DC[4]); put(B, rx + 1, ry + 1, VOID);
    }

    const ripples = [], dust = Array.from({ length: 22 }, (_, k) => ({
      a: K.hash(k, 1, seed) * TAU, r: 10 + K.hash(k, 2, seed) * 14, sp: 0.5 + K.hash(k, 3, seed) * 0.9,
    }));
    const pages = Array.from({ length: 4 }, (_, k) => ({ a: k * TAU / 4, r: 17 + (k & 1) * 4 }));

    return (t) => {
      for (const tp of g.input.taps()) {
        ripples.push({ x: clamp(tp.x * n, 2, n - 3), y: clamp(tp.y * n, 2, n - 3), t0: t });
        if (ripples.length > 6) ripples.shift();
      }
      const held = g.input.down && g.input.inside;
      const hxIn = held ? clamp(g.input.x * n, 2, n - 3) : BHX;
      const hyIn = held ? clamp(g.input.y * n, 2, n - 3) : BHY;
      d.set(bg);

      // Shimmering animated relativistic plasma streaks zipping along the accretion disc!
      for (let k = 0; k < 14; k++) {
        const ph = frac(t * (0.45 + (k % 3) * 0.12) + k * 0.19);
        const lx = -22 + ph * 44, ly = Math.sin(ph * Math.PI) * (k & 1 ? 1.8 : -1.5);
        const rx = Math.round(BHX + lx * cT - ly * sT), ry = Math.round(BHY + lx * sT + ly * cT);
        if (rx >= 1 && rx < n - 1 && ry >= 1 && ry < 18) {
          put(g, rx, ry, ph < 0.45 ? WHITE : DC[4]);
          put(g, rx + 1, ry, DC[3]);
        }
      }

      // Astronaut / Void-Helm Vendor inside hatch with golden visor reflecting the black hole!
      const VX = 25, bob = Math.round(Math.sin(t * 2) * 0.5);
      rect(g, VX - 4, 31, 9, 4, HU[2]);
      put(g, VX - 4, 31, DC[3]); put(g, VX + 4, 31, DC[2]);
      K.ell(g, VX, 28.5 + bob, 3.0, 2.8, (x, y, nx, ny) => ny < -0.3 ? DC[4] : HU[3]);
      rect(g, VX - 2, 28 + bob, 5, 2, DC[3]);
      put(g, VX - 1 + (Math.floor(t * 3) % 3), 28 + bob, WHITE);
      // Glowing amber cosmic broadsheets clipped on side panels (shimmering in gravity tide!)
      for (const side of [0, 1]) for (let r = 0; r < 2; r++) {
        const mx = side ? HX1 + 2 : KX0 + 2, my = 27 + r * 7;
        const lev = Math.round(Math.sin(t * 3 + r + side) * 0.6);
        rect(g, mx, my + lev, 5, 5, HU[3]);
        rect(g, mx, my + lev, 5, 1, DC[4]);
        rect(g, mx + 1, my + 2 + lev, 3, 2, (r + side) & 1 ? DC[3] : DC[2]);
      }

      // Orbiting phenomena per Orbit sub-trait (pulled into held gravity well!)
      if (orbK === 'Gravity Rings') {
        for (let a = 0; a < 28; a++) {
          const th = a * TAU / 28 + t * 0.9;
          const ox = Math.round(BHX + Math.cos(th) * 21), oy = Math.round(33 + Math.sin(th) * 5.5);
          if (Math.sin(th) > -0.15 && ox >= 0 && ox < n && oy >= 0 && oy < n) {
            put(g, ox, oy, a % 7 === 0 ? WHITE : DC[3]);
          }
        }
      } else if (orbK === 'Drifting Pages') {
        for (let k = 0; k < pages.length; k++) {
          const p = pages[k], th = t * 0.75 + p.a;
          let px = BHX + Math.cos(th) * p.r, py = 44 + Math.sin(th) * 3.5;
          if (held) { px += (hxIn - px) * 0.45; py += (hyIn - py) * 0.45; }
          const ix = Math.round(px), iy = Math.round(py);
          rect(g, ix, iy, 3, 2, DC[4]); put(g, ix + 1, iy, DC[2]);
        }
      } else {
        // Comet Swarm
        for (let k = 0; k < 5; k++) {
          const th = t * (1.2 + k * 0.15) + k * 1.3, rad = 11 + k * 2.5;
          let cx = BHX + Math.cos(th) * rad, cy = BHY + Math.sin(th) * (rad * 0.45);
          if (held) { cx += (hxIn - cx) * 0.4; cy += (hyIn - cy) * 0.4; }
          const ix = Math.round(cx), iy = Math.round(cy);
          put(g, ix, iy, WHITE);
          put(g, Math.round(cx - Math.sin(th) * -1.8), Math.round(cy - Math.cos(th) * 0.9), DC[3]);
        }
      }

      // Orbiting stardust motes bent toward held pointer
      for (const s of dust) {
        const th = s.a + t * s.sp;
        let sx = BHX + Math.cos(th) * s.r, sy = BHY + Math.sin(th) * s.r * 0.55;
        if (held) { sx += (hxIn - sx) * 0.48; sy += (hyIn - sy) * 0.48; }
        put(g, Math.round(sx), Math.round(sy), Math.sin(th) > 0 ? DC[4] : DC[2]);
      }

      // Tap gravitational lensing ripples
      for (const rg of ripples) {
        const age = t - rg.t0; if (age < 0 || age > 1.0) continue;
        const rad = 1.5 + age * 16;
        for (let a = 0; a < 20; a++) {
          const th = a * TAU / 20, rx = Math.round(rg.x + Math.cos(th) * rad), ry = Math.round(rg.y + Math.sin(th) * rad);
          if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], a & 1 ? DC[4] : DC[2], 1 - age);
        }
      }
      if (held) {
        const ix = Math.round(hxIn), iy = Math.round(hyIn);
        K.ell(g, ix, iy, 2.2, 2.2, (x, y, nx, ny) => hyp(nx, ny) < 0.6 ? VOID : DC[4]);
      }
      // Razor-crisp fascia title VOID on dark obsidian bar!
      text3((x, y) => put(g, x, y, DC[4]), 'VOID', 17, 20);
    };
  }

  // --- Legendary 3: Newsstand · Ion Hoverstand (Futuristic · Anti-Grav Hover Tech) ---
  function makeNewsstandHover(leg, g) {
    const { n, d } = g, LR = leg.R;
    const hullK = T(g, 'Hull', wpick(LR, [['Aero White', 4], ['Stealth Carbon', 3], ['Interceptor Red', 3]]));
    const ionK  = T(g, 'Ion Rings', wpick(LR, [['Cobalt Ion', 4], ['Hyper Cyan', 3], ['Overdrive Violet', 3]]));
    const skyK  = T(g, 'Skyline', wpick(LR, [['Stratosphere Dusk', 4], ['Orbital Dawn', 3], ['Neon Clouddeck', 3]]));
    const seed = LR.int(1, 9999);
    const HULLS = {
      'Aero White':      { c: pal('#243046 #546680 #9cb0c8 #e4eef8'), trim: hx('#162032'), acc: hx('#24b4ff') },
      'Stealth Carbon':  { c: pal('#0c101c #1e283e #3e5072 #7e96bc'), trim: hx('#090d16'), acc: hx('#66d8ff') },
      'Interceptor Red': { c: pal('#4a101a #982032 #e0424c #f2f6fc'), trim: hx('#1c1424'), acc: hx('#ffca58') },
    };
    const IONS = {
      'Cobalt Ion':       pal('#0a2c6a #1874e6 #58d0ff #e4faff'),
      'Hyper Cyan':       pal('#083648 #1496b8 #5cf0ff #e8ffff'),
      'Overdrive Violet': pal('#261066 #6834e6 #b484ff #f4eaff'),
    };
    const SKYS = {
      'Stratosphere Dusk': { s: pal('#081024 #122042 #223866 #3e5a8e'), spire: pal('#0c162e #182a4e'), deck: pal('#0b101e #182238 #2c3c5c') },
      'Orbital Dawn':      { s: pal('#0e1830 #223458 #4c5e84 #c48e76'), spire: pal('#14203a #26365a'), deck: pal('#101624 #202a42 #364668') },
      'Neon Clouddeck':    { s: pal('#060916 #0e162c #182646 #283e6a'), spire: pal('#091020 #14223e'), deck: pal('#080c18 #141e34 #243658') },
    };
    const HU = HULLS[hullK], H = HU.c, ION = IONS[ionK], SK = SKYS[skyK];
    const ink = hx('#070b16'), GROUND = 42;

    // Precompute futuristic high-altitude skyline & illuminated skybridge landing deck
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < n; x++) {
      bg[y * n + x] = SK.s[clamp(Math.floor(y / 11), 0, 3)];
    }
    // Distinct futuristic sky megastructures per Skyline trait!
    if (skyK === 'Stratosphere Dusk') {
      // Sweeping glowing orbital ring arc high across the twilight sky
      for (let x = 0; x < n; x++) {
        const ay = Math.round(9 - Math.sin(x / n * Math.PI) * 5);
        if (ay >= 1 && ay < GROUND) { bg[ay * n + x] = ION[2]; bg[(ay - 1) * n + x] = addL(bg[(ay - 1) * n + x], ION[1], 0.45); }
      }
    } else if (skyK === 'Orbital Dawn') {
      // Warm glowing horizon sun-glow band behind spires
      for (let y = 20; y < GROUND; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = addL(bg[y * n + x], hx('#ffaa68'), ((y - 20) / 22) * 0.25);
      }
    }
    // Futuristic megatower spires & glowing sky-bridge arches in distance
    for (let x = 0; x < n; x++) {
      const blk = (x / 6) | 0, bh = 12 + ((K.hash(blk, 2, seed) * 14) | 0);
      if (x % 6 !== 0) {
        for (let y = bh; y < GROUND; y++) {
          const lit = (y % 4 === 1 && (x % 6 === 2 || x % 6 === 4) && K.hash(x, y, seed) < 0.35);
          bg[y * n + x] = lit ? ION[2] : (x % 6 === 1 ? SK.spire[1] : SK.spire[0]);
        }
        if (x % 6 === 3 && bh > 13) { bg[(bh - 1) * n + x] = ION[3]; bg[(bh - 2) * n + x] = ION[1]; }
      }
    }
    // Volumetric searchlight beams for Neon Clouddeck
    if (skyK === 'Neon Clouddeck') {
      for (let y = 0; y < GROUND; y++) for (let x = 0; x < n; x++) {
        if (Math.abs((x - 9) - y * 0.42) < 2.2 || Math.abs((x - 41) + y * 0.4) < 2.2) {
          bg[y * n + x] = addL(bg[y * n + x], ION[2], 0.3);
        }
      }
    }
    // Metallic skybridge landing deck (y=42..49) with ion landing chevrons
    for (let y = GROUND; y < n; y++) for (let x = 0; x < n; x++) {
      const k = y - GROUND, jt = k === 0 || k === 4 || (x % 10 === 0);
      bg[y * n + x] = k === 0 ? SK.deck[2] : jt ? SK.deck[0] : SK.deck[1];
    }
    for (const cx of [10, 25, 40]) { put(B, cx, 45, ION[2]); put(B, cx - 1, 46, ION[1]); put(B, cx + 1, 46, ION[1]); }

    const L = K.layer(n);
    const boosts = [];
    let boostT = -9;

    return (t) => {
      for (const tp of g.input.taps()) {
        boostT = t;
        boosts.push({ x: clamp(tp.x * n, 3, n - 4), y: clamp(tp.y * n, 3, n - 4), t0: t });
        if (boosts.length > 6) boosts.shift();
      }
      const held = g.input.down && g.input.inside;
      const steerX = held ? clamp((g.input.x - 0.5) * 8, -4, 4) : 0;
      const steerY = held ? clamp((g.input.y - 0.5) * 5, -2.5, 2.5) : 0;
      const boost = Math.max(0, 1 - (t - boostT) / 0.85);
      const hovY = Math.round(Math.sin(t * 2.6) * 1.4 - boost * 3.8 + steerY);
      const cx = Math.round(25 + steerX);
      d.set(bg);

      // High-altitude horizontal traffic light streaks zipping behind the hoverstand!
      for (let k = 0; k < 5; k++) {
        const dir = k & 1 ? 1 : -1, sy = 7 + k * 6;
        const sx = Math.round(((t * (16 + k * 4) * dir + k * 17) % n + n) % n);
        put(g, sx, sy, k & 1 ? ION[3] : hx('#ff9448'));
        put(g, (sx - dir + n) % n, sy, k & 1 ? ION[1] : hx('#b83c18'));
      }

      // Intense electric-blue ion thruster downwash illumination on the skybridge deck below!
      const glowW = 15 + Math.round(boost * 5);
      for (let y = GROUND; y < n; y++) {
        const fade = (1 - (y - GROUND) / 9) * (0.48 + boost * 0.35);
        for (let x = Math.max(0, cx - glowW); x <= Math.min(n - 1, cx + glowW); x++) {
          const u2 = 1 - Math.abs(x - cx) / (glowW + 1);
          d[y * n + x] = addL(d[y * n + x], ION[2], u2 * fade);
        }
      }

      // Twin detached levitating side holo-display pods with mini ion thruster rings!
      for (const sgn of [-1, 1]) {
        const px = cx + sgn * 17, py = 22 + hovY + Math.round(Math.sin(t * 3.4 + sgn) * 1.1);
        rect(L, px - 3, py - 5, 7, 11, H[2]);
        for (let y = py - 5; y < py + 6; y++) { put(L, px - 3, y, sgn < 0 ? H[3] : H[1]); put(L, px + 3, y, sgn < 0 ? H[1] : H[3]); }
        rect(L, px - 2, py - 4, 5, 4, ION[1]); rect(L, px - 2, py - 4, 5, 1, ION[3]);
        rect(L, px - 2, py + 1, 5, 4, HU.trim); rect(L, px - 1, py + 2, 3, 2, ION[2]);
        // Mini glowing ion ring under each side pod!
        for (let q = -2; q <= 2; q++) put(g, px + q, py + 7, Math.abs(q) < 2 ? WHITE : ION[3]);
        for (let q = -1; q <= 1; q++) put(g, px + q, py + 8, ION[2]);
      }

      // Main Aerodynamic Composite Hoverstand Shell (hovering clearly above the deck!)
      const topY = 9 + hovY, botY = 33 + hovY;
      // Sleek curved aerodynamic roof hood / nacelle with dark carbon-glass visor fascia behind AERO!
      for (let y = topY; y < topY + 7; y++) {
        const k = y - topY, hw = Math.round(9 + k * 0.9);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const inVisor = y >= topY + 1 && y <= topY + 5 && Math.abs(x - cx) <= 8;
          put(L, x, y, inVisor ? HU.trim : y === topY ? H[3] : (x < cx - hw + 3 ? H[3] : x > cx + hw - 3 ? H[0] : H[2]));
        }
      }
      // Glowing leading-edge nav strip across aerodynamic hood
      for (let x = cx - 12; x <= cx + 12; x++) put(L, x, topY + 6, (Math.abs(x - cx) > 10) ? WHITE : ION[2]);
      // Tapered composite body hull (y = topY+7 .. botY)
      for (let y = topY + 7; y <= botY; y++) {
        const taper = y > botY - 4 ? (y - (botY - 4)) * 1.2 : 0;
        const hw = Math.round(13 - taper);
        for (let x = cx - hw; x <= cx + hw; x++) {
          put(L, x, y, x === cx - hw ? H[3] : x === cx + hw ? H[0] : (y === botY ? H[0] : H[2]));
        }
      }
      // Dark cockpit hatch interior & symmetrical sleek flight-helm vendor
      const hx0 = cx - 8, hx1 = cx + 8, hy0 = topY + 8, ctrY = topY + 18;
      rect(L, hx0, hy0, 17, ctrY - hy0, HU.trim);
      // Symmetrical aerospace-helmet vendor with glowing cyan visor bar
      rect(L, cx - 4, ctrY - 4, 9, 4, H[1]);
      put(L, cx - 4, ctrY - 4, H[3]); put(L, cx + 4, ctrY - 4, H[0]);
      K.ell(L, cx, ctrY - 7, 3.2, 3.0, (x, y, nx, ny) => ny < -0.35 ? H[3] : Math.abs(nx) > 0.65 ? H[1] : H[2]);
      rect(L, cx - 3, ctrY - 7, 7, 2, ION[2]);
      rect(L, cx - 2, ctrY - 7, 5, 1, ION[3]);
      put(L, cx - 1 + (Math.floor(t * 4) % 3), ctrY - 7, WHITE);
      // Aerodynamic counter ledge & glowing data-slates
      for (let x = hx0 - 1; x <= hx1 + 1; x++) { put(L, x, ctrY, H[3]); put(L, x, ctrY + 1, ION[2]); }
      for (let q = 0; q < 3; q++) {
        const sx = cx - 7 + q * 5, sy = ctrY + 3;
        rect(L, sx, sy, 4, 3, ION[1]); rect(L, sx, sy, 4, 1, ION[3]);
      }
      commitRows(g, L, ink, Math.max(0, topY - 1), Math.min(n - 1, botY + 2));

      // Blazing Glowing Elliptical Blue Ion Thruster Rings hovering underneath the hull!
      const thY = botY + 3;
      const ringPulse = 0.5 + 0.5 * Math.sin(t * 14);
      // Wide main central glowing anti-grav ion ring + twin outboard thruster rings
      for (const [tx, rx] of [[cx, 7], [cx - 10, 3], [cx + 10, 3]]) {
        for (let q = -rx; q <= rx; q++) {
          const edge = Math.abs(q) >= rx - 1;
          put(g, tx + q, thY, edge ? ION[3] : (ringPulse > 0.4 || boost > 0.2 ? WHITE : ION[3]));
          put(g, tx + q, thY + 1, edge ? ION[2] : ION[1]);
          if (Math.abs(q) < rx - 1) put(g, tx + q, thY + 2, ION[3]);
        }
        // Pulsing ion exhaust glow down toward deck
        const plumeH = 3 + Math.round(boost * 3 + (Math.sin(t * 22 + tx) > 0 ? 1 : 0));
        for (let q = 3; q <= plumeH; q++) {
          const py = thY + q; if (py >= GROUND) break;
          d[py * n + tx] = addL(d[py * n + tx], ION[3], 0.75);
          if (tx - 1 >= 0) d[py * n + tx - 1] = addL(d[py * n + tx - 1], ION[2], 0.45);
          if (tx + 1 < n) d[py * n + tx + 1] = addL(d[py * n + tx + 1], ION[2], 0.45);
        }
      }

      // Tap afterburner ion shockwave rings
      for (const bs of boosts) {
        const age = t - bs.t0; if (age < 0 || age > 0.85) continue;
        const rad = 2 + age * 18;
        for (let a = 0; a < 20; a++) {
          const th = a * TAU / 20, px = Math.round(bs.x + Math.cos(th) * rad), py = Math.round(bs.y + Math.sin(th) * rad * 0.55);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], ION[3], 1 - age / 0.85);
        }
      }
      // Razor-crisp glowing fascia title AERO on dark carbon visor strip!
      text3((x, y) => put(g, x, y, ION[3]), 'AERO', cx - 7, topY + 1);
    };
  }

  add({
    name: 'Newsstand', countTraits: ["Roof","Extra","Stock","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap for a gust that sends loose papers fluttering and pigeons flapping; hold & drag to blow directional wind across the awnings, magazines, steam, and birds.',
    recipe: 'A corner newsstand with varied tin, striped-awning, cupola-dome, or glowing-gable roofs, rows of magazines, comics, postcards, or art prints clipped on wires, a vendor handing over papers beside steaming coffee, street extras, and pigeons on the pavement. Tap for a gust; hold and drag to steer the wind.',
    make(R, U, g) {
      const leg = legOf(g, 'Newsstand', ['Midnight Cyberpunk', 'Singularity Press', 'Ion Hoverstand']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeNewsstandCyber(leg, g);
        if (leg.id === 1) return makeNewsstandSingularity(leg, g);
        return makeNewsstandHover(leg, g);
      }

      const { n, d } = g;
      const roofK  = T(g, 'Roof', choose(g, R, 'Tin Hip', [['Tin Hip', 26], ['Striped Awning', 26], ['Pagoda Dome', 24], ['Gable Canopy', 24]]));
      const timeK  = T(g, 'Time', choose(g, R, 'Morning Sun', [['Morning Sun', 28], ['Dawn Peach', 22], ['Rainy Overcast', 22], ['Evening Glow', 18], ['Golden Autumn', 10]]));
      const paintK = T(g, 'Paint', choose(g, R, 'Forest Green', [['Forest Green', 22], ['Cobalt Blue', 22], ['Bordeaux', 20], ['Warm Cream', 18], ['Saffron', 18]]));
      const extraK = T(g, 'Extra', choose(g, R, 'Headline Board', [['Headline Board', 28], ['Flower Buckets', 24], ['Postbox', 20], ['Street Cat', 18], ['Coffee Cart', 10]]));
      const stockK = T(g, 'Stock', choose(g, R, 'Magazines', [['Magazines', 34], ['Comics', 24], ['Postcards', 22], ['Art Prints', 20]]));
      const rf = rareOf(g, 'Newsstand', 'Gold Edition', 'Newspaper Pup');
      T(g, 'Rare Find', rf.label);

      const flip = g.home ? (R(), false) : R.bool(0.5);
      const word = g.home ? (R(), 'NEWS') : R.pick(['NEWS', 'PRESS', 'DAILY', 'KIOSK', 'PRINT']);
      const seed = R.int(1, 9999);
      const H = NS_TIMES[timeK], SKY = pal(H.sky), FAR = pal(H.far), SUN = hx(H.sun), AMB = hx(H.amb), PAVE = pal(H.pave);
      const KI = pal(NS_PAINTS[paintK]), ink = hx('#120e18');
      const lv = [-0.65, -0.45, 0.6];
      const PAPER = [mix(hx('#9a968c'), AMB, 0.3), hx('#c8c2b4'), hx('#ece6d6'), mix(hx('#fffaee'), SUN, 0.15)];
      const WOOD = pal('#2a1a10 #4e3420 #7a5434 #a87c4e #d0a874');
      const skin = g.home ? (R(), SKINS[2]) : R.pick(SKINS);
      const hair = g.home ? (R(), HAIRS[3]) : R.pick(HAIRS);
      const jumper = g.home ? (R(), pal('#3a1a14 #6a2e1e #9a4a2a #c46e40')) : R.pick([
        pal('#3a1a14 #6a2e1e #9a4a2a #c46e40'),
        pal('#1a2430 #2c3e52 #44607a #6a88a0'),
        pal('#2a2a14 #4a4a22 #6e6e34 #96964e'),
        pal('#2e1a32 #4e2c54 #74447a #9a66a0'),
      ]);
      const capOn = g.home ? (R(), true) : R.bool(0.55);
      const custC = R.pick([pal('#1a2236 #2c3a58 #46587e'), pal('#3a2414 #5e3c22 #845a36'), pal('#1e3028 #30483c #4a6a58'), pal('#3a1420 #5a2232 #7e3448')]);
      const custSkin = R.pick(SKINS);
      const isRain = timeK === 'Rainy Overcast', isAutumn = timeK === 'Golden Autumn';

      const KX0 = 4, KX1 = 45, ROOF0 = 1, FAS0 = 8, BODY0 = 14, GROUND = 41;
      const HX0 = 14, HX1 = 35, HY0 = 15, CTR = 29;
      const bg = new Uint32Array(n * n), B = { n, d: bg };

      // Sky & distant street
      for (let y = 0; y < GROUND; y++) for (let x = 0; x < n; x++) {
        let c = SKY[clamp(y >> 2, 0, 3)];
        if (y > 6) {
          const col = (x + 3) % 9, fl = (y - 7) % 7;
          const litWin = K.hash(x / 9 | 0, (y - 7) / 7 | 0, seed) < (H.lamp ? 0.35 : 0.25);
          c = col < 1 ? FAR[0] : (col > 2 && col < 7 && fl > 1 && fl < 6) ? (litWin ? mix(FAR[2], SUN, H.lamp ? 0.65 : 0.3) : FAR[0]) : FAR[1];
          if (y === 7) c = FAR[2];
        }
        bg[y * n + x] = c;
      }
      // Pavement with kiosk cast shadow
      for (let y = GROUND; y < n; y++) {
        const k = y - GROUND;
        for (let x = 0; x < n; x++) {
          const joint = k === 0 || k === 3 || k === 7 || (x + (k > 3 ? 4 : 0)) % 10 === 0;
          let c = k < 1 ? PAVE[0] : joint ? PAVE[1] : PAVE[2];
          const shadow = (x >= KX0 + 3 + k * 1.4 && x <= KX1 + 2 + k * 1.4 && k < 4) || (x > KX1 && x <= KX1 + 2 + k * 1.4);
          bg[y * n + x] = shadow ? mix(c, AMB, 0.48) : addL(c, SUN, H.lit * 0.25);
        }
      }

      // Roof geometry — 4 genuinely distinct architectural silhouettes!
      if (roofK === 'Tin Hip') {
        for (let y = ROOF0; y < FAS0; y++) {
          const k = y - ROOF0, x0 = 9 - Math.round(k * 1.1), x1 = 40 + Math.round(k * 1.1);
          for (let x = x0; x <= x1; x++) {
            const seam = (x - 25) % 3 === 0;
            bg[y * n + x] = y === FAS0 - 1 ? KI[0] : seam ? KI[1] : (x < x0 + 3 ? KI[4] : x > x1 - 3 ? KI[1] : KI[2 + (y < ROOF0 + 2 ? 1 : 0)]);
          }
        }
        for (let x = 22; x < 28; x++) bg[x] = KI[3];
      } else if (roofK === 'Pagoda Dome') {
        // Curved Parisian cupola dome with brass spire
        for (let y = 1; y < FAS0; y++) {
          const tY = (y - 1) / (FAS0 - 1), hw = Math.round(7 + Math.sin(tY * Math.PI * 0.5) * 16);
          for (let x = 25 - hw; x <= 25 + hw; x++) {
            const rib = ((x - 25) % 4 === 0);
            bg[y * n + x] = y === FAS0 - 1 ? KI[0] : rib ? KI[1] : (x < 25 - hw + 5 ? KI[4] : x > 25 + hw - 5 ? KI[1] : KI[3]);
          }
        }
        put(B, 25, 0, hx('#f4cc58')); put(B, 25, 1, hx('#c89228'));
      } else if (roofK === 'Gable Canopy') {
        // Pitched wooden gable roof overhanging fascia
        for (let y = 0; y < FAS0; y++) {
          const hw = Math.round(5 + y * 2.8);
          for (let x = Math.max(1, 25 - hw); x <= Math.min(n - 2, 25 + hw); x++) {
            const edge = x === 25 - hw || x === 25 + hw || y === FAS0 - 1;
            bg[y * n + x] = edge ? WOOD[0] : x < 25 ? WOOD[3] : WOOD[2];
          }
        }
        // Decorative triangular gable face
        for (let y = 2; y < FAS0 - 1; y++) {
          const hw = Math.round((y - 2) * 2.2);
          for (let x = 25 - hw; x <= 25 + hw; x++) bg[y * n + x] = KI[2];
        }
      } else {
        // Striped Awning: flat cornice cap + bold striped canvas awning jutting forward
        rect(B, KX0, 3, KX1 - KX0 + 1, 5, KI[2]);
        for (let x = KX0; x <= KX1; x++) { bg[3 * n + x] = KI[4]; bg[7 * n + x] = KI[0]; }
      }

      // Fascia & painted body with directional side lighting
      for (let y = FAS0; y < GROUND; y++) for (let x = KX0; x <= KX1; x++) {
        let c = x < 20 ? mix(KI[2], KI[3], 0.35) : x > 35 ? mix(KI[2], KI[1], 0.35) : KI[2];
        if (y === FAS0 || y === BODY0 - 1) c = KI[3];
        else if (y < BODY0) c = KI[1];
        else { const px = x - KX0, inset = (px % 10 === 1 || px % 10 === 9) || ((y - BODY0) % 9 === 1); if (inset) c = KI[1]; }
        if (x === KX0) c = KI[4]; else if (x === KX0 + 1) c = mix(KI[3], SUN, 0.2); else if (x === KX1) c = KI[0];
        bg[y * n + x] = c;
      }
      for (let x = KX0; x <= KX1; x++) bg[(GROUND - 1) * n + x] = KI[0];

      // Hatch interior: dim morning shade OR warm glowing lamp in rain/evening
      for (let y = HY0; y < CTR; y++) for (let x = HX0; x <= HX1; x++) {
        const shelf = y === 19 || y === 24, sunIn = x - HX0 < (CTR - y) * 0.5 - 1;
        let c = shelf ? mix(WOOD[1], AMB, 0.4) : mix(hx('#1a1c2c'), AMB, 0.25);
        if ((y === 18 || y === 23) && ((x + (y >> 2)) % 5 < 3)) c = mix(PAPER[1], AMB, 0.55);
        if (H.lamp) {
          const dd = hyp((x - 24.5) * 0.8, y - 16) / 14;
          c = addL(c, hx('#ffaa40'), Math.max(0.08, 0.55 * (1 - dd)));
        } else if (sunIn) c = addL(c, SUN, 0.22);
        bg[y * n + x] = c;
      }
      if (H.lamp) {
        // Warm overhead hatch bulb + spill onto pavement
        rect(B, 23, HY0, 4, 2, hx('#fff4c4'));
        for (let y = CTR + 2; y < n; y++) for (let x = HX0 - 2; x <= HX1 + 2; x++) {
          bg[y * n + x] = addL(bg[y * n + x], hx('#ffa840'), Math.max(0, 0.18 - (y - CTR) * 0.008));
        }
      }
      for (let x = HX0 - 1; x <= HX1 + 1; x++) bg[(HY0 - 1) * n + x] = KI[0];
      for (let y = HY0 - 1; y < CTR; y++) { bg[y * n + HX0 - 1] = KI[3]; bg[y * n + HX1 + 1] = KI[1]; }

      // Wooden counter ledge & steaming paper coffee cup
      for (let x = HX0 - 2; x <= HX1 + 2; x++) { bg[CTR * n + x] = WOOD[4]; bg[(CTR + 1) * n + x] = WOOD[2]; bg[(CTR + 2) * n + x] = WOOD[0]; }
      const CUPX = 17;
      for (let y = CTR - 4; y < CTR; y++) for (let x = CUPX; x < CUPX + 3; x++) {
        bg[y * n + x] = y === CTR - 4 ? hx('#3a2418') : y === CTR - 2 ? mix(hx('#c87a3a'), SUN, 0.1) : x === CUPX ? PAPER[3] : PAPER[2];
      }
      bg[(CTR - 4) * n + CUPX - 1] = PAPER[1]; bg[(CTR - 4) * n + CUPX + 3] = PAPER[1];

      // Coffee Cart extra: gleaming brass espresso pot + pastry tray on right counter
      if (extraK === 'Coffee Cart') {
        rect(B, 31, CTR - 4, 3, 4, hx('#d89c32')); put(B, 31, CTR - 3, hx('#fff0a8')); put(B, 34, CTR - 3, hx('#8c5618'));
        rect(B, 30, CTR - 1, 5, 1, WOOD[0]);
        put(B, 14, CTR - 1, hx('#d88c3a')); put(B, 15, CTR - 1, hx('#f4bc68'));
      }

      // Lower newspaper rack
      const tiers = [31, 36];
      for (let y = CTR + 3; y < GROUND - 1; y++) for (let x = HX0 - 1; x <= HX1 + 1; x++) bg[y * n + x] = mix(KI[0], AMB, 0.2);
      for (const ty of tiers) for (let x = HX0 - 1; x <= HX1 + 1; x++) bg[(ty + 4) * n + x] = WOOD[3];

      const HUES = g.home ? [hx(MAGS[0]), hx(MAGS[1]), hx(MAGS[2])] : R.shuffle(MAGS.slice(0, 7)).slice(0, 3).map(hx);
      const hue = k => HUES[(K.hash(k, 77, seed) * HUES.length) | 0];
      const racks = [];
      for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) {
        const k = r * 3 + q, x = HX0 + q * 7 + (r & 1 ? 1 : 0);
        racks.push({ x, y: tiers[r], w: 6, head: K.hash(k, 1, seed) < 0.5 ? ink : hue(k + 20), pic: K.hash(k, 3, seed) < 0.6 ? hue(k + 40) : 0, ph: K.hash(k, 5, seed) * TAU });
      }
      const mags = [];
      for (const side of [0, 1]) for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) {
        const k = side * 6 + r * 2 + q, x = side ? HX1 + 2 + q * 4 : KX0 + 1 + q * 4, y = BODY0 + 2 + r * 8;
        mags.push({ x, y, c: K.hash(k, 6, seed) < 0.15 ? PAPER[2] : hue(k), c2: K.hash(k, 7, seed) < 0.4 ? PAPER[3] : hue(k + 9), kind: (K.hash(k, 8, seed) * 3) | 0, ph: K.hash(k, 9, seed) * TAU, lit: side === 0 });
      }
      for (const side of [0, 1]) for (let r = 0; r < 3; r++) {
        const y = BODY0 + 1 + r * 8;
        for (let x = side ? HX1 + 2 : KX0 + 1; x <= (side ? KX1 - 1 : HX0 - 2); x++) bg[y * n + x] = mix(KI[0], ink, 0.3);
      }

      // Street Extras on pavement (Postbox / Flower Buckets — drawn in frame after magazines when foreground!)
      if (extraK === 'Flower Buckets') {
        const BUK = pal('#38404a #687280 #9ca6b4'), FL1 = hx('#f4c438'), FL2 = hx('#e85a68'), GRN = hx('#2e6c3c');
        for (const bx of [5, 40]) {
          rect(B, bx, 39, 5, 5, BUK[1]);
          for (let y = 39; y < 44; y++) { bg[y * n + bx] = BUK[2]; bg[y * n + bx + 4] = BUK[0]; }
          for (let q = -1; q <= 5; q++) put(B, bx + q, 38, GRN);
          put(B, bx, 37, FL1); put(B, bx + 2, 36, FL2); put(B, bx + 4, 37, FL1); put(B, bx + 1, 38, FL2); put(B, bx + 3, 37, FL2);
        }
      }

      const pigCount = extraK === 'Street Cat' ? 1 : (g.home ? 3 : R.int(2, 4));
      const birds = Array.from({ length: pigCount }, (_, k) => ({
        x: [11, 29, 20, 38][k] + R.range(-2, 2),
        y: 47 + (k & 1) * 2,
        face: R.sign(), ph: R.range(0, 10), per: R.range(5, 9),
        neck: R.pick([hx('#4a9a7a'), hx('#8a5aa8')]),
      }));
      const BIRD = pal('#16182a #343c56 #687894 #b0bece'), FEET = hx('#d87a7a');
      const steam = mix(hx('#ffffff'), AMB, 0.2);
      const CAT_C = pal('#5a2c14 #a85a26 #e08c40 #f8d094');
      const flyingPages = [];
      let gustT = -99, gustX = 25, gustY = 30, gustSeq = 0;
      const V = K.layer(n), A = K.layer(n);
      const rainDrops = Array.from({ length: 24 }, (_, k) => ({ x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * n, sp: 24 + K.hash(k, 3, seed) * 10 }));
      const leaves = Array.from({ length: 12 }, (_, k) => ({ x: K.hash(k, 4, seed) * n, y: K.hash(k, 5, seed) * n, c: k & 1 ? hx('#dc5428') : hx('#f0b438'), ph: k * 1.4 }));

      return (t) => {
        for (const tp of g.input.taps()) {
          gustT = t; gustSeq++;
          gustX = clamp((flip ? 1 - tp.x : tp.x) * n, 2, n - 3);
          gustY = clamp(tp.y * n, 2, n - 3);
          // Launch 3 fluttering loose newspaper pages right from the gust!
          for (let k = 0; k < 3; k++) {
            const dir = K.hash(gustSeq * 5 + k, 1, seed) > 0.4 ? 1 : -1;
            flyingPages.push({ x: gustX + (k - 1) * 4, y: gustY, vx: dir * (10 + k * 4), vy: -8 - k * 3, t0: t, ph: k * 2 });
          }
          if (flyingPages.length > 12) flyingPages.splice(0, flyingPages.length - 12);
        }
        const held = g.input.down && g.input.inside;
        const windDir = held ? (((flip ? 1 - g.input.x : g.input.x) - 0.5) * 2.4) : 0;
        const gust = Math.max(0, 1 - (t - gustT) / 2.4) * Math.min(1, (t - gustT) * 5);
        const breeze = clamp(0.35 + 0.35 * Math.sin(t * 0.6 + seed) + 0.25 * Math.sin(t * 1.7) + gust * 1.25 + (held ? Math.abs(windDir) * 0.85 : 0), 0, 1.8);
        d.set(bg);

        // Vendor inside hatch (clearer face & warm rim)
        const cyc = (t + 6) % 11, give = cyc > 1 && cyc < 7;
        const out = give ? ease((cyc - 1.6) / 1.2) * (1 - ease((cyc - 5.2) / 0.8)) : 0;
        const VX = 25.5, VY = 20.3 + (give ? 0 : Math.round(Math.sin(t * 1.3) * 0.4));
        for (let y = 24; y < CTR; y++) {
          const w = y < 25 ? 5 : 7;
          for (let x = Math.round(VX - w); x < Math.round(VX + w); x++) {
            const uu = (x + 0.5 - VX) / w;
            put(V, x, y, uu < -0.55 ? mix(jumper[3], SUN, 0.2) : uu < 0.4 ? jumper[2] : jumper[1]);
          }
        }
        put(V, Math.round(VX) - 1, 24, PAPER[3]); put(V, Math.round(VX), 24, PAPER[2]);
        head(V, VX - 0.5, VY, { rx: 4.1, ry: 4.3, skin, hair, lv, ink, look: give ? 0.6 : (held ? clamp(windDir * 0.5, -0.7, 0.7) : -0.2), eyes: 'open', beard: false, hat: capOn ? { kind: 'Cap', c: pal('#2a2a32 #4a4a56 #6a6a7a') } : null });
        const hX = Math.round(VX + 4 + out * 6), hY = CTR - 2;
        rect(V, Math.round(VX) - 6, CTR - 2, 4, 2, jumper[2]); rect(V, Math.round(VX) - 4, CTR - 2, 2, 2, skin[2]);
        limb(V, VX + 4, 24, hX, hY, jumper[1]);
        commitRows(g, V, ink, 14, CTR);

        // Striped Awning overhang (starts at y=14 cleanly below the fascia word so letters never clip!)
        if (roofK === 'Striped Awning') {
          const sway = Math.round(Math.sin(t * 5) * breeze * 0.4);
          for (let y = 14; y <= 17; y++) for (let x = KX0 - 1; x <= KX1 + 1; x++) {
            const stripe = ((x - KX0) >> 2) & 1;
            const scall = y === 17 && ((x - KX0) & 3) === 3;
            if (scall) continue;
            put(g, x, y + (y === 17 ? sway : 0), y === 17 ? (stripe ? KI[0] : PAPER[1]) : (stripe ? KI[3] : PAPER[3]));
          }
        } else if (roofK === 'Gable Canopy') {
          // Warm festoon bulbs hanging under gable eaves
          for (let q = 0; q < 5; q++) {
            const bx = 9 + q * 8, by = 8 + (q === 2 ? 1 : 0);
            put(g, bx, by, hx('#fff4b4'));
            if (by + 1 < n) d[(by + 1) * n + bx] = addL(d[(by + 1) * n + bx], hx('#ffbe50'), 0.3);
          }
        }

        // Paper hand-over to customer arm
        if (give) {
          const take = ease((cyc - 4.4) / 1.4), px = hX + 1 + take * 14, py = hY - 3 - take * 2;
          if (px < n) {
            const flap = Math.sin(t * 9) * breeze > 0.4 ? 1 : 0;
            rect(g, Math.round(px), Math.round(py) - flap, 5, 4 + flap, PAPER[3]); rect(g, Math.round(px), Math.round(py) - flap, 5, 1, ink);
            for (let q = 0; q < 2; q++) rect(g, Math.round(px) + 1, Math.round(py) + 2 + q, 3, 1, q ? PAPER[1] : PAPER[2]);
            rect(g, Math.round(px) - 1, Math.round(py) + 1, 2, 2, skin[2]);
          }
          const reach = ease((cyc - 3) / 1.2) * (1 - ease((cyc - 5.6) / 1.2));
          if (reach > 0) {
            const ax = Math.round(n - reach * 13), ay = hY - 3 + Math.round((1 - reach) * 3);
            for (let x = ax + 2; x < n; x++) for (let y = ay - 1; y < ay + 3; y++) put(A, x, y + Math.round((x - ax) * 0.12), y === ay - 1 ? custC[2] : y === ay + 2 ? custC[0] : custC[1]);
            rect(A, ax, ay, 2, 2, custSkin[2]); put(A, ax - 1, ay, custSkin[1]);
            commitRows(g, A, ink, ay - 3, ay + 6);
          }
        }

        // Coffee steam (and extra espresso pot steam if Coffee Cart), leaning with wind!
        const steamSources = extraK === 'Coffee Cart' ? [CUPX + 1, 32] : [CUPX + 1];
        for (const scx of steamSources) for (let k = 0; k < 3; k++) {
          const a = frac(t * 0.45 + k / 3), y = Math.round(CTR - 6 - a * 9);
          const x = Math.round(scx + Math.sin(a * 5 + t * 1.2 + k) * 1.3 + windDir * a * 4.5);
          if (a < 0.85) {
            const s0 = (a < 0.45 ? 0.75 : 0.45) * (gust > 0.3 ? 1.15 : 1);
            for (const [dx, dy, w] of [[0, 0, 1], [1, -1, 0.7], [0, -2, 0.5]]) {
              const xx = x + dx, yy = y + dy;
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], steam, clamp(s0 * w, 0, 0.9));
            }
          }
        }

        // Newspaper rack flapping in breeze
        for (const p of racks) {
          const lift = Math.sin(t * 7 + p.ph) * breeze + breeze * 0.3 > 0.7 ? 1 : 0;
          for (let yy = p.y - lift; yy < p.y + 4; yy++) for (let xx = p.x; xx < p.x + p.w; xx++) {
            const ry = yy - p.y, rx = xx - p.x; let c = rx === 0 ? PAPER[3] : PAPER[2];
            if (ry === -1) c = PAPER[1];
            else if (ry === 0) c = rx > 0 && rx < p.w - 1 ? p.head : c;
            else if (ry >= 2 && p.pic && rx >= p.w - 3 && rx < p.w - 1) c = mix(p.pic, SUN, 0.1);
            else if (ry >= 2 && rx > 0 && K.hash(rx, ry, p.ph * 99) < 0.6) c = PAPER[1];
            put(g, xx, yy, c);
          }
          if (lift) put(g, p.x + p.w, p.y - 1, PAPER[0]);
        }

        // Hanging displays on side wires — varies by Stock trait!
        for (const m of mags) {
          const sw = Math.sin(t * 4.5 + m.ph) * breeze + windDir * 0.55;
          const sh = sw > 0.4 ? 1 : sw < -0.45 ? -1 : 0;
          for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) {
            const xx = m.x + q + (r > 2 ? sh : 0);
            let c = m.c;
            if (stockK === 'Postcards') {
              const border = r === 0 || r === 4 || q === 0 || q === 3;
              c = border ? PAPER[3] : (r < 2 ? hx('#6ab0e4') : m.c);
            } else if (stockK === 'Comics') {
              c = r === 0 ? hx('#f4d23a') : ((r === 2 && q === 2) || (r === 3 && q === 1)) ? PAPER[3] : m.c;
            } else if (stockK === 'Art Prints') {
              c = (r === 0 || r === 4) ? PAPER[2] : ((q < 2) === (r < 3)) ? m.c : m.c2;
            } else {
              if (r === 0) c = m.kind === 1 ? ink : PAPER[3];
              else if (m.kind === 0 && r >= 2 && q >= 1 && q <= 2) c = m.c2;
              else if (m.kind === 1 && r >= 2 && (q + r) % 3 === 0) c = m.c2;
              else if (m.kind === 2 && r === 4) c = m.c2;
            }
            if (q === 3 && r > 0) c = shade(c, 0.8);
            put(g, xx, m.y + r, m.lit ? addL(c, SUN, 0.1) : mix(c, AMB, 0.25));
          }
          put(g, m.x + 1, m.y - 1, WOOD[3]); put(g, m.x + 2, m.y - 1, WOOD[3]);
        }

        // Extra: Headline A-Board, foreground Postbox, OR Street Cat perched on the counter!
        if (extraK === 'Postbox') {
          const px = 41, PB = paintK === 'Bordeaux' ? pal('#14244a #244080 #3e64b4') : pal('#5a1014 #a41e26 #dc3c42');
          rect(g, px, 33, 6, 11, PB[1]);
          for (let y = 33; y < 44; y++) { put(g, px, y, PB[2]); put(g, px + 5, y, PB[0]); }
          rect(g, px - 1, 32, 8, 1, PB[0]); rect(g, px, 31, 6, 1, PB[2]);
          rect(g, px + 1, 35, 4, 1, ink);
        } else if (extraK === 'Headline Board') {
          const BDX = 39, by = 37;
          for (let y = by; y < GROUND + 5; y++) for (let x = BDX; x < BDX + 9; x++) {
            put(g, x, y, x === BDX || x === BDX + 8 || y === by ? WOOD[1] : y === GROUND + 4 ? WOOD[0] : PAPER[2]);
          }
          for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
            if (K.hash(q, r, seed) < 0.8 || r === 0) rect(g, BDX + 1 + q * 2, by + 2 + r * 3, r === 0 ? 2 : 1 + (K.hash(q, r + 4, seed) < 0.5 ? 1 : 0), r === 0 ? 2 : 1, r === 0 ? ink : PAPER[0]);
          }
          for (const lx of [BDX + 1, BDX + 7]) { put(g, lx, GROUND + 5, WOOD[0]); put(g, lx, GROUND + 6, WOOD[0]); }
        } else if (extraK === 'Street Cat') {
          const cx = 33, cy = CTR - 2, tailW = Math.round(Math.sin(t * 3.5) * 1.4);
          K.ell(g, cx, cy, 3.2, 2.0, (x, y, nx, ny) => ny < 0 ? CAT_C[2] : CAT_C[1]);
          K.ell(g, cx - 2.5, cy - 1.2, 1.8, 1.6, CAT_C[2]);
          put(g, cx - 3, cy - 3, CAT_C[1]); put(g, cx - 1, cy - 3, CAT_C[1]);
          put(g, cx - 3, cy - 1, ink);
          put(g, cx + 3, cy - 1 + tailW, CAT_C[3]); put(g, cx + 4, cy - 2 + tailW, CAT_C[2]);
        }

        // Pigeons pecking, hopping on gust, leaning into held wind
        for (const b of birds) {
          const lt = t + b.ph, cyc2 = Math.floor(lt / b.per), inC = lt % b.per, walking = inC < 1.4;
          const face = held ? (windDir >= 0 ? 1 : -1) : ((cyc2 & 1 ? -1 : 1) * b.face);
          const bx = Math.round(b.x + (cyc2 & 2 ? 3 : 0) + (walking ? (inC / 1.4) * 3 * face : 0));
          const hop = gust > 0 ? Math.sin(clamp((t - gustT) / 1.5, 0, 1) * Math.PI) * 8 : (held ? Math.abs(Math.sin(t * 7 + b.ph)) * 2.5 : 0);
          const peck = !walking && !held && frac(lt * 1.2) < 0.32, flap = hop > 0.8;
          const s2 = flap ? ((Math.floor(t * 10) & 1) ? PIG_FLAP : PIG_UP) : peck ? PIG_PECK : PIG_UP;
          const map = { H: BIRD[3], E: ink, k: hx('#f0b090'), N: b.neck, B: BIRD[2], W: PAPER[3], D: BIRD[0], T: BIRD[1], F: hop > 0.5 ? 0 : FEET };
          K.blit(g, s2, bx - 4, Math.round(b.y - 6 - hop), map, face < 0);
        }

        // Flying loose newspaper pages on tap gust!
        for (const fp of flyingPages) {
          const age = t - fp.t0; if (age < 0 || age > 1.8) continue;
          const px = Math.round(fp.x + fp.vx * age + windDir * age * 12);
          const py = Math.round(fp.y + fp.vy * age + 5 * age * age + Math.sin(age * 10 + fp.ph) * 2);
          const flipP = (Math.floor(t * 10 + fp.ph) & 1);
          rect(g, px, py, flipP ? 4 : 3, flipP ? 3 : 4, PAPER[3]);
          put(g, px + 1, py + 1, ink);
        }

        // Live directional wind streaks when holding/dragging
        if (held) {
          const ix = (flip ? 1 - g.input.x : g.input.x) * n, iy = g.input.y * n;
          for (let k = 0; k < 5; k++) {
            const len = 4 + (k & 1) * 3, sy = Math.round(iy + (k - 2) * 5);
            const sx = Math.round(ix + ((t * 36 * (windDir >= 0 ? 1 : -1) + k * 7) % 18) - 9);
            for (let q = 0; q < len; q++) {
              const xx = sx + q;
              if (xx >= 0 && xx < n && sy >= 0 && sy < n) d[sy * n + xx] = mix(d[sy * n + xx], WHITE, 0.55);
            }
          }
        }

        // Rain streaks or Golden Autumn blowing leaves
        if (isRain) {
          for (const r of rainDrops) {
            const y = Math.round((r.y + t * r.sp) % n), x = Math.round(((r.x + y * 0.25 + windDir * 4) % n + n) % n);
            if (y >= 0 && y < n) d[y * n + x] = mix(d[y * n + x], hx('#c8d8ec'), 0.45);
          }
        } else if (isAutumn) {
          for (const lv2 of leaves) {
            const x = Math.round(((lv2.x + t * (9 + windDir * 10)) % n + n) % n);
            const y = Math.round(((lv2.y + t * 5 + Math.sin(t * 3 + lv2.ph) * 2) % n + n) % n);
            put(g, x, y, lv2.c);
          }
        }

        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Gold Edition: gleaming Golden Collector's Edition front page on the counter + red ribbon & twinkling stars!
          const gx1 = 18, gy1 = CTR - 1;
          const gHi = hx('#fff6b0'), gMid = hx('#f4c438'), gDk = hx('#a87214'), redR = hx('#d82c38');
          rect(g, gx1 - 1, gy1 - 1, 8, 7, ink);
          rect(g, gx1, gy1, 6, 5, gMid);
          rect(g, gx1, gy1, 6, 1, redR); // red collector banner
          rect(g, gx1 + 1, gy1 + 2, 4, 1, gHi);
          rect(g, gx1 + 1, gy1 + 4, 3, 1, gDk);
          // animated corner shimmer glint
          if ((Math.floor(t * 4) % 3) === 0) {
            put(g, gx1 + 5, gy1 - 1, WHITE); put(g, gx1 + 4, gy1 - 1, gHi); put(g, gx1 + 5, gy1 - 2, gHi);
          }
          if ((Math.floor(t * 4 + 1) % 3) === 0) put(g, gx1, gy1 + 4, WHITE);
        } else if (rf.tier === 2) {
          // Secret · Newspaper Pup: cheerful scruffy terrier trotting on the pavement with a rolled newspaper in its mouth!
          const px1 = clamp(Math.round(14 + Math.sin(t * 0.95) * 9), 6, n - 9), py1 = GROUND + 4;
          const pd = Math.cos(t * 0.95) >= 0 ? 1 : -1;
          const stepD = (Math.floor(t * 7) & 1), wag = (Math.floor(t * 9) & 1);
          const fD = hx('#6a4020'), fM = hx('#b87a3c'), fL = hx('#e4b472');
          // trotting paws
          put(g, px1 - 2, py1 + 1 - stepD, fD); put(g, px1 + 2, py1 + 1 - (1 - stepD), fD);
          // terrier body & wagging tail
          rect(g, px1 - 2, py1 - 2, 5, 3, fM);
          rect(g, px1 - 1, py1 - 2, 3, 1, fL);
          put(g, px1 - pd * 3, py1 - 2 - wag, fL); put(g, px1 - pd * 4, py1 - 3 - wag, fM);
          // head, perky ears & eye
          rect(g, px1 + pd * 2 - 1, py1 - 5, 3, 3, fL);
          put(g, px1 + pd * 2 - 1, py1 - 6, fD); put(g, px1 + pd * 2 + 1, py1 - 6, fD);
          put(g, px1 + pd * 2, py1 - 4, ink);
          // crisp white rolled newspaper held proudly in its mouth!
          rect(g, px1 + pd * 3, py1 - 3, 3, 2, PAPER[3]);
          put(g, px1 + pd * 4, py1 - 3, hx('#d8343c')); // red paper band
        }

        if (flip) flipX(g);
        const tw = tw3(word), sx = Math.round(n / 2 - tw / 2) + (flip ? 1 : 0);
        text3((x, y) => put(g, x, y, mix(hx('#f4e2a8'), SUN, 0.2)), word, sx, FAS0 + 1);
      };
    },
  });

  // =========================================================================
  // 3. STREET ARTIST
  // =========================================================================
  const SA_DAYS = {
    'Sunny':       { pave: '#2a2c3e #3c3f52 #525466 #686a7a #807f8e', wall: '#5a4a44 #7a665a #9a8470 #bca488', sun: '#ffe0a8', amb: '#3a4a7a', lit: 0.12, lantern: false },
    'Golden Hour': { pave: '#2c2234 #3e3048 #52425c #685470 #826a86', wall: '#5e3a3c #82524a #a66e5c #cc9270', sun: '#ffa864', amb: '#3c2e60', lit: 0.18, lantern: false },
    'Overcast':    { pave: '#2e333c #40464f #545a63 #686e77 #7c828a', wall: '#4e4c50 #66646a #807e84 #9a989c', sun: '#e8ecf0', amb: '#4a5468', lit: 0.04, lantern: false },
    'Lantern Dusk':{ pave: '#101222 #181c32 #242a46 #323a5c #444e74', wall: '#1e1c2e #302c46 #444060 #5e587e', sun: '#ffb454', amb: '#1a2048', lit: 0.08, lantern: true },
    'Spring Petals':{ pave: '#2c2e40 #404458 #565a6e #6e7286 #868a9c', wall: '#66524e #887068 #aa8e82 #ccae9c', sun: '#ffe6c0', amb: '#465282', lit: 0.14, lantern: false },
  };
  // [sky, sun, sunrim, sea, crest, sand, grass, petal, centre, stem, frame]
  const SA_CHALKS = {
    Bright: ['#8ccaf0', '#ffe25a', '#ff9a3a', '#3a86d8', '#d4f2ff', '#f4d488', '#7ccc5a', '#ff6a9a', '#ffd23a', '#4aa84a', '#f6f2e6'],
    Pastel: ['#b4dcf2', '#fff09a', '#ffc080', '#7ab0e4', '#eef8ff', '#f8e4b0', '#a8dc90', '#ffa8c8', '#ffe07a', '#78c078', '#fcfaf2'],
    Sunset: ['#f4b0a0', '#ffd860', '#ff7a4a', '#6a6ad0', '#ffd8e0', '#f0c890', '#8ac070', '#e070c0', '#ffcc40', '#58a058', '#fff2e0'],
    Jewel:  ['#5ca8e8', '#ffd440', '#f07030', '#2460b8', '#c8ecff', '#e8be6a', '#46b068', '#f04a84', '#ffe050', '#2c8850', '#f4f0e0'],
  };
  const CATS = [['#f09040', '#b8602a', '#fff0d8'], ['#f4f2ea', '#b8bcc8', '#ffd0d8'], ['#a8a8b8', '#6a6a7c', '#f4f2ea']];

  // --- Legendary 1: Street Artist · Lightcycle Trace (Tron-like · Lightcycle Grid) ---
  function makeArtistLightcycle(leg, g) {
    const { n, d } = g, LR = leg.R;
    const gridK = T(g, 'Grid Polarity', wpick(LR, [['Cyan & Amber', 4], ['Cyan & Magenta', 3], ['Amber & Ice', 3]]));
    const circK = T(g, 'Circuit Mural', wpick(LR, [['Lightcycle Duel', 4], ['Identity Disc', 3], ['Recognizer Arch', 3]]));
    const horK  = T(g, 'Horizon', wpick(LR, [['Vector Peaks', 4], ['Portal Beam', 3], ['Data Spires', 3]]));
    const seed = LR.int(1, 9999);
    const GRIDS = {
      'Cyan & Amber':   { a: pal('#072438 #126aa4 #28d2ff #c0f8ff'), b: pal('#4a1c06 #b84a0e #ff9a20 #ffec98') },
      'Cyan & Magenta': { a: pal('#072438 #126aa4 #28d2ff #c0f8ff'), b: pal('#42082e #a81c74 #ff48bc #ffc8ec') },
      'Amber & Ice':    { a: pal('#4a1c06 #b84a0e #ff9a20 #ffec98'), b: pal('#0c2448 #2464c0 #6cb8ff #e4f6ff') },
    };
    const GP = GRIDS[gridK], GA = GP.a, GB = GP.b;
    const VOID = pal('#050714 #090d20 #121834'), ink = hx('#050610');
    const HY = 11, VX = 25;

    // Static pitch-dark obsidian cyber void + glowing perspective grid floor + wireframe horizon
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    for (let y = 0; y < HY; y++) for (let x = 0; x < n; x++) {
      bg[y * n + x] = y > HY - 3 ? VOID[2] : y > HY - 6 ? VOID[1] : VOID[0];
    }
    if (horK === 'Vector Peaks') {
      // Crisp wireframe cyber-mountains along horizon
      const peaks = [[7, 4], [17, 2], [29, 3], [41, 4]];
      for (const [px, py] of peaks) {
        K.thick(B, px - 8, HY, px, py, 1, GA[2]);
        K.thick(B, px, py, px + 8, HY, 1, GB[2]);
        put(B, px, py, WHITE);
      }
    } else if (horK === 'Portal Beam') {
      // Towering central vertical portal beam + monolith blocks
      for (let y = 0; y < HY; y++) {
        bg[y * n + 25] = WHITE; bg[y * n + 24] = GA[3]; bg[y * n + 26] = GA[3];
        bg[y * n + 23] = GA[1]; bg[y * n + 27] = GA[1];
      }
      for (const [mx, mw, mh] of [[6, 5, 7], [15, 4, 5], [32, 4, 6], [39, 6, 8]]) {
        rect(B, mx, HY - mh, mw, mh, VOID[0]);
        for (let y = HY - mh; y < HY; y++) { put(B, mx, y, GB[2]); put(B, mx + mw - 1, y, GA[2]); }
        for (let x = mx; x < mx + mw; x++) put(B, x, HY - mh, GA[3]);
      }
    } else {
      // Data Spires skyline
      for (let x = 2; x < n - 2; x += 6) {
        const sh = 3 + ((K.hash(x, 2, seed) * 7) | 0);
        rect(B, x, HY - sh, 4, sh, VOID[0]);
        for (let y = HY - sh; y < HY; y++) { put(B, x, y, GA[1]); put(B, x + 3, y, GA[2]); }
        put(B, x + 1, HY - sh, GB[3]); put(B, x + 2, HY - sh, GB[3]);
      }
    }
    // Blazing horizon glow line
    for (let x = 0; x < n; x++) {
      bg[HY * n + x] = (x % 4 === 0) ? GA[3] : GA[2];
      bg[(HY - 1) * n + x] = addL(bg[(HY - 1) * n + x], GA[1], 0.5);
    }

    // Razor-crisp 1px perspective Tron grid floor on pitch-dark obsidian void (zero clumping at horizon!)
    const hRows = [14, 18, 23, 29, 36, 44];
    const hSet = new Uint8Array(n);
    for (const r of hRows) hSet[r] = 1;
    const gridDim = mix(VOID[0], GA[1], 0.55), gridNode = mix(VOID[0], GA[2], 0.72);
    for (let y = HY + 1; y < n; y++) {
      const sc = (y - HY + 12) / 48;
      const step = 11;
      for (let x = 0; x < n; x++) {
        const gx0 = (x - VX) / sc + 500, gx1 = (x - 1 - VX) / sc + 500;
        const onV = x > 0 && Math.floor(gx0 / step) !== Math.floor(gx1 / step);
        const onH = hSet[y] === 1;
        if (onH && onV) bg[y * n + x] = gridNode;
        else if (onH || onV) bg[y * n + x] = gridDim;
        else bg[y * n + x] = VOID[0];
      }
    }
    // Pitch-dark recessed mural canvas zone inside perspective grid so glowing neon ribbons pop 10x!
    for (let y = 15; y <= 41; y++) for (let x = 10; x <= 40; x++) {
      bg[y * n + x] = mix(bg[y * n + x], VOID[0], 0.65);
    }

    // Precompute razor neon circuit mural mask (1 = primary neon A, 2 = secondary neon B, 3 = white-hot core)
    const mural = new Uint8Array(n * n), userGrid = new Uint8Array(n * n), ord = [];
    const setP = (x, y, v, kOrd) => {
      const ix = Math.round(x), iy = Math.round(y);
      if (ix < 5 || ix >= n - 5 || iy < 13 || iy >= n - 4) return;
      const idx = iy * n + ix;
      if (v > mural[idx]) {
        if (!mural[idx]) ord.push([kOrd, idx]);
        mural[idx] = v;
      }
    };
    // Crisp glowing neon perspective border around mural zone
    for (let x = 9; x <= 41; x++) { setP(x, 14, 1, x); setP(x, 42, 1, 50 + x); }
    for (let y = 14; y <= 42; y++) { setP(9, y, 1, 100 + y); setP(41, y, 1, 150 + y); }

    if (circK === 'Lightcycle Duel') {
      // Iconic Tron Lightcycle Duel: razor 90-degree cyan & amber hard-light ribbons + crisp glowing lightcycle silhouettes!
      const pathA = [[12, 39], [12, 23], [22, 23], [22, 31], [31, 31], [31, 20]];
      const pathB = [[38, 39], [38, 27], [28, 27], [28, 36], [17, 36], [17, 19]];
      const tracePath = (pts, col, baseO) => {
        let s = baseO;
        for (let k = 0; k < pts.length - 1; k++) {
          const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let q = 0; q <= st; q++) {
            const x = x0 + (x1 - x0) * q / st, y = y0 + (y1 - y0) * q / st;
            setP(x, y, col, s++);
            if (x1 === x0) setP(x + 1, y, col, s); else setP(x, y + 1, col, s);
          }
        }
        const [ex, ey] = pts[pts.length - 1];
        // Sleek pixel lightcycle (twin glowing wheels + arched white-hot cockpit!)
        setP(ex, ey - 2, 3, s + 10); setP(ex + 1, ey - 2, 3, s + 11);
        setP(ex - 1, ey - 1, col, s + 12); setP(ex, ey - 1, 3, s + 13); setP(ex + 1, ey - 1, 3, s + 14); setP(ex + 2, ey - 1, col, s + 15);
        setP(ex - 1, ey, 3, s + 16); setP(ex + 2, ey, 3, s + 17);
      };
      tracePath(pathA, 1, 200);
      tracePath(pathB, 2, 400);
    } else if (circK === 'Identity Disc') {
      // Iconic concentric segmented Tron Identity Disc with vector crosshairs
      const CX = 25, CY = 28;
      for (let y = 15; y <= 41; y++) for (let x = 11; x <= 39; x++) {
        const dx = x - CX, dy = y - CY, r = hyp(dx, dy), a = Math.atan2(dy, dx);
        const ordK = Math.floor(r * 10) + Math.floor((a + Math.PI) * 15);
        if (Math.abs(r - 12.0) < 0.95) setP(x, y, 3, 200 + ordK);
        else if (Math.abs(r - 9.0) < 0.9) setP(x, y, Math.cos(a * 4) > -0.2 ? 1 : 2, 300 + ordK);
        else if (Math.abs(r - 5.5) < 0.85) setP(x, y, 2, 400 + ordK);
        else if (r < 2.8) setP(x, y, r > 1.7 ? 1 : 3, 500 + ordK);
        else if ((Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6) && r > 3.2 && r < 11.5) setP(x, y, 1, 550 + ordK);
      }
    } else {
      // Recognizer Arch: monumental neon wireframe gate + floating geometric prism!
      for (let x = 14; x <= 36; x++) { setP(x, 17, 2, 200 + x); setP(x, 18, 3, 200 + x); setP(x, 21, 1, 250 + x); }
      for (let y = 17; y <= 39; y++) {
        setP(14, y, 2, 300 + y); setP(15, y, 3, 300 + y); setP(18, y, 1, 350 + y);
        setP(36, y, 2, 400 + y); setP(35, y, 3, 400 + y); setP(32, y, 1, 450 + y);
      }
      // Floating wireframe diamond prism at center
      for (let q = 0; q <= 6; q++) {
        setP(25 - q, 24 + q, 1, 500 + q); setP(25 + q, 24 + q, 1, 500 + q);
        setP(25 - q, 36 - q, 2, 520 + q); setP(25 + q, 36 - q, 2, 520 + q);
      }
      for (let q = -4; q <= 4; q++) setP(25 + q, 30, 3, 560 + q);
    }
    ord.sort((a, b) => a[0] - b[0]);
    const order = Int32Array.from(ord.map(q => q[1]));
    const N = order.length;

    // Bake soft neon reflection onto the obsidian grid around mural pixels
    for (let k = 0; k < N; k++) {
      const i = order[k], x = i % n, y = (i / n) | 0, col = mural[i] === 2 ? GB[1] : GA[1];
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < n && ny > HY && ny < n && !mural[ny * n + nx]) {
          bg[ny * n + nx] = addL(bg[ny * n + nx], col, 0.25);
        }
      }
    }

    const L = K.layer(n);
    const bursts = [];
    let tapN = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        tapN++;
        const tx = Math.round(clamp(tp.x * n, 3, n - 4)), ty = Math.round(clamp(tp.y * n, HY + 2, n - 4));
        const col = (tapN & 1) ? 1 : 2;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) userGrid[(ty + dy) * n + (tx + dx)] = (dx === 0 && dy === 0) ? 3 : col;
        }
        bursts.push({ x: tx, y: ty, t0: t, c: col });
        if (bursts.length > 8) bursts.shift();
      }
      if (g.input.down && g.input.inside) {
        const ix = Math.round(clamp(g.input.x * n, 2, n - 3)), iy = Math.round(clamp(g.input.y * n, HY + 2, n - 3));
        const col = (Math.floor(t * 2) & 1) ? 1 : 2;
        userGrid[iy * n + ix] = 3;
        userGrid[iy * n + ix + 1] = col; userGrid[(iy + 1) * n + ix] = col;
      }

      d.set(bg);

      // Animated data-pulses racing horizontally along perspective grid rows
      for (let r = 0; r < 3; r++) {
        const ry = hRows[1 + r * 2], rx = Math.round(((t * (18 + r * 7) * (r & 1 ? -1 : 1) + r * 15) % n + n) % n);
        put(g, rx, ry, WHITE);
        put(g, (rx + (r & 1 ? 1 : -1) + n) % n, ry, r & 1 ? GB[3] : GA[3]);
      }

      // Progressive hard-light mural trace (stays 84%..100% illuminated for crisp thumbnails!)
      const prog = 0.84 + 0.16 * ease(frac((t + 8) / 14) * 1.5);
      const shown = Math.floor(N * clamp(prog, 0, 1));
      const pulsePhase = t * 5.2;
      for (let k = 0; k < shown; k++) {
        const i = order[k], v = mural[i];
        const wave = Math.sin(pulsePhase - k * 0.12);
        d[i] = v === 3 ? (wave > 0.3 ? WHITE : GA[3]) : v === 2 ? (wave > 0.65 ? WHITE : wave > 0 ? GB[3] : GB[2]) : (wave > 0.65 ? WHITE : wave > 0 ? GA[3] : GA[2]);
      }
      // Glowing laser-trace spark at leading edge
      if (shown > 0 && shown < N) {
        const li = order[shown - 1], lx = li % n, ly = (li / n) | 0;
        put(g, lx, ly, WHITE); put(g, lx + 1, ly, GA[3]); put(g, lx - 1, ly, GB[3]);
      }
      // Player-drawn hard-light ribbon trails
      for (let i = (HY + 1) * n; i < n * n; i++) {
        const v = userGrid[i]; if (!v) continue;
        d[i] = v === 3 ? WHITE : v === 2 ? GB[3] : GA[3];
      }

      // Lower-right glowing identity-disc palette pads on the grid
      rect(g, 37, 44, 8, 4, VOID[1]);
      for (let x = 37; x < 45; x++) { put(g, x, 44, GA[2]); put(g, x, 47, GB[2]); }
      put(g, 39, 45, GA[3]); put(g, 40, 45, WHITE); put(g, 42, 46, GB[3]); put(g, 43, 46, WHITE);

      // Sleek Obsidian Tron-Suited Cyber Artist crouched at lower-left with razor neon seams!
      const ax = 7, ay = 44, sw = Math.sin(t * 3.6) * 1.6;
      K.ell(L, ax, ay - 3, 3.6, 4.2, VOID[1]);
      // Blazing circuit line down back & shoulder
      for (let y = ay - 6; y <= ay; y++) put(L, ax + 3, y, GA[3]);
      for (let y = ay - 5; y <= ay - 1; y++) put(L, ax - 1, y, GB[2]);
      // Sleek cyber-helmet with glowing visor
      K.ell(L, ax + 1, ay - 9, 3.0, 3.2, (x, y, nx, ny) => nx > 0.4 ? GA[3] : VOID[1]);
      rect(L, ax + 1, ay - 9, 3, 1, WHITE);
      // Reaching arm wielding a blazing hard-light stylus!
      limb(L, ax + 2, ay - 5, ax + 8 + sw, ay - 4, VOID[2], 2);
      put(L, ax + 5, ay - 5, GA[2]);
      put(L, Math.round(ax + 9 + sw), ay - 4, WHITE);
      put(L, Math.round(ax + 10 + sw), ay - 4, GB[3]);
      commitRows(g, L, ink, 31, 49);

      // Tap derez diamond shockwaves
      for (const b of bursts) {
        const age = t - b.t0; if (age > 0.75) continue;
        const r = Math.round(1 + age * 11), col = b.c === 2 ? GB[3] : GA[3];
        for (let q = -r; q <= r; q++) {
          const dy = r - Math.abs(q);
          put(g, b.x + q, b.y - dy, col); put(g, b.x + q, b.y + dy, col);
        }
        put(g, b.x, b.y, WHITE);
      }
    };
  }

  // --- Legendary 2: Street Artist · Bioluminescent Ink ---
  function makeArtistBiolum(leg, g) {
    const { n, d } = g, LR = leg.R;
    const glowK  = T(g, 'Glow', wpick(LR, [['Abyssal Cyan', 4], ['Aurora Violet', 3], ['Solar Amber', 3]]));
    const spirK  = T(g, 'Spirit', wpick(LR, [['Spirit Fox', 4], ['Deep Jellyfish', 3], ['Astral Stag', 3]]));
    const sporeK = T(g, 'Spores', wpick(LR, [['Rising Embers', 4], ['Orbiting Motes', 3], ['Rain Ripples', 3]]));
    const seed = LR.int(1, 9999);
    const GLOWS = {
      'Abyssal Cyan':  { a: pal('#082a3c #126c94 #28c0ea #a8f4ff'), b: pal('#141e4e #2a48a8 #5c8cff #cce0ff') },
      'Aurora Violet': { a: pal('#2a0e44 #6824a2 #b654f4 #eac4ff'), b: pal('#0e2a4a #2068a8 #48b8f0 #c2eeff') },
      'Solar Amber':   { a: pal('#441c08 #a24812 #f49824 #ffea9c'), b: pal('#3e1022 #982648 #ee5a78 #ffc0cc') },
    };
    const GP = GLOWS[glowK], GA = GP.a, GB = GP.b;
    const STONE = pal('#050814 #0b1022 #141c36 #202c4e'), ink = hx('#050712');
    const bg = new Uint32Array(n * n), inkMap = new Uint8Array(n * n), userInk = new Uint8Array(n * n);

    // Midnight wet flagstones
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (y < 7) bg[y * n + x] = (x % 8 === 0 || y === 6) ? STONE[0] : STONE[1];
      else {
        const jt = y % 6 === 0 || (x + ((y / 6 | 0) & 1) * 4) % 9 === 0;
        bg[y * n + x] = jt ? STONE[0] : (K.hash(x / 9 | 0, y / 6 | 0, seed) < 0.3 ? STONE[1] : STONE[2]);
      }
    }
    // Precompute luminous spirit mural mask (1 = secondary glow, 2 = primary glow, 3 = bright core)
    const setM = (x, y, v) => {
      const ix = Math.round(x), iy = Math.round(y);
      if (ix >= 4 && ix < n - 4 && iy >= 9 && iy < n - 4 && v > inkMap[iy * n + ix]) inkMap[iy * n + ix] = v;
    };
    // Luminous rectangular rune border
    for (let x = 8; x <= 42; x++) { setM(x, 11, 1); setM(x, 42, 1); }
    for (let y = 11; y <= 42; y++) { setM(8, y, 1); setM(42, y, 1); }
    if (spirK === 'Spirit Fox') {
      // Glowing curled nine-tail spirit fox
      for (let y = 16; y <= 38; y++) for (let x = 12; x <= 38; x++) {
        const body = hyp((x - 24) / 6.5, (y - 30) / 5.5) < 1;
        const headF = hyp((x - 20) / 4.2, (y - 21) / 3.8) < 1;
        const earL = y >= 14 && y <= 19 && Math.abs(x - 17) < (y - 13) * 0.45;
        const earR = y >= 14 && y <= 19 && Math.abs(x - 23) < (y - 13) * 0.45;
        const tail1 = Math.abs(hyp((x - 31) / 6.5, (y - 26) / 8) - 0.85) < 0.25 && x > 26;
        const tail2 = Math.abs(hyp((x - 33) / 7, (y - 22) / 6) - 0.82) < 0.22 && x > 28;
        if (headF || earL || earR) setM(x, y, 2);
        if (body) setM(x, y, hyp((x - 24) / 4, (y - 30) / 3.2) < 1 ? 3 : 2);
        if (tail1 || tail2) setM(x, y, 1);
      }
      setM(19, 21, 3); setM(22, 21, 3);
    } else if (spirK === 'Deep Jellyfish') {
      // Luminous abyssal jellyfish bell + undulating tentacles
      for (let y = 13; y <= 26; y++) for (let x = 14; x <= 36; x++) {
        const dJ = hyp((x - 25) / 9.5, (y - 24) / 10);
        if (dJ < 1 && y < 25) setM(x, y, dJ > 0.78 ? 3 : dJ < 0.5 ? 1 : 2);
      }
      for (const tx of [18, 22, 25, 28, 32]) {
        for (let y = 25; y <= 39; y++) {
          const sx = tx + Math.sin(y * 0.5 + tx) * 1.8;
          setM(sx, y, y < 32 ? 2 : 1);
        }
      }
    } else {
      // Astral Stag head with branching glowing antlers
      for (let y = 24; y <= 39; y++) for (let x = 18; x <= 32; x++) {
        if (hyp((x - 25) / 4.2, (y - 32) / 6.5) < 1) setM(x, y, hyp((x - 25) / 2, (y - 31) / 3) < 1 ? 3 : 2);
      }
      for (const sgn of [-1, 1]) {
        for (let q = 0; q < 10; q++) {
          setM(25 + sgn * (3 + q * 1.1), 26 - q * 1.1, 2);
          if (q > 3 && q < 8) setM(25 + sgn * (4 + q * 0.5), 24 - q * 1.3, 1);
        }
      }
      setM(25, 17, 3); setM(24, 18, 3); setM(26, 18, 3);
    }

    // Bake soft bioluminescent ambient glow onto surrounding wet midnight stones
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (inkMap[y * n + x]) continue;
      let near = 0;
      for (let dy = -3; dy <= 3; dy += 2) for (let dx = -3; dx <= 3; dx += 2) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < n && ny >= 0 && ny < n && inkMap[ny * n + nx]) near++;
      }
      if (near) bg[y * n + x] = addL(bg[y * n + x], GA[1], Math.min(0.45, near * 0.08));
    }

    const ripples = [];
    const motes = Array.from({ length: 16 }, (_, k) => ({ x: 9 + K.hash(k, 1, seed) * 32, y: 12 + K.hash(k, 2, seed) * 28, ph: K.hash(k, 3, seed) * TAU }));
    const L = K.layer(n);

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = Math.round(clamp(tp.x * n, 3, n - 4)), ty = Math.round(clamp(tp.y * n, 8, n - 4));
        ripples.push({ x: tx, y: ty, t0: t });
        if (ripples.length > 8) ripples.shift();
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) userInk[(ty + dy) * n + (tx + dx)] = (dx === 0 && dy === 0) ? 3 : 2;
        }
      }
      if (g.input.down && g.input.inside) {
        const ix = Math.round(clamp(g.input.x * n, 2, n - 3)), iy = Math.round(clamp(g.input.y * n, 8, n - 3));
        userInk[iy * n + ix] = 3;
        userInk[iy * n + ix + 1] = 2; userInk[(iy + 1) * n + ix] = 2;
      }

      d.set(bg);
      // Pulsing luminous mural + flowing energy wave
      for (let y = 8; y < n - 2; y++) {
        const row = y * n;
        for (let x = 3; x < n - 3; x++) {
          const i = row + x, v = Math.max(inkMap[i], userInk[i]);
          if (!v) continue;
          const wave = 0.5 + 0.5 * Math.sin(t * 3.2 - hyp(x - 25, y - 26) * 0.35);
          d[i] = v === 3 ? (wave > 0.6 ? WHITE : GA[3]) : v === 2 ? (wave > 0.7 ? GA[3] : GA[2]) : (wave > 0.65 ? GB[3] : GB[2]);
        }
      }

      // Spores / Orbiting motes / Glowing rain ripples
      if (sporeK === 'Rising Embers') {
        for (const m of motes) {
          const mx = Math.round(m.x + Math.sin(t * 2 + m.ph) * 2), my = Math.round(42 - ((t * 5 + m.y) % 34));
          put(g, mx, my, Math.sin(t * 5 + m.ph) > 0 ? GA[3] : GB[3]);
        }
      } else if (sporeK === 'Orbiting Motes') {
        for (let k = 0; k < 10; k++) {
          const th = t * 1.1 + k * TAU / 10, rad = 11 + (k & 1) * 5;
          const mx = Math.round(25 + Math.cos(th) * rad), my = Math.round(26 + Math.sin(th) * rad * 0.85);
          put(g, mx, my, k & 1 ? GA[3] : WHITE);
        }
      } else {
        for (let k = 0; k < 5; k++) {
          const a = frac(t * 0.6 + k * 0.2), rx = Math.round(10 + K.hash(Math.floor(t * 0.6 + k * 0.2), k, seed) * 30), ry = Math.round(12 + K.hash(k, Math.floor(t * 0.6 + k * 0.2), seed) * 28);
          const rad = 1 + a * 5;
          for (let q = 0; q < 12; q++) {
            const th = q * TAU / 12, px = Math.round(rx + Math.cos(th) * rad), py = Math.round(ry + Math.sin(th) * rad);
            if (px > 1 && px < n - 2 && py > 7 && py < n - 2) d[py * n + px] = addL(d[py * n + px], GA[2], (1 - a) * 0.7);
          }
        }
      }

      // Hooded night artist crouched on lower-left with glowing ink vials!
      const ax = 7, ay = 44;
      rect(g, 38, 43, 2, 4, GA[3]); rect(g, 41, 44, 2, 3, GB[3]);
      K.ell(L, ax, ay - 3, 3.5, 4.2, STONE[1]);
      for (let y = ay - 6; y <= ay; y++) put(L, ax + 3, y, GA[2]);
      K.ell(L, ax + 1, ay - 9, 3, 3.2, (x, y, nx, ny) => nx > 0.45 ? GA[2] : STONE[1]);
      put(L, ax + 3, ay - 9, GA[3]);
      const sw = Math.sin(t * 3.5) * 1.6;
      limb(L, ax + 2, ay - 5, ax + 8 + sw, ay - 4, STONE[2], 2);
      put(L, Math.round(ax + 9 + sw), ay - 4, WHITE);
      commitRows(g, L, ink, 31, 49);

      // Tap bioluminescent shockwave rings
      for (const rg of ripples) {
        const age = t - rg.t0; if (age > 1.0) continue;
        const rad = 1 + age * 14;
        for (let a = 0; a < 18; a++) {
          const th = a * TAU / 18, px = Math.round(rg.x + Math.cos(th) * rad), py = Math.round(rg.y + Math.sin(th) * rad);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], GA[3], (1 - age) * 0.85);
        }
      }
    };
  }

  // --- Legendary 3: Street Artist · Golden Sand Mandala ---
  function makeArtistMandala(leg, g) {
    const { n, d } = g, LR = leg.R;
    const pigK = T(g, 'Pigments', wpick(LR, [['Lapis & Gold', 4], ['Vermilion & Jade', 3], ['Saffron & Plum', 3]]));
    const geoK = T(g, 'Geometry', wpick(LR, [['Eight-Petal Lotus', 4], ['Sacred Compass', 3], ['Sun Wheel', 3]]));
    const crtK = T(g, 'Courtyard', wpick(LR, [['Terracotta', 4], ['Sandstone', 3], ['Basalt Slate', 3]]));
    const seed = LR.int(1, 9999);
    const PIGS = {
      'Lapis & Gold':     [hx('#1e4498'), hx('#3874d8'), hx('#f4c43a'), hx('#d83c34'), hx('#fff2b8'), hx('#28a49c')],
      'Vermilion & Jade': [hx('#b82820'), hx('#ec5c38'), hx('#248c68'), hx('#f4c842'), hx('#fff0b4'), hx('#50c49a')],
      'Saffron & Plum':   [hx('#c86814'), hx('#f4b42c'), hx('#682468'), hx('#b84ca0'), hx('#fff4be'), hx('#e8544c')],
    };
    const COURTS = {
      'Terracotta': pal('#2c120c #502218 #743828 #98523c'),
      'Sandstone':  pal('#362414 #5e4226 #88643e #b28a5c'),
      'Basalt Slate': pal('#14161e #242834 #383e4e #525a6e'),
    };
    const P2 = PIGS[pigK], C2 = COURTS[crtK], GOLD = hx('#ffe27a'), ink = hx('#180c0a');
    const bg = new Uint32Array(n * n), sand = new Uint32Array(n * n), userSand = new Uint32Array(n * n);
    const CX = 25, CY = 25, MR = 18.5;

    // Carved temple courtyard stone tiles & corner oil lamps
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const border = x < 3 || x >= n - 3 || y < 3 || y >= n - 3;
      const jt = y % 8 === 0 || x % 8 === 0;
      bg[y * n + x] = border ? ((x + y) & 1 ? C2[0] : C2[1]) : jt ? C2[0] : (K.hash(x >> 3, y >> 3, seed) < 0.35 ? C2[1] : C2[2]);
    }
    const lamps = [[5, 5], [44, 5], [5, 44], [44, 44]];
    for (const [lx, ly] of lamps) {
      for (let y = ly - 5; y <= ly + 5; y++) for (let x = lx - 5; x <= lx + 5; x++) {
        if (x < 0 || x >= n || y < 0 || y >= n) continue;
        const dd = hyp(x - lx, y - ly);
        if (dd < 5.5) bg[y * n + x] = addL(bg[y * n + x], GOLD, (1 - dd / 5.5) * 0.38);
      }
    }

    // Precompute 8-fold radial sand mandala + outward pour order
    const ord = [];
    for (let y = 6; y <= 44; y++) for (let x = 6; x <= 44; x++) {
      const dx = x - CX, dy = y - CY, r = hyp(dx, dy);
      if (r > MR) continue;
      const a = Math.atan2(dy, dx), idx = y * n + x;
      let col = 0;
      if (geoK === 'Eight-Petal Lotus') {
        const pet = Math.cos(a * 8), pet4 = Math.cos(a * 4);
        if (r < 3.2) col = P2[4];
        else if (r < 7.5 + pet * 1.8) col = r < 5.2 ? P2[2] : P2[3];
        else if (r < 12.8 + pet4 * 2.2) col = ((Math.floor((a + Math.PI) / (TAU / 8)) & 1) ? P2[0] : P2[1]);
        else if (r < 16.5 + pet * 1.4) col = r > 15.6 ? P2[4] : P2[5];
        else col = P2[2];
      } else if (geoK === 'Sacred Compass') {
        const sq = Math.max(Math.abs(dx), Math.abs(dy)), dia = (Math.abs(dx) + Math.abs(dy)) * 0.72;
        if (r < 3.5) col = P2[4];
        else if (Math.abs(sq - 13.5) < 1.2) col = P2[2];
        else if (dia < 11.5) col = dia < 7 ? P2[3] : P2[0];
        else if (sq < 13.5) col = P2[1];
        else col = (Math.cos(a * 8) > 0) ? P2[5] : P2[2];
      } else {
        // Sun Wheel: 12 golden rays & concentric mineral rings
        const ray = Math.cos(a * 12) > 0.25;
        if (r < 3.5) col = P2[4];
        else if (r < 7) col = P2[2];
        else if (r < 13) col = ray ? P2[2] : P2[0];
        else if (r < 16.2) col = ray ? P2[3] : P2[5];
        else col = P2[4];
      }
      if (K.hash(x, y, seed) < 0.14) col = mix(col, P2[4], 0.35);
      sand[idx] = col;
      ord.push([Math.floor(r * 2) * 100 + Math.floor((a + Math.PI) * 10), idx]);
    }
    ord.sort((a, b) => a[0] - b[0]);
    const order = Int32Array.from(ord.map(q => q[1]));
    const N = order.length;

    const plotSym = (x, y, col) => {
      const dx = x - CX, dy = y - CY;
      for (const [sx, sy] of [[dx, dy], [-dx, dy], [dx, -dy], [-dx, -dy], [dy, dx], [-dy, dx], [dy, -dx], [-dy, -dx]]) {
        const px = Math.round(CX + sx), py = Math.round(CY + sy);
        if (px >= 4 && px < n - 4 && py >= 4 && py < n - 4) userSand[py * n + px] = col;
      }
    };
    const sparkles = [], L = K.layer(n);
    let tapN = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        tapN++;
        const tx = Math.round(clamp(tp.x * n, 5, n - 6)), ty = Math.round(clamp(tp.y * n, 5, n - 6));
        const col = P2[tapN % P2.length];
        plotSym(tx, ty, P2[4]); plotSym(tx + 1, ty, col); plotSym(tx, ty + 1, col);
        sparkles.push({ x: tx, y: ty, t0: t });
        if (sparkles.length > 8) sparkles.shift();
      }
      if (g.input.down && g.input.inside) {
        const ix = Math.round(clamp(g.input.x * n, 5, n - 6)), iy = Math.round(clamp(g.input.y * n, 5, n - 6));
        plotSym(ix, iy, P2[Math.floor(t * 5) % P2.length]);
      }

      d.set(bg);
      // Outward pouring animation (always 84%..100% rich in thumbnail, with shimmering golden dust)
      const ph = frac((t + 12) / 22);
      const shown = Math.floor(N * clamp(0.84 + 0.16 * Math.min(1, ph * 2.2), 0, 1));
      for (let k = 0; k < shown; k++) {
        const i = order[k];
        let c = sand[i];
        if (((i + Math.floor(t * 6)) % 37) === 0) c = addL(c, GOLD, 0.35);
        d[i] = c;
      }
      for (let i = 0; i < n * n; i++) if (userSand[i]) d[i] = userSand[i];

      // Flickering brass corner oil lamps
      for (let k = 0; k < lamps.length; k++) {
        const [lx, ly] = lamps[k], flick = Math.sin(t * 11 + k * 2) > 0 ? 1 : 0;
        rect(g, lx - 1, ly, 3, 2, hx('#9a6820'));
        put(g, lx, ly - 1, flick ? WHITE : GOLD);
        put(g, lx, ly - 2, flick ? GOLD : hx('#f08a28'));
      }

      // Seated robed temple artisan with crisp outline pouring sand from brass chak-pur funnel!
      const px = 9, py = 43, sw = Math.sin(t * 2.4) * 1.4;
      K.ell(L, px, py - 2, 3.6, 3.4, (x, y, nx, ny) => nx < 0 ? P2[1] : P2[0]);
      for (let y = py - 5; y <= py; y++) put(L, px + 2, y, P2[2]);
      head(L, px + 0.5, py - 7.2, { rx: 2.3, ry: 2.4, skin: SKINS[1], hair: HAIRS[1], lv: [0.5, -0.5, 0.6], ink, look: 0.9, eyes: 'open' });
      limb(L, px + 2, py - 4, px + 7 + sw, py - 6, P2[2], 1);
      K.thick(L, px + 6 + sw, py - 6, px + 10 + sw, py - 7, 1, GOLD);
      put(L, Math.round(px + 11 + sw), py - 6, P2[4]);
      commitRows(g, L, ink, 31, 48);

      // Golden drifting dust motes across the mandala
      for (let k = 0; k < 10; k++) {
        const gx = Math.round(((K.hash(k, 1, seed) * n + t * 7) % (n - 6) + (n - 6)) % (n - 6)) + 3;
        const gy = Math.round(((K.hash(k, 2, seed) * n + Math.sin(t * 2 + k) * 2) % (n - 6) + (n - 6)) % (n - 6)) + 3;
        put(g, gx, gy, GOLD);
      }
      for (const sp of sparkles) {
        const age = t - sp.t0; if (age > 0.7) continue;
        put(g, sp.x, sp.y, WHITE);
      }
    };
  }

  add({
    name: 'Street Artist', countTraits: ["Light","Chalk","Pavement","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap on the pavement to stamp colourful chalk blossoms & drop a coin (tap the top wall to summon/clear rain); hold & drag to draw your own chalk strokes right onto the flagstones!',
    recipe: 'A pavement artist kneeling beside a big chalk mural — a seaside cat, a lighthouse cove, a koi pond, a balloon meadow, or a cosmic whale — filling it in stroke by stroke while a watcher stops by, until rain washes the colours down the flagstones and a new picture begins. Tap to stamp chalk stars or summon rain; hold and drag to draw on the pavement yourself.',
    make(R, U, g) {
      const leg = legOf(g, 'Street Artist', ['Lightcycle Trace', 'Bioluminescent Ink', 'Golden Sand Mandala']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeArtistLightcycle(leg, g);
        if (leg.id === 1) return makeArtistBiolum(leg, g);
        return makeArtistMandala(leg, g);
      }

      const { n, d } = g;
      const artK   = T(g, 'Artwork', choose(g, R, 'Seaside Cat', [['Seaside Cat', 30], ['Lighthouse Cove', 24], ['Koi Pond', 20], ['Balloon Meadow', 16], ['Cosmic Whale', 10]]));
      const dayK   = T(g, 'Light', choose(g, R, 'Sunny', [['Sunny', 32], ['Golden Hour', 26], ['Overcast', 20], ['Lantern Dusk', 14], ['Spring Petals', 8]]));
      const chalkK = T(g, 'Chalk', choose(g, R, 'Bright', [['Bright', 38], ['Pastel', 28], ['Sunset', 22], ['Jewel', 12]]));
      const paveK  = T(g, 'Pavement', choose(g, R, 'Flagstones', [['Flagstones', 38], ['Cobble Setts', 28], ['Herringbone', 20], ['Plaza Tile', 14]]));
      const watchK = T(g, 'Watcher', choose(g, R, 'Child & Balloon', [['Child & Balloon', 34], ['Coffee Walker', 26], ['Curious Dog', 22], ['Sketching Fan', 18]]));
      const rf = rareOf(g, 'Street Artist', 'Rainbow Chalk Box', 'Paint Butterfly');
      T(g, 'Rare Find', rf.label);

      const flip = g.home ? (R(), false) : R.bool(0.5);
      const seed = R.int(1, 9999);
      const D = SA_DAYS[dayK], PAVE = pal(D.pave), WALLC = pal(D.wall), SUN = hx(D.sun), AMB = hx(D.amb), CH = SA_CHALKS[chalkK].map(hx);
      const WET = PAVE.map(c => mix(shade(c, 0.62), AMB, 0.25)), ink = hx('#141020');
      const skin = g.home ? (R(), SKINS[3]) : R.pick(SKINS);
      const hair = g.home ? (R(), HAIRS[2]) : R.pick(HAIRS);
      const overalls = g.home ? (R(), pal('#1a2440 #2a3e68 #3e5e90 #6086b0')) : R.pick([
        pal('#1a2440 #2a3e68 #3e5e90 #6086b0'),
        pal('#3a2a1a #5e4428 #86643c #ac8a58'),
        pal('#2a3a22 #405a32 #5c7e48 #7ca266'),
        pal('#361a2c #5a2c48 #824468 #aa668c'),
      ]);
      const umb = g.home ? (R(), pal('#6a1424 #a82034 #dc4450')) : R.pick([
        pal('#6a1424 #a82034 #dc4450'),
        pal('#5a4a08 #b09010 #f0cc3a'),
        pal('#0a3a4a #14708a #3aa8c0'),
      ]);
      const wSkin = R.pick(SKINS), wHair = R.pick(HAIRS);
      const wCoat = R.pick([pal('#2a1a3a #44305e #645088'), pal('#3a1a14 #62301e #8a4a2c'), pal('#14303a #22505e #3a7484')]);
      const balloon = R.pick([pal('#7a0e1a #d02a3a #ff6a6a'), pal('#0e3a7a #2a6ad0 #6aa8ff'), pal('#7a6a0a #e0c020 #fff07a')]);
      const lv = [-0.6, -0.55, 0.6];

      // Precompute wall + perspective pavement (fast, no per-pixel filter allocations!)
      const WALLY = 8, Y0 = 17, Y1 = 42, VX = 25;
      const halfW = y => 15 + (y - Y0) * 0.26;
      const bg = new Uint32Array(n * n), wetBg = new Uint32Array(n * n);
      const rowsY = [WALLY + 1, 11, 14, 18, 23, 29, 36, 44];
      const rowIdx = new Int8Array(n), isRowJt = new Uint8Array(n);
      for (let y = 0; y < n; y++) {
        let r = 0;
        for (let q = 0; q < rowsY.length; q++) { if (rowsY[q] <= y) r = q; if (rowsY[q] === y) isRowJt[y] = 1; }
        rowIdx[y] = r;
      }
      for (let y = 0; y < n; y++) {
        const r = rowIdx[y], scale = (y + 30) / 70, ry2 = rowsY[r], ryNext = rowsY[r + 1] || n;
        const midY = Math.round(ry2 + (ryNext - ry2) * 0.5);
        for (let x = 0; x < n; x++) {
          let c, w;
          if (y < WALLY) {
            const row = y >> 1, mortar = (x + (row & 1) * 4) % 8 === 0 || y % 4 === 3;
            c = mortar ? WALLC[0] : K.hash(x >> 3, row, seed) < 0.2 ? WALLC[1] : WALLC[2];
            if (y === 0 && !mortar) c = WALLC[3];
            w = shade(c, 0.7);
          } else if (y === WALLY) { c = PAVE[0]; w = WET[0]; }
          else {
            let joint = isRowJt[y] === 1;
            const xx = (x - VX) / scale + 200;
            if (paveK === 'Flagstones') {
              const x2 = xx + (r & 1 ? 4.5 : 0);
              joint = joint || Math.floor(x2 / 9) !== Math.floor((x2 - 1 / scale) / 9);
            } else if (paveK === 'Cobble Setts') {
              const x2 = xx + (r & 1 ? 2.25 : 0);
              joint = joint || Math.floor(x2 / 4.5) !== Math.floor((x2 - 1 / scale) / 4.5) || y === midY;
            } else if (paveK === 'Herringbone') {
              const u2 = Math.floor(xx * 0.5) + y, v2 = Math.floor(xx * 0.5) - y;
              joint = (u2 % 5 === 0) || (v2 % 5 === 0);
            } else {
              // Plaza Tile: diamond diagonal paving
              const u2 = Math.floor(xx * 0.42 + y * 0.85), v2 = Math.floor(xx * 0.42 - y * 0.85);
              joint = (u2 % 6 === 0) || (v2 % 6 === 0);
            }
            const tone = K.hash(r, Math.floor(xx / 9), seed) < 0.3 ? 2 : 3;
            c = joint ? PAVE[1] : PAVE[tone]; w = joint ? WET[0] : WET[tone - 1];
            c = addL(c, SUN, D.lit * (y < 14 ? 0.5 : 1));
          }
          bg[y * n + x] = c; wetBg[y * n + x] = w;
        }
      }
      // Drainpipe on wall
      for (let y = 0; y < WALLY; y++) {
        bg[y * n + 6] = WALLC[0]; bg[y * n + 7] = mix(WALLC[3], SUN, 0.2);
        wetBg[y * n + 6] = shade(WALLC[0], 0.7); wetBg[y * n + 7] = shade(WALLC[2], 0.7);
      }
      // Lantern Dusk warm pool beside chalk tin
      if (D.lantern) {
        for (let y = 26; y < n; y++) for (let x = 26; x < n; x++) {
          const dd = hyp(x - 42, y - 41);
          if (dd < 16) bg[y * n + x] = addL(bg[y * n + x], hx('#ffb44c'), (1 - dd / 16) * 0.35);
        }
      }

      // Drawing plane coordinates + precomputed active index list for ultra-fast picture() generation
      const AS = 1.55, cellU = new Float32Array(n * n), cellV = new Float32Array(n * n), inD = new Uint8Array(n * n);
      const dCells = [];
      for (let y = Y0; y <= Y1; y++) {
        const hw = halfW(y);
        for (let x = Math.ceil(VX - hw); x <= Math.floor(VX + hw - 1); x++) {
          const i = y * n + x;
          inD[i] = 1;
          cellU[i] = (x + 0.5 - (VX - hw)) / (2 * hw) * AS;
          cellV[i] = (y + 0.5 - Y0) / (Y1 - Y0 + 1);
          dCells.push(i);
        }
      }
      const edgeMask = new Uint8Array(n * n);
      for (let k = 0; k < dCells.length; k++) {
        const i = dCells[k];
        if (!inD[i - 1] || !inD[i + 1] || !inD[i - n] || !inD[i + n]) edgeMask[i] = 1;
      }

      const ART_CYCLE = ['Seaside Cat', 'Lighthouse Cove', 'Koi Pond', 'Balloon Meadow', 'Cosmic Whale'];
      const artIdx0 = ART_CYCLE.indexOf(artK);

      function picture(c) {
        const h = k => K.hash(c, k, seed), first = c === 0 && g.home;
        const curArt = c === 0 ? artK : ART_CYCLE[(artIdx0 + c) % ART_CYCLE.length];
        const sunL = first ? true : h(1) < 0.5;
        const sx = sunL ? 0.3 : AS - 0.3, sy = 0.2 + h(2) * 0.06, hor = 0.42 + h(3) * 0.06, sea2 = hor + 0.24;
        const catX = first ? AS * 0.36 : (sunL ? AS * (0.58 + h(4) * 0.12) : AS * (0.3 + h(4) * 0.12));
        const flX = catX < AS / 2 ? AS * (0.78 + h(6) * 0.06) : AS * (0.16 + h(6) * 0.06);
        const cat = CATS[first ? 0 : (h(10) * CATS.length) | 0].map(hx);
        const petal = h(11) < 0.5 || first ? CH[7] : mix(CH[7], CH[1], 0.5);
        const el = new Uint8Array(n * n), col = new Uint32Array(n * n);

        for (let ci2 = 0; ci2 < dCells.length; ci2++) {
          const i = dCells[ci2];
          const px = cellU[i], py = cellV[i], x = i % n, y = (i / n) | 0, hh = K.hash(x, y, seed + c);
          if (edgeMask[i]) { el[i] = 20; col[i] = CH[10]; continue; }

          let e = 1, cc = hh < 0.5 ? CH[0] : mix(CH[0], WHITE, 0.15);

          if (curArt === 'Lighthouse Cove') {
            // Twilight chalk sky, stars, striped red/white lighthouse on cliff, blazing golden beam, rolling sea!
            cc = py < hor ? mix(hx('#243874'), CH[0], py / hor * 0.6) : CH[3];
            if (py < hor && hh < 0.05) { e = 2; cc = CH[1]; }
            if (py >= hor) {
              e = 4;
              if (((y * 3 + Math.round(Math.sin(px * 14 + y))) % 5 === 0) && hh < 0.85) { e = 5; cc = CH[4]; }
            }
            const lhx = sunL ? 0.42 : AS - 0.42, dir = sunL ? 1 : -1;
            // Golden sweeping light beam
            const bdx = (px - lhx) * dir, bdy = py - 0.28;
            if (bdx > 0.05 && Math.abs(bdy + bdx * 0.08) < bdx * 0.24) { e = 3; cc = mix(CH[1], WHITE, 0.2); }
            // Rocky cliff base
            if (py > hor + 0.05 && Math.abs(px - lhx) < 0.28 + (py - hor) * 0.35) { e = 6; cc = hx('#56586e'); }
            // Red-and-white striped lighthouse tower + lantern dome
            if (py > 0.28 && py < hor + 0.18 && Math.abs(px - lhx) < 0.075 + (py - 0.28) * 0.08) {
              e = 9; cc = (Math.floor(py * 16) & 1) ? CH[7] : CH[10];
            }
            if (py >= 0.2 && py <= 0.29 && Math.abs(px - lhx) < 0.07) { e = 10; cc = py < 0.23 ? CH[7] : CH[1]; }
            // Little sailboat on opposite side
            const bx = AS - lhx;
            if (Math.abs(px - bx) < 0.12 && py > hor + 0.1 && py < hor + 0.17) { e = 8; cc = CH[2]; }
            if (px > bx && px < bx + 0.12 && py < hor + 0.1 && py > hor - 0.08 && (px - bx) < (py - (hor - 0.08)) * 0.7) { e = 8; cc = CH[10]; }
          } else if (curArt === 'Koi Pond') {
            // Shimmering turquoise pond with concentric ripples, two curved koi fish, lily pads & pink lotus!
            e = 4; cc = mix(CH[3], hx('#1c8c9c'), 0.55);
            const rRip = hyp(px - AS * 0.5, py - 0.5);
            if (Math.abs(frac(rRip * 4.5) - 0.5) < 0.09) { e = 5; cc = CH[4]; }
            // Lily pads
            for (const [lx, ly, lr] of [[0.28, 0.24, 0.14], [AS - 0.28, 0.74, 0.15], [0.24, 0.78, 0.11]]) {
              const ld = hyp(px - lx, py - ly), la = Math.atan2(py - ly, px - lx);
              if (ld < lr && Math.abs(la - 0.5) > 0.35) { e = 6; cc = ld > lr - 0.025 ? CH[9] : CH[6]; }
            }
            // Pink lotus blossom on top-left lily pad
            const fd = hyp(px - 0.28, py - 0.24);
            if (fd < 0.08) { e = 12; cc = fd < 0.03 ? CH[1] : CH[7]; }
            // Two swimming Koi fish curving in yin-yang arcs
            for (const [kf, colMain, colSpot] of [[0, CH[2], CH[10]], [1, CH[10], CH[7]]]) {
              const th = Math.atan2(py - 0.5, px - AS * 0.5), kr = hyp(px - AS * 0.5, py - 0.5);
              const th0 = kf ? 0.5 : -2.6, dth = Math.atan2(Math.sin(th - th0), Math.cos(th - th0));
              if (dth > -0.7 && dth < 0.9 && Math.abs(kr - 0.23) < 0.065 * (1 - Math.abs(dth - 0.1) * 0.75)) {
                e = 9; cc = (dth > 0.25 && dth < 0.6) ? colSpot : colMain;
              }
            }
          } else if (curArt === 'Balloon Meadow') {
            // Bright breezy sky, rolling green hills, cozy cottage, 3 colourful hot-air balloons!
            if (py > 0.58 + Math.sin(px * 3.5) * 0.08) { e = 6; cc = py > 0.74 + Math.cos(px * 4) * 0.06 ? CH[9] : CH[6]; }
            // Cozy cottage on hill
            const cx = AS * 0.68, cy = 0.68;
            if (Math.abs(px - cx) < 0.13 && py > cy && py < cy + 0.15) { e = 8; cc = CH[10]; }
            if (py <= cy && py > cy - 0.1 && Math.abs(px - cx) < (py - (cy - 0.1)) * 1.6) { e = 8; cc = CH[7]; }
            if (Math.abs(px - cx) < 0.035 && py > cy + 0.06 && py < cy + 0.15) { e = 9; cc = CH[2]; }
            // Three striped hot-air balloons floating in the sky
            for (const [bx, by, br, bc1, bc2] of [[0.32, 0.26, 0.12, CH[7], CH[1]], [0.78, 0.2, 0.1, CH[3], CH[10]], [1.22, 0.3, 0.11, CH[2], CH[6]]]) {
              const bd = hyp((px - bx) / br, (py - by) / (br * 1.15));
              if (bd < 1) { e = 11; cc = (Math.floor((px - bx + br) * 28) & 1) ? bc1 : bc2; }
              else if (py >= by + br * 1.1 && py < by + br * 1.55 && Math.abs(px - bx) < 0.03) { e = 10; cc = CH[5]; }
            }
          } else if (curArt === 'Cosmic Whale') {
            // Deep indigo cosmic frame, crescent moon, stars, pastel nebula, and a glowing breaching sky-whale!
            cc = mix(hx('#141638'), hx('#322668'), py * 0.75);
            if (hyp(px - AS * 0.5, py - 0.55) < 0.42 && Math.sin(px * 9 + py * 7) > 0.3) { e = 2; cc = mix(CH[7], CH[0], 0.5); }
            if (hh < 0.045) { e = 3; cc = CH[1]; }
            // Crescent moon top-right
            const md = hyp(px - (AS - 0.26), py - 0.22);
            if (md < 0.1 && hyp(px - (AS - 0.21), py - 0.2) > 0.085) { e = 3; cc = CH[1]; }
            // Majestic breaching cosmic whale curving across center
            const wx = px - AS * 0.48, wy = py - (0.54 - wx * wx * 0.45);
            const inBody = Math.abs(wx) < 0.42 && Math.abs(wy) < 0.15 * (1 - wx * 0.9);
            const inTail = wx > 0.32 && wx < 0.52 && Math.abs(wy + 0.04) < (wx - 0.3) * 0.85;
            if (inBody || inTail) { e = 9; cc = wy > 0.05 ? CH[10] : (wx < -0.1 ? CH[0] : CH[3]); }
            if (Math.abs(wx + 0.26) < 0.025 && Math.abs(wy + 0.01) < 0.025) { e = 10; cc = ink; }
            // Stardust spout
            if (wx > -0.35 && wx < -0.15 && py < 0.38 && py > 0.18 && Math.abs(Math.abs(wx + 0.25) - (0.38 - py) * 0.4) < 0.025) { e = 12; cc = CH[4]; }
          } else {
            // Classic Seaside Cat (signature home!)
            const boatOn = !first && h(8) < 0.45, boatX = sunL ? AS * 0.75 : AS * 0.3, grass = !first && h(9) < 0.35;
            const fy = hor + 0.06, fr = 0.1;
            if (py > hor) { e = 4; cc = CH[3]; if (((y * 3 + Math.round(Math.sin(px * 16 + y) * 1.2)) % 5 === 0) && hh < 0.85) { e = 5; cc = CH[4]; } }
            if (py > sea2) { e = 6; cc = grass ? CH[6] : CH[5]; if (hh < 0.25) cc = mix(cc, WHITE, 0.2); }
            const sd = hyp(px - sx, py - sy);
            if (sd < 0.11) { e = 2; cc = sd > 0.075 ? CH[2] : CH[1]; }
            else if (sd > 0.15 && sd < 0.23 && py < hor) {
              const a = Math.atan2(py - sy, px - sx), k = Math.round(a / (TAU / 8));
              if (Math.abs(a - k * TAU / 8) * sd < 0.022) { e = 3; cc = CH[1]; }
            }
            if (py < hor - 0.05 && e === 1) for (const [bx, by] of [[AS - sx + (sunL ? -0.1 : 0.1), 0.16], [AS - sx + (sunL ? 0.08 : -0.08), 0.26]]) {
              const dx = px - bx, dy = py - by;
              if (Math.abs(dx) < 0.07 && Math.abs(dy + Math.abs(dx) * 0.6 - 0.02) < 0.022) { e = 7; cc = CH[10]; }
            }
            if (boatOn) {
              const dx = px - boatX, dy = py - (hor + 0.08);
              if (dy > 0 && dy < 0.05 && Math.abs(dx) < 0.1 - dy) { e = 8; cc = CH[7]; }
              if (dy < 0 && dy > -0.2 && dx > 0 && dx < (dy + 0.2) * 0.5) { e = 8; cc = CH[10]; }
            }
            const cy = sea2 + 0.18, bx = px - catX, by = py - cy, hx2 = px - catX, hy = py - (cy - 0.19);
            const body = hyp(bx / 0.14, by / 0.16) < 1, headC = hyp(hx2 / 0.1, hy / 0.09) < 1;
            const ear = hy < -0.05 && hy > -0.17 && Math.abs(Math.abs(hx2) - 0.065) < (hy + 0.17) * 0.4;
            const tail = Math.abs(hyp(px - (catX + 0.13), py - (cy + 0.02)) - 0.09) < 0.025 && px > catX + 0.11 && py < cy + 0.13;
            if (body || headC || ear || tail) {
              e = 9; cc = cat[0];
              if (body && Math.abs(by + 0.03) < 0.1 && (Math.round(py * 40) % 3 === 0) && Math.abs(bx) > 0.04) cc = cat[1];
              if (ear && Math.abs(Math.abs(hx2) - 0.055) < (hy + 0.15) * 0.12) cc = cat[2];
            }
            if (headC && Math.abs(hy + 0.005) < 0.02 && Math.abs(Math.abs(hx2) - 0.035) < 0.02) { e = 10; cc = ink; }
            if (headC && Math.abs(hy - 0.035) < 0.02 && Math.abs(hx2) < 0.015) { e = 10; cc = hx('#ff7a8a'); }
            const dx = px - flX, stem = Math.abs(dx) < 0.022 && py > fy && py < 0.97, leaf = hyp((px - flX - 0.05) / 0.05, (py - (fy + 0.32)) / 0.025) < 1;
            if (stem || leaf) { e = 11; cc = CH[9]; }
            const fd = hyp(dx, py - fy), fa = Math.atan2(py - fy, dx);
            if ((fd < fr && Math.cos(fa * 6) > -0.2 + (fd / fr) * 0.6) || fd < fr * 0.45) { e = 12; cc = fd < fr * 0.42 ? CH[8] : petal; }
          }
          el[i] = e; col[i] = cc;
        }
        // Dark chalk outline on primary subject so it pops at thumbnail size!
        if (curArt === 'Seaside Cat') {
          for (let ci2 = 0; ci2 < dCells.length; ci2++) {
            const i = dCells[ci2];
            if (el[i] === 9 && (el[i - 1] < 9 || el[i + 1] < 9 || el[i - n] < 9 || el[i + n] < 9 || el[i - 1] > 10 || el[i + 1] > 10)) col[i] = cat[1];
          }
        }
        // Fast single-key integer sort over active dCells only!
        const keys = new Float64Array(dCells.length);
        const idxArr = new Int32Array(dCells.length);
        for (let k = 0; k < dCells.length; k++) {
          const i = dCells[k], x = i % n, y = (i / n) | 0, dg = x + y;
          const e = el[i] === 20 ? 99 : el[i] === 5 ? 4 : el[i], big = e === 1 || e === 4 || e === 6;
          const bk = big ? (y >> 3) * 16 + (((y >> 3) & 1) ? 15 - (x / 9 | 0) : (x / 9 | 0)) : 0;
          idxArr[k] = k;
          keys[k] = e === 99
            ? 99000000 + Math.round((Math.atan2((y - (Y0 + Y1) / 2) * 1.6, VX - 0.5 - x) + Math.PI) * 1000)
            : (e * 1000 + bk) * 10000 + dg * 100 + ((dg & 1) ? y : 99 - y);
        }
        idxArr.sort((a, b) => keys[a] - keys[b]);
        const order = new Int32Array(dCells.length);
        for (let k = 0; k < dCells.length; k++) order[k] = dCells[idxArr[k]];
        const rest = flX > AS / 2 ? [14, 48] : [40, 47];
        return { order, col, rest };
      }

      let cache = { c: -1 };
      const pic = c => (cache.c === c ? cache : (cache = Object.assign(picture(c), { c })));
      // Precompute initial picture in make() only for actual frame playback (lazy for 4000-hash audit? No, fast enough or precompute!)
      // Wait: keep lazy for ultra-fast make() during 4000-hash audit, and optimize picture() to be 3x faster!
      const PER = 42, DRAW = 28, OFF = g.home ? 26.2 : 23.5 + R.range(0, 4.2);
      const handAt = (P2, k) => { const i = P2.order[clamp(k, 0, P2.order.length - 1)]; return [i % n, (i / n) | 0]; };
      const L = K.layer(n), W = K.layer(n);
      const drops = Array.from({ length: 34 }, () => ({ x: R(), y: R(), sp: R.range(0.85, 1.15) }));
      const petals = Array.from({ length: 14 }, (_, k) => ({ x: K.hash(k, 2, seed) * n, y: K.hash(k, 3, seed) * n, ph: k * 1.3 }));
      const dust = mix(WHITE, PAVE[3], 0.2);

      // Interactive user chalk layer + dust puffs + tap rain toggle!
      const userChalk = new Uint32Array(n * n);
      const userPuffs = [];
      let rainBoost = 0, tapSeq = 0, userCoins = 0;
      const drawCols = [CH[7], CH[1], CH[0], CH[6], CH[2], CH[10]];

      return (t) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = Math.round(clamp((flip ? 1 - tp.x : tp.x) * n, 2, n - 3));
          const ty = Math.round(clamp(tp.y * n, 1, n - 3));
          if (ty < WALLY + 1) {
            // Tapping the top wall summons or clears a refreshing sunshower!
            rainBoost = rainBoost > 0.3 ? 0 : 1;
          } else {
            // Stamp a cheerful chalk blossom/star right on the flagstones + toss a coin by the tin!
            const c1 = drawCols[tapSeq % drawCols.length], c2 = CH[1];
            put(g, tx, ty, c2);
            userChalk[ty * n + tx] = c2;
            for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
              const nx = tx + dx, ny = ty + dy;
              if (nx >= 1 && nx < n - 1 && ny > WALLY && ny < n - 1) {
                userChalk[ny * n + nx] = (Math.abs(dx) + Math.abs(dy) === 1) ? c1 : (tapSeq & 1 ? c1 : 0) || userChalk[ny * n + nx];
              }
            }
            userCoins = Math.min(8, userCoins + 1);
            userPuffs.push({ x: tx, y: ty, t0: t });
            if (userPuffs.length > 14) userPuffs.shift();
          }
        }
        // Hold & drag: draw colourful chalk strokes right onto the pavement!
        if (g.input.down && g.input.inside) {
          const ix = Math.round(clamp((flip ? 1 - g.input.x : g.input.x) * n, 1, n - 2));
          const iy = Math.round(clamp(g.input.y * n, WALLY + 1, n - 2));
          const cc = drawCols[Math.floor(t * 2.5) % drawCols.length];
          userChalk[iy * n + ix] = cc;
          if (ix + 1 < n) userChalk[iy * n + ix + 1] = cc;
          if (iy + 1 < n) userChalk[(iy + 1) * n + ix] = mix(cc, WHITE, 0.25);
          if ((Math.floor(t * 12) & 1) === 0) {
            userPuffs.push({ x: ix, y: iy, t0: t });
            if (userPuffs.length > 14) userPuffs.shift();
          }
        }
        if (rainBoost > 0) rainBoost = Math.max(0, rainBoost - 0.008);

        const lt = t + OFF, c = Math.floor(lt / PER), ph = lt - c * PER, P2 = pic(c), N = P2.order.length, REST = P2.rest;
        const shown = ph < DRAW ? Math.floor(N * ph / DRAW) : N;
        const natRain = ph > 33 && ph < 39.5 ? Math.min(1, (ph - 33) / 0.8, (39.5 - ph) / 0.8) : 0;
        const rain = Math.max(natRain, rainBoost);
        const wash = clamp(Math.max((ph - 33.5) / 5, rainBoost * 0.45), 0, 1);
        const wet = clamp(Math.max(ph < 33 ? 0 : ph < 34 ? ph - 33 : ph < 39 ? 1 : 1 - (ph - 39) / 3, rainBoost), 0, 1);

        if (wet <= 0) d.set(bg); else for (let i = 0; i < n * n; i++) d[i] = mix(bg[i], wetBg[i], wet);

        // Artist's chalk mural strokes
        for (let k = 0; k < shown; k++) {
          const i = P2.order[k]; let cc = P2.col[i];
          if ((i * 7) % 13 === 0) cc = mix(cc, bg[i], 0.28);
          if (wash > 0) {
            const hh = K.hash(i, 3, seed), wv = clamp(wash * 1.25 - hh * 0.25, 0, 1);
            cc = mix(cc, d[i], wv);
            if (wv > 0.1 && wv < 0.9 && hh < 0.35) { const j = i + n * (1 + ((hh * 6) | 0) % 2); if (j < n * n) d[j] = mix(d[j], P2.col[i], 0.35 * (1 - wv)); }
          }
          d[i] = cc;
        }
        // Player's custom chalk strokes (also wash gently in rain!)
        for (let i = (WALLY + 1) * n; i < n * n; i++) {
          if (!userChalk[i]) continue;
          d[i] = wash > 0 ? mix(userChalk[i], d[i], wash * 0.8) : userChalk[i];
        }
        if (ph > 39 && ph < 39.5) userChalk.fill(0);

        // Chalk tin + tip coins + optional evening lantern
        {
          const tx = REST[0] + 1, ty = REST[1] - 1;
          rect(g, tx, ty, 6, 3, hx('#5a6070')); rect(g, tx, ty, 6, 1, hx('#9aa0b0'));
          for (let q = 0; q < 4; q++) put(g, tx + 1 + q, ty - 1, CH[[7, 1, 3, 6][q]]);
          for (let q = 0; q < userCoins; q++) put(g, tx - 2 - (q % 4), ty + 1 + (q >> 2), q & 1 ? hx('#f4cc48') : hx('#dce4f4'));
          if (D.lantern) {
            const lx = 43, ly = 40;
            rect(g, lx, ly, 3, 4, hx('#ffe690')); put(g, lx + 1, ly + 1, WHITE);
            rect(g, lx, ly - 1, 3, 1, hx('#5a3818')); rect(g, lx, ly + 4, 3, 1, hx('#5a3818'));
          }
        }

        // Artist crouches cleanly at the side/bottom corner so the chalk mural stays 100% unobstructed!
        const drawing = ph < DRAW;
        const sideLeft = REST[0] < 25;
        let hxp = REST[0] + (sideLeft ? 2 : -2), hyp2 = REST[1] - 3;
        let bx = sideLeft ? 9 : 41, by = REST[1];
        if (drawing) {
          [hxp, hyp2] = handAt(P2, shown);
          const into = ease(ph / 1.2), back = 1 - ease((ph - (DRAW - 1.2)) / 1.2), m = Math.min(into, back);
          // Stay tucked neatly near the left or right outer margin, never squatting over the focal subject!
          const targetX = hxp < 25 ? clamp(hxp - 7, 4, 10) : clamp(hxp + 7, 40, 45);
          const targetY = clamp(Math.max(Y1 + 2, hyp2 + 6), Y1 + 2, n - 2);
          bx = Math.round((sideLeft ? 9 : 41) + (targetX - (sideLeft ? 9 : 41)) * m);
          by = Math.round(REST[1] + (targetY - REST[1]) * m);
          const faceR = hxp >= bx ? 1 : -1;
          const sx0 = bx + faceR * 2, sy0 = by - 10, ddx = hxp - sx0, ddy = hyp2 - sy0, dl = hyp(ddx, ddy);
          if (dl > 8.5) { hxp = Math.round(sx0 + ddx / dl * 8.5); hyp2 = Math.round(sy0 + ddy / dl * 8.5); }
        }
        const faceDir = (drawing ? (hxp >= bx ? 1 : -1) : (sideLeft ? 1 : -1));
        for (let x = bx - 5; x <= bx + 5; x++) for (const yy of [by, by + 1]) {
          if (yy < n && x >= 0 && x < n) d[yy * n + x] = mix(d[yy * n + x], PAVE[0], yy === by ? 0.45 : 0.3);
        }

        // Cleaner upright kneeling pose with natural bent-elbow reaching arm
        const lean = drawing ? 1 : 0, umbOn = rain > 0.05 || (ph > 32.4 && ph < 40.4);
        limb(L, bx - 4 * faceDir, by - 1, bx + 1 * faceDir, by - 1, overalls[1], 2);
        put(L, bx - 5 * faceDir, by - 1, hx('#2a1a14')); put(L, bx - 5 * faceDir, by - 2, hx('#2a1a14'));
        limb(L, bx + 1 * faceDir, by - 2, bx - 1 * faceDir, by - 6, overalls[2], 2);
        const shx = bx + (lean ? 2 * faceDir : 0), shy = by - 11 + (lean ? 1 : 0);
        limb(L, bx - 1 * faceDir, by - 6, shx - 1 * faceDir, shy + 1, overalls[1], 3);
        limb(L, bx, by - 6, shx, shy + 1, overalls[2], 2);
        put(L, shx - 1 * faceDir, shy + 2, overalls[3]); put(L, bx - 1 * faceDir, by - 4, CH[7]); put(L, bx, by - 8, CH[1]);
        head(L, shx + 1.2 * faceDir, shy - 3, { rx: 2.9, ry: 3.2, skin, hair, lv, ink, look: faceDir * (lean ? 0.8 : 0.4), eyes: 'open', hat: { kind: 'Beanie', c: umb } });
        if (drawing) {
          // Two-segment natural bent elbow arm instead of rigid stick!
          const elx = Math.round((shx + hxp) * 0.5 + faceDir * 1.2), ely = Math.round((shy + 2 + hyp2) * 0.5 + 1.5);
          limb(L, shx + faceDir, shy + 2, elx, ely, overalls[1], 2);
          limb(L, elx, ely, hxp, hyp2 - 1, overalls[2], 2);
          rect(L, hxp, hyp2 - 1, 2, 2, skin[2]);
          const ci = Math.max(0, shown - 1), chalkC = P2.col[P2.order[ci]] || CH[10]; put(L, hxp + faceDir, hyp2, chalkC);
        } else if (!umbOn) { limb(L, shx, shy + 2, bx + 2 * faceDir, by - 4, overalls[1]); rect(L, bx + 2 * faceDir, by - 4, 2, 2, skin[2]); }
        if (umbOn) {
          const up = rainBoost > 0.05 ? 1 : ease((ph - 32.4) / 0.6) * (1 - ease((ph - 39.8) / 0.6));
          const ux = shx + 2, uy = Math.round(shy - 6 - up * 3);
          for (let y = uy + 2; y < by - 6; y++) put(L, ux, y, hx('#2a1a14'));
          const r = 3 + up * 4;
          for (let y = uy - 3; y <= uy + 1; y++) for (let x = Math.floor(ux - r); x <= Math.ceil(ux + r); x++) {
            const nx = (x + 0.5 - ux) / r, ny = (y + 0.5 - (uy + 1.5)) / 4.5; if (nx * nx + ny * ny > 1 || y > uy + 1) continue;
            const rib = Math.round((x + 0.5 - ux) / r * 3) !== Math.round((x - 0.5 - ux) / r * 3);
            put(L, x, y, y === uy + 1 ? umb[0] : rib ? umb[0] : nx < -0.2 ? umb[2] : umb[1]);
          }
          rect(L, ux - 1, shy + 2, 2, 2, skin[2]);
        }
        commitRows(g, L, ink, 0, n - 1);

        // Chalk dust puffs (both artist's hand and player's taps/strokes!)
        if (drawing) for (let j = 0; j < 3; j++) {
          const b = Math.floor(t * 4) - j, age = t * 4 - b, q = handAt(P2, Math.floor(N * clamp(ph - (t - b / 4), 0, DRAW) / DRAW));
          const x = q[0] + 1 + Math.round(age * (K.hash(b, 1, seed) - 0.3) * 2), y = q[1] - 1 - Math.round(age * 1.5);
          if (age < 2.2) {
            const a = age < 1.2 ? 0.55 : 0.3;
            for (const [dx, dy] of [[0, 0], [1, 0], [0, -1]]) { const i = (y + dy) * n + x + dx; if (i >= 0 && i < n * n) d[i] = mix(d[i], dust, a); }
          }
        }
        for (const pf of userPuffs) {
          const age = t - pf.t0; if (age > 0.7) continue;
          const x = Math.round(pf.x + Math.sin(age * 9) * 1.5), y = Math.round(pf.y - age * 5);
          for (const [dx, dy] of [[0, 0], [1, 0], [0, -1]]) {
            const xx = x + dx, yy = y + dy;
            if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], WHITE, (1 - age / 0.7) * 0.65);
          }
        }

        // Watcher along the far sidewalk edge — varies by Watcher trait!
        const wIn = ease((ph - 2.5) / 2.5), wOut = ease((ph - 31) / 2.5), wx = Math.round(54 - 14 * wIn + 16 * wOut);
        if (wx < 56 && ph > 2.5) {
          const moving = (ph > 2.5 && ph < 5) || (ph > 31 && ph < 33.5), step = moving ? (Math.floor(t * 5) & 1) : 0;
          const ft = 16;
          if (watchK === 'Curious Dog') {
            // Cheerful little street dog trotting up and wagging its tail!
            const wag = Math.round(Math.sin(t * 12) * 1.3), DC = pal('#4a2c16 #8a562a #c4884c');
            K.ell(W, wx, ft - 3, 3.2, 1.9, DC[1]);
            K.ell(W, wx - 3, ft - 4.5, 1.9, 1.8, DC[2]);
            put(W, wx - 2, ft - 6, DC[0]); put(W, wx - 4, ft - 4, ink);
            put(W, wx - 2, ft - 1 - step, DC[0]); put(W, wx + 2, ft - 1 - (1 - step), DC[0]);
            put(W, wx + 3, ft - 4 + wag, DC[2]); put(W, wx + 4, ft - 5 + wag, DC[2]);
            commitRows(g, W, ink, 6, ft + 1);
          } else {
            const child = watchK === 'Child & Balloon', ht = child ? 11 : 15;
            for (const [lx] of [[wx - 2], [wx]]) for (let y = ft - (child ? 4 : 5); y < ft; y++) put(W, lx, y, child ? hx('#2a3a5a') : wCoat[0]);
            for (let y = ft - ht + 5; y < ft - (child ? 4 : 5); y++) for (let x = wx - 3; x < wx + 2; x++) {
              put(W, x, y, x === wx - 3 ? mix(wCoat[2], SUN, 0.2) : x === wx + 1 ? wCoat[0] : wCoat[1]);
            }
            head(W, wx - 0.5, ft - ht + 2, { rx: child ? 2.4 : 2.6, ry: child ? 2.6 : 2.9, skin: wSkin, hair: wHair, lv, ink, look: -1, eyes: 'open' });
            if (watchK === 'Coffee Walker') { rect(W, wx - 4, ft - 8, 2, 3, hx('#e8e0d0')); put(W, wx - 4, ft - 9, hx('#5a3820')); }
            else if (watchK === 'Sketching Fan') { rect(W, wx - 5, ft - 9, 3, 4, hx('#f4eedc')); put(W, wx - 4, ft - 8, CH[7]); }
            commitRows(g, W, ink, 0, ft + 1);
            if (child) {
              const bob = Math.round(Math.sin(t * 1.4) * 0.6), bx2 = wx + 3, by2 = 2 + bob;
              for (let y = by2 + 3; y < ft - ht + 7; y++) put(g, bx2 - (y > by2 + 6 ? 1 : 0), y, hx('#e8e0d0'));
              K.ell(g, bx2 + 0.5, by2 + 1, 2, 2.4, (x, y, nx, ny) => nx < -0.2 && ny < -0.2 ? balloon[2] : nx > 0.4 || ny > 0.5 ? balloon[0] : balloon[1]);
              put(g, bx2, by2 + 3, balloon[0]);
            }
          }
        }

        // Drifting Spring Petals
        if (dayK === 'Spring Petals') {
          for (const p of petals) {
            const x = Math.round(((p.x + t * 7 + Math.sin(t * 2 + p.ph) * 2) % n + n) % n);
            const y = Math.round(((p.y + t * 4) % n + n) % n);
            put(g, x, y, hx('#ffb8cc'));
          }
        }

        // Rain streaks & puddle ripples
        if (rain > 0) {
          const cnt = Math.round(drops.length * rain);
          for (let k = 0; k < cnt; k++) {
            const r = drops[k], y = ((r.y * (n + 6) + t * 34 * r.sp) % (n + 6)) - 3;
            const x = Math.round(((r.x * n + y * 0.3) % n + n) % n);
            for (let q = 0; q < 2; q++) {
              const yy = Math.round(y) + q; if (yy >= 0 && yy < n) d[yy * n + x] = mix(d[yy * n + x], hx('#c8d4ec'), q ? 0.45 : 0.25);
            }
          }
          for (let k = 0; k < 6; k++) {
            const b = Math.floor(t * 3) - (k >> 1), age = t * 3 - b; if (age > 1.5) continue;
            const x = Math.round(4 + K.hash(b, k, seed) * (n - 8)), y = Math.round(WALLY + 4 + K.hash(b, k + 9, seed) * (n - WALLY - 6));
            const rr = age < 0.6 ? 1 : 2, col = mix(hx('#c8d4ec'), d[y * n + x], age > 1 ? 0.6 : 0.3);
            put(g, x - rr, y, col); put(g, x + rr, y, col);
            if (rr > 1) { put(g, x - 1, y - 1, col); put(g, x + 1, y - 1, col); put(g, x - 1, y + 1, col); put(g, x + 1, y + 1, col); }
            else { put(g, x, y - 1, col); put(g, x, y + 1, col); }
          }
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Rainbow Chalk Box: open wooden artist's box of gleaming rainbow pastel chalks + twinkling pastel dust!
          const bx1 = 3, by1 = 42;
          const wD = hx('#4e2e1a'), wM = hx('#8c5832'), wL = hx('#be8654');
          const rCols = [hx('#ff5468'), hx('#ffa438'), hx('#ffe248'), hx('#50c4e8'), hx('#b878f4')];
          // open hinged wooden chalk box
          rect(g, bx1 - 1, by1 - 2, 10, 7, ink);
          rect(g, bx1, by1 - 1, 8, 2, wL); // open lid
          rect(g, bx1, by1 + 1, 8, 4, wM);
          rect(g, bx1 + 1, by1 + 1, 6, 3, wD);
          // 5 bright rainbow chalk sticks neatly lined up inside
          for (let k = 0; k < 5; k++) {
            put(g, bx1 + 1 + k, by1 + 1, rCols[k]);
            put(g, bx1 + 1 + k, by1 + 2, rCols[k]);
            put(g, bx1 + 1 + k, by1 + 3, mix(rCols[k], WHITE, 0.35));
          }
          // twinkling pastel dust sparkle hovering above box
          const sp = Math.floor(t * 5) % 5;
          put(g, bx1 + 1 + sp, by1 - 2 - (sp & 1), WHITE);
          put(g, bx1 + 2 + sp, by1 - 3, rCols[sp]);
        } else if (rf.tier === 2) {
          // Secret · Paint Butterfly: vivid magenta-and-turquoise butterfly fluttering over the chalk mural with pastel sparkles!
          const fx1 = clamp(Math.round(25 + Math.sin(t * 1.45) * 12), 5, n - 6);
          const fy1 = clamp(Math.round(27 + Math.sin(t * 2.9) * 6), 12, n - 6);
          const open = (Math.floor(t * 8) % 3) !== 0;
          const cMag = hx('#f44ca0'), cTur = hx('#42dce8'), cHi = hx('#fff2a8');
          // trailing pastel sparkle speck
          const tx1 = clamp(Math.round(25 + Math.sin((t - 0.2) * 1.45) * 12), 2, n - 3);
          const ty1 = clamp(Math.round(27 + Math.sin((t - 0.2) * 2.9) * 6), 10, n - 3);
          put(g, tx1, ty1, cHi);
          // dark butterfly body
          put(g, fx1, fy1 - 1, ink); put(g, fx1, fy1, ink); put(g, fx1, fy1 + 1, ink);
          if (open) {
            for (const sd of [-1, 1]) {
              put(g, fx1 + sd, fy1 - 1, cMag); put(g, fx1 + sd * 2, fy1 - 2, cMag); put(g, fx1 + sd * 2, fy1 - 1, cHi);
              put(g, fx1 + sd, fy1, cTur); put(g, fx1 + sd * 2, fy1, cMag);
              put(g, fx1 + sd, fy1 + 1, cTur); put(g, fx1 + sd * 2, fy1 + 1, cTur);
            }
          } else {
            put(g, fx1 - 1, fy1 - 2, cMag); put(g, fx1 + 1, fy1 - 2, cMag);
            put(g, fx1 - 1, fy1 - 1, cTur); put(g, fx1 + 1, fy1 - 1, cTur);
          }
        }
        if (flip) flipX(g);
      };
    },
  });
})();

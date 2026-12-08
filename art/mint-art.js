// A print's own traits at its mint, for the pieces whose traits are their hash's alone (traits-at-mint, 8 Dec; the
// founder's "Build it"): the server runs the piece's own make() the way the page's artTraitsOf does (app.js: the
// runtime's create() on a 32 px canvas, { unique: true } for its collection's 1/1), on a stand-in canvas that draws
// nothing, and keeps the traits it names. core.js mintOwn sets the print's rarest own trait (pr.ow) and its legendary
// from them at once, so a Loop Shop print never waits for the PC's watcher (thumbs.mjs --traits), whose traits, when
// they land, are only checked against these (db/m2/changes.js artTraits: an ALERT line on any difference).
// The engine's only (server/engine.js and the Worker's facts window, cloud/build.mjs), never the page's. Its host hands
// it each file's code as a function of the globals a piece may reach for (PrintsMintCode(dir, file): the PC reads the
// file, the Worker has it bundled, cloud/src/gen/engine-pieces.js), so a piece runs here exactly as it is on the page,
// only one piece's code made at a time.
// HASH_ONLY: the pieces flagged as hash-only (made by server/tools/mint-art.mjs from their code: no reading back of the
// canvas (getImageData, measureText, isPointInPath), no Math.random, Date or performance, no WebGL), checked against
// Chrome by plans/traits-at-mint/chrome-check.mjs. A piece not in it waits for its art's traits, as before.
(function (root) {
  'use strict';
  // ---- HASH_ONLY (server/tools/mint-art.mjs; don't edit by hand)
  const HASH_ONLY = {"drop08":{"size":32,"nums":[1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17,18,19,20,21,22,24,25,28,31,35,36,37,38,39,40,43,50,51,53,55,57,58,60,61,63,65,66,69,76,77,85,86,87,93,103,104,108,111,112,129,131,137,146,158,163,164,168,174,176,182,186,190,215,217,232,242,249,250,251,254,257,264,266,268,269,271,273,275,277,280,281,282,284,287,289,291,292,294,295,296,297,301,302,303,310,312,313,317,320,323,329,333,341,342,346,347,350,357,363,365,370,374,375,380,383,387,441,444,446,448,460,466,468,495]}};
  // ---- end HASH_ONLY
  const SIZE = 32;
  // the stand-in canvas: everything a 2D context has, drawing nothing; what a piece may read (an ImageData's pixels, a
  // gradient, a line dash) is the right shape
  const noop = () => {};
  const imageData = (w, h) => ({ width: w | 0, height: h | 0, colorSpace: 'srgb', data: new Uint8ClampedArray(Math.max(0, (w | 0) * (h | 0) * 4)) });
  const gradient = () => ({ addColorStop: noop });
  const METHODS = ['save', 'restore', 'reset', 'scale', 'rotate', 'translate', 'transform', 'setTransform', 'resetTransform', 'clearRect', 'fillRect', 'strokeRect',
    'beginPath', 'closePath', 'moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'fill', 'stroke', 'clip',
    'fillText', 'strokeText', 'drawImage', 'putImageData', 'drawFocusIfNeeded', 'setLineDash'];
  function ctx2d(canvas) {
    const c = { canvas, globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter',
      miterLimit: 10, lineDashOffset: 0, font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', direction: 'ltr', filter: 'none', imageSmoothingEnabled: true,
      imageSmoothingQuality: 'low', shadowBlur: 0, shadowColor: 'rgba(0, 0, 0, 0)', shadowOffsetX: 0, shadowOffsetY: 0, letterSpacing: '0px', wordSpacing: '0px', fontKerning: 'auto' };
    for (const m of METHODS) c[m] = noop;
    c.createImageData = (a, b) => (a && typeof a === 'object' ? imageData(a.width, a.height) : imageData(Math.abs(a), Math.abs(b)));
    c.getImageData = (x, y, w, h) => imageData(Math.abs(w), Math.abs(h));
    c.createLinearGradient = gradient; c.createRadialGradient = gradient; c.createConicGradient = gradient; c.createPattern = () => ({ setTransform: noop });
    c.measureText = () => ({ width: 0, actualBoundingBoxLeft: 0, actualBoundingBoxRight: 0, actualBoundingBoxAscent: 0, actualBoundingBoxDescent: 0, fontBoundingBoxAscent: 0, fontBoundingBoxDescent: 0 });
    c.isPointInPath = () => false; c.isPointInStroke = () => false; c.getLineDash = () => [];
    c.getTransform = () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, is2D: true, isIdentity: true });
    c.getContextAttributes = () => ({ alpha: true, colorSpace: 'srgb', desynchronized: false, willReadFrequently: false }); c.isContextLost = () => false;
    return c;
  }
  function canvasOf(w, h) {
    let x = null;
    const cv = { width: w, height: h, style: {}, addEventListener: noop, removeEventListener: noop, toDataURL: () => 'data:,', toBlob: noop,
      getBoundingClientRect: () => ({ left: 0, top: 0, right: cv.width, bottom: cv.height, width: cv.width, height: cv.height }),
      // (a 2D piece only: a piece asking for WebGL isn't one whose traits are its hash's, and stops here)
      getContext: t => { if (t !== '2d') throw new Error('mint-art: a stand-in canvas has no ' + t + ' context'); return x || (x = ctx2d(cv)); } };
    return cv;
  }
  // the globals a piece's file sees (and nothing else of the engine's window): its own window, and stand-ins for the
  // page's canvases
  const GLOBALS = ['window', 'document', 'OffscreenCanvas', 'ImageData', 'Path2D', 'Image'];
  function globalsFor(win) {
    const path = () => { const p = {}; for (const m of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'closePath', 'addPath']) p[m] = noop; return p; };
    return [win,
      { createElement: t => (String(t).toLowerCase() === 'canvas' ? canvasOf(300, 150) : { style: {}, appendChild: noop, addEventListener: noop, removeEventListener: noop, setAttribute: noop }) },
      function OffscreenCanvas(w, h) { return canvasOf(w, h); },
      function ImageData(a, b, c) { return a instanceof Uint8ClampedArray ? { width: b, height: c || a.length / 4 / b, colorSpace: 'srgb', data: a } : imageData(a, b); },
      function Path2D() { return path(); },
      function Image() { return { addEventListener: noop, removeEventListener: noop, style: {} }; }];
  }
  const fileOf = num => String(num).padStart(3, '0') + '.js';
  const has = (dir, num) => !!(HASH_ONLY[dir] && HASH_ONLY[dir].nums.includes(+num));
  // a piece made ready: its drop's runtime and its own file, run in a window of their own (each piece its own runtime,
  // so one let go takes its code with it); the last few kept
  const KEEP = 8, kept = new Map();
  function pieceOf(dir, num) {
    const k = dir + '/' + num;
    let x = kept.get(k);
    if (x) { kept.delete(k); kept.set(k, x); return x; }
    const code = root.PrintsMintCode;
    if (typeof code !== 'function') throw new Error('mint-art: no code for ' + k + ' here (PrintsMintCode)');
    const win = {}, g = globalsFor(win);
    win.window = win; win.self = win;
    code(dir, 'runtime.js').apply(win, g);
    const rt = win.Proto;
    if (!rt || typeof rt.create !== 'function') throw new Error('mint-art: ' + dir + "'s runtime didn't load");
    // (a split drop's piece finds its runtime where its post script keeps it on the page)
    win.PrintsRtReal = { [dir]: rt };
    code(dir, fileOf(num)).apply(win, g);
    const def = rt.list.find(d => d.num === +num);
    if (!def || typeof def.make !== 'function') throw new Error('mint-art: ' + k + " didn't register");
    if (def.gl) throw new Error('mint-art: ' + k + ' is a WebGL piece');
    def.rt = rt;
    x = { rt, def };
    kept.set(k, x);
    while (kept.size > KEEP) kept.delete(kept.keys().next().value);
    return x;
  }
  // its traits ([[name, value], ...], as the page's artTraitsOf gives them), or null for a piece not flagged; throws
  // when the piece can't be run (core.js then lets it wait for its art's traits, and says so)
  function traits(dir, num, hash, opts) {
    if (!has(dir, num)) return null;
    const { rt, def } = pieceOf(dir, num);
    const unique = !!(opts && opts.unique === true);
    const inst = rt.create(def, canvasOf(SIZE, SIZE), String(hash), unique ? { unique: true } : undefined);
    return (inst && inst.traits || []).map(([k, v]) => [String(k), String(v)]);
  }
  root.PrintsMintArt = { has, traits, SIZE, GLOBALS, drops: () => Object.keys(HASH_ONLY), nums: dir => (HASH_ONLY[dir] ? HASH_ONLY[dir].nums.slice() : []), forget: () => kept.clear() };
})(window);

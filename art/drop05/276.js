// Rubber Stamps: from collections-replacements/lab/loot2/pieces/276.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// 276 Rubber Stamps: a set of knob-handled rubber stamps on a desk with its test sheet and ink pad.
// Each impression is printed the way a rubber stamp prints: the ink catches unevenly, heavier where
// the hand leaned and at the squeezed rim of the rubber, with bare flecks where the pad was dry. The
// set is kept four ways (a box below the sheet, a tall box beside it, a stepped rack, an open box with
// its index lid); missing stamps leave empty slots. The light is a desk lamp, a window or a late lamp.
// Pick a stamp up (tap or drag), ink it on the pad, stamp the sheet; the ink runs out as you go. Knock
// the desk and the stamps hop. Try every stamp in the set and a drawer opens; a full sheet tears off.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
ProtoRolls.add(276, ((Math) => {
  // the ink, paper, set and light: { n, w, ...its colours for the art }; how the set is kept (a box below or beside the sheet,
  // a stepped rack, a box with its index lid open)
  const INKS = [{ n: 'Violet', w: 10, c: '#5a3a92' }, { n: 'Vermilion', w: 9, c: '#d23a26' }, { n: 'Indigo', w: 9, c: '#2a3a86' }, { n: 'Black', w: 8, c: '#262222' }, { n: 'Leaf Green', w: 5, c: '#2a7a3e' }, { n: 'Gold', w: 2, c: '#c89a34', rare: 1 }];
  const PAPERS = [
    { n: 'Kraft Paper', w: 10, c: [204, 164, 116], f: [188, 146, 100], back: [186, 148, 104], pen: [70, 52, 38], head: [84, 58, 38] },
    { n: 'Manila Card', w: 7, c: [236, 216, 164], f: [224, 202, 150], back: [214, 192, 140], pen: [74, 70, 66], head: [116, 84, 44] },
    { n: 'Ledger Paper', w: 6, c: [244, 240, 228], f: [230, 226, 214], back: [222, 218, 206], pen: [70, 74, 86], head: [58, 84, 126], ruled: 1 },
  ];
  // nine sets, even (Kept In is a look; at mint it is dealt): wood, tin, a toy printing set, office bakelite. rk names its step rack
  const SETS = [
    { n: 'Walnut', w: 1, box: { top: [146, 100, 64], face: [104, 68, 42], dark: [70, 44, 26], line: [42, 24, 14] }, felt: [152, 120, 62],
      mount: { front: [132, 90, 56], top: [168, 122, 82], light: [158, 110, 72], dark: [94, 60, 34], line: [54, 32, 18] },
      knob: [[226, 228, 236], [92, 90, 100], [56, 54, 62], [32, 30, 36], [16, 14, 18]] },
    { n: 'Oak', w: 1, box: { top: [214, 176, 118], face: [170, 128, 78], dark: [120, 86, 48], line: [72, 48, 24] }, felt: [128, 40, 42],
      mount: { front: [188, 150, 98], top: [220, 188, 136], light: [212, 176, 122], dark: [140, 102, 60], line: [86, 56, 28] },
      knob: [[255, 240, 200], [196, 160, 96], [146, 110, 58], [98, 70, 34], [60, 40, 18]] },
    { n: 'Beech', w: 1, box: { top: [232, 194, 136], face: [194, 148, 94], dark: [140, 98, 58], line: [88, 56, 30] }, felt: [46, 88, 62],
      mount: { front: [206, 162, 104], top: [238, 206, 150], light: [232, 194, 134], dark: [158, 112, 66], line: [102, 64, 34] },
      knob: [[255, 222, 184], [208, 116, 66], [156, 72, 42], [104, 42, 26], [66, 26, 16]] },
    { n: 'Mahogany', w: 1, box: { top: [150, 64, 44], face: [112, 42, 28], dark: [76, 26, 16], line: [44, 14, 8] }, felt: [40, 70, 116],
      mount: { front: [140, 62, 42], top: [176, 90, 64], light: [166, 80, 56], dark: [98, 40, 24], line: [58, 22, 12] },
      knob: [[255, 244, 190], [220, 180, 90], [170, 128, 50], [116, 82, 28], [70, 48, 14]] },
    { n: 'Toy Printing Set', w: 1, noun: '', rk: 'Toy Step Rack', plain: 1, box: { top: [250, 214, 64], face: [222, 60, 48], dark: [170, 40, 32], line: [90, 24, 20] }, felt: [36, 90, 170],
      mount: { front: [72, 150, 220], top: [120, 190, 240], light: [110, 180, 236], dark: [40, 96, 160], line: [20, 52, 96] },
      knob: [[255, 200, 190], [230, 64, 52], [176, 38, 30], [120, 22, 18], [76, 12, 10]] },
    { n: 'Red Tin', w: 1, rk: 'Red Painted Step Rack', box: { top: [214, 72, 56], face: [168, 44, 36], dark: [118, 28, 24], line: [64, 16, 14] }, felt: [34, 32, 38], metal: 1,
      mount: { front: [236, 222, 190], top: [250, 240, 214], light: [248, 236, 206], dark: [190, 170, 130], line: [120, 100, 70] },
      knob: [[200, 200, 210], [70, 70, 80], [40, 40, 48], [22, 22, 28], [10, 10, 14]] },
    { n: 'Black Bakelite', w: 1, rk: 'Black Step Rack', plain: 1, box: { top: [76, 72, 74], face: [42, 40, 42], dark: [26, 24, 26], line: [8, 8, 8] }, felt: [158, 136, 100],
      mount: { front: [58, 56, 60], top: [88, 86, 92], light: [80, 78, 84], dark: [32, 30, 34], line: [12, 12, 14] },
      knob: [[255, 190, 160], [176, 72, 42], [124, 46, 26], [82, 28, 14], [50, 14, 8]] },
    { n: 'Green Tin', w: 1, rk: 'Green Painted Step Rack', box: { top: [104, 160, 118], face: [58, 108, 74], dark: [38, 76, 50], line: [20, 44, 28] }, felt: [222, 202, 150], metal: 1,
      mount: { front: [206, 162, 104], top: [238, 206, 150], light: [232, 194, 134], dark: [158, 112, 66], line: [102, 64, 34] },
      knob: [[255, 255, 240], [230, 220, 190], [190, 176, 140], [140, 126, 90], [90, 80, 56]] },
    { n: 'Tin', w: 1, rk: 'Painted Step Rack', box: { top: [184, 196, 208], face: [112, 124, 140], dark: [78, 88, 102], line: [46, 52, 62] }, felt: [126, 36, 46], metal: 1,
      mount: { front: [220, 188, 140], top: [242, 218, 174], light: [238, 208, 158], dark: [178, 142, 96], line: [112, 82, 48] },
      knob: [[255, 196, 176], [216, 60, 48], [158, 34, 30], [100, 20, 20], [70, 14, 16]] },
  ];
  const MOODS = [
    { n: 'Desk Lamp', w: 10, t: [255, 240, 214], L: [1.05, 0.95, 0.85, 0.75, 0.66] },
    { n: 'Window Light', w: 7, t: [232, 240, 255], L: [1.07, 0.92, 0.82, 0.73, 0.65], win: 1 },
    { n: 'Late Evening', w: 5, t: [255, 214, 170], L: [1.03, 0.86, 0.72, 0.6, 0.5] },
  ];
  const STAGES = [{ n: 'below', w: 1 }, { n: 'side', w: 1 }, { n: 'rack', w: 1 }, { n: 'lid', w: 1 }];
  // the stamps' handles (a look, drawn last; dealt at mint): turned knobs, tall office pegs, mushroom caps, bar grips or plain blocks
  const HANDLES = [{ n: 'Turned Knobs', w: 1, k: 'knob' }, { n: 'Tall Pegs', w: 1, k: 'peg' }, { n: 'Mushroom Caps', w: 1, k: 'cap' }, { n: 'Bar Grips', w: 1, k: 'bar' }, { n: 'Plain Blocks', w: 1, k: 'block' }];
  // the stamps: forty-four pictures, each cut plain, in a circle, in a square or as an outline; some bought somewhere
  const KINDS = ['anchor', 'sun', 'leaf', 'fish', 'cottage', 'teacup', 'bee', 'snail', 'star', 'moon', 'heart', 'cat', 'owl', 'rabbit', 'bird', 'butterfly', 'mushroom', 'daisy', 'tree', 'pine', 'key', 'crown', 'ship', 'bicycle', 'umbrella', 'apple', 'pear', 'acorn', 'cloud', 'feather', 'shell', 'whale', 'mouse', 'kettle', 'bell', 'horseshoe', 'clover', 'lighthouse', 'windmill', 'envelope', 'carrot', 'rocket', 'balloon', 'hedgehog'];
  const NAMES = { anchor: 'Anchor', sun: 'Sunburst', leaf: 'Oak Leaf', fish: 'Mackerel', cottage: 'Cottage', teacup: 'Teacup', bee: 'Bumble Bee', snail: 'Garden Snail', star: 'Lucky Star', moon: 'Crescent Moon', rosette: 'Well Done Rosette', heart: 'Heart', cat: 'Sitting Cat', owl: 'Owl', rabbit: 'Rabbit', bird: 'Sparrow', butterfly: 'Butterfly', mushroom: 'Toadstool', daisy: 'Daisy', tree: 'Oak Tree', pine: 'Fir Tree', key: 'Key', crown: 'Crown', ship: 'Sailing Ship', bicycle: 'Bicycle', umbrella: 'Umbrella', apple: 'Apple', pear: 'Pear', acorn: 'Acorn', cloud: 'Cloud', feather: 'Feather', shell: 'Scallop Shell', whale: 'Whale', mouse: 'Mouse', kettle: 'Kettle', bell: 'Bell', horseshoe: 'Horseshoe', clover: 'Clover', lighthouse: 'Lighthouse', windmill: 'Windmill', envelope: 'Envelope', carrot: 'Carrot', rocket: 'Rocket', balloon: 'Balloon', hedgehog: 'Hedgehog', plane: 'Floatplane from Bush Mail' };
  const PLACES = ['from Lantern Quay', 'from the Craft Fair', 'from Rook Street', 'from the Corner Post Office', 'from Wickham Green', 'from the Stationer\'s', 'from the Jumble Sale', 'from a Christmas Cracker'];
  // how the picture is cut: plain, ringed, squared or just its outline; each shows in the print
  const STYLES = [['', 34], ['in a Circle', 22], ['in a Square', 22], ['Outline', 22]];
  const PROPER = ['Busy Lizzie', 'Old Reliable', 'Tuppence', 'The Spare', 'First Carved'];
  const SLOTS = 8;
  // natural(r, fix): how the set turns out, as it always has, on the stream r. The guest floatplane (a 24-bit hash slice
  // before) and the lively stamp and the one with a mind of its own (three hash-keyed draws before) are read from r, each
  // with the same chance. fix.deal (the site's, at mint) rides along for the variety pass.
  const keptName = (s, g) => g === 'rack' ? s.rk || s.n + ' Step Rack' : s.n + (s.noun != null ? s.noun : ' Box') + (g === 'lid' ? ' with Its Lid Open' : '');
  function natural(r, fix) {
    fix = fix || {};
    const W = l => { let t = 0; for (const e of l) t += e.w; let x = r() * t; for (const e of l) if ((x -= e.w) < 0) return e; return l[0]; };
    // at mint the set and how it is kept are dealt (each still draws its r(), so nothing after moves): neighbouring cards differ
    const dl = fix.deal && fix.deal.card != null ? fix.deal.card : null;
    const inkC = W(INKS), PAPER = W(PAPERS), SET0 = W(SETS), MOOD = W(MOODS), STAGE0 = W(STAGES).n;
    const SET = dl == null ? SET0 : SETS[(dl * 4 + 1) % SETS.length], STAGE = dl == null ? STAGE0 : STAGES[(dl * 3 + 2) % STAGES.length].n;
    const full = r() < 0.04, fr = 0.3 + 0.48 * (r() + r()) / 2;
    const count = full ? SLOTS : Math.max(2, Math.min(SLOTS - 1, Math.round(fr * SLOTS)));
    const ord = [...Array(SLOTS).keys()]; for (let i = SLOTS - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
    const kinds = KINDS.slice(); for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = kinds[i]; kinds[i] = kinds[j]; kinds[j] = t; }
    const stamps = [];
    for (let s = 0; s < SLOTS; s++) {
      const rA = r(), rP = r(), rU = r(), ai = Math.floor(r() * PLACES.length), pi = Math.floor(r() * PROPER.length), rs = r();
      let style = ''; { let acc = 0; for (const [nm, w] of STYLES) { acc += w / 100; if (rs < acc) { style = nm; break; } } }
      const st = { k: kinds[s], style, slot: s, here: ord.indexOf(s) < count, tier: 0, g1: 3 + Math.floor(r() * 4), g2: 8 + Math.floor(r() * 4), g3: Math.floor(r() * 11) };
      if (rA < 0.22) { st.place = PLACES[ai]; st.tier += 0.5; }
      if (rP < 0.006) { st.proper = PROPER[pi]; st.tier += 2; }
      if (rU < 0.019) { st.plus = rU < 0.0035 ? 2 : 1; st.tier += st.plus + 1; }
      if (st.plus || st.proper) st.style = ''; // a carved or named stamp is just its picture, so its name does not stack
      const look = st.style === 'Outline' ? 'Outline ' + NAMES[st.k] : NAMES[st.k] + (st.style ? ' ' + st.style : '');
      st.short = (st.plus === 2 ? 'Signed ' : st.plus ? 'Hand-Carved ' : '') + look;
      st.name = (st.proper ? '“' + st.proper + '” ' : '') + (st.plus === 2 ? 'Signed Hand-Carved ' : st.plus ? 'Hand-Carved ' : '') + look + (st.place && !st.plus && !st.style ? ' ' + st.place : '');
      stamps.push(st);
    }
    const PLANE = Math.floor(r() * 16777216) / 16777216 < 0.0145;
    { const here = stamps.filter(s => s.here); if (PLANE && here.length) { const st = here[here.length - 1]; st.k = 'plane'; st.style = ''; st.place = null; st.proper = null; st.plus = 0; st.guest = true; st.name = 'The Floatplane from Bush Mail'; st.short = 'Floatplane from Bush Mail'; st.tier = 5; } }
    const haul = stamps.filter(s => s.here);
    // two rare stamps: one whose prints come alive (about 1 in 18), one with a mind of its own that stamps by itself when left alone (about 1 in 60)
    const rareR = r(), LIVELY = ['bee', 'fish', 'snail', 'leaf', 'moon', 'star'];
    let lively = null, mischief = null;
    if (rareR < 0.005) mischief = haul[Math.floor(r() * haul.length)];
    else if (rareR < 0.024) { const cands = haul.filter(q => LIVELY.includes(q.k)); if (cands.length) lively = cands[Math.floor(r() * cands.length)]; }
    if (mischief) { mischief.name = 'The ' + NAMES[mischief.k] + ' with a Mind of Its Own'; mischief.short = NAMES[mischief.k] + ', restless'; mischief.tier += 6; }
    if (lively) { lively.name = 'A Lively ' + NAMES[lively.k] + (lively.place ? ' ' + lively.place : ''); lively.short = NAMES[lively.k] + ', lively'; lively.tier += 4; }
    // each stamp's tier: hand-carved or a stamp with a name is Core; signed, lively or the guest Chase; the one with a mind of its own Legend
    for (const st of stamps) st.tn = st === mischief ? 'Legend' : st === lively || st.guest || st.plus === 2 ? 'Chase' : st.plus || st.proper ? 'Core' : 'Common';
    // the colour tier (the re-tier, docs/RETIER-07.md): a stamp's own chance, ln(the likeliest name's chance / its own), from the
    // tables above (a name of its own 0.6% in five, hand-carved 1.55%, signed 0.35%, else the cut: plain 34% or in a circle, a square or
    // outline 22% each, and a plain one's place 22% in eight), + the odds of the ink it prints in and of the paper, ln(the likeliest /
    // this one); cuts 0.78 / 1.8 / 4.0 give Core, Chase and Legend, never below the old tier. The lively one, the one with a mind of its
    // own and the guest keep theirs. st.tier and st.tn stay the old tier: the Grade and the order In the Box lists them in follow them.
    // No draws here.
    {
      const CTN = ['Common', 'Core', 'Chase', 'Legend'], RK = { Common: 0, Core: 1, Chase: 2, Legend: 3 };
      const shareOf = st => (st.proper ? 0.006 / 5 : 0.994) * (st.plus === 2 ? 0.0035 : st.plus ? 0.0155 : 0.981 * (st.style ? 0.22 : (st.proper ? 1 : 0.34) * (st.place ? 0.22 / 8 : 0.78)));
      const top = 0.994 * 0.981 * 0.34 * 0.78, setOdds = Math.log(10 / { Violet: 10, Vermilion: 9, Indigo: 9, Black: 8, 'Leaf Green': 5, Gold: 2 }[inkC.n]) + Math.log(10 / { 'Kraft Paper': 10, 'Manila Card': 7, 'Ledger Paper': 6 }[PAPER.n]);
      for (const st of stamps) { if (st === mischief || st === lively || st.guest) { st.ct = st.tn; continue; } const s = Math.log(top / shareOf(st)) + setOdds; st.ct = CTN[Math.max(RK[st.tn], s >= 4.0 ? 3 : s >= 1.8 ? 2 : s >= 0.78 ? 1 : 0)]; }
    }
    const score = haul.reduce((s, st) => s + 1 + st.tier * 1.5, 0) + (full ? 5 : 0) + (inkC.rare ? 4 : 0);
    const RK = { Common: 0, Core: 1, Chase: 2, Legend: 3 };
    // the handles: a look drawn last, so nothing counted moves; dealt at mint
    const HAND0 = W(HANDLES), HANDLE = dl == null ? HAND0 : HANDLES[(dl * 2 + 3) % HANDLES.length];
    const rows = [
      ['Grade', score >= 14 ? 'Collector’s Set' : score >= 8.5 ? 'Craft Set' : score >= 5 ? 'Starter Set' : 'Odds and Ends'],
      ['Ink', inkC.n],
      ['Paper', PAPER.n],
      ['Kept In', keptName(SET, STAGE)],
      ['Handles', HANDLE.n],
      ['Light', MOOD.n],
      ['In the Box', haul.slice().sort((p, q) => RK[q.tn] - RK[p.tn]).map(st => st.name).join(', ')],
    ];
    const tg = new Set();
    for (const st of haul) if (!tg.has(st.name)) { tg.add(st.name); rows.push(['__tier|In the Box|' + st.name, st.ct]); }
    return { rows, inkC, PAPER, SET, MOOD, STAGE, HANDLE, full, stamps, haul, lively, mischief };
  }
  // the Grade sums up the set (its stamps' old tiers, a full set, gold ink): a joint of one (tools/roll-measure.cjs,
  // 1,000,000 calls of natural)
  const JOINT = {"Starter Set":446564,"Odds and Ends":403348,"Craft Set":115174,"Collector’s Set":34914};
  const tot = l => l.reduce((a, e) => a + e.w, 0), of = l => { const o = {}, T = tot(l); for (const e of l) o[e.n] = (o[e.n] || 0) + e.w / T; return o; };
  const KEPT = {}; { const ST = tot(SETS), GT = tot(STAGES); for (const s of SETS) for (const g of STAGES) { const k = keptName(s, g.n); KEPT[k] = (KEPT[k] || 0) + s.w / ST * g.w / GT; } }
  const traits = {
    'Grade': { joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'Ink': { look: true, values: of(INKS) },
    'Paper': { values: of(PAPERS) },
    'Kept In': { look: true, values: KEPT },
    'Light': { look: true, values: of(MOODS) },
    'Handles': { values: of(HANDLES) },
    'In the Box': { list: true },
  };
  // deal (the site's, at mint: { card, of }) rides in fix, so __pick keeps it; the lab deals nothing
  return { traits, natural, roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, joint: JOINT, keys: ['Grade'], fixOf: deal && deal.card != null ? () => ({ deal: { card: deal.card, of: deal.of } }) : undefined }) };
})(Math));
// ==== end roll ====
Proto.add({
  num: 276,
  name: 'Rubber Stamps', countTraits: ["Grade", "Paper", "Handles"],
  fam: 'Stitched & Inked',
  grid: 125,
  recipe: 'A set of chubby rubber stamps on a desk after hours (turned knobs, tall office pegs, mushroom caps, bar grips or plain blocks), in a wooden box, a painted tin, a toy printing set or office bakelite, the best of them pressed big on its test sheet, seen from above with the wall behind: two to eight stamps, never two alike, out of forty-four pictures (an anchor, a sun, an oak leaf, a mackerel, a cottage, a teacup, a bee, a snail, a star, a moon, a heart, a sitting cat, an owl, a rabbit, a sparrow, a butterfly, a toadstool, a daisy, an oak and a fir tree, a key, a crown, a sailing ship, a bicycle, an umbrella, an apple, a pear, an acorn, a cloud, a feather, a scallop shell, a whale, a mouse, a kettle, a bell, a horseshoe, a clover, a lighthouse, a windmill, an envelope, a carrot, a rocket, a balloon, a hedgehog), each cut plain, in a circle, in a square or as an outline, and some bought somewhere (the craft fair, the corner post office, a Christmas cracker). They sit in a deep box, a tall box, a stepped rack or a box with its index lid open, with an ink pad in its tin and the test sheet, tried out with each stamp. Rarer stamps are hand-carved (they print in two inks) or have a name of their own, rarer still signed by their carver or with prints that come alive, and very rarely one has a mind of its own and stamps by itself when you leave it; the foot of the sheet names the stamp you hold in its tier colour. Now and then one stamp is cut with the floatplane from Bush Mail. Now and then a small night critter (a frog, a tortoise, a gecko, a spider, a caterpillar, a bat, a moth or a firefly) is about the desk, napping, sitting or circling the lamp. The ink, the paper, the wood, the wall and the light (a desk lamp, the window at first light, a late table lamp) vary.',
  interactive: 'Tap or drag a stamp to pick it up, tap the ink pad to ink it, tap the sheet to stamp; the ink runs out. Tap a print to fetch its stamp, tap the desk to set a stamp down or knock. Try every stamp in the set for a surprise; a full sheet tears off.',
  music: true,
  seed: 22,
  make(c) {
    // the cute pass (2026-11-18/19): the shared 125 grid, every pixel placed on it; after hours again (a deep blue-violet night, one
    // warm pool); fewer, chubbier stamps with plain candy handles (the hero bigger, at the front), spare ones put away in pockets
    const S = c.size, ctx = c.ctx, G = 125;
    // ---- a counter-based hash generator ----
    let key = 0x2545f491, ctr = 0;
    for (let i = 2; i < 66; i += 2) key = Math.imul(key ^ parseInt(c.hash.slice(i, i + 2), 16), 0x01000193) + (key >>> 21) >>> 0;
    const mixH = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return x >>> 0; };
    const R = () => mixH(key, ctr++) / 4294967296;
    const N = (a, b, s) => mixH(mixH(a * 73856093 ^ b * 19349663, s), key) / 4294967296;
    const W = l => { let t = 0; for (const e of l) t += e.w; let r = R() * t; for (const e of l) if ((r -= e.w) < 0) return e; return l[0]; };
    // a second stream for the finish: the room's colours and light, so the layout never moves
    let ctr2 = 0; const R2 = () => mixH(key ^ 0x6a09e667, ctr2++) / 4294967296;
    // OKLCH to sRGB 0..255 and back
    const okl = (L, C, h) => { const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      const f = x => { x = Math.max(0, Math.min(1, x)); return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055); };
      return [f(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), f(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), f(-0.0041960863 * l - 0.7034186147 * m + 1.707612701 * s)]; };
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const toLch = q => { const r = lin(q[0]), g = lin(q[1]), b = lin(q[2]);
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
      return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
    const lerpA = (h, g, u) => { const d = ((g - h + 540) % 360) - 180; return h + d * u; };
    const rampOf = (h, cc, L0, L1, n, aH, kH) => { const o = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), hh = t < 0.5 ? lerpA(h, aH, (0.5 - t) * 0.5) : lerpA(h, kH, (t - 0.5) * 0.4); o.push(okl(L0 + (L1 - L0) * t, cc * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.15))), hh)); } return o; };
    const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const cl = v => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const P = q => (0xff000000 | (cl(q[2]) << 16) | (cl(q[1]) << 8) | cl(q[0])) >>> 0;
    const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    const ink = (p, i, u) => mix(p, [p[0] * i[0] / 255, p[1] * i[1] / 255, p[2] * i[2] / 255], u);   // ink multiplies the paper
    const WHITE = [255, 255, 255];
    const BAYM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAYM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

    // ---- the ink, paper, set and light, and the stamps: rolled first (the roll block above); the art draws what it's handed ----
    const RS = ProtoRolls.state(c, 276);
    const inkC = RS.inkC, IC = hx(inkC.c), IC2 = hx(inkC.n === 'Vermilion' ? '#2a3a86' : '#d23a26');
    const SET = RS.SET, MOOD = RS.MOOD, STAGE = RS.STAGE, HK = RS.HANDLE.k, late = MOOD.n === 'Late Evening', lampOn = !MOOD.win;
    // the sheet's own stock: the rolled paper, its tone nudged a little per print
    const PAPER = (() => { const P0 = RS.PAPER, v = 1 + (R2() - 0.5) * 0.06, w = (R2() - 0.5) * 0.05, j = q => [q[0] * v * (1 + w), q[1] * v, q[2] * v * (1 - w)]; return Object.assign({}, P0, { c: j(P0.c), f: j(P0.f), back: j(P0.back) }); })();
    const DESK = W([{ n: 'Oak Desk', w: 3 }, { n: 'Walnut Desk', w: 1 }, { n: 'Ash Desk', w: 5 }, { n: 'Painted Desk', w: 5 }, { n: 'Leather', w: 2 }, { n: 'Cutting Mat', w: 4 }, { n: 'Slate Lino', w: 4 }, { n: 'Cork', w: 3 }]).n;
    const flip = R() < 0.5, LS0 = R() < 0.55 ? -1 : 1;
    // ---- the camera, by the light and how the set is kept: the set along the front (the sheet behind it), at the back (the
    // sheet in front), or a tall box down one side. The desk lamp seen from nearly overhead (little wall) or standing at the back,
    // the window with a tall wall, the late lamp at the back. Whole rows of wall, nothing squeezed.
    const back = STAGE === 'lid' || (STAGE === 'rack' && R2() < 0.5), front = !back && STAGE !== 'side';
    const LS = front ? LS0 : flip ? -1 : 1, SDX = -LS;   // LS: the light comes from the left (-1) or the right (+1); shadows fall away
    const lampX = LS < 0 ? 26 + Math.round(R() * 16) : G - 27 - Math.round(R() * 16);   // the lamp wholly inside the picture
    // kraft is a warm light tan here, never a muddy parcel brown
    if (PAPER.n === 'Kraft Paper') for (const k of ['c', 'f', 'back']) PAPER[k] = mix(PAPER[k], [252, 238, 210], 0.5);
    if (inkC.n === 'Black') { IC[0] = 64; IC[1] = 56; IC[2] = 78; }   // black ink prints a soft charcoal-plum, never a hole in the picture
    const H0 = Math.round(MOOD.n === 'Desk Lamp' ? (front ? 8 + R2() * 8 : 12 + R2() * 8) : MOOD.win ? (front ? 16 + R2() * 4 : 18 + R2() * 6) : 14 + R2() * (front ? 3 : 6));

    // ---- the stamps ----
    const rgbP = h => P(hx(h));
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] };
    const stamps = RS.stamps, haul = RS.haul, lively = RS.lively, mischief = RS.mischief;
    // ---- a stamp's picture on an n x n grid: 1 ink, 2 a second-ink detail on carved stamps ----
    function motif(k, n, style) {
      const m = new Uint8Array(n * n);
      const poly = pts => (u, v) => { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
      const at = (fn, v = 1) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + 0.5) / n, w = (y + 0.5) / n; if (fn(u, w)) m[y * n + x] = v; } };
      const E = (cu, cv, ru, rv) => (u, v) => ((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2 <= 1;
      const ring = (cu, cv, r0, r1) => (u, v) => { const d = Math.hypot(u - cu, v - cv); return d >= r0 && d <= r1; };
      const seg = (u0, v0, u1, v1, wd) => (u, v) => { const dx = u1 - u0, dy = v1 - v0, t = Math.max(0, Math.min(1, ((u - u0) * dx + (v - v0) * dy) / (dx * dx + dy * dy))); return Math.hypot(u - u0 - dx * t, v - v0 - dy * t) <= wd; };
      const clear = fn => at(fn, 0);
      switch (k) {
        case 'anchor': at(ring(0.5, 0.14, 0.06, 0.13)); at(seg(0.5, 0.22, 0.5, 0.86, 0.065)); at(seg(0.26, 0.32, 0.74, 0.32, 0.055)); at((u, v) => { const d = Math.hypot(u - 0.5, v - 0.5); return d > 0.3 && d < 0.41 && v > 0.62; }); at(seg(0.12, 0.62, 0.2, 0.7, 0.065), 2); at(seg(0.88, 0.62, 0.8, 0.7, 0.065), 2); break;
        case 'sun': at(E(0.5, 0.5, 0.24, 0.24)); clear(E(0.5, 0.5, 0.15, 0.15)); at(E(0.5, 0.5, 0.09, 0.09), 2); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; at(seg(0.5 + Math.cos(a) * 0.3, 0.5 + Math.sin(a) * 0.3, 0.5 + Math.cos(a) * 0.47, 0.5 + Math.sin(a) * 0.47, 0.045)); } break;
        case 'leaf': at((u, v) => { const t = (v - 0.06) / 0.8; if (t < 0 || t > 1) return false; const w = 0.32 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.1)), 0.8) * (0.7 + 0.3 * Math.abs(Math.sin(t * Math.PI * 3.5))); return Math.abs(u - 0.5) < w; }); at(seg(0.5, 0.1, 0.5, 0.86, 0.03), 2); at(seg(0.5, 0.84, 0.47, 0.98, 0.045), 2); break;
        case 'fish': at(E(0.44, 0.5, 0.35, 0.22)); at((u, v) => u > 0.72 && u < 0.97 && Math.abs(v - 0.5) < (u - 0.72) * 1.3); clear(E(0.24, 0.44, 0.06, 0.06)); at(E(0.24, 0.44, 0.025, 0.025), 2); break;
        case 'cottage': at((u, v) => v > 0.12 && v < 0.44 && Math.abs(u - 0.5) < (v - 0.06) * 1.2); at((u, v) => u > 0.16 && u < 0.84 && v >= 0.44 && v < 0.9); clear((u, v) => u > 0.42 && u < 0.58 && v > 0.6 && v < 0.9); clear((u, v) => u > 0.24 && u < 0.36 && v > 0.54 && v < 0.68); clear((u, v) => u > 0.64 && u < 0.76 && v > 0.54 && v < 0.68); at((u, v) => u > 0.66 && u < 0.76 && v > 0.08 && v < 0.3); at((u, v) => v > 0.92 && v < 0.98 && u > 0.04 && u < 0.96, 2); break;
        case 'teacup': at((u, v) => v > 0.36 && v < 0.78 && Math.abs(u - 0.44) < 0.32 - (v - 0.36) * 0.3); at(ring(0.8, 0.52, 0.06, 0.13)); at(E(0.46, 0.84, 0.4, 0.065)); clear(E(0.44, 0.38, 0.28, 0.035)); for (let i = 0; i < 2; i++) for (let v = 0.06 + i * 0.05; v < 0.27; v += 0.02) { const u0 = 0.36 + i * 0.16 + 0.05 * Math.sin(v * 26 + i * 2), u1 = 0.36 + i * 0.16 + 0.05 * Math.sin((v + 0.02) * 26 + i * 2); at(seg(u0, v, u1, v + 0.02, 0.032), 2); } break;
        case 'bee': at(E(0.5, 0.64, 0.38, 0.27)); for (const cu of [0.45, 0.64]) clear((u, v) => Math.abs(u - cu) < 0.05 && ((u - 0.5) / 0.38) ** 2 + ((v - 0.64) / 0.27) ** 2 < 0.8); at(poly([[0.85, 0.56], [0.99, 0.64], [0.85, 0.72]])); at(E(0.44, 0.24, 0.13, 0.13), 2); at(E(0.64, 0.2, 0.11, 0.11), 2); if (n >= 28) { clear(E(0.44, 0.24, 0.06, 0.06)); clear(E(0.64, 0.2, 0.05, 0.05)); at(seg(0.2, 0.46, 0.12, 0.3, 0.03)); } break;
        case 'snail': at((u, v) => Math.hypot(u - 0.56, v - 0.46) < 0.31); for (let a = 0; a < 12; a += 0.05) { const r = 0.26 - a * 0.02; if (r < 0.02) break; clear(seg(0.56 + Math.cos(a) * r, 0.46 + Math.sin(a) * r, 0.56 + Math.cos(a + 0.05) * r, 0.46 + Math.sin(a + 0.05) * r, 0.022)); } at((u, v) => v > 0.74 && v < 0.87 && u > 0.08 && u < 0.92); at(seg(0.16, 0.76, 0.1, 0.5, 0.045), 2); at(seg(0.2, 0.76, 0.24, 0.52, 0.04), 2); break;
        case 'star': at((u, v) => { const a = Math.atan2(v - 0.54, u - 0.5), d = Math.hypot(u - 0.5, v - 0.54), k2 = Math.cos(5 * (a + Math.PI / 2)); return d < 0.2 + 0.27 * Math.pow(Math.max(0, (k2 + 1) / 2), 3); }); clear(E(0.5, 0.54, 0.1, 0.1)); at(E(0.5, 0.54, 0.05, 0.05), 2); break;
        case 'moon': at(E(0.5, 0.5, 0.41, 0.41)); clear(E(0.66, 0.42, 0.34, 0.36)); at(E(0.8, 0.2, 0.045, 0.045), 2); at(E(0.86, 0.66, 0.04, 0.04), 2); break;
        case 'heart': at((u, v) => { const x = (u - 0.5) / 0.4, y = -(v - 0.52) / 0.4 + 0.15; return (x * x + y * y - 1) ** 3 - x * x * y * y * y <= 0; }); at(E(0.36, 0.36, 0.06, 0.05), 2); break;
        case 'cat': at(E(0.48, 0.68, 0.25, 0.26)); at(E(0.48, 0.34, 0.19, 0.17)); at(poly([[0.3, 0.32], [0.31, 0.06], [0.46, 0.2]])); at(poly([[0.66, 0.32], [0.65, 0.06], [0.5, 0.2]])); at(seg(0.7, 0.88, 0.86, 0.74, 0.05)); at(seg(0.86, 0.74, 0.85, 0.58, 0.05)); at(seg(0.3, 0.94, 0.68, 0.94, 0.03), 2); break;
        case 'owl': at(E(0.5, 0.55, 0.3, 0.38)); clear(E(0.38, 0.42, 0.1, 0.1)); clear(E(0.62, 0.42, 0.1, 0.1)); at(E(0.38, 0.42, 0.045, 0.045), 2); at(E(0.62, 0.42, 0.045, 0.045), 2); at(poly([[0.24, 0.24], [0.3, 0.06], [0.4, 0.2]])); at(poly([[0.76, 0.24], [0.7, 0.06], [0.6, 0.2]])); clear(poly([[0.46, 0.52], [0.54, 0.52], [0.5, 0.62]])); break;
        case 'rabbit': at(E(0.42, 0.7, 0.3, 0.22)); at(E(0.68, 0.48, 0.19, 0.17)); at(E(0.58, 0.2, 0.07, 0.18)); at(E(0.76, 0.2, 0.07, 0.18)); at(E(0.6, 0.9, 0.13, 0.06)); at(E(0.13, 0.66, 0.09, 0.09), 2); clear(E(0.74, 0.45, 0.03, 0.035)); break;
        case 'bird': at(E(0.46, 0.56, 0.27, 0.17)); at(E(0.72, 0.42, 0.12, 0.11)); at(poly([[0.82, 0.38], [0.95, 0.44], [0.82, 0.48]])); at(poly([[0.08, 0.36], [0.24, 0.52], [0.08, 0.6]])); clear(E(0.75, 0.4, 0.03, 0.03)); at(seg(0.44, 0.72, 0.42, 0.9, 0.04), 2); at(seg(0.54, 0.72, 0.56, 0.9, 0.04), 2); break;
        case 'butterfly': at(E(0.31, 0.36, 0.19, 0.21)); at(E(0.69, 0.36, 0.19, 0.21)); at(E(0.34, 0.7, 0.14, 0.15)); at(E(0.66, 0.7, 0.14, 0.15)); clear(seg(0.5, 0.18, 0.5, 0.9, 0.04)); at(seg(0.5, 0.24, 0.5, 0.86, 0.028), 2); at(seg(0.48, 0.24, 0.38, 0.06, 0.02)); at(seg(0.52, 0.24, 0.62, 0.06, 0.02)); clear(E(0.3, 0.34, 0.06, 0.06)); clear(E(0.7, 0.34, 0.06, 0.06)); break;
        case 'mushroom': at((u, v) => v < 0.5 && ((u - 0.5) / 0.42) ** 2 + ((v - 0.5) / 0.38) ** 2 <= 1); at((u, v) => u > 0.38 && u < 0.62 && v >= 0.48 && v < 0.88); clear(E(0.34, 0.32, 0.07, 0.06)); clear(E(0.62, 0.24, 0.06, 0.05)); clear(E(0.7, 0.4, 0.05, 0.04)); at(seg(0.18, 0.9, 0.82, 0.9, 0.03), 2); break;
        case 'daisy': for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; at(E(0.5 + Math.cos(a) * 0.28, 0.5 + Math.sin(a) * 0.28, 0.12, 0.12)); } clear(E(0.5, 0.5, 0.17, 0.17)); at(E(0.5, 0.5, 0.11, 0.11), 2); break;
        case 'tree': at(E(0.5, 0.38, 0.35, 0.3)); at(E(0.3, 0.48, 0.16, 0.14)); at(E(0.7, 0.48, 0.16, 0.14)); at((u, v) => u > 0.44 && u < 0.56 && v > 0.58 && v < 0.92); at(seg(0.18, 0.93, 0.82, 0.93, 0.03), 2); break;
        case 'pine': for (const [vt, w] of [[0.06, 0.2], [0.26, 0.3], [0.46, 0.4]]) at((u, v) => v > vt && v < vt + 0.3 && Math.abs(u - 0.5) < (v - vt) / 0.3 * w); at((u, v) => u > 0.45 && u < 0.55 && v > 0.76 && v < 0.94); at(E(0.5, 0.06, 0.05, 0.05), 2); break;
        case 'key': at(ring(0.25, 0.5, 0.07, 0.17)); at(seg(0.42, 0.5, 0.92, 0.5, 0.05)); at(seg(0.8, 0.5, 0.8, 0.68, 0.05)); at(seg(0.9, 0.5, 0.9, 0.62, 0.05)); at(E(0.25, 0.5, 0.04, 0.04), 2); break;
        case 'crown': at(poly([[0.12, 0.76], [0.12, 0.3], [0.31, 0.52], [0.5, 0.2], [0.69, 0.52], [0.88, 0.3], [0.88, 0.76]])); at(seg(0.12, 0.84, 0.88, 0.84, 0.04), 2); at(E(0.5, 0.16, 0.05, 0.05), 2); clear(E(0.3, 0.64, 0.05, 0.05)); clear(E(0.5, 0.64, 0.05, 0.05)); clear(E(0.7, 0.64, 0.05, 0.05)); break;
        case 'ship': at(poly([[0.08, 0.62], [0.92, 0.62], [0.78, 0.82], [0.22, 0.82]])); at(seg(0.5, 0.08, 0.5, 0.62, 0.03)); at(poly([[0.47, 0.12], [0.47, 0.56], [0.18, 0.56]])); at(poly([[0.54, 0.18], [0.54, 0.56], [0.8, 0.56]])); at(seg(0.06, 0.91, 0.94, 0.91, 0.025), 2); break;
        case 'bicycle': at(ring(0.24, 0.66, 0.13, 0.19)); at(ring(0.76, 0.66, 0.13, 0.19)); at(seg(0.24, 0.66, 0.45, 0.4, 0.035)); at(seg(0.45, 0.4, 0.76, 0.66, 0.035)); at(seg(0.45, 0.4, 0.66, 0.4, 0.035)); at(seg(0.66, 0.4, 0.76, 0.66, 0.035)); at(seg(0.4, 0.32, 0.5, 0.32, 0.04)); at(seg(0.66, 0.4, 0.62, 0.26, 0.035)); at(seg(0.58, 0.26, 0.68, 0.26, 0.03), 2); break;
        case 'umbrella': at((u, v) => v < 0.46 && ((u - 0.5) / 0.45) ** 2 + ((v - 0.46) / 0.36) ** 2 <= 1); for (const cu of [0.27, 0.5, 0.73]) clear(E(cu, 0.5, 0.115, 0.07)); at(seg(0.5, 0.44, 0.5, 0.84, 0.035)); at((u, v) => { const d = Math.hypot(u - 0.42, v - 0.84); return d > 0.045 && d < 0.11 && v > 0.84; }); at(E(0.5, 0.08, 0.04, 0.04), 2); break;
        case 'apple': at(E(0.5, 0.58, 0.35, 0.32)); clear(E(0.5, 0.26, 0.08, 0.05)); at(seg(0.5, 0.3, 0.55, 0.1, 0.035)); at(E(0.67, 0.16, 0.11, 0.05), 2); clear(E(0.36, 0.48, 0.05, 0.08)); break;
        case 'pear': at(E(0.5, 0.68, 0.3, 0.26)); at(E(0.5, 0.38, 0.17, 0.2)); at(seg(0.5, 0.2, 0.57, 0.06, 0.03)); at(E(0.67, 0.12, 0.09, 0.04), 2); break;
        case 'acorn': at(E(0.5, 0.62, 0.24, 0.28)); at((u, v) => v < 0.44 && ((u - 0.5) / 0.32) ** 2 + ((v - 0.44) / 0.2) ** 2 <= 1, 2); at(seg(0.5, 0.26, 0.5, 0.1, 0.035)); clear(E(0.42, 0.6, 0.04, 0.1)); break;
        case 'cloud': at(E(0.31, 0.58, 0.2, 0.16)); at(E(0.54, 0.46, 0.25, 0.22)); at(E(0.74, 0.6, 0.18, 0.15)); at((u, v) => u > 0.13 && u < 0.9 && v > 0.56 && v < 0.74); for (const cu of [0.32, 0.52, 0.72]) at(seg(cu, 0.82, cu - 0.04, 0.94, 0.02), 2); break;
        case 'feather': at((u, v) => { const t = (u - 0.08) / 0.84; if (t < 0 || t > 1) return false; const c = 0.82 - t * 0.64, w = 0.24 * Math.sin(Math.PI * t); return Math.abs(v - c) < w; }); at(seg(0.1, 0.8, 0.9, 0.2, 0.03), 2); at(seg(0.04, 0.9, 0.16, 0.78, 0.04), 2); break;
        case 'shell': at((u, v) => v < 0.76 && Math.hypot(u - 0.5, (v - 0.76) * 1.1) < 0.46); for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.32; clear(seg(0.5, 0.74, 0.5 + Math.cos(a) * 0.44, 0.76 + Math.sin(a) * 0.4, 0.018)); } at((u, v) => u > 0.38 && u < 0.62 && v > 0.74 && v < 0.88); at(seg(0.38, 0.88, 0.62, 0.88, 0.03), 2); break;
        case 'whale': at(E(0.46, 0.56, 0.36, 0.2)); at(poly([[0.78, 0.5], [0.96, 0.3], [0.98, 0.44], [0.86, 0.58]])); clear(E(0.24, 0.52, 0.03, 0.03)); clear(seg(0.14, 0.62, 0.4, 0.66, 0.02)); at(seg(0.38, 0.34, 0.34, 0.16, 0.025), 2); at(seg(0.38, 0.34, 0.44, 0.17, 0.025), 2); break;
        case 'mouse': at(E(0.46, 0.62, 0.27, 0.18)); at(E(0.74, 0.52, 0.11, 0.1)); at(E(0.66, 0.38, 0.09, 0.09)); clear(E(0.66, 0.38, 0.045, 0.045)); at(E(0.66, 0.38, 0.03, 0.03), 2); at(seg(0.2, 0.68, 0.04, 0.5, 0.025)); clear(E(0.77, 0.49, 0.02, 0.02)); break;
        case 'kettle': at(E(0.48, 0.62, 0.32, 0.25)); at(poly([[0.74, 0.58], [0.96, 0.36], [0.98, 0.42], [0.8, 0.68]])); at(ring(0.48, 0.38, 0.12, 0.18)); clear((u, v) => v > 0.38 && v < 0.42 && Math.abs(u - 0.48) < 0.2); at(E(0.48, 0.34, 0.06, 0.04), 2); break;
        case 'bell': at(poly([[0.2, 0.78], [0.27, 0.42], [0.38, 0.22], [0.62, 0.22], [0.73, 0.42], [0.8, 0.78]])); at(seg(0.12, 0.8, 0.88, 0.8, 0.05)); at(E(0.5, 0.9, 0.06, 0.06), 2); at(seg(0.5, 0.22, 0.5, 0.1, 0.035)); break;
        case 'horseshoe': at((u, v) => { const d = Math.hypot(u - 0.5, v - 0.46); return d > 0.21 && d < 0.38 && v < 0.88; }); clear((u, v) => v > 0.64 && Math.abs(u - 0.5) < 0.21); for (let i = 0; i < 6; i++) { const a = Math.PI * (0.95 + i * 0.22); clear(E(0.5 + Math.cos(a) * 0.3, 0.46 + Math.sin(a) * 0.3, 0.025, 0.025)); } at(seg(0.18, 0.88, 0.26, 0.88, 0.03), 2); at(seg(0.74, 0.88, 0.82, 0.88, 0.03), 2); break;
        case 'clover': for (const an of [-90, 30, 150]) { const r = an * Math.PI / 180; at(E(0.5 + Math.cos(r) * 0.19, 0.45 + Math.sin(r) * 0.19, 0.17, 0.17)); } at(seg(0.5, 0.56, 0.6, 0.94, 0.045), 2); break;
        case 'lighthouse': at(poly([[0.4, 0.22], [0.6, 0.22], [0.67, 0.9], [0.33, 0.9]])); clear((u, v) => v > 0.42 && v < 0.49); clear((u, v) => v > 0.64 && v < 0.71); at((u, v) => u > 0.38 && u < 0.62 && v > 0.08 && v < 0.2, 2); at(seg(0.64, 0.14, 0.94, 0.06, 0.02), 2); at(seg(0.36, 0.14, 0.06, 0.06, 0.02), 2); break;
        case 'windmill': at(poly([[0.38, 0.92], [0.44, 0.42], [0.56, 0.42], [0.62, 0.92]])); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; at(seg(0.5, 0.4, 0.5 + Math.cos(a) * 0.38, 0.4 + Math.sin(a) * 0.38, 0.055)); } clear((u, v) => u > 0.47 && u < 0.53 && v > 0.78 && v < 0.92); at(E(0.5, 0.4, 0.05, 0.05), 2); break;
        case 'envelope': at((u, v) => u > 0.1 && u < 0.9 && v > 0.24 && v < 0.76); clear(seg(0.13, 0.27, 0.5, 0.53, 0.025)); clear(seg(0.87, 0.27, 0.5, 0.53, 0.025)); at((u, v) => u > 0.7 && u < 0.84 && v > 0.32 && v < 0.44, 2); break;
        case 'carrot': at(poly([[0.12, 0.32], [0.42, 0.13], [0.9, 0.92]])); at(seg(0.26, 0.2, 0.12, 0.04, 0.045), 2); at(seg(0.3, 0.18, 0.36, 0.02, 0.045), 2); break;
        case 'rocket': at(poly([[0.5, 0.05], [0.65, 0.3], [0.65, 0.7], [0.35, 0.7], [0.35, 0.3]])); at(poly([[0.35, 0.5], [0.18, 0.78], [0.35, 0.7]])); at(poly([[0.65, 0.5], [0.82, 0.78], [0.65, 0.7]])); clear(E(0.5, 0.38, 0.07, 0.07)); at(poly([[0.42, 0.72], [0.58, 0.72], [0.5, 0.95]]), 2); break;
        case 'balloon': at(E(0.5, 0.38, 0.3, 0.33)); clear(E(0.38, 0.25, 0.06, 0.08)); at(poly([[0.43, 0.7], [0.57, 0.7], [0.5, 0.79]])); at(seg(0.5, 0.77, 0.5, 0.97, 0.03), 2); break;
        case 'hedgehog': at((u, v) => v < 0.74 && ((u - 0.46) / 0.36) ** 2 + ((v - 0.74) / 0.42) ** 2 <= 1 + 0.18 * Math.abs(Math.sin(Math.atan2(v - 0.74, u - 0.46) * 9))); at(poly([[0.76, 0.56], [0.95, 0.68], [0.76, 0.76]])); at(E(0.96, 0.68, 0.03, 0.03), 2); clear(E(0.8, 0.62, 0.02, 0.02)); at(seg(0.2, 0.8, 0.8, 0.8, 0.03), 2); break;
        case 'plane': at(poly([[0.1, 0.4], [0.2, 0.33], [0.7, 0.35], [0.94, 0.28], [0.95, 0.4], [0.7, 0.48], [0.2, 0.5], [0.1, 0.46]])); clear(E(0.27, 0.39, 0.045, 0.03)); at(poly([[0.84, 0.31], [0.9, 0.1], [0.97, 0.1], [0.95, 0.31]])); at(seg(0.2, 0.27, 0.6, 0.27, 0.045)); at(seg(0.3, 0.29, 0.36, 0.35, 0.02)); at(seg(0.06, 0.26, 0.06, 0.6, 0.03), 2); at(E(0.44, 0.75, 0.33, 0.065)); at(seg(0.3, 0.5, 0.3, 0.7, 0.025)); at(seg(0.54, 0.48, 0.54, 0.7, 0.025)); at(seg(0.08, 0.88, 0.92, 0.88, 0.02), 2); break;
        case 'rosette': at(seg(0.42, 0.6, 0.27, 0.97, 0.08)); at(seg(0.58, 0.6, 0.73, 0.97, 0.08)); at((u, v) => { const a = Math.atan2(v - 0.38, u - 0.5), d = Math.hypot(u - 0.5, v - 0.38); return d < 0.34 + 0.05 * Math.cos(a * 10); }); clear(E(0.5, 0.38, 0.22, 0.22)); at(E(0.5, 0.38, 0.14, 0.14)); break;
      }
      // the cut: a ring or a square round the picture, or only the picture's outline
      if (style) { const inside = (x, y) => x >= 0 && y >= 0 && x < n && y < n && m[y * n + x];
        if (style === 'Outline') { const c2 = m.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (c2[y * n + x] && c2[y * n + x] === 1 && [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].every(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && c2[b * n + a])) m[y * n + x] = 0; }
        else { const m0 = m.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + 0.5) / n - 0.5, w = (y + 0.5) / n - 0.5, d = style === 'in a Circle' ? Math.hypot(u, w) : Math.max(Math.abs(u), Math.abs(w)); if (d > 0.5) m[y * n + x] = 0; else if (d > 0.5 - Math.max(1.2 / n, 0.06)) m[y * n + x] = 1; else { const sx = Math.floor((u / 0.72 + 0.5) * n), sy = Math.floor((w / 0.72 + 0.5) * n); m[y * n + x] = sx >= 0 && sy >= 0 && sx < n && sy < n ? m0[sy * n + sx] : 0; } } } }
      // clean pixel lines: no lone pixels left standing, no pinholes
      for (let pass = 0; pass < 2; pass++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const v = m[y * n + x], nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (a >= 0 && b >= 0 && a < n && b < n ? m[b * n + a] : 0));
        if (v && nb.every(q => !q)) m[y * n + x] = 0; else if (!v && nb.every(q => q)) m[y * n + x] = nb[0];
      }
      return m;
    }

    // ---- the stamps' sizes: chubby, with plain chunky handles. The one that printed the big picture (the hero) is bigger
    // and stands at the front; three more stand in the set; any more nap in the pockets of the set's tray ----
    const NECK = { knob: 2, peg: 5, cap: 2, bar: 3, block: 1 }[HK];
    const SZ = { m: { hw: 10, lab: 13, fh: 16, hh: 15, neck: NECK, big: 0 }, h: { hw: 13, lab: 15, fh: 20, hh: 20, neck: NECK + (HK === 'peg' ? 1 : 0), big: 1 } };
    const headH = z => (HK === 'peg' ? z.hh - 1 : HK === 'bar' ? z.hh - 4 : z.hh);
    const htOf = z => z.fh + 4 + z.neck + headH(z);
    const HTm = htOf(SZ.m), HTh = htOf(SZ.h);

    // ---- the layout, in screen pixels (the desk is drawn square from above: a screen pixel is a desk pixel) ----
    const fx = x => (flip ? G - 1 - x : x), fxs = (a, b) => (flip ? [G - 1 - b, G - 1 - a] : [a, b]);
    let PR, PADR, BOXR = null, TRAY = null, RACK = null, LIDR = null, heroHome;
    const homesM = [], pockets = [];
    const j1 = Math.floor(R() * 3), j2 = Math.floor(R() * 3);
    if (STAGE === 'side') {
      // a tall box down one side: two stamps at the back, the hero and one more at the front, the tray's pockets below them;
      // the sheet beside it, the pad below the sheet
      const yF1 = 43 + j2, yF2 = yF1 + 45, [b0, b1] = fxs(3, 60);
      BOXR = [b0, yF1 - 12, b1, yF2 + 6]; TRAY = [b0, yF2 + 7, b1, yF2 + 30];
      homesM.push([fx(17), yF1], [fx(45), yF1], [fx(48), yF2]); heroHome = [fx(20), yF2];
      for (const [px, py] of [[12, yF2 + 9], [33, yF2 + 9], [12, yF2 + 18], [33, yF2 + 18]]) { const [a0, a1] = fxs(px, px + 17); pockets.push([a0, py, a1, py + 8]); }
      PR = [...fxs(65 + j1, 122), H0 + 3 + j1, 97];
      const px0 = 67 + Math.round(R2() * 30); PADR = [...fxs(px0, px0 + 23), 108, 118];
    } else {
      // the set along the front (the sheet behind it) or at the back (the sheet in front); the pad and the hero beside them
      const yF = (front ? 99 : STAGE === 'lid' ? 54 : Math.max(43, H0 + 13)) + j2, [b0, b1] = fxs(3, 86);
      if (STAGE === 'rack') RACK = { x0: b0, x1: b1, yb: yF, yf: yF + 13 };
      else { BOXR = [b0, yF - 12, b1, yF + 6]; TRAY = [b0, yF + 7, b1, yF + 21]; }
      if (STAGE === 'lid') LIDR = [b0 - 1, 3, b1 + 1, yF - 13];
      homesM.push([fx(20), yF], [fx(45), yF], [fx(70), yF]); heroHome = [fx(104), 120];
      for (let k = 0; k < 4; k++) { const [a0, a1] = fxs(6 + 20 * k, 23 + 20 * k); pockets.push([a0, yF + 9, a1, yF + 17]); }
      PADR = [...fxs(93, 116), 55 + j1, 65 + j1];
      PR = front ? [...fxs(3 + j1, 86), H0 + 3 + j1, yF - HTm - 2] : [...fxs(3 + j1, 86), yF + 24, 122];
    }
    PR[3] = Math.min(PR[3], 120);
    const SETR = (() => { const r = BOXR ? [BOXR[0], BOXR[1], BOXR[2], TRAY[3]] : [RACK.x0, RACK.yb - 12, RACK.x1, RACK.yb + 21]; const top = Math.min(r[1], ...homesM.map(h => h[1] - HTm)); return [r[0], LIDR ? LIDR[1] : top, r[2], r[3]]; })();
    const PADF = [PADR[0] + 2, PADR[2] + 2, PADR[1] - 2, PADR[3] - 2];   // the inked felt: x0, y0, x1, y1
    const padCx = (PADR[0] + PADR[1]) / 2, padCy = (PADR[2] + PADR[3]) / 2;
    // who stands where: the hero at the front; the lively one, the restless one and the rarest next, in the set; the rest nap
    const CRK = { Common: 0, Core: 1, Chase: 2, Legend: 3 }, bestC = haul.reduce((p, q) => (CRK[q.ct] > CRK[p.ct] || (CRK[q.ct] === CRK[p.ct] && q.tier > p.tier) ? q : p), haul[0]);
    {
      const rest = haul.filter(s => s !== bestC).sort((p, q) => (q === mischief) - (p === mischief) || (q === lively) - (p === lively) || CRK[q.ct] - CRK[p.ct] || q.tier - p.tier || p.slot - q.slot);
      const mo = [0, 1, 2], po = [0, 1, 2, 3];
      for (let i = 2; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = mo[i]; mo[i] = mo[j]; mo[j] = t; }
      for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = po[i]; po[i] = po[j]; po[j] = t; }
      for (const st of stamps) st.sz = SZ.m;
      bestC.sz = SZ.h; bestC.hx = heroHome[0]; bestC.hy = heroHome[1];
      rest.forEach((st, i) => { if (i < 3) { const h = homesM[mo[i]]; st.hx = h[0]; st.hy = h[1]; } else { const p = pockets[po[i - 3]]; st.pk = p; st.nap = true; st.hx = p[0] + 9; st.hy = p[1] + 18; } });
    }
    for (const st of haul) { st.x = st.hx; st.y = st.hy; st.z = 0; st.vz = 0; st.sq = 0; st.sv = 0; st.hz = 0; st.state = 'home'; st.inkL = 0.3 + 0.3 * N(st.slot, 1, 40); st.printed = false; st.delay = 0; st.react = 0; st.rk = ''; }
    // ==== pass 3 (2026-11-19, "faces only on creatures", "cute without trying too hard"): the stamps are plain chunky handles again,
    // no object has a face; only the night critters do, and they are a quiet find in about half the prints. All on a stream of its
    // own (R3), so nothing rolled or laid out above moves ====
    let ctr3 = 0; const R3 = () => mixH(key ^ 0x3c6ef372, ctr3++) / 4294967296, pk3 = l => l[Math.floor(R3() * l.length)];
    const shuf3 = l => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R3() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; } return o; };
    const FACES = ['dot', 'happy', 'anime', 'star', 'heart', 'wink', 'sleepy', 'cat', 'grin', 'amazed', 'determined', 'squee', 'shy', 'content', 'blep', 'whistle'];
    // a critter's resting face: mostly plain dot eyes or calm closed ones; the big shiny, star and heart eyes only now and then
    const FACEW = [['dot', 20], ['happy', 15], ['content', 14], ['sleepy', 11], ['cat', 7], ['shy', 6], ['amazed', 6], ['wink', 5], ['determined', 4], ['anime', 3], ['whistle', 3], ['star', 2], ['heart', 2]];
    const EYEK = ['line', 'line', 'line', 'plum', 'navy', 'cocoa'], CHEEKS = ['oval', 'oval', 'oval', 'none', 'none', 'freckle'], IRIS = [215, 160, 295, 30, 340, 190];
    const faceCfg = k => ({ k, eye: pk3(EYEK), cheek: k === 'content' || k === 'shy' ? 'heavy' : pk3(CHEEKS), iris: pk3(IRIS) });
    // at the small size only the faces that read there (the rest need the mid size)
    const SMALLOK = ['dot', 'happy', 'sleepy', 'wink', 'amazed', 'determined', 'content'];
    const pickFace = small => { const l = FACEW.filter(([k]) => !small || SMALLOK.includes(k)); let tot = 0; for (const o of l) tot += o[1]; let r = R3() * tot; for (const o of l) if ((r -= o[1]) < 0) return o[0]; return 'dot'; };
    const homeTop = st => st.hy - st.sz.fh - 3 - st.sz.neck - headH(st.sz);   // the top of a standing stamp's handle, at rest
    // the world is the screen: these stay for the pointer and the tests
    const toS = (x, y) => [x, y], toW = (x, y) => [x, y];

    // ---- the sheet: lying straight on the desk. Kraft is torn from a parcel, manila a printed test card with round corners,
    // ledger an open notebook spread (or, when narrow, a page of a gummed pad). The hero print beside or under the heading. ----
    const tiny = c.type.face('tiny'), micro = c.type.face('micro');
    const PW = PR[1] - PR[0] + 1, PH = PR[3] - PR[2] + 1;
    let POFF = 0;   // the sheet's slide along the desk (a nudge, or torn off): set each frame
    const p2w = (lx, ly, o = POFF) => [PR[0] + o + lx, PR[2] + ly];
    const w2p = (wx, wy, o = POFF) => [wx - PR[0] - o, wy - PR[2]];
    const PFMT = PAPER.n === 'Kraft Paper' ? 'torn' : PAPER.n === 'Manila Card' ? 'card' : PW >= 80 && PW > PH * 1.3 ? 'spread' : 'pad', GX = PFMT === 'spread' ? Math.floor(PW / 2) : -99;
    const HEADY = PFMT === 'pad' ? 11 : 8, TOP = HEADY + 3;   // the heading's baseline, and the first row under it
    const labelFit = maxW => { let LN = 0, LW = 0, ok0 = true; for (const txt of [bestC.name, bestC.short]) { for (const ff of [tiny, micro]) if (!LN && ff.width(txt) <= maxW) { LN = 1; LW = ff.width(txt); } for (const ff of [tiny, micro]) if (!LN) { const w = ff.wrap(txt, maxW); if (w.length <= 2) { LN = w.length; LW = Math.max(...w.map(l => ff.width(l))); } } } if (!LN || LW > maxW) { LN = 2; LW = maxW; ok0 = false; } return [LN, LW + 8, ok0]; };
    const wideS = PW >= PH * 1.2, HBIG = R2() < 0.34;
    let HS, HX, HY, LX0, LMAX;
    if (wideS) {
      const side = PFMT === 'spread' ? 1 : R2() < 0.5 ? -1 : 1, room = PH - TOP - 3, wr = PFMT === 'spread' ? PW - GX - 6 : Math.floor(PW * (HBIG ? 0.6 : 0.46));
      HS = Math.max(16, Math.min(room, wr, HBIG ? 52 : 28 + Math.round(R2() * 8))) & ~1;
      while (HS > 16 && !labelFit(PW - HS - 14)[2]) HS -= 2;
      HX = side > 0 ? PW - 4 - HS / 2 : 4 + HS / 2; HY = TOP + Math.floor((room - HS) / 2) + HS / 2;
      LX0 = side > 0 ? 2 : HS + 8; LMAX = PW - HS - 14;
    } else {
      const ln0 = labelFit(PW - 8)[0];
      HS = Math.max(16, Math.min(PW - 8, PH - TOP - ln0 * 7 - 8 - (HBIG ? 0 : 18), HBIG ? 52 : 30 + Math.round(R2() * 6))) & ~1;
      HX = PW / 2; HY = TOP + HS / 2; LX0 = 2; LMAX = PW - 8;
    }
    const [LN, LW] = labelFit(LMAX), LBH = LN * 7 + 4;   // the foot's label: lines, width (with its border), rows
    const heroS = p2w(HX, HY, 0);

    // ---- light (one key, banded): after hours. A deep blue-violet night of this print's own hue, flat; one warm pool lying on the
    // desk round the stamps (an oval under a desk lamp or a late table lamp, a rounded oblong of the first sun under the window), its
    // lit core and its rose rim each meeting the next on a one-pixel ordered rim. Never a cone or a wash: the characters keep their
    // candy colours, only the room darkens; a tinted floor, so nothing goes black. ----
    const AH = [242, 255, 268, 281, 294, 306][Math.floor(R2() * 6)] + (R2() - 0.5) * 10;
    const KW = late ? 0.7 + R2() * 0.3 : R2() * 0.7, KH = [34, 56, 78][Math.floor(R2() * 3)] + (R2() - 0.5) * 10 + 8 * (1 - KW), SUNH = 50 + R2() * 26;
    const BL = late ? [0.48, 0.59, 0.745, 0.895, 0.98] : [0.5, 0.61, 0.76, 0.905, 0.985];
    const BC = [0.105, 0.1, 0.075, 0.075 + 0.03 * KW, 0.04 + 0.02 * KW], BH = [0, 0.08, 0.5, 0.86, 1];
    const mulOf = q => [q[0] / 255, q[1] / 255, q[2] / 255];
    const TT = BL.map((l, k) => mulOf(okl(l, BC[k], lerpA(AH, KH, BH[k]))));
    TT.push(mulOf(okl(0.93, 0.075, SUNH)), mulOf(okl(0.985, 0.05, SUNH)));   // 5 and 6: the window's sun, its rim and its core
    const neut = (m, u) => { const l = m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11; return [m[0] + (l - m[0]) * u, m[1] + (l - m[1]) * u, m[2] + (l - m[2]) * u]; };
    const TTP = TT.map(m => neut(m, 0.5));   // the sheet's light, pulled toward neutral so white paper stays white and kraft kraft
    const FL = okl(0.24, 0.07, AH).map(v => v * 0.4);   // a tinted floor: no shadow goes black
    const TMv = v => (v < 215 ? v : 215 + (v - 215) / (1 + (v - 215) / 40));
    const lit = (q, k) => { const m = TT[k]; return [TMv(q[0] * m[0] + FL[0]), TMv(q[1] * m[1] + FL[1]), TMv(q[2] * m[2] + FL[2])]; };
    const litP = (q, k) => { const m = TTP[k]; return [TMv(q[0] * m[0] + FL[0]), TMv(q[1] * m[1] + FL[1]), TMv(q[2] * m[2] + FL[2])]; };
    const setC = [(SETR[0] + SETR[2]) / 2, (SETR[1] + SETR[3]) / 2 + 6], hcx = heroHome[0], hcy = heroHome[1] - 18;
    // the pool: centred between the hero and the set (leaning to the hero), nudged toward the lamp; sized to hold them
    let pcx = hcx * 0.6 + setC[0] * 0.4, pcy = hcy * 0.6 + setC[1] * 0.4;
    if (lampOn) pcx += (lampX - pcx) * 0.1;
    pcx = Math.round(pcx); pcy = Math.round(pcy);
    const spX = Math.abs(setC[0] - hcx), spY = Math.abs(setC[1] - hcy);
    const prx = Math.round(clamp(spX * 0.5 + 14 + R2() * 16, 32, 50)), pry = Math.round(clamp(Math.max(prx * 0.74, spY * 0.5 + 16), 26, 42));
    const PXE = MOOD.win ? 4 : 2, prm = Math.min(prx, pry), POOLB = MOOD.win ? [6, 5] : [4, 3];
    // a desk pixel's step and the step across its rim (a checker picks between them on the one-pixel rims)
    const stepAt = (x, y) => {
      const E = Math.pow((Math.abs(x + 0.5 - pcx) / prx) ** PXE + (Math.abs(y + 0.5 - pcy) / pry) ** PXE, 1 / PXE), s = (E - 1) * prm, sc2 = (E - 0.55) * prm;
      if (s >= 3) return s < 4 ? [1, 2] : [1, 1];
      if (s >= 0) return s < 1 ? [2, POOLB[1]] : [2, 2];
      if (sc2 >= 0) return sc2 < 1 ? [POOLB[1], POOLB[0]] : [POOLB[1], POOLB[1]];
      return [POOLB[0], POOLB[0]];
    };
    // on the wall, a lamp's own soft round glow (the lamp at the back of the desk, or the late lamp)
    const haloOn = (MOOD.n === 'Desk Lamp' && H0 >= 14) || late, hX = MOOD.n === 'Desk Lamp' ? lampX + (LS < 0 ? 12 : -12) : lampX, hY = late ? 9 : 8;
    const LT = new Uint8Array(G * G), LB = new Uint8Array(G * G);   // the step drawn (rims checkered), and the step a thing stands in
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      let b0 = 1, b1 = 1;
      if (y >= H0) [b0, b1] = stepAt(x, y);
      else if (haloOn) { const s = (Math.hypot((x + 0.5 - hX) / 17, (y + 0.5 - hY) / 10) - 1) * 10; if (s < 0) { b0 = 3; b1 = s >= -1 ? 2 : 3; } else if (s < 3) { b0 = 2; b1 = s >= 2 ? 1 : 2; } }
      const i = y * G + x; LT[i] = (x + y) & 1 ? b1 : b0; LB[i] = b0;
    }
    const bandAt = (x, y) => LB[clamp(Math.round(y), 0, G - 1) * G + clamp(Math.round(x), 0, G - 1)];
    // a character takes one light for all of it, the light where it stands, softened toward white: it keeps its candy colours
    const softT = (b, u = 1) => mix(TT[b], [1, 1, 1], (b >= 3 ? 0.62 : 0.78) * u), tintAt = (x, y) => softT(bandAt(x, y));
    // the small things on the desk (the pad, a pencil, an eraser, the mug) are softened halfway: lit, but never muddy
    const litM = (q, m) => [TMv(q[0] * m[0] + FL[0]), TMv(q[1] * m[1] + FL[1]), TMv(q[2] * m[2] + FL[2])];

    // ---- materials: each a ramp (line, shadow, base, lit, shine), its line about L .34 (about .28 once the night falls on it) in the material's own hue; candy-soft ----
    const ramp5 = (q, lo, hi, cb, c0 = 0.012) => { const [L, C, h] = toLch(q), Lb = clamp(L, lo, hi), Cb = Math.min(0.13, C * cb + c0);
      return [okl(0.34, Math.min(0.1, Cb * 0.8 + 0.03), lerpA(h, AH, 0.2)), okl(Lb - 0.1, Cb, lerpA(h, AH, 0.12)), okl(Lb, Cb, h), okl(Math.min(0.95, Lb + 0.07), Cb * 0.85, lerpA(h, KH, 0.15)), okl(Math.min(0.985, Lb + 0.13), Cb * 0.55, lerpA(h, KH, 0.3))]; };
    const pastel = q => { const [L, C] = toLch(q); return C < 0.035 ? okl(clamp(L + 0.3, 0.62, 0.8), 0.05, 300) : q; };   // a grey or black material turns soft lilac
    const BX = ramp5(pastel(SET.box.top), 0.76, 0.88, 0.62);   // the set's box or rack: pastel, never a deep painted colour
    const FELT = ramp5(pastel(SET.felt), 0.7, 0.82, 0.62);
    const MT = ramp5(pastel(SET.mount.front), 0.76, 0.88, 0.5);   // the stamps' wooden mounts, pale
    // the handles: candy colours. Any hue snaps to the nearest candy (pink, coral, butter, mint, sky, lilac), so a
    // set's tan or brown knobs come out butter or coral; a grey knob takes the felt's hue
    const hd = (a, b) => Math.abs(((a - b + 540) % 360) - 180), CANDY = [0, 18, 82, 160, 232, 305], candyH = h => CANDY.reduce((p, q) => (hd(h, q) < hd(h, p) ? q : p), CANDY[0]);
    const headOf = (q, jit = 0) => { const [, C, h] = toLch(q); const hh = candyH(C < 0.04 ? toLch(pastel(SET.felt))[2] : h) + jit, cc = hh > 70 && hh < 100 ? 0.135 : 0.105, Lb = hh > 70 && hh < 100 ? 0.86 : 0.82; return [okl(0.3, 0.09, hh), okl(Lb - 0.1, cc, lerpA(hh, AH, 0.1)), okl(Lb, cc * 0.9, hh), okl(Lb + 0.07, cc * 0.7, lerpA(hh, KH, 0.15)), okl(0.96, cc * 0.35, lerpA(hh, KH, 0.3))]; };
    const HDH = R2(), HD = HDH < 0.55 ? headOf(okl(0.8, 0.11, CANDY[Math.floor(R2() * 6)]), (R2() - 0.5) * 12) : headOf(SET.knob[1]);   // candy heads, or the set's own knobs
    // the hero's head: the same recipe in a saturated accent, a hue well away from the others' heads
    const hdH = toLch(HD[2])[2], ACC = [350, 232, 82, 160, 18].filter(h => hd(h, hdH) > 70), accH = ACC[Math.floor(R2() * ACC.length)], aL = accH === 82 ? 0.86 : accH === 160 ? 0.8 : 0.75, aC = accH === 82 ? 0.14 : 0.15;
    bestC.HD = [okl(0.32, 0.1, accH), okl(aL - 0.1, aC, lerpA(accH, AH, 0.1)), okl(aL, aC, accH), okl(aL + 0.07, aC * 0.75, lerpA(accH, KH, 0.15)), okl(Math.min(0.97, aL + 0.15), aC * 0.35, lerpA(accH, KH, 0.3))];
    if (HDH < 0.55 && R3() < 0.6) { const hh = toLch(bestC.HD[2])[2], l = shuf3(CANDY.filter(h => hd(h, hh) > 40)); haul.filter(st => st !== bestC && !st.HD).forEach((st, i) => { st.HD = headOf(okl(0.8, 0.11, l[i % l.length])); }); }   // a set of mixed candy handles
    const BLUSH = okl(0.78, 0.11, 6), WHT = [255, 253, 248];
    const TIN = ramp5(SET.metal ? [200, 210, 222] : [176, 184, 196], 0.66, 0.84, 1, 0.025), LAB = [244, 236, 214];

    // ---- the desk ----
    const sc = new Float32Array(G * G * 3);
    const set = (x, y, q) => { if (x < 0 || y < 0 || x >= G || y >= G) return; const i = (y * G + x) * 3; sc[i] = q[0]; sc[i + 1] = q[1]; sc[i + 2] = q[2]; };
    const SHT = [0.64, 0.62, 0.8];   // a cast shadow: lilac, never grey
    const dim = (x, y) => { if (x < 0 || y < 0 || x >= G || y >= G) return; const i = (y * G + x) * 3; sc[i] *= SHT[0]; sc[i + 1] *= SHT[1]; sc[i + 2] *= SHT[2]; };
    const gsc = (x, y) => { const i = (y * G + x) * 3; return [sc[i], sc[i + 1], sc[i + 2]]; };
    const pickH = l => l[Math.floor(R2() * l.length)] + (R2() - 0.5) * 22, jl = (R2() - 0.5) * 0.05;
    const DSPEC = { 'Oak Desk': [62 + (R2() - 0.5) * 14, 0.05, 0.64, 0.82], 'Walnut Desk': [30 + (R2() - 0.5) * 14, 0.05, 0.58, 0.76], 'Ash Desk': [80 + (R2() - 0.5) * 12, 0.045, 0.68, 0.86],
      'Painted Desk': [pickH([200, 150, 25, 95, 240, 330]), 0.075, 0.62, 0.82], 'Leather': [pickH([150, 25, 255, 55, 185]), 0.08, 0.56, 0.76],
      'Cutting Mat': [pickH([168, 232, 140, 300, 20]), 0.08, 0.6, 0.8], 'Slate Lino': [pickH([255, 280, 230, 200]), 0.035, 0.62, 0.82], 'Cork': [64 + (R2() - 0.5) * 12, 0.055, 0.66, 0.84] }[DESK];
    // the desk sits a clear value step below the sheet, so the paper is the brightest thing
    const pL = toLch(PAPER.c)[0]; let dL0 = DSPEC[2] + jl, dL1 = DSPEC[3] + jl;
    { const mid = (dL0 + dL1) / 2, cap = pL - 0.1 - R2() * 0.06; if (mid > cap) { dL0 -= mid - cap; dL1 -= mid - cap; } }
    const D = rampOf(DSPEC[0], DSPEC[1], dL0, dL1, 5, AH, KH), GOLD = rampOf(82, 0.1, 0.66, 0.88, 3, AH, KH);
    const plank = 16 + Math.floor(R() * 6) + (DESK === 'Painted Desk' ? 5 : 0), gph = R() * 6.28;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      let q = D[2];
      if (DESK === 'Oak Desk' || DESK === 'Walnut Desk' || DESK === 'Ash Desk' || DESK === 'Painted Desk') {
        const p = Math.floor((y + 3) / plank), yy = (y + 3) % plank;
        q = yy === 0 ? D[1] : yy === 1 ? D[3] : D[2];
        if (yy > 3 && DESK !== 'Painted Desk') {   // one long grain line per board, in long runs
          const off = Math.floor(N(p, 0, 31) * 200), gy = 4 + Math.floor(N(p, 1, 32) * (plank - 7)), wy = gy + Math.round(Math.sin((x + off) * 0.035 + p));
          if (yy === wy && N(Math.floor((x + off) / 19), p, 33) < 0.55) q = mix(D[2], D[1], 0.5);
        }
      } else if (DESK === 'Leather') {
        const m = Math.sin(x * 0.06 + gph) * Math.sin(y * 0.05 - gph) + 0.5 * Math.sin((x + y) * 0.03 + gph * 2);
        q = m > 0.5 ? D[3] : D[2];
        const e = Math.min(x, G - 1 - x, G - 1 - y, y - H0 + 3);
        if (e < 2) q = D[1]; else if (e === 3) q = GOLD[1];
      } else if (DESK === 'Cutting Mat') {
        if ((x % 12 === 5 || x % 12 === 6) && (y % 12 === 5 || y % 12 === 6)) q = D[3];   // its grid, as soft dots at the crossings
      } else if (DESK === 'Cork') {
        if (N(x >> 1, y >> 1, 36) < 0.025) q = D[1];   // a few crumbs, two pixels square
      } else {
        if (N(Math.floor(x / 6), y >> 1, 34) < 0.01) q = D[3];
        if (y > G - 5) q = y === G - 5 ? okl(0.9, 0.012, AH) : okl(0.76, 0.015, AH);   // the lino's aluminium edge
      }
      set(x, y, q);
    }
    const scDesk = sc.slice();

    // ---- rounded shapes, every corner a pixel step: rc lists, row by row from the corner, how many pixels are cut ----
    const RC2 = [1], RC3 = [2, 1], RC4 = [3, 1, 1];
    const inRR = (x, y, x0, y0, x1, y1, rc) => { if (x < x0 || x > x1 || y < y0 || y > y1) return false; const dy = Math.min(y - y0, y1 - y); return !(dy < rc.length && Math.min(x - x0, x1 - x) < rc[dy]); };
    const edgeRR = (x, y, x0, y0, x1, y1, rc) => !inRR(x - 1, y, x0, y0, x1, y1, rc) || !inRR(x + 1, y, x0, y0, x1, y1, rc) || !inRR(x, y - 1, x0, y0, x1, y1, rc) || !inRR(x, y + 1, x0, y0, x1, y1, rc);
    const shadowRR = (x0, y0, x1, y1, rc) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inRR(x, y, x0, y0, x1, y1, rc) && !inRR(x + SDX * 2, y + 2, x0, y0, x1, y1, rc)) dim(x + SDX * 2, y + 2); };
    // a hollow pressed into the felt (or the rack's wood): a clean two-tone dip with a lit lip, never a dark dash
    const hollow = (x0, y0, x1, y1, R5) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inRR(x, y, x0, y0, x1, y1, RC2)) set(x, y, y === y1 ? R5[3] : R5[1]); };

    // ---- the set: a box with felt and its tray of pockets pulled out at the front, or a stepped rack; outlined, rounded ----
    function drawBox(x0, y0, x1, y1) {   // the front face is the last five rows; the stamps stand on the felt above it
      shadowRR(x0, y0, x1, y1, RC3);
      const yF = y1 - 6, xm = (x0 + x1) >> 1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, RC3)) continue;
        let q;
        if (edgeRR(x, y, x0, y0, x1, y1, RC3)) q = BX[0];
        else if (y >= yF + 2) {   // the front face: a lit edge, its face, a shadow step at its foot; what the set is made of on it
          q = y === yF + 2 ? BX[4] : y === y1 - 1 ? BX[1] : BX[2];
          if (y === yF + 3 || y === yF + 4) {
            if (SET.metal && Math.abs(x - xm) <= 14) q = Math.abs(x - xm) === 14 ? BX[1] : mix(LAB, BX[4], 0.3);   // a tin's printed label
            else if (SET.n === 'Toy Printing Set' && x > x0 + 4 && x < x1 - 4) { const k = Math.floor((x - x0 - 5) / 8), u = (x - x0 - 5) % 8; if (u < 6) q = mix([[250, 214, 64], [96, 168, 230], [130, 200, 110]][k % 3], WHITE, 0.4); }
            else if (!SET.metal && !SET.plain && (x <= x0 + 5 || x >= x1 - 5)) q = BX[3];   // dovetails
          }
        }
        else if (x <= x0 + 2 || x >= x1 - 2 || y <= y0 + 2) q = y === y0 + 1 ? BX[4] : BX[3];   // the walls' tops
        else if (y <= y0 + 4) q = y === y0 + 3 ? BX[2] : BX[1];   // the inside of the back wall, facing us
        else q = x === (LS < 0 ? x1 - 3 : x0 + 3) ? FELT[1] : FELT[2];   // the felt floor, the near wall's shade on it
        if (SET.plain && SET.n !== 'Toy Printing Set' && y === y0 + 1 && Math.abs((LS < 0 ? x - x0 : x1 - x) - 16) < 10) q = mix(BX[4], WHITE, 0.5);   // bakelite's gloss
        set(x, y, q);
      }
    }
    function drawTray(x0, y0, x1, y1) {   // the tray pulled out of the box's front: a felt floor, a front with a little pull
      shadowRR(x0, y0, x1, y1, RC3);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, RC3)) continue;
        let q;
        if (edgeRR(x, y, x0, y0, x1, y1, RC3)) q = BX[0];
        else if (y >= y1 - 3) q = y === y1 - 3 ? BX[4] : y === y1 - 1 ? BX[1] : BX[2];
        else if (x <= x0 + 1 || x >= x1 - 1 || y === y0 + 1) q = BX[3];
        else q = FELT[2];
        set(x, y, q);
      }
      const xm = Math.round((x0 + x1) / 2);
      for (let x = xm - 3; x <= xm + 2; x++) for (let y = y1 - 2; y <= y1 - 1; y++) if (!((x === xm - 3 || x === xm + 2) && y === y1 - 1)) set(x, y, y === y1 - 2 ? GOLD[2] : GOLD[1]);
    }
    function drawRack(x0, x1, yF) {   // a stepped rack: a back board, the upper step the stamps stand on, a lower step with grooves
      const y0 = yF - 12, y1 = yF + 21;
      shadowRR(x0, y0, x1, y1, RC3);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, RC3)) continue;
        let q;
        if (edgeRR(x, y, x0, y0, x1, y1, RC3)) q = BX[0];
        else if (y <= yF - 8) q = y === y0 + 1 ? BX[4] : BX[2];                 // the back board
        else if (y <= yF + 1) q = y === yF - 7 ? BX[1] : BX[3];                 // the upper step's top
        else if (y <= yF + 6) q = y === yF + 2 ? BX[4] : y === yF + 6 ? BX[1] : BX[2];   // its riser
        else if (y <= y1 - 4) q = y === yF + 7 ? BX[2] : BX[3];                 // the lower step's top
        else q = y === y1 - 3 ? BX[4] : y === y1 - 1 ? BX[1] : BX[2];           // its riser
        set(x, y, q);
      }
    }
    if (BOXR) { drawBox(BOXR[0], BOXR[1], BOXR[2], BOXR[3]); drawTray(TRAY[0], TRAY[1], TRAY[2], TRAY[3]); }
    if (RACK) drawRack(RACK.x0, RACK.x1, RACK.yb);
    for (const [hx0, hy0] of homesM) hollow(hx0 - 10, hy0 - 4, hx0 + 10, hy0 + 1, RACK ? BX : FELT);   // where a stamp stands (or is missing)
    for (const p of pockets) hollow(p[0], p[1], p[2], p[3], RACK ? BX : FELT);

    // ---- the ink pad: an open tin, its lid standing behind it ----
    const lum = IC[0] * 0.3 + IC[1] * 0.59 + IC[2] * 0.11, FI = ramp5(lum < 70 ? mix(IC, [120, 116, 150], 0.35) : IC, 0.5, 0.66, 0.9);
    {
      const [x0, x1, y0, y1] = PADR;
      shadowRR(x0, y0 - 8, x1, y1 + 2, RC3);
      for (let y = y0 - 8; y < y0; y++) for (let x = x0 + 1; x <= x1 - 1; x++) {   // the lid, a printed label in its pressed rim
        if (!inRR(x, y, x0 + 1, y0 - 8, x1 - 1, y0 + 4, RC3)) continue;
        const e = edgeRR(x, y, x0 + 1, y0 - 8, x1 - 1, y0 + 4, RC3), inner = x > x0 + 2 && x < x1 - 2 && y > y0 - 7 && y < y0 - 1;
        set(x, y, e ? TIN[0] : inner ? LAB : y === y0 - 1 ? TIN[1] : TIN[3]);
      }
      { const f0 = c.type.face('bytesized'), w0 = f0.width('INK'), lx = Math.round((x0 + x1) / 2 - w0 / 2);
        for (const L0 of f0.layout('INK')) { const b = f0.bitmap(L0.ch); if (!b) continue; for (let r = 0; r < b.h; r++) for (let i = 0; i < b.rows[r].length; i++) if (b.rows[r][i] === '1') set(lx + L0.x + b.x + i, y0 - 3 - b.top + r, ink(LAB, IC, 0.92)); } }
      for (let y = y0; y <= y1 + 2; y++) for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1 + 2, RC3)) continue;
        let q;
        if (edgeRR(x, y, x0, y0, x1, y1 + 2, RC3)) q = TIN[0];
        else if (y > y1) q = y === y1 + 1 ? TIN[4] : TIN[2];   // the tin's front
        else if (x === x0 + 1 || x === x1 - 1 || y === y0 + 1 || y === y1) q = (LS < 0 ? x === x0 + 1 : x === x1 - 1) || y === y0 + 1 ? TIN[4] : TIN[2];   // its rim
        else q = y === y0 + 2 ? FI[1] : FI[2];   // the soaked felt
        set(x, y, q);
      }
      // its wet sheen: a soft little arc toward the light
      const sx = LS < 0 ? x0 + 4 : x1 - 4, s = LS < 0 ? 1 : -1;
      for (const [u, v] of [[0, 0], [1, 0], [2, 0], [0, 1]]) set(sx + u * s, y0 + 4 + v, FI[4]);
    }

    // ---- what else is on the desk: the blotter under the sheet now and then, and one thing more (a pencil, an eraser or a mug) ----
    const busy = [[PR[0] - 2, PR[2] - 2, PR[1] + 3, PR[3] + 3], [PADR[0] - 3, PADR[2] - 11, PADR[1] + 4, PADR[3] + 6], [SETR[0] - 3, SETR[1] - 2, SETR[2] + 4, SETR[3] + 4], [heroHome[0] - 16, heroHome[1] - HTh - 3, heroHome[0] + 16, heroHome[1] + 3]];
    if (lampOn && H0 >= 14) busy.push([lampX - 9, H0 - 2, lampX + 9, H0 + 4]);
    if (MOOD.n === 'Desk Lamp' && H0 < 14) { const ox = clamp(lampX + LS * 4, 16, G - 17); busy.push([ox - 11, 0, ox + 11, 15]); }   // the pendant hangs here
    const objs = [[SETR[0] - 1, SETR[1] - 1, SETR[2] + 3, SETR[3] + 3], [PADR[0] - 1, PADR[2] - 10, PADR[1] + 3, PADR[3] + 5, 1]];
    const free = (x0, y0, x1, y1) => x0 >= 2 && y0 >= H0 + 2 && x1 < G - 2 && y1 < G - 2 && !busy.some(b => x0 <= b[2] && x1 >= b[0] && y0 <= b[3] && y1 >= b[1]);
    if (R2() < 0.4) {
      // a desk blotter under the sheet, its leather corners showing
      const e = 3 + Math.round(R2() * 3), r = [PR[0] - e, PR[2] - e, PR[1] + e, PR[3] + e], hitO = busy.slice(1).some(b => r[0] <= b[2] && r[2] >= b[0] && r[1] <= b[3] && r[3] >= b[1]);
      if (!hitO && r[0] >= 0 && r[2] < G && r[1] >= H0) {
        const BLR = rampOf(pickH([150, 12, 245, 85, 195]), 0.05, 0.66, 0.82, 4, AH, KH), LE = rampOf(pickH([28, 40, 150, 250]), 0.07, 0.46, 0.64, 4, AH, KH);
        for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) {
          const ex = Math.min(x - r[0], r[2] - x), ey = Math.min(y - r[1], r[3] - y);
          set(x, y, ex + ey < 8 ? (ex === 0 || ey === 0 ? LE[0] : ex + ey === 7 ? LE[3] : LE[1]) : ex === 0 || ey === 0 ? BLR[0] : BLR[2]);
        }
      }
    }
    // ---- the night critters: eight of them, each in two or three colourings, each with its own face. A walker sits, naps, sits on a
    // stamp's handle or peeks over the ink tin's lid; a flyer hovers (a moth or a firefly drawn round the lamp), perches or naps.
    // Every shape is soft masks painted with one ramp: a line, one shadow step, one lit step ----
    const crR = (h, cc, L) => [okl(0.3, Math.min(0.1, cc + 0.03), h), okl(L - 0.1, cc, lerpA(h, AH, 0.2)), okl(L, cc, h), okl(Math.min(0.96, L + 0.06), cc * 0.7, lerpA(h, KH, 0.2)), okl(0.97, 0.02, KH)];
    const ell = (cx, cy, rx, ry) => (u, v) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;
    // shapes for the masks: a capsule (a 2 px limb or stalk) and a polygon, both in the critter's own frame
    const capM = (ax, ay, bx2, by2, r) => (u, v) => { const dx = bx2 - ax, dy = by2 - ay, t = clamp(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy), 0, 1); return (u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= r * r; };
    const polyM = pts => (u, v) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c; } return c; };
    // m: the masks in the critter's own frame (u across, mirrored by its facing; v down from its top), drawn in order. None of
    // them is a stamp picture (no mouse, hedgehog, owl, snail, bee, butterfly, bird, cat or rabbit), so none reads as a print come alive
    const SPEC = {
      frog: { h: 14, hw: 11, walk: 1, sz: 'm', poses: ['sit', 'sit', 'nap', 'ride', 'peek', 'pocket'], peekV: 8,
        morph: () => { const [h, cc, L] = pk3([[145, 0.1, 0.8], [170, 0.08, 0.84], [25, 0.08, 0.83], [110, 0.1, 0.86]]); return { F: crR(h, cc, L), bl: crR(lerpA(h, 85, 0.5), 0.04, 0.95) }; } },
      tortoise: { h: 15, hw: 12, walk: 1, sz: 'm', poses: ['sit', 'sit', 'nap', 'nap', 'ride', 'peek', 'pocket'], peekV: 9,
        morph: () => { const [h, cc, L] = pk3([[150, 0.07, 0.76], [45, 0.07, 0.76], [320, 0.06, 0.77], [230, 0.06, 0.76]]); return { sh: crR(h, cc, L), F: crR(pk3([105, 80]), 0.06, 0.88) }; } },
      spider: { h: 13, hw: 12, walk: 1, sz: 'm', poses: ['sit', 'sit', 'nap', 'ride', 'peek'], peekV: 9,
        morph: () => { const [h, cc, L] = pk3([[300, 0.06, 0.78], [30, 0.07, 0.8], [200, 0.05, 0.8], [265, 0.05, 0.76]]); return { F: crR(h, cc, L), bd: crR(lerpA(h, 85, 0.6), 0.04, 0.94), lg: crR(h, cc + 0.01, L - 0.08) }; } },
      caterpillar: { h: 14, hw: 12, walk: 1, sz: 'm', poses: ['sit', 'sit', 'nap', 'nap', 'ride', 'pocket'],
        morph: () => { const [[h1, c1, L1], [h2, c2, L2]] = pk3([[[140, 0.1, 0.84], [100, 0.1, 0.9]], [[200, 0.08, 0.82], [180, 0.06, 0.9]], [[340, 0.08, 0.82], [20, 0.07, 0.9]]]); return { F: crR(h1, c1, L1), s2: crR(h2, c2, L2) }; } },
      gecko: { h: 16, hw: 12, walk: 1, sz: 'm', poses: ['sit', 'sit', 'nap', 'ride', 'peek', 'pocket'], peekV: 9,
        morph: () => { const k = Math.floor(R3() * 3), [h, cc, L] = [[150, 0.09, 0.82], [100, 0.11, 0.88], [15, 0.09, 0.84]][k]; return { F: crR(h, cc, L), pad: crR(h, 0.05, 0.93), spots: k !== 1 }; } },
      bat: { h: 14, hw: 13, fly: 1, sz: 's', poses: ['hover', 'sit', 'nap', 'nap', 'ride'],
        morph: () => { const [h, cc, L] = pk3([[300, 0.06, 0.74], [345, 0.07, 0.76], [255, 0.06, 0.72]]); return { F: crR(h, cc, L), wg: crR(h, cc + 0.01, L - 0.1), bl: crR(h, cc * 0.6, 0.88) }; } },
      // a moth: a fluffy cream head and ruff, feathery antennae, broad swept-back dusty wings (never a butterfly's bright four lobes)
      moth: { h: 15, hw: 13, fly: 1, sz: 's', poses: ['hover', 'hover', 'sit', 'nap', 'ride'],
        morph: () => { const [[h1, c1, L1], [h2, c2, L2]] = pk3([[[60, 0.045, 0.84], [35, 0.05, 0.78]], [[150, 0.05, 0.86], [165, 0.04, 0.8]], [[295, 0.045, 0.82], [320, 0.04, 0.77]]]); return { F: crR(85, 0.035, 0.94), w1: crR(h1, c1, L1), w2: crR(h2, c2, L2) }; } },
      // a firefly: a round bug with its face on its wing cases, a little orange shield, two stalks and its glowing lantern tail
      firefly: { h: 16, hw: 9, fly: 1, sz: 's', poses: ['hover', 'hover', 'sit', 'nap', 'ride'],
        morph: () => { const [h, cc, L] = pk3([[275, 0.07, 0.77], [235, 0.07, 0.77], [330, 0.07, 0.77]]), gh = pk3([120, 145]); return { cp: crR(45, 0.1, 0.84), F: crR(h, cc, L), wg: crR(250, 0.02, 0.94), gl: [okl(0.7, 0.12, gh - 25), okl(0.88, 0.14, gh), okl(0.96, 0.11, gh), okl(0.99, 0.05, gh), okl(0.99, 0.03, gh)] }; } },
    };
    // the old companion's draws, kept so the room's own colours (drawn from the same stream after it) stay where they were
    if (R2() < 0.66) { let fd = 0; for (let k = 0; k < 90; k++) { const x = 15 + Math.round(R2() * (G - 31)), y = H0 + 19 + Math.round(R2() * (G - H0 - 25)); if (!free(x - 12, y - 19, x + 12, y + 2)) continue; R2(); fd = 1; } if (fd) { R2(); R2(); R2(); } }
    // ---- the cast, a quiet find: none (half the prints), one critter (four in ten) or now and then two together (napping side by
    // side, sharing a crumb, one perched on the other, one watching the other circle the lamp, a nose boop). Each keeps a 4 px
    // margin and stays off the sheet, the set, the pad and the hero ----
    const cast = [];
    const avoid = busy.slice();
    if (MOOD.n === 'Desk Lamp' && H0 >= 14) { const ax = lampX + (LS < 0 ? 12 : -12); avoid.push([Math.min(lampX, ax) - 11, 0, Math.max(lampX, ax) + 11, H0 + 4]); }
    if (late) avoid.push([lampX - 22, 0, lampX + 22, H0 + 4]);
    const crFree = (r, desk, skip) => r[0] >= 4 && r[1] >= 4 && r[2] <= G - 5 && r[3] <= G - 5 && (!desk || r[1] >= H0 + 2) && !avoid.some((b, i) => i !== skip && r[0] <= b[2] && r[2] >= b[0] && r[1] <= b[3] && r[3] >= b[1]);
    const mkCr = (sp, pose) => ({ sp, pose, X0: SPEC[sp].morph(), fc: faceCfg(pickFace(SPEC[sp].sz === 's')), dir: R3() < 0.5 ? -1 : 1, seed: Math.floor(R3() * 97), x: 0, y: 0, z: 0, vz: 0, react: 0, rk: '', rv: 0, fr: 0, wv: 0 });
    const boxOf = (sp, x, y) => { const S2 = SPEC[sp]; return [x - S2.hw, y - S2.h + 1, x + S2.hw, y + 1]; };
    // a spot for a box (dx0..dx1 across its feet's x, h tall): on the bare desk, never on the test sheet (a critter there would read
    // as a print come alive), near the target (the pad or the hero)
    const sheetKeep = [[PR[0], PR[2], PR[1], PR[2] + TOP], [PR[0] + HX - HS / 2 - 2, PR[2] + HY - HS / 2 - 2, PR[0] + HX + HS / 2 + 1, PR[2] + HY + HS / 2 + 1], [PR[0] + LX0 - 2, PR[3] - LBH - 2, PR[0] + LX0 + Math.max(LW, LMAX + 8) + 2, PR[3]]];
    const sheetCr = [];
    function deskSpot(dx0, dx1, h, tx, ty) {
      let best = null;
      for (let k = 0; k < 120; k++) {
        const x = 4 - dx0 + Math.round(R3() * (G - 9 + dx0 - dx1)), y = H0 + 1 + h + Math.round(R3() * (G - 6 - H0 - h)), r = [x + dx0, y - h + 1, x + dx1, y + 1];
        if (!crFree(r, true)) continue;
        const dd = (tx === undefined ? Math.min(Math.hypot(x - padCx, y - padCy), Math.hypot(x - heroHome[0], y - heroHome[1])) : Math.hypot(x - tx, y - ty)) * (0.7 + R3() * 0.6);
        if (!best || dd < best[2]) best = [x, y, dd, false];
      }
      return best;
    }
    const markSheet = (cr, s2, r) => { if (s2[3]) { cr.onSheet = true; sheetCr.push(r); } };
    // the tray's empty pockets (the box's or the rack's lower step), for a critter to nap or peek from
    const freePk = () => pockets.filter(p => !haul.some(st => st.pk === p) && !cast.some(c2 => c2.pk === p));
    // a spot in the air for a flyer and its slow loop, drawn to the lamp as moths are: over the wall or the desk (never over the sheet, the
    // set, the hero, the lamp or the pad)
    const airAvoid = avoid.slice();
    function airSpot(hw, h, rx, ry) {
      let best = null; const tx = lampOn ? lampX : pcx, ty = lampOn ? 16 : pcy - 20;
      for (let k = 0; k < 90; k++) {
        const x = 4 + hw + rx + 1 + Math.round(R3() * (G - 11 - 2 * (hw + rx))), y = 5 + h + ry + Math.round(R3() * (G - 11 - h - 2 * ry)), r = [x - hw - rx - 1, y - h - ry - 1, x + hw + rx + 1, y + ry + 2];
        if (r[0] < 4 || r[1] < 4 || r[2] > G - 5 || r[3] > G - 5 || airAvoid.some(b => r[0] <= b[2] && r[2] >= b[0] && r[1] <= b[3] && r[3] >= b[1])) continue;
        const dd = Math.hypot(x - tx, y - ty) * (0.6 + R3() * 0.8); if (!best || dd < best[2]) best = [x, y, dd];
      }
      return best;
    }
    const takeAir = r => { avoid.push(r); airAvoid.push(r); };
    // a stamp a critter can sit on: room above its handle, the rider clear of the pad, the lamp and the sheet
    const riderR = (st, sp) => { const top = homeTop(st) - 1, S2 = SPEC[sp]; return [st.hx - S2.hw - 1, top + 2 - S2.h, st.hx + S2.hw + 1, top + 1]; };
    const hosts = sp => haul.filter(st => { if (st.nap || cast.some(c2 => c2.host === st)) return false;
      const r = riderR(st, sp), others = haul.filter(o => o !== st && !o.nap && o.hy < st.hy - 4).map(o => [o.hx - o.sz.hw - 1, homeTop(o) - 1, o.hx + o.sz.hw + 1, o.hy]);
      return r[1] >= 4 && r[0] >= 4 && r[2] <= G - 5 && !others.some(b => r[0] <= b[2] && r[2] >= b[0] && r[1] <= b[3] && r[3] >= b[1]) && !sheetKeep.some(b => r[0] <= b[2] && r[2] >= b[0] && r[1] <= b[3] && r[3] >= b[1]) && !avoid.some((b, i) => i !== (st === bestC ? 3 : 2) && r[0] <= b[2] && r[2] >= b[0] && r[1] <= b[3] && r[3] >= b[1]); });
    const ride = (cr, st, rdx) => { cr.pose = 'ride'; cr.host = st; cr.rdx = rdx; const r = riderR(st, cr.sp); sheetCr.push(r); avoid.push(r); };
    const lidTop = PADR[2] - 8;
    // place one critter in one pose; false when there is no room for it
    function place(cr) {
      const S2 = SPEC[cr.sp];
      if (cr.pose === 'ride') { const hs = hosts(cr.sp); if (!hs.length) return false; ride(cr, pk3(hs), pk3([-2, 0, 0, 2])); return true; }
      if (cr.pose === 'peek') {
        const x = Math.round(padCx), r = [x - S2.hw, lidTop - S2.peekV, x + S2.hw, lidTop - 1];
        if (cast.some(c2 => c2.pose === 'peek') || !crFree(r, true, 1)) return false;
        cr.x = x; cr.y = lidTop - S2.peekV + S2.h - 1; cr.clip = lidTop; takeAir(r); return true;
      }
      if (cr.pose === 'hover') {
        let loop = R3() < 0.5, rx = loop ? 6 : 0, ry = loop ? 2 : 2, s = airSpot(S2.hw, S2.h, rx, ry);
        if (!s && loop) { loop = false; rx = 0; s = airSpot(S2.hw, S2.h, 0, 2); }
        if (!s) return false;
        cr.x = s[0]; cr.y = s[1]; if (loop) cr.path = { rx, ry, ph: 0 };
        const r = [s[0] - S2.hw - rx - 1, s[1] - S2.h - ry - 1, s[0] + S2.hw + rx + 1, s[1] + ry + 2]; takeAir(r); if (r[0] <= PR[1] && r[2] >= PR[0] && r[1] <= PR[3] && r[3] >= PR[2]) sheetCr.push(r); return true;
      }
      if (cr.pose === 'pocket') { const fp = freePk(); if (!fp.length || S2.hw > 11) return false; const p = pk3(fp); cr.pk = p; cr.x = (p[0] + p[2]) >> 1; cr.y = p[3] + 4; cr.clip = p[3]; cr.pose = pk3(['nap', 'nap', 'sit']); cr.inPk = true; return true; }
      const s = deskSpot(-S2.hw, S2.hw, S2.h); if (!s) return false;
      cr.x = s[0]; cr.y = s[1]; takeAir(boxOf(cr.sp, cr.x, cr.y)); markSheet(cr, s, boxOf(cr.sp, cr.x, cr.y)); return true;
    }
    // facing each other: a gecko's tail points out, a caterpillar's head in. INNER: how far each reaches toward the other
    const INNER = { frog: 9, tortoise: 9, spider: 9, caterpillar: 9, gecko: 7, bat: 12, moth: 12, firefly: 8 }, TAILD = { gecko: 1 };
    let pairK = '';
    function pair(kind, sps) {
      const fl = sps.filter(s2 => SPEC[s2].fly), wk = sps.filter(s2 => !SPEC[s2].fly);
      if (kind === 'boop' || kind === 'share') {
        const A = mkCr(wk[0], 'sit'), B = mkCr(sps.find(s2 => s2 !== wk[0]), 'sit'), ha = SPEC[A.sp], hb2 = SPEC[B.sp];
        A.dir = TAILD[A.sp] ? -1 : 1; B.dir = TAILD[B.sp] ? 1 : -1;
        const sep = INNER[A.sp] + INNER[B.sp] + (kind === 'share' ? 6 : -1), oA = ha.hw, oB = hb2.hw, h = Math.max(ha.h, hb2.h), s2 = deskSpot(-oA, sep + oB, h);
        if (s2) {
          A.x = s2[0]; B.x = s2[0] + sep; A.y = B.y = s2[1]; cast.push(A, B); const r = [A.x - oA, s2[1] - h + 1, B.x + oB, s2[1] + 1]; takeAir(r); markSheet(A, s2, r); B.onSheet = A.onSheet;
          if (kind === 'share') cast.crumb = [A.x + INNER[A.sp] + 3, s2[1] - 3, pk3(['cookie', 'berry']), A];
          return true;
        }
        if (kind === 'share') return false;
        // two on neighbouring stamps' heads, leaning in for a boop
        const hs = haul.filter(st => !st.nap && st !== bestC).sort((p, q) => p.hx - q.hx);
        for (let i = 0; i + 1 < hs.length; i++) {
          const L0 = hs[i], R0 = hs[i + 1]; if (R0.hx - L0.hx > 27 || !hosts(A.sp).includes(L0) || !hosts(B.sp).includes(R0)) continue;
          ride(A, L0, 3); ride(B, R0, -3); cast.push(A, B); return true;
        }
        return false;
      }
      if (kind === 'pockets') {   // two napping side by side in neighbouring pockets of the tray
        const fp = freePk().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        for (let i = 0; i + 1 < fp.length; i++) {
          const p = fp[i], q = fp[i + 1]; if (q[1] !== p[1] || q[0] - p[0] > 22) continue;
          const A = mkCr(wk[0], 'nap'), B = mkCr(wk.find(s2 => s2 !== wk[0]) || wk[0], 'nap');
          for (const [cr, pp] of [[A, p], [B, q]]) { cr.pk = pp; cr.x = (pp[0] + pp[2]) >> 1; cr.y = pp[3] + 4; cr.clip = pp[3]; cr.inPk = true; }
          A.dir = 1; B.dir = -1; A.pose = 'nap'; B.pose = pk3(['nap', 'nap', 'sit']); cast.push(A, B); return true;
        }
        return false;
      }
      if (kind === 'perch') {   // a flyer perched on a walker's head
        if (!fl.length) return false;
        const A = mkCr(wk[0], pk3(['sit', 'nap'])), B = mkCr(fl[0], 'perch'), h = SPEC[A.sp].h + SPEC[B.sp].h - 3, hw = Math.max(SPEC[A.sp].hw, SPEC[B.sp].hw), s2 = deskSpot(-hw, hw, h);
        B.hostC = A; B.rdx = pk3([-1, 0, 1]);
        if (s2) { A.x = s2[0]; A.y = s2[1]; cast.push(A, B); const r = [s2[0] - hw, s2[1] - h + 1, s2[0] + hw, s2[1] + 1]; takeAir(r); markSheet(A, s2, r); return true; }
        // or the walker rides a stamp, the flyer on its head
        const hs = hosts(A.sp).filter(st => { const r = riderR(st, A.sp); r[1] -= SPEC[B.sp].h - 3; return r[1] >= 4 && !haul.some(o => o !== st && !o.nap && o.hy < st.hy - 4 && r[0] <= o.hx + o.sz.hw + 1 && r[2] >= o.hx - o.sz.hw - 1 && r[1] <= o.hy && r[3] >= homeTop(o) - 1); }); if (!hs.length) return false;
        ride(A, pk3(hs), 0); cast.push(A, B); return true;
      }
      if (kind === 'watch') {   // a flyer circling slowly (with another, now and then), or a walker below watching it go
        if (!fl.length) return false;
        const A = mkCr(fl[0], 'hover'), B = mkCr(sps.find(s2 => s2 !== fl[0]), 'hover'), hw = Math.max(SPEC[A.sp].hw, SPEC[B.sp].fly ? SPEC[B.sp].hw : 0), s2 = airSpot(hw, 16, 6, 2);
        const rc0 = [s2 ? s2[0] - hw - 7 : 0, s2 ? s2[1] - 19 : 0, s2 ? s2[0] + hw + 7 : 0, s2 ? s2[1] + 4 : 0];
        if (!s2 || (rc0[0] <= avoid[0][2] && rc0[2] >= avoid[0][0] && rc0[1] <= avoid[0][3] && rc0[3] >= avoid[0][1])) return false;
        A.x = s2[0]; A.y = s2[1]; A.path = { rx: 6, ry: 2, ph: 0 };
        if (SPEC[B.sp].fly) { B.x = s2[0]; B.y = s2[1]; B.path = { rx: 6, ry: 2, ph: -1.6 }; }
        else { const w2 = deskSpot(-SPEC[B.sp].hw, SPEC[B.sp].hw, SPEC[B.sp].h, s2[0], s2[1] + 24); if (!w2) return false; B.pose = 'sit'; B.x = w2[0]; B.y = w2[1]; if (R3() < 0.5) B.fc.k = 'amazed'; takeAir(boxOf(B.sp, B.x, B.y)); }
        const rc = [s2[0] - hw - 7, s2[1] - 19, s2[0] + hw + 7, s2[1] + 4]; cast.push(A, B); takeAir(rc); sheetCr.push(rc);
        return true;
      }
      return false;
    }
    {
      const nC = (r => (r < 0.5 ? 0 : r < 0.87 ? 1 : 2))(R3()), sps = shuf3(Object.keys(SPEC));
      if (nC === 2) for (const kind of [...new Set(shuf3(['share', 'share', 'pockets', 'pockets', 'perch', 'watch', 'watch', 'boop']))]) if (pair(kind, sps)) { pairK = kind; break; }
      if (nC >= 1 && !cast.length) {
        // one critter: its own pose if it fits, else sitting (or hovering), else riding a stamp
        outer: for (const sp of sps.slice(0, 4)) for (const pose of [pk3(SPEC[sp].poses), SPEC[sp].fly ? 'hover' : 'sit', 'sit', 'ride', 'pocket']) { const cr = mkCr(sp, pose); if (place(cr)) { cast.push(cr); break outer; } }
      }
      for (const cr of cast) if (cr.pose === 'ride' && R3() < 0.35) cr.pose = 'ridenap';
    }
    for (const cr of cast) if (!cr.host && !cr.hostC && !cr.inPk && cr.pose !== 'hover') busy.push(boxOf(cr.sp, cr.x, cr.y));
    // the signature: a walker that has been through the ink pad leaves a trail of tiny inky footprints from the tin to where it is,
    // over the bare desk only, never onto the test sheet (stronger near the pad, where its feet were wettest)
    const trailer = cast.find(cr => SPEC[cr.sp].walk && cr.sp !== 'caterpillar' && !cr.host && !cr.hostC && cr.pose !== 'peek' && !(cr.inPk && Math.hypot(cr.x - padCx, cr.y - padCy) < 20));
    let inkyPaws = trailer && R3() < 0.8 ? trailer : null; const trailPts = [];
    if (inkyPaws) {
      const cr = inkyPaws, tx = clamp(Math.round(padCx), PADR[0] + 2, PADR[1] - 2), ty = PADR[3] + 4, dx = tx - cr.x, dy = ty - cr.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      for (let k = 0; k < 9; k++) {
        const s2 = SPEC[cr.sp].hw - 2 + k * 5; if (s2 > L - 5) break;
        const side = k & 1 ? 1 : -1, px = Math.round(cr.x + ux * s2 - uy * side * 1.6), py = Math.round(cr.y + uy * s2 + ux * side * 1.6);
        trailPts.push([px, py, clamp(0.66 - (L - s2) * 0.006, 0.34, 0.66)]);
      }
      // a trail that would cross the sheet is not walked: no footprints on the paper, ever
      const SB = avoid[0]; if (trailPts.some(([px, py]) => px + 1 >= SB[0] && px <= SB[2] && py + 1 >= SB[1] && py <= SB[3])) { inkyPaws = null; trailPts.length = 0; }
    }
    function pencil(x0, y0, vert, len) {   // a chunky pencil, 4 wide: eraser, ferrule, painted body, the sharpened wood and its lead
      const cols = [[255, 226, 140], [246, 200, 96], [222, 168, 76], [196, 140, 60]];
      for (let i = 0; i < len; i++) for (let j = 0; j < 4; j++) {
        let q;
        if (i < 3) q = j === 0 ? [255, 190, 200] : [240, 150, 166];
        else if (i < 5) q = j === 0 ? [240, 240, 248] : [190, 190, 210];
        else if (i < len - 6) q = cols[j];
        else { const tt = i - (len - 6); q = tt < 2 ? [240, 206, 158] : j === 1 || j === 2 ? (tt < 4 ? [240, 206, 158] : [130, 112, 150]) : null; }
        if (!q) continue;
        set(vert ? x0 + j : x0 + i, vert ? y0 + i : y0 + j, q);
      }
      for (let i = 0; i < len - 4; i++) dim(vert ? x0 + 4 : x0 + i, vert ? y0 + i : y0 + 4);
    }
    const PROP = R2();
    if (PROP < 0.32) for (let k = 0; k < 30; k++) {
      const vert = R() < 0.5, len = 22 + Math.floor(R() * 5), x = 3 + Math.floor(R() * (G - 6)), y = H0 + 3 + Math.floor(R() * (G - H0 - 6));
      if (free(x, y, x + (vert ? 4 : len), y + (vert ? len : 4))) { pencil(x, y, vert, len); objs.push([x, y, x + (vert ? 5 : len), y + (vert ? len : 5), 1]); busy.push([x - 2, y - 2, x + (vert ? 6 : len + 2), y + (vert ? len + 2 : 6)]); break; }
    }
    else if (PROP < 0.6) for (let k = 0; k < 30; k++) {   // an eraser, soft and rounded
      const x = 3 + Math.floor(R() * (G - 16)), y = H0 + 3 + Math.floor(R() * (G - H0 - 12));
      if (!free(x, y, x + 13, y + 8)) continue;
      shadowRR(x, y, x + 12, y + 7, RC3);
      for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 13; xx++) { if (!inRR(xx, yy, 0, 0, 12, 7, RC3)) continue; const sl = xx >= 4 && xx <= 8, e = edgeRR(xx, yy, 0, 0, 12, 7, RC3); set(x + xx, y + yy, e ? (sl ? [70, 90, 150] : [150, 130, 160]) : yy === 1 ? (sl ? [160, 190, 240] : [255, 252, 246]) : yy === 6 ? (sl ? [110, 140, 210] : [226, 216, 222]) : sl ? [130, 164, 230] : [250, 242, 236]); }
      objs.push([x, y, x + 15, y + 10, 1]); busy.push([x - 2, y - 2, x + 15, y + 10]); break;
    }
    // things on the desk take one light each (the step at their middle), so no rim crosses them
    const OB = new Uint8Array(G * G).fill(255);
    for (const [x0, y0, x1, y1, soft] of objs) { const b = bandAt((x0 + x1) / 2, (y0 + y1) / 2) + (soft ? 16 : 0);
      for (let y = Math.max(0, y0); y <= Math.min(G - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(G - 1, x1); x++) { const i = (y * G + x) * 3; if (sc[i] !== scDesk[i] || sc[i + 1] !== scDesk[i + 1] || sc[i + 2] !== scDesk[i + 2]) OB[y * G + x] = b; } }
    const bg = new Uint32Array(G * G);
    for (let i = 0; i < G * G; i++) { const q = [sc[i * 3], sc[i * 3 + 1], sc[i * 3 + 2]], b = OB[i]; bg[i] = P(b === 255 ? lit(q, LT[i]) : b >= 16 ? litM(q, softT(b - 16, 0.6)) : lit(q, b)); }

    // ---- the wall: its own paint per print (leaning to the night's hue), plain, striped, panelled, sprigged or boarded; the
    // window at first light, or a little night window with its stars ----
    const wHue = R2() * 360, WRP = rampOf(lerpA(wHue, AH, 0.4), 0.035 + R2() * 0.045, 0.64 + R2() * 0.12, 0.84 + R2() * 0.06, 4, AH, KH), WPAT = Math.floor(R2() * 4);
    const dawn = R2(), skT = 236 + (R2() - 0.5) * 30;
    const nightWin = !MOOD.win && !LIDR && H0 >= 14 && R2() < 0.7;
    const SKY = nightWin ? [okl(0.3, 0.09, AH + 6), okl(0.36, 0.09, AH + 14), okl(0.42, 0.085, AH + 26)] : [okl(0.52 + 0.1 * dawn, 0.06, skT), okl(0.64 + 0.08 * dawn, 0.05, lerpA(skT, 320, 0.6)), okl(0.76 + 0.06 * dawn, 0.06, lerpA(SUNH, 20, 0.3)), okl(0.87 + 0.05 * dawn, 0.07, SUNH)];
    const winW = nightWin ? 20 + Math.round(R2() * 10) : 54 + Math.round(R2() * 36), wOff = !nightWin && R2() < 0.35 ? Math.round(winW * (0.15 + R2() * 0.3)) : 0;
    const winR = nightWin ? (LS < 0 ? [G - 12 - winW - Math.round(R2() * 20), G - 12 - Math.round(R2() * 0)] : [11, 11 + winW]) : LS < 0 ? [6 - wOff, 6 + winW - wOff] : [G - 7 - winW + wOff, G - 7 + wOff];
    if (nightWin && LS < 0) winR[1] = winR[0] + winW;
    const wy0 = 2, wy1 = H0 - 7, winBar = (wy0 + wy1) >> 1, panes = nightWin ? 2 : winW > 72 ? 3 : 2;
    const CLD = []; if (!nightWin) for (let k2 = Math.floor(R2() * 3); k2 > 0; k2--) CLD.push([Math.round(winR[0] + 6 + R2() * (winW - 20)), Math.round(wy0 + 2 + R2() * Math.max(1, wy1 - wy0 - 6)), 5 + Math.round(R2() * 4)]);
    const STARS = []; if (nightWin || dawn < 0.6) for (let k2 = nightWin ? 2 : 1; k2 > 0; k2--) STARS.push([Math.round(winR[0] + 4 + R2() * (winW - 8)), wy0 + 3 + Math.round(R2() * Math.max(0, (wy1 - wy0) * 0.5 - 4))]);
    const blind = !nightWin && R2() < 0.35 ? Math.round((wy1 - wy0) * (0.2 + R2() * 0.35)) : 0;
    const sillK = !nightWin && R2() < 0.6 ? Math.floor(R2() * 3) : -1, sillX = Math.round(clamp(winR[0] + 8 + R2() * (winW - 16), 6, G - 7));
    const POT = rampOf(36, 0.1, 0.56, 0.78, 3, AH, KH), LEAF = rampOf(140, 0.1, 0.52, 0.74, 3, AH, KH), JAR = rampOf(220, 0.04, 0.7, 0.88, 3, AH, KH);
    const sillObj = (x, sy) => {   // what stands on the sill: a pot plant, a jar of pencils or a little cactus
      if (sillK < 0) return null; const dx = x - sillX, dy = H0 - 7 - sy, lt = dx * LS > 0;
      if (sillK === 0) { if (dy >= 0 && dy <= 3 && Math.abs(dx) <= 2 + (dy >= 2 ? 1 : 0)) return Math.abs(dx) === 2 + (dy >= 2 ? 1 : 0) || dy === 0 ? POT[0] : lt ? POT[2] : POT[1];
        if (dy >= 4 && dy <= 9) { const e = (dx / 4) ** 2 + ((dy - 6.5) / 3.2) ** 2; if (e <= 1) return e > 0.6 ? LEAF[0] : lt ? LEAF[2] : LEAF[1]; } return null; }
      if (sillK === 1) { if (dy >= 0 && dy <= 5 && Math.abs(dx) <= 2) return Math.abs(dx) === 2 || dy === 0 ? JAR[0] : lt ? JAR[2] : JAR[1];
        if (dy >= 6 && dy <= 8 && dx >= -2 && dx <= 1) return [[230, 120, 140], [250, 214, 120], [130, 180, 236], [130, 180, 236]][dx + 2]; return null; }
      if (dy >= 0 && dy <= 2 && Math.abs(dx) <= 2) return Math.abs(dx) === 2 || dy === 0 ? POT[0] : POT[1];
      if (dy >= 3 && dy <= 8 && Math.abs(dx) <= 1 + (dy > 3 && dy < 8 ? 0 : -1)) return Math.abs(dx) === 1 ? LEAF[0] : lt ? LEAF[2] : LEAF[1];
      if ((dy === 9 && Math.abs(dx) <= 1) || (dy === 10 && dx === 0)) return [255, 170, 200];   // its flower
      return null; };
    const winOn = MOOD.win || nightWin;
    const wallPx = (x, sy) => {
      let q = WRP[2];
      if (WPAT === 0 && (x % 10 === 3 || x % 10 === 4)) q = WRP[1];                                     // a soft stripe
      else if (WPAT === 1) q = sy === H0 - 11 ? WRP[3] : sy === H0 - 10 ? WRP[0] : sy > H0 - 10 ? WRP[1] : WRP[2];   // a dado rail
      else if (WPAT === 2 && ((x % 10 === 4 && sy % 10 === 5) || ((x % 10 === 3 || x % 10 === 5) && sy % 10 === 5) || (x % 10 === 4 && (sy % 10 === 4 || sy % 10 === 6)))) q = WRP[3];   // a little sprig
      else if (WPAT === 3) q = x % 12 === 0 ? WRP[1] : x % 12 === 1 ? WRP[3] : WRP[2];                 // boards
      let emit = false;
      if (winOn && x >= winR[0] && x <= winR[1] && sy >= wy0 && sy <= wy1) {
        const mu = Math.round((x - winR[0]) * panes / (winR[1] - winR[0])), fr = x <= winR[0] + 1 || x >= winR[1] - 1 || sy === wy0 || sy === wy1 || (mu > 0 && mu < panes && Math.abs(x - (winR[0] + Math.round(mu * (winR[1] - winR[0]) / panes))) <= 0) || sy === winBar;
        emit = true;
        if (fr) { q = okl(nightWin ? 0.7 : 0.86, 0.025, KH); emit = !nightWin; }
        else if (sy - wy0 <= blind) q = (sy - wy0) % 3 === 0 || sy - wy0 === blind ? okl(0.6, 0.03, KH) : okl(0.78, 0.03, KH);   // the blind's slats
        else {
          const f = clamp((sy - wy0) / Math.max(1, wy1 - wy0), 0, 1) * (SKY.length - 1), k = Math.floor(f), fr2 = clamp((f - k - 0.5) / 0.4 + 0.5, 0, 1);
          q = SKY[Math.min(SKY.length - 1, k + (bay(x, sy) < fr2 ? 1 : 0))];
          for (const [cx, cy, cw] of CLD) { const dx = x - cx, dy = sy - cy; if ((dy === 0 && Math.abs(dx) <= cw) || (dy === -1 && Math.abs(dx - 1) <= cw - 2) || (dy === -2 && Math.abs(dx) <= cw - 4 && cw > 5) || (dy === 1 && Math.abs(dx + 1) <= cw - 1)) q = dy >= 0 ? okl(0.9, 0.06, SUNH) : okl(0.78, 0.04, lerpA(skT, 320, 0.6)); }
          for (const [sx, sy2] of STARS) if ((x === sx && Math.abs(sy - sy2) <= 1) || (sy === sy2 && Math.abs(x - sx) <= 1)) q = x === sx && sy === sy2 ? [255, 252, 230] : okl(0.88, 0.07, 92);
          if (nightWin) { emit = true; return P(q); }
        }
      }
      if (MOOD.win && x >= winR[0] - 2 && x <= winR[1] + 2 && sy >= H0 - 6 && sy <= H0 - 5) { q = sy === H0 - 6 ? okl(0.9, 0.02, KH) : okl(0.7, 0.03, KH); emit = true; }   // the sill
      if (MOOD.win) { const so = sillObj(x, sy); if (so) { q = so; emit = false; } }
      if (sy >= H0 - 2) { q = sy === H0 - 1 ? D[1] : D[0]; emit = false; }   // the desk's back edge
      return emit ? P(mix(q, okl(0.98, 0.02, SUNH), 0.04)) : P(lit(q, LT[sy * G + x]));
    };
    for (let sy = 0; sy < H0; sy++) for (let x = 0; x < G; x++) bg[sy * G + x] = wallPx(x, sy);

    // what stands at the back: the lamp (or nothing, by the window), drawn where the desk or the wall is bare
    const deskOnly = (x, y) => y < H0 || (sc[(y * G + x) * 3] === scDesk[(y * G + x) * 3] && sc[(y * G + x) * 3 + 1] === scDesk[(y * G + x) * 3 + 1]);
    // the inky footprints on the bare desk (the ones on the sheet are pressed into it with the test prints)
    const trailKeep = avoid.filter((b, i) => i !== 1 && !(inkyPaws && b[0] <= inkyPaws.x && b[2] >= inkyPaws.x && b[1] <= inkyPaws.y && b[3] >= inkyPaws.y));
    for (const [px, py, a] of trailPts) {
      if (trailKeep.some(b => px + 1 >= b[0] && px <= b[2] && py + 1 >= b[1] && py <= b[3])) continue;
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = px + u, y = py + v; if (x < 4 || y < H0 + 2 || x > G - 5 || y > G - 5 || !deskOnly(x, y)) continue; const i = y * G + x; bg[i] = P(lit(ink([scDesk[i * 3], scDesk[i * 3 + 1], scDesk[i * 3 + 2]], IC, a), LT[i])); }
    }
    const ENM = ramp5(okl(0.74, 0.1, pickH([150, 350, 200, 95])), 0.7, 0.84, 1.0);   // the lamp's enamel: mint, pink, sky or butter
    const LMPC = [okl(0.97, 0.05, KH + 10), okl(0.92, 0.09, KH), okl(0.85, 0.12, KH - 6)];   // the bulb's light: hot, warm, glow
    const dot = (x, y, q, emit) => { if (x < 0 || y < 0 || x >= G || y >= G || !deskOnly(x, y)) return; bg[y * G + x] = emit ? P(q) : P(lit(q, bandAt(x, y))); };
    const lx = lampX; let mugAt = null;
    if (MOOD.n === 'Desk Lamp' && H0 >= 14) {
      // a little desk lamp at the back: a round foot, a stem, an arm reaching over, the shade tipped down at the sheet
      const fy = H0 + 2, dir = LS < 0 ? 1 : -1, ax = lx + dir * 12;
      for (let y = -2; y <= 1; y++) { const w = y === -2 || y === 1 ? 5 : 6; for (let x = -w; x < w; x++) dot(lx + x, fy + y, x === -w || x === w - 1 || y === 1 ? ENM[0] : y === -2 ? ENM[4] : y === -1 ? ENM[3] : ENM[2]); }
      for (let y = 4; y <= fy - 3; y++) { dot(lx - 1, y, LS < 0 ? ENM[3] : ENM[1]); dot(lx, y, LS < 0 ? ENM[1] : ENM[3]); }
      for (let x = Math.min(lx, ax); x <= Math.max(lx, ax); x++) { dot(x, 3, ENM[3]); dot(x, 4, ENM[1]); }
      for (let j = 0; j < 7; j++) { const w = 3 + j; for (let x = -w; x < w; x++) dot(ax + x, 4 + j, x === -w || x === w - 1 || j === 0 ? ENM[0] : j === 1 ? ENM[4] : (x * dir < -1 ? ENM[3] : ENM[2])); }
      for (let x = -8; x < 8; x++) dot(ax + x, 11, Math.abs(x + 0.5) < 6 ? LMPC[0] : LMPC[1], true);
    } else if (late) {
      // a table lamp with a softly pleated shade, glowing from inside, standing at the back of the desk
      const fy = H0 + 2, st0 = 3, sb = Math.min(H0 - 3, st0 + 9 + Math.round(R2() * 4)), tw = 5 + Math.round(R2() * 2);
      for (let y = -2; y <= 1; y++) { const w = y === -2 || y === 1 ? 4 : 5; for (let x = -w; x < w; x++) dot(lx + x, fy + y, x === -w || x === w - 1 || y === 1 ? GOLD[0] : y === -2 ? GOLD[2] : GOLD[1]); }
      for (let y = sb + 1; y <= fy - 3; y++) { dot(lx - 1, y, GOLD[0]); dot(lx, y, GOLD[2]); dot(lx + 1, y, GOLD[1]); }
      for (let y = st0; y <= sb; y++) { const w = tw + (y - st0); for (let x = -w; x <= w; x++) { const pleat = (x + 60) % 4 === 0; dot(lx + x, y, y === st0 || y === sb || Math.abs(x) === w ? okl(0.8, 0.12, KH - 14) : pleat ? LMPC[1] : LMPC[0], true); } }
    }
    // the lid, propped open against the wall behind the box, its index chart showing every stamp the set came with
    if (LIDR) {
      const x0 = LIDR[0], x1 = LIDR[2], sb = LIDR[3], top = LIDR[1], k = bandAt((x0 + x1) / 2, BOXR[1] + 2), ms = 9;
      const lidPx = (x, y, q) => { if (x >= 0 && y >= 0 && x < G && y < G) bg[y * G + x] = P(lit(q, k)); };
      for (let y = top; y <= sb; y++) for (let x = x0 + 1; x <= x1 - 1; x++) {
        if (!inRR(x, y, x0 + 1, top, x1 - 1, sb + 3, RC3)) continue;
        const t = y - top, edge = edgeRR(x, y, x0 + 1, top, x1 - 1, sb + 3, RC3), frame = x <= x0 + 2 || x >= x1 - 2 || t <= 1 || y >= sb - 1;
        lidPx(x, y, edge ? BX[0] : frame ? (t === 1 ? BX[4] : BX[3]) : t === 2 ? mix(LAB, BX[1], 0.2) : LAB);
      }
      for (let s = 0; s < 8; s++) {
        const mi = motif(stamps[s].k, ms, stamps[s].style), cx = x0 + 3 + s * 10, cy = top + 3;
        for (let y = 0; y < ms; y++) for (let x = 0; x < ms; x++) if (mi[y * ms + x]) lidPx(cx + x, cy + y, ink(LAB, IC, stamps[s].here ? 0.9 : 0.3));
      }
    }
    // the mug of tea, half out of the picture, where the desk is free
    if (PROP >= 0.6) { const mx = [[4, 26], [G - 27, G - 5]].find(([a2, b2]) => free(a2, 112, b2, G - 3)), MUG = ramp5(okl(0.86, 0.06, pickH([350, 200, 95, 150])), 0.8, 0.9, 1.0);
      if (mx) {
        const cx = (mx[0] + mx[1]) >> 1, cy = 118, rx = 10, ry = 4, li = bandAt(cx, cy); mugAt = [cx, cy - 4];
        const md = (x, y, q) => { if (x >= 0 && y >= 0 && x < G && y < G) bg[y * G + x] = P(litM(q, softT(li, 0.6))); };
        for (let y = cy - ry; y < G; y++) for (let x = cx - rx; x <= cx + rx; x++) { const dx = (x + 0.5 - cx - 0.5) / rx, dyT = (y + 0.5 - cy) / ry, e = dx * dx + dyT * dyT;
          if (e <= 1) md(x, y, e > 0.55 ? (dyT < 0 ? MUG[3] : MUG[2]) : e < 0.2 && dx * LS > 0 ? [246, 214, 186] : [226, 182, 150]);   // the rim and the milky tea
          else if (y > cy && Math.abs(dx) <= 1) md(x, y, Math.abs(dx) > 0.88 ? MUG[0] : dx * LS > 0.3 ? MUG[3] : MUG[2]); }
        const hx0 = mx[0] < G / 2 ? cx + rx + 1 : cx - rx - 3;
        for (let y = cy + 1; y <= cy + 6; y++) for (let k2 = 0; k2 < 3; k2++) if (y === cy + 1 || y === cy + 6 || k2 === (mx[0] < G / 2 ? 2 : 0) || k2 === 1 && (y === cy + 2 || y === cy + 5)) md(hx0 + k2, y, MUG[1]);
      } }

    // ---- the charm of this print, if it has one (most have none; never more than one), where it belongs ----
    const charms = []; let charmK = '';
    {
      const sleeper = cast.find(cr => cr.pose === 'nap' || cr.pose === 'ridenap'), crTop = cr => { const [x, y] = crPos(cr, 0); return [x, y - SPEC[cr.sp].h]; };
      // a rising charm keeps its whole climb inside the 4 px margin
      const add = (k, x, y, o) => { const c2 = Object.assign({ k, x: Math.round(x), y: Math.round(y), ph: R3(), sp: 0.35 + R3() * 0.2 }, o), up = (c2.rise || 0) + 1; c2.x = clamp(c2.x, 4, G - 10); c2.y = clamp(c2.y, 4 + up, G - 10); charms.push(c2); };
      const r = R3();
      if (sleeper && r < 0.45) { charmK = 'zzz'; const [x, y] = crTop(sleeper); add('z', x + 5, y - 1, { rise: 9, sp: 0.4 }); }
      else if (pairK === 'boop' && r < 0.6) { charmK = 'hearts'; const [a, b] = cast.map(crTop); add('heart', (a[0] + b[0]) / 2 - 2, Math.min(a[1], b[1]) - 6, { rise: 8, sway: 1 }); }
      else if (mugAt && r < 0.3) { charmK = 'steam'; add('steam', mugAt[0] - 1, mugAt[1] - 8, { rise: 7, sp: 0.5 }); }
      else if (r < 0.11) { charmK = 'sparkle'; charms.push({ k: 'print' }); }
      else if (r < 0.19 && H0 >= 13) { for (let k = 0; k < 30; k++) { const x = 6 + Math.round(R3() * (G - 16)), y = 4 + Math.round(R3() * Math.max(0, H0 - 13)); if (crFree([x - 2, y - 2, x + 6, y + 6], false)) { charmK = 'stars'; add('star', x, y, { tw: 1 }); break; } } }
      else if (r < 0.27) charmK = 'doodle';   // a heart pencilled by the sheet's heading (drawn with the sheet, half the time)
    }

    // ---- the test sheet: its own layer, so it can tear off ----
    const pRGB = new Float32Array(PW * PH * 3), pLit = new Uint32Array(PW * PH), pMask = new Uint8Array(PW * PH);
    const tornSide = Math.floor(R2() * 4), PAD_GUM = [[230, 120, 140], [110, 160, 220], [120, 190, 140]][Math.floor(R2() * 3)], PLINE = ramp5(PAPER.c, 0.5, 0.9, 1.0)[1];
    function textPx(f, s, x, y, put) {   // the typecase's letters, set straight into pixels
      for (const L0 of f.layout(s)) { const b = f.bitmap(L0.ch); if (!b) continue; for (let r = 0; r < b.h; r++) { const row = b.rows[r]; for (let i = 0; i < row.length; i++) if (row[i] === '1') put(x + L0.x + b.x + i, y - b.top + r); } }
    }
    const HEADC = mix(IC, [30, 20, 40], 0.35);   // the heading, in the ink's dark step
    const pSet = (x, y, q) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const i = (y * PW + x) * 3; pRGB[i] = q[0]; pRGB[i + 1] = q[1]; pRGB[i + 2] = q[2]; };
    const pGet = (x, y) => { const i = (y * PW + x) * 3; return [pRGB[i], pRGB[i + 1], pRGB[i + 2]]; };
    const SHB = MOOD.win ? 6 : 4;
    const sheetBand = () => SHB;   // the paper lies in the key light, all of it: it is the brightest thing on the desk
    let pVer = 0;   // bumped whenever the sheet's pixels change, so its picture on screen is rebuilt
    const relight = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0); y <= Math.min(PH - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(PW - 1, x1); x++) pLit[y * PW + x] = P(litP(pGet(x, y), sheetBand(PR[0] + x, PR[2] + y))); pVer++; };
    let sheetNo = 0, headTxt = '';
    function freshSheet() {
      sheetNo++;
      const tornD = (e, p) => clamp(Math.round(0.8 + 0.8 * Math.sin((p >> 1) * 0.9 + e * 2.1 + sheetNo) + 0.5 * Math.sin((p >> 1) * 0.37 + e)), 0, e === tornSide ? 2 : 1);
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
        const ex = Math.min(x, PW - 1 - x), ey = Math.min(y, PH - 1 - y), dx = PW - 1 - x;
        let cut = false, rim = false, flap = false;
        if (PFMT === 'torn') { const dT = tornD(0, x), dB = tornD(1, x), dL = tornD(2, y), dR = tornD(3, y); cut = y < dT || PH - 1 - y < dB || x < dL || PW - 1 - x < dR; rim = !cut && (y === dT || PH - 1 - y === dB || x === dL || PW - 1 - x === dR); }
        if (PFMT === 'card' && ex + ey < 2) cut = true;   // round corners, a pixel step
        if (PFMT === 'spread') { cut = dx + y < 5; flap = !cut && dx + y < 9; }   // a dog-eared corner
        pMask[y * PW + x] = cut ? 0 : 1;
        let q = PAPER.c;
        if (PAPER.n === 'Kraft Paper' && N(x >> 2, y, 5 + sheetNo) < 0.015) q = PAPER.f;   // a few long fibres
        if (PAPER.ruled && y >= TOP && (y - TOP) % 6 === 5) q = mix(q, [120, 160, 230], 0.25);
        if (PAPER.ruled && (x === 5 || x === GX + 5)) q = mix(q, [240, 110, 130], 0.35);
        if (PFMT === 'card' && (ex === 2 || ey === 2) && ex >= 2 && ey >= 2) q = mix(q, PAPER.head, 0.3);   // a printed border
        if (PFMT === 'spread') { const g = Math.abs(x - GX); if (g <= 1) q = mix(q, [60, 50, 80], g ? 0.08 : 0.16); }   // the gutter
        if (PFMT === 'pad') { if (y <= 2) q = y === 0 ? mix(PAD_GUM, WHITE, 0.25) : y === 2 ? mix(PAD_GUM, [40, 30, 60], 0.2) : PAD_GUM; else if (y === 4 && x % 3 !== 0) q = mix(q, [60, 50, 80], 0.12); }   // the gummed top, the perforation
        if (PFMT !== 'torn' && (ex === 0 || ey === 0)) q = x === PW - 1 || y === PH - 1 ? PLINE : mix(PLINE, q, 0.45);   // its edge: a soft outline, darker at the foot
        if (PFMT === 'card' && ex + ey === 2 && (ex === 0 || ey === 0)) q = mix(PLINE, q, 0.3);
        if (rim) q = mix(PAPER.c, WHITE, 0.3);   // the torn fibres, paler
        if (flap) q = dx + y === 8 || dx === 4 || y === 4 ? mix(PAPER.back, PLINE, 0.5) : PAPER.back;
        pSet(x, y, q);
      }
      const head = micro.width('Test sheet · ' + haul.length + ' of 8 stamps') < PW - 8 ? 'Test sheet · ' + haul.length + ' of 8 stamps' : haul.length + ' of 8 stamps';
      headTxt = sheetNo > 1 ? (micro.width('Sheet ' + sheetNo + ' · keep going') < PW - 8 ? 'Sheet ' + sheetNo + ' · keep going' : 'Sheet ' + sheetNo) : head;
      relight(0, 0, PW - 1, PH - 1);
    }
    freshSheet();
    // printing: a stamp's rubber, inked, pressed into the paper: flat ink, its squeezed rim a step darker; a dry stamp prints paler,
    // all of it evenly (no speckle)
    const MS = 16;
    function impress(st, cx, cy, cov, gx, gy, big) {
      const n = big ? HS : MS, m = big ? st.mh : st.m, x0 = Math.round(cx - n / 2), y0 = Math.round(cy - n / 2), I1 = st.own || IC, I2 = st.own || IC2;
      const at = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? 0 : m[y * n + x]);
      const paleI = q => (q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11 > 110 && PAPER.c[1] > 150 ? mix(q, [52, 34, 18], 0.45) : q), R1 = paleI(I1), R2i = paleI(I2);
      const k = clamp(0.25 + cov * 0.8, 0.4, 1);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const v = at(x, y), X = x0 + x, Y = y0 + y; if (!v || X < 1 || Y < 1 || X >= PW - 1 || Y >= PH - 1 || !pMask[Y * PW + X]) continue;
        const rim = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1), col = v === 2 && st.plus ? I2 : I1;
        pSet(X, Y, ink(pGet(X, Y), rim ? (col === I1 ? R1 : R2i) : col, (rim ? 0.95 : 0.82) * k));
      }
      relight(x0, y0, x0 + n - 1, y0 + n - 1);
    }
    for (const st of stamps) { st.m = motif(st.k, MS, st.style); st.mi = motif(st.k, st.sz.lab - 2, st.style); }
    bestC.mh = motif(bestC.k, HS, bestC.style);
    // the test prints: the hero pressed big, then each stamp in the set tried once or twice on a loose grid
    const prints = [];
    let heartOn = false;
    {
      const keepOut = [[HX - HS / 2 - 2, HY - HS / 2 - 2, HX + HS / 2 + 1, HY + HS / 2 + 1], [LX0 - 1, PH - 1 - LBH - 1, LX0 + LW + 1, PH], [0, 0, micro.width(headTxt) + 8, TOP - 1], [GX - 2, 0, GX + 2, PH]].concat(sheetCr.map(r => [r[0] - PR[0] - 1, r[1] - PR[2] - 1, r[2] - PR[0] + 1, r[3] - PR[2] + 1]));
      const cand = [];
      for (let y = TOP + MS / 2; y <= PH - 2 - MS / 2; y += 2) for (let x = 2 + MS / 2; x <= PW - 2 - MS / 2; x += 2) if (!keepOut.some(b => x - MS / 2 <= b[2] && x + MS / 2 - 1 >= b[0] && y - MS / 2 <= b[3] && y + MS / 2 - 1 >= b[1])) cand.push([x, y]);
      { const a2 = R() * 6.28; impress(bestC, HX, HY, 0.9, Math.cos(a2) * 0.6, Math.sin(a2) * 0.6, true); prints.push({ st: bestC, x: HX, y: HY, r: HS / 2 }); }
      const order = haul.filter(st => st !== bestC).sort((p, q) => (q.nap ? 1 : 0) - (p.nap ? 1 : 0));
      const placed = [];
      for (const st of order) {
        const times = R() < 0.3 ? 2 : 1;
        for (let k = 0; k < times; k++) {
          const ok = cand.filter(([x, y]) => placed.every(([u, v]) => Math.max(Math.abs(u - x), Math.abs(v - y)) >= MS + 2));
          if (!ok.length) break;
          const [cx, cy] = ok[Math.floor(R() * ok.length)], a2 = R() * 6.28;
          placed.push([cx, cy]); impress(st, cx, cy, 0.85 + R() * 0.15 - k * 0.15, Math.cos(a2), Math.sin(a2));
          prints.push({ st, x: cx, y: cy });
        }
      }
      // a pencilled heart beside the heading, where there is room (one small charm), unless the mouse holds one
      const hw0 = micro.width(headTxt) + 6;
      if (R2() < 0.5 && charmK === 'doodle' && !nightWin && hw0 + 9 < PW - 2 && !(HY - HS / 2 < TOP && HX + HS / 2 > hw0)) {
        heartOn = true;
        const HRT = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
        for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) if (HRT[y][x] === '#') pSet(hw0 + x, HEADY - 6 + y, mix(PAPER.c, [240, 110, 150], 0.7));
        relight(hw0, HEADY - 6, hw0 + 7, HEADY);
      }
    }

    // ---- the frame's buffers ----
    const art = document.createElement('canvas'); art.width = art.height = G;
    const a = art.getContext('2d', { alpha: false }), img = a.createImageData(G, G), buf = new Uint32Array(img.data.buffer);
    let rec = null;   // while a character is drawn into its cache, its pixels are recorded here
    let clipY = 1e9;   // a critter peeking over the tin's lid is drawn only above it
    const put = (x, y, q) => { if (y >= clipY) return; if (rec) { rec.push(x, y, q); return; } if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = q; };
    // a character redraws only when its pose, face, ink or place changes; otherwise its recorded pixels are put back
    const cached = (o, key, draw) => { if (o._ck !== key) { rec = []; draw(); o._cb = rec; rec = null; o._ck = key; } const cb = o._cb; for (let i = 0; i < cb.length; i += 3) put(cb[i], cb[i + 1], cb[i + 2]); };
    const shade = (x, y) => { if (x < 0 || y < 0 || x >= G || y >= G) return; const i = y * G + x, q = buf[i]; buf[i] = (0xff000000 | (((q >> 16) & 255) * SHT[2]) << 16 | (((q >> 8) & 255) * SHT[1]) << 8 | ((q & 255) * SHT[0])) >>> 0; };

    // ---- critter faces (only the critters have faces). Resting faces drawn by hand at two sizes: mid (eyes 2 x 3) and small
    // (2 x 2). Rows of letters, centred on bx, the top row at ey - r0: e eye/line, w white, i iris, j iris light, t tongue, h heart,
    // y star, k blush. Rows from .m down are the mouth (kept on a blink) ----
    const FT = { m: {}, s: {} }, FG = { m: { c: 5, r0: 1, m: 4, bl: 2 }, s: { c: 4, r0: 1, m: 3, bl: 1 } };
    const ftd = (sz, k, rows, m) => { rows.m = m === undefined ? FG[sz].m : m; FT[sz][k] = rows; };
    // mid
    ftd('m', 'dot', ['', 'we.......we', 'ee.......ee', 'ee.......ee', '...e...e...', '....eee....']);
    ftd('m', 'happy', ['', '', '.e.......e.', 'e.e.....e.e', '....e.e....', '.....e.....']);
    ftd('m', 'anime', ['eee.....eee', 'wwe.....wwe', 'wie.....wie', 'jjj.....jjj', '....e.e....', '.....e.....']);
    ftd('m', 'star', ['', '.e.......e.', 'eye.....eye', '.e.......e.', '...e...e...', '....eee....']);
    ftd('m', 'heart', ['', 'h.h.....h.h', 'hhh.....hhh', '.h.......h.', '...eeeee...', '....ete....', '.....e.....']);
    ftd('m', 'wink', ['', '.e.......we', 'e.e......ee', '.........ee', '...e...e...', '....eee....', '......tt...']);
    ftd('m', 'sleepy', ['', '', '', 'eee.....eee', '', '....eee....'], 4);
    ftd('m', 'cat', ['', '', 'we.......we', 'ee.......ee', '...e.e.e...', '....e.e....']);
    ftd('m', 'grin', ['', 'we.......we', 'ee.......ee', 'ee.......ee', '...eeeee...', '...ettte...', '....eee....']);
    ftd('m', 'amazed', ['', 'we.......we', 'ee.......ee', 'ee.......ee', '.....e.....', '....e.e....', '.....e.....']);
    ftd('m', 'determined', ['ee.......ee', '', 'we.......we', 'ee.......ee', '', '....eee....']);
    ftd('m', 'squee', ['', 'e.........e', '.e.......e.', 'e.........e', '...eeeee...', '....ete....', '.....e.....']);
    ftd('m', 'shy', ['', '', 'we.......we', 'ee.......ee', '', '....ee.....']);
    ftd('m', 'content', ['', '', 'e.e.....e.e', '.e.......e.', '....e.e....', '.....e.....']);
    ftd('m', 'blep', ['', 'we.......we', 'ee.......ee', 'ee.......ee', '...eeeee...', '.....tt....', '.....tt....']);
    ftd('m', 'whistle', ['', 'eee.....eee', '', '', '.....ee....', '......e....', '.....ee....']);
    ftd('m', 'blink', ['', '', 'ee.......ee']);
    // small
    ftd('s', 'dot', ['', 'we.....we', 'ee.....ee', '...e.e...', '....e....']);
    ftd('s', 'happy', ['', '.e.....e.', 'e.e...e.e', '', '...eee...']);
    ftd('s', 'anime', ['ee.....ee', 'wi.....wi', 'jj.....jj', '...e.e...', '....e....']);
    ftd('s', 'star', ['', '.e.....e.', 'eye...eye', '.e.....e.', '...eee...'], 4);
    ftd('s', 'heart', ['', 'h.h...h.h', 'hhh...hhh', '.h.....h.', '...eee...', '....t....'], 4);
    ftd('s', 'wink', ['', '.e.....we', 'e.e....ee', '', '...e.e...', '....e....']);
    ftd('s', 'sleepy', ['', '', 'ee.....ee', '', '...eee...']);
    ftd('s', 'cat', ['', 'we.....we', 'ee.....ee', '', '..e.e.e..', '...e.e...']);
    ftd('s', 'grin', ['', 'we.....we', 'ee.....ee', '...eee...', '...ete...', '....e....']);
    ftd('s', 'amazed', ['', 'we.....we', 'ee.....ee', '....e....', '...e.e...', '....e....']);
    ftd('s', 'determined', ['ee.....ee', '', 'we.....we', 'ee.....ee', '...eee...'], 4);
    ftd('s', 'squee', ['', 'e.......e', '.e.....e.', 'e.......e', '...eee...', '....t....'], 4);
    ftd('s', 'shy', ['', 'w......w.', 'e......e.', '', '...ee....']);
    ftd('s', 'content', ['', '', 'e.e...e.e', '.e.....e.', '...eee...'], 4);
    ftd('s', 'blep', ['', 'we.....we', 'ee.....ee', '...eee...', '....tt...']);
    ftd('s', 'whistle', ['', 'ee.....ee', '', '....ee...', '.....e...', '....ee...']);
    ftd('s', 'blink', ['', '', 'ee.....ee']);
    const SMAP = { anime: 'dot', star: 'amazed', heart: 'happy', cat: 'dot', grin: 'happy', blep: 'happy', squee: 'determined', shy: 'dot', whistle: 'sleepy' };
    const CLOSED = new Set(['happy', 'sleepy', 'content', 'whistle', 'squee', 'wink']);
    // the bits that go with a face: a sweat drop (shy), a little z (sleepy); cheeks in a few styles
    const XTRA = { shy: { m: [7, -3], s: [6, -2] }, sleepy: { m: [7, -4], s: [5, -3] } };
    const DROP = ['.s', 'Ss', 'ss'], ZED = ['zzz', '.z.', 'zzz'];
    const CK = { m: { oval: ['kk'], heavy: ['kkk'], heart: ['k.k', '.k.'], freckle: ['.k', 'k.'], lines: ['.k.k', 'k.k.'] }, s: { oval: ['kk'], heavy: ['kk'], heart: ['kk'], freckle: ['kk'], lines: ['kk'] } };
    const CKX = { m: [-6, 5, 3], s: [-6, 5, 2] };
    // a face's colours, lit where it stands: its eyes (the head's own line, plum, navy or cocoa), an iris, blush, tongue, hearts, stars
    const EYEQ = { plum: okl(0.3, 0.09, 335), navy: okl(0.29, 0.08, 268), cocoa: okl(0.33, 0.06, 40) };
    const faceCols = (fc, Lc, line) => ({ e: fc.eye === 'line' || !EYEQ[fc.eye] ? line : Lc(EYEQ[fc.eye]), w: P(WHT), i: Lc(okl(0.56, 0.14, fc.iris)), j: Lc(okl(0.76, 0.1, fc.iris)), t: Lc(okl(0.7, 0.14, 8)),
      h: Lc(okl(0.62, 0.2, 10)), y: Lc(okl(0.9, 0.15, 98)), s: Lc(okl(0.84, 0.08, 228)), S: P(WHT), z: Lc(okl(0.95, 0.035, 290)), k: Lc(fc.cheek === 'heavy' ? okl(0.72, 0.14, 4) : BLUSH) });
    const stamp1 = (rows, x0, y0, col, ok) => { for (let r = 0; r < rows.length; r++) for (let q = 0; q < rows[r].length; q++) { const ch = rows[r][q]; if (ch !== '.' && col[ch] !== undefined && (!ok || ok(x0 + q, y0 + r))) put(x0 + q, y0 + r, col[ch]); } };
    // face2: the resting face fc.k, a reaction, or a blink (the eyes shut to a line, the mouth kept)
    function face2(bx, ey, sz, fc, ex, col, ins, opt) {
      const g = FG[sz], T = FT[sz], blink = ex === 'blink' && !CLOSED.has(fc.k);
      let k = ex === 'blink' ? fc.k : ex; if (sz === 's' && SMAP[k]) k = SMAP[k];   // a reaction too fine for the small size
      const tp = T[k] || T.dot, y0 = ey - g.r0, x0 = bx - g.c, clip = opt && opt.clip ? ins : null;
      const noM = opt && opt.noMouth, deep = (x, y) => !ins || (ins(x, y) && ins(x - 1, y) && ins(x + 1, y) && ins(x, y + 1) && ins(x, y - 1));
      for (let r = 0; r < tp.length; r++) { if ((blink && r < tp.m) || (noM && r >= tp.m)) continue; stamp1([tp[r]], x0, y0 + r, col, clip); }
      if (blink) stamp1(T.blink, x0, y0, col, clip);
      if (fc.cheek !== 'none' && !(opt && opt.noCheek)) { const cs = CK[sz][fc.cheek] || CK[sz].oval, [l, rr, dy] = CKX[sz];
        stamp1(cs, bx + l, ey + dy, col, deep); stamp1(cs.map(s => s.split('').reverse().join('')), bx + rr, ey + dy, col, deep); }
      const xt = XTRA[k] && !blink && XTRA[k][sz];
      if (xt) { const zx = opt && opt.side ? opt.side : bx + xt[0], zy = Math.max(4, opt && opt.top !== undefined ? opt.top : ey + xt[1]); stamp1(k === 'shy' ? DROP : ZED, zx, zy, col); }
    }
    // paint a mask with one ramp: its outline, one shadow step away from the light, one lit step toward it
    function paint(inF, xa, ya, xb, yb, H, cx) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        if (!inF(x, y)) continue;
        let q;
        if (!inF(x - 1, y) || !inF(x + 1, y) || !inF(x, y - 1) || !inF(x, y + 1)) q = H[0];
        else if (!inF(x, y + 2) || (LS < 0 ? !inF(x + 2, y) : !inF(x - 2, y))) q = H[1];
        else if (!inF(x, y - 2) && (x - cx) * LS >= 0) q = H[3];
        else q = H[2];
        put(x, y, q);
      }
    }
    // a soft rounded shine: a pale blob near the top, toward the light
    function shine(inF, x0, y0, big, q) {
      const pts = big ? [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]] : [[0, 0], [1, 0], [0, 1], [1, 1]];
      for (const [u, v] of pts) { const x = LS > 0 ? x0 + u : x0 - u, y = y0 + v; if (inF(x, y) && inF(x - 1, y) && inF(x + 1, y) && inF(x, y - 1) && inF(x, y + 1)) put(x, y, q); }
    }
    // a critter's reactions come in a few flavours, so a knock or a tap never looks the same twice (a stamp only hops)
    const RV = { wow: ['amazed', 'shy'], happy: ['happy', 'content', 'grin'] };
    const rx = (o, rk, d) => { o.react = d; o.rk = rk; o.rv = (o.rv || 0) + 1; };
    const reactEx = o => { const l = RV[o.rk] || RV.happy; return l[((o.rv || 0) + (o.seed || 0)) % l.length]; };
    // where a standing stamp's parts are this frame: its squash and its little bob, in whole pixels
    function geomOf(st, t) {
      const z = st.sz || SZ.m, s = clamp(st.sq, -1, 1), sh = Math.round(s * 2.4), bob = st.state === 'home' && !(st.vz || st.z) ? (Math.sin(t * 1.9 + st.slot * 1.7) > 0.55 ? 1 : 0) : 0;
      const bx = Math.round(st.x), base = Math.round(st.y - st.z - st.hz), f1 = base - 2, f0 = f1 - z.fh + 1, t0 = f0 - 2, w = z.hw + Math.round(s * 1.2);
      const Hh = headH(z), hy0 = t0 - z.neck - Hh + sh + bob;
      return { z, bx, base, w, hw2: w, f0, f1, t0, Hh, hy0, hb: hy0 + Hh - 1, s };
    }
    // little paws: a soft nub in the critter's own colours
    const nub = (cx, cy, H) => paint((x, y) => ((x - cx) / 2.1) ** 2 + ((y - cy) / 1.6) ** 2 <= 1, cx - 3, cy - 2, cx + 3, cy + 2, H, cx);
    // a crumb two critters share: a berry or a bit of cookie
    const PROPS = {
      berry: [['.gg.', 'rgrr', 'rlrr', '.rr.'], { g: okl(0.66, 0.12, 150), r: okl(0.62, 0.17, 18), l: okl(0.86, 0.07, 18) }],
      cookie: [['.bbb.', 'bdbbb', 'bbbdb', '.bbb.'], { b: okl(0.84, 0.08, 75), d: okl(0.5, 0.06, 40) }],
    };
    function prop(k, cx, y0, Lc) {
      const [rows, cs] = PROPS[k], col = {}; for (const c2 in cs) col[c2] = Lc(cs[c2]);
      stamp1(rows, cx - (rows[0].length >> 1), y0, col);
    }
    // ---- a stamp: a chubby rounded wooden mount with its picture on a label, the rubber under it, and a plain chunky handle on top
    // in a candy colour, as real stamp handles are (a turned knob on its collar, a ball-topped office peg, a mushroom cap, a bar
    // grip on two posts, or a grip block with a finger groove). Standing with its rubber's foot on (x, y), lifted z, squashed sq
    // (-1 stretched .. 1 squashed), all in whole pixels. The handle keeps the old head's height, so the layout never moves ----
    function drawStamp(st, t) {
      if (st.nap && st.state === 'home') return cached(st, 'n' + Math.round((st.z + st.hz) / 3) + Math.round(st.inkL * 10), () => drawNapper(st, t));
      const g = geomOf(st, t);
      cached(st, [g.bx, g.base, g.w, g.hy0, Math.round(st.inkL * 10), st.sz === SZ.h].join(), () => drawStanding(st, t, g));
    }
    // per handle kind, [mid, hero]: the head's half width, its height (block: none, it fills the handle) and the neck's width
    const HDL = { knob: [[7, 12, 5], [9, 15, 7]], peg: [[7, 10, 7], [9, 12, 9]], cap: [[10, 9, 7], [13, 12, 9]], bar: [[9, 11, 4], [12, 14, 4]], block: [[8, 0, 0], [10, 0, 0]] }[HK];
    function drawHandle(g, H, big) {
      const { bx, t0, hy0, s } = g, [hw0, hh0, pw] = HDL[big ? 1 : 0], hw = hw0 + Math.round(s * 1.2), hb = HK === 'block' ? t0 - 1 : hy0 + hh0 - 1, hh = hb - hy0 + 1;
      // the neck: a turned post, lit toward the lamp
      const post = (cx, ya, yb, p) => { const a = cx - (p >> 1), b = a + p - 1, lit = LS > 0 ? b - 1 : a + 1, dim = LS > 0 ? a + 1 : b - 1; for (let y = ya; y <= yb; y++) for (let x = a; x <= b; x++) put(x, y, x === a || x === b ? H[0] : p >= 4 && x === lit ? H[3] : p >= 5 && x === dim ? H[1] : H[2]); };
      if (HK === 'bar') { post(bx - hw + 4, hb + 1, t0 - 1, pw); post(bx + hw - 3, hb + 1, t0 - 1, pw); }
      else if (HK !== 'block' && hb + 1 <= t0 - 1) post(bx, hb + 1, t0 - 1, pw);
      // a knob's collar where it meets the mount; a peg's turned groove halfway down
      if (HK === 'knob' && t0 - 3 > hb) { const a = bx - (pw >> 1) - 2, b = a + pw + 3; for (let y = t0 - 3; y <= t0 - 1; y++) for (let x = a; x <= b; x++) { if ((x === a || x === b) && y !== t0 - 2) continue; put(x, y, y !== t0 - 2 || x === a || x === b ? H[0] : (x - bx) * LS >= 0 ? H[4] : H[3]); } }
      if (HK === 'peg') { const y = (hb + t0) >> 1, a = bx - (pw >> 1); if (y > hb + 1 && y < t0 - 1) for (let x = a + 1; x < a + pw - 1; x++) put(x, y, H[1]); }
      // the head
      const cy = hy0 + hh / 2, inH = HK === 'knob' || HK === 'peg' ? (x, y) => ((x - bx) / (hw + 0.5)) ** 2 + ((y + 0.5 - cy) / (hh / 2)) ** 2 <= 1
        : HK === 'cap' ? (x, y) => y >= hy0 && y <= hb && ((x - bx) / (hw + 0.5)) ** 2 + ((y + 0.5 - hb - 1) / hh) ** 2 <= 1
        : (x, y) => inRR(x, y, bx - hw, hy0, bx + hw, hb, big || HK === 'block' ? RC4 : RC3);
      paint(inH, bx - hw - 1, hy0, bx + hw + 1, hb, H, bx);
      const deep = (x, y) => inH(x, y) && inH(x - 1, y) && inH(x + 1, y) && inH(x, y - 1) && inH(x, y + 1);
      if (HK === 'cap') {
        for (let x = bx - hw; x <= bx + hw; x++) if (deep(x, hb - 1)) put(x, hb - 1, H[1]);   // the cap's underside
        for (const [u, v] of [[-Math.round(hw * 0.55), 2], [Math.round(hw * 0.45), 1]]) for (const [a2, b2] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = bx + u + a2, Y = hy0 + v + b2; if (deep(X, Y)) put(X, Y, H[4]); }   // its spots
        return;
      }
      if (HK === 'block') { const y = hy0 + Math.round(hh * 0.4); for (let x = bx - hw; x <= bx + hw; x++) { if (deep(x, y)) put(x, y, H[1]); if (deep(x, y + 1)) put(x, y + 1, H[3]); } }   // the finger groove
      shine(inH, bx + LS * Math.round(hw * 0.4), hy0 + 2, big, H[4]);
    }
    function drawStanding(st, t, g) {
      const { z, bx, base, w, f0, f1, t0 } = g, big = z.big, tm = tintAt(bx, st.y - 14);
      const Lc = q => P(litM(q, tm)), M = (st.MT || MT).map(Lc), H = (st.HD || HD).map(Lc);
      const x0 = bx - w, x1 = bx + w, rcM = big ? RC4 : RC3;
      // the rubber, wet with ink when inked
      const rub = st.inkL > 0.05 ? mix([150, 110, 130], st.own || IC, 0.35 + 0.5 * Math.min(1, st.inkL)) : [150, 110, 130], cR = Lc(rub), cRD = Lc(mix(rub, [40, 24, 56], 0.35));
      for (let x = x0 + 2; x <= x1 - 2; x++) { put(x, base - 1, cR); if (x > x0 + 2 && x < x1 - 2) put(x, base, cRD); }
      // the mount: rounded, a lit bevel on top, a lit side and a shaded side, its picture on a cream label
      const lab = st.own ? [255, 244, 206] : LAB, cLab = Lc(lab), cLabE = Lc(mix(lab, (st.MT || MT)[1], 0.45)), cIdx = Lc(ink(lab, st.own || IC, 0.92)), cIdx2 = Lc(ink(lab, st.own || IC2, 0.92)), cGold = Lc([246, 204, 96]);
      const L2 = z.lab, lx0 = bx - (L2 >> 1), ly0 = f0 + 1;
      for (let y = t0; y <= f1; y++) for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, t0, x1, f1, rcM)) continue;
        let q;
        if (edgeRR(x, y, x0, t0, x1, f1, rcM)) q = st.plus && y === t0 && x > x0 + 3 && x < x1 - 3 ? cGold : M[0];
        else if (y === t0 + 1) q = M[4];
        else if (y === t0 + 2 || y === f1 - 1) q = y === f1 - 1 ? M[1] : M[3];
        else if (LS < 0 ? x === x0 + 1 : x === x1 - 1) q = M[3];
        else if (LS < 0 ? x === x1 - 1 : x === x0 + 1) q = M[1];
        else q = M[2];
        const ix = x - lx0, iy = y - ly0;
        if (ix >= 0 && ix < L2 && iy >= 0 && iy < L2 && y < f1 - 1 && !((ix === 0 || ix === L2 - 1) && (iy === 0 || iy === L2 - 1))) {
          if (ix === 0 || ix === L2 - 1 || iy === 0 || iy === L2 - 1) q = cLabE; else { const v = st.mi[(iy - 1) * (L2 - 2) + ix - 1]; q = v ? (v === 2 && st.plus ? cIdx2 : cIdx) : cLab; }
        }
        put(x, y, q);
      }
      drawHandle(g, H, big);
    }
    // a stamp put away in its pocket: lying on its side, its little label showing, its handle's head at one end (it jiggles when you
    // hover or knock)
    function drawNapper(st, t) {
      const p = st.pk, tm = tintAt(p[0] + 9, p[1] + 4), Lc = q => P(litM(q, tm)), M = (st.MT || MT).map(Lc), H = (st.HD || HD).map(Lc);
      const jig = -Math.min(2, Math.round((st.z + st.hz) / 3)), y0 = p[1] + 1 + jig, hdL = N(st.slot, 3, 91) < 0.5, xL = p[0] + 1;
      const hx0 = hdL ? xL : xL + 10, nx = hdL ? xL + 6 : xL + 9, mx0 = hdL ? xL + 7 : xL + 1, rx = hdL ? xL + 15 : xL;
      const rub = st.inkL > 0.05 ? mix([150, 110, 130], st.own || IC, 0.35 + 0.5 * Math.min(1, st.inkL)) : [150, 110, 130], cR = Lc(rub);
      for (let y = y0 + 1; y <= y0 + 5; y++) put(rx, y, cR);
      const lab = st.own ? [255, 244, 206] : LAB, cLab = Lc(lab), cIdx = Lc(ink(lab, st.own || IC, 0.92));
      for (let y = y0; y <= y0 + 6; y++) for (let x = mx0; x <= mx0 + 7; x++) {
        if (!inRR(x, y, mx0, y0, mx0 + 7, y0 + 6, RC2)) continue;
        const lx = x - mx0 - 2, ly = y - y0 - 2;
        put(x, y, edgeRR(x, y, mx0, y0, mx0 + 7, y0 + 6, RC2) ? M[0] : lx >= 0 && lx < 4 && ly >= 0 && ly < 3 ? (ly === 1 && (lx === 1 || lx === 2) ? cIdx : cLab) : y === y0 + 1 ? M[4] : y === y0 + 5 ? M[1] : M[2]);
      }
      for (let y = y0 + 2; y <= y0 + 4; y++) put(nx, y, y === y0 + 3 ? H[1] : H[0]);   // the neck
      const inH = HK === 'bar' || HK === 'block' ? (x, y) => inRR(x, y, hx0, y0, hx0 + 5, y0 + 6, RC2) : (x, y) => ((x + 0.5 - hx0 - 3) / 3.2) ** 2 + ((y + 0.5 - y0 - 3.5) / 3.6) ** 2 <= 1;
      paint(inH, hx0, y0, hx0 + 5, y0 + 6, H, hx0 + 3);
      put(hx0 + 2, y0 + 2, H[4]); put(hx0 + 3, y0 + 2, H[4]);   // its shine
    }
    function drawShadow(st) {
      if (st.nap && st.state === 'home') return;
      const z = st.sz || SZ.m, bx = Math.round(st.x), by = Math.round(st.y), zz = st.z + st.hz, shrink = Math.min(5, Math.round(zz / 4)), ox = bx + SDX * (zz > 1 ? 1 + Math.round(zz / 10) : 1);
      const xa = ox - z.hw + shrink, xb = ox + z.hw - shrink;
      for (let y = by - 2; y <= by + 1; y++) for (let x = xa; x <= xb; x++) { if ((y === by - 2 || y === by + 1) && (x <= xa + 1 || x >= xb - 1)) continue; shade(x, y); }
    }
    // draw one critter, its feet on (bx, by): returns where its face goes
    const crSq = cr => SPEC[cr.sp].walk && (cr.pose === 'nap' || cr.pose === 'ridenap') ? SPEC[cr.sp].h / (SPEC[cr.sp].h - 2) : 1;
    function crBody(cr, bx, by, t, X, ex) {
      const sp = SPEC[cr.sp], d = cr.dir, top = by - sp.h + 1, fr = cr.fr, sq = crSq(cr);
      // a mask in the critter's own frame; a walker asleep lies lower (2 px squatter, its feet where they were)
      const M = (f) => (x, y) => f((x - bx) * d, sp.h - (sp.h - (y + 0.5 - top)) * sq);
      const pt = (f, x0, x1, y0, y1, R) => paint(M(f), bx - 16, top + y0, bx + 16, top + y1, R, bx);
      const F = X.F;
      switch (cr.sp) {
        case 'frog': {   // a squat frog, its eyes up in the two bumps on its head, a pale belly, little toes
          const bump = s => ell(s * 4.6, 3.4, 3.3, 3.1);
          for (const s of [-1, 1]) pt(ell(s * 4.6, 13.7, 2.3, 1.1), 0, 0, 11, 16, F);
          pt((u, v) => ell(0, 8.9, 9.4, 5.1)(u, v) || ell(-7.2, 11.4, 3.2, 2.4)(u, v) || ell(7.2, 11.4, 3.2, 2.4)(u, v) || bump(-1)(u, v) || bump(1)(u, v), 0, 0, -1, 15, F);
          pt(ell(0, 11.3, 5.2, 2.5), 0, 0, 7, 15, [F[1], X.bl[2], X.bl[2], X.bl[3], X.bl[3]]);
          return { fx: bx, fy: top + 3, ins: M((u, v) => ell(0, 8.9, 9.4, 5.1)(u, v) || bump(-1)(u, v) || bump(1)(u, v)) };
        }
        case 'tortoise': {   // a domed shell with three soft plates, its head out in front, two stubby feet
          for (const s of [-1, 1]) pt(ell(s * 8.2, 13.3, 2.6, 1.8), 0, 0, 10, 16, F);
          pt((u, v) => v <= 11 && ell(0, 9.6, 10.6, 8.8)(u, v), 0, 0, 0, 12, X.sh);
          for (const [a, b, rx2, ry2] of [[0, 4.2, 3.4, 2.4], [-6.4, 6.4, 2.4, 2.2], [6.4, 6.4, 2.4, 2.2]]) pt(ell(a, b, rx2, ry2), 0, 0, 1, 10, [X.sh[1], X.sh[3], X.sh[3], X.sh[4], X.sh[4]]);
          const head = ell(0, 10.4, 7, 4.6); pt(head, 0, 0, 5, 16, F);
          return { fx: bx, fy: top + 8, ins: M(head) };
        }
        case 'spider': {   // a fuzzy jumping spider: a round body, a pale cap, two tufts, its front legs up
          for (const [a, b, c2, e, f2, g2] of [[5.4, 5, 9.4, 2.4, 11.4, 5.8], [6.2, 7.6, 10.4, 6.4, 11.6, 10], [5.8, 9.8, 9.6, 10, 10.4, 12.6]])
            pt((u, v) => capM(a, b, c2, e, 1.15)(Math.abs(u), v) || capM(c2, e, f2, g2, 1.15)(Math.abs(u), v), 0, 0, 0, 14, [X.lg[1], X.lg[2], X.lg[2], X.lg[3], X.lg[3]]);
          const body = (u, v) => ell(0, 7, 7.6, 6.1)(u, v) || ell(-3, 1.7, 1.8, 1.4)(u, v) || ell(3, 1.7, 1.8, 1.4)(u, v);
          pt(body, 0, 0, -1, 14, F);
          pt(ell(0, 3, 4.3, 1.6), 0, 0, 0, 6, [F[1], X.bd[2], X.bd[2], X.bd[3], X.bd[3]]);
          for (const s of [-1, 1]) pt(ell(s * 2.2, 12.3, 1.6, 1.2), 0, 0, 10, 14, [F[0], X.bd[1], X.bd[2], X.bd[3], X.bd[3]]);
          return { fx: bx, fy: top + 5, ins: M(ell(0, 7, 7.6, 6.1)) };
        }
        case 'caterpillar': {   // a round head held up, three body beads in two colours trailing behind, two knobbed stalks
          for (const [a, b, r, R] of [[-10.4, 12.1, 2, X.s2], [-7.4, 11.6, 2.5, F], [-3.5, 11.2, 2.9, X.s2]]) pt(ell(a, b, r, r), 0, 0, 7, 15, R);
          pt((u, v) => capM(1.6, 2.6, 0.6, 1, 0.8)(u, v) || capM(5, 2.6, 6, 1, 0.8)(u, v) || ell(0.4, 0.9, 1.1, 1)(u, v) || ell(6.2, 0.9, 1.1, 1)(u, v), 0, 0, -1, 4, F);
          const head = ell(3, 7.2, 7, 4.9); pt(head, 0, 0, 1, 14, F);
          return { fx: bx + 3 * d, fy: top + 6, ins: M(head) };
        }
        case 'gecko': {
          const tail = (u, v) => [[5, 13.8, 2.4], [8.2, 12.8, 2.1], [10.4, 10.8, 1.8], [11, 8.6, 1.5], [10, 7, 1.2]].some(([a, b, r]) => (u - a) ** 2 + (v - b) ** 2 <= r * r);
          pt((u, v) => tail(u, v) || (u / 4.6) ** 2 + ((v - 11.2) / 3.8) ** 2 <= 1, 0, 0, 5, 17, F);
          const head = ell(0, 5.4, 7.2, 4.8); pt(head, 0, 0, -1, 11, F);
          for (const s of [-1, 1]) pt(ell(s * 5.4, 13.4, 1.8, 1.6), 0, 0, 8, 16, X.pad);
          if (X.spots) for (const [u, v] of [[-3, 1], [2, 2], [-1, 10], [2, 12]]) { const inside = v < 6 ? M(head) : M(ell(0, 11.2, 4.6, 3.8)); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = bx + d * (u + a), y = top + v + b; if (inside(x, y) && inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1)) put(x, y, F[3]); } }
          return { fx: bx, fy: top + 3, ins: M(head) };
        }
        case 'bat': {
          const f = fr === 1 ? -1 : fr === 2 ? 1 : 1;
          const wing = (u, v) => { const a = Math.abs(u); return a > 3 && ((a - 8.8) / 4.4) ** 2 + ((v - 7.6 - f) / 3.5) ** 2 <= 1 && (a - 7) ** 2 + (v - 11.4 - f) ** 2 > 2.4 && (a - 10.4) ** 2 + (v - 11.1 - f) ** 2 > 2.4; };
          pt(wing, 0, 0, 2, 15, X.wg);
          const body = (u, v) => (u / 6) ** 2 + ((v - 8.6) / 5.4) ** 2 <= 1 || ((Math.abs(u) - 3.8) / 1.8) ** 2 + ((v - 3.2) / 2.8) ** 2 <= 1;
          pt(body, 0, 0, -1, 15, F);
          for (const s2 of [-1, 1]) for (const [a, b] of [[0, 0], [0, 1]]) put(bx + s2 * 4 + a, top + 2 + b, X.bl[3]);   // inner ears
          return { fx: bx, fy: top + 6, ins: M(body) };
        }
        case 'moth': {   // broad swept-back dusty wings, feathery antennae, a fluffy cream head
          const f = fr === 1 ? -2 : 0, fw = (u, v) => { const a = Math.abs(u); return a >= 1.5 && polyM([[1.5, 6], [6.5, 3.6 + f / 2], [12.6, 3.2 + f], [12.4, 6.6 + f / 2], [8.6, 11.6], [2, 11.2]])(a, v); };
          pt((u, v) => Math.abs(u) > 1 && ell(5.4, 12.3, 3.4, 2.3)(Math.abs(u), v), 0, 0, 9, 16, X.w2);
          pt(fw, 0, 0, 0, 13, X.w1);
          for (const s2 of [-1, 1]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = bx + s2 * 8 + a - (s2 < 0 ? 1 : 0), y = top + 6 + f / 2 + b, W2 = M(fw); if (W2(x, y) && W2(x - 1, y) && W2(x + 1, y) && W2(x, y - 1) && W2(x, y + 1)) put(x, y, X.w2[1]); }
          pt((u, v) => capM(1.6, 2.8, 4.8, 0.5, 1)(Math.abs(u), v), 0, 0, -1, 5, [X.w1[0], X.w1[1], X.w1[1], X.w1[2], X.w1[2]]);
          const head = ell(0, 6.6, 5.2, 4.2); pt((u, v) => head(u, v) || ell(0, 11.6, 3, 3.2)(u, v), 0, 0, 1, 16, F);
          return { fx: bx, fy: top + 5, ins: M(head) };
        }
        case 'firefly': {   // a round bug with the face on its wing cases, a little orange shield and two stalks, a glowing lantern
          const on = Math.sin(t * 2.4 + cr.seed * 5) > -0.4, G2 = X.gl.map(q => P(q)), op = fr ? 1 : 0;
          if (on) for (let y = top + 9; y <= top + 17; y++) for (let x = bx - 6; x <= bx + 6; x++) { const u = x - bx, v = y + 0.5 - top; if (y >= 0 && y < G && ell(0, 13.6, 5.4, 3.6)(u, v) && !ell(0, 13.6, 3.2, 2.2)(u, v)) { const q = buf[y * G + x]; put(x, y, P(mix([q & 255, (q >> 8) & 255, (q >> 16) & 255], X.gl[1], 0.42))); } }
          if (op) pt((u, v) => Math.abs(u) > 1 && ell(6.4, 7.6 - (fr === 1 ? 1 : 0), 3.2, 2.4)(Math.abs(u), v), 0, 0, 3, 12, X.wg);
          const body = ell(0, 7.6, 5.8, 5.4);
          pt(body, 0, 0, 1, 14, F);
          for (let y = top + 11; y <= top + 12; y++) put(bx, y, F[0]);   // where its wing cases meet
          paint(M(ell(0, 13.8, 3.4, 2.3)), bx - 5, top + 10, bx + 5, top + 16, on ? G2 : [G2[0], G2[0], G2[1], G2[1], G2[2]], bx);
          for (const s2 of [-1, 1]) for (const [a, b] of [[2, 1], [3, 0]]) put(bx + s2 * a, top + b, X.cp[0]);   // two little stalks
          pt(ell(0, 2.9, 3.6, 1.9), 0, 0, 0, 5, X.cp);   // its little orange shield
          return { fx: bx, fy: top + 6, ins: M(body) };
        }
      }
      return { fx: bx, fy: top + 6, ins: null };
    }
    // ---- the cast, drawn: where each is this frame (riding a stamp's head moves with it; a flyer bobs or loops), its face ----
    function crPos(cr, t) {
      if (cr.host) { const g = geomOf(cr.host, t); return [g.bx + cr.rdx, g.hy0 + 2 - Math.round(cr.z)]; }
      if (cr.hostC) { const [hx, hy] = crPos(cr.hostC, t); return [hx + cr.rdx, hy - SPEC[cr.hostC.sp].h + 3 - Math.round(cr.z)]; }
      let x = cr.x + (cr.onSheet ? POFF : 0), y = cr.y;
      if (cr.pose === 'hover') { if (cr.path) { const a = t * 1.5 + cr.path.ph; x += Math.round(Math.cos(a) * cr.path.rx); y += Math.round(Math.sin(a) * cr.path.ry); } else y += Math.round(Math.sin(t * 2.2 + cr.seed) * 1.6); }
      return [x, y - Math.round(cr.z)];
    }
    const crEx = (cr, t) => { if (cr.react > 0) return reactEx(cr); if (cr.pose === 'nap' || cr.pose === 'ridenap') return 'sleepy'; const per = 3.4 + (cr.seed % 7) * 0.3; return (t + cr.seed) % per < 0.1 ? 'blink' : cr.fc.k; };
    function drawCritter(cr, t) {
      const [x, y] = crPos(cr, t), S2 = SPEC[cr.sp]; cr.sx = x; cr.sy = y;
      cr.fr = S2.fly && cr.pose === 'hover' ? 1 + (Math.floor(t * 8 + cr.seed) % 2) : 0;
      if (cr.path) cr.dir = Math.sin(t * 1.5 + cr.path.ph) > 0 ? -1 : 1;
      const ex = crEx(cr, t), br = (cr.pose === 'nap' || cr.pose === 'ridenap') && (t + cr.seed) % 2.4 < 1.2 ? 1 : 0;
      if (!cr.host && !cr.hostC && cr.pose !== 'hover' && !cr.clip) for (let xx = x - S2.hw + 4; xx <= x + S2.hw - 4; xx++) shade(xx + SDX, cr.y + 1);
      const flick = cr.sp === 'firefly' ? Math.sin(t * 2.4 + cr.seed * 5) > -0.4 : 0;
      cached(cr, [x, y, br, cr.dir, cr.fr, ex, flick].join(), () => drawCr0(cr, t, x, y + br, ex));
    }
    function drawCr0(cr, t, bx, by, ex) {
      const tm = tintAt(bx, Math.min(G - 1, by + 2) - 6), Lc = q => P(litM(q, tm)), X = {}, S2 = SPEC[cr.sp], top = by - S2.h + 1;
      for (const k in cr.X0) { const v = cr.X0[k]; X[k] = k === 'gl' || typeof v === 'boolean' ? v : Array.isArray(v[0]) ? v.map(Lc) : Lc(v); }
      if (cr.clip) clipY = cr.clip;
      const r = crBody(cr, bx, by, t, X, ex), sq = crSq(cr);
      if (sq !== 1) r.fy = Math.round(top + S2.h - (S2.h - (r.fy - top + 0.5)) / sq - 0.5);
      face2(r.fx, r.fy, S2.sz, cr.fc, ex, faceCols(cr.fc, Lc, X.F[0]), r.ins, { noMouth: r.noMouth, side: r.fx + 5, top: top - 2 });
      if (r.after) r.after();
      clipY = 1e9;
      if (cr.clip) for (const s of [-1, 1]) nub(bx + s * 4, cr.clip, X.F);   // its paws on the lid's edge
      if (cr === inkyPaws) { const ik = Lc(ink([236, 226, 240], IC, 0.85)); for (const s of [-1, 1]) for (const k of [2, 3]) put(bx + s * k, by, ik); }   // its inky feet
    }
    // ---- the night's charm (most prints have none; never more than one): a glint on the big print, a zzz over a sleeper, a
    // twinkling star, a curl of steam over the mug, a heart over a nose boop, each where it belongs ----
    const CH = { heart: ['bb.bb', 'blbbb', '.bbb.', '..b..'], z: ['bbbb', '..b.', '.b..', 'bbbb'], star: ['.b.', 'bbb', '.b.'], star2: ['..b..', '..b..', 'bbbbb', '..b..', '..b..'], steam: ['b.', '.b', '.b', 'b.'] };
    const CHC = { heart: [okl(0.7, 0.17, 8), okl(0.88, 0.07, 8)], z: [okl(0.95, 0.035, 290)], star: [okl(0.93, 0.12, 95)], steam: [okl(0.93, 0.02, 290)] };
    function charm(k, x, y) {
      const kk = k === 'star2' ? 'star' : k, [c0, c1] = CHC[kk], glow = kk === 'star' || kk === 'z', b = bandAt(x, y);
      const L = q => (glow ? P(q) : P(litM(q, softT(b, 0.5))));
      stamp1(CH[k], x, y, { b: L(c0), l: L(c1 || c0) });
    }

    // ---- canonical legendary roll (1/400 total = 1/1200 each; never alters Standard) ----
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
    const leg = legOf(c, 'Rubber Stamps', ['Gold Leaf Seal', 'Starfall Imprint', 'Nano-Hex Press']);

    // ---- traits ----
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);

    // ---- transformative 125x125 pixel-art legendary renderer (precomputed LUTs & static overlays) ----
    const legState = !leg ? null : (() => {
      const lR = leg.R;
      const luma = new Uint8Array(G * G), satB = new Uint8Array(G * G);
      const pulses = [];
      const toCss = q => 'rgb(' + cl(q[0]) + ',' + cl(q[1]) + ',' + cl(q[2]) + ')';
      const mkRamp = specs => new Uint32Array(specs.map(([L, C, H]) => P(okl(L, C, H))));
      const mkLut = (ramp, lo, hi) => {
        const n = ramp.length, lut = new Uint32Array(16 * 256);
        for (let b = 0; b < 16; b++) {
          const bv = (BAYM[b] + 0.5) / 16;
          for (let y = 0; y < 256; y++) {
            const u = clamp((y - lo) / (hi - lo), 0, 1) * (n - 1);
            const k = Math.floor(u), f = u - k;
            lut[b * 256 + y] = ramp[Math.min(n - 1, k + (f > bv ? 1 : 0))];
          }
        }
        return lut;
      };
      const putL = (x, y, col) => { if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = col; };
      const scanLuma = needSat => {
        for (let i = 0; i < G * G; i++) {
          const q = buf[i], r = q & 255, g = (q >> 8) & 255, b = (q >> 16) & 255;
          luma[i] = (r * 77 + g * 150 + b * 29) >> 8;
          if (needSat) {
            const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
            const mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
            satB[i] = mx - mn;
          }
        }
      };

      if (leg.id === 0) {
        // ---- Legendary 1: Gold Leaf Seal (lacquerware & beaten 24k gold leaf) ----
        const lacName = lR.pick(['Obsidian Urushi', 'Cinnabar Lacquer', 'Imperial Jade']);
        const gildName = lR.pick(['24k Sun Gold', 'Rose Vermeil', 'Moon Electrum']);
        const finName = lR.pick(['Corner Filigree', 'Wax Medallion', 'Gilded Cloud Scroll']);
        c.trait('Lacquer', lacName);
        c.trait('Gilding', gildName);
        c.trait('Seal Finish', finName);

        const darkSheet = lacName === 'Cinnabar Lacquer';
        const lacSpec = lacName === 'Obsidian Urushi'
          ? [[0.13, 0.032, 288], [0.20, 0.044, 276], [0.29, 0.054, 266], [0.39, 0.052, 258], [0.50, 0.044, 305], [0.64, 0.042, 56]]
          : lacName === 'Cinnabar Lacquer'
          ? [[0.15, 0.052, 12], [0.24, 0.098, 18], [0.34, 0.138, 24], [0.45, 0.145, 30], [0.56, 0.12, 42], [0.68, 0.075, 64]]
          : [[0.14, 0.042, 184], [0.22, 0.068, 175], [0.32, 0.088, 166], [0.43, 0.088, 156], [0.55, 0.072, 142], [0.68, 0.050, 110]];
        const goldSpec = gildName === '24k Sun Gold'
          ? [[0.40, 0.085, 54], [0.54, 0.12, 66], [0.68, 0.145, 76], [0.80, 0.145, 84], [0.90, 0.105, 89], [0.97, 0.05, 92]]
          : gildName === 'Rose Vermeil'
          ? [[0.38, 0.088, 18], [0.52, 0.122, 26], [0.66, 0.132, 34], [0.78, 0.115, 44], [0.88, 0.08, 54], [0.96, 0.038, 66]]
          : [[0.38, 0.032, 258], [0.52, 0.042, 252], [0.66, 0.048, 244], [0.79, 0.042, 96], [0.90, 0.03, 92], [0.97, 0.016, 88]];
        const velSpec = lacName === 'Obsidian Urushi'
          ? [[0.20, 0.075, 22], [0.36, 0.115, 28], [0.62, 0.085, 62], [0.88, 0.045, 80], [0.94, 0.030, 85]]
          : lacName === 'Cinnabar Lacquer'
          ? [[0.15, 0.038, 14], [0.21, 0.048, 18], [0.28, 0.055, 24], [0.78, 0.135, 76], [0.94, 0.068, 88]]
          : [[0.22, 0.095, 22], [0.38, 0.135, 26], [0.64, 0.065, 118], [0.89, 0.034, 108], [0.95, 0.022, 98]];
        const lacR = mkRamp(lacSpec), goldR = mkRamp(goldSpec), velR = mkRamp(velSpec);
        const waxRed = P(okl(0.46, 0.17, 24)), waxHi = P(okl(0.64, 0.14, 32)), waxDk = P(okl(0.26, 0.10, 18));
        const lacLut = mkLut(lacR, 20, 232), goldLut = mkLut(goldR, 48, 236), velInkLut = mkLut(new Uint32Array([velR[0], velR[1], velR[2]]), 36, 168);
        const bgCss = toCss(okl(lacSpec[0][0], lacSpec[0][1], lacSpec[0][2]));

        const leafTex = new Uint8Array(G * G);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const v = N(x >> 1, y >> 1, 701);
          leafTex[y * G + x] = v < 0.06 ? 1 : v > 0.94 ? 2 : 0;
        }
        const motes = [];
        for (let i = 0; i < 14; i++) motes.push({ x: lR.int(6, G - 7), y: lR.int(5, G - 6), sp: lR.range(0.6, 1.5), ph: lR.range(0, 6.28), dx: lR.range(-2.5, 2.5), dy: lR.range(3, 8) });

        const drawFrame = t => {
          const g0 = goldR[1], g1 = goldR[3], g2 = goldR[5];
          const phase = Math.floor(t * 14);
          for (let i = 0; i < G; i++) {
            putL(i, 0, lacR[0]); putL(i, G - 1, lacR[0]); putL(0, i, lacR[0]); putL(G - 1, i, lacR[0]);
            if (i >= 1 && i <= G - 2) {
              const gl = ((i + phase) % 31) < 2 ? g2 : g1;
              putL(i, 1, gl); putL(i, G - 2, gl); putL(1, i, gl); putL(G - 2, i, gl);
            }
          }
          if (finName === 'Corner Filigree') {
            for (const [cx, sx] of [[2, 1], [G - 3, -1]]) for (const [cy, sy] of [[2, 1], [G - 3, -1]]) {
              for (let k = 0; k < 7; k++) { putL(cx + sx * k, cy + sy * 1, g0); putL(cx + sx * 1, cy + sy * k, g0); }
              for (let k = 0; k < 4; k++) { putL(cx + sx * k, cy, g1); putL(cx, cy + sy * k, g1); }
              putL(cx + sx * 2, cy + sy * 2, g2); putL(cx + sx * 3, cy + sy * 1, g2); putL(cx + sx * 1, cy + sy * 3, g2);
            }
          } else if (finName === 'Wax Medallion') {
            for (let i = 5; i < G - 5; i += 4) { putL(i, 2, waxRed); putL(i + 1, 2, g0); putL(i, G - 3, waxRed); putL(i + 1, G - 3, g0); }
            for (const [mx, my] of [[4, 4], [G - 5, 4], [4, G - 5], [G - 5, G - 5]]) {
              for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
                const d = dx * dx + dy * dy;
                if (d <= 5) putL(mx + dx, my + dy, d === 0 ? g2 : d <= 2 ? (dx + dy < 0 ? waxHi : waxRed) : waxDk);
              }
            }
          } else {
            // Gilded Cloud Scroll along top & bottom edges
            for (let x = 5; x < G - 10; x += 10) {
              for (const [u, v] of [[0, 1], [1, 0], [2, 0], [3, 1], [4, 1], [5, 0], [6, 1]]) {
                putL(x + u, 2 + v, v === 0 ? g2 : g0);
                putL(x + u, G - 3 - v, v === 0 ? g1 : g0);
              }
            }
          }
        };

        return {
          bgCss,
          pulse(x, y) { pulses.push({ x: Math.round(x), y: Math.round(y), life: 1 }); if (pulses.length > 6) pulses.shift(); },
          tick(dt) { for (let i = pulses.length - 1; i >= 0; i--) { pulses[i].life -= dt * 1.8; if (pulses[i].life <= 0) pulses.splice(i, 1); } },
          apply(t) {
            scanLuma(true);
            const sheen = (t * 26) % (G * 2);
            const headBot = PR[2] + TOP, lblTop = PR[3] - LBH - 2, lsNeg = LS < 0;
            for (let y = 0; y < G; y++) {
              const yRow = y * G, br = (y & 3) * 4;
              for (let x = 0; x < G; x++) {
                const i = yRow + x, Y = luma[i], bIdx = (br + (x & 3)) << 8;
                const yL = x > 0 ? luma[i - 1] : Y, yR = x < G - 1 ? luma[i + 1] : Y;
                const yU = y > 0 ? luma[i - G] : Y, yD = y < G - 1 ? luma[i + G] : Y;
                if (sMask[i]) {
                  if (darkSheet) {
                    if (Y >= 174) {
                      const lt = leafTex[i];
                      buf[i] = lt === 1 ? velR[0] : lt === 2 ? velR[2] : velR[1];
                    } else {
                      const sh = Math.abs((x + y) - sheen) < 3;
                      const invY = 255 - Y;
                      buf[i] = sh && Y < 120 ? goldR[5] : goldLut[bIdx + (invY < 110 ? 110 : invY > 248 ? 248 : invY)];
                    }
                  } else {
                    if (Y >= 174) {
                      const lt = leafTex[i];
                      buf[i] = lt === 1 ? velR[3] : lt === 2 ? velR[4] : velR[4];
                    } else {
                      const onStampRim = y > headBot && y < lblTop && (yL >= 174 || yR >= 174 || yU >= 174 || yD >= 174);
                      if (onStampRim) buf[i] = Math.abs((x + y) - sheen) < 5 ? goldR[5] : goldR[3];
                      else buf[i] = velInkLut[bIdx + (Y < 152 ? (Y * 0.78) | 0 : Y)];
                    }
                  }
                } else {
                  const bevel = (Y - yD) + (lsNeg ? (Y - yR) : (Y - yL));
                  const darkEdge = (yL - Y > 28) || (yR - Y > 28) || (yU - Y > 28) || (yD - Y > 28);
                  if (darkEdge) {
                    const gl = Math.abs((x + y) - sheen) < 4;
                    buf[i] = gl ? goldR[5] : goldR[2];
                  } else if (bevel > 24 && Y > 115) {
                    buf[i] = goldR[4];
                  } else if (satB[i] > 74 && Y > 148) {
                    const gY = Y + (bevel > 12 ? 24 : 0);
                    buf[i] = goldLut[bIdx + (gY > 255 ? 255 : gY)];
                  } else if (Y > 224) {
                    buf[i] = goldR[5];
                  } else {
                    let c0 = lacLut[bIdx + Y];
                    if (leafTex[i] === 2 && Y > 70 && Y < 155 && y >= H0) c0 = goldR[1];
                    buf[i] = c0;
                  }
                }
              }
            }
            drawFrame(t);
            for (const m of motes) {
              const u = (t * m.sp * 0.25 + m.ph) % 1;
              const mx = Math.round(m.x + Math.sin(u * 6.28 + m.ph) * m.dx);
              const my = Math.round(m.y - u * m.dy);
              const tw = Math.sin(t * 4.5 + m.ph);
              if (tw > -0.15) {
                putL(mx, my, tw > 0.55 ? goldR[5] : goldR[3]);
                if (tw > 0.80) { putL(mx - 1, my, goldR[2]); putL(mx + 1, my, goldR[2]); putL(mx, my - 1, goldR[2]); putL(mx, my + 1, goldR[2]); }
              }
            }
            for (const p of pulses) {
              const r = Math.round((1 - p.life) * 9) + 2;
              for (let k = 0; k < 8; k++) {
                const ang = k * Math.PI / 4 + p.life * 0.6;
                putL(Math.round(p.x + Math.cos(ang) * r), Math.round(p.y + Math.sin(ang) * r), p.life > 0.5 ? goldR[5] : goldR[3]);
              }
            }
          },
        };
      }

      if (leg.id === 1) {
        // ---- Legendary 2: Starfall Imprint (Astral/Space — Meteor Storm Cosmos) ----
        const cosName = lR.pick(['Velvet Indigo', 'Crimson Nebula', 'Abyssal Teal']);
        const metName = lR.pick(['Solar Bolide', 'Supernova Flame', 'Starfire Comet']);
        const fldName = lR.pick(['Radiant Drift', 'Orbital Ring', 'Deep Cluster']);
        c.trait('Cosmos', cosName);
        c.trait('Meteors', metName);
        c.trait('Starfield', fldName);

        const cosSpec = cosName === 'Velvet Indigo'
          ? [[0.135, 0.048, 276], [0.21, 0.074, 280], [0.31, 0.098, 284], [0.43, 0.105, 274], [0.57, 0.090, 260], [0.73, 0.064, 246]]
          : cosName === 'Crimson Nebula'
          ? [[0.14, 0.048, 326], [0.22, 0.078, 335], [0.32, 0.108, 344], [0.44, 0.118, 352], [0.58, 0.096, 4], [0.73, 0.062, 18]]
          : [[0.135, 0.044, 250], [0.21, 0.068, 238], [0.31, 0.088, 226], [0.43, 0.096, 214], [0.57, 0.082, 202], [0.73, 0.056, 192]];
        const metSpec = metName === 'Solar Bolide'
          ? [[0.42, 0.135, 28], [0.56, 0.180, 38], [0.70, 0.188, 52], [0.82, 0.160, 68], [0.92, 0.105, 82], [0.98, 0.038, 90]]
          : metName === 'Supernova Flame'
          ? [[0.42, 0.145, 354], [0.56, 0.190, 10], [0.70, 0.185, 28], [0.82, 0.148, 48], [0.92, 0.092, 68], [0.98, 0.032, 82]]
          : [[0.42, 0.145, 316], [0.56, 0.182, 334], [0.70, 0.175, 18], [0.82, 0.148, 58], [0.92, 0.095, 78], [0.98, 0.034, 88]];
        const cosR = mkRamp(cosSpec), metR = mkRamp(metSpec);
        const cosLut = mkLut(cosR, 18, 236);
        const metLut = mkLut(metR, 44, 240);
        const printLut = mkLut(new Uint32Array([metR[2], metR[3], metR[4], metR[5]]), 82, 196);
        const bgCss = toCss(okl(cosSpec[0][0], cosSpec[0][1], cosSpec[0][2]));

        // Precompute static open-cosmos mask & swirling velvet nebula ribbon
        const bareStatic = new Uint8Array(G * G);
        const nebField = new Uint8Array(G * G);
        const nebAng = lR.range(0.35, 0.85) * (lR.bool() ? 1 : -1);
        const nebOff = lR.range(0, 6.28), nebOff2 = lR.range(0, 6.28);
        const ca = Math.cos(nebAng), sa = Math.sin(nebAng);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x;
          const inLid = LIDR && x >= LIDR[0] && x <= LIDR[2] && y >= LIDR[1] && y <= LIDR[3];
          bareStatic[i] = (y >= H0 ? deskOnly(x, y) : (!inLid && y < H0 - 2)) ? 1 : 0;
          const rx = (x - 62) * ca - (y - 62) * sa;
          const ry = (x - 62) * sa + (y - 62) * ca;
          const band = Math.exp(-(ry * ry) / 1600);
          const w1 = Math.sin(rx * 0.075 + ry * 0.04 + nebOff) * 0.5 + 0.5;
          const w2 = Math.cos(rx * 0.13 - ry * 0.09 + nebOff2) * 0.5 + 0.5;
          const v = band * (0.48 + 0.52 * (w1 * 0.6 + w2 * 0.4)) + (w1 * w2) * 0.24;
          nebField[i] = v > 0.74 ? 3 : v > 0.50 ? 2 : v > 0.30 ? 1 : 0;
        }

        // Shimmering stardust field (pinpricks + bright glints + 4-point cross-stars)
        const starCount = fldName === 'Deep Cluster' ? 56 : 44;
        const stars = [];
        for (let i = 0; i < starCount; i++) {
          stars.push({
            x: lR.int(4, G - 5), y: lR.int(4, G - 5),
            sz: i < (fldName === 'Deep Cluster' ? 12 : 9) ? 2 : i < 26 ? 1 : 0,
            ph: lR.range(0, 6.28), sp: lR.range(1.6, 3.6), warm: lR.bool(0.58),
          });
        }

        // Fiery streaking meteors distributed evenly across the frame so several are always mid-streak
        const mDirX = (LS < 0 ? 1 : -1) * (fldName === 'Orbital Ring' ? 0.90 : fldName === 'Deep Cluster' ? 0.76 : 0.82);
        const mDirY = fldName === 'Orbital Ring' ? 0.44 : fldName === 'Deep Cluster' ? 0.65 : 0.57;
        const meteors = [];
        const nMeteors = fldName === 'Deep Cluster' ? 10 : 8;
        for (let i = 0; i < nMeteors; i++) {
          const cross = fldName === 'Deep Cluster' && (i % 3 === 2);
          const dx = cross ? -mDirX : mDirX, dy = mDirY;
          const lane = (i + 0.5) / nMeteors;
          meteors.push({
            x0: 14 + lane * (G - 28) + lR.range(-10, 10),
            y0: 10 + ((i * 37) % (G - 26)) + lR.range(-6, 6),
            dx, dy, len: lR.int(16, 26), sp: lR.range(24, 40),
            ph: (i * 23 + lR.range(0, 18)) % 110, big: i < 5,
          });
        }

        const drawCosmosFrame = t => {
          const c0 = cosR[0], c2 = cosR[2], c4 = cosR[4], m3 = metR[3], m5 = metR[5];
          const phase = Math.floor(t * 16);
          for (let i = 0; i < G; i++) {
            putL(i, 0, c0); putL(i, G - 1, c0); putL(0, i, c0); putL(G - 1, i, c0);
            if (i >= 1 && i <= G - 2) {
              const gl = ((i + phase) % 29) < 2;
              const col = gl ? m5 : ((i % 9 === 0) ? m3 : c2);
              putL(i, 1, col); putL(i, G - 2, col); putL(1, i, col); putL(G - 2, i, col);
            }
          }
          if (fldName === 'Radiant Drift') {
            for (const [cx, sx] of [[4, 1], [G - 5, -1]]) for (const [cy, sy] of [[4, 1], [G - 5, -1]]) {
              putL(cx, cy, m5);
              putL(cx + sx, cy, m3); putL(cx - sx, cy, m3); putL(cx, cy + sy, m3); putL(cx, cy - sy, m3);
              putL(cx + sx * 2, cy, c4); putL(cx, cy + sy * 2, c4);
              putL(cx + sx * 3, cy + sy, c4); putL(cx + sx, cy + sy * 3, c4);
            }
          } else if (fldName === 'Orbital Ring') {
            for (const [cx, sx] of [[2, 1], [G - 3, -1]]) for (const [cy, sy] of [[2, 1], [G - 3, -1]]) {
              for (const [u, v, col] of [[6, 0, c4], [5, 1, m3], [4, 2, m5], [3, 3, m5], [2, 4, m3], [1, 5, c4], [0, 6, c4], [3, 1, c2], [1, 3, c2]]) {
                putL(cx + sx * u, cy + sy * v, col);
              }
            }
          } else {
            for (const [cx, sx] of [[3, 1], [G - 4, -1]]) for (const [cy, sy] of [[3, 1], [G - 4, -1]]) {
              putL(cx, cy, m5); putL(cx + sx * 3, cy + sy, m3); putL(cx + sx, cy + sy * 3, m3);
              putL(cx + sx * 2, cy + sy * 2, c4);
            }
            const mid = G >> 1;
            for (const [mx, my] of [[mid, 2], [mid, G - 3], [2, mid], [G - 3, mid]]) {
              putL(mx, my, m5); putL(mx - 1, my, m3); putL(mx + 1, my, m3); putL(mx, my - 1, m3); putL(mx, my + 1, m3);
            }
          }
        };

        const voidMask = new Uint8Array(G * G);
        const bgLuma = new Uint8Array(G * G), bgSat = new Uint8Array(G * G);
        const staticOpenCol = new Uint32Array(G * G);
        const l2StaticOut = new Uint32Array(G * G), l2StaticVoid = new Uint8Array(G * G), l2StaticSheen = new Uint8Array(G * G);
        const dirty = new Uint8Array(G * G);
        let l2Init = false, headBot0 = 0, lblTop0 = 0, lsNeg0 = false;
        const initL2 = () => {
          if (l2Init) return;
          l2Init = true;
          headBot0 = PR[2] + TOP; lblTop0 = PR[3] - LBH - 2; lsNeg0 = LS < 0;
          for (let i = 0; i < G * G; i++) {
            const q = bg[i], r = q & 255, g = (q >> 8) & 255, b = (q >> 16) & 255;
            bgLuma[i] = (r * 77 + g * 150 + b * 29) >> 8;
            const mx = r > g ? (r > b ? r : b) : (g > b ? g : b), mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
            bgSat[i] = mx - mn;
          }
          for (let y = 0; y < G; y++) {
            const yRow = y * G, br = (y & 3) * 4;
            for (let x = 0; x < G; x++) {
              const i = yRow + x;
              if (bareStatic[i]) {
                const nb = nebField[i], d = BAYM[br + (x & 3)];
                staticOpenCol[i] = nb === 3 ? (d < 6 ? cosR[3] : d < 12 ? cosR[2] : cosR[1])
                  : nb === 2 ? (d < 8 ? cosR[2] : cosR[1])
                  : nb === 1 ? (d < 7 ? cosR[1] : cosR[0]) : cosR[0];
              }
              const Y = bgLuma[i], bIdx = (br + (x & 3)) << 8;
              const yL = x > 0 ? bgLuma[i - 1] : Y, yR = x < G - 1 ? bgLuma[i + 1] : Y;
              const yU = y > 0 ? bgLuma[i - G] : Y, yD = y < G - 1 ? bgLuma[i + G] : Y;
              if (sMask[i]) {
                const sEdge = (x === 0 || !sMask[i - 1]) || (x === G - 1 || !sMask[i + 1]) || (y === 0 || !sMask[i - G]) || (y === G - 1 || !sMask[i + G]);
                if (sEdge) { l2StaticOut[i] = metR[3]; l2StaticSheen[i] = 1; }
                else if (Y >= 174) {
                  const nb = nebField[i], d = BAYM[br + (x & 3)];
                  l2StaticOut[i] = (nb >= 3 && d < 5) ? cosR[2] : (nb >= 2 && d < 6) ? cosR[1] : cosR[0];
                } else {
                  const invY = 255 - Y;
                  const onRim = y > headBot0 && y < lblTop0 && (yL >= 174 || yR >= 174 || yU >= 174 || yD >= 174);
                  if (onRim) { l2StaticOut[i] = metR[4]; l2StaticSheen[i] = 1; }
                  else l2StaticOut[i] = printLut[bIdx + (invY < 82 ? 82 : invY > 196 ? 196 : invY)];
                }
              } else if (bareStatic[i] && y >= H0) {
                l2StaticVoid[i] = 1; l2StaticOut[i] = staticOpenCol[i];
              } else {
                const bevel = (Y - yD) + (lsNeg0 ? (Y - yR) : (Y - yL));
                const darkEdge = (yL - Y > 25) || (yR - Y > 25) || (yU - Y > 25) || (yD - Y > 25);
                if (bareStatic[i] && !darkEdge && Math.abs(bevel) < 14 && Y < 215) {
                  l2StaticVoid[i] = 1; l2StaticOut[i] = staticOpenCol[i];
                } else if (darkEdge) {
                  if (bevel > 4) { l2StaticOut[i] = metR[3]; l2StaticSheen[i] = 2; }
                  else l2StaticOut[i] = cosR[0];
                } else if (bevel > 22 && Y > 105) {
                  l2StaticOut[i] = metR[4];
                } else if (bgSat[i] > 94 && Y > 142) {
                  const gY = Y + (bevel > 10 ? 22 : 0);
                  l2StaticOut[i] = metLut[bIdx + (gY > 255 ? 255 : gY)];
                } else if (Y > 224) {
                  l2StaticOut[i] = metR[5];
                } else {
                  l2StaticOut[i] = cosLut[bIdx + Y];
                }
              }
            }
          }
        };
        return {
          bgCss,
          pulse(x, y) { pulses.push({ x: Math.round(x), y: Math.round(y), life: 1 }); if (pulses.length > 6) pulses.shift(); },
          tick(dt) { for (let i = pulses.length - 1; i >= 0; i--) { pulses[i].life -= dt * 1.7; if (pulses[i].life <= 0) pulses.splice(i, 1); } },
          apply(t) {
            initL2();
            luma.set(bgLuma); satB.set(bgSat); dirty.fill(0);
            for (let i = 0; i < G * G; i++) {
              const q = buf[i];
              if (q === bg[i]) continue;
              const r = q & 255, g = (q >> 8) & 255, b = (q >> 16) & 255;
              luma[i] = (r * 77 + g * 150 + b * 29) >> 8;
              const mx = r > g ? (r > b ? r : b) : (g > b ? g : b), mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
              satB[i] = mx - mn;
              dirty[i] = 1;
              if (i > 0) dirty[i - 1] = 1;
              if (i + 1 < G * G) dirty[i + 1] = 1;
              if (i >= G) dirty[i - G] = 1;
              if (i + G < G * G) dirty[i + G] = 1;
            }
            const sheen = (t * 28) % (G * 2);
            const headBot = headBot0, lblTop = lblTop0, lsNeg = lsNeg0;
            voidMask.set(l2StaticVoid);
            for (let y = 0; y < G; y++) {
              const yRow = y * G, br = (y & 3) * 4;
              for (let x = 0; x < G; x++) {
                const i = yRow + x;
                if (!dirty[i]) {
                  const sh = l2StaticSheen[i];
                  if (sh === 0) buf[i] = l2StaticOut[i];
                  else if (sh === 1) buf[i] = Math.abs((x + y) - sheen) < 7 ? metR[5] : l2StaticOut[i];
                  else buf[i] = Math.abs((x + y) - sheen) < 6 ? metR[5] : metR[3];
                  continue;
                }
                voidMask[i] = 0;
                const Y = luma[i], bIdx = (br + (x & 3)) << 8;
                const yL = x > 0 ? luma[i - 1] : Y, yR = x < G - 1 ? luma[i + 1] : Y;
                const yU = y > 0 ? luma[i - G] : Y, yD = y < G - 1 ? luma[i + G] : Y;
                if (sMask[i]) {
                  const sEdge = (x === 0 || !sMask[i - 1]) || (x === G - 1 || !sMask[i + 1]) || (y === 0 || !sMask[i - G]) || (y === G - 1 || !sMask[i + G]);
                  if (sEdge) {
                    buf[i] = Math.abs((x + y) - sheen) < 7 ? metR[5] : metR[3];
                  } else if (Y >= 174) {
                    const nb = nebField[i], d = BAYM[br + (x & 3)];
                    buf[i] = (nb >= 3 && d < 5) ? cosR[2] : (nb >= 2 && d < 6) ? cosR[1] : cosR[0];
                  } else {
                    const invY = 255 - Y;
                    const onRim = y > headBot && y < lblTop && (yL >= 174 || yR >= 174 || yU >= 174 || yD >= 174);
                    if (onRim) buf[i] = Math.abs((x + y) - sheen) < 7 ? metR[5] : metR[4];
                    else buf[i] = printLut[bIdx + (invY < 82 ? 82 : invY > 196 ? 196 : invY)];
                  }
                } else {
                  const bevel = (Y - yD) + (lsNeg ? (Y - yR) : (Y - yL));
                  const darkEdge = (yL - Y > 25) || (yR - Y > 25) || (yU - Y > 25) || (yD - Y > 25);
                  const isOpen = bareStatic[i] && buf[i] === bg[i] && (!darkEdge && Math.abs(bevel) < 14 && Y < 215);
                  if (isOpen) {
                    voidMask[i] = 1;
                    buf[i] = staticOpenCol[i];
                  } else if (darkEdge) {
                    if (bevel > 4) buf[i] = Math.abs((x + y) - sheen) < 6 ? metR[5] : metR[3];
                    else buf[i] = cosR[0];
                  } else if (bevel > 22 && Y > 105) {
                    buf[i] = metR[4];
                  } else if (satB[i] > 94 && Y > 142) {
                    const gY = Y + (bevel > 10 ? 22 : 0);
                    buf[i] = metLut[bIdx + (gY > 255 ? 255 : gY)];
                  } else if (Y > 224) {
                    buf[i] = metR[5];
                  } else {
                    buf[i] = cosLut[bIdx + Y];
                  }
                }
              }
            }
            // Shimmering stardust in open velvet cosmos & dark star-chart background
            const canStar = (x, y) => {
              if (x < 2 || y < 2 || x >= G - 2 || y >= G - 2) return false;
              const idx = y * G + x;
              return voidMask[idx] === 1 || (sMask[idx] === 1 && luma[idx] >= 174 && y < lblTop);
            };
            for (const st of stars) {
              if (!canStar(st.x, st.y)) continue;
              const tw = Math.sin(t * st.sp + st.ph);
              if (st.sz === 0) {
                if (tw > -0.35) putL(st.x, st.y, tw > 0.60 ? (st.warm ? metR[4] : cosR[5]) : cosR[4]);
              } else if (st.sz === 1) {
                putL(st.x, st.y, tw > 0.30 ? metR[5] : (st.warm ? metR[3] : cosR[5]));
              } else {
                const big = tw > 0.15;
                putL(st.x, st.y, metR[5]);
                const arm = st.warm ? metR[3] : cosR[5];
                for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (canStar(st.x + u, st.y + v)) putL(st.x + u, st.y + v, arm);
                if (big) for (const [u, v] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) if (canStar(st.x + u, st.y + v)) putL(st.x + u, st.y + v, st.warm ? metR[2] : cosR[4]);
              }
            }
            // Fiery streaking meteors (blazing heads, thick tapering fiery tails, trailing ember sparks)
            const canMeteor = (x, y) => {
              if (x < 2 || y < 2 || x >= G - 2 || y >= G - 2) return false;
              const idx = y * G + x;
              if (sMask[idx]) return luma[idx] >= 174 && y > headBot && y < lblTop;
              return voidMask[idx] === 1 || y < H0;
            };
            for (let mi = 0; mi < meteors.length; mi++) {
              const m = meteors[mi];
              const prog = (m.ph + t * m.sp) % 110;
              const hx = m.x0 + m.dx * (prog - 44);
              const hy = m.y0 + m.dy * (prog - 44);
              for (let k = m.len; k >= 0; k--) {
                const px = Math.round(hx - m.dx * k), py = Math.round(hy - m.dy * k);
                const f = k / m.len;
                const col = k <= 2 ? metR[5] : f < 0.25 ? metR[4] : f < 0.52 ? metR[3] : f < 0.78 ? metR[2] : metR[1];
                if (canMeteor(px, py)) putL(px, py, col);
                if (m.big && k <= 7) {
                  const ox = px, oy = py + 1;
                  if (canMeteor(ox, oy)) putL(ox, oy, k <= 2 ? metR[4] : k <= 5 ? metR[3] : metR[2]);
                }
                if (k > 3 && ((k + mi * 3) % 4 === 0)) {
                  const sx = px + ((k & 1) ? 1 : -1), sy = py - 1;
                  if (canMeteor(sx, sy)) putL(sx, sy, f < 0.48 ? metR[4] : metR[2]);
                }
              }
              const ix = Math.round(hx), iy = Math.round(hy);
              if (canMeteor(ix, iy)) {
                putL(ix, iy, metR[5]);
                for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (canMeteor(ix + u, iy + v)) putL(ix + u, iy + v, m.big ? metR[5] : metR[4]);
                if (m.big) for (const [u, v] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) if (canMeteor(ix + u, iy + v)) putL(ix + u, iy + v, metR[3]);
              }
            }
            drawCosmosFrame(t);
            for (const p of pulses) {
              const r = Math.round((1 - p.life) * 10) + 2;
              for (let k = 0; k < 8; k++) {
                const ang = k * Math.PI / 4 + (1 - p.life) * 0.5;
                const px = Math.round(p.x + Math.cos(ang) * r), py = Math.round(p.y + Math.sin(ang) * r);
                putL(px, py, p.life > 0.45 ? metR[5] : metR[3]);
              }
              if (p.life > 0.65) {
                putL(p.x, p.y, metR[5]);
                for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) putL(p.x + u, p.y + v, metR[4]);
              }
            }
          },
        };
      }

      // ---- Legendary 3: Nano-Hex Press (Futuristic — Nano-Hex Lattice) ----
      const coreName = lR.pick(['Plasma Cyan', 'Solar Amber', 'Hyper Magenta']);
      const latName = lR.pick(['Micro Mesh', 'Macro Cells', 'Split Array']);
      const asmName = lR.pick(['Wave Sweep', 'Cell Sync', 'Core Surge']);
      c.trait('Pulse Core', coreName);
      c.trait('Lattice', latName);
      c.trait('Assembly', asmName);

      const techSpec = coreName === 'Plasma Cyan'
        ? [[0.135, 0.028, 252], [0.21, 0.040, 246], [0.31, 0.050, 238], [0.43, 0.052, 230], [0.56, 0.044, 222], [0.70, 0.030, 214]]
        : coreName === 'Solar Amber'
        ? [[0.135, 0.024, 276], [0.21, 0.032, 266], [0.31, 0.036, 254], [0.43, 0.036, 244], [0.56, 0.030, 234], [0.70, 0.024, 90]]
        : [[0.135, 0.036, 286], [0.21, 0.052, 282], [0.31, 0.064, 276], [0.43, 0.062, 272], [0.56, 0.048, 286], [0.70, 0.034, 304]];
      const engSpec = coreName === 'Plasma Cyan'
        ? [[0.36, 0.095, 226], [0.52, 0.138, 214], [0.68, 0.148, 204], [0.81, 0.132, 196], [0.91, 0.082, 192], [0.975, 0.026, 190]]
        : coreName === 'Solar Amber'
        ? [[0.38, 0.105, 44], [0.53, 0.148, 56], [0.68, 0.168, 68], [0.81, 0.155, 78], [0.91, 0.105, 86], [0.975, 0.036, 92]]
        : [[0.38, 0.135, 316], [0.53, 0.185, 326], [0.67, 0.195, 334], [0.80, 0.155, 340], [0.90, 0.095, 346], [0.975, 0.030, 352]];
      const techR = mkRamp(techSpec), engR = mkRamp(engSpec);
      const techLut = mkLut(techR, 18, 238);
      const engLut = mkLut(engR, 42, 240);
      const holoPrintLut = mkLut(new Uint32Array([engR[2], engR[3], engR[4], engR[5]]), 82, 196);
      const accCol = coreName === 'Plasma Cyan' ? P(okl(0.82, 0.155, 74)) : coreName === 'Solar Amber' ? P(okl(0.80, 0.135, 202)) : P(okl(0.82, 0.135, 200));
      const accHi = coreName === 'Plasma Cyan' ? P(okl(0.95, 0.08, 86)) : P(okl(0.95, 0.055, 194));
      const bgCss = toCss(okl(techSpec[0][0], techSpec[0][1], techSpec[0][2]));

      // Precompute exact pointy-top nano-hex lattice (1px crisp seams, inner bevels, triple-junction nodes)
      const bareStatic = new Uint8Array(G * G);
      const hexId = new Uint16Array(G * G);
      const hexHash = new Uint8Array(G * G);
      const hexRad = new Uint8Array(G * G);
      const hexSub = new Uint8Array(G * G);
      const Rhex = latName === 'Micro Mesh' ? 5.2 : latName === 'Macro Cells' ? 8.6 : 6.8;
      const SQ3 = 1.73205080757, inRad = Rhex * SQ3 * 0.5;
      const hOffX = lR.range(-Rhex, Rhex), hOffY = lR.range(-Rhex, Rhex);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x;
        const inLid = LIDR && x >= LIDR[0] && x <= LIDR[2] && y >= LIDR[1] && y <= LIDR[3];
        bareStatic[i] = (y >= H0 ? deskOnly(x, y) : (!inLid && y < H0 - 2)) ? 1 : 0;
        const ox = x - 62.5 + hOffX, oy = y - 62.5 + hOffY;
        const qf = (SQ3 / 3 * ox - oy / 3) / Rhex;
        const rf = (2 / 3 * oy) / Rhex;
        const sf = -qf - rf;
        let rq = Math.round(qf), rr = Math.round(rf), rs = Math.round(sf);
        const dq = Math.abs(rq - qf), dr = Math.abs(rr - rf), ds = Math.abs(rs - sf);
        if (dq > dr && dq > ds) rq = -rr - rs;
        else if (dr > ds) rr = -rq - rs;
        hexId[i] = ((rq + 64) << 7) | (rr + 64);
        hexHash[i] = (Math.imul((rq * 73856093) ^ (rr * 19349663), 0x9e3779b1) >>> 24) & 255;
        const cx = 62.5 - hOffX + Rhex * SQ3 * (rq + rr * 0.5);
        const cy = 62.5 - hOffY + Rhex * 1.5 * rr;
        hexRad[i] = clamp(Math.round(Math.hypot(cx - padCx, cy - padCy)), 0, 255);
        if (latName === 'Split Array') {
          const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
          const hd = Math.max(dx, dx * 0.5 + dy * 0.8660254) / inRad;
          if (hd > 0.52 && hd < 0.66) hexSub[i] = 1;
        }
      }
      const hexSeam = new Uint8Array(G * G), hexBevel = new Uint8Array(G * G), hexNode = new Uint8Array(G * G);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x, id = hexId[i];
        const rDiff = x < G - 1 && hexId[i + 1] !== id;
        const dDiff = y < G - 1 && hexId[i + G] !== id;
        if (rDiff || dDiff) hexSeam[i] = 1;
        else if ((x > 0 && hexId[i - 1] !== id) || (y > 0 && hexId[i - G] !== id)) hexBevel[i] = 1;
        if (x < G - 1 && y < G - 1) {
          const a = id, b = hexId[i + 1], cc = hexId[i + G], d = hexId[i + G + 1];
          let uniq = 1;
          if (b !== a) uniq++;
          if (cc !== a && cc !== b) uniq++;
          if (d !== a && d !== b && d !== cc) uniq++;
          if (uniq >= 3) hexNode[i] = 1;
        }
      }

      // Floating self-assembling micro-hex nodes
      const nanoBits = [];
      for (let i = 0; i < 10; i++) {
        nanoBits.push({ x: lR.int(6, G - 7), y: lR.int(5, G - 6), ph: lR.range(0, 6.28), sp: lR.range(1.2, 2.6) });
      }

      const drawHexHud = t => {
        const t0 = techR[0], t2 = techR[2], e2 = engR[2], e4 = engR[4], e5 = engR[5];
        const phase = Math.floor(t * 20);
        for (let i = 0; i < G; i++) {
          putL(i, 0, t0); putL(i, G - 1, t0); putL(0, i, t0); putL(G - 1, i, t0);
          if (i >= 1 && i <= G - 2) {
            const p = (i + phase) % 24;
            const col = p < 2 ? e5 : p < 5 ? e4 : (i % 6 === 0 ? e2 : t2);
            putL(i, 1, col); putL(i, G - 2, col); putL(1, i, col); putL(G - 2, i, col);
          }
        }
        // Chamfered hex-tech corner brackets + telemetry pips
        for (const [cx, sx] of [[2, 1], [G - 3, -1]]) for (const [cy, sy] of [[2, 1], [G - 3, -1]]) {
          for (let k = 0; k < 7; k++) { putL(cx + sx * k, cy, k < 3 ? e5 : e4); putL(cx, cy + sy * k, k < 3 ? e5 : e4); }
          putL(cx + sx * 2, cy + sy * 2, accHi);
          putL(cx + sx * 3, cy + sy * 1, accCol);
          putL(cx + sx * 1, cy + sy * 3, accCol);
        }
        if (asmName === 'Cell Sync') {
          for (let x = 14; x < G - 14; x += 8) {
            const on = Math.sin(t * 3.0 + x * 0.25) > 0.25;
            putL(x, 2, on ? e5 : e2); putL(x + 1, 2, on ? e4 : t2);
            putL(x, G - 3, on ? e4 : t2); putL(x + 1, G - 3, on ? e5 : e2);
          }
        } else if (asmName === 'Core Surge') {
          const r = 10 + Math.floor((t * 14) % 18);
          for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            const hd = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * 0.8660254);
            if (Math.abs(hd - r) < 0.65) {
              const px = Math.round(padCx + dx), py = Math.round(padCy + dy);
              if (px > 2 && py > 2 && px < G - 3 && py < G - 3 && !sMask[py * G + px]) {
                putL(px, py, ((px + py) & 1) ? e4 : e2);
              }
            }
          }
        }
      };

      const voidMask = new Uint8Array(G * G);
      const sX1 = new Float32Array(G), cX1 = new Float32Array(G), sX2 = new Float32Array(G), cX2 = new Float32Array(G);
      for (let x = 0; x < G; x++) { sX1[x] = Math.sin(x * 0.085); cX1[x] = Math.cos(x * 0.085); sX2[x] = Math.sin(x * 0.06); cX2[x] = Math.cos(x * 0.06); }
      const sH = new Float32Array(256), cH = new Float32Array(256), sXY = new Float32Array(G * 2), cXY = new Float32Array(G * 2), radSin = new Float32Array(256);
      for (let h = 0; h < 256; h++) { sH[h] = Math.sin(h * 0.02454); cH[h] = Math.cos(h * 0.02454); }

      return {
        bgCss,
        pulse(x, y) { pulses.push({ x: Math.round(x), y: Math.round(y), life: 1 }); if (pulses.length > 6) pulses.shift(); },
        tick(dt) { for (let i = pulses.length - 1; i >= 0; i--) { pulses[i].life -= dt * 1.9; if (pulses[i].life <= 0) pulses.splice(i, 1); } },
        apply(t) {
          scanLuma(true);
          const sheen = (t * 30) % (G * 2);
          const headBot = PR[2] + TOP, lblTop = PR[3] - LBH - 2, lsNeg = LS < 0;
          const isSweep = asmName === 'Wave Sweep', isSync = asmName === 'Cell Sync';
          voidMask.fill(0);
          if (isSync) {
            const t25 = t * 2.5;
            for (let s = 0; s < G * 2; s++) { sXY[s] = Math.sin(t25 + s * 0.022); cXY[s] = Math.cos(t25 + s * 0.022); }
          } else if (!isSweep) {
            const t4 = t * 4.0;
            for (let r = 0; r < 256; r++) radSin[r] = Math.sin(r * 0.16 - t4);
          }
          const t32 = t * 3.2, t19 = t * 1.9;
          for (let y = 0; y < G; y++) {
            const yRow = y * G, br = (y & 3) * 4, yDesk = y >= H0;
            const sY1 = isSweep ? Math.sin(y * 0.065 - t32) : 0, cY1 = isSweep ? Math.cos(y * 0.065 - t32) : 0;
            const sY2 = isSweep ? Math.sin(-y * 0.06 + t19) : 0, cY2 = isSweep ? Math.cos(-y * 0.06 + t19) : 0;
            for (let x = 0; x < G; x++) {
              const i = yRow + x, hh = hexHash[i];
              const eng = isSweep
                ? (sX1[x] * cY1 + cX1[x] * sY1) * 0.72 + (sX2[x] * cY2 + cX2[x] * sY2) * 0.28
                : isSync
                ? sXY[x + y] * cH[hh] + cXY[x + y] * sH[hh]
                : radSin[hexRad[i]];
              const seam = hexSeam[i], node = hexNode[i], bev = hexBevel[i], sub = hexSub[i];
              if (!sMask[i] && yDesk && bareStatic[i] && buf[i] === bg[i]) {
                voidMask[i] = 1;
                if (node) buf[i] = eng > 0.65 ? accHi : eng > 0.25 ? engR[5] : eng > -0.15 ? engR[3] : engR[1];
                else if (seam) buf[i] = eng > 0.72 ? engR[5] : eng > 0.42 ? engR[4] : eng > 0.08 ? engR[2] : eng > -0.35 ? engR[1] : engR[0];
                else if (sub && eng > 0.35) buf[i] = eng > 0.72 ? engR[3] : engR[1];
                else if (bev && eng > 0.25) buf[i] = eng > 0.7 ? engR[2] : techR[2];
                else {
                  const cellLit = (isSync && eng > 0.55) || (!isSync && eng > 0.78 && (hh & 3) === 0);
                  buf[i] = cellLit ? techR[2] : ((hh & 3) === 0 ? techR[1] : techR[0]);
                }
                continue;
              }
              const Y = luma[i], bIdx = (br + (x & 3)) << 8;
              const yL = x > 0 ? luma[i - 1] : Y, yR = x < G - 1 ? luma[i + 1] : Y;
              const yU = y > 0 ? luma[i - G] : Y, yD = y < G - 1 ? luma[i + G] : Y;
              if (sMask[i]) {
                const sEdge = (x === 0 || !sMask[i - 1]) || (x === G - 1 || !sMask[i + 1]) || (y === 0 || !sMask[i - G]) || (y === G - 1 || !sMask[i + G]);
                if (sEdge) {
                  buf[i] = Math.abs((x + y) - sheen) < 7 ? engR[5] : engR[3];
                } else if (Y >= 174) {
                  if (node && eng > 0.35) buf[i] = engR[3];
                  else if (seam) buf[i] = eng > 0.50 ? engR[2] : eng > 0.05 ? engR[0] : techR[1];
                  else buf[i] = techR[0];
                } else {
                  const invY = 255 - Y;
                  const onRim = y > headBot && y < lblTop && (yL >= 174 || yR >= 174 || yU >= 174 || yD >= 174);
                  if (onRim) buf[i] = eng > 0.45 ? engR[5] : engR[4];
                  else buf[i] = holoPrintLut[bIdx + (invY < 82 ? 82 : invY > 196 ? 196 : invY)];
                }
              } else {
                const bevel = (Y - yD) + (lsNeg ? (Y - yR) : (Y - yL));
                const darkEdge = (yL - Y > 25) || (yR - Y > 25) || (yU - Y > 25) || (yD - Y > 25);
                const isOpen = bareStatic[i] && buf[i] === bg[i] && (!darkEdge && Math.abs(bevel) < 14 && Y < 215);
                if (isOpen) {
                  voidMask[i] = 1;
                  if (node) {
                    buf[i] = eng > 0.65 ? accHi : eng > 0.25 ? engR[5] : eng > -0.15 ? engR[3] : engR[1];
                  } else if (seam) {
                    buf[i] = eng > 0.72 ? engR[5] : eng > 0.42 ? engR[4] : eng > 0.08 ? engR[2] : eng > -0.35 ? engR[1] : engR[0];
                  } else if (sub && eng > 0.35) {
                    buf[i] = eng > 0.72 ? engR[3] : engR[1];
                  } else if (bev && eng > 0.25) {
                    buf[i] = eng > 0.7 ? engR[2] : techR[2];
                  } else {
                    const cellLit = (isSync && eng > 0.55) || (!isSync && eng > 0.78 && (hh & 3) === 0);
                    buf[i] = cellLit ? techR[2] : ((hh & 3) === 0 ? techR[1] : techR[0]);
                  }
                } else if (darkEdge) {
                  if (bevel > 4) buf[i] = eng > 0.45 ? engR[5] : engR[3];
                  else buf[i] = techR[0];
                } else if (bevel > 22 && Y > 108) {
                  buf[i] = engR[4];
                } else if (satB[i] > 88 && Y > 138) {
                  const gY = Y + (bevel > 10 ? 22 : 0);
                  buf[i] = engLut[bIdx + (gY > 255 ? 255 : gY)];
                } else if (Y > 224) {
                  buf[i] = engR[5];
                } else {
                  let c0 = techLut[bIdx + Y];
                  if (seam && Y > 46 && Y < 178) c0 = eng > 0.45 ? engR[3] : eng > 0.0 ? engR[1] : engR[0];
                  else if (node && eng > 0.55 && Y > 46 && Y < 178) c0 = engR[4];
                  buf[i] = c0;
                }
              }
            }
          }
          // Self-assembling micro-hex cells locking in over open space
          for (const nb of nanoBits) {
            const idx = nb.y * G + nb.x;
            if (!voidMask[idx]) continue;
            const cyc = Math.sin(t * nb.sp + nb.ph);
            if (cyc < 0.25) continue;
            const col = cyc > 0.82 ? engR[5] : cyc > 0.55 ? accHi : engR[3];
            for (const [u, v] of [[0, -1], [1, 0], [1, 1], [0, 2], [-1, 1], [-1, 0]]) {
              const px = nb.x + u, py = nb.y + v;
              if (px > 2 && py > 2 && px < G - 3 && py < G - 3 && voidMask[py * G + px]) putL(px, py, col);
            }
            if (cyc > 0.78) putL(nb.x, nb.y, engR[4]);
          }
          drawHexHud(t);
          // Expanding hexagonal energy shockwave on tap/stamp
          for (const p of pulses) {
            const r = (1 - p.life) * 11 + 2.5;
            const ri = Math.ceil(r) + 1;
            const col = p.life > 0.5 ? engR[5] : accCol;
            for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
              const hd = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * 0.8660254);
              if (Math.abs(hd - r) < 0.75) putL(p.x + dx, p.y + dy, col);
            }
          }
        },
      };
    })();

    // ---- play state ----
    const toArt = (u, v) => { const kk = Math.floor(S / G), dd = kk * G, o = Math.floor((S - dd) / 2); return [(u * S - o) / dd * G, (v * S - o) / dd * G]; };
    let held = null, tx = 0, ty = 0, hover = null, lastT = 0, lastInput = -1, lastPX = -1, lastPY = -1, pickDrag = null, wasDown = false;
    let sheetPrints = 0, pdx = 0, pvx = 0, tear = null, celebrated = false, bonus = null, drawer = 0, msg = '', msgT = 0, tidyAt = 0;
    const dimples = [], confetti = [], critters = [];
    let nowT = 0, nextMischief = 9;
    const OFS = 10;   // a stamp held over a spot stands this far below it, so its rubber is over the spot
    const inPaper = (x, y) => { if (tear) return false; const l = w2p(x, y), lx = Math.floor(l[0]), ly = Math.floor(l[1]); return lx >= 1 && lx <= PW - 2 && ly >= 1 && ly <= PH - 2 && pMask[ly * PW + lx] === 1; };
    const inPad = (x, y) => x >= PADR[0] - 3 && x <= PADR[1] + 3 && y >= PADR[2] - 9 && y <= PADR[3] + 4;
    const inSet = (x, y) => x >= SETR[0] && x <= SETR[2] && y >= SETR[1] && y <= SETR[3];
    const critterAt = (x, y) => cast.find(cr => cr.sx !== undefined && Math.abs(x - cr.sx) <= SPEC[cr.sp].hw - 1 && y >= cr.sy - SPEC[cr.sp].h && y <= cr.sy + 1 && (!cr.clip || y <= cr.clip + 1));
    const all = () => (bonus ? haul.concat([bonus]) : haul);
    function stampAt(x, sy) {   // the stamp drawn under a screen point: its body or its head, the front-most first
      let hit = null, bestD = 1e9;
      for (const st of all()) {
        if (st === held || st.state === 'fly' || st.hidden > 0) continue;
        if (st.nap && st.state === 'home') { const p = st.pk; if (x >= p[0] - 1 && x <= p[2] + 1 && sy >= p[1] - 2 && sy <= p[3] + 1) { const d = Math.abs(x - (p[0] + p[2]) / 2) * 0.5 - 2; if (d < bestD) { bestD = d; hit = st; } } continue; }
        const z = st.sz || SZ.m, base = st.y - st.z - st.hz, top = base - htOf(z) + 1, ww = z.hw + (HK === 'cap' ? 3 : 1);
        if (x >= st.x - ww && x <= st.x + ww && sy >= top - 1 && sy <= base + 2) { const d = Math.abs(x - st.x + 0.5) + Math.abs(sy - (base - 12)) * 0.4 - st.y * 0.05; if (d < bestD) { bestD = d; hit = st; } }
      }
      return hit;
    }
    function printAt(x, y) {
      const [lx, ly] = w2p(x, y);
      for (let i = prints.length - 1; i >= 0; i--) { const p = prints[i], pr = p.r || MS / 2 + 1; if (Math.abs(p.x - lx) < pr && Math.abs(p.y - ly) < pr) return p; }
      return null;
    }
    function fly(st, x1, y1, then, d = 0.34) { st.fly = { x0: st.x, y0: st.y, z0: st.z, x1, y1, u: 0, d, then }; st.state = 'fly'; st.press = null; st.next = []; }
    function sendHome(st, quiet) { if (held === st) held = null; fly(st, st.hx, st.hy, 'home'); if (!quiet) c.sound.hit('click', 0.06); }
    function pickUp(st, x, y) {
      if (held && held !== st) sendHome(held);
      if (st.nap && st.state === 'home') { st.y = st.hy - 6; }   // up out of its pocket
      held = st; st.state = 'held'; st.fly = null; st.press = null; st.next = [];
      tx = x === undefined ? st.x : x; ty = y === undefined ? st.y : y;
      st.vz = 0; st.sq = -0.6; st.sv = 0; rx(st, 'pick', 0.8);
      c.sound.hit('click', 0.12); c.sound.note(74 + (st.slot % 8), { dur: 0.06, vel: 0.12, wave: 'sine' });
    }
    function queue(kind, x, y) {
      const job = { kind, x, y, u: 0, hit: false };
      if (held.press) { held.next = held.next || []; if (held.next.length < 4) held.next.push(job); } else held.press = job;
    }
    function knock(x, y, power) {
      for (const st of all()) { if (st === held || st.state === 'fly') continue; const d = Math.hypot(st.x - x, st.y - y); st.vz = Math.max(st.vz, power * Math.max(0.35, 1 - d / 110) * (0.85 + 0.3 * N(st.slot, Math.round(x), 50)) * (st.nap ? 0.5 : 1)); rx(st, 'wow', 0.5); }
      for (const cr of cast) { cr.vz = Math.max(cr.vz, 50); rx(cr, 'wow', 0.6); }
      pvx += (x < (PR[0] + PR[1]) / 2 ? 1 : -1) * power * 0.2;
      c.sound.hit('kick', 0.14); c.sound.hit('click', 0.08);
    }
    function say(s, d = 2.5) { msg = s; msgT = d; }
    function startTear(quiet) {
      tear = { u: 0, dir: (PR[0] + PR[1]) / 2 < G / 2 ? -1 : 1, dx: 0, swapped: false };
      if (!quiet) c.sound.hit('noise', 0.22, { cutoff: 3200, dur: 0.32 });
    }
    const ramps = (mount, knob) => ({ MT: ramp5(mount.front, 0.7, 0.88, 0.72), HD: headOf(knob[1]) });
    function celebrate() {
      celebrated = true;
      all().forEach((st, i) => { st.delay = 0.05 + i * 0.07; rx(st, 'happy', 1.6); });
      for (const cr of cast) { rx(cr, 'happy', 1.6); cr.vz = 70; }
      const CONF = [IC, [255, 214, 110], [255, 160, 200], [140, 220, 200]];
      for (let i = 0; i < 24; i++) { const a2 = -Math.PI / 2 + (N(i, 1, 60) - 0.5) * 2.4, sp = 40 + N(i, 2, 60) * 55; confetti.push({ x: (PR[0] + PR[1]) / 2 + (N(i, 3, 60) - 0.5) * 30, y: (PR[2] + PR[3]) / 2, vx: Math.cos(a2) * sp, vy: Math.sin(a2) * sp, life: 2.4 + N(i, 4, 60), floor: PR[3] - 3 - N(i, 5, 60) * (PR[3] - PR[2] - 10), col: CONF[Math.floor(N(i, 6, 60) * 4)] }); }
      [72, 76, 79, 84].forEach((n, i) => c.sound.note(n, { dur: 0.3, vel: 0.18, wave: 'triangle', at: i * 0.09 }));
      say('Every stamp in the set tried!', 3.2);
      // the persistent find a drawer with one more stamp in it
      const ox = Math.round((SETR[0] + SETR[2]) / 2), oy = Math.min(G - 3, SETR[3] - 2);
      bonus = Object.assign({ k: 'rosette', slot: 9, here: true, tier: 5, own: [196, 136, 40], name: 'Well Done Rosette (hidden drawer)', short: 'Well Done Rosette', hx: ox, hy: oy, x: ox, y: oy, z: 0, vz: 0, sq: 0, sv: 0, hz: 0, state: 'home', inkL: 1, printed: true, delay: 0, hidden: 1.0, sz: SZ.m, react: 0, rk: '' },
        ramps({ front: [240, 218, 160] }, [[255, 250, 220], [250, 180, 200]]));
      bonus.m = motif('rosette', MS); bonus.mi = motif('rosette', SZ.m.lab - 2);
    }

    // the sheet on screen: rebuilt only when it moves or changes
    const sBuf = new Uint32Array(G * G), sMask = new Uint8Array(G * G), sBox = [0, 0, -1, -1]; let sKey = '';
    function sheetScreen() {
      const keyS = POFF + ':' + pVer; if (keyS === sKey) return; sKey = keyS;
      for (let sy = sBox[1]; sy <= sBox[3]; sy++) sMask.fill(0, sy * G + sBox[0], sy * G + sBox[2] + 1);
      sBox[0] = clamp(PR[0] + POFF, 0, G - 1); sBox[2] = clamp(PR[1] + POFF, 0, G - 1); sBox[1] = clamp(PR[2], 0, G - 1); sBox[3] = clamp(PR[3], 0, G - 1);
      if (PR[1] + POFF < 0 || PR[0] + POFF > G - 1) { sBox[2] = sBox[0] - 1; return; }
      for (let sy = sBox[1]; sy <= sBox[3]; sy++) for (let X = sBox[0]; X <= sBox[2]; X++) { const lx = X - PR[0] - POFF, ly = sy - PR[2]; if (pMask[ly * PW + lx]) { sMask[sy * G + X] = 1; sBuf[sy * G + X] = pLit[ly * PW + lx]; } }
    }
    // the desk lamp seen from nearly overhead: its shade hangs into the top of the picture, the bulb's rim glowing
    // (now a little pendant on its cord, the whole shade inside the picture)
    const OLX = clamp(lampX + LS * 4, 16, G - 17), ENl = ENM.map(q => P(litM(q, mix(TT[2], [1, 1, 1], 0.4))));
    function overLamp() {
      for (let y = 0; y <= 2; y++) { put(OLX - 1, y, ENl[0]); put(OLX, y, ENl[3]); }
      for (let j = 0; j <= 7; j++) { const w = 10 + j, y = 3 + j; for (let x = 0; x < w; x++) put(OLX - (w >> 1) + x, y, x === 0 || x === w - 1 || j === 0 || j === 7 ? ENl[0] : j === 1 ? ENl[4] : (LS < 0 ? x < w * 0.35 : x > w * 0.65) ? ENl[3] : ENl[2]); }
      for (let x = -8; x < 8; x++) put(OLX + x, 11, P(Math.abs(x + 0.5) < 6 ? LMPC[0] : LMPC[1]));
      for (let x = -5; x < 5; x++) put(OLX + x, 12, P(LMPC[2]));
    }
    const TXT = P(okl(0.3, 0.07, AH + 25)), CARD = P(okl(0.95, 0.022, AH + 25));
    function render(t) {
      buf.set(bg);
      POFF = Math.round(pdx + (tear ? tear.dx : 0));
      sheetScreen();
      const [sL, sTop, sR, sBot] = sBox;
      for (let sy = sTop; sy <= sBot; sy++) for (let X = sL; X <= sR; X++) if (sMask[sy * G + X]) { const Xs = X + SDX, Ys = sy + 1; if (Xs >= 0 && Xs < G && Ys < G && !sMask[Ys * G + Xs]) shade(Xs, Ys); }
      for (let sy = sTop; sy <= sBot; sy++) for (let X = sL; X <= sR; X++) if (sMask[sy * G + X]) buf[sy * G + X] = sBuf[sy * G + X];
      const onSheet = (x, y) => x >= 0 && y >= 0 && x < G && y < G && sMask[y * G + x] === 1;
      // its heading, in the ink's dark step
      const hc = P(litP(HEADC, sheetBand(PR[0] + 6, PR[2] + 4)));
      if (!tear || Math.abs(tear.dx) < 4) textPx(micro, headTxt, PR[0] + POFF + 3, PR[2] + HEADY, (x, y) => { if (onSheet(x, y)) put(x, y, hc); });
      // a sparkle twinkling on the hero print's corner
      if (!tear && sheetNo === 1 && charmK === 'sparkle') { const sx = PR[0] + POFF + Math.round(HX + HS / 2) - 1, sy = PR[2] + Math.round(HY - HS / 2) + 1, big = Math.sin(t * 2.4) > 0.2, cS = P([255, 250, 214]), cS2 = P(okl(0.9, 0.09, 90));
        put(sx, sy, cS); for (let d = 1; d <= (big ? 2 : 1); d++) { const q = d === 1 ? cS : cS2; put(sx - d, sy, q); put(sx + d, sy, q); put(sx, sy - d, q); put(sx, sy + d, q); } }
      // the foot's label: a pastel card, its tier on its outline and a corner tab; drawn after the stamps on the desk, under the one in hand
      const footLabel = () => {
        if (tear && Math.abs(tear.dx) >= 4) return;
        const it = msg ? null : held || hover || bestC;
        const line = msg || it.name, maxW = sheetNo === 1 ? LMAX : PW - 8;
        let f = tiny, lines = null;
        for (const txt of it && !msg ? [line, it.short] : [line]) { for (const ff of [tiny, micro]) if (!lines && ff.width(txt) <= maxW) { f = ff; lines = [txt]; } for (const ff of [tiny, micro]) if (!lines) { const w = ff.wrap(txt, maxW); if (w.length <= 2) { f = ff; lines = w; } } }
        if (!lines) { f = micro; lines = micro.wrap(it ? it.short : line, maxW).slice(0, 2); }
        const x0 = PR[0] + POFF + (sheetNo === 1 ? LX0 : 2), y1 = PR[3] - 1;
        if (it) { const tn = it.ct || it.tn || 'Common', tc = rgbP(TIER[tn][0]), edge = tn === 'Common' ? TXT : tc, w = Math.max(...lines.map(l => f.width(l))) + 7, y0 = y1 - 9 - (lines.length - 1) * 7;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x0 + w; x++) { if ((x === x0 || x === x0 + w) && (y === y0 || y === y1)) continue; put(x, y, y === y0 || y === y1 || x === x0 || x === x0 + w ? edge : x <= x0 + 3 && y <= y0 + 3 ? tc : CARD); }
          if (tn === 'Legend') for (const [gx, gy] of [[x0 - 1, y0 - 1], [x0 + w + 1, y0 - 1], [x0 - 1, y1 + 1], [x0 + w + 1, y1 + 1]]) put(gx, gy, rgbP('#ffffff'));
          lines.forEach((s2, i) => textPx(f, s2, x0 + 5, y1 - 3 - (lines.length - 1 - i) * 7, (x, y) => put(x, y, TXT))); }
        else { const pc = P(litP(ink(PAPER.c, IC, 0.9), sheetBand(PR[0] + 6, PR[3] - 3))); lines.forEach((s2, i) => textPx(f, s2, x0 + 3, y1 - 3 - (lines.length - 1 - i) * 7, (x, y) => { if (onSheet(x, y)) put(x, y, pc); })); }
      };
      // ink pad dimples where a stamp was pressed
      for (const d of dimples) for (let y = Math.max(PADF[1], d.y - 1); y <= Math.min(PADF[3], d.y + 1); y++) for (let x = Math.max(PADF[0], d.x - 7); x <= Math.min(PADF[2], d.x + 6); x++) if (d.life > 0.3 && !((x <= d.x - 6 || x >= d.x + 5) && y !== d.y)) shade(x, y);
      // the drawer, slid out of the set's front
      if (drawer > 0 && bonus) {
        const dx0 = bonus.hx - 13, out = Math.round(drawer * 6), s0 = bonus.hy - 6, s1 = Math.min(G - 1, bonus.hy - 6 + out + 2), k = bandAt(bonus.hx, bonus.hy);
        for (let sy = s0; sy <= s1; sy++) for (let x = dx0; x <= dx0 + 26; x++) put(x, sy, P(lit(sy === s1 || x === dx0 || x === dx0 + 26 ? BX[0] : sy >= s1 - 2 ? BX[2] : FELT[1], k)));
        if (out > 3) for (let x = bonus.hx - 2; x <= bonus.hx + 1; x++) put(x, s1 - 1, P(lit([246, 204, 96], k)));
      }
      for (const cr of critters) {
        const u = t - cr.t0, lift = cr.k === 'bee' ? Math.min(12, Math.round(u * 9)) : 0, col = P(litP(ink(PAPER.c, cr.st.own || IC, 0.85), sheetBand(PR[0] + Math.round(cr.x), PR[2] + Math.round(cr.y)))), flap = cr.k === 'bee' && Math.floor(u * 18) % 2;
        const ox = PR[0] + POFF + Math.round(cr.x - MS / 2), oy = PR[2] + Math.round(cr.y - MS / 2) - lift;
        for (let y = 0; y < MS; y++) for (let x = 0; x < MS; x++) {
          const mx2 = cr.dir < 0 && cr.k !== 'bee' ? MS - 1 - x : x, v = cr.st.m[y * MS + mx2]; if (!v) continue;
          if (flap && y < MS * 0.45 && v === 2) continue;
          put(ox + x, oy + y, col);
        }
        if (lift > 2) for (let k = -4; k < 4; k++) shade(ox + MS / 2 + k, oy + lift + MS - 2);
      }
      // stamps (and the mouse): shadows on the ground first, then back to front, the held one last
      const list = all().filter(st => !(st.hidden > 0));
      for (const st of list) drawShadow(st);
      list.sort((p, q) => (p === held ? 1 : 0) - (q === held ? 1 : 0) || p.y - q.y || p.slot - q.slot);
      if (cast.crumb) { const [x0, y, k, A] = cast.crumb, x = x0 + (A.onSheet ? POFF : 0); prop(k, x, y, q => P(litM(q, softT(bandAt(x, y), 0.6)))); }
      const ground = cast.filter(cr => !cr.host && !cr.hostC && cr.pose !== 'hover').sort((p, q) => p.y - q.y), drawCr = cr => { drawCritter(cr, t); for (const c2 of cast) if (c2.hostC === cr) drawCritter(c2, t); };
      let labelDone = false, gi = 0;
      for (const st of list) {
        while (gi < ground.length && st !== held && st.y > ground[gi].y) drawCr(ground[gi++]);
        if (st === held && !labelDone) { while (gi < ground.length) drawCr(ground[gi++]); footLabel(); labelDone = true; }
        drawStamp(st, t);
        for (const cr of cast) if (cr.host === st && !(st.hidden > 0)) drawCritter(cr, t);
      }
      while (gi < ground.length) drawCr(ground[gi++]);
      if (!labelDone) footLabel();
      if (MOOD.n === 'Desk Lamp' && H0 < 14) overLamp();
      for (const cr of cast) if (cr.pose === 'hover') drawCritter(cr, t);
      // the charm, if this print has one: rising, drifting or twinkling
      for (const c2 of charms) {
        if (c2.k === 'print') continue;
        const u = (t * c2.sp + c2.ph) % 1; let x = c2.x, y = c2.y, k = c2.k;
        if (c2.rise) { y -= Math.floor(u * (c2.rise + 1)); if (c2.sway) x += Math.round(Math.sin(u * 6.28) * c2.sway); if (k === 'z') x += Math.floor(u * c2.rise / 3); }
        if (c2.fall) { y += Math.floor(u * c2.fall); x += Math.round(Math.sin(u * 9.4) * 2); }
        if (c2.tw && u < 0.5) { k = 'star2'; x -= 1; y -= 1; }
        charm(k, x, y);
      }
      for (const p of confetti) { const X = Math.round(p.x), Y = Math.round(p.y), q = P(lit(p.col, bandAt(X, Y))); put(X, Y, q); put(X + 1, Y, q); put(X, Y + 1, q); put(X + 1, Y + 1, q); }
      if (legState) legState.apply(t);
      a.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const kk = Math.floor(S / G), dd = kk * G, o = Math.floor((S - dd) / 2);
      if (o > 0) { ctx.fillStyle = legState ? legState.bgCss : '#0c0a14'; ctx.fillRect(0, 0, S, S); }
      ctx.drawImage(art, o, o, dd, dd);
    }

    function stepStamp(st, dt, t) {
      if (st.hidden > 0) return;
      if (st.react > 0) st.react -= dt;
      if (st.state === 'fly') {
        const F = st.fly; F.u = Math.min(1, F.u + dt / F.d);
        const e = F.u < 0.5 ? 2 * F.u * F.u : 1 - 2 * (1 - F.u) * (1 - F.u);
        st.x = F.x0 + (F.x1 - F.x0) * e; st.y = F.y0 + (F.y1 - F.y0) * e; st.z = F.z0 * (1 - F.u) + 18 * Math.sin(Math.PI * F.u);
        if (F.u >= 1) { if (F.then === 'home') st.auto = false; st.state = F.then; st.fly = null; st.z = 0; st.vz = 0; st.sq = 0.9; if (F.then === 'held') { if (held && held !== st) sendHome(held, true); st.z = 12; held = st; tx = st.x; ty = st.y; } }
      } else if (st.state === 'held') {
        const p = st.press;
        if (p) {
          const d = Math.hypot(p.x - st.x, p.y - st.y);
          if (p.u === 0 && d > 1.2) { const k = 1 - Math.exp(-dt * (st.auto ? 7 : 30)); st.x += (p.x - st.x) * k; st.y += (p.y - st.y) * k; st.z += (12 - st.z) * k; }
          else {
            if (p.u === 0) { st.x = p.x; st.y = p.y; p.z0 = st.z; }
            p.u = Math.min(1, p.u + dt / 0.24);
            st.z = p.u < 0.4 ? p.z0 * (1 - p.u / 0.4) : p.u < 0.55 ? 0 : 13 * (p.u - 0.55) / 0.45;
            if (!p.hit && p.u >= 0.4) { p.hit = true; contact(st, p); }
            if (p.u >= 1) { st.press = st.next && st.next.length ? st.next.shift() : null; tx = st.x; ty = st.y; if (!st.press && st.auto) { st.auto = false; sendHome(st, true); } }
          }
        } else {
          const k = 1 - Math.exp(-dt * 16); st.x += (tx - st.x) * k; st.y += (ty - st.y) * k; st.z += (12 + (Math.sin(t * 3) > 0 ? 1 : 0) - st.z) * (1 - Math.exp(-dt * 10));
        }
      } else {
        if (st.delay > 0) { st.delay -= dt; if (st.delay <= 0) { st.delay = 0; st.vz = Math.max(st.vz, st.nap && st.state === 'home' ? 40 : 80); } }
        if (st.z > 0 || st.vz !== 0) {
          st.vz -= 520 * dt; st.z += st.vz * dt;
          if (st.z <= 0) { st.z = 0; if (st.vz < -30) { st.sq = Math.min(1, st.sq + -st.vz / 160); st.vz = -st.vz * 0.32; if (st.vz < 25) st.vz = 0; } else st.vz = 0; }
        }
      }
      st.sv += (-200 * st.sq - 10 * st.sv) * dt; st.sq += st.sv * dt;
      if (Math.abs(st.sq) < 0.01 && Math.abs(st.sv) < 0.05) { st.sq = 0; st.sv = 0; }
      st.hz += ((hover === st && st.state !== 'held' && !(st.nap && st.state === 'home') ? 2 : 0) - st.hz) * (1 - Math.exp(-dt * 14));
    }
    function contact(st, p) {
      st.sq = 1; st.sv = 0;
      if (p.kind === 'ink') {
        st.inkL = 1; rx(st, 'ink', 0.5); dimples.push({ x: clamp(Math.round(st.x), PADF[0] + 7, PADF[2] - 6), y: clamp(Math.round(st.y - 4), PADF[1] + 1, PADF[3] - 1), life: 1 }); if (dimples.length > 4) dimples.shift();
        if (!st.auto) { c.sound.hit('noise', 0.12, { cutoff: 520, dur: 0.14 }); c.sound.note(52, { dur: 0.08, vel: 0.06, wave: 'sine' }); }
        return;
      }
      rx(st, 'happy', 0.75);   // proud of it
      // a print: centred under the rubber, as much ink as the stamp has left
      const [lx, ly] = w2p(st.x, st.y - OFS);
      const a2 = N(sheetPrints, sheetNo, 77) * 6.28;
      if (st === lively && st.inkL > 0.05) {
        // this one's prints get up and go: a bee flies off the page, a fish swims, a snail creeps, a leaf drifts, a moon or star rises and settles
        if (critters.length >= 4) { const old = critters.shift(); if (old.k !== 'bee') impress(old.st, old.x, old.y, old.cov, 0, 0); }
        critters.push({ st, k: st.k, x: lx, y: ly, x0: lx, y0: ly, t0: nowT, cov: 0.4 + Math.min(1, st.inkL) * 0.55, dir: N(sheetPrints, 3, 78) < 0.5 ? -1 : 1, sheet: sheetNo });
        if (!st.auto) { c.sound.note(84, { dur: 0.08, vel: 0.06, wave: 'sine', at: 0.12 }); c.sound.note(91, { dur: 0.08, vel: 0.05, wave: 'sine', at: 0.2 }); }
      } else impress(st, lx, ly, 0.35 + Math.min(1, st.inkL) * 0.6, Math.cos(a2), Math.sin(a2));
      if (legState) legState.pulse(st.x, st.y - OFS);
      prints.push({ st, x: Math.round(lx), y: Math.round(ly) }); if (prints.length > 80) prints.shift();
      st.inkL = Math.max(0, st.inkL - 0.24); sheetPrints++;
      if (st.auto) { if (sheetPrints >= 22 && !tear) startTear(true); return; }
      c.sound.hit('kick', 0.2); c.sound.note(43 + (st.slot % 9) * 2, { dur: 0.12, vel: 0.08, wave: 'triangle' });
      if (st.inkL < 0.05) say('Out of ink: tap the pad', 1.6);
      if (!st.printed) {
        st.printed = true;
        // the goal, kept score on the sheet's heading: each new stamp tried rings a step higher
        const n = haul.filter(s => s.printed).length;
        if (!celebrated && n === haul.length) { headTxt = micro.width('Tried all ' + n + ' stamps') < PW - 8 ? 'Tried all ' + n + ' stamps' : 'All tried'; celebrate(); }
        else if (!celebrated) {
          const ht = 'Tried ' + n + ' of ' + haul.length; headTxt = micro.width(ht + ' stamps') < PW - 8 ? ht + ' stamps' : ht;
          c.sound.note([72, 74, 76, 79, 81, 84, 86, 88][Math.min(7, n - 1)], { dur: 0.14, vel: 0.07, wave: 'sine', at: 0.1 });
          if (n === haul.length - 1) say('One stamp still to try', 1.8);
        }
      }
      if (sheetPrints >= 22 && !tear) startTear();
    }

    render(0);
    return (t, dt) => {
      dt = Math.max(0, Math.min(0.05, dt || t - lastT)); lastT = t;
      const inp = c.input;
      for (const tp of inp.taps()) {
        if (held && held.auto) { held.auto = false; sendHome(held, true); }
        const [x, y] = toArt(tp.x, tp.y);
        if (legState) legState.pulse(x, y);
        lastInput = t; tidyAt = 0;
        const crT = held ? null : critterAt(x, y); if (crT) { crT.vz = 70; rx(crT, 'happy', 0.8); c.sound.note(93, { dur: 0.05, vel: 0.08, wave: 'sine' }); c.sound.note(98, { dur: 0.05, vel: 0.06, wave: 'sine', at: 0.06 }); continue; }
        const st = stampAt(x, y);
        if (st) { pickUp(st); pickDrag = { st, x, y }; continue; }
        pickDrag = null;
        if (held) {
          if (inPad(x, y)) { queue('ink', clamp(x, PADF[0] + 6, PADF[2] - 5), PADF[3] + 1); continue; }
          if (inPaper(x, y)) { queue('print', x, y + OFS); continue; }
          if (tear && x >= PR[0] && x <= PR[1] && y >= PR[2] && y <= PR[3]) { tx = x; ty = y + 12; continue; }   // the sheet is being changed: hold on
          if (inSet(x, y)) { sendHome(held); continue; }
          const z = held.sz || SZ.m, X = clamp(Math.round(x), 14, G - 14), Y = clamp(Math.round(y + OFS), H0 + htOf(z), G - 3);
          if (!busy.slice(0, 4).some(b => X + z.hw >= b[0] && X - z.hw <= b[2] && Y >= b[1] && Y - 5 <= b[3])) { const h = held; held = null; h.state = 'out'; h.press = null; h.next = []; h.x = X; h.y = Y; h.vz = -40; c.sound.hit('click', 0.1); }
          else sendHome(held);
          continue;
        }
        if (inPaper(x, y)) {
          const pr = printAt(x, y);
          if (pr && pr.st.state !== 'fly' && !(pr.st.hidden > 0)) { const s2 = pr.st; pickUp(s2); s2.state = 'held'; tx = x; ty = y + 20; say(s2.name, 2); }
          else { pvx += (x < (PR[0] + PR[1]) / 2 ? -1 : 1) * 30; c.sound.hit('noise', 0.05, { cutoff: 2400, dur: 0.06 }); }
          continue;
        }
        if (inPad(x, y)) { dimples.push({ x: clamp(Math.round(x), PADF[0] + 7, PADF[2] - 6), y: clamp(Math.round(y), PADF[1] + 1, PADF[3] - 1), life: 1 }); if (dimples.length > 4) dimples.shift(); c.sound.hit('noise', 0.08, { cutoff: 480, dur: 0.1 }); continue; }
        knock(x, y, inSet(x, y) ? 100 : 72);
      }
      // dragging a stamp you just picked up: it follows, and lands where you let go
      if (pickDrag && held === pickDrag.st && inp.down) { const [x, y] = toArt(inp.x, inp.y); if (Math.hypot(x - pickDrag.x, y - pickDrag.y) > 3) { pickDrag.moved = true; tx = x; ty = y + 12; } }
      if (pickDrag && !inp.down && wasDown) {
        if (pickDrag.moved && held === pickDrag.st) { const [x, y] = toArt(inp.x, inp.y); if (inPad(x, y)) queue('ink', clamp(x, PADF[0] + 6, PADF[2] - 5), PADF[3] + 1); else if (inPaper(x, y + 2)) queue('print', x, y + OFS); }
        pickDrag = null;
      }
      wasDown = inp.down;
      // a mouse moving with a stamp in hand: it follows
      if (inp.inside) {
        const [x, y] = toArt(inp.x, inp.y), moved = Math.abs(x - lastPX) + Math.abs(y - lastPY) > 0.3;
        if (moved) { lastInput = t; tidyAt = 0; if (held && !held.press && !pickDrag) { tx = clamp(x, 11, G - 11); ty = clamp(y + 12, 14, G + 8); } }
        lastPX = x; lastPY = y;
        hover = null;
        if (!held) { hover = stampAt(x, y); if (!hover && inPaper(x, y)) { const pr = printAt(x, y); if (pr) hover = pr.st; } }
      } else hover = null;
      tx = clamp(tx, 11, G - 11); ty = clamp(ty, 14, G + 8);
      // left alone for a while, everything goes back where it lives
      if (lastInput >= 0 && t - lastInput > 14) {
        tidyAt -= dt;
        if (tidyAt <= 0) { const st = all().find(s => s.state === 'out' || s.state === 'held'); if (st) { sendHome(st, true); tidyAt = 0.3; } }
      }
      nowT = t;
      if (mischief && !held && !tear && mischief.state === 'home' && t > nextMischief && t - Math.max(0, lastInput) > 6) {
        nextMischief = t + 9 + N(Math.floor(t), 1, 79) * 5;
        const m = mischief; if (m.nap) m.y = m.hy - 6; held = m; m.state = 'held'; m.auto = true; m.press = null; m.next = []; m.fly = null; tx = m.x; ty = m.y;
        queue('ink', clamp(padCx + (N(Math.floor(t), 2, 79) - 0.5) * 8, PADF[0] + 6, PADF[2] - 5), PADF[3] + 1);
        const [px, py] = p2w(10 + N(Math.floor(t), 3, 79) * (PW - 20), TOP + 8 + N(Math.floor(t), 4, 79) * Math.max(1, PH - TOP - 18), 0);
        queue('print', px, py + OFS);
      }
      for (let i = critters.length - 1; i >= 0; i--) {
        const cr = critters[i], u = t - cr.t0;
        if (cr.sheet !== sheetNo) { critters.splice(i, 1); continue; }
        if (cr.k === 'bee') { cr.x = cr.x0 + cr.dir * u * 14 + Math.sin(u * 9) * 2; cr.y = cr.y0 - u * 20 + Math.sin(u * 13) * 2; if (u > 3.2) critters.splice(i, 1); continue; }
        const life = cr.k === 'snail' ? 6 : cr.k === 'fish' ? 2.6 : 2.2;
        if (cr.k === 'fish') { cr.x = cr.x0 + cr.dir * u * 17; cr.y = cr.y0 + Math.sin(u * 5) * 2; }
        else if (cr.k === 'snail') { cr.x = cr.x0 + cr.dir * u * 2; }
        else if (cr.k === 'leaf') { cr.x = cr.x0 + Math.sin(u * 3) * 7; cr.y = cr.y0 + u * 7; }
        else { cr.y = cr.y0 - Math.sin(Math.min(1, u / life) * Math.PI) * 9; }
        cr.x = clamp(cr.x, MS / 2 + 1, PW - MS / 2 - 1); cr.y = clamp(cr.y, MS / 2 + 1, PH - MS / 2 - 1);
        if (u >= life) { impress(cr.st, cr.x, cr.y, cr.cov, 0, 0); prints.push({ st: cr.st, x: Math.round(cr.x), y: Math.round(cr.y) }); critters.splice(i, 1); }
      }
      for (const st of all()) stepStamp(st, dt, t);
      for (const cr of cast) {
        if (cr.react > 0) cr.react -= dt;
        if (cr.z > 0 || cr.vz) { cr.vz -= 420 * dt; cr.z += cr.vz * dt; if (cr.z <= 0) { cr.z = 0; cr.vz = 0; } }
      }
      if (bonus && bonus.hidden > 0) {
        bonus.hidden -= dt; drawer = Math.min(1, drawer + dt * 3);
        if (bonus.hidden <= 0) { bonus.hidden = 0; fly(bonus, clamp((PR[0] + PR[1]) / 2, 14, G - 14), Math.min(G - 3, (PR[2] + PR[3]) / 2 + 12), 'held', 0.6); if (held) sendHome(held, true); c.sound.note(88, { dur: 0.2, vel: 0.12, wave: 'sine' }); say('A drawer opens: one more stamp', 3); }
      }
      // the sheet: nudged, or torn off and replaced
      pvx += (-90 * pdx - 9 * pvx) * dt; pdx += pvx * dt; if (Math.abs(pdx) > 4) { pdx = Math.sign(pdx) * 4; pvx *= -0.3; }
      if (tear) {
        tear.u += dt;
        if (tear.u < 0.45) tear.dx = tear.dir * 160 * (tear.u / 0.45) ** 2;
        else { if (!tear.swapped) { tear.swapped = true; freshSheet(); prints.length = 0; sheetPrints = 0; say('A fresh sheet', 1.6); } const v = Math.min(1, (tear.u - 0.45) / 0.4); tear.dx = tear.dir * 136 * (1 - v) ** 3; if (v >= 1) tear = null; }
      }
      for (let i = dimples.length - 1; i >= 0; i--) { dimples[i].life -= dt * 0.9; if (dimples[i].life <= 0) dimples.splice(i, 1); }
      for (let i = confetti.length - 1; i >= 0; i--) {
        const p = confetti[i]; p.life -= dt;
        if (p.vy !== 0 || p.y < p.floor) { p.vy += 200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; if (p.y >= p.floor && p.vy > 0) { p.y = p.floor; p.vy = Math.abs(p.vy) > 40 ? -p.vy * 0.3 : 0; p.vx *= 0.5; } }
        if (p.life <= 0 || p.x < -2 || p.x > G + 2) confetti.splice(i, 1);
      }
      if (msgT > 0) { msgT -= dt; if (msgT <= 0) msg = ''; }
      if (legState) legState.tick(dt);
      render(t);
    };
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));

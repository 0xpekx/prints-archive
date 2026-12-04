// Weightless: from collections-replacements/lab/loot2/pieces/020.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// Weightless: an astronaut's kit pouch, velcroed to the wall of a little capsule, unzipped
// and everything in it drifting out. With no up or down things turn slowly, bump off the
// walls and each other and never quite stop. Fling something and it sails on.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
ProtoRolls.add(20, (Math => {
    const TIERS = ['Common', 'Core', 'Chase', 'Legend'];
    // [art, weight, tier, toy, class (food or kit), variants [name, colour]]; every variant is drawn
    const THINGS = [
      ['icecream', 1, 0, null, 'food', [['Freeze-Dried Ice Cream']]], ['tortilla', 1, 0, null, 'food', [['Tortilla']]], ['pen', 1, 0, 'click', 'kit', [['Space Pen']]], ['spoon', 1, 0, 'clink', 'kit', [['Spoon']]],
      ['sock', 0.9, 0, null, 'kit', [['Stray Sock']]], ['photo', 1, 0, null, 'kit', [['Photo from Home']]], ['harmonica', 1, 0, 'tune', 'kit', [['Mouth Organ']]], ['toothpaste', 1, 0, null, 'kit', [['Toothpaste']]],
      ['watch', 1, 0, 'tick', 'kit', [['Wristwatch']]], ['water', 0.8, 0, 'wobble', 'food', [['Bubble of Water']]], ['screwdriver', 0.9, 0, 'clink', 'kit', [['Screwdriver']]], ['notebook', 1, 0, null, 'kit', [['Notebook']]],
      ['coffee', 1, 0, null, 'food', [['Coffee Pouch']]], ['patch', 1, 0, null, 'kit', [['Mission Patch']]],
      ['tube', 4, 0, null, 'food', [['Tube of Apple Sauce', '#5ab84a'], ['Tube of Borscht', '#c82a3a'], ['Tube of Chocolate Pudding', '#6a3a1e'], ['Tube of Cheese Spread', '#f8c838']]],
      ['drink', 4, 0, null, 'food', [['Orange Juice Pouch', '#f08a20'], ['Lemon Tea Pouch', '#f8d848'], ['Cocoa Pouch', '#6a3a1e'], ['Grape Drink Pouch', '#7a3ab0']]],
      ['fruit', 3, 0, null, 'food', [['Red Apple', '#d8302a'], ['Green Apple', '#7ac83a'], ['Orange', '#f8901a']]], ['banana', 0.8, 0, null, 'food', [['Banana']]],
      ['beans', 3.5, 0, null, 'food', [['Chocolate Beans', ''], ['Jelly Beans', ''], ['Peanuts', '']]],
      ['biscuits', 3, 0, null, 'food', [['Packet of Shortbread', '#c83a32'], ['Packet of Custard Creams', '#f8d848'], ['Packet of Chocolate Digestives', '#6a3a1e']]],
      ['choc', 3, 0, null, 'food', [['Bar of Plain Chocolate', '#c83a32'], ['Bar of Mint Chocolate', '#3a9a5a'], ['Bar of Milk Chocolate', '#3a4ab0']]],
      ['sauce', 2.5, 0, null, 'food', [['Hot Sauce', '#d8302a'], ['Mustard', '#f8c828'], ['Brown Sauce', '#5a3a1e']]],
      ['torch', 3, 0, 'click', 'kit', [['Red Torch', '#c8302a'], ['Black Torch', '#2a2a32'], ['Yellow Torch', '#f2c41a']]],
      ['scissors', 3, 0, 'clink', 'kit', [['Red-Handled Scissors', '#d8302a'], ['Blue-Handled Scissors', '#2a5ac0'], ['Orange-Handled Scissors', '#f08a20']]],
      ['tape', 3, 0, null, 'kit', [['Roll of Grey Tape', '#a8aab2'], ['Roll of Silver Tape', '#d8dce4'], ['Roll of Red Tape', '#c8302a']]],
      ['spanner', 1.6, 0, 'clink', 'kit', [['Spanner', ''], ['Adjustable Spanner', '']]],
      ['clipboard', 1.6, 0, null, 'kit', [['Checklist on a Clipboard', ''], ['Star Chart on a Clipboard', '']]],
      ['pencil', 3, 0, null, 'kit', [['Yellow Pencil', '#f2c41a'], ['Red Pencil', '#c8302a'], ['Green Pencil', '#2a8a4a']]],
      ['camera', 2, 0, 'click', 'kit', [['Silver Camera', '#c8ccd4'], ['Black Camera', '#2a2a32']]],
      ['headphones', 2.5, 0, null, 'kit', [['Black Headphones', '#2a2a32'], ['Red Headphones', '#c8302a'], ['Blue Headphones', '#2a5ac0']]],
      ['specs', 2.5, 0, null, 'kit', [['Black-Rimmed Glasses', '#2a2a32'], ['Gold-Rimmed Glasses', '#d8a830'], ['Sunglasses', '#2a2a32']]],
      ['comb', 2.5, 0, null, 'kit', [['Black Comb', '#2a2a32'], ['Red Comb', '#c8302a'], ['Blue Comb', '#2a6ad0']]],
      ['bolt', 1.7, 0, 'clink', 'kit', [['Loose Bolt', ''], ['Wing Nut', '']]],
      ['cassette', 2.5, 0, null, 'kit', [['Cassette Tape', '#f4f0e6'], ['Red Cassette Tape', '#d8302a'], ['Blue Cassette Tape', '#3a6ad0']]],
      ['teddy', 3, 0, 'squeak', 'kit', [['Brown Teddy Bear', '#8a5a32'], ['White Teddy Bear', '#e8e4dc'], ['Blue Teddy Bear', '#5a8ad8']]],
      ['drawing', 3, 0, null, 'kit', [['Drawing of a Rocket', ''], ['Drawing of a House', ''], ['Drawing of the Earth', '']]],
      ['letter', 2.5, 0, null, 'kit', [['Airmail Letter', '#f4f0e6'], ['Letter in a Blue Envelope', '#a8c8f0'], ['Letter in a Pink Envelope', '#f8c8d8']]],
      ['book', 3, 0, null, 'kit', [['Red Paperback', '#c8302a'], ['Blue Paperback', '#2a4ab0'], ['Green Paperback', '#2a7a4a'], ['Orange Paperback', '#f08a20']]],
      ['chess', 3, 0, 'clink', 'kit', [['White Knight', '#f4f0e6'], ['White Rook', '#f4f0e6'], ['Black Knight', '#2a2a32'], ['Black Rook', '#2a2a32']]],
      ['card', 3, 0, null, 'kit', [['Ace of Spades', ''], ['Queen of Hearts', ''], ['Two of Clubs', ''], ['Joker', '']]],
      ['yoyo', 2.5, 0, null, 'kit', [['Red Yo-Yo', '#d8302a'], ['Blue Yo-Yo', '#2a5ae0'], ['Green Yo-Yo', '#3ab84a']]],
      ['ball', 3, 0, null, 'kit', [['Red Juggling Ball', '#d8302a'], ['Yellow Juggling Ball', '#f2c41a'], ['Blue Juggling Ball', '#2a5ae0'], ['Green Juggling Ball', '#3ab84a']]],
      ['brush', 3, 0, null, 'kit', [['Red Toothbrush', '#d8302a'], ['Blue Toothbrush', '#2a6ae0'], ['Green Toothbrush', '#3ab84a']]],
      ['mask', 2.5, 0, null, 'kit', [['Black Sleep Mask', '#2a2a32'], ['Blue Sleep Mask', '#3a5ac0'], ['Pink Sleep Mask', '#f08ab0']]],
      ['slipper', 2.5, 0, null, 'kit', [['Grey Slipper', '#8a8a92'], ['Blue Slipper', '#3a5ac0'], ['Tartan Slipper', '#2a5a3a']]],
      ['bandage', 2, 0, null, 'kit', [['Roll of Bandage', ''], ['Sticking Plaster', '']]],
      ['seeds', 2.5, 0, null, 'kit', [['Packet of Sunflower Seeds', '#f8c828'], ['Packet of Radish Seeds', '#d83a5a'], ['Packet of Tomato Seeds', '#d8302a']]],
      ['testtube', 2.5, 0, null, 'kit', [['Test Tube of Copper Sulphate', '#3a7ad8'], ['Test Tube of Pond Water', '#4ac85a'], ['Test Tube of Beetroot Juice', '#f070b0']]],
      // Core
      ['duck', 0.5, 1, 'squeak', 'kit', [['Rubber Duck']]], ['plant', 0.45, 1, null, 'kit', [['Seedling in a Bag']]], ['glove', 0.45, 1, null, 'kit', [['Spacesuit Glove']]],
      // Chase
      ['moonrock', 0.2, 2, null, 'kit', [['Moon Rock']]], ['record', 0.2, 2, null, 'kit', [['Gold Record']]],
    ];
    // the make shows on the thing: a clear bag, a velcro patch, a spare tag, a test sticker, a signature, a clover
    const MAKES = { food: [['Vacuum-Packed', 9], ['Spare', 5]], kit: [['Velcro-Backed', 9], ['Spare', 7], ['Flight-Tested', 6], ['Signed', 4], ['Lucky', 3]] };
    const MISSIONS = [['the Third Orbit', 9], ['Station Tranquil', 9], ['the Long Mission', 8], ['Launch Day', 7], ['the Spacewalk', 6], ['the Night Pass', 5], ['the Far Side', 1.5]];
    const NAMES = ['Mascot', 'Old Floaty', 'Captain Quack', 'Ground Control', 'Lucky Seven', 'Little Comet'];
    const FLEW = ['', 'Flown Once', 'Flown Twice', 'Been Round the Moon'];
    // the cabin's colours: eleven, even (the variety pass; dealt at mint, the draw still made)
    const CABINS = [['White Panels', 1, ['#9aa0ac', '#c4c8d2', '#d8dce4', '#e8ebf0', '#6a707c']], ['Sage Green', 1, ['#6a7450', '#8c9a6c', '#a4b282', '#c0cca0', '#444c32']], ['Retro Orange', 1, ['#8a4418', '#b0602a', '#c8763a', '#dc9254', '#5a2a0c']],
      ['Instrument Green', 1, ['#3a5644', '#527058', '#64846a', '#7a9a80', '#24382a']], ['Gold Foil', 1, ['#8a6010', '#b08420', '#c89a2e', '#e2be52', '#5a3c06']],
      ['Butter Yellow', 1, ['#a89a5a', '#ccbc7a', '#e0d292', '#f0e6b4', '#706438']], ['Mustard Panels', 1, ['#8a6a1a', '#b08c2a', '#c8a43c', '#e0c060', '#5a4410']], ['Cream Enamel', 1, ['#a89a80', '#c8bca0', '#dcd2ba', '#ece6d4', '#706450']],
      ['Teal Padding', 1, ['#1e5a5a', '#2e7a78', '#3e948e', '#5ab0a8', '#0e3a3a']], ['Brick Red', 1, ['#7a2a24', '#9a3c32', '#b45042', '#cc6a58', '#4a1612']], ['Salmon Pink', 1, ['#9a4a3a', '#c06a56', '#d8826a', '#eca088', '#682c20']]];
    // the variety pass: what the module is built like, the pouch's fabric and its badge (drawn after the kit, always made)
    const MODS = [['Round Capsule', 'capsule'], ['Station Module', 'station'], ['Lunar Lander', 'lander'], ['Shuttle Mid-Deck', 'shuttle'], ['Padded Soyuz', 'quilted']];
    // where you look, named for the module's own window: square on to it (Great), down the module's length (Porthole, or
    // Cupola: the window drawn bigger), or down the length to the hatch at the end (round 2)
    const FACES = { capsule: ['The Great Window', 'The Porthole', 'The Cupola', 'The Hatch'], station: ['The Square Window', 'The Side Window', 'The Big Side Window', 'The Hatch and the Side Window'],
      lander: ['The Two Front Windows', 'The Front Windows', 'The Big Front Windows', 'The Front Hatch'], shuttle: ['The Forward Windows', 'The Overhead Windows', 'The Big Overhead Windows', 'The Hatch and the Overhead Windows'],
      quilted: ['The Round Port', 'The Side Port', 'The Big Side Port', 'The Hatch and the Side Port'] }, FACEI = { Great: 0, Porthole: 1, Cupola: 2, Hatch: 3 }, FACEW = [38, 30, 18, 14];
    const POUCHES = ['#3a4a7a', '#c8641e', '#5a6a2a', '#a8302a', '#1e7a80', '#5a5e68', '#c89a1e', '#6a3a8a'];
    const BADGES = ['rocket', 'planet', 'star', 'moon', 'comet', 'shield', 'sun'];
    const VIEWS = [['Earth by Day', 34], ['Earth at Night', 22], ['The Moon', 20], ['Sunrise', 16], ['Deep Stars', 8]];
    const LIGHTS = [['Day Shift', 40], ['Night Shift', 30], ['Warning Red', 12], ['Sleep Blue', 18]];

    const haulW = M => { const t = []; for (let k = 1; k < M; k++) { const f = k / M - 0.48; t.push([k, Math.exp(-((f / (f < 0 ? 0.2 : 0.3)) ** 2))]); } const s = t.reduce((a, e) => a + e[1], 0); t.forEach(e => { e[1] *= 96 / s; }); t.push([M, 4]); return t; };
  const HAUL = haulW(8);   // the bag's count table, made once (never changed per roll)
    // the colour the art draws each thing in (prints' re-tier): how rare this exact thing is, the odds of its name (its kind's
    // weight shared by the kind's colours) plus half the odds of its make and of a flight it has been on, so most things are
    // white, a thing tagged with a make or a flight at least blue, and the rarest few pink. The Grade and the order of the
    // Floating list still use k.tier. Never below the old tier: the guest's balance stays Chase, a named thing Legend.
    const KINDOF = Object.fromEntries(THINGS.map(b => [b[0], b])), MAXNW = Math.max(...THINGS.map(b => b[1] / b[5].length)), CTT = [0.44, 1.45, 1.917];
    const FLEWP = [0.989, 0.008, 0.0026, 0.0004];
  // natural(r, fix): the capsule and the bag as make drew them, the same tables and draws in the same order, on the roll's
  // stream r. Where you look was the first draw of a stream of its own off the hash, someone outside (3.5%) and the guest
  // (2%) were slices of the hash: here they are draws from r with the same chances. The four layout draws make took between
  // the count and the kit (which side the pouch is on, the porthole, the rail, the panel) are art and stay on make's stream.
  // fix.deal (the site's, at mint) only rides along.
  function natural(r, fix) {
    fix = fix || {};
    const rnd = r;
    const wpick = t => { let s = 0; for (const e of t) s += e[1]; let v = rnd() * s; for (const e of t) { if ((v -= e[1]) < 0) return e; } return t[0]; };
    const opick = t => t[Math.floor(rnd() * t.length)];
    const dc = fix.deal && fix.deal.card != null ? fix.deal.card : -1;
    const cabin0 = wpick(CABINS), cabin = dc >= 0 ? CABINS[(dc * 3 + 1) % CABINS.length] : cabin0, view = wpick(VIEWS)[0], light = wpick(LIGHTS)[0];
    const n = wpick(HAUL)[0];
    const facing = (() => { const x = rnd(); return x < 0.38 ? 'Great' : x < 0.68 ? 'Porthole' : x < 0.86 ? 'Cupola' : 'Hatch'; })();
    const visitor = rnd() < 0.035;
    const GUEST = rnd() < 0.02;
    const kit = [], used = new Set();
    for (let i = 0; i < 8; i++) {
      let b = wpick(THINGS); for (let tries = 0; tries < 12 && used.has(b[0]); tries++) b = wpick(THINGS);
      const vi = Math.floor(rnd() * b[5].length), m = wpick(MAKES[b[4]]), rm = rnd(), mi = wpick(MISSIONS)[0], rmi = rnd(), nm = opick(NAMES), rn = rnd(), rf = rnd(), q1 = rnd(), q2 = rnd(), q3 = rnd();
      if (i >= n || used.has(b[0])) continue;
      used.add(b[0]);
      const vr = b[5][vi], make = rm < 0.25 ? m[0] : null, mission = rmi < 0.4 ? mi : null;
      const flew = rf < 0.0004 ? 3 : rf < 0.003 ? 2 : rf < 0.011 ? 1 : 0;
      const named = b[2] >= 1 && rn < 0.04 ? nm : null;
      const tier = Math.max(b[2], flew, named ? 3 : 0);
      kit.push({ name: vr[0], art: b[0], toy: b[3], c: vr[1] || '', v: vi, make, mission, flew, named, rare: tier > 0, tier, q: [q1, q2, q3] });
    }
    if (GUEST) { const g2 = { name: 'Balance from Fair Weight', art: 'balance', toy: 'clink', c: '', v: 0, make: null, mission: null, flew: 0, named: null, rare: true, tier: 2, q: [0.3, 0.6, 0.5] }; if (kit.length < 8) kit.unshift(g2); else kit[0] = g2; }
    // the variety pass, after everything (dealt at mint, neighbours differing in each): module, pouch, badge; and which of the
    // best things is the hero, drawn large in the middle with its name
    const pk = (n, a, b) => dc >= 0 ? (dc * a + b) % n : Math.floor(rnd() * n);
    const module = MODS[pk(MODS.length, 2, 3)], pouch = pk(POUCHES.length, 5, 1), badge = pk(BADGES.length, 4, 2), hpick = dc >= 0 ? dc + 2 : Math.floor(rnd() * 840);
    for (const k of kit) { k.list = (k.named ? '"' + k.named + '" ' : k.make && !(k.make === 'Flight-Tested' && k.flew) ? k.make + ' ' : '') + k.name + (k.flew ? ' (' + FLEW[k.flew] + ')' : ''); }
    for (const k of kit) {
      const b = k.tier < 3 && KINDOF[k.art];
      if (!b) { k.ct = k.tier; continue; }
      const shown = k.make && !(k.make === 'Flight-Tested' && k.flew) ? k.make : null, ms = MAKES[b[4]], mw = ms.reduce((t, e) => t + e[1], 0);
      k.rs = Math.log(MAXNW * b[5].length / b[1]) + 0.5 * ((shown ? Math.log(0.75 / (0.25 * ms.find(e => e[0] === shown)[1] / mw)) : 0) + Math.log(FLEWP[0] / FLEWP[k.flew]));
      k.ct = Math.max(k.tier, k.rs >= CTT[2] ? 3 : k.rs >= CTT[1] ? 2 : k.rs >= CTT[0] ? 1 : 0);
    }
    const top = kit.reduce((a, k) => Math.max(a, k.ct), 0), ties = kit.map((k, i) => i).filter(i => kit[i].ct === top), hero = ties.length ? ties[hpick % ties.length] : 0;
    const pts = kit.reduce((s, k) => s + [0, 3, 6, 12][k.tier] + (k.make ? 1 : 0) + (k.mission ? 1 : 0), 0) * 6 / Math.max(3, kit.length) + (kit.length === 8 ? 5 : 0) + (kit.some(k => k.art === 'moonrock') ? 5 : 0);
    const grade = pts >= 20 ? 'Moonwalker' : pts >= 9.5 ? 'Commander' : pts >= 5 ? 'Pilot' : 'Cadet';
    const rows = [
      ['Grade', grade],
      ['Module', module[0]],
      ['Capsule', cabin[0]],
      ['View', view + (visitor ? ', Someone Outside' : '')],
      ['Light', light],
      ['Floating', kit.slice().sort((p, q) => q.tier - p.tier).map(k => k.list).join(', ')],
      ['Facing', FACES[module[1]][FACEI[facing]]],
    ];
    for (const k of kit) rows.push(['__tier|Floating|' + k.list, TIERS[k.ct]]);
    return { rows, cabin, view, light, n, facing, visitor, GUEST, kit, module: module[1], pouch: POUCHES[pouch], badge: BADGES[badge], hero, deal: fix.deal || null };
  }
  // tools/roll-measure.cjs, 1,000,000 calls of natural (--traits Grade)
  const JOINT = {
    "Cadet": 634625,
    "Pilot": 278394,
    "Commander": 81773,
    "Moonwalker": 5208
  };
  // look traits: exact (their own picks; someone outside 35 in 1000)
  const table = A => { const o = {}; for (const e of A) o[e[0]] = e[1]; return o; };
  const views = {}; for (const [v, w] of VIEWS) { views[v] = w * 0.965; views[v + ', Someone Outside'] = w * 0.035; }
  const traits = {
    'Grade': { joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'Module': { look: true, values: Object.fromEntries(MODS.map(m => [m[0], 1 / MODS.length])) },
    'Capsule': { look: true, values: table(CABINS) },
    'View': { look: true, values: views },
    'Light': { look: true, values: table(LIGHTS) },
    'Floating': { list: true },
    'Facing': { values: (() => { const o = {}; for (const m of MODS) FACES[m[1]].forEach((v, i) => { o[v] = (o[v] || 0) + FACEW[i] / MODS.length; }); return o; })() },
  };
  // deal (the site's, at mint: { card, of }) rides in fix, so __pick keeps it; the lab deals nothing
  return { traits, natural, roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, joint: JOINT, keys: ['Grade'], fixOf: deal && deal.card != null ? () => ({ deal: { card: deal.card, of: deal.of } }) : undefined }) };
})(Math));
// ==== end roll ====
Proto.add({
  num: 20,
  name: 'Weightless', countTraits: ["Grade", "Facing"],
  fam: 'Tipped Out',
  grid: 125,
  recipe: 'An astronaut\'s kit pouch unzipped inside a small capsule with no gravity: a few things to all eight drift out and keep drifting, out of about fifty kinds, each drawn in the colour it comes in: freeze-dried ice cream, a tortilla, a space pen, a spoon, a stray sock, a photo from home, a mouth organ, toothpaste, a wristwatch, a wobbling bubble of water, a coffee pouch, a screwdriver, a notebook, a mission patch, food tubes, drink pouches, an apple or orange, a banana, a cloud of chocolate beans, biscuits, a chocolate bar, a sauce bottle, a torch, scissors, a roll of tape, a spanner, a clipboard, a pencil, a camera, headphones, glasses, a comb, a loose bolt, a cassette, a teddy bear, a child\'s drawing, a letter, a paperback, a chess piece, a playing card, a yo-yo, a juggling ball, a toothbrush, a sleep mask, a slipper, a bandage, a seed packet, a test tube; rarer a rubber duck, a seedling in a bag or a spacesuit glove, rarer still a moon rock, a gold record or Fair Weight\'s brass balance, which won\'t settle up here. Some things show their make (vacuum-packed in a clear bag, a velcro patch, a spare tag, a test sticker, signed, lucky), a few have flown before, and once in a long while one has a name. We are inside the module: its walls run past the edges of the picture, a handrail and a loose strap close by, the window the key light (a shaft of sun or earthlight falls across the cabin), the corners dark. The capsule, where you look, the view and the cabin light vary, and very rarely someone on a tether drifts past the window.',
  interactive: 'Drag things and let go to send them sailing; fling them all back into the open pouch and it zips shut. Tap the air for a puff from the vents, the window for a shooting star, the pouch to let everything out. Tap the duck, the watch, the mouth organ or the water to hear them.',
  music: true,
  seed: 1010,
  make(c) {
    const S = c.size, G = 125;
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
    const leg = legOf(c, 'Weightless', ['Zero-G Arc Lattice', 'Golden Foil Orbit', 'Retro Telemetry']);
    // a 32-bit middle-square Weyl generator seeded from the hash
    let msx = 0, msw = 0;
    const mss = (parseInt(c.hash.slice(2, 10), 16) | 1) >>> 0, mst = parseInt(c.hash.slice(42, 50), 16) >>> 0;
    const rnd = () => { msw = (msw + mss) >>> 0; msx = (Math.imul(msx, msx) + msw) >>> 0; msx = ((msx >>> 16) | (msx << 16)) >>> 0; return ((msx ^ mst) >>> 0) / 4294967296; };
    for (let i = 0; i < 40; i++) rnd();
    const wpick = t => { let s = 0; for (const e of t) s += e[1]; let v = rnd() * s; for (const e of t) { if ((v -= e[1]) < 0) return e; } return t[0]; };
    const opick = t => t[Math.floor(rnd() * t.length)];

    // ---------- the kit: little drawings at one pixel to the pixel ----------
    // (the cute pass) every drawing is made of shapes, so the hero is drawn again at a whole-number size (SPS) shape by shape,
    // never resampled: a 2x hero has 1 px outlines, 1 px highlights and smooth curves like the rest of the kit
    let SPS = 1, HEROD = false;
    const spr = (w, h, fn, rim) => {
      const s = SPS, W2 = w * s, H2 = h * s, g = new Array(W2 * H2).fill(null);
      const put = (x, y, col) => { if (x >= 0 && y >= 0 && x < W2 && y < H2) g[y * W2 + x] = col; };
      const blk = (x0, y0, x1, y1, col) => { const X1 = Math.round(x1 * s), Y1 = Math.round(y1 * s); for (let y = Math.round(y0 * s); y < Y1; y++) for (let x = Math.round(x0 * s); x < X1; x++) put(x, y, col); };
      const P = (x, y, col) => s === 1 ? put(Math.floor(x), Math.floor(y), col) : blk(x, y, x + 1, y + 1, col);
      const R = (x, y, ww, hh, col) => blk(x, y, x + ww, y + hh, col);
      const E = (cx, cy, rx, ry, col) => { for (let y = Math.floor((cy - ry) * s); y <= (cy + ry) * s; y++) for (let x = Math.floor((cx - rx) * s); x <= (cx + rx) * s; x++) if (((x + 0.5 - cx * s) / (rx * s)) ** 2 + ((y + 0.5 - cy * s) / (ry * s)) ** 2 <= 1) put(x, y, col); };
      const L = (x0, y0, x1, y1, col) => { const m = (Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1) * (s > 1 ? s * 2 : 1); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m; if (s === 1) put(Math.floor(x + 0.5), Math.floor(y + 0.5), col); else blk(x, y, x + 1, y + 1, col); } };
      const B = (sub, ox, oy) => { for (let y = 0; y < sub.h; y++) for (let x = 0; x < sub.w; x++) { const col = sub.g[y * sub.w + x]; if (col) put(ox * s + x, oy * s + y, col); } };   // a drawing inside a drawing
      // (round 2) soft shapes, evaluated at the drawing's own size so every curve steps cleanly: a rounded box, a polygon, a fat stroke
      const Q = (x, y, ww, hh, r, col) => { const X0 = Math.round(x * s), Y0 = Math.round(y * s), X1 = Math.round((x + ww) * s), Y1 = Math.round((y + hh) * s), rr = Math.min(r * s, (X1 - X0) / 2, (Y1 - Y0) / 2); for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) { const dx = Math.max(0, X0 + rr - (xx + 0.5), xx + 0.5 - (X1 - rr)), dy = Math.max(0, Y0 + rr - (yy + 0.5), yy + 0.5 - (Y1 - rr)); if (dx * dx + dy * dy <= rr * rr + 0.01) put(xx, yy, col); } };
      const T = (pts, col) => { let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const [px, py] of pts) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } for (let yy = Math.floor(y0 * s); yy < y1 * s; yy++) for (let xx = Math.floor(x0 * s); xx < x1 * s; xx++) { const X = (xx + 0.5) / s, Y = (yy + 0.5) / s; let inn = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inn = !inn; } if (inn) put(xx, yy, col); } };
      const K = (xa, ya, xb, yb, th, col) => { const r = th * s / 2, ax = xa * s, ay = ya * s, bx = xb * s, by = yb * s, vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1; for (let yy = Math.floor(Math.min(ay, by) - r); yy <= Math.max(ay, by) + r; yy++) for (let xx = Math.floor(Math.min(ax, bx) - r); xx <= Math.max(ax, bx) + r; xx++) { const u = Math.max(0, Math.min(1, ((xx + 0.5 - ax) * vx + (yy + 0.5 - ay) * vy) / l2)), dx = xx + 0.5 - ax - u * vx, dy = yy + 0.5 - ay - u * vy; if (dx * dx + dy * dy <= r * r) put(xx, yy, col); } };
      fn(P, R, E, L, B, Q, T, K);
      return { w: W2, h: H2, g, rim: rim || '#14141a', s };
    };
    const SILVER = '#d0d4dc', STEEL = '#a8aeba', DARK = '#3a3e48';
    const ART = {
      icecream: () => spr(18, 25, (P, R) => {
        R(1, 2, 16, 22, SILVER); for (let x = 1; x < 17; x += 2) P(x, 1, SILVER); R(1, 4, 16, 1, STEEL);
        R(3, 7, 12, 9, '#2a2a34'); R(4, 8, 4, 7, '#f4a0b4'); R(8, 8, 3, 7, '#fff2d8'); R(11, 8, 3, 7, '#7a4628'); R(4, 8, 10, 1, '#ffffff');
        R(3, 17, 12, 3, '#2a4a9a'); for (let x = 4; x < 14; x += 2) P(x, 18, '#e8ecf4'); R(4, 21, 7, 1, '#7a808c');
      }),
      tortilla: () => spr(24, 22, (P, R, E) => {
        E(12, 11, 11.5, 10.5, '#dcb878'); E(11.5, 10.5, 10, 9, '#ecd096'); E(11, 10, 8, 7, '#f2dca6'); E(9.5, 8, 4, 3, '#f8e8bc');
        for (const [x, y] of [[6, 6], [15, 5], [18, 12], [9, 14], [13, 9], [5, 13], [16, 17], [10, 18], [19, 7], [3, 9]]) { P(x, y, '#b8803e'); P(x + 1, y, '#cc9a58'); P(x, y + 1, '#d4ac6a'); }
      }),
      pen: () => spr(28, 6, (P, R) => {
        R(2, 1, 22, 3, SILVER); R(1, 2, 1, 2, STEEL); P(0, 2, DARK); for (let x = 4; x < 10; x += 2) R(x, 1, 1, 3, STEEL);
        R(23, 1, 4, 3, '#2a4a9a'); R(17, 0, 9, 1, '#2a4a9a'); R(13, 2, 6, 1, '#4a7ad8');
      }),
      spoon: () => spr(26, 8, (P, R, E) => { E(5, 4, 4.5, 3.5, SILVER); E(4.5, 3.5, 2, 1.5, '#f4f6fa'); R(9, 3, 14, 2, STEEL); E(23.5, 4, 2.5, 2, STEEL); }),
      sock: () => spr(17, 24, (P, R, E) => {
        R(3, 0, 9, 4, '#f4f4f6'); R(3, 1, 9, 1, '#d83a32'); R(3, 3, 9, 1, '#2a4a9a');
        R(3, 4, 9, 11, '#4a7ad8'); R(3, 14, 11, 6, '#4a7ad8'); E(5, 18.5, 2.5, 2.5, '#d83a32'); E(14, 17, 3, 3, '#d83a32'); R(3, 19, 9, 1, '#4a7ad8');
        for (let y = 5; y < 13; y += 2) P(6, y, '#3a68c4'); for (let y = 6; y < 13; y += 2) P(9, y, '#3a68c4');
      }),
      photo: () => spr(20, 19, (P, R, E) => {
        R(0, 0, 20, 19, '#f4f0e6'); R(2, 2, 16, 11, '#8ad4f4'); R(2, 9, 16, 4, '#5ab84a');
        E(15, 4.5, 1.5, 1.5, '#f8d848'); R(6, 3, 3, 1, '#d83a32'); R(5, 4, 5, 1, '#d83a32'); R(4, 5, 7, 1, '#d83a32'); R(5, 6, 5, 4, '#f4e8d0'); P(7, 8, '#8a6438'); P(7, 9, '#8a6438'); P(6, 7, '#8ad4f4');
        R(13, 8, 1, 3, '#8a6438'); E(13.5, 7, 2, 2, '#2e7a3a'); R(3, 15, 5, 1, '#4a7ad8'); R(9, 15, 6, 1, '#4a7ad8'); P(16, 14, '#d83a32');
      }),
      harmonica: () => spr(26, 10, (P, R) => {
        R(0, 0, 26, 3, SILVER); R(0, 3, 26, 4, '#9a6234'); for (let i = 0; i < 10; i++) R(3 + i * 2, 4, 1, 2, '#1a1012'); R(0, 7, 26, 3, STEEL);
        R(8, 1, 10, 1, STEEL); for (const [x, y] of [[1, 1], [24, 1], [1, 8], [24, 8]]) P(x, y, DARK);
      }),
      toothpaste: () => spr(27, 10, (P, R) => {
        for (let x = 5; x < 23; x++) { const h = 6 + Math.round((x - 5) / 17 * 3); R(x, Math.round(5 - h / 2), 1, h, '#f4f4f6'); }
        for (let x = 7; x < 20; x++) { P(x, 4, '#2a4a9a'); P(x, 5, '#2a4a9a'); } for (let x = 9; x < 13; x++) P(x, 3, '#d83a32');
        R(23, 0, 3, 10, SILVER); for (let y = 1; y < 10; y += 2) P(24, y, STEEL); R(1, 2, 3, 6, '#d83a32'); R(4, 3, 1, 4, STEEL); P(0, 4, '#ffffff'); P(0, 5, '#e8f4ff');
      }),
      watch: () => spr(14, 28, (P, R, E, L) => {
        R(4, 0, 6, 28, '#3a3a44'); for (const y of [21, 23, 25]) P(7, y, '#16161c'); R(3, 0, 8, 2, STEEL);
        E(7, 14, 6.5, 6.5, STEEL); E(7, 14, 5, 5, '#f6f8fc'); P(7, 10, DARK); P(11, 14, DARK); P(7, 18, DARK); P(3, 14, DARK);
        L(7, 14, 7, 11, '#16161c'); L(7, 14, 9, 15, '#16161c'); P(5, 16, '#d83a32'); R(13, 13, 1, 2, STEEL);
      }),
      water: () => spr(16, 15, (P, R, E) => { E(8, 7.5, 7.5, 7, '#7ac8f0'); E(8.5, 8.5, 5.5, 4.5, '#5ab0e4'); E(5, 4.5, 2, 1.5, '#f4fbff'); P(11, 11, '#bfe8ff'); P(12, 10, '#bfe8ff'); }, '#1e4a7a'),
      screwdriver: () => spr(28, 7, (P, R) => {
        R(0, 1, 11, 5, '#d83a32'); for (let x = 2; x < 10; x += 3) R(x, 1, 1, 5, '#9a1e1e'); R(11, 2, 2, 3, SILVER); R(13, 3, 12, 1, SILVER); R(25, 2, 2, 3, STEEL); P(27, 3, STEEL);
      }),
      notebook: () => spr(18, 22, (P, R, E) => {
        R(0, 0, 17, 22, '#2a4a9a'); R(17, 1, 1, 20, '#f4f0e6'); R(13, 0, 1, 22, '#16161c'); R(3, 4, 9, 5, '#f4f0e6'); R(4, 6, 7, 1, '#9aa2b0'); E(6, 15, 2.5, 2.5, '#f8d848'); P(6, 15, '#d83a32');
      }),
      coffee: () => spr(16, 23, (P, R) => {
        R(1, 5, 14, 17, SILVER); R(3, 11, 10, 9, '#6a3a1e'); R(3, 11, 10, 1, '#8a5a32'); R(3, 7, 10, 3, '#d83a32'); for (let x = 4; x < 12; x += 2) P(x, 8, '#f8e0d0');
        R(10, 0, 2, 6, '#f8d848'); R(9, 4, 4, 1, '#2a2a30');
      }),
      patch: () => spr(18, 18, (P, R, E) => {
        E(9, 9, 8.5, 8.5, '#f8d848'); E(9, 9, 7, 7, '#1a2a6a'); for (const [x, y] of [[5, 5], [12, 4], [13, 11], [4, 11], [6, 13]]) P(x, y, '#ffffff');
        R(8, 5, 2, 7, '#f4f4f6'); P(8, 4, '#d83a32'); P(9, 4, '#d83a32'); P(8, 3, '#d83a32'); for (const x of [7, 10]) { P(x, 10, '#d83a32'); P(x, 11, '#d83a32'); } P(8, 12, '#f8a040'); P(9, 12, '#f8a040'); P(8, 13, '#f8d848');
      }),
      duck: () => spr(20, 18, (P, R, E) => { E(9, 12.5, 8.5, 5, '#f8d848'); E(9, 14.5, 7, 2.6, '#e8b828'); P(1, 9, '#f8d848'); P(1, 10, '#f8d848'); P(2, 9, '#f8d848'); E(13, 6, 4.5, 4.5, '#f8d848'); E(12, 4.5, 2.2, 1.6, '#fff2a0'); R(17, 6, 3, 2, '#f08a20'); R(17, 8, 2, 1, '#c85a10'); P(14, 5, '#16161c'); P(14, 4, '#16161c'); P(15, 4, '#ffffff'); E(7, 11.5, 4, 2.2, '#e0a820'); E(6.5, 11, 2.5, 1.2, '#f0c838'); P(6, 9, '#fff2a0'); P(7, 9, '#fff2a0'); }),
      plant: () => spr(15, 22, (P, R, E, L) => {
        R(0, 4, 15, 18, '#d8ecf4'); R(0, 4, 15, 1, '#4a7ad8'); R(0, 5, 15, 1, '#9ac8e8'); R(1, 15, 13, 6, '#6a4a2a'); for (const x of [3, 7, 11]) P(x, 17, '#8a6438');
        L(7, 15, 7, 7, '#2e7a3a'); E(4.5, 8, 2.5, 1.5, '#5ab84a'); E(10, 9.5, 2.5, 1.5, '#5ab84a'); P(7, 6, '#7ad85a');
      }),
      moonrock: () => spr(16, 12, (P, R, E) => { E(8, 6, 7.5, 5.5, '#9a9a94'); E(5, 5, 1.6, 1.3, '#74746e'); E(10.5, 7.5, 2, 1.5, '#74746e'); E(11, 3, 1, 1, '#74746e'); P(3, 8, '#e8e8e0'); P(12, 5, '#c8c8c0'); }),
      // ---- more of the kit; k.c is the thing's own colour where it comes in several ----
      tube: k => spr(26, 9, (P, R) => { for (let x = 5; x < 22; x++) { const h = 6 + Math.round((x - 5) / 17 * 3); R(x, Math.round(4.5 - h / 2), 1, h, '#c8ccd4'); } R(8, 2, 10, 5, k.c); R(9, 3, 8, 1, '#f4f0e6'); for (let x = 22; x < 25; x++) R(x, 0, 1, 9, x === 23 ? STEEL : SILVER); R(1, 3, 4, 3, '#2a2a30'); }),
      drink: k => spr(16, 24, (P, R) => { R(1, 6, 14, 17, SILVER); R(1, 6, 14, 1, STEEL); R(3, 10, 10, 9, k.c); R(4, 11, 4, 2, '#f8f4e8'); for (let y = 0; y < 7; y++) P(11 - Math.floor(y / 3), y, '#f4f4f6'); P(9, 6, '#d83a32'); }),
      fruit: k => spr(16, 17, (P, R, E) => { E(8, 9.5, 7, 7, k.c); E(6, 7, 2.5, 2, '#ffffff'); if (k.v === 2) for (const [x, y] of [[5, 11], [10, 6], [11, 12], [7, 14]]) P(x, y, '#d8701a'); else { R(8, 1, 1, 3, '#6a4a2a'); E(10.5, 2.5, 2, 1, '#4aa83a'); } }),
      banana: () => spr(24, 12, (P, R, E, L) => { for (let x = 2; x < 22; x++) { const y = Math.round(3 + ((x - 12) / 10) ** 2 * -4 + 4); R(x, y, 1, 4, x < 4 || x > 19 ? '#c8b02a' : '#f8d848'); P(x, y + 3, '#d8a820'); } R(0, 5, 2, 2, '#5a4a1a'); R(22, 4, 2, 2, '#5a4a1a'); }),
      beans: k => spr(20, 18, (P, R, E) => { const C = k.v === 2 ? ['#c88a4a', '#a8703a', '#d8a060'] : k.v === 1 ? ['#e83a3a', '#f8d848', '#5ac84a', '#8a3ad8', '#f88ab0'] : ['#d83a32', '#f8d848', '#3a7ad8', '#4ab84a', '#f08a20', '#7a4a2a']; 
        [[4, 4], [10, 2], [15, 6], [6, 10], [12, 9], [16, 13], [3, 15], [9, 15]].forEach(([x, y], i) => { E(x, y, 2.2, 1.8, C[i % C.length]); P(x - 1, y - 1, '#ffffff'); }); }),
      biscuits: k => spr(24, 12, (P, R) => { R(0, 1, 24, 10, k.c); for (let x = 2; x < 22; x += 4) R(x, 0, 2, 12, '#d8b070'); R(0, 1, 2, 10, SILVER); R(22, 1, 2, 10, SILVER); R(6, 4, 12, 3, '#f4f0e6'); }),
      choc: k => spr(26, 10, (P, R) => { R(0, 0, 26, 10, '#5a3018'); for (let x = 3; x < 24; x += 5) R(x, 1, 1, 8, '#3a1e0e'); R(9, 0, 17, 10, k.c); R(12, 3, 10, 4, '#f4f0e6'); R(9, 0, 1, 10, SILVER); }),
      sauce: k => spr(10, 24, (P, R) => { R(3, 0, 4, 3, '#f4f4f6'); R(3, 3, 4, 4, k.c); R(1, 7, 8, 16, k.c); R(2, 11, 6, 6, '#f4f0e6'); R(3, 13, 4, 2, '#2a2a30'); R(2, 8, 1, 14, '#ffffff'); }),
      torch: k => spr(26, 10, (P, R, E, L, B, Q) => { Q(0, 2, 18, 6, 1.5, k.c); for (let x = 3; x < 15; x += 4) R(x, 2, 1, 6, tone(k.c, 'lo')); Q(8, 0.8, 3.5, 1.6, 0.6, '#ff8aa0'); Q(16.5, 0, 6.5, 10, 1.5, SILVER); E(24, 5, 1.5, 4, '#fff8c0'); }),
      scissors: k => spr(26, 16, (P, R, E, L, B, Q, T, K) => {
        // (round 2) chunky and open: two fat loops, short handles to the screw, two blades opening at 1:3
        E(4.5, 4, 4.2, 3.6, k.c); E(4.5, 4, 2, 1.6, null); E(4.5, 12, 4.2, 3.6, k.c); E(4.5, 12, 2, 1.6, null); K(7.5, 5.5, 11.5, 8, 2.6, k.c); K(7.5, 10.5, 11.5, 8, 2.6, k.c);
        T([[11, 6.6], [25.5, 1.6], [25.5, 3.4], [12.5, 9]], SILVER); T([[11, 9.4], [25.5, 14.4], [25.5, 12.6], [12.5, 7]], STEEL); E(12, 8, 1.5, 1.5, '#a8a4c8');
      }),
      tape: k => spr(18, 18, (P, R, E) => { E(9, 9, 8.5, 8.5, k.c); E(9, 9, 4, 4, '#c8a878'); E(9, 9, 2.6, 2.6, null); R(16, 9, 2, 7, k.c); for (const [x, y] of [[4, 5], [13, 12], [6, 14]]) P(x, y, '#ffffff'); }),
      spanner: k => spr(28, 10, (P, R, E) => { R(5, 3, 18, 4, STEEL); R(5, 3, 18, 1, SILVER); E(4, 5, 4, 4.5, SILVER); R(0, 4, 4, 2, null); if (k.v === 1) { R(23, 1, 4, 8, SILVER); R(25, 3, 3, 4, null); R(15, 3, 2, 4, DARK); } else { E(24, 5, 3.5, 4, SILVER); E(24, 5, 1.5, 1.5, null); } }),
      clipboard: k => spr(18, 24, (P, R) => { R(0, 1, 18, 23, '#dca274'); R(2, 4, 14, 18, '#f4f0e6'); R(6, 0, 6, 3, SILVER); if (k.v === 1) { for (const [x, y] of [[4, 7], [9, 6], [13, 10], [6, 13], [11, 16], [5, 19], [14, 18]]) P(x, y, '#5a7ad0'); } else for (let y = 7; y < 20; y += 3) { R(4, y, 2, 2, '#5a7ad0'); R(7, y, 7, 1, '#9aa2b0'); P(4, y, '#4aa04a'); } }),
      pencil: k => spr(28, 5, (P, R) => { R(4, 0, 20, 5, k.c); R(4, 2, 20, 1, '#ffffff'); R(24, 0, 2, 5, SILVER); R(26, 0, 2, 5, '#f08a9a'); for (let y = 0; y < 5; y++) { P(3, y, '#e8c890'); } P(2, 1, '#e8c890'); P(2, 2, '#e8c890'); P(2, 3, '#e8c890'); P(1, 2, '#2a2a30'); P(0, 2, '#2a2a30'); }),
      camera: k => spr(22, 16, (P, R, E, L, B, Q) => {
        // (round 2) coloured plastic (the black one a deep plum), the lens to one side so the body has room to smile
        const C = k.v === 1 ? '#6e6488' : k.c, band = k.v === 1 ? '#8a80a8' : '#aaa6c8';
        Q(2.5, 1.5, 7, 4, 1.2, C); Q(15, 2.4, 3.5, 2.2, 0.8, '#ff8aa0'); Q(0, 4, 22, 12, 2.5, C); R(0, 6, 22, 2, band);
        E(15, 10, 5.4, 5.4, '#8a86b0'); E(15, 10, 4, 4, '#7ab0e8'); E(15, 10, 2.2, 2.2, '#5a8ad0'); E(13.8, 8.8, 1.3, 1.3, '#f0f8ff');
      }),
      headphones: k => k.f === 2 ? spr(22, 17, (P, R, E, L, B, Q) => {
          // (round 3) an open earbud case: two round white buds sitting in a squat pebble of the thing's colour, a seam, a little light
          E(6, 5.5, 3.2, 3.2, '#fbf8ff'); E(16, 5.5, 3.2, 3.2, '#fbf8ff'); Q(0, 6, 22, 11, 4.5, k.c); R(1.5, 8.5, 19, 1, tone(k.c, 'hi')); R(10, 14.5, 2, 1, '#7af0a8'); })
        : spr(26, k.f === 1 ? 25 : 22, (P, R, E, L, B, Q, T, K) => {
          // (round 3) over-ear, chunky: a 3 px band, two big soft cups with pale cushions facing in;
          // the headset form has a fat mic boom
          E(13, 12, 12.4, 11.6, k.c); E(13, 12, 9.4, 8.6, null); R(0, 12, 26, 13, null); R(9, 0.6, 8, 1.2, tone(k.c, 'hi'));
          Q(0, 8.5, 10, 13.5, 4, k.c); Q(16, 8.5, 10, 13.5, 4, k.c); Q(8.6, 10.5, 2.2, 9.5, 1, '#f6eefa'); Q(15.2, 10.5, 2.2, 9.5, 1, '#f6eefa'); E(21, 15.2, 2.2, 2.2, '#f6eefa');
          if (k.f === 1) { K(4.5, 21, 10, 23, 2.2, '#c8c2de'); E(11.2, 23.2, 1.8, 1.5, k.c); }
        }),
      specs: k => spr(26, 10, (P, R, E) => { for (const cx of [6, 19]) { E(cx, 5, 5.5, 4.5, k.c); E(cx, 5, 4, 3, k.v === 2 ? '#8a7ac0' : '#c8e4f4'); P(cx - 2, 3, '#ffffff'); } R(11, 3, 3, 1, k.c); }),
      comb: k => spr(26, 8, (P, R) => { R(0, 0, 26, 3, k.c); for (let x = 1; x < 25; x += 3) R(x, 3, 1.8, 5, k.c); }),   // (round 3) fewer, fatter teeth
      bolt: k => k.v === 1 ? spr(18, 14, (P, R, E, L, B, Q) => { E(3.8, 5.5, 3.6, 4.8, SILVER); E(14.2, 5.5, 3.6, 4.8, SILVER); Q(5.5, 5.5, 7, 7.5, 2, STEEL); E(9, 9.2, 1.7, 1.7, null); })
        : spr(20, 14, (P, R, E, L, B, Q) => { R(5, 4, 13, 6, SILVER); for (let x = 7; x < 17; x += 2) R(x, 4, 1, 6, STEEL); Q(17, 4.5, 2, 5, 0.8, STEEL); Q(11, 2, 4, 10, 1, STEEL); R(12, 3, 1, 8, SILVER); Q(0, 1, 6.5, 12, 1.8, STEEL); R(1, 2.5, 1, 9, SILVER); }),
      cassette: k => spr(24, 16, (P, R, E, L, B, Q) => {
        // (round 3) coloured plastic, never black: the shell in the tape's colour (the plain one lilac), a big cream label with a stripe, a window with two reels
        const sh = k.v === 0 ? '#b4aedc' : k.c; Q(0, 0, 24, 16, 2.5, sh); Q(2, 1.5, 20, 8.5, 1.5, '#fbf6ea'); R(2, 2.6, 20, 1.6, k.v === 0 ? '#f08aa8' : '#ffd56b'); R(4, 6, 9, 1, '#d8cfe8');
        Q(6, 11, 12, 3.8, 1.5, '#ddd4f2'); E(9.2, 12.9, 1.6, 1.6, '#fbf6ea'); E(14.8, 12.9, 1.6, 1.6, '#fbf6ea'); }),
      teddy: k => spr(20, 22, (P, R, E, L, B, Q, T, K) => {
        // (round 2) a proper bear: round ears with pink insides, a big round head, a tummy patch, paw pads
        const C = k.v === 0 ? '#b07c52' : k.c, Lt = k.v === 1 ? '#fff4f6' : '#f6e2c8', In = k.v === 1 ? '#f8c4d4' : '#f0b8a0';
        E(4, 3.5, 3, 3, C); E(16, 3.5, 3, 3, C); E(4, 3.6, 1.5, 1.5, In); E(16, 3.6, 1.5, 1.5, In);
        E(10, 17, 6.5, 5, C); E(3.5, 14.5, 2.6, 3, C); E(16.5, 14.5, 2.6, 3, C);
        E(5.5, 20, 3, 2, C); E(14.5, 20, 3, 2, C); E(5.5, 20.2, 1.6, 1.1, Lt); E(14.5, 20.2, 1.6, 1.1, Lt); E(10, 17.5, 3.2, 2.8, Lt);
        E(10, 8, 7.5, 6.5, C);
        E(10, 10.3, 2.6, 1.8, Lt); P(9, 9, '#4a2a3a'); P(10, 9, '#4a2a3a'); P(7, 7, '#3a2030'); P(12, 7, '#3a2030');
      }),
      drawing: k => spr(22, 18, (P, R, E, L, B, Q, T) => { R(0, 0, 22, 18, '#f8f6f0'); if (k.v === 0) { T([[8.5, 13.5], [13.5, 13.5], [11, 17.6]], '#f8a020'); T([[9.6, 13.5], [12.4, 13.5], [11, 16]], '#f8d848'); T([[6.6, 8.5], [6.6, 13.8], [3.6, 14.6]], '#5a8ae8'); T([[15.4, 8.5], [15.4, 13.8], [18.4, 14.6]], '#5a8ae8');
          Q(6.5, 5.5, 9, 8.5, 2.5, '#e8505e'); T([[6.9, 6.2], [15.1, 6.2], [11, 0.8]], '#5a8ae8'); E(11, 8.6, 1.7, 1.7, '#9ad8f8'); E(3.5, 3.5, 2, 2, '#f8d848'); } else if (k.v === 1) { R(5, 9, 10, 7, '#d8a040'); for (let i = 0; i < 6; i++) R(4 + i, 9 - i, 12 - i * 2, 1, '#d83a32'); R(9, 12, 2, 4, '#5a3a1a'); E(18, 3, 2.5, 2.5, '#f8d848'); } else { E(11, 9, 6, 6, '#3a7ad8'); E(9, 7, 2.5, 2, '#4ab84a'); E(13, 11, 2, 2, '#4ab84a'); for (const [x, y] of [[2, 2], [19, 3], [3, 15], [18, 15]]) P(x, y, '#f8d848'); } }),
      letter: k => k.f === 1 ? spr(24, 22, (P, R, E, L) => { R(0, 8, 24, 14, k.c); L(0, 8, 12, 15, '#9aa0ac'); L(23, 8, 12, 15, '#9aa0ac'); R(3, 0, 17, 15, '#fbf8f0'); R(3, 7, 17, 1, '#e4dccc'); for (let y = 2; y < 14; y += 2) R(5, y, y === 2 ? 6 : 12 - (y % 6), 1, '#3a4a8a'); R(14, 12, 4, 1, '#d83a32'); })
        : spr(22, 15, (P, R, L) => { R(0, 0, 22, 15, k.c); if (k.v === 0) for (let x = 0; x < 22; x++) { P(x, 0, x % 4 < 2 ? '#e8707a' : '#7a8ae0'); P(x, 14, x % 4 < 2 ? '#e8707a' : '#7a8ae0'); } R(17, 2, 3, 4, '#d83a32'); R(4, 7, 9, 1, '#5a6070'); R(4, 9, 7, 1, '#5a6070'); }),
      book: k => k.f === 1 ? spr(28, 19, (P, R, E, L) => { R(0, 1, 28, 18, k.c); R(1, 0, 12, 16, '#f8f4e8'); R(15, 0, 12, 16, '#efe9da'); R(13, 0, 2, 18, '#1a1a20'); for (let y = 2; y < 14; y += 2) { R(3, y, 8 - (y % 4), 1, '#9aa2b0'); R(17, y, 8 - ((y + 2) % 4), 1, '#9aa2b0'); } R(0, 17, 28, 2, '#1a1a20'); R(20, 0, 2, 5, '#d83a32'); })
        : k.f === 2 ? spr(18, 25, (P, R, E, L) => { R(0, 0, 14, 23, k.c); R(14, 1, 3, 21, '#f4f0e6'); for (let y = 2; y < 22; y += 2) P(15, y, '#d8d0bc'); R(0, 0, 1, 23, '#1a1a20'); R(3, 5, 8, 2, '#f4f0e6'); R(3, 8, 6, 1, '#f4f0e6'); R(0, 15, 14, 3, '#1a1a20'); R(0, 16, 14, 1, '#f8d848'); for (let i = 0; i < 4; i++) R(13 - i, i, 1 + i, 1, '#f4f0e6'); R(6, 22, 2, 3, '#d83a32'); })
        : spr(16, 22, (P, R) => { R(0, 0, 15, 22, k.c); R(15, 1, 1, 20, '#f4f0e6'); R(0, 0, 2, 22, '#1a1a20'); R(4, 4, 8, 3, '#f4f0e6'); R(4, 15, 8, 1, '#f4f0e6'); }),
      chess: k => spr(16, 22, (P, R, E, L, B, Q, T, K) => {
        // (round 2) real pieces, chunky and squat: the knight a horse's head (ear, snout, a notched mane, the cut under the jaw), the rook a tower with three merlons
        const wh = k.v < 2, C = wh ? '#f6f2ea' : '#6c5e8a', M = wh ? '#ddd2ee' : '#8e7eb4', Dk = wh ? '#bcaed0' : '#4e4268';
        Q(1, 18.5, 14, 3.5, 1.5, C); Q(3, 16.5, 10, 2.5, 1, M);
        if (k.v % 2 === 0) {
          Q(11, 2.5, 4, 15, 2, M); Q(5, 7, 9.5, 10.5, 3.5, C); T([[1, 7.5], [6.5, 2], [12, 2], [12, 9.5], [1, 9.5]], C); Q(0, 6, 6.5, 6, 2.6, C);
          T([[6.5, 3], [9, -0.4], [11.5, 3]], C); T([[10.5, 2.5], [13.5, 2.5], [13.5, 6]], M); E(4.2, 14.4, 2.4, 2.6, null); P(1, 8, Dk); R(0.5, 10.2, 2.5, 0.6, Dk);
          P(7, 5, '#3a2e50'); P(7, 6, '#3a2e50');
        } else {
          Q(3.5, 8, 9, 9.5, 1.5, C); Q(2, 5, 12, 4, 1.5, C); for (const x of [2, 6.4, 10.8]) Q(x, 1.5, 3.2, 4.5, 1, C); R(3.5, 9, 9, 1, M);
          R(7.5, 11, 1, 3, Dk);
        }
      }),
      card: k => k.f === 1 ? (() => { const face = ART.card({ v: k.v, f: 0 }), back = k.v % 2 ? '#f08a9a' : '#7a9ae8'; return spr(22, 25, (P, R, E, L, B, Q, T) => {
          // (round 2) a second card behind, its back a soft colour with one white diamond
          Q(6, 0, 16, 22, 2.5, '#f8f6f0'); Q(7.5, 1.5, 13, 19, 1.5, back); T([[14, 7], [17.5, 10.5], [14, 14], [10.5, 10.5]], '#f8f6f0'); B(face, 0, 3); }); })()
        : spr(16, 22, (P, R, E, L, B, Q, T) => {
          // (round 2) one chubby pip in the middle of the card: a spade, a heart, a club, the joker's hat
          Q(0, 0, 16, 22, 2.5, '#f8f6f0'); const red = k.v % 2 === 1, C = red ? '#e8505e' : '#4a3f66';
          if (k.v === 0) { T([[8, 5.5], [13, 10.5], [3, 10.5]], C); E(5.6, 11.6, 2.9, 2.6, C); E(10.4, 11.6, 2.9, 2.6, C); R(7, 13, 2, 2.5, C); Q(5.5, 15, 5, 1.6, 0.8, C); }
          else if (k.v === 1) { E(5.5, 9, 2.8, 2.6, C); E(10.5, 9, 2.8, 2.6, C); T([[2.8, 9.4], [13.2, 9.4], [8, 14.6]], C); }
          else if (k.v === 2) { E(8, 7.6, 2.5, 2.4, C); E(5.2, 11.4, 2.5, 2.4, C); E(10.8, 11.4, 2.5, 2.4, C); E(8, 10.6, 1.6, 1.6, C); R(7.2, 11.5, 1.6, 3.5, C); Q(5.5, 14.6, 5, 1.6, 0.8, C); }
          else { T([[3.5, 13.8], [7, 13.8], [2, 7.5]], '#e8505e'); T([[6, 13.8], [10, 13.8], [8, 6.5]], '#7a9ae8'); T([[9, 13.8], [12.5, 13.8], [14, 7.5]], '#5ac87a'); for (const [x, y] of [[2, 7.5], [8, 6.5], [14, 7.5]]) E(x, y, 1.4, 1.4, '#f8c848'); Q(3, 13.5, 10, 2.5, 1, '#f8c848'); }
          if (k.v !== 3) { R(1.8, 1.8, 1.2, 2.4, C); R(13, 17.8, 1.2, 2.4, C); }
        }),
      yoyo: k => spr(14, 16, (P, R, E) => { E(7, 9, 6.5, 6.5, k.c); R(1, 9, 13, 1, tone(k.c, 'lo')); E(5, 7, 1.5, 1.5, '#ffffff'); R(7, 0, 1, 4, '#f4f0e6'); }),
      ball: k => spr(15, 15, (P, R, E, L, B, Q, T) => {
        // (round 3) calm two-colour balls: plain, polka dots, or a cream band round the middle
        E(7.5, 7.5, 7, 7, k.c);
        if (k.f === 1) { for (const [x, y, r] of [[3.6, 9.6, 1.5], [10.8, 4, 1.5], [11.2, 11.2, 1.3], [6.4, 3.2, 1]]) E(x, y, r, r, '#f8f2e6'); }
        else if (k.f === 2) { const a0 = Math.asin(-2 / 7), a1 = Math.asin(2 / 7), pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; pts.push([7.5 + 7 * Math.cos(a), 7.5 + 7 * Math.sin(a)]); } for (let i = 8; i >= 0; i--) { const a = a0 + (a1 - a0) * i / 8; pts.push([7.5 - 7 * Math.cos(a), 7.5 + 7 * Math.sin(a)]); } T(pts, '#f8f2e6'); }
        E(5, 4.2, 1.6, 1.2, '#ffffff'); }),
      brush: k => k.f === 1 ? spr(28, 7, (P, R) => { R(0, 2, 18, 4, k.c); R(1, 3, 14, 1, '#ffffff'); R(18, 3, 4, 2, k.c); R(22, 0, 6, 3, '#f8f8fa'); P(23, 0, '#d8e4f0'); P(25, 0, '#d8e4f0'); P(27, 0, '#d8e4f0'); R(22, 3, 6, 2, k.c); })
        : spr(28, 6, (P, R) => { R(0, 1, 20, 4, k.c); R(20, 2, 3, 2, k.c); R(23, 0, 5, 3, '#f8f8fa'); R(23, 3, 5, 2, k.c); R(4, 2, 10, 1, '#ffffff'); }),
      mask: k => spr(26, 10, (P, R, E) => { E(7, 5, 6.5, 4.5, k.c); E(19, 5, 6.5, 4.5, k.c); R(7, 2, 12, 6, k.c); R(0, 4, 2, 2, '#c8c0e0'); R(24, 4, 2, 2, '#c8c0e0'); for (const cx of [7, 19]) R(cx - 2, 4, 4, 1, '#fbf6ea'); }),   // (pass 3) the pick's plain stitched line on each side, never a face
      slipper: k => spr(25, 13, (P, R, E, L, B, Q) => {   // (round 3) a fluffy slipper side on: a puffy toe, an open heel with its pink lining, a pom-pom, a soft sole
        const tt = k.v === 2 ? '#e0606a' : k.c; Q(0.5, 6, 10, 4.5, 1.8, tt); R(1.5, 6, 8, 1.2, '#f8d0dc'); E(15.5, 9.5, 9, 7.5, tt); if (k.v === 2) for (const x of [11, 14.5, 18, 21.5]) R(x, 2.5, 1.4, 7.5, '#f08a88');
        E(21.5, 3.6, 2.4, 2.2, '#fbf4fa'); Q(0, 10, 25, 3, 1.5, '#d8b4cc'); }),
      bandage: k => spr(18, 16, (P, R, E, L, B, Q) => { if (k.v === 1) { R(0, 4, 18, 8, '#f0c8a0'); R(6, 4, 6, 8, '#f8f0e8'); for (const [x, y] of [[2, 6], [4, 9], [14, 7], [16, 9]]) P(x, y, '#c89a72'); }
        else { Q(1, 11, 11, 3.6, 1.2, '#f6f0e8'); Q(0.6, 13.6, 3, 2.4, 0.8, '#f08aa8'); Q(3, 1, 10.5, 12.5, 3, '#fbf8f2'); R(4.6, 1, 1, 12.5, '#f8c4d2'); R(10.4, 1, 1, 12.5, '#f8c4d2'); R(6.9, 2.6, 1.2, 3.4, '#f08aa8'); R(5.8, 3.7, 3.4, 1.2, '#f08aa8'); E(14, 7.25, 3.4, 6.25, '#f2eaf2'); E(14, 7.25, 2, 4, '#ddd2e6'); E(14, 7.25, 1, 2.2, '#f2eaf2'); } }),   // (round 3) a roll on its side
      glove: () => spr(19, 25, (P, R, E, L, B, Q) => {
        // (round 3) four rounded fingers with a crease between each, a thumb out to the side, the palm, a blue cuff
        for (let i = 0; i < 4; i++) Q(4 + i * 3.2, 0.5 + (i === 0 || i === 3 ? 1.2 : 0), 3.2, 10, 1.6, '#f6f4fa'); for (let i = 1; i < 4; i++) R(4 + i * 3.2, 3, 0.6, 6.5, '#d8d4ea');
        E(2.6, 12.5, 2.4, 3.8, '#f6f4fa'); Q(3.5, 7, 13.5, 11, 4, '#f6f4fa'); Q(3.5, 16.5, 13.5, 8.5, 2, '#6a94ea'); R(3.5, 18, 13.5, 1.4, '#a8c4f4'); R(9.4, 21, 2.2, 1.6, '#f06a7a'); }),
      seeds: k => spr(16, 22, (P, R, E, L, B, Q, T) => { R(0, 0, 16, 22, '#f4ecd8'); R(0, 0, 16, 3, k.c);   // (round 2) a sunflower, a radish with its leaves, a tomato with its green top
        if (k.v === 0) { for (let a = 0; a < 8; a++) E(8 + Math.cos(a * 0.785) * 3.4, 10 + Math.sin(a * 0.785) * 3.4, 1.7, 1.7, '#f8c828'); E(8, 10, 2.6, 2.6, '#a8703a'); R(7.3, 13.5, 1.4, 4, '#4aa04a'); }
        else if (k.v === 1) { E(6.3, 6.5, 1.5, 2.6, '#4aa04a'); E(9.7, 6.5, 1.5, 2.6, '#4aa04a'); E(8, 11.5, 3.8, 3.6, '#e8507a'); T([[5.2, 13], [10.8, 13], [8, 18]], '#e8507a'); }
        else { E(8, 12, 4.6, 4.2, '#e8483a'); T([[5.5, 7.6], [10.5, 7.6], [8, 9.6]], '#4aa04a'); R(7.4, 6.2, 1.2, 2, '#4aa04a'); }
        R(3, 19.5, 10, 1, '#c8b890'); }),
      testtube: k => spr(12, 24, (P, R, E, L, B, Q) => {
        // (round 2) a squat tube with a flared lip and a cork, the liquid with a lit top and two bubbles
        const GL = '#d4ecf6'; R(1.5, 3, 9, 15, GL); E(6, 17.5, 4.5, 4.5, GL); R(2.5, 9, 7, 8.5, k.c); E(6, 17.5, 3.5, 3.5, k.c); R(2.5, 9, 7, 1, '#ffffff');
        E(4.5, 13, 0.9, 0.9, '#ffffff'); E(7.5, 16, 0.7, 0.7, '#ffffff'); R(2.3, 3.5, 1, 5, '#ffffff'); Q(0.5, 2, 11, 2, 1, '#eef8fc'); Q(2.5, 0, 7, 3, 1, '#e8b080');
      }),
      record: () => spr(22, 22, (P, R, E) => { E(11, 11, 10.5, 10.5, '#c8901a'); E(11, 11, 9, 9, '#f2c444'); for (let r = 4; r < 9; r += 2) for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; P(11 + Math.cos(an) * r, 11 + Math.sin(an) * r, '#e0b030'); } E(11, 11, 3, 3, '#a87010'); E(11, 11, 1, 1, null); E(7, 6, 2, 1.5, '#fff8d0'); }),
      balance: () => spr(34, 23, (P, R, E, L, B, Q) => { R(16, 3, 2, 14, '#c8901a'); Q(9.5, 15.5, 15, 7.5, 2.5, '#dcae4a'); R(10.5, 15.5, 13, 1, '#f2d27a'); L(2, 4, 32, 2, '#f2c444'); L(2, 5, 32, 3, '#c8901a'); E(17, 3, 2, 2, '#fff0a0'); for (const [x0, y0] of [[3, 5], [31, 3]]) { L(x0, y0, x0 - 3, y0 + 9, '#a8a8b0'); L(x0, y0, x0 + 3, y0 + 9, '#a8a8b0'); E(x0, y0 + 10, 4.5, 1.6, '#e2b856'); R(x0 - 4, y0 + 10, 9, 1, '#a87a24'); } E(3, 13, 1.6, 1.2, '#d0d4dc'); }),
    };
    // prints' tiers, lowest first: the name's colour and its dimmed ground
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'] };
    const TIERS = ['Common', 'Core', 'Chase', 'Legend'];
    // ---------- this print's rolled capsule and kit (the roll block above) ----------
    const S0 = ProtoRolls.state(c, 20);
    const FLEW = ['', 'Flown Once', 'Flown Twice', 'Been Round the Moon'];
    const cabin = S0.cabin, view = S0.view, light = S0.light, n = S0.n;
    const lay = { pouchLeft: rnd() < 0.5, porthole: rnd(), railTop: rnd() < 0.5, panel: rnd() };
    let vs2 = (parseInt(c.hash.slice(18, 26), 16) ^ 0x6a09e667) >>> 0;
    const V = () => { vs2 = vs2 + 0x9e3779b9 | 0; let z = vs2 ^ vs2 >>> 16; z = Math.imul(z, 0x21f0aaad); z ^= z >>> 15; z = Math.imul(z, 0x735a2d97); z ^= z >>> 15; return (z >>> 0) / 4294967296; };
    // the polish pass (Nov 18): a stream of its own for the light and the camera, so the art varies smoothly with the hash
    let ws3 = (parseInt(c.hash.slice(50, 58), 16) ^ 0x3c6ef372) >>> 0;
    const W = () => { ws3 = ws3 + 0x9e3779b9 | 0; let z = ws3 ^ ws3 >>> 16; z = Math.imul(z, 0x21f0aaad); z ^= z >>> 15; z = Math.imul(z, 0x735a2d97); z ^= z >>> 15; return (z >>> 0) / 4294967296; };
    const LOOK = 'A';   // the direction: 'A' the lit cabin, 'B' lights down
    const LMP = LOOK === 'A' ? { keyR: 16, key: 0.3, bloom: 0.08, cap: 1.08, itemFloor: 0.5, glow: 0.16, railDim: 0.3, hrim: 0.4 } : { keyR: 14, key: 0.5, bloom: 0.1, cap: 1.3, itemFloor: 0.3, glow: 0.24, railDim: 0.5, hrim: 0.55 };   // the look's light levels
    const facing = S0.facing, great = facing === 'Great';
    // the camera (round 3): there is no up in weightlessness, so the whole cabin is turned a quarter at a time and sometimes seen
    // mirrored (quarter turns keep every pixel line crisp); how close we stand (a close-up of the hero, the middle of the cabin, or
    // far back down a long module with the hero small); how busy the walls are and how the things gather
    const ROT = (() => { const r = W(); return r < 0.34 ? 0 : r < 0.56 ? 1 : r < 0.78 ? 3 : 2; })(), FLIP = W() < 0.5;
    const DBG = c.dbg || null;   // the gallery tool (scratch only) can pick the shot and a hero's form; the site never sets it
    const SHOT = DBG && DBG.shot || (() => { const r = W(); return r < 0.3 ? 'close' : r < 0.74 ? 'mid' : 'far'; })(), shotK = W();
    const SBv = SHOT === 'far' ? 0.2 + shotK * 0.09 : SHOT === 'mid' ? 0.34 + W() * 0.1 : 0.42 + W() * 0.08;
    const CLUT = W(), GATHER = W() < 0.4 ? 0.12 + W() * 0.22 : 0, SPACE = 9 + W() * 15;
    const visitor = S0.visitor, GUEST = S0.GUEST, kit = S0.kit;
    for (const k of kit) { k.short = k.name.replace(/^(Freeze-Dried|Space) /, '').replace(/^(Packet|Bar|Tube|Roll|Bubble) of /, '').replace(/ (Pouch|on a Clipboard|from Home|in a Bag)$/, '').replace(/ \(.*\)$/, '').replace(/ (of|in) (a|the) .*$/, ''); while (k.short.length > 15 && k.short.includes(' ')) k.short = k.short.slice(k.short.indexOf(' ') + 1); k.title = (k.named ? '"' + k.named + '" ' : k.make ? k.make + ' ' : '') + (k.make ? k.name.replace('Freeze-Dried ', '') : k.name); k.sub = [k.mission ? 'from ' + k.mission : '', k.flew ? FLEW[k.flew] : ''].filter(Boolean).join(' · '); }
    // the forms (round 2): some kinds come in more than one form, picked from the hash, so two of the same kind can look different
    const NFORM = { book: 3, card: 2, ball: 3, brush: 2, headphones: 3, letter: 2 };
    kit.forEach((k, i) => { let v = (parseInt(c.hash.slice(26, 34), 16) ^ Math.imul(i + 7, 0x9e3779b9)) >>> 0; v = Math.imul(v ^ v >>> 15, 0x2c1b3c6d); v ^= v >>> 12; v = Math.imul(v, 0x297a2d39); v ^= v >>> 15; k.f = Math.floor((v >>> 0) / 4294967296 * (NFORM[k.art] || 1)); }); if (DBG && DBG.form != null) kit[S0.hero].f = DBG.form;
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    const LT = (() => {
      if (!leg) return null;
      const R = leg.R;
      if (leg.id === 0) {
        const spectrum = R.pick(['Ultraviolet Surge', 'Cyber Cyan', 'Plasma Overdrive']);
        const matrix = R.pick(['Perspective Vault', 'Hex Conduit', 'Circuit Lattice']);
        const arc = R.pick(['Tesla Tethers', 'Plasma Halo', 'Grid Overload']);
        c.trait('Arc Spectrum', spectrum); c.trait('Grid Matrix', matrix); c.trait('Arc Discharge', arc);
        return { spectrum, matrix, arc };
      }
      if (leg.id === 1) {
        const finish = R.pick(['Apollo Kapton', 'Rose Vermeil', 'Celestial Electrum']);
        const pattern = R.pick(['Crinkled Kapton', 'Astrolabe Rings', 'Starburst Filigree']);
        const dust = R.pick(['Solar Glints', 'Gold Leaf Motes', 'Eclipse Halo']);
        c.trait('Foil Finish', finish); c.trait('Foil Pattern', pattern); c.trait('Orbital Dust', dust);
        return { finish, pattern, dust };
      }
      const overlay = R.pick(['Target Lock', 'Radar Sweep', 'Oscilloscope Band']);
      const hud = R.pick(['Orbital Lock', 'Vector Grid', 'Thermal Echo']);
      const phosphor = R.pick(['Amber Terminal', 'Emerald Radar', 'Cobalt Oscilloscope']);
      c.trait('Phosphor', phosphor); c.trait('CRT Overlay', overlay); c.trait('Telemetry HUD', hud);
      return { phosphor, overlay, hud };
    })();

    // ---------- bake sixteen turns of each thing, lit from the top left after turning ----------
    const mk = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };
    const hex = s => parseInt(s.slice(1), 16);
    const shade = (s, d) => { const v = hex(s); return [v >> 16, v >> 8 & 255, v & 255].map(c2 => Math.max(0, Math.min(255, c2 + d))); };
    // OKLab / OKLCH, for building each cabin's colour as a lit ramp (palette skill: even L steps, the hue turning with the light)
    const s2l = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, l2s = v => Math.round(255 * Math.max(0, Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
    const toLch = s => { const n = hex(s), r = s2l(n >> 16), g = s2l(n >> 8 & 255), b = s2l(n & 255), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b), A2 = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * z, B2 = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * z; return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * z, Math.hypot(A2, B2), Math.atan2(B2, A2) * 180 / Math.PI]; };
    const lch = (L, C, h) => { const a2 = C * Math.cos(h * Math.PI / 180), b2 = C * Math.sin(h * Math.PI / 180), l = (L + 0.3963377774 * a2 + 0.2158037573 * b2) ** 3, m = (L - 0.1055613458 * a2 - 0.0638541728 * b2) ** 3, z = (L - 0.0894841775 * a2 - 1.2914855480 * b2) ** 3; return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * z, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * z, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * z].map(v => l2s(v).toString(16).padStart(2, '0')).join(''); };
    const hueTo = (h, to, k) => h + ((((to - h) % 360) + 540) % 360 - 180) * k;
    const NT = 4;   // a thing's poses: four quarter turns
    // the make, drawn on: a clear bag round it, a velcro patch, a spare tag, a test sticker, a signature, a clover
    function markMake(sp, k) {
      if (!k.make) return sp;
      const { w, h, g } = sp, S1 = sp.s || 1;
      const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y * w + x];
      let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      // marks are drawn in the drawing's own pixels (a block of S1 x S1 per mark pixel), anchored to its box
      const cx = x0 + Math.round((x1 - x0 + 1) / S1 * 0.5 - 0.5) * S1, cy = y0 + Math.round((y1 - y0 + 1) / S1 * 0.5 - 0.5) * S1, X1 = x1 + 1 - S1, Y1 = y1 + 1 - S1;
      const put = (x, y, col) => { for (let j = 0; j < S1; j++) for (let i = 0; i < S1; i++) if (filled(x + i, y + j)) g[(y + j) * w + x + i] = col; };
      const at = (ax, ay, dx, dy, col) => put(ax + dx * S1, ay + dy * S1, col);
      if (k.make === 'Vacuum-Packed') {
        // a clear bag: a soft pale margin round the thing, one flat tone (the outline goes round the bag)
        const m = 2 * S1, nw = w + m * 2, nh = h + m * 2, ng = new Array(nw * nh).fill(null);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) ng[(y + m) * nw + x + m] = g[y * w + x];
        for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { if (ng[y * nw + x]) continue; let near = false; for (let dy = -m; dy <= m && !near; dy++) for (let dx = -m; dx <= m; dx++) if (dx * dx + dy * dy <= m * m + 1 && filled(x - m + dx, y - m + dy)) { near = true; break; } if (near) ng[y * nw + x] = '#e6f0f8'; }
        return { w: nw, h: nh, g: ng, rim: sp.rim, s: S1, pad: m };
      }
      if (k.make === 'Velcro-Backed') for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) at(cx, cy, dx, dy, dy & 1 ? '#e8e8e0' : '#b8b8b0');
      if (k.make === 'Spare') { at(X1, y0, 0, 0, '#f8f4e8'); at(X1, y0, -1, 0, '#f8f4e8'); at(X1, y0, 0, 1, '#e8e0cc'); at(X1, y0, -1, 1, '#f8f4e8'); at(X1, y0, -2, 1, '#c8b890'); }
      if (k.make === 'Flight-Tested') { at(x0, Y1, 1, -1, '#4ac84a'); at(x0, Y1, 2, -1, '#4ac84a'); at(x0, Y1, 1, -2, '#ffffff'); at(x0, Y1, 2, -2, '#4ac84a'); }
      if (k.make === 'Signed') for (let q = 0; q < 6; q++) at(cx, cy, q - 3, q >> 1 & 1, '#3a4aa8');
      if (k.make === 'Lucky') { at(cx, cy, 1, -1, '#3aa83a'); at(cx, cy, 0, 0, '#3aa83a'); at(cx, cy, 2, 0, '#3aa83a'); at(cx, cy, 1, 1, '#2a7a2a'); at(cx, cy, 1, 2, '#2a7a2a'); }
      return sp;
    }
    // the hero (the variety pass): one of the best things, drawn big
    const HERO = kit[S0.hero] || kit[0];
    // ---- the cute pass: colour steps in OKLCH (a highlight warms, a shadow turns lilac, an outline is a deep shade of its own colour)
    const hx3 = a3 => '#' + a3.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
    const TONES = {};
    const tone = (col, kind) => {
      const key = col + kind; if (TONES[key]) return TONES[key];
      const [L, C, h] = toLch(col), nt = C < 0.03; let out;
      // (round 3) no black or slate things: a thing that comes in black is a soft plum plastic, a dark detail (a slot, a lens, a line)
      // a pale lilac, a deep colour (navy, chocolate, bottle green) lifted to a clear mid
      if (kind === 'soft') out = col === '#2a2a32' ? lch(0.52, 0.075, 302) : L < 0.5 && nt ? lch(0.64, 0.045, 295) : L < 0.5 ? lch(0.52 + (L - 0.25) * 0.3, Math.min(0.16, Math.max(C, 0.07)), h) : L > 0.96 && nt ? '#fbf8ff' : col;
      else if (kind === 'hi') out = lch(Math.min(0.97, L + 0.08), C * 0.92, nt ? 85 : hueTo(h, 85, 0.15));
      else if (kind === 'lo') out = lch(Math.max(0.4, L - 0.1), Math.min(0.2, C * 1.08 + 0.015), nt ? 290 : hueTo(h, 290, 0.2));
      else out = lch(Math.max(0.26, Math.min(0.31, L - 0.45)), Math.min(0.15, C * 1.1 + 0.05), nt ? 292 : hueTo(h, 292, 0.12));   // 'ol'
      return (TONES[key] = out);
    };
    const GLASSY = new Set([SILVER, STEEL, '#7ac8f0', '#d8ecf4']);
    // one lit drawing on a square: the base colours softened, a highlight on the top-left edge, a lilac shadow on the bottom-right
    const shadeGrid = (g, D) => {
      const has = (x, y) => x >= 0 && y >= 0 && x < D && y < D && g[y * D + x], o = new Array(D * D).fill(null);
      for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const c0 = g[y * D + x]; if (!c0) continue; const col = tone(c0, 'soft');
        o[y * D + x] = GLASSY.has(c0) && !has(x - 1, y - 1) && (!has(x, y - 1) !== !has(x - 1, y)) ? '#ffffff' : !has(x, y - 1) || !has(x - 1, y) ? tone(col, 'hi') : !has(x, y + 1) || !has(x + 1, y) ? tone(col, 'lo') : col; }
      return o;
    };
    // a quarter turn clockwise, and a mirror (exact: every pixel moves whole, nothing is resampled)
    const rotCW = (g, D) => { const o = new Array(D * D); for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) o[x * D + (D - 1 - y)] = g[y * D + x]; return o; };
    const flipH = (g, D) => { const o = new Array(D * D); for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) o[y * D + (D - 1 - x)] = g[y * D + x]; return o; };
    // a drawing set in the middle of an even square, room for its outline all round
    const square = sp => { const D = (Math.max(sp.w, sp.h) + 4 + 1) & ~1, ox = (D - sp.w) >> 1, oy = (D - sp.h) >> 1, g = new Array(D * D).fill(null); for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) g[(y + oy) * D + x + ox] = sp.g[y * sp.w + x]; return { g, D, ox, oy }; };
    // a drawing made into a frame: its 1 px outline (4-neighbour, so corners stay round), its tinted shadow, and its outline pixels
    // with the way each faces, for the window's light to catch
    const bake = (g, D, rim) => {
      const v = mk(D, D), vg = v.getContext('2d', leg ? { willReadFrequently: true } : undefined), img = vg.createImageData(D, D), u = img.data, fill = g.map(Boolean), mask = fill.slice();
      const sv = mk(D, D), sg = sv.getContext('2d', leg ? { willReadFrequently: true } : undefined), simg = sg.createImageData(D, D), R = D / 2;
      const has = (a2, b2) => a2 >= 0 && b2 >= 0 && a2 < D && b2 < D && fill[b2 * D + a2];
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
        const i = y * D + x; let col = g[i];
        if (!col && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) { col = rim ? rim : tone((has(x + 1, y) && g[i + 1]) || (has(x, y + 1) && g[i + D]) || (has(x - 1, y) && g[i - 1]) || g[i - D], 'ol'); mask[i] = true; }
        if (!col) continue;
        const n2 = hex(col); u[i * 4] = n2 >> 16; u[i * 4 + 1] = n2 >> 8 & 255; u[i * 4 + 2] = n2 & 255; u[i * 4 + 3] = 255;
        simg.data[i * 4] = 92; simg.data[i * 4 + 1] = 70; simg.data[i * 4 + 2] = 150; simg.data[i * 4 + 3] = 84;   // a lilac shadow, never grey
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      vg.putImageData(img, 0, 0); sg.putImageData(simg, 0, 0);
      const rimPx = []; for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const i = y * D + x; if (!mask[i] || fill[i]) continue; const nx = x + 0.5 - R, ny = y + 0.5 - R, nl = Math.hypot(nx, ny) || 1; rimPx.push(x, y, nx / nl, ny / nl); }
      return { img: v, sh: sv, D, R, mask, rimPx, bx0: x0 - R, by0: y0 - R, bx1: x1 + 1 - R, by1: y1 + 1 - R };
    };
    // ---- (pass 3, "faces only on creatures") the critters' face book. Objects carry no face at all: they are cute through shape,
    // colour and a soft shine. A critter wears the mid face (2x3 eyes, 2x1 cheeks) or, on a small head, the small one (2x2 eyes).
    // Eyes are a deep shade (plum, navy, cocoa or berry), never black; catch-lights top left.
    // Patterns: X eye, W white, I iris, H heart pink, Y star light, T tongue, B blush
    const FV2 = {
      mid: { id: 'mid', w: 13, h: 5, ex: [2, 9], ew: 2, eh: 3, cx: [0, 11], cy: 3, cw: 2, ch: 1, mx: 6, my: 3 },
      small: { id: 'small', w: 11, h: 4, ex: [1, 8], ew: 2, eh: 2, cx: [-1, 10], cy: 2, cw: 2, ch: 1, mx: 5, my: 2 } };
    const EYEP = {
      mid: { dot: ['WX', 'XX', 'XX'], closed: [0, 1, 'XX'], happy: { L: [0, 1, '.X.', 'X.X'], R: [-1, 1, '.X.', 'X.X'] }, anime: ['XX', 'WI', 'II'],
        star: [-1, 0, '.X.', 'XYX', '.X.'], heart: [-1, 0, 'H.H', 'HHH', '.H.'], sleepy: { L: [-1, 2, 'XXX'], R: [0, 2, 'XXX'] }, content: { L: [-1, 1, 'X.X', '.X.'], R: [0, 1, 'X.X', '.X.'] },
        squint: { L: [0, 0, 'X.', '.X', 'X.'], R: [0, 0, '.X', 'X.', '.X'] }, amazed: ['WW', 'XX', 'XX'] },
      small: { dot: ['WX', 'XX'], closed: [0, 1, 'XX'], happy: { L: [0, 0, '.X.', 'X.X'], R: [-1, 0, '.X.', 'X.X'] }, anime: ['XX', 'IW'],
        star: { L: [0, -1, '.X.', 'XYX', '.X.'], R: [-1, -1, '.X.', 'XYX', '.X.'] }, heart: { L: [0, -1, 'H.H', 'HHH', '.H.'], R: [-1, -1, 'H.H', 'HHH', '.H.'] }, sleepy: [0, 1, 'XX'],
        content: { L: [0, 0, 'X.X', '.X.'], R: [-1, 0, 'X.X', '.X.'] }, squint: { L: [0, -1, 'X.', '.X', 'X.'], R: [0, -1, '.X', 'X.', '.X'] }, amazed: ['WX', 'XX'] } };
    const MOUTHP = {
      mid: { v: [-1, 0, 'X.X', '.X.'], w: [-2, 0, 'X.X.X', '.X.X.'], o: [-1, 0, '.X.', 'X.X', '.X.'], D: [-1, 0, 'XXX', 'XTX', '.X.'], flat: [-1, 1, 'XXX'],
        blep: [-1, 0, 'XXX', '.T.'], n: [-1, 0, '.X.', 'X.X'], dot: [0, 1, 'X'] },
      small: { v: [-1, 0, 'X.X', '.X.'], w: [-1, 0, 'X.X', '.X.'], o: [-1, 0, '.X.', 'X.X', '.X.'], D: [-1, 0, 'XXX', '.T.'], flat: [-1, 1, 'XXX'], blep: [-1, 0, 'XXX', '..T'],
        n: [-1, 0, '.X.', 'X.X'], dot: [0, 1, 'X'] } };
    const CHEEKP = {
      mid: { oval: { L: [0, 0, 'BB'], R: [0, 0, 'BB'] }, heavy: { L: [-1, 0, 'BBB'], R: [0, 0, 'BBB'] }, lines: { L: [-1, 0, '.B.B', 'B.B.'], R: [-1, 0, '.B.B', 'B.B.'] } },
      small: { oval: { L: [0, 0, 'BB'], R: [0, 0, 'BB'] }, heavy: { L: [-1, 0, 'BBB'], R: [0, 0, 'BBB'] }, lines: { L: [0, 0, '.B', 'B.'], R: [0, 0, '.B', 'B.'] } } };
    // the resting faces: [eyes, mouth, cheeks]. Weighted calm: mostly plain dot eyes or closed happy ones; the sparkly, starry and
    // heart eyes only now and then. The small face only draws what reads at its size
    const FACEBOOK = { smile: ['dot', 'v', 'oval'], content: ['content', 'v', 'heavy'], joy: ['happy', 'v', 'oval'], cat: ['dot', 'w', 'lines'], calm: ['dot', 'dot', 'none'],
      amazed: ['amazed', 'o', 'oval'], grin: ['dot', 'D', 'oval'], wink: ['wink', 'v', 'oval'], blep: ['dot', 'blep', 'oval'], pout: ['squint', 'n', 'heavy'],
      shiny: ['anime', 'v', 'oval'], starry: ['star', 'w', 'oval'], lovey: ['heart', 'v', 'oval'], sleepy: ['sleepy', 'flat', 'oval'] };
    const FACEW = [['smile', 20], ['content', 15], ['joy', 13], ['calm', 11], ['cat', 9], ['amazed', 6], ['grin', 5], ['wink', 5], ['blep', 5], ['pout', 3], ['shiny', 4], ['starry', 2], ['lovey', 2]];
    const SMALLOK = ['smile', 'content', 'joy', 'calm', 'amazed', 'wink', 'pout'];
    const EYECOLS = [[0.28, 0.1, 335], [0.27, 0.11, 268], [0.29, 0.07, 48], [0.3, 0.12, 8]], IRIS = ['#2a9fb4', '#8a5ad8', '#e0508a', '#3a8ad8'];
    // one face onto a drawing: p(x, y, col) paints relative to the face's top-left; st: rest, blink, happyA/B/C (a tap), nap,
    // munchA/B (nibbling, eyes shut in bliss)
    const faceDraw = (p, F, fc, st, pal) => {
      const small = F.id === 'small';
      let [eyes, mouth, cheek] = FACEBOOK[fc.id] || FACEBOOK.smile;
      if (fc.cheek) cheek = fc.cheek;
      const open = { dot: 1, anime: 1, star: 1, heart: 1, amazed: 1, wink: 1 };
      if (st === 'blink') { if (open[eyes]) eyes = eyes === 'wink' ? 'winkc' : 'closed'; }
      else if (st === 'happyA') { eyes = 'happy'; mouth = 'D'; } else if (st === 'happyB') { eyes = 'content'; mouth = 'D'; } else if (st === 'happyC') { eyes = 'happy'; mouth = 'v'; cheek = 'heavy'; }
      else if (st === 'nap') { eyes = 'sleepy'; mouth = small ? 'flat' : 'o'; }
      else if (st === 'munchA' || st === 'munchB') { eyes = 'content'; mouth = st === 'munchA' ? 'flat' : 'o'; }
      if (cheek === 'none' && st !== 'rest' && st !== 'blink') cheek = 'oval';
      const E = EYEP[F.id], col = ch => ch === 'X' ? pal.E : ch === 'W' ? '#ffffff' : ch === 'I' ? pal.I : ch === 'H' ? '#ee3c78' : ch === 'Y' ? '#fff3a0' : ch === 'T' ? '#ff7a9c' : ch === 'B' ? pal.B : null;
      const stamp = (pt, x0, y0) => { let ox = 0, oy = 0, rows = pt; if (typeof pt[0] === 'number') { ox = pt[0]; oy = pt[1]; rows = pt.slice(2); } rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const cc = col(r[i]); if (cc) p(x0 + ox + i, y0 + oy + j, cc); } }); };
      const side = (tab, k, e) => { const t2 = tab[k]; return t2 && t2.L ? t2[e ? 'R' : 'L'] : t2; };
      F.ex.forEach((x0, e) => { let ek = eyes; if (eyes === 'wink') ek = e ? 'happy' : 'dot'; if (eyes === 'winkc') ek = e ? 'happy' : 'closed'; stamp(side(E, ek, e), x0, 0); });
      const ck = CHEEKP[F.id][cheek]; if (ck) F.cx.forEach((x0, e) => stamp(ck[e ? 'R' : 'L'], x0, F.cy));
      stamp(MOUTHP[F.id][mouth] || MOUTHP[F.id].v, F.mx, F.my);
    };
    // the face's colours, from what it sits on: the eyes in the chosen deep shade, cheeks soft pink (a deeper rose on pink)
    const facePal = (mode, fc) => {
      const [L, C, h] = toLch(mode), hh = ((h % 360) + 360) % 360, pinkish = C > 0.05 && (hh > 320 || hh < 40), ec = EYECOLS[fc.eye || 0];
      return { E: lch(L < 0.6 ? ec[0] - 0.03 : ec[0], ec[1], ec[2]), I: IRIS[fc.iris || 0], B: pinkish ? lch(Math.max(0.58, L - 0.13), 0.15, 8) : lch(Math.min(0.84, Math.max(0.74, L - 0.06)), 0.11, 2) };
    };
    // round and squat (round 2): a convex corner where two straight edges meet is rounded off to a quarter circle of radius r
    const roundCorners = (sp, r) => {
      const { w, h, g } = sp, has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y * w + x], cut = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!has(x, y)) continue;
        for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          if (has(x - dx, y) || has(x, y - dy)) continue;
          let ok = true; for (let i = 0; i <= r && ok; i++) ok = has(x + dx * i, y) && !has(x + dx * i, y - dy) && has(x, y + dy * i) && !has(x - dx, y + dy * i);
          if (!ok) continue;
          for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) if ((r - i - 0.5) ** 2 + (r - j - 0.5) ** 2 > r * r) cut.push((y + dy * j) * w + x + dx * i);
        }
      }
      for (const i of cut) g[i] = null;
      return sp;
    };
    // a soft rounded shine near the top left of the thing's main colour (a 3-4 px pale arc)
    const shineOn = (g, D, fp, s) => {
      let x0 = D, y0 = D, x1 = 0, y1 = 0; for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) if (g[y * D + x]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const pat = s >= 3 ? [[1, 0], [2, 0], [0, 1], [1, 1], [0, 2]] : [[1, 0], [0, 1], [1, 1]], bw = 4, bh = 4;
      for (let k2 = 0; k2 < 30; k2++) for (let j = 0; j <= k2; j++) {
        const x = x0 + 2 + j, y = y0 + 2 + k2 - j; if (x + bw > x1 || y + bh > y1) continue;
        if (fp && x + bw > fp.x - 3 && x < fp.x + fp.F.w + 3 && y + bh > fp.y - 3 && y < fp.y + fp.F.h + 3) continue;
        const c0 = g[y * D + x]; let ok = !!c0; for (let jj = -1; jj < bh && ok; jj++) for (let ii = -1; ii < bw; ii++) if (g[(y + jj) * D + x + ii] !== c0) { ok = false; break; }
        if (!ok) continue;
        const [L, C, h] = toLch(c0); if (L > 0.93) return g;
        const col = lch(Math.min(0.98, L + 0.16 + (1 - L) * 0.3), C * 0.5, h);
        for (const [i, jj] of pat) g[(y + jj) * D + x + i] = col;
        return g;
      }
      return g;
    };
    // ---- (pass 3) the cute dealer, on the companion's own art-only stream off the hash: the picture's one charm (most prints have
    // none) and the critters' faces. "Cute without trying too hard": the cabin, the hero and the light carry the picture
    let xs4 = (parseInt(c.hash.slice(10, 18), 16) ^ 0x510e527f) >>> 0;
    const X = () => { xs4 = xs4 + 0x9e3779b9 | 0; let z = xs4 ^ xs4 >>> 16; z = Math.imul(z, 0x21f0aaad); z ^= z >>> 15; z = Math.imul(z, 0x735a2d97); z ^= z >>> 15; return (z >>> 0) / 4294967296; };
    const xpick = a => a[Math.floor(X() * a.length)];
    const xw = t => { let s = 0; for (const e of t) s += e[1]; let v = X() * s; for (const e of t) if ((v -= e[1]) < 0) return e[0]; return t[0][0]; };
    const faceDeal = (not, ok) => { const pool = FACEW.filter(e => !not.includes(e[0]) && (!ok || ok.includes(e[0]))); return { id: xw(pool), eye: Math.floor(X() * 4), iris: Math.floor(X() * 4), cheek: X() < 0.2 ? xpick(['oval', 'none', 'lines']) : null }; };
    const CUTE = (() => { const motif = X() < 0.24 ? xpick(['bubble', 'bubble', 'star', 'sparkle', 'note']) : null; return { motif, ph: X() * 6 }; })();
    // a little soft shape (a critter's arm nub) on a grid with its own outline where it lies over the drawing
    const mini = (D, fn) => { const g = new Array(D * D).fill(null), P2 = (x, y, col) => { if (x >= 0 && y >= 0 && x < D && y < D) g[y * D + x] = col; };
      const E2 = (cx, cy, rx, ry, col) => { for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) g[y * D + x] = col; };
      fn(P2, E2); return { g: shadeGrid(g, D), D }; };
    const overlay = (g, D, m, x0, y0) => {
      const has = (x, y) => x >= 0 && y >= 0 && x < m.D && y < m.D && m.g[y * m.D + x];
      for (let y = -1; y <= m.D; y++) for (let x = -1; x <= m.D; x++) {
        const X2 = x0 + x, Y2 = y0 + y; if (X2 < 0 || Y2 < 0 || X2 >= D || Y2 >= D) continue;
        if (has(x, y)) { g[Y2 * D + X2] = m.g[y * m.D + x]; continue; }
        const nb = has(x + 1, y) || has(x - 1, y) || has(x, y + 1) || has(x, y - 1); if (nb && g[Y2 * D + X2]) g[Y2 * D + X2] = tone(nb, 'ol');
      }
    };
    const STAR5 = ['..X..', '.XXX.', 'XXXXX', '.XXX.', '.X.X.'];
    const FOOD = ['tortilla', 'banana', 'beans', 'choc', 'fruit'];   // heroes a critter may sit on and nibble
    for (const k of kit) {
      const isH = k === HERO;
      // (round 2) the hero is drawn bigger: at a whole size picked by the shot, so in the middle shot it spans about half the
      // picture (a close-up more, far back at least 30 px); the others at one pixel to the pixel
      const sp1 = ART[k.art](k), mxd = Math.max(sp1.w, sp1.h), eff = mxd * 0.75 + Math.min(sp1.w, sp1.h) * 0.25;   // thin things are drawn a size up
      let s = 1;
      if (isH) { const want = G * (SHOT === 'close' ? 0.62 : SHOT === 'mid' ? 0.5 : 0.36) + shotK * 4; s = Math.max(2, Math.min(4, Math.round(want / eff))); while (s > 2 && mxd * s > G * 0.72) s--; SPS = s; HEROD = true; }
      const sp = markMake(isH ? roundCorners(ART[k.art](k), s >= 3 ? 4 : 3) : sp1, k); SPS = 1; HEROD = false;
      k.sc = s;
      k.fr = [];
      if (!isH) {
        // the others tumble a quarter turn at a time: four exact poses
        const sq = square(sp); let g = sq.g;
        for (let r = 0; r < 4; r++) { k.fr.push(bake(shadeGrid(g, sq.D), sq.D, sp.rim !== '#14141a' ? tone(sp.rim, 'soft') : null)); g = rotCW(g, sq.D); }
      } else {
        // the hero stays upright on the picture whatever way the camera is turned: it is drawn turned back against the camera's turn.
        // (pass 3) No face: it is cute through its chunky rounded shape, its candy colour and a soft shine
        const sq = square(sp), lit = shadeGrid(sq.g, sq.D);
        shineOn(lit, sq.D, null, s);
        // its outline on the picture (upright), for the critters that sit on it or peek over its top
        { const D2 = sq.D, top = new Array(D2).fill(1e9); let ux0 = D2, ux1 = 0, uy0 = D2, uy1 = 0;
          for (let y = 0; y < D2; y++) for (let x = 0; x < D2; x++) if (lit[y * D2 + x]) { top[x] = Math.min(top[x], y); ux0 = Math.min(ux0, x); ux1 = Math.max(ux1, x); uy0 = Math.min(uy0, y); uy1 = Math.max(uy1, y); }
          k.up = { top, x0: ux0, x1: ux1, y0: uy0, y1: uy1 }; }
        let g = lit.slice();
        for (let r = 0; r < (4 - ROT) % 4; r++) g = rotCW(g, sq.D);
        if (FLIP) g = flipH(g, sq.D);
        k.fr.push(bake(g, sq.D, sp.rim !== '#14141a' ? tone(sp.rim, 'soft') : null));
      }
      k.r = (sp.w + sp.h) / 4 * 0.8; k.rb = Math.max(sp.w, sp.h) * 0.42 + 1;   // (round 3) rb: its room in the bunch, so the bunch is tidy (each thing mostly in view)
    }
    // ---------- (pass 3) the cabin's own critter cast ----------
    // Eight little zero-g animals (an axolotl, an octopus, a jellyfish, a sea otter, a pup in a bubble helmet, a water bear, a sea
    // turtle and a moon bunny), each in three colour morphs, drawn upright on the picture one pixel to the pixel with a face from the
    // face book. Quiet company, found rather than shown: on about half the prints (none ~50%, one ~40%, two ~10%), doing calm things:
    // sitting on the hero, napping, peeking over it, nibbling at a food hero, or just drifting. A drifter turns slowly over now and
    // then, a quarter turn at a time, as anything does in zero g (tap one and it cheers and rolls over)
    const SPECIES = ['axolotl', 'octopus', 'jelly', 'otter', 'pup', 'waterbear', 'turtle', 'moonbun'];
    const MORPHS = { axolotl: [['#ffc4d8', '#ff86b0'], ['#dccbfa', '#a98af0'], ['#ffe2b4', '#ffa070']], octopus: [['#ffb0a0', '#ffd8cc'], ['#cdb4fa', '#e8dcff'], ['#a8d8ff', '#d8eeff']],
      jelly: [['#ffd0ee', '#ff9ad4'], ['#c4eeff', '#86ccf4'], ['#fff0b0', '#ffc86a']], otter: [['#6e4e3c', '#f2e2cc'], ['#8e6c56', '#fff0dc'], ['#62587a', '#ece4f6']],
      pup: [['#f0c890', '#c8905a'], ['#fff4e6', '#c89a78'], ['#d8c0a8', '#9a7a62']], waterbear: [['#bfe8c8', '#e2f6e6'], ['#ffd2b8', '#fff0e4'], ['#dccdf6', '#f2ecff']],
      turtle: [['#5eb48c', '#cdeeb8'], ['#c4945e', '#d8eeb4'], ['#6f9fd4', '#cfeee0']], moonbun: [['#fbf6ff', '#ffc4dc'], ['#fff0d8', '#ffb8c8'], ['#e6dcff', '#ffc8e8']] };
    const SUITS = ['#f4f2ff', '#ffe4ee', '#e2f4ff'];
    const CD = 28, CO = 2;   // a critter's square, and the margin round its 24 px drawing for arms and props
    // one critter drawing: its body, then its face, then its arms for the pose; returns the grid and where its face and chin are
    const critDraw = (cr, pose, st, af) => {
      const [A, B] = MORPHS[cr.sp][cr.m], g = new Array(CD * CD).fill(null), P2 = (x, y, col) => { x += CO; y += CO; if (x >= 0 && y >= 0 && x < CD && y < CD) g[y * CD + x] = col; };
      const E2 = (cx, cy, rx, ry, col, ymax) => { for (let y = 0; y < CD; y++) for (let x = 0; x < CD; x++) if ((ymax == null || y - CO < ymax) && ((x - CO + 0.5 - cx) / rx) ** 2 + ((y - CO + 0.5 - cy) / ry) ** 2 <= 1) g[y * CD + x] = col; };
      const R2 = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P2(x + i, y + j, col); };
      let F = FV2.mid, fx = 6, fy = 9, sh = [[7, 17], [17, 17]], arm = A, chin = 15, fb = A, post = [];
      const sp = cr.sp;
      if (sp === 'axolotl') { E2(17.5, 18.5, 4, 1.8, A); E2(12, 17.5, 5, 3.6, A); E2(9, 21, 1.5, 1.2, A); E2(15, 21, 1.5, 1.2, A); for (const s of [1, -1]) { const X0 = x => s > 0 ? x : 24 - x; E2(X0(3.2), 7.6, 1.7, 1.3, B); E2(X0(2.4), 10.6, 1.8, 1.3, B); E2(X0(3.2), 13.6, 1.7, 1.3, B); } E2(12, 11, 8, 5.6, A); E2(12, 18.4, 2.6, 1.8, tone(A, 'hi')); chin = 16; }
      else if (sp === 'octopus') { for (const [x, d] of [[6, -1], [10, -1], [14, 1], [18, 1]]) { E2(x, 17, 1.5, 3.2, A); E2(x + d, 20, 1.5, 1.1, A); } E2(12, 9.5, 7.5, 7, A); E2(8, 5.6, 1.3, 1.1, B); E2(15.6, 4.6, 1.6, 1.2, B); E2(17.4, 7.2, 1, 1, B); sh = [[5, 14], [19, 14]]; chin = 15; }
      else if (sp === 'jelly') { for (const x of [6, 11, 16]) for (let y = 13; y < 22; y++) R2(x + (Math.floor(y / 3) % 2), y, 2, 1, B); E2(12, 10.5, 8.6, 7.5, A, 13); for (let x = 4; x <= 19; x += 3) E2(x + 1, 13, 1.6, 1.2, A); fy = 7; sh = [[4, 12], [20, 12]]; chin = 13; }
      else if (sp === 'otter') {
        // (fix round) a sea otter, never a teddy: a pale round head with tiny ears low on its sides and whiskers, a sleek darker body,
        // webbed feet and a long tail that curls up beside it
        E2(18.4, 21.6, 2.8, 1.4, A); E2(20.6, 19.4, 1.3, 2.4, A); E2(9.4, 22.8, 1.7, 1, A); E2(14.6, 22.8, 1.7, 1, A); E2(12, 18.2, 5.4, 4.9, A);
        E2(4.4, 9, 1.3, 1.3, A); E2(19.6, 9, 1.3, 1.3, A); E2(12, 10.4, 8.2, 6.6, B);
        post = [[5, 12], [6, 12], [6, 14], [7, 14], [17, 12], [18, 12], [16, 14], [17, 14]].map(([x, y]) => [x, y, tone(A, 'lo')]);
        fy = 8; fb = B; chin = 16; }
      else if (sp === 'pup') { const S2 = SUITS[cr.m]; E2(12, 20.5, 5.5, 3, S2); E2(12, 11, 9, 8.6, '#dff3ff'); E2(6.2, 12, 1.8, 3, B); E2(17.8, 12, 1.8, 3, B); E2(12, 12, 6, 5, A); E2(6.4, 12.6, 1.6, 2.6, B); E2(17.6, 12.6, 1.6, 2.6, B); E2(12, 14.8, 2.6, 1.6, tone(A, 'hi'));
        for (const [x, y] of [[6, 6], [7, 5], [8, 4], [5, 7]]) P2(x, y, '#ffffff'); P2(12, 20, '#7ad0ff'); F = FV2.small; fx = 7; fy = 11; sh = [[6, 20], [18, 20]]; arm = S2; chin = 18; }
      else if (sp === 'waterbear') { for (const [x, y] of [[6, 18.6], [10, 19.2], [14, 19.2], [18, 18.6]]) E2(x, y, 1.7, 1.7, A); E2(12, 13, 9.2, 5.8, A); for (const x of [5, 19]) for (let y = 10; y < 16; y++) if (g[(y + CO) * CD + x + CO]) P2(x, y, tone(A, 'lo')); E2(12, 15.6, 3.4, 1.4, B); fy = 10; sh = [[3, 14], [21, 14]]; chin = 17; }
      else if (sp === 'turtle') {
        // a sea turtle, front on: a big domed shell with soft plates behind a round head, four paddle flippers
        E2(3.2, 15.8, 2.9, 1.6, B); E2(20.8, 15.8, 2.9, 1.6, B); E2(7, 21.8, 2.2, 1.3, B); E2(17, 21.8, 2.2, 1.3, B);
        E2(12, 12.4, 10, 8.4, A); E2(12, 18.6, 8.6, 2.6, tone(A, 'hi'));
        for (const [x, y, rx] of [[12, 5.6, 2.6], [6.2, 8.6, 2.2], [17.8, 8.6, 2.2], [4.2, 13.4, 1.4], [19.8, 13.4, 1.4]]) E2(x, y, rx, 1.7, tone(A, 'hi'));
        E2(12, 15, 6.6, 5.4, B); F = FV2.small; fx = 7; fy = 14; fb = B; sh = [[5, 18], [19, 18]]; chin = 19; }
      else { E2(8.6, 5.5, 1.9, 4.6, A); E2(15.4, 5.5, 1.9, 4.6, A); E2(8.6, 6, 0.9, 3, B); E2(15.4, 6, 0.9, 3, B); E2(9, 21.4, 1.6, 1.1, A); E2(15, 21.4, 1.6, 1.1, A); E2(12, 15, 7.5, 6.5, A);
        for (const [x, y] of [[11, 9], [12, 9], [11, 10], [11, 11], [12, 11]]) P2(x, y, '#ffd25a'); fy = 13; sh = [[5, 17], [19, 17]]; chin = 19; }
      const body = shadeGrid(g, CD); for (const [x, y, col] of post) body[(y + CO) * CD + x + CO] = col;
      // the face, straight onto the drawing (no patch: every critter is pale)
      if (st !== 'none') { const pal = facePal(tone(fb, 'soft'), cr.face); faceDraw((x, y, col) => { const X2 = fx + CO + x, Y2 = fy + CO + y; if (X2 >= 0 && Y2 >= 0 && X2 < CD && Y2 < CD) body[Y2 * CD + X2] = col; }, F, cr.face, st, pal); }
      // little arm nubs, down when it sits, out when it drifts (the octopus, the jellyfish and the turtle have their own limbs)
      const nub = (x, y, rx, ry) => overlay(body, CD, mini(8, (P3, E3) => E3(4, 4, rx, ry, tone(arm, 'soft'))), x + CO - 4, y + CO - 4);
      const [[lx, ly], [rx2, ry2]] = sh, limbs = sp === 'octopus' || sp === 'jelly' || sp === 'turtle';
      if (pose === 'sit' && !limbs) { nub(lx, ly + 1, 1.4, 1.8); nub(rx2, ry2 + 1, 1.4, 1.8); }
      else if (pose === 'float' && !limbs) { nub(lx - 1, ly - 1, 1.8, 1.4); nub(rx2 + 1, ry2 - 1, 1.8, 1.4); }
      // peeking over the top of the hero from behind it: two paws on the edge (drawn in front of the hero, the rest behind it)
      let paws = null; if (pose === 'peek') { paws = new Array(CD * CD).fill(null); for (const x of [8, 16]) overlay(paws, CD, mini(8, (P3, E3) => E3(4, 4, 1.8, 1.4, tone(arm, 'soft'))), x + CO - 4, chin + CO - 4); }
      return { g: body, chin: chin + CO, paws };
    };
    // the cast for this mint, and each critter's frames turned onto the cabin (so they come out upright on the picture)
    const fromPicC = (g2, D2) => { let u = g2; for (let r = 0; r < (4 - ROT) % 4; r++) u = rotCW(u, D2); return FLIP ? flipH(u, D2) : u; };
    const CRIT = (() => {
      const r0 = X(), n = r0 < 0.5 ? 0 : r0 < 0.9 ? 1 : 2, play = X() < 0.5 ? 'huddle' : 'boop', night = light === 'Sleep Blue' || light === 'Night Shift', food = FOOD.includes(HERO.art);
      const used = [], cast = [];
      for (let i = 0; i < n; i++) {
        let sp = xpick(SPECIES); for (let j = 0; j < 6 && used.includes(sp); j++) sp = xpick(SPECIES); used.push(sp);
        // what it is doing: sitting on the hero, napping, peeking over it (only a critter whose head says what it is), nibbling at a
        // food hero, or drifting; a pair huddles on the hero (one may doze) or drifts nose to nose
        const a0 = X(), nib = food && sp !== 'jelly' && X() < 0.6;
        let act = n === 2 ? (play === 'boop' ? 'float' : i && a0 < 0.5 ? 'nap' : 'ride') : nib ? 'nibble' : a0 < 0.3 ? 'ride' : a0 < (night ? 0.58 : 0.46) ? 'nap' : a0 < 0.64 ? 'peek' : 'float';
        if (act === 'peek' && !['axolotl', 'pup', 'moonbun'].includes(sp)) act = 'ride';
        const cr = { sp, m: Math.floor(X() * 3), act, ph: X() * 7, hop: -9, roll: -9, face: faceDeal([cast[0] && cast[0].face.id].filter(Boolean), sp === 'pup' || sp === 'turtle' ? SMALLOK : null) };   // the pup and the turtle wear the small face: only faces that read there
        cr.pose = act === 'peek' ? 'peek' : act === 'float' ? 'float' : 'sit';
        cr.dir = n === 2 ? (i ? -1 : 1) : X() < 0.5 ? 1 : -1;   // which way it faces (a pair face each other)
        cr.flt = cr.pose === 'float';
        const sts = act === 'nap' ? ['nap'] : act === 'nibble' ? ['rest', 'blink', 'happyA', 'munchA', 'munchB'] : ['rest', 'blink', ['happyA', 'happyB', 'happyC'][Math.floor(X() * 3)]], rots = cr.flt ? 4 : 1;
        cr.fr = {}; let bx0 = CD, by0 = CD, bx1 = 0, by1 = 0;
        for (const st of sts) {
          const dw = critDraw(cr, cr.pose, st); let up = cr.dir < 0 ? flipH(dw.g, CD) : dw.g; cr.chin = dw.chin;
          if (st === sts[0]) for (let y = 0; y < CD; y++) for (let x = 0; x < CD; x++) if (up[y * CD + x]) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
          for (let r = 0; r < rots; r++) { cr.fr[st + r] = bake(fromPicC(up, CD), CD, null); up = rotCW(up, CD); }
          if (dw.paws && st === sts[0]) cr.paws = bake(fromPicC(cr.dir < 0 ? flipH(dw.paws, CD) : dw.paws, CD), CD, null);
        }
        // a drifter turns over in quarter turns, so its room is the union of its four turns
        if (cr.flt) { const q0 = [bx0, by0, bx1, by1]; bx0 = Math.min(q0[0], CD - 1 - q0[3]); bx1 = Math.max(q0[2], CD - 1 - q0[1]); by0 = Math.min(q0[1], q0[0]); by1 = Math.max(q0[3], q0[2]); bx0 = Math.min(bx0, CD - 1 - q0[2]); bx1 = Math.max(bx1, CD - 1 - q0[0]); by0 = Math.min(by0, CD - 1 - q0[3]); by1 = Math.max(by1, CD - 1 - q0[1]); }
        cr.box = { x0: bx0 - 1, y0: by0 - 1, x1: bx1 + 1, y1: by1 + 1 }; cr.sts = sts;
        cast.push(cr);
      }
      cast.play = n === 2 ? play : null;
      return cast;
    })();
    // every pose of every thing, and its shadow, packed into one sheet so the frame draws from a single image
    { let W2 = 0, H2 = 0; for (const k of kit) for (const f of k.fr) { W2 = Math.max(W2, f.D * 2); H2 += f.D; }
      const at = mk(Math.max(1, W2), Math.max(1, H2)), ag = at.getContext('2d', leg ? { willReadFrequently: true } : undefined); let yy = 0;
      for (const k of kit) for (const f of k.fr) { ag.drawImage(f.img, 0, yy); ag.drawImage(f.sh, f.D, yy); f.at = at; f.ay = yy; yy += f.D; } }

    // ---------- the capsule ----------
    // the cabin's colour as a lit ramp: its own hue, nudged a little per print, shadows turning lilac and tops turning warm. (the cute
    // pass) Candy-soft: the ramp sits high and close together, so the cabin is a light, calm room for the kit to float in
    const CB = (() => {
      const [L0, C0, h0] = toLch(cabin[2][2]), dh = (W() - 0.5) * 24, Lb = Math.max(0.76, Math.min(0.88, L0 + 0.1 + (W() - 0.5) * 0.08)), kc = Math.min(0.85 + W() * 0.3, 0.092 / Math.max(0.01, C0)), hb = h0 + dh;
      const st = o => { const k = Math.min(1, Math.abs(o) / 0.2) * 0.16, h = hueTo(hb, o < 0 ? 285 : 75, k), cm = o < -0.15 ? 0.85 : o > 0.04 ? 0.82 : 1; return lch(Math.min(0.94, Lb + o), Math.max(0.03, C0 * kc * cm), h); };
      return [st(-0.11), st(-0.055), st(0), st(0.055), st(-0.19)];
    })(), MOD = S0.module;
    // the lander's foil: gold, but taking on the cabin's colour, so a lander still shows which capsule it is
    const GFM = ['#b08840', '#cba052', '#ddb866', '#f0d690'].map((g0, i) => hx3([16, 8, 0].map(sh => (hex(g0) >> sh & 255) * 0.6 + (hex(CB[[0, 1, 2, 3][i]]) >> sh & 255) * 0.4)));
    const bg = mk(G, G), q = bg.getContext('2d', leg ? { willReadFrequently: true } : undefined), STR = new Float32Array(G * G);
    const STW = W() < (light === 'Day Shift' ? 0.12 : 0.35) ? 0 : 0.09 + W() * 0.14, STF = 1.8 + W() * 2.4;   // the ceiling strip per print: off, thin or wide, long or short panels
    const D = (x, y, col) => { q.fillStyle = col; q.fillRect(x, y, 1, 1); };
    const wall = { x: -12, y: -12, X: G + 12, Y: G + 10 }, rad = 12, UY = G - 1;   // the module runs past the edges of the picture: we are inside it
    const GW = { x: Math.round(G / 2), y: 54, r: 34 };     // the great window, when we face it square on
    const inRound = (x, y, b, r) => { const cx = Math.max(b.x + r, Math.min(b.X - r, x + 0.5)), cy = Math.max(b.y + r, Math.min(b.Y - r, y + 0.5)); return Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r; };
    q.fillStyle = CB[4]; q.fillRect(0, 0, G, G);
    // the module seen down its length: ceiling, floor and side walls converge on the back wall and its porthole. (the cute pass) The
    // back wall is set back from each side by one or two of the same unit, so every corner seam steps evenly (1:1, 1:2 or 2:1)
    const hz = (x, y, s) => { let v = Math.imul(x * 0x2545f491 ^ y * 0x9e3779b9 ^ s ^ mss, 0x85ebca6b); v ^= v >>> 13; return (v >>> 0) / 4294967296; };
    const lockerSide = lay.pouchLeft ? 1 : -1, camX = V(), camY = V();
    const FL = -12, FR = G + 12, FT = -14, FB = G + 8, Cx = (FL + FR) / 2, Cy = (FT + FB) / 2, HW = (FR - FL) / 2, HH = (FB - FT) / 2;
    const hc = camX < 0.28 ? [2, 1] : camX > 0.72 ? [1, 2] : [1, 1], vc = camY < 0.28 ? [2, 1] : camY > 0.72 ? [1, 2] : [1, 1];
    const UN = Math.max(8, Math.round(Math.min((FR - FL) * (1 - SBv) / (hc[0] + hc[1]), (FB - FT) * (1 - SBv) / (vc[0] + vc[1])))), ca = hc[0] * UN, cb = hc[1] * UN, cc = vc[0] * UN, cd = vc[1] * UN;
    const BL = FL + ca, BR = FR - cb, BT = FT + cc, BB = FB - cd, BCx = (BL + BR) / 2, BCy = (BT + BB) / 2, BHW = (BR - BL) / 2, BHH = (BB - BT) / 2;
    const SB = ((BR - BL) / (FR - FL) + (BB - BT) / (FB - FT)) / 2;
    const geo = (px, py) => {
      if (px >= BL && px <= BR && py >= BT && py <= BB) return { side: 'K', bu: (px - BCx) / BHW, bv: (py - BCy) / BHH };
      const fL = px < BL ? (px - FL) / ca : 9, fR = px > BR ? (FR - px) / cb : 9, fT = py < BT ? (py - FT) / cc : 9, fB = py > BB ? (FB - py) / cd : 9;
      let f = Math.min(fL, fR, fT, fB); const side = f === fL ? 'L' : f === fR ? 'R' : f === fT ? 'T' : 'B';
      f = Math.max(0, Math.min(1, f)); const d = 1 - f * (1 - SB);
      if (side === 'L' || side === 'R') { const t0 = FT + f * cc, t1 = FB - f * cd; return { side, d, f, across: 2 * (py - t0) / (t1 - t0) - 1 }; }
      const l0 = FL + f * ca, l1 = FR - f * cb; return { side, d, f, across: 2 * (px - l0) / (l1 - l0) - 1 };
    };
    const sideAt = (xx, yy) => geo(xx + 0.5, yy + 0.5).side;
    // a point on a wall (its depth fraction f, 0 front .. 1 back, and how far across it, -1..1), on the picture
    const wallPt = (side, f, ac) => { const t = (ac + 1) / 2; if (side === 'L' || side === 'R') { const x = side === 'L' ? FL + f * ca : FR - f * cb, t0 = FT + f * cc, t1 = FB - f * cd; return [x, t0 + t * (t1 - t0)]; } const y = side === 'T' ? FT + f * cc : FB - f * cd, l0 = FL + f * ca, l1 = FR - f * cb; return [l0 + t * (l1 - l0), y]; };
    const fOfDepth = dp => (1 - 1 / dp) / (1 - SB);
    // the lines that run down the module's length (rails, seams, cables, the light strip) are only ever laid at slopes that step
    // evenly: flat, 1:4, 1:3, 1:2, 1:1, 2:1, 3:1, 4:1. lineOf finds the one nearest where it is wanted
    const SLOPES = [0, 0.25, -0.25, 1 / 3, -1 / 3, 0.5, -0.5, 1, -1, 2, -2, 3, -3, 4, -4];
    const lineOf = (side, want) => {
      const tw = (want + 1) / 2; let best = null;
      for (const r of SLOPES) { const t = side === 'L' ? (cc - r * ca) / (cc + cd) : side === 'R' ? (cc - r * cb) / (cc + cd) : side === 'T' ? (ca - r * cc) / (ca + cb) : (ca - r * cd) / (ca + cb); if (t > 0.04 && t < 0.96 && (!best || Math.abs(t - tw) < Math.abs(best - tw))) best = t; }
      const t = best, v = side === 'L' || side === 'R';
      const x0 = v ? (side === 'L' ? FL : FR) : FL + t * (FR - FL), y0 = v ? FT + t * (FB - FT) : side === 'T' ? FT : FB;
      const x1 = v ? (side === 'L' ? BL : BR) : BL + t * (BR - BL), y1 = v ? BT + t * (BB - BT) : side === 'T' ? BT : BB;
      return { side, across: 2 * t - 1, x0, y0, k: v ? (y1 - y0) / (x1 - x0) : (x1 - x0) / (y1 - y0), v };
    };
    // which row of a line's band a pixel is (0, 1, 2 ...), or -1: measured straight down a column or along a row, so each step is the same
    const bandOf = (ln, x, y, w) => {
      let o;
      if (ln.v ? Math.abs(ln.k) <= 1 : Math.abs(ln.k) > 1) o = y - Math.floor(1e-6 + ln.y0 + (x + 0.5 - ln.x0) * (ln.v ? ln.k : 1 / ln.k));
      else o = x - Math.floor(1e-6 + ln.x0 + (y + 0.5 - ln.y0) * (ln.v ? 1 / ln.k : ln.k));
      return o >= 0 && o < w ? o : -1;
    };
    const lockW = lockerSide < 0 ? 'L' : 'R', cabW = lockerSide < 0 ? 'R' : 'L';
    const PNL = {}; for (const s2 of ['L', 'R', 'T', 'B']) PNL[s2] = [lineOf(s2, -0.36), lineOf(s2, 0.36)];
    const CABLE = lineOf(cabW, 0.3), LOCK = [lineOf(lockW, -0.18), lineOf(lockW, 0.7)];
    const STRIPL = STW ? [lineOf('T', -STW), lineOf('T', STW)] : null, RUN = [lineOf('B', -0.42), lineOf('B', 0.42)];
    // the shuttle's locker doors: off-white, warmed by the cabin's own colour
    const doorC = CB.map(c0 => hx3([16, 8, 0].map(sh => (hex(c0) >> sh & 255) * 0.55 + (0xf2eee6 >> sh & 255) * 0.45)));
    const cl3 = v => Math.max(0, Math.min(3, v));
    // square on to the window: the wall built like its module, in calm flat panels (diagonals only at 1:1)
    const modWall = (x, y, u, v, kk) => {
      const fu = (u % 1 + 1) % 1, fv = (v % 1 + 1) % 1;
      if (MOD === 'station') { let col = fu < 0.05 || fv < 0.07 ? CB[0] : fu > 0.95 || fv > 0.93 ? CB[3] : CB[kk]; if (fu > 0.36 && fu < 0.64 && fv > 0.45 && fv < 0.56) col = '#ffd56b'; return col; }
      if (MOD === 'lander') { const pu = Math.floor(u), pv = Math.floor(v); return fu < 0.05 || fv < 0.07 ? GFM[1] : GFM[(pu + pv) & 1 ? 2 : 3]; }
      if (MOD === 'shuttle') { const gu = (u * 2.2 % 1 + 1) % 1, gv = (v * 1.3 % 1 + 1) % 1; let col = gu < 0.08 || gv < 0.1 ? CB[0] : gu > 0.9 || gv > 0.88 ? CB[3] : doorC[kk]; if (gu > 0.44 && gu < 0.58 && gv > 0.46 && gv < 0.56) col = '#8a86a8'; return col; }
      const P2 = 14, qa = ((x + y) % P2 + P2) % P2, qb = ((x - y) % P2 + P2) % P2;   // quilting: 1:1 diamonds, a seam and a soft lit lip
      return qa === 0 || qb === 0 ? CB[Math.max(0, kk - 1)] : qa === 1 || qb === 1 ? CB[Math.min(3, kk + 1)] : CB[kk];
    };
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      if (!inRound(x, y, wall, rad)) continue;
      const rim = !inRound(x, y, { x: wall.x + 2, y: wall.y + 2, X: wall.X - 2, Y: wall.Y - 2 }, rad - 2);
      if (rim) { D(x, y, inRound(x, y, { x: wall.x + 1, y: wall.y + 1, X: wall.X - 1, Y: wall.Y - 1 }, rad - 1) ? CB[3] : CB[4]); continue; }
      const gm = great ? { side: 'G' } : geo(x + 0.5, y + 0.5);
      let col;
      if (great) {
        const cx = x + 0.5 - GW.x, cy = y + 0.5 - GW.y, d = Math.hypot(cx, cy), pr = d - GW.r;
        if (MOD === 'capsule' && pr < 8) { const ridge = Math.floor(pr) % 3 === 2; col = (cx + cy) / (d || 1) < -0.3 ? CB[3] : (cx + cy) / (d || 1) > 0.5 ? CB[0] : CB[1]; if (ridge) col = CB[0]; if (pr >= 7) col = CB[0]; }
        else if (MOD === 'capsule') { const px2 = (x + 200 - GW.x) % 22, py2 = (y + 200 - GW.y) % 22; col = px2 === 0 || py2 === 0 ? CB[0] : px2 === 1 || py2 === 1 ? CB[3] : CB[2]; }
        else col = modWall(x, y, (x + 300) / 30, (y + 300) / 21, 2);
        // a handrail up the wall: 3 px, lit on one side
        const hrx = MOD === 'capsule' ? (Math.abs(cx) - (GW.r + 16)) : (x - (lay.pouchLeft ? 111 : 11));
        if ((MOD === 'capsule' ? Math.abs(cy) < 30 : y > 18 && y < 74) && hrx >= -1.5 && hrx < 1.5) col = hrx < -0.5 ? '#fff1b8' : hrx < 0.5 ? '#f6cf62' : '#d6a446';
      } else if (gm.side === 'K') {
        // the back wall: a bulkhead with the porthole in it
        const bu = gm.bu, bv = gm.bv, e = Math.max(Math.abs(bu), Math.abs(bv));
        col = e > 0.96 ? CB[0] : e > 0.9 ? CB[3] : MOD !== 'capsule' ? modWall(x, y, (bu + 3) * 1.6, (bv + 3) * (MOD === 'shuttle' ? 2.6 : 1.9), 2) : CB[2];
        if (MOD === 'lander' && bv > 0.42 && e <= 0.9) { col = bv < 0.47 ? '#9a96b8' : '#7c7898'; if (bv > 0.55 && Math.abs(((bu + 3) * 4) % 1 - 0.5) < 0.16 && Math.abs(bv - 0.68) < 0.07) col = ['#7af0a8', '#ffe07a', '#f4f6ff', '#ff8a9a'][Math.floor((bu + 3) * 4) % 4]; }   // the lander's panel under its windows
      } else {
        const side = gm.side, depth = 1 / gm.d, across = gm.across;   // depth runs 1 (front) .. 1/SB (back)
        const ring = (depth * 3.2) % 1, rib = ring < 0.1;
        let k = (side === 'T' ? 3 : side === 'B' ? 1 : 2) - (depth > 1.9 ? 1 : 0);
        const pl = PNL[side], pj = across < pl[0].across ? 0 : across < pl[1].across ? 1 : 2, seam = bandOf(pl[0], x, y, 1) >= 0 || bandOf(pl[1], x, y, 1) >= 0;
        col = CB[cl3(k)];
        // what the module is built like (the variety pass): panels, foil, lockers or padding, all in flat fills
        if (MOD === 'station') { const r2 = (depth * 2.2) % 1; col = r2 < 0.05 || seam ? CB[cl3(k - 1)] : r2 > 0.95 ? CB[cl3(k + 1)] : col; }
        else if (MOD === 'lander') { const r2 = depth * 1.6; col = (r2 % 1) < 0.04 || seam ? GFM[cl3(k - 2)] : GFM[cl3(k - 1 + ((Math.floor(r2) + pj) & 1))]; }
        else if (MOD === 'shuttle') { const r2 = (depth * 4.2) % 1; col = r2 < 0.08 || seam ? CB[0] : r2 > 0.9 ? CB[3] : doorC[cl3(k)]; }
        else if (MOD === 'quilted') { const r2 = (depth * 3.4) % 1; col = r2 < 0.06 || seam ? CB[cl3(k - 1)] : r2 < 0.2 ? CB[cl3(k + 1)] : col; }
        else if (rib) col = CB[cl3(k - 1)];
        // the ceiling's light strip: panels between two even lines, flat, one level per panel (brightest overhead, less toward the far end)
        if (STRIPL && side === 'T') {
          if (across > STRIPL[0].across && across < STRIPL[1].across) { const seg = (depth * STF + 0.3) % 1, lv = 0.92 - 0.5 * Math.min(1, (depth - 1) / Math.max(0.3, 1 / SB - 1)); if (seg > 0.14) STR[y * G + x] = (lv > 0.75 ? 0.9 : lv > 0.58 ? 0.72 : 0.55) * (seg < 0.22 || seg > 0.94 ? 0.7 : 1); col = CB[3]; }
          if (bandOf(STRIPL[0], x, y, 1) >= 0 || bandOf(STRIPL[1], x, y, 1) >= 0) col = CB[1];
        }
        // handrails run back along both side walls: 3 px, lit on top
        // lockers on one side, a bundle of cables on the other
        if (side === lockW && MOD !== 'station' && MOD !== 'quilted' && depth > 1.15 && depth < 1.9 && across > LOCK[0].across && across < LOCK[1].across) { const fu = ((depth - 1.15) / 0.25) % 1, lw = Math.floor((depth - 1.15) / 0.25); col = fu < 0.08 ? CB[0] : fu > 0.92 ? CB[3] : CB[1 + (lw & 1)]; }
        if (side === lockW && MOD !== 'station' && MOD !== 'quilted' && depth > 1.15 && depth < 1.9 && (bandOf(LOCK[0], x, y, 1) >= 0 || bandOf(LOCK[1], x, y, 1) >= 0)) col = CB[0];
        if (side === cabW) { const b = bandOf(CABLE, x, y, 4); if (b >= 0) col = ['#ffb0c4', '#f07a98', '#9ad0ff', '#6aa4ea'][b]; }
        // a soft runner along the floor
        if (side === 'B' && across > RUN[0].across && across < RUN[1].across) col = CB[cl3(k - 1)];
        // crisp seams where two walls meet: a soft crease, a lit lip on the near side
        if (sideAt(x + 1, y) !== side && sideAt(x + 1, y) !== 'K' || sideAt(x, y + 1) !== side && sideAt(x, y + 1) !== 'K') col = CB[4];
        else if (sideAt(x - 1, y) !== side && sideAt(x - 1, y) !== 'K' || sideAt(x, y - 1) !== side && sideAt(x, y - 1) !== 'K') col = side === 'B' ? CB[2] : CB[3];
      }
      D(x, y, col);
    }
    // small fittings on the side walls, each a flat little rectangle where its panel's middle falls: the station's yellow labels,
    // the shuttle's door latches, the padding's buttons, the lockers' handles
    if (!great) {
      const fit = (side, f, ac, w, h, col) => { const p2 = wallPt(side, f, ac), x0 = Math.round(p2[0] - w / 2), y0 = Math.round(p2[1] - h / 2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x0 + i >= 0 && y0 + j >= 0 && x0 + i < G && y0 + j < G && sideAt(x0 + i, y0 + j) === side && !(i === 0 && j === 0 && w > 2) ) D(x0 + i, y0 + j, col); };
      const dmax = 1 / SB;
      for (const side of ['L', 'R', 'T', 'B']) {
        const pl = PNL[side], mids = [(-1 + pl[0].across) / 2, (pl[0].across + pl[1].across) / 2, (pl[1].across + 1) / 2];
        if (MOD === 'station') for (let r2 = 0; (r2 + 0.5) / 2.2 < dmax; r2++) { const dp = (r2 + 0.5) / 2.2; if (dp > 1.02) for (const m of mids) if (side !== 'T' || !STRIPL || Math.abs(m) > 0.4) fit(side, fOfDepth(dp), m, 3, 2, '#ffd56b'); }
        if (MOD === 'shuttle' && side !== 'T') for (let r2 = 0; (r2 + 0.5) / 4.2 < dmax; r2++) { const dp = (r2 + 0.5) / 4.2; if (dp > 1.02) fit(side, fOfDepth(dp), mids[1], 2, 2, '#8a86a8'); }
        if (MOD === 'quilted') for (let r2 = 1; r2 / 3.4 < dmax; r2++) { const dp = r2 / 3.4; if (dp > 1.02) for (const pl2 of pl) fit(side, fOfDepth(dp), pl2.across, 2, 2, CB[0]); }
      }
      if (MOD !== 'station' && MOD !== 'quilted') for (let lw = 0; lw < 3; lw++) fit(lockW, fOfDepth(1.15 + (lw + 0.5) * 0.25), LOCK[1].across - 0.12, 3, 1, '#ffd56b');
    }
    // the window (round 2): each module has its own, where it sits and what it's shaped like. The glass is a mask over the
    // picture, the frame is drawn round whatever shape it is, and the view is drawn live behind the glass so the world turns.
    const SIDE = lay.pouchLeft ? 'R' : 'L', bigW = facing === 'Cupola', hatchEnd = facing === 'Hatch';
    const cupX = great ? GW.x : Math.round(BCx), cupY = great ? GW.y : Math.round(BCy - 2 - (hatchEnd ? 7 : 0)), cupR = great ? GW.r : bigW ? 23 : hatchEnd ? 7 : 18;
    const landerPane = (bu, bv, top, slope) => { const ab = Math.abs(bu); return ab >= 0.09 && ab <= 0.94 && bv >= -top && bv <= -top + (0.94 - ab) * slope; };   // slope: set so the slanted edge steps 1:1
    const SHW = MOD === 'shuttle' && !great ? [lineOf('T', bigW ? -0.9 : -0.78), lineOf('T', -0.3), lineOf('T', 0.3), lineOf('T', bigW ? 0.9 : 0.78)] : null;
    // (round 2) the side window, worked out once as a plain ellipse (or a squircle, on the station) on the picture
    const SWIN = (() => { if (great || MOD === 'lander' || MOD === 'shuttle') return null; const st = MOD === 'station', dc = st ? (bigW ? 1.45 : 1.55) : 1.55, dh = st ? (bigW ? 0.33 : 0.25) : (bigW ? 0.25 : 0.19), ac = st ? (bigW ? 0 : -0.05) : -0.02, ah = st ? (bigW ? 0.42 : 0.33) : (bigW ? 0.38 : 0.29);
      const f0 = fOfDepth(dc), pA = wallPt(SIDE, fOfDepth(dc - dh), ac), pB = wallPt(SIDE, fOfDepth(dc + dh), ac), pC = wallPt(SIDE, f0, ac - ah), pD = wallPt(SIDE, f0, ac + ah);
      return { x: Math.round((pA[0] + pB[0]) / 2), y: Math.round((pC[1] + pD[1]) / 2), rx: Math.max(4, Math.round(Math.abs(pB[0] - pA[0]) / 2)), ry: Math.max(5, Math.round(Math.abs(pD[1] - pC[1]) / 2)) }; })();
    const glassFn = (px, py) => {
      if (MOD === 'capsule') return Math.hypot(px - cupX, py - cupY) <= cupR;
      if (great) {
        if (MOD === 'station') { const cx = lay.pouchLeft ? 84 : 41, dx = Math.max(0, Math.abs(px - cx) - 18), dy = Math.max(0, Math.abs(py - 50) - 20); return dx * dx + dy * dy <= 49 && Math.abs(px - cx) > 1.5 && Math.abs(py - 50) > 1.5; }
        if (MOD === 'lander') return landerPane((px - 62.5) / 50, (py - 52) / 42, 0.85, 50 / 42);
        if (MOD === 'shuttle') { for (let k = 0; k < 3; k++) { const cx = 22.5 + k * 40, w = 14 + Math.floor((py - 16) / 8); if (py >= 16 && py <= 46 && Math.abs(px - cx) <= w && !(py > 41 && Math.abs(px - cx) > w - (py - 41))) return true; } return false; }
        return Math.hypot(px - (lay.pouchLeft ? 84 : 41), py - 46) <= 15;
      }
      const g = geo(px, py);
      if (MOD === 'lander') return g.side === 'K' && landerPane(g.bu, g.bv, hatchEnd ? 0.88 : bigW ? 0.9 : 0.8, BHW / BHH);
      const depth = g.d ? 1 / g.d : 0;
      if (MOD === 'shuttle') { if (g.side !== 'T') return false; const ac = g.across; return depth > (bigW ? 1.18 : 1.3) && depth < (bigW ? 2.0 : 1.9) && (ac > SHW[0].across && ac < SHW[1].across || ac > SHW[2].across && ac < SHW[3].across) && Math.abs(depth - 1.6) > 0.025; }
      if (g.side !== SIDE) return false;
      if (MOD === 'station') { const e = SWIN; return ((px - e.x) / e.rx) ** 4 + ((py - e.y) / e.ry) ** 4 <= 1 && Math.abs(px - e.x) > 1 && Math.abs(py - e.y) > 1; }
      { const e = SWIN; return ((px - e.x) / e.rx) ** 2 + ((py - e.y) / e.ry) ** 2 <= 1; }   // (round 2) the round port seen across the cabin: an ellipse on the picture, so its edge steps cleanly
    };
    const glass = new Uint8Array(G * G), wd = new Float32Array(G * G);
    let gx0 = G, gy0 = G, gx1 = -1, gy1 = -1, gsx = 0, gsy = 0, gn = 0;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * G + x; if (inRound(x, y, wall, rad) && glassFn(x + 0.5, y + 0.5)) { glass[i] = 1; gx0 = Math.min(gx0, x); gx1 = Math.max(gx1, x); gy0 = Math.min(gy0, y); gy1 = Math.max(gy1, y); gsx += x + 0.5; gsy += y + 0.5; gn++; } wd[i] = glass[i] ? 0 : 1e9; }
    // how far each pixel is from the glass (two chamfer passes), for the frame, the glow and the taps
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * G + x; let v = wd[i]; if (x > 0) v = Math.min(v, wd[i - 1] + 1); if (y > 0) { v = Math.min(v, wd[i - G] + 1); if (x > 0) v = Math.min(v, wd[i - G - 1] + 1.414); if (x < G - 1) v = Math.min(v, wd[i - G + 1] + 1.414); } wd[i] = v; }
    for (let y = G - 1; y >= 0; y--) for (let x = G - 1; x >= 0; x--) { const i = y * G + x; let v = wd[i]; if (x < G - 1) v = Math.min(v, wd[i + 1] + 1); if (y < G - 1) { v = Math.min(v, wd[i + G] + 1); if (x < G - 1) v = Math.min(v, wd[i + G + 1] + 1.414); if (x > 0) v = Math.min(v, wd[i + G - 1] + 1.414); } wd[i] = v; }
    const wdAt = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= G || y >= G ? 1e9 : wd[y * G + x]; };
    const inGlass = (x, y) => wdAt(x, y) === 0;
    const clearOf = (x, y, w, h) => { for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (wdAt(x + i, y + j) < 5) return false; return true; };
    const ph = MOD === 'capsule' ? { x: cupX, y: cupY, r: cupR } : { x: gsx / Math.max(1, gn), y: gsy / Math.max(1, gn), r: Math.sqrt(gn / Math.PI) };
    // a little switch panel on the bulkhead
    let PROPN = CLUT < 0.45 ? 0 : 1;   // (round 3) fewer, bigger things: one wall fitting at most (or the near rail), so the hero has the room
    const PROPN0 = PROPN;
    const pnX = great ? GW.x + (lay.pouchLeft ? 22 : -42) : Math.round(BCx + BHW * (lay.pouchLeft ? 0.2 : -0.95)), pnY = great ? 104 : Math.round(BCy + BHH * 0.55), panelOn = W() < 0.35 + CLUT * 0.6 && clearOf(pnX - 1, pnY - 1, 22, 9) && !(hatchEnd && MOD === 'lander') && PROPN-- > 0;
    if (panelOn) { q.fillStyle = '#9a94c4'; q.fillRect(pnX - 1, pnY, 22, 7); q.fillRect(pnX, pnY - 1, 20, 9); q.fillStyle = '#d6d2ee'; q.fillRect(pnX, pnY, 20, 7); q.fillStyle = '#eeeafc'; q.fillRect(pnX, pnY, 20, 1);   // (round 3) pastel, never a dark box
      for (let i = 0; i < 4; i++) { const sx = pnX + 2 + i * 5; q.fillStyle = '#aaa4d0'; q.fillRect(sx, pnY + 1, 3, 3); q.fillStyle = '#fbfaff'; q.fillRect(sx + 1, pnY + (i % 2 ? 1 : 2), 1, 2); } }
    const ledC = ['#7af0a8', '#ffe07a', '#7af0a8', '#ff8a9a', '#7af0a8'];
    if (hatchEnd && !great) {
      // a round hatch with a handwheel at the end of the module (the capsule's has a little window above the wheel)
      const lh = MOD === 'lander', hx = Math.round(BCx), hy = Math.round(lh ? BCy + BHH * 0.6 : BCy), hr = lh ? 12 : 21, wr = lh ? 4 : 7;
      for (let y = -hr - 2; y <= hr + 2; y++) for (let x = -hr - 2; x <= hr + 2; x++) {
        const d = Math.hypot(x + 0.5, y + 0.5); if (d > hr + 2) continue;
        const lit = (x + y) < 0;
        D(hx + x, hy + y, d > hr + 1 ? CB[4] : d > hr - 1 ? (lit ? CB[3] : CB[0]) : d > hr - 3 ? CB[1] : (lit && d > hr - 5 ? CB[3] : CB[2]));
      }
      for (let k = 0; k < 8; k++) { const th = k / 8 * Math.PI * 2; D(Math.round(hx + Math.cos(th) * (hr - 2)), Math.round(hy + Math.sin(th) * (hr - 2)), CB[0]); }
      const wy = hy + (MOD === 'capsule' ? 9 : 0);
      // the handwheel: a 2 px ring (each pixel by its distance, so the curve steps smoothly) and four spokes at 1:1
      for (let y = -wr - 2; y <= wr + 2; y++) for (let x = -wr - 2; x <= wr + 2; x++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d > wr - 0.9 && d <= wr + 1.1) D(hx + x, wy + y, x + y < 0 ? '#fff1b8' : '#e0b04e'); else if (d <= wr - 0.9 && Math.abs(Math.abs(x + 0.5) - Math.abs(y + 0.5)) < 0.1) D(hx + x, wy + y, '#f6cf62'); }
      D(hx, wy, '#fff1b8'); D(hx - 1, wy - 1, '#fff1b8'); D(hx - 1, wy, '#f6cf62'); D(hx, wy - 1, '#f6cf62');
      for (let y = -Math.round(hr * 0.3); y <= Math.round(hr * 0.3); y++) { D(hx - hr - 2, hy + y, '#8c88ac'); D(hx - hr - 1, hy + y, '#b8b4d4'); }
    }
    // the frame round the glass: a lit lip, a grey band, a dark edge, a few bolts (the Soyuz's is padded in the cabin's colours)
    const FW = MOD === 'shuttle' && !great ? 3 : 4;
    // (round 2) the frame's rings by whole steps out from the glass (alternately 4- and 8-neighbour, an octagon), so every ring is
    // one unbroken pixel line whatever the window's shape
    const RING = new Uint8Array(G * G).fill(255); { let fr0 = []; for (let i = 0; i < G * G; i++) if (glass[i]) { RING[i] = 0; fr0.push(i); }
      for (let st = 1; st <= FW; st++) { const nx = [], N8 = st % 2 === 0; for (const i of fr0) { const x = i % G, y = (i / G) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy || !N8 && dx && dy) continue; const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= G || yy >= G) continue; const j = yy * G + xx; if (RING[j] === 255) { RING[j] = st; nx.push(j); } } } fr0 = nx; } }
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const v = RING[y * G + x]; if (v === 0 || v > FW || !inRound(x, y, wall, rad)) continue;
      const lit = wdAt(x + 1, y) - wdAt(x - 1, y) + wdAt(x, y + 1) - wdAt(x, y - 1) < 0;
      let col = v > FW - 1 ? '#6a6690' : v > FW - 2 ? '#aaa6c8' : (lit ? '#f4f2fc' : '#cac6e0');
      if (MOD === 'quilted' && v <= FW - 1) col = v > FW - 2 ? CB[0] : lit ? CB[3] : CB[1];
      D(x, y, col);
    }
    const VW = Math.max(1, gx1 - gx0 + 1), VH = Math.max(1, gy1 - gy0 + 1), vcx = MOD === 'capsule' ? cupX : Math.round((gx0 + gx1 + 1) / 2), vcy = MOD === 'capsule' ? cupY : Math.round((gy0 + gy1 + 1) / 2);
    const VIEWC = mk(VW, VH), vq = VIEWC.getContext('2d', leg ? { willReadFrequently: true } : undefined);
    const cupCv = mk(cupR * 2 + 2, cupR * 2 + 2), cq = cupCv.getContext('2d', leg ? { willReadFrequently: true } : undefined);
    if (MOD === 'capsule' && (great || facing === 'Cupola')) {
      // the cupola: a round centre pane and panes round it between thick struts, eight of them (or four) at 45 degree steps, so
      // every strut is a clean 1:1 or straight band; each pixel is placed by its distance, nothing is drawn at an angle
      const o = cupR + 1, ri = great ? 14 : 8.5, NS = great ? 8 : 4;
      for (let y = 0; y < o * 2; y++) for (let x = 0; x < o * 2; x++) {
        const dx = x + 0.5 - o, dy = y + 0.5 - o, d = Math.hypot(dx, dy); if (d > cupR) continue;
        let col = null;
        if (Math.abs(d - ri) < 0.75) col = dx + dy < 0 ? '#f4f2fc' : '#aaa6c8'; else if (d - ri >= 0.75 && d - ri < 1.6) col = '#6a6690';
        if (d > ri + 0.75) for (let k = 0; k < NS; k++) { const th = k / NS * Math.PI * 2 + (NS === 4 ? Math.PI / 4 : 0), along = dx * Math.cos(th) + dy * Math.sin(th), pe = -dx * Math.sin(th) + dy * Math.cos(th); if (along > 0 && Math.abs(pe) < 1.6) col = Math.abs(pe) > 1.2 ? '#6a6690' : Math.abs(pe) < 0.3 ? '#cac6e0' : (pe < 0) === (Math.cos(th) - Math.sin(th) > 0) ? '#f4f2fc' : '#aaa6c8'; }
        if (col) { cq.fillStyle = col; cq.fillRect(x, y, 1, 1); }
      }
    }
    // the view is written straight into pixels (one ImageData, colours cached), so redrawing it is cheap
    const vImg = vq.createImageData(VW, VH), v32 = new Uint32Array(vImg.data.buffer), vCol = {};
    // (round 3) the view's deepest blues and violets are lifted to a clear mid (the finish darkens them a step), never near-black
    const u32 = h => vCol[h] || (vCol[h] = (() => { { const [L0, C0, h0] = toLch(h); if (L0 < 0.44) h = lch(0.44 + (L0 - 0.29) * 0.3, C0, h0); } const n = parseInt(h.slice(1), 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; })());
    const vn = (x, y, s) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a0 = hz(x0, y0, s), b0 = hz(x0 + 1, y0, s), a1 = hz(x0, y0 + 1, s), b1 = hz(x0 + 1, y0 + 1, s); return (a0 + (b0 - a0) * sx) * (1 - sy) + (a1 + (b1 - a1) * sx) * sy; };
    const VR0 = Math.max(VW, VH) / 2, VS = VR0 > 25 ? 23 / VR0 : 1, VR = VR0 * VS, EY = VR0 > 25 ? 12 : 30, ER = VR0 > 25 ? 36 : 33;
    let vRow = 0, vDone = false, vLastTurn = -1, vRem = 0;
    const vStatic = view !== 'Earth by Day' && view !== 'Earth at Night';
    function viewAt(t, rows) {
      const turn = Math.floor(t * 1.5);
      if (rows) {
        if (vStatic && vDone) return false;
        if (turn !== vLastTurn) { vLastTurn = turn; vRem = VH; }
        if (vRem <= 0) return false;
        rows = Math.min(rows, vRem);
        vRem -= rows;
      } else {
        vLastTurn = turn; vRem = 0; vDone = true;
      }
      for (let rr = 0; rr < (rows || VH); rr++) { const yi = vRow; vRow = (vRow + 1) % VH; for (let xi = 0; xi < VW; xi++) {
        if (!glass[(gy0 + yi) * G + gx0 + xi]) continue;
        const px = gx0 + xi + 0.5 - vcx, py = gy0 + yi + 0.5 - vcy, x = VS < 1 ? Math.floor(px * VS * 2) / 2 : Math.floor(px), y = VS < 1 ? Math.floor(py * VS * 2) / 2 : Math.floor(py);
        let col = '#3a3890';   // (round 2) space is a blue-violet, never black or navy
        if (hz(x + 40 + (view === 'Deep Stars' ? 0 : turn >> 2), y + 40, 6) < 0.035) col = '#ffffff';
        if (view === 'Deep Stars') { const neb = vn((x + 30) / 9, (y + 30) / 7, 21) + vn((x + 30) / 4, (y + 30) / 4, 22) * 0.35; if (neb > 0.78) col = '#c070c0'; else if (neb > 0.66) col = '#7a4a9a'; else if (neb > 0.56) col = '#3e2c72'; }
        if (view === 'Earth by Day' || view === 'Earth at Night') {
          const e = Math.hypot(x + 4, y - EY) + 33 - ER;
          if (view === 'Earth at Night' && e >= 35) { const av = vn((x + turn * 0.4) / 3.5, 2, 13); if (av > 0.5 && e < 35 + (av - 0.5) * 22) col = e < 36.5 + (av - 0.5) * 8 ? '#6af0b0' : '#2a9a7a'; }
          if (e < 33) {
            // continents and cloud as soft blobs that drift past as the world turns, lit from the upper left
            const land = vn((x + turn) / 7, y / 6, 7), cloud = vn((x + turn * 1.6) / 5, y / 3, 8), lit = x - y * 0.3 < 6;
            col = e > 32 ? (view === 'Earth by Day' ? '#bfe4ff' : '#3a5a9a') : view === 'Earth by Day' ? (cloud > 0.68 ? (lit ? '#ffffff' : '#d0dcec') : land > 0.55 ? (land > 0.7 ? (lit ? '#8a9a4a' : '#6a7a3a') : (lit ? '#4a9a4a' : '#3a7a40')) : land > 0.5 ? '#3a8ad8' : (lit ? '#2a6ac8' : '#2458a8')) : (land > 0.6 && hz(x + turn, y, 9) < 0.07 ? '#ffd870' : land > 0.55 ? '#4a5494' : '#3a4488');
          }
          else if (e < 34) col = view === 'Earth by Day' ? '#e8f6ff' : '#5a8ae0';
          else if (e < 35.4) col = view === 'Earth by Day' ? '#8ac8f8' : '#2a4a9a';
          else if (e < 36.6) col = view === 'Earth by Day' ? '#3a6ac0' : '#2e3c86';
        }
        if (view === 'The Moon') { const mr = Math.min(12, VR * 0.62), mxx = (x + 0.5 - 3) / mr, myy = (y + 0.5 + 2) / mr, e = mxx * mxx + myy * myy; if (e < 1) { const l = -mxx * 0.7 - myy * 0.5 + Math.sqrt(1 - e) * 0.5; let crat = false; for (const [cx2, cy2, cr] of [[-0.3, -0.35, 0.22], [0.4, 0.1, 0.18], [-0.1, 0.45, 0.14], [0.15, -0.6, 0.1], [-0.55, 0.2, 0.12]]) { const q = Math.hypot(mxx - cx2, myy - cy2); if (q < cr) crat = q < cr * 0.7 ? 'in' : (mxx - cx2) + (myy - cy2) > 0 ? 'lit' : 'in'; } col = l < -0.1 ? '#4a4a52' : l < 0.2 ? '#8a8a88' : l < 0.5 ? '#bcbcb4' : '#e8e8e0'; if (crat === 'in') col = l < 0.2 ? '#3a3a42' : '#9a9a94'; else if (crat === 'lit' && l > 0) col = '#f4f4ec'; } else if (e < 1.12 && mxx < 0) col = '#2a2a3a'; }
        if (view === 'Sunrise') { const e = Math.hypot(x + 0.5, y - 40); if (e < 34) col = e > 32.5 ? '#ffd890' : e > 31 ? '#c8603a' : (x + 0.5) * 0.3 + (y - 6) * 1 < 4 ? '#3a5aa8' : '#2e3a80'; else if (e < 35.5) col = '#f8a040'; else if (e < 37.5) col = '#c0507a'; else if (e < 39.5 && hz(x, y, 15) < 0.5) col = '#4a2a6a'; const sd = Math.hypot(x + 0.5, y - 5.5); if (sd < 2.6) col = '#ffffff'; else if (sd < 4) col = '#fff8d8'; else if ((Math.abs(y - 5.5) < 0.6 && Math.abs(x + 0.5) < 13) || (Math.abs(x + 0.5) < 0.6 && Math.abs(y - 5.5) < 8)) col = '#fff0c0'; }
        if (view === 'Deep Stars' && hz(x, y, 11) < 0.1) col = ['#ffffff', '#c8d8ff', '#ffd8c8'][Math.floor(hz(x, y, 12) * 3)];
        if (x + y < -VR * 1.05 && x + y > -VR * 1.25) col = '#e8f4ff';
        v32[yi * VW + xi] = u32(col);
      } }
      vq.putImageData(vImg, 0, 0);
      return true;
    }
    viewAt(0);
    // a strip of velcro on the side wall near the front, where the pouch hangs
    const pouchX = lay.pouchLeft ? 7 : G - 7 - 28, pouchY = (() => { const y0 = great ? 86 : 40, yw = Math.round(great ? 58 + W() * 30 : 24 + W() * 52); return clearOf(pouchX - 2, yw, 32, 35) ? yw : y0; })();
    for (let x = pouchX - 2; x < pouchX + 30; x++) for (let y = pouchY + 4; y < pouchY + 9; y++) D(x, y, y === pouchY + 4 ? '#b8b4d4' : y === pouchY + 8 ? '#6a6690' : (y - pouchY) % 2 ? '#8c88ac' : '#a09cc0');
    // the pouch stands off the wall a little: its shadow falls on the wall away from the porthole
    { const sx = lay.pouchLeft ? -2 : 2; q.fillStyle = 'rgba(92,70,150,0.3)'; q.fillRect(pouchX + 3 + sx, pouchY + 12, 25, 23); }   // a lilac shadow
    // the clutter of a lived-in module: a strapped extinguisher across from the pouch, a checklist and a drawing from home taped up
    {
      const ex = lay.pouchLeft ? G - 22 : 12, ey = 58 + Math.floor(V() * 8);
      const exOn = W() < 0.3 + CLUT * 0.6 && clearOf(ex, ey - 4, 9, 24) && PROPN-- > 0;
      if (exOn) for (let y = 0; y < 20; y++) for (let x = 0; x < 9; x++) { const rx = Math.abs(x - 4); if (y < 3 && rx > 2) continue; if (rx > 4) continue; let col = rx === 4 ? '#9a3048' : x < 3 ? '#ff9a9a' : x > 5 ? '#d04a5a' : '#f2646e'; if (y < 3) col = y === 0 ? '#6a6690' : '#8c88ac'; if (y === 7 || y === 15) col = x < 3 ? '#e8e4f6' : '#b8b4d4'; if (y > 9 && y < 13 && rx < 3) col = y === 10 ? '#f4f0e0' : '#e8e2cc'; D(ex + x, ey + y, col); }
   // the hose, stepping 1:1
      const cbx = lay.pouchLeft ? 12 : G - 24, cby = 80;
      const cbOn = W() < 0.25 + CLUT * 0.7 && clearOf(cbx, cby - 1, 11, 16) && (cby > pouchY + 36 || cby + 16 < pouchY) && PROPN-- > 0;
      if (cbOn) for (let y = 0; y < 15; y++) for (let x = 0; x < 11; x++) { let col = x === 0 || x === 10 || y === 14 ? '#6a4a2a' : y < 2 ? '#8a6a3a' : '#f2eee2'; if (y >= 4 && y < 13 && x > 1 && x < 9 && (y % 2 === 0)) col = (x === 2) ? (y < 9 ? '#2e8a3a' : '#9a9aa4') : x < 4 + ((y * 7) % 5) ? '#7a7a88' : col; D(cbx + x, cby + y, col); }
      if (cbOn) for (let x = 3; x < 8; x++) D(cbx + x, cby - 1, '#c8ccd4');
      const dwx = Math.round(BCx + (lay.pouchLeft ? -BHW * 0.9 : BHW * 0.45)), dwy = Math.round(BCy - BHH * 0.82);
      const dwOn = W() < 0.3 + CLUT * 0.7 && !great && !(MOD === 'capsule' && facing === 'Cupola') && clearOf(dwx, dwy - 1, 11, 10) && PROPN-- > 0;
      if (dwOn) for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) { let col = "#f8f4ea"; if (y > 5) col = '#7ac05a'; if (Math.hypot(x - 2.5, y - 2.5) < 1.8) col = '#f8c830'; if (x >= 5 && x <= 8 && y >= 3 && y <= 5) col = y === 3 && (x === 5 || x === 8) ? '#f8f4ea' : y === 3 ? '#d84a3a' : '#e8a070'; if (x === 0 || y === 0 || x === 10 || y === 8) col = '#d8d2c4'; D(dwx + x, dwy + y, col); }
      if (dwOn) { D(dwx + 4, dwy - 1, '#c8ccd4'); D(dwx + 5, dwy - 1, '#c8ccd4'); D(dwx + 6, dwy - 1, '#c8ccd4'); }
      // a busy cabin has more stuck to its walls: velcro squares, stickers and notes, a bungee net (an empty one has none)
      const nCl = 0;   // (round 2) no stickers or notes: calm walls
      for (let j = 0; j < nCl; j++) {
        const kind = Math.floor(W() * 4), cx0 = Math.floor(6 + W() * (G - 18)), cy0 = Math.floor(6 + W() * (G - 18)), sw = kind === 3 ? 12 : kind === 2 ? 6 : 4, sh = kind === 3 ? 8 : kind === 2 ? 7 : 4;
        if (!clearOf(cx0, cy0, sw, sh) || cx0 + sw > pouchX - 3 && cx0 < pouchX + 33 && cy0 + sh > pouchY - 3 && cy0 < pouchY + 37) continue;
        const sc2 = ['#d84a3a', '#3a6ad0', '#e8c040', '#3aa85a', '#f4f0e6'][Math.floor(W() * 5)];
        for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
          let col;
          if (kind === 0) col = y % 2 ? '#c8c4d8' : '#e2def0';                                               // velcro
          else if (kind === 1) col = x === 0 || y === 0 || x === sw - 1 || y === sh - 1 ? '#6a6690' : sc2;           // a sticker
          else if (kind === 2) col = y === 0 ? sc2 : y % 2 === 0 && x > 0 && x < sw - 1 ? '#8a8a96' : '#f2eee2';      // a note
          else col = y === 0 ? '#d8d4ec' : y === sh - 1 || x === 0 || x === sw - 1 ? '#7a76a0' : y === 3 && x > 2 && x < sw - 3 ? '#fbf8ff' : '#b0acce';   // a stowage box
          if (col) D(cx0 + x, cy0 + y, col);
        }
      }
    }
    // the pouch's fabric (a ramp from the rolled colour) and its sewn-on badge, one of seven (the variety pass)
    const hmix = (a2, b2, k2) => '#' + [16, 8, 0].map(s => Math.round((hex(a2) >> s & 255) * (1 - k2) + (hex(b2) >> s & 255) * k2).toString(16).padStart(2, '0')).join('');
    const PBC = { '#3a4a7a': '#8a9ae0', '#c8641e': '#f4a26a', '#5a6a2a': '#a8c070', '#a8302a': '#ec7a80', '#1e7a80': '#5ec4c4', '#5a5e68': '#b0a8d0', '#c89a1e': '#f4cc5c', '#6a3a8a': '#b08ae0' }[S0.pouch] || S0.pouch, PBR = [hmix(PBC, '#3a2a60', 0.3), hmix(PBC, '#3a2a60', 0.12), hmix(PBC, '#ffffff', 0.06), hmix(PBC, '#ffffff', 0.2), hmix(PBC, '#ffffff', 0.38), hmix(PBC, '#ffffff', 0.6)], POL = tone(PBC, 'ol');
    const badgeOn = F => {
      const b = S0.badge, gr = { rocket: '#4a5ab0', planet: '#6a4a9a', star: '#d85a6a', moon: '#4a5a9a', comet: '#3a8a9a', shield: '#f4f0e4', sun: '#5a8ad8' }[b];
      F(8, 17, 14, 10, POL); F(9, 18, 12, 8, gr); F(9, 18, 12, 1, '#f8d848'); F(9, 25, 12, 1, '#f8d848');
      if (b === 'rocket') { F(14, 20, 2, 4, '#f4f4f6'); F(14, 19, 2, 1, '#d83a32'); F(11, 21, 1, 1, '#ffffff'); F(18, 23, 1, 1, '#ffffff'); }
      else if (b === 'planet') { F(13, 20, 4, 4, '#e8964a'); F(14, 20, 2, 1, '#f8c87a'); F(10, 22, 10, 1, '#f4e0b0'); F(11, 19, 1, 1, '#ffffff'); }
      else if (b === 'star') { F(14, 19, 2, 6, '#f8e070'); F(12, 21, 6, 2, '#f8e070'); F(13, 20, 4, 4, '#f8e070'); F(14, 21, 2, 2, '#ffffff'); }
      else if (b === 'moon') { F(13, 19, 4, 6, '#f0ecd8'); F(15, 19, 2, 5, gr); F(12, 20, 1, 4, '#f0ecd8'); F(18, 20, 1, 1, '#ffffff'); F(11, 23, 1, 1, '#ffffff'); }
      else if (b === 'comet') { F(16, 20, 3, 3, '#ffffff'); F(13, 21, 3, 1, '#9ad8f0'); F(11, 22, 3, 1, '#5ab0d8'); F(14, 22, 2, 1, '#9ad8f0'); }
      else if (b === 'shield') { F(12, 19, 6, 4, '#2a4ab0'); F(13, 23, 4, 1, '#2a4ab0'); F(14, 24, 2, 1, '#2a4ab0'); F(14, 20, 2, 2, '#f8d848'); }
      else { F(13, 20, 4, 4, '#f8c830'); F(14, 19, 2, 6, '#f8c830'); F(12, 21, 6, 2, '#f8c830'); F(14, 21, 2, 2, '#fff4c0'); F(11, 19, 1, 1, '#f8e070'); F(18, 24, 1, 1, '#f8e070'); }
    };
    // the pouch, open and shut
    const pouch = (shut) => {
      const v = mk(30, 34), g = v.getContext('2d', leg ? { willReadFrequently: true } : undefined), F = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
      const top = shut ? 8 : 10;
      // a padded fabric pouch with real volume: it bulges toward us, lit from the porthole side, rounded at the corners
      const PB = PBR, lsx = lay.pouchLeft ? 1 : -1;
      for (let y = top; y < 33; y++) for (let x = 1; x < 29; x++) {
        const cxr = Math.min(x - 1, 28 - x), cyr = Math.min(y - top, 32 - y);
        if (cxr < 4 && cyr < 4 && (3.5 - cxr) ** 2 + (3.5 - cyr) ** 2 > 16) continue;   // (round 2) a soft pouch: corners rounded at 4 px
        if (cxr === 0 || cyr === 0 || (cxr < 4 && cyr < 4 && (3.5 - cxr) ** 2 + (3.5 - cyr) ** 2 > 9.5)) { F(x, y, 1, 1, POL); continue; }
        const u = (x - 14.5) / 13.5, w = (y - (top + 32) / 2) / ((32 - top) / 2), nz = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - w * w * 0.55));
        const l = 0.46 + u * lsx * 0.5 - w * 0.3 + (nz - 0.6) * 0.7;
        F(x, y, 1, 1, PB[Math.max(0, Math.min(5, Math.floor(l * 4.6 + 0.9)))]);
      }
      // the rim light along the edge that faces the porthole, and the hem stitched along the bottom
      for (let y = top + 3; y < 30; y++) F(lsx > 0 ? 27 : 2, y, 1, 1, PB[4]);
      for (let x = 4; x < 26; x += 3) F(x, 30, 1, 1, PB[0]);
      if (shut) { F(1, 4, 28, 6, POL); F(2, 5, 26, 4, PB[2]); for (let x = 3; x < 27; x++) F(x, 9, 1, 1, x % 2 ? '#c8ccd4' : '#6a6e78'); F(24, 8, 3, 4, '#e8c060'); }
      else { F(2, top + 1, 26, 4, PBR[0]); for (let x = 3; x < 27; x++) { F(x, top + 1, 1, 1, x % 2 ? '#c8ccd4' : '#6a6e78'); F(x, top + 4, 1, 1, x % 2 ? '#6a6e78' : '#c8ccd4'); } F(1, 0, 28, top, POL); for (let x = 2; x < 28; x++) { const u = (x - 14.5) / 13.5 * lsx; F(x, 1, 1, top - 2, u > 0.45 ? PB[3] : u > -0.2 ? PB[2] : u > -0.7 ? hmix(PB[1], PB[2], 0.5) : PB[1]); } F(2, 1, 26, 1, PB[4]); F(26, top - 1, 3, 4, '#e8c060'); }
      // (round 2) the flap's top corners rounded off
      { const y0 = shut ? 4 : 0; for (const [x, y] of [[1, y0], [2, y0], [1, y0 + 1], [28, y0], [27, y0], [28, y0 + 1]]) g.clearRect(x, y, 1, 1); for (const x of [2, 27]) F(x, y0 + 1, 1, 1, POL); }
      badgeOn(F);
      return v;
    };
    const pouchOpen = pouch(false), pouchShut = pouch(true);
    const RIMC = { 'Earth by Day': '#bfe2ff', 'Earth at Night': '#9ab8ff', 'The Moon': '#f0f0e8', 'Sunrise': '#ffc890', 'Deep Stars': '#d0b0ff' }[view];
    // ---------- the camera's turn: the cabin is drawn upright, then turned a quarter at a time (and mirrored) onto the picture ----------
    const CS = [1, 0, -1, 0][ROT], SN = [0, 1, 0, -1][ROT], HG = G / 2;
    const toScr = (x, y) => { let u = x - HG; const v = y - HG; if (FLIP) u = -u; return [u * CS - v * SN + HG, u * SN + v * CS + HG]; };
    const toScn = (x, y) => { const u = x - HG, v = y - HG; let u2 = u * CS + v * SN; const v2 = -u * SN + v * CS; if (FLIP) u2 = -u2; return [u2 + HG, v2 + HG]; };
    const rectMap = (r, fn) => { const p = fn(r.x, r.y), q = fn(r.x + r.w, r.y + r.h); return { x: Math.min(p[0], q[0]), y: Math.min(p[1], q[1]), w: Math.abs(q[0] - p[0]), h: Math.abs(q[1] - p[1]) }; };
    const ovl = (p, q) => Math.max(0, Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y));
    // the near handrail crosses one front corner (on most prints), the loose strap with it
    const NRL = !lay.pouchLeft, NRT = lay.railTop, RAIL = W() < 0.22 + CLUT * 0.45 && !(PROPN0 > 0 && PROPN < PROPN0);
    const railR = { x: NRL ? -2 : G - 46, y: NRT ? -4 : UY - 28, w: 48, h: 32 };
    // the hero's name lives in a clear strip along the bottom of the picture (the top when the pouch or the rail is in the way):
    // the floating things are kept out of it, so it never sits on anything
    const tagW = c.type.face('micro').width(HERO.short) + 7;
    const TAG = (() => {
      const pr = rectMap({ x: pouchX - 3, y: pouchY - 14, w: 36, h: 51 }, toScr), rr = RAIL ? rectMap(railR, toScr) : { x: 0, y: 0, w: 0, h: 0 }, pref = Math.floor(W() * 3);
      const xs = [7, Math.round((G - tagW) / 2), G - 7 - tagW], best = [];
      const winOn = r => { let n = 0; for (let yy = r.y; yy < r.y + r.h; yy += 2) for (let xx = r.x; xx < r.x + r.w; xx += 2) { const p = toScn(xx + 0.5, yy + 0.5); if (wdAt(p[0], p[1]) < 6) n++; } return n; };   // (round 3) the name is never set on the window or its rim
      for (const top of [0, 1]) for (let j = 0; j < 3; j++) { const x = xs[(pref + j) % 3], y = top ? 5 : G - 15, r = { x: x - 2, y: y - 2, w: tagW + 4, h: 13 }; best.push([ovl(r, pr) * 4 + ovl(r, rr) + top * 30 + winOn(r) * 8, x, y]); }
      best.sort((p, q) => p[0] - q[0]); return { x: best[0][1], y: best[0][2], w: tagW, top: best[0][2] < G / 2 };
    })();
    const TAGS = rectMap({ x: TAG.x - 4, y: TAG.y - 4, w: TAG.w + 8, h: 17 }, toScn);   // the strip in the cabin's own coordinates
    // where the hero likes to float (in the cabin's coordinates): in B along a line from the window, so the shaft runs through it
    const HE = (() => { const f = HERO.fr[0]; return Math.max(-f.bx0, f.bx1, -f.by0, f.by1); })();
    const lightHero = (() => { const f = HERO.fr[0], d = f.img.getContext('2d').getImageData(0, 0, f.D, f.D).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { s += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; n++; } return n ? s / n / 255 : 0.5; })();
    const BEACON = light === 'Warning Red';
    const SRC = (() => { if (!BEACON || LOOK === 'A') return { x: ph.x, y: ph.y, r: ph.r }; return null; })();
    let HX, HY, HBACK = 0;
    {
      const lo = Math.min(HG, 6 + HE), hi = Math.max(HG, G - 6 - HE), cl = (v, a2, b2) => Math.max(a2, Math.min(b2, v));
      // (round 3) eight candidate homes, each wider than the last; the one with the least window behind it wins, so the hero is never
      // lost against a view of the same value
      const place = j => {
        let hx, hy; const wj = 1 + j * 0.3;
        if (LOOK === 'B') {
          const sx = SRC ? SRC.x : HG, sy = SRC ? SRC.y : HG, dc = Math.hypot(HG - sx, HG - sy), base = dc > 10 ? Math.atan2(HG - sy, HG - sx) : W() * 6.283, ang = base + (W() - 0.5) * 1.1 * Math.min(2.2, wj);
          const dist = SRC ? SRC.r * 0.7 + HE + 6 + W() * 22 * wj : 0;
          hx = SRC ? sx + Math.cos(ang) * dist : HG + (W() - 0.5) * 40 * wj; hy = SRC ? sy + Math.sin(ang) * dist : HG + (W() - 0.5) * 30 * wj;
        } else if (SHOT === 'far' && !great) { hx = BCx + (W() - 0.5) * BHW * wj; hy = BCy + (W() - 0.5) * BHH * wj; }
        else { const sp = (SHOT === 'close' ? 10 : 40) * wj; hx = HG + (W() - 0.5) * sp; hy = HG + 4 + (W() - 0.5) * sp * 0.7; }
        hx = cl(hx, lo, hi); hy = cl(hy, lo, hi);
        // out of the pouch's way and out of the name's strip
        if (hx + HE > pouchX - 4 && hx - HE < pouchX + 34 && hy + HE > pouchY - 15 && hy - HE < pouchY + 38) hx = cl(lay.pouchLeft ? pouchX + 36 + HE : pouchX - 6 - HE, lo, hi);
        const T2 = TAGS; if (hx + HE > T2.x && hx - HE < T2.x + T2.w && hy + HE > T2.y && hy - HE < T2.y + T2.h) { if (T2.w > T2.h) hy = cl(T2.y + T2.h / 2 < HG ? T2.y + T2.h + HE + 2 : T2.y - HE - 2, lo, hi); else hx = cl(T2.x + T2.w / 2 < HG ? T2.x + T2.w + HE + 2 : T2.x - HE - 2, lo, hi); }
        return [hx, hy];
      };
      const behind = (hx, hy) => { let g = 0, n = 0; const r = HE * 0.8; for (let yy = hy - r; yy <= hy + r; yy += 2) for (let xx = hx - r; xx <= hx + r; xx += 2) { n++; if (wdAt(xx, yy) < 4) g++; } return g / Math.max(1, n); };
      let best = null;
      for (let j = 0; j < 8; j++) { const p = place(j), sc = behind(p[0], p[1]) + j * 0.025; if (!best || sc < best[0]) best = [sc, p]; }
      HX = Math.round(best[1][0]); HY = Math.round(best[1][1]); HBACK = best[0];
    }
    // (round 3) the rest of the kit keeps together in one loose bunch, so the picture is the hero and one tidy group: most prints by
    // the pouch's mouth (just let out), some across the cabin from it. The spot is clear of the hero's home and the name's strip
    const CLU = (() => {
      const rest = kit.filter(k => k !== HERO).sort((p, q2) => q2.ct - p.ct || kit.indexOf(p) - kit.indexOf(q2)).slice(0, 2), cr = Math.sqrt(rest.reduce((s2, k) => s2 + (k.rb * 0.85) ** 2, 0)) * 1.1 + 2, nearW = W() < 0.62, near = kit.length <= 3 && nearW;   // (the loose ones only; when some are tucked in the pouch the loose ones keep away from it)
      const mx = pouchX + 15, my = pouchY + 12; let best = null;
      for (let y = 8; y <= G - 8; y += 3) for (let x = 8; x <= G - 8; x += 3) {
        const m = Math.min(cr, 26), dh = Math.hypot(x - HX, y - HY) - (HE + cr + 4), T2 = TAGS;
        let sc = (dh < 0 ? -dh * 6 : 0) + (x - m < 6 ? 6 - x + m : 0) * 4 + (x + m > G - 6 ? x + m - G + 6 : 0) * 4 + (y - m < 6 ? 6 - y + m : 0) * 4 + (y + m > G - 6 ? y + m - G + 6 : 0) * 4;
        if (x + m > T2.x && x - m < T2.x + T2.w && y + m > T2.y && y - m < T2.y + T2.h) sc += 40;
        if (Math.hypot(x - (pouchX + 15), y - (pouchY + 18)) < 20 + m * 0.6) sc += 30;
        const dm = Math.hypot(x - mx, y - my); sc += near ? dm * 0.35 : Math.max(0, 70 - dm) * 0.35;
        if (!best || sc < best[0]) best = [sc, x, y];
      }
      return { x: best[1], y: best[2], r: cr };
    })();
    // ---------- the light (the polish pass, round 3) ----------
    // A, the lit cabin: the ceiling's light strips light the whole cabin evenly; the window adds its own colour on its side; the far
    // end of the module falls off a little. Day is open and bright, Night low and blue, Warning Red a hard red with the window's light
    // shut out, Sleep Blue a soft blue near-monochrome. B, lights down: the cabin is in a readable low key and one hard shaft (from
    // the window, or on Warning Red from the red beacon) crosses the picture and lands on the hero.
    const ambJ = 0.9 + W() * 0.2;
    const KEYC = { 'Earth by Day': [0.6, 0.78, 1.0], 'Earth at Night': [0.34, 0.46, 0.86], 'The Moon': [0.84, 0.84, 0.8], 'Sunrise': [1.0, 0.64, 0.38], 'Deep Stars': [0.6, 0.44, 0.9] }[view];
    // (round 3) A: Night and Sleep a step up; Warning a mid, muted rose-grey cabin lit red only near its beacon. B: Day a real mid key,
    // Night and Sleep a step up, Warning a dark cool grey with the red beam the only red
    const LAMP = LOOK === 'A' ? { 'Day Shift': [1.0, 0.98, 0.94], 'Night Shift': [0.82, 0.78, 1.02], 'Warning Red': [1.0, 0.86, 0.88], 'Sleep Blue': [0.84, 0.9, 1.06] }[light]
      : { 'Day Shift': [0.77, 0.75, 0.74], 'Night Shift': [0.42, 0.43, 0.56], 'Warning Red': [0.38, 0.39, 0.44], 'Sleep Blue': [0.39, 0.47, 0.7] }[light];
    const AMB = LAMP.map(v => v * ambJ);
    if (LOOK === 'B') { const bc = hex(CB[1]), bk = W() * 0.4, bl = [bc >> 16, bc >> 8 & 255, bc & 255].map(v => v / 255); for (let ch = 0; ch < 3; ch++) AMB[ch] = AMB[ch] * (1 - bk) + bl[ch] * 0.42 * bk; }   // light bounced off the cabin's own walls
    const keyR = LMP.keyR + W() * 14, keyK = BEACON ? 0 : LMP.key * (light === 'Night Shift' ? 1.5 : light === 'Sleep Blue' ? 0.8 : 1) * (0.8 + W() * 0.4);
    const ocX = HG + (W() - 0.5) * 60, ocY = HG + (W() - 0.5) * 44, ocK = LOOK === 'A' ? 0 : 0.2 + W() * 0.12;
    // near-monochrome shifts: Sleep Blue turns everything toward one blue, Warning Red toward one red (the hero keeps more of its own colour)
    const MONO = light === 'Sleep Blue' ? [0.5, 0.74, 1.3, LOOK === 'A' ? 0.5 : 0.62] : light === 'Warning Red' ? (LOOK === 'A' ? [1.3, 0.78, 0.74, 0.22] : [0.94, 0.99, 1.12, 0.86]) : null, MONOPRE = LOOK === 'B' && light === 'Warning Red';
    // A's Warning Red: a flashing beacon on the wall (where, per print) throws hard red near it; the cabin darkens away from it
    const BCN = LOOK === 'A' && BEACON ? (() => { const e = Math.floor(W() * 4), u = 0.15 + W() * 0.7; return { x: e === 0 ? 4 : e === 1 ? G - 5 : u * G, y: e === 2 ? 4 : e === 3 ? G - 5 : u * G, R: 26 + W() * 26 }; })() : null;
    const mono = (r, g, b, kk) => { const l = 0.3 * r + 0.59 * g + 0.11 * b; return [r + (l * MONO[0] - r) * kk, g + (l * MONO[1] - g) * kk, b + (l * MONO[2] - b) * kk]; };
    // the shaft (B): from its source toward the hero and on across the picture; it lights the walls (their seams show through),
    // stepping down along its length in dithered steps; its edges are dithered on a 4x4 Bayer; a pool where it lands on the hero
    const cabWarm = (() => { const [, C1, h1] = toLch(CB[2]); return C1 > 0.045 && ((h1 % 360) + 360) % 360 < 110; })();
    const KEYB = (BEACON ? [1.0, 0.34, 0.28] : light === 'Sleep Blue' ? [0.7, 0.84, 1.0] : light === 'Night Shift' ? KEYC.map((v, ch) => v * 0.55 + [0.5, 0.62, 1.0][ch] * 0.45) : cabWarm ? [1.0, 0.95, 0.88] : light === 'Day Shift' ? KEYC.map(v => v * 0.4 + 0.6) : KEYC).map((v, ch, A3) => v / Math.max(...A3));   // as bright as the brightest channel
    const BEAMK = LOOK === 'A' ? 0 : (BEACON ? 0.95 : { 'Earth by Day': 1.0, 'Sunrise': 1.0, 'The Moon': 0.92, 'Earth at Night': 0.8, 'Deep Stars': 0.8 }[view]) * (0.85 + W() * 0.3);
    const BS = SRC || (() => { const cand = [[HG, 3], [HG, G - 4], [3, HG], [G - 4, HG]].map(p => [Math.hypot(p[0] - HX, p[1] - HY), p]).sort((p, q) => q[0] - p[0]); return { x: cand[0][1][0], y: cand[0][1][1], r: 5 }; })();
    const bAng = Math.atan2(HY - BS.y, HX - BS.x), bdx = Math.cos(bAng), bdy = Math.sin(bAng), hDist = Math.max(8, Math.hypot(HX - BS.x, HY - BS.y));
    const r0 = Math.min(BS.r * 0.85, 20), bSpread = Math.min(Math.max((Math.min(HE * 1.25, 30) - r0) / hDist, 0.12 + W() * 0.3), 0.75), bLen = hDist + 50 + W() * 70, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const poolR = Math.min(36, HE * (lightHero < 0.3 ? 1.6 : 1.3) + 4), poolK = lightHero < 0.3 ? 0.9 : 0.5;
    const bmAt = (x, y) => {
      const rx = x + 0.5 - BS.x, ry = y + 0.5 - BS.y, al = rx * bdx + ry * bdy, pe = -rx * bdy + ry * bdx, wdt = r0 + al * bSpread, th = (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
      const pd = Math.hypot(x + 0.5 - HX, y + 0.5 - HY) / poolR, pool = pd < 1.25 ? poolK * Math.max(0, 1 - pd * pd * 0.64) : 0;
      if (al < BS.r * 0.3) return pool;
      const ed = (wdt - Math.abs(pe)) / 1.6; if (ed <= 0 || Math.min(1, ed) < th) return pool;
      const lv = Math.max(0, 1 - 0.75 * al / bLen), q4 = Math.floor(lv * 4 + th) / 4;
      const bar = SRC && Math.abs(((pe / wdt) * 2.5 + 0.5) % 1 - 0.5) < 0.05;
      return (bar ? 0.35 : 1) * q4 + pool;
    };
    const BM = new Float32Array(G * G); if (BEAMK) for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) BM[y * G + x] = glass[y * G + x] ? 0 : bmAt(x, y);
    const EF = new Float32Array(G * G * 3), RED = new Float32Array(G * G);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const fk = keyK * Math.round(Math.exp(-wd[y * G + x] / keyR) * 4) / 4;   // the window's light in four flat rings
      let f = 1;
      if (LOOK === 'A') {
        // the ceiling light: brightest overhead, a little lower toward the floor, and the far end of the module falls off
        f = 1.05 - 0.14 * y / G;
        if (!great) { const gm = geo(x + 0.5, y + 0.5); f *= gm.side === 'K' ? 0.7 : 1 - 0.3 * Math.max(0, Math.min(1, (1 / gm.d - 1) / (1 / SB - 1))); }
        if (BCN) { const n0 = Math.exp(-((x + 0.5 - BCN.x) ** 2 + (y + 0.5 - BCN.y) ** 2) / (BCN.R * BCN.R)), nr = n0 > 0.6 ? 0.8 : n0 > 0.3 ? 0.45 : n0 > 0.12 ? 0.2 : 0; f *= 0.86 + 0.2 * nr; RED[y * G + x] = nr; }
      }
      const rr = Math.hypot((x + 0.5 - ocX) / (G * 0.5), (y + 0.5 - ocY) / (G * 0.5)), ss = Math.max(0, Math.min(1, (rr - 0.5) / 0.7)), oc = 1 - ocK * ss * ss * (3 - 2 * ss);
      for (let ch = 0; ch < 3; ch++) EF[(y * G + x) * 3 + ch] = (AMB[ch] * f + KEYC[ch] * fk) * oc + KEYB[ch] * BEAMK * BM[y * G + x] + (BCN ? [0.62, 0.04, 0.02][ch] * RED[y * G + x] : 0);
    }
    // (round 3, A) the hero always stands off the wall behind it: if the two are close in value the wall there is darkened (a light or
    // mid hero) or lifted (a dark one), in a soft disc round the hero's home
    const HALO = (() => {
      if (LOOK !== 'A' || true) return 0;   // (the cute pass) no halo: the hero's outline and shadow stand it off the wall
      const id = q.getImageData(0, 0, G, G).data; let s = 0, n = 0;
      for (let y = Math.max(0, Math.round(HY - HE)); y < Math.min(G, HY + HE); y++) for (let x = Math.max(0, Math.round(HX - HE)); x < Math.min(G, HX + HE); x++) { const i = y * G + x, j = i * 4; s += (0.3 * id[j] * EF[i * 3] + 0.59 * id[j + 1] * EF[i * 3 + 1] + 0.11 * id[j + 2] * EF[i * 3 + 2]) / 255; n++; }
      const wl = n ? s / n : 0.5, df = lightHero - wl;
      return Math.abs(df) > 0.32 ? 0 : (lightHero > 0.36 ? -1 : 1) * (0.34 - Math.abs(df)) * (lightHero > 0.36 ? 0.9 : 1.1);
    })();
    const Eat = (x, y) => { const i = (Math.max(0, Math.min(G - 1, Math.round(y))) * G + Math.max(0, Math.min(G - 1, Math.round(x)))) * 3; return [EF[i], EF[i + 1], EF[i + 2]]; };
    const KN = LOOK === 'A' ? [190, 62] : [165, 64], knee = v => v < KN[0] ? v : KN[0] + KN[1] * (1 - Math.exp(-(v - KN[0]) / KN[1]));   // B's peak stays below white   // highlights roll off instead of clipping flat
    {
      const LS = (LOOK === 'A' ? { 'Day Shift': [255, 252, 244], 'Night Shift': [255, 220, 170], 'Warning Red': [255, 196, 186], 'Sleep Blue': [196, 214, 255] } : { 'Day Shift': [232, 226, 212], 'Night Shift': [90, 106, 164], 'Warning Red': [120, 124, 136], 'Sleep Blue': [104, 126, 190] })[light];
      const im = q.getImageData(0, 0, G, G), dd = im.data, EQ = [0, 0, 0];
      for (let y = 0; y < wall.Y + 1; y++) for (let x = 0; x < G; x++) {
        if (!inRound(x, y, { x: wall.x + 2, y: wall.y + 2, X: wall.X - 2, Y: wall.Y - 2 }, rad - 2)) continue;
        if (glass[y * G + x]) continue;
        const i = (y * G + x) * 4, e = (y * G + x) * 3, w0 = wd[y * G + x];
        const strip = STR[y * G + x];
        // (the cute pass) the light comes in flat steps, not a smooth blend: its level is rounded to steps of 0.06, the window's
        // bloom to two rings
        const bx = Math.exp(-w0 / 4), bloom = LMP.bloom * (bx > 0.6 ? 1 : bx > 0.3 ? 0.5 : 0) * (BEACON ? 0 : 1);
        { const l0 = 0.3 * EF[e] + 0.59 * EF[e + 1] + 0.11 * EF[e + 2], lq = Math.max(0.06, Math.round(l0 / 0.06) * 0.06) / Math.max(0.01, l0); EQ[0] = EF[e] * lq; EQ[1] = EF[e + 1] * lq; EQ[2] = EF[e + 2] * lq; }
        let b3 = [dd[i], dd[i + 1], dd[i + 2]];
        if (MONO && MONOPRE) b3 = mono(b3[0], b3[1], b3[2], MONO[3]);   // B's Warning: the cabin goes a cool grey before it is lit, so the beam stays the only red
        let v3 = [0, 1, 2].map(ch => knee(b3[ch] * Math.min(LMP.cap, EQ[ch]) + 255 * KEYC[ch] * bloom));
        if (LOOK === 'B' && !BEACON && BM[y * G + x] > 0) { const l = 0.3 * v3[0] + 0.59 * v3[1] + 0.11 * v3[2], wk = Math.min(0.5, BM[y * G + x] * 0.4); v3 = v3.map(v => v + (l - v) * wk); }   // strong light washes a colour toward white a little
        if (MONO && !MONOPRE) v3 = mono(v3[0], v3[1], v3[2], MONO[3]);
        if (strip) v3 = v3.map((v, ch) => v + (LS[ch] - v) * strip);
        { const lum = 0.3 * v3[0] + 0.59 * v3[1] + 0.11 * v3[2]; if (lum < 100 && lum > 0) { const kk = (100 - (100 - lum) * 0.3) / lum; v3 = v3.map(v => v * kk); } }   // (round 3) no dark corners: the cabin never goes below a tinted mid
        if (HALO) { const hk = 1 + HALO * Math.exp(-((x + 0.5 - HX) ** 2 + (y + 0.5 - HY) ** 2) / (HE * HE * 2.4)); v3 = v3.map(v => v * hk); }
        for (let ch = 0; ch < 3; ch++) dd[i + ch] = Math.max(0, Math.min(255, Math.round(v3[ch])));
      }
      q.putImageData(im, 0, 0);
      // the pouch hangs in the same light
      for (const pc of [pouchOpen, pouchShut]) { const pg = pc.getContext('2d'), pi = pg.getImageData(0, 0, 30, 34), pd = pi.data; for (let y = 0; y < 34; y++) for (let x = 0; x < 30; x++) { const j = (y * 30 + x) * 4; if (!pd[j + 3]) continue; const E = Eat(pouchX + x, pouchY + y); let v3 = [0, 1, 2].map(ch => knee(pd[j + ch] * Math.min(LMP.cap, LMP.itemFloor + (1 - LMP.itemFloor) * E[ch] * 1.1))); if (MONO) v3 = mono(v3[0], v3[1], v3[2], MONO[3] * 0.8); for (let ch = 0; ch < 3; ch++) pd[j + ch] = Math.max(0, Math.min(255, Math.round(v3[ch]))); } pg.putImageData(pi, 0, 0); }
      // the things (all but the hero) turn toward the shift's one colour too
      if (MONO) { const at0 = kit[0].fr[0].at, ag = at0.getContext('2d'); for (const k of kit) { if (k === HERO) continue; const y0 = k.fr[0].ay, hh = k.fr[0].D * NT, ww = k.fr[0].D * 2, ai = ag.getImageData(0, y0, ww, hh), ad = ai.data; for (let j = 0; j < ad.length; j += 4) { if (!ad[j + 3] || j / 4 % ww >= k.fr[0].D) continue; const v3 = mono(ad[j], ad[j + 1], ad[j + 2], MONO[3] * 0.85); for (let ch = 0; ch < 3; ch++) ad[j + ch] = Math.max(0, Math.min(255, Math.round(v3[ch]))); } ag.putImageData(ai, 0, y0); } }
    }
    // the floating things take the light where they are: a scratch canvas multiplies each by the light at its middle
    const litCv = mk(8, 8), lq = litCv.getContext('2d', leg ? { willReadFrequently: true } : undefined);
    { let mD = 8; for (const k of kit) mD = Math.max(mD, k.fr[0].D); litCv.width = mD; litCv.height = mD; }
    const litOf = (k, f, x, y) => {
      if (k === HERO) return [f.at, 0, f.ay];
      const E = Eat(x, y), cap = LOOK === 'B' ? 0.84 : 1, fl = LMP.itemFloor, om = 1 - fl;
      const r = Math.round(255 * Math.min(cap, fl + om * E[0] * 1.15));
      const g = Math.round(255 * Math.min(cap, fl + om * E[1] * 1.15));
      const b = Math.round(255 * Math.min(cap, fl + om * E[2] * 1.15));
      const key = (f.ay << 24) ^ (r << 16) ^ (g << 8) ^ b;
      if (k._litCv && k._litKey === key) return [k._litCv, 0, 0];
      if (!k._litCv) { k._litCv = mk(f.D, f.D); k._litCtx = k._litCv.getContext('2d', leg ? { willReadFrequently: true } : undefined); }
      k._litKey = key;
      const c2 = k._litCtx;
      c2.globalCompositeOperation = 'source-over'; c2.clearRect(0, 0, f.D, f.D); c2.drawImage(f.at, 0, f.ay, f.D, f.D, 0, 0, f.D, f.D);
      c2.globalCompositeOperation = 'multiply'; c2.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')'; c2.fillRect(0, 0, f.D, f.D);
      c2.globalCompositeOperation = 'destination-in'; c2.drawImage(f.at, 0, f.ay, f.D, f.D, 0, 0, f.D, f.D); c2.globalCompositeOperation = 'source-over';
      return [k._litCv, 0, 0];
    };
    // the hero's own pool of light: an added glow behind it, in the key's colour warmed by the lamp
    const MOTES = []; if (BEAMK) for (let m = 0; m < 26; m++) MOTES.push({ a: W(), s: 0.015 + W() * 0.03, p: W(), ph: W() * 6.28, col: 'rgb(' + KEYB.map(v => Math.round(v * (110 + W() * 90))).join(',') + ')' });
    const RIMK = BEACON ? '#ff9a88' : RIMC, HDARK = hmix(CB[4], '#06070e', 0.6);
    // the side of a thing facing the light catches it: its outline pixels facing that way (one of sixteen), painted once and kept
    const rimImg = (f, di, col) => { f.rim = f.rim || {}; const key = di + col; if (f.rim[key]) return f.rim[key]; const v = mk(f.D, f.D), g2 = v.getContext('2d', leg ? { willReadFrequently: true } : undefined), rp = f.rimPx, ux = Math.cos(di / 16 * 6.2832), uy = Math.sin(di / 16 * 6.2832); g2.fillStyle = col; for (let j = 0; j < rp.length; j += 4) if (di < 0 || rp[j + 2] * ux + rp[j + 3] * uy > 0.6) g2.fillRect(rp[j], rp[j + 1], 1, 1); return (f.rim[key] = v); };
    const GLOWK = LOOK === 'A' && (lightHero > 0.6 || HALO < 0) ? 0 : LMP.glow;
    const heroGlow = (() => { const R2 = Math.round(HERO.fr[0].R * 1.25 + 8), v = mk(R2 * 2, R2 * 2), g2 = v.getContext('2d', leg ? { willReadFrequently: true } : undefined), gr = g2.createRadialGradient(R2, R2, 0, R2, R2, R2), cc = KEYC.map((v2, ch) => Math.round(255 * Math.min(1, v2 * 0.6 + LAMP[ch] * 0.4))); gr.addColorStop(0, 'rgba(' + cc + ',' + GLOWK + ')'); gr.addColorStop(0.55, 'rgba(' + cc + ',' + GLOWK * 0.35 + ')'); gr.addColorStop(1, 'rgba(' + cc + ',0)'); g2.fillStyle = gr; g2.fillRect(0, 0, R2 * 2, R2 * 2); return { v, R2 }; })();
    const mouth = { x: pouchX + 15, y: pouchY + 12 };
    const nearCv = mk(G, G), nq = nearCv.getContext('2d', leg ? { willReadFrequently: true } : undefined);
    {
      // (the cute pass) a chunky butter-yellow tube, stepping exactly 2:1 across the corner, drawn a column at a time
      const N = (x, y, col) => { if (x >= 0 && y >= 0 && x < G && y < G) { nq.fillStyle = col; nq.fillRect(x, y, 1, 1); } };
      const TUBE = ['#8a5238', '#fff6d8', '#ffe39a', '#f8cc62', '#f8cc62', '#dca048', '#8a5238'], BR2 = ['#6a6690', '#e8e4f6', '#b8b4d4', '#6a6690'];
      const x0 = NRL ? -2 : G + 1, yA = (NRT ? -2 : UY - 18) - 3, dir = NRL ? 1 : -1;
      for (let i = 0; i <= 48; i++) { const x = x0 + dir * i, y = yA + (i >> 1); TUBE.forEach((col, w) => N(x, y + w, col)); }
      // its brackets bolted to the wall
      for (const i of [12, 38]) { const x = x0 + dir * i, y = yA + (i >> 1); for (let w = 0; w < 5; w++) BR2.forEach((col, j) => N(x + j - 1, NRT ? y - 1 - w : y + 7 + w, col)); }
      // a pink tape label round the rail
      for (let i = 24; i < 28; i++) { const x = x0 + dir * i, y = yA + (i >> 1); for (let w = 1; w < 6; w++) N(x, y + w, w === 1 ? '#ffe0ea' : w < 5 ? '#ff9cbc' : '#e07898'); }
    }
    const strapX = NRL ? 30 : G - 30, strapY0 = NRT ? 14 : UY - 10;

    // ---------- drifting ----------
    let bursts = 0;
    const box = { x: 5, y: 5, X: G - 5, Y: G - 5 };
    const toward = Math.atan2(55 - mouth.y, G / 2 - mouth.x);
    let stowed = false, stowT = -9, stowN = 0, stowSnd = 0, starT = -9, puffs = [], gulpT = -9;
    const release = (k, i, delay) => { k.grace = 1.1; const ang = toward + (k.q[0] - 0.5) * 1.6 + Math.sin(bursts * 2.2 + i * 1.7) * 0.5, sp = 10 + k.q[1] * 16; k.x = mouth.x; k.y = mouth.y; k.vx = Math.cos(ang) * sp; k.vy = Math.sin(ang) * sp; k.spin = (k.q[2] - 0.5) * 1.4 || 0.2; k.rot = (i * 5 + bursts * 3) % NT; k.wait = delay; k.held = false; k.inside = false; k.tuck = null; k.loud = -9; k.inT = -9; };
    kit.forEach((k, i) => release(k, i, i * 0.35));
    // (round 3) fewer things loose: the hero and at most two others float; the rest are still tucked in the open pouch, each poking out
    // of its mouth stood on end (drag one out, or tap the pouch and everything comes out)
    const TUCK = (() => {
      const loose = kit.filter(k => k !== HERO).sort((p, q2) => q2.ct - p.ct || kit.indexOf(p) - kit.indexOf(q2)).slice(0, 2), tk = kit.filter(k => k !== HERO && !loose.includes(k)), m = tk.length;
      tk.sort((p, q2) => Math.max(q2.fr[0].D, 0) - Math.max(p.fr[0].D, 0));   // the biggest at the back
      tk.forEach((k, j) => { let br = 0, bh = -1; k.fr.forEach((f, r) => { const h = f.by1 - f.by0; if (h > bh + 0.5) { bh = h; br = r; } }); const f = k.fr[br];
        const sx = m > 1 ? (j / (m - 1) - 0.5) * Math.min(18, 6 * (m - 1)) : 0, lift = (m - 1 - j) % 2 ? 0 : 3;
        Object.assign(k, { tuck: j, rot: br, wait: 0, vx: 0, vy: 0, spin: 0, grace: 0, x: Math.round(pouchX + 15 + sx), y: Math.round(pouchY + 13 - Math.round(bh * 0.62) - lift - f.by0) }); });
      return tk;
    })();
    let bonk = 0, now = 0;
    let happyT = -9, WINSA = null; const CPOS = [];   // happyT: the hero was just tapped or flung (a critter with it cheers)
    const frameOf = k => k === HERO ? k.fr[0] : k.fr[((Math.round(k.rot) % NT) + NT) % NT];
    const drops = [];
    const hit = (k, v, ax) => { if (now - k.loud < 4) bonk = Math.max(bonk, v); if (v > 30) { k.sq = now; k.sqA = ax; k.sqV = Math.min(1, v / 90); } if (k.toy === 'wobble' && v > 40 && live) for (let j = 0; j < 3 && drops.length < 8; j++) drops.push({ x: k.x, y: k.y, vx: -k.vx * 0.3 + (j - 1) * 14, vy: -k.vy * 0.3 + (j - 1) * 9 + (ax ? 0 : (j - 1) * 6), r: j === 1 ? 1.5 : 1, born: now }); };
    let live = false;
    function physics(dt) {
      // everything keeps out of the name's strip
      const HT = TAGS;
      for (const k of kit) {
        if (!k.held && !k.inside && k.wait <= 0 && k.tuck == null) {
          const f = frameOf(k), nx = Math.max(HT.x, Math.min(HT.x + HT.w, k.x)), ny = Math.max(HT.y, Math.min(HT.y + HT.h, k.y)), ex = k.x - nx, ey = k.y - ny, ed = Math.hypot(ex, ey), rr = Math.max(f.bx1 - f.bx0, f.by1 - f.by0) / 2 + 2;
          if (ed < rr) { const wide = HT.w > HT.h, ux = ed > 0.01 ? ex / ed : wide ? 0 : (k.x < HT.x + HT.w / 2 ? -1 : 1), uy = ed > 0.01 ? ey / ed : wide ? (k.y < HT.y + HT.h / 2 ? -1 : 1) : 0, push = (rr - ed) * 3 * dt + (ed < 0.01 ? 2 * dt : 0); k.vx += ux * push * 6; k.vy += uy * push * 6; if (ed < rr * 0.6) { k.x += ux * (rr * 0.6 - ed) * dt * 4; k.y += uy * (rr * 0.6 - ed) * dt * 4; } }
        }
      }
      for (const k of kit) {
        if (k.held || k.inside || k.tuck != null) continue;
        if (k.wait > 0) { k.wait -= dt; continue; }
        if (k.grace > 0) k.grace -= dt;
        if (live && zipT < 0 && !stowed && k.grace <= 0 && now - (k.flung || -99) < 6 && Math.hypot(k.x - mouth.x, k.y - mouth.y) < 10) { k.inside = true; k.inT = now; k.inX = k.x; k.inY = k.y; gulpT = now; stowSnd = 1; continue; }
        k.x += k.vx * dt; k.y += k.vy * dt; if (k !== HERO) k.rot += k.spin * dt * 0.3;   // a lazy tumble, a quarter turn at a time const damp = Math.max(0, 1 - dt * 0.05); k.vx *= damp; k.vy *= damp;
        // a gentle stir of cabin air keeps everything moving a little
        k.vx += Math.sin(k.y * 0.05 + k.q[0] * 6 + now * 0.1) * dt * 0.8; k.vy += Math.cos(k.x * 0.05 + k.q[1] * 6) * dt * 0.8;
        const sp = Math.hypot(k.vx, k.vy); if (sp < 2.5) { k.vx *= 1 + dt; k.vy *= 1 + dt; }
        // on some prints the things drift together round the hero in a loose swarm
        if (k !== HERO && now - (k.flung || -99) > 4) { const cl = 0.5 + GATHER; k.vx += (CLU.x - k.x) * cl * dt; k.vy += (CLU.y - k.y) * cl * dt; k.vx *= 1 - dt * 0.35; k.vy *= 1 - dt * 0.35; }   // (round 3) back to the bunch a while after a fling
        // (round 3) the hero's home is kept clear: the others are eased out of it (in B, out of the pool of light where the shaft lands)
        if (k !== HERO) { const ex = k.x - HX, ey = k.y - HY, ed = Math.hypot(ex, ey) || 0.01, rr = (LOOK === 'B' ? Math.max(poolR, HE) : HE) + k.r + 4; if (ed < rr) { const push = (rr - ed) * 1.6 * dt; k.vx += ex / ed * push; k.vy += ey / ed * push; } }
        // the hero drifts back to the middle of the cabin a while after it is flung
        if (k === HERO && now - (k.flung || -99) > 3) { k.vx += (HX - k.x) * 1.1 * dt; k.vy += (HY - k.y) * 1.1 * dt; k.vx *= 1 - dt * 0.5; k.vy *= 1 - dt * 0.5; }
        // the pouch and the porthole are left a little room
        for (const [ox, oy, rr, kk] of [[pouchX + 15, pouchY + 14, 25, 3.2], [ph.x, ph.y, great || MOD !== 'capsule' ? 0 : 14, 0.5]]) { const ex = k.x - ox, ey = k.y - oy, ed = Math.hypot(ex, ey) || 0.01; if (ed < rr + k.r) { const push = (rr + k.r - ed) * kk * dt; k.vx += ex / ed * push; k.vy += ey / ed * push; } }
        const f = frameOf(k);
        if (k.x + f.bx0 < box.x) { k.x = box.x - f.bx0; hit(k, Math.abs(k.vx), 0); k.vx = Math.abs(k.vx) * 0.85; k.spin = -k.spin; } if (k.x + f.bx1 > box.X) { k.x = box.X - f.bx1; hit(k, Math.abs(k.vx), 0); k.vx = -Math.abs(k.vx) * 0.85; k.spin = -k.spin; }
        if (k.y + f.by0 < box.y) { k.y = box.y - f.by0; hit(k, Math.abs(k.vy), 1); k.vy = Math.abs(k.vy) * 0.85; } if (k.y + f.by1 > box.Y) { k.y = box.Y - f.by1; hit(k, Math.abs(k.vy), 1); k.vy = -Math.abs(k.vy) * 0.85; }
      }
      for (let i = 0; i < kit.length; i++) for (let j = i + 1; j < kit.length; j++) {
        const a2 = kit[i], b2 = kit[j]; if (a2.inside || b2.inside || a2.wait > 0 || b2.wait > 0 || a2.tuck != null || b2.tuck != null) continue;
        const dx = b2.x - a2.x, dy = b2.y - a2.y, d = Math.hypot(dx, dy) || 0.01, min = a2 === HERO || b2 === HERO ? a2.r + b2.r : (a2.rb + b2.rb) * 0.8;
        // things keep a little personal space, so they spread through the cabin instead of clumping
        // and give the hero a wide berth: it holds the middle, the others move away from it
        const hh = a2 === HERO ? 1 : b2 === HERO ? 2 : 0, sm = hh ? SPACE + 6 : 1.5;   // (round 3) the bunch packs close; the hero keeps its berth
        if (d < min + sm && !a2.held && !b2.held) { const push = (min + sm - d) * (hh ? 2.2 : 0.9) * dt; if (hh !== 1) { a2.vx -= dx / d * push; a2.vy -= dy / d * push; } if (hh !== 2) { b2.vx += dx / d * push; b2.vy += dy / d * push; } }
        if (d >= min) continue;
        const ux = dx / d, uy = dy / d, ov = min - d, wa = a2.held ? 0 : 1, wb = b2.held ? 0 : 1, tw = wa + wb || 1;
        a2.x -= ux * ov * wa / tw; a2.y -= uy * ov * wa / tw; b2.x += ux * ov * wb / tw; b2.y += uy * ov * wb / tw;
        const rv = (b2.vx - a2.vx) * ux + (b2.vy - a2.vy) * uy;
        if (rv < 0) { const im = -rv * 0.95 * 2 / tw; if (wa) { a2.vx -= ux * im * wa / 2; a2.vy -= uy * im * wa / 2; } if (wb) { b2.vx += ux * im * wb / 2; b2.vy += uy * im * wb / 2; } a2.spin += (Math.sign(ux * uy) || 1) * 0.2; b2.spin -= (Math.sign(ux * uy) || 1) * 0.2; if (now - a2.loud < 4 || now - b2.loud < 4) bonk = Math.max(bonk, -rv); if (a2.held || b2.held) { a2.loud = b2.loud = now; } }
      }
      for (const k of kit) k.spin = Math.max(-1.6, Math.min(1.6, k.spin));
      // stray droplets wander back to the big bubble of water and join it
      const wk = kit.find(k => k.toy === 'wobble');
      for (const p of drops) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < box.x || p.x > box.X) { p.vx = -p.vx; p.x = Math.max(box.x, Math.min(box.X, p.x)); } if (p.y < box.y || p.y > box.Y) { p.vy = -p.vy; p.y = Math.max(box.y, Math.min(box.Y, p.y)); } if (wk && !wk.inside && wk.wait <= 0 && now - p.born > 1) { const dx = wk.x - p.x, dy = wk.y - p.y, d = Math.hypot(dx, dy) || 1; p.vx += dx / d * 14 * dt; p.vy += dy / d * 14 * dt; if (d < wk.r + 1) { p.dead = true; wobT = now; wobAt = kit.indexOf(wk); if (live) c.sound.note(84 + drops.length, { dur: 0.06, vel: 0.05, wave: 'sine' }); } } p.vx *= 1 - dt * 0.2; p.vy *= 1 - dt * 0.2; if (!wk || wk.inside) p.dead = now - p.born > 4; }
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].dead) drops.splice(i, 1);
    }
    for (let i = 0; i < 300; i++) { now = i / 30 - 20; physics(1 / 30); }
    now = 0; bonk = 0; live = true;
    kit.forEach(k => { k.grace = 0; });

    // ---------- the frame ----------
    const art = mk(G, G), a = art.getContext('2d', leg ? { willReadFrequently: true } : undefined); a.imageSmoothingEnabled = false;
    const tiny = c.type.face('tiny'), micro = c.type.face('micro');
    const BLK0 = W() * 4, BOBV = (() => { const p2 = toScn(HG, HG - 1); return [Math.round(p2[0] - HG), Math.round(p2[1] - HG)]; })();
    { const wc = mk(G, 10).getContext('2d'); let all = ''; for (let i = 32; i < 127; i++) all += String.fromCharCode(i); all += '·…'; wc.fillStyle = '#000'; micro.draw(wc, all, 0, 8); tiny.draw(wc, all, 0, 8); }   // the letters drawn once up front, so the first tag shown costs nothing
    const PLQ = ['#f6f0fc', '#8a78b0', '#3e2f5a'];   // the plaque: card, outline, text
    const INK = ['#2a2018', '#2e6a2a', '#2a4a9a', '#8a2a6a', '#a8680a'];
    const TINT = null;   // no washes: the shift's colour is in the light itself
    let hover = -1, drag = null, lastDown = false, zipT = -9, wobT = -9, wobAt = -1;
    // the labels are drawn on the turned picture, so they always read upright: the hero's name in its strip, a hovered thing's beside it
    const outCv = mk(G, G), o = outCv.getContext('2d', leg ? { willReadFrequently: true } : undefined); o.imageSmoothingEnabled = false;
    const PRS = rectMap({ x: pouchX, y: pouchY, w: 30, h: 34 }, toScr);
    // ---------- Legendary 1/400 Pixel-Perfect Media Renderer (zero overhead on Standard) ----------
    const LEG = (() => {
      if (!leg) return null;
      const R = leg.R, N = G * G;
      const p32 = hx => { const n2 = parseInt(hx.slice(1), 16); return (0xff000000 | (n2 & 255) << 16 | (n2 & 0xff00) | (n2 >> 16)) >>> 0; };
      const pRgb = hx => { const n2 = parseInt(hx.slice(1), 16); return [n2 >> 16, (n2 >> 8) & 255, n2 & 255]; };
      // Precompute screen-space cabin background, window mask, window frame mask & wall panel edges
      const bgS = mk(G, G), bsg = bgS.getContext('2d', { willReadFrequently: true }); bsg.imageSmoothingEnabled = false;
      bsg.save(); bsg.translate(HG, HG); bsg.rotate(ROT * Math.PI / 2); if (FLIP) bsg.scale(-1, 1); bsg.drawImage(bg, -HG, -HG); bsg.restore();
      const bgD = bsg.getImageData(0, 0, G, G).data;
      const bgLuma = new Uint8Array(N), bgEdge = new Uint8Array(N), winScr = new Uint8Array(N), winEdge = new Uint8Array(N);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x, j = i * 4;
        bgLuma[i] = (77 * bgD[j] + 150 * bgD[j + 1] + 29 * bgD[j + 2]) >> 8;
        const p2 = toScn(x + 0.5, y + 0.5), gx = Math.floor(p2[0]), gy = Math.floor(p2[1]);
        if (gx >= 0 && gy >= 0 && gx < G && gy < G) {
          const gi = gy * G + gx;
          if (glass[gi]) winScr[i] = 1;
          else if (wd[gi] > 0 && wd[gi] <= 4.5) winEdge[i] = 1;
        }
      }
      for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) {
        const i = y * G + x, l0 = bgLuma[i];
        bgEdge[i] = Math.max(Math.abs(l0 - bgLuma[i - 1]), Math.abs(l0 - bgLuma[i + 1]), Math.abs(l0 - bgLuma[i - G]), Math.abs(l0 - bgLuma[i + G]));
      }
      // Screen-space window bounds for celestial/orbital overlays
      let wx0 = G, wy0 = G, wx1 = -1, wy1 = -1;
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (winScr[y * G + x]) { if (x < wx0) wx0 = x; if (x > wx1) wx1 = x; if (y < wy0) wy0 = y; if (y > wy1) wy1 = y; }
      const wcx = wx1 >= wx0 ? Math.round((wx0 + wx1) / 2) : 62, wcy = wy1 >= wy0 ? Math.round((wy0 + wy1) / 2) : 52;
      const wr = wx1 >= wx0 ? Math.max(8, Math.round(Math.min(wx1 - wx0, wy1 - wy0) / 2)) : 20;
      // Palettes (OKLCH-tuned ramps, hue turning from ambient dark to key highlight, zero #1afe49)
      const ARC_PALS = {
        'Ultraviolet Surge': { r: ['#070518', '#110d30', '#1e1956', '#362888', '#3ce6ff', '#ecfeff'], gridLo: '#25145a', gridHi: '#743ce6', node: '#58f2ff', neo: '#c26eff', acc: '#4af0ff', accHi: '#ecfeff', plq: ['#09071e', '#50ecff', '#eafcff', '#1a1248', '#c282ff'] },
        'Cyber Cyan': { r: ['#050a1a', '#0b1836', '#132c5e', '#1e4e96', '#b864ff', '#f8ecff'], gridLo: '#0c3052', gridHi: '#1ea8dc', node: '#dc7cff', neo: '#42e8ff', acc: '#cc68ff', accHi: '#f8ecff', plq: ['#070e24', '#38d8ff', '#eef8ff', '#122854', '#d48eff'] },
        'Plasma Overdrive': { r: ['#0d051a', '#1b0c34', '#31155c', '#582094', '#4ce8ff', '#f2fdff'], gridLo: '#381260', gridHi: '#be3ce0', node: '#5cf6ff', neo: '#f46ee8', acc: '#ff64d8', accHi: '#ffeafa', plq: ['#110722', '#e05cf4', '#f4f8ff', '#2a104c', '#68ecff'] },
      };
      const GF_PALS = {
        'Apollo Kapton': { r: ['#0e0b1a', '#2c1e16', '#6b4414', '#b47b1e', '#e8b942', '#fff3bc'], acc: '#6cb8ff', accHi: '#d8ecff', plq: ['#140f1e', '#e8b942', '#fff4c8', '#2a1e16', '#d8b468'] },
        'Rose Vermeil': { r: ['#160b18', '#3e1a26', '#82363a', '#c86a56', '#f2aa7e', '#fff0da'], acc: '#84e2dc', accHi: '#d8faf6', plq: ['#1c0e1e', '#f0a87c', '#fff2de', '#3a1a26', '#dfa494'] },
        'Celestial Electrum': { r: ['#0a1020', '#1e253b', '#4d5266', '#98947e', '#dad29e', '#fffce2'], acc: '#ffd24e', accHi: '#fff2b8', plq: ['#0e1426', '#dad29e', '#fffbe4', '#222842', '#c8c49e'] },
      };
      const RT_PALS = {
        'Amber Terminal': { r: ['#120804', '#381806', '#7c3a0b', '#cc7016', '#f8b23c', '#fff2bc'], acc: '#74e4f8', accHi: '#ccf6ff', plq: ['#140904', '#f8b23c', '#fff0b8', '#381806', '#e09a3a'] },
        'Emerald Radar': { r: ['#05130d', '#0e3021', '#1e6243', '#3ea66c', '#80e09e', '#dcfce6'], acc: '#ffc852', accHi: '#fff0b0', plq: ['#06160f', '#72d692', '#dcfae6', '#103424', '#6ec48c'] },
        'Cobalt Oscilloscope': { r: ['#050c1a', '#0e2246', '#1e4c88', '#428cd0', '#8ad0fa', '#e6f8ff'], acc: '#ff845c', accHi: '#ffc8b4', plq: ['#060e1e', '#82caf8', '#e6f8ff', '#102850', '#7ebae6'] },
      };
      const pal = leg.id === 0 ? ARC_PALS[LT.spectrum] : leg.id === 1 ? GF_PALS[LT.finish] : RT_PALS[LT.phosphor];
      const R32 = new Uint32Array(pal.r.map(p32));
      const RRGB = pal.r.map(pRgb);
      // Subtle scanline-dimmed CRT colors (14% toward ambient dark, zero harsh banding)
      const R32S = new Uint32Array(RRGB.map((c2, idx) => {
        if (idx === 0) return R32[0];
        const b0 = RRGB[0], k2 = 0.15;
        const rr = Math.round(c2[0] * (1 - k2) + b0[0] * k2), gg = Math.round(c2[1] * (1 - k2) + b0[1] * k2), bb = Math.round(c2[2] * (1 - k2) + b0[2] * k2);
        return (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
      }));
      const ACC32 = p32(pal.acc);
      const GRIDLO32 = leg.id === 0 ? p32(pal.gridLo) : 0, GRIDHI32 = leg.id === 0 ? p32(pal.gridHi) : 0;
      const NODE32 = leg.id === 0 ? p32(pal.node) : 0, NEO32 = leg.id === 0 ? p32(pal.neo) : 0;
      // Precompute Tron Arc-Lattice spatial grid (for Zero-G Arc Lattice)
      let arcGrid = null, arcWave = null;
      if (leg.id === 0) {
        arcGrid = new Uint8Array(N); arcWave = new Uint8Array(N);
        const mMode = LT.matrix === 'Perspective Vault' ? 0 : LT.matrix === 'Hex Conduit' ? 1 : 2;
        if (mMode === 0) {
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const i = y * G + x, dx = x - 62, dy = y - 62, adx = Math.abs(dx), ady = Math.abs(dy), ch = adx > ady ? adx : ady;
            arcWave[i] = ch;
            if (ch < 14) continue;
            const ring = ch === 14 || ch === 21 || ch === 30 || ch === 42 || ch === 56;
            const ray = dx === 0 || dy === 0 || adx === ady || (adx > ady ? adx === ady * 2 : ady === adx * 2);
            if (ring && ray) arcGrid[i] = 3;
            else if (ring) arcGrid[i] = ch >= 30 ? 2 : 1;
            else if (ray) arcGrid[i] = (dx === 0 || dy === 0 || adx === ady) ? 2 : 1;
          }
        } else if (mMode === 1) {
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const i = y * G + x, r0 = Math.floor(y / 15), c0 = Math.floor((x - ((r0 & 1) ? 9 : 0)) / 18);
            let d1 = 1e9, d2 = 1e9, d3 = 1e9;
            for (let rr = r0 - 1; rr <= r0 + 1; rr++) for (let cc = c0 - 1; cc <= c0 + 1; cc++) {
              const cx2 = cc * 18 + ((rr & 1) ? 9 : 0) + 9, cy2 = rr * 15 + 7.5;
              const dd = Math.hypot(x - cx2, y - cy2);
              if (dd < d1) { d3 = d2; d2 = d1; d1 = dd; } else if (dd < d2) { d3 = d2; d2 = dd; } else if (dd < d3) d3 = dd;
            }
            arcWave[i] = ((x + y) >> 1) & 63;
            if (d2 - d1 < 1.15) arcGrid[i] = (d3 - d1 < 2.3) ? 3 : 2;
            else if (d1 < 1.45) arcGrid[i] = 1;
          }
        } else {
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const i = y * G + x, mx = x & 15, my = y & 15, gx = x >> 4, gy = y >> 4;
            arcWave[i] = (x + y * 2) & 63;
            if (mx === 0 && my === 0) arcGrid[i] = 3;
            else if (((gx + gy) & 1) === 0 && (mx <= 1 || mx === 15) && (my <= 1 || my === 15)) arcGrid[i] = 2;
            else if (mx === 0 || my === 0) arcGrid[i] = 2;
            else if (((gx ^ gy) & 1) === 0 && mx === my && mx >= 5 && mx <= 11) arcGrid[i] = (mx === 5 || mx === 11) ? 3 : 1;
            else if (((gx * 3 + gy * 5) & 3) === 0 && (mx === 3 || my === 3) && mx >= 3 && my >= 3) arcGrid[i] = 1;
          }
        }
      }
      // Precompute polar distance & angle from center (avoids per-frame hypot/atan2)
      const distC = new Float32Array(N), angC = new Float32Array(N);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const dx = x - 62, dy = y - 62, i = y * G + x;
        distC[i] = Math.hypot(dx, dy);
        let a2 = Math.atan2(dy, dx); if (a2 < 0) a2 += 6.2832;
        angC[i] = a2;
      }
      // Pre-configured transform on bgS for fast live background+window snapshot each frame
      bsg.setTransform(1, 0, 0, 1, 0, 0); bsg.translate(HG, HG); bsg.rotate(ROT * Math.PI / 2); if (FLIP) bsg.scale(-1, 1);
      const bgLive = new Uint8ClampedArray(bgD);
      const bgLive32 = new Uint32Array(bgLive.buffer), bgLiveLuma = new Uint8Array(N);
      let bgSnapInit = false;
      const rbx0 = wx1 >= wx0 ? Math.max(0, wx0 - 3) : 0, rby0 = wy1 >= wy0 ? Math.max(0, wy0 - 3) : 0;
      const rbx1 = wx1 >= wx0 ? Math.min(G - 1, wx1 + 3) : -1, rby1 = wy1 >= wy0 ? Math.min(G - 1, wy1 + 3) : -1;
      let ledBox = null;
      if (panelOn) {
        let lx0 = G, ly0 = G, lx1 = -1, ly1 = -1;
        for (let i = 0; i < 4; i++) {
          const p2 = toScr(pnX + 3 + i * 5, pnY + 5);
          const lx = Math.floor(p2[0]), ly = Math.floor(p2[1]);
          if (lx < lx0) lx0 = lx; if (lx > lx1) lx1 = lx; if (ly < ly0) ly0 = ly; if (ly > ly1) ly1 = ly;
        }
        ledBox = [Math.max(0, lx0 - 1), Math.max(0, ly0 - 1), Math.min(G - 1, lx1 + 1), Math.min(G - 1, ly1 + 1)];
      }
      const copyRectToLive = (x0, y0, x1, y1) => {
        const w = x1 - x0 + 1, h = y1 - y0 + 1;
        if (w <= 0 || h <= 0) return;
        const sub = bsg.getImageData(x0, y0, w, h).data;
        const sub32 = new Uint32Array(sub.buffer);
        for (let y = 0; y < h; y++) {
          const dstRow = (y0 + y) * G + x0, srcRow = y * w;
          for (let x = 0; x < w; x++) {
            const v = sub32[srcRow + x], di = dstRow + x;
            bgLive32[di] = v;
            bgLiveLuma[di] = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
          }
        }
      };
      const winNear = new Uint8Array(N), bgSR = new Uint8Array(N), bgSG = new Uint8Array(N), bgSB = new Uint8Array(N);
      const winListArr = [], arcGridIdxArr = [], l1DynIdxArr = [];
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (winScr[i] || winEdge[i]) {
          winListArr.push(i);
          winNear[i] = 1;
          if (x + 1 < G) winNear[i + 1] = 1;
          if (y + 1 < G) winNear[i + G] = 1;
        }
        if (arcGrid && arcGrid[i] && !winScr[i] && !winEdge[i]) arcGridIdxArr.push(i);
      }
      const winList = new Int32Array(winListArr), arcGridIdx = new Int32Array(arcGridIdxArr);
      const syncBgRgb = (i, v) => { bgSR[i] = v & 255; bgSG[i] = (v >>> 8) & 255; bgSB[i] = (v >>> 16) & 255; };
      const snapBg = (winDirty, ledDirty) => {
        if (!bgSnapInit) {
          bsg.drawImage(art, -HG, -HG);
          bgLive.set(bsg.getImageData(0, 0, G, G).data);
          for (let i = 0; i < N; i++) {
            const v = bgLive32[i];
            bgLiveLuma[i] = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8;
            if (winNear[i]) syncBgRgb(i, v);
          }
          bgSnapInit = true;
        } else if (winDirty || ledDirty) {
          bsg.drawImage(art, -HG, -HG);
          if (winDirty && rbx1 >= rbx0) {
            copyRectToLive(rbx0, rby0, rbx1, rby1);
            for (let y = rby0; y <= rby1; y++) { const row = y * G; for (let x = rbx0; x <= rbx1; x++) { const i = row + x; if (winNear[i]) syncBgRgb(i, bgLive32[i]); } }
          }
          if (ledDirty && ledBox) copyRectToLive(ledBox[0], ledBox[1], ledBox[2], ledBox[3]);
        }
      };
      // Precomputed static wall caches & 1D trig LUTs for zero-trig / low-branch Pass 2
      const staticWallBase = leg.id === 0 ? new Uint32Array(N) : null;
      if (leg.id === 0) {
        for (let y = 0; y < G; y++) {
          const by = (y & 3) * 4, row = y * G;
          for (let x = 0; x < G; x++) {
            const i = row + x, bay = BAY[by + (x & 3)];
            staticWallBase[i] = bgEdge[i] > 20 ? GRIDLO32 : (bgLuma[i] > 205 && bay < 2) ? R32[1] : R32[0];
          }
        }
      }
      const gSinX = leg.id === 1 ? new Float32Array(G) : null, gCosX = leg.id === 1 ? new Float32Array(G) : null;
      const facetSin = leg.id === 1 ? new Float32Array(20) : null;
      const l1StaticWall = leg.id === 1 ? new Uint32Array(N) : null;
      const l1BaseAdd = leg.id === 1 ? new Float32Array(N) : null;
      let l1DynList = null;
      if (leg.id === 1) {
        for (let x = 0; x < G; x++) { gSinX[x] = Math.sin(x * 0.085); gCosX[x] = Math.cos(x * 0.085); }
        const pMode0 = LT.pattern === 'Crinkled Kapton' ? 0 : LT.pattern === 'Astrolabe Rings' ? 1 : 2;
        for (let y = 0; y < G; y++) {
          const row = y * G, by = (y & 3) * 4;
          for (let x = 0; x < G; x++) {
            const i = row + x, bay = BAY[by + (x & 3)];
            l1BaseAdd[i] = bgLuma[i] * 0.35 + bay;
            if (pMode0 === 1 || pMode0 === 2) {
              if (bgEdge[i] > 20) { if (!winScr[i] && !winEdge[i]) l1DynIdxArr.push(i); continue; }
              if (pMode0 === 1) {
                const rr = distC[i];
                if (Math.abs(rr - 28) < 0.65 || Math.abs(rr - 46) < 0.65 || Math.abs(rr - 58) < 0.65) { if (!winScr[i] && !winEdge[i]) l1DynIdxArr.push(i); continue; }
                l1StaticWall[i] = (bgLuma[i] > 188 && bay < 4) ? R32[1] : R32[0];
              } else {
                const edgeD = Math.min(x, y, G - 1 - x, G - 1 - y);
                l1StaticWall[i] = (edgeD < 16 && ((x + y) % 10 === 0 || (x - y + 256) % 10 === 0)) ? R32[2] : (bgLuma[i] > 185 && ((x ^ y) & 3) === 0) ? R32[1] : R32[0];
              }
            }
          }
        }
        if (pMode0 === 1 || pMode0 === 2) l1DynList = new Int32Array(l1DynIdxArr);
      }
      const staticWallIdx = leg.id === 2 ? new Uint8Array(N) : null;
      const staticWall32 = leg.id === 2 ? new Uint32Array(N) : null;
      const RAD_B = 64;
      let radarBins = null, radarBinC1 = null, radarBinC3 = null;
      const gSinY = leg.id === 1 ? new Float32Array(G) : null, gCosY = leg.id === 1 ? new Float32Array(G) : null;
      if (leg.id === 2) {
        const radar0 = LT.overlay === 'Radar Sweep', vGrid0 = LT.hud === 'Vector Grid';
        const rTmp = radar0 ? Array.from({ length: RAD_B }, () => []) : null;
        for (let y = 0; y < G; y++) {
          const row = y * G, scanOdd = y & 1;
          for (let x = 0; x < G; x++) {
            const i = row + x;
            let idx = 0;
            if (bgEdge[i] > 18) idx = scanOdd ? 2 : 3;
            else if (vGrid0 && (x % 16 === 0 || y % 16 === 0)) idx = (x % 16 === 0 && y % 16 === 0) ? 3 : ((x + y) & 1) === 0 ? 1 : 0;
            else if (bgLuma[i] > 190 && !scanOdd) idx = 1;
            if (radar0) {
              const rr = distC[i];
              if (Math.abs(rr - 24) < 0.65 || Math.abs(rr - 46) < 0.65) idx = idx > 2 ? idx : 2;
              if (x >= 2 && x < G - 2 && y >= 2 && y < G - 2 && !winScr[i] && !winEdge[i] && rr > 3 && rr < 60) {
                const bi = Math.floor(angC[i] * (RAD_B / 6.2832)) & (RAD_B - 1);
                rTmp[bi].push(i);
              }
            }
            staticWallIdx[i] = idx;
            staticWall32[i] = (scanOdd && idx > 1) ? R32S[idx] : R32[idx];
          }
        }
        if (radar0) {
          radarBins = rTmp.map(a2 => new Int32Array(a2));
          radarBinC1 = radarBins.map(bin => {
            const out = new Uint32Array(bin.length);
            for (let k = 0; k < bin.length; k++) {
              const i = bin[k], scanOdd = ((i / G) | 0) & 1;
              let idx = staticWallIdx[i]; if (idx < 1) idx = 1;
              out[k] = (scanOdd && idx > 1) ? R32S[idx] : R32[idx];
            }
            return out;
          });
          radarBinC3 = radarBins.map(bin => {
            const out = new Uint32Array(bin.length);
            for (let k = 0; k < bin.length; k++) {
              const i = bin[k], scanOdd = ((i / G) | 0) & 1;
              let idx = staticWallIdx[i]; if (idx < 3) idx = 3;
              out[k] = (scanOdd && idx > 1) ? R32S[idx] : R32[idx];
            }
            return out;
          });
        }
      }
      // Precomputed Kapton faceted crinkle map (for Golden Foil Orbit)
      let crFacet = null, crCrease = null;
      if (leg.id === 1 && LT.pattern === 'Crinkled Kapton') {
        crFacet = new Uint8Array(N); crCrease = new Uint8Array(N);
        const pts = []; for (let k = 0; k < 20; k++) pts.push([R.range(4, G - 4), R.range(4, G - 4), R.range(0, 6.283)]);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          let d1 = 1e9, d2 = 1e9, id1 = 0;
          for (let k = 0; k < pts.length; k++) {
            const dx = x - pts[k][0], dy = y - pts[k][1], dd = dx * dx + dy * dy;
            if (dd < d1) { d2 = d1; d1 = dd; id1 = k; } else if (dd < d2) d2 = dd;
          }
          const i = y * G + x;
          crFacet[i] = id1;
          if (Math.sqrt(d2) - Math.sqrt(d1) < 1.35) crCrease[i] = 1;
        }
      }
      // Deterministic sparkles, motes & window stars
      const glints = []; for (let k = 0; k < 24; k++) glints.push({ x: R.int(6, G - 7), y: R.int(6, G - 7), ph: R.range(0, 6.28), sp: R.range(1.2, 2.6), big: R.bool(0.35) });
      const motes = []; for (let k = 0; k < 18; k++) motes.push({ x: R.range(5, G - 5), y: R.range(5, G - 5), vx: R.range(-4, 4), vy: R.range(-3, 3), ph: R.range(0, 6.28), big: R.bool(0.3) });
      const wstars = []; for (let k = 0; k < 16; k++) wstars.push({ x: R.int(Math.max(2, wx0), Math.min(G - 3, Math.max(wx0 + 1, wx1))), y: R.int(Math.max(2, wy0), Math.min(G - 3, Math.max(wy0 + 1, wy1))), ph: R.range(0, 6.28) });
      const orbTilt = R.range(-0.45, 0.45), orbDir = R.bool() ? 1 : -1;
      // Reusable scratch buffers (zero per-frame GC)
      const lumB = new Uint8Array(N), satB = new Uint8Array(N), fgB = new Uint8Array(N);
      const sR = new Uint8Array(N), sG = new Uint8Array(N), sB = new Uint8Array(N);
      const pings = [];
      const col32Cache = new Map();
      const c32 = hx => { let v = col32Cache.get(hx); if (v === undefined) { v = p32(hx); col32Cache.set(hx, v); } return v; };
      let _u32 = null;
      const setPx = (x, y, cv) => { if (x >= 0 && y >= 0 && x < G && y < G) _u32[y * G + x] = cv; };
      const fillR = (x, y, w, h, cv) => {
        const x0 = x < 0 ? 0 : x, y0 = y < 0 ? 0 : y, x1 = x + w > G ? G : x + w, y1 = y + h > G ? G : y + h;
        for (let yy = y0; yy < y1; yy++) _u32.fill(cv, yy * G + x0, yy * G + x1);
      };
      const cross = (cx, cy, r, cv, core) => {
        const crv = core || cv;
        setPx(cx, cy, crv);
        for (let k = 1; k <= r; k++) { setPx(cx - k, cy, cv); setPx(cx + k, cy, cv); setPx(cx, cy - k, cv); setPx(cx, cy + k, cv); }
      };
      const linePx = (x0, y0, x1, y1, cv) => {
        let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
        const dx = Math.abs(bx - ax), dy = Math.abs(by - ay), sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1;
        let err = dx - dy;
        for (let s2 = 0; s2 < 160; s2++) {
          if (ax >= 2 && ay >= 2 && ax < G - 2 && ay < G - 2) _u32[ay * G + ax] = cv;
          if (ax === bx && ay === by) break;
          const e2 = err * 2;
          if (e2 > -dy) { err -= dy; ax += sx; }
          if (e2 < dx) { err += dx; ay += sy; }
        }
      };
      const hsh = n => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0; n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
      const arcBolt = (x0, y0, x1, y1, seed, amp, cm, cc, fork) => {
        const dx = x1 - x0, dy = y1 - y0, dist = Math.hypot(dx, dy);
        if (dist < 4) return;
        const segs = Math.max(4, Math.min(9, Math.round(dist / 7)));
        const nx = -dy / dist, ny = dx / dist;
        let px2 = x0, py2 = y0;
        for (let k = 1; k <= segs; k++) {
          const u = k / segs;
          const jit = k === segs ? 0 : (hsh(seed + k * 37) - 0.5) * 2 * amp * Math.sin(u * Math.PI);
          const qx = x0 + dx * u + nx * jit, qy = y0 + dy * u + ny * jit;
          linePx(px2 + (Math.abs(nx) >= Math.abs(ny) ? 1 : 0), py2 + (Math.abs(ny) > Math.abs(nx) ? 1 : 0), qx + (Math.abs(nx) >= Math.abs(ny) ? 1 : 0), qy + (Math.abs(ny) > Math.abs(nx) ? 1 : 0), cm);
          linePx(px2, py2, qx, qy, (k & 1) ? cc : cm);
          if (fork && k === (segs >> 1)) {
            const fa = (hsh(seed + 199) > 0.5 ? 1 : -1) * (0.55 + hsh(seed + 211) * 0.45);
            const ca = Math.cos(fa), sa = Math.sin(fa), fl = 0.36;
            const fx = qx + (dx * ca - dy * sa) * fl, fy = qy + (dx * sa + dy * ca) * fl;
            const mx = (qx + fx) * 0.5 + ny * 2.5, my = (qy + fy) * 0.5 - nx * 2.5;
            linePx(qx, qy, mx, my, cm); linePx(mx, my, fx, fy, cm);
            setPx(Math.round(qx), Math.round(qy), cc);
          }
          px2 = qx; py2 = qy;
        }
        setPx(Math.round(x0), Math.round(y0), cc); setPx(Math.round(x1), Math.round(y1), cc);
      };
      const ringPx = (cx, cy, rad2, cv, step, dash, clipWin) => {
        const nPts = Math.max(24, Math.round(rad2 * 6.4));
        for (let k = 0; k < nPts; k++) {
          if (dash && ((k >> 1) & 1)) continue;
          const th = (k / nPts) * 6.2832;
          const px2 = Math.round(cx + Math.cos(th) * rad2), py2 = Math.round(cy + Math.sin(th) * rad2);
          if (px2 < 2 || py2 < 2 || px2 >= G - 2 || py2 >= G - 2) continue;
          if (clipWin && (!winScr[py2 * G + px2] || fgB[py2 * G + px2])) continue;
          _u32[py2 * G + px2] = cv;
        }
      };
      const directArt = ROT === 0 && !FLIP;
      const rotMap = new Int32Array(N);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const p2 = toScn(x + 0.5, y + 0.5);
        const sx = Math.max(0, Math.min(G - 1, Math.floor(p2[0]))), sy = Math.max(0, Math.min(G - 1, Math.floor(p2[1])));
        rotMap[y * G + x] = sy * G + sx;
      }
      const outIm = o.createImageData(G, G), outU32 = new Uint32Array(outIm.data.buffer);
      const fgList = new Int32Array(N);
      function render(t, order, hbx, hby, usedOutCv) {
        let im, src32, u32;
        if (usedOutCv) {
          im = o.getImageData(0, 0, G, G);
          src32 = u32 = new Uint32Array(im.data.buffer);
        } else {
          const aim = a.getImageData(0, 0, G, G);
          src32 = new Uint32Array(aim.data.buffer);
          im = outIm; u32 = outU32;
        }
        _u32 = u32;
        const isL0 = leg.id === 0;
        // Pass 1: fast bulk init + 1-compare static skip + tight fgList collection!
        fgB.fill(0);
        lumB.set(bgLiveLuma);
        if (isL0) { sR.set(bgSR); sG.set(bgSG); sB.set(bgSB); }
        let fgN = 0;
        const needRot = !usedOutCv && !directArt;
        for (let i = 0; i < N; i++) {
          const v = needRot ? src32[rotMap[i]] : src32[i], bv = bgLive32[i];
          if (v === bv) continue;
          const r = v & 255, g = (v >>> 8) & 255, b = (v >>> 16) & 255;
          sR[i] = r; sG[i] = g; sB[i] = b;
          lumB[i] = (77 * r + 150 * g + 29 * b) >> 8;
          const br = bv & 255, bg2 = (bv >>> 8) & 255, bb = (bv >>> 16) & 255;
          const df = (r > br ? r - br : br - r) + (g > bg2 ? g - bg2 : bg2 - g) + (b > bb ? b - bb : bb - b);
          if (df > 8) {
            const sr = (br * 171 + 7728) >> 8, sg = (bg2 * 171 + 5880) >> 8, sb = (bb * 171 + 12600) >> 8;
            const shD = (r > sr ? r - sr : sr - r) + (g > sg ? g - sg : sg - g) + (b > sb ? b - sb : sb - b);
            if (shD > 16) {
              const sr2 = (sr * 171 + 7728) >> 8, sg2 = (sg * 171 + 5880) >> 8, sb2 = (sb * 171 + 12600) >> 8;
              const shD2 = (r > sr2 ? r - sr2 : sr2 - r) + (g > sg2 ? g - sg2 : sg2 - g) + (b > sb2 ? b - sb2 : sb2 - b);
              if (shD2 > 18) {
                fgB[i] = 1;
                fgList[fgN++] = i;
                const mx = r > g ? (r > b ? r : b) : (g > b ? g : b), mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
                satB[i] = mx - mn;
              }
            }
          }
        }
        // Pass 2: pixel-perfect medium transformation (sparse lists cut work ~3x on L0 & L1!)
        if (leg.id === 0) {
          // ---- ZERO-G ARC LATTICE (Tron-like Arc-Lightning Grid) ----
          const wavePos = Math.floor(t * 28) & 63;
          const arcPulse = Math.floor(t * 14);
          u32.set(staticWallBase);
          for (let k = 0; k < arcGridIdx.length; k++) {
            const i = arcGridIdx[k], gw = arcGrid[i];
            const wd2 = Math.abs(((arcWave[i] - wavePos + 64) & 63) - 32);
            const pulse = wd2 > 29;
            u32[i] = gw === 3 ? (pulse ? R32[5] : NODE32) : gw === 2 ? (pulse ? NODE32 : GRIDHI32) : (pulse ? GRIDHI32 : GRIDLO32);
          }
          for (let k = 0; k < winList.length; k++) {
            const i = winList[k];
            if (fgB[i]) continue;
            const y = (i / G) | 0, x = i - y * G, lv = lumB[i];
            let ed = 0;
            if (y > 0 && y < G - 1 && x > 0 && x < G - 1) {
              const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
              ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
              const ce = Math.abs(sR[i] - sR[i + 1]) + Math.abs(sG[i] - sG[i + 1]) + Math.abs(sB[i] - sB[i + 1]);
              const ce2 = Math.abs(sR[i] - sR[i + G]) + Math.abs(sG[i] - sG[i + G]) + Math.abs(sB[i] - sB[i + G]);
              const cmax = (ce > ce2 ? ce : ce2) >> 2;
              if (cmax > ed) ed = cmax;
            }
            if (winScr[i]) {
              if (lv > 196 || ed > 30) u32[i] = R32[5];
              else if (ed > 15) u32[i] = R32[4];
              else if (lv > 118 && ((x + y) & 3) === 0) u32[i] = GRIDLO32;
              else u32[i] = R32[0];
            } else {
              u32[i] = ed > 16 ? R32[5] : ed > 9 ? R32[4] : GRIDHI32;
            }
          }
          for (let k = 0; k < fgN; k++) {
            const i = fgList[k], y = (i / G) | 0, x = i - y * G, lv = lumB[i], bay = BAY[(y & 3) * 4 + (x & 3)];
            let ed = 0, fgOut = 0, fgTL = 0;
            if (y > 0 && y < G - 1 && x > 0 && x < G - 1) {
              if (!fgB[i - 1] || !fgB[i + 1] || !fgB[i - G] || !fgB[i + G]) {
                fgOut = 1;
                if (!fgB[i - 1] || !fgB[i - G]) fgTL = 1;
              } else {
                const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
                ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
                const ce = Math.abs(sR[i] - sR[i + 1]) + Math.abs(sG[i] - sG[i + 1]) + Math.abs(sB[i] - sB[i + 1]);
                const ce2 = Math.abs(sR[i] - sR[i + G]) + Math.abs(sG[i] - sG[i + G]) + Math.abs(sB[i] - sB[i + G]);
                const cmax = (ce > ce2 ? ce : ce2) >> 2;
                if (cmax > ed) ed = cmax;
              }
            }
            if (fgOut) { u32[i] = fgTL ? R32[5] : R32[4]; }
            else if (ed > 42 && lv < 215) { u32[i] = R32[4]; }
            else if (ed > 22 && lv < 195) { u32[i] = ((x + y + arcPulse) & 7) === 0 ? R32[5] : NEO32; }
            else if (satB[i] > 50 && lv > 55) {
              const sv = lv + (bay - 7.5) * 1.4;
              u32[i] = sv > 205 ? R32[4] : sv > 118 ? NEO32 : GRIDHI32;
            } else {
              const qv = lv + (bay - 7.5) * 1.4;
              if (qv > 192) u32[i] = ((y & 3) === 0 && (x & 1) === 0) ? R32[3] : R32[2];
              else if (qv > 130) u32[i] = R32[3];
              else if (qv > 72) u32[i] = R32[2];
              else u32[i] = R32[1];
            }
          }
        } else if (leg.id === 1) {
          // ---- GOLDEN FOIL ORBIT ----
          const pMode = LT.pattern === 'Crinkled Kapton' ? 0 : LT.pattern === 'Astrolabe Rings' ? 1 : 2;
          const tShift = t * 0.9;
          for (let y = 0; y < G; y++) { gSinY[y] = Math.sin(y * 0.065 - tShift); gCosY[y] = Math.cos(y * 0.065 - tShift); }
          if (pMode === 0 && crFacet) {
            for (let k = 0; k < 20; k++) facetSin[k] = Math.sin(k * 1.7 + tShift * 0.7) * 28;
            for (let y = 0; y < G; y++) {
              const row = y * G, sY = gSinY[y], cY = gCosY[y];
              for (let x = 0; x < G; x++) {
                const i = row + x;
                if (fgB[i] || winScr[i] || winEdge[i]) continue;
                const glint = gSinX[x] * cY + gCosX[x] * sY;
                if (bgEdge[i] > 20) u32[i] = glint > 0.35 ? R32[3] : R32[2];
                else if (crCrease[i]) u32[i] = glint > 0.15 ? R32[3] : R32[2];
                else {
                  const shade2 = l1BaseAdd[i] + facetSin[crFacet[i]] + glint * 14;
                  u32[i] = shade2 > 96 ? R32[2] : shade2 > 54 ? R32[1] : R32[0];
                }
              }
            }
          } else {
            u32.set(l1StaticWall);
            for (let k = 0; k < l1DynList.length; k++) {
              const i = l1DynList[k];
              if (fgB[i]) continue;
              const y = (i / G) | 0, x = i - y * G;
              const glint = gSinX[x] * gCosY[y] + gCosX[x] * gSinY[y];
              if (bgEdge[i] > 20) u32[i] = glint > 0.35 ? R32[3] : R32[2];
              else u32[i] = glint > 0.1 ? R32[3] : R32[2];
            }
          }
          for (let k = 0; k < winList.length; k++) {
            const i = winList[k];
            if (fgB[i]) continue;
            const y = (i / G) | 0, x = i - y * G, lv = lumB[i], bay = BAY[(y & 3) * 4 + (x & 3)];
            let ed = 0;
            if (y > 0 && y < G - 1 && x > 0 && x < G - 1) {
              const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
              ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
            }
            if (winScr[i]) {
              if (lv > 195 || ed > 34) u32[i] = R32[5];
              else if (ed > 18) u32[i] = R32[4];
              else if (lv > 125 && bay < 6) u32[i] = R32[1];
              else u32[i] = R32[0];
            } else {
              u32[i] = (x + y < wcx + wcy && ed > 14) ? R32[5] : ed > 16 ? R32[4] : R32[2];
            }
          }
          for (let k = 0; k < fgN; k++) {
            const i = fgList[k], y = (i / G) | 0, x = i - y * G, lv = lumB[i], bay = BAY[(y & 3) * 4 + (x & 3)];
            let ed = 0, fgOut = 0, topLeftRim = 0;
            if (y > 0 && y < G - 1 && x > 0 && x < G - 1) {
              if (!fgB[i - 1] || !fgB[i + 1] || !fgB[i - G] || !fgB[i + G]) {
                fgOut = 1;
                if (!fgB[i - 1] || !fgB[i - G]) topLeftRim = 1;
              } else {
                const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
                ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
              }
            }
            if (fgOut) { u32[i] = topLeftRim && lv > 110 ? R32[5] : R32[0]; }
            else if (ed > 44 && lv < 110) { u32[i] = R32[1]; }
            else {
              const glint = gSinX[x] * gCosY[y] + gCosX[x] * gSinY[y];
              const gVal = lv + glint * 18 + (bay - 7.5) * 1.6;
              const idx = gVal > 218 ? 5 : gVal > 168 ? 4 : gVal > 112 ? 3 : gVal > 62 ? 2 : 1;
              if (satB[i] > 58 && lv > 72 && idx >= 2 && idx <= 4) {
                const gr = RRGB[idx], k2 = 0.28;
                const rr = Math.min(255, Math.round(gr[0] * (1 - k2) + sR[i] * k2));
                const gg = Math.min(255, Math.round(gr[1] * (1 - k2) + sG[i] * k2));
                const bb = Math.min(255, Math.round(gr[2] * (1 - k2) + sB[i] * k2));
                u32[i] = (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
              } else {
                u32[i] = R32[idx];
              }
            }
          }
        } else {
          // ---- RETRO TELEMETRY ----
          const radar = LT.overlay === 'Radar Sweep';
          const thermal = LT.hud === 'Thermal Echo';
          const sweepY = Math.floor((t * 24) % G);
          const sweepAng = (t * 0.85) % 6.2832;
          u32.set(staticWall32);
          if (radar && radarBins) {
            // Only visit the ~7 active angular buckets (~1,000 pixels instead of 14,641!)
            const bHead = Math.floor(sweepAng * (RAD_B / 6.2832)) & (RAD_B - 1);
            for (let db = 0; db <= 6; db++) {
              const bi = (bHead - db) & (RAD_B - 1);
              const bin = radarBins[bi], c1 = radarBinC1[bi], c3 = radarBinC3[bi], bLen = bin.length;
              if (db >= 2 && db <= 4) {
                for (let k = 0; k < bLen; k++) { const i = bin[k]; if (!fgB[i]) u32[i] = c1[k]; }
              } else {
                for (let k = 0; k < bLen; k++) {
                  const i = bin[k];
                  if (fgB[i]) continue;
                  let diffA = sweepAng - angC[i]; if (diffA < 0) diffA += 6.2832;
                  if (diffA < 0.08) u32[i] = c3[k];
                  else if (diffA < 0.55) u32[i] = c1[k];
                }
              }
            }
          }
          // Apply 2-row sweepY phosphor bar on static wall
          for (let sy = sweepY - 1; sy <= sweepY; sy++) {
            if (sy < 0 || sy >= G) continue;
            const row = sy * G, scanOdd = sy & 1;
            for (let x = 0; x < G; x++) {
              const i = row + x;
              if (fgB[i] || winScr[i] || winEdge[i]) continue;
              let idx = staticWallIdx[i];
              if (idx < 2) idx++;
              u32[i] = (scanOdd && idx > 1) ? R32S[idx] : R32[idx];
            }
          }
          for (let k = 0; k < winList.length; k++) {
            const i = winList[k];
            if (fgB[i]) continue;
            const y = (i / G) | 0, x = i - y * G, scanOdd = y & 1, isBar = (y === sweepY || y === sweepY - 1), lv = lumB[i];
            let rBoost = 0;
            if (radar) {
              const rr = distC[i];
              if (rr > 3 && rr < 60) {
                let diffA = sweepAng - angC[i]; if (diffA < 0) diffA += 6.2832;
                if (diffA < 0.08) rBoost = 3;
                else if (diffA < 0.55) rBoost = 1;
              }
            }
            let ed = 0;
            if (y > 0 && y < G - 1 && x > 0 && x < G - 1) {
              const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
              ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
            }
            if (winScr[i]) {
              const idx = (lv > 195 || ed > 32) ? 5 : ed > 16 ? 4 : rBoost ? (rBoost < 3 ? rBoost : 3) : 0;
              u32[i] = (scanOdd && idx > 0) ? R32S[idx] : R32[idx];
            } else {
              let idx = ed > 16 ? 4 : 2;
              if (radar) {
                const rr = distC[i];
                if (Math.abs(rr - 24) < 0.65 || Math.abs(rr - 46) < 0.65) idx = idx > 2 ? idx : 2;
                if (rBoost) idx = Math.min(4, idx > rBoost ? idx : rBoost);
              }
              if (isBar && idx < 2) idx++;
              u32[i] = (scanOdd && idx > 1) ? R32S[idx] : R32[idx];
            }
          }
          for (let k = 0; k < fgN; k++) {
            const i = fgList[k], y = (i / G) | 0, x = i - y * G, scanOdd = y & 1, isBar = (y === sweepY || y === sweepY - 1);
            const lv = lumB[i], bay = BAY[(y & 3) * 4 + (x & 3)];
            let ed = 0, fgOut = 0, fgTL = 0;
            if (y > 0 && y < G - 1 && x > 0 && x < G - 1) {
              if (!fgB[i - 1] || !fgB[i + 1] || !fgB[i - G] || !fgB[i + G]) {
                fgOut = 1;
                if (!fgB[i - 1] || !fgB[i - G]) fgTL = 1;
              } else {
                const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
                ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
              }
            }
            if (fgOut && thermal && fgTL) { u32[i] = ACC32; }
            else if (fgOut || (ed > 34 && lv < 140)) { u32[i] = R32[5]; }
            else if (ed > 26 && lv < 110) { u32[i] = R32[1]; }
            else {
              const qv = (lv + bay * 2.0) * (1 / 255);
              let idx = qv > 0.78 ? 5 : qv > 0.54 ? 4 : qv > 0.32 ? 3 : 2;
              if (isBar && idx < 5) idx++;
              u32[i] = scanOdd ? R32S[idx] : R32[idx];
            }
          }
        }

        // Pass 3: Crisp 1px-grid animated world overlays written directly into u32 BEFORE single putImageData!
        const fh = frameOf(HERO);
        const hBox = rectMap({ x: Math.round(HERO.x) + hbx + fh.bx0, y: Math.round(HERO.y) + hby + fh.by0, w: fh.bx1 - fh.bx0, h: fh.by1 - fh.by0 }, toScr);
        const hcx = Math.round(hBox.x + hBox.w / 2), hcy = Math.round(hBox.y + hBox.h / 2);

        if (leg.id === 0) {
          const tick = Math.floor(t * 8);
          fillR(2, 2, G - 4, 1, GRIDLO32); fillR(2, G - 3, G - 4, 1, GRIDLO32); fillR(2, 2, 1, G - 4, GRIDLO32); fillR(G - 3, 2, 1, G - 4, GRIDLO32);
          for (const [cx, cy, dx, dy] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [2, G - 3, 1, -1], [G - 3, G - 3, -1, -1]]) {
            for (let k = 0; k < 10; k++) { setPx(cx + dx * k, cy, GRIDHI32); setPx(cx, cy + dy * k, GRIDHI32); }
            for (let k = 0; k < 5; k++) { setPx(cx + dx * (2 + k), cy + dy * 2, R32[4]); setPx(cx + dx * 2, cy + dy * (2 + k), R32[4]); }
            cross(cx + dx * 4, cy + dy * 4, 1, NODE32, R32[5]);
          }
          ringPx(wcx, wcy, Math.max(6, wr - 3), R32[4], 1, true, true);
          for (const st of wstars) if (winScr[st.y * G + st.x] && !fgB[st.y * G + st.x] && Math.sin(t * 2.4 + st.ph) > 0.1) cross(st.x, st.y, 1, NEO32, R32[5]);
          const wa0 = (t * 0.7 + orbTilt) % 6.283, wa1 = wa0 + 0.95;
          arcBolt(wcx + Math.cos(wa0) * Math.max(6, wr - 1), wcy + Math.sin(wa0) * Math.max(6, wr - 1), wcx + Math.cos(wa1) * Math.max(6, wr - 1), wcy + Math.sin(wa1) * Math.max(6, wr - 1), 911 + tick * 17, 2.8, ACC32, R32[5], false);

          if (LT.arc === 'Tesla Tethers' && !HERO.inside) {
            const anchors = [];
            for (const i of order) {
              const k = kit[i]; if (k === HERO) continue;
              const p2 = toScr(k.x, k.y);
              anchors.push([Math.round(p2[0]), Math.round(p2[1]), Math.hypot(p2[0] - hcx, p2[1] - hcy)]);
            }
            const mp = toScr(mouth.x, mouth.y);
            anchors.push([Math.round(mp[0]), Math.round(mp[1]), Math.hypot(mp[0] - hcx, mp[1] - hcy) + 12]);
            anchors.sort((a2, b2) => a2[2] - b2[2]);
            const maxA = Math.min(2, anchors.length);
            for (let ai = 0; ai < maxA; ai++) {
              const [ax, ay] = anchors[ai];
              const vx = ax - hcx, vy = ay - hcy, vl = Math.hypot(vx, vy) || 1;
              const hr = Math.max(8, Math.min(hBox.w, hBox.h) * 0.44);
              const sx0 = hcx + (vx / vl) * hr, sy0 = hcy + (vy / vl) * hr;
              arcBolt(sx0, sy0, ax, ay, 313 + ai * 101 + tick * 29, 4.8, ai === 0 ? ACC32 : NEO32, R32[5], true);
              cross(Math.round(sx0), Math.round(sy0), 2, ACC32, R32[5]);
              cross(ax, ay, 2, ai === 0 ? ACC32 : NEO32, R32[5]);
            }
            const cPick = hcx < 62 ? [G - 7, hcy < 62 ? G - 7 : 6] : [6, hcy < 62 ? G - 7 : 6];
            const cvx = hcx - cPick[0], cvy = hcy - cPick[1], cvl = Math.hypot(cvx, cvy) || 1;
            const hr2 = Math.max(10, Math.max(hBox.w, hBox.h) * 0.46);
            arcBolt(cPick[0], cPick[1], hcx - (cvx / cvl) * hr2, hcy - (cvy / cvl) * hr2, 467 + tick * 19, 4.6, ACC32, R32[5], true);
            const x0 = Math.max(5, Math.floor(hBox.x) - 2), y0 = Math.max(5, Math.floor(hBox.y) - 2);
            const x1 = Math.min(G - 6, Math.ceil(hBox.x + hBox.w) + 1), y1 = Math.min(G - 6, Math.ceil(hBox.y + hBox.h) + 1);
            fillR(x0, y0, 4, 1, ACC32); fillR(x0, y0, 1, 4, ACC32);
            fillR(x1 - 3, y0, 4, 1, ACC32); fillR(x1, y0, 1, 4, ACC32);
            fillR(x0, y1, 4, 1, ACC32); fillR(x0, y1 - 3, 1, 4, ACC32);
            fillR(x1 - 3, y1, 4, 1, ACC32); fillR(x1, y1 - 3, 1, 4, ACC32);
          } else if (LT.arc === 'Plasma Halo' && !HERO.inside) {
            const er = Math.max(13, Math.round(Math.max(hBox.w, hBox.h) * 0.56 + 4));
            ringPx(hcx, hcy, er + 2, GRIDHI32, 1, true, false);
            ringPx(hcx, hcy, er, R32[4], 1, true, false);
            const pts = [];
            for (let k = 0; k < 3; k++) {
              const th = t * 0.9 * orbDir + k * 2.0944 + orbTilt;
              const nx = Math.round(hcx + Math.cos(th) * er), ny = Math.round(hcy + Math.sin(th) * er);
              pts.push([nx, ny]);
              cross(nx, ny, 2, ACC32, R32[5]);
            }
            arcBolt(pts[0][0], pts[0][1], pts[1][0], pts[1][1], 521 + tick * 23, 3.6, ACC32, R32[5], false);
            arcBolt(pts[1][0], pts[1][1], pts[2][0], pts[2][1], 677 + tick * 31, 3.2, NEO32, R32[5], true);
          } else {
            const sp = Math.floor(t * 42) % (G - 14);
            for (let k = 0; k < 7; k++) {
              const c2 = k === 0 ? R32[5] : k < 3 ? ACC32 : GRIDHI32;
              setPx(7 + ((sp - k + G - 14) % (G - 14)), 2, c2);
              setPx(G - 8 - ((sp - k + G - 14) % (G - 14)), G - 3, c2);
              setPx(2, 7 + ((sp + 30 - k + G - 14) % (G - 14)), c2);
              setPx(G - 3, G - 8 - ((sp + 30 - k + G - 14) % (G - 14)), c2);
            }
            const c1 = [6, 6], c2 = [G - 7, 6], c3 = [6, G - 7], c4 = [G - 7, G - 7];
            const corners = [c1, c2, c3, c4];
            const pickA = corners[Math.floor(t * 1.4) & 3];
            const pickB = corners[(Math.floor(t * 1.4) + 2) & 3];
            const tx0 = !HERO.inside ? hcx : wcx, ty0 = !HERO.inside ? hcy : wcy;
            const dA = Math.hypot(tx0 - pickA[0], ty0 - pickA[1]) || 1;
            const dB = Math.hypot(wcx - pickB[0], wcy - pickB[1]) || 1;
            arcBolt(pickA[0], pickA[1], pickA[0] + (tx0 - pickA[0]) * Math.min(0.68, 34 / dA), pickA[1] + (ty0 - pickA[1]) * Math.min(0.68, 34 / dA), 701 + tick * 19, 4.5, ACC32, R32[5], true);
            arcBolt(pickB[0], pickB[1], pickB[0] + (wcx - pickB[0]) * Math.min(0.72, 32 / dB), pickB[1] + (wcy - pickB[1]) * Math.min(0.72, 32 / dB), 823 + tick * 29, 4.0, NEO32, R32[5], true);
          }
          for (let k = 0; k < 10; k++) {
            const gl = glints[k];
            const sv = Math.sin(t * gl.sp * 1.3 + gl.ph);
            if (sv > 0.35 && !fgB[gl.y * G + gl.x]) cross(gl.x, gl.y, sv > 0.8 && gl.big ? 2 : 1, k & 1 ? ACC32 : NEO32, R32[5]);
          }
        } else if (leg.id === 1) {
          fillR(2, 2, G - 4, 1, R32[5]); fillR(2, G - 3, G - 4, 1, R32[3]); fillR(2, 3, 1, G - 5, R32[3]); fillR(G - 3, 3, 1, G - 5, R32[3]);
          if (LT.pattern === 'Starburst Filigree') {
            fillR(4, 4, G - 8, 1, R32[2]); fillR(4, G - 5, G - 8, 1, R32[2]); fillR(4, 4, 1, G - 8, R32[2]); fillR(G - 5, 4, 1, G - 8, R32[2]);
            for (const [cx, cy] of [[6, 6], [G - 7, 6], [6, G - 7], [G - 7, G - 7]]) cross(cx, cy, 2, R32[4], R32[5]);
          } else {
            for (const [cx, cy] of [[5, 5], [G - 6, 5], [5, G - 6], [G - 6, G - 6]]) { setPx(cx, cy, R32[5]); setPx(cx + 1, cy + 1, R32[2]); }
          }
          for (const st of wstars) if (winScr[st.y * G + st.x] && !fgB[st.y * G + st.x] && Math.sin(t * 1.8 + st.ph) > 0.15) cross(st.x, st.y, 1, R32[4], R32[5]);
          if (LT.dust === 'Solar Glints') {
            for (const gl of glints) {
              const s2 = Math.sin(t * gl.sp + gl.ph);
              if (s2 > 0.45) cross(gl.x, gl.y, s2 > 0.82 && gl.big ? 2 : 1, R32[4], R32[5]);
            }
          } else if (LT.dust === 'Gold Leaf Motes') {
            for (const mt of motes) {
              const mx = ((mt.x + t * mt.vx + Math.sin(t * 0.9 + mt.ph) * 3) % (G - 10) + (G - 10)) % (G - 10) + 5;
              const my = ((mt.y + t * mt.vy + Math.cos(t * 0.8 + mt.ph) * 3) % (G - 10) + (G - 10)) % (G - 10) + 5;
              const ix = Math.round(mx), iy = Math.round(my), flip2 = Math.sin(t * 2.4 + mt.ph) > 0;
              setPx(ix, iy, flip2 ? R32[5] : R32[4]);
              if (mt.big) setPx(ix + 1, iy + (flip2 ? 0 : 1), R32[3]);
            }
          } else {
            if (!HERO.inside) {
              const er = Math.max(12, Math.round(Math.max(hBox.w, hBox.h) * 0.56 + 4 + Math.sin(t * 1.6)));
              ringPx(hcx, hcy, er, R32[4], 1, true, false);
              const ax = Math.round(hcx + Math.cos(t * 0.8 * orbDir) * er), ay = Math.round(hcy + Math.sin(t * 0.8 * orbDir) * er);
              cross(ax, ay, 1, R32[5], ACC32);
            }
            ringPx(wcx, wcy, Math.max(7, wr + 2), R32[3], 1, true, false);
          }
        } else {
          for (const [cx, cy, dx, dy] of [[0, 0, 1, 1], [G - 1, 0, -1, 1], [0, G - 1, 1, -1], [G - 1, G - 1, -1, -1]]) {
            for (let k = 0; k < 4; k++) setPx(cx + dx * k, cy, R32[0]);
            for (let k = 0; k < 3; k++) setPx(cx + dx * k, cy + dy, R32[0]);
            for (let k = 0; k < 2; k++) setPx(cx + dx * k, cy + dy * 2, R32[0]);
            setPx(cx, cy + dy * 3, R32[0]);
            setPx(cx + dx * 3, cy + dy, R32[2]); setPx(cx + dx * 2, cy + dy * 2, R32[2]); setPx(cx + dx, cy + dy * 3, R32[2]);
          }
          if (LT.overlay === 'Target Lock' && !HERO.inside) {
            const x0 = Math.max(5, Math.floor(hBox.x) - 3), y0 = Math.max(5, Math.floor(hBox.y) - 3);
            const x1 = Math.min(G - 6, Math.ceil(hBox.x + hBox.w) + 2), y1 = Math.min(G - 6, Math.ceil(hBox.y + hBox.h) + 2);
            fillR(x0, y0, 5, 1, ACC32); fillR(x0, y0, 1, 5, ACC32);
            fillR(x1 - 4, y0, 5, 1, ACC32); fillR(x1, y0, 1, 5, ACC32);
            fillR(x0, y1, 5, 1, ACC32); fillR(x0, y1 - 4, 1, 5, ACC32);
            fillR(x1 - 4, y1, 5, 1, ACC32); fillR(x1, y1 - 4, 1, 5, ACC32);
            fillR(Math.max(6, Math.min(G - 7, hcx)), 2, 1, 3, R32[4]);
            fillR(2, Math.max(6, Math.min(G - 7, hcy)), 3, 1, R32[4]);
          } else if (LT.overlay === 'Oscilloscope Band') {
            const oy = TAG.top ? G - 13 : 4;
            fillR(5, oy, G - 10, 9, R32[0]);
            fillR(5, oy, G - 10, 1, R32[2]); fillR(5, oy + 8, G - 10, 1, R32[2]);
            const t22 = Math.floor(t * 22);
            for (let x = 7; x < G - 22; x++) {
              const ph2 = x * 0.24 - t * 6.5;
              const xm = (x + t22) % 28, spike = xm === 0 ? -2 : xm === 1 ? 2 : 0;
              const wy2 = oy + 4 + Math.max(-3, Math.min(3, Math.round(Math.sin(ph2) * 1.8 + spike)));
              setPx(x, wy2, spike ? ACC32 : R32[4]);
            }
            for (let b2 = 0; b2 < 4; b2++) {
              const bh = 2 + b2, on = ((Math.floor(t * 3 + b2) % 5) !== 0);
              fillR(G - 18 + b2 * 3, oy + 7 - bh, 2, bh, on ? (b2 === 3 ? ACC32 : R32[4]) : R32[1]);
            }
          }
          if (LT.hud === 'Orbital Lock') {
            const tx = TAG.top && TAG.x > G / 2 ? 7 : G - 19, ty = LT.overlay === 'Oscilloscope Band' && !TAG.top ? 16 : 6;
            const blink = Math.floor(t * 2.2) % 2 === 0;
            fillR(tx - 1, ty - 1, 14, 7, R32[0]);
            fillR(tx, ty + 1, 2, 2, blink ? ACC32 : R32[2]);
          } else if (LT.hud === 'Thermal Echo') {
            for (const i of order) {
              const k = kit[i], p0 = toScr(k.x, k.y), p1 = toScr(k.x - k.vx * 0.25, k.y - k.vy * 0.25);
              if (k.vx * k.vx + k.vy * k.vy > 16) { setPx(Math.round(p1[0]), Math.round(p1[1]), ACC32); setPx(Math.round((p0[0] + p1[0]) / 2), Math.round((p0[1] + p1[1]) / 2), R32[4]); }
            }
          }
        }

        // Interactive tap pings directly in u32
        for (let pi = pings.length - 1; pi >= 0; pi--) {
          const pg = pings[pi], u = (t - pg.t0) / 0.65;
          if (u < 0 || u > 1) { if (u > 1) pings.splice(pi, 1); continue; }
          const pr = 3 + u * 18;
          if (leg.id === 0) {
            ringPx(pg.x, pg.y, pr, u < 0.45 ? R32[5] : ACC32, 1, true, false);
            for (let k = 0; k < 4; k++) {
              const th = k * 1.5708 + u * 2.2;
              arcBolt(pg.x, pg.y, pg.x + Math.cos(th) * pr, pg.y + Math.sin(th) * pr, 409 + k * 53 + Math.floor(t * 12) * 13, 2.4, ACC32, R32[5], false);
            }
          } else if (leg.id === 1) {
            for (let k = 0; k < 10; k++) { const th = k / 10 * 6.283 + u * 1.2; setPx(Math.round(pg.x + Math.cos(th) * pr), Math.round(pg.y + Math.sin(th) * pr), k % 2 ? R32[5] : ACC32); }
          } else {
            const ir = Math.round(pr), c2 = u < 0.5 ? ACC32 : R32[4];
            for (let k = 0; k <= ir; k++) {
              setPx(pg.x + k, pg.y - ir + k, c2); setPx(pg.x - k, pg.y - ir + k, c2);
              setPx(pg.x + k, pg.y + ir - k, c2); setPx(pg.x - k, pg.y + ir - k, c2);
            }
          }
        }
        o.putImageData(im, 0, 0);
        if (leg.id === 2 && LT.hud === 'Orbital Lock') {
          const tx = TAG.top && TAG.x > G / 2 ? 7 : G - 19, ty = LT.overlay === 'Oscilloscope Band' && !TAG.top ? 16 : 6;
          o.fillStyle = pal.r[4]; micro.draw(o, '0G', tx + 4, ty + 5);
        }
      }
      return { render, snapBg, plq: pal.plq, padCol: pal.r[0], pings };
    })();
    const PLQ_USE = LEG ? LEG.plq : PLQ;
    // (round 2, the set's plaque) a pastel card, a 1 px lilac outline, dark-lilac text; the tier's own colour as a corner tab
    const card = (x, y, w, h, fill) => { o.fillStyle = PLQ_USE[1]; o.fillRect(x + 1, y, w - 2, h); o.fillRect(x, y + 1, w, h - 2); o.fillStyle = fill; o.fillRect(x + 1, y + 1, w - 2, h - 2); };
    const tagAt = (k, i, r, w) => { const tc = TIER[TIERS[k.ct]]; card(r.x - 1, r.y - 1, w + 2, 11, i === hover ? (LEG ? LEG.plq[3] : '#ffffff') : PLQ_USE[0]);
      o.fillStyle = tc[0]; for (const [gx, gy] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]]) o.fillRect(r.x + gx, r.y + gy, 1, 1); o.fillStyle = PLQ_USE[1]; for (const [gx, gy] of [[3, 0], [2, 1], [1, 2], [0, 3]]) o.fillRect(r.x + gx, r.y + gy, 1, 1);
      if (k.ct === 3) { o.fillStyle = tc[0]; for (const [gx, gy] of [[r.x - 3, r.y - 3], [r.x + w + 2, r.y - 3], [r.x - 3, r.y + 11], [r.x + w + 2, r.y + 11]]) o.fillRect(gx, gy, 1, 1); }
      o.fillStyle = PLQ_USE[2]; micro.draw(o, k.short, r.x + 4, r.y + 7); };
    function patches(order, tapeOn) {
      const hi = kit.indexOf(HERO), TR = { x: TAG.x, y: TAG.y, w: TAG.w, h: 9 };
      if (!HERO.inside && !(tapeOn && TAG.top === tapeOn.top)) tagAt(HERO, hi, TR, TAG.w);
      if (hover < 0 || hover === hi || kit[hover].held) return;
      const taken = [PRS, { x: TR.x - 2, y: TR.y - 2, w: TR.w + 4, h: 13 }];
      for (const i of order) { if (i === hover) continue; const k = kit[i], f = frameOf(k), r = rectMap({ x: k.x + f.bx0 + 1, y: k.y + f.by0 + 1, w: f.bx1 - f.bx0 - 2, h: f.by1 - f.by0 - 2 }, toScr); taken.push({ x: r.x + r.w * 0.25, y: r.y + r.h * 0.25, w: r.w * 0.5, h: r.h * 0.5 }); }
      const free = r => !taken.some(q2 => r.x - 1 < q2.x + q2.w && q2.x < r.x + r.w + 1 && r.y - 1 < q2.y + q2.h && q2.y < r.y + r.h + 1);
      const k = kit[hover], f = frameOf(k), b2 = rectMap({ x: k.x + f.bx0, y: k.y + f.by0, w: f.bx1 - f.bx0, h: f.by1 - f.by0 }, toScr), w = micro.width(k.short) + 7, cx = b2.x + b2.w / 2;
      const cand = [[cx - w / 2, b2.y + b2.h + 2], [cx - w / 2, b2.y - 11], [b2.x + b2.w + 2, b2.y + b2.h / 2 - 4], [b2.x - w - 2, b2.y + b2.h / 2 - 4]];
      let pick = null; for (const [x0, y0] of cand) { const r = { x: Math.max(4, Math.min(G - 4 - w, Math.round(x0))), y: Math.max(4, Math.min(G - 13, Math.round(y0))), w, h: 9 }; if (free(r)) { pick = r; break; } if (!pick) pick = r; }
      if (pick) tagAt(k, hover, pick, w);
    }
    const HINT = { tune: 'tap to play it', squeak: 'tap to squeak it', wobble: 'tap to wobble it', tick: 'tap to hear it tick', clink: 'tap to clink it', click: 'tap to click it' };
    const best2 = new Set([kit.indexOf(HERO)]);
    let viewT = -1, waveT = -9; const visXY = [-99, -99];
    // the grey tape, painted once: its body, and its two torn ends
    const tapeCv = mk(G, 18), tapeEnd = mk(4, 18);
    { const tq = tapeCv.getContext('2d', leg ? { willReadFrequently: true } : undefined), eq = tapeEnd.getContext('2d', leg ? { willReadFrequently: true } : undefined);
      for (let y = 0; y < 18; y++) for (let x = 0; x < G; x++) { tq.fillStyle = y === 0 ? '#d4d6dc' : y === 17 ? '#7a7c84' : (x * 3 + y) % 11 === 0 ? '#a4a6ae' : '#b8bac2'; tq.fillRect(x, y, 1, 1); }
      for (let y = 0; y < 18; y++) for (let x = 0; x < 4; x++) { const torn = x < 2 ? (y * 7) % 3 === 0 : (y * 5) % 3 === 1; if (torn) continue; eq.fillStyle = y === 0 ? '#d4d6dc' : y === 17 ? '#7a7c84' : '#b8bac2'; eq.fillRect(x, y, 1, 1); } }
    let lastLedMask = -1;
    function draw(t) {
      a.drawImage(bg, 0, 0);
      const vDirty = viewAt(t, Math.ceil(VH / 6));
      a.drawImage(VIEWC, gx0, gy0);
      const starOn = t - starT < 1.4;
      if (starOn) { const k = (t - starT) / 1.4; for (let j = 0; j < 5; j++) { const sx = Math.round(ph.x - ph.r + k * ph.r * 2.4) - j * 2, sy = Math.round(ph.y - ph.r * 0.6 + k * ph.r * 0.9) - j; if (!inGlass(sx, sy)) continue; a.fillStyle = j ? 'rgba(255,240,200,' + (0.7 - j * 0.13) + ')' : '#ffffff'; a.fillRect(sx, sy, 1, 1); } }
      if (visitor) {
        // someone outside on a tether, drifting past the window; tap them and they wave
        const span = ph.r * 2 + 24, sxw = ph.x - ph.r - 12 + ((t * 2.2) % span), syw = ph.y - ph.r * 0.25 + Math.sin(t * 0.5) * ph.r * 0.25, wav = t - waveT < 1.6 && Math.floor(t * 6) % 2;
        visXY[0] = sxw; visXY[1] = syw;
        const VP = [[0, 0, '#f4f4f0'], [1, 0, '#f4f4f0'], [2, 0, '#f4f4f0'], [0, 1, '#f4f4f0'], [1, 1, '#e0a020'], [2, 1, '#f8d050'], [0, 2, '#d8d8d4'], [1, 2, '#f4f4f0'], [2, 2, '#f4f4f0'], [-1, 3, '#a8acb8'], [0, 3, '#f4f4f0'], [1, 3, '#e8e8e4'], [2, 3, '#f4f4f0'], [3, 3, '#f4f4f0'], [-1, 4, '#a8acb8'], [0, 4, '#e8e8e4'], [1, 4, '#d84a3a'], [2, 4, '#e8e8e4'], [0, 5, '#e8e8e4'], [2, 5, '#e8e8e4'], [0, 6, '#c8c8c4'], [2, 6, '#c8c8c4'], [4, wav ? 1 : 3, '#f4f4f0'], [4, wav ? 0 : 4, '#f4f4f0'], [-2, 4, '#f4f4f0']];
        for (const [dx, dy, col] of VP) { const X = Math.round(sxw + dx), Y = Math.round(syw + dy); if (inGlass(X, Y)) { a.fillStyle = col; a.fillRect(X, Y, 1, 1); } }
        for (let k = 1; k < 22; k++) { const X = Math.round(sxw - 1 - k), Y = Math.round(syw + 4 + Math.sin(k * 0.3 + t) * 1.5); if (inGlass(X, Y)) { a.fillStyle = '#e8d090'; a.fillRect(X, Y, 1, 1); } if (inGlass(X, Y + 1)) { a.fillStyle = '#b89a5a'; a.fillRect(X, Y + 1, 1, 1); } }   // (round 2) a 2 px tether
      }
      if (MOD === 'capsule' && (facing === 'Cupola' || great)) a.drawImage(cupCv, cupX - cupR - 1, cupY - cupR - 1);
      let ledMask = 0;
      if (panelOn) for (let i = 0; i < 4; i++) { const on = (Math.floor(t * (0.7 + i * 0.3) + i * 1.7 + lay.panel * 5) % 3) !== 0; if (on) ledMask |= (1 << i); a.fillStyle = on ? ledC[(i + Math.floor(lay.panel * 5)) % 5] : '#b4aed4'; a.fillRect(pnX + 3 + i * 5, pnY + 5, 1, 1); }
      const ledDirty = ledMask !== lastLedMask; lastLedMask = ledMask;
      if (LEG) LEG.snapBg(vDirty || starOn || !!visitor, ledDirty);
      // the pouch gulps when something goes in: it swells a pixel and settles
      if (t - gulpT < 0.2 && t >= gulpT && !stowed && zipT < 0) a.drawImage(pouchOpen, pouchX, pouchY - 1); else a.drawImage(zipT >= 0 || stowed ? pouchShut : pouchOpen, pouchX, pouchY);
      // and the thing is swallowed: it slides into the mouth (whole, never shrunk) and pops in with a few sparks
      for (const k of kit) { const u = (t - k.inT) / 0.24; if (!k.inside || !(u >= 0 && u < 1) || zipT >= 0) continue; const e = u * u * (3 - 2 * u), f = frameOf(k), cx = k.inX + (mouth.x - k.inX) * e, cy = k.inY + (mouth.y - 1 - k.inY) * e; if (u < 0.5) a.drawImage(f.at, 0, f.ay, f.D, f.D, Math.round(cx) - f.R, Math.round(cy) - f.R, f.D, f.D);
        if (u > 0.5) for (let j = 0; j < 6; j++) { const r = 2 + (u - 0.5) * 16, th = j / 6 * 6.283 + 0.5; a.fillStyle = j % 2 ? '#fff4b0' : '#ffffff'; a.fillRect(Math.round(mouth.x + Math.cos(th) * r), Math.round(mouth.y - 1 + Math.sin(th) * r * 0.6), 1, 1); } }
      if (stowed && t - stowT < 1.2) for (let k = 0; k < 14; k++) { const r = 4 + (t - stowT) * 26, th = k / 14 * 6.283; a.fillStyle = k % 2 ? '#fff4b0' : '#9ad4ff'; a.fillRect(Math.round(mouth.x + Math.cos(th) * r), Math.round(mouth.y + Math.sin(th) * r * 0.8), 1, 1); }
      // the open mouth glows faintly so it reads as a target
      if (!stowed && zipT < 0 && Math.floor(t * 2) % 4 === 0) { a.fillStyle = 'rgba(255,240,180,0.35)'; a.fillRect(mouth.x - 9, mouth.y - 2, 18, 2); }
      { const pimg = t - gulpT < 0.2 && t >= gulpT && !stowed && zipT < 0 ? [pouchOpen, -1] : zipT >= 0 || stowed ? null : [pouchOpen, 0];
        if (pimg && TUCK.some(k => k.tuck != null && !k.inside)) { for (const k of TUCK) { if (k.tuck == null || k.inside) continue; const f = frameOf(k), L0 = litOf(k, f, k.x, k.y); a.drawImage(L0[0], L0[1], L0[2], f.D, f.D, Math.round(k.x) - f.R, Math.round(k.y) - f.R, f.D, f.D); }
          a.drawImage(pimg[0], 0, 13, 30, 21, pouchX, pouchY + 13 + pimg[1], 30, 21); } }   // the pouch's front over them
      const order = kit.map((k, i) => i).filter(i => !kit[i].inside && kit[i].wait <= 0 && kit[i].tuck == null);
      { const hi = kit.indexOf(HERO); if (order.includes(hi)) { order.splice(order.indexOf(hi), 1); order.push(hi); } }   // the hero is never covered
      if (drag) { const di = kit.indexOf(drag.k); if (order.includes(di)) { order.splice(order.indexOf(di), 1); order.push(di); } }
      // the hero's idle: a 1 px bob (always up and down on the picture, whatever the camera's turn)
      const hb = Math.floor((t + BLK0) / 0.8) % 2, hbx = BOBV[0] * hb, hby = BOBV[1] * hb;
      // (pass 2) the critters this frame: where each is on the picture (picked once, in clear space, 4 px inside the frame, off the
      // name), drawn into the cabin turned back against the camera so they come out upright; peekers go behind the hero
      CPOS.length = 0;
      if (CRIT.length && !HERO.inside && HERO.wait <= 0) {
        const f = frameOf(HERO), ax = Math.round(HERO.x) - f.R + hbx, ay = Math.round(HERO.y) - f.R + hby, P0 = rectMap({ x: ax, y: ay, w: f.D, h: f.D }, toScr), U = HERO.up;
        const topIn = (c0, c1) => { let m = 1e9; for (let x = Math.max(U.x0, Math.round(c0)); x <= Math.min(U.x1, Math.round(c1)); x++) m = Math.min(m, U.top[x]); return m > 1e8 ? U.y0 : m; };
        const sitAt = (cr, uc, peek) => { const tp = topIn(uc - 5, uc + 5); return [Math.round(P0.x + uc - 14), Math.round(P0.y + tp - (peek ? cr.chin - 1 : cr.box.y1 - 2))]; };
        const hw = U.x1 - U.x0, hh = U.y1 - U.y0;
        const sideAt = (cr, s, k) => { const cy = P0.y + U.y0 + hh * k; return [Math.round(s < 0 ? P0.x + U.x0 - 3 - (cr.box.x1 - 14) - 14 : P0.x + U.x1 + 3 + (14 - cr.box.x0) - 14), Math.round(cy - 14)]; };
        const visBox = (cr, q) => ({ x: q[0] + cr.box.x0, y: q[1] + cr.box.y0, w: cr.box.x1 - cr.box.x0 + 1, h: cr.box.y1 - cr.box.y0 + 1 });
        // (fix round) never in front of a window or its rim: a critter there reads as someone outside (the View's rare value)
        if (!WINSA) { const W1 = G + 1; WINSA = new Int32Array(W1 * W1); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const p = toScn(x + 0.5, y + 0.5); WINSA[(y + 1) * W1 + x + 1] = (wdAt(p[0], p[1]) < 4 ? 1 : 0) + WINSA[y * W1 + x + 1] + WINSA[(y + 1) * W1 + x] - WINSA[y * W1 + x]; } }
        const winIn = b2 => { const W1 = G + 1, x0 = Math.max(0, Math.floor(b2.x) - 2), y0 = Math.max(0, Math.floor(b2.y) - 2), x1 = Math.min(G, Math.ceil(b2.x + b2.w) + 2), y1 = Math.min(G, Math.ceil(b2.y + b2.h) + 2);
          return x1 <= x0 || y1 <= y0 ? 0 : WINSA[y1 * W1 + x1] - WINSA[y0 * W1 + x1] - WINSA[y1 * W1 + x0] + WINSA[y0 * W1 + x0]; };
        const hard = b2 => winIn(b2) * 1e3 + (Math.max(0, 4 - b2.x) + Math.max(0, 4 - b2.y) + Math.max(0, b2.x + b2.w - G + 4) + Math.max(0, b2.y + b2.h - G + 4)) * 1e3 + ovl(b2, { x: TAG.x - 3, y: TAG.y - 3, w: TAG.w + 6, h: 15 }) * 1e3;
        const hb2 = { x: P0.x + U.x0, y: P0.y + U.y0, w: hw, h: hh };
        const soft = (b2, onHero) => { let sc = 0; for (const k of kit) { if (k === HERO || k.inside || k.wait > 0) continue; const f2 = frameOf(k); sc += ovl(b2, rectMap({ x: k.x + f2.bx0, y: k.y + f2.by0, w: f2.bx1 - f2.bx0, h: f2.by1 - f2.by0 }, toScr)) * 2; }
          if (RAIL) sc += ovl(b2, rectMap(railR, toScr)) * 2; sc += ovl(b2, PRS) * 2; if (!onHero) sc += ovl(b2, hb2) * 3; return sc; };
        const pkey = P0.x * 4096 + P0.y;   // (a placement that can't be made clean is not searched again until the hero moves)
        let cd = CRIT.savedCd;
        if (!cd || CRIT.key !== pkey) {
          const C0 = CRIT[0], C1 = CRIT[1], cands = [];
          if (!C1) {
            const tops = [0.3, 0.7, 0.5].map(k => Math.round(U.x0 + hw * k));
            const top = tops.map(x => [[C0, sitAt(C0, x, C0.act === 'peek'), C0.act === 'peek', 1]]), side = [[-1, 0.3], [1, 0.3], [-1, 0.6], [1, 0.6], [1, 0.05], [-1, 0.05]].map(([s, k]) => [[C0, sideAt(C0, s * C0.dir, k), false, 0]]);
            cands.push(...(C0.flt ? side.concat(top.map(c2 => [[C0, sitAt(C0, c2[0][1][0] - P0.x + 14, false), false, 1]])) : top.concat(side)));
          } else {
            const mid = Math.round(U.x0 + hw / 2), ride = CRIT.play === 'huddle';
            if (ride) cands.push([[C0, sitAt(C0, mid - 9, false), false, 1], [C1, sitAt(C1, mid + 9, false), false, 1]]);
            for (const [s, k] of [[-1, 0.15], [1, 0.15], [-1, 0.55], [1, 0.55]]) { const a1 = sideAt(C0, s, k), a2 = [a1[0] + s * 19, a1[1]]; cands.push(s < 0 ? [[C0, a2, false, 0], [C1, a1, false, 0]] : [[C0, a1, false, 0], [C1, a2, false, 0]]); }
            { const a1 = [Math.round(P0.x + mid - 23), Math.round(P0.y + U.y0 - 24)]; cands.push([[C0, a1, false, 0], [C1, [a1[0] + 18, a1[1]], false, 0]]); }
            { const a1 = [Math.round(P0.x + mid - 23), Math.round(P0.y + U.y1 - 2)]; cands.push([[C0, a1, false, 0], [C1, [a1[0] + 18, a1[1]], false, 0]]); }
          }
          const nFix = cands.length;
          const score = (cd2, j) => { let sc = Math.min(j, 12) * 0.5 + (j >= nFix ? 40 : 0); for (const [cr, q, , on] of cd2) { const b2 = visBox(cr, q); sc += hard(b2) + soft(b2, on); } return sc; };
          if (CRIT.pick == null || score(cands[CRIT.pick] || cands[0], 0) >= 1e3) {
            for (let gy = 6; gy < G - 26; gy += 7) for (let gx = 6; gx < G - (C1 ? 44 : 26); gx += 7) cands.push(C1 ? [[C0, [gx - 4, gy - 4], false, 0], [C1, [gx + 14, gy - 4], false, 0]] : [[C0, [gx - 4, gy - 4], false, 0]]);
            let bj = 0, bs = 1e9; cands.forEach((cd2, j) => { const v = score(cd2, j); if (v < bs) { bs = v; bj = j; } }); CRIT.pick = bj;
          }
          CRIT.key = pkey;
          cd = CRIT.savedCd = cands[CRIT.pick] || cands[0];
        }
        const heroCheer = t - happyT < 1.3;
        cd.forEach(([cr, q, behind, on], i) => {
          if (winIn(visBox(cr, q))) { cr.r = null; return; }
          let [qx, qy] = q;
          // a tap (on it, or on the hero it sits with) makes it cheer; a nibbler munches in little bursts; a drifter bobs and, now and
          // then, slowly turns over a quarter at a time (zero g)
          const cheer = heroCheer || t - cr.hop < 1.2, tt = t + cr.ph;
          let st = cr.sts.length === 1 ? cr.sts[0] : cheer ? cr.sts[2] : tt % 3.7 > 3.55 ? 'blink' : 'rest', r = 0;
          if (cr.act === 'nibble' && !cheer && tt % 3.4 < 1.5) st = Math.floor(tt * 5) % 2 ? 'munchA' : 'munchB';
          if (cr.flt) { const rl = t - cr.roll < 0.6 ? (t - cr.roll) / 0.15 : tt % 13 < 1.6 ? (tt % 13) / 0.4 : 0; r = Math.floor(rl) % 4; qy += Math.round(Math.sin(tt * 0.9)); }
          if (on) qy -= cheer && Math.floor(t * 6) % 2 ? 2 : 0;
          if (CRIT.play === 'boop') { const lean = tt % 4.2 < 0.5 ? 1 : 0; qx += i ? -lean : lean; }
          const fr = cr.fr[st + r] || cr.fr[st + 0] || cr.fr[cr.sts[0] + 0];
          CPOS.push({ cr, fr, qx, qy, behind, paws: cr.paws });
          cr.r = { x: qx + cr.box.x0 - 1, y: qy + cr.box.y0 - 1, w: cr.box.x1 - cr.box.x0 + 3, h: cr.box.y1 - cr.box.y0 + 3 };
        });
      }
      const critArt = (img, qx, qy, sh) => { const r = rectMap({ x: qx, y: qy, w: CD, h: CD }, toScn); a.drawImage(img, Math.round(r.x) + (sh ? 1 : 0), Math.round(r.y) + (sh ? 2 : 0)); };
      for (const p of CPOS) if (p.behind) { critArt(p.fr.sh, p.qx, p.qy, 1); critArt(p.fr.img, p.qx, p.qy, 0); }
      for (const i of order) {
        const k = kit[i], f = frameOf(k), x = Math.round(k.x) - f.R + (k === HERO ? hbx : 0), y = Math.round(k.y) - f.R + (k === HERO ? hby : 0);
        a.drawImage(f.at, f.D, f.ay, f.D, f.D, x + 2, y + 3, f.D, f.D);
        if (k === HERO && LOOK === 'A') { const o2 = Math.round(2 + HERO.sc * 1.2); a.drawImage(f.at, f.D, f.ay, f.D, f.D, x + o2, y + o2 + 1, f.D, f.D); }   // the hero stands off the wall: a deeper shadow, further away the bigger it is
      }
      for (const i of order) {
        const k = kit[i], f = frameOf(k), x = Math.round(k.x) - f.R + (k === HERO ? hbx : 0), y = Math.round(k.y) - f.R - (i === hover ? 1 : 0) + (k === HERO ? hby : 0);
        const wobbling = k.toy === 'wobble' && wobAt === i && t - wobT < 2.4, wob = k.toy === 'wobble' ? Math.round(Math.sin(t * (wobbling ? 13 : 2.5)) * (wobbling ? 2 * (1 - (t - wobT) / 2.4) + 0.6 : 0.7)) : 0;
        const sqk = k.sq !== undefined && t - k.sq < 0.2 ? Math.round((1 - (t - k.sq) / 0.2) * k.sqV * 3) : 0;
        const L0 = litOf(k, f, k.x, k.y);
        if (k === HERO && HBACK > 0.1) { a.globalAlpha = 0.9; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) a.drawImage(rimImg(f, -1, HDARK), x + dx, y + dy); a.globalAlpha = 1; }   // over the window: a thick dark outline
        // a knock jolts it a whole pixel along the hit, the water wobbles a pixel side to side: nothing is ever stretched
        const jx = (sqk && !k.sqA ? Math.min(2, sqk) : 0) + wob, jy = sqk && k.sqA ? Math.min(2, sqk) : 0;
        a.drawImage(L0[0], L0[1], L0[2], f.D, f.D, x + jx, y + jy, f.D, f.D);
        if (k === HERO && LOOK === 'B') { a.globalCompositeOperation = 'lighter'; a.globalAlpha = 0.16; a.drawImage(L0[0], L0[1], L0[2], f.D, f.D, x, y, f.D, f.D); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; }   // B: the hero is the brightest thing in the shaft
        // the side facing the window catches its light: its outline turns to light (drawn over the thing, so it shows)
        if (k !== HERO) { const wdx = BS.x - k.x, wdy = BS.y - k.y, wl = Math.hypot(wdx, wdy) || 1, di = ((Math.round(Math.atan2(wdy, wdx) / 6.2832 * 16) % 16) + 16) % 16;
          a.globalAlpha = wl < 30 ? 0.85 : wl < 55 ? 0.6 : 0.4; a.drawImage(rimImg(f, di, RIMK), x + jx, y + jy); a.globalAlpha = 1; }
        if (k.flew && Math.floor(t * 2 + i) % 3 === 0) { a.fillStyle = '#fffbe0'; const sx = Math.round(k.x + f.bx0 + 2), sy = Math.round(k.y + f.by0 + 1); a.fillRect(sx, sy - 1, 1, 3); a.fillRect(sx - 1, sy, 3, 1); }
      }
      // (pass 2) the critters in front of the hero, and the peekers' paws on its top edge
      for (const p of CPOS) if (!p.behind) { critArt(p.fr.sh, p.qx, p.qy, 1); critArt(p.fr.img, p.qx, p.qy, 0); }
      for (const p of CPOS) if (p.behind && p.paws) critArt(p.paws.img, p.qx, p.qy, 0);
      for (const p of drops) { const X = Math.round(p.x), Y = Math.round(p.y), s = p.r > 1 ? 4 : 3; a.fillStyle = '#3a5a9a'; a.fillRect(X - 1, Y, s, s - 2); a.fillRect(X, Y - 1, s - 2, s); a.fillStyle = '#5ab0e8'; a.fillRect(X, Y, s - 2, s - 2); a.fillStyle = '#d8f2ff'; a.fillRect(X, Y, 1, 1); }
      for (const p of puffs) { const k = (t - p.t0) / 0.5; if (k < 0 || k > 1) continue; const r = 3 + k * 16; a.fillStyle = k < 0.5 ? 'rgba(240,248,255,0.8)' : 'rgba(240,248,255,0.4)'; for (let j = 0; j < 12; j++) { const th = j / 12 * 6.283 + k; a.fillRect(Math.round(p.x + Math.cos(th) * r), Math.round(p.y + Math.sin(th) * r), 1, 1); } }
      // the loose tether strap waves in the cabin air, then the near rail across the corner
      if (RAIL) { let px2 = strapX; for (let k = 0; k < 20; k++) { const u = k / 20, want = Math.round(strapX + Math.sin(t * 1.3 + u * 3) * u * 5 + (NRL ? 1 : -1) * u * 4); px2 += Math.sign(want - px2); const y = strapY0 + (NRT ? 1 : -1) * k; a.fillStyle = k % 6 === 5 ? '#ffe39a' : '#9ad0ff'; a.fillRect(px2, y, 1, 1); a.fillStyle = k % 6 === 5 ? '#dca048' : '#5a8ae0'; a.fillRect(px2 + 1, y, 1, 1); } }   // a 2 px strap, each row at most a pixel from the last
      // dust turning in the shaft, each mote on its own slow clock (skip on LEG: faint motes are discarded by Pass 1)
      if (!LEG && MOTES.length) {
        a.globalCompositeOperation = 'lighter';
        for (const m of MOTES) { const al = BS.r * 0.5 + ((m.a + t * m.s) % 1) * bLen * 0.8, pe = (m.p - 0.5) * (r0 + al * bSpread) * 1.6 + Math.sin(t * 0.6 + m.ph) * 2, X = Math.round(BS.x + al * bdx - pe * bdy), Y = Math.round(BS.y + al * bdy + pe * bdx); if (X < 0 || Y < 0 || X >= G || Y >= G || BM[Y * G + X] < 0.25) continue; a.fillStyle = m.col; a.fillRect(X, Y, 1, 1); }
        a.globalCompositeOperation = 'source-over';
      }
      if (RAIL) a.drawImage(nearCv, 0, 0);
      if (BCN) { const on = Math.floor(t * 1.5) % 2, hz2 = BCN.y < 8 || BCN.y > G - 8, w = hz2 ? 8 : 3, h = hz2 ? 3 : 8, bx = Math.round(BCN.x - w / 2), by = Math.round(BCN.y - h / 2); a.fillStyle = '#22242c'; a.fillRect(bx - 1, by - 1, w + 2, h + 2); a.fillStyle = on ? '#ff4a36' : '#b0261e'; a.fillRect(bx, by, w, h); a.fillStyle = on ? '#ffe0d0' : '#e85a48'; a.fillRect(bx + (hz2 ? 2 : 1), by + (hz2 ? 1 : 2), hz2 ? 3 : 1, hz2 ? 1 : 3); }
      else if (light === 'Warning Red' && Math.floor(t * 1.5) % 2) { a.fillStyle = '#ff3a2a'; const bx = SRC ? HG : BS.x, by = SRC ? 3 : BS.y, hz2 = SRC || BS.y < 8 || BS.y > G - 8; a.fillRect(Math.round(bx - (hz2 ? 3 : 1)), Math.round(by - (hz2 ? 1 : 3)), hz2 ? 6 : 2, hz2 ? 2 : 6); }
      // turn the cabin onto the picture (skip copy on LEG unless rotated+motif needs upright draw on outCv!)
      const hasMotif = !HERO.inside && HERO.wait <= 0 && (CPOS.some(p => p.cr.act === 'nap') || !!CUTE.motif);
      const useOutCv = !LEG || (hasMotif && (ROT !== 0 || FLIP));
      if (useOutCv) {
        o.setTransform(1, 0, 0, 1, 0, 0); o.save(); o.translate(HG, HG); o.rotate(ROT * Math.PI / 2); if (FLIP) o.scale(-1, 1); o.drawImage(art, -HG, -HG); o.restore();
      }
      const it = hover >= 0 ? kit[hover] : drag ? drag.k : null;
      const inN = kit.filter(k => k.inside).length;
      const lines = it ? [[micro, it.title, INK[it.ct]], [micro, it.sub || HINT[it.toy] || 'drag it and let go', '#5a6070']] : stowed && t - stowT < 4 ? [[micro, 'Kit stowed! Tap the pouch', '#2e6a2a']] : inN && zipT < 0 && !stowed ? [[micro, inN + ' of ' + kit.length + ' back in the pouch', '#1e2438']] : [];
      for (const l of lines) while (l[0].width(l[1]) > G - 22 && l[1].length > 4) l[1] = l[1].slice(0, -2) + '…';
      // a scrap of grey tape stuck on the wall, written on in marker: at the edge away from the hero's name
      const tapeOn = lines.length ? { top: !TAG.top } : null;
      // (pass 3) the picture's one charm, on about a quarter of prints (a bubble, a tiny star, a pink sparkle or a music note), by the
      // hero and never on a critter or the name; or, when a critter naps, its little zzz instead. Most prints have none
      if (hasMotif) {
        const mc = useOutCv ? o : a;
        const px = (X2, Y2, col) => { if (X2 >= 2 && Y2 >= 2 && X2 < G - 2 && Y2 < G - 2) { mc.fillStyle = col; mc.fillRect(X2, Y2, 1, 1); } };
        const pat = (rows, X2, Y2, cols) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') px(X2 + i, Y2 + j, cols[r[i]]); });
        const ZZ = ['XXXX', '..X.', '.X..', 'XXXX'], NOTE = ['..X..', '..XX.', '..X.X', '..X..', 'XXX..', 'XXX..'], BUB = ['.XXX.', 'XW..X', 'X...X', 'X...X', '.XXX.'];
        const motif = (kind, X2, Y2) => { const tt = t + BLK0;
          if (kind === 'sparkle') { const ph2 = Math.floor(tt * 2.5) % 6; if (ph2 > 2) return; const r = ph2 === 1 ? 2 : 1; mc.fillStyle = '#ffa8d4'; mc.fillRect(X2 - r, Y2, r * 2 + 1, 1); mc.fillRect(X2, Y2 - r, 1, r * 2 + 1); px(X2, Y2, '#fff0f8'); }   // pink, never the white-gold twinkle a flown thing wears
          else if (kind === 'bubble') pat(BUB, X2 - 2, Y2 - 2 - Math.floor(tt * 1.2) % 4, { X: '#8ccaf4', W: '#ffffff' });
          else if (kind === 'star') pat(STAR5, X2 - 2, Y2 - 2, { X: Math.floor(tt * 2) % 3 ? '#ffcf48' : '#ffe48a' });
          else if (kind === 'note') pat(NOTE, X2 - 2 + (Math.floor(tt / 0.6) % 2), Y2 - 3, { X: '#9478e8' });
          else if (kind === 'zzz') { const zy = Math.floor(tt * 1.2) % 4; pat(ZZ, X2 - 2, Y2 - zy, { X: '#8a78d8' }); }
        };
        const nap = CPOS.find(p => p.cr.act === 'nap');
        if (nap) motif('zzz', nap.qx + nap.cr.box.x1 + 2, nap.qy + nap.cr.box.y0 + 2);
        else if (CUTE.motif) {
          const fh = frameOf(HERO), hb3 = rectMap({ x: Math.round(HERO.x) + hbx + fh.bx0, y: Math.round(HERO.y) + hby + fh.by0, w: fh.bx1 - fh.bx0, h: fh.by1 - fh.by0 }, toScr);
          const taken = CPOS.map(p => p.cr.r).concat([{ x: TAG.x - 3, y: TAG.y - 3, w: TAG.w + 6, h: 15 }]);
          const spots = [[hb3.x + hb3.w + 3, hb3.y + 2], [hb3.x - 4, hb3.y + hb3.h - 6], [hb3.x - 4, hb3.y + 4], [hb3.x + hb3.w + 3, hb3.y + hb3.h - 8], [hb3.x + hb3.w * 0.5, hb3.y - 5]];
          for (const [sx, sy] of spots) { const X2 = Math.round(sx), Y2 = Math.round(sy), bx = { x: X2 - 4, y: Y2 - 5, w: 9, h: 10 }; if (bx.x < 3 || bx.y < 3 || bx.x + bx.w > G - 3 || bx.y + bx.h > G - 3 || taken.some(r => ovl(bx, r) > 0)) continue; motif(CUTE.motif, X2, Y2); break; }
        }
      }
      if (LEG) LEG.render(t, order, hbx, hby, useOutCv);
      patches(order, tapeOn);
      if (lines.length) {
        const h = lines.length * 7 + 3, y0 = TAG.top ? UY - 4 - h : 5, tw = Math.min(G - 10, Math.max(...lines.map(l => l[0].width(l[1]))) + 10), tx = Math.round(G / 2 - tw / 2);
        card(tx, y0, tw, h, PLQ_USE[0]);
        lines.forEach((l, j) => { o.fillStyle = j ? (LEG ? LEG.plq[4] : '#6a5a8c') : PLQ_USE[2]; l[0].draw(o, l[1], G / 2, y0 + 7 + j * 7, { align: 'center' }); });
      }
      if (DBG && DBG.cb) { const hp = toScr(HERO.x, HERO.y), f = frameOf(HERO); DBG.cb({ x: hp[0], y: hp[1], R: f.R, HX, HY, sc: HERO.sc, shot: SHOT }); }
      c.ctx.imageSmoothingEnabled = false;
      const kf = Math.max(1, Math.floor(S / G)), d = kf * G, o0 = Math.floor((S - d) / 2);
      if (o0 > 0) { c.ctx.fillStyle = LEG ? LEG.padCol : '#0c0e14'; c.ctx.fillRect(0, 0, S, S); }
      c.ctx.drawImage(outCv, o0, o0, d, d);
    }
    draw(0);
    const toArt = (x, y) => { const kf = Math.max(1, Math.floor(S / G)), d = kf * G, o1 = Math.floor((S - d) / 2); return toScn((x * S - o1) / d * G, (y * S - o1) / d * G); };   // the picture's point, in the cabin's turned coordinates
    const thingAt = (x, y) => { let best = -1; kit.forEach((k, i) => { if (k.inside || k.wait > 0) return; const f = frameOf(k); for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { if (k.tuck != null && y + oy >= pouchY + 13) continue; const gx = Math.floor(x + ox - k.x + f.R), gy = Math.floor(y + oy - k.y + f.R); if (gx >= 0 && gy >= 0 && gx < f.D && gy < f.D && f.mask[gy * f.D + gx]) { best = i; return; } } }); return best; };
    const TUNE = [67, 71, 74, 76, 74, 71, 72, 67];
    let trail = [], lastBonk = 0;
    return (t, dt) => {
      dt = Math.min(dt || 1 / 30, 0.05); now = t;
      const inp = c.input;
      let px = null, py = null;
      if (inp.inside) [px, py] = toArt(inp.x, inp.y);
      hover = px !== null && !drag ? thingAt(px, py) : -1;
      const taps = inp.taps();
      if (inp.down && !lastDown && px !== null) { // grab what was under the finger when it came down (a quick flick has already moved on by this frame)
        let i = -1, gx = px, gy = py; for (const tp of taps) { const [qx, qy] = toArt(tp.x, tp.y); i = thingAt(qx, qy); if (i >= 0) { gx = qx; gy = qy; break; } } if (i < 0) i = thingAt(px, py); if (i >= 0) { const k = kit[i]; drag = { k, ox: gx - k.x, oy: gy - k.y }; k.held = true; k.tuck = null; k.loud = t; k.sq = t; k.sqA = 0; k.sqV = 0.5; c.sound.hit('click', 0.08); trail = []; } }
      if (drag && inp.down && px !== null) { const k = drag.k; k.x = Math.max(box.x, Math.min(box.X, px - drag.ox)); k.y = Math.max(box.y, Math.min(box.Y, py - drag.oy)); k.vx = 0; k.vy = 0; trail.push([t, k.x, k.y]); while (trail.length > 6) trail.shift(); }
      if (drag && (!inp.down || px === null)) {
        const k = drag.k; k.held = false; k.loud = t; k.flung = t; if (k === HERO) happyT = t;
        if (trail.length > 1) { const [t0, x0, y0] = trail[0], [t1, x1, y1] = trail[trail.length - 1], sp = Math.max(0.03, t1 - t0); k.vx = Math.max(-110, Math.min(110, (x1 - x0) / sp)); k.vy = Math.max(-110, Math.min(110, (y1 - y0) / sp)); k.spin = Math.max(-1.6, Math.min(1.6, (k.vx - k.vy) * 0.02)); }
        drag = null;
      }
      for (const tp of taps) {
        const [x, y] = toArt(tp.x, tp.y);
        if (LEG) { const ps = toScr(x, y); LEG.pings.push({ x: Math.round(ps[0]), y: Math.round(ps[1]), t0: t }); while (LEG.pings.length > 6) LEG.pings.shift(); }
        if (x > pouchX - 3 && x < pouchX + 33 && y > pouchY - 3 && y < pouchY + 37 && thingAt(x, y) < 0) { if (stowed) { stowed = false; zipT = t - 0.3; bursts++; continue; } if (zipT < 0 && !drag) { zipT = t; bursts++; stowed = false; kit.forEach(k => { k.inside = true; }); for (let j = 0; j < 8; j++) c.sound.hit('click', 0.06, { at: j * 0.03 }); } continue; }
        const i = thingAt(x, y);
        { const kf = Math.max(1, Math.floor(S / G)), d = kf * G, o1 = Math.floor((S - d) / 2), px2 = (tp.x * S - o1) / d * G, py2 = (tp.y * S - o1) / d * G, cr = CRIT.find(q2 => q2.r && px2 >= q2.r.x && px2 < q2.r.x + q2.r.w && py2 >= q2.r.y && py2 < q2.r.y + q2.r.h);
          if (cr && !HERO.inside) { cr.hop = t; cr.roll = cr.flt ? t : -9; c.sound.note(86, { dur: 0.1, vel: 0.1, wave: 'square', cutoff: 2600 }); c.sound.note(91, { dur: 0.14, vel: 0.08, wave: 'square', cutoff: 2600, at: 0.1 }); continue; } }
        if (i < 0) {
          if (visitor && Math.hypot(x - visXY[0] - 1, y - visXY[1] - 3) < 9) { waveT = t; c.sound.note(79, { dur: 0.12, vel: 0.06, wave: 'triangle' }); c.sound.note(84, { dur: 0.18, vel: 0.06, wave: 'triangle', at: 0.12 }); continue; }
          if (wdAt(x, y) < 3 && t - starT > 1.4) { starT = t; c.sound.note(96, { dur: 0.6, vel: 0.06, wave: 'sine' }); c.sound.note(103, { dur: 0.8, vel: 0.04, wave: 'sine', at: 0.15 }); continue; }
          // a puff of air from the nearest vent: everything close by is pushed away
          if (y < UY) { puffs.push({ x, y, t0: t }); for (const k of kit) { if (k.inside || k.held || k.wait > 0) continue; const dx = k.x - x, dy = k.y - y, d = Math.hypot(dx, dy) || 1; if (d < 44) { const f = (1 - d / 44) * 46; k.vx += dx / d * f; k.vy += dy / d * f; k.spin += (dx > 0 ? 0.3 : -0.3); k.loud = t; k.flung = t; } } c.sound.hit('noise', 0.08, { cutoff: 3000, dur: 0.25 }); }
          continue;
        }
        const k = kit[i];
        if (k === HERO) happyT = t;
        // every tap squashes what it hits, at once
        k.sq = t; k.sqA = Math.abs(k.x - x) > Math.abs(k.y - y) ? 0 : 1; k.sqV = 0.8;
        if (k.toy === 'tune') TUNE.forEach((m, j) => { c.sound.note(m, { dur: 0.24, vel: 0.1, wave: 'square', cutoff: 1600, at: j * 0.2 }); c.sound.note(m - 12, { dur: 0.24, vel: 0.05, wave: 'square', cutoff: 1200, at: j * 0.2 }); });
        else if (k.toy === 'squeak') { c.sound.note(88, { dur: 0.12, vel: 0.15, wave: 'square', cutoff: 3000 }); c.sound.note(84, { dur: 0.16, vel: 0.12, wave: 'square', cutoff: 3000, at: 0.12 }); }
        else if (k.toy === 'wobble') { wobT = t; wobAt = i; c.sound.note(60, { dur: 0.5, vel: 0.08, wave: 'sine' }); c.sound.note(64, { dur: 0.5, vel: 0.06, wave: 'sine', at: 0.08 }); }
        else if (k.toy === 'tick') for (let j = 0; j < 6; j++) c.sound.hit('click', 0.16, { at: j * 0.5 });
        else if (k.toy === 'clink') c.sound.note(91, { dur: 0.3, vel: 0.1, wave: 'triangle' });
        else if (k.toy === 'click') { c.sound.hit('click', 0.2); c.sound.hit('click', 0.14, { at: 0.12 }); }
        else { k.vx += (k.x - x) * 2.5 + (k.q[0] - 0.5) * 6; k.vy += (k.y - y) * 2.5 - 4; k.spin += 0.4; k.loud = t; k.flung = t; c.sound.hit('click', 0.1); c.sound.note(72 + (i % 5) * 2, { dur: 0.08, vel: 0.06, wave: 'triangle' }); }
      }
      if (zipT >= 0 && t - zipT > 0.5) { kit.forEach((k, i) => release(k, i, i * 0.2)); kit.forEach(k => { k.loud = t; }); zipT = -9; c.sound.hit('noise', 0.08, { cutoff: 5000, dur: 0.2 }); }
      physics(dt);
      if (stowSnd) { stowSnd = 0; c.sound.hit('click', 0.12); c.sound.note(76 + kit.filter(k => k.inside).length * 2, { dur: 0.12, vel: 0.1, wave: 'triangle' }); }
      if (!stowed && zipT < 0 && kit.every(k => k.inside)) { stowed = true; stowT = t; stowN++; for (let j = 0; j < 8; j++) c.sound.hit('click', 0.05, { at: j * 0.03 }); [0, 4, 7, 12].forEach((m, j) => c.sound.note(72 + m, { dur: 0.3, vel: 0.1, wave: 'triangle', at: 0.25 + j * 0.08 })); if (stowN % 3 === 0) starT = t + 0.6; }
      while (puffs.length > 8) puffs.shift();
      if (bonk > 8 && t - lastBonk > 0.12) { lastBonk = t; c.sound.note(52 + Math.min(14, bonk / 6) | 0, { dur: 0.18, vel: Math.min(0.12, bonk / 400), wave: 'triangle' }); } bonk = 0;
      lastDown = inp.down;
      draw(t);
    };
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));

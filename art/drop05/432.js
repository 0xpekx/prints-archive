// Lazy Susan: from collections-replacements/lab/loot2/pieces/432.js (import-daily-issue.mjs), wrapped to get the runtime as Proto
;(function (Proto) {
if (!Proto) return;
// Lazy Susan: the turning centre of a round banquet table, a ring of glazed plates round a
// centrepiece, each plate one dish, steaming. Two stagings: straight down from above, close; or
// from your seat, low across the table, the turntable in perspective with the far side of the
// room behind it. Five to seven plates, most of them full, a few scraped clean; a full table is
// rare. Spin it: it has weight, coasts and slows. Whatever stops in front of your bowl, your
// chopsticks take; whatever stops in front of the others' places, theirs take. Spin it too hard
// and the soup slops over. Eat what is in your bowl; try everything for a toast. When the plates
// are bare the next course comes. Sound only from the player.
// ==== roll (pure: tables and roll; tools/build-rolls.cjs copies this block into rolls.js) ====
ProtoRolls.add(432, (() => {
  // what decides the traits: the staging (and the wall behind, seen from your seat), the lamp or the lanterns only, the cloth,
  // the turntable, the glaze, the centrepiece and the red envelope, the occasion, the plates and the dishes on them; the
  // palettes, the light, the other places at the table and everything drawn stay with the art
  const TIERS = ['Common', 'Core', 'Chase', 'Legend'];
  const STAGES = [['From Above', 2], ['From Your Seat', 7]];
  // the variety pass: eight cloths, eight turntable materials in five shapes, eight glazes, 37 centrepieces (20 kinds) drawn big as the hero,
  // 40 occasions (each with its own decor on the wall), six walls; the centrepiece and the turntable's shape, and the occasion, are
  // dealt without repeats when the site deals (deal.card), else rolled; the new draws come after the dishes', so the Grade is untouched
  const CLOTHS = [['Red Silk', 5], ['White Damask', 3], ['Gold Brocade', 2], ['Jade Linen', 2], ['Peach Satin', 2], ['Midnight Blue Damask', 2], ['Imperial Yellow Brocade', 2], ['Plum Velvet', 2]];
  const TURNS = [['Clear Glass', 3], ['Smoked Glass', 2], ['Lacquered Wood', 3], ['Black Lacquer', 2], ['Rosewood', 2], ['Grey Marble', 2], ['White Marble', 2], ['Green Jade', 2]];
  const TURNWORD = { 'Clear Glass': 'Glass', 'Smoked Glass': 'Smoked Glass', 'Lacquered Wood': 'Lacquered', 'Black Lacquer': 'Black Lacquer', 'Rosewood': 'Rosewood', 'Grey Marble': 'Marble', 'White Marble': 'White Marble', 'Green Jade': 'Jade' };
  const SHAPES = ['Round', 'Lotus', 'Octagon', 'Two-Tier', 'Carved'], SHAPEWORD = { Round: '', Lotus: 'Lotus-Edged ', Octagon: 'Eight-Sided ', 'Two-Tier': 'Two-Tier ', Carved: 'Carved ' };
  const GLAZES = [['Blue Rim', 3], ['Gold Rim', 3], ['Celadon', 2], ['Red Lacquer Rim', 2], ['Blue and White', 2], ['Famille Rose', 2], ['Imperial Yellow', 2], ['Jade Green Rim', 2]];
  const CENTRES = [
    ['Steamed Whole Grouper', 'fish', 0], ['Sweet and Sour Squirrel Fish', 'fish', 2], ['Whole Roast Duck', 'bird', 0], ['Golden Soy Chicken', 'bird', 2],
    ['Longevity Peach Bun Tower', 'buns', 0], ['Tower of Steamed Buns', 'buns', 1], ['Pyramid of Mandarins', 'fruit', 0], ['Pyramid of Red Apples', 'fruit', 1],
    ['Three-Tier Birthday Cake', 'cake', 0], ['Red and Gold Longevity Cake', 'cake', 1], ['Mango Sponge Tower', 'cake', 2],
    ['Copper Chimney Hotpot', 'hotpot', 0], ['Yin-Yang Mala Hotpot', 'hotpot', 1], ['Carved Watermelon', 'melon', 0], ['Winter Melon Soup in the Melon', 'melon', 1],
    ['Pink Peonies in a Blue Vase', 'vase', 0], ['Red Peonies in a White Vase', 'vase', 1], ['White Peonies in a Celadon Vase', 'vase', 2],
    ['Red Silk Lantern', 'lantern', 0], ['Gold Palace Lantern', 'lantern', 1], ['Rabbit Lantern', 'lantern', 2],
    ['Tower of Mooncakes', 'moon', 0], ['Snowskin Mooncakes', 'moon', 1], ['Tower of Bamboo Steamers', 'steamers', 0],
    ['Bonsai Pine', 'bonsai', 0], ['Plum Blossom Bonsai', 'bonsai', 1], ['Dragon and Phoenix Candles', 'candles', 0],
    ['Clay Teapot and Cups', 'tea', 0], ['Blue-and-White Tea Set', 'tea', 1], ['Golden Pineapple', 'pineapple', 0], ['Ice Swan', 'swan', 0],
    ['Bowl of Floating Lotus', 'lotus', 0], ['Bowl of Floating Candles', 'lotus', 1], ['Goldfish Bowl', 'lotus', 2],
    ['Lucky Bamboo in a Pot', 'bamboo', 0], ['Gold Ingot Tower', 'ingots', 0], ['Longevity Noodle Mountain', 'noodles', 0],
  ];
  // each occasion and its decor on the wall: long(evity), wed(ding), fu (New Year), moon, luck (gold on red), scroll (ink on paper)
  const OCCD = [
    ['Gran’s 90th', 'long'], ['Grandpa’s 80th', 'long'], ['Great-Gran’s 100th', 'long'], ['Auntie Mei’s 60th', 'long'], ['Uncle Bo’s 70th', 'long'], ['Mum’s 50th', 'long'], ['Dad’s 60th', 'long'], ['a First Birthday', 'luck'],
    ['a Wedding Supper', 'wed'], ['an Engagement Feast', 'wed'], ['a Golden Wedding', 'wed'], ['a Ruby Wedding', 'wed'], ['the Tea Ceremony', 'wed'], ['a Double Wedding', 'wed'],
    ['a Full Moon Feast', 'luck'], ['a Hundred Days Feast', 'luck'],
    ['New Year’s Eve', 'fu'], ['Lunar New Year', 'fu'], ['Everybody’s Birthday', 'fu'], ['the Year of the Dragon', 'fu'], ['the Year of the Rabbit', 'fu'],
    ['the Moon Festival', 'moon'], ['the Lantern Festival', 'moon'], ['Qixi Night', 'moon'], ['Dragon Boat Day', 'scroll'], ['the Winter Solstice', 'scroll'], ['Double Ninth', 'scroll'],
    ['a Reunion', 'scroll'], ['a Promotion', 'luck'], ['a Graduation', 'scroll'], ['a Retirement', 'long'], ['a Housewarming', 'luck'], ['a Shop Opening', 'luck'], ['a Homecoming', 'scroll'],
    ['a Farewell Dinner', 'scroll'], ['the Year-End Banquet', 'luck'], ['the Team Dinner', 'scroll'], ['a Mahjong Win', 'luck'], ['Passing the Exams', 'scroll'], ['a Lottery Win', 'luck'],
  ];
  const OCCS = OCCD.map(e => e[0]);
  const WALLS = [['Lattice Screens', 1], ['Red Lacquer Wall', 1], ['Pale Plaster', 1], ['Jade Silk Wall', 1], ['Gold Leaf Wall', 1], ['Rosewood Panels', 1]];
  const WALLWORD = { 'Lattice Screens': 'the Lattice Screens', 'Red Lacquer Wall': 'the Red Lacquer Wall', 'Pale Plaster': 'a Pale Plaster Wall', 'Jade Silk Wall': 'the Jade Silk Wall', 'Gold Leaf Wall': 'the Gold Leaf Wall', 'Rosewood Panels': 'the Rosewood Panels' };
  // every dish is its own drawing; most come several ways, and the way shows (chilli flakes, slivers of ginger,
  // rings of spring onion, a glaze that shines, the filling of a bun); t is its tier
  const DISHES = [
    { n: 'Whole Steamed Fish', mn: 'Steamed Fish', k: 'fish', w: 4, m: 'with' }, { n: 'Roast Duck', k: 'bird', w: 4, m: 'glaze' }, { n: 'Bok Choy', k: 'greens', w: 4, m: 'with' },
    { n: 'Red Crab', mn: 'Crab', k: 'crab', w: 3.5, m: 'with' }, { k: 'buns', w: 4, m: 'bun', tm: 'Basket of % Buns', ts: '% Buns' }, { k: 'soup', w: 3, m: 'soup', tm: 'Tureen of % Soup' },
    { n: 'Long-Life Noodles', k: 'noodles', w: 4, m: 'with' }, { n: 'Spare Ribs', k: 'ribs', w: 4, m: 'glaze' }, { n: 'Lotus-Root Slices', mn: 'Lotus Root', k: 'lotus', w: 2.5, m: 'with' },
    { n: 'Curled Prawns', mn: 'Prawns', k: 'prawns', w: 3.5, m: 'with' }, { n: 'Steamer of Har Gow', mn: 'Har Gow', k: 'hargow', w: 3, m: 'with' }, { n: 'Siu Mai', k: 'siumai', w: 3, m: 'siu', tm: '% Siu Mai' },
    { n: 'Spring Rolls', k: 'springrolls', w: 3, m: 'gc' }, { n: 'Char Siu Pork', k: 'charsiu', w: 2.5, m: 'siu2', tm: '% Char Siu' }, { n: 'Mapo Tofu', k: 'mapo', w: 1.8, m: 'mapo', tm: 'Mapo Tofu with %' },
    { n: 'Egg Tarts', k: 'eggtarts', w: 3, m: 'tart' }, { k: 'sesame', w: 2.5, m: 'seed', tm: '% Balls' }, { n: 'Egg Fried Rice', k: 'friedrice', w: 3, m: 'rice', tm: '% Fried Rice' },
    { n: 'Steamed Clams', mn: 'Clams', k: 'clams', w: 3, m: 'with' }, { k: 'sweetsour', w: 2.5, m: 'sour', tm: 'Sweet and Sour %' }, { k: 'kungpao', w: 2.5, m: 'kung', tm: 'Kung Pao %' },
    { k: 'beefbroc', w: 2.5, m: 'broc', tm: '% and Broccoli' }, { n: 'Fish-Fragrant Aubergine', mn: 'Aubergine', k: 'aubergine', w: 2, m: 'gc' }, { k: 'teaeggs', w: 2, m: 'egg', tm: '% Eggs' },
    { n: 'Smacked Cucumber', k: 'cucumber', w: 2.5, m: 'gc' }, { n: 'Braised Mushrooms', k: 'mushrooms', w: 2.5, m: 'with' }, { k: 'mooncakes', w: 2.5, m: 'moon', tm: '% Mooncakes' },
    { n: 'Lychees', k: 'lychees', w: 2.5, m: 'chill' }, { k: 'mango', w: 2, m: 'pud', tm: '% Pudding' }, { n: 'Watermelon', k: 'melon', w: 2.5, m: 'chill' },
    { n: 'Orange Wedges', k: 'oranges', w: 2, m: 'chill' }, { n: 'Gai Lan in Oyster Sauce', mn: 'Gai Lan', k: 'gailan', w: 3, m: 'with' }, { k: 'squid', w: 2.5, m: 'salt', tm: 'Salt and Pepper %' },
    { k: 'whitecut', w: 2.5, m: 'chick', tm: '% Chicken' }, { n: 'Dry-Fried Green Beans', mn: 'Green Beans', k: 'greenbeans', w: 2.5, m: 'with' }, { n: 'Pork Belly', k: 'porkbelly', w: 3, m: 'belly' },
    { n: 'Sticky Rice in Lotus Leaf', k: 'parcel', w: 1.6, m: 'parcel', tm: 'Sticky Rice with %' }, { k: 'turnipcake', w: 2, m: 'cake', tm: '% Cake' },
    { n: 'Whole Lobster', mn: 'Lobster', k: 'lobster', w: 1.4, m: 'with', t: 1 }, { n: 'Scallops in the Shell', mn: 'Scallops', k: 'scallops', w: 1.4, m: 'with', t: 1 },
    { n: 'Braised Abalone', k: 'abalone', w: 1.4, t: 1 }, { n: 'Duck Pancakes', k: 'duck', w: 1.4, t: 1 },
    { n: 'Golden Coin Pastries', k: 'coins', w: 0.35, t: 2 }, { n: "Bird's Nest Soup", k: 'birdnest', w: 0.35, t: 2 }, { n: 'Longevity Peach Buns', k: 'peaches', w: 0.35, t: 2 },
    { n: 'Dragon-Scale Fish', k: 'dragon', w: 0.08, t: 3 }, { n: 'Roast Suckling Pig', k: 'pig', w: 0.08, t: 3 },
  ];
  const MODS = {
    with: [['Ginger', 3, '#f8e8a0'], ['Chilli', 3, '#e02a1a'], ['Garlic', 2, '#fffaf0'], ['Spring Onion', 3, '#5ac83a'], ['Black Bean', 2, '#1a1410'], [null, 5]],
    glaze: [['Honey-Glazed', 3, 'gloss'], ['Five-Spice', 3, 'dark'], ['Sticky', 2, 'gloss'], ['Sesame', 2, '#fff6e0'], ['Crispy', 2, '#f8d890'], [null, 3]],
    belly: [['Red-Braised', 3, 'dark'], ['Crispy', 3, '#f8d890'], ['Five-Spice', 2, 'dark'], ['Honey-Glazed', 2, 'gloss']],
    bun: [['Char Siu', 3, { f: '#c8301e' }], ['Custard', 3, { f: '#f8c840' }], ['Lotus Paste', 3, { f: '#c8a060' }], ['Red Bean', 3, { f: '#6a1e1e' }]],
    moon: [['Lotus Paste', 3, { f: '#c8a060' }], ['Red Bean', 3, { f: '#6a1e1e' }], ['Salted-Yolk', 2, { f: '#c8a060' }], ['Five-Nut', 2, { f: '#b88a5a' }], ['Green Tea', 1, { f: '#7ab05a' }]],
    siu: [['Pork', 3, { f: '#e8a088' }], ['Prawn', 3, { f: '#f8c8b8' }], ['Mushroom', 2, { f: '#8a6a4a' }], [null, 2]],
    seed: [['White Sesame', 3, { f: '#fff8e0' }], ['Black Sesame', 3, { f: '#1a1410' }]],
    soup: [['Hot and Sour', 3, '#6a3a1a'], ['Sweetcorn', 3, '#f8d840'], ['Wonton', 3, '#f4ece0'], ['Winter Melon', 2, '#a8d890'], ['Crab and Sweetcorn', 2, '#f08a50']],
    tart: [['Portuguese', 3, '#5a2a08'], ['Flaky', 3, '#fff0b0'], [null, 3]],
    chill: [['Chilled', 3, '#eaf6ff'], [null, 3]],
    parcel: [['Chicken', 2, { f: '#e8c8a0' }], ['Chinese Sausage', 2, { f: '#a8282a' }], ['Mushroom', 2, { f: '#6e4420' }], [null, 2]],
    mapo: [['Minced Pork', 2, '#7a4024'], ['Spring Onion', 2, '#5ac83a'], [null, 2]],
    gc: [['Garlic', 3, '#fffaf0'], ['Chilli', 3, '#e02a1a'], [null, 4]],
    rice: [['Egg', 3, '#ffd84a'], ['Yangzhou', 3, '#e86a50'], ['Salted Fish', 1, '#c8b890'], ['Pineapple', 1, '#ffe060']],
    siu2: [['Honey-Glazed', 3, 'gloss'], ['Burnt-End', 2, 'dark'], [null, 3]],
    sour: [['Pork', 3, { f: '#f8822a' }], ['Chicken', 3, { f: '#f8b060' }], ['Prawns', 2, { f: '#ff8a7a' }], ['Fish', 2, { f: '#f8d0a0' }]],
    kung: [['Chicken', 3, { f: '#d8945a' }], ['Prawns', 2, { f: '#f89a7a' }], ['Tofu', 2, { f: '#f0d8a0' }]],
    broc: [['Beef', 3, { f: '#7a4024' }], ['Chicken', 2, { f: '#e8c8a0' }], ['Prawns', 2, { f: '#f09a80' }]],
    egg: [['Tea', 3, { f: '#d8b088' }], ['Century', 2, { f: '#3a2a14' }], ['Salted Duck', 1, { f: '#f4f0e8' }]],
    pud: [['Mango', 3, { f: '#f8b840' }], ['Coconut', 2, { f: '#fffaf0' }], ['Red Bean', 1, { f: '#a8484a' }]],
    salt: [['Squid', 3, { f: '#f4d8a0' }], ['Prawns', 2, { f: '#ffb090' }], ['Tofu', 2, { f: '#fff0c8' }]],
    chick: [['White-Cut', 3, { f: '#fff8e8' }], ['Soy Sauce', 3, { f: '#a8642a' }], ['Drunken', 1, { f: '#f8f0c8' }]],
    cake: [['Turnip', 3, { f: '#f4e2b0' }], ['Taro', 2, { f: '#b8a0b8' }], ['Water Chestnut', 1, { f: '#f8f0d0' }]],
  };
  const NO_SERVE = ['soup', 'birdnest', 'parcel', 'dragon', 'pig', 'coins'], SWEET = ['lychees', 'melon', 'oranges', 'mango', 'eggtarts', 'sesame', 'mooncakes', 'peaches'], STEAMED = ['hargow', 'siumai', 'buns', 'fish', 'scallops', 'clams'];
  const pick = (rng, l, wf) => { let s = 0; for (const e of l) s += wf(e); let r = rng() * s; for (const e of l) { r -= wf(e); if (r < 0) return e; } return l[0]; };
  // the colour tier (docs/RETIER-07.md): a dish's tier still makes the Grade and the order On the Table; its colour ct (and its sparkle) follows
  // how rare the dish is, from the piece's own odds (ln of each choice's odds next to the likeliest): the dish, the way it comes, how it is served,
  // and the tier it was written with
  const lnO = Math.log, wTop = l => Math.max(...l.map(e => e[1]));
  const ctScore = (k, mod, sv) => {
    let s = lnO(4 / k.w) + 0.6 * (k.t || 0);
    if (k.m && (!sv || k.tm)) s += 0.5 * lnO(wTop(MODS[k.m]) / MODS[k.m].find(e => e[0] === mod)[1]);
    if (sv) s += 0.25 * lnO(0.58 / (0.42 / (SWEET.includes(k.k) ? 3 : 4)));
    return s;
  };
  const CT1 = 0.73, CT2 = 1.06, CT3 = 2.0;   // colour-tier cut-offs on ctScore (about 67% / 20% / 10% / 3% of the things shown)
  const ctOf = (k, mod, sv) => (k.t || 0) === 3 ? 3 : (s => s >= CT3 ? 3 : s >= CT2 ? 2 : s >= CT1 ? 1 : 0)(ctScore(k, mod, sv));
  function newDish(rng, avoid) {
    let k; let tries = 0; do { k = pick(rng, DISHES, e => e.w); tries++; } while (tries < 30 && avoid.some(q => q && q.kind === k.k));
    const sv = NO_SERVE.includes(k.k) ? null : rng() < 0.42 ? (SWEET.includes(k.k) ? ['on a Lotus Leaf', 'on a Banana Leaf', 'on Crushed Ice'] : STEAMED.includes(k.k) ? ['on a Lotus Leaf', 'on a Banana Leaf', 'in a Bamboo Steamer', 'on a Bed of Lettuce'] : ['on a Lotus Leaf', 'on a Banana Leaf', 'in a Clay Pot', 'on a Bed of Lettuce'])[Math.floor(rng() * 4) % (SWEET.includes(k.k) ? 3 : 4)] : null;
    const md = k.m && (!sv || k.tm) ? pick(rng, MODS[k.m], e => e[1]) : [null, 0, null], mod = md[0], gar = md[2];
    let name = k.tm ? (mod ? (sv && k.ts ? k.ts : k.tm).replace('%', mod) : k.n) : !mod ? k.n : k.m === 'with' ? (k.mn || k.n) + ' with ' + mod : mod + ' ' + (k.mn || k.n);
    // the leaf or lettuce under a dish is drawn on every plate, but only said where a waiter would say it: not under fruit or puddings, not a lotus leaf under lotus root, not on an already long name
    const svBase = k.tm ? name : (k.mn || k.n);
    if (sv && (/^in a |Crushed/.test(sv) || (!SWEET.includes(k.k) && !/Lotus/.test(svBase) && svBase.length <= 18))) name = svBase + ' ' + sv;
    const tier = k.t || 0;
    const ct = ctOf(k, mod, sv);
    return { kind: k.k, name, mod, sv, tier, ct, gc: typeof gar === 'string' ? gar : null, fillC: gar && gar.f ? gar.f : null, rare: ct >= 2, left: 3 + Math.floor(rng() * 3), spin: rng() * 6.283, seed: Math.floor(rng() * 1000), slop: 0 };
  }
  // natural(r, fix): how the table is laid, as it always was, on the roll's stream r (fix carries the deal, kept in __pick)
  function natural(r, fix) {
    fix = fix || {};
    const ri = n => Math.floor(r() * n);
    const W = l => { let s = 0; for (const e of l) s += e[1]; let x = r() * s; for (const e of l) { x -= e[1]; if (x < 0) return e; } return l[0]; };
    const stage = W(STAGES)[0], top = stage === 'From Above';
    const lanterns = r() < 0.024, envelope = r() < 0.12;
    const cloth = W(CLOTHS)[0];
    const turn = r() < 0.012 ? 'Lucky Spin' : W(TURNS)[0];
    const dc = fix.deal && fix.deal.card != null ? fix.deal.card : null;
    const glaze = W(GLAZES)[0], ci = ri(CENTRES.length), oi = ri(OCCS.length), nPlates = 5 + ri(3);
    const cen = CENTRES[dc != null ? dc % CENTRES.length : ci], centre = cen[0], occ = OCCS[dc != null ? (dc * 7 + 3) % OCCS.length : oi];
    const full = r() < 0.05;
    const nD = full ? nPlates : Math.max(2, Math.min(nPlates - 1, Math.round(nPlates * (0.5 + 0.4 * (r() + r()) / 2))));
    const pos = [...Array(nPlates).keys()]; for (let i = pos.length - 1; i > 0; i--) { const j = ri(i + 1); const t = pos[i]; pos[i] = pos[j]; pos[j] = t; }
    const plates = [];
    for (let p = 0; p < nPlates; p++) plates.push({ p, dish: null });
    for (let i = 0; i < nD; i++) plates[pos[i]].dish = newDish(r, plates.map(q => q.dish));
    const wall = top ? null : W(WALLS)[0];
    // drawn after everything that makes the Grade: the turntable's shape, dealt with its own stride
    const si = ri(SHAPES.length), shape = turn === 'Lucky Spin' ? 'Round' : SHAPES[dc != null ? (dc * 3 + 1) % SHAPES.length : si];
    const onTable = plates.filter(q => q.dish).map(q => q.dish).sort((a, b) => b.tier - a.tier);
    const bestCt = Math.max(turn === 'Lucky Spin' ? 2 : 0, ...onTable.map(q => q.ct));
    const worth = onTable.reduce((s, q) => s + [1, 3, 7, 14][q.tier], 0) + (full ? 3 : 0) + (turn === 'Lucky Spin' ? 6 : 0);
    const grade = worth >= 12 ? 'Ten-Course Splendour' : worth >= 6 ? 'A Generous Table' : worth >= 4 ? 'Plenty to Go Round' : 'Down to the Last Plates';
    const lamp = lanterns ? ', Lanterns Only' : ', Under the Lamp';
    const rows = [
      ['Grade', grade],
      ['On the Table', onTable.map(q => q.name).join(', ')],
      ['Occasion', occ],
      ['Table', (turn === 'Lucky Spin' ? 'Guest: the Wheel from Lucky Spin' : SHAPEWORD[shape] + TURNWORD[turn] + ' Turntable') + ' on ' + cloth + ', ' + glaze + ' Plates'],
      ['Centrepiece', centre + (envelope ? ' (and a Red Envelope Under a Plate)' : '')],
      ['Seen', top ? 'From Above' + lamp : 'From Your Seat by ' + WALLWORD[wall] + lamp],
    ];
    // each dish's colour tier (a name met twice keeps its first place and its last tier, as c.trait did)
    const tg = new Map(); for (const q of onTable) tg.set(q.name, TIERS[q.ct]);
    for (const [n, t] of tg) rows.push(['__tier|On the Table|' + n, t]);
    return { rows, stage, top, lanterns, envelope, cloth, turn, shape, glaze, centre, ck: cen[1], cv: cen[2], occ, decor: OCCD[OCCS.indexOf(occ)][1], nPlates, full, plates, wall, bestCt, grade, deal: fix.deal || null };
  }
  // the Grade counts and sums up the table: one joint table (tools/roll-measure.cjs, 1,000,000 calls of natural)
  const JOINT = {"Plenty to Go Round":553861,"A Generous Table":267699,"Down to the Last Plates":151758,"Ten-Course Splendour":26682};
  const traits = {
    'Grade': { joint: 'g1', values: ProtoRolls.marginal(JOINT, 0) },
    'On the Table': { list: true },
    'Occasion': { look: true, values: Object.fromEntries(OCCS.map(o => [o, 1])) },
    'Table': { list: true },
    'Centrepiece': { list: true },
    'Seen': { values: (() => { const o = {}, st = 2 + 7; for (const [lw, lp] of [[', Under the Lamp', 0.976], [', Lanterns Only', 0.024]]) { o['From Above' + lw] = 2 / st * lp; for (const [w] of WALLS) o['From Your Seat by ' + WALLWORD[w] + lw] = 7 / st / WALLS.length * lp; } return o; })() },
  };
  // deal (the site's, at mint: { card, of }) rides in fix, so __pick keeps it: the centrepiece, the turntable's shape and the occasion are dealt from it
  return { traits, natural, newDish, roll: (hash, deal) => ProtoRolls.byCell(hash, { natural, joint: JOINT, keys: ['Grade'], fixOf: deal && deal.card != null ? () => ({ deal: { card: deal.card, of: deal.of } }) : undefined }) };
})());
// ==== end roll ====
Proto.add({
  num: 432,
  name: 'Lazy Susan', countTraits: ["Grade", "Seen"],
  fam: 'Feasts',
  grid: 125,
  recipe: 'The turning centre of a round banquet table, seen from straight above or low from your seat: five to seven glazed plates on a turntable of glass, lacquered wood or marble round a centrepiece, and on most of them one of forty-seven dishes, each drawn: a whole steamed fish, roast duck, har gow in a bamboo steamer, siu mai, egg tarts, mapo tofu, salt and pepper squid, tea eggs, mooncakes, lychees, pork belly, sticky rice in a lotus leaf and the rest. Most come several ways and the way shows: chilli flakes, slivers of ginger, rings of spring onion, a shine of glaze, the filling of a bun. Each full plate is ringed in its dish\'s tier colour (white, blue, gold or pink) and the grade is written in the colour of the best. Rarely there are golden coin pastries, peach buns or bird\'s nest soup, very rarely a dragon-scale fish or a roast suckling pig, and now and then the turntable is the painted wheel from Lucky Spin. The cloth, the room, the plates\' glaze and the other places at the table vary.',
  interactive: 'Drag round the turntable to spin it, or flick it to send it coasting. When it stops, your chopsticks take from the dish in front of your bowl, and the other places take from theirs. Spin it too hard and the soup slops. Tap your bowl to eat; try everything for a toast. Point at or tap a dish to read it (its name comes in its tier colour), the centrepiece to stir it. Clear a plate and see what was under it.',
  music: true,
  seed: 1,
  make(c) {
    const TIER = { Common: ['#ffffff', '#8f8a9e'], Core: ['#4cc9f0', '#2a7898'], Chase: ['#ffd23f', '#a37f1a'], Legend: ['#ff6ad5', '#a33a8a'], Unique: ['#1afe49', '#1afe49'] }, TIERS = ['Common', 'Core', 'Chase', 'Legend'];
    const S = c.size, ctx = c.ctx, G = 125, N = G * G;
    let sm = 0x1c0ffee5; for (let i = 2; i < 66; i += 4) sm = Math.imul(sm ^ (parseInt(c.hash.substr(i, 4), 16) || 0), 0x9e3779b1) ^ (sm >>> 15);
    const R = () => { sm = (sm + 0x9e3779b9) | 0; let z = sm; z = Math.imul(z ^ (z >>> 16), 0x85ebca6b); z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35); return ((z ^ (z >>> 16)) >>> 0) / 4294967296; };
    for (let i = 0; i < 11; i++) R();
    const ri = n => Math.floor(R() * n);
    const W = l => { let s = 0; for (const e of l) s += e[1]; let r = R() * s; for (const e of l) { r -= e[1]; if (r < 0) return e; } return l[0]; };
    const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (a, b, u) => [Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), Math.round(a[2] + (b[2] - a[2]) * u)];
    const pk = q => (0xff000000 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0;
    const up = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255];
    const HC = new Map();
    // round 2, candy-soft and clean: every named colour passes through soft(): no fill darker than OKLCH L .27 (darks become
    // a tinted plum/slate, never black) and no loud full-saturation red (chroma over .15 is folded down and lifted a little);
    // the tier colours and Unique stay exact
    const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4, gam = c => Math.round(255 * Math.max(0, Math.min(1, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)));
    const toLab = q => { const r = lin(q[0]), g2 = lin(q[1]), b = lin(q[2]), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g2 + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g2 + 0.1073969566 * b), s2 = Math.cbrt(0.0883024619 * r + 0.2817188376 * g2 + 0.6299787005 * b);
      return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s2, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s2, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s2]; };
    const fromLab = ([L, A, B]) => { const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s2 = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s2), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s2), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s2)]; };
    const KEEP = new Set(['#ffffff', '#8f8a9e', '#4cc9f0', '#2a7898', '#ffd23f', '#a37f1a', '#ff6ad5', '#a33a8a', '#1afe49']);
    const softQ = q => { let [L, A, B] = toLab(q); const C = Math.hypot(A, B); let C2 = C > 0.15 ? 0.15 + (C - 0.15) * 0.35 : C; if (L < 0.4) C2 = Math.min(C2, 0.04 + L * 0.25); L += (C - C2) * 0.35; if (L < 0.3) L = 0.27 + L * 0.1; const k = C > 1e-4 ? C2 / C : 0; let a2 = A * k, b2 = B * k; if (C < 0.03 && L < 0.36) { a2 += 0.018; b2 -= 0.03; } return fromLab([L, a2, b2]); };
    const H = h => { let v = HC.get(h); if (v === undefined) { v = pk(KEEP.has(h) ? hx(h) : softQ(hx(h))); HC.set(h, v); } return v; };
    const MV = (v, h, u) => pk(mix(up(v), hx(h), u));
    const hxs = v => '#' + up(v).map(q => q.toString(16).padStart(2, '0')).join('');
    const tiny = c.type.face('tiny'), micro = c.type.face('micro');
    function text(B, face, s, x, y, col, align) {
      const lay = face.layout(s), w = lay.width, x0 = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
      for (const L of lay) { const b = face.bitmap(L.ch); for (let r = 0; r < b.h; r++) { const row = b.rows[r]; for (let i = 0; i < row.length; i++) if (row[i] === '1') { const X = x0 + L.x + b.x + i, Y = y - b.top + r; if (X >= 0 && Y >= 0 && X < G && Y < G) B[Y * G + X] = col; } } }
      return w;
    }

    // ---------------- the table ----------------
    const ST = ProtoRolls.state(c, 432);   // this print's rolled table (the roll block above)
    const STAGE = ST.stage, TOP = ST.top;
    const LANTERN_NIGHT = ST.lanterns, ENVELOPE = ST.envelope;
    const CLOTH = ([['Red Silk', 'silk', ['#5a1012', '#7a1a1c', '#962626', '#b23a32']], ['White Damask', 'damask', ['#a8a498', '#c8c4b8', '#dcd8cc', '#eeeae0']], ['Gold Brocade', 'brocade', ['#6a4a10', '#8a661c', '#a8822a', '#c89e3e']], ['Jade Linen', 'linen', ['#163a2e', '#20503e', '#2c644e', '#3e7a62']],
      ['Peach Satin', 'silk', ['#8a3a3a', '#b25a52', '#cc7a68', '#e8a088']], ['Midnight Blue Damask', 'damask', ['#0e1630', '#18244a', '#22305e', '#36487e']], ['Imperial Yellow Brocade', 'brocade', ['#7a5a0a', '#a8821a', '#c8a02a', '#e8c850']], ['Plum Velvet', 'linen', ['#2a0e24', '#3e1636', '#52204a', '#6e3062']]]).find(e => e[0] === ST.cloth);
    let CL = CLOTH[2].map(H);
    const TURN = ST.turn;
    const GLAZE = ([['Blue Rim', 3, '#2a4a9a', '#f6f6fa', '#5a7ad0'], ['Gold Rim', 3, '#b8902e', '#faf6ee', '#e8c460'], ['Celadon', 2, '#6a9a80', '#dcecdf', '#9ac8ae'], ['Red Lacquer Rim', 2, '#9a1a1a', '#faf2ea', '#d84a3a'],
      ['Blue and White', 2, '#1e3a8a', '#f4f6fa', '#3a5ac0'], ['Famille Rose', 2, '#b84070', '#fbf2f0', '#e88aa8'], ['Imperial Yellow', 2, '#b88a10', '#fff6dc', '#f0c838'], ['Jade Green Rim', 2, '#2a7a4a', '#eef6ee', '#5ab07a']]).find(e => e[0] === ST.glaze);
    const CENTRE = ST.centre;
    const OCC = ST.occ;
    const nPlates = ST.nPlates;
    const GUESTS = W([[1, 3], [2, 4], [3, 3]])[0];
    const FULL = ST.full;
    const plates = ST.plates;
    const newDish = ProtoRolls.def(432).newDish;   // the next course's dishes, on the art's own stream
    const bestCt = ST.bestCt, GRADE = ST.grade;
    for (const [k, v] of ProtoRolls.shown(c)) c.trait(k, v);
    // ---------------- canonical 1/400 Legendary roll (independent sfc32 stream; art R and ProtoRolls untouched) ----------------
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
    const leg = legOf(c, 'Lazy Susan', ['Midnight Lantern Banquet', 'Voltaic Copper Platter', 'Gilded Imperial']);
    c.trait('Edition', leg ? 'Legendary \u00b7 ' + leg.name : 'Standard');
    const LT = leg ? (leg.id === 0
      ? { pal: leg.R.pick(['Vermilion Silk', 'Jade Courtyard', 'Plum Festival']), sky: leg.R.pick(['Floating Embers', 'Firefly Orbit', 'Lantern Rain']), frame: leg.R.pick(['Silk Garland', 'Moon Arch', 'Night Lattice']) }
      : leg.id === 1
        ? { alloy: leg.R.pick(['Burnished Forge', 'Smelted Rose', 'Patina Bronze']), arc: leg.R.pick(['Rim Lightning', 'Coil Spires', 'Induction Rings']), work: leg.R.pick(['Planished Dimples', 'Riveted Plates', 'Radial Fluting']) }
        : { lacq: leg.R.pick(['Cinnabar Imperial', 'Obsidian Urushi', 'Jade Lacquer']), gild: leg.R.pick(['24k Palace Gold', 'Rose Vermeil', 'Imperial Electrum']), motif: leg.R.pick(['Cloud Scroll', 'Dragon Fret', 'Sunburst Screen']) }) : null;
    if (leg) {
      if (leg.id === 0) { c.trait('Lantern Palette', LT.pal); c.trait('Night Sky', LT.sky); c.trait('Banquet Frame', LT.frame); }
      else if (leg.id === 1) { c.trait('Copper Alloy', LT.alloy); c.trait('Plasma Discharge', LT.arc); c.trait('Hammerwork', LT.work); }
      else { c.trait('Imperial Lacquer', LT.lacq); c.trait('Gilding', LT.gild); c.trait('Palace Motif', LT.motif); }
    }

    // ---------------- geometry: a table plane, seen from above or in perspective ----------------
    // seen from your seat the eye is not always at one height: leaning in over the table, sitting back, or slumped low
    const EYE = parseInt(c.hash.slice(20, 22), 16) % 5, TILT = TOP ? 1 : [0.34, 0.4, 0.46, 0.53, 0.6][EYE];
    const CX = TOP ? 62 : 60 + parseInt(c.hash.slice(22, 24), 16) % 5, CY = TOP ? 55 : Math.round(72 - (TILT - 0.46) * 50);
    const TR = TOP ? 53 : 60, RING = TOP ? 37 : 38, PRW = TOP ? 13.5 : 15.5;
    const scaleAt = wy => TOP ? 1 : 1 + wy / RING * 0.2;
    const proj = (wx, wy) => { const s = scaleAt(wy); return [CX + wx * s, CY + wy * TILT * s]; };
    const LX = -0.6, LY = -0.8;
    // the hero (the centrepiece) is drawn big: its shapes are laid out at this scale and rasterised at it (never resampled)
    // round 2: the hero is big, about 40-45% of the frame: each kind at its own whole-picture scale (its height, or its width)
    const HDIM = { bamboo: [30, 12], ingots: [20, 15.5], noodles: [24, 15.5], hotpot: [22, 16], steamers: [21, 15], fish: [8, 16.5], bird: [8, 16], buns: [26, 15.5], fruit: [30, 15.5], cake: [26, 14.5], melon: [18, 14.5], vase: [34, 14.5], lantern: [33, 12.5], moon: [15, 15.5], bonsai: [30, 13.5], candles: [28, 15], tea: [17, 16], pineapple: [30, 10.5], swan: [28, 14], lotus: [18, 15.5] }[ST.ck] || [24, 15];
    const HSC = TOP ? Math.max(1.4, Math.min(1.75, 23 / ({ fish: 16.5, bird: 16, cake: 14.5, melon: 14.5, vase: 14.5, lantern: 13.5, bonsai: 14, pineapple: 13, swan: 14, bamboo: 14, steamers: 15, candles: 15 }[ST.ck] || 15.5)))
      : Math.min(Math.round(Math.max(1.5, Math.min(2, 54 / HDIM[0], 54 / (2 * HDIM[1]))) * 20) / 20,
        // round 3: never into the top edge: its whole height (hero units above its foot, measured with its idle bob) stays 4+ px clear with room to spare
        Math.floor((CY - (ST.shape === 'Two-Tier' ? 3 : 0) - 8) / ({ fish: 13.3, bird: 18.2, buns: 31.4, fruit: 36, cake: 25.4, hotpot: 24.1, melon: 18.9, vase: 35, lantern: 31.5, moon: 18.3, steamers: 26.1, bonsai: 33.9, candles: 30.6, tea: 18.8, pineapple: 33.3, swan: 30.3, lotus: 31.4, bamboo: 36.7, ingots: 21.7, noodles: 29.7 }[ST.ck] || 34) * 20) / 20);

    // ---------------- the mood (art only, from the hash): one warm lamp over the table, and the room round it in
    // its own ambient colour: blue dusk, a warm evening, a plum night, a teal hall or a pale lunchtime ----------------
    const hq = k => (parseInt(c.hash.slice(28 + k * 2, 30 + k * 2), 16) || 0) / 255, hj = k => hq(k) * 2 - 1;
    // A: lunchtime. Bright, even daylight from big windows; the day's bounce colour (clear sky blue, cream, mint, blush,
    // lemon, or lilac) tints the room, the walls a step darker than the cloth, the table and its whites the brightest of all
    const MOODS = [
      { sh: [196, 220, 255], km: [252, 252, 250], add: [240, 246, 255], dk: '#3e3c74', wall: 0.83, cloth: 1.02 },   // clear noon, sky-blue bounce
      { sh: [255, 226, 182], km: [255, 251, 242], add: [255, 240, 214], dk: '#6a3e62', wall: 0.85, cloth: 1.04 },   // a cream, sunny room
      { sh: [196, 250, 214], km: [250, 255, 250], add: [236, 255, 240], dk: '#2c5a66', wall: 0.83, cloth: 1.02 },   // a garden room, mint bounce
      { sh: [255, 204, 210], km: [255, 250, 248], add: [255, 236, 236], dk: '#6a3866', wall: 0.83, cloth: 1.02 },   // blush, a pink-washed hall
      { sh: [255, 240, 170], km: [255, 254, 240], add: [255, 248, 210], dk: '#5a4a7c', wall: 0.85, cloth: 1.04 },   // lemon, high summer
      { sh: [222, 204, 255], km: [252, 250, 255], add: [244, 238, 255], dk: '#4a3a7c', wall: 0.83, cloth: 1.02 },   // pass 3: lilac, a soft overcast afternoon
    ];
    const MOOD = LANTERN_NIGHT ? { sh: [96, 88, 178], km: [255, 238, 214], add: [255, 176, 110], dk: '#2c2458', A: 0.5 } : MOODS[Math.floor(hq(0) * MOODS.length) % MOODS.length];
    const MSH = MOOD.sh.map((v, i) => Math.max(30, Math.min(255, v + Math.round(hj(1 + i) * (LANTERN_NIGHT ? 12 : 16))))), AMBD = MOOD.dk;
    // every cloth and wall turns a little in hue and value from mint to mint (a few degrees, so Red Silk stays red)
    const HROT = hj(4) * 0.2, VMUL = 1 + hj(5) * 0.08;
    const rot = h => { const [r, g2, b] = hx(h), y = 0.299 * r + 0.587 * g2 + 0.114 * b, i0 = 0.596 * r - 0.274 * g2 - 0.322 * b, q0 = 0.211 * r - 0.523 * g2 + 0.312 * b, ca = Math.cos(HROT), sa = Math.sin(HROT), i1 = i0 * ca - q0 * sa, q1 = i0 * sa + q0 * ca, Y = y * VMUL;
      const cl = v => Math.max(0, Math.min(255, Math.round(v))); return pk([cl(Y + 0.956 * i1 + 0.621 * q1), cl(Y - 0.272 * i1 - 0.647 * q1), cl(Y - 1.106 * i1 + 1.703 * q1)]); };
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], CONE = 0, POOL = 0.04, LAMPC = [255, 214, 160];

    // ---------------- the room and the cloth, painted once ----------------
    let scrollX = -99;
    const bg = new Uint32Array(N);
    const put = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < G && y < G) bg[y * G + x] = v; };
    // the cloth as a lit ramp, not one tinted hue: its two shadow steps lean toward the room's ambient, its top step toward the light
    const AMBH = (m => MSH.map(v => Math.round(v * 200 / m)))(Math.max(...MSH)), turnR = (v, to, u) => { const c0 = up(v), y0 = 0.3 * c0[0] + 0.59 * c0[1] + 0.11 * c0[2] + 1, yt = 0.3 * to[0] + 0.59 * to[1] + 0.11 * to[2] + 1, k = to === MOOD.add ? 1 : y0 / yt; return pk(mix(c0, to.map(q => Math.min(255, q * k)), u)); };   // shadow steps take the ambient's hue at their own value
    // by day: red silk a notch quieter (no red edge to edge), peach satin a step richer than any wall behind it
    const CLD = { 'Red Silk': ['#b04a50', '#c85a5c', '#dc706a', '#f09484'], 'White Damask': ['#cdc4d6', '#e0d8e2', '#ece6ec', '#f8f2f2'], 'Gold Brocade': ['#b88a3e', '#d0a24c', '#e2b860', '#f4d488'], 'Jade Linen': ['#4e9c80', '#64b094', '#7cc4a8', '#a2dcc2'],
      'Peach Satin': ['#e07e72', '#ec9484', '#f6aa94', '#ffc4aa'], 'Midnight Blue Damask': ['#4a5aa0', '#5a6cb4', '#6a7cc4', '#8a9ad8'], 'Imperial Yellow Brocade': ['#d4a032', '#e8b83e', '#f4cc58', '#ffe48c'], 'Plum Velvet': ['#76386e', '#8c4884', '#a05a98', '#bc7ab4'] }[CLOTH[0]];
    CL = (CLD || CLOTH[2]).map(rot).map((v, i) => i === 0 ? turnR(v, AMBH, 0.3) : i === 1 ? turnR(v, AMBH, 0.15) : i === 3 ? turnR(v, MOOD.add, 0.12) : v);
    // the cloth's weave is its own size on every table, and it shows only near the table: further out it dissolves
    // (a 4x4 dither) into the plain cloth, so the pattern never runs edge to edge like wallpaper
    const PSC = 0.8 + hq(6) * 0.5, POX = Math.floor(hq(7) * 40);
    const clothAt = (x0, y0) => clothPat(x0 + POX, y0);
    const nearT = (x, y) => Math.hypot((x - POX + 0.5 - CX) / (TR + 6), (y + 0.5 - CY) / ((TR + 6) * TILT)) < 1.32;
    const clothPat = (x, y) => {
      const PX2 = Math.round(10 * PSC), PY2 = Math.max(6, Math.round(10 * PSC * (TOP ? 1 : Math.max(0.6, TILT * 1.3)))), row = Math.floor(y / PY2), ox = row % 2 ? PX2 >> 1 : 0;
      const gx = Math.floor((x + ox) / PX2), mx = (x + ox) - gx * PX2 - (PX2 >> 1), my = y - row * PY2 - (PY2 >> 1), mcx = gx * PX2 - ox + (PX2 >> 1), mcy = row * PY2 + (PY2 >> 1);
      if (CLOTH[1] === 'silk') { const k = Math.sin(x * 0.05 + Math.sin(y * 0.07) * 1.6); return k > 0.8 ? CL[3] : CL[2]; }
      if (!nearT(mcx, mcy)) return CL[2];
      if (CLOTH[1] === 'brocade') return Math.abs(mx) + Math.abs(my) <= 2 ? (Math.abs(mx) + Math.abs(my) === 2 ? CL[1] : CL[3]) : CL[2];   // a little diamond
      if (CLOTH[1] === 'damask') return Math.abs(mx) + Math.abs(my) <= 1 ? CL[3] : CL[2];   // a tiny flower
      return (mx === 0 || mx === 1) && (my === 0 || my === 1) ? CL[1] : CL[2];   // linen: a soft two-by-two fleck
    };
    if (TOP) {
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) put(x, y, clothAt(x, y));
    } else {
      // the far wall: carved lattice screens and a scroll; the table's far edge; chair backs
      const WALL = ([['Lattice Screens', 1, ['#3a1a10', '#5a2a16', '#7a3e1e', '#c8964a']], ['Red Lacquer Wall', 1, ['#4a0e0e', '#6a1616', '#8a2420', '#d8a040']], ['Pale Plaster', 1, ['#8a7a66', '#a8987e', '#c4b496', '#6a4a2a']],
        ['Jade Silk Wall', 1, ['#123026', '#1c4636', '#285a46', '#c8a050']], ['Gold Leaf Wall', 1, ['#5a3e0c', '#8a661c', '#a07a24', '#d8b048']], ['Rosewood Panels', 1, ['#1e0a04', '#3a180c', '#4e2414', '#a8683a']]]).find(e => e[0] === ST.wall);
      // by day the same walls show their daylit colours: paper behind the lattice, vermilion lacquer, pale plaster, celadon
      // silk, pale gold leaf, honey rosewood (Lanterns Only keeps the night's dark ones)
      const DAYW = { 'Lattice Screens': ['#c4946a', '#f0e0c2', '#f8ecd6', '#d8a868'], 'Red Lacquer Wall': ['#dc7a6c', '#ee927e', '#f4a08a', '#f8d070'], 'Pale Plaster': ['#d2c0a4', '#ece0ca', '#f4eada', '#c8966a'],
        'Jade Silk Wall': ['#5aa08a', '#94ccb4', '#a8d8c2', '#f0c868'], 'Gold Leaf Wall': ['#c8a048', '#e6c870', '#eed482', '#fff4c0'], 'Rosewood Panels': ['#9a5a3a', '#c08058', '#cc9068', '#f0c890'] };
      const wq = DAYW[WALL[0]].map(rot).map((v, i) => i === 0 ? turnR(v, AMBH, 0.2) : i === 1 ? turnR(v, AMBH, 0.08) : v);
      const tableTop = Math.round(CY - (TR + 14) * TILT * scaleAt(-(TR + 14)));
      for (let y = 0; y < tableTop + 2; y++) for (let x = 0; x < G; x++) {
        let v = wq[1];
        if (WALL[0] === 'Lattice Screens') { const px = x % 24, py = y % 30; v = px < 2 || py < 2 ? wq[0] : (px - 2) % 11 === 0 || (py - 2) % 14 === 0 ? wq[2] : wq[1]; }
        else if (WALL[0] === 'Red Lacquer Wall') { v = (x % 31 === 0) ? wq[0] : y % 18 === 0 ? wq[2] : wq[1]; if (y > tableTop - 14 && y < tableTop - 11) v = wq[3]; }
        else if (WALL[0] === 'Jade Silk Wall') { const mx = x % 16 - 8, my = y % 16 - 8; v = Math.abs(mx) + Math.abs(my) <= 1 ? wq[2] : wq[1]; if (y > tableTop - 12 && y < tableTop - 10) v = wq[3]; }
        else if (WALL[0] === 'Gold Leaf Wall') { v = (x % 10 === 0 || y % 10 === 0) ? wq[0] : ((x / 10 | 0) + (y / 10 | 0)) % 2 ? wq[2] : wq[1]; }
        else if (WALL[0] === 'Rosewood Panels') { const px = x % 21, py = y % 26; v = px === 0 || py === 0 ? wq[0] : (px === 3 || py === 3 || px === 18 || py === 23) ? wq[3] : wq[px < 10 ? 1 : 2]; }
        else { v = wq[1]; if (y > tableTop - 10) v = wq[2]; }
        if (LANTERN_NIGHT) { const d = Math.hypot(x - 62, y + 10) / 90; if (d > 0.7) v = MV(v, AMBD, Math.min(0.25, (d - 0.7) * 0.8)); }   // no fall-off by day
        put(x, y, v);
      }
      // a hanging scroll or a window, and lanterns hanging in the room
      // on the far wall, clear of the place card: the occasion's decor (an ink scroll, a red banner with a big gold character,
      // a lucky diamond and firecrackers for New Year, a round moon window)
      const DEC = ST.decor, gold = H('#f0c040');
      const sx = (DEC === 'moon' || DEC === 'fu' ? 96 : 90) + ri(14); scrollX = sx;
      const BIG = { long: ['#####', '..#..', '#####', '.#.#.', '#####'], wed: ['#####', '#.#.#', '#####', '.#.#.', '#####'], fu: ['#.###', '.##.#', '#.###', '.##.#', '#.###'] };
      const big = (pat, x0, y0, col) => pat.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) put(x0 + i * 2 + a, y0 + j * 2 + b, col); }));
      if (DEC === 'moon') {
        // by day a painted moon: a gold moon and two cloud strokes on a pale sky, in a gold frame
        const my = 19, mr = 11, DAYM = !LANTERN_NIGHT;
        for (let y = my - mr - 2; y <= my + mr + 2; y++) for (let x = sx - mr - 2; x <= sx + mr + 2; x++) { const d = Math.hypot(x - sx, y - my), dm = Math.hypot(x - sx - 3, y - my + 3); if (d > mr + 2) continue; put(x, y, d > mr + 1 ? H(LANTERN_NIGHT ? '#2a1408' : '#a87a18') : d > mr ? H(LANTERN_NIGHT ? '#8a5a2a' : '#f0c040') : dm < 5.5 ? (Math.hypot(x - sx - 1.5, y - my + 1.5) < 1.6 || Math.hypot(x - sx - 4.5, y - my + 4) < 1 ? H(DAYM ? '#dc9c34' : '#e8d890') : H(DAYM ? '#f6c84e' : '#fff4c0')) : dm < 7 ? H(DAYM ? '#f8eed0' : '#3a4a78') : DAYM ? ((Math.abs(y - my - 3 - Math.round(Math.sin((x - sx) * 0.55))) < 1 && x > sx - 10 && x < sx + 2) || (Math.abs(y - my - 7 - Math.round(Math.sin((x - sx) * 0.5 + 1))) < 1 && x > sx - 4 && x < sx + 9) ? H('#aebcc6') : H('#dce4e6')) : (x * 7 + y * 13) % 41 === 0 ? H('#ffffff') : H('#1a2448')); }
      } else if (DEC === 'fu') {
        const fy = 18;
        for (let y = fy - 11; y <= fy + 11; y++) for (let x = sx - 11; x <= sx + 11; x++) { const d = Math.abs(x - sx) + Math.abs(y - fy); if (d <= 11) put(x, y, d > 10 ? gold : H('#ee7868')); }
        big(BIG.fu, sx - 5, fy - 5, gold);
        for (let y = 2; y < tableTop - 14; y++) { put(sx - 15, y, y % 3 ? H('#f48a78') : gold); put(sx - 14, y, y % 3 ? H('#dc6c66') : H('#d8a84a')); }
      } else {
        const red = DEC !== 'scroll', paper = red ? H('#ef8070') : H('#efe6d0'), edge = red ? gold : H('#c8b48a');
        for (let y = 4; y < tableTop - 12; y++) for (let x = sx - 6; x <= sx + 6; x++) { const e = x === sx - 6 || x === sx + 6; put(x, y, y === 4 || y === tableTop - 13 ? H('#9a6a52') : e ? edge : paper); }
        if (BIG[DEC]) big(BIG[DEC], sx - 5, 9, gold);
        else {
          const GL = [['#####', '..#..', '.###.', '..#..', '#####'], ['#.#.#', '#####', '..#..', '.#.#.', '#...#'], ['.###.', '..#..', '#####', '#.#.#', '#.#..'], ['#####', '#...#', '#####', '..#..', '.###.']];
          for (let k = 0; k < Math.min(3, Math.floor((tableTop - 22) / 7)); k++) GL[(k + ri(4)) % 4].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') put(sx - 2 + i, 8 + k * 7 + j, red ? gold : H('#2a1a14')); }));
        }
        if (!red) { put(sx + 3, tableTop - 18, H('#c02020')); put(sx + 3, tableTop - 17, H('#c02020')); }
      }
      // the table: a round cloth seen in perspective, its edge lit
      for (let y = tableTop; y < G; y++) for (let x = 0; x < G; x++) { put(x, y, clothAt(x, y)); if (y === tableTop) put(x, y, CL[3]); else if (y === tableTop + 1) put(x, y, CL[1]); }
    }
    // a lamp hangs low over the middle of the table: a warm pool on the cloth that falls off in clean steps

    const hb = k => parseInt(c.hash.slice(2 + k * 2, 4 + k * 2), 16), LANT = TOP || !LANTERN_NIGHT ? [] : [[9 + hb(5) % 8, Math.min(38 + hb(6) % 6, Math.round(CY - (TR + 14) * TILT * scaleAt(-(TR + 14))) - 10)], [99 + hb(7) % 10, 10 + hb(8) % 8]];   // the left one hangs below the place card, not half under it
    const LCLR = ST.decor === 'moon' || ST.decor === 'fu' ? 19 : 13;
    for (const L2 of LANT) if (Math.abs(L2[0] - scrollX) < LCLR) L2[0] = scrollX + (L2[0] < scrollX ? -LCLR : LCLR);
    for (let i = LANT.length - 1; i >= 0; i--) if (LANT[i][0] < 6 || LANT[i][0] > G - 7) LANT.splice(i, 1);
    // ---------------- the lamp: a real pendant over the middle of the table, hung just below the place card ----------------
    const CARD = (() => { const o = OCC.replace(/^(a|an|the) /, ''), ls = micro.wrap(o[0].toUpperCase() + o.slice(1), 60).slice(0, 3); return { b: 3 + ls.length * 7 + 4 + 8, r: 3 + Math.max(Math.max(...ls.map(l => micro.width(l))), micro.width(GRADE)) + 9 }; })();
    const LSH = [['#3a0c08', '#6a1a12', '#962e1e', '#c84a30'], ['#4a2a0a', '#8a5a14', '#c08a2a', '#e8b84a'], ['#1e0c06', '#3a1a0c', '#5a2c14', '#8a4a24'], ['#123026', '#1c4636', '#2c6a4e', '#4a9070']][Math.floor(hq(15) * 4) % 4];
    // it hangs with a clear gap above the tallest thing under it (the centrepiece's top, the far chair backs): over a tall
    // centrepiece it hangs higher on a longer cord; where there is no room for that it stays out of the picture and only its light shows
    const HTOP = { lantern: 31, cake: 25, steamers: 25, fruit: 32, pineapple: 33, lotus: 31, ingots: 21, fish: 17, bird: 18, vase: 35, noodles: 29, moon: 18, candles: 30, bonsai: 33, hotpot: 23, tea: 18, swan: 30, melon: 18, bamboo: 38, buns: 28 };
    const LCLEAR = Math.min(CY - (ST.shape === 'Two-Tier' ? 3 : 0) - Math.round((HTOP[ST.ck] || 34) * HSC) - 3, Math.round(CY - (TR + 14) * TILT * scaleAt(-(TR + 14))) - 16) - 5;
    const LHW = 9 + Math.floor(hq(16) * 3), LHH = 7, LMIN = 4, LTOP = Math.max(LMIN, Math.min(6 + Math.floor(hq(17) * 8), LCLEAR - 3 - (LHH - 1))), LYB = LTOP + LHH - 1;
    // seen from your seat the lamp shows only where it hangs clear above the table's far edge; looking down over the table it
    // hangs above the picture
    const LAMPV = !TOP && LYB + 3 <= LCLEAR;
    // ---------------- the light: lunchtime, bright and even. No pool, no vignette: the table and its whites are the
    // brightest step, the cloth one step down, the walls two, each tinted by the day's bounce colour ----------------
    // two maps per pixel: the room's (wall or cloth) and one for things on the table (the turntable, plates, bowls, the hero)
    const LMr = new Uint16Array(N * 2), LMg = new Uint16Array(N * 2), LMb = new Uint16Array(N * 2), LS = new Uint16Array(N * 2), LAr = new Uint8Array(N), LAg = new Uint8Array(N), LAb = new Uint8Array(N);
    const TNT = new Uint16Array(256); for (let y = 0; y < 256; y++) TNT[y] = Math.round(256 * (y < 90 ? 1 : y > 185 ? 0.2 : 1 - 0.8 * (y - 90) / 95));   // near-whites take little of the day's tint (no blue-grey cloth)
    {
      const sh = MSH, km = MOOD.km, key = MOOD.add;
      const tTop = TOP ? -1 : Math.round(CY - (TR + 14) * TILT * scaleAt(-(TR + 14)));
      const set = (j, m) => { LMr[j] = m[0]; LMg[j] = m[1]; LMb[j] = m[2]; LS[j] = Math.round(0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2]); };
      if (!LANTERN_NIGHT) {
        // the room's two steps: the walls a little darker than the cloth; the side the windows are on a touch brighter
        const WS = MOOD.wall * (0.9 + hq(8) * 0.14), CS = MOOD.cloth * (0.96 + hq(9) * 0.06), SHL = 0.3 * sh[0] + 0.59 * sh[1] + 0.11 * sh[2], SIDE = hq(10) < 0.5 ? -1 : 1, OB = [Math.round(km[0] * 1.04), Math.round(km[1] * 1.04), Math.round(km[2] * 1.04)];
        // pass 3: the lunchtime sun through the big windows, a brighter slanting patch of daylight (one or two panes, its
        // place, width and lean per mint, now and then none; the rest of the room a shade softer) on the wall from your seat, across the cloth from above. Its
        // edges step one pixel across every two rows; dealt on a side stream of the art stream (the art deal is untouched)
        const SR = (() => { let s3 = (sm ^ 0x2545f491) | 0; return () => { s3 = (s3 + 0x9e3779b9) | 0; let z = s3; z = Math.imul(z ^ (z >>> 16), 0x85ebca6b); z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35); return ((z ^ (z >>> 16)) >>> 0) / 4294967296; }; })();
        const SUN = SR() < 0.88 ? { x0: Math.floor(SR() * 110) - 20, w: 12 + Math.floor(SR() * 18), two: SR() < 0.6, gap: 3 + Math.floor(SR() * 3), dir: SR() < 0.5 ? -1 : 1, k: 1.1 + SR() * 0.08 } : null;
        const inSun = (x, y) => { if (!SUN) return false; const u = x - SUN.x0 - SUN.dir * (y >> 1); return u >= 0 && (u < SUN.w || (SUN.two && u >= SUN.w + SUN.gap && u < SUN.w * 2 + SUN.gap)); };
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x, s = (y < tTop ? WS : CS) * (1 + SIDE * (x - G / 2) / G * 0.08) * (inSun(x, y) ? SUN.k : SUN ? 0.97 : 1);
          set(i, sh.map(v => Math.round(v * s * 255 / SHL) + 1)); set(i + N, OB);
          LAr[i] = key[0] * 0.05; LAg[i] = key[1] * 0.05; LAb[i] = key[2] * 0.05;
        }
      } else {
        // Lanterns Only: the dark lantern night, lit warm by its lanterns
        const A = MOOD.A, ss = (e0, e1, v) => { const q = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return q * q * (3 - 2 * q); };
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x, dc = Math.hypot((x - CX) / 40, (y - CY + (TOP ? 0 : 9)) / 32); let k = 0.75 / (1 + dc * dc * 3);
          for (const [lx, ly] of LANT) { const d = Math.hypot((x - lx) / 22, (y - ly) / 22); k += 0.6 / (1 + d * d * 3); }
          k = Math.min(1, k);
          const rr = Math.hypot(x - G / 2, y - G * 0.52) / (G * 0.72), vg = 1 - 0.28 * ss(0.45, 1.05, rr), L = Math.max(0, Math.min(1, (A + (1 - A) * k) * vg));
          const m = [0, 1, 2].map(c2 => Math.round(sh[c2] + (km[c2] - sh[c2]) * L + 1)); set(i, m); set(i + N, m);
          const gk = k * k * 0.2; LAr[i] = key[0] * gk; LAg[i] = key[1] * gk; LAb[i] = key[2] * gk;
        }
      }
    }
    // the turntable's shadow
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const dx = (x + 0.5 - CX - 2), dy = (y + 0.5 - CY - (TOP ? 3 : 4)) / TILT; if (Math.hypot(dx, dy) < TR + 1) bg[y * G + x] = MV(bg[y * G + x], AMBD, 0.35); }
    // pre-lit static background cache so lightPass skips unchanged room/cloth pixels!
    const bgLit = new Uint32Array(N);
    for (let i = 0; i < N; i++) {
      const v = bg[i], r0 = v & 255, g0 = (v >>> 8) & 255, b0 = (v >>> 16) & 255, yy = (r0 * 77 + g0 * 150 + b0 * 29) >> 8, t = TNT[yy], s = LS[i] * (256 - t);
      let r = (r0 * ((s + LMr[i] * t) >> 8)) >> 8, g2 = (g0 * ((s + LMg[i] * t) >> 8)) >> 8, b2 = (b0 * ((s + LMb[i] * t) >> 8)) >> 8;
      r += (LAr[i] * (262 - (r > 255 ? 255 : r))) >> 8; g2 += (LAg[i] * (262 - (g2 > 255 ? 255 : g2))) >> 8; b2 += (LAb[i] * (262 - (b2 > 255 ? 255 : b2))) >> 8;
      bgLit[i] = (0xff000000 | ((b2 > 238 ? 238 : b2) << 16) | ((g2 > 244 ? 244 : g2) << 8) | (r > 249 ? 249 : r)) >>> 0;
    }
    const _ltSrc = new Uint32Array(N), _ltDst = new Uint32Array(N);
    const lightPass = () => { for (let i = 0; i < N; i++) { const v = buf[i]; if (v === bg[i]) { if (!LEG) buf[i] = bgLit[i]; continue; } if (v === _ltSrc[i]) { buf[i] = _ltDst[i]; continue; } const r0 = v & 255, g0 = (v >>> 8) & 255, b0 = (v >>> 16) & 255, yy = (r0 * 77 + g0 * 150 + b0 * 29) >> 8, j = i + N, t = TNT[yy], s = LS[j] * (256 - t);
      let r = (r0 * ((s + LMr[j] * t) >> 8)) >> 8, g2 = (g0 * ((s + LMg[j] * t) >> 8)) >> 8, b2 = (b0 * ((s + LMb[j] * t) >> 8)) >> 8;
      r += (LAr[i] * (262 - (r > 255 ? 255 : r))) >> 8; g2 += (LAg[i] * (262 - (g2 > 255 ? 255 : g2))) >> 8; b2 += (LAb[i] * (262 - (b2 > 255 ? 255 : b2))) >> 8;
      const out = (0xff000000 | ((b2 > 238 ? 238 : b2) << 16) | ((g2 > 244 ? 244 : g2) << 8) | (r > 249 ? 249 : r)) >>> 0;
      _ltSrc[i] = v; _ltDst[i] = out; buf[i] = out; } };

    // ---------------- places at the table: yours at the front, the others round ----------------
    const seatAngles = [TOP ? 1.25 : Math.PI / 2 - 0.3];   // your place, a little right of the middle (the place card sits bottom left)
    const others = TOP ? [[-2.36], [-2.36, -0.785], [-2.36, -0.785, 3.0]][GUESTS - 1] : [[-1.57], [-2.2, -0.94], [-2.4, -1.57, -0.74]][GUESTS - 1];
    for (const a of others) seatAngles.push(a);
    const seats = seatAngles.map((a, i) => ({ a, you: i === 0, bowl: [], chop: -9, chopTo: null }));
    const BOWL_R = TOP ? 70 : 72;
    seats.forEach(s => { const r = s.you ? (TOP ? 59 : 62) : BOWL_R; [s.x, s.y] = proj(Math.cos(s.a) * r, Math.sin(s.a) * r); s.sc = scaleAt(Math.sin(s.a) * r);
      // your bowl is always whole in the picture: it sits up off the bottom edge
      if (s.you) { const sc = s.sc * 1.1, ry = Math.max(3, Math.round(9 * sc * TILT)), dep = TOP ? 0 : Math.max(2, Math.round(2.5 * sc)); s.y = Math.min(s.y, G - 5 - ry - dep); }
      // round 3: the other places' bowls seen from above sit whole in the picture too (pulled in from the corners)
      else if (TOP) { const sc = s.sc * 0.9, rx = Math.round(9 * sc), ry = Math.max(3, Math.round(9 * sc)); s.y = Math.max(s.y, ry + 5); s.x = Math.min(Math.max(s.x, rx + 5), G - 6 - rx); } });

    // ---------------- the dishes: per-pixel shaders in plate units (u, v in -10..10) ----------------
    const PAL = {
      fishS: ['#7a8cc0', '#9cb2de', '#c4d6f2', '#eef4ff'], fishG: ['#7a4e08', '#c08818', '#f0c040', '#fff2b0'],
      bird: ['#3a1206', '#7a2e0e', '#b8561a', '#f0a050'], crab: ['#5a1006', '#a8240e', '#e04a24', '#ffa078'],
      bun: ['#b8ae98', '#e2dccc', '#f6f2e8', '#ffffff'], siu: ['#a8801a', '#e0b838', '#f4d860', '#fff4b0'], pastry: ['#8a5a1a', '#c88a34', '#e8b050', '#ffe08a'], pancake: ['#b8a880', '#e2d6b6', '#f4ecd6', '#ffffff'],
      yolk: ['#a86a08', '#e8a818', '#f8d040', '#fff0a0'], sour: ['#8a2a08', '#d8541a', '#f8822a', '#ffc070'], shiitake: ['#2a1608', '#4a2a12', '#6e4420', '#a8784a'], abalone: ['#3a3424', '#6a5e44', '#9a8a66', '#d0c09a'],
      lychee: ['#5a0e14', '#a8202a', '#d8404a', '#ff8a8a'], mango: ['#a85a08', '#e8901a', '#f8b840', '#ffe090'], squid: ['#a87a3a', '#e0b870', '#f4d8a0', '#fff6dc'], rib: ['#4a1606', '#8a2e0e', '#c45420', '#f08a48'], coin: ['#7a4e08', '#c08818', '#f0c040', '#fff2b0'],
    };
    const tone = (P, l) => H(l > 0.55 ? P[3] : l > 0.1 ? P[2] : l > -0.4 ? P[1] : P[0]);
    const SH = {
      fish(u, v, q, L, t, gold) {
        const P = gold ? PAL.fishG : PAL.fishS, bu = u + 1.2;
        if (bu > 6.2 && bu < 9.6 && Math.abs(v) < (bu - 6.2) * 1.1 + 0.4) return tone(P, L(0.3, -Math.sign(v) * 0.5)) ;
        const e = (bu / 7.4) ** 2 + (v / 3.5) ** 2;
        if (e > 1) { if (Math.hypot(u + 1, v * 1.3) < 9.4 && e < 1.6) return Math.hypot(u + 3, v + 2) < 2.2 ? H('#c8945a') : H('#6a3c14'); return null; }
        if (Math.hypot(bu + 5.4, v + 1.1) < 0.8) return H('#141414');
        if (Math.abs(v + 0.5 - Math.sin(bu * 0.6) * 0.3) < 0.45 && bu > -4 && bu < 4.5 && Math.floor(bu + 10) % 3 !== 0) return H('#5ab83a');
        if (Math.abs(v - 0.6 - Math.sin(bu * 0.5) * 0.3) < 0.4 && bu > -3 && bu < 3.5 && Math.floor(bu + 10) % 3 === 1) return H('#e83a2a');
        const nx = bu / 7.4, ny = v / 3.5, l = L(nx, ny);
        if (Math.abs(Math.sin(bu * 1.4) * 1.2 - v) < 0.3 && e < 0.7 && e > 0.15) return tone(P, l - 0.3);
        return tone(P, l);
      },
      bird(u, v, q, L) {
        for (const s of [-1, 1]) { const d = Math.hypot(u - 5.4, v - s * 3.6); if (d < 1.7) return d < 0.9 ? H('#f4e2c4') : H('#d8b890'); }
        const e = (u / 7.2) ** 2 + (v / 5.4) ** 2; if (e > 1) return Math.hypot(u, v) < 8.6 ? H('#5a2410') : null;
        if (Math.abs(v) < 0.5 && u < 4) return H('#5a1e08');
        return tone(PAL.bird, L(u / 7.2, v / 5.4) + (e < 0.25 ? 0.15 : 0));
      },
      greens(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 9.2) return null;
        const a = Math.atan2(v, u), k = Math.round(a / (Math.PI / 3)), ca = a - k * Math.PI / 3, w = Math.abs(ca) * r;
        if (r < 1.6) return H('#f2e6c0');
        if (r < 4.8) return w < 1.4 ? (w < 0.5 ? H('#f4f6e0') : H('#d8ecc0')) : null;
        if (w < 2.6 + (r - 4.8) * 0.35) { if (w < 0.4) return H('#a8d878'); return L(Math.cos(a), Math.sin(a)) > 0.2 ? H('#5ab040') : (r > 8.4 ? H('#1e5a1e') : H('#2e7a2a')); }
        if ((Math.floor(u * 1.2 + 20) * 7 + Math.floor(v * 1.2 + 20) * 3) % 23 === 0 && r < 8) return H('#f4e8c8');
        return null;
      },
      crab(u, v, q, L) {
        const r = Math.hypot(u * 0.9, v), a = Math.atan2(v, u);
        if (r < 5.4) { if (r < 1.2 && u < 0) return H('#ffd0a0'); return tone(PAL.crab, L(u / 6, v / 5.4)); }
        if (Math.hypot(u - 7.2, v - 3.2) < 2.1 || Math.hypot(u - 7.2, v + 3.2) < 2.1) return tone(PAL.crab, 0.2);
        if (r < 9.4 && Math.abs(Math.cos(a)) < 0.75) { const legs = Math.abs(Math.sin(a * 4.5)); if (legs > 0.82) return r > 8.4 ? H('#7a1408') : H('#c8361a'); }
        return null;
      },
      buns(u, v, q, L) {
        const n = Math.max(1, Math.min(4, q.left));
        for (let k = 0; k < n; k++) { const an = k * Math.PI / 2 + 0.7, cx = n === 1 ? 0 : Math.cos(an) * 4.4, cy = n === 1 ? 0 : Math.sin(an) * 4.4, du = u - cx, dv = v - cy, d = Math.hypot(du, dv); if (d < 4) { if (d < 1.1) return q.fillC ? H(q.fillC) : H('#e8dcc4'); const pl = Math.abs(Math.sin(Math.atan2(dv, du) * 4)); if (pl > 0.92 && d < 2.8) return H('#d8ceb6'); return d > 3.5 ? H('#a89e88') : tone(PAL.bun, L(du / 4, dv / 4)); } }
        return null;
      },
      soup(u, v, q, L, t) {
        const r = Math.hypot(u, v);
        if (r < 7.2) { const sl = q.slop; const wv = Math.sin(Math.atan2(v, u) * 3 + r * 0.8 + t * (0.6 + sl * 4)) * (1 + sl * 3); if (Math.abs(Math.hypot(u - 2.4, v + 1.2) - 1.1) < 0.4) return H('#7ac85a'); if (Math.abs(Math.hypot(u + 2.8, v - 2) - 1.0) < 0.4) return H('#7ac85a'); if (Math.hypot(u + 0.4, v + 3.4) < 0.8) return H('#f0a840'); return wv > 0.75 ? H('#f6e2b0') : r < 5.2 && L(u / 7, v / 7) > 0.45 ? H('#f8ecc8') : H('#d4b070'); }
        if (r < 9.4) { if (r > 8.6) return H('#24346e'); const k = Math.floor((Math.atan2(v, u) + 7) * 4) % 2; return L(u / r, v / r) > 0 ? (k ? H('#f0f2f8') : H('#5a7ad0')) : (k ? H('#b8c0d4') : H('#3a5aa8')); }
        return null;
      },
      noodles(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 8.6) return null; const a = Math.atan2(v, u);
        if (r < 1.4) return H('#5ab83a'); if (Math.hypot(u - 3, v + 2.5) < 0.9) return H('#e83a2a');
        const s = Math.sin(a * 3 + r * 1.4) + Math.sin(a * 2 - r * 0.9) * 0.6;
        return s > 0.9 ? H('#fbe890') : s > -0.1 ? (L(u / 9, v / 9) > 0.1 ? H('#eec860') : H('#d8aa40')) : H('#a87a28');
      },
      ribs(u, v, q, L) {
        const n = Math.max(2, Math.min(5, q.left + 1));
        for (let k = 0; k < n; k++) { const y0 = (k - (n - 1) / 2) * 3.4, dv = v - y0; if (Math.abs(dv) < 1.35 && Math.abs(u) < 7) { if (u < -5.8) return H('#f2ead2'); if ((Math.floor(u + 20) * 5 + k * 3) % 7 === 0 && dv < 0) return H('#f6ecd0'); return tone(PAL.rib, L(0, dv / 1.35) + (dv < -0.6 ? 0.35 : 0)); } }
        return null;
      },
      lotus(u, v, q, L) {
        const n = Math.max(2, Math.min(6, q.left + 2));
        for (let k = 0; k < n; k++) { const an = k * 6.283 / n + 0.3, cx = Math.cos(an) * 5, cy = Math.sin(an) * 5, d = Math.hypot(u - cx, v - cy); if (d < 3.3) { for (let h = 0; h < 6; h++) { const ha = h * 1.047; if (Math.hypot(u - cx - Math.cos(ha) * 1.8, v - cy - Math.sin(ha) * 1.8) < 0.6) return H('#a89868'); } if (d < 0.6) return H('#b8a878'); return d > 2.9 ? H('#b8a878') : (L(u - cx, v - cy) > 0.5 ? H('#fffaee') : H('#ece0c4')); } }
        return null;
      },
      prawns(u, v, q, L) {
        const n = Math.max(2, Math.min(6, q.left + 2));
        for (let k = 0; k < n; k++) { const an = k * 6.283 / n, cx = Math.cos(an) * 5.2, cy = Math.sin(an) * 5.2, du = u - cx, dv = v - cy, r = Math.hypot(du, dv), a2 = Math.atan2(dv, du) - an; if (r > 1.1 && r < 3.3 && Math.cos(a2) > -0.55) return Math.floor((a2 + 7) * 3) % 2 ? H('#f07a48') : H('#ffbe96'); if (r <= 1.1 && Math.cos(a2) > 0) return H('#c84a2a'); }
        if (Math.hypot(u, v) < 1.5) return H('#5ab83a');
        return null;
      },
      coins(u, v, q, L) {
        for (let k = 0; k < 5; k++) { const an = k * 1.2566, cx = Math.cos(an) * 5, cy = Math.sin(an) * 5, d = Math.hypot(u - cx, v - cy); if (d < 2.7) { if (Math.abs(u - cx) < 0.6 && Math.abs(v - cy) < 0.6) return H('#7a4e08'); return d > 2.2 ? H('#7a4e08') : tone(PAL.coin, L((u - cx) / 2.7, (v - cy) / 2.7)); } }
        if (Math.hypot(u, v) < 1.8) return H('#e83a2a');
        return null;
      },
      dragon(u, v, q, L, t) { return SH.fish(u, v, q, L, t, true); },
      // ---- the wider banquet: each its own little drawing ----
      hargow(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 9.4) return null;
        if (r > 8.1) return Math.floor((Math.atan2(v, u) + 7) * 9) % 2 ? H('#c8945a') : H('#8a5a24');
        for (let k = 0; k < Math.max(2, Math.min(4, q.left)); k++) { const an = k * 1.571 + 0.4, cx = Math.cos(an) * 3.8, cy = Math.sin(an) * 3.8, d = Math.hypot(u - cx, (v - cy) * 1.2); if (d < 3) { if (d < 1.2) return H('#f0a090'); if (v - cy < -1.4 && Math.floor((u - cx) * 2 + 9) % 2) return H('#ded2bc'); return L(u - cx, v - cy) > 0.3 ? H('#fffaf0') : H('#ece2cc'); } }
        return H('#e0d0a0');
      },
      siumai(u, v, q, L) {
        for (let k = 0; k < Math.max(2, Math.min(5, q.left + 1)); k++) { const an = k * 1.257 + 0.2, cx = Math.cos(an) * 4.6, cy = Math.sin(an) * 4.6, d = Math.hypot(u - cx, v - cy); if (d < 2.9) { if (d < 0.7) return H('#f07a20'); if (d < 1.8) return H(q.fillC || '#e8a088'); return tone(PAL.siu, L((u - cx) / 3, (v - cy) / 3)); } }
        return null;
      },
      rolls(u, v, q, L, t, pale) {
        for (let k = 0; k < 3; k++) { const a = k * 0.6 - 0.6, x = u * Math.cos(a) + v * Math.sin(a), y = -u * Math.sin(a) + v * Math.cos(a) - (k - 1) * 3.6; if (Math.abs(x) < 7.2 && Math.abs(y) < 1.6) { if (!pale && (Math.floor(x * 1.3 + 20) * 3 + k) % 5 === 0) return H('#fff0b0'); if (pale && Math.abs(x) > 6.2) return H('#5aa83a'); return tone(pale ? PAL.pancake : PAL.pastry, L(0, y / 1.6)); } }
        if (pale && Math.hypot(u - 5, v + 5) < 1.6) return H('#5a2a14');
        return null;
      },
      springrolls(u, v, q, L, t) { return SH.rolls(u, v, q, L, t, false); },
      duck(u, v, q, L, t) { return SH.rolls(u, v, q, L, t, true); },
      charsiu(u, v, q, L) {
        for (let k = 0; k < 5; k++) { const an = -1.9 + k * 0.62, cx = Math.cos(an) * 4.6, cy = Math.sin(an) * 4.6 + 1.5, x = (u - cx) * Math.cos(an) + (v - cy) * Math.sin(an), y = -(u - cx) * Math.sin(an) + (v - cy) * Math.cos(an); if (Math.abs(x) < 3.4 && Math.abs(y) < 1.3) return Math.abs(x) > 2.5 ? H('#7a0e0a') : y < -0.5 ? H('#e86a50') : H('#c83a26'); }
        return null;
      },
      mapo(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 8.8) return null;
        const fu = ((u + 20) / 3.3) % 1, fv = ((v + 20) / 3.3) % 1;
        if (Math.abs(fu - 0.5) < 0.34 && Math.abs(fv - 0.5) < 0.34 && r < 7.4) return fv < 0.3 ? H('#ffffff') : H('#f0e8d4');
        if ((Math.floor(u * 1.5 + 20) * 7 + Math.floor(v * 1.5 + 20) * 3) % 17 === 0) return H('#5ac83a');
        return L(u / 9, v / 9) > 0.5 ? H('#e85a3a') : H('#a8281a');
      },
      eggtarts(u, v, q, L) {
        for (let k = 0; k < Math.max(2, Math.min(4, q.left)); k++) { const an = k * 1.571 + 0.8, cx = Math.cos(an) * 4.4, cy = Math.sin(an) * 4.4, d = Math.hypot(u - cx, v - cy); if (d < 3.2) { if (d > 2.4) return Math.floor((Math.atan2(v - cy, u - cx) + 7) * 4) % 2 ? H('#e8b050') : H('#a86a20'); if (Math.hypot(u - cx + 0.6, v - cy - 0.5) < 0.6) return H('#b86a10'); return tone(PAL.yolk, L((u - cx) / 3, (v - cy) / 3)); } }
        return null;
      },
      sesame(u, v, q, L) {
        for (let k = 0; k < Math.max(3, Math.min(6, q.left + 2)); k++) { const an = k * 1.0472, cx = Math.cos(an) * 5, cy = Math.sin(an) * 5, d = Math.hypot(u - cx, v - cy); if (d < 2.6) { if ((Math.floor((u - cx) * 3 + 20) * 5 + Math.floor((v - cy) * 3 + 20) * 3) % 5 === 0) return H(q.fillC || '#fff8e0'); return tone(PAL.pastry, L((u - cx) / 2.6, (v - cy) / 2.6)); } }
        if (Math.hypot(u, v) < 2) return H('#5ab83a');
        return null;
      },
      friedrice(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 8.8) return null;
        const n = (Math.floor(u * 2 + 40) * 7 + Math.floor(v * 2 + 40) * 13) % 29;
        if (n === 0) return H('#5ac83a'); if (n === 7) return H('#f07a20'); if (n === 13 || n === 14) return H('#ffd84a');
        return n % 3 === 0 ? H('#fff4c8') : L(u / 9, v / 9) + 0.2 * (1 - r / 9) > 0.1 ? H('#f0dc98') : H('#d0b870');
      },
      lobster(u, v, q, L) {
        for (const s of [-1, 1]) { const d = Math.hypot(u - 6, v - s * 3.8); if (d < 2.5) return d < 0.9 ? H('#ffa078') : tone(PAL.crab, L((u - 6) / 2.5, (v - s * 3.8) / 2.5)); if (u > 2 && u < 5 && Math.abs(v - s * (1.2 + (u - 2) * 0.8)) < 0.6) return H('#c8361a'); }
        if (u > -8 && u < 4) { const w = u > 0 ? 3.4 : 2.6 - (-u) * 0.12; if (Math.abs(v) < w) { if (u < 0 && Math.floor(u + 20) % 2 === 0 && Math.abs(v) < w - 0.6) return H('#e8603a'); return tone(PAL.crab, L(u / 8, v / w)); } }
        if (u <= -8 && u > -9.6 && Math.abs(v) < 2.6) return H('#c8361a');
        if (u > 3 && u < 9.5 && Math.abs(v - Math.sign(v || 1) * (u - 3) * 0.2) < 0.25) return H('#7a1408');
        return null;
      },
      scallops(u, v, q, L) {
        for (let k = 0; k < 3; k++) { const an = k * 2.094 - 0.5, cx = Math.cos(an) * 4.4, cy = Math.sin(an) * 4.4, d = Math.hypot(u - cx, v - cy); if (d < 3.8) { if (d < 1.5) return Math.hypot(u - cx - 0.6, v - cy - 0.6) < 0.6 ? H('#f08a40') : H('#fff6e8'); if (d > 3.2) return H('#a88a6a'); return Math.floor(Math.atan2(v - cy, u - cx) * 3 + 20) % 2 ? H('#ece0cc') : H('#d8c0a0'); } }
        return null;
      },
      clams(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 9) return null;
        for (let k = 0; k < 7; k++) { const an = k * 0.898, rr = k ? 5.2 : 0, cx = Math.cos(an) * rr, cy = Math.sin(an) * rr, e = ((u - cx) / 2.2) ** 2 + ((v - cy) / 1.7) ** 2; if (e < 1) return e > 0.65 ? H('#6a5a48') : e < 0.25 ? H('#f8e8d0') : H('#e0ccb0'); }
        return (Math.floor(u * 1.4 + 20) + Math.floor(v * 1.4 + 20) * 3) % 7 === 0 ? H('#1a1410') : H('#5a3a20');
      },
      sweetsour(u, v, q, L) {
        if (Math.hypot(u, v) > 9) return null;
        for (let k = 0; k < 7; k++) { const an = k * 0.898 + 0.3, rr = k ? 4.8 : 0, cx = Math.cos(an) * rr, cy = Math.sin(an) * rr, d = Math.hypot(u - cx, v - cy); if (d < 2.2) return MV(tone(PAL.sour, L((u - cx) / 2.2, (v - cy) / 2.2)), q.fillC || '#f8822a', 0.45); }
        const n = (Math.floor(u * 0.8 + 20) * 5 + Math.floor(v * 0.8 + 20) * 3) % 9;
        return n === 0 ? H('#ffe060') : n === 4 ? H('#4ab83a') : n === 7 ? H('#e02a1a') : H('#d84a1a');
      },
      kungpao(u, v, q, L) {
        if (Math.hypot(u, v) > 9) return null;
        const gu = Math.floor((u + 20) / 2.6), gv = Math.floor((v + 20) / 2.6), n = (gu * 7 + gv * 11) % 9, fu = ((u + 20) / 2.6) % 1, fv = ((v + 20) / 2.6) % 1;
        if (fu > 0.12 && fv > 0.12 && fu < 0.88 && fv < 0.88) { if (n === 0 || n === 5) return fv < 0.5 ? H('#ff5a3a') : H('#c81a10'); if (n === 2) return H('#f0d8a0'); if (n !== 7) return fv < 0.4 ? H(q.fillC || '#d8945a') : MV(H(q.fillC || '#d8945a'), '#000000', 0.25); }
        return H('#6a2a12');
      },
      beefbroc(u, v, q, L) {
        if (Math.hypot(u, v) > 9) return null;
        for (let k = 0; k < 5; k++) { const an = k * 1.2566 + 0.6, cx = Math.cos(an) * 5, cy = Math.sin(an) * 5, d = Math.hypot(u - cx, v - cy); if (d < 2.2) return (Math.floor(u * 3 + 20) + Math.floor(v * 3 + 20)) % 3 === 0 ? H('#8ad06a') : H('#3a8a2a'); }
        const x = u * 0.7 + v * 0.7; if (Math.abs(((x + 20) % 3) - 1.5) < 1.1) return L(u / 9, v / 9) > 0.3 ? H(q.fillC || '#7a4024') : MV(H(q.fillC || '#7a4024'), '#000000', 0.4);
        return H('#2a1408');
      },
      aubergine(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 8.8) return null;
        const a = Math.atan2(v, u), k = Math.round(a / 0.785), w = Math.abs(a - k * 0.785) * r;
        if (w < 1.4 && r > 1.6) return w < 0.5 ? H('#a868c0') : L(Math.cos(a), Math.sin(a)) > 0 ? H('#6e3488') : H('#4a1e5e');
        return (Math.floor(u * 2 + 20) * 3 + Math.floor(v * 2 + 20)) % 11 === 0 ? H('#5ac83a') : H('#8a2a14');
      },
      teaeggs(u, v, q, L) {
        for (let k = 0; k < Math.max(2, Math.min(4, q.left)); k++) { const an = k * 1.571 + 0.3, cx = Math.cos(an) * 4.4, cy = Math.sin(an) * 4.4, e = ((u - cx) / 3) ** 2 + ((v - cy) / 2.3) ** 2; if (e < 1) { const cen = q.mod === 'Century', sal = q.mod === 'Salted Duck'; if (e < 0.25) return cen ? H('#2a3a24') : sal ? H('#f86a18') : H('#f0b828'); if (sal) return H('#f4f0e8'); return Math.sin((u - cx) * 3 + Math.sin((v - cy) * 4) * 1.4) > 0.75 ? (cen ? H('#6a4a14') : H('#6a3a1a')) : cen ? H('#3a2a14') : H('#d8b088'); } }
        return null;
      },
      cucumber(u, v, q, L) {
        if (Math.hypot(u, v) > 8.6) return null;
        // round 3: six chubby smacked chunks round one in the middle (pale flesh, a dark green skin on top), not a checkerboard
        for (let k = 0; k < 7; k++) { const an = k * 1.0472 + 0.3, rr = k ? 5.2 : 0, du = u - Math.cos(an) * rr, dv = v - Math.sin(an) * rr;
          if (Math.abs(du) + Math.abs(dv) * 0.8 < 2.9 && Math.hypot(du, dv) < 2.5) return dv < -1.1 ? H('#4a9a3a') : H('#d0ecb0'); }
        return null;
      },
      mushrooms(u, v, q, L) {
        for (let k = 0; k < 7; k++) { const an = k * 0.898, rr = k ? 5 : 0, cx = Math.cos(an) * rr, cy = Math.sin(an) * rr, d = Math.hypot(u - cx, v - cy); if (d < 2.4) { if (Math.abs(u - cx) < 0.3 || Math.abs(v - cy) < 0.3) return H('#c8a070'); return tone(PAL.shiitake, L((u - cx) / 2.4, (v - cy) / 2.4)); } }
        return Math.hypot(u, v) < 8.6 ? H('#3a2410') : null;
      },
      abalone(u, v, q, L) {
        if (Math.hypot(u, v) > 9) return null;
        for (let k = 0; k < 3; k++) { const an = k * 2.094 + 0.4, cx = Math.cos(an) * 3.8, cy = Math.sin(an) * 3.8, e = ((u - cx) / 3.2) ** 2 + ((v - cy) / 2.5) ** 2; if (e < 1) { if (Math.abs(e - 0.45) < 0.07) return H('#3a3424'); return tone(PAL.abalone, L((u - cx) / 3.2, (v - cy) / 2.5) + 0.2); } }
        return Math.abs(Math.sin(Math.atan2(v, u) * 5)) > 0.3 ? H('#2e7a2a') : H('#1e5a1e');
      },
      birdnest(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 7.6) return null;
        if (r > 6.4) return L(u / r, v / r) > 0 ? H('#ffffff') : H('#b8c0d4');
        if ((Math.floor(u * 2 + 20) * 7 + Math.floor(v * 2 + 20) * 3) % 23 === 0) return H('#e02a1a');
        return Math.sin(u * 2.2 + Math.sin(v * 1.7) * 2) > 0.4 ? H('#fffaf0') : H('#e8dcc0');
      },
      pig(u, v, q, L) {
        if (Math.hypot(u, v) > 9.6) return Math.hypot(u, v) < 10 ? H('#2e7a2a') : null;
        for (const s of [-1, 1]) if (Math.abs(u - 3.4) + Math.abs(v - s * 3.6) < 1.6) return H('#7a2e0e');
        const e = (u / 7.6) ** 2 + (v / 4.6) ** 2;
        if (e > 1) { if (u > 6.4 && u < 8.6 && Math.abs(v) < 1.4) return H('#c8703a'); return Math.abs(Math.sin(Math.atan2(v, u) * 6)) > 0.2 ? H('#3a8a2a') : H('#1e5a1e'); }
        for (const s of [-1, 1]) if (Math.hypot(u - 5.2, v - s * 1.6) < 0.7) return H('#e01a2a');
        return tone(PAL.bird, L(u / 7.6, v / 4.6) + 0.25 + (e < 0.3 ? 0.2 : 0));
      },
      peaches(u, v, q, L) {
        for (let k = 0; k < Math.max(2, Math.min(4, q.left)); k++) { const an = k * 1.571 + 0.8, cx = Math.cos(an) * 4.4, cy = Math.sin(an) * 4.4, du = u - cx, dv = v - cy, d = Math.hypot(du, dv * 1.1) - Math.max(0, -dv) * 0.25; if (d < 3) { if (Math.abs(du) < 0.25 && dv < -0.8) return H('#e8a0a8'); return dv < -1 ? (L(du / 3, dv / 3) > 0.2 ? H('#ff9aaa') : H('#e85a7a')) : L(du / 3, dv / 3) > 0.3 ? H('#ffffff') : H('#f4ece0'); } if (Math.hypot(du - 2.2, dv - 2) < 1) return H('#3a9a3a'); }
        return null;
      },
      mooncakes(u, v, q, L) {
        for (let k = 0; k < 3; k++) { const an = k * 2.094 + 0.5, cx = Math.cos(an) * 4.3, cy = Math.sin(an) * 4.3, d = Math.hypot(u - cx, v - cy); if (d < 3.4) { if (k === 0 && v - cy > 0) return d < 1.4 && q.mod === 'Salted-Yolk' ? H('#f8a818') : H(q.fillC || '#a87a3a'); if (d > 3 || Math.abs(d - 1.8) < 0.25) return H('#7a4a18'); return tone(PAL.pastry, L((u - cx) / 3.4, (v - cy) / 3.4) - 0.2); } }
        return null;
      },
      lychees(u, v, q, L) {
        for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.2, rr = k ? 5 : 0, cx = Math.cos(an) * rr, cy = Math.sin(an) * rr, d = Math.hypot(u - cx, v - cy); if (d < 2) { if (k === 0) return L(u - cx, v - cy) > 0.3 ? H('#ffffff') : H('#ece8e0'); if ((Math.floor((u - cx) * 3 + 20) + Math.floor((v - cy) * 3 + 20)) % 3 === 0) return H('#7a1018'); return tone(PAL.lychee, L((u - cx) / 2, (v - cy) / 2)); } }
        return null;
      },
      mango(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 6.4) return null;
        if (Math.abs(Math.sin(u * 0.9 + 1) * 2.2 - v) < 0.6 && r < 5.8) return H('#fff8ec');
        if (Math.hypot(u + 1.5, v + 3) < 1.2) return H('#3aa83a');
        return MV(tone(PAL.mango, L(u / 6.4, v / 6.4) + 0.3 * (1 - r / 6.4)), q.fillC || '#f8b840', 0.6);
      },
      melon(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 8.8) return null; const a = Math.atan2(v, u), k = Math.round(a / 1.0472), w = Math.abs(a - k * 1.0472) * r;
        if (w > 2.4 * r / 8.8 + 0.3 || r < 2) return null;
        if (r > 7.6) return H('#2a7a2a'); if (r > 7) return H('#c8f0a0');
        return (Math.floor(r * 2) + k) % 5 === 0 && w < 0.5 ? H('#1a1410') : L(Math.cos(a), Math.sin(a)) > 0.2 ? H('#ff6a6a') : H('#e0303a');
      },
      oranges(u, v, q, L) {
        const r = Math.hypot(u, v); if (r > 8.8 || r < 2.4) return null; const a = Math.atan2(v, u), k = Math.round(a / 0.898), w = Math.abs(a - k * 0.898) * r;
        if (w > 2.2) return null; if (w > 1.7 || r > 8) return H('#e8701a');
        return (Math.floor(r * 1.5) % 2) ? H('#ffb040') : H('#f89020');
      },
      gailan(u, v, q, L) {
        if (Math.hypot(u, v) > 9) return null;
        const x = u * 0.8 - v * 0.6, y = u * 0.6 + v * 0.8, fy = ((y + 20) / 3) % 1;
        if (Math.abs(fy - 0.5) < 0.2 && x > -6 && x < 3) return H('#a8d878');
        if (x >= 2 && Math.abs(fy - 0.5) < 0.5) return L(u / 9, v / 9) > 0.2 ? H('#3a8a2a') : H('#1e5a1e');
        return (Math.floor(u * 2 + 20) + Math.floor(v * 2 + 20) * 5) % 9 === 0 ? H('#7a4a24') : H('#4a2a12');
      },
      squid(u, v, q, L) {
        for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.4, rr = k ? 5.2 : 0, cx = Math.cos(an) * rr, cy = Math.sin(an) * rr, d = Math.hypot(u - cx, v - cy); if (d < 2.2) { if (d < 0.9) return null; return (Math.floor(u * 3 + 20) * 3 + Math.floor(v * 3 + 20)) % 11 === 0 ? H('#e02a1a') : MV(tone(PAL.squid, L((u - cx) / 2.2, (v - cy) / 2.2)), q.fillC || '#f4d8a0', 0.4); } }
        return null;
      },
      whitecut(u, v, q, L) {
        if (Math.hypot(u + 5.5, v + 5) < 2.2) return Math.hypot(u + 5.5, v + 5) > 1.6 ? H('#f4f6fa') : H('#5ac83a');
        for (let k = 0; k < 5; k++) { const x = u - (k - 2) * 3.1 - 1.4, y = v - 1.5; if (Math.abs(x) < 1.4 && Math.abs(y) < 4.4) return y < -3.4 ? (q.mod === 'Soy Sauce' ? H('#6a3410') : H('#f8d870')) : L(x, y / 4) > 0.2 ? H(q.fillC || '#fff8e8') : MV(H(q.fillC || '#fff8e8'), '#a08050', 0.25); }
        return null;
      },
      greenbeans(u, v, q, L) {
        if (Math.hypot(u, v) > 9) return null;
        for (let k = 0; k < 9; k++) { const a = k * 0.7, cx = Math.cos(k * 2.4) * 3.5, cy = Math.sin(k * 2.4) * 3.5, x = (u - cx) * Math.cos(a) + (v - cy) * Math.sin(a), y = -(u - cx) * Math.sin(a) + (v - cy) * Math.cos(a); if (Math.abs(x) < 4.2 && Math.abs(y) < 0.7) return (Math.floor(x * 2 + 20) % 3 === 0) ? H('#2a5a1e') : y < 0 ? H('#8ad06a') : H('#4a9a3a'); }
        return (Math.floor(u * 2 + 20) * 3 + Math.floor(v * 2 + 20)) % 13 === 0 ? H('#e02a1a') : null;
      },
      porkbelly(u, v, q, L) {
        for (let k = 0; k < 4; k++) { const cx = (k % 2 - 0.5) * 6.2, cy = (Math.floor(k / 2) - 0.5) * 6.2; if (Math.abs(u - cx) < 2.8 && Math.abs(v - cy) < 2.8) { const y = v - cy; if (y < -2) return H('#e8a060'); if (Math.abs(y + 0.4) < 0.4 || Math.abs(y - 1.4) < 0.4) return H('#f4d8b8'); return L((u - cx) / 3, y / 3) > 0.3 ? H('#a8401e') : H('#6a1a0a'); } }
        return Math.hypot(u, v) < 9 ? H('#4a1408') : null;
      },
      parcel(u, v, q, L) {
        const x = u * 0.707 + v * 0.707, y = -u * 0.707 + v * 0.707;
        if (q.fillC && Math.abs(x) < 2.4 && Math.abs(y) < 2.4) return (Math.floor(u * 2 + 9) + Math.floor(v * 2 + 9)) % 3 === 0 ? H('#fffaf0') : H(q.fillC);
        if (Math.abs(x) < 6.2 && Math.abs(y) < 6.2) { if (Math.abs(x) < 0.4 || Math.abs(y) < 0.4) return H('#d8b878'); if (Math.abs(x - y) < 0.3 || Math.abs(x + y) < 0.3) return H('#2a5a1e'); return L(x / 6, y / 6) > 0.2 ? H('#6aa848') : H('#3a7a2a'); }
        return null;
      },
      turnipcake(u, v, q, L) {
        for (let k = 0; k < Math.max(2, Math.min(4, q.left)); k++) { const cx = (k % 2 - 0.5) * 6, cy = (Math.floor(k / 2) - 0.5) * 6; if (Math.abs(u - cx) < 2.6 && Math.abs(v - cy) < 2.6) { if (Math.abs(u - cx) > 2 || Math.abs(v - cy) > 2) return H('#c8862a'); return (Math.floor(u * 2 + 20) + Math.floor(v * 2 + 20) * 3) % 7 === 0 ? H('#b88a5a') : H(q.fillC || '#f4e2b0'); } }
        return null;
      },
    };

    let DSV = 0;   // the last dishCol pixel was the dish's bed (a leaf, ice, a steamer), not the food: each is cleaned on its own
    const dishCol = (q, U, V, L, t) => {
      let col = SH[q.kind](U, V, q, L, t); DSV = 0;
      if (!col && q.sv) { DSV = 1; const r = Math.hypot(U, V), a = Math.atan2(V, U); if (r < 9.9) {
        if (q.sv === 'on a Lotus Leaf') return Math.abs(Math.sin(a * 6)) < 0.08 ? H('#a8d878') : r > 9.2 ? H('#2a6a2a') : H('#4a9a3a');
        if (q.sv === 'on a Banana Leaf') return Math.abs(V - U * 0.3) < 0.4 ? H('#c8e090') : (Math.floor((U * 0.95 + V * 0.3) + 20) % 2) ? H('#5aa83a') : H('#3a8a2a');
        if (q.sv === 'in a Clay Pot') return r > 8.4 ? (L(U / r, V / r) > 0 ? H('#c8703a') : H('#7a3a18')) : H('#4a2410');
        if (q.sv === 'in a Bamboo Steamer') return r > 8.2 ? (Math.floor((a + 7) * 9) % 2 ? H('#c8945a') : H('#8a5a24')) : H('#e0d0a0');
        if (q.sv === 'on a Bed of Lettuce') return Math.sin(a * 9 + r) > 0 ? H('#a8e080') : H('#6ab84a');
        if (q.sv === 'on Crushed Ice') return (Math.floor(U * 2 + 30) * 7 + Math.floor(V * 2 + 30) * 3) % 5 === 0 ? H('#ffffff') : H('#d8ecf8');
      } }
      if (!col || !q.gc) return col;
      if (q.gc === 'gloss') return L(U / 10, V / 10) > 0.42 ? MV(col, '#fffaf0', 0.45) : col;   // a glaze that shines on its lit side
      if (q.gc === 'dark') return MV(col, '#6a2a1a', 0.28);
      const gu = (U + 30) / 3, gv = (V + 30) / 3, n = (Math.floor(gu) * 7 + Math.floor(gv) * 13) % 11, fu = gu % 1, fv = gv % 1;
      return (n === 0 || n === 6 || n === 3) && Math.abs(fu - 0.5) < 0.33 && Math.abs(fv - 0.5) < 0.33 ? H(q.gc) : col;   // chunky bits of the garnish
    };
    // a cleared plate is never bare: what the last course left (art only; it is still 'Scraped clean' to the table):
    // a fish's bones in its sauce, prawn shells on lettuce, sticky rice on its lotus leaf, rib bones in the glaze,
    // a carved garnish in chilli oil, or fruit peel on a banana leaf. (U, V) in plate units, -10..10
    const SCRAPS = ['bones', 'shells', 'rice', 'ribs', 'garnish', 'peel'];
    const SCR0 = parseInt(c.hash.slice(24, 26), 16) || 0;
    const hsh = (a, b) => { let z = Math.imul(a * 73856093 ^ b * 19349663, 0x9e3779b1); z ^= z >>> 15; return (z >>> 0) % 97; };
    const scrapCol = (kind, U, V, l, sd) => {
      const r = Math.hypot(U, V), a = Math.atan2(V, U), gi = Math.floor(U * 1.4 + 40), gj = Math.floor(V * 1.4 + 40), n = hsh(gi + sd, gj);
      const wob = 7.4 + Math.sin(a * 5 + sd) * 0.7 + Math.sin(a * 3 - sd) * 0.5;
      if (kind === 'bones') {
        if (Math.abs(V) < 0.55 && U > -6 && U < 4.5) return H('#f4eedc');
        if (U > -5.5 && U < 4 && Math.abs(Math.abs(V) - 1.8 + Math.abs(((U + 20) % 1.5) - 0.75) * 0.6) < 0.35 && Math.abs(V) < 3) return H('#e8dcc4');
        if (U <= -6 && U > -9 && Math.abs(V) < (-U - 5.6) * 0.9) return H(Math.abs(V) % 1.4 < 0.45 ? '#9a8a72' : '#c8b898');
        if (U >= 4.5 && (U - 4.5) ** 2 / 9 + V * V / 6 < 1) return Math.hypot(U - 6, V + 0.6) < 0.7 ? H('#141414') : tone(PAL.fishS, l);
        if (r < wob) return n < 5 ? H('#5ab83a') : n < 8 ? H('#f8e8a0') : l > 0.4 && n < 30 ? H('#a86a2a') : H('#7a4a1a');
        return null;
      }
      if (kind === 'shells') {
        for (let k = 0; k < 5; k++) { const an = sd * 0.7 + k * 1.3, rr = 2.2 + (k % 3) * 1.6, px = Math.cos(an) * rr, py = Math.sin(an) * rr, du = U - px, dv = V - py, d = Math.hypot(du, dv);
          if (d < 1.9) { const seg = Math.floor((Math.atan2(dv, du) + an + 7) * 1.6) % 2; return d < 0.7 ? H('#ffc8a0') : seg ? H('#f0703a') : H('#c8401e'); } }
        if (r < wob + 0.6) { const vein = Math.abs(Math.sin(a * 6 + r * 0.3)) < 0.1; return vein ? H('#d8f0b0') : Math.sin(r * 1.3 + a * 2) > 0.3 ? H('#8ad05a') : H('#5aa83a'); }
        return null;
      }
      if (kind === 'rice') {
        if ((U + 1) ** 2 / 14 + (V - 0.5) ** 2 / 8 < 1 + Math.sin(a * 7) * 0.12) return n < 14 ? H('#fffaf0') : n < 18 ? H('#a8282a') : l > 0.3 ? H('#f4e8cc') : H('#e0d0a8');
        if (r < wob + 0.8) { if (n < 3) return H('#fffaf0'); return Math.abs(Math.sin(a * 8)) < 0.13 || r < 0.6 ? H('#a8c878') : r > wob - 0.4 ? H('#2a5a24') : H(l > 0.3 ? '#4a8a3a' : '#3a7a30'); }
        return null;
      }
      if (kind === 'ribs') {
        for (let k = 0; k < 3; k++) { const an = sd + k * 2.1, ca = Math.cos(an), sa = Math.sin(an), cx = Math.cos(an + 1.2) * 2.6, cy = Math.sin(an + 1.2) * 2.6, pu = (U - cx) * ca + (V - cy) * sa, pv = -(U - cx) * sa + (V - cy) * ca;
          if (Math.abs(pu) < 3.6 && Math.abs(pv) < 0.75) return pv < 0 ? H('#fff4e0') : H('#e0d0b0');
          if (Math.abs(Math.abs(pu) - 3.8) < 1 && Math.abs(pv) < 1.1) return H('#f8ecd0'); }
        if (r < wob) return n < 6 ? H('#fff6e0') : n < 9 ? H('#5ac83a') : l > 0.5 && n < 40 ? H('#d8622a') : H(n % 3 ? '#8a2e0e' : '#6a200a');
        return null;
      }
      if (kind === 'garnish') {
        const fu = U - 1.2, fv = V + 0.8, fr = Math.hypot(fu, fv), fa = Math.atan2(fv, fu);
        if (fr < 3.2 + Math.cos(fa * 5) * 0.9) return fr < 1 ? H('#ffd040') : Math.cos(fa * 5) > 0.6 ? H('#ff9a3a') : H('#f0701a');
        for (let k = 0; k < 3; k++) { const px = -4 + k * 2.2, py = 3 + (k % 2) * 1.2, d = Math.hypot(U - px, V - py); if (d < 1.9) return d < 1.3 ? (d < 0.4 ? H('#d8ecb0') : H('#c8e8a0')) : H('#2a7a2a'); }
        if (r < wob) return n < 4 ? H('#e02a1a') : n < 6 ? H('#5ac83a') : (l > 0.4 && n < 40) ? H('#f0602a') : H(n % 2 ? '#c8301a' : '#a8240e');
        return null;
      }
      // peel: wedges of orange peel and lychee shells on a banana leaf
      for (let k = 0; k < 4; k++) { const an = sd + k * 1.57, px = Math.cos(an) * 3.8, py = Math.sin(an) * 3.8, du = U - px, dv = V - py, d = Math.hypot(du, dv);
        if (k % 2 === 0 && d < 2.6 && Math.abs(du * Math.cos(an) + dv * Math.sin(an)) < 1.1) return d > 2 ? H('#e8701a') : H('#fff0c8');
        if (k % 2 && d < 1.8) return (Math.floor(du * 3 + 20) + Math.floor(dv * 3 + 20)) % 2 ? H('#c8202a') : H('#8a1018'); }
      if (Math.abs(U) < 8 && Math.abs(V) < 6.4 - (U * U) * 0.06) return Math.abs(V) < 0.35 ? H('#c8e890') : (Math.floor(U * 1.6 + 40) % 3 === 0 ? H('#3a9a3a') : H('#4ab84a'));
      return null;
    };
    // ---------------- drawing ----------------
    const art = document.createElement('canvas'); art.width = art.height = G;
    const g = art.getContext('2d', { alpha: false });
    const img = g.createImageData(G, G), MAINB = new Uint32Array(img.data.buffer);
    let buf = MAINB;   // sprites are drawn with the same tools into a scratch grid (buf swapped), then cut out
    const bp1 = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = v; };
    // a pixel of the hero, scaled: it covers the real pixels whose centres fall in it (one or two each way)
    const bp = (x, y, v) => { if (HS === 1) return bp1(x, y, v); x = Math.round(x); y = Math.round(y); const X0 = Math.ceil(tX(x) - 0.5), X1 = Math.ceil(tX(x + 1) - 0.5), Y0 = Math.ceil(tY(y) - 0.5), Y1 = Math.ceil(tY(y + 1) - 0.5); for (let Y = Y0; Y < Y1; Y++) for (let X = X0; X < X1; X++) bp1(X, Y, v); };
    const shadeC = new Map(), AMBK = hx(AMBD), RIMD = pk(mix(hx(GLAZE[2]), AMBK, 0.62));   // a plate's dark edge: its glaze sunk toward the room's shadow, not grey
    const shade = (v, u) => { const k = v * 4 + u; let r = shadeC.get(k); if (r === undefined) { r = pk(mix(up(v), AMBK, u * 0.12)); if (shadeC.size < 8000) shadeC.set(k, r); } return r; };
    // ---------------- the cute pass: outlines in a darker, richer shade of the thing's own colour (never black),
    // shapes cut from masks so every edge and rim is a clean one-pixel step ----------------
    const DKC = new Map();
    const darkOf = v => {
      let o = DKC.get(v); if (o !== undefined) return o;
      const r = (v & 255) / 255, g2 = ((v >>> 8) & 255) / 255, b = ((v >>> 16) & 255) / 255, mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), l = (mx + mn) / 2, d = mx - mn;
      let h = 0.72, s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
      if (d > 0) h = (mx === r ? ((g2 - b) / d + 6) % 6 : mx === g2 ? (b - r) / d + 2 : (r - g2) / d + 4) / 6;
      if (s < 0.14 || d < 0.05) { h = 0.74; s = 0.32; } else s = Math.min(0.78, Math.max(0.42, s * 1.1));   // greys and whites take a lilac outline
      const L2 = Math.max(0.17, Math.min(0.3, l * 0.42)), q2 = L2 < 0.5 ? L2 * (1 + s) : L2 + s - L2 * s, p2 = 2 * L2 - q2;
      const f = t2 => { t2 = (t2 + 1) % 1; return t2 < 1 / 6 ? p2 + (q2 - p2) * 6 * t2 : t2 < 0.5 ? q2 : t2 < 2 / 3 ? p2 + (q2 - p2) * (2 / 3 - t2) * 6 : p2; };
      o = pk(softQ([f(h + 1 / 3), f(h), f(h - 1 / 3)].map(z => Math.round(z * 255))));
      if (DKC.size < 4000) DKC.set(v, o); return o;
    };
    // a filled shape from a mask test, painted by each pixel's depth from its own edge (1 = the edge pixel, 2 the next,
    // up to 7) and 0 for the pixels just outside it (its outer outline): paint returns a colour or 0
    const DM = new Uint8Array(N);
    function shape(x0, y0, x1, y1, inside, paint) {
      x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1); x1 = Math.min(G - 2, Math.ceil(x1) + 1); y1 = Math.min(G - 2, Math.ceil(y1) + 1);
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) DM[y * G + x] = x >= x0 && x <= x1 && y >= y0 && y <= y1 && inside(x, y) ? 99 : 0;
      for (let d = 1; d <= 7; d++) { let any = false; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * G + x; if (DM[i] === 99 && (DM[i - 1] === d - 1 || DM[i + 1] === d - 1 || DM[i - G] === d - 1 || DM[i + G] === d - 1)) { DM[i] = d; any = true; } } if (!any) break; }
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * G + x; let d = DM[i];
        if (d === 0) { if (!(DM[i - 1] || DM[i + 1] || DM[i - G] || DM[i + G])) continue; } else if (d === 99) d = 8;
        const c2 = paint(x, y, d); if (c2) buf[i] = c2;
      }
    }
    // an ellipse test round an integer centre: symmetric, no lone pixels at its ends
    const inOval = (cx, cy, rx, ry) => (x, y) => { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; return u * u + v * v <= 1; };
    // a calm surface: a lone pixel (no same-colour side neighbour) takes the commonest colour round it
    function calm(B, M, x0, y0, x1, y1) {
      for (let pass = 0; pass < 2; pass++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * G + x; if (!M[i]) continue; const v = B[i];
        if (B[i - 1] === v || B[i + 1] === v || B[i - G] === v || B[i + G] === v) continue;
        let best = 0, bn = 0; const nb = [i - 1, i + 1, i - G, i + G, i - G - 1, i - G + 1, i + G - 1, i + G + 1];
        for (const j of nb) { if (!M[j]) continue; let n = 0; for (const k of nb) if (M[k] && B[k] === B[j]) n++; if (n > bn) { bn = n; best = B[j]; } }
        if (best && bn >= 2) B[i] = best;
      }
    }
    // ---------------- the critters' faces (pass 3: faces only on animals, never on the food, bowls, lamp or lanterns): each
    // drawn as pixel art at every size (1: 14-23 px, 0: smaller), in its own eye colour and cheeks, dealt per critter on the
    // art stream, mostly plain dots or shut eyes. Faces blink (eyes shut ~3 frames) ----------------
    const BLINK = (() => { const b = []; let at = 1.2 + hq(18) * 2; while (at < 400) { b.push(at); at += 2.6 + ((b.length * 7919 + Math.floor(hq(19) * 97)) % 23) / 10; } return b; })();
    const blinking = t => { for (const b of BLINK) { if (b > t) return false; if (t - b < 0.1) return true; } return false; };
    let FMASK = null;   // pixels a face hides behind
    const TONG = H('#ff7a9a'), WHT = H('#ffffff'), HEARTC = H('#f4507e'), STARC = H('#ffe27a'), SWEAT = H('#8ccaf4');
    const pat = (x0, y0, rows, col) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') bp1(x0 + i, y0 + j, col); });
    // eyes: the left eye's box, rows from y-1 (size 2 five wide from x-7, size 1 four wide from x-5, size 0 four wide from
    // x-4); the right eye's box mirrors it (from x+3, x+2, x+1). # eye colour, w catch-light, i iris, p heart, y star
    const EY = {
      dot: [['.....', '.w##.', '.w##.', '.###.', '.##w.'], ['....', '.w#.', '.##.', '.##.'], ['....', '.w#.', '.##.']],
      shut: [['.....', '.....', '.....', '.###.', '.....'], ['....', '....', '.##.', '....'], ['....', '....', '.##.']],
      arch: [['.....', '.....', '.###.', '#...#', '.....'], ['....', '....', '.##.', '#..#'], ['....', '.##.', '#..#']],
      smile: [['.....', '.....', '#...#', '.###.', '.....'], ['....', '....', '#..#', '.##.'], ['....', '#..#', '.##.']],
      line: [['.....', '.....', '.....', '#####', '.....'], ['....', '....', '....', '####'], ['....', '....', '.##.']],
      low: [['.....', '.....', '.###.', '.....', '.....'], ['....', '....', '.##.', '....'], ['....', '.##.', '....']],
      anime: [['.##..', '#ww#.', '####.', '#iw#.', '.ii..'], ['.##.', '.w#.', '.#i.', '.ii.'], ['.##.', '.w#.', '.ii.']],
      animeR: [['..##.', '.#ww#', '.####', '.#iw#', '..ii.'], ['.##.', '.w#.', '.#i.', '.ii.'], ['.##.', '.w#.', '.ii.']],
      star: [['..#..', '.#y#.', '#ywy#', '.#y#.', '..#..'], ['....', '.#..', '#y#.', '.#..'], ['.#..', '#y#.', '.#..']],
      heart: [['.p.p.', 'pwppp', 'ppppp', '.ppp.', '..p..'], ['....', 'p.p.', 'ppp.', '.p..'], ['....', 'p.p.', '.p..']],
      round: [['.###.', '#ww##', '#w###', '#####', '.###.'], ['.##.', '#w##', '####', '.##.'], ['.##.', '#w##', '.##.']],
      squee: [['##...', '..#..', '...##', '..#..', '##...'], ['....', '##..', '..##', '##..'], ['##..', '..##', '##..']],
      glance: [['.....', '..w##', '..w##', '..###', '..###'], ['....', '..w#', '..##', '..##'], ['....', '..w#', '..##']],
      swirl: [['.###.', '#...#', '#.#.#', '#..#.', '.##..'], ['.##.', '#..#', '#.##', '.#..'], ['.##.', '#.##', '.##.']],
    };
    // mouths, centred under the eyes (from y+4, y+3, y+2); t the tongue
    const MO = {
      u: [['#...#', '.###.'], ['#.#', '.#.'], ['#.#', '.#.']],
      v: [['#.#', '.#.'], ['#.#', '.#.'], ['#.#', '.#.']],
      w: [['#.#.#', '.#.#.'], ['#.#.#', '.#.#.'], ['#.#.#', '.#.#.']],
      o: [['.#.', '#.#', '.#.'], ['.#.', '#.#', '.#.'], ['.#.', '#.#', '.#.']],
      D: [['#####', '#ttt#', '.###.'], ['###', '#t#', '.#.'], ['###', '.t.']],
      grin: [['#####', '.#t#.'], ['###', '.t.'], ['###']],
      flat: [['.###.'], ['###'], ['###']],
      wob: [['.#.#.', '#.#.#'], ['.#.#.', '#.#.#'], ['.#.', '#.#']],
      blep: [['.###.', '..tt.'], ['###', '..t'], ['###', '..t']],
      three: [['.....#.', '....#.#', '.....#.'], ['...#.', '..#.#', '...#.'], ['...#.', '..#.#', '...#.']],
    };
    // the sixteen resting faces (and the reactions): e eyes, er the right eye if it differs, m mirror the right eye, mo mouth,
    // br brows, ck cheeks, fx a little motif of its own, bl it blinks
    const FK = {
      dot: { e: 'dot', mo: 'u', bl: 1 }, happy: { e: 'arch', m: 1, mo: 'grin' }, anime: { e: 'anime', er: 'animeR', mo: 'v', bl: 1 },
      star: { e: 'star', m: 1, mo: 'D' }, heart: { e: 'heart', m: 1, mo: 'u' }, wink: { e: 'dot', er: 'arch', mo: 'blep', bl: 0 },
      sleepy: { e: 'line', m: 1, mo: 'o', fx: 'z' }, cat: { e: 'dot', mo: 'w', bl: 1 }, grin: { e: 'dot', mo: 'D', bl: 1 },
      oh: { e: 'round', mo: 'o', br: 'up', bl: 1 }, determined: { e: 'dot', mo: 'flat', br: 'in', bl: 1 }, squee: { e: 'squee', m: 1, mo: 'D' },
      shy: { e: 'glance', mo: 'wob', br: 'worry', ck: 'heavy', fx: 'sweat', bl: 1 }, content: { e: 'smile', m: 1, mo: 'u', ck: 'heavy' },
      blep: { e: 'dot', mo: 'blep', bl: 1 }, whistle: { e: 'low', m: 1, mo: 'three', fx: 'note' },
      dizzy: { e: 'swirl', m: 1, mo: 'wob' }, osm: { e: 'dot', mo: 'o', bl: 1 },
    };
    // at the small size only what reads there: dot, ^^, sleepy, wink, o, > <, u u (the rest fold into the nearest of those)
    const SMALLK = { anime: 'dot', star: 'happy', heart: 'happy', cat: 'dot', grin: 'happy', determined: 'squee', shy: 'dot', blep: 'wink', whistle: 'sleepy', oh: 'osm', dizzy: 'squee', squee: 'squee', content: 'content' };
    const smallK = k => SMALLK[k] || (FK[k] ? k : 'dot');
    // brows (left; the right mirrors it), rows y-4 and y-3 (size 2) or y-3 and y-2 (size 1)
    const BR = { soft: [['.....', '.###.'], ['....', '.##.']], up: [['.###.', '#...#'], ['.##.', '#..#']], in: [['##...', '..##.'], ['#...', '.##.']], worry: [['..##.', '##...'], ['.##.', '#...']] };
    // cheeks (left box from x-10 / x-7 / x-5; the right mirrors it): soft ovals, a heavy blush, little hearts, freckles, three lines
    const CHK = {
      oval: [['..###', '..###'], ['.##'], ['##']], heavy: [['.####', '.####'], ['###'], ['##']], heart: [['.#.#.', '.###.', '..#..'], ['#.#', '.#.'], ['##']],
      freckle: [['.#.#.', '..#..'], ['.##'], ['##']], lines: [['..#.#', '.#.#.'], ['..#', '.#.'], ['##']],
    };
    const CKC = { oval: '#ff9cbc', heavy: '#ff92b4', heart: '#ff7aa8', freckle: '#e8907c', lines: '#f47aa4' };
    const MOTIF = {
      z: ['###', '..#', '.#.', '#..', '###'], note: ['..##', '..#.', '..#.', '.##.', '.##.'], sweat: ['.b.', 'bwb', 'bbb', '.b.'],
      heart: ['.#.#.', '#####', '.###.', '..#..'], star: ['..#..', '.###.', '#####', '.#.#.'], petal: ['##.', '.##'], bubble: ['.##.', '#..#', '#..#', '.##.'],
    };
    const motif = (k, x, y, col) => { const P2 = MOTIF[k]; P2.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === '.') continue; bp1(x + i, y + j, ch === 'w' ? WHT : ch === 'b' ? SWEAT : col); } }); };
    function face(x, y, sz, t, under, ex, P) {
      x = Math.round(x); y = Math.round(y); ex = ex || null;
      // eyes in the face's own colour; on a mid-dark body the outline shade of that body, so they read
      const ul = under ? 0.3 * (under & 255) + 0.59 * ((under >>> 8) & 255) + 0.11 * ((under >>> 16) & 255) : 255;
      const E = under && ul < 175 ? darkOf(under) : H(P.eye), s = sz >= 2 ? 0 : sz === 1 ? 1 : 2;
      const k0 = ex ? (ex === 'happy' ? P.rh : ex === 'wow' ? P.rw : ex) : P.k, k = s === 2 ? smallK(k0) : k0, F = FK[k] || FK.dot;
      const shut = F.bl && blinking(t);
      const col = ch => ch === '#' ? E : ch === 'w' ? WHT : ch === 'i' ? H(P.iris) : ch === 'p' ? HEARTC : ch === 'y' ? STARC : ch === 't' ? TONG : ch === 'b' ? SWEAT : 0;
      const put = (x0, y0, rows, mir, c0) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = mir ? r[r.length - 1 - i] : r[i]; if (ch === '.') continue; const X = x0 + i, Y = y0 + j; if (FMASK && X >= 0 && Y >= 0 && X < G && Y < G && FMASK[Y * G + X]) continue; bp1(X, Y, c0 || col(ch)); } });
      const el = EY[shut ? 'shut' : F.e][s], er = EY[shut ? 'shut' : F.er || F.e][s];
      put(x + [-7, -5, -4][s], y - 1, el, false); put(x + [3, 2, 1][s], y - 1, er, shut || !!F.m);
      const cs = F.ck || P.ck;
      if (cs && cs !== 'none') { const cp = CHK[cs][s], cc = H(CKC[cs]); put(x + [-10, -7, -5][s], y + [4, 3, 2][s], cp, false, cc); put(x + [6, 5, 4][s], y + [4, 3, 2][s], cp, true, cc); }
      const br = F.br || (P.br ? 'soft' : null);
      if (br && s < 2) { const bp2 = BR[br][s]; put(x + [-7, -5][s], y - [4, 3][s], bp2, false); put(x + [3, 2][s], y - [4, 3][s], bp2, true); }
      if (!P.nm) { const mp = MO[F.mo][s]; put(x - (mp[0].length >> 1), y + [4, 3, 2][s], mp, false); }
      if (F.fx && !FMASK) { const bob = Math.floor(t * 1.6) % 2, fxx = x + [9, 7, 6][s], fxy = y - [6, 5, 4][s];
        if (F.fx === 'z') motif('z', fxx, fxy - bob, H('#9a86d8')); else if (F.fx === 'note') motif('note', fxx, fxy - bob, H('#9a78d8')); else motif('sweat', fxx, y - 2 + bob, SWEAT); }
    }
    const SHAPE = ST.shape, LIFT = SHAPE === 'Two-Tier' && !TOP ? 3 : 0;
    // the turntable's materials by day, candy-soft: each a ramp shade -> lit, and its trim (gold on lacquer, a light rim on stone)
    const TT = ({ 'Lucky Spin': ['#8a4a24', '#b8702e', '#d8963a', '#ffd860'], 'Lacquered Wood': ['#a8504a', '#c0625a', '#d07466', '#f8d07a'], 'Grey Marble': ['#9a98b0', '#bebcd0', '#d8d6e4', '#f4f2fa'],
      'Black Lacquer': ['#8478b4', '#968ac6', '#a89cd6', '#f4d070'], 'Rosewood': ['#9a5c4a', '#b0705a', '#c2846a', '#f4c890'], 'White Marble': ['#b4aec0', '#dcd6de', '#eee8ec', '#ffffff'], 'Green Jade': ['#3a8a6a', '#58a888', '#76c0a0', '#d4f4e0'] })[TURN] || null;
    const MARB = LANTERN_NIGHT ? null : { 'Grey Marble': ['#cac8d8', '#d6d4e2', '#e4e2ec'], 'White Marble': ['#e2dce4', '#ece6ea', '#f6f2f2'] }[TURN], MARBH = MARB && MARB.map(H);
    const RIMC = TT ? TT[3] : TURN === 'Smoked Glass' ? '#f0d8a8' : '#f4fbff', SIDEC = TT ? TT[0] : TURN === 'Smoked Glass' ? '#7a6a86' : '#9cc4dc';
    const TOUT = darkOf(H(SIDEC)), SIDEP = [MV(H(SIDEC), AMBD, 0.18), H(SIDEC), MV(H(SIDEC), '#ffffff', 0.25)];
    // the edge's distance from the middle at angle a on the turntable (it turns with it): round, twelve lotus petals, or eight sides
    const edgeR = a => SHAPE === 'Lotus' ? TR - 3.4 * (1 - Math.sqrt(Math.abs(Math.cos(a * 6)))) : SHAPE === 'Octagon' ? TR * 0.924 / Math.cos(((a % 0.7854) + 0.7854) % 0.7854 - 0.3927) : TR;
    // while the hero draws, HS scales every shape about (HOX, HOY): callbacks get the real pixel and the hero's own coordinates
    let HS = 1, HOX = 0, HOY = 0;
    const tX = x => HOX + (x - HOX) * HS, tY = y => HOY + (y - HOY) * HS, uX = X => HOX + (X + 0.5 - HOX) / HS - 0.5, uY = Y => HOY + (Y + 0.5 - HOY) / HS - 0.5;
    function ellipse(cx, cy, rx, ry, fn) { if (HS !== 1) { cx = tX(cx); cy = tY(cy); rx *= HS; ry *= HS; } const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1), y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1); for (let y = Math.max(0, y0); y <= Math.min(G - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(G - 1, x1); x++) { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, e = u * u + v * v; if (e <= 1) { const c2 = HS !== 1 ? fn(u, v, e, x, y, uX(x), uY(y)) : fn(u, v, e, x, y, x, y); if (c2) buf[y * G + x] = c2; } } }
    // the top at a point: a on the turntable, r from the middle, (wx, wy) on the table (a glass top's reflection stays put)
    const matCol = (a, r, x, y, wx, wy) => {
      if (TURN === 'Lucky Spin') {
        const aa = ((a % 6.2832) + 6.2832) % 6.2832, wi = Math.floor(aa / 0.5236), fa = aa - wi * 0.5236;
        if (fa * r < 0.6 || (0.5236 - fa) * r < 0.6) return H('#c8783a');
        if (r < 6) return H(r < 3 ? '#fff0a0' : '#f0b830');
        return H(['#ff6a6a', '#fff4dc', '#6a96ec', '#ffd04a'][wi % 4]);
      }
      if (TURN === 'Lacquered Wood') return r < 26 ? H(TT[2]) : H(TT[1]);
      const rx = Math.cos(a) * r, ry = Math.sin(a) * r;
      if (TURN === 'Black Lacquer') return r < 22 ? H(TT[2]) : wx * LX + wy * LY > 26 ? H(TT[2]) : H(TT[1]);   // a lit sheen on the far-left side
      if (TURN === 'Rosewood') { const k = Math.sin(ry * 0.5 + Math.sin(rx * 0.08) * 2.4); return k > 0.75 ? H(TT[2]) : k < -0.8 ? H(TT[0]) : H(TT[1]); }
      if (MARB) { const k = Math.sin(rx * 0.16 + ry * 0.27) + Math.sin(rx * 0.06 - ry * 0.12); return k > 1.4 ? MARBH[0] : k > 1.1 ? MARBH[1] : MARBH[2]; }
      if (TT) { const k = Math.sin(rx * 0.16 + ry * 0.27) + Math.sin(rx * 0.06 - ry * 0.12); return k > 1.4 ? H(TT[0]) : k > 1.1 ? H(TT[1]) : H(TT[2]); }   // marble and jade: soft veins
      // glass: the cloth shows through, a little bluer (or a lilac smoke); a broad streak of reflection
      // round 2: glass is a flat pale disc (no see-through tint): clear sky-pale or lilac smoke, a broad shine across it
      const st = wx * 0.7 + wy * 0.7, streak = Math.abs(st + 20) < 4 || Math.abs(st + 9) < 1.5;
      return TURN === 'Smoked Glass' ? H(streak ? '#f2eaf6' : r > TR - 9 ? '#cbbcdc' : '#d8cae6') : H(streak ? '#f8fdff' : r > TR - 9 ? '#cfe6f2' : '#e0f0f8');
    };
    const inTopT = ang => (x, y) => { const wx = x + 0.5 - CX, wy = (y + 0.5 - CY) / TILT; return Math.hypot(wx, wy) <= edgeR(Math.atan2(wy, wx) - ang); };
    let _turnAng = NaN, _turnIdx = null, _turnCol = null, _turnRimIdx = null, _turnRimA = null;
    const _rimC32 = H(RIMC), _whtC32 = H('#ffffff');
    function turntable(ang) {
      if (ang === _turnAng && _turnIdx) {
        const ti = _turnIdx, tc = _turnCol;
        for (let k = 0; k < ti.length; k++) buf[ti[k]] = tc[k];
        const ri = _turnRimIdx, ra = _turnRimA;
        for (let k = 0; k < ri.length; k++) {
          const gd = Math.abs(((ra[k] - glintA) % 6.283 + 9.425) % 6.283 - 3.1416);
          buf[ri[k]] = gd < 0.07 ? _whtC32 : _rimC32;
        }
        return;
      }
      _turnAng = ang;
      const RY = TR * TILT, SIDEH = 3, inTop = inTopT(ang);
      const tIdx = [], tCol = [], rIdx = [], rA = [];
      const oldBuf = buf, tmp = SCR; tmp.fill(0); buf = tmp;
      if (!TOP) shape(CX - TR, CY, CX + TR, CY + RY + SIDEH, (x, y) => y >= CY + SIDEH && inTop(x, y - SIDEH), (x, y, d) => d === 0 ? (inTop(x, y) ? 0 : TOUT) : d === 1 ? TOUT : SIDEP[x < CX - TR * 0.4 ? 2 : x > CX + TR * 0.5 ? 0 : 1]);
      shape(CX - TR, CY - RY, CX + TR, CY + RY, inTop, (x, y, d) => {
        if (d === 0) return TOP || y + 0.5 < CY ? TOUT : 0;
        const wx = x + 0.5 - CX, wy = (y + 0.5 - CY) / TILT, A = Math.atan2(wy, wx), a = A - ang, r = Math.hypot(wx, wy);
        if (d === 1) { rIdx.push(y * G + x); rA.push(A); const gd = Math.abs(((A - glintA) % 6.283 + 9.425) % 6.283 - 3.1416); return gd < 0.07 ? _whtC32 : _rimC32; }
        let col = matCol(a, r, x, y, wx, wy);
        if (SHAPE === 'Carved' && d >= 3 && d <= 6) { const k = Math.floor((((a % 6.2832) + 6.2832) % 6.2832) * 40 / 6.2832); col = d === 3 || d === 6 ? shade(col, 3) : k % 2 ? shade(col, 2) : MV(col, '#ffffff', 0.24); }
        else if ((SHAPE === 'Lotus' || SHAPE === 'Octagon' || TURN === 'Lacquered Wood' || TURN === 'Black Lacquer') && d === 4) col = TT && TURN !== 'Grey Marble' && TURN !== 'White Marble' && TURN !== 'Green Jade' ? H(TT[3]) : MV(col, '#ffffff', 0.3);
        return col;
      });
      buf = oldBuf;
      const y0 = Math.max(0, Math.floor(CY - RY) - 2), y1 = Math.min(G - 1, Math.ceil(CY + RY + SIDEH) + 2);
      const x0 = Math.max(0, Math.floor(CX - TR) - 2), x1 = Math.min(G - 1, Math.ceil(CX + TR) + 2);
      for (let y = y0; y <= y1; y++) { const row = y * G; for (let x = x0; x <= x1; x++) { const i = row + x, v = tmp[i]; if (v) { tIdx.push(i); tCol.push(v); buf[i] = v; } } }
      _turnIdx = Int32Array.from(tIdx); _turnCol = Uint32Array.from(tCol); _turnRimIdx = Int32Array.from(rIdx); _turnRimA = Float32Array.from(rA);
    }
    // fast oval shadow helper (bit-exact match to shade(buf[i], 3) with zero Map/Float64 boxing!)
    const _sh3R = AMBK[0] * 0.36, _sh3G = AMBK[1] * 0.36, _sh3B = AMBK[2] * 0.36;
    function shadeOval(cx, cy, rx, ry) {
      const x0 = Math.max(1, Math.floor(cx - rx) - 1), y0 = Math.max(1, Math.floor(cy - ry) - 1);
      const x1 = Math.min(G - 2, Math.ceil(cx + rx) + 1), y1 = Math.min(G - 2, Math.ceil(cy + ry) + 1);
      const invRx = 1 / rx, invRy = 1 / ry;
      let prevIn = 0, prevOut = 0;
      for (let y = y0; y <= y1; y++) {
        const v = (y + 0.5 - cy) * invRy, v2 = v * v;
        if (v2 > 1) continue;
        const row = y * G;
        for (let x = x0; x <= x1; x++) {
          const u = (x + 0.5 - cx) * invRx;
          if (u * u + v2 <= 1) {
            const c0 = buf[row + x];
            if (c0 === prevIn) { buf[row + x] = prevOut; continue; }
            const r = Math.round((c0 & 255) * 0.64 + _sh3R);
            const g2 = Math.round(((c0 >>> 8) & 255) * 0.64 + _sh3G);
            const b = Math.round(((c0 >>> 16) & 255) * 0.64 + _sh3B);
            prevIn = c0;
            buf[row + x] = prevOut = (0xff000000 | (b << 16) | (g2 << 8) | r) >>> 0;
          }
        }
      }
    }
    // the raised second tier the centrepiece stands on (cached by ang!)
    let _tierAng = NaN, _tierIdx = null, _tierCol = null;
    function tier(ang) {
      const T2 = TOP ? 16 : 21, T2Y = Math.round(T2 * TILT), cx = CX, cy = CY;
      shadeOval(cx + 1, cy + 2, T2, T2Y);
      if (ang === _tierAng && _tierIdx) {
        const ti = _tierIdx, tc = _tierCol;
        for (let k = 0; k < ti.length; k++) buf[ti[k]] = tc[k];
        return;
      }
      _tierAng = ang;
      const tIdx = [], tCol = [], oldBuf = buf, tmp = SCR; tmp.fill(0); buf = tmp;
      if (!TOP) shape(cx - T2, cy - LIFT, cx + T2, cy + T2Y, (x, y) => y >= cy - LIFT && inOval(cx, Math.min(cy, Math.max(cy - LIFT, y)), T2, T2Y)(x, y), (x, y, d) => d === 0 ? (y >= cy - LIFT ? TOUT : 0) : d === 1 ? TOUT : SIDEP[x < cx - T2 * 0.4 ? 2 : x > cx + T2 * 0.5 ? 0 : 1]);
      shape(cx - T2, cy - LIFT - T2Y, cx + T2, cy - LIFT + T2Y, inOval(cx, cy - LIFT, T2, T2Y), (x, y, d) => {
        if (d === 0) return TOP || y < cy - LIFT ? TOUT : 0;
        if (d === 1) return _rimC32;
        const wx = x + 0.5 - cx, wy = (y + 0.5 - cy + LIFT) / TILT; return matCol(Math.atan2(wy, wx) - ang, Math.hypot(wx, wy), x, y, wx, wy);
      });
      buf = oldBuf;
      const y0 = Math.max(0, Math.floor(cy - LIFT - T2Y) - 2), y1 = Math.min(G - 1, Math.ceil(cy + T2Y) + 2);
      const x0 = Math.max(0, Math.floor(cx - T2) - 2), x1 = Math.min(G - 1, Math.ceil(cx + T2) + 2);
      for (let y = y0; y <= y1; y++) { const row = y * G; for (let x = x0; x <= x1; x++) { const i = row + x, v = tmp[i]; if (v) { tIdx.push(i); tCol.push(v); buf[i] = v; } } }
      _tierIdx = Int32Array.from(tIdx); _tierCol = Uint32Array.from(tCol);
    }
    let plateTap = null;
    // ---------------- the plates: each a sprite, drawn once at its size and blitted 1:1 at whole-pixel spots as the
    // table turns (the food never rotates or resamples; it is drawn upright at the plate's own size) ----------------
    const QID = new Map(), SPR = new Map(), SCR = new Uint32Array(N), FM = new Uint8Array(N), FB = new Int8Array(N), SPC = 62;
    function cleanFood(x0, y0, x1, y1, cls, nk) {
      const cnt = new Map(); let n = 0;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * G + x; if (FM[i] === cls) { cnt.set(SCR[i], (cnt.get(SCR[i]) || 0) + 1); n++; } }
      if (!n) return;
      // round 3: two or three colours per dish (the commonest ones), everything else merged into the nearest of them
      const keep = [...cnt].sort((a, b) => b[1] - a[1]).filter((e, k) => k === 0 || (k < nk && e[1] >= Math.max(5, n * 0.1))).map(e => e[0]);
      const near = v => { let best = keep[0], bd = 1e9; const a = up(v); for (const k of keep) { const b = up(k), d = (a[0] - b[0]) ** 2 * 3 + (a[1] - b[1]) ** 2 * 4 + (a[2] - b[2]) ** 2 * 2; if (d < bd) { bd = d; best = k; } } return best; };
      // dark sauces and braises lifted toward the light (no muddy brown-black heaps)
      const LIFT2 = new Map(); for (const k of keep) { const lab = toLab(up(k)); LIFT2.set(k, lab[0] < 0.64 ? pk(fromLab([lab[0] + (0.72 - lab[0]) * 0.75, lab[1] * 1.15, lab[2] * 1.15])) : k); }
      const NC = new Map(); for (const [v] of cnt) NC.set(v, LIFT2.get(keep.includes(v) ? v : near(v)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * G + x; if (FM[i] === cls) SCR[i] = NC.get(SCR[i]); }
      for (let pass = 0; pass < 3; pass++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * G + x; if (FM[i] !== cls) continue; const v = SCR[i], nb = [i - 1, i + 1, i - G, i + G, i - G - 1, i - G + 1, i + G - 1, i + G + 1];
        let same = 0; for (const j of nb) if (FM[j] === cls && SCR[j] === v) same++;
        if (same >= 3) continue;
        const m = new Map(); let best = 0, bn = 0; for (const j of nb) if (FM[j] === cls) { const c2 = (m.get(SCR[j]) || 0) + 1; m.set(SCR[j], c2); if (c2 > bn) { bn = c2; best = SCR[j]; } }
        if (best && bn > same) SCR[i] = best;
      }
    }
    let qn = 0;
    const dishShade = c2 => shade(c2, 2), dishLit = c2 => MV(c2, '#fff8ec', 0.14);
    function cutSprite() {
      let x0 = G, y0 = G, x1 = -1, y1 = -1;
      for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) if (SCR[y * G + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const px = [], ring = [];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const v = SCR[y * G + x]; if (v) px.push(x - SPC, y - SPC, v); }
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * G + x; if (!SCR[i] && (SCR[i - 1] || SCR[i + 1] || SCR[i - G] || SCR[i + G])) ring.push(x - SPC, y - SPC); }
      return { px, ring };
    }
    function plateSprite(pl, rx, ry, s, q, t) {
      if (q && !QID.has(q)) QID.set(q, ++qn);
      const left = q ? q.left : 0, has = q && left > 0, soup = has && q.kind === 'soup';
      const key = rx + ',' + ry + ',' + pl.p + ',' + (q ? QID.get(q) + ',' + Math.max(0, Math.min(left, 9)) : '-') + (soup ? ',' + (Math.floor(t * 5) % 6) + (q.slop > 0.5 ? 's' : '') : '');
      let sp = SPR.get(key); if (sp) return sp;
      if (SPR.size > 300) SPR.clear();
      buf = SCR; SCR.fill(0); FM.fill(0);
      const C = SPC, FOOT = TOP ? 0 : 2, top = inOval(C, C, rx, ry), L = (nu, nv) => nu * LX + nv * LY;
      const RIMO = darkOf(H(GLAZE[2])), RIMS = MV(H(GLAZE[2]), AMBD, 0.3), RIMB = TOP ? 3 : 2;
      // the plate: its foot (seen from your seat), then its top in rings from the edge in: glaze rim, a light line, the white body
      if (!TOP) shape(C - rx, C, C + rx, C + ry + FOOT, (x, y) => y >= C && inOval(C, C + FOOT, rx, ry)(x, y), (x, y, d) => d === 0 ? 0 : d === 1 ? RIMO : RIMS);
      shape(C - rx, C - ry, C + rx, C + ry, top, (x, y, d) => {
        if (d === 0) return 0;
        const u = (x + 0.5 - C) / rx, v = (y + 0.5 - C) / ry, e = u * u + v * v, lit = u * LX + v * LY;
        if (d === 1) return !TOP && v > 0 ? H(GLAZE[4]) : RIMO;
        if (d <= RIMB) return TOP && lit > 0.55 && d === 2 ? H(GLAZE[4]) : H(GLAZE[2]);
        if (d === RIMB + 1) return H(GLAZE[4]);
        if (TOP && has) { const U = (x + 0.5 - C) / (rx - 3.4) * 10, V = (y + 0.5 - C) / (ry - 3.4) * 10, col = dishCol(q, U, V, L, t); if (col) { FM[y * G + x] = DSV ? 3 : 1; return col; } }
        if (!TOP && has && e < 0.8) return shade(lit > 0.45 ? H('#ffffff') : H(GLAZE[3]), 2);   // the food's shadow on the plate
        if (!has) { const uu = u * PRW / (PRW - 3.4) * 10, vv = v * PRW / (PRW - 3.4) * 10, a2 = pl.p * 1.9, sc2 = Math.cos(a2), ss2 = Math.sin(a2), sd = (pl.p * 5 + SCR0) % 97;
          const col = scrapCol(SCRAPS[(pl.p + SCR0) % SCRAPS.length], uu * sc2 + vv * ss2, -uu * ss2 + vv * sc2, lit, sd); if (col) { FM[y * G + x] = 2; return TOP || v < 0.4 ? col : dishShade(col); } }
        return lit > 0.45 ? H('#ffffff') : H(GLAZE[3]);
      });
      // seen from your seat the food is heaped up on the plate, standing proud of it, lit from the left, its foot in shadow
      if (!TOP && has) {
        const fr = Math.max(5, Math.round((PRW - 2.6) * s)), fry = Math.max(4, Math.round(fr * 0.74)), fcy = C - Math.round(2.2 * s), heap = inOval(C, fcy, fr, fry);
        for (let y = fcy - fry; y <= fcy + fry; y++) for (let x = C - fr; x <= C + fr; x++) {
          if (!heap(x, y)) continue; const u = (x + 0.5 - C) / fr, v = (y + 0.5 - fcy) / fry, col = dishCol(q, u * 10.6, v * 10.6, L, t);
          if (!col) continue; SCR[y * G + x] = col; FB[y * G + x] = v > 0.55 ? 1 : v < -0.6 ? -1 : 0; FM[y * G + x] = DSV ? 3 : 1;
        }
      }
      // round 2: clean food: at most four colours per dish, specks merged into their neighbours (simple shapes, not
      // speckle), then the heap's light and shadow bands, then no lone pixels, then the heap's own darker outline
      if (has) { cleanFood(C - rx - 1, C - ry - 14, C + rx + 1, C + ry + 3, 1, 3); cleanFood(C - rx - 1, C - ry - 14, C + rx + 1, C + ry + 3, 3, 2); for (let y = C - ry - 14; y <= C + ry + 3; y++) for (let x = C - rx - 1; x <= C + rx + 1; x++) { const i = y * G + x; if ((FM[i] === 1 || FM[i] === 3) && FB[i]) { SCR[i] = FB[i] > 0 ? dishShade(SCR[i]) : dishLit(SCR[i]); FB[i] = 0; } } }
      calm(SCR, FM, C - rx - 1, C - ry - 14, C + rx + 1, C + ry + 3);
      if (has) for (let y = C - ry - 14; y <= C + ry + 3; y++) for (let x = C - rx - 1; x <= C + rx + 1; x++) {
        const i = y * G + x; if (FM[i] === 1) continue; let j = FM[i - G] === 1 ? i - G : FM[i + G] === 1 ? i + G : FM[i - 1] === 1 ? i - 1 : FM[i + 1] === 1 ? i + 1 : -1;
        if (j < 0 && !FM[i]) j = FM[i - G] === 3 ? i - G : FM[i + G] === 3 ? i + G : FM[i - 1] === 3 ? i - 1 : FM[i + 1] === 3 ? i + 1 : -1;
        if (j >= 0) SCR[i] = darkOf(SCR[j]);
      }
      buf = MAINB;
      sp = cutSprite(); SPR.set(key, sp); return sp;
    }
    const blit = (sp, cx, cy) => { const p = sp.px; for (let k = 0; k < p.length; k += 3) { const x = cx + p[k], y = cy + p[k + 1]; if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = p[k + 2]; } };
    function plate(pl, ang, t) {
      const pa = ang + pl.p / nPlates * Math.PI * 2, wx = Math.cos(pa) * RING, wy = Math.sin(pa) * RING;
      const s = scaleAt(wy), [fx, fy] = proj(wx, wy), cx = Math.round(fx), cy = Math.round(fy);
      const rx = TOP ? 14 : Math.round(PRW * s), ry = TOP ? 14 : Math.max(4, Math.round(PRW * s * TILT));
      pl.sx = cx; pl.sy = cy; pl.rx = rx; pl.ry = ry; pl.wy = wy;
      // its shadow on the turntable, then the plate (fast direct oval shadow, bit-exact match!)
      shadeOval(cx + 1, cy + 2 + (TOP ? 0 : 1), rx, ry);
      const q = pl.dish, sp = plateSprite(pl, rx, ry, s, q, t);
      blit(sp, cx, cy);
      // the dish's colour tier: a ring round its plate (only a rare dish's always shows; any shows when you point at it)
      if (q && q.left > 0 && (q.ct > 0 || plateTap === pl)) { const col = H(TIER[TIERS[q.ct]][plateTap === pl ? 0 : 1]); for (let k = 0; k < sp.ring.length; k += 2) bp(cx + sp.ring[k], cy + sp.ring[k + 1], col); }
      if (q && q.left > 0 && q.ct === 3 && Math.floor(t * 2.5) % 3 !== 2) for (const [gx, gy] of [[cx - rx - 2, cy], [cx + rx + 1, cy]]) { bp(gx, gy, H('#ffffff')); bp(gx - 1, gy, H('#fff4c0')); bp(gx + 1, gy, H('#fff4c0')); bp(gx, gy - 1, H('#fff4c0')); bp(gx, gy + 1, H('#fff4c0')); }
      if (q && q.rare && q.left > 0 && Math.floor(t * 1.5) % 3 === 0) { const sx = cx + Math.round(rx * 0.3), sy = cy - Math.round(ry * 0.5) - (TOP ? 0 : 4); bp(sx, sy, H('#ffffff')); bp(sx - 1, sy, H('#fff4c0')); bp(sx + 1, sy, H('#fff4c0')); bp(sx, sy - 1, H('#fff4c0')); bp(sx, sy + 1, H('#fff4c0')); }
    }
    let stir = 0;
    const CK = ST.ck, CV = ST.cv;
    const shadowF = (u, v, e, x, y) => shade(buf[y * G + x], 3);
    const tone4 = (P, l) => H(l > 0.5 ? P[3] : l > 0.05 ? P[2] : l > -0.45 ? P[1] : P[0]);
    const ball = (x, y, rx, ry, P, f) => ellipse(x, y, rx, ry, (u, v, e) => (f && f(u, v, e)) || tone4(P, u * LX + v * LY));
    const box = (x0, y0, x1, y1, f) => {
      if (HS !== 1) { const X0 = Math.ceil(tX(Math.round(x0)) - 0.5), X1 = Math.ceil(tX(Math.round(x1) + 1) - 0.5), Y0 = Math.ceil(tY(Math.round(y0)) - 0.5), Y1 = Math.ceil(tY(Math.round(y1) + 1) - 0.5);
        for (let Y = Y0; Y < Y1; Y++) for (let X = X0; X < X1; X++) if (X >= 0 && Y >= 0 && X < G && Y < G) { const c2 = typeof f === 'function' ? f(uX(X), uY(Y), X, Y) : f; if (c2) buf[Y * G + X] = c2; } return; }
      for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) if (x >= 0 && y >= 0 && x < G && y < G) { const c2 = typeof f === 'function' ? f(x, y, x, y) : f; if (c2) buf[y * G + x] = c2; } };
    const sideC = (P, u) => H(u < -0.4 ? P[2] : u > 0.45 ? P[0] : P[1]);   // a side lit from the left: P = [dark, mid, light]
    // an upright drum seen from your seat: its side from yt down h px, its top an ellipse
    const cyl = (x, yt, rx, h, P, top) => { const ry = rx * 0.42; ellipse(x, yt + h, rx, ry, (u, v) => v > 0 ? sideC(P, u) : 0); box(x - rx, yt, x + rx, yt + h, X => { const u = (X + 0.5 - x) / rx; return Math.abs(u) <= 1 ? sideC(P, u) : 0; }); ellipse(x, yt, rx, ry, top || (() => H(P[2]))); };
    const ln = (x0, y0, x1, y1, col, w) => { if (HS !== 1) { const s0 = HS; [x0, y0, x1, y1] = [tX(x0), tY(y0), tX(x1), tY(y1)]; HS = 1; ln(x0, y0, x1, y1, col, w); HS = s0; return; } const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < (w || 1); a++) for (let b = 0; b < (w || 1); b++) bp(x + a - ((w || 1) >> 1), y + b - ((w || 1) >> 1), col); } };
    // a flat dish on the turntable that turns with it (seen from your seat a little steeper than the table, as the plates' food is)
    const flat = (cx, cy, R, ry, fn) => { const sq = TOP ? 1 : 0.72, ca = 1, sa = 0; ellipse(cx, cy, R, R * sq, (u, v) => { const X = u * R, Y = v * R, c2 = fn(X * ca + Y * sa, -X * sa + Y * ca, u * LX + v * LY); return c2 ? (!TOP && v > 0.6 ? MV(c2, '#1a0a04', 0.2) : c2) : 0; }); };
    const fishC = (U, V, l) => {
      const P = [['#7a8cc0', '#9cb2de', '#c4d6f2', '#eef4ff'], ['#4a1206', '#7a2410', '#a8401e', '#d87040'], ['#8a3a08', '#d8641a', '#f8902a', '#ffc070']][CV];
      const pe = (U / 16.5) ** 2 + (V / 9.5) ** 2; if (pe > 1) return 0;
      const bu = U + 1;
      if (bu < -9 && bu > -15.5 && Math.abs(V) < (-bu - 8.4) * 0.95) return Math.abs(V) % 1.6 < 0.5 ? tone4(P, l - 0.5) : tone4(P, l);
      const e = (bu / 10) ** 2 + (V / 4.8) ** 2;
      if (e < 1) {
        if (Math.abs(bu - 5) < 0.5 && Math.abs(V) < 4) return tone4(P, l - 0.6);
        if (CV === 0 && Math.abs(V + 0.4 - Math.sin(bu * 0.6) * 0.4) < 0.55 && bu > -7 && bu < 4 && Math.floor(bu + 20) % 3 !== 0) return H('#5ab83a');
        if (CV === 0 && Math.abs(V - 1.1 - Math.sin(bu * 0.5) * 0.3) < 0.45 && bu > -6 && bu < 3 && Math.floor(bu + 20) % 3 === 1) return H('#f8e8a0');
        if (CV === 2 && bu < 4.5 && (Math.abs(((bu + V + 40) % 2.6) - 1.3) < 0.4 || Math.abs(((bu - V + 40) % 2.6) - 1.3) < 0.4)) return tone4(P, l + 0.7);
        if (CV === 1 && (Math.floor(bu * 1.3 + 20) * 7 + Math.floor(V * 1.3 + 20) * 3) % 13 === 0) return H('#5ac83a');
        return tone4(P, l * 1.2 + (e < 0.35 ? 0.25 : 0) - (e > 0.8 ? 0.3 : 0));
      }
      if ((bu / 12.5) ** 2 + (V / 7.2) ** 2 < 1) return H(['#d8c890', '#5a1a0a', '#e8401a'][CV]);
      return pe > 0.86 ? H('#e8b030') : pe > 0.78 ? H('#a87a18') : H('#faf6ee');
    };
    const birdC = (U, V, l) => {
      const P = [['#8a3a14', '#b85a20', '#e08a3a', '#f8b868'], ['#6a2410', '#984020', '#c0623a', '#e89460'], ['#a8701a', '#d09a30', '#ecc050', '#fff0a0']][CV];
      const r = Math.hypot(U, V); if (r > 16) return 0;
      for (const s of [-1, 1]) { const d = Math.hypot(U - 9.6, V - s * 4.6); if (d < 2.5) return d < 1 ? H('#f4e2c4') : tone4(P, l - 0.2); }
      const e = (U / 10) ** 2 + (V / 7.6) ** 2;
      if (e < 1) {
        if (Math.abs(V) < 0.45 && U < 5 && U > -7) return tone4(P, l - 0.7);
        if (Math.abs(Math.abs(V) - 5 + U * 0.08) < 0.4 && U > -6 && U < 6) return tone4(P, l - 0.55);
        if ((Math.floor(U * 1.3 + 30) * 7 + Math.floor(V * 1.3 + 30) * 13) % 11 === 0 && e < 0.7) return H(P[3]);
        return tone4(P, l * 1.3 + (e < 0.3 ? 0.3 : 0) - (e > 0.85 ? 0.3 : 0));
      }
      if (r < 13.6) { const a = Math.atan2(V, U); return Math.floor(a * 5 + 20) % 4 === 0 && r > 11 ? H('#e02a1a') : Math.sin(a * 14 + r) > 0 ? H('#6ab84a') : H('#3a8a2a'); }
      return r > 14.8 ? H('#e8b030') : r > 14 ? H('#a87a18') : H('#faf6ee');
    };
    const CSR = { fish: [16.5, 0.6], bird: [16, 1], buns: [15.5, 1], fruit: [15.5, 1], cake: [14.5, 1], hotpot: [15.5, 1], melon: [14.5, 1], vase: [14.5, 1], lantern: [12.5, 1], moon: [15.5, 1], steamers: [15, 1], bonsai: [13.5, 0.75], candles: [15, 1], tea: [15.5, 1], pineapple: [10, 1], swan: [14, 0.9], lotus: [15.5, 1], bamboo: [12, 1], ingots: [15.5, 1], noodles: [15.5, 1] };
    const cmask = new Uint8Array(N), preBuf = new Uint32Array(N), post = [];
    const HERO_STATIC_CK = new Set(['fish', 'bird', 'buns', 'fruit', 'melon', 'vase', 'lantern', 'moon', 'steamers', 'bonsai', 'tea', 'pineapple', 'swan', 'bamboo', 'ingots', 'noodles']);
    let _heroCache = [null, null];
    function hero(t) {
      const [cx0, cy0] = proj(0, 0), sr = CSR[CK], hop = heroHop(t), wob = Math.round(Math.sin(t * 12) * stir * 1.5);
      if (TOP) shadeOval(cx0 + 2, cy0 + 2, Math.round(sr[0] * HSC), Math.round(sr[0] * sr[1] * HSC)); else shadeOval(cx0 + 2, cy0 - LIFT + 1, Math.round(Math.min(16, sr[0] + 1) * HSC), 6);
      const canCache = hop === 0 && wob === 0 && (HERO_STATIC_CK.has(CK) || CK === 'hotpot');
      const slot = CK === 'hotpot' ? (Math.sin(t * 7) > 0 ? 1 : 0) : 0;
      const hcObj = canCache ? _heroCache[slot] : null;
      if (hcObj) {
        cmask.fill(0);
        const hi = hcObj.i, hc = hcObj.c, hm = hcObj.m;
        for (let k = 0; k < hi.length; k++) buf[hi[k]] = hc[k];
        for (let k = 0; k < hm.length; k++) cmask[hm[k]] = 1;
      } else {
        preBuf.set(buf); HS = HSC; HOX = cx0; HOY = cy0 - LIFT - hop; centrepiece(t); HS = 1;
        cmask.fill(0);
        const hx0 = Math.max(1, Math.floor(cx0 - 30 * HSC)), hx1 = Math.min(G - 2, Math.ceil(cx0 + 30 * HSC));
        const hy0 = Math.max(1, Math.floor(cy0 - LIFT - 48 * HSC)), hy1 = Math.min(G - 2, Math.ceil(cy0 + 24 * HSC));
        for (let y = hy0; y <= hy1; y++) { const row = y * G; for (let x = hx0; x <= hx1; x++) { const i = row + x; if (buf[i] !== preBuf[i]) cmask[i] = 1; } }
        for (let y = hy0; y <= hy1; y++) { const row = y * G; for (let x = hx0; x <= hx1; x++) { const i = row + x; if (!cmask[i]) { const j = cmask[i - G] ? i - G : cmask[i + G] ? i + G : cmask[i - 1] ? i - 1 : cmask[i + 1] ? i + 1 : -1; if (j >= 0) OL.push(i, darkOf(buf[j])); } } }
        for (let k = 0; k < OL.length; k += 2) buf[OL[k]] = OL[k + 1]; OL.length = 0;
        if (canCache && post.length === 0) {
          const ci = [], cc = [], cm = [];
          for (let y = hy0; y <= hy1; y++) { const row = y * G; for (let x = hx0; x <= hx1; x++) { const i = row + x; if (cmask[i]) cm.push(i); if (buf[i] !== preBuf[i]) { ci.push(i); cc.push(buf[i]); } } }
          _heroCache[slot] = { i: Int32Array.from(ci), c: Uint32Array.from(cc), m: Int32Array.from(cm) };
        }
      }
      // and what lights it (candle flames, the lantern's glow)
      HS = HSC; for (const f of post) f(); post.length = 0; HS = 1;
      // pass 3: no face on the food (or on anything that isn't an animal); it is cute by its shape and colour, and the charm
      // (most mints none) sits beside it. The face spot is only where a peeking critter's head comes round its side
      const hy = cy0 - LIFT - heroHop(t), top = TOP ? cy0 - Math.round(15 * HSC) : hy - (CTOPH[CK] || 20);
      const [[fx, fy]] = faceSpots(TOP, cx0, hy);
      heroCharm(cx0, top, t);
      const pk = crits.find(c2 => c2.spot === 'peek'); if (pk) heroPeek(pk, fx, fy, t);
    }
    // a row of the hero's own pixels through (x, y): where a peeking critter finds its side
    const rowRun = (y, x) => { if (y < 0 || y >= G || x < 0 || x >= G || !cmask[y * G + x]) return null; let a = x, b = x; while (a > 0 && cmask[y * G + a - 1]) a--; while (b < G - 1 && cmask[y * G + b + 1]) b++; return [a, b]; };
    // the charm (pass 3: about one mint in three, and then one small thing): a petal drifting down, a single twinkle, a curl
    // of steam or, now and then, a little heart, beside the hero's top
    function heroCharm(cx0, top, t) {
      if (!CHM) return;
      const w = Math.round(13 * HSC), x = Math.max(5, Math.min(G - 10, cx0 + w + 3)), y = Math.max(5, top + 2), k = Math.floor(t * 1.5 + SPK);
      if (CHM === 'sparkle') { if (k % 3) { bp1(x, y, H('#ffffff')); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) bp1(x + dx, y + dy, H('#ffe6a0')); } }
      else if (CHM === 'heart') motif('heart', x - 2, y - k % 3, H('#ff7aa0'));
      else if (CHM === 'petal') motif('petal', x - 1 + (k % 4 === 3 ? 1 : 0), y - 2 + k % 5, H('#ff9ab8'));
      else { const sy = y + 1 - k % 3; pat(x, sy - 2, ['#.', '.#', '#.', '.#'], H('#d4cce8')); }
    }
    // a critter peeking round the hero's side: its head mostly out, the rest behind the hero, a paw on its edge
    function heroPeek(cr, fx, fy, t) {
      const side = cr.flip ? -1 : 1, yP = fy + 6; let run = null; for (let k = 0; k < 10 && !run; k++) run = rowRun(yP + k, fx);
      if (!run) return;
      const edge = side > 0 ? run[1] : run[0], ox = Math.max(13, Math.min(G - 14, edge + side * 3)), oy = Math.max(20, yP + 7);
      critter(cr, ox, oy, t, cmask);
    }
    // the hero hops a pixel or two when you poke it (pass 3: no idle mood motion; the food sits still like food)
    const heroHop = t => Math.min(3, Math.round(Math.abs(Math.sin(t * 9)) * stir * 2.5));
    const OL = [], SPK = hq(20) * 3;
    // where the hero's face goes (eye row), seen from your seat or from above: x, y from the hero's foot, big or small
    const faceSpots = (T, cx, cy) => {
      const F = T ? {
        fish: [[8, 7, 15]], bird: [[8, 7, 15]], buns: [[0, -1, 18]], fruit: [[0, -1, 18]], cake: [[0, -2, 18]], hotpot: [[0, 6, 18]], melon: [[0, -2, 18]], vase: [[0, -1, 18]],
        lantern: [CV === 2 ? [-11, -1, 9] : [0, 3, 18]], moon: [[0, -2, 18]], steamers: [[0, -2, 18]], bonsai: [CV === 0 ? [6, 0, 12] : [0, 2, 18]], candles: [[0, 5, 18]], tea: [[0, 2, 18]], pineapple: [[0, 3, 18]],
        swan: [[0, 1, 18]], lotus: [[-6, 5, 11]], bamboo: [[0, 2, 18]], ingots: [[0, -1, 9]], noodles: [[0, 5, 18]],
      } : {
        fish: [[9, -3, 15]], bird: [[9, -3, 15]], buns: [[0, -24.6, 18]], fruit: [[0, -31, 18]], cake: [[0, -5, 18]], hotpot: [[0, -6, 18]], melon: [[0, -7, 18]], vase: [[0, -9, 18]],
        lantern: [CV === 2 ? [-9, -15, 9] : [0, -17, 18]], moon: [[0, -5, 11]], steamers: [[0, -10, 18]], bonsai: [[0, -5, 18]], candles: [[0, -2, 18]], tea: [[0, -8, 18]], pineapple: [[0, -14, 18]],
        swan: [[2, -10, 18]], lotus: [[0, -9, 18]], bamboo: [[0, -6, 18]], ingots: [[0, -19, 9]], noodles: [[0, -0.5, 18]],
      };
      return (F[CK] || [[0, -6, 16]]).map(([dx, dy, aw]) => [cx + Math.round(dx * HSC), cy + Math.round(dy * HSC), aw * HSC >= 24 ? 2 : aw * HSC >= 14 ? 1 : 0]);
    };
    function centrepiece(t) {
      const [cx0, cy0] = proj(0, 0), wob = Math.round(Math.sin(t * 12) * stir * 1.5), hop = heroHop(t);
      const T = TOP, cx = cx0, cy = cy0 - LIFT - hop, sr = CSR[CK];
      if (CK === 'fish' || CK === 'bird') {
        if (!T) { ellipse(cx, cy + 1, 10, 3.4, () => H('#7a5a10')); box(cx - 6, cy - 4, cx + 6, cy + 1, X => sideC(['#8a6a14', '#c8901a', '#f0c040'], (X + 0.5 - cx) / 6)); }
        flat(cx, cy - (T ? 0 : 6), CK === 'fish' ? 16.5 : 16, 0, CK === 'fish' ? fishC : birdC);
        return;
      }
      if (CK === 'buns' || CK === 'fruit') {
        // a pyramid: of buns on a lotus leaf, or of fruit on a footed red-and-gold stand
        const P = CK === 'buns' ? [['#c8beaa', '#e8e2d4', '#f8f4ec', '#ffffff'], ['#b8b0a0', '#e2dccc', '#f6f2e8', '#ffffff'], ['#8a5a1a', '#c88a34', '#e8b050', '#ffe08a']][CV] : [['#a84a08', '#e0700f', '#f8962a', '#ffc870'], ['#a83848', '#d04c4c', '#ec6a5a', '#ffa494'], ['#8a7a10', '#c8b030', '#e8d050', '#fff4a0']][CV];
        const mark = (u, v) => CK === 'buns' ? (CV === 0 && v < -0.15 && u * 0.6 - v > 0.55 ? H(u + v < -0.7 ? '#ff6a8a' : '#ff9aaa') : CV === 1 && Math.hypot(u, v + 0.35) < 0.24 ? H('#e83a4a') : CV === 2 && (Math.floor(u * 6 + 20) * 3 + Math.floor(v * 6 + 20) * 5) % 7 === 0 ? H('#fff8e0') : 0)
          : CV === 0 && Math.hypot((u - 0.35) * 1.6, v + 0.72) < 0.36 ? H('#3a8a2a') : Math.hypot(u, v + 0.78) < 0.2 ? H('#5a3a14') : 0;
        const br = T ? 3.9 : 3.6, bry = CK === 'fruit' && CV === 2 ? 1.15 : 1;
        const leafPlate = (u, v, e) => e > 0.84 ? H('#2a6a2a') : Math.abs(Math.sin(Math.atan2(v, u) * 7)) < 0.12 ? H('#a8d878') : H('#4a9a3a');
        if (T) {
          ellipse(cx, cy, 15.5, 15.5, CK === 'buns' ? leafPlate : (u, v, e) => e > 0.88 ? H('#a8801a') : e > 0.78 ? H('#f0c040') : H('#c02020'));
          for (const [rr, n, a0] of [[10.6, 8, 0], [5.4, 4, 0.4], [0, 1, 0]]) for (let k = 0; k < n; k++) { const an = a0 + k * 6.2832 / n; ball(cx + Math.cos(an) * rr + (rr ? 0 : wob), cy + Math.sin(an) * rr, br, br * bry, P, mark); }
        } else {
          if (CK === 'fruit') { ellipse(cx, cy + 1, 7, 2.6, () => H('#8a6a14')); box(cx - 2, cy - 5, cx + 2, cy + 1, X => H(X < cx ? '#f0c040' : '#a8801a')); ellipse(cx, cy - 5, 16, 4.4, (u, v, e) => e > 0.72 ? H('#f0c040') : H('#c02020')); }
          else ellipse(cx, cy, 16.5, 6.4, leafPlate);
          const yb = cy - (CK === 'fruit' ? 8 : 3.5);
          for (let row = 0; row < 5; row++) { const n = 5 - row; for (let k = 0; k < n; k++) ball(cx + (k - (n - 1) / 2) * 6.8 + Math.round(wob * row / 4), yb - row * 5.2, br, br * bry, P, mark); }   // pass 3: all one size again (no big head bun on top)
        }
        return;
      }
      if (CK === 'cake') {
        const S = [['#c8c0b8', '#e8e2da', '#fbf8f2'], ['#7a0a10', '#b81a20', '#e03a3a'], ['#c8901a', '#f0b830', '#ffd860']][CV], top = ['#ffffff', '#f4e8c8', '#fff4d0'][CV], deco = ['#f07aa0', '#f0c040', '#f86a1a'][CV];
        const fl = Math.floor(t * 9) % 2;
        if (T) {
          [[14.5, 0.16], [10.5, 0.08], [6.5, 0]].forEach(([r, dk]) => ellipse(cx, cy, r, r, (u, v, e) => { if (e > 0.8) return Math.floor((Math.atan2(v, u) + 7) * r * 0.9) % 2 ? H(deco) : H(top); const c2 = u * LX + v * LY > 0.45 ? H('#ffffff') : H(top); return dk ? MV(c2, '#000000', dk) : c2; }));
          if (CV === 1) ellipse(cx, cy, 2.6, 2.6, () => H('#f0c040'));
          for (let k = 0; k < 6; k++) { const an = k * 1.047 + 0.3, x = cx + Math.cos(an) * 4.4, y = cy + Math.sin(an) * 4.4; bp(x, y, H(['#ff6a8a', '#6ab0ff', '#ffd040'][k % 3])); bp(x - 1, y - 1, H(fl ? '#ffffff' : '#ffd040')); }
        } else {
          let y = cy;
          [[14, 7], [10, 6], [6.5, 5]].forEach(([r, h], i) => { y -= h; const ox = wob * i / 2; cyl(cx + ox, y, r, h, S, (u, v, e) => e > 0.72 ? (Math.floor((Math.atan2(v, u) + 7) * r) % 2 ? H(deco) : H(top)) : H(top));
            for (let x = -r + 1; x <= r - 1; x += 2) bp(cx + ox + x, y + h + r * 0.42 * Math.sqrt(1 - (x / r) ** 2) - 0.5, H(deco)); });
          if (CV === 1) ellipse(cx + wob / 2, cy - 10, 2.6, 2.4, (u, v, e) => e > 0.5 ? H('#f0c040') : H('#b81a20'));
          for (let k = 0; k < 5; k++) { const x = Math.round(cx + wob + (k - 2) * 2.4); for (let yy = y - 5; yy < y; yy++) bp(x, yy, H(['#ff6a8a', '#6ab0ff', '#ffd040'][k % 3])); bp(x, y - 6, H((fl + k) % 2 ? '#ffffff' : '#ffd040')); bp(x, y - 7, H('#ff8a20')); }
        }
        return;
      }
      if (CK === 'hotpot') {
        const Cu = ['#5a2a10', '#a8541e', '#d8803a', '#ffc080'];
        const broth = (u, v) => {
          const n = (Math.floor(u * 9 + 20) * 7 + Math.floor(v * 9 + 20) * 13) % 17;
          if (CV === 1) { const red = v - Math.sin(u * 3) * 0.3 < 0; return red ? (n === 0 ? H('#ffd040') : n === 5 ? H('#5a0a04') : H('#c82a10')) : (n === 0 ? H('#5ab83a') : n === 9 ? H('#c8a060') : H('#f4e8c8')); }
          if (CV === 2) return n === 0 ? H('#f4e2c0') : n === 5 || n === 11 ? H('#3a2410') : n === 9 ? H('#5ab83a') : H('#8a5a2a');
          return n === 0 ? H('#e86a50') : n === 4 ? H('#5ab83a') : n === 9 ? H('#ffffff') : H('#e8c878');
        };
        const ember = Math.sin(t * 7) > 0 ? H('#ff5a1a') : H('#c81a0a');
        if (T) ellipse(cx, cy, 15.5, 15.5, (u, v, e) => { const r = Math.sqrt(e) * 15.5; if (r > 13.6) return u * LX + v * LY > 0.3 ? H(Cu[3]) : H(Cu[2]); if (r < 4.6) return r < 2.3 ? ember : r > 3.7 ? H(Cu[3]) : H(Cu[1]); return broth(u, v); });
        else {
          const by = cy - 7;
          ellipse(cx, cy, 11, 3.2, () => H('#2a1408'));
          ellipse(cx, by, 16, 9, (u, v) => v > 0 ? sideC(Cu, u) : 0);
          ellipse(cx, by, 16, 5.2, (u, v, e) => e > 0.78 ? (u * LX + v * LY > 0.2 ? H(Cu[3]) : H(Cu[2])) : broth(u / 0.88, v / 0.78));
          box(cx - 3.5 + wob * 0.5, by - 15, cx + 3.5 + wob * 0.5, by - 1, X => sideC(Cu, (X + 0.5 - cx - wob * 0.5) / 3.5));
          ellipse(cx + wob * 0.5, by - 15, 3.5, 1.4, (u, v, e) => e > 0.5 ? H(Cu[3]) : ember);
        }
        return;
      }
      if (CK === 'melon') {
        const P = CV === 0 ? ['#0e3a14', '#1e5a1e', '#2e7a2a', '#5aa83a'] : ['#3a6a3a', '#6a9a5a', '#9ac888', '#d0ecc0'], pale = CV === 0 ? '#c8f0a0' : '#f4fff0';
        const inside = (u, v) => { if (CV === 0) { const k = (Math.floor(u * 4 + 20) * 3 + Math.floor(v * 4 + 20) * 5) % 13; return k === 0 ? H('#3a1418') : k === 7 ? H('#ffb0b0') : H(u * LX + v * LY > 0.3 ? '#ff6a6a' : '#e0303a'); } const n = (Math.floor(u * 9 + 20) * 7 + Math.floor(v * 9 + 20) * 13) % 13; return n === 0 ? H('#f0a840') : n === 6 ? H('#5ab83a') : H('#f4ecd0'); };
        if (T) ellipse(cx, cy, 14.5, 14.5, (u, v, e) => { const r = Math.sqrt(e) * 14.5, a = Math.atan2(v, u), zz = 11.2 + Math.abs(((a * 32 / 6.2832) % 2 + 2) % 2 - 1) * 1.8; if (r > zz) return r > 13.7 ? H(P[0]) : Math.floor((a + 7) * 8) % 2 ? H(pale) : H(P[2]); return inside(u, v); });
        else {
          const my = cy - 10, cutY = my - 5;
          ellipse(cx, my, 13.5, 11, (u, v, e, X, Y, x, y) => {
            const tooth = Math.abs(((x - cx + 40) % 4) - 2); if (y < cutY - tooth) return 0;
            const fx = x + 0.5 - cx, fy = y + 0.5 - (my + 2), fr = Math.hypot(fx, fy * 1.2), fa = Math.atan2(fy, fx);
            if (CV === 1 && Math.abs(v * 11 - 1.5 - Math.sin(u * 8) * 2.6) < 0.7 && Math.abs(u) < 0.85) return H(pale);
            const stripe = CV === 0 && Math.abs(Math.sin(u * 6 / Math.sqrt(Math.max(0.06, 1 - v * v)))) < 0.35, l = u * LX + v * LY;
            return H(stripe ? P[0] : l > 0.35 ? P[3] : l > -0.2 ? P[2] : P[1]);
          });
          ellipse(cx, cutY, 11.8, 3.4, (u, v, e) => e > 0.72 ? H(CV === 0 ? '#f4fff0' : '#e8f4d8') : inside(u, v));
        }
        return;
      }
      if (CK === 'vase') {
        const VP = [['#4a62b0', '#6a86d4', '#9ab4f0'], ['#a8a8b0', '#e0e0e8', '#ffffff'], ['#4a7a60', '#7ab090', '#b0dcc0']][CV], band = ['#f4f6fa', '#c02020', '#e8f4ea'][CV];
        const BL = [['#b03a6a', '#e8608a', '#f08aa8', '#ffc8d8'], ['#d04a5a', '#d04a5a', '#f27a86', '#f27a86'], ['#b8b0a8', '#e0dcd4', '#f8f6f0', '#ffffff']][CV];
        const bloom = (x, y, r, k) => ellipse(x, y, r, r * (T ? 1 : 0.85), (u, v, e) => { if (e < 0.08) return H('#f8e070'); const p = Math.abs(Math.sin(Math.atan2(v, u) * 2.5 + k)); return tone4(BL, u * LX + v * LY + (p > 0.8 ? 0.3 : 0) - e * 0.4); });
        const leaf = (x, y) => { ellipse(x, y, 3.2, 1.7, () => H('#3a8a3a')); bp(x - 1, y - 1, H('#5aaa4a')); };
        if (T) {
          for (let k = 0; k < 6; k++) { const an = k * 1.047 + 0.5; leaf(cx + Math.cos(an) * 12.5, cy + Math.sin(an) * 12.5); }
          for (let k = 0; k < 9; k++) { const an = k * 0.785 + 0.2, r = k ? 8.5 : 0; bloom(cx + Math.cos(an) * r + wob, cy + Math.sin(an) * r, k ? 4.6 : 5.2, k); }
        } else {
          ellipse(cx, cy - 8, 8, 9, (u, v) => Math.abs(v + 0.1) < 0.12 || Math.abs(v + 0.62) < 0.08 || Math.abs(v - 0.62) < 0.08 || (CV === 0 && Math.abs(v + 0.1) < 0.4 && Math.abs(v + 0.1) > 0.22 && (Math.floor(u * 5 + 9) + Math.floor(v * 5 + 9)) % 3 === 0) ? H(band) : sideC(VP, u));   // pass 3: the pick's middle band back
          box(cx - 3, cy - 19, cx + 3, cy - 15, X => sideC(VP, (X + 0.5 - cx) / 3));
          ellipse(cx, cy - 19, 4.5, 1.6, (u, v) => v < 0 ? H(VP[2]) : H(VP[0]));
          for (let k = 0; k < 5; k++) { const an = k * 1.25 + 0.3; leaf(cx + Math.cos(an) * 13 + wob, cy - 24 + Math.sin(an) * 6); }
          for (const [dx, dy, r] of [[-11, -27, 3.8], [11, -27, 3.8], [-8, -23, 4.4], [8, -23, 4.4], [-4, -31, 4.2], [5, -31, 4.2], [0, -21, 4], [0, -27, 5]]) bloom(cx + dx + wob, cy + dy, r, dx);
        }
        return;
      }
      if (CK === 'lantern') {
        const glow = 0.12 + Math.sin(t * 3) * 0.04 + stir * 0.3;
        if (CV === 0) {
          const ly = T ? cy : cy - 16, ry = T ? 12 : 12.5;
          if (!T) { ellipse(cx, cy, 7, 2.4, () => H('#2a1408')); box(cx - 1, cy - 4, cx + 1, cy, H('#4a2a14')); }
          ellipse(cx + wob, ly, 12, ry, (u, v, e) => { const rib = T ? Math.abs(Math.sin(Math.atan2(v, u) * 8)) > 0.94 : Math.abs(Math.sin(u * 5.2)) > 0.93, l = u * LX + v * LY; return MV(rib ? H('#8a0a0a') : l > 0.45 ? H('#ff7a5a') : l > -0.2 ? H('#d81e1e') : H('#8a1010'), '#ffd080', e < 0.4 ? 0.2 : 0); });
          if (T) ellipse(cx + wob, ly, 4, 4, (u, v) => u * LX + v * LY > 0.2 ? H('#ffe070') : H('#c8901a'));
          else for (let x = -5; x <= 5; x++) for (const dy of [-ry, ry - 1]) { bp(cx + wob + x, ly + dy, H('#e8b030')); bp(cx + wob + x, ly + dy + 1, H('#a87a18')); }
          if (!T) { bp(cx + wob, ly - ry - 1, H('#e8b030')); bp(cx + wob, ly - ry - 2, H('#e8b030')); }
        } else if (CV === 1) {
          if (T) ellipse(cx, cy, 13.5, 13.5, (u, v, e, x, y) => { const a = Math.atan2(v, u), r = Math.sqrt(e) * 13.5, fa = ((a % 1.0472) + 1.0472) % 1.0472 - 0.5236, er = 13.5 * 0.866 / Math.cos(fa); if (r > er) return 0; if (r > er - 1.4 || Math.abs(fa) * r < 0.6 || r < 3) return H(r < 3 ? '#ffe070' : '#e8b030'); return MV(H(u * LX + v * LY > 0.3 ? '#e83a2a' : '#b81a1a'), '#ffd080', e < 0.4 ? 0.2 : 0); });
          else {
            const x0 = cx + wob;
            ellipse(cx, cy - 2, 11, 2.6, () => H('#c8901a'));
            box(x0 - 10, cy - 24, x0 + 10, cy - 4, X => { const d = X - x0; if (Math.abs(d) >= 9.5 || Math.abs(Math.abs(d) - 3.5) < 0.6) return H('#e8b030'); return MV(H(d < -3.5 ? '#a81414' : d > 3.5 ? '#c81e1e' : '#e83a2a'), '#ffd080', 0.12); });
            for (let k = 0; k < 4; k++) { box(x0 - 10 - k, cy - 25 - k, x0 + 10 + k, cy - 25 - k, H(k ? '#c8901a' : '#f0c040')); }
            for (const sd of [-1, 1]) { bp(x0 + sd * 14, cy - 29, H('#f0c040')); ln(x0 + sd * 13, cy - 24, x0 + sd * 13, cy - 13, H('#d81e1e')); bp(x0 + sd * 13, cy - 12, H('#f0c040')); }
            box(x0 - 2, cy - 31, x0 + 2, cy - 29, H('#f0c040'));
          }
        } else {
          const red = '#e02a2a', W3 = ['#c8c4bc', '#ece8e0', '#fffaf2', '#ffffff'], gl = (c2, e) => MV(c2, '#ffd080', e < 0.4 ? 0.2 : 0);
          if (T) {
            ellipse(cx + 1, cy, 12, 7.5, (u, v, e) => Math.abs(Math.sin(u * 7)) < 0.18 && Math.abs(v) < 0.6 ? H(red) : gl(tone4(W3, u * LX + v * LY), e));
            ellipse(cx - 11 + wob, cy, 5.2, 5, (u, v, e) => gl(tone4(W3, u * LX + v * LY), e));
            for (const sd of [-1, 1]) ellipse(cx - 7 + wob, cy + sd * 3, 4, 1.4, (u, v, e) => e < 0.3 ? H('#ffb0c0') : H('#fffaf2'));
            bp(cx - 14 + wob, cy - 1, H(red)); bp(cx - 14 + wob, cy + 1, H(red));
          } else {
            for (const dx of [-7, 7]) ellipse(cx + dx, cy - 1, 2.4, 2.4, (u, v, e) => e < 0.25 ? H('#c8901a') : H('#2a1408'));
            ellipse(cx + 1, cy - 8, 12, 7, (u, v, e) => Math.abs(Math.sin(u * 7)) < 0.2 && v > -0.2 ? H(red) : gl(tone4(W3, u * LX + v * LY), e));
            ball(cx + 13, cy - 10, 2.5, 2.5, W3);
            for (const [dx, h] of [[-11, 0], [-7.5, 1]]) ellipse(cx + dx + wob, cy - 23 + h, 1.7, 5, (u, v, e) => e < 0.3 ? H('#ffb0c0') : H('#fffaf2'));
            ellipse(cx - 9 + wob, cy - 14, 5.5, 5, (u, v, e) => gl(tone4(W3, u * LX + v * LY), e));
            bp(cx - 11 + wob, cy - 15, H(red)); bp(cx - 14 + wob, cy - 13, H('#ff8aa0'));   // the lantern's painted red eye (as in the pick)
          }
        }
        return;
      }
      if (CK === 'moon') {
        const BK = ['#6a3a10', '#a8682a', '#d89848', '#f0c070'], SN = [['#c87a90', '#f0a8b8', '#ffd0dc'], ['#c8c4bc', '#ece8e0', '#ffffff'], ['#6a9a5a', '#a8d090', '#d0f0c0']];
        const topF = k => (u, v, e) => { const r = Math.sqrt(e), a = Math.atan2(v, u); if (CV === 0) { if (r > 0.86) return H(BK[1]); if (Math.abs(r - 0.62) < 0.08) return H(BK[0]); if (r < 0.55 && Math.abs(Math.sin(a * 4)) < 0.25) return H(BK[0]); return u * LX + v * LY > 0.35 ? H(BK[3]) : H(BK[2]); } const P = SN[k % 3]; if (r > 0.88) return H(P[1]); if (r < 0.5 && Math.abs(Math.sin(a * 3)) < 0.22) return H(P[1]); return u * LX + v * LY > 0.35 ? H('#ffffff') : H(P[2]); };
        const side = k => CV === 0 ? [BK[0], BK[1], BK[2]] : SN[k % 3];
        if (T) {
          ellipse(cx, cy, 15.5, 15.5, (u, v, e) => e > 0.85 ? H(GLAZE[2]) : H(GLAZE[3]));
          for (let k = 0; k < 4; k++) { const an = k * 1.571 + 0.785, x = cx + Math.cos(an) * 7.8, y = cy + Math.sin(an) * 7.8; ellipse(x + 1, y + 1.5, 5.6, 5.6, shadowF); ellipse(x, y, 5.6, 5.6, topF(k)); }
          ellipse(cx + 1 + wob, cy + 1.5, 6, 6, shadowF); ellipse(cx + wob, cy, 6, 6, topF(3));
        } else {
          ellipse(cx, cy, 16, 5.5, (u, v, e) => e > 0.78 ? H(GLAZE[2]) : H(GLAZE[3]));
          for (const [dx, dy, k] of [[-11, -1, 0], [11, -1, 2], [0, 0, 1], [-5.5, -6, 2], [5.5, -6, 0], [0, -11, 1]]) cyl(cx + dx + (dy < -8 ? wob : 0), cy + dy - 4.5, 5.6, 4, side(k), topF(k));
        }
        return;
      }
      if (CK === 'steamers') {
        const B = ['#6a4218', '#b88448', '#dcb070'];
        const weave = (u, v, e) => { const r = Math.sqrt(e), a = Math.atan2(v, u); if (r > 0.9) return H(B[0]); if (r < 0.2) return r > 0.12 ? H(B[0]) : H(B[2]); return (Math.floor(r * 9) + Math.floor((a + 7) * 10)) % 2 ? H(B[1]) : H(B[2]); };
        if (T) ellipse(cx, cy, 15, 15, weave);
        else {
          for (let k = 0; k < 3; k++) { const yt = cy - 6 - k * 6; cyl(cx, yt, 14, 6, B, () => H(B[1])); for (let x = -13; x <= 13; x++) bp(cx + x, yt + 6 + 14 * 0.42 * Math.sqrt(1 - (x / 14) ** 2) - 1, H(B[0])); }
          ellipse(cx + wob * 0.5, cy - 19, 14, 6.4, weave);
        }
        return;
      }
      if (CK === 'bonsai') {
        const pot = CV === 0 ? ['#5874b8', '#7894d4', '#a4bcec'] : ['#b06a4c', '#c88262', '#e2a07c'], FO = ['#3e7a3a', '#5a9a4a', '#74b45a', '#9ad07a'], BL = ['#e8608a', '#ffb8c8', '#ffffff'];
        const pad = (x, y, rx, ry) => ball(x, y, rx, ry, FO, (u, v) => (Math.floor(u * 5 + 20) * 3 + Math.floor(v * 5 + 20) * 7) % 5 === 0 ? H(FO[0]) : 0);
        const blossoms = (x0, y0, x1, y1) => { for (let i = 0; i <= 4; i++) { const x = x0 + (x1 - x0) * i / 4, y = y0 + (y1 - y0) * i / 4, j = (i * 5 + Math.round(x0)) % 3; ellipse(x + (i % 2 ? 1 : -1), y - 1, 1.6, 1.5, () => H(BL[j])); bp(x + (i % 2 ? 1 : -1), y - 1, H('#f8e070')); } };
        if (T) {
          box(cx - 13, cy - 8, cx + 13, cy + 8, (x, y) => Math.abs(x + 0.5 - cx) > 12 || Math.abs(y + 0.5 - cy) > 7 ? H(pot[0]) : Math.abs(x + 0.5 - cx) > 10.5 || Math.abs(y + 0.5 - cy) > 5.5 ? H(pot[2]) : H('#9ccc84'));   // soft moss on the soil
          if (CV === 0) { ln(cx, cy, cx - 5, cy - 2, H('#4a2a14'), 2); pad(cx - 6 + wob, cy - 2, 7, 5.5); pad(cx + 6 + wob, cy + 2, 6.5, 5); pad(cx + 1 + wob, cy - 4, 5, 4); }
          else for (const [x1, y1] of [[-11, -5], [10, -6], [4, 7], [-7, 6]]) { ln(cx, cy, cx + x1 + wob, cy + y1, H('#3a2010'), 2); blossoms(cx + x1 * 0.4, cy + y1 * 0.4, cx + x1 + wob, cy + y1); }
        } else {
          box(cx - 12, cy - 6, cx + 12, cy, (x, y) => { const inset = (y - (cy - 6)) * 0.35; if (Math.abs(x + 0.5 - cx) > 12 - inset) return 0; return Math.round(y) === Math.round(cy - 6) ? H(pot[2]) : sideC(pot, (x + 0.5 - cx) / 12); });
          box(cx - 11, cy - 7, cx + 11, cy - 7, H('#3a2414'));
          const tr = [[-2, -6], [1, -10], [4, -13], [1, -17], [-3, -20], [-1, -24]];
          for (let i = 0; i < tr.length - 1; i++) ln(cx + tr[i][0] + wob * i / 5, cy + tr[i][1], cx + tr[i + 1][0] + wob * (i + 1) / 5, cy + tr[i + 1][1], H(i < 2 ? '#4a2a14' : '#5a341a'), i < 3 ? 3 : 2);
          if (CV === 0) { pad(cx - 9 + wob, cy - 15, 7.5, 3.6); pad(cx + 9 + wob, cy - 19, 7, 3.4); pad(cx - 2 + wob, cy - 27, 8.5, 4); }
          else for (const [x0, y0, x1, y1] of [[-3, -20, -13, -25], [4, -13, 13, -18], [-1, -24, 5, -31], [1, -17, -10, -14]]) { ln(cx + x0 + wob, cy + y0, cx + x1 + wob, cy + y1, H('#3a2010'), 2); blossoms(cx + x0 + wob, cy + y0, cx + x1 + wob, cy + y1); }
        }
        return;
      }
      if (CK === 'candles') {
        const fl = Math.sin(t * 13) > 0.3 || stir > 0.2;
        const flame = (x, y) => { post.push(() => ellipse(x, y, 6, 6, (u, v, e, X, Y) => (e < 0.5 ? MV(buf[Y * G + X], '#ffd080', 0.25) : 0))); bp(x, y, H(fl ? '#ffffff' : '#fff2b0')); bp(x, y - 1, H('#ffd040')); if (!T) { bp(x, y - 2, H('#ff8a20')); bp(x, y + 1, H('#fff2b0')); } };
        if (T) {
          ellipse(cx, cy, 15, 15, (u, v, e) => e > 0.86 ? H('#f0c040') : e > 0.78 ? H('#a87a18') : Math.abs(e - 0.4) < 0.04 ? H('#f0c040') : H('#b81a20'));
          // pass 3: the pair sits on a slant, so the ring and two candles never read as a face from above
          for (const sd of [-1, 1]) { const x = cx + sd * 5, y = cy + sd * 4; ellipse(x, y, 3.8, 3.8, (u, v, e) => e > 0.5 ? H('#e8b030') : H('#c81a20')); flame(x, y); }
        } else {
          ellipse(cx, cy, 16, 5.4, (u, v, e) => e > 0.75 ? H('#f0c040') : H('#b81a20'));
          for (const sd of [-1, 1]) {
            const x = cx + sd * 6.5;
            ellipse(x, cy - 1, 4, 1.6, () => H('#c8901a')); box(x - 1, cy - 5, x + 1, cy - 1, H('#e8b030')); ellipse(x, cy - 5, 3.4, 1.3, () => H('#f0c040'));
            box(x - 2.5, cy - 25, x + 2.5, cy - 6, (X, Y) => Math.abs(Math.sin((Y + sd * 3) * 0.7) * 1.6 - (X - x)) < 0.6 ? H('#f0c040') : sideC(['#7a0a10', '#c81a20', '#f04a3a'], (X + 0.5 - x) / 2.5));
            bp(x, cy - 26, H('#2a1408')); flame(x + (wob > 0.5 ? 1 : 0), cy - 28);
          }
        }
        return;
      }
      if (CK === 'tea') {
        const P = CV === 0 ? ['#8c4e38', '#a86448', '#c47e5c', '#e0a07c'] : ['#8a94a8', '#d8dce8', '#f4f6fa', '#ffffff'];
        const pat = (u, v) => CV === 1 && (Math.abs(v - 0.1) < 0.1 || (Math.abs(v - 0.45) < 0.22 && Math.abs(Math.sin(u * 9)) > 0.55)) ? H('#3a5ab8') : 0;   // pass 3: the pick's band and wave back
        const tray = (u, v, e) => e > 0.85 ? H('#4a2a14') : Math.floor((u + 2) * 6) % 2 ? H('#8a5a2a') : H('#a8703a');
        const cup = (u, v, e) => e > 0.45 ? H(P[2]) : H('#c8862a');
        if (T) {
          ellipse(cx, cy, 15.5, 15.5, tray);
          for (const an of [0.6, 2.2, 3.9, 5.3]) ellipse(cx + Math.cos(an) * 11.2, cy + Math.sin(an) * 11.2, 2.9, 2.9, cup);
          ln(cx + 6, cy - 1, cx + 11, cy - 4, H(P[1]), 2);
          ellipse(cx - 8.5, cy, 2.6, 3.2, (u, v, e) => e > 0.3 ? H(P[1]) : 0);
          ball(cx + wob, cy, 7.5, 7.5, P, pat); ellipse(cx + wob, cy, 3.6, 3.6, (u, v, e) => e > 0.7 ? H(P[0]) : H(P[2])); ball(cx + wob, cy, 1.5, 1.5, P);
        } else {
          ellipse(cx, cy, 17, 5.8, tray);
          for (const dx of [-13, 13]) cyl(cx + dx, cy - 4, 2.8, 3, P, cup);
          ellipse(cx - 10, cy - 9, 3.4, 4.2, (u, v, e) => e > 0.35 ? H(P[1]) : 0);
          ln(cx + 7, cy - 9, cx + 13, cy - 15, H(P[1]), 2); bp(cx + 13, cy - 16, H(P[2]));
          ball(cx, cy - 8, 10, 7.5, P, pat);
          ellipse(cx + wob * 0.5, cy - 15, 5, 1.9, (u, v) => v < 0 ? H(P[3]) : H(P[1])); ball(cx + wob * 0.5, cy - 17, 1.8, 1.5, P);
          cyl(cx + 6, cy - 1, 2.8, 3, P, cup);
        }
        return;
      }
      if (CK === 'pineapple') {
        const P = ['#7a4a08', '#c8901a', '#f0c040', '#fff0a0'], LF = ['#1e5a1e', '#3a8a2a', '#6ab84a'];
        // the lattice is a soft mid gold all over (pass 3: no pale face patch)
        const skin = (u, v) => { const a = ((u * 4 + v * 5) % 2 + 2) % 2, b = ((u * 4 - v * 5) % 2 + 2) % 2; return a < 0.28 || b < 0.28 ? H(P[1]) : 0; };
        if (T) {
          // from above: a chubby round fruit with its crown as a short fan of chunky leaves at the back (no spider legs over the plates)
          ball(cx, cy + 2, 8.5, 8.5, P, skin);
          for (let k = 0; k < 7; k++) { const an = -Math.PI * (0.14 + k * 0.12), L = k % 2 ? 9.5 : 11.5; ln(cx + Math.cos(an) * 2, cy - 4 + Math.sin(an) * 2, cx + Math.cos(an) * L + wob, cy - 4 + Math.sin(an) * L * 0.8, H(LF[1 + (k % 2)]), 3); }
          ellipse(cx + wob, cy - 4, 3.5, 3, (u, v) => H(u * LX + v * LY > 0.2 ? LF[2] : LF[1]));
        } else {
          ellipse(cx, cy, 10, 3.2, (u, v, e) => e > 0.6 ? H('#f0c040') : H('#b81a20'));
          for (let k = 0; k < 9; k++) { const an = -Math.PI * (0.18 + k * 0.08), L = 8 + (k % 3) * 2.2; ln(cx, cy - 20, cx + Math.cos(an) * L + wob, cy - 20 + Math.sin(an) * L, H(LF[k % 3]), 2); }
          ball(cx, cy - 11, 8.5, 10.5, P, skin);
        }
        return;
      }
      if (CK === 'swan') {
        const ice = k => (u, v, e, x, y) => { const l = u * LX + v * LY - k * 2; return l > 0.55 ? H('#ffffff') : l > 0 ? H('#e2f4fe') : l > -0.5 ? H('#c6e4f8') : H('#a8d0f0'); };   // flat ice, three steps
        if (T) {
          ellipse(cx - 6 + wob, cy + 1, 9, 6, ice(0)); ellipse(cx + 6 - wob, cy + 1, 9, 6, ice(0)); ellipse(cx, cy + 2, 6, 10, ice(0.1));
          ln(cx, cy - 5, cx - 1, cy - 11, H('#e8f8ff'), 3); ellipse(cx - 1, cy - 12.5, 2.4, 2.4, ice(0.15)); bp(cx - 1, cy - 15, H('#a8d0f0'));
        } else {
          box(cx - 11, cy - 4, cx + 11, cy, (X, Y, RX, RY) => Math.round(Y) === Math.round(cy - 4) ? H('#ffffff') : H('#d0ecfc'));
          ellipse(cx + 2, cy - 9, 11, 5.5, ice(0));
          ellipse(cx + 5 + wob * 0.5, cy - 14, 8, 6, (u, v, e, x, y) => v < 0.3 ? ice(0.05)(u, v, e, x, y) : 0);
          const nk = [[-6, -10], [-9, -15], [-8, -20], [-5, -24], [-6, -27]];
          for (let i = 0; i < nk.length - 1; i++) ln(cx + nk[i][0] + wob * i / 4, cy + nk[i][1], cx + nk[i + 1][0] + wob * (i + 1) / 4, cy + nk[i + 1][1], H(i % 2 ? '#e8f8ff' : '#c8e8fc'), 3);
          ellipse(cx - 7 + wob, cy - 27.5, 2.8, 2.1, ice(0.15)); bp(cx - 10 + wob, cy - 27, H('#a8d0f0')); bp(cx - 11 + wob, cy - 26, H('#a8d0f0'));
        }
        if (Math.floor(t * 2) % 3 === 0) { const gx = cx + (T ? 4 : 6), gy = cy - (T ? 3 : 15); bp(gx, gy, H('#ffffff')); bp(gx - 1, gy, H('#e8f8ff')); bp(gx + 1, gy, H('#e8f8ff')); bp(gx, gy - 1, H('#e8f8ff')); bp(gx, gy + 1, H('#e8f8ff')); }
        return;
      }
      if (CK === 'bamboo') {
        const GR = ['#1e5a1e', '#3a8a2a', '#7ac85a'], st = T ? [[-3, -2], [2, -3], [4, 2], [-2, 3], [0, 0]] : [[-5, 26], [-2, 20], [1, 29], [4, 22], [7, 17]];
        const leaf = (x, y, d) => ellipse(x + d * 3, y, 3.4, 1.4, (u, v) => H(v < 0 ? GR[2] : GR[1]));
        if (T) {
          ellipse(cx, cy, 9, 9, (u, v, e) => e > 0.7 ? (u * LX + v * LY > 0.2 ? H('#ffffff') : H('#c8ccd4')) : H('#e2d8c8'));   // pale pebbles
          for (let k = 0; k < 10; k++) { const an = k * 0.628 + 0.2, L = 9 + (k % 3) * 2.5; ellipse(cx + Math.cos(an) * L + wob, cy + Math.sin(an) * L, 3.2, 3.2, (u, v) => Math.abs(u * Math.sin(an) - v * Math.cos(an)) < 0.25 ? H(GR[2]) : H(k % 2 ? GR[1] : GR[0])); }
          for (const [dx, dy] of st) ellipse(cx + dx + wob, cy + dy, 1.5, 1.5, () => H(GR[2]));
          box(cx - 5, cy - 1, cx + 5, cy, H('#d81e1e'));
        } else {
          cyl(cx, cy - 8, 7.5, 8, ['#a8acb8', '#e0e4ec', '#ffffff'], (u, v, e) => e > 0.6 ? H('#ffffff') : H('#4a3020'));
          for (const [dx, h] of st) { const x0 = cx + dx; for (let y = 0; y < h; y++) { const x = Math.round(x0 + wob * y / 30); bp(x, cy - 8 - y, H(y % 6 === 5 ? GR[2] : GR[1])); bp(x + 1, cy - 8 - y, H(y % 6 === 5 ? GR[2] : GR[0])); } leaf(x0 + wob, cy - 8 - h, dx < 0 ? -1 : 1); leaf(x0 + wob, cy - 4 - h * 0.7, dx < 0 ? 1 : -1); }
          box(cx - 7, cy - 13, cx + 9, cy - 12, H('#d81e1e')); bp(cx + 10, cy - 11, H('#f0c040'));
        }
        return;
      }
      if (CK === 'ingots') {
        const GD = ['#7a5208', '#c8901a', '#f0c040', '#fff2a0'];
        const ingot = (x, y) => { ellipse(x, y, 4.6, T ? 3 : 2.2, (u, v) => tone4(GD, u * LX + v * LY - 0.15)); ball(x, y - (T ? 0 : 1.6), 2.2, T ? 2 : 1.8, GD); bp(x - 1, y - (T ? 1 : 2.5), H('#ffffff')); };
        if (T) {
          ellipse(cx, cy, 15.5, 15.5, (u, v, e) => e > 0.86 ? H('#f0c040') : H('#b81a20'));
          for (const [rr, n, a0] of [[10.4, 7, 0.3], [4.6, 3, 0.8]]) for (let k = 0; k < n; k++) { const an = a0 + k * 6.2832 / n; ingot(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); }
          ingot(cx + wob, cy);
        } else {
          ellipse(cx, cy, 16, 5.4, (u, v, e) => e > 0.75 ? H('#f0c040') : H('#b81a20'));
          for (let row = 0; row < 4; row++) { const n = 4 - row; for (let k = 0; k < n; k++) ingot(cx + (k - (n - 1) / 2) * 9 + wob * row / 3, cy - 3 - row * 5); }
        }
        if (Math.floor(t * 2) % 3 === 1) { const gx = cx + 5, gy = cy - (T ? 4 : 18); bp(gx, gy, H('#ffffff')); bp(gx - 1, gy, H('#fff2a0')); bp(gx + 1, gy, H('#fff2a0')); bp(gx, gy - 1, H('#fff2a0')); bp(gx, gy + 1, H('#fff2a0')); }
        return;
      }
      if (CK === 'noodles') {
        const nd = (u, v) => { const k = Math.sin(u * 9 + Math.sin(v * 6) * 2) + Math.sin(v * 11 - u * 3) * 0.5; return k > 1 ? H('#fff4b0') : k > -0.2 ? (u * LX + v * LY > 0.1 ? H('#f0d070') : H('#d8b048')) : H('#a87a28'); };
        const card = (x, y) => { box(x - 3, y - 5, x + 3, y + 3, (X, Y) => Math.abs(Math.round(X) - x) === 3 || Math.round(Y) === Math.round(y - 5) || Math.round(Y) === Math.round(y + 3) ? H('#f0c040') : H('#d81e1e')); bp(x, y - 2, H('#f0c040')); bp(x - 1, y - 1, H('#f0c040')); bp(x + 1, y - 1, H('#f0c040')); bp(x, y, H('#f0c040')); };
        if (T) {
          ellipse(cx, cy, 15.5, 15.5, (u, v, e) => e > 0.82 ? (u * LX + v * LY > 0.3 ? H('#ffffff') : H(GLAZE[2])) : nd(u, v));
          for (const [dx, dy] of [[-6, 4], [7, -3], [3, 8]]) ellipse(cx + dx, cy + dy, 1.4, 1.4, () => H('#5ab83a'));
          card(cx + wob, cy);
        } else {
          ellipse(cx, cy - 4, 15, 7, (u, v) => v > 0 ? sideC(['#d8d2e2', '#f0ece8', '#ffffff'], u) : 0);
          ellipse(cx + wob * 0.3, cy - 10, 13, 11, (u, v, e) => v < 0.55 ? nd(u, v) : 0);
          ellipse(cx, cy - 4, 15, 4.4, (u, v, e) => e > 0.75 ? H('#ffffff') : v > 0 ? nd(u, v) : 0);
          for (const [dx, dy] of [[-7, -8], [5, -14], [8, -6]]) bp(cx + dx, cy + dy, H('#5ab83a'));
          card(cx + wob, cy - 24);
        }
        return;
      }
      // a wide celadon bowl of water: lotus flowers and pads, floating candles and petals, or goldfish
      const water = (u, v, e) => Math.sin(Math.sqrt(e) * 14 - t * 2) > 0.85 ? H('#9ad2dc') : H('#6aaec0');
      const pad = (x, y, r, sq) => ellipse(x, y, r, r * sq, (u, v, e) => { const a = Math.atan2(v, u); if (a > 0.1 && a < 0.6) return 0; return e < 0.05 ? H('#8ad06a') : Math.abs(Math.sin(a * 4)) < 0.12 ? H('#6ab84a') : H('#2e7a2a'); });
      const flower = (x, y, s) => { if (T) { for (let k = 0; k < 8; k++) { const an = k * 0.785; ellipse(x + Math.cos(an) * 2.4 * s, y + Math.sin(an) * 2.4 * s, 1.9 * s, 1.9 * s, () => H(k % 2 ? '#ffb8d0' : '#f07aa0')); } ellipse(x, y, 1.6 * s, 1.6 * s, () => H('#f8e070')); }
        else { for (const [dx, h, c2] of [[-3.6, 2.2, '#f07aa0'], [3.6, 2.2, '#f07aa0'], [-2, 3.4, '#ffb8d0'], [2, 3.4, '#ffb8d0'], [0, 4, '#ffd0e0']]) ellipse(x + dx * s, y - h * s, 1.6 * s, h * s, (u, v) => v < 0.2 ? H(c2) : H('#d0508a')); ellipse(x, y - 1.2 * s, 1.4 * s, 0.8 * s, () => H('#f8e070')); } };
      const candle = (x, y) => { ellipse(x, y, 2.6, T ? 2.6 : 1.3, () => H('#f8f4ec')); if (!T) box(x - 2, y, x + 2, y + 1, H('#d8d0c0')); bp(x, y - (T ? 0 : 1), H('#2a1408')); bp(x, y - (T ? 1 : 2), H(Math.floor(t * 9 + x) % 2 ? '#ffffff' : '#ffd040')); bp(x, y - (T ? 2 : 3), H('#ff8a20')); post.push(() => ellipse(x, y - 2, 4, 4, (u, v, e, X, Y) => (e < 0.5 ? MV(buf[Y * G + X], '#ffd080', 0.2) : 0))); };
      if (T) {
        ellipse(cx, cy, 15.5, 15.5, (u, v, e) => e > 0.8 ? (u * LX + v * LY > 0.3 ? H('#d8ecdf') : H('#9ac8ae')) : water(u, v, e));
        pad(cx - 6, cy + 6, 6.2, 1); pad(cx + 7, cy - 4, 3.6, 1); pad(cx + 6, cy + 9, 3, 1);
        if (CV === 0) { flower(cx - 3 + wob, cy - 3, 1.3); flower(cx + 7, cy + 3, 1); }
        else if (CV === 2) for (let k = 0; k < 4; k++) { const an = t * (0.5 + k * 0.1) + k * 1.6, r = 4 + (k % 2) * 4, fx = cx + Math.cos(an) * r, fy = cy + Math.sin(an) * r, dx = -Math.sin(an), dy = Math.cos(an); ellipse(fx, fy, 2.4, 2.4, (u, v) => Math.abs(u * dy - v * dx) < 0.55 ? H(k % 2 ? '#f86a1a' : '#ffa030') : 0); ellipse(fx - dx * 2.6, fy - dy * 2.6, 1.6, 1.6, () => H('#ffd0a0')); bp(fx + dx * 1.5, fy + dy * 1.5, H('#ffffff')); }
        else { for (const [dx, dy] of [[-6, -4], [5, -7], [-2, 6], [8, 3]]) candle(cx + dx, cy + dy); for (const [dx, dy] of [[0, 0], [-8, 2], [3, -2]]) ellipse(cx + dx, cy + dy, 1.5, 1.2, () => H('#ff8ab0')); }
      } else {
        const PZ = ['#a8b0c4', '#e8ecf4', '#ffffff'], wy = cy - 14;
        ellipse(cx, cy, 12, 3.2, () => H('#2a1408'));
        ellipse(cx, cy - 3, 14, 5, (u, v) => v > 0 ? sideC(PZ, u) : 0);
        box(cx - 15, wy, cx + 15, cy - 3, (X, Y) => { const u = (X + 0.5 - cx) / 15, w = 15 - Math.max(0, (Y - (cy - 8))) * 0.25; if (Math.abs(X + 0.5 - cx) > w) return 0; if (Math.round(Y) === Math.round(wy + 2) || Math.round(Y) === Math.round(cy - 5) || (Y > wy + 3 && Y < cy - 6 && Math.abs(Math.sin(u * 7 + (Y - wy) * 0.6)) > 0.75)) return H(u > 0.45 ? '#2a4490' : '#3a5ab8'); return sideC(PZ, u); });
        ellipse(cx, wy, 15, 5, (u, v, e) => e > 0.76 ? (u * LX + v * LY > 0.2 ? H('#ffffff') : H('#c8d0e0')) : water(u / 0.9, v / 0.8, e));
        pad(cx - 8, wy + 1, 4, 0.42); pad(cx + 7, wy - 1, 3.6, 0.42); pad(cx + 2, wy + 2, 3, 0.42);
        if (CV === 0) { flower(cx - 4 + wob, wy - 1, 2); flower(cx + 7 + wob * 0.5, wy, 1.5); }
        else if (CV === 2) for (let k = 0; k < 3; k++) { const fx = cx - 8 + ((t * 4 + k * 7) % 16), fy = wy - 1 + k * 1.2; ellipse(fx, fy, 2.8, 1.3, () => H(k % 2 ? '#f86a1a' : '#ffa030')); bp(fx - 3, fy, H('#ffd0a0')); bp(fx - 3, fy - 1, H('#ffd0a0')); }
        else { for (const [dx, dy] of [[-9, 0], [-2, -2], [6, 1], [10, -2]]) candle(cx + dx, wy + dy); for (const [dx, dy] of [[3, -1], [-6, 2]]) bp(cx + dx, wy + dy, H('#ff8ab0')); }
      }
    }
    // a straight line in clean pixel steps (Bresenham), whole pixels only
    const bres = (x0, y0, x1, y1, fn) => { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, n = Math.max(dx, -dy) || 1; let e = dx + dy, i = 0; for (;;) { fn(x0, y0, i++ / n); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
    function bowl(s, t) {
      const sc = s.sc * (s.you ? 1.1 : 0.9), rx = Math.round(9 * sc), ry = Math.max(3, Math.round(9 * sc * TILT)), X = Math.round(s.x), Y = Math.round(s.y), DEP = TOP ? 0 : Math.max(2, Math.round(2.5 * sc));
      shadeOval(X + 1, Y + 2 + DEP, rx, ry);
      const bLen = s.bowl.length;
      if (s._bLen !== bLen || !s._bIdx) {
        const oldBuf = buf, tmp = SCR; tmp.fill(0); buf = tmp;
        const OUT = darkOf(H(GLAZE[2])), BS = [MV(H(GLAZE[2]), '#ffffff', 0.3), H(GLAZE[2]), MV(H(GLAZE[2]), AMBD, 0.25)];
        if (!TOP) shape(X - rx, Y, X + rx, Y + ry + DEP, (x, y) => y >= Y && inOval(X, Y + DEP, rx, ry)(x, y), (x, y, d) => d === 0 ? 0 : d === 1 ? OUT : BS[x < X - rx * 0.35 ? 0 : x > X + rx * 0.45 ? 2 : 1]);
        shape(X - rx, Y - ry, X + rx, Y + ry, inOval(X, Y, rx, ry), (x, y, d) => {
          if (d === 0) return TOP || y < Y ? OUT : 0;
          const u = (x + 0.5 - X) / rx, v = (y + 0.5 - Y) / ry;
          if (d === 1) return TOP || v < 0 ? OUT : H(GLAZE[4]);
          if (d === 2) return u * LX + v * LY > 0.3 ? H('#ffffff') : H(GLAZE[2]);
          return v < -0.3 ? H('#e2dcd8') : H('#fbf7f0');
        });
        s.bowl.forEach((m, i) => { const an = i * 2.4, r = i ? 2.6 + (i % 3) : 0, px = Math.round(X + Math.cos(an) * r * sc * 1.2), py = Math.round(Y + Math.sin(an) * r * sc * 0.6 * TILT) - (i > 2 ? 1 : 0); const mr = Math.max(2, Math.round(2.4 * sc)), mry = Math.max(1, Math.round(1.9 * sc * (TOP ? 1 : 0.8)));
          shape(px - mr, py - mry, px + mr, py + mry, inOval(px, py, mr, mry), (x, y, d) => d === 0 ? 0 : d === 1 && y > py ? darkOf(H(m.col)) : (x + 0.5 - px) * LX + (y + 0.5 - py) * LY > 0.6 ? MV(H(m.col), '#ffffff', 0.35) : H(m.col)); });
        buf = oldBuf;
        const bi = [], bc = [];
        const x0 = Math.max(0, X - rx - 3), x1 = Math.min(G - 1, X + rx + 3), y0 = Math.max(0, Y - ry - 3), y1 = Math.min(G - 1, Y + ry + DEP + 3);
        for (let y = y0; y <= y1; y++) { const row = y * G; for (let x = x0; x <= x1; x++) { const v = tmp[row + x]; if (v) { bi.push(row + x); bc.push(v); } } }
        s._bIdx = Int32Array.from(bi); s._bCol = Uint32Array.from(bc); s._bLen = bLen;
      }
      { const bi = s._bIdx, bc = s._bCol; for (let k = 0; k < bi.length; k++) buf[bi[k]] = bc[k]; }
      // chopsticks: a pair lying side by side (a darker stick and a lit one, 2 px together) in even pixel steps, resting
      // beside the bowl or reaching to a plate and back
      const k = t - s.chop < 1.1 ? Math.sin((t - s.chop) / 1.1 * Math.PI) : 0;
      const side = s.you ? 1 : (s.x < CX ? 1 : -1), bx = X + side * (rx + 3), by = Y + Math.round(ry * 0.4) + DEP;
      let tx = bx + side * 4, ty = Math.max(4, by - Math.round((TOP ? 13 : 12) * Math.min(1.2, sc)));
      if (s.chopTo && k > 0) { tx = bx + (s.chopTo[0] - bx) * k; ty = by + (s.chopTo[1] - by) * k; }
      chop(bx, by, tx, ty, k > 0.4 && s.carry ? s.carry : null);
    }
    // a pair of chopsticks from (x0, y0) toward (x1, y1): the direction snapped to an even step (straight, 1:2, 1:1, 2:1)
    function chop(x0, y0, x1, y1, carry) {
      x0 = Math.round(x0); y0 = Math.round(y0); const dx = Math.round(x1) - x0, dy = Math.round(y1) - y0, ax = Math.abs(dx), ay = Math.abs(dy), r = ax / Math.max(1, ay);
      const steep = r < 1, kk = r < 0.25 || r > 4 ? 0 : r < 0.7 || r > 1.6 ? 2 : 1, n = Math.max(ax, ay), sx = Math.sign(dx) || 1, sy = Math.sign(dy) || 1;
      const DK = [H('#b8683a'), H('#b8683a')], LT = [H('#f2b874'), H('#f2b874')];   // round 3: one even two-pixel stick colour, no mid-run switch
      let x = x0, y = y0;
      for (let i = 0; i < n; i++) {
        const u = i / n, tip = carry && u > 0.86, a = u < 0.3 ? 0 : 1, c1 = tip ? H(carry) : DK[a], c2 = tip ? H(carry) : LT[a];
        if (steep) { bp1(x, y, c1); bp1(x + 1, y, c2); } else { bp1(x, y, c2); bp1(x, y + 1, c1); }
        if (steep) { y += sy; if (kk && (i % kk === kk - 1)) x += sx; } else { x += sx; if (kk && (i % kk === kk - 1)) y += sy; }
      }
    }
    const steam = [];
    let ang0 = R() * Math.PI * 2;
    // round 3: the place card has its own corner: the table comes to rest with its plates turned clear of the card (the
    // least overlap of any plate with the card over one plate step); spinning still carries them past it
    {
      const occ = OCC.replace(/^(a|an|the) /, ''), all = micro.wrap(occ[0].toUpperCase() + occ.slice(1), 52).slice(0, 3).concat(micro.wrap(GRADE, 52).slice(0, 2));
      const TX = bestCt === null || bestCt === undefined ? 0 : 5, cw = Math.max(...all.map(l => micro.width(l) + TX)) + 8, ch = all.length * 7 + 4, cx1 = 3 + cw + 2, cy0 = G - 4 - ch - 2;
      const hit = a => { let o = 0; for (const pl of plates) { const pa = a + pl.p / nPlates * Math.PI * 2, wx = Math.cos(pa) * RING, wy = Math.sin(pa) * RING, s = scaleAt(wy), [fx, fy] = proj(wx, wy), rx = TOP ? 14 : Math.round(PRW * s), ry = TOP ? 14 : Math.max(4, Math.round(PRW * s * TILT)) + 2;
        const ox = Math.min(fx + rx, cx1) - Math.max(fx - rx, 0), oy = Math.min(fy + ry, G) - Math.max(fy - ry, cy0); if (ox > 0 && oy > 0) o += ox * oy; } return o; };
      let best = ang0, bo = Infinity; for (let k = 0; k < 18; k++) { const a = ang0 + k * Math.PI * 2 / nPlates / 18, o = hit(a); if (o < bo) { bo = o; best = a; } } ang0 = best;
    }
    // ---------------- pass 3, cute without trying too hard: what is cute about this mint, dealt here on the art stream (after
    // everything above, so the table, its plates and its rest angle are untouched). Faces only on the animals: the food, the
    // bowls, the lamp and the lanterns are just themselves. Most faces are plain dots or shut eyes; a charm in about one
    // mint in three, and then just one ----------------
    const pickL = l => l[Math.floor(R() * l.length) % l.length];
    const EYEC = ['#3a1e34', '#26306a', '#4a2818', '#4a1a4a', '#1e3a40'], IRIS = ['#4ac8e8', '#ff7ab0', '#9a7af0', '#4ad89a', '#f0a040'];
    const CHEEKS = [['oval', 5], ['none', 3], ['freckle', 1], ['heart', 0.5], ['lines', 0.5]];
    const CFACES = [['dot', 20], ['content', 10], ['happy', 16], ['sleepy', 5], ['cat', 12], ['oh', 7], ['wink', 6], ['blep', 4], ['anime', 3], ['star', 1.5], ['heart', 1.5]];
    const mkFace = () => ({ k: W(CFACES)[0], eye: pickL(EYEC), iris: pickL(IRIS), ck: W(CHEEKS)[0], br: R() < 0.08, rh: 'happy', rw: 'oh', nap: R() < 0.5 ? 'content' : 'sleepy' });
    const CHM = R() < 0.32 ? W([['petal', 3], ['sparkle', 3], ['steam', 2], ['heart', 1]])[0] : null;
    const KIT = {
      bow: [['ff...ff', 'fffkfff', 'ff...ff'], ['f...f', 'ffkff', 'f...f']], flower: [['..f..', 'ffcff', '.f.f.']],
      crumb: [['ff.', 'fhf']], leaf: [['.ff', 'ffh']],
    };
    const ACCC = { bow: { f: '#ff9ec4', k: '#f07aa8' }, flower: { f: '#fffaff', c: '#ffd070' }, crumb: { f: '#fff4dc', h: '#e8d4b0' }, leaf: { f: '#7ad890', h: '#5ab070' } };
    // ---------------- the cast: panda, red panda, tanuki, sparrow, cat, otter, capybara and a tortoise (a little long-life
    // tortoise, slow and content: its domed shell, its head and front feet out, sometimes nibbling a leaf). No zodiac animal
    // (the Occasions name years) and nothing on the menu. Each comes in two or three colour morphs: [shadow, fur, light, mark,
    // mark light] (the tortoise: shell shadow, shell, shell light, scute line, skin, skin light) ----------------
    const CAST = {
      panda: [['#d6cee4', '#f4f0f8', '#ffffff', '#7a7498', '#9c96b8'], ['#e0d2c8', '#f8f0ea', '#ffffff', '#9a7666', '#b8968a'], ['#e4d4e0', '#fbf2f6', '#ffffff', '#b87a98', '#d49ab4']],
      redpanda: [['#c8643e', '#e8844e', '#f8b080', '#8a4a5a', '#fff6ee'], ['#d8706a', '#f0947e', '#ffbea8', '#9a5070', '#fff6f2']],
      tanuki: [['#a88a78', '#c8aa8e', '#e8d0b4', '#8a6e86', '#fff2e2'], ['#c0845a', '#dca070', '#f4c898', '#8e6276', '#fff4e4']],
      sparrow: [['#c09070', '#d8b090', '#fbeedd', '#a87058', '#7a5a6a'], ['#6a9ad8', '#a8d0f0', '#fbe88a', '#6a90d0', '#56608a'], ['#a8a8cc', '#c8c8e4', '#f6e8f0', '#9898c0', '#5a5a80']],
      cat: [['#e0a070', '#f4c08e', '#fff0d8', '#e89060', '#ffb4c8'], ['#a8a4c8', '#c8c4e2', '#f0eefa', '#9894bc', '#ffb4c8'], ['#e4dcd8', '#fbf6f2', '#ffffff', '#f0a868', '#ffb4c8']],
      otter: [['#9a6e62', '#b88a7a', '#d8ac98', '#7a5260', '#fbeee2'], ['#8c8aaa', '#aaa8c6', '#ccc9e0', '#686688', '#f6f2f8']],
      capy: [['#b08060', '#cc9c78', '#e8bc96', '#8e5e50', '#a87262'], ['#9e8a8a', '#bca8a4', '#d8c8c2', '#7a6270', '#968084']],
      tortoise: [['#5e9a62', '#82bc78', '#b4dc98', '#4e8656', '#e8dca8', '#f6eed0'], ['#b0844e', '#d0a464', '#ecca8e', '#94683e', '#ecdcb4', '#f8f0d8']],
    };
    const SPECIES = Object.keys(CAST);
    // calm things that fit a lunch table: sitting, napping, nibbling a crumb (a sparrow perches, naps or hops about)
    const POSES = { sparrow: ['perch', 'perch', 'nap', 'hop'], q: ['sit', 'sit', 'nap', 'nap', 'nibble'] };
    const mkCrit = (spot, not, pose) => { let sp = pickL(SPECIES), n = 0; while (not.includes(sp) && n++ < 9) sp = pickL(SPECIES);
      const ps = POSES[sp] || POSES.q, P = mkFace();
      return { sp, mo: CAST[sp][Math.floor(R() * CAST[sp].length) % CAST[sp].length], pose: pose || pickL(ps), P, acc: R() < 0.08 && sp !== 'tortoise' ? pickL(['bow', 'scarf', 'flower']) : null, flip: R() < 0.5, spot, ph: R() * 7, tap: -9, box: null }; };
    // none (half the mints), one (~40%) or, rarely, two (~10%): at the table's edge, riding the turntable, peeking round the hero
    const NCR = (r => r < 0.5 ? 0 : r < 0.9 ? 1 : 2)(R());
    const crits = []; let PAIR = null;
    if (NCR === 1) { const sp = (r => r < 0.36 ? 'edge' : r < 0.86 ? 'ride' : 'peek')(R()); crits.push(mkCrit(sp, sp === 'peek' ? ['tortoise'] : [])); if (sp === 'peek' && crits[0].pose === 'nap') crits[0].pose = 'sit'; }
    else if (NCR === 2) {
      // a sparrow perched on a friend, or two sat side by side at the table's edge
      PAIR = TOP ? 'stack' : pickL(['side', 'stack']);
      if (PAIR === 'stack') { const a = mkCrit(TOP || R() < 0.5 ? 'edge' : 'ride', ['sparrow']); const b = mkCrit('top', [a.sp], 'perch'); b.sp = 'sparrow'; b.mo = CAST.sparrow[Math.floor(R() * 3) % 3]; b.small = true; b.acc = null; crits.push(a, b); }
      else { const a = mkCrit('edge', ['sparrow'], 'sit'), b = mkCrit('edge', [a.sp, 'sparrow'], R() < 0.4 ? 'nibble' : 'sit'); a.flip = false; b.flip = true; crits.push(a, b); }
    }
    // the rider sits on the turntable's rim in a gap between two plates (the gap where it rests in view: whole, clear of the
    // place card, your bowl and the hero), and goes round with it
    let RIDEA = 0;
    if (crits.some(c2 => c2.spot === 'ride')) {
      const rr = TR - (TOP ? 7 : 6), you = seats[0], cardR = 3 + CARD.r, ok = [];
      for (let gi = 0; gi < nPlates; gi++) { const a = ang0 + (gi + 0.5) / nPlates * Math.PI * 2, [sx, sy] = proj(Math.cos(a) * rr, Math.sin(a) * rr), wyy = Math.sin(a) * rr;
        let pen = 0; if (sx < 14 || sx > G - 15 || sy < 30 || sy > G - 6) pen += 9; if (sx < cardR + 9 && sy > G - CARD.b - 8) pen += 5; if (Math.abs(sx - you.x) < 20 && Math.abs(sy - you.y) < 16) pen += 4;
        if (!TOP && wyy < 8 && Math.abs(sx - CX) < 20 * HSC) pen += 6; if (TOP && Math.hypot(sx - CX, sy - CY) < 28) pen += 6; ok.push([pen + R() * 0.5, gi]); }
      ok.sort((a, b) => a[0] - b[0]); RIDEA = (ok[0][1] + 0.5) / nPlates * Math.PI * 2;
    }
    // (cutemix.cjs reads this summary in its test copy only)
    const CUTE = { charm: CHM || 'none', n: crits.length, pair: PAIR, crit: crits.map(c2 => c2.sp + ':' + c2.pose + ':' + c2.spot), acc: crits.map(c2 => c2.acc || 'none'), cface: crits.map(c2 => { const k = c2.pose === 'nap' ? c2.P.nap : c2.P.k; return c2.small || c2.pose === 'nap' || c2.sp === 'tortoise' ? smallK(k) : k; }) };
    // ---------------- drawing a critter: parts painted back to front into a little map, each with a one-pixel outline in the
    // darker shade of its own colour (so a head over a body gets its own line); then blitted, flipped or not, and its face ----------------
    const CMAP = new Map();
    const cpart = (inside, col, x0, y0, x1, y1, line) => {
      const mine = []; for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x + 0.5, y + 0.5)) { CMAP.set((y + 64) * 256 + x + 128, H(typeof col === 'function' ? col(x + 0.5, y + 0.5) : col)); mine.push(x, y); }
      if (line === false) return; const S2 = new Set(); for (let k = 0; k < mine.length; k += 2) S2.add((mine[k + 1] + 64) * 256 + mine[k] + 128);
      const oc = darkOf(H(line || (typeof col === 'function' ? col(x0, y1) : col)));
      for (let k = 0; k < mine.length; k += 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = (mine[k + 1] + dy + 64) * 256 + mine[k] + dx + 128; if (!S2.has(kk)) CMAP.set(kk, oc); }
    };
    const ovI = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    const ovP = (cx, cy, rx, ry, col, line) => cpart(ovI(cx, cy, rx, ry), col, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, line);
    const furF = (M, cx, cy, rx, ry, belly) => (x, y) => { const u = (x - cx) / rx, v = (y - cy) / ry; return v > 0.55 ? M[0] : (u + 0.45) ** 2 + (v + 0.5) ** 2 < 0.05 ? M[2] : belly && v > 0.05 && Math.abs(u) < 0.5 ? belly : M[1]; };
    const chain = (pts, r, colF, line) => cpart((x, y) => pts.some(([px, py]) => (x - px) ** 2 + (y - py) ** 2 <= r * r), (x, y) => { let bi = 0, bd = 1e9; pts.forEach(([px, py], i) => { const d = (x - px) ** 2 + (y - py) ** 2; if (d < bd) { bd = d; bi = i; } }); return colF(bi); },
      Math.min(...pts.map(p => p[0])) - r - 1, Math.min(...pts.map(p => p[1])) - r - 1, Math.max(...pts.map(p => p[0])) + r + 1, Math.max(...pts.map(p => p[1])) + r + 1, line);
    const blobs = (pts, colF, line) => cpart((x, y) => pts.some(([px, py, r]) => (x - px) ** 2 + (y - py) ** 2 <= r * r), colF,
      Math.min(...pts.map(p => p[0] - p[2])) - 1, Math.min(...pts.map(p => p[1] - p[2])) - 1, Math.max(...pts.map(p => p[0] + p[2])) + 1, Math.max(...pts.map(p => p[1] + p[2])) + 1, line);
    const rrI = (cx, cy, ax, ay, r) => (x, y) => { const dx = Math.max(0, Math.abs(x - cx) - (ax - r)), dy = Math.max(0, Math.abs(y - cy) - (ay - r)); return dx * dx + dy * dy <= r * r; };
    const triEar = (ex, ey, h, w, col, inner) => cpart((x, y) => { const d = y - (ey - h); return d >= 0 && d <= h + 0.6 && Math.abs(x - ex) <= d * w / h + 0.4; }, (x, y) => inner && Math.abs(x - ex) < (y - ey + h) * w / h * 0.45 && y > ey - h + 1.5 ? inner : col, ex - w - 2, ey - h - 1, ex + w + 2, ey + 1);
    // a held prop in local coordinates (centre cx, cy)
    const propL = (k, cx, cy) => { const rows = KIT[k][0], cm = ACCC[k], w = rows[0].length, h = rows.length, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
      rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') CMAP.set((y0 + j + 64) * 256 + x0 + i + 128, H(cm[ch])); }));
      for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const at = (a, b) => b >= 0 && b < h && a >= 0 && a < w && rows[b][a] !== '.'; if (at(i, j)) continue; if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) CMAP.set((y0 + j + 64) * 256 + x0 + i + 128, darkOf(H(cm.f))); } };
    // a head: ears, the head, its species' markings; returns the face anchor (eye row) and size
    function critHead(sp, M, hx, hy, sc, tw) {
      const rx = (sp === 'otter' ? 7.8 : 8.4) * sc, ry = (sp === 'capy' ? 6 : 6.4) * sc, small = sc < 0.9;
      if (sp === 'panda') for (const sd of [-1, 1]) ovP(hx + sd * 6.4 * sc, hy - 5.6 * sc - (sd < 0 ? tw : 0), 3 * sc, 3 * sc, M[3]);
      else if (sp === 'tanuki') for (const sd of [-1, 1]) ovP(hx + sd * 5.8 * sc, hy - 5.4 * sc - (sd < 0 ? tw : 0), 2.7 * sc, 2.7 * sc, (x, y) => y < hy - 5.4 * sc ? M[3] : M[0]);
      else if (sp === 'otter') for (const sd of [-1, 1]) ovP(hx + sd * 6.4 * sc, hy - 4.4 * sc - (sd < 0 ? tw : 0), 2 * sc, 1.9 * sc, M[0]);   // small round ears, low and wide
      else if (sp === 'capy') for (const sd of [-1, 1]) ovP(hx + sd * 5.2 * sc, hy - 5.8 * sc - (sd < 0 ? tw : 0), 1.7 * sc, 1.6 * sc, M[3]);   // tiny ears on a flat-topped head
      else if (sp === 'cat' || sp === 'redpanda') for (const sd of [-1, 1]) triEar(hx + sd * 5.6 * sc, hy - 3.6 * sc - (sd < 0 ? tw : 0), 5 * sc, 3.2 * sc, sp === 'redpanda' ? M[4] : M === CAST.cat[2] && sd < 0 ? M[3] : M[1], sp === 'redpanda' ? M[3] : M[4]);
      if (sp === 'capy') cpart(rrI(hx, hy + 0.6 * sc, 7.6 * sc, 7 * sc, 3.2 * sc), furF(M, hx, hy, rx, ry), hx - rx - 1, hy - ry - 1, hx + rx + 1, hy + ry + 3);   // a tall box of a head, corners soft
      else ovP(hx, hy, rx, ry, furF(M, hx, hy, rx, ry));
      const fy = Math.round(hy - 1.5 * sc), fx = Math.round(hx - 0.5);
      if (sp === 'panda') for (const ex of [fx - 3, fx + 4]) ovP(ex, fy + 1.5, 2.4 * sc, 2.5 * sc, M[4], false);
      else if (sp === 'tanuki') { ovP(fx - 3, fy + 1.6, 3.2 * sc, 2.2 * sc, M[3] === '#8a6e86' ? '#b49cae' : '#b88e9c', false); ovP(fx + 4, fy + 1.6, 3.2 * sc, 2.2 * sc, M[3] === '#8a6e86' ? '#b49cae' : '#b88e9c', false); ovP(fx + 0.5, fy + 4.2 * sc, 3 * sc, 1.8 * sc, M[4], false); }
      else if (sp === 'redpanda') { ovP(fx + 0.5, fy + 4 * sc, 3.6 * sc, 2 * sc, M[4], false); for (const sd of [-1, 1]) ovP(fx + 0.5 + sd * 6 * sc, fy + 3 * sc, 2 * sc, 1.8 * sc, M[4], false); }
      else if (sp === 'otter') { ovP(fx + 0.5, fy + 2.6 * sc, 5.6 * sc, 3.2 * sc, M[4], false); if (!small) for (const wx of [fx - 9, fx - 8, fx + 9, fx + 10]) cpart((x, y) => x >= wx && x < wx + 1 && y >= fy + 2 && y < fy + 3, M[3], wx - 1, fy + 1, wx + 1, fy + 3, false); }   // a pale face, whiskers
      else if (sp === 'capy') { cpart(rrI(fx + 0.5, fy + 3.8 * sc, 5.4 * sc, 2.8 * sc, 2 * sc), M[2], fx - 6, fy, fx + 7, fy + 8, false); if (!small) for (const nx of [fx - 2, fx + 3]) cpart((x, y) => x >= nx && x < nx + 1 && y >= fy + 2 && y < fy + 3, M[3], nx - 1, fy + 1, nx + 1, fy + 3, false); }   // its big blunt snout
      else if (sp === 'cat' && M === CAST.cat[2]) ovP(fx - 3.5, fy - 2.5, 3.2 * sc, 2.6 * sc, M[3], false);
      return [fx, fy, small ? 0 : 1];
    }
    // one critter, its pose, at (ox, oy) (its feet); returns its face anchor in screen pixels
    const _critCache = new Map();
    function critter(cr, ox, oy, t, mask) {
      const M = cr.mo, sp = cr.sp, ph = cr.ph, react = t - cr.tap < 1.3, hop = react && t - cr.tap < 0.45 ? 2 : 0;
      const B = Math.sin(t * 2.4 + ph * 3) > 0.7 ? -1 : 0, tw = (t + ph) % 4.3 < 0.16 ? 1 : 0, pose = cr.pose, chew = Math.floor(t * 2.5 + ph) % 3 === 0 ? 1 : 0;
      const qbody = !(sp === 'sparrow' || sp === 'tortoise');
      const pk = sp === 'sparrow' && pose === 'hop' && (t + ph) % 1.6 < 0.3 ? 1 : 0;
      const lift = sp === 'sparrow' && pose === 'hop' && (t + ph) % 1.4 < 0.25 ? 2 : 0;
      if (!cr._cid) cr._cid = _critCache.size + 1;
      const cKey = cr._cid + ':' + B + ':' + tw + ':' + chew + ':' + pk + ':' + pose + ':' + (mask ? 1 : 0);
      let entry = _critCache.get(cKey);
      if (!entry) {
        CMAP.clear(); let fa, sc = 1;
        if (sp === 'tortoise') {
          const nap = pose === 'nap', hd = nap ? 1.5 : 0;
          for (const fx2 of [-1.5, 8]) ovP(fx2, -1.2, 1.9, 1.5, M[4], M[0]);
          ovP(11, -2.6, 1.6, 1, M[4], M[0]);
          cpart((x, y) => ovI(3, -5.8, 8.4, 6.6)(x, y) && y < -1.6, (x, y) => {
            const u = (x - 3) / 8.4, v = (y + 5.8) / 6.6;
            if (v > 0.45) return Math.floor(x + 30) % 3 === 0 ? M[3] : M[0];
            if ((u + 0.4) ** 2 + (v + 0.55) ** 2 < 0.035) return M[2];
            if (Math.abs(Math.abs(u) - 0.34) < 0.06 && v > -0.75) return M[3];
            if (v > 0.3) return M[3];
            return Math.abs(u) < 0.34 ? M[2] : M[1];
          }, -7, -13, 13, -1, M[3]);
          ovP(-6.5, -5.4 + hd, 5.2, 4.2 - hd * 0.3, (x, y) => y < -7.6 + hd ? M[5] : M[4], M[0]);
          if (pose === 'nibble') propL('leaf', -6, -0.5 - chew);
          fa = [-7, Math.round(-7 + hd), 0];
        } else if (sp === 'sparrow') {
          const k = cr.small ? 0.74 : 1, nap = pose === 'nap';
          ovP(-6.5 * k, -3 * k, 2.6 * k, 1.5 * k, M[3]);
          for (const fx2 of [-2, 2]) cpart((x, y) => x >= fx2 && x < fx2 + 2 && y >= -1 && y < 0.5, '#e8a070', fx2 - 1, -2, fx2 + 2, 1);
          ovP(0.5, -6.2 * k + (nap ? 0.6 : 0), (nap ? 7.8 : 7) * k, (nap ? 5.6 : 6.2) * k, (x, y) => { const v = (y + 6.2 * k) / (6.2 * k); return v < -0.42 ? M[3] : v > 0.25 ? M[2] : M[1]; }, M[1]);
          if (!cr.small) for (const sd of [-1, 1]) ovP(0.5 + sd * 5.3, -4.8, 1.6, 1.3, M === CAST.sparrow[0] ? '#fff6ee' : M[2], false);
          ovP(4.6 * k, -4.5 * k, 3 * k, 2.4 * k, M[3]);
          fa = [0, Math.round(-8.4 * k) + pk, cr.small ? 0 : 1];
        } else if (pose === 'nap') {
          if (sp === 'otter') blobs([[7, -1.6, 2.2], [9, -1.4, 1.8], [10.8, -1.6, 1.3], [12, -2, 1]], () => M[1]);
          else if (sp === 'redpanda' || sp === 'tanuki' || sp === 'cat') chain([[7, -1.5], [9, -2], [10.5, -3], [11, -4.5]], sp === 'tanuki' ? 2.1 : 1.5, i => sp === 'redpanda' && i % 2 ? M[3] : M[1]);
          ovP(1.5, -3.6 + (B ? -0.4 : 0), 8.6, 3.8, furF(M, 1.5, -3.6, 8.6, 3.8));
          fa = critHead(sp, M, -4.5, -6.2, 0.78, 0);
          for (const px of [-7, -3]) ovP(px, -1, 1.8, 1.2, sp === 'panda' || sp === 'tanuki' || sp === 'redpanda' ? M[3] : M[2]);
          sc = 0.78;
        } else {
          const peek = cr.spot === 'peek', dark = sp === 'panda' || sp === 'tanuki' || sp === 'redpanda', pawC = dark ? M[3] : sp === 'capy' ? M[0] : M[2];
          if (!peek) {
            if (sp === 'redpanda') chain([[6, -2], [8, -3], [9.5, -5], [10.5, -7], [11, -9], [10.5, -11]], 1.9, i => i % 2 ? M[3] : M[1]);
            else if (sp === 'tanuki') chain([[6, -1.5], [8.5, -2.5], [10, -4.5], [10.5, -7]], 2.4, i => i === 3 ? M[3] : M[1]);
            else if (sp === 'cat') chain([[6.5, -2.5], [8.5, -3.5], [9.5, -5.5], [10, -7.5], [10, -9.5], [9, -11]], 1.1, () => M === CAST.cat[2] ? M[3] : M[1]);
            else if (sp === 'otter') blobs([[5.8, -1.8, 2.2], [8, -1.5, 1.9], [10, -1.6, 1.5], [11.6, -2.2, 1.1]], () => M[1]);
            else if (sp !== 'capy') ovP(6, -2, 2, 1.8, M[2]);
            const bw = sp === 'capy' ? 7.4 : sp === 'otter' ? 5.6 : 6.4, bh = sp === 'capy' ? 4.4 : sp === 'otter' ? 5.4 : 4.8, bcy = -bh + 0.3;
            ovP(0.5, bcy, bw, bh, (x, y) => { const v = (y - bcy) / bh, u = (x - 0.5) / bw; return v > 0.55 ? M[0] : Math.abs(u) < 0.42 && v > -0.2 ? (sp === 'panda' || sp === 'capy' ? M[1] : sp === 'otter' ? M[4] : M[2]) : M[1]; });
            for (const fx2 of [-2.5, 3.5]) ovP(fx2, -0.4, 2.2, 1.3, pawC);
          }
          const hy = peek ? -7.5 : -12.5 + B;
          fa = critHead(sp, M, 0.5, hy, 1, tw);
          if (peek) for (const px of [-4, 5]) ovP(px, -0.4, 2, 1.4, pawC);
          else { if (pose === 'nibble') propL('crumb', 0.5, -5 + B - chew); for (const px of [-3.5, 4.5]) ovP(px, -5 + B, 1.7, 1.6, pawC); }
        }
        if (cr.acc) {
          const [fx, fy] = fa, hx = fx + 0.5, top = fy - (sc < 0.9 ? 4 : 5);
          if (cr.acc === 'scarf' && qbody && pose !== 'nap' && cr.spot !== 'peek') { cpart((x, y) => ovI(0.5, -6.6 + B, 6.6, 1.5)(x, y), '#8cc8f0', -7, -9, 8, -4); cpart((x, y) => x >= 3 && x < 5 && y >= -6 + B && y < -2.5 + B, '#7ab8e4', 2, -7, 6, -1); }
          else if (cr.acc === 'bow' || cr.acc === 'scarf') propL2(KIT.bow[1], ACCC.bow, hx + 3, top - 1);
          else propL2(KIT.flower[0], ACCC.flower, hx - 7, top - 1);
        }
        const nP = CMAP.size, lxA = new Int16Array(nP), lyA = new Int16Array(nP), cA = new Uint32Array(nP);
        let idx = 0;
        for (const [k2, c2] of CMAP) { lyA[idx] = Math.floor(k2 / 256) - 64; lxA[idx] = (k2 % 256) - 128; cA[idx] = c2; idx++; }
        let pLx = null, pLy = null, pC = null;
        if (mask && cr.spot === 'peek' && qbody) {
          CMAP.clear(); const pawC = sp === 'panda' || sp === 'tanuki' || sp === 'redpanda' ? M[3] : sp === 'capy' ? M[0] : M[2];
          for (const px of [-4, 5]) ovP(px, -0.4, 2, 1.4, pawC);
          const mP = CMAP.size; pLx = new Int16Array(mP); pLy = new Int16Array(mP); pC = new Uint32Array(mP);
          let pidx = 0; for (const [k2, c2] of CMAP) { pLy[pidx] = Math.floor(k2 / 256) - 64; pLx[pidx] = (k2 % 256) - 128; pC[pidx] = c2; pidx++; }
        }
        entry = { lxA, lyA, cA, pLx, pLy, pC, fa };
        _critCache.set(cKey, entry);
      }
      const { lxA, lyA, cA, pLx, pLy, pC, fa } = entry;
      const X0 = ox, Y0 = oy - hop - lift, flp = cr.flip; let bx0 = 999, by0 = 999, bx1 = -999, by1 = -999;
      for (let k = 0; k < lxA.length; k++) {
        const X = X0 + (flp ? -lxA[k] : lxA[k]), Y = Y0 + lyA[k];
        if (X < 0 || Y < 0 || X >= G || Y >= G) continue;
        if (mask && mask[Y * G + X]) continue;
        buf[Y * G + X] = cA[k];
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
      if (pLx) {
        for (let k = 0; k < pLx.length; k++) {
          const X = X0 + (flp ? -pLx[k] : pLx[k]), Y = Y0 + pLy[k];
          if (X < 0 || Y < 0 || X >= G || Y >= G) continue;
          buf[Y * G + X] = pC[k];
          if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
        }
      }
      cr.box = [bx0, by0, bx1, by1];
      const fx = X0 + (cr.flip ? -fa[0] : fa[0]), fy = Y0 + fa[1];
      const ex = cr.dizzy ? 'dizzy' : react ? 'happy' : pose === 'nap' ? cr.P.nap : null;
      FMASK = mask || null; face(fx, fy, fa[2], t + ph, H(M[sp === 'otter' || sp === 'tortoise' ? 4 : sp === 'panda' ? 2 : 1]), ex, sp === 'sparrow' ? Object.assign({}, cr.P, { nm: 1 }) : cr.P); FMASK = null;
      if (sp === 'sparrow') { const bk = fa[2] ? ['###', '.#.'] : ['##']; bk.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') { const X = fx - (fa[2] ? 1 : 0) + i, Y = fy + [3, 2][fa[2] ? 0 : 1] + (fa[2] ? 1 : 0) + j; if (!(mask && mask[Y * G + X])) bp1(X, Y, H(j ? '#e88a50' : '#f8b070')); } })); }
      return [fx, fy];
    }
    // an accessory sprite into the critter map (local coordinates), outlined
    function propL2(rows, cm, x0, y0) { x0 = Math.round(x0); y0 = Math.round(y0); const w = rows[0].length, h = rows.length, at = (a, b) => b >= 0 && b < h && a >= 0 && a < w && rows[b][a] !== '.';
      rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') CMAP.set((y0 + j + 64) * 256 + x0 + i + 128, H(cm[ch])); }));
      for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { if (at(i, j)) continue; const n = at(i - 1, j) ? [i - 1, j] : at(i + 1, j) ? [i + 1, j] : at(i, j - 1) ? [i, j - 1] : at(i, j + 1) ? [i, j + 1] : null; if (n) CMAP.set((y0 + j + 64) * 256 + x0 + i + 128, darkOf(H(cm[rows[n[1]][n[0]]]))); } }
    // where each critter stands this frame: the table's edge (back left from your seat, the near corner from above), the rim
    // (riding), or on top of its friend; two at the edge stand side by side and lean in to boop noses or share a prop
    const EDGEX = TOP ? 106 : 18, edgeY = x => {
      if (TOP) return G - 7;
      let wy = -40; for (let k = 0; k < 6; k++) { const s2 = scaleAt(wy), wx = (x - CX) / s2; wy = -Math.sqrt(Math.max(0, TR * TR - wx * wx)) - 4; }
      const tTop = Math.round(CY - (TR + 14) * TILT * scaleAt(-(TR + 14)));
      return Math.max(tTop + 5, Math.min(Math.round(CY + wy * TILT * scaleAt(wy)) - 1, tTop + 9));
    };
    const keepIn = (x, y, w, h) => [Math.max(4 + w, Math.min(G - 5 - w, x)), Math.max(4 + h, Math.min(G - 5, y))];
    function critWhere(cr, t) {
      if (cr.spot === 'ride') { const rr = TR - (TOP ? 7 : 6), a = ang0 + RIDEA, [sx, sy] = proj(Math.cos(a) * rr, Math.sin(a) * rr); return { x: Math.round(sx), y: Math.round(sy), wy: TOP ? 98 : Math.sin(a) * rr + 0.2 }; }
      if (PAIR === 'side') { const i = crits.indexOf(cr), x = i ? 30 : 12; return { x, y: edgeY(x), wy: -999 + i }; }
      return { x: EDGEX, y: edgeY(EDGEX), wy: TOP ? 9999 : -999 };
    }
    function drawCrits(t, which) {
      for (const cr of crits) {
        if (cr.spot === 'top' || cr.spot === 'peek') continue;
        const w = critWhere(cr, t); if (which !== undefined && w.wy !== which) continue;
        cr.dizzy = cr.spot === 'ride' && (Math.abs(SPIN) > 4 || t - dizzyT < 1.4);
        const [x, y] = keepIn(w.x, w.y, cr.pose === 'nap' ? 14 : 12, 24);   // its widest pose (a nap, an otter's tail) whole and 4+ px in
        critter(cr, x, y, t);
        // a friend perched on its head
        const top = crits.find(c2 => c2.spot === 'top');
        if (top && PAIR === 'stack' && cr === crits[0]) { const bx = x + (cr.flip ? 1 : 0), by = cr.box[1] + 3; top.dizzy = cr.dizzy; critter(top, bx, by, t); }
      }
    }
    let dizzyT = -9, SPIN = 0;
    const CNAME = { panda: 'A panda', redpanda: 'A red panda', tanuki: 'A tanuki', sparrow: 'A sparrow', cat: 'A cat', otter: 'An otter', capy: 'A capybara', tortoise: 'A tortoise' };
    const CDO = { sit: 'here for lunch', nap: 'napping', nibble: 'nibbling a crumb', perch: 'here for lunch', hop: 'hopping about' };
    let glintA = 0;
    // light is added (never a white wash), and softly: the closer a channel is to white, the less it takes
    const addL = (i, a) => { const v = buf[i], ka = LAMPC, r0 = v & 255, g0 = (v >>> 8) & 255, b0 = (v >>> 16) & 255, r = r0 + ka[0] * a * (262 - r0) / 262, g2 = g0 + ka[1] * a * (262 - g0) / 262, b2 = b0 + ka[2] * a * (262 - b0) / 262; buf[i] = (0xff000000 | (b2 > 250 ? 250 : b2) << 16 | (g2 > 250 ? 250 : g2) << 8 | (r > 252 ? 252 : r)) >>> 0; };
    // the pendant lamp, seen from your seat: a cord, a lacquered shade lit from the left with a gold band, its open
    // underside glowing, and a small glow round it (a tall centrepiece stands in front of it)
    function lamp(lx, t) {
      const L4 = LSH.map(H), gold = [H('#8a5a14'), H('#c8902a'), H('#f0c040')];
      ellipse(lx, LYB + 1, LHW + 9, 8, (u, v, e, x, y) => { if (!cmask[y * G + x]) addL(y * G + x, e < 0.45 ? 0.12 : 0.06); return 0; });
      const lp = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G && y < G && !cmask[y * G + x]) buf[y * G + x] = v; };
      for (let y = 0; y < LTOP - 1; y++) { lp(lx, y, H('#6a4a44')); lp(lx + 1, y, H('#9a7a70')); }   // a 2 px cord
      lp(lx - 1, LTOP - 1, gold[1]); lp(lx, LTOP - 1, gold[2]); lp(lx + 1, LTOP - 1, gold[0]);
      for (let j = 0; j < LHH; j++) {
        const w = 2.5 + (LHW - 2.5) * Math.pow(j / (LHH - 1), 0.75), wr = Math.round(w);
        for (let x = -wr; x <= wr; x++) {
          const u = x / (w + 0.5), band = j === LHH - 2;
          lp(lx + x, LTOP + j, band ? gold[u < -0.35 ? 2 : u > 0.4 ? 0 : 1] : Math.abs(x) === wr ? L4[0] : j === 0 ? L4[2] : L4[u < -0.45 ? 3 : u < 0.1 ? 2 : u < 0.55 ? 1 : 0]);
        }
      }
      // the opening: the bulb's light on the shade's lit underside
      ellipse(lx, LYB + 1, LHW - 1.5, 1.8, (u, v, e, x, y) => cmask[y * G + x] ? 0 : H(e < 0.25 ? '#fff4dc' : e < 0.6 ? '#ffe2a4' : '#f0b860'));
    }
    // ---------------- Legendary 125x125 pixel-perfect medium renderer (zero overhead on Standard) ----------------
    const LEG = leg ? (() => {
      const LR = leg.R;
      const pRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
      const p32 = h => { const q = pRgb(h); return (0xff000000 | (q[2] << 16) | (q[1] << 8) | q[0]) >>> 0; };
      const mix32 = (a, b, u) => {
        const rr = Math.round(a[0] + (b[0] - a[0]) * u), gg = Math.round(a[1] + (b[1] - a[1]) * u), bb = Math.round(a[2] + (b[2] - a[2]) * u);
        return (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
      };
      const legTableTop = TOP ? -1 : Math.round(CY - (TR + 14) * TILT * scaleAt(-(TR + 14)));
      // Static edge map of bg so wall lattice, scrolls and panels translate crisply into Legendary mediums
      const bgLum = new Uint8Array(N), bgEdge = new Uint8Array(N);
      for (let i = 0; i < N; i++) { const v = bg[i]; bgLum[i] = ((v & 255) * 77 + ((v >>> 8) & 255) * 150 + ((v >>> 16) & 255) * 29) >> 8; }
      for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) {
        const i = y * G + x, l = bgLum[i];
        const d1 = Math.abs(l - bgLum[i - 1]), d2 = Math.abs(l - bgLum[i + 1]), d3 = Math.abs(l - bgLum[i - G]), d4 = Math.abs(l - bgLum[i + G]);
        bgEdge[i] = Math.max(d1, d2, d3, d4);
      }
      // Precomputed polar & elliptical turntable coordinates (zero per-frame hypot/atan2)
      const distT = new Float32Array(N), distC = new Float32Array(N), angC = new Float32Array(N);
      const tRy = Math.max(8, TR * TILT);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const i = y * G + x, dx = x + 0.5 - CX, dy = y + 0.5 - CY;
        distT[i] = Math.hypot(dx / TR, dy / tRy);
        distC[i] = Math.hypot(dx, dy);
        let a2 = Math.atan2(dy, dx); if (a2 < 0) a2 += 6.2832;
        angC[i] = a2;
      }
      // OKLCH-verified palettes (even lightness steps, hue turning ambient->key, zero #1afe49)
      const L1_PALS = {
        'Vermilion Silk': {
          night: ['#080a1c', '#121736', '#212854', '#3c3b6e', '#6c4b74', '#b46a64'],
          glow: ['#461618', '#8c2822', '#d8482c', '#f88a3c', '#ffd06c', '#fff5cc'],
          acc: '#ffd866', accHi: '#fff6cc', plq: ['#10122c', '#e68c46', '#fff2cc', '#070818'],
        },
        'Jade Courtyard': {
          night: ['#06141a', '#0e2630', '#1a404a', '#306064', '#5b867a', '#9fb494'],
          glow: ['#44240e', '#884a18', '#bc721e', '#e8a836', '#fbd66c', '#fff6cc'],
          acc: '#7ce2b8', accHi: '#e6fff2', plq: ['#091c24', '#e0aa48', '#fff6d4', '#051015'],
        },
        'Plum Festival': {
          night: ['#12081c', '#241338', '#3d2058', '#623574', '#945484', '#cf808a'],
          glow: ['#4c1428', '#942848', '#de4e6c', '#f89274', '#ffd292', '#fff6d8'],
          acc: '#ff90aa', accHi: '#fff0e0', plq: ['#1a0c28', '#f08c78', '#fff2dc', '#0e0618'],
        },
      };
      const L2_PALS = {
        'Burnished Forge': {
          cu: ['#140c18', '#3e1c1c', '#7c3722', '#ba5c30', '#e68e56', '#fcd4a8'],
          arc: ['#0a2c44', '#0e6c96', '#22c4ec', '#86f2ff', '#eefdff'],
          plq: ['#1a101d', '#22c4ec', '#fcd4a8', '#0c0710'],
        },
        'Smelted Rose': {
          cu: ['#160a1c', '#481e24', '#8a3a30', '#c86042', '#ee9464', '#ffd8b2'],
          arc: ['#0c2c4e', '#186ab0', '#3cc2ff', '#9ceeff', '#f0fdff'],
          plq: ['#1d0e22', '#3cc2ff', '#ffd8b2', '#0d0612'],
        },
        'Patina Bronze': {
          cu: ['#0a151e', '#1c303a', '#683c24', '#aa602e', '#df9248', '#fce0a2'],
          arc: ['#08323e', '#0e7a8a', '#22d4de', '#86faf8', '#ecffff'],
          plq: ['#0f1f28', '#22d4de', '#fce0a2', '#060d14'],
        },
      };
      const L3_LACQ = {
        'Cinnabar Imperial': ['#1a0608', '#3c0e12', '#68181c', '#962826', '#c44438'],
        'Obsidian Urushi': ['#0c0914', '#1b1428', '#2f2442', '#4c3b62', '#725c86'],
        'Jade Lacquer': ['#061812', '#0f3024', '#1c503c', '#2e7458', '#4d9b78'],
      };
      const L3_GILD = {
        '24k Palace Gold': ['#241608', '#58380e', '#9a6616', '#d49c24', '#f4cb54', '#fff4be'],
        'Rose Vermeil': ['#261014', '#5c2628', '#9e4842', '#d87a62', '#f6b48c', '#fff0d6'],
        'Imperial Electrum': ['#141826', '#343b52', '#626a7a', '#9c9a86', '#d8d0a2', '#fbf7dc'],
      };
      // Build active packed ramps & plaque colors
      let N32, NRGB, G32, GRGB, P32, PRGB, K32, KRGB, L32, LRGB, ACC32, ACCH32, PLQ32, padCol;
      if (leg.id === 0) {
        const pp = L1_PALS[LT.pal];
        N32 = new Uint32Array(pp.night.map(p32)); NRGB = pp.night.map(pRgb);
        G32 = new Uint32Array(pp.glow.map(p32)); GRGB = pp.glow.map(pRgb);
        ACC32 = p32(pp.acc); ACCH32 = p32(pp.accHi);
        PLQ32 = pp.plq.map(p32); padCol = pp.night[0];
      } else if (leg.id === 1) {
        const pp = L2_PALS[LT.alloy];
        P32 = new Uint32Array(pp.cu.map(p32)); PRGB = pp.cu.map(pRgb);
        K32 = new Uint32Array(pp.arc.map(p32)); KRGB = pp.arc.map(pRgb);
        PLQ32 = pp.plq.map(p32); padCol = pp.cu[0];
      } else {
        const lr = L3_LACQ[LT.lacq], gr = L3_GILD[LT.gild];
        L32 = new Uint32Array(lr.map(p32)); LRGB = lr.map(pRgb);
        G32 = new Uint32Array(gr.map(p32)); GRGB = gr.map(pRgb);
        PLQ32 = [L32[1], G32[4], G32[5], L32[0]]; padCol = lr[0];
      }
      // Precompute L1 lanterns + embers / fireflies / rain
      const lants = [];
      if (leg.id === 0) {
        const xs = TOP ? [16, 108] : [18, 105, 58];
        const ys = TOP ? [15, 16] : [14, 15, 11];
        for (let k = 0; k < xs.length; k++) {
          if (!TOP && k === 2 && LT.frame === 'Moon Arch') continue;
          const ox = xs[k] + LR.int(-3, 3), oy = ys[k] + LR.int(-2, 2);
          if (!TOP && k === 2 && Math.abs(ox - CX) < 12 && (CY - Math.round((HTOP[CK] || 28) * HSC)) < 26) continue;
          lants.push({ x: ox, y: oy, ph: LR.range(0, 6.28), r: k === 2 ? 4 : 5, h: k === 2 ? 5 : 6 });
        }
      }
      const embers = [];
      for (let k = 0; k < 20; k++) embers.push({ x: LR.range(6, G - 6), y: LR.range(6, G - 6), sp: LR.range(6, 15), ph: LR.range(0, 6.28), big: LR.bool(0.32), r: LR.range(18, 52) });
      const glints = [];
      for (let k = 0; k < 22; k++) glints.push({ x: LR.int(7, G - 8), y: LR.int(7, G - 8), ph: LR.range(0, 6.28), sp: LR.range(1.4, 2.8), big: LR.bool(0.35) });
      // Precompute L2 hammered copper relief (Planished Dimples / Riveted Plates / Radial Fluting) + Coil Spires
      let hammerV = null, hammerM = null, spires = null;
      if (leg.id === 1) {
        hammerV = new Int8Array(N);
        hammerM = new Uint8Array(N);
        if (LT.work === 'Planished Dimples') {
          const pts = [], cell = 11, cols = Math.ceil(G / cell);
          for (let gy = 0; gy < cols; gy++) for (let gx = 0; gx < cols; gx++) {
            pts.push([gx * cell + LR.range(1.5, cell - 1.5), gy * cell + LR.range(1.5, cell - 1.5)]);
          }
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            let d1 = 1e9, d2 = 1e9, bx = x, by = y;
            for (let k = 0; k < pts.length; k++) {
              const dx = x - pts[k][0], dy = y - pts[k][1], dd = dx * dx + dy * dy;
              if (dd < d1) { d2 = d1; d1 = dd; bx = pts[k][0]; by = pts[k][1]; } else if (dd < d2) d2 = dd;
            }
            const r1 = Math.sqrt(d1), r2 = Math.sqrt(d2), gap = r2 - r1;
            const i = y * G + x;
            // Concave beaten copper dimple: bright lower-right catch from top-left light + crisp planished ridge
            const nx = (x - bx) / 5.5, ny = (y - by) / 5.5;
            hammerV[i] = Math.max(-36, Math.min(36, Math.round((nx * 0.72 + ny * 0.72 - 0.1) * 34)));
            if (gap < 1.15) hammerM[i] = 1;
          }
        } else if (LT.work === 'Riveted Plates') {
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const i = y * G + x, px = x % 24, py = y % 20;
            const sh = Math.round(Math.sin(x * 0.22 + y * 0.14) * 14 + ((x + y) & 1 ? 4 : -4));
            hammerV[i] = sh;
            if (px === 0 || py === 0) hammerM[i] = 1;
            else if ((px === 3 || px === 21) && (py === 3 || py === 17)) hammerM[i] = 2;
            else if (px === 1 || py === 1) hammerV[i] = Math.min(36, sh + 20);
          }
        } else {
          // Radial Fluting: hand-chased sunburst copper flutes radiating from turntable center
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const i = y * G + x, fl = Math.sin(angC[i] * 24), ring = Math.sin(distC[i] * 0.55);
            hammerV[i] = Math.round(fl * 26 + ring * 8);
            if (Math.abs(fl) > 0.92 && distC[i] > 10) hammerM[i] = 1;
          }
        }
        if (LT.arc === 'Coil Spires') {
          // Placed along edges clear of corner bowls (top-left/top-right) and bottom-left plaque
          spires = TOP ? [
            { x: 6, y: 40 + LR.int(-3, 3), ph: LR.range(0, 6.28) },
            { x: G - 7, y: 40 + LR.int(-3, 3), ph: LR.range(0, 6.28) },
            { x: G - 7, y: G - 34 + LR.int(-3, 3), ph: LR.range(0, 6.28) },
            { x: 62 + LR.int(-6, 6), y: 6, ph: LR.range(0, 6.28) },
          ] : [
            { x: 9 + LR.int(-1, 2), y: 18 + LR.int(-2, 2), ph: LR.range(0, 6.28) },
            { x: G - 10 + LR.int(-2, 1), y: 18 + LR.int(-2, 2), ph: LR.range(0, 6.28) },
            { x: G - 9 + LR.int(-1, 1), y: G - 26 + LR.int(-2, 2), ph: LR.range(0, 6.28) },
          ];
        }
      }
      // Precompute L3 imperial background motif (Cloud Scroll / Dragon Fret / Sunburst Screen)
      let motifM = null;
      if (leg.id === 2) {
        motifM = new Uint8Array(N);
        if (LT.motif === 'Cloud Scroll') {
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const u = (x % 22) - 11, v = ((y + ((x / 22 | 0) & 1) * 9) % 18) - 9;
            const c1 = Math.hypot(u, v + 1), c2 = Math.hypot(u - 4, v + 2), c3 = Math.hypot(u + 4, v + 2);
            if ((Math.abs(c1 - 4.2) < 0.75 && v < 1) || (Math.abs(c2 - 2.6) < 0.65 && v < 1.5) || (Math.abs(c3 - 2.6) < 0.65 && v < 1.5) || (Math.abs(v - 2) < 0.55 && Math.abs(u) < 7)) motifM[y * G + x] = 1;
          }
        } else if (LT.motif === 'Dragon Fret') {
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const mx = x % 14, my = y % 14;
            if ((mx === 0 && my < 10) || (my === 0 && mx < 10) || (mx === 4 && my >= 4 && my <= 9) || (my === 4 && mx >= 4 && mx <= 9) || (mx === 9 && my >= 4 && my <= 9)) motifM[y * G + x] = 1;
          }
        } else {
          // Sunburst Screen: coromandel panel seams + golden radial rays
          for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
            const i = y * G + x, ray = Math.abs(Math.sin(angC[i] * 8));
            if (x % 31 === 0 || x % 31 === 1) motifM[i] = 2;
            else if (ray > 0.94 && distC[i] > 18) motifM[i] = 1;
          }
        }
      }
      // Reusable scratch buffers (zero per-frame GC)
      const LMAP = new Uint8Array(N), snapT = new Uint32Array(N);
      const lumB = new Uint8Array(N), satB = new Uint8Array(N), sR = new Uint8Array(N), sG = new Uint8Array(N), sB = new Uint8Array(N);
      const pings = [];
      const putP = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < G && y < G) buf[y * G + x] = v; };
      const crossP = (cx, cy, r, col, core) => {
        putP(cx, cy, core || col);
        for (let k = 1; k <= r; k++) { putP(cx - k, cy, col); putP(cx + k, cy, col); putP(cx, cy - k, col); putP(cx, cy + k, col); }
      };
      const ringP = (cx, cy, rad, col, dash) => {
        const n = Math.max(20, Math.round(rad * 6.4));
        for (let k = 0; k < n; k++) {
          if (dash && ((k >> 1) & 1)) continue;
          const th = k / n * 6.2832;
          putP(cx + Math.cos(th) * rad, cy + Math.sin(th) * rad, col);
        }
      };
      const LMAP_TURN = new Uint8Array(N), TURN_RIM = new Uint8Array(N);
      let _lmapAng = NaN;
      function markTurn() {
        snapT.set(buf);
        if (TOP && ang0 === _lmapAng) {
          LMAP.set(LMAP_TURN);
          return;
        }
        if (TOP) _lmapAng = ang0;
        for (let y = 0; y < G; y++) {
          const row = y * G, isWall = !TOP && y < legTableTop;
          for (let x = 0; x < G; x++) {
            const i = row + x;
            LMAP[i] = buf[i] !== bg[i] ? 2 : (isWall ? 0 : 1);
          }
        }
        if (TOP) {
          LMAP_TURN.set(LMAP);
          TURN_RIM.fill(0);
          for (let y = 1; y < G - 1; y++) {
            const row = y * G;
            for (let x = 1; x < G - 1; x++) {
              const i = row + x;
              if (LMAP_TURN[i] === 2 && (LMAP_TURN[i - 1] < 2 || LMAP_TURN[i + 1] < 2 || LMAP_TURN[i - G] < 2 || LMAP_TURN[i + G] < 2)) TURN_RIM[i] = 1;
            }
          }
        }
      }
      function markFg() {
        for (let i = 0; i < N; i++) {
          if (cmask[i]) LMAP[i] = 4;
          else if (buf[i] !== snapT[i]) LMAP[i] = 3;
        }
      }
      function ping(x, y, t) { pings.push({ x: Math.round(x), y: Math.round(y), t0: t }); if (pings.length > 8) pings.shift(); }
      const l0BaseGlow = new Float32Array(N);
      for (let i = 0; i < N; i++) l0BaseGlow[i] = Math.max(0, 1 - distT[i] * 0.78) * 0.85;
      const arcGlowBuf = leg.id === 1 ? new Uint8Array(N) : null;
      const ARC_R = 16, ARC_W = ARC_R * 2 + 1;
      const ARC_K8 = leg.id === 1 ? new Uint8Array(ARC_W * ARC_W) : null;
      if (ARC_K8) {
        for (let dy = -ARC_R; dy <= ARC_R; dy++) for (let dx = -ARC_R; dx <= ARC_R; dx++) {
          const d2 = dx * dx + dy * dy;
          ARC_K8[(dy + ARC_R) * ARC_W + (dx + ARC_R)] = d2 <= 256 ? Math.min(255, Math.round(240 / (1 + d2 * 0.0155))) : 0;
        }
      }
      const gSinX1 = leg.id === 1 ? new Float32Array(G) : null, gCosX1 = leg.id === 1 ? new Float32Array(G) : null;
      if (leg.id === 1) for (let x = 0; x < G; x++) { gSinX1[x] = Math.sin(x * 0.08); gCosX1[x] = Math.cos(x * 0.08); }
      const gSinX2 = leg.id === 2 ? new Float32Array(G) : null, gCosX2 = leg.id === 2 ? new Float32Array(G) : null;
      if (leg.id === 2) for (let x = 0; x < G; x++) { gSinX2[x] = Math.sin(x * 0.075); gCosX2[x] = Math.cos(x * 0.075); }
      const bgLitLuma = new Uint8Array(N);
      for (let i = 0; i < N; i++) { const v = bgLit[i]; bgLitLuma[i] = (77 * (v & 255) + 150 * ((v >>> 8) & 255) + 29 * ((v >>> 16) & 255)) >> 8; }
      const l1TurnBase = leg.id === 1 ? new Float32Array(N) : null;
      const l1TurnRing = leg.id === 1 ? new Uint8Array(N) : null;
      if (l1TurnBase) {
        const isInd0 = LT.arc === 'Induction Rings';
        for (let y = 0; y < G; y++) {
          const row = y * G, by = (y & 3) * 4;
          for (let x = 0; x < G; x++) {
            const i = row + x, dt = distT[i];
            l1TurnBase[i] = hammerV[i] * 1.35 + (BAY[by + (x & 3)] - 7.5) * 2.2 + 74;
            if (Math.abs(dt - 0.92) < 0.019) l1TurnRing[i] = 1;
            else if (isInd0 && Math.abs(dt - 0.57) < 0.015) l1TurnRing[i] = 2;
          }
        }
      }
      const l2TurnRing = leg.id === 2 ? new Uint8Array(N) : null;
      const l2BayOff = leg.id === 2 ? new Float32Array(N) : null;
      if (l2TurnRing) {
        for (let y = 0; y < G; y++) {
          const row = y * G, by = (y & 3) * 4;
          for (let x = 0; x < G; x++) {
            const i = row + x, dt = distT[i];
            l2BayOff[i] = (BAY[by + (x & 3)] - 7.5) * 1.8;
            if (Math.abs(dt - 0.9) < 0.03) l2TurnRing[i] = 1;
            else if (Math.abs(dt - 0.55) < 0.025 && ((x + y) & 1) === 0) l2TurnRing[i] = 2;
          }
        }
      }
      const l1OuterStatic = leg.id === 1 ? new Uint32Array(N) : null;
      if (l1OuterStatic) {
        const isRiv0 = LT.work === 'Riveted Plates';
        for (let y = 0; y < G; y++) {
          const row = y * G, by = (y & 3) * 4, ly0 = (!TOP && y < legTableTop) ? 0 : 1;
          for (let x = 0; x < G; x++) {
            const i = row + x, hm = hammerM[i], nearPlatter = distC[i] < 62;
            if (hm === 2 && nearPlatter) l1OuterStatic[i] = P32[3];
            else if (hm === 1 && nearPlatter && ((x + y) & 1) === 0) l1OuterStatic[i] = isRiv0 ? P32[0] : P32[2];
            else if (ly0 === 0 && bgEdge[i] > 18) l1OuterStatic[i] = P32[2];
            else {
              const sc0 = ly0 === 0 ? 0.8 : 1.0, base = sc0 * (bgLitLuma[i] * 0.16 + hammerV[i] * 0.58 + (BAY[by + (x & 3)] - 7.5) * 1.4) + (nearPlatter ? 6 : -14);
              const lo = base - sc0 * 8.01, hi = base + sc0 * 8.01;
              if (lo > 54) l1OuterStatic[i] = P32[2];
              else if (lo > 24 && hi <= 54) l1OuterStatic[i] = P32[1];
              else if (hi <= 24) l1OuterStatic[i] = P32[0];
            }
          }
        }
      }
      const l2OuterStatic = leg.id === 2 ? new Uint32Array(N) : null;
      if (l2OuterStatic) {
        for (let y = 0; y < G; y++) {
          const row = y * G, by = (y & 3) * 4, ly0 = (!TOP && y < legTableTop) ? 0 : 1, edgeY = y < G - 1 - y ? y : G - 1 - y;
          for (let x = 0; x < G; x++) {
            const i = row + x, mm = motifM[i], edgeX = x < G - 1 - x ? x : G - 1 - x, edgeD = edgeX < edgeY ? edgeX : edgeY;
            const showMotif = mm && (edgeD < 26 || (ly0 === 0 && Math.abs(x - CX) > 26));
            if (showMotif && mm === 2) continue;
            if (showMotif && mm === 1) { if (edgeD >= 16) l2OuterStatic[i] = L32[3]; continue; }
            if (ly0 === 0 && bgEdge[i] > 20) { l2OuterStatic[i] = L32[2]; continue; }
            const sc0 = ly0 === 0 ? 0.85 : 1.0, base = sc0 * (bgLitLuma[i] * 0.35 + (BAY[by + (x & 3)] - 7.5) * 1.4);
            const lo = base - sc0 * 14.01, hi = base + sc0 * 14.01;
            if (lo > 82) l2OuterStatic[i] = L32[2];
            else if (lo > 46 && hi <= 82) l2OuterStatic[i] = L32[1];
            else if (hi <= 46) l2OuterStatic[i] = L32[0];
          }
        }
      }
      const _exSrc = new Uint32Array(N), _exLy = new Uint8Array(N);
      const l1Static = leg.id === 1 ? new Uint32Array(N) : null;
      const l2Static = leg.id === 2 ? new Uint32Array(N) : null;
      let _l1CacheAng = NaN, _l2CacheAng = NaN, _boltStep = 0;
      const boltP = leg.id === 1 ? (x0, y0, x1, y1, seed, amp) => {
        const segs = 5;
        let px = x0, py = y0;
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (let s = 1; s <= segs; s++) {
          const u = s / segs;
          const j = s === segs ? 0 : Math.sin(seed * 17.3 + s * 9.7 + _boltStep * 3.1) * amp;
          const qx = x0 + dx * u + nx * j, qy = y0 + dy * u + ny * j;
          const steps = Math.max(1, Math.ceil(Math.max(Math.abs(qx - px), Math.abs(qy - py))));
          for (let m = 0; m <= steps; m++) {
            const bx = Math.round(px + (qx - px) * m / steps), by = Math.round(py + (qy - py) * m / steps);
            if (m === 0 || m === steps) putP(bx, by, K32[4]);
            else {
              if ((m & 3) === 0) putP(bx + (Math.abs(ny) > 0.5 ? 0 : 1), by + (Math.abs(ny) > 0.5 ? 1 : 0), K32[2]);
              putP(bx, by, (m & 1) ? K32[3] : K32[4]);
            }
          }
          px = qx; py = qy;
        }
      } : null;
      lumB.set(bgLitLuma);
      function render(t) {
        // Pass 1: cached luma/RGB/sat extraction (skips unchanged pixels in 1 integer compare!)
        for (let i = 0; i < N; i++) {
          const ly = LMAP[i];
          if (ly < 2) {
            if (_exLy[i] >= 2) { lumB[i] = bgLitLuma[i]; _exLy[i] = 0; _exSrc[i] = 0; }
            continue;
          }
          const v = buf[i];
          if (v === _exSrc[i] && (ly < 3 || _exLy[i] >= 3)) continue;
          const r = v & 255, g2 = (v >>> 8) & 255, b = (v >>> 16) & 255;
          lumB[i] = (77 * r + 150 * g2 + 29 * b) >> 8;
          _exSrc[i] = v;
          if (ly >= 3) {
            sR[i] = r; sG[i] = g2; sB[i] = b;
            const mx = r > g2 ? (r > b ? r : b) : (g2 > b ? g2 : b), mn = r < g2 ? (r < b ? r : b) : (g2 < b ? g2 : b);
            satB[i] = mx - mn;
            _exLy[i] = 3;
          } else {
            _exLy[i] = 2;
          }
        }
        // Pass 2: transformative pixel-perfect medium shader
        if (leg.id === 0) {
          // ---- MIDNIGHT LANTERN BANQUET ----
          const pulse = 0.94 + Math.sin(t * 2.1) * 0.06;
          const nL = lants.length, lxA = new Float32Array(nL), lyA = new Float32Array(nL);
          for (let k = 0; k < nL; k++) { lxA[k] = lants[k].x + Math.round(Math.sin(t * 1.1 + lants[k].ph) * 1.3); lyA[k] = lants[k].y; }
          const inv520 = 2.4 / 520, gr4 = GRGB[4], nr1 = NRGB[1], gr5 = GRGB[5];
          const dy2Arr = new Float32Array(nL);
          for (let y = 0; y < G; y++) {
            const row = y * G, by = (y & 3) * 4, inY = y > 0 && y < G - 1;
            for (let k = 0; k < nL; k++) { const dy = y - lyA[k]; dy2Arr[k] = dy * dy; }
            for (let x = 0; x < G; x++) {
              const i = row + x, lv = lumB[i], ly = LMAP[i], bay = BAY[by + (x & 3)];
              let glow = l0BaseGlow[i] * pulse;
              for (let k = 0; k < nL; k++) {
                const dx = x - lxA[k];
                const g0 = 0.88 / (1 + (dx * dx + dy2Arr[k]) * inv520);
                if (g0 > glow) glow = g0;
              }
              if (glow > 1) glow = 1;
              if (ly >= 3) {
                let fgOut = 0, topLit = 0;
                if (inY && x > 0 && x < G - 1) {
                  if (LMAP[i - 1] < 3 || LMAP[i + 1] < 3 || LMAP[i - G] < 3 || LMAP[i + G] < 3) {
                    fgOut = 1;
                    if (LMAP[i - G] < 3 || LMAP[i - 1] < 3) topLit = 1;
                  }
                }
                if (fgOut) {
                  buf[i] = (ly === 4 && topLit && lv > 130) ? G32[4] : N32[0];
                } else if (lv < 84) {
                  buf[i] = N32[0];
                } else {
                  const kWarm = glow * 0.85 + (ly === 4 ? 0.18 : 0.08), kw = kWarm > 1 ? 1 : kWarm, omw = 1 - kw;
                  const kL = 0.42 + 0.62 * kw;
                  let rr = sR[i] * kL * 1.12 + gr4[0] * kw * 0.25 + nr1[0] * omw * 0.28;
                  let gg = sG[i] * kL * 0.96 + gr4[1] * kw * 0.2 + nr1[1] * omw * 0.3;
                  let bb = sB[i] * kL * 0.8 + gr4[2] * kw * 0.11 + nr1[2] * omw * 0.44;
                  if (lv > 195 && kw > 0.38) {
                    const hi = (lv - 195) * (0.58 / 60);
                    rr += (gr5[0] - rr) * hi; gg += (gr5[1] - gg) * hi; bb += (gr5[2] - bb) * hi;
                  }
                  const cr = rr > 252 ? 252 : rr < 8 ? 8 : rr | 0;
                  const cg = gg > 246 ? 246 : gg < 8 ? 8 : gg | 0;
                  const cb = bb > 236 ? 236 : bb < 14 ? 14 : bb | 0;
                  buf[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
                }
              } else if (ly === 2) {
                const rim = inY && x > 0 && x < G - 1 && (LMAP[i - 1] < 2 || LMAP[i + 1] < 2 || LMAP[i - G] < 2 || LMAP[i + G] < 2);
                if (rim) buf[i] = (y < CY || x < CX) ? G32[4] : G32[1];
                else {
                  const qv = glow * 3.8 + (lv - 140) * 0.008 + (bay - 7.5) * 0.09;
                  if (qv > 3.1) buf[i] = G32[2];
                  else if (qv > 2.2) buf[i] = G32[1];
                  else if (qv > 1.35) buf[i] = N32[3];
                  else if (qv > 0.65) buf[i] = N32[2];
                  else buf[i] = N32[1];
                }
              } else {
                if (ly === 0 && bgEdge[i] > 16) buf[i] = glow > 0.6 ? G32[1] : N32[2];
                else {
                  const qv = glow * 4.4 + (bay - 7.5) * 0.11 + (ly === 1 ? 0.25 : -0.15);
                  if (qv > 3.7) buf[i] = G32[3];
                  else if (qv > 2.95) buf[i] = G32[2];
                  else if (qv > 2.2) buf[i] = G32[1];
                  else if (qv > 1.55) buf[i] = N32[3];
                  else if (qv > 0.95) buf[i] = N32[2];
                  else if (qv > 0.45) buf[i] = N32[1];
                  else buf[i] = N32[0];
                }
              }
            }
          }
          // Crisp animated silk lanterns hanging along top
          for (let k = 0; k < lants.length; k++) {
            const l = lants[k], sw = Math.round(Math.sin(t * 1.1 + l.ph) * 1.3), lx = l.x + sw, ly = l.y;
            for (let y = 0; y < ly - l.h; y++) { const cx2 = l.x + Math.round(sw * y / Math.max(1, ly)); putP(cx2, y, N32[2]); }
            for (let dy = -l.h; dy <= l.h; dy++) for (let dx = -l.r; dx <= l.r; dx++) {
              const e = (dx / l.r) ** 2 + (dy / l.h) ** 2; if (e > 1) continue;
              const rib = Math.abs(dx) === Math.round(l.r * 0.55);
              putP(lx + dx, ly + dy, e < 0.22 ? G32[5] : e < 0.52 ? G32[4] : rib ? G32[1] : G32[3]);
            }
            for (let dx = -2; dx <= 2; dx++) { putP(lx + dx, ly - l.h, G32[4]); putP(lx + dx, ly + l.h, G32[4]); }
            for (let ty = 1; ty <= 4; ty++) putP(lx + Math.round(Math.sin(t * 2.4 + l.ph + ty * 0.6) * 0.6), ly + l.h + ty, ty & 1 ? G32[4] : G32[2]);
          }
          // Banquet Frame trait
          if (LT.frame === 'Silk Garland') {
            for (let x = 2; x < G - 2; x++) {
              const sag = Math.round(Math.sin((x % 20) / 20 * Math.PI) * 3) + 2;
              putP(x, sag, N32[3]);
              if (x % 10 === 5) {
                const tw = Math.sin(t * 3 + x) > 0;
                putP(x, sag + 1, tw ? G32[5] : G32[4]); putP(x, sag + 2, G32[3]);
              }
            }
          } else if (LT.frame === 'Moon Arch') {
            const mx = G - 16, my = 14, mr = 7;
            for (let dy = -mr; dy <= mr; dy++) for (let dx = -mr; dx <= mr; dx++) {
              const d = Math.hypot(dx, dy); if (d > mr) continue;
              const cut = Math.hypot(dx - 3, dy + 2) < 5.2;
              if (!cut) putP(mx + dx, my + dy, d < 4.5 ? G32[5] : G32[4]);
            }
            for (const [sx, sy, sp] of [[G - 30, 8, 1], [G - 25, 22, 2], [G - 6, 26, 3], [8, 28, 4]]) {
              if (Math.sin(t * 2.2 + sp) > 0.1) crossP(sx, sy, 1, G32[4], G32[5]);
            }
          } else {
            // Night Lattice corner brackets
            for (const [cx2, cy2, dx, dy] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [2, G - 3, 1, -1], [G - 3, G - 3, -1, -1]]) {
              for (let k = 0; k < 10; k++) { putP(cx2 + dx * k, cy2, G32[3]); putP(cx2, cy2 + dy * k, G32[3]); }
              for (let k = 2; k < 7; k++) { putP(cx2 + dx * k, cy2 + dy * 2, G32[2]); putP(cx2 + dx * 2, cy2 + dy * k, G32[2]); }
              putP(cx2 + dx * 2, cy2 + dy * 2, G32[5]);
            }
          }
          // Night Sky animated particles
          if (LT.sky === 'Floating Embers') {
            for (const em of embers) {
              const ey = ((em.y - t * em.sp) % (G - 8) + (G - 8)) % (G - 8) + 4;
              const ex = em.x + Math.sin(t * 1.8 + em.ph) * 4;
              const flick = Math.sin(t * 5 + em.ph) > 0;
              putP(ex, ey, flick ? G32[5] : G32[4]);
              if (em.big) putP(ex, ey + 1, G32[3]);
            }
          } else if (LT.sky === 'Firefly Orbit') {
            for (let k = 0; k < 14; k++) {
              const em = embers[k], a2 = t * (0.45 + (k % 3) * 0.12) * (k & 1 ? 1 : -1) + em.ph;
              const fx = CX + Math.cos(a2) * em.r, fy = CY + Math.sin(a2) * em.r * (TOP ? 0.92 : TILT * 1.15) - (TOP ? 0 : 12);
              const lit = Math.sin(t * 3.4 + em.ph) > -0.2;
              if (lit) crossP(fx, fy, em.big && Math.sin(t * 3.4 + em.ph) > 0.6 ? 1 : 0, G32[4], ACCH32);
            }
          } else {
            // Lantern Rain: crisp diagonal moonlight streaks
            for (let k = 0; k < 18; k++) {
              const em = embers[k], ry = ((em.y + t * (28 + em.sp)) % G);
              const rx = ((em.x - t * 10 + G * 4) % G);
              putP(rx, ry, N32[4]); putP(rx + 1, ry - 2, N32[3]);
              if (ry > G - 28 && (k & 3) === 0) { putP(rx - 1, ry + 1, G32[4]); putP(rx + 1, ry + 1, G32[4]); }
            }
          }
          // Spin ember sparks when turntable turns
          if (Math.abs(SPIN) > 0.8) {
            for (let k = 0; k < 10; k++) {
              const a2 = ang0 + k * 0.628 + t * 2, rx = CX + Math.cos(a2) * (TR - 1), ry = CY + Math.sin(a2) * (TR - 1) * TILT;
              putP(rx, ry, k & 1 ? G32[5] : G32[4]);
            }
          }
        } else if (leg.id === 1) {
          // ---- VOLTAIC COPPER PLATTER (Hammered Copper & Crackling Electric-Cyan Plasma) ----
          const tShift = t * 1.15, arcStep = Math.floor(t * 9), tRy2 = Math.max(8, TR * TILT);
          // Active electric-cyan plasma source anchors (tight specular arc reflections on hammered copper)
          const arcPts = [];
          const rimPt = (a, radScale) => [CX + Math.cos(a) * TR * radScale, CY + Math.sin(a) * tRy2 * radScale];
          if (LT.arc === 'Coil Spires') {
            for (let k = 0; k < spires.length; k++) {
              const sp = spires[k], angS = Math.atan2((sp.y - CY) / TILT, sp.x - CX);
              const [rx, ry] = rimPt(angS + Math.sin(t * 1.7 + sp.ph) * 0.12, 0.98);
              arcPts.push([sp.x, sp.y - 2, 0.95], [rx, ry, 0.9]);
            }
          } else if (LT.arc === 'Induction Rings') {
            for (let k = 0; k < 6; k++) {
              const a = ang0 + k * 1.0472 + t * 0.55;
              const [rx, ry] = rimPt(a, 0.98);
              arcPts.push([rx, ry, 0.92]);
            }
          } else {
            // Rim Lightning: live crawling arc nodes around the hammered turntable perimeter
            for (let k = 0; k < 6; k++) {
              const a = ang0 + k * 1.0472 + Math.sin(t * 1.4 + k * 1.7) * 0.24 + t * 0.32;
              const [rx, ry] = rimPt(a, 0.99);
              arcPts.push([rx, ry, 0.95]);
            }
          }
          const indWave = ((t * 0.6) % 1), isInd = LT.arc === 'Induction Rings', isRiv = LT.work === 'Riveted Plates';
          // Stamp integer 0..255 arcGlow using precomputed 33x33 Uint8 kernel ARC_K8 (L1-cache resident, zero floats!)
          arcGlowBuf.fill(0);
          for (let k = 0; k < arcPts.length; k++) {
            const ax = Math.round(arcPts[k][0]), ay = Math.round(arcPts[k][1]);
            const ya = ay - ARC_R < 0 ? 0 : ay - ARC_R, yb = ay + ARC_R >= G ? G - 1 : ay + ARC_R;
            const xa = ax - ARC_R < 0 ? 0 : ax - ARC_R, xb = ax + ARC_R >= G ? G - 1 : ax + ARC_R;
            for (let y = ya; y <= yb; y++) {
              const row = y * G, kRow = (y - ay + ARC_R) * ARC_W - ax + ARC_R;
              for (let x = xa; x <= xb; x++) {
                const kv = ARC_K8[kRow + x];
                if (kv > arcGlowBuf[row + x]) arcGlowBuf[row + x] = kv;
              }
            }
          }
          const useCachedRim = TOP;
          _boltStep = arcStep;
          if (ang0 !== _l1CacheAng) {
            _l1CacheAng = ang0;
            l1Static.set(l1OuterStatic);
            for (let y = 0; y < G; y++) {
              const row = y * G, inY = y > 0 && y < G - 1;
              for (let x = 0; x < G; x++) {
                const i = row + x;
                if (LMAP[i] !== 2) continue;
                const turnRim = useCachedRim ? TURN_RIM[i] : (inY && x > 0 && x < G - 1 && (LMAP[i - 1] < 2 || LMAP[i + 1] < 2 || LMAP[i - G] < 2 || LMAP[i + G] < 2));
                const tr = l1TurnRing[i], hm = hammerM[i];
                if (turnRim) l1Static[i] = (x + y < CX + CY) ? P32[5] : P32[3];
                else if (tr === 1) l1Static[i] = isInd ? 0 : P32[4];
                else if (tr === 2 || isInd) l1Static[i] = 0;
                else if (hm === 2) l1Static[i] = P32[5];
                else if (hm === 1) l1Static[i] = isRiv ? P32[0] : P32[4];
                else {
                  const base = lumB[i] * 0.36 + l1TurnBase[i];
                  const lo = base - 20.01, hi = base + 20.01;
                  if (lo > 192) l1Static[i] = P32[5];
                  else if (lo > 152 && hi <= 192) l1Static[i] = P32[4];
                  else if (lo > 112 && hi <= 152) l1Static[i] = P32[3];
                  else if (lo > 78 && hi <= 112) l1Static[i] = P32[2];
                  else if (hi <= 78) l1Static[i] = P32[1];
                  else l1Static[i] = 0;
                }
              }
            }
          }
          for (let y = 0; y < G; y++) {
            const row = y * G, by = (y & 3) * 4, inY = y > 0 && y < G - 1;
            const sY = Math.sin(y * 0.065 - tShift), cY = Math.cos(y * 0.065 - tShift);
            for (let x = 0; x < G; x++) {
              const i = row + x, ly = LMAP[i], ag = arcGlowBuf[i];
              if (ly < 3 && ag === 0) {
                const st0 = l1Static[i];
                if (st0) { buf[i] = st0; continue; }
              }
              if (ly < 2) {
                const lv = lumB[i], bay = BAY[by + (x & 3)], hv = hammerV[i], hm = hammerM[i];
                const glint = gSinX1[x] * cY + gCosX1[x] * sY;
                const nearPlatter = distC[i] < 62;
                if (hm === 2 && nearPlatter) {
                  buf[i] = ag > 87 ? K32[2] : P32[3];
                } else if (hm === 1 && (ag > 71 || (nearPlatter && ((x + y) & 1) === 0))) {
                  buf[i] = ag > 107 ? K32[2] : ag > 71 ? K32[1] : (isRiv ? P32[0] : P32[2]);
                } else if (ly === 0 && bgEdge[i] > 18) {
                  buf[i] = ag > 82 ? K32[1] : P32[2];
                } else {
                  const s2 = (ly === 0 ? 0.8 : 1.0) * (lv * 0.16 + hv * 0.58 + glint * 8 + (bay - 7.5) * 1.4) + (nearPlatter ? 6 : -14);
                  if (ag > 127 && s2 > 26) buf[i] = K32[1];
                  else if (ag > 87 && s2 > 18 && ((x + y) & 1) === 0) buf[i] = K32[0];
                  else buf[i] = s2 > 54 ? P32[2] : s2 > 24 ? P32[1] : P32[0];
                }
              } else if (ly === 2) {
                const turnRim = useCachedRim ? TURN_RIM[i] : (inY && x > 0 && x < G - 1 && (LMAP[i - 1] < 2 || LMAP[i + 1] < 2 || LMAP[i - G] < 2 || LMAP[i + G] < 2));
                const tr = l1TurnRing[i], hm = hammerM[i];
                if (ag === 0) {
                  if (turnRim) buf[i] = (x + y < CX + CY) ? P32[5] : P32[3];
                  else if (tr === 1) {
                    if (isInd) { const chase = Math.sin(angC[i] * 6 - t * 4.5); buf[i] = chase > 0.4 ? K32[4] : chase > -0.25 ? K32[3] : K32[2]; }
                    else buf[i] = P32[4];
                  } else if (tr === 2) {
                    buf[i] = Math.sin(angC[i] * 4 + t * 3.8) > 0.3 ? K32[3] : K32[2];
                  } else if (isInd && Math.abs(distT[i] - indWave) < 0.015 && ((x + y) & 1) === 0) {
                    buf[i] = K32[2];
                  } else if (hm === 2) {
                    buf[i] = P32[5];
                  } else if (hm === 1) {
                    buf[i] = isRiv ? P32[0] : P32[4];
                  } else {
                    const s2 = lumB[i] * 0.36 + l1TurnBase[i] + (gSinX1[x] * cY + gCosX1[x] * sY) * 20;
                    buf[i] = s2 > 192 ? P32[5] : s2 > 152 ? P32[4] : s2 > 112 ? P32[3] : s2 > 78 ? P32[2] : P32[1];
                  }
                } else {
                  if (turnRim) {
                    buf[i] = ag > 92 ? K32[4] : ag > 51 ? K32[3] : (x + y < CX + CY) ? P32[5] : P32[3];
                  } else if (tr === 1) {
                    if (isInd) { const chase = Math.sin(angC[i] * 6 - t * 4.5); buf[i] = chase > 0.4 ? K32[4] : chase > -0.25 ? K32[3] : K32[2]; }
                    else buf[i] = ag > 76 ? K32[3] : ag > 46 ? K32[2] : P32[4];
                  } else if (tr === 2) {
                    buf[i] = Math.sin(angC[i] * 4 + t * 3.8) > 0.3 ? K32[3] : K32[2];
                  } else if (isInd && Math.abs(distT[i] - indWave) < 0.015 && ((x + y) & 1) === 0) {
                    buf[i] = K32[2];
                  } else if (hm === 2) {
                    buf[i] = ag > 89 ? K32[3] : P32[5];
                  } else if (hm === 1) {
                    buf[i] = ag > 92 ? K32[3] : ag > 56 ? K32[2] : (isRiv ? P32[0] : P32[4]);
                  } else {
                    const s2 = lumB[i] * 0.36 + l1TurnBase[i] + (gSinX1[x] * cY + gCosX1[x] * sY) * 20;
                    if (ag > 112 && s2 > 164) buf[i] = K32[3];
                    else if (ag > 82 && s2 > 142 && ((x + y) & 1) === 0) buf[i] = K32[2];
                    else buf[i] = s2 > 192 ? P32[5] : s2 > 152 ? P32[4] : s2 > 112 ? P32[3] : s2 > 78 ? P32[2] : P32[1];
                  }
                }
              } else {
                const lv = lumB[i], bay = BAY[by + (x & 3)], hv = hammerV[i], hm = hammerM[i];
                const glint = gSinX1[x] * cY + gCosX1[x] * sY;
                let ed = 0, fgOut = 0, topLeft = 0;
                if (inY && x > 0 && x < G - 1) {
                  if (LMAP[i - 1] < 3 || LMAP[i + 1] < 3 || LMAP[i - G] < 3 || LMAP[i + G] < 3) {
                    fgOut = 1;
                    if (LMAP[i - 1] < 3 || LMAP[i - G] < 3) topLeft = 1;
                  } else {
                    const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
                    ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
                  }
                }
                if (fgOut) {
                  if (ag > 82 && (!topLeft || ag > 148)) buf[i] = ag > 143 ? K32[4] : K32[3];
                  else if (topLeft && lv > 102) buf[i] = P32[5];
                  else buf[i] = P32[0];
                } else if (lv < 68) {
                  buf[i] = P32[0];
                } else if (ed > 34 && lv < 138) {
                  buf[i] = ag > 127 ? K32[2] : P32[1];
                } else {
                  const cVal = lv + glint * 18 + hv * 0.55 + (bay - 7.5) * 1.9 + (ly === 4 ? 14 : 6);
                  const idx = cVal > 228 ? 5 : cVal > 174 ? 4 : cVal > 122 ? 3 : cVal > 74 ? 2 : 1;
                  if (ag > 122 && (idx === 5 || (ed > 22 && idx >= 3) || (hm === 1 && ag > 143))) {
                    buf[i] = ag > 178 ? K32[4] : K32[3];
                  } else if (satB[i] > 60 && lv > 82 && idx >= 2 && idx <= 4) {
                    const pr = PRGB[idx], k2 = 0.16;
                    const rr = Math.min(255, Math.round(pr[0] * (1 - k2) + sR[i] * k2));
                    const gg = Math.min(255, Math.round(pr[1] * (1 - k2) + sG[i] * k2));
                    const bb = Math.min(255, Math.round(pr[2] * (1 - k2) + sB[i] * k2));
                    buf[i] = (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
                  } else {
                    buf[i] = P32[idx];
                  }
                }
              }
            }
          }
          // Hammerwork forged copper bezel frame (clean 2px perimeter clear of plaque)
          if (LT.work === 'Planished Dimples') {
            for (let k = 1; k < G - 1; k++) {
              putP(k, 1, P32[4]); putP(k, G - 2, P32[2]); putP(1, k, P32[4]); putP(G - 2, k, P32[2]);
              if (k > 2 && k < G - 3 && (k % 9 === 0)) { putP(k, 2, P32[5]); putP(k, G - 3, P32[3]); putP(2, k, P32[5]); putP(G - 3, k, P32[3]); }
            }
            for (const [cx2, cy2] of [[3, 3], [G - 4, 3], [G - 4, G - 4]]) crossP(cx2, cy2, 1, K32[3], K32[4]);
          } else if (LT.work === 'Riveted Plates') {
            for (let k = 1; k < G - 1; k++) {
              putP(k, 1, P32[3]); putP(k, G - 2, P32[2]); putP(1, k, P32[3]); putP(G - 2, k, P32[2]);
              if (k >= 10 && k <= G - 11 && ((k + arcStep) & 3) !== 0) { putP(k, 2, K32[2]); putP(G - 3, k, K32[2]); }
            }
            for (const [cx2, cy2, sx2, sy2] of [[2, 2, 1, 1], [G - 3, 2, -1, 1], [G - 3, G - 3, -1, -1]]) {
              for (let k = 0; k < 8; k++) { putP(cx2 + sx2 * k, cy2, P32[4]); putP(cx2, cy2 + sy2 * k, P32[4]); }
              putP(cx2 + sx2 * 2, cy2 + sy2 * 2, P32[5]); putP(cx2 + sx2 * 5, cy2 + sy2 * 2, P32[5]); putP(cx2 + sx2 * 2, cy2 + sy2 * 5, P32[5]);
            }
          } else {
            // Radial Fluting bezel with chased notches
            for (let k = 1; k < G - 1; k++) {
              const ch = (k % 6 === 0);
              putP(k, 1, ch ? K32[3] : P32[4]); putP(k, G - 2, ch ? K32[2] : P32[2]);
              putP(1, k, ch ? K32[3] : P32[4]); putP(G - 2, k, ch ? K32[2] : P32[2]);
              if (k > 3 && k < G - 4 && (k % 6 === 3)) { putP(k, 2, P32[2]); putP(k, G - 3, P32[1]); putP(2, k, P32[2]); putP(G - 3, k, P32[1]); }
            }
          }
          // Plasma Discharge hero visuals (Coil Spires / Induction Rings / Rim Lightning)
          if (LT.arc === 'Coil Spires') {
            for (let k = 0; k < spires.length; k++) {
              const sp = spires[k], sx = sp.x, sy = sp.y;
              // Crisp dark-outlined machined copper Tesla coil spire + tight glowing cyan plasma crown
              for (let dy = -1; dy <= 5; dy++) for (let dx = -3; dx <= 3; dx++) {
                const w = dy > 2 ? 3 : 2;
                if (Math.abs(dx) > w) continue;
                putP(sx + dx, sy + dy, (Math.abs(dx) === w || dy === 5) ? P32[0] : (dy & 1) ? (dx < 0 ? P32[5] : P32[3]) : K32[2]);
              }
              for (let dy = -4; dy <= -1; dy++) for (let dx = -2; dx <= 2; dx++) {
                const d = Math.hypot(dx, dy + 2.5); if (d > 2.0) continue;
                putP(sx + dx, sy + dy, d < 1.0 ? K32[4] : d < 1.6 ? K32[3] : K32[2]);
              }
              crossP(sx, sy - 2, ((arcStep + k) & 1) ? 2 : 1, K32[3], K32[4]);
              const tgt = arcPts[k * 2 + 1];
              boltP(sx, sy - 2, tgt[0], tgt[1], k + 1.3, 3.4);
              crossP(tgt[0], tgt[1], 1, K32[3], K32[4]);
            }
          } else if (LT.arc === 'Induction Rings') {
            // Orbiting cyan plasma emitter nodes skating along the inlaid copper induction track
            for (let k = 0; k < 6; k++) {
              const p0 = arcPts[k], p1 = arcPts[(k + 1) % 6];
              if ((k + arcStep) % 2 === 0) boltP(p0[0], p0[1], p1[0], p1[1], k + 2.7, 2.6);
              crossP(p0[0], p0[1], ((arcStep + k) & 1) ? 2 : 1, K32[3], K32[4]);
            }
            // One live radial discharge arc from rim node onto the inner induction ring (keeps centrepiece clear!)
            const hi0 = arcPts[arcStep % 6];
            const inPt = rimPt(ang0 + (arcStep % 6) * 1.0472 + t * 0.55 + 0.35, 0.57);
            boltP(hi0[0], hi0[1], inPt[0], inPt[1], 7.1, 2.8);
            crossP(inPt[0], inPt[1], 1, K32[3], K32[4]);
          } else {
            // Rim Lightning: live high-voltage cyan arcs crackling around the copper rim & leaping between plates
            for (let k = 0; k < 6; k++) {
              const p0 = arcPts[k], p1 = arcPts[(k + 1) % 6];
              if (k % 2 === 0 || (k + arcStep) % 3 === 0) boltP(p0[0], p0[1], p1[0], p1[1], k + 0.9, 3.8);
              crossP(p0[0], p0[1], ((arcStep + k) & 1) ? 2 : 1, K32[3], K32[4]);
            }
            const strikeA = arcPts[arcStep % 6], inA = rimPt(ang0 + (arcStep % 6) * 1.0472 + 0.45, 0.52);
            boltP(strikeA[0], strikeA[1], inA[0], inA[1], 11.2, 3.2);
            crossP(inA[0], inA[1], 1, K32[3], K32[4]);
          }
          // Drifting ionized cyan plasma sparks & warm hammered copper glints
          for (let k = 0; k < 12; k++) {
            const em = embers[k];
            const px = ((em.x + Math.sin(t * 2.1 + em.ph) * 5) % (G - 12) + (G - 12)) % (G - 12) + 6;
            const py = ((em.y - t * (5 + (k % 3) * 2.5)) % (G - 12) + (G - 12)) % (G - 12) + 6;
            const flick = Math.sin(t * 6.5 + em.ph) > 0;
            if (k < 8) {
              putP(px, py, flick ? K32[4] : K32[3]);
            } else {
              putP(px, py, flick ? P32[5] : P32[4]);
            }
          }
          // Spin plasma & hot-copper sparks when turntable turns
          if (Math.abs(SPIN) > 0.8) {
            for (let k = 0; k < 12; k++) {
              const a2 = ang0 + k * 0.5236 + t * 3.2;
              putP(CX + Math.cos(a2) * (TR - 1), CY + Math.sin(a2) * tRy2, k % 3 === 0 ? P32[5] : k & 1 ? K32[4] : K32[3]);
            }
          }
        } else {
          // ---- GILDED IMPERIAL ----
          const tShift = t * 0.9;
          if (ang0 !== _l2CacheAng) {
            _l2CacheAng = ang0;
            l2Static.set(l2OuterStatic);
            for (let y = 0; y < G; y++) {
              const row = y * G, inY = y > 0 && y < G - 1;
              for (let x = 0; x < G; x++) {
                const i = row + x;
                if (LMAP[i] !== 2) continue;
                const turnRim = TOP ? TURN_RIM[i] : (inY && x > 0 && x < G - 1 && (LMAP[i - 1] < 2 || LMAP[i + 1] < 2 || LMAP[i - G] < 2 || LMAP[i + G] < 2));
                const tr = l2TurnRing[i];
                if (turnRim) l2Static[i] = (x + y < CX + CY) ? G32[5] : G32[3];
                else if (tr === 1) l2Static[i] = 0;
                else if (tr === 2) l2Static[i] = G32[2];
                else {
                  const base = lumB[i] * 0.45 + l2BayOff[i];
                  const lo = base - 24.01, hi = base + 24.01;
                  if (lo > 112) l2Static[i] = L32[3];
                  else if (lo > 76 && hi <= 112) l2Static[i] = L32[2];
                  else if (hi <= 76) l2Static[i] = L32[1];
                  else l2Static[i] = 0;
                }
              }
            }
          }
          for (let y = 0; y < G; y++) {
            const row = y * G, by = (y & 3) * 4, inY = y > 0 && y < G - 1;
            const sY = Math.sin(y * 0.06 - tShift), cY = Math.cos(y * 0.06 - tShift);
            const edgeY = y < G - 1 - y ? y : G - 1 - y;
            for (let x = 0; x < G; x++) {
              const i = row + x, ly = LMAP[i];
              if (ly < 3) {
                const st2 = l2Static[i];
                if (st2) { buf[i] = st2; continue; }
              }
              if (ly < 2) {
                const lv = lumB[i], bay = BAY[by + (x & 3)], glint = gSinX2[x] * cY + gCosX2[x] * sY;
                const mm = motifM[i];
                const edgeX = x < G - 1 - x ? x : G - 1 - x, edgeD = edgeX < edgeY ? edgeX : edgeY;
                const showMotif = mm && (edgeD < 26 || (ly === 0 && Math.abs(x - CX) > 26));
                if (showMotif && mm === 2) buf[i] = glint > 0.2 ? G32[3] : G32[1];
                else if (showMotif && mm === 1) buf[i] = (edgeD < 16 && glint > 0.2) ? G32[3] : L32[3];
                else if (ly === 0 && bgEdge[i] > 20) buf[i] = L32[2];
                else {
                  const s2 = (ly === 0 ? 0.85 : 1.0) * (lv * 0.35 + glint * 14 + (bay - 7.5) * 1.4);
                  buf[i] = s2 > 82 ? L32[2] : s2 > 46 ? L32[1] : L32[0];
                }
              } else if (ly === 2) {
                const turnRim = TOP ? TURN_RIM[i] : (inY && x > 0 && x < G - 1 && (LMAP[i - 1] < 2 || LMAP[i + 1] < 2 || LMAP[i - G] < 2 || LMAP[i + G] < 2));
                const tr = l2TurnRing[i];
                if (turnRim) buf[i] = (x + y < CX + CY) ? G32[5] : G32[3];
                else if (tr === 1) buf[i] = (gSinX2[x] * cY + gCosX2[x] * sY) > 0.15 ? G32[4] : G32[3];
                else if (tr === 2) buf[i] = G32[2];
                else {
                  const s2 = lumB[i] * 0.45 + (gSinX2[x] * cY + gCosX2[x] * sY) * 24 + l2BayOff[i];
                  buf[i] = s2 > 112 ? L32[3] : s2 > 76 ? L32[2] : L32[1];
                }
              } else {
                const lv = lumB[i], bay = BAY[by + (x & 3)], glint = gSinX2[x] * cY + gCosX2[x] * sY;
                let ed = 0, fgOut = 0, topLeft = 0;
                if (inY && x > 0 && x < G - 1) {
                  if (LMAP[i - 1] < 3 || LMAP[i + 1] < 3 || LMAP[i - G] < 3 || LMAP[i + G] < 3) {
                    fgOut = 1;
                    if (LMAP[i - 1] < 3 || LMAP[i - G] < 3) topLeft = 1;
                  } else {
                    const d1 = Math.abs(lv - lumB[i - 1]), d2 = Math.abs(lv - lumB[i + 1]), d3 = Math.abs(lv - lumB[i - G]), d4 = Math.abs(lv - lumB[i + G]);
                    ed = d1 > d2 ? d1 : d2; if (d3 > ed) ed = d3; if (d4 > ed) ed = d4;
                  }
                }
                if (fgOut) {
                  buf[i] = (topLeft && lv > 105) ? G32[5] : L32[0];
                } else if (lv < 84) {
                  buf[i] = L32[0];
                } else if (ed > 34 && lv < 135) {
                  buf[i] = G32[1];
                } else if (ed > 22 && lv > 185) {
                  buf[i] = G32[3];
                } else {
                  const gVal = lv + glint * 18 + (bay - 7.5) * 1.8 + (ly === 4 ? 8 : 0);
                  const idx = gVal > 236 ? 5 : gVal > 180 ? 4 : gVal > 122 ? 3 : gVal > 70 ? 2 : 1;
                  if (satB[i] > 56 && lv > 76 && idx >= 2 && idx <= 4) {
                    const gr = GRGB[idx], k2 = 0.3;
                    const rr = Math.min(255, Math.round(gr[0] * (1 - k2) + sR[i] * k2));
                    const gg = Math.min(255, Math.round(gr[1] * (1 - k2) + sG[i] * k2));
                    const bb = Math.min(255, Math.round(gr[2] * (1 - k2) + sB[i] * k2));
                    buf[i] = (0xff000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
                  } else {
                    buf[i] = G32[idx];
                  }
                }
              }
            }
          }
          // Embossed imperial gold frame & corner medallions
          for (let k = 2; k < G - 2; k++) {
            putP(k, 2, G32[4]); putP(k, G - 3, G32[3]); putP(2, k, G32[4]); putP(G - 3, k, G32[3]);
            if (k >= 4 && k < G - 4) { putP(k, 4, G32[2]); putP(k, G - 5, G32[2]); putP(4, k, G32[2]); putP(G - 5, k, G32[2]); }
          }
          for (const [cx2, cy2] of [[6, 6], [G - 7, 6], [6, G - 7], [G - 7, G - 7]]) crossP(cx2, cy2, 2, G32[4], G32[5]);
          // Palace Motif animated gold-leaf sparkles & motes
          if (LT.motif === 'Cloud Scroll') {
            for (let k = 0; k < 16; k++) {
              const em = embers[k], mx = ((em.x + t * 4 + Math.sin(t + em.ph) * 3) % (G - 12) + (G - 12)) % (G - 12) + 6;
              const my = ((em.y + t * 3 + Math.cos(t * 0.9 + em.ph) * 3) % (G - 12) + (G - 12)) % (G - 12) + 6;
              const flip = Math.sin(t * 2.5 + em.ph) > 0;
              putP(mx, my, flip ? G32[5] : G32[4]);
              if (em.big) putP(mx + 1, my + (flip ? 0 : 1), G32[3]);
            }
          } else {
            for (const gl of glints) {
              const s2 = Math.sin(t * gl.sp + gl.ph);
              if (s2 > 0.42) crossP(gl.x, gl.y, s2 > 0.8 && gl.big ? 2 : 1, G32[4], G32[5]);
            }
          }
          // Spin gold-leaf sparks
          if (Math.abs(SPIN) > 0.8) {
            for (let k = 0; k < 10; k++) {
              const a2 = ang0 + k * 0.628 + t * 2.5;
              putP(CX + Math.cos(a2) * (TR - 1), CY + Math.sin(a2) * (TR - 1) * TILT, k & 1 ? G32[5] : G32[4]);
            }
          }
        }
        // Interactive tap effects (lantern halo / voltaic plasma burst / gilded starburst)
        for (let pi = pings.length - 1; pi >= 0; pi--) {
          const pg = pings[pi], u = (t - pg.t0) / 0.65;
          if (u < 0 || u > 1) { if (u > 1) pings.splice(pi, 1); continue; }
          const pr = 3 + u * 16;
          if (leg.id === 0) ringP(pg.x, pg.y, pr, u < 0.5 ? G32[5] : G32[4], true);
          else if (leg.id === 1) {
            ringP(pg.x, pg.y, pr, u < 0.45 ? K32[4] : K32[3], true);
            for (let k = 0; k < 6; k++) { const th = k * 1.0472 + u * 2.2; putP(pg.x + Math.cos(th) * (pr + 1), pg.y + Math.sin(th) * (pr + 1), k & 1 ? K32[4] : K32[2]); }
          }
          else { for (let k = 0; k < 10; k++) { const th = k / 10 * 6.283 + u * 1.4; putP(pg.x + Math.cos(th) * pr, pg.y + Math.sin(th) * pr, k & 1 ? G32[5] : G32[4]); } }
        }
      }
      return { markTurn, markFg, render, ping, plq: PLQ32, padCol };
    })() : null;
    function draw(t) {
      buf.set(bg);
      glintA = -2.3 + Math.sin(t * 0.35) * 0.9;
      // red lanterns hanging over the table in the room behind, swaying a little
      if (!TOP) for (const [lx0, ln] of LANT) {
        const sw = Math.round(Math.sin(t * 0.9 + lx0) * 1.2), lx = lx0 + sw, ly = ln;
        for (let y = 0; y < ly - 6; y++) { const xx = lx0 + Math.round(sw * y / ly); bp(xx, y, H('#5a3a34')); bp(xx + 1, y, H('#8a6458')); }   // a 2 px cord
        ellipse(lx, ly, 5.5, 6.5, (u, v) => { const rib = Math.abs(Math.sin(u * 4.2)) > 0.92, l = u * LX + v * LY; return rib ? H('#8a0a0a') : l > 0.4 ? H('#ff8a5a') : l > -0.25 ? H('#e02020') : H('#8a1010'); });
        for (let x = -3; x <= 3; x++) { bp(lx + x, ly - 7, H('#e8b030')); bp(lx + x, ly + 7, H('#e8b030')); }
        for (let k = 0; k < 4; k++) bp(lx + Math.round(Math.sin(t * 2 + k) * 0.5), ly + 8 + k, k % 2 ? H('#e8b030') : H('#c02020'));
      }
      turntable(ang0);
      if (TURN === 'Lucky Spin') { const [fx, fy] = proj(0, TR - 3), [gx, gy] = proj(0, TR + 3); for (let k = 0; k <= 6; k++) { const x = fx + (gx - fx) * k / 6, y = fy + (gy - fy) * k / 6; bp(x, y, H('#5a2a14')); bp(x + 1, y, H('#8a4a24')); } }
      if (LEG) LEG.markTurn();
      // plates sorted far to near, the centrepiece among them
      const list = plates.map(pl => { const pa = ang0 + pl.p / nPlates * Math.PI * 2; return { pl, wy: Math.sin(pa) * RING }; });
      list.push({ centre: true, wy: 0.5 }); if (SHAPE === 'Two-Tier') list.push({ tier: true, wy: 0.45 }); for (const cr of crits) if (cr.spot !== 'top' && cr.spot !== 'peek') list.push({ crit: true, wy: critWhere(cr, t).wy });
      for (const s of seats) list.push({ seat: s, wy: TOP ? 99 : Math.sin(s.a) * 99 });   // the far places sit behind the hero, yours in front
      list.sort((a, b) => a.wy - b.wy);
      for (const it of list) if (it.centre) hero(t); else if (it.crit) drawCrits(t, it.wy); else if (it.tier) tier(ang0); else if (it.seat) bowl(it.seat, t); else plate(it.pl, ang0, t);
      // steam over hot dishes, drifting
      // steam: small flat puffs (2x2 while fresh, one pale pixel pair as it thins), whole pixels
      for (const st of steam) { const a2 = Math.max(0, 1 - st.age / st.life); if (a2 < 0.25) continue; const x = Math.round(st.x + Math.sin(st.age * 3 + st.ph) * 1.5), y = Math.round(st.y), col = H(a2 > 0.6 ? '#fbf8f4' : '#eeeaf2'); bp1(x, y, col); bp1(x + 1, y, col); if (st.big && a2 > 0.6) { bp1(x, y - 1, col); bp1(x + 1, y - 1, col); } }
      for (const p of parts) bp(p.x, p.y, p.c);
      if (LEG) LEG.markFg();
      lightPass();
      if (!LANTERN_NIGHT && !(LEG && leg.id === 0)) {
        // the lamp's light as a thing you can see: a warm cone falls from the shade's opening to the table, and a crisp
        // two-step pool of it is ADDED to the middle of the turntable (light is added, softly, so whites never clip)
        const lx = CX + Math.round(Math.sin(t * 0.6) * 0.6), poolY = TOP ? CY : CY - 3, far = Math.round(CY - TR * TILT);
        if (!TOP && CONE > 0) for (let y = LYB + 2; y < far + 4; y++) {
          const w = LHW - 1 + (y - LYB - 2) * 0.62, wi = w * 0.55;
          for (let x = Math.max(0, Math.round(lx - w)); x <= Math.min(G - 1, Math.round(lx + w)); x++) { const i = y * G + x; if (!cmask[i]) addL(i, Math.abs(x - lx) < wi ? CONE : CONE * 0.5); }
        }
        const prx = TOP ? 34 : 44, pry = TOP ? 34 : 19;
        if (POOL > 0) {
          const px0 = Math.max(0, Math.floor(CX - prx - 1)), px1 = Math.min(G - 1, Math.ceil(CX + prx + 1));
          const py0 = Math.max(0, Math.floor(poolY - pry - 1)), py1 = Math.min(G - 1, Math.ceil(poolY + pry + 1));
          const invRx = 1 / prx, invRy = 1 / pry, pHi = POOL, pLo = POOL * 0.45;
          for (let y = py0; y <= py1; y++) {
            const v = (y + 0.5 - poolY) * invRy, v2 = v * v;
            if (v2 > 1) continue;
            const row = y * G;
            for (let x = px0; x <= px1; x++) {
              const u = (x + 0.5 - CX) * invRx, e = u * u + v2;
              if (e <= 1 && !cmask[row + x]) addL(row + x, e < 0.36 ? pHi : pLo);
            }
          }
        }
        if (LAMPV) lamp(lx, t);
      }
      if (ENVELOPE && envPl && envPl.sx !== undefined && !envTaken && (!envPl.dish || envPl.dish.left <= 0)) {
        // the red envelope that was under the plate
        const ex = Math.round(envPl.sx), ey = Math.round(envPl.sy), ew = 7, eh = TOP ? 5 : 4;
        for (let y = -eh; y <= eh; y++) for (let x = -ew; x <= ew; x++) bp(ex + x, ey + y, y === -eh ? H('#ff6a5a') : y === eh ? H('#8a0a0a') : H('#d81e1e'));
        for (let x = -2; x <= 2; x++) { bp(ex + x, ey - 1, H('#f0c040')); bp(ex + x, ey + 1, H('#f0c040')); } bp(ex, ey, H('#f0c040'));
        if (Math.floor(t * 2) % 3 === 0) { bp(ex + ew - 1, ey - eh - 1, H('#ffffff')); bp(ex + ew - 2, ey - eh, H('#fff2b0')); }
      }
      if (LEG) LEG.render(t);
      // the place card (the set's shared plaque): a pastel card with a 1 px lilac outline and dark-lilac text, bottom left; the
      // Grade's tier colour (or the named dish's) is a small tab beside its line, in the tier's own colour, outlined in its dark
      const msgOn = t - msgT < 2.6 && msg;
      const occ = OCC.replace(/^(a|an|the) /, ''), lines = micro.wrap(msgOn ? msg : occ[0].toUpperCase() + occ.slice(1), msgOn ? 60 : 52).slice(0, 3);
      const gl = msgOn ? [] : micro.wrap(GRADE, 52).slice(0, 2), tierN = msgOn ? msgTier : bestCt, tabRows = msgOn ? (msgTier === null ? 0 : lines.length) : gl.length;
      const all = lines.concat(gl), TABX = tierN === null || tierN === undefined ? 0 : 5;
      const w = Math.max(...all.map((l, i) => micro.width(l) + (i >= all.length - tabRows ? TABX : 0))) + 8, hh = all.length * 7 + 4, x0 = 3, y0 = G - 4 - hh;
      const PQ = LEG ? LEG.plq[0] : H('#f7f1f6'), PO = LEG ? LEG.plq[1] : H('#9a82b4'), PT = LEG ? LEG.plq[2] : H('#4a3466');
      for (let y = -1; y <= hh; y++) for (let x = -1; x <= w; x++) {
        const X = x0 + x, Y = y0 + y; if (Y < 0 || X < 0 || Y >= G || X >= G) continue;
        const edge = x === -1 || y === -1 || x === w || y === hh;
        if ((x === -1 || x === w) && (y === -1 || y === hh)) continue;   // rounded corners
        if (edge) { buf[Y * G + X] = PO; continue; }
        buf[Y * G + X] = PQ;
      }
      for (let x = 0; x <= w; x++) { const X = x0 + x, Y = y0 + hh + 1; if (Y < G && X < G) buf[Y * G + X] = LEG ? LEG.plq[3] : shade(buf[Y * G + X], 4); }   // its soft shadow
      for (let y = 0; y < hh; y++) { const X = x0 + w + 1, Y = y0 + y; if (Y < G && X < G) buf[Y * G + X] = LEG ? LEG.plq[3] : shade(buf[Y * G + X], 4); }
      all.forEach((l, i) => {
        const tabbed = TABX && i >= all.length - tabRows, ty = y0 + 7 + i * 7;
        if (tabbed && (!msgOn || i === 0)) { const tc = TIER[TIERS[tierN]], th = (msgOn ? 1 : tabRows) * 7 - 2; for (let y = 0; y < th; y++) for (let x = 0; x < 3; x++) { const X = x0 + 3 + x, Y = ty - 5 + y; buf[Y * G + X] = (x === 0 || x === 2 || y === 0 || y === th - 1) ? H(tc[1]) : H(tc[0]); } }
        text(buf, micro, l, x0 + 4 + (tabbed ? TABX : 0), ty, PT, 'left');
      });
      g.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const kk = Math.max(1, Math.floor(S / G)), dd = kk * G, o = Math.floor((S - dd) / 2);
      if (o > 0) { ctx.fillStyle = LEG ? LEG.padCol : '#000'; ctx.fillRect(0, 0, S, S); }
      ctx.drawImage(art, o, o, dd, dd);
    }
    const parts = [];
    let msg = null, msgT = -9, msgTier = null, envTaken = false;
    // what each mouthful is like, said as you eat it
    const TASTE = { fish: 'Silky fish, ginger on top', bird: 'Crisp skin, sticky glaze', greens: 'Garlicky greens, still crunchy', crab: 'Sweet crab. Messy fingers', buns: 'A fluffy bun, still warm', soup: 'A slurp of hot soup', noodles: 'Long noodles, long life', ribs: 'Sticky ribs. Worth it', lotus: 'Crunchy lotus, all holes', prawns: 'A juicy prawn', coins: 'Golden pastry. Lucky you', dragon: 'The dragon-scale fish!',
      hargow: 'A whole prawn in there', siumai: 'Siu mai, in one go', springrolls: 'Crunch. Too hot', duck: 'Duck, plum sauce, a pancake', charsiu: 'Sweet, sticky pork', mapo: 'Numbing. In a good way',
      eggtarts: 'Still wobbly', sesame: 'Chewy, then sweet', friedrice: 'A spoonful of rice', lobster: 'Lobster! Mind the shell', scallops: 'Soft as butter', clams: 'Sand in that one',
      sweetsour: 'Sweet, then sour', kungpao: 'Found a peanut', beefbroc: 'Beef, and a floret', aubergine: 'Soft and garlicky', teaeggs: 'Half an egg, marbled', cucumber: 'Cold and crunchy',
      mushrooms: 'Slippery mushroom', abalone: 'Abalone. Very grand', birdnest: 'A spoon of the good soup', pig: 'Crackling!', peaches: 'A peach bun. Long life', mooncakes: 'A wedge of mooncake',
      lychees: 'Peeled a lychee', mango: 'Cold and sweet', melon: 'Watermelon. Spat a pip', oranges: 'An orange wedge', gailan: 'Gai lan, a bit bitter', squid: 'Salty, peppery squid',
      whitecut: 'Tender chicken', greenbeans: 'Blistered beans', porkbelly: 'Melting pork belly', parcel: 'Unwrapped the leaf', turnipcake: 'Crisp outside, soft in' };
    const envPl = ENVELOPE ? plates[(parseInt(c.hash.slice(-4), 16) || 0) % plates.length] : null;
    // a little steam already rising in the tile
    const R2s = { s: (sm ^ 0x7e57) | 0 };
    const R2 = () => { R2s.s = (Math.imul(R2s.s, 1664525) + 1013904223) | 0; return (R2s.s >>> 8) / 16777216; };
    const HOT = { fish: 1, soup: 1, buns: 1, noodles: 1, dragon: 1, bird: 0.5, crab: 0.5 };
    const HOTC = { hotpot: 1.4, steamers: 1.2, fish: 0.5, bird: 0.35, buns: 0.45, noodles: 0.5 }, CTOPH = Object.fromEntries(Object.entries({ bamboo: 30, ingots: 20, noodles: 24, hotpot: 22, steamers: 21, fish: 3, bird: 5, buns: 26, fruit: 30, cake: 26, melon: 18, vase: 34, lantern: 28, moon: 15, bonsai: 30, candles: 28, tea: 17, pineapple: 30, swan: 28, lotus: 18 }).map(([k, v]) => [k, Math.round(v * HSC)]));
    function emitSteam(dt, k) {
      if (HOTC[CK] && R2() < dt * 5 * HOTC[CK] * k && steam.length < 70) steam.push({ x: CX + (R2() - 0.5) * (CK === 'hotpot' ? 20 : 12), y: TOP ? CY + (R2() - 0.5) * 12 : CY - LIFT - (CK === 'hotpot' ? 9 : CTOPH[CK]), vy: -6 - R2() * 5, age: 0, life: 1.4 + R2(), ph: R2() * 6, big: R2() < 0.5 });
      for (const pl of plates) { const q = pl.dish; if (!q || q.left <= 0 || !HOT[q.kind] || pl.sx === undefined) continue; if (R2() < dt * 4 * HOT[q.kind] * k && steam.length < 70) steam.push({ x: pl.sx + (R2() - 0.5) * pl.rx, y: pl.sy - pl.ry * 0.3, vy: -6 - R2() * 5, age: 0, life: 1.4 + R2(), ph: R2() * 6, big: R2() < 0.4 }); }
    }
    function stepSteam(dt) { for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.age += dt; s.y += s.vy * dt; if (s.age > s.life) steam.splice(i, 1); } }
    draw(0);
    for (let i = 0; i < 40; i++) { emitSteam(1 / 15, 1); stepSteam(1 / 15); }
    draw(0);

    // ---------------- play ----------------
    const kk0 = () => Math.max(1, Math.floor(S / G)), toArt = v => (v * S - Math.floor((S - kk0() * G) / 2)) / kk0();
    const say = (s, t, tr) => { msg = s; msgT = t; msgTier = tr === undefined ? null : tr; };
    const COL = { fish: '#cfd5de', bird: '#c8641e', greens: '#4aa03a', crab: '#e8502a', buns: '#f8f4e8', soup: '#d8b070', noodles: '#eec860', ribs: '#b84a1a', lotus: '#ece0c4', prawns: '#f08a5a', coins: '#f0c040', dragon: '#f0c040',
      hargow: '#f4ece0', siumai: '#f4d860', springrolls: '#e8b050', duck: '#f4ecd6', charsiu: '#c83a26', mapo: '#a8281a', eggtarts: '#f8d040', sesame: '#e8b050', friedrice: '#f0dc98', lobster: '#e04a24',
      scallops: '#fff6e8', clams: '#e0ccb0', sweetsour: '#f8822a', kungpao: '#a8643a', beefbroc: '#5a2a14', aubergine: '#6e3488', teaeggs: '#d8b088', cucumber: '#d0ecb0', mushrooms: '#6e4420',
      abalone: '#9a8a66', birdnest: '#fffaf0', pig: '#b8561a', peaches: '#ff9aaa', mooncakes: '#c88a34', lychees: '#ffffff', mango: '#f8b840', melon: '#ff6a6a', oranges: '#ffb040', gailan: '#3a8a2a',
      squid: '#f4d8a0', whitecut: '#fff8e8', greenbeans: '#4a9a3a', porkbelly: '#a8401e', parcel: '#6aa848', turnipcake: '#f4e2b0' };
    const CPUFF = { fish: [['#eef2f8', '#5ab83a']], bird: [['#f0a050', '#fff0a0']], buns: [['#ffffff', '#ff9aaa']], fruit: [['#f8962a', '#3a8a2a']], cake: [['#f07aa0', '#ffffff', '#ffd040']], hotpot: [['#ffffff', '#e86a50']], melon: [['#ff6a6a', '#c8f0a0']],
      vase: [['#f08aa8', '#ffc8d8', '#ff8a8a'], 1], lantern: [['#ffd040', '#fff2b0']], moon: [['#f0c070', '#d89848']], steamers: [['#ffffff', '#dcb070']], bonsai: [CV ? ['#ffb8c8', '#ffffff'] : ['#6aa04a', '#3e7a30'], 1], candles: [['#ffd040', '#ffffff']],
      tea: [['#c8862a', '#ffffff']], pineapple: [['#f0c040', '#6ab84a']], swan: [['#ffffff', '#e8f8ff', '#a8d0f0']], lotus: [CV === 2 ? ['#5a9aa8', '#ffffff', '#ffa030'] : ['#ffb8d0', '#f07aa0', '#5a9aa8'], CV === 2 ? 0 : 1], bamboo: [['#7ac85a', '#3a8a2a'], 1], ingots: [['#ffe070', '#f0c040', '#ffffff']], noodles: [['#fbe890', '#eec860']] };
    let cenHover = false;
    let om = 0, turned = 0, wasDown = false, grabA = null, lastA = 0, lastUser = -99, stopped = true, lastTick = 0, eaten = new Set(), toastT = -9, nextCourse = -1;
    const toWorld = (x, y) => { const dy = (y - CY) / TILT; const s = scaleAt(dy); return [(x - CX) / s, dy / s]; };
    // what is drawn at an art point, nearest first: seen from your seat the food stands proud of its plate and
    // the centrepiece stands tall, so test their drawn shapes, not the spots on the turntable under them
    const onPlate = (p, x, y) => p.sx !== undefined && (((x - p.sx) / p.rx) ** 2 + ((y - p.sy) / p.ry) ** 2 < 1 || (!TOP && p.dish && p.dish.left > 0 && ((x - p.sx) / p.rx) ** 2 + ((y - p.sy + 2.2 * p.rx / PRW) / (p.rx * 0.8)) ** 2 < 1));
    const onCentre = (x, y) => TOP ? Math.hypot(x - CX, y - CY) < 15 * HSC : Math.abs(x - CX) < 15 * HSC && y > CY - LIFT - Math.max(12, CTOPH[CK] || 12) - 4 && y < CY + 5;
    const hitAt = (x, y) => { const pls = plates.filter(p => onPlate(p, x, y)).sort((a, b) => b.wy - a.wy); const near = pls[0]; if (onCentre(x, y) && (!near || near.wy < 0.5)) return 'centre'; return near || null; };
    function takeFrom(s, t) {
      // the plate nearest the seat's direction
      let best = null, bd = 1e9;
      for (const pl of plates) { const pa = ang0 + pl.p / nPlates * Math.PI * 2; let d = Math.abs(((pa - s.a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); if (d < bd) { bd = d; best = pl; } }
      if (!best || bd > Math.PI / nPlates * 1.1) return;
      const q = best.dish;
      s.chop = t; s.chopTo = [best.sx, best.sy];
      if (!q || q.left <= 0) { s.carry = null; if (s.you) { say('Nothing left on that one', t); c.sound.note(55, { dur: 0.15, vel: 0.05, wave: 'triangle' }); } return; }
      q.left--; s.carry = COL[q.kind];
      setTimeout0(s, { col: COL[q.kind], kind: q.kind, rare: q.rare, name: q.name }, t);
      if (s.you) { say(q.name, t, q.ct); [72, 76, 79].forEach((m, j) => c.sound.note(m + (q.rare ? 7 : 0), { dur: 0.22, vel: 0.07, wave: 'triangle', at: 0.5 + j * 0.06 })); if (q.rare) for (let i = 0; i < 16; i++) parts.push({ x: best.sx, y: best.sy, vx: (R2() - 0.5) * 60, vy: -30 - R2() * 40, life: 1, c: i % 2 ? H('#fff2b0') : H('#f0c040') }); }
    }
    const pending = [];
    function setTimeout0(s, m, t) { pending.push({ s, m, at: t + 0.55 }); }
    return (t, dt) => {
      dt = Math.min(0.05, Math.max(0, dt || 0.033));
      const inp = c.input, X = toArt(inp.x), Y = toArt(inp.y), down = inp.inside && inp.down;
      const [wx, wy] = toWorld(X, Y), wr = Math.hypot(wx, wy);
      // hover names a dish
      if (inp.inside && !down) { let pl = hitAt(X, Y); if (pl === 'centre') { if (!cenHover) say(CENTRE, t); cenHover = true; pl = null; } else cenHover = false; if (pl && pl !== plateTap) { plateTap = pl; if (pl.dish && pl.dish.left > 0) say(pl.dish.name, t, pl.dish.ct); else say('Picked clean: only scraps left', t); } if (!pl) plateTap = null; }
      for (const tp of inp.taps()) {
        const tx = toArt(tp.x), ty = toArt(tp.y), you = seats[0];
        lastUser = t;
        if (LEG) LEG.ping(tx, ty, t);
        const hc = crits.find(c2 => c2.box && tx >= c2.box[0] - 1 && tx <= c2.box[2] + 1 && ty >= c2.box[1] - 1 && ty <= c2.box[3] + 1);
        if (hc) { hc.tap = t; say(CNAME[hc.sp] + ' ' + (hc.spot === 'ride' ? 'riding the turntable' : hc.spot === 'peek' ? 'peeking at you' : hc.spot === 'top' ? 'perched on a friend' : PAIR === 'side' ? 'sitting with a friend' : hc.sp === 'tortoise' && hc.pose === 'nibble' ? 'nibbling a leaf' : CDO[hc.pose] || 'here for lunch'), t); [84, 88, 91].forEach((m, j) => c.sound.note(m, { dur: 0.1, vel: 0.05, wave: 'triangle', at: j * 0.07 })); continue; }
        if (Math.hypot((tx - you.x) / 1.2, (ty - you.y) / (TILT * 1.2 + 0.2)) < 13) {
          if (you.bowl.length) { const m = you.bowl.pop(); eaten.add(m.kind); c.sound.note(60 + Math.floor(R2() * 5), { dur: 0.12, vel: 0.06, wave: 'sine' }); c.sound.note(64, { dur: 0.12, vel: 0.05, wave: 'sine', at: 0.12 }); say((TASTE[m.kind] || 'Mm') + '. ' + eaten.size + ' tried', t); for (let i = 0; i < 5; i++) parts.push({ x: you.x, y: you.y - 3, vx: (R2() - 0.5) * 30, vy: -20 - R2() * 20, life: 0.5, c: H(m.col) });
            const kinds = new Set(plates.filter(p => p.dish).map(p => p.dish.kind));
            if (eaten.size >= Math.min(5, kinds.size + eaten.size) && t - toastT > 5 && eaten.size >= 4) { toastT = t; say('A toast! Gan bei!', t); [0, 4, 7, 12, 16].forEach((d, i) => c.sound.note(76 + d, { dur: 0.4, vel: 0.08, wave: 'sine', at: i * 0.08 })); for (let i = 0; i < 30; i++) parts.push({ x: CX + (R2() - 0.5) * 80, y: -2 - R2() * 10, vx: (R2() - 0.5) * 20, vy: 20 + R2() * 30, life: 3, c: i % 3 ? H('#d82020') : H('#f0c040'), flake: true }); eaten.clear(); }
          } else { say('Your bowl is empty', t); c.sound.note(67, { dur: 0.08, vel: 0.04, wave: 'triangle' }); }
          continue;
        }
        if (ENVELOPE && envPl && !envTaken && envPl.sx !== undefined && (!envPl.dish || envPl.dish.left <= 0) && Math.hypot(tx - envPl.sx, (ty - envPl.sy) * 1.5) < 10) { envTaken = true; say('Lucky money! A red envelope', t); [79, 83, 86, 91].forEach((m, j) => c.sound.note(m, { dur: 0.2, vel: 0.07, wave: 'triangle', at: j * 0.07 })); c.sound.hit('hat', 0.2, { at: 0.3 }); for (let i = 0; i < 24; i++) parts.push({ x: envPl.sx, y: envPl.sy, vx: (R2() - 0.5) * 70, vy: -40 - R2() * 40, life: 1.2, c: i % 3 ? H('#f0c040') : H('#fff2b0') }); continue; }
        const hit = hitAt(tx, ty);
        if (hit === 'centre') {
          stir = 1; say(CENTRE, t); c.sound.note(84 + Math.floor(R2() * 5), { dur: 0.1, vel: 0.05, wave: 'triangle' }); c.sound.note(79, { dur: 0.12, vel: 0.04, wave: 'sine', at: 0.08 });
          const pc = CPUFF[CK] || ['#fff2b0', 0], py = TOP ? CY : CY - LIFT - (CTOPH[CK] || 10) * 0.7;
          for (let i = 0; i < 10; i++) parts.push({ x: CX + (R2() - 0.5) * 14, y: py + (R2() - 0.5) * 6, vx: (R2() - 0.5) * 40, vy: pc[1] ? -8 - R2() * 8 : -20 - R2() * 25, life: pc[1] ? 1.4 : 0.7, c: H(pc[0][i % pc[0].length]), flake: !!pc[1] });
          if (HOTC[CK]) for (let i = 0; i < 8; i++) steam.push({ x: CX + (R2() - 0.5) * 14, y: TOP ? CY : CY - LIFT - CTOPH[CK], vy: -10 - R2() * 6, age: 0, life: 1.3, ph: R2() * 6, big: true });
          continue;
        }
        const pl = hit;
        if (pl) { if (pl.dish && pl.dish.left > 0) { say(pl.dish.name, t, pl.dish.ct); for (let i = 0; i < 6; i++) steam.push({ x: pl.sx + (R2() - 0.5) * pl.rx, y: pl.sy, vy: -10 - R2() * 6, age: 0, life: 1.2, ph: R2() * 6, big: true }); } else say('Picked clean: only scraps left', t); c.sound.note(79, { dur: 0.05, vel: 0.03, wave: 'sine' }); continue; }
        if (wr > TR + 2) { for (let i = 0; i < 4; i++) parts.push({ x: tx, y: ty, vx: (R2() - 0.5) * 30, vy: -20 - R2() * 10, life: 0.4, c: MV(bg[Math.max(0, Math.min(N - 1, Math.floor(ty) * G + Math.floor(tx)))], '#ffffff', 0.3) }); c.sound.hit('kick', 0.04); om += (tx < CX ? -0.4 : 0.4); stopped = false; }
      }
      // drag round the turntable to turn it
      if (down && wr < TR + 6 && wr > 6) {
        const a = Math.atan2(wy, wx);
        if (grabA === null) { grabA = a; lastA = a; turned = 0; }
        else { let d = a - lastA; d = ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI; ang0 += d; turned += Math.abs(d); om = om * 0.5 + (d / Math.max(dt, 0.016)) * 0.5; lastA = a; }
        lastUser = t; if (turned > 0.12) stopped = false;
      } else {
        grabA = null;
        ang0 += om * dt; om *= Math.pow(0.36, dt);
        if (!stopped && Math.abs(om) < 0.08) { om = 0; stopped = true; if (t - lastUser < 15) { c.sound.hit('click', 0.1); for (const s of seats) takeFrom(s, t); } }
      }
      if (!down) wasDown = false;
      om = Math.max(-14, Math.min(14, om));
      // too fast and the soup slops
      for (const pl of plates) { const q = pl.dish; if (!q) continue; q.slop += ((Math.abs(om) > 5 ? 1 : 0) - q.slop) * Math.min(1, dt * 2); if (q.kind === 'soup' && Math.abs(om) > 7 && R2() < dt * 3 && q.left > 0 && parts.length < 90) { const ex = pl.sx + Math.cos(ang0 + pl.p / nPlates * 6.283) * pl.rx, ey = pl.sy + Math.sin(ang0 + pl.p / nPlates * 6.283) * pl.ry; parts.push({ x: ex, y: ey, vx: Math.cos(ang0 + pl.p / nPlates * 6.283) * 40, vy: Math.sin(ang0 + pl.p / nPlates * 6.283) * 40 * TILT, life: 0.7, c: H('#d4b070'), drop: true }); if (lastUser > t - 5) c.sound.note(48 + Math.floor(R2() * 4), { dur: 0.08, vel: 0.04, wave: 'sine' }); if (t - msgT > 2) say('Careful with the soup!', t); } }
      if (Math.abs(om) > 0.4 && t - lastUser < 15) { const tick = Math.floor(ang0 / (Math.PI * 2 / nPlates)); if (tick !== lastTick) { lastTick = tick; c.sound.hit('click', Math.min(0.12, Math.abs(om) / 30)); } }
      // morsels land in the bowls a moment after the chopsticks reach
      for (let i = pending.length - 1; i >= 0; i--) if (t >= pending[i].at) { const p = pending[i]; if (p.s.bowl.length >= 8) p.s.bowl.shift(); p.s.bowl.push(p.m); pending.splice(i, 1); if (!p.s.you && R2() < 0.5 && p.s.bowl.length > 2) p.s.bowl.shift(); }
      // bare plates: the next course comes
      if (plates.every(p => !p.dish || p.dish.left <= 0)) { if (nextCourse < 0) nextCourse = t + 3; else if (t > nextCourse) { nextCourse = -1; for (const p of plates) if (R2() < 0.85) p.dish = newDish(R2, plates.map(q => q.dish)); else p.dish = null; if (!plates.some(p => p.dish)) plates[0].dish = newDish(R2, []); say('The next course!', t); [67, 72, 76].forEach((m, j) => c.sound.note(m, { dur: 0.3, vel: 0.07, wave: 'triangle', at: j * 0.1 })); for (const p of plates) if (p.dish) for (let i = 0; i < 5; i++) steam.push({ x: (p.sx || CX) + (R2() - 0.5) * 10, y: (p.sy || CY), vy: -12, age: 0, life: 1.4, ph: R2() * 6, big: true }); } }
      stir = Math.max(0, stir - dt * 1.5);
      SPIN = om; if (Math.abs(om) > 4) dizzyT = t;
      emitSteam(dt, 1); stepSteam(dt);
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } if (p.flake) { p.vx += Math.sin(t * 3 + i) * 10 * dt; p.vy = Math.min(p.vy + 20 * dt, 22); } else p.vy += (p.drop ? 60 : 120) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      if (parts.length > 120) parts.splice(0, parts.length - 120);
      draw(t);
    };
  },
});

})((window.PrintsRtReal && window.PrintsRtReal['drop05']) || (window.__protoMain && window.Proto));
